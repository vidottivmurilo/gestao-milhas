import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app';
import { calcularAbatimentoVenda } from '../src/services/vendaService';

interface ContaState {
  id: string;
  titularId: string;
  programaId: string;
  saldoTotal: number;
  custoTotal: number;
  titular: { nome: string };
  programa: { nome: string };
}

interface LoteState {
  id: string;
  nome: string;
  status: string;
  createdAt: Date;
}

interface TransacaoState {
  id: string;
  contaProgramaId: string;
  loteOperacaoId: string | null;
  tipo: string;
  quantidade: number;
  precoTotal: number;
  descricao: string | null;
  createdAt: Date;
}

interface VendaState {
  id: string;
  loteOperacaoId: string;
  contaProgramaId: string;
  quantidade: number;
  quantidadeCpfs: number;
  precoVenda: number;
  custoNaData: number;
  lucro: number;
  createdAt: Date;
}

function createInMemoryPrisma(initial: {
  contas: ContaState[];
  lotes: LoteState[];
  transacoes?: TransacaoState[];
  vendas?: VendaState[];
}) {
  const state = {
    contas: initial.contas.map((c) => ({ ...c })),
    lotes: initial.lotes.map((l) => ({ ...l })),
    transacoes: (initial.transacoes ?? []).map((t) => ({ ...t })),
    vendas: (initial.vendas ?? []).map((v) => ({ ...v })),
  };

  const client = {
    contaPrograma: {
      findUnique: async ({ where }: { where: { id: string } }) => {
        const found = state.contas.find((c) => c.id === where.id);
        return found ? { ...found } : null;
      },
      findMany: async () => state.contas.map((c) => ({ ...c })),
      update: async ({ where, data }: { where: { id: string }; data: Record<string, any> }) => {
        const conta = state.contas.find((c) => c.id === where.id);
        if (!conta) throw new Error('Conta not found');

        if (typeof data.saldoTotal === 'number') {
          conta.saldoTotal = data.saldoTotal;
        } else if (data.saldoTotal?.increment !== undefined) {
          conta.saldoTotal += data.saldoTotal.increment;
        } else if (data.saldoTotal?.decrement !== undefined) {
          conta.saldoTotal -= data.saldoTotal.decrement;
        }

        if (typeof data.custoTotal === 'number') {
          conta.custoTotal = data.custoTotal;
        } else if (data.custoTotal?.increment !== undefined) {
          conta.custoTotal += data.custoTotal.increment;
        } else if (data.custoTotal?.decrement !== undefined) {
          conta.custoTotal -= data.custoTotal.decrement;
        }

        return { ...conta };
      },
    },
    loteOperacao: {
      findFirst: async ({ where }: { where: { status?: string } }) => {
        const found = state.lotes.find((l) => !where.status || l.status === where.status);
        return found ? { ...found } : null;
      },
      findMany: async () =>
        state.lotes.map((l) => ({
          ...l,
          transacoes: state.transacoes.filter((t) => t.loteOperacaoId === l.id),
          vendas: state.vendas.filter((v) => v.loteOperacaoId === l.id),
        })),
    },
    venda: {
      create: async ({ data }: { data: Omit<VendaState, 'id' | 'createdAt'> }) => {
        const created: VendaState = {
          id: crypto.randomUUID(),
          createdAt: new Date(),
          ...data,
        };
        state.vendas.push(created);
        return { ...created };
      },
      findUnique: async ({ where }: { where: { id: string } }) => {
        const found = state.vendas.find((v) => v.id === where.id);
        return found ? { ...found } : null;
      },
      findMany: async () => state.vendas.map((v) => ({ ...v })),
      delete: async ({ where }: { where: { id: string } }) => {
        const idx = state.vendas.findIndex((v) => v.id === where.id);
        if (idx === -1) throw new Error('Venda not found');
        const [removed] = state.vendas.splice(idx, 1);
        return removed;
      },
    },
    transacao: {
      create: async ({ data }: { data: Omit<TransacaoState, 'id' | 'createdAt'> }) => {
        const created: TransacaoState = {
          id: crypto.randomUUID(),
          createdAt: new Date(),
          ...data,
        };
        state.transacoes.push(created);
        return { ...created };
      },
      findFirst: async ({ where }: { where: Record<string, any> }) => {
        const found = state.transacoes.find((t) =>
          Object.entries(where).every(([k, val]) => (t as Record<string, any>)[k] === val)
        );
        return found ? { ...found } : null;
      },
      findMany: async ({ where }: { where?: Record<string, any> } = {}) => {
        if (!where) return state.transacoes.map((t) => ({ ...t }));
        return state.transacoes.filter((t) =>
          Object.entries(where).every(([k, val]) => (t as Record<string, any>)[k] === val)
        );
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const idx = state.transacoes.findIndex((t) => t.id === where.id);
        if (idx === -1) throw new Error('Transacao not found');
        const [removed] = state.transacoes.splice(idx, 1);
        return removed;
      },
    },
    $transaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => {
      // Snapshot para garantir atomicidade em caso de rollback
      const snapshot = {
        contas: state.contas.map((c) => ({ ...c })),
        lotes: state.lotes.map((l) => ({ ...l })),
        transacoes: state.transacoes.map((t) => ({ ...t })),
        vendas: state.vendas.map((v) => ({ ...v })),
      };
      try {
        return await fn(client);
      } catch (err) {
        state.contas = snapshot.contas;
        state.lotes = snapshot.lotes;
        state.transacoes = snapshot.transacoes;
        state.vendas = snapshot.vendas;
        throw err;
      }
    },
  };

  return { db: client as unknown as PrismaClient, state };
}

