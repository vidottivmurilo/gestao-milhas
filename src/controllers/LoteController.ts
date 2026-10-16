import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class LoteController {
  async getStatus(req: Request, res: Response) {
    const loteAtivo = await prisma.loteOperacao.findFirst({
      where: { status: 'ABERTO' },
      include: { transacoes: true, vendas: true }
    });
    if (!loteAtivo) return res.json({ status: 'Nenhum lote ativo' });

    let qtdeComprada = 0, valorComprado = 0;
    let qtdeTransferidaEntrada = 0, qtdeTransferidaSaida = 0;
    loteAtivo.transacoes.forEach(t => {
      if (t.tipo === 'ENTRADA') {
        qtdeComprada += t.quantidade;
        valorComprado += t.precoTotal;
      } else if (t.tipo === 'TRANSFERENCIA_ENTRADA') {
        qtdeTransferidaEntrada += t.quantidade;
      } else if (t.tipo === 'TRANSFERENCIA_SAIDA') {
        qtdeTransferidaSaida += t.quantidade;
      }
    });

    const qtdeDisponivelLote = Math.max(0, qtdeComprada + qtdeTransferidaEntrada - qtdeTransferidaSaida);

    let faturamentoVendas = 0, lucro = 0;
    loteAtivo.vendas.forEach(v => {
      faturamentoVendas += v.precoVenda;
      lucro += v.lucro;
    });

    return res.json({
      status: 'Aberto',
      lote: loteAtivo.nome,
      loteId: loteAtivo.id,
      qtdeComprada: qtdeDisponivelLote,
      custoTotal: valorComprado,
      faturamentoVendas,
      lucro,
      cpmAtual: qtdeDisponivelLote > 0 ? ((valorComprado / qtdeDisponivelLote) * 1000) : 0
    });
  }

  async fecharLote(req: Request, res: Response) {
    const lote = await prisma.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
    if (!lote) throw new Error("Não há lote aberto.");
    const u = await prisma.loteOperacao.update({
       where: { id: lote.id },
       data: { status: 'CONCLUIDO', encerradoEm: new Date() }
    });
    return res.json({ message: 'Lote Fechado', lote: u });
  }

  async criarLote(req: Request, res: Response) {
    const schema = z.object({ nome: z.string() });
    const data = schema.parse(req.body);
    const ativo = await prisma.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
    if (ativo) throw new Error("Feche a Sprint atual antes de abrir uma nova.");

    const lote = await prisma.loteOperacao.create({ data: { nome: data.nome } });
    return res.status(201).json(lote);
  }

  async editarLote(req: Request, res: Response) {
    const data = z.object({ nome: z.string() }).parse(req.body);
    const u = await prisma.loteOperacao.update({ where: { id: req.params.id as string }, data: { nome: data.nome } });
    return res.json(u);
  }

  async excluirLote(req: Request, res: Response) {
    const id = req.params.id as string;
    await prisma.transacao.deleteMany({ where: { loteOperacaoId: id } });
    await prisma.venda.deleteMany({ where: { loteOperacaoId: id } });
    await prisma.loteOperacao.delete({ where: { id } });
    return res.json({ success: true });
  }
}
