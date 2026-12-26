export const figureStyle=`
.split-window{font-size:15px;font-variant-numeric:tabular-nums}
.split-window .fold-controls>div{width:100%}
.split-window .fold-controls button{flex:auto;padding-inline:4px}
.split-window small{display:block;margin:10px 0;color:var(--dim);font-size:14px;line-height:1.7}
.split-line{margin:24px 0}
.split-line>div,.split-ends{display:flex;justify-content:space-between;align-items:center}
.split-line strong{font:700 21px var(--text)}
.split-line>div>b,.split-window output{color:var(--mint);font-weight:700}
.split-line .split-bar{height:13px;overflow:hidden;border-radius:4px;margin:8px 0}
.split-bar i{height:100%}
.chance-win{background:#61bcb1}
.chance-split{background:#f4c47b}
.chance-loss{background:#ae818e}
.split-odds>span{font-size:14px;color:var(--dim)}
.split-odds b{display:block;color:var(--copy);font-size:15px}
.split-odds i{display:inline-block;border-radius:2px;width:9px;height:9px;margin-right:5px}
.split-window label{display:grid;grid-template-columns:1fr auto;align-items:center}
.split-window input{grid-column:1/-1;width:100%;height:36px;margin:0;accent-color:var(--mint);cursor:pointer}
.split-ends{color:var(--dim);font-size:13px}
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
.opposing span{position:relative;isolation:isolate;font-weight:600;font-size:15px;text-align:start;padding:5px 9px;border-left:1px solid var(--dim)}
.opposing span:first-child{border-left:0;border-right:1px solid var(--dim);text-align:end}
.opposing span:before{content:'';position:absolute;inset:0 auto 0 0;width:var(--size);background:color-mix(in srgb,var(--move) 42%,var(--surface));border-bottom:4px solid var(--move);border-radius:3px;z-index:-1}
.opposing span:first-child:before{left:auto;right:0}
.axis-name{display:flex;justify-content:space-between;flex-wrap:wrap;gap:3px 10px;color:var(--dim);font-size:15px}
.trend output{color:var(--mint);font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
.plot{position:relative;height:170px;margin:12px 4px 48px 15px}
.plot.frequency{margin-left:32px}
.plot svg{position:absolute;width:100%;height:100%}
.plot button{position:absolute;top:0;height:100%;transform:translateX(-50%);border:none;background:none;border-radius:3px;font-size:14px;font-weight:600}
.plot button span{position:absolute;white-space:nowrap;width:max-content;top:100%;left:50%;transform:translateX(-50%);line-height:2}
.plot button:before{position:absolute;top:var(--y);left:50%;transform:translate(-50%,-50%);width:8px;height:8px;background:var(--well);border:2px solid var(--curve,var(--mint));border-radius:50%;content:''}
.plot button:after{position:absolute;top:var(--y);left:50%;bottom:0;border-left:1px dashed var(--mint);content:'';opacity:0;z-index:-1}
.plot button[aria-pressed=true]{color:var(--mint);font-weight:800}
.plot button[aria-pressed=true]:after{opacity:.6}
.plot button[aria-pressed=true]:before{background:var(--curve,var(--mint));box-shadow:0 0 0 5px #e8be7a36}
.baseline{position:absolute;white-space:nowrap;right:calc(100% + 5px);transform:translateY(-50%);font-size:13px;color:var(--dim)}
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
@container (max-width:330px){
  .chart .heat th span{display:block}
  .chart .heat:has(th:nth-child(5)) td{padding-inline:1px}
}

.fold-window{container-type:inline-size;line-height:1.5}
.fold-controls,.fold-controls>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.fold-controls{justify-content:space-between;gap:12px}
.fold-controls span{font-size:14px;color:var(--dim);margin-right:2px}
.fold-controls button{color:var(--copy);font:650 14px/1.5 var(--text);min-height:40px;min-width:44px;background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:5px 11px;cursor:pointer}
.fold-controls [aria-pressed=true]{background:var(--mint);color:var(--on-accent);border-color:var(--mint)}
.fold-controls [data-jammer][aria-pressed=true]{background:#522977;color:#fff;border-color:#c595fa}
.fold-field{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin:20px auto}
.fold-field span{display:grid;justify-items:center;gap:6px;color:var(--dim);border-radius:9px;background:var(--paper);border:1px solid transparent;padding:8px 0}
.fold-field b{font:650 13px/1.4 var(--code)}
.fold-field small,.fold-window>small{font:500 13px/1.6 var(--text);color:inherit}
.fold-field i{display:block;position:relative;width:31px;height:24px;color:var(--stroke)}
.fold-field i:before,.fold-field i:after{content:'';position:absolute;inset:0 auto 0 1px;width:17px;border:1px solid currentColor;border-radius:3px;background:repeating-linear-gradient(45deg,#231a12 0 2px,currentColor 2px 4px);transform:rotate(-11deg)}
.fold-field i:after{left:auto;right:1px;transform:rotate(11deg)}
.fold-field .fc-hero{color:var(--gold);border-color:var(--mint)}
.fold-field .fc-hero i{color:var(--mint)}
.fold-field .fc-jam{color:var(--jam-light);border-color:#9054cc}
.fold-field .fc-jam i{color:var(--jam-light)}
.fold-field [data-known=true] i{color:var(--dim);transform:rotate(90deg) scale(.79)}
.fold-field [data-known=true] small{color:var(--copy)}
.fold-window output{display:grid;grid-template-columns:repeat(3,1fr);row-gap:8px;text-align:center;align-items:center;margin:0 0 12px;padding:12px 0;border-block:1px solid var(--line)}
.fold-window output div{display:grid;gap:3px}
.fold-window output b{font:700 clamp(15px,4cqi,22px)/1.5 var(--code);color:var(--fg)}
.fold-window output div+div{border-left:1px solid var(--line)}
.fold-window output [data-loss=false]{color:var(--mint)}
.fold-window output [data-loss=true]{color:var(--coral)}
.fold-window output small{grid-column:1/-1}
.fold-window output span,.fold-window output small,.fold-window>small{color:var(--dim);font-size:13px}
@container (max-width:460px){.fold-field{grid-template-columns:repeat(4,1fr)}.fold-controls button{padding-inline:8px}}
@container (max-width:320px){
  .fold-controls span{width:100%;font-size:13px}
  .fold-window output b{font-size:clamp(12px,5.35cqi,15px)}
  .fold-controls>div{width:100%;gap:4px}.fold-controls button{flex:1;padding-inline:1px;font-size:13px}
}
@media (prefers-reduced-motion:no-preference){
  .fold-field [data-known=true] i{animation:fold-down .32s cubic-bezier(.22,.7,.22,1) both}
  @keyframes fold-down{from{transform:rotate(0) scale(1)}}
}
`;
