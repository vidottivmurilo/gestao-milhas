import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class LoteController {
  async abrirLote(req: Request, res: Response) {
    const schema = z.object({
      nome: z.string()
    });
    const data = schema.parse(req.body);

    const loteAtivo = await prisma.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
    if (loteAtivo) {
      return res.status(400).json({ error: 'Já existe um lote aberto. Finalize o lote atual antes de iniciar outro.' });
    }

    const lote = await prisma.loteOperacao.create({ data: { nome: data.nome }});
    return res.status(201).json(lote);
  }

  async encerrarLote(req: Request, res: Response) {
    const loteAtivo = await prisma.loteOperacao.findFirst({ where: { status: 'ABERTO' }});
    if (!loteAtivo) {
      return res.status(400).json({ error: 'Nenhum lote aberto encontrado.' });
    }

    const loteFechado = await prisma.loteOperacao.update({
      where: { id: loteAtivo.id },
      data: { status: 'FINALIZADO' }
    });

    return res.json(loteFechado);
  }

  async statusLote(req: Request, res: Response) {
    const lote = await prisma.loteOperacao.findFirst({
      where: { status: 'ABERTO' },
      include: {
        transacoes: true,
        vendas: true
      }
    });

    if (!lote) return res.json({ status: 'Nenhum lote ativo' });

    const totalComprado = lote.transacoes.filter(t => t.tipo === 'ENTRADA').reduce((acc, t) => acc + t.quantidade, 0);
    const custoTotal = lote.transacoes.filter(t => t.tipo === 'ENTRADA').reduce((acc, t) => acc + t.precoTotal, 0);
    const custoMedio = totalComprado > 0 ? (custoTotal / totalComprado) * 1000 : 0;

    const totalVendido = lote.vendas.reduce((acc, v) => acc + v.quantidade, 0);
    const lucroTotal = lote.vendas.reduce((acc, v) => acc + v.lucro, 0);

    return res.json({
      lote: lote.nome,
      pontosComprados: totalComprado,
      custoTotal: Number(custoTotal.toFixed(2)),
      custoMedio: Number(custoMedio.toFixed(2)),
      pontosVendidos: totalVendido,
      lucroTotal: Number(lucroTotal.toFixed(2))
    });
  }
}
