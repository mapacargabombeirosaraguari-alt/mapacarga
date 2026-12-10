# Referências legadas — 11_LEGADO_CORE_API.md

Código do usuário fornecido para paridade, NÃO executar no novo app. Manter todas as regras, mas substituir serviços Apps Script. A única transformação semântica no Core de referência é a extração dos dois binários P060 para assets; CRLF normalizado a LF.

## Core(1).txt

SHA-256 do original: 0c937c678aec76fa70cf104dca0405c87dd2fd363a122f91efe039fb6bf11c9d

```javascript

/**
 * MAPA CARGA — PILOTO ABT 0478 v0.3
 * Projeto independente, para testes apenas. Não compartilhe a URL como produção.
 * Somente api() e doGet() são expostos à interface; instalador fica separado.
 */
const MC = Object.freeze({
  prefix: 'MC_PILOTO_',
  sheets: {
    CONFIG: ['chave','valor'],
    MILITARES: ['id','nome','ativo'],
    ALAS: ['id','nome','ativo'],
    VERSOES: ['id','unidade','numero','criado_em','autor','alteracao_id','snapshot_json'],
    RECEBIMENTOS: ['id','chave_envio','unidade','versao_id','militar_id','militar_nome','ala_id','ala_nome','criado_em','status'],
    ALTERACOES: ['id','recebimento_id','unidade','item_id','tipo','quantidade_encontrada','descricao_original','origem_ala','criado_em','status','descricao_aprovada','analisado_em','versao_aprovada'],
    VERIFICACOES: ['id','recebimento_id','alteracao_id','resultado','quantidade_encontrada','observacao','criado_em'],
    ANEXOS: ['id','alteracao_id','drive_file_id','nome','criado_em'],
    AUDITORIA: ['id','evento','entidade','entidade_id','responsavel','momento','detalhes']
  }
});

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Mapa Carga — 2ª Cia Araguari')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}

function api(acao, dados) {
  try {
    dados = dados || {};
    // P034: apenas leitura do relatório diário e recebimentos pelo QR Code.
    if (typeof acao === 'string' && acao.indexOf('v034.') === 0)
      return {ok:true, data:(acao==='v034.inicio'||acao==='v034.relatorio') ?
         p059LeituraPublica_(acao,()=>mc034Api_(acao,dados)) : mc034Api_(acao,dados)};
    const publicas = {
      'publico.inicio': () => p059LeituraPublica_(acao,()=>mcInicio_(dados.unidade)),
      'publico.opcoes': () => p059LeituraPublica_(acao,()=>mc038Opcoes_()),
      'publico.fotoOficial': () => p037FotoPublica_(dados),
      'publico.fotoPendencia': () => p052FotoPendenciaPublica_(dados),
      'publico.enviar': () => mcEnviar_(dados),
      'publico.acautelar': () => p052Acautelar_(dados),
      'publico.lacrar': () => p053Lacrar_(dados),
      'publico.operacoesInicio': () => p055Iniciar_(),
      'publico.operacoesItens': () => p055ItensOrigem_(dados),
      'publico.movimentar': () => p055Movimentar_(dados),
      'publico.situacaoServico': () => p055AlterarSituacao_(dados),
      'publico.linksLista': () => p053LinksListar_(),
      'publico.linkVisualizar': () => p053LinkVisualizar_(dados),
      'publico.guiaArvore': () => p060GuiaArvore_(),
      'admin.solicitarCodigo': () => mcSolicitarCodigo_(),
      'admin.validarCodigo': () => mcValidarCodigo_(dados),
    };
    if (publicas[acao]) return {ok:true, data:publicas[acao]()};
    const privadas = {
      'admin.painel': () => mcPainel_(),
      'admin.aprovar': () => mcAprovar_(dados),
      'admin.rejeitar': () => mcRejeitar_(dados),
      'admin.cadastrarMilitar': () => p040CadastrarMilitar_(dados),
      'admin.cadastrarAla': () => mcCadastrarPessoa_(dados, 'ALAS'),
      'admin.pessoasListar': () => p039Listar_(),
      'admin.pessoasEditar': () => p039Editar_(dados),
      'admin.pessoasStatus': () => p039Status_(dados),
      'admin.pessoasOcultar': () => p051OcultarPessoa_(dados),
      'admin.militaresMover': () => p040Mover_(dados),
      'admin.relatorioPeriodo': () => p040RelatorioPeriodo_(dados),
      'admin.foto': () => mcFoto_(dados),
      'admin.viaturas': () => mc034AdminPainel_(),
      'admin.fotoViatura': () => mc034FotoAdmin_(dados),
      'admin.aprovarViatura': () => mc034Aprovar_(dados),
      'admin.rejeitarViatura': () => mc034Rejeitar_(dados),
      'admin.catalogo': () => p036Listar_(dados),
      'admin.catalogoSalvar': () => p036Salvar_(dados),
      'admin.catalogoStatus': () => p036Status_(dados),
      'admin.catalogoOcultar': () => p051OcultarMaterial_(dados),
      'admin.catalogoGrupo': () => p036RenomearGrupo_(dados),
      'admin.catalogoGrupoCriar': () => p036CriarGrupo_(dados),
      'admin.catalogoGrupoRemover': () => p036RemoverGrupo_(dados),
      'admin.unidadesListar': () => p056OrdenarUnidades_(p037ListarUnidades_()),
      'admin.unidadesMover': () => p056MoverUnidade_(dados),
      'admin.unidadesSalvar': () => p037SalvarUnidade_(dados),
      'admin.unidadesStatus': () => p037StatusUnidade_(dados),
      'admin.unidadesOcultar': () => p051OcultarUnidade_(dados),
      'admin.unidadeSituacao': () => p052SituacaoUnidade_(dados),
      'admin.transferenciaGrupos': () => p036Grupos_(mc035Unidade_(dados.destino),mcUltimaVersao_(mc035Unidade_(dados.destino)).itens),
      'admin.transferenciaPrevia': () => p053TransferenciaPrevia_(dados).preview,
      'admin.transferirMateriais': () => p053Transferir_(dados),
      'admin.transferenciasDiagnostico': () => p053DiagnosticoTransferencias_(),
      'admin.linksListar': () => p053LinksAdmin_(),
      'admin.linksSalvar': () => p053LinksSalvar_(dados),
      'admin.linksStatus': () => p053LinkStatus_(dados),
      'admin.fotosMaterial': () => p037FotosDoMaterial_(dados),
      'admin.fotoOficialSalvar': () => p037FotoOficialSalvar_(dados),
      'admin.fotoOficialDeAnexo': () => p037FotoOficialDeAnexo_(dados),
      'admin.fotoAbrir': () => p037FotoAbrir_(dados),
      'admin.fotosLimpezaPrevia': () => p037LimpezaPrevia_(dados),
      'admin.fotosLimpezaExecutar': () => p037LimpezaExecutar_(dados),
      'admin.conjuntoComposicao': () => p048KitComposicao_(dados),
      'admin.gerais': () => p048GeraisAdmin_(),
      'admin.geraisDecidir': () => p048GeralDecidir_(dados)
    };
    if (!privadas[acao]) throw mcErro_('Operação desconhecida.');
    const admin = mcExigirAdmin_(dados.token);
    return {ok:true, data:privadas[acao](admin)};
  } catch (e) {
    try {console.error('MAPA_CARGA_API',acao,e && e.stack ? e.stack : String(e));} catch (_) {}
    return {ok:false, message:e && e.seguro ? e.message : 'Não foi possível concluir a operação. Confira os dados e tente novamente.'};
  }
}
function mcErro_(msg) {const e=new Error(msg);e.seguro=true;return e;}
function mcSs_() {const ss=SpreadsheetApp.getActiveSpreadsheet();if(!ss)throw mcErro_('Projeto não vinculado à planilha.');return ss;}
function mcSh_(name) {const s=mcSs_().getSheetByName(name);if(!s)throw mcErro_('Instale primeiro o piloto na planilha de desenvolvimento.');return s;}
function mcData_() {return new Date().toISOString();}
// P059: memoização exclusivamente durante uma chamada pública de leitura.
// Nenhuma leitura reaproveitada entre requisições; gravações não entram neste escopo.
let P059_LEITURA=null;
function p059LeituraPublica_(acao,fn){
  const anterior=P059_LEITURA, inicio=Date.now();
  const contexto={dados:new Map(),leituras:0,reusos:0};P059_LEITURA=contexto;
  try{return fn();}finally{
    P059_LEITURA=anterior;
    try{console.info('P059_LEITURA '+acao+' '+JSON.stringify({ms:Date.now()-inicio,leituras:contexto.leituras,reusos:contexto.reusos}));}catch(_){}
  }
}
function p059LerUmaVez_(chave,fn){
  const c=P059_LEITURA;if(!c)return fn();
  if(!c.dados.has(chave)){c.dados.set(chave,fn());c.leituras++;}else c.reusos++;
  // Entregar cópia dos registros, inclusive datas, para manter isolamento local.
  return c.dados.get(chave).map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v instanceof Date?new Date(v.getTime()):v])));
}
function mcRegistros_(name) {return p059LerUmaVez_('MC:'+name,()=>p059McRegistrosDireto_(name));}
function p059McRegistrosDireto_(name) {
  const s=mcSh_(name),last=s.getLastRow(),headers=MC.sheets[name];
  if(last<2)return [];
  return s.getRange(2,1,last-1,headers.length).getValues().map((row,i)=>{
    const obj={_linha:i+2};headers.forEach((h,j)=>obj[h]=row[j]);return obj;
  });
}
function mcInserir_(name,obj) {
  const s=mcSh_(name),heads=MC.sheets[name];
  const vals=heads.map(h=>Object.prototype.hasOwnProperty.call(obj,h)?(obj[h]===null?'':obj[h]):'');
  s.getRange(Math.max(s.getLastRow()+1,2),1,1,vals.length).setValues([vals]);
}
function mcAtualizar_(name,obj,patch) {
  const s=mcSh_(name),heads=MC.sheets[name];
  const vals=heads.map(h=>Object.prototype.hasOwnProperty.call(patch,h)?patch[h]:obj[h]);
  s.getRange(obj._linha,1,1,vals.length).setValues([vals]);
}
function mcTravar_(fn) {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(15000))throw mcErro_('Há outra gravação em andamento. Tente novamente.');
  try{return fn();}finally{lock.releaseLock();}
}
function mcUid_(pref) {return pref+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,20).toUpperCase();}
function mcAudit_(evento,entidade,id,autor,detalhes) {
  mcInserir_('AUDITORIA',{id:mcUid_('EVT'),evento,entidade,entidade_id:id,responsavel:autor,momento:mcData_(),detalhes:JSON.stringify(detalhes||{})});
}
function mcUltimaVersao_(unidade) {
  unidade=mc035Unidade_(unidade);
  const v=mcRegistros_('VERSOES').filter(r=>r.unidade===unidade);
  if(!v.length)throw mcErro_('Ainda não existe mapa carregado.');
  const x=v[v.length-1];
  return {id:String(x.id), numero:Number(x.numero), criadoEm:String(x.criado_em), itens:JSON.parse(String(x.snapshot_json))};
}
function mcPendentes_(unidade) {
  unidade=mc035Unidade_(unidade);
  const aprovadas=new Set(mcRegistros_('VERSOES').filter(r=>r.alteracao_id).map(r=>String(r.alteracao_id)));
  p053GarantirUnidadeConsistente_(unidade);
  const locais=p053LocalizacoesAtuais_();
  return mcRegistros_('ALTERACOES')
    .filter(a=>p053UnidadeAtualAlteracao_(a,locais)===unidade&&a.status==='PENDENTE'&&!aprovadas.has(String(a.id)))
    .map(a=>({...a,unidadeOriginal:a.unidade,unidade:p053UnidadeAtualAlteracao_(a,locais)}));
}
function mcVerificacoesPorAlteracao_() {
  const groups={};mcRegistros_('VERIFICACOES').forEach(v=>{
    const id=String(v.alteracao_id);
    if(!groups[id]) groups[id]=[];
    groups[id].push(v);
  });return groups;
}
/** P038 — Opções públicas mínimas, sem abrir qualquer mapa automaticamente. */
function mc038Opcoes_(){
  return {
    unidades:p056OrdenarUnidades_(p037Unidades_().filter(u=>u.ativo&&p052Disponivel_(u.id))).map(u=>({id:u.id,nome:u.nome,categoria:u.categoria,materiais:u.materiais,viatura:u.viatura,disponivel:true})),
    militares:p040OrdenarMilitares_(mcRegistros_('MILITARES').filter(x=>x.ativo==='SIM')).map(x=>({id:x.id,nome:x.nome})),
    alas:mcRegistros_('ALAS').filter(x=>x.ativo==='SIM').map(x=>({id:x.id,nome:x.nome}))
  };
}
function mcInicio_(unidade) {
  unidade=mc035Unidade_(unidade);
  // Permitir leitura do mapa durante indisponibilidade; envio permanece bloqueado no servidor.
  const disponivel=p052Disponivel_(unidade);
  const versao=mcUltimaVersao_(unidade);
  const marco=p057Marco_();
  const recebidos=mcRegistros_('RECEBIMENTOS').filter(r=>r.status==='ENVIADO'&&r.unidade===unidade&&p057DepoisMarco_(r.criado_em,marco));
  const last=recebidos.length?recebidos[recebidos.length-1]:null;
  const conf=mcVerificacoesPorAlteracao_();
  const anexosPendentes=mcRegistros_('ANEXOS');
  return {
    piloto:true, unidade:unidade, titulo:mc034Unidade_(unidade).nome, disponivel,
    movimentacoes:p055ResumoUnidade_(unidade),
    versao:{id:versao.id,numero:versao.numero,criadoEm:versao.criadoEm},
    itens:versao.itens.filter(i=>String(i.ativo||'SIM')!=='NAO'),
    militares:p040OrdenarMilitares_(mcRegistros_('MILITARES').filter(x=>x.ativo==='SIM')).map(x=>({id:x.id,nome:x.nome})),
    alas:mcRegistros_('ALAS').filter(x=>x.ativo==='SIM').map(x=>({id:x.id,nome:x.nome})),
    ultimo:last?{id:last.id,quando:last.criado_em,militar:last.militar_nome,ala:last.ala_nome}:null,
    geraisAbertas:p048GeraisAbertas_(unidade,'MATERIAIS'),
    geraisOficiais:p048GeraisOficiais_(unidade,'MATERIAIS'),
    acautelamentos:p052Abertos_(unidade),
    lacres:p053Lacres_(unidade),
    pendentes:mcPendentes_(unidade).map(p=>{
      const historico=conf[p.id]||[];const recente=historico.length?historico[historico.length-1]:null;
      const ultimaMudanca=[...historico].reverse().find(v=>v.resultado==='MUDOU'&&String(v.observacao||'').trim());
      return {id:p.id,itemId:p.item_id,tipo:p.tipo,quantidade:p.quantidade_encontrada,descricao:p.descricao_original,criadoEm:p.criado_em,
        origem:p.origem_ala,ultimoResultado:recente?recente.resultado:null,ultimaQuantidade:ultimaMudanca?ultimaMudanca.quantidade_encontrada:p.quantidade_encontrada,
        ultimaObservacao:ultimaMudanca?ultimaMudanca.observacao:'',
        descricaoAtual:ultimaMudanca?String(ultimaMudanca.observacao):String(p.descricao_original),verificacoes:historico.length,
        fotos:anexosPendentes.filter(f=>String(f.alteracao_id)===String(p.id)).map(f=>({id:String(f.id)}))};
    })
  };
}
function mcValidarTexto_(value,max,required) {
  const s=String(value??'').trim();
  if(required&&!s)throw mcErro_('Preencha os campos obrigatórios.');
  if(s.length>max)throw mcErro_('Texto maior que o limite permitido.');
  return s;
}
function mcNumero_(value,nullable) {
  if((value===null||value===undefined||value==='')&&nullable)return '';
  if(value===null||value===undefined||value==='')throw mcErro_('Informe a quantidade encontrada.');
  const n=Number(value);if(!Number.isFinite(n)||n<0||!Number.isInteger(n)||n>99999)throw mcErro_('Quantidade deve ser um número inteiro não negativo.');
  return n;
}
function mcHash_(s) {
  const dig=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8);
  return dig.map(b=>(b+256)%256).map(b=>('0'+b.toString(16)).slice(-2)).join('');
}
function mcAnexarFotos_(altId,files) {
  if(!files || !files.length)return;
  if(!Array.isArray(files)||files.length>6)throw mcErro_('São permitidas até 6 fotos por alteração.');
  // P052: não depender da propriedade legada MC_PILOTO_FOTOS.
  const folder=p037PastaEvidencias_();
  const existentes=mcRegistros_('ANEXOS').filter(r=>r.alteracao_id===altId);
  files.forEach((f,i)=>{
    const id=altId+'-IMG'+(i+1);if(existentes.some(x=>x.id===id))return;
    const b64=String(f.base64||'');
    if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length>3200000)throw mcErro_('Imagem inválida ou acima do limite.');
    const bin=Utilities.base64Decode(b64);
    if(bin.length>2300000)throw mcErro_('Cada foto deve ter até 2,3 MB.');
    const file=folder.createFile(Utilities.newBlob(bin,'image/jpeg',id+'.jpg'));
    mcInserir_('ANEXOS',{id,alteracao_id:altId,drive_file_id:file.getId(),nome:id+'.jpg',criado_em:mcData_()});
  });
}
function mcEnviar_(p) {
  const unidade=mc035Unidade_(p.unidade);
  if(!p052Disponivel_(unidade))throw mcErro_('Unidade temporariamente indisponível.');
  const chave=mcValidarTexto_(p.chave,80,true);
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Identificador do envio inválido.');
  const mid=mcValidarTexto_(p.militarId,100,true),aid=mcValidarTexto_(p.alaId,100,true);
  const mudancas=Array.isArray(p.mudancas)?p.mudancas:[];
  const verificacoes=Array.isArray(p.verificacoes)?p.verificacoes:[];
  const gerais=p.gerais===undefined?[]:p.gerais;
  p048ValidarGerais_(gerais);
  if(mudancas.length>15)throw mcErro_('Número de alterações acima do limite deste piloto.');
  const fotosTotais=mudancas.reduce((n,m)=>n+(Array.isArray(m.fotos)?m.fotos.length:0),0);
  if(fotosTotais>6)throw mcErro_('Máximo de 6 fotos por recebimento neste piloto.');
  const nomesItens=new Set(), nomesPend=new Set();
  mudancas.forEach(x=>{
    const id=String(x.itemId);if(nomesItens.has(id))throw mcErro_('Material duplicado no envio.');nomesItens.add(id);
    if(!['QUANTIDADE','CONDICAO'].includes(x.tipo))throw mcErro_('Tipo de alteração inválido.');
    if(x.tipo==='QUANTIDADE')mcNumero_(x.quantidade);
    mcValidarTexto_(x.descricao,800,true);
    if(x.fotos && (!Array.isArray(x.fotos)||x.fotos.length>6))throw mcErro_('Máximo de 6 fotos por alteração.');
  });
  verificacoes.forEach(x=>{
    const id=String(x.id);if(nomesPend.has(id))throw mcErro_('Pendência duplicada.');nomesPend.add(id);
    if(!['IGUAL','MUDOU','RESOLVIDA'].includes(x.resultado))throw mcErro_('Confirmação inválida.');
    if(x.resultado!=='IGUAL')mcValidarTexto_(x.observacao,800,true);
  });
  return mcTravar_(()=>{
    const versao=mcUltimaVersao_(unidade);
    const mil=mcRegistros_('MILITARES').find(x=>x.id===mid&&x.ativo==='SIM');
    const ala=mcRegistros_('ALAS').find(x=>x.id===aid&&x.ativo==='SIM');
    if(!mil||!ala)throw mcErro_('Selecione militar e ala cadastrados.');
    let rec=mcRegistros_('RECEBIMENTOS').find(r=>r.chave_envio===chave);
    if(rec&&(rec.militar_id!==mid||rec.ala_id!==aid||rec.unidade!==unidade))throw mcErro_('O identificador de envio já foi usado com outros dados.');
    if(rec&&rec.status==='ENVIADO')return {id:rec.id,quando:rec.criado_em,repetido:true};
    if(!rec&&String(p.versaoId)!==versao.id)throw mcErro_('O mapa foi atualizado. Recarregue antes de enviar.');
    const mapa=versao.itens;
    const pendentes=mcPendentes_(unidade);
    if(mudancas.some(x=>!mapa.some(it=>it.id===x.itemId && String(it.ativo||'SIM')!=='NAO')))throw mcErro_('Material não encontrado no mapa.');
    const pendIds=new Set(pendentes.map(x=>x.id));
    if(pendIds.size!==verificacoes.length||verificacoes.some(x=>!pendIds.has(x.id)))throw mcErro_('Confira as pendências exibidas antes do envio.');
    verificacoes.forEach(v=>{
      const ant=pendentes.find(x=>x.id===v.id);
      if(v.resultado==='MUDOU'&&ant.tipo==='QUANTIDADE')mcNumero_(v.quantidade);
    });
    if(mudancas.some(x=>pendentes.some(a=>a.item_id===x.itemId)))throw mcErro_('Este material já possui pendência. Atualize a situação existente.');
    p048ChecarGeraisAntes_(unidade,'MATERIAIS',gerais);
    if(!rec){
      rec={id:mcUid_('REC'),chave_envio:chave,unidade:unidade,versao_id:versao.id,
        militar_id:mid,militar_nome:mil.nome,ala_id:aid,ala_nome:ala.nome,criado_em:mcData_(),status:'PROCESSANDO'};
      mcInserir_('RECEBIMENTOS',rec);
    }
    const altExist=mcRegistros_('ALTERACOES'),verExist=mcRegistros_('VERIFICACOES');
    mudancas.forEach(m=>{
      const id='ALT-'+mcHash_(chave+'|'+m.itemId).slice(0,20).toUpperCase();
      if(!altExist.some(x=>x.id===id))mcInserir_('ALTERACOES',{
        id,recebimento_id:rec.id,unidade:unidade,item_id:m.itemId,tipo:m.tipo,
        quantidade_encontrada:m.tipo==='QUANTIDADE'?mcNumero_(m.quantidade):'',
        descricao_original:mcValidarTexto_(m.descricao,800,true),origem_ala:mcValidarTexto_(m.origem||'NÃO IDENTIFICADA',100),
        criado_em:rec.criado_em,status:'PENDENTE'});
      mcAnexarFotos_(id,m.fotos||[]);
    });
    verificacoes.forEach(v=>{
      const id='VER-'+mcHash_(chave+'|'+v.id).slice(0,20).toUpperCase();
      if(verExist.some(x=>x.id===id))return;
      mcInserir_('VERIFICACOES',{id,recebimento_id:rec.id,alteracao_id:v.id,resultado:v.resultado,
        quantidade_encontrada:v.resultado==='MUDOU'?mcNumero_(v.quantidade,true):'',
        observacao:v.resultado!=='IGUAL'?mcValidarTexto_(v.observacao,800,true):'',criado_em:rec.criado_em});
    });
    verificacoes.filter(v=>v.resultado==='RESOLVIDA').forEach(v=>{
      const registro=mcRegistros_('ALTERACOES').find(x=>String(x.id)===String(v.id));
      if(registro&&registro.status==='PENDENTE')mcAtualizar_('ALTERACOES',registro,{status:'RESOLVIDA'});
      mcAudit_('P048_PENDENCIA_MATERIAL_RESOLVIDA','ALTERACAO',v.id,mid,{unidade,observacao:v.observacao});
    });
    p048GravarGeraisNoRecebimento_(unidade,'MATERIAIS',rec,gerais);
    const linha=mcRegistros_('RECEBIMENTOS').find(x=>x.chave_envio===chave);
    mcAtualizar_('RECEBIMENTOS',linha,{status:'ENVIADO'});
    mcAudit_('RECEBIMENTO_ENVIADO','RECEBIMENTO',rec.id,mid,{unidade:unidade,novas:mudancas.length,pendentes:verificacoes.length});
    return {id:rec.id,quando:rec.criado_em,repetido:false};
  });
}

// Acesso administrativo: código temporário enviado ao e-mail fixo, sem senha no código.
function mcSolicitarCodigo_() {
  const cache=CacheService.getScriptCache();
  // P054: cooldown curto, mas protegido no servidor (não basta desabilitar botão).
  const restante=()=>{
    const ate=Number(cache.get('mc_otp_cooldown')||0);
    return Math.max(0,Math.ceil((ate-Date.now())/1000));
  };
  const aguardar=restante();
  if(aguardar)throw mcErro_('Aguarde '+aguardar+' segundos para solicitar um novo código.');
  return mcTravar_(()=>{
    const novamente=restante();
    if(novamente)throw mcErro_('Aguarde '+novamente+' segundos para solicitar um novo código.');
    const aleatorio=Utilities.getUuid().replace(/-/g,'').slice(0,12);
    const code=String(100000+(parseInt(aleatorio,16)%900000));
    const salt=Utilities.getUuid();
    // Se MailApp falhar, não inutilizar o código anterior nem bloquear o reenvio.
    MailApp.sendEmail('mapacargabombeirosaraguari@gmail.com','Código de acesso — Mapa Carga',
      'Código temporário: '+code+'\nValidade: 10 minutos.\nSomente o código mais recente é válido.\nSe não solicitou, ignore.');
    cache.put('mc_otp',JSON.stringify({hash:mcHash_(salt+code),salt,tries:0}),600);
    cache.put('mc_otp_cooldown',String(Date.now()+30000),30);
    return {enviado:true,novoCodigoEmSegundos:30};
  });
}
function mcValidarCodigo_(p) {
  const code=String(p.codigo||'').trim();if(!/^\d{6}$/.test(code))throw mcErro_('Informe o código de seis dígitos.');
  return mcTravar_(()=>{
    const cache=CacheService.getScriptCache(),raw=cache.get('mc_otp');
    if(!raw)throw mcErro_('Código expirado. Solicite outro.');
    const a=JSON.parse(raw);a.tries=Number(a.tries)+1;
    if(a.tries>5){cache.remove('mc_otp');throw mcErro_('Limite de tentativas atingido.');}
    if(mcHash_(a.salt+code)!==a.hash){cache.put('mc_otp',JSON.stringify(a),600);throw mcErro_('Código incorreto.');}
    cache.remove('mc_otp');
    const token=Utilities.getUuid()+Utilities.getUuid();
    cache.put('mc_sess_'+mcHash_(token),JSON.stringify({email:'mapacargabombeirosaraguari@gmail.com',at:mcData_()}),21600);
    return {token,expiraEmHoras:6};
  });
}
function mcExigirAdmin_(token) {
  if(typeof token!=='string'||token.length<30)throw mcErro_('Acesso administrativo necessário.');
  const raw=CacheService.getScriptCache().get('mc_sess_'+mcHash_(token));
  if(!raw)throw mcErro_('Sessão administrativa encerrada. Faça novo acesso.');
  return JSON.parse(raw);
}
function mcPainel_() {
  // P054: o painel administrativo NÃO depende do recebimento da ABT 0478.
  // A Administração permanece acessível mesmo quando qualquer unidade está indisponível.
  const unidades=p037Unidades_();
  const militares=p040OrdenarMilitares_(mcRegistros_('MILITARES').filter(x=>x.ativo==='SIM')).map(x=>({id:x.id,nome:x.nome}));
  const alas=mcRegistros_('ALAS').filter(x=>x.ativo==='SIM').map(x=>({id:x.id,nome:x.nome}));
  const mapas=Object.fromEntries(unidades.filter(u=>u.ativo&&mc035Habilitado_(u.id)).map(u=>[u.id,mcUltimaVersao_(u.id)]));
  const pendentesTodas=unidades.filter(u=>mapas[u.id]).flatMap(u=>mcPendentes_(u.id));
  const fotos=mcRegistros_('ANEXOS');const latest=mcVerificacoesPorAlteracao_();
  const pend=pendentesTodas.map(a=>{
    const vs=latest[a.id]||[];const changed=vs.filter(v=>v.resultado==='MUDOU');const last=changed.length?changed[changed.length-1]:null;
    const ref=(mapas[a.unidade]&&mapas[a.unidade].itens.find(i=>i.id===a.item_id))||null;
    return {id:a.id,unidade:a.unidade,itemNome:ref?String(ref.nome):String(a.item_id),quantidadeOficial:ref?ref.quantidade:null,itemId:a.item_id,tipo:a.tipo,quantidade:a.quantidade_encontrada,
      atualizadoEm:vs.length?String(vs[vs.length-1].criado_em):String(a.criado_em),
      quantidadeRecente:last&&last.quantidade_encontrada!==''?last.quantidade_encontrada:a.quantidade_encontrada,
      descricao:a.descricao_original,descricaoRecente:last?last.observacao:'',origin:a.origem_ala,
      criadoEm:a.criado_em,verificacoes:vs.length,fotos:fotos.filter(f=>f.alteracao_id===a.id).map(f=>({id:f.id,nome:f.nome}))};
  });
  return {pendentes:pend,militares,alas,
    versao:mapas.ABT0478?{id:mapas.ABT0478.id,numero:mapas.ABT0478.numero,criadoEm:mapas.ABT0478.criadoEm}:null,
    unidades:unidades.map(u=>({id:u.id,nome:u.nome,ativo:u.ativo})),revisao:Object.values(mapas).reduce((n,v)=>n+v.itens.filter(x=>x.revisao==='REVISAR'&&String(x.ativo||'SIM')!=='NAO').length,0),versoes:Object.fromEntries(Object.entries(mapas).map(([u,v])=>[u,v.numero]))};
}
function mcFoto_(p) {
  const row=mcRegistros_('ANEXOS').find(x=>x.id===p.id);
  if(!row)throw mcErro_('Foto não encontrada.');
  const blob=DriveApp.getFileById(row.drive_file_id).getBlob();
  if(blob.getBytes().length>2400000)throw mcErro_('Foto acima do limite para visualização.');
  return {dataUri:'data:image/jpeg;base64,'+Utilities.base64Encode(blob.getBytes())};
}
function mcAprovar_(p) {
  const id=mcValidarTexto_(p.id,100,true),descr=mcValidarTexto_(p.descricao,800,false);
  return mcTravar_(()=>{
    const a=mcRegistros_('ALTERACOES').find(x=>x.id===id);
    if(!a)throw mcErro_('Alteração não encontrada.');
    const existing=mcRegistros_('VERSOES').find(x=>x.alteracao_id===id);
    if(existing)return {versao:existing.id,jaAprovado:true};
    if(a.status!=='PENDENTE')throw mcErro_('Alteração já analisada.');
    // O piloto ainda não oferece resolução de avaria: nunca publique uma
    // condição COM_ALTERACAO sem descrição visível ao recebedor.
    if(a.tipo==='CONDICAO'&&!descr)throw mcErro_('Para aprovar uma avaria, descreva a condição do material. A resolução de avarias ainda não está disponível no piloto.');
    const todasVer=mcRegistros_('VERIFICACOES').filter(v=>v.alteracao_id===id);
    const atualizado=todasVer.length?String(todasVer[todasVer.length-1].criado_em):String(a.criado_em);
    if(String(p.atualizadoEm)!==atualizado)throw mcErro_('A alteração recebeu uma nova verificação. Atualize o painel antes de aprovar.');
    const unidadeAtual=p053UnidadeAtualAlteracao_(a);
    p053GarantirUnidadeConsistente_(unidadeAtual);
    const versao=mcUltimaVersao_(unidadeAtual);
    const item=versao.itens.find(x=>x.id===a.item_id);
    if(!item)throw mcErro_('O material não existe mais na versão atual.');
    const newItems=JSON.parse(JSON.stringify(versao.itens));
    const alvo=newItems.find(x=>x.id===a.item_id);
    const conf=mcRegistros_('VERIFICACOES').filter(v=>v.alteracao_id===id&&v.resultado==='MUDOU');
    const last=conf.length?conf[conf.length-1]:null;
    let q=a.quantidade_encontrada;
    if(last&&last.quantidade_encontrada!=='')q=last.quantidade_encontrada;
    if(p.quantidade!==null&&p.quantidade!==undefined&&p.quantidade!=='')q=p.quantidade;
    if(a.tipo==='QUANTIDADE')alvo.quantidade=mcNumero_(q);
    if(a.tipo==='CONDICAO')alvo.condicao='COM_ALTERACAO';
    alvo.observacaoOficial=descr;
    const novo={id:mcUid_('VER'),unidade:unidadeAtual,numero:versao.numero+1,criado_em:mcData_(),
      autor:'ADMIN',alteracao_id:id,snapshot_json:JSON.stringify(newItems)};
    if(novo.snapshot_json.length>45000)throw mcErro_('Mapa próximo do limite de planilha.');
    // Publicação atômica lógica: só existe versão vigente após escrita integral desta linha.
    mcInserir_('VERSOES',novo);
    try{
      mcAtualizar_('ALTERACOES',a,{status:'APROVADA',descricao_aprovada:descr,analisado_em:novo.criado_em,versao_aprovada:novo.id});
      mcAudit_('ALTERACAO_APROVADA','ALTERACAO',id,'ADMIN',{
        unidadeOriginal:a.unidade,unidadeAtual,versaoAnterior:versao.id,versaoNova:novo.id,
        antes:{quantidade:item.quantidade,condicao:item.condicao,obs:item.observacaoOficial},
        depois:{quantidade:alvo.quantidade,condicao:alvo.condicao,obs:alvo.observacaoOficial},original:a.descricao_original});
    }catch(err){console.error('Pós-publicação pendente; versão preservada: '+novo.id,err);}
    return {versao:novo.id,numero:novo.numero};
  });
}
function mcRejeitar_(p) {
  return mcTravar_(()=>{
    const a=mcRegistros_('ALTERACOES').find(x=>x.id===p.id);
    if(!a||a.status!=='PENDENTE')throw mcErro_('Alteração não está pendente.');
    const v=mcRegistros_('VERIFICACOES').filter(x=>x.alteracao_id===a.id);
    const atualizado=v.length?String(v[v.length-1].criado_em):String(a.criado_em);
    if(String(p.atualizadoEm)!==atualizado)throw mcErro_('Alteração atualizada por outro militar. Recarregue antes de rejeitar.');
    const justificativa=mcValidarTexto_(p.justificativa,800,true);
    mcAtualizar_('ALTERACOES',a,{status:'REJEITADA',descricao_aprovada:justificativa,analisado_em:mcData_()});
    mcAudit_('ALTERACAO_REJEITADA','ALTERACAO',a.id,'ADMIN',{motivo:justificativa,original:a.descricao_original});
    return {rejeitada:true};
  });
}
function mcCadastrarPessoa_(p,table) {
  const nome=mcValidarTexto_(p.nome,120,true);
  return mcTravar_(()=>{
    if(mcRegistros_(table).some(x=>String(x.ativo)!=='OCULTO'&&String(x.nome).trim().toLocaleLowerCase('pt-BR')===nome.toLocaleLowerCase('pt-BR')))
      throw mcErro_('Este nome já está cadastrado.');
    const id=mcUid_(table==='MILITARES'?'MIL':'ALA');
    mcInserir_(table,{id,nome,ativo:'SIM'});
    mcAudit_('CADASTRO_CRIADO',table,id,'ADMIN',{nome});
    return {id,nome};
  });
}

/** P060 — página oficial ITO 06 fornecida pelo gestor (p. 19/20).
 * Conteúdo fixo, sem leitura da planilha/Drive e sem dados enviados na tela inicial.
 * Somente a rota público.guiaArvore retorna os dois arquivos. Não aceita IDs nem URLs.
 */
function p060GuiaArvore_(){
  // Arquivos extraídos byte a byte do dataUri e previewUri originais, sem alteração.
  // Nova aplicação: servir sob demanda assets/V-Arvore_ITO06.pdf e assets/V-Arvore_ITO06.png.
  // Não executar esta função de referência; implementar equivalente no backend.
  return {titulo:'V-Árvore — avaliação de risco', dataUri: '[asset PDF]', previewUri:'[asset PNG]'};
}


```