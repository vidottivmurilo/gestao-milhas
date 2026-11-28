import { Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const defaultPrisma = new PrismaClient();

const criarContaSchema = z.object({
  nome: z.string('Informe um nome válido.').trim().min(1, 'Informe um nome válido.'),
  cpf: z.string().trim().optional(),
});

const editarContaSchema = z.object({
  nome: z.string('Informe um nome válido.').trim().min(1, 'Informe um nome válido.'),
});

export class CadastroController {
  constructor(private readonly db: PrismaClient = defaultPrisma) {}

  criarConta = async (req: Request, res: Response) => {
    const parsed = criarContaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Informe um nome válido.' });
    }

    const data = parsed.data;
    const titular = await this.db.titular.create({
      data: { nome: data.nome, cpf: data.cpf || `cpf-${Date.now()}` },
    });
    return res.status(201).json(titular);
  };

  getContas = async (req: Request, res: Response) => {
    const contas = await this.db.titular.findMany({ orderBy: { nome: 'asc' } });
    return res.json(contas);
  };

  editarConta = async (req: Request, res: Response) => {
    const parsed = editarContaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Informe um nome válido.' });
    }

    const upd = await this.db.titular.update({
      where: { id: req.params.id as string },
      data: { nome: parsed.data.nome },
    });
    return res.json(upd);
  };

  excluirConta = async (req: Request, res: Response) => {
    await this.db.titular.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  };

  criarPrograma = async (req: Request, res: Response) => {
    const data = z
      .object({
        nome: z.string(),
        limiteCpfs: z.number().int().positive().optional(),
        regraResetDias: z.number().int().positive().optional(),
      })
      .parse(req.body);

    const p = await this.db.programaFidelidade.create({
      data: {
        nome: data.nome,
        limiteCpfs: data.limiteCpfs || 24,
        regraResetDias: data.regraResetDias || 365,
      },
    });
    return res.status(201).json(p);
  };

  getProgramas = async (req: Request, res: Response) => {
    const p = await this.db.programaFidelidade.findMany({ orderBy: { nome: 'asc' } });
    return res.json(p);
  };

  editarPrograma = async (req: Request, res: Response) => {
    const data = z
      .object({
        nome: z.string().optional(),
        limiteCpfs: z.number().int().positive().optional(),
        regraResetDias: z.number().int().positive().optional(),
      })
      .parse(req.body);

    const upd = await this.db.programaFidelidade.update({
      where: { id: req.params.id as string },
      data: {
        ...(data.nome && { nome: data.nome }),
        ...(data.limiteCpfs !== undefined && { limiteCpfs: data.limiteCpfs }),
        ...(data.regraResetDias !== undefined && { regraResetDias: data.regraResetDias }),
      },
    });
    return res.json(upd);
  };

  excluirPrograma = async (req: Request, res: Response) => {
    await this.db.programaFidelidade.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  };

  vincular = async (req: Request, res: Response) => {
    const schema = z.object({
      contaId: z.string().uuid(),
      programaId: z.string().uuid(),
    });
    const data = schema.parse(req.body);
    const vinc = await this.db.contaPrograma.create({
      data: {
        titularId: data.contaId,
        programaId: data.programaId,
      },
    });
    return res.status(201).json(vinc);
  };

  getVinculos = async (req: Request, res: Response) => {
    const vinculos = await this.db.contaPrograma.findMany({
      include: { titular: true, programa: true, clube: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(vinculos);
  };

  excluirVinculo = async (req: Request, res: Response) => {
    await this.db.contaPrograma.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  };
}
