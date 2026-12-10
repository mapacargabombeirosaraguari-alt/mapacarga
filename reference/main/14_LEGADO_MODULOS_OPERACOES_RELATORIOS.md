# Referências legadas — 14_LEGADO_MODULOS_OPERACOES_RELATORIOS.md

Código do usuário fornecido para paridade, NÃO executar no novo app. Manter todas as regras, mas substituir serviços Apps Script. A única transformação semântica no Core de referência é a extração dos dois binários P060 para assets; CRLF normalizado a LF.

## VeículosP034.txt

SHA-256 do original: 79fc5d5098a39023e56c9f9dccb378d72a638ebe6c45b06ed96dba861c417ef2

```javascript

/**
 * MAPA CARGA P034-R3 — módulo ADITIVO.
 * Viaturas operacionais: recebimento rápido por exceção + relatório diário público.
 * Nenhum cabeçalho nem registro do P033 é modificado.
 */
const MC034 = Object.freeze({
  tz:'America/Sao_Paulo',
  unidades:[
    {id:'ABT0478',nome:'ABT 0478 (HMG5283)',categoria:'OPERACIONAL',materiais:true,viatura:true,aguaBomba:true},
    {id:'ABTS0216',nome:'ABTS 0216 (SYZ0C16)',categoria:'OPERACIONAL',materiais:false,viatura:true,aguaBomba:true},
    {id:'ASL4676',nome:'ASL 4676 (QXW4G76)',categoria:'OPERACIONAL',materiais:false,viatura:true,aguaBomba:false},
    {id:'ASF6143',nome:'ASL 6143 (QXW6B43)',categoria:'OPERACIONAL',materiais:false,viatura:true,aguaBomba:false},
    {id:'UR3579',nome:'UR 3579 (SHR3F79)',categoria:'OPERACIONAL',materiais:false,viatura:true,aguaBomba:false},
    {id:'SAO',nome:'Sala de Apoio Operacional',categoria:'SAO',materiais:false,viatura:false,aguaBomba:false}
  ],
  // Lista única: o militar registra somente alterações nos itens que couberem,
  // sem marcar 'Conforme' nem classificar os demais como não aplicáveis.
  itens:[
    {id:'COMBUSTIVEL',nome:'Combustível e ARLA (quando aplicável)'},
    {id:'FLUIDOS',nome:'Óleo do motor e líquido de arrefecimento (quando aplicável)'},
    {id:'PNEUS',nome:'Pneus e rodas (quando aplicável)'},
    {id:'FREIOS',nome:'Freios e direção (quando aplicável)'},
    {id:'PAINEL',nome:'Partida, bateria, painel e avisos de falha (quando aplicável)'},
    {id:'LUZES',nome:'Faróis, setas, freio e sinalização de emergência (quando aplicável)'},
    {id:'SIRENE_RADIO',nome:'Sirene e rádio de comunicação (quando aplicável)'},
    {id:'GERAL',nome:'Vazamentos, danos aparentes e segurança da cabine (quando aplicável)'},
    {id:'TRIANGULO_MACACO_ADAPTADOR',nome:'Triângulo, macaco e adaptador (quando aplicável)'},
    {id:'AGUA',nome:'Nível de água do tanque (quando aplicável)'},
    {id:'BOMBA',nome:'Bomba de incêndio ou kit pick-up — condição e funcionamento (quando aplicável)'}
  ],
  sheets:{
    MC034_RECEBIMENTOS_VIATURA:['id','chave_envio','unidade','militar_id','militar_nome','ala_id','ala_nome','criado_em','status'],
    MC034_RESPOSTAS_VIATURA:['id','recebimento_id','unidade','item_id','resultado','observacao','criado_em'],
    MC034_OCORRENCIAS_VIATURA:['id','recebimento_id','unidade','item_id','descricao_original','criado_em','status','fechado_em','fechado_por','justificativa_fechamento'],
    MC034_ACOMPANHAMENTOS_VIATURA:['id','recebimento_id','ocorrencia_id','resultado','observacao','criado_em'],
    MC034_ANEXOS_VIATURA:['id','ocorrencia_id','drive_file_id','criado_em'],
    MC034_VERSOES_VIATURA:['id','unidade','numero','criado_em','autor','ocorrencia_id','snapshot_json']
  }
});
function mc034Sheet_(nome) {
  if(!Object.prototype.hasOwnProperty.call(MC034.sheets,nome))throw mcErro_('Tabela desconhecida.');
  const sh=mcSs_().getSheetByName(nome);
  if(!sh)throw mcErro_('Módulo P034 não instalado. Execute primeiro o diagnóstico e a instalação.');
  const head=MC034.sheets[nome], actual=sh.getRange(1,1,1,head.length).getDisplayValues()[0];
  if(head.some((h,i)=>actual[i]!==h))throw mcErro_('Cabeçalho incompatível em '+nome+'. Não grave dados antes de conferir.');
  return sh;
}
function mc034Ler_(nome) {return p059LerUmaVez_('MC034:'+nome,()=>p059Mc034LerDireto_(nome));}
function p059Mc034LerDireto_(nome) {
  const sh=mc034Sheet_(nome),heads=MC034.sheets[nome],last=sh.getLastRow();
  if(last<2)return [];
  return sh.getRange(2,1,last-1,heads.length).getValues().map((r,i)=>{
    const x={_linha:i+2};heads.forEach((h,j)=>x[h]=r[j]);return x;
  });
}
function mc034Inserir_(nome,obj) {
  const sh=mc034Sheet_(nome),heads=MC034.sheets[nome];
  sh.getRange(Math.max(2,sh.getLastRow()+1),1,1,heads.length)
    .setValues([heads.map(h=>Object.prototype.hasOwnProperty.call(obj,h)?obj[h]:'')]);
}
function mc034Unidade_(id){return p037Unidades_().find(u=>u.id===String(id||'')&&u.ativo!==false);}
function mc034Itens_(un){return un&&un.viatura?MC034.itens:[];}
function mc034Hoje_(){return Utilities.formatDate(new Date(),MC034.tz,'yyyy-MM-dd');}
function mc034Dia_(data){
  const d=(data instanceof Date)?data:new Date(String(data));
  return isNaN(d.valueOf())?'':Utilities.formatDate(d,MC034.tz,'yyyy-MM-dd');
}
function mc034DataPublica_(){return mc034Hoje_();}
function mc034Versao_(unidade){
  const versoes=mc034Ler_('MC034_VERSOES_VIATURA').filter(x=>String(x.unidade)===String(unidade));
  if(!versoes.length)throw mcErro_('Mapa oficial da viatura não inicializado. Execute o diagnóstico P034-R2.');
  const x=versoes[versoes.length-1];
  let itens;
  try{itens=JSON.parse(String(x.snapshot_json));}catch(_){throw mcErro_('Snapshot da viatura inválido. Não grave novos dados.');}
  if(!Array.isArray(itens)||!Number.isInteger(Number(x.numero)))throw mcErro_('Versão da viatura incompatível.');
  return {id:String(x.id),numero:Number(x.numero),itens,criadoEm:String(x.criado_em)};
}
function mc034JaPublicadas_(){
  return new Set(mc034Ler_('MC034_VERSOES_VIATURA').map(v=>String(v.ocorrencia_id)).filter(Boolean));
}
function mc034Pendentes_(unidade){
  const publicadas=mc034JaPublicadas_();
  return mc034Ler_('MC034_OCORRENCIAS_VIATURA')
    .filter(x=>x.unidade===unidade&&x.status==='ABERTA'&&!publicadas.has(String(x.id)));
}
function mc034Inicio_(){
  const unidadesAtivas=p037Unidades_().filter(u=>u.ativo&&p052Disponivel_(u.id));
  const viaturasAtivas=unidadesAtivas.filter(u=>u.viatura);
  const marco=p057Marco_();
  const r=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').filter(x=>x.status==='ENVIADO'&&p057DepoisMarco_(x.criado_em,marco));
  const ultimos={};r.forEach(x=>ultimos[x.unidade]={id:x.id,quando:x.criado_em,militar:x.militar_nome,ala:x.ala_nome});
  const acompanhamentos=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA');
  const fotosPendentes=mc034Ler_('MC034_ANEXOS_VIATURA');
  const versoes=Object.fromEntries(viaturasAtivas.map(u=>[u.id,mc034Versao_(u.id)]));
  return {
    unidades:p056OrdenarUnidades_(unidadesAtivas).map(u=>({id:u.id,nome:u.nome,categoria:u.categoria,materiais:u.materiais,viatura:u.viatura})),
    itensPorUnidade:Object.fromEntries(viaturasAtivas.map(u=>[u.id,versoes[u.id].itens.map(i=>({id:i.id,nome:i.nome,observacaoOficial:i.observacaoOficial||''}))])),
    versoesPorUnidade:Object.fromEntries(Object.entries(versoes).map(([id,v])=>[id,{id:v.id,numero:v.numero}])),
    ultimos:ultimos,
    geraisPorUnidade:Object.fromEntries(viaturasAtivas.map(u=>[u.id,{abertas:p048GeraisAbertas_(u.id,'VIATURA'),oficiais:p048GeraisOficiais_(u.id,'VIATURA')}])),
    pendentes:viaturasAtivas.reduce((a,u)=>{
      a[u.id]=mc034Pendentes_(u.id).map(x=>{
        const seg=acompanhamentos.filter(z=>z.ocorrencia_id===x.id);const recente=seg.length?seg[seg.length-1]:null;
        const ultimaMudanca=[...seg].reverse().find(v=>v.resultado==='MUDOU'&&String(v.observacao||'').trim());
        return {id:x.id,itemId:x.item_id,descricao:x.descricao_original,
          descricaoAtual:ultimaMudanca?String(ultimaMudanca.observacao):String(x.descricao_original),quando:x.criado_em,
          ultimaConfirmacao:recente?{resultado:recente.resultado,observacao:recente.observacao,quando:recente.criado_em}:null,
          fotos:fotosPendentes.filter(f=>String(f.ocorrencia_id)===String(x.id)).map(f=>({id:String(f.id)}))};
      });return a;
    },{})
  };
}
function mc034Anexar_(id,files){
  if(!files||files.length===0)return;
  if(!Array.isArray(files)||files.length>6)throw mcErro_('Máximo de 6 fotografias por ocorrência da viatura.');
  // P052: a pasta P037 é fonte única; propriedade MC_PILOTO_FOTOS é legada.
  const folder=p037PastaEvidencias_();
  const old=mc034Ler_('MC034_ANEXOS_VIATURA').filter(x=>x.ocorrencia_id===id);
  files.forEach((f,i)=>{
    const aid=id+'-F'+String(i+1);
    if(old.some(x=>x.id===aid))return;
    const b64=String(f.base64||'');
    if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length>3200000)throw mcErro_('Fotografia inválida ou muito grande.');
    const bytes=Utilities.base64Decode(b64);
    if(bytes.length>2300000)throw mcErro_('Limite de 2,3 MB por fotografia.');
    const file=folder.createFile(Utilities.newBlob(bytes,'image/jpeg',aid+'.jpg'));
    mc034Inserir_('MC034_ANEXOS_VIATURA',{id:aid,ocorrencia_id:id,drive_file_id:file.getId(),criado_em:mcData_()});
  });
}
function mc034Enviar_(p){
  const chave=mcValidarTexto_(p.chave,80,true);
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Identificador inválido.');
  const un=mc034Unidade_(p.unidade);
  if(!un||!un.viatura||!p052Disponivel_(un.id))throw mcErro_('Viatura indisponível para recebimento.');
  const milId=mcValidarTexto_(p.militarId,100,true),alaId=mcValidarTexto_(p.alaId,100,true);
  if(p.conferiu!==true)throw mcErro_('Confirme a declaração de conferência antes de enviar.');
  const escolhas=Array.isArray(p.excecoes)?p.excecoes:[];
  const confs=Array.isArray(p.confirmacoes)?p.confirmacoes:[];
   const gerais=p.gerais===undefined?[]:p.gerais;
   p048ValidarGerais_(gerais);
  const itens=mc034Itens_(un), ids=new Set(itens.map(i=>i.id));
  if(escolhas.length>itens.length||confs.length>20)throw mcErro_('Muitos registros no mesmo envio.');
  const vistos=new Set();let fotosTotal=0;
  escolhas.forEach(e=>{
    if(!ids.has(String(e.itemId))||vistos.has(e.itemId))throw mcErro_('Item não permitido ou repetido.');
    vistos.add(e.itemId);
    if(e.estado!=='ALTERACAO')throw mcErro_('Registre somente alterações encontradas na viatura.');
    mcValidarTexto_(e.observacao,500,e.estado==='ALTERACAO');
    if(!Array.isArray(e.fotos||[])||(e.fotos||[]).length>6)throw mcErro_('Máximo de 6 fotos por ocorrência.');
    if(e.estado!=='ALTERACAO'&&(e.fotos||[]).length)throw mcErro_('Fotografia somente para alteração.');
    fotosTotal+=(e.fotos||[]).length;
  });
  if(fotosTotal>6)throw mcErro_('Máximo de 6 fotografias por recebimento.');
  const confIds=new Set();
  confs.forEach(c=>{
    if(confIds.has(c.id)||!['PERMANECE','MUDOU','SOLUCAO_INFORMADA'].includes(c.resultado))throw mcErro_('Confirmação inválida ou duplicada.');
    confIds.add(c.id);mcValidarTexto_(c.observacao,500,c.resultado!=='PERMANECE');
  });
  return mcTravar_(()=>{
    const mil=mcRegistros_('MILITARES').find(x=>x.id===milId&&x.ativo==='SIM');
    const ala=mcRegistros_('ALAS').find(x=>x.id===alaId&&x.ativo==='SIM');
    if(!mil||!ala)throw mcErro_('Militar ou ala não cadastrado.');
    const atuais=mc034Pendentes_(un.id),currentIds=new Set(atuais.map(x=>x.id));
    if(confs.length!==currentIds.size||confs.some(c=>!currentIds.has(c.id)))throw mcErro_('Confira todas as pendências da viatura antes do envio.');
    if(escolhas.some(e=>e.estado==='ALTERACAO'&&atuais.some(a=>a.item_id===e.itemId)))
      throw mcErro_('Há pendência aberta neste item. Atualize a situação existente.');
    p048ChecarGeraisAntes_(un.id,'VIATURA',gerais);
    let rec=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').find(x=>x.chave_envio===chave);
    if(rec&&rec.status==='ENVIADO'){
      if(rec.unidade!==un.id||rec.militar_id!==milId||rec.ala_id!==alaId)throw mcErro_('Chave de envio já utilizada.');
      return {id:rec.id,quando:rec.criado_em,repetido:true};
    }
    if(rec&&(rec.unidade!==un.id||rec.militar_id!==milId||rec.ala_id!==alaId))throw mcErro_('Chave de envio conflitante.');
    if(!rec){
      rec={id:mcUid_('RV'),chave_envio:chave,unidade:un.id,militar_id:milId,militar_nome:mil.nome,
        ala_id:alaId,ala_nome:ala.nome,criado_em:mcData_(),status:'PROCESSANDO'};
      mc034Inserir_('MC034_RECEBIMENTOS_VIATURA',rec);
    }
    // Apenas fatos explicitamente informados são gravados. Nenhum item é
    // automaticamente registrado como conforme/não aplicável.
    const respostas=mc034Ler_('MC034_RESPOSTAS_VIATURA');
    escolhas.forEach(e=>{
      const rid='RVI-'+mcHash_(chave+'|'+e.itemId).slice(0,20).toUpperCase();
      if(respostas.some(r=>r.id===rid))return;
      mc034Inserir_('MC034_RESPOSTAS_VIATURA',{id:rid,recebimento_id:rec.id,unidade:un.id,item_id:e.itemId,
        resultado:e.estado,observacao:mcValidarTexto_(e.observacao,500),criado_em:rec.criado_em});
    });
    const ocorrencias=mc034Ler_('MC034_OCORRENCIAS_VIATURA');
    escolhas.filter(e=>e.estado==='ALTERACAO').forEach(e=>{
      const oid='OVI-'+mcHash_(chave+'|'+e.itemId).slice(0,20).toUpperCase();
      if(!ocorrencias.some(o=>o.id===oid))mc034Inserir_('MC034_OCORRENCIAS_VIATURA',{
        id:oid,recebimento_id:rec.id,unidade:un.id,item_id:e.itemId,descricao_original:mcValidarTexto_(e.observacao,500,true),
        criado_em:rec.criado_em,status:'ABERTA'});
      mc034Anexar_(oid,e.fotos||[]);
    });
    const historico=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA');
    confs.forEach(c=>{
      const id='AVI-'+mcHash_(chave+'|'+c.id).slice(0,20).toUpperCase();
      if(historico.some(x=>x.id===id))return;
      mc034Inserir_('MC034_ACOMPANHAMENTOS_VIATURA',{id,recebimento_id:rec.id,ocorrencia_id:c.id,
        resultado:c.resultado,observacao:mcValidarTexto_(c.observacao,500),criado_em:rec.criado_em});
    });
    confs.filter(c=>c.resultado==='SOLUCAO_INFORMADA').forEach(c=>{
      const x=mc034Ler_('MC034_OCORRENCIAS_VIATURA').find(o=>String(o.id)===String(c.id));
      if(x&&x.status==='ABERTA')mc034Sheet_('MC034_OCORRENCIAS_VIATURA').getRange(x._linha,7,1,4)
        .setValues([['RESOLVIDA',rec.criado_em,milId,mcValidarTexto_(c.observacao,500,true)]]);
      mcAudit_('P048_PENDENCIA_VIATURA_RESOLVIDA','VIATURA',c.id,milId,{unidade:un.id,observacao:c.observacao});
    });
    p048GravarGeraisNoRecebimento_(un.id,'VIATURA',rec,gerais);
    const row=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').find(x=>x.chave_envio===chave);
    const sh=mc034Sheet_('MC034_RECEBIMENTOS_VIATURA');sh.getRange(row._linha,9).setValue('ENVIADO');
    mcAudit_('VIATURA_RECEBIDA','VIATURA',rec.id,milId,{unidade:un.id,excecoes:escolhas.length,pendencias:confs.length});
    return {id:rec.id,quando:rec.criado_em,repetido:false};
  });
}
function mc034Relatorio_(){
  // Por decisão do usuário: acessível a qualquer portador do QR Code, sem senha.
  // Exposição limitada ao DIA ATUAL, sem dados de CPF, códigos administrativos ou fotos.
  const dia=mc034DataPublica_(),marco=p057Marco_();
  const unidadesTodas=p037Unidades_(),unidadesAtivas=unidadesTodas.filter(u=>u.ativo&&p052Disponivel_(u.id));
  const pendenciasPorUnidade=new Map();
  const pendenciasMaterial=id=>{if(!pendenciasPorUnidade.has(id))pendenciasPorUnidade.set(id,mcPendentes_(id));return pendenciasPorUnidade.get(id);};
  const mr=mcRegistros_('RECEBIMENTOS').filter(r=>r.status==='ENVIADO'&&mc034Dia_(r.criado_em)===dia&&p057DepoisMarco_(r.criado_em,marco));
  const vr=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').filter(r=>r.status==='ENVIADO'&&mc034Dia_(r.criado_em)===dia&&p057DepoisMarco_(r.criado_em,marco));
  const ar=mcRegistros_('ALTERACOES');const ov=mc034Ler_('MC034_OCORRENCIAS_VIATURA');
  const rv=mc034Ler_('MC034_RESPOSTAS_VIATURA');
  const ver=mcRegistros_('VERIFICACOES');
  const acomp=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA');
  const nomesMaterial={};unidadesTodas.filter(u=>u.materiais).forEach(u=>{try{mcUltimaVersao_(u.id).itens.forEach(i=>nomesMaterial[i.id]=i.nome);}catch(e){console.warn('Mapa indisponível no relatório',u.id);}});
  const nomesViatura=Object.fromEntries(MC034.itens.map(i=>[i.id,i.nome]));
  const cobertura=[];
  const movimentosAtivos=p055MovimentosAtivos_(),eventosMovimentos=p055EventosHoje_(dia);
  unidadesAtivas.forEach(u=>{
    ['MATERIAIS','VIATURA'].forEach(mod=>{
      if(mod==='VIATURA'&&!u.viatura)return;
      const habilitado=mod==='MATERIAIS'?u.materiais:u.viatura;
      const lista=(mod==='MATERIAIS'?mr:vr).filter(x=>x.unidade===u.id);
      const rec=lista.length?lista[lista.length-1]:null;
      // Sem material não é recebimento; não confundir com unidade que recebeu material emprestado.
      const semMaterial=mod==='MATERIAIS'&&habilitado&&!rec&&
        !mcUltimaVersao_(u.id).itens.some(it=>String(it.ativo||'SIM')==='SIM'&&!it.oculto)&&
        !pendenciasMaterial(u.id).length&&!movimentosAtivos.some(m=>m.destino===u.id);
      cobertura.push({unidade:u.id,nome:u.nome,categoria:u.categoria,modalidade:mod,
        situacao:!habilitado?'EM_IMPLANTACAO':rec?'RECEBIDO':semMaterial?'SEM_MATERIAL':'NAO_RECEBIDO',
        militar:rec?String(rec.militar_nome):'',ala:rec?String(rec.ala_nome):'',quando:rec?String(rec.criado_em):'',
        total:lista.length,recebedores:lista.map(x=>({militar:String(x.militar_nome),ala:String(x.ala_nome),quando:String(x.criado_em)}))});
    });
  });
  const detalhes=[];
  ar.filter(a=>mc034Dia_(a.criado_em)===dia&&p057DepoisMarco_(a.criado_em,marco)).forEach(a=>{
    const recep=mr.find(x=>x.id===a.recebimento_id);
    if(!recep)return;
    detalhes.push({unidade:String(a.unidade),modalidade:'MATERIAIS',item:nomesMaterial[a.item_id]||String(a.item_id),
      descricao:String(a.descricao_original),quantidade:a.quantidade_encontrada,status:String(a.status),
      militar:recep.militar_nome,ala:recep.ala_nome,quando:a.criado_em});
  });
  ov.filter(o=>mc034Dia_(o.criado_em)===dia&&p057DepoisMarco_(o.criado_em,marco)).forEach(o=>{
    const recep=vr.find(x=>x.id===o.recebimento_id);
    if(!recep)return;
    detalhes.push({unidade:String(o.unidade),modalidade:'VIATURA',item:nomesViatura[o.item_id]||String(o.item_id),
      descricao:String(o.descricao_original),quantidade:'',status:String(o.status),
      militar:recep.militar_nome,ala:recep.ala_nome,quando:o.criado_em});
  });
  // P048: o extrato completo do CBU mantém eventos gerais do dia,
  // inclusive os já resolvidos; o botão Copiar consulta somente pendências ativas.
  if(p048Instalado_()){
    const gerais=p048Ler_(MC048.gerais),porId=Object.fromEntries(gerais.map(g=>[String(g.id),g]));
    const logs=p048Ler_(MC048.log);
    logs.filter(l=>mc034Dia_(l.criado_em)===dia&&p057DepoisMarco_(l.criado_em,marco)).forEach(l=>{
      const g=porId[String(l.ocorrencia_id)];if(!g)return;
      detalhes.push({unidade:String(g.unidade),modalidade:String(g.modalidade),item:'OCORRÊNCIA GERAL',
        descricao:String(l.texto_novo||g.texto_atual),quantidade:'',status:String(l.acao),
        militar:String(l.militar_nome),ala:String(l.ala_nome),quando:String(l.criado_em)});
    });
  }
  // Itens não verificados também exigem atenção do CBU, mesmo sem avaria confirmada.
  rv.filter(x=>x.resultado==='NAO_VERIFICADO'&&mc034Dia_(x.criado_em)===dia&&p057DepoisMarco_(x.criado_em,marco)).forEach(x=>{
    const recep=vr.find(r=>r.id===x.recebimento_id);if(!recep)return;
    detalhes.push({unidade:String(x.unidade),modalidade:'VIATURA',item:nomesViatura[x.item_id]||String(x.item_id),
      descricao:String(x.observacao||'Item não verificado'),quantidade:'',status:'NÃO VERIFICADO',
      militar:recep.militar_nome,ala:recep.ala_nome,quando:x.criado_em});
  });
  // Separadamente, pendências de outros dias ainda abertas, sem misturar com fatos novos do dia.
  const herdadas=[];
  unidadesTodas.filter(u=>u.materiais).flatMap(u=>pendenciasMaterial(u.id)).filter(a=>mc034Dia_(a.criado_em)!==dia).forEach(a=>{
    const ultimo=ver.filter(v=>v.alteracao_id===a.id&&v.resultado==='MUDOU'&&String(v.observacao||'').trim()).slice(-1)[0];
    herdadas.push({unidade:String(a.unidade),modalidade:'MATERIAIS',item:nomesMaterial[a.item_id]||String(a.item_id),
      descricao:String(ultimo&&ultimo.resultado==='MUDOU'&&ultimo.observacao?ultimo.observacao:a.descricao_original),
      quando:String(a.criado_em)});
  });
  ov.filter(o=>o.status==='ABERTA'&&mc034Dia_(o.criado_em)!==dia).forEach(o=>{
    const ultimo=acomp.filter(a=>a.ocorrencia_id===o.id&&a.resultado==='MUDOU'&&String(a.observacao||'').trim()).slice(-1)[0];
    herdadas.push({unidade:String(o.unidade),modalidade:'VIATURA',item:nomesViatura[o.item_id]||String(o.item_id),
      descricao:String(ultimo&&ultimo.observacao?ultimo.observacao:o.descricao_original),quando:String(o.criado_em)});
  });
  // P038: duas listas distintas, sem confundir fatos históricos com a situação vigente.
  // 1) Oficiais: observações que ainda estão no snapshot atual e quantidades
  //    alteradas por aprovação administrativa que ainda diferem do mapa inicial.
  // 2) Pendentes: todas as novas ocorrências aguardando análise, inclusive de dias anteriores.
  const oficiaisAtuais=[],pendentesAtuais=[];
  const recebidoHoje=new Set(mr.map(x=>String(x.unidade)+'|MATERIAIS').concat(vr.map(x=>String(x.unidade)+'|VIATURA')));
  const mostrarRecebido=(unidade,modalidade)=>recebidoHoje.has(String(unidade)+'|'+String(modalidade));
  const allVersoes=mcRegistros_('VERSOES');
  const veicVersoes=mc034Ler_('MC034_VERSOES_VIATURA');
  const aprovadasQtd=ar.filter(a=>String(a.status)==='APROVADA'&&String(a.tipo)==='QUANTIDADE');
  const versoesPublicadas=new Set(allVersoes.map(v=>String(v.alteracao_id||'')).filter(Boolean));
  const viaturaPublicadas=new Set(veicVersoes.map(v=>String(v.ocorrencia_id||'')).filter(Boolean));
  unidadesAtivas.forEach(u=>{
    if(u.materiais){
      const serie=allVersoes.filter(v=>String(v.unidade)===u.id);
      if(serie.length){
        const antiga=JSON.parse(String(serie[0].snapshot_json)),ultima=serie[serie.length-1],
          atual={itens:JSON.parse(String(ultima.snapshot_json)),numero:Number(ultima.numero)};
        const primeira=new Map(antiga.map(it=>[String(it.id),it]));
        atual.itens.filter(it=>String(it.ativo||'SIM')!=='NAO').forEach(it=>{
          const texto=String(it.observacaoOficial||'').trim(),original=primeira.get(String(it.id));
          const mudouQtd=original && String(original.quantidade??'')!==String(it.quantidade??'') &&
            aprovadasQtd.some(a=>String(a.item_id)===String(it.id)&&String(a.quantidade_encontrada)===String(it.quantidade));
          if(texto||mudouQtd){
            const info=[];
            if(mudouQtd)info.push('Quantidade oficial: '+(it.quantidade??'não informada')+' (inicial: '+(original.quantidade??'não informada')+')');
            if(texto)info.push(texto);
            oficiaisAtuais.push({unidade:u.id,modalidade:'MATERIAIS',item:String(it.nome||it.id),
              descricao:info.join(' • '),versao:atual.numero});
          }
        });
      }
      pendenciasMaterial(u.id).forEach(a=>{
        const atualizacao=ver.filter(v=>String(v.alteracao_id)===String(a.id)&&v.resultado==='MUDOU'&&String(v.observacao||'').trim()).slice(-1)[0];
        pendentesAtuais.push({unidade:u.id,modalidade:'MATERIAIS',
          item:nomesMaterial[a.item_id]||String(a.item_id),
          descricao:String(atualizacao&&atualizacao.resultado==='MUDOU'&&atualizacao.observacao?atualizacao.observacao:a.descricao_original),
          quando:String(a.criado_em),status:'PENDENTE',novaHoje:mc034Dia_(a.criado_em)===dia});
      });
    }
    if(u.viatura){
      const serie=veicVersoes.filter(v=>String(v.unidade)===u.id);
      if(serie.length){
        const ultima=serie[serie.length-1],versao={itens:JSON.parse(String(ultima.snapshot_json)),numero:Number(ultima.numero)};
        versao.itens.forEach(it=>{
          const texto=String(it.observacaoOficial||'').trim();
          if(texto)oficiaisAtuais.push({unidade:u.id,modalidade:'VIATURA',item:String(it.nome||it.id),
            descricao:texto,versao:versao.numero});
        });
      }
      ov.filter(o=>String(o.unidade)===u.id&&String(o.status)==='ABERTA'&&!viaturaPublicadas.has(String(o.id))).forEach(o=>{
        const at=acomp.filter(a=>String(a.ocorrencia_id)===String(o.id)&&a.resultado==='MUDOU'&&String(a.observacao||'').trim()).slice(-1)[0];
        pendentesAtuais.push({unidade:u.id,modalidade:'VIATURA',item:nomesViatura[o.item_id]||String(o.item_id),
          descricao:String(at&&at.observacao?at.observacao:o.descricao_original),
          quando:String(o.criado_em),status:'PENDENTE',novaHoje:mc034Dia_(o.criado_em)===dia});
      });
    }
  });
   pendentesAtuais.push(...p048GeraisParaRelatorio_().filter(g=>unidadesAtivas.some(u=>u.id===g.unidade)));
   // P052: somente modalidade efetivamente recebida no dia, inclusive para cópia e PDF.
   for(let i=pendentesAtuais.length-1;i>=0;i--){const a=pendentesAtuais[i];if(!mostrarRecebido(a.unidade,a.modalidade))pendentesAtuais.splice(i,1);}
   for(let i=herdadas.length-1;i>=0;i--){const a=herdadas[i];if(!mostrarRecebido(a.unidade,a.modalidade))herdadas.splice(i,1);}
   if(p048Instalado_())p048Ler_(MC048.gerais).filter(g=>g.status==='APROVADA'&&unidadesAtivas.some(u=>u.id===g.unidade)).forEach(g=>{
     oficiaisAtuais.push({unidade:String(g.unidade),modalidade:String(g.modalidade),item:'OCORRÊNCIA GERAL',
       descricao:String(g.texto_atual),versao:''});
   });
   return {dia,geradoEm:mcData_(),unidades:unidadesAtivas.map(u=>({id:u.id,nome:u.nome,categoria:u.categoria})),
    cobertura,alteracoes:detalhes,pendenciasAnteriores:herdadas,oficiaisAtuais,pendentesAtuais,
    movimentacoesAtuais:movimentosAtivos,movimentacoesHoje:eventosMovimentos};
}

/** Lista de ocorrências veiculares para o painel ADMINISTRATIVO.
 *  Esta função é acessível somente pela rota admin.viaturas em Core.gs.
 *  NÃO encerra, aprova ou altera registros nem divulga fotos na rota pública.
 */
function mc034AdminPainel_(){
  const nomes=Object.fromEntries(MC034.itens.map(i=>[i.id,i.nome]));
  const unidades=Object.fromEntries(p037Unidades_().filter(u=>u.ativo).map(u=>[u.id,u.nome]));
  const recebimentos=Object.fromEntries(mc034Ler_('MC034_RECEBIMENTOS_VIATURA').map(r=>[String(r.id),r]));
  const acompanhamentos=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA');
  const anexos=mc034Ler_('MC034_ANEXOS_VIATURA');
  const publicadas=mc034JaPublicadas_();
  const ocorrencias=mc034Ler_('MC034_OCORRENCIAS_VIATURA')
    .filter(o=>o.status==='ABERTA'&&!publicadas.has(String(o.id)))
    .map(o=>{
      const rec=recebimentos[String(o.recebimento_id)];
      const hist=acompanhamentos.filter(x=>String(x.ocorrencia_id)===String(o.id));
      const ult=hist.length?hist[hist.length-1]:null;
      const versaoVigente=mc034Versao_(o.unidade);
      const itemVigente=versaoVigente.itens.find(i=>String(i.id)===String(o.item_id));
      return {
        id:String(o.id),unidade:String(o.unidade),viatura:unidades[String(o.unidade)]||String(o.unidade),
        item:nomes[String(o.item_id)]||String(o.item_id),descricao:String(o.descricao_original),
        quando:String(o.criado_em),atualizadoEm:ult?String(ult.criado_em):String(o.criado_em),
        versaoId:versaoVigente.id,observacaoAtual:itemVigente?String(itemVigente.observacaoOficial||''):'',
        status:'ABERTA',militar:rec?String(rec.militar_nome):'',
        ala:rec?String(rec.ala_nome):'',acompanhamentos:hist.length,
        ultimaConfirmacao:ult?{resultado:String(ult.resultado),observacao:String(ult.observacao||''),quando:String(ult.criado_em)}:null,
        fotos:anexos.filter(f=>String(f.ocorrencia_id)===String(o.id)).map(f=>({id:String(f.id)}))
      };
    });
  ocorrencias.sort((a,b)=>b.quando.localeCompare(a.quando));
  return {abertas:ocorrencias};
}
/** Aprovação: publica a observação da viatura, ou remove uma observação
 * oficial anterior ao reconhecer administrativamente a solução informada.
 * Em ambos os casos, preserva os snapshots anteriores, o relato original e fotos.
 * Não se permite descrição vazia para a PRIMEIRA anotação de uma avaria.
 */
function mc034Aprovar_(p){
  return mcTravar_(()=>{
    const id=mcValidarTexto_(p.id,100,true);
    const o=mc034Ler_('MC034_OCORRENCIAS_VIATURA').find(x=>String(x.id)===id);
    if(!o||o.status!=='ABERTA'||mc034JaPublicadas_().has(id))throw mcErro_('Ocorrência de viatura não está pendente. Atualize o painel.');
    const acomp=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA').filter(x=>String(x.ocorrencia_id)===id);
    const last=acomp.length?acomp[acomp.length-1]:null;
    const atualizado=last?String(last.criado_em):String(o.criado_em);
    if(String(p.atualizadoEm)!==atualizado)throw mcErro_('Ocorrência recebeu um novo acompanhamento. Atualize o painel.');
    const desc=mcValidarTexto_(p.descricao,500,false);
    const versao=mc034Versao_(o.unidade);
    if(String(p.versaoId)!==versao.id)throw mcErro_('O mapa desta viatura foi atualizado. Recarregue antes de aprovar.');
    const newItems=JSON.parse(JSON.stringify(versao.itens));
    const item=newItems.find(i=>i.id===o.item_id);
    if(!item)throw mcErro_('Item da viatura não está presente no mapa oficial.');
    const anterior=String(item.observacaoOficial||'');
    const encerramento=desc==='';
    // Segurança: não transformar uma NOVA avaria em conformidade silenciosa.
    // Campo vazio só encerra observação já publicada com confirmação explícita.
    if(encerramento&&(!anterior.trim()||p.encerrarObservacao!==true))
      throw mcErro_(!anterior.trim()?
        'Este item não tem observação oficial para encerrar. Informe a condição encontrada ou rejeite o registro.':
        'Confirme expressamente a retirada da observação oficial antes de aprovar.');
    if(!encerramento&&p.encerrarObservacao===true)
      throw mcErro_('Pedido inconsistente: retirada de observação com texto não vazio. Atualize o painel.');
    item.observacaoOficial=desc;
    const novo={id:mcUid_('VV'),unidade:o.unidade,numero:versao.numero+1,
      criado_em:mcData_(),autor:'ADMIN',ocorrencia_id:id,snapshot_json:JSON.stringify(newItems)};
    if(novo.snapshot_json.length>45000)throw mcErro_('Mapa da viatura próximo do limite da planilha.');
    mc034Inserir_('MC034_VERSOES_VIATURA',novo);
    try{
      const atual=mc034Ler_('MC034_OCORRENCIAS_VIATURA').find(x=>String(x.id)===id);
      mc034Sheet_('MC034_OCORRENCIAS_VIATURA').getRange(atual._linha,7,1,4)
        .setValues([['APROVADA',novo.criado_em,'ADMIN',desc]]);
      mcAudit_(encerramento?'VIATURA_OBSERVACAO_ENCERRADA':'VIATURA_ALTERACAO_APROVADA','VIATURA',id,'ADMIN',{
        unidade:o.unidade,item:o.item_id,versaoAnterior:versao.id,versaoNova:novo.id,
        antes:anterior,depois:desc,encerramento:encerramento,
        relatoOriginal:o.descricao_original,ultimoAcompanhamento:last?{
          resultado:String(last.resultado),observacao:String(last.observacao||'')}:null});
    }catch(err){console.error('Pós-publicação de versão veicular pendente: '+novo.id,err);}
    return {id:novo.id,numero:novo.numero,unidade:o.unidade,encerramento:encerramento};
  });
}
/** Rejeição mantém o mapa oficial inalterado e preserva a ocorrência. */
function mc034Rejeitar_(p){
  return mcTravar_(()=>{
    const id=mcValidarTexto_(p.id,100,true);
    const o=mc034Ler_('MC034_OCORRENCIAS_VIATURA').find(x=>String(x.id)===id);
    if(!o||o.status!=='ABERTA'||mc034JaPublicadas_().has(id))throw mcErro_('Ocorrência de viatura não está pendente.');
    const acomp=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA').filter(x=>String(x.ocorrencia_id)===id);
    const last=acomp.length?acomp[acomp.length-1]:null;
    if(String(p.atualizadoEm)!==(last?String(last.criado_em):String(o.criado_em)))
      throw mcErro_('Ocorrência atualizada. Recarregue antes de rejeitar.');
    const justificativa=mcValidarTexto_(p.justificativa,500,true);
    const em=mcData_();
    mc034Sheet_('MC034_OCORRENCIAS_VIATURA').getRange(o._linha,7,1,4)
      .setValues([['REJEITADA',em,'ADMIN',justificativa]]);
    mcAudit_('VIATURA_ALTERACAO_REJEITADA','VIATURA',id,'ADMIN',{
      unidade:o.unidade,item:o.item_id,relatoOriginal:o.descricao_original,motivo:justificativa});
    return {rejeitada:true};
  });
}
/** Foto da viatura: chamada SOMENTE após autenticação admin no Core.gs. */
function mc034FotoAdmin_(p){
  const id=mcValidarTexto_(p.id,100,true);
  const anexo=mc034Ler_('MC034_ANEXOS_VIATURA').find(x=>String(x.id)===id);
  if(!anexo)throw mcErro_('Foto de viatura não encontrada.');
  const blob=DriveApp.getFileById(String(anexo.drive_file_id)).getBlob();
  const bytes=blob.getBytes();
  if(bytes.length>2400000)throw mcErro_('Foto acima do limite para visualização.');
  return {dataUri:'data:image/jpeg;base64,'+Utilities.base64Encode(bytes)};
}

function mc034Api_(acao,dados){
  if(acao==='v034.inicio')return mc034Inicio_();
  if(acao==='v034.enviar')return mc034Enviar_(dados||{});
  if(acao==='v034.relatorio')return mc034Relatorio_();
  throw mcErro_('Ação do módulo P034 desconhecida.');
}

```

