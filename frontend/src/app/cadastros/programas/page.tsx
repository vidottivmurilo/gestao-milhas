'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function ProgramasPage() {
  const [nome, setNome] = useState('');
  const [limiteCpfs, setLimiteCpfs] = useState('24');
  const [regraResetDias, setRegraResetDias] = useState('365');
  const [lista, setLista] = useState<any[]>([]);

  const carregar = () => api.get('/programas').then(res => setLista(res.data)).catch(console.error);
  useEffect(() => { carregar(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/programas', {
        nome,
        limiteCpfs: Number(limiteCpfs) || 24,
        regraResetDias: Number(regraResetDias) || 365
      });
      setNome('');
      setLimiteCpfs('24');
      setRegraResetDias('365');
      carregar();
    } catch (err: any) { alert('Erro ao cadastrar programa'); }
  };

  const handleEdit = async (p: any) => {
    const novoNome = prompt('Nome do Programa:', p.nome);
    if (!novoNome) return;
    const novoLimite = prompt('Limite anual de CPFs (ex: 24 para LATAM, 25 para Smiles):', String(p.limiteCpfs || 24));
    if (!novoLimite) return;

    try {
      await api.put(`/programas/${p.id}`, {
        nome: novoNome,
        limiteCpfs: Number(novoLimite) || 24
      });
      carregar();
    } catch (err) { alert('Erro ao editar'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente EXCLUIR este programa? Pode quebrar contas vinculadas!')) return;
    try { await api.delete(`/programas/${id}`); carregar(); } catch (err) { alert('Erro ao excluir'); }
  };

  return (
    <div className="animate-in fade-in space-y-6">
      <header><h2 className="text-3xl font-bold text-white mb-2">Programas de Fidelidade</h2></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6 border-t-4 border-t-orange-500">
            <h3 className="font-bold text-white mb-4">Novo Programa</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nome do Programa</label>
                <input type="text" required value={nome} onChange={e => setNome(e.target.value)} className="cfo-input" placeholder="Ex: LATAM Pass, Livelo, Smiles" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Limite CPFs</label>
                  <input type="number" required value={limiteCpfs} onChange={e => setLimiteCpfs(e.target.value)} className="cfo-input" placeholder="24" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Dias p/ Reset</label>
                  <input type="number" required value={regraResetDias} onChange={e => setRegraResetDias(e.target.value)} className="cfo-input" placeholder="365" />
                </div>
              </div>
              <button type="submit" className="bg-orange-500 hover:bg-orange-400 text-white py-2 rounded-lg w-full font-semibold transition-colors">
                Gravar Programa
              </button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <div className="p-4 bg-[#0F172A]"><h3 className="font-bold text-white">Programas Cadastrados</h3></div>
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Programa</th>
                  <th className="text-center">Limite CPFs</th>
                  <th className="text-center">Janela Reset</th>
                  <th className="text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map(c => (
                  <tr key={c.id}>
                    <td className="font-medium text-orange-400">{c.nome}</td>
                    <td className="text-center font-bold text-white">{c.limiteCpfs || 24} CPFs</td>
                    <td className="text-center text-slate-300">{c.regraResetDias || 365} dias</td>
                    <td className="text-right space-x-3">
                      <button onClick={() => handleEdit(c)} className="text-blue-400 hover:text-blue-300 text-xs font-bold uppercase">Editar</button>
                      <button onClick={() => handleDelete(c.id)} className="text-rose-500 hover:text-rose-400 text-xs font-bold uppercase">Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
