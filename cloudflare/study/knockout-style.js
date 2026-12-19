export const knockoutStyle=`
.ko-lab h1 span{display:inline-block}
.ko-lab{--standard:#80b6ff;--prize:#ffbd82}
.ko-lab .regular{--tone:var(--standard)}
.ko-lab .knockout{--tone:var(--prize)}
.ko-lab .ko-filters{display:grid;grid-template-columns:1.5fr 1.25fr 1fr 1fr;gap:16px;margin:24px 0 18px}
.ko-seats{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin:16px 0 30px}
.ko-seats span{font-size:14px;text-align:center;padding:8px 0;color:var(--dim);border-radius:9px;border:1px solid var(--line)}
.ko-seats b{display:block;font-size:16px;color:var(--fg)}
.ko-seats .ko-actor{background:var(--pale);color:var(--mint);border-color:var(--mint)}
.ko-result h2{margin:4px 0 8px}
.ko-result p{max-width:42em;font-size:17px}
.ko-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:16px;margin:22px 0}
.ko-timeline,.ko-split{border-radius:14px;background:var(--paper);padding:22px;min-width:0}
.ko-timeline{container-type:inline-size}
.ko-head{display:flex;align-items:center;gap:18px;font-weight:650}
.ko-head span{color:var(--tone);display:flex;gap:6px;align-items:center}
.ko-head span:first-child{margin-left:auto}
.ko-head span:before{content:'';height:9px;width:9px;border-radius:50%;background:currentColor}
.ko-head .regular:before{border:2px solid currentColor;background:transparent}
.ko-plot{display:flex;position:relative;height:160px;border-block:1px solid var(--stroke);margin:22px 0 43px 36px;isolation:isolate}
.ko-plot small{white-space:nowrap;position:absolute;right:calc(100% + 4px);font-size:12px}
.ko-plot small:first-child{top:-.85em}.ko-plot small:nth-child(2){bottom:-.85em}
.ko-plot svg{position:absolute;width:100%;height:100%;overflow:visible;pointer-events:none}
.ko-plot path{fill:none;stroke:var(--tone);stroke-width:2;vector-effect:non-scaling-stroke}
.ko-plot path.regular{stroke-dasharray:5 3}
.ko-plot button{position:relative;flex:1;min-width:0;border:0;background:transparent}
.ko-plot button:after{content:'';position:absolute;inset:-8px 0 -34px;border-radius:6px;z-index:-1;background:#91baff;opacity:0;transition:opacity .12s}
.ko-plot button:hover:after{opacity:.07}
.ko-plot button[aria-pressed=true]:after{opacity:.16}
.ko-plot i{position:absolute;left:50%;width:9px;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--tone)}
.ko-plot i.regular{width:14px;background:var(--paper);border:2px solid var(--tone)}
.ko-plot b{white-space:nowrap;position:absolute;left:50%;top:calc(100% + 10px);transform:translateX(-50%);font:600 clamp(11px,3.8cqi,14px)/1.5 var(--text);font-variant-numeric:tabular-nums}
.ko-plot button:disabled{color:var(--dim)}
.ko-timeline small,.ko-foot,.ko-half small{font-size:14px;color:var(--dim)}
.ko-split{display:grid;gap:28px;grid-template-columns:repeat(2,minmax(0,1fr))}
.ko-split:only-child{grid-column:1/-1}
.ko-half>div:first-child{display:flex;flex-direction:column;color:var(--tone)}
.ko-half strong{font-size:clamp(22px,3vw,30px);font-variant-numeric:tabular-nums}
.ko-distribution{display:flex;overflow:hidden;border-radius:3px;height:12px;margin:10px 0 15px}
.ko-half p{display:flex;align-items:center;gap:6px;margin:7px 0;font-size:14px}
.ko-half p b{margin-left:auto;color:var(--fg);font-variant-numeric:tabular-nums;white-space:nowrap}
.ko-half p i{width:9px;height:9px;border-radius:2px;flex:none}
.ko-lab summary{color:var(--mint);padding:12px 0}
.ko-foot{max-width:52em;margin-top:20px}
.ko-foot p{margin:8px 0;color:inherit}
@media(max-width:1030px){
  .ko-grid{grid-template-columns:1fr}
  .ko-lab .ko-filters{grid-template-columns:1fr 1fr}
  .ko-half>div:first-child{flex-direction:row;align-items:baseline;justify-content:space-between}
}
@media(max-width:630px){
  .ko-lab .ko-filters{gap:10px}
  .ko-filters label:nth-child(-n+2){grid-column:1/-1}
  .ko-filters label select{padding-inline:7px}
  .ko-seats{grid-template-columns:repeat(4,1fr);margin-bottom:18px}
  .ko-seats span{padding:3px}
  .ko-head{font-size:14px;gap:12px}
  .ko-timeline,.ko-split{padding:14px}
  .ko-split{gap:18px}
  .ko-half>div:first-child{flex-direction:column}
  .ko-plot{margin-left:33px}
  .ko-plot small{font-size:11px}
  .ko-half p{flex-wrap:wrap;gap:3px;font-size:13px}
}
@media(max-width:380px){
  .ko-half p b{width:100%;padding-left:13px}
  .ko-plot b{font-size:10px}
  .ko-timeline{padding-inline:10px}
}
`;
