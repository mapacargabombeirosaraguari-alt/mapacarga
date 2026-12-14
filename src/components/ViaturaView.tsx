import {
  AlertCircle,
  AlertTriangle,
  ArrowUp,
  Camera,
  CheckCircle2,
  Gauge,
  Image as ImageIcon,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Truck,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import {
  comprimirFotoParaDataUrl,
  fmtDataHora,
  gerarChaveEnvio,
  nomeItemViaturaLimpo,
  traduzirErroAmigavel,
} from '../lib/formatters';
import {
  carregarFotoPendencia,
  carregarViaturaInicio,
  enviarRecebimentoViatura,
  type GeralAcaoInput,
  type InicioViaturaData,
} from '../services/publicService';
import { Modal } from './Modal';
import { ObservacaoTexto } from './ObservacaoTexto';

interface ExcecaoVtrDraft {
  itemId: string;
  observacao: string;
  fotos: { nome: string; dataUrl: string }[];
}

export function ViaturaView({ initialUnidade = '' }: { initialUnidade?: string }) {
  const [inicio, setInicio] = useState<InicioViaturaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [unidadeSelecionada, setUnidadeSelecionada] = useState(initialUnidade);
  const [militarId, setMilitarId] = useState('');
  const [alaId, setAlaId] = useState('');
  const [hodometro, setHodometro] = useState('');
  const [conferiu, setConferiu] = useState(true);
  const [chaveEnvio, setChaveEnvio] = useState(gerarChaveEnvio());
  const [highlightPendId, setHighlightPendId] = useState<string | null>(null);

  const [excecoes, setExcecoes] = useState<Record<string, ExcecaoVtrDraft>>({});
  const [confirmacoes, setConfirmacoes] = useState<
    Record<
      string,
      {
        resultado: 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA' | '';
        observacao: string;
        fotos: { nome: string; dataUrl: string }[];
      }
    >
  >({});

  const [geraisExistentes, setGeraisExistentes] = useState<
    Record<string, { acao: 'MANTER' | 'ATUALIZAR' | 'RESOLVER'; texto: string }>
  >({});
  const [novasGerais, setNovasGerais] = useState<string[]>([]);

  const [fotoModal, setFotoModal] = useState<{ titulo: string; dataUrl: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const scrollToPendencia = (pendId: string) => {
    const el = document.getElementById(`pend-vtr-${pendId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightPendId(pendId);
      window.setTimeout(() => {
        setHighlightPendId((curr) => (curr === pendId ? null : curr));
      }, 2400);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const carregar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await carregarViaturaInicio();
      setInicio(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (!inicio || !unidadeSelecionada) return;
    const pends = inicio.pendentes[unidadeSelecionada] || [];
    const initConf: typeof confirmacoes = {};
    pends.forEach((p) => {
      initConf[p.id] = { resultado: 'PERMANECE', observacao: '', fotos: [] };
    });
    setConfirmacoes(initConf);

    const gAbertas = inicio.geraisPorUnidade[unidadeSelecionada]?.abertas || [];
    const initG: typeof geraisExistentes = {};
    gAbertas.forEach((g) => {
      initG[g.id] = { acao: 'MANTER', texto: g.texto };
    });
    setGeraisExistentes(initG);
    setExcecoes({});
    setNovasGerais([]);
    setConferiu(true);
    setHodometro('');
  }, [inicio, unidadeSelecionada]);

  const contarTotalFotosViatura = () => {
    const qtdEx = Object.values(excecoes).reduce((s, x) => s + x.fotos.length, 0);
    const qtdConf = Object.values(confirmacoes).reduce((s, c) => s + (c.fotos?.length || 0), 0);
    return qtdEx + qtdConf;
  };

  const handleFotoUpload = async (itemId: string, files: FileList | null) => {
    if (!files || !files.length) return;
    if ((excecoes[itemId]?.fotos?.length || 0) + files.length > 6) {
      setError('Máximo de 6 fotografias por item da viatura.');
      return;
    }
    if (contarTotalFotosViatura() + files.length > 8) {
      setError('Máximo de 8 fotografias no total por recebimento de viatura.');
      return;
    }
    setError('');
    try {
      const lista: { nome: string; dataUrl: string }[] = [];
      for (const f of Array.from(files)) {
        const { dataUrl } = await comprimirFotoParaDataUrl(f);
        lista.push({ nome: f.name, dataUrl });
      }
      setExcecoes((prev) => ({
        ...prev,
        [itemId]: {
          ...prev[itemId],
          fotos: [...(prev[itemId]?.fotos || []), ...lista].slice(0, 6),
        },
      }));
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const handleFotoConfirmacaoUpload = async (pendId: string, files: FileList | null) => {
    if (!files || !files.length) return;
    const atual = confirmacoes[pendId] || { resultado: 'PERMANECE', observacao: '', fotos: [] };
    if ((atual.fotos?.length || 0) + files.length > 6) {
      setError('Máximo de 6 fotografias por avaria em acompanhamento.');
      return;
    }
    if (contarTotalFotosViatura() + files.length > 8) {
      setError('Máximo de 8 fotografias no total por recebimento de viatura.');
      return;
    }
    setError('');
    try {
      const lista: { nome: string; dataUrl: string }[] = [];
      for (const f of Array.from(files)) {
        const { dataUrl } = await comprimirFotoParaDataUrl(f);
        lista.push({ nome: f.name, dataUrl });
      }
      setConfirmacoes((prev) => {
        const base = prev[pendId] || { resultado: 'PERMANECE', observacao: '', fotos: [] };
        return {
          ...prev,
          [pendId]: {
            ...base,
            fotos: [...(base.fotos || []), ...lista].slice(0, 6),
          },
        };
      });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const abrirFotoPendente = async (pendId: string, fotoId: string, titulo: string) => {
    setError('');
    try {
      const dataUrl = await carregarFotoPendencia('VIATURA', unidadeSelecionada, pendId, fotoId);
      setFotoModal({ titulo, dataUrl });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inicio || !unidadeSelecionada) return;
    setError('');
    setFeedback('');

    if (!hodometro.trim()) {
      setError('Informe o hodômetro atual (km) da viatura antes de enviar.');
      return;
    }
    const hodNum = Number(hodometro);
    if (!Number.isInteger(hodNum) || hodNum < 0 || hodNum > 9999999) {
      setError('Informe um valor válido (número inteiro) para o hodômetro da viatura.');
      return;
    }

    if (!conferiu) {
      setError('Marque a declaração de conferência antes de enviar.');
      return;
    }
    const pends = inicio.pendentes[unidadeSelecionada] || [];
    for (const p of pends) {
      const c = confirmacoes[p.id] || { resultado: 'PERMANECE', observacao: '' };
      const res = c.resultado || 'PERMANECE';
      if (res !== 'PERMANECE' && !c.observacao?.trim()) {
        setError('Informe a observação ou solução na pendência selecionada.');
        return;
      }
    }
    for (const ex of Object.values(excecoes)) {
      if (!ex.observacao.trim()) {
        setError('Descreva todas as alterações marcadas na viatura.');
        return;
      }
    }

    const geraisPayload: GeralAcaoInput[] = [];
    const gAbertas = inicio.geraisPorUnidade[unidadeSelecionada]?.abertas || [];
    gAbertas.forEach((g) => {
      const st = geraisExistentes[g.id];
      if (!st || st.acao === 'MANTER') return;
      geraisPayload.push({
        acao: st.acao,
        id: g.id,
        texto: st.texto,
        atualizadoEm: g.atualizadoEm,
      });
    });
    novasGerais
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((texto) => geraisPayload.push({ acao: 'CRIAR', texto }));

    setSubmitting(true);
    try {
      const res = await enviarRecebimentoViatura({
        unidade: unidadeSelecionada,
        chave: chaveEnvio,
        militarId,
        alaId,
        hodometro: hodNum,
        conferiu: true,
        excecoes: Object.values(excecoes).map((ex) => ({
          itemId: ex.itemId,
          estado: 'ALTERACAO',
          observacao: ex.observacao,
          fotos: ex.fotos,
        })),
        confirmacoes: pends.map((p) => {
          const c = confirmacoes[p.id] || { resultado: 'PERMANECE', observacao: '', fotos: [] };
          return {
            id: p.id,
            resultado: (c.resultado || 'PERMANECE') as 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA',
            observacao: c.observacao,
            fotos: c.fotos || [],
          };
        }),
        gerais: geraisPayload,
      });
      setChaveEnvio(gerarChaveEnvio());
      setFeedback(
        res.repetido
          ? `Recebimento da viatura já gravado em ${fmtDataHora(res.quando)}.`
          : `Conferência de viatura gravada com sucesso em ${fmtDataHora(res.quando)}.`
      );
      await carregar();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando checklist de viaturas...
      </div>
    );
  }

  const itensVtr = unidadeSelecionada && inicio ? inicio.itensPorUnidade[unidadeSelecionada] || [] : [];
  const pendsVtr = unidadeSelecionada && inicio ? inicio.pendentes[unidadeSelecionada] || [] : [];
  const geraisVtr = unidadeSelecionada && inicio ? inicio.geraisPorUnidade[unidadeSelecionada] : undefined;
  const ultimoVtr = unidadeSelecionada && inicio ? inicio.ultimos[unidadeSelecionada] : undefined;
  const versaoVtr = unidadeSelecionada && inicio ? inicio.versoesPorUnidade[unidadeSelecionada] : undefined;
  const ultimoKmRef = unidadeSelecionada && inicio ? inicio.ultimosHodometros[unidadeSelecionada] : undefined;
  const hodNumPreview = hodometro.trim() !== '' ? Number(hodometro) : null;
  const hodMenorQueUltimo =
    hodNumPreview !== null && Number.isFinite(hodNumPreview) && ultimoKmRef && hodNumPreview < ultimoKmRef.km;

  return (
    <div className="space-y-4">
      <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#14221f]">Conferência de Viaturas</h2>
            <p className="text-sm text-[#556b65]">
              Registre o hodômetro e apenas sistemas com alteração. Itens sem registro permanecem em conformidade.
            </p>
          </div>
          <button
            type="button"
            onClick={carregar}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-sm font-medium px-3.5"
          >
            <RefreshCw className="w-4 h-4" />
            Atualizar
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1.5">
            Selecione a Viatura Disponível
          </label>
          <select
            value={unidadeSelecionada}
            onChange={(e) => {
              setFeedback('');
              setError('');
              setUnidadeSelecionada(e.target.value);
            }}
            className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-medium"
          >
            <option value="">-- Selecione a viatura --</option>
            {inicio?.unidades.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome}
              </option>
            ))}
          </select>
        </div>
      </section>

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

      {inicio && unidadeSelecionada && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#27564d]" />
              <span className="font-bold text-[#14221f]">
                {inicio.unidades.find((u) => u.id === unidadeSelecionada)?.nome || unidadeSelecionada}
              </span>
              {versaoVtr && (
                <span className="font-mono-num text-xs bg-[#f4f7f5] border border-[#d4deda] px-2 py-0.5 rounded text-[#27564d]">
                  Viatura v{versaoVtr.numero}
                </span>
              )}
            </div>
            <div className="text-xs text-[#556b65]">
              {ultimoVtr
                ? `Último recebimento: ${ultimoVtr.militar} (${ultimoVtr.ala}) em ${fmtDataHora(ultimoVtr.quando)}`
                : 'Sem recebimento recente'}
            </div>
          </div>

          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="vtr-hodometro-input"
                className="font-bold text-sm text-[#14221f] flex items-center gap-2"
              >
                <Gauge className="w-4 h-4 text-[#27564d]" />
                Hodômetro Atual da Viatura (km) *
              </label>
              <span className="text-xs font-mono-num text-[#27564d] bg-[#f4f7f5] border border-[#d4deda] px-2.5 py-1 rounded-lg">
                {ultimoKmRef
                  ? `Último km registrado: ${ultimoKmRef.km.toLocaleString('pt-BR')} km (${fmtDataHora(ultimoKmRef.quando)})`
                  : 'Nenhum hodômetro registrado anteriormente'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <input
                id="vtr-hodometro-input"
                type="number"
                required
                min={0}
                max={9999999}
                step={1}
                inputMode="numeric"
                value={hodometro}
                onChange={(e) => setHodometro(e.target.value)}
                placeholder={
                  ultimoKmRef
                    ? `Ex.: ${ultimoKmRef.km} (informe o km atual do painel)`
                    : 'Digite a quilometragem atual da viatura'
                }
                className="w-full sm:max-w-xs min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num"
              />
              <span className="text-xs text-[#556b65]">
                Campo obrigatório para o controle de troca de óleo, arrefecimento e bateria.
              </span>
            </div>
            {hodMenorQueUltimo && (
              <div className="bg-amber-50 border border-amber-300 rounded-lg px-3 py-2 flex items-center gap-2 text-xs text-[#9e5a08]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Atenção: o valor digitado é menor que o último registrado ({ultimoKmRef?.km.toLocaleString('pt-BR')} km). Confirme se não houve erro de digitação.
                </span>
              </div>
            )}
          </section>

          {pendsVtr.length > 0 && (
            <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-base text-[#14221f]">
                1. Avarias em Acompanhamento ({pendsVtr.length})
              </h3>
              {pendsVtr.map((p) => {
                const c = confirmacoes[p.id] || { resultado: 'PERMANECE', observacao: '', fotos: [] };
                const resultadoAtual = c.resultado || 'PERMANECE';
                const textoAnterior = p.descricaoAtual || p.descricao || '';
                const itemRef = itensVtr.find((i) => i.id === p.itemId);
                const highlighted = highlightPendId === p.id;
                return (
                  <div
                    key={p.id}
                    id={`pend-vtr-${p.id}`}
                    className={`border border-[#d4deda] border-l-4 border-l-amber-600 rounded-xl p-3.5 bg-amber-50/40 space-y-2.5 transition-all ${
                      highlighted ? 'ring-2 ring-amber-500 shadow-md bg-amber-50' : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-[#14221f]">
                          {nomeItemViaturaLimpo(itemRef?.nome || p.itemId)}
                        </p>
                        <p className="text-sm text-[#14221f] mt-0.5 whitespace-pre-line">
                          <span className="font-semibold text-[#9e5a08]">Alteração:</span> {p.descricaoAtual}
                        </p>
                        <p className="text-xs text-[#556b65] mt-0.5">Registrada em {fmtDataHora(p.quando)}</p>
                      </div>
                      {p.fotos.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {p.fotos.map((f, idx) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => abrirFotoPendente(p.id, f.id, `Evidência ${idx + 1}`)}
                              className="min-h-[36px] inline-flex items-center gap-1 rounded border border-[#d4deda] bg-white px-2.5 text-xs font-medium text-[#27564d]"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                              Foto {idx + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-1">
                      <select
                        value={resultadoAtual}
                        onChange={(e) => {
                          const novoRes = e.target.value as 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA';
                          setConfirmacoes((prev) => {
                            const base = prev[p.id] || { resultado: 'PERMANECE', observacao: '', fotos: [] };
                            let novaObs = base.observacao;
                            if (novoRes === 'MUDOU') {
                              if (!base.observacao.trim() || !base.resultado || base.resultado === 'PERMANECE') {
                                novaObs = textoAnterior;
                              }
                            } else if (novoRes === 'PERMANECE') {
                              novaObs = '';
                            } else if (novoRes === 'SOLUCAO_INFORMADA') {
                              if (base.observacao.trim() === textoAnterior.trim()) {
                                novaObs = '';
                              }
                            }
                            return {
                              ...prev,
                              [p.id]: { ...base, resultado: novoRes, observacao: novaObs },
                            };
                          });
                        }}
                        className="w-full sm:w-72 min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-semibold text-[#14221f]"
                      >
                        <option value="PERMANECE">Permanece igual</option>
                        <option value="MUDOU">Mudou situação</option>
                        <option value="SOLUCAO_INFORMADA">Solução informada</option>
                      </select>
                    </div>

                    {resultadoAtual !== 'PERMANECE' && (
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={c.observacao}
                        onChange={(e) =>
                          setConfirmacoes((prev) => {
                            const base = prev[p.id] || { resultado: resultadoAtual, observacao: '', fotos: [] };
                            return { ...prev, [p.id]: { ...base, observacao: e.target.value } };
                          })
                        }
                        placeholder={
                          resultadoAtual === 'SOLUCAO_INFORMADA'
                            ? 'Descreva a solução realizada...'
                            : 'O texto anterior foi copiado abaixo; pule uma linha para acrescentar a nova situação...'
                        }
                        className="w-full rounded-lg border border-[#d4deda] bg-white p-2.5 text-sm"
                      />
                    )}

                    {resultadoAtual !== 'SOLUCAO_INFORMADA' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-semibold text-[#14221f] cursor-pointer">
                            <Camera className="w-4 h-4 text-[#27564d]" />
                            Anexar foto ({(c.fotos || []).length})
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                handleFotoConfirmacaoUpload(p.id, e.target.files);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-[#556b65]">
                            Opcional: registre foto atual mesmo que permaneça igual ou mude a situação.
                          </span>
                        </div>
                        {(c.fotos || []).length > 0 && (
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {(c.fotos || []).map((f, idx) => (
                              <div key={idx} className="relative border border-[#d4deda] rounded-lg overflow-hidden bg-white">
                                <img src={f.dataUrl} alt={f.nome} className="w-full h-20 object-cover" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmacoes((prev) => {
                                      const base = prev[p.id] || {
                                        resultado: resultadoAtual,
                                        observacao: '',
                                        fotos: [],
                                      };
                                      return {
                                        ...prev,
                                        [p.id]: {
                                          ...base,
                                          fotos: (base.fotos || []).filter((_, i) => i !== idx),
                                        },
                                      };
                                    })
                                  }
                                  className="absolute top-1 right-1 bg-black/70 text-white rounded p-1"
                                  aria-label="Remover foto"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* Checklist 11 itens */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-2.5">
            <h3 className="font-bold text-base text-[#14221f]">
              2. Checklist Operacional da Viatura ({itensVtr.length} sistemas)
            </h3>
            <div className="divide-y divide-[#d4deda] border border-[#d4deda] rounded-xl overflow-hidden">
              {itensVtr.map((it) => {
                const pendObj = pendsVtr.find((p) => p.itemId === it.id);
                const ex = excecoes[it.id];
                return (
                  <div key={it.id} className="p-3.5 bg-white space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#14221f]">{it.nome}</p>
                        {it.observacaoOficial && (
                          <p className="text-xs text-[#27564d] bg-[#f4f7f5] border border-[#d4deda] rounded px-2.5 py-1 mt-1 inline-flex items-start gap-1.5 whitespace-pre-line">
                            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              Obs. oficial: <ObservacaoTexto texto={it.observacaoOficial} />
                            </span>
                          </p>
                        )}
                      </div>
                      {!pendObj ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExcecoes((prev) => {
                              const copy = { ...prev };
                              if (copy[it.id]) delete copy[it.id];
                              else copy[it.id] = { itemId: it.id, observacao: '', fotos: [] };
                              return copy;
                            })
                          }
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold shrink-0 ${
                            ex
                              ? 'bg-[#9e5a08] text-white border-[#9e5a08]'
                              : 'border-[#27564d]/30 bg-[#e9f1ee] text-[#1b3d37] hover:bg-[#dce8e4]'
                          }`}
                        >
                          {ex ? 'Cancelar alteração' : '+ Alteração'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => scrollToPendencia(pendObj.id)}
                          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 px-3 text-xs font-semibold text-[#a62626] shrink-0 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          Ver pendência aberta
                        </button>
                      )}
                    </div>

                    {ex && (
                      <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-2">
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={ex.observacao}
                          onChange={(e) =>
                            setExcecoes((prev) => ({
                              ...prev,
                              [it.id]: { ...prev[it.id], observacao: e.target.value },
                            }))
                          }
                          placeholder="Descreva a avaria ou anomalia encontrada..."
                          className="w-full rounded-lg border border-[#d4deda] bg-white p-2.5 text-sm"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white px-3 text-xs font-semibold cursor-pointer">
                            <Camera className="w-4 h-4 text-[#27564d]" />
                            Anexar foto ({ex.fotos.length})
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => handleFotoUpload(it.id, e.target.files)}
                            />
                          </label>
                          {ex.fotos.map((f, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-xs bg-white border border-[#d4deda] rounded px-2 py-1"
                            >
                              {f.nome.slice(0, 16)}
                              <button
                                type="button"
                                onClick={() =>
                                  setExcecoes((prev) => ({
                                    ...prev,
                                    [it.id]: {
                                      ...prev[it.id],
                                      fotos: prev[it.id].fotos.filter((_, i) => i !== idx),
                                    },
                                  }))
                                }
                                className="text-[#a62626]"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Ocorrências Gerais Viatura */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#14221f]">
                3. Ocorrências Gerais da Viatura
              </h3>
              <button
                type="button"
                onClick={() => novasGerais.length < 5 && setNovasGerais((p) => [...p, ''])}
                disabled={novasGerais.length >= 5}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-[#f4f7f5] text-xs font-semibold text-[#1b3d37] px-3"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova ocorrência geral
              </button>
            </div>

            {geraisVtr?.oficiais.map((g) => (
              <div key={g.id} className="rounded-lg border border-[#d4deda] bg-[#f4f7f5] p-3 text-sm">
                <p className="text-xs font-bold uppercase text-[#27564d]">Observação Oficial Vigente</p>
                <p className="text-[#14221f] whitespace-pre-line">
                  <ObservacaoTexto texto={g.texto} />
                </p>
              </div>
            ))}

            {geraisVtr?.abertas.map((g) => {
              const st = geraisExistentes[g.id] || { acao: 'MANTER', texto: g.texto };
              return (
                <div key={g.id} className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 space-y-2 text-sm">
                  <p>{g.texto}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['MANTER', 'ATUALIZAR', 'RESOLVER'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() =>
                          setGeraisExistentes((prev) => ({
                            ...prev,
                            [g.id]: { ...st, acao: a },
                          }))
                        }
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold ${
                          st.acao === a
                            ? 'bg-[#27564d] text-white border-[#27564d]'
                            : 'bg-white border-[#d4deda]'
                        }`}
                      >
                        {a === 'MANTER' ? 'Manter' : a === 'ATUALIZAR' ? 'Atualizar' : 'Resolver'}
                      </button>
                    ))}
                  </div>
                  {st.acao !== 'MANTER' && (
                    <input
                      type="text"
                      maxLength={1000}
                      value={st.texto}
                      onChange={(e) =>
                        setGeraisExistentes((prev) => ({
                          ...prev,
                          [g.id]: { ...st, texto: e.target.value },
                        }))
                      }
                      className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                    />
                  )}
                </div>
              );
            })}

            {novasGerais.map((txt, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  maxLength={1000}
                  value={txt}
                  onChange={(e) =>
                    setNovasGerais((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder="Descreva a observação geral da viatura..."
                  className="flex-1 min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setNovasGerais((prev) => prev.filter((_, i) => i !== idx))}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#d4deda] text-[#a62626]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </section>

          <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                  Militar recebedor
                </label>
                <select
                  value={militarId}
                  onChange={(e) => setMilitarId(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  <option value="">Selecione...</option>
                  {inicio.militares.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Ala</label>
                <select
                  value={alaId}
                  onChange={(e) => setAlaId(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  <option value="">Selecione...</option>
                  {inicio.alas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#d4deda] bg-[#f4f7f5] cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={conferiu}
                onChange={(e) => setConferiu(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#27564d]"
              />
              <span>
                Declaro que realizei a conferência da viatura. Os sistemas não apontados acima encontram-se em condições normais de emprego.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !conferiu || !militarId || !alaId || !hodometro.trim()}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-bold px-5 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? 'Enviando conferência...' : 'Confirmar e Enviar Recebimento da Viatura'}
            </button>
          </section>
        </form>
      )}

      <Modal
        open={Boolean(fotoModal)}
        title={fotoModal?.titulo || 'Evidência'}
        onClose={() => setFotoModal(null)}
      >
        {fotoModal && (
          <img
            src={fotoModal.dataUrl}
            alt={fotoModal.titulo}
            className="w-full max-h-[75vh] object-contain rounded-lg border border-[#d4deda]"
          />
        )}
      </Modal>
    </div>
  );
}
