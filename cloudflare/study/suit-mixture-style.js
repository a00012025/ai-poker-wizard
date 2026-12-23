export const suitMixStyle=`
.suit-mix .hand-choices label{font:650 17px var(--code);min-height:42px}
.suit-mix output{display:grid;gap:6px}
.sm-totals{display:grid;grid-template-columns:1fr 1fr;text-align:center;color:var(--dim);font-size:14px}
.sm-totals strong{display:block;font-size:24px}
.sm-totals>span+span{border-left:1px solid var(--line)}
.sm-totals>span+span strong,.suit-mix p b,.sm-row>span:last-child{color:var(--call-light)}
.sm-area{display:flex;margin-block:6px 10px;text-align:center;font-size:14px}
.sm-area>span{display:grid;grid-template-rows:26px 112px}
.sm-area i{display:block}
.sm-area>span>i{display:flex;flex-direction:column;justify-content:flex-end;background:var(--muted);box-shadow:inset 1px 0 var(--surface)}
.sm-area i i{background:linear-gradient(180deg,#68e7bf,#2e9976);box-shadow:inset 1px 0 var(--surface);transform-origin:bottom}
.sm-row{display:grid;grid-template-columns:1.08fr 1fr 1fr;text-align:right;font-size:15px;color:var(--copy);align-items:center}
.sm-row>:first-child{text-align:left}
.sm-area+.sm-row{color:var(--dim);font-size:13px;border-bottom:1px solid var(--line);padding-bottom:6px}
@media(prefers-reduced-motion:no-preference){
  .sm-area i i{animation:sm-fill .32s ease-out}
  @keyframes sm-fill{from{transform:scaleY(0)}}
}
@container compare (width<400px){
  .suit-mix .hand-choices output{padding:14px 9px}
  .sm-totals,.sm-area,.sm-row{font-size:13px}
  .sm-totals strong{font-size:19px}
  .sm-area>span{grid-template-rows:22px 86px}
}
`;
