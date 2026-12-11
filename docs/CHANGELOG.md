# CHANGELOG.md - Registro de Alterações

## [1.1.2] - 2026-12-11
### Corrigido e Adicionado
- **Correção crítica no Admin (WriteBatch `undefined`)**: corrigido erro `Unsupported field value: undefined (found in field detalhes.antes.condicao)` ao aprovar e publicar alterações de materiais no painel administrativo, aplicando valores padrão seguros e sanitização recursiva (`sanitizeFirestoreData`) nas gravações do Firestore.
- **Fotos na Seção 1 (Pendências Anteriores)**: em **Recebimento de Materiais** e **Conferência de Viaturas**, agora é possível anexar fotos nas opções *"Permanece igual"* e *"Mudou situação"*, integradas às evidências das pendências e ao relatório.
- **Cópia automática em *"Mudou situação"***: ao selecionar *"Mudou situação"* em Materiais ou Viaturas, o texto anterior da pendência é copiado automaticamente para um campo multilinha (`textarea`) para agilizar acréscimos em nova linha.
- **Edição de Observações Oficiais Pós-Aprovação e Gerenciamento Avançado**:
  - Na aba **Pendências**, adicionado seletor para mover compartimento, limpar observação oficial (problema solucionado), desativar item no mapa e campos multilinha.
  - Na aba **Catálogo, Viaturas & Obs.**, agora é possível editar ou limpar observações oficiais e condição de materiais já aprovados, bem como gerenciar observações oficiais do checklist de cada viatura.
- **Relatório Administrativo por Período (90 dias)**: ampliado para consultar e imprimir todas as movimentações do sistema no período (recebimentos com hodômetro, alterações/gerais, conferências de pendências com fotos, movimentações temporárias com itens, mudanças de situação, lacres, transferências definitivas e auditoria/manutenção), mantendo acautelamentos excluídos conforme regra operacional.

## [1.1.1] - 2026-12-11
### Corrigido e Aprimorado
- **Conferência de Viaturas**: corrigido o envio de viaturas para aceitar automaticamente as pendências ativas com valor padrão *"Permanece igual"* sem exigir cliques manuais em cada item, e declaração de conferência já marcada por padrão.
- **Resiliência do Envio em Nuvem**: tanto em Materiais quanto em Viaturas, o backend agora realiza fallback transparente de confirmação para todas as pendências abertas, eliminando qualquer rejeição por divergência de lista ou estado não inicializado.
- **Suporte Cloudflare Pages**: adicionado arquivo `_redirects` para compatibilidade total com SPAs.

## [1.1.0] - 2026-12-10
### Adicionado e Melhorado
- Botões padronizados **"Ver pendência aberta ↑"** nas telas de Materiais e Viaturas com rolagem automática e destaque na Seção 1 (com barra vertical lateral âmbar), além dos botões opcionais visuais `[✓]` e `[?]` (verde/vermelho em negrito) e seletor de ala provável no modal de alteração de materiais.
- **Relatório CBU**: exibição correta do nome da unidade (eliminando IDs brutos como `UNI-...`) e seletor **"Hoje" vs "Dia Anterior"** (00h00–23h59 BRT) para geração pós-meia-noite.
- **Hodômetro Obrigatório & Manutenção Preventiva**: campo obrigatório de hodômetro na Conferência de Viaturas com referência do último km registrado; painel administrativo para controle de troca de óleo, fluido de arrefecimento e bateria com alertas visuais automáticos (`VENCIDO` / `PROXIMO`) ao entrar no Admin.
- **Movimentações Temporárias & Situação de Viaturas**: reabilitado no menu público com indisponibilidade/liberação rápida de viaturas, devolução em 1 clique e separação visual entre carga própria e materiais recebidos temporariamente.
- **Links Úteis & Visualizador PDF com Zoom**: unificação para **"Links Úteis"**, inclusão de *Telefones Úteis (PDF)*, *Permutas - 2ª Cia BM*, *Agenda O.S* e *Banco de horas*, além do componente `PdfZoomViewer` com zoom e "Ajustar à tela" sem necessidade de download.
- Ajustes visuais mobile-first na barra inferior de navegação e simplificação de textos no Admin.

## [1.0.0] - 2026-12-10
### Adicionado
- Reconstrução full-stack completa do Mapa Carga — 2ª Cia BM Araguari (paridade P034–P060).
- Persistência em Firebase Firestore com regras de acesso por papel (`firestore.rules`) e verificação RS256 no servidor (`server.ts`).
- Importador determinístico dos 1.888 registros (31 planilhas) com preservação integral do estado oficial do Excel, unidade derivada SAO, ASF6143 (`ASL 6143`) e referências legadas de Drive (`LEGADO_NAO_MIGRADO`).
- Telas públicas responsivas mobile-first: Início P060, Recebimento de Materiais (exceção, pendências, conjuntos, acautelamentos, lacres, gerais), Conferência de Viaturas, Relatório CBU com resumo WhatsApp, Links Úteis / Guia V-Árvore e módulo P058 protegido por flag.
- Painel Administrativo completo: login Google + e-mail/senha com criação e verificação, análise de pendências, catálogo e fotos oficiais, transferências definitivas, efetivo/antiguidade, relatório 90 dias, upload de PDFs, backup JSON e limpeza anual seletiva >365 dias.
