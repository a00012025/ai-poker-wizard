export const rangeSwapStyle=`
.range-swap ol{display:grid;gap:4px}
.range-swap li{
  display:grid;grid-template-columns:24px minmax(154px,26%) 1fr 140px;align-items:center;
  column-gap:12px;padding:12px;border-radius:10px
}
.range-swap li:nth-child(2){background:var(--pale)}
.rs-num{background:var(--surface);border:1px solid var(--stroke);font:700 14px/22px var(--code);border-radius:50%;text-align:center}
.rs-rate{text-align:right}
.rs-rate strong{font-size:24px;line-height:1.2}
.rs-meter{background:var(--muted);height:9px;border-radius:3px;overflow:hidden}
.rs-meter::before{display:block;content:"";background:var(--bet);height:100%;width:var(--freq)}
.range-swap li:nth-child(2) .rs-meter::before{background:repeating-linear-gradient(115deg,var(--bet) 0 5px,#e35466 5px 8px)}
.range-swap [data-shift=up]{--result:var(--mint)}
.range-swap [data-shift=down]{--result:var(--coral)}
.rs-rate small{color:var(--result)}
.range-swap fieldset{border:0;min-inline-size:0;margin:18px 0 0;padding:0}
.range-swap legend{padding:16px 0 10px;border-top:1px solid var(--line);width:100%;font-weight:650}
.range-swap .hand-choices label b{font:700 17px/1.25 var(--code)}
.range-swap .hand-choices label span{color:var(--result);font-size:14px}
.rs-bars{display:grid;grid-template-columns:auto 1fr 78px;align-items:center;gap:6px 12px;color:var(--copy);font-size:15px}
.rs-bars b{text-align:right}
.rs-equation{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:center;text-align:center;color:var(--dim);font-size:14px;margin-top:14px}
.rs-equation>span{display:grid;justify-items:center;gap:3px}
.rs-equation i{font:500 24px/1 var(--text)}
.rs-equation strong{font-size:23px;color:var(--fg);line-height:1.2}
.rs-equation span:last-child strong{color:var(--result)}
.rs-equation b{font-size:15px;color:var(--copy);white-space:nowrap}
.rs-equation b+b{padding-top:2px;border-top:1px solid var(--dim)}
.rs-one{display:block;margin-top:14px;color:var(--copy);font-size:14px;text-align:center;line-height:1.7;text-wrap:pretty}
.rs-one span{display:inline-block}
.rs-one b{color:var(--result);white-space:nowrap}
@container compare (width<500px){
  .range-swap li{grid-template-columns:24px minmax(0,1fr) auto;gap:7px 9px;padding:9px 8px}
  .range-swap li .rs-meter{grid-row:2;grid-column:1/-1;height:7px}
  .rs-rate strong{font-size:22px}
  .range-swap .hand-choices label span,.rs-equation{font-size:13px}
  .rs-equation strong{font-size:19px}
  .rs-equation b{font-size:13px}
  .range-swap .hand-choices output{padding:12px}
  .rs-one{text-align:left}
}
@container compare (width<330px){
  .range-swap li{gap:6px;font-size:14px;padding:8px 5px}
  .range-swap legend{font-size:15px}
  .range-swap .hand-choices label span,.rs-equation,.rs-equation b{font-size:12px}
  .range-swap .hand-choices{column-gap:4px}
  .range-swap .hand-choices output{padding:10px 6px}
  .rs-equation strong{font-size:17px}
  .rs-equation i{font-size:18px}
}
`;
