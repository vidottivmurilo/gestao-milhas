'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function EstoquePage() {
  const [vinculos, setVinculos] = useState<any[]>([]);
  const [historico, setHistorico] = useState<any[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<'ENTRADA' | 'TRANSFERENCIA'>('ENTRADA');

  // Form Entrada
  const [contaId, setContaId] = useState('');
  const [qtd, setQtd] = useState('');
  const [preco, setPreco] = useState('');

  // Form Transferência
  const [origemId, setOrigemId] = useState('');
  const [destinoId, setDestinoId] = useState('');
  const [qtdTransf, setQtdTransf] = useState('');
  const [bonusPerc, setBonusPerc] = useState('30');

  const loadAll = async () => {
    try {
      const [v, h] = await Promise.all([api.get('/contas-programas'), api.get('/estoque')]);
      setVinculos(v.data);
      setHistorico(h.data);
    } catch(e) {}
  };

  useEffect(() => { loadAll(); }, []);

  const contaOrigemSelecionada = vinculos.find(v => v.id === origemId);
  const contaDestinoSelecionada = vinculos.find(v => v.id === destinoId);

  // Cálculos dinâmicos da transferência em tempo real
  const qtdOrigemNum = Number(qtdTransf) || 0;
  const bonusPercNum = Number(bonusPerc) || 0;
  const milhasRecebidasEstimadas = qtdOrigemNum * (1 + (bonusPercNum / 100));

  let custoEstimado = 0;
  if (contaOrigemSelecionada && contaOrigemSelecionada.saldoTotal > 0 && contaOrigemSelecionada.custoTotal > 0) {
    if (qtdOrigemNum >= contaOrigemSelecionada.saldoTotal) {
      custoEstimado = contaOrigemSelecionada.custoTotal;
    } else {
      custoEstimado = (contaOrigemSelecionada.custoTotal / contaOrigemSelecionada.saldoTotal) * qtdOrigemNum;
    }
  }
  const cpmEstimado = milhasRecebidasEstimadas > 0 ? (custoEstimado / milhasRecebidasEstimadas) * 1000 : 0;

  const handleCreateEntrada = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/estoque/entrada', { contaProgramaId: contaId, quantidade: Number(qtd), precoTotal: Number(preco) });
      setQtd(''); setPreco(''); loadAll();
    } catch (err: any) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleTransferir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origemId || !destinoId) return alert('Selecione as contas de origem e destino.');
    if (origemId === destinoId) return alert('A conta de origem e destino devem ser diferentes.');
    if (qtdOrigemNum <= 0) return alert('Informe uma quantidade válida.');
    if (contaOrigemSelecionada && qtdOrigemNum > contaOrigemSelecionada.saldoTotal) {
      return alert(`Saldo insuficiente na origem (${contaOrigemSelecionada.saldoTotal.toLocaleString('pt-BR')} disponíveis).`);
    }

    try {
      await api.post('/estoque/transferir', {
        contaOrigemId: origemId,
        contaDestinoId: destinoId,
        quantidadeOrigem: qtdOrigemNum,
        bonusPerc: bonusPercNum
      });
      alert('Transferência realizada com sucesso!');
      setQtdTransf('');
      loadAll();
    } catch (err: any) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Erro ao realizar transferência');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ATENÇÃO: Estornar esta movimentação vai reverter o saldo e custo da conta vinculada! Confirma?')) return;
    try { await api.delete(`/estoque/${id}`); loadAll(); } catch (err) { alert('Erro ao excluir'); }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  const formatNum = (val: number) => new Intl.NumberFormat('pt-BR').format(val || 0);

  return (
    <div className="animate-in fade-in space-y-6">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Controle de Estoque & Transferências</h2>
          <p className="text-slate-400">Registre compras diretas ou transfira pontos entre parceiros e companhias aéreas com bônus.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Painel de Lançamento com Abas */}
        <div className="lg:col-span-1">
          <div className="cfo-card overflow-hidden">
            <div className="flex border-b border-[#1E293B]">
              <button
                type="button"
                onClick={() => setAbaAtiva('ENTRADA')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  abaAtiva === 'ENTRADA'
                    ? 'bg-amber-500/10 text-amber-400 border-b-2 border-amber-500'
                    : 'text-slate-400 hover:text-white bg-[#0F172A]'
                }`}
              >
                📥 Compra Direta
              </button>
              <button
                type="button"
                onClick={() => setAbaAtiva('TRANSFERENCIA')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  abaAtiva === 'TRANSFERENCIA'
                    ? 'bg-blue-500/10 text-blue-400 border-b-2 border-blue-500'
                    : 'text-slate-400 hover:text-white bg-[#0F172A]'
                }`}
              >
                🔄 Transferência com Bônus
              </button>
            </div>

            <div className="p-6">
              {abaAtiva === 'ENTRADA' ? (
                <form onSubmit={handleCreateEntrada} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Conta de Entrada</label>
                    <select required value={contaId} onChange={e => setContaId(e.target.value)} className="cfo-input">
                      <option value="">Selecione a conta...</option>
                      {vinculos.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.titular.nome} - {v.programa.nome} (Saldo: {formatNum(v.saldoTotal)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Quantidade de Pontos/Milhas</label>
                    <input type="number" required value={qtd} onChange={e => setQtd(e.target.value)} className="cfo-input" placeholder="Ex: 100000" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">R$ Custo Total Investido</label>
                    <input type="number" step="0.01" required value={preco} onChange={e => setPreco(e.target.value)} className="cfo-input" placeholder="Ex: 3500.00" />
                  </div>
                  <button type="submit" className="bg-amber-600 hover:bg-amber-500 transition-colors w-full py-2.5 rounded text-white font-semibold">
                    Registrar Compra
                  </button>
                </form>
              ) : (
                <form onSubmit={handleTransferir} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">1. Conta de Origem (Sai Pontos)</label>
                    <select required value={origemId} onChange={e => setOrigemId(e.target.value)} className="cfo-input">
                      <option value="">Selecione a origem (ex: Livelo)...</option>
                      {vinculos.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.titular.nome} - {v.programa.nome} ({formatNum(v.saldoTotal)} pts)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">2. Conta de Destino (Recebe Milhas)</label>
                    <select required value={destinoId} onChange={e => setDestinoId(e.target.value)} className="cfo-input">
                      <option value="">Selecione o destino (ex: LATAM)...</option>
                      {vinculos.filter(v => v.id !== origemId).map(v => (
                        <option key={v.id} value={v.id}>
                          {v.titular.nome} - {v.programa.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-medium text-slate-400">Pontos a Transferir</label>
                      {contaOrigemSelecionada && contaOrigemSelecionada.saldoTotal > 0 && (
                        <button
                          type="button"
                          onClick={() => setQtdTransf(String(contaOrigemSelecionada.saldoTotal))}
                          className="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase"
                        >
                          Tudo ({formatNum(contaOrigemSelecionada.saldoTotal)})
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      required
                      value={qtdTransf}
                      onChange={e => setQtdTransf(e.target.value)}
                      className="cfo-input"
                      placeholder="Ex: 100000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Bônus da Promoção (%)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        required
                        value={bonusPerc}
                        onChange={e => setBonusPerc(e.target.value)}
                        className="cfo-input flex-1"
                        placeholder="Ex: 30"
                      />
                      <div className="flex gap-1">
                        {['30', '40', '50', '100'].map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setBonusPerc(p)}
                            className={`px-2 py-1 text-xs rounded border ${
                              bonusPerc === p
                                ? 'bg-blue-600 border-blue-500 text-white font-bold'
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {p}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Resumo Dinâmico da Transferência */}
                  {qtdOrigemNum > 0 && (
                    <div className="bg-slate-900/60 p-3 rounded-lg border border-blue-500/30 text-xs space-y-1.5 animate-in fade-in">
                      <div className="flex justify-between text-slate-300">
                        <span>Milhas no Destino:</span>
                        <strong className="text-emerald-400 font-bold text-sm">+{formatNum(milhasRecebidasEstimadas)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Custo Movido:</span>
                        <strong className="text-white">{formatCurrency(custoEstimado)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
                        <span>Novo CPM no Destino:</span>
                        <strong className="text-blue-400 font-bold">{formatCurrency(cpmEstimado)}/milheiro</strong>
                      </div>
                    </div>
                  )}

                  <button type="submit" className="bg-blue-600 hover:bg-blue-500 transition-colors w-full py-2.5 rounded text-white font-semibold">
                    Executar Transferência
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Histórico de Movimentações */}
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <div className="p-4 bg-[#0F172A] border-b border-[#1E293B]">
              <h3 className="font-bold text-white text-base">Histórico de Operações no Estoque</h3>
            </div>
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Conta</th>
                  <th>Quantidade</th>
                  <th>Investido</th>
                  <th className="text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {historico.map(h => (
                  <tr key={h.id}>
                    <td className="text-xs text-slate-400">{new Date(h.createdAt).toLocaleDateString()}</td>
                    <td>
                      {h.tipo === 'ENTRADA' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Compra
                        </span>
                      )}
                      {h.tipo === 'TRANSFERENCIA_ENTRADA' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          Transf. Recebida
                        </span>
                      )}
                      {h.tipo === 'TRANSFERENCIA_SAIDA' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Transf. Enviada
                        </span>
                      )}
                      {h.tipo === 'SAIDA_VENDA' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          Venda
                        </span>
                      )}
                    </td>
                    <td className="text-sm font-medium text-white">
                      <div>{h.contaPrograma?.titular?.nome}</div>
                      <div className="text-[11px] text-slate-400">{h.contaPrograma?.programa?.nome} {h.descricao && `• ${h.descricao}`}</div>
                    </td>
                    <td className="font-bold text-white">{formatNum(h.quantidade)}</td>
                    <td className="text-slate-300">{formatCurrency(h.precoTotal)}</td>
                    <td className="text-right">
                      {h.tipo !== 'SAIDA_VENDA' && (
                        <button onClick={() => handleDelete(h.id)} className="text-rose-500 hover:text-rose-400 text-xs font-bold uppercase">
                          Estornar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {historico.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-500">Nenhuma movimentação registrada no estoque.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
