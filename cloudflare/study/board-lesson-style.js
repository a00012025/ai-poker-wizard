export const boardLessonStyle=`
.board-lens{container-type:inline-size;margin:26px 0 24px;background:var(--paper);padding:clamp(14px,3.5vw,26px);border-radius:16px;font-size:16px;line-height:1.7;break-inside:avoid}
.board-lens figcaption{font-size:18px;font-weight:700}
.bl-sub{font-size:15px;color:var(--dim);margin:5px 0 16px}
.bl-controls:not([hidden]){display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center}
.bl-controls [role=group]{display:grid;grid-auto-columns:1fr;grid-auto-flow:column;gap:6px}
.bl-controls [role=group]:first-child{gap:0}
.bl-controls button{min-height:44px;padding:4px 10px;font-size:15px;white-space:nowrap;font-weight:600}
.bl-controls [role=group]:first-child button:first-child{border-radius:9px 0 0 9px}
.bl-controls [role=group]:first-child button:last-child{border-radius:0 9px 9px 0}
.bl-controls [role=group]:first-child [aria-pressed=true]{background:var(--mint);color:var(--on-accent);border-color:var(--mint)}
.bl-controls [role=group]:last-child button{font-size:16px;padding-inline:0}
.bl-controls [role=group]:last-child [aria-pressed=true]{background:var(--pale);border-color:var(--mint);box-shadow:inset 0 0 0 1px var(--mint)}
.bl-controls button:hover{border-color:var(--mint)}
.bl-controls button:focus-visible{z-index:1}
.bl-plot{margin:14px 0 12px;padding:14px 18px;background:var(--well);border-radius:12px;font-variant-numeric:tabular-nums}
.bl-caption{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:14px;color:var(--dim)}
.bl-caption span{display:flex;gap:4px;font-size:18px}
.bl-caption b{color:var(--fg);background:var(--paper);border:1px solid var(--line);border-radius:5px;min-width:2.35em;text-align:center}
.bl-bars{display:flex;align-items:end;height:clamp(55px,13cqi,86px);border-bottom:1px solid var(--stroke)}
.bl-bars i{display:block;flex:1;margin-inline:2px;background:color-mix(in srgb,var(--mint) 53%,var(--well));border-radius:4px 4px 0 0}
.bl-bars .hit{background:var(--mint)}
.bl-link+.bl-bars{align-items:start;border-bottom:0;border-top:1px solid var(--stroke)}
.bl-link+.bl-bars i{background:color-mix(in srgb,var(--coral) 53%,var(--well));border-radius:0 0 4px 4px}
.bl-link+.bl-bars .hit{background:var(--coral)}
.bl-link{position:relative;height:84px;color:var(--copy);background:repeating-linear-gradient(to right,transparent,transparent calc(10% - 1px),var(--line) calc(10% - 1px),var(--line) 10%)}
.bl-link svg{display:block;width:100%;height:100%;stroke-width:2.5}
.bl-point{position:absolute;display:block;top:0;width:13px;height:13px;transform:translate(-50%,-50%);background:var(--mint);border-radius:50%;box-shadow:0 0 0 2px var(--well);color:var(--mint)}
.bl-point:last-child{top:100%;background:var(--coral);color:var(--coral)}
.bl-point b{position:absolute;width:max-content;white-space:nowrap;left:15px;top:8px;background:var(--well);padding:0 3px;font:700 17px/1.2 var(--code);border-radius:3px}
.bl-point b.left{left:auto;right:15px}
.bl-point:last-child b{top:auto;bottom:8px}
.bl-axis{height:28px;position:relative;font-size:13px;color:var(--dim)}
.bl-axis span{position:absolute;left:0}
.bl-axis span:nth-child(2){left:20%;transform:translateX(-50%)}
.bl-axis span:nth-child(3){left:40%;transform:translateX(-50%)}
.bl-axis span:nth-child(4){left:60%;transform:translateX(-50%)}
.bl-axis span:nth-child(5){left:80%;transform:translateX(-50%)}
.bl-axis span:last-child{left:auto;right:0}
.board-lens output{display:block}
.board-lens output strong{display:block;font-size:17px;margin-bottom:4px}
.bl-pattern{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}
.board-lens details{font-size:14px;color:var(--dim);margin-top:12px}
.board-lens summary{color:var(--mint);min-height:36px;padding:6px 0}
.bl-table table{width:100%;border-collapse:collapse;margin:5px 0 10px}
.bl-table :is(th,td){padding:4px;border-bottom:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums;color:var(--fg)}
.bl-table th:first-child{text-align:left}
@container (max-width:530px){
 .bl-controls:not([hidden]){grid-template-columns:1fr;gap:8px}
 .bl-plot{padding:12px}
 .bl-caption{font-size:13px}
 .bl-caption span{gap:2px;font-size:16px}
 .bl-bars i{margin-inline:1px}
 .bl-axis{font-size:12px}
 .bl-point b{font-size:15px}
 .bl-controls [role=group]:last-child button{font-size:clamp(12px,4.7cqi,16px)}
 .bl-controls [role=group]{gap:4px}
}
@media(prefers-reduced-motion:no-preference){
 .bl-link path{transition:d .32s ease}
 .bl-point{transition:left .32s ease}
 .bl-bars i{transition:height .32s ease,background-color .24s ease}
}
@media(prefers-reduced-motion:reduce){.bl-controls button{transition:none}}
`;