## Operacao.txt

SHA-256 do original: d2c9a76fda1d46d95038f1e856e133cb944d0b6c0a3f8b6c9123f96892052d9b

```javascript

/** P052 — estados de disponibilidade, acautelamento VISUAL separado de recebimentos
 * e cadastro de efetivo/placas com previa e aplicacao supervisionada. Nao executar seeds antigas.
 */
const MC052 = Object.freeze({
  acaut:'MC052_ACAUTELAMENTOS',situacoes:'MC052_SITUACOES_UNIDADES',
  heads:{MC052_ACAUTELAMENTOS:['id','chave','unidade','item_id','descricao','militar_id','militar_nome','ala_id','ala_nome','criado_em','status','devolvido_em','devolvido_por'],
         MC052_SITUACOES_UNIDADES:['unidade','situacao','motivo','atualizado_em']}
});
function p052Sheet_(nome){
  const heads=MC052.heads[nome];if(!heads)throw mcErro_('Tabela P052 desconhecida.');
  const sh=mcSs_().getSheetByName(nome);if(!sh)throw mcErro_('Execute P052_PREPARAR depois do backup e antes de publicar.');
  const h=sh.getRange(1,1,1,heads.length).getDisplayValues()[0];
  if(heads.some((x,i)=>x!==h[i]))throw mcErro_('Cabeçalho P052 incompatível: '+nome);
  return sh;
}
function P052_PREPARAR(){
  // Executar uma única vez na planilha vinculada após backup. Idempotente, não apaga dados.
  const ss=mcSs_(),r=[];
  Object.keys(MC052.heads).forEach(nome=>{
    const heads=MC052.heads[nome];let sh=ss.getSheetByName(nome);
    if(!sh){sh=ss.insertSheet(nome);sh.getRange(1,1,1,heads.length).setValues([heads]);sh.setFrozenRows(1);r.push('Criada '+nome);}
    else{const h=sh.getRange(1,1,1,heads.length).getDisplayValues()[0];if(heads.some((x,i)=>x!==h[i]))throw mcErro_('Cabeçalho divergente: '+nome);r.push('Validada '+nome);}
  });
  // P052: configura APENAS pastas ausentes, sem alterar referências já existentes.
  const props=PropertiesService.getScriptProperties();
  [[MC037.props.evidencias,'MAPA_CARGA_EVIDENCIAS_P052'],[MC037.props.oficiais,'MAPA_CARGA_OFICIAIS_P052']].forEach(par=>{
    if(!props.getProperty(par[0])){
      const folder=DriveApp.createFolder(par[1]);props.setProperty(par[0],folder.getId());
      r.push('Criada pasta dedicada '+par[1]);
    }
  });
  return r;
}
function p052Ler_(nome){const sh=p052Sheet_(nome),heads=MC052.heads[nome];if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,heads.length).getValues().map((v,i)=>Object.fromEntries(heads.map((h,j)=>[h,v[j]]).concat([['_linha',i+2]])));
}
function p052Situacoes_(){
  if(!mcSs_().getSheetByName(MC052.situacoes))return {};
  return Object.fromEntries(p052Ler_(MC052.situacoes).map(r=>[String(r.unidade),String(r.situacao)]));
}
function p052Disponivel_(unidade){return p052Situacoes_()[String(unidade)]!=='INDISPONIVEL';}
function p052SituacaoUnidade_(p){
  const unidade=mcValidarTexto_(p.unidade,100,true),situacao=String(p.situacao||'');
  if(!['OPERACAO','INDISPONIVEL'].includes(situacao))throw mcErro_('Situação desconhecida.');
  const motivo=mcValidarTexto_(p.motivo,220,situacao==='INDISPONIVEL');
  return mcTravar_(()=>{
    const u=p037Unidades_().find(x=>x.id===unidade);if(!u||u.oculto||!u.ativo)throw mcErro_('Unidade não ativa.');
    const antiga=p052Ler_(MC052.situacoes).find(x=>x.unidade===unidade),sh=p052Sheet_(MC052.situacoes);
    const row=[unidade,situacao,motivo,mcData_()];
    sh.getRange(antiga?antiga._linha:Math.max(sh.getLastRow()+1,2),1,1,row.length).setValues([row]);
    mcAudit_('P052_DISPONIBILIDADE','UNIDADE',unidade,'ADMIN',{situacao,motivo});return {unidade,situacao};
  });
}
function p052Abertos_(unidade){
  if(!mcSs_().getSheetByName(MC052.acaut))return [];
  return p052Ler_(MC052.acaut).filter(x=>x.unidade===unidade&&x.status==='ATIVO').map(x=>({id:x.id,itemId:x.item_id,descricao:x.descricao,militar:x.militar_nome,quando:x.criado_em}));
}
function p052Acautelar_(p){
  // Nunca chama mcEnviar_, nunca cria recebimento, alteracao ou verificação e nunca entra no CBU.
  const unidade=mc035Unidade_(p.unidade),chave=mcValidarTexto_(p.chave,80,true);
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Identificador de acautelamento inválido.');
  const militarId=mcValidarTexto_(p.militarId,100,true),alaId=mcValidarTexto_(p.alaId,100,true);
  const operacao=String(p.operacao||'REGISTRAR');if(!['REGISTRAR','DEVOLVER'].includes(operacao))throw mcErro_('Operação inválida.');
  const ids=Array.isArray(p.itens)?p.itens:[];if(!ids.length||ids.length>12)throw mcErro_('Selecione de 1 a 12 materiais.');
  if(!p052Disponivel_(unidade))throw mcErro_('Unidade indisponível.');
  return mcTravar_(()=>{
    const mil=mcRegistros_('MILITARES').find(x=>x.id===militarId&&x.ativo==='SIM');
    const ala=mcRegistros_('ALAS').find(x=>x.id===alaId&&x.ativo==='SIM');
    if(!mil||!ala)throw mcErro_('Selecione militar e ala ativos.');
    const atual=mcUltimaVersao_(unidade).itens,ativos=p052Ler_(MC052.acaut).filter(x=>x.unidade===unidade&&x.status==='ATIVO');
    const todos=p052Ler_(MC052.acaut),vistos=new Set(),saida=[];
    ids.forEach(it=>{
      const id=mcValidarTexto_(it.itemId,120,true);
      if(vistos.has(id))throw mcErro_('Material repetido no acautelamento.');vistos.add(id);
      if(!atual.some(x=>String(x.id)===id&&String(x.ativo||'SIM')==='SIM'))throw mcErro_('Material indisponível no mapa.');
      const antiga=ativos.find(x=>String(x.item_id)===id),aid='ACT-'+mcHash_(chave+'|'+id).slice(0,20).toUpperCase();
      if(operacao==='REGISTRAR'){
        const desc=mcValidarTexto_(it.descricao,500,true);
        if(antiga){if(String(antiga.chave)===chave){saida.push({itemId:id,repetido:true});return;}throw mcErro_('Material já acautelado. Registre a devolução primeiro.');}
        if(todos.some(x=>String(x.id)===aid)){saida.push({itemId:id,repetido:true});return;}
        const row={id:aid,chave,unidade,item_id:id,descricao:desc,militar_id:militarId,militar_nome:mil.nome,
          ala_id:alaId,ala_nome:ala.nome,criado_em:mcData_(),status:'ATIVO',devolvido_em:'',devolvido_por:''};
        p052Sheet_(MC052.acaut).getRange(Math.max(2,p052Sheet_(MC052.acaut).getLastRow()+1),1,1,MC052.heads[MC052.acaut].length)
          .setValues([MC052.heads[MC052.acaut].map(h=>row[h])]);saida.push({itemId:id,registrado:true});
      }else{
        if(!antiga){saida.push({itemId:id,jaDevolvido:true});return;}
        p052Sheet_(MC052.acaut).getRange(antiga._linha,11,1,3).setValues([['DEVOLVIDO',mcData_(),mil.nome]]);
        saida.push({itemId:id,devolvido:true});
      }
    });
    // Trilha técnica restrita, não incluída em relatórios operacionais/históricos.
    mcAudit_('P052_ACAUTELAMENTO_'+operacao,'ACAUTELAMENTO',chave,militarId,{unidade,quantidade:saida.length});
    return {operacao,itens:saida,quando:mcData_()};
  });
}
/** Diagnóstico seguro de fotos P052: nunca cria pastas ou arquivos e não imprime IDs sensíveis. */
function P052_DIAGNOSTICAR_FOTOS(){
  const props=PropertiesService.getScriptProperties();
  const avalia=(nome)=>{const id=props.getProperty(nome);if(!id)return {configurada:false,acessivel:false};
    try{const pasta=DriveApp.getFolderById(id);return {configurada:true,acessivel:!!pasta.getName()};}
    catch(e){return {configurada:true,acessivel:false,erro:'Drive sem acesso ou pasta indisponível'};}};
  return {pastaEvidencias:avalia(MC037.props.evidencias),pastaOficiais:avalia(MC037.props.oficiais),
    pastaLegada:avalia(MC.prefix+'FOTOS'),
    anexosMateriais:mcRegistros_('ANEXOS').length,
    anexosViatura:mc034Ler_('MC034_ANEXOS_VIATURA').length,
    diagnostico:'A pasta legada não é mais pré-condição de upload. Este diagnóstico não faz escrita.'};
}

/** P052-R1 — leitura pública e LIMITADA de evidência vinculada a pendência atual.
 * Não admite Drive IDs arbitrários, fotos resolvidas/rejeitadas nem listas históricas.
 * Atenção: quem pode usar o QR público poderá visualizar estas evidências pendentes.
 */
function p052FotoPendenciaPublica_(p) {
  const modalidade=String(p.modalidade||'');
  const unidade=mcValidarTexto_(p.unidade,100,true);
  const pendenciaId=mcValidarTexto_(p.pendenciaId,120,true);
  const fotoId=mcValidarTexto_(p.fotoId,140,true);
  const u=p037Unidades_().find(x=>String(x.id)===unidade&&x.ativo===true&&!x.oculto);
  // Leitura das evidências de pendências abertas também é permitida durante
  // indisponibilidade temporária; nunca liberar fotos de ocorrências encerradas.
  if(!u)throw mcErro_('Unidade não ativa ou oculta para consulta de fotos.');
  let anexo=null;
  if(modalidade==='MATERIAIS'&&u.materiais){
    if(!mcPendentes_(unidade).some(x=>String(x.id)===pendenciaId))throw mcErro_('A pendência não está mais aberta. Atualize a tela.');
    anexo=mcRegistros_('ANEXOS').find(x=>String(x.id)===fotoId&&String(x.alteracao_id)===pendenciaId);
  }else if(modalidade==='VIATURA'&&u.viatura){
    if(!mc034Pendentes_(unidade).some(x=>String(x.id)===pendenciaId))throw mcErro_('A ocorrência não está mais aberta. Atualize a tela.');
    anexo=mc034Ler_('MC034_ANEXOS_VIATURA').find(x=>String(x.id)===fotoId&&String(x.ocorrencia_id)===pendenciaId);
  }else throw mcErro_('Modalidade de foto inválida.');
  if(!anexo)throw mcErro_('A foto não pertence à pendência aberta informada.');
  const arquivo=DriveApp.getFileById(String(anexo.drive_file_id));
  if(arquivo.isTrashed())throw mcErro_('A evidência não está mais disponível.');
  const bytes=arquivo.getBlob().getBytes();
  if(bytes.length>2400000)throw mcErro_('Foto acima do limite de visualização.');
  return {dataUri:'data:image/jpeg;base64,'+Utilities.base64Encode(bytes)};
}

```

