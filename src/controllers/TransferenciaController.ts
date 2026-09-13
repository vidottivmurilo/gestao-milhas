import { Request, Response } from 'express';
import { z } from 'zod';

export class TransferenciaController {
  async simular(req: Request, res: Response) {
    const schema = z.object({
      pontosTransferidos: z.number().positive(),
      pontosUsados: z.number().nonnegative(),
      pontosComprados: z.number().nonnegative(),
      cpmOrganico: z.number().nonnegative(),
      cpmCarrinho: z.number().nonnegative(),
      bonusPerc: z.number().nonnegative(),
      tetoBonus: z.number().positive().optional(),
      taxaConversao: z.number().positive().default(1),
      precoFipe: z.number().positive().optional()
    });

    const data = schema.parse(req.body);

    const custoUsados = (data.pontosUsados / 1000) * data.cpmOrganico;
    const custoComprados = (data.pontosComprados / 1000) * data.cpmCarrinho;
    const investimentoTotal = custoUsados + custoComprados;

    let bonusQtd = data.pontosTransferidos * (data.bonusPerc / 100);
    if (data.tetoBonus && bonusQtd > data.tetoBonus) {
      bonusQtd = data.tetoBonus;
    }

    const pontosFinais = data.pontosTransferidos + bonusQtd;
    const cpmDestino = (investimentoTotal / pontosFinais) * 1000;

    let valeAPena = null;
    let custoEfetivoParceiro = null;
    if (data.precoFipe) {
      const custoParidade = data.cpmOrganico * data.taxaConversao;
      custoEfetivoParceiro = custoParidade / (1 + (data.bonusPerc / 100));
      valeAPena = custoEfetivoParceiro < data.precoFipe ? 'SIM' : 'NÃO';
    }

    return res.json({
      resumo: data,
      calculos: {
        custoPontosUsados: Number(custoUsados.toFixed(2)),
        custoPontosComprados: Number(custoComprados.toFixed(2)),
        investimentoTotal: Number(investimentoTotal.toFixed(2)),
        bonusGerado: bonusQtd,
        pontosFinais: pontosFinais,
        cpmDestino: Number(cpmDestino.toFixed(2)),
        analiseParceiro: data.precoFipe ? {
          custoEfetivo: Number(custoEfetivoParceiro?.toFixed(2)),
          fipeBase: data.precoFipe,
          valeAPena
        } : null
      }
    });
  }
}
