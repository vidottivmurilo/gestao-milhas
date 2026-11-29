import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { CadastroController } from '../src/controllers/CadastroController';
import { LoteController } from '../src/controllers/LoteController';
import { errorHandler } from '../src/middlewares/errorHandler';

interface TitularState {
  id: string;
  nome: string;
  cpf: string;
  createdAt: Date;
}

interface LoteState {
  id: string;
  nome: string;
  status: string;
  createdAt: Date;
}

function createInMemoryPrisma() {
  const state = {
    titulares: [] as TitularState[],
    lotes: [] as LoteState[],
  };

  const client = {
    titular: {
      create: async ({ data }: { data: { nome: string; cpf: string } }) => {
        const created: TitularState = {
          id: crypto.randomUUID(),
          nome: data.nome,
          cpf: data.cpf,
          createdAt: new Date(),
        };
        state.titulares.push(created);
        return { ...created };
      },
      update: async ({ where, data }: { where: { id: string }; data: { nome: string } }) => {
        const found = state.titulares.find((t) => t.id === where.id);
        if (!found) throw new Error('Titular não encontrado');
        found.nome = data.nome;
        return { ...found };
      },
      findMany: async () => state.titulares.map((t) => ({ ...t })),
    },
    loteOperacao: {
      findFirst: async ({ where }: { where: { status?: string } }) => {
        const found = state.lotes.find((l) => !where.status || l.status === where.status);
        return found ? { ...found } : null;
      },
      create: async ({ data }: { data: { nome: string } }) => {
        const created: LoteState = {
          id: crypto.randomUUID(),
          nome: data.nome,
          status: 'ABERTO',
          createdAt: new Date(),
        };
        state.lotes.push(created);
        return { ...created };
      },
      update: async ({ where, data }: { where: { id: string }; data: { nome?: string; status?: string } }) => {
        const found = state.lotes.find((l) => l.id === where.id);
        if (!found) throw new Error('Lote não encontrado');
        if (data.nome !== undefined) found.nome = data.nome;
        if (data.status !== undefined) found.status = data.status;
        return { ...found };
      },
    },
  };

  return { db: client as unknown as PrismaClient, state };
}

describe('Validação e trim de nomes em /lotes e /contas — Critérios de Aceite Issue #32', () => {
  let server: http.Server;
  let baseUrl: string;
  let state: ReturnType<typeof createInMemoryPrisma>['state'];

  beforeEach(async () => {
    const mock = createInMemoryPrisma();
    state = mock.state;

    const app = express();
    app.use(express.json());

    const cadastroController = new CadastroController(mock.db);
    const loteController = new LoteController(mock.db);

    app.post('/contas', cadastroController.criarConta);
    app.put('/contas/:id', cadastroController.editarConta);
    app.post('/lotes', loteController.criarLote);
    app.put('/lotes/:id', loteController.editarLote);
    app.use(errorHandler);

    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Endereço inválido');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('CA-3: rejeita com 400 criação de lote ou titular com espaços em branco ou vazio sem gravar no banco', async () => {
    for (const invalidBody of [{ nome: '   ' }, { nome: '' }, { nome: '\t\n  ' }, {}]) {
      const resLote = await fetch(`${baseUrl}/lotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidBody),
      });
      assert.equal(resLote.status, 400);
      assert.deepEqual(await resLote.json(), { error: 'Informe um nome válido.' });

      const resConta = await fetch(`${baseUrl}/contas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidBody),
      });
      assert.equal(resConta.status, 400);
      assert.deepEqual(await resConta.json(), { error: 'Informe um nome válido.' });
    }

    assert.equal(state.lotes.length, 0);
    assert.equal(state.titulares.length, 0);
  });

  it('CA-4: remove espaços extras nas extremidades ao salvar novo lote e novo titular', async () => {
    const resLote = await fetch(`${baseUrl}/lotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '  Sprint Novembro  ' }),
    });
    assert.equal(resLote.status, 201);
    const lote = await resLote.json();
    assert.equal(lote.nome, 'Sprint Novembro');
    assert.equal(state.lotes[0].nome, 'Sprint Novembro');

    const resConta = await fetch(`${baseUrl}/contas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '  Maria Souza  ' }),
    });
    assert.equal(resConta.status, 201);
    const conta = await resConta.json();
    assert.equal(conta.nome, 'Maria Souza');
    assert.equal(state.titulares[0].nome, 'Maria Souza');
  });

  it('CA-5: bloqueia edição com apenas espaços preservando o nome original e faz trim em edição válida', async () => {
    state.lotes.push({
      id: 'lote-1',
      nome: 'Sprint Original',
      status: 'ABERTO',
      createdAt: new Date(),
    });
    state.titulares.push({
      id: 'tit-1',
      nome: 'João Original',
      cpf: '12345678900',
      createdAt: new Date(),
    });

    const badLote = await fetch(`${baseUrl}/lotes/lote-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '   ' }),
    });
    assert.equal(badLote.status, 400);
    assert.deepEqual(await badLote.json(), { error: 'Informe um nome válido.' });
    assert.equal(state.lotes[0].nome, 'Sprint Original');

    const badConta = await fetch(`${baseUrl}/contas/tit-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '   ' }),
    });
    assert.equal(badConta.status, 400);
    assert.deepEqual(await badConta.json(), { error: 'Informe um nome válido.' });
    assert.equal(state.titulares[0].nome, 'João Original');

    const okLote = await fetch(`${baseUrl}/lotes/lote-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '  Sprint Atualizada  ' }),
    });
    assert.equal(okLote.status, 200);
    assert.equal((await okLote.json()).nome, 'Sprint Atualizada');
    assert.equal(state.lotes[0].nome, 'Sprint Atualizada');

    const okConta = await fetch(`${baseUrl}/contas/tit-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '  Maria Atualizada  ' }),
    });
    assert.equal(okConta.status, 200);
    assert.equal((await okConta.json()).nome, 'Maria Atualizada');
    assert.equal(state.titulares[0].nome, 'Maria Atualizada');
  });
});
