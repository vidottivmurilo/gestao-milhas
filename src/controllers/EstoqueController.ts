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
          descricao: data.descricao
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
      pontosOrigem: z.number().positive(),
      custoPontosOrigem: z.number().nonnegative(),
      pontosDestino: z.number().positive(),
      custoCarrinho: z.number().nonnegative().default(0),
      descricao: z.string().optional()
    });
    const data = schema.parse(req.body);
    const resultado = await prisma.$transaction(async (tx) => {
      let loteAtivo = await tx.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
      if (!loteAtivo) {
        loteAtivo = await tx.loteOperacao.create({ data: { nome: 'Lote Automático' } });
      }

      const transacaoOrigem = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaOrigemId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'SAIDA',
          quantidade: data.pontosOrigem,
          precoTotal: data.custoPontosOrigem,
          descricao: data.descricao ? Transferência:  : 'Transferência enviada'
        }
      });
      const contaOrigem = await tx.contaPrograma.update({
        where: { id: data.contaOrigemId },
        data: {
          saldoTotal: { decrement: data.pontosOrigem },
          custoTotal: { decrement: data.custoPontosOrigem }
        }
      });
      const custoTotalEntrada = data.custoPontosOrigem + data.custoCarrinho;
      const transacaoDestino = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaDestinoId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'ENTRADA',
          quantidade: data.pontosDestino,
          precoTotal: custoTotalEntrada,
          descricao: data.descricao ? Recebimento:  : 'Transferência recebida'
        }
      });
      const contaDestino = await tx.contaPrograma.update({
        where: { id: data.contaDestinoId },
        data: {
          saldoTotal: { increment: data.pontosDestino },
          custoTotal: { increment: custoTotalEntrada }
        }
      });
      return { origem: { conta: contaOrigem, transacao: transacaoOrigem }, destino: { conta: contaDestino, transacao: transacaoDestino } };
    });
    return res.status(201).json(resultado);
  }

  async ajustarSaldo(req: Request, res: Response) {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      novoSaldo: z.number().nonnegative(),
      novoCusto: z.number().nonnegative(),
      descricao: z.string().optional()
    });

    const data = schema.parse(req.body);

    const resultado = await prisma.$transaction(async (tx) => {
      const contaAtual = await tx.contaPrograma.findUnique({ where: { id: data.contaProgramaId } });
      if (!contaAtual) throw new Error("Conta não encontrada");

      const diferencaSaldo = data.novoSaldo - contaAtual.saldoTotal;
      const diferencaCusto = data.novoCusto - contaAtual.custoTotal;

      const transacao = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaProgramaId,
          tipo: 'AJUSTE',
          quantidade: diferencaSaldo,
          precoTotal: diferencaCusto,
          descricao: data.descricao ? Ajuste manual:  : 'Ajuste manual de estoque livre'
        }
      });

      const conta = await tx.contaPrograma.update({
        where: { id: data.contaProgramaId },
        data: {
          saldoTotal: data.novoSaldo,
          custoTotal: data.novoCusto
        }
      });

      return { transacao, conta };
    });

    return res.status(200).json(resultado);
  }
}
