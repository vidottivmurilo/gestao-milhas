'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function ProgramasPage() {
  const [nome, setNome] = useState('');
  const [lista, setLista] = useState<any[]>([]);

  const carregar = () => api.get('/programas').then(res => setLista(res.data)).catch(console.error);
  useEffect(() => { carregar(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/programas', { nome }); setNome(''); carregar(); } catch (err: any) { alert('Erro'); }
  };

  const handleEdit = async (id: string, nomeAtual: string) => {
    const novo = prompt('Digite o novo nome para o Programa:', nomeAtual);
    if (!novo || novo === nomeAtual) return;
    try { await api.put(`/programas/${id}`, { nome: novo }); carregar(); } catch (err) { alert('Erro ao editar'); }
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
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" required value={nome} onChange={e => setNome(e.target.value)} className="cfo-input" placeholder="Ex: Livelo" />
              <button type="submit" className="bg-orange-500 text-white py-2 rounded-lg w-full">Gravar Programa</button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <div className="p-4 bg-[#0F172A]"><h3 className="font-bold text-white">Programas Cadastrados</h3></div>
            <table className="erp-table">
              <thead><tr><th>Programa</th><th>Data</th><th className="text-right">Ações</th></tr></thead>
              <tbody>
                {lista.map(c => (
                  <tr key={c.id}>
                    <td className="font-medium text-orange-400">{c.nome}</td>
                    <td className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="text-right space-x-3">
                      <button onClick={() => handleEdit(c.id, c.nome)} className="text-blue-400 hover:text-blue-300 text-xs font-bold uppercase">Editar</button>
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
