# Referências legadas — 13_LEGADO_MODULOS_CADASTROS_MAPAS.md

Código do usuário fornecido para paridade, NÃO executar no novo app. Manter todas as regras, mas substituir serviços Apps Script. A única transformação semântica no Core de referência é a extração dos dois binários P060 para assets; CRLF normalizado a LF.

## Materiais.txt

SHA-256 do original: 6065c169de63f5ca4518c28f78146e8165d40e2e5ea4fab53a31415b5269e50d

```javascript

/**
 * P035 — cinco mapas de materiais (ABTS, ASL, ASF, UR e SAO).
 * Mantém ABT 0478 e seu histórico intactos. Não reinstalar planilhas antigas.
 */
const MC035_UNIDADES=Object.freeze(['ABT0478','ABTS0216','ASL4676','ASF6143','UR3579','SAO']);
function mc035Unidade_(id){
  const s=String(id||'ABT0478');
  if(!p037Unidades_().some(u=>u.id===s&&u.materiais&&u.ativo!==false))throw mcErro_('Unidade de materiais indisponível.');
  return s;
}
function mc035Habilitado_(unidade){
  return mcRegistros_('VERSOES').some(v=>String(v.unidade)===String(unidade));
}
const MC035_SEMENTES = {"SAO":[{"id":"SAO-I001","grupo":"PRATELEIRA 01","nome":"BOLDRIÉ NÍVEL 3","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 BOLDRIÉ NÍVEL 3","observacaoOficial":""},{"id":"SAO-I002","grupo":"PRATELEIRA 01","nome":"CAPACETE DE ALTURA AMARELO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CAPACETES DE ALTURA AMARELO","observacaoOficial":""},{"id":"SAO-I003","grupo":"PRATELEIRA 01","nome":"CINTA COM CATRACA PRETA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CINTAS COM CATRACA PRETA","observacaoOficial":""},{"id":"SAO-I004","grupo":"PRATELEIRA 01","nome":"CINTA COM CATRACA LARANJA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CINTAS COM CATRACA LARANJA","observacaoOficial":""},{"id":"SAO-I005","grupo":"PRATELEIRA 01","nome":"CARREGADORES COM BATERIA HOLMATRO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CARREGADORES COM BATERIA HOLMATRO","observacaoOficial":"","marca":"HOLMATRO"},{"id":"SAO-I006","grupo":"PRATELEIRA 01","nome":"CARREGADOR DE BATERIA HOLMATRO 12V","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CARREGADOR DE BATERIA HOLMATRO 12V","observacaoOficial":"","marca":"HOLMATRO"},{"id":"SAO-I007","grupo":"PRATELEIRA 01","nome":"CARREGADOR DE BATERIA MSA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CARREGADOR DE BATERIA MSA","observacaoOficial":"","marca":"MSA"},{"id":"SAO-I008","grupo":"PRATELEIRA 01","nome":"LANTERNA SURVIVOR","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 LANTERNA SURVIVOR","observacaoOficial":"","marca":"SURVIVOR"},{"id":"SAO-I009","grupo":"PRATELEIRA 01","nome":"TORRES DE ILUMINAÇÃO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 TORRES DE ILUMINAÇÃO","observacaoOficial":""},{"id":"SAO-I010","grupo":"PRATELEIRA 01","nome":"FILTROS DE LINHA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 FILTROS DE LINHA","observacaoOficial":""},{"id":"SAO-I011","grupo":"PRATELEIRA 01","nome":"CARREGADOR DEWALT DCB1104","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 CARREGADOR DEWALT DCB1104","observacaoOficial":"","marca":"DEWALT","modelo":"DCB1104"},{"id":"SAO-I012","grupo":"PRATELEIRA 2","nome":"FLUT SPUMA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 FLUT SPUMA","observacaoOficial":""},{"id":"SAO-I013","grupo":"PRATELEIRA 2","nome":"ROUPÕES DE NEOPREME","quantidade":15,"revisao":"EXTRAÍDO","origem":"15 ROUPÕES DE NEOPREME","observacaoOficial":""},{"id":"SAO-I014","grupo":"PRATELEIRA 2","nome":"CABO PARA TRANSFERÊNCIA DE CARGA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CABO PARA TRANSFERÊNCIA DE CARGA","observacaoOficial":""},{"id":"SAO-I015","grupo":"PRATELEIRA SEM NÚMERO","nome":"CILINDROS S DE MERGULHO","quantidade":5,"revisao":"EXTRAÍDO","origem":"5 CILINDROS S DE MERGULHO","observacaoOficial":""},{"id":"SAO-I016","grupo":"PRATELEIRA SEM NÚMERO","nome":"POITAS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 POITAS","observacaoOficial":""},{"id":"SAO-I017","grupo":"PRATELEIRA 3","nome":"BOIAS DE SINALIZAÇÃO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 BOIAS DE SINALIZAÇÃO","observacaoOficial":""},{"id":"SAO-I018","grupo":"PRATELEIRA 3","nome":"COLETES DE SALVAMENTO EM ENCHENTE","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 COLETES DE SALVAMENTO EM ENCHENTE","observacaoOficial":""},{"id":"SAO-I019","grupo":"PRATELEIRA 3","nome":"BOIAS CIRCULARES P/ SALVAMENTO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 BOIAS CIRCULARES P/ SALVAMENTO","observacaoOficial":""},{"id":"SAO-I020","grupo":"PRATELEIRA 3","nome":"NADADEIRAS","quantidade":14,"revisao":"EXTRAÍDO","origem":"14 NADADEIRAS","observacaoOficial":""},{"id":"SAO-I021","grupo":"PRATELEIRA 3","nome":"COLETES EQUILIBRADORES","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 COLETES EQUILIBRADORES","observacaoOficial":""},{"id":"SAO-I022","grupo":"PRATELEIRA 3","nome":"CINTOS PARA LASTRO","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CINTOS PARA LASTRO","observacaoOficial":""},{"id":"SAO-I023","grupo":"PRATELEIRA 3","nome":"LASTROS EMBORRACHADOS","quantidade":10,"revisao":"EXTRAÍDO","origem":"10 LASTROS EMBORRACHADOS","observacaoOficial":""},{"id":"SAO-I024","grupo":"PRATELEIRA 3","nome":"LASTROS CINZA","quantidade":6,"revisao":"EXTRAÍDO","origem":"6 LASTROS CINZA","observacaoOficial":""},{"id":"SAO-I025","grupo":"PRATELEIRA 3","nome":"MÁSCARA COM SNORKEL","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 MÁSCARAS COM SNORKEL","observacaoOficial":""},{"id":"SAO-I026","grupo":"PRATELEIRA 3","nome":"CAIXA PRETA/CINZA CONTENDO: 1 MÁSCARA FULL FACE COM BOLSA, 1 VALVALA DE DEMANDA PARA FULL FACE, 2 BUDDY FHONE, 1 SISTEMA DE COMUNICAÇÃO SUBAQUÁTICO OTS COM PTT, 1 PROFUNDÍMETRO DE PULSO","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA PRETA/CINZA CONTENDO: 1 MÁSCARA FULL FACE COM BOLSA, 1 VALVALA DE DEMANDA PARA FULL FACE, 2 BUDDY FHONE, 1 SISTEMA DE COMUNICAÇÃO SUBAQUÁTICO OTS COM PTT, 1 PROFUNDÍMETRO DE PULSO","observacaoOficial":"","alertaImportacao":"KIT_OU_COMPOSIÇÃO; REVISAR_GRAFIA_ORIGINAL; DESCRIÇÃO_EXTENSA"},{"id":"SAO-I027","grupo":"PRATELEIRA 3","nome":"CAIXA MSA: 4 OCTOPUS COMPLETO, 1 FACA DE MERGULHO, 4 MOSQUETÕES OVAL DE AÇO, 3 FITAS SOLTEIRA","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA MSA: 4 OCTOPUS COMPLETO, 1 FACA DE MERGULHO, 4 MOSQUETÕES OVAL DE AÇO, 3 FITAS SOLTEIRA.","observacaoOficial":"","marca":"MSA","alertaImportacao":"KIT_OU_COMPOSIÇÃO"},{"id":"SAO-I028","grupo":"PRATELEIRA 3","nome":"RETILÍNEA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 RETILÍNEA","observacaoOficial":""},{"id":"SAO-I029","grupo":"PRATELEIRA 3","nome":"CAIXA PRETA PARA ACONDICIONAMENTO DE MATERIAIS","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA PRETA PARA ACONDICIONAMENTO DE MATERIAIS.","observacaoOficial":"","alertaImportacao":"KIT_OU_COMPOSIÇÃO"},{"id":"SAO-I030","grupo":"PRATELEIRA 4","nome":"ESTABILIZADORES VEICULAR","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 ESTABILIZADORES VEICULAR","observacaoOficial":""},{"id":"SAO-I031","grupo":"PRATELEIRA 4","nome":"EXAUSTOR COM 2 DUTOS CORRUGADOS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 EXAUSTOR COM 2 DUTOS CORRUGADOS","observacaoOficial":""},{"id":"SAO-I032","grupo":"PRATELEIRA 4","nome":"ROUPÕES SANITÁRIOS","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 ROUPÕES SANITÁRIOS","observacaoOficial":""},{"id":"SAO-I033","grupo":"PRATELEIRA 4","nome":"EPR MSA NA CAIXA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 EPR MSA NA CAIXA","observacaoOficial":"","marca":"MSA"},{"id":"SAO-I034","grupo":"PRATELEIRA 4","nome":"CILINDRO EPR MSA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CILINDRO EPR MSA","observacaoOficial":"","marca":"MSA"},{"id":"SAO-I035","grupo":"PRATELEIRA 4","nome":"CILINDROS EPR SCOTT ENGATE RÁPIDO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CILINDROS EPR SCOTT ENGATE RÁPIDO","observacaoOficial":"","marca":"SCOTT"},{"id":"SAO-I036","grupo":"PRATELEIRA 4","nome":"SACOS PARA CADÁVER","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 SACOS PARA CADÁVER","observacaoOficial":""},{"id":"SAO-I037","grupo":"PRATELEIRA 4","nome":"EPR(S) MSA COMPLETOS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 EPR(S) MSA COMPLETOS","observacaoOficial":"","marca":"MSA"},{"id":"SAO-I038","grupo":"PRATELEIRA 4","nome":"EPR MSA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 EPR MSA","observacaoOficial":"","marca":"MSA"},{"id":"SAO-I039","grupo":"PRATELEIRA 4","nome":"BOLSA DE CALÇO HOLMATRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BOLSA DE CALÇO HOLMATRO","observacaoOficial":"","marca":"HOLMATRO"},{"id":"SAO-I040","grupo":"PRATELEIRA 4","nome":"CALÇOS DE MADEIRA","quantidade":9,"revisao":"EXTRAÍDO","origem":"9 CALÇOS DE MADEIRA","observacaoOficial":""},{"id":"SAO-I041","grupo":"PRATELEIRA 4","nome":"CORTA FRIO GRANDE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORTA FRIO GRANDE","observacaoOficial":""},{"id":"SAO-I042","grupo":"PRATELEIRA 4","nome":"CORTA FRIO MÉDIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORTA FRIO MÉDIO","observacaoOficial":""},{"id":"SAO-I043","grupo":"PRATELEIRA 4","nome":"PÁ DE CAMPANHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PÁ DE CAMPANHA","observacaoOficial":""},{"id":"SAO-I044","grupo":"PRATELEIRA 4","nome":"PÉ DE CABRA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PÉ DE CABRA","observacaoOficial":""},{"id":"SAO-I045","grupo":"PRATELEIRA 4","nome":"CHAVE \"T\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE \"T\"","observacaoOficial":""},{"id":"SAO-I046","grupo":"PRATELEIRA 4","nome":"FACÃO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 FACÕES","observacaoOficial":""},{"id":"SAO-I047","grupo":"PRATELEIRA 4","nome":"MARTELO BORRACHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MARTELO BORRACHA","observacaoOficial":""},{"id":"SAO-I048","grupo":"PRATELEIRA 4","nome":"MARRETA 2 KG","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MARRETA 2 KG","observacaoOficial":"","tamanho":"2 KG"},{"id":"SAO-I049","grupo":"PRATELEIRA 4","nome":"MACHADINHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MACHADINHA","observacaoOficial":""},{"id":"SAO-I050","grupo":"PRATELEIRA 4","nome":"GANCHO CAPTURA SERPENTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 GANCHO CAPTURA SERPENTE","observacaoOficial":""},{"id":"SAO-I051","grupo":"PRATELEIRA 4","nome":"ENFORCADOR CAPTURA SERPENTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ENFORCADOR CAPTURA SERPENTE","observacaoOficial":""},{"id":"SAO-I052","grupo":"PRATELEIRA 4","nome":"SACO CAPTURA SERPENTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 SACO CAPTURA SERPENTE","observacaoOficial":""},{"id":"SAO-I053","grupo":"PRATELEIRA 4","nome":"PULVERIZADOR (BRANCO)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PULVERIZADOR (BRANCO)","observacaoOficial":""},{"id":"SAO-I054","grupo":"PRATELEIRA 4","nome":"CAIXA CORTE ÁRVORE COM : 3 CORDAS 30M, 2 CORDAS 10M, 4 CABOS SOLTEIRO, 6 FITAS SOLTEIRA, 1 POLIA SIMPLES FIXA, 1 POLIA PLACA MÓVEL, 2 FREIOS OITO, 2 MOSQUETÕES DURALUMÍNIO, 4 MOSQUETÕES HMS DE AÇO, 2 MOSQUETÕES OVAL DE AÇO, 6 CORDELETE DE 6MM, 1 ARGOLA PARA ESTROPO, 1 SERRA DE MÃO, 1 LONA","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA CORTE ÁRVORE COM : 3 CORDAS 30M, 2 CORDAS 10M, 4 CABOS SOLTEIRO, 6 FITAS SOLTEIRA, 1 POLIA SIMPLES FIXA, 1 POLIA PLACA MÓVEL, 2 FREIOS OITO, 2 MOSQUETÕES DURALUMÍNIO, 4 MOSQUETÕES HMS DE AÇO, 2 MOSQUETÕES OVAL DE AÇO, 6 CORDELETE DE 6MM, 1 ARGOLA PARA ESTROPO, 1 SERRA DE MÃO, 1 LONA","observacaoOficial":"","tamanho":"30M","alertaImportacao":"KIT_OU_COMPOSIÇÃO; DESCRIÇÃO_EXTENSA"},{"id":"SAO-I055","grupo":"PRATELEIRA 4","nome":"CAIXA PARA FERRAMENTAL AÇO CONTENDO: 1 MARTELO, 1 MARTELO DE BORRACHA, 1 GRINFO DE 35MM, 1 CHAVE INGLESA GDORE 4\", 1 ARCO DE SERRA COM SERRA, 1 JOGO COM 8 PEÇAS DE CHAVE FIXA( 22 A 6MM), 5 ALICANTES (1 UNIVERSAL/1 BICO/1 CORTE 90º/ 1 CORTE 45º1 PRESSÃO), 3 CHAVES FENDA G/M/P, 2 CHAVES PHILIPS G E M","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA PARA FERRAMENTAL AÇO CONTENDO: 1 MARTELO, 1 MARTELO DE BORRACHA, 1 GRINFO DE 35MM, 1 CHAVE INGLESA GDORE 4\", 1 ARCO DE SERRA COM SERRA, 1 JOGO COM 8 PEÇAS DE CHAVE FIXA( 22 A 6MM), 5 ALICANTES (1 UNIVERSAL/1 BICO/1 CORTE 90º/ 1 CORTE 45º1 PRESSÃO), 3 CHAVES FENDA G/M/P, 2 CHAVES PHILIPS G e M.","observacaoOficial":"","marca":"PHILIPS","tamanho":"35MM","alertaImportacao":"KIT_OU_COMPOSIÇÃO; DESCRIÇÃO_EXTENSA"},{"id":"SAO-I056","grupo":"PRATELEIRA 4","nome":"CAIXA PRETA CONTENDO: 1 MINI RETÍFICA, 2 ALICATES PARA RETIRADA ANEL, 1 ALICANTE CORTE 90º, 1 ALICATE CORTE LOTUS, 2 PROTETORES, 1 CAHVE FIXA, 1 EXTENSOR","quantidade":1,"revisao":"REVISAR","origem":"1 CAIXA PRETA CONTENDO: 1 MINI RETÍFICA, 2 ALICATES PARA RETIRADA ANEL, 1 ALICANTE CORTE 90º, 1 ALICATE CORTE LOTUS, 2 PROTETORES, 1 CAHVE FIXA, 1 EXTENSOR.","observacaoOficial":"","marca":"LOTUS","alertaImportacao":"KIT_OU_COMPOSIÇÃO; DESCRIÇÃO_EXTENSA"},{"id":"SAO-I057","grupo":"PRATELEIRA 4","nome":"CHAVE DE HIDRANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE DE HIDRANTE","observacaoOficial":""},{"id":"SAO-I058","grupo":"PRATELEIRA 4","nome":"MACHADO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MACHADO","observacaoOficial":""},{"id":"SAO-I059","grupo":"PRATELEIRA 4","nome":"ENXADA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ENXADA","observacaoOficial":""},{"id":"SAO-I060","grupo":"PRATELEIRA 4","nome":"ENXADÃO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ENXADÃO","observacaoOficial":""},{"id":"SAO-I061","grupo":"PRATELEIRA 4","nome":"PÁ DE BICO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PÁ DE BICO","observacaoOficial":""},{"id":"SAO-I062","grupo":"PRATELEIRA 4","nome":"FOICE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 FOICE","observacaoOficial":""},{"id":"SAO-I063","grupo":"PRATELEIRA 4","nome":"GORGI","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 GORGI","observacaoOficial":""},{"id":"SAO-I064","grupo":"PRATELEIRA 4","nome":"VARA DE MANOBRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 VARA DE MANOBRA","observacaoOficial":""},{"id":"SAO-I065","grupo":"PRATELEIRA 4","nome":"MALHO","quantidade":1,"revisao":"REVISAR","origem":"1 MALHO","observacaoOficial":"","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I066","grupo":"PRATELEIRA 4","nome":"ESTABILIZADOR C/ ADAPTADOR TOMADA (USO MICRO RETÍFICA)","quantidade":1,"revisao":"REVISAR","origem":"1 ESTABILIZADOR C/ ADAPTADOR TOMADA (USO MICRO RETÍFICA)","observacaoOficial":"","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I067","grupo":"PRATELEIRA 4","nome":"CAIXA PARA FERRAMENTAS LOTUS PRETA COM AMARELO DE PLÁSTICO. (DEVE ESTAR ACONDICIONADO DENTRO DA CAIXA)","quantidade":1,"revisao":"REVISAR","origem":"01 CAIXA PARA FERRAMENTAS LOTUS PRETA COM AMARELO DE PLÁSTICO. (Deve estar acondicionado dentro da caixa)","observacaoOficial":"","marca":"LOTUS","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I068","grupo":"PRATELEIRA 4","nome":"PINCEL 38,1MM","quantidade":1,"revisao":"REVISAR","origem":"01 PINCEL 38,1MM","observacaoOficial":"","tamanho":"38,1MM","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I069","grupo":"PRATELEIRA 4","nome":"FUNIL DE PLÁSTICO 80MM X 18CM","quantidade":1,"revisao":"REVISAR","origem":"01 FUNIL DE PLÁSTICO 80MM X 18CM","observacaoOficial":"","tamanho":"80MM","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I070","grupo":"PRATELEIRA 4","nome":"ESCOVA DE AÇO 4 FILEIRAS","quantidade":1,"revisao":"REVISAR","origem":"01 ESCOVA DE AÇO 4 FILEIRAS","observacaoOficial":"","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I071","grupo":"PRATELEIRA 4","nome":"CHAVE DE FENDA PEQUENA STIHL","quantidade":1,"revisao":"REVISAR","origem":"01 CHAVE DE FENDA PEQUENA STIHL","observacaoOficial":"","marca":"STIHL","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I072","grupo":"PRATELEIRA 4","nome":"LIMA CHATA STIHL COM CABO DE MADEIRA","quantidade":1,"revisao":"REVISAR","origem":"01 LIMA CHATA STIHL COM CABO DE MADEIRA","observacaoOficial":"","marca":"STIHL","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I073","grupo":"PRATELEIRA 4","nome":"CALIBRADOR DE CORRENTE STIHL","quantidade":1,"revisao":"REVISAR","origem":"01 CALIBRADOR DE CORRENTE STIHL","observacaoOficial":"","marca":"STIHL","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I074","grupo":"PRATELEIRA 4","nome":"GABARITO E CONDUTOR DE LIMA COM LIMATÃO 5,2MM","quantidade":1,"revisao":"REVISAR","origem":"01 GABARITO E CONDUTOR DE LIMA COM LIMATÃO 5,2MM","observacaoOficial":"","tamanho":"5,2MM","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I075","grupo":"PRATELEIRA 4","nome":"CHAVE PARA VELA STIHL","quantidade":1,"revisao":"REVISAR","origem":"01 CHAVE PARA VELA STIHL","observacaoOficial":"","marca":"STIHL","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I076","grupo":"PRATELEIRA 4","nome":"LIMATÃO 4MM COM CABO DE PLÁSTICO","quantidade":1,"revisao":"REVISAR","origem":"01 LIMATÃO 4MM COM CABO DE PLÁSTICO","observacaoOficial":"","tamanho":"4MM","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I077","grupo":"PRATELEIRA 4","nome":"LIMATÃO STIHL 4,8MM COM CABO DE MADEIRA","quantidade":1,"revisao":"REVISAR","origem":"01 LIMATÃO STIHL 4,8MM COM CABO DE MADEIRA","observacaoOficial":"","marca":"STIHL","tamanho":"4,8MM","alertaImportacao":"CONTEÚDO_SOBREPOSTO_NO_PDF"},{"id":"SAO-I078","grupo":"AVULSOS","nome":"TRIPÉ COM MOITÃO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TRIPÉ COM MOITÃO","observacaoOficial":""},{"id":"SAO-I079","grupo":"AVULSOS","nome":"CORDA 40 METROS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORDA 40 METROS","observacaoOficial":"","tamanho":"40 METROS"},{"id":"SAO-I080","grupo":"MOTOSSERRA","nome":"STHIL MS 194","quantidade":1,"revisao":"REVISAR","origem":"01 STHIL MS 194","observacaoOficial":"","marca":"STIHL","modelo":"MS 194","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I081","grupo":"MOTOSSERRA","nome":"STHIL MS 363","quantidade":2,"revisao":"REVISAR","origem":"2 STHIL MS 363","observacaoOficial":"","marca":"STIHL","modelo":"MS 363","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I082","grupo":"MOTOSSERRA","nome":"STHIL MS 170","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 170","observacaoOficial":"","marca":"STIHL","modelo":"MS 170","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I083","grupo":"MOTOSSERRA","nome":"STHIL MS 162","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 162","observacaoOficial":"","marca":"STIHL","modelo":"MS 162","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I084","grupo":"MOTOSSERRA","nome":"STHIL MS 381","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 381","observacaoOficial":"","marca":"STIHL","modelo":"MS 381","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I085","grupo":"MOTOSSERRA","nome":"STHIL MS 382","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 382","observacaoOficial":"","marca":"STIHL","modelo":"MS 382","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I086","grupo":"MOTOSSERRA","nome":"STHIL MS 661","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 661","observacaoOficial":"","marca":"STIHL","modelo":"MS 661","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I087","grupo":"MOTOSSERRA","nome":"STHIL MS 660","quantidade":1,"revisao":"REVISAR","origem":"1 STHIL MS 660","observacaoOficial":"","marca":"STIHL","modelo":"MS 660","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I088","grupo":"MOTOSSERRA","nome":"HUSQUARNA T 435","quantidade":1,"revisao":"REVISAR","origem":"1 HUSQUARNA T 435","observacaoOficial":"","marca":"HUSQUARNA","modelo":"T 435","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"SAO-I089","grupo":"MOTOSSERRA","nome":"BIDÃO 6 LITROS E 2 ÓLEO","quantidade":null,"revisao":"REVISAR","origem":"2 BIDÃO 6 LITROS E 2 ÓLEO","observacaoOficial":"","tamanho":"6 LITROS","alertaImportacao":"QUANTIDADES_MÚLTIPLAS"},{"id":"SAO-I090","grupo":"GRUPO SEM NOME (PERGUNTA 11)","nome":"CAVALETES DE SINALIZAÇÃO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CAVALETES DE SINALIZAÇÃO","observacaoOficial":""},{"id":"SAO-I091","grupo":"GRUPO SEM NOME (PERGUNTA 11)","nome":"SOPRADORES","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 SOPRADORES","observacaoOficial":""},{"id":"SAO-I092","grupo":"GRUPO SEM NOME (PERGUNTA 11)","nome":"CARREGADOR DE BATERIAS - VEÍCULAR","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CARREGADOR DE BATERIAS - VEÍCULAR","observacaoOficial":""}],"UR3579":[{"id":"UR3579-I001","grupo":"BOX 1","nome":"MACACÃO / AVENTAL ATENDIM. COVID","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 MACACÕES / AVENTAL ATENDIM. COVID","observacaoOficial":""},{"id":"UR3579-I002","grupo":"BOX 1","nome":"TOUCA DESCART. ATENDIMENTO COVID","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TOUCA DESCART. ATENDIMENTO COVID.","observacaoOficial":""},{"id":"UR3579-I003","grupo":"BOX 1","nome":"KIT DE PARTO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 KITS(S) PARTO","observacaoOficial":""},{"id":"UR3579-I004","grupo":"BOX 1","nome":"KIT QUEIMADURA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 KIT QUEIMADURA","observacaoOficial":""},{"id":"UR3579-I005","grupo":"BOX 2","nome":"COLARES CERVICAIS","quantidade":7,"revisao":"EXTRAÍDO","origem":"7 COLARES CERVICAIS","observacaoOficial":""},{"id":"UR3579-I006","grupo":"BOX 3","nome":"CATETERES DE ASPIRAÇÃO RÍGIDO","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CATETERES DE ASPIRAÇÃO RÍGIDO","observacaoOficial":""},{"id":"UR3579-I007","grupo":"BOX 3","nome":"ASPIRADOR PORT. MANUAL (1 COLETOR, 2 CATETERES PVC)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ASPIRADOR PORT. MANUAL (1 COLETOR, 2 CATETERES PVC).","observacaoOficial":""},{"id":"UR3579-I008","grupo":"BOX 3","nome":"ASPIRADORES TIPO PÊRA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ASPIRADORES TIPO PÊRA","observacaoOficial":""},{"id":"UR3579-I009","grupo":"BOX 3","nome":"SACOLA COLETA SECREÇÃO (PCT)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 SACOLA COLETA SECREÇÃO (PCT)","observacaoOficial":""},{"id":"UR3579-I010","grupo":"BOX 3","nome":"TIRANTES PARA PRANCHA LONGA","quantidade":6,"revisao":"EXTRAÍDO","origem":"6 TIRANTES PARA PRANCHA LONGA","observacaoOficial":""},{"id":"UR3579-I011","grupo":"BOX 4","nome":"HEAD BLOCK (PAR)","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 HEAD BLOCK (PAR)","observacaoOficial":""},{"id":"UR3579-I012","grupo":"BOX 4","nome":"PAR LUVA VAQUETA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PAR LUVA VAQUETA","observacaoOficial":""},{"id":"UR3579-I013","grupo":"BOX 5","nome":"TALAS MOLD. DE ESPUMA E METAL (2GG, 4G, 4M, 4P E 4PP)","quantidade":18,"revisao":"EXTRAÍDO","origem":"18 TALAS MOLD. DE ESPUMA E METAL (2GG, 4G, 4M, 4P E 4PP)","observacaoOficial":"","tamanho":"4M"},{"id":"UR3579-I014","grupo":"BOX 5","nome":"V-KIO (KIT IMOBILIZAÇÃO (P,M,G,GG)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 V-KIO (KIT IMOBILIZAÇÃO (P,M,G,GG)","observacaoOficial":""},{"id":"UR3579-I015","grupo":"BOX 6","nome":"DEA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 DEA","observacaoOficial":""},{"id":"UR3579-I016","grupo":"BOX 6","nome":"ELETRODOS ADULTO DEA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ELETRODOS ADULTO DEA","observacaoOficial":""},{"id":"UR3579-I017","grupo":"BOX 6","nome":"BARBEADOR","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BARBEADOR","observacaoOficial":""},{"id":"UR3579-I018","grupo":"BOX 6","nome":"BOLSA COM CILINDRO DE O² (MANÔMETRO, FLUXÔMETRO E MANGUEIRA DE LATEX)","quantidade":1,"revisao":"REVISAR","origem":"1 BOLSA COM CILINDRO DE O² (MANÔMETRO, FLUXÔMETRO E MANGUEIRA DE LATEX)","observacaoOficial":"","alertaImportacao":"KIT_OU_COMPOSIÇÃO"},{"id":"UR3579-I019","grupo":"BOX BANCO","nome":"CILINDROS O²","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CILINDROS O²","observacaoOficial":""},{"id":"UR3579-I020","grupo":"BOX BANCO","nome":"CADEIRA DE RODAS DOBRÁVEL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CADEIRA DE RODAS DOBRÁVEL","observacaoOficial":""},{"id":"UR3579-I021","grupo":"BOX BANCO","nome":"MACA RETRÁTIL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MACA RETRÁTIL","observacaoOficial":""},{"id":"UR3579-I022","grupo":"BOX BANCO","nome":"PRANCHA LONGAS COMPLETAS (C/ BASE, IMOBILIZ DE CABEÇA E 3 TIRANTES CADA)","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PRANCHAS LONGAS COMPLETAS (C/ BASE, IMOBILIZ DE CABEÇA E 3 TIRANTES CADA)","observacaoOficial":""},{"id":"UR3579-I023","grupo":"BOX BANCO","nome":"CESTO PARA LIXO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CESTO PARA LIXO","observacaoOficial":""},{"id":"UR3579-I024","grupo":"BOX BANCO","nome":"ASPIRADOR ELÉTRICO PORTÁTIL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ASPIRADOR ELÉTRICO PORTÁTIL","observacaoOficial":""},{"id":"UR3579-I025","grupo":"BOX BANCO","nome":"FRASCO UMIDIF. PARA O², C. MÁSCARA DE NÃO REINAL. C; BOLSA RESERVAT. ADULTO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 FRASCO UMIDIF. PARA O², C. MÁSCARA DE NÃO REINAL. C; BOLSA RESERVAT. ADULTO","observacaoOficial":""},{"id":"UR3579-I026","grupo":"BOX BANCO","nome":"ASPIRADOR VENTURI O² AR COMPRI. (FRASCO DE VIDRO)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ASPIRADOR VENTURI O² AR COMPRI. (FRASCO DE VIDRO)","observacaoOficial":""},{"id":"UR3579-I027","grupo":"BOX BANCO","nome":"ORGANIZADOR (ÁLCOOL, GEL/LÍQUIDO E HIPOCLORITO)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ORGANIZADOR (ÁLCOOL, GEL/LÍQUIDO E HIPOCLORITO)","observacaoOficial":""},{"id":"UR3579-I028","grupo":"BOX BANCO","nome":"EXTINTOR ABC","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 EXTINTOR ABC","observacaoOficial":""},{"id":"UR3579-I029","grupo":"BOX BANCO","nome":"TIRANTES \"ARANHA\"","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 TIRANTES \"ARANHA\"","observacaoOficial":""},{"id":"UR3579-I030","grupo":"BOX BANCO","nome":"EXTENÇÃO","quantidade":1,"revisao":"REVISAR","origem":"1 EXTENÇÃO","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"UR3579-I031","grupo":"BOLSA APH - UR","nome":"GAZE","quantidade":null,"revisao":"REVISAR","origem":"GAZE","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"UR3579-I032","grupo":"BOLSA APH - UR","nome":"SORO FISIOLÓGICO","quantidade":null,"revisao":"REVISAR","origem":"SORO FISIOLÓGICO","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"UR3579-I033","grupo":"BOLSA APH - UR","nome":"BVM ADULTO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BVM ADULTO","observacaoOficial":""},{"id":"UR3579-I034","grupo":"BOLSA APH - UR","nome":"BVM INFALTIL","quantidade":1,"revisao":"REVISAR","origem":"1 BVM INFALTIL","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"UR3579-I035","grupo":"BOLSA APH - UR","nome":"BVM LACTENTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BVM LACTENTE","observacaoOficial":""},{"id":"UR3579-I036","grupo":"BOLSA APH - UR","nome":"FITA CREPE","quantidade":null,"revisao":"REVISAR","origem":"FITA CREPE","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"UR3579-I037","grupo":"BOLSA APH - UR","nome":"MANTA ALUMINIZADA","quantidade":null,"revisao":"REVISAR","origem":"MANTA ALUMINIZADA","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"UR3579-I038","grupo":"BOLSA APH - UR","nome":"MÁSCARA DE NÃO REINALAÇÃO COM BOLSA RESERVAT. 1 ADULTO E 2 INFANTIS","quantidade":null,"revisao":"REVISAR","origem":"MÁSCARA DE NÃO REINALAÇÃO COM BOLSA RESERVAT. 1 ADULTO E 2 INFANTIS","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"UR3579-I039","grupo":"BOLSA APH - UR","nome":"TESOURO LISTER","quantidade":1,"revisao":"REVISAR","origem":"1 TESOURO LISTER","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"UR3579-I040","grupo":"BOLSA APH - UR","nome":"TERMÔMETRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TERMÔMETRO","observacaoOficial":""},{"id":"UR3579-I041","grupo":"BOLSA APH - UR","nome":"ESTETOSCÓPIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESTETOSCÓPIO","observacaoOficial":""},{"id":"UR3579-I042","grupo":"BOLSA APH - UR","nome":"ESFIGMOMANÔMETRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESFIGMOMANÔMETRO","observacaoOficial":""},{"id":"UR3579-I043","grupo":"BOLSA APH - UR","nome":"OXÍMETRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 OXÍMETRO","observacaoOficial":""},{"id":"UR3579-I044","grupo":"BOLSA APH - UR","nome":"POCKET MASK","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POCKET MASK","observacaoOficial":""}],"ABTS0216":[{"id":"ABTS0216-I001","grupo":"CABINE (BOLEIA)","nome":"LANTERNA ADALIT L3000","quantidade":5,"revisao":"EXTRAÍDO","origem":"5 LANTERNAS ADALIT L3000","observacaoOficial":"","marca":"ADALIT","modelo":"L3000"},{"id":"ABTS0216-I002","grupo":"CABINE (BOLEIA)","nome":"CHAVE DE FENDA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CHAVES DE FENDA","observacaoOficial":""},{"id":"ABTS0216-I003","grupo":"CABINE (BOLEIA)","nome":"MANUAL ABQUIM","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MANUAL ABQUIM","observacaoOficial":""},{"id":"ABTS0216-I004","grupo":"CABINE (BOLEIA)","nome":"ALICATE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALICATE","observacaoOficial":""},{"id":"ABTS0216-I005","grupo":"CABINE (BOLEIA)","nome":"EPR MSA COM MÁSCARA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 EPR(S) MSA COM MÁSCARA","observacaoOficial":"","marca":"MSA"},{"id":"ABTS0216-I006","grupo":"CABINE (BOLEIA)","nome":"CONTROL GUINCHO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CONTROL GUINCHO","observacaoOficial":""},{"id":"ABTS0216-I007","grupo":"CABINE (BOLEIA)","nome":"EXTENSÕES PARA IMPLEMENTO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 EXTENSÕES PARA IMPLEMENTO","observacaoOficial":""},{"id":"ABTS0216-I008","grupo":"BOX 1 (LADO ESQUERDO DA VTR)","nome":"MANGUEIRA 2 ¹/²\"","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MANGUEIRAS 2 ¹/²\"","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I009","grupo":"BOX 1 (LADO ESQUERDO DA VTR)","nome":"MANGUEIRA 1 ¹/²\"","quantidade":5,"revisao":"EXTRAÍDO","origem":"5 MANGUEIRAS 1 ¹/²\"","observacaoOficial":"","tamanho":"1 ¹/²\""},{"id":"ABTS0216-I010","grupo":"BOX 1 (LADO ESQUERDO DA VTR)","nome":"MACA ENVELOPE CONTENDO (1 MOSQUETÃO DE AÇO NFPA 45 KN, 2 FITAS DE IÇAMENTO, 4 ALÇAS DE TRANSPORTE, 1 CORDA DE 12 METROS","quantidade":1,"revisao":"REVISAR","origem":"1 MACA ENVELOPE CONTENDO (1 MOSQUETÃO DE AÇO NFPA 45 KN, 2 FITAS DE IÇAMENTO, 4 ALÇAS DE TRANSPORTE, 1 CORDA DE 12 METROS.","observacaoOficial":"","tamanho":"12 METROS","alertaImportacao":"KIT_OU_COMPOSIÇÃO; DESCRIÇÃO_EXTENSA"},{"id":"ABTS0216-I011","grupo":"BOX 2","nome":"BOLSA APH - 1 TESOURA LISTER, 1 ESTETOSCÓPIO, 1 ESFIGMOMANÔMETRO, 1 COLAR CERVICAL, 3 BVM (ADULTO, CRIANÇA, BEBÊ), 1 KIT PARTO, 4 TALAS P, 5 CANULAS, 1 CX LUVAS, ATADURAS, MANTA ALUM., SORO, GAZES, CAMPO OPERATÓRIO","quantidade":1,"revisao":"REVISAR","origem":"1 BOLSA APH - 1 TESOURA LISTER, 1 ESTETOSCÓPIO, 1 ESFIGMOMANÔMETRO, 1 COLAR CERVICAL, 3 BVM (ADULTO, CRIANÇA, BEBÊ), 1 KIT PARTO, 4 TALAS P, 5 CANULAS, 1 CX LUVAS, ATADURAS, MANTA ALUM., SORO, GAZES, CAMPO OPERATÓRIO.","observacaoOficial":"","alertaImportacao":"DESCRIÇÃO_EXTENSA"},{"id":"ABTS0216-I012","grupo":"BOX 2","nome":"CORTA FRIO (36)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORTA FRIO (36)","observacaoOficial":""},{"id":"ABTS0216-I013","grupo":"BOX 2","nome":"PÉ DE CABRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PÉ DE CABRA","observacaoOficial":""},{"id":"ABTS0216-I014","grupo":"BOX 2","nome":"FACÃO COM BAINHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 FACÃO COM BAINHA","observacaoOficial":""},{"id":"ABTS0216-I015","grupo":"BOX 2","nome":"CHAVE COMBINADA 1¹/²\" E 2¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE COMBINADA 1¹/²\" e 2¹/²\"","observacaoOficial":"","tamanho":"1¹/²\""},{"id":"ABTS0216-I016","grupo":"BOX 2","nome":"CHAVE COMBINADA STORZ 1¹/¹\" E 2¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE COMBINADA STORZ 1¹/¹\" e 2¹/²\"","observacaoOficial":"","tamanho":"2¹/²\""},{"id":"ABTS0216-I017","grupo":"BOX 2","nome":"ESGUICHO DE 1 ¹/²\"","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ESGUICHOS DE 1 ¹/²\"","observacaoOficial":"","tamanho":"1 ¹/²\""},{"id":"ABTS0216-I018","grupo":"BOX 2","nome":"ESGUICHO DE 2¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESGUICHO DE 2¹/²\"","observacaoOficial":"","tamanho":"2¹/²\""},{"id":"ABTS0216-I019","grupo":"BOX 2","nome":"CHAVE DE MANGUEIRA","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 CHAVES DE MANGUEIRA","observacaoOficial":""},{"id":"ABTS0216-I020","grupo":"BOX 2","nome":"NIPS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 NIPS","observacaoOficial":""},{"id":"ABTS0216-I021","grupo":"BOX 2","nome":"DIVISOR 3 BOCAS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 DIVISOR 3 BOCAS","observacaoOficial":""},{"id":"ABTS0216-I022","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CX FERRAMENTAL METÁLICA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CX FERRAMENTAL METÁLICA","observacaoOficial":""},{"id":"ABTS0216-I023","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CHAVE FENDA GRANDES","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CHAVES FENDA GRANDES","observacaoOficial":""},{"id":"ABTS0216-I024","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CHAVE FENDA MÉDIAS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CHAVES FENDA MÉDIAS","observacaoOficial":""},{"id":"ABTS0216-I025","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CHAVE PHILLIPS MÉDIA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CHAVES PHILLIPS MÉDIA","observacaoOficial":""},{"id":"ABTS0216-I026","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CHAVE PHILLIPS PEQUENAS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CHAVES PHILLIPS PEQUENAS","observacaoOficial":""},{"id":"ABTS0216-I027","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"ALICATE PRESSÃO 250 MM","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALICATE PRESSÃO 250 mm","observacaoOficial":"","tamanho":"250 mm"},{"id":"ABTS0216-I028","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"ALICATE CORTE DIAGONAL 8\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALICATE CORTE DIAGONAL 8\"","observacaoOficial":"","tamanho":"8\""},{"id":"ABTS0216-I029","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"ALICATE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALICATE","observacaoOficial":""},{"id":"ABTS0216-I030","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"MARTELO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MARTELO","observacaoOficial":""},{"id":"ABTS0216-I031","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"MARTELO DE BORRACHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MARTELO DE BORRACHA","observacaoOficial":""},{"id":"ABTS0216-I032","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"GRINFO 14\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 GRINFO 14\"","observacaoOficial":"","tamanho":"14\""},{"id":"ABTS0216-I033","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"JOGO CHAVES COMBINADAS 17 PEÇAS - 6 À 22 MM","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 JOGO CHAVES COMBINADAS 17 PEÇAS - 6 À 22 mm","observacaoOficial":"","tamanho":"22 mm"},{"id":"ABTS0216-I034","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"CAIXA DE PAPELÃO DEWALT (DEVE ESTAR DENTRO DA CAIXA)","quantidade":null,"revisao":"REVISAR","origem":"CAIXA PAPELÃO DEWALT (Deve estar dentro da caixa)","observacaoOficial":"","marca":"DEWALT","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ABTS0216-I035","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"SERRA SABRE DEWALT DCS-380B COM BATERIA 20V 4AH","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA SABRE DEWALT DCS-380B COM BATERIA 20V 4AH","observacaoOficial":"","marca":"DEWALT","modelo":"DCS-380B"},{"id":"ABTS0216-I036","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"SERRA 200MM DEXTER PARA ALVENARIA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA 200MM DEXTER PARA ALVENARIA","observacaoOficial":"","marca":"DEXTER","tamanho":"200MM"},{"id":"ABTS0216-I037","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"SERRA DEWALT 14\" PARA METAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 14\" PARA METAL","observacaoOficial":"","marca":"DEWALT","tamanho":"14\""},{"id":"ABTS0216-I038","grupo":"BOX 2 - CAIXA E FERRAMENTAS","nome":"SERRA DEWALT 6\" PARA MADEIRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 6\" PARA MADEIRA","observacaoOficial":"","marca":"DEWALT","tamanho":"6\""},{"id":"ABTS0216-I039","grupo":"BOX 3 - BOLSA VERDE LONA","nome":"CORDA 40 M ( COM BOLSA )","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORDA 40 M ( com bolsa )","observacaoOficial":"","tamanho":"40 M"},{"id":"ABTS0216-I040","grupo":"BOX 3 - BOLSA VERDE LONA","nome":"CABO SOLTEIRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CABO SOLTEIRO","observacaoOficial":""},{"id":"ABTS0216-I041","grupo":"BOX 3 - BOLSA VERDE LONA","nome":"CAPACETE BRANCO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CAPACETE BRANCO","observacaoOficial":""},{"id":"ABTS0216-I042","grupo":"BOX 3 - BOLSA VERDE LONA","nome":"PAR LUVAS VAQUETA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PAR LUVAS VAQUETA","observacaoOficial":""},{"id":"ABTS0216-I043","grupo":"BOX 3","nome":"CORDA 50 M","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 CORDA 50 M","observacaoOficial":"","tamanho":"50 M"},{"id":"ABTS0216-I044","grupo":"BOX 3","nome":"MOSQUETÃO-OVAIS ROSCA DE AÇO","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 MOSQUETÕES-OVAIS ROSCA DE AÇO","observacaoOficial":""},{"id":"ABTS0216-I045","grupo":"BOX 3","nome":"MOSQUETÃO ALUMÍNIO SIMÉTRICO ROSCA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MOSQUETÃO ALUMÍNIO SIMÉTRICO ROSCA","observacaoOficial":""},{"id":"ABTS0216-I046","grupo":"BOX 3","nome":"MOSQUETÃO ALUMÍNIO ROSCA TIPO PÊRA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 MOSQUETÕES ALUMÍNIO ROSCA TIPO PÊRA","observacaoOficial":""},{"id":"ABTS0216-I047","grupo":"BOX 3","nome":"MOSQUETÃO HMS TRAVA AUTOMÁTICA PÊRA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MOSQUETÕES HMS TRAVA AUTOMÁTICA PÊRA","observacaoOficial":""},{"id":"ABTS0216-I048","grupo":"BOX 3","nome":"PEÇAS \"8\" ALUMÍNIO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PEÇAS \"8\" ALUMÍNIO","observacaoOficial":"","tamanho":"8\""},{"id":"ABTS0216-I049","grupo":"BOX 3","nome":"POLIAS FIXAS","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 POLIAS FIXAS","observacaoOficial":""},{"id":"ABTS0216-I050","grupo":"BOX 3","nome":"POLIA PLACA OSCILANTE SIMPLES ALUMÍNIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA PLACA OSCILANTE SIMPLES ALUMÍNIO","observacaoOficial":""},{"id":"ABTS0216-I051","grupo":"BOX 3","nome":"POLIA TANDEM PETZL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA TANDEM PETZL","observacaoOficial":"","marca":"PETZL"},{"id":"ABTS0216-I052","grupo":"BOX 3","nome":"POLIA DUPLA PLACA OSCILANTE AÇO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA DUPLA PLACA OSCILANTE AÇO","observacaoOficial":""},{"id":"ABTS0216-I053","grupo":"BOX 3","nome":"TALABARTE DE POSICIONAMENTO C/ MOSQUETÃO AÇO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TALABARTE DE POSICIONAMENTO C/ MOSQUETÃO AÇO","observacaoOficial":""},{"id":"ABTS0216-I054","grupo":"BOX 3","nome":"FITAS SOLTEIRAS 1.20 M","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 FITAS SOLTEIRAS 1.20 M","observacaoOficial":"","tamanho":"1.20 M"},{"id":"ABTS0216-I055","grupo":"BOX 3","nome":"FITA SOLTEIRAS 0,50 M","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 FITA SOLTEIRAS 0,50 M","observacaoOficial":"","tamanho":"0,50 M"},{"id":"ABTS0216-I056","grupo":"BOX 3","nome":"CORDELETES 8 MM","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CORDELETES 8 MM","observacaoOficial":"","tamanho":"8 MM"},{"id":"ABTS0216-I057","grupo":"BOX 3","nome":"CORDELETES 6 MM","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORDELETES 6 MM","observacaoOficial":"","tamanho":"6 MM"},{"id":"ABTS0216-I058","grupo":"BOX 3","nome":"PROTETORES CORDA G E P","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PROTETORES CORDA G E P","observacaoOficial":""},{"id":"ABTS0216-I059","grupo":"BOX 3","nome":"NÍVEL III C/ MOSQUETÃO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 NÍVEL III C/ MOSQUETÃO","observacaoOficial":""},{"id":"ABTS0216-I060","grupo":"BOX 3","nome":"BOLSA PRETA \"MARET\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BOLSA PRETA \"MARET\"","observacaoOficial":""},{"id":"ABTS0216-I061","grupo":"BOX 3","nome":"MANGUEIRA 2 ¹/²\"","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MANGUEIRAS 2 ¹/²\"","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I062","grupo":"BOX 3","nome":"MANGUEIRA 1 ¹/²\"","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 MANGUEIRAS 1 ¹/²\"","observacaoOficial":"","tamanho":"1 ¹/²\""},{"id":"ABTS0216-I063","grupo":"BOX 3","nome":"ADAPTADOR 2 ¹/²\" PARA 1 ¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ADAPTADOR 2 ¹/²\" PARA 1 ¹/²\"","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I064","grupo":"BOX 3","nome":"TAMPÃO DE 1 ¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TAMPÃO DE 1 ¹/²\"","observacaoOficial":"","tamanho":"1 ¹/²\""},{"id":"ABTS0216-I065","grupo":"BOX 4","nome":"ADAPTADOR 5\" ROSQUIÁVEL PARA 2 ¹/²\" TAMBÉM ROSQUIÁVEL (ROSCA FINA) NÃO SERVE HIDRANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ADAPTADOR 5\" ROSQUIÁVEL PARA 2 ¹/²\" TAMBÉM ROSQUIÁVEL (ROSCA FINA) NÃO SERVE HIDRANTE.","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I066","grupo":"BOX 5","nome":"CHAVE REGISTRO DE HIDRANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE REGISTRO DE HIDRANTE","observacaoOficial":""},{"id":"ABTS0216-I067","grupo":"BOX 5","nome":"MANGUEIRA 2 ¹/²\" 5M EXCLUSIVA PARA ABASTECIMENTO HIDR","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MANGUEIRA 2 ¹/²\" 5M EXCLUSIVA PARA ABASTECIMENTO HIDR.","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I068","grupo":"BOX 5","nome":"CHAVE TAMPÃO DE HIDRANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE TAMPÃO DE HIDRANTE","observacaoOficial":""},{"id":"ABTS0216-I069","grupo":"BOX 5","nome":"ADAPTADOR 2 ¹/²\" COM ROSCA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ADAPTADOR 2 ¹/²\" COM ROSCA","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I070","grupo":"BOX 6","nome":"CILINDROS MSA RESERVA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CILINDROS MSA RESERVA","observacaoOficial":"","marca":"MSA"},{"id":"ABTS0216-I071","grupo":"BOX 6","nome":"CILINDROS SCOTT RESERVA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CILINDROS SCOTT RESERVA","observacaoOficial":"","marca":"SCOTT"},{"id":"ABTS0216-I072","grupo":"BOX 6","nome":"EPR(S) SCOTT COM MÁSCARA E CARONA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 EPR(S) SCOTT COM MÁSCARA E CARONA","observacaoOficial":"","marca":"SCOTT"},{"id":"ABTS0216-I073","grupo":"BOX 7","nome":"PATESCA PARA CABO DE AÇO (CAIXA PRÓPRIA)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PATESCA PARA CABO DE AÇO (CAIXA PRÓPRIA)","observacaoOficial":""},{"id":"ABTS0216-I074","grupo":"BOX 7","nome":"TAMPÃO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TAMPÃO","observacaoOficial":""},{"id":"ABTS0216-I075","grupo":"BOX 7","nome":"EXTINTORES","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 EXTINTORES","observacaoOficial":""},{"id":"ABTS0216-I076","grupo":"BOX 7","nome":"SOPRADOR","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 SOPRADOR","observacaoOficial":""},{"id":"ABTS0216-I077","grupo":"BOX 7","nome":"MANGUEIRA DE 1 ¹/²\"","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MANGUEIRAS DE 1 ¹/²\"","observacaoOficial":"","tamanho":"1 ¹/²\""},{"id":"ABTS0216-I078","grupo":"BOX 7","nome":"CONE SINALIZAÇÃO","quantidade":6,"revisao":"EXTRAÍDO","origem":"6 CONES SINALIZAÇÃO","observacaoOficial":""},{"id":"ABTS0216-I079","grupo":"BOX 7","nome":"MANGUEIRA DE 2 ¹/²\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MANGUEIRA DE 2 ¹/²\"","observacaoOficial":"","tamanho":"2 ¹/²\""},{"id":"ABTS0216-I080","grupo":"BOX 7","nome":"PINÇA CAPTURA CERPENTES","quantidade":1,"revisao":"REVISAR","origem":"1 PINÇA CAPTURA CERPENTES","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"ABTS0216-I081","grupo":"BOX 8","nome":"BALDA PARA TRANSPORTE DE ANIMAIS","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 BALDA PARA TRANSPORTE DE ANIMAIS","observacaoOficial":""},{"id":"ABTS0216-I082","grupo":"BOX SUPERIOR","nome":"SACOS SERRAGEM","quantidade":3,"revisao":"REVISAR","origem":"3 SACOS SERRAGEM","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I083","grupo":"BOX SUPERIOR","nome":"BASTÃO ISOLADO","quantidade":1,"revisao":"REVISAR","origem":"1 BASTÃO ISOLADO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I084","grupo":"BOX SUPERIOR","nome":"PÁ DE BICO","quantidade":1,"revisao":"REVISAR","origem":"1 PÁ DE BICO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I085","grupo":"BOX SUPERIOR","nome":"PÁ DE CAMPANHA","quantidade":1,"revisao":"REVISAR","origem":"1 PÁ DE CAMPANHA","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I086","grupo":"BOX SUPERIOR","nome":"ENXADÃO","quantidade":1,"revisao":"REVISAR","origem":"1 ENXADÃO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I087","grupo":"BOX SUPERIOR","nome":"ENXADA","quantidade":1,"revisao":"REVISAR","origem":"1 ENXADA","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I088","grupo":"BOX SUPERIOR","nome":"GARFO 4 DENTES","quantidade":1,"revisao":"REVISAR","origem":"1 GARFO 4 DENTES","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I089","grupo":"BOX SUPERIOR","nome":"GARFO 10 DENTES","quantidade":1,"revisao":"REVISAR","origem":"1 GARFO 10 DENTES","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I090","grupo":"BOX SUPERIOR","nome":"GADANHOS","quantidade":2,"revisao":"REVISAR","origem":"2 GADANHOS","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I091","grupo":"BOX SUPERIOR","nome":"FOICE","quantidade":1,"revisao":"REVISAR","origem":"1 FOICE","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I092","grupo":"BOX SUPERIOR","nome":"ALAVANCA CORTE E PONTEIRA","quantidade":1,"revisao":"REVISAR","origem":"1 ALAVANCA CORTE E PONTEIRA","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I093","grupo":"BOX SUPERIOR","nome":"ABAFADORES","quantidade":2,"revisao":"REVISAR","origem":"2 ABAFADORES","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I094","grupo":"BOX SUPERIOR","nome":"CROCK","quantidade":1,"revisao":"REVISAR","origem":"1 CROCK","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I095","grupo":"BOX SUPERIOR","nome":"ESCADA 2 GANCHOS","quantidade":1,"revisao":"REVISAR","origem":"1 ESCADA 2 GANCHOS","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I096","grupo":"BOX SUPERIOR","nome":"ESCADA PROLONGÁVEL","quantidade":1,"revisao":"REVISAR","origem":"1 ESCADA PROLONGÁVEL","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I097","grupo":"BOX SUPERIOR","nome":"PRANCHA RÍGIDA","quantidade":1,"revisao":"REVISAR","origem":"1 PRANCHA RÍGIDA","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I098","grupo":"BOX SUPERIOR","nome":"CHAVE REGISTRO HIDRANTE","quantidade":1,"revisao":"REVISAR","origem":"1 CHAVE REGISTRO HIDRANTE","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I099","grupo":"FERRAMENTAL HOLMATRO","nome":"TESOURA PENTHEON","quantidade":1,"revisao":"REVISAR","origem":"1 TESOURA PENTHEON","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I100","grupo":"FERRAMENTAL HOLMATRO","nome":"EXPANSOR PENTHEON","quantidade":1,"revisao":"REVISAR","origem":"1 EXPANSOR PENTHEON","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ABTS0216-I101","grupo":"FERRAMENTAL HOLMATRO","nome":"MACACO TELESCÓPICO PENTHEON","quantidade":1,"revisao":"REVISAR","origem":"1 MACACO TELESCÓPICO PENTHEON","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"}],"ASL4676":[{"id":"ASL4676-I001","grupo":"MAPA GERAL","nome":"LANTERNA SURVIVOR COM BATERIA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 LANTERNA SURVIVOR COM BATERIA","observacaoOficial":"","marca":"SURVIVOR"},{"id":"ASL4676-I002","grupo":"MAPA GERAL","nome":"DEA PHILIPS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 DEA PHILIPS","observacaoOficial":"","marca":"PHILIPS"},{"id":"ASL4676-I003","grupo":"MAPA GERAL","nome":"MANUAL ABIQUIM","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MANUAL ABIQUIM","observacaoOficial":""},{"id":"ASL4676-I004","grupo":"MAPA GERAL","nome":"ALICATE UNIVERSAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALICATE UNIVERSAL","observacaoOficial":""},{"id":"ASL4676-I005","grupo":"MAPA GERAL","nome":"CHAVE DE FENDA GRANDE","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 CHAVES DE FENDA GRANDE","observacaoOficial":""},{"id":"ASL4676-I006","grupo":"MAPA GERAL","nome":"CHAVE PHILIPS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CHAVE PHILIPS","observacaoOficial":"","marca":"PHILIPS"},{"id":"ASL4676-I007","grupo":"MAPA GERAL","nome":"PUÇA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PUÇA","observacaoOficial":""},{"id":"ASL4676-I008","grupo":"MAPA GERAL","nome":"PRANCHA LONGA (IMOBILIZADOR DE NUCA, CABEÇA E TIRANTES)","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PRANCHA LONGA (IMOBILIZADOR DE NUCA, CABEÇA E TIRANTES)","observacaoOficial":""},{"id":"ASL4676-I009","grupo":"MAPA GERAL","nome":"CONE GRANDE","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 CONES GRANDES","observacaoOficial":""},{"id":"ASL4676-I010","grupo":"MAPA GERAL","nome":"CORTA FRIO 24\"","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORTA FRIO 24\"","observacaoOficial":"","tamanho":"24\""},{"id":"ASL4676-I011","grupo":"MAPA GERAL","nome":"ENFORCADORES","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ENFORCADORES","observacaoOficial":""},{"id":"ASL4676-I012","grupo":"MAPA GERAL","nome":"ALAVANCA PÉ DE CABRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ALAVANCA PÉ DE CABRA","observacaoOficial":""},{"id":"ASL4676-I013","grupo":"MAPA GERAL","nome":"HOOLIGAN","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 HOOLIGAN","observacaoOficial":""},{"id":"ASL4676-I014","grupo":"MAPA GERAL","nome":"ESCADA PROLONGÁVEL DE FIBRA 7,2M COM SAPATA DE BORRACHA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESCADA PROLONGÁVEL DE FIBRA 7,2M COM SAPATA DE BORRACHA","observacaoOficial":"","tamanho":"7,2M"},{"id":"ASL4676-I015","grupo":"MAPA GERAL","nome":"ABAFADORES","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ABAFADORES","observacaoOficial":""},{"id":"ASL4676-I016","grupo":"MAPA GERAL","nome":"PINÇA DE CAPTURA DE SERPENTES","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PINÇA DE CAPTURA DE SERPENTES","observacaoOficial":""},{"id":"ASL4676-I017","grupo":"MAPA GERAL","nome":"TAMBOR PLÁSTICO CAP. ANIMAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TAMBOR PLÁSTICO CAP. ANIMAL","observacaoOficial":""},{"id":"ASL4676-I018","grupo":"MAPA GERAL","nome":"ROUPÕES APICULTOR","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 ROUPÕES APICULTOR","observacaoOficial":""},{"id":"ASL4676-I019","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESTETOSCÓPIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESTETOSCÓPIO","observacaoOficial":""},{"id":"ASL4676-I020","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESFIGMOMANÔMETRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 ESFIGMOMANÔMETRO","observacaoOficial":""},{"id":"ASL4676-I021","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TERMÔMETRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TERMÔMETRO","observacaoOficial":""},{"id":"ASL4676-I022","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TESOURA LISTER","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TESOURA LISTER","observacaoOficial":""},{"id":"ASL4676-I023","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TALA TAMANHO P","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 TALAS \"P\"","observacaoOficial":""},{"id":"ASL4676-I024","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"CAMPO OPERATÓRIO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"CAMPO OPERATÓRIO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I025","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ATADURA (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"ATADURA (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I026","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"MANTA ALUMINIZADA (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"MANTA ALUMINIZADA (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I027","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"GAZE (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"GAZE (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I028","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"SORO FISIOLÓGICO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"SORO FISIOLÓGICO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I029","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESPARADRAPO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"ESPARADRAPO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA"},{"id":"ASL4676-I030","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"KIT PARTO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 KIT PARTO","observacaoOficial":""},{"id":"ASL4676-I031","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"KIT QUEIMADURA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 KIT QUEIMADURA","observacaoOficial":""},{"id":"ASL4676-I032","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"CX DE LUVAS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CX DE LUVAS","observacaoOficial":""},{"id":"ASL4676-I033","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"BVM ADULTO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BVM ADULTO","observacaoOficial":""},{"id":"ASL4676-I034","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"BVM INFANTIL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 BVM INFANTIL","observacaoOficial":""},{"id":"ASL4676-I035","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"COLARES CERVIAIS","quantidade":2,"revisao":"REVISAR","origem":"2 COLARES CERVIAIS","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL"},{"id":"ASL4676-I036","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"POCKET MASK","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POCKET MASK","observacaoOficial":""},{"id":"ASL4676-I037","grupo":"BOLSA SALVAMENTO ALTURA","nome":"FITAS TUBULARES 120 MM","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 FITAS TUBULARES 120 MM","observacaoOficial":"","tamanho":"120 MM"},{"id":"ASL4676-I038","grupo":"BOLSA SALVAMENTO ALTURA","nome":"FITAS TUBULARES 50 MM","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 FITAS TUBULARES 50 MM","observacaoOficial":"","tamanho":"50 MM"},{"id":"ASL4676-I039","grupo":"BOLSA SALVAMENTO ALTURA","nome":"CORDELETES 8 MM","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CORDELETES 8 MM","observacaoOficial":"","tamanho":"8 MM"},{"id":"ASL4676-I040","grupo":"BOLSA SALVAMENTO ALTURA","nome":"CORDELETE 6 MM","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 CORDELETE 6 MM","observacaoOficial":"","tamanho":"6 MM"},{"id":"ASL4676-I041","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO ALUMÍNIO HMS ROSCA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 MOSQUETÕES ALUMÍNIO HMS ROSCA","observacaoOficial":""},{"id":"ASL4676-I042","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO AÇO SIMÉTRICO ROSCA","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 MOSQUETÕES AÇO SIMÉTRICO ROSCA","observacaoOficial":""},{"id":"ASL4676-I043","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO DE AÇO HMS DE ROSCA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MOSQUETÕES DE AÇO HMS DE ROSCA","observacaoOficial":""},{"id":"ASL4676-I044","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO AUTOMÁTICO HMS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MOSQUETÃO AUTOMÁTICO HMS","observacaoOficial":""},{"id":"ASL4676-I045","grupo":"BOLSA SALVAMENTO ALTURA","nome":"TALABARTES POSICIONAMENTO C/ MOSQUETÃO DE AÇO OVAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TALABARTES POSICIONAMENTO C/ MOSQUETÃO DE AÇO OVAL","observacaoOficial":""},{"id":"ASL4676-I046","grupo":"BOLSA SALVAMENTO ALTURA","nome":"TALABARTE \"Y\" ABSORVEDOR 1,30M","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TALABARTE \"Y\" ABSORVEDOR 1,30M","observacaoOficial":"","tamanho":"1,30M"},{"id":"ASL4676-I047","grupo":"BOLSA SALVAMENTO ALTURA","nome":"NÍVEL III C/ MOSQUETÃO DE AÇO OVAL","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 NÍVEL III C/ MOSQUETÃO DE AÇO OVAL","observacaoOficial":""},{"id":"ASL4676-I048","grupo":"BOLSA SALVAMENTO ALTURA","nome":"PROTETORES DE CORDA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PROTETORES DE CORDA","observacaoOficial":""},{"id":"ASL4676-I049","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA TANDEM ALUMÍNIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA TANDEM ALUMÍNIO","observacaoOficial":""},{"id":"ASL4676-I050","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA SIMPLES PLACA OSCILANTE ALUMÍNIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA SIMPLES PLACA OSCILANTE ALUMÍNIO","observacaoOficial":""},{"id":"ASL4676-I051","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA DUPLA ALUMÍNIO OSCILANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA DUPLA ALUMÍNIO OSCILANTE","observacaoOficial":""},{"id":"ASL4676-I052","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIAS SIMPLES FIXA ALUMÍNIO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 POLIAS SIMPLES FIXA ALUMÍNIO","observacaoOficial":""},{"id":"ASL4676-I053","grupo":"BOLSA SALVAMENTO ALTURA","nome":"RIG","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 RIG","observacaoOficial":""},{"id":"ASL4676-I054","grupo":"BOLSA LONA VERDE","nome":"CORDA 40 M","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORDA 40 M","observacaoOficial":"","tamanho":"40 M"},{"id":"ASL4676-I055","grupo":"BOLSA LONA VERDE","nome":"CABO SOLTEIRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CABO SOLTEIRO","observacaoOficial":""},{"id":"ASL4676-I056","grupo":"BOLSA LONA VERDE","nome":"CAPACETE BRANCO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CAPACETE BRANCO","observacaoOficial":""},{"id":"ASL4676-I057","grupo":"BOLSA LONA VERDE","nome":"PAR DE LUVAS VAQUETA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PAR DE LUVAS VAQUETA","observacaoOficial":""},{"id":"ASL4676-I058","grupo":"BOLSA LONA VERDE","nome":"PEÇAS \"8\" ALUMÍNIO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PEÇAS \"8\" ALUMÍNIO","observacaoOficial":"","tamanho":"8\""},{"id":"ASL4676-I059","grupo":"CAIXA PRETA DEWALT","nome":"SERRA SABRE DCS 380-B3 COM 01 BATERIA 20V 4AH","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA SABRE DCS 380-B3 COM 01 BATERIA 20V 4AH","observacaoOficial":"","modelo":"DCS 380-B3"},{"id":"ASL4676-I060","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEXTER 20MM PARA ALVENARIA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEXTER 20MM PARA ALVENARIA","observacaoOficial":"","marca":"DEXTER","tamanho":"20MM"},{"id":"ASL4676-I061","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEWALT 6\" PARA MADEIRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 6\" PARA MADEIRA","observacaoOficial":"","marca":"DEWALT","tamanho":"6\""},{"id":"ASL4676-I062","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEWALT 14\" PARA METAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 14\" PARA METAL","observacaoOficial":"","marca":"DEWALT","tamanho":"14\""},{"id":"ASL4676-I063","grupo":"CAIXA PRETA DEWALT","nome":"BATERIA 20V 4AH RESERVA CARREGADA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 BATERIA 20V 4AH RESERVA CARREGADA","observacaoOficial":""}],"ASF6143":[{"id":"ASF6143-I001","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESTETOSCÓPIO","quantidade":1,"revisao":"REVISAR","origem":"1 ESTETOSCÓPIO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I002","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESFIGMOMANÔMETRO","quantidade":1,"revisao":"REVISAR","origem":"1 ESFIGMOMANÔMETRO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I003","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TERMÔMETRO","quantidade":1,"revisao":"REVISAR","origem":"1 TERMÔMETRO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I004","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TESOURA LISTER","quantidade":1,"revisao":"REVISAR","origem":"1 TESOURA LISTER","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I005","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"TALA TAMANHO P","quantidade":4,"revisao":"REVISAR","origem":"4 TALAS \"P\"","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I006","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"CAMPO OPERATÓRIO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"CAMPO OPERATÓRIO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I007","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ATADURA (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"ATADURA (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I008","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"MANTA ALUMINIZADA (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"MANTA ALUMINIZADA (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I009","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"GAZE (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"GAZE (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I010","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"SORO FISIOLÓGICO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"SORO FISIOLÓGICO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I011","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"ESPARADRAPO (CONSUMO)","quantidade":null,"revisao":"REVISAR","origem":"ESPARADRAPO (CONSUMO)","observacaoOficial":"","alertaImportacao":"QUANTIDADE_NÃO_DEFINIDA; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I012","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"KIT PARTO","quantidade":1,"revisao":"REVISAR","origem":"1 KIT PARTO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I013","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"KIT QUEIMADURA","quantidade":1,"revisao":"REVISAR","origem":"1 KIT QUEIMADURA","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I014","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"CX DE LUVAS","quantidade":1,"revisao":"REVISAR","origem":"1 CX DE LUVAS","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I015","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"BVM ADULTO","quantidade":1,"revisao":"REVISAR","origem":"1 BVM ADULTO","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I016","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"BVM INFANTIL","quantidade":1,"revisao":"REVISAR","origem":"1 BVM INFANTIL","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I017","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"COLARES CERVIAIS","quantidade":2,"revisao":"REVISAR","origem":"2 COLARES CERVIAIS","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I018","grupo":"BOLSA PRIMEIROS SOCORROS","nome":"POCKET MASK","quantidade":1,"revisao":"REVISAR","origem":"1 POCKET MASK","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I019","grupo":"FERRAMENTAL HOLMATRO","nome":"TESOURA PENTHON","quantidade":1,"revisao":"REVISAR","origem":"1 TESOURA PENTHON","observacaoOficial":"","alertaImportacao":"REVISAR_GRAFIA_ORIGINAL; LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I020","grupo":"FERRAMENTAL HOLMATRO","nome":"EXPANSOR PENTHEON","quantidade":1,"revisao":"REVISAR","origem":"1 EXPANSOR PENTHEON","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I021","grupo":"FERRAMENTAL HOLMATRO","nome":"MACACO TELESCÓPICO PENTHEON","quantidade":1,"revisao":"REVISAR","origem":"1 MACACO TELESCÓPICO PENTHEON","observacaoOficial":"","alertaImportacao":"LAYOUT_SOBREPOSTO_NO_PDF"},{"id":"ASF6143-I022","grupo":"BOLSA SALVAMENTO ALTURA","nome":"FITAS TUBULARES 120 MM","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 FITAS TUBULARES 120 MM","observacaoOficial":"","tamanho":"120 MM"},{"id":"ASF6143-I023","grupo":"BOLSA SALVAMENTO ALTURA","nome":"FITAS TUBULARES 50 MM","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 FITAS TUBULARES 50 MM","observacaoOficial":"","tamanho":"50 MM"},{"id":"ASF6143-I024","grupo":"BOLSA SALVAMENTO ALTURA","nome":"CORDELETES 8 MM","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 CORDELETES 8 MM","observacaoOficial":"","tamanho":"8 MM"},{"id":"ASF6143-I025","grupo":"BOLSA SALVAMENTO ALTURA","nome":"CORDELETE 6 MM","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 CORDELETE 6 MM","observacaoOficial":"","tamanho":"6 MM"},{"id":"ASF6143-I026","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO ALUMÍNIO HMS ROSCA","quantidade":3,"revisao":"EXTRAÍDO","origem":"3 MOSQUETÕES ALUMÍNIO HMS ROSCA","observacaoOficial":""},{"id":"ASF6143-I027","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO AÇO SIMÉTRICO ROSCA","quantidade":4,"revisao":"EXTRAÍDO","origem":"4 MOSQUETÕES AÇO SIMÉTRICO ROSCA","observacaoOficial":""},{"id":"ASF6143-I028","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO DE AÇO HMS DE ROSCA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 MOSQUETÕES DE AÇO HMS DE ROSCA","observacaoOficial":""},{"id":"ASF6143-I029","grupo":"BOLSA SALVAMENTO ALTURA","nome":"MOSQUETÃO AUTOMÁTICO HMS","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 MOSQUETÃO AUTOMÁTICO HMS","observacaoOficial":""},{"id":"ASF6143-I030","grupo":"BOLSA SALVAMENTO ALTURA","nome":"TALABARTES POSICIONAMENTO C/ MOSQUETÃO DE AÇO OVAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TALABARTES POSICIONAMENTO C/ MOSQUETÃO DE AÇO OVAL","observacaoOficial":""},{"id":"ASF6143-I031","grupo":"BOLSA SALVAMENTO ALTURA","nome":"TALABARTE \"Y\" ABSORVEDOR 1,30M","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 TALABARTE \"Y\" ABSORVEDOR 1,30M","observacaoOficial":"","tamanho":"1,30M"},{"id":"ASF6143-I032","grupo":"BOLSA SALVAMENTO ALTURA","nome":"NÍVEL III C/ MOSQUETÃO DE AÇO OVAL","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 NÍVEL III C/ MOSQUETÃO DE AÇO OVAL","observacaoOficial":""},{"id":"ASF6143-I033","grupo":"BOLSA SALVAMENTO ALTURA","nome":"PROTETORES DE CORDA","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PROTETORES DE CORDA","observacaoOficial":""},{"id":"ASF6143-I034","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA TANDEM ALUMÍNIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA TANDEM ALUMÍNIO","observacaoOficial":""},{"id":"ASF6143-I035","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA SIMPLES PLACA OSCILANTE ALUMÍNIO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA SIMPLES PLACA OSCILANTE ALUMÍNIO","observacaoOficial":""},{"id":"ASF6143-I036","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIA DUPLA ALUMÍNIO OSCILANTE","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 POLIA DUPLA ALUMÍNIO OSCILANTE","observacaoOficial":""},{"id":"ASF6143-I037","grupo":"BOLSA SALVAMENTO ALTURA","nome":"POLIAS SIMPLES FIXA ALUMÍNIO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 POLIAS SIMPLES FIXA ALUMÍNIO","observacaoOficial":""},{"id":"ASF6143-I038","grupo":"BOLSA SALVAMENTO ALTURA","nome":"RIG","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 RIG","observacaoOficial":""},{"id":"ASF6143-I039","grupo":"BOLSA LONA VERDE","nome":"CORDA 40 M","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CORDA 40 M","observacaoOficial":"","tamanho":"40 M"},{"id":"ASF6143-I040","grupo":"BOLSA LONA VERDE","nome":"CABO SOLTEIRO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CABO SOLTEIRO","observacaoOficial":""},{"id":"ASF6143-I041","grupo":"BOLSA LONA VERDE","nome":"CAPACETE BRANCO","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 CAPACETE BRANCO","observacaoOficial":""},{"id":"ASF6143-I042","grupo":"BOLSA LONA VERDE","nome":"PAR DE LUVAS VAQUETA","quantidade":1,"revisao":"EXTRAÍDO","origem":"1 PAR DE LUVAS VAQUETA","observacaoOficial":""},{"id":"ASF6143-I043","grupo":"BOLSA LONA VERDE","nome":"PEÇAS \"8\" ALUMÍNIO","quantidade":2,"revisao":"EXTRAÍDO","origem":"2 PEÇAS \"8\" ALUMÍNIO","observacaoOficial":"","tamanho":"8\""},{"id":"ASF6143-I044","grupo":"CAIXA PRETA DEWALT","nome":"SERRA SABRE DCS 380-B3 COM 01 BATERIA 20V 4AH","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA SABRE DCS 380-B3 COM 01 BATERIA 20V 4AH","observacaoOficial":"","modelo":"DCS 380-B3"},{"id":"ASF6143-I045","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEXTER 20MM PARA ALVENARIA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEXTER 20MM PARA ALVENARIA","observacaoOficial":"","marca":"DEXTER","tamanho":"20MM"},{"id":"ASF6143-I046","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEWALT 6\" PARA MADEIRA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 6\" PARA MADEIRA","observacaoOficial":"","marca":"DEWALT","tamanho":"6\""},{"id":"ASF6143-I047","grupo":"CAIXA PRETA DEWALT","nome":"SERRA DEWALT 14\" PARA METAL","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 SERRA DEWALT 14\" PARA METAL","observacaoOficial":"","marca":"DEWALT","tamanho":"14\""},{"id":"ASF6143-I048","grupo":"CAIXA PRETA DEWALT","nome":"BATERIA 20V 4AH RESERVA CARREGADA","quantidade":1,"revisao":"EXTRAÍDO","origem":"01 BATERIA 20V 4AH RESERVA CARREGADA","observacaoOficial":""}]};

```

