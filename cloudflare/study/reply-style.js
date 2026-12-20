export const replyStyle=`
.reply-flow{
  max-width:720px;
  margin:28px 0 16px;
  border-top:1px solid var(--line);
  padding-top:24px;
  container:reply / inline-size;
}
.reply-flow>strong{font-size:20px;display:block;margin:5px 0;line-height:1.6;text-wrap:balance}
.reply-flow p{line-height:1.85;margin:10px 0 15px}
.reply-flow .reply-thin{
  padding:10px 14px;background:var(--well);
  font-size:15px;border-left:2px solid var(--gold,var(--mint))
}
.reply-art{margin:18px 0 14px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--well)}
.reply-art>b{display:block;padding:12px 8px 10px;text-align:center;font-size:16px}
.reply-fan{display:block;width:100%;height:clamp(56px,15cqw,94px)}
.reply-buttons{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);margin:0 1%;gap:2%}
.reply-buttons button{
  border-radius:0 0 9px 9px;
  padding:8px 3px;
  background:color-mix(in srgb,var(--reply) 14%,var(--bg));
  color:var(--fg);border:1px solid var(--reply);
  display:flex;flex-wrap:wrap;justify-content:center;align-items:center;
  font-size:15px;line-height:1.6;gap:1px 12px;
}
.reply-buttons button:disabled{opacity:.5}
.reply-buttons button[aria-pressed=true],.reply-buttons button:hover{
  background:color-mix(in srgb,var(--reply) 36%,var(--bg));
  color:var(--fg);box-shadow:inset 0 0 0 1px var(--fg);
}
.reply-buttons span{font:600 15px var(--code)}
.reply-detail{padding:6px clamp(12px,5cqw,24px) 14px}
.reply-detail p{min-height:3.7em}
.reply-tug{height:10px;border-radius:6px;background:var(--p2,#ffa55e);overflow:hidden}
.reply-tug i{display:block;height:100%;background:var(--p1,#88c1ff)}
.reply-labels{font:600 15px/1.5 var(--code);display:flex;justify-content:space-between;flex-wrap:wrap;margin-top:6px}
.reply-labels span:first-child{color:var(--p1,#88c1ff)}
.reply-labels span:last-child{color:var(--p2,#ffa55e)}
.reply-flow summary{padding:14px 0;font-weight:600}
.reply-flow table{table-layout:auto;width:100%;border-collapse:collapse;color:var(--fg)}
.reply-flow td,.reply-flow th{padding:9px 4px;border-bottom:1px solid var(--line);text-align:right}
.reply-flow th:first-child{text-align:left}
.reply-flow tr th:first-child{line-height:1.5}
.reply-flow tr th i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--reply);margin-right:6px}
.reply-flow .reply-detail[hidden]{display:none}
@container reply (max-width:350px){
  .reply-flow td,.reply-flow th{font-size:13px;padding:8px 2px}
  .reply-flow table{table-layout:fixed;overflow-wrap:anywhere}
  .reply-flow th:first-child{width:25%}
  .reply-buttons span,.reply-labels{font-size:14px}
}
@media(prefers-reduced-motion:no-preference){
  .reply-tug i{transform-origin:left;animation:reply-show .32s cubic-bezier(.2,.8,.15,1) both}
  .reply-buttons button{transition:background-color .18s,box-shadow .18s}
  .reply-fan{animation:reply-open .42s cubic-bezier(.2,.8,.15,1) both}
}
@keyframes reply-show{from{opacity:.3;transform:scaleX(.6)}}
@keyframes reply-open{from{clip-path:inset(0 0 98% 0)}to{clip-path:inset(0)}}
`;
