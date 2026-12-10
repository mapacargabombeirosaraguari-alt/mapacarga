# Diagnóstico e manifesto de migração
Arquivo: MAPA_CARGA_PRODUCAO_OFICIAL_P051(1).xlsx
SHA-256 XLSX: 39deae5b9584ae92ef33079ece6f23d994b5c590901dd4b91734fe2dbd2d2ac1
31 abas (30 com cabeçalho, uma vazia). Nenhuma fórmula. Exportação validada por round-trip de todos os valores e números físicos das linhas. Estilos/linhas vazias de formatação não são dados; não incluídos no JSONL. Metadados físicos de cada aba preservados.
## Contagem e hash canônico por aba
Regra: SHA-256 de UTF-8 das linhas JSON (objetos row/values), compactas (ensure_ascii=False, separators=(virgula,dois-pontos)), unidas por LF sem LF final, ordem física. Cabeçalho conta no hash, não na coluna registros.
| Aba | Registros | Linhas não vazias incluindo cabeçalho | SHA-256 |
|---|---:|---:|---|
| Página1 | 0 | 0 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |
| MC055_LOTES_MOVIMENTACAO | 13 | 14 | 394c4457f1ecb6771de257538d9c78ff96a8c216f8ecadf908ba388199d7fcdb |
| MC055_ITENS_MOVIMENTACAO | 280 | 281 | dc828ee32194269688d8a488a2ed36fee8d81d4e29ab1a9d06db1a0f34aea9ef |
| MC055_HIST_SITUACOES | 6 | 7 | a5ad513a29a3025d1a99b003160cd47e31cd84b82d514c573c96bb2297f1774c |
| MC053_PEND_MOVIMENTACOES | 0 | 1 | 48a29a6ad7a7977a73f73f86cc0aa79d3970b8608020d4e82dcb9f5997b1ae94 |
| MC052_ACAUTELAMENTOS | 6 | 7 | c2012c11b2e4d3444983162f2b68f1316f5e272829b8596c16821ef974e4452c |
| MC052_SITUACOES_UNIDADES | 3 | 4 | 1b94bec3a7fb20d9e3e01bde603a51e6dacb990ea58d2af31b0129a4872e5c8e |
| MC053_LACRES | 4 | 5 | 296559a7f29d84a173d40adccffe6ddae9ce19df9dd921fe9b3e7a9fd5b0def2 |
| MC053_TRANSFERENCIAS | 0 | 1 | c2e0da574094dd7da4a72452fbf74eba44549c1c352946143c259f85157a54b0 |
| MC053_LINKS | 0 | 1 | 7d5eff76c0cc8d4d5b8192aa1cff50e5613d04613370e5b8e608eef757582724 |
| MC048_GERAIS | 3 | 4 | 18d5487e44ee58250adff2e3cb8b4635c01d9009344b6d90d4c81a0bd6f13727 |
| MC048_GERAIS_HISTORICO | 6 | 7 | 9adbc6d85f3f05ddadbffea2763943d34471bad35abb000ab07bce137ab87d1b |
| MC037_UNIDADES | 8 | 9 | afe5a299a552b80af15e0a053ee41e514c27f799bf255eebeab78ebdd9ccc123 |
| MC037_FOTOS_OFICIAIS | 0 | 1 | b765dc74acf41f52d1f1e594599275b0fa000b363f962555ad7f690b8d0fbf46 |
| MC037_LIMPEZA | 0 | 1 | c1daf792c0a9df55fd0ba37d3f1605cd4b068532d305bea6b69ca69d1c5ab5b6 |
| CONFIG | 18 | 19 | 0dc12a00f6c83eb51386230a234cf814d0913e7f553e39fd5efad73abed4862c |
| MILITARES | 39 | 40 | fad8412167179dd71cf1d095755abf5c7561f645013d577940b255f7f0092883 |
| ALAS | 4 | 5 | 38b3354dba38002e84bb1f8c2ae03c0f43f28646309e36f7662bb0cd17a7accb |
| VERSOES | 31 | 32 | a186c37cd656770317f71c084e33de28d83d5a479d6c277ce0fdb618478ee868 |
| RECEBIMENTOS | 94 | 95 | b21b8e4772bd04e3a08e42bbbf9bf200498104fc00e9949c8add26f9acbcb3ae |
| ALTERACOES | 43 | 44 | e8896f1e82e6ecf5ad7d859329c50b6ad25874df670d40aaedf936a7e5961a69 |
| VERIFICACOES | 731 | 732 | 4395efc1dc1b573bd0530902e52a9f0b6ff9a1ed9f14d6281283f8aa24eb83d9 |
| ANEXOS | 13 | 14 | 94d4ccd7223941e244e700adf80ef9f0237356cbee928bfd8668be0ea547ec40 |
| AUDITORIA | 269 | 270 | ff4dcdadf2827b567f7144fd89e88ed9eedfa6b112e94d577985ff56212bfe9d |
| MC040_ORDEM_MILITARES | 39 | 40 | 40bc0d7315d66f703291a029a4c9c431fc70b67dc930b2dc8ad1323611749ef8 |
| MC034_RECEBIMENTOS_VIATURA | 79 | 80 | 52f92f34dba75521a0e869dc11ebf8c8bd5f7eedaa89afc21b58f941317cc212 |
| MC034_RESPOSTAS_VIATURA | 22 | 23 | 62cc3efdf1433b42261c2c0791aa0d6640bcd3f39c0a61415e62a58676214631 |
| MC034_OCORRENCIAS_VIATURA | 22 | 23 | 8bba9218d26912c9e5771ff6a5334cd8b15197a9197e79ef8236529ca17f2c68 |
| MC034_ACOMPANHAMENTOS_VIATURA | 148 | 149 | d4f5e8d48eab6f9d6552030d40fab69cdf6895b21a2590839cc509abff811f3a |
| MC034_ANEXOS_VIATURA | 0 | 1 | 62880ad8ef6adb6c0b06d7053e6736c530e6f789deb14cb19548e54fdb24d608 |
| MC034_VERSOES_VIATURA | 7 | 8 | f39b6b3ea51b059b77c7c79a973b2763341921d7dad346169f1456a192f7cc38 |

