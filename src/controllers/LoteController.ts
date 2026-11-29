import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const defaultPrisma = new PrismaClient();

const nomeLoteSchema = z.object({
  nome: z.string('Informe um nome válido.').trim().min(1, 'Informe um nome válido.'),
});

export class LoteController {
  constructor(private readonly db: PrismaClient = defaultPrisma) {}

  getStatus = async (req: Request, res: Response) => {
    const loteAtivo = await this.db.loteOperacao.findFirst({
      where: { status: 'ABERTO' },
      include: { transacoes: true, vendas: true },
    });
    if (!loteAtivo) return res.json({ status: 'Nenhum lote ativo' });

    let qtdeComprada = 0,
      valorComprado = 0;
    let qtdeTransferidaEntrada = 0,
      qtdeTransferidaSaida = 0;
    loteAtivo.transacoes.forEach((t) => {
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

    let faturamentoVendas = 0,
      lucro = 0;
    loteAtivo.vendas.forEach((v) => {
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
      cpmAtual: qtdeDisponivelLote > 0 ? (valorComprado / qtdeDisponivelLote) * 1000 : 0,
    });
  };

  fecharLote = async (req: Request, res: Response) => {
    const lote = await this.db.loteOperacao.findFirst({ where: { status: 'ABERTO' } });
    if (!lote) throw new Error('Não há lote aberto.');
    const u = await this.db.loteOperacao.update({
      where: { id: lote.id },
      data: { status: 'CONCLUIDO' },
    });
    return res.json({ message: 'Lote Fechado', lote: u });
  };

  criarLote = async (req: Request, res: Response) => {
    const parsed = nomeLoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Informe um nome válido.' });
    }

    const ativo = await this.db.loteOperacao.findFirst({ where: { status: 'ABERTO' } });
    if (ativo) {
      return res.status(400).json({ error: 'Feche a Sprint atual antes de abrir uma nova.' });
    }

    const lote = await this.db.loteOperacao.create({ data: { nome: parsed.data.nome } });
    return res.status(201).json(lote);
  };

  editarLote = async (req: Request, res: Response) => {
    const parsed = nomeLoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Informe um nome válido.' });
    }

    const u = await this.db.loteOperacao.update({
      where: { id: req.params.id as string },
      data: { nome: parsed.data.nome },
    });
    return res.json(u);
  };

  excluirLote = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await this.db.transacao.deleteMany({ where: { loteOperacaoId: id } });
    await this.db.venda.deleteMany({ where: { loteOperacaoId: id } });
    await this.db.loteOperacao.delete({ where: { id } });
    return res.json({ success: true });
  };
}
