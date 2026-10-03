'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function SimuladorCompra() {
  const [result, setResult] = useState<any>(null);

  const onSubmit = async (e: any) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      pontosDesejados: Number(fd.get('pontos')),
      valorBruto: Number(fd.get('valor')),
      descontoPixPerc: Number(fd.get('desconto')),
      bonusPerc: Number(fd.get('bonus'))
    };
    try {
      const res = await api.post('/simulador/compra', data);
      setResult(res.data.calculos);
    } catch (e) {
      alert("Erro na simulaÃ§Ã£o");
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">Simulador de Compras</h2>
           <p className="text-slate-400">Calcule o CPM real da sua compra antes de executar.</p>
        </div>
        <a href="/" className="text-blue-400 text-sm hover:underline">&larr; Voltar pro Lote</a>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form onSubmit={onSubmit} className="glass-panel p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-400">Pontos Desejados</label>
            <input name="pontos" type="number" defaultValue="100000" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Valor Bruto (R$)</label>
            <input name="valor" type="number" defaultValue="7000" step="0.01" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Desconto Pix (%)</label>
            <input name="desconto" type="number" defaultValue="10" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">BÃ´nus de TransferÃªncia (%)</label>
            <input name="bonus" type="number" defaultValue="100" className="glass-input w-full mt-1" />
          </div>
          <button type="submit" className="btn-primary w-full mt-6 py-3">Calcular MatemÃ¡tica</button>
        </form>

        {result ? (
          <div className="glass-panel p-8 border-emerald-500/30 flex flex-col justify-center text-center bg-emerald-900/10">
            <h3 className="text-xl text-emerald-400 font-bold mb-6">Resultado da SimulaÃ§Ã£o</h3>
            
            <div className="text-sm text-slate-400 mb-1">Custo Final Descontado:</div>
            <div className="text-4xl font-bold text-white mb-8">R$ {result.valorFinal}</div>
            
            <div className="text-sm text-slate-400 mb-1">CPM Real na Conta Destino:</div>
            <div className="text-6xl font-black gradient-text tracking-tighter">R$ {result.cpmPosBonus}</div>
            
            <p className="mt-8 text-sm text-emerald-500 font-medium">OperaÃ§Ã£o calculada com sucesso.</p>
          </div>
        ) : (
          <div className="glass-panel p-8 border-slate-700/50 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 text-slate-500">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
            </div>
            <p className="text-slate-400">Preencha os dados e simule a compra para descobrir o verdadeiro CPM que entrarÃ¡ no seu Lote.</p>
          </div>
        )}
      </div>
    </div>
  );
}
