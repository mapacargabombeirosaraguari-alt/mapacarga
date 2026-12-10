import {
  AlertCircle,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Gauge,
  Loader2,
  Plus,
  Power,
  QrCode,
  Save,
  Users,
  Wrench,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fmtDataHora,
  gerarChaveEnvio,
  itemAtivo,
  tituloExibicao,
  traduzirErroAmigavel,
} from '../../lib/formatters';
import {
  alterarSituacaoUnidadeAdmin,
  alterarStatusPessoaAdmin,
  alterarStatusUnidadeAdmin,
  cadastrarAlaAdmin,
  cadastrarMilitarAdmin,
  carregarCatalogoUnidadeAdmin,
  carregarManutencaoViaturasAdmin,
  editarPessoaAdmin,
  executarTransferenciaDefinitivaAdmin,
  listarPessoasAdmin,
  listarUnidadesAdmin,
  MANUTENCAO_ITENS_META,
  moverAntiguidadeMilitarAdmin,
  moverOrdemUnidadeAdmin,
  salvarManutencaoViaturaAdmin,
  salvarUnidadeAdmin,
  type CatalogoUnidadeData,
  type ViaturaManutencaoResumo,
} from '../../services/adminService';
import type {
  AlaRecord,
  ManutencaoItemConfig,
  ManutencaoItemKey,
  MilitarRecord,
  UnidadeCategoria,
} from '../../types/domain';
import { Modal } from '../Modal';

export type EstruturaSecao = 'unidades' | 'manutencao' | 'efetivo' | 'transferencias';

interface AdminEstruturaTabProps {
  initialSection?: EstruturaSecao;
  onRefreshGlobal: () => Promise<void>;
  onRefreshPainel?: () => Promise<void>;
}

const MANUT_KEYS: ManutencaoItemKey[] = ['OLEO', 'ARREFECIMENTO', 'BATERIA'];

