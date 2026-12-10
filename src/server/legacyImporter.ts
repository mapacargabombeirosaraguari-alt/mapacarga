import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AcautelamentoRecord,
  AdminDirectoryEntry,
  AlaRecord,
  AlteracaoMaterialRecord,
  AnexoRecord,
  AuditoriaRecord,
  FotoRef,
  GeralHistRecord,
  GeralRecord,
  HistSituacaoRecord,
  ItemMovRecord,
  LacreRecord,
  LoteMovRecord,
  MilitarRecord,
  MigrationStatus,
  PublicOptionsCache,
  RecebimentoRecord,
  SituacaoUnidadeRecord,
  UnidadeCategoria,
  UnidadeRecord,
  VerificacaoMaterialRecord,
  VersaoMapaRecord,
  ViaturaAcompRecord,
  ViaturaOcorrenciaRecord,
  ViaturaRespostaRecord,
} from '../types/domain';

export const OFFICIAL_XLSX_SHA256 =
  '39deae5b9584ae92ef33079ece6f23d994b5c590901dd4b91734fe2dbd2d2ac1';

export const MC034_BASE_UNIDADES: ReadonlyArray<{
  id: string;
  nome: string;
  categoria: UnidadeCategoria;
  materiais: boolean;
  viatura: boolean;
  aguaBomba: boolean;
}> = [
  { id: 'ABT0478', nome: 'ABT 0478 (HMG5283)', categoria: 'OPERACIONAL', materiais: true, viatura: true, aguaBomba: true },
  { id: 'ABTS0216', nome: 'ABTS 0216 (SYZ0C16)', categoria: 'OPERACIONAL', materiais: true, viatura: true, aguaBomba: true },
  { id: 'ASL4676', nome: 'ASL 4676 (QXW4G76)', categoria: 'OPERACIONAL', materiais: true, viatura: true, aguaBomba: false },
  { id: 'ASF6143', nome: 'ASL 6143 (QXW6B43)', categoria: 'OPERACIONAL', materiais: true, viatura: true, aguaBomba: false },
  { id: 'UR3579', nome: 'UR 3579 (SHR3F79)', categoria: 'OPERACIONAL', materiais: true, viatura: true, aguaBomba: false },
  { id: 'SAO', nome: 'Sala de Apoio Operacional', categoria: 'SAO', materiais: true, viatura: false, aguaBomba: false },
];

export const BOOT_ADMIN_EMAIL = 'mapacargabombeirosaraguari@gmail.com';

interface SheetMeta {
  sheet: string;
  excel_max_row: number;
  excel_max_column: number;
  nonempty_rows: number;
  data_rows: number;
  header: unknown[];
  sha256: string;
}

interface ParsedRow {
  row: number;
  values: unknown[];
  rawLine: string;
}

export interface LegacyDataset {
  metas: Record<string, SheetMeta>;
  rows: Record<string, ParsedRow[]>;
  totalSheets: number;
  totalDataRows: number;
  fkErrors: string[];
  sheetSummaries: { sheet: string; dataRows: number; sha256: string }[];
}

export interface FirestoreWriteDoc {
  collection: string;
  id: string;
  data: Record<string, unknown>;
}

export interface NormalizedLegacyPayload {
  summary: {
    totalSheets: number;
    totalDataRows: number;
    effectiveUnits: number;
    materialVersions: number;
    viaturaVersions: number;
    pendingAlteracoes: number;
    openViaturaOcorrencias: number;
    militares: number;
    alas: number;
    auditoria: number;
    rawImportDocs: number;
    totalFirestoreDocs: number;
  };
  writes: FirestoreWriteDoc[];
}

function toStr(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') {
    return Number.isInteger(v) ? String(v) : String(v);
  }
  return String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const parsed = Number(v);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function formatDiaBrt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return fmt.format(d);
}

export function sanitizeDocId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_\-]/g, '_');
}

export function resolveReferenceDir(customDir?: string): string {
  const candidates = customDir
    ? [path.resolve(customDir)]
    : [
        path.resolve(process.cwd(), 'reference/main'),
        path.resolve(process.cwd(), '../reference/main'),
      ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.existsSync(path.join(dir, '04_DADOS_CADASTROS_CONFIG.md'))) {
      return dir;
    }
  }
  throw new Error('Diretório privado de dados legados (reference/main) não encontrado.');
}

