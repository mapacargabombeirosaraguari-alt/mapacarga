# Especificação funcional — P060
Sintetiza os requisitos; o código completo anexado é fonte das validações, nomes, condições, parâmetros e renderização exatos. Preserve identidade Mapa Carga — 2ª Cia BM Araguari, cores verde escuro/fundo claro, cartões e terminologia; não precisa replicar pixel a pixel.

## Telas obrigatórias
| Tela | Comportamento |
|---|---|
| Início | Início, Receber materiais, Receber viatura, CBU, Links úteis e Administração; nenhuma unidade pré-carregada. |
| Receber materiais | Unidade, último recebimento, militar/ala, pendências, itens por compartimento, pesquisa, conjuntos/filhos, alterações da sessão, gerais, declaração. |
| Receber viatura | Unidade veicular, último recebimento, militar/ala, ocorrências anteriores, checklist essencial por exceção, gerais, declaração. |
| Movimentações/situação | P058/P060 oculta do menu, preservar funcionalidade (origem/destino, lote, justificativa, localização, disponibilidade e devolução). |
| CBU | Resumo situação atual e extrato detalhado do dia, filtros operacionais/administrativas/SAO e não veiculares, copiar texto, fallback manual, imprimir/PDF. |
| Links úteis | Busca título/descrição/categoria, atalhos externos, guia V-Árvore, PDFs publicados ativos. |
| Administração | Login, análise materiais/gerais/viaturas, catálogo, unidades, militares/alas/antiguidade, consulta período, documentos, transferência definitiva, fotos/limpeza. Não depende da ABT disponível. |

