import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  aplicarPrefixoAdminCiente,
  contemTagAdminCiente,
  contemTagLegadaComandoCiente,
  diaCivilBrt,
  gerarUid,
  intervaloUtcDiaBrt,
  itemAtivo,
  p057DepoisMarco,
  sanitizeFirestoreData,
  sha256Hex,
  substituirTagLegadaPorAdminCiente,
  tituloExibicao,
  VIATURA_ITENS_PADRAO,
} from '../lib/formatters';
import type {
  AcautelamentoRecord,
  AdminDirectoryEntry,
  AlaRecord,
  AlteracaoMaterialRecord,
  AnexoRecord,
  AuditoriaRecord,
  DocumentoLinkRecord,
  FotoOficialRecord,
  GeralHistRecord,
  GeralRecord,
  HistSituacaoRecord,
  ItemMovRecord,
  LacreRecord,
  LoteMovRecord,
  ManutencaoItemConfig,
  ManutencaoItemKey,
  MaterialItem,
  MilitarRecord,
  PublicOptionsCache,
  RecebimentoRecord,
  SituacaoUnidadeRecord,
  TransferenciaRecord,
  UnidadeCategoria,
  UnidadeRecord,
  VerificacaoMaterialRecord,
  VersaoMapaRecord,
  ViaturaAcompRecord,
  ViaturaCheckItem,
  ViaturaManutencaoRecord,
  ViaturaOcorrenciaRecord,
} from '../types/domain';
import { BUILTIN_LINKS_PADRAO, carregarOpcoesPublicas, invalidarCachePublico } from './publicService';

export const BOOT_ADMIN_EMAIL = 'mapacargabombeirosaraguari@gmail.com';

async function getAdminAuth(): Promise<{ email: string; token: string }> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !user.email) {
    throw new Error('Faça login administrativo com e-mail verificado.');
  }
  const email = user.email.trim().toLowerCase();
  const isBoot = email === BOOT_ADMIN_EMAIL;
  if (!user.emailVerified && !isBoot) {
    throw new Error(
      'Seu e-mail ainda não foi verificado. Clique no link de confirmação enviado para sua caixa de entrada e clique em "Já verifiquei meu e-mail".'
    );
  }
  const token = await user.getIdToken();
  return { email, token };
}

export async function verificarPermissaoAdminAtual(): Promise<{
  isAdmin: boolean;
  email: string | null;
  emailVerified: boolean;
  motivo?: string;
}> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !user.email) {
    return { isAdmin: false, email: null, emailVerified: false };
  }
  const email = user.email.trim().toLowerCase();
  const isBoot = email === BOOT_ADMIN_EMAIL;
  if (isBoot) {
    return { isAdmin: true, email, emailVerified: true };
  }
  if (!user.emailVerified) {
    return {
      isAdmin: false,
      email,
      emailVerified: false,
      motivo: 'E-mail aguardando verificação.',
    };
  }
  try {
    const snap = await getDoc(doc(db, 'admin_directory', email));
    if (snap.exists() && (snap.data() as AdminDirectoryEntry).active === true) {
      return { isAdmin: true, email, emailVerified: true };
    }
    return {
      isAdmin: false,
      email,
      emailVerified: true,
      motivo: 'E-mail não cadastrado ou inativo no diretório administrativo.',
    };
  } catch (err) {
    return {
      isAdmin: false,
      email,
      emailVerified: true,
      motivo: err instanceof Error ? err.message : 'Sem permissão administrativa.',
    };
  }
}

async function fetchBackendAdmin<T>(url: string, options?: RequestInit): Promise<T> {
  const { token } = await getAdminAuth();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options?.headers || {}),
    },
  });
  const json = (await res.json()) as { ok: boolean; data?: T; message?: string };
  if (!res.ok || !json.ok) {
    throw new Error(json.message || 'Erro ao comunicar com o servidor administrativo.');
  }
  return json.data as T;
}

export async function sincronizarOpcoesPublicas(): Promise<PublicOptionsCache> {
  const [unidadesSnap, militaresSnap, alasSnap, p058OcultarSnap, p057Snap] = await Promise.all([
    getDocs(collection(db, 'unidades')),
    getDocs(collection(db, 'militares')),
    getDocs(collection(db, 'alas')),
    getDoc(doc(db, 'config', 'P058_OCULTAR')),
    getDoc(doc(db, 'config', 'P057_INICIO_HISTORICO_ISO')),
  ]);

  const unidades = unidadesSnap.docs
    .map((d) => d.data() as UnidadeRecord)
    .sort((a, b) => Number(a.ordem || 999) - Number(b.ordem || 999));

  const militares = militaresSnap.docs
    .map((d) => d.data() as MilitarRecord)
    .filter((m) => m.ativo === 'SIM')
    .sort((a, b) => Number(a.posicao || 9999) - Number(b.posicao || 9999))
    .map((m) => ({ id: m.id, nome: m.nome }));

  const alas = alasSnap.docs
    .map((d) => d.data() as AlaRecord)
    .filter((a) => a.ativo === 'SIM')
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    .map((a) => ({ id: a.id, nome: a.nome }));

  const p058Oculto =
    p058OcultarSnap.exists() && String(p058OcultarSnap.data()?.valor || '').toUpperCase() === 'SIM';
  const p058Enabled = !p058Oculto;
  const p057Marco = p057Snap.exists() ? String(p057Snap.data()?.valor || '') : '';

  const cache: PublicOptionsCache = {
    unidades,
    militares,
    alas,
    p058Enabled,
    p058Oculto,
    p057Marco,
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, 'public_meta', 'options'), cache);
  invalidarCachePublico();
  return cache;
}

const ADMIN_CACHE_TTL_MS = 20_000;
const adminVersaoCache = new Map<string, { data: VersaoMapaRecord; ts: number }>();
const adminVersaoInflight = new Map<string, Promise<VersaoMapaRecord>>();

export function invalidarCacheAdmin(unidadeId?: string) {
  invalidarCachePublico(unidadeId);
  if (unidadeId) {
    adminVersaoCache.delete(`versoes:${unidadeId}`);
    adminVersaoCache.delete(`versoes_viatura:${unidadeId}`);
  } else {
    adminVersaoCache.clear();
  }
}

async function lerTodasVersoesUnidade(colecao: 'versoes' | 'versoes_viatura', unidade: string) {
  const snap = await getDocs(query(collection(db, colecao), where('unidade', '==', unidade), limit(300)));
  const arr = snap.docs.map((d) => d.data() as VersaoMapaRecord);
  arr.sort((a, b) => Number(a.numero) - Number(b.numero) || String(a.criado_em).localeCompare(String(b.criado_em)));
  if (arr.length) {
    adminVersaoCache.set(`${colecao}:${unidade}`, { data: arr[arr.length - 1], ts: Date.now() });
  }
  return arr;
}

async function lerUltimaVersao(
  colecao: 'versoes' | 'versoes_viatura',
  unidade: string,
  forceRefresh = false
) {
  const key = `${colecao}:${unidade}`;
  if (!forceRefresh) {
    const cached = adminVersaoCache.get(key);
    if (cached && Date.now() - cached.ts < ADMIN_CACHE_TTL_MS) {
      return cached.data;
    }
    const inflight = adminVersaoInflight.get(key);
    if (inflight) return inflight;
  }
  const promise = (async () => {
    const arr = await lerTodasVersoesUnidade(colecao, unidade);
    if (!arr.length) throw new Error(`Ainda não existe mapa para ${unidade}.`);
    const latest = arr[arr.length - 1];
    adminVersaoCache.set(key, { data: latest, ts: Date.now() });
    return latest;
  })();
  adminVersaoInflight.set(key, promise);
  try {
    return await promise;
  } finally {
    adminVersaoInflight.delete(key);
  }
}

function validarTextoAdmin(value: unknown, max: number, required: boolean, campo = 'campo'): string {
  const s = String(value ?? '').trim();
  if (required && !s) throw new Error(`Preencha o campo obrigatório: ${campo}.`);
  if (s.length > max) throw new Error(`Texto excede o máximo (${max} caracteres) em ${campo}.`);
  return s;
}

function validarVinculosMateriais(itens: MaterialItem[]) {
  const byId = new Map(itens.map((x) => [x.id, x]));
  for (const x of itens) {
    if (!x.conjuntoId) continue;
    const pai = byId.get(x.conjuntoId);
    if (!pai || pai.ehConjunto !== true || !itemAtivo(pai)) {
      throw new Error('Conjunto pai inexistente ou inativo.');
    }
    if (x.id === pai.id || pai.conjuntoId) {
      throw new Error('Não é permitido conjunto dentro de conjunto.');
    }
    if (x.grupo !== pai.grupo) {
      throw new Error('Material e conjunto devem permanecer no mesmo compartimento.');
    }
  }
}

// ============================================================
// 1. IMPORTAÇÃO OFICIAL & BACKUP ANUAL (Servidor autenticado)
// ============================================================

export interface ImportPreviewResult {
  alreadyImported: boolean;
  migrationStatus?: { imported_at: string; imported_by: string; total_records: number };
  summary: {
    totalSheets: number;
    totalDataRows: number;
    totalFirestoreDocs: number;
    collections: Record<string, number>;
    warnings: string[];
  };
  sheets: {
    file: string;
    sheetName: string;
    rowCount: number;
    declaredCount: number;
    sha256: string;
  }[];
}

export async function obterPreviaImportacaoAdmin(): Promise<ImportPreviewResult> {
  return fetchBackendAdmin<ImportPreviewResult>('/api/admin/import-preview');
}

export async function executarImportacaoOficialAdmin(force = false) {
  return fetchBackendAdmin<{
    alreadyImported: boolean;
    summary?: ImportPreviewResult['summary'];
    importedAt?: string;
  }>('/api/admin/import-legacy', {
    method: 'POST',
    body: JSON.stringify({ force }),
  });
}

export async function baixarBackupCompletoAdmin(): Promise<{
  exportedAt: string;
  sha256: string;
  counts: Record<string, number>;
  backup: unknown;
}> {
  return fetchBackendAdmin('/api/admin/backup-export');
}

// ============================================================
// 2. PAINEL DE PENDÊNCIAS (MATERIAIS, VIATURAS E GERAIS)
// ============================================================

export const MANUTENCAO_ITENS_META: Record<
  ManutencaoItemKey,
  { titulo: string; limiteKmPadrao: number; limiteDiasPadrao: number; avisoKmPadrao: number; avisoDiasPadrao: number }
> = {
  OLEO: {
    titulo: 'Troca de óleo do motor',
    limiteKmPadrao: 10000,
    limiteDiasPadrao: 180,
    avisoKmPadrao: 1000,
    avisoDiasPadrao: 15,
  },
  ARREFECIMENTO: {
    titulo: 'Fluido de arrefecimento',
    limiteKmPadrao: 30000,
    limiteDiasPadrao: 365,
    avisoKmPadrao: 2000,
    avisoDiasPadrao: 20,
  },
  BATERIA: {
    titulo: 'Troca de bateria',
    limiteKmPadrao: 0,
    limiteDiasPadrao: 730,
    avisoKmPadrao: 0,
    avisoDiasPadrao: 30,
  },
};

export interface AlertaManutencaoAdmin {
  unidade: string;
  unidadeNome: string;
  item: ManutencaoItemKey;
  tituloItem: string;
  status: 'VENCIDO' | 'PROXIMO';
  motivo: string;
  hodometroAtual: number | null;
  kmRestantes: number | null;
  diasRestantes: number | null;
}

export interface ManutencaoItemStatus {
  item: ManutencaoItemKey;
  titulo: string;
  config: ManutencaoItemConfig;
  status: 'OK' | 'PROXIMO' | 'VENCIDO' | 'SEM_CONFIG';
  motivo: string;
  kmRodados: number | null;
  kmRestantes: number | null;
  diasPassados: number | null;
  diasRestantes: number | null;
}

export interface ViaturaManutencaoResumo {
  unidade: UnidadeRecord;
  ultimoHodometro: number | null;
  ultimoHodometroEm: string;
  ultimoHodometroPor: string;
  atualizadoEm: string;
  itens: Record<ManutencaoItemKey, ManutencaoItemStatus>;
}

function avaliarItemManutencao(
  key: ManutencaoItemKey,
  cfg: ManutencaoItemConfig | undefined,
  hodometroAtual: number | null
): ManutencaoItemStatus {
  const meta = MANUTENCAO_ITENS_META[key];
  const conf: ManutencaoItemConfig = {
    ultima_data: cfg?.ultima_data || '',
    ultimo_km: cfg?.ultimo_km ?? null,
    limite_km: cfg?.limite_km ?? null,
    limite_dias: cfg?.limite_dias ?? null,
    aviso_antes_km: cfg?.aviso_antes_km ?? null,
    aviso_antes_dias: cfg?.aviso_antes_dias ?? null,
    observacao: cfg?.observacao || '',
  };

  let kmRodados: number | null = null;
  let kmRestantes: number | null = null;
  let diasPassados: number | null = null;
  let diasRestantes: number | null = null;

  let statusKm: 'OK' | 'PROXIMO' | 'VENCIDO' | null = null;
  let statusDias: 'OK' | 'PROXIMO' | 'VENCIDO' | null = null;
  const motivos: string[] = [];

  if (
    typeof conf.ultimo_km === 'number' &&
    typeof conf.limite_km === 'number' &&
    conf.limite_km > 0 &&
    hodometroAtual !== null
  ) {
    kmRodados = Math.max(0, hodometroAtual - conf.ultimo_km);
    kmRestantes = conf.limite_km - kmRodados;
    const avisoKm =
      typeof conf.aviso_antes_km === 'number' && conf.aviso_antes_km >= 0
        ? conf.aviso_antes_km
        : Math.round(conf.limite_km * 0.1);
    if (kmRestantes <= 0) {
      statusKm = 'VENCIDO';
      motivos.push(
        kmRestantes === 0
          ? `Atingiu o limite de ${conf.limite_km.toLocaleString('pt-BR')} km`
          : `Excedeu ${Math.abs(kmRestantes).toLocaleString('pt-BR')} km do limite`
      );
    } else if (kmRestantes <= avisoKm) {
      statusKm = 'PROXIMO';
      motivos.push(`Faltam ${kmRestantes.toLocaleString('pt-BR')} km`);
    } else {
      statusKm = 'OK';
    }
  }

  if (
    conf.ultima_data &&
    /^\d{4}-\d{2}-\d{2}$/.test(conf.ultima_data) &&
    typeof conf.limite_dias === 'number' &&
    conf.limite_dias > 0
  ) {
    const baseMs = Date.parse(`${conf.ultima_data}T12:00:00Z`);
    if (Number.isFinite(baseMs)) {
      diasPassados = Math.max(0, Math.floor((Date.now() - baseMs) / 86400000));
      diasRestantes = conf.limite_dias - diasPassados;
      const avisoDias =
        typeof conf.aviso_antes_dias === 'number' && conf.aviso_antes_dias >= 0
          ? conf.aviso_antes_dias
          : Math.max(7, Math.round(conf.limite_dias * 0.1));
      if (diasRestantes <= 0) {
        statusDias = 'VENCIDO';
        motivos.push(
          diasRestantes === 0
            ? `Vence hoje (${conf.limite_dias} dias)`
            : `Vencido há ${Math.abs(diasRestantes)} dia(s)`
        );
      } else if (diasRestantes <= avisoDias) {
        statusDias = 'PROXIMO';
        motivos.push(`Faltam ${diasRestantes} dia(s)`);
      } else {
        statusDias = 'OK';
      }
    }
  }

  let status: ManutencaoItemStatus['status'] = 'SEM_CONFIG';
  if (statusKm === 'VENCIDO' || statusDias === 'VENCIDO') {
    status = 'VENCIDO';
  } else if (statusKm === 'PROXIMO' || statusDias === 'PROXIMO') {
    status = 'PROXIMO';
  } else if (statusKm === 'OK' || statusDias === 'OK' || conf.ultima_data || typeof conf.ultimo_km === 'number') {
    status = 'OK';
  }

  return {
    item: key,
    titulo: meta.titulo,
    config: conf,
    status,
    motivo: motivos.join(' • ') || (status === 'OK' ? 'Em dia' : 'Não configurado'),
    kmRodados,
    kmRestantes,
    diasPassados,
    diasRestantes,
  };
}

export interface PainelPendenciasAdmin {
  pendentesMateriais: {
    id: string;
    unidade: string;
    unidadeNome: string;
    versaoId: string;
    itemId: string;
    itemNome: string;
    grupo: string;
    conjuntoId?: string;
    conjuntoNome?: string;
    ehConjunto?: boolean;
    componentesVinculadosCount?: number;
    observacaoOficialAtual: string;
    condicaoAtual: string;
    quantidadeOficial: number | null;
    tipo: 'QUANTIDADE' | 'CONDICAO';
    quantidade: string;
    quantidadeRecente: string;
    descricao: string;
    descricaoRecente: string;
    origin: string;
    criadoEm: string;
    atualizadoEm: string;
    verificacoes: number;
    fotos: { id: string; nome?: string; origem?: string }[];
  }[];
  pendentesViatura: {
    id: string;
    unidade: string;
    viatura: string;
    item: string;
    descricao: string;
    quando: string;
    atualizadoEm: string;
    versaoId: string;
    observacaoAtual: string;
    militar: string;
    ala: string;
    acompanhamentos: number;
    ultimaConfirmacao: { resultado: string; observacao: string; quando: string } | null;
    fotos: { id: string; origem?: string }[];
  }[];
  geraisPendentes: {
    id: string;
    unidade: string;
    nomeUnidade: string;
    modalidade: 'MATERIAIS' | 'VIATURA';
    texto: string;
    quando: string;
    atualizadoEm: string;
    militar: string;
    ala: string;
    status: string;
  }[];
  geraisOficiais: {
    id: string;
    unidade: string;
    nomeUnidade: string;
    modalidade: 'MATERIAIS' | 'VIATURA';
    texto: string;
    quando: string;
    atualizadoEm: string;
    militar: string;
    ala: string;
    status: string;
  }[];
  cientesMateriais: {
    unidade: string;
    unidadeNome: string;
    itemId: string;
    itemNome: string;
    grupo: string;
    conjuntoNome?: string;
    observacaoOficial: string;
    quantidade: number | null;
    versaoNumero: number;
  }[];
  cientesViatura: {
    unidade: string;
    viatura: string;
    itemId: string;
    item: string;
    observacaoOficial: string;
    versaoNumero: number;
  }[];
  legadosComandoCienteCount: number;
  alertasManutencao: AlertaManutencaoAdmin[];
  unidades: UnidadeRecord[];
  gruposPorUnidade: Record<string, string[]>;
  versoes: Record<string, number>;
  revisao: number;
}

