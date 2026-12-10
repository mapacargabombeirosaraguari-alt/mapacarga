# Arquitetura, migração, segurança e testes
## Stack proposta (reversível)
React + TypeScript + Vite, API HTTP JSON TypeScript, banco relacional SQL, armazenamento privado de imagens/PDF, autenticação institucional. Avaliar Cloudflare Pages/Workers + D1 + R2 ou backend Firebase/Cloud Run + banco/Storage conforme suporte e limites reais, sem presumir gratuidade; PostgreSQL é opção. Preferência relacional para transações e vínculos; verificar atomicidade e limites do D1 se escolhido. Não implementar várias stacks simultaneamente. Adaptadores desacoplados, migrations, Git privado, dev/homologação/prod separados. Sem dependência Apps Script e sem IA em runtime.
## Importação determinística
1. Guardar XLSX original como backup imutável. Arquivos 04–10: ler SOMENTE blocos fenced jsonl; cada primeira linha de aba é objeto metadados, linhas seguintes objetos row/values contendo valor exato de cada célula, null = célula sem valor; strings JSON internas mantidas literalmente. Descodificar com parser, não transcrever manualmente. Abas/partes de VERSOES unificadas por número físico de linha.
2. Camada raw_import privada: source_sha256, sheet, excel_row, values_json, header_json, imported_at; unique (source_sha256,sheet,excel_row), metadados de abas vazias. Importador CLI offline, dry-run, transação/batch, contagens e hash. Preservar ordem, IDs, números, null, todos os campos desconhecidos, snapshots JSON originais e valores de CONFIG. CONFIG de legado não configura runtime nem fornece credencial. Não importar automaticamente em cada inicialização.
3. Normalizar 30 tabelas com PK/ID e FKs verificadas; índice unidade+timestamp/status, item+status, recebimento/alteração, versão por unidade. VERSOES e MC034_VERSOES_VIATURA mantêm JSON bruto, projetar itens por version_id e item_id, índice grupo. Nomes históricos próprios. Não usar nome como chave. Ponteiro versão vigente e snapshots imutáveis, nova versão em transação; preservar row/order_index para desempate. Unidades efetivas = base estática MC034.unidades + overrides MC037_UNIDADES, materializar SAO só na projeção; preservar 8 linhas de origem e 9 unidades efetivas.
4. Conferir SHA-256 por aba e contagens 03, consistência de JSON/IDs, FK recebimento→versão, alteração→recebimento, verificação→alteração/recebimento, anexo→alteração, ocorrência→recebimento, acompanhamento→ocorrência/recebimento, item movimento→lote. Conferir cautelas, lacres, situações, locais e pendências. Se divergência, não reparar silenciosamente.
5. Não existem bytes dos 13 anexos materiais no XLSX: IDs Drive e metadados privados, estado LEGADO_NAO_MIGRADO; depois export autorizado, associação e hash. Guia P060 extraído do código como PDF/PNG reais; asset separado lazy-load. Não inventar arquivos.
6. Homologar, reconciliar amostras com o app original; backup, janela controlada, delta desde Excel se necessário, cutover somente após aceite. A exportação é ponto no tempo; não afirmar que corresponde ao sistema remoto atual sem novo export.
## Segurança e operação
- QR abre tela adequada, sem dado sensível no URL. Acesso institucional preferencial (SSO/identidade individual ou código institucional vinculado, auditado); seleção militar/ala mantida. Legado declaratário não é autenticação. Compatibilidade QR aberto apenas por autorização explícita e avaliação institucional. Admin OTP legado: email fixo, 6 dígitos/10 min, 5 tentativas, cooldown 30s e sessão 6h. Implementar provedor confiável, allowlist por env, desafio por usuário, rate limit por identidade/IP, consumo único, cookie HttpOnly Secure SameSite, CSRF, revogação; nunca no URL/localStorage; preferir MFA.
- Autorizar no backend cada ação: operador recebe/consulta escopo; gestor analisa/cadastra/relata; manutenção retém/importa/exporta. Não basta ocultar tela; API de função pausada bloqueada para operador enquanto flag desligada. Minimizar campos, auditoria privada, sem logs com dados completos. 
- Secrets em ambiente, prepared statements, CSP, validação MIME real/tamanho, sanitização, CSRF/XSS/SQLi, rate limiting, storage privado/URLs assinadas curtas e autorização. Backup cifrado, retenção aprovada; sem analytics/IA em runtime com dados reais.
- Transações + expectedVersion/updatedAt; chave idempotente + payload hash, conflito HTTP 409. Outbox/compensação para uploads; não concluir recebimento quando evidência exigida falhar. Manter rascunho recuperável sem armazenar dado pessoal desnecessário. Nenhuma exclusão de dados por rotina automática.
## Desempenho e UI
Entrada só opções, mapa sob demanda, lazy load fotos/painel/relatórios, índices e agregações, cache por versão com invalidação imediata, ETag, paginação. Cancelar respostas obsoletas ao navegar; evitar clique duplo; spinner, retry, estados vazio/erro. Comprimir fotos e validar backend. Tipografia local/sistema, contraste, toque >=44px, foco visível, layout 320–1440px, texto longo quebra linha, sem esconder ações. Medir em dispositivo real, meta sugerida p95 <=2s para opções/mapa sob rede estável após aquecimento; feedback imediato; não afirmar métricas sem teste.
## Aceitação
| ID | Caso e resultado esperado |
|---|---|
| MIG-01 | Todas 31 abas inclusive vazias: contagens/hash idênticos; repetição sem duplicata. |
| MIG-02 | Todas versões atuais/antigas, inclusive ocultos/inativos: atributos e IDs intactos. |
| MIG-03 | 94 recebimentos materiais, 79 viaturas, 43 alterações e 731 verificações com vínculos e nomes antigos. |
| MIG-04 | SAO sem override; ASF6143 com itens inativos; 9 unidades efetivas sem duplicata. |
| MIG-05 | 13 metadados de fotos preservados; ausência dos bytes clara; guia P060 íntegro. |
| REC-01 | Sem divergência nova e pendências respondidas: envio válido. |
| REC-02 | QUANTIDADE/CONDICAO, foto, IGUAL/MUDOU/RESOLVIDA e geral: persistência correta. |
| REC-03 | Duplicata, pendência faltando, quantidade inválida, versão velha, indisponibilidade: recusa sem escrita parcial. |
| REC-04 | Reenvio e concorrência: sem duplicação; conflito legível. |
| VIA-01 | Checklist por exceção e acompanhar/decidir: não exigir conformidade de tudo; distintas regras mecânicas. |
| ADM-01 | Aprovar/rejeitar, catálogo e grupos, decisão concorrente: versão só quando aplicável, auditoria. |
| ADM-02 | Editar militar/ala/posição/unidade, desativar/ocultar: histórico imutável. |
| OPS-01 | Cautela/devolução, lacre/substituição/remoção: estados e ator, mapa intacto. |
| OPS-02 | Transferência e falha simulada: dois snapshots e vínculos ou rollback total. |
| OPS-03 | Movimento/retorno, conjunto incompleto, situação indisponível: local e histórico corretos; menu/API ocultos por padrão. |
| REL-01 | CBU resumo/extrato, dia Brasília, filtros e copiar/PDF: semântica igual, sem imagens. |
| REL-02 | Período 90 dias inclusivo e marco P057 opcional: sem corte indevido. |
| SEC-01 | Operador tenta admin/arquivo, OTP inválido/expirado, CSRF/SQLi/XSS: bloqueio server-side. |
| SEC-02 | Retenção de fotos: prévia, confirmação, não apagar oficial/pendente. |
| UI-01 | 320/360/390px, tablet/desktop, lenta/offline, troca rápida: sem quebra/erro irrecuperável. |
| OPS-04 | Backup/restauração e rollback: dados preservados, teste em homologação. |
## Entrega
Repo privado com README, .env.example sem secrets, schema/migrations/importador, testes unitários/integrados/e2e, fixtures fictícias, matriz de paridade, changelog. Dados reais fora do repo público. Rodar lint/typecheck/test/build; reportar testes reais e pendências. Nunca encerrar com demo de frontend ou mocks de persistência.
