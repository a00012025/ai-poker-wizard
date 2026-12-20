import {actionColors} from './action-colors.js';

export const familyExplorerStyle=`
.fx{padding-top:12px;font-variant-numeric:tabular-nums}
.fx-title,.fx-tools,.fx-options,.fx-tabs,.fx-choose,.fx-quick,.fx-pin,.fx-lead,.fx-cards,.fx-stats,.fx-parts,.fx-links,.fx-legend,.fx-guide>div:first-child{display:flex;align-items:center}
.fx-title{gap:18px;flex-wrap:wrap}
.fx-title span{color:var(--mint);font-size:14px;font-weight:650}
.fx-intro{margin-block:8px 24px;font-size:17px}
.fx button,.fx select{font-size:16px;min-height:44px}
.fx button:active{transform:scale(.985)}
.fx button{transition:color .14s,background-color .14s,border-color .14s,transform .12s}
.fx select{max-width:100%;padding:7px 10px;color:var(--fg);background-color:var(--paper)}
.fx-tools{gap:16px;flex-wrap:wrap}
.fx-tabs{gap:2px;padding:3px;background:var(--well);border-radius:12px;border:1px solid var(--line)}
.fx-tabs button,.fx-quick button{padding:8px 15px;border:0;white-space:nowrap;color:var(--dim);font-weight:650}
.fx button:hover,.fx select:hover{background-color:var(--surface);color:var(--fg)}
.fx-tabs button[aria-pressed=true]{color:var(--on-accent);background:var(--mint)}
.fx-role button[aria-pressed=true]{background:var(--muted);color:var(--fg)}
.fx-pin{gap:12px;margin-right:auto}
.fx-pin span,.fx-options>span{font-size:15px;color:var(--dim);white-space:nowrap}
.fx-options{margin-block:12px 20px;flex-wrap:wrap;gap:10px}
.fx-quick{gap:4px}
.fx-quick button{color:var(--copy);font-family:var(--code);padding-inline:13px}
.fx-quick button:first-child{font-family:var(--text)}
.fx-quick button[aria-pressed=true]{background:var(--pale);box-shadow:inset 0 0 0 1px var(--mint);color:var(--mint)}
.fx-choose{gap:8px}
.fx-choose select{min-width:110px}
.fx-body{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(360px,1fr);gap:clamp(16px,2.5vw,32px);align-items:start}
.fx-list{grid-row:1;grid-column:1;min-width:0}
.fx-guide{width:100%;border-top:1px solid var(--line);padding:13px 10px 12px;background:var(--bg)}
.fx-guide>div:first-child{justify-content:space-between;gap:8px;font-size:16px;font-weight:600}
.fx-guide>div:first-child span{color:var(--copy)}
.fx-legend{gap:6px 16px;flex-wrap:wrap;margin-top:6px;font-size:14px;color:var(--dim)}
.fx-legend span,.fx-parts span{white-space:nowrap}
.fx-legend i,.fx-parts i,.fx-details th i{display:inline-block;vertical-align:1px;width:9px;height:9px;border-radius:3px;margin-right:6px}
.fx [data-fx-compact]{display:none}
.fx-key:before{content:"";display:inline-block;background:#fff;height:12px;width:2px;vertical-align:-1px;margin-right:8px}
.fx .fx-row{display:grid;grid-template-columns:164px minmax(0,1fr) 76px 14px;align-items:center;gap:12px;
  padding:9px 10px;background:none;border-radius:0;border:1px solid transparent;border-top-color:var(--line);
  width:100%;min-height:65px;text-align:left;line-height:1.4;color:var(--copy)}
.fx .fx-row:last-of-type{border-bottom-color:var(--line)}
.fx .fx-row:hover{background:var(--paper)}
.fx .fx-row[aria-pressed=true]{background:var(--pale);border-color:var(--stroke);box-shadow:inset 3px 0 0 var(--mint);border-radius:9px}
.fx-row:focus-visible{position:relative;z-index:2}
.fx-cell{min-width:0}
.fx-cell strong,.fx-cell small{display:block}
.fx-cell strong{font-size:16px;letter-spacing:-.01em}
.fx-cell small{margin-top:3px;color:var(--dim);font-size:14px}
.fx-cell em{white-space:nowrap;display:inline-block;margin-left:6px;color:var(--coral);font-size:13px;font-style:normal}
.fx-row svg{color:var(--dim)}
.fx-row[aria-pressed=true] strong,.fx-row[aria-pressed=true] svg{color:var(--mint)}
.fx-rate{font:650 16px/1.4 var(--code);text-align:right;color:var(--fg);white-space:nowrap}
.fx-empty{grid-column:2 / 4;display:flex;align-items:center;gap:12px;font-size:14px;color:var(--dim)}
.fx-empty:before{content:"";flex:auto;border-top:1px dashed var(--stroke)}
.fx-track{display:block;position:relative;background:${actionColors.call};height:16px;border-radius:4px;isolation:isolate;min-width:0}
.fx-fill{position:absolute;inset:0;transform-origin:left center;border-radius:4px}
.fx-mark{position:absolute;top:-3px;bottom:-3px;transform:translateX(-1px);width:2px;background:white;border-radius:4px;box-shadow:0 0 0 1px #14254499}
.fx-foot{width:100%;padding-inline:4px;margin:18px 0;color:var(--dim);font-size:15px}
.fx-read{position:sticky;top:10px;min-width:0;border:1px solid var(--stroke);background:var(--paper);border-radius:18px;scroll-margin:12px;overflow:clip}
.fx-read:focus{outline:none}
.fx-focus{background:radial-gradient(ellipse at 16% 0%,#284b62 0%,transparent 53%),linear-gradient(125deg,#16354a 0%,#192d4a 50%,var(--surface) 100%);padding:22px}
.fx-lead{gap:20px}
.fx-lead small{font-size:14px;color:#c1d6ef}
.fx-lead h2{font-size:clamp(17px,1.7vw,21px);margin:2px 0;line-height:1.35}
.fx-lead p{font-size:15px;color:var(--fg)}
.fx-cards{gap:4px;flex:none;padding-inline:5px}
.fx-cards>span{display:grid;justify-items:center;align-content:center;background:var(--card);border-radius:6px;width:clamp(34px,3.3vw,44px);height:clamp(52px,4.9vw,66px);box-shadow:0 3px 0 #b9c8e0,0 7px 14px #050a1640}
.fx-cards b{font:bold 24px/1.1 Georgia,serif}
.fx-cards i{font:normal 17px/1.25 var(--text)}
.fx-cards>span:first-child{transform:rotate(-6deg) translateY(3px)}
.fx-cards>span:last-child{transform:rotate(6deg) translateY(3px)}
.fx-stats{justify-content:space-between;flex-wrap:wrap;gap:8px 20px;margin:18px 0 9px;font-size:14px;color:var(--copy)}
.fx-stats span{white-space:nowrap}
.fx-stats strong{font:600 17px var(--code);color:var(--fg);margin-left:3px}
.fx-focus .fx-track{height:21px}
.fx-parts{gap:8px 16px;color:var(--copy);font-size:14px;flex-wrap:wrap;margin-top:11px}
.fx-parts span{flex:1}
.fx-parts b{display:block;font:600 15px/1.55 var(--code);color:var(--fg)}
.fx-rare{font-size:15px;color:var(--coral);margin-top:12px}
.fx-clue{padding:18px 22px 10px;font-size:16px;line-height:1.8}
.fx-clue p+p{margin-top:8px}
.fx .fx-alt{display:block;width:100%;min-height:46px;border:1px solid var(--stroke);border-radius:8px;
 color:var(--mint);font-size:15px;margin:9px 0 13px;padding:6px 10px;text-align:left;background-color:var(--well)}
.fx .fx-alt:hover{background:var(--pale);border-color:var(--mint)}
.fx .fx-peer{min-height:44px;background:none;border:0;color:var(--mint);text-align:left;font-size:15px}
.fx-peer span{display:inline-block;transition:transform .16s}
.fx-peer:hover span{transform:translateX(4px)}
.fx-details{margin:0 22px;border-top:1px solid var(--line)}
.fx-details summary{font-size:15px;padding-block:12px}
.fx-basis,.fx-details p{font-size:14px;line-height:1.75;color:var(--dim);margin:5px 0 14px}
.fx-details table{width:100%;border-collapse:collapse;font-size:14px;color:var(--copy)}
.fx-details td,.fx-details th{padding:7px 0;text-align:right;border-top:1px solid var(--line);font-weight:500}
.fx-details th:first-child{text-align:left}
.fx-details td{font-family:var(--code);white-space:nowrap}
.fx-links{margin:0 22px;padding-block:5px 10px;border-top:1px solid var(--line);gap:0 16px;flex-wrap:wrap}
.fx-links a{display:flex;align-items:center;min-height:44px;color:var(--mint);font-size:15px;font-weight:600}
.fx-links a:hover,.fx .fx-peer:hover{color:var(--fg)}
@media(max-width:1050px){
  .fx-tools{gap:10px}
  .fx-pin span{display:none}
  .fx-tabs button{padding-inline:10px}
  .fx .fx-row{grid-template-columns:144px minmax(0,1fr) 70px 12px;gap:7px}
  .fx-focus{padding:16px}
  .fx-lead{gap:15px}
  .fx-details,.fx-links{margin-inline:16px}
  .fx-clue{padding:14px 16px 8px}
}
@media(max-width:850px){
  .fx-body{display:flex;flex-direction:column;gap:0}
  .fx-list{display:contents}
  .fx-read{width:100%;position:static;order:1;margin:6px 0 12px;border-radius:12px}
  .fx-row{scroll-margin-top:126px}
  .fx-body[data-dense="true"] .fx-read{display:none}
  .fx [data-fx-compact]{display:block;color:var(--mint);border:0;background:transparent;
    padding-inline:6px;font-size:14px;margin-right:auto;font-weight:600}
  .fx [data-fx-compact][aria-pressed=true]{color:var(--call-light)}
  .fx-guide{border-bottom:1px solid var(--line)}
  .fx-row[aria-pressed=true]~.fx-row{order:2}
  .fx-foot{order:3}
  .fx-tools{display:grid;grid-template-columns:1fr auto}
  .fx-tools>.fx-tabs:first-child{grid-column:1/-1}
  .fx-tabs button{flex:1}
  .fx-pin{margin:0}
  .fx-pin select{width:100%}
  .fx-focus{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 20px;align-items:center}
  .fx-lead{grid-row:1 / span 3}
  .fx-parts,.fx-stats{margin:0}
  .fx-rare{grid-column:1/-1}
  .fx-guide{position:sticky;top:0;z-index:4}
}
@media(max-width:690px){
  .fx-focus{display:block}
  .fx-lead{justify-content:space-evenly}
  .fx-stats{margin:14px 0 7px}
  .fx-focus .fx-track{height:14px}
  .fx-parts{justify-content:space-between;margin-top:8px}
  .fx-parts span{flex:0}
  .fx-parts b{display:inline;font-size:14px}
  .fx-options>span{display:none}
  .fx-title{gap:10px}
  .fx-intro{font-size:15px;margin-block:6px 16px}
}
@media(max-width:555px){
  .fx{padding-top:0}
  .fx-title h1{font-size:25px}
  .fx-title span{font-size:13px}
  .fx-tools{grid-template-columns:minmax(0,1fr);gap:7px}
  .fx-options{margin:7px 0 12px;gap:6px}
  .fx-tools,.fx-quick,.fx-choose{width:100%}
  .fx-quick button,.fx-choose select{flex:1;padding-inline:5px}
  .fx button,.fx-tabs button{font-size:15px}
  .fx-tools .fx-role{grid-row:2}
  .fx .fx-row{grid-template-columns:minmax(0,1fr) auto 14px;gap:6px;padding:10px}
  .fx-cell{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline}
  .fx-cell small{margin:0}
  .fx-row .fx-track{grid-row:2;grid-column:1/-1;height:13px}
  .fx-empty{grid-column:2;font-size:14px}
  .fx-empty:before{display:none}
  .fx-row svg{grid-column:3;grid-row:1}
  .fx-rate{font-size:16px}
  .fx-parts b{display:block;font-size:14px}
  .fx-guide{padding:8px}
  .fx-guide>div:first-child{font-size:15px}
  .fx-legend{gap:3px 12px}
  .fx-read .fx-track{display:none}
  .fx-links a{font-size:14px}
  .fx-focus{padding:14px}
  .fx-stats{gap:4px 8px}
  .fx .fx-role{padding:2px}
  .fx .fx-role button{min-height:44px;padding-block:4px}
}
@media(max-width:370px){
  .fx-guide>div:first-child{gap:4px;font-size:14px}
  .fx-tools .fx-tabs button{padding:6px}
  .fx-title h1{font-size:23px}
  .fx-title span{font-size:13px}
  .fx-lead{gap:10px}
  .fx-cards>span{width:30px;height:46px}
  .fx-cards b{font-size:21px}
  .fx-cards i{font-size:16px}
  .fx-stats strong{font-size:15px}
  .fx-lead h2{font-size:16px}
  .fx-lead p,.fx-lead small{font-size:14px}
  .fx-parts{gap:8px}
  .fx-details,.fx-links{margin-inline:12px}
  .fx-clue{padding-inline:12px}
  .fx-details table{font-size:13px}
}
`;
