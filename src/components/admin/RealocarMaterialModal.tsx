import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  FolderPlus,
  Layers,
  Loader2,
  PackageCheck,
  Scissors,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { tituloExibicao, traduzirErroAmigavel } from '../../lib/formatters';
import {
  carregarCatalogoUnidadeAdmin,
  carregarPendenciaAbertaDoItemAdmin,
  realocarMaterialUnificadoAdmin,
  type CatalogoUnidadeData,
  type DecisaoPendenciaRealocacao,
  type PendenciaAbertaItemResumo,
} from '../../services/adminService';
import type { UnidadeRecord } from '../../types/domain';
import { Modal } from '../Modal';

export interface RealocarMaterialTarget {
  id: string;
  nome: string;
  unidade: string;
  unidadeNome?: string;
  versaoId: string;
  grupo: string;
  conjuntoId?: string;
  conjuntoNome?: string;
  ehConjunto?: boolean;
  componentesVinculadosCount?: number;
  quantidadeOficial?: number | null;
  observacaoOficialAtual?: string;
  temPendenciaAberta?: boolean;
}

interface RealocarMaterialModalProps {
  open: boolean;
  onClose: () => void;
  unidades: UnidadeRecord[];
  item: RealocarMaterialTarget | null;
  pendenciaInicial?: PendenciaAbertaItemResumo | null;
  onSuccess: (mensagem: string) => Promise<void> | void;
}

