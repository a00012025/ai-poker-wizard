export const familyTurnStyle=`
.family-turn-guide{container-type:inline-size;margin-top:30px;break-inside:avoid}
.ft-path{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"title price" "flop turns";align-items:center;gap:13px 14px}
.ft-path h2{grid-area:title;font-size:19px}
.ft-path p{grid-area:price;text-align:right;color:var(--dim);font-size:15px}
.ft-start{grid-area:flop;padding-inline:3px}
.ft-branches{grid-area:turns;display:grid;gap:6px;position:relative}
.ft-link{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:10px;background:var(--paper);font-size:16px;line-height:1.65;color:var(--copy);text-wrap:pretty}
.ft-link svg{color:var(--mint);margin-left:auto}
.ft-link:hover,.ft-link:focus-visible{background:var(--pale);color:var(--fg)}
.ft-path .fx-cards{gap:3px;padding:0}
.ft-path .fx-cards>span{width:33px;height:46px;box-shadow:0 2px 0 #cbbfa8;border-radius:5px;transform:none}
.ft-path .fx-cards b{font-size:20px}
.ft-path .fx-cards i{font-size:15px}
.ft-start .fx-cards>span:first-child{transform:rotate(-5deg) translateY(2px)}
.ft-start .fx-cards>span:last-child{transform:rotate(5deg) translateY(2px)}
@container (min-width:540px){
  .ft-start{padding-right:14px;background:linear-gradient(var(--stroke),var(--stroke)) right center / 9px 2px no-repeat}
  .ft-branches::before,.ft-branches::after{content:'';position:absolute;right:100%;width:12px;height:25%;border-color:var(--stroke);border-style:solid}
  .ft-branches::before{bottom:calc(50% - 1px);border-width:2px 0 0 2px;border-top-left-radius:9px}
  .ft-branches::after{top:calc(50% - 1px);border-width:0 0 2px 2px;border-bottom-left-radius:9px}
}
@container (max-width:539.99px){
  .ft-path{grid-template-columns:1fr auto;grid-template-areas:"title flop" "price price" "turns turns";gap:9px}
  .ft-path p{text-align:left;font-size:14px}
  .ft-link{font-size:15px;gap:10px;padding:10px}
  .ft-path .fx-cards>span{width:28px;height:41px}
  .ft-path .fx-cards b{font-size:18px}
  .ft-path .fx-cards i{font-size:14px}
}
`;