export async function carregarPainelAdmin(): Promise<PainelPendenciasAdmin> {
  await getAdminAuth();
  try {
    const [unidadesSnap, altPendSnap, ocoAbertasSnap, geraisAllSnap, manutSnap, vtrRecSnap, cfgSnap] = await Promise.all([
      getDocs(collection(db, 'unidades')),
      getDocs(query(collection(db, 'alteracoes'), where('status', '==', 'PENDENTE'), limit(400))),
      getDocs(query(collection(db, 'viatura_ocorrencias'), where('status', '==', 'ABERTA'), limit(400))),
      getDocs(query(collection(db, 'gerais'), where('status', 'in', ['PENDENTE', 'APROVADA']), limit(300))),
      getDocs(query(collection(db, 'viatura_manutencao'), limit(100))),
      getDocs(query(collection(db, 'viatura_recebimentos'), where('status', '==', 'ENVIADO'), limit(250))),
      getDocs(query(collection(db, 'config'), limit(200))),
    ]);

    const unidades = unidadesSnap.docs
      .map((d) => d.data() as UnidadeRecord)
      .sort((a, b) => Number(a.ordem || 999) - Number(b.ordem || 999));
    const unidadeNome = Object.fromEntries(unidades.map((u) => [u.id, u.nome]));

    const extrasGruposPorUnidade: Record<string, string[]> = {};
    cfgSnap.docs.forEach((d) => {
      const id = d.id;
      if (id.startsWith('P036_COMPARTIMENTOS_')) {
        const uid = id.slice('P036_COMPARTIMENTOS_'.length);
        try {
          const parsed = JSON.parse(String(d.data()?.valor || '[]'));
          if (Array.isArray(parsed)) {
            extrasGruposPorUnidade[uid] = parsed.map((x) => String(x).trim()).filter(Boolean);
          }
        } catch {
          // ignore malformed config
        }
      }
    });

    const mapasMat: Record<string, VersaoMapaRecord> = {};
    const mapasVtr: Record<string, VersaoMapaRecord> = {};

    await Promise.all(
      unidades
        .filter((u) => u.ativo && !u.oculto)
        .map(async (u) => {
          if (u.materiais) {
            try {
              mapasMat[u.id] = await lerUltimaVersao('versoes', u.id);
            } catch {
              // skip unit without snapshot
            }
          }
          if (u.viatura) {
            try {
              mapasVtr[u.id] = await lerUltimaVersao('versoes_viatura', u.id);
            } catch {
              // skip
            }
          }
        })
    );

    const gruposPorUnidade: Record<string, string[]> = {};
    Object.entries(mapasMat).forEach(([uid, v]) => {
      const fromItens = (v.itens as MaterialItem[])
        .map((i) => String(i.grupo || '').trim())
        .filter(Boolean);
      const extras = extrasGruposPorUnidade[uid] || [];
      gruposPorUnidade[uid] = [...new Set([...fromItens, ...extras])].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      );
    });

    const pendentesMateriais = altPendSnap.docs
      .map((d) => d.data() as AlteracaoMaterialRecord)
      .map((a) => {
        const mapa = mapasMat[a.unidade_atual];
        const itensMapa = (mapa?.itens as MaterialItem[]) || [];
        const ref = itensMapa.find((i) => i.id === a.item_id);
        const conjPai = ref?.conjuntoId
          ? itensMapa.find((i) => i.id === ref.conjuntoId)
          : undefined;
        const componentesVinculadosCount = ref?.ehConjunto
          ? itensMapa.filter((i) => i.conjuntoId === ref.id && itemAtivo(i)).length
          : 0;
        const atualizadoEm = a.ultima_verificacao_em || a.criado_em;
        const hasMudou = a.ultimo_resultado === 'MUDOU' && a.ultima_observacao;
        return {
          id: a.id,
          unidade: a.unidade_atual,
          unidadeNome: unidadeNome[a.unidade_atual] || a.unidade_atual,
          versaoId: mapa?.id || '',
          itemId: a.item_id,
          itemNome: ref ? ref.nome : a.item_id,
          grupo: ref?.grupo || '',
          conjuntoId: ref?.conjuntoId || '',
          conjuntoNome: conjPai?.nome || '',
          ehConjunto: ref?.ehConjunto === true,
          componentesVinculadosCount,
          observacaoOficialAtual: ref?.observacaoOficial || '',
          condicaoAtual: ref?.condicao || 'SEM_REGISTRO',
          quantidadeOficial: ref ? ref.quantidade : null,
          tipo: a.tipo,
          quantidade: a.quantidade_encontrada,
          quantidadeRecente:
            hasMudou && a.ultima_quantidade ? a.ultima_quantidade : a.quantidade_encontrada,
          descricao: a.descricao_original,
          descricaoRecente: hasMudou ? String(a.ultima_observacao) : '',
          origin: a.origem_ala,
          criadoEm: a.criado_em,
          atualizadoEm,
          verificacoes: Number(a.verificacoes_count || 0),
          fotos: (a.fotos || []).map((f) => ({ id: f.id, nome: f.nome, origem: f.origem })),
        };
      })
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

    const ocos = ocoAbertasSnap.docs.map((d) => d.data() as ViaturaOcorrenciaRecord);
    const recIds = [
      ...new Set(
        ocos
          .map((o) => o.recebimento_id)
          .filter((id) => Boolean(id) && !String(id).startsWith('ADMIN'))
      ),
    ];
    const recMap: Record<string, RecebimentoRecord> = {};
    for (let i = 0; i < recIds.length; i += 30) {
      const chunk = recIds.slice(i, i + 30);
      const snap = await getDocs(
        query(collection(db, 'viatura_recebimentos'), where('id', 'in', chunk), limit(50))
      );
      snap.docs.forEach((d) => {
        const r = d.data() as RecebimentoRecord;
        recMap[r.id] = r;
      });
    }

    const nomeVtrItem = Object.fromEntries(VIATURA_ITENS_PADRAO.map((i) => [i.id, i.nome]));
    const pendentesViatura = ocos
      .map((o) => {
        const rec = recMap[o.recebimento_id];
        const isAdminConv = String(o.recebimento_id || '').startsWith('ADMIN');
        const ver = mapasVtr[o.unidade];
        const it = ver
          ? (ver.itens as ViaturaCheckItem[]).find((x) => x.id === o.item_id)
          : undefined;
        const atualizadoEm = o.ultima_confirmacao_em || o.criado_em;
        return {
          id: o.id,
          unidade: o.unidade,
          viatura: unidadeNome[o.unidade] || o.unidade,
          item: nomeVtrItem[o.item_id] || o.item_id,
          descricao: o.descricao_original,
          quando: o.criado_em,
          atualizadoEm,
          versaoId: ver?.id || '',
          observacaoAtual: it?.observacaoOficial || '',
          militar: rec?.militar_nome || (isAdminConv ? 'Administração' : ''),
          ala: rec?.ala_nome || (isAdminConv ? 'Administrativo' : ''),
          acompanhamentos: Number(o.acompanhamentos_count || 0),
          ultimaConfirmacao: o.ultima_confirmacao_resultado
            ? {
                resultado: o.ultima_confirmacao_resultado,
                observacao: o.ultima_confirmacao_obs || '',
                quando: o.ultima_confirmacao_em || '',
              }
            : null,
          fotos: (o.fotos || []).map((f) => ({ id: f.id, origem: f.origem })),
        };
      })
      .sort((a, b) => b.quando.localeCompare(a.quando));

    const geraisDocs = geraisAllSnap.docs.map((d) => d.data() as GeralRecord);
    const convGeral = (g: GeralRecord) => ({
      id: g.id,
      unidade: g.unidade,
      nomeUnidade: unidadeNome[g.unidade] || g.unidade,
      modalidade: g.modalidade,
      texto: g.texto_atual,
      quando: g.criado_em,
      atualizadoEm: g.atualizado_em,
      militar: g.militar_nome,
      ala: g.ala_nome,
      status: g.status,
    });

    const geraisPendentes = geraisDocs
      .filter((g) => g.status === 'PENDENTE')
      .map(convGeral)
      .sort((a, b) => b.quando.localeCompare(a.quando));
    const geraisOficiais = geraisDocs
      .filter((g) => g.status === 'APROVADA')
      .map(convGeral)
      .sort((a, b) => b.quando.localeCompare(a.quando));

    const revisao = Object.values(mapasMat).reduce(
      (acc, v) =>
        acc +
        (v.itens as MaterialItem[]).filter((x) => x.revisao === 'REVISAR' && itemAtivo(x)).length,
      0
    );

    const versoes = Object.fromEntries(
      Object.entries(mapasMat).map(([u, v]) => [u, Number(v.numero)])
    );

    let legadosComandoCienteCount = 0;

    const cientesMateriais: PainelPendenciasAdmin['cientesMateriais'] = [];
    Object.entries(mapasMat).forEach(([uid, v]) => {
      const itensMapa = (v.itens as MaterialItem[]) || [];
      const byId = new Map(itensMapa.map((x) => [x.id, x]));
      itensMapa.forEach((it) => {
        if (!itemAtivo(it) || it.oculto) return;
        const obs = String(it.observacaoOficial || '').trim();
        if (!obs) return;
        if (contemTagLegadaComandoCiente(obs)) legadosComandoCienteCount += 1;
        if (contemTagAdminCiente(obs)) {
          const conjPai = it.conjuntoId ? byId.get(it.conjuntoId) : undefined;
          cientesMateriais.push({
            unidade: uid,
            unidadeNome: unidadeNome[uid] || uid,
            itemId: it.id,
            itemNome: it.nome,
            grupo: it.grupo || '',
            conjuntoNome: conjPai?.nome || '',
            observacaoOficial: obs,
            quantidade: it.quantidade ?? null,
            versaoNumero: Number(v.numero),
          });
        }
      });
    });
    cientesMateriais.sort(
      (a, b) =>
        a.unidadeNome.localeCompare(b.unidadeNome, 'pt-BR') ||
        a.grupo.localeCompare(b.grupo, 'pt-BR') ||
        a.itemNome.localeCompare(b.itemNome, 'pt-BR')
    );

    const cientesViatura: PainelPendenciasAdmin['cientesViatura'] = [];
    Object.entries(mapasVtr).forEach(([uid, v]) => {
      const itensVtr = (v.itens as ViaturaCheckItem[]) || [];
      itensVtr.forEach((it) => {
        const obs = String(it.observacaoOficial || '').trim();
        if (!obs) return;
        if (contemTagLegadaComandoCiente(obs)) legadosComandoCienteCount += 1;
        if (contemTagAdminCiente(obs)) {
          cientesViatura.push({
            unidade: uid,
            viatura: unidadeNome[uid] || uid,
            itemId: it.id,
            item: nomeVtrItem[it.id] || it.nome,
            observacaoOficial: obs,
            versaoNumero: Number(v.numero),
          });
        }
      });
    });
    cientesViatura.sort(
      (a, b) =>
        a.viatura.localeCompare(b.viatura, 'pt-BR') || a.item.localeCompare(b.item, 'pt-BR')
    );

    geraisDocs.forEach((g) => {
      if (contemTagLegadaComandoCiente(g.texto_atual)) {
        legadosComandoCienteCount += 1;
      }
    });

    const manutByUnit = new Map<string, ViaturaManutencaoRecord>();
    manutSnap.docs.forEach((d) => {
      const m = d.data() as ViaturaManutencaoRecord;
      manutByUnit.set(m.unidade, m);
    });
    const ultKmMap = new Map<string, { km: number; quando: string }>();
    manutByUnit.forEach((m, unId) => {
      if (typeof m.ultimo_hodometro === 'number') {
        ultKmMap.set(unId, { km: m.ultimo_hodometro, quando: m.ultimo_hodometro_em || m.atualizado_em });
      }
    });
    vtrRecSnap.docs
      .map((d) => d.data() as RecebimentoRecord)
      .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
      .forEach((r) => {
        if (typeof r.hodometro === 'number' && Number.isFinite(r.hodometro)) {
          const prev = ultKmMap.get(r.unidade);
          if (!prev || String(r.criado_em) >= prev.quando || r.hodometro > prev.km) {
            ultKmMap.set(r.unidade, { km: r.hodometro, quando: r.criado_em });
          }
        }
      });

    const alertasManutencao: AlertaManutencaoAdmin[] = [];
    unidades
      .filter((u) => u.viatura && u.ativo && !u.oculto)
      .forEach((u) => {
        const man = manutByUnit.get(u.id);
        const kmAtual = ultKmMap.get(u.id)?.km ?? null;
        (['OLEO', 'ARREFECIMENTO', 'BATERIA'] as const).forEach((key) => {
          const av = avaliarItemManutencao(key, man?.itens?.[key], kmAtual);
          if (av.status === 'VENCIDO' || av.status === 'PROXIMO') {
            alertasManutencao.push({
              unidade: u.id,
              unidadeNome: u.nome,
              item: key,
              tituloItem: av.titulo,
              status: av.status,
              motivo: av.motivo,
              hodometroAtual: kmAtual,
              kmRestantes: av.kmRestantes,
              diasRestantes: av.diasRestantes,
            });
          }
        });
      });
    alertasManutencao.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'VENCIDO' ? -1 : 1;
      return a.unidadeNome.localeCompare(b.unidadeNome, 'pt-BR');
    });

    return {
      pendentesMateriais,
      pendentesViatura,
      geraisPendentes,
      geraisOficiais,
      cientesMateriais,
      cientesViatura,
      legadosComandoCienteCount,
      alertasManutencao,
      unidades,
      gruposPorUnidade,
      versoes,
      revisao,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_painel');
  }
}

export async function aprovarAlteracaoMaterialAdmin(payload: {
  id: string;
  descricao: string;
  quantidade?: number | string | null;
  atualizadoEm: string;
  grupo?: string;
  limparObservacao?: boolean;
  desativarItem?: boolean;
  incorporarAdminCiente?: boolean;
}): Promise<{ versao: string; numero: number }> {
  const { email } = await getAdminAuth();
  const incorporarCiente = payload.incorporarAdminCiente === true;
  const limparObs = incorporarCiente ? false : payload.limparObservacao === true;
  const desativarItem = incorporarCiente ? false : payload.desativarItem === true;
  const altSnap = await getDoc(doc(db, 'alteracoes', payload.id));
  if (!altSnap.exists()) throw new Error('Alteração não encontrada.');
  const a = altSnap.data() as AlteracaoMaterialRecord;
  if (a.status !== 'PENDENTE') throw new Error('Alteração já analisada.');

  const textoBase = incorporarCiente
    ? String(payload.descricao || '').trim() ||
      String(a.ultima_observacao || a.descricao_original || '').trim()
    : payload.descricao;

  const descr = limparObs
    ? ''
    : incorporarCiente
      ? validarTextoAdmin(
          aplicarPrefixoAdminCiente(textoBase, 800),
          800,
          true,
          'observação com ciência'
        )
      : validarTextoAdmin(textoBase, 800, false, 'descrição oficial');

  if (a.tipo === 'CONDICAO' && !limparObs && !desativarItem && !descr) {
    throw new Error('Para aprovar uma avaria, descreva a condição oficial visível no mapa ou marque como solucionada.');
  }

  const verSnap = await getDocs(
    query(collection(db, 'verificacoes'), where('alteracao_id', '==', a.id), limit(200))
  );
  const vers = verSnap.docs
    .map((d) => d.data() as VerificacaoMaterialRecord)
    .sort((x, y) => String(x.criado_em).localeCompare(String(y.criado_em)));
  const atualizadoReal = vers.length ? vers[vers.length - 1].criado_em : a.criado_em;
  if (String(payload.atualizadoEm) !== String(atualizadoReal)) {
    throw new Error('A alteração recebeu uma nova verificação. Atualize o painel antes de aprovar.');
  }

  const versao = await lerUltimaVersao('versoes', a.unidade_atual);
  const newItems: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const alvo = newItems.find((x) => x.id === a.item_id);
  if (!alvo) throw new Error('O material não existe mais na versão atual.');

  const antes = {
    quantidade: alvo.quantidade ?? null,
    condicao: alvo.condicao ?? 'SEM_REGISTRO',
    obs: alvo.observacaoOficial ?? '',
    grupo: alvo.grupo ?? '',
    ativo: String(alvo.ativo ?? 'SIM'),
  };

  if (payload.grupo !== undefined) {
    const novoGrupo = validarTextoAdmin(payload.grupo, 110, true, 'compartimento');
    if (novoGrupo !== alvo.grupo) {
      alvo.grupo = novoGrupo;
      if (alvo.ehConjunto) {
        newItems.filter((x) => x.conjuntoId === alvo.id).forEach((x) => {
          x.grupo = novoGrupo;
        });
      }
      validarVinculosMateriais(newItems);
    }
  }

  if (a.tipo === 'QUANTIDADE') {
    const confMudou = vers.filter((v) => v.resultado === 'MUDOU');
    const lastMudou = confMudou.length ? confMudou[confMudou.length - 1] : null;
    let q: unknown = a.quantidade_encontrada;
    if (lastMudou && lastMudou.quantidade_encontrada) q = lastMudou.quantidade_encontrada;
    if (payload.quantidade !== null && payload.quantidade !== undefined && payload.quantidade !== '') {
      q = payload.quantidade;
    }
    const n = Number(q);
    if (!Number.isInteger(n) || n < 0 || n > 99999) {
      throw new Error('Quantidade oficial inválida.');
    }
    alvo.quantidade = n;
  } else if (a.tipo === 'CONDICAO') {
    alvo.condicao = limparObs ? 'CONFORME' : 'COM_ALTERACAO';
  }
  alvo.observacaoOficial = descr;

  if (desativarItem) {
    if (newItems.some((x) => x.conjuntoId === alvo.id && itemAtivo(x))) {
      throw new Error('Este conjunto possui componentes ativos vinculados. Desvincule-os no Catálogo antes de desativar.');
    }
    alvo.ativo = 'NAO';
  }

  const depois = {
    quantidade: alvo.quantidade ?? null,
    condicao: alvo.condicao ?? 'SEM_REGISTRO',
    obs: alvo.observacaoOficial ?? '',
    grupo: alvo.grupo ?? '',
    ativo: String(alvo.ativo ?? 'SIM'),
  };

  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const novaVersao: VersaoMapaRecord = sanitizeFirestoreData({
    id: verId,
    unidade: a.unidade_atual,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    referencia_id: a.id,
    itens: newItems,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes', verId), novaVersao);
  batch.update(
    doc(db, 'alteracoes', a.id),
    sanitizeFirestoreData({
      status: 'APROVADA',
      descricao_aprovada: descr || (desativarItem ? 'ITEM DESATIVADO NO MAPA' : 'NORMALIZADA / SEM OBSERVAÇÃO'),
      analisado_em: agora,
      versao_aprovada: verId,
    })
  );
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: 'ALTERACAO_APROVADA',
      entidade: 'ALTERACAO',
      entidade_id: a.id,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidadeOriginal: a.unidade ?? '',
        unidadeAtual: a.unidade_atual ?? '',
        versaoAnterior: versao.id,
        versaoNova: verId,
        antes,
        depois,
      },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(a.unidade_atual);
  return { versao: verId, numero: novaVersao.numero };
}

export async function rejeitarAlteracaoMaterialAdmin(payload: {
  id: string;
  justificativa: string;
  atualizadoEm: string;
}): Promise<void> {
  const { email } = await getAdminAuth();
  const justificativa = validarTextoAdmin(payload.justificativa, 800, true, 'justificativa');
  const altSnap = await getDoc(doc(db, 'alteracoes', payload.id));
  if (!altSnap.exists()) throw new Error('Alteração não encontrada.');
  const a = altSnap.data() as AlteracaoMaterialRecord;
  if (a.status !== 'PENDENTE') throw new Error('Alteração não está mais pendente.');

  const atualizadoReal = a.ultima_verificacao_em || a.criado_em;
  if (String(payload.atualizadoEm) !== String(atualizadoReal)) {
    throw new Error('Alteração atualizada por outro militar. Recarregue antes de rejeitar.');
  }

  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  batch.update(doc(db, 'alteracoes', a.id), {
    status: 'REJEITADA',
    descricao_aprovada: justificativa,
    analisado_em: agora,
  });
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'ALTERACAO_REJEITADA',
    entidade: 'ALTERACAO',
    entidade_id: a.id,
    responsavel: email,
    momento: agora,
    detalhes: { motivo: justificativa, original: a.descricao_original },
  });
  await batch.commit();
}

export async function aprovarOcorrenciaViaturaAdmin(payload: {
  id: string;
  descricao: string;
  atualizadoEm: string;
  versaoId: string;
  encerrarObservacao?: boolean;
  incorporarAdminCiente?: boolean;
}): Promise<{ id: string; numero: number }> {
  const { email } = await getAdminAuth();
  const incorporarCiente = payload.incorporarAdminCiente === true;
  const oSnap = await getDoc(doc(db, 'viatura_ocorrencias', payload.id));
  if (!oSnap.exists()) throw new Error('Ocorrência não encontrada.');
  const o = oSnap.data() as ViaturaOcorrenciaRecord;
  if (o.status !== 'ABERTA') throw new Error('Ocorrência já analisada.');

  const textoBase = incorporarCiente
    ? String(payload.descricao || '').trim() ||
      String(o.ultima_confirmacao_obs || o.descricao_original || '').trim()
    : payload.descricao;
  const desc = incorporarCiente
    ? validarTextoAdmin(
        aplicarPrefixoAdminCiente(textoBase, 500),
        500,
        true,
        'observação oficial com ciência'
      )
    : validarTextoAdmin(textoBase, 500, false, 'observação oficial');

  const atualizadoReal = o.ultima_confirmacao_em || o.criado_em;
  if (String(payload.atualizadoEm) !== String(atualizadoReal)) {
    throw new Error('Ocorrência recebeu novo acompanhamento. Atualize o painel.');
  }

  const versao = await lerUltimaVersao('versoes_viatura', o.unidade);
  if (String(payload.versaoId) !== String(versao.id)) {
    throw new Error('O mapa desta viatura foi atualizado. Recarregue antes de aprovar.');
  }

  const newItems: ViaturaCheckItem[] = JSON.parse(JSON.stringify(versao.itens));
  const item = newItems.find((i) => i.id === o.item_id);
  if (!item) throw new Error('Item da viatura não encontrado no mapa.');

  const anterior = String(item.observacaoOficial || '');
  const encerramento = !incorporarCiente && desc === '';
  if (encerramento && (!anterior.trim() || payload.encerrarObservacao !== true)) {
    throw new Error(
      !anterior.trim()
        ? 'Este item não tem observação oficial para encerrar. Informe a condição encontrada ou rejeite o registro.'
        : 'Confirme expressamente a retirada da observação oficial antes de aprovar.'
    );
  }
  if (!encerramento && !incorporarCiente && payload.encerrarObservacao === true) {
    throw new Error('Pedido inconsistente: retirada de observação com texto não vazio.');
  }

  item.observacaoOficial = desc;
  const agora = new Date().toISOString();
  const vvId = gerarUid('VV');
  const novaVersao: VersaoMapaRecord = sanitizeFirestoreData({
    id: vvId,
    unidade: o.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    referencia_id: o.id,
    itens: newItems,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes_viatura', vvId), novaVersao);
  batch.update(
    doc(db, 'viatura_ocorrencias', o.id),
    sanitizeFirestoreData({
      status: 'APROVADA',
      fechado_em: agora,
      fechado_por: email,
      justificativa_fechamento: desc,
    })
  );
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: encerramento ? 'VIATURA_OBSERVACAO_ENCERRADA' : 'VIATURA_ALTERACAO_APROVADA',
      entidade: 'VIATURA',
      entidade_id: o.id,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidade: o.unidade,
        item: o.item_id,
        versaoAnterior: versao.id,
        versaoNova: vvId,
        antes: anterior,
        depois: desc,
      },
    })
  );
  await batch.commit();
  invalidarCacheAdmin(o.unidade);
  return { id: vvId, numero: novaVersao.numero };
}

export async function rejeitarOcorrenciaViaturaAdmin(payload: {
  id: string;
  justificativa: string;
  atualizadoEm: string;
}): Promise<void> {
  const { email } = await getAdminAuth();
  const justificativa = validarTextoAdmin(payload.justificativa, 500, true, 'justificativa');
  const oSnap = await getDoc(doc(db, 'viatura_ocorrencias', payload.id));
  if (!oSnap.exists()) throw new Error('Ocorrência não encontrada.');
  const o = oSnap.data() as ViaturaOcorrenciaRecord;
  if (o.status !== 'ABERTA') throw new Error('Ocorrência não está mais aberta.');
  const atualizadoReal = o.ultima_confirmacao_em || o.criado_em;
  if (String(payload.atualizadoEm) !== String(atualizadoReal)) {
    throw new Error('Ocorrência atualizada. Recarregue antes de rejeitar.');
  }

  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  batch.update(doc(db, 'viatura_ocorrencias', o.id), {
    status: 'REJEITADA',
    fechado_em: agora,
    fechado_por: email,
    justificativa_fechamento: justificativa,
  });
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'VIATURA_ALTERACAO_REJEITADA',
    entidade: 'VIATURA',
    entidade_id: o.id,
    responsavel: email,
    momento: agora,
    detalhes: { unidade: o.unidade, item: o.item_id, motivo: justificativa },
  });
  await batch.commit();
}

export async function decidirGeralAdmin(payload: {
  id: string;
  acao: 'APROVAR' | 'REJEITAR' | 'ENCERRAR';
  observacao: string;
  atualizadoEm: string;
  incorporarAdminCiente?: boolean;
}): Promise<{ id: string; status: string; versao: number | null }> {
  const { email } = await getAdminAuth();
  if (!['APROVAR', 'REJEITAR', 'ENCERRAR'].includes(payload.acao)) {
    throw new Error('Decisão geral inválida.');
  }
  const gSnap = await getDoc(doc(db, 'gerais', payload.id));
  if (!gSnap.exists()) throw new Error('Ocorrência geral não encontrada.');
  const g = gSnap.data() as GeralRecord;
  if (String(g.atualizado_em) !== String(payload.atualizadoEm)) {
    throw new Error('A ocorrência geral mudou. Atualize o painel.');
  }
  if (payload.acao === 'ENCERRAR' && g.status !== 'APROVADA') {
    throw new Error('Apenas ocorrências oficiais podem ser encerradas nesta tela.');
  }
  if (payload.acao !== 'ENCERRAR' && g.status !== 'PENDENTE') {
    throw new Error('Esta ocorrência já foi encerrada ou analisada.');
  }

  const incorporarCiente = payload.acao === 'APROVAR' && payload.incorporarAdminCiente === true;
  const obsBase = incorporarCiente
    ? String(payload.observacao || '').trim() || String(g.texto_atual || '').trim()
    : payload.observacao;
  const texto = incorporarCiente
    ? validarTextoAdmin(
        aplicarPrefixoAdminCiente(obsBase, 1000),
        1000,
        true,
        'observação oficial com ciência'
      )
    : validarTextoAdmin(obsBase, 1000, payload.acao !== 'APROVAR', 'observação / justificativa');
  const agora = new Date().toISOString();
  const batch = writeBatch(db);

  let versaoNovaId = '';
  let versaoNovaNum: number | null = null;
  if (payload.acao === 'APROVAR' || payload.acao === 'ENCERRAR') {
    const col = g.modalidade === 'MATERIAIS' ? 'versoes' : 'versoes_viatura';
    const antes = await lerUltimaVersao(col, g.unidade);
    versaoNovaId = gerarUid(g.modalidade === 'MATERIAIS' ? 'VER' : 'VV');
    versaoNovaNum = Number(antes.numero) + 1;
    batch.set(
      doc(db, col, versaoNovaId),
      sanitizeFirestoreData({
        id: versaoNovaId,
        unidade: g.unidade,
        numero: versaoNovaNum,
        criado_em: agora,
        autor: email,
        referencia_id: g.id,
        itens: antes.itens,
      })
    );
  }

  const novoStatus =
    payload.acao === 'APROVAR' ? 'APROVADA' : payload.acao === 'REJEITAR' ? 'REJEITADA' : 'ENCERRADA';

  batch.update(
    doc(db, 'gerais', g.id),
    sanitizeFirestoreData({
      status: novoStatus,
      texto_atual: payload.acao === 'APROVAR' && texto ? texto : g.texto_atual,
      atualizado_em: agora,
      fechado_em: payload.acao === 'APROVAR' ? '' : agora,
      decisao: texto,
      versao_aprovada: versaoNovaId || g.versao_aprovada || '',
    })
  );

  const histId = gerarUid('EG48');
  batch.set(
    doc(db, 'gerais_historico', histId),
    sanitizeFirestoreData({
      id: histId,
      ocorrencia_id: g.id,
      recebimento_id: '',
      acao: `ADMIN_${payload.acao}`,
      texto_anterior: g.texto_atual,
      texto_novo: texto || g.texto_atual,
      militar_id: email,
      militar_nome: 'ADMIN',
      ala_id: '',
      ala_nome: '',
      criado_em: agora,
    })
  );

  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: `P048_GERAL_ADMIN_${payload.acao}`,
      entidade: 'OCORRENCIA_GERAL',
      entidade_id: g.id,
      responsavel: email,
      momento: agora,
      detalhes: { unidade: g.unidade, modalidade: g.modalidade, versao: versaoNovaId, justificativa: texto },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(g.unidade);
  return { id: g.id, status: novoStatus, versao: versaoNovaNum };
}

