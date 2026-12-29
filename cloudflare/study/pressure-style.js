export const pressureStyle=`
.pressure,.risk-strategy{
  max-width:1040px;margin:36px auto;container-type:inline-size;
  color:var(--fg);font-variant-numeric:tabular-nums;
}
.pressure h1{font-size:clamp(26px,4vw,38px);line-height:1.32;margin:6px 0 24px}
.pressure h3{font-size:clamp(17px,2vw,19px);line-height:1.5;margin:0 0 8px}
.pressure p,.risk-compare>p,.risk-extra>p{font-size:15px;line-height:1.8;margin:12px 0 6px;max-width:54em}
.pressure small,.risk-compare>small,.risk-extra>small,.icm-row small,.icm-rows>small{
  display:block;font-size:13px;color:var(--dim);line-height:1.7;
}
.risk-controls,.risk-both,.risk-pair,.chip-sky{display:grid;align-items:start}
.risk-controls{gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));margin:18px 0 12px}
.risk-controls.final{grid-template-columns:1fr 1.45fr 1.1fr 2.25fr 1.25fr}
.risk-controls.lines{grid-template-columns:2fr 1fr 1.6fr}
.risk-controls label,.risk-side label{font-size:13px;color:var(--dim);min-width:0;display:block}
.risk-controls select,.risk-side select{
  display:block;width:100%;min-width:0;max-width:100%;margin-top:5px;border-radius:9px;
  background:var(--well);border:1px solid var(--stroke);padding:9px 8px;color:var(--fg);font-size:15px;line-height:1.4;
  min-height:42px;text-overflow:ellipsis;
}
.risk-controls select:focus,.risk-side select:focus{border-color:var(--mint)}
.ft-shortcut{display:block;background:transparent;border:none;padding:10px 0 2px;color:var(--mint);font-size:14px;line-height:1.6;min-height:44px;text-align:left}
.ft-shortcut:hover{text-decoration:underline}
.risk-strategy h2{scroll-margin-top:88px}
.ft-contrast{padding:14px 16px;margin:16px 0 0;border-radius:12px;background:var(--paper);line-height:1.7}
.ft-contrast strong,.ft-contrast b{display:block;font-size:16px;color:var(--fg)}
.ft-contrast b{color:var(--mint)}
.ft-contrast p,.ft-contrast small{display:block;margin:8px 0 0;font-size:14px}
.ft-contrast small{color:var(--dim)}
.risk-stage,.risk-links,.phase-legend,.risk-key{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.risk-stage,.phase-legend{font-size:13px;color:var(--dim)}
.risk-stage{margin:24px 0 10px}
.risk-stage strong{font-size:16px;color:var(--fg)}
.chip-sky{grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
.chip-sky button{
  display:grid;grid-template-columns:1fr;gap:2px;text-align:left;
  color:var(--dim);border:1px solid var(--line);border-radius:10px;padding:9px 11px;
  background:var(--bg);font:600 13px/1.45 var(--code);min-width:0;
}
.chip-sky b{color:var(--fg);font-size:19px}
.chip-sky i{display:block;height:4px;background:var(--line);border-radius:8px;margin-top:3px}
.chip-sky i:after{display:block;content:'';height:100%;width:var(--stack);background:currentColor;border-radius:inherit}
.chip-sky button[aria-pressed=true]{color:var(--mint);border-color:currentColor;background:var(--pale)}
.chip-sky button.rival{color:var(--coral);border-color:currentColor;background:color-mix(in srgb,var(--coral) 12%,var(--well))}
.chip-sky button:hover{border-color:currentColor}
.risk-pair{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:22px;align-items:stretch;margin:22px 0}
.risk-card,.risk-pair>.risk-rivals,.risk-trend{
  background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:22px;
}
.risk-card{background:var(--paper)}
.risk-both{grid-template-columns:minmax(0,1fr) 34px minmax(0,1fr);gap:6px;margin:18px 0}
.risk-both>[data-reverse]{
  margin-top:32px;background:var(--bg);color:var(--fg);border:1px solid var(--line);
  border-radius:50%;height:34px;line-height:1;padding:0;font-size:20px;
}
.risk-both>[data-reverse]:hover{color:var(--mint);border-color:currentColor}
.risk-reading{color:var(--mint);padding:13px 0 0}
.risk-side:last-child .risk-reading{color:var(--coral)}
.risk-reading b{display:block;font-size:14px;font-weight:600}
.risk-reading strong{display:block;font:700 clamp(30px,4cqi,42px)/1.25 var(--code);letter-spacing:-.04em}
.risk-trend,.risk-rivals,.risk-card{min-width:0}
.phase-legend span:last-child:before{content:'';display:inline-block;background:var(--coral);width:10px;height:10px;border-radius:2px;margin-right:6px}
.phase-river{
  position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(11,minmax(0,1fr));
  --plot-height:120px;--axis:32px;margin:38px 0 18px;
  height:calc(var(--plot-height) + var(--axis));
}
.phase-river svg{
  position:absolute;inset:0;width:100%;height:var(--plot-height);color:var(--mint);
  background:repeating-linear-gradient(0deg,var(--line) 0 1px,transparent 1px 25%);z-index:-2;
}
.phase-river button{position:relative;background:transparent;border:0;border-radius:0;min-width:0;padding:0;line-height:1;color:var(--dim)}
.phase-river button:before{position:absolute;content:'';inset:0 0 var(--axis);z-index:-1}
.phase-river .bubble:before{background:color-mix(in srgb,var(--coral) 13%,transparent)}
.phase-river button[aria-pressed=true]:before,.phase-river button:hover:before{box-shadow:inset 0 -3px var(--mint);background-color:color-mix(in srgb,var(--mint) 10%,transparent)}
.phase-point{position:absolute;inset:0 0 var(--axis)}
.phase-point:not(.missing):before{
  position:absolute;content:'';width:8px;height:8px;left:50%;top:var(--y);transform:translate(-50%,-50%);
  border:2px solid var(--mint);border-radius:50%;background:var(--bg);
}
.phase-point em{
  position:absolute;left:50%;top:var(--y);transform:translate(-50%,calc(-100% - 9px));z-index:1;
  border-radius:5px;color:var(--on-accent);background:var(--mint);padding:4px 6px;font:600 13px/1.3 var(--code);
  visibility:hidden;white-space:nowrap;
}
.phase-river button:is([aria-pressed=true],:hover,:focus-visible) em{visibility:visible}
.phase-river:has(button:hover) button:not(:hover) em{visibility:hidden}
.phase-river button:is([aria-pressed=true],:hover,:focus-visible) .phase-point:not(.missing):before{
  background:var(--mint);box-shadow:0 0 0 4px color-mix(in srgb,var(--mint) 19%,transparent);
}
.phase-label{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font:500 13px/1.25 var(--code);white-space:nowrap}
.phase-river .bubble .phase-label{color:var(--coral)}
.phase-river button[aria-pressed=true] .phase-label{font-weight:bold;color:var(--mint)}
.risk-ranking{margin:9px 0}
.risk-ranking button{
  background:transparent;border:0;
  display:grid;grid-template-columns:52px 50px minmax(0,1fr) 44px;align-items:center;
  width:100%;text-align:left;gap:6px;border-radius:7px;font:500 13px/1.4 var(--code);padding:8px;
}
.risk-ranking span{color:var(--dim)}
.risk-ranking strong{text-align:right}
.risk-ranking i{display:block;height:8px;border-radius:10px;background:var(--paper)}
.risk-ranking i i{background:var(--mint)}
.risk-ranking button:hover{background:var(--paper)}
.risk-ranking button[aria-pressed=true]{color:var(--coral);background:color-mix(in srgb,var(--coral) 12%,var(--well));outline:1px solid var(--coral)}
.risk-ranking [aria-pressed=true] i i{background:var(--coral)}
.risk-extra{border-top:1px solid var(--line)}
.risk-extra>summary{padding:14px 0;color:var(--mint);font-size:15px;font-weight:600;cursor:pointer}
.risk-extra[open]{padding-bottom:16px}
.risk-extra>.risk-rivals,.risk-map{max-width:660px}
.risk-map{width:100%;border-spacing:3px;table-layout:fixed;margin:10px auto;color:var(--dim);font:500 14px/1.5 var(--code);text-align:center}
.risk-map td,.risk-map th{padding:0}
.risk-map sup{font-size:.76em}
.risk-map button{border:0;width:100%;display:block;padding:0;border-radius:5px;height:40px;font:inherit;font-weight:600;color:var(--fg);background:var(--surface)}
.risk-map [data-tone="1"]{background:color-mix(in srgb,var(--mint) 11%,var(--surface))}
.risk-map [data-tone="2"]{background:color-mix(in srgb,var(--mint) 23%,var(--surface))}
.risk-map [data-tone="3"]{background:color-mix(in srgb,var(--mint) 34%,var(--surface))}
.risk-map [data-tone="4"]{background:var(--mint);color:var(--on-accent)}
.risk-map button[aria-pressed=true],.risk-map button:hover{box-shadow:inset 0 0 0 2px var(--coral),inset 0 0 0 3px var(--well)}
.risk-links{border-top:1px solid var(--line);font-size:14px}
.risk-links>a{color:var(--mint)}
.risk-key{justify-content:flex-start;gap:5px 20px;font-size:13px;margin:16px 0}
.risk-key i{display:inline-block;width:11px;height:11px;margin-right:6px;border-radius:3px}
.icm-rows{margin-top:12px}
.icm-rows>small{margin-bottom:8px;color:var(--copy)}
.icm-row small.icm-seat{display:inline;margin-left:.3em}
.icm-row{
  background:transparent;border:0;border-radius:0;
  display:grid;width:100%;grid-template-columns:minmax(240px,2fr) minmax(80px,3fr) 92px;align-items:center;
  gap:14px;padding:15px 8px;border-top:1px solid var(--line);text-align:left;
}
.icm-row:hover{background:var(--paper)}
.icm-bar{display:flex;height:14px;border-radius:5px;background:var(--paper);overflow:hidden}
.icm-row b{white-space:nowrap;text-align:right;font:700 16px/1.5 var(--code)}
.risk-details{scroll-margin-top:70px}
.ft-seating,.risk-extra[data-panel=seating]>[data-comparison]{
  padding:clamp(10px,2cqi,22px);background:var(--paper);font-size:15px;line-height:1.7
}
.ft-seating{border-radius:15px 15px 0 0}
.ft-seating label,.ft-seating small,.ft-sides small{display:block;font-size:14px;color:var(--dim)}
.ft-seating select,.ft-sides button{
  font-size:15px;min-height:42px;margin-top:6px;padding:8px;border-radius:8px;
  border:1px solid var(--stroke);background:var(--well);color:var(--fg)
}
.ft-seating select{width:100%;display:block;max-width:100%;margin-bottom:14px;text-overflow:ellipsis}
.ft-seating h3{font-size:18px;line-height:1.5;margin:0 0 4px}
.risk-extra[data-panel=seating]>[data-comparison]{padding-top:0;border-radius:0 0 15px 15px}
.ft-order{
  display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;
  color:var(--fg);font:600 14px/1.65 var(--code);text-align:center
}
.ft-order span{display:grid;background:var(--well);border:1px solid var(--line);border-radius:8px;padding:7px 0}
.ft-order .folded{color:var(--dim);background:transparent}
.ft-order .hero{color:var(--mint);border-color:currentColor}
.ft-order .cover{color:var(--coral);border-color:currentColor}
.ft-order+p{margin:10px 0 16px}
.ft-sides{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.ft-sides table{width:100%;margin-top:6px;border-collapse:collapse;font-size:14px}
.ft-sides td,.ft-sides th{padding:6px 0;text-align:center;border-top:1px solid var(--line)}
.ft-sides th{font-weight:500}
.ft-sides th:first-child{text-align:left}
.ft-sides tr.selected th{font-weight:700;color:var(--mint)}
.ft-sides td span{
  display:inline-block;min-width:2.8em;padding:1px 2px;border-radius:4px;
  background:color-mix(in srgb,var(--mint) var(--risk),var(--well))
}
.ft-sides td:last-child span{background:color-mix(in srgb,var(--coral) var(--risk),var(--well))}
.ft-sides button{margin-top:12px;padding-inline:12px;color:var(--mint)}
.ft-sides button:hover{border-color:currentColor}
.ft-mix{font-size:14px;display:grid;align-items:center;grid-template-columns:44px 1fr 76px;gap:6px;margin:10px 0}
.ft-mix strong{text-align:right}
.ft-mix>.icm-bar{grid-column:2;grid-row:1}
@container(max-width:730px){
  .ft-sides{grid-template-columns:minmax(0,1fr);gap:14px}
  .ft-order{grid-template-columns:repeat(4,minmax(0,1fr))}
}
@container(max-width:415px){
  .ft-sides table,.ft-order{font-size:13px}
  .ft-sides td span{min-width:2.6em;padding-inline:0}
  .ft-order{gap:4px}
  .ft-mix{grid-template-columns:43px 1fr}
  .ft-mix>.icm-bar{grid-column:1/-1;grid-row:2}
}
@container(max-width:859px){
  .risk-pair{grid-template-columns:1fr;gap:14px}
  .risk-controls.final{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .risk-controls.final label:has([data-filter=id]){grid-column:1/-1;grid-row:3}
  .chip-sky button{padding:8px 6px;font-size:12px}
}
@container(max-width:600px){
  .pressure h1{font-size:26px}
  .risk-controls:not(.final):has([data-filter=id]){grid-template-columns:minmax(0,1fr)}
  .risk-controls.lines{grid-template-columns:1fr 1.6fr}
  .risk-controls.lines label:first-child{grid-column:1/-1}
  .chip-sky{grid-template-columns:repeat(4,minmax(0,1fr))}
  .chip-sky button{gap:0;padding:6px 9px}
  .chip-sky b{font-size:16px}
  .risk-card,.risk-pair>.risk-rivals,.risk-trend{padding:15px}
  .phase-river{--plot-height:105px}
  .phase-label{font-size:12px}
  .risk-map{font-size:clamp(10px,3.4cqi,13px);border-spacing:1px}
  .risk-map button{height:36px}
  .risk-map th:first-child{width:13%}
  .icm-row{grid-template-columns:1fr 88px;gap:8px;padding:14px 0}
  .icm-bar{grid-row:2;grid-column:1/-1}
  .icm-row b{grid-row:1;grid-column:2}
}
@container(max-width:360px){
  .risk-key{gap:5px 11px;font-size:12px}
  .risk-key i{width:9px;height:9px;margin-right:4px}
  .risk-controls select,.risk-side select{padding-inline:5px;font-size:13px}
  .risk-controls{gap:7px}
  .risk-both{grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr);gap:3px}
  .risk-trend,.risk-card,.risk-pair>.risk-rivals{padding:12px}
  .risk-ranking button{grid-template-columns:46px 42px minmax(0,1fr) 39px;padding:9px 5px}
  .phase-label{font-size:11px}
  .phase-river button:first-of-type em{left:85%}
  .phase-river button:last-of-type em{left:15%}
}
`;
