export const knockoutStyle=`
.ko-lab h1 span{display:inline-block}
.ko-lab{--standard:var(--call-light);--prize:#ffbd82}
.ko-lab .regular{--tone:var(--standard)}
.ko-lab .knockout{--tone:var(--prize)}
.ko-lab .ko-filters{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,.76fr);gap:12px 16px;margin:20px 0}
.ko-filters label{line-height:1.5}
.ko-filters label select{min-width:0}
.ko-lab .ko-notice{margin:0 0 16px;color:var(--prize);font-size:15px}
.ko-seats{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;margin:16px 0 28px;scroll-margin-top:24px}
.ko-seats span{position:relative;overflow:hidden;font-size:14px;text-align:center;padding:8px 0;color:var(--dim);border-radius:9px;background:var(--paper);border:1px solid var(--line)}
.ko-seats b{display:block;font-size:16px;color:var(--fg)}
.ko-seats i{position:absolute;inset:auto auto 0 0;height:3px;background:var(--dim)}
.ko-seats .ko-actor{background:var(--pale);color:var(--mint);border-color:var(--mint)}
.ko-seats .ko-actor i{background:var(--mint)}
.ko-seats .ko-folded{background:transparent}
.ko-seats .ko-folded b{color:var(--dim);font-weight:500}
.ko-seats .ko-folded i{background:var(--stroke)}
.ko-reading{margin-bottom:24px}
.ko-result h2{margin:4px 0 8px}
.ko-result p{max-width:42em;font-size:17px}
.ko-result .ko-coverage{margin-top:10px;font-size:15px;color:var(--dim)}
.ko-result .ko-prizes{margin-top:10px;font-size:15px}
.ko-result .ko-prizes summary{color:var(--prize);margin:0;padding-block:6px}
.ko-result .ko-prizes p{margin:4px 0;font-size:14px;color:var(--dim)}
.ko-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;margin-top:20px}
.ko-single{display:grid;grid-template-columns:1.05fr 1fr;gap:30px;align-items:center}
.ko-single .ko-grid{display:block;min-width:0;margin-top:0}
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
.ko-plot button:after{content:'';position:absolute;inset:-8px 0 -34px;border-radius:6px;z-index:-1;background:var(--mint);opacity:0;transition:opacity .12s}
.ko-plot button:hover:after{opacity:.07}
.ko-plot button[aria-pressed=true]:after{opacity:.16}
.ko-plot i{position:absolute;left:50%;top:calc(100% - var(--score));width:9px;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--tone)}
.ko-plot i.regular{width:14px;background:var(--paper);border:2px solid var(--tone)}
.ko-plot b{white-space:nowrap;position:absolute;left:50%;top:calc(100% + 10px);transform:translateX(-50%);font:600 clamp(11px,3.8cqi,14px)/1.5 var(--text);font-variant-numeric:tabular-nums}
.ko-plot button:disabled{color:var(--dim)}
.ko-timeline small,.ko-foot,.ko-half small{font-size:14px;color:var(--dim)}
.ko-split{display:grid;gap:24px;grid-template-columns:repeat(2,minmax(0,1fr))}
.ko-half>div:first-child{display:flex;flex-direction:column;color:var(--tone)}
.ko-half strong{font-size:clamp(22px,3vw,30px);font-variant-numeric:tabular-nums}
.ko-distribution{display:flex;overflow:hidden;border-radius:3px;height:12px;margin:10px 0 15px}
.ko-half p{display:flex;align-items:center;gap:6px;margin:7px 0;font-size:14px}
.ko-half p b{margin-left:auto;color:var(--fg);font-variant-numeric:tabular-nums;white-space:nowrap}
.ko-half p i{width:9px;height:9px;border-radius:2px;flex:none}
.ko-rotation{margin:0 0 22px;padding:18px 0;border-block:1px solid var(--line)}
.ko-rotation p{margin:6px 0 14px;color:var(--dim);font-size:15px}
.ko-rotation>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,284px),1fr));gap:12px}
.ko-rotation button{display:grid;gap:4px;text-align:left;padding:14px 18px;color:var(--copy);font-size:15px;line-height:1.6;background:var(--paper);border:1px solid var(--stroke);border-radius:12px}
.ko-rotation button:hover{border-color:var(--mint)}
.ko-rotation b{display:flex;justify-content:space-between;color:var(--mint);font-size:17px}
.ko-rotation small{font-size:14px;color:var(--dim)}
.ko-lab>details>summary{padding:12px 0}
.ko-foot{max-width:52em;margin-top:20px}
.ko-foot p{margin:8px 0;color:inherit}
@container(max-width:418px){
  .ko-plot{display:grid;gap:3px;height:auto;margin:34px 8px 12px 40px;border:0;border-inline:1px solid var(--stroke)}
  .ko-plot svg{display:none}
  .ko-plot small:first-child{inset:-26px -6px auto auto}
  .ko-plot small:nth-child(2){inset:-26px auto auto -6px}
  .ko-plot button{min-height:35px;padding:0;background:linear-gradient(var(--stroke),var(--stroke)) center/100% 1px no-repeat}
  .ko-plot button:after{inset:0 -8px 0 -43px}
  .ko-plot i{left:var(--score);top:50%}
  .ko-plot b{left:auto;right:calc(100% + 12px);top:50%;transform:translateY(-50%);font-size:13px}
}
@media(max-width:1040px){
  .ko-grid{grid-template-columns:1fr}
  .ko-single{display:block}
  .ko-single .ko-grid{margin-top:16px}
  .ko-split{grid-row:1}
  .ko-half>div:first-child{flex-direction:row;align-items:baseline;justify-content:space-between}
}
@media(max-width:810px){
  .ko-lab .ko-filters{grid-template-columns:repeat(12,minmax(0,1fr));gap:10px 8px}
  .ko-filters label{grid-column:span 6}
  .ko-filters label:nth-child(1){grid-column:span 7}
  .ko-filters label:nth-child(2),.ko-filters label:nth-child(4){grid-column:1/-1}
  .ko-filters label:nth-child(3){grid-column:8/13;grid-row:1}
  .ko-lab .ko-filters label select{padding-inline:7px}
}
@media(max-width:630px){
  .ko-seats{grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:18px}
  .ko-seats span{padding:3px 1px 6px;line-height:1.55}
  .ko-head{font-size:14px;gap:12px}
  .ko-timeline,.ko-split{padding:14px}
  .ko-split{gap:14px}
  .ko-half>div:first-child{flex-direction:column}
  .ko-half p{gap:4px}
  .ko-distribution{height:9px}
  .ko-result .eyebrow{font-size:14px}
  .ko-result h2{font-size:clamp(17px,5.5vw,21px)}
  .ko-result p{font-size:16px}
}
@media(max-width:450px){
  .ko-half p{display:grid;grid-template-columns:9px 1fr;gap:0 6px;line-height:1.5;color:var(--dim)}
  .ko-half p b{grid-column:2;margin:0;font-size:16px}
  .ko-half p:not(:has(i)){display:block}
  .ko-rotation button{padding:12px 14px}
}
`;
