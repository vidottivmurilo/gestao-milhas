import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class RelatorioController {
  async getRelatorioCpfs(req: Request, res: Response) {
    const { titularId, programaId } = req.query;

    const whereContas: any = {};
    if (titularId) whereContas.titularId = titularId as string;
    if (programaId) whereContas.programaId = programaId as string;

    const contas = await prisma.contaPrograma.findMany({
      where: whereContas,
      include: {
        titular: true,
        programa: true,
        vendas: {
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: [
        { titular: { nome: 'asc' } },
        { programa: { nome: 'asc' } }
      ]
    });

    const hoje = new Date();

    const relatorio = contas.map(conta => {
      const regraResetDias = conta.programa.regraResetDias || 365;
      const limiteTotal = conta.programa.limiteCpfs || 24;

      let cpfsUtilizados = 0;
      let proximoResetDate: Date | null = null;

      const vendasFormatadas = conta.vendas.map(venda => {
        const dataVenda = new Date(venda.createdAt);
        const dataReset = new Date(dataVenda.getTime() + regraResetDias * 24 * 60 * 60 * 1000);
        
        const diffTempo = dataReset.getTime() - hoje.getTime();
        const diasRestantes = Math.ceil(diffTempo / (1000 * 60 * 60 * 24));
        const bloqueado = diasRestantes > 0;

        if (bloqueado) {
          cpfsUtilizados += venda.quantidadeCpfs;
          if (!proximoResetDate || dataReset < proximoResetDate) {
            proximoResetDate = dataReset;
          }
        }

        return {
          id: venda.id,
          createdAt: venda.createdAt,
          quantidadeMilhas: venda.quantidade,
          quantidadeCpfs: venda.quantidadeCpfs,
          precoVenda: venda.precoVenda,
          lucro: venda.lucro,
          dataReset,
          diasRestantes: bloqueado ? diasRestantes : 0,
          status: bloqueado ? 'BLOQUEADO' : 'LIBERADO'
        };
      });

      const cpfsDisponiveis = Math.max(0, limiteTotal - cpfsUtilizados);
      const percentualUtilizado = limiteTotal > 0 ? Math.min(100, Math.round((cpfsUtilizados / limiteTotal) * 100)) : 0;

      return {
        contaId: conta.id,
        titular: {
          id: conta.titular.id,
          nome: conta.titular.nome,
          cpf: conta.titular.cpf
        },
        programa: {
          id: conta.programa.id,
          nome: conta.programa.nome,
          limiteCpfs: limiteTotal,
          regraResetDias
        },
        saldoMilhas: conta.saldoTotal,
        resumo: {
          limiteTotal,
          cpfsUtilizados,
          cpfsDisponiveis,
          percentualUtilizado,
          proximoReset: proximoResetDate
        },
        vendas: vendasFormatadas
      };
    });

    return res.json(relatorio);
  }
}
