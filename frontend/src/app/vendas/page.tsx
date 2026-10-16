'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function VendasPage() {
  const [vinculos, setVinculos] = useState<any[]>([]);
  const [vendas, setVendas] = useState<any[]>([]);
  const [lote, setLote] = useState<any>(null);
  const [contaId, setContaId] = useState('');
  const [qtd, setQtd] = useState('');
  const [qtdCpfs, setQtdCpfs] = useState('');
  const [preco, setPreco] = useState('');

  const loadAll = async () => {
    try {
      const [v, hist, l] = await Promise.all([api.get('/contas-programas'), api.get('/vendas'), api.get('/lotes/status')]);
      setVinculos(v.data); setVendas(hist.data);
      if (l.data.status !== 'Nenhum lote ativo') setLote(l.data);
    } catch(e) {}
  };
  useEffect(() => { loadAll(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lote) return alert('É necessário abrir um Lote/Sprint no Dashboard antes de registrar vendas.');
    try {
      await api.post('/vendas', { contaProgramaId: contaId, quantidade: Number(qtd), quantidadeCpfs: Number(qtdCpfs), precoVenda: Number(preco) });
      setQtd(''); setQtdCpfs(''); setPreco(''); loadAll();
    } catch (err: any) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja cancelar esta venda? O saldo será devolvido à sua conta.')) return;
    try { await api.delete(`/vendas/${id}`); loadAll(); } catch (err) { alert('Erro ao excluir venda'); }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  const formatNum = (val: number) => new Intl.NumberFormat('pt-BR').format(val);

  return (
    <div className="animate-in fade-in space-y-6">
      <header><h2 className="text-3xl font-bold text-white mb-2">Registrar Venda</h2></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6 border-t-4 border-t-emerald-500 relative">
            <form onSubmit={handleCreate} className="space-y-4">
              <select required value={contaId} onChange={e => setContaId(e.target.value)} className="cfo-input">
                <option value="">Conta Origem...</option>
                {vinculos.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.titular.nome} - {v.programa.nome} ({formatNum(v.saldoTotal)} milhas)
                  </option>
                ))}
              </select>
              <input type="number" required value={qtd} onChange={e => setQtd(e.target.value)} className="cfo-input" placeholder="Qtd Vendida" />
              <input type="number" required value={qtdCpfs} onChange={e => setQtdCpfs(e.target.value)} className="cfo-input" placeholder="Qtd CPFs Utilizados" />
              <input type="number" step="0.01" required value={preco} onChange={e => setPreco(e.target.value)} className="cfo-input" placeholder="R$ Bruto" />
              <button type="submit" className="bg-emerald-600 w-full py-2 rounded text-white">Registrar</button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <table className="erp-table">
              <thead><tr><th>Conta</th><th className="text-right">Qtd</th><th className="text-right">CPFs</th><th className="text-right">Faturamento</th><th className="text-right">Lucro Líquido</th><th className="text-right">Ação</th></tr></thead>
              <tbody>
                {vendas.map(v => (
                  <tr key={v.id}>
                    <td className="text-sm font-medium text-white">
                      <div>{v.contaPrograma?.titular?.nome}</div>
                      <div className="text-[11px] text-blue-400 font-bold">{v.contaPrograma?.programa?.nome}</div>
                    </td>
                    <td className="text-right font-bold text-white">{formatNum(v.quantidade)}</td>
                    <td className="text-right text-slate-300">{v.quantidadeCpfs || 1}</td>
                    <td className="text-right text-slate-300">{formatCurrency(v.precoVenda)}</td>
                    <td className={`text-right font-bold ${v.lucro > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatCurrency(v.lucro)}</td>
                    <td className="text-right">
                       <button onClick={() => handleDelete(v.id)} className="text-rose-500 hover:text-rose-400 text-xs font-bold uppercase">Cancelar</button>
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