## Modulos.txt

SHA-256 do original: fadd1225ce9121a3fabb9ab0c5b0b7102b34e1845822f6b3cd818471d4aec50d

```javascript

/** P053 — lacres, transferências entre mapas e biblioteca de PDFs pública.
 * Rotas privadas passam por Core.api/admin e tokens. Todas as gravações têm locks.
 * O script cria apenas as novas abas e pasta própria em P053_PREPARAR (manual).
 */
const MC053=Object.freeze({
  lacres:'MC053_LACRES',trans:'MC053_TRANSFERENCIAS',links:'MC053_LINKS',pendMov:'MC053_PEND_MOVIMENTACOES',
  heads:{
    MC053_LACRES:['id','unidade','conjunto_id','numero','militar_id','militar_nome','criado_em','status','substituido_em'],
    MC053_TRANSFERENCIAS:['id','chave','origem','destino','origem_antes','destino_antes','origem_depois','destino_depois','status','itens_json','criado_em','concluido_em'],
    MC053_LINKS:['id','titulo','descricao','categoria','drive_file_id','ativo','criado_em','atualizado_em'],
    MC053_PEND_MOVIMENTACOES:['id','transferencia_id','alteracao_id','item_id','origem','destino','criado_em']
  },
  pastaProp:'MC053_LINKS_DRIVE_ID'
});
function p053Sheet_(n){
  const heads=MC053.heads[n];if(!heads)throw mcErro_('Tabela P053 desconhecida.');
  const s=mcSs_().getSheetByName(n);if(!s)throw mcErro_('Execute P053_PREPARAR no Apps Script após backup.');
  const atual=s.getRange(1,1,1,heads.length).getDisplayValues()[0];
  if(heads.some((h,i)=>h!==atual[i]))throw mcErro_('Cabeçalho P053 alterado: '+n);
  return s;
}
function P053_PREPARAR(){
  const ss=mcSs_(),criados=[];
  Object.keys(MC053.heads).forEach(n=>{
    const h=MC053.heads[n],sh=ss.getSheetByName(n);
    if(sh){const x=sh.getRange(1,1,1,h.length).getDisplayValues()[0];if(h.some((v,i)=>v!==x[i]))throw mcErro_('Conflito: '+n);}
    else{const s=ss.insertSheet(n);s.getRange(1,1,1,h.length).setValues([h]);s.setFrozenRows(1);criados.push(n);}
  });
  const props=PropertiesService.getScriptProperties();
  if(!props.getProperty(MC053.pastaProp)){
    const folder=DriveApp.createFolder('MAPA_CARGA_LINKS_UTEIS');
    props.setProperty(MC053.pastaProp,folder.getId());
    criados.push('Pasta de Links úteis no Drive');
  }
  return {criados,existentes:Object.keys(MC053.heads).filter(n=>criados.indexOf(n)<0)};
}
/** P053-R2: atualiza apenas a tabela adicional de movimentações de pendências.
 * Executar manualmente UMA vez após backup; é idempotente e não toca nas abas antigas.
 */

/** P053-R2: atualiza apenas a tabela adicional de movimentações de pendências.
 * Executar manualmente UMA vez após backup; é idempotente e não toca nas abas antigas.
 */
function P053R2_PREPARAR(){
  const n=MC053.pendMov,h=MC053.heads[n],ss=mcSs_();let sh=ss.getSheetByName(n);
  if(!sh){sh=ss.insertSheet(n);sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1);return {criada:n};}
  const existente=sh.getRange(1,1,1,h.length).getDisplayValues()[0];
  if(h.some((x,i)=>x!==existente[i]))throw mcErro_('Cabeçalho conflitante em '+n+'. Não sobrescreva.');
  return {jaExistia:n,linhas:sh.getLastRow()-1};
}
function p053Ler_(n){const sh=p053Sheet_(n),h=MC053.heads[n];if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,h.length).getValues().map((r,i)=>Object.fromEntries(h.map((c,j)=>[c,r[j]]).concat([['_linha',i+2]])));
}
function p053Inserir_(n,row){const sh=p053Sheet_(n),h=MC053.heads[n];sh.getRange(Math.max(2,sh.getLastRow()+1),1,1,h.length).setValues([h.map(x=>row[x]??'')]);}
function p053Atualizar_(n,antigo,patch){const sh=p053Sheet_(n),h=MC053.heads[n];sh.getRange(antigo._linha,1,1,h.length).setValues([h.map(x=>Object.prototype.hasOwnProperty.call(patch,x)?patch[x]:antigo[x])]);}
/** Lacres seguem o ID estável do conjunto, inclusive se o conjunto mudar de viatura. */
/** Lacres seguem o ID estável do conjunto, inclusive se o conjunto mudar de viatura. */
function p053Lacres_(unidade){
  if(!mcSs_().getSheetByName(MC053.lacres))return [];
  const conjuntos=new Set(mcUltimaVersao_(unidade).itens
    .filter(x=>x.ehConjunto===true&&String(x.ativo||'SIM')==='SIM').map(x=>String(x.id)));
  return p053Ler_(MC053.lacres)
    .filter(x=>conjuntos.has(String(x.conjunto_id))&&String(x.status)==='ATIVO')
    .map(x=>({id:x.id,conjuntoId:x.conjunto_id,numero:String(x.numero),militar:x.militar_nome,quando:x.criado_em}));
}
/** REGISTRAR troca o lacre existente; REMOVER arquiva sua informação atual.
 * Ambos guardam o registro anterior, exigem militar cadastrado e conferem o ID
 * que a tela exibiu para impedir remoção/troca após edição de outro usuário.
 */
function p053Lacrar_(p){
  const un=mc035Unidade_(p.unidade),conjuntoId=mcValidarTexto_(p.conjuntoId,120,true),
    operacao=String(p.operacao||'REGISTRAR'),mid=mcValidarTexto_(p.militarId,100,true),
    esperado=mcValidarTexto_(p.lacreIdEsperado,100,false);
  if(!['REGISTRAR','REMOVER'].includes(operacao))throw mcErro_('Operação de lacre inválida.');
  const numero=operacao==='REGISTRAR'?mcValidarTexto_(p.numero,80,true):'';
  if(!p052Disponivel_(un))throw mcErro_('Unidade fora de operação.');
  return mcTravar_(()=>{
    const item=mcUltimaVersao_(un).itens.find(x=>String(x.id)===conjuntoId&&x.ehConjunto===true&&String(x.ativo||'SIM')==='SIM');
    if(!item)throw mcErro_('Conjunto não encontrado.');
    const mil=mcRegistros_('MILITARES').find(x=>String(x.id)===mid&&x.ativo==='SIM');
    if(!mil)throw mcErro_('Militar não cadastrado/ativo.');
    const atuais=p053Ler_(MC053.lacres).filter(x=>String(x.conjunto_id)===conjuntoId&&String(x.status)==='ATIVO');
    if(atuais.length>1)throw mcErro_('Há lacres simultâneos. Corrija a inconsistência com a Administração.');
    const anterior=atuais[0]||null;
    if(String(anterior?anterior.id:'')!==esperado)
      throw mcErro_('O lacre foi alterado por outra pessoa. Atualize o mapa e tente novamente.');
    if(operacao==='REMOVER'){
      if(!anterior)throw mcErro_('Este conjunto já está sem lacre.');
      p053Atualizar_(MC053.lacres,anterior,{status:'REMOVIDO',substituido_em:mcData_()});
      mcAudit_('P053_LACRE_REMOVIDO','CONJUNTO',conjuntoId,mid,{unidade:un,lacreId:anterior.id});
      return {removido:true,conjuntoId};
    }
    if(anterior&&String(anterior.numero)===numero)return {numero,militar:anterior.militar_nome,quando:anterior.criado_em,semMudanca:true};
    const agora=mcData_(),novo={id:mcUid_('LAC'),unidade:un,conjunto_id:conjuntoId,numero,militar_id:mid,
      militar_nome:mil.nome,criado_em:agora,status:'ATIVO',substituido_em:''};
    // Gravar primeiro o novo lacre; se atualização do anterior falhar, a
    // duplicidade bloqueia novos registros até reconciliação, sem perder a prova.
    p053Inserir_(MC053.lacres,novo);
    if(anterior)p053Atualizar_(MC053.lacres,anterior,{status:'SUBSTITUIDO',substituido_em:agora});
    mcAudit_('P053_LACRE_REGISTRADO','CONJUNTO',conjuntoId,mid,{unidade:un,lacreId:novo.id,substituiu:anterior?anterior.id:''});
    return {numero,militar:mil.nome,quando:novo.criado_em};
  });
}
/** Material muda de mapa; a linha histórica em ALTERACOES mantém unidade
 * original. Somente a localização atual da pendência ativa é redirecionada.
 * Movimentações são append-only e permitem transferir novamente no futuro.
 */
function p053LocalizacoesAtuais_(){
  const s=mcSs_().getSheetByName(MC053.pendMov);if(!s)return {};
  const resultado={};p053Ler_(MC053.pendMov).forEach(x=>resultado[String(x.alteracao_id)]=String(x.destino));
  return resultado;
}
function p053UnidadeAtualAlteracao_(a,localizacoes){
  const locais=localizacoes||p053LocalizacoesAtuais_();
  return String(locais[String(a.id)]||a.unidade);
}
function p053GarantirUnidadeConsistente_(unidade){
  if(!mcSs_().getSheetByName(MC053.trans))return;
  const parciais=p053Ler_(MC053.trans).filter(x=>String(x.status)!=='CONCLUIDA');
  if(parciais.some(x=>String(x.origem)===String(unidade)||String(x.destino)===String(unidade)))
    throw mcErro_('Transferência incompleta nesta unidade. Não envie recebimentos nem analise pendências antes do diagnóstico administrativo.');
}
function p053PersistirMovimentacoes_(transferenciaId,d){
  if(!d.pendencias.length)return 0;
  const existentes=p053Ler_(MC053.pendMov).filter(r=>String(r.transferencia_id)===String(transferenciaId));
  if(existentes.length){
    if(existentes.length===d.pendencias.length&&d.pendencias.every(x=>existentes.some(r=>String(r.alteracao_id)===String(x.id)&&String(r.destino)===String(d.destino))))
      return existentes.length;
    throw mcErro_('Movimentação de pendências incompleta. Faça diagnóstico antes de corrigir.');
  }
  const sh=p053Sheet_(MC053.pendMov),heads=MC053.heads[MC053.pendMov],instante=mcData_();
  const linhas=d.pendencias.map(a=>({id:mcUid_('PMOV'),transferencia_id:transferenciaId,
    alteracao_id:String(a.id),item_id:String(a.item_id),origem:d.origem,destino:d.destino,criado_em:instante}));
  sh.getRange(Math.max(2,sh.getLastRow()+1),1,linhas.length,heads.length)
    .setValues(linhas.map(a=>heads.map(h=>a[h])));
  return linhas.length;
}
function p053TransferenciaPrevia_(p){
  const origem=mc035Unidade_(p.origem),destino=mc035Unidade_(p.destino);
  if(origem===destino)throw mcErro_('Origem e destino precisam ser diferentes.');
  if(!mcSs_().getSheetByName(MC053.pendMov))throw mcErro_('Execute P053R2_PREPARAR após backup antes de transferir.');
  p053GarantirUnidadeConsistente_(origem);p053GarantirUnidadeConsistente_(destino);
  const a=mcUltimaVersao_(origem),b=mcUltimaVersao_(destino);
  if(p.tudo===true)throw mcErro_('Selecione individualmente os materiais e seus compartimentos de destino.');
  const selecionados=Array.isArray(p.ids)?p.ids.map(String):[];
  if(!selecionados.length||selecionados.length>500)throw mcErro_('Selecione ao menos um material.');
  const escolha=Array.isArray(p.gruposDestino)?p.gruposDestino:[];
  if(escolha.length!==selecionados.length)throw mcErro_('Informe o compartimento de destino de cada material.');
  const destinos={};escolha.forEach(x=>{const id=mcValidarTexto_(x.id,120,true),grupo=mcValidarTexto_(x.grupo,110,true);
    if(destinos[id])throw mcErro_('Compartimento duplicado na seleção.');destinos[id]=grupo;});
  const gruposValidos=new Set(p036Grupos_(destino,b.itens));
  selecionados.forEach(id=>{if(!destinos[id]||!gruposValidos.has(destinos[id]))
    throw mcErro_('Compartimento de destino inexistente ou não selecionado para '+id+'.');});
  if(new Set(selecionados).size!==selecionados.length)throw mcErro_('IDs repetidos na seleção.');
  const sel=new Set(selecionados),itens=a.itens.filter(x=>sel.has(String(x.id)));
  if(itens.length!==sel.size)throw mcErro_('Seleção contém IDs fora do mapa atual.');
  if(itens.some(it=>String(it.ativo||'SIM')!=='SIM'||it.oculto))throw mcErro_('Material inativo ou oculto não pode ser transferido.');
  if(b.itens.some(x=>sel.has(String(x.id))))throw mcErro_('O destino já possui um dos IDs selecionados.');
  itens.forEach(it=>{
    if(it.conjuntoId&&!sel.has(String(it.conjuntoId)))throw mcErro_('Componente sem o conjunto pai. Transfira ambos.');
    if(it.ehConjunto&&a.itens.some(x=>String(x.conjuntoId)===String(it.id)&&!sel.has(String(x.id))))
      throw mcErro_('Conjunto com componentes que não foram selecionados.');
  });
  itens.forEach(it=>{if(it.conjuntoId&&destinos[String(it.id)]!==destinos[String(it.conjuntoId)])
    throw mcErro_('Conjunto e componentes devem ir para o mesmo compartimento no destino.');});
  // P053-R2: as pendências seguem o item. Nunca alterar a unidade/história
  // original gravada em ALTERACOES ou RECEBIMENTOS.
  const pendencias=mcPendentes_(origem).filter(x=>sel.has(String(x.item_id)));
  if(itens.some(x=>p052Abertos_(origem).some(p=>String(p.itemId)===String(x.id))))
    throw mcErro_('Há material acautelado. Registre devolução antes de transferir.');
  // Bloquear transferência oficial de material atualmente deslocado no controle operacional.
  const deslocados=p055Localizacao_();
  if(itens.some(x=>deslocados[String(x.id)]&&String(deslocados[String(x.id)].destino)!==origem))
    throw mcErro_('Material deslocado temporariamente. Devolva-o antes da transferência oficial.');
  const naOrigem=a.itens.filter(x=>!sel.has(String(x.id))),
    noDestino=b.itens.concat(itens.map(it=>({...it,grupo:destinos[String(it.id)]})));
  p048ValidarVinculos_(naOrigem);p048ValidarVinculos_(noDestino);
  if(JSON.stringify(naOrigem).length>45000||JSON.stringify(noDestino).length>45000)
    throw mcErro_('Transferência excede limite de snapshot de 45 mil caracteres. Divida os itens ou revise a arquitetura.');
  // Contar somente materiais realmente ativos e não ocultos; o tamanho do
  // snapshot inclui registros históricos, por exemplo os 48 da ASL 6143.
  const contarVisiveis=lista=>lista.filter(x=>x.oculto!==true&&
    (x.ativo===true||String(x.ativo===undefined?'SIM':x.ativo).toUpperCase()==='SIM')).length;
  return {origem,destino,origemVersao:a,destinoVersao:b,itens,naOrigem,noDestino,pendencias,
    qtd:itens.length,ids:selecionados,gruposDestino:escolha,preview:{origem,destino,quantidade:itens.length,
      pendencias:pendencias.length,origemAntes:contarVisiveis(a.itens),origemDepois:contarVisiveis(naOrigem),
      destinoAntes:contarVisiveis(b.itens),destinoDepois:contarVisiveis(noDestino),
      versaoOrigem:a.id,versaoDestino:b.id,gruposDestino:escolha}};
}
function p053Transferir_(p){
  const chave=mcValidarTexto_(p.chave,80,true);
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Chave inválida.');
  return mcTravar_(()=>{
    const pares=p053Ler_(MC053.trans),repetida=pares.find(x=>String(x.chave)===chave);
    if(repetida){
      if(repetida.status==='CONCLUIDA'&&String(repetida.origem)===String(p.origem)&&String(repetida.destino)===String(p.destino))
        return {id:repetida.id,repetida:true,status:repetida.status};
      throw mcErro_('Chave de transferência já utilizada. Não repita sem diagnóstico.');
    }
    if(pares.some(x=>String(x.status)!=='CONCLUIDA'))
      throw mcErro_('Existe transferência parcial. Faça diagnóstico antes de executar outra.');
    p055VerificarParciais_([p.origem,p.destino]);
    const d=p053TransferenciaPrevia_(p);
    if(d.origemVersao.id!==p.versaoOrigem||d.destinoVersao.id!==p.versaoDestino)
      throw mcErro_('Um dos mapas mudou desde a prévia. Recarregue antes de transferir.');
    const atual=mcData_(),id=mcUid_('TRANS');
    const log={id,chave,origem:d.origem,destino:d.destino,origem_antes:d.origemVersao.id,destino_antes:d.destinoVersao.id,
      origem_depois:'',destino_depois:'',status:'PENDENTE',itens_json:JSON.stringify({ids:d.ids,
        pendencias:d.pendencias.map(x=>String(x.id)),gruposDestino:d.gruposDestino}),criado_em:atual,concluido_em:''};
    p053Inserir_(MC053.trans,log);
    const lr=p053Ler_(MC053.trans).find(x=>String(x.id)===id);
    // Ordem segura: log -> mapa origem -> mapa destino -> localizações -> concluída.
    // Em falha, as unidades ficam bloqueadas, sem refazer operações parcialmente gravadas.
    const resOrig=p036Publicar_(d.origem,d.origemVersao,d.naOrigem,'P053_TRANSFERENCIA_ORIGEM',id,{quantidade:d.qtd},{destino:d.destino});
    p053Atualizar_(MC053.trans,lr,{origem_depois:resOrig.versaoId,status:'ORIGEM_PUBLICADA'});
    const resDest=p036Publicar_(d.destino,d.destinoVersao,d.noDestino,'P053_TRANSFERENCIA_DESTINO',id,{origem:d.origem},{quantidade:d.qtd});
    p053Atualizar_(MC053.trans,lr,{origem_depois:resOrig.versaoId,destino_depois:resDest.versaoId,status:'DESTINO_PUBLICADO'});
    const movidas=p053PersistirMovimentacoes_(id,d);
    p053Atualizar_(MC053.trans,lr,{origem_depois:resOrig.versaoId,destino_depois:resDest.versaoId,
      status:'CONCLUIDA',concluido_em:mcData_()});
    try{mcAudit_('P053_PENDENCIAS_TRANSFERIDAS','TRANSFERENCIA',id,'ADMIN',
      {origem:d.origem,destino:d.destino,materiais:d.qtd,pendencias:movidas});}
    catch(e){console.error('Transferência concluída; falha apenas na auditoria complementar',e);}
    return {id,status:'CONCLUIDA',itens:d.qtd,pendencias:movidas,
      versaoOrigem:resOrig.numero,versaoDestino:resDest.numero};
  });
}
function p053DiagnosticoTransferencias_(){
  return p053Ler_(MC053.trans).filter(r=>r.status!=='CONCLUIDA').map(r=>({
    id:r.id,status:r.status,origem:r.origem,destino:r.destino,origemAntes:r.origem_antes,
    origemDepois:r.origem_depois,destinoAntes:r.destino_antes,destinoDepois:r.destino_depois}));
}
function p053LinksListar_(){
  if(!mcSs_().getSheetByName(MC053.links))return [];
  return p053Ler_(MC053.links).filter(x=>x.ativo==='SIM').map(x=>({id:x.id,titulo:x.titulo,descricao:x.descricao,categoria:x.categoria,criadoEm:x.criado_em}));
}
function p053LinksAdmin_(){return p053Ler_(MC053.links).map(x=>({id:x.id,titulo:x.titulo,descricao:x.descricao,
  categoria:x.categoria,ativo:x.ativo==='SIM',criadoEm:x.criado_em,atualizadoEm:x.atualizado_em}));}
function p053Pasta_(){const id=PropertiesService.getScriptProperties().getProperty(MC053.pastaProp);
  if(!id)throw mcErro_('Pasta de PDFs não configurada; execute P053_PREPARAR.');return DriveApp.getFolderById(id);}
function p053LinksSalvar_(p){
  const id=mcValidarTexto_(p.id,100,false),titulo=mcValidarTexto_(p.titulo,120,true),
    descricao=mcValidarTexto_(p.descricao,450,false),categoria=mcValidarTexto_(p.categoria,80,false);
  return mcTravar_(()=>{
    const antigo=id?p053Ler_(MC053.links).find(x=>String(x.id)===id):null;
    if(id&&!antigo)throw mcErro_('Documento não encontrado.');
    const foto=p.foto;
    if(!antigo&&!foto)throw mcErro_('Selecione PDF para cadastrar novo documento.');
    let fileId=antigo?String(antigo.drive_file_id):'';
    if(foto){
      const base64=String(foto.base64||'');
      if(!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)||base64.length>5600000)throw mcErro_('PDF inválido ou maior que 4 MB.');
      const bytes=Utilities.base64Decode(base64);
      if(bytes.length>4000000||bytes.length<5||String.fromCharCode(bytes[0],bytes[1],bytes[2],bytes[3],bytes[4])!=='%PDF-')
        throw mcErro_('Arquivo não é um PDF válido de até 4 MB.');
      const blob=Utilities.newBlob(bytes,'application/pdf',titulo.replace(/[^a-z0-9 _.-]/gi,'_')+'.pdf');
      const file=p053Pasta_().createFile(blob);fileId=file.getId();
    }
    const novo={id:id||mcUid_('DOC'),titulo,descricao,categoria,drive_file_id:fileId,
      ativo:antigo?antigo.ativo:'SIM',criado_em:antigo?antigo.criado_em:mcData_(),atualizado_em:mcData_()};
    if(antigo)p053Atualizar_(MC053.links,antigo,novo);else p053Inserir_(MC053.links,novo);
    // Não tornar a pasta pública. Só o binário do PDF publicado é entregue por uma rota limitada.
    mcAudit_('P053_LINK_SALVO','LINK',novo.id,'ADMIN',{titulo,substituiuArquivo:!!foto});
    return {id:novo.id,titulo};
  });
}
function p053LinkStatus_(p){
  const id=mcValidarTexto_(p.id,100,true);
  if(typeof p.ativo!=='boolean')throw mcErro_('Status inválido.');
  return mcTravar_(()=>{const r=p053Ler_(MC053.links).find(x=>String(x.id)===id);
    if(!r)throw mcErro_('Documento desconhecido.');
    p053Atualizar_(MC053.links,r,{ativo:p.ativo?'SIM':'NAO',atualizado_em:mcData_()});
    mcAudit_('P053_LINK_SITUACAO','LINK',id,'ADMIN',{publicado:p.ativo});return {id,ativo:p.ativo};
  });
}
function p053LinkVisualizar_(p){
  const id=mcValidarTexto_(p.id,100,true),r=p053Ler_(MC053.links).find(x=>String(x.id)===id&&x.ativo==='SIM');
  if(!r)throw mcErro_('Documento não publicado.');
  const f=DriveApp.getFileById(String(r.drive_file_id)),blob=f.getBlob(),bytes=blob.getBytes();
  if(bytes.length>4000000)throw mcErro_('PDF excede limite de visualização.');
  return {titulo:String(r.titulo),dataUri:'data:application/pdf;base64,'+Utilities.base64Encode(bytes)};
}

/** Diagnóstico somente leitura para suporte; não divulga lista nominal de materiais. */


/** Diagnóstico somente leitura para suporte; não divulga lista nominal de materiais. */
function P053R2_DIAGNOSTICAR_TRANSFERENCIAS(){
  const pend=p053DiagnosticoTransferencias_();
  Logger.log(JSON.stringify({parciais:pend,quantidade:pend.length},null,2));
  return {quantidade:pend.length,parciais:pend};
}

```

