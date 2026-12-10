# Como usar este pacote no Google AI Studio
## 1. Antes de enviar
Este pacote contém dados pessoais e operacionais reais. Use apenas ambiente/conta institucional autorizada e projeto privado; confira termos e política de tratamento antes de enviar a um serviço de IA externo. Alternativa: envie só 00–03 e fontes 11–14 (também contêm dados legados e links; versão sanitizada se necessário), desenvolva com fixtures fictícias e mantenha 04–10 para importação local no backend. Não compartilhe link de preview público contendo o banco real.
## 2. Inicie o projeto
- Abra o app builder/projeto no AI Studio e configure o texto de 00_SYSTEM_INSTRUCTION.md nas instruções de sistema, se a modalidade disponibilizar esse campo; caso contrário, use como primeira mensagem do projeto.
- Extraia o ZIP. Anexe 01, 02, 03 e 11–14 como contexto de implementação. Anexe 04–10 em partes se necessário, ou coloque esses documentos como arquivos de entrada privados ao importador; NUNCA converta o banco pelo chat. Os dois arquivos assets são binários independentes (PDF e PNG) e devem ser incluídos no projeto com acesso adequado.
- A disponibilidade e limite de anexos/contexto dependem da modalidade/conta/modelo. Não assuma que todo o conteúdo estará simultaneamente no contexto. Caso limite, solicite explicitamente que o modelo faça a tarefa por módulos e mantenha STATUS.md e matriz de paridade. Não peça para "gerar" os dados novamente.
## 3. Prompt inicial
Crie o novo Mapa Carga conforme 00_SYSTEM_INSTRUCTION.md. Leia 01, 02, 03, 11–14; confirme versão, módulos, tabelas, lacunas e riscos. Use 04–10 como dados estruturados privados a importar por programa determinístico, preserve tudo. Primeiro implemente o esquema e importador com validação e dry-run; depois backend e telas. Mostre uma matriz de paridade entre app legado e novo, arquitetura proposta e testes. Não reinstale seeds, não aplique migrações históricas, não apague arquivos ou registros; não publique dados reais. Não faça uma demo com dados fictícios como substituição final. Construa por fases mantendo STATUS.md atualizado e identifique exatamente arquivos não lidos. Faça build, execute testes e informe os resultados reais.
## 4. Sugestão de etapas de mensagens posteriores
1. Implemente importador e schema; execute dry-run e validação de 31 abas, 1888 registros, hashes, FKs, 9 unidades efetivas e relatório de inconsistências sem reparo automático.
2. Implemente materiais, viaturas e gerais com transações; executar testes REC/VIA, compare com as rotas legadas.
3. Implemente admin, autenticação, catálogos, ordenação, acautelamento, lacre, transferência, deslocamentos e disponibilidade; compare os testes ADM/OPS.
4. Implemente CBU, relatórios, biblioteca, links e guia V-Árvore. Teste responsividade e permissões.
5. Faça auditoria de paridade completa, Git privado, plano backup/delta e homologação. Não publicar base real sem aceite.
## 5. Verificador independente
Incluído validar_dados.py: script Python 3 sem dependências externas. Executar na pasta extraída:
    python validar_dados.py
Opcionalmente:
    python validar_dados.py --export-json importacao_validada.json
O script valida hashes das linhas exatas, contagens, 31 abas e duplicatas de linha. Gera JSON estruturado opcional para o importador, não banco de produção. Nunca hospedar o JSON na pasta pública. Arquivos do Excel originais permanecem como fonte externa de backup.
