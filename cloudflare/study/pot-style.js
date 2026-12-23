export const potStyle=`
.pots-lab{display:grid;gap:12px;margin:30px 0;padding:clamp(12px,3vw,26px);background:linear-gradient(158deg,#2b2119,var(--well) 60%);border:1px solid var(--line);border-radius:18px;font-size:16px;line-height:1.55;container-type:inline-size;break-inside:avoid;font-variant-numeric:tabular-nums}
.pots-lab figcaption{font-size:18px;font-weight:700}
.pot-how,.pot-sum,.pot-key{font-size:14px;color:var(--dim)}
.pot-choices{display:flex;gap:7px}
.pot-choices button{display:grid;flex:1;gap:1px;max-width:170px;min-height:56px;align-content:center;justify-content:center;padding:9px 2px;font-size:14px;line-height:1.45;background:var(--well);color:var(--dim);border-color:var(--stroke)}
.pot-choices strong{font-size:17px}
.pot-choices [aria-pressed=true]{color:#a2efce;background:#153e35;border-color:#438973}
.pots-lab output,[data-pot-layer]{display:grid;gap:6px}
.pots-lab output{gap:20px;padding:15px 0;border-block:1px solid var(--line)}
.pot-total,.pot-title{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 10px}
.pot-total strong{font-size:23px;color:var(--mint)}
.pot-title>span,.pot-total>span+span{font-size:15px;color:var(--copy)}
.pot-lane{height:11px;border-radius:3px;background:var(--surface);overflow:hidden}
.pot-lane>span{display:flex;height:100%;overflow:hidden;border-radius:3px}
.pot-lane i{background:var(--mint);box-shadow:inset -1px 0 var(--well)}
[data-pot-layer]+[data-pot-layer] i{background:#68ccb4}
[data-pot-layer]+[data-pot-layer]+[data-pot-layer] i{background:var(--coral)}
.pot-lane i.dead{background:#7a6c5e}
.pots-lab [data-pot-reset]{justify-self:start;font-size:14px;padding:8px 12px;color:var(--mint);min-height:42px}
@media (prefers-reduced-motion:no-preference){
  .pot-lane>span{transform-origin:left;animation:pot-show .36s cubic-bezier(.21,.77,.17,1)}
  @keyframes pot-show{from{opacity:.5;transform:scaleX(.6)}}
}
@container(max-width:350px){
  .pot-choices button{font-size:13px}
  .pot-title>span{font-size:14px}
}
`;
