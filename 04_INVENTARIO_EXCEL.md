# Inventário da exportação candidata atual

Arquivo: `MAPA_CARGA_PRODUCAO_OFICIAL_P051(1).xlsx`. SHA-256: `39deae5b9584ae92ef33079ece6f23d994b5c590901dd4b91734fe2dbd2d2ac1`.
Contagem de linhas com primeira coluna preenchida, excluindo cabeçalho; não confundir com linhas formatadas. Nenhum valor pessoal ou segredo reproduzido.

| Aba | Registros | Colunas |
|---|---:|---|
| Página1 | 0 |  |
| MC055_LOTES_MOVIMENTACAO | 13 | id, chave, origem, destino, ids_json, militar_id, militar_nome, ala_id, ala_nome, motivo, criado_em, status |
| MC055_ITENS_MOVIMENTACAO | 280 | id, lote_id, item_id, unidade_mapa, origem, destino, nome, grupo_original, quantidade, criado_em |
| MC055_HIST_SITUACOES | 6 | id, chave, unidade, situacao_anterior, situacao_nova, motivo, militar_id, militar_nome, ala_id, ala_nome, criado_em, status |
| MC053_PEND_MOVIMENTACOES | 0 | id, transferencia_id, alteracao_id, item_id, origem, destino, criado_em |
| MC052_ACAUTELAMENTOS | 6 | id, chave, unidade, item_id, descricao, militar_id, militar_nome, ala_id, ala_nome, criado_em, status, devolvido_em, devolvido_por |
| MC052_SITUACOES_UNIDADES | 3 | unidade, situacao, motivo, atualizado_em |
| MC053_LACRES | 4 | id, unidade, conjunto_id, numero, militar_id, militar_nome, criado_em, status, substituido_em |
| MC053_TRANSFERENCIAS | 0 | id, chave, origem, destino, origem_antes, destino_antes, origem_depois, destino_depois, status, itens_json, criado_em, concluido_em |
| MC053_LINKS | 0 | id, titulo, descricao, categoria, drive_file_id, ativo, criado_em, atualizado_em |
| MC048_GERAIS | 3 | id, unidade, modalidade, recebimento_id, criado_em, militar_id, militar_nome, ala_id, ala_nome, texto_atual, status, atualizado_em, fechado_em, decisao, versao_aprovada |
| MC048_GERAIS_HISTORICO | 6 | id, ocorrencia_id, recebimento_id, acao, texto_anterior, texto_novo, militar_id, militar_nome, ala_id, ala_nome, criado_em |
| MC037_UNIDADES | 8 | id, nome, categoria, materiais, viatura, ativo, criado_em, atualizado_em |
| MC037_FOTOS_OFICIAIS | 0 | id, unidade, item_id, drive_file_id, nome, criado_em, origem_anexo_id |
| MC037_LIMPEZA | 0 | id, tipo, anexo_id, drive_file_id, momento, status, observacao |
| CONFIG | 18 | chave, valor |
| MILITARES | 39 | id, nome, ativo |
| ALAS | 4 | id, nome, ativo |
| VERSOES | 31 | id, unidade, numero, criado_em, autor, alteracao_id, snapshot_json |
| RECEBIMENTOS | 94 | id, chave_envio, unidade, versao_id, militar_id, militar_nome, ala_id, ala_nome, criado_em, status |
| ALTERACOES | 43 | id, recebimento_id, unidade, item_id, tipo, quantidade_encontrada, descricao_original, origem_ala, criado_em, status, descricao_aprovada, analisado_em, versao_aprovada |
| VERIFICACOES | 731 | id, recebimento_id, alteracao_id, resultado, quantidade_encontrada, observacao, criado_em |
| ANEXOS | 13 | id, alteracao_id, drive_file_id, nome, criado_em |
| AUDITORIA | 269 | id, evento, entidade, entidade_id, responsavel, momento, detalhes |
| MC040_ORDEM_MILITARES | 39 | militar_id, posicao, atualizado_em |
| MC034_RECEBIMENTOS_VIATURA | 79 | id, chave_envio, unidade, militar_id, militar_nome, ala_id, ala_nome, criado_em, status |
| MC034_RESPOSTAS_VIATURA | 22 | id, recebimento_id, unidade, item_id, resultado, observacao, criado_em |
| MC034_OCORRENCIAS_VIATURA | 22 | id, recebimento_id, unidade, item_id, descricao_original, criado_em, status, fechado_em, fechado_por, justificativa_fechamento |
| MC034_ACOMPANHAMENTOS_VIATURA | 148 | id, recebimento_id, ocorrencia_id, resultado, observacao, criado_em |
| MC034_ANEXOS_VIATURA | 0 | id, ocorrencia_id, drive_file_id, criado_em |
| MC034_VERSOES_VIATURA | 7 | id, unidade, numero, criado_em, autor, ocorrencia_id, snapshot_json |
