import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { routes } from '../src/routes';
import { errorHandler } from '../src/middlewares/errorHandler';

describe('POST /simulador/transferencia — Critérios de Aceite Issue #31', () => {
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    const app = express();
    app.use(express.json());
    app.use(routes);
    app.use(errorHandler);

    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Endereço inválido');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('CA-2: retorna 200 OK com pontosFinais=100000, cpmDestino=17.5 e valeAPena=false para os valores padrão', async () => {
    const res = await fetch(`${baseUrl}/simulador/transferencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pontosOrigem: 50000,
        custoOrigem: 1750,
        bonusPerc: 100,
        paridade: 1,
        travaTetoBonus: 0,
        cotacaoFipe: 15,
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, {
      simulacao: {
        pontosFinais: 100000,
        cpmDestino: 17.5,
        valeAPena: false,
      },
    });
  });

  it('CA-3: retorna valeAPena=true quando cpmDestino é menor que cotacaoFipe (20)', async () => {
    const res = await fetch(`${baseUrl}/simulador/transferencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pontosOrigem: 50000,
        custoOrigem: 1750,
        bonusPerc: 100,
        paridade: 1,
        travaTetoBonus: 0,
        cotacaoFipe: 20,
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, {
      simulacao: {
        pontosFinais: 100000,
        cpmDestino: 17.5,
        valeAPena: true,
      },
    });
  });

  it('respeita travaTetoBonus quando informada e aceita travaTetoBonus omitida ou nula', async () => {
    const comTrava = await fetch(`${baseUrl}/simulador/transferencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pontosOrigem: 50000,
        custoOrigem: 1750,
        bonusPerc: 100,
        paridade: 1,
        travaTetoBonus: 20000,
        cotacaoFipe: 30,
      }),
    });

    assert.equal(comTrava.status, 200);
    const bodyTrava = await comTrava.json();
    assert.deepEqual(bodyTrava, {
      simulacao: {
        pontosFinais: 70000,
        cpmDestino: 25,
        valeAPena: true,
      },
    });

    const semTrava = await fetch(`${baseUrl}/simulador/transferencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pontosOrigem: 40000,
        custoOrigem: 1000,
        bonusPerc: 50,
        paridade: 2,
        travaTetoBonus: null,
        cotacaoFipe: 35,
      }),
    });

    assert.equal(semTrava.status, 200);
    const bodySemTrava = await semTrava.json();
    assert.deepEqual(bodySemTrava, {
      simulacao: {
        pontosFinais: 30000,
        cpmDestino: 33.33,
        valeAPena: true,
      },
    });
  });

  it('CA-4: rejeita com 400 valores inválidos (pontosOrigem <= 0, custoOrigem < 0, bonusPerc < 0, paridade <= 0, cotacaoFipe <= 0)', async () => {
    const invalidPayloads = [
      { pontosOrigem: 0, custoOrigem: 1750, bonusPerc: 100, paridade: 1, cotacaoFipe: 15 },
      { pontosOrigem: -100, custoOrigem: 1750, bonusPerc: 100, paridade: 1, cotacaoFipe: 15 },
      { pontosOrigem: 50000, custoOrigem: -10, bonusPerc: 100, paridade: 1, cotacaoFipe: 15 },
      { pontosOrigem: 50000, custoOrigem: 1750, bonusPerc: -5, paridade: 1, cotacaoFipe: 15 },
      { pontosOrigem: 50000, custoOrigem: 1750, bonusPerc: 100, paridade: 0, cotacaoFipe: 15 },
      { pontosOrigem: 50000, custoOrigem: 1750, bonusPerc: 100, paridade: 1, cotacaoFipe: 0 },
    ];

    for (const payload of invalidPayloads) {
      const res = await fetch(`${baseUrl}/simulador/transferencia`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 400);
      const body = await res.json();
      assert.equal(body.error, 'Dados inválidos para simulação.');
      assert.ok(Array.isArray(body.details) && body.details.length > 0);
    }
  });
});
