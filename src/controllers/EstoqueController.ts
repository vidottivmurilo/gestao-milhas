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
      const transacao = await tx.transacao.create({
        data: {
          contaProgramaId: data.contaProgramaId,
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
}