## Recebimento de materiais
- Selecionar unidade ativa/disponível e versão corrente. Agrupar itens ativos por compartimento, exibir quantidade, condição, nome/atributos, observação oficial. Pesquisa por nome/compartimento sem acento/case. Conjunto físico pai/filhos com IDs próprios; componente textual sem ID é marcação local, nunca nova ocorrência fictícia. Preservar tipoControle CONSUMO e apresentação P050/P058/P059. Lacres, cautelas e deslocamentos são estados separados.
- Militar e ala ativos; antiguidade posição 1 é maior; unidades na ordem administrativa. Timestamp do servidor UTC, exibir Brasília.
- Conferência por exceção: não exigir marcar todos os conformes. Cada pendência existente exige IGUAL, MUDOU ou RESOLVIDA; MUDOU/RESOLVIDA observação obrigatória; MUDOU de QUANTIDADE exige inteiro 0–99999. Exibir última descrição e quantidade modificada sem sobrescrever originais. RESOLVIDA encerra pendência com auditoria sem editar mapa.
- Novas divergências QUANTIDADE ou CONDICAO só para item ativo sem pendência aberta; descrição até 800, origem se aplicável, até 15 alterações e 6 fotos por envio (6/alteração, até 2,3 MB por foto). Revisar/remover rascunhos e confirmar declaração (implementar no servidor também).
- Envio com chave única de 12–80 caracteres, identificação e versão; revalidar disponibilidade, versões, pendências completas, sem duplicatas. Idempotência por chave+hash do payload; repetição idêntica devolve recibo. Transação para recebimento, alterações, verificações, gerais, auditoria. Nenhuma escrita parcial.
- Admin aprovar QUANTIDADE cria snapshot novo com quantidade decidida; CONDICAO exige descrição e marca COM_ALTERACAO. Observação oficial persistente. Rejeição com justificativa não muda mapa. Decisão exige pendência vigente e última verificação/versão inalterada. Preserve vínculo e versões anteriores.
## Recebimento de viatura
Checklist mecânico separado: COMBUSTIVEL, FLUIDOS, PNEUS, FREIOS, PAINEL, LUZES, SIRENE_RADIO, GERAL, TRIANGULO_MACACO_ADAPTADOR, AGUA e BOMBA quando aplicáveis. Usar MC034_VERSOES_VIATURA; registrar só ALTERACAO, desconsiderar não aplicáveis. Pendências exigem acompanhamento PERMANECE, MUDOU ou resolução segundo código mc034Enviar_. Conservar observações oficiais, fotos, autoria e histórico. Admin aprovação/publicação de observação na versão mecânica nem sempre fecha ocorrência; fechamento/rejeição conforme mc034Aprovar_/mc034Rejeitar_. Replicar distinção entre publicação, análise e resolução física.
## Gerais (P048)
Separadas por unidade/modalidade MATERIAIS/VIATURA, independentes de item, persistem entre recebimentos. Criar/confirmar/mudar/resolver; história de texto anterior/novo e ator, decisão administrativa conforme código. 
## Cadastros e catálogo
- Unidades OPERACIONAL, ADMINISTRATIVA, NAO_VEICULAR, SAO reservada; flags materiais/viatura/ativo/oculto, situação separada. Não alterar natureza veicular existente. Unidade nova inicia mapa vazio versionado e checklist se veicular. Reordenar sem mudar IDs.
- Militares/alas: criar/editar/desativar/reativar/ocultar (sem delete), evitar duplicados normalizados, concorrência via assinatura; nomes históricos imutáveis. Ordenar por antiguidade.
- Materiais: criar/editar, ativar/desativar/ocultar, grupos (criar/renomear/remover apenas se dependências permitem), quantidade, marca/modelo/tamanho, patrimônio, condição, revisão, tipoControle, observação, composição e foto oficial. Toda mudança publica snapshot novo. Não ocultar com pendências/transferências impeditivas conforme código. Não alterar quantidade de consumo silenciosamente. Conjuntos sem ciclos, pai existente, vínculos no mesmo mapa. Não executar migrações de componentes já aplicadas.
- Fotos: evidência e foto oficial são separadas; oficial é cópia independente ligada ao snapshot. Acesso por ID opaco e escopo. Limpeza administrativa somente evidência encerrada elegível (180 dias legado), prévia, confirmação e auditoria; nunca oficiais, pendentes ou por padrão; backup e política institucional. Não incluir bytes nos relatórios.
## Complementos
- Acautelamento visual REGISTRAR/DEVOLVER, 1–12 itens ativos distintos, descrição até 500, militar/ala, um ativo por item, data/ator da devolução. Não gera ocorrência nem aparece no relatório operacional/histórico; auditado tecnicamente.
- Lacres P053: registrar/substituir/remover por conjunto/unidade, número, ator, data, um ativo por conjunto, manter SUBSTITUIDO/REMOVIDO.
- Transferência definitiva admin: seleção de itens elegíveis, origem/destino e grupo destino, prévia de versões/pendências; confirmação transacional gera snapshots dos dois mapas sem mudar IDs e vincula pendências à localização oficial atual sem reescrever unidade original. Manter log/diagnóstico.
- Deslocamento temporário P055: lote e linhas, origem/destino distintos, motivo até 300, militar/ala, 1–80 itens distintos, validar localização/conjunto completo/impedimentos, última movimentação CONCLUIDA determina local atual, mapa oficial inalterado. Devolver em grupos para origem. Situação OPERACAO/INDISPONIVEL com motivo e histórico; bloqueia recepção indisponível, leitura conforme rota. Oculto por padrão por P058; não apagar histórico.
## Relatórios
- CBU dia civil America/Sao_Paulo, resumo e extrato completo; filtros, recebedores históricos, pendências/alterações/observações oficiais, disponibilidade, deslocamentos, dias sem material conforme P047/P055. Sem fotos ou auditoria interna. Copiar texto e impressão limpa; sem recebimento claramente indicado.
- Relatório admin: datas início/fim inclusivas, máximo 90 dias por consulta, unidade/modalidade, recebimentos, alterações, decisões, gerais, movimentos/situação conforme Relatorio.txt. Paginação explícita sem truncamento. PDF.
- P057 novo início visual autorizado: baseline de pendências, filtro depois do marco, consulta histórica técnica restrita permanece íntegra; sem marco não filtrar.
## Biblioteca e atalhos
PDFs publicados com título/descrição/categoria/ativo, validar MIME/tamanho, acesso autorizado. Atalhos do Index P060: Telefones úteis; Permutas 2ª Cia; Agenda O.S.; Banco de horas; V-Árvore (guia PDF e preview extraídos). Manter destinos e permissões próprias, não inventar links.
## Referências
Core: api, envio/pendências/painel/aprovar/rejeitar/OTP/auditoria; Index: todas as telas e estados; VeículosP034: checklist, envio, relatório e decisões; Materiais: seeds históricos (não executar); Catalogo: CRUD/grupos/componentes; Gestao: unidade/fotos/retention; Cadastro/Pessoas/Antiguidade/Ordem: efetivo/alas/placas/reordenação; Melhorias: gerais/conjuntos; Operacao: situação/cautela; Modulos: lacres/transferência/biblioteca; Operacoes: deslocamento; Relatorio/NovoInicio: consultas e marco visual.
