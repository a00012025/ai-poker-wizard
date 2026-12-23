export const turnStyle=`
.turn-explorer{max-width:1010px;margin:12px auto 86px;font-variant-numeric:tabular-nums}
.turn-explorer :is(p,h1,h2,h3,ol){margin:0}
.turn-explorer p{color:var(--copy);font-size:1rem;line-height:1.85}
.turn-explorer h1{font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.22;margin-top:5px}
.turn-explorer h2{font-size:clamp(1.25rem,2.5vw,1.6rem);line-height:1.55}
.turn-explorer h3{font-size:1.15rem;line-height:1.6;margin-bottom:13px}
.turn-explorer small{display:block;color:var(--dim);font-size:.875rem;line-height:1.6}
.turn-heading,.turn-context,.turn-context>div,.turn-tabs,.turn-filters,.turn-combos,.turn-board,.turn-detail nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.turn-heading,.turn-context,.turn-filters{justify-content:space-between;gap:15px}
.turn-heading{margin:16px 0 26px}
.turn-board{gap:5px;color:var(--dim);flex-wrap:nowrap;font:700 1.25rem var(--code)}
.turn-board .fx-cards>span{width:45px;height:61px;font-size:23px;background:var(--card);border-radius:7px;box-shadow:0 5px 16px #0003}
.turn-board .fx-cards:last-child>span{box-shadow:0 0 0 3px var(--mint),0 0 28px #e8be7a4d}
.turn-context{border-bottom:1px solid var(--line);align-items:flex-end;padding-bottom:20px}
.turn-explorer label{display:grid;gap:6px;min-width:0;font-size:.86rem;color:var(--dim);line-height:1.5}
.turn-explorer select{width:100%;height:43px;padding:6px 22px 6px 11px;min-width:0;font-size:1rem;background:var(--paper);color:var(--fg)}
.turn-filters{margin-top:19px;align-items:flex-end}
.turn-filters label{display:flex;gap:10px;align-items:center}
.turn-filters select{width:auto}
.turn-tabs,.turn-combos{gap:6px}
.turn-tabs button,.turn-combos button{padding:8px 13px;min-height:41px;background:var(--well);border-color:var(--line);color:var(--dim);font-size:.96rem}
.turn-explorer :is(button:hover,button[aria-pressed=true]){color:var(--fg);background:var(--pale);border-color:var(--mint)}
.turn-combos{margin-block:14px}
.turn-compare{margin-top:21px}
.turn-compare>label{grid-template-columns:auto minmax(0,320px);align-items:center;gap:11px;margin-top:16px}
.turn-lanes .turn-row[data-pinned]{box-shadow:inset 4px 0 var(--coral);border-color:var(--coral)}
.turn-compare>p{font-size:.95rem;color:var(--dim)}
.turn-compare>small span{color:var(--jam-light)}
.turn-lanes{display:grid;gap:7px;margin:12px 0}
.turn-lanes .turn-row{position:relative;display:grid;grid-template-columns:minmax(190px,1.08fr) minmax(0,1.4fr);gap:15px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--paper);padding:16px 22px;font:inherit;color:var(--fg);line-height:1.55}
.turn-lanes .turn-row[aria-pressed=true]{background:linear-gradient(110deg,var(--pale),var(--paper) 70%);box-shadow:inset 4px 0 var(--mint);border-color:var(--mint)}
.turn-caption strong{display:block;font-size:1.04rem;line-height:1.6;text-wrap:pretty}
.turn-caption small{margin-top:3px}
.turn-lanes .turn-gap{background:var(--well);color:var(--dim)}
.turn-measure,.turn-volume{display:grid;align-items:center;gap:11px;grid-template-columns:auto minmax(0,1fr) 68px;font-size:.9rem}
.turn-measure+span{margin-top:6px}
.turn-measure:first-child>span:first-child{color:var(--mint)}
.turn-measure:last-child>span:first-child{color:var(--raise-light)}
.turn-measure b{font:700 1rem var(--code);text-align:right}
.turn-bar{display:flex;overflow:hidden;height:10px;border-radius:5px;background:var(--muted)}
.turn-bar i{height:100%}
.turn-insight{border-left:3px solid var(--mint);padding:2px 23px;margin:32px 0;max-width:760px}
.turn-insight p{margin-top:.55em}
.turn-detail{display:grid;grid-template-columns:1fr 1fr;gap:26px;border-top:1px solid var(--line);padding:27px 0}
.turn-detail>div{min-width:0}
.turn-detail ol{list-style:none;padding:0 0 0 14px;border-left:1px solid var(--muted);margin:0 0 16px 5px}
.turn-detail li{position:relative;display:flex;gap:10px;justify-content:space-between;align-items:baseline;background:var(--paper);padding:10px 13px;border-radius:7px;margin-bottom:6px}
.turn-detail li::before{content:"";position:absolute;left:-19px;width:9px;height:9px;background:var(--mint);border-radius:50%;top:calc(50% - 4px)}
.turn-detail li span{font:600 1rem var(--code)}
.turn-detail p,.turn-notes p{font-size:.93rem;color:var(--dim);margin-bottom:14px}
.turn-detail summary,.turn-notes summary{cursor:pointer;color:var(--mint);padding:9px 0}
.turn-prices{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:9px 15px;font-size:.94rem}
.turn-prices.with-ev{grid-template-columns:auto minmax(0,1fr) auto}
.turn-prices .turn-volume{grid-template-columns:minmax(0,1fr) 68px}
.turn-prices>span small{font-size:.8rem}
.turn-prices .turn-volume,.turn-prices.with-ev>:nth-child(3n){text-align:right;font-family:var(--code)}
.turn-detail nav{gap:8px 20px;margin-top:21px;font-size:.93rem}
.turn-replay .replay{margin:0;width:100%;max-width:100%}
.turn-notes{border-top:1px solid var(--line);margin-top:8px}
@media(max-width:820px){
  .turn-detail{grid-template-columns:100%;gap:20px}
  .turn-context,.turn-filters{align-items:stretch}
  .turn-context>div:first-child{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.63fr);width:100%}
}
@media(max-width:610px){
  .turn-heading{gap:12px 5px;margin:12px 0 18px}
  .turn-heading h1{font-size:1.55rem}
  .turn-heading .eyebrow{font-size:.8rem}
  .turn-board{font-size:.95rem;gap:1px}
  .turn-board .fx-cards{padding-inline:3px;gap:3px}
  .turn-board .fx-cards>span{font-size:18px;width:30px;height:45px}
  .turn-context>div:first-child{grid-template-columns:1.5fr 1fr;gap:10px}
  .turn-context label:first-child{grid-column:1/-1}
  .turn-context{gap:10px;padding-bottom:14px}
  .turn-filters{margin-top:13px;gap:10px}
  .turn-filters label,.turn-tabs{width:100%}
  .turn-filters label{justify-content:space-between}
  .turn-filters select{flex:1}
  .turn-tabs button,.turn-combos button{font-size:.875rem;padding:7px 9px}
  .turn-tabs button{flex:1 0 auto}
  .turn-compare{margin-top:12px}
  .turn-lanes .turn-row{grid-template-columns:minmax(0,1fr);gap:8px;padding:12px 15px}
  .turn-caption{display:flex;align-items:center;gap:0 9px;flex-wrap:wrap}
  .turn-caption strong{font-size:1rem}
  .turn-explorer small{font-size:.81rem}
  .turn-measure{gap:8px;grid-template-columns:auto minmax(0,1fr) 66px}
  .turn-measure+span{margin-top:3px}
  .turn-insight{margin:24px 0;padding:0 0 0 15px}
  .turn-prices{gap:8px 7px;font-size:.85rem}
  .turn-prices .turn-volume{gap:3px;grid-template-columns:minmax(0,1fr) 56px}
}
@media(prefers-reduced-motion:no-preference){
  .turn-row[aria-pressed=true] .turn-bar i{animation:turn-fill .29s ease-out;transform-origin:left}
  @keyframes turn-fill{from{transform:scaleX(.7);opacity:.55}}
}
`;