## Catalogo.txt

SHA-256 do original: f5da3df4532d218ee024b8cd593125833953c68f9ae7feb13780ddaa67f0b0d3

```javascript

/**
 * P036 — Gestão administrativa do mapa de materiais, sem alteração destrutiva.
 * Alterações de catálogo criam uma nova versão completa (snapshot) da unidade.
 * Não opera sobre a lista de verificações mecânicas de viaturas.
 */
function p036Unidade_(p) {
  const unidade=mc035Unidade_(p&&p.unidade);
  if(!mc035Habilitado_(unidade)) throw mcErro_('Mapa de materiais ainda não instalado.');
  return unidade;
}
function p036Ativo_(item){return String(item.ativo||'SIM')!=='NAO';}
function p036Listar_(p){
  const unidade=p036Unidade_(p),versao=mcUltimaVersao_(unidade);
  return {unidade:unidade,versao:{id:versao.id,numero:versao.numero},
    grupos:p036Grupos_(unidade,versao.itens),
    itens:versao.itens.map(i=>({id:i.id,grupo:i.grupo,nome:i.nome,quantidade:i.quantidade,
      marca:i.marca||'',modelo:i.modelo||'',tamanho:i.tamanho||'',patrimonio:i.patrimonio||'',tipoControle:i.tipoControle||'',
      revisao:i.revisao||'',nomeRevisto:i.nomeRevisto===true,ativo:p036Ativo_(i),oculto:i.oculto===true,
       conjuntoId:i.conjuntoId||'',ehConjunto:i.ehConjunto===true,componentesConjunto:i.componentesConjunto||[],
      origem:i.descricaoOriginal||i.origem||'',alertaImportacao:i.alertaImportacao||''})),
    pendentes:mcPendentes_(unidade).map(x=>x.item_id)};
}
function p036Campo_(p,key,max,obrigatorio){return mcValidarTexto_(p[key],max,!!obrigatorio);}
function p036Quantidade_(p){
  if(p.quantidade===undefined || p.quantidade===null || String(p.quantidade).trim()==='')return null;
  return mcNumero_(p.quantidade,false);
}
function p036Publicar_(unidade,versao,itens,evento,entidadeId,antes,depois){
  // Sheets aceita células grandes, mas impomos margem inferior ao limite de 50.000 caracteres.
  const snapshot_json=JSON.stringify(itens);
  if(snapshot_json.length>45000)throw mcErro_('Mapa muito extenso para uma versão. Não foi realizada alteração.');
  const novo={id:mcUid_('VER'),unidade:unidade,numero:versao.numero+1,criado_em:mcData_(),
    autor:'ADMIN_CATALOGO_P036',alteracao_id:'',snapshot_json:snapshot_json};
  mcInserir_('VERSOES',novo); // Somente após a escrita completa a versão fica vigente.
  try{mcAudit_(evento,'MATERIAL',entidadeId,'ADMIN',{unidade:unidade,
    versaoAnterior:versao.id,versaoNova:novo.id,antes:antes,depois:depois});}
  catch(e){console.error('P036: versão gravada; falha na auditoria complementar',e);}
  return {unidade:unidade,versaoId:novo.id,numero:novo.numero};
}
function p036Salvar_(p){
  const unidade=p036Unidade_(p),id=p036Campo_(p,'id',120,false);
  const nome=p036Campo_(p,'nome',160,true),grupo=p036Campo_(p,'grupo',110,true);
  if(!p036Grupos_(unidade,mcUltimaVersao_(unidade).itens).includes(grupo))
    throw mcErro_('Compartimento não cadastrado. Crie-o antes de salvar o material.');
  const quantidade=p036Quantidade_(p);
  const marca=p036Campo_(p,'marca',100,false),modelo=p036Campo_(p,'modelo',100,false);
  const tamanho=p036Campo_(p,'tamanho',80,false),patrimonio=p036Campo_(p,'patrimonio',100,false);
   const revisar=p.revisado===true;
   // P050: consumo e um tipo explicito, nunca inferido pela quantidade vazia.
   // Ausencia da propriedade conserva o tipo anterior em clientes legados.
   if(p.consumo!==undefined&&typeof p.consumo!=='boolean')throw mcErro_('Indicador de material de consumo invalido.');
   if(p.consumo===true&&quantidade!==null)throw mcErro_('Material de consumo nao deve ter quantidade prevista.');
   const ehConjunto=p.ehConjunto===true,conjuntoId=mcValidarTexto_(p.conjuntoId,120,false);
   const componentes=Array.isArray(p.componentesConjunto)?p.componentesConjunto.map(x=>mcValidarTexto_(x,180,true)):null;
   if(componentes&&componentes.length>40)throw mcErro_('Máximo 40 componentes textuais por conjunto.');
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('Mapa atualizado por outro usuário. Reabra o cadastro antes de salvar.');
    const itens=JSON.parse(JSON.stringify(versao.itens));
    const atual=id?itens.find(x=>x.id===id):null;
    if(id&&(!atual||!p036Ativo_(atual)))throw mcErro_('Material não encontrado ou desativado.');
    if(atual&&mcPendentes_(unidade).some(x=>x.item_id===atual.id))
      throw mcErro_('Este material possui alteração pendente. Analise a pendência antes de editar o cadastro.');
    const antes=atual?JSON.parse(JSON.stringify(atual)):null;
    const alvo=atual||{id:mcUid_('ITEM'),tipo:'MATERIAL',ativo:'SIM',origem:'CADASTRO_ADMINISTRATIVO_P036',
      observacaoOficial:'',condicao:'SEM_REGISTRO',ordem:itens.length+1};
     const tipoControle=p.consumo===undefined?String(alvo.tipoControle||''):(p.consumo?'CONSUMO':'');
     if(ehConjunto&&tipoControle==='CONSUMO')throw mcErro_('Um conjunto nao pode ser classificado como material de consumo.');
     if(tipoControle==='CONSUMO'&&quantidade!==null)throw mcErro_('Material de consumo nao deve ter quantidade prevista.');
     if(ehConjunto&&conjuntoId)throw mcErro_('Um conjunto não pode pertencer a outro conjunto.');
     if(!ehConjunto&&itens.some(x=>String(x.conjuntoId||'')===String(alvo.id)))throw mcErro_('Este conjunto possui materiais. Desvincule-os primeiro.');
     // P049: não permitir transformar um conjunto legado textual em material
     // avulso sem antes converter/revisar sua composição; isso poderia ocultar
     // componentes que só existem no snapshot como texto.
     if(atual&&antes.ehConjunto===true&&!ehConjunto&&
        Array.isArray(antes.componentesConjunto)&&antes.componentesConjunto.length)
       throw mcErro_('Este conjunto possui componentes históricos em texto. Converta-os com segurança antes de retirar o tipo conjunto.');
     Object.assign(alvo,{nome,grupo,quantidade,marca,modelo,tamanho,patrimonio,tipoControle,ehConjunto,conjuntoId,
       ...(componentes!==null?{componentesConjunto:componentes}:{}),
      nomeRevisto:true,revisao:revisar?'REVISADO_ADMIN':(atual?(atual.revisao||'REVISAR'):'REVISAR')});
    if(atual&&JSON.stringify(antes)===JSON.stringify(alvo))throw mcErro_('Nenhum dado foi alterado neste material.');
    if(!atual)itens.push(alvo);
    // Ao mover o conjunto para outra área, levar todos os componentes vinculados.
    if(atual&&ehConjunto&&String(antes.grupo)!==String(grupo))
      itens.filter(x=>String(x.conjuntoId||'')===String(alvo.id)).forEach(x=>x.grupo=grupo);
    p048ValidarVinculos_(itens);
    return p036Publicar_(unidade,versao,itens,atual?'CATALOGO_MATERIAL_EDITADO':'CATALOGO_MATERIAL_CRIADO',
      alvo.id,antes,alvo);
  });
}
function p036Status_(p){
  const unidade=p036Unidade_(p),id=p036Campo_(p,'id',120,true),ativar=p.ativar===true;
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('Mapa atualizado. Reabra o cadastro.');
    const itens=JSON.parse(JSON.stringify(versao.itens)),alvo=itens.find(x=>x.id===id);
    if(!alvo)throw mcErro_('Material não encontrado.');
    if(alvo.oculto===true)throw mcErro_('Material ocultado definitivamente da administração.');
    if(p036Ativo_(alvo)===ativar)throw mcErro_('O material já está nessa situação.');
    if(!ativar&&mcPendentes_(unidade).some(x=>x.item_id===id))
      throw mcErro_('Resolva primeiro a alteração pendente deste material.');
     if(!ativar&&itens.some(x=>String(x.conjuntoId||'')===id&&p036Ativo_(x)))
       throw mcErro_('Conjunto tem componentes ativos. Retire ou mova os componentes antes de desativar.');
     const antes={id:alvo.id,ativo:p036Ativo_(alvo)};
    alvo.ativo=ativar?'SIM':'NAO';
    return p036Publicar_(unidade,versao,itens,ativar?'CATALOGO_MATERIAL_REATIVADO':'CATALOGO_MATERIAL_DESATIVADO',
      alvo.id,antes,{id:alvo.id,ativo:ativar});
  });
}
/** P051 — Ocultar da lista administrativa um material JA DESATIVADO.
 * Preserva nome, ID, fotografias, auditoria e todas as versoes anteriores.
 * O marcador oculto fica somente no snapshot vigente; nenhuma aba nova.
 */
function p051OcultarMaterial_(p){
  const unidade=p036Unidade_(p),id=p036Campo_(p,'id',120,true);
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==String(versao.id))throw mcErro_('Mapa atualizado por outra sessão. Atualize a lista.');
    const itens=JSON.parse(JSON.stringify(versao.itens));
    const alvo=itens.find(x=>String(x.id)===id);
    if(!alvo)throw mcErro_('Material inexistente.');
    if(p036Ativo_(alvo))throw mcErro_('Desative o material antes de ocultar.');
    if(alvo.oculto===true)throw mcErro_('Material ja ocultado.');
    if(mcPendentes_(unidade).some(x=>String(x.item_id)===id))
      throw mcErro_('Material com pendencia; analise antes de ocultar.');
    // P051-R1: um componente oculto não pode mais ser selecionado no gerenciador.
    // Ao ocultá-lo, desvincular do conjunto na MESMA versão do mapa.
    // Para conjuntos já desativados com componentes anteriormente ocultos,
    // desvincular automaticamente os membros inativos que ficaram presos.
    // Nenhum componente ativo pode ser desligado desta forma.
    const vinculados=itens.filter(x=>String(x.conjuntoId||'')===id);
    if(vinculados.some(x=>p036Ativo_(x)))
      throw mcErro_('Este conjunto ainda possui componentes ativos. Desvincule-os antes de ocultar.');
    const conjuntoAnterior=String(alvo.conjuntoId||'');
    const membrosDesvinculados=vinculados.map(x=>({id:x.id,nome:x.nome,oculto:x.oculto===true}));
    if(conjuntoAnterior)delete alvo.conjuntoId;
    vinculados.forEach(x=>delete x.conjuntoId);
    const antes={id:alvo.id,nome:alvo.nome,ativo:alvo.ativo,oculto:false,
      conjuntoId:conjuntoAnterior,componentesVinculados:membrosDesvinculados};
    alvo.oculto=true;
    return p036Publicar_(unidade,versao,itens,'P051_MATERIAL_OCULTADO',id,antes,
      {id:alvo.id,nome:alvo.nome,ativo:alvo.ativo,oculto:true,
       conjuntoId:'',componentesDesvinculados:membrosDesvinculados.map(x=>x.id)});
  });
}
function p036RenomearGrupo_(p){
  const unidade=p036Unidade_(p),antigo=p036Campo_(p,'antigo',110,true),novo=p036Campo_(p,'novo',110,true);
  if(antigo===novo)throw mcErro_('O nome do compartimento não mudou.');
  if(novo.toLocaleUpperCase('pt-BR')===antigo.toLocaleUpperCase('pt-BR'))throw mcErro_('Apenas alteração de caixa não é permitida.');
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('Mapa atualizado. Reabra o cadastro.');
    const itens=JSON.parse(JSON.stringify(versao.itens));
    const afetados=itens.filter(x=>x.grupo===antigo);
    const grupos=p036Grupos_(unidade,itens);
    if(!grupos.includes(antigo))throw mcErro_('Compartimento não encontrado.');
    if(grupos.some(g=>g.toLocaleUpperCase('pt-BR')===novo.toLocaleUpperCase('pt-BR')))
      throw mcErro_('Já existe compartimento com esse nome.');
    if(afetados.some(x=>mcPendentes_(unidade).some(a=>a.item_id===x.id)))
      throw mcErro_('Há pendência neste compartimento. Analise-a antes de renomear.');
    afetados.forEach(x=>x.grupo=novo);
     p048ValidarVinculos_(itens);
    const res=p036Publicar_(unidade,versao,itens,'CATALOGO_COMPARTIMENTO_RENOMEADO',antigo,
      {grupo:antigo,quantidadeItens:afetados.length},{grupo:novo,quantidadeItens:afetados.length});
    // Extras só armazenam grupos criados manualmente, inclusive vazios.
    const extras=p036Extras_(unidade);
    if(extras.includes(antigo))p036GravarExtras_(unidade,extras.map(g=>g===antigo?novo:g));
    return res;
  });
}

/** P036-R1 — compartimentos vazios guardados na CONFIG existente.
 * Os grupos em uso continuam derivados do snapshot, sem modificar itens antigos.
 * Inclusão/remoção de compartimento vazio não muda versão de materiais;
 * auditoria registra o evento. Alterações de itens continuam versionadas.
 */
function p036GruposChave_(unidade){return 'P036_COMPARTIMENTOS_'+unidade;}
function p036Extras_(unidade){
  const chave=p036GruposChave_(unidade);
  const regs=mcRegistros_('CONFIG').filter(x=>String(x.chave)===chave);
  if(!regs.length)return [];
  try{const lista=JSON.parse(String(regs[regs.length-1].valor||'[]'));
    return Array.isArray(lista)?lista.filter(s=>typeof s==='string'&&s.trim()).map(s=>s.trim()):[];
  }catch(e){throw mcErro_('Cadastro de compartimentos inconsistente. Contate o administrador.');}
}
function p036Grupos_(unidade,itens){
  const all=[...new Set([...(itens||[]).map(i=>String(i.grupo||'').trim()).filter(Boolean),...p036Extras_(unidade)])];
  return all;
}
function p036GravarExtras_(unidade,nomes){
  const chave=p036GruposChave_(unidade);
  const todos=mcRegistros_('CONFIG').filter(x=>String(x.chave)===chave);
  const payload={chave:chave,valor:JSON.stringify([...new Set(nomes)])};
  if(todos.length)mcAtualizar_('CONFIG',todos[todos.length-1],payload);
  else mcInserir_('CONFIG',payload);
}
function p036CriarGrupo_(p){
  const unidade=p036Unidade_(p),nome=p036Campo_(p,'nome',110,true);
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('Mapa atualizado. Reabra o cadastro.');
    const grupos=p036Grupos_(unidade,versao.itens);
    if(grupos.some(g=>g.toLocaleUpperCase('pt-BR')===nome.toLocaleUpperCase('pt-BR')))
      throw mcErro_('Compartimento já cadastrado.');
    p036GravarExtras_(unidade,[...p036Extras_(unidade),nome]);
    mcAudit_('CATALOGO_COMPARTIMENTO_CRIADO','COMPARTIMENTO',nome,'ADMIN',{unidade:unidade,nome:nome,versaoMapa:versao.id});
    return {nome:nome,versaoId:versao.id,numero:versao.numero};
  });
}
function p036RemoverGrupo_(p){
  const unidade=p036Unidade_(p),nome=p036Campo_(p,'nome',110,true);
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('Mapa atualizado. Reabra o cadastro.');
    const grupos=p036Grupos_(unidade,versao.itens);
    if(!grupos.includes(nome))throw mcErro_('Compartimento não encontrado.');
    if(versao.itens.some(i=>String(i.grupo)===nome))
      throw mcErro_('Há materiais vinculados a este compartimento (inclusive desativados). Mova-os antes de removê-lo.');
    const extras=p036Extras_(unidade);
    p036GravarExtras_(unidade,extras.filter(g=>g!==nome));
    mcAudit_('CATALOGO_COMPARTIMENTO_REMOVIDO','COMPARTIMENTO',nome,'ADMIN',{unidade:unidade,nome:nome,versaoMapa:versao.id});
    return {nome:nome,versaoId:versao.id,numero:versao.numero};
  });
}

/** P059 — conversão controlada de componentes textuais da exportação fornecida. */
const P059_COMPONENTES = [
  {
    "unidade": "ABTS0216",
    "pai": "ABTS0216-I010",
    "nome": "MACA ENVELOPE (CONJUNTO DE RESGATE)",
    "grupo": "BOX 1 (LADO ESQUERDO DA VTR)",
    "textos": [
      "01 × MOSQUETÃO DE AÇO NFPA 45 kN",
      "02 × FITA DE IÇAMENTO",
      "04 × ALÇA DE TRANSPORTE",
      "01 × CORDA DE 12 m"
    ]
  },
  {
    "unidade": "ABTS0216",
    "pai": "ABTS0216-I011",
    "nome": "BOLSA DE ATENDIMENTO PRÉ-HOSPITALAR (CONJUNTO)",
    "grupo": "BOX 2",
    "textos": [
      "01 × TESOURA LISTER",
      "01 × ESTETOSCÓPIO",
      "01 × ESFIGMOMANÔMETRO",
      "01 × COLAR CERVICAL",
      "03 × BVM (ADULTO, CRIANÇA E BEBÊ)",
      "01 × KIT DE PARTO",
      "04 × TALA TAMANHO P",
      "05 × CÂNULA",
      "01 × CAIXA DE LUVAS",
      "ATADURA (CONSUMO)",
      "MANTA ALUMINIZADA (CONSUMO)",
      "SORO (CONSUMO)",
      "GAZE (CONSUMO)",
      "CAMPO OPERATÓRIO (CONSUMO)"
    ]
  },
  {
    "unidade": "UR3579",
    "pai": "UR3579-I018",
    "nome": "BOLSA COM CILINDRO DE OXIGÊNIO (CONJUNTO)",
    "grupo": "BOX 6",
    "textos": [
      "MANÔMETRO",
      "FLUXÔMETRO",
      "MANGUEIRA DE LÁTEX"
    ]
  },
  {
    "unidade": "SAO",
    "pai": "SAO-I026",
    "nome": "CAIXA PRETA/CINZA COM EQUIPAMENTO DE MERGULHO (CONJUNTO)",
    "grupo": "PRATELEIRA 3",
    "textos": [
      "01 × MÁSCARA FULL FACE COM BOLSA",
      "01 × VÁLVULA DE DEMANDA PARA FULL FACE",
      "02 × BUDDY FHONE (GRAFIA A CONFERIR)",
      "01 × SISTEMA DE COMUNICAÇÃO SUBAQUÁTICO OTS COM PTT",
      "01 × PROFUNDÍMETRO DE PULSO"
    ]
  },
  {
    "unidade": "SAO",
    "pai": "SAO-I027",
    "nome": "CAIXA MSA COM EQUIPAMENTO DE MERGULHO (CONJUNTO)",
    "grupo": "PRATELEIRA 3",
    "textos": [
      "04 × OCTOPUS COMPLETO",
      "01 × FACA DE MERGULHO",
      "04 × MOSQUETÃO OVAL DE AÇO",
      "03 × FITA SOLTEIRA"
    ]
  },
  {
    "unidade": "SAO",
    "pai": "SAO-I054",
    "nome": "CAIXA DE EQUIPAMENTOS PARA CORTE DE ÁRVORE (CONJUNTO)",
    "grupo": "PRATELEIRA 4",
    "textos": [
      "03 × CORDA DE 30 m",
      "02 × CORDA DE 10 m",
      "04 × CABO SOLTEIRO",
      "06 × FITA SOLTEIRA",
      "01 × POLIA SIMPLES FIXA",
      "01 × POLIA DE PLACA MÓVEL",
      "02 × FREIO OITO",
      "02 × MOSQUETÃO DE DURALUMÍNIO",
      "04 × MOSQUETÃO HMS DE AÇO",
      "02 × MOSQUETÃO OVAL DE AÇO",
      "06 × CORDELETE DE 6 mm",
      "01 × ARGOLA PARA ESTROPO",
      "01 × SERRA DE MÃO",
      "01 × LONA"
    ]
  },
  {
    "unidade": "SAO",
    "pai": "SAO-I055",
    "nome": "CAIXA DE FERRAMENTAS (CONJUNTO)",
    "grupo": "PRATELEIRA 4",
    "textos": [
      "01 × MARTELO",
      "01 × MARTELO DE BORRACHA",
      "01 × GRIFO DE 35 mm",
      "01 × CHAVE INGLESA GEDORE DE 4\" (MARCA A CONFERIR)",
      "01 × ARCO DE SERRA COM SERRA",
      "01 × JOGO COM 8 CHAVES FIXAS (6 A 22 mm)",
      "05 × ALICATE (UNIVERSAL, BICO, CORTE 90°, CORTE 45° E PRESSÃO)",
      "03 × CHAVE DE FENDA (G, M E P)",
      "02 × CHAVE PHILLIPS (G E M)"
    ]
  },
  {
    "unidade": "SAO",
    "pai": "SAO-I056",
    "nome": "CAIXA PRETA COM FERRAMENTAS (CONJUNTO)",
    "grupo": "PRATELEIRA 4",
    "textos": [
      "01 × MINIRRETÍFICA",
      "02 × ALICATE PARA RETIRADA DE ANEL",
      "01 × ALICATE DE CORTE 90°",
      "01 × ALICATE DE CORTE LOTUS",
      "02 × PROTETOR (TIPO NÃO INFORMADO)",
      "01 × CHAVE FIXA",
      "01 × EXTENSOR"
    ]
  }
];
function p059ExigirEditor_(){
  const a=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  const e=String(Session.getEffectiveUser().getEmail()||'').toLowerCase();
  if(!a||a!==e)throw mcErro_('Execute esta manutenção diretamente no editor Apps Script com a conta proprietária.');
}
function p059ComponenteDados_(texto){
  const raw=String(texto).trim(),m=raw.match(/^(\d+)\s*[×x]\s*(.+)$/i);
  let nome=(m?m[2]:raw).trim(),quantidade=m?Number(m[1]):null;
  const consumo=/\s*\(CONSUMO\)$/i.test(nome);
  if(consumo){if(m)throw mcErro_('Consumo com quantidade explícita: revisar '+raw);nome=nome.replace(/\s*\(CONSUMO\)$/i,'').trim();}
  if(!nome||nome.length>160||quantidade!==null&&(!Number.isSafeInteger(quantidade)||quantidade<0||quantidade>99999))throw mcErro_('Componente inválido: '+raw);
  return {nome:nome.toLocaleUpperCase('pt-BR'),quantidade,tipoControle:consumo?'CONSUMO':''};
}
function p059ComponenteId_(pai,indice){return 'ITEM-P059-'+mcHash_(pai+'|'+indice).slice(0,20).toUpperCase();}
function p059ComponenteNorm_(s){return String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleUpperCase('pt-BR');}
function p059PlanoComponentes_(){
  const escolha=String(PropertiesService.getScriptProperties().getProperty('P059_MARTELO')||'PENDENTE');
  if(!['PENDENTE','MESMO','SEPARADO'].includes(escolha))throw mcErro_('P059_MARTELO deve ser MESMO, SEPARADO ou ausente.');
  const grupos=new Map(),avisos=[],acoes=[],bloqueios=[];
  const estabilidade=p057VerificarEstabilidade_();
  if(Object.values(estabilidade).some(Number))throw mcErro_('Há operações incompletas: '+JSON.stringify(estabilidade));
  const locais=p055Localizacao_(),globalIds=new Set();
  const ultimas={};mcRegistros_('VERSOES').forEach(v=>ultimas[String(v.unidade)]=v);
  Object.values(ultimas).forEach(v=>JSON.parse(String(v.snapshot_json)).forEach(it=>{
    if(globalIds.has(String(it.id)))throw mcErro_('ID duplicado entre mapas vigentes: '+it.id);
    globalIds.add(String(it.id));
  }));
  for(const spec of P059_COMPONENTES){
    const u=spec.unidade;
    if(!grupos.has(u)){
      p053GarantirUnidadeConsistente_(u);p055VerificarParciais_([u]);
      const v=mcUltimaVersao_(u),itens=JSON.parse(JSON.stringify(v.itens));
      grupos.set(u,{unidade:u,versao:v,itens,acoes:[],pendentes:mcPendentes_(u),acautelados:p052Abertos_(u)});
    }
    const g=grupos.get(u),pai=g.itens.find(x=>String(x.id)===spec.pai);
    if(!pai||!p036Ativo_(pai)||pai.oculto===true||(pai.ehConjunto!==true&&spec.pai!=='UR3579-I018')||pai.conjuntoId||pai.grupo!==spec.grupo||Number(pai.quantidade)!==1){bloqueios.push(spec.pai+': conjunto ausente ou modificado desde a exportação.');continue;}
    const textos=Array.isArray(pai.componentesConjunto)?pai.componentesConjunto:[];
    if(!textos.length)continue; // já convertido ou revisado: nunca recriar texto removido
    const indices=textos.map(t=>spec.textos.indexOf(t));
    if(indices.some(i=>i<0)||new Set(indices).size!==indices.length||indices.some((v,i)=>i&&v<=indices[i-1])){bloqueios.push(spec.pai+': composição textual diverge da referência.');continue;}
    const filhos=g.itens.filter(x=>String(x.conjuntoId||'')===spec.pai),permitidos=new Set(spec.textos.map((_,i)=>p059ComponenteId_(spec.pai,i)));
    if(spec.pai==='SAO-I055')permitidos.add('SAO-I047');
    if(filhos.some(x=>!permitidos.has(String(x.id)))){bloqueios.push(spec.pai+': já existem componentes individuais não reconhecidos.');continue;}
    const ausentes=spec.textos.map((t,i)=>({t,i})).filter(x=>!indices.includes(x.i));
    if(ausentes.some(x=>!filhos.some(f=>String(f.id)===p059ComponenteId_(spec.pai,x.i))&&!(spec.pai==='SAO-I055'&&x.t==='01 × MARTELO DE BORRACHA'&&filhos.some(f=>f.id==='SAO-I047')))){bloqueios.push(spec.pai+': parte da composição desapareceu sem cadastro correspondente.');continue;}
    const loc=locais[spec.pai];
    if(loc&&String(loc.destino)!==u||g.acautelados.some(x=>String(x.itemId)===spec.pai)){bloqueios.push(spec.pai+': conjunto deslocado ou acautelado; devolver antes da conversão.');continue;}
    if(g.pendentes.some(a=>String(a.item_id)===spec.pai))avisos.push(spec.pai+': pendência do conjunto mantida integralmente no ID original; não abrir ocorrência duplicada para a mesma divergência sem revisar.');
    const restantes=[];
    for(let n=0;n<textos.length;n++){
      const raw=textos[n],indice=indices[n],d=p059ComponenteDados_(raw),id=p059ComponenteId_(spec.pai,indice);
      const iguais=g.itens.filter(x=>x.id!==pai.id&&p036Ativo_(x)&&x.oculto!==true&&x.grupo===pai.grupo&&!x.conjuntoId&&p059ComponenteNorm_(x.nome)===p059ComponenteNorm_(d.nome));
      const martelo=spec.pai==='SAO-I055'&&raw==='01 × MARTELO DE BORRACHA';
      if(globalIds.has(id)){bloqueios.push(spec.pai+': ID de novo componente já existe: '+id);restantes.push(raw);continue;}
      if(martelo){
        if(escolha==='PENDENTE'){avisos.push('SAO-I055: MARTELO DE BORRACHA permanece textual até confirmar se é o mesmo SAO-I047 ou outro equipamento.');restantes.push(raw);continue;}
        if(iguais.some(x=>x.id!=='SAO-I047')||(escolha==='MESMO'&&!iguais.some(x=>x.id==='SAO-I047'))){bloqueios.push('Martelo: cadastro correspondente ausente ou ambíguo.');restantes.push(raw);continue;}
        if(escolha==='MESMO'){
          const x=iguais[0],l=locais[String(x.id)];
          if(x.ehConjunto===true||Number(x.quantidade)!==1||x.tipoControle==='CONSUMO'||l&&String(l.destino)!==u||g.acautelados.some(a=>String(a.itemId)===String(x.id))){bloqueios.push('Martelo existente não está em situação segura para vincular.');restantes.push(raw);continue;}
          x.conjuntoId=spec.pai;
          const acao={unidade:u,pai:spec.pai,itemId:x.id,texto:raw,tipo:'VINCULAR_EXISTENTE',nome:x.nome,quantidade:x.quantidade};g.acoes.push(acao);acoes.push(acao);continue;
        }
      }else if(iguais.length){bloqueios.push(spec.pai+': possível duplicidade: '+raw+' ('+iguais.map(x=>x.id).join(', ')+')');restantes.push(raw);continue;}
      const novo={id,tipo:'MATERIAL',ativo:'SIM',nome:d.nome,grupo:pai.grupo,quantidade:d.quantidade,tipoControle:d.tipoControle,
        conjuntoId:spec.pai,ehConjunto:false,nomeRevisto:true,revisao:'REVISAR',origem:'P059: '+spec.pai+' / '+raw,
        observacaoOficial:'',condicao:'SEM_REGISTRO',ordem:g.itens.length+1};
      g.itens.push(novo);globalIds.add(id);
      const acao={unidade:u,pai:spec.pai,itemId:id,texto:raw,tipo:'CRIAR',nome:novo.nome,quantidade:novo.quantidade,controle:novo.tipoControle};g.acoes.push(acao);acoes.push(acao);
    }
    pai.componentesConjunto=restantes;
    if(g.acoes.some(a=>a.pai===spec.pai))pai.ehConjunto=true;
  }
  const planos=[...grupos.values()].filter(g=>g.acoes.length);
  for(const g of planos){p048ValidarVinculos_(g.itens);if(JSON.stringify(g.itens).length>45000)bloqueios.push(g.unidade+': snapshot excede 45000 caracteres.');}
  const resumo={escolhaMartelo:escolha,criar:acoes.filter(x=>x.tipo==='CRIAR').length,vincular:acoes.filter(x=>x.tipo==='VINCULAR_EXISTENTE').length,
    porUnidade:planos.map(g=>({unidade:g.unidade,versao:g.versao.numero,versaoId:g.versao.id,alteracoes:g.acoes.length,tamanhoNovo:JSON.stringify(g.itens).length})),avisos,bloqueios,acoes};
  const assinatura=mcHash_(JSON.stringify(resumo));
  return {resumo,planos,assinatura};
}
function P059_PREVIA_COMPONENTES(){
  p059ExigirEditor_();const p=p059PlanoComponentes_();
  const {acoes,...resumo}=p.resumo;
  Logger.log(JSON.stringify({assinatura:p.assinatura,...resumo},null,2));
  acoes.forEach(a=>Logger.log(JSON.stringify(a)));return {assinatura:p.assinatura,...p.resumo};
}
function P059_APLICAR_COMPONENTES(){
  p059ExigirEditor_();const props=PropertiesService.getScriptProperties();
  return mcTravar_(()=>{
    const p=p059PlanoComponentes_();
    if(p.resumo.bloqueios.length)throw mcErro_('Prévia contém bloqueios: '+p.resumo.bloqueios.join('; '));
    if(props.getProperty('P059_AUTORIZAR_COMPONENTES')!==p.assinatura)throw mcErro_('Confira nova prévia e copie sua assinatura para P059_AUTORIZAR_COMPONENTES.');
    props.deleteProperty('P059_AUTORIZAR_COMPONENTES');
    const resultados=[];
    for(const g of p.planos){
      const atual=mcUltimaVersao_(g.unidade);
      if(atual.id!==g.versao.id)throw mcErro_('Mapa mudou durante a operação; gere nova prévia.');
      const r=p036Publicar_(g.unidade,g.versao,g.itens,'P059_COMPONENTES_INDIVIDUALIZADOS',g.unidade,
        {versao:g.versao.id},{componentes:g.acoes});resultados.push(r);Logger.log(JSON.stringify(r));
    }
    const r={criados:p.resumo.criar,vinculados:p.resumo.vincular,versoes:resultados,avisos:p.resumo.avisos};Logger.log(JSON.stringify(r,null,2));return r;
  });
}

```