export function parseAndValidateLegacyFiles(customDir?: string): LegacyDataset {
  const baseDir = resolveReferenceDir(customDir);
  const files = fs
    .readdirSync(baseDir)
    .filter((f) => /^(0[4-9]|10)_DADOS_.*\.md$/.test(f))
    .sort();

  if (files.length !== 7) {
    throw new Error(`Esperados 7 arquivos 04..10 de dados; encontrados ${files.length}.`);
  }

  const metas: Record<string, SheetMeta> = {};
  const rowMap: Record<string, Map<number, ParsedRow>> = {};

  for (const file of files) {
    const content = fs.readFileSync(path.join(baseDir, file), 'utf-8');
    const lines = content.split(/\r?\n/);
    let active = false;
    let currentSheet: string | null = null;

    for (const line of lines) {
      if (line === '```jsonl') {
        active = true;
        currentSheet = null;
        continue;
      }
      if (line === '```') {
        active = false;
        currentSheet = null;
        continue;
      }
      if (!active || !line.trim()) continue;

      const obj = JSON.parse(line) as Record<string, unknown>;
      if (typeof obj.sheet === 'string') {
        const s = obj.sheet;
        const meta: SheetMeta = {
          sheet: s,
          excel_max_row: Number(obj.excel_max_row),
          excel_max_column: Number(obj.excel_max_column),
          nonempty_rows: Number(obj.nonempty_rows),
          data_rows: Number(obj.data_rows),
          header: Array.isArray(obj.header) ? obj.header : [],
          sha256: String(obj.sha256 || ''),
        };
        if (metas[s]) {
          const prev = metas[s];
          if (
            prev.sha256 !== meta.sha256 ||
            prev.data_rows !== meta.data_rows ||
            prev.nonempty_rows !== meta.nonempty_rows
          ) {
            throw new Error(`Metadados conflitantes entre partes para a aba ${s}.`);
          }
        }
        metas[s] = meta;
        if (!rowMap[s]) rowMap[s] = new Map<number, ParsedRow>();
        currentSheet = s;
      } else {
        if (!currentSheet) {
          throw new Error(`Linha sem cabeçalho de aba em ${file}.`);
        }
        const rowNum = Number(obj.row);
        const values = Array.isArray(obj.values) ? obj.values : [];
        if (rowMap[currentSheet].has(rowNum)) {
          throw new Error(`Linha duplicada ${currentSheet}:${rowNum}.`);
        }
        if (values.length !== metas[currentSheet].excel_max_column) {
          throw new Error(
            `Quantidade de colunas divergente em ${currentSheet}:${rowNum} (${values.length} != ${metas[currentSheet].excel_max_column}).`
          );
        }
        rowMap[currentSheet].set(rowNum, { row: rowNum, values, rawLine: line });
      }
    }
  }

  const sheetNames = Object.keys(metas);
  if (sheetNames.length !== 31) {
    throw new Error(`Esperadas 31 abas; encontradas ${sheetNames.length}.`);
  }

  let totalDataRows = 0;
  const rows: Record<string, ParsedRow[]> = {};
  const sheetSummaries: { sheet: string; dataRows: number; sha256: string }[] = [];

  for (const s of sheetNames) {
    const meta = metas[s];
    const sorted = [...rowMap[s].values()].sort((a, b) => a.row - b.row);
    if (sorted.length !== meta.nonempty_rows) {
      throw new Error(`Contagem divergente em ${s}: ${sorted.length} != ${meta.nonempty_rows}.`);
    }
    const joined = sorted.map((r) => r.rawLine).join('\n');
    const digest = crypto.createHash('sha256').update(joined, 'utf-8').digest('hex');
    if (digest !== meta.sha256) {
      throw new Error(`SHA-256 divergente em ${s}: ${digest} != ${meta.sha256}.`);
    }
    if (sorted.length > 0 && JSON.stringify(sorted[0].values) !== JSON.stringify(meta.header)) {
      throw new Error(`Cabeçalho da linha 1 divergente em ${s}.`);
    }
    totalDataRows += meta.data_rows;
    rows[s] = sorted.filter((r) => r.row > 1);
    sheetSummaries.push({ sheet: s, dataRows: meta.data_rows, sha256: meta.sha256 });
  }

  if (totalDataRows !== 1888) {
    throw new Error(`Esperados 1.888 registros de dados; encontrados ${totalDataRows}.`);
  }

  // Referential integrity checks (9 FKs from 03_DIAGNOSTICO_MANIFESTO.md)
  const asSet = (sheet: string, colIdx: number) =>
    new Set((rows[sheet] || []).map((r) => toStr(r.values[colIdx])));

  const recIds = asSet('RECEBIMENTOS', 0);
  const verIds = asSet('VERSOES', 0);
  const altIds = asSet('ALTERACOES', 0);
  const rvIds = asSet('MC034_RECEBIMENTOS_VIATURA', 0);
  const oviIds = asSet('MC034_OCORRENCIAS_VIATURA', 0);
  const loteIds = asSet('MC055_LOTES_MOVIMENTACAO', 0);

  const fkErrors: string[] = [];
  const checkFk = (src: string, colIdx: number, target: Set<string>, label: string) => {
    for (const r of rows[src] || []) {
      const val = toStr(r.values[colIdx]);
      if (!val || !target.has(val)) {
        fkErrors.push(`${src}[row ${r.row}] -> ${label}: "${val}" não encontrado`);
      }
    }
  };

  checkFk('ALTERACOES', 1, recIds, 'RECEBIMENTOS.id');
  checkFk('RECEBIMENTOS', 3, verIds, 'VERSOES.id');
  checkFk('VERIFICACOES', 2, altIds, 'ALTERACOES.id');
  checkFk('VERIFICACOES', 1, recIds, 'RECEBIMENTOS.id');
  checkFk('ANEXOS', 1, altIds, 'ALTERACOES.id');
  checkFk('MC034_OCORRENCIAS_VIATURA', 1, rvIds, 'MC034_RECEBIMENTOS_VIATURA.id');
  checkFk('MC034_ACOMPANHAMENTOS_VIATURA', 1, rvIds, 'MC034_RECEBIMENTOS_VIATURA.id');
  checkFk('MC034_ACOMPANHAMENTOS_VIATURA', 2, oviIds, 'MC034_OCORRENCIAS_VIATURA.id');
  checkFk('MC055_ITENS_MOVIMENTACAO', 1, loteIds, 'MC055_LOTES_MOVIMENTACAO.id');

  if (fkErrors.length > 0) {
    throw new Error(`Falhas referenciais encontradas:\n${fkErrors.slice(0, 10).join('\n')}`);
  }

  return {
    metas,
    rows,
    totalSheets: sheetNames.length,
    totalDataRows,
    fkErrors,
    sheetSummaries,
  };
}

