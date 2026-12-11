import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  writeBatch,
  type WriteBatch,
} from 'firebase/firestore';
import { db, ensureOperatorSession, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  diaCivilBrt,
  formatarDiaIsoParaBr,
  gerarUid,
  intervaloUtcDiaBrt,
  itemAtivo,
  p057DepoisMarco,
  sanitizeFirestoreData,
  sha256Hex,
  tituloExibicao,
  VIATURA_ITENS_PADRAO,
} from '../lib/formatters';
import type {
  AcautelamentoRecord,
  AlteracaoMaterialRecord,
  AnexoRecord,
  DocumentoLinkRecord,
  FotoOficialRecord,
  GeralHistRecord,
  GeralRecord,
  HistSituacaoRecord,
  ItemMovRecord,
  LacreRecord,
  LoteMovRecord,
  MaterialItem,
  MigrationStatus,
  PublicOptionsCache,
  RecebimentoRecord,
  SituacaoUnidadeRecord,
  UnidadeRecord,
  VersaoMapaRecord,
  ViaturaCheckItem,
  ViaturaManutencaoRecord,
  ViaturaOcorrenciaRecord,
  ViaturaRespostaRecord,
} from '../types/domain';

export const BUILTIN_LINKS_PADRAO: DocumentoLinkRecord[] = [
  {
    id: 'BUILTIN_TELEFONES_UTEIS',
    titulo: 'Telefones Úteis',
    descricao:
      'Lista oficial de contatos do 5º BBM, 2ª Cia BM Araguari, COBOM, saúde, órgãos públicos e emergência.',
    categoria: 'Contatos',
    tipo: 'PDF_LOCAL',
    asset_path: '/assets/aistudio/TELEFONES__TEIS_cc52e506.pdf',
    ativo: 'SIM',
    criado_em: '2026-01-01T00:00:00.000Z',
    atualizado_em: '2026-01-01T00:00:00.000Z',
    temArquivo: true,
    builtin: true,
  },
  {
    id: 'BUILTIN_PERMUTAS',
    titulo: 'Permutas - 2ª Cia BM',
    descricao: 'Acesso direto ao procedimento SEI de permutas da 2ª Companhia BM Araguari.',
    categoria: 'Operacional',
    tipo: 'LINK_EXTERNO',
    url: 'https://www.sei.mg.gov.br/sei/controlador.php?acao=procedimento_trabalhar&id_procedimento=920613536',
    ativo: 'SIM',
    criado_em: '2026-01-01T00:00:00.000Z',
    atualizado_em: '2026-01-01T00:00:00.000Z',
    temArquivo: false,
    builtin: true,
  },
  {
    id: 'BUILTIN_AGENDA_OS',
    titulo: 'Agenda O.S',
    descricao: 'Planilha de acompanhamento de Ordens de Serviço da 2ª Cia BM.',
    categoria: 'Escalas & O.S',
    tipo: 'LINK_EXTERNO',
    url: 'https://1drv.ms/x/c/ca91153ee5f2bc7c/IQC88zw4DTsKSbvl1VPEp-uYAbORvsFnHD_DPSsCOeyTEXw?e=ihoDLH',
    ativo: 'SIM',
    criado_em: '2026-01-01T00:00:00.000Z',
    atualizado_em: '2026-01-01T00:00:00.000Z',
    temArquivo: false,
    builtin: true,
  },
  {
    id: 'BUILTIN_BANCO_HORAS',
    titulo: 'Banco de horas',
    descricao: 'Planilha de controle do banco de horas do efetivo.',
    categoria: 'Efetivo',
    tipo: 'LINK_EXTERNO',
    url: 'https://1drv.ms/x/c/ca91153ee5f2bc7c/IQABKS1-HwmnTJG_84z2_bqYAbLs5FcGns3jrAuVib-e1UU?e=qCFBfL',
    ativo: 'SIM',
    criado_em: '2026-01-01T00:00:00.000Z',
    atualizado_em: '2026-01-01T00:00:00.000Z',
    temArquivo: false,
    builtin: true,
  },
];

export interface PublicUnitOption extends UnidadeRecord {
  disponivel: boolean;
  motivoIndisponivel?: string;
}

export interface OpcoesPublicasData {
  unidades: PublicUnitOption[];
  todasUnidades: PublicUnitOption[];
  militares: { id: string; nome: string }[];
  alas: { id: string; nome: string }[];
  p058Enabled: boolean;
  p057Marco: string;
  migrationCompleted: boolean;
  anonymousAuthDisabled: boolean;
}

export interface MaterialPendenteView {
  id: string;
  itemId: string;
  tipo: 'QUANTIDADE' | 'CONDICAO';
  quantidade: string;
  descricao: string;
  criadoEm: string;
  origem: string;
  ultimoResultado: string | null;
  ultimaQuantidade: string;
  ultimaObservacao: string;
  descricaoAtual: string;
  verificacoes: number;
  fotos: { id: string; origem?: string; nome?: string }[];
}

export interface MovimentacaoAtivaView {
  id: string;
  loteId: string;
  nome: string;
  grupo: string;
  quantidade: string;
  observacaoOficial: string;
  ehConjunto: boolean;
  conjuntoId: string;
  unidadeMapa: string;
  origemNome: string;
  destino: string;
  destinoNome: string;
  motivo?: string;
  quando: string;
  item?: MaterialItem;
  pendencias: {
    id: string;
    descricao: string;
    fotos: { id: string; origem?: string }[];
  }[];
}

export interface InicioMateriaisData {
  unidade: string;
  titulo: string;
  disponivel: boolean;
  motivoIndisponivel?: string;
  versao: { id: string; numero: number; criadoEm: string };
  itens: MaterialItem[];
  militares: { id: string; nome: string }[];
  alas: { id: string; nome: string }[];
  ultimo: { id: string; quando: string; militar: string; ala: string } | null;
  geraisAbertas: { id: string; texto: string; quando: string; atualizadoEm: string }[];
  geraisOficiais: { id: string; texto: string; quando: string }[];
  acautelamentos: { id: string; itemId: string; descricao: string; militar: string; quando: string }[];
  lacres: { id: string; conjuntoId: string; numero: string; militar: string; quando: string }[];
  movimentacoes: { saidas: MovimentacaoAtivaView[]; entradas: MovimentacaoAtivaView[] };
  pendentes: MaterialPendenteView[];
}

export interface GeralAcaoInput {
  acao: 'CRIAR' | 'ATUALIZAR' | 'RESOLVER';
  id?: string;
  texto: string;
  atualizadoEm?: string;
}

export interface EnviarMateriaisPayload {
  unidade: string;
  chave: string;
  versaoId: string;
  militarId: string;
  alaId: string;
  mudancas: {
    itemId: string;
    tipo: 'QUANTIDADE' | 'CONDICAO';
    quantidade?: number | string;
    descricao: string;
    origem?: string;
    fotos: { nome?: string; dataUrl: string }[];
  }[];
  verificacoes: {
    id: string;
    resultado: 'IGUAL' | 'MUDOU' | 'RESOLVIDA';
    quantidade?: number | string;
    observacao?: string;
    fotos?: { nome?: string; dataUrl: string }[];
  }[];
  gerais: GeralAcaoInput[];
}

export interface ViaturaPendenteView {
  id: string;
  itemId: string;
  descricao: string;
  descricaoAtual: string;
  quando: string;
  ultimaConfirmacao: { resultado: string; observacao: string; quando: string } | null;
  fotos: { id: string; origem?: string }[];
}

export interface InicioViaturaData {
  unidades: PublicUnitOption[];
  itensPorUnidade: Record<string, ViaturaCheckItem[]>;
  versoesPorUnidade: Record<string, { id: string; numero: number }>;
  ultimos: Record<string, { id: string; quando: string; militar: string; ala: string }>;
  ultimosHodometros: Record<string, { km: number; quando: string; por: string }>;
  geraisPorUnidade: Record<
    string,
    {
      abertas: { id: string; texto: string; quando: string; atualizadoEm: string }[];
      oficiais: { id: string; texto: string; quando: string }[];
    }
  >;
  pendentes: Record<string, ViaturaPendenteView[]>;
  militares: { id: string; nome: string }[];
  alas: { id: string; nome: string }[];
}

export interface EnviarViaturaPayload {
  unidade: string;
  chave: string;
  militarId: string;
  alaId: string;
  hodometro: number;
  conferiu: boolean;
  excecoes: {
    itemId: string;
    estado: 'ALTERACAO';
    observacao: string;
    fotos: { nome?: string; dataUrl: string }[];
  }[];
  confirmacoes: {
    id: string;
    resultado: 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA';
    observacao?: string;
    fotos?: { nome?: string; dataUrl: string }[];
  }[];
  gerais: GeralAcaoInput[];
}

export interface RelatorioCbuData {
  dia: string;
  geradoEm: string;
  unidades: { id: string; nome: string; categoria: string }[];
  cobertura: {
    unidade: string;
    nome: string;
    categoria: string;
    modalidade: 'MATERIAIS' | 'VIATURA';
    situacao: 'RECEBIDO' | 'NAO_RECEBIDO' | 'SEM_MATERIAL' | 'EM_IMPLANTACAO';
    militar: string;
    ala: string;
    quando: string;
    total: number;
    recebedores: { militar: string; ala: string; quando: string }[];
  }[];
  alteracoes: {
    unidade: string;
    modalidade: string;
    item: string;
    descricao: string;
    quantidade: string;
    status: string;
    militar: string;
    ala: string;
    quando: string;
  }[];
  pendenciasAnteriores: {
    unidade: string;
    modalidade: string;
    item: string;
    descricao: string;
    quando: string;
  }[];
  oficiaisAtuais: {
    unidade: string;
    modalidade: string;
    item: string;
    descricao: string;
    versao: number | '';
  }[];
  pendentesAtuais: {
    unidade: string;
    modalidade: string;
    item: string;
    descricao: string;
    quando: string;
    status: string;
    novaHoje: boolean;
  }[];
  movimentacoesAtuais: MovimentacaoAtivaView[];
  movimentacoesHoje: {
    id: string;
    origem: string;
    destino: string;
    origemNome: string;
    destinoNome: string;
    itens: { id: string; nome: string; grupo: string; unidadeMapa: string }[];
    militar: string;
    ala: string;
    motivo: string;
    quando: string;
  }[];
}

function validarTexto(value: unknown, max: number, required: boolean, campo = 'campo'): string {
  const s = String(value ?? '').trim();
  if (required && !s) throw new Error(`Preencha os campos obrigatórios (${campo}).`);
  if (s.length > max) throw new Error(`Texto maior que o limite permitido em ${campo}.`);
  return s;
}

function validarNumero(value: unknown, nullable = false): number | '' {
  if ((value === null || value === undefined || value === '') && nullable) return '';
  if (value === null || value === undefined || value === '') {
    throw new Error('Informe a quantidade encontrada.');
  }
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n) || n > 99999) {
    throw new Error('Quantidade deve ser um número inteiro não negativo.');
  }
  return n;
}

async function exigirSessaoPublica() {
  const sess = await ensureOperatorSession();
  if (sess.anonymousAuthDisabled || !sess.user) {
    throw new Error(
      'Acesso anônimo não habilitado no Firebase Authentication. Ative o provedor "Anônimo" em Authentication -> Sign-in method no Console do Firebase.'
    );
  }
  return sess.user;
}

async function lerColecaoPorCampo<T>(
  colecao: string,
  campo: string,
  valor: string | number | boolean,
  maxDocs = 500
): Promise<T[]> {
  try {
    const snap = await getDocs(
      query(collection(db, colecao), where(campo, '==', valor), limit(maxDocs))
    );
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colecao);
  }
}

const CACHE_TTL_MS = 30_000;
let opcoesCache: { data: OpcoesPublicasData; ts: number } | null = null;
let opcoesInflight: Promise<OpcoesPublicasData> | null = null;
const versoesMatCache = new Map<string, { data: VersaoMapaRecord; ts: number }>();
const versoesMatInflight = new Map<string, Promise<VersaoMapaRecord>>();
const versoesVtrCache = new Map<string, { data: VersaoMapaRecord; ts: number }>();
const versoesVtrInflight = new Map<string, Promise<VersaoMapaRecord>>();

export function invalidarCachePublico(unidadeId?: string) {
  opcoesCache = null;
  if (unidadeId) {
    versoesMatCache.delete(unidadeId);
    versoesVtrCache.delete(unidadeId);
  } else {
    versoesMatCache.clear();
    versoesVtrCache.clear();
  }
}

async function lerUltimaVersaoMateriais(unidade: string, forceRefresh = false): Promise<VersaoMapaRecord> {
  if (!forceRefresh) {
    const cached = versoesMatCache.get(unidade);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
    const inflight = versoesMatInflight.get(unidade);
    if (inflight) return inflight;
  }
  const promise = (async () => {
    const rows = await lerColecaoPorCampo<VersaoMapaRecord>('versoes', 'unidade', unidade, 300);
    if (!rows.length) {
      throw new Error(`Ainda não existe mapa carregado para a unidade ${unidade}.`);
    }
    rows.sort((a, b) => Number(a.numero) - Number(b.numero) || String(a.criado_em).localeCompare(String(b.criado_em)));
    const latest = rows[rows.length - 1];
    versoesMatCache.set(unidade, { data: latest, ts: Date.now() });
    return latest;
  })();
  versoesMatInflight.set(unidade, promise);
  try {
    return await promise;
  } finally {
    versoesMatInflight.delete(unidade);
  }
}

