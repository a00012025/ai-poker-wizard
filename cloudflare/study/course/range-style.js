export const decisionRangeStyle=`
.decision-range{
  container:dc / inline-size;max-width:536px;margin:29px auto 34px;break-inside:avoid;
  font:500 15px/1.6 var(--text);font-variant-numeric:tabular-nums;
}
/* Reserve a square or 13 rows of 24px plus 12 gaps. A cached intrinsic
   height would move the next paragraph after an offscreen resize. */
@media screen{
  .decision-range>.hand-matrix{content-visibility:auto;width:100%;aspect-ratio:1;min-height:324px}
}
.decision-range figcaption{font-size:clamp(17px,4cqi,20px);font-weight:700;line-height:1.45;text-wrap:pretty}
.dc-filters{display:flex;gap:5px;flex-wrap:wrap;margin-top:12px}
.dc-filters[role=group]:has(> :is(:nth-child(2),:nth-child(4),:nth-child(6)):last-child){
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
}
@container dc (min-width:420px){
  .dc-filters[role=group]:has(> :nth-child(6):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}
}
.dc-filters button{
  min-height:40px;min-width:0;flex:auto;padding:6px 9px;line-height:1.36;overflow-wrap:anywhere;text-wrap:balance;
  color:var(--copy);font-weight:600;font-size:clamp(13px,3.6cqi,15px)
}
.dc-filters button[aria-pressed=true]{background:var(--mint);color:var(--on-accent);border-color:var(--mint)}
.dc-filters [data-dc-mark]{margin-bottom:12px;flex:0 1 auto;border-radius:22px;font-size:13px;padding:6px 14px}
.dc-filters [data-dc-mark]::before{content:"";display:inline-block;height:10px;width:10px;margin-right:7px;border:1px solid currentColor;border-radius:50%}
.dc-filters [data-dc-mark][aria-pressed=true]::before{background:currentColor}
.dc-context{display:grid;margin:12px 0;align-items:end}
.dc-context>div{grid-area:1/1;min-width:0}
.dc-context>[aria-hidden=true]{visibility:hidden;pointer-events:none}
.dc-bar{display:flex;border-radius:4px;overflow:hidden;height:8px}
.dc-bar i{min-width:0}
.decision-range small{display:block;color:var(--dim);font-size:clamp(12px,3.6cqi,14px)}
.dc-header>.dc-bar{margin:9px 0}
.dc-legend{display:flex;gap:2px 14px;flex-wrap:wrap;color:var(--copy);font-size:clamp(13px,3.65cqi,15px)}
.dc-legend span::before{content:"";display:inline-block;width:11px;height:11px;margin-right:5px;border-radius:3px;background:var(--chip)}
.dc-legend b,.dc-mix b{color:var(--fg);font-weight:600}
.dc-details{margin:13px 0 6px}
.dc-status{display:flex;gap:10px;align-items:center;padding-bottom:4px;min-height:40px}
.dc-status a{margin-left:auto;color:var(--mint);font-size:13px;white-space:nowrap;padding-block:8px}
.dc-status a:hover{text-decoration:underline}
.dc-status b{font-weight:700;font-size:21px;color:var(--mint)}
.dc-status span{color:var(--dim);font-size:13px}
.dc-row{display:grid;grid-template-columns:minmax(86px,25%) minmax(0,1fr);align-items:baseline;gap:12px;padding:8px 0 6px;border-top:1px solid var(--line);font-size:14px}
.dc-row>span{color:var(--dim);font-weight:600;text-wrap:balance}
.dc-row[data-current]>span{color:var(--mint);position:relative}
.dc-row[data-current]>span::before{
  content:"";position:absolute;left:-6px;top:calc(50% - .5em);
  width:2px;height:1em;border-radius:1px;background:currentColor
}
.dc-row .dc-bar{margin-bottom:4px;height:5px}
.dc-mix{display:flex;flex-wrap:wrap;gap:3px 8px;color:var(--dim);font-size:clamp(13px,3.55cqi,15px)}
.dc-mix>span{flex:1 0 calc(50% - 4px);white-space:nowrap}
.dc-mix>span::before{content:"";display:inline-block;width:7px;height:7px;border-radius:2px;vertical-align:2px;margin-right:5px;background:var(--chip)}
@container dc (max-width:455px){
  .dc-row:has(.dc-bar){align-items:center;row-gap:6px;padding:9px 0}
  .dc-row:has(.dc-bar)>div{display:contents}
  .dc-row .dc-bar{margin:0}
  .dc-row .dc-mix{grid-column:1/-1}
}
.dc-suits{margin:12px 0 6px;font-size:14px;line-height:1.38}
.dc-suit-title,.dc-suits button{
  display:grid;grid-template-columns:minmax(57px,17%) 52px 1fr 55px;gap:8px;
  width:100%;align-items:center;min-height:34px;text-align:left;
  color:var(--copy);background:none;padding:3px 0;border:none;border-radius:4px
}
.dc-suits button:hover,.dc-suits button[aria-pressed=true]{background:var(--pale)}
.dc-suit-title{padding-bottom:6px;font-size:13px;color:var(--dim)}
.dc-suit-title label{grid-column:3/-1;display:flex;gap:6px;align-items:center;justify-content:flex-end}
.dc-suits[data-portions] :is(.dc-suit-title,button){grid-template-columns:minmax(60px,15%) 55px 55px minmax(28px,1fr) 55px}
.dc-suits[data-portions] label{grid-column:4/-1;min-width:0}
.dc-suits[data-portions] select{min-width:0}
.dc-suits .dc-portion{color:var(--copy)}
.dc-coverage{display:block;margin-top:6px;color:var(--dim);font-size:13px;line-height:1.55}
.dc-breakdown .dc-coverage{color:var(--mint)}
.dc-suit-title select{max-width:100%;min-height:36px;padding:4px 6px;color:var(--copy);font-size:15px}
.dc-suits button>span:first-child{white-space:nowrap}
.dc-suits button>span:last-child{text-align:right}
.dc-suits b{font-weight:550;color:var(--mint)}
.dc-gauge{height:8px;display:block;border-radius:2px;overflow:hidden;background:var(--surface)}
.dc-gauge i{display:block;height:100%}
.dc-suit-result{font-size:14px;color:var(--dim);margin-bottom:10px}
.dc-profile:not(:empty){
  background:var(--paper);border-radius:10px;padding:10px 14px;margin:0 0 12px;
  font-size:clamp(12px,3.55cqi,14px);--first:#eabd73;--second:#70c8c7
}
.dc-eq-head,.dc-distribution{display:flex;justify-content:space-between;flex-wrap:wrap;gap:1px 6px;color:var(--dim)}
.dc-eq-head b:first-of-type,.dc-distribution>span:first-of-type{color:var(--first)}
.dc-eq-head b:last-of-type,.dc-distribution>span:last-of-type{color:var(--second)}
.dc-distribution b{color:var(--copy)}
.dc-hist{height:74px;margin-top:8px;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));border-bottom:1px solid var(--stroke)}
.dc-hist button{
  background:none;border:none;border-radius:4px 4px 0 0;display:flex;align-items:flex-end;
  gap:2px;padding:2px 9% 0;justify-content:center
}
.dc-hist i{flex:1;border-radius:3px 3px 0 0;background:var(--first)}
.dc-hist i+i{background:var(--second)}
.dc-hist button[aria-pressed=true],.dc-hist button:hover{background:var(--surface)}
.dc-hist:has([aria-pressed=true]) button[aria-pressed=false],.dc-muted{opacity:.26}
.decision-range .dc-muted:focus-visible{opacity:1}
.dc-axis{display:flex;justify-content:space-between;color:var(--dim);font-size:12px;margin:1px 0 4px}
@media(prefers-reduced-motion:no-preference){.dc-hist button,.decision-range [data-hand]{transition:opacity .15s ease}}
@container dc (max-width:355px){
  .dc-legend{column-gap:10px}
  .dc-row{grid-template-columns:minmax(78px,25%) minmax(0,1fr);column-gap:6px;font-size:13px}
  .dc-status{gap:7px}
  .dc-status span,.dc-status a{font-size:12px}
  .dc-suits button,.dc-suit-title{gap:4px;font-size:13px;grid-template-columns:55px 49px 1fr 49px}
  .dc-suits[data-portions] :is(.dc-suit-title,button){grid-template-columns:52px 49px 49px minmax(12px,1fr) 49px}
  .dc-suit-title select{font-size:14px}
  .dc-profile:not(:empty){padding-inline:8px}
}
`;
