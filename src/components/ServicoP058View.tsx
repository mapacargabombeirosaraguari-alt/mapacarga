import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  Loader2,
  Power,
  RefreshCw,
  Search,
  Undo2,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  fmtDataHora,
  gerarChaveEnvio,
  normalizarBusca,
  traduzirErroAmigavel,
} from '../lib/formatters';
import {
  alterarSituacaoOperacionalServico,
  carregarItensOrigemOperacoes,
  carregarServicoOperacoes,
  devolverMovimentacaoTemporaria,
  movimentarMateriaisTemporario,
  type MovimentacaoAtivaView,
  type PublicUnitOption,
} from '../services/publicService';

interface ServicoP058ViewProps {
  onSuccessRefreshOptions?: () => void;
}

export function ServicoP058View({ onSuccessRefreshOptions }: ServicoP058ViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [unidades, setUnidades] = useState<PublicUnitOption[]>([]);
  const [todasUnidades, setTodasUnidades] = useState<PublicUnitOption[]>([]);
  const [militares, setMilitares] = useState<{ id: string; nome: string }[]>([]);
  const [alas, setAlas] = useState<{ id: string; nome: string }[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoAtivaView[]>([]);

  // Movimentação temporária
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [itensOrigem, setItensOrigem] = useState<
    Awaited<ReturnType<typeof carregarItensOrigemOperacoes>>
  >([]);
  const [loadingItens, setLoadingItens] = useState(false);
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [quantidadesMov, setQuantidadesMov] = useState<Record<string, number>>({});
  const [buscaMov, setBuscaMov] = useState('');
  const [motivoMov, setMotivoMov] = useState('');
  const [militarId, setMilitarId] = useState('');
  const [alaId, setAlaId] = useState('');
  const [submittingMov, setSubmittingMov] = useState(false);
  const [devolvendoId, setDevolvendoId] = useState<string | null>(null);

  // Situação operacional
  const [sitUnidade, setSitUnidade] = useState('');
  const [sitNova, setSitNova] = useState<'OPERACAO' | 'INDISPONIVEL'>('INDISPONIVEL');
  const [sitMotivo, setSitMotivo] = useState('');
  const [submittingSit, setSubmittingSit] = useState(false);

  const carregar = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await carregarServicoOperacoes();
      setUnidades(data.unidades);
      setTodasUnidades(data.todasUnidades || data.unidades);
      setMilitares(data.militares);
      setAlas(data.alas);
      setMovimentacoes(data.movimentacoes);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  useEffect(() => {
    if (!origem) {
      setItensOrigem([]);
      setSelecionados(new Set());
      setQuantidadesMov({});
      setBuscaMov('');
      return;
    }
    setLoadingItens(true);
    setBuscaMov('');
    carregarItensOrigemOperacoes(origem)
      .then((res) => {
        setItensOrigem(res);
        setSelecionados(new Set());
        setQuantidadesMov({});
      })
      .catch((err) => setError(traduzirErroAmigavel(err)))
      .finally(() => setLoadingItens(false));
  }, [origem]);

  const itensOrigemFiltrados = useMemo(() => {
    const q = normalizarBusca(buscaMov);
    if (!q) return itensOrigem;
    return itensOrigem.filter((it) => {
      const origNome = unidades.find((u) => u.id === it.unidadeMapa)?.nome || it.unidadeMapa;
      const alvo = normalizarBusca(`${it.nome} ${it.grupo} ${origNome} ${it.id}`);
      return alvo.includes(q);
    });
  }, [itensOrigem, buscaMov, unidades]);

  const toggleItem = (item: (typeof itensOrigem)[number]) => {
    const next = new Set(selecionados);
    if (next.has(item.id)) {
      next.delete(item.id);
      if (item.ehConjunto) {
        itensOrigem.filter((x) => x.conjuntoId === item.id).forEach((c) => next.delete(c.id));
      }
    } else {
      next.add(item.id);
      if (item.ehConjunto) {
        itensOrigem.filter((x) => x.conjuntoId === item.id).forEach((c) => next.add(c.id));
      }
    }
    setSelecionados(next);
  };

  const enviarMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSubmittingMov(true);
    try {
      const res = await movimentarMateriaisTemporario({
        origem,
        destino,
        chave: gerarChaveEnvio(),
        motivo: motivoMov,
        militarId,
        alaId,
        ids: [...selecionados],
        quantidades: quantidadesMov,
      });
      setFeedback(`Movimentação temporária registrada (${res.itens} item(ns)).`);
      setMotivoMov('');
      setSelecionados(new Set());
      setQuantidadesMov({});
      await carregar();
      if (origem) {
        const refreshed = await carregarItensOrigemOperacoes(origem);
        setItensOrigem(refreshed);
      }
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmittingMov(false);
    }
  };

  const devolverItem = async (m: MovimentacaoAtivaView) => {
    if (!militarId || !alaId) {
      setError('Selecione o militar responsável e a ala acima antes de devolver o material à origem.');
      return;
    }
    setDevolvendoId(m.id);
    setError('');
    setFeedback('');
    try {
      const res = await devolverMovimentacaoTemporaria({
        itemId: m.id,
        chave: gerarChaveEnvio(),
        militarId,
        alaId,
      });
      setFeedback(
        `"${m.nome}" devolvido à unidade de origem (${m.origemNome}) — ${res.itens} item(ns) processado(s).`
      );
      await carregar();
      if (origem) {
        const refreshed = await carregarItensOrigemOperacoes(origem);
        setItensOrigem(refreshed);
      }
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setDevolvendoId(null);
    }
  };

  const enviarSituacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSubmittingSit(true);
    try {
      const res = await alterarSituacaoOperacionalServico({
        unidade: sitUnidade,
        situacao: sitNova,
        motivo: sitMotivo,
        chave: gerarChaveEnvio(),
        militarId,
        alaId,
      });
      setFeedback(`Situação operacional de ${res.unidade} alterada para ${res.situacao}.`);
      setSitMotivo('');
      await carregar();
      onSuccessRefreshOptions?.();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmittingSit(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando controle operacional...
      </div>
    );
  }

  const indisponiveis = todasUnidades.filter((u) => !u.disponivel);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#14221f]">
            Movimentações Temporárias e Situação de Viaturas
          </h2>
          <p className="text-sm text-[#556b65]">
            Transfira materiais temporariamente entre viaturas ou marque uma viatura como indisponível (baixa/acidente/manutenção) mantendo os mapas originais preservados.
          </p>
        </div>
        <button
          type="button"
          onClick={carregar}
          className="min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-sm font-medium px-3.5"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-[#1c7c4d]">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      {indisponiveis.length > 0 && (
        <section className="bg-amber-50/80 border border-amber-300 rounded-xl p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[#9e5a08]">
            Unidades Indisponíveis no Momento ({indisponiveis.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {indisponiveis.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setSitUnidade(u.id);
                  setSitNova('OPERACAO');
                  setSitMotivo('');
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-400 bg-white hover:bg-amber-50 px-3 py-1.5 text-xs font-semibold text-[#14221f]"
                title="Clique para selecionar e liberar operação"
              >
                <span className="w-2 h-2 rounded-full bg-[#a62626]" />
                {u.nome}
                {u.motivoIndisponivel ? ` — ${u.motivoIndisponivel}` : ''}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="bg-white border border-[#d4deda] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
            Militar responsável
          </label>
          <select
            value={militarId}
            onChange={(e) => setMilitarId(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
          >
            <option value="">Selecione o militar...</option>
            {militares.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
            Ala de serviço
          </label>
          <select
            value={alaId}
            onChange={(e) => setAlaId(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
          >
            <option value="">Selecione a ala...</option>
            {alas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form onSubmit={enviarMovimentacao} className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
          <h3 className="font-bold text-base text-[#14221f] flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-[#27564d]" />
            Transferir Material Temporariamente
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Origem física</label>
              <select
                value={origem}
                onChange={(e) => setOrigem(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
              >
                <option value="">Selecione...</option>
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Destino</label>
              <select
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
              >
                <option value="">Selecione...</option>
                {unidades
                  .filter((u) => u.id !== origem)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {loadingItens ? (
            <p className="text-sm text-[#556b65] py-3">Carregando materiais na origem...</p>
          ) : origem ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#556b65] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={buscaMov}
                    onChange={(e) => setBuscaMov(e.target.value)}
                    placeholder="Pesquisar material por nome, compartimento ou unidade..."
                    className="w-full min-h-[40px] rounded-lg border border-[#d4deda] bg-white pl-9 pr-3 text-sm"
                  />
                </div>
                <span className="text-xs text-[#556b65] font-mono-num shrink-0">
                  {itensOrigemFiltrados.length}/{itensOrigem.length}
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto border border-[#d4deda] rounded-lg divide-y divide-[#d4deda]">
                {itensOrigemFiltrados.length === 0 ? (
                  <p className="text-sm text-[#556b65] p-4 text-center">
                    Nenhum material encontrado para &ldquo;{buscaMov}&rdquo;.
                  </p>
                ) : (
                  itensOrigemFiltrados.map((it) => {
                    const origNome = unidades.find((u) => u.id === it.unidadeMapa)?.nome || it.unidadeMapa;
                    const selecionado = selecionados.has(it.id);
                    const qtdTotal = typeof it.quantidade === 'number' ? it.quantidade : null;
                    return (
                      <div
                        key={it.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2.5 hover:bg-[#f4f7f5]"
                      >
                        <label className="flex items-center gap-3 text-sm cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={selecionado}
                            onChange={() => toggleItem(it)}
                            className="w-4 h-4 accent-[#27564d]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-[#14221f] truncate">
                              {it.nome} {it.ehConjunto ? '(CONJUNTO)' : ''} {qtdTotal !== null ? `(Total: ${qtdTotal})` : ''}
                            </p>
                            <p className="text-xs text-[#556b65]">
                              {it.grupo} • Mapa de origem: {origNome}
                            </p>
                          </div>
                        </label>
                        {selecionado && qtdTotal !== null && qtdTotal > 1 && (
                          <div className="flex items-center gap-1.5 pl-7 sm:pl-0">
                            <span className="text-xs font-semibold text-[#556b65]">Qtd a mover:</span>
                            <input
                              type="number"
                              min={1}
                              max={qtdTotal}
                              value={quantidadesMov[it.id] ?? qtdTotal}
                              onChange={(e) => {
                                const val = Math.max(1, Math.min(qtdTotal, Number(e.target.value) || 1));
                                setQuantidadesMov((prev) => ({ ...prev, [it.id]: val }));
                              }}
                              className="w-20 min-h-[36px] rounded border border-[#d4deda] px-2 text-xs font-mono-num bg-white"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Motivo</label>
            <input
              type="text"
              maxLength={300}
              value={motivoMov}
              onChange={(e) => setMotivoMov(e.target.value)}
              placeholder="Ex.: Apoio em ocorrência, substituição temporária..."
              className="w-full min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submittingMov || !origem || !destino || selecionados.size === 0 || !militarId || !alaId}
            className="min-h-[44px] w-full rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 disabled:opacity-50"
          >
            {submittingMov ? 'Registrando...' : `Movimentar ${selecionados.size} item(ns)`}
          </button>
        </form>

        <div className="space-y-4">
          <form onSubmit={enviarSituacao} className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <h3 className="font-bold text-base text-[#14221f] flex items-center gap-2">
              <Power className="w-4 h-4 text-[#27564d]" />
              Indisponibilizar / Liberar Viatura
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Viatura / Unidade</label>
                <select
                  value={sitUnidade}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSitUnidade(id);
                    const unit = todasUnidades.find((u) => u.id === id);
                    if (unit) setSitNova(unit.disponivel ? 'INDISPONIVEL' : 'OPERACAO');
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  <option value="">Selecione...</option>
                  {todasUnidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome} ({u.disponivel ? 'Em operação' : 'Indisponível'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Nova situação</label>
                <select
                  value={sitNova}
                  onChange={(e) => setSitNova(e.target.value as 'OPERACAO' | 'INDISPONIVEL')}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  <option value="INDISPONIVEL">INDISPONÍVEL</option>
                  <option value="OPERACAO">EM OPERAÇÃO</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                Motivo {sitNova === 'INDISPONIVEL' ? '(obrigatório)' : '(opcional)'}
              </label>
              <input
                type="text"
                maxLength={220}
                value={sitMotivo}
                onChange={(e) => setSitMotivo(e.target.value)}
                placeholder="Ex.: Baixada por pane mecânica / acidente..."
                className="w-full min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submittingSit || !sitUnidade || !militarId || !alaId}
              className="min-h-[44px] w-full rounded-lg border border-[#27564d] bg-[#e9f1ee] hover:bg-[#dce8e4] text-[#1b3d37] text-sm font-semibold px-4 disabled:opacity-50"
            >
              {submittingSit ? 'Salvando...' : 'Atualizar Situação da Viatura'}
            </button>
          </form>

          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-2.5">
            <h3 className="font-bold text-sm text-[#14221f]">
              Materiais Deslocados no Momento ({movimentacoes.length})
            </h3>
            {movimentacoes.length === 0 ? (
              <p className="text-sm text-[#556b65]">Nenhum material deslocado fora do mapa de origem.</p>
            ) : (
              <ul className="divide-y divide-[#d4deda] text-sm">
                {movimentacoes.map((m) => (
                  <li key={m.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-semibold text-[#14221f] truncate">{m.nome}</p>
                      <p className="text-xs text-[#556b65]">
                        Origem: <strong>{m.origemNome}</strong> → Atual: <strong>{m.destinoNome}</strong> •{' '}
                        {fmtDataHora(m.quando)}
                      </p>
                      {m.motivo && <p className="text-xs text-[#9e5a08]">Motivo: {m.motivo}</p>}
                    </div>
                    <button
                      type="button"
                      disabled={devolvendoId === m.id}
                      onClick={() => devolverItem(m)}
                      className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#27564d]/30 bg-[#f4f7f5] hover:bg-[#e6efec] px-3 text-xs font-semibold text-[#1b3d37] disabled:opacity-50"
                    >
                      {devolvendoId === m.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Undo2 className="w-3.5 h-3.5" />
                      )}
                      Devolver à origem
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
