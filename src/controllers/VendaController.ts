import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../errors/AppError';
import { calcularAbatimentoVenda } from '../services/vendaService';

const defaultPrisma = new PrismaClient();

export class VendaController {
  constructor(private readonly db: PrismaClient = defaultPrisma) {}

  registrarVenda = async (req: Request, res: Response) => {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      quantidade: z.number().positive(),
      quantidadeCpfs: z.number().int().positive(),
      precoVenda: z.number().positive(),
    });
    const data = schema.parse(req.body);

    const resultado = await this.db.$transaction(async (tx) => {
      const conta = await tx.contaPrograma.findUnique({
        where: { id: data.contaProgramaId },
      });

      if (!conta) {
        throw new AppError('Conta não encontrada.', 404);
      }

      if (conta.saldoTotal < data.quantidade) {
        throw new AppError(
          `Saldo insuficiente na conta (${conta.saldoTotal.toLocaleString('pt-BR')} disponíveis).`,
          400
        );
      }

      const loteAtivo = await tx.loteOperacao.findFirst({
        where: { status: 'ABERTO' },
      });

      if (!loteAtivo) {
        throw new AppError('Nenhum lote ativo. Não há saldo atrelado a custo para vender.', 400);
      }

      const calculo = calcularAbatimentoVenda(
        conta.saldoTotal,
        conta.custoTotal,
        data.quantidade,
        data.precoVenda
      );

      await tx.contaPrograma.update({
        where: { id: data.contaProgramaId },
        data: {
          saldoTotal: calculo.novoSaldoTotal,
          custoTotal: calculo.novoCustoTotal,
        },
      });

      const venda = await tx.venda.create({
        data: {
          loteOperacaoId: loteAtivo.id,
          contaProgramaId: data.contaProgramaId,
          quantidade: data.quantidade,
          quantidadeCpfs: data.quantidadeCpfs,
          precoVenda: data.precoVenda,
          custoNaData: calculo.custoDestaVenda,
          lucro: calculo.lucro,
        },
      });

      await tx.transacao.create({
        data: {
          contaProgramaId: data.contaProgramaId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'SAIDA_VENDA',
          quantidade: data.quantidade,
          precoTotal: calculo.custoDestaVenda,
          descricao: 'Venda de milhas',
        },
      });

      return {
        venda,
        lucro: Number(calculo.lucro.toFixed(2)),
        cpmCusto: calculo.cpmCusto,
      };
    });

    return res.status(201).json(resultado);
  };

  getVendas = async (req: Request, res: Response) => {
    const vendas = await this.db.venda.findMany({
      include: { contaPrograma: { include: { titular: true, programa: true } }, loteOperacao: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(vendas);
  };

  excluirVenda = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await this.db.$transaction(async (tx) => {
      const venda = await tx.venda.findUnique({ where: { id } });
      if (!venda) {
        throw new AppError('Venda não encontrada.', 404);
      }

      await tx.contaPrograma.update({
        where: { id: venda.contaProgramaId },
        data: {
          saldoTotal: { increment: venda.quantidade },
          custoTotal: { increment: venda.custoNaData },
        },
      });

      const transacao = await tx.transacao.findFirst({
        where: {
          tipo: 'SAIDA_VENDA',
          contaProgramaId: venda.contaProgramaId,
          loteOperacaoId: venda.loteOperacaoId,
          quantidade: venda.quantidade,
          precoTotal: venda.custoNaData,
        },
      });
      if (transacao) {
        await tx.transacao.delete({ where: { id: transacao.id } });
      }

      await tx.venda.delete({ where: { id } });
    });
    return res.json({ success: true });
  };
}
