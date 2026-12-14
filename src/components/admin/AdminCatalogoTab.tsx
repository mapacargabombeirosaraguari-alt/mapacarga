import {
  AlertCircle,
  ArrowRightLeft,
  Camera,
  CheckCircle2,
  Edit3,
  Eraser,
  EyeOff,
  FolderPlus,
  Layers,
  Loader2,
  MessageSquarePlus,
  Plus,
  Power,
  Search,
  Truck,
  Upload,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  comprimirFotoParaDataUrl,
  itemAtivo,
  nomeItemViaturaLimpo,
  normalizarBusca,
  observacaoParaExibir,
  tituloExibicao,
  traduzirErroAmigavel,
} from '../../lib/formatters';
import {
  abrirFotoAdmin,
  alterarStatusMaterialCatalogoAdmin,
  carregarCatalogoUnidadeAdmin,
  carregarChecklistViaturaAdmin,
  carregarFotosMaterialAdmin,
  converterObservacaoEmAlteracaoMaterialAdmin,
  converterObservacaoEmOcorrenciaViaturaAdmin,
  criarCompartimentoCatalogoAdmin,
  ocultarMaterialCatalogoAdmin,
  salvarComposicaoConjuntoAdmin,
  salvarFotoOficialAdmin,
  salvarMaterialCatalogoAdmin,
  salvarObservacaoViaturaAdmin,
  type CatalogoUnidadeData,
  type ChecklistViaturaAdminData,
} from '../../services/adminService';
import { ObservacaoTexto } from '../ObservacaoTexto';
import type { MaterialItem, UnidadeRecord, ViaturaCheckItem } from '../../types/domain';
import { Modal } from '../Modal';
import { RealocarMaterialModal, type RealocarMaterialTarget } from './RealocarMaterialModal';

interface AdminCatalogoTabProps {
  unidades: UnidadeRecord[];
  onRefreshPainel?: () => Promise<void>;
}

