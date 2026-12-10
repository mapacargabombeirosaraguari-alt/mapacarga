# Mapa Carga — 2ª Cia BM Araguari

Sistema operacional web mobile-first para conferência de carga de materiais, checklist de viaturas, controle de acautelamentos, lacres de conjuntos, relatório diário CBU, movimentações e gestão administrativa da **2ª Companhia de Bombeiros Militar de Araguari/MG**.

## Arquitetura Implementada
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons (`src/App.tsx`, `src/components/*`).
- **Backend Proxy**: Express (`server.ts`) com verificação RS256 de Firebase ID Tokens (`src/server/firestoreRest.ts`) para importação oficial determinística e exportação completa de backup JSON com SHA-256.
- **Persistência**: Firebase Firestore (`firebase-applet-config.json` e regras em `firestore.rules`) com camada `raw_import` imutável + coleções operacionais normalizadas e retenção anual seletiva (>365 dias encerrados) para operação sustentável na cota gratuita Spark.
- **Referência Legada**: Pasta `/reference/main/` preservada integralmente fora do bundle público do frontend.

## Primeiros Passos Após Implantação
1. No **Console do Firebase -> Authentication -> Sign-in method**, mantenha habilitados os provedores **Anônimo** (acesso livre para militares em serviço), **Google** e **E-mail/senha** (acesso administrativo).
2. Acesse a aba **Admin** com `mapacargabombeirosaraguari@gmail.com` e clique em **Importar Base Oficial Agora** para gravar os **1.888 registros (31 tabelas)** no Firestore.
3. Na aba **Admin -> Links & Guia V-Árvore**, faça o upload do PDF **Guia V-Árvore (ITO 06)** (até 680 KB).

## Comandos Locais
- `npx tsx scripts/verify-parity.ts` — Verifica paridade do importador determinístico, SAO, ASF6143, formatadores e dia civil BRT.
- `npx tsx scripts/import-legacy.ts --dry-run` — Valida integridade referencial e hashes SHA-256 das 31 planilhas legadas.
- `npx eslint firestore.rules` — Valida regras de segurança do Firestore.
- `npm run lint` / `npm run build` — Checagem estática e build de produção.