describe('calcularAbatimentoVenda (unitário)', () => {
  it('mantém o CPM inalterado em venda parcial proporcional', () => {
    const res = calcularAbatimentoVenda(100_000, 1750, 40_000, 1000);

    assert.equal(res.custoMedioUnitario, 0.0175);
    assert.equal(res.cpmCusto, 17.5);
    assert.equal(res.custoDestaVenda, 700);
    assert.equal(res.lucro, 300);
    assert.equal(res.novoSaldoTotal, 60_000);
    assert.equal(res.novoCustoTotal, 1050);
    assert.equal((res.novoCustoTotal / res.novoSaldoTotal) * 1000, 17.5);
  });

  it('preserva o CPM e zera sem resíduo em vendas sequenciais com dízima periódica', () => {
    const cpmInicial = (1000 / 30_000) * 1000;

    const v1 = calcularAbatimentoVenda(30_000, 1000, 10_000, 400);
    assert.ok(Math.abs((v1.novoCustoTotal / v1.novoSaldoTotal) * 1000 - cpmInicial) < 1e-9);
    assert.equal(v1.cpmCusto, 33.33);

    const v2 = calcularAbatimentoVenda(v1.novoSaldoTotal, v1.novoCustoTotal, 10_000, 400);
    assert.ok(Math.abs((v2.novoCustoTotal / v2.novoSaldoTotal) * 1000 - cpmInicial) < 1e-9);
    assert.equal(v2.cpmCusto, 33.33);

    const v3 = calcularAbatimentoVenda(v2.novoSaldoTotal, v2.novoCustoTotal, 10_000, 400);
    assert.equal(v3.novoSaldoTotal, 0);
    assert.equal(v3.novoCustoTotal, 0);
    assert.ok(Math.abs(v1.custoDestaVenda + v2.custoDestaVenda + v3.custoDestaVenda - 1000) < 1e-9);
  });

  it('trata corretamente conta com custo zero (ex.: pontos orgânicos/bônus)', () => {
    const res = calcularAbatimentoVenda(50_000, 0, 20_000, 500);

    assert.equal(res.cpmCusto, 0);
    assert.equal(res.custoDestaVenda, 0);
    assert.equal(res.lucro, 500);
    assert.equal(res.novoSaldoTotal, 30_000);
    assert.equal(res.novoCustoTotal, 0);
  });
});

