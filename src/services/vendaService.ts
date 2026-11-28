export interface ResultadoCalculoVenda {
  custoMedioUnitario: number;
  cpmCusto: number;
  custoDestaVenda: number;
  lucro: number;
  novoSaldoTotal: number;
  novoCustoTotal: number;
}

/**
 * Calcula o custo proporcional e o novo saldo/custo de uma ContaPrograma ao registrar uma venda.
 *
 * Regras:
 * - Custo médio unitário derivado exclusivamente da própria conta (`custoTotal / saldoTotal`).
 * - Vendas parciais abatem custo proporcional, preservando o CPM do saldo restante inalterado.
 * - Venda total (`quantidade === saldoTotal`) zera saldo e custo exatamente para `0` sem resíduo decimal.
 */
export function calcularAbatimentoVenda(
  saldoTotal: number,
  custoTotal: number,
  quantidade: number,
  precoVenda: number
): ResultadoCalculoVenda {
  const custoEfetivo = Math.max(0, custoTotal);
  const custoMedioUnitario = saldoTotal > 0 ? custoEfetivo / saldoTotal : 0;
  const isVendaTotal = quantidade === saldoTotal;

  const custoDestaVenda = isVendaTotal
    ? custoEfetivo
    : saldoTotal > 0
      ? (custoEfetivo * quantidade) / saldoTotal
      : 0;

  const novoSaldoTotal = isVendaTotal ? 0 : saldoTotal - quantidade;
  const novoCustoTotal = isVendaTotal ? 0 : Math.max(0, custoEfetivo - custoDestaVenda);
  const lucro = precoVenda - custoDestaVenda;
  const cpmCusto = Number((custoMedioUnitario * 1000).toFixed(2));

  return {
    custoMedioUnitario,
    cpmCusto,
    custoDestaVenda,
    lucro,
    novoSaldoTotal,
    novoCustoTotal,
  };
}
