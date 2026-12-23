export const flowStyle=`
.turn-shapes .turn-flow{margin-top:20px}
.turn-flow>summary{background:linear-gradient(110deg,var(--pale),var(--paper));padding:13px 17px;border-radius:12px;line-height:1.65}
.turn-flow .ts-routes{font-size:1rem;color:var(--fg)}
.tf-layout{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:clamp(20px,4cqi,50px);margin-top:20px}
.tf-caption,.tf-pick{display:flex;justify-content:space-between;align-items:center}
.tf-caption{color:var(--dim);font-size:.86rem;margin-bottom:8px}
.tf-caption span{color:var(--copy);font-weight:600}
.tf-chart{--tf-label:clamp(88px,17cqi,102px);display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:var(--tf-label) minmax(0,1fr) var(--tf-label);height:calc(var(--rows)*62px)}
.tf-chart>div{display:grid;grid-auto-rows:1fr;align-items:center}
.tf-chart button{display:grid;align-content:center;min-width:0;min-height:54px;padding-inline:1px;white-space:nowrap;font:.9rem/1.55 var(--code);color:var(--copy);background:var(--paper);border-color:var(--line);border-left:4px solid var(--band)}
.tf-chart button[data-origin]{border-right:4px solid var(--band);border-left:1px solid var(--line)}
.tf-chart button:disabled{opacity:.55}
.tf-chart button[aria-pressed=true],.tf-chart button:enabled:hover{background:color-mix(in srgb,var(--band) 21%,var(--well));border-color:var(--band);color:var(--fg)}
.tf-chart svg{width:100%;height:100%;min-height:0}
.tf-chart path[data-target]{cursor:pointer}
.tf-chart path[data-target]:hover{opacity:1}
.tf-trace{pointer-events:none;stroke:var(--fg);stroke-dasharray:2 8;stroke-linecap:round}
.tf-layout .tf-map p,.tf-layout .tf-sample p{color:var(--copy);font-size:1rem;margin-top:14px}
.tf-pick{gap:10px;min-height:36px;margin-bottom:12px}
.tf-pick strong{font-size:1.36rem}
.tf-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tf-pair>*{display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line);padding:16px;border-radius:13px;gap:7px;line-height:1.5}
.tf-pair>a:hover{background:var(--surface);border-color:var(--mint)}
.tf-pair strong{font:650 1.38rem/1.4 var(--code)}
.tf-pair b{font-size:.94rem;color:var(--dim)}
.tf-pair>div{justify-content:center;align-items:center;color:var(--dim);text-align:center}
.tf-pair>div strong{font-size:1rem}
.tf-pair a>span:last-child{color:var(--mint);font-size:.9rem;margin-top:auto}
.tf-hands>div{display:grid;grid-template-columns:minmax(0,470px) minmax(0,1fr);gap:24px}
.tf-hands .hand-matrix[role=group]>button{background:color-mix(in srgb,var(--band) 40%,var(--well));color:var(--fg)}
.tf-hands .hand-matrix[role=group]>button:is(:hover,[aria-pressed=true]){background:var(--pale);outline:2px solid var(--mint);outline-offset:-2px}
.tf-hands [data-absent]{color:var(--dim)}
.tf-hands [data-show-sample]{color:var(--mint);background:var(--paper);padding:10px 14px}
@container(max-width:765px){
  .tf-layout,.tf-hands>div{grid-template-columns:100%;gap:16px}
  .tf-hands .hand-matrix{width:min(100%,460px)}
  .tf-hands .turn-combos{margin-top:0}
  .tf-pair>*{padding:13px}
}
@container(max-width:390px){
  .tf-chart{--tf-label:80px}
  .tf-chart button{font-size:.81rem}
  .tf-pair>*{padding:10px}
  .tf-pair strong{font-size:1.2rem}
  .tf-layout .tf-map p,.tf-layout .tf-sample p{font-size:.94rem}
}
@media(prefers-reduced-motion:no-preference){
  .tf-chart path[data-target]{animation:tf-reveal .24s ease-out}
  .tf-trace{animation:tf-follow .8s linear 2}
  @keyframes tf-reveal{from{opacity:.15}}
  @keyframes tf-follow{to{stroke-dashoffset:-30}}
}
`;
