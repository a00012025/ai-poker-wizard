export const turnShapeStyle=`
.turn-shapes{--band0:#85725f;--band1:#789df8;--band2:#55ccb9;--band3:#f7d17a;--band4:#ffac82;--band5:var(--dim);margin:28px 0 32px;container-type:inline-size}
.turn-shapes h3{margin-bottom:4px}
.ts-routes,.ts-legend,.ts-seats{display:flex;gap:8px 20px;flex-wrap:wrap}
.ts-routes{margin-top:16px;font-size:.96rem}
.ts-routes b,.ts-side b{display:inline-grid;place-items:center;border-radius:5px;background:var(--pale);color:var(--gold);font:700 .94rem/1 var(--code);width:24px;height:24px}
.ts-routes b{margin-right:7px}
.ts-legend{margin:18px 0 9px;gap:5px 17px;font:.9rem/1.65 var(--code);color:var(--copy)}
.ts-legend span{white-space:nowrap}
.ts-legend span:before{content:"";display:inline-block;background:var(--ts-color);width:10px;height:10px;border-radius:3px;margin-right:6px}
:is(.ts-legend,.ts-band)>:first-child{--ts-color:var(--band0)}
:is(.ts-legend,.ts-band)>:nth-child(2){--ts-color:var(--band1)}
:is(.ts-legend,.ts-band)>:nth-child(3){--ts-color:var(--band2)}
:is(.ts-legend,.ts-band)>:last-child{--ts-color:var(--band3)}
.ts-seats{gap:12px;margin-bottom:18px}
.ts-side{flex:1 0 min(100%,330px);min-width:0;display:grid;gap:9px;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 17px}
.ts-side>div{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ts-side>div>span{font-size:.84rem;color:var(--dim)}
.ts-side>div>strong:last-child{min-width:6ch;text-align:right;font:600 1rem/1.3 var(--code)}
.ts-band{flex:1;display:flex;border-radius:5px;overflow:hidden;height:17px}
.ts-band i{background:var(--ts-color);box-shadow:inset 1px 0 var(--paper)}
.turn-shapes>p{max-width:46em;margin-top:.58em}
.turn-shapes summary{color:var(--mint);padding:10px 0;min-height:44px}
.turn-shapes details{margin-top:10px}
.turn-shapes details p{font-size:.92rem;max-width:49em;margin-top:.55em;color:var(--dim)}
.turn-shapes table{border-collapse:collapse;width:100%;max-width:720px;font-size:.94rem;margin:0 0 18px;line-height:1.55}
.turn-shapes :is(td,th){text-align:right;padding:8px;border-bottom:1px solid var(--line)}
.turn-shapes tr>:first-child{text-align:left;width:23%;padding-left:0}
.turn-shapes th{color:var(--copy);font-weight:500}
.turn-shapes thead th{color:var(--mint);font-weight:600}
.turn-shapes td{font-family:var(--code);white-space:nowrap}
@container(max-width:460px){
  .ts-routes{display:grid;gap:7px}
  .ts-legend{font-size:.81rem;gap:5px;justify-content:space-between}
  .ts-legend span:before{margin-right:3px;width:8px;height:9px}
  .ts-side{padding:12px}
  .ts-seats{gap:8px}
  .turn-shapes table{font-size:.83rem}
  .turn-shapes :is(td,th){padding:7px 2px}
}
`;