export function buildNormalizedLegacyPayload(
  dataset: LegacyDataset,
  importedBy: string,
  importedAt = new Date().toISOString()
): NormalizedLegacyPayload {
  const writes: FirestoreWriteDoc[] = [];

  // 1. Raw immutable layer (all 1,888 data rows)
  let rawCount = 0;
  for (const [sheet, list] of Object.entries(dataset.rows)) {
    const meta = dataset.metas[sheet];
    const sheetSlug = sanitizeDocId(sheet);
    for (const r of list) {
      rawCount++;
      writes.push({
        collection: 'raw_import',
        id: `RAW-${sheetSlug}-${r.row}`,
        data: {
          source_sha256: meta.sha256,
          sheet,
          excel_row: r.row,
          header: meta.header.map((h) => toStr(h)),
          values: r.values.map((v) => (v === null || v === undefined ? '' : v)),
          imported_at: importedAt,
        },
      });
    }
  }

  // 2. CONFIG
  const configMap = new Map<string, string>();
  for (const r of dataset.rows['CONFIG'] || []) {
    const chave = toStr(r.values[0]);
    const valor = toStr(r.values[1]);
    configMap.set(chave, valor);
    writes.push({
      collection: 'config',
      id: sanitizeDocId(chave),
      data: { chave, valor },
    });
  }
  // Ensure P058 hidden by flag in config
  writes.push({
    collection: 'config',
    id: 'P058_HABILITADO',
    data: { chave: 'P058_HABILITADO', valor: 'NAO' },
  });

  // 3. UNIDADES (merge MC034.unidades with materiais:true + MC037_UNIDADES overrides + P056_ORDEM_UNIDADES)
  const ordemJson = configMap.get('P056_ORDEM_UNIDADES') || '[]';
  const ordemIds: string[] = JSON.parse(ordemJson);
  const ordemPos = new Map(ordemIds.map((id, i) => [id, i + 1]));

  const unitMap = new Map<string, UnidadeRecord>();
  for (const base of MC034_BASE_UNIDADES) {
    unitMap.set(base.id, {
      id: base.id,
      nome: base.nome,
      categoria: base.categoria,
      materiais: true,
      viatura: base.viatura,
      aguaBomba: base.aguaBomba,
      ativo: true,
      oculto: false,
      ordem: ordemPos.get(base.id) || 999,
      origem: 'BASE_MC034',
    });
  }
  for (const r of dataset.rows['MC037_UNIDADES'] || []) {
    const id = toStr(r.values[0]);
    const prev = unitMap.get(id);
    const ativoStr = toStr(r.values[5]);
    unitMap.set(id, {
      id,
      nome: toStr(r.values[1]),
      categoria: toStr(r.values[2]) as UnidadeCategoria,
      materiais: toStr(r.values[3]) === 'SIM',
      viatura: toStr(r.values[4]) === 'SIM',
      ...(prev?.aguaBomba !== undefined ? { aguaBomba: prev.aguaBomba } : {}),
      ativo: ativoStr === 'SIM',
      oculto: ativoStr === 'OCULTO',
      ordem: ordemPos.get(id) || 999,
      origem: prev ? 'MC034_E_MC037' : 'MC037_UNIDADES',
      criado_em: toStr(r.values[6]),
      atualizado_em: toStr(r.values[7]),
    });
  }
  const effectiveUnits = [...unitMap.values()].sort((a, b) => a.ordem - b.ordem);
  for (const u of effectiveUnits) {
    writes.push({ collection: 'unidades', id: u.id, data: { ...u } });
  }

  // 4. MILITARES + MC040_ORDEM_MILITARES
  const milOrderMap = new Map<string, { pos: number; atualizado_em: string }>();
  for (const r of dataset.rows['MC040_ORDEM_MILITARES'] || []) {
    milOrderMap.set(toStr(r.values[0]), {
      pos: toNum(r.values[1], 999),
      atualizado_em: toStr(r.values[2]),
    });
  }
  const militaresList: MilitarRecord[] = [];
  for (const r of dataset.rows['MILITARES'] || []) {
    const id = toStr(r.values[0]);
    const ord = milOrderMap.get(id);
    const m: MilitarRecord = {
      id,
      nome: toStr(r.values[1]),
      ativo: (toStr(r.values[2]) || 'SIM') as MilitarRecord['ativo'],
      posicao: ord ? ord.pos : 999,
      ...(ord?.atualizado_em ? { atualizado_em: ord.atualizado_em } : {}),
    };
    militaresList.push(m);
    writes.push({ collection: 'militares', id, data: { ...m } });
  }
  militaresList.sort((a, b) => a.posicao - b.posicao);

  // 5. ALAS
  const alasList: AlaRecord[] = [];
  for (const r of dataset.rows['ALAS'] || []) {
    const a: AlaRecord = {
      id: toStr(r.values[0]),
      nome: toStr(r.values[1]),
      ativo: (toStr(r.values[2]) || 'SIM') as AlaRecord['ativo'],
    };
    alasList.push(a);
    writes.push({ collection: 'alas', id: a.id, data: { ...a } });
  }

  // 6. VERSOES (materiais) + extras_grupos from P036_COMPARTIMENTOS_{unit}
  const latestVersaoByUnit = new Map<string, { numero: number; docIndex: number }>();
  let materialVersionsCount = 0;
  for (const r of dataset.rows['VERSOES'] || []) {
    materialVersionsCount++;
    const id = toStr(r.values[0]);
    const unidade = toStr(r.values[1]);
    const numero = Math.trunc(toNum(r.values[2], 1));
    const itens = JSON.parse(toStr(r.values[6]) || '[]');
    const extrasRaw = configMap.get(`P036_COMPARTIMENTOS_${unidade}`);
    const extras_grupos: string[] = extrasRaw ? JSON.parse(extrasRaw) : [];

    const doc: VersaoMapaRecord = {
      id,
      unidade,
      numero,
      criado_em: toStr(r.values[3]),
      autor: toStr(r.values[4]),
      referencia_id: toStr(r.values[5]),
      itens,
      ...(extras_grupos.length ? { extras_grupos } : {}),
    };
    const idx = writes.length;
    writes.push({ collection: 'versoes', id, data: { ...doc } });
    const prev = latestVersaoByUnit.get(unidade);
    if (!prev || numero >= prev.numero) {
      latestVersaoByUnit.set(unidade, { numero, docIndex: idx });
    }
  }

  // 7. MC034_VERSOES_VIATURA
  let viaturaVersionsCount = 0;
  for (const r of dataset.rows['MC034_VERSOES_VIATURA'] || []) {
    viaturaVersionsCount++;
    const id = toStr(r.values[0]);
    const doc: VersaoMapaRecord = {
      id,
      unidade: toStr(r.values[1]),
      numero: Math.trunc(toNum(r.values[2], 1)),
      criado_em: toStr(r.values[3]),
      autor: toStr(r.values[4]),
      referencia_id: toStr(r.values[5]),
      itens: JSON.parse(toStr(r.values[6]) || '[]'),
    };
    writes.push({ collection: 'versoes_viatura', id, data: { ...doc } });
  }

  // 8. RECEBIMENTOS (materiais)
  for (const r of dataset.rows['RECEBIMENTOS'] || []) {
    const id = toStr(r.values[0]);
    const criado_em = toStr(r.values[8]);
    const doc: RecebimentoRecord = {
      id,
      chave_envio: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      versao_id: toStr(r.values[3]),
      militar_id: toStr(r.values[4]),
      militar_nome: toStr(r.values[5]),
      ala_id: toStr(r.values[6]),
      ala_nome: toStr(r.values[7]),
      criado_em,
      dia_brt: formatDiaBrt(criado_em),
      status: toStr(r.values[9]) as 'PROCESSANDO' | 'ENVIADO',
    };
    writes.push({ collection: 'recebimentos', id, data: { ...doc } });
  }

  // 9. ANEXOS + group by alteracao_id
  const anexosByAlt = new Map<string, FotoRef[]>();
  for (const r of dataset.rows['ANEXOS'] || []) {
    const id = toStr(r.values[0]);
    const altId = toStr(r.values[1]);
    const nome = toStr(r.values[3]);
    const doc: AnexoRecord = {
      id,
      referencia_id: altId,
      drive_file_id: toStr(r.values[2]),
      nome,
      criado_em: toStr(r.values[4]),
      origem: 'LEGADO_NAO_MIGRADO',
    };
    writes.push({ collection: 'anexos', id, data: { ...doc } });
    const list = anexosByAlt.get(altId) || [];
    list.push({ id, nome, origem: 'LEGADO_NAO_MIGRADO' });
    anexosByAlt.set(altId, list);
  }

  // 10. VERIFICACOES + summary per alteracao_id
  const verByAlt = new Map<string, VerificacaoMaterialRecord[]>();
  for (const r of dataset.rows['VERIFICACOES'] || []) {
    const id = toStr(r.values[0]);
    const altId = toStr(r.values[2]);
    const doc: VerificacaoMaterialRecord = {
      id,
      recebimento_id: toStr(r.values[1]),
      alteracao_id: altId,
      resultado: toStr(r.values[3]) as VerificacaoMaterialRecord['resultado'],
      quantidade_encontrada: toStr(r.values[4]),
      observacao: toStr(r.values[5]),
      criado_em: toStr(r.values[6]),
    };
    writes.push({ collection: 'verificacoes', id, data: { ...doc } });
    const list = verByAlt.get(altId) || [];
    list.push(doc);
    verByAlt.set(altId, list);
  }

  // 11. ALTERACOES (with precomputed summary fields + fotos refs)
  let pendingAlteracoes = 0;
  for (const r of dataset.rows['ALTERACOES'] || []) {
    const id = toStr(r.values[0]);
    const unidade = toStr(r.values[2]);
    const status = toStr(r.values[9]) as AlteracaoMaterialRecord['status'];
    if (status === 'PENDENTE') pendingAlteracoes++;

    const hist = verByAlt.get(id) || [];
    const last = hist.length ? hist[hist.length - 1] : null;
    const lastMudou = [...hist]
      .reverse()
      .find((v) => v.resultado === 'MUDOU' && (v.observacao || '').trim());
    const fotos = anexosByAlt.get(id) || [];

    const doc: AlteracaoMaterialRecord = {
      id,
      recebimento_id: toStr(r.values[1]),
      unidade,
      unidade_atual: unidade,
      item_id: toStr(r.values[3]),
      tipo: toStr(r.values[4]) as 'QUANTIDADE' | 'CONDICAO',
      quantidade_encontrada: toStr(r.values[5]),
      descricao_original: toStr(r.values[6]),
      origem_ala: toStr(r.values[7]) || 'NÃO IDENTIFICADA',
      criado_em: toStr(r.values[8]),
      status,
      descricao_aprovada: toStr(r.values[10]),
      analisado_em: toStr(r.values[11]),
      versao_aprovada: toStr(r.values[12]),
      ultima_verificacao_em: last ? last.criado_em : toStr(r.values[8]),
      ...(last ? { ultimo_resultado: last.resultado } : {}),
      ultima_quantidade:
        lastMudou && lastMudou.quantidade_encontrada !== undefined && lastMudou.quantidade_encontrada !== ''
          ? lastMudou.quantidade_encontrada
          : toStr(r.values[5]),
      ultima_observacao: lastMudou?.observacao ? lastMudou.observacao : '',
      verificacoes_count: hist.length,
      ...(fotos.length ? { fotos } : {}),
    };
    writes.push({ collection: 'alteracoes', id, data: { ...doc } });
  }

  // 12. MC034_RECEBIMENTOS_VIATURA
  for (const r of dataset.rows['MC034_RECEBIMENTOS_VIATURA'] || []) {
    const id = toStr(r.values[0]);
    const criado_em = toStr(r.values[7]);
    const doc: RecebimentoRecord = {
      id,
      chave_envio: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      militar_id: toStr(r.values[3]),
      militar_nome: toStr(r.values[4]),
      ala_id: toStr(r.values[5]),
      ala_nome: toStr(r.values[6]),
      criado_em,
      dia_brt: formatDiaBrt(criado_em),
      status: toStr(r.values[8]) as 'PROCESSANDO' | 'ENVIADO',
    };
    writes.push({ collection: 'viatura_recebimentos', id, data: { ...doc } });
  }

  // 13. MC034_RESPOSTAS_VIATURA
  for (const r of dataset.rows['MC034_RESPOSTAS_VIATURA'] || []) {
    const id = toStr(r.values[0]);
    const doc: ViaturaRespostaRecord = {
      id,
      recebimento_id: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      item_id: toStr(r.values[3]),
      resultado: toStr(r.values[4]) as 'ALTERACAO' | 'NAO_VERIFICADO',
      observacao: toStr(r.values[5]),
      criado_em: toStr(r.values[6]),
    };
    writes.push({ collection: 'viatura_respostas', id, data: { ...doc } });
  }

  // 14. MC034_ANEXOS_VIATURA
  const vitAnexosByOc = new Map<string, FotoRef[]>();
  for (const r of dataset.rows['MC034_ANEXOS_VIATURA'] || []) {
    const id = toStr(r.values[0]);
    const ocId = toStr(r.values[1]);
    const doc: AnexoRecord = {
      id,
      referencia_id: ocId,
      drive_file_id: toStr(r.values[2]),
      criado_em: toStr(r.values[3]),
      origem: 'LEGADO_NAO_MIGRADO',
    };
    writes.push({ collection: 'viatura_anexos', id, data: { ...doc } });
    const list = vitAnexosByOc.get(ocId) || [];
    list.push({ id, origem: 'LEGADO_NAO_MIGRADO' });
    vitAnexosByOc.set(ocId, list);
  }

  // 15. MC034_ACOMPANHAMENTOS_VIATURA
  const acompByOc = new Map<string, ViaturaAcompRecord[]>();
  for (const r of dataset.rows['MC034_ACOMPANHAMENTOS_VIATURA'] || []) {
    const id = toStr(r.values[0]);
    const ocId = toStr(r.values[2]);
    const doc: ViaturaAcompRecord = {
      id,
      recebimento_id: toStr(r.values[1]),
      ocorrencia_id: ocId,
      resultado: toStr(r.values[3]) as ViaturaAcompRecord['resultado'],
      observacao: toStr(r.values[4]),
      criado_em: toStr(r.values[5]),
    };
    writes.push({ collection: 'viatura_acompanhamentos', id, data: { ...doc } });
    const list = acompByOc.get(ocId) || [];
    list.push(doc);
    acompByOc.set(ocId, list);
  }

  // 16. MC034_OCORRENCIAS_VIATURA
  let openViaturaOcorrencias = 0;
  for (const r of dataset.rows['MC034_OCORRENCIAS_VIATURA'] || []) {
    const id = toStr(r.values[0]);
    const status = toStr(r.values[6]) as ViaturaOcorrenciaRecord['status'];
    if (status === 'ABERTA') openViaturaOcorrencias++;
    const seg = acompByOc.get(id) || [];
    const last = seg.length ? seg[seg.length - 1] : null;
    const lastMudou = [...seg]
      .reverse()
      .find((v) => v.resultado === 'MUDOU' && (v.observacao || '').trim());
    const fotos = vitAnexosByOc.get(id) || [];

    const doc: ViaturaOcorrenciaRecord = {
      id,
      recebimento_id: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      item_id: toStr(r.values[3]),
      descricao_original: toStr(r.values[4]),
      criado_em: toStr(r.values[5]),
      status,
      fechado_em: toStr(r.values[7]),
      fechado_por: toStr(r.values[8]),
      justificativa_fechamento: toStr(r.values[9]),
      ultima_confirmacao_em: last ? last.criado_em : toStr(r.values[5]),
      ...(last ? { ultima_confirmacao_resultado: last.resultado } : {}),
      ultima_confirmacao_obs: lastMudou?.observacao
        ? lastMudou.observacao
        : last?.observacao || '',
      acompanhamentos_count: seg.length,
      ...(fotos.length ? { fotos } : {}),
    };
    writes.push({ collection: 'viatura_ocorrencias', id, data: { ...doc } });
  }

  // 17. MC048_GERAIS + MC048_GERAIS_HISTORICO
  for (const r of dataset.rows['MC048_GERAIS'] || []) {
    const id = toStr(r.values[0]);
    const doc: GeralRecord = {
      id,
      unidade: toStr(r.values[1]),
      modalidade: toStr(r.values[2]) as 'MATERIAIS' | 'VIATURA',
      recebimento_id: toStr(r.values[3]),
      criado_em: toStr(r.values[4]),
      militar_id: toStr(r.values[5]),
      militar_nome: toStr(r.values[6]),
      ala_id: toStr(r.values[7]),
      ala_nome: toStr(r.values[8]),
      texto_atual: toStr(r.values[9]),
      status: toStr(r.values[10]) as GeralRecord['status'],
      atualizado_em: toStr(r.values[11]),
      fechado_em: toStr(r.values[12]),
      decisao: toStr(r.values[13]),
      versao_aprovada: toStr(r.values[14]),
    };
    writes.push({ collection: 'gerais', id, data: { ...doc } });
  }

  for (const r of dataset.rows['MC048_GERAIS_HISTORICO'] || []) {
    const id = toStr(r.values[0]);
    const doc: GeralHistRecord = {
      id,
      ocorrencia_id: toStr(r.values[1]),
      recebimento_id: toStr(r.values[2]),
      acao: toStr(r.values[3]),
      texto_anterior: toStr(r.values[4]),
      texto_novo: toStr(r.values[5]),
      militar_id: toStr(r.values[6]),
      militar_nome: toStr(r.values[7]),
      ala_id: toStr(r.values[8]),
      ala_nome: toStr(r.values[9]),
      criado_em: toStr(r.values[10]),
    };
    writes.push({ collection: 'gerais_historico', id, data: { ...doc } });
  }

  // 18. MC052_ACAUTELAMENTOS, MC052_SITUACOES_UNIDADES, MC053_LACRES
  for (const r of dataset.rows['MC052_ACAUTELAMENTOS'] || []) {
    const id = toStr(r.values[0]);
    const doc: AcautelamentoRecord = {
      id,
      chave: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      item_id: toStr(r.values[3]),
      descricao: toStr(r.values[4]),
      militar_id: toStr(r.values[5]),
      militar_nome: toStr(r.values[6]),
      ala_id: toStr(r.values[7]),
      ala_nome: toStr(r.values[8]),
      criado_em: toStr(r.values[9]),
      status: toStr(r.values[10]) as 'ATIVO' | 'DEVOLVIDO',
      devolvido_em: toStr(r.values[11]),
      devolvido_por: toStr(r.values[12]),
    };
    writes.push({ collection: 'acautelamentos', id, data: { ...doc } });
  }

  for (const r of dataset.rows['MC052_SITUACOES_UNIDADES'] || []) {
    const unidade = toStr(r.values[0]);
    const doc: SituacaoUnidadeRecord = {
      unidade,
      situacao: toStr(r.values[1]) as 'OPERACAO' | 'INDISPONIVEL',
      motivo: toStr(r.values[2]),
      atualizado_em: toStr(r.values[3]),
    };
    writes.push({ collection: 'situacoes_unidades', id: unidade, data: { ...doc } });
  }

  for (const r of dataset.rows['MC053_LACRES'] || []) {
    const id = toStr(r.values[0]);
    const doc: LacreRecord = {
      id,
      unidade: toStr(r.values[1]),
      conjunto_id: toStr(r.values[2]),
      numero: toStr(r.values[3]),
      militar_id: toStr(r.values[4]),
      militar_nome: toStr(r.values[5]),
      criado_em: toStr(r.values[6]),
      status: toStr(r.values[7]) as LacreRecord['status'],
      substituido_em: toStr(r.values[8]),
    };
    writes.push({ collection: 'lacres', id, data: { ...doc } });
  }

  // 19. MC055_LOTES_MOVIMENTACAO, MC055_ITENS_MOVIMENTACAO, MC055_HIST_SITUACOES
  for (const r of dataset.rows['MC055_LOTES_MOVIMENTACAO'] || []) {
    const id = toStr(r.values[0]);
    const doc: LoteMovRecord = {
      id,
      chave: toStr(r.values[1]),
      origem: toStr(r.values[2]),
      destino: toStr(r.values[3]),
      ids: JSON.parse(toStr(r.values[4]) || '[]'),
      militar_id: toStr(r.values[5]),
      militar_nome: toStr(r.values[6]),
      ala_id: toStr(r.values[7]),
      ala_nome: toStr(r.values[8]),
      motivo: toStr(r.values[9]),
      criado_em: toStr(r.values[10]),
      status: toStr(r.values[11]) as 'CONCLUIDA',
    };
    writes.push({ collection: 'movimentacoes_lotes', id, data: { ...doc } });
  }

  for (const r of dataset.rows['MC055_ITENS_MOVIMENTACAO'] || []) {
    const id = toStr(r.values[0]);
    const doc: ItemMovRecord = {
      id,
      lote_id: toStr(r.values[1]),
      item_id: toStr(r.values[2]),
      unidade_mapa: toStr(r.values[3]),
      origem: toStr(r.values[4]),
      destino: toStr(r.values[5]),
      nome: toStr(r.values[6]),
      grupo_original: toStr(r.values[7]),
      quantidade: toStr(r.values[8]),
      criado_em: toStr(r.values[9]),
    };
    writes.push({ collection: 'movimentacoes_itens', id, data: { ...doc } });
  }

  for (const r of dataset.rows['MC055_HIST_SITUACOES'] || []) {
    const id = toStr(r.values[0]);
    const doc: HistSituacaoRecord = {
      id,
      chave: toStr(r.values[1]),
      unidade: toStr(r.values[2]),
      situacao_anterior: toStr(r.values[3]),
      situacao_nova: toStr(r.values[4]) as 'OPERACAO' | 'INDISPONIVEL',
      motivo: toStr(r.values[5]),
      militar_id: toStr(r.values[6]),
      militar_nome: toStr(r.values[7]),
      ala_id: toStr(r.values[8]),
      ala_nome: toStr(r.values[9]),
      criado_em: toStr(r.values[10]),
      status: toStr(r.values[11]) as 'CONCLUIDA',
    };
    writes.push({ collection: 'hist_situacoes', id, data: { ...doc } });
  }

  // 20. AUDITORIA
  let auditCount = 0;
  for (const r of dataset.rows['AUDITORIA'] || []) {
    auditCount++;
    const id = toStr(r.values[0]);
    const rawDet = toStr(r.values[6]);
    let detalhes: Record<string, unknown> = {};
    if (rawDet) {
      try {
        const parsed = JSON.parse(rawDet);
        detalhes =
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : { raw: parsed };
      } catch {
        detalhes = { raw: rawDet };
      }
    }
    const doc: AuditoriaRecord = {
      id,
      evento: toStr(r.values[1]),
      entidade: toStr(r.values[2]),
      entidade_id: toStr(r.values[3]),
      responsavel: toStr(r.values[4]),
      momento: toStr(r.values[5]),
      detalhes,
    };
    writes.push({ collection: 'auditoria', id, data: { ...doc } });
  }

  // 21. public_meta/options (1-read cache)
  const publicOptions: PublicOptionsCache = {
    unidades: effectiveUnits.filter((u) => u.ativo && !u.oculto),
    militares: militaresList
      .filter((m) => m.ativo === 'SIM')
      .map((m) => ({ id: m.id, nome: m.nome })),
    alas: alasList.filter((a) => a.ativo === 'SIM').map((a) => ({ id: a.id, nome: a.nome })),
    p058Enabled: false,
    p057Marco: '',
    updatedAt: importedAt,
  };
  writes.push({ collection: 'public_meta', id: 'options', data: { ...publicOptions } });

  // 22. Boot admin_directory entry
  const bootAdmin: AdminDirectoryEntry = {
    email: BOOT_ADMIN_EMAIL,
    nome: 'Administração 2ª Cia BM Araguari',
    role: 'SUPER_ADMIN',
    active: true,
    created_at: importedAt,
    created_by: 'SYSTEM_BOOT',
  };
  writes.push({ collection: 'admin_directory', id: BOOT_ADMIN_EMAIL, data: { ...bootAdmin } });

  // 23. migration_status/official_p051 & test/connection
  const migrationStatus: MigrationStatus = {
    completed: true,
    source_sha256: OFFICIAL_XLSX_SHA256,
    total_records: dataset.totalDataRows,
    total_sheets: dataset.totalSheets,
    imported_at: importedAt,
    imported_by: importedBy,
  };
  writes.push({
    collection: 'migration_status',
    id: 'official_p051',
    data: { ...migrationStatus },
  });
  writes.push({
    collection: 'test',
    id: 'connection',
    data: { ok: true },
  });

  return {
    summary: {
      totalSheets: dataset.totalSheets,
      totalDataRows: dataset.totalDataRows,
      effectiveUnits: effectiveUnits.length,
      materialVersions: materialVersionsCount,
      viaturaVersions: viaturaVersionsCount,
      pendingAlteracoes,
      openViaturaOcorrencias,
      militares: militaresList.length,
      alas: alasList.length,
      auditoria: auditCount,
      rawImportDocs: rawCount,
      totalFirestoreDocs: writes.length,
    },
    writes,
  };
}