async function lerUltimaVersaoViatura(unidade: string, forceRefresh = false): Promise<VersaoMapaRecord> {
  if (!forceRefresh) {
    const cached = versoesVtrCache.get(unidade);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
    const inflight = versoesVtrInflight.get(unidade);
    if (inflight) return inflight;
  }
  const promise = (async () => {
    const rows = await lerColecaoPorCampo<VersaoMapaRecord>('versoes_viatura', 'unidade', unidade, 300);
    if (!rows.length) {
      throw new Error(`Mapa oficial da viatura ${unidade} não inicializado.`);
    }
    rows.sort((a, b) => Number(a.numero) - Number(b.numero) || String(a.criado_em).localeCompare(String(b.criado_em)));
    const latest = rows[rows.length - 1];
    versoesVtrCache.set(unidade, { data: latest, ts: Date.now() });
    return latest;
  })();
  versoesVtrInflight.set(unidade, promise);
  try {
    return await promise;
  } finally {
    versoesVtrInflight.delete(unidade);
  }
}

function validarGeraisLista(lista: GeralAcaoInput[]) {
  if (!Array.isArray(lista) || lista.length > 12) {
    throw new Error('Máximo de 12 ações gerais em um recebimento.');
  }
  const ids = new Set<string>();
  let novas = 0;
  for (const a of lista) {
    const acao = String(a?.acao || '');
    if (!['CRIAR', 'ATUALIZAR', 'RESOLVER'].includes(acao)) {
      throw new Error('Ação geral inválida.');
    }
    const id = String(a.id || '');
    if (acao === 'CRIAR') {
      novas++;
      if (id) throw new Error('Nova ocorrência geral não pode referenciar ID existente.');
    } else {
      if (!id || ids.has(id)) throw new Error('Ocorrência geral duplicada ou sem ID.');
      ids.add(id);
      validarTexto(a.atualizadoEm, 60, true, 'atualizadoEm');
    }
    validarTexto(a.texto, 1000, true, 'ocorrência geral');
  }
  if (novas > 5) throw new Error('Máximo de cinco ocorrências gerais novas por recebimento.');
}

async function computarMovimentosAtivos(
  unidadesList: UnidadeRecord[],
  alteracoesPendentesCache?: AlteracaoMaterialRecord[],
  mapasCachePreload?: Record<string, MaterialItem[]>
): Promise<{
  ativos: MovimentacaoAtivaView[];
  ultimosPorItem: Record<string, ItemMovRecord>;
  lotesConcluidos: LoteMovRecord[];
  itensMov: ItemMovRecord[];
}> {
  const lotes = await lerColecaoPorCampo<LoteMovRecord>('movimentacoes_lotes', 'status', 'CONCLUIDA', 500);
  if (!lotes.length) {
    return { ativos: [], ultimosPorItem: {}, lotesConcluidos: [], itensMov: [] };
  }
  lotes.sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));
  const concluidosSet = new Set(lotes.map((l) => l.id));

  const itensMov: ItemMovRecord[] = [];
  const loteIds = [...concluidosSet];
  for (let i = 0; i < loteIds.length; i += 30) {
    const chunk = loteIds.slice(i, i + 30);
    const snap = await getDocs(
      query(collection(db, 'movimentacoes_itens'), where('lote_id', 'in', chunk), limit(500))
    );
    snap.docs.forEach((d) => itensMov.push(d.data() as ItemMovRecord));
  }
  itensMov.sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));

  const ultimosPorItem: Record<string, ItemMovRecord> = {};
  for (const x of itensMov) {
    if (concluidosSet.has(x.lote_id)) {
      ultimosPorItem[x.item_id] = x;
    }
  }

  const deslocados = Object.values(ultimosPorItem).filter((x) => x.destino !== x.unidade_mapa);
  if (!deslocados.length) {
    return { ativos: [], ultimosPorItem, lotesConcluidos: lotes, itensMov };
  }

  const nomesUnidades = Object.fromEntries(unidadesList.map((u) => [u.id, u.nome]));
  const pendentes =
    alteracoesPendentesCache ??
    (await lerColecaoPorCampo<AlteracaoMaterialRecord>('alteracoes', 'status', 'PENDENTE', 500));

  const mapasCache: Record<string, MaterialItem[]> = { ...(mapasCachePreload || {}) };
  const mapasNecessarios = [...new Set(deslocados.map((d) => d.unidade_mapa))].filter(
    (unId) => !mapasCache[unId]
  );
  await Promise.all(
    mapasNecessarios.map(async (unId) => {
      try {
        const v = await lerUltimaVersaoMateriais(unId);
        mapasCache[unId] = v.itens as MaterialItem[];
      } catch {
        mapasCache[unId] = [];
      }
    })
  );

  const lotesById = Object.fromEntries(lotes.map((l) => [l.id, l]));

  const ativos: MovimentacaoAtivaView[] = deslocados.map((x) => {
    const item = (mapasCache[x.unidade_mapa] || []).find((it) => it.id === x.item_id);
    const ps = pendentes
      .filter((a) => a.item_id === x.item_id && a.status === 'PENDENTE')
      .map((a) => ({
        id: a.id,
        descricao: a.ultimo_resultado === 'MUDOU' && a.ultima_observacao ? a.ultima_observacao : a.descricao_original,
        fotos: (a.fotos || []).map((f) => ({ id: f.id, origem: f.origem })),
      }));
    return {
      id: x.item_id,
      loteId: x.lote_id,
      nome: x.nome,
      grupo: x.grupo_original,
      quantidade: x.quantidade,
      observacaoOficial: item?.observacaoOficial || '',
      ehConjunto: item?.ehConjunto === true,
      conjuntoId: item?.conjuntoId || '',
      unidadeMapa: x.unidade_mapa,
      origemNome: nomesUnidades[x.unidade_mapa] || x.unidade_mapa,
      destino: x.destino,
      destinoNome: nomesUnidades[x.destino] || x.destino,
      motivo: lotesById[x.lote_id]?.motivo || '',
      quando: x.criado_em,
      item,
      pendencias: ps,
    };
  });

  return { ativos, ultimosPorItem, lotesConcluidos: lotes, itensMov };
}

export async function carregarOpcoesPublicas(forceRefresh = false): Promise<OpcoesPublicasData> {
  if (!forceRefresh && opcoesCache && Date.now() - opcoesCache.ts < CACHE_TTL_MS) {
    return opcoesCache.data;
  }
  if (!forceRefresh && opcoesInflight) {
    return opcoesInflight;
  }

  const promise = (async (): Promise<OpcoesPublicasData> => {
    const sess = await ensureOperatorSession();
    if (sess.anonymousAuthDisabled || !sess.user) {
      return {
        unidades: [],
        todasUnidades: [],
        militares: [],
        alas: [],
        p058Enabled: false,
        p057Marco: '',
        migrationCompleted: false,
        anonymousAuthDisabled: true,
      };
    }

    try {
      const [metaSnap, sitSnap, migSnap] = await Promise.all([
        getDoc(doc(db, 'public_meta', 'options')),
        getDocs(query(collection(db, 'situacoes_unidades'), limit(50))),
        getDoc(doc(db, 'migration_status', 'official_p051')),
      ]);

      const migrationCompleted = migSnap.exists() && (migSnap.data() as MigrationStatus).completed === true;
      if (!metaSnap.exists()) {
        return {
          unidades: [],
          todasUnidades: [],
          militares: [],
          alas: [],
          p058Enabled: false,
          p057Marco: '',
          migrationCompleted,
          anonymousAuthDisabled: false,
        };
      }

      const meta = metaSnap.data() as PublicOptionsCache;
      const sitMap = new Map<string, SituacaoUnidadeRecord>();
      sitSnap.docs.forEach((d) => {
        const s = d.data() as SituacaoUnidadeRecord;
        sitMap.set(s.unidade, s);
      });

      const todasUnidades: PublicUnitOption[] = (meta.unidades || [])
        .filter((u) => u.ativo && !u.oculto)
        .slice()
        .sort((a, b) => Number(a.ordem || 999) - Number(b.ordem || 999))
        .map((u) => {
          const sit = sitMap.get(u.id);
          const disponivel = !sit || sit.situacao !== 'INDISPONIVEL';
          return {
            ...u,
            disponivel,
            motivoIndisponivel: !disponivel ? sit?.motivo || '' : '',
          };
        });

      const res: OpcoesPublicasData = {
        unidades: todasUnidades.filter((u) => u.disponivel),
        todasUnidades,
        militares: meta.militares || [],
        alas: meta.alas || [],
        p058Enabled: meta.p058Oculto !== true,
        p057Marco: meta.p057Marco || '',
        migrationCompleted,
        anonymousAuthDisabled: false,
      };
      opcoesCache = { data: res, ts: Date.now() };
      return res;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'public_meta/options');
    }
  })();

  opcoesInflight = promise;
  try {
    return await promise;
  } finally {
    opcoesInflight = null;
  }
}

export async function carregarInicioMateriais(unidadeId: string): Promise<InicioMateriaisData> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  const unit = opcoes.todasUnidades.find((u) => u.id === unidadeId && u.materiais);
  if (!unit) {
    throw new Error('Unidade de materiais não encontrada ou desativada.');
  }

  const [versao, recebimentos, alteracoesAll, acautelamentosAll, lacresAtivos, geraisAll, movData] =
    await Promise.all([
      lerUltimaVersaoMateriais(unidadeId),
      lerColecaoPorCampo<RecebimentoRecord>('recebimentos', 'unidade', unidadeId, 500),
      lerColecaoPorCampo<AlteracaoMaterialRecord>('alteracoes', 'unidade_atual', unidadeId, 300),
      lerColecaoPorCampo<AcautelamentoRecord>('acautelamentos', 'unidade', unidadeId, 300),
      lerColecaoPorCampo<LacreRecord>('lacres', 'status', 'ATIVO', 300),
      lerColecaoPorCampo<GeralRecord>('gerais', 'unidade', unidadeId, 200),
      computarMovimentosAtivos(opcoes.todasUnidades),
    ]);

  const itensVersao = (versao.itens as MaterialItem[]).filter((i) => itemAtivo(i));
  const conjuntosIds = new Set(itensVersao.filter((i) => i.ehConjunto === true).map((i) => i.id));

  const recebidosValidos = recebimentos
    .filter((r) => r.status === 'ENVIADO' && p057DepoisMarco(r.criado_em, opcoes.p057Marco))
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));
  const last = recebidosValidos.length ? recebidosValidos[recebidosValidos.length - 1] : null;

  const pendentes: MaterialPendenteView[] = alteracoesAll
    .filter((a) => a.status === 'PENDENTE')
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .map((p) => {
      const hasMudou = p.ultimo_resultado === 'MUDOU' && String(p.ultima_observacao || '').trim();
      return {
        id: p.id,
        itemId: p.item_id,
        tipo: p.tipo,
        quantidade: p.quantidade_encontrada,
        descricao: p.descricao_original,
        criadoEm: p.criado_em,
        origem: p.origem_ala,
        ultimoResultado: p.ultimo_resultado || null,
        ultimaQuantidade: hasMudou && p.ultima_quantidade ? p.ultima_quantidade : p.quantidade_encontrada,
        ultimaObservacao: hasMudou ? String(p.ultima_observacao) : '',
        descricaoAtual: hasMudou ? String(p.ultima_observacao) : String(p.descricao_original),
        verificacoes: Number(p.verificacoes_count || 0),
        fotos: (p.fotos || []).map((f) => ({ id: f.id, origem: f.origem, nome: f.nome })),
      };
    });

  const geraisMat = geraisAll.filter((g) => g.modalidade === 'MATERIAIS');
  const geraisAbertas = geraisMat
    .filter((g) => g.status === 'PENDENTE')
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .map((g) => ({
      id: g.id,
      texto: g.texto_atual,
      quando: g.criado_em,
      atualizadoEm: g.atualizado_em,
    }));

  const geraisOficiais = geraisMat
    .filter((g) => g.status === 'APROVADA')
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .map((g) => ({
      id: g.id,
      texto: g.texto_atual,
      quando: g.criado_em,
    }));

  const acautelamentos = acautelamentosAll
    .filter((a) => a.status === 'ATIVO')
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .map((a) => ({
      id: a.id,
      itemId: a.item_id,
      descricao: a.descricao,
      militar: a.militar_nome,
      quando: a.criado_em,
    }));

  const lacres = lacresAtivos
    .filter((l) => conjuntosIds.has(l.conjunto_id))
    .map((l) => ({
      id: l.id,
      conjuntoId: l.conjunto_id,
      numero: String(l.numero),
      militar: l.militar_nome,
      quando: l.criado_em,
    }));

  return {
    unidade: unit.id,
    titulo: unit.nome,
    disponivel: unit.disponivel,
    motivoIndisponivel: unit.motivoIndisponivel,
    versao: { id: versao.id, numero: Number(versao.numero), criadoEm: versao.criado_em },
    itens: itensVersao,
    militares: opcoes.militares,
    alas: opcoes.alas,
    ultimo: last
      ? { id: last.id, quando: last.criado_em, militar: last.militar_nome, ala: last.ala_nome }
      : null,
    geraisAbertas,
    geraisOficiais,
    acautelamentos,
    lacres,
    movimentacoes: {
      saidas: movData.ativos.filter((m) => m.unidadeMapa === unit.id),
      entradas: movData.ativos.filter((m) => m.destino === unit.id),
    },
    pendentes,
  };
}

