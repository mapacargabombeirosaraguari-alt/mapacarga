import {
  AlertCircle,
  AlertTriangle,
  ArrowUp,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Loader2,
  Lock,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserCheck,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  comprimirFotoParaDataUrl,
  fmtDataHora,
  gerarChaveEnvio,
  normalizarBusca,
  observacaoParaExibir,
  tituloExibicao,
  traduzirErroAmigavel,
} from '../lib/formatters';
import {
  carregarFotoOficial,
  carregarFotoPendencia,
  carregarInicioMateriais,
  enviarRecebimentoMateriais,
  registrarOuDevolverAcautelamento,
  registrarOuRemoverLacre,
  type GeralAcaoInput,
  type InicioMateriaisData,
  type OpcoesPublicasData,
} from '../services/publicService';
import type { MaterialItem } from '../types/domain';
import { Modal } from './Modal';
import { ObservacaoTexto } from './ObservacaoTexto';

interface MateriaisViewProps {
  opcoes: OpcoesPublicasData | null;
  initialUnidade?: string;
  onRefreshOpcoes?: () => void;
}

interface NovaMudancaDraft {
  itemId: string;
  tipo: 'QUANTIDADE' | 'CONDICAO';
  quantidade: string;
  descricao: string;
  origem: string;
  fotos: { nome: string; dataUrl: string }[];
}

interface VerificacaoDraft {
  resultado: 'IGUAL' | 'MUDOU' | 'RESOLVIDA' | '';
  quantidade: string;
  observacao: string;
  fotos: { nome: string; dataUrl: string }[];
}

