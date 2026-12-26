export const openingOverlapStyle=`
.opening-overlap{
  container:opening-overlap / inline-size;
  margin:26px 0;padding:clamp(12px,2.5vw,22px);
  background:var(--paper);border:1px solid var(--line);border-radius:16px;
  line-height:1.5;font-size:15px;font-variant-numeric:tabular-nums;break-inside:avoid;
}
.opening-overlap figcaption>strong{font-size:19px}
.oo-tables,.oo-sides{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.oo-tables{margin:12px 0;row-gap:3px}
.oo-tables>span{display:grid;grid-row:span 4;grid-template-rows:subgrid;align-items:start;color:var(--dim);font-size:14px}
.oo-tags{display:flex;flex-wrap:wrap;gap:0 8px}
.oo-tables b{font-size:16px;color:var(--fg)}
.oo-tables strong{font-size:22px;color:var(--fg);margin-right:5px;white-space:nowrap}
.opening-overlap p{font-size:14px;line-height:1.7;color:var(--dim)}
.oo-tabs,.oo-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center}
.oo-tabs{margin:16px 0 12px}
.oo-tabs button{padding:7px 1px;color:var(--copy);white-space:nowrap}
.oo-tabs button[aria-pressed=true]{border-color:var(--mint);background:var(--pale);color:var(--mint)}
.oo-tabs b,.oo-counts b{display:block}
.oo-tabs b{font-size:17px}
.oo-layout{display:grid;grid-template-columns:1.15fr minmax(250px,1fr);gap:16px;align-items:start}
.oo-grid{min-width:0}
.oo-grid .hand-matrix.range-actions>button:has(.range-mix){
  background:color-mix(in srgb,var(--ink) var(--oo-weight),var(--well))
}
.oo-grid .hand-matrix.range-actions>button[data-mix=split]{
  background:linear-gradient(115deg,color-mix(in srgb,var(--ink) var(--oo-weight,57%),var(--well)) 49%,
    color-mix(in srgb,var(--second) var(--oo-weight,57%),var(--well)) 51%)
}
.oo-key{display:flex;align-items:center;justify-content:center;gap:14px;font-size:13px;color:var(--dim);margin:9px 0}
.oo-raise::before,.oo-jam::before{display:inline-block;content:"";width:9px;height:9px;border-radius:2px;margin-right:5px;background:var(--oo-raise)}
.oo-jam::before{background:var(--oo-jam)}
.opening-overlap output{display:grid;gap:10px;min-width:0}
.oo-hand{display:flex;gap:12px;align-items:baseline;color:var(--dim);font-size:14px}
.oo-hand strong{font:700 25px/1.35 var(--code);color:var(--fg)}
.oo-sides>span{display:grid;gap:2px;align-content:start;padding:12px 4px;background:var(--surface);
  color:var(--copy);font-size:14px;text-align:center;white-space:nowrap;border-radius:10px}
.oo-sides strong{font-size:22px;color:var(--fg);line-height:1.35}
.oo-sides .oo-raise{margin-top:6px}
.oo-counts{font-size:13px;color:var(--dim);gap:2px}
.oo-counts span{white-space:nowrap;padding:6px 0;border-radius:6px}
.oo-counts b{font-size:14px}
.opening-overlap[data-view=common] [data-amount=common],
.opening-overlap[data-view=lost] [data-amount=lost],
.opening-overlap[data-view=added] [data-amount=added]{color:var(--mint);background:var(--pale)}
@media(hover:hover){.oo-tabs button:hover{border-color:var(--mint)}}
@container opening-overlap (width<556px){
  .oo-layout{grid-template-columns:minmax(0,1fr);gap:10px}
  .oo-grid{width:min(100%,432px);justify-self:center}
  .opening-overlap output{gap:6px;grid-row:1}
  .oo-sides>span{padding:8px 3px}
  .oo-sides .oo-raise{margin-top:2px}
  .oo-key{margin-top:6px}
}
@container opening-overlap (width<340px){
  .oo-tables>span,.oo-key{font-size:12px}
  .oo-tables b,.oo-tabs b{font-size:14px}
  .oo-tables strong{font-size:18px}
  .oo-tabs button,.oo-counts b,.oo-sides>span{font-size:13px}
  .oo-tabs{gap:4px}
  .oo-sides strong{font-size:20px}
}
`;
