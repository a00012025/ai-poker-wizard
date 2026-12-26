export const jamShiftStyle=`
.jam-shift{
  container:jam-shift / inline-size;
  margin:26px 0;padding:clamp(12px,3vw,22px);border:1px solid var(--line);border-radius:16px;
  background:var(--paper);font-size:16px;font-variant-numeric:tabular-nums;line-height:1.5;break-inside:avoid;
}
.jam-shift figcaption{font-size:19px;font-weight:700;text-wrap:balance}
.jam-shift p{margin:8px 0 14px;line-height:1.65;font-size:14px;color:var(--dim)}
.jam-shift p:last-child{margin:14px 0 0}
.js-pick,.js-rate,.js-counts{display:flex;align-items:center;gap:6px}
.js-pick{flex-wrap:wrap}
.js-pick button{flex:1 0 3em;padding:8px 3px;font:600 15px/1.3 var(--code);min-height:42px}
.js-pick button[aria-pressed=true]{background:var(--jam-ink);color:white;border-color:var(--jam-ink)}
.js-rate{justify-content:space-between;margin-top:12px;white-space:nowrap}
.js-rate button{padding:6px 10px;min-height:36px;font-size:14px}
.jam-shift input{display:block;width:100%;margin:0 0 10px;height:38px;accent-color:var(--jam-ink);cursor:pointer}
.js-head,.js-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px;white-space:nowrap}
.js-head{font-size:14px;color:var(--dim);padding-bottom:6px}
.js-head span:last-child,.js-row b:last-of-type{text-align:right}
.jam-shift output{display:block}
.js-row{padding:11px 0;border-block-start:1px solid var(--line);font-size:18px}
.js-row b:first-child{font-family:var(--code)}
.js-row [data-sign="1"]{color:var(--mint)}
.js-counts{grid-column:1/-1;justify-content:space-between;font-size:14px;color:var(--dim)}
@container jam-shift (width<460px){
  .js-row{font-size:16px}
  .js-counts{display:grid;gap:0}
}
@container jam-shift (width<340px){
  .jam-shift figcaption{font-size:17px}
  .js-rate,.js-pick button,.js-head,.js-row{font-size:14px}
  .js-pick{gap:4px}
  .js-rate button{padding-inline:6px}
  .js-counts{font-size:13px}
}
`;
