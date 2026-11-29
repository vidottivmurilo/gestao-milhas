export interface SimulacaoTransferenciaInput {
  pontos: string;
  custo: string;
  bonus: string;
  paridade: string;
  trava: string;
  fipe: string;
}

export interface SimulacaoTransferenciaPayload {
  pontosOrigem: number;
  custoOrigem: number;
  bonusPerc: number;
  paridade: number;
  travaTetoBonus: number;
  cotacaoFipe: number;
}

export interface SimulacaoTransferenciaResultado {
  pontosFinais: number;
  cpmDestino: number;
  valeAPena: boolean;
}

export type SimulacaoValidationResult =
  | { valido: true; payload: SimulacaoTransferenciaPayload }
  | { valido: false; error: string };

export const ERRO_PADRAO_SIMULACAO =
  'Não foi possível calcular a simulação. Verifique os valores informados e tente novamente.';

function parseNumero(valor: string): number {
  const normalizado = valor.trim().replace(',', '.');
  if (!normalizado) return Number.NaN;
  return Number(normalizado);
}

export function validarSimulacaoTransferencia(
  input: SimulacaoTransferenciaInput,
): SimulacaoValidationResult {
  const pontosOrigem = parseNumero(input.pontos);
  if (!Number.isFinite(pontosOrigem) || pontosOrigem <= 0) {
    return { valido: false, error: 'Informe uma quantidade de pontos maior que zero.' };
  }

  const custoOrigem = parseNumero(input.custo);
  if (!Number.isFinite(custoOrigem) || custoOrigem < 0) {
    return { valido: false, error: 'O custo total atual deve ser zero ou maior.' };
  }

  const bonusPerc = parseNumero(input.bonus);
  if (!Number.isFinite(bonusPerc) || bonusPerc < 0) {
    return { valido: false, error: 'O bônus da promoção deve ser zero ou maior.' };
  }

  const paridade = parseNumero(input.paridade);
  if (!Number.isFinite(paridade) || paridade <= 0) {
    return { valido: false, error: 'A paridade deve ser maior que zero.' };
  }

  const travaTrimmed = input.trava.trim();
  const travaTetoBonus = travaTrimmed === '' ? 0 : parseNumero(travaTrimmed);
  if (!Number.isFinite(travaTetoBonus) || travaTetoBonus < 0) {
    return { valido: false, error: 'A trava/teto de bônus deve ser zero ou maior.' };
  }

  const cotacaoFipe = parseNumero(input.fipe);
  if (!Number.isFinite(cotacaoFipe) || cotacaoFipe <= 0) {
    return { valido: false, error: 'Informe uma cotação FIPE maior que zero.' };
  }

  return {
    valido: true,
    payload: {
      pontosOrigem,
      custoOrigem,
      bonusPerc,
      paridade,
      travaTetoBonus,
      cotacaoFipe,
    },
  };
}

export function extrairErroSimulacao(err: unknown): string {
  if (typeof err === 'object' && err !== null) {
    const response = (err as { response?: { data?: { error?: unknown; message?: unknown } } }).response;
    const apiError = response?.data?.error;
    if (typeof apiError === 'string' && apiError.trim()) {
      return apiError.trim();
    }
    const apiMessage = response?.data?.message;
    if (typeof apiMessage === 'string' && apiMessage.trim()) {
      return apiMessage.trim();
    }
  }
  return ERRO_PADRAO_SIMULACAO;
}

export function formatarPontos(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(valor);
}

export function formatarMoedaBRL(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}