export async function padronizarTagAdminCienteLegacyAdmin(): Promise<{
  versoesMat: number;
  versoesVtr: number;
  gerais: number;
  itensAtualizados: number;
}> {
  const { email } = await getAdminAuth();
  const [unidadesSnap, geraisSnap, altAprovSnap, vtrAprovSnap] = await Promise.all([
    getDocs(collection(db, 'unidades')),
    getDocs(query(collection(db, 'gerais'), where('status', 'in', ['PENDENTE', 'APROVADA']), limit(400))),
    getDocs(query(collection(db, 'alteracoes'), where('status', '==', 'APROVADA'), limit(400))),
    getDocs(query(collection(db, 'viatura_ocorrencias'), where('status', '==', 'APROVADA'), limit(400))),
  ]);

  const unidades = unidadesSnap.docs
    .map((d) => d.data() as UnidadeRecord)
    .filter((u) => u.ativo && !u.oculto);

  const agora = new Date().toISOString();
  const batches: ReturnType<typeof writeBatch>[] = [writeBatch(db)];
  let opsNoBatchAtual = 0;
  const nextBatch = () => {
    if (opsNoBatchAtual >= 400) {
      batches.push(writeBatch(db));
      opsNoBatchAtual = 0;
    }
    opsNoBatchAtual += 1;
    return batches[batches.length - 1];
  };

  let versoesMat = 0;
  let versoesVtr = 0;
  let gerais = 0;
  let itensAtualizados = 0;

  await Promise.all(
    unidades.map(async (u) => {
      if (u.materiais) {
        try {
          const ver = await lerUltimaVersao('versoes', u.id, true);
          const itens: MaterialItem[] = JSON.parse(JSON.stringify(ver.itens || []));
          let countUn = 0;
          itens.forEach((it) => {
            if (contemTagLegadaComandoCiente(it.observacaoOficial)) {
              it.observacaoOficial = substituirTagLegadaPorAdminCiente(
                String(it.observacaoOficial || '')
              ).slice(0, 800);
              countUn += 1;
            }
          });
          if (countUn > 0) {
            const verId = gerarUid('VER');
            const evtId = gerarUid('EVT');
            nextBatch().set(
              doc(db, 'versoes', verId),
              sanitizeFirestoreData({
                id: verId,
                unidade: u.id,
                numero: Number(ver.numero) + 1,
                criado_em: agora,
                autor: email,
                referencia_id: 'PADRONIZACAO_ADMIN_CIENTE',
                itens,
              })
            );
            nextBatch().set(
              doc(db, 'auditoria', evtId),
              sanitizeFirestoreData({
                id: evtId,
                evento: 'PADRONIZACAO_TAG_ADMIN_CIENTE',
                entidade: 'VERSAO_MAPA',
                entidade_id: verId,
                responsavel: email,
                momento: agora,
                detalhes: { unidade: u.id, modalidade: 'MATERIAIS', itensAtualizados: countUn },
              })
            );
            versoesMat += 1;
            itensAtualizados += countUn;
          }
        } catch {
          // unidade sem snapshot material
        }
      }

      if (u.viatura) {
        try {
          const ver = await lerUltimaVersao('versoes_viatura', u.id, true);
          const itens: ViaturaCheckItem[] = JSON.parse(JSON.stringify(ver.itens || []));
          let countVtr = 0;
          itens.forEach((it) => {
            if (contemTagLegadaComandoCiente(it.observacaoOficial)) {
              it.observacaoOficial = substituirTagLegadaPorAdminCiente(
                String(it.observacaoOficial || '')
              ).slice(0, 500);
              countVtr += 1;
            }
          });
          if (countVtr > 0) {
            const vvId = gerarUid('VV');
            const evtId = gerarUid('EVT');
            nextBatch().set(
              doc(db, 'versoes_viatura', vvId),
              sanitizeFirestoreData({
                id: vvId,
                unidade: u.id,
                numero: Number(ver.numero) + 1,
                criado_em: agora,
                autor: email,
                referencia_id: 'PADRONIZACAO_ADMIN_CIENTE',
                itens,
              })
            );
            nextBatch().set(
              doc(db, 'auditoria', evtId),
              sanitizeFirestoreData({
                id: evtId,
                evento: 'PADRONIZACAO_TAG_ADMIN_CIENTE',
                entidade: 'VERSAO_VIATURA',
                entidade_id: vvId,
                responsavel: email,
                momento: agora,
                detalhes: { unidade: u.id, modalidade: 'VIATURA', itensAtualizados: countVtr },
              })
            );
            versoesVtr += 1;
            itensAtualizados += countVtr;
          }
        } catch {
          // unidade sem snapshot viatura
        }
      }
    })
  );

  geraisSnap.docs.forEach((d) => {
    const g = d.data() as GeralRecord;
    const mudouTexto = contemTagLegadaComandoCiente(g.texto_atual);
    const mudouDecisao = contemTagLegadaComandoCiente(g.decisao);
    if (!mudouTexto && !mudouDecisao) return;
    const novoTexto = mudouTexto
      ? substituirTagLegadaPorAdminCiente(String(g.texto_atual || '')).slice(0, 1000)
      : g.texto_atual;
    const novaDecisao = mudouDecisao
      ? substituirTagLegadaPorAdminCiente(String(g.decisao || '')).slice(0, 1000)
      : g.decisao;
    nextBatch().update(
      doc(db, 'gerais', g.id),
      sanitizeFirestoreData({
        texto_atual: novoTexto,
        decisao: novaDecisao ?? '',
        atualizado_em: agora,
      })
    );
    const histId = gerarUid('EG48');
    nextBatch().set(
      doc(db, 'gerais_historico', histId),
      sanitizeFirestoreData({
        id: histId,
        ocorrencia_id: g.id,
        recebimento_id: '',
        acao: 'ADMIN_PADRONIZAR_TAG',
        texto_anterior: g.texto_atual,
        texto_novo: novoTexto,
        militar_id: email,
        militar_nome: 'ADMIN',
        ala_id: '',
        ala_nome: '',
        criado_em: agora,
      })
    );
    gerais += 1;
    itensAtualizados += 1;
  });

  altAprovSnap.docs.forEach((d) => {
    const a = d.data() as AlteracaoMaterialRecord;
    if (contemTagLegadaComandoCiente(a.descricao_aprovada)) {
      nextBatch().update(
        doc(db, 'alteracoes', a.id),
        sanitizeFirestoreData({
          descricao_aprovada: substituirTagLegadaPorAdminCiente(
            String(a.descricao_aprovada || '')
          ).slice(0, 800),
        })
      );
    }
  });

  vtrAprovSnap.docs.forEach((d) => {
    const o = d.data() as ViaturaOcorrenciaRecord;
    if (contemTagLegadaComandoCiente(o.justificativa_fechamento)) {
      nextBatch().update(
        doc(db, 'viatura_ocorrencias', o.id),
        sanitizeFirestoreData({
          justificativa_fechamento: substituirTagLegadaPorAdminCiente(
            String(o.justificativa_fechamento || '')
          ).slice(0, 500),
        })
      );
    }
  });

  if (opsNoBatchAtual > 0 || batches.length > 1) {
    for (const b of batches) {
      await b.commit();
    }
  }

  invalidarCacheAdmin();
  return { versoesMat, versoesVtr, gerais, itensAtualizados };
}

// ============================================================
// 3. CATÁLOGO DE MATERIAIS E CONJUNTOS (P036 / P048 / P050 / P051)
// ============================================================

export interface CatalogoUnidadeData {
  unidade: string;
  versao: { id: string; numero: number };
  grupos: string[];
  itens: (MaterialItem & { ativoBool: boolean })[];
  pendentesIds: string[];
  pendentesMap: Record<string, PendenciaAbertaItemResumo>;
}

export async function carregarCatalogoUnidadeAdmin(unidade: string): Promise<CatalogoUnidadeData> {
  await getAdminAuth();
  const [versao, extrasSnap, pendentesSnap] = await Promise.all([
    lerUltimaVersao('versoes', unidade),
    getDoc(doc(db, 'config', `P036_COMPARTIMENTOS_${unidade}`)),
    getDocs(query(collection(db, 'alteracoes'), where('unidade_atual', '==', unidade), limit(300))),
  ]);

  let extras: string[] = [];
  if (extrasSnap.exists()) {
    try {
      const parsed = JSON.parse(String(extrasSnap.data()?.valor || '[]'));
      if (Array.isArray(parsed)) extras = parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      extras = [];
    }
  }

  const itens = versao.itens as MaterialItem[];
  const grupos = [
    ...new Set([
      ...itens.map((i) => String(i.grupo || '').trim()).filter(Boolean),
      ...extras,
    ]),
  ];

  const pendentesDocs = pendentesSnap.docs
    .map((d) => d.data() as AlteracaoMaterialRecord)
    .filter((a) => a.status === 'PENDENTE');

  const pendentesIds = pendentesDocs.map((a) => a.item_id);
  const pendentesMap: Record<string, PendenciaAbertaItemResumo> = {};
  pendentesDocs.forEach((a) => {
    if (!pendentesMap[a.item_id]) {
      pendentesMap[a.item_id] = {
        id: a.id,
        tipo: a.tipo,
        descricao: a.descricao_original,
        descricaoRecente: a.ultimo_resultado === 'MUDOU' ? a.ultima_observacao || '' : '',
        quantidade: a.quantidade_encontrada,
        quantidadeRecente: a.ultimo_resultado === 'MUDOU' ? a.ultima_quantidade || '' : '',
        verificacoes: Number(a.verificacoes_count || 0),
      };
    }
  });

  return {
    unidade,
    versao: { id: versao.id, numero: Number(versao.numero) },
    grupos,
    itens: itens.map((i) => ({ ...i, ativoBool: itemAtivo(i) })),
    pendentesIds,
    pendentesMap,
  };
}

export async function salvarMaterialCatalogoAdmin(payload: {
  unidade: string;
  versaoId: string;
  id?: string;
  nome: string;
  grupo: string;
  quantidade: number | string | null;
  marca?: string;
  modelo?: string;
  tamanho?: string;
  patrimonio?: string;
  observacaoOficial?: string;
  condicao?: string;
  revisado?: boolean;
  consumo?: boolean;
  ehConjunto?: boolean;
  conjuntoId?: string;
  componentesConjunto?: string[];
}): Promise<{ versaoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(payload.nome, 160, true, 'nome');
  const grupo = validarTextoAdmin(payload.grupo, 110, true, 'compartimento');
  const marca = validarTextoAdmin(payload.marca, 100, false, 'marca');
  const modelo = validarTextoAdmin(payload.modelo, 100, false, 'modelo');
  const tamanho = validarTextoAdmin(payload.tamanho, 80, false, 'tamanho');
  const patrimonio = validarTextoAdmin(payload.patrimonio, 100, false, 'patrimônio');
  const obsOficial =
    payload.observacaoOficial !== undefined
      ? validarTextoAdmin(payload.observacaoOficial, 800, false, 'observação oficial')
      : undefined;
  const condicaoInput =
    payload.condicao !== undefined ? String(payload.condicao || 'SEM_REGISTRO').trim() : undefined;
  if (condicaoInput !== undefined && !['SEM_REGISTRO', 'CONFORME', 'COM_ALTERACAO'].includes(condicaoInput)) {
    throw new Error('Condição oficial inválida.');
  }

  let quantidade: number | null = null;
  if (
    payload.quantidade !== undefined &&
    payload.quantidade !== null &&
    String(payload.quantidade).trim() !== ''
  ) {
    const n = Number(payload.quantidade);
    if (!Number.isInteger(n) || n < 0 || n > 99999) {
      throw new Error('Quantidade deve ser número inteiro não negativo.');
    }
    quantidade = n;
  }
  if (payload.consumo === true && quantidade !== null) {
    throw new Error('Material de consumo não deve ter quantidade prevista.');
  }

  const cat = await carregarCatalogoUnidadeAdmin(payload.unidade);
  if (cat.versao.id !== payload.versaoId) {
    throw new Error('Mapa atualizado por outro usuário. Recarregue antes de salvar.');
  }
  if (!cat.grupos.includes(grupo)) {
    throw new Error('Compartimento não cadastrado. Crie-o antes de salvar o material.');
  }

  const versao = await lerUltimaVersao('versoes', payload.unidade);
  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const atual = payload.id ? itens.find((x) => x.id === payload.id) : undefined;
  if (payload.id && (!atual || !itemAtivo(atual))) {
    throw new Error('Material não encontrado ou desativado.');
  }
  if (atual && cat.pendentesIds.includes(atual.id)) {
    throw new Error('Este material possui pendência em análise. Decida a pendência antes de editar.');
  }

  const antes = atual ? JSON.parse(JSON.stringify(atual)) : null;
  const alvo: MaterialItem = atual || {
    id: gerarUid('ITEM'),
    tipo: 'MATERIAL',
    grupo,
    nome,
    quantidade,
    ativo: 'SIM',
    origem: 'CADASTRO_ADMINISTRATIVO_P036',
    observacaoOficial: '',
    condicao: 'SEM_REGISTRO',
    ordem: itens.length + 1,
  };

  const ehConjunto = payload.ehConjunto === true;
  const conjuntoId = validarTextoAdmin(payload.conjuntoId, 120, false, 'conjunto pai');
  const tipoControle =
    payload.consumo === undefined ? String(alvo.tipoControle || '') : payload.consumo ? 'CONSUMO' : '';

  if (ehConjunto && tipoControle === 'CONSUMO') {
    throw new Error('Um conjunto não pode ser classificado como material de consumo.');
  }
  if (tipoControle === 'CONSUMO' && quantidade !== null) {
    throw new Error('Material de consumo não deve ter quantidade prevista.');
  }
  if (ehConjunto && conjuntoId) {
    throw new Error('Um conjunto não pode pertencer a outro conjunto.');
  }
  if (!ehConjunto && itens.some((x) => x.conjuntoId === alvo.id)) {
    throw new Error('Este conjunto possui materiais vinculados. Desvincule-os primeiro.');
  }
  if (
    atual &&
    antes?.ehConjunto === true &&
    !ehConjunto &&
    Array.isArray(antes.componentesConjunto) &&
    antes.componentesConjunto.length
  ) {
    throw new Error('Este conjunto possui componentes textuais históricos. Remova ou converta antes.');
  }

  let proximaCondicao = alvo.condicao ?? 'SEM_REGISTRO';
  if (condicaoInput !== undefined) {
    proximaCondicao = condicaoInput;
  } else if (obsOficial !== undefined) {
    if (!obsOficial && proximaCondicao === 'COM_ALTERACAO') {
      proximaCondicao = 'CONFORME';
    } else if (obsOficial && proximaCondicao === 'SEM_REGISTRO') {
      proximaCondicao = 'COM_ALTERACAO';
    }
  }

  Object.assign(alvo, {
    nome,
    grupo,
    quantidade,
    marca,
    modelo,
    tamanho,
    patrimonio,
    tipoControle,
    ehConjunto,
    conjuntoId,
    ...(obsOficial !== undefined ? { observacaoOficial: obsOficial } : {}),
    condicao: proximaCondicao,
    ...(Array.isArray(payload.componentesConjunto)
      ? { componentesConjunto: payload.componentesConjunto.map((c) => c.trim()).filter(Boolean) }
      : {}),
    nomeRevisto: true,
    revisao: payload.revisado ? 'REVISADO_ADMIN' : atual?.revisao || 'REVISAR',
  });

  if (atual && JSON.stringify(antes) === JSON.stringify(alvo)) {
    throw new Error('Nenhum dado foi alterado neste material.');
  }
  if (!atual) itens.push(alvo);

  if (atual && ehConjunto && antes.grupo !== grupo) {
    itens.filter((x) => x.conjuntoId === alvo.id).forEach((x) => (x.grupo = grupo));
  }
  validarVinculosMateriais(itens);

  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const nova: VersaoMapaRecord = sanitizeFirestoreData({
    id: verId,
    unidade: payload.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    itens,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes', verId), nova);
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: atual ? 'CATALOGO_MATERIAL_EDITADO' : 'CATALOGO_MATERIAL_CRIADO',
      entidade: 'MATERIAL',
      entidade_id: alvo.id,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidade: payload.unidade,
        versaoAnterior: versao.id,
        versaoNova: verId,
        obsAntes: antes?.observacaoOficial ?? '',
        obsDepois: alvo.observacaoOficial ?? '',
      },
    })
  );
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: verId, numero: nova.numero };
}

export interface ChecklistViaturaAdminData {
  unidade: string;
  versao: { id: string; numero: number };
  itens: ViaturaCheckItem[];
  abertasItemIds: string[];
}

export async function carregarChecklistViaturaAdmin(unidade: string): Promise<ChecklistViaturaAdminData> {
  await getAdminAuth();
  const [versoes, abertasSnap] = await Promise.all([
    lerTodasVersoesUnidade('versoes_viatura', unidade),
    getDocs(query(collection(db, 'viatura_ocorrencias'), where('unidade', '==', unidade), limit(200))),
  ]);
  const ultima = versoes.length ? versoes[versoes.length - 1] : null;
  const itens: ViaturaCheckItem[] = ultima
    ? (ultima.itens as ViaturaCheckItem[]).map((i) => ({
        id: i.id,
        nome: i.nome,
        observacaoOficial: i.observacaoOficial || '',
      }))
    : VIATURA_ITENS_PADRAO.map((i) => ({ ...i }));

  const abertasItemIds = abertasSnap.docs
    .map((d) => d.data() as ViaturaOcorrenciaRecord)
    .filter((o) => o.status === 'ABERTA')
    .map((o) => o.item_id);

  return {
    unidade,
    versao: ultima ? { id: ultima.id, numero: Number(ultima.numero) } : { id: 'PADRAO', numero: 0 },
    itens,
    abertasItemIds,
  };
}

export async function salvarObservacaoViaturaAdmin(payload: {
  unidade: string;
  versaoId: string;
  itemId: string;
  observacaoOficial: string;
}): Promise<{ versaoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  const obs = validarTextoAdmin(payload.observacaoOficial, 500, false, 'observação oficial da viatura');
  const versoes = await lerTodasVersoesUnidade('versoes_viatura', payload.unidade);
  const ultima = versoes.length ? versoes[versoes.length - 1] : null;

  if (ultima && String(ultima.id) !== String(payload.versaoId)) {
    throw new Error('O checklist desta viatura foi atualizado. Recarregue antes de salvar.');
  }
  if (!ultima && payload.versaoId !== 'PADRAO') {
    throw new Error('Versão do checklist de viatura inconsistente.');
  }

  const newItems: ViaturaCheckItem[] = ultima
    ? JSON.parse(JSON.stringify(ultima.itens))
    : VIATURA_ITENS_PADRAO.map((i) => ({ ...i }));
  const item = newItems.find((i) => i.id === payload.itemId);
  if (!item) throw new Error('Sistema da viatura não encontrado.');

  const anterior = String(item.observacaoOficial || '');
  if (anterior === obs) {
    throw new Error('Nenhuma alteração foi feita na observação oficial deste sistema.');
  }

  item.observacaoOficial = obs;
  const agora = new Date().toISOString();
  const vvId = gerarUid('VV');
  const numeroNovo = ultima ? Number(ultima.numero) + 1 : 1;

  const batch = writeBatch(db);
  batch.set(
    doc(db, 'versoes_viatura', vvId),
    sanitizeFirestoreData({
      id: vvId,
      unidade: payload.unidade,
      numero: numeroNovo,
      criado_em: agora,
      autor: email,
      itens: newItems,
    })
  );
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: obs ? 'VIATURA_OBSERVACAO_OFICIAL_EDITADA' : 'VIATURA_OBSERVACAO_OFICIAL_LIMPA',
      entidade: 'VIATURA',
      entidade_id: payload.unidade,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidade: payload.unidade,
        item: payload.itemId,
        versaoAnterior: ultima?.id || 'PADRAO',
        versaoNova: vvId,
        antes: anterior,
        depois: obs,
      },
    })
  );
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: vvId, numero: numeroNovo };
}

export async function alterarStatusMaterialCatalogoAdmin(payload: {
  unidade: string;
  versaoId: string;
  id: string;
  ativar: boolean;
}): Promise<{ versaoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  const cat = await carregarCatalogoUnidadeAdmin(payload.unidade);
  if (cat.versao.id !== payload.versaoId) {
    throw new Error('Mapa atualizado. Recarregue o catálogo.');
  }
  const versao = await lerUltimaVersao('versoes', payload.unidade);
  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const alvo = itens.find((x) => x.id === payload.id);
  if (!alvo) throw new Error('Material não encontrado.');
  if (alvo.oculto) throw new Error('Material ocultado definitivamente.');
  if (itemAtivo(alvo) === payload.ativar) throw new Error('O material já está nessa situação.');
  if (!payload.ativar && cat.pendentesIds.includes(alvo.id)) {
    throw new Error('Resolva primeiro a alteração pendente deste material.');
  }
  if (!payload.ativar && itens.some((x) => x.conjuntoId === alvo.id && itemAtivo(x))) {
    throw new Error('Conjunto tem componentes ativos. Retire-os antes de desativar.');
  }

  alvo.ativo = payload.ativar ? 'SIM' : 'NAO';
  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const nova: VersaoMapaRecord = {
    id: verId,
    unidade: payload.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    itens,
  };
  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes', verId), nova);
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: payload.ativar ? 'CATALOGO_MATERIAL_REATIVADO' : 'CATALOGO_MATERIAL_DESATIVADO',
    entidade: 'MATERIAL',
    entidade_id: alvo.id,
    responsavel: email,
    momento: agora,
    detalhes: { unidade: payload.unidade, ativo: payload.ativar },
  });
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: verId, numero: nova.numero };
}

