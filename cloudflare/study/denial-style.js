export const denialStyle=`
.denial .hand-choices output{display:grid;gap:26px;padding:20px 16px}
.denial .hand-choices label{font:650 17px var(--code);min-height:42px}
.denial-hand{display:grid;gap:9px;color:var(--copy);font-size:14px}
.denial-hand>span{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:8px}
.denial strong{font-size:19px;color:var(--fg)}
.denial-hand b,.denial p b{color:var(--mint)}
.denial-hand b{font-size:18px}
.denial-stake{border-radius:5px;background:var(--well);height:22px}
.denial-stake i{display:block;height:100%;border-radius:5px}
.denial-stake>i{background:var(--stroke);outline:1px solid var(--dim)}
.denial-stake>i>i{background:var(--mint);transform-origin:left}
@media (prefers-reduced-motion:no-preference){
  .denial-stake>i>i{animation:denial-fill .34s ease-out}
  @keyframes denial-fill{from{transform:scaleX(0)}}
}
@container compare (width<500px){
  .denial .hand-choices output{padding:14px 10px;gap:18px}
  .denial-hand b,.denial strong{font-size:16px}
  .denial-hand>span:last-child{display:grid;gap:2px}
  .denial .hand-choices label{font-size:15px}
}
`;
