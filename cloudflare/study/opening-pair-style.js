export const openingPairStyle=`
.opening-pair{
  container:opening-pair / inline-size;margin:28px 0;padding:clamp(12px,2.6vw,22px);
  background:linear-gradient(140deg,var(--pale),var(--well) 50%);border:1px solid var(--line);border-radius:18px;
  font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums;break-inside:avoid;
}
.opening-pair figcaption{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;margin-bottom:14px}
.opening-pair figcaption strong{font-size:20px}
.opening-pair figcaption span,.op-choose>span,.op-hand,.op-key{font-size:14px;color:var(--dim)}
.op-layout{display:grid;grid-template-columns:1.16fr 1fr;grid-template-areas:"tabs hand" "map hand";gap:10px 22px;align-items:start}
.op-choose{grid-area:tabs;display:grid;grid-template-columns:1fr 1fr;gap:7px}
.op-choose>span{grid-column:1/-1}
.op-choose button{display:grid;grid-template-columns:1fr auto;align-items:baseline;text-align:left;padding:7px 10px;white-space:nowrap}
.op-choose button b{font-size:14px}
.op-choose button small{grid-column:1/-1;font-size:13px;color:var(--copy);margin-top:3px}
.op-choose button strong{grid-column:1/-1;line-height:1.35;font-size:20px}
.op-choose button span{font-size:13px;color:var(--copy);white-space:nowrap}
.op-choose button[aria-pressed=true],.op-move button[aria-pressed=true]{background:var(--pale);border-color:var(--mint);color:var(--mint)}
.op-map{grid-area:map}
.op-key{display:flex;gap:12px;justify-content:center;margin-top:9px}
.op-key span::before,.op-alt span:first-child::before,.op-choose small::before{
  display:inline-block;content:"";width:9px;height:9px;border-radius:3px;margin-right:5px;background:var(--chip)
}
.op-lock{grid-area:hand;position:relative}
.op-lock>button{position:absolute;right:0;top:4px;min-height:34px;padding:4px 10px;border-color:var(--line);color:var(--mint);font-size:14px}
.op-lock output{scroll-margin-block:24px;display:grid;grid-template-columns:1fr 1fr;gap:12px 8px}
.op-hand{grid-column:1/-1;display:flex;align-items:baseline;gap:12px}
.op-hand strong{font:700 28px/1.5 var(--code);color:var(--fg)}
.op-column{display:grid;align-content:start;gap:4px;padding:13px 10px;border-radius:12px;background:var(--surface);text-align:center;border:1px solid transparent;transition:border-color .2s}
.op-column>b{font-size:14px;color:var(--copy);white-space:nowrap}
.op-column>strong{font-size:clamp(22px,4cqi,27px);line-height:1.25}
.op-column>span{font-size:14px;color:var(--copy)}
.op-column .op-price{color:var(--raise-light);font-weight:650}
.op-column .op-edge{color:var(--fg);font-weight:600;font-size:15px}
.opening-pair[data-view=multi] [data-pair-side=multi],.opening-pair[data-view=single] [data-pair-side=single]{border-color:var(--mint)}
.op-meter{display:flex;overflow:hidden;height:7px;border-radius:2px;margin:10px 0 4px}
.op-alt{display:grid;grid-template-columns:auto 1fr;align-items:baseline;gap:2px 6px;text-align:right;border-top:1px solid var(--line);padding-top:10px;margin-top:6px}
.op-alt span:not(:first-child){grid-column:1/-1;color:var(--dim)}
.op-lock>p,.op-swaps p,.op-note{font-size:14px;line-height:1.7;color:var(--dim);margin-top:12px}
.op-swaps{margin-top:20px;padding-top:18px;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;gap:6px 20px}
.op-swaps>b,.op-swaps p{grid-column:1/-1;text-wrap:pretty}
.op-swaps p{margin:0 0 4px}
.op-move{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;font-size:14px}
.op-move>span{grid-column:1/-1;color:var(--copy)}
.op-move:only-of-type{grid-column:1/-1}
.op-move button{font-size:14px;min-height:40px;padding:5px 5px 3px;color:var(--copy)}
.op-move button::after{display:block;content:"";height:2px;margin-top:4px;border-radius:2px;width:var(--magnitude);background:var(--mint)}
.op-move button b{font-family:var(--code);font-size:15px;color:var(--fg)}
.op-links{display:flex;align-items:center;gap:0 18px;flex-wrap:wrap;margin-top:14px;border-top:1px solid var(--line);padding-top:10px;font-size:14px}
.op-links span{margin-right:auto;color:var(--copy)}
.op-links a{font-weight:600;padding:8px 0;color:var(--mint)}
@media(hover:hover){.opening-pair button:not([data-slot]):hover{border-color:var(--mint)}}
@media(prefers-reduced-motion:no-preference){
  .op-map button[data-slot]{transition:background-color .22s,color .22s}
  .op-lock output>span{animation:pair-show .16s ease-out}
  @keyframes pair-show{from{opacity:.6;translate:0 2px}}
}
@container opening-pair (min-width:552px) and (max-width:616px){
  .op-layout{grid-template-columns:1fr 268px;column-gap:16px}
  .op-choose button,.op-column{padding-inline:7px}
  .op-column>b,.op-column .op-edge{font-size:13px}
}
@container opening-pair (width<552px){
  .op-layout{grid-template-columns:1fr;grid-template-areas:"tabs" "hand" "map";gap:10px}
  .op-map{width:min(100%,440px);justify-self:center}
  .op-lock output{row-gap:6px}
  .op-lock>p{margin-top:8px}
  .op-column{padding:9px 8px;gap:1px}
  .op-column>strong{font-size:24px}
  .op-alt{padding-top:6px;margin-top:2px}
  .op-meter{margin:5px 0}
  .op-swaps{grid-template-columns:1fr}
  .op-links span{width:100%}
  .op-move{grid-template-columns:1.25fr 1fr 1fr;align-items:center}
  .op-move>span{grid-column:auto}
}
@container opening-pair (max-width:355px){
  .opening-pair figcaption strong{font-size:16px}
  .opening-pair figcaption span{font-size:12px}
  .op-column{padding-inline:7px}
  .op-choose button{padding-inline:7px}
  .op-choose button strong{font-size:18px}
  .op-choose button b,.op-choose button span,.op-column>b{font-size:13px}
  .op-column .op-edge{font-size:13px}
  .op-hand{gap:8px}
  .op-move,.op-move button{font-size:13px}
  .op-move button b{font-size:14px}
}
`;
