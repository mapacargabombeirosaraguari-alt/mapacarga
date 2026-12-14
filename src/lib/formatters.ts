import type { MaterialItem } from '../types/domain';

export const NOMES_PILOTO_ABT0478: Readonly<Record<string, string>> = {
  'ABT0478-I001': 'LANTERNA SURVIVOR',
  'ABT0478-I002': 'CHAVE DE FENDA — TAMANHOS M, P E PP',
  'ABT0478-I003': 'ALICATE',
  'ABT0478-I004': 'MANGUEIRA DE 1½"',
  'ABT0478-I005': 'ESGUICHO DE 1½"',
  'ABT0478-I006': 'ESGUICHO DE 2½"',
  'ABT0478-I007': 'DIVISOR DE TRÊS BOCAS',
  'ABT0478-I008': 'REDUÇÃO DE 2½" PARA 1½"',
  'ABT0478-I009': 'PAR DE LUVA DE RASPA DE CANO CURTO',
  'ABT0478-I010': 'CHAVE DE MANGUEIRA',
  'ABT0478-I011': 'ADAPTADOR COM ROSCA PARA STORZ',
  'ABT0478-I012': 'MANGUEIRA DE 2½"',
  'ABT0478-I013': 'ENXADÃO',
  'ABT0478-I014': 'PICARETA',
  'ABT0478-I015': 'CHIBANCA',
  'ABT0478-I016': 'ARCO DE SERRA',
  'ABT0478-I017': 'GARFO',
  'ABT0478-I018': 'FOICE',
  'ABT0478-I019': 'FACÃO',
  'ABT0478-I020': 'MARRETA',
  'ABT0478-I021': 'MACHADO',
  'ABT0478-I022': 'PÁ DE BICO',
  'ABT0478-I023': 'CHAVE EM T PARA REGISTRO DE HIDRANTE',
  'ABT0478-I024': 'ALAVANCA DE CORTE E PONTEIRA',
  'ABT0478-I025': 'PÉ DE CABRA',
  'ABT0478-I026': 'CORTA-FRIO',
  'ABT0478-I027': 'PRANCHA LONGA IDENTIFICADA',
  'ABT0478-I028': 'IMOBILIZADOR DE CABEÇA',
  'ABT0478-I029': 'TIRANTE ARANHA',
  'ABT0478-I030': 'ESCADA PROLONGÁVEL',
  'ABT0478-I031': 'MANTA TÉRMICA ALUMINIZADA',
  'ABT0478-I032': 'ATADURA',
  'ABT0478-I033': 'ESPARADRAPO',
  'ABT0478-I034': 'MÁSCARA DE PROTEÇÃO DESCARTÁVEL',
  'ABT0478-I035': 'TESOURA LISTER',
  'ABT0478-I036': 'CATETER NASAL TIPO ÓCULOS',
  'ABT0478-I037': 'ÓCULOS DE PROTEÇÃO',
  'ABT0478-I038': 'BVM ADULTO',
  'ABT0478-I039': 'BVM INFANTIL',
  'ABT0478-I040': 'COLAR CERVICAL TAMANHO EXG',
  'ABT0478-I041': 'COLAR CERVICAL TAMANHO PP',
  'ABT0478-I042': 'COLAR CERVICAL TAMANHO P',
  'ABT0478-I043': 'CÂNULA OROFARÍNGEA',
  'ABT0478-I044': 'BOLSA COM PULSEIRAS PARA TRIAGEM',
  'ABT0478-I045': 'TALA MOLDÁVEL TAMANHO G (VERDE)',
  'ABT0478-I046': 'TALA MOLDÁVEL TAMANHO M (LARANJA)',
  'ABT0478-I047': 'TALA MOLDÁVEL TAMANHO P (AZUL)',
  'ABT0478-I048': 'TALA MOLDÁVEL TAMANHO PP (ROXA)',
  'ABT0478-I049': 'ESTETOSCÓPIO',
  'ABT0478-I050': 'ESFIGMOMANÔMETRO',
};

export const VIATURA_ITENS_PADRAO = [
  { id: 'COMBUSTIVEL', nome: 'Combustível e ARLA (quando aplicável)', observacaoOficial: '' },
  { id: 'FLUIDOS', nome: 'Óleo do motor e líquido de arrefecimento (quando aplicável)', observacaoOficial: '' },
  { id: 'PNEUS', nome: 'Pneus e rodas (quando aplicável)', observacaoOficial: '' },
  { id: 'FREIOS', nome: 'Freios e direção (quando aplicável)', observacaoOficial: '' },
  { id: 'PAINEL', nome: 'Partida, bateria, painel e avisos de falha (quando aplicável)', observacaoOficial: '' },
  { id: 'LUZES', nome: 'Faróis, setas, freio e sinalização de emergência (quando aplicável)', observacaoOficial: '' },
  { id: 'SIRENE_RADIO', nome: 'Sirene e rádio de comunicação (quando aplicável)', observacaoOficial: '' },
  { id: 'GERAL', nome: 'Vazamentos, danos aparentes e segurança da cabine (quando aplicável)', observacaoOficial: '' },
  { id: 'TRIANGULO_MACACO_ADAPTADOR', nome: 'Triângulo, macaco e adaptador (quando aplicável)', observacaoOficial: '' },
  { id: 'AGUA', nome: 'Nível de água do tanque (quando aplicável)', observacaoOficial: '' },
  { id: 'BOMBA', nome: 'Bomba de incêndio ou kit pick-up — condição e funcionamento (quando aplicável)', observacaoOficial: '' },
];

