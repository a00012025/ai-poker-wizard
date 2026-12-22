export const rangeSwapStyle=`
.range-swap{
  container:swap / inline-size;margin:28px 0;padding:clamp(12px,2.4vw,24px);
  border:1px solid var(--line);border-radius:18px;
  background:linear-gradient(145deg,#182b44,var(--well) 50%);
  font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums;break-inside:avoid
}
.range-swap figcaption{display:flex;align-items:center;gap:clamp(12px,4cqi,24px);margin-bottom:18px}
.range-swap figcaption strong{font-size:20px}
.range-swap .fx-cards{padding:0}
.range-swap small{display:block;font-size:14px;color:var(--dim);margin-top:2px}
.range-swap ol{display:grid;gap:4px}
.range-swap li{
  display:grid;grid-template-columns:24px minmax(154px,26%) 1fr 140px;align-items:center;
  column-gap:12px;padding:12px;border-radius:10px
}
.range-swap li:nth-child(2){background:var(--pale)}
.rs-num{background:var(--surface);border:1px solid var(--stroke);font:700 14px/22px var(--code);border-radius:50%;text-align:center}
.rs-rate{text-align:right}
.rs-rate strong{font-size:24px;line-height:1.2}
.rs-meter{background:#293a50;height:9px;border-radius:3px;overflow:hidden}
.rs-meter::before{display:block;content:"";background:var(--bet);height:100%;width:var(--freq)}
.range-swap li:nth-child(2) .rs-meter::before{background:repeating-linear-gradient(115deg,var(--bet) 0 5px,#e35466 5px 8px)}
.range-swap [data-shift=up]{--result:var(--mint)}
.range-swap [data-shift=down]{--result:var(--coral)}
.rs-rate small{color:var(--result)}
.range-swap p{font-size:14px;color:var(--dim);line-height:1.6;margin-top:10px}
.range-swap fieldset{border:0;min-inline-size:0;margin:18px 0 0;padding:0}
.range-swap legend{padding:16px 0 10px;border-top:1px solid var(--line);width:100%;font-weight:650}
.rs-picks{display:grid;grid-template-columns:repeat(var(--picks),minmax(0,1fr));gap:10px 6px}
.rs-picks input{position:absolute;width:1px;height:1px;clip-path:inset(50%);margin:0}
.rs-picks label{
  grid-row:1;display:grid;justify-items:center;align-content:center;min-height:52px;cursor:pointer;
  border-radius:9px;border:1px solid var(--stroke);touch-action:manipulation;transition:background-color .16s,border-color .16s;
}
.rs-picks label b{font:700 17px/1.25 var(--code)}
.rs-picks label span{color:var(--result);font-size:14px}
.rs-picks input:checked+label{border-color:var(--mint);background:var(--pale)}
.rs-picks input:focus-visible+label{outline:3px solid var(--mint);outline-offset:2px}
@media(hover:hover){.rs-picks label:hover{border-color:var(--mint)}}
.rs-picks output{grid-row:2;grid-column:1/-1;border-radius:10px;padding:16px;background:var(--surface)}
.rs-picks input:not(:checked)+label+output{display:none}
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
@media(prefers-reduced-motion:no-preference){
  .rs-picks output{animation:rs-reveal .18s ease-out}
  @keyframes rs-reveal{from{opacity:.6;transform:translateY(2px)}}
}
@container swap (width<500px){
  .range-swap li{grid-template-columns:24px minmax(0,1fr) auto;gap:7px 9px;padding:9px 8px}
  .range-swap li .rs-meter{grid-row:2;grid-column:1/-1;height:7px}
  .rs-rate strong{font-size:22px}
  .range-swap figcaption strong{font-size:17px}
  .range-swap .fx-cards>span{width:29px;height:43px}
  .range-swap .fx-cards b{font-size:19px}
  .range-swap .fx-cards i{font-size:14px}
  .range-swap small,.rs-picks label span,.rs-equation{font-size:13px}
  .rs-equation strong{font-size:19px}
  .rs-equation b{font-size:13px}
  .rs-picks output{padding:12px}
  .rs-one{text-align:left}
}
@container swap (width<330px){
  .range-swap figcaption{gap:9px}
  .range-swap .fx-cards{gap:3px}
  .range-swap .fx-cards>span{width:26px}
  .range-swap li{gap:6px;font-size:14px;padding:8px 5px}
  .range-swap figcaption strong,.range-swap legend{font-size:15px}
  .range-swap small,.rs-picks label span,.rs-equation,.rs-equation b{font-size:12px}
  .rs-picks{column-gap:4px}
  .rs-picks output{padding:10px 6px}
  .rs-equation strong{font-size:17px}
  .rs-equation i{font-size:18px}
}
`;
