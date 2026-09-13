import { Request, Response } from 'express';
import { z } from 'zod';

export class SimuladorController {
  async simularCompra(req: Request, res: Response) {
    const schema = z.object({
      pontos: z.number().positive(),
      precoBaseMilheiro: z.number().positive(),
      descontoPromo: z.number().min(0).max(100),
      descontoPix: z.number().min(0).max(100).default(0),
    });

    const data = schema.parse(req.body);

    // 1. Preço Base c/ Desconto: PB_D = PB * (1 - D)
    const precoBaseComDesconto = data.precoBaseMilheiro * (1 - (data.descontoPromo / 100));

    // 2. Custo Bruto (Sem Pagamento): C_Bruto = (P / 1000) * PB_D
    const custoBruto = (data.pontos / 1000) * precoBaseComDesconto;

    // 3. Custo Final (Total a Pagar): C_Final = C_Bruto * (1 - DPix)
    const custoFinal = custoBruto * (1 - (data.descontoPix / 100));

    // 4. CPM dos Pontos Comprados: CPM = (C_Final / P) * 1000
    const cpmFinal = (custoFinal / data.pontos) * 1000;

    return res.json({
      resumo: {
        pontos: data.pontos,
        precoBaseMilheiro: data.precoBaseMilheiro,
        descontoPromo: data.descontoPromo + '%',
        descontoPix: data.descontoPix + '%'
      },
      calculos: {
        precoBaseComDesconto: Number(precoBaseComDesconto.toFixed(2)),
        custoBruto: Number(custoBruto.toFixed(2)),
        custoFinal: Number(custoFinal.toFixed(2)),
        cpmFinal: Number(cpmFinal.toFixed(2)),
      }
    });
  }
}