## Operacoes(1).txt

SHA-256 do original: af2eb380f9db7f53e7a53443b9dbfa4bd93b090fc0ba3324754981575df745d1

```javascript

/** P055 - Gestão de serviço: deslocamentos FÍSICOS temporários, sem alterar mapas
 * oficiais. Um item mantém o ID e o compartimento de origem; o local atual é
 * obtido pela última movimentação CONCLUÍDA. Esta tabela NÃO é ALTERACOES.
 * A identificação operacional é declaratória (militar e ala), sem login admin.
 */
const MC055=Object.freeze({
  lotes:'MC055_LOTES_MOVIMENTACAO', itens:'MC055_ITENS_MOVIMENTACAO',situacoes:'MC055_HIST_SITUACOES',
  heads:{
    MC055_LOTES_MOVIMENTACAO:['id','chave','origem','destino','ids_json','militar_id','militar_nome','ala_id','ala_nome','motivo','criado_em','status'],
    MC055_ITENS_MOVIMENTACAO:['id','lote_id','item_id','unidade_mapa','origem','destino','nome','grupo_original','quantidade','criado_em'],
    MC055_HIST_SITUACOES:['id','chave','unidade','situacao_anterior','situacao_nova','motivo','militar_id','militar_nome','ala_id','ala_nome','criado_em','status']
  }
});
function p055Sheet_(n){
  const heads=MC055.heads[n];if(!heads)throw mcErro_('Tabela P055 desconhecida.');
  const s=mcSs_().getSheetByName(n);if(!s)throw mcErro_('Execute P055_PREPARAR na planilha correta, após backup.');
  const h=s.getRange(1,1,1,heads.length).getDisplayValues()[0];
  if(heads.some((x,i)=>x!==h[i]))throw mcErro_('Cabeçalho incompatível em '+n+'. Não grave dados.');
  return s;
}
function P055_PREPARAR(){
  const ss=mcSs_(),criados=[],validados=[];
  Object.keys(MC055.heads).forEach(n=>{
    const h=MC055.heads[n],atual=ss.getSheetByName(n);
    if(atual){const v=atual.getRange(1,1,1,h.length).getDisplayValues()[0];
      if(h.some((x,i)=>x!==v[i]))throw mcErro_('Conflito em '+n);validados.push(n);}
    else{const s=ss.insertSheet(n);s.getRange(1,1,1,h.length).setValues([h]);s.setFrozenRows(1);criados.push(n);}
  });
  Logger.log(JSON.stringify({criados,validados},null,2));return {criados,validados};
}
function p055Ler_(n){return p059LerUmaVez_('MC055:'+n,()=>p059P055LerDireto_(n));}
function p059P055LerDireto_(n){
  if(!mcSs_().getSheetByName(n))return [];
  const sh=p055Sheet_(n),h=MC055.heads[n],last=sh.getLastRow();if(last<2)return [];
  return sh.getRange(2,1,last-1,h.length).getValues().map((r,i)=>Object.fromEntries(h.map((x,j)=>[x,r[j]]).concat([['_linha',i+2]])));
}
function p055Inserir_(n,x){const s=p055Sheet_(n),h=MC055.heads[n];
  s.getRange(Math.max(2,s.getLastRow()+1),1,1,h.length).setValues([h.map(k=>x[k]??'')]);}
function p055Atualizar_(n,r,patch){const s=p055Sheet_(n),h=MC055.heads[n];
  s.getRange(r._linha,1,1,h.length).setValues([h.map(k=>Object.prototype.hasOwnProperty.call(patch,k)?patch[k]:r[k])]);}
function p055Pessoas_(p){
  const mid=mcValidarTexto_(p.militarId,100,true),aid=mcValidarTexto_(p.alaId,100,true);
  const mil=mcRegistros_('MILITARES').find(x=>String(x.id)===mid&&x.ativo==='SIM');
  const ala=mcRegistros_('ALAS').find(x=>String(x.id)===aid&&x.ativo==='SIM');
  if(!mil||!ala)throw mcErro_('Selecione militar e ala cadastrados e ativos.');
  return {mid,mil:mil.nome,aid,ala:ala.nome};
}
function p055Unidades_(){return p037Unidades_().filter(u=>u.ativo&&!u.oculto&&u.materiais);}
function p055Localizacao_(){
  const concluidos=new Set(p055Ler_(MC055.lotes).filter(l=>l.status==='CONCLUIDA').map(l=>String(l.id)));
  const ultimos={};p055Ler_(MC055.itens).forEach(x=>{if(concluidos.has(String(x.lote_id)))ultimos[String(x.item_id)]=x;});
  return ultimos;
}
function p055VerificarParciais_(unidades){
  const ids=new Set(unidades.map(String));
  const l=p055Ler_(MC055.lotes).find(x=>x.status!=='CONCLUIDA'&&(ids.has(String(x.origem))||ids.has(String(x.destino))));
  if(l)throw mcErro_('Movimentação temporária incompleta. Solicite diagnóstico antes de mover novos itens: '+l.id);
}
function P055_DIAGNOSTICAR(){
  const incompletos=p055Ler_(MC055.lotes).filter(x=>x.status!=='CONCLUIDA').map(x=>({id:x.id,origem:x.origem,destino:x.destino,status:x.status}));
  const situacoes=p055Ler_(MC055.situacoes).filter(x=>x.status!=='CONCLUIDA').map(x=>({id:x.id,unidade:x.unidade,status:x.status}));
  const r={incompletos,situacoes,contagens:{movimentacoes:p055Ler_(MC055.itens).length,lotes:p055Ler_(MC055.lotes).length}};
  Logger.log(JSON.stringify(r,null,2));return r;
}
function p055MapasAtivos_(){
  const mapas={};p055Unidades_().forEach(u=>{mapas[u.id]=mcUltimaVersao_(u.id).itens.filter(x=>String(x.ativo||'SIM')==='SIM'&&!x.oculto);});
  return mapas;
}
function p055ListaDisponivel_(origem){
  const mapas=p055MapasAtivos_(),locais=p055Localizacao_(),lista=[];
  const pendIds=new Set(mcRegistros_('ALTERACOES').filter(a=>a.status==='PENDENTE').map(a=>String(a.item_id)));
  Object.keys(mapas).forEach(mapId=>mapas[mapId].forEach(it=>{
    const loc=locais[String(it.id)],atual=loc?String(loc.destino):mapId;
    if(atual!==origem)return;
    lista.push({id:String(it.id),nome:String(it.nome),grupo:String(it.grupo||'SEM COMPARTIMENTO'),
      quantidade:it.quantidade,unidadeMapa:mapId,ehConjunto:it.ehConjunto===true,
      conjuntoId:it.conjuntoId||'',temPendencia:pendIds.has(String(it.id))});
  }));
  return lista.sort((a,b)=>a.grupo.localeCompare(b.grupo,'pt-BR')||a.nome.localeCompare(b.nome,'pt-BR'));
}
function p055Iniciar_(){
  const unidades=p056OrdenarUnidades_(p055Unidades_()),situacoes=p052Situacoes_();
  return {unidades:unidades.map(u=>({id:u.id,nome:u.nome,categoria:u.categoria,disponivel:situacoes[u.id]!=='INDISPONIVEL'})),
    militares:p040OrdenarMilitares_(mcRegistros_('MILITARES').filter(x=>x.ativo==='SIM')).map(x=>({id:x.id,nome:x.nome})),
    alas:mcRegistros_('ALAS').filter(x=>x.ativo==='SIM').map(x=>({id:x.id,nome:x.nome})),
    movimentacoes:p055MovimentosAtivos_()};
}
function p055ItensOrigem_(p){const origem=mcValidarTexto_(p.origem,100,true);
  if(!p055Unidades_().some(u=>u.id===origem))throw mcErro_('Unidade de origem desconhecida ou desativada.');
  p055VerificarParciais_([origem]);return p055ListaDisponivel_(origem);
}
function p055Movimentar_(p){
  const origem=mcValidarTexto_(p.origem,100,true),destino=mcValidarTexto_(p.destino,100,true),
    chave=mcValidarTexto_(p.chave,80,true),motivo=mcValidarTexto_(p.motivo,300,true),
    ids=Array.isArray(p.ids)?p.ids.map(x=>mcValidarTexto_(x,120,true)):[];
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Chave de movimentação inválida.');
  if(origem===destino)throw mcErro_('Escolha unidades diferentes.');
  if(!ids.length||ids.length>80||new Set(ids).size!==ids.length)throw mcErro_('Selecione de 1 a 80 materiais distintos.');
  return mcTravar_(()=>{
    const unidades=p055Unidades_();if(!unidades.some(u=>u.id===origem)||!unidades.some(u=>u.id===destino))
      throw mcErro_('Origem ou destino não está cadastrado/ativo.');
    const pessoa=p055Pessoas_(p),lotes=p055Ler_(MC055.lotes),anterior=lotes.find(x=>String(x.chave)===chave);
    if(anterior){const anteriorIds=JSON.parse(String(anterior.ids_json));
      if(anterior.status==='CONCLUIDA'&&anterior.origem===origem&&anterior.destino===destino&&JSON.stringify(anteriorIds)===JSON.stringify(ids))
        return {id:anterior.id,repetido:true,itens:ids.length};
      throw mcErro_('Chave já utilizada. Não repita sem diagnóstico.');
    }
    p055VerificarParciais_([origem,destino]);
    p053GarantirUnidadeConsistente_(origem);p053GarantirUnidadeConsistente_(destino);
    const disponiveis=p055ListaDisponivel_(origem),selecionados=ids.map(id=>disponiveis.find(x=>x.id===id));
    if(selecionados.some(x=>!x))throw mcErro_('Um material não está mais na origem. Atualize a lista.');
    // Se movimentar um conjunto inteiro, incluir explicitamente seus componentes ativos.
    const sel=new Set(ids),filhos=disponiveis.filter(x=>x.conjuntoId&&sel.has(String(x.conjuntoId))&&!sel.has(String(x.id)));
    if(filhos.length)throw mcErro_('Conjunto selecionado sem todos os seus componentes. Selecione também os componentes vinculados.');
    const acaut=new Set();selecionados.forEach(x=>p052Abertos_(x.unidadeMapa).forEach(a=>{
      if(String(a.itemId)===String(x.id))acaut.add(String(x.id));}));
    if(acaut.size)throw mcErro_('Há material acautelado; registre devolução antes de movimentá-lo.');
    const id=mcUid_('MVT'),agora=mcData_(),linha={id,chave,origem,destino,ids_json:JSON.stringify(ids),
      militar_id:pessoa.mid,militar_nome:pessoa.mil,ala_id:pessoa.aid,ala_nome:pessoa.ala,
      motivo,criado_em:agora,status:'PENDENTE'};
    p055Inserir_(MC055.lotes,linha);
    const sh=p055Sheet_(MC055.itens),h=MC055.heads[MC055.itens];
    const registros=selecionados.map(x=>({id:mcUid_('MOV'),lote_id:id,item_id:x.id,unidade_mapa:x.unidadeMapa,
      origem,destino,nome:x.nome,grupo_original:x.grupo,quantidade:x.quantidade??'',criado_em:agora}));
    sh.getRange(Math.max(2,sh.getLastRow()+1),1,registros.length,h.length).setValues(registros.map(x=>h.map(k=>x[k]??'')));
    const criado=p055Ler_(MC055.lotes).find(x=>String(x.id)===id);
    p055Atualizar_(MC055.lotes,criado,{status:'CONCLUIDA'});
    try{mcAudit_('P055_MOVIMENTACAO_TEMPORARIA','MATERIAL',id,pessoa.mid,{origem,destino,itens:ids,semAlterarMapas:true});}
    catch(e){console.error('Movimentação concluída, falha somente em auditoria complementar',e);}
    return {id,itens:registros.length,origem,destino,quando:agora};
  });
}
function p055AlterarSituacao_(p){
  const unidade=mcValidarTexto_(p.unidade,100,true),situacao=String(p.situacao||''),
    motivo=mcValidarTexto_(p.motivo,220,situacao==='INDISPONIVEL'),chave=mcValidarTexto_(p.chave,80,true);
  if(!['OPERACAO','INDISPONIVEL'].includes(situacao))throw mcErro_('Situação inválida.');
  if(!/^[A-Za-z0-9-]{12,80}$/.test(chave))throw mcErro_('Chave inválida.');
  return mcTravar_(()=>{
    if(!p055Unidades_().some(u=>u.id===unidade))throw mcErro_('Unidade não ativa.');
    const pessoa=p055Pessoas_(p),hist=p055Ler_(MC055.situacoes),mesma=hist.find(x=>String(x.chave)===chave);
    if(mesma){if(mesma.status==='CONCLUIDA'&&mesma.unidade===unidade&&mesma.situacao_nova===situacao)return {repetido:true,unidade,situacao};
      throw mcErro_('Operação repetida ou incompleta. Solicite diagnóstico.');}
    if(hist.some(x=>x.unidade===unidade&&x.status!=='CONCLUIDA'))throw mcErro_('Há situação incompleta nesta unidade. Solicite diagnóstico.');
    const atual=p052Situacoes_()[unidade]||'OPERACAO';
    if(atual===situacao)throw mcErro_('A unidade já está nessa situação. Atualize a tela.');
    const agora=mcData_(),row={id:mcUid_('SIT'),chave,unidade,situacao_anterior:atual,situacao_nova:situacao,
      motivo,militar_id:pessoa.mid,militar_nome:pessoa.mil,ala_id:pessoa.aid,ala_nome:pessoa.ala,criado_em:agora,status:'PENDENTE'};
    p055Inserir_(MC055.situacoes,row);
    const sh=p052Sheet_(MC052.situacoes),antigo=p052Ler_(MC052.situacoes).find(x=>String(x.unidade)===unidade);
    sh.getRange(antigo?antigo._linha:Math.max(2,sh.getLastRow()+1),1,1,4).setValues([[unidade,situacao,motivo,agora]]);
    const registro=p055Ler_(MC055.situacoes).find(x=>x.id===row.id);
    p055Atualizar_(MC055.situacoes,registro,{status:'CONCLUIDA'});
    try{mcAudit_('P055_SITUACAO_OPERACIONAL','UNIDADE',unidade,pessoa.mid,{antes:atual,depois:situacao,motivo});}
    catch(e){console.error('Mudança de situação concluída, auditoria complementar falhou',e);}
    return {unidade,situacao,motivo,quando:agora};
  });
}
/** Situação atual. A movimentação é apresentada nos dois lados sem alterar VERSOES. */
function p055MovimentosAtivos_(){
  const latest=p055Localizacao_();
  const deslocados=Object.values(latest).filter(x=>String(x.destino)!==String(x.unidade_mapa));
  if(!deslocados.length)return [];
  const unidades=Object.fromEntries(p037Unidades_().map(u=>[u.id,u.nome]));
  const pendentes=mcRegistros_('ALTERACOES').filter(a=>a.status==='PENDENTE');
  const aprovadas=new Set(mcRegistros_('VERSOES').filter(v=>v.alteracao_id).map(v=>String(v.alteracao_id)));
  const verificacoes=mcVerificacoesPorAlteracao_(),anexos=mcRegistros_('ANEXOS'),mapas={};
  deslocados.forEach(x=>{if(!mapas[x.unidade_mapa]){try{mapas[x.unidade_mapa]=mcUltimaVersao_(x.unidade_mapa).itens;}catch(_){mapas[x.unidade_mapa]=[];}}});
  return deslocados.map(x=>{
    const ps=pendentes.filter(a=>String(a.item_id)===String(x.item_id)&&!aprovadas.has(String(a.id))).map(a=>{
      const hist=(verificacoes[String(a.id)]||[]).filter(v=>v.resultado==='MUDOU'&&String(v.observacao||'').trim());
      const recente=hist.length?hist[hist.length-1]:null;
      return {id:String(a.id),descricao:String(recente?recente.observacao:a.descricao_original),
        fotos:anexos.filter(f=>String(f.alteracao_id)===String(a.id)).map(f=>({id:String(f.id)}))};
    });
    const item=(mapas[x.unidade_mapa]||[]).find(it=>String(it.id)===String(x.item_id));
    return {id:String(x.item_id),loteId:String(x.lote_id),nome:String(x.nome),grupo:String(x.grupo_original),quantidade:x.quantidade,
      observacaoOficial:item?String(item.observacaoOficial||''):'',
      ehConjunto:!!(item&&item.ehConjunto===true),conjuntoId:item?String(item.conjuntoId||''):'',
      unidadeMapa:String(x.unidade_mapa),origemNome:unidades[String(x.unidade_mapa)]||String(x.unidade_mapa),
      destino:String(x.destino),destinoNome:unidades[String(x.destino)]||String(x.destino),
      quando:String(x.criado_em),pendencias:ps};
  });
}
function p055ResumoUnidade_(unidade){
  const todos=p055MovimentosAtivos_();
  return {saidas:todos.filter(x=>x.unidadeMapa===unidade),entradas:todos.filter(x=>x.destino===unidade)};
}
/** CBU P057: somente deslocamentos que continuam ativos. A última movimentação
 * CONCLUÍDA de cada item é a autoridade; devoluções continuam na trilha P055
 * e no histórico administrativo, mas não aparecem no CBU do dia.
 * Lotes parcialmente devolvidos mostram apenas os itens ainda deslocados.
 */
function p055EventosHoje_(dia){
  const marco=p057Marco_();
  const lotes=p055Ler_(MC055.lotes).filter(x=>x.status==='CONCLUIDA'&&mc034Dia_(x.criado_em)===dia&&p057DepoisMarco_(x.criado_em,marco));
  if(!lotes.length)return [];
  const atuais=p055Localizacao_(),itens=p055Ler_(MC055.itens),
    unidades=Object.fromEntries(p037Unidades_().map(u=>[u.id,u.nome]));
  return lotes.map(l=>{
    const validos=itens.filter(x=>String(x.lote_id)===String(l.id)&&
      atuais[String(x.item_id)]&&String(atuais[String(x.item_id)].lote_id)===String(l.id)&&
      String(atuais[String(x.item_id)].destino)!==String(atuais[String(x.item_id)].unidade_mapa));
    if(!validos.length)return null;
    return {id:l.id,origem:l.origem,destino:l.destino,
      origemNome:unidades[l.origem]||l.origem,destinoNome:unidades[l.destino]||l.destino,
      itens:validos.map(x=>({id:String(x.item_id),nome:String(x.nome),grupo:String(x.grupo_original),unidadeMapa:String(x.unidade_mapa)})),
      militar:String(l.militar_nome),ala:String(l.ala_nome),motivo:String(l.motivo),quando:String(l.criado_em)};
  }).filter(Boolean);
}
/** Ocultação da ASL 6143 (ID histórico ASF6143): somente diagnóstico e aprovação explícita. */
function P055_PREVIA_ASL6143(){
  const v=mcUltimaVersao_('ASF6143'),todos=v.itens,pendentes=mcPendentes_('ASF6143');
  const r={unidade:'ASF6143',versao:v.numero,versaoId:v.id,total:todos.length,
    ativos:todos.filter(x=>String(x.ativo||'SIM')==='SIM').length,
    jaOcultos:todos.filter(x=>x.oculto===true).length,
    candidatos:todos.filter(x=>String(x.ativo)==='NAO'&&x.oculto!==true).length,
    pendencias:pendentes.length,
    nomesExtremos:todos.length?[String(todos[0].nome),String(todos[todos.length-1].nome)]:[]};
  Logger.log(JSON.stringify(r,null,2));return r;
}
function P055_OCULTAR_ASL6143(){
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('P055_LIBERAR_OCULTACAO_ASL6143')!=='SIM')throw mcErro_('Antes confira P055_PREVIA_ASL6143 e autorize P055_LIBERAR_OCULTACAO_ASL6143=SIM.');
  return mcTravar_(()=>{
    const prev=P055_PREVIA_ASL6143(),versao=mcUltimaVersao_('ASF6143');
    if(versao.id!==prev.versaoId||prev.total!==48||prev.ativos!==0||prev.pendencias!==0)
      throw mcErro_('Snapshot diferente dos 48 materiais históricos inativos esperados. Não alterado.');
    if(!prev.candidatos){props.deleteProperty('P055_LIBERAR_OCULTACAO_ASL6143');return {semMudanca:true,ocultos:prev.jaOcultos};}
    const novo=JSON.parse(JSON.stringify(versao.itens));
    novo.forEach(x=>{if(String(x.ativo)==='NAO')x.oculto=true;});
    const res=p036Publicar_('ASF6143',versao,novo,'P055_OCULTACAO_MATERIAIS_ASL6143','ASF6143',
      {total:prev.total,jaOcultos:prev.jaOcultos},{ocultados:prev.candidatos});
    props.deleteProperty('P055_LIBERAR_OCULTACAO_ASL6143');
    return {versaoNova:res.numero,ocultados:prev.candidatos};
  });
}

/** Histórico conservador de "Sem material", avaliado ao FINAL de cada dia civil.
 * Não retroprojeta o mapa atual. Não inventa ausência de pendências: se existe
 * alteração de material anterior naquela unidade, evita classificar sem material
 * quando o encerramento histórico não é demonstrável por este índice.
 */
function p055SemMaterialDias_(inicio,fim,unidade,alaId){
  if(alaId)return []; // ausência de materiais não pode ser atribuída a uma ala
  const versoes=mcRegistros_('VERSOES'),alteracoes=mcRegistros_('ALTERACOES'),
    recebimentos=mcRegistros_('RECEBIMENTOS').filter(r=>r.status==='ENVIADO'),
    lotes=new Set(p055Ler_(MC055.lotes).filter(l=>l.status==='CONCLUIDA').map(l=>String(l.id))),
    movimentos=p055Ler_(MC055.itens).filter(it=>lotes.has(String(it.lote_id)));
  const unidades=p037Unidades_().filter(u=>u.materiais&&(!unidade||u.id===unidade));
  const dias=[],dt=new Date(inicio+'T12:00:00Z'),ultimo=new Date(fim+'T12:00:00Z');
  for(;dt<=ultimo;dt.setUTCDate(dt.getUTCDate()+1))dias.push(dt.toISOString().slice(0,10));
  const resultados=[];
  dias.forEach(d=>unidades.forEach(u=>{
    const serie=versoes.filter(v=>String(v.unidade)===u.id&&mc034Dia_(v.criado_em)<=d);
    if(!serie.length)return; // a unidade ainda não possuía mapa naquele dia
    let itens;try{itens=JSON.parse(String(serie[serie.length-1].snapshot_json));}catch(_){return;}
    if(!Array.isArray(itens)||itens.some(x=>String(x.ativo||'SIM')==='SIM'&&!x.oculto))return;
    if(recebimentos.some(r=>r.unidade===u.id&&mc034Dia_(r.criado_em)===d))return;
    // Conservador: alterações da unidade de origem podem ter fechamento histórico
    // incompleto e por isso impedem a inferência de ausência de pendências.
    if(alteracoes.some(a=>a.unidade===u.id&&mc034Dia_(a.criado_em)<=d))return;
    const atual={};movimentos.forEach(m=>{if(mc034Dia_(m.criado_em)<=d)atual[String(m.item_id)]=m;});
    if(Object.values(atual).some(m=>String(m.destino)===u.id&&String(m.unidade_mapa)!==u.id))return;
    resultados.push({dia:d,unidade:u.id,nome:u.nome,situacao:'SEM_MATERIAL'});
  }));
  return resultados;
}

```