export async function ocultarMaterialCatalogoAdmin(payload: {
  unidade: string;
  versaoId: string;
  id: string;
}): Promise<{ versaoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  const cat = await carregarCatalogoUnidadeAdmin(payload.unidade);
  if (cat.versao.id !== payload.versaoId) throw new Error('Mapa atualizado.');
  const versao = await lerUltimaVersao('versoes', payload.unidade);
  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const alvo = itens.find((x) => x.id === payload.id);
  if (!alvo) throw new Error('Material não encontrado.');
  if (itemAtivo(alvo)) throw new Error('Desative o material antes de ocultar.');
  if (alvo.oculto) throw new Error('Material já ocultado.');
  if (cat.pendentesIds.includes(alvo.id)) throw new Error('Analise a pendência antes de ocultar.');

  const vinculados = itens.filter((x) => x.conjuntoId === alvo.id);
  if (vinculados.some((x) => itemAtivo(x))) {
    throw new Error('Conjunto possui componentes ativos. Desvincule antes de ocultar.');
  }
  delete alvo.conjuntoId;
  vinculados.forEach((x) => delete x.conjuntoId);
  alvo.oculto = true;

  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const nova: VersaoMapaRecord = {
    id: verId,
    unidade: payload.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    itens,
  };
  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes', verId), nova);
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'P051_MATERIAL_OCULTADO',
    entidade: 'MATERIAL',
    entidade_id: alvo.id,
    responsavel: email,
    momento: agora,
    detalhes: { unidade: payload.unidade, nome: alvo.nome },
  });
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: verId, numero: nova.numero };
}

export async function criarCompartimentoCatalogoAdmin(payload: {
  unidade: string;
  versaoId: string;
  nome: string;
}) {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(payload.nome, 110, true, 'nome do compartimento');
  const cat = await carregarCatalogoUnidadeAdmin(payload.unidade);
  if (cat.versao.id !== payload.versaoId) throw new Error('Mapa atualizado.');
  if (cat.grupos.some((g) => g.toLocaleUpperCase('pt-BR') === nome.toLocaleUpperCase('pt-BR'))) {
    throw new Error('Compartimento já cadastrado.');
  }
  const cfgId = `P036_COMPARTIMENTOS_${payload.unidade}`;
  const snap = await getDoc(doc(db, 'config', cfgId));
  const extras: string[] = snap.exists() ? JSON.parse(String(snap.data()?.valor || '[]')) : [];
  extras.push(nome);
  await setDoc(doc(db, 'config', cfgId), {
    chave: cfgId,
    valor: JSON.stringify([...new Set(extras)]),
  });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'CATALOGO_COMPARTIMENTO_CRIADO',
    entidade: 'COMPARTIMENTO',
    entidade_id: nome,
    responsavel: email,
    momento: new Date().toISOString(),
    detalhes: { unidade: payload.unidade, nome },
  });
}

export async function salvarComposicaoConjuntoAdmin(payload: {
  unidade: string;
  versaoId: string;
  id: string;
  componentes: string[];
}): Promise<{ versaoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  const versao = await lerUltimaVersao('versoes', payload.unidade);
  if (versao.id !== payload.versaoId) throw new Error('Mapa atualizado. Reabra o catálogo.');
  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const pai = itens.find((x) => x.id === payload.id);
  if (!pai || pai.ehConjunto !== true || !itemAtivo(pai)) {
    throw new Error('Conjunto inativo ou ausente.');
  }
  const compSet = new Set(payload.componentes);
  for (const cid of compSet) {
    const it = itens.find((a) => a.id === cid);
    if (!it || it.ehConjunto === true || !itemAtivo(it)) {
      throw new Error('Somente materiais ativos podem integrar o conjunto.');
    }
    if (it.grupo !== pai.grupo) {
      throw new Error('Mova o material para o mesmo compartimento do conjunto antes de vincular.');
    }
  }
  itens.forEach((it) => {
    if (it.conjuntoId === pai.id) delete it.conjuntoId;
  });
  itens.forEach((it) => {
    if (compSet.has(it.id)) it.conjuntoId = pai.id;
  });
  validarVinculosMateriais(itens);

  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const nova: VersaoMapaRecord = {
    id: verId,
    unidade: payload.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    itens,
  };
  const batch = writeBatch(db);
  batch.set(doc(db, 'versoes', verId), nova);
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P048_COMPOSICAO_CONJUNTO_EDITADA',
    entidade: 'MATERIAL',
    entidade_id: pai.id,
    responsavel: email,
    momento: agora,
    detalhes: { unidade: payload.unidade, componentes: [...compSet] },
  });
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: verId, numero: nova.numero };
}

// ============================================================
// 4. FOTOS OFICIAIS E EVIDÊNCIAS (P037 / LIMPEZA 180D)
// ============================================================

export async function carregarFotosMaterialAdmin(unidade: string, itemId: string) {
  await getAdminAuth();
  const versao = await lerUltimaVersao('versoes', unidade);
  const item = (versao.itens as MaterialItem[]).find((x) => x.id === itemId);
  if (!item) throw new Error('Material não encontrado.');
  const oficial = item.fotoOficialId
    ? (await getDoc(doc(db, 'fotos_oficiais', item.fotoOficialId))).data() as FotoOficialRecord | undefined
    : undefined;
  const altsSnap = await getDocs(
    query(collection(db, 'alteracoes'), where('item_id', '==', itemId), limit(100))
  );
  const anexos = altsSnap.docs.flatMap((d) => {
    const a = d.data() as AlteracaoMaterialRecord;
    return (a.fotos || []).map((f) => ({ id: f.id, nome: f.nome || f.id, criadoEm: a.criado_em, origem: f.origem }));
  });
  return {
    versaoId: versao.id,
    oficial: oficial ? { id: oficial.id, criadoEm: oficial.criado_em, dataUrl: oficial.data_url } : null,
    anexos,
  };
}

export async function salvarFotoOficialAdmin(payload: {
  unidade: string;
  versaoId: string;
  itemId: string;
  dataUrl: string;
  origemAnexoId?: string;
}): Promise<{ fotoId: string; numero: number }> {
  const { email } = await getAdminAuth();
  if (!payload.dataUrl.startsWith('data:image/jpeg;base64,') || payload.dataUrl.length > 900_000) {
    throw new Error('Imagem JPEG inválida ou acima de 880 KB.');
  }
  const versao = await lerUltimaVersao('versoes', payload.unidade);
  if (versao.id !== payload.versaoId) throw new Error('O mapa mudou. Recarregue antes de salvar.');
  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const item = itens.find((x) => x.id === payload.itemId && itemAtivo(x));
  if (!item) throw new Error('Material não encontrado ou inativo.');

  const fid = gerarUid('FOTO');
  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  item.fotoOficialId = fid;

  const batch = writeBatch(db);
  batch.set(doc(db, 'fotos_oficiais', fid), {
    id: fid,
    unidade: payload.unidade,
    item_id: item.id,
    data_url: payload.dataUrl,
    nome: `${fid}.jpg`,
    criado_em: agora,
    origem_anexo_id: payload.origemAnexoId || '',
  });
  batch.set(doc(db, 'versoes', verId), {
    id: verId,
    unidade: payload.unidade,
    numero: Number(versao.numero) + 1,
    criado_em: agora,
    autor: email,
    itens,
  });
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'FOTO_OFICIAL_ATUALIZADA',
    entidade: 'MATERIAL',
    entidade_id: item.id,
    responsavel: email,
    momento: agora,
    detalhes: { unidade: payload.unidade, fotoId: fid, versaoNova: verId },
  });
  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { fotoId: fid, numero: Number(versao.numero) + 1 };
}

export async function abrirFotoAdmin(
  tipo: 'oficial' | 'evidencia' | 'viatura',
  id: string
): Promise<string> {
  await getAdminAuth();
  const col = tipo === 'oficial' ? 'fotos_oficiais' : tipo === 'viatura' ? 'viatura_anexos' : 'anexos';
  const snap = await getDoc(doc(db, col, id));
  if (!snap.exists()) throw new Error('Foto não localizada.');
  const data = snap.data() as AnexoRecord | FotoOficialRecord;
  if ('origem' in data && data.origem === 'LEGADO_NAO_MIGRADO') {
    throw new Error('Referência histórica preservada do Drive antigo; arquivo não migrado neste pacote.');
  }
  if (!data.data_url) throw new Error('Conteúdo de imagem indisponível.');
  return data.data_url;
}

// ============================================================
// 5. UNIDADES (P037 / P051 / P052 / P056)
// ============================================================

export async function listarUnidadesAdmin(): Promise<(UnidadeRecord & { disponivel: boolean; motivo?: string })[]> {
  await getAdminAuth();
  const [unSnap, sitSnap] = await Promise.all([
    getDocs(collection(db, 'unidades')),
    getDocs(collection(db, 'situacoes_unidades')),
  ]);
  const sitMap = new Map(sitSnap.docs.map((d) => [d.id, d.data() as SituacaoUnidadeRecord]));
  return unSnap.docs
    .map((d) => d.data() as UnidadeRecord)
    .sort((a, b) => Number(a.ordem || 999) - Number(b.ordem || 999))
    .map((u) => {
      const s = sitMap.get(u.id);
      return {
        ...u,
        disponivel: !s || s.situacao !== 'INDISPONIVEL',
        motivo: s?.motivo || '',
      };
    });
}

export async function salvarUnidadeAdmin(payload: {
  id?: string;
  nome: string;
  categoria: UnidadeCategoria;
}): Promise<{ id: string }> {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(payload.nome, 100, true, 'nome da unidade');
  if (!['OPERACIONAL', 'ADMINISTRATIVA', 'NAO_VEICULAR', 'SAO'].includes(payload.categoria)) {
    throw new Error('Classificação inválida.');
  }
  if (payload.categoria === 'SAO' && payload.id !== 'SAO') {
    throw new Error('Classificação SAO reservada para a unidade SAO.');
  }
  const todas = await listarUnidadesAdmin();
  const atual = payload.id ? todas.find((u) => u.id === payload.id) : undefined;
  if (payload.id && !atual) throw new Error('Unidade desconhecida.');
  if (atual?.oculto) throw new Error('Unidade ocultada definitivamente.');
  if (todas.some((u) => !u.oculto && u.id !== payload.id && u.nome.toLocaleUpperCase('pt-BR') === nome.toLocaleUpperCase('pt-BR'))) {
    throw new Error('Já existe unidade com esse nome.');
  }
  const veiculo = payload.categoria !== 'NAO_VEICULAR';
  if (atual && atual.viatura !== veiculo) {
    throw new Error('Não é permitido mudar a natureza veicular de uma unidade existente.');
  }

  const uid = payload.id || gerarUid('UNI');
  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  const reg: UnidadeRecord = {
    id: uid,
    nome,
    categoria: payload.categoria,
    materiais: true,
    viatura: veiculo,
    aguaBomba: atual?.aguaBomba || false,
    ativo: atual ? atual.ativo : true,
    oculto: false,
    ordem: atual ? atual.ordem : todas.length + 1,
    criado_em: atual?.criado_em || agora,
    atualizado_em: agora,
  };
  batch.set(doc(db, 'unidades', uid), reg);

  if (!atual) {
    batch.set(doc(db, 'versoes', gerarUid('VER')), {
      id: gerarUid('VER'),
      unidade: uid,
      numero: 1,
      criado_em: agora,
      autor: email,
      itens: [],
    });
    if (veiculo) {
      batch.set(doc(db, 'versoes_viatura', gerarUid('VV')), {
        id: gerarUid('VV'),
        unidade: uid,
        numero: 1,
        criado_em: agora,
        autor: email,
        itens: VIATURA_ITENS_PADRAO.map((i) => ({ ...i })),
      });
    }
  }
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: atual ? 'UNIDADE_EDITADA' : 'UNIDADE_CRIADA',
    entidade: 'UNIDADE',
    entidade_id: uid,
    responsavel: email,
    momento: agora,
    detalhes: { nome, categoria: payload.categoria },
  });
  await batch.commit();
  await sincronizarOpcoesPublicas();
  return { id: uid };
}

export async function alterarStatusUnidadeAdmin(id: string, ativo: boolean) {
  const { email } = await getAdminAuth();
  const todas = await listarUnidadesAdmin();
  const u = todas.find((x) => x.id === id);
  if (!u || u.oculto) throw new Error('Unidade inválida ou ocultada.');
  if (!ativo) {
    const [pMat, pVtr] = await Promise.all([
      getDocs(query(collection(db, 'alteracoes'), where('unidade_atual', '==', id), limit(50))),
      getDocs(query(collection(db, 'viatura_ocorrencias'), where('unidade', '==', id), limit(50))),
    ]);
    if (
      pMat.docs.some((d) => d.data().status === 'PENDENTE') ||
      pVtr.docs.some((d) => d.data().status === 'ABERTA')
    ) {
      throw new Error('Há ocorrências pendentes nesta unidade. Resolva antes de desativar.');
    }
  }
  const agora = new Date().toISOString();
  await updateDoc(doc(db, 'unidades', id), { ativo, atualizado_em: agora });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: ativo ? 'UNIDADE_REATIVADA' : 'UNIDADE_DESATIVADA',
    entidade: 'UNIDADE',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { nome: u.nome },
  });
  await sincronizarOpcoesPublicas();
}

export async function moverOrdemUnidadeAdmin(id: string, direcao: -1 | 1) {
  const { email } = await getAdminAuth();
  const visiveis = (await listarUnidadesAdmin()).filter((u) => !u.oculto);
  const i = visiveis.findIndex((u) => u.id === id);
  const j = i + direcao;
  if (i < 0 || j < 0 || j >= visiveis.length) throw new Error('Movimento de ordem inválido.');
  [visiveis[i], visiveis[j]] = [visiveis[j], visiveis[i]];
  const batch = writeBatch(db);
  const agora = new Date().toISOString();
  visiveis.forEach((u, idx) => {
    batch.update(doc(db, 'unidades', u.id), { ordem: idx + 1, atualizado_em: agora });
  });
  const ids = visiveis.map((u) => u.id);
  batch.set(doc(db, 'config', 'P056_ORDEM_UNIDADES'), {
    chave: 'P056_ORDEM_UNIDADES',
    valor: JSON.stringify(ids),
  });
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P056_ORDEM_UNIDADES',
    entidade: 'CONFIG',
    entidade_id: 'P056_ORDEM_UNIDADES',
    responsavel: email,
    momento: agora,
    detalhes: { unidade: id, direcao, ids },
  });
  await batch.commit();
  await sincronizarOpcoesPublicas();
}

export async function alterarSituacaoUnidadeAdmin(
  unidade: string,
  situacao: 'OPERACAO' | 'INDISPONIVEL',
  motivo = ''
) {
  const { email } = await getAdminAuth();
  const mot = validarTextoAdmin(motivo, 220, situacao === 'INDISPONIVEL', 'motivo');
  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  batch.set(doc(db, 'situacoes_unidades', unidade), {
    unidade,
    situacao,
    motivo: mot,
    atualizado_em: agora,
  });
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P052_DISPONIBILIDADE',
    entidade: 'UNIDADE',
    entidade_id: unidade,
    responsavel: email,
    momento: agora,
    detalhes: { situacao, motivo: mot },
  });
  await batch.commit();
}

// ============================================================
// 6. EFETIVO, ALAS E ANTIGUIDADE (P039 / P040 / P051)
// ============================================================

export async function listarPessoasAdmin(): Promise<{
  militares: MilitarRecord[];
  alas: AlaRecord[];
}> {
  await getAdminAuth();
  const [mSnap, aSnap] = await Promise.all([
    getDocs(collection(db, 'militares')),
    getDocs(collection(db, 'alas')),
  ]);
  const militares = mSnap.docs
    .map((d) => d.data() as MilitarRecord)
    .sort((a, b) => Number(a.posicao || 9999) - Number(b.posicao || 9999));
  const alas = aSnap.docs
    .map((d) => d.data() as AlaRecord)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return { militares, alas };
}

export async function cadastrarMilitarAdmin(nomeRaw: string, posicaoRaw?: number) {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(nomeRaw, 120, true, 'nome do militar').replace(/\s+/g, ' ');
  const { militares } = await listarPessoasAdmin();
  if (
    militares.some(
      (m) => m.ativo !== 'OCULTO' && m.nome.trim().toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR')
    )
  ) {
    throw new Error('Este nome já está cadastrado.');
  }
  const maxPos = militares.length + 1;
  const pos = posicaoRaw && Number.isInteger(posicaoRaw) && posicaoRaw >= 1 && posicaoRaw <= maxPos ? posicaoRaw : maxPos;
  const id = gerarUid('MIL');
  const agora = new Date().toISOString();

  const ordenados = [...militares];
  const novoMil: MilitarRecord = { id, nome, ativo: 'SIM', posicao: pos, atualizado_em: agora };
  ordenados.splice(pos - 1, 0, novoMil);

  const batch = writeBatch(db);
  batch.set(doc(db, 'militares', id), novoMil);
  ordenados.forEach((m, idx) => {
    if (m.id !== id) {
      batch.update(doc(db, 'militares', m.id), { posicao: idx + 1, atualizado_em: agora });
    }
  });
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'MILITAR_CADASTRADO_COM_ANTIGUIDADE',
    entidade: 'MILITARES',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { nome, posicao: pos },
  });
  await batch.commit();
  await sincronizarOpcoesPublicas();
}

export async function cadastrarAlaAdmin(nomeRaw: string) {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(nomeRaw, 120, true, 'nome da ala').replace(/\s+/g, ' ');
  const { alas } = await listarPessoasAdmin();
  if (
    alas.some(
      (a) => a.ativo !== 'OCULTO' && a.nome.trim().toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR')
    )
  ) {
    throw new Error('Esta ala já está cadastrada.');
  }
  const id = gerarUid('ALA');
  const agora = new Date().toISOString();
  await setDoc(doc(db, 'alas', id), { id, nome, ativo: 'SIM' });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'CADASTRO_CRIADO',
    entidade: 'ALAS',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { nome },
  });
  await sincronizarOpcoesPublicas();
}

export async function editarPessoaAdmin(
  tipo: 'MILITARES' | 'ALAS',
  id: string,
  nomeNovo: string
) {
  const { email } = await getAdminAuth();
  const nome = validarTextoAdmin(nomeNovo, 120, true, 'nome').replace(/\s+/g, ' ');
  const col = tipo === 'MILITARES' ? 'militares' : 'alas';
  await updateDoc(doc(db, col, id), { nome, atualizado_em: new Date().toISOString() });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'CADASTRO_NOME_CORRIGIDO',
    entidade: tipo,
    entidade_id: id,
    responsavel: email,
    momento: new Date().toISOString(),
    detalhes: { novo: nome },
  });
  await sincronizarOpcoesPublicas();
}

export async function alterarStatusPessoaAdmin(
  tipo: 'MILITARES' | 'ALAS',
  id: string,
  status: 'SIM' | 'NAO' | 'OCULTO'
) {
  const { email } = await getAdminAuth();
  const col = tipo === 'MILITARES' ? 'militares' : 'alas';
  await updateDoc(doc(db, col, id), { ativo: status, atualizado_em: new Date().toISOString() });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: status === 'OCULTO' ? 'P051_PESSOA_OCULTADA' : status === 'SIM' ? 'CADASTRO_REATIVADO' : 'CADASTRO_DESATIVADO',
    entidade: tipo,
    entidade_id: id,
    responsavel: email,
    momento: new Date().toISOString(),
    detalhes: { status },
  });
  await sincronizarOpcoesPublicas();
}

export async function moverAntiguidadeMilitarAdmin(id: string, novaPosicao: number) {
  const { email } = await getAdminAuth();
  const { militares } = await listarPessoasAdmin();
  const de = militares.findIndex((m) => m.id === id);
  if (de < 0) throw new Error('Militar não encontrado.');
  if (!Number.isInteger(novaPosicao) || novaPosicao < 1 || novaPosicao > militares.length) {
    throw new Error(`Posição deve estar entre 1 e ${militares.length}.`);
  }
  const [item] = militares.splice(de, 1);
  militares.splice(novaPosicao - 1, 0, item);

  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  militares.forEach((m, idx) => {
    batch.update(doc(db, 'militares', m.id), { posicao: idx + 1, atualizado_em: agora });
  });
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'ANTIGUIDADE_ALTERADA',
    entidade: 'MILITARES',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { nome: item.nome, posicaoAnterior: de + 1, posicaoNova: novaPosicao },
  });
  await batch.commit();
  await sincronizarOpcoesPublicas();
}

// ============================================================
// 7. TRANSFERÊNCIAS DEFINITIVAS ENTRE MAPAS (P053-R2)
// ============================================================

export type DecisaoPendenciaRealocacao = 'MANTER' | 'MANTER_AMBOS' | 'APROVAR' | 'RESOLVER';

export interface TransferenciaDefinitivaItemInput {
  id: string;
  grupoDestino: string;
  quantidadeMover?: number | null;
  observacaoOrigem?: string;
  observacaoDestino?: string;
  decisaoPendencia?: DecisaoPendenciaRealocacao;
  pendenciaOrigemDescricao?: string;
  pendenciaOrigemQuantidade?: string | number | null;
  pendenciaDestinoDescricao?: string;
  pendenciaDestinoQuantidade?: string | number | null;
}