describe('API /vendas e /dashboard — Critérios de Aceite Issue #30', () => {
  const latamId = '11111111-1111-4111-8111-111111111111';
  const liveloId = '22222222-2222-4222-8222-222222222222';
  const loteId = '33333333-3333-4333-8333-333333333333';

  let server: http.Server;
  let baseUrl: string;
  let state: ReturnType<typeof createInMemoryPrisma>['state'];

  const setupServer = async (initial: Parameters<typeof createInMemoryPrisma>[0]) => {
    const mock = createInMemoryPrisma(initial);
    state = mock.state;
    const app = createApp(mock.db);
    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Endereço inválido');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  };

  beforeEach(async () => {
    await setupServer({
      contas: [
        {
          id: latamId,
          titularId: 'tit-1',
          programaId: 'prog-latam',
          saldoTotal: 100_000,
          custoTotal: 1750,
          titular: { nome: 'Murilo' },
          programa: { nome: 'LATAM' },
        },
        {
          id: liveloId,
          titularId: 'tit-1',
          programaId: 'prog-livelo',
          saldoTotal: 50_000,
          custoTotal: 1750,
          titular: { nome: 'Murilo' },
          programa: { nome: 'Livelo' },
        },
      ],
      lotes: [
        {
          id: loteId,
          nome: 'Sprint 1',
          status: 'ABERTO',
          createdAt: new Date(),
        },
      ],
      transacoes: [
        {
          id: 't-1',
          contaProgramaId: latamId,
          loteOperacaoId: loteId,
          tipo: 'ENTRADA',
          quantidade: 100_000,
          precoTotal: 1750,
          descricao: 'Compra LATAM',
          createdAt: new Date(),
        },
        {
          id: 't-2',
          contaProgramaId: liveloId,
          loteOperacaoId: loteId,
          tipo: 'ENTRADA',
          quantidade: 50_000,
          precoTotal: 1750,
          descricao: 'Compra Livelo',
          createdAt: new Date(),
        },
      ],
    });
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('CA-1, CA-2 e CA-3: vendas parciais mantêm CPM exato isolado por conta e venda total zera sem resíduo', async () => {
    // CA-1: venda parcial de 40.000 LATAM (com Livelo a R$ 35,00 no mesmo lote)
    const r1 = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 40_000,
        quantidadeCpfs: 1,
        precoVenda: 1000,
      }),
    });
    assert.equal(r1.status, 201);
    const body1 = await r1.json();
    assert.equal(body1.venda.custoNaData, 700);
    assert.equal(body1.venda.lucro, 300);
    assert.equal(body1.lucro, 300);
    assert.equal(body1.cpmCusto, 17.5);

    const dash1 = await (await fetch(`${baseUrl}/dashboard`)).json();
    const latamDash1 = dash1.contas.find((c: any) => c.id === latamId);
    const liveloDash1 = dash1.contas.find((c: any) => c.id === liveloId);
    assert.equal(latamDash1.saldoTotal, 60_000);
    assert.equal(latamDash1.cpm, 17.5);
    assert.equal(liveloDash1.saldoTotal, 50_000);
    assert.equal(liveloDash1.cpm, 35);

    // CA-2: segunda venda parcial de 30.000 LATAM
    const r2 = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 30_000,
        quantidadeCpfs: 1,
        precoVenda: 750,
      }),
    });
    assert.equal(r2.status, 201);
    const body2 = await r2.json();
    assert.equal(body2.cpmCusto, 17.5);
    assert.equal(body2.venda.custoNaData, 525);
    assert.equal(body2.lucro, 225);

    const contaApos2 = state.contas.find((c) => c.id === latamId)!;
    assert.equal(contaApos2.saldoTotal, 30_000);
    assert.equal(contaApos2.custoTotal, 525);

    const dash2 = await (await fetch(`${baseUrl}/dashboard`)).json();
    const latamDash2 = dash2.contas.find((c: any) => c.id === latamId);
    assert.equal(latamDash2.saldoTotal, 30_000);
    assert.equal(latamDash2.cpm, 17.5);

    // CA-3: venda total dos 30.000 restantes
    const r3 = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 30_000,
        quantidadeCpfs: 1,
        precoVenda: 750,
      }),
    });
    assert.equal(r3.status, 201);
    const body3 = await r3.json();
    assert.equal(body3.venda.custoNaData, 525);
    assert.equal(body3.cpmCusto, 17.5);

    const contaFinal = state.contas.find((c) => c.id === latamId)!;
    assert.equal(contaFinal.saldoTotal, 0);
    assert.equal(contaFinal.custoTotal, 0);

    const dash3 = await (await fetch(`${baseUrl}/dashboard`)).json();
    const latamDash3 = dash3.contas.find((c: any) => c.id === latamId);
    assert.equal(latamDash3.saldoTotal, 0);
    assert.equal(latamDash3.cpm, 0);
  });

  it('CA-4: rejeita venda com saldo insuficiente (400) sem alterar saldo ou custo da conta', async () => {
    const contaLatam = state.contas.find((c) => c.id === latamId)!;
    contaLatam.saldoTotal = 10_000;
    contaLatam.custoTotal = 175;

    const res = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 20_000,
        quantidadeCpfs: 1,
        precoVenda: 500,
      }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /Saldo insuficiente na conta/i);
    assert.equal(contaLatam.saldoTotal, 10_000);
    assert.equal(contaLatam.custoTotal, 175);
    assert.equal(state.vendas.length, 0);
  });

  it('CA-5: excluir venda via DELETE /vendas/:id restaura saldo, custo e CPM originais da conta', async () => {
    const createRes = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 40_000,
        quantidadeCpfs: 1,
        precoVenda: 1000,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();

    const delRes = await fetch(`${baseUrl}/vendas/${created.venda.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const contaRestaurada = state.contas.find((c) => c.id === latamId)!;
    assert.equal(contaRestaurada.saldoTotal, 100_000);
    assert.equal(contaRestaurada.custoTotal, 1750);
    assert.equal((contaRestaurada.custoTotal / contaRestaurada.saldoTotal) * 1000, 17.5);
    assert.equal(state.vendas.length, 0);
    assert.equal(
      state.transacoes.filter((t) => t.tipo === 'SAIDA_VENDA').length,
      0
    );
  });

  it('retorna 404 quando contaProgramaId não existe', async () => {
    const res = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: '99999999-9999-4999-8999-999999999999',
        quantidade: 10_000,
        quantidadeCpfs: 1,
        precoVenda: 300,
      }),
    });

    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, 'Conta não encontrada.');
  });

  it('retorna 400 quando não existe lote ativo sem alterar a conta', async () => {
    state.lotes = [];

    const res = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: latamId,
        quantidade: 10_000,
        quantidadeCpfs: 1,
        precoVenda: 300,
      }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /Nenhum lote ativo/i);
    const conta = state.contas.find((c) => c.id === latamId)!;
    assert.equal(conta.saldoTotal, 100_000);
    assert.equal(conta.custoTotal, 1750);
  });

  it('retorna 400 para payload inválido (Zod) e 404 ao excluir venda inexistente', async () => {
    const badRes = await fetch(`${baseUrl}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contaProgramaId: 'not-a-uuid',
        quantidade: -100,
        quantidadeCpfs: 0,
        precoVenda: 500,
      }),
    });
    assert.equal(badRes.status, 400);

    const notFoundDel = await fetch(`${baseUrl}/vendas/inexistente`, {
      method: 'DELETE',
    });
    assert.equal(notFoundDel.status, 404);
  });
});
