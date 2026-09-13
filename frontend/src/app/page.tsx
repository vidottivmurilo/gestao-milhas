'use client';

import { useEffect, useState } from 'react';
import { api } from '../lib/api';

interface LoteStatus {
  lote: string;
  pontosComprados: number;
  custoTotal: number;
  custoMedio: number;
  pontosVendidos: number;
  lucroTotal: number;
  status?: string;
}

export default function Home() {
  const [loteData, setLoteData] = useState<LoteStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/lotes/status')
      .then(res => {
        if (res.data.status === 'Nenhum lote ativo') {
          setLoteData(null);
        } else {
          setLoteData(res.data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="mb-10">
        <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Visão Geral</h2>
        <p className="text-slate-400">Acompanhe sua <span className="text-blue-400 font-medium">Sprint Ativa</span> e a lucratividade de suas milhas.</p>
      </header>

      {loading ? (
        <div className="glass-panel p-10 flex flex-col items-center justify-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-solid border-blue-500 border-r-transparent mb-4"></div>
          <p className="text-slate-400 font-medium">Carregando dados reais do Banco de Dados...</p>
        </div>
      ) : !loteData ? (
        <div className="glass-panel p-10 flex flex-col items-center justify-center border-amber-900/30">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-500 mb-4"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <p className="text-white font-medium text-lg mb-2">Nenhum Lote/Sprint Aberto no momento</p>
          <p className="text-slate-400 text-sm mb-6 text-center max-w-md">Para começar a registrar custos e ver sua lucratividade, você precisa abrir uma nova operação no sistema.</p>
          <button className="btn-primary" onClick={() => {
            const nome = prompt("Nome da nova operação (ex: 'Lote Smiles Setembro/2026'):");
            if (nome) {
               api.post('/lotes', { nome }).then(() => window.location.reload());
            }
          }}>
            Criar Primeiro Lote &rarr;
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 border-blue-900/30">
              <h3 className="text-sm font-medium text-slate-400 mb-1">Custo Médio (Lote Atual)</h3>
              <div className="text-3xl font-bold text-white flex items-baseline gap-1">
                {formatCurrency(loteData.custoMedio)} <span className="text-sm font-normal text-slate-500">/ milheiro</span>
              </div>
              <div className="mt-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Lote: {loteData.lote}
              </div>
            </div>
            
            <div className="glass-panel p-6">
              <h3 className="text-sm font-medium text-slate-400 mb-1">Custo Bruto Investido</h3>
              <div className="text-3xl font-bold text-white">{formatCurrency(loteData.custoTotal)}</div>
              <p className="mt-2 text-sm text-slate-400 font-medium flex items-center gap-1">
                {new Intl.NumberFormat('pt-BR').format(loteData.pontosComprados)} pontos acumulados
              </p>
            </div>

            <div className="glass-panel p-6 relative overflow-hidden ring-1 ring-white/5 bg-gradient-to-br from-slate-900/80 to-slate-800/80">
              <h3 className="text-sm font-medium text-slate-400 mb-1">Lucro Líquido Parcial</h3>
              <div className="text-4xl font-bold gradient-text">{formatCurrency(loteData.lucroTotal)}</div>
              <button 
                onClick={() => {
                  if(confirm('Tem certeza que deseja encerrar essa Sprint?')) {
                    api.post('/lotes/encerrar').then(() => window.location.reload());
                  }
                }}
                className="mt-5 text-sm font-medium text-white/70 hover:text-white underline decoration-white/30 transition-colors">
                Finalizar Sprint Atual &rarr;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <div className="lg:col-span-2 glass-panel p-6 flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-white">Últimas Movimentações</h3>
                  <p className="text-sm text-slate-400">Total vendido até agora: {new Intl.NumberFormat('pt-BR').format(loteData.pontosVendidos)} pontos</p>
                </div>
                <button className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                  Registrar Nova Venda
                </button>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700/50 rounded-xl bg-slate-800/20 p-6 text-center">
                 <p className="text-slate-400">O sistema está integrado e calculando o lucro acima com precisão cirúrgica baseada nas suas vendas reais!</p>
              </div>
            </div>

            <div className="glass-panel p-6">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                Ações Rápidas
              </h3>
              <div className="space-y-3">
                <a href="/simuladores/compra" className="block w-full text-left p-4 rounded-xl bg-slate-800/40 hover:bg-slate-700/80 hover:shadow-lg border border-slate-700/50 transition-all group">
                  <div className="font-medium text-emerald-400 group-hover:text-emerald-300">Simuladores</div>
                  <div className="text-sm text-slate-500 mt-1">Ir para central de cálculos Livelo/Smiles</div>
                </a>
                <a href="/estoque" className="block w-full text-left p-4 rounded-xl bg-slate-800/40 hover:bg-slate-700/80 hover:shadow-lg border border-slate-700/50 transition-all group">
                  <div className="font-medium text-amber-400 group-hover:text-amber-300">Estoque Livre & Ajustes</div>
                  <div className="text-sm text-slate-500 mt-1">Entradas orgânicas e correção de saldos</div>
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