export function nomeSemPatrimonio(s: string): string {
  return String(s || '').replace(/\s*\(\s*PATR?\.?\s*[:.]?\s*[^)]*\)/gi, '').trim();
}

export function nomeExibicao(it: Partial<MaterialItem>): string {
  const id = String(it.id || '');
  const base = nomeSemPatrimonio((!it.nomeRevisto && NOMES_PILOTO_ABT0478[id]) || it.nome || '');
  const extras: string[] = [];
  const compact = (s: string) =>
    String(s)
      .replace(/(\d)\s*¹\s*[/⁄]\s*²/g, '$1½')
      .replace(/(\d)\s*1\s*[/⁄]\s*2/g, '$1½')
      .normalize('NFC')
      .toLocaleUpperCase('pt-BR')
      .replace(/[^\p{L}\p{N}]/gu, '');

  for (const campo of ['marca', 'modelo', 'tamanho'] as const) {
    const valor = String(it[campo] || '').trim();
    if (!valor) continue;
    if (!compact(base).includes(compact(valor)) && !extras.some((x) => compact(x) === compact(valor))) {
      extras.push(valor);
    }
  }
  return (base + (extras.length ? ' — ' + extras.join(' / ') : '')).toLocaleUpperCase('pt-BR');
}

export function tituloExibicao(it: Partial<MaterialItem>): string {
  const q = it.quantidade;
  return q === null || q === undefined ? nomeExibicao(it) : String(q).padStart(2, '0') + ' × ' + nomeExibicao(it);
}

