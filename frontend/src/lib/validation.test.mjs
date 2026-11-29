import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NOME_INVALIDO_MESSAGE,
  extrairMensagemErroApi,
  validarNomeObrigatorio,
} from './validation.ts';

test('rejeita string vazia', () => {
  assert.deepEqual(validarNomeObrigatorio(''), {
    valido: false,
    error: NOME_INVALIDO_MESSAGE,
  });
});

test('rejeita string contendo apenas espaços e quebras de linha', () => {
  assert.deepEqual(validarNomeObrigatorio('   '), {
    valido: false,
    error: NOME_INVALIDO_MESSAGE,
  });
  assert.deepEqual(validarNomeObrigatorio('\t  \n '), {
    valido: false,
    error: NOME_INVALIDO_MESSAGE,
  });
});

test('remove espaços extras nas pontas de nomes válidos', () => {
  assert.deepEqual(validarNomeObrigatorio('  Maria Souza  '), {
    valido: true,
    nome: 'Maria Souza',
  });
  assert.deepEqual(validarNomeObrigatorio('  Sprint Novembro  '), {
    valido: true,
    nome: 'Sprint Novembro',
  });
});

test('extrai mensagem de erro da API ou retorna fallback', () => {
  assert.equal(
    extrairMensagemErroApi({ response: { data: { error: 'Já existe uma sprint aberta.' } } }, 'Falha genérica'),
    'Já existe uma sprint aberta.',
  );
  assert.equal(
    extrairMensagemErroApi({ response: { data: { message: 'Erro de validação.' } } }, 'Falha genérica'),
    'Erro de validação.',
  );
  assert.equal(
    extrairMensagemErroApi({ response: { data: { error: '   ' } } }, 'Falha genérica'),
    'Falha genérica',
  );
  assert.equal(extrairMensagemErroApi(new Error('Network'), 'Falha genérica'), 'Falha genérica');
});
