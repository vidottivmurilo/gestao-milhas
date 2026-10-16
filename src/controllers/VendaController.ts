import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class VendaController {
  async registrarVenda(req: Request, res: Response) {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      quantidade: z.number().positive(),
      quantidadeCpfs: z.number().int().positive(),
      precoVenda: z.number().positive() 
    });
    const data = schema.parse(req.body);

    const resultado = await prisma.$transaction(async (tx) => {
      const loteAtivo = await tx.loteOperacao.findFirst({ 
        where: { status: 'ABERTO' },
        include: { transacoes: true }
      });
      if (!loteAtivo) throw new Error("Nenhum lote ativo. Não há saldo atrelado a custo para vender.");

      const totalEntradas = loteAtivo.transacoes
        .filter(t => t.tipo === 'ENTRADA' || t.tipo === 'TRANSFERENCIA_ENTRADA')
        .reduce((acc, t) => acc + t.quantidade, 0);
      const totalTransferenciasSaida = loteAtivo.transacoes
        .filter(t => t.tipo === 'TRANSFERENCIA_SAIDA')
        .reduce((acc, t) => acc + t.quantidade, 0);
      
      const totalMilhasDisponiveisLote = Math.max(0, totalEntradas - totalTransferenciasSaida);

      const custoTotalLote = loteAtivo.transacoes
        .filter(t => t.tipo === 'ENTRADA')
        .reduce((acc, t) => acc + t.precoTotal, 0);

      const custoMedioPorUnidade = totalMilhasDisponiveisLote > 0 ? (custoTotalLote / totalMilhasDisponiveisLote) : 0;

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
          quantidadeCpfs: data.quantidadeCpfs,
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
          descricao: 'Venda de milhas'
        }
      });

      return { venda, lucro: Number(lucro.toFixed(2)), cpmCusto: Number((custoMedioPorUnidade*1000).toFixed(2)) };
    });

    return res.status(201).json(resultado);
  }

  async getVendas(req: Request, res: Response) {
    const vendas = await prisma.venda.findMany({
       include: { contaPrograma: { include: { titular: true, programa: true } }, loteOperacao: true },
       orderBy: { createdAt: 'desc' }
    });
    return res.json(vendas);
  }

  async excluirVenda(req: Request, res: Response) {
    const id = req.params.id as string;
    await prisma.$transaction(async (tx) => {
      const venda = await tx.venda.findUnique({ where: { id }});
      if (!venda) throw new Error("Venda não encontrada");
      
      // Devolver o saldo para a conta e o custo
      await tx.contaPrograma.update({
        where: { id: venda.contaProgramaId },
        data: {
          saldoTotal: { increment: venda.quantidade },
          custoTotal: { increment: venda.custoNaData }
        }
      });

      // Como criamos uma "transacao" do tipo SAIDA_VENDA com o exato lote, qtd, poderiamos deletar ela tb
      // Mas apagar só a venda e restaurar o saldo é suficiente para os números globais, 
      // a transacao filha podemos tentar apagar pela lógica exata ou deixar como log extinto.
      // Vou apagar as transações ligadas a essa venda (pela quantidade e tipo no lote)
      const t = await tx.transacao.findFirst({
         where: { tipo: 'SAIDA_VENDA', loteOperacaoId: venda.loteOperacaoId, quantidade: venda.quantidade, precoTotal: venda.custoNaData }
      });
      if (t) await tx.transacao.delete({ where: { id: t.id }});

      await tx.venda.delete({ where: { id }});
    });
    return res.json({ success: true });
  }
}
