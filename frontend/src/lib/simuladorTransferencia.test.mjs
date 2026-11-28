import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ERRO_PADRAO_SIMULACAO,
  extrairErroSimulacao,
  formatarMoedaBRL,
  formatarPontos,
  validarSimulacaoTransferencia,
} from './simuladorTransferencia.ts';

test('valida valores padrão e assume travaTetoBonus = 0 quando vazio', () => {
  const res = validarSimulacaoTransferencia({
    pontos: '50000',
    custo: '1750',
    bonus: '100',
    paridade: '1',
    trava: '',
    fipe: '15',
  });

  assert.deepEqual(res, {
    valido: true,
    payload: {
      pontosOrigem: 50000,
      custoOrigem: 1750,
      bonusPerc: 100,
      paridade: 1,
      travaTetoBonus: 0,
      cotacaoFipe: 15,
    },
  });
});

test('aceita decimais com ponto ou vírgula em custo, paridade e FIPE', () => {
  const res = validarSimulacaoTransferencia({
    pontos: '50000',
    custo: '1750.50',
    bonus: '80,5',
    paridade: '1.25',
    trava: '300000',
    fipe: '17,50',
  });

  assert.deepEqual(res, {
    valido: true,
    payload: {
      pontosOrigem: 50000,
      custoOrigem: 1750.5,
      bonusPerc: 80.5,
      paridade: 1.25,
      travaTetoBonus: 300000,
      cotacaoFipe: 17.5,
    },
  });
});

test('rejeita entradas inválidas conforme contrato da API', () => {
  const base = {
    pontos: '50000',
    custo: '1750',
    bonus: '100',
    paridade: '1',
    trava: '0',
    fipe: '15',
  };

  assert.equal(validarSimulacaoTransferencia({ ...base, pontos: '0' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, pontos: '-10' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, custo: '-1' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, bonus: '-5' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, paridade: '0' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, trava: '-100' }).valido, false);
  assert.equal(validarSimulacaoTransferencia({ ...base, fipe: '0' }).valido, false);
});

test('formata pontos e moeda em pt-BR corretamente', () => {
  assert.equal(formatarPontos(100000), '100.000');
  assert.equal(formatarMoedaBRL(17.5).replace(/\u00a0/g, ' '), 'R$ 17,50');
});

test('extrai mensagem da API ou aplica erro padrão legível', () => {
  assert.equal(
    extrairErroSimulacao({ response: { data: { error: 'Dados inválidos para simulação.' } } }),
    'Dados inválidos para simulação.',
  );
  assert.equal(extrairErroSimulacao(new Error('Network Error')), ERRO_PADRAO_SIMULACAO);
});
