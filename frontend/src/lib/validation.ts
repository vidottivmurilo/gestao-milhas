export const NOME_INVALIDO_MESSAGE = 'Informe um nome válido.';

export type NomeValidationResult =
  | { valido: true; nome: string }
  | { valido: false; error: string };

export function validarNomeObrigatorio(valor: string): NomeValidationResult {
  const nome = valor.trim();
  if (!nome) {
    return { valido: false, error: NOME_INVALIDO_MESSAGE };
  }
  return { valido: true, nome };
}

export function extrairMensagemErroApi(err: unknown, fallback: string): string {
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
  return fallback;
}
