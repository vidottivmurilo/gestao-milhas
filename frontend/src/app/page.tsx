export default function Home() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="mb-10">
        <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Visão Geral</h2>
        <p className="text-slate-400">Acompanhe sua <span className="text-blue-400 font-medium">Sprint Ativa</span> e a lucratividade de suas milhas.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 border-blue-900/30">
          <h3 className="text-sm font-medium text-slate-400 mb-1">Custo Médio (Lote Atual)</h3>
          <div className="text-3xl font-bold text-white flex items-baseline gap-1">
            R$ 21,40 <span className="text-sm font-normal text-slate-500">/ milheiro</span>
          </div>
          <div className="mt-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Lote: Safra Set/26
          </div>
        </div>
        
        <div className="glass-panel p-6">
          <h3 className="text-sm font-medium text-slate-400 mb-1">Faturamento Bruto</h3>
          <div className="text-3xl font-bold text-white">R$ 15.420,00</div>
          <p className="mt-2 text-sm text-emerald-400 font-medium flex items-center gap-1">
            Lote rentável
          </p>
        </div>

        <div className="glass-panel p-6 relative overflow-hidden ring-1 ring-white/5 bg-gradient-to-br from-slate-900/80 to-slate-800/80">
          <h3 className="text-sm font-medium text-slate-400 mb-1">Lucro Líquido Real</h3>
          <div className="text-4xl font-bold gradient-text">R$ 3.840,50</div>
          <button className="mt-5 text-sm font-medium text-white/70 hover:text-white underline decoration-white/30 transition-colors">
            Finalizar Sprint Atual &rarr;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Últimas Movimentações</h3>
              <p className="text-sm text-slate-400">Histórico de entradas e vendas do lote</p>
            </div>
            <button className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
              Registrar Venda
            </button>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700/50 rounded-xl bg-slate-800/20">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-solid border-blue-500 border-r-transparent mb-4"></div>
            <p className="text-slate-400 font-medium">Buscando inteligência do banco de dados...</p>
            <p className="text-sm text-slate-500 mt-1">Conectando API de Estoque e Vendas</p>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            Ações Rápidas
          </h3>
          <div className="space-y-3">
            <button className="w-full text-left p-4 rounded-xl bg-slate-800/40 hover:bg-slate-700/80 hover:shadow-lg border border-slate-700/50 transition-all group">
              <div className="font-medium text-blue-400 group-hover:text-blue-300">Milhas Orgânicas (Cartão)</div>
              <div className="text-sm text-slate-500 mt-1">Lançar milhas grátis na Sprint Ativa</div>
            </button>
            <button className="w-full text-left p-4 rounded-xl bg-slate-800/40 hover:bg-slate-700/80 hover:shadow-lg border border-slate-700/50 transition-all group">
              <div className="font-medium text-emerald-400 group-hover:text-emerald-300">Simulador de Transferência</div>
              <div className="text-sm text-slate-500 mt-1">Calcular paridade FIPE (SIM/NÃO)</div>
            </button>
            <button className="w-full text-left p-4 rounded-xl bg-slate-800/40 hover:bg-slate-700/80 hover:shadow-lg border border-slate-700/50 transition-all group">
              <div className="font-medium text-amber-400 group-hover:text-amber-300">Estoque Livre & Ajustes</div>
              <div className="text-sm text-slate-500 mt-1">Forçar novo saldo ou custo manual</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
