'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function CpfsPage() {
  const [relatorio, setRelatorio] = useState<any[]>([]);
  const [titulares, setTitulares] = useState<any[]>([]);
  const [programas, setProgramas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroTitular, setFiltroTitular] = useState('');
  const [filtroPrograma, setFiltroPrograma] = useState('');

  const carregarDados = async () => {
    setLoading(true);
    try {
      let query = '?';
      if (filtroTitular) query += `titularId=${filtroTitular}&`;
      if (filtroPrograma) query += `programaId=${filtroPrograma}&`;

      const [resRelatorio, resTitulares, resProgramas] = await Promise.all([
        api.get(`/relatorios/cpfs${query}`),
        api.get('/contas'),
        api.get('/programas')
      ]);

      setRelatorio(resRelatorio.data);
      setTitulares(resTitulares.data);
      setProgramas(resProgramas.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, [filtroTitular, filtroPrograma]);

  const formatNum = (val: number) => new Intl.NumberFormat('pt-BR').format(val || 0);
  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  // Coleta todas as vendas de todas as contas para listar na tabela detalhada
  const todasVendas = relatorio.flatMap(c =>
    c.vendas.map((v: any) => ({
      ...v,
      contaNome: `${c.titular.nome} - ${c.programa.nome}`,
      programaNome: c.programa.nome,
      titularNome: c.titular.nome
    }))
  ).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="animate-in fade-in space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Gestão e Janela de CPFs por Conta</h2>
          <p className="text-slate-400">
            Controle de emissão anual (ex: 24 CPFs na LATAM, 25 na Smiles). Cada emissão bloqueia o CPF por 365 dias a partir da data da venda.
          </p>
        </div>
        <button
          onClick={carregarDados}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-lg border border-slate-700 transition-colors flex items-center gap-2 self-start md:self-auto"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
          Atualizar Dados
        </button>
      </header>

      {/* BARRA DE FILTROS */}
      <div className="bg-[#151E32] p-4 rounded-xl border border-[#1E293B] shadow-lg flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-400 mb-1">Filtrar por Titular</label>
          <select value={filtroTitular} onChange={e => setFiltroTitular(e.target.value)} className="cfo-input !py-2 !text-sm">
            <option value="">Todos os Titulares</option>
            {titulares.map(t => (
              <option key={t.id} value={t.id}>{t.nome}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-400 mb-1">Filtrar por Programa</label>
          <select value={filtroPrograma} onChange={e => setFiltroPrograma(e.target.value)} className="cfo-input !py-2 !text-sm">
            <option value="">Todos os Programas</option>
            {programas.map(p => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </div>

        {(filtroTitular || filtroPrograma) && (
          <button
            onClick={() => { setFiltroTitular(''); setFiltroPrograma(''); }}
            className="text-rose-400 text-sm font-medium hover:text-rose-300 px-2 py-2"
          >
            Limpar Filtros
          </button>
        )}
      </div>

      {/* CARDS CONSOLIDADOS POR CONTA */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>Capacidade de Emissão por Conta</span>
          <span className="text-xs bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-500/20 font-normal">
            Janela de 365 Dias
          </span>
        </h3>

        {loading ? (
          <div className="p-8 text-center text-slate-400">Carregando contas e apurando CPFs...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {relatorio.map(c => {
              const { limiteTotal, cpfsUtilizados, cpfsDisponiveis, percentualUtilizado, proximoReset } = c.resumo;
              const isCritico = cpfsDisponiveis <= 3;
              const isAtencao = cpfsDisponiveis > 3 && cpfsDisponiveis <= 8;

              return (
                <div key={c.contaId} className="cfo-card p-6 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-white text-lg">{c.titular.nome}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                          {c.programa.nome}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Saldo: {formatNum(c.saldoMilhas)} pts
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        isCritico
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : isAtencao
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {cpfsDisponiveis} Livres
                      </span>
                    </div>
                  </div>

                  {/* Barra de Progresso de CPFs */}
                  <div className="space-y-2 mb-5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">CPFs Utilizados:</span>
                      <span className="font-bold text-white">{cpfsUtilizados} / {limiteTotal} ({percentualUtilizado}%)</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          isCritico ? 'bg-rose-500' : isAtencao ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percentualUtilizado}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Detalhe do Próximo Reset */}
                  <div className="pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs">
                    <span className="text-slate-400">Próxima Liberação:</span>
                    {proximoReset ? (
                      <span className="font-bold text-amber-400">
                        {new Date(proximoReset).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-medium">Nenhum CPF preso</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* HISTÓRICO DETALHADO DE EMISSÕES */}
      <div className="erp-table-container">
        <div className="p-5 bg-[#0F172A] border-b border-[#1E293B] flex justify-between items-center">
          <div>
            <h3 className="font-bold text-white text-lg">Histórico de Emissões & Contagem Regressiva de Reset</h3>
            <p className="text-xs text-slate-400 mt-0.5">Acompanhe a data exata em que cada emissão libera seus respectivos CPFs.</p>
          </div>
        </div>

        <table className="erp-table">
          <thead>
            <tr>
              <th>Data Venda</th>
              <th>Conta</th>
              <th className="text-center">CPFs Usados</th>
              <th className="text-right">Milhas Emitidas</th>
              <th className="text-right">Faturamento</th>
              <th>Data do Reset (+365d)</th>
              <th className="text-right">Status do CPF</th>
            </tr>
          </thead>
          <tbody>
            {todasVendas.map((v: any) => {
              const isBloqueado = v.status === 'BLOQUEADO';
              return (
                <tr key={v.id}>
                  <td className="text-xs text-slate-400">{new Date(v.createdAt).toLocaleDateString()}</td>
                  <td className="text-sm font-medium text-white">
                    <div>{v.titularNome}</div>
                    <div className="text-[11px] text-blue-400 font-bold">{v.programaNome}</div>
                  </td>
                  <td className="text-center">
                    <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded text-xs">
                      {v.quantidadeCpfs} {v.quantidadeCpfs === 1 ? 'CPF' : 'CPFs'}
                    </span>
                  </td>
                  <td className="text-right font-bold text-white">{formatNum(v.quantidadeMilhas)}</td>
                  <td className="text-right text-slate-300">{formatCurrency(v.precoVenda)}</td>
                  <td className="text-xs text-slate-300">
                    {new Date(v.dataReset).toLocaleDateString()}
                  </td>
                  <td className="text-right">
                    {isBloqueado ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                        Bloqueado (Faltam {v.diasRestantes} {v.diasRestantes === 1 ? 'dia' : 'dias'})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Liberado
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {todasVendas.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-500">
                  Nenhuma venda registrada até o momento.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
