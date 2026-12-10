# ARCHITECTURE.md - Arquitetura do Sistema

## Visão Geral
O sistema adota uma arquitetura full-stack moderna (React SPA + Express Backend API + Banco de Dados Relacional/Persistente).

## Camadas
1. **Frontend**: React 19 com TypeScript e Tailwind CSS, organizados em módulos operacionais (Unidades, Carga, Viaturas, Efetivo, Relatórios, Auditoria, Administração).
2. **Backend (API / Servidor)**: Express em TypeScript, responsável pela autenticação, autorização (RBAC), validação de regras de negócio, transações e acesso ao banco de dados.
3. **Persistência**: Camada de dados normalizada com suporte a transações ACID e logs de auditoria imutáveis.
