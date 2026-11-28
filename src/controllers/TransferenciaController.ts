import { Request, Response } from 'express';
import { z } from 'zod';

const simulacaoTransferenciaSchema = z.object({
  pontosOrigem: z.number().positive(),
  custoOrigem: z.number().nonnegative(),
  bonusPerc: z.number().nonnegative(),
  paridade: z.number().positive(),
  travaTetoBonus: z.number().nonnegative().nullable().optional(),
  cotacaoFipe: z.number().positive(),
});

export class TransferenciaController {
  simular = async (req: Request, res: Response) => {
    const parsed = simulacaoTransferenciaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Dados inválidos para simulação.',
        details: parsed.error.issues,
      });
    }

    const data = parsed.data;

    const pontosDestinoSemBonus = data.pontosOrigem / data.paridade;
    let bonusQtd = pontosDestinoSemBonus * (data.bonusPerc / 100);
    if (data.travaTetoBonus && data.travaTetoBonus > 0 && bonusQtd > data.travaTetoBonus) {
      bonusQtd = data.travaTetoBonus;
    }

    const pontosFinais = pontosDestinoSemBonus + bonusQtd;
    const cpmDestino = (data.custoOrigem / pontosFinais) * 1000;

    const valeAPena = cpmDestino < data.cotacaoFipe;

    return res.status(200).json({
      simulacao: {
        pontosFinais,
        cpmDestino: Number(cpmDestino.toFixed(2)),
        valeAPena,
      },
    });
  };
}
