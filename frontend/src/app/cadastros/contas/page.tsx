'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { extrairMensagemErroApi, validarNomeObrigatorio } from '@/lib/validation';

interface Titular {
  id: string;
  nome: string;
  createdAt: string;
}

export default function ContasPage() {
  const [nome, setNome] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [contas, setContas] = useState<Titular[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNome, setEditingNome] = useState('');
  const [editingError, setEditingError] = useState<string | null>(null);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  const carregarContas = useCallback(async () => {
    try {
      const res = await api.get('/contas');
      setContas(res.data);
      setListError(null);
    } catch (err: unknown) {
      console.error(err);
      setListError(
        extrairMensagemErroApi(err, 'Não foi possível carregar os titulares. Tente novamente.'),
      );
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;
    const fetchContas = async () => {
      try {
        const res = await api.get('/contas');
        if (!ativo) return;
        setContas(res.data);
        setListError(null);
      } catch (err: unknown) {
        console.error(err);
        if (!ativo) return;
        setListError(
          extrairMensagemErroApi(err, 'Não foi possível carregar os titulares. Tente novamente.'),
        );
      } finally {
        if (ativo) setCarregandoLista(false);
      }
    };
    void fetchContas();
    return () => {
      ativo = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const validacao = validarNomeObrigatorio(nome);
    if (!validacao.valido) {
      setFormError(validacao.error);
      return;
    }

    setSalvando(true);
    setFormError(null);
    try {
      await api.post('/contas', { nome: validacao.nome });
      setNome('');
      await carregarContas();
    } catch (err: unknown) {
      setFormError(
        extrairMensagemErroApi(err, 'Não foi possível gravar o titular. Tente novamente.'),
      );
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEdicao = (conta: Titular) => {
    setEditingId(conta.id);
    setEditingNome(conta.nome);
    setEditingError(null);
    setListError(null);
  };

  const cancelarEdicao = () => {
    setEditingId(null);
    setEditingNome('');
    setEditingError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent, id: string, nomeAtual: string) => {
    e.preventDefault();
    const validacao = validarNomeObrigatorio(editingNome);
    if (!validacao.valido) {
      setEditingError(validacao.error);
      return;
    }

    if (validacao.nome === nomeAtual) {
      cancelarEdicao();
      return;
    }

    setSalvandoEdicao(true);
    setEditingError(null);
    try {
      await api.put(`/contas/${id}`, { nome: validacao.nome });
      cancelarEdicao();
      await carregarContas();
    } catch (err: unknown) {
      setEditingError(
        extrairMensagemErroApi(err, 'Não foi possível atualizar o titular. Tente novamente.'),
      );
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente EXCLUIR este titular? Isso apagará os vínculos e transações dele.')) return;
    setListError(null);
    try {
      await api.delete(`/contas/${id}`);
      if (editingId === id) cancelarEdicao();
      await carregarContas();
    } catch (err: unknown) {
      setListError(
        extrairMensagemErroApi(err, 'Não foi possível excluir o titular. Tente novamente.'),
      );
    }
  };

  return (
    <div className="animate-in fade-in space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-white mb-2">Titulares e Contas Base</h2>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">Novo Cadastro</h3>
            <form onSubmit={handleCreate} noValidate className="space-y-4">
              <div>
                <label htmlFor="novo-titular-nome" className="block text-xs font-medium text-slate-400 mb-1.5">
                  Nome do Titular
                </label>
                <input
                  id="novo-titular-nome"
                  type="text"
                  value={nome}
                  disabled={salvando}
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? 'novo-titular-error' : undefined}
                  onChange={e => {
                    setNome(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className={`cfo-input ${formError ? 'cfo-input-error' : ''}`}
                  placeholder="Ex: João Silva"
                />
                {formError && (
                  <p id="novo-titular-error" role="alert" className="mt-2 text-xs text-rose-400">
                    {formError}
                  </p>
                )}
              </div>
              <button type="submit" disabled={salvando} className="btn-primary w-full">
                {salvando ? 'Salvando...' : 'Gravar Titular'}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <div className="p-4 bg-[#0F172A] flex justify-between items-center">
              <h3 className="font-bold text-white">Histórico</h3>
            </div>
            {listError && (
              <div
                role="alert"
                className="mx-4 mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300 flex items-center justify-between gap-3"
              >
                <span>{listError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCarregandoLista(true);
                    carregarContas();
                  }}
                  className="text-xs font-semibold text-rose-200 underline hover:text-white shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded"
                >
                  Tentar novamente
                </button>
              </div>
            )}
            <div className="overflow-x-auto max-h-[600px]">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Data</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {carregandoLista ? (
                    <tr>
                      <td colSpan={3} className="text-slate-400 text-sm py-6 text-center">
                        Carregando titulares...
                      </td>
                    </tr>
                  ) : contas.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-slate-400 text-sm py-6 text-center">
                        Nenhum titular cadastrado ainda.
                      </td>
                    </tr>
                  ) : (
                    contas.map(c => {
                      const isEditing = editingId === c.id;
                      return (
                        <tr key={c.id}>
                          <td className="font-medium text-white align-top">
                            {isEditing ? (
                              <form
                                id={`edit-titular-form-${c.id}`}
                                onSubmit={e => handleSaveEdit(e, c.id, c.nome)}
                                noValidate
                                className="space-y-1.5"
                              >
                                <input
                                  type="text"
                                  value={editingNome}
                                  autoFocus
                                  disabled={salvandoEdicao}
                                  aria-label={`Editar nome de ${c.nome}`}
                                  aria-invalid={Boolean(editingError)}
                                  aria-describedby={editingError ? `edit-titular-error-${c.id}` : undefined}
                                  onChange={e => {
                                    setEditingNome(e.target.value);
                                    if (editingError) setEditingError(null);
                                  }}
                                  onKeyDown={e => {
                                    if (e.key === 'Escape' && !salvandoEdicao) {
                                      cancelarEdicao();
                                    }
                                  }}
                                  className={`cfo-input !py-1.5 !px-3 !text-sm min-w-[180px] ${
                                    editingError ? 'cfo-input-error' : ''
                                  }`}
                                  placeholder="Ex: João Silva"
                                />
                                {editingError && (
                                  <p id={`edit-titular-error-${c.id}`} role="alert" className="text-xs text-rose-400">
                                    {editingError}
                                  </p>
                                )}
                              </form>
                            ) : (
                              c.nome
                            )}
                          </td>
                          <td className="text-slate-400 align-top whitespace-nowrap">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </td>
                          <td className="text-right align-top whitespace-nowrap space-x-3">
                            {isEditing ? (
                              <>
                                <button
                                  type="submit"
                                  form={`edit-titular-form-${c.id}`}
                                  disabled={salvandoEdicao}
                                  className="text-emerald-400 hover:text-emerald-300 font-medium text-xs uppercase tracking-wide rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-60"
                                >
                                  {salvandoEdicao ? 'Salvando...' : 'Salvar'}
                                </button>
                                <button
                                  type="button"
                                  disabled={salvandoEdicao}
                                  onClick={cancelarEdicao}
                                  className="text-slate-400 hover:text-slate-200 font-medium text-xs uppercase tracking-wide rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:opacity-60"
                                >
                                  Cancelar
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => iniciarEdicao(c)}
                                  className="text-blue-400 hover:text-blue-300 font-medium text-xs uppercase tracking-wide rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(c.id)}
                                  className="text-rose-500 hover:text-rose-400 font-medium text-xs uppercase tracking-wide rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                                >
                                  Excluir
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
