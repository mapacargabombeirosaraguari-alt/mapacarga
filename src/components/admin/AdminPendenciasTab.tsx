import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardList,
  Image as ImageIcon,
  Loader2,
  MessageSquareWarning,
  Truck,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { fmtDataHora, traduzirErroAmigavel } from '../../lib/formatters';
import {
  abrirFotoAdmin,
  aprovarAlteracaoMaterialAdmin,
  aprovarOcorrenciaViaturaAdmin,
  decidirGeralAdmin,
  rejeitarAlteracaoMaterialAdmin,
  rejeitarOcorrenciaViaturaAdmin,
  type PainelPendenciasAdmin,
  type PendenciaAbertaItemResumo,
} from '../../services/adminService';
import { Modal } from '../Modal';
import { RealocarMaterialModal, type RealocarMaterialTarget } from './RealocarMaterialModal';

interface AdminPendenciasTabProps {
  painel: PainelPendenciasAdmin;
  onRefresh: () => Promise<void>;
}

export function AdminPendenciasTab({ painel, onRefresh }: AdminPendenciasTabProps) {
  const [sub, setSub] = useState<'materiais' | 'viaturas' | 'gerais'>('materiais');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Drafts editáveis por pendência de material
  const [matDesc, setMatDesc] = useState<Record<string, string>>({});
  const [matQty, setMatQty] = useState<Record<string, string>>({});
  const [matGrupo, setMatGrupo] = useState<Record<string, string>>({});
  const [matLimparObs, setMatLimparObs] = useState<Record<string, boolean>>({});
  const [matDesativar, setMatDesativar] = useState<Record<string, boolean>>({});

  // Drafts editáveis por pendência de viatura
  const [vtrDesc, setVtrDesc] = useState<Record<string, string>>({});
  const [vtrEncerrar, setVtrEncerrar] = useState<Record<string, boolean>>({});

  // Drafts para gerais
  const [geralObs, setGeralObs] = useState<Record<string, string>>({});

  // Modal de rejeição / justificativa
  const [rejeitarModal, setRejeitarModal] = useState<{
    tipo: 'MATERIAL' | 'VIATURA' | 'GERAL_REJEITAR' | 'GERAL_ENCERRAR';
    id: string;
    titulo: string;
    atualizadoEm: string;
    textoInicial?: string;
  } | null>(null);
  const [justificativa, setJustificativa] = useState('');

  // Modal de foto
  const [fotoModal, setFotoModal] = useState<{ titulo: string; dataUrl: string } | null>(null);
  const [loadingFotoId, setLoadingFotoId] = useState<string | null>(null);

  // Modal de realocação unificada (1 passo)
  const [realocarCtx, setRealocarCtx] = useState<{
    item: RealocarMaterialTarget;
    pendencia: PendenciaAbertaItemResumo;
  } | null>(null);

  useEffect(() => {
    const md: Record<string, string> = {};
    const mq: Record<string, string> = {};
    const mg: Record<string, string> = {};
    const ml: Record<string, boolean> = {};
    const mdes: Record<string, boolean> = {};
    painel.pendentesMateriais.forEach((m) => {
      md[m.id] = m.descricaoRecente || m.descricao;
      mq[m.id] = m.quantidadeRecente || m.quantidade;
      mg[m.id] = m.grupo || '';
      ml[m.id] = false;
      mdes[m.id] = false;
    });
    setMatDesc(md);
    setMatQty(mq);
    setMatGrupo(mg);
    setMatLimparObs(ml);
    setMatDesativar(mdes);

    const vd: Record<string, string> = {};
    const ve: Record<string, boolean> = {};
    painel.pendentesViatura.forEach((v) => {
      vd[v.id] =
        v.ultimaConfirmacao?.resultado === 'SOLUCAO_INFORMADA'
          ? ''
          : v.ultimaConfirmacao?.observacao || v.descricao;
      ve[v.id] = v.ultimaConfirmacao?.resultado === 'SOLUCAO_INFORMADA' && Boolean(v.observacaoAtual);
    });
    setVtrDesc(vd);
    setVtrEncerrar(ve);

    const go: Record<string, string> = {};
    painel.geraisPendentes.forEach((g) => {
      go[g.id] = g.texto;
    });
    painel.geraisOficiais.forEach((g) => {
      go[g.id] = '';
    });
    setGeralObs(go);
  }, [painel]);

  const abrirFoto = async (tipo: 'evidencia' | 'viatura', id: string, titulo: string) => {
    setLoadingFotoId(id);
    setError('');
    try {
      const dataUrl = await abrirFotoAdmin(tipo, id);
      setFotoModal({ titulo, dataUrl });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoadingFotoId(null);
    }
  };

  const aprovarMaterial = async (m: PainelPendenciasAdmin['pendentesMateriais'][number]) => {
    setBusyId(m.id);
    setError('');
    setFeedback('');
    try {
      const res = await aprovarAlteracaoMaterialAdmin({
        id: m.id,
        descricao: matDesc[m.id] ?? '',
        quantidade: m.tipo === 'QUANTIDADE' ? matQty[m.id] : undefined,
        atualizadoEm: m.atualizadoEm,
        grupo: matGrupo[m.id] || undefined,
        limparObservacao: matLimparObs[m.id] === true,
        desativarItem: matDesativar[m.id] === true,
      });
      setFeedback(`Alteração aprovada e publicada na versão #${res.numero} de ${m.unidadeNome || m.unidade}.`);
      await onRefresh();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusyId(null);
    }
  };

  const aprovarViatura = async (v: PainelPendenciasAdmin['pendentesViatura'][number]) => {
    setBusyId(v.id);
    setError('');
    setFeedback('');
    try {
      const res = await aprovarOcorrenciaViaturaAdmin({
        id: v.id,
        descricao: vtrDesc[v.id] ?? '',
        atualizadoEm: v.atualizadoEm,
        versaoId: v.versaoId,
        encerrarObservacao: vtrEncerrar[v.id] === true,
      });
      setFeedback(`Viatura ${v.unidade} atualizada para a versão #${res.numero}.`);
      await onRefresh();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusyId(null);
    }
  };

  const aprovarGeral = async (g: PainelPendenciasAdmin['geraisPendentes'][number]) => {
    setBusyId(g.id);
    setError('');
    setFeedback('');
    try {
      await decidirGeralAdmin({
        id: g.id,
        acao: 'APROVAR',
        observacao: geralObs[g.id] ?? g.texto,
        atualizadoEm: g.atualizadoEm,
      });
      setFeedback(`Ocorrência geral de ${g.nomeUnidade} aprovada no mapa oficial.`);
      await onRefresh();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmarModalRejeicao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejeitarModal) return;
    setBusyId(rejeitarModal.id);
    setError('');
    setFeedback('');
    try {
      if (rejeitarModal.tipo === 'MATERIAL') {
        await rejeitarAlteracaoMaterialAdmin({
          id: rejeitarModal.id,
          justificativa,
          atualizadoEm: rejeitarModal.atualizadoEm,
        });
        setFeedback('Alteração de material rejeitada e registrada em auditoria.');
      } else if (rejeitarModal.tipo === 'VIATURA') {
        await rejeitarOcorrenciaViaturaAdmin({
          id: rejeitarModal.id,
          justificativa,
          atualizadoEm: rejeitarModal.atualizadoEm,
        });
        setFeedback('Ocorrência de viatura rejeitada.');
      } else {
        await decidirGeralAdmin({
          id: rejeitarModal.id,
          acao: rejeitarModal.tipo === 'GERAL_REJEITAR' ? 'REJEITAR' : 'ENCERRAR',
          observacao: justificativa,
          atualizadoEm: rejeitarModal.atualizadoEm,
        });
        setFeedback(
          rejeitarModal.tipo === 'GERAL_REJEITAR'
            ? 'Ocorrência geral rejeitada.'
            : 'Ocorrência geral oficial encerrada.'
        );
      }
      setRejeitarModal(null);
      setJustificativa('');
      await onRefresh();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusyId(null);
    }
  };

  const totalGerais = painel.geraisPendentes.length + painel.geraisOficiais.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSub('materiais')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sub === 'materiais'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Materiais ({painel.pendentesMateriais.length})
        </button>
        <button
          type="button"
          onClick={() => setSub('viaturas')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sub === 'viaturas'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Truck className="w-4 h-4" />
          Viaturas ({painel.pendentesViatura.length})
        </button>
        <button
          type="button"
          onClick={() => setSub('gerais')}
          className={`min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold border transition-colors ${
            sub === 'gerais'
              ? 'bg-[#27564d] text-white border-[#27564d]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <MessageSquareWarning className="w-4 h-4" />
          Ocorrências Gerais ({totalGerais})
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

      {sub === 'materiais' && (
        <div className="space-y-3">
          {painel.pendentesMateriais.length === 0 ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
              Nenhuma alteração de material aguardando decisão administrativa.
            </div>
          ) : (
            painel.pendentesMateriais.map((m) => (
              <div
                key={m.id}
                className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#27564d]">
                        {m.unidadeNome || m.unidade}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#9e5a08]">
                        {m.tipo === 'QUANTIDADE' ? 'Diferença de Quantidade' : 'Condição / Avaria'}
                      </span>
                      <span className="text-xs text-[#556b65] font-mono-num">
                        {fmtDataHora(m.criadoEm)}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#14221f] pt-1">{m.itemNome}</h3>
                    <p className="text-xs text-[#556b65]">
                      Compartimento: <strong>{m.grupo || '—'}</strong>
                      {m.conjuntoNome ? (
                        <>
                          {' '}
                          • Conjunto: <strong>{m.conjuntoNome}</strong>
                        </>
                      ) : m.ehConjunto ? (
                        <>
                          {' '}
                          • <strong>Conjunto ({m.componentesVinculadosCount || 0} comp.)</strong>
                        </>
                      ) : null}{' '}
                      • Origem: <strong>{m.origin || 'NÃO INFORMADA'}</strong> • Conferências em serviço:{' '}
                      <strong className="font-mono-num">{m.verificacoes}</strong>
                      {m.quantidadeOficial !== null && (
                        <>
                          {' '}
                          • Qtd oficial atual:{' '}
                          <strong className="font-mono-num">{m.quantidadeOficial}</strong>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {m.observacaoOficialAtual && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-[#14221f] whitespace-pre-line">
                    <strong>Observação oficial vigente no mapa:</strong> {m.observacaoOficialAtual}
                  </div>
                )}

                <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-lg p-3 text-sm space-y-1">
                  <p className="text-[#14221f] whitespace-pre-line">
                    <strong>Relato inicial:</strong> {m.descricao}
                    {m.tipo === 'QUANTIDADE' && m.quantidade !== '' && (
                      <span className="font-mono-num"> (Qtd encontrada: {m.quantidade})</span>
                    )}
                  </p>
                  {m.descricaoRecente && (
                    <p className="text-[#9e5a08] whitespace-pre-line">
                      <strong>Atualização mais recente:</strong> {m.descricaoRecente}
                      {m.tipo === 'QUANTIDADE' && m.quantidadeRecente !== '' && (
                        <span className="font-mono-num"> (Qtd: {m.quantidadeRecente})</span>
                      )}
                    </p>
                  )}
                </div>

                {m.fotos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {m.fotos.map((f, idx) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => abrirFoto('evidencia', f.id, `${m.itemNome} — Foto ${idx + 1}`)}
                        disabled={loadingFotoId === f.id}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-medium text-[#14221f]"
                      >
                        {loadingFotoId === f.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-[#27564d]" />
                        )}
                        {f.origem === 'LEGADO_NAO_MIGRADO'
                          ? `Ref. Drive Legado (${idx + 1})`
                          : `Ver foto ${idx + 1}`}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
                  {m.tipo === 'QUANTIDADE' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#14221f] mb-1">
                        Nova Qtd Oficial
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={99999}
                        value={matQty[m.id] ?? ''}
                        onChange={(e) => setMatQty({ ...matQty, [m.id]: e.target.value })}
                        className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
                      />
                    </div>
                  )}
                  <div className={m.tipo === 'QUANTIDADE' ? 'md:col-span-3' : 'md:col-span-4'}>
                    <label className="block text-xs font-semibold text-[#14221f] mb-1">
                      Mover para outro compartimento nesta viatura/setor (opcional)
                    </label>
                    <select
                      value={matGrupo[m.id] ?? m.grupo ?? ''}
                      onChange={(e) => setMatGrupo({ ...matGrupo, [m.id]: e.target.value })}
                      className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                    >
                      {[
                        ...new Set([
                          ...(m.grupo ? [m.grupo] : []),
                          ...(painel.gruposPorUnidade?.[m.unidade] || []),
                        ]),
                      ].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold text-[#14221f] mb-1">
                      Observação oficial no mapa{' '}
                      {m.tipo === 'QUANTIDADE' || matLimparObs[m.id] || matDesativar[m.id]
                        ? '(opcional)'
                        : '(obrigatória)'}
                    </label>
                    <textarea
                      rows={3}
                      maxLength={800}
                      disabled={matLimparObs[m.id] === true}
                      value={matDesc[m.id] ?? ''}
                      onChange={(e) => setMatDesc({ ...matDesc, [m.id]: e.target.value })}
                      placeholder="Texto oficial que aparecerá aos militares no recebimento..."
                      className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm disabled:bg-[#f4f7f5]"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-4 text-xs text-[#14221f]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={matLimparObs[m.id] === true}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setMatLimparObs({ ...matLimparObs, [m.id]: checked });
                          if (checked) setMatDesc({ ...matDesc, [m.id]: '' });
                        }}
                      />
                      Problema solucionado / limpar observação oficial
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-[#a62626]">
                      <input
                        type="checkbox"
                        checked={matDesativar[m.id] === true}
                        onChange={(e) => setMatDesativar({ ...matDesativar, [m.id]: e.target.checked })}
                      />
                      Desativar este item no mapa oficial
                    </label>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => {
                      setError('');
                      setFeedback('');
                      setRealocarCtx({
                        item: {
                          id: m.itemId,
                          nome: m.itemNome,
                          unidade: m.unidade,
                          unidadeNome: m.unidadeNome,
                          versaoId: m.versaoId,
                          grupo: m.grupo,
                          conjuntoId: m.conjuntoId,
                          conjuntoNome: m.conjuntoNome,
                          ehConjunto: m.ehConjunto,
                          componentesVinculadosCount: m.componentesVinculadosCount,
                          quantidadeOficial: m.quantidadeOficial,
                          observacaoOficialAtual: m.observacaoOficialAtual,
                          temPendenciaAberta: true,
                        },
                        pendencia: {
                          id: m.id,
                          tipo: m.tipo,
                          descricao: m.descricao,
                          descricaoRecente: m.descricaoRecente,
                          quantidade: m.quantidade,
                          quantidadeRecente: m.quantidadeRecente,
                          verificacoes: m.verificacoes,
                        },
                      });
                    }}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#1b3d37] text-xs font-semibold px-3.5"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    Mover / Realocar (Viatura / Conjunto)
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 justify-end pt-1">
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => {
                      setJustificativa('');
                      setRejeitarModal({
                        tipo: 'MATERIAL',
                        id: m.id,
                        titulo: `Rejeitar alteração — ${m.itemNome}`,
                        atualizadoEm: m.atualizadoEm,
                      });
                    }}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-[#a62626] text-xs font-semibold px-4"
                  >
                    <XCircle className="w-4 h-4" />
                    Rejeitar
                  </button>
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => aprovarMaterial(m)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 disabled:opacity-60"
                  >
                    {busyId === m.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Aprovar e Publicar Versão
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {sub === 'viaturas' && (
        <div className="space-y-3">
          {painel.pendentesViatura.length === 0 ? (
            <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
              Nenhuma ocorrência de viatura aberta aguardando decisão.
            </div>
          ) : (
            painel.pendentesViatura.map((v) => (
              <div
                key={v.id}
                className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#27564d]">
                        {v.viatura}
                      </span>
                      <span className="text-xs text-[#556b65] font-mono-num">
                        {fmtDataHora(v.quando)}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#14221f] pt-1">{v.item}</h3>
                    <p className="text-xs text-[#556b65]">
                      Relator: <strong>{v.militar || '—'}</strong> ({v.ala || '—'}) • Acompanhamentos:{' '}
                      <strong className="font-mono-num">{v.acompanhamentos}</strong>
                    </p>
                  </div>
                </div>

                {v.observacaoAtual && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-[#14221f]">
                    <strong>Observação oficial vigente no mapa:</strong> {v.observacaoAtual}
                  </div>
                )}

                <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-lg p-3 text-sm space-y-1">
                  <p>
                    <strong>Ocorrência registrada:</strong> {v.descricao}
                  </p>
                  {v.ultimaConfirmacao && (
                    <p className="text-xs text-[#556b65]">
                      <strong>Última confirmação ({v.ultimaConfirmacao.resultado}):</strong>{' '}
                      {v.ultimaConfirmacao.observacao || 'Sem texto adicional'} —{' '}
                      {fmtDataHora(v.ultimaConfirmacao.quando)}
                    </p>
                  )}
                </div>

                {v.fotos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {v.fotos.map((f, idx) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => abrirFoto('viatura', f.id, `${v.viatura} — ${v.item} (${idx + 1})`)}
                        disabled={loadingFotoId === f.id}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-medium text-[#14221f]"
                      >
                        {loadingFotoId === f.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-[#27564d]" />
                        )}
                        {f.origem === 'LEGADO_NAO_MIGRADO'
                          ? `Ref. Drive Legado (${idx + 1})`
                          : `Ver foto ${idx + 1}`}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#14221f]">
                    Observação oficial para o checklist da viatura
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    disabled={vtrEncerrar[v.id] === true}
                    value={vtrDesc[v.id] ?? ''}
                    onChange={(e) => setVtrDesc({ ...vtrDesc, [v.id]: e.target.value })}
                    placeholder="Texto oficial visível no checklist"
                    className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm disabled:bg-[#f4f7f5]"
                  />

                  {v.observacaoAtual && (
                    <label className="inline-flex items-center gap-2 text-xs text-[#14221f] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vtrEncerrar[v.id] === true}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setVtrEncerrar({ ...vtrEncerrar, [v.id]: checked });
                          if (checked) setVtrDesc({ ...vtrDesc, [v.id]: '' });
                        }}
                      />
                      Retirar observação oficial vigente (problema solucionado na viatura)
                    </label>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 justify-end">
                  <button
                    type="button"
                    disabled={busyId === v.id}
                    onClick={() => {
                      setJustificativa('');
                      setRejeitarModal({
                        tipo: 'VIATURA',
                        id: v.id,
                        titulo: `Rejeitar ocorrência — ${v.viatura} (${v.item})`,
                        atualizadoEm: v.atualizadoEm,
                      });
                    }}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-[#a62626] text-xs font-semibold px-4"
                  >
                    <XCircle className="w-4 h-4" />
                    Rejeitar
                  </button>
                  <button
                    type="button"
                    disabled={busyId === v.id}
                    onClick={() => aprovarViatura(v)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 disabled:opacity-60"
                  >
                    {busyId === v.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Aprovar Decisão
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {sub === 'gerais' && (
        <div className="space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#556b65]">
              Gerais Pendentes de Análise ({painel.geraisPendentes.length})
            </h3>
            {painel.geraisPendentes.length === 0 ? (
              <div className="bg-white border border-[#d4deda] rounded-xl p-6 text-center text-sm text-[#556b65]">
                Nenhuma ocorrência geral pendente.
              </div>
            ) : (
              painel.geraisPendentes.map((g) => (
                <div
                  key={g.id}
                  className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#27564d]">
                      {g.nomeUnidade} — {g.modalidade}
                    </span>
                    <span className="text-[#556b65]">
                      {g.militar} ({g.ala}) • {fmtDataHora(g.quando)}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={geralObs[g.id] ?? g.texto}
                    onChange={(e) => setGeralObs({ ...geralObs, [g.id]: e.target.value })}
                    className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
                  />
                  <div className="flex flex-wrap gap-2 justify-end">
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => {
                        setJustificativa('');
                        setRejeitarModal({
                          tipo: 'GERAL_REJEITAR',
                          id: g.id,
                          titulo: `Rejeitar ocorrência geral — ${g.nomeUnidade}`,
                          atualizadoEm: g.atualizadoEm,
                        });
                      }}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-[#a62626] text-xs font-semibold px-3.5"
                    >
                      Rejeitar
                    </button>
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => aprovarGeral(g)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
                    >
                      Aprovar no Mapa Oficial
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#556b65]">
              Gerais Oficiais Vigentes ({painel.geraisOficiais.length})
            </h3>
            {painel.geraisOficiais.length === 0 ? (
              <div className="bg-white border border-[#d4deda] rounded-xl p-6 text-center text-sm text-[#556b65]">
                Nenhuma ocorrência geral oficial vigente no momento.
              </div>
            ) : (
              painel.geraisOficiais.map((g) => (
                <div
                  key={g.id}
                  className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#1b5e3d]">
                        OFICIAL • {g.nomeUnidade} ({g.modalidade})
                      </span>
                      <span className="text-[#556b65]">{fmtDataHora(g.quando)}</span>
                    </div>
                    <p className="text-sm text-[#14221f]">{g.texto}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === g.id}
                    onClick={() => {
                      setJustificativa('');
                      setRejeitarModal({
                        tipo: 'GERAL_ENCERRAR',
                        id: g.id,
                        titulo: `Encerrar ocorrência geral oficial — ${g.nomeUnidade}`,
                        atualizadoEm: g.atualizadoEm,
                      });
                    }}
                    className="min-h-[40px] shrink-0 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3.5"
                  >
                    Encerrar Ocorrência
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(rejeitarModal)}
        title={rejeitarModal?.titulo || 'Justificativa'}
        onClose={() => setRejeitarModal(null)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={confirmarModalRejeicao} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">
              Justificativa / observação administrativa (obrigatória)
            </label>
            <textarea
              required
              rows={3}
              maxLength={800}
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              placeholder="Descreva o motivo para registro em auditoria..."
              className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejeitarModal(null)}
              className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={Boolean(busyId)}
              className="min-h-[40px] rounded-lg bg-[#a62626] hover:bg-red-800 text-white px-4 text-xs font-semibold"
            >
              Confirmar
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(fotoModal)}
        title={fotoModal?.titulo || 'Evidência'}
        onClose={() => setFotoModal(null)}
        maxWidthClass="max-w-3xl"
      >
        {fotoModal && (
          <img
            src={fotoModal.dataUrl}
            alt={fotoModal.titulo}
            className="w-full max-h-[75vh] object-contain rounded-lg border border-[#d4deda]"
          />
        )}
      </Modal>

      <RealocarMaterialModal
        open={Boolean(realocarCtx)}
        onClose={() => setRealocarCtx(null)}
        unidades={painel.unidades}
        item={realocarCtx?.item || null}
        pendenciaInicial={realocarCtx?.pendencia || null}
        onSuccess={async (msg) => {
          setFeedback(msg);
          await onRefresh();
        }}
      />
    </div>
  );
}