export async function executarTransferenciaDefinitivaAdmin(payload: {
  origem: string;
  destino: string;
  itensSelecionados: TransferenciaDefinitivaItemInput[];
  chave: string;
}): Promise<{ id: string; quantidade: number; pendencias: number; itensDivididos: number }> {
  const { email } = await getAdminAuth();
  if (payload.origem === payload.destino) throw new Error('Origem e destino devem ser diferentes.');
  if (!payload.itensSelecionados.length) throw new Error('Selecione ao menos um material.');

  const [vOrig, vDest, pendOrigSnap, acautSnap] = await Promise.all([
    lerUltimaVersao('versoes', payload.origem),
    lerUltimaVersao('versoes', payload.destino),
    getDocs(query(collection(db, 'alteracoes'), where('unidade_atual', '==', payload.origem), limit(300))),
    getDocs(query(collection(db, 'acautelamentos'), where('unidade', '==', payload.origem), limit(200))),
  ]);

  const acautAtivos = new Set(
    acautSnap.docs.map((d) => d.data() as AcautelamentoRecord).filter((a) => a.status === 'ATIVO').map((a) => a.item_id)
  );
  const selMap = new Map<string, TransferenciaDefinitivaItemInput>();
  payload.itensSelecionados.forEach((item) => {
    selMap.set(item.id, item);
  });
  const selSet = new Set(selMap.keys());

  const origItens: MaterialItem[] = JSON.parse(JSON.stringify(vOrig.itens));
  const destItens: MaterialItem[] = JSON.parse(JSON.stringify(vDest.itens));
  const origById = new Map(origItens.map((it) => [it.id, it]));

  const movidosOrig = [...selSet].map((id) => origById.get(id)).filter(Boolean) as MaterialItem[];
  if (movidosOrig.length !== selSet.size) throw new Error('Seleção contém itens ausentes da origem.');
  if (movidosOrig.some((it) => !itemAtivo(it) || it.oculto)) {
    throw new Error('Material inativo ou oculto não pode ser transferido.');
  }
  if (movidosOrig.some((it) => acautAtivos.has(it.id))) {
    throw new Error('Há material acautelado. Devolva-o antes de transferir.');
  }

  const isParcialPorId = new Map<string, boolean>();
  movidosOrig.forEach((it) => {
    const inp = selMap.get(it.id)!;
    const rawQ = inp.quantidadeMover;
    if (rawQ !== undefined && rawQ !== null) {
      const q = Number(rawQ);
      if (!Number.isInteger(q) || q < 1) {
        throw new Error(`Quantidade inválida para "${tituloExibicao(it)}".`);
      }
      if (it.ehConjunto && typeof it.quantidade === 'number' && q !== it.quantidade) {
        throw new Error(`O conjunto "${tituloExibicao(it)}" deve ser transferido integralmente com seus componentes.`);
      }
      if (typeof it.quantidade !== 'number' || q > it.quantidade) {
        throw new Error(`Quantidade a transferir de "${tituloExibicao(it)}" excede o total disponível (${it.quantidade ?? '-'}).`);
      }
      isParcialPorId.set(it.id, !it.ehConjunto && it.quantidade > 1 && q < it.quantidade);
    } else {
      isParcialPorId.set(it.id, false);
    }
  });

  movidosOrig.forEach((it) => {
    const inp = selMap.get(it.id)!;
    const parcial = isParcialPorId.get(it.id) === true;
    if (it.conjuntoId && !parcial && !selSet.has(it.conjuntoId)) {
      throw new Error('Componente selecionado sem o conjunto pai. Transfira ambos ou selecione apenas parte da quantidade.');
    }
    if (it.ehConjunto && origItens.some((x) => x.conjuntoId === it.id && !selSet.has(x.id))) {
      throw new Error('Conjunto selecionado sem todos os seus componentes.');
    }
    if (it.conjuntoId && !parcial && selSet.has(it.conjuntoId)) {
      const paiInp = selMap.get(it.conjuntoId);
      if (paiInp && inp.grupoDestino !== paiInp.grupoDestino) {
        throw new Error('Conjunto e componentes devem ir para o mesmo compartimento no destino.');
      }
    }
  });

  const naOrigem: MaterialItem[] = [];
  const movedToDest: MaterialItem[] = [];
  const origRemainMap = new Map<string, MaterialItem>();
  const movedDestMap = new Map<string, MaterialItem>();
  let itensDivididos = 0;

  origItens.forEach((it) => {
    const inp = selMap.get(it.id);
    if (!inp) {
      naOrigem.push(it);
      return;
    }
    const grupoDest = validarTextoAdmin(inp.grupoDestino, 110, true, 'compartimento de destino');
    const parcial = isParcialPorId.get(it.id) === true;

    if (!parcial) {
      const moved: MaterialItem = { ...it, grupo: grupoDest };
      if (inp.observacaoDestino !== undefined) {
        moved.observacaoOficial = validarTextoAdmin(inp.observacaoDestino, 800, false, 'observação oficial no destino');
      }
      movedToDest.push(moved);
      movedDestMap.set(it.id, moved);
    } else {
      itensDivididos += 1;
      const qtdMover = Number(inp.quantidadeMover);
      const qtdFica = (it.quantidade as number) - qtdMover;
      const origRestante: MaterialItem = { ...it, quantidade: qtdFica };
      if (inp.observacaoOrigem !== undefined) {
        origRestante.observacaoOficial = validarTextoAdmin(inp.observacaoOrigem, 800, false, 'observação oficial na origem');
      }
      naOrigem.push(origRestante);
      origRemainMap.set(it.id, origRestante);

      const novoItem: MaterialItem = {
        ...it,
        id: gerarUid('MAT'),
        grupo: grupoDest,
        quantidade: qtdMover,
      };
      delete novoItem.conjuntoId;
      if (inp.observacaoDestino !== undefined) {
        novoItem.observacaoOficial = validarTextoAdmin(inp.observacaoDestino, 800, false, 'observação oficial no destino');
      }
      movedToDest.push(novoItem);
      movedDestMap.set(it.id, novoItem);
    }
  });

  const noDestino = destItens.concat(movedToDest);
  validarVinculosMateriais(naOrigem);
  validarVinculosMateriais(noDestino);

  const pendsMovidas = pendOrigSnap.docs
    .map((d) => d.data() as AlteracaoMaterialRecord)
    .filter((a) => a.status === 'PENDENTE' && selSet.has(a.item_id));

  const agora = new Date().toISOString();
  const transId = gerarUid('TRANS');
  const vOrigNovaId = gerarUid('VER');
  const vDestNovaId = gerarUid('VER');
  const batch = writeBatch(db);
  const pendenciasIdsTransferidas: string[] = [];

  for (const p of pendsMovidas) {
    const inp = selMap.get(p.item_id)!;
    const parcial = isParcialPorId.get(p.item_id) === true;
    const decisao: DecisaoPendenciaRealocacao = inp.decisaoPendencia || 'MANTER';
    const destItem = movedDestMap.get(p.item_id)!;
    const origItem = origRemainMap.get(p.item_id);

    if (!parcial) {
      if (decisao === 'MANTER' || decisao === 'MANTER_AMBOS') {
        const updateAlt: Record<string, unknown> = { unidade_atual: payload.destino };
        if (inp.pendenciaDestinoDescricao !== undefined && inp.pendenciaDestinoDescricao.trim()) {
          const txt = validarTextoAdmin(inp.pendenciaDestinoDescricao, 800, true, 'descrição da pendência');
          if (p.ultimo_resultado === 'MUDOU') updateAlt.ultima_observacao = txt;
          else updateAlt.descricao_original = txt;
        }
        if (inp.pendenciaDestinoQuantidade !== undefined && inp.pendenciaDestinoQuantidade !== null && String(inp.pendenciaDestinoQuantidade).trim() !== '') {
          const qStr = String(inp.pendenciaDestinoQuantidade).trim().slice(0, 20);
          if (p.ultimo_resultado === 'MUDOU') updateAlt.ultima_quantidade = qStr;
          else updateAlt.quantidade_encontrada = qStr;
        }
        batch.update(doc(db, 'alteracoes', p.id), sanitizeFirestoreData(updateAlt));
        const pmovId = gerarUid('PMOV');
        batch.set(
          doc(db, 'pend_movimentacoes', pmovId),
          sanitizeFirestoreData({
            id: pmovId,
            transferencia_id: transId,
            alteracao_id: p.id,
            item_id: p.item_id,
            origem: payload.origem,
            destino: payload.destino,
            criado_em: agora,
          })
        );
        pendenciasIdsTransferidas.push(p.id);
      } else if (decisao === 'APROVAR') {
        const descrBase =
          inp.observacaoDestino !== undefined
            ? inp.observacaoDestino
            : inp.pendenciaDestinoDescricao ?? p.ultima_observacao ?? p.descricao_original;
        const descr = validarTextoAdmin(descrBase, 800, p.tipo === 'CONDICAO', 'observação oficial da alteração');
        if (p.tipo === 'QUANTIDADE') {
          const rawQ =
            inp.pendenciaDestinoQuantidade !== undefined && inp.pendenciaDestinoQuantidade !== null && String(inp.pendenciaDestinoQuantidade).trim() !== ''
              ? inp.pendenciaDestinoQuantidade
              : p.ultima_quantidade || p.quantidade_encontrada;
          const n = Number(rawQ);
          if (!Number.isInteger(n) || n < 0 || n > 99999) {
            throw new Error('Quantidade oficial inválida ao aprovar pendência.');
          }
          destItem.quantidade = n;
        } else if (p.tipo === 'CONDICAO') {
          destItem.condicao = descr ? 'COM_ALTERACAO' : 'CONFORME';
        }
        destItem.observacaoOficial = descr;
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: payload.destino,
            descricao_aprovada: descr || 'NORMALIZADA / SEM OBSERVAÇÃO',
            analisado_em: agora,
            versao_aprovada: vDestNovaId,
          })
        );
      } else if (decisao === 'RESOLVER') {
        const obsDest =
          inp.observacaoDestino !== undefined
            ? validarTextoAdmin(inp.observacaoDestino, 800, false, 'observação oficial no destino')
            : '';
        destItem.observacaoOficial = obsDest;
        if (destItem.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
          destItem.condicao = obsDest ? 'COM_ALTERACAO' : 'CONFORME';
        }
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: payload.destino,
            descricao_aprovada: 'SOLUCIONADA DURANTE TRANSFERÊNCIA',
            analisado_em: agora,
            versao_aprovada: vDestNovaId,
          })
        );
      }
    } else {
      // Transferência parcial: p originalmente pertence ao item na origem (origItem)
      if (decisao === 'MANTER' || decisao === 'MANTER_AMBOS') {
        const updateOrigAlt: Record<string, unknown> = {};
        if (inp.pendenciaOrigemDescricao !== undefined && inp.pendenciaOrigemDescricao.trim()) {
          const txt = validarTextoAdmin(inp.pendenciaOrigemDescricao, 800, true, 'descrição da pendência na origem');
          if (p.ultimo_resultado === 'MUDOU') updateOrigAlt.ultima_observacao = txt;
          else updateOrigAlt.descricao_original = txt;
        }
        if (inp.pendenciaOrigemQuantidade !== undefined && inp.pendenciaOrigemQuantidade !== null && String(inp.pendenciaOrigemQuantidade).trim() !== '') {
          const qStr = String(inp.pendenciaOrigemQuantidade).trim().slice(0, 20);
          if (p.ultimo_resultado === 'MUDOU') updateOrigAlt.ultima_quantidade = qStr;
          else updateOrigAlt.quantidade_encontrada = qStr;
        }
        if (Object.keys(updateOrigAlt).length > 0) {
          batch.update(doc(db, 'alteracoes', p.id), sanitizeFirestoreData(updateOrigAlt));
        }

        if (decisao === 'MANTER_AMBOS') {
          const altDestId = gerarUid('ALT');
          const descDest = validarTextoAdmin(
            inp.pendenciaDestinoDescricao?.trim() ||
              inp.pendenciaOrigemDescricao?.trim() ||
              p.ultima_observacao ||
              p.descricao_original,
            800,
            true,
            'descrição da pendência no destino'
          );
          const qtdDestStr = String(
            inp.pendenciaDestinoQuantidade !== undefined && inp.pendenciaDestinoQuantidade !== null && String(inp.pendenciaDestinoQuantidade).trim() !== ''
              ? inp.pendenciaDestinoQuantidade
              : destItem.quantidade ?? p.ultima_quantidade ?? p.quantidade_encontrada ?? ''
          )
            .trim()
            .slice(0, 20);

          const novaAltDest: AlteracaoMaterialRecord = sanitizeFirestoreData({
            id: altDestId,
            recebimento_id: `ADMIN_SPLIT_${altDestId}`,
            unidade: payload.destino,
            unidade_atual: payload.destino,
            item_id: destItem.id,
            tipo: p.tipo,
            quantidade_encontrada: qtdDestStr,
            descricao_original: descDest,
            origem_ala: p.origem_ala || 'Administração (Divisão de Carga)',
            criado_em: agora,
            status: 'PENDENTE',
            verificacoes_count: 0,
          });
          batch.set(doc(db, 'alteracoes', altDestId), novaAltDest);

          const pmovId = gerarUid('PMOV');
          batch.set(
            doc(db, 'pend_movimentacoes', pmovId),
            sanitizeFirestoreData({
              id: pmovId,
              transferencia_id: transId,
              alteracao_id: altDestId,
              item_id: destItem.id,
              origem: payload.origem,
              destino: payload.destino,
              criado_em: agora,
            })
          );
          pendenciasIdsTransferidas.push(altDestId);
        }
      } else if (decisao === 'APROVAR') {
        const obsOrig =
          inp.observacaoOrigem !== undefined
            ? validarTextoAdmin(inp.observacaoOrigem, 800, false, 'observação oficial na origem')
            : inp.pendenciaOrigemDescricao !== undefined
              ? validarTextoAdmin(inp.pendenciaOrigemDescricao, 800, false, 'observação oficial na origem')
              : origItem?.observacaoOficial || '';
        const obsDest =
          inp.observacaoDestino !== undefined
            ? validarTextoAdmin(inp.observacaoDestino, 800, false, 'observação oficial no destino')
            : inp.pendenciaDestinoDescricao !== undefined
              ? validarTextoAdmin(inp.pendenciaDestinoDescricao, 800, false, 'observação oficial no destino')
              : '';
        if (p.tipo === 'QUANTIDADE') {
          if (
            origItem &&
            inp.pendenciaOrigemQuantidade !== undefined &&
            inp.pendenciaOrigemQuantidade !== null &&
            String(inp.pendenciaOrigemQuantidade).trim() !== ''
          ) {
            const nOrig = Number(inp.pendenciaOrigemQuantidade);
            if (!Number.isInteger(nOrig) || nOrig < 0 || nOrig > 99999) {
              throw new Error('Quantidade oficial de origem inválida ao aprovar pendência.');
            }
            origItem.quantidade = nOrig;
          }
          if (
            inp.pendenciaDestinoQuantidade !== undefined &&
            inp.pendenciaDestinoQuantidade !== null &&
            String(inp.pendenciaDestinoQuantidade).trim() !== ''
          ) {
            const nDest = Number(inp.pendenciaDestinoQuantidade);
            if (!Number.isInteger(nDest) || nDest < 0 || nDest > 99999) {
              throw new Error('Quantidade oficial de destino inválida ao aprovar pendência.');
            }
            destItem.quantidade = nDest;
          }
        } else if (p.tipo === 'CONDICAO') {
          if (origItem) origItem.condicao = obsOrig ? 'COM_ALTERACAO' : 'CONFORME';
          destItem.condicao = obsDest ? 'COM_ALTERACAO' : 'CONFORME';
        }
        if (origItem) {
          origItem.observacaoOficial = obsOrig;
        }
        destItem.observacaoOficial = obsDest;
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: payload.origem,
            descricao_aprovada: obsOrig || obsDest || 'DIVISÃO PARCIAL APROVADA',
            analisado_em: agora,
            versao_aprovada: vOrigNovaId,
          })
        );
      } else if (decisao === 'RESOLVER') {
        const obsOrig =
          inp.observacaoOrigem !== undefined
            ? validarTextoAdmin(inp.observacaoOrigem, 800, false, 'observação oficial na origem')
            : '';
        const obsDest =
          inp.observacaoDestino !== undefined
            ? validarTextoAdmin(inp.observacaoDestino, 800, false, 'observação oficial no destino')
            : '';
        if (origItem) {
          origItem.observacaoOficial = obsOrig;
          if (origItem.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
            origItem.condicao = obsOrig ? 'COM_ALTERACAO' : 'CONFORME';
          }
        }
        destItem.observacaoOficial = obsDest;
        if (destItem.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
          destItem.condicao = obsDest ? 'COM_ALTERACAO' : 'CONFORME';
        }
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: payload.origem,
            descricao_aprovada: 'SOLUCIONADA DURANTE TRANSFERÊNCIA PARCIAL',
            analisado_em: agora,
            versao_aprovada: vOrigNovaId,
          })
        );
      }
    }
  }

  batch.set(
    doc(db, 'versoes', vOrigNovaId),
    sanitizeFirestoreData({
      id: vOrigNovaId,
      unidade: payload.origem,
      numero: Number(vOrig.numero) + 1,
      criado_em: agora,
      autor: email,
      referencia_id: transId,
      itens: naOrigem,
    })
  );
  batch.set(
    doc(db, 'versoes', vDestNovaId),
    sanitizeFirestoreData({
      id: vDestNovaId,
      unidade: payload.destino,
      numero: Number(vDest.numero) + 1,
      criado_em: agora,
      autor: email,
      referencia_id: transId,
      itens: noDestino,
    })
  );

  const regTrans: TransferenciaRecord = sanitizeFirestoreData({
    id: transId,
    chave: payload.chave,
    origem: payload.origem,
    destino: payload.destino,
    origem_antes: vOrig.id,
    destino_antes: vDest.id,
    origem_depois: vOrigNovaId,
    destino_depois: vDestNovaId,
    status: 'CONCLUIDA',
    itens: {
      ids: [...selSet],
      pendencias: pendenciasIdsTransferidas,
      gruposDestino: payload.itensSelecionados.map((x) => ({
        id: x.id,
        grupoDestino: x.grupoDestino,
        quantidadeMover: x.quantidadeMover ?? null,
      })),
    },
    criado_em: agora,
    concluido_em: agora,
  });
  batch.set(doc(db, 'transferencias', transId), regTrans);
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: 'P053_PENDENCIAS_TRANSFERIDAS',
      entidade: 'TRANSFERENCIA',
      entidade_id: transId,
      responsavel: email,
      momento: agora,
      detalhes: {
        origem: payload.origem,
        destino: payload.destino,
        materiais: movedToDest.length,
        itensDivididos,
        pendencias: pendsMovidas.length,
      },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(payload.origem);
  invalidarCacheAdmin(payload.destino);
  return {
    id: transId,
    quantidade: movedToDest.length,
    pendencias: pendsMovidas.length,
    itensDivididos,
  };
}

export interface PendenciaAbertaItemResumo {
  id: string;
  tipo: 'QUANTIDADE' | 'CONDICAO';
  descricao: string;
  descricaoRecente: string;
  quantidade: string;
  quantidadeRecente: string;
  verificacoes: number;
}

export async function carregarPendenciaAbertaDoItemAdmin(
  unidade: string,
  itemId: string
): Promise<PendenciaAbertaItemResumo | null> {
  await getAdminAuth();
  const snap = await getDocs(
    query(collection(db, 'alteracoes'), where('unidade_atual', '==', unidade), limit(300))
  );
  const a = snap.docs
    .map((d) => d.data() as AlteracaoMaterialRecord)
    .find((x) => x.status === 'PENDENTE' && x.item_id === itemId);
  if (!a) return null;
  return {
    id: a.id,
    tipo: a.tipo,
    descricao: a.descricao_original,
    descricaoRecente: a.ultimo_resultado === 'MUDOU' ? a.ultima_observacao || '' : '',
    quantidade: a.quantidade_encontrada,
    quantidadeRecente: a.ultimo_resultado === 'MUDOU' ? a.ultima_quantidade || '' : '',
    verificacoes: Number(a.verificacoes_count || 0),
  };
}

