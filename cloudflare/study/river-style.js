export const riverStyle=`
.rv-lab{margin:30px 0;padding:clamp(12px,3vw,26px);background:linear-gradient(150deg,#2b2119,var(--well) 62%);border:1px solid var(--line);border-radius:18px;font-size:16px;container-type:inline-size;break-inside:avoid}
.rv-lab figcaption{font-size:18px;font-weight:700;margin-bottom:18px}
.rv-pairs,.rv-five{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.rv-holes{display:flex;flex-wrap:wrap;align-content:flex-start;align-items:center;gap:5px}
.rv-holes b{width:100%;color:var(--dim);font-size:14px}
.rv-holes button{flex:1 0 4.4em;min-width:max-content;white-space:nowrap;padding:8px 5px;min-height:42px;border-color:var(--stroke);background:var(--well);color:var(--copy);line-height:1}
.rv-holes [aria-pressed=true]{color:white;background:#45301a;box-shadow:inset 0 0 0 1px var(--mint);border-color:var(--mint)}
.rv-lab output{display:flex;align-items:center;flex-direction:column;gap:14px;border-bottom:1px solid var(--stroke);padding:24px 0 16px}
.rv-board{display:flex;align-items:center;gap:12px}
.rv-board .fx-cards{padding:0;gap:5px}
.rv-board .fx-cards>span{width:clamp(33px,8cqw,48px);height:clamp(47px,11cqw,67px);box-shadow:0 3px 0 #cbbfa8}
.rv-board .fx-cards:last-child>span{box-shadow:0 0 0 3px var(--mint),0 0 24px #e8be7a6b}
.rv-lab output>b{font-size:19px;line-height:1.3}
.rv-five{align-self:stretch}
.rv-five>span{display:grid;gap:3px;text-align:center}
.rv-five>span>span{font-size:14px;color:var(--dim)}
.rv-five strong{font:600 clamp(12px,3.6cqw,18px)/1.5 var(--text)}
.rv-count{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 12px;margin:14px 0 10px;font-variant-numeric:tabular-nums;font-size:15px}
.rv-count strong{margin-right:auto}
.rv-count>span,.rv-deck button{color:var(--tone);background:var(--fill);font-weight:650;border-radius:6px}
.rv-count>span{padding:1px 7px}
.rv-won{--tone:#9af4d0;--fill:#105345;color:var(--tone)}
.rv-tied{--tone:#ffe3ab;--fill:#71451f;color:var(--tone)}
.rv-lost{--tone:#d6cabd;--fill:#332b24;color:var(--tone)}
.rv-deck{display:grid;grid-template-columns:1.25em repeat(13,minmax(0,1fr));gap:4px}
.rv-deck>*{display:grid;place-items:center}
.rv-deck button{cursor:pointer;font:600 clamp(13px,3.9cqw,17px)/1 var(--code);height:clamp(36px,8cqw,42px);padding:0;border:none;min-width:0;transition:box-shadow .16s,background .16s}
.rv-deck button[aria-pressed=true]{box-shadow:inset 0 0 0 2px white,0 0 10px #ffffff18;color:white}
.rv-deck button:focus-visible{outline:3px solid var(--mint);outline-offset:1px;z-index:1}
.rv-used{color:#8a7763;font-weight:700}
.rv-lab small{display:block;font-size:14px;line-height:1.7;color:var(--dim);margin:14px 0 0}
@media(hover:hover){.rv-deck button:hover{filter:brightness(1.3)}}
@media(prefers-reduced-motion:no-preference){
  .rv-board .fx-cards:last-child>span{animation:river-card .22s cubic-bezier(.2,.78,.32,1)}
  @keyframes river-card{from{opacity:.3;transform:translateY(-8px) rotate(5deg)}}
}
@container(max-width:510px){
  .rv-pairs{grid-template-columns:1fr;gap:8px}
  .rv-holes b{width:4em}
  .rv-count{gap:6px;font-size:14px}
  .rv-count strong{width:100%;font-size:16px}
  .rv-deck{gap:3px 2px;font-size:14px}
  .rv-deck button{border-radius:4px}
  .rv-five{gap:6px}
  .rv-board .fx-cards b{font-size:21px}
  .rv-board .fx-cards i{font-size:15px}
}
@container(max-width:365px){
  .rv-five{grid-template-columns:1fr}
  .rv-five>span{display:flex;align-items:center;justify-content:space-between;gap:2px}
  .rv-five>span>span{font-size:13px}
  .rv-five strong{font-size:clamp(12px,4.85cqw,16px)}
  .rv-holes b{width:3.25em}
  .rv-deck{gap:3px 1px;font-size:13px}
  .rv-deck button{font-size:13px}
  .rv-deck button[aria-pressed=true]{border-radius:3px}
}
`;
