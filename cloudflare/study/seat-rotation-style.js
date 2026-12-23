export const rotationStyle=`
.seat-rotation {
  container-type:inline-size;
  margin:28px auto;
  max-width:1040px;
  padding:clamp(14px,2.5vw,24px);
  border:1px solid var(--line);
  background:var(--paper);
  border-radius:16px;
  color:var(--fg);
}
.seat-rotation h3{font-size:20px}
.seat-rotation p{margin:8px 0 0;font-size:15px;line-height:1.75}
.rot-tools,.rot-choose,.rot-top,.rot-duel{display:flex;align-items:center;gap:8px}
.rot-tools,.rot-top{justify-content:space-between;flex-wrap:wrap}
.rot-tools{margin:17px 0;gap:12px}
.rot-tools [role=group]{display:flex;gap:4px;border-radius:12px;background:var(--bg);padding:3px}
.rot-tools button{
  border:1px solid transparent;padding:7px 14px;min-height:40px;
  font-size:15px;font-weight:650;background:none;color:var(--dim)
}
.rot-tools button[aria-pressed=true]{background:var(--pale);border-color:var(--stroke);color:var(--mint)}
.rot-tools button:hover{color:var(--fg)}
.rot-choose{min-width:0;max-width:100%;font-size:14px;white-space:nowrap;color:var(--dim)}
.rot-choose select{
  min-height:44px;padding:7px 8px;flex:auto;min-width:0;font-size:15px;
  background:var(--well);color:var(--fg);border:1px solid var(--stroke)
}
.rot-options:not(:empty){margin-bottom:16px}
.rot-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.rot-card{background:var(--bg);border:1px solid var(--line);border-radius:13px;padding:17px;min-width:0}
.rot-top{font-size:14px;color:var(--dim)}
.rot-top b{font:700 23px/1.3 var(--code);color:var(--fg)}
.rot-duel{margin:9px 0 0;flex-wrap:wrap;font-size:17px;line-height:1.5;color:var(--dim)}
.rot-duel b{color:var(--mint);white-space:nowrap}
.rot-duel b+b{color:var(--coral)}
.rot-card p,.rot-card>strong{font-size:14px;line-height:1.75}
.rot-card>strong{display:block;font-weight:600;color:var(--fg)}
.rot-stacks{
  height:98px;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;
  margin:16px 0 10px;align-items:end;font:600 13px/20px var(--code);color:var(--dim)
}
.rot-stacks span{display:grid;grid-template-rows:1fr 20px;gap:5px;height:100%;text-align:center;min-width:0}
.rot-stacks i{
  align-self:end;width:100%;height:var(--height);min-height:4px;
  border-radius:5px 5px 1px 1px;background:color-mix(in srgb,var(--dim) 70%,var(--surface));transform-origin:bottom
}
.rot-stacks .self{color:var(--mint)}
.rot-stacks .opponent{color:var(--coral)}
.rot-stacks .self i,.rot-stacks .opponent i{background:currentColor}
.rot-stacks .folded i{
  border:1px solid var(--stroke);
  background:repeating-linear-gradient(-45deg,var(--line) 0 2px,transparent 2px 6px)
}
.rot-stacks .folded.opponent i{border-color:currentColor}
.rot-result>p{margin-top:15px;max-width:50em}
.rot-result a{display:inline-block;color:var(--mint);font-size:14px;margin-top:8px;padding-block:4px}
.rot-result a:hover{text-decoration:underline}
@container(max-width:670px){
  .rot-pair{grid-template-columns:1fr;gap:10px}
  .rot-card{padding:14px}
  .rot-stacks{height:80px;margin:12px 0 8px}
}
@container(max-width:515px){
  .rot-tools [role=group],.rot-choose{width:100%}
  .rot-tools button{flex:1}
}
@container(max-width:305px){
  .rot-stacks{gap:3px;font-size:12px}
  .rot-card{padding:10px}
  .rot-duel{font-size:16px;gap:5px}
  .rot-choose select{padding-inline:4px;font-size:14px}
  .rot-tools button{padding-inline:6px}
}
@media(prefers-reduced-motion:no-preference){
  .rot-card:last-child .rot-stacks i{animation:rot-show .34s ease-out}
  @keyframes rot-show{from{transform:scaleY(.08)}to{transform:scaleY(1)}}
}
`;