export async function realocarMaterialUnificadoAdmin(payload: {
  unidadeOrigem: string;
  versaoOrigemId: string;
  itemId: string;
  unidadeDestino: string;
  grupoDestino: string;
  novoGrupoCriado?: boolean;
  conjuntoDestinoId?: string;
  quantidadeMover?: number | null;
  observacaoOrigem?: string;
  observacaoDestino?: string;
  motivo?: string;
  decisaoPendencia?: DecisaoPendenciaRealocacao;
  pendenciaDescricaoOficial?: string;
  pendenciaQuantidadeOficial?: number | string | null;
  pendenciaOrigemDescricao?: string;
  pendenciaOrigemQuantidade?: number | string | null;
  pendenciaDestinoDescricao?: string;
  pendenciaDestinoQuantidade?: number | string | null;
}): Promise<{
  unidadeOrigem: string;
  unidadeDestino: string;
  versaoOrigemNumero?: number;
  versaoDestinoNumero: number;
  movidosCount: number;
  pendenciasTratadas: number;
  transferenciaId?: string;
  splitRealizado: boolean;
  novoItemId?: string;
}> {
  const { email } = await getAdminAuth();
  const unidadeOrigem = validarTextoAdmin(payload.unidadeOrigem, 80, true, 'unidade de origem');
  const unidadeDestino = validarTextoAdmin(payload.unidadeDestino, 80, true, 'unidade de destino');
  const grupoDestino = validarTextoAdmin(payload.grupoDestino, 110, true, 'compartimento de destino');
  const conjuntoDestinoId = validarTextoAdmin(payload.conjuntoDestinoId || '', 120, false, 'conjunto de destino');
  const motivo = validarTextoAdmin(payload.motivo || '', 300, false, 'motivo da realocação');
  const mesmaUnidade = unidadeOrigem === unidadeDestino;

  const [vOrig, vDest, pendOrigSnap, acautSnap, extrasDestSnap] = await Promise.all([
    lerUltimaVersao('versoes', unidadeOrigem, true),
    mesmaUnidade ? Promise.resolve(null) : lerUltimaVersao('versoes', unidadeDestino, true),
    getDocs(query(collection(db, 'alteracoes'), where('unidade_atual', '==', unidadeOrigem), limit(300))),
    mesmaUnidade
      ? Promise.resolve(null)
      : getDocs(query(collection(db, 'acautelamentos'), where('unidade', '==', unidadeOrigem), limit(200))),
    getDoc(doc(db, 'config', `P036_COMPARTIMENTOS_${unidadeDestino}`)),
  ]);

  if (String(vOrig.id) !== String(payload.versaoOrigemId)) {
    throw new Error('O mapa da unidade de origem foi atualizado por outro usuário. Recarregue antes de realocar.');
  }

  const origItens: MaterialItem[] = JSON.parse(JSON.stringify(vOrig.itens));
  const destBaseVersao = mesmaUnidade ? vOrig : vDest!;
  const destItens: MaterialItem[] = mesmaUnidade
    ? origItens
    : JSON.parse(JSON.stringify(destBaseVersao.itens));

  const alvo = origItens.find((x) => x.id === payload.itemId);
  if (!alvo || !itemAtivo(alvo) || alvo.oculto) {
    throw new Error('Material não encontrado, desativado ou oculto.');
  }

  if (alvo.ehConjunto && conjuntoDestinoId) {
    throw new Error('Um conjunto não pode ser vinculado dentro de outro conjunto.');
  }

  const qtdTotal = typeof alvo.quantidade === 'number' ? alvo.quantidade : null;
  let isParcial = false;
  let qtdMoverNum: number | null = null;
  if (payload.quantidadeMover !== undefined && payload.quantidadeMover !== null) {
    const q = Number(payload.quantidadeMover);
    if (!Number.isInteger(q) || q < 1) {
      throw new Error('A quantidade a movimentar deve ser um número inteiro maior que zero.');
    }
    if (alvo.ehConjunto && qtdTotal !== null && q !== qtdTotal) {
      throw new Error('Conjuntos devem ser movimentados integralmente com seus componentes.');
    }
    if (qtdTotal === null || q > qtdTotal) {
      throw new Error('A quantidade a movimentar não pode exceder a quantidade disponível na origem.');
    }
    qtdMoverNum = q;
    isParcial = !alvo.ehConjunto && qtdTotal > 1 && q < qtdTotal;
  }

  const movidosSet = new Set<string>([alvo.id]);
  if (alvo.ehConjunto) {
    origItens
      .filter((x) => x.conjuntoId === alvo.id)
      .forEach((child) => movidosSet.add(child.id));
  }
  const movidosOrig = origItens.filter((x) => movidosSet.has(x.id));

  if (!mesmaUnidade && acautSnap) {
    const acautAtivos = new Set(
      acautSnap.docs
        .map((d) => d.data() as AcautelamentoRecord)
        .filter((a) => a.status === 'ATIVO')
        .map((a) => a.item_id)
    );
    if (movidosOrig.some((it) => acautAtivos.has(it.id))) {
      throw new Error('Este material (ou componente do conjunto) está acautelado. Registre a devolução antes de transferir de unidade.');
    }
  }

  let extrasDest: string[] = [];
  if (extrasDestSnap.exists()) {
    try {
      const parsed = JSON.parse(String(extrasDestSnap.data()?.valor || '[]'));
      if (Array.isArray(parsed)) extrasDest = parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      extrasDest = [];
    }
  }
  const gruposExistentesDest = new Set([
    ...destItens.map((i) => String(i.grupo || '').trim()).filter(Boolean),
    ...extrasDest,
  ]);
  if (!gruposExistentesDest.has(grupoDestino) && payload.novoGrupoCriado !== true) {
    throw new Error('Compartimento de destino não cadastrado. Selecione um existente ou crie um novo.');
  }

  if (conjuntoDestinoId) {
    if (movidosSet.has(conjuntoDestinoId)) {
      throw new Error('Um item não pode ser vinculado a si mesmo.');
    }
    const conjDest = destItens.find((x) => x.id === conjuntoDestinoId);
    if (!conjDest || conjDest.ehConjunto !== true || !itemAtivo(conjDest) || conjDest.oculto) {
      throw new Error('Conjunto de destino inválido ou inativo.');
    }
    if (conjDest.grupo !== grupoDestino) {
      throw new Error('O conjunto de destino selecionado pertence a outro compartimento.');
    }
  }

  const pendsMovidas = pendOrigSnap.docs
    .map((d) => d.data() as AlteracaoMaterialRecord)
    .filter((a) => a.status === 'PENDENTE' && movidosSet.has(a.item_id));

  const decisao: DecisaoPendenciaRealocacao = payload.decisaoPendencia || 'MANTER';
  if (pendsMovidas.length > 0 && !['MANTER', 'MANTER_AMBOS', 'APROVAR', 'RESOLVER'].includes(decisao)) {
    throw new Error('Escolha como tratar a alteração pendente durante a realocação.');
  }

  const obsOrigValidada =
    payload.observacaoOrigem !== undefined
      ? validarTextoAdmin(payload.observacaoOrigem, 800, false, 'observação oficial na origem')
      : undefined;
  const obsDestValidada =
    payload.observacaoDestino !== undefined
      ? validarTextoAdmin(payload.observacaoDestino, 800, false, 'observação oficial no destino')
      : undefined;

  const agora = new Date().toISOString();
  const vOrigNovaId = gerarUid('VER');
  const vDestNovaId = mesmaUnidade ? vOrigNovaId : gerarUid('VER');
  const transId = mesmaUnidade ? undefined : gerarUid('TRANS');
  const batch = writeBatch(db);

  let itemDestinoPrincipal: MaterialItem;
  let movidosDestinoLista: MaterialItem[];

  if (isParcial && qtdMoverNum !== null && qtdTotal !== null) {
    alvo.quantidade = qtdTotal - qtdMoverNum;
    if (obsOrigValidada !== undefined) {
      alvo.observacaoOficial = obsOrigValidada;
    }

    const novoItem: MaterialItem = JSON.parse(JSON.stringify(alvo));
    novoItem.id = gerarUid('MAT');
    novoItem.quantidade = qtdMoverNum;
    novoItem.grupo = grupoDestino;
    if (conjuntoDestinoId) {
      novoItem.conjuntoId = conjuntoDestinoId;
    } else {
      delete novoItem.conjuntoId;
    }
    if (obsDestValidada !== undefined) {
      novoItem.observacaoOficial = obsDestValidada;
    }
    itemDestinoPrincipal = novoItem;
    movidosDestinoLista = [novoItem];

    if (mesmaUnidade) {
      origItens.push(novoItem);
    }
  } else {
    movidosOrig.forEach((it) => {
      it.grupo = grupoDestino;
      if (it.id === alvo.id && !it.ehConjunto) {
        if (conjuntoDestinoId) {
          it.conjuntoId = conjuntoDestinoId;
        } else {
          delete it.conjuntoId;
        }
        if (obsDestValidada !== undefined) {
          it.observacaoOficial = obsDestValidada;
        }
      }
    });
    itemDestinoPrincipal = alvo;
    movidosDestinoLista = movidosOrig;
  }

  const pendenciasTransIds: string[] = [];

  // Tratar pendências vinculadas aos itens movidos/divididos
  for (const p of pendsMovidas) {
    if (!isParcial) {
      const itemRef = movidosDestinoLista.find((x) => x.id === p.item_id)!;
      if (decisao === 'MANTER' || decisao === 'MANTER_AMBOS') {
        const updateAlt: Record<string, unknown> = {};
        if (!mesmaUnidade) {
          updateAlt.unidade_atual = unidadeDestino;
        }
        const descEditada =
          p.item_id === alvo.id
            ? payload.pendenciaOrigemDescricao ?? payload.pendenciaDestinoDescricao
            : undefined;
        const qtyEditada =
          p.item_id === alvo.id
            ? payload.pendenciaOrigemQuantidade ?? payload.pendenciaDestinoQuantidade
            : undefined;
        if (descEditada !== undefined && descEditada.trim()) {
          const txt = validarTextoAdmin(descEditada, 800, true, 'descrição da pendência');
          if (p.ultimo_resultado === 'MUDOU') updateAlt.ultima_observacao = txt;
          else updateAlt.descricao_original = txt;
        }
        if (qtyEditada !== undefined && qtyEditada !== null && String(qtyEditada).trim() !== '') {
          const qStr = String(qtyEditada).trim().slice(0, 20);
          if (p.ultimo_resultado === 'MUDOU') updateAlt.ultima_quantidade = qStr;
          else updateAlt.quantidade_encontrada = qStr;
        }
        if (Object.keys(updateAlt).length > 0) {
          batch.update(doc(db, 'alteracoes', p.id), sanitizeFirestoreData(updateAlt));
        }
        if (!mesmaUnidade) {
          const pmovId = gerarUid('PMOV');
          batch.set(
            doc(db, 'pend_movimentacoes', pmovId),
            sanitizeFirestoreData({
              id: pmovId,
              transferencia_id: transId || '',
              alteracao_id: p.id,
              item_id: p.item_id,
              origem: unidadeOrigem,
              destino: unidadeDestino,
              criado_em: agora,
            })
          );
          pendenciasTransIds.push(p.id);
        }
      } else if (decisao === 'APROVAR') {
        const isPrimary = p.item_id === alvo.id;
        const descrBase = isPrimary
          ? obsDestValidada !== undefined
            ? obsDestValidada
            : payload.pendenciaDescricaoOficial ?? p.ultima_observacao ?? p.descricao_original
          : p.ultima_observacao || p.descricao_original;
        const descr = validarTextoAdmin(descrBase, 800, p.tipo === 'CONDICAO', 'observação oficial da alteração');
        if (p.tipo === 'QUANTIDADE') {
          const rawQ =
            isPrimary &&
            payload.pendenciaQuantidadeOficial !== undefined &&
            payload.pendenciaQuantidadeOficial !== '' &&
            payload.pendenciaQuantidadeOficial !== null
              ? payload.pendenciaQuantidadeOficial
              : p.ultima_quantidade || p.quantidade_encontrada;
          const n = Number(rawQ);
          if (!Number.isInteger(n) || n < 0 || n > 99999) {
            throw new Error('Quantidade oficial inválida ao aprovar pendência.');
          }
          itemRef.quantidade = n;
        } else if (p.tipo === 'CONDICAO') {
          itemRef.condicao = descr ? 'COM_ALTERACAO' : 'CONFORME';
        }
        itemRef.observacaoOficial = descr;
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: unidadeDestino,
            descricao_aprovada: descr || 'NORMALIZADA / SEM OBSERVAÇÃO',
            analisado_em: agora,
            versao_aprovada: vDestNovaId,
          })
        );
      } else if (decisao === 'RESOLVER') {
        const obsFinal = p.item_id === alvo.id && obsDestValidada !== undefined ? obsDestValidada : '';
        itemRef.observacaoOficial = obsFinal;
        if (itemRef.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
          itemRef.condicao = obsFinal ? 'COM_ALTERACAO' : 'CONFORME';
        }
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: unidadeDestino,
            descricao_aprovada: 'SOLUCIONADA DURANTE REALOCAÇÃO',
            analisado_em: agora,
            versao_aprovada: vDestNovaId,
          })
        );
      }
    } else {
      // Divisão parcial com pendência vinculada ao item de origem
      if (decisao === 'MANTER' || decisao === 'MANTER_AMBOS') {
        const updateOrigAlt: Record<string, unknown> = {};
        if (payload.pendenciaOrigemDescricao !== undefined && payload.pendenciaOrigemDescricao.trim()) {
          const txt = validarTextoAdmin(payload.pendenciaOrigemDescricao, 800, true, 'descrição da pendência na origem');
          if (p.ultimo_resultado === 'MUDOU') updateOrigAlt.ultima_observacao = txt;
          else updateOrigAlt.descricao_original = txt;
        }
        if (
          payload.pendenciaOrigemQuantidade !== undefined &&
          payload.pendenciaOrigemQuantidade !== null &&
          String(payload.pendenciaOrigemQuantidade).trim() !== ''
        ) {
          const qStr = String(payload.pendenciaOrigemQuantidade).trim().slice(0, 20);
          if (p.ultimo_resultado === 'MUDOU') updateOrigAlt.ultima_quantidade = qStr;
          else updateOrigAlt.quantidade_encontrada = qStr;
        }
        if (Object.keys(updateOrigAlt).length > 0) {
          batch.update(doc(db, 'alteracoes', p.id), sanitizeFirestoreData(updateOrigAlt));
        }

        if (decisao === 'MANTER_AMBOS') {
          const altDestId = gerarUid('ALT');
          const descDest = validarTextoAdmin(
            payload.pendenciaDestinoDescricao?.trim() ||
              payload.pendenciaOrigemDescricao?.trim() ||
              p.ultima_observacao ||
              p.descricao_original,
            800,
            true,
            'descrição da pendência no destino'
          );
          const qtdDestStr = String(
            payload.pendenciaDestinoQuantidade !== undefined &&
              payload.pendenciaDestinoQuantidade !== null &&
              String(payload.pendenciaDestinoQuantidade).trim() !== ''
              ? payload.pendenciaDestinoQuantidade
              : itemDestinoPrincipal.quantidade ?? p.ultima_quantidade ?? p.quantidade_encontrada ?? ''
          )
            .trim()
            .slice(0, 20);

          const novaAltDest: AlteracaoMaterialRecord = sanitizeFirestoreData({
            id: altDestId,
            recebimento_id: `ADMIN_SPLIT_${altDestId}`,
            unidade: unidadeDestino,
            unidade_atual: unidadeDestino,
            item_id: itemDestinoPrincipal.id,
            tipo: p.tipo,
            quantidade_encontrada: qtdDestStr,
            descricao_original: descDest,
            origem_ala: p.origem_ala || 'Administração (Divisão de Carga)',
            criado_em: agora,
            status: 'PENDENTE',
            verificacoes_count: 0,
          });
          batch.set(doc(db, 'alteracoes', altDestId), novaAltDest);

          if (!mesmaUnidade) {
            const pmovId = gerarUid('PMOV');
            batch.set(
              doc(db, 'pend_movimentacoes', pmovId),
              sanitizeFirestoreData({
                id: pmovId,
                transferencia_id: transId || '',
                alteracao_id: altDestId,
                item_id: itemDestinoPrincipal.id,
                origem: unidadeOrigem,
                destino: unidadeDestino,
                criado_em: agora,
              })
            );
          }
          pendenciasTransIds.push(altDestId);
        }
      } else if (decisao === 'APROVAR') {
        const obsOrig =
          obsOrigValidada !== undefined
            ? obsOrigValidada
            : payload.pendenciaOrigemDescricao !== undefined
              ? validarTextoAdmin(payload.pendenciaOrigemDescricao, 800, false, 'observação oficial na origem')
              : alvo.observacaoOficial || '';
        const obsDest =
          obsDestValidada !== undefined
            ? obsDestValidada
            : payload.pendenciaDestinoDescricao !== undefined
              ? validarTextoAdmin(payload.pendenciaDestinoDescricao, 800, false, 'observação oficial no destino')
              : payload.pendenciaDescricaoOficial !== undefined
                ? validarTextoAdmin(payload.pendenciaDescricaoOficial, 800, false, 'observação oficial no destino')
                : '';

        if (p.tipo === 'QUANTIDADE') {
          if (
            payload.pendenciaOrigemQuantidade !== undefined &&
            payload.pendenciaOrigemQuantidade !== null &&
            String(payload.pendenciaOrigemQuantidade).trim() !== ''
          ) {
            const nOrig = Number(payload.pendenciaOrigemQuantidade);
            if (!Number.isInteger(nOrig) || nOrig < 0 || nOrig > 99999) {
              throw new Error('Quantidade oficial de origem inválida ao aprovar pendência.');
            }
            alvo.quantidade = nOrig;
          }
          if (
            payload.pendenciaDestinoQuantidade !== undefined &&
            payload.pendenciaDestinoQuantidade !== null &&
            String(payload.pendenciaDestinoQuantidade).trim() !== ''
          ) {
            const nDest = Number(payload.pendenciaDestinoQuantidade);
            if (!Number.isInteger(nDest) || nDest < 0 || nDest > 99999) {
              throw new Error('Quantidade oficial de destino inválida ao aprovar pendência.');
            }
            itemDestinoPrincipal.quantidade = nDest;
          }
        } else if (p.tipo === 'CONDICAO') {
          alvo.condicao = obsOrig ? 'COM_ALTERACAO' : 'CONFORME';
          itemDestinoPrincipal.condicao = obsDest ? 'COM_ALTERACAO' : 'CONFORME';
        }
        alvo.observacaoOficial = obsOrig;
        itemDestinoPrincipal.observacaoOficial = obsDest;

        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: unidadeOrigem,
            descricao_aprovada: obsOrig || obsDest || 'DIVISÃO PARCIAL APROVADA',
            analisado_em: agora,
            versao_aprovada: vOrigNovaId,
          })
        );
      } else if (decisao === 'RESOLVER') {
        const obsOrig = obsOrigValidada !== undefined ? obsOrigValidada : '';
        const obsDest = obsDestValidada !== undefined ? obsDestValidada : '';
        alvo.observacaoOficial = obsOrig;
        itemDestinoPrincipal.observacaoOficial = obsDest;
        if (alvo.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
          alvo.condicao = obsOrig ? 'COM_ALTERACAO' : 'CONFORME';
        }
        if (itemDestinoPrincipal.condicao === 'COM_ALTERACAO' || p.tipo === 'CONDICAO') {
          itemDestinoPrincipal.condicao = obsDest ? 'COM_ALTERACAO' : 'CONFORME';
        }
        batch.update(
          doc(db, 'alteracoes', p.id),
          sanitizeFirestoreData({
            status: 'APROVADA',
            unidade_atual: unidadeOrigem,
            descricao_aprovada: 'SOLUCIONADA DURANTE REALOCAÇÃO PARCIAL',
            analisado_em: agora,
            versao_aprovada: vOrigNovaId,
          })
        );
      }
    }
  }

  let versaoOrigemNumero: number | undefined;
  let versaoDestinoNumero: number;

  if (mesmaUnidade) {
    validarVinculosMateriais(origItens);
    versaoDestinoNumero = Number(vOrig.numero) + 1;
    batch.set(
      doc(db, 'versoes', vDestNovaId),
      sanitizeFirestoreData({
        id: vDestNovaId,
        unidade: unidadeOrigem,
        numero: versaoDestinoNumero,
        criado_em: agora,
        autor: email,
        itens: origItens,
      })
    );
  } else {
    const naOrigem = isParcial ? origItens : origItens.filter((x) => !movidosSet.has(x.id));
    const noDestino = destItens.concat(movidosDestinoLista);
    validarVinculosMateriais(naOrigem);
    validarVinculosMateriais(noDestino);

    versaoOrigemNumero = Number(vOrig.numero) + 1;
    versaoDestinoNumero = Number(destBaseVersao.numero) + 1;

    batch.set(
      doc(db, 'versoes', vOrigNovaId),
      sanitizeFirestoreData({
        id: vOrigNovaId,
        unidade: unidadeOrigem,
        numero: versaoOrigemNumero,
        criado_em: agora,
        autor: email,
        referencia_id: transId,
        itens: naOrigem,
      })
    );
    batch.set(
      doc(db, 'versoes', vDestNovaId),
      sanitizeFirestoreData({
        id: vDestNovaId,
        unidade: unidadeDestino,
        numero: versaoDestinoNumero,
        criado_em: agora,
        autor: email,
        referencia_id: transId,
        itens: noDestino,
      })
    );

    const regTrans: TransferenciaRecord = sanitizeFirestoreData({
      id: transId!,
      chave: gerarUid('REALOC'),
      origem: unidadeOrigem,
      destino: unidadeDestino,
      origem_antes: vOrig.id,
      destino_antes: destBaseVersao.id,
      origem_depois: vOrigNovaId,
      destino_depois: vDestNovaId,
      status: 'CONCLUIDA',
      itens: {
        ids: isParcial ? [alvo.id] : [...movidosSet],
        pendencias: pendenciasTransIds,
        gruposDestino: movidosDestinoLista.map((it) => ({
          id: it.id,
          grupoDestino,
          quantidadeMover: isParcial ? qtdMoverNum : it.quantidade ?? null,
        })),
      },
      criado_em: agora,
      concluido_em: agora,
    });
    batch.set(doc(db, 'transferencias', transId!), regTrans);
  }

  if (payload.novoGrupoCriado && !gruposExistentesDest.has(grupoDestino)) {
    const cfgId = `P036_COMPARTIMENTOS_${unidadeDestino}`;
    batch.set(
      doc(db, 'config', cfgId),
      sanitizeFirestoreData({
        chave: cfgId,
        valor: JSON.stringify([...new Set([...extrasDest, grupoDestino])]),
      })
    );
  }

  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: mesmaUnidade ? 'REALOCACAO_INTERNA_UNIFICADA' : 'TRANSFERENCIA_UNIFICADA_1_PASSO',
      entidade: 'MATERIAL',
      entidade_id: alvo.id,
      responsavel: email,
      momento: agora,
      detalhes: {
        origem: unidadeOrigem,
        destino: unidadeDestino,
        grupoDestino,
        conjuntoDestinoId: conjuntoDestinoId || '',
        movidos: movidosDestinoLista.length,
        splitRealizado: isParcial,
        quantidadeMovida: isParcial ? qtdMoverNum : alvo.quantidade ?? null,
        novoItemId: isParcial ? itemDestinoPrincipal.id : '',
        pendencias: pendsMovidas.length,
        decisaoPendencia: pendsMovidas.length ? decisao : 'SEM_PENDENCIA',
        motivo: motivo || '',
      },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(unidadeOrigem);
  if (!mesmaUnidade) invalidarCacheAdmin(unidadeDestino);

  return {
    unidadeOrigem,
    unidadeDestino,
    versaoOrigemNumero,
    versaoDestinoNumero,
    movidosCount: movidosDestinoLista.length,
    pendenciasTratadas: pendsMovidas.length,
    transferenciaId: transId,
    splitRealizado: isParcial,
    novoItemId: isParcial ? itemDestinoPrincipal.id : undefined,
  };
}

export async function converterObservacaoEmAlteracaoMaterialAdmin(payload: {
  unidade: string;
  versaoId: string;
  itemId: string;
  tipo?: 'CONDICAO' | 'QUANTIDADE';
  descricao?: string;
}): Promise<{ versaoId: string; numero: number; alteracaoId: string }> {
  const { email } = await getAdminAuth();
  const [versao, pendSnap] = await Promise.all([
    lerUltimaVersao('versoes', payload.unidade, true),
    getDocs(query(collection(db, 'alteracoes'), where('unidade_atual', '==', payload.unidade), limit(300))),
  ]);
  if (String(versao.id) !== String(payload.versaoId)) {
    throw new Error('O mapa desta unidade foi atualizado. Recarregue antes de converter.');
  }
  const jaTemPendencia = pendSnap.docs
    .map((d) => d.data() as AlteracaoMaterialRecord)
    .some((a) => a.status === 'PENDENTE' && a.item_id === payload.itemId);
  if (jaTemPendencia) {
    throw new Error('Este material já possui uma alteração pendente em aberto.');
  }

  const itens: MaterialItem[] = JSON.parse(JSON.stringify(versao.itens));
  const alvo = itens.find((x) => x.id === payload.itemId);
  if (!alvo || !itemAtivo(alvo) || alvo.oculto) {
    throw new Error('Material não encontrado ou inativo.');
  }
  const texto = validarTextoAdmin(
    payload.descricao ?? alvo.observacaoOficial,
    800,
    true,
    'descrição da alteração'
  );

  const obsAntes = String(alvo.observacaoOficial || '');
  alvo.observacaoOficial = '';
  if (alvo.condicao === 'COM_ALTERACAO') {
    alvo.condicao = 'CONFORME';
  }

  const agora = new Date().toISOString();
  const verId = gerarUid('VER');
  const altId = gerarUid('ALT');
  const numeroNovo = Number(versao.numero) + 1;

  const novaAlteracao: AlteracaoMaterialRecord = sanitizeFirestoreData({
    id: altId,
    recebimento_id: `ADMIN_OBS_${altId}`,
    unidade: payload.unidade,
    unidade_atual: payload.unidade,
    item_id: alvo.id,
    tipo: payload.tipo === 'QUANTIDADE' ? 'QUANTIDADE' : 'CONDICAO',
    quantidade_encontrada:
      alvo.quantidade !== null && alvo.quantidade !== undefined ? String(alvo.quantidade) : '',
    descricao_original: texto,
    origem_ala: 'Administração (Obs. Convertida)',
    criado_em: agora,
    status: 'PENDENTE',
    verificacoes_count: 0,
  });

  const batch = writeBatch(db);
  batch.set(
    doc(db, 'versoes', verId),
    sanitizeFirestoreData({
      id: verId,
      unidade: payload.unidade,
      numero: numeroNovo,
      criado_em: agora,
      autor: email,
      referencia_id: altId,
      itens,
    })
  );
  batch.set(doc(db, 'alteracoes', altId), novaAlteracao);
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: 'OBS_OFICIAL_CONVERTIDA_EM_ALTERACAO',
      entidade: 'ALTERACAO',
      entidade_id: altId,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidade: payload.unidade,
        itemId: alvo.id,
        versaoAnterior: versao.id,
        versaoNova: verId,
        antes: obsAntes,
        depois: texto,
      },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: verId, numero: numeroNovo, alteracaoId: altId };
}

