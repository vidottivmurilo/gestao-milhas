'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function VinculosPage() {
  const [titulares, setTitulares] = useState<any[]>([]);
  const [programas, setProgramas] = useState<any[]>([]);
  const [vinculos, setVinculos] = useState<any[]>([]);
  const [tId, setTId] = useState('');
  const [pId, setPId] = useState('');

  const loadAll = async () => {
    try {
      const [t, p, v] = await Promise.all([api.get('/contas'), api.get('/programas'), api.get('/contas-programas')]);
      setTitulares(t.data); setProgramas(p.data); setVinculos(v.data);
    } catch(e) {}
  };
  useEffect(() => { loadAll(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/contas-programas', { contaId: tId, programaId: pId }); setTId(''); setPId(''); loadAll(); } catch (err) {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este vínculo? O saldo nele contido será inatingível.')) return;
    try { await api.delete(`/contas-programas/${id}`); loadAll(); } catch (err) { alert('Erro ao excluir'); }
  };

  return (
    <div className="animate-in fade-in space-y-6">
      <header><h2 className="text-3xl font-bold text-white mb-2">Vínculos de Contas</h2></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="cfo-card p-6 border-t-4 border-t-blue-500">
            <form onSubmit={handleCreate} className="space-y-4">
              <select required value={tId} onChange={e => setTId(e.target.value)} className="cfo-input">
                <option value="">CPF...</option>{titulares.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
              <select required value={pId} onChange={e => setPId(e.target.value)} className="cfo-input">
                <option value="">Programa...</option>{programas.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              <button type="submit" className="btn-primary w-full">Vincular Conta</button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="erp-table-container">
            <table className="erp-table">
              <thead><tr><th>Titular</th><th>Programa</th><th className="text-right">Ação</th></tr></thead>
              <tbody>
                {vinculos.map(v => (
                  <tr key={v.id}>
                    <td className="font-medium text-white">{v.titular.nome}</td>
                    <td className="text-blue-400 text-xs font-bold">{v.programa.nome}</td>
                    <td className="text-right">
                      <button onClick={() => handleDelete(v.id)} className="text-rose-500 hover:text-rose-400 text-xs font-bold uppercase">Excluir</button>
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
