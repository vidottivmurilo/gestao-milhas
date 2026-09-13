import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ClubeController {
  async criarClube(req: Request, res: Response) {
    const schema = z.object({
      nome: z.string(),
      programaId: z.string().uuid(),
      custoMensal: z.number().positive(),
      pontosMensais: z.number().positive()
    });
    const data = schema.parse(req.body);
    const clube = await prisma.clubeFidelidade.create({ data });
    return res.status(201).json(clube);
  }

  async assinarClube(req: Request, res: Response) {
    const schema = z.object({
      contaProgramaId: z.string().uuid(),
      clubeId: z.string().uuid()
    });
    const data = schema.parse(req.body);
    const contaAtualizada = await prisma.contaPrograma.update({
      where: { id: data.contaProgramaId },
      data: { clubeId: data.clubeId }
    });
    return res.json(contaAtualizada);
  }
}
