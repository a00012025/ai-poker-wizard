export const impactStyle=`
.turn-impact .hand-choices output{display:grid;gap:20px}
.turn-impact .hand-choices label{min-height:44px;font-weight:700}
.ti-hand{display:grid;gap:8px;font-size:17px}
.ti-hand>span{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;color:var(--dim)}
.ti-hand>span>.inline-cards{color:var(--fg);font-weight:700}
.ti-hand strong{color:var(--mint)}
.ti-hand>i{position:relative;display:block;height:15px;border-radius:4px;background:#32435a}
.ti-hand i i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#3769b3,var(--mint));transform-origin:left}
.ti-hand i b{position:absolute;top:-3px;bottom:-3px;width:2px;background:#fff;box-shadow:0 0 3px #051d3b}
.turn-impact details{margin-top:15px;border-top:1px solid var(--stroke)}
.turn-impact summary{font-size:15px;color:var(--mint);padding-block:14px 5px;cursor:pointer}
.ti-grids{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:16px}
.ti-grids table{width:100%;table-layout:fixed;color:var(--copy);border-spacing:2px;border-collapse:separate}
${[1,2,3,4,5].map(i=>'.turn-impact:has(.hand-choices input:nth-of-type('+i+'):checked) td[data-turn-pick="'+i+'"]').join(',\n')}{
  outline:2px solid var(--coral);outline-offset:-1px;color:#fff;font-weight:750
}
.ti-grids caption{font-size:16px;font-weight:700;margin:2px 0 8px}
.ti-grids th,.ti-grids td{font-size:14px;padding:4px 0;line-height:1.5;text-align:center}
.ti-grids td{color:#f5f9ff;background:rgb(49 117 210 / var(--ti,0));border-radius:4px}
@container compare (width<556px){
  .ti-grids{grid-template-columns:minmax(0,1fr)}
}
@container compare (width<390px){
  .turn-impact .hand-choices output{padding:14px 9px}
  .ti-hand,.turn-impact .hand-choices label{font-size:14px}
  .ti-grids th,.ti-grids td{font-size:13px}
}
@media(prefers-reduced-motion:no-preference){
  .ti-hand i i{animation:ti-fill .25s ease-out}
  @keyframes ti-fill{from{transform:scaleX(0)}}
}
`;
