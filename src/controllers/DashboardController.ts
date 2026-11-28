import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const defaultPrisma = new PrismaClient();

export class DashboardController {
  constructor(private readonly db: PrismaClient = defaultPrisma) {}

  getDashboard = async (req: Request, res: Response) => {
    const { loteId, titularId, dataInicio, dataFim } = req.query;

    const vendasWhere: any = {};
    const transWhere: any = {};
    const lotesWhere: any = {};
    const contasWhere: any = {};

    if (loteId) {
      vendasWhere.loteOperacaoId = loteId;
      transWhere.loteOperacaoId = loteId;
      lotesWhere.id = loteId;
    }

    if (titularId) {
      vendasWhere.contaPrograma = { titularId };
      transWhere.contaPrograma = { titularId };
      contasWhere.titularId = titularId;
    }

    if (dataInicio || dataFim) {
      const gte = dataInicio ? new Date(dataInicio as string) : undefined;
      let lte = dataFim ? new Date(dataFim as string) : undefined;
      
      if (lte) {
         lte.setUTCHours(23, 59, 59, 999);
      }

      if(gte || lte) {
          const dFilter: any = {};
          if(gte) dFilter.gte = gte;
          if(lte) dFilter.lte = lte;
          vendasWhere.createdAt = dFilter;
          transWhere.createdAt = dFilter;
      }
    }

    const contas = await this.db.contaPrograma.findMany({
       where: contasWhere,
       include: { titular: true, programa: true }
    });
    
    const saldosPorConta = contas.map(c => ({
       id: c.id,
       titular: { nome: c.titular.nome },
       programa: { nome: c.programa.nome },
       saldoTotal: c.saldoTotal,
       cpm: c.saldoTotal > 0 ? (c.custoTotal / c.saldoTotal) * 1000 : 0
    }));

    const todasVendas = await this.db.venda.findMany({ where: vendasWhere });
    const todasEntradas = await this.db.transacao.findMany({ where: { ...transWhere, tipo: 'ENTRADA' } });

    const faturamentoTotal = todasVendas.reduce((acc, v) => acc + v.precoVenda, 0);
    const lucroTotal = todasVendas.reduce((acc, v) => acc + v.lucro, 0);
    const custoTotalEstoque = todasEntradas.reduce((acc, t) => acc + t.precoTotal, 0);

    const lotes = await this.db.loteOperacao.findMany({
      where: lotesWhere,
      include: {
        transacoes: { where: transWhere },
        vendas: { where: vendasWhere }
      },
      orderBy: { createdAt: 'desc' }
    });

    const historicoLotes = lotes.map(l => {
       const lucro = l.vendas.reduce((acc, v) => acc + v.lucro, 0);
       const faturamento = l.vendas.reduce((acc, v) => acc + v.precoVenda, 0);
       const investido = l.transacoes.filter(t => t.tipo === 'ENTRADA').reduce((acc, t) => acc + t.precoTotal, 0);
       return {
         id: l.id,
         nome: l.nome,
         status: l.status,
         lucro,
         faturamento,
         investido,
         createdAt: l.createdAt
       }
    });

    return res.json({
         custoTotalEstoque,
         faturamentoTotal,
         lucroTotal,
         contas: saldosPorConta,
         lotes: historicoLotes
    });
  }
}
