# DEVELOPMENT_LOG.md - Log de Desenvolvimento

## 2026-12-10
- Importação integral e preservação da referência legada em `/reference/main/` sem alterações no GitHub remoto.
- Definição de arquitetura full-stack em React + Express + Firebase Firestore (Spark) com retenção anual seletiva (>365 dias encerrados) e exportação prévia JSON + SHA-256.
- Criação e deploy das regras `firestore.rules` e blueprint `firebase-blueprint.json`.
- Implementação do importador determinístico (`src/server/legacyImporter.ts`, `scripts/import-legacy.ts`) e endpoints autenticados (`server.ts`, `src/server/firestoreRest.ts`).
- Implementação completa dos serviços (`src/services/publicService.ts`, `src/services/adminService.ts`) e formatadores (`src/lib/formatters.ts`) com paridade P034–P060.
- Construção de todas as telas públicas (`HomeView`, `MateriaisView`, `ViaturaView`, `RelatorioCbuView`, `ServicoP058View`, `LinksView`) e administrativas (`AdminView` e subpainéis `src/components/admin/*`), além de suporte a QR Code via URL query parameters e início P060 sem auto-seleção.
- Execução e aprovação dos testes (`scripts/verify-parity.ts`, `scripts/import-legacy.ts --dry-run`, `eslint firestore.rules`, `tsc --noEmit`, `vite build`, `/api/health`).

## 2026-12-10 (v1.1.0)
- Atualização de schema e regras (`firebase-blueprint.json`, `firestore.rules`) para coleção `viatura_manutencao` (troca de óleo, fluido de arrefecimento e bateria), registro obrigatório de `hodometro` na conferência de viaturas e liberação pública do módulo P058 (`isP058Enabled`).
- Correção do mapeamento de nomes de unidades no Relatório CBU e painéis administrativos para evitar exibição de UUIDs (`UNI-...`), além do filtro "Dia Anterior (00h–23h59 BRT)".
- Implementação de `PdfZoomViewer.tsx` (`pdfjs-dist`) para leitura direta de PDFs no navegador/celular com zoom e ajuste de largura, integrando *Telefones Úteis*, *Permutas - 2ª Cia BM*, *Agenda O.S* e *Banco de horas* em **Links Úteis**.
- Implementação dos alertas preventivos de manutenção no `AdminView`, botões visuais `[✓]`/`[?]` e rolagem `"Ver pendência aberta ↑"` em `MateriaisView` e `ViaturaView`.
- Deploy de `firestore.rules` e validação com `eslint firestore.rules`, `verify-parity.ts`, `compile_applet` e `lint_applet`.

## 2026-12-11 (v1.1.1)
- Correção do formulário de conferência de viaturas (`ViaturaView.tsx`): fallback automático para 'PERMANECE' caso o militar não altere o campo, e declaração de conferência marcada por padrão.
- Resiliência no serviço de envio (`publicService.ts`): auto-preenchimento e reconciliação atômica de confirmações de viaturas e materiais, evitando rejeições por pendências desatualizadas na sessão do operador.
- Adição de `public/_redirects` para compatibilidade total de roteamento SPA com Cloudflare Pages.

## 2026-12-11 (v1.1.2)
- Adicionado helper `sanitizeFirestoreData` em `src/lib/formatters.ts` e fallbacks explícitos em `aprovarAlteracaoMaterialAdmin` / `salvarMaterialCatalogoAdmin` para eliminar campos `undefined` em gravações `WriteBatch`.
- Atualizados `firestore.rules`, `firebase-blueprint.json`, `src/types/domain.ts`, `src/services/publicService.ts`, `MateriaisView.tsx` e `ViaturaView.tsx` para suportar fotos na Seção 1 (*"Permanece igual"* e *"Mudou situação"*), limite seguro de 8 fotos por envio (até 6 por item) e cópia automática do texto anterior ao selecionar *"Mudou situação"*.
- Implementados `carregarChecklistViaturaAdmin`, `salvarObservacaoViaturaAdmin`, edição de `observacaoOficial`/`condicao` pós-aprovação em `AdminCatalogoTab.tsx` e opções extras de aprovação em `AdminPendenciasTab.tsx`.
- Expandido `consultarRelatorioPeriodoAdmin` (`adminService.ts`) e `AdminRelatorioTab.tsx` com cobertura integral de 17 coleções (excluindo acautelamentos).

