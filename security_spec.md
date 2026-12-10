# Especificação de Segurança Firestore — Mapa Carga 2ª Cia BM Araguari

## 1. Invariantes de Dados
1. Nenhum documento pode ser lido ou gravado sem autenticação (`request.auth != null`, incluindo sessão anônima silenciosa para militares em serviço).
2. Apenas administradores listados em `admin_directory` ou o gestor raiz (`mapacargabombeirosaraguari@gmail.com`) com `email_verified == true` podem escrever em `config`, `unidades`, `militares`, `alas`, `versoes`, `versoes_viatura`, `transferencias`, `fotos_oficiais`, `limpeza`, `links`, `raw_import`, `admin_directory`, `migration_status` ou `public_meta`.
3. Operadores em campo nunca podem excluir registros (`allow delete: if false` exceto limpeza administrativa autorizada) nem alterar versões publicadas de mapas.
4. Movimentações temporárias (`movimentacoes_lotes`, `movimentacoes_itens`, `hist_situacoes`, `situacoes_unidades`) só aceitam gravações operacionais quando `public_meta/options.p058Enabled == true` (ou por `isAdmin()`).
5. Todos os IDs seguem `^[a-zA-Z0-9_\-]+$` com tamanho máximo de 128 caracteres e todos os textos têm limites explícitos de tamanho.

## 2. Payloads "Dirty Dozen" (Testes Negativos Obrigatórios)
1. **Leitura anônima não autenticada (`auth == null`)** em `/unidades/ABT0478` -> `PERMISSION_DENIED`.
2. **Escalação de privilégio em `admin_directory`** por operador não-admin tentando inserir seu e-mail -> `PERMISSION_DENIED`.
3. **Spoofing de e-mail não verificado** (`email == 'mapacargabombeirosaraguari@gmail.com'`, `email_verified: false`) tentando aprovar alteração -> `PERMISSION_DENIED`.
4. **Shadow Update em `alteracoes`** enviando campo extra `isVerified: true` -> `PERMISSION_DENIED`.
5. **Injeção de ID gigante (>128 chars)** em `/recebimentos/{id}` -> `PERMISSION_DENIED`.
6. **Gravação em `versoes`** por usuário não-admin -> `PERMISSION_DENIED`.
7. **Exclusão de `auditoria`** por qualquer usuário -> `PERMISSION_DENIED`.
8. **Bypass de P058** tentando criar `movimentacoes_lotes` quando `p058Enabled == false` -> `PERMISSION_DENIED`.
9. **Salto de estado inválido** em `acautelamentos` tentando reativar `DEVOLVIDO -> ATIVO` sem ser admin -> `PERMISSION_DENIED`.
10. **Payload de texto acima do limite (>800 chars)** em `alteracoes.descricao_original` -> `PERMISSION_DENIED`.
11. **Escrita de campos imutáveis** tentando alterar `recebimento_id` ou `criado_em` em `alteracoes` -> `PERMISSION_DENIED`.
12. **Acesso a `raw_import`** por usuário não-admin -> `PERMISSION_DENIED`.