export function RealocarMaterialModal({
  open,
  onClose,
  unidades,
  item,
  pendenciaInicial,
  onSuccess,
}: RealocarMaterialModalProps) {
  const unidadesMateriais = useMemo(
    () => unidades.filter((u) => u.materiais && u.ativo && !u.oculto),
    [unidades]
  );

  const [unidadeDestino, setUnidadeDestino] = useState('');
  const [catalogoDest, setCatalogoDest] = useState<CatalogoUnidadeData | null>(null);
  const [loadingDest, setLoadingDest] = useState(false);

  const [criarNovoGrupo, setCriarNovoGrupo] = useState(false);
  const [grupoDestino, setGrupoDestino] = useState('');
  const [novoGrupoNome, setNovoGrupoNome] = useState('');
  const [conjuntoDestinoId, setConjuntoDestinoId] = useState('');
  const [motivo, setMotivo] = useState('');

  // Quantidade e observações independentes
  const [quantidadeMover, setQuantidadeMover] = useState<number>(1);
  const [obsOrigem, setObsOrigem] = useState('');
  const [obsDestino, setObsDestino] = useState('');

  // Pendência aberta (quando houver)
  const [pendencia, setPendencia] = useState<PendenciaAbertaItemResumo | null>(null);
  const [loadingPendencia, setLoadingPendencia] = useState(false);
  const [decisaoPendencia, setDecisaoPendencia] = useState<DecisaoPendenciaRealocacao>('MANTER');
  const [pendOrigemDesc, setPendOrigemDesc] = useState('');
  const [pendOrigemQty, setPendOrigemQty] = useState('');
  const [pendDestinoDesc, setPendDestinoDesc] = useState('');
  const [pendDestinoQty, setPendDestinoQty] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Inicializa campos quando o modal abre para um item
  useEffect(() => {
    if (!open || !item) return;
    setError('');
    setUnidadeDestino(item.unidade);
    setCriarNovoGrupo(false);
    setNovoGrupoNome('');
    setGrupoDestino(item.grupo || '');
    setConjuntoDestinoId(item.ehConjunto ? '' : item.conjuntoId || '');
    setMotivo('');
    setDecisaoPendencia('MANTER');

    const qtdInit =
      typeof item.quantidadeOficial === 'number' && item.quantidadeOficial > 0
        ? item.quantidadeOficial
        : 1;
    setQuantidadeMover(qtdInit);
    setObsOrigem(item.observacaoOficialAtual || '');
    setObsDestino(item.observacaoOficialAtual || '');

    const preencherPendencia = (p: PendenciaAbertaItemResumo | null) => {
      setPendencia(p);
      if (p) {
        const descBase = p.descricaoRecente || p.descricao;
        const qtyBase = p.quantidadeRecente || p.quantidade || '';
        setPendOrigemDesc(descBase);
        setPendOrigemQty(qtyBase);
        setPendDestinoDesc(descBase);
        setPendDestinoQty(qtyBase);
      } else {
        setPendOrigemDesc('');
        setPendOrigemQty('');
        setPendDestinoDesc('');
        setPendDestinoQty('');
      }
    };

    if (pendenciaInicial) {
      preencherPendencia(pendenciaInicial);
      setLoadingPendencia(false);
    } else if (item.temPendenciaAberta) {
      setPendencia(null);
      setLoadingPendencia(true);
      carregarPendenciaAbertaDoItemAdmin(item.unidade, item.id)
        .then((p) => preencherPendencia(p))
        .catch(() => preencherPendencia(null))
        .finally(() => setLoadingPendencia(false));
    } else {
      preencherPendencia(null);
      setLoadingPendencia(false);
    }
  }, [open, item, pendenciaInicial]);

  // Carrega catálogo da unidade de destino selecionada
  useEffect(() => {
    if (!open || !unidadeDestino) {
      setCatalogoDest(null);
      return;
    }
    let cancelled = false;
    setLoadingDest(true);
    carregarCatalogoUnidadeAdmin(unidadeDestino)
      .then((cat) => {
        if (cancelled) return;
        setCatalogoDest(cat);
        setGrupoDestino((prev) => {
          if (prev && cat.grupos.includes(prev)) return prev;
          if (item && unidadeDestino === item.unidade && cat.grupos.includes(item.grupo)) {
            return item.grupo;
          }
          return cat.grupos[0] || '';
        });
      })
      .catch((err) => {
        if (!cancelled) setError(traduzirErroAmigavel(err));
      })
      .finally(() => {
        if (!cancelled) setLoadingDest(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, unidadeDestino, item]);

  // Conjuntos ativos disponíveis no compartimento de destino
  const conjuntosNoDestino = useMemo(() => {
    if (!catalogoDest || !item || item.ehConjunto || criarNovoGrupo) return [];
    const grp = grupoDestino.trim();
    if (!grp) return [];
    return catalogoDest.itens.filter(
      (x) =>
        x.ehConjunto === true &&
        x.ativoBool &&
        !x.oculto &&
        x.grupo === grp &&
        x.id !== item.id
    );
  }, [catalogoDest, item, grupoDestino, criarNovoGrupo]);

  // Garante que conjuntoDestinoId permaneça válido ao trocar compartimento ou unidade
  useEffect(() => {
    if (criarNovoGrupo || item?.ehConjunto) {
      setConjuntoDestinoId('');
      return;
    }
    if (conjuntoDestinoId && !conjuntosNoDestino.some((c) => c.id === conjuntoDestinoId)) {
      setConjuntoDestinoId('');
    }
  }, [conjuntosNoDestino, conjuntoDestinoId, criarNovoGrupo, item]);

  if (!item) return null;

  const temPendencia = Boolean(pendencia) || Boolean(item.temPendenciaAberta);
  const grupoFinal = criarNovoGrupo ? novoGrupoNome.trim() : grupoDestino.trim();
  const qtdTotal = typeof item.quantidadeOficial === 'number' ? item.quantidadeOficial : null;
  const podeDividir = !item.ehConjunto && qtdTotal !== null && qtdTotal > 1;
  const qtdMoverValida = podeDividir
    ? Math.max(1, Math.min(qtdTotal!, Math.floor(Number(quantidadeMover) || 1)))
    : qtdTotal;
  const isParcial = Boolean(podeDividir && qtdMoverValida !== null && qtdMoverValida < qtdTotal!);
  const qtdFica = isParcial && qtdTotal !== null && qtdMoverValida !== null ? qtdTotal - qtdMoverValida : 0;

  const mesmaLocalizacaoExata =
    unidadeDestino === item.unidade &&
    grupoFinal === item.grupo &&
    (item.ehConjunto ? true : (conjuntoDestinoId || '') === (item.conjuntoId || ''));

  const handleSelecionarDecisao = (nova: DecisaoPendenciaRealocacao) => {
    setDecisaoPendencia(nova);
    if (nova === 'APROVAR' && pendencia) {
      const txtPend = pendencia.descricaoRecente || pendencia.descricao;
      if (!obsDestino.trim() || obsDestino === (item.observacaoOficialAtual || '')) {
        setObsDestino(txtPend);
      }
      if (isParcial && (!obsOrigem.trim() || obsOrigem === (item.observacaoOficialAtual || ''))) {
        setObsOrigem(txtPend);
      }
    } else if (nova === 'RESOLVER') {
      setObsDestino('');
      if (isParcial) setObsOrigem('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grupoFinal) {
      setError('Selecione ou informe o compartimento de destino.');
      return;
    }
    const obsOriginalBase = (item.observacaoOficialAtual || '').trim();
    const pendBase = (pendencia?.descricaoRecente || pendencia?.descricao || '').trim();
    if (
      !isParcial &&
      mesmaLocalizacaoExata &&
      obsDestino.trim() === obsOriginalBase &&
      (!temPendencia || (decisaoPendencia === 'MANTER' && pendOrigemDesc.trim() === pendBase))
    ) {
      setError('Altere a quantidade, o destino, a observação oficial ou a decisão da pendência antes de confirmar.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await realocarMaterialUnificadoAdmin({
        unidadeOrigem: item.unidade,
        versaoOrigemId: item.versaoId,
        itemId: item.id,
        unidadeDestino,
        grupoDestino: grupoFinal,
        novoGrupoCriado: criarNovoGrupo,
        conjuntoDestinoId: item.ehConjunto ? '' : conjuntoDestinoId,
        quantidadeMover: podeDividir ? qtdMoverValida : undefined,
        observacaoOrigem: isParcial ? obsOrigem : undefined,
        observacaoDestino: obsDestino,
        motivo: motivo.trim() || undefined,
        decisaoPendencia: temPendencia ? decisaoPendencia : 'MANTER',
        pendenciaDescricaoOficial:
          temPendencia && decisaoPendencia === 'APROVAR' ? obsDestino : undefined,
        pendenciaQuantidadeOficial:
          temPendencia && decisaoPendencia === 'APROVAR' && !isParcial && pendencia?.tipo === 'QUANTIDADE'
            ? pendDestinoQty
            : undefined,
        pendenciaOrigemDescricao: temPendencia ? pendOrigemDesc : undefined,
        pendenciaOrigemQuantidade:
          temPendencia && pendencia?.tipo === 'QUANTIDADE' ? pendOrigemQty : undefined,
        pendenciaDestinoDescricao: temPendencia ? pendDestinoDesc : undefined,
        pendenciaDestinoQuantidade:
          temPendencia && pendencia?.tipo === 'QUANTIDADE' ? pendDestinoQty : undefined,
      });

      const destNome =
        unidadesMateriais.find((u) => u.id === res.unidadeDestino)?.nome || res.unidadeDestino;
      const detalhesPend =
        res.pendenciasTratadas > 0
          ? decisaoPendencia === 'APROVAR'
            ? ' Pendência aprovada e encerrada.'
            : decisaoPendencia === 'RESOLVER'
              ? ' Pendência marcada como solucionada.'
              : decisaoPendencia === 'MANTER_AMBOS' && res.splitRealizado
                ? ' Pendência mantida na origem e replicada no destino.'
                : res.splitRealizado
                  ? ' Pendência mantida apenas na origem.'
                  : ' Pendência mantida em aberto.'
          : '';
      const infoSplit = res.splitRealizado
        ? ` (${qtdMoverValida} un. movida(s); ${qtdFica} un. mantida(s) na origem)`
        : '';
      const msg =
        res.unidadeOrigem === res.unidadeDestino
          ? `${item.nome}${infoSplit} realocado em ${destNome} (${grupoFinal}) na versão #${res.versaoDestinoNumero}.${detalhesPend}`
          : `${item.nome}${infoSplit} transferido de ${item.unidadeNome || item.unidade} para ${destNome} (${grupoFinal}).${detalhesPend}`;

      await onSuccess(msg);
      onClose();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmitting(false);
    }
  };

  const destUnidadeNome =
    unidadesMateriais.find((u) => u.id === unidadeDestino)?.nome || unidadeDestino;

  return (
    <Modal
      open={open}
      title={`Mover / Realocar Material — ${item.nome}`}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3.5 space-y-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num px-1.5 py-0.5 rounded bg-white border border-[#d4deda] text-[#556b65]">
              {item.id}
            </span>
            <span className="font-bold text-[#27564d]">
              {item.unidadeNome || item.unidade}
            </span>
            <span className="text-[#556b65]">•</span>
            <span className="font-semibold text-[#14221f]">{item.grupo || 'Sem compartimento'}</span>
            {qtdTotal !== null && (
              <>
                <span className="text-[#556b65]">•</span>
                <span className="font-mono-num font-bold text-[#14221f]">
                  Qtd oficial atual: {qtdTotal}
                </span>
              </>
            )}
          </div>
          {item.conjuntoId && (
            <p className="text-[#556b65]">
              Vínculo atual: <strong>{item.conjuntoNome || item.conjuntoId}</strong>
              {isParcial && ' (a fração dividida seguirá desvinculada ou para o conjunto selecionado abaixo)'}
            </p>
          )}
          {item.ehConjunto && (
            <div className="flex items-start gap-2 text-[#1b3d37] bg-blue-50 border border-blue-200 rounded-lg p-2 mt-1">
              <Layers className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
              <span>
                Este item é um <strong>Conjunto</strong>
                {typeof item.componentesVinculadosCount === 'number'
                  ? ` com ${item.componentesVinculadosCount} componente(s) vinculado(s)`
                  : ''}
                . Todos os componentes vinculados serão movidos integralmente para o novo destino.
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs text-[#a62626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">
              1. Viatura / Unidade de destino
            </label>
            <select
              value={unidadeDestino}
              onChange={(e) => {
                setUnidadeDestino(e.target.value);
                setCriarNovoGrupo(false);
                setConjuntoDestinoId('');
              }}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f]"
            >
              {unidadesMateriais.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} {u.id === item.unidade ? '(Unidade atual)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[#14221f]">
                2. Compartimento no destino
              </label>
              <button
                type="button"
                onClick={() => {
                  setCriarNovoGrupo((v) => !v);
                  setNovoGrupoNome('');
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#27564d] hover:underline"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                {criarNovoGrupo ? 'Escolher existente' : 'Criar novo'}
              </button>
            </div>

            {criarNovoGrupo ? (
              <input
                type="text"
                required
                maxLength={110}
                value={novoGrupoNome}
                onChange={(e) => setNovoGrupoNome(e.target.value)}
                placeholder="Nome do novo compartimento..."
                className="w-full min-h-[42px] rounded-lg border border-[#27564d] px-3 text-sm"
              />
            ) : (
              <select
                value={grupoDestino}
                disabled={loadingDest}
                onChange={(e) => setGrupoDestino(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f] disabled:bg-[#f4f7f5]"
              >
                {loadingDest ? (
                  <option value="">Carregando compartimentos...</option>
                ) : !catalogoDest?.grupos.length ? (
                  <option value="">Nenhum compartimento — clique em Criar novo</option>
                ) : (
                  catalogoDest.grupos.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${podeDividir && !item.ehConjunto ? 'sm:grid-cols-2' : ''} gap-3`}>
          {!item.ehConjunto && (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                3. Conjunto no compartimento de destino (opcional)
              </label>
              <select
                value={conjuntoDestinoId}
                disabled={loadingDest || criarNovoGrupo}
                onChange={(e) => setConjuntoDestinoId(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f] disabled:bg-[#f4f7f5]"
              >
                <option value="">
                  Nenhum vínculo (item avulso no compartimento)
                </option>
                {conjuntosNoDestino.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tituloExibicao(c)}
                  </option>
                ))}
              </select>
              {!loadingDest && !criarNovoGrupo && conjuntosNoDestino.length === 0 && (
                <p className="text-[11px] text-[#556b65] mt-1">
                  Não há conjuntos neste compartimento; o item ficará avulso.
                </p>
              )}
            </div>
          )}

          {podeDividir && qtdTotal !== null && (
            <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#14221f] inline-flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-[#27564d]" />
                  4. Quantidade a movimentar (de 1 a {qtdTotal})
                </label>
                {isParcial ? (
                  <button
                    type="button"
                    onClick={() => setQuantidadeMover(qtdTotal)}
                    className="text-[11px] font-semibold text-[#27564d] hover:underline"
                  >
                    Mover tudo ({qtdTotal})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuantidadeMover(Math.max(1, Math.floor(qtdTotal / 2)))}
                    className="text-[11px] font-semibold text-[#27564d] hover:underline"
                  >
                    Dividir quantidade
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="number"
                  min={1}
                  max={qtdTotal}
                  value={quantidadeMover}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isFinite(n)) return;
                    setQuantidadeMover(Math.max(1, Math.min(qtdTotal, Math.floor(n))));
                  }}
                  className="w-24 min-h-[40px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num font-bold text-[#14221f]"
                />
                <span className="text-xs text-[#556b65]">
                  {isParcial ? (
                    <span className="font-semibold text-[#27564d]">
                      Divisão parcial: {qtdMoverValida} vão · {qtdFica} ficam na origem
                    </span>
                  ) : (
                    <span>Movimentação integral ({qtdTotal} un.)</span>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Edição independente de observações */}
        <div className={`grid grid-cols-1 ${isParcial ? 'sm:grid-cols-2' : ''} gap-3 bg-white border border-[#d4deda] rounded-xl p-3.5`}>
          {isParcial && (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Observação oficial que FICA na origem ({qtdFica} un. em {item.unidadeNome || item.unidade})
              </label>
              <textarea
                rows={2}
                maxLength={800}
                value={obsOrigem}
                onChange={(e) => setObsOrigem(e.target.value)}
                placeholder="Deixe vazio para remover ou informe a observação das unidades que ficam..."
                className="w-full rounded-lg border border-[#d4deda] bg-[#f9fbfa] p-2.5 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">
              {isParcial
                ? `Observação oficial no DESTINO (${qtdMoverValida} un. para ${destUnidadeNome})`
                : 'Observação oficial no destino'}
            </label>
            <textarea
              rows={2}
              maxLength={800}
              value={obsDestino}
              onChange={(e) => setObsDestino(e.target.value)}
              placeholder="Deixe vazio para limpar ou informe a observação oficial que constará no mapa de destino..."
              className="w-full rounded-lg border border-[#d4deda] bg-[#f9fbfa] p-2.5 text-sm"
            />
          </div>
        </div>

        {loadingPendencia ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2 text-xs text-[#9e5a08]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Verificando pendência aberta vinculada ao material...
          </div>
        ) : (
          temPendencia && (
            <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-3.5 space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#9e5a08] uppercase tracking-wider">
                  Alteração pendente vinculada a este item
                </p>
                {pendencia && (
                  <p className="text-xs text-[#14221f] whitespace-pre-line">
                    <strong>Relato atual:</strong> {pendencia.descricaoRecente || pendencia.descricao}
                    {pendencia.tipo === 'QUANTIDADE' &&
                      (pendencia.quantidadeRecente || pendencia.quantidade) !== '' && (
                        <span className="font-mono-num">
                          {' '}
                          (Qtd informada: {pendencia.quantidadeRecente || pendencia.quantidade})
                        </span>
                      )}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#14221f]">
                  Como tratar a pendência ao concluir a movimentação?
                </label>
                <div className={`grid grid-cols-1 ${isParcial ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2`}>
                  <button
                    type="button"
                    onClick={() => handleSelecionarDecisao('MANTER')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'MANTER'
                        ? 'bg-[#27564d] text-white border-[#27564d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">
                      {isParcial ? 'Manter apenas na origem' : 'Manter pendente'}
                    </p>
                    <p className="text-[11px] opacity-85">
                      {isParcial
                        ? `Pendência segue apenas nas ${qtdFica} un. que ficam`
                        : 'Continua aguardando análise no destino'}
                    </p>
                  </button>

                  {isParcial && (
                    <button
                      type="button"
                      onClick={() => handleSelecionarDecisao('MANTER_AMBOS')}
                      className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                        decisaoPendencia === 'MANTER_AMBOS'
                          ? 'bg-[#27564d] text-white border-[#27564d]'
                          : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                      }`}
                    >
                      <p className="font-bold">Manter na origem e no destino</p>
                      <p className="text-[11px] opacity-85">
                        Mantém na origem e replica pendência editável no destino
                      </p>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelecionarDecisao('APROVAR')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'APROVAR'
                        ? 'bg-[#27564d] text-white border-[#27564d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">
                      {isParcial ? 'Aprovar e encerrar' : 'Aprovar ao mover'}
                    </p>
                    <p className="text-[11px] opacity-85">
                      Publica as observações oficiais editadas e encerra pendência
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelecionarDecisao('RESOLVER')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'RESOLVER'
                        ? 'bg-[#1b5e3d] text-white border-[#1b5e3d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">Marcar solucionada</p>
                    <p className="text-[11px] opacity-85">Encerra pendência e define item como conforme</p>
                  </button>
                </div>
              </div>

              {(decisaoPendencia === 'MANTER' || decisaoPendencia === 'MANTER_AMBOS') && (
                <div className={`grid grid-cols-1 ${isParcial && decisaoPendencia === 'MANTER_AMBOS' ? 'sm:grid-cols-2' : ''} gap-3 pt-2 border-t border-amber-200`}>
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#14221f]">
                      {isParcial ? 'Texto da alteração pendente na ORIGEM' : 'Texto da alteração pendente (editável)'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={800}
                      value={pendOrigemDesc}
                      onChange={(e) => setPendOrigemDesc(e.target.value)}
                      className="w-full rounded-lg border border-[#d4deda] bg-white p-2 text-xs"
                    />
                    {pendencia?.tipo === 'QUANTIDADE' && (
                      <div>
                        <label className="block text-[11px] font-semibold text-[#556b65] mb-0.5">
                          Qtd relatada na pendência {isParcial ? '(origem)' : ''}
                        </label>
                        <input
                          type="text"
                          maxLength={20}
                          value={pendOrigemQty}
                          onChange={(e) => setPendOrigemQty(e.target.value)}
                          className="w-32 min-h-[34px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                        />
                      </div>
                    )}
                  </div>

                  {isParcial && decisaoPendencia === 'MANTER_AMBOS' && (
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#14221f]">
                        Texto da alteração pendente no DESTINO
                      </label>
                      <textarea
                        rows={2}
                        maxLength={800}
                        value={pendDestinoDesc}
                        onChange={(e) => setPendDestinoDesc(e.target.value)}
                        className="w-full rounded-lg border border-[#d4deda] bg-white p-2 text-xs"
                      />
                      {pendencia?.tipo === 'QUANTIDADE' && (
                        <div>
                          <label className="block text-[11px] font-semibold text-[#556b65] mb-0.5">
                            Qtd relatada na pendência (destino)
                          </label>
                          <input
                            type="text"
                            maxLength={20}
                            value={pendDestinoQty}
                            onChange={(e) => setPendDestinoQty(e.target.value)}
                            className="w-32 min-h-[34px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {decisaoPendencia === 'APROVAR' && pendencia?.tipo === 'QUANTIDADE' && (
                <div className={`grid grid-cols-1 ${isParcial ? 'sm:grid-cols-2' : ''} gap-3 pt-2 border-t border-amber-200`}>
                  {isParcial && (
                    <div>
                      <label className="block text-xs font-semibold text-[#14221f] mb-1">
                        Ajustar Qtd Oficial na Origem (opcional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={99999}
                        value={pendOrigemQty}
                        onChange={(e) => setPendOrigemQty(e.target.value)}
                        placeholder={String(qtdFica)}
                        className="w-full sm:w-48 min-h-[38px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#14221f] mb-1">
                      {isParcial ? 'Ajustar Qtd Oficial no Destino (opcional)' : 'Nova Quantidade Oficial no destino'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={99999}
                      required={!isParcial}
                      value={pendDestinoQty}
                      onChange={(e) => setPendDestinoQty(e.target.value)}
                      placeholder={isParcial ? String(qtdMoverValida ?? '') : ''}
                      className="w-full sm:w-48 min-h-[38px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num"
                    />
                  </div>
                </div>
              )}
            </div>
          )
        )}

        <div>
          <label className="block text-xs font-semibold text-[#14221f] mb-1">
            Motivo / registro em auditoria (opcional)
          </label>
          <input
            type="text"
            maxLength={300}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ex.: Divisão de carga entre viaturas, remanejamento de conjunto/compartimento..."
            className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#d4deda]">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="min-h-[42px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65] hover:bg-[#f4f7f5]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting || loadingDest || loadingPendencia}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-5 text-xs font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : decisaoPendencia === 'RESOLVER' && temPendencia ? (
              <PackageCheck className="w-4 h-4" />
            ) : decisaoPendencia === 'APROVAR' && temPendencia ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <ArrowRightLeft className="w-4 h-4" />
            )}
            {submitting
              ? 'Executando movimentação...'
              : isParcial
                ? `Confirmar Movimentação Parcial (${qtdMoverValida} de ${qtdTotal})`
                : 'Confirmar Realocação em 1 Passo'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