## Gestao.txt

SHA-256 do original: f3e114a38be59595113a251a8aa47f0b01cecf184200d8123ffa0fab9b08cd44

```javascript

/**
 * P037 — Cadastro de unidades e fotos oficiais separadas das evidências.
 * Sem remoção física de unidades, materiais ou fotografias oficiais.
 * Foto oficial = cópia independente numa pasta exclusiva + referência no snapshot.
 * Limpeza controlada = apenas evidências antigas de ocorrências encerradas.
 */
const MC037={
  sheets:{
    MC037_UNIDADES:['id','nome','categoria','materiais','viatura','ativo','criado_em','atualizado_em'],
    MC037_FOTOS_OFICIAIS:['id','unidade','item_id','drive_file_id','nome','criado_em','origem_anexo_id'],
    MC037_LIMPEZA:['id','tipo','anexo_id','drive_file_id','momento','status','observacao']
  },
  props:{oficiais:MC.prefix+'FOTOS_OFICIAIS',evidencias:MC.prefix+'FOTOS_EVIDENCIAS'}
};
function p037Sheet_(nome){
  const heads=MC037.sheets[nome];if(!heads)throw mcErro_('Tabela P037 inválida.');
  const sh=mcSs_().getSheetByName(nome);
  if(!sh)throw mcErro_('Execute a instalação P037 antes de utilizar esta função.');
  const a=sh.getRange(1,1,1,heads.length).getDisplayValues()[0];
  if(heads.some((x,i)=>a[i]!==x))throw mcErro_('Cabeçalhos diferentes em '+nome+'. Operação bloqueada.');
  return sh;
}
function p037Ler_(nome){
  const sh=p037Sheet_(nome),heads=MC037.sheets[nome];
  if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,heads.length).getValues().map((r,i)=>{
    const o={_linha:i+2};heads.forEach((h,j)=>o[h]=r[j]);return o;
  });
}
function p037Inserir_(nome,record){
  const sh=p037Sheet_(nome),headers=MC037.sheets[nome];
  sh.getRange(Math.max(2,sh.getLastRow()+1),1,1,headers.length).setValues([headers.map(h=>record[h]??'')]);
}
function p037Unidades_(){
  // Antes da instalação, a lista original permanece operável (segurança de bootstrap).
  const sh=mcSs_().getSheetByName('MC037_UNIDADES');
  const adicionais=sh?p037Ler_('MC037_UNIDADES'):[];
  const base=MC034.unidades.map(u=>({
    id:u.id,nome:u.nome,categoria:u.categoria,
    materiais:true,viatura:u.viatura,ativo:true,inicial:true
  }));
  const todos=new Map(base.map(u=>[u.id,u]));
  adicionais.forEach(r=>{
    const old=todos.get(String(r.id))||{};
    todos.set(String(r.id),{
      ...old,id:String(r.id),nome:String(r.nome),categoria:String(r.categoria),
      materiais:String(r.materiais)==='SIM',viatura:String(r.viatura)==='SIM',
      ativo:String(r.ativo)==='SIM',oculto:String(r.ativo)==='OCULTO',inicial:!!old.inicial
    });
  });
  return [...todos.values()];
}
function p037ListarUnidades_(){
  const rec=new Set(mcRegistros_('RECEBIMENTOS').map(r=>String(r.unidade)));
  mc034Ler_('MC034_RECEBIMENTOS_VIATURA').forEach(r=>rec.add(String(r.unidade)));
  return p037Unidades_().map(u=>({...u,disponivel:p052Disponivel_(u.id),temHistorico:u.inicial||rec.has(u.id)}));
}
function p037ValidaCategoria_(s){
  if(!['OPERACIONAL','ADMINISTRATIVA','NAO_VEICULAR','SAO'].includes(s))throw mcErro_('Classificação inválida.');
  return s;
}
function p037SalvarUnidade_(p){
  const id=mcValidarTexto_(p.id,100,false),nome=mcValidarTexto_(p.nome,100,true);
  const cat=p037ValidaCategoria_(String(p.categoria||''));
  if(cat==='SAO'&&id!=='SAO')throw mcErro_('Classificação SAO reservada para a unidade existente.');
  return mcTravar_(()=>{
    const todas=p037Unidades_(),atual=id?todas.find(u=>u.id===id):null;
    if(id&&!atual)throw mcErro_('Unidade desconhecida.');
    if(atual&&atual.oculto)throw mcErro_('Unidade ocultada; cadastro encerrado.');
    if(todas.some(u=>!u.oculto&&u.id!==id&&u.nome.toLocaleUpperCase('pt-BR')===nome.toLocaleUpperCase('pt-BR')))
      throw mcErro_('Já existe unidade com esse nome.');
    const veiculo=cat!=='NAO_VEICULAR';
    if(atual&&atual.viatura!==veiculo)throw mcErro_('Não é permitido mudar a natureza veicular de uma unidade existente. Crie uma nova unidade.');
    if(atual&&atual.nome===nome&&atual.categoria===cat)throw mcErro_('Nenhum dado alterado.');
    const uid=id||mcUid_('UNI'),hoje=mcData_();
    const r=p037Ler_('MC037_UNIDADES').find(x=>String(x.id)===uid);
    const registro={id:uid,nome,categoria:cat,materiais:'SIM',viatura:veiculo?'SIM':'NAO',
      ativo:atual&&!atual.ativo?'NAO':'SIM',criado_em:r?r.criado_em:hoje,atualizado_em:hoje};
    if(!atual){
      // Criar mapas vazios com versão inicial. A nova unidade já aceita materiais via P036.
      mcInserir_('VERSOES',{id:mcUid_('VER'),unidade:uid,numero:1,criado_em:hoje,
        autor:'ADMIN_UNIDADE_P037',alteracao_id:'',snapshot_json:'[]'});
      if(veiculo){
        const itens=MC034.itens.map(i=>({id:i.id,nome:i.nome,observacaoOficial:''}));
        mc034Inserir_('MC034_VERSOES_VIATURA',{id:mcUid_('VV'),unidade:uid,numero:1,
          criado_em:hoje,autor:'ADMIN_UNIDADE_P037',ocorrencia_id:'',snapshot_json:JSON.stringify(itens)});
      }
    }
    if(r){const heads=MC037.sheets.MC037_UNIDADES;p037Sheet_('MC037_UNIDADES').getRange(r._linha,1,1,heads.length)
      .setValues([heads.map(h=>registro[h])]);}
    else p037Inserir_('MC037_UNIDADES',registro);
    mcAudit_(atual?'UNIDADE_EDITADA':'UNIDADE_CRIADA','UNIDADE',uid,'ADMIN',
      {antes:atual||null,depois:{nome,categoria:cat,viatura:veiculo}});
    return {id:uid,nome,categoria:cat,novo:!atual};
  });
}
function p037StatusUnidade_(p){
  const id=mcValidarTexto_(p.id,100,true),ativo=p.ativo===true;
  return mcTravar_(()=>{
    const u=p037Unidades_().find(u=>u.id===id);if(!u)throw mcErro_('Unidade desconhecida.');
    if(u.oculto)throw mcErro_('Unidade ocultada; nao pode ser reativada.');
    if(u.ativo===ativo)throw mcErro_('A unidade já está nessa situação.');
    if(!ativo){
      if(mcPendentes_(id).length||u.viatura&&mc034Pendentes_(id).length)
        throw mcErro_('Há ocorrências pendentes. Resolva-as antes de desativar a unidade.');
    }
    const r=p037Ler_('MC037_UNIDADES').find(x=>String(x.id)===id),hoje=mcData_();
    const registro={id,nome:u.nome,categoria:u.categoria,materiais:u.materiais?'SIM':'NAO',
      viatura:u.viatura?'SIM':'NAO',ativo:ativo?'SIM':'NAO',criado_em:r?r.criado_em:hoje,atualizado_em:hoje};
    const heads=MC037.sheets.MC037_UNIDADES;
    if(r)p037Sheet_('MC037_UNIDADES').getRange(r._linha,1,1,heads.length)
      .setValues([heads.map(h=>registro[h])]);
    else p037Inserir_('MC037_UNIDADES',registro);
    mcAudit_(ativo?'UNIDADE_REATIVADA':'UNIDADE_DESATIVADA','UNIDADE',id,'ADMIN',{nome:u.nome});
    return {id,ativo};
  });
}
/** P051 — Ocultar definitivamente da LISTA administrativa uma unidade inativa.
 * O valor OCULTO usa a coluna de estado existente (sem mudar nome/ID).
 */
function p051OcultarUnidade_(p){
  const id=mcValidarTexto_(p.id,100,true);
  return mcTravar_(()=>{
    const u=p037Unidades_().find(x=>String(x.id)===id);
    if(!u)throw mcErro_('Unidade desconhecida.');
    if(u.oculto)throw mcErro_('Unidade ja ocultada.');
    if(u.ativo)throw mcErro_('Desative a unidade antes de ocultar.');
    if(mcPendentes_(id).length||(u.viatura&&mc034Pendentes_(id).length)||
       p048GeraisAbertas_(id,'MATERIAIS').length||p048GeraisAbertas_(id,'VIATURA').length)
      throw mcErro_('Existem pendencias. Resolva-as antes de ocultar.');
    const row=p037Ler_('MC037_UNIDADES').find(x=>String(x.id)===id);
    if(!row||String(row.ativo)!=='NAO')throw mcErro_('Cadastro desativado nao encontrado. Atualize a lista.');
    const sh=p037Sheet_('MC037_UNIDADES'),heads=MC037.sheets.MC037_UNIDADES;
    const atual={...row,ativo:'OCULTO',atualizado_em:mcData_()};
    sh.getRange(row._linha,1,1,heads.length).setValues([heads.map(h=>atual[h])]);
    try{mcAudit_('P051_UNIDADE_OCULTADA','UNIDADE',id,'ADMIN',{nome:u.nome,estadoAnterior:'NAO',estadoNovo:'OCULTO'});}
    catch(e){console.error('P051: unidade ocultada, auditoria complementar falhou',e);}
    return {id,oculto:true};
  });
}
function p037PastaId_(prop){
  const id=PropertiesService.getScriptProperties().getProperty(prop);
  if(!id)throw mcErro_('Pasta de imagens P037 ausente. Execute o instalador P037.');
  return DriveApp.getFolderById(id);
}
function p037PastaOficiais_(){return p037PastaId_(MC037.props.oficiais);}
function p037PastaEvidencias_(){return p037PastaId_(MC037.props.evidencias);}
function p037FotoBytes_(foto){
  const b64=String(foto&&foto.base64||'');
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length>3200000)
    throw mcErro_('Fotografia inválida. Máximo 2,3 MB após compactação.');
  const bytes=Utilities.base64Decode(b64);
  if(!bytes.length||bytes.length>2300000)throw mcErro_('Foto acima do tamanho permitido.');
  // Verifica marcador JPEG; o frontend converte as imagens para JPEG.
  if((bytes[0]&255)!==0xFF||(bytes[1]&255)!==0xD8)throw mcErro_('A imagem deve ser JPEG.');
  return bytes;
}
function p037FotoDoMapa_(p){
  const unidade=mc035Unidade_(p.unidade),versao=mcUltimaVersao_(unidade);
  if(String(p.versaoId)!==versao.id)throw mcErro_('O mapa mudou. Reabra o material antes de trocar a foto.');
  const item=versao.itens.find(i=>String(i.id)===String(p.itemId));
  if(!item||String(item.ativo||'SIM')==='NAO')throw mcErro_('Material não encontrado ou inativo.');
  return {unidade,versao,item};
}
function p037FotosDoMaterial_(p){
  const mapa=p037FotoDoMapa_({...p,versaoId:mcUltimaVersao_(p.unidade).id});
  const oficialId=String(mapa.item.fotoOficialId||'');
  const oficial=p037Ler_('MC037_FOTOS_OFICIAIS').find(x=>String(x.id)===oficialId);
  const alteracoes=new Set(mcRegistros_('ALTERACOES')
    .filter(a=>String(a.item_id)===String(mapa.item.id))
    .map(a=>String(a.id)));
  const anexos=mcRegistros_('ANEXOS').filter(x=>alteracoes.has(String(x.alteracao_id)));
  return {oficial:oficial?{id:String(oficial.id),criadoEm:String(oficial.criado_em)}:null,
    anexos:anexos.map(x=>({id:String(x.id),nome:String(x.nome),criadoEm:String(x.criado_em)}))};
}
function p037PublicarFoto_(p,file,origem){
  const {unidade,versao,item}=p037FotoDoMapa_(p);
  const novo=JSON.parse(JSON.stringify(versao.itens));
  const dest=novo.find(x=>String(x.id)===String(item.id)),fid=mcUid_('FOTO');
  dest.fotoOficialId=fid;
  const snap=JSON.stringify(novo);
  if(snap.length>45000)throw mcErro_('Mapa próximo do limite. Não foi registrada foto.');
  const registro={id:fid,unidade,item_id:item.id,drive_file_id:file.getId(),nome:file.getName(),
    criado_em:mcData_(),origem_anexo_id:origem||''};
  p037Inserir_('MC037_FOTOS_OFICIAIS',registro);
  const versaoNova={id:mcUid_('VER'),unidade,numero:versao.numero+1,criado_em:mcData_(),
    autor:'ADMIN_FOTOS_P037',alteracao_id:'',snapshot_json:snap};
  mcInserir_('VERSOES',versaoNova);
  try{mcAudit_('FOTO_OFICIAL_ATUALIZADA','MATERIAL',item.id,'ADMIN',
    {unidade,antes:item.fotoOficialId||'',depois:fid,versaoAnterior:versao.id,versaoNova:versaoNova.id,origemAnexo:origem||''});}
  catch(e){console.error('Foto oficial registrada; auditoria complementar falhou',e);}
  return {fotoId:fid,versao:versaoNova.numero};
}
function p037FotoOficialSalvar_(p){
  const bytes=p037FotoBytes_(p.foto);
  return mcTravar_(()=>{
    p037FotoDoMapa_(p);
    const file=p037PastaOficiais_().createFile(Utilities.newBlob(bytes,'image/jpeg',mcUid_('OFICIAL')+'.jpg'));
    return p037PublicarFoto_(p,file,'');
  });
}
function p037FotoOficialDeAnexo_(p){
  const id=mcValidarTexto_(p.anexoId,120,true);
  return mcTravar_(()=>{
    p037FotoDoMapa_(p);
    const a=mcRegistros_('ANEXOS').find(a=>String(a.id)===id);
    const alteracoes=new Set(mcRegistros_('ALTERACOES')
      .filter(a=>String(a.item_id)===String(p.itemId))
      .map(a=>String(a.id)));
    if(!a||!alteracoes.has(String(a.alteracao_id)))throw mcErro_('Esta foto não pertence ao material selecionado.');
    const fonte=DriveApp.getFileById(String(a.drive_file_id));
    if(fonte.isTrashed())throw mcErro_('Esta evidência já está na lixeira.');
    const file=fonte.makeCopy(mcUid_('OFICIAL')+'.jpg',p037PastaOficiais_());
    return p037PublicarFoto_(p,file,id);
  });
}
function p037FotoAbrir_(p){
  const tipo=String(p.tipo||''),id=mcValidarTexto_(p.id,120,true);
  let fileId='';
  if(tipo==='oficial'){
    const r=p037Ler_('MC037_FOTOS_OFICIAIS').find(x=>String(x.id)===id);
    if(r)fileId=String(r.drive_file_id);
  }else if(tipo==='evidencia'){
    const r=mcRegistros_('ANEXOS').find(x=>String(x.id)===id);
    if(r)fileId=String(r.drive_file_id);
  }
  if(!fileId)throw mcErro_('Foto não localizada.');
  const file=DriveApp.getFileById(fileId);
  if(file.isTrashed())throw mcErro_('Esta evidência foi movida à lixeira por limpeza administrativa.');
  const bytes=file.getBlob().getBytes();if(bytes.length>2400000)throw mcErro_('Foto excede o limite de visualização.');
  return {dataUri:'data:image/jpeg;base64,'+Utilities.base64Encode(bytes)};
}
function p037FotoPublica_(p){
  const unidade=mc035Unidade_(p.unidade),v=mcUltimaVersao_(unidade);
  if(String(p.versaoId)!==v.id)throw mcErro_('Mapa atualizado. Reabra o recebimento.');
  const item=v.itens.find(x=>String(x.id)===String(p.itemId)&&String(x.ativo||'SIM')!=='NAO');
  if(!item||!item.fotoOficialId)throw mcErro_('Este material não possui foto oficial.');
  return p037FotoAbrir_({tipo:'oficial',id:String(item.fotoOficialId)});
}
/** Lista protegida: só evidências antigas finalizadas, nunca fotos oficiais.
 * Fotos históricas descartadas NÃO poderão ser consultadas após o esvaziamento da lixeira.
 * Por isso há retenção mínima, prévia vinculada à sessão e auditoria por arquivo.
 */
function p037Elegiveis_(){
  const cutoff=Date.now()-180*86400000;
  const oficiais=new Set(p037Ler_('MC037_FOTOS_OFICIAIS').map(r=>String(r.drive_file_id)));
  const limpas=new Set(p037Ler_('MC037_LIMPEZA').filter(x=>String(x.status)==='LIXEIRA')
    .map(x=>String(x.drive_file_id)));
  const alteracoes=Object.fromEntries(mcRegistros_('ALTERACOES').map(x=>[String(x.id),x]));
  const viaturas=Object.fromEntries(mc034Ler_('MC034_OCORRENCIAS_VIATURA').map(x=>[String(x.id),x]));
  const list=[];
  function considerar(tipo,id,ref,fileId,criado){
    if(oficiais.has(fileId)||limpas.has(fileId))return;
    if(!ref||!['APROVADA','REJEITADA'].includes(String(ref.status)))return;
    const encerrado=new Date(String(ref.analisado_em||ref.fechado_em||'')).valueOf();
    const dataArquivo=new Date(criado instanceof Date?criado:String(criado)).valueOf();
    if(!Number.isFinite(encerrado)||encerrado>cutoff||!Number.isFinite(dataArquivo)||dataArquivo>cutoff)return;
    list.push({tipo,id,drive_file_id:fileId});
  }
  mcRegistros_('ANEXOS').forEach(a=>considerar('MATERIAL',String(a.id),alteracoes[String(a.alteracao_id)],String(a.drive_file_id),a.criado_em));
  mc034Ler_('MC034_ANEXOS_VIATURA').forEach(a=>considerar('VIATURA',String(a.id),viaturas[String(a.ocorrencia_id)],String(a.drive_file_id),a.criado_em));
  return list;
}
function p037LimpezaPrevia_(p){
  const candidatos=p037Elegiveis_().slice(0,25),id=Utilities.getUuid();
  const chave='p037_clean_'+mcHash_(String(p.token));
  CacheService.getScriptCache().put(chave,JSON.stringify({id,files:candidatos}),600);
  return {previewId:id,total:candidatos.length,limitePorLote:25,diasRetencao:180};
}
function p037LimpezaExecutar_(p){
  if(String(p.confirmacao)!=='MOVER EVIDENCIAS PARA LIXEIRA')throw mcErro_('Confirmação administrativa incorreta.');
  const cache=CacheService.getScriptCache(),chave='p037_clean_'+mcHash_(String(p.token));
  const raw=cache.get(chave);if(!raw)throw mcErro_('Prévia expirada. Solicite outra.');
  const preview=JSON.parse(raw);if(preview.id!==p.previewId)throw mcErro_('Prévia incorreta.');
  cache.remove(chave);
  return mcTravar_(()=>{
    const atuais=new Set(p037Elegiveis_().map(x=>x.drive_file_id));
    let movidas=0;
    for(const c of preview.files){
      if(!atuais.has(c.drive_file_id))continue;
      const f=DriveApp.getFileById(c.drive_file_id);
      if(f.isTrashed())continue;
      // Gravar a intenção ANTES de mover, para tornar falhas identificáveis.
      const log={id:mcUid_('LIM'),tipo:c.tipo,anexo_id:c.id,drive_file_id:c.drive_file_id,
        momento:mcData_(),status:'INICIADA',observacao:'Retenção 180 dias; cópia histórica da evidência ficará indisponível após exclusão na lixeira.'};
      p037Inserir_('MC037_LIMPEZA',log);
      f.setTrashed(true);
      const row=p037Ler_('MC037_LIMPEZA').find(r=>String(r.id)===log.id);
      if(row)p037Sheet_('MC037_LIMPEZA').getRange(row._linha,6).setValue('LIXEIRA');
      movidas++;
      mcAudit_('FOTO_EVIDENCIA_MOVIDA_LIXEIRA','ANEXO',c.id,'ADMIN',{tipo:c.tipo,fileId:c.drive_file_id});
    }
    return {movidas};
  });
}

```

