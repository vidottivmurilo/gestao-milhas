import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CadastroController {
  criarConta = async (req: Request, res: Response) => {
    const data = z.object({ nome: z.string(), cpf: z.string().optional() }).parse(req.body);
    const titular = await prisma.titular.create({ data: { nome: data.nome, cpf: data.cpf || `cpf-${Date.now()}` } });
    return res.status(201).json(titular);
  }
  
  getContas = async (req: Request, res: Response) => {
    const contas = await prisma.titular.findMany({ orderBy: { nome: 'asc' } });
    return res.json(contas);
  }

  editarConta = async (req: Request, res: Response) => {
    const data = z.object({ nome: z.string() }).parse(req.body);
    const upd = await prisma.titular.update({ where: { id: req.params.id as string }, data: { nome: data.nome } });
    return res.json(upd);
  }

  excluirConta = async (req: Request, res: Response) => {
    await prisma.titular.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  }

  criarPrograma = async (req: Request, res: Response) => {
    const data = z.object({
      nome: z.string(),
      limiteCpfs: z.number().int().positive().optional(),
      regraResetDias: z.number().int().positive().optional()
    }).parse(req.body);

    const p = await prisma.programaFidelidade.create({
      data: {
        nome: data.nome,
        limiteCpfs: data.limiteCpfs || 24,
        regraResetDias: data.regraResetDias || 365
      }
    });
    return res.status(201).json(p);
  }
  
  getProgramas = async (req: Request, res: Response) => {
    const p = await prisma.programaFidelidade.findMany({ orderBy: { nome: 'asc' } });
    return res.json(p);
  }

  editarPrograma = async (req: Request, res: Response) => {
    const data = z.object({
      nome: z.string().optional(),
      limiteCpfs: z.number().int().positive().optional(),
      regraResetDias: z.number().int().positive().optional()
    }).parse(req.body);

    const upd = await prisma.programaFidelidade.update({
      where: { id: req.params.id as string },
      data: {
        ...(data.nome && { nome: data.nome }),
        ...(data.limiteCpfs !== undefined && { limiteCpfs: data.limiteCpfs }),
        ...(data.regraResetDias !== undefined && { regraResetDias: data.regraResetDias })
      }
    });
    return res.json(upd);
  }

  excluirPrograma = async (req: Request, res: Response) => {
    await prisma.programaFidelidade.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  }

  vincular = async (req: Request, res: Response) => {
    const schema = z.object({
      contaId: z.string().uuid(),
      programaId: z.string().uuid()
    });
    const data = schema.parse(req.body);
    const vinc = await prisma.contaPrograma.create({
      data: {
        titularId: data.contaId,
        programaId: data.programaId
      }
    });
    return res.status(201).json(vinc);
  }

  getVinculos = async (req: Request, res: Response) => {
    const vinculos = await prisma.contaPrograma.findMany({
      include: { titular: true, programa: true, clube: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(vinculos);
  }

  excluirVinculo = async (req: Request, res: Response) => {
    await prisma.contaPrograma.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  }
}
