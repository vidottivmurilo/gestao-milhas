'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import {
  SimulacaoTransferenciaResultado,
  extrairErroSimulacao,
  formatarMoedaBRL,
  formatarPontos,
  validarSimulacaoTransferencia,
} from '@/lib/simuladorTransferencia';

const INPUT_CLASS =
  'cfo-input mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed';

export default function SimuladorTransferenciaPage() {
  const [pontos, setPontos] = useState('50000');
  const [custo, setCusto] = useState('1750');
  const [bonus, setBonus] = useState('100');
  const [paridade, setParidade] = useState('1');
  const [trava, setTrava] = useState('');
  const [fipe, setFipe] = useState('15');

  const [result, setResult] = useState<SimulacaoTransferenciaResultado | null>(null);
  const [calculando, setCalculando] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const validacao = validarSimulacaoTransferencia({
      pontos,
      custo,
      bonus,
      paridade,
      trava,
      fipe,
    });

    if (!validacao.valido) {
      setErrorMessage(validacao.error);
      return;
    }

    setCalculando(true);
    try {
      const res = await api.post<{ simulacao: SimulacaoTransferenciaResultado }>(
        '/simulador/transferencia',
        validacao.payload,
      );
      setResult(res.data.simulacao);
    } catch (err: unknown) {
      setErrorMessage(extrairErroSimulacao(err));
    } finally {
      setCalculando(false);
    }
  };

  const limparErro = () => {
    if (errorMessage) setErrorMessage(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      <header className="mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">
          Simulador de Transferência (Bônus &amp; FIPE)
        </h2>
        <p className="text-slate-400">
          Descubra se transferir pontos com a promoção atual gera um milheiro abaixo da cotação FIPE.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <form onSubmit={onSubmit} noValidate className="cfo-card p-6 space-y-4">
          <div>
            <label htmlFor="sim-pontos" className="block text-sm font-medium text-slate-300">
              Pontos a Transferir (Origem)
            </label>
            <input
              id="sim-pontos"
              name="pontos"
              type="number"
              min="1"
              step="any"
              value={pontos}
              disabled={calculando}
              onChange={e => {
                setPontos(e.target.value);
                limparErro();
              }}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="sim-custo" className="block text-sm font-medium text-slate-300">
              Custo Total Atual (R$)
            </label>
            <input
              id="sim-custo"
              name="custo"
              type="number"
              min="0"
              step="any"
              value={custo}
              disabled={calculando}
              onChange={e => {
                setCusto(e.target.value);
                limparErro();
              }}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-bonus" className="block text-sm font-medium text-slate-300">
                Bônus da Promo (%)
              </label>
              <input
                id="sim-bonus"
                name="bonus"
                type="number"
                min="0"
                step="any"
                value={bonus}
                disabled={calculando}
                onChange={e => {
                  setBonus(e.target.value);
                  limparErro();
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="sim-paridade" className="block text-sm font-medium text-slate-300">
                Paridade (X:1)
              </label>
              <input
                id="sim-paridade"
                name="paridade"
                type="number"
                min="0.01"
                step="any"
                value={paridade}
                disabled={calculando}
                onChange={e => {
                  setParidade(e.target.value);
                  limparErro();
                }}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-trava" className="block text-sm font-medium text-slate-300">
                Trava/Teto de Bônus (Opcional)
              </label>
              <input
                id="sim-trava"
                name="trava"
                type="number"
                min="0"
                step="any"
                placeholder="Ex: 300000"
                value={trava}
                disabled={calculando}
                onChange={e => {
                  setTrava(e.target.value);
                  limparErro();
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="sim-fipe" className="block text-sm font-medium text-slate-300">
                Cotação FIPE (Milheiro)
              </label>
              <input
                id="sim-fipe"
                name="fipe"
                type="number"
                min="0.01"
                step="any"
                value={fipe}
                disabled={calculando}
                onChange={e => {
                  setFipe(e.target.value);
                  limparErro();
                }}
                className={`${INPUT_CLASS} border-blue-500/50 focus:border-blue-500`}
              />
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={calculando}
            className="btn-primary w-full mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#151E32] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {calculando ? 'Calculando...' : 'Analisar Viabilidade'}
          </button>
        </form>

        <div aria-live="polite">
          {result ? (
            <div
              className={`cfo-card p-6 flex flex-col justify-center items-center text-center ${
                result.valeAPena ? 'border-emerald-500/70' : 'border-rose-500/70'
              }`}
            >
              <span
                className={`mb-3 inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                  result.valeAPena
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                }`}
              >
                {result.valeAPena ? 'Abaixo da FIPE' : 'Acima ou igual à FIPE'}
              </span>

              <h3 className="text-2xl font-bold text-white mb-2">
                {result.valeAPena ? 'Vale a pena transferir' : 'Não compensa transferir'}
              </h3>
              <p className="text-slate-400 mb-6 text-sm">
                {result.valeAPena
                  ? 'O custo do milheiro ficou abaixo da cotação FIPE informada.'
                  : 'O custo gerado ficou igual ou acima da cotação FIPE informada.'}
              </p>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 border border-slate-700/60 p-4 rounded-lg">
                  <div className="text-xs text-slate-400 mb-1">Pontos Finais (Destino)</div>
                  <div className="text-xl font-bold text-white">
                    {formatarPontos(result.pontosFinais)}
                  </div>
                </div>
                <div className="bg-slate-900/60 border border-slate-700/60 p-4 rounded-lg">
                  <div className="text-xs text-slate-400 mb-1">CPM Final (Destino)</div>
                  <div
                    className={`text-xl font-bold ${
                      result.valeAPena ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {formatarMoedaBRL(result.cpmDestino)}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="cfo-card p-8 min-h-[260px] flex items-center justify-center border-slate-700/60">
              <p className="text-slate-400 text-center text-sm max-w-sm">
                Preencha os valores ao lado e clique em Analisar Viabilidade para ver o cálculo.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