## Cadastro.txt

SHA-256 do original: 8a6540f2ab841651826b8a77efe72eabdc229085e3115c1b21fe54ff1f8483ef

```javascript

/** P052 — atualização nominativa aprovada em lista escaneada; não muda nomes gravados nos recebimentos passados. */
const P052_EFETIVO = Object.freeze([
  {
    "posicao": 1,
    "id": "",
    "anterior": "",
    "novo": "1º TEN BM Warley HELDER Conceição da Silva (136.554-3)"
  },
  {
    "posicao": 2,
    "id": "",
    "anterior": "",
    "novo": "1º TEN BM André LUIZ Oliveira Veloso (152.802-5)"
  },
  {
    "posicao": 3,
    "id": "MIL-63A59055C61D46AA8B90",
    "anterior": "Wellington Nascimento AMORIM, 1º SGT BM",
    "novo": "1º SGT BM Wellington Nascimento AMORIM (136.267-2)"
  },
  {
    "posicao": 4,
    "id": "MIL-B35AA80048554572B137",
    "anterior": "Marcio Lopes da Silva",
    "novo": "1º SGT BM QPR Marcio LOPES da Silva (123.385-7)"
  },
  {
    "posicao": 5,
    "id": "MIL-A4975F0E2B3447678FAD",
    "anterior": "Roberto Rivelino Alves Vaz",
    "novo": "1º SGT BM QPR Roberto Rivelino Alves VAZ (112.942-8)"
  },
  {
    "posicao": 6,
    "id": "MIL-470AAD849114479A97A1",
    "anterior": "Luiz Fernando Martins",
    "novo": "1º SGT BM QPR LUIZ FERNANDO Martins (125.843-3)"
  },
  {
    "posicao": 7,
    "id": "MIL-5FDFFA3B4411462EA156",
    "anterior": "Vanessa de Souza Lima",
    "novo": "2º SGT BM VANESSA de Souza LIMA (148.181-1)"
  },
  {
    "posicao": 8,
    "id": "MIL-EA6F1FF31CB4414A83A6",
    "anterior": "Bruno Filbida Pereira",
    "novo": "2º SGT BM Bruno FILBIDA Pereira (152.528-6)"
  },
  {
    "posicao": 9,
    "id": "MIL-4181F803939441CEBA89",
    "anterior": "Fernando de Souza Terra",
    "novo": "2º SGT BM Fernando de Souza TERRA (131.890-6)"
  },
  {
    "posicao": 10,
    "id": "MIL-01F83BC19FED4AB098A1",
    "anterior": "Wanderley Bruno Fernandes",
    "novo": "2º SGT BM WANDERLEY BRUNO Fernandes (136.235-9)"
  },
  {
    "posicao": 11,
    "id": "MIL-CEA1EC8F64FE4480B6CC",
    "anterior": "Adriana Cristina Campos de Souza",
    "novo": "2º SGT BM ADRIANA Cristina Campos de Souza (131.823-7)"
  },
  {
    "posicao": 12,
    "id": "MIL-03F0710C24794B2FA2BE",
    "anterior": "Atílio Vitor de Aguiar Paiva",
    "novo": "3º SGT BM ATÍLIO VITOR de Aguiar Paiva (132.387-2)"
  },
  {
    "posicao": 13,
    "id": "MIL-0536DE9EB5394D88B15D",
    "anterior": "Paulo Roberto Novais Júnior",
    "novo": "3º SGT BM Paulo Roberto NOVAIS JÚNIOR (136.395-1)"
  },
  {
    "posicao": 14,
    "id": "MIL-C3614AE454B74C759284",
    "anterior": "Gastão Aires de Oliveira",
    "novo": "3º SGT BM Gastão AIRES de Oliveira (136.171-6)"
  },
  {
    "posicao": 15,
    "id": "MIL-D8A992073BB749F6AED0",
    "anterior": "Francisco Fidelis de Oliveira",
    "novo": "3º SGT BM Francisco FIDELIS de Oliveira (136.246-6)"
  },
  {
    "posicao": 16,
    "id": "MIL-4CD1FF6EB5B74E0EBF17",
    "anterior": "Sarah da Silva Barbosa",
    "novo": "3º SGT BM SARAH da Silva BARBOSA (136.338-1)"
  },
  {
    "posicao": 17,
    "id": "MIL-7E12AA31799A490C833D",
    "anterior": "Ernane de Souza Silva",
    "novo": "3º SGT BM Ernane de Souza SILVA (136.567-5)"
  },
  {
    "posicao": 18,
    "id": "MIL-5E9BB7A1AC36446B9A3D",
    "anterior": "Leonardo Joaquim da Silva",
    "novo": "3º SGT BM LEONARDO Joaquim da Silva (136.624-4)"
  },
  {
    "posicao": 19,
    "id": "MIL-9FED92CE4D714CBFA7B1",
    "anterior": "Giovani Levi Monteiro",
    "novo": "3º SGT BM Giovani LEVI Monteiro (136.225-0)"
  },
  {
    "posicao": 20,
    "id": "MIL-33DC18A1DD8A4FDA828D",
    "anterior": "Fernanda Ferreira Reis",
    "novo": "3º SGT BM FERNANDA Ferreira Reis (172.615-7)"
  },
  {
    "posicao": 21,
    "id": "MIL-C1C1F1B83F294EB3B4AB",
    "anterior": "Cairo Alexandre Lemos Ribeiro",
    "novo": "3º SGT BM CAIRO ALEXANDRE Lemos Ribeiro (164.217-2)"
  },
  {
    "posicao": 22,
    "id": "MIL-C5E5E364495544639297",
    "anterior": "Leonardo de Araujo Alves",
    "novo": "CB BM LEONARDO de Araujo Alves (155.072-2)"
  },
  {
    "posicao": 23,
    "id": "MIL-C6CD3E6657244E14BF6B",
    "anterior": "Carlos Eduardo Rodrigues Ferreira",
    "novo": "CB BM CARLOS EDUARDO Rodrigues Ferreira (154.855-1)"
  },
  {
    "posicao": 24,
    "id": "MIL-6593E72C0F4C48348719",
    "anterior": "Rafael Silva de Assunção",
    "novo": "CB BM Rafael Silva de ASSUNÇÃO (155.077-1)"
  },
  {
    "posicao": 25,
    "id": "MIL-16D826D206724286B330",
    "anterior": "Lucas dos Reis Santos",
    "novo": "CB BM Lucas dos Reis SANTOS (154.833-8)"
  },
  {
    "posicao": 26,
    "id": "MIL-91AFC4FD4C5A4B01A14C",
    "anterior": "Ednilson Ribeiro de Miranda",
    "novo": "CB BM EDNILSON Ribeiro de Miranda (155.093-8)"
  },
  {
    "posicao": 27,
    "id": "MIL-DD6E44B96ACC47128E3F",
    "anterior": "Marcela Yamaguchi Alaó Fernandes",
    "novo": "CB BM MARCELA Yamaguchi Alaó Fernandes (155.018-5)"
  },
  {
    "posicao": 28,
    "id": "MIL-9C1B23AEF9CA4D0EA3F0",
    "anterior": "Graciele Godoy Cipriano Freire",
    "novo": "CB BM GRACIELE Godoy Cipriano Freire (155.084-7)"
  },
  {
    "posicao": 29,
    "id": "MIL-A98CBBE4731444B1BE54",
    "anterior": "Rochel Augusto Rodrigues",
    "novo": "CB BM Rochel AUGUSTO Rodrigues (163.589-5)"
  },
  {
    "posicao": 30,
    "id": "MIL-B0022E8F897E4C469F64",
    "anterior": "Stella Rodrigues Bernardes",
    "novo": "CB BM STELLA Rodrigues Bernardes (164.202-4)"
  },
  {
    "posicao": 31,
    "id": "MIL-2687A9BE5C4846EFBAF5",
    "anterior": "Lucas de Souza Arantes",
    "novo": "CB BM Lucas de Souza ARANTES (172.903-7)"
  },
  {
    "posicao": 32,
    "id": "MIL-EBD53B3B52144A9EBEA4",
    "anterior": "Lucas Fernandes Valadares",
    "novo": "SD BM LUCAS FERNANDES VALADARES (178.615-1)"
  },
  {
    "posicao": 33,
    "id": "MIL-09223BC0D990477683B3",
    "anterior": "Tiago Andrade",
    "novo": "SD BM TIAGO Andrade (184.461-2)"
  },
  {
    "posicao": 34,
    "id": "MIL-BA186729A6844BE39532",
    "anterior": "Leonardo Cristiano de Souza Miranda",
    "novo": "SD BM LEONARDO Cristiano de Souza MIRANDA (184.285-5)"
  },
  {
    "posicao": 35,
    "id": "MIL-02BEB2209E68409084D3",
    "anterior": "Achiles Emmanuel Américo Ribeiro",
    "novo": "SD BM ACHILES Emmanuel Américo Ribeiro (184.106-3)"
  },
  {
    "posicao": 36,
    "id": "MIL-AFA90A45F1E54D96A2F8",
    "anterior": "Rodrigo Salgueiro de Melo",
    "novo": "SD BM Rodrigo SALGUEIRO de Melo (184.156-8)"
  },
  {
    "posicao": 37,
    "id": "MIL-CA201ADB2C1E47A696E5",
    "anterior": "Marcelo Giovanni Cardoso de Souza",
    "novo": "SD BM MARCELO Giovanni Cardoso de Souza (184.342-4)"
  },
  {
    "posicao": 38,
    "id": "MIL-AAC8BBDE563C4FBDA2AE",
    "anterior": "Felipe Guimarães Osório",
    "novo": "SD BM FELIPE Guimarães OSÓRIO (189.625-7)"
  },
  {
    "posicao": 39,
    "id": "MIL-01F91F4A93CC42ABA790",
    "anterior": "Marcos Jonhnatan Cardoso de Souza",
    "novo": "SD BM MARCOS Jonhnatan Cardoso de Souza (189.522-6)"
  }
]);
const P052_PLACAS = Object.freeze({
  ABT0478:'ABT 0478 (HMG5283)',ABTS0216:'ABTS 0216 (SYZ0C16)',
  ASL4676:'ASL 4676 (QXW4G76)',ASF6143:'ASL 6143 (QXW6B43)',UR3579:'UR 3579 (SHR3F79)'
});
function P052_PREVIA_CADASTROS(){
  const pessoas=mcRegistros_('MILITARES'),unidades=p037Unidades_();
  return {efetivo:P052_EFETIVO.map(x=>{
    const real=x.id?pessoas.find(y=>String(y.id)===x.id):null;
    return {posicao:x.posicao,id:x.id||'(novo)',antes:real?String(real.nome):'',depois:x.novo,
       status:x.id?(!real?'ID_NAO_ENCONTRADO':String(real.nome)===x.anterior?'OK':'DIVERGENTE'):'NOVO'};
  }),placas:Object.keys(P052_PLACAS).map(id=>({id,atual:(unidades.find(x=>x.id===id)||{}).nome,novo:P052_PLACAS[id]}))};
}
/** É executada apenas após inserir P052_LIBERAR_CADASTROS=SIM em Script Properties e conferir a prévia.
  * Se houver divergência, cancela ANTES de qualquer gravação. Sem excluir registros.
  */
function P052_APLICAR_CADASTROS(){
  if(PropertiesService.getScriptProperties().getProperty('P052_LIBERAR_CADASTROS')!=='SIM')
    throw mcErro_('Primeiro confira P052_PREVIA_CADASTROS e autorize P052_LIBERAR_CADASTROS=SIM.');
  return mcTravar_(()=>{
    const pessoas=mcRegistros_('MILITARES'),pessoasId=Object.fromEntries(pessoas.map(p=>[String(p.id),p]));
    const existentes=P052_EFETIVO.filter(p=>p.id);
    const erros=existentes.filter(x=>!pessoasId[x.id]||String(pessoasId[x.id].nome)!==x.anterior);
    if(erros.length)throw mcErro_('Cadastros divergentes: '+erros.map(x=>x.posicao).join(', ')+'. Nenhuma gravacao realizada.');
    const existentesOrdenados=new Set(pessoas.map(x=>String(x.id)));
    if(existentesOrdenados.size!==37)throw mcErro_('Total de militares mudou desde P051. Nova prévia necessária.');
    const estados=p037Ler_('MC037_UNIDADES');
    if(estados.some(r=>Object.prototype.hasOwnProperty.call(P052_PLACAS,String(r.id))&&
       !['SIM','NAO'].includes(String(r.ativo))))throw mcErro_('Estado de unidade inesperado.');
    const unidades=p037Unidades_();
    for(const id of Object.keys(P052_PLACAS)){if(!unidades.find(u=>u.id===id))throw mcErro_('Viatura não encontrada: '+id);}
    // Nome sobreposto em MC037_UNIDADES para manter IDs ASF6143 sem renomear chave historica.
    const idsNovos={};
    P052_EFETIVO.forEach(x=>{
      if(x.id){mcAtualizar_('MILITARES',pessoasId[x.id],{nome:x.novo});}
      else{const novoId=mcUid_('MIL');idsNovos[x.posicao]=novoId;mcInserir_('MILITARES',{id:novoId,nome:x.novo,ativo:'SIM'});}
    });
    p040RegravarOrdem_(P052_EFETIVO.map(x=>x.id||idsNovos[x.posicao]));
    Object.keys(P052_PLACAS).forEach(id=>{
      const old=unidades.find(u=>u.id===id),row=estados.find(r=>String(r.id)===id),now=mcData_();
      const rec={id,nome:P052_PLACAS[id],categoria:old.categoria,materiais:old.materiais?'SIM':'NAO',
        viatura:old.viatura?'SIM':'NAO',ativo:row?String(row.ativo):'SIM',criado_em:row?row.criado_em:now,atualizado_em:now};
      const heads=MC037.sheets.MC037_UNIDADES,sh=p037Sheet_('MC037_UNIDADES');
      sh.getRange(row?row._linha:Math.max(sh.getLastRow()+1,2),1,1,heads.length).setValues([heads.map(h=>rec[h])]);
    });
    PropertiesService.getScriptProperties().deleteProperty('P052_LIBERAR_CADASTROS');
    mcAudit_('P052_CADASTROS','CADASTRO','P052','ADMIN',{militares:39,existentes:37,novos:2,viaturas:5});
    return {militares:39,criados:2,renomeados:37,viaturas:5};
  });
}
function P052_EXIBIR_PREVIA() {
  const p = P052_PREVIA_CADASTROS();

  Logger.log("=== MILITARES ===");
  p.efetivo.forEach(x => {
    Logger.log(
      x.posicao + " | " +
      x.status + " | " +
      x.antes + " => " + x.depois
    );
  });

  Logger.log("=== VIATURAS ===");
  p.placas.forEach(x => {
    Logger.log(
      x.id + " | " +
      x.atual + " => " + x.novo
    );
  });

  Logger.log(
    "AUTORIZAÇÃO: " +
    (PropertiesService.getScriptProperties()
      .getProperty("P052_LIBERAR_CADASTROS") === "SIM"
      ? "SIM" : "NÃO")
  );
}

```