function prepararBatchGerais(
  batch: WriteBatch,
  unidade: string,
  modalidade: 'MATERIAIS' | 'VIATURA',
  rec: RecebimentoRecord,
  gerais: GeralAcaoInput[],
  geraisExistentes: GeralRecord[],
  chaveEnvio: string,
  agora: string
) {
  gerais.forEach((g, idx) => {
    const novoTexto = validarTexto(g.texto, 1000, true, 'ocorrência geral');
    let gId = '';
    let textoAnterior = '';

    if (g.acao === 'CRIAR') {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      gId = '';
    } else {
      gId = String(g.id || '');
      const existente = geraisExistentes.find((x) => x.id === gId);
      if (
        !existente ||
        existente.unidade !== unidade ||
        existente.modalidade !== modalidade ||
        existente.status !== 'PENDENTE'
      ) {
        throw new Error('Ocorrência geral foi encerrada ou indisponível. Atualize a tela.');
      }
      if (String(existente.atualizado_em) !== String(g.atualizadoEm)) {
        throw new Error('Outra ala atualizou esta ocorrência geral. Reabra antes de enviar.');
      }
      textoAnterior = existente.texto_atual;

      const patch: Partial<GeralRecord> = {
        texto_atual: g.acao === 'ATUALIZAR' ? novoTexto : textoAnterior,
        status: g.acao === 'RESOLVER' ? 'RESOLVIDA' : 'PENDENTE',
        atualizado_em: agora,
        fechado_em: g.acao === 'RESOLVER' ? agora : '',
        decisao: g.acao === 'RESOLVER' ? novoTexto : '',
      };
      batch.update(doc(db, 'gerais', gId), patch);
    }

    if (gId) {
      const histId = gerarUid(`EG48-${idx}`);
      const histDoc: GeralHistRecord = {
        id: histId,
        ocorrencia_id: gId,
        recebimento_id: rec.id,
        acao: g.acao,
        texto_anterior: textoAnterior,
        texto_novo: novoTexto,
        militar_id: rec.militar_id,
        militar_nome: rec.militar_nome,
        ala_id: rec.ala_id,
        ala_nome: rec.ala_nome,
        criado_em: agora,
      };
      batch.set(doc(db, 'gerais_historico', histId), histDoc);
    }
  });
  void chaveEnvio;
}

export async function enviarRecebimentoMateriais(
  payload: EnviarMateriaisPayload
): Promise<{ id: string; quando: string; repetido: boolean }> {
  await exigirSessaoPublica();
  const chave = validarTexto(payload.chave, 80, true, 'chave de envio');
  if (!/^[A-Za-z0-9-]{12,80}$/.test(chave)) {
    throw new Error('Identificador de envio inválido.');
  }
  const mid = validarTexto(payload.militarId, 80, true, 'militar');
  const alaId = validarTexto(payload.alaId, 80, true, 'ala');
  const mudancas = Array.isArray(payload.mudancas) ? payload.mudancas : [];
  const verificacoes = Array.isArray(payload.verificacoes) ? payload.verificacoes : [];
  const gerais = Array.isArray(payload.gerais) ? payload.gerais : [];
  validarGeraisLista(gerais);

  if (mudancas.length > 15) {
    throw new Error('Máximo de 15 novas alterações por recebimento.');
  }
  const fotosMudancas = mudancas.reduce((sum, m) => sum + (m.fotos?.length || 0), 0);
  const fotosVerificacoes = verificacoes.reduce((sum, v) => sum + (v.fotos?.length || 0), 0);
  if (fotosMudancas + fotosVerificacoes > 8) {
    throw new Error('Máximo de 8 fotos por recebimento.');
  }

  const seenItems = new Set<string>();
  for (const m of mudancas) {
    if (seenItems.has(m.itemId)) throw new Error('Material duplicado no envio.');
    seenItems.add(m.itemId);
    if (!['QUANTIDADE', 'CONDICAO'].includes(m.tipo)) {
      throw new Error('Tipo de alteração inválido.');
    }
    if (m.tipo === 'QUANTIDADE') validarNumero(m.quantidade);
    validarTexto(m.descricao, 800, true, 'descrição da alteração');
    if (m.fotos && m.fotos.length > 6) {
      throw new Error('Máximo de 6 fotos por alteração.');
    }
    for (const f of m.fotos || []) {
      if (!f.dataUrl.startsWith('data:image/jpeg;base64,') || f.dataUrl.length > 900_000) {
        throw new Error('Foto inválida ou maior que o limite permitido (JPEG até 880 KB).');
      }
    }
  }

  const seenPend = new Set<string>();
  for (const v of verificacoes) {
    if (seenPend.has(v.id)) throw new Error('Pendência duplicada no envio.');
    seenPend.add(v.id);
    if (!['IGUAL', 'MUDOU', 'RESOLVIDA'].includes(v.resultado)) {
      throw new Error('Resultado de conferência de pendência inválido.');
    }
    if (v.resultado !== 'IGUAL') {
      validarTexto(v.observacao, 800, true, 'observação da pendência');
    }
    if (v.fotos && v.fotos.length > 6) {
      throw new Error('Máximo de 6 fotos por pendência.');
    }
    for (const f of v.fotos || []) {
      if (!f.dataUrl.startsWith('data:image/jpeg;base64,') || f.dataUrl.length > 900_000) {
        throw new Error('Foto inválida ou maior que o limite permitido (JPEG até 880 KB).');
      }
    }
  }

  // Idempotency check
  const existentesChave = await lerColecaoPorCampo<RecebimentoRecord>(
    'recebimentos',
    'chave_envio',
    chave,
    5
  );
  if (existentesChave.length > 0) {
    const rec = existentesChave[0];
    if (rec.militar_id !== mid || rec.ala_id !== alaId || rec.unidade !== payload.unidade) {
      throw new Error('O identificador de envio já foi usado com outros dados.');
    }
    if (rec.status === 'ENVIADO') {
      return { id: rec.id, quando: rec.criado_em, repetido: true };
    }
  }

  const opcoes = await carregarOpcoesPublicas();
  const unit = opcoes.todasUnidades.find((u) => u.id === payload.unidade && u.materiais);
  if (!unit) throw new Error('Unidade de materiais não encontrada ou inativa.');
  if (!unit.disponivel) throw new Error('Unidade temporariamente indisponível para envio.');

  const mil = opcoes.militares.find((m) => m.id === mid);
  const ala = opcoes.alas.find((a) => a.id === alaId);
  if (!mil || !ala) throw new Error('Selecione militar e ala cadastrados e ativos.');

  const [versao, pendentesAll, geraisAll, movData] = await Promise.all([
    lerUltimaVersaoMateriais(unit.id),
    lerColecaoPorCampo<AlteracaoMaterialRecord>('alteracoes', 'unidade_atual', unit.id, 300),
    lerColecaoPorCampo<GeralRecord>('gerais', 'unidade', unit.id, 200),
    computarMovimentosAtivos(opcoes.todasUnidades),
  ]);

  if (String(payload.versaoId) !== String(versao.id)) {
    throw new Error('O mapa foi atualizado por outro usuário. Recarregue antes de enviar.');
  }

  const mapaAtivo = (versao.itens as MaterialItem[]).filter((i) => itemAtivo(i));
  const emprestadosEntrada = movData.ativos.filter((m) => m.destino === unit.id);
  const donoPorItem = new Map<string, string>();
  for (const m of mudancas) {
    if (mapaAtivo.some((i) => i.id === m.itemId)) {
      donoPorItem.set(m.itemId, unit.id);
      continue;
    }
    const mov = emprestadosEntrada.find((e) => e.id === m.itemId);
    if (!mov) {
      throw new Error('Material selecionado não existe ou foi desativado no mapa.');
    }
    if (mov.pendencias.length > 0) {
      throw new Error('Este material temporário já possui pendência aberta na unidade de origem.');
    }
    donoPorItem.set(m.itemId, mov.unidadeMapa);
  }

  const pendentesAbertas = pendentesAll.filter((p) => p.status === 'PENDENTE');
  const pendIds = new Set(pendentesAbertas.map((p) => p.id));
  const verMap = new Map(verificacoes.filter((v) => pendIds.has(v.id)).map((v) => [v.id, v]));
  const finalVerificacoes = pendentesAbertas.map((p) => {
    return verMap.get(p.id) || { id: p.id, resultado: 'IGUAL' as const };
  });

  for (const v of finalVerificacoes) {
    const ant = pendentesAbertas.find((p) => p.id === v.id)!;
    if (v.resultado === 'MUDOU' && ant.tipo === 'QUANTIDADE') {
      validarNumero(v.quantidade);
    }
  }

  if (mudancas.some((m) => pendentesAbertas.some((p) => p.item_id === m.itemId))) {
    throw new Error('Este material já possui pendência aberta. Atualize a situação existente.');
  }

  const geraisMat = geraisAll.filter((g) => g.modalidade === 'MATERIAIS');
  for (const g of gerais.filter((x) => x.acao !== 'CRIAR')) {
    const row = geraisMat.find((x) => x.id === g.id);
    if (!row || row.status !== 'PENDENTE') {
      throw new Error('A ocorrência geral foi encerrada em outra sessão. Reabra o recebimento.');
    }
    if (String(row.atualizado_em) !== String(g.atualizadoEm)) {
      throw new Error('Ocorrência geral atualizada por outro usuário. Reabra o recebimento.');
    }
  }

  const agora = new Date().toISOString();
  const diaBrt = diaCivilBrt(agora).chave;
  const recId = gerarUid('REC');
  const rec: RecebimentoRecord = {
    id: recId,
    chave_envio: chave,
    unidade: unit.id,
    versao_id: versao.id,
    militar_id: mil.id,
    militar_nome: mil.nome,
    ala_id: ala.id,
    ala_nome: ala.nome,
    criado_em: agora,
    dia_brt: diaBrt,
    status: 'ENVIADO',
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'recebimentos', recId), rec);

  for (const m of mudancas) {
    const hash = await sha256Hex(`${chave}|${m.itemId}`);
    const altId = `ALT-${hash.slice(0, 20).toUpperCase()}`;
    const fotosRefs: { id: string; nome: string; origem: 'NOVO_UPLOAD' }[] = [];

    (m.fotos || []).forEach((f, idx) => {
      const fId = `${altId}-IMG${idx + 1}`;
      fotosRefs.push({ id: fId, nome: fId + '.jpg', origem: 'NOVO_UPLOAD' });
      const anexo: AnexoRecord = {
        id: fId,
        referencia_id: altId,
        nome: fId + '.jpg',
        criado_em: agora,
        origem: 'NOVO_UPLOAD',
        data_url: f.dataUrl,
      };
      batch.set(doc(db, 'anexos', fId), anexo);
    });

    const unidadeMapaDono = donoPorItem.get(m.itemId) || unit.id;
    const alt: AlteracaoMaterialRecord = {
      id: altId,
      recebimento_id: recId,
      unidade: unit.id,
      unidade_atual: unidadeMapaDono,
      item_id: m.itemId,
      tipo: m.tipo,
      quantidade_encontrada: m.tipo === 'QUANTIDADE' ? String(validarNumero(m.quantidade)) : '',
      descricao_original: validarTexto(m.descricao, 800, true),
      origem_ala: validarTexto(m.origem || 'NÃO IDENTIFICADA', 100, false),
      criado_em: agora,
      status: 'PENDENTE',
      verificacoes_count: 0,
      fotos: fotosRefs,
    };
    batch.set(doc(db, 'alteracoes', altId), alt);
  }

  for (const v of finalVerificacoes) {
    const hash = await sha256Hex(`${chave}|${v.id}`);
    const verId = `VER-${hash.slice(0, 20).toUpperCase()}`;
    const qtd = v.resultado === 'MUDOU' ? String(validarNumero(v.quantidade, true)) : '';
    const obs = v.resultado !== 'IGUAL' ? validarTexto(v.observacao, 800, true) : '';
    const ant = pendentesAbertas.find((p) => p.id === v.id)!;

    const novasFotosRefs: { id: string; nome: string; origem: 'NOVO_UPLOAD' }[] = [];
    if (v.resultado !== 'RESOLVIDA' && Array.isArray(v.fotos) && v.fotos.length > 0) {
      v.fotos.forEach((f, idx) => {
        const fId = `${verId}-IMG${idx + 1}`;
        novasFotosRefs.push({ id: fId, nome: fId + '.jpg', origem: 'NOVO_UPLOAD' });
        const anexo: AnexoRecord = {
          id: fId,
          referencia_id: ant.id,
          nome: fId + '.jpg',
          criado_em: agora,
          origem: 'NOVO_UPLOAD',
          data_url: f.dataUrl,
        };
        batch.set(doc(db, 'anexos', fId), anexo);
      });
    }

    batch.set(
      doc(db, 'verificacoes', verId),
      sanitizeFirestoreData({
        id: verId,
        recebimento_id: recId,
        alteracao_id: v.id,
        resultado: v.resultado,
        quantidade_encontrada: qtd,
        observacao: obs,
        criado_em: agora,
        ...(novasFotosRefs.length > 0 ? { fotos: novasFotosRefs } : {}),
      })
    );

    const altPatch: Partial<AlteracaoMaterialRecord> = {
      ultima_verificacao_em: agora,
      ultimo_resultado: v.resultado,
      verificacoes_count: Number(ant.verificacoes_count || 0) + 1,
    };
    if (novasFotosRefs.length > 0) {
      altPatch.fotos = [...(ant.fotos || []), ...novasFotosRefs].slice(-20);
    }
    if (v.resultado === 'MUDOU') {
      altPatch.ultima_observacao = obs;
      if (qtd !== '') altPatch.ultima_quantidade = qtd;
    }
    if (v.resultado === 'RESOLVIDA') {
      altPatch.status = 'RESOLVIDA';
      altPatch.ultima_observacao = obs;
      const evtResId = gerarUid('EVT');
      batch.set(doc(db, 'auditoria', evtResId), {
        id: evtResId,
        evento: 'P048_PENDENCIA_MATERIAL_RESOLVIDA',
        entidade: 'ALTERACAO',
        entidade_id: v.id,
        responsavel: mil.id,
        momento: agora,
        detalhes: { unidade: unit.id, observacao: obs },
      });
    }
    batch.update(doc(db, 'alteracoes', v.id), sanitizeFirestoreData(altPatch));
  }

  for (let idx = 0; idx < gerais.length; idx++) {
    const g = gerais[idx];
    const novoTexto = validarTexto(g.texto, 1000, true);
    if (g.acao === 'CRIAR') {
      const hash = await sha256Hex(`${chave}|MATERIAIS|${idx}`);
      const gId = `G48-${hash.slice(0, 24).toUpperCase()}`;
      const gDoc: GeralRecord = {
        id: gId,
        unidade: unit.id,
        modalidade: 'MATERIAIS',
        recebimento_id: recId,
        criado_em: agora,
        militar_id: mil.id,
        militar_nome: mil.nome,
        ala_id: ala.id,
        ala_nome: ala.nome,
        texto_atual: novoTexto,
        status: 'PENDENTE',
        atualizado_em: agora,
      };
      batch.set(doc(db, 'gerais', gId), gDoc);
      const egId = `EG48-${(await sha256Hex(`${chave}|${gId}|CRIAR`)).slice(0, 24).toUpperCase()}`;
      batch.set(doc(db, 'gerais_historico', egId), {
        id: egId,
        ocorrencia_id: gId,
        recebimento_id: recId,
        acao: 'CRIAR',
        texto_anterior: '',
        texto_novo: novoTexto,
        militar_id: mil.id,
        militar_nome: mil.nome,
        ala_id: ala.id,
        ala_nome: ala.nome,
        criado_em: agora,
      });
    }
  }
  prepararBatchGerais(
    batch,
    unit.id,
    'MATERIAIS',
    rec,
    gerais.filter((x) => x.acao !== 'CRIAR'),
    geraisMat,
    chave,
    agora
  );

  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'RECEBIMENTO_ENVIADO',
    entidade: 'RECEBIMENTO',
    entidade_id: recId,
    responsavel: mil.id,
    momento: agora,
    detalhes: { unidade: unit.id, novas: mudancas.length, pendentes: verificacoes.length },
  });

  try {
    await batch.commit();
    invalidarCachePublico(unit.id);
    return { id: recId, quando: agora, repetido: false };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'recebimentos');
  }
}

