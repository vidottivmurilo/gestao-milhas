'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { extrairMensagemErroApi, validarNomeObrigatorio } from '@/lib/validation';

interface TitularResumo {
  id: string;
  nome: string;
}

interface LoteResumo {
  id: string;
  nome: string;
  status: string;
  createdAt: string;
  investido: number;
  faturamento: number;
  lucro: number;
}

interface ContaDesempenho {
  id: string;
  saldoTotal: number;
  cpm: number;
  titular: { nome: string };
  programa: { nome: string };
}

interface DashboardMetricas {
  lucroTotal: number;
  faturamentoTotal: number;
  custoTotalEstoque: number;
  contas: ContaDesempenho[];
  lotes: LoteResumo[];
}

export default function DashboardPage() {
  const [metricas, setMetricas] = useState<DashboardMetricas | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [titularesBase, setTitularesBase] = useState<TitularResumo[]>([]);
  const [lotesBase, setLotesBase] = useState<LoteResumo[]>([]);

  // Criação de sprint
  const [novoLote, setNovoLote] = useState('');
  const [loteFormError, setLoteFormError] = useState<string | null>(null);
  const [salvandoLote, setSalvandoLote] = useState(false);

  // Edição inline de sprint
  const [editingLoteId, setEditingLoteId] = useState<string | null>(null);
  const [editingLoteNome, setEditingLoteNome] = useState('');
  const [editingLoteError, setEditingLoteError] = useState<string | null>(null);
  const [salvandoEdicaoLote, setSalvandoEdicaoLote] = useState(false);

  // Erro de ações na lista de sprints (encerrar/excluir)
  const [loteActionError, setLoteActionError] = useState<string | null>(null);

  // Filtros
  const [fLote, setFLote] = useState('');
  const [fTitular, setFTitular] = useState('');
  const [fDataIni, setFDataIni] = useState('');
  const [fDataFim, setFDataFim] = useState('');

  const carregarBases = useCallback(async () => {
    try {
      const [t, d] = await Promise.all([api.get('/contas'), api.get('/dashboard')]);
      setTitularesBase(t.data);
      setLotesBase(d.data.lotes); // Lotes globais para o dropdown antes de filtrar
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (fLote) params.set('loteId', fLote);
      if (fTitular) params.set('titularId', fTitular);
      if (fDataIni) params.set('dataInicio', fDataIni);
      if (fDataFim) params.set('dataFim', fDataFim);
      const query = params.toString() ? `?${params.toString()}` : '';

      const res = await api.get(`/dashboard${query}`);
      setMetricas(res.data);
      setDashboardError(null);
    } catch (e) {
      console.error(e);
      setDashboardError(
        extrairMensagemErroApi(e, 'Não foi possível carregar os dados do painel. Tente novamente.'),
      );
    }
  }, [fLote, fTitular, fDataIni, fDataFim]);

  useEffect(() => {
    let ativo = true;
    const fetchBases = async () => {
      try {
        const [t, d] = await Promise.all([api.get('/contas'), api.get('/dashboard')]);
        if (!ativo) return;
        setTitularesBase(t.data);
        setLotesBase(d.data.lotes);
      } catch (e) {
        console.error(e);
      }
    };
    void fetchBases();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    const fetchDashboard = async () => {
      try {
        const params = new URLSearchParams();
        if (fLote) params.set('loteId', fLote);
        if (fTitular) params.set('titularId', fTitular);
        if (fDataIni) params.set('dataInicio', fDataIni);
        if (fDataFim) params.set('dataFim', fDataFim);
        const query = params.toString() ? `?${params.toString()}` : '';

        const res = await api.get(`/dashboard${query}`);
        if (!ativo) return;
        setMetricas(res.data);
        setDashboardError(null);
      } catch (e) {
        console.error(e);
        if (!ativo) return;
        setDashboardError(
          extrairMensagemErroApi(e, 'Não foi possível carregar os dados do painel. Tente novamente.'),
        );
      }
    };
    void fetchDashboard();
    return () => {
      ativo = false;
    };
  }, [fLote, fTitular, fDataIni, fDataFim]);

  const limparFiltros = () => {
    setFLote('');
    setFTitular('');
    setFDataIni('');
    setFDataFim('');
  };

  const handleCriarLote = async (e: React.FormEvent) => {
    e.preventDefault();
    const validacao = validarNomeObrigatorio(novoLote);
    if (!validacao.valido) {
      setLoteFormError(validacao.error);
      return;
    }

    setSalvandoLote(true);
    setLoteFormError(null);
    try {
      await api.post('/lotes', { nome: validacao.nome });
      setNovoLote('');
      await Promise.all([carregarBases(), loadDashboard()]);
    } catch (err: unknown) {
      setLoteFormError(
        extrairMensagemErroApi(err, 'Não foi possível criar a sprint. Tente novamente.'),
      );
    } finally {
      setSalvandoLote(false);
    }
  };

  const handleDesativarLote = async () => {
    if (!confirm('Deseja fechar o lote ativo permanentemente?')) return;
    setLoteActionError(null);
    try {
      await api.post('/lotes/fechar');
      await Promise.all([carregarBases(), loadDashboard()]);
    } catch (err: unknown) {
      setLoteActionError(
        extrairMensagemErroApi(err, 'Não foi possível encerrar a sprint. Tente novamente.'),
      );
    }
  };

  const iniciarEdicaoLote = (id: string, nomeAtual: string) => {
    setEditingLoteId(id);
    setEditingLoteNome(nomeAtual);
    setEditingLoteError(null);
    setLoteActionError(null);
  };

  const cancelarEdicaoLote = () => {
    setEditingLoteId(null);
    setEditingLoteNome('');
    setEditingLoteError(null);
  };

  const handleSalvarEdicaoLote = async (e: React.FormEvent, id: string, nomeAtual: string) => {
    e.preventDefault();
    const validacao = validarNomeObrigatorio(editingLoteNome);
    if (!validacao.valido) {
      setEditingLoteError(validacao.error);
      return;
    }

    if (validacao.nome === nomeAtual) {
      cancelarEdicaoLote();
      return;
    }

    setSalvandoEdicaoLote(true);
    setEditingLoteError(null);
    try {
      await api.put(`/lotes/${id}`, { nome: validacao.nome });
      cancelarEdicaoLote();
      await Promise.all([carregarBases(), loadDashboard()]);
    } catch (err: unknown) {
      setEditingLoteError(
        extrairMensagemErroApi(err, 'Não foi possível atualizar o nome da sprint. Tente novamente.'),
      );
    } finally {
      setSalvandoEdicaoLote(false);
    }
  };

  const handleDeleteLote = async (id: string) => {
    if (!confirm('Isso vai apagar TODAS as compras e vendas deste lote! Confirmar EXCLUSÃO?')) return;
    setLoteActionError(null);
    try {
      await api.delete(`/lotes/${id}`);
      if (editingLoteId === id) cancelarEdicaoLote();
      await Promise.all([carregarBases(), loadDashboard()]);
    } catch (err: unknown) {
      setLoteActionError(
        extrairMensagemErroApi(err, 'Não foi possível excluir a sprint. Tente novamente.'),
      );
    }
  };

  const format = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);

  if (!metricas) {
    if (dashboardError) {
      return (
        <div className="p-8 space-y-4">
          <div
            role="alert"
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {dashboardError}
          </div>
          <button
            type="button"
            onClick={() => {
              setDashboardError(null);
              carregarBases();
              loadDashboard();
            }}
            className="btn-primary"
          >
            Tentar novamente
          </button>
        </div>
      );
    }
    return <div className="p-8 text-white">Calculando Visão Executiva...</div>;
  }

  return (
    <div className="animate-in fade-in space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Painel de Governo (CFO)</h2>
          <p className="text-slate-400">Totalizadores e visões globais da sua história e sprints ativas.</p>
        </div>
      </header>

      {/* BARRA DE FILTROS */}
      <div className="bg-[#151E32] p-4 rounded-xl border border-[#1E293B] shadow-lg flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-medium text-slate-400 mb-1">Filtrar por Sprint/Lote</label>
          <select value={fLote} onChange={e => setFLote(e.target.value)} className="cfo-input !py-2 !text-sm">
            <option value="">Todas as Sprints</option>
            {lotesBase.map(l => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-medium text-slate-400 mb-1">Filtrar por Titular (CPF)</label>
          <select value={fTitular} onChange={e => setFTitular(e.target.value)} className="cfo-input !py-2 !text-sm">
            <option value="">Todos os Titulares</option>
            {titularesBase.map(t => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Data Inicial</label>
          <input type="date" value={fDataIni} onChange={e => setFDataIni(e.target.value)} className="cfo-input !py-2 !text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Data Final</label>
          <input type="date" value={fDataFim} onChange={e => setFDataFim(e.target.value)} className="cfo-input !py-2 !text-sm" />
        </div>
        {(fLote || fTitular || fDataIni || fDataFim) && (
          <button
            type="button"
            onClick={limparFiltros}
            className="text-rose-400 text-sm font-medium hover:text-rose-300 px-2 py-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Cards Topo (CFO) - RESPEITAM FILTROS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cfo-card-blue p-6">
          <h3 className="text-blue-200 font-medium text-sm uppercase tracking-wider mb-2">Lucro Líquido</h3>
          <div className="text-4xl font-bold">{format(metricas.lucroTotal)}</div>
        </div>
        <div className="cfo-card p-6">
          <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Faturamento Bruto</h3>
          <div className="text-3xl font-bold text-white">{format(metricas.faturamentoTotal)}</div>
        </div>
        <div className="cfo-card p-6 border-b-4 border-amber-500">
          <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Capital Injetado (Compras)</h3>
          <div className="text-3xl font-bold text-white">{format(metricas.custoTotalEstoque)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Contas Base */}
        <div className="cfo-card flex flex-col">
          <div className="p-5 border-b border-[#1E293B] bg-[#0F172A]">
            <h3 className="font-bold text-white text-lg">Desempenho por Conta</h3>
          </div>
          <div className="flex-1 p-5 overflow-auto max-h-[400px]">
            {metricas.contas.map(c => (
              <div key={c.id} className="flex justify-between items-center p-3 mb-2 rounded bg-slate-800/50 border border-slate-700">
                <div>
                  <div className="font-bold text-white">{c.titular.nome}</div>
                  <div className="text-xs text-blue-400 font-bold">{c.programa.nome}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-300">
                    {new Intl.NumberFormat('pt-BR').format(c.saldoTotal)} pts
                  </div>
                  <div className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 mt-1 rounded">
                    CPM: {format(c.cpm)}
                  </div>
                </div>
              </div>
            ))}
            {metricas.contas.length === 0 && <p className="text-slate-500 text-sm">Sem contas nesse filtro.</p>}
          </div>
        </div>

        {/* Lotes Sprints */}
        <div className="cfo-card flex flex-col">
          <div className="p-5 border-b border-[#1E293B] bg-[#0F172A] flex justify-between items-center">
            <h3 className="font-bold text-white text-lg">Histórico e Controle de Sprints</h3>
          </div>
          <div className="flex-1 p-5 overflow-auto max-h-[460px] space-y-4">
            {loteActionError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
              >
                {loteActionError}
              </div>
            )}

            {metricas.lotes.length === 0 && (
              <p className="text-slate-400 text-sm">Nenhuma sprint encontrada para o filtro atual.</p>
            )}

            {metricas.lotes.map(l => {
              const isEditing = editingLoteId === l.id;
              return (
                <div
                  key={l.id}
                  className={`p-4 rounded-lg border ${
                    l.status === 'ABERTO' ? 'border-blue-500 bg-blue-900/20' : 'border-slate-700 bg-slate-800/50'
                  }`}
                >
                  {isEditing ? (
                    <form
                      onSubmit={e => handleSalvarEdicaoLote(e, l.id, l.nome)}
                      noValidate
                      className="mb-4 space-y-2"
                    >
                      <label htmlFor={`editar-lote-${l.id}`} className="block text-xs font-medium text-slate-300">
                        Editar nome da Sprint
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id={`editar-lote-${l.id}`}
                          type="text"
                          value={editingLoteNome}
                          autoFocus
                          disabled={salvandoEdicaoLote}
                          aria-invalid={Boolean(editingLoteError)}
                          aria-describedby={editingLoteError ? `editar-lote-error-${l.id}` : undefined}
                          onChange={e => {
                            setEditingLoteNome(e.target.value);
                            if (editingLoteError) setEditingLoteError(null);
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Escape' && !salvandoEdicaoLote) {
                              cancelarEdicaoLote();
                            }
                          }}
                          className={`cfo-input flex-1 !py-2 !text-sm ${editingLoteError ? 'cfo-input-error' : ''}`}
                          placeholder="Nome do Lote"
                        />
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="submit"
                            disabled={salvandoEdicaoLote}
                            className="btn-primary !py-2 !px-4 text-sm"
                          >
                            {salvandoEdicaoLote ? 'Salvando...' : 'Salvar'}
                          </button>
                          <button
                            type="button"
                            disabled={salvandoEdicaoLote}
                            onClick={cancelarEdicaoLote}
                            className="btn-outline !py-2 !px-3 text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                      {editingLoteError && (
                        <p id={`editar-lote-error-${l.id}`} role="alert" className="text-xs text-rose-400">
                          {editingLoteError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-lg flex flex-wrap items-center gap-2 break-words">
                          <span>{l.nome}</span>
                          {l.status === 'ABERTO' && (
                            <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Ativa
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-400">Desde {new Date(l.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex space-x-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicaoLote(l.id, l.nome)}
                          className="text-blue-400 hover:text-blue-300 font-bold text-[10px] uppercase rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLote(l.id)}
                          className="text-rose-500 hover:text-rose-400 font-bold text-[10px] uppercase rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                        >
                          Apagar
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 text-sm mb-4 bg-slate-900/50 p-3 rounded border border-slate-700/50">
                    <div>
                      <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Injetado</div>
                      <div className="font-bold text-amber-400">{format(l.investido)}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Faturado</div>
                      <div className="font-bold text-white">{format(l.faturamento)}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Lucro Apurado</div>
                      <div className={`font-bold ${l.lucro > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {format(l.lucro)}
                      </div>
                    </div>
                  </div>

                  {l.status === 'ABERTO' && (
                    <button
                      type="button"
                      onClick={handleDesativarLote}
                      className="w-full py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      Encerrar Sprint
                    </button>
                  )}
                </div>
              );
            })}

            {!metricas.lotes.some(l => l.status === 'ABERTO') && (
              <form onSubmit={handleCriarLote} noValidate className="mt-4 pt-4 border-t border-slate-700">
                <label htmlFor="novo-lote-nome" className="block text-sm font-bold text-slate-300 mb-3">
                  Abrir Nova Sprint
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="novo-lote-nome"
                    type="text"
                    value={novoLote}
                    disabled={salvandoLote}
                    aria-invalid={Boolean(loteFormError)}
                    aria-describedby={loteFormError ? 'novo-lote-error' : undefined}
                    onChange={e => {
                      setNovoLote(e.target.value);
                      if (loteFormError) setLoteFormError(null);
                    }}
                    className={`cfo-input flex-1 ${loteFormError ? 'cfo-input-error' : ''}`}
                    placeholder="Nome do Lote"
                  />
                  <button
                    type="submit"
                    disabled={salvandoLote}
                    className="btn-primary shrink-0 sm:w-auto w-full"
                  >
                    {salvandoLote ? 'Salvando...' : 'Iniciar'}
                  </button>
                </div>
                {loteFormError && (
                  <p id="novo-lote-error" role="alert" className="mt-2 text-xs text-rose-400">
                    {loteFormError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