export function AdminEstruturaTab({
  initialSection = 'unidades',
  onRefreshGlobal,
  onRefreshPainel,
}: AdminEstruturaTabProps) {
  const [sec, setSec] = useState<EstruturaSecao>(initialSection);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Unidades
  const [unidades, setUnidades] = useState<Awaited<ReturnType<typeof listarUnidadesAdmin>>>([]);
  const [uniModal, setUniModal] = useState<{ id?: string; nome: string; categoria: UnidadeCategoria } | null>(null);
  const [sitModal, setSitModal] = useState<{ id: string; nome: string; disponivel: boolean; motivo: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Manutenção Preventiva & Hodômetro
  const [manutList, setManutList] = useState<ViaturaManutencaoResumo[]>([]);
  const [manutLoading, setManutLoading] = useState(false);
  const [manutDrafts, setManutDrafts] = useState<
    Record<string, { hodometro: string; itens: Record<ManutencaoItemKey, ManutencaoItemConfig> }>
  >({});
  const [savingManutId, setSavingManutId] = useState<string | null>(null);

  // Efetivo e Alas
  const [militares, setMilitares] = useState<MilitarRecord[]>([]);
  const [alas, setAlas] = useState<AlaRecord[]>([]);
  const [novoMilNome, setNovoMilNome] = useState('');
  const [novoMilPos, setNovoMilPos] = useState('');
  const [novaAlaNome, setNovaAlaNome] = useState('');
  const [pessoaEditModal, setPessoaEditModal] = useState<{
    tipo: 'MILITARES' | 'ALAS';
    id: string;
    nome: string;
  } | null>(null);
  const [posEditMap, setPosEditMap] = useState<Record<string, string>>({});

  // Transferências definitivas
  const [origId, setOrigId] = useState('');
  const [destId, setDestId] = useState('');
  const [catOrig, setCatOrig] = useState<CatalogoUnidadeData | null>(null);
  const [catDest, setCatDest] = useState<CatalogoUnidadeData | null>(null);
  const [selTrans, setSelTrans] = useState<Record<string, string>>({});

  useEffect(() => {
    setSec(initialSection);
  }, [initialSection]);

  const carregarTudo = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [unList, pessoas] = await Promise.all([listarUnidadesAdmin(), listarPessoasAdmin()]);
      setUnidades(unList);
      setMilitares(pessoas.militares);
      setAlas(pessoas.alas);
      const pm: Record<string, string> = {};
      pessoas.militares.forEach((m) => {
        pm[m.id] = String(m.posicao || '');
      });
      setPosEditMap(pm);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const carregarManutencao = useCallback(async () => {
    setManutLoading(true);
    setError('');
    try {
      const lista = await carregarManutencaoViaturasAdmin();
      setManutList(lista);
      const drafts: typeof manutDrafts = {};
      lista.forEach((v) => {
        drafts[v.unidade.id] = {
          hodometro: v.ultimoHodometro !== null ? String(v.ultimoHodometro) : '',
          itens: {
            OLEO: { ...v.itens.OLEO.config },
            ARREFECIMENTO: { ...v.itens.ARREFECIMENTO.config },
            BATERIA: { ...v.itens.BATERIA.config },
          },
        };
      });
      setManutDrafts(drafts);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setManutLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarTudo();
  }, [carregarTudo]);

  useEffect(() => {
    if (sec === 'manutencao') {
      carregarManutencao();
    }
  }, [sec, carregarManutencao]);

  const salvarManutencaoViatura = async (unidadeId: string, unidadeNome: string) => {
    const d = manutDrafts[unidadeId];
    if (!d) return;
    setSavingManutId(unidadeId);
    setError('');
    setFeedback('');
    try {
      await salvarManutencaoViaturaAdmin({
        unidade: unidadeId,
        ultimo_hodometro: d.hodometro.trim() !== '' ? Number(d.hodometro) : null,
        itens: d.itens,
      });
      setFeedback(`Manutenção e hodômetro de ${unidadeNome} salvos com sucesso!`);
      await carregarManutencao();
      await onRefreshPainel?.();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSavingManutId(null);
    }
  };

  useEffect(() => {
    if (sec !== 'transferencias') return;
    if (!origId) {
      setCatOrig(null);
      setSelTrans({});
    } else {
      carregarCatalogoUnidadeAdmin(origId)
        .then((res) => {
          setCatOrig(res);
          setSelTrans({});
        })
        .catch((err) => setError(traduzirErroAmigavel(err)));
    }
  }, [sec, origId]);

  useEffect(() => {
    if (sec !== 'transferencias' || !destId) {
      setCatDest(null);
      return;
    }
    carregarCatalogoUnidadeAdmin(destId)
      .then((res) => {
        setCatDest(res);
        setSelTrans((prev) => {
          const next: Record<string, string> = {};
          const fallback = res.grupos[0] || '';
          Object.keys(prev).forEach((k) => {
            next[k] = res.grupos.includes(prev[k]) ? prev[k] : fallback;
          });
          return next;
        });
      })
      .catch((err) => setError(traduzirErroAmigavel(err)));
  }, [sec, destId]);

  const copiarQrLink = async (id: string, tipo: 'materiais' | 'viatura') => {
    const url = `${window.location.origin}/?tab=${tipo}&unidade=${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(`${tipo}-${id}`);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setFeedback(`Link copiado manualmente: ${url}`);
    }
  };

  const salvarUnidade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uniModal) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await salvarUnidadeAdmin(uniModal);
      setUniModal(null);
      setFeedback('Unidade salva e sincronizada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const moverUnidade = async (id: string, dir: -1 | 1) => {
    setBusy(true);
    setError('');
    try {
      await moverOrdemUnidadeAdmin(id, dir);
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleAtivoUnidade = async (id: string, ativoAtual: boolean) => {
    setBusy(true);
    setError('');
    try {
      await alterarStatusUnidadeAdmin(id, !ativoAtual);
      setFeedback(ativoAtual ? 'Unidade desativada.' : 'Unidade reativada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmarSituacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sitModal) return;
    setBusy(true);
    setError('');
    try {
      await alterarSituacaoUnidadeAdmin(
        sitModal.id,
        sitModal.disponivel ? 'INDISPONIVEL' : 'OPERACAO',
        sitModal.motivo
      );
      setSitModal(null);
      setFeedback('Disponibilidade da unidade atualizada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const criarMilitar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoMilNome.trim()) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const pos = novoMilPos ? Number(novoMilPos) : undefined;
      await cadastrarMilitarAdmin(novoMilNome, pos);
      setNovoMilNome('');
      setNovoMilPos('');
      setFeedback('Militar cadastrado e antiguidade atualizada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const criarAla = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaAlaNome.trim()) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await cadastrarAlaAdmin(novaAlaNome);
      setNovaAlaNome('');
      setFeedback('Ala cadastrada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const moverAntiguidade = async (id: string) => {
    const num = Number(posEditMap[id]);
    if (!Number.isInteger(num)) {
      setError('Informe um número inteiro de antiguidade.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await moverAntiguidadeMilitarAdmin(id, num);
      setFeedback('Ordem de antiguidade atualizada.');
      await carregarTudo();
      await onRefreshGlobal();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleItemTrans = (itemId: string) => {
    if (!catOrig) return;
    const grupoFallback = catDest?.grupos[0] || '';
    const next = { ...selTrans };
    const isSel = Boolean(next[itemId] !== undefined);

    if (isSel) {
      delete next[itemId];
      // Se for conjunto, remove componentes juntos para facilitar
      catOrig.itens.filter((x) => x.conjuntoId === itemId).forEach((c) => delete next[c.id]);
    } else {
      next[itemId] = grupoFallback;
      const item = catOrig.itens.find((x) => x.id === itemId);
      if (item?.ehConjunto) {
        catOrig.itens.filter((x) => x.conjuntoId === itemId).forEach((c) => {
          next[c.id] = grupoFallback;
        });
      }
      if (item?.conjuntoId && next[item.conjuntoId] === undefined) {
        next[item.conjuntoId] = grupoFallback;
        catOrig.itens
          .filter((x) => x.conjuntoId === item.conjuntoId)
          .forEach((c) => {
            next[c.id] = grupoFallback;
          });
      }
    }
    setSelTrans(next);
  };

  const executarTransferencia = async () => {
    if (!origId || !destId) return;
    const entries = Object.entries(selTrans).map(([id, grupoDestino]) => ({ id, grupoDestino }));
    if (!entries.length) {
      setError('Selecione ao menos um material para transferir.');
      return;
    }
    if (entries.some((e) => !e.grupoDestino)) {
      setError('O destino precisa possuir ao menos um compartimento cadastrado.');
      return;
    }
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await executarTransferenciaDefinitivaAdmin({
        origem: origId,
        destino: destId,
        itensSelecionados: entries,
        chave: gerarChaveEnvio(),
      });
      setFeedback(
        `Transferência definitiva concluída: ${res.quantidade} materiais e ${res.pendencias} pendência(s) movidas.`
      );
      const [co, cd] = await Promise.all([
        carregarCatalogoUnidadeAdmin(origId),
        carregarCatalogoUnidadeAdmin(destId),
      ]);
      setCatOrig(co);
      setCatDest(cd);
      setSelTrans({});
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const unidadesMat = useMemo(
    () => unidades.filter((u) => u.materiais && !u.oculto),
    [unidades]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSec('unidades')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sec === 'unidades'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <QrCode className="w-4 h-4" />
          Unidades & QR
        </button>
        <button
          type="button"
          onClick={() => setSec('manutencao')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sec === 'manutencao'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Wrench className="w-4 h-4" />
          Manutenção & Hodômetro
        </button>
        <button
          type="button"
          onClick={() => setSec('efetivo')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sec === 'efetivo'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Users className="w-4 h-4" />
          Efetivo, Antiguidade e Alas
        </button>
        <button
          type="button"
          onClick={() => setSec('transferencias')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sec === 'transferencias'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          Transferências Definitivas
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#1b5e3d]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Carregando estrutura...
        </div>
      ) : sec === 'unidades' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setUniModal({ nome: '', categoria: 'OPERACIONAL' })}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
            >
              <Plus className="w-4 h-4" />
              Nova Unidade
            </button>
          </div>
          {unidades
            .filter((u) => !u.oculto)
            .map((u, idx, arr) => (
              <div
                key={u.id}
                className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda]">
                      #{u.ordem} • {u.id}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#f4f7f5] text-[#556b65]">
                      {u.categoria}
                    </span>
                    {!u.ativo && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        DESATIVADA
                      </span>
                    )}
                    {!u.disponivel && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#9e5a08]">
                        INDISPONÍVEL {u.motivo ? `— ${u.motivo}` : ''}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base text-[#14221f]">{u.nome}</h3>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={busy || idx === 0}
                    onClick={() => moverUnidade(u.id, -1)}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] disabled:opacity-40"
                    title="Subir na ordenação"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === arr.length - 1}
                    onClick={() => moverUnidade(u.id, 1)}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] disabled:opacity-40"
                    title="Descer na ordenação"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setUniModal({ id: u.id, nome: u.nome, categoria: u.categoria })}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-medium"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSitModal({
                        id: u.id,
                        nome: u.nome,
                        disponivel: u.disponivel,
                        motivo: '',
                      })
                    }
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-medium"
                  >
                    {u.disponivel ? 'Indisponibilizar' : 'Liberar Operação'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleAtivoUnidade(u.id, u.ativo)}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-medium text-[#556b65]"
                  >
                    <Power className="w-3.5 h-3.5" />
                    {u.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copiarQrLink(u.id, 'materiais')}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] px-3 text-xs font-semibold text-[#1b3d37]"
                  >
                    {copiedId === `materiais-${u.id}` ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    QR Materiais
                  </button>
                </div>
              </div>
            ))}
        </div>
      ) : sec === 'manutencao' ? (
        <div className="space-y-4">
          <div className="bg-white border border-[#d4deda] rounded-xl p-4">
            <h3 className="font-bold text-base text-[#14221f] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#27564d]" />
              Manutenção Preventiva e Controle de Hodômetro
            </h3>
            <p className="text-xs text-[#556b65] mt-1">
              Registre a última troca de óleo, fluido de arrefecimento e bateria de cada viatura, definindo o limite de km ou dias e a antecedência para o alerta automático no painel administrativo.
            </p>
          </div>

          {manutLoading ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Carregando histórico de hodômetro e manutenção...
            </div>
          ) : (
            manutList.map((v) => {
              const draft = manutDrafts[v.unidade.id] || {
                hodometro: '',
                itens: {
                  OLEO: { ...v.itens.OLEO.config },
                  ARREFECIMENTO: { ...v.itens.ARREFECIMENTO.config },
                  BATERIA: { ...v.itens.BATERIA.config },
                },
              };
              const updateItemField = (
                key: ManutencaoItemKey,
                field: keyof ManutencaoItemConfig,
                val: string
              ) => {
                setManutDrafts((prev) => {
                  const current = prev[v.unidade.id] || draft;
                  const itemCfg = { ...current.itens[key] };
                  if (field === 'ultima_data' || field === 'observacao') {
                    itemCfg[field] = val;
                  } else {
                    itemCfg[field] = val.trim() === '' ? null : Number(val);
                  }
                  return {
                    ...prev,
                    [v.unidade.id]: {
                      ...current,
                      itens: { ...current.itens, [key]: itemCfg },
                    },
                  };
                });
              };

              return (
                <div
                  key={v.unidade.id}
                  className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#d4deda] pb-3">
                    <div>
                      <h4 className="font-bold text-base text-[#14221f]">{v.unidade.nome}</h4>
                      <p className="text-xs text-[#556b65]">
                        {v.ultimoHodometro !== null
                          ? `Último km registrado: ${v.ultimoHodometro.toLocaleString('pt-BR')} km (${v.ultimoHodometroPor || 'Sistema'} em ${fmtDataHora(v.ultimoHodometroEm)})`
                          : 'Ainda sem registro de hodômetro'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-[#556b65] flex items-center gap-1">
                        <Gauge className="w-4 h-4 text-[#27564d]" />
                        Hodômetro atual (km):
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={9999999}
                        value={draft.hodometro}
                        onChange={(e) =>
                          setManutDrafts((prev) => ({
                            ...prev,
                            [v.unidade.id]: { ...draft, hodometro: e.target.value },
                          }))
                        }
                        placeholder="km"
                        className="w-32 min-h-[38px] rounded-lg border border-[#d4deda] px-2.5 text-sm font-mono-num"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    {MANUT_KEYS.map((k) => {
                      const info = v.itens[k];
                      const cfg = draft.itens[k] || {};
                      const meta = MANUTENCAO_ITENS_META[k];
                      const badgeStyle =
                        info.status === 'VENCIDO'
                          ? 'bg-red-50 text-[#a62626] border-red-200'
                          : info.status === 'PROXIMO'
                            ? 'bg-amber-50 text-[#9e5a08] border-amber-300'
                            : info.status === 'OK'
                              ? 'bg-emerald-50 text-[#1c7c4d] border-emerald-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200';
                      const badgeLabel =
                        info.status === 'VENCIDO'
                          ? 'VENCIDO'
                          : info.status === 'PROXIMO'
                            ? 'PRÓXIMO'
                            : info.status === 'OK'
                              ? 'EM DIA'
                              : 'NÃO CONFIGURADO';

                      return (
                        <div
                          key={k}
                          className="border border-[#d4deda] rounded-xl p-3 bg-[#f4f7f5]/50 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-[#14221f]">{info.titulo}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badgeStyle}`}>
                              {badgeLabel}
                            </span>
                          </div>
                          {info.motivo && (
                            <p className="text-[11px] text-[#556b65] leading-snug">{info.motivo}</p>
                          )}

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Última troca (data)
                              </label>
                              <input
                                type="date"
                                value={cfg.ultima_data || ''}
                                onChange={(e) => updateItemField(k, 'ultima_data', e.target.value)}
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Km na troca
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={9999999}
                                value={cfg.ultimo_km ?? ''}
                                onChange={(e) => updateItemField(k, 'ultimo_km', e.target.value)}
                                placeholder="Ex: 52000"
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Trocar a cada (km)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={9999999}
                                value={cfg.limite_km ?? ''}
                                onChange={(e) => updateItemField(k, 'limite_km', e.target.value)}
                                placeholder={meta.limiteKmPadrao ? `Padrão ${meta.limiteKmPadrao}` : 'Opcional'}
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Trocar a cada (dias)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={99999}
                                value={cfg.limite_dias ?? ''}
                                onChange={(e) => updateItemField(k, 'limite_dias', e.target.value)}
                                placeholder={`Padrão ${meta.limiteDiasPadrao}`}
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Avisar antes (km)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={999999}
                                value={cfg.aviso_antes_km ?? ''}
                                onChange={(e) => updateItemField(k, 'aviso_antes_km', e.target.value)}
                                placeholder={meta.avisoKmPadrao ? `Padrão ${meta.avisoKmPadrao}` : '0'}
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase text-[#556b65] mb-0.5">
                                Avisar antes (dias)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={9999}
                                value={cfg.aviso_antes_dias ?? ''}
                                onChange={(e) => updateItemField(k, 'aviso_antes_dias', e.target.value)}
                                placeholder={`Padrão ${meta.avisoDiasPadrao}`}
                                className="w-full min-h-[36px] rounded border border-[#d4deda] bg-white px-2 text-xs font-mono-num"
                              />
                            </div>
                          </div>

                          <div>
                            <input
                              type="text"
                              maxLength={300}
                              value={cfg.observacao || ''}
                              onChange={(e) => updateItemField(k, 'observacao', e.target.value)}
                              placeholder="Observação (ex: óleo 15W40, filtro...)"
                              className="w-full min-h-[34px] rounded border border-[#d4deda] bg-white px-2 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingManutId === v.unidade.id}
                      onClick={() => salvarManutencaoViatura(v.unidade.id, v.unidade.nome)}
                      className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 disabled:opacity-50"
                    >
                      {savingManutId === v.unidade.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      Salvar Manutenção — {v.unidade.nome}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : sec === 'efetivo' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white border border-[#d4deda] rounded-xl p-4 space-y-4">
            <h3 className="font-bold text-base text-[#14221f]">
              Militares e Ordem de Antiguidade ({militares.filter((m) => m.ativo !== 'OCULTO').length})
            </h3>
            <form onSubmit={criarMilitar} className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={novoMilNome}
                onChange={(e) => setNovoMilNome(e.target.value)}
                placeholder="Posto/Grad e Nome de Guerra"
                maxLength={120}
                className="flex-1 min-w-[200px] min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
              />
              <input
                type="number"
                min={1}
                value={novoMilPos}
                onChange={(e) => setNovoMilPos(e.target.value)}
                placeholder="Posição (opcional)"
                className="w-36 min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
              >
                Adicionar Militar
              </button>
            </form>

            <div className="divide-y divide-[#d4deda] border border-[#d4deda] rounded-lg max-h-[540px] overflow-y-auto">
              {militares
                .filter((m) => m.ativo !== 'OCULTO')
                .map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda]">
                        #{m.posicao}
                      </span>
                      <span className={`font-medium truncate ${m.ativo === 'NAO' ? 'line-through text-[#556b65]' : 'text-[#14221f]'}`}>
                        {m.nome}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={militares.length}
                        value={posEditMap[m.id] ?? ''}
                        onChange={(e) => setPosEditMap({ ...posEditMap, [m.id]: e.target.value })}
                        className="w-16 min-h-[34px] rounded border border-[#d4deda] px-2 text-xs font-mono-num"
                        aria-label={`Posição de ${m.nome}`}
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => moverAntiguidade(m.id)}
                        className="min-h-[34px] rounded border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] px-2.5 text-xs font-semibold"
                      >
                        Mover
                      </button>
                      <button
                        type="button"
                        onClick={() => setPessoaEditModal({ tipo: 'MILITARES', id: m.id, nome: m.nome })}
                        className="min-h-[34px] rounded border border-[#d4deda] px-2.5 text-xs"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          alterarStatusPessoaAdmin('MILITARES', m.id, m.ativo === 'SIM' ? 'NAO' : 'SIM').then(
                            () => {
                              carregarTudo();
                              onRefreshGlobal();
                            }
                          )
                        }
                        className="min-h-[34px] rounded border border-[#d4deda] px-2.5 text-xs text-[#556b65]"
                      >
                        {m.ativo === 'SIM' ? 'Desativar' : 'Reativar'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-4">
            <h3 className="font-bold text-base text-[#14221f]">Alas de Serviço</h3>
            <form onSubmit={criarAla} className="flex gap-2">
              <input
                type="text"
                required
                value={novaAlaNome}
                onChange={(e) => setNovaAlaNome(e.target.value)}
                placeholder="Nome da ala (ex: 1ª ALA)"
                maxLength={120}
                className="flex-1 min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-3.5 text-xs font-semibold"
              >
                Criar
              </button>
            </form>
            <div className="divide-y divide-[#d4deda] border border-[#d4deda] rounded-lg">
              {alas
                .filter((a) => a.ativo !== 'OCULTO')
                .map((a) => (
                  <div key={a.id} className="p-2.5 flex items-center justify-between gap-2 text-sm">
                    <span className={a.ativo === 'NAO' ? 'line-through text-[#556b65]' : 'font-medium'}>
                      {a.nome}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPessoaEditModal({ tipo: 'ALAS', id: a.id, nome: a.nome })}
                        className="min-h-[32px] rounded border border-[#d4deda] px-2.5 text-xs"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          alterarStatusPessoaAdmin('ALAS', a.id, a.ativo === 'SIM' ? 'NAO' : 'SIM').then(() => {
                            carregarTudo();
                            onRefreshGlobal();
                          })
                        }
                        className="min-h-[32px] rounded border border-[#d4deda] px-2.5 text-xs text-[#556b65]"
                      >
                        {a.ativo === 'SIM' ? 'Desativar' : 'Reativar'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-base text-[#14221f]">
              Transferência Definitiva de Carga entre Mapas
            </h3>
            <p className="text-xs text-[#556b65]">
              Move permanentemente materiais (e eventuais pendências abertas vinculadas) do mapa oficial de origem para o destino.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Unidade de Origem</label>
              <select
                value={origId}
                onChange={(e) => setOrigId(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
              >
                <option value="">-- Selecione a origem --</option>
                {unidadesMat.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Unidade de Destino</label>
              <select
                value={destId}
                onChange={(e) => setDestId(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
              >
                <option value="">-- Selecione o destino --</option>
                {unidadesMat
                  .filter((u) => u.id !== origId)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {catOrig && catDest && (
            <div className="space-y-3">
              <div className="max-h-96 overflow-y-auto border border-[#d4deda] rounded-lg divide-y divide-[#d4deda]">
                {catOrig.itens
                  .filter((it) => itemAtivo(it) && !it.oculto)
                  .map((it) => {
                    const selected = selTrans[it.id] !== undefined;
                    return (
                      <div
                        key={it.id}
                        className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                      >
                        <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleItemTrans(it.id)}
                          />
                          <span className="truncate">
                            {tituloExibicao(it)}{' '}
                            <span className="text-xs text-[#556b65]">({it.grupo})</span>
                            {it.ehConjunto ? ' [CONJUNTO]' : ''}
                          </span>
                        </label>
                        {selected && (
                          <select
                            value={selTrans[it.id] || ''}
                            onChange={(e) => setSelTrans({ ...selTrans, [it.id]: e.target.value })}
                            className="min-h-[36px] rounded-lg border border-[#d4deda] px-2.5 text-xs bg-[#f4f7f5]"
                          >
                            {catDest.grupos.map((g) => (
                              <option key={g} value={g}>
                                Destino: {g}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#556b65] font-mono-num">
                  {Object.keys(selTrans).length} material(is) selecionado(s)
                </span>
                <button
                  type="button"
                  disabled={busy || Object.keys(selTrans).length === 0}
                  onClick={executarTransferencia}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-5 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRightLeft className="w-4 h-4" />}
                  Confirmar Transferência Definitiva
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(uniModal)}
        title={uniModal?.id ? `Editar Unidade (${uniModal.id})` : 'Cadastrar Nova Unidade'}
        onClose={() => setUniModal(null)}
        maxWidthClass="max-w-md"
      >
        {uniModal && (
          <form onSubmit={salvarUnidade} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Nome da unidade</label>
              <input
                type="text"
                required
                maxLength={100}
                value={uniModal.nome}
                onChange={(e) => setUniModal({ ...uniModal, nome: e.target.value })}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Classificação</label>
              <select
                value={uniModal.categoria}
                disabled={Boolean(uniModal.id)}
                onChange={(e) => setUniModal({ ...uniModal, categoria: e.target.value as UnidadeCategoria })}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white disabled:bg-[#f4f7f5]"
              >
                <option value="OPERACIONAL">Viatura Operacional (Materiais + Checklist Veicular)</option>
                <option value="ADMINISTRATIVA">Viatura Administrativa (Materiais + Checklist Veicular)</option>
                <option value="NAO_VEICULAR">Setor / Seção Não Veicular (Somente Materiais)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUniModal(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
              >
                Salvar Unidade
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(sitModal)}
        title={`Disponibilidade — ${sitModal?.nome || ''}`}
        onClose={() => setSitModal(null)}
        maxWidthClass="max-w-md"
      >
        {sitModal && (
          <form onSubmit={confirmarSituacao} className="space-y-3">
            <p className="text-sm text-[#14221f]">
              {sitModal.disponivel
                ? 'Marcar unidade como INDISPONÍVEL impedirá novos recebimentos até sua liberação.'
                : 'Liberar esta unidade para recebimentos normais em serviço (EM OPERAÇÃO).'}
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Motivo {sitModal.disponivel ? '(obrigatório)' : '(opcional)'}
              </label>
              <input
                type="text"
                required={sitModal.disponivel}
                maxLength={220}
                value={sitModal.motivo}
                onChange={(e) => setSitModal({ ...sitModal, motivo: e.target.value })}
                placeholder="Ex: Baixada para manutenção mecânica"
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSitModal(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
              >
                Confirmar Alteração
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(pessoaEditModal)}
        title="Corrigir Nome"
        onClose={() => setPessoaEditModal(null)}
        maxWidthClass="max-w-md"
      >
        {pessoaEditModal && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await editarPessoaAdmin(pessoaEditModal.tipo, pessoaEditModal.id, pessoaEditModal.nome);
                setPessoaEditModal(null);
                setFeedback('Nome atualizado.');
                await carregarTudo();
                await onRefreshGlobal();
              } catch (err) {
                setError(traduzirErroAmigavel(err));
              } finally {
                setBusy(false);
              }
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              maxLength={120}
              value={pessoaEditModal.nome}
              onChange={(e) => setPessoaEditModal({ ...pessoaEditModal, nome: e.target.value })}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPessoaEditModal(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
              >
                Salvar
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