export function MateriaisView({ opcoes, initialUnidade = '', onRefreshOpcoes }: MateriaisViewProps) {
  const unidadesMat = useMemo(
    () => (opcoes?.todasUnidades || []).filter((u) => u.materiais),
    [opcoes]
  );

  const [unidadeSelecionada, setUnidadeSelecionada] = useState(initialUnidade);
  const [dados, setDados] = useState<InicioMateriaisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Form identity & idempotency key
  const [militarId, setMilitarId] = useState('');
  const [alaId, setAlaId] = useState('');
  const chaveEnvioRef = useRef<string>(gerarChaveEnvio());

  // Catalog navigation & visual-only optional checks
  const [busca, setBusca] = useState('');
  const [gruposAbertos, setGruposAbertos] = useState<Record<string, boolean>>({});
  const [conjuntosExpandidos, setConjuntosExpandidos] = useState<Record<string, boolean>>({});
  const [visualMarks, setVisualMarks] = useState<Record<string, 'OK' | 'DUVIDA'>>({});
  const [highlightPendId, setHighlightPendId] = useState<string | null>(null);

  // Exception alterations & pending verifications
  const [verificacoes, setVerificacoes] = useState<Record<string, VerificacaoDraft>>({});
  const [mudancas, setMudancas] = useState<Record<string, NovaMudancaDraft>>({});
  const [itemEditando, setItemEditando] = useState<MaterialItem | null>(null);

  // Gerais P048
  const [geraisAcoesExistentes, setGeraisAcoesExistentes] = useState<
    Record<string, { acao: 'MANTER' | 'ATUALIZAR' | 'RESOLVER'; texto: string }>
  >({});
  const [novasGerais, setNovasGerais] = useState<string[]>([]);

  // P052 Acautelamentos modal & P053 Lacres modal
  const [acautModalOpen, setAcautModalOpen] = useState(false);
  const [acautItemId, setAcautItemId] = useState('');
  const [acautDesc, setAcautDesc] = useState('');
  const [acautSaving, setAcautSaving] = useState(false);

  const [lacreModal, setLacreModal] = useState<{
    conjunto: MaterialItem;
    atual?: { id: string; numero: string; militar: string; quando: string };
  } | null>(null);
  const [lacreNumero, setLacreNumero] = useState('');
  const [lacreSaving, setLacreSaving] = useState(false);

  // Lazy photo preview modal
  const [fotoModal, setFotoModal] = useState<{ titulo: string; dataUrl: string } | null>(null);
  const [fotoLoadingId, setFotoLoadingId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const scrollToPendencia = (pendId: string) => {
    const el = document.getElementById(`pend-mat-${pendId}`);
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

  const toggleVisualMark = (itemId: string, mark: 'OK' | 'DUVIDA') => {
    setVisualMarks((prev) => {
      const next = { ...prev };
      if (next[itemId] === mark) delete next[itemId];
      else next[itemId] = mark;
      return next;
    });
  };

  const carregarMapa = useCallback(async (uid: string) => {
    if (!uid) {
      setDados(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await carregarInicioMateriais(uid);
      setDados(res);
      const initVer: Record<string, VerificacaoDraft> = {};
      res.pendentes.forEach((p) => {
        initVer[p.id] = {
          resultado: 'IGUAL',
          quantidade: p.ultimaQuantidade || '',
          observacao: '',
          fotos: [],
        };
      });
      setVerificacoes(initVer);

      const initGerais: Record<string, { acao: 'MANTER' | 'ATUALIZAR' | 'RESOLVER'; texto: string }> = {};
      res.geraisAbertas.forEach((g) => {
        initGerais[g.id] = { acao: 'MANTER', texto: g.texto };
      });
      setGeraisAcoesExistentes(initGerais);
      setMudancas({});
      setVisualMarks({});
      setNovasGerais([]);
      setGruposAbertos({});
      setConjuntosExpandidos({});
    } catch (err) {
      setError(traduzirErroAmigavel(err));
      setDados(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialUnidade) {
      setUnidadeSelecionada(initialUnidade);
    }
  }, [initialUnidade]);

  useEffect(() => {
    if (unidadeSelecionada) {
      carregarMapa(unidadeSelecionada);
    } else {
      setDados(null);
    }
  }, [unidadeSelecionada, carregarMapa]);

  const itensFiltradosPorGrupo = useMemo(() => {
    if (!dados) return [];
    const termo = normalizarBusca(busca);
    const visiveis = dados.itens.filter((it) => !it.oculto);

    const filhosPorPai = new Map<string, MaterialItem[]>();
    visiveis.forEach((it) => {
      if (it.conjuntoId) {
        const list = filhosPorPai.get(it.conjuntoId) || [];
        list.push(it);
        filhosPorPai.set(it.conjuntoId, list);
      }
    });

    const gruposOrder: string[] = [];
    const mapGrupos = new Map<string, MaterialItem[]>();

    visiveis.forEach((it) => {
      if (it.conjuntoId) return; // rendered inside parent set
      const children = filhosPorPai.get(it.id) || [];
      const selfMatches =
        !termo ||
        normalizarBusca(tituloExibicao(it)).includes(termo) ||
        normalizarBusca(it.grupo).includes(termo) ||
        normalizarBusca(it.patrimonio || '').includes(termo) ||
        children.some((c) => normalizarBusca(tituloExibicao(c)).includes(termo));

      if (!selfMatches) return;
      const g = it.grupo || 'GERAL';
      if (!mapGrupos.has(g)) {
        mapGrupos.set(g, []);
        gruposOrder.push(g);
      }
      mapGrupos.get(g)!.push(it);
    });

    return gruposOrder.map((grupo) => ({
      grupo,
      itens: mapGrupos.get(grupo)!,
      filhosPorPai,
    }));
  }, [dados, busca]);

  const pendentePorItem = useMemo(() => {
    const map = new Map<string, InicioMateriaisData['pendentes'][number]>();
    dados?.pendentes.forEach((p) => map.set(p.itemId, p));
    return map;
  }, [dados]);

  const mapaTodosItensRecebiveis = useMemo(() => {
    const map = new Map<string, MaterialItem>();
    dados?.itens.forEach((i) => map.set(i.id, i));
    dados?.movimentacoes.entradas.forEach((e) => {
      if (e.item) {
        map.set(e.id, e.item);
      } else if (!map.has(e.id)) {
        map.set(e.id, {
          id: e.id,
          origem: e.unidadeMapa,
          grupo: e.grupo,
          nome: e.nome,
          quantidade: null,
          tipoControle: 'PERMANENTE',
          observacaoOficial: e.observacaoOficial || '',
          ativo: 'SIM',
        });
      }
    });
    return map;
  }, [dados]);

  const entradasAgrupadas = useMemo(() => {
    if (!dados) return [];
    const termo = normalizarBusca(busca);
    const map = new Map<string, InicioMateriaisData['movimentacoes']['entradas']>();
    dados.movimentacoes.entradas.forEach((m) => {
      const label = m.item ? tituloExibicao(m.item) : m.nome;
      if (
        termo &&
        !normalizarBusca(label).includes(termo) &&
        !normalizarBusca(m.origemNome).includes(termo) &&
        !normalizarBusca(m.grupo).includes(termo)
      ) {
        return;
      }
      const list = map.get(m.origemNome) || [];
      list.push(m);
      map.set(m.origemNome, list);
    });
    return [...map.entries()].map(([origemNome, itens]) => ({ origemNome, itens }));
  }, [dados, busca]);

  const saidaPorItem = useMemo(() => {
    const map = new Map<string, InicioMateriaisData['movimentacoes']['saidas'][number]>();
    dados?.movimentacoes.saidas.forEach((s) => map.set(s.id, s));
    return map;
  }, [dados]);

  const acautPorItem = useMemo(() => {
    const map = new Map<string, InicioMateriaisData['acautelamentos'][number]>();
    dados?.acautelamentos.forEach((a) => map.set(a.itemId, a));
    return map;
  }, [dados]);

  const lacrePorConjunto = useMemo(() => {
    const map = new Map<string, InicioMateriaisData['lacres'][number]>();
    dados?.lacres.forEach((l) => map.set(l.conjuntoId, l));
    return map;
  }, [dados]);

  const abrirFotoOficial = async (item: MaterialItem) => {
    if (!dados) return;
    setFotoLoadingId(`OFICIAL-${item.id}`);
    setError('');
    try {
      const dataUrl = await carregarFotoOficial(dados.unidade, dados.versao.id, item.id);
      setFotoModal({ titulo: `Foto oficial — ${item.nome}`, dataUrl });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setFotoLoadingId(null);
    }
  };

  const abrirFotoPendencia = async (pendId: string, fotoId: string, titulo: string) => {
    if (!dados) return;
    setFotoLoadingId(fotoId);
    setError('');
    try {
      const dataUrl = await carregarFotoPendencia('MATERIAIS', dados.unidade, pendId, fotoId);
      setFotoModal({ titulo, dataUrl });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setFotoLoadingId(null);
    }
  };

  const contarTotalFotosEnvio = () => {
    const qtdMudancas = Object.values(mudancas).reduce((s, m) => s + m.fotos.length, 0);
    const qtdVerificacoes = Object.values(verificacoes).reduce((s, v) => s + (v.fotos?.length || 0), 0);
    return qtdMudancas + qtdVerificacoes;
  };

  const handleUploadFotoMudanca = async (itemId: string, files: FileList | null) => {
    if (!files || !files.length) return;
    const atual = mudancas[itemId];
    if (!atual) return;
    if (atual.fotos.length + files.length > 6) {
      setError('São permitidas no máximo 6 fotos por item.');
      return;
    }
    if (contarTotalFotosEnvio() + files.length > 8) {
      setError('São permitidas no máximo 8 fotos no total por recebimento.');
      return;
    }
    setError('');
    try {
      const novas: { nome: string; dataUrl: string }[] = [];
      for (const file of Array.from(files)) {
        const { dataUrl } = await comprimirFotoParaDataUrl(file);
        novas.push({ nome: file.name, dataUrl });
      }
      setMudancas((prev) => ({
        ...prev,
        [itemId]: { ...prev[itemId], fotos: [...prev[itemId].fotos, ...novas].slice(0, 6) },
      }));
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const handleUploadFotoVerificacao = async (pendId: string, files: FileList | null) => {
    if (!files || !files.length) return;
    const atual = verificacoes[pendId] || { resultado: 'IGUAL', quantidade: '', observacao: '', fotos: [] };
    if ((atual.fotos?.length || 0) + files.length > 6) {
      setError('São permitidas no máximo 6 fotos por pendência.');
      return;
    }
    if (contarTotalFotosEnvio() + files.length > 8) {
      setError('São permitidas no máximo 8 fotos no total por recebimento.');
      return;
    }
    setError('');
    try {
      const novas: { nome: string; dataUrl: string }[] = [];
      for (const file of Array.from(files)) {
        const { dataUrl } = await comprimirFotoParaDataUrl(file);
        novas.push({ nome: file.name, dataUrl });
      }
      setVerificacoes((prev) => {
        const base = prev[pendId] || { resultado: 'IGUAL', quantidade: '', observacao: '', fotos: [] };
        return {
          ...prev,
          [pendId]: { ...base, fotos: [...(base.fotos || []), ...novas].slice(0, 6) },
        };
      });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const abrirModalAlteracao = (it: MaterialItem) => {
    setItemEditando(it);
    if (!mudancas[it.id]) {
      setMudancas((prev) => ({
        ...prev,
        [it.id]: {
          itemId: it.id,
          tipo: it.tipoControle === 'CONSUMO' || it.quantidade === null ? 'CONDICAO' : 'QUANTIDADE',
          quantidade: it.quantidade === null || it.quantidade === undefined ? '' : String(it.quantidade),
          descricao: '',
          origem: 'NÃO IDENTIFICADA',
          fotos: [],
        },
      }));
    }
  };

  const handleAcautelar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados) return;
    setAcautSaving(true);
    setError('');
    try {
      await registrarOuDevolverAcautelamento({
        unidade: dados.unidade,
        chave: gerarChaveEnvio(),
        militarId,
        alaId,
        operacao: 'REGISTRAR',
        itens: [{ itemId: acautItemId, descricao: acautDesc }],
      });
      setAcautModalOpen(false);
      setAcautItemId('');
      setAcautDesc('');
      setFeedback('Acautelamento visual registrado com sucesso.');
      await carregarMapa(dados.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setAcautSaving(false);
    }
  };

  const handleDevolverAcautelamento = async (itemId: string) => {
    if (!dados) return;
    if (!militarId || !alaId) {
      setError('Selecione o militar e a ala no final da tela antes de registrar a devolução do acautelamento.');
      return;
    }
    setAcautSaving(true);
    setError('');
    try {
      await registrarOuDevolverAcautelamento({
        unidade: dados.unidade,
        chave: gerarChaveEnvio(),
        militarId,
        alaId,
        operacao: 'DEVOLVER',
        itens: [{ itemId }],
      });
      setFeedback('Devolução de acautelamento registrada.');
      await carregarMapa(dados.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setAcautSaving(false);
    }
  };

  const handleLacreSubmit = async (operacao: 'REGISTRAR' | 'REMOVER') => {
    if (!dados || !lacreModal) return;
    if (!militarId) {
      setError('Selecione o militar responsável antes de registrar ou remover lacre.');
      return;
    }
    setLacreSaving(true);
    setError('');
    try {
      await registrarOuRemoverLacre({
        unidade: dados.unidade,
        conjuntoId: lacreModal.conjunto.id,
        operacao,
        militarId,
        numero: lacreNumero,
        lacreIdEsperado: lacreModal.atual?.id || '',
      });
      setLacreModal(null);
      setLacreNumero('');
      setFeedback(operacao === 'REGISTRAR' ? 'Lacre registrado no conjunto.' : 'Lacre removido do conjunto.');
      await carregarMapa(dados.unidade);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLacreSaving(false);
    }
  };

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados) return;
    setError('');
    setFeedback('');

    for (const p of dados.pendentes) {
      const v = verificacoes[p.id] || { resultado: 'IGUAL', quantidade: '', observacao: '', fotos: [] };
      const res = v.resultado || 'IGUAL';
      if (res !== 'IGUAL' && !v.observacao.trim()) {
        const refItem = mapaTodosItensRecebiveis.get(p.itemId);
        setError(`Descreva o que foi observado na pendência de "${refItem ? tituloExibicao(refItem) : p.itemId}".`);
        return;
      }
    }

    const geraisPayload: GeralAcaoInput[] = [];
    dados.geraisAbertas.forEach((g) => {
      const st = geraisAcoesExistentes[g.id];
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
      .forEach((texto) => {
        geraisPayload.push({ acao: 'CRIAR', texto });
      });

    setSubmitting(true);
    try {
      const res = await enviarRecebimentoMateriais({
        unidade: dados.unidade,
        chave: chaveEnvioRef.current,
        versaoId: dados.versao.id,
        militarId,
        alaId,
        mudancas: Object.values(mudancas).map((m) => ({
          itemId: m.itemId,
          tipo: m.tipo,
          quantidade: m.tipo === 'QUANTIDADE' ? Number(m.quantidade) : undefined,
          descricao: m.descricao,
          origem: m.origem,
          fotos: m.fotos,
        })),
        verificacoes: dados.pendentes.map((p) => {
          const v = verificacoes[p.id] || { resultado: 'IGUAL', quantidade: '', observacao: '', fotos: [] };
          return {
            id: p.id,
            resultado: (v.resultado || 'IGUAL') as 'IGUAL' | 'MUDOU' | 'RESOLVIDA',
            quantidade: v.resultado === 'MUDOU' && v.quantidade !== '' ? Number(v.quantidade) : undefined,
            observacao: v.observacao,
            fotos: v.fotos || [],
          };
        }),
        gerais: geraisPayload,
      });

      chaveEnvioRef.current = gerarChaveEnvio();
      setFeedback(
        res.repetido
          ? `Recebimento já registrado anteriormente em ${fmtDataHora(res.quando)}.`
          : `Recebimento de ${dados.titulo} gravado com sucesso em ${fmtDataHora(res.quando)}.`
      );
      await carregarMapa(dados.unidade);
      onRefreshOpcoes?.();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#14221f]">Recebimento de Materiais</h2>
            <p className="text-sm text-[#556b65]">
              Conferência por exceção: registre apenas divergências, pendências, acautelamentos e lacres.
            </p>
          </div>
          {dados && (
            <button
              type="button"
              onClick={() => carregarMapa(dados.unidade)}
              disabled={loading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-sm font-medium px-3.5"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Recarregar mapa
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#556b65] mb-1.5">
            Selecione a Viatura ou Setor
          </label>
          <select
            value={unidadeSelecionada}
            onChange={(e) => {
              setFeedback('');
              setError('');
              setUnidadeSelecionada(e.target.value);
            }}
            className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-medium text-[#14221f]"
          >
            <option value="">-- Selecione a unidade para carregar o mapa --</option>
            {unidadesMat.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome} {!u.disponivel ? '(INDISPONÍVEL)' : ''}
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

      {loading && (
        <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Carregando mapa oficial da unidade...
        </div>
      )}

      {!loading && dados && (
        <form onSubmit={handleEnviar} className="space-y-4">
          {!dados.disponivel && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-sm text-[#9e5a08]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Unidade marcada como INDISPONÍVEL no momento</p>
                <p>
                  Motivo: {dados.motivoIndisponivel || 'Indisponibilidade operacional'}. A leitura do
                  mapa continua liberada, porém novos envios permanecem bloqueados até retorno à operação.
                </p>
              </div>
            </div>
          )}

          <div className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
            <div>
              <span className="font-bold text-[#14221f]">{dados.titulo}</span>{' '}
              <span className="font-mono-num text-xs bg-[#f4f7f5] border border-[#d4deda] px-2 py-0.5 rounded text-[#27564d]">
                Mapa v{dados.versao.numero}
              </span>
            </div>
            <div className="text-xs text-[#556b65]">
              {dados.ultimo ? (
                <>
                  Último recebimento: <strong>{dados.ultimo.militar}</strong> ({dados.ultimo.ala}) em{' '}
                  <span className="font-mono-num">{fmtDataHora(dados.ultimo.quando)}</span>
                </>
              ) : (
                'Sem recebimento após o marco visual atual'
              )}
            </div>
          </div>

          {/* Deslocamentos Temporários (P055) */}
          {(dados.movimentacoes.entradas.length > 0 || dados.movimentacoes.saidas.length > 0) && (
            <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2 text-sm">
              <p className="font-bold text-[#9e5a08]">Movimentações Temporárias Ativas nesta Unidade</p>
              {dados.movimentacoes.entradas.map((m) => (
                <p key={`in-${m.id}`} className="text-[#14221f]">
                  • <strong>Recebido em apoio de {m.origemNome}:</strong> {m.nome} ({m.grupo})
                </p>
              ))}
              {dados.movimentacoes.saidas.map((m) => (
                <p key={`out-${m.id}`} className="text-[#14221f]">
                  • <strong>Deslocado temporariamente para {m.destinoNome}:</strong> {m.nome} ({m.grupo})
                </p>
              ))}
            </section>
          )}

          {/* Pendências anteriores */}
          {dados.pendentes.length > 0 && (
            <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-base text-[#14221f]">
                1. Conferência Obrigatória de Pendências Anteriores ({dados.pendentes.length})
              </h3>
              <div className="space-y-3">
                {dados.pendentes.map((p) => {
                  const refItem = mapaTodosItensRecebiveis.get(p.itemId);
                  const draft = verificacoes[p.id] || { resultado: 'IGUAL', quantidade: '', observacao: '', fotos: [] };
                  const resultadoAtual = draft.resultado || 'IGUAL';
                  const textoAnterior = p.descricaoAtual || p.descricao || '';
                  const highlighted = highlightPendId === p.id;
                  return (
                    <div
                      key={p.id}
                      id={`pend-mat-${p.id}`}
                      className={`border border-[#d4deda] border-l-4 border-l-amber-600 rounded-xl p-3.5 bg-amber-50/40 space-y-2.5 transition-all ${
                        highlighted ? 'ring-2 ring-amber-500 shadow-md bg-amber-50' : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-[#14221f]">
                            {refItem ? tituloExibicao(refItem) : p.itemId}
                          </p>
                          <p className="text-sm text-[#14221f] mt-0.5 whitespace-pre-line">
                            <span className="font-semibold text-[#9e5a08]">Alteração:</span> {p.descricaoAtual}
                          </p>
                          <p className="text-xs text-[#556b65] mt-1">
                            Registrada em {fmtDataHora(p.criadoEm)} • Tipo: {p.tipo} • Verificações:{' '}
                            <span className="font-mono-num">{p.verificacoes}</span>
                          </p>
                        </div>
                        {p.fotos.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {p.fotos.map((f, idx) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() =>
                                  abrirFotoPendencia(p.id, f.id, `Evidência ${idx + 1} — ${refItem?.nome || p.itemId}`)
                                }
                                disabled={fotoLoadingId === f.id}
                                className="min-h-[36px] inline-flex items-center gap-1 rounded border border-[#d4deda] bg-white px-2.5 text-xs font-medium text-[#27564d]"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                {f.origem === 'LEGADO_NAO_MIGRADO' ? `Ref. antiga ${idx + 1}` : `Foto ${idx + 1}`}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-1">
                        <select
                          value={resultadoAtual}
                          onChange={(e) => {
                            const novoRes = e.target.value as 'IGUAL' | 'MUDOU' | 'RESOLVIDA';
                            setVerificacoes((prev) => {
                              const base = prev[p.id] || {
                                resultado: 'IGUAL',
                                quantidade: p.ultimaQuantidade || '',
                                observacao: '',
                                fotos: [],
                              };
                              let novaObs = base.observacao;
                              if (novoRes === 'MUDOU') {
                                if (!base.observacao.trim() || !base.resultado || base.resultado === 'IGUAL') {
                                  novaObs = textoAnterior;
                                }
                              } else if (novoRes === 'IGUAL') {
                                novaObs = '';
                              } else if (novoRes === 'RESOLVIDA') {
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
                          <option value="IGUAL">Permanece igual</option>
                          <option value="MUDOU">Mudou situação</option>
                          <option value="RESOLVIDA">Resolvida / Normalizada</option>
                        </select>
                      </div>

                      {resultadoAtual !== 'IGUAL' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                          {resultadoAtual === 'MUDOU' && p.tipo === 'QUANTIDADE' && (
                            <input
                              type="number"
                              min={0}
                              max={99999}
                              placeholder="Nova quantidade"
                              value={draft.quantidade}
                              onChange={(e) =>
                                setVerificacoes((prev) => {
                                  const base = prev[p.id] || {
                                    resultado: resultadoAtual,
                                    quantidade: '',
                                    observacao: '',
                                    fotos: [],
                                  };
                                  return { ...prev, [p.id]: { ...base, quantidade: e.target.value } };
                                })
                              }
                              className="min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm font-mono-num"
                            />
                          )}
                          <textarea
                            rows={3}
                            maxLength={800}
                            placeholder={
                              resultadoAtual === 'RESOLVIDA'
                                ? 'Descreva como foi solucionada...'
                                : 'O texto anterior foi copiado abaixo; pule uma linha para acrescentar a nova situação...'
                            }
                            value={draft.observacao}
                            onChange={(e) =>
                              setVerificacoes((prev) => {
                                const base = prev[p.id] || {
                                  resultado: resultadoAtual,
                                  quantidade: '',
                                  observacao: '',
                                  fotos: [],
                                };
                                return { ...prev, [p.id]: { ...base, observacao: e.target.value } };
                              })
                            }
                            className={`rounded-lg border border-[#d4deda] bg-white p-2.5 text-sm ${
                              resultadoAtual === 'MUDOU' && p.tipo === 'QUANTIDADE'
                                ? 'sm:col-span-2'
                                : 'sm:col-span-3'
                            }`}
                          />
                        </div>
                      )}

                      {resultadoAtual !== 'RESOLVIDA' && (
                        <div className="space-y-2 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-semibold text-[#14221f] cursor-pointer">
                              <Camera className="w-4 h-4 text-[#27564d]" />
                              Anexar foto ({(draft.fotos || []).length})
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                  handleUploadFotoVerificacao(p.id, e.target.files);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <span className="text-[11px] text-[#556b65]">
                              Opcional: registre foto atual mesmo que permaneça igual ou mude a situação.
                            </span>
                          </div>
                          {(draft.fotos || []).length > 0 && (
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                              {(draft.fotos || []).map((f, idx) => (
                                <div key={idx} className="relative border border-[#d4deda] rounded-lg overflow-hidden bg-white">
                                  <img src={f.dataUrl} alt={f.nome} className="w-full h-20 object-cover" />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setVerificacoes((prev) => {
                                        const base = prev[p.id] || {
                                          resultado: resultadoAtual,
                                          quantidade: '',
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
              </div>
            </section>
          )}

          {/* Ocorrências Gerais (P048) */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#14221f]">
                2. Ocorrências Gerais do Mapa (Materiais)
              </h3>
              <button
                type="button"
                onClick={() => novasGerais.length < 5 && setNovasGerais((p) => [...p, ''])}
                disabled={novasGerais.length >= 5}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-xs font-semibold text-[#1b3d37] px-3 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova ocorrência geral
              </button>
            </div>

            {dados.geraisOficiais.map((g) => (
              <div key={g.id} className="rounded-lg border border-[#d4deda] bg-[#f4f7f5] p-3 text-sm">
                <p className="text-xs font-bold uppercase text-[#27564d]">Observação Oficial Vigente</p>
                <p className="text-[#14221f] mt-0.5 whitespace-pre-line">
                  <ObservacaoTexto texto={g.texto} />
                </p>
              </div>
            ))}

            {dados.geraisAbertas.map((g) => {
              const st = geraisAcoesExistentes[g.id] || { acao: 'MANTER', texto: g.texto };
              return (
                <div key={g.id} className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 space-y-2 text-sm">
                  <p className="font-medium text-[#14221f]">{g.texto}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['MANTER', 'ATUALIZAR', 'RESOLVER'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() =>
                          setGeraisAcoesExistentes((prev) => ({
                            ...prev,
                            [g.id]: { ...st, acao: a },
                          }))
                        }
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold ${
                          st.acao === a
                            ? 'bg-[#27564d] text-white border-[#27564d]'
                            : 'bg-white text-[#14221f] border-[#d4deda]'
                        }`}
                      >
                        {a === 'MANTER' ? 'Manter aberta' : a === 'ATUALIZAR' ? 'Atualizar texto' : 'Marcar resolvida'}
                      </button>
                    ))}
                  </div>
                  {st.acao !== 'MANTER' && (
                    <input
                      type="text"
                      maxLength={1000}
                      value={st.texto}
                      onChange={(e) =>
                        setGeraisAcoesExistentes((prev) => ({
                          ...prev,
                          [g.id]: { ...st, texto: e.target.value },
                        }))
                      }
                      placeholder="Informe o novo texto ou solução..."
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
                  placeholder="Descreva a observação geral que não pertence a um item específico..."
                  className="flex-1 min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setNovasGerais((prev) => prev.filter((_, i) => i !== idx))}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#d4deda] text-[#a62626]"
                  aria-label="Remover ocorrência geral"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </section>

          {/* Acautelamentos (P052) */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base text-[#14221f]">
                  3. Acautelamentos Visuais (Separado do Recebimento)
                </h3>
                <p className="text-xs text-[#556b65]">
                  Registre empréstimos internos sem gerar pendência de carga.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAcautModalOpen(true)}
                disabled={!dados.disponivel}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-xs font-semibold text-[#1b3d37] px-3 disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Acautelar item
              </button>
            </div>

            {dados.acautelamentos.length === 0 ? (
              <p className="text-xs text-[#556b65]">Nenhum material acautelado nesta unidade.</p>
            ) : (
              <div className="divide-y divide-[#d4deda] border border-[#d4deda] rounded-lg">
                {dados.acautelamentos.map((a) => {
                  const itemRef = dados.itens.find((i) => i.id === a.itemId);
                  return (
                    <div
                      key={a.id}
                      className="p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#14221f]">{itemRef?.nome || a.itemId}</p>
                        <p className="text-xs text-[#556b65]">
                          {a.descricao} • Com: <strong>{a.militar}</strong> ({fmtDataHora(a.quando)})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDevolverAcautelamento(a.itemId)}
                        disabled={acautSaving || !dados.disponivel}
                        className="min-h-[38px] rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-3 text-xs font-semibold text-[#14221f]"
                      >
                        Registrar devolução
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Lista de Materiais por Compartimento */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="font-bold text-base text-[#14221f]">
                4. Mapa de Materiais por Compartimento ({dados.itens.length} itens)
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#556b65] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar material ou compartimento..."
                  className="w-full min-h-[42px] rounded-lg border border-[#d4deda] pl-9 pr-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {itensFiltradosPorGrupo.map(({ grupo, itens, filhosPorPai }) => {
                const aberto = busca.trim().length > 0 || gruposAbertos[grupo] === true;
                return (
                  <div key={grupo} className="border border-[#d4deda] rounded-xl overflow-hidden shadow-2xs">
                    <button
                      type="button"
                      onClick={() =>
                        setGruposAbertos((prev) => ({ ...prev, [grupo]: !(prev[grupo] === true) }))
                      }
                      className="w-full min-h-[48px] px-4 py-2.5 bg-[#27564d] hover:bg-[#1f473f] text-white flex items-center justify-between gap-3 text-left transition-colors"
                    >
                      <span className="font-bold text-sm tracking-wide uppercase">{grupo}</span>
                      <span className="inline-flex items-center gap-2 text-xs font-mono-num bg-white/15 px-2.5 py-0.5 rounded-full">
                        {itens.length} item(ns)
                        {aberto ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </span>
                    </button>

                    {aberto && (
                      <div className="divide-y divide-[#d4deda] bg-white">
                        {itens.map((it) => {
                          const filhos = filhosPorPai.get(it.id) || [];
                          const obs = observacaoParaExibir(it);
                          const pend = pendentePorItem.get(it.id);
                          const acaut = acautPorItem.get(it.id);
                          const saida = saidaPorItem.get(it.id);
                          const lacre = it.ehConjunto ? lacrePorConjunto.get(it.id) : undefined;
                          const draft = mudancas[it.id];
                          const mark = visualMarks[it.id];

                          return (
                            <div key={it.id} className="p-3.5 space-y-2.5">
                              <div className="space-y-2">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`text-sm transition-colors ${
                                        mark === 'OK'
                                          ? 'font-extrabold text-[#1c7c4d]'
                                          : mark === 'DUVIDA'
                                            ? 'font-extrabold text-[#a62626]'
                                            : 'font-bold text-[#14221f]'
                                      }`}
                                    >
                                      {tituloExibicao(it)}
                                    </span>
                                    {it.tipoControle === 'CONSUMO' && (
                                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#556b65]">
                                        CONSUMO
                                      </span>
                                    )}
                                    {it.ehConjunto && (
                                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#1c7c4d]">
                                        CONJUNTO
                                      </span>
                                    )}
                                    {lacre && (
                                      <span className="text-[11px] font-mono-num font-semibold px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-800">
                                        LACRE #{lacre.numero}
                                      </span>
                                    )}
                                    {acaut && (
                                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#9e5a08]">
                                        ACAUTELADO ({acaut.militar})
                                      </span>
                                    )}
                                    {saida && (
                                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-[#9e5a08]">
                                        EMPRESTADO PARA {saida.destinoNome}
                                      </span>
                                    )}
                                  </div>

                                  {it.patrimonio && (
                                    <p className="text-xs font-mono-num text-[#556b65]">
                                      Patrimônio: {it.patrimonio}
                                    </p>
                                  )}
                                  {obs && (
                                    <p className="text-xs text-[#27564d] bg-[#f4f7f5] border border-[#d4deda] rounded px-2.5 py-1 inline-flex items-start gap-1.5 whitespace-pre-line">
                                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>
                                        Obs. oficial: <ObservacaoTexto texto={obs} />
                                      </span>
                                    </p>
                                  )}
                                  {Array.isArray(it.componentesConjunto) && it.componentesConjunto.length > 0 && (
                                    <ul className="text-xs text-[#556b65] pl-3 border-l-2 border-[#d4deda] space-y-0.5 mt-1">
                                      {it.componentesConjunto.map((txt, cidx) => (
                                        <li key={cidx}>{txt}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-end justify-between gap-2 pt-0.5">
                                  <div className="flex items-end gap-2">
                                    <div className="flex flex-col items-start">
                                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#556b65] mb-1">
                                        Opcional
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => toggleVisualMark(it.id, 'OK')}
                                          title="Marcar conferido em verde"
                                          aria-label={`Marcar ${it.nome} em verde`}
                                          className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                                            mark === 'OK'
                                              ? 'bg-emerald-50 border-[#1c7c4d] text-[#1c7c4d] ring-1 ring-[#1c7c4d]'
                                              : 'bg-white border-[#d4deda] text-[#1c7c4d] hover:bg-emerald-50/50'
                                          }`}
                                        >
                                          <Check className="w-4 h-4 stroke-[2.75]" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => toggleVisualMark(it.id, 'DUVIDA')}
                                          title="Destacar em vermelho para checagem"
                                          aria-label={`Destacar ${it.nome} em vermelho`}
                                          className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                                            mark === 'DUVIDA'
                                              ? 'bg-red-50 border-[#a62626] text-[#a62626] ring-1 ring-[#a62626]'
                                              : 'bg-white border-[#d4deda] text-[#a62626] hover:bg-red-50/50'
                                          }`}
                                        >
                                          <HelpCircle className="w-4 h-4 stroke-[2.5]" />
                                        </button>
                                      </div>
                                    </div>

                                    {pend ? (
                                      <button
                                        type="button"
                                        onClick={() => scrollToPendencia(pend.id)}
                                        className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 px-3 text-xs font-semibold text-[#a62626] transition-colors"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                        Ver pendência aberta
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => abrirModalAlteracao(it)}
                                        disabled={!dados.disponivel}
                                        className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                          draft
                                            ? 'bg-[#9e5a08] text-white border-[#9e5a08]'
                                            : 'border-[#27564d]/30 bg-[#e9f1ee] text-[#1b3d37] hover:bg-[#dce8e4]'
                                        }`}
                                      >
                                        {draft ? 'Alteração marcada' : '+ Alteração'}
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {it.fotoOficialId && (
                                      <button
                                        type="button"
                                        onClick={() => abrirFotoOficial(it)}
                                        disabled={fotoLoadingId === `OFICIAL-${it.id}`}
                                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#14221f]"
                                      >
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        Foto oficial
                                      </button>
                                    )}
                                    {it.ehConjunto && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setLacreModal({ conjunto: it, atual: lacre });
                                          setLacreNumero(lacre?.numero || '');
                                        }}
                                        disabled={!dados.disponivel}
                                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] px-2.5 text-xs font-medium text-[#14221f] disabled:opacity-50"
                                      >
                                        <Lock className="w-3.5 h-3.5" />
                                        {lacre ? 'Trocar/Remover lacre' : 'Lacrar'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Componentes e itens vinculados ao conjunto (recolhido por padrão) */}
                              {((Array.isArray(it.componentesConjunto) && it.componentesConjunto.length > 0) || filhos.length > 0) && (() => {
                                const totalComp = (Array.isArray(it.componentesConjunto) ? it.componentesConjunto.length : 0) + filhos.length;
                                const expandido = conjuntosExpandidos[it.id] === true;
                                return (
                                  <div className="mt-2 space-y-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConjuntosExpandidos((prev) => ({
                                          ...prev,
                                          [it.id]: !(prev[it.id] === true),
                                        }))
                                      }
                                      className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] px-3 text-xs font-semibold text-[#1b3d37] transition-colors"
                                    >
                                      {expandido ? (
                                        <>
                                          <ChevronDown className="w-3.5 h-3.5" />
                                          Ocultar componentes do conjunto ({totalComp})
                                        </>
                                      ) : (
                                        <>
                                          <ChevronRight className="w-3.5 h-3.5" />
                                          Ver componentes do conjunto ({totalComp})
                                        </>
                                      )}
                                    </button>

                                    {expandido && (
                                      <div className="space-y-2 pl-2">
                                        {Array.isArray(it.componentesConjunto) && it.componentesConjunto.length > 0 && (
                                          <ul className="text-xs text-[#556b65] pl-3 border-l-2 border-[#d4deda] space-y-0.5 bg-[#f4f7f5]/50 p-2 rounded">
                                            {it.componentesConjunto.map((txt, cidx) => (
                                              <li key={cidx}>{txt}</li>
                                            ))}
                                          </ul>
                                        )}
                                        {filhos.length > 0 && (
                                          <div className="pl-3 sm:pl-4 border-l-2 border-[#d4deda] space-y-2">
                                            {filhos.map((filho) => {
                                              const fPend = pendentePorItem.get(filho.id);
                                              const fDraft = mudancas[filho.id];
                                              const fObs = observacaoParaExibir(filho);
                                              const fMark = visualMarks[filho.id];
                                              return (
                                                <div
                                                  key={filho.id}
                                                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#f4f7f5]/70 rounded-lg p-2.5 text-xs"
                                                >
                                                  <div>
                                                    <p
                                                      className={
                                                        fMark === 'OK'
                                                          ? 'font-extrabold text-[#1c7c4d]'
                                                          : fMark === 'DUVIDA'
                                                            ? 'font-extrabold text-[#a62626]'
                                                            : 'font-semibold text-[#14221f]'
                                                      }
                                                    >
                                                      ↳ {tituloExibicao(filho)}
                                                      {filho.tipoControle === 'CONSUMO' ? ' (CONSUMO)' : ''}
                                                    </p>
                                                    {fObs && (
                                                      <p className="text-[#27564d] whitespace-pre-line">
                                                        Obs. oficial: <ObservacaoTexto texto={fObs} />
                                                      </p>
                                                    )}
                                                  </div>
                                                  <div className="flex flex-wrap items-center gap-1.5">
                                                    <button
                                                      type="button"
                                                      onClick={() => toggleVisualMark(filho.id, 'OK')}
                                                      aria-label={`Marcar ${filho.nome} em verde`}
                                                      className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center ${
                                                        fMark === 'OK'
                                                          ? 'bg-emerald-50 border-[#1c7c4d] text-[#1c7c4d]'
                                                          : 'bg-white border-[#d4deda] text-[#1c7c4d]'
                                                      }`}
                                                    >
                                                      <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() => toggleVisualMark(filho.id, 'DUVIDA')}
                                                      aria-label={`Marcar ${filho.nome} em vermelho`}
                                                      className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center ${
                                                        fMark === 'DUVIDA'
                                                          ? 'bg-red-50 border-[#a62626] text-[#a62626]'
                                                          : 'bg-white border-[#d4deda] text-[#a62626]'
                                                      }`}
                                                    >
                                                      <HelpCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                                                    </button>
                                                    {filho.fotoOficialId && (
                                                      <button
                                                        type="button"
                                                        onClick={() => abrirFotoOficial(filho)}
                                                        className="min-h-[34px] rounded border border-[#d4deda] bg-white px-2 text-xs"
                                                      >
                                                        Foto oficial
                                                      </button>
                                                    )}
                                                    {fPend ? (
                                                      <button
                                                        type="button"
                                                        onClick={() => scrollToPendencia(fPend.id)}
                                                        className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 px-2.5 text-xs font-semibold text-[#a62626]"
                                                      >
                                                        <ArrowUp className="w-3 h-3" />
                                                        Ver pendência aberta
                                                      </button>
                                                    ) : (
                                                      <button
                                                        type="button"
                                                        onClick={() => abrirModalAlteracao(filho)}
                                                        disabled={!dados.disponivel}
                                                        className={`min-h-[34px] rounded-lg border px-2.5 font-semibold ${
                                                          fDraft
                                                            ? 'bg-[#9e5a08] text-white border-[#9e5a08]'
                                                            : 'bg-[#e9f1ee] text-[#1b3d37] border-[#27564d]/30'
                                                        }`}
                                                      >
                                                        {fDraft ? 'Alteração marcada' : '+ Alteração'}
                                                      </button>
                                                    )}
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Materiais emprestados temporariamente de outras viaturas/setores */}
              {entradasAgrupadas.length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h4 className="text-sm font-bold text-[#9e5a08] uppercase tracking-wide">
                      Materiais Recebidos Temporariamente de Outras Viaturas
                    </h4>
                  </div>
                  {entradasAgrupadas.map(({ origemNome, itens }) => (
                    <div
                      key={origemNome}
                      className="border-2 border-amber-400/70 rounded-xl overflow-hidden bg-amber-50/20"
                    >
                      <div className="px-4 py-2.5 bg-amber-700 text-white flex items-center justify-between gap-2">
                        <span className="font-bold text-xs sm:text-sm uppercase tracking-wide">
                          Origem: {origemNome}
                        </span>
                        <span className="text-xs font-mono-num bg-white/15 px-2.5 py-0.5 rounded-full">
                          {itens.length} item(ns) em apoio
                        </span>
                      </div>
                      <div className="divide-y divide-amber-200 bg-white">
                        {itens.map((m) => {
                          const matItem = m.item || mapaTodosItensRecebiveis.get(m.id);
                          const pendItem =
                            pendentePorItem.get(m.id) ||
                            (m.pendencias.length > 0
                              ? { id: m.pendencias[0].id }
                              : undefined);
                          const draft = mudancas[m.id];
                          const mark = visualMarks[m.id];
                          const obs = matItem ? observacaoParaExibir(matItem) : '';
                          return (
                            <div key={m.id} className="p-3.5 space-y-2">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`text-sm ${
                                      mark === 'OK'
                                        ? 'font-extrabold text-[#1c7c4d]'
                                        : mark === 'DUVIDA'
                                          ? 'font-extrabold text-[#a62626]'
                                          : 'font-bold text-[#14221f]'
                                    }`}
                                  >
                                    {matItem ? tituloExibicao(matItem) : m.nome}
                                  </span>
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-[#9e5a08]">
                                    TEMPORÁRIO DE {origemNome}
                                  </span>
                                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] text-[#556b65]">
                                    {m.grupo}
                                  </span>
                                </div>
                                {obs && (
                                  <p className="text-xs text-[#27564d] whitespace-pre-line">
                                    Obs. oficial: <ObservacaoTexto texto={obs} />
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleVisualMark(m.id, 'OK')}
                                  className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center ${
                                    mark === 'OK'
                                      ? 'bg-emerald-50 border-[#1c7c4d] text-[#1c7c4d]'
                                      : 'bg-white border-[#d4deda] text-[#1c7c4d]'
                                  }`}
                                >
                                  <Check className="w-4 h-4 stroke-[2.75]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleVisualMark(m.id, 'DUVIDA')}
                                  className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center ${
                                    mark === 'DUVIDA'
                                      ? 'bg-red-50 border-[#a62626] text-[#a62626]'
                                      : 'bg-white border-[#d4deda] text-[#a62626]'
                                  }`}
                                >
                                  <HelpCircle className="w-4 h-4 stroke-[2.5]" />
                                </button>
                                {pendItem ? (
                                  <button
                                    type="button"
                                    onClick={() => scrollToPendencia(pendItem.id)}
                                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 px-3 text-xs font-semibold text-[#a62626]"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                    Ver pendência aberta
                                  </button>
                                ) : (
                                  matItem && (
                                    <button
                                      type="button"
                                      onClick={() => abrirModalAlteracao(matItem)}
                                      disabled={!dados.disponivel}
                                      className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 text-xs font-semibold disabled:opacity-50 ${
                                        draft
                                          ? 'bg-[#9e5a08] text-white border-[#9e5a08]'
                                          : 'border-[#27564d]/30 bg-[#e9f1ee] text-[#1b3d37] hover:bg-[#dce8e4]'
                                      }`}
                                    >
                                      {draft ? 'Alteração marcada' : '+ Alteração'}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Resumo das novas alterações marcadas */}
          {Object.values(mudancas).length > 0 && (
            <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2">
              <h3 className="font-bold text-sm text-[#9e5a08]">
                Novas Alterações Prontas para Envio ({Object.values(mudancas).length})
              </h3>
              <div className="space-y-2">
                {Object.values(mudancas).map((m) => {
                  const ref = mapaTodosItensRecebiveis.get(m.itemId);
                  return (
                    <div
                      key={m.itemId}
                      className="bg-white border border-amber-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#14221f]">{ref?.nome || m.itemId}</p>
                        <p className="text-xs text-[#556b65]">
                          {m.tipo === 'QUANTIDADE' ? `Qtd encontrada: ${m.quantidade} • ` : ''}
                          {m.descricao} ({m.fotos.length} foto(s))
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => ref && setItemEditando(ref)}
                          className="min-h-[36px] rounded border border-[#d4deda] px-3 text-xs font-medium"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMudancas((prev) => {
                              const copy = { ...prev };
                              delete copy[m.itemId];
                              return copy;
                            })
                          }
                          className="min-h-[36px] rounded border border-red-200 text-[#a62626] px-3 text-xs font-medium"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Identificação e Envio Final */}
          <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4">
            <h3 className="font-bold text-base text-[#14221f] flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-[#27564d]" />
              5. Identificação e Envio do Recebimento
            </h3>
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
                  <option value="">Selecione seu nome / posto / BM...</option>
                  {dados.militares.map((m) => (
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
                  {dados.alas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !dados.disponivel || !militarId || !alaId}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-bold px-5 transition-colors disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? 'Gravando recebimento...' : 'Confirmar e Enviar Recebimento de Materiais'}
            </button>
          </section>
        </form>
      )}

      {/* Modal de alteração por exceção */}
      <Modal
        open={Boolean(itemEditando)}
        title={itemEditando ? `Registrar alteração — ${itemEditando.nome}` : ''}
        onClose={() => setItemEditando(null)}
      >
        {itemEditando && mudancas[itemEditando.id] && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                  Tipo de divergência
                </label>
                <select
                  value={mudancas[itemEditando.id].tipo}
                  onChange={(e) =>
                    setMudancas((prev) => ({
                      ...prev,
                      [itemEditando.id]: {
                        ...prev[itemEditando.id],
                        tipo: e.target.value as 'QUANTIDADE' | 'CONDICAO',
                      },
                    }))
                  }
                  disabled={itemEditando.tipoControle === 'CONSUMO'}
                  className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
                >
                  {itemEditando.tipoControle !== 'CONSUMO' && (
                    <option value="QUANTIDADE">Diferença de quantidade</option>
                  )}
                  <option value="CONDICAO">Avaria / Condição do material</option>
                </select>
              </div>

              {mudancas[itemEditando.id].tipo === 'QUANTIDADE' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                    Quantidade encontrada
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={99999}
                    value={mudancas[itemEditando.id].quantidade}
                    onChange={(e) =>
                      setMudancas((prev) => ({
                        ...prev,
                        [itemEditando.id]: { ...prev[itemEditando.id], quantidade: e.target.value },
                      }))
                    }
                    className="w-full min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                Descrição objetiva do problema
              </label>
              <textarea
                rows={3}
                maxLength={800}
                value={mudancas[itemEditando.id].descricao}
                onChange={(e) =>
                  setMudancas((prev) => ({
                    ...prev,
                    [itemEditando.id]: { ...prev[itemEditando.id], descricao: e.target.value },
                  }))
                }
                placeholder="Descreva o que foi encontrado durante a conferência..."
                className="w-full rounded-lg border border-[#d4deda] p-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                Ala de origem provável (opcional)
              </label>
              <select
                value={mudancas[itemEditando.id].origem}
                onChange={(e) =>
                  setMudancas((prev) => ({
                    ...prev,
                    [itemEditando.id]: { ...prev[itemEditando.id], origem: e.target.value },
                  }))
                }
                className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
              >
                <option value="NÃO IDENTIFICADA">Não identificada / Sem certeza</option>
                {dados?.alas.map((a) => (
                  <option key={a.id} value={a.nome}>
                    {a.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase text-[#556b65]">
                Fotos de evidência (JPEG compactado automaticamente)
              </label>
              <label className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-[#f4f7f5] px-4 text-sm font-medium cursor-pointer hover:bg-[#e6efec]">
                <Camera className="w-4 h-4 text-[#27564d]" />
                Anexar fotos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFotoMudanca(itemEditando.id, e.target.files)}
                />
              </label>
              {mudancas[itemEditando.id].fotos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {mudancas[itemEditando.id].fotos.map((f, idx) => (
                    <div key={idx} className="relative border border-[#d4deda] rounded-lg overflow-hidden">
                      <img src={f.dataUrl} alt={f.nome} className="w-full h-24 object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setMudancas((prev) => ({
                            ...prev,
                            [itemEditando.id]: {
                              ...prev[itemEditando.id],
                              fotos: prev[itemEditando.id].fotos.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="absolute top-1 right-1 bg-black/70 text-white rounded p-1"
                        aria-label="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMudancas((prev) => {
                    const copy = { ...prev };
                    delete copy[itemEditando.id];
                    return copy;
                  });
                  setItemEditando(null);
                }}
                className="min-h-[44px] rounded-lg border border-[#d4deda] px-4 text-sm font-medium"
              >
                Cancelar alteração
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = mudancas[itemEditando.id];
                  if (!d.descricao.trim()) {
                    setError('Informe a descrição da alteração antes de confirmar.');
                    return;
                  }
                  if (d.tipo === 'QUANTIDADE' && d.quantidade === '') {
                    setError('Informe a quantidade encontrada.');
                    return;
                  }
                  setItemEditando(null);
                }}
                className="min-h-[44px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-5 text-sm font-semibold"
              >
                Confirmar alteração
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Acautelamento P052 */}
      <Modal
        open={acautModalOpen}
        title="Registrar Acautelamento Visual"
        onClose={() => setAcautModalOpen(false)}
      >
        <form onSubmit={handleAcautelar} className="space-y-3">
          {(!militarId || !alaId) && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-[#9e5a08]">
              Selecione o militar e a ala no bloco de identificação (seção 5) ou abaixo antes de confirmar.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={militarId}
              onChange={(e) => setMilitarId(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
            >
              <option value="">Militar responsável...</option>
              {dados?.militares.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
            <select
              value={alaId}
              onChange={(e) => setAlaId(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
            >
              <option value="">Ala...</option>
              {dados?.alas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">Material</label>
            <select
              value={acautItemId}
              onChange={(e) => setAcautItemId(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
            >
              <option value="">Selecione o material...</option>
              {dados?.itens.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.grupo}] {i.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
              Descrição / Finalidade do acautelamento
            </label>
            <input
              type="text"
              maxLength={500}
              value={acautDesc}
              onChange={(e) => setAcautDesc(e.target.value)}
              placeholder="Ex.: Uso em instrução / manutenção..."
              className="w-full min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={acautSaving || !acautItemId || !acautDesc.trim() || !militarId || !alaId}
            className="min-h-[44px] w-full rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold disabled:opacity-50"
          >
            {acautSaving ? 'Salvando...' : 'Registrar Acautelamento'}
          </button>
        </form>
      </Modal>

      {/* Modal Lacre P053 */}
      <Modal
        open={Boolean(lacreModal)}
        title={lacreModal ? `Lacre do Conjunto — ${lacreModal.conjunto.nome}` : ''}
        onClose={() => setLacreModal(null)}
      >
        {lacreModal && (
          <div className="space-y-3">
            {lacreModal.atual && (
              <div className="rounded-lg bg-[#f4f7f5] border border-[#d4deda] p-3 text-sm">
                <p>
                  Lacre atual: <strong className="font-mono-num">#{lacreModal.atual.numero}</strong>
                </p>
                <p className="text-xs text-[#556b65]">
                  Registrado por {lacreModal.atual.militar} em {fmtDataHora(lacreModal.atual.quando)}
                </p>
              </div>
            )}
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
                {dados?.militares.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#556b65] mb-1">
                Número do novo lacre
              </label>
              <input
                type="text"
                maxLength={80}
                value={lacreNumero}
                onChange={(e) => setLacreNumero(e.target.value)}
                placeholder="Digite a numeração do lacre..."
                className="w-full min-h-[44px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {lacreModal.atual && (
                <button
                  type="button"
                  onClick={() => handleLacreSubmit('REMOVER')}
                  disabled={lacreSaving || !militarId}
                  className="min-h-[44px] rounded-lg border border-red-200 text-[#a62626] px-4 text-sm font-semibold disabled:opacity-50"
                >
                  Remover lacre atual
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLacreSubmit('REGISTRAR')}
                disabled={lacreSaving || !militarId || !lacreNumero.trim()}
                className="min-h-[44px] flex-1 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-sm font-semibold disabled:opacity-50"
              >
                {lacreSaving ? 'Salvando...' : lacreModal.atual ? 'Substituir lacre' : 'Registrar lacre'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Lazy Foto */}
      <Modal
        open={Boolean(fotoModal)}
        title={fotoModal?.titulo || 'Visualização de foto'}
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