**Total: 1888 registros de dados (exclui cabeçalhos), 1918 linhas não vazias, 12787 células preenchidas.**
## Versões atuais dos materiais
| Unidade | Última versão | Itens no snapshot | Ativos | Inativos |
|---|---:|---:|---:|---:|
| ABT0478 | 13 | 53 | 51 | 2 |
| ABTS0216 | 3 | 122 | 121 | 1 |
| ASL4676 | 2 | 67 | 67 | 0 |
| ASF6143 | 5 | 48 | 0 | 48 |
| UR3579 | 2 | 48 | 48 | 0 |
| SAO | 3 | 130 | 130 | 0 |
| UNI-F5492DC51BC84BDEAC0B | 1 | 0 | 0 | 0 |
| UNI-1BA4DDAA6FBF4547AF25 | 1 | 0 | 0 | 0 |
| UNI-A18F5E4902B74A84884D | 1 | 0 | 0 | 0 |

31 versões de materiais e 7 versões de viaturas; unidade efetiva SAO vem da base estática MC034.unidades, apesar de apenas 8 linhas de overrides MC037_UNIDADES. Não perder SAO. Os 3 mapas vazios permanecem vazios. Não usar MC035_SEMENTES como estado atual. ASF6143 é ASL 6143 e 48 materiais estão inativos.
## Estados observados
| Tabela | Campo | Contagem |
|---|---|---|
| MC055_LOTES_MOVIMENTACAO | status | CONCLUIDA: 13 |
| MC055_HIST_SITUACOES | status | CONCLUIDA: 6 |
| MC052_ACAUTELAMENTOS | status | DEVOLVIDO: 5; ATIVO: 1 |
| MC052_SITUACOES_UNIDADES | situacao | INDISPONIVEL: 1; OPERACAO: 2 |
| MC053_LACRES | status | SUBSTITUIDO: 1; REMOVIDO: 1; ATIVO: 2 |
| MC048_GERAIS | status | RESOLVIDA: 3 |
| MC048_GERAIS | modalidade | MATERIAIS: 2; VIATURA: 1 |
| MC037_UNIDADES | ativo | SIM: 8 |
| MILITARES | ativo | SIM: 39 |
| ALAS | ativo | SIM: 4 |
| RECEBIMENTOS | status | ENVIADO: 94 |
| ALTERACOES | status | PENDENTE: 33; RESOLVIDA: 10 |
| ALTERACOES | tipo | CONDICAO: 17; QUANTIDADE: 26 |
| VERIFICACOES | resultado | IGUAL: 709; MUDOU: 12; RESOLVIDA: 10 |
| MC034_RECEBIMENTOS_VIATURA | status | ENVIADO: 79 |
| MC034_RESPOSTAS_VIATURA | resultado | ALTERACAO: 22 |
| MC034_OCORRENCIAS_VIATURA | status | ABERTA: 22 |
| MC034_ACOMPANHAMENTOS_VIATURA | resultado | PERMANECE: 145; MUDOU: 3 |

## Verificação referencial
| Origem | FK | Destino | Sem correspondência |
|---|---|---|---:|
| ALTERACOES | recebimento_id | RECEBIMENTOS | 0 |
| RECEBIMENTOS | versao_id | VERSOES | 0 |
| VERIFICACOES | alteracao_id | ALTERACOES | 0 |
| VERIFICACOES | recebimento_id | RECEBIMENTOS | 0 |
| ANEXOS | alteracao_id | ALTERACOES | 0 |
| MC034_OCORRENCIAS_VIATURA | recebimento_id | MC034_RECEBIMENTOS_VIATURA | 0 |
| MC034_ACOMPANHAMENTOS_VIATURA | recebimento_id | MC034_RECEBIMENTOS_VIATURA | 0 |
| MC034_ACOMPANHAMENTOS_VIATURA | ocorrencia_id | MC034_OCORRENCIAS_VIATURA | 0 |
| MC055_ITENS_MOVIMENTACAO | lote_id | MC055_LOTES_MOVIMENTACAO | 0 |