export async function registrarOuDevolverAcautelamento(payload: {
  unidade: string;
  chave: string;
  militarId: string;
  alaId: string;
  operacao: 'REGISTRAR' | 'DEVOLVER';
  itens: { itemId: string; descricao?: string }[];
}): Promise<{ operacao: string; quantidade: number; quando: string }> {
  await exigirSessaoPublica();
  const chave = validarTexto(payload.chave, 80, true, 'chave');
  if (!/^[A-Za-z0-9-]{12,80}$/.test(chave)) throw new Error('Identificador de acautelamento inválido.');
  if (!['REGISTRAR', 'DEVOLVER'].includes(payload.operacao)) throw new Error('Operação inválida.');
  if (!Array.isArray(payload.itens) || !payload.itens.length || payload.itens.length > 12) {
    throw new Error('Selecione de 1 a 12 materiais.');
  }

  const opcoes = await carregarOpcoesPublicas();
  const unit = opcoes.todasUnidades.find((u) => u.id === payload.unidade && u.materiais);
  if (!unit || !unit.disponivel) throw new Error('Unidade indisponível para acautelamento.');
  const mil = opcoes.militares.find((m) => m.id === payload.militarId);
  const ala = opcoes.alas.find((a) => a.id === payload.alaId);
  if (!mil || !ala) throw new Error('Selecione militar e ala ativos.');

  const [versao, ativosAll] = await Promise.all([
    lerUltimaVersaoMateriais(unit.id),
    lerColecaoPorCampo<AcautelamentoRecord>('acautelamentos', 'unidade', unit.id, 300),
  ]);
  const ativos = ativosAll.filter((a) => a.status === 'ATIVO');
  const itensMapa = (versao.itens as MaterialItem[]).filter((i) => itemAtivo(i));

  const batch = writeBatch(db);
  const agora = new Date().toISOString();
  const vistos = new Set<string>();
  let ops = 0;

  for (const it of payload.itens) {
    if (vistos.has(it.itemId)) throw new Error('Material repetido no acautelamento.');
    vistos.add(it.itemId);
    if (!itensMapa.some((x) => x.id === it.itemId)) {
      throw new Error('Material indisponível ou inativo no mapa.');
    }
    const existente = ativos.find((a) => a.item_id === it.itemId);
    if (payload.operacao === 'REGISTRAR') {
      const desc = validarTexto(it.descricao, 500, true, 'justificativa do acautelamento');
      if (existente) {
        if (existente.chave === chave) continue;
        throw new Error('Material já acautelado. Registre a devolução primeiro.');
      }
      const aid = `ACT-${(await sha256Hex(`${chave}|${it.itemId}`)).slice(0, 20).toUpperCase()}`;
      const record: AcautelamentoRecord = {
        id: aid,
        chave,
        unidade: unit.id,
        item_id: it.itemId,
        descricao: desc,
        militar_id: mil.id,
        militar_nome: mil.nome,
        ala_id: ala.id,
        ala_nome: ala.nome,
        criado_em: agora,
        status: 'ATIVO',
      };
      batch.set(doc(db, 'acautelamentos', aid), record);
      ops++;
    } else {
      if (!existente) continue;
      batch.update(doc(db, 'acautelamentos', existente.id), {
        status: 'DEVOLVIDO',
        devolvido_em: agora,
        devolvido_por: mil.nome,
      });
      ops++;
    }
  }

  if (ops > 0) {
    const evtId = gerarUid('EVT');
    batch.set(doc(db, 'auditoria', evtId), {
      id: evtId,
      evento: `P052_ACAUTELAMENTO_${payload.operacao}`,
      entidade: 'ACAUTELAMENTO',
      entidade_id: chave,
      responsavel: mil.id,
      momento: agora,
      detalhes: { unidade: unit.id, quantidade: ops },
    });
    await batch.commit();
  }

  return { operacao: payload.operacao, quantidade: ops, quando: agora };
}

export async function registrarOuRemoverLacre(payload: {
  unidade: string;
  conjuntoId: string;
  operacao: 'REGISTRAR' | 'REMOVER';
  militarId: string;
  numero?: string;
  lacreIdEsperado?: string;
}): Promise<{ numero?: string; removido?: boolean; semMudanca?: boolean; quando: string }> {
  await exigirSessaoPublica();
  if (!['REGISTRAR', 'REMOVER'].includes(payload.operacao)) {
    throw new Error('Operação de lacre inválida.');
  }
  const numero =
    payload.operacao === 'REGISTRAR' ? validarTexto(payload.numero, 80, true, 'número do lacre') : '';

  const opcoes = await carregarOpcoesPublicas();
  const unit = opcoes.todasUnidades.find((u) => u.id === payload.unidade && u.materiais);
  if (!unit || !unit.disponivel) throw new Error('Unidade fora de operação.');
  const mil = opcoes.militares.find((m) => m.id === payload.militarId);
  if (!mil) throw new Error('Militar não cadastrado ou inativo.');

  const [versao, lacresConjunto] = await Promise.all([
    lerUltimaVersaoMateriais(unit.id),
    lerColecaoPorCampo<LacreRecord>('lacres', 'conjunto_id', payload.conjuntoId, 100),
  ]);

  const item = (versao.itens as MaterialItem[]).find(
    (x) => x.id === payload.conjuntoId && x.ehConjunto === true && itemAtivo(x)
  );
  if (!item) throw new Error('Conjunto não encontrado no mapa desta unidade.');

  const ativos = lacresConjunto.filter((l) => l.status === 'ATIVO');
  if (ativos.length > 1) {
    throw new Error('Há lacres simultâneos ativos. Solicite reconciliação à Administração.');
  }
  const anterior = ativos[0] || null;
  if (String(anterior ? anterior.id : '') !== String(payload.lacreIdEsperado || '')) {
    throw new Error('O lacre foi alterado por outra pessoa. Atualize o mapa e tente novamente.');
  }

  const agora = new Date().toISOString();
  const batch = writeBatch(db);

  if (payload.operacao === 'REMOVER') {
    if (!anterior) throw new Error('Este conjunto já está sem lacre.');
    batch.update(doc(db, 'lacres', anterior.id), {
      status: 'REMOVIDO',
      substituido_em: agora,
    });
    const evtId = gerarUid('EVT');
    batch.set(doc(db, 'auditoria', evtId), {
      id: evtId,
      evento: 'P053_LACRE_REMOVIDO',
      entidade: 'CONJUNTO',
      entidade_id: payload.conjuntoId,
      responsavel: mil.id,
      momento: agora,
      detalhes: { unidade: unit.id, lacreId: anterior.id },
    });
    await batch.commit();
    return { removido: true, quando: agora };
  }

  if (anterior && String(anterior.numero) === numero) {
    return { numero, semMudanca: true, quando: anterior.criado_em };
  }

  const novoId = gerarUid('LAC');
  const novo: LacreRecord = {
    id: novoId,
    unidade: unit.id,
    conjunto_id: payload.conjuntoId,
    numero,
    militar_id: mil.id,
    militar_nome: mil.nome,
    criado_em: agora,
    status: 'ATIVO',
  };
  batch.set(doc(db, 'lacres', novoId), novo);
  if (anterior) {
    batch.update(doc(db, 'lacres', anterior.id), {
      status: 'SUBSTITUIDO',
      substituido_em: agora,
    });
  }
  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'P053_LACRE_REGISTRADO',
    entidade: 'CONJUNTO',
    entidade_id: payload.conjuntoId,
    responsavel: mil.id,
    momento: agora,
    detalhes: { unidade: unit.id, lacreId: novoId, substituiu: anterior?.id || '' },
  });
  await batch.commit();
  return { numero, quando: agora };
}

export async function carregarViaturaInicio(): Promise<InicioViaturaData> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  const viaturas = opcoes.unidades.filter((u) => u.viatura);

  const [recsAll, ocorrenciasAll, geraisAll, manutencaoSnap, ...versoesResults] = await Promise.all([
    lerColecaoPorCampo<RecebimentoRecord>('viatura_recebimentos', 'status', 'ENVIADO', 500),
    lerColecaoPorCampo<ViaturaOcorrenciaRecord>('viatura_ocorrencias', 'status', 'ABERTA', 300),
    lerColecaoPorCampo<GeralRecord>('gerais', 'modalidade', 'VIATURA', 300),
    getDocs(query(collection(db, 'viatura_manutencao'), limit(100))),
    ...viaturas.map((v) => lerUltimaVersaoViatura(v.id).catch(() => null)),
  ]);

  const itensPorUnidade: Record<string, ViaturaCheckItem[]> = {};
  const versoesPorUnidade: Record<string, { id: string; numero: number }> = {};

  viaturas.forEach((v, idx) => {
    const ver = versoesResults[idx];
    if (ver) {
      versoesPorUnidade[v.id] = { id: ver.id, numero: Number(ver.numero) };
      itensPorUnidade[v.id] = (ver.itens as ViaturaCheckItem[]).map((i) => ({
        id: i.id,
        nome: i.nome,
        observacaoOficial: i.observacaoOficial || '',
      }));
    } else {
      versoesPorUnidade[v.id] = { id: 'PADRAO', numero: 1 };
      itensPorUnidade[v.id] = VIATURA_ITENS_PADRAO.map((i) => ({ ...i }));
    }
  });

  const ultimos: Record<string, { id: string; quando: string; militar: string; ala: string }> = {};
  const ultimosHodometros: Record<string, { km: number; quando: string; por: string }> = {};

  manutencaoSnap.docs.forEach((d) => {
    const m = d.data() as ViaturaManutencaoRecord;
    if (typeof m.ultimo_hodometro === 'number' && Number.isFinite(m.ultimo_hodometro)) {
      ultimosHodometros[m.unidade] = {
        km: m.ultimo_hodometro,
        quando: m.ultimo_hodometro_em || m.atualizado_em,
        por: m.ultimo_hodometro_por || 'Administração',
      };
    }
  });

  recsAll
    .slice()
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
    .forEach((r) => {
      if (typeof r.hodometro === 'number' && Number.isFinite(r.hodometro)) {
        const atual = ultimosHodometros[r.unidade];
        if (!atual || String(r.criado_em) >= String(atual.quando) || r.hodometro > atual.km) {
          ultimosHodometros[r.unidade] = {
            km: r.hodometro,
            quando: r.criado_em,
            por: r.militar_nome,
          };
        }
      }
      if (p057DepoisMarco(r.criado_em, opcoes.p057Marco)) {
        ultimos[r.unidade] = {
          id: r.id,
          quando: r.criado_em,
          militar: r.militar_nome,
          ala: r.ala_nome,
        };
      }
    });

  const pendentes: Record<string, ViaturaPendenteView[]> = {};
  const geraisPorUnidade: InicioViaturaData['geraisPorUnidade'] = {};

  for (const v of viaturas) {
    pendentes[v.id] = ocorrenciasAll
      .filter((o) => o.unidade === v.id)
      .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
      .map((o) => {
        const mudou = o.ultima_confirmacao_resultado === 'MUDOU' && o.ultima_confirmacao_obs;
        return {
          id: o.id,
          itemId: o.item_id,
          descricao: o.descricao_original,
          descricaoAtual: mudou ? String(o.ultima_confirmacao_obs) : o.descricao_original,
          quando: o.criado_em,
          ultimaConfirmacao: o.ultima_confirmacao_resultado
            ? {
                resultado: o.ultima_confirmacao_resultado,
                observacao: o.ultima_confirmacao_obs || '',
                quando: o.ultima_confirmacao_em || '',
              }
            : null,
          fotos: (o.fotos || []).map((f) => ({ id: f.id, origem: f.origem })),
        };
      });

    const gVtr = geraisAll.filter((g) => g.unidade === v.id);
    geraisPorUnidade[v.id] = {
      abertas: gVtr
        .filter((g) => g.status === 'PENDENTE')
        .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
        .map((g) => ({
          id: g.id,
          texto: g.texto_atual,
          quando: g.criado_em,
          atualizadoEm: g.atualizado_em,
        })),
      oficiais: gVtr
        .filter((g) => g.status === 'APROVADA')
        .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
        .map((g) => ({
          id: g.id,
          texto: g.texto_atual,
          quando: g.criado_em,
        })),
    };
  }

  return {
    unidades: viaturas,
    itensPorUnidade,
    versoesPorUnidade,
    ultimos,
    ultimosHodometros,
    geraisPorUnidade,
    pendentes,
    militares: opcoes.militares,
    alas: opcoes.alas,
  };
}