## Pessoas.txt

SHA-256 do original: 515ecc5f836b6e65967fa32784f9b10831e31e34a6d5c4947f2c664923f5e68e

```javascript

/** P039 — Gestão de militares e alas (sem novas abas ou migração).
 * Chamadas somente via API privada admin.* de Core.gs.
 * Os campos de identificação das linhas históricas de recebimento nunca são modificados.
 */
function p039Tabela_(tipo){
  if(tipo!=='MILITARES'&&tipo!=='ALAS')throw mcErro_('Tipo de cadastro desconhecido.');
  return tipo;
}
function p039Normalizar_(nome){return String(nome||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');}
function p039Listar_(){
  const map=(nome)=>mcRegistros_(nome).map(r=>({id:String(r.id),nome:String(r.nome),ativo:String(r.ativo)==='SIM',oculto:String(r.ativo)==='OCULTO'}));
  return {militares:p040OrdenarMilitares_(map('MILITARES')).map((x,i)=>Object.assign({},x,{ordem:i+1})),alas:map('ALAS'),assinatura:p040Assinatura_()};
}
function p039ConferirVersao_(row,p){
  // Evita sobrepor uma alteração realizada entre a abertura e o salvamento da tela.
  if(String(row.nome)!==String(p.esperadoNome)||((String(row.ativo)==='SIM')!==p.esperadoAtivo))
    throw mcErro_('Cadastro alterado por outra sessão. Atualize a lista antes de salvar.');
}
function p039Editar_(p){
  const tipo=p039Tabela_(p.tipo),id=mcValidarTexto_(p.id,100,true);
  const nome=mcValidarTexto_(p.nome,120,true).replace(/\s+/g,' ');
  if(!/\S/.test(nome))throw mcErro_('Informe um nome válido.');
  return mcTravar_(()=>{
    const lista=mcRegistros_(tipo),row=lista.find(r=>String(r.id)===id);
    if(!row)throw mcErro_('Cadastro não encontrado.');
    if(String(row.ativo)==='OCULTO')throw mcErro_('Cadastro ocultado definitivamente da lista administrativa.');
    p039ConferirVersao_(row,p);
    if(lista.some(r=>String(r.ativo)!=='OCULTO'&&String(r.id)!==id&&p039Normalizar_(r.nome)===p039Normalizar_(nome)))
      throw mcErro_('Já existe cadastro com esse nome.');
    if(String(row.nome)===nome)return {id,nome,inalterado:true};
    mcAtualizar_(tipo,row,{nome});
    mcAudit_('CADASTRO_NOME_CORRIGIDO',tipo,id,'ADMIN',{anterior:String(row.nome),novo:nome});
    return {id,nome};
  });
}
function p039Status_(p){
  const tipo=p039Tabela_(p.tipo),id=mcValidarTexto_(p.id,100,true);
  if(typeof p.ativo!=='boolean')throw mcErro_('Situação do cadastro inválida.');
  return mcTravar_(()=>{
    const lista=mcRegistros_(tipo),row=lista.find(r=>String(r.id)===id);
    if(!row)throw mcErro_('Cadastro não encontrado.');
    if(String(row.ativo)==='OCULTO')throw mcErro_('Cadastro ocultado definitivamente da lista administrativa.');
    p039ConferirVersao_(row,p);
    const antes=String(row.ativo)==='SIM';
    if(antes===p.ativo)return {id,ativo:antes,inalterado:true};
    if(!p.ativo&&lista.filter(r=>String(r.ativo)==='SIM').length<=1)
      throw mcErro_('Não é possível desativar o último cadastro ativo deste tipo.');
    mcAtualizar_(tipo,row,{ativo:p.ativo?'SIM':'NAO'});
    mcAudit_(p.ativo?'CADASTRO_REATIVADO':'CADASTRO_DESATIVADO',tipo,id,'ADMIN',{nome:String(row.nome),ativoAnterior:antes});
    return {id,ativo:p.ativo};
  });
}
/** P051 — Ocultar militar/ala JA desativado sem alterar nome, ID ou recebimentos historicos.
 * OCULTO = novo valor da coluna ativo, que os fluxos publicos ja excluem.
 */
function p051OcultarPessoa_(p){
  const tipo=p039Tabela_(p.tipo),id=mcValidarTexto_(p.id,100,true);
  return mcTravar_(()=>{
    const lista=mcRegistros_(tipo),row=lista.find(x=>String(x.id)===id);
    if(!row)throw mcErro_('Cadastro nao encontrado.');
    if(String(row.ativo)==='OCULTO')throw mcErro_('Cadastro ja ocultado.');
    if(String(row.ativo)!=='NAO')throw mcErro_('Desative o cadastro antes de ocultar.');
    p039ConferirVersao_(row,p);
    mcAtualizar_(tipo,row,{ativo:'OCULTO'});
    try{mcAudit_('P051_PESSOA_OCULTADA',tipo,id,'ADMIN',{nome:String(row.nome),estadoAnterior:'NAO',estadoNovo:'OCULTO'});}
    catch(e){console.error('P051: cadastro ocultado, auditoria complementar falhou',e);}
    return {id,oculto:true};
  });
}

```

