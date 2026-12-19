export const pressureStyle=`
.pressure{font-variant-numeric:tabular-nums}
.pressure small{display:block;color:var(--dim);line-height:1.65}
.pressure details p,.risk-pair p{margin:12px 0}
.pressure .controls{margin:24px 0;align-items:center}
.pressure .controls label{min-width:0}
.pressure .controls select{width:100%;display:block;max-width:100%}
.risk-check{cursor:pointer}
.risk-check input{vertical-align:middle;width:18px;height:18px}
.chip-sky,.phase-river{display:grid;gap:4px;margin:14px 0}
.chip-sky{grid-template-columns:repeat(8,1fr)}
.chip-sky button,.phase-river button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border-radius:9px;padding:9px 0;border:1px solid var(--line);font:600 clamp(10px,1.8vw,15px)/1.4 var(--code);gap:6px;color:var(--dim);background:linear-gradient(#111b2900,#142434)}
.chip-sky i{width:46%;border-radius:7px;min-height:3px;background:repeating-linear-gradient(0deg,currentColor 0 4px,#102034 4px 6px)}
.chip-sky button:hover,.phase-river button:hover{border-color:white}
.chip-sky button[aria-pressed=true],.phase-river button[aria-pressed=true]{border-color:var(--mint);color:var(--mint);background:#10332e}
.chip-sky button.rival{color:var(--coral);border-color:var(--coral)}
.phase-river{grid-template-columns:repeat(11,minmax(0,1fr))}
.phase-river i{width:60%;height:100px;display:flex;align-items:flex-end}
.phase-river b{width:100%;height:var(--rise);background:linear-gradient(#65e6bc,#65e6bc33);border-radius:4px 4px 0 0}
.phase-river .bubble b{background:linear-gradient(#ffb577,#ffb57733)}
.phase-river em{color:white;font-style:normal}
.pressure>h3{margin-top:36px}
.risk-pair{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);gap:22px;margin:28px 0}
.risk-map{width:100%;border-spacing:3px;table-layout:fixed;margin:10px 0;font:500 clamp(11px,1.55vw,15px)/1.5 var(--code);color:var(--dim);text-align:center}
.risk-map td,.risk-map th{padding:0}
.risk-map button{padding:0;width:100%;height:39px;border-radius:4px;color:white;font-weight:700}
.risk-map button[aria-pressed=true],.risk-map button:hover{outline:2px solid white;outline-offset:-2px}
.risk-card{background:var(--paper);padding:clamp(14px,2.2vw,28px);border:1px solid var(--line);border-radius:18px;align-self:center}
.risk-card a{color:var(--mint);display:inline-block;margin:10px 0}
.risk-both{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0}
.risk-both>div{border-top:3px solid currentColor;color:var(--mint);padding-top:12px}
.risk-both>div+div{color:var(--coral)}
.risk-both strong{display:block;font:700 38px/1.4 var(--code)}
.risk-both span{display:block;color:var(--fg);margin-top:5px}
@media(max-width:860px){.risk-pair{grid-template-columns:1fr}.phase-river{grid-template-columns:repeat(6,minmax(0,1fr))}.phase-river button{font-size:12px}.phase-river i{height:66px}.risk-map{font-size:clamp(10px,2.6vw,15px);border-spacing:2px}.risk-map button{height:35px}.chip-sky{gap:2px}}
@media(max-width:510px){.pressure .controls label{flex:1 1 44%}.pressure .controls label:has([data-filter=id]){flex-basis:100%}.phase-river button{font-size:11px}}
`;