export async function converterObservacaoEmOcorrenciaViaturaAdmin(payload: {
  unidade: string;
  versaoId: string;
  itemId: string;
  descricao?: string;
}): Promise<{ versaoId: string; numero: number; ocorrenciaId: string }> {
  const { email } = await getAdminAuth();
  const [versoes, abertasSnap] = await Promise.all([
    lerTodasVersoesUnidade('versoes_viatura', payload.unidade),
    getDocs(query(collection(db, 'viatura_ocorrencias'), where('unidade', '==', payload.unidade), limit(200))),
  ]);
  const ultima = versoes.length ? versoes[versoes.length - 1] : null;
  if (ultima && String(ultima.id) !== String(payload.versaoId)) {
    throw new Error('O checklist desta viatura foi atualizado. Recarregue antes de converter.');
  }
  if (!ultima && payload.versaoId !== 'PADRAO') {
    throw new Error('Versão do checklist de viatura inconsistente.');
  }

  const jaAberta = abertasSnap.docs
    .map((d) => d.data() as ViaturaOcorrenciaRecord)
    .some((o) => o.status === 'ABERTA' && o.item_id === payload.itemId);
  if (jaAberta) {
    throw new Error('Este sistema da viatura já possui uma ocorrência em aberto.');
  }

  const newItems: ViaturaCheckItem[] = ultima
    ? JSON.parse(JSON.stringify(ultima.itens))
    : VIATURA_ITENS_PADRAO.map((i) => ({ ...i }));
  const item = newItems.find((i) => i.id === payload.itemId);
  if (!item) throw new Error('Sistema da viatura não encontrado.');

  const obsAntes = String(item.observacaoOficial || '');
  const texto = validarTextoAdmin(
    payload.descricao ?? obsAntes,
    500,
    true,
    'descrição da ocorrência da viatura'
  );
  item.observacaoOficial = '';

  const agora = new Date().toISOString();
  const vvId = gerarUid('VV');
  const ocoId = gerarUid('OCO');
  const numeroNovo = ultima ? Number(ultima.numero) + 1 : 1;

  const novaOcorrencia: ViaturaOcorrenciaRecord = sanitizeFirestoreData({
    id: ocoId,
    recebimento_id: `ADMIN_OBS_${ocoId}`,
    unidade: payload.unidade,
    item_id: item.id,
    descricao_original: texto,
    criado_em: agora,
    status: 'ABERTA',
    acompanhamentos_count: 0,
  });

  const batch = writeBatch(db);
  batch.set(
    doc(db, 'versoes_viatura', vvId),
    sanitizeFirestoreData({
      id: vvId,
      unidade: payload.unidade,
      numero: numeroNovo,
      criado_em: agora,
      autor: email,
      referencia_id: ocoId,
      itens: newItems,
    })
  );
  batch.set(doc(db, 'viatura_ocorrencias', ocoId), novaOcorrencia);
  const evtId = gerarUid('EVT');
  batch.set(
    doc(db, 'auditoria', evtId),
    sanitizeFirestoreData({
      id: evtId,
      evento: 'VIATURA_OBS_CONVERTIDA_EM_OCORRENCIA',
      entidade: 'VIATURA',
      entidade_id: ocoId,
      responsavel: email,
      momento: agora,
      detalhes: {
        unidade: payload.unidade,
        item: item.id,
        versaoAnterior: ultima?.id || 'PADRAO',
        versaoNova: vvId,
        antes: obsAntes,
        depois: texto,
      },
    })
  );

  await batch.commit();
  invalidarCacheAdmin(payload.unidade);
  return { versaoId: vvId, numero: numeroNovo, ocorrenciaId: ocoId };
}

// ============================================================
// 8. RELATÓRIO HISTÓRICO ADMINISTRATIVO 90 DIAS (P040 / P057)
// ============================================================

export async function consultarRelatorioPeriodoAdmin(payload: {
  inicio: string;
  fim: string;
  unidade?: string;
  alaId?: string;
}) {
  await getAdminAuth();
  const { inicio, fim, unidade = '', alaId = '' } = payload;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fim)) {
    throw new Error('Informe datas válidas (AAAA-MM-DD).');
  }
  const s = new Date(`${inicio}T12:00:00Z`);
  const e = new Date(`${fim}T12:00:00Z`);
  const diff = Math.round((e.getTime() - s.getTime()) / 86400000);
  if (diff < 0 || diff > 89) {
    throw new Error('Selecione um período de no máximo 90 dias, incluindo as duas datas.');
  }

  const opcoes = await carregarOpcoesPublicas();
  const marco = opcoes.p057Marco;
  const { inicioUtc } = intervaloUtcDiaBrt(inicio);
  const { fimUtc } = intervaloUtcDiaBrt(fim);
  const nomesUnidades = Object.fromEntries(opcoes.todasUnidades.map((u) => [u.id, u.nome]));
  const nomeUn = (id: string) => nomesUnidades[id] || id;
  const inRange = (dt?: string) => {
    if (!dt) return false;
    const d = diaCivilBrt(dt).chave;
    return d >= inicio && d <= fim && p057DepoisMarco(dt, marco);
  };

  // Consultas filtradas por intervalo de datas + última versão de cada unidade para reduzir tráfego e leituras.
  const [
    mrSnap,
    vrSnap,
    altSnap,
    verifSnap,
    ocoSnap,
    acompSnap,
    vrespSnap,
    geraisSnap,
    geraisHistSnap,
    movSnap,
    movItensSnap,
    sitSnap,
    lacresSnap,
    transSnap,
    audSnap,
    ultimasVersoesMat,
    ultimasVersoesVtr,
  ] = await Promise.all([
    getDocs(query(collection(db, 'recebimentos'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'viatura_recebimentos'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'alteracoes'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'verificacoes'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'viatura_ocorrencias'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'viatura_acompanhamentos'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'viatura_respostas'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'gerais'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1000))),
    getDocs(query(collection(db, 'gerais_historico'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'movimentacoes_lotes'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1000))),
    getDocs(query(collection(db, 'movimentacoes_itens'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1500))),
    getDocs(query(collection(db, 'hist_situacoes'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(1000))),
    getDocs(query(collection(db, 'lacres'), limit(600))),
    getDocs(query(collection(db, 'transferencias'), where('criado_em', '>=', inicioUtc), where('criado_em', '<=', fimUtc), limit(500))),
    getDocs(query(collection(db, 'auditoria'), where('momento', '>=', inicioUtc), where('momento', '<=', fimUtc), limit(1500))),
    Promise.all(
      opcoes.todasUnidades
        .filter((u) => u.materiais)
        .map((u) => lerUltimaVersao('versoes', u.id).catch(() => null))
    ),
    Promise.all(
      opcoes.todasUnidades
        .filter((u) => u.viatura)
        .map((u) => lerUltimaVersao('versoes_viatura', u.id).catch(() => null))
    ),
  ]);

  const nomeItemMap: Record<string, string> = {};
  ultimasVersoesMat.forEach((v) => {
    if (!v) return;
    (v.itens as MaterialItem[]).forEach((it) => {
      if (it?.id && it?.nome) nomeItemMap[it.id] = it.nome;
    });
  });

  const nomeV: Record<string, string> = Object.fromEntries(VIATURA_ITENS_PADRAO.map((i) => [i.id, i.nome]));
  ultimasVersoesVtr.forEach((v) => {
    if (!v) return;
    (v.itens as ViaturaCheckItem[]).forEach((it) => {
      if (it?.id && it?.nome) nomeV[it.id] = it.nome;
    });
  });

  const mrById: Record<string, RecebimentoRecord> = Object.fromEntries(
    mrSnap.docs.map((d) => [d.id, d.data() as RecebimentoRecord])
  );
  const vrById: Record<string, RecebimentoRecord> = Object.fromEntries(
    vrSnap.docs.map((d) => [d.id, d.data() as RecebimentoRecord])
  );
  const altById: Record<string, AlteracaoMaterialRecord> = Object.fromEntries(
    altSnap.docs.map((d) => [d.id, d.data() as AlteracaoMaterialRecord])
  );
  const ocoById: Record<string, ViaturaOcorrenciaRecord> = Object.fromEntries(
    ocoSnap.docs.map((d) => [d.id, d.data() as ViaturaOcorrenciaRecord])
  );
  const geraisById: Record<string, GeralRecord> = Object.fromEntries(
    geraisSnap.docs.map((d) => [d.id, d.data() as GeralRecord])
  );

  // Buscar referências anteriores ao início do período quando houver verificações/acompanhamentos no período
  const missingAltIds = [
    ...new Set(
      verifSnap.docs
        .map((d) => (d.data() as VerificacaoMaterialRecord).alteracao_id)
        .filter((id) => id && !altById[id])
    ),
  ];
  const missingOcoIds = [
    ...new Set(
      acompSnap.docs
        .map((d) => (d.data() as ViaturaAcompRecord).ocorrencia_id)
        .filter((id) => id && !ocoById[id])
    ),
  ];
  const missingGeralIds = [
    ...new Set(
      geraisHistSnap.docs
        .map((d) => (d.data() as GeralHistRecord).ocorrencia_id)
        .filter((id) => id && !geraisById[id])
    ),
  ];

  const fetchMissingById = async <T extends { id: string }>(
    colName: string,
    ids: string[],
    targetMap: Record<string, T>
  ) => {
    for (let i = 0; i < ids.length; i += 30) {
      const chunk = ids.slice(i, i + 30);
      const snap = await getDocs(query(collection(db, colName), where('id', 'in', chunk), limit(30)));
      snap.docs.forEach((d) => {
        const rec = d.data() as T;
        targetMap[rec.id] = rec;
      });
    }
  };

  await Promise.all([
    fetchMissingById('alteracoes', missingAltIds, altById),
    fetchMissingById('viatura_ocorrencias', missingOcoIds, ocoById),
    fetchMissingById('gerais', missingGeralIds, geraisById),
  ]);

  const filtrar = (r: { unidade: string; ala_id: string }) =>
    (!unidade || r.unidade === unidade) && (!alaId || r.ala_id === alaId);

  const mr = Object.values(mrById).filter((r) => r.status === 'ENVIADO' && inRange(r.criado_em) && filtrar(r));
  const vr = Object.values(vrById).filter((r) => r.status === 'ENVIADO' && inRange(r.criado_em) && filtrar(r));

  const recebimentos = [
    ...mr.map((r) => ({
      id: r.id,
      unidade: nomeUn(r.unidade),
      modalidade: 'MATERIAIS' as 'MATERIAIS' | 'VIATURA',
      militar: r.militar_nome,
      ala: r.ala_nome,
      hodometro: null as number | null,
      quando: r.criado_em,
    })),
    ...vr.map((r) => ({
      id: r.id,
      unidade: nomeUn(r.unidade),
      modalidade: 'VIATURA' as 'MATERIAIS' | 'VIATURA',
      militar: r.militar_nome,
      ala: r.ala_nome,
      hodometro: typeof r.hodometro === 'number' && Number.isFinite(r.hodometro) ? r.hodometro : null,
      quando: r.criado_em,
    })),
  ].sort((a, b) => a.quando.localeCompare(b.quando));

  const selRec = new Set(recebimentos.map((r) => r.id));

  const alteracoes = Object.values(altById)
    .filter(
      (a) =>
        selRec.has(a.recebimento_id) ||
        (String(a.recebimento_id || '').startsWith('ADMIN') &&
          inRange(a.criado_em) &&
          (!unidade || a.unidade === unidade || a.unidade_atual === unidade) &&
          !alaId)
    )
    .map((a) => ({
      id: a.id,
      unidade: nomeUn(a.unidade),
      modalidade: 'MATERIAIS',
      item: nomeItemMap[a.item_id] || a.item_id,
      descricao: a.descricao_original,
      quantidade: a.quantidade_encontrada,
      status: a.status as string,
      decisao: a.descricao_aprovada || '',
      analisadoEm: a.analisado_em || '',
      quando: a.criado_em,
      militar: mrById[a.recebimento_id]?.militar_nome || (String(a.recebimento_id || '').startsWith('ADMIN') ? 'Administração' : ''),
      ala: mrById[a.recebimento_id]?.ala_nome || (String(a.recebimento_id || '').startsWith('ADMIN') ? 'Administrativo' : ''),
      fotos: a.fotos || [],
    }))
    .concat(
      Object.values(ocoById)
        .filter(
          (o) =>
            selRec.has(o.recebimento_id) ||
            (String(o.recebimento_id || '').startsWith('ADMIN') &&
              inRange(o.criado_em) &&
              (!unidade || o.unidade === unidade) &&
              !alaId)
        )
        .map((o) => ({
          id: o.id,
          unidade: nomeUn(o.unidade),
          modalidade: 'VIATURA',
          item: nomeV[o.item_id] || o.item_id,
          descricao: o.descricao_original,
          quantidade: '',
          status: o.status as string,
          decisao: o.justificativa_fechamento || '',
          analisadoEm: o.fechado_em || '',
          quando: o.criado_em,
          militar: vrById[o.recebimento_id]?.militar_nome || (String(o.recebimento_id || '').startsWith('ADMIN') ? 'Administração' : ''),
          ala: vrById[o.recebimento_id]?.ala_nome || (String(o.recebimento_id || '').startsWith('ADMIN') ? 'Administrativo' : ''),
          fotos: o.fotos || [],
        }))
    )
    .concat(
      vrespSnap.docs
        .map((d) => d.data() as { id: string; recebimento_id: string; unidade: string; item_id: string; resultado: string; observacao?: string; criado_em: string })
        .filter((x) => x.resultado === 'NAO_VERIFICADO' && selRec.has(x.recebimento_id))
        .map((x) => ({
          id: x.id,
          unidade: nomeUn(x.unidade),
          modalidade: 'VIATURA',
          item: nomeV[x.item_id] || x.item_id,
          descricao: x.observacao || 'Sistema marcado como não verificado',
          quantidade: '',
          status: 'NÃO VERIFICADO',
          decisao: '',
          analisadoEm: '',
          quando: x.criado_em,
          militar: vrById[x.recebimento_id]?.militar_nome || '',
          ala: vrById[x.recebimento_id]?.ala_nome || '',
          fotos: [],
        }))
    )
    .concat(
      Object.values(geraisById)
        .filter((g) => inRange(g.criado_em) && (!unidade || g.unidade === unidade) && (!alaId || g.ala_id === alaId))
        .map((g) => ({
          id: g.id,
          unidade: nomeUn(g.unidade),
          modalidade: g.modalidade,
          item: 'OCORRÊNCIA GERAL',
          descricao: g.texto_atual,
          quantidade: '',
          status: g.status as string,
          decisao: g.decisao || '',
          analisadoEm: g.fechado_em || '',
          quando: g.criado_em,
          militar: g.militar_nome,
          ala: g.ala_nome,
          fotos: [],
        }))
    )
    .sort((a, b) => a.quando.localeCompare(b.quando));

  const acompanhamentos = [
    ...verifSnap.docs
      .map((d) => d.data() as VerificacaoMaterialRecord)
      .filter((v) => inRange(v.criado_em) && selRec.has(v.recebimento_id))
      .map((v) => {
        const rec = mrById[v.recebimento_id];
        const alt = altById[v.alteracao_id];
        const un = alt ? nomeUn(alt.unidade_atual || alt.unidade) : rec ? nomeUn(rec.unidade) : '—';
        return {
          id: v.id,
          referenciaId: v.alteracao_id,
          unidade: un,
          modalidade: 'MATERIAIS' as const,
          item: alt ? nomeItemMap[alt.item_id] || alt.item_id : v.alteracao_id,
          resultado: v.resultado,
          quantidade: v.quantidade_encontrada || '',
          observacao: v.observacao || (v.resultado === 'IGUAL' ? 'Permanece igual' : ''),
          militar: rec?.militar_nome || '',
          ala: rec?.ala_nome || '',
          quando: v.criado_em,
          fotos: v.fotos || [],
        };
      }),
    ...acompSnap.docs
      .map((d) => d.data() as ViaturaAcompRecord)
      .filter((a) => inRange(a.criado_em) && selRec.has(a.recebimento_id))
      .map((a) => {
        const rec = vrById[a.recebimento_id];
        const oco = ocoById[a.ocorrencia_id];
        const un = oco ? nomeUn(oco.unidade) : rec ? nomeUn(rec.unidade) : '—';
        return {
          id: a.id,
          referenciaId: a.ocorrencia_id,
          unidade: un,
          modalidade: 'VIATURA' as const,
          item: oco ? nomeV[oco.item_id] || oco.item_id : a.ocorrencia_id,
          resultado: a.resultado,
          quantidade: '',
          observacao: a.observacao || (a.resultado === 'PERMANECE' ? 'Permanece igual' : ''),
          militar: rec?.militar_nome || '',
          ala: rec?.ala_nome || '',
          quando: a.criado_em,
          fotos: a.fotos || [],
        };
      }),
    ...geraisHistSnap.docs
      .map((d) => d.data() as GeralHistRecord)
      .filter((h) => {
        if (!inRange(h.criado_em)) return false;
        const g = geraisById[h.ocorrencia_id];
        if (!g) return false;
        if (unidade && g.unidade !== unidade) return false;
        if (alaId && h.ala_id !== alaId && g.ala_id !== alaId) return false;
        return true;
      })
      .map((h) => {
        const g = geraisById[h.ocorrencia_id];
        return {
          id: h.id,
          referenciaId: h.ocorrencia_id,
          unidade: g ? nomeUn(g.unidade) : '—',
          modalidade: (g?.modalidade || 'MATERIAIS') as 'MATERIAIS' | 'VIATURA',
          item: 'OCORRÊNCIA GERAL',
          resultado: h.acao,
          quantidade: '',
          observacao: h.texto_novo || h.texto_anterior || '',
          militar: h.militar_nome || '',
          ala: h.ala_nome || '',
          quando: h.criado_em,
          fotos: [],
        };
      }),
  ].sort((a, b) => a.quando.localeCompare(b.quando));

  const itensPorLote = new Map<string, ItemMovRecord[]>();
  movItensSnap.docs.forEach((d) => {
    const it = d.data() as ItemMovRecord;
    const arr = itensPorLote.get(it.lote_id) || [];
    arr.push(it);
    itensPorLote.set(it.lote_id, arr);
  });

  const movimentacoes = movSnap.docs
    .map((d) => d.data() as LoteMovRecord)
    .filter(
      (l) =>
        l.status === 'CONCLUIDA' &&
        inRange(l.criado_em) &&
        (!unidade || l.origem === unidade || l.destino === unidade) &&
        (!alaId || l.ala_id === alaId)
    )
    .map((l) => ({
      ...l,
      origem: nomeUn(l.origem),
      destino: nomeUn(l.destino),
      itensDetalhes: (itensPorLote.get(l.id) || []).map((it) => ({
        id: it.item_id,
        nome: it.nome || nomeItemMap[it.item_id] || it.item_id,
        grupo: it.grupo_original,
        quantidade: it.quantidade,
        unidadeMapa: nomeUn(it.unidade_mapa),
      })),
    }))
    .sort((a, b) => a.criado_em.localeCompare(b.criado_em));

  const situacoes = sitSnap.docs
    .map((d) => d.data() as HistSituacaoRecord)
    .filter(
      (x) =>
        x.status === 'CONCLUIDA' &&
        inRange(x.criado_em) &&
        (!unidade || x.unidade === unidade) &&
        (!alaId || x.ala_id === alaId)
    )
    .map((x) => ({ ...x, unidade: nomeUn(x.unidade) }))
    .sort((a, b) => a.criado_em.localeCompare(b.criado_em));

  const lacres = lacresSnap.docs
    .map((d) => d.data() as LacreRecord)
    .filter((l) => {
      const criadoNoPeriodo = inRange(l.criado_em);
      const substNoPeriodo = Boolean(l.substituido_em && inRange(l.substituido_em));
      if (!criadoNoPeriodo && !substNoPeriodo) return false;
      if (unidade && l.unidade !== unidade) return false;
      return true;
    })
    .map((l) => ({
      id: l.id,
      unidade: nomeUn(l.unidade),
      conjunto: nomeItemMap[l.conjunto_id] || l.conjunto_id,
      numero: l.numero,
      status: l.status,
      militar: l.militar_nome,
      criadoEm: l.criado_em,
      substituidoEm: l.substituido_em || '',
    }))
    .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));

  const transferencias = transSnap.docs
    .map((d) => d.data() as TransferenciaRecord)
    .filter(
      (t) =>
        t.status === 'CONCLUIDA' &&
        inRange(t.concluido_em || t.criado_em) &&
        (!unidade || t.origem === unidade || t.destino === unidade)
    )
    .map((t) => ({
      id: t.id,
      origem: nomeUn(t.origem),
      destino: nomeUn(t.destino),
      quando: t.concluido_em || t.criado_em,
      pendenciasCount: t.itens?.pendencias?.length || 0,
      itens: (t.itens?.ids || []).map((id) => ({
        id,
        nome: nomeItemMap[id] || id,
        grupoDestino: t.itens?.gruposDestino?.find((g) => g.id === id)?.grupoDestino || '',
      })),
    }))
    .sort((a, b) => a.quando.localeCompare(b.quando));

  const auditoria = audSnap.docs
    .map((d) => d.data() as AuditoriaRecord)
    .filter((ev) => {
      if (!inRange(ev.momento)) return false;
      if (
        ev.entidade === 'ACAUTELAMENTO' ||
        String(ev.evento || '').toUpperCase().includes('ACAUTELAMENTO')
      ) {
        return false;
      }
      if (ev.evento === 'RECEBIMENTO_ENVIADO' || ev.evento === 'VIATURA_RECEBIDA') {
        return false;
      }
      if (unidade) {
        const det = (ev.detalhes || {}) as Record<string, unknown>;
        const matchesUnit =
          ev.entidade_id === unidade ||
          det.unidade === unidade ||
          det.unidadeAtual === unidade ||
          det.unidadeOriginal === unidade ||
          det.origem === unidade ||
          det.destino === unidade;
        if (!matchesUnit) return false;
      }
      return true;
    })
    .map((ev) => {
      const det = (ev.detalhes || {}) as Record<string, unknown>;
      const unRef = String(
        det.unidadeAtual || det.unidade || det.origem || (nomesUnidades[ev.entidade_id] ? ev.entidade_id : '')
      );
      return {
        id: ev.id,
        evento: ev.evento,
        entidade: ev.entidade,
        entidadeId: ev.entidade_id,
        unidade: unRef ? nomeUn(unRef) : '',
        responsavel: ev.responsavel,
        momento: ev.momento,
        resumo: resumirDetalhesAuditoria(ev),
      };
    })
    .sort((a, b) => a.momento.localeCompare(b.momento));

  return {
    inicio,
    fim,
    inicioHistorico: marco,
    recebimentos,
    alteracoes,
    acompanhamentos,
    movimentacoes,
    situacoes,
    lacres,
    transferencias,
    auditoria,
  };
}

