import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EstoqueController {
  async registrarEntrada(req: Request, res: Response) {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      quantidade: z.number().positive(),
      precoTotal: z.number().nonnegative(),
      descricao: z.string().optional()
    });
    const data = schema.parse(req.body);
    const resultado = await prisma.$transaction(async (tx) => {
      let loteAtivo = await tx.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
      if (!loteAtivo) {
        loteAtivo = await tx.loteOperacao.create({ data: { nome: 'Lote Automático' } });
      }

      const transacao = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaProgramaId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'ENTRADA',
          quantidade: data.quantidade,
          precoTotal: data.precoTotal,
          descricao: data.descricao || 'Entrada orgânica'
        }
      });
      const conta = await tx.contaPrograma.update({
        where: { id: data.contaProgramaId },
        data: {
          saldoTotal: { increment: data.quantidade },
          custoTotal: { increment: data.precoTotal }
        }
      });
      return { transacao, conta };
    });
    return res.status(201).json(resultado);
  }

  async transferir(req: Request, res: Response) {
    const schema = z.object({
      contaOrigemId: z.string().uuid(),
      contaDestinoId: z.string().uuid(),
      quantidadeOrigem: z.number().positive(),
      bonusPerc: z.number().min(0).default(0),
      descricao: z.string().optional()
    });
    const data = schema.parse(req.body);

    if (data.contaOrigemId === data.contaDestinoId) {
      return res.status(400).json({ error: "A conta de origem e destino devem ser diferentes." });
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const contaOrigem = await tx.contaPrograma.findUnique({
        where: { id: data.contaOrigemId },
        include: { programa: true, titular: true }
      });
      if (!contaOrigem) throw new Error("Conta de origem não encontrada.");

      const contaDestino = await tx.contaPrograma.findUnique({
        where: { id: data.contaDestinoId },
        include: { programa: true, titular: true }
      });
      if (!contaDestino) throw new Error("Conta de destino não encontrada.");

      if (contaOrigem.saldoTotal < data.quantidadeOrigem) {
        throw new Error(`Saldo insuficiente na conta de origem (${contaOrigem.saldoTotal.toLocaleString('pt-BR')} disponíveis).`);
      }

      // Calcula o custo financeiro proporcional que está saindo da conta de origem
      let custoTransferido = 0;
      if (contaOrigem.saldoTotal > 0 && contaOrigem.custoTotal > 0) {
        if (data.quantidadeOrigem >= contaOrigem.saldoTotal) {
          custoTransferido = contaOrigem.custoTotal;
        } else {
          custoTransferido = Number(((contaOrigem.custoTotal / contaOrigem.saldoTotal) * data.quantidadeOrigem).toFixed(2));
        }
      }

      // Quantidade de milhas recebidas no destino com bônus
      const quantidadeDestino = data.quantidadeOrigem * (1 + (data.bonusPerc / 100));

      let loteAtivo = await tx.loteOperacao.findFirst({ where: { status: 'ABERTO' } });
      if (!loteAtivo) {
        loteAtivo = await tx.loteOperacao.create({ data: { nome: 'Lote Automático' } });
      }

      // 1. Debita da conta de origem
      await tx.contaPrograma.update({
        where: { id: data.contaOrigemId },
        data: {
          saldoTotal: { decrement: data.quantidadeOrigem },
          custoTotal: { decrement: custoTransferido }
        }
      });

      const transSaida = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaOrigemId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'TRANSFERENCIA_SAIDA',
          quantidade: data.quantidadeOrigem,
          precoTotal: custoTransferido,
          descricao: data.descricao || `Transferência para ${contaDestino.programa.nome} (+${data.bonusPerc}% bônus)`
        }
      });

      // 2. Credita na conta de destino com o bônus
      await tx.contaPrograma.update({
        where: { id: data.contaDestinoId },
        data: {
          saldoTotal: { increment: quantidadeDestino },
          custoTotal: { increment: custoTransferido }
        }
      });

      const transEntrada = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaDestinoId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'TRANSFERENCIA_ENTRADA',
          quantidade: quantidadeDestino,
          precoTotal: custoTransferido,
          descricao: data.descricao || `Recebido de ${contaOrigem.programa.nome} (+${data.bonusPerc}% bônus)`
        }
      });

      const cpmDestino = quantidadeDestino > 0 ? ((custoTransferido / quantidadeDestino) * 1000) : 0;

      return {
        origem: {
          conta: `${contaOrigem.titular.nome} - ${contaOrigem.programa.nome}`,
          pontosDebitado: data.quantidadeOrigem,
          custoDebitado: custoTransferido
        },
        destino: {
          conta: `${contaDestino.titular.nome} - ${contaDestino.programa.nome}`,
          milhasRecebidas: quantidadeDestino,
          custoRecebido: custoTransferido,
          cpmGerado: Number(cpmDestino.toFixed(2))
        },
        transacoes: [transSaida, transEntrada]
      };
    });

    return res.status(201).json(resultado);
  }

  async ajustarSaldo(req: Request, res: Response) {
    return res.status(200).json({});
  }
  
  async getEstoque(req: Request, res: Response) {
    const transacoes = await prisma.transacao.findMany({
       include: { contaPrograma: { include: { titular: true, programa: true } }, loteOperacao: true },
       orderBy: { createdAt: 'desc' },
       take: 50
    });
    return res.json(transacoes);
  }

  async excluirEntrada(req: Request, res: Response) {
    const id = req.params.id as string;
    await prisma.$transaction(async (tx) => {
      const trans = await tx.transacao.findUnique({ where: { id }});
      if (!trans) throw new Error("Não encontrado");
      
      if (trans.tipo === 'ENTRADA') {
        await tx.contaPrograma.update({
          where: { id: trans.contaProgramaId },
          data: {
            saldoTotal: { decrement: trans.quantidade },
            custoTotal: { decrement: trans.precoTotal }
          }
        });
      } else if (trans.tipo === 'TRANSFERENCIA_SAIDA') {
        await tx.contaPrograma.update({
          where: { id: trans.contaProgramaId },
          data: {
            saldoTotal: { increment: trans.quantidade },
            custoTotal: { increment: trans.precoTotal }
          }
        });
      } else if (trans.tipo === 'TRANSFERENCIA_ENTRADA') {
        await tx.contaPrograma.update({
          where: { id: trans.contaProgramaId },
          data: {
            saldoTotal: { decrement: trans.quantidade },
            custoTotal: { decrement: trans.precoTotal }
          }
        });
      }
      await tx.transacao.delete({ where: { id }});
    });
    return res.json({ success: true });
  }
}