export async function enviarRecebimentoViatura(
  payload: EnviarViaturaPayload
): Promise<{ id: string; quando: string; repetido: boolean }> {
  await exigirSessaoPublica();
  const chave = validarTexto(payload.chave, 80, true, 'chave');
  if (!/^[A-Za-z0-9-]{12,80}$/.test(chave)) throw new Error('Identificador inválido.');
  if (payload.conferiu !== true) {
    throw new Error('Confirme a declaração de conferência antes de enviar.');
  }
  const mid = validarTexto(payload.militarId, 80, true, 'militar');
  const alaId = validarTexto(payload.alaId, 80, true, 'ala');
  const hodNum = Number(payload.hodometro);
  if (
    payload.hodometro === null ||
    payload.hodometro === undefined ||
    !Number.isInteger(hodNum) ||
    hodNum < 0 ||
    hodNum > 9999999
  ) {
    throw new Error('Informe o hodômetro atual da viatura (número inteiro em km).');
  }
  const escolhas = Array.isArray(payload.excecoes) ? payload.excecoes : [];
  const confs = Array.isArray(payload.confirmacoes) ? payload.confirmacoes : [];
  const gerais = Array.isArray(payload.gerais) ? payload.gerais : [];
  validarGeraisLista(gerais);

  const validItemIds = new Set(VIATURA_ITENS_PADRAO.map((i) => i.id));
  if (escolhas.length > VIATURA_ITENS_PADRAO.length || confs.length > 25) {
    throw new Error('Quantidade de registros acima do limite permitido.');
  }

  const vistos = new Set<string>();
  let totalFotos = 0;
  for (const e of escolhas) {
    if (!validItemIds.has(e.itemId) || vistos.has(e.itemId)) {
      throw new Error('Item de viatura inválido ou duplicado.');
    }
    vistos.add(e.itemId);
    if (e.estado !== 'ALTERACAO') {
      throw new Error('Registre somente alterações encontradas na viatura.');
    }
    validarTexto(e.observacao, 500, true, 'observação da viatura');
    if (e.fotos && e.fotos.length > 6) throw new Error('Máximo de 6 fotos por ocorrência.');
    totalFotos += e.fotos?.length || 0;
    for (const f of e.fotos || []) {
      if (!f.dataUrl.startsWith('data:image/jpeg;base64,') || f.dataUrl.length > 900_000) {
        throw new Error('Foto inválida ou maior que o limite permitido.');
      }
    }
  }
  if (totalFotos > 8) throw new Error('Máximo de 8 fotografias por recebimento.');

  const confVistos = new Set<string>();
  let totalFotosConf = 0;
  for (const c of confs) {
    if (confVistos.has(c.id) || !['PERMANECE', 'MUDOU', 'SOLUCAO_INFORMADA'].includes(c.resultado)) {
      throw new Error('Confirmação inválida ou duplicada.');
    }
    confVistos.add(c.id);
    if (c.resultado !== 'PERMANECE') {
      validarTexto(c.observacao, 500, true, 'observação da ocorrência');
    }
    if (c.fotos && c.fotos.length > 6) throw new Error('Máximo de 6 fotos por ocorrência.');
    totalFotosConf += c.fotos?.length || 0;
    for (const f of c.fotos || []) {
      if (!f.dataUrl.startsWith('data:image/jpeg;base64,') || f.dataUrl.length > 900_000) {
        throw new Error('Foto inválida ou maior que o limite permitido.');
      }
    }
  }
  if (totalFotos + totalFotosConf > 8) {
    throw new Error('Máximo de 8 fotografias por recebimento.');
  }

  const existentesChave = await lerColecaoPorCampo<RecebimentoRecord>(
    'viatura_recebimentos',
    'chave_envio',
    chave,
    5
  );
  if (existentesChave.length > 0) {
    const rec = existentesChave[0];
    if (rec.unidade !== payload.unidade || rec.militar_id !== mid || rec.ala_id !== alaId) {
      throw new Error('Chave de envio conflitante.');
    }
    if (rec.status === 'ENVIADO') {
      return { id: rec.id, quando: rec.criado_em, repetido: true };
    }
  }

  const opcoes = await carregarOpcoesPublicas();
  const unit = opcoes.todasUnidades.find((u) => u.id === payload.unidade && u.viatura);
  if (!unit || !unit.disponivel) throw new Error('Viatura indisponível para recebimento.');

  const mil = opcoes.militares.find((m) => m.id === mid);
  const ala = opcoes.alas.find((a) => a.id === alaId);
  if (!mil || !ala) throw new Error('Militar ou ala não cadastrado.');

  const [atuaisAll, geraisAll] = await Promise.all([
    lerColecaoPorCampo<ViaturaOcorrenciaRecord>('viatura_ocorrencias', 'unidade', unit.id, 300),
    lerColecaoPorCampo<GeralRecord>('gerais', 'unidade', unit.id, 200),
  ]);

  const atuaisAbertas = atuaisAll.filter((o) => o.status === 'ABERTA');
  const currentIds = new Set(atuaisAbertas.map((o) => o.id));
  const confMap = new Map(confs.filter((c) => currentIds.has(c.id)).map((c) => [c.id, c]));
  const finalConfs = atuaisAbertas.map((o) => {
    return confMap.get(o.id) || { id: o.id, resultado: 'PERMANECE' as const, observacao: '' };
  });
  if (escolhas.some((e) => atuaisAbertas.some((a) => a.item_id === e.itemId))) {
    throw new Error('Há pendência aberta neste item. Atualize a situação existente.');
  }

  const geraisVtr = geraisAll.filter((g) => g.modalidade === 'VIATURA');
  for (const g of gerais.filter((x) => x.acao !== 'CRIAR')) {
    const row = geraisVtr.find((x) => x.id === g.id);
    if (!row || row.status !== 'PENDENTE') {
      throw new Error('Ocorrência geral encerrada em outra sessão.');
    }
    if (String(row.atualizado_em) !== String(g.atualizadoEm)) {
      throw new Error('Ocorrência geral atualizada por outro usuário.');
    }
  }

  const agora = new Date().toISOString();
  const diaBrt = diaCivilBrt(agora).chave;
  const recId = gerarUid('RV');
  const rec: RecebimentoRecord = {
    id: recId,
    chave_envio: chave,
    unidade: unit.id,
    militar_id: mil.id,
    militar_nome: mil.nome,
    ala_id: ala.id,
    ala_nome: ala.nome,
    criado_em: agora,
    dia_brt: diaBrt,
    status: 'ENVIADO',
    hodometro: hodNum,
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'viatura_recebimentos', recId), rec);

  for (const e of escolhas) {
    const obs = validarTexto(e.observacao, 500, true);
    const rid = `RVI-${(await sha256Hex(`${chave}|${e.itemId}`)).slice(0, 20).toUpperCase()}`;
    const oid = `OVI-${(await sha256Hex(`${chave}|${e.itemId}`)).slice(0, 20).toUpperCase()}`;

    const resp: ViaturaRespostaRecord = {
      id: rid,
      recebimento_id: recId,
      unidade: unit.id,
      item_id: e.itemId,
      resultado: 'ALTERACAO',
      observacao: obs,
      criado_em: agora,
    };
    batch.set(doc(db, 'viatura_respostas', rid), resp);

    const fotosRefs: { id: string; nome: string; origem: 'NOVO_UPLOAD' }[] = [];
    (e.fotos || []).forEach((f, idx) => {
      const fId = `${oid}-F${idx + 1}`;
      fotosRefs.push({ id: fId, nome: fId + '.jpg', origem: 'NOVO_UPLOAD' });
      batch.set(doc(db, 'viatura_anexos', fId), {
        id: fId,
        referencia_id: oid,
        nome: fId + '.jpg',
        criado_em: agora,
        origem: 'NOVO_UPLOAD',
        data_url: f.dataUrl,
      });
    });

    const oco: ViaturaOcorrenciaRecord = {
      id: oid,
      recebimento_id: recId,
      unidade: unit.id,
      item_id: e.itemId,
      descricao_original: obs,
      criado_em: agora,
      status: 'ABERTA',
      acompanhamentos_count: 0,
      fotos: fotosRefs,
    };
    batch.set(doc(db, 'viatura_ocorrencias', oid), oco);
  }

  for (const c of finalConfs) {
    const aid = `AVI-${(await sha256Hex(`${chave}|${c.id}`)).slice(0, 20).toUpperCase()}`;
    const obs = c.resultado !== 'PERMANECE' ? validarTexto(c.observacao, 500, true) : '';
    const ant = atuaisAbertas.find((o) => o.id === c.id)!;

    const novasFotosRefs: { id: string; nome: string; origem: 'NOVO_UPLOAD' }[] = [];
    if (c.resultado !== 'SOLUCAO_INFORMADA' && Array.isArray(c.fotos) && c.fotos.length > 0) {
      c.fotos.forEach((f, idx) => {
        const fId = `${aid}-F${idx + 1}`;
        novasFotosRefs.push({ id: fId, nome: fId + '.jpg', origem: 'NOVO_UPLOAD' });
        batch.set(doc(db, 'viatura_anexos', fId), {
          id: fId,
          referencia_id: ant.id,
          nome: fId + '.jpg',
          criado_em: agora,
          origem: 'NOVO_UPLOAD',
          data_url: f.dataUrl,
        });
      });
    }

    batch.set(
      doc(db, 'viatura_acompanhamentos', aid),
      sanitizeFirestoreData({
        id: aid,
        recebimento_id: recId,
        ocorrencia_id: c.id,
        resultado: c.resultado,
        observacao: obs,
        criado_em: agora,
        ...(novasFotosRefs.length > 0 ? { fotos: novasFotosRefs } : {}),
      })
    );

    const ocoPatch: Partial<ViaturaOcorrenciaRecord> = {
      ultima_confirmacao_em: agora,
      ultima_confirmacao_resultado: c.resultado,
      acompanhamentos_count: Number(ant.acompanhamentos_count || 0) + 1,
    };
    if (novasFotosRefs.length > 0) {
      ocoPatch.fotos = [...(ant.fotos || []), ...novasFotosRefs].slice(-20);
    }
    if (c.resultado === 'MUDOU') {
      ocoPatch.ultima_confirmacao_obs = obs;
    }
    if (c.resultado === 'SOLUCAO_INFORMADA') {
      ocoPatch.status = 'RESOLVIDA';
      ocoPatch.fechado_em = agora;
      ocoPatch.fechado_por = mil.id;
      ocoPatch.justificativa_fechamento = obs;
      ocoPatch.ultima_confirmacao_obs = obs;
      const evtRes = gerarUid('EVT');
      batch.set(doc(db, 'auditoria', evtRes), {
        id: evtRes,
        evento: 'P048_PENDENCIA_VIATURA_RESOLVIDA',
        entidade: 'VIATURA',
        entidade_id: c.id,
        responsavel: mil.id,
        momento: agora,
        detalhes: { unidade: unit.id, observacao: obs },
      });
    }
    batch.update(doc(db, 'viatura_ocorrencias', c.id), sanitizeFirestoreData(ocoPatch));
  }

  for (let idx = 0; idx < gerais.length; idx++) {
    const g = gerais[idx];
    const novoTexto = validarTexto(g.texto, 1000, true);
    if (g.acao === 'CRIAR') {
      const hash = await sha256Hex(`${chave}|VIATURA|${idx}`);
      const gId = `G48-${hash.slice(0, 24).toUpperCase()}`;
      batch.set(doc(db, 'gerais', gId), {
        id: gId,
        unidade: unit.id,
        modalidade: 'VIATURA',
        recebimento_id: recId,
        criado_em: agora,
        militar_id: mil.id,
        militar_nome: mil.nome,
        ala_id: ala.id,
        ala_nome: ala.nome,
        texto_atual: novoTexto,
        status: 'PENDENTE',
        atualizado_em: agora,
      });
      const egId = `EG48-${(await sha256Hex(`${chave}|${gId}|CRIAR`)).slice(0, 24).toUpperCase()}`;
      batch.set(doc(db, 'gerais_historico', egId), {
        id: egId,
        ocorrencia_id: gId,
        recebimento_id: recId,
        acao: 'CRIAR',
        texto_anterior: '',
        texto_novo: novoTexto,
        militar_id: mil.id,
        militar_nome: mil.nome,
        ala_id: ala.id,
        ala_nome: ala.nome,
        criado_em: agora,
      });
    }
  }
  prepararBatchGerais(
    batch,
    unit.id,
    'VIATURA',
    rec,
    gerais.filter((x) => x.acao !== 'CRIAR'),
    geraisVtr,
    chave,
    agora
  );

  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'VIATURA_RECEBIDA',
    entidade: 'VIATURA',
    entidade_id: recId,
    responsavel: mil.id,
    momento: agora,
    detalhes: { unidade: unit.id, excecoes: escolhas.length, pendencias: confs.length },
  });

  await batch.commit();
  invalidarCachePublico(unit.id);
  return { id: recId, quando: agora, repetido: false };
}