## Diferenças e lacunas reais
- Arquivo P051 no nome; auditoria contém P052_CADASTROS, P055_OCULTACAO_MATERIAIS_ASL6143, P056_ORDEM_UNIDADES e P059_COMPONENTES_INDIVIDUALIZADOS. Portanto P059 já deixou efeitos nesta base; código mostra interface P060. Não usar nome do arquivo para inferir versão.
- CONFIG não contém P057_INICIO_HISTORICO_ISO; aba MC057_PENDENCIAS_INICIAIS ausente. Marco visual NÃO aplicado na cópia fornecida; preservar todos os registros.
- ABT0478 está INDISPONIVEL com motivo gravado de teste; não corrigir automaticamente. Há 13 lotes temporários CONCLUIDA, 280 linhas de itens, 6 mudanças de situação, 1 cautela ativa, 2 lacres ativos. Importar tudo, inclusive testes.
- 33 alterações de materiais PENDENTE e 22 ocorrências mecânicas ABERTA (estado bruto). Contagem na tela depende de disponibilidade, unidade corrente e regras do código. Três gerais RESOLVIDA.
- 13 registros ANEXOS com referências Drive; bytes não anexados, fotos oficiais/links e anexos mecânicos têm apenas cabeçalho. Não é possível recuperar essas fotos somente pelo XLSX.
- O arquivo contém dados pessoais e operacionais; mantenha privado. Não autoriza divulgação nem envio externo automático.
- Código fonte contém links externos e email administrador, sem credenciais de infraestrutura. Configurar runtime por variável de ambiente. Script Properties, diretórios Drive, implantação e permissões reais não vieram no XLSX.
- Não testamos aplicação remota, nem executamos migração de produção. Apenas extração de valores e verificação do pacote local.
## Assets P060 extraídos byte a byte
- V-Arvore_ITO06.pdf: 164337 bytes, SHA-256 80a158074968311c7420d9e87e24925e4711423bc68e509327a939f119a03ef7
- V-Arvore_ITO06.png: 176433 bytes, SHA-256 78092c576fc4a0c28424ba00470d508458032b5332c07314e048ed47e7a4bf61

## Fontes originais (.txt) e hashes
- Antiguidade.txt: 4137 bytes, SHA-256 60a0f9d5573036551e4b7cf2001b13d04c52b614331db21eb01354d6070ea1ed
- Cadastro.txt: 11121 bytes, SHA-256 8a6540f2ab841651826b8a77efe72eabdc229085e3115c1b21fe54ff1f8483ef
- Catalogo.txt: 27120 bytes, SHA-256 f5da3df4532d218ee024b8cd593125833953c68f9ae7feb13780ddaa67f0b0d3
- Core(1).txt: 485006 bytes, SHA-256 0c937c678aec76fa70cf104dca0405c87dd2fd363a122f91efe039fb6bf11c9d
- Gestao.txt: 16792 bytes, SHA-256 f3e114a38be59595113a251a8aa47f0b01cecf184200d8123ffa0fab9b08cd44
- Index(1).txt: 187972 bytes, SHA-256 0b895e52f12426cc10802746e6f01844f732b079b5aba6cf53eeafe407f863a8
- Materiais.txt: 70509 bytes, SHA-256 6065c169de63f5ca4518c28f78146e8165d40e2e5ea4fab53a31415b5269e50d
- Melhorias.txt: 20639 bytes, SHA-256 815aced247d15c4b08cc8de53fcf899014009b41adc1c191991a19b4426248cd
- Modulos.txt: 20273 bytes, SHA-256 fadd1225ce9121a3fabb9ab0c5b0b7102b34e1845822f6b3cd818471d4aec50d
- NovoInicio.txt: 8944 bytes, SHA-256 9811ce4ebb61d1ae7fdc00997bfdf1915d3c3569ff942bd1efa76e89706b520e
- Operacao.txt: 9514 bytes, SHA-256 d2c9a76fda1d46d95038f1e856e133cb944d0b6c0a3f8b6c9123f96892052d9b
- Operacoes(1).txt: 19059 bytes, SHA-256 af2eb380f9db7f53e7a53443b9dbfa4bd93b090fc0ba3324754981575df745d1
- Ordem.txt: 2329 bytes, SHA-256 ceb1c6fd0e788c4bf116b6cd20654ec69669c504f60900b0e43599fd6526a737
- Pessoas.txt: 3992 bytes, SHA-256 515ecc5f836b6e65967fa32784f9b10831e31e34a6d5c4947f2c664923f5e68e
- Relatorio.txt: 10297 bytes, SHA-256 e7368b3e2ab9918669d18ed73b30566012eeb0822077d9c8204647616bfe8f22
- VeículosP034.txt: 32867 bytes, SHA-256 79fc5d5098a39023e56c9f9dccb378d72a638ebe6c45b06ed96dba861c417ef2