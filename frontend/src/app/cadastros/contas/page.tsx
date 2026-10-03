'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function ContasPage() {
  const [nome, setNome] = useState('');
  const [contas, setContas] = useState<any[]>([]);

  const carregarContas = () => api.get('/contas').then(res => setContas(res.data)).catch(console.error);
  useEffect(() => { carregarContas(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/contas', { nome }); setNome(''); carregarContas(); } catch (err: any) { alert('Erro'); }
  };

  const handleEdit = async (id: string, nomeAtual: string) => {
    const novoNome = prompt('Digite o novo nome para o Titular:', nomeAtual);
    if (!novoNome || novoNome === nomeAtual) return;
    try { await api.put(`/contas/${id}`, { nome: novoNome }); carregarContas(); } catch (err) { alert('Erro ao editar'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente EXCLUIR este titular? Isso apagará os vínculos e transações dele.')) return;
    try { await api.delete(`/contas/${id}`); carregarContas(); } catch (err) { alert('Erro ao excluir'); }
  };

  return (
    <div className="animate-in fade-in space-y-6">
      <header><h2 className="text-3xl font-bold text-white mb-2">Titulares e Contas Base</h2></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">Novo Cadastro</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" required value={nome} onChange={e => setNome(e.target.value)} className="cfo-input" placeholder="Ex: João Silva" />
              <button type="submit" className="btn-primary w-full">Gravar Titular</button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <div className="p-4 bg-[#0F172A] flex justify-between items-center"><h3 className="font-bold text-white">Histórico</h3></div>
            <div className="overflow-x-auto max-h-[600px]">
              <table className="erp-table">
                <thead><tr><th>Nome</th><th>Data</th><th className="text-right">Ações</th></tr></thead>
                <tbody>
                  {contas.map(c => (
                    <tr key={c.id}>
                      <td className="font-medium text-white">{c.nome}</td>
                      <td className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td className="text-right space-x-3">
                        <button onClick={() => handleEdit(c.id, c.nome)} className="text-blue-400 hover:text-blue-300 font-medium text-xs uppercase tracking-wide">Editar</button>
                        <button onClick={() => handleDelete(c.id)} className="text-rose-500 hover:text-rose-400 font-medium text-xs uppercase tracking-wide">Excluir</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
