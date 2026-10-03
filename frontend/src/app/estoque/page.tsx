'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function EstoquePage() {
  const [vinculos, setVinculos] = useState<any[]>([]);
  const [historico, setHistorico] = useState<any[]>([]);
  const [contaId, setContaId] = useState('');
  const [qtd, setQtd] = useState('');
  const [preco, setPreco] = useState('');

  const loadAll = async () => {
    try {
      const [v, h] = await Promise.all([api.get('/contas-programas'), api.get('/estoque')]);
      setVinculos(v.data); setHistorico(h.data);
    } catch(e) {}
  };
  useEffect(() => { loadAll(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/estoque/entrada', { contaProgramaId: contaId, quantidade: Number(qtd), precoTotal: Number(preco) });
      setQtd(''); setPreco(''); loadAll();
    } catch (err: any) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ATENÇÃO: Estornar esta entrada vai retirar as milhas do saldo da conta vinculada! Confirma?')) return;
    try { await api.delete(`/estoque/${id}`); loadAll(); } catch (err) { alert('Erro ao excluir'); }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  const formatNum = (val: number) => new Intl.NumberFormat('pt-BR').format(val);

  return (
    <div className="animate-in fade-in space-y-6">
      <header><h2 className="text-3xl font-bold text-white mb-2">Estoque Livre</h2></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6 border-t-4 border-t-amber-500">
            <form onSubmit={handleCreate} className="space-y-4">
              <select required value={contaId} onChange={e => setContaId(e.target.value)} className="cfo-input">
                <option value="">Conta...</option>{vinculos.map(v => <option key={v.id} value={v.id}>{v.titular.nome} - {v.programa.nome}</option>)}
              </select>
              <input type="number" required value={qtd} onChange={e => setQtd(e.target.value)} className="cfo-input" placeholder="Quantidade" />
              <input type="number" step="0.01" required value={preco} onChange={e => setPreco(e.target.value)} className="cfo-input" placeholder="R$ Custo Total" />
              <button type="submit" className="bg-amber-600 w-full py-2 rounded text-white">Lançar</button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <table className="erp-table">
              <thead><tr><th>Data</th><th>Conta</th><th>Milhas</th><th>Investido</th><th className="text-right">Ação</th></tr></thead>
              <tbody>
                {historico.map(h => (
                  <tr key={h.id}>
                    <td className="text-xs text-slate-400">{new Date(h.createdAt).toLocaleDateString()}</td>
                    <td className="text-sm font-medium text-white">{h.contaPrograma?.titular?.nome}</td>
                    <td className="font-bold text-white">{formatNum(h.quantidade)}</td>
                    <td className="text-slate-300">{formatCurrency(h.precoTotal)}</td>
                    <td className="text-right">
                      {h.tipo === 'ENTRADA' && <button onClick={() => handleDelete(h.id)} className="text-rose-500 hover:text-rose-400 text-xs font-bold uppercase">Estornar</button>}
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
