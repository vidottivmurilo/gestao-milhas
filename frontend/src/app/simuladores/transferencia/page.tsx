'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function SimuladorTransferenciaPage() {
  const [result, setResult] = useState<any>(null);

  const onSubmit = async (e: any) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api.post('/simulador/transferencia', {
        pontosOrigem: Number(fd.get('pontos')),
        custoOrigem: Number(fd.get('custo')),
        bonusPerc: Number(fd.get('bonus')),
        paridade: Number(fd.get('paridade')),
        travaTetoBonus: Number(fd.get('trava')) || 0,
        cotacaoFipe: Number(fd.get('fipe'))
      });
      setResult(res.data.simulacao);
    } catch (err) {
      alert('Erro na simulaÃ§Ã£o');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">Simulador de TransferÃªncia (BÃ´nus & FIPE)</h2>
        <p className="text-slate-400">Verifique se enviar Livelo para Smiles com a promoÃ§Ã£o atual vale a pena.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form onSubmit={onSubmit} className="glass-panel p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-400">Pontos a Transferir (Origem)</label>
            <input name="pontos" type="number" defaultValue="50000" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Custo Total Atual (R$)</label>
            <input name="custo" type="number" defaultValue="1750" className="glass-input w-full mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-400">BÃ´nus da Promo (%)</label>
              <input name="bonus" type="number" defaultValue="100" className="glass-input w-full mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-400">Paridade (X:1)</label>
              <input name="paridade" type="number" defaultValue="1" className="glass-input w-full mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="text-sm font-medium text-slate-400">Trava/Teto (Opcional)</label>
              <input name="trava" type="number" placeholder="Ex: 300000" className="glass-input w-full mt-1" />
             </div>
             <div>
              <label className="text-sm font-medium text-slate-400">CotaÃ§Ã£o FIPE (Milheiro)</label>
              <input name="fipe" type="number" defaultValue="15" className="glass-input w-full mt-1 border-blue-500/50 focus:border-blue-500" />
             </div>
          </div>
          <button type="submit" className="btn-primary w-full mt-4">Analisar Viabilidade</button>
        </form>
        
        {result ? (
           <div className={`glass-panel p-6 flex flex-col justify-center items-center text-center ${result.valeAPena ? 'border-emerald-500' : 'border-rose-500'}`}>
              <h3 className="text-2xl font-bold text-white mb-2">{result.valeAPena ? 'SIM, TRANSFIRA!' : 'NÃƒO COMPENSA'}</h3>
              <p className="text-slate-400 mb-6">{result.valeAPena ? 'O custo do milheiro ficou abaixo da FIPE.' : 'O custo gerado Ã© maior do que vocÃª consegue vender no mercado.'}</p>
              
              <div className="w-full grid grid-cols-2 gap-4 mb-4">
                 <div className="bg-slate-800/40 p-4 rounded-lg">
                    <div className="text-sm text-slate-400">Pontos Finais (Destino)</div>
                    <div className="text-xl font-bold text-white">{new Intl.NumberFormat('pt-BR').format(result.pontosFinais)}</div>
                 </div>
                 <div className="bg-slate-800/40 p-4 rounded-lg">
                    <div className="text-sm text-slate-400">CPM Final (Destino)</div>
                    <div className="text-xl font-bold text-white">R$ {result.cpmDestino}</div>
                 </div>
              </div>
           </div>
        ) : (
           <div className="glass-panel p-6 flex items-center justify-center border-slate-700/50">
              <p className="text-slate-500 text-center">Preencha os dados Ã  esquerda para o motor calcular a matemÃ¡tica do bÃ´nus vs paridade.</p>
           </div>
        )}
      </div>
    </div>
  );
}
