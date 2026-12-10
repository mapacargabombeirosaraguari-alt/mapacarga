# TESTING.md - Resultados de Verificação e QA

## Suítes Executadas e Aprovadas
- `npx tsx scripts/verify-parity.ts` (exit 0):
  - Validação determinística de **31 abas** e **1.888 registros** dos arquivos `04..10`.
  - Materialização da unidade derivada **SAO**, preservação histórica de **ASF6143** (`ASL 6143`) com 48 itens inativos, **ABT0478** `INDISPONIVEL`, 13 referências `ANEXOS` marcadas `LEGADO_NAO_MIGRADO` sem simulação de bytes, e flag `P058` oculta por padrão.
  - Verificação dos formatadores (`nomeExibicao`, `tituloExibicao`, `observacaoParaExibir`, `nomeSemPatrimonio`), fuso horário `America/Sao_Paulo` (`diaCivilBrt`), filtro visual `P057` e resumo WhatsApp CBU.
- `npx tsx scripts/import-legacy.ts --dry-run` (exit 0):
  - Validação de 31 hashes SHA-256 e integridade referencial completa (0 falhas), projetando 3.743 documentos para o Firestore.
- `npx eslint firestore.rules` (exit 0):
  - Regras de segurança do Firestore aprovadas pelo plugin `@firebase/eslint-plugin-security-rules`.
- `npm run lint` (`tsc --noEmit`) e `npm run build` (`vite build`):
  - Compilação TypeScript e empacotamento de produção concluídos sem erros.
- Servidor Express (`http://127.0.0.1:3000/api/health` e `/`):
  - Healthcheck respondeu `{"ok":true,"service":"mapa-carga-2cia-bm"}` e `HTTP 200`.

## Pendências de Homologação em Ambiente Vivo (Dependentes do Console/Ação do Gestor)
- Habilitar provedores **Anônimo** e **E-mail/senha** em Firebase Authentication e executar o botão **Importar Base Oficial Agora** autenticado como `mapacargabombeirosaraguari@gmail.com`.
- Enviar o arquivo PDF **Guia V-Árvore (ITO 06)** pela aba **Admin -> Links & Guia V-Árvore**.