export async function carregarServicoOperacoes(): Promise<{
  p058Enabled: boolean;
  unidades: PublicUnitOption[];
  todasUnidades: PublicUnitOption[];
  militares: { id: string; nome: string }[];
  alas: { id: string; nome: string }[];
  movimentacoes: MovimentacaoAtivaView[];
}> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  if (!opcoes.p058Enabled) {
    throw new Error('O módulo Movimentações e Situação Operacional está oculto pela Administração.');
  }
  const unidadesMat = opcoes.todasUnidades.filter((u) => u.materiais);
  const todasOperaveis = opcoes.todasUnidades.filter((u) => u.materiais || u.viatura);
  const movData = await computarMovimentosAtivos(opcoes.todasUnidades);
  return {
    p058Enabled: opcoes.p058Enabled,
    unidades: unidadesMat,
    todasUnidades: todasOperaveis,
    militares: opcoes.militares,
    alas: opcoes.alas,
    movimentacoes: movData.ativos,
  };
}

export async function carregarItensOrigemOperacoes(origemId: string): Promise<
  {
    id: string;
    nome: string;
    grupo: string;
    quantidade: number | null;
    unidadeMapa: string;
    ehConjunto: boolean;
    conjuntoId: string;
    temPendencia: boolean;
  }[]
> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  if (!opcoes.p058Enabled) {
    throw new Error('Funcionalidade P058 desabilitada.');
  }
  const unidadesMat = opcoes.todasUnidades.filter((u) => u.materiais);
  if (!unidadesMat.some((u) => u.id === origemId)) {
    throw new Error('Unidade de origem desconhecida ou desativada.');
  }

  const [pendentesAll, movData, ...versoes] = await Promise.all([
    lerColecaoPorCampo<AlteracaoMaterialRecord>('alteracoes', 'status', 'PENDENTE', 500),
    computarMovimentosAtivos(opcoes.todasUnidades),
    ...unidadesMat.map((u) => lerUltimaVersaoMateriais(u.id).catch(() => null)),
  ]);

  const pendIds = new Set(pendentesAll.map((p) => p.item_id));
  const lista: {
    id: string;
    nome: string;
    grupo: string;
    quantidade: number | null;
    unidadeMapa: string;
    ehConjunto: boolean;
    conjuntoId: string;
    temPendencia: boolean;
  }[] = [];

  unidadesMat.forEach((u, idx) => {
    const v = versoes[idx];
    if (!v) return;
    (v.itens as MaterialItem[])
      .filter((it) => itemAtivo(it) && !it.oculto)
      .forEach((it) => {
        const loc = movData.ultimosPorItem[it.id];
        const atual = loc ? loc.destino : u.id;
        if (atual !== origemId) return;
        lista.push({
          id: it.id,
          nome: it.nome,
          grupo: it.grupo || 'SEM COMPARTIMENTO',
          quantidade: it.quantidade,
          unidadeMapa: u.id,
          ehConjunto: it.ehConjunto === true,
          conjuntoId: it.conjuntoId || '',
          temPendencia: pendIds.has(it.id),
        });
      });
  });

  return lista.sort(
    (a, b) => a.grupo.localeCompare(b.grupo, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR')
  );
}

export async function movimentarMateriaisTemporario(payload: {
  origem: string;
  destino: string;
  chave: string;
  motivo: string;
  militarId: string;
  alaId: string;
  ids: string[];
  quantidades?: Record<string, number>;
}): Promise<{ id: string; itens: number; origem: string; destino: string; quando: string; repetido?: boolean }> {
  await exigirSessaoPublica();
  const chave = validarTexto(payload.chave, 80, true, 'chave');
  if (!/^[A-Za-z0-9-]{12,80}$/.test(chave)) throw new Error('Chave inválida.');
  if (payload.origem === payload.destino) throw new Error('Escolha unidades diferentes.');
  const motivo = validarTexto(payload.motivo, 300, true, 'motivo');
  const ids = Array.isArray(payload.ids) ? payload.ids : [];
  if (!ids.length || ids.length > 80 || new Set(ids).size !== ids.length) {
    throw new Error('Selecione de 1 a 80 materiais distintos.');
  }

  const opcoes = await carregarOpcoesPublicas();
  if (!opcoes.p058Enabled) throw new Error('Funcionalidade P058 oculta pela Administração.');
  const unidadesMat = opcoes.todasUnidades.filter((u) => u.materiais);
  if (!unidadesMat.some((u) => u.id === payload.origem) || !unidadesMat.some((u) => u.id === payload.destino)) {
    throw new Error('Origem ou destino não está cadastrado/ativo.');
  }
  const mil = opcoes.militares.find((m) => m.id === payload.militarId);
  const ala = opcoes.alas.find((a) => a.id === payload.alaId);
  if (!mil || !ala) throw new Error('Selecione militar e ala ativos.');

  const prev = await lerColecaoPorCampo<LoteMovRecord>('movimentacoes_lotes', 'chave', chave, 5);
  if (prev.length > 0) {
    const l = prev[0];
    if (l.status === 'CONCLUIDA' && l.origem === payload.origem && l.destino === payload.destino) {
      return { id: l.id, itens: l.ids.length, origem: l.origem, destino: l.destino, quando: l.criado_em, repetido: true };
    }
    throw new Error('Chave de movimentação já utilizada.');
  }

  const disponiveis = await carregarItensOrigemOperacoes(payload.origem);
  const selecionados = ids.map((id) => disponiveis.find((x) => x.id === id));
  if (selecionados.some((x) => !x)) {
    throw new Error('Um material não está mais na origem. Atualize a lista.');
  }
  const selSet = new Set(ids);
  const filhosFaltantes = disponiveis.filter(
    (x) => x.conjuntoId && selSet.has(x.conjuntoId) && !selSet.has(x.id)
  );
  if (filhosFaltantes.length) {
    throw new Error('Conjunto selecionado sem todos os componentes. Selecione também os componentes vinculados.');
  }

  const mapasOrigem = [...new Set(selecionados.map((x) => x!.unidadeMapa))];
  const acautLists = await Promise.all(
    mapasOrigem.map((un) => lerColecaoPorCampo<AcautelamentoRecord>('acautelamentos', 'unidade', un, 200))
  );
  const acautAtivos = new Set(
    acautLists.flat().filter((a) => a.status === 'ATIVO').map((a) => a.item_id)
  );
  if (selecionados.some((x) => acautAtivos.has(x!.id))) {
    throw new Error('Há material acautelado; registre devolução antes de movimentá-lo.');
  }

  const agora = new Date().toISOString();
  const loteId = gerarUid('MVT');
  const batch = writeBatch(db);
  const lote: LoteMovRecord = {
    id: loteId,
    chave,
    origem: payload.origem,
    destino: payload.destino,
    ids,
    militar_id: mil.id,
    militar_nome: mil.nome,
    ala_id: ala.id,
    ala_nome: ala.nome,
    motivo,
    criado_em: agora,
    status: 'CONCLUIDA',
  };
  batch.set(doc(db, 'movimentacoes_lotes', loteId), lote);

  selecionados.forEach((x) => {
    const movId = gerarUid('MOV');
    const q = payload.quantidades?.[x!.id];
    const qtyStr =
      q !== undefined && q !== null && Number.isFinite(q)
        ? String(q)
        : x!.quantidade === null || x!.quantidade === undefined
          ? ''
          : String(x!.quantidade);
    const reg: ItemMovRecord = {
      id: movId,
      lote_id: loteId,
      item_id: x!.id,
      unidade_mapa: x!.unidadeMapa,
      origem: payload.origem,
      destino: payload.destino,
      nome: x!.nome,
      grupo_original: x!.grupo,
      quantidade: qtyStr,
      criado_em: agora,
    };
    batch.set(doc(db, 'movimentacoes_itens', movId), reg);
  });

  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'P055_MOVIMENTACAO_TEMPORARIA',
    entidade: 'MATERIAL',
    entidade_id: loteId,
    responsavel: mil.id,
    momento: agora,
    detalhes: { origem: payload.origem, destino: payload.destino, itens: ids, semAlterarMapas: true },
  });

  await batch.commit();
  invalidarCachePublico();
  return { id: loteId, itens: selecionados.length, origem: payload.origem, destino: payload.destino, quando: agora };
}

export async function devolverMovimentacaoTemporaria(payload: {
  itemId: string;
  chave: string;
  militarId: string;
  alaId: string;
  motivo?: string;
}): Promise<{ id: string; itens: number; origem: string; destino: string; quando: string }> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  if (!opcoes.p058Enabled) throw new Error('Funcionalidade de movimentações oculta pela Administração.');
  const movData = await computarMovimentosAtivos(opcoes.todasUnidades);
  const alvo = movData.ativos.find((m) => m.id === payload.itemId);
  if (!alvo) {
    throw new Error('Este material já foi devolvido à unidade de origem.');
  }
  const idsParaDevolver = new Set<string>([alvo.id]);
  if (alvo.ehConjunto) {
    movData.ativos
      .filter((m) => m.conjuntoId === alvo.id && m.destino === alvo.destino && m.unidadeMapa === alvo.unidadeMapa)
      .forEach((m) => idsParaDevolver.add(m.id));
  }
  if (alvo.conjuntoId) {
    const pai = movData.ativos.find(
      (m) => m.id === alvo.conjuntoId && m.destino === alvo.destino && m.unidadeMapa === alvo.unidadeMapa
    );
    if (pai) {
      idsParaDevolver.add(pai.id);
      movData.ativos
        .filter((m) => m.conjuntoId === pai.id && m.destino === alvo.destino && m.unidadeMapa === alvo.unidadeMapa)
        .forEach((m) => idsParaDevolver.add(m.id));
    }
  }
  return movimentarMateriaisTemporario({
    origem: alvo.destino,
    destino: alvo.unidadeMapa,
    chave: payload.chave,
    motivo: payload.motivo?.trim() || 'Devolução rápida à viatura/unidade de origem',
    militarId: payload.militarId,
    alaId: payload.alaId,
    ids: [...idsParaDevolver],
  });
}

export async function alterarSituacaoOperacionalServico(payload: {
  unidade: string;
  situacao: 'OPERACAO' | 'INDISPONIVEL';
  motivo?: string;
  chave: string;
  militarId: string;
  alaId: string;
}): Promise<{ unidade: string; situacao: string; quando: string }> {
  await exigirSessaoPublica();
  if (!['OPERACAO', 'INDISPONIVEL'].includes(payload.situacao)) {
    throw new Error('Situação inválida.');
  }
  const motivo = validarTexto(payload.motivo, 220, payload.situacao === 'INDISPONIVEL', 'motivo');
  const chave = validarTexto(payload.chave, 80, true, 'chave');

  const opcoes = await carregarOpcoesPublicas();
  if (!opcoes.p058Enabled) throw new Error('Funcionalidade de situação operacional oculta pela Administração.');
  const unit = opcoes.todasUnidades.find((u) => u.id === payload.unidade && (u.materiais || u.viatura));
  if (!unit) throw new Error('Unidade não ativa.');
  const mil = opcoes.militares.find((m) => m.id === payload.militarId);
  const ala = opcoes.alas.find((a) => a.id === payload.alaId);
  if (!mil || !ala) throw new Error('Selecione militar e ala ativos.');

  const atual = unit.disponivel ? 'OPERACAO' : 'INDISPONIVEL';
  if (atual === payload.situacao) {
    throw new Error('A unidade já está nessa situação. Atualize a tela.');
  }

  const agora = new Date().toISOString();
  const sitId = gerarUid('SIT');
  const batch = writeBatch(db);
  const hist: HistSituacaoRecord = {
    id: sitId,
    chave,
    unidade: unit.id,
    situacao_anterior: atual,
    situacao_nova: payload.situacao,
    motivo,
    militar_id: mil.id,
    militar_nome: mil.nome,
    ala_id: ala.id,
    ala_nome: ala.nome,
    criado_em: agora,
    status: 'CONCLUIDA',
  };
  batch.set(doc(db, 'hist_situacoes', sitId), hist);
  batch.set(doc(db, 'situacoes_unidades', unit.id), {
    unidade: unit.id,
    situacao: payload.situacao,
    motivo,
    atualizado_em: agora,
  });

  const evtId = gerarUid('EVT');
  batch.set(doc(db, 'auditoria', evtId), {
    id: evtId,
    evento: 'P055_SITUACAO_OPERACIONAL',
    entidade: 'UNIDADE',
    entidade_id: unit.id,
    responsavel: mil.id,
    momento: agora,
    detalhes: { antes: atual, depois: payload.situacao, motivo },
  });

  await batch.commit();
  invalidarCachePublico();
  return { unidade: unit.id, situacao: payload.situacao, quando: agora };
}