function resumirDetalhesAuditoria(ev: AuditoriaRecord): string {
  const det = (ev.detalhes || {}) as Record<string, unknown>;
  const partes: string[] = [];
  if (det.motivo) partes.push(`Motivo: ${String(det.motivo)}`);
  if (det.justificativa) partes.push(`Justificativa: ${String(det.justificativa)}`);
  if (det.observacao) partes.push(`Obs.: ${String(det.observacao)}`);
  if (det.obsDepois !== undefined && det.obsAntes !== det.obsDepois) {
    partes.push(`Obs. oficial: "${String(det.obsAntes || '—')}" → "${String(det.obsDepois || 'limpa')}"`);
  }
  if (typeof det.antes === 'string' || typeof det.depois === 'string') {
    partes.push(`"${String(det.antes || '—')}" → "${String(det.depois || 'limpa')}"`);
  }
  if (det.situacao) partes.push(`Situação: ${String(det.situacao)}`);
  if (det.ultimo_hodometro !== undefined && det.ultimo_hodometro !== null) {
    partes.push(`Hodômetro: ${Number(det.ultimo_hodometro).toLocaleString('pt-BR')} km`);
  }
  if (det.nome) partes.push(`Nome: ${String(det.nome)}`);
  if (det.titulo) partes.push(`Documento: ${String(det.titulo)}`);
  if (det.lacreId) partes.push(`Lacre: ${String(det.lacreId)}`);
  if (det.origem && det.destino) {
    partes.push(`${String(det.origem)} → ${String(det.destino)}`);
  }
  if (det.grupoDestino) partes.push(`Compartimento: ${String(det.grupoDestino)}`);
  if (det.conjuntoDestinoId) partes.push(`Conjunto destino: ${String(det.conjuntoDestinoId)}`);
  if (det.movidos !== undefined) partes.push(`Itens movidos: ${String(det.movidos)}`);
  if (det.decisaoPendencia && det.decisaoPendencia !== 'SEM_PENDENCIA') {
    partes.push(`Pendência: ${String(det.decisaoPendencia)}`);
  }
  return partes.join(' • ');
}

// ============================================================
// 9. LINKS ÚTEIS (PDFs, LINKS EXTERNOS & V-ÁRVORE)
// ============================================================

export async function listarLinksAdmin(): Promise<DocumentoLinkRecord[]> {
  await getAdminAuth();
  const snap = await getDocs(collection(db, 'links'));
  const dbLinks = snap.docs.map((d) => d.data() as DocumentoLinkRecord);
  const byId = new Map<string, DocumentoLinkRecord>();
  BUILTIN_LINKS_PADRAO.forEach((b) => byId.set(b.id, b));
  dbLinks.forEach((d) => {
    const base = byId.get(d.id);
    byId.set(d.id, base ? { ...base, ...d, builtin: true } : d);
  });
  return [...byId.values()].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

export async function salvarLinkAdmin(payload: {
  id?: string;
  titulo: string;
  descricao: string;
  categoria: string;
  tipo?: 'PDF_NUVEM' | 'PDF_LOCAL' | 'LINK_EXTERNO';
  url?: string;
  ativo?: 'SIM' | 'NAO';
  pdfDataUrl?: string;
}): Promise<{ id: string }> {
  const { email } = await getAdminAuth();
  const titulo = validarTextoAdmin(payload.titulo, 120, true, 'título');
  const descricao = validarTextoAdmin(payload.descricao, 450, false, 'descrição');
  const categoria = validarTextoAdmin(payload.categoria, 80, false, 'categoria');
  const id = payload.id || gerarUid('DOC');

  const existente = await getDoc(doc(db, 'links', id));
  const builtin = BUILTIN_LINKS_PADRAO.find((b) => b.id === id);
  const base = existente.exists() ? (existente.data() as DocumentoLinkRecord) : builtin;

  const tipo = payload.tipo || base?.tipo || 'PDF_NUVEM';
  let url = base?.url || '';
  if (tipo === 'LINK_EXTERNO') {
    url = validarTextoAdmin(payload.url ?? base?.url, 600, true, 'URL do link');
    if (!/^https?:\/\//i.test(url)) {
      throw new Error('A URL externa deve começar com http:// ou https://');
    }
  } else if (tipo === 'PDF_NUVEM' && !base && !payload.pdfDataUrl) {
    throw new Error('Selecione um arquivo PDF para cadastrar o novo documento.');
  }

  if (payload.pdfDataUrl && payload.pdfDataUrl.length > 945_000) {
    throw new Error('O PDF excedeu o limite máximo (680 KB).');
  }

  const agora = new Date().toISOString();
  const batch = writeBatch(db);
  const meta: DocumentoLinkRecord = {
    id,
    titulo,
    descricao,
    categoria,
    tipo,
    ...(tipo === 'LINK_EXTERNO' ? { url } : {}),
    ...(base?.asset_path ? { asset_path: base.asset_path } : {}),
    ...(builtin ? { builtin: true } : {}),
    ativo: payload.ativo || base?.ativo || 'SIM',
    criado_em: base?.criado_em || agora,
    atualizado_em: agora,
    temArquivo: Boolean(payload.pdfDataUrl || base?.temArquivo),
  };
  batch.set(doc(db, 'links', id), meta);
  if (payload.pdfDataUrl) {
    batch.set(doc(db, 'links_arquivos', id), {
      id,
      data_url: payload.pdfDataUrl,
      atualizado_em: agora,
    });
  }
  batch.set(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P053_LINK_SALVO',
    entidade: 'LINK',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { titulo, tipo, substituiuArquivo: Boolean(payload.pdfDataUrl) },
  });
  await batch.commit();
  return { id };
}

export async function alterarStatusLinkAdmin(id: string, ativo: boolean) {
  const { email } = await getAdminAuth();
  const agora = new Date().toISOString();
  const ref = doc(db, 'links', id);
  const snap = await getDoc(ref);
  const builtin = BUILTIN_LINKS_PADRAO.find((b) => b.id === id);
  if (!snap.exists() && builtin) {
    await setDoc(ref, { ...builtin, ativo: ativo ? 'SIM' : 'NAO', atualizado_em: agora });
  } else {
    await updateDoc(ref, { ativo: ativo ? 'SIM' : 'NAO', atualizado_em: agora });
  }
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P053_LINK_SITUACAO',
    entidade: 'LINK',
    entidade_id: id,
    responsavel: email,
    momento: agora,
    detalhes: { publicado: ativo },
  });
}

// ============================================================
// 9B. MANUTENÇÃO PREVENTIVA & HODÔMETRO DE VIATURAS
// ============================================================

export async function carregarManutencaoViaturasAdmin(): Promise<ViaturaManutencaoResumo[]> {
  await getAdminAuth();
  const [unSnap, manSnap, recSnap] = await Promise.all([
    getDocs(collection(db, 'unidades')),
    getDocs(query(collection(db, 'viatura_manutencao'), limit(100))),
    getDocs(query(collection(db, 'viatura_recebimentos'), where('status', '==', 'ENVIADO'), limit(500))),
  ]);

  const viaturas = unSnap.docs
    .map((d) => d.data() as UnidadeRecord)
    .filter((u) => u.viatura && u.ativo && !u.oculto)
    .sort((a, b) => Number(a.ordem || 999) - Number(b.ordem || 999));

  const manMap = new Map<string, ViaturaManutencaoRecord>();
  manSnap.docs.forEach((d) => {
    const m = d.data() as ViaturaManutencaoRecord;
    manMap.set(m.unidade, m);
  });

  const kmMap = new Map<string, { km: number; em: string; por: string }>();
  manMap.forEach((m, unId) => {
    if (typeof m.ultimo_hodometro === 'number') {
      kmMap.set(unId, {
        km: m.ultimo_hodometro,
        em: m.ultimo_hodometro_em || m.atualizado_em,
        por: m.ultimo_hodometro_por || 'Administração',
      });
    }
  });

  recSnap.docs
    .map((d) => d.data() as RecebimentoRecord)
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .forEach((r) => {
      if (typeof r.hodometro === 'number' && Number.isFinite(r.hodometro)) {
        const atual = kmMap.get(r.unidade);
        if (!atual || String(r.criado_em) >= atual.em || r.hodometro > atual.km) {
          kmMap.set(r.unidade, { km: r.hodometro, em: r.criado_em, por: r.militar_nome });
        }
      }
    });

  return viaturas.map((u) => {
    const man = manMap.get(u.id);
    const kmInfo = kmMap.get(u.id);
    const hodometro = kmInfo?.km ?? null;
    return {
      unidade: u,
      ultimoHodometro: hodometro,
      ultimoHodometroEm: kmInfo?.em || '',
      ultimoHodometroPor: kmInfo?.por || '',
      atualizadoEm: man?.atualizado_em || '',
      itens: {
        OLEO: avaliarItemManutencao('OLEO', man?.itens?.OLEO, hodometro),
        ARREFECIMENTO: avaliarItemManutencao('ARREFECIMENTO', man?.itens?.ARREFECIMENTO, hodometro),
        BATERIA: avaliarItemManutencao('BATERIA', man?.itens?.BATERIA, hodometro),
      },
    };
  });
}

export async function salvarManutencaoViaturaAdmin(payload: {
  unidade: string;
  ultimo_hodometro?: number | null;
  itens: Record<ManutencaoItemKey, ManutencaoItemConfig>;
}): Promise<void> {
  const { email } = await getAdminAuth();
  const agora = new Date().toISOString();

  const validarIntOpt = (val: unknown, campo: string): number | null => {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (!Number.isInteger(n) || n < 0 || n > 9999999) {
      throw new Error(`Informe um valor inteiro válido em ${campo}.`);
    }
    return n;
  };

  const limparItem = (k: ManutencaoItemKey): ManutencaoItemConfig => {
    const raw = payload.itens[k] || {};
    const dt = String(raw.ultima_data || '').trim();
    if (dt && !/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
      throw new Error(`Data inválida em ${MANUTENCAO_ITENS_META[k].titulo}.`);
    }
    return {
      ultima_data: dt,
      ultimo_km: validarIntOpt(raw.ultimo_km, `km da última troca (${k})`),
      limite_km: validarIntOpt(raw.limite_km, `limite de km (${k})`),
      limite_dias: validarIntOpt(raw.limite_dias, `limite de dias (${k})`),
      aviso_antes_km: validarIntOpt(raw.aviso_antes_km, `antecedência em km (${k})`),
      aviso_antes_dias: validarIntOpt(raw.aviso_antes_dias, `antecedência em dias (${k})`),
      observacao: validarTextoAdmin(raw.observacao, 300, false, 'observação de manutenção'),
    };
  };

  const hod = validarIntOpt(payload.ultimo_hodometro, 'hodômetro atual');
  const existing = await getDoc(doc(db, 'viatura_manutencao', payload.unidade));
  const prev = existing.exists() ? (existing.data() as ViaturaManutencaoRecord) : null;

  const docData: ViaturaManutencaoRecord = {
    unidade: payload.unidade,
    ultimo_hodometro: hod,
    ultimo_hodometro_em:
      hod !== null && hod !== prev?.ultimo_hodometro ? agora : prev?.ultimo_hodometro_em || agora,
    ultimo_hodometro_por:
      hod !== null && hod !== prev?.ultimo_hodometro ? 'Administração' : prev?.ultimo_hodometro_por || 'Administração',
    itens: {
      OLEO: limparItem('OLEO'),
      ARREFECIMENTO: limparItem('ARREFECIMENTO'),
      BATERIA: limparItem('BATERIA'),
    },
    atualizado_em: agora,
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'viatura_manutencao', payload.unidade), docData);
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'MANUTENCAO_VIATURA_ATUALIZADA',
    entidade: 'VIATURA',
    entidade_id: payload.unidade,
    responsavel: email,
    momento: agora,
    detalhes: { ultimo_hodometro: hod },
  });
  await batch.commit();
}

// ============================================================
// 10. FLAGS (P058), MARCO P057, ADMINS E RETENÇÃO ANUAL (SPARK)
// ============================================================

export async function alterarFlagP058Admin(habilitado: boolean) {
  const { email } = await getAdminAuth();
  const agora = new Date().toISOString();
  await Promise.all([
    setDoc(doc(db, 'config', 'P058_OCULTAR'), {
      chave: 'P058_OCULTAR',
      valor: habilitado ? 'NAO' : 'SIM',
    }),
    setDoc(doc(db, 'config', 'P058_HABILITADO'), {
      chave: 'P058_HABILITADO',
      valor: habilitado ? 'SIM' : 'NAO',
    }),
  ]);
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P058_FLAG_ALTERADA',
    entidade: 'CONFIG',
    entidade_id: 'P058_OCULTAR',
    responsavel: email,
    momento: agora,
    detalhes: { habilitado },
  });
  await sincronizarOpcoesPublicas();
}

export async function preverLimpezaAnualAdmin() {
  await getAdminAuth();
  const cutoffMs = Date.now() - 365 * 86400000;
  const [recSnap, vrecSnap, altSnap, verSnap, anexSnap, ocoSnap, acompSnap, vanexSnap, audSnap, rawSnap] =
    await Promise.all([
      getDocs(collection(db, 'recebimentos')),
      getDocs(collection(db, 'viatura_recebimentos')),
      getDocs(collection(db, 'alteracoes')),
      getDocs(collection(db, 'verificacoes')),
      getDocs(collection(db, 'anexos')),
      getDocs(collection(db, 'viatura_ocorrencias')),
      getDocs(collection(db, 'viatura_acompanhamentos')),
      getDocs(collection(db, 'viatura_anexos')),
      getDocs(collection(db, 'auditoria')),
      getDocs(collection(db, 'raw_import')),
    ]);

  const isOld = (iso?: string) => {
    if (!iso) return false;
    const t = new Date(iso).getTime();
    return Number.isFinite(t) && t < cutoffMs;
  };

  const altAbertas = new Set<string>();
  const altEncerradasAntigas = new Set<string>();
  altSnap.docs.forEach((d) => {
    const a = d.data() as AlteracaoMaterialRecord;
    if (a.status === 'PENDENTE') altAbertas.add(a.id);
    else if (isOld(a.analisado_em || a.criado_em)) altEncerradasAntigas.add(a.id);
  });

  const ocoAbertas = new Set<string>();
  const ocoEncerradasAntigas = new Set<string>();
  ocoSnap.docs.forEach((d) => {
    const o = d.data() as ViaturaOcorrenciaRecord;
    if (o.status === 'ABERTA') ocoAbertas.add(o.id);
    else if (isOld(o.fechado_em || o.criado_em)) ocoEncerradasAntigas.add(o.id);
  });

  const recebimentosElegiveis = recSnap.docs
    .filter((d) => {
      const r = d.data() as RecebimentoRecord;
      return isOld(r.criado_em);
    })
    .map((d) => d.id);

  const viaturaRecebimentosElegiveis = vrecSnap.docs
    .filter((d) => isOld((d.data() as RecebimentoRecord).criado_em))
    .map((d) => d.id);

  const verificacoesElegiveis = verSnap.docs
    .filter((d) => {
      const v = d.data() as VerificacaoMaterialRecord;
      return !altAbertas.has(v.alteracao_id) && altEncerradasAntigas.has(v.alteracao_id) && isOld(v.criado_em);
    })
    .map((d) => d.id);

  const anexosElegiveis = anexSnap.docs
    .filter((d) => {
      const a = d.data() as AnexoRecord;
      return !altAbertas.has(a.referencia_id) && altEncerradasAntigas.has(a.referencia_id) && isOld(a.criado_em);
    })
    .map((d) => d.id);

  const acompsElegiveis = acompSnap.docs
    .filter((d) => {
      const a = d.data() as ViaturaAcompRecord;
      return !ocoAbertas.has(a.ocorrencia_id) && ocoEncerradasAntigas.has(a.ocorrencia_id) && isOld(a.criado_em);
    })
    .map((d) => d.id);

  const vanexosElegiveis = vanexSnap.docs
    .filter((d) => {
      const a = d.data() as AnexoRecord;
      return !ocoAbertas.has(a.referencia_id) && ocoEncerradasAntigas.has(a.referencia_id) && isOld(a.criado_em);
    })
    .map((d) => d.id);

  const auditoriaElegivel = audSnap.docs
    .filter((d) => isOld((d.data() as AuditoriaRecord).momento))
    .map((d) => d.id);

  const rawImportAntigo = rawSnap.docs.map((d) => d.id);

  return {
    cutoffIso: new Date(cutoffMs).toISOString(),
    recebimentosElegiveis,
    viaturaRecebimentosElegiveis,
    verificacoesElegiveis,
    anexosElegiveis,
    acompsElegiveis,
    vanexosElegiveis,
    auditoriaElegivel,
    rawImportAntigo,
    totalElegiveis:
      recebimentosElegiveis.length +
      viaturaRecebimentosElegiveis.length +
      verificacoesElegiveis.length +
      anexosElegiveis.length +
      acompsElegiveis.length +
      vanexosElegiveis.length +
      auditoriaElegivel.length,
  };
}

export async function executarLimpezaAnualAdmin(payload: {
  confirmacao: string;
  backupSha256: string;
  incluirRawImport?: boolean;
}) {
  const { email } = await getAdminAuth();
  if (payload.confirmacao.trim() !== 'CONFIRMAR LIMPEZA ANUAL 365 DIAS') {
    throw new Error('Frase de confirmação incorreta.');
  }
  if (!payload.backupSha256 || payload.backupSha256.length < 32) {
    throw new Error('Exporte e baixe o backup JSON completo antes de executar a limpeza anual.');
  }

  const prev = await preverLimpezaAnualAdmin();
  const targets: Array<[string, string]> = [
    ...prev.recebimentosElegiveis.map((id): [string, string] => ['recebimentos', id]),
    ...prev.viaturaRecebimentosElegiveis.map((id): [string, string] => ['viatura_recebimentos', id]),
    ...prev.verificacoesElegiveis.map((id): [string, string] => ['verificacoes', id]),
    ...prev.anexosElegiveis.map((id): [string, string] => ['anexos', id]),
    ...prev.acompsElegiveis.map((id): [string, string] => ['viatura_acompanhamentos', id]),
    ...prev.vanexosElegiveis.map((id): [string, string] => ['viatura_anexos', id]),
    ...prev.auditoriaElegivel.map((id): [string, string] => ['auditoria', id]),
    ...(payload.incluirRawImport ? prev.rawImportAntigo.map((id): [string, string] => ['raw_import', id]) : []),
  ];

  for (let i = 0; i < targets.length; i += 400) {
    const chunk = targets.slice(i, i + 400);
    const batch = writeBatch(db);
    chunk.forEach(([col, id]) => batch.delete(doc(db, col, id)));
    await batch.commit();
  }

  const agora = new Date().toISOString();
  await setDoc(doc(db, 'limpeza', gerarUid('LIM')), {
    id: gerarUid('LIM'),
    tipo: 'LIMPEZA_ANUAL_365_DIAS',
    momento: agora,
    status: 'CONCLUIDA',
    observacao: `Backup SHA-256: ${payload.backupSha256} | Removidos: ${targets.length} docs (>365d encerrados)`,
  });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'LIMPEZA_ANUAL_RETENCAO_EXECUTADA',
    entidade: 'SISTEMA',
    entidade_id: 'RETENCAO_365D',
    responsavel: email,
    momento: agora,
    detalhes: { removidos: targets.length, backupSha256: payload.backupSha256 },
  });

  return { removidos: targets.length, momento: agora };
}

export async function listarAdminsDirectory(): Promise<AdminDirectoryEntry[]> {
  await getAdminAuth();
  const snap = await getDocs(collection(db, 'admin_directory'));
  return snap.docs.map((d) => d.data() as AdminDirectoryEntry);
}

export async function salvarAdminDirectory(payload: {
  email: string;
  nome: string;
  active: boolean;
}) {
  const { email: caller } = await getAdminAuth();
  const targetEmail = validarTextoAdmin(payload.email, 160, true, 'e-mail').toLowerCase();
  if (!targetEmail.includes('@')) throw new Error('Informe um e-mail válido.');
  const nome = validarTextoAdmin(payload.nome, 120, true, 'nome');
  if (targetEmail === BOOT_ADMIN_EMAIL && !payload.active) {
    throw new Error('O administrador principal não pode ser desativado.');
  }

  const entry: AdminDirectoryEntry = {
    email: targetEmail,
    nome,
    role: targetEmail === BOOT_ADMIN_EMAIL ? 'SUPER_ADMIN' : 'ADMIN',
    active: payload.active,
    created_at: new Date().toISOString(),
    created_by: caller,
  };
  await setDoc(doc(db, 'admin_directory', targetEmail), entry);
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'ADMIN_DIRETORIO_ATUALIZADO',
    entidade: 'ADMIN',
    entidade_id: targetEmail,
    responsavel: caller,
    momento: new Date().toISOString(),
    detalhes: { active: payload.active, nome },
  });
}

export async function removerAdminDirectory(targetEmail: string) {
  const { email: caller } = await getAdminAuth();
  const norm = targetEmail.trim().toLowerCase();
  if (norm === BOOT_ADMIN_EMAIL) {
    throw new Error('O administrador principal não pode ser removido.');
  }
  await deleteDoc(doc(db, 'admin_directory', norm));
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'ADMIN_DIRETORIO_REMOVIDO',
    entidade: 'ADMIN',
    entidade_id: norm,
    responsavel: caller,
    momento: new Date().toISOString(),
    detalhes: {},
  });
}

export async function aplicarMarcoP057Admin(confirmacao: string) {
  const { email } = await getAdminAuth();
  if (confirmacao.trim() !== 'CONFIRMAR MARCO VISUAL P057') {
    throw new Error('Digite exatamente: CONFIRMAR MARCO VISUAL P057');
  }
  const agora = new Date().toISOString();
  await setDoc(doc(db, 'config', 'P057_INICIO_HISTORICO_ISO'), {
    chave: 'P057_INICIO_HISTORICO_ISO',
    valor: agora,
  });
  await setDoc(doc(db, 'auditoria', gerarUid('EVT')), {
    id: gerarUid('EVT'),
    evento: 'P057_NOVO_INICIO_HISTORICO',
    entidade: 'HISTORICO',
    entidade_id: agora,
    responsavel: email,
    momento: agora,
    detalhes: { semExclusao: true },
  });
  await sincronizarOpcoesPublicas();
  return { marco: agora };
}

export async function carregarAuditoriaRecenteAdmin(limite = 60): Promise<AuditoriaRecord[]> {
  await getAdminAuth();
  const snap = await getDocs(query(collection(db, 'auditoria'), limit(300)));
  return snap.docs
    .map((d) => d.data() as AuditoriaRecord)
    .sort((a, b) => String(b.momento).localeCompare(String(a.momento)))
    .slice(0, limite);
}