export function AdminCatalogoTab({ unidades, onRefreshPainel }: AdminCatalogoTabProps) {
  const [subTab, setSubTab] = useState<'materiais' | 'viaturas'>('materiais');

  const unidadesMat = useMemo(
    () => unidades.filter((u) => u.materiais && !u.oculto),
    [unidades]
  );
  const unidadesVtr = useMemo(
    () => unidades.filter((u) => u.viatura && !u.oculto),
    [unidades]
  );

  const [unidadeId, setUnidadeId] = useState('');
  const [catalogo, setCatalogo] = useState<CatalogoUnidadeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<'ativos' | 'inativos' | 'ocultos' | 'revisar'>('ativos');

  // Novo compartimento
  const [novoComp, setNovoComp] = useState('');

  // Modal de edição/criação
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<MaterialItem | null>(null);
  const [formNome, setFormNome] = useState('');
  const [formGrupo, setFormGrupo] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formMarca, setFormMarca] = useState('');
  const [formModelo, setFormModelo] = useState('');
  const [formTamanho, setFormTamanho] = useState('');
  const [formPatrimonio, setFormPatrimonio] = useState('');
  const [formObsOficial, setFormObsOficial] = useState('');
  const [formCondicao, setFormCondicao] = useState<'SEM_REGISTRO' | 'CONFORME' | 'COM_ALTERACAO'>('SEM_REGISTRO');
  const [formConsumo, setFormConsumo] = useState(false);
  const [formEhConjunto, setFormEhConjunto] = useState(false);
  const [formConjuntoId, setFormConjuntoId] = useState('');
  const [formRevisado, setFormRevisado] = useState(true);

  // Sub-aba Checklist de Viaturas (Observações Oficiais)
  const [vtrUnidadeId, setVtrUnidadeId] = useState('');
  const [vtrChecklist, setVtrChecklist] = useState<ChecklistViaturaAdminData | null>(null);
  const [loadingVtr, setLoadingVtr] = useState(false);
  const [vtrEditItem, setVtrEditItem] = useState<ViaturaCheckItem | null>(null);
  const [vtrObsDraft, setVtrObsDraft] = useState('');

  // Modal composição de conjunto
  const [conjModalItem, setConjModalItem] = useState<MaterialItem | null>(null);
  const [conjSelected, setConjSelected] = useState<Set<string>>(new Set());

  // Modal fotos do material
  const [fotoModalItem, setFotoModalItem] = useState<MaterialItem | null>(null);
  const [fotosInfo, setFotosInfo] = useState<Awaited<ReturnType<typeof carregarFotosMaterialAdmin>> | null>(null);
  const [loadingFotos, setLoadingFotos] = useState(false);

  // Modal de realocação unificada (1 passo)
  const [realocarTarget, setRealocarTarget] = useState<RealocarMaterialTarget | null>(null);

  // Modal de conversão de observação oficial -> alteração pendente
  const [convModal, setConvModal] = useState<{
    modalidade: 'MATERIAL' | 'VIATURA';
    unidade: string;
    versaoId: string;
    itemId: string;
    itemNome: string;
  } | null>(null);
  const [convTexto, setConvTexto] = useState('');
  const [convTipo, setConvTipo] = useState<'CONDICAO' | 'QUANTIDADE'>('CONDICAO');

  const carregar = useCallback(async (uid: string) => {
    if (!uid) {
      setCatalogo(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await carregarCatalogoUnidadeAdmin(uid);
      setCatalogo(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const carregarViatura = useCallback(async (uid: string) => {
    if (!uid) {
      setVtrChecklist(null);
      return;
    }
    setLoadingVtr(true);
    setError('');
    try {
      const res = await carregarChecklistViaturaAdmin(uid);
      setVtrChecklist(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoadingVtr(false);
    }
  }, []);

  useEffect(() => {
    if (unidadeId) {
      carregar(unidadeId);
    }
  }, [unidadeId, carregar]);

  useEffect(() => {
    if (vtrUnidadeId) {
      carregarViatura(vtrUnidadeId);
    }
  }, [vtrUnidadeId, carregarViatura]);

  const itensFiltrados = useMemo(() => {
    if (!catalogo) return [];
    const termo = normalizarBusca(busca);
    return catalogo.itens.filter((it) => {
      if (filtro === 'ativos' && (!it.ativoBool || it.oculto)) return false;
      if (filtro === 'inativos' && (it.ativoBool || it.oculto)) return false;
      if (filtro === 'ocultos' && !it.oculto) return false;
      if (filtro === 'revisar' && (!it.ativoBool || it.oculto || it.revisao !== 'REVISAR')) return false;
      if (!termo) return true;
      return (
        normalizarBusca(tituloExibicao(it)).includes(termo) ||
        normalizarBusca(it.grupo).includes(termo) ||
        normalizarBusca(it.id).includes(termo) ||
        normalizarBusca(it.patrimonio || '').includes(termo)
      );
    });
  }, [catalogo, filtro, busca]);

  const abrirNovo = () => {
    if (!catalogo) return;
    setEditItem(null);
    setFormNome('');
    setFormGrupo(catalogo.grupos[0] || '');
    setFormQty('1');
    setFormMarca('');
    setFormModelo('');
    setFormTamanho('');
    setFormPatrimonio('');
    setFormObsOficial('');
    setFormCondicao('SEM_REGISTRO');
    setFormConsumo(false);
    setFormEhConjunto(false);
    setFormConjuntoId('');
    setFormRevisado(true);
    setEditModalOpen(true);
  };

  const abrirEdicao = (it: MaterialItem) => {
    setEditItem(it);
    setFormNome(it.nome);
    setFormGrupo(it.grupo);
    setFormQty(it.quantidade !== null && it.quantidade !== undefined ? String(it.quantidade) : '');
    setFormMarca(it.marca || '');
    setFormModelo(it.modelo || '');
    setFormTamanho(it.tamanho || '');
    setFormPatrimonio(it.patrimonio || '');
    setFormObsOficial(it.observacaoOficial || '');
    setFormCondicao(
      it.condicao === 'CONFORME' || it.condicao === 'COM_ALTERACAO' ? it.condicao : 'SEM_REGISTRO'
    );
    setFormConsumo(it.tipoControle === 'CONSUMO');
    setFormEhConjunto(it.ehConjunto === true);
    setFormConjuntoId(it.conjuntoId || '');
    setFormRevisado(true);
    setEditModalOpen(true);
  };

  const salvarMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogo) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await salvarMaterialCatalogoAdmin({
        unidade: catalogo.unidade,
        versaoId: catalogo.versao.id,
        id: editItem?.id,
        nome: formNome,
        grupo: formGrupo,
        quantidade: formConsumo ? null : formQty === '' ? null : Number(formQty),
        marca: formMarca,
        modelo: formModelo,
        tamanho: formTamanho,
        patrimonio: formPatrimonio,
        observacaoOficial: formObsOficial,
        condicao: formCondicao,
        consumo: formConsumo,
        ehConjunto: formEhConjunto,
        conjuntoId: formEhConjunto ? '' : formConjuntoId,
        revisado: formRevisado,
      });
      setEditModalOpen(false);
      setFeedback(`Material salvo na versão #${res.numero}.`);
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const salvarObservacaoViatura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vtrChecklist || !vtrEditItem) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await salvarObservacaoViaturaAdmin({
        unidade: vtrChecklist.unidade,
        versaoId: vtrChecklist.versao.id,
        itemId: vtrEditItem.id,
        observacaoOficial: vtrObsDraft,
      });
      setVtrEditItem(null);
      setFeedback(`Checklist da viatura atualizado para a versão #${res.numero}.`);
      await carregarViatura(vtrChecklist.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const criarCompartimento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogo || !novoComp.trim()) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await criarCompartimentoCatalogoAdmin({
        unidade: catalogo.unidade,
        versaoId: catalogo.versao.id,
        nome: novoComp.trim(),
      });
      setNovoComp('');
      setFeedback('Compartimento adicionado à unidade.');
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (it: MaterialItem & { ativoBool: boolean }) => {
    if (!catalogo) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await alterarStatusMaterialCatalogoAdmin({
        unidade: catalogo.unidade,
        versaoId: catalogo.versao.id,
        id: it.id,
        ativar: !it.ativoBool,
      });
      setFeedback(
        `${it.ativoBool ? 'Material desativado' : 'Material reativado'} (versão #${res.numero}).`
      );
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const ocultarDefinitivo = async (it: MaterialItem) => {
    if (!catalogo) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await ocultarMaterialCatalogoAdmin({
        unidade: catalogo.unidade,
        versaoId: catalogo.versao.id,
        id: it.id,
      });
      setFeedback(`Material ocultado definitivamente (versão #${res.numero}).`);
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const abrirComposicao = (conj: MaterialItem) => {
    if (!catalogo) return;
    const atuais = catalogo.itens.filter((x) => x.conjuntoId === conj.id).map((x) => x.id);
    setConjSelected(new Set(atuais));
    setConjModalItem(conj);
  };

  const salvarComposicao = async () => {
    if (!catalogo || !conjModalItem) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await salvarComposicaoConjuntoAdmin({
        unidade: catalogo.unidade,
        versaoId: catalogo.versao.id,
        id: conjModalItem.id,
        componentes: [...conjSelected],
      });
      setConjModalItem(null);
      setFeedback(`Composição do conjunto salva na versão #${res.numero}.`);
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const abrirGerenciadorFotos = async (it: MaterialItem) => {
    if (!catalogo) return;
    setFotoModalItem(it);
    setFotosInfo(null);
    setLoadingFotos(true);
    setError('');
    try {
      const info = await carregarFotosMaterialAdmin(catalogo.unidade, it.id);
      setFotosInfo(info);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoadingFotos(false);
    }
  };

  const uploadFotoOficial = async (file: File) => {
    if (!catalogo || !fotoModalItem || !fotosInfo) return;
    setBusy(true);
    setError('');
    try {
      const { dataUrl } = await comprimirFotoParaDataUrl(file);
      const res = await salvarFotoOficialAdmin({
        unidade: catalogo.unidade,
        versaoId: fotosInfo.versaoId,
        itemId: fotoModalItem.id,
        dataUrl,
      });
      setFeedback(`Foto oficial atualizada na versão #${res.numero}.`);
      const info = await carregarFotosMaterialAdmin(catalogo.unidade, fotoModalItem.id);
      setFotosInfo(info);
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const promoverEvidenciaParaOficial = async (anexoId: string) => {
    if (!catalogo || !fotoModalItem || !fotosInfo) return;
    setBusy(true);
    setError('');
    try {
      const dataUrl = await abrirFotoAdmin('evidencia', anexoId);
      const res = await salvarFotoOficialAdmin({
        unidade: catalogo.unidade,
        versaoId: fotosInfo.versaoId,
        itemId: fotoModalItem.id,
        dataUrl,
        origemAnexoId: anexoId,
      });
      setFeedback(`Evidência promovida a foto oficial (versão #${res.numero}).`);
      const info = await carregarFotosMaterialAdmin(catalogo.unidade, fotoModalItem.id);
      setFotosInfo(info);
      await carregar(catalogo.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmarConversaoObservacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convModal) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      if (convModal.modalidade === 'MATERIAL') {
        const res = await converterObservacaoEmAlteracaoMaterialAdmin({
          unidade: convModal.unidade,
          versaoId: convModal.versaoId,
          itemId: convModal.itemId,
          tipo: convTipo,
          descricao: convTexto,
        });
        setFeedback(
          `Observação de "${convModal.itemNome}" convertida em alteração pendente (versão #${res.numero}).`
        );
        setConvModal(null);
        await carregar(convModal.unidade);
      } else {
        const res = await converterObservacaoEmOcorrenciaViaturaAdmin({
          unidade: convModal.unidade,
          versaoId: convModal.versaoId,
          itemId: convModal.itemId,
          descricao: convTexto,
        });
        setFeedback(
          `Observação de "${convModal.itemNome}" convertida em ocorrência aberta da viatura (versão #${res.numero}).`
        );
        setConvModal(null);
        await carregarViatura(convModal.unidade);
      }
      if (onRefreshPainel) await onRefreshPainel();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const conjuntosMesmoGrupo = useMemo(() => {
    if (!catalogo) return [];
    return catalogo.itens.filter(
      (x) =>
        x.ehConjunto === true &&
        x.ativoBool &&
        !x.oculto &&
        x.grupo === formGrupo &&
        x.id !== editItem?.id
    );
  }, [catalogo, formGrupo, editItem]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setError('');
            setFeedback('');
            setSubTab('materiais');
          }}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-xs font-semibold border transition-colors ${
            subTab === 'materiais'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Layers className="w-4 h-4" />
          Materiais, Conjuntos & Obs. Oficiais
        </button>
        <button
          type="button"
          onClick={() => {
            setError('');
            setFeedback('');
            setSubTab('viaturas');
          }}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-xs font-semibold border transition-colors ${
            subTab === 'viaturas'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Truck className="w-4 h-4" />
          Checklist de Viaturas (Obs. Oficiais)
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

      {subTab === 'viaturas' ? (
        <div className="space-y-4">
          <div className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 justify-between">
              <div className="flex-1 max-w-sm">
                <label className="block text-xs font-semibold text-[#14221f] mb-1">
                  Selecione a Viatura para Editar Observações Oficiais
                </label>
                <select
                  value={vtrUnidadeId}
                  onChange={(e) => setVtrUnidadeId(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f]"
                >
                  <option value="">-- Escolha uma viatura --</option>
                  {unidadesVtr.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome} ({u.id}) {!u.ativo ? '[INATIVA]' : ''}
                    </option>
                  ))}
                </select>
              </div>
              {vtrChecklist && (
                <span className="text-xs font-mono-num px-2.5 py-1.5 rounded-lg bg-[#f4f7f5] border border-[#d4deda] text-[#14221f]">
                  Checklist Versão #{vtrChecklist.versao.numero} • {vtrChecklist.itens.length} sistemas
                </span>
              )}
            </div>
            <p className="text-xs text-[#556b65]">
              Edite ou remova observações oficiais já publicadas no checklist da viatura (ex.: quando um problema for solucionado após aprovação anterior).
            </p>
          </div>

          {loadingVtr ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Carregando checklist oficial da viatura...
            </div>
          ) : !vtrChecklist ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
              Selecione uma viatura acima para editar ou limpar observações oficiais do checklist.
            </div>
          ) : (
            <div className="divide-y divide-[#d4deda] bg-white border border-[#d4deda] rounded-xl overflow-hidden">
              {vtrChecklist.itens.map((it) => {
                const aberta = vtrChecklist.abertasItemIds.includes(it.id);
                return (
                  <div
                    key={it.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#14221f]">
                          {nomeItemViaturaLimpo(it.nome)}
                        </span>
                        {aberta && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-red-50 text-[#a62626] border border-red-200">
                            OCORRÊNCIA ABERTA
                          </span>
                        )}
                      </div>
                      {it.observacaoOficial ? (
                        <p className="text-xs text-[#27564d] bg-[#f4f7f5] border border-[#d4deda] rounded px-2.5 py-1.5 whitespace-pre-line">
                          <strong>Obs. oficial vigente:</strong>{' '}
                          <ObservacaoTexto texto={it.observacaoOficial} />
                        </p>
                      ) : (
                        <p className="text-xs text-[#556b65]">Sem observação oficial publicada.</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {it.observacaoOficial?.trim() && !aberta && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setError('');
                            setFeedback('');
                            setConvTexto(it.observacaoOficial || '');
                            setConvModal({
                              modalidade: 'VIATURA',
                              unidade: vtrChecklist.unidade,
                              versaoId: vtrChecklist.versao.id,
                              itemId: it.id,
                              itemNome: nomeItemViaturaLimpo(it.nome),
                            });
                          }}
                          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 text-xs font-semibold text-[#9e5a08]"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          Converter em Alteração
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setVtrEditItem(it);
                          setVtrObsDraft(it.observacaoOficial || '');
                        }}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-semibold text-[#14221f]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Editar observação
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 justify-between">
              <div className="flex-1 max-w-sm">
                <label className="block text-xs font-semibold text-[#14221f] mb-1">
                  Selecione a Unidade de Materiais
                </label>
                <select
                  value={unidadeId}
                  onChange={(e) => setUnidadeId(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f]"
                >
                  <option value="">-- Escolha uma unidade --</option>
                  {unidadesMat.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome} ({u.id}) {!u.ativo ? '[INATIVA]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {catalogo && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono-num px-2.5 py-1.5 rounded-lg bg-[#f4f7f5] border border-[#d4deda] text-[#14221f]">
                    Versão #{catalogo.versao.numero} • {catalogo.itens.filter((i) => i.ativoBool).length} ativos
                  </span>
                  <button
                    type="button"
                    onClick={abrirNovo}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
                  >
                    <Plus className="w-4 h-4" />
                    Novo Material
                  </button>
                </div>
              )}
            </div>

            {catalogo && (
              <div className="pt-2 border-t border-[#d4deda] flex flex-col lg:flex-row gap-3 justify-between">
                <div className="flex flex-wrap gap-2 items-center flex-1">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-[#556b65] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Buscar por nome, compartimento, patrimônio ou ID..."
                      className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[#d4deda] text-sm"
                    />
                  </div>
                  <select
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value as typeof filtro)}
                    className="min-h-[40px] rounded-lg border border-[#d4deda] px-3 text-xs font-semibold bg-[#f4f7f5]"
                  >
                    <option value="ativos">Somente Ativos</option>
                    <option value="revisar">Marcados REVISAR</option>
                    <option value="inativos">Desativados</option>
                    <option value="ocultos">Ocultos Definitivos</option>
                  </select>
                </div>

                <form onSubmit={criarCompartimento} className="flex gap-2">
                  <input
                    type="text"
                    value={novoComp}
                    onChange={(e) => setNovoComp(e.target.value)}
                    placeholder="Novo compartimento..."
                    maxLength={110}
                    className="min-h-[40px] rounded-lg border border-[#d4deda] px-3 text-xs min-w-[180px]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !novoComp.trim()}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#1b3d37] text-xs font-semibold px-3 disabled:opacity-50"
                  >
                    <FolderPlus className="w-4 h-4" />
                    Criar Compartimento
                  </button>
                </form>
              </div>
            )}
          </div>

          {loading ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Carregando catálogo oficial...
            </div>
          ) : !catalogo ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
              Selecione uma unidade acima para gerenciar compartimentos, materiais, conjuntos, observações e fotos oficiais.
            </div>
          ) : itensFiltrados.length === 0 ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
              Nenhum material encontrado neste filtro.
            </div>
          ) : (
        <div className="space-y-2.5">
          {itensFiltrados.map((it) => {
            const pend = catalogo.pendentesIds.includes(it.id);
            const obs = observacaoParaExibir(it);
            return (
              <div
                key={it.id}
                className="bg-white border border-[#d4deda] rounded-xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-mono-num px-1.5 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#556b65]">
                      {it.id}
                    </span>
                    <span className="font-semibold px-2 py-0.5 rounded bg-[#f4f7f5] text-[#27564d]">
                      {it.grupo}
                    </span>
                    {it.ehConjunto && (
                      <span className="font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                        CONJUNTO
                      </span>
                    )}
                    {it.tipoControle === 'CONSUMO' && (
                      <span className="font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        CONSUMO
                      </span>
                    )}
                    {it.revisao === 'REVISAR' && (
                      <span className="font-semibold px-2 py-0.5 rounded bg-amber-50 text-[#9e5a08] border border-amber-200">
                        REVISAR
                      </span>
                    )}
                    {pend && (
                      <span className="font-semibold px-2 py-0.5 rounded bg-red-50 text-[#a62626] border border-red-200">
                        PENDÊNCIA ABERTA
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-sm text-[#14221f] break-words">
                    {tituloExibicao(it)}
                  </p>
                  {(it.patrimonio || obs || it.conjuntoId) && (
                    <p className="text-xs text-[#556b65] whitespace-pre-line">
                      {it.patrimonio ? `Patrimônio: ${it.patrimonio} • ` : ''}
                      {it.conjuntoId ? `Vinculado ao conjunto ${it.conjuntoId} • ` : ''}
                      {obs ? (
                        <>
                          Obs. oficial: <ObservacaoTexto texto={obs} />
                        </>
                      ) : (
                        ''
                      )}
                    </p>
                  )}
                </div>

                {!it.oculto && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {it.ativoBool && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setError('');
                          setFeedback('');
                          const unObj = unidades.find((u) => u.id === catalogo.unidade);
                          const conjPai = it.conjuntoId
                            ? catalogo.itens.find((c) => c.id === it.conjuntoId)
                            : undefined;
                          const compCount = it.ehConjunto
                            ? catalogo.itens.filter((c) => c.conjuntoId === it.id).length
                            : 0;
                          setRealocarTarget({
                            id: it.id,
                            nome: tituloExibicao(it),
                            unidade: catalogo.unidade,
                            unidadeNome: unObj?.nome || catalogo.unidade,
                            versaoId: catalogo.versao.id,
                            grupo: it.grupo,
                            conjuntoId: it.conjuntoId,
                            conjuntoNome: conjPai ? tituloExibicao(conjPai) : undefined,
                            ehConjunto: it.ehConjunto === true,
                            componentesVinculadosCount: compCount,
                            quantidadeOficial: it.quantidade ?? null,
                            observacaoOficialAtual: it.observacaoOficial || '',
                            temPendenciaAberta: pend,
                          });
                        }}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] px-2.5 text-xs font-semibold text-[#1b3d37]"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        Mover / Realocar
                      </button>
                    )}
                    {it.ativoBool && Boolean(obs) && !pend && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setError('');
                          setFeedback('');
                          setConvTexto(it.observacaoOficial || obs);
                          setConvTipo('CONDICAO');
                          setConvModal({
                            modalidade: 'MATERIAL',
                            unidade: catalogo.unidade,
                            versaoId: catalogo.versao.id,
                            itemId: it.id,
                            itemNome: tituloExibicao(it),
                          });
                        }}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 text-xs font-semibold text-[#9e5a08]"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        Converter em Alteração
                      </button>
                    )}
                    {it.ativoBool && (
                      <button
                        type="button"
                        disabled={busy || pend}
                        onClick={() => abrirEdicao(it)}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#14221f] disabled:opacity-40"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Editar
                      </button>
                    )}
                    {it.ativoBool && it.ehConjunto && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => abrirComposicao(it)}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#14221f]"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Composição
                      </button>
                    )}
                    {it.ativoBool && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => abrirGerenciadorFotos(it)}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#14221f]"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#27564d]" />
                        {it.fotoOficialId ? 'Foto Oficial ✓' : 'Foto'}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleStatus(it)}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#556b65]"
                    >
                      <Power className="w-3.5 h-3.5" />
                      {it.ativoBool ? 'Desativar' : 'Reativar'}
                    </button>
                    {!it.ativoBool && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => ocultarDefinitivo(it)}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white hover:bg-red-50 px-2.5 text-xs font-medium text-[#a62626]"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        Ocultar
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </>
      )}

      <Modal
        open={Boolean(vtrEditItem)}
        title={vtrEditItem ? `Editar Observação Oficial — ${nomeItemViaturaLimpo(vtrEditItem.nome)}` : ''}
        onClose={() => setVtrEditItem(null)}
      >
        {vtrEditItem && (
          <form onSubmit={salvarObservacaoViatura} className="space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-xs font-semibold text-[#14221f]">
                  Observação oficial exibida no checklist da viatura
                </label>
                {vtrObsDraft.trim() && (
                  <button
                    type="button"
                    onClick={() => setVtrObsDraft('')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1c7c4d] hover:underline"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Limpar obs. (Solucionado)
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={vtrObsDraft}
                onChange={(e) => setVtrObsDraft(e.target.value)}
                placeholder="Deixe em branco para remover a observação oficial quando o problema for solucionado..."
                className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setVtrEditItem(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold disabled:opacity-60"
              >
                {busy ? 'Salvando...' : 'Salvar Observação'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={editModalOpen}
        title={editItem ? `Editar Material (${editItem.id})` : 'Cadastrar Novo Material'}
        onClose={() => setEditModalOpen(false)}
      >
        <form onSubmit={salvarMaterial} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Nome do material</label>
            <input
              type="text"
              required
              maxLength={160}
              value={formNome}
              onChange={(e) => setFormNome(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Compartimento</label>
              <select
                required
                value={formGrupo}
                onChange={(e) => {
                  setFormGrupo(e.target.value);
                  setFormConjuntoId('');
                }}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
              >
                {catalogo?.grupos.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Quantidade oficial</label>
              <input
                type="number"
                min={0}
                max={99999}
                disabled={formConsumo}
                value={formConsumo ? '' : formQty}
                onChange={(e) => setFormQty(e.target.value)}
                placeholder={formConsumo ? 'Material de consumo' : 'Ex: 2'}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num disabled:bg-[#f4f7f5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Marca</label>
              <input
                type="text"
                maxLength={100}
                value={formMarca}
                onChange={(e) => setFormMarca(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Modelo</label>
              <input
                type="text"
                maxLength={100}
                value={formModelo}
                onChange={(e) => setFormModelo(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Tamanho</label>
              <input
                type="text"
                maxLength={80}
                value={formTamanho}
                onChange={(e) => setFormTamanho(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Patrimônio</label>
              <input
                type="text"
                maxLength={100}
                value={formPatrimonio}
                onChange={(e) => setFormPatrimonio(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-2.5 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#14221f]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formConsumo}
                disabled={formEhConjunto}
                onChange={(e) => setFormConsumo(e.target.checked)}
              />
              Material de consumo (sem quantidade fixa)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formEhConjunto}
                disabled={formConsumo}
                onChange={(e) => {
                  setFormEhConjunto(e.target.checked);
                  if (e.target.checked) setFormConjuntoId('');
                }}
              />
              Este item é um Conjunto (bolsa/caixa com lacre)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formRevisado}
                onChange={(e) => setFormRevisado(e.target.checked)}
              />
              Marcar como revisado pela Administração
            </label>
          </div>

          {!formEhConjunto && conjuntosMesmoGrupo.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Pertence a algum conjunto neste compartimento?
              </label>
              <select
                value={formConjuntoId}
                onChange={(e) => setFormConjuntoId(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
              >
                <option value="">Item avulso (sem conjunto pai)</option>
                {conjuntosMesmoGrupo.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tituloExibicao(c)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-2 border-t border-[#d4deda] space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#14221f] mb-1">
                  Situação / Condição oficial no mapa
                </label>
                <select
                  value={formCondicao}
                  onChange={(e) =>
                    setFormCondicao(
                      e.target.value as 'SEM_REGISTRO' | 'CONFORME' | 'COM_ALTERACAO'
                    )
                  }
                  className="w-full min-h-[40px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
                >
                  <option value="SEM_REGISTRO">Sem registro</option>
                  <option value="CONFORME">Conforme / Normalizado</option>
                  <option value="COM_ALTERACAO">Com alteração registrada</option>
                </select>
              </div>
              <div className="flex justify-start sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFormObsOficial('');
                    setFormCondicao('CONFORME');
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[#1b5e3d] px-3 text-xs font-semibold"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Limpar obs. / Solucionado
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Observação oficial visível no mapa de recebimento
              </label>
              <textarea
                rows={3}
                maxLength={800}
                value={formObsOficial}
                onChange={(e) => setFormObsOficial(e.target.value)}
                placeholder="Ex.: observação aprovada em alteração anterior. Apague ou clique em Limpar quando solucionada..."
                className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
            >
              {busy ? 'Salvando...' : 'Salvar no Mapa Oficial'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(conjModalItem)}
        title={`Composição do Conjunto — ${conjModalItem?.nome || ''}`}
        onClose={() => setConjModalItem(null)}
      >
        {conjModalItem && catalogo && (
          <div className="space-y-4">
            <p className="text-xs text-[#556b65]">
              Selecione os materiais ativos do compartimento <strong>{conjModalItem.grupo}</strong> que
              compõem este conjunto:
            </p>
            <div className="max-h-72 overflow-y-auto border border-[#d4deda] rounded-lg divide-y divide-[#d4deda]">
              {catalogo.itens
                .filter(
                  (x) =>
                    x.id !== conjModalItem.id &&
                    itemAtivo(x) &&
                    !x.oculto &&
                    !x.ehConjunto &&
                    x.grupo === conjModalItem.grupo
                )
                .map((x) => {
                  const checked = conjSelected.has(x.id);
                  return (
                    <label
                      key={x.id}
                      className="flex items-center gap-3 p-2.5 text-sm cursor-pointer hover:bg-[#f4f7f5]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = new Set(conjSelected);
                          if (checked) next.delete(x.id);
                          else next.add(x.id);
                          setConjSelected(next);
                        }}
                      />
                      <span>{tituloExibicao(x)}</span>
                    </label>
                  );
                })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConjModalItem(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={salvarComposicao}
                className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
              >
                Salvar Composição
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(fotoModalItem)}
        title={`Foto Oficial — ${fotoModalItem?.nome || ''}`}
        onClose={() => setFotoModalItem(null)}
      >
        {loadingFotos ? (
          <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Carregando fotos...
          </div>
        ) : fotosInfo ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#14221f]">Foto Oficial Atual</p>
              {fotosInfo.oficial ? (
                <img
                  src={fotosInfo.oficial.dataUrl}
                  alt="Foto oficial"
                  className="w-full max-h-72 object-contain rounded-lg border border-[#d4deda] bg-[#f4f7f5]"
                />
              ) : (
                <p className="text-xs text-[#556b65] bg-[#f4f7f5] border border-[#d4deda] rounded-lg p-4">
                  Este material ainda não possui foto oficial cadastrada.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 min-h-[42px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 cursor-pointer">
                <Upload className="w-4 h-4" />
                {busy ? 'Enviando...' : 'Enviar Nova Foto Oficial (JPEG compactada)'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFotoOficial(f);
                  }}
                />
              </label>
            </div>

            {fotosInfo.anexos.length > 0 && (
              <div className="space-y-2 border-t border-[#d4deda] pt-3">
                <p className="text-xs font-semibold text-[#14221f]">
                  Evidências enviadas nos recebimentos ({fotosInfo.anexos.length})
                </p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {fotosInfo.anexos.map((an) => (
                    <div
                      key={an.id}
                      className="flex items-center justify-between gap-2 text-xs bg-[#f4f7f5] border border-[#d4deda] rounded-lg p-2"
                    >
                      <span className="truncate font-mono-num">
                        {an.nome} {an.origem === 'LEGADO_NAO_MIGRADO' ? '(Legado Drive)' : ''}
                      </span>
                      {an.origem !== 'LEGADO_NAO_MIGRADO' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => promoverEvidenciaParaOficial(an.id)}
                          className="shrink-0 rounded bg-white border border-[#27564d] text-[#1b3d37] font-semibold px-2.5 py-1 hover:bg-[#e6efec]"
                        >
                          Usar como Oficial
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      <RealocarMaterialModal
        open={Boolean(realocarTarget)}
        onClose={() => setRealocarTarget(null)}
        unidades={unidades}
        item={realocarTarget}
        onSuccess={async (msg) => {
          setFeedback(msg);
          if (catalogo) await carregar(catalogo.unidade);
          if (onRefreshPainel) await onRefreshPainel();
        }}
      />

      <Modal
        open={Boolean(convModal)}
        title={`Converter Observação em Alteração — ${convModal?.itemNome || ''}`}
        onClose={() => setConvModal(null)}
        maxWidthClass="max-w-lg"
      >
        {convModal && (
          <form onSubmit={confirmarConversaoObservacao} className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-[#14221f] leading-relaxed">
              Esta ação <strong>limpa a observação oficial publicada</strong> no mapa e cria imediatamente uma{' '}
              <strong>pendência em aberto</strong>, aparecendo para conferência nas telas de recebimento e relatórios como
              qualquer alteração registrada em serviço.
            </div>

            {convModal.modalidade === 'MATERIAL' && (
              <div>
                <label className="block text-xs font-semibold text-[#14221f] mb-1">
                  Tipo de pendência a gerar
                </label>
                <select
                  value={convTipo}
                  onChange={(e) => setConvTipo(e.target.value as 'CONDICAO' | 'QUANTIDADE')}
                  className="w-full min-h-[40px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  <option value="CONDICAO">Condição / Avaria</option>
                  <option value="QUANTIDADE">Diferença de Quantidade</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Texto da alteração pendente (editável antes de converter)
              </label>
              <textarea
                required
                rows={4}
                maxLength={convModal.modalidade === 'VIATURA' ? 500 : 800}
                value={convTexto}
                onChange={(e) => setConvTexto(e.target.value)}
                className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConvModal(null)}
                className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy || !convTexto.trim()}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold disabled:opacity-60"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquarePlus className="w-4 h-4" />}
                Confirmar Conversão
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
