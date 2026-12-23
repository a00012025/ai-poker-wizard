export const replyStyle=`
.reply-prices,.reply-empty{max-width:720px;margin:26px 0 0;line-height:1.7}
.reply-prices{border-top:1px solid var(--line);padding-top:22px}
.reply-prices>strong{display:block;font-size:19px;margin-bottom:6px}
.reply-prices+.reply-flow{margin-top:18px;border-top:0;padding-top:0}
.price-rows{display:grid;gap:6px;margin-top:14px;max-width:480px}
.price-rows>*{
  display:grid;align-items:center;gap:4px;
  grid-template-columns:minmax(0,1fr) 24% 24%;
  padding:4px 13px;text-align:right;min-width:0;
}
.price-rows>div{font-size:14px;color:var(--dim)}
.price-rows>div span:first-child,.price-rows b{text-align:left}
.price-rows button{
  color:var(--fg);min-height:46px;font-size:15px;
  border-left:4px solid var(--action);padding:9px 12px 9px 9px;
  line-height:1.45;
}
.price-rows button[aria-pressed=true]{
  border-color:var(--action);color:var(--fg);
  background:color-mix(in srgb,var(--action) 22%,var(--well));
  outline:1px solid var(--fg);outline-offset:-1px;
}
.price-rows button:disabled{opacity:1;color:var(--dim);border-left-color:var(--stroke)}
.price-rows button small{grid-column:1/-1;text-align:left}
.price-rows button span{font:600 15px/1.5 var(--code)}
.eq-reply .reply-empty{border-left:2px solid var(--gold);padding:10px 14px;background:var(--well);font-size:15px;margin-top:14px}
.eq-share [data-open-price]{display:inline-block;color:var(--mint);font-size:16px;padding:12px 0}
@container equity (max-width:350px){
  .price-rows button,.price-rows>div{font-size:14px;padding-inline:7px}
  .price-rows button span{font-size:13px}
}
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
.reply-tug i{display:block;height:100%;background:var(--p1,var(--call-light))}
.reply-labels{font:600 15px/1.5 var(--code);display:flex;justify-content:space-between;flex-wrap:wrap;margin-top:6px}
.reply-labels span:first-child{color:var(--p1,var(--call-light))}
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