## Antiguidade.txt

SHA-256 do original: 60a0f9d5573036551e4b7cf2001b13d04c52b614331db21eb01354d6070ea1ed

```javascript

/** P040 — ordenação administrativa dos militares por antiguidade.
 * Posição 1 é a maior antiguidade. IDs e nomes históricos permanecem intactos.
 * Aba independente: MC040_ORDEM_MILITARES (sem alterar MILITARES).
 */
const MC040_ORDEM = Object.freeze({sheet:'MC040_ORDEM_MILITARES',colunas:['militar_id','posicao','atualizado_em']});
function p040PlanilhaOrdem_(){
  const sh=mcSs_().getSheetByName(MC040_ORDEM.sheet);
  if(!sh)throw mcErro_('Ordem de antiguidade ainda não instalada. Execute primeiro P040_DIAGNOSTICAR e P040_INSTALAR.');
  const atual=sh.getRange(1,1,1,3).getDisplayValues()[0];
  if(MC040_ORDEM.colunas.some((x,i)=>x!==atual[i]))throw mcErro_('Cabeçalho da aba de antiguidade incompatível. Não altere os dados manualmente.');
  return sh;
}
function p040OrdemIds_(){
  const sh=p040PlanilhaOrdem_(),last=sh.getLastRow();
  const dados=last<2?[]:sh.getRange(2,1,last-1,3).getValues();
  const ids=mcRegistros_('MILITARES').map(x=>String(x.id));
  const validos=new Set(ids),vistos=new Set();
  const serie=dados.map(x=>({id:String(x[0]),pos:Number(x[1])})).filter(x=>{
    if(!validos.has(x.id)||vistos.has(x.id))return false;
    vistos.add(x.id);return true;
  });
  serie.sort((a,b)=>a.pos-b.pos);
  return serie.map(x=>x.id).concat(ids.filter(id=>!vistos.has(id)));
}
function p040OrdenarMilitares_(pessoas){
  const ordem=p040OrdemIds_(),pos=Object.fromEntries(ordem.map((id,i)=>[id,i]));
  return pessoas.slice().sort((a,b)=>(pos[String(a.id)]??999999)-(pos[String(b.id)]??999999));
}
function p040Assinatura_(){
  return mcHash_(JSON.stringify(p040OrdemIds_()));
}
function p040RegravarOrdem_(ids){
  const sh=p040PlanilhaOrdem_(),agora=mcData_();
  // Não elimina planilha nem registros históricos; apenas reescreve a posição atual.
  // Se um cadastro novo foi inserido, também recebe sua posição.
  const dados=ids.map((id,i)=>[id,i+1,agora]);
  const minimo=Math.max(sh.getLastRow()-1,dados.length);
  if(minimo>0){
    const buffer=Array.from({length:minimo},(_,i)=>dados[i]||['','','']);
    sh.getRange(2,1,minimo,3).setValues(buffer);
  }
}
function p040Posicao_(raw,max,permiteVazio){
  if((raw===undefined||raw===null||raw==='')&&permiteVazio)return max;
  const n=Number(raw);
  if(!Number.isInteger(n)||n<1||n>max)throw mcErro_('Posição de antiguidade inválida. Use um número de 1 a '+max+'.');
  return n;
}
function p040CadastrarMilitar_(p){
  const nome=mcValidarTexto_(p.nome,120,true).replace(/\s+/g,' ');
  if(!nome.trim())throw mcErro_('Informe o nome do militar.');
  // Diagnóstico antes de escrever qualquer cadastro.
  p040PlanilhaOrdem_();
  return mcTravar_(()=>{
    const antigos=mcRegistros_('MILITARES');
    if(antigos.some(x=>String(x.ativo)!=='OCULTO'&&p039Normalizar_(x.nome)===p039Normalizar_(nome)))throw mcErro_('Este nome já está cadastrado.');
    const ordem=p040OrdemIds_(),pos=p040Posicao_(p.posicao,ordem.length+1,true);
    const id=mcUid_('MIL');
    mcInserir_('MILITARES',{id,nome,ativo:'SIM'});
    ordem.splice(pos-1,0,id);
    p040RegravarOrdem_(ordem);
    mcAudit_('MILITAR_CADASTRADO_COM_ANTIGUIDADE','MILITARES',id,'ADMIN',{nome,posicao:pos,quantidadeTotal:ordem.length});
    return {id,nome,posicao:pos};
  });
}
function p040Mover_(p){
  const id=mcValidarTexto_(p.id,100,true),assinatura=mcValidarTexto_(p.assinatura,80,true);
  return mcTravar_(()=>{
    const ordem=p040OrdemIds_();
    if(mcHash_(JSON.stringify(ordem))!==assinatura)throw mcErro_('A ordem foi alterada por outra sessão. Atualize a lista antes de mover.');
    const de=ordem.indexOf(id);
    if(de<0)throw mcErro_('Militar não encontrado.');
    const pos=p040Posicao_(p.posicao,ordem.length,false);
    if(de===pos-1)return {id,posicao:pos,inalterado:true};
    ordem.splice(de,1);ordem.splice(pos-1,0,id);
    p040RegravarOrdem_(ordem);
    const mil=mcRegistros_('MILITARES').find(x=>String(x.id)===id);
    mcAudit_('ANTIGUIDADE_ALTERADA','MILITARES',id,'ADMIN',{nome:String(mil&&mil.nome||''),posicaoAnterior:de+1,posicaoNova:pos});
    return {id,posicao:pos};
  });
}

```

