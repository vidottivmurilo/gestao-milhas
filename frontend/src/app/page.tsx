'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const [metricas, setMetricas] = useState<any>(null);
  const [titularesBase, setTitularesBase] = useState<any[]>([]);
  const [lotesBase, setLotesBase] = useState<any[]>([]);
  
  const [novoLote, setNovoLote] = useState('');

  // Filtros
  const [fLote, setFLote] = useState('');
  const [fTitular, setFTitular] = useState('');
  const [fDataIni, setFDataIni] = useState('');
  const [fDataFim, setFDataFim] = useState('');

  const carregarBases = async () => {
    try {
      const [t, d] = await Promise.all([api.get('/contas'), api.get('/dashboard')]);
      setTitularesBase(t.data);
      setLotesBase(d.data.lotes); // Lotes globais para o dropdown antes de filtrar
    } catch(e) {}
  };

  const loadDashboard = async () => {
    try {
      let query = '?';
      if (fLote) query += `loteId=${fLote}&`;
      if (fTitular) query += `titularId=${fTitular}&`;
      if (fDataIni) query += `dataInicio=${fDataIni}&`;
      if (fDataFim) query += `dataFim=${fDataFim}&`;

      const res = await api.get(`/dashboard${query}`);
      setMetricas(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { 
    carregarBases(); 
    loadDashboard();
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [fLote, fTitular, fDataIni, fDataFim]);

  const limparFiltros = () => {
    setFLote(''); setFTitular(''); setFDataIni(''); setFDataFim('');
  };

  const handleCriarLote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/lotes', { nome: novoLote });
      setNovoLote('');
      carregarBases(); loadDashboard();
    } catch (err: any) { alert(err.response?.data?.error || 'Erro ao criar lote'); }
  };

  const handleDesativarLote = async () => {
    if(!confirm('Deseja fechar o lote ativo permanentemente?')) return;
    try { await api.post('/lotes/fechar'); carregarBases(); loadDashboard(); } catch(e) {}
  };

  const handleEditLote = async (id: string, nomeAtual: string) => {
    const nome = prompt('Novo nome para a Sprint:', nomeAtual);
    if (!nome) return;
    try { await api.put(`/lotes/${id}`, { nome }); carregarBases(); loadDashboard(); } catch(e){}
  };

  const handleDeleteLote = async (id: string) => {
    if(!confirm('Isso vai apagar TODAS as compras e vendas deste lote! Confirmar EXCLUSÃO?')) return;
    try { await api.delete(`/lotes/${id}`); carregarBases(); loadDashboard(); } catch(e){}
  };

  const format = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);

  if (!metricas) return <div className="p-8 text-white">Calculando Visão Executiva...</div>;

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
            <select value={fLote} onChange={e=>setFLote(e.target.value)} className="cfo-input !py-2 !text-sm">
               <option value="">Todas as Sprints</option>
               {lotesBase.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
         </div>
         <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-slate-400 mb-1">Filtrar por Titular (CPF)</label>
            <select value={fTitular} onChange={e=>setFTitular(e.target.value)} className="cfo-input !py-2 !text-sm">
               <option value="">Todos os Titulares</option>
               {titularesBase.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
         </div>
         <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Data Inicial</label>
            <input type="date" value={fDataIni} onChange={e=>setFDataIni(e.target.value)} className="cfo-input !py-2 !text-sm" />
         </div>
         <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Data Final</label>
            <input type="date" value={fDataFim} onChange={e=>setFDataFim(e.target.value)} className="cfo-input !py-2 !text-sm" />
         </div>
         {(fLote || fTitular || fDataIni || fDataFim) && (
            <button onClick={limparFiltros} className="text-rose-400 text-sm font-medium hover:text-rose-300 px-2 py-2">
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
          <div className="p-5 border-b border-[#1E293B] bg-[#0F172A]"><h3 className="font-bold text-white text-lg">Desempenho por Conta</h3></div>
          <div className="flex-1 p-5 overflow-auto max-h-[400px]">
             {metricas.contas.map((c: any) => (
                <div key={c.id} className="flex justify-between items-center p-3 mb-2 rounded bg-slate-800/50 border border-slate-700">
                   <div>
                      <div className="font-bold text-white">{c.titular.nome}</div>
                      <div className="text-xs text-blue-400 font-bold">{c.programa.nome}</div>
                   </div>
                   <div className="text-right">
                      <div className="text-sm font-bold text-slate-300">{new Intl.NumberFormat('pt-BR').format(c.saldoTotal)} pts</div>
                      <div className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 mt-1 rounded">CPM: {format(c.cpm)}</div>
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
          <div className="flex-1 p-5 overflow-auto max-h-[400px] space-y-4">
             {metricas.lotes.map((l: any) => (
                <div key={l.id} className={`p-4 rounded-lg border ${l.status === 'ABERTO' ? 'border-blue-500 bg-blue-900/20' : 'border-slate-700 bg-slate-800/50'}`}>
                   <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-white text-lg flex items-center gap-2">
                           {l.nome} {l.status === 'ABERTO' && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">Ativa</span>}
                        </h4>
                        <p className="text-xs text-slate-400">Desde {new Date(l.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex space-x-2">
                         <button onClick={() => handleEditLote(l.id, l.nome)} className="text-blue-400 hover:text-blue-300 font-bold text-[10px] uppercase">Editar</button>
                         <button onClick={() => handleDeleteLote(l.id)} className="text-rose-500 hover:text-rose-400 font-bold text-[10px] uppercase">Apagar</button>
                      </div>
                   </div>
                   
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
                        <div className={`font-bold ${l.lucro > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>{format(l.lucro)}</div>
                      </div>
                   </div>

                   {l.status === 'ABERTO' && (
                      <button onClick={handleDesativarLote} className="w-full py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-sm font-medium transition-colors">
                        Encerrar Sprint
                      </button>
                   )}
                </div>
             ))}

             {!metricas.lotes.some((l:any) => l.status === 'ABERTO') && (
               <form onSubmit={handleCriarLote} className="mt-4 pt-4 border-t border-slate-700">
                 <h4 className="text-sm font-bold text-slate-300 mb-3">Abrir Nova Sprint</h4>
                 <div className="flex gap-2">
                    <input type="text" required value={novoLote} onChange={e=>setNovoLote(e.target.value)} className="cfo-input flex-1" placeholder="Nome do Lote" />
                    <button type="submit" className="btn-primary">Iniciar</button>
                 </div>
               </form>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