## Relatorio.txt

SHA-256 do original: e7368b3e2ab9918669d18ed73b30566012eeb0822077d9c8204647616bfe8f22

```javascript

/** P040 — relatório histórico administrativo, até 90 dias, sem anexar bytes de fotos.
 * Chamado somente por admin.relatorioPeriodo, protegido pelo Core.gs.
 * Não é uma rota pública.
 */
function p040DiaISO_(v){return mc034Dia_(v);}
function p040Datas_(p){
  const i=String(p.inicio||''),f=String(p.fim||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(i)||!/^\d{4}-\d{2}-\d{2}$/.test(f))throw mcErro_('Informe datas válidas (AAAA-MM-DD).');
  const start=new Date(i+'T12:00:00Z'),end=new Date(f+'T12:00:00Z');
  if(isNaN(start.getTime())||isNaN(end.getTime())||start.toISOString().slice(0,10)!==i||end.toISOString().slice(0,10)!==f)throw mcErro_('Período inválido.');
  const intervalo=Math.round((end-start)/86400000);
  if(intervalo<0||intervalo>89)throw mcErro_('Selecione um período de no máximo 90 dias, incluindo as duas datas.');
  if(i>'2099-12-31'||f>mc034Hoje_())throw mcErro_('A data final não pode ser futura.');
  return {inicio:i,fim:f};
}
function p040RelatorioPeriodo_(p){
  const datas=p040Datas_(p),inicio=datas.inicio,fim=datas.fim;
  const unidade=String(p.unidade||''),alaId=String(p.alaId||'');
  const unidades=p037Unidades_();
  if(unidade&&!unidades.some(u=>u.id===unidade))throw mcErro_('Unidade desconhecida.');
  if(alaId&&!mcRegistros_('ALAS').some(a=>String(a.id)===alaId))throw mcErro_('Ala desconhecida.');
  const marco=p057Marco_();
  const inRange=(dt)=>{const d=p040DiaISO_(dt);return d>=inicio&&d<=fim&&p057DepoisMarco_(dt,marco);};
  const filtrar=(r)=> (!unidade||String(r.unidade)===unidade)&&(!alaId||String(r.ala_id)===alaId);
  const materiais=mcRegistros_('RECEBIMENTOS').filter(r=>r.status==='ENVIADO'&&inRange(r.criado_em)&&filtrar(r));
  const viaturas=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').filter(r=>r.status==='ENVIADO'&&inRange(r.criado_em)&&filtrar(r));
  const recebimentos=materiais.map(r=>({id:String(r.id),unidade:String(r.unidade),modalidade:'MATERIAIS',militar:String(r.militar_nome),ala:String(r.ala_nome),quando:String(r.criado_em)}))
    .concat(viaturas.map(r=>({id:String(r.id),unidade:String(r.unidade),modalidade:'VIATURA',militar:String(r.militar_nome),ala:String(r.ala_nome),quando:String(r.criado_em)})));
  const todosMR=mcRegistros_('RECEBIMENTOS'),todosVR=mc034Ler_('MC034_RECEBIMENTOS_VIATURA');
  const mrById=Object.fromEntries(todosMR.map(r=>[String(r.id),r]));
  const vrById=Object.fromEntries(todosVR.map(r=>[String(r.id),r]));
  const selecionadoReceb=new Set(recebimentos.map(r=>r.id));
  const versoes=mcRegistros_('VERSOES');
  const nomesPorVersao={};
  const nomesAtuais={};
  unidades.filter(u=>u.materiais).forEach(u=>{try{mcUltimaVersao_(u.id).itens.forEach(it=>nomesAtuais[String(it.id)]=String(it.nome||it.id));}catch(_){}});
  const nomeMaterial=(a)=>{
    const rec=mrById[String(a.recebimento_id)],verId=rec&&String(rec.versao_id||'');
    if(verId&&!Object.prototype.hasOwnProperty.call(nomesPorVersao,verId)){
      const ver=versoes.find(v=>String(v.id)===verId);
      try{nomesPorVersao[verId]=ver?Object.fromEntries(JSON.parse(String(ver.snapshot_json)).map(it=>[String(it.id),String(it.nome||it.id)])):{};}
      catch(_){nomesPorVersao[verId]={};}
    }
    return (nomesPorVersao[verId]||{})[String(a.item_id)]||nomesAtuais[String(a.item_id)]||String(a.item_id);
  };
  const nomeV=Object.fromEntries(MC034.itens.map(it=>[String(it.id),String(it.nome)]));
  const anexos=mcRegistros_('ANEXOS'),anexosV=mc034Ler_('MC034_ANEXOS_VIATURA');
  const alteracoes=[];
  mcRegistros_('ALTERACOES').filter(a=>selecionadoReceb.has(String(a.recebimento_id))).forEach(a=>{
    const rec=mrById[String(a.recebimento_id)];
    alteracoes.push({id:String(a.id),unidade:String(a.unidade),modalidade:'MATERIAIS',item:nomeMaterial(a),
      descricao:String(a.descricao_original),quantidade:a.quantidade_encontrada,
      status:String(a.status),decisaoEm:String(a.analisado_em||''),quando:String(a.criado_em),
      militar:String(rec.militar_nome),ala:String(rec.ala_nome),fotos:anexos.filter(f=>String(f.alteracao_id)===String(a.id)).map(f=>({id:String(f.id),tipo:'MATERIAIS'}))});
  });
  mc034Ler_('MC034_OCORRENCIAS_VIATURA').filter(o=>selecionadoReceb.has(String(o.recebimento_id))).forEach(o=>{
    const rec=vrById[String(o.recebimento_id)];
    alteracoes.push({id:String(o.id),unidade:String(o.unidade),modalidade:'VIATURA',item:nomeV[String(o.item_id)]||String(o.item_id),
      descricao:String(o.descricao_original),quantidade:'',status:String(o.status),decisaoEm:String(o.fechado_em||''),quando:String(o.criado_em),
      militar:String(rec.militar_nome),ala:String(rec.ala_nome),fotos:anexosV.filter(f=>String(f.ocorrencia_id)===String(o.id)).map(f=>({id:String(f.id),tipo:'VIATURA'}))});
  });
  // P048: ocorrências gerais têm histórico próprio; não transformar textos antigos em alterações de materiais.
  const gerais=p048Instalado_()?p048Ler_(MC048.gerais):[];
  const geraisPorId=Object.fromEntries(gerais.map(g=>[String(g.id),g]));
  gerais.filter(g=>inRange(g.criado_em)&&(!unidade||String(g.unidade)===unidade)&&(!alaId||String(g.ala_id)===alaId))
    .forEach(g=>alteracoes.push({id:String(g.id),unidade:String(g.unidade),modalidade:String(g.modalidade),
      item:'OCORRÊNCIA GERAL',descricao:String(g.texto_atual),quantidade:'',status:String(g.status),
      decisaoEm:String(g.fechado_em||''),quando:String(g.criado_em),militar:String(g.militar_nome),
      ala:String(g.ala_nome),fotos:[]}));
  const geraisHistorico=p048Instalado_()?p048Ler_(MC048.log).filter(l=>inRange(l.criado_em)&&
    geraisPorId[String(l.ocorrencia_id)]&&(!unidade||String(geraisPorId[String(l.ocorrencia_id)].unidade)===unidade)&&
    (!alaId||String(geraisPorId[String(l.ocorrencia_id)].ala_id)===alaId)).map(l=>({
      unidade:String(geraisPorId[String(l.ocorrencia_id)].unidade),modalidade:String(geraisPorId[String(l.ocorrencia_id)].modalidade),
      acao:String(l.acao),quando:String(l.criado_em),antes:String(l.texto_anterior||''),depois:String(l.texto_novo||''),
      militar:String(l.militar_nome),ala:String(l.ala_nome)
    })):[];
  const decisoes=[];
  mcRegistros_('ALTERACOES').filter(a=>String(a.analisado_em||'')&&inRange(a.analisado_em)&&(!unidade||p053UnidadeAtualAlteracao_(a)===unidade)).forEach(a=>{
    const rec=mrById[String(a.recebimento_id)];if(alaId&&(!rec||String(rec.ala_id)!==alaId))return;
    decisoes.push({unidade:p053UnidadeAtualAlteracao_(a),modalidade:'MATERIAIS',item:nomeMaterial(a),descricao:[String(a.descricao_aprovada||''),a.quantidade_encontrada!==''&&a.quantidade_encontrada!==null&&a.quantidade_encontrada!==undefined?'Quantidade encontrada: '+a.quantidade_encontrada:''].filter(Boolean).join(' • '),status:String(a.status),quando:String(a.analisado_em)});
  });
  mc034Ler_('MC034_OCORRENCIAS_VIATURA').filter(o=>String(o.fechado_em||'')&&inRange(o.fechado_em)&&(!unidade||String(o.unidade)===unidade)).forEach(o=>{
    const rec=vrById[String(o.recebimento_id)];if(alaId&&(!rec||String(rec.ala_id)!==alaId))return;
    decisoes.push({unidade:String(o.unidade),modalidade:'VIATURA',item:nomeV[String(o.item_id)]||String(o.item_id),descricao:String(o.justificativa_fechamento||''),status:String(o.status),quando:String(o.fechado_em)});
  });
  // Movimentações temporárias e indisponibilidades têm trilha própria, não são ALTERACOES.
  const movimentos=p055Ler_(MC055.lotes).filter(l=>l.status==='CONCLUIDA'&&inRange(l.criado_em)&&
    (!unidade||l.origem===unidade||l.destino===unidade)&&(!alaId||l.ala_id===alaId));
  const linhasMov=p055Ler_(MC055.itens);
  const movimentacoes=movimentos.map(l=>({id:l.id,origem:l.origem,destino:l.destino,
    itens:linhasMov.filter(x=>x.lote_id===l.id).map(x=>({nome:x.nome,grupo:x.grupo_original})),
    militar:l.militar_nome,ala:l.ala_nome,motivo:l.motivo,quando:l.criado_em}));
  const situacoes=p055Ler_(MC055.situacoes).filter(x=>x.status==='CONCLUIDA'&&inRange(x.criado_em)&&
    (!unidade||x.unidade===unidade)&&(!alaId||x.ala_id===alaId));
  // Novo marco: as pendências em aberto foram copiadas como fotografia de
  // abertura, sem expor os recebimentos e testes que as originaram.
  if(marco){
    const diaMarco=mc034Dia_(marco);
    if(diaMarco>=inicio&&diaMarco<=fim){
      const registros=p057Baseline_();
      registros.filter(x=>(!unidade||String(x.unidade)===unidade)&&(!alaId||String(x.ala_id)===alaId))
        .forEach(x=>{let fotos=[];try{fotos=JSON.parse(String(x.fotos_json||'[]'));}catch(_){}
          alteracoes.push({id:String(x.registro_id),unidade:String(x.unidade),modalidade:String(x.modalidade),
            item:String(x.item_nome),descricao:String(x.descricao_vigente),quantidade:x.quantidade,
            status:String(x.status_inicio),decisaoEm:'',quando:String(x.marco_em),
            militar:String(x.militar_nome||''),ala:String(x.ala_nome||''),fotos,
            marco:true,criadoOriginal:String(x.criado_em_original)});
        });
    }
  }
  const semMaterialDias=p055SemMaterialDias_(inicio,fim,unidade,alaId)
    .filter(x=>!marco||x.dia>=mc034Dia_(marco));
  const max=1400;
  if(recebimentos.length+alteracoes.length+decisoes.length+geraisHistorico.length+movimentacoes.length+situacoes.length>max)throw mcErro_('Há muitos registros no período. Reduza o intervalo ou selecione uma unidade (limite '+max+' registros).');
  recebimentos.sort((a,b)=>a.quando.localeCompare(b.quando));
  alteracoes.sort((a,b)=>a.quando.localeCompare(b.quando));
  decisoes.sort((a,b)=>a.quando.localeCompare(b.quando));
  const stats={};
  const key=(x)=>x.unidade+'|'+x.modalidade;
  recebimentos.forEach(x=>{const k=key(x);if(!stats[k])stats[k]={unidade:x.unidade,modalidade:x.modalidade,recebimentos:0,alteracoes:0};stats[k].recebimentos++;});
  alteracoes.forEach(x=>{const k=key(x);if(!stats[k])stats[k]={unidade:x.unidade,modalidade:x.modalidade,recebimentos:0,alteracoes:0};stats[k].alteracoes++;});
  return {inicio,fim,geradoEm:mcData_(),inicioHistorico:marco,unidades:unidades.map(u=>({id:u.id,nome:u.nome})),
    resumo:Object.values(stats).sort((a,b)=>a.unidade.localeCompare(b.unidade)||a.modalidade.localeCompare(b.modalidade)),
    recebimentos,alteracoes,decisoes,geraisHistorico,movimentacoes,situacoes,semMaterialDias};
}

```