## Ordem.txt

SHA-256 do original: ceb1c6fd0e788c4bf116b6cd20654ec69669c504f60900b0e43599fd6526a737

```javascript

/** P056 — Ordem visível das unidades, sem alterar IDs, categorias ou mapas.
 * Usa apenas a chave P056_ORDEM_UNIDADES em CONFIG. Não requer preparação. */
const MC056_ORDEM_CHAVE='P056_ORDEM_UNIDADES';
function p056OrdemSalva_(estrito){
  const linha=mcRegistros_('CONFIG').find(x=>String(x.chave)===MC056_ORDEM_CHAVE);
  if(!linha||!String(linha.valor||'').trim())return [];
  try{
    const ids=JSON.parse(String(linha.valor));
    if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string'||!id)||new Set(ids).size!==ids.length)throw Error('formato');
    return ids;
  }catch(_){
    if(estrito)throw mcErro_('Configuração de ordem inválida. Não foi feita alteração; revise CONFIG.');
    console.error('P056: configuração de ordem inválida, mantendo ordem padrão.');
    return [];
  }
}
function p056OrdenarUnidades_(unidades){
  const ordem=p056OrdemSalva_(false),pos=new Map(ordem.map((id,i)=>[id,i]));
  return [...unidades].sort((a,b)=>{
    const x=pos.has(String(a.id))?pos.get(String(a.id)):Number.MAX_SAFE_INTEGER;
    const y=pos.has(String(b.id))?pos.get(String(b.id)):Number.MAX_SAFE_INTEGER;
    return x-y;
  });
}
function p056MoverUnidade_(p){
  const id=mcValidarTexto_(p.id,120,true),direcao=Number(p.direcao),assinatura=String(p.assinatura||'');
  if(![-1,1].includes(direcao))throw mcErro_('Movimento inválido.');
  return mcTravar_(()=>{
    p056OrdemSalva_(true); // não sobrescrever valor malformado
    const unidades=p056OrdenarUnidades_(p037Unidades_().filter(u=>!u.oculto)),ids=unidades.map(u=>String(u.id));
    if(ids.join('|')!==assinatura)throw mcErro_('A lista de unidades mudou. Atualize a Administração antes de reordenar.');
    const i=ids.indexOf(id),j=i+direcao;
    if(i<0||j<0||j>=ids.length)throw mcErro_('Posição de unidade inválida.');
    [ids[i],ids[j]]=[ids[j],ids[i]];
    const linha=mcRegistros_('CONFIG').find(x=>String(x.chave)===MC056_ORDEM_CHAVE),valor=JSON.stringify(ids);
    if(linha)mcAtualizar_('CONFIG',linha,{valor});
    else mcInserir_('CONFIG',{chave:MC056_ORDEM_CHAVE,valor});
    try{mcAudit_('P056_ORDEM_UNIDADES','CONFIG',MC056_ORDEM_CHAVE,'ADMIN',{unidade:id,direcao,ids});}
    catch(e){console.error('P056: ordem salva; falha apenas em auditoria complementar',e);}
    return {ids};
  });
}

```

## Melhorias.txt

SHA-256 do original: 815aced247d15c4b08cc8de53fcf899014009b41adc1c191991a19b4426248cd

