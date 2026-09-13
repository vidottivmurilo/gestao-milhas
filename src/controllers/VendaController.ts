import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class VendaController {
  async registrarVenda(req: Request, res: Response) {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      quantidade: z.number().positive(),
      precoVenda: z.number().positive() 
    });
    const data = schema.parse(req.body);

    const resultado = await prisma.$transaction(async (tx) => {
      const loteAtivo = await tx.loteOperacao.findFirst({ 
        where: { status: 'ABERTO' },
        include: { transacoes: true }
      });
      if (!loteAtivo) throw new Error("Nenhum lote ativo. Não há saldo atrelado a custo para vender.");

      const totalComprado = loteAtivo.transacoes.filter(t => t.tipo === 'ENTRADA').reduce((acc, t) => acc + t.quantidade, 0);
      const custoTotalLote = loteAtivo.transacoes.filter(t => t.tipo === 'ENTRADA').reduce((acc, t) => acc + t.precoTotal, 0);
      const custoMedioPorUnidade = totalComprado > 0 ? (custoTotalLote / totalComprado) : 0;

      const custoDestaVenda = data.quantidade * custoMedioPorUnidade;
      const lucro = data.precoVenda - custoDestaVenda;

      const conta = await tx.contaPrograma.update({
        where: { id: data.contaProgramaId },
        data: {
          saldoTotal: { decrement: data.quantidade },
          custoTotal: { decrement: custoDestaVenda }
        }
      });

      const venda = await tx.venda.create({
        data: {
          loteOperacaoId: loteAtivo.id,
          contaProgramaId: data.contaProgramaId,
          quantidade: data.quantidade,
          precoVenda: data.precoVenda,
          custoNaData: custoDestaVenda,
          lucro: lucro
        }
      });

      await tx.transacao.create({
        data: {
          contaProgramaId: data.contaProgramaId,
          loteOperacaoId: loteAtivo.id,
          tipo: 'SAIDA_VENDA',
          quantidade: data.quantidade,
          precoTotal: custoDestaVenda,
          descricao: Venda de milhas
        }
      });

      return { venda, lucro: Number(lucro.toFixed(2)), cpmCusto: Number((custoMedioPorUnidade*1000).toFixed(2)) };
    });

    return res.status(201).json(resultado);
  }
}
