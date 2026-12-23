export const handCompareStyle=`
.hand-compare{
  container:compare / inline-size;margin:28px 0;padding:clamp(12px,2.4vw,24px);
  border:1px solid var(--line);border-radius:18px;
  background:linear-gradient(145deg,var(--pale),var(--well) 50%);
  font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums;break-inside:avoid
}
.hand-compare figcaption{display:flex;align-items:center;gap:clamp(12px,4cqi,24px);margin-bottom:18px}
.hand-compare figcaption strong{font-size:20px}
.hand-compare .fx-cards{padding:0}
.hand-compare small{display:block;font-size:14px;color:var(--dim);margin-top:2px}
.hand-compare p{font-size:14px;color:var(--dim);line-height:1.6;margin-top:10px}
.hand-choices{display:flex;flex-wrap:wrap;gap:10px 6px}
.hand-choices input{position:absolute;width:1px;height:1px;clip-path:inset(50%);margin:0}
.hand-choices label{
  flex:1 1 0;display:grid;justify-items:center;align-content:center;min-height:52px;cursor:pointer;
  border-radius:9px;border:1px solid var(--stroke);touch-action:manipulation;transition:background-color .16s,border-color .16s;
}
.hand-choices input:checked+label{border-color:var(--mint);background:var(--pale)}
.hand-choices input:focus-visible+label{outline:3px solid var(--mint);outline-offset:2px}
@media(hover:hover){.hand-choices label:hover{border-color:var(--mint)}}
.hand-choices output{order:1;flex:0 0 100%;min-width:0;border-radius:10px;padding:16px;background:var(--surface)}
.hand-choices input:not(:checked)+label+output{display:none}
@media(prefers-reduced-motion:no-preference){
  .hand-choices output{animation:compare-reveal .18s ease-out}
  @keyframes compare-reveal{from{opacity:.6;transform:translateY(2px)}}
}
@container compare (width<500px){
  .hand-compare figcaption strong{font-size:17px}
  .hand-compare .fx-cards>span{width:29px;height:43px}
  .hand-compare .fx-cards b{font-size:19px}
  .hand-compare .fx-cards i{font-size:14px}
  .hand-compare small{font-size:13px}
}
@container compare (width<330px){
  .hand-compare figcaption{gap:9px}
  .hand-compare .fx-cards{gap:3px}
  .hand-compare .fx-cards>span{width:26px}
  .hand-compare figcaption strong{font-size:15px}
  .hand-compare small{font-size:12px}
}
`;
