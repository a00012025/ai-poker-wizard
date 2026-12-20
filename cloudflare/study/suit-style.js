export const suitStyle=`
.eq-decision:not(:empty){
  border-top:1px solid var(--line);
  padding:24px 0 0;
  margin-top:24px;
}
.eq-detail{scroll-margin-top:80px}
.eq-decision>strong,.suit-next>b{display:block;font-size:19px;line-height:1.6;margin-bottom:4px}
.eq-decision p{font-size:16px;line-height:1.85;max-width:44em;margin:14px 0}
.suit-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,238px),1fr));gap:12px;margin-top:16px;max-width:690px}
.eq-decision .suit-choice{
  text-align:left;padding:14px 16px;min-width:0;
  display:flex;flex-direction:column;gap:10px;
  color:var(--fg);line-height:1.6;
  transition:background-color .15s,border-color .15s;
}
.suit-choice>span:first-child{display:flex;justify-content:space-between;flex-wrap:wrap;align-items:baseline;gap:4px 12px}
.suit-choice b{font-size:19px}
.suit-choice strong{font-size:16px;font-weight:600}
.suit-choice .ev-bar{display:flex;overflow:hidden;height:9px;border-radius:5px;background:var(--bg)}
.suit-choice .ev-bar i{min-width:0}
.suit-choice strong i,.suit-values th i{display:inline-block;vertical-align:1px;width:9px;height:9px;border-radius:50%;margin-right:7px;background:var(--action)}
.eq-decision .suit-cost{position:relative;max-width:690px;margin:22px 0 0}
.suit-cost>b{display:block;font-size:16px;line-height:1.75;margin-bottom:10px}
.suit-cost>small{margin-top:6px}
.edge-row{display:grid;grid-template-columns:4.75em minmax(0,1fr) 4.5em;align-items:center;gap:5px;min-height:37px;font-size:15px}
.edge-row>span:last-child{text-align:right;font:600 14px/1.5 var(--code)}
.edge-scale{position:relative;display:block;border-radius:4px;background:var(--well);height:12px}
.edge-scale:before{content:'';position:absolute;top:-6px;bottom:-6px;left:50%;width:1px;background:var(--dim)}
.edge-scale i{position:absolute;display:block;height:100%;background:var(--action);border-radius:2px}
.eq-decision .suit-cost p{margin-bottom:0}
@media(prefers-reduced-motion:no-preference){
  .edge-scale i{animation:fill-edge .32s cubic-bezier(.2,.8,.15,1) both;transform-origin:left}
  .edge-scale i[data-negative]{transform-origin:right}
}
@keyframes fill-edge{from{opacity:.2;transform:scaleX(.7)}}
.suit-values,.suit-before,.suit-next{margin-top:18px;max-width:690px}
.suit-values summary,.suit-before a,.suit-leg a,.suit-leg small{display:block;padding:10px 0;line-height:1.75}
.suit-values summary{display:list-item;font-size:15px}
.suit-values table{border-collapse:collapse;font-size:14px;width:100%;color:var(--fg);margin:8px 0 14px}
.suit-values td,.suit-values th{text-align:right;padding:7px 4px;border-bottom:1px solid var(--line)}
.suit-values th:first-child{text-align:left}
.suit-values td span{display:block;color:var(--dim);font-size:13px}
.suit-leg{border-left:2px solid var(--stroke);padding:0 0 0 16px;margin:18px 0 0 5px;font-size:15px;line-height:1.8}
.suit-leg a,.suit-before a{font-size:15px;color:var(--mint);text-underline-offset:4px}
.suit-leg a+a{border-top:1px solid var(--line)}
.eq-decision .suit-leg>:is(a,small){display:flex;flex-wrap:wrap;align-items:baseline;column-gap:1em}
.suit-leg>:is(a,small)>span>span{white-space:nowrap}
@container equity (max-width:510px){
  .suit-leg>:is(a,small)>span{flex-basis:100%}
}
.suit-leg p{margin:4px 0}
@container equity (max-width:350px){
  .eq-decision .suit-choice{padding:10px 12px;gap:6px}
  .suit-values table{table-layout:fixed}
  .suit-values td,.suit-values th{padding:6px 1px;font-size:13px;overflow-wrap:anywhere}
  .suit-values td span{font-size:12px}
  .suit-values th i{width:7px;height:7px;margin-right:3px}
  .suit-leg{padding-left:12px}
}
`;
