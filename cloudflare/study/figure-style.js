export const figureStyle=`
.percent-bars{padding-bottom:26px}
.percent-bars .track{background:var(--line)}
.percent-bars .track::before,.percent-bars .track::after{
  content:"";position:absolute;top:-2px;bottom:-2px;width:1px;background:var(--dim);opacity:.65
}
.percent-bars .track::before{left:50%}
.percent-bars .track::after{right:0}
.percent-bars .small-positive::after{content:"";position:absolute;inset:-1px -1px -1px auto;width:2px;background:inherit}
.bar-scale{
  position:absolute;inset:calc(100% + 6px) 0 auto;display:grid;grid-template-columns:repeat(3,1fr);
  font:500 14px/1.4 var(--text);font-variant-numeric:tabular-nums;color:var(--dim)
}
.bar-scale span:nth-child(2){text-align:center}
.bar-scale span:last-child{text-align:right}
.bar-scale+.bar-scale{display:none}
.bar-zoom{display:flex;gap:8px;align-items:center;width:fit-content;min-height:44px;margin-top:6px;color:var(--mint);font-size:15px;cursor:pointer}
.bar-zoom input{width:17px;height:17px;margin:0;cursor:pointer}
.chart:has(.bar-zoom input:checked) .percent-bars{--magnify:var(--zoom-factor)}
.chart:has(.bar-zoom input:checked) .bar-scale{display:none}
.chart:has(.bar-zoom input:checked) .bar-scale+.bar-scale{display:grid;color:var(--mint);font-weight:700}
.chart small{display:block;font-size:14px;line-height:1.7;color:var(--dim);margin-top:14px}
.chart table.heat{width:100%;border-spacing:5px;font-size:16px;font-variant-numeric:tabular-nums}
.chart .heat :is(th,td){font-weight:650;text-align:center;white-space:nowrap}
.chart .heat th{font-size:15px;color:var(--dim)}
.chart .heat th:first-child{text-align:left;padding-right:6px}
.chart .heat td{border-radius:6px;padding:11px 7px 14px;position:relative;background:color-mix(in srgb,var(--shade) calc(var(--weight)*.62),var(--surface))}
.heat td[data-value]::after{position:absolute;left:0;bottom:0;width:var(--weight);height:5px;background:var(--shade);border-radius:4px;content:""}
.mirror>div{display:grid;grid-template-columns:1fr 4.2em 1fr;align-items:center;text-align:center;font-variant-numeric:tabular-nums}
.mirror b{font-size:15px;white-space:nowrap}
.mirror>div:first-child{padding-bottom:5px}
.mirror>div:first-child b:first-child{color:var(--call-light)}
.mirror>div:first-child b:last-child{color:var(--jam-light)}
.opposing{margin-top:6px}
.opposing span{position:relative;isolation:isolate;font-weight:600;font-size:15px;text-align:start;padding:5px 9px;border-left:1px solid #a1afc5}
.opposing span:first-child{border-left:0;border-right:1px solid #a1afc5;text-align:end}
.opposing span:before{content:'';position:absolute;inset:0 auto 0 0;width:var(--size);background:color-mix(in srgb,var(--move) 42%,var(--surface));border-bottom:4px solid var(--move);border-radius:3px;z-index:-1}
.opposing span:first-child:before{left:auto;right:0}
.axis-name{display:flex;justify-content:space-between;flex-wrap:wrap;gap:3px 10px;color:var(--dim);font-size:15px}
.trend output{color:var(--mint);font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
.plot{position:relative;height:170px;margin:12px 4px 48px 15px}
.plot svg{position:absolute;width:100%;height:100%}
.plot button{position:absolute;top:0;height:100%;transform:translateX(-50%);border:none;background:none;border-radius:3px;font-size:14px;font-weight:600}
.plot button span{position:absolute;white-space:nowrap;width:max-content;top:100%;left:50%;transform:translateX(-50%);line-height:2}
.plot button:before{position:absolute;top:var(--y);left:50%;transform:translate(-50%,-50%);width:8px;height:8px;background:var(--well);border:2px solid var(--mint);border-radius:50%;content:''}
.plot button:after{position:absolute;top:var(--y);left:50%;bottom:0;border-left:1px dashed var(--mint);content:'';opacity:0;z-index:-1}
.plot button[aria-pressed=true]{color:var(--mint);font-weight:800}
.plot button[aria-pressed=true]:after{opacity:.6}
.plot button[aria-pressed=true]:before{background:var(--mint);box-shadow:0 0 0 5px #91baff36}
.baseline{position:absolute;right:calc(100% + 5px);transform:translateY(-50%);font-size:13px;color:var(--dim)}
@container (max-width:420px){
  .chart table.heat{font-size:14px;border-spacing:3px}
  .chart .heat td{padding:9px 4px 12px}
  .chart .heat th{font-size:13px}
  .chart .heat th:first-child{padding:0}
  .mirror>div{grid-template-columns:1fr 3.5em 1fr}
  .mirror b,.opposing span,.axis-name{font-size:14px}
  .trend output{font-size:15px}
  .plot button{font-size:clamp(11px,3.9cqi,14px);letter-spacing:-.05em}
}
`;
