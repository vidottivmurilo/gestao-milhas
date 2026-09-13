'use client';
import { useState } from 'react';
import { api } from '../../lib/api';

export default function Estoque() {
  const [successMsg, setSuccessMsg] = useState('');

  const onEntradaSubmit = async (e: any) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.post('/estoque/entrada', {
        contaProgramaId: fd.get('conta'),
        quantidade: Number(fd.get('quantidade')),
        precoTotal: Number(fd.get('precoTotal')) || 0,
        descricao: fd.get('descricao')
      });
      setSuccessMsg('Entrada orgânica lançada no Lote Ativo com sucesso!');
    } catch (e) {
      alert("Erro ao lançar entrada");
    }
  }

  const onAjusteSubmit = async (e: any) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.post('/estoque/ajustar', {
        contaProgramaId: fd.get('conta'),
        novoSaldo: Number(fd.get('saldo')),
        novoCusto: Number(fd.get('custo')) || 0,
        descricao: "Ajuste manual de estoque via Front-end"
      });
      setSuccessMsg('Estoque forçado com sucesso!');
    } catch (e) {
      alert("Erro ao ajustar saldo");
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">Estoque Maleável</h2>
           <p className="text-slate-400">Adicione milhas de cartão ou ajuste erros no banco à força.</p>
        </div>
        <a href="/" className="text-blue-400 text-sm hover:underline">&larr; Voltar pro Lote</a>
      </header>

      {successMsg && (
         <div className="bg-emerald-500/20 text-emerald-400 p-4 rounded-lg border border-emerald-500/30">
           {successMsg}
         </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form onSubmit={onEntradaSubmit} className="glass-panel p-6 space-y-4">
          <h3 className="text-xl text-white font-bold border-b border-slate-700/50 pb-3">1. Entrada Orgânica</h3>
          <p className="text-sm text-slate-400 mb-4">Milhas do cartão? Digite Preço = 0 para diluir o custo médio do lote.</p>
          <div>
            <label className="text-sm font-medium text-slate-400">ID da Conta do Titular (UUID)</label>
            <input name="conta" type="text" placeholder="Cole o UUID..." required className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Quantidade de Milhas</label>
            <input name="quantidade" type="number" defaultValue="5000" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Preço Total (R$)</label>
            <input name="precoTotal" type="number" defaultValue="0" className="glass-input w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400">Descrição</label>
            <input name="descricao" type="text" defaultValue="Bônus do Cartão" className="glass-input w-full mt-1" />
          </div>
          <button type="submit" className="btn-primary w-full mt-4">Injetar no Lote</button>
        </form>

        <form onSubmit={onAjusteSubmit} className="glass-panel p-6 space-y-4 border-amber-900/30 relative overflow-hidden">
          <h3 className="text-xl text-amber-500 font-bold border-b border-amber-900/50 pb-3">2. Ajuste Livre</h3>
          <p className="text-sm text-slate-400 mb-4">Errou a conta? A Smiles enviou mais milhas? Sobrescreva os valores finais à força sem ter que explicar o porquê.</p>
          <div>
            <label className="text-sm font-medium text-amber-400/80">ID da Conta do Titular (UUID)</label>
            <input name="conta" type="text" placeholder="Cole o UUID..." required className="glass-input border-amber-900/50 focus:border-amber-500 w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-amber-400/80">O Novo Saldo Total Ficará:</label>
            <input name="saldo" type="number" defaultValue="100000" className="glass-input border-amber-900/50 focus:border-amber-500 w-full mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-amber-400/80">O Novo Custo Total Ficará:</label>
            <input name="custo" type="number" defaultValue="1500" className="glass-input border-amber-900/50 focus:border-amber-500 w-full mt-1" />
          </div>
          <button type="submit" className="w-full mt-4 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-lg transition-colors">Sobrescrever Estoque</button>
        </form>
      </div>
    </div>
  );
}
