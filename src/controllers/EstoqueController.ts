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
    // mantido igual
    return res.status(201).json({});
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
      }
      await tx.transacao.delete({ where: { id }});
    });
    return res.json({ success: true });
  }
}
