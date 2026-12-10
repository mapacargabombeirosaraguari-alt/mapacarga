import assert from 'node:assert/strict';
import {
  diaCivilBrt,
  nomeExibicao,
  nomeSemPatrimonio,
  observacaoParaExibir,
  p057DepoisMarco,
  tituloExibicao,
} from '../src/lib/formatters';
import {
  buildNormalizedLegacyPayload,
  parseAndValidateLegacyFiles,
} from '../src/server/legacyImporter';
import { formatarResumoWhatsAppCBU, type RelatorioCbuData } from '../src/services/publicService';
import type { MaterialItem, SituacaoUnidadeRecord, UnidadeRecord, VersaoMapaRecord } from '../src/types/domain';

function runTests() {
  console.log('1. Validando importador determinístico (arquivos 04..10)...');
  const dataset = parseAndValidateLegacyFiles();
  assert.equal(dataset.totalSheets, 31, 'Devem existir exatamente 31 planilhas');
  assert.equal(dataset.totalDataRows, 1888, 'Devem existir exatamente 1888 registros de dados');
  assert.equal(dataset.fkErrors.length, 0, `Erros de integridade referencial: ${dataset.fkErrors.join('; ')}`);

  const p1 = buildNormalizedLegacyPayload(dataset, 'test@admin', '2026-01-01T00:00:00.000Z');
  const p2 = buildNormalizedLegacyPayload(dataset, 'test@admin', '2026-01-01T00:00:00.000Z');
  assert.equal(p1.writes.length, p2.writes.length, 'Payload normalizado deve ser determinístico');

  const unidades = p1.writes
    .filter((w) => w.collection === 'unidades')
    .map((w) => w.data as unknown as UnidadeRecord);
  assert.equal(unidades.length, 9, 'Devem existir 9 unidades efetivas (incluindo SAO)');

  const sao = unidades.find((u) => u.id === 'SAO');
  assert.ok(sao, 'Unidade derivada SAO deve existir');
  assert.equal(sao.categoria, 'SAO');
  assert.equal(sao.materiais, true);
  assert.equal(sao.viatura, false);

  const asf = unidades.find((u) => u.id === 'ASF6143');
  assert.ok(asf, 'ID histórico ASF6143 deve ser preservado');
  assert.match(asf.nome, /ASL 6143/, 'ASF6143 deve exibir ASL 6143');

  const situacoes = p1.writes
    .filter((w) => w.collection === 'situacoes_unidades')
    .map((w) => w.data as unknown as SituacaoUnidadeRecord);
  const sitAbt = situacoes.find((s) => s.unidade === 'ABT0478');
  assert.equal(sitAbt?.situacao, 'INDISPONIVEL', 'ABT0478 deve iniciar INDISPONIVEL conforme Excel');

  const verAsf = p1.writes
    .filter((w) => w.collection === 'versoes' && (w.data as unknown as VersaoMapaRecord).unidade === 'ASF6143')
    .map((w) => w.data as unknown as VersaoMapaRecord);
  const lastVerAsf = verAsf.sort((a, b) => a.numero - b.numero)[verAsf.length - 1];
  const itensAsf = lastVerAsf.itens as MaterialItem[];
  assert.equal(itensAsf.length, 48, 'ASF6143 deve preservar 48 itens históricos');
  assert.ok(
    itensAsf.every((it) => String(it.ativo) === 'NAO'),
    'Todos os 48 itens de ASF6143 devem permanecer inativos conforme última versão do Excel'
  );

  const anexos = p1.writes.filter((w) => w.collection === 'anexos');
  assert.equal(anexos.length, 13, 'Devem existir 13 metadados históricos de ANEXOS');
  assert.ok(
    anexos.every((a) => a.data.origem === 'LEGADO_NAO_MIGRADO' && !a.data.data_url),
    'Anexos do Drive antigo devem ser marcados LEGADO_NAO_MIGRADO sem bytes simulados'
  );

  const publicOpts = p1.writes.find((w) => w.collection === 'public_meta' && w.id === 'options');
  assert.equal(publicOpts?.data.p058Enabled, false, 'P058 deve iniciar oculto por flag');
  assert.equal(publicOpts?.data.p057Marco, '', 'P057 não deve ter marco de corte por padrão');

  console.log('2. Validando formatadores e regras P034-P060...');
  assert.equal(nomeSemPatrimonio('Lanterna Survivor (PATR: 12345)'), 'Lanterna Survivor');
  assert.equal(
    nomeExibicao({ id: 'ABT0478-I001', nome: 'ANTIGO', nomeRevisto: false }),
    'LANTERNA SURVIVOR'
  );
  assert.equal(
    tituloExibicao({ id: 'X1', nome: 'Chave', quantidade: 2, nomeRevisto: true }),
    '02 × CHAVE'
  );
  assert.equal(
    observacaoParaExibir({
      id: 'X1',
      nome: 'Chave',
      quantidade: 2,
      nomeRevisto: true,
      observacaoOficial: '02 × CHAVE',
    }),
    ''
  );
  assert.equal(
    observacaoParaExibir({
      id: 'X1',
      nome: 'Chave',
      quantidade: 2,
      nomeRevisto: true,
      observacaoOficial: 'Cabo trincado',
    }),
    'Cabo trincado'
  );

  const brt = diaCivilBrt('2026-04-10T02:30:00.000Z');
  assert.equal(brt.chave, '2026-04-09', '02:30 UTC deve corresponder ao dia anterior em Brasília (-03:00)');
  assert.equal(p057DepoisMarco('2026-01-01T00:00:00Z', ''), true);
  assert.equal(p057DepoisMarco('2026-01-01T00:00:00Z', '2026-02-01T00:00:00Z'), false);
  assert.equal(p057DepoisMarco('2026-03-01T00:00:00Z', '2026-02-01T00:00:00Z'), true);

  const mockRel: RelatorioCbuData = {
    dia: '2026-04-10',
    geradoEm: '2026-04-10T11:00:00.000Z',
    unidades: [{ id: 'ABTS0216', nome: 'ABTS 0216', categoria: 'OPERACIONAL' }],
    cobertura: [
      {
        unidade: 'ABTS0216',
        nome: 'ABTS 0216',
        categoria: 'OPERACIONAL',
        modalidade: 'MATERIAIS',
        situacao: 'RECEBIDO',
        militar: 'SD SILVA',
        ala: '1ª ALA',
        quando: '2026-04-10T10:30:00.000Z',
        total: 1,
        recebedores: [{ militar: 'SD SILVA', ala: '1ª ALA', quando: '2026-04-10T10:30:00.000Z' }],
      },
    ],
    alteracoes: [],
    pendenciasAnteriores: [],
    oficiaisAtuais: [],
    pendentesAtuais: [],
    movimentacoesAtuais: [],
    movimentacoesHoje: [],
  };
  const resumo = formatarResumoWhatsAppCBU(mockRel);
  assert.match(resumo, /2ª CIA BM ARAGUARI/i);
  assert.match(resumo, /10\/04\/2026/);
  assert.match(resumo, /ABTS 0216/);

  console.log('SUCESSO: Todos os testes de paridade e integridade passaram.');
}

runTests();