```javascript

/**
 * P048 — conjuntos físicos, observações gerais persistentes, migração controlada.
 * Instalar manualmente no ambiente de HOMOLOGAÇÃO primeiro.
 * Funções de instalação terminam em underscore: não acessíveis via google.script.run.
 * Não contém doGet nem api: Core.gs continua o único ponto de entrada.
 * Não modifica planilhas nem Drive ao salvar este código.
 */
const MC048 = Object.freeze({
  gerais:'MC048_GERAIS',
  log:'MC048_GERAIS_HISTORICO',
  headers:{
    MC048_GERAIS:['id','unidade','modalidade','recebimento_id','criado_em','militar_id','militar_nome','ala_id','ala_nome','texto_atual','status','atualizado_em','fechado_em','decisao','versao_aprovada'],
    MC048_GERAIS_HISTORICO:['id','ocorrencia_id','recebimento_id','acao','texto_anterior','texto_novo','militar_id','militar_nome','ala_id','ala_nome','criado_em']
  }
});
function p048Sheet_(nome){
  const h=MC048.headers[nome];if(!h)throw mcErro_('Tabela P048 desconhecida.');
  const s=mcSs_().getSheetByName(nome);if(!s)throw mcErro_('Execute P048_INSTALAR_HOMOLOGACAO no editor antes de usar ocorrências gerais.');
  const got=s.getRange(1,1,1,h.length).getDisplayValues()[0];
  if(h.some((v,i)=>got[i]!==v))throw mcErro_('Cabeçalho P048 incompatível em '+nome+'. Nenhuma gravação foi feita.');
  return s;
}
function p048Ler_(nome){
  const sh=p048Sheet_(nome),heads=MC048.headers[nome],n=sh.getLastRow()-1;
  if(n<1)return [];
  return sh.getRange(2,1,n,heads.length).getValues().map((v,i)=>{
    const o={_linha:i+2};heads.forEach((h,j)=>o[h]=v[j]);return o;
  });
}
function p048Inserir_(nome,row){
  const sh=p048Sheet_(nome),cols=MC048.headers[nome];
  sh.getRange(Math.max(sh.getLastRow()+1,2),1,1,cols.length).setValues([cols.map(k=>row[k]===undefined||row[k]===null?'':row[k])]);
}
function p048Atualizar_(nome,row,patch){
  const cols=MC048.headers[nome];p048Sheet_(nome).getRange(row._linha,1,1,cols.length)
    .setValues([cols.map(k=>Object.prototype.hasOwnProperty.call(patch,k)?patch[k]:row[k])]);
}
function p048Instalado_(){return !!mcSs_().getSheetByName(MC048.gerais)&&!!mcSs_().getSheetByName(MC048.log);}
function p048GeraisAbertas_(unidade,modalidade){
  if(!p048Instalado_())return [];
  return p048Ler_(MC048.gerais).filter(r=>String(r.unidade)===String(unidade)&&String(r.modalidade)===String(modalidade)&&String(r.status)==='PENDENTE')
    .map(r=>({id:String(r.id),texto:String(r.texto_atual),quando:String(r.criado_em),atualizadoEm:String(r.atualizado_em)}));
}
function p048GeraisOficiais_(unidade,modalidade){
  if(!p048Instalado_())return [];
  return p048Ler_(MC048.gerais).filter(r=>String(r.unidade)===String(unidade)&&String(r.modalidade)===String(modalidade)&&String(r.status)==='APROVADA')
    .map(r=>({id:String(r.id),texto:String(r.texto_atual),quando:String(r.criado_em)}));
}
function p048ValidarGerais_(lista){
  if(!Array.isArray(lista)||lista.length>12)throw mcErro_('Máximo de 12 ações gerais em um recebimento.');
  const ids=new Set();let novas=0;
  lista.forEach(a=>{
    const acao=String(a.acao||'');
    if(!['CRIAR','ATUALIZAR','RESOLVER'].includes(acao))throw mcErro_('Ação geral inválida.');
    const id=String(a.id||'');
    if(acao==='CRIAR'){novas++;if(id)throw mcErro_('Nova ocorrência geral não pode referenciar ID existente.');}
    else if(!id||ids.has(id))throw mcErro_('Ocorrência geral duplicada ou sem ID.');
    if(id)ids.add(id);
    mcValidarTexto_(a.texto,1000,true);
    if(acao!=='CRIAR')mcValidarTexto_(a.atualizadoEm,60,true);
  });
  if(novas>5)throw mcErro_('Máximo de cinco ocorrências gerais novas por recebimento.');
}
/** Verificação de conflito ANTES de gravar qualquer linha do recebimento. */
function p048ChecarGeraisAntes_(unidade,modalidade,lista){
  if(!lista||!lista.length)return;
  p048ValidarGerais_(lista);
  if(!p048Instalado_())throw mcErro_('Instale as tabelas P048 antes de enviar ocorrências gerais.');
  const rows=p048Ler_(MC048.gerais);
  lista.filter(x=>x.acao!=='CRIAR').forEach(a=>{
    const row=rows.find(x=>String(x.id)===String(a.id));
    if(!row||String(row.unidade)!==String(unidade)||String(row.modalidade)!==String(modalidade)||row.status!=='PENDENTE')
      throw mcErro_('A ocorrência geral foi encerrada em outra sessão. Reabra o recebimento.');
    if(String(row.atualizado_em)!==String(a.atualizadoEm))
      throw mcErro_('Ocorrência geral atualizada por outro usuário. Reabra o recebimento.');
  });
}
/** Chamado dentro do lock do recebimento; NÃO adquirir segundo lock aqui. */
function p048GravarGeraisNoRecebimento_(unidade,modalidade,rec,lista){
  if(!lista||!lista.length)return;
  if(!p048Instalado_())throw mcErro_('P048 não está instalado. Não grave dados.');
  p048ValidarGerais_(lista);
  const agora=String(rec.criado_em),old=p048Ler_(MC048.gerais),hist=p048Ler_(MC048.log);
  lista.forEach((a,i)=>{
    const acao=String(a.acao),novo=mcValidarTexto_(a.texto,1000,true);
    let existente=null,antes='';
    let id;
    if(acao==='CRIAR'){
      id='G48-'+mcHash_(String(rec.chave_envio)+'|'+modalidade+'|'+i).slice(0,24).toUpperCase();
      existente=old.find(x=>String(x.id)===id);
      if(!existente){
        p048Inserir_(MC048.gerais,{id,unidade,modalidade,recebimento_id:rec.id,criado_em:agora,
          militar_id:rec.militar_id,militar_nome:rec.militar_nome,ala_id:rec.ala_id,ala_nome:rec.ala_nome,
          texto_atual:novo,status:'PENDENTE',atualizado_em:agora,fechado_em:'',decisao:'',versao_aprovada:''});
      }
    }else{
      id=String(a.id);existente=old.find(x=>String(x.id)===id);
      if(!existente||String(existente.unidade)!==unidade||String(existente.modalidade)!==modalidade||String(existente.status)!=='PENDENTE')
        throw mcErro_('Ocorrência geral indisponível. Atualize o recebimento.');
      if(String(existente.atualizado_em)!==String(a.atualizadoEm))throw mcErro_('Outra ala atualizou esta ocorrência. Reabra antes de enviar.');
      antes=String(existente.texto_atual);
      p048Atualizar_(MC048.gerais,existente,{texto_atual:acao==='ATUALIZAR'?novo:antes,
        status:acao==='RESOLVER'?'RESOLVIDA':'PENDENTE',atualizado_em:agora,
        fechado_em:acao==='RESOLVER'?agora:'',decisao:acao==='RESOLVER'?novo:''});
    }
    const evt='EG48-'+mcHash_(String(rec.chave_envio)+'|'+id+'|'+acao).slice(0,24).toUpperCase();
    if(!hist.some(x=>String(x.id)===evt))p048Inserir_(MC048.log,{id:evt,ocorrencia_id:id,recebimento_id:rec.id,acao,
      texto_anterior:antes,texto_novo:novo,militar_id:rec.militar_id,militar_nome:rec.militar_nome,
      ala_id:rec.ala_id,ala_nome:rec.ala_nome,criado_em:agora});
    mcAudit_('P048_GERAL_'+acao,'OCORRENCIA_GERAL',id,rec.militar_id,{unidade,modalidade,recebimento:rec.id});
  });
}
function p048GeraisParaRelatorio_(){
  if(!p048Instalado_())return [];
  const dia=mc034Hoje_();
  return p048Ler_(MC048.gerais).filter(r=>String(r.status)==='PENDENTE')
    .map(r=>({id:String(r.id),unidade:String(r.unidade),modalidade:String(r.modalidade),
      item:'OCORRÊNCIA GERAL',descricao:String(r.texto_atual),quando:String(r.criado_em),
      status:'PENDENTE',novaHoje:mc034Dia_(r.criado_em)===dia}));
}
function p048GeraisAdmin_(){
  if(!p048Instalado_())return {pendentes:[],oficiais:[]};
  const gerais=p048Ler_(MC048.gerais),unidades=Object.fromEntries(p037Unidades_().map(u=>[u.id,u.nome]));
  const conv=x=>({id:String(x.id),unidade:String(x.unidade),nomeUnidade:unidades[String(x.unidade)]||String(x.unidade),
    modalidade:String(x.modalidade),texto:String(x.texto_atual),quando:String(x.criado_em),atualizadoEm:String(x.atualizado_em),
    militar:String(x.militar_nome),ala:String(x.ala_nome),status:String(x.status)});
  return {pendentes:gerais.filter(x=>x.status==='PENDENTE').map(conv),oficiais:gerais.filter(x=>x.status==='APROVADA').map(conv)};
}
function p048GeraisVersao_(g){
  const agora=mcData_();
  if(String(g.modalidade)==='MATERIAIS'){
    const antes=mcUltimaVersao_(String(g.unidade));
    const json=JSON.stringify(antes.itens);if(json.length>45000)throw mcErro_('Snapshot do mapa excede limite seguro.');
    const v={id:mcUid_('VER'),unidade:g.unidade,numero:antes.numero+1,criado_em:agora,
      autor:'ADMIN_GERAIS_P048',alteracao_id:g.id,snapshot_json:json};
    mcInserir_('VERSOES',v);return {id:v.id,numero:v.numero};
  }
  const antes=mc034Versao_(String(g.unidade)),json=JSON.stringify(antes.itens);
  if(json.length>45000)throw mcErro_('Snapshot de viatura excede limite seguro.');
  const v={id:mcUid_('VV'),unidade:g.unidade,numero:antes.numero+1,criado_em:agora,
    autor:'ADMIN_GERAIS_P048',ocorrencia_id:g.id,snapshot_json:json};
  mc034Inserir_('MC034_VERSOES_VIATURA',v);return {id:v.id,numero:v.numero};
}
function p048GeralDecidir_(p){
  const id=mcValidarTexto_(p.id,100,true),acao=String(p.acao||'');
  if(!['APROVAR','REJEITAR','ENCERRAR'].includes(acao))throw mcErro_('Decisão geral não permitida.');
  return mcTravar_(()=>{
    const g=p048Ler_(MC048.gerais).find(x=>String(x.id)===id);
    if(!g)throw mcErro_('Ocorrência não encontrada.');
    if(String(g.atualizado_em)!==String(p.atualizadoEm))throw mcErro_('A ocorrência mudou. Atualize o painel.');
    if(acao==='ENCERRAR'&&g.status!=='APROVADA')throw mcErro_('Apenas ocorrências oficiais podem ser encerradas nesta tela.');
    if(acao!=='ENCERRAR'&&g.status!=='PENDENTE')throw mcErro_('Esta ocorrência já foi encerrada ou analisada.');
    const texto=mcValidarTexto_(p.observacao,1000,acao!=='APROVAR');
    let versao=null;
    if(acao==='APROVAR'||acao==='ENCERRAR')versao=p048GeraisVersao_(g);
    const status={APROVAR:'APROVADA',REJEITAR:'REJEITADA',ENCERRAR:'ENCERRADA'}[acao],agora=mcData_();
    p048Atualizar_(MC048.gerais,g,{status,texto_atual:acao==='APROVAR'?texto:String(g.texto_atual),atualizado_em:agora,fechado_em:acao==='APROVAR'?'':agora,
      decisao:texto,versao_aprovada:versao?versao.id:String(g.versao_aprovada||'')});
    p048Inserir_(MC048.log,{id:mcUid_('EG48'),ocorrencia_id:id,recebimento_id:'',acao:'ADMIN_'+acao,
      texto_anterior:String(g.texto_atual),texto_novo:texto||String(g.texto_atual),militar_id:'ADMIN',
      militar_nome:'ADMIN',ala_id:'',ala_nome:'',criado_em:agora});
    mcAudit_('P048_GERAL_ADMIN_'+acao,'OCORRENCIA_GERAL',id,'ADMIN',
      {unidade:g.unidade,modalidade:g.modalidade,versao:versao?versao.id:'',justificativa:texto});
    return {id,status,versao:versao?versao.numero:null};
  });
}
/** P048 — catálogo de conjuntos: cada componente mantém seu ID e histórico. */
function p048Kit_(x){return x&&x.ehConjunto===true;}
function p048ValidarVinculos_(itens){
  const ids=new Map(itens.map(x=>[String(x.id),x]));
  itens.forEach(x=>{
    if(!x.conjuntoId)return;
    const pai=ids.get(String(x.conjuntoId));
    if(!pai||!p048Kit_(pai)||String(pai.ativo||'SIM')==='NAO')throw mcErro_('Conjunto pai inexistente ou inativo.');
    if(String(x.id)===String(pai.id)||pai.conjuntoId)throw mcErro_('Não é permitido conjunto dentro de conjunto.');
    if(String(x.grupo)!==String(pai.grupo))throw mcErro_('Material e conjunto devem permanecer no mesmo compartimento.');
  });
}
function p048KitComposicao_(p){
  const unidade=mc035Unidade_(p.unidade),id=mcValidarTexto_(p.id,120,true);
  if(!Array.isArray(p.componentes)||p.componentes.length>120)throw mcErro_('Seleção de componentes inválida.');
  const lista=p.componentes.map(String),vistos=new Set(lista);
  if(vistos.size!==lista.length||vistos.has(id))throw mcErro_('Componente duplicado ou inválido.');
  return mcTravar_(()=>{
    const v=mcUltimaVersao_(unidade);
    if(String(v.id)!==String(p.versaoId))throw mcErro_('Mapa atualizado. Reabra os conjuntos.');
    const itens=JSON.parse(JSON.stringify(v.itens)),pai=itens.find(x=>String(x.id)===id);
    if(!pai||!p048Kit_(pai)||String(pai.ativo||'SIM')==='NAO')throw mcErro_('Conjunto inativo ou ausente.');
    lista.forEach(x=>{const it=itens.find(a=>String(a.id)===x);if(!it||p048Kit_(it)||String(it.ativo||'SIM')==='NAO')throw mcErro_('Somente materiais ativos podem integrar o conjunto.');
      if(it.grupo!==pai.grupo)throw mcErro_('Mova o material para a área física do conjunto antes de vinculá-lo.');});
    itens.forEach(it=>{if(String(it.conjuntoId||'')===id)delete it.conjuntoId;});
    itens.forEach(it=>{if(vistos.has(String(it.id)))it.conjuntoId=id;});
    p048ValidarVinculos_(itens);
    return p036Publicar_(unidade,v,itens,'P048_COMPOSICAO_CONJUNTO_EDITADA',id,
      {componentes:v.itens.filter(it=>String(it.conjuntoId||'')===id).map(it=>it.id)},
      {componentes:lista});
  });
}
/** Plano explícito: nunca reclassificar por similaridade de nomes. */
function p048MigrarItens_(un,lista){
  const it=JSON.parse(JSON.stringify(lista)),by=Object.fromEntries(it.map(x=>[x.id,x]));
  if(un!=='UR3579')it.forEach(x=>{if(Array.isArray(x.componentesConjunto)&&x.componentesConjunto.length)x.ehConjunto=true;});
  const find=id=>{const x=by[un+'-'+id];if(!x)throw mcErro_('Item esperado não encontrado em '+un+': '+id);return x;};
  const serie=(ini,fim)=>Array.from({length:fim-ini+1},(_,i)=>'I'+String(ini+i).padStart(3,'0'));
  const mudar=(ids,grupo,kit)=>ids.forEach(id=>{const x=find(id);x.grupo=grupo;if(kit)x.conjuntoId=kit;else delete x.conjuntoId;});
  const criar=(id,nome,grupo,componentes)=>{
    const uid='KIT-'+un+'-'+id;if(by[uid])throw mcErro_('Conjunto criado anteriormente, mas migração não consta como concluída.');
    const kit={id:uid,tipo:'MATERIAL',nome,grupo,quantidade:1,ativo:'SIM',ordem:it.length+1,
      observacaoOficial:'',condicao:'SEM_REGISTRO',ehConjunto:true,origem:'P048_MIGRACAO_APROVADA'};
    it.push(kit);by[uid]=kit;mudar(componentes,grupo,uid);
  };
  if(un==='ABT0478'){
    criar('APH','BOLSA DE ATENDIMENTO PRÉ-HOSPITALAR (CONJUNTO)','CABINE',serie(31,50));
  }else if(un==='ABTS0216'){
    mudar(serie(1,7),'CABINE');
    const f=find('I022');f.grupo='BOX 2';f.ehConjunto=true;
    mudar(serie(23,33),'BOX 2',f.id);find('I034').grupo='BOX 2';
    criar('SERRA_SABRE','CONJUNTO SERRA SABRE','BOX 2',serie(35,38));
    criar('BOLSA_LONA_VERDE','BOLSA DE LONA VERDE (CONJUNTO)','BOX 3',serie(39,42));
    const m=find('I060');m.nome='BOLSA PRETA MARET — SALVAMENTO TERRESTRE (CONJUNTO)';m.ehConjunto=true;
    mudar(serie(44,59),'BOX 3',m.id);
    find('I012').nome='CORTA-FRIO MÉDIO';
    find('I016').nome='CHAVE COMBINADA STORZ';delete find('I016').medidaPendente;
    find('I094').nome='GANCHO CROQUE';
  }else if(un==='ASL4676'){
    mudar(serie(1,7),'CABINE — BANCOS E PORTA-LUVAS');
    mudar(['I008','I014'],'SUPORTE METÁLICO SUPERIOR');
    mudar(serie(9,13).concat(serie(15,18)),'CAÇAMBA');
    criar('BOLSA_PRIMEIROS_SOCORROS','BOLSA PRIMEIROS SOCORROS (CONJUNTO)','CAÇAMBA',serie(19,36));
    criar('BOLSA_SALVAMENTO_ALTURA','BOLSA SALVAMENTO ALTURA (CONJUNTO)','CAÇAMBA',serie(37,53));
    criar('BOLSA_PRETA_ALTURA','BOLSA PRETA DE ALTURA (CONJUNTO)','CAÇAMBA',serie(54,58));
    criar('CAIXA_PRETA_DEWALT','CAIXA PRETA DEWALT (CONJUNTO)','CAÇAMBA',serie(59,63));
    find('I013').nome='HALLIGAN';
  }else if(un==='ASF6143'){
    it.forEach(x=>x.ativo='NAO');
  }else if(un==='SAO'){
    const lotus=find('I067');lotus.nome='CAIXA DE FERRAMENTAS LOTUS PRETA E AMARELA (CONJUNTO)';lotus.ehConjunto=true;
    mudar(serie(68,77),lotus.grupo,lotus.id);
    find('I028').nome='RETINIDA';
    const grifo=find('I055');
    if(Array.isArray(grifo.componentesConjunto))grifo.componentesConjunto=grifo.componentesConjunto.map(s=>String(s).replace(/GRINFO/gi,'GRIFO').replace(/\s*\(GRAFIA A CONFERIR\)/gi,''));
    grifo.nome=String(grifo.nome).replace(/GRINFO/gi,'GRIFO');
  }
  p048ValidarVinculos_(it);
  return it;
}
function P048_DIAGNOSTICAR_(){
  const plano={momento:mcData_(),instalado:p048Instalado_(),mapas:[],alertas:[],gravacoes:false};
  const concluidos=new Set(mcRegistros_('CONFIG').filter(x=>String(x.chave).startsWith('P048_MIGRADO_')).map(x=>String(x.chave).slice('P048_MIGRADO_'.length)));
  ['ABT0478','ABTS0216','ASL4676','ASF6143','UR3579','SAO'].forEach(u=>{
    const v=mcUltimaVersao_(u),orig=v.itens,prox=concluidos.has(u)?orig:p048MigrarItens_(u,orig),json=JSON.stringify(prox);
    const ativos=orig.filter(i=>String(i.ativo||'SIM')!=='NAO').length,ativosDepois=prox.filter(i=>String(i.ativo||'SIM')!=='NAO').length;
    plano.mapas.push({unidade:u,migrado:concluidos.has(u),versaoAtual:v.numero,versaoId:v.id,originais:orig.length,depois:prox.length,
      ativosAntes:ativos,ativosDepois,novoSnapshotBytes:json.length,alterado:JSON.stringify(orig)!==JSON.stringify(prox)});
    if(json.length>45000)plano.alertas.push(u+': snapshot excede 45.000 caracteres');
    if(!concluidos.has(u)&&v.numero!==1)plano.alertas.push(u+': versão vigente não é 1; precisa revalidar plano antes de migrar.');
  });
  const sheets=Object.keys(MC048.headers).filter(s=>mcSs_().getSheetByName(s));
  if(sheets.length===1)plano.alertas.push('Instalação de abas parcial');
  return plano;
}
/**
 * EXECUTAR SOMENTE NA HOMOLOGAÇÃO DEPOIS DE FAZER BACKUP E CONFERIR DIAGNÓSTICO.
 * Reexecutável: cada unidade concluída é registrada individualmente em CONFIG.
 * Nunca exclui versão nem apaga ocorrência.
 */
function P048_INSTALAR_HOMOLOGACAO_(){
  const plano=P048_DIAGNOSTICAR_();
  if(plano.alertas.length)throw mcErro_('Diagnóstico P048 com alertas: '+plano.alertas.join('; '));
  Object.keys(MC048.headers).forEach(nome=>{
    if(!mcSs_().getSheetByName(nome)){
      const s=mcSs_().insertSheet(nome);s.getRange(1,1,1,MC048.headers[nome].length).setValues([MC048.headers[nome]]);
      s.setFrozenRows(1);
    }else p048Sheet_(nome);
  });
  const status=[];
  ['ABT0478','ABTS0216','ASL4676','ASF6143','UR3579','SAO'].forEach(un=>{
    const key='P048_MIGRADO_'+un;
    if(mcRegistros_('CONFIG').some(r=>String(r.chave)===key)){status.push({unidade:un,resultado:'JA_MIGRADO'});return;}
    const atual=mcUltimaVersao_(un);
    // Regra restritiva: esta migração foi derivada dos snapshots da planilha enviada (v1).
    if(atual.numero!==1)throw mcErro_(un+': versão diferente de 1. Migração pausada sem sobrescrever alterações recentes.');
    const novo=p048MigrarItens_(un,atual.itens);
    if(JSON.stringify(novo)!==JSON.stringify(atual.itens)){
      const r=p036Publicar_(un,atual,novo,'P048_MIGRACAO_FISICA_E_CONJUNTOS',un,
        {versao:atual.numero,registros:atual.itens.length},{registros:novo.length});
      mcInserir_('CONFIG',{chave:key,valor:r.versaoId});status.push({unidade:un,resultado:'MIGRADO',novaVersao:r.numero});
    }else{
      mcInserir_('CONFIG',{chave:key,valor:'SEM_ALTERACAO'});status.push({unidade:un,resultado:'SEM_ALTERACAO'});
    }
  });
  return {instalado:true,status,verificar:'P048_DIAGNOSTICAR novamente e testar /dev'};
}
function P048_VALIDAR_POS_INSTALACAO_(){
  const status={instalado:p048Instalado_(),mapas:[],alteracoesAtivas:mcRegistros_('ALTERACOES').filter(x=>x.status==='PENDENTE').length,
    viaturasAtivas:mc034Ler_('MC034_OCORRENCIAS_VIATURA').filter(x=>x.status==='ABERTA').length};
  ['ABT0478','ABTS0216','ASL4676','ASF6143','UR3579','SAO'].forEach(un=>{
    const v=mcUltimaVersao_(un),ativos=v.itens.filter(x=>String(x.ativo||'SIM')!=='NAO'),kits=ativos.filter(x=>x.ehConjunto===true);
    p048ValidarVinculos_(v.itens);
    status.mapas.push({unidade:un,versao:v.numero,registros:v.itens.length,ativos:ativos.length,conjuntos:kits.length});
  });
  return status;
}


/** P048 — comandos visíveis no seletor Executar do Apps Script.
 * O sufixo _ das funções internas torna-as invisíveis nesse seletor.
 * NÃO REMOVER estas rotinas; elas são usadas no procedimento simples.
 */
function P048_DIAGNOSTICAR() {
  const r=P048_DIAGNOSTICAR_();
  console.log('P048_DIAGNOSTICO: '+JSON.stringify(r));
  return r;
}

function P048_INSTALAR_HOMOLOGACAO() {
  // Bloqueio intencional de implantação na produção pelo roteiro de homologação.
  if (mcSs_().getName() !== 'MAPA_CARGA_HOMOLOGACAO_P048') {
    throw mcErro_('INSTALACAO BLOQUEADA: abra somente a copia da planilha chamada MAPA_CARGA_HOMOLOGACAO_P048.');
  }
  const r=P048_INSTALAR_HOMOLOGACAO_();
  console.log('P048_INSTALACAO: '+JSON.stringify(r));
  return r;
}

function P048_VALIDAR_POS_INSTALACAO() {
  const r=P048_VALIDAR_POS_INSTALACAO_();
  console.log('P048_VALIDACAO: '+JSON.stringify(r));
  return r;
}

```