import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  FolderPlus,
  Layers,
  Loader2,
  PackageCheck,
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

  const [pendencia, setPendencia] = useState<PendenciaAbertaItemResumo | null>(null);
  const [loadingPendencia, setLoadingPendencia] = useState(false);
  const [decisaoPendencia, setDecisaoPendencia] = useState<DecisaoPendenciaRealocacao>('MANTER');
  const [pendObs, setPendObs] = useState('');
  const [pendQty, setPendQty] = useState('');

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

    if (pendenciaInicial) {
      setPendencia(pendenciaInicial);
      setPendObs(pendenciaInicial.descricaoRecente || pendenciaInicial.descricao);
      setPendQty(pendenciaInicial.quantidadeRecente || pendenciaInicial.quantidade || '');
      setLoadingPendencia(false);
    } else if (item.temPendenciaAberta) {
      setPendencia(null);
      setLoadingPendencia(true);
      carregarPendenciaAbertaDoItemAdmin(item.unidade, item.id)
        .then((p) => {
          setPendencia(p);
          if (p) {
            setPendObs(p.descricaoRecente || p.descricao);
            setPendQty(p.quantidadeRecente || p.quantidade || '');
          }
        })
        .catch(() => {
          setPendencia(null);
        })
        .finally(() => setLoadingPendencia(false));
    } else {
      setPendencia(null);
      setLoadingPendencia(false);
      setPendObs('');
      setPendQty('');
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

  const mesmaLocalizacaoExata =
    unidadeDestino === item.unidade &&
    grupoFinal === item.grupo &&
    (item.ehConjunto ? true : (conjuntoDestinoId || '') === (item.conjuntoId || ''));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grupoFinal) {
      setError('Selecione ou informe o compartimento de destino.');
      return;
    }
    if (mesmaLocalizacaoExata && (!temPendencia || decisaoPendencia === 'MANTER')) {
      setError('Altere a unidade, o compartimento, o conjunto ou decida a pendência antes de confirmar.');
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
        motivo: motivo.trim() || undefined,
        decisaoPendencia: temPendencia ? decisaoPendencia : 'MANTER',
        pendenciaDescricaoOficial:
          temPendencia && decisaoPendencia === 'APROVAR' ? pendObs : undefined,
        pendenciaQuantidadeOficial:
          temPendencia && decisaoPendencia === 'APROVAR' && pendencia?.tipo === 'QUANTIDADE'
            ? pendQty
            : undefined,
      });

      const destNome =
        unidadesMateriais.find((u) => u.id === res.unidadeDestino)?.nome || res.unidadeDestino;
      const detalhesPend =
        res.pendenciasTratadas > 0
          ? decisaoPendencia === 'APROVAR'
            ? ' Pendência aprovada e publicada.'
            : decisaoPendencia === 'RESOLVER'
              ? ' Pendência marcada como solucionada.'
              : ' Pendência mantida em aberto no destino.'
          : '';
      const msg =
        res.unidadeOrigem === res.unidadeDestino
          ? `${item.nome} realocado em ${destNome} (${grupoFinal}) na versão #${res.versaoDestinoNumero}.${detalhesPend}`
          : `${item.nome} transferido de ${item.unidadeNome || item.unidade} para ${destNome} (${grupoFinal}).${detalhesPend}`;

      await onSuccess(msg);
      onClose();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={`Mover / Realocar Material — ${item.nome}`}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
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
          </div>
          {item.conjuntoId && (
            <p className="text-[#556b65]">
              Vínculo atual: <strong>{item.conjuntoNome || item.conjuntoId}</strong>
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
                . Todos os componentes vinculados serão movidos junto para o novo destino.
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
                Não há conjuntos cadastrados neste compartimento de destino; o item ficará avulso.
              </p>
            )}
          </div>
        )}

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
                    <strong>Relato:</strong> {pendencia.descricaoRecente || pendencia.descricao}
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDecisaoPendencia('MANTER')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'MANTER'
                        ? 'bg-[#27564d] text-white border-[#27564d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">Manter pendente</p>
                    <p className="text-[11px] opacity-85">Continua aguardando análise no destino</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDecisaoPendencia('APROVAR')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'APROVAR'
                        ? 'bg-[#27564d] text-white border-[#27564d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">Aprovar ao mover</p>
                    <p className="text-[11px] opacity-85">Publica observação/qtd oficial no destino</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDecisaoPendencia('RESOLVER')}
                    className={`min-h-[44px] rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      decisaoPendencia === 'RESOLVER'
                        ? 'bg-[#1b5e3d] text-white border-[#1b5e3d]'
                        : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <p className="font-bold">Marcar solucionada</p>
                    <p className="text-[11px] opacity-85">Encerra pendência e limpa observação</p>
                  </button>
                </div>
              </div>

              {decisaoPendencia === 'APROVAR' && (
                <div className="space-y-2.5 pt-1 border-t border-amber-200">
                  {pendencia?.tipo === 'QUANTIDADE' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#14221f] mb-1">
                        Nova Quantidade Oficial no destino
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={99999}
                        required
                        value={pendQty}
                        onChange={(e) => setPendQty(e.target.value)}
                        className="w-full sm:w-48 min-h-[40px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#14221f] mb-1">
                      Observação oficial a publicar no destino{' '}
                      {pendencia?.tipo === 'QUANTIDADE' ? '(opcional)' : '(obrigatória)'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={800}
                      required={pendencia?.tipo !== 'QUANTIDADE'}
                      value={pendObs}
                      onChange={(e) => setPendObs(e.target.value)}
                      className="w-full rounded-lg border border-[#d4deda] bg-white p-2.5 text-sm"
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
            placeholder="Ex.: Remanejamento de conjunto/compartimento ou adequação da viatura..."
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
            {submitting ? 'Executando movimentação...' : 'Confirmar Realocação em 1 Passo'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