export async function carregarRelatorioCBU(diaAlvo?: string): Promise<RelatorioCbuData> {
  await exigirSessaoPublica();
  const opcoes = await carregarOpcoesPublicas();
  const dia =
    diaAlvo && /^\d{4}-\d{2}-\d{2}$/.test(diaAlvo) ? diaAlvo : diaCivilBrt().chave;
  const { inicioUtc, fimUtc } = intervaloUtcDiaBrt(dia);
  const unidadesAtivas = opcoes.unidades;

  const [
    mrHoje,
    vrHoje,
    altPendentes,
    altHoje,
    ovAbertas,
    ovHoje,
    rvHoje,
    geraisPendentes,
    geraisAprovadas,
    geraisLogsHoje,
    ...versoesList
  ] = await Promise.all([
    lerColecaoPorCampo<RecebimentoRecord>('recebimentos', 'dia_brt', dia, 300),
    lerColecaoPorCampo<RecebimentoRecord>('viatura_recebimentos', 'dia_brt', dia, 300),
    lerColecaoPorCampo<AlteracaoMaterialRecord>('alteracoes', 'status', 'PENDENTE', 400),
    getDocs(
      query(
        collection(db, 'alteracoes'),
        where('criado_em', '>=', inicioUtc),
        where('criado_em', '<=', fimUtc),
        limit(300)
      )
    ).then((s) => s.docs.map((d) => d.data() as AlteracaoMaterialRecord)),
    lerColecaoPorCampo<ViaturaOcorrenciaRecord>('viatura_ocorrencias', 'status', 'ABERTA', 300),
    getDocs(
      query(
        collection(db, 'viatura_ocorrencias'),
        where('criado_em', '>=', inicioUtc),
        where('criado_em', '<=', fimUtc),
        limit(300)
      )
    ).then((s) => s.docs.map((d) => d.data() as ViaturaOcorrenciaRecord)),
    getDocs(
      query(
        collection(db, 'viatura_respostas'),
        where('criado_em', '>=', inicioUtc),
        where('criado_em', '<=', fimUtc),
        limit(300)
      )
    ).then((s) => s.docs.map((d) => d.data() as ViaturaRespostaRecord)),
    lerColecaoPorCampo<GeralRecord>('gerais', 'status', 'PENDENTE', 200),
    lerColecaoPorCampo<GeralRecord>('gerais', 'status', 'APROVADA', 200),
    getDocs(
      query(
        collection(db, 'gerais_historico'),
        where('criado_em', '>=', inicioUtc),
        where('criado_em', '<=', fimUtc),
        limit(300)
      )
    ).then((s) => s.docs.map((d) => d.data() as GeralHistRecord)),
    ...unidadesAtivas.map(async (u) => {
      const mat = u.materiais
        ? await lerColecaoPorCampo<VersaoMapaRecord>('versoes', 'unidade', u.id, 300).catch(() => [])
        : [];
      const vtr = u.viatura
        ? await lerColecaoPorCampo<VersaoMapaRecord>('versoes_viatura', 'unidade', u.id, 300).catch(() => [])
        : [];
      return { unidadeId: u.id, mat, vtr };
    }),
  ]);

  const mr = mrHoje
    .filter((r) => r.status === 'ENVIADO' && diaCivilBrt(r.criado_em).chave === dia && p057DepoisMarco(r.criado_em, opcoes.p057Marco))
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));
  const vr = vrHoje
    .filter((r) => r.status === 'ENVIADO' && diaCivilBrt(r.criado_em).chave === dia && p057DepoisMarco(r.criado_em, opcoes.p057Marco))
    .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));

  const mapasCachePreload: Record<string, MaterialItem[]> = {};
  const nomesMaterial: Record<string, string> = {};
  const versoesMap = new Map<string, { mat: VersaoMapaRecord[]; vtr: VersaoMapaRecord[] }>();

  versoesList.forEach((entry) => {
    entry.mat.sort((a, b) => Number(a.numero) - Number(b.numero));
    entry.vtr.sort((a, b) => Number(a.numero) - Number(b.numero));
    versoesMap.set(entry.unidadeId, { mat: entry.mat, vtr: entry.vtr });
    const lastMat = entry.mat[entry.mat.length - 1];
    if (lastMat) {
      mapasCachePreload[entry.unidadeId] = lastMat.itens as MaterialItem[];
      versoesMatCache.set(entry.unidadeId, { data: lastMat, ts: Date.now() });
      (lastMat.itens as MaterialItem[]).forEach((it) => {
        nomesMaterial[it.id] = it.nome;
      });
    }
    const lastVtr = entry.vtr[entry.vtr.length - 1];
    if (lastVtr) {
      versoesVtrCache.set(entry.unidadeId, { data: lastVtr, ts: Date.now() });
    }
  });

  const movData = await computarMovimentosAtivos(
    opcoes.todasUnidades,
    altPendentes,
    mapasCachePreload
  );

  const nomesViatura = Object.fromEntries(VIATURA_ITENS_PADRAO.map((i) => [i.id, i.nome]));
  const ativosIds = new Set(unidadesAtivas.map((u) => u.id));

  const cobertura: RelatorioCbuData['cobertura'] = [];
  unidadesAtivas.forEach((u) => {
    (['MATERIAIS', 'VIATURA'] as const).forEach((mod) => {
      if (mod === 'VIATURA' && !u.viatura) return;
      const habilitado = mod === 'MATERIAIS' ? u.materiais : u.viatura;
      const lista = (mod === 'MATERIAIS' ? mr : vr).filter((x) => x.unidade === u.id);
      const rec = lista.length ? lista[lista.length - 1] : null;

      let semMaterial = false;
      if (mod === 'MATERIAIS' && habilitado && !rec) {
        const series = versoesMap.get(u.id)?.mat || [];
        const ultima = series[series.length - 1];
        const temItemAtivo = ultima
          ? (ultima.itens as MaterialItem[]).some((it) => String(it.ativo || 'SIM') === 'SIM' && !it.oculto)
          : false;
        const temPendencia = altPendentes.some((a) => a.unidade_atual === u.id && a.status === 'PENDENTE');
        const temMovEntrada = movData.ativos.some((m) => m.destino === u.id);
        semMaterial = !temItemAtivo && !temPendencia && !temMovEntrada;
      }

      cobertura.push({
        unidade: u.id,
        nome: u.nome,
        categoria: u.categoria,
        modalidade: mod,
        situacao: !habilitado
          ? 'EM_IMPLANTACAO'
          : rec
            ? 'RECEBIDO'
            : semMaterial
              ? 'SEM_MATERIAL'
              : 'NAO_RECEBIDO',
        militar: rec ? rec.militar_nome : '',
        ala: rec ? rec.ala_nome : '',
        quando: rec ? rec.criado_em : '',
        total: lista.length,
        recebedores: lista.map((x) => ({
          militar: x.militar_nome,
          ala: x.ala_nome,
          quando: x.criado_em,
        })),
      });
    });
  });

  const mrById = Object.fromEntries(mr.map((r) => [r.id, r]));
  const vrById = Object.fromEntries(vr.map((r) => [r.id, r]));
  const nomesUnidades = Object.fromEntries(opcoes.todasUnidades.map((u) => [u.id, u.nome]));
  const nomeUnidade = (id: string) => nomesUnidades[id] || id;

  const detalhes: RelatorioCbuData['alteracoes'] = [];
  altHoje
    .filter((a) => diaCivilBrt(a.criado_em).chave === dia && p057DepoisMarco(a.criado_em, opcoes.p057Marco))
    .forEach((a) => {
      const isAdminConv = String(a.recebimento_id || '').startsWith('ADMIN');
      const rec = mrById[a.recebimento_id];
      if (!rec && !isAdminConv) return;
      detalhes.push({
        unidade: nomeUnidade(a.unidade),
        modalidade: 'MATERIAIS',
        item: nomesMaterial[a.item_id] || a.item_id,
        descricao: a.descricao_original,
        quantidade: a.quantidade_encontrada,
        status: a.status,
        militar: rec ? rec.militar_nome : 'Administração',
        ala: rec ? rec.ala_nome : 'Administrativo',
        quando: a.criado_em,
      });
    });

  ovHoje
    .filter((o) => diaCivilBrt(o.criado_em).chave === dia && p057DepoisMarco(o.criado_em, opcoes.p057Marco))
    .forEach((o) => {
      const isAdminConv = String(o.recebimento_id || '').startsWith('ADMIN');
      const rec = vrById[o.recebimento_id];
      if (!rec && !isAdminConv) return;
      detalhes.push({
        unidade: nomeUnidade(o.unidade),
        modalidade: 'VIATURA',
        item: nomesViatura[o.item_id] || o.item_id,
        descricao: o.descricao_original,
        quantidade: '',
        status: o.status,
        militar: rec ? rec.militar_nome : 'Administração',
        ala: rec ? rec.ala_nome : 'Administrativo',
        quando: o.criado_em,
      });
    });

  const allGeraisIds = new Map<string, GeralRecord>();
  geraisPendentes.concat(geraisAprovadas).forEach((g) => allGeraisIds.set(g.id, g));
  // Ensure any log for a geral closed today still shows up
  const missingGeralIds = [
    ...new Set(
      geraisLogsHoje
        .filter((l) => !allGeraisIds.has(l.ocorrencia_id))
        .map((l) => l.ocorrencia_id)
    ),
  ];
  for (const gid of missingGeralIds) {
    const gSnap = await getDoc(doc(db, 'gerais', gid));
    if (gSnap.exists()) allGeraisIds.set(gid, gSnap.data() as GeralRecord);
  }

  geraisLogsHoje
    .filter((l) => diaCivilBrt(l.criado_em).chave === dia && p057DepoisMarco(l.criado_em, opcoes.p057Marco))
    .forEach((l) => {
      const g = allGeraisIds.get(l.ocorrencia_id);
      if (!g) return;
      detalhes.push({
        unidade: nomeUnidade(g.unidade),
        modalidade: g.modalidade,
        item: 'OCORRÊNCIA GERAL',
        descricao: l.texto_novo || g.texto_atual,
        quantidade: '',
        status: l.acao,
        militar: l.militar_nome || '',
        ala: l.ala_nome || '',
        quando: l.criado_em,
      });
    });

  rvHoje
    .filter((x) => x.resultado === 'NAO_VERIFICADO' && diaCivilBrt(x.criado_em).chave === dia && p057DepoisMarco(x.criado_em, opcoes.p057Marco))
    .forEach((x) => {
      const rec = vrById[x.recebimento_id];
      if (!rec) return;
      detalhes.push({
        unidade: nomeUnidade(x.unidade),
        modalidade: 'VIATURA',
        item: nomesViatura[x.item_id] || x.item_id,
        descricao: x.observacao || 'Item não verificado',
        quantidade: '',
        status: 'NÃO VERIFICADO',
        militar: rec.militar_nome,
        ala: rec.ala_nome,
        quando: x.criado_em,
      });
    });

  const recebidoHoje = new Set([
    ...mr.map((x) => `${x.unidade}|MATERIAIS`),
    ...vr.map((x) => `${x.unidade}|VIATURA`),
  ]);
  const mostrarRecebido = (u: string, m: string) => recebidoHoje.has(`${u}|${m}`);

  const herdadas: RelatorioCbuData['pendenciasAnteriores'] = [];
  altPendentes
    .filter((a) => ativosIds.has(a.unidade_atual) && diaCivilBrt(a.criado_em).chave !== dia)
    .forEach((a) => {
      if (!mostrarRecebido(a.unidade_atual, 'MATERIAIS')) return;
      const desc = a.ultimo_resultado === 'MUDOU' && a.ultima_observacao ? a.ultima_observacao : a.descricao_original;
      herdadas.push({
        unidade: nomeUnidade(a.unidade_atual),
        modalidade: 'MATERIAIS',
        item: nomesMaterial[a.item_id] || a.item_id,
        descricao: desc,
        quando: a.criado_em,
      });
    });

  ovAbertas
    .filter((o) => ativosIds.has(o.unidade) && diaCivilBrt(o.criado_em).chave !== dia)
    .forEach((o) => {
      if (!mostrarRecebido(o.unidade, 'VIATURA')) return;
      const desc = o.ultima_confirmacao_resultado === 'MUDOU' && o.ultima_confirmacao_obs ? o.ultima_confirmacao_obs : o.descricao_original;
      herdadas.push({
        unidade: nomeUnidade(o.unidade),
        modalidade: 'VIATURA',
        item: nomesViatura[o.item_id] || o.item_id,
        descricao: desc,
        quando: o.criado_em,
      });
    });

  const oficiaisAtuais: RelatorioCbuData['oficiaisAtuais'] = [];
  const pendentesAtuais: RelatorioCbuData['pendentesAtuais'] = [];

  unidadesAtivas.forEach((u) => {
    const ser = versoesMap.get(u.id);
    if (u.materiais && ser?.mat.length) {
      const primeira = new Map((ser.mat[0].itens as MaterialItem[]).map((it) => [it.id, it]));
      const ultima = ser.mat[ser.mat.length - 1];
      (ultima.itens as MaterialItem[])
        .filter((it) => itemAtivo(it))
        .forEach((it) => {
          const texto = String(it.observacaoOficial || '').trim();
          const orig = primeira.get(it.id);
          const mudouQtd =
            orig &&
            String(orig.quantidade ?? '') !== String(it.quantidade ?? '') &&
            Number(ultima.numero) > 1;
          if (texto || mudouQtd) {
            const info: string[] = [];
            if (mudouQtd) {
              info.push(
                `Quantidade oficial: ${it.quantidade ?? 'não informada'} (inicial: ${orig?.quantidade ?? 'não informada'})`
              );
            }
            if (texto) info.push(texto);
            oficiaisAtuais.push({
              unidade: u.nome,
              modalidade: 'MATERIAIS',
              item: it.nome || it.id,
              descricao: info.join(' • '),
              versao: Number(ultima.numero),
            });
          }
        });

      if (mostrarRecebido(u.id, 'MATERIAIS')) {
        altPendentes
          .filter((a) => a.unidade_atual === u.id)
          .forEach((a) => {
            const desc = a.ultimo_resultado === 'MUDOU' && a.ultima_observacao ? a.ultima_observacao : a.descricao_original;
            pendentesAtuais.push({
              unidade: u.nome,
              modalidade: 'MATERIAIS',
              item: nomesMaterial[a.item_id] || a.item_id,
              descricao: desc,
              quando: a.criado_em,
              status: 'PENDENTE',
              novaHoje: diaCivilBrt(a.criado_em).chave === dia,
            });
          });
      }
    }

    if (u.viatura && ser?.vtr.length) {
      const ultimaV = ser.vtr[ser.vtr.length - 1];
      (ultimaV.itens as ViaturaCheckItem[]).forEach((it) => {
        const texto = String(it.observacaoOficial || '').trim();
        if (texto) {
          oficiaisAtuais.push({
            unidade: u.nome,
            modalidade: 'VIATURA',
            item: it.nome || it.id,
            descricao: texto,
            versao: Number(ultimaV.numero),
          });
        }
      });

      if (mostrarRecebido(u.id, 'VIATURA')) {
        ovAbertas
          .filter((o) => o.unidade === u.id)
          .forEach((o) => {
            const desc = o.ultima_confirmacao_resultado === 'MUDOU' && o.ultima_confirmacao_obs ? o.ultima_confirmacao_obs : o.descricao_original;
            pendentesAtuais.push({
              unidade: u.nome,
              modalidade: 'VIATURA',
              item: nomesViatura[o.item_id] || o.item_id,
              descricao: desc,
              quando: o.criado_em,
              status: 'PENDENTE',
              novaHoje: diaCivilBrt(o.criado_em).chave === dia,
            });
          });
      }
    }
  });

  geraisPendentes
    .filter((g) => ativosIds.has(g.unidade) && mostrarRecebido(g.unidade, g.modalidade))
    .forEach((g) => {
      pendentesAtuais.push({
        unidade: nomeUnidade(g.unidade),
        modalidade: g.modalidade,
        item: 'OCORRÊNCIA GERAL',
        descricao: g.texto_atual,
        quando: g.criado_em,
        status: 'PENDENTE',
        novaHoje: diaCivilBrt(g.criado_em).chave === dia,
      });
    });

  geraisAprovadas
    .filter((g) => ativosIds.has(g.unidade))
    .forEach((g) => {
      oficiaisAtuais.push({
        unidade: nomeUnidade(g.unidade),
        modalidade: g.modalidade,
        item: 'OCORRÊNCIA GERAL',
        descricao: g.texto_atual,
        versao: '',
      });
    });

  const movimentacoesHoje = movData.lotesConcluidos
    .filter((l) => diaCivilBrt(l.criado_em).chave === dia && p057DepoisMarco(l.criado_em, opcoes.p057Marco))
    .map((l) => {
      const validos = movData.itensMov.filter((x) => {
        const latest = movData.ultimosPorItem[x.item_id];
        return x.lote_id === l.id && latest && latest.lote_id === l.id && latest.destino !== latest.unidade_mapa;
      });
      if (!validos.length) return null;
      return {
        id: l.id,
        origem: l.origem,
        destino: l.destino,
        origemNome: nomesUnidades[l.origem] || l.origem,
        destinoNome: nomesUnidades[l.destino] || l.destino,
        itens: validos.map((x) => ({
          id: x.item_id,
          nome: x.nome,
          grupo: x.grupo_original,
          unidadeMapa: x.unidade_mapa,
        })),
        militar: l.militar_nome,
        ala: l.ala_nome,
        motivo: l.motivo,
        quando: l.criado_em,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    dia,
    geradoEm: new Date().toISOString(),
    unidades: unidadesAtivas.map((u) => ({ id: u.id, nome: u.nome, categoria: u.categoria })),
    cobertura,
    alteracoes: detalhes,
    pendenciasAnteriores: herdadas,
    oficiaisAtuais,
    pendentesAtuais,
    movimentacoesAtuais: movData.ativos,
    movimentacoesHoje,
  };
}

export function formatarResumoWhatsAppCBU(rel: RelatorioCbuData): string {
  const linhas: string[] = [];
  linhas.push(`*MAPA CARGA — 2ª CIA BM ARAGUARI (${formatarDiaIsoParaBr(rel.dia)})*`);
  linhas.push('');

  const porUnidade = new Map<string, typeof rel.cobertura>();
  rel.cobertura.forEach((c) => {
    const arr = porUnidade.get(c.unidade) || [];
    arr.push(c);
    porUnidade.set(c.unidade, arr);
  });

  linhas.push('*COBERTURA DO DIA:*');
  rel.unidades.forEach((u) => {
    const items = porUnidade.get(u.id) || [];
    const statusStr = items
      .map((c) => {
        const modLabel = c.modalidade === 'MATERIAIS' ? 'Mat' : 'Vtr';
        if (c.situacao === 'RECEBIDO') return `${modLabel}: ✅ (${c.militar})`;
        if (c.situacao === 'SEM_MATERIAL') return `${modLabel}: ℹ️ Sem material`;
        return `${modLabel}: ⏳ Não recebido`;
      })
      .join(' | ');
    linhas.push(`• ${u.nome}: ${statusStr}`);
  });

  if (rel.pendentesAtuais.length > 0) {
    linhas.push('');
    linhas.push(`*PENDÊNCIAS AGUARDANDO ADMIN (${rel.pendentesAtuais.length}):*`);
    rel.pendentesAtuais.forEach((p) => {
      linhas.push(`• [${p.unidade} / ${p.modalidade}] ${p.item}: ${p.descricao}`);
    });
  }

  if (rel.oficiaisAtuais.length > 0) {
    linhas.push('');
    linhas.push(`*OBSERVAÇÕES OFICIAIS VIGENTES (${rel.oficiaisAtuais.length}):*`);
    rel.oficiaisAtuais.forEach((o) => {
      linhas.push(`• [${o.unidade} / ${o.modalidade}] ${o.item}: ${o.descricao}`);
    });
  }

  if (rel.movimentacoesAtuais.length > 0) {
    linhas.push('');
    linhas.push(`*MATERIAIS DESLOCADOS TEMPORARIAMENTE (${rel.movimentacoesAtuais.length}):*`);
    rel.movimentacoesAtuais.forEach((m) => {
      linhas.push(`• ${m.nome} (${m.origemNome} → ${m.destinoNome})`);
    });
  }

  return linhas.join('\n');
}

export async function carregarFotoOficial(unidade: string, versaoId: string, itemId: string): Promise<string> {
  await exigirSessaoPublica();
  const v = await lerUltimaVersaoMateriais(unidade);
  if (String(v.id) !== String(versaoId)) {
    throw new Error('O mapa foi atualizado. Recarregue a tela.');
  }
  const item = (v.itens as MaterialItem[]).find((x) => x.id === itemId && itemAtivo(x));
  if (!item || !item.fotoOficialId) {
    throw new Error('Este material não possui foto oficial.');
  }
  const snap = await getDoc(doc(db, 'fotos_oficiais', item.fotoOficialId));
  if (!snap.exists()) throw new Error('Foto oficial não localizada.');
  const foto = snap.data() as FotoOficialRecord;
  if (!foto.data_url) {
    throw new Error('Foto oficial legada não migrada no pacote atual.');
  }
  return foto.data_url;
}

export async function carregarFotoPendencia(
  modalidade: 'MATERIAIS' | 'VIATURA',
  unidade: string,
  pendenciaId: string,
  fotoId: string
): Promise<string> {
  await exigirSessaoPublica();
  if (modalidade === 'MATERIAIS') {
    const pSnap = await getDoc(doc(db, 'alteracoes', pendenciaId));
    if (!pSnap.exists()) throw new Error('Pendência não encontrada.');
    const alt = pSnap.data() as AlteracaoMaterialRecord;
    if (alt.status !== 'PENDENTE' || (alt.unidade_atual !== unidade && alt.unidade !== unidade)) {
      throw new Error('Esta pendência não está mais aberta para visualização pública.');
    }
    const aSnap = await getDoc(doc(db, 'anexos', fotoId));
    if (!aSnap.exists()) throw new Error('Evidência não encontrada.');
    const anexo = aSnap.data() as AnexoRecord;
    if (anexo.referencia_id !== pendenciaId) throw new Error('Foto não pertence a esta pendência.');
    if (anexo.origem === 'LEGADO_NAO_MIGRADO' || !anexo.data_url) {
      throw new Error(
        `Foto histórica (${anexo.nome || anexo.id}) mantida como referência legada no Drive antigo e não migrada.`
      );
    }
    return anexo.data_url;
  }

  const vSnap = await getDoc(doc(db, 'viatura_ocorrencias', pendenciaId));
  if (!vSnap.exists()) throw new Error('Ocorrência da viatura não encontrada.');
  const oco = vSnap.data() as ViaturaOcorrenciaRecord;
  if (oco.status !== 'ABERTA' || oco.unidade !== unidade) {
    throw new Error('Esta ocorrência não está mais aberta para visualização pública.');
  }
  const vaSnap = await getDoc(doc(db, 'viatura_anexos', fotoId));
  if (!vaSnap.exists()) throw new Error('Evidência da viatura não encontrada.');
  const anexo = vaSnap.data() as AnexoRecord;
  if (anexo.referencia_id !== pendenciaId) throw new Error('Foto não pertence a esta ocorrência.');
  if (anexo.origem === 'LEGADO_NAO_MIGRADO' || !anexo.data_url) {
    throw new Error('Foto histórica da viatura não migrada.');
  }
  return anexo.data_url;
}

export async function carregarLinksPublicos(): Promise<DocumentoLinkRecord[]> {
  await exigirSessaoPublica();
  const snap = await getDocs(query(collection(db, 'links'), limit(100)));
  const dbLinks = snap.docs.map((d) => d.data() as DocumentoLinkRecord);
  const byId = new Map<string, DocumentoLinkRecord>();

  BUILTIN_LINKS_PADRAO.forEach((b) => byId.set(b.id, b));
  dbLinks.forEach((d) => {
    const base = byId.get(d.id);
    byId.set(d.id, base ? { ...base, ...d, builtin: true } : d);
  });

  return [...byId.values()]
    .filter((l) => l.ativo === 'SIM')
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

export async function visualizarLinkPublico(linkId: string): Promise<{ titulo: string; dataUrl: string }> {
  await exigirSessaoPublica();
  const metaSnap = await getDoc(doc(db, 'links', linkId));
  const builtin = BUILTIN_LINKS_PADRAO.find((b) => b.id === linkId);
  if (!metaSnap.exists() && !builtin) {
    if (linkId === 'P060_GUIA_ARVORE') {
      throw new Error(
        'O guia PDF "V-Árvore — avaliação de risco" ainda não foi enviado pela Administração em Links Úteis.'
      );
    }
    throw new Error('Documento não encontrado.');
  }
  const meta = metaSnap.exists()
    ? ({ ...(builtin || {}), ...(metaSnap.data() as DocumentoLinkRecord) } as DocumentoLinkRecord)
    : builtin!;
  if (meta.ativo !== 'SIM') throw new Error('Documento não publicado.');

  if (meta.tipo === 'PDF_LOCAL' && meta.asset_path) {
    return { titulo: meta.titulo, dataUrl: meta.asset_path };
  }
  if (meta.tipo === 'LINK_EXTERNO' && meta.url) {
    return { titulo: meta.titulo, dataUrl: meta.url };
  }

  const fileSnap = await getDoc(doc(db, 'links_arquivos', linkId));
  if (!fileSnap.exists()) {
    throw new Error('Arquivo PDF ainda não enviado ou referência legada não migrada.');
  }
  const arq = fileSnap.data() as { data_url?: string };
  if (!arq.data_url) throw new Error('Conteúdo PDF indisponível.');
  return { titulo: meta.titulo, dataUrl: arq.data_url };
}

export { tituloExibicao };
