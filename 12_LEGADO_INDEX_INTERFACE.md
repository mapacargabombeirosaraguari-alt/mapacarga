# Referências legadas — 12_LEGADO_INDEX_INTERFACE.md

Código do usuário fornecido para paridade, NÃO executar no novo app. Manter todas as regras, mas substituir serviços Apps Script. A única transformação semântica no Core de referência é a extração dos dois binários P060 para assets; CRLF normalizado a LF.

## Index(1).txt

SHA-256 do original: 0b895e52f12426cc10802746e6f01844f732b079b5aba6cf53eeafe407f863a8

```html

<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8" />
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
:root{font-family:Inter,Arial,Helvetica,sans-serif;color:#20312d;background:#f4f7f5}
*{box-sizing:border-box}body{margin:0;font-size:16px}button,input,textarea,select{font:inherit}
header{background:#27564d;color:white;padding:17px 18px}header strong{display:block;font-size:20px}header span{font-size:12px;opacity:.85}
main{max-width:780px;margin:18px auto;padding:0 12px 55px}.card{background:white;border:1px solid #d9e5df;border-radius:12px;padding:16px;margin-bottom:12px;box-shadow:0 1px 2px #00000007}
.bar{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.muted{color:#657580;font-size:13px}.small{font-size:13px}h1{margin:0 0 8px;font-size:21px}h2{margin:0 0 12px;font-size:17px}h3{margin:0 0 9px;font-size:15px}
label{display:block;font-size:13px;font-weight:700;margin:10px 0 5px}input:not([type=checkbox]):not([type=file]),select,textarea{border:1px solid #b8cec3;border-radius:8px;background:white;color:#18313d;width:100%;padding:11px;min-height:44px}
textarea{min-height:72px;resize:vertical}button{border:0;border-radius:8px;background:#27564d;color:white;padding:11px 14px;min-height:42px;font-weight:bold;cursor:pointer}button:disabled{opacity:.55;cursor:not-allowed}.light{background:#e5efe9;color:#194b3f}.danger{background:#a53232}.smallBtn{min-height:34px;padding:7px 10px;font-size:13px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pill{display:inline-block;background:#e7f0eb;border-radius:999px;padding:4px 9px;color:#27564d;font-size:12px}.warning{background:#fff5df;border:1px solid #f2d69b;padding:10px;border-radius:9px;margin-top:8px}.pending{border-left:4px solid #b9852f;background:#fffbf3;padding:13px 13px 14px;margin:16px 0 18px;border-radius:0 9px 9px 0}
.pendingTitle{display:block;color:#1b2e28;font-size:17px;font-weight:800;line-height:1.4;margin-bottom:11px}
.pendingDesc{font-size:14px;line-height:1.6;color:#76531d;margin:0 0 12px;overflow-wrap:anywhere}
.pendingLabel{font-weight:800;color:#a26918}
.pendingDate{font-size:12px;color:#856e4e;margin-top:5px}
.pending select{margin-top:9px}
.pending .pendingLast{margin:0 0 12px;font-size:13px;color:#76531d;line-height:1.5}
.item{border-top:1px solid #dce6e0;padding:12px 0;display:flex;align-items:center;gap:10px;justify-content:space-between}.item:first-of-type{border-top:0}
.itemName{font-size:17px;line-height:1.35;font-weight:700;letter-spacing:.1px;color:#1b2e28;text-transform:uppercase;overflow-wrap:anywhere}
.itemQtyInfo{font-size:13px;font-weight:650;color:#385e52;margin-top:5px}
.itemObs{font-size:14px;line-height:1.55;color:#74511c;margin-top:10px;overflow-wrap:anywhere}
.itemObsLabel{font-weight:800;color:#a26918}
.listTitle{background:#27564d;color:#fff;font-size:15px;line-height:1.4;letter-spacing:.45px;text-transform:uppercase;border-radius:8px;padding:12px 14px;margin:20px 0 4px;font-weight:800}
.item button{flex-shrink:0}
.notice{padding:12px;border-radius:9px;background:#e7f0eb;margin-bottom:12px}.error{background:#fce9e7;color:#7b2820}.success{background:#e2f5e9;color:#195632}
.hidden{display:none!important}.row{display:flex;align-items:center;gap:8px}.end{justify-content:flex-end}dialog{width:min(96vw,540px);max-height:90vh;overflow:auto;border:0;border-radius:12px;padding:18px;box-shadow:0 16px 65px #0005}dialog::backdrop{background:#0009}
.footerActions{position:sticky;bottom:0;background:#f4f7f5ee;padding:9px 0}.checkline{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.checkline input{width:18px;height:18px;margin:1px 0 0}
img.photo{display:block;max-width:100%;max-height:260px;border-radius:8px;margin-top:7px}
.c36-group{margin-top:14px;border:1px solid #dce6e0;border-radius:10px;overflow:hidden}
.c36-group>summary{background:#e7f0eb;color:#225448;padding:12px 13px;cursor:pointer;font-size:14px;font-weight:800;text-transform:uppercase}
.c36-group .item{padding:12px;margin:0 12px}
.c36-group .itemName{font-size:16px}
.c36-group .muted{font-size:12px}
.c36-group .item>div:last-child{display:flex;flex-direction:column;gap:4px}
.c36-group .item>div:last-child button{margin:0!important}

@media(max-width:530px){.grid2{grid-template-columns:1fr}header{padding:14px}.item{align-items:center}button.smallBtn{white-space:nowrap}.card{padding:13px}}

/* P038 — início real, estados de carregamento e relatório executivo */
.home-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}
.home-action{min-height:112px;text-align:left;background:#fff;border:1px solid #cbdcd1;color:#1c4338;padding:17px;border-radius:12px}
.home-action strong{display:block;font-size:17px;margin-bottom:6px}
.home-action small{font-size:13px;font-weight:500;color:#536c60}
.p038-loading{display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:12px;background:#e4f0e9;border:1px solid #b5d0c2;border-radius:9px;font-weight:650;color:#205447}
.p038-spin{border:3px solid #b5d0c2;border-top-color:#27564d;width:19px;height:19px;border-radius:50%;animation:p038spin .75s linear infinite;flex-shrink:0}
@keyframes p038spin{to{transform:rotate(360deg)}}
.report-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:13px 0}
.report-stat{border:1px solid #dce6df;border-radius:10px;padding:11px;text-align:center;background:#f7faf8}
.report-stat b{font-size:26px;display:block;color:#244f44}.report-stat span{font-size:12px;color:#52665c}
.report-table{border-collapse:collapse;width:100%;font-size:12px;table-layout:fixed;margin:12px 0}
.report-table th,.report-table td{border-bottom:1px solid #dce6df;padding:9px 6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
.report-table th{color:#274e42;background:#edf5f0}
.report-table small{display:block;font-size:11px;color:#566d62;margin-top:3px}
.report-chip{font-weight:750;font-size:11px;color:#8b2d2d}.report-chip.ok{color:#1f684e}.report-chip.none{color:#776c4f}
.report-note{border-left:4px solid #b9852f;background:#fffbf3;padding:10px 12px;margin:9px 0;border-radius:0 7px 7px 0;break-inside:avoid}
.report-note.official{border-color:#27564d;background:#f1f7f4}
.report-note strong{font-size:13px;display:block}.report-note p{margin:5px 0 0;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.report-section{margin-top:23px}.report-section h3{margin-bottom:5px;font-size:16px}
@media(max-width:490px){.home-actions{grid-template-columns:1fr}.report-table{font-size:11px}.report-table th,.report-table td{padding:7px 4px}.report-stat b{font-size:22px}}
/* P034 — novos caminhos independentes; CSS P033 preservado */
.mode-nav{display:flex;gap:6px;flex-wrap:wrap;margin-top:11px}
.mode-nav button{font-size:13px;min-height:38px;padding:8px 11px}
.mode-nav button.active{background:#27564d;color:#fff}
.vcheck{border-top:1px solid #dee8e2;padding:12px 0}
.vcheck:first-child{border-top:0}
.vlabel{display:block;color:#1b2e28;font-size:16px;font-weight:750;line-height:1.35;margin-bottom:8px}
.vcheck .vAdd{white-space:nowrap;flex-shrink:0}
.vhead{display:flex;gap:9px;justify-content:space-between;align-items:center}
.vOfficial{margin-top:9px;font-size:14px;line-height:1.55;color:#74511c}
.vOfficial strong{color:#a26918;font-weight:800}
.vDraft{margin-top:10px;padding:12px;border-left:3px solid #b9852f;background:#fffbf3;border-radius:6px}
.vDraft label{margin-top:5px}
.vDraft .bar{margin-top:12px}
.vDraftSummary{margin-top:9px;color:#27564d;font-size:13px;font-weight:700}
.vdetail{background:#fff9eb;border-left:3px solid #b9852f;padding:12px;margin-top:8px;border-radius:5px}
.vpending{background:#fffbf3;border-left:4px solid #b9852f;border-radius:6px;padding:14px;margin:12px 0}
.vpending strong{display:block;margin:0 0 9px;color:#1c3028}
.vpending p{margin:8px 0;color:#76531d;line-height:1.5}
.report-row{border-bottom:1px solid #dae4de;padding:11px 0;break-inside:avoid}
.report-row strong{display:block}
.report-status{font-weight:800;margin-top:4px;font-size:14px}
.report-status.good{color:#21634e}.report-status.bad{color:#a53232}.report-status.unknown{color:#7a6e53}
.report-meta{font-size:13px;color:#445a50;margin-top:4px}
.report-option{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:600;margin:0}
.report-option input{width:18px;height:18px}
@media print{
  :root,html,body,main,#relatorio,#relatorio .card{background:#fff!important}
  body{color:#121c19;font-size:11pt}
  body>header{display:none!important}
  main{max-width:100%;padding:0;margin:0}
  main>div,main>section:not(#relatorio){display:none!important}
  #relatorio{display:block!important}
  #relatorio .hide-print{display:none!important}
  #relatorio .card{border:none;box-shadow:none;padding:0}
  #reportConteudo .report-row{break-inside:avoid}
  .report-status{color:#111!important}
  @page{size:A4;margin:15mm}
}


/* P047 — agrupamento do Relatório do CBU; somente apresentação, sem alterações no servidor. */
.p047-secao{margin-top:22px}
.p047-secao>h3{font-size:16px;color:#245347;margin:0 0 10px}
.p047-unidade{border:1px solid #d5e3da;background:#fff;border-radius:10px;margin:11px 0 15px;overflow:hidden;break-inside:avoid-page}
.p047-unidade>h4{font-size:15px;line-height:1.4;margin:0;padding:11px 13px;background:#e7f0eb;color:#214c40;font-weight:800;overflow-wrap:anywhere}
.p047-modalidade{padding:10px 13px 11px}
.p047-modalidade+.p047-modalidade{border-top:1px solid #dce7e0}
.p047-tipo{font-size:13px;line-height:1.5;font-weight:800;color:#244d43;letter-spacing:.15px;margin-bottom:7px}
.p047-data{font-size:12px;font-weight:750;color:#65756b;margin:10px 0 5px}
.p047-registro{padding:9px 0;border-top:1px solid #e8eee9;break-inside:avoid}
.p047-registro:first-of-type{border-top:0}
.p047-registro strong{font-size:13px;line-height:1.4;display:block;overflow-wrap:anywhere}
.p047-registro p{font-size:13px;line-height:1.5;margin:3px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.p047-registro .report-meta{font-size:12px;margin-top:4px}
.p047-situacao{font-size:13px;line-height:1.5}
.p047-situacao.good{color:#21634e;font-weight:750}
.p047-situacao.bad{color:#943434;font-weight:750}
.p047-situacao.unknown{color:#786b51;font-weight:750}
.p047-copia-aviso{font-size:13px;color:#27564d;font-weight:600;margin-top:7px}
.p047-copia-manual{border:1px solid #b8cec3;border-radius:9px;padding:12px;margin-top:12px;background:#f7faf8}
.p047-copia-manual textarea{min-height:180px;background:#fff}
@media print{.p047-unidade{border-color:#aaa;box-shadow:none}.p047-unidade>h4{background:#f1f1f1!important;color:#111!important}.p047-registro{break-inside:avoid}.p047-copia-manual{display:none!important}}

/* P040: relatório histórico só pode ser exportado após autenticação administrativa */
.p040-rec{border-bottom:1px solid #d8e5dc;padding:9px 2px;break-inside:avoid}
.p040-rec strong{font-size:13px;color:#254f43}
.p040-rec small{display:block;color:#66776d;margin-top:4px}
.p040-tab{width:100%;border-collapse:collapse;font-size:12px}
.p040-tab td,.p040-tab th{border-bottom:1px solid #dce6df;padding:7px 5px;text-align:left}
.p040-tab th{background:#e9f2ed}
@media print{
 body.p040-print main>div,body.p040-print main>section{display:none!important}
 body.p040-print main>section#relatorio{display:none!important}
 body.p040-print main>section#admin{display:block!important}
 body.p040-print #admin>.card{border:none!important;padding:0!important;box-shadow:none!important}
 body.p040-print #admin>.card>*{display:none!important}
 body.p040-print #admin #painel{display:block!important}
 body.p040-print #admin #painel>*{display:none!important}
 body.p040-print #admin #p040RelatorioAdmin{display:block!important;border:0!important}
 body.p040-print #p040RelatorioAdmin>summary{display:none!important}
 body.p040-print #p040RelatorioAdmin>.grid2,body.p040-print #p040RelatorioAdmin>.bar,body.p040-print #p040RelatorioAdmin>p{display:none!important}
 body.p040-print #p040Saida{display:block!important}
}

/* P042 - detalhes de kits e distribuição, com espaço entre componentes */
.p042-details{border-left:3px solid #93b2a5;margin-top:12px;padding:6px 0 6px 12px;color:#284e42}
.p042-details summary{font-size:14px;font-weight:700;cursor:pointer;line-height:1.5}
.p042-details ul{margin:10px 0 2px;padding-left:20px;display:grid;row-gap:9px}
.p042-details li{font-size:14px;line-height:1.5;overflow-wrap:anywhere;color:#263a32}
.p042-caution{font-size:13px;font-weight:700;color:#9b611a;margin-top:8px}

/* P043-R1 — checklist com hierarquia visual e regra única de aplicabilidade */
.vEssentialHelp{font-size:14px;line-height:1.45;color:#38594e;margin:11px 2px 16px}
.p038ViaturaDados .listTitle{margin-top:2px;margin-bottom:7px}

/* P044 — hierarquia administrativa, sem mudanças no armazenamento ou nas APIs. */
#admin .p044-admin-head{background:#27564d;color:#fff;border-radius:10px;padding:17px 18px;margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
#admin .p044-title{font-size:21px;font-weight:800;color:#fff;margin:0 0 4px}
#admin .p044-admin-head p{font-size:13px;color:#e1eee8;margin:0}
#admin .p044-admin-back{background:#e7f0eb;color:#21483d;border:1px solid #bed4c8;min-height:40px}
#admin .p044-admin-back:hover{background:#fff}
#admin .p044-status{margin:0 0 20px;border:1px solid #cfe3d9;background:#e7f0eb;color:#24483c;font-size:14px;line-height:1.45}
#admin .p044-group-label{font-size:12px;line-height:1.3;letter-spacing:.09em;text-transform:uppercase;color:#536b60;font-weight:800;margin:23px 2px 10px}
#admin .p044-admin-card{border:1px solid #d1e0d7;background:#fff;border-radius:11px;box-shadow:0 2px 8px #152b1b09;margin:0 0 13px;padding:16px}
#admin .p044-analysis{border-left:4px solid #b9852f}
#admin .p044-analysis.p044-vehicle{border-left-color:#537e71}
#admin .p044-card-title{font-size:16px;line-height:1.4;margin:0 0 5px;color:#1e4238}
#admin .p044-card-subtitle{color:#607569;font-size:13px;line-height:1.5;margin:0 0 12px}
#admin .p044-admin-details{padding:0!important;overflow:hidden}
#admin .p044-details-summary{font-size:16px;font-weight:800;line-height:1.45;color:#27564d;cursor:pointer;padding:16px 18px;background:#edf5f0;list-style-position:inside}
#admin .p044-admin-details[open]>.p044-details-summary{border-bottom:1px solid #d1e0d7;margin-bottom:14px}
#admin .p044-admin-details > :not(summary){margin-left:16px;margin-right:16px}
#admin .p044-admin-details > :last-child:not(summary){margin-bottom:16px}
#admin .p044-admin-details > .grid2{margin-top:12px}
#admin .p044-admin-details .p044-admin-card{box-shadow:none}
#admin .p044-danger{border-color:#ead9cb}
#admin .p044-danger > .p044-details-summary{background:#fbf3ed;color:#864326}
#admin .p044-danger[open]>.p044-details-summary{border-bottom-color:#ead9cb}
#admin .p044-admin-details summary:focus-visible,#admin .p044-admin-back:focus-visible{outline:3px solid #b9852f;outline-offset:2px}
@media(max-width:530px){#admin .p044-admin-head{padding:14px}#admin .p044-title{font-size:19px}#admin .p044-admin-back{width:100%}#admin .p044-admin-card{padding:13px}#admin .p044-admin-details{padding:0!important}#admin .p044-details-summary{padding:14px}}
@media print{
  body.p040-print #admin #p040RelatorioAdmin{display:block!important}
  body.p040-print #admin .p044-admin-details:not(#p040RelatorioAdmin){display:none!important}
  body.p040-print #admin .p044-admin-head{display:none!important}
  body.p040-print #admin #p040RelatorioAdmin>.p044-details-summary{display:none!important}
  body.p040-print #admin #p040RelatorioAdmin{box-shadow:none!important;background:#fff!important}
}
/* P048 — quantidades, conjunto padronizado, marcação visual, acompanhamento e relatório. */
.p048Titulo{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:16px;line-height:1.35}
.p048Qtd{font-size:19px;line-height:1.1;font-weight:850;white-space:nowrap;color:#142d25}
.p048Nome{font-weight:400;text-transform:uppercase;overflow-wrap:anywhere}
/* P049: verde e vermelho mais visíveis; somente o nome marcado recebe negrito. */
.p048Nome.ok,.vlabel.p048Ok{color:#00834a!important;font-weight:800!important}.p048Nome.alerta,.vlabel.p048Alerta{color:#c91e35!important;font-weight:800!important}
.p048Acoes{display:flex;align-items:center;gap:5px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end}
.p048Marcas{display:flex;flex-direction:column;align-items:center;gap:2px}
.p048Opcional{font-size:9px;font-weight:500;color:#72857c;line-height:1.1}
.p048Par{display:flex;align-items:center;gap:4px}
.p048Marca{font-size:14px;font-weight:800;width:31px;height:31px;min-width:31px;min-height:31px;padding:0;border:1px solid #c6d4ca;background:#fff;border-radius:7px;line-height:1}
.p048Marca.good{color:#00834a}.p048Marca.bad{color:#c91e35}
.p048Marca.good.on{background:#dff5e8;border-color:#00834a}.p048Marca.bad.on{background:#fde2e7;border-color:#c91e35}
.p048ItemMain{min-width:0;flex:1}
.p048ItemRow{align-items:flex-start}
.p048Kit{border-left:3px solid #84a99a;margin:9px 0 7px 3px;padding:4px 0 4px 10px;color:#284e42}
.p048Kit>summary{font-size:13px;font-weight:700;cursor:pointer;line-height:1.45}
.p048Kit>.p048Componentes{margin-top:9px;padding-left:4px}
.p048Kit .item{margin:0;padding:10px 2px;gap:6px}
.p048Geral{border:1px solid #d3e1d8;padding:14px;margin:12px 0;border-radius:9px;background:#fafdfa}
.p048Geral .p048Anterior{border-left:3px solid #b9852f;padding:10px;margin:10px 0;background:#fffbf3}
.p048Geral textarea{min-height:80px}
.p048Geral .smallBtn{margin-top:7px}
.p048Off{border-left:3px solid #285f4d;padding:10px;background:#f1f7f4;margin:8px 0;white-space:pre-wrap}
.p048KitAdmin{border:1px solid #dce6e0;padding:12px;border-radius:8px;margin:10px 0}
.p048KitAdmin label{font-size:12px;font-weight:500;display:flex;gap:7px;align-items:center}
.p048KitAdmin input[type=checkbox]{width:17px;height:17px}
.p048RelGrupo{padding:8px 0 10px;border-bottom:1px solid #d8e5dc}
.p048RelGrupo h4{margin:8px 0 5px;font-size:15px;color:#26483e}
.p048RelGrupo h5{margin:9px 0 5px;font-size:13px;color:#52665c}
.p048RelGrupo h6{margin:8px 0 3px;font-size:12px;color:#776b55}
.p048RelLinha{padding:7px 0 7px 10px;margin:6px 0;border-left:3px solid #b9852f;break-inside:avoid}
.p048RelLinha.official{border-color:#27564d}
.p048RelLinha strong{font-size:13px}.p048RelLinha p{font-size:12px;margin:5px 0;white-space:pre-wrap}
@media(max-width:460px){.p048Marca{width:29px;height:29px;min-width:29px;min-height:29px;font-size:13px}.p048Acoes{gap:4px}.p048Qtd{font-size:17px}.p048Titulo{font-size:14px}.p048ItemRow{flex-wrap:wrap}}
/* P052 — destaque discreto, acautelamento não é recebimento */
.p052NomeAcaute{color:#956600!important;font-weight:800!important}
.p052AcauteObs{font-size:13px;margin:6px 0 8px;color:#79550d;line-height:1.5}
.p052PendInline{font-size:13px;line-height:1.45;color:#8a4d26;margin:5px 0}
.p052AcauteCheck{font-size:12px;color:#6b6b51;margin:9px 0;display:flex;align-items:center;gap:7px}
.p052Lacre{font-size:13px;line-height:1.45;color:#495c4c;margin:7px 0}

/* P052-R1: evidências atuais sob detalhes; nenhuma imagem carregada até interação. */
.p052FotosPend{margin:8px 0 10px;border:1px solid #d6e4db;border-radius:8px;background:#f7faf8;max-width:100%;overflow:hidden}
.p052FotosPend>summary{cursor:pointer;padding:8px 11px;font-size:13px;font-weight:750;color:#27564d;list-style-position:inside}
.p052FotosCorpo{padding:5px 10px 12px;display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px}
.p052FotosCorpo .p052FotoWrap{width:100%;max-width:330px}
.p052FotosCorpo img.photo{max-width:100%;max-height:320px;object-fit:contain}
.p052FotoErro{color:#8b2d2d;font-size:12px;margin-top:5px}
.p052Enviando{opacity:1!important;background:#396a5e!important;color:#fff!important;cursor:wait!important}
/* P053-R2: janela enxuta de lacre e destaque de pendência encontrada pelo mapa. */
#p053LacreDialog{width:min(450px,calc(100vw - 30px));max-width:450px;border:1px solid #c7d9ce;border-radius:12px;padding:21px;background:white;color:#213b31;box-shadow:0 15px 60px #0003}
#p053LacreDialog::backdrop{background:#102c27a6}
#p053LacreDialog h2{margin:0 0 10px;font-size:19px}
#p053LacreDialog input{width:100%;max-width:100%;box-sizing:border-box}
#p053LacreDialog .bar{justify-content:flex-start;gap:8px;flex-wrap:wrap;margin-top:16px}
.p053PendLocalizada{outline:3px solid #d4a53c;outline-offset:3px;background:#fffaf0;scroll-margin-top:90px}
@media print{#p053LacreDialog{display:none!important}}

/* P054: segundo nível recolhível, separado para cada unidade. */
#admin .p054Unidade{border:1px solid #dbe6de;border-radius:9px;margin:8px 0;background:#fff;overflow:hidden}
#admin .p054Unidade>summary{cursor:pointer;padding:12px 13px;font-weight:760;color:#234d40;background:#f3f8f5;list-style-position:inside;overflow-wrap:anywhere}
#admin .p054Unidade[open]>summary{border-bottom:1px solid #dbe6de}
#admin .p054UnidadeConteudo{padding:8px 11px 12px}
#admin .p054UnidadeConteudo>.card{margin:8px 0}
#admin .p054UnidadeConteudo>.p048Geral{margin:8px 0}
@media(max-width:530px){#admin .p054Unidade>summary{padding:11px 8px}#admin .p054UnidadeConteudo{padding:7px}}
/* P055 - movimentações operacionais distintas das alterações laranja. */
.p055Painel{border:2px solid #af3030;border-radius:11px;background:#fff6f5;padding:12px;margin:12px 0}
.p055Painel h3{color:#852525;margin:2px 0 10px}.p055Registro{padding:10px 0;border-top:1px solid #e6c1be}
.p055Registro:first-of-type{border:0}.p055Registro strong{color:#8e2525}
.p055Meta{font-size:12px;line-height:1.6;color:#704544;overflow-wrap:anywhere}
.p055AvisoInativo{border-left:4px solid #a9482b;background:#fff2e5;padding:9px;color:#763b23;font-weight:700}
.p055Estado{font-size:12px;font-weight:750}.p055Estado.off{color:#a82b2b}.p055Estado.on{color:#167044}
.p055Selecao{display:flex;align-items:center;gap:10px;border-bottom:1px solid #e4eae6;padding:10px 0}
.p055Selecao input{width:18px;height:18px;flex-shrink:0}.p055Selecao span{flex:1;font-size:14px}
.p055SemMaterial{color:#176f46;font-weight:800}
/* P056: status legível no nome e devolução de deslocamentos ativos. */
.p056NomeUn.on{color:#167044!important}.p056NomeUn.off{color:#a82b2b!important}
.p056GrupoDevolucao{border:1px solid #e3aaaa;border-radius:8px;padding:12px;margin:12px 0;background:#fffafa}
.p056GrupoDevolucao h4{margin:0 0 8px;color:#842828}
.p056DevolucaoAcoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.p056DevolucaoItem{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:6px 0;border-bottom:1px solid #eed9d9}
.p056DevolucaoItem input{flex-shrink:0;width:18px;height:18px;margin-top:3px}
.p056DevolucaoItem span{font-size:14px;overflow-wrap:anywhere;flex:1}
.p056OrdemItem{display:flex;align-items:center;gap:10px;border-bottom:1px solid #e2eae5;padding:8px 0}
.p056OrdemItem span{flex:1;min-width:0;overflow-wrap:anywhere}
.p056OrdemAcoes{display:flex;gap:5px}.p056OrdemAcoes button{min-width:38px}

@media print{#servico{display:none!important}}

/* P058 — apresentação de materiais e pausa dos atalhos operacionais.
   Para reexibir Movimentações e situação, remova a regra seguinte. */
#btnServico,#hServico{display:none!important}
#itens .p048Titulo{display:block;overflow-wrap:break-word}
#itens .p048Titulo .p048Qtd{margin-right:6px}
#itens .p048Nome,#itens .p048Kit li,#itens .p048Kit summary{word-break:normal;overflow-wrap:break-word;hyphens:none}
#itens .p048Kit,#itens .p048Componentes{min-width:0;max-width:100%}
#itens .p058Legado{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:8px;list-style:none}
#itens .p058LegadoTexto{min-width:0;line-height:1.5}
#itens .p058LegadoAviso{margin:8px 0;font-size:12px;line-height:1.4}
@media screen and (max-width:700px){
  #itens .p048ItemRow{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:0}
  #itens .p048ItemMain{flex:none;width:100%;min-width:0}
  #itens .p048Acoes{flex:none;width:100%;min-width:0;justify-content:flex-start;flex-wrap:wrap;gap:6px}
  #itens .p048Acoes button{max-width:100%;white-space:normal}
  #itens .p048Kit{margin-left:0;padding-left:8px}
  #itens .p048Componentes{padding-left:0}
  #itens .p048Kit ul{padding-left:4px}
  #itens .p058Legado{grid-template-columns:minmax(0,1fr);gap:4px}
  #itens .p058Legado .p048Marcas{justify-self:start}
  #itens .p048Kit .item{padding:10px 0}
}
/* P060 — página inicial compacta e atalhos de consulta. */
.p060Versao{border-top:4px solid #27564d;padding:18px 16px}
.p060Versao .pill{font-weight:800;letter-spacing:.05em}
.p060Versao h1{margin:12px 0 7px}
.p060Versao p{line-height:1.5}
.p060Novidades{margin:14px 0 4px;padding-left:20px;line-height:1.5;color:#304d41}
.p060Novidades li{margin:7px 0}
.p060Atalho{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid #dce6e0;min-width:0}
.p060Atalho:last-child{border-bottom:0}
.p060AtalhoInfo{flex:1;min-width:0;overflow-wrap:break-word}
.p060AtalhoInfo strong{display:block;font-size:15px;color:#234b3e;line-height:1.4}
.p060AtalhoInfo .muted{margin-top:3px;line-height:1.4}
.p060Abrir{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;text-decoration:none;background:#e5efe9;color:#194b3f;font-size:13px;font-weight:700;min-height:40px;padding:9px 13px;border-radius:8px}
.p060Abrir:focus-visible{outline:3px solid #b9852f;outline-offset:2px}
.p060GuiaRolagem{overflow:auto;max-width:100%;border:1px solid #cbdcd1;border-radius:8px;background:white;margin:12px 0}
.p060GuiaRolagem img{width:100%;height:auto;display:block;max-width:none}
.p060GuiaRolagem.p060Ampliada img{width:1447px;max-width:none}
#p060Atalhos{margin:8px 0 17px}
#p053Visualizador:not(:empty){margin-top:17px;border-top:1px solid #dce6e0;padding-top:14px}
@media(max-width:380px){.p060Atalho{align-items:flex-start;gap:8px}.p060Abrir{padding:9px 10px}.p060Versao{padding:15px 12px}}
</style></head><body>
<header><strong>Mapa Carga | 2ª Cia — Araguari</strong><span>PRODUÇÃO — USO OPERACIONAL</span></header>
<main>
  <div class="card"><div class="bar"><div><strong>Conferência por exceção</strong><div class="muted">Registre somente divergências encontradas.</div></div><button type="button" class="light smallBtn" id="btnAdmin">Administração</button></div>
  <div class="mode-nav"><button type="button" class="light" id="btnInicio">Início</button><button type="button" class="light" id="btnMateriais">Receber materiais</button><button type="button" class="light" id="btnViatura">Receber viatura</button><button type="button" class="light" id="btnServico">Movimentações e situação</button><button type="button" class="light" id="btnRelatorio">Relatório do dia</button><button type="button" class="light" id="btnLinks">Links úteis</button></div></div>
  <div id="msgs" aria-live="polite"></div>
  <div id="p038Carregando" class="p038-loading hidden" role="status" aria-live="polite"><span class="p038-spin" aria-hidden="true"></span><span id="p038CarregandoTexto">Carregando dados...</span></div>
  <section id="inicioP038"><div class="card p060Versao"><div class="bar"><span class="pill">VERSÃO P060</span><span class="muted">Atualização operacional</span></div>
    <h1>Mapa Carga — 2ª Cia BM</h1><p class="muted">Selecione uma opção no menu superior. Nenhuma viatura é carregada automaticamente.</p>
    <h2 style="margin-top:18px">O que mudou</h2><ul class="p060Novidades">
      <li><strong>Desempenho:</strong> consultas de materiais, viaturas e CBU com menos leituras repetidas.</li>
      <li><strong>Conferência:</strong> regularização dos componentes dos conjuntos para registro individual de alterações.</li>
      <li><strong>Uso no celular:</strong> nomes com mais espaço e comandos organizados.</li>
      <li><strong>Links úteis:</strong> novos atalhos de serviço e quadro de avaliação de árvore de risco da ITO 06.</li>
    </ul><p class="muted" style="margin:14px 0 0">Mapas, pendências, fotos e históricos preservados. A função de movimentações temporárias permanece oculta no menu operacional.</p>
    <div class="home-actions hidden" aria-hidden="true"><button type="button" id="hMateriais" class="home-action"><strong>Receber materiais</strong><small>Selecione a unidade e confira os materiais.</small></button>
    <button type="button" id="hViatura" class="home-action"><strong>Receber viatura</strong><small>Selecione a viatura e registre somente alterações.</small></button>
    <button type="button" id="hServico" class="home-action"><strong>Movimentações e situação</strong><small>Movimentar materiais temporariamente e informar viatura indisponível.</small></button>
    <button type="button" id="hRelatorio" class="home-action"><strong>Relatório do CBU</strong><small>Recebimentos, alterações oficiais e novas pendências.</small></button>
    <button type="button" id="hLinks" class="home-action"><strong>Links úteis</strong><small>Documentos de consulta publicados.</small></button>
    <button type="button" id="hAdmin" class="home-action"><strong>Administração</strong><small>Análise de ocorrências e gestão do cadastro.</small></button></div></div></section>
  <section id="receber" class="hidden">
    <div class="card"><h2>Recebimento</h2>
      <label for="unit">Viatura ou setor</label><select id="unit"><option value="">Selecione a unidade...</option></select>
      <div id="last" class="notice small hidden"></div>
      <div id="p055MovMateriais"></div>
      <div id="p038MaterialIdent" class="hidden"><div class="grid2"><div><label for="mil">Militar recebedor *</label><select id="mil"></select></div><div><label for="ala">Ala recebedora *</label><select id="ala"></select></div></div>
      <div class="muted" style="margin-top:10px">O horário do recebimento é registrado pelo servidor quando você envia.</div></div>
    </div>
    <div id="pendentes" class="card p038MaterialDados hidden"></div>
    <div class="card p038MaterialDados hidden"><div class="bar"><h2>Materiais previstos no mapa</h2><span id="total" class="pill"></span></div>
      <div class="muted">Faça a conferência física. Só registre o que estiver diferente.</div>
      <label for="busca">Localizar material</label><input id="busca" placeholder="Pesquisar nome ou compartimento..."/>
      <div id="itens"></div>
    </div>
    <div class="card p038MaterialDados hidden" id="novas"><h2>Alterações registradas neste recebimento</h2><div id="drafts" class="muted">Nenhuma nova alteração.</div></div>
    <div class="card p038MaterialDados hidden"><h2>Alterações gerais não constantes do mapa</h2><div id="p048GeraisM"></div></div>
    <div class="card p038MaterialDados hidden"><label class="checkline"><input type="checkbox" id="term"/><span>Declaro que realizei a conferência física dos materiais e registrei as divergências encontradas.</span></label>
      <div class="footerActions"><button type="button" id="enviar" style="width:100%">Enviar recebimento</button></div>
    </div>
  </section>
  <section id="viatura" class="hidden">
    <div class="card"><h2>Recebimento da viatura</h2>
      <label for="vUnit">Viatura operacional</label><select id="vUnit"><option value="">Selecione a viatura...</option></select>
      <div id="vLast" class="notice small hidden" style="margin-top:12px"></div>
      <div id="p038ViaturaIdent" class="hidden"><div class="grid2"><div><label for="vMil">Militar recebedor *</label><select id="vMil"></select></div><div><label for="vAla">Ala recebedora *</label><select id="vAla"></select></div></div>
      </div>
    </div>
    <div class="card p038ViaturaDados hidden" id="vPendCard"><h2>Pendências anteriores da viatura</h2><div id="vPend"></div></div>
    <div class="card p038ViaturaDados hidden"><div class="listTitle">Conferência essencial</div><p class="vEssentialHelp">Desconsidere os itens que não se aplicam à viatura e registre somente as alterações encontradas.</p><div id="vItens"></div></div>
    <div class="card p038ViaturaDados hidden"><h2>Alterações gerais não constantes do mapa</h2><div id="p048GeraisV"></div></div>
    <div class="card p038ViaturaDados hidden"><label class="checkline"><input type="checkbox" id="vTerm"/><span>Declaro que realizei o recebimento da viatura e registrei as alterações identificadas na conferência.</span></label>
      <button type="button" id="vEnviar" style="width:100%">Enviar recebimento da viatura</button></div>
  </section>
  <section id="servico" class="hidden">
  <div class="card"><h2>Movimentações e situação operacional</h2>
    <p class="muted">Não modifica os mapas oficiais nem gera alterações de materiais. Registra quem movimentou os equipamentos. A identidade é informada pelo próprio militar, sem senha administrativa.</p>
    <div class="grid2"><div><label for="p055Militar">Militar responsável *</label><select id="p055Militar"></select></div>
      <div><label for="p055Ala">Ala *</label><select id="p055Ala"></select></div></div>
  </div>
  <div class="card"><h2>Situação das unidades</h2><div id="p055Situacoes"></div></div>
  <div class="card"><h2>Movimentar materiais temporariamente</h2>
    <p class="muted">Selecione a origem, o destino e os equipamentos. O compartimento permanece o do mapa de origem. Para devolver, selecione a unidade onde o material está e escolha o destino de retorno.</p>
    <div class="grid2"><div><label for="p055Origem">De onde sairão</label><select id="p055Origem"></select></div>
      <div><label for="p055Destino">Para onde irão</label><select id="p055Destino"></select></div></div>
    <div id="p055ItensDisponiveis"></div>
    <label for="p055Motivo">Motivo da movimentação *</label><textarea id="p055Motivo" maxlength="300" placeholder="Ex.: material emprestado à viatura de apoio"></textarea>
    <button type="button" id="p055Enviar">Registrar movimentação</button>
  </div><div class="card"><h2>Localização temporária atual</h2><div id="p055ResumoGeral"></div></div>
  </section>
  <section id="relatorio" class="hidden"><div class="card">
    <div class="bar"><h2>Relatório diário de recebimentos</h2><span class="pill" id="rDia"></span></div>
    <p class="muted hide-print">Disponível para qualquer pessoa com o QR Code. Inclui nomes de recebedores e ocorrências, mas não expõe fotos.</p>
    <div class="bar hide-print" id="rFiltros" style="align-items:flex-start;margin:15px 0">
      <label class="report-option"><input type="checkbox" id="rOper" checked/>Viaturas operacionais</label>
      <label class="report-option"><input type="checkbox" id="rAdm" checked/>Viaturas administrativas</label>
      <label class="report-option"><input type="checkbox" id="rSao" checked/>SAO / unidades não veiculares</label>
    </div>
    <div class="hide-print" style="margin-bottom:13px"><label for="rVisao">Tipo de relatório</label><select id="rVisao"><option value="RESUMO">Resumo do CBU — situação atual</option><option value="DETALHADO">Extrato completo — ocorrências e recebimentos do dia</option></select></div>
    <div class="bar hide-print" style="margin-bottom:16px"><button type="button" id="rAtualizar" class="light">Atualizar relatório</button><button type="button" id="rCopiar" class="light" disabled>Copiar relatório</button><button type="button" id="rExportar">Exportar PDF</button></div>
    <div id="p047AvisoCopia" class="p047-copia-aviso hide-print" role="status" aria-live="polite"></div>
    <div id="p047CopiaManual" class="p047-copia-manual hide-print hidden"><label for="p047TextoManual">Selecione o texto e use Copiar no celular</label><textarea id="p047TextoManual" readonly></textarea><button type="button" id="p047SelecionarManual" class="light" style="margin-top:7px">Selecionar texto</button></div>
    <div id="reportConteudo"></div>
    <p class="small muted hide-print">O relatório considera a data civil de hoje no horário de Brasília. A exportação abre a opção de imprimir ou salvar em PDF do dispositivo.</p>
  </div></section>
<section class="hidden" id="links"><div class="card"><h2>Links úteis</h2>
<p class="muted">Atalhos de serviço e documentos de consulta. Os sistemas externos mantêm suas próprias permissões de acesso.</p>
<label for="p053BuscaLink">Buscar por título, descrição ou categoria</label><input id="p053BuscaLink" placeholder="Buscar link ou documento..."/>
<h3 style="margin-top:17px">Atalhos de serviço</h3><div id="p060Atalhos"></div>
<h3>Documentos publicados pela Administração</h3><div id="p053ListaLinks"></div><div id="p053Visualizador"></div></div></section>
<section class="hidden" id="admin"><div class="card"><div class="p044-admin-head"><div class="p044-head-text"><h2 class="p044-title" id="p044Titulo">Painel administrativo</h2><p>Ocorrências, cadastros e consultas</p></div><button class="p044-admin-back smallBtn" id="back" type="button">Voltar ao início</button></div>
<div id="login"><p class="muted">Acesso restrito ao gestor. Um código será enviado ao e-mail da conta proprietária.</p>
<button id="pedir" type="button">Enviar código de acesso</button><label for="codigo">Código de seis dígitos</label><input id="codigo" inputmode="numeric" maxlength="6" placeholder="000000"/>
<button id="entrar" type="button">Entrar no painel</button></div>
<div class="hidden" id="painel"><div class="notice p044-status" id="adminInfo"></div><button id="p054RecarregarPainel" type="button" class="light smallBtn hidden">Atualizar pendências do painel</button><h3 class="p044-group-label">Análise e acompanhamento</h3>
<details class="p044-admin-card p044-analysis p044-admin-details" id="p053r3MateriaisAdm">
<summary class="p044-details-summary" id="p053r3MateriaisResumo">Alterações de materiais aguardando análise</summary>
<p class="p044-card-subtitle">Registros novos que precisam de decisão administrativa.</p><div id="adminPend"></div>
</details>
<details class="p044-admin-card p044-analysis p044-admin-details" id="p053r3GeraisAdm">
<summary class="p044-details-summary" id="p053r3GeraisResumo">Ocorrências gerais — Administração</summary>
<div id="p048AdminGerais"></div>
</details>
<details class="p044-admin-card p044-analysis p044-admin-details p044-vehicle" id="p053r3ViaturasAdm">
<summary class="p044-details-summary" id="p053r3ViaturasResumo">Ocorrências de viaturas em aberto</summary>
<p class="p044-card-subtitle">Consulte avarias, fotografias e pendências; analisar não significa encerrar a ocorrência.</p><div id="adminViaturas"></div>
</details>
<h3 class="p044-group-label">Cadastros e gestão</h3><details class="p044-admin-card p044-admin-details" id="cadP036">
<summary class="p044-details-summary">Gerenciar mapas de materiais</summary>
<p class="muted">Cada alteração aqui gera uma nova versão oficial do mapa selecionado. O histórico anterior não é apagado.</p>
<div class="grid2"><div><label for="cUnidade">Mapa de materiais</label><select id="cUnidade"></select></div>
<div><label for="cBusca">Localizar material</label><input id="cBusca" placeholder="Pesquisar nome ou compartimento"/></div></div>
<div class="notice" id="cInfo" style="margin-top:12px">Selecione um mapa.</div>
<div class="bar" style="margin-bottom:12px"><button id="cNovo" type="button">Adicionar material</button><button class="light" id="cRecarregar" type="button">Atualizar lista</button></div>
<p class="muted">Materiais organizados por compartimento. Abra uma área para editar os itens.</p>
<div id="cLista"></div>
          <details id="p048AdminKit" style="margin-top:15px;padding:11px;background:#edf5f0;border-radius:9px">
            <summary style="cursor:pointer;font-weight:750">Gerenciar componentes dos conjuntos</summary>
            <p class="muted">Crie novos conjuntos em “Adicionar material”, marcando “Este item é um conjunto”. Depois, selecione o conjunto aqui e marque seus componentes.</p>
            <label for="p048KitEscolher">Conjunto</label><select id="p048KitEscolher"></select>
            <div id="p048KitLista" class="p048KitAdmin"></div>
            <button type="button" id="p048KitSalvar">Salvar composição do conjunto</button>
          </details>
<details style="margin-top:14px;padding:12px;background:#edf5f0;border-radius:8px">
<summary style="cursor:pointer;font-weight:700">Gerenciar compartimentos / áreas</summary>
<p class="muted">Adicione uma área antes de vincular materiais. Para remover uma área, primeiro transfira seus materiais, inclusive os desativados, para outra.</p>
<label for="cGrupoCriar">Novo compartimento</label><input id="cGrupoCriar" maxlength="110" placeholder="Ex.: BOX DIREITO TRASEIRO"/>
<button id="cCriarGrupo" style="margin-top:8px" type="button">Adicionar compartimento</button>
<hr style="border:0;border-top:1px solid #d0ded5;margin:17px 0"/>
<label for="cGrupoRemover">Remover compartimento vazio</label><select id="cGrupoRemover"></select>
<button class="danger" id="cRemoverGrupo" style="margin-top:8px" type="button">Remover compartimento</button>
<hr style="border:0;border-top:1px solid #d0ded5;margin:17px 0"/>
<strong>Renomear compartimento</strong>
<label for="cGrupoAtual">Compartimento atual</label><select id="cGrupoAtual"></select>
<label for="cGrupoNovo">Novo nome</label><input id="cGrupoNovo" maxlength="110" placeholder="Novo nome do compartimento"/>
<button id="cRenomear" style="margin-top:12px" type="button">Renomear compartimento</button>
</details>
</details><details class="p044-admin-card p044-admin-details" id="p037Unidades">
<summary class="p044-details-summary">Gerenciar viaturas e unidades</summary>
<p class="muted">Inclusão, edição e desativação sem apagar históricos. A unidade nova começa com mapa de materiais vazio e, quando for viatura, checklist de funcionamento.</p>
<div id="p037UnidadesLista"></div>
<details id="p056OrdenarUnidades" style="margin:12px 0"><summary>Organizar ordem das unidades nos recebimentos</summary>
  <p class="muted">Use as setas para mudar a ordem exibida em Receber materiais e Receber viatura. Os IDs e mapas não mudam.</p>
  <div id="p056OrdemLista"></div>
</details>
<label for="p037NomeUnidade">Nome da unidade / viatura</label><input id="p037NomeUnidade" maxlength="100" placeholder="Ex.: UR 1234"/>
<label for="p037Categoria">Classificação</label><select id="p037Categoria"><option value="OPERACIONAL">Viatura operacional</option><option value="ADMINISTRATIVA">Viatura administrativa</option><option value="NAO_VEICULAR">Unidade não veicular</option><option value="SAO">SAO (existente)</option></select>
<div class="row" style="margin-top:12px"><button id="p037SalvarUnidade" type="button">Adicionar unidade</button><button class="light" id="p037CancelarUnidade" type="button">Cancelar edição</button></div>
</details><details class="p044-admin-card p044-admin-details" id="p039Pessoas">
<summary class="p044-details-summary">Gerenciar militares e alas</summary>
<p class="muted">Inclua, corrija, desative ou reative nomes. Alterações não reescrevem os recebedores já registrados nos históricos.</p>
<div class="grid2"><div><label for="nomeMil">Novo militar</label><input id="nomeMil" maxlength="120" placeholder="Nome completo"/><label for="p040PosicaoNovo">Posição de antiguidade</label><input id="p040PosicaoNovo" min="1" placeholder="Em branco: última posição" step="1" type="number"/><small class="muted">Posição 1 é a mais antiga. Os demais são deslocados automaticamente.</small><button class="smallBtn" id="addMil" type="button">Adicionar militar</button></div>
<div><label for="nomeAla">Nova ala</label><input id="nomeAla" maxlength="120" placeholder="Ex.: 5ª Ala"/><button class="smallBtn" id="addAla" type="button">Adicionar ala</button></div></div>
<div class="bar" style="margin-top:18px"><strong>Militares cadastrados</strong><button class="light smallBtn" id="p039Atualizar" type="button">Atualizar listas</button></div>
<p class="muted">A lista segue a antiguidade. Para reposicionar alguém, use “Alterar posição” no cadastro. A posição não aparece para quem faz recebimentos.</p><label for="p039Busca">Pesquisar militar</label><input id="p039Busca" placeholder="Pesquisar por nome..."/>
<div id="p039ListaMilitares"></div>
<h3 style="margin-top:20px">Alas cadastradas</h3><div id="p039ListaAlas"></div>
</details><h3 class="p044-group-label">Consultas</h3><details class="p044-admin-card p044-admin-details" id="p040RelatorioAdmin">
<summary class="p044-details-summary">Relatório histórico por período</summary>
<p class="muted">Consulta administrativa por datas, com recebimentos, alterações, decisões e referências às fotografias. O relatório diário do CBU continua público e separado.</p>
<div class="grid2"><div><label for="p040Inicio">Data inicial</label><input id="p040Inicio" type="date"/></div>
<div><label for="p040Fim">Data final</label><input id="p040Fim" type="date"/></div></div>
<div class="grid2"><div><label for="p040Unidade">Unidade</label><select id="p040Unidade"><option value="">Todas as unidades</option></select></div>
<div><label for="p040Ala">Ala</label><select id="p040Ala"><option value="">Todas as alas</option></select></div></div>
<div class="bar" style="margin:14px 0"><button id="p040Consultar" type="button">Consultar período</button><button class="light" disabled="" id="p040Imprimir" type="button">Imprimir / Salvar PDF</button></div>
<div id="p040Saida"><p class="muted">Selecione um período de até 90 dias. Os registros históricos não serão alterados.</p></div>
</details><h3 class="p044-group-label">Documentos e movimentações</h3>
<details class="p044-admin-card p044-admin-details" id="p053LinksAdm"><summary class="p044-details-summary">Gerenciar Links úteis</summary>
<p class="muted">PDF de até 4 MB; documentos publicados ficam disponíveis para todos pelo QR. Não use arquivos restritos.</p>
<label for="p053Titulo">Título do documento *</label><input id="p053Titulo" maxlength="120"/>
<label for="p053Descricao">Descrição</label><textarea id="p053Descricao" maxlength="450"></textarea>
<label for="p053Categoria">Categoria</label><input id="p053Categoria" maxlength="80" placeholder="Ex.: Procedimentos"/>
<label for="p053Pdf">Documento PDF (obrigatório no primeiro cadastro)</label><input type="file" id="p053Pdf" accept="application/pdf,.pdf"/>
<div class="bar"><button type="button" id="p053SalvarLink">Salvar documento</button><button type="button" class="light" id="p053LimparLink">Limpar</button></div>
<div id="p053LinksAdmLista"></div></details>
<details class="p044-admin-card p044-admin-details" id="p053MoverAdm"><summary class="p044-details-summary">Transferir materiais entre unidades</summary>
<p class="muted">As versões históricas e os IDs permanecem preservados. Operação exige prévia e mapas sem conflitos.</p>
<div class="grid2"><div><label for="p053Origem">Origem</label><select id="p053Origem"></select></div>
<div><label for="p053Destino">Destino</label><select id="p053Destino"></select></div></div>
<p class="muted">Selecione cada material e indique individualmente o compartimento de destino. Se necessário, cadastre primeiro os compartimentos no mapa de destino.</p>
<div id="p056ContagemTransferencia" class="muted" aria-live="polite"></div><div id="p053ItensTransferir"></div>
<div class="bar"><button type="button" class="light" id="p053Prever">Conferir transferência</button><button type="button" disabled id="p053Transferir">Confirmar transferência</button></div>
<div class="notice" id="p053Previa"></div></details>
<h3 class="p044-group-label">Manutenção</h3><details class="p044-admin-card p044-admin-details p044-danger" id="p037Limpeza">
<summary class="p044-details-summary">Limpeza controlada de fotos antigas</summary>
<p class="muted">Fotos oficiais nunca entram na limpeza. Somente evidências de ocorrências encerradas há pelo menos 180 dias podem ser movidas para a lixeira, após prévia e confirmação. Fotos de ocorrências pendentes permanecem protegidas.</p>
<button class="light" id="p037PreverLimpeza" type="button">Analisar fotos elegíveis</button>
<div class="notice" id="p037LimpezaInfo" style="margin-top:10px"></div>
<button class="danger" disabled="" id="p037ExecutarLimpeza" type="button">Mover fotos elegíveis para a lixeira</button>
</details></div>
</div></section>
<dialog id="p053LacreDialog" aria-labelledby="p053LacreTitulo">
<h2 id="p053LacreTitulo">Lacre do conjunto</h2>
<p id="p053LacreMaterial" class="muted"></p>
<p id="p053LacreAtual" class="muted"></p>
<label for="p053LacreNumero">Número do lacre</label>
<input id="p053LacreNumero" maxlength="80" placeholder="Digite o número do lacre" autocomplete="off" />
<small class="muted">Use o militar selecionado no recebimento para registrar a operação.</small>
<div class="bar">
<button type="button" id="p053LacreSalvar">Salvar lacre</button>
<button type="button" id="p053LacreRemover" class="light">Remover lacre</button>
<button type="button" id="p053LacreCancelar" class="light">Cancelar</button>
</div>
</dialog>
<dialog id="editDialog"><h2 id="dlgTitle">Registrar alteração</h2><div id="dlgInfo" class="muted"></div>
  <label for="tipo">Tipo</label><select id="tipo"><option value="QUANTIDADE">Quantidade diferente / falta</option><option value="CONDICAO">Condição alterada / avaria</option></select>
  <div id="campoQtd"><label for="qtd">Quantidade encontrada</label><input id="qtd" type="number" min="0" step="1" placeholder="Número de unidades encontradas" /></div>
  <label for="obs">O que foi encontrado? *</label><textarea id="obs" maxlength="800" placeholder="Descreva a situação de forma objetiva"></textarea>
  <label for="origem">Possível período/ala de origem (sem atribuição de culpa)</label><select id="origem"><option value="NÃO IDENTIFICADA">Não foi possível identificar</option><option value="ALA ANTERIOR">Ala anterior à recebedora</option></select>
  <label class="p052AcauteCheck"><input type="checkbox" id="p052Acautelar"/> Acautelamento temporário (apenas indicação visual; não é recebimento)</label>
  <label for="fotos">Fotos da alteração (opcional, até 6)</label><input type="file" accept="image/*" id="fotos" multiple /><div class="muted" id="fotoCount">As fotos são compactadas antes do envio.</div>
  <div class="row end" style="margin-top:17px"><button type="button" class="light" id="cancelDlg">Cancelar</button><button type="button" id="saveDlg">Adicionar alteração</button></div>
</dialog>
<dialog id="cDialog">
  <h2 id="cDialogTitulo">Material</h2>
  <p class="muted" id="cOrigem"></p>
  <label for="cNome">Nome do material *</label><input id="cNome" maxlength="160" />
  <label for="cGrupo">Compartimento / área *</label><select id="cGrupo"></select>
  <label class="checkline"><input type="checkbox" id="cEhConjunto"/> Este item é um conjunto (bolsa, caixa ou kit) expansível</label>
  <div id="cConjuntoPaiLinha">
    <label for="cConjuntoPai">Faz parte do conjunto (opcional)</label><select id="cConjuntoPai"></select>
  </div>
  <p class="muted hidden" id="p049InstrucaoConjunto">Salve o conjunto primeiro. Depois, cadastre os componentes individualmente, com suas quantidades, ou use “Gerenciar componentes dos conjuntos” para vincular materiais já cadastrados.</p>
  <label class="checkline" id="cConsumoLinha"><input type="checkbox" id="cConsumo"/><span><strong>Material de consumo</strong> — sem controle de quantidade prevista</span></label>
  <div id="cQuantidadeLinha"><label for="cQuantidade">Quantidade prevista (vazio = não informada)</label><input id="cQuantidade" type="number" min="0" step="1" /></div>
  <div class="grid2"><div><label for="cMarca">Marca</label><input id="cMarca" maxlength="100" /></div><div><label for="cModelo">Modelo</label><input id="cModelo" maxlength="100" /></div></div>
  <div class="grid2"><div><label for="cTamanho">Tamanho / especificação</label><input id="cTamanho" maxlength="80" /></div><div><label for="cPatrimonio">Patrimônio</label><input id="cPatrimonio" maxlength="100" /></div></div>
  <div id="p037FotoArea" class="hidden" style="margin-top:14px;border-top:1px solid #d8e5dd;padding-top:12px">
    <h3>Foto oficial deste material</h3>
    <p class="muted">Fotos oficiais ficam em uma pasta separada das evidências. A troca cria uma nova versão do mapa; fotos anteriores permanecem guardadas.</p>
    <div id="p037FotoAtual"></div>
    <label for="p037NovoArquivo">Adicionar / trocar foto oficial</label><input type="file" id="p037NovoArquivo" accept="image/*" />
    <button type="button" id="p037EnviarFoto" class="smallBtn light">Salvar nova foto oficial</button>
    <div id="p037AnexosMaterial"></div>
  </div>
  <p class="muted">Ao salvar, o administrador confirma a revisão dos dados deste material. Se houver informação desconhecida, mantenha o campo vazio.</p>
  <div class="bar" style="margin-top:17px"><button type="button" class="light" id="cCancelar">Cancelar</button><button type="button" id="cSalvar">Salvar nova versão</button></div>
</dialog>
<script>
'use strict';
const App38={modo:'inicio',epoch:0,pendentes:0,materialSeq:0,viaturaSeq:0,relatorioSeq:0,adminSeq:0,opcoes:null};
const UI={base:null,mudancas:new Map(),confirmacoes:{},token:sessionStorage.getItem('mc_admin_token')||'',chave:sessionStorage.getItem('mc_envio_chave')||novaChave(),editing:null};
const UI048={marcasMateriais:new Map(),marcasViatura:new Map(),novasM:[],novasV:[]};
function p038MostrarCarga(label){
  if(App38.modo==='inicio')return;
  $('p038CarregandoTexto').textContent=label||'Carregando dados...';
  $('p038Carregando').classList.remove('hidden');
}
function p038FimCarga(epoch){
  if(epoch!==App38.epoch)return;
  App38.pendentes=Math.max(0,App38.pendentes-1);
  if(!App38.pendentes)$('p038Carregando').classList.add('hidden');
}
function p038DadosMateriais(visivel){
  $('p038MaterialIdent').classList.toggle('hidden',!visivel);
  $('last').classList.toggle('hidden',!visivel);
  document.querySelectorAll('.p038MaterialDados').forEach(x=>x.classList.toggle('hidden',!visivel));
  $('enviar').disabled=!visivel;
}
function p038DadosViatura(visivel){
  $('p038ViaturaIdent').classList.toggle('hidden',!visivel);
  $('vLast').classList.toggle('hidden',!visivel);
  document.querySelectorAll('.p038ViaturaDados').forEach(x=>x.classList.toggle('hidden',!visivel));
  $('vEnviar').disabled=!visivel;
}
async function p038Opcoes(force=false){
  if(App38.opcoes&&!force)return App38.opcoes;
  const d=await apiCall('publico.opcoes');
  App38.opcoes=d;
  const m=$('unit').value,v=$('vUnit').value;
  $('unit').replaceChildren(option('','Selecione a unidade...'),...d.unidades.filter(x=>x.materiais).map(x=>option(x.id,x.nome+(x.disponivel===false?' (temporariamente indisponível)':''))));
  $('vUnit').replaceChildren(option('','Selecione a viatura...'),...d.unidades.filter(x=>x.viatura&&x.disponivel!==false).map(x=>option(x.id,x.nome)));
  if(d.unidades.some(x=>x.id===m&&x.materiais))$('unit').value=m;
  if(d.unidades.some(x=>x.id===v&&x.viatura))$('vUnit').value=v;
  return d;
}
async function p038Navegar(modo){
  if(modo!==App38.modo&&(UI.mudancas.size||UI034.excecoes.size)){
    if(!confirm('Descartar alterações ainda não enviadas e sair desta tela?'))return;
    UI.mudancas.clear();UI.confirmacoes={};UI034.excecoes.clear();UI034.confirmacoes={};
  }
  App38.modo=modo;App38.epoch++;App38.pendentes=0;
  App38.materialSeq++;App38.viaturaSeq++;App38.relatorioSeq++;App38.adminSeq++;
  $('p038Carregando').classList.add('hidden');
  for(const [id,vis] of [['inicioP038','inicio'],['receber','materiais'],['viatura','viatura'],['servico','servico'],['relatorio','relatorio'],['links','links'],['admin','admin']])
    $(id).classList.toggle('hidden',vis!==modo);
  for(const [id,vis] of [['btnInicio','inicio'],['btnMateriais','materiais'],['btnViatura','viatura'],['btnServico','servico'],['btnRelatorio','relatorio'],['btnLinks','links']]){
    $(id).classList.toggle('active',vis===modo);$(id).classList.toggle('light',vis!==modo);
  }
  $('msgs').replaceChildren();
  if(modo==='materiais'){
    $('p055MovMateriais').replaceChildren();
    UI.base=null;$('unit').value='';$('term').checked=false;UI.confirmacoes={};p038DadosMateriais(false);
    try{await p038Opcoes();}catch(e){if(App38.modo===modo)msg(e.message,'notice error');}
  }else if(modo==='viatura'){
    UI034.base=null;$('vUnit').value='';p038DadosViatura(false);
    try{await p038Opcoes();}catch(e){if(App38.modo===modo)msg(e.message,'notice error');}
  }else if(modo==='servico'){
    p055CarregarServico();
  }else if(modo==='relatorio'){
    v034CarregarRelatorio();
  }else if(modo==='links'){
    p053CarregarLinks();
  }else if(modo==='admin'&&UI.token){carregarPainel();}
}
function novaChave(){return 'RCV-'+Date.now()+'-'+Math.floor(Math.random()*9999999);}
const $=id=>document.getElementById(id);
function elt(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);if(cls)n.className=cls;return n;}
function apiCall(acao,dados={}){
  const epoch=App38.epoch;
  App38.pendentes++;
  p038MostrarCarga(acao.includes('enviar')||acao.includes('Salvar')?'Salvando dados...':acao.startsWith('admin.')?'Processando Administração...':acao==='v034.relatorio'?'Preparando relatório...':'Carregando dados...');
  return new Promise((resolve,reject)=>{
    google.script.run.withSuccessHandler(r=>{
      p038FimCarga(epoch);
      if(!r||!r.ok){reject(Error(r&&r.message?r.message:'Operação não concluída.'));return;}
      resolve(r.data);
    }).withFailureHandler(()=>{p038FimCarga(epoch);reject(Error('Falha de comunicação com o servidor.'));}).api(acao,dados);
  });
}
function msg(s,kind='notice'){const n=elt('div',s,kind);$('msgs').replaceChildren(n);window.scrollTo({top:0,behavior:'smooth'});}
function fmt(s){if(!s)return '—';const d=new Date(s);return Number.isNaN(d.valueOf())?String(s):d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'});}
function fmtHora(s){const d=new Date(s);return Number.isNaN(d.valueOf())?'—':d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});}
function option(v,t){const el=elt('option',t);el.value=v;return el;}
// PATCH P032: nomes legíveis do piloto. Dados originais continuam no snapshot histórico.
const NOMES_PILOTO_ABT0478 = Object.freeze({"ABT0478-I001":"LANTERNA SURVIVOR","ABT0478-I002":"CHAVE DE FENDA — TAMANHOS M, P E PP","ABT0478-I003":"ALICATE","ABT0478-I004":"MANGUEIRA DE 1½\"","ABT0478-I005":"ESGUICHO DE 1½\"","ABT0478-I006":"ESGUICHO DE 2½\"","ABT0478-I007":"DIVISOR DE TRÊS BOCAS","ABT0478-I008":"REDUÇÃO DE 2½\" PARA 1½\"","ABT0478-I009":"PAR DE LUVA DE RASPA DE CANO CURTO","ABT0478-I010":"CHAVE DE MANGUEIRA","ABT0478-I011":"ADAPTADOR COM ROSCA PARA STORZ","ABT0478-I012":"MANGUEIRA DE 2½\"","ABT0478-I013":"ENXADÃO","ABT0478-I014":"PICARETA","ABT0478-I015":"CHIBANCA","ABT0478-I016":"ARCO DE SERRA","ABT0478-I017":"GARFO","ABT0478-I018":"FOICE","ABT0478-I019":"FACÃO","ABT0478-I020":"MARRETA","ABT0478-I021":"MACHADO","ABT0478-I022":"PÁ DE BICO","ABT0478-I023":"CHAVE EM T PARA REGISTRO DE HIDRANTE","ABT0478-I024":"ALAVANCA DE CORTE E PONTEIRA","ABT0478-I025":"PÉ DE CABRA","ABT0478-I026":"CORTA-FRIO","ABT0478-I027":"PRANCHA LONGA IDENTIFICADA","ABT0478-I028":"IMOBILIZADOR DE CABEÇA","ABT0478-I029":"TIRANTE ARANHA","ABT0478-I030":"ESCADA PROLONGÁVEL","ABT0478-I031":"MANTA TÉRMICA ALUMINIZADA","ABT0478-I032":"ATADURA","ABT0478-I033":"ESPARADRAPO","ABT0478-I034":"MÁSCARA DE PROTEÇÃO DESCARTÁVEL","ABT0478-I035":"TESOURA LISTER","ABT0478-I036":"CATETER NASAL TIPO ÓCULOS","ABT0478-I037":"ÓCULOS DE PROTEÇÃO","ABT0478-I038":"BVM ADULTO","ABT0478-I039":"BVM INFANTIL","ABT0478-I040":"COLAR CERVICAL TAMANHO EXG","ABT0478-I041":"COLAR CERVICAL TAMANHO PP","ABT0478-I042":"COLAR CERVICAL TAMANHO P","ABT0478-I043":"CÂNULA OROFARÍNGEA","ABT0478-I044":"BOLSA COM PULSEIRAS PARA TRIAGEM","ABT0478-I045":"TALA MOLDÁVEL TAMANHO G (VERDE)","ABT0478-I046":"TALA MOLDÁVEL TAMANHO M (LARANJA)","ABT0478-I047":"TALA MOLDÁVEL TAMANHO P (AZUL)","ABT0478-I048":"TALA MOLDÁVEL TAMANHO PP (ROXA)","ABT0478-I049":"ESTETOSCÓPIO","ABT0478-I050":"ESFIGMOMANÔMETRO"});
function nomeSemPatrimonio(s){
  return String(s||'').replace(/\s*\(\s*PATR?\.?\s*[:.]?\s*[^)]*\)/gi,'').trim();
}
function nomeExibicao(it){
  // Nome oficial revisado sempre tem prioridade. Alias legado só para registros não revisados.
  // Patrimônio permanece no campo próprio, não no título.
  let base=nomeSemPatrimonio((it.nomeRevisto?null:NOMES_PILOTO_ABT0478[it.id]) || it.nome || '');
  const extras=[];
  for(const campo of ['marca','modelo','tamanho']){
    const valor=String(it[campo]||'').trim();
    if(!valor)continue;
    const compact=s=>String(s).replace(/(\d)\s*¹\s*[\/⁄]\s*²/g,'$1½')
      .replace(/(\d)\s*1\s*[\/⁄]\s*2/g,'$1½')
      .normalize('NFC').toLocaleUpperCase('pt-BR').replace(/[^\p{L}\p{N}]/gu,'');
    if(!compact(base).includes(compact(valor)) && !extras.some(x=>compact(x)===compact(valor)))extras.push(valor);
  }
  return (base+(extras.length?' — '+extras.join(' / '):'')).toLocaleUpperCase('pt-BR');
}
function tituloExibicao(it){
  const q=it.quantidade;
  return (q===null||q===undefined||q==='')?nomeExibicao(it):String(q).padStart(2,'0')+' × '+nomeExibicao(it);
}
// Evita exibir observações antigas que apenas repetem o título já atualizado.
// Não remove nem altera o texto original gravado em VERSOES e na auditoria.
function normalizarTituloComparacao(s){
  return String(s||'').normalize('NFC').toLocaleUpperCase('pt-BR')
    .replace(/[“”″]/g,'"').replace(/\s+/g,' ').trim()
    .replace(/\s*[x×]\s*/gi,' × ').replace(/"+$/g,'"').trim();
}
function observacaoParaExibir(it){
  const obs=String(it.observacaoOficial||'').trim();
  if(!obs)return '';
  return normalizarTituloComparacao(obs)===normalizarTituloComparacao(tituloExibicao(it))?'':obs;
}
function preencherSeletores(){for(const [id,arr] of [['mil',UI.base.militares],['ala',UI.base.alas]]){
  const sel=$(id),prev=sel.value;sel.replaceChildren(option('','Selecione...'));arr.forEach(x=>sel.append(option(x.id,x.nome)));if([...sel.options].some(x=>x.value===prev))sel.value=prev;
}}
async function inicio(){
  const unidade=$('unit').value;
  $('p055MovMateriais').replaceChildren();
  if(!unidade||App38.modo!=='materiais')return;
  const seq=++App38.materialSeq;
  UI048.marcasMateriais.clear();UI048.novasM=[];
  UI.base=null;p038DadosMateriais(false);
  $('last').textContent='';$('p055MovMateriais').replaceChildren();$('itens').replaceChildren();$('pendentes').replaceChildren();
  try{
    const r=await apiCall('publico.inicio',{unidade});
    if(seq!==App38.materialSeq||App38.modo!=='materiais'||$('unit').value!==unidade)return;
    if(r.unidade!==unidade)throw Error('O servidor retornou outra unidade. Atualize a página antes de continuar.');
    UI.base=r;preencherSeletores();
    $('last').textContent=r.ultimo?'Último recebimento: '+fmt(r.ultimo.quando)+' — '+r.ultimo.militar+' / '+r.ultimo.ala:'Ainda não há recebimentos enviados nesta unidade.';
    $('total').textContent=r.itens.length+' itens • mapa v'+r.versao.numero;
    p038DadosMateriais(true);renderPend();renderItens();renderDrafts();p048RenderGerais('MATERIAIS',r.geraisAbertas||[],r.geraisOficiais||[]);
    p055RenderMovimentacoes_($('p055MovMateriais'),r.movimentacoes,unidade);
    if(r.disponivel===false){$('enviar').disabled=true;$('last').classList.add('p055AvisoInativo');
      $('last').textContent+=' • TEMPORARIAMENTE INDISPONÍVEL — consulta somente leitura.';
      document.querySelectorAll('#itens button,#pendentes select,#pendentes input').forEach(el=>el.disabled=true);}
    else $('last').classList.remove('p055AvisoInativo');
  }catch(e){if(seq===App38.materialSeq&&App38.modo==='materiais')msg(e.message,'notice error');}
}
function p048MarcaHtml(id,title,qual,botao){
  const map=qual==='MATERIAIS'?UI048.marcasMateriais:UI048.marcasViatura;
  const painel=elt('div',null,'p048Marcas'),rotulo=elt('small','Opcional','p048Opcional'),group=elt('div',null,'p048Par');
  const ok=elt('button','✓','p048Marca good'+(map.get(id)==='ok'?' on':''));
  const duvida=elt('button','?','p048Marca bad'+(map.get(id)==='alerta'?' on':''));
  [ok,duvida].forEach(x=>{x.type='button';x.setAttribute('aria-label',x===ok?'Marcar conferido (opcional)':'Marcar atenção (opcional)');});
  function pintar(){
    title.classList.toggle('ok',map.get(id)==='ok');title.classList.toggle('alerta',map.get(id)==='alerta');
    title.classList.toggle('p048Ok',map.get(id)==='ok');title.classList.toggle('p048Alerta',map.get(id)==='alerta');
    ok.classList.toggle('on',map.get(id)==='ok');duvida.classList.toggle('on',map.get(id)==='alerta');
    ok.setAttribute('aria-pressed',String(map.get(id)==='ok'));duvida.setAttribute('aria-pressed',String(map.get(id)==='alerta'));
  }
  ok.onclick=()=>{map.set(id,map.get(id)==='ok'?'':'ok');pintar();};
  duvida.onclick=()=>{map.set(id,map.get(id)==='alerta'?'':'alerta');pintar();};
  group.append(ok,duvida);painel.append(rotulo,group);pintar();return painel;
}

/** P052-R1: evidencia da ocorrência vigente, no topo e junto ao item.
 * Lista somente IDs da pendência; imagem é carregada após o clique, sem expor Drive URL.
 */
function p052RenderFotosPendentes_(alvo,pendencia,modalidade,unidade){
  const fotos=Array.isArray(pendencia.fotos)?pendencia.fotos:[];
  if(!fotos.length)return;
  const det=elt('details',null,'p052FotosPend');
  const titulo='Ver fotos da alteração ('+fotos.length+')';
  det.append(elt('summary',titulo));
  const corpo=elt('div',null,'p052FotosCorpo');
  fotos.forEach((foto,i)=>{
    const wrap=elt('div',null,'p052FotoWrap');
    const bt=elt('button','Visualizar foto '+(i+1),'light smallBtn');bt.type='button';
    const status=elt('div',null,'p052FotoErro');
    let imagem=null;
    bt.onclick=async()=>{
      if(imagem){imagem.remove();imagem=null;bt.textContent='Visualizar foto '+(i+1);return;}
      bt.disabled=true;bt.textContent='Carregando foto...';status.textContent='';
      try{
        const d=await apiCall('publico.fotoPendencia',{modalidade,unidade,pendenciaId:pendencia.id,fotoId:foto.id});
        imagem=elt('img',null,'photo');imagem.src=d.dataUri;imagem.alt='Fotografia '+(i+1)+' da alteração pendente';
        wrap.append(imagem);bt.textContent='Ocultar foto '+(i+1);
      }catch(e){status.textContent=e.message||'Não foi possível abrir esta foto.';bt.textContent='Tentar foto '+(i+1);}
      finally{bt.disabled=false;}
    };
    wrap.append(bt,status);corpo.append(wrap);
  });
  det.append(corpo);alvo.append(det);
}

function p048LinhaMaterial(it,byParent){
  const row=elt('div',null,'item p048ItemRow'),txt=elt('div',null,'p048ItemMain');
  const titulo=elt('div',null,'p048Titulo');
  const q=it.quantidade;
  if(q!==null&&q!==undefined&&q!=='')titulo.append(elt('strong',String(q).padStart(2,'0')+' ×','p048Qtd'));
  const nome=elt('span',nomeExibicao(it),'p048Nome');titulo.append(nome);txt.append(titulo);
  if(q===null||q===undefined||q==='')txt.append(elt('div',it.tipoControle==='CONSUMO'?'Material de consumo':'Quantidade não informada','itemQtyInfo'));
  const ac=(UI.base.acautelamentos||[]).find(a=>String(a.itemId)===String(it.id));
  if(ac){nome.classList.add('p052NomeAcaute');txt.append(elt('div','Acautelamento temporário: '+ac.descricao,'p052AcauteObs'));}
  const pend=(UI.base.pendentes||[]).find(a=>String(a.itemId)===String(it.id));
  if(pend&&!ac){txt.append(elt('div','Alteração pendente: '+(pend.descricaoAtual||pend.descricao),'p052PendInline'));}
  if(pend)p052RenderFotosPendentes_(txt,pend,'MATERIAIS',UI.base.unidade);
  const componentes=byParent.get(String(it.id))||[];
  const textuais=Array.isArray(it.componentesConjunto)?it.componentesConjunto:[];
  const qtd=componentes.length+textuais.length;
  if(it.ehConjunto===true||qtd){
    const det=elt('details',null,'p048Kit p042-details');
    det.append(elt('summary','Ver composição do conjunto ('+qtd+' '+(qtd===1?'componente':'componentes')+')'));
    const body=elt('div',null,'p048Componentes');
    componentes.forEach(f=>body.append(p048LinhaMaterial(f,byParent)));
    if(textuais.length){
      // P058: componentes textuais sem ID real: marcações exclusivamente locais.
      // Alterações continuam registradas no conjunto, nunca em um ID inventado.
      const ul=elt('ul');
      body.append(elt('p','Componentes sem cadastro individual: as marcações são opcionais. Para registrar divergências, use + Alteração ou Atualizar pendência do conjunto e identifique o componente no texto.','muted p058LegadoAviso'));
      textuais.forEach((f,indice)=>{
        const raw=String(f),li=elt('li',null,'p058Legado'),texto=elt('div',null,'p058LegadoTexto');
        const m=raw.match(/^\s*(\d+)\s*[×x]\s*(.+)$/i);
        const nomeLegado=elt('span',m?m[2].toLocaleUpperCase('pt-BR'):raw,'p048Nome');
        if(m)texto.append(elt('strong',m[1]+' × ','p048Qtd'));
        texto.append(nomeLegado);
        const chaveVisual=JSON.stringify(['P058_LEGADO',String(it.id),indice]);
        li.append(texto,p048MarcaHtml(chaveVisual,nomeLegado,'MATERIAIS'));
        ul.append(li);
      });body.append(ul);
    }
    det.append(body);txt.append(det);
  }
  if(Array.isArray(it.distribuicaoTamanhos)&&it.distribuicaoTamanhos.length){
    const det=elt('details',null,'p048Kit p042-details');det.append(elt('summary','Ver distribuição de tamanhos ('+it.distribuicaoTamanhos.length+')'));
    const ul=elt('ul');it.distribuicaoTamanhos.forEach(p=>ul.append(elt('li',String(p))));det.append(ul);txt.append(det);
  }
  if(it.medidaPendente)txt.append(elt('div','Medida a conferir fisicamente.','p042-caution'));
  const nota=observacaoParaExibir(it);
  if(nota){const obs=elt('div',null,'itemObs');obs.append(elt('span','Alteração: ','itemObsLabel'),document.createTextNode(nota));txt.append(obs);}
  if(it.ehConjunto===true){
    const lacre=(UI.base.lacres||[]).find(l=>String(l.conjuntoId)===String(it.id));
    if(lacre)txt.append(elt('div','Lacre nº '+lacre.numero+' • '+lacre.militar+' • '+fmt(lacre.quando),'p052Lacre'));
  }
  if(it.fotoOficialId){
    const ver=elt('button','Ver foto','light smallBtn');ver.type='button';
    ver.onclick=async()=>{try{const img=txt.querySelector('img.photo');if(img){img.remove();return;}
      const data=await apiCall('publico.fotoOficial',{unidade:UI.base.unidade,itemId:it.id,versaoId:UI.base.versao.id});
      const i=elt('img',null,'photo');i.src=data.dataUri;i.alt='Foto oficial do material';txt.append(i);
    }catch(e){alert(e.message);}};txt.append(ver);
  }
  const acts=elt('div',null,'p048Acoes');acts.append(p048MarcaHtml(String(it.id),nome,'MATERIAIS'));
  const bt=elt('button',pend?'Atualizar pendência':(UI.mudancas.has(it.id)?'Editar alteração':'+ Alteração'),'light smallBtn');bt.type='button';
  bt.title=pend?'Ir para a alteração pendente deste material':'Registrar alteração deste material';
  bt.onclick=()=>pend?p053IrParaPendencia_(pend.id):abrirEditor(it);acts.append(bt);
  if(it.ehConjunto===true){const lacrar=elt('button','Lacre','light smallBtn');lacrar.type='button';
    lacrar.onclick=()=>p053AbrirJanelaLacre_(it);acts.append(lacrar);
  }
  if(ac){const dev=elt('button','Devolver','light smallBtn');dev.type='button';dev.title='Encerrar somente a indicação de acautelamento';
    dev.onclick=async()=>{if(!$('mil').value||!$('ala').value)return alert('Selecione o militar e a ala antes da devolução.');
      if(!confirm('Registrar devolução de '+nomeExibicao(it)+'?'))return;
      dev.disabled=true;try{await apiCall('publico.acautelar',{unidade:UI.base.unidade,chave:novaChave(),militarId:$('mil').value,alaId:$('ala').value,
        operacao:'DEVOLVER',itens:[{itemId:it.id}]});await inicio();msg('Indicação de acautelamento retirada.','notice success');}
      catch(e){alert(e.message);dev.disabled=false;}};acts.append(dev);}
  row.append(txt,acts);return row;
}
/** P053-R2: acesso direto à pendência pelo botão ao lado do material. */
function p053IrParaPendencia_(id){
  const itens=[...$('pendentes').querySelectorAll('[data-pendencia-id]')];
  const alvo=itens.find(x=>x.dataset.pendenciaId===String(id));
  if(!alvo)return alert('Pendência não encontrada nesta tela. Atualize a unidade.');
  itens.forEach(x=>x.classList.remove('p053PendLocalizada'));
  alvo.classList.add('p053PendLocalizada');
  alvo.scrollIntoView({behavior:'smooth',block:'start'});
  const selecao=alvo.querySelector('select');
  if(selecao){try{selecao.focus({preventScroll:true});}catch(_){selecao.focus();}}
}
let P053_LACRE_ALVO=null;
function p053AbrirJanelaLacre_(it){
  if(UI.mudancas.size)return alert('Conclua ou descarte as alterações em rascunho antes de atualizar o lacre.');
  const lacre=(UI.base.lacres||[]).find(x=>String(x.conjuntoId)===String(it.id))||null;
  P053_LACRE_ALVO={unidade:UI.base.unidade,conjuntoId:String(it.id),lacreIdEsperado:lacre?String(lacre.id):''};
  $('p053LacreMaterial').textContent=nomeExibicao(it);
  $('p053LacreAtual').textContent=lacre?'Atual: '+lacre.numero+' — '+lacre.militar+' — '+fmt(lacre.quando):'Este conjunto ainda não possui lacre.';
  $('p053LacreNumero').value=lacre?String(lacre.numero):'';
  $('p053LacreSalvar').textContent=lacre?'Salvar / trocar lacre':'Registrar lacre';
  $('p053LacreRemover').classList.toggle('hidden',!lacre);
  $('p053LacreDialog').showModal();$('p053LacreNumero').focus();
}
$('p053LacreCancelar').onclick=()=>{$('p053LacreDialog').close();P053_LACRE_ALVO=null;};
$('p053LacreDialog').addEventListener('close',()=>{P053_LACRE_ALVO=null;});
async function p053EnviarOperacaoLacre_(operacao){
  const alvo=P053_LACRE_ALVO;
  if(!alvo||!UI.base||App38.modo!=='materiais'||UI.base.unidade!==alvo.unidade)
    return alert('A unidade mudou. Reabra o material.');
  if(!$('mil').value)return alert('Selecione primeiro o militar que está fazendo o registro, acima no formulário de recebimento.');
  const numero=$('p053LacreNumero').value.trim();
  if(operacao==='REGISTRAR'&&!numero)return alert('Informe o número do lacre.');
  if(operacao==='REMOVER'&&!confirm('Confirmar remoção do lacre atual deste conjunto?'))return;
  const botoes=[$('p053LacreSalvar'),$('p053LacreRemover'),$('p053LacreCancelar')];
  botoes.forEach(x=>x.disabled=true);
  try{
    const r=await apiCall('publico.lacrar',{unidade:alvo.unidade,conjuntoId:alvo.conjuntoId,
      lacreIdEsperado:alvo.lacreIdEsperado,operacao,militarId:$('mil').value,numero});
    $('p053LacreDialog').close();await inicio();
    msg(operacao==='REMOVER'?'Lacre removido.':(r.semMudanca?'Lacre permanece igual.':'Lacre atualizado.'),'notice success');
  }catch(e){alert(e.message||'Falha ao atualizar o lacre.');}
  finally{botoes.forEach(x=>x.disabled=false);}
}
$('p053LacreSalvar').onclick=()=>p053EnviarOperacaoLacre_('REGISTRAR');
$('p053LacreRemover').onclick=()=>p053EnviarOperacaoLacre_('REMOVER');
function renderItens(){
  if(!UI.base)return;
  const root=$('itens');root.replaceChildren();
  const all=UI.base.itens,byParent=new Map(),idMap=new Map(all.map(it=>[String(it.id),it]));
  all.forEach(it=>{if(it.conjuntoId&&idMap.has(String(it.conjuntoId))){const id=String(it.conjuntoId);if(!byParent.has(id))byParent.set(id,[]);byParent.get(id).push(it);}});
  const needle=$('busca').value.trim().toLocaleLowerCase('pt-BR');
  const match=it=>(nomeExibicao(it)+' '+it.nome+' '+it.grupo).toLocaleLowerCase('pt-BR').includes(needle);
  const pais=all.filter(it=>!it.conjuntoId||!idMap.has(String(it.conjuntoId)));
  const groups=new Map();
  pais.forEach(it=>{
    if(needle&&!match(it)&&!(byParent.get(String(it.id))||[]).some(match))return;
    const grupo=String(it.grupo||'');if(!groups.has(grupo))groups.set(grupo,[]);groups.get(grupo).push(it);
  });
  groups.forEach((items,grupo)=>{root.append(elt('h3',grupo,'listTitle'));items.forEach(it=>root.append(p048LinhaMaterial(it,byParent)));});
  if(!groups.size)root.append(elt('p','Nenhum material encontrado.','muted'));
}
function renderPend(){if(!UI.base)return;const root=$('pendentes');root.replaceChildren(elt('h2','Alterações anteriores ainda pendentes'));
  if(!UI.base.pendentes.length){root.append(elt('p','Nenhuma alteração anterior pendente.','muted'));return;}
  root.append(elt('p','Confira fisicamente as alterações indicadas. Confirme se continuam iguais ou registre uma mudança.','muted'));
  UI.base.pendentes.forEach(p=>{
    const it=UI.base.itens.find(x=>x.id===p.itemId),div=elt('div',null,'pending');
    div.dataset.pendenciaId=String(p.id);
    div.append(elt('strong',it?tituloExibicao(it):p.itemId,'pendingTitle'));
    const descricao=elt('div',null,'pendingDesc');
    descricao.append(elt('span','Alteração: ','pendingLabel'),document.createTextNode(p.descricaoAtual||p.descricao));
    descricao.append(elt('div','Registrada em '+fmt(p.criadoEm),'pendingDate'));
    div.append(descricao);
    p052RenderFotosPendentes_(div,p,'MATERIAIS',UI.base.unidade);
    // P052: exibir apenas o último texto válido, sem concatenar a ocorrência original.
    const sel=elt('select');sel.append(option('IGUAL','Confirmei: permanece igual'),option('MUDOU','Verifiquei: a situação mudou'),option('RESOLVIDA','Pendência resolvida'));
    const d=UI.confirmacoes[p.id]||{resultado:'IGUAL',observacao:'',quantidade:''};sel.value=d.resultado;
    const detail=elt('div');detail.classList.toggle('hidden',sel.value==='IGUAL');
    const inp=elt('textarea');inp.placeholder='Descreva a condição vigente';inp.value=d.observacao||'';
    const q=elt('input');q.type='number';q.min='0';q.step='1';q.placeholder='Quantidade atual (se aplicável)';q.value=d.quantidade??'';
    detail.append(elt('label','Descreva o que mudou ou como foi solucionado *'),inp,elt('label','Quantidade atual (opcional, se não houver mudança de quantidade)'),q);
    const guardar=()=>{UI.confirmacoes[p.id]={resultado:sel.value,observacao:inp.value,quantidade:q.value};detail.classList.toggle('hidden',sel.value==='IGUAL');};
    sel.onchange=()=>{if(sel.value==='MUDOU'&&!inp.value.trim())inp.value=p.descricaoAtual||p.descricao||'';guardar();};
    inp.oninput=guardar;q.oninput=guardar;div.append(sel,detail);root.append(div);
  });
  const check=elt('label',null,'checkline'),cx=document.createElement('input');cx.type='checkbox';cx.id='pendOk';check.append(cx,elt('span','Conferi fisicamente todas as pendências exibidas.'));root.append(check);
}
function abrirEditor(it){UI.editing=it.id;const d=UI.mudancas.get(it.id)||{tipo:it.quantidade==null?'CONDICAO':'QUANTIDADE',quantidade:'',descricao:'',origem:'NÃO IDENTIFICADA',fotos:[]};
  $('dlgTitle').textContent='Alteração — '+tituloExibicao(it);$('dlgInfo').textContent=it.grupo+' • quantidade prevista: '+(it.quantidade??'não especificada');
  $('tipo').value=d.tipo;$('qtd').value=d.quantidade;$('obs').value=d.descricao;
  const origem=$('origem');origem.replaceChildren(option('NÃO IDENTIFICADA','Não foi possível identificar'),option('ALA ANTERIOR','Ala anterior à recebedora'));
  (UI.base?.alas||[]).forEach(a=>origem.append(option('ALA: '+a.nome,'Outra ala: '+a.nome)));origem.value=d.origem;
  $('fotos').value='';$('p052Acautelar').checked=!!d.acautelamento;$('fotoCount').textContent=d.fotos.length+' fotos já selecionadas';$('campoQtd').classList.toggle('hidden',d.tipo!=='QUANTIDADE'||!!d.acautelamento);$('editDialog').showModal();}
function reterDraft(){const id=UI.editing,d=UI.mudancas.get(id)||{};return {itemId:id,tipo:$('tipo').value,quantidade:$('qtd').value,descricao:$('obs').value.trim(),origem:$('origem').value,acautelamento:$('p052Acautelar').checked,fotos:d.fotos||[]};}
function renderDrafts(){const box=$('drafts');box.replaceChildren();if(!UI.mudancas.size){box.append(elt('div','Nenhuma nova alteração.','muted'));return;}
  UI.mudancas.forEach((d,id)=>{const it=UI.base.itens.find(x=>x.id===id),r=elt('div',null,'item'),t=elt('div');t.append(elt('strong',it?tituloExibicao(it):id),elt('div',d.descricao,'muted'));
    const b=elt('button','Retirar','light smallBtn');b.onclick=()=>{UI.mudancas.delete(id);renderDrafts();renderItens();$('enviar').textContent='Enviar recebimento';};r.append(t,b);box.append(r);});}
async function comprimirFoto(file){if(file.size>12000000)throw Error('Arquivo muito grande para foto. Máximo 12 MB antes da compactação.');
  return new Promise((resolve,reject)=>{const rd=new FileReader();rd.onerror=()=>reject(Error('Falha ao ler foto.'));
    rd.onload=()=>{const im=new Image();im.onerror=()=>reject(Error('Não foi possível ler esta imagem.'));
      im.onload=()=>{try{let w=im.naturalWidth,h=im.naturalHeight,sc=Math.min(1,1280/Math.max(w,h));
        const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        const b64=c.toDataURL('image/jpeg',.72).split(',')[1];if(b64.length>3200000)throw Error('Foto muito grande após compactação.');resolve({base64:b64});
      }catch(e){reject(e);}};im.src=rd.result;};rd.readAsDataURL(file);});}
async function salvarEditor(){const b=$('saveDlg');b.disabled=true;try{
  const d=reterDraft();if(!d.descricao)throw Error('Descreva a alteração.');
  if(!d.acautelamento&&d.tipo==='QUANTIDADE'&&(d.quantidade===''||!Number.isInteger(Number(d.quantidade))||Number(d.quantidade)<0))throw Error('Informe a quantidade encontrada.');
  const f=[...$('fotos').files];if(d.fotos.length+f.length>6)throw Error('Máximo de 6 fotos por alteração.');
  for(const file of f)d.fotos.push(await comprimirFoto(file));
  UI.mudancas.set(d.itemId,d);$('editDialog').close();renderDrafts();renderItens();$('enviar').textContent=[...UI.mudancas.values()].some(x=>x.acautelamento)?'Registrar acautelamento (sem receber unidade)':'Enviar recebimento';
}catch(e){alert(e.message);}finally{b.disabled=false;}}
async function enviar(){if(!UI.base||UI.base.unidade!==$('unit').value||App38.modo!=='materiais')return;const b=$('enviar');
  b.disabled=true;b.classList.add('p052Enviando');b.setAttribute('aria-busy','true');b.textContent='Aguarde, registrando recebimento...';
  try{
  if(!$('mil').value||!$('ala').value)throw Error('Selecione o militar e a ala.');
  const cautelas=[...UI.mudancas.values()].filter(d=>d.acautelamento);
  if(cautelas.length){
    if(cautelas.length!==UI.mudancas.size)throw Error('Envie acautelamentos e alterações convencionais separadamente.');
    if(cautelas.some(d=>(d.fotos||[]).length))throw Error('Fotos de evidência não acompanham o acautelamento visual.');
    const r=await apiCall('publico.acautelar',{unidade:UI.base.unidade,chave:UI.chave,militarId:$('mil').value,alaId:$('ala').value,
      operacao:'REGISTRAR',itens:cautelas.map(d=>({itemId:d.itemId,descricao:d.descricao}))});
    UI.mudancas.clear();UI.chave=novaChave();sessionStorage.removeItem('mc_envio_chave');
    await inicio();msg('Acautelamento visual registrado; último recebimento e relatórios não foram alterados.','notice success');return;
  }
  if(!$('term').checked)throw Error('Confirme que realizou a conferência física.');
  if(UI.base.pendentes.length&&!$('pendOk').checked)throw Error('Confirme que conferiu as alterações pendentes.');
   for(const d of Object.values(UI.confirmacoes))if(d.resultado!=='IGUAL'&&!String(d.observacao||'').trim())throw Error('Descreva a atualização ou solução da pendência.');
  const ver=UI.base.pendentes.map(p=>({id:p.id,...(UI.confirmacoes[p.id]||{resultado:'IGUAL',observacao:'',quantidade:''})}));
  const payload={chave:UI.chave,unidade:UI.base.unidade,versaoId:UI.base.versao.id,militarId:$('mil').value,alaId:$('ala').value,
    mudancas:[...UI.mudancas.values()].filter(x=>!x.acautelamento),verificacoes:ver,gerais:p048ColetarGerais('MATERIAIS')};
  sessionStorage.setItem('mc_envio_chave',UI.chave);
  const r=await apiCall('publico.enviar',payload);
  msg('Recebimento registrado em '+fmt(r.quando)+'. Protocolo: '+r.id+(r.repetido?' (envio já registrado)':''),'notice success');
  UI.mudancas.clear();UI.confirmacoes={};UI.chave=novaChave();sessionStorage.removeItem('mc_envio_chave');$('term').checked=false;
  await inicio();
}catch(e){msg(e.message,'notice error');}finally{b.disabled=false;b.classList.remove('p052Enviando');b.removeAttribute('aria-busy');
    b.textContent=[...UI.mudancas.values()].some(x=>x.acautelamento)?'Registrar acautelamento (sem receber unidade)':'Enviar recebimento';}}
function mudarView(admin){p038Navegar(admin?'admin':'inicio');}
// P054: 2 níveis de abertura: categoria da análise e unidade com contador.
let P054_NOMES_UNIDADES={};
function p054AgruparUnidades_(root,registros,idDe,nomeDe,rotulo){
  const abertas=new Set([...root.querySelectorAll('details.p054Unidade[open]')].map(d=>d.dataset.unidade));
  const mapa=new Map();
  registros.forEach(r=>{
    const id=String(idDe(r)||'SEM_UNIDADE');
    if(!mapa.has(id))mapa.set(id,{id,nome:String(nomeDe(r)||P054_NOMES_UNIDADES[id]||id),registros:[]});
    mapa.get(id).registros.push(r);
  });
  root.replaceChildren();
  const destinos=new Map();
  [...mapa.values()].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR',{numeric:true})).forEach(g=>{
    const bloco=elt('details',null,'p054Unidade');bloco.dataset.unidade=g.id;bloco.open=abertas.has(g.id);
    const sum=elt('summary',g.nome+' — '+(typeof rotulo==='function'?rotulo(g.registros):g.registros.length+' '+rotulo));
    const conteudo=elt('div',null,'p054UnidadeConteudo');
    bloco.append(sum,conteudo);root.append(bloco);destinos.set(g.id,conteudo);
  });
  return (registro,cartao)=>{const destino=destinos.get(String(idDe(registro)||'SEM_UNIDADE'));if(destino)destino.append(cartao);};
}
async function carregarPainel(){const epoch=App38.epoch,seq=++App38.adminSeq;try{const p=await apiCall('admin.painel',{token:UI.token});if(epoch!==App38.epoch||seq!==App38.adminSeq||App38.modo!=='admin')return;$('login').classList.add('hidden');$('painel').classList.remove('hidden');
    $('adminInfo').textContent=p.pendentes.length+' alterações pendentes de materiais • '+p.revisao+' itens preliminares para revisão no conjunto dos mapas.';
    $('p054RecarregarPainel').classList.add('hidden');
    P054_NOMES_UNIDADES=Object.fromEntries((p.unidades||[]).map(u=>[String(u.id),String(u.nome)]));
    $('p053r3MateriaisResumo').textContent='Alterações de materiais aguardando análise ('+p.pendentes.length+')';
    const root=$('adminPend');
    const incluir=p054AgruparUnidades_(root,p.pendentes,a=>a.unidade,a=>P054_NOMES_UNIDADES[a.unidade]||a.unidade,'alteração(ões)');
    if(!p.pendentes.length)root.append(elt('p','Nenhuma pendência de materiais para análise.','muted'));
    p.pendentes.forEach(a=>{
      const card=elt('div',null,'card');const titulo=(a.quantidadeOficial===null||a.quantidadeOficial===undefined?'':String(a.quantidadeOficial).padStart(2,'0')+' × ')+String(a.itemNome||a.itemId).toLocaleUpperCase('pt-BR');
      card.append(elt('strong',a.unidade+' — '+titulo),elt('p','Recebido em '+fmt(a.criadoEm)+' • origem informada: '+a.origin,'muted'));
      card.append(elt('p','Declaração original: '+a.descricao,'small'));
      if(a.descricaoRecente)card.append(elt('p','Última atualização: '+a.descricaoRecente,'small'));
      card.append(elt('div',a.verificacoes+' confirmações posteriores • '+a.fotos.length+' foto(s)','muted'));
      a.fotos.forEach(f=>{const btn=elt('button','Visualizar foto','light smallBtn');btn.onclick=async()=>{try{const d=await apiCall('admin.foto',{token:UI.token,id:f.id});const img=elt('img',null,'photo');img.src=d.dataUri;btn.replaceWith(img);}catch(e){alert(e.message);}};card.append(btn);});
      // A declaração original permanece disponível acima e no histórico.
      // Só uma observação escrita deliberadamente pelo administrador vai ao mapa.
      const precisaObs=a.tipo==='CONDICAO';
      const lab=elt('label',precisaObs?'Observação da condição para o mapa *':'Observação para o mapa (opcional)'),obs=elt('textarea');
      obs.value='';
      obs.maxLength=800;
      obs.placeholder=precisaObs?'Descreva a avaria que continuará registrada.':'Deixe em branco se a nova quantidade já descreve a correção.';
      card.append(lab,obs);
      card.append(elt('div',precisaObs?'A aprovação de avaria mantém a condição alterada; descreva o estado do material.':'A observação original do militar permanece no histórico, mesmo com este campo vazio.','muted'));
      let inp=null;if(a.tipo==='QUANTIDADE'){card.append(elt('label','Nova quantidade prevista no mapa'));inp=elt('input');inp.type='number';inp.step='1';inp.min='0';inp.value=a.quantidadeRecente;card.append(inp);}
      const actions=elt('div',null,'bar');const yes=elt('button','Aprovar e atualizar mapa'),no=elt('button','Rejeitar','danger');
      yes.onclick=async()=>{if(!confirm('Aprovar esta alteração e publicar imediatamente uma nova versão do mapa oficial?'))return;
        yes.disabled=true;try{await apiCall('admin.aprovar',{token:UI.token,id:a.id,descricao:obs.value,quantidade:inp?inp.value:null,atualizadoEm:a.atualizadoEm});
          await inicio();await carregarPainel();msg('Alteração aprovada. Nova versão do mapa publicada.','notice success');
        }catch(e){alert(e.message);}finally{yes.disabled=false;}};
      no.onclick=async()=>{const justificativa=prompt('Justificativa para rejeição (não altera o mapa):');if(justificativa===null)return;
        no.disabled=true;try{await apiCall('admin.rejeitar',{token:UI.token,id:a.id,atualizadoEm:a.atualizadoEm,justificativa});await inicio();await carregarPainel();}
        catch(e){alert(e.message);}finally{no.disabled=false;}};actions.append(yes,no);card.append(actions);incluir(a,card);
    });
    await v034CarregarPainelAdmin();
    await p048AdminGeraisCarregar();
  }catch(e){
    if(epoch!==App38.epoch||seq!==App38.adminSeq)return;
    const sessaoEncerrada=/Sessão administrativa encerrada|Acesso administrativo necessário/.test(String(e.message||''));
    if(sessaoEncerrada){UI.token='';sessionStorage.removeItem('mc_admin_token');$('login').classList.remove('hidden');$('painel').classList.add('hidden');}
    else {$('login').classList.add('hidden');$('painel').classList.remove('hidden');$('p054RecarregarPainel').classList.remove('hidden');$('adminInfo').textContent='Falha ao carregar os dados. Sua sessão foi preservada. Use Atualizar pendências do painel.';}
    msg(e.message,'notice error');
  }}
async function v034CarregarPainelAdmin(){
  const root=$('adminViaturas');
  const dados=await apiCall('admin.viaturas',{token:UI.token});
  const lista=dados.abertas||[];
  $('p053r3ViaturasResumo').textContent='Ocorrências de viaturas em aberto ('+lista.length+')';
  const incluir=p054AgruparUnidades_(root,lista,o=>o.unidade,o=>P054_NOMES_UNIDADES[o.unidade]||o.viatura,'alteração(ões)');
  if(!lista.length){root.append(elt('p','Nenhuma alteração de viatura pendente.','muted'));return;}
  lista.forEach(o=>{
    const card=elt('div',null,'card');
    card.append(elt('strong',o.viatura+' — '+p043r1NomeItemViatura_(o.item).toLocaleUpperCase('pt-BR')));
    card.append(elt('p','Registrada em '+fmt(o.quando)+' • '+o.militar+' / '+o.ala,'muted'));
    const descricao=elt('p');descricao.append(elt('strong','Declaração original: '),document.createTextNode(o.descricao));card.append(descricao);
    if(o.ultimaConfirmacao){const ult=o.ultimaConfirmacao;card.append(elt('p','Última confirmação: '+ult.resultado+(ult.observacao?' — '+ult.observacao:'')+' • '+fmt(ult.quando),'small'));}
    card.append(elt('p',(o.fotos||[]).length+' foto(s) • '+o.acompanhamentos+' acompanhamento(s)','muted'));
    (o.fotos||[]).forEach(f=>{
      const btn=elt('button','Visualizar foto','light smallBtn');
      btn.onclick=async()=>{btn.disabled=true;try{
        const d=await apiCall('admin.fotoViatura',{token:UI.token,id:f.id});
        const img=elt('img',null,'photo');img.src=d.dataUri;img.alt='Foto da alteração da viatura';btn.replaceWith(img);
      }catch(e){alert(e.message);btn.disabled=false;}};card.append(btn);
    });
    const notaAtual=String(o.observacaoAtual||'').trim();
    const atual=elt('p',null,'small');
    atual.append(elt('strong','Observação oficial atual: '),
      document.createTextNode(notaAtual||'Nenhuma observação registrada neste item.'));
    card.append(atual);
    const lab=elt('label','Observação que aparecerá no mapa da viatura (opcional quando houver solução)'),obs=elt('textarea');
    obs.value=o.ultimaConfirmacao&&o.ultimaConfirmacao.observacao&&o.ultimaConfirmacao.resultado==='MUDOU'?o.ultimaConfirmacao.observacao:o.descricao;
    obs.maxLength=500;obs.placeholder='Descreva a condição; para encerrar observação oficial anterior, deixe vazio.';
    card.append(lab,obs,elt('div','Para remover uma observação oficial já existente após solução confirmada, apague o texto e aprove. A versão anterior, a declaração original e as fotos continuarão no histórico.','muted'));
    const actions=elt('div',null,'bar');const yes=elt('button','Aprovar e atualizar mapa'),no=elt('button','Rejeitar','danger');
    yes.onclick=async()=>{
      const limpar=!obs.value.trim();
      if(limpar&&!notaAtual){alert('Não existe observação oficial anterior para remover. Para uma nova avaria, descreva a condição ou rejeite o registro.');return;}
      const aviso=limpar?
        'ATENÇÃO: retirar a observação oficial deste item? Faça isso somente após confirmar que a situação foi solucionada. A nova versão não mostrará essa alteração, mas o histórico será preservado.':
        'Aprovar esta alteração e publicar uma nova versão oficial do mapa da viatura?';
      if(!confirm(aviso))return;
      yes.disabled=true;no.disabled=true;
      try{const r=await apiCall('admin.aprovarViatura',{token:UI.token,id:o.id,descricao:obs.value,encerrarObservacao:limpar,atualizadoEm:o.atualizadoEm,versaoId:o.versaoId});
        await v034Iniciar();await carregarPainel();msg(r.encerramento?'Observação oficial encerrada. Versão '+r.numero+' publicada; histórico preservado.':'Alteração da viatura aprovada. Mapa atualizado para a versão '+r.numero+'.','notice success');
      }catch(e){alert(e.message);}finally{yes.disabled=false;no.disabled=false;}
    };
    no.onclick=async()=>{
      const motivo=prompt('Justificativa para rejeição (não altera o mapa oficial):');if(motivo===null)return;
      if(!motivo.trim()){alert('Informe a justificativa da rejeição.');return;}
      yes.disabled=true;no.disabled=true;
      try{await apiCall('admin.rejeitarViatura',{token:UI.token,id:o.id,atualizadoEm:o.atualizadoEm,justificativa:motivo});
        await v034Iniciar();await carregarPainel();msg('Alteração da viatura rejeitada; mapa oficial inalterado.','notice success');
      }catch(e){alert(e.message);}finally{yes.disabled=false;no.disabled=false;}
    };
    actions.append(yes,no);card.append(actions);incluir(o,card);
  });
}
let P054_OTP_ATE=0;
function p054ContarOtp_(){
  const botao=$('pedir'),restante=Math.max(0,Math.ceil((P054_OTP_ATE-Date.now())/1000));
  botao.disabled=restante>0;
  botao.textContent=restante?'Novo código em '+restante+'s':'Enviar código de acesso';
  if(restante)setTimeout(p054ContarOtp_,1000);
}
async function pedirCodigo(){
  const botao=$('pedir');if(botao.disabled)return;
  botao.disabled=true;botao.textContent='Enviando código...';
  try{
    const r=await apiCall('admin.solicitarCodigo');
    P054_OTP_ATE=Date.now()+1000*Number(r.novoCodigoEmSegundos||30);
    p054ContarOtp_();
    msg('Código enviado. Use o código mais recente; ele vale por 10 minutos.','notice success');
  }catch(e){
    botao.disabled=false;botao.textContent='Enviar código de acesso';
    msg(e.message,'notice error');
  }
}
async function entrar(){try{const r=await apiCall('admin.validarCodigo',{codigo:$('codigo').value});UI.token=r.token;sessionStorage.setItem('mc_admin_token',UI.token);await carregarPainel();}catch(e){msg(e.message,'notice error');}}
async function cadastrar(table){const id=table==='Militar'?'nomeMil':'nomeAla',acao=table==='Militar'?'admin.cadastrarMilitar':'admin.cadastrarAla';
  try{const p={token:UI.token,nome:$(id).value};if(table==='Militar'&&$('p040PosicaoNovo').value.trim())p.posicao=Number($('p040PosicaoNovo').value);await apiCall(acao,p);$(id).value='';if(table==='Militar')$('p040PosicaoNovo').value='';App38.opcoes=null;await p039Carregar();msg('Cadastro realizado.','notice success');}catch(e){msg(e.message,'notice error');}}
$('p054RecarregarPainel').onclick=()=>{if(UI.token)carregarPainel();else p038Navegar('admin');};
$('btnAdmin').onclick=()=>p038Navegar('admin');$('back').onclick=()=>p038Navegar('inicio');
$('unit').onchange=async()=>{
  const unidade=$('unit').value;
  if(UI.mudancas.size&&!confirm('Descartar alterações não enviadas para trocar de unidade?')){
    $('unit').value=UI.base?UI.base.unidade:'';return;
  }
  $('p055MovMateriais').replaceChildren();
  UI.mudancas.clear();UI.confirmacoes={};UI.chave=novaChave();sessionStorage.removeItem('mc_envio_chave');
  $('term').checked=false;$('busca').value='';
  ++App38.materialSeq;UI.base=null;p038DadosMateriais(false);
  if(unidade)await inicio();
};
$('busca').oninput=()=>renderItens();$('enviar').onclick=enviar;$('pedir').onclick=pedirCodigo;$('entrar').onclick=entrar;
$('addMil').onclick=()=>cadastrar('Militar');$('addAla').onclick=()=>cadastrar('Ala');
$('tipo').onchange=()=>$('campoQtd').classList.toggle('hidden',$('tipo').value!=='QUANTIDADE'||$('p052Acautelar').checked);
$('p052Acautelar').onchange=()=>{$('campoQtd').classList.toggle('hidden',$('p052Acautelar').checked||$('tipo').value!=='QUANTIDADE');};
$('cancelDlg').onclick=()=>$('editDialog').close();$('saveDlg').onclick=salvarEditor;

// P034 — recebimento independente de viaturas e relatório do dia pelo QR Code.
const UI034={base:null,excecoes:new Map(),confirmacoes:{},chave:novaChave(),relatorio:null,viewUnit:null};
function v034Abrir(modo){p038Navegar(modo);}
async function v034Iniciar(){
  const selecionada=$('vUnit').value,seq=++App38.viaturaSeq,epoch=App38.epoch;
  p038DadosViatura(false);
  if(!selecionada||App38.modo!=='viatura')return;
  try{
    const dados=await apiCall('v034.inicio');
    if(seq!==App38.viaturaSeq||epoch!==App38.epoch||App38.modo!=='viatura'||$('vUnit').value!==selecionada)return;
    UI034.base=dados;
    const unidades=dados.unidades.filter(x=>x.viatura);
    $('vUnit').replaceChildren(option('','Selecione a viatura...'),...unidades.map(u=>option(u.id,u.nome)));
    if(!unidades.some(u=>u.id===selecionada))throw Error('A viatura selecionada não está mais disponível.');
    $('vUnit').value=selecionada;
    const opcoes=App38.opcoes||{militares:[],alas:[]};
    for(const [id,lista] of [['vMil',opcoes.militares],['vAla',opcoes.alas]]){
      const el=$(id),prev=el.value;
      el.replaceChildren(option('','Selecione...'),...lista.map(i=>option(i.id,i.nome)));
      if(lista.some(i=>i.id===prev))el.value=prev;
    }
    p038DadosViatura(true);UI034.viewUnit=null;v034AtualizarFormulario();
  }catch(e){if(seq===App38.viaturaSeq&&App38.modo==='viatura')msg(e.message,'notice error');}
}
function p043r1NomeItemViatura_(texto){return String(texto||'').replace(/\s*\(QUANDO APLICÁVEL\)\s*$/i,'').trim();}
function v034AtualizarFormulario(){
  if(!UI034.base||!$('vUnit').value||!UI034.base.itensPorUnidade[$('vUnit').value])return;
  const u=$('vUnit').value,ult=UI034.base.ultimos[u];
  UI034.viewUnit=u;
  const versao=UI034.base.versoesPorUnidade[u];
  $('vLast').textContent=(ult?'Último recebimento da viatura: '+fmt(ult.quando)+' — '+ult.militar+' / '+ult.ala:'Nenhum recebimento desta viatura registrado.')+
    (versao?' • Mapa versão '+versao.numero:'');
  const itens=UI034.base.itensPorUnidade[u]||[],root=$('vItens');root.replaceChildren();
   UI048.marcasViatura.clear();UI048.novasV=[];
  UI034.excecoes.clear();UI034.confirmacoes={};$('vTerm').checked=false;
  itens.forEach(item=>{
    const div=elt('div',null,'vcheck'),head=elt('div',null,'vhead');
    const titulo=elt('strong',p043r1NomeItemViatura_(item.nome).toLocaleUpperCase('pt-BR'),'vlabel');
    const btn=elt('button','+ Alteração','light smallBtn vAdd');btn.type='button';
    const controles=elt('div',null,'p048Acoes');controles.append(p048MarcaHtml(String(item.id),titulo,'VIATURA'),btn);
    head.append(titulo,controles);div.append(head);
    if((UI034.base.pendentes[u]||[]).some(x=>x.itemId===item.id)){
      btn.textContent='Pendência existente';btn.disabled=true;
    }
    const pAtual=(UI034.base.pendentes[u]||[]).find(p=>p.itemId===item.id);
    if(pAtual){const desc=pAtual.descricaoAtual||pAtual.descricao;
      div.append(elt('div','Alteração pendente: '+desc,'p052PendInline'));
      p052RenderFotosPendentes_(div,pAtual,'VIATURA',u);}
    const nota=String(item.observacaoOficial||'').trim();
    if(nota){const obs=elt('div',null,'vOfficial');obs.append(elt('strong','Alteração: '),document.createTextNode(nota));div.append(obs);}
    const editor=elt('div',null,'vDraft hidden');
    const lab=elt('label','Descreva a alteração encontrada *'),obs=elt('textarea');obs.maxLength=500;obs.placeholder='Descreva a situação encontrada, sem registrar alterações que não foram verificadas.';
    const fotoLab=elt('label','Fotos (opcional, até 6)'),fotos=elt('input');fotos.type='file';fotos.accept='image/*';fotos.multiple=true;
    const actions=elt('div',null,'bar'),salvar=elt('button','Adicionar alteração'),cancelar=elt('button','Cancelar','light'),retirar=elt('button','Retirar alteração','danger smallBtn');
    retirar.classList.add('hidden');actions.append(cancelar,retirar,salvar);editor.append(lab,obs,fotoLab,fotos,actions);div.append(editor);
    const resumo=elt('div',null,'vDraftSummary hidden');div.append(resumo);
    function abrir(){editor.classList.remove('hidden');resumo.classList.add('hidden');retirar.classList.toggle('hidden',!UI034.excecoes.has(item.id));obs.focus();}
    function fechar(){editor.classList.add('hidden');resumo.classList.toggle('hidden',!UI034.excecoes.has(item.id));}
    btn.onclick=abrir;
    cancelar.onclick=()=>{fechar();};
    retirar.onclick=()=>{UI034.excecoes.delete(item.id);resumo.textContent='';btn.textContent='+ Alteração';fechar();};
    salvar.onclick=()=>{
      if(!obs.value.trim()){alert('Descreva a alteração antes de adicionar.');return;}
      if(fotos.files.length>6){alert('Máximo de 6 fotos por alteração.');return;}
      UI034.excecoes.set(item.id,{itemId:item.id,estado:'ALTERACAO',observacao:obs.value.trim(),fotosInput:fotos});
      resumo.textContent='Alteração adicionada: '+obs.value.trim();
      resumo.classList.remove('hidden');btn.textContent='Editar alteração';fechar();
    };
    root.append(div);
  });
  const pend=UI034.base.pendentes[u]||[],pd=$('vPend');pd.replaceChildren();
  $('vPendCard').classList.toggle('hidden',pend.length===0);
  pend.forEach(p=>{
    const div=elt('div',null,'vpending'),item=itens.find(i=>i.id===p.itemId);
    div.append(elt('strong',p043r1NomeItemViatura_(item?item.nome:p.itemId).toLocaleUpperCase('pt-BR')));
    const d=elt('p');d.append(elt('strong','Alteração: '),document.createTextNode(p.descricaoAtual||p.descricao));div.append(d);
    p052RenderFotosPendentes_(div,p,'VIATURA',u);
    // P052: somente descrição atual, não repetir descrição original e atualização.
    const sel=elt('select');sel.append(option('PERMANECE','Confirmei: permanece igual'),option('MUDOU','Verifiquei: a situação mudou'),option('SOLUCAO_INFORMADA','Informo que foi solucionada'));
    const txt=elt('textarea');txt.className='hidden';txt.placeholder='Explique o que mudou ou como foi solucionado.';txt.maxLength=500;
    const update=()=>{txt.classList.toggle('hidden',sel.value==='PERMANECE');UI034.confirmacoes[p.id]={id:p.id,resultado:sel.value,observacao:txt.value};};
    sel.onchange=()=>{if(sel.value==='MUDOU'&&!txt.value.trim())txt.value=p.descricaoAtual||p.descricao;update();};txt.oninput=update;update();div.append(sel,txt);pd.append(div);
  });
    const geralDados=(UI034.base.geraisPorUnidade||{})[u]||{abertas:[],oficiais:[]};
    p048RenderGerais('VIATURA',geralDados.abertas,geralDados.oficiais);
    if(pend.length){const ck=elt('label',null,'checkline'),inp=elt('input');inp.type='checkbox';inp.id='vPendOk';ck.append(inp,elt('span','Conferi as pendências anteriores desta viatura.'));pd.append(ck);}
}
async function v034Enviar(){
  if(!UI034.base||!$('vUnit').value||App38.modo!=='viatura')return;
  const b=$('vEnviar');b.disabled=true;b.classList.add('p052Enviando');b.setAttribute('aria-busy','true');
  b.textContent='Aguarde, registrando recebimento...';
  try{
    const un=$('vUnit').value,pend=UI034.base.pendentes[un]||[];
    if(!$('vMil').value||!$('vAla').value)throw Error('Selecione militar e ala.');
    if(!$('vTerm').checked)throw Error('Confirme a declaração de recebimento da viatura.');
    if(pend.length&&!$('vPendOk').checked)throw Error('Confirme que conferiu as pendências anteriores.');
    const excecoes=[];
    for(const e of UI034.excecoes.values()){
      const fotos=[];
      if(e.estado==='ALTERACAO'){
        const fs=[...e.fotosInput.files];if(fs.length>6)throw Error('Máximo de 6 fotos por ocorrência.');
        for(const f of fs)fotos.push(await comprimirFoto(f));
      }
      if(e.estado==='ALTERACAO'&&!e.observacao.trim())throw Error('Descreva a alteração de '+e.itemId+'.');
      excecoes.push({itemId:e.itemId,estado:e.estado,observacao:e.observacao.trim(),fotos});
    }
    const payload={chave:UI034.chave,unidade:un,militarId:$('vMil').value,alaId:$('vAla').value,
      conferiu:true,excecoes,confirmacoes:Object.values(UI034.confirmacoes),gerais:p048ColetarGerais('VIATURA')};
    const resp=await apiCall('v034.enviar',payload);
    msg('Viatura recebida em '+fmt(resp.quando)+'. Protocolo: '+resp.id,'notice success');
    UI034.chave=novaChave();await v034Iniciar();
  }catch(e){msg(e.message,'notice error');}finally{b.disabled=false;b.classList.remove('p052Enviando');
    b.removeAttribute('aria-busy');b.textContent='Enviar recebimento da viatura';}
}
async function v034CarregarRelatorio(){
  const seq=++App38.relatorioSeq,epoch=App38.epoch;
  const root=$('reportConteudo');root.replaceChildren(elt('p','Consultando dados atuais...','muted'));
  UI034.relatorio=null;$('rExportar').disabled=true;$('rCopiar').disabled=true;
  $('p047AvisoCopia').textContent='';$('p047CopiaManual').classList.add('hidden');
  try{
    const dados=await apiCall('v034.relatorio');
    if(seq!==App38.relatorioSeq||epoch!==App38.epoch||App38.modo!=='relatorio')return;
    UI034.relatorio=dados;v034RenderRelatorio();$('rExportar').disabled=false;$('rCopiar').disabled=false;
  }catch(e){if(seq===App38.relatorioSeq&&App38.modo==='relatorio')root.replaceChildren(elt('p',e.message,'notice error'));}
}
/* P047 — mesmo payload v034.relatorio, sem novas rotas ou permissões. */
function p047Data_(valor){
  if(!valor)return {chave:'',rotulo:''};
  const d=new Date(valor);if(Number.isNaN(d.getTime()))return {chave:'',rotulo:''};
  const fmtParts=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
  const partes=Object.fromEntries(fmtParts.formatToParts(d).map(p=>[p.type,p.value]));
  return {chave:partes.year+'-'+partes.month+'-'+partes.day,rotulo:partes.day+'/'+partes.month+'/'+partes.year};
}
function p047Hora_(valor){
  if(!valor)return '';
  const d=new Date(valor);if(Number.isNaN(d.getTime()))return '';
  return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
}
function p047DataDia_(iso){return /^\d{4}-\d{2}-\d{2}$/.test(String(iso||''))?iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4):String(iso||'');}
function p047Tipo_(modalidade){return modalidade==='VIATURA'?'Viatura':'Materiais';}
function p047NomeItem_(a){return a.modalidade==='VIATURA'?p043r1NomeItemViatura_(a.item):String(a.item||'Item não identificado');}
function p047Situacao_(c){return c.situacao==='SEM_MATERIAL'?'Sem material':c.situacao==='RECEBIDO'?'Recebido':c.situacao==='NAO_RECEBIDO'?'Não recebido':'Em implantação';}
function p047ClasseSituacao_(c){return c.situacao==='SEM_MATERIAL'?'good':c.situacao==='RECEBIDO'?'good':c.situacao==='NAO_RECEBIDO'?'bad':'unknown';}
function p047Modelo_(r){
  const tipos=new Set();if($('rOper').checked)tipos.add('OPERACIONAL');if($('rAdm').checked)tipos.add('ADMINISTRATIVA');
  if($('rSao').checked){tipos.add('SAO');tipos.add('NAO_VEICULAR');}
  const unidades=(r.unidades||[]).filter(u=>tipos.has(u.categoria));
  const selecionadas=new Set(unidades.map(u=>u.id));
  return {r,unidades,cobertura:(r.cobertura||[]).filter(c=>selecionadas.has(c.unidade)),
    pendentes:(r.pendentesAtuais||[]).filter(a=>selecionadas.has(a.unidade)),
    movimentacoesAtuais:(r.movimentacoesAtuais||[]).filter(a=>selecionadas.has(a.unidadeMapa)||selecionadas.has(a.destino)),
    movimentacoesHoje:(r.movimentacoesHoje||[]).filter(a=>selecionadas.has(a.origem)||selecionadas.has(a.destino)),
    oficiais:(r.oficiaisAtuais||[]).filter(a=>selecionadas.has(a.unidade)),
    historico:(r.alteracoes||[]).filter(a=>selecionadas.has(a.unidade)),
    resumo:$('rVisao').value==='RESUMO'};
}
/* Agrupa por unidade -> modalidade -> data civil (Brasília). A ordem das unidades
   vem do cadastro; em cada unidade, materiais precedem a viatura. */
function p047Grupos_(linhas,unidades){
  const grupos=[];
  for(const u of unidades){
    const daUnidade=linhas.filter(a=>a.unidade===u.id);
    if(!daUnidade.length)continue;
    const modalidades=[];
    for(const tipo of ['MATERIAIS','VIATURA']){
      const daModalidade=daUnidade.filter(a=>a.modalidade===tipo);
      if(!daModalidade.length)continue;
      const datas=new Map();
      for(const a of daModalidade){
        const d=p047Data_(a.quando),chave=d.chave||'SEM_DATA';
        if(!datas.has(chave))datas.set(chave,{chave,rotulo:d.rotulo,linhas:[]});
        datas.get(chave).linhas.push(a);
      }
      const dias=Array.from(datas.values()).sort((a,b)=>{
        if(a.chave==='SEM_DATA')return 1;if(b.chave==='SEM_DATA')return -1;
        return b.chave.localeCompare(a.chave);
      });
      modalidades.push({tipo,rotulo:p047Tipo_(tipo),dias});
    }
    if(modalidades.length)grupos.push({unidade:u.id,nome:u.nome,modalidades});
  }
  return grupos;
}
function p047CriarUnidade_(nome){
  const un=elt('div',null,'p047-unidade');un.append(elt('h4',nome));return un;
}
function p047CriarModalidade_(rotulo){
  const bloco=elt('div',null,'p047-modalidade');bloco.append(elt('div',rotulo,'p047-tipo'));return bloco;
}
function p047RenderOcorrencias_(root,titulo,linhas,unidades,detalhado,empty,oficial=false){
  const sec=elt('section',null,'p047-secao');sec.append(elt('h3',titulo));
  if(!linhas.length){sec.append(elt('p',empty,'muted'));root.append(sec);return;}
  p047Grupos_(linhas,unidades).forEach(g=>{
    const un=p047CriarUnidade_(g.nome);
    g.modalidades.forEach(mod=>{
      const bloco=p047CriarModalidade_(mod.rotulo);
      mod.dias.forEach(dia=>{
        if(dia.chave!=='SEM_DATA')bloco.append(elt('div','Registradas em '+dia.rotulo,'p047-data'));
        else bloco.append(elt('div',oficial?'Vigentes no mapa oficial':'Data não informada','p047-data'));
        dia.linhas.forEach(a=>{
          const item=elt('div',null,'p047-registro');
          item.append(elt('strong',p047NomeItem_(a)));
          item.append(elt('p',a.descricao||'Sem observação textual.'));
          if(detalhado){
            if(a.quantidade!==''&&a.quantidade!=null)item.append(elt('div','Quantidade encontrada: '+a.quantidade,'report-meta'));
            if(a.militar)item.append(elt('div','Recebedor: '+a.militar+(a.ala?' / '+a.ala:'')+(p047Hora_(a.quando)?' — '+p047Hora_(a.quando):''),'report-meta'));
            if(a.status)item.append(elt('div','Situação: '+a.status,'report-meta'));
          }
          bloco.append(item);
        });
      });un.append(bloco);
    });sec.append(un);
  });root.append(sec);
}
function p047Recebedores_(c){
  return Array.isArray(c.recebedores)&&c.recebedores.length?c.recebedores:
    (c.militar?[{militar:c.militar,ala:c.ala,quando:c.quando}]:[]);
}
function p047RenderRecebimentos_(root,m){
  const sec=elt('section',null,'p047-secao');sec.append(elt('h3','Situação dos recebimentos'));
  m.unidades.forEach(u=>{
    const lista=m.cobertura.filter(c=>c.unidade===u.id);
    if(!lista.length)return;
    const un=p047CriarUnidade_(u.nome);
    for(const tipo of ['MATERIAIS','VIATURA']){
      const c=lista.find(x=>x.modalidade===tipo);if(!c)continue;
      const bloco=p047CriarModalidade_(p047Tipo_(tipo));
      bloco.append(elt('div',p047Situacao_(c),'p047-situacao '+p047ClasseSituacao_(c)));
      if(c.situacao==='RECEBIDO'){
        if(m.resumo){
          bloco.append(elt('div','Último: '+(c.militar||'Não informado')+(c.ala?' / '+c.ala:'')+(p047Hora_(c.quando)?' — '+p047Hora_(c.quando):''),'report-meta'));
        }else{
          p047Recebedores_(c).forEach(rec=>{
            bloco.append(elt('div',(p047Hora_(rec.quando)?p047Hora_(rec.quando)+' — ':'')+(rec.militar||'Não informado')+(rec.ala?' / '+rec.ala:''),'report-meta'));
          });
        }
      }
      un.append(bloco);
    }sec.append(un);
  });root.append(sec);
}
function p055RenderRelatorioCBU_(root,m){
  // P056: apenas os lotes registrados hoje; a lista de deslocados atuais
  // continua disponível nas telas operacionais, sem repetição no CBU/PDF.
  const movimentos=m.movimentacoesHoje||[];
  if(!movimentos.length)return;
  const sec=elt('section',null,'p047-secao');sec.append(elt('h3','Movimentações temporárias de materiais'));
  movimentos.forEach(x=>{const dados=x.itens.map(it=>it.nome+' ('+it.grupo+')').join('; ');
    const box=elt('div',null,'p055Painel');
    box.append(elt('strong',x.origemNome+' → '+x.destinoNome),
      elt('div','Registrado: '+fmt(x.quando)+' • '+x.militar+' / '+x.ala,'p055Meta'),
      elt('p',dados),elt('p','Motivo: '+x.motivo));sec.append(box);});
  root.append(sec);
}
function v034RenderRelatorio(){
  const r=UI034.relatorio;if(!r)return;
  $('rDia').textContent=p047DataDia_(r.dia);
  $('p047AvisoCopia').textContent='';$('p047CopiaManual').classList.add('hidden');
  const m=p047Modelo_(r),root=$('reportConteudo');root.replaceChildren();
  if(!m.unidades.length){root.append(elt('p','Selecione ao menos uma categoria com unidades cadastradas.','muted'));return;}
  root.append(elt('h3',(m.resumo?'Resumo do CBU':'Extrato completo')+' — '+p047DataDia_(r.dia)));
  if(m.resumo){
    const nums=elt('div',null,'report-summary');
    for(const [quant,nome] of [[m.cobertura.filter(c=>c.situacao==='RECEBIDO').length,'Recebidos'],[m.cobertura.filter(c=>c.situacao==='NAO_RECEBIDO').length,'Faltantes'],[m.pendentes.length,'Pendências abertas']]){
      const b=elt('div',null,'report-stat');b.append(elt('b',quant),elt('span',nome));nums.append(b);
    }
    root.append(nums);
  }else root.append(elt('p','Inclui os recebimentos e as alterações registrados hoje, inclusive os rejeitados ou já encerrados.','muted'));
  p047RenderRecebimentos_(root,m);
  p055RenderRelatorioCBU_(root,m);
  if(!m.resumo){
    p047RenderOcorrencias_(root,'Alterações registradas hoje ('+m.historico.length+')',m.historico,m.unidades,true,'Nenhuma alteração registrada hoje.');
    p047RenderOcorrencias_(root,'Pendências atualmente abertas ('+m.pendentes.length+')',m.pendentes,m.unidades,false,'Nenhuma pendência aberta.');
    p047RenderOcorrencias_(root,'Alterações oficiais vigentes ('+m.oficiais.length+')',m.oficiais,m.unidades,false,'Nenhuma alteração oficial vigente.',true);
  }else{
    p047RenderOcorrencias_(root,'Alterações pendentes de aprovação ('+m.pendentes.length+')',m.pendentes,m.unidades,false,'Nenhuma alteração aguardando aprovação.');
    p047RenderOcorrencias_(root,'Alterações já aprovadas e ainda vigentes no mapa ('+m.oficiais.length+')',m.oficiais,m.unidades,false,'Nenhuma observação ou quantidade modificada vigente.',true);
    root.append(elt('p','Pendências abertas podem ser de hoje ou de dias anteriores. A aprovação não significa que a avaria foi solucionada.','muted'));
  }
  root.append(elt('p','Emitido em '+fmt(r.geradoEm)+' • Horário de Brasília • Consulta pública do QR Code','small'));
}
function p047LinhasOcorrencias_(titulo,linhas,unidades,detalhado,semItens,oficial=false){
  const texto=[titulo];
  if(!linhas.length)return [titulo,semItens];
  p047Grupos_(linhas,unidades).forEach(g=>{
    texto.push('',g.nome.toLocaleUpperCase('pt-BR'));
    g.modalidades.forEach(mod=>{
      texto.push('  '+mod.rotulo.toLocaleUpperCase('pt-BR'));
      mod.dias.forEach(dia=>{
        if(dia.chave!=='SEM_DATA')texto.push('    Registradas em '+dia.rotulo);
        else texto.push('    '+(oficial?'Vigentes no mapa oficial':'Data não informada'));
        dia.linhas.forEach(a=>{
          texto.push('    - '+p047NomeItem_(a));
          texto.push('      '+(a.descricao||'Sem observação textual.'));
          if(detalhado){
            if(a.quantidade!==''&&a.quantidade!=null)texto.push('      Quantidade encontrada: '+a.quantidade);
            if(a.militar)texto.push('      Recebedor: '+a.militar+(a.ala?' / '+a.ala:'')+(p047Hora_(a.quando)?' — '+p047Hora_(a.quando):''));
            if(a.status)texto.push('      Situação: '+a.status);
          }
        });
      });
    });
  });return texto;
}
function p047TextoRelatorio_(){
  const r=UI034.relatorio;if(!r)throw Error('Atualize o relatório antes de copiar.');
  const m=p047Modelo_(r);
  if(!m.unidades.length)throw Error('Selecione ao menos uma categoria de unidades.');
  const upper=v=>String(v||'').toLocaleUpperCase('pt-BR');
  // P050: separadores ASCII sobrevivem ao copiar/colar no WhatsApp.
  // A mesma linha separa o fim de uma unidade do inicio da proxima.
  const divisorUnidade='========================================';
  const divisorModalidade='----------------------------------------';
  const linhas=['RESUMO DO CBU — '+p047DataDia_(r.dia)];
  const grupos=p047Grupos_(m.pendentes,m.unidades);
  if(grupos.length)linhas.push('',divisorUnidade);
  for(const grupo of grupos){
    linhas.push('',upper(grupo.nome));
    grupo.modalidades.forEach((mod,i)=>{
      if(i>0)linhas.push('',divisorModalidade);
      linhas.push(upper(mod.rotulo));
      for(const dia of mod.dias){
        linhas.push(dia.chave==='SEM_DATA'?'DATA NÃO INFORMADA':'REGISTRADAS EM '+dia.rotulo);
        for(const a of dia.linhas){
          const nome=upper(p047NomeItem_(a)||'OCORRÊNCIA GERAL');
          const descricao=upper(a.descricao||'SEM OBSERVAÇÃO TEXTUAL.');
          linhas.push('', '- '+nome+':',descricao);
        }
      }
    });
    linhas.push('',divisorUnidade);
  }
  if(!grupos.length)linhas.push('','NENHUMA ALTERAÇÃO PENDENTE.');
  const sem=m.cobertura.filter(c=>c.modalidade==='MATERIAIS'&&c.situacao==='SEM_MATERIAL');
  if(sem.length){linhas.push('','UNIDADES SEM MATERIAL:');sem.forEach(c=>linhas.push('- '+upper(c.nome)+': SEM MATERIAL'));}
  if(m.movimentacoesHoje.length){
    linhas.push('','MOVIMENTAÇÕES TEMPORÁRIAS DE MATERIAIS:');
    m.movimentacoesHoje.forEach(x=>{linhas.push('',upper(x.origemNome)+' → '+upper(x.destinoNome)+' — '+fmt(x.quando));
      x.itens.forEach(it=>linhas.push('- '+upper(it.nome)+' | '+upper(it.grupo)));
      linhas.push('RESPONSÁVEL: '+upper(x.militar)+' / '+upper(x.ala),'MOTIVO: '+upper(x.motivo));});
  }
  linhas.push('','EMITIDO EM '+upper(fmt(r.geradoEm))+' — HORÁRIO DE BRASÍLIA.');
  return linhas.join('\n');
}
async function p047CopiarRelatorio(){
  const aviso=$('p047AvisoCopia'),painel=$('p047CopiaManual');
  painel.classList.add('hidden');aviso.textContent='';
  let texto;try{texto=p047TextoRelatorio_();}catch(e){aviso.textContent=e.message;return;}
  const botao=$('rCopiar');botao.disabled=true;
  try{
    let copiado=false;
    if(navigator.clipboard&&navigator.clipboard.writeText){
      try{await navigator.clipboard.writeText(texto);copiado=true;}catch(e){/* iframe pode bloquear clipboard */}
    }
    if(!copiado){
      const textarea=document.createElement('textarea');textarea.value=texto;
      textarea.style.position='fixed';textarea.style.top='0';textarea.style.left='0';textarea.style.opacity='0';
      document.body.append(textarea);textarea.focus();textarea.select();
      try{copiado=!!document.execCommand('copy');}catch(e){copiado=false;}
      textarea.remove();
    }
    if(copiado)aviso.textContent='Relatório copiado. Cole no documento ou mensagem do CBU.';
    else{
      $('p047TextoManual').value=texto;panelExibir_();
      aviso.textContent='A cópia automática foi bloqueada neste navegador. Selecione e copie o texto abaixo.';
    }
  }finally{botao.disabled=false;}
  function panelExibir_(){painel.classList.remove('hidden');}
}
$('btnInicio').onclick=()=>p038Navegar('inicio');
$('btnMateriais').onclick=()=>p038Navegar('materiais');
$('btnViatura').onclick=()=>p038Navegar('viatura');
$('btnRelatorio').onclick=()=>p038Navegar('relatorio');
$('hMateriais').onclick=()=>p038Navegar('materiais');
$('hViatura').onclick=()=>p038Navegar('viatura');
$('hRelatorio').onclick=()=>p038Navegar('relatorio');
$('hAdmin').onclick=()=>p038Navegar('admin');
$('hLinks').onclick=()=>p038Navegar('links');
$('btnLinks').onclick=()=>p038Navegar('links');
$('vUnit').onchange=()=>{if(UI034.excecoes.size&&!confirm('Descartar alterações não enviadas e trocar de viatura?')){$('vUnit').value=UI034.viewUnit||'';return;}UI034.excecoes.clear();UI034.confirmacoes={};App38.viaturaSeq++;UI034.base=null;p038DadosViatura(false);if($('vUnit').value)v034Iniciar();};
$('vEnviar').onclick=v034Enviar;
$('rAtualizar').onclick=v034CarregarRelatorio;
$('rCopiar').onclick=p047CopiarRelatorio;
$('p047SelecionarManual').onclick=()=>{$('p047TextoManual').focus();$('p047TextoManual').select();};
$('rExportar').onclick=()=>{if(!UI034.relatorio){alert('Atualize o relatório primeiro.');return;}window.print();};
['rOper','rAdm','rSao','rVisao'].forEach(id=>$(id).onchange=v034RenderRelatorio);
// Módulo iniciado após o P033 carregar os cadastros. Não altera o inicializador protegido.

// P036 — administração dos materiais (somente dentro do painel autenticado).
const C36={dados:null,id:null,seq:0};
const c36Field=(id)=>$(id).value;
async function c36Carregar(){
  const unidade=c36Field('cUnidade'),seq=++C36.seq;if(!unidade)return;
  C36.dados=null;$('cLista').replaceChildren();$('cInfo').textContent='Carregando o mapa selecionado...';
  const d=await apiCall('admin.catalogo',{token:UI.token,unidade});
  if(seq!==C36.seq||c36Field('cUnidade')!==unidade||App38.modo!=='admin')return;
  C36.dados=d;
    p048AdminKitsAtualizar();
    $('cInfo').textContent=d.itens.filter(x=>x.ativo).length+' materiais ativos • '+d.itens.filter(x=>x.ativo&&x.revisao==='REVISAR').length+' para revisão • mapa v'+d.versao.numero;
  $('cGrupoAtual').replaceChildren(...d.grupos.map(g=>option(g,g)));
  $('cGrupoRemover').replaceChildren(...d.grupos.map(g=>option(g,g)));
  $('cGrupo').replaceChildren(...d.grupos.map(g=>option(g,g)));
  c36Render();
}
function c36Render(){
  const root=$('cLista');root.replaceChildren();if(!C36.dados)return;
  const busca=c36Field('cBusca').toLocaleLowerCase('pt-BR').trim();
  const encontrados=C36.dados.itens.filter(x=>x.oculto!==true&&(nomeExibicao(x)+' '+x.nome+' '+x.grupo+' '+x.id).toLocaleLowerCase('pt-BR').includes(busca));
  let count=0;
  C36.dados.grupos.forEach(grupo=>{
    const itens=encontrados.filter(x=>x.grupo===grupo);if(!itens.length)return;
    const sec=elt('details',null,'c36-group');sec.open=true;
    sec.append(elt('summary',grupo+' — '+itens.length+' '+(itens.length===1?'material':'materiais')));
    itens.forEach(x=>{
      count++;
      const row=elt('div',null,'item'),info=elt('div');info.style.flex='1';
      const titulo=(x.quantidade===null||x.quantidade==='')?'':String(x.quantidade).padStart(2,'0')+' × ';
      info.append(elt('div',titulo+nomeExibicao(x),'itemName'));
      info.append(elt('div',(x.ativo?'Ativo':'Desativado')+(x.tipoControle==='CONSUMO'?' • Material de consumo':'')+(x.revisao==='REVISAR'?' • Revisão pendente':''),'muted'));
      const actions=elt('div');
      if(x.ativo){
        const edit=elt('button','Editar','light smallBtn');
        edit.disabled=C36.dados.pendentes.includes(x.id);
        edit.title=edit.disabled?'Analise a pendência antes de editar.':'';
        edit.onclick=()=>c36Abrir(x);actions.append(edit);
      }else{
        const ocultar=elt('button','Ocultar','danger smallBtn');
        ocultar.onclick=async()=>{
          if(!confirm('OCULTAR DEFINITIVAMENTE '+x.nome+' da lista administrativa? O material deve estar desativado; seus históricos e IDs serão preservados. Não haverá botão para reexibir.'))return;
          ocultar.disabled=true;
          try{
            await apiCall('admin.catalogoOcultar',{token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,id:x.id});
            await c36Carregar();msg('Material ocultado da Administração. Histórico preservado.','notice success');
          }catch(e){alert(e.message);ocultar.disabled=false;}
        };actions.append(ocultar);
      }
      const status=elt('button',x.ativo?'Desativar':'Reativar',x.ativo?'danger smallBtn':'light smallBtn');
      status.disabled=x.ativo&&C36.dados.pendentes.includes(x.id);
      status.title=status.disabled?'Analise a pendência antes de desativar.':'';
      status.onclick=async()=>{
        if(!confirm((x.ativo?'Desativar':'Reativar')+' este material? Uma nova versão será criada e o histórico será preservado.'))return;
        status.disabled=true;
        try{await apiCall('admin.catalogoStatus',{token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,id:x.id,ativar:!x.ativo});
          await c36Carregar();await inicio();msg('Cadastro atualizado e versão registrada.','notice success');}
        catch(e){alert(e.message);status.disabled=false;}
      };actions.append(status);row.append(info,actions);sec.append(row);
    });root.append(sec);
  });
  if(!count)root.append(elt('p','Nenhum material encontrado.','muted'));
}
/** P049 — só mostrar conjuntos ativos do compartimento físico selecionado.
 * O conjunto jamais pode pertencer a outro conjunto. Na mudança de área, o
 * vínculo anterior é descartado caso não exista naquele compartimento.
 * A lista de gerenciamento múltiplo de componentes P048 permanece intacta.
 */
function p049KitsDoCompartimento_(itens,grupo,itemId){
  return itens.filter(x=>x.ativo===true&&x.ehConjunto===true&&
    String(x.grupo)===String(grupo)&&String(x.id)!==String(itemId||''));
}
function p049AtualizarConjuntoPai_(preferido){
  if(!C36.dados)return;
  const ehKit=$('cEhConjunto').checked;
  const grupo=$('cGrupo').value,sel=$('cConjuntoPai');
  const antigo=preferido===undefined?sel.value:String(preferido||'');
  const kits=p049KitsDoCompartimento_(C36.dados.itens,grupo,C36.id);
  sel.replaceChildren(option('','Sem conjunto'),...kits.map(x=>option(x.id,x.nome)));
  sel.value=!ehKit&&kits.some(x=>String(x.id)===antigo)?antigo:'';
  sel.disabled=ehKit;
  $('cConjuntoPaiLinha').classList.toggle('hidden',ehKit||!kits.length);
  $('p049InstrucaoConjunto').classList.toggle('hidden',!ehKit);
}
$('cGrupo').onchange=()=>p049AtualizarConjuntoPai_();
/* P050: consumo exige opcao explicita; conjunto nao pode ser consumo. */
function p050AtualizarConsumo_(){
  const ehKit=$('cEhConjunto').checked;
  $('cConsumoLinha').classList.toggle('hidden',ehKit);
  if(ehKit)$('cConsumo').checked=false;
  const consumo=$('cConsumo').checked;
  $('cQuantidadeLinha').classList.toggle('hidden',consumo);
  $('cQuantidade').disabled=consumo;
  if(consumo)$('cQuantidade').value='';
}
$('cConsumo').onchange=p050AtualizarConsumo_;
$('cEhConjunto').onchange=()=>{p049AtualizarConjuntoPai_();p050AtualizarConsumo_();};
function c36Abrir(item){
  if(!C36.dados){alert('Abra primeiro o mapa de materiais.');return;}
  C36.id=item?item.id:null;
  $('cDialogTitulo').textContent=item?'Editar material':'Adicionar material';
  $('cOrigem').textContent=item?'Descrição de origem (preservada): '+(item.origem||'não informada'):'';
  $('cEhConjunto').checked=!!(item&&item.ehConjunto===true);
  $('cConsumo').checked=!!(item&&item.tipoControle==='CONSUMO');
  for(const [campo,val] of [['cNome',item?nomeSemPatrimonio(item.nome):''],['cGrupo',item?.grupo||C36.dados.grupos[0]||''],
    ['cQuantidade',item?.quantidade??''],['cMarca',item?.marca||''],['cModelo',item?.modelo||''],
    ['cTamanho',item?.tamanho||''],['cPatrimonio',item?.patrimonio||'']])$(campo).value=val;
  p049AtualizarConjuntoPai_(item&&item.conjuntoId||'');
  p050AtualizarConsumo_();
  $('p037FotoArea').classList.toggle('hidden',!item);if(item)p037CarregarFotos().catch(e=>alert(e.message));
  $('cDialog').showModal();
}
$('cadP036').addEventListener('toggle',async()=>{
  if(!$('cadP036').open)return;
  if(!$('cUnidade').options.length){
    const unidades=await apiCall('admin.unidadesListar',{token:UI.token});
    $('cUnidade').replaceChildren(...unidades.filter(u=>u.ativo&&u.materiais).map(u=>option(u.id,u.nome)));
  }
  try{await c36Carregar();}catch(e){alert(e.message);}
});
$('cUnidade').onchange=()=>c36Carregar().catch(e=>alert(e.message));
$('cBusca').oninput=c36Render;
$('cRecarregar').onclick=()=>c36Carregar().catch(e=>alert(e.message));
$('cNovo').onclick=()=>c36Abrir(null);
$('cCancelar').onclick=()=>$('cDialog').close();
$('cSalvar').onclick=async()=>{
  const b=$('cSalvar');b.disabled=true;
  try{
    if(!C36.dados)throw Error('Selecione uma unidade.');
    const dados={token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,id:C36.id||'',
      nome:c36Field('cNome'),grupo:c36Field('cGrupo'),quantidade:c36Field('cQuantidade'),marca:c36Field('cMarca'),
      modelo:c36Field('cModelo'),tamanho:c36Field('cTamanho'),patrimonio:c36Field('cPatrimonio'),
      revisado:true,ehConjunto:$('cEhConjunto').checked,consumo:$('cConsumo').checked,
      conjuntoId:$('cEhConjunto').checked?'':$('cConjuntoPai').value};
    // P049: não enviar componentesConjunto; composições textuais históricas
    // são preservadas pelo backend até eventual migração individual auditada.
    if(!confirm('Salvar este cadastro e publicar imediatamente uma nova versão do mapa de '+C36.dados.unidade+'?'))return;
    await apiCall('admin.catalogoSalvar',dados);$('cDialog').close();
    await c36Carregar();await inicio();msg('Material salvo. Nova versão do mapa registrada.','notice success');
  }catch(e){alert(e.message);}finally{b.disabled=false;}
};
$('cRenomear').onclick=async()=>{
  if(!C36.dados)return;
  const antigo=c36Field('cGrupoAtual'),novo=c36Field('cGrupoNovo');
  if(!novo.trim())return alert('Informe o novo nome do compartimento.');
  if(!confirm('Renomear '+antigo+' para '+novo+' em TODOS os materiais ativos deste compartimento e publicar uma nova versão?'))return;
  const b=$('cRenomear');b.disabled=true;
  try{await apiCall('admin.catalogoGrupo',{token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,antigo,novo});
    $('cGrupoNovo').value='';await c36Carregar();await inicio();msg('Compartimento atualizado e histórico preservado.','notice success');
  }catch(e){alert(e.message);}finally{b.disabled=false;}
};

$('cCriarGrupo').onclick=async()=>{
  if(!C36.dados)return;
  const nome=c36Field('cGrupoCriar').trim();if(!nome)return alert('Informe o nome do novo compartimento.');
  if(!confirm('Adicionar o compartimento "'+nome+'" a '+C36.dados.unidade+'?'))return;
  const b=$('cCriarGrupo');b.disabled=true;
  try{await apiCall('admin.catalogoGrupoCriar',{token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,nome});
    $('cGrupoCriar').value='';await c36Carregar();msg('Compartimento criado. Você já pode associar materiais.','notice success');}
  catch(e){alert(e.message);}finally{b.disabled=false;}
};
$('cRemoverGrupo').onclick=async()=>{
  if(!C36.dados)return;
  const nome=c36Field('cGrupoRemover');
  if(!confirm('Remover o compartimento vazio "'+nome+'"? A remoção não é permitida se houver materiais vinculados.'))return;
  const b=$('cRemoverGrupo');b.disabled=true;
  try{await apiCall('admin.catalogoGrupoRemover',{token:UI.token,unidade:C36.dados.unidade,versaoId:C36.dados.versao.id,nome});
    await c36Carregar();msg('Compartimento vazio removido.','notice success');}
  catch(e){alert(e.message);}finally{b.disabled=false;}
};


// P037 — unidades dinâmicas e gestão separada de fotografias.
let p037EditId='',p037Preview=null;
function p056RenderOrdemUnidades_(lista){
  const box=$('p056OrdemLista');box.replaceChildren();
  const visiveis=lista.filter(u=>u.oculto!==true);
  const assinatura=visiveis.map(u=>u.id).join('|');
  visiveis.forEach((u,i)=>{
    const linha=elt('div',null,'p056OrdemItem');
    const titulo=elt('span',(i+1)+'. '+u.nome+(u.ativo?'':' (desativada)'));
    const acoes=elt('div',null,'p056OrdemAcoes');
    for(const [direcao,texto,rotulo,bloqueado] of [[-1,'↑','Mover '+u.nome+' para cima',i===0],[1,'↓','Mover '+u.nome+' para baixo',i===visiveis.length-1]]){
      const bt=elt('button',texto,'light smallBtn');bt.type='button';bt.title=rotulo;bt.setAttribute('aria-label',rotulo);bt.disabled=bloqueado;
      bt.onclick=async()=>{bt.disabled=true;
        try{await apiCall('admin.unidadesMover',{token:UI.token,id:u.id,direcao,assinatura});
          App38.opcoes=null;await p037RecarregarUnidades();}
        catch(e){alert(e.message);bt.disabled=false;}};
      acoes.append(bt);
    }
    linha.append(titulo,acoes);box.append(linha);
  });
}
async function p037RecarregarUnidades(){
  const lista=await apiCall('admin.unidadesListar',{token:UI.token});const box=$('p037UnidadesLista');box.replaceChildren();
  p056RenderOrdemUnidades_(lista);
  lista.filter(u=>u.oculto!==true).forEach(u=>{const row=elt('div',null,'item');const txt=elt('div');txt.style.flex='1';
    txt.append(elt('strong',u.nome),elt('div',u.categoria+' • '+(u.ativo?(u.disponivel===false?'Temporariamente indisponível':'Em operação'):'Desativada'),'muted'));
    const btn=elt('button',u.ativo?'Editar':'Ocultar',u.ativo?'light smallBtn':'danger smallBtn');
    if(u.ativo)btn.onclick=()=>{p037EditId=u.id;$('p037NomeUnidade').value=u.nome;
      $('p037Categoria').value=u.categoria;$('p037Categoria').disabled=false;
      $('p037SalvarUnidade').textContent='Salvar alterações';};
    else btn.onclick=async()=>{
      if(!confirm('OCULTAR DEFINITIVAMENTE '+u.nome+' da lista administrativa? Nome, ID e histórico continuarão preservados. Não haverá botão para reexibir.'))return;
      btn.disabled=true;
      try{await apiCall('admin.unidadesOcultar',{token:UI.token,id:u.id});
        if(p037EditId===u.id)$('p037CancelarUnidade').click();
        await p037RecarregarUnidades();App38.opcoes=null;$('cUnidade').replaceChildren();
        msg('Unidade ocultada da Administração. Histórico preservado.','notice success');
      }catch(e){alert(e.message);btn.disabled=false;}
    };
    const on=elt('button',u.ativo?'Desativar':'Reativar',u.ativo?'danger smallBtn':'light smallBtn');
    on.onclick=async()=>{if(!confirm((u.ativo?'Desativar':'Reativar')+' '+u.nome+'? Os históricos serão mantidos.'))return;
      try{await apiCall('admin.unidadesStatus',{token:UI.token,id:u.id,ativo:!u.ativo});await p037RecarregarUnidades();App38.opcoes=null;{const ativos=(await apiCall('admin.unidadesListar',{token:UI.token})).filter(x=>x.ativo&&x.materiais);if(ativos.length)$('unit').value=ativos[0].id;}await inicio();}catch(e){alert(e.message);}};
    if(u.ativo){const situ=elt('button',u.disponivel===false?'Voltar à operação':'Indisponível temporariamente','light smallBtn');situ.type='button';
      situ.onclick=async()=>{const proxima=u.disponivel===false?'OPERACAO':'INDISPONIVEL';
        const motivo=proxima==='INDISPONIVEL'?prompt('Motivo da indisponibilidade temporária (obrigatório):'):'';
        if(motivo===null||(proxima==='INDISPONIVEL'&&!motivo.trim()))return;
        if(!confirm('Alterar situação operacional de '+u.nome+'?'))return;
        try{await apiCall('admin.unidadeSituacao',{token:UI.token,unidade:u.id,situacao:proxima,motivo});
          App38.opcoes=null;await p037RecarregarUnidades();msg('Situação operacional atualizada.','notice success');}
        catch(e){alert(e.message);}};row.append(situ);}
    row.append(txt,btn,on);box.append(row);});
  if(!lista.some(u=>u.oculto!==true))box.append(elt('div','Nenhuma unidade visível.','muted'));
}
$('p037Unidades').addEventListener('toggle',()=>{if($('p037Unidades').open)p037RecarregarUnidades().catch(e=>alert(e.message));});
$('p037CancelarUnidade').onclick=()=>{p037EditId='';$('p037NomeUnidade').value='';$('p037Categoria').disabled=false;$('p037SalvarUnidade').textContent='Adicionar unidade';};
$('p037SalvarUnidade').onclick=async()=>{
 const nome=$('p037NomeUnidade').value.trim(),categoria=$('p037Categoria').value;if(!nome)return alert('Informe o nome.');
 if(!confirm((p037EditId?'Salvar edição':'Cadastrar nova unidade')+' '+nome+'?'))return;
 try{await apiCall('admin.unidadesSalvar',{token:UI.token,id:p037EditId,nome,categoria});$('p037CancelarUnidade').click();await p037RecarregarUnidades();App38.opcoes=null;await inicio();
   $('cUnidade').replaceChildren();msg('Cadastro da unidade salvo.','notice success');}catch(e){alert(e.message);}
};
async function p037CarregarFotos(){
 if(!C36.dados||!C36.id)return;
 const p={token:UI.token,unidade:C36.dados.unidade,itemId:C36.id};
 const res=await apiCall('admin.fotosMaterial',p),box=$('p037FotoAtual');box.replaceChildren();
 if(res.oficial){const b=elt('button','Ver foto oficial','light smallBtn');b.onclick=()=>p037Exibir(res.oficial.id,box,'oficial');box.append(b);
  box.append(elt('div','Foto oficial cadastrada em '+fmt(res.oficial.criadoEm),'muted'));}
 else box.append(elt('div','Este material ainda não possui foto oficial.','muted'));
 const anexos=$('p037AnexosMaterial');anexos.replaceChildren();
 if(res.anexos.length)anexos.append(elt('h3','Fotos enviadas pelos militares'));
 res.anexos.forEach(f=>{const row=elt('div',null,'bar');const a=elt('span',fmt(f.criadoEm),'muted');
   const dl=elt('button','Baixar','light smallBtn');dl.onclick=()=>p037Download(f.id,'evidencia');
   const usar=elt('button','Usar como foto oficial','smallBtn');usar.onclick=async()=>{
     if(!confirm('Copiar esta evidência para a pasta de fotos oficiais? A foto anterior ficará preservada.'))return;
     try{await apiCall('admin.fotoOficialDeAnexo',{token:UI.token,unidade:C36.dados.unidade,itemId:C36.id,versaoId:C36.dados.versao.id,anexoId:f.id});
       await c36Carregar();await inicio();await p037CarregarFotos();}catch(e){alert(e.message);}};
   row.append(a,dl,usar);anexos.append(row);});
}
async function p037Exibir(id,box,tipo){try{const r=await apiCall('admin.fotoAbrir',{token:UI.token,id,tipo});const i=elt('img',null,'photo');i.src=r.dataUri;box.append(i);}catch(e){alert(e.message);}}
async function p037Download(id,tipo){try{const r=await apiCall('admin.fotoAbrir',{token:UI.token,id,tipo});const a=document.createElement('a');
 a.href=r.dataUri;a.download='mapa-carga-'+tipo+'-'+id+'.jpg';document.body.append(a);a.click();a.remove();}catch(e){alert(e.message);}}
$('p037EnviarFoto').onclick=async()=>{
 const file=$('p037NovoArquivo').files[0];if(!file)return alert('Escolha uma foto.');
 if(!C36.id)return alert('Salve o material antes de adicionar foto.');
 if(!confirm('Publicar nova foto oficial e criar versão do mapa?'))return;
 const b=$('p037EnviarFoto');b.disabled=true;
 try{const foto=await comprimirFoto(file);
   await apiCall('admin.fotoOficialSalvar',{token:UI.token,unidade:C36.dados.unidade,itemId:C36.id,versaoId:C36.dados.versao.id,foto});
   $('p037NovoArquivo').value='';await c36Carregar();await inicio();await p037CarregarFotos();
   msg('Foto oficial salva. Versão do mapa atualizada.','notice success');
 }catch(e){alert(e.message);}finally{b.disabled=false;}
};
$('p037PreverLimpeza').onclick=async()=>{try{p037Preview=await apiCall('admin.fotosLimpezaPrevia',{token:UI.token});
 $('p037LimpezaInfo').textContent=p037Preview.total+' foto(s) elegíveis, de ocorrências encerradas há pelo menos 180 dias. Serão movidas para a lixeira do Drive; para liberar armazenamento é necessário esvaziar a lixeira manualmente. Fotos históricas descartadas deixam de poder ser visualizadas.';
 $('p037ExecutarLimpeza').disabled=!p037Preview.total;
 }catch(e){alert(e.message);}};
$('p037ExecutarLimpeza').onclick=async()=>{
 if(!p037Preview||!p037Preview.total)return;
 const frase=prompt('Operação sensível. Digite exatamente MOVER EVIDENCIAS PARA LIXEIRA para confirmar:');
 if(frase!=='MOVER EVIDENCIAS PARA LIXEIRA')return;
 try{const r=await apiCall('admin.fotosLimpezaExecutar',{token:UI.token,previewId:p037Preview.previewId,confirmacao:frase});
   p037Preview=null;$('p037ExecutarLimpeza').disabled=true;
   $('p037LimpezaInfo').textContent=r.movidas+' foto(s) movidas para a lixeira. Histórico textual mantido. Outras fotos elegíveis podem exigir nova prévia.';
 }catch(e){alert(e.message);}
};


// P039 — Gestão segura de militares e alas; IDs imutáveis e histórico preservado.
const P39={dados:null,seq:0};
async function p039Carregar(){
  if(!UI.token||App38.modo!=='admin'||!$('p039Pessoas').open)return;
  const seq=++P39.seq;
  $('p039ListaMilitares').replaceChildren(elt('p','Carregando militares...','muted'));
  $('p039ListaAlas').replaceChildren(elt('p','Carregando alas...','muted'));
  try{
    const d=await apiCall('admin.pessoasListar',{token:UI.token});
    if(seq!==P39.seq||App38.modo!=='admin'||!$('p039Pessoas').open)return;
    P39.dados=d;p039Render();
  }catch(e){
    if(seq!==P39.seq)return;
    $('p039ListaMilitares').replaceChildren(elt('p','Erro ao carregar: '+e.message,'notice error'));
    $('p039ListaAlas').replaceChildren();
  }
}
function p039Render(){
  if(!P39.dados)return;
  const filtro=$('p039Busca').value.trim().toLocaleLowerCase('pt-BR');
  for(const [tipo,id,lista] of [['MILITARES','p039ListaMilitares',P39.dados.militares],['ALAS','p039ListaAlas',P39.dados.alas]]){
    const box=$(id);box.replaceChildren();
    const visiveis=lista.filter(x=>x.oculto!==true&&(tipo==='ALAS'||x.nome.toLocaleLowerCase('pt-BR').includes(filtro)));
    const ativos=lista.filter(x=>x.ativo).length;
    box.append(elt('p',ativos+' ativos de '+lista.filter(x=>x.oculto!==true).length+' cadastros visíveis','muted'));
    visiveis.forEach(x=>{
      const row=elt('div',null,'item'),info=elt('div');info.style.flex='1';
      info.append(elt('strong',(tipo==='MILITARES'?(String(x.ordem).padStart(2,'0')+' · '):'')+x.nome),elt('div',x.ativo?'Ativo':'Inativo','muted'));
      const actions=elt('div',null,'bar');
      const editar=elt('button',x.ativo?'Editar':'Ocultar',x.ativo?'light smallBtn':'danger smallBtn');
      if(!x.ativo)editar.onclick=async()=>{
        if(!confirm('OCULTAR DEFINITIVAMENTE '+x.nome+' da Administração? Nome, ID e histórico permanecem preservados. Não haverá botão para reexibir.'))return;
        editar.disabled=true;
        try{await apiCall('admin.pessoasOcultar',{token:UI.token,tipo,id:x.id,esperadoNome:x.nome,esperadoAtivo:false});
          App38.opcoes=null;await p039Carregar();
          msg('Cadastro ocultado da Administração. Histórico preservado.','notice success');
        }catch(e){alert(e.message);editar.disabled=false;}
      };
      else editar.onclick=async()=>{
        const nome=prompt('Corrigir nome de '+x.nome+':',x.nome);
        if(nome===null||nome.trim()===x.nome)return;
        if(!nome.trim())return alert('Informe um nome válido.');
        if(!confirm('Corrigir para "'+nome.trim()+'"? Os recebimentos antigos manterão os nomes originais.'))return;
        editar.disabled=true;
        try{await apiCall('admin.pessoasEditar',{token:UI.token,tipo,id:x.id,nome,esperadoNome:x.nome,esperadoAtivo:x.ativo});
          App38.opcoes=null;await p039Carregar();msg('Nome corrigido, sem alterar os recebimentos históricos.','notice success');}
        catch(e){alert(e.message);editar.disabled=false;}
      };
      const status=elt('button',x.ativo?'Desativar':'Reativar',x.ativo?'danger smallBtn':'light smallBtn');
      status.onclick=async()=>{
        if(!confirm((x.ativo?'Desativar':'Reativar')+' '+x.nome+'? O histórico será preservado.'))return;
        status.disabled=true;
        try{await apiCall('admin.pessoasStatus',{token:UI.token,tipo,id:x.id,ativo:!x.ativo,esperadoNome:x.nome,esperadoAtivo:x.ativo});
          App38.opcoes=null;await p039Carregar();msg('Situação cadastral atualizada.','notice success');}
        catch(e){alert(e.message);status.disabled=false;}
      };
      if(tipo==='MILITARES'&&x.ativo){
        const ordenar=elt('button','Alterar posição','light smallBtn');
        ordenar.onclick=async()=>{
          const raw=prompt('Nova posição de antiguidade para '+x.nome+' (1 a '+lista.length+'): ',String(x.ordem));
          if(raw===null)return;
          if(!/^\d+$/.test(raw.trim())||Number(raw)<1||Number(raw)>lista.length){alert('Informe uma posição válida.');return;}
          const pos=Number(raw);if(pos===x.ordem)return;
          if(!confirm('Mover '+x.nome+' da posição '+x.ordem+' para '+pos+'? Os demais serão renumerados automaticamente.'))return;
          ordenar.disabled=true;
          try{await apiCall('admin.militaresMover',{token:UI.token,id:x.id,posicao:pos,assinatura:P39.dados.assinatura});
            App38.opcoes=null;await p039Carregar();msg('Ordem de antiguidade atualizada.','notice success');}
          catch(e){alert(e.message);ordenar.disabled=false;}
        };
        actions.append(ordenar);
      }
      actions.append(editar,status);row.append(info,actions);box.append(row);
    });
    if(!visiveis.length)box.append(elt('p','Nenhum registro encontrado.','muted'));
  }
}
$('p039Pessoas').addEventListener('toggle',()=>{if($('p039Pessoas').open)p039Carregar();else P39.seq++;});
$('p039Atualizar').onclick=()=>p039Carregar();
$('p039Busca').oninput=p039Render;


// P040 — relatório histórico restrito à Administração; preserva relatório diário público.
const P40={relatorio:null,seq:0};
function p040OpcaoLista(unidadesAdmin,pessoasAdmin){
  const unidades=unidadesAdmin||[];
  const sel=$('p040Unidade'),prev=sel.value;
  sel.replaceChildren(option('','Todas as unidades'),...unidades.map(u=>option(u.id,u.nome)));
  if(unidades.some(u=>u.id===prev))sel.value=prev;
  const alas=pessoasAdmin&&pessoasAdmin.alas?pessoasAdmin.alas:[];
  const ala=$('p040Ala'),ant=ala.value;
  ala.replaceChildren(option('','Todas as alas'),...alas.map(x=>option(x.id,x.nome)));
  if(alas.some(a=>a.id===ant))ala.value=ant;
}
async function p040CarregarFiltro(){
  if(!UI.token||App38.modo!=='admin')return;
  try{const res=await Promise.all([apiCall('admin.unidadesListar',{token:UI.token}),apiCall('admin.pessoasListar',{token:UI.token})]);p040OpcaoLista(res[0],res[1]);}catch(e){$('p040Saida').replaceChildren(elt('p',e.message,'notice error'));}
}
function p040Titulo(s){const h=elt('h3',s);h.style.marginTop='20px';return h;}
function p040Linha(s,meta,desc){
  const d=elt('div',null,'p040-rec');d.append(elt('strong',s));
  if(desc)d.append(elt('p',desc));if(meta)d.append(elt('small',meta));return d;
}
function p040MontarRelatorio(r){
  const root=$('p040Saida');root.replaceChildren();
  const nomeUn=new Map(r.unidades.map(u=>[u.id,u.nome]));
  const labelUn=id=>nomeUn.get(id)||id;
  root.append(p040Titulo('Relatório histórico — '+r.inicio.split('-').reverse().join('/')+' a '+r.fim.split('-').reverse().join('/')));
  if(r.inicioHistorico)root.append(elt('p','Novo início operacional em '+fmt(r.inicioHistorico)+'. Eventos anteriores estão preservados na planilha, mas não aparecem neste relatório. Pendências que já estavam abertas foram mantidas como situação inicial.','muted'));
  root.append(elt('p','Recebimentos: '+r.recebimentos.length+' • Alterações registradas: '+r.alteracoes.length+' • Decisões no período: '+r.decisoes.length,'muted'));
  root.append(elt('p','Situação das alterações exibida na data de emissão, não necessariamente na data do recebimento. Não se presume falta de recebimento para unidades criadas durante o período.','muted'));
  root.append(p040Titulo('Quadro por unidade e modalidade'));
  const tab=elt('table',null,'p040-tab'),h=elt('tr');['Unidade','Modalidade','Recebimentos','Alterações'].forEach(x=>h.append(elt('th',x)));tab.append(h);
  r.resumo.forEach(x=>{const row=elt('tr');[labelUn(x.unidade),x.modalidade==='VIATURA'?'Viatura':'Materiais',x.recebimentos,x.alteracoes].forEach(v=>row.append(elt('td',v)));tab.append(row);});
  root.append(tab);
  root.append(p040Titulo('Recebimentos ('+r.recebimentos.length+')'));
  if(!r.recebimentos.length)root.append(elt('p','Nenhum recebimento registrado no período.','muted'));
  r.recebimentos.forEach(x=>root.append(p040Linha(labelUn(x.unidade)+' · '+(x.modalidade==='VIATURA'?'Viatura':'Materiais'),x.militar+' / '+x.ala+' — '+fmt(x.quando),'')));
  root.append(p040Titulo('Alterações registradas ('+r.alteracoes.length+')'));
  if(!r.alteracoes.length)root.append(elt('p','Nenhuma alteração registrada no período.','muted'));
  r.alteracoes.forEach(x=>{
    const d=p040Linha(labelUn(x.unidade)+' · '+(x.modalidade==='VIATURA'?'Viatura':'Materiais')+' · '+(x.modalidade==='VIATURA'?p043r1NomeItemViatura_(x.item):x.item),
      (x.marco?'Pendência preservada no novo início • Registro original em '+fmt(x.criadoOriginal)+' • ':'Recebedor: '+x.militar+' / '+x.ala+' — ')+fmt(x.quando)+' • Situação '+(x.marco?'no início':'atual')+': '+x.status+
      (x.decisaoEm?' • Decisão: '+fmt(x.decisaoEm):''),x.descricao);
    if(x.quantidade!==''&&x.quantidade!==null&&x.quantidade!==undefined)d.append(elt('small','Quantidade encontrada: '+x.quantidade));
    if(x.fotos.length){const info=elt('small',x.fotos.length+' fotografia(s) vinculada(s)');d.append(info);
      x.fotos.forEach(f=>{const bt=elt('button','Ver foto','light smallBtn');bt.type='button';bt.classList.add('hide-print');bt.style.margin='5px 5px 0 0';bt.onclick=async()=>{
        bt.disabled=true;try{const res=await apiCall(f.tipo==='VIATURA'?'admin.fotoViatura':'admin.foto',{token:UI.token,id:f.id});
          const img=elt('img',null,'photo');img.src=res.dataUri;img.alt='Fotografia histórica da alteração';d.append(img);bt.remove();}
        catch(e){alert(e.message);bt.disabled=false;}
      };d.append(bt);});}
    root.append(d);
  });
  root.append(p040Titulo('Decisões administrativas tomadas no período ('+r.decisoes.length+')'));
  if(!r.decisoes.length)root.append(elt('p','Nenhuma aprovação ou rejeição no período.','muted'));
  r.decisoes.forEach(x=>root.append(p040Linha(labelUn(x.unidade)+' · '+(x.modalidade==='VIATURA'?p043r1NomeItemViatura_(x.item):x.item),fmt(x.quando)+' • '+x.modalidade+' • '+x.status,x.descricao)));
  root.append(p040Titulo('Movimentações temporárias no período ('+(r.movimentacoes||[]).length+')'));
  (r.movimentacoes||[]).forEach(x=>root.append(p040Linha(labelUn(x.origem)+' → '+labelUn(x.destino),
    fmt(x.quando)+' • '+x.militar+' / '+x.ala,x.itens.map(it=>it.nome+' ('+it.grupo+')').join('; ')+' • '+x.motivo)));
  root.append(p040Titulo('Mudanças de situação no período ('+(r.situacoes||[]).length+')'));
  (r.situacoes||[]).forEach(x=>root.append(p040Linha(labelUn(x.unidade)+' — '+(x.situacao_nova==='INDISPONIVEL'?'Temporariamente indisponível':'Em operação'),
    fmt(x.criado_em)+' • '+x.militar_nome+' / '+x.ala_nome,x.motivo)));
  if((r.semMaterialDias||[]).length){root.append(p040Titulo('Dias com mapa sem material (situação histórica conservadora)'));
    r.semMaterialDias.forEach(x=>root.append(p040Linha(labelUn(x.unidade)+' — Sem material',
      p047Data_(x.dia+'T12:00:00-03:00').rotulo+' • Mapa sem itens ativos ou movimentações recebidas.','')));}
  root.append(elt('p','Emitido em '+fmt(r.geradoEm)+' • Uso administrativo — fotografias visíveis apenas após autenticação.','muted'));
}
async function p040Consultar(){
  if(!UI.token)return alert('Entre na Administração.');
  const p={token:UI.token,inicio:$('p040Inicio').value,fim:$('p040Fim').value,unidade:$('p040Unidade').value,alaId:$('p040Ala').value};
  if(!p.inicio||!p.fim)return alert('Informe as duas datas.');
  const seq=++P40.seq;$('p040Imprimir').disabled=true;P40.relatorio=null;
  $('p040Saida').replaceChildren(elt('p','Consultando histórico...','muted'));
  try{const r=await apiCall('admin.relatorioPeriodo',p);if(seq!==P40.seq||App38.modo!=='admin')return;
    P40.relatorio=r;p040MontarRelatorio(r);$('p040Imprimir').disabled=false;}
  catch(e){if(seq===P40.seq)$('p040Saida').replaceChildren(elt('p',e.message,'notice error'));}
}
$('p040RelatorioAdmin').addEventListener('toggle',()=>{if($('p040RelatorioAdmin').open)p040CarregarFiltro();else P40.seq++;});
$('p040Consultar').onclick=p040Consultar;
$('p040Imprimir').onclick=()=>{if(!P40.relatorio)return;document.body.classList.add('p040-print');window.print();};
window.addEventListener('afterprint',()=>document.body.classList.remove('p040-print'));

(function(){
 const now=new Date(),d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const start=new Date(d);start.setDate(d.getDate()-6);
 const fmtDate=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
 $('p040Inicio').value=fmtDate(start);$('p040Fim').value=fmtDate(d);
})();

function p048RenderGerais(mod,abertas,oficiais){
  const id=mod==='MATERIAIS'?'p048GeraisM':'p048GeraisV',root=$(id);if(!root)return;root.replaceChildren();
  if(oficiais.length){const tit=elt('strong','Alterações gerais oficiais vigentes');root.append(tit);
    oficiais.forEach(g=>root.append(elt('div',g.texto,'p048Off')));}
  abertas.forEach(g=>{
    const div=elt('div',null,'p048Geral p048GeralLinha');div.dataset.id=g.id;div.dataset.atualizado=g.atualizadoEm;
    div.append(elt('strong','Ocorrência geral pendente'),elt('div','Registrada em '+fmt(g.quando),'muted'));
    const txt=elt('textarea');txt.value=g.texto;txt.maxLength=1000;div.append(txt);
    const sel=elt('select');sel.append(option('NENHUMA','Sem mudança nesta ocorrência'),
      option('ATUALIZAR','Atualizar texto para o próximo plantão'),option('RESOLVER','Pendência resolvida'));
    div.append(sel);
    const just=elt('textarea');just.placeholder='Explique como a ocorrência foi resolvida *';just.maxLength=1000;
    just.classList.add('hidden');div.append(just);
    sel.onchange=()=>just.classList.toggle('hidden',sel.value!=='RESOLVER');
    txt.oninput=()=>{if(sel.value==='NENHUMA')sel.value='ATUALIZAR';};
    div.dataset.textoOriginal=g.texto;div._p048={sel,txt,just};root.append(div);
  });
  const add=elt('div',null,'p048Geral'),t=elt('textarea');t.maxLength=1000;t.placeholder='Descreva uma nova ocorrência que não consta do mapa...';
  const bt=elt('button','Adicionar ocorrência geral','light smallBtn');bt.type='button';
  const drafts=elt('div');const novos=mod==='MATERIAIS'?UI048.novasM:UI048.novasV;
  const redesenhar=()=>{drafts.replaceChildren();novos.forEach((x,i)=>{
    const row=elt('div',null,'p048Anterior'),d=elt('div',x),rm=elt('button','Retirar','danger smallBtn');
    rm.type='button';rm.onclick=()=>{novos.splice(i,1);redesenhar();};row.append(d,rm);drafts.append(row);});};
  bt.onclick=()=>{const v=t.value.trim();if(!v)return alert('Descreva a ocorrência antes de adicionar.');
    if(novos.length>=5)return alert('Máximo de cinco novas ocorrências por recebimento.');
    novos.push(v);t.value='';redesenhar();};
  add.append(t,bt,drafts);root.append(add);redesenhar();
}
function p048ColetarGerais(mod){
  const root=$(mod==='MATERIAIS'?'p048GeraisM':'p048GeraisV'),lista=[];
  root.querySelectorAll('.p048GeralLinha').forEach(d=>{
    const x=d._p048;if(!x||x.sel.value==='NENHUMA')return;
    const texto=x.sel.value==='RESOLVER'?x.just.value.trim():x.txt.value.trim();
    if(!texto)throw Error(x.sel.value==='RESOLVER'?'Justifique a solução da ocorrência geral.':'Informe o texto atualizado da ocorrência geral.');
    lista.push({id:d.dataset.id,acao:x.sel.value,texto,atualizadoEm:d.dataset.atualizado});
  });
  (mod==='MATERIAIS'?UI048.novasM:UI048.novasV).forEach(texto=>lista.push({id:'',acao:'CRIAR',texto}));
  return lista;
}
async function p048AdminGeraisCarregar(){
  const box=$('p048AdminGerais');if(!box||!UI.token)return;
  try{const dados=await apiCall('admin.gerais',{token:UI.token});
    $('p053r3GeraisResumo').textContent='Ocorrências gerais — Administração ('+dados.pendentes.length+' pendentes)';
    const todas=[...dados.pendentes.map(g=>({...g,_oficial:false})),...dados.oficiais.map(g=>({...g,_oficial:true}))];
    const incluir=p054AgruparUnidades_(box,todas,g=>g.unidade,g=>g.nomeUnidade,lista=>lista.filter(x=>!x._oficial).length+' pendente(s) • '+lista.filter(x=>x._oficial).length+' oficial(is)');
    if(!todas.length)box.append(elt('p','Nenhuma ocorrência geral aguardando análise.','muted'));
    for(const [lista,oficial] of [[dados.pendentes,false],[dados.oficiais,true]]){
      lista.forEach(g=>{
        const div=elt('div',null,'p048Geral');div.append(elt('strong',(oficial?'Oficial':'Pendente')+' · '+g.modalidade));
        const t=elt('textarea');t.value=g.texto;t.maxLength=1000;
        if(oficial)t.readOnly=true;
        const info=elt('p',g.militar+' / '+g.ala+' — '+fmt(g.quando),'muted');div.append(info,t);
        const actions=elt('div',null,'bar');
        const executar=async(acao)=>{
          const observacao=acao==='APROVAR'?t.value:prompt(acao==='ENCERRAR'?'Justifique o encerramento da ocorrência oficial:':'Justifique a rejeição:');
          if(observacao===null)return;
          if(!String(observacao).trim())return alert('Preencha a justificativa ou texto oficial.');
          if(!confirm(acao+' ocorrência geral de '+g.nomeUnidade+'? A decisão será auditada.'))return;
          try{await apiCall('admin.geraisDecidir',{token:UI.token,id:g.id,acao,observacao,atualizadoEm:g.atualizadoEm});
            await p048AdminGeraisCarregar();msg('Ocorrência geral atualizada.','notice success');}
          catch(e){alert(e.message);}
        };
        if(!oficial){const apro=elt('button','Aprovar e incorporar ao mapa','smallBtn');apro.onclick=()=>executar('APROVAR');
          const rejeitar=elt('button','Rejeitar','danger smallBtn');rejeitar.onclick=()=>executar('REJEITAR');actions.append(apro,rejeitar);}
        else {const enc=elt('button','Encerrar observação oficial','danger smallBtn');enc.onclick=()=>executar('ENCERRAR');actions.append(enc);}
        div.append(actions);incluir(g,div);
      });
    }
  }catch(e){box.append(elt('p','Não foi possível carregar ocorrências gerais: '+e.message,'notice error'));}
}
function p048AdminKitsAtualizar(){
  if(!C36.dados)return;
  const sel=$('p048KitEscolher'),antes=sel.value;
  const kits=C36.dados.itens.filter(i=>i.ativo&&i.ehConjunto);
  sel.replaceChildren(option('','Selecione o conjunto...'),...kits.map(x=>option(x.id,x.nome)));
  if(kits.some(x=>x.id===antes))sel.value=antes;
  p048AdminKitListar();
}
function p048AdminKitListar(){
  const root=$('p048KitLista');root.replaceChildren();if(!C36.dados)return;
  const id=$('p048KitEscolher').value,pai=C36.dados.itens.find(x=>x.id===id);if(!pai){root.append(elt('p','Selecione um conjunto cadastrado.','muted'));return;}
  const itens=C36.dados.itens.filter(i=>i.ativo&&!i.ehConjunto&&i.grupo===pai.grupo&&i.id!==id);
  root.append(elt('p','Área física: '+pai.grupo+' • marque os materiais vinculados ao conjunto.','muted'));
  itens.forEach(i=>{
    const l=elt('label'),chk=elt('input');chk.type='checkbox';chk.value=i.id;chk.checked=i.conjuntoId===id;
    l.append(chk,elt('span',i.nome+(i.conjuntoId&&i.conjuntoId!==id?' (em outro conjunto)':'')));root.append(l);
  });
  root.append(elt('p',itens.filter(i=>i.conjuntoId===id).length+' componentes cadastrados neste conjunto.','muted'));
}
$('p048KitEscolher').onchange=p048AdminKitListar;
$('p048KitSalvar').onclick=async()=>{
  if(!C36.dados)return;const id=$('p048KitEscolher').value;if(!id)return alert('Selecione um conjunto.');
  const componentes=[...$('p048KitLista').querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);
  if(!confirm('Salvar '+componentes.length+' componentes neste conjunto? Uma nova versão do mapa será criada.'))return;
  try{await apiCall('admin.conjuntoComposicao',{token:UI.token,unidade:C36.dados.unidade,id,
    versaoId:C36.dados.versao.id,componentes});await c36Carregar();msg('Composição salva e versionada.','notice success');}
  catch(e){alert(e.message);}
};

p038Navegar('inicio');

// P053 — documentos públicos e operações administrativas. Evitar conteúdo do usuário em innerHTML.
let P053_LINKS=[],P053_LINK_EDIT='',P053_PREVIA=null,P053_ORIGEM_ITENS=[];
// P060: atalhos fixos fornecidos pelo gestor, sem mudar permissões dos destinos.
const P060_ATALHOS=Object.freeze([
  {titulo:'Telefones úteis',descricao:'Contatos de serviço',categoria:'Comunicação',url:'https://docs.google.com/document/d/1-OxjY5fLwWEgEy0FuagNCj8uIA98CMCnYoTVlBfV19E/edit?usp=sharing'},
  {titulo:'Permutas — 2ª Cia BM',descricao:'Processo de permuta no SEI',categoria:'Administrativo',url:'https://www.sei.mg.gov.br/sei/controlador.php?acao=procedimento_trabalhar&id_procedimento=920613536'},
  {titulo:'Agenda O.S.',descricao:'Agenda de ordens de serviço',categoria:'Operacional',url:'https://1drv.ms/x/c/ca91153ee5f2bc7c/IQC88zw4DTsKSbvl1VPEp-uYAbORvsFnHD_DPSsCOeyTEXw?e=ihoDLH'},
  {titulo:'Banco de horas',descricao:'Consulta à planilha de banco de horas',categoria:'Administrativo',url:'https://1drv.ms/x/c/ca91153ee5f2bc7c/IQABKS1-HwmnTJG_84z2_bqYAbLs5FcGns3jrAuVib-e1UU?e=qCFBfL'},
  {titulo:'V-Árvore — avaliação de risco',descricao:'ITO 06 · Apêndice B, quadro 2 (2019)',categoria:'Guia operacional · vistoria, poda e corte de árvores · PDF',guia:true}
]);
let P060_LINKS_ESTADO='carregando',P060_LINKS_ERRO='',P060_LINKS_SEQ=0,P060_GUIA_SEQ=0;
function p060ChaveBusca_(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');}
function p060Combina_(d,q){return p060ChaveBusca_([d.titulo,d.descricao,d.categoria].join(' ')).includes(q);}
function p060RenderAtalhos_(q){
  const box=$('p060Atalhos');box.replaceChildren();
  P060_ATALHOS.filter(d=>p060Combina_(d,q)).forEach(d=>{
    const row=elt('div',null,'p060Atalho'),info=elt('div',null,'p060AtalhoInfo');
    info.append(elt('strong',d.titulo),elt('div',d.descricao,'muted'));
    if(d.guia){const b=elt('button','Consultar','p060Abrir');b.type='button';b.setAttribute('aria-label','Consultar '+d.titulo);b.onclick=()=>p053AbrirLink('P060_GUIA_ARVORE');row.append(info,b);}
    else{const a=elt('a','Abrir','p060Abrir');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Abrir '+d.titulo+' em nova aba');row.append(info,a);}
    box.append(row);
  });
  if(!box.children.length)box.append(elt('p','Nenhum atalho encontrado.','muted'));
}
function p053FiltrarLinks(){const q=p060ChaveBusca_($('p053BuscaLink').value).trim(),box=$('p053ListaLinks');
  p060RenderAtalhos_(q);box.replaceChildren();
  if(P060_LINKS_ESTADO==='carregando'){box.append(elt('p','Carregando documentos...','muted'));return;}
  if(P060_LINKS_ESTADO==='erro'){box.append(elt('p',P060_LINKS_ERRO,'notice error'));const b=elt('button','Tentar novamente','light smallBtn');b.type='button';b.onclick=p053CarregarLinks;box.append(b);return;}
  P053_LINKS.filter(d=>p060Combina_(d,q)).forEach(d=>{
    const item=elt('div',null,'p060Atalho'),info=elt('div',null,'p060AtalhoInfo');info.append(elt('strong',d.titulo));
    if(d.descricao)info.append(elt('div',d.descricao,'muted'));
    if(d.categoria)info.append(elt('div',d.categoria,'small muted'));
    const b=elt('button','Consultar','p060Abrir');b.type='button';b.setAttribute('aria-label','Consultar '+d.titulo);b.onclick=()=>p053AbrirLink(d.id);
    item.append(info,b);box.append(item);
  });if(!box.children.length)box.append(elt('p','Nenhum documento encontrado.','muted'));
}
async function p053CarregarLinks(){const seq=++P060_LINKS_SEQ,epoch=App38.epoch;
  ++P060_GUIA_SEQ;$('p053Visualizador').replaceChildren();P053_LINKS=[];P060_LINKS_ESTADO='carregando';P060_LINKS_ERRO='';p053FiltrarLinks();
  try{const d=await apiCall('publico.linksLista');if(seq!==P060_LINKS_SEQ||epoch!==App38.epoch||App38.modo!=='links')return;
    P053_LINKS=d;P060_LINKS_ESTADO='pronto';p053FiltrarLinks();}
  catch(e){if(seq!==P060_LINKS_SEQ||epoch!==App38.epoch||App38.modo!=='links')return;
    P060_LINKS_ESTADO='erro';P060_LINKS_ERRO=e.message;p053FiltrarLinks();}
}
async function p053AbrirLink(id){const box=$('p053Visualizador'),seq=++P060_GUIA_SEQ,epoch=App38.epoch;
  box.replaceChildren(elt('p','Carregando PDF...','muted'));
  try{const guia=id==='P060_GUIA_ARVORE',d=await (guia?apiCall('publico.guiaArvore'):apiCall('publico.linkVisualizar',{id}));
    if(seq!==P060_GUIA_SEQ||epoch!==App38.epoch||App38.modo!=='links')return;
    const title=elt('h3',d.titulo),a=elt('a','Baixar PDF','p060Abrir');a.href=d.dataUri;a.download=guia?'Guia_V_Arvore_ITO06.pdf':d.titulo+'.pdf';a.target='_blank';a.rel='noopener noreferrer';
    const fechar=elt('button','Fechar','light smallBtn');fechar.type='button';fechar.onclick=()=>{++P060_GUIA_SEQ;box.replaceChildren();};
    const actions=elt('div',null,'bar');actions.style.justifyContent='flex-start';actions.append(a);
    if(guia){
      const area=elt('div',null,'p060GuiaRolagem'),img=elt('img');img.alt='Quadro de avaliação de árvore de risco — ITO 06, Apêndice B, quadro 2';img.src=d.previewUri;area.append(img);
      const ampliar=elt('button','Ampliar tabela','light smallBtn');ampliar.type='button';ampliar.setAttribute('aria-pressed','false');ampliar.onclick=()=>{
        const ativo=area.classList.toggle('p060Ampliada');ampliar.textContent=ativo?'Ajustar à tela':'Ampliar tabela';ampliar.setAttribute('aria-pressed',String(ativo));if(!ativo)area.scrollLeft=0;};
      actions.append(ampliar,fechar);
      box.replaceChildren(title,elt('p','CBMMG · ITO 06, 2ª edição (2019) · Apêndice B, quadro 2. Extrato da página 19 do arquivo original. Material de consulta; não substitui a leitura da instrução completa e a avaliação da guarnição.','muted'),actions,elt('p','Amplie e deslize lateralmente para ler a tabela ou baixe o PDF original da página.','small muted'),area);
    }else{
      const pdf=elt('iframe');pdf.style.cssText='border:1px solid #cadad3;width:100%;height:65vh;min-height:360px';pdf.title='Documento PDF — '+d.titulo;pdf.src=d.dataUri;actions.append(fechar);
      box.replaceChildren(title,elt('p','Use a pesquisa do visualizador, se disponível. Se não abrir no celular, baixe o PDF.','muted'),actions,pdf);
    }
    box.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){if(seq===P060_GUIA_SEQ&&epoch===App38.epoch&&App38.modo==='links')box.replaceChildren(elt('p',e.message,'notice error'));}
}
$('p053BuscaLink').oninput=p053FiltrarLinks;
async function p053PdfEmBase64(file){if(!file)return null;
 if(file.size>4000000)throw Error('O PDF deve ter no máximo 4 MB.');
 return new Promise((res,rej)=>{const f=new FileReader();f.onerror=()=>rej(Error('Falha na leitura do PDF.'));
  f.onload=()=>res({base64:String(f.result).split(',')[1]});f.readAsDataURL(file);});}
function p053LimparLink(){P053_LINK_EDIT='';$('p053Titulo').value='';$('p053Descricao').value='';$('p053Categoria').value='';$('p053Pdf').value='';}
$('p053LimparLink').onclick=p053LimparLink;
async function p053RecarregarLinksAdm(){const data=await apiCall('admin.linksListar',{token:UI.token}),box=$('p053LinksAdmLista');box.replaceChildren();
 data.forEach(x=>{const row=elt('div',null,'item'),txt=elt('div',x.titulo+' • '+(x.ativo?'Publicado':'Desativado'));
  txt.style.flex='1';const editar=elt('button','Editar','light smallBtn');editar.type='button';
  editar.onclick=()=>{P053_LINK_EDIT=x.id;$('p053Titulo').value=x.titulo;$('p053Descricao').value=x.descricao;$('p053Categoria').value=x.categoria;};
  const status=elt('button',x.ativo?'Desativar':'Publicar','light smallBtn');status.type='button';status.onclick=async()=>{
   if(!confirm((x.ativo?'Desativar':'Publicar')+' '+x.titulo+'?'))return;
   try{await apiCall('admin.linksStatus',{token:UI.token,id:x.id,ativo:!x.ativo});await p053RecarregarLinksAdm();}catch(e){alert(e.message);}};
  row.append(txt,editar,status);box.append(row);});
}
$('p053LinksAdm').addEventListener('toggle',()=>{if($('p053LinksAdm').open)p053RecarregarLinksAdm().catch(e=>alert(e.message));});
$('p053SalvarLink').onclick=async()=>{const bt=$('p053SalvarLink');bt.disabled=true;try{
 const foto=await p053PdfEmBase64($('p053Pdf').files[0]);
 const p={token:UI.token,id:P053_LINK_EDIT,titulo:$('p053Titulo').value.trim(),descricao:$('p053Descricao').value.trim(),
  categoria:$('p053Categoria').value.trim(),foto};
 if(!p.titulo)throw Error('Informe o título do documento.');
 if(!p.id&&!foto)throw Error('Selecione um PDF.');
 if(!confirm('Publicar ou atualizar documento em Links úteis?'))return;
 await apiCall('admin.linksSalvar',p);p053LimparLink();await p053RecarregarLinksAdm();msg('Documento salvo.','notice success');
 }catch(e){alert(e.message);}finally{bt.disabled=false;}};
let P053_DEST_GRUPOS=[];
function p056MaterialTransferivel_(x){
  // Em algumas versões o campo ativo chega como booleano; em snapshots como SIM/NAO.
  return x.oculto!==true&&x.ativo!==false&&String(x.ativo||'SIM').toUpperCase()!=='NAO'&&String(x.ativo||'SIM').toUpperCase()!=='OCULTO';
}
async function p053CarregarTransferencia(){const data=await apiCall('admin.unidadesListar',{token:UI.token});
 const unidades=data.filter(x=>x.materiais&&x.ativo&&!x.oculto),a=$('p053Origem'),b=$('p053Destino');
 a.replaceChildren(option('','Selecione...'),...unidades.map(x=>option(x.id,x.nome)));
 b.replaceChildren(option('','Selecione...'),...unidades.map(x=>option(x.id,x.nome)));
 P053_PREVIA=null;P053_DEST_GRUPOS=[];P053_ORIGEM_ITENS=[];$('p053Transferir').disabled=true;$('p053ItensTransferir').replaceChildren();
 $('p056ContagemTransferencia').textContent='Selecione a origem para listar somente materiais ativos e visíveis.';}
$('p053MoverAdm').addEventListener('toggle',()=>{if($('p053MoverAdm').open)p053CarregarTransferencia().catch(e=>alert(e.message));});
function p053RenderTransferItens(){const box=$('p053ItensTransferir');box.replaceChildren();
 $('p056ContagemTransferencia').textContent=P053_ORIGEM_ITENS.length?P053_ORIGEM_ITENS.length+' materiais ativos e visíveis disponíveis para transferência.':'Nenhum material ativo e visível na origem selecionada.';
 P053_ORIGEM_ITENS.forEach(x=>{const row=elt('div',null,'p055Selecao'),c=elt('input');c.type='checkbox';c.value=x.id;c.className='p053TransferCheck';
   const txt=elt('span',x.nome+' — '+x.grupo),select=elt('select');select.className='p053GrupoDestino';select.dataset.itemId=x.id;
   select.replaceChildren(option('','Compartimento no destino...'),...P053_DEST_GRUPOS.map(g=>option(g,g)));
   if(P053_DEST_GRUPOS.includes(x.grupo))select.value=x.grupo;
   select.disabled=true;select.style.maxWidth='240px';
   c.onchange=()=>{select.disabled=!c.checked;P053_PREVIA=null;$('p053Transferir').disabled=true;};
   select.onchange=()=>{P053_PREVIA=null;$('p053Transferir').disabled=true;};
   row.append(c,txt,select);box.append(row);});
}
$('p053Origem').onchange=async()=>{P053_PREVIA=null;$('p053Transferir').disabled=true;const un=$('p053Origem').value;
 P053_ORIGEM_ITENS=[];$('p053ItensTransferir').replaceChildren();$('p056ContagemTransferencia').textContent='';if(!un)return;
 try{const r=await apiCall('admin.catalogo',{token:UI.token,unidade:un});P053_ORIGEM_ITENS=r.itens.filter(p056MaterialTransferivel_);p053RenderTransferItens();}
 catch(e){alert(e.message);}};
$('p053Destino').onchange=async()=>{P053_PREVIA=null;$('p053Transferir').disabled=true;P053_DEST_GRUPOS=[];
 const destino=$('p053Destino').value;if(!destino){p053RenderTransferItens();return;}
 try{P053_DEST_GRUPOS=await apiCall('admin.transferenciaGrupos',{token:UI.token,destino});p053RenderTransferItens();}
 catch(e){alert(e.message);}};
$('p053Prever').onclick=async()=>{const origem=$('p053Origem').value,destino=$('p053Destino').value;
 if(!origem||!destino||origem===destino)return alert('Escolha duas unidades diferentes.');
 const ids=[...document.querySelectorAll('.p053TransferCheck:checked')].map(x=>x.value);
 if(!ids.length)return alert('Selecione os materiais individualmente.');
 const gruposDestino=[...document.querySelectorAll('.p053GrupoDestino:not(:disabled)')].map(x=>({id:x.dataset.itemId,grupo:x.value}));
 if(gruposDestino.some(x=>!x.grupo))return alert('Defina o compartimento de destino de cada material selecionado.');
 try{const previa=await apiCall('admin.transferenciaPrevia',{token:UI.token,origem,destino,ids,gruposDestino});
 P053_PREVIA={...previa,origem,destino,ids,gruposDestino};$('p053Previa').textContent=previa.quantidade+' materiais e '+previa.pendencias+' pendências em aberto • origem '+previa.origemAntes+' → '+previa.origemDepois+
   ' • destino '+previa.destinoAntes+' → '+previa.destinoDepois+' (somente ativos e visíveis) • versões '+previa.versaoOrigem+' / '+previa.versaoDestino;
 $('p053Transferir').disabled=false;}catch(e){P053_PREVIA=null;$('p053Transferir').disabled=true;alert(e.message);}};
$('p053Transferir').onclick=async()=>{const x=P053_PREVIA;if(!x)return;
 if(!confirm('Transferir '+x.quantidade+' materiais e '+x.pendencias+' pendências de '+x.origem+' para '+x.destino+'? Serão publicadas duas versões. Confirme backup antes.'))return;
 const bt=$('p053Transferir');bt.disabled=true;try{const r=await apiCall('admin.transferirMateriais',{token:UI.token,chave:novaChave(),
 origem:x.origem,destino:x.destino,ids:x.ids,gruposDestino:x.gruposDestino,versaoOrigem:x.versaoOrigem,versaoDestino:x.versaoDestino});
 P053_PREVIA=null;await p053CarregarTransferencia();msg('Transferência concluída: '+r.itens+' materiais e '+r.pendencias+' pendências. Protocolo: '+r.id,'notice success');}
 catch(e){P053_PREVIA=null;alert('ATENÇÃO: '+e.message+' Se houve falha parcial, não repita a operação. Consulte diagnóstico.');}
 finally{bt.disabled=true;}};

/* P055: painel operacional sem login administrativo. Movimentações são físicas e
 * temporárias; NÃO chamam admin.transferirMateriais nem alteram o mapa oficial. */
let P055_DADOS=null,P055_ITENS=[],P055_SEQ=0;
function p055NomeUn_(id){const x=(P055_DADOS?.unidades||[]).find(u=>u.id===id);return x?x.nome:id;}
function p055RenderMovimentacoes_(root,dados,unidade){
  root.replaceChildren();if(!dados)return;
  const entradas=dados.entradas||[],saidas=dados.saidas||[];
  if(!entradas.length&&!saidas.length)return;
  const painel=elt('div',null,'p055Painel');painel.append(elt('h3','Materiais temporariamente movimentados'));
  function lista(titulo,linhas,saida){if(!linhas.length)return;
    painel.append(elt('h4',titulo+' ('+linhas.length+')'));
    linhas.forEach(x=>{const box=elt('div',null,'p055Registro');
      box.append(elt('strong',x.nome),elt('div','Compartimento original: '+x.grupo,'p055Meta'),
        elt('div',saida?'Destino: '+x.destinoNome:'Origem: '+x.origemNome,'p055Meta'),
        elt('div','Local atual: '+x.destinoNome+' • '+fmt(x.quando),'p055Meta'));
      if(x.observacaoOficial)box.append(elt('div','Observação oficial: '+x.observacaoOficial,'p055Meta'));
      (x.pendencias||[]).forEach(p=>{box.append(elt('div','Alteração pendente: '+p.descricao,'pendingDesc'));
        if(p.fotos&&p.fotos.length)p052RenderFotosPendentes_(box,{id:p.id,fotos:p.fotos},'MATERIAIS',x.unidadeMapa);});
      painel.append(box);});}
  lista('Saíram desta unidade',saidas,true);lista('Vieram de outras unidades',entradas,false);root.append(painel);
}
/* P056: devoluções por lote atual. Não apaga a movimentação antiga:
 * registra outra movimentação do local atual para a unidade do mapa original. */
function p056AgruparDevolucoes_(movimentos){
  const grupos=new Map();
  (movimentos||[]).forEach(x=>{
    if(!x||!x.id||!x.destino||!x.unidadeMapa||x.destino===x.unidadeMapa)return;
    const chave=[x.loteId||'',x.unidadeMapa,x.destino].join('::');
    if(!grupos.has(chave))grupos.set(chave,{loteId:x.loteId||'',unidadeMapa:x.unidadeMapa,destino:x.destino,origemNome:x.origemNome,destinoNome:x.destinoNome,itens:[]});
    grupos.get(chave).itens.push(x);
  });
  return [...grupos.values()];
}
async function p056Devolver_(grupo,ids,bt){
  const pessoa=p055Identidade_();if(!pessoa)return;
  if(!ids.length)return alert('Marque ao menos um material para devolver.');
  if(!confirm('Confirmar devolução de '+ids.length+' material(is) de '+grupo.destinoNome+' para '+grupo.origemNome+'? O histórico será preservado.'))return;
  const textoOriginal=bt.textContent;bt.disabled=true;bt.textContent='Aguarde, registrando devolução...';
  try{
    const r=await apiCall('publico.movimentar',{...pessoa,origem:grupo.destino,destino:grupo.unidadeMapa,ids,
      motivo:'DEVOLUÇÃO À UNIDADE DE ORIGEM (MOVIMENTAÇÃO TEMPORÁRIA)',chave:novaChave()});
    await p055CarregarServico();msg('Devolução registrada. Protocolo: '+r.id,'notice success');
  }catch(e){alert('Não repita antes de conferir o registro da movimentação. '+e.message);}
  finally{bt.disabled=false;bt.textContent=textoOriginal;}
}
function p056RenderDevolucoes_(root,movimentos){
  root.replaceChildren();const grupos=p056AgruparDevolucoes_(movimentos);
  if(!grupos.length){root.append(elt('p','Nenhum material temporariamente deslocado.','muted'));return;}
  const painel=elt('div',null,'p055Painel');painel.append(elt('h3','Materiais temporariamente deslocados'));
  grupos.forEach(g=>{
    const bloco=elt('div',null,'p056GrupoDevolucao');
    bloco.append(elt('h4',g.origemNome+' → '+g.destinoNome),elt('p',g.itens.length+' material(is) ainda deslocado(s). Selecione os que voltaram à unidade de origem.','p055Meta'));
    const caixas=[];
    g.itens.forEach(x=>{
      const linha=elt('label',null,'p056DevolucaoItem'),cb=elt('input');cb.type='checkbox';cb.value=x.id;
      const txt=elt('span',x.nome+' — '+x.grupo+(x.pendencias?.length?' • '+x.pendencias.length+' pendência(s)':'') );
      cb.dataset.itemId=x.id;
      cb.onchange=()=>{
        if(cb.checked&&x.ehConjunto){g.itens.filter(y=>String(y.conjuntoId)===String(x.id)).forEach(filho=>{
          const check=caixas.find(c=>c.value===filho.id);if(check)check.checked=true;
        });}
        sel.disabled=!caixas.some(z=>z.checked);
      };
      linha.append(cb,txt);bloco.append(linha);caixas.push(cb);
    });
    const acoes=elt('div',null,'p056DevolucaoAcoes'),sel=elt('button','Devolver selecionados','light smallBtn'),todos=elt('button','Devolver todos deste grupo','light smallBtn');
    sel.type='button';todos.type='button';sel.disabled=true;
    sel.onclick=()=>p056Devolver_(g,caixas.filter(z=>z.checked).map(z=>z.value),sel);
    todos.onclick=()=>p056Devolver_(g,g.itens.map(x=>x.id),todos);
    acoes.append(sel,todos);bloco.append(acoes);painel.append(bloco);
  });
  root.append(painel);
}
function p055RenderSituacoes(){const root=$('p055Situacoes');root.replaceChildren();
  (P055_DADOS?.unidades||[]).forEach(u=>{const row=elt('div',null,'p055Registro'),nome=elt('strong',u.nome,'p056NomeUn '+(u.disponivel?'on':'off')),
    estado=elt('div',u.disponivel?'Em operação':'Temporariamente indisponível','p055Estado '+(u.disponivel?'on':'off'));
    const bt=elt('button',u.disponivel?'Marcar indisponível':'Voltar à operação','light smallBtn');bt.type='button';
    bt.onclick=async()=>{const pessoa=p055Identidade_();if(!pessoa)return;
      const nova=u.disponivel?'INDISPONIVEL':'OPERACAO';
      const motivo=nova==='INDISPONIVEL'?prompt('Motivo da indisponibilidade temporária:'):'';
      if(motivo===null||(nova==='INDISPONIVEL'&&!motivo.trim()))return;
      if(!confirm('Confirmar '+(nova==='INDISPONIVEL'?'indisponibilidade':'retorno à operação')+' de '+u.nome+'?'))return;
      bt.disabled=true;try{await apiCall('publico.situacaoServico',{unidade:u.id,situacao:nova,motivo:motivo||'',
        militarId:pessoa.militarId,alaId:pessoa.alaId,chave:novaChave()});App38.opcoes=null;
        await p055CarregarServico();msg('Situação da unidade atualizada.','notice success');}
      catch(e){alert(e.message);}finally{bt.disabled=false;}};
    row.append(nome,estado,bt);root.append(row);
  });
}
function p055Identidade_(){const militarId=$('p055Militar').value,alaId=$('p055Ala').value;
  if(!militarId||!alaId){alert('Selecione militar e ala responsáveis.');return null;}
  return {militarId,alaId};
}
function p055RenderItens_(){const root=$('p055ItensDisponiveis');root.replaceChildren();
  if(!P055_ITENS.length){root.append(elt('p','Nenhum material disponível nesta origem.','muted'));return;}
  let grupo='';P055_ITENS.forEach(x=>{if(x.grupo!==grupo){grupo=x.grupo;root.append(elt('h4',grupo));}
    const label=elt('label',null,'p055Selecao'),cb=elt('input');cb.type='checkbox';cb.value=x.id;cb.className='p055Check';
    cb.onchange=()=>{if(x.ehConjunto&&cb.checked){const filhos=P055_ITENS.filter(y=>String(y.conjuntoId)===String(x.id));
      [...document.querySelectorAll('.p055Check')].forEach(k=>{if(filhos.some(y=>String(y.id)===k.value))k.checked=true;});}};
    const txt=elt('span',x.nome+(x.quantidade!==null&&x.quantidade!==''&&x.quantidade!==undefined?' • quantidade '+x.quantidade:'')+
      (x.unidadeMapa!==$('p055Origem').value?' • MAPA ORIGINAL: '+p055NomeUn_(x.unidadeMapa):'')+
      (x.temPendencia?' • COM ALTERAÇÃO PENDENTE':''));label.append(cb,txt);root.append(label);
  });
}
async function p055CarregarItens(){const origem=$('p055Origem').value,seq=++P055_SEQ;
  P055_ITENS=[];$('p055ItensDisponiveis').replaceChildren();if(!origem)return;
  $('p055ItensDisponiveis').append(elt('p','Carregando materiais...','muted'));
  try{const r=await apiCall('publico.operacoesItens',{origem});
    if(seq!==P055_SEQ||App38.modo!=='servico'||$('p055Origem').value!==origem)return;
    P055_ITENS=r;p055RenderItens_();}
  catch(e){if(seq===P055_SEQ)$('p055ItensDisponiveis').replaceChildren(elt('p',e.message,'notice error'));}
}
async function p055CarregarServico(){const modo=App38.modo,seq=++P055_SEQ;
  if(modo!=='servico')return;
  const mil=$('p055Militar').value,ala=$('p055Ala').value,origem=$('p055Origem').value,destino=$('p055Destino').value;
  try{const r=await apiCall('publico.operacoesInicio');if(seq!==P055_SEQ||App38.modo!=='servico')return;
    P055_DADOS=r;$('p055Militar').replaceChildren(option('','Selecione...'),...r.militares.map(x=>option(x.id,x.nome)));
    $('p055Ala').replaceChildren(option('','Selecione...'),...r.alas.map(x=>option(x.id,x.nome)));
    if(r.militares.some(x=>x.id===mil))$('p055Militar').value=mil;
    if(r.alas.some(x=>x.id===ala))$('p055Ala').value=ala;
    const ops=r.unidades.map(x=>option(x.id,x.nome+(x.disponivel?' — EM OPERAÇÃO':' — INDISPONÍVEL')));
    $('p055Origem').replaceChildren(option('','Selecione...'),...ops);
    $('p055Destino').replaceChildren(option('','Selecione...'),...r.unidades.map(x=>option(x.id,x.nome+(x.disponivel?' — EM OPERAÇÃO':' — INDISPONÍVEL'))));
    if(r.unidades.some(x=>x.id===origem))$('p055Origem').value=origem;
    if(r.unidades.some(x=>x.id===destino))$('p055Destino').value=destino;
    p055RenderSituacoes();p056RenderDevolucoes_($('p055ResumoGeral'),r.movimentacoes||[]);
    await p055CarregarItens();}
  catch(e){if(seq===P055_SEQ)msg(e.message,'notice error');}
}
$('p055Origem').onchange=p055CarregarItens;
$('p055Enviar').onclick=async()=>{const pessoa=p055Identidade_();if(!pessoa)return;
 const origem=$('p055Origem').value,destino=$('p055Destino').value,ids=[...document.querySelectorAll('.p055Check:checked')].map(x=>x.value),
 motivo=$('p055Motivo').value.trim();
 if(!origem||!destino||origem===destino||!ids.length||!motivo)return alert('Preencha origem, destino, materiais e motivo.');
 if(!confirm('Mover temporariamente '+ids.length+' material(is) de '+p055NomeUn_(origem)+' para '+p055NomeUn_(destino)+'? Os mapas oficiais não serão modificados.'))return;
 const b=$('p055Enviar');b.disabled=true;b.textContent='Aguarde, registrando movimentação...';
 try{const r=await apiCall('publico.movimentar',{...pessoa,origem,destino,ids,motivo,chave:novaChave()});
   $('p055Motivo').value='';await p055CarregarServico();msg('Movimentação registrada. Protocolo: '+r.id,'notice success');}
 catch(e){alert('Não repita a movimentação até conferir se houve registro. '+e.message);}
 finally{b.disabled=false;b.textContent='Registrar movimentação';}
};
$('btnServico').onclick=()=>p038Navegar('servico');
$('hServico').onclick=()=>p038Navegar('servico');

</script></body></html>

```