function normalizarTituloComparacao(s: string): string {
  return String(s || '')
    .normalize('NFC')
    .toLocaleUpperCase('pt-BR')
    .replace(/[“”″]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*[x×]\s*/gi, ' × ')
    .replace(/"+$/g, '')
    .trim();
}

export function observacaoParaExibir(it: Partial<MaterialItem>): string {
  const obs = String(it.observacaoOficial || '').trim();
  if (!obs) return '';
  return normalizarTituloComparacao(obs) === normalizarTituloComparacao(tituloExibicao(it)) ? '' : obs;
}

export function nomeItemViaturaLimpo(texto: string): string {
  return String(texto || '').replace(/\s*\(QUANDO APLICÁVEL\)\s*$/i, '').trim();
}

export const TAG_ADMIN_CIENTE = '[RECEBIDO / ADMIN CIENTE]';
export const TAG_LEGADA_COMANDO_CIENTE = '[RECEBIDO E COMANDO CIENTE]';

const REGEX_TAG_LEGADA_COMANDO_CIENTE = /\[\s*RECEBIDO\s+E\s+COMANDO\s+CIENTE\s*\]/i;
const REGEX_TAG_LEGADA_COMANDO_CIENTE_GLOBAL = /\[\s*RECEBIDO\s+E\s+COMANDO\s+CIENTE\s*\]/gi;
const REGEX_TAG_CIENTE_QUALQUER = /\[\s*RECEBIDO\s*(?:\/|E)\s*(?:ADMIN|ADM|COMANDO)\s+CIENTE\s*\]/i;
const REGEX_PREFIXO_CIENTE_INICIO =
  /^(?:\[\s*RECEBIDO\s*(?:\/|E)\s*(?:ADMIN|ADM|COMANDO)\s+CIENTE\s*\]\s*[-:—]?\s*)+/i;

export function contemTagLegadaComandoCiente(texto?: string | null): boolean {
  return REGEX_TAG_LEGADA_COMANDO_CIENTE.test(String(texto || ''));
}

export function contemTagAdminCiente(texto?: string | null): boolean {
  return REGEX_TAG_CIENTE_QUALQUER.test(String(texto || ''));
}

export function substituirTagLegadaPorAdminCiente(texto: string): string {
  return String(texto || '').replace(REGEX_TAG_LEGADA_COMANDO_CIENTE_GLOBAL, TAG_ADMIN_CIENTE);
}

export function aplicarPrefixoAdminCiente(texto: string, maxLen?: number): string {
  const semPrefixo = String(texto || '')
    .trim()
    .replace(REGEX_PREFIXO_CIENTE_INICIO, '')
    .trim();
  const limpo = substituirTagLegadaPorAdminCiente(semPrefixo);
  const combinado = limpo ? `${TAG_ADMIN_CIENTE} ${limpo}` : TAG_ADMIN_CIENTE;
  if (maxLen && combinado.length > maxLen) {
    return combinado.slice(0, maxLen).trimEnd();
  }
  return combinado;
}

export function normalizarBusca(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function fmtDataHora(s?: string | null): string {
  if (!s) return '—';
  const d = new Date(s);
  if (Number.isNaN(d.valueOf())) return String(s);
  return d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export function fmtHora(s?: string | null): string {
  if (!s) return '';
  const d = new Date(s);
  if (Number.isNaN(d.valueOf())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

export function diaCivilBrt(valor?: string | Date): { chave: string; rotulo: string } {
  const d = valor instanceof Date ? valor : valor ? new Date(valor) : new Date();
  if (Number.isNaN(d.getTime())) return { chave: '', rotulo: '' };
  const fmtParts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const partes = Object.fromEntries(fmtParts.formatToParts(d).map((p) => [p.type, p.value]));
  return {
    chave: `${partes.year}-${partes.month}-${partes.day}`,
    rotulo: `${partes.day}/${partes.month}/${partes.year}`,
  };
}

export function formatarDiaIsoParaBr(iso: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))
    ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`
    : String(iso || '');
}

export function diaAnteriorBrt(referenciaIso?: string): { chave: string; rotulo: string } {
  const hoje = diaCivilBrt(referenciaIso);
  if (!hoje.chave) return { chave: '', rotulo: '' };
  const [y, m, d] = hoje.chave.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return diaCivilBrt(dt);
}

export function intervaloUtcDiaBrt(diaIso: string): { inicioUtc: string; fimUtc: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(diaIso || ''))) {
    const hoje = diaCivilBrt().chave;
    return intervaloUtcDiaBrt(hoje);
  }
  const [y, m, d] = diaIso.split('-').map(Number);
  // America/Sao_Paulo é UTC-3 permanente desde 2019:
  // 00:00:00.000 BRT == 03:00:00.000 UTC do mesmo dia
  // 23:59:59.999 BRT == 02:59:59.999 UTC do dia seguinte
  const inicio = new Date(Date.UTC(y, m - 1, d, 3, 0, 0, 0));
  const fim = new Date(Date.UTC(y, m - 1, d + 1, 2, 59, 59, 999));
  return { inicioUtc: inicio.toISOString(), fimUtc: fim.toISOString() };
}

export function gerarChaveEnvio(): string {
  return `RCV-${Date.now()}-${Math.floor(Math.random() * 9999999)}`;
}

export function gerarUid(prefixo: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  return `${prefixo}-${raw.slice(0, 20).toUpperCase()}`;
}

export async function sha256Hex(texto: string): Promise<string> {
  const data = new TextEncoder().encode(texto);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function itemAtivo(it: Partial<MaterialItem>): boolean {
  return String(it.ativo ?? 'SIM') !== 'NAO' && it.ativo !== false;
}

export async function comprimirFotoParaDataUrl(file: File): Promise<{ dataUrl: string }> {
  if (file.size > 12_000_000) {
    throw new Error('Arquivo muito grande para foto. Máximo 12 MB antes da compactação.');
  }
  const sourceUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler foto.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onerror = () => reject(new Error('Não foi possível ler esta imagem.'));
    im.onload = () => resolve(im);
    im.src = sourceUrl;
  });

  const configs: Array<[number, number]> = [
    [1280, 0.72],
    [1100, 0.62],
    [960, 0.52],
    [800, 0.44],
  ];

  for (const [maxDim, quality] of configs) {
    const w = img.naturalWidth || 1;
    const h = img.naturalHeight || 1;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contexto gráfico indisponível para compactar imagem.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= 880_000) {
      return { dataUrl };
    }
  }

  throw new Error('Foto muito grande mesmo após compactação.');
}

export async function lerPdfParaDataUrl(file: File): Promise<{ dataUrl: string }> {
  if (!file) throw new Error('Selecione um arquivo PDF.');
  if (file.type && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Selecione apenas arquivos no formato PDF.');
  }
  if (file.size > 680_000) {
    throw new Error(
      'O PDF deve ter até 680 KB para armazenamento seguro na nuvem gratuita. Comprima o PDF e tente novamente.'
    );
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha na leitura do PDF.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
  if (dataUrl.length > 945_000) {
    throw new Error('O PDF codificado excedeu o limite permitido (680 KB).');
  }
  return { dataUrl };
}

export function p057DepoisMarco(criadoEmIso: string, marcoIso?: string): boolean {
  if (!marcoIso) return true;
  return String(criadoEmIso || '') >= String(marcoIso);
}

export function traduzirErroAmigavel(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (raw.startsWith('{') && raw.includes('"operationType"')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed.error?.includes('Missing or insufficient permissions')) {
        return 'Permissão insuficiente ou sessão não autenticada para esta operação.';
      }
      return parsed.error || 'Erro ao comunicar com o banco de dados.';
    } catch {
      return 'Erro de comunicação com o banco de dados.';
    }
  }
  return raw || 'Operação não concluída.';
}

export function sanitizeFirestoreData<T>(value: T): T {
  if (value === undefined) return undefined as T;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeFirestoreData(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v !== undefined) {
      out[k] = sanitizeFirestoreData(v);
    }
  }
  return out as T;
}

