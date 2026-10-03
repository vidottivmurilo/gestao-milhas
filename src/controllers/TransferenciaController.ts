import { Request, Response } from 'express';
import { z } from 'zod';

export class TransferenciaController {
  simular = async (req: Request, res: Response) => {
    const schema = z.object({
      pontosOrigem: z.number().positive(),
      custoOrigem: z.number().nonnegative(),
      bonusPerc: z.number().nonnegative(),
      paridade: z.number().positive(),
      travaTetoBonus: z.number().nonnegative().optional(),
      cotacaoFipe: z.number().positive()
    });

    const data = schema.parse(req.body);

    let bonusQtd = (data.pontosOrigem / data.paridade) * (data.bonusPerc / 100);
    if (data.travaTetoBonus && data.travaTetoBonus > 0 && bonusQtd > data.travaTetoBonus) {
      bonusQtd = data.travaTetoBonus;
    }

    const pontosDestinoSemBonus = data.pontosOrigem / data.paridade;
    const pontosFinais = pontosDestinoSemBonus + bonusQtd;
    const cpmDestino = (data.custoOrigem / pontosFinais) * 1000;

    const valeAPena = cpmDestino < data.cotacaoFipe;

    return res.json({
      simulacao: {
        pontosFinais,
        cpmDestino: Number(cpmDestino.toFixed(2)),
        valeAPena
      }
    });
  }
}
