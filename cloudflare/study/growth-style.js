export const growthStyle=`
[data-pot-growth]{container-type:inline-size;display:grid;gap:12px;margin:28px 0;background:linear-gradient(150deg,#2b2119,var(--well) 80%);padding:clamp(12px,3vw,24px);border:1px solid var(--muted);border-radius:14px;font-size:15px;line-height:1.65;font-variant-numeric:tabular-nums}
[data-pot-growth] figcaption{font-size:18px;font-weight:700}
.growth-spot{font-weight:650;color:var(--mint)}
[data-pot-growth] .growth-start{margin:-8px 0 0;color:var(--fg);font-size:15px}
.growth-picks{display:flex;gap:6px;flex-wrap:wrap}
.growth-picks button{font-size:14px;padding:6px 10px;min-height:42px;flex:1 0 auto;white-space:nowrap;color:var(--copy);border-radius:8px;border:1px solid var(--line);background:var(--bg)}
.growth-picks button:hover{border-color:var(--mint)}
.growth-picks [aria-pressed=true]{background:var(--mint);color:var(--on-accent);border-color:var(--mint);font-weight:700}
[data-sizes] [aria-pressed=true]:not(:first-child){background:#852137;color:#fff;border-color:var(--raise-light)}
[data-sizes] [aria-pressed=true][data-all-in]{background:#6b3da5;color:#fff;border-color:var(--jam-light)}
[data-pot-growth] output{display:grid;gap:10px;min-width:0;padding:12px 0 0;text-align:center}
.growth-piles{display:flex;justify-content:space-between;background:linear-gradient(100deg,#a5682d,#f5c06e 50%,#a5682d);height:18px;border-radius:6px;overflow:hidden}
.growth-piles i{width:var(--behind);background:repeating-linear-gradient(90deg,#382b20 0,#382b20 2px,#a8947d 2px,#a8947d 8px);transition:width .42s cubic-bezier(.2,.7,.2,1)}
.growth-piles i:last-child{transform:scaleX(-1)}
.growth-labels{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;color:var(--copy);font-size:clamp(13px,2.4vw,15px)}
.growth-labels span:nth-child(2){color:#fed397}
.growth-labels span:first-child{text-align:left}
.growth-labels span:last-child{text-align:right}
.growth-next{display:flex;justify-content:center;gap:3px 18px;flex-wrap:wrap;padding:12px 4px;background:var(--bg);border-radius:10px}
.growth-next b{font-size:18px;color:var(--jam-light)}
[data-pot-growth] small{font-size:14px;color:var(--copy)}
@container (max-width:520px){.growth-picks[data-sizes] button{flex-basis:26%}.growth-picks[data-sizes]:has(:nth-child(7)) button{flex-basis:21%;padding-inline:4px}}
@media(prefers-reduced-motion:reduce){.growth-piles i{transition:none}}
`;
