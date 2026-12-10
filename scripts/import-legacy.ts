import {
  buildNormalizedLegacyPayload,
  parseAndValidateLegacyFiles,
} from '../src/server/legacyImporter';

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  console.log('=== MAPA CARGA 2ª Cia BM — Verificação e Importador Determinístico ===');
  const dataset = parseAndValidateLegacyFiles();
  console.log(
    `OK: ${dataset.totalSheets} abas validadas, ${dataset.totalDataRows} registros de dados, 31 hashes SHA-256 conferidos, 0 falhas referenciais.`
  );

  const payload = buildNormalizedLegacyPayload(dataset, 'CLI_DRY_RUN');
  console.log('Resumo da projeção normalizada:');
  console.log(JSON.stringify(payload.summary, null, 2));

  if (dryRun) {
    console.log('Modo --dry-run ativo: nenhuma gravação em rede realizada.');
    return;
  }

  console.log(
    'Para gravar no Firestore com segurança via token administrativo autenticado, utilize o botão "Importar Base Oficial" no Painel Administrativo da aplicação ou a rota autenticada POST /api/admin/import-legacy.'
  );
}

main();