## NovoInicio.txt

SHA-256 do original: 9811ce4ebb61d1ae7fdc00997bfdf1915d3c3569ff942bd1efa76e89706b520e

```javascript

/** P057 — marco de novo início VISUAL. Não apaga históricos ou fotos.
 * Linhas antigas continuam nas abas de origem, necessárias à integridade de
 * alterações pendentes e para auditoria; apenas as consultas são limitadas.
 * Alterações abertas no marco são copiadas para uma tabela de referência.
 */
const MC057=Object.freeze({
  config:'P057_INICIO_HISTORICO_ISO',sheet:'MC057_PENDENCIAS_INICIAIS',
  heads:['registro_id','modalidade','unidade','item_id','item_nome','descricao_vigente',
    'quantidade','status_inicio','criado_em_original','marco_em','militar_nome',
    'militar_id','ala_nome','ala_id','fotos_json']
});
function p057Marco_(){
  const row=mcRegistros_('CONFIG').find(x=>String(x.chave)===MC057.config);
  const v=row?String(row.valor||''):'';
  if(v&&!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v))
    throw mcErro_('Marco P057 inválido na CONFIG. Não altere manualmente.');
  return v;
}
function p057DepoisMarco_(quando,marcoConfirmado){
  const marco=marcoConfirmado===undefined?p057Marco_():marcoConfirmado;
  if(!marco)return true;
  const t=new Date(quando).getTime();
  return Number.isFinite(t)&&t>=new Date(marco).getTime();
}
function p057Baseline_(){
  const sh=mcSs_().getSheetByName(MC057.sheet);if(!sh)return [];
  const h=MC057.heads;
  const atual=sh.getRange(1,1,1,h.length).getDisplayValues()[0];
  if(h.some((x,i)=>x!==atual[i]))throw mcErro_('Cabeçalho de referência P057 incompatível.');
  if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,h.length).getValues().map(row=>
    Object.fromEntries(h.map((c,i)=>[c,row[i]])));
}
function p057PendenciasIniciais_(marco){
  const allMR=mcRegistros_('RECEBIMENTOS'),allVR=mc034Ler_('MC034_RECEBIMENTOS_VIATURA');
  const mr=Object.fromEntries(allMR.map(x=>[String(x.id),x]));
  const vr=Object.fromEntries(allVR.map(x=>[String(x.id),x]));
  const anexosM=mcRegistros_('ANEXOS'),anexosV=mc034Ler_('MC034_ANEXOS_VIATURA');
  const ver=mcRegistros_('VERIFICACOES'),ac=mc034Ler_('MC034_ACOMPANHAMENTOS_VIATURA');
  const material=[],viatura=[];
  p037Unidades_().filter(u=>u.materiais).forEach(u=>{
    const vers=mcUltimaVersao_(u.id),nomes=Object.fromEntries(vers.itens.map(x=>[String(x.id),String(x.nome)]));
    mcPendentes_(u.id).forEach(x=>{
      const rec=mr[String(x.recebimento_id)]||{};
      const atual=ver.filter(v=>String(v.alteracao_id)===String(x.id)&&v.resultado==='MUDOU'&&String(v.observacao||'').trim()).slice(-1)[0];
      const fotos=anexosM.filter(f=>String(f.alteracao_id)===String(x.id)).map(f=>({id:String(f.id),tipo:'MATERIAIS'}));
      material.push({registro_id:String(x.id),modalidade:'MATERIAIS',unidade:u.id,item_id:String(x.item_id),
        item_nome:nomes[String(x.item_id)]||String(x.item_id),
        descricao_vigente:String(atual?atual.observacao:x.descricao_original),quantidade:x.quantidade_encontrada,
        status_inicio:'PENDENTE',criado_em_original:String(x.criado_em),marco_em:marco,
        militar_nome:String(rec.militar_nome||''),militar_id:String(rec.militar_id||''),
        ala_nome:String(rec.ala_nome||''),ala_id:String(rec.ala_id||''),fotos_json:JSON.stringify(fotos)});
    });
  });
  p037Unidades_().filter(u=>u.viatura).forEach(u=>{
    mc034Pendentes_(u.id).forEach(x=>{
      const rec=vr[String(x.recebimento_id)]||{};
      const atual=ac.filter(a=>String(a.ocorrencia_id)===String(x.id)&&a.resultado==='MUDOU'&&String(a.observacao||'').trim()).slice(-1)[0];
      const item=MC034.itens.find(z=>String(z.id)===String(x.item_id));
      const fotos=anexosV.filter(f=>String(f.ocorrencia_id)===String(x.id)).map(f=>({id:String(f.id),tipo:'VIATURA'}));
      viatura.push({registro_id:String(x.id),modalidade:'VIATURA',unidade:u.id,item_id:String(x.item_id),
        item_nome:String(item?item.nome:x.item_id),descricao_vigente:String(atual?atual.observacao:x.descricao_original),
        quantidade:'',status_inicio:'ABERTA',criado_em_original:String(x.criado_em),marco_em:marco,
        militar_nome:String(rec.militar_nome||''),militar_id:String(rec.militar_id||''),
        ala_nome:String(rec.ala_nome||''),ala_id:String(rec.ala_id||''),fotos_json:JSON.stringify(fotos)});
    });
  });
  const duplicados=new Set();for(const x of material.concat(viatura)){
    if(duplicados.has(x.registro_id))throw mcErro_('ID de pendência duplicado no novo marco.');
    duplicados.add(x.registro_id);
  }
  return material.concat(viatura);
}
function p057VerificarEstabilidade_(){
  const pendenciasMR=mcRegistros_('RECEBIMENTOS').filter(x=>x.status==='PROCESSANDO').length;
  const pendenciasVR=mc034Ler_('MC034_RECEBIMENTOS_VIATURA').filter(x=>x.status==='PROCESSANDO').length;
  const transferencias=p053Ler_(MC053.trans).filter(x=>x.status!=='CONCLUIDA').length;
  const movimentos=p055Ler_(MC055.lotes).filter(x=>x.status!=='CONCLUIDA').length;
  const situacoes=p055Ler_(MC055.situacoes).filter(x=>x.status!=='CONCLUIDA').length;
  return {recebimentosProcessando:pendenciasMR,viaturasProcessando:pendenciasVR,
    transferenciasIncompletas:transferencias,movimentacoesIncompletas:movimentos,situacoesIncompletas:situacoes};
}
/** Somente leitura; não modifica a planilha. */
function P057_PREVIA_NOVO_INICIO(){
  const marcoExistente=p057Marco_(),agora=mcData_(),pendencias=p057PendenciasIniciais_(agora),erros=p057VerificarEstabilidade_();
  const r={marcoExistente,marcoSugerido:agora,naoApagaRegistros:true,
    pendenciasMateriais:pendencias.filter(x=>x.modalidade==='MATERIAIS').length,
    pendenciasViaturas:pendencias.filter(x=>x.modalidade==='VIATURA').length,
    porUnidade:Object.fromEntries([...new Set(pendencias.map(x=>x.unidade))].map(u=>[u,pendencias.filter(x=>x.unidade===u).length])),
    linhasRecebimentos:mcRegistros_('RECEBIMENTOS').length,
    linhasViaturas:mc034Ler_('MC034_RECEBIMENTOS_VIATURA').length,
    linhasMovimentacoes:p055Ler_(MC055.lotes).length,
    materiaisAindaDeslocados:p055MovimentosAtivos_().length,
    quadroOperacoesIncompletas:erros,
    novoInicioSomenteVisual:true,
    instrucoes:'Backup completo confirmado e P057_AUTORIZAR_NOVO_INICIO=SIM antes de executar P057_APLICAR_NOVO_INICIO.'};
  Logger.log(JSON.stringify(r,null,2));return r;
}
/** Executar manualmente uma única vez, depois de backup e prévia conferida.
 * NÃO apaga os dados anteriores. Arquiva logicamente por data de corte.
 */
function P057_APLICAR_NOVO_INICIO(){
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('P057_AUTORIZAR_NOVO_INICIO')!=='SIM')
    throw mcErro_('Execute P057_PREVIA_NOVO_INICIO, faça backup e autorize P057_AUTORIZAR_NOVO_INICIO=SIM.');
  return mcTravar_(()=>{
    const existente=p057Marco_();
    if(existente)return {jaAplicado:true,marco:existente};
    const ss=mcSs_(),sh=ss.getSheetByName(MC057.sheet);
    if(sh)throw mcErro_('Tabela P057 já existe sem marco ativo. Execute P057_DIAGNOSTICAR_NOVO_INICIO antes de tentar novamente.');
    const est=p057VerificarEstabilidade_();
    if(Object.values(est).some(Number))throw mcErro_('Há operações incompletas. Resolva-as antes de iniciar o novo histórico.');
    if(p055MovimentosAtivos_().length)throw mcErro_('Ainda há materiais temporariamente deslocados. Devolva-os antes de abrir o novo histórico para não ocultar movimentações em andamento.');
    const marco=mcData_(),linhas=p057PendenciasIniciais_(marco),heads=MC057.heads;
    const base=ss.insertSheet(MC057.sheet);
    base.getRange(1,1,1,heads.length).setValues([heads]);base.setFrozenRows(1);
    if(linhas.length)base.getRange(2,1,linhas.length,heads.length).setValues(linhas.map(x=>heads.map(k=>x[k]??'')));
    // Gravar o marco por último: consultas antigas continuam intactas se
    // houver falha ao montar a fotografia de pendências.
    mcInserir_('CONFIG',{chave:MC057.config,valor:marco});
    props.deleteProperty('P057_AUTORIZAR_NOVO_INICIO');
    try{mcAudit_('P057_NOVO_INICIO_HISTORICO','HISTORICO',marco,'ADMIN',
      {materiais:linhas.filter(x=>x.modalidade==='MATERIAIS').length,
       viaturas:linhas.filter(x=>x.modalidade==='VIATURA').length,semExclusao:true});}
    catch(e){console.error('Marco criado; auditoria complementar falhou',e);}
    const resposta={aplicado:true,marco,pendenciasPreservadas:linhas.length,
      materiais:linhas.filter(x=>x.modalidade==='MATERIAIS').length,
      viaturas:linhas.filter(x=>x.modalidade==='VIATURA').length,
      registrosAntigosMantidos:true,limpezaFisica:false};
    Logger.log(JSON.stringify(resposta,null,2));return resposta;
  });
}
function P057_DIAGNOSTICAR_NOVO_INICIO(){
  const s=mcSs_().getSheetByName(MC057.sheet),r={marco:p057Marco_(),
    abaExiste:!!s,linhasReferencia:s?Math.max(0,s.getLastRow()-1):0,
    operacoesIncompletas:p057VerificarEstabilidade_()};
  Logger.log(JSON.stringify(r,null,2));return r;
}

```