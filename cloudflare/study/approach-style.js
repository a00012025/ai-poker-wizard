export const approachStyle=`
.approach{container:bubble-lab / inline-size;font-size:16px;line-height:1.6;font-variant-numeric:tabular-nums}
.approach .phase-inner{max-width:1040px;margin:auto}
.approach .phase-lead{margin:6px 0 18px;color:var(--copy);line-height:1.7}
.phase-lead strong{color:var(--mint);white-space:nowrap}
.phase-timeline [data-weights] section{border-top:1px solid var(--line);padding:10px 0;margin-top:12px}
.phase-timeline [data-weights] section p{margin:2px 0 6px}
.phase-timeline [data-weights] section div{display:flex;justify-content:space-between;gap:8px;font-size:15px}
.phase-timeline [data-weights] section div b{font-family:var(--code);font-weight:500;color:var(--fg)}
.approach :is(h1,h3){margin:0}
.approach small{display:block;font-size:14px;line-height:1.6;color:var(--dim)}
.approach a{font-size:15px;color:var(--mint);font-weight:600}
.phase-config{display:grid;grid-template-columns:1fr minmax(292px,1.5fr) 1fr 1fr;gap:12px}
.phase-config label{display:grid;grid-template-columns:100%;gap:4px;color:var(--dim);font-size:14px}
.approach .phase-config select{width:100%;height:44px;padding:4px 8px;font-size:16px;color:var(--fg);text-overflow:ellipsis}
.phase-seats{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;margin-top:15px}
.phase-seats span{display:grid;place-items:center;color:var(--dim);line-height:1.45;font-size:14px;background:var(--well);padding:6px 0;border-radius:6px;position:relative;overflow:hidden}
.phase-seats span:not([data-out])::after{position:absolute;content:"";bottom:0;left:0;height:3px;width:var(--length);background:currentColor}
.phase-seats [data-covers]{color:#ffc399}
.phase-seats [data-out]{background:transparent;color:var(--dim)}
.phase-exposure{flex-basis:100%;margin-top:3px}
.phase-seats b{font-family:var(--code);font-size:17px}
.phase-seats .seat-now{background:var(--pale);color:var(--mint)}
.phase-seats .seat-against{background:#322738;color:#ffc399}
.phase-message{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:12px;color:var(--copy);margin:18px 0 13px}
.phase-message strong{color:var(--fg);font-size:18px}
.phase-columns{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:30px;align-items:start}
.phase-rail,.phase-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
.approach :is(.phase-rail,.phase-tabs) button{font-weight:600;min-height:42px;font-size:15px;color:var(--dim)}
.approach .phase-rail button[aria-pressed=true]{color:var(--on-accent);background:var(--mint);border-color:var(--mint)}
.phase-pair{display:flex;margin:10px 0 4px;border-bottom:1px solid var(--line)}
.approach .phase-pair button{flex:1;min-height:42px;font-size:15px;line-height:1.4;font-weight:600;white-space:nowrap;padding:5px 2px;background:none;border:0;border-bottom:2px solid transparent;border-radius:0;color:var(--dim)}
.approach .phase-pair button[aria-pressed=true]{color:var(--mint);border-bottom-color:var(--mint)}
.phase-pair+.phase-cards .phase-tabs{margin-top:9px}
.phase-tabs{background:var(--paper);border-radius:9px;padding:4px;margin:13px 0 9px}
.approach .phase-tabs button{border-color:transparent;min-height:35px;background:transparent}
.approach .phase-tabs button:disabled{color:var(--dim);cursor:default;opacity:.68}
.approach .phase-tabs button[aria-pressed=true]{color:var(--fg);background:var(--line)}
.phase-legend-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:10px 0;color:var(--copy);font-size:14px}
.phase-legend-key span{display:inline-flex;gap:6px;align-items:center}
.phase-legend-key span:before{content:"";background:var(--tone);height:10px;width:10px;border-radius:3px}
.phase-cards .hand-matrix{margin-bottom:8px}
.phase-focus{padding:14px 16px;background:var(--paper);border:1px solid var(--line);border-radius:12px}
.phase-focus>div{display:flex;align-items:baseline;gap:12px}
.phase-focus>div+div{margin-top:6px}
.phase-focus .phase-focus-head{align-items:center;justify-content:space-between}
.phase-focus .phase-focus-head h3{font:700 26px var(--code);color:var(--fg)}
.phase-focus>div>span{flex:none;width:60px;color:var(--dim);font-size:15px}
.phase-focus b{color:var(--copy);font-weight:550;font-size:15px;overflow-wrap:anywhere}
.phase-focus [data-focus-mix] :is(b,span){color:var(--mint)}
.phase-openers{margin-top:20px;padding-bottom:14px;border-bottom:1px solid var(--line)}
.opener-heading,.opener-cols{display:flex;align-items:center;justify-content:space-between;gap:6px}
.opener-heading{margin-bottom:5px;flex-wrap:wrap}
.opener-heading .phase-tabs{margin:0;grid-auto-columns:auto}
.opener-heading .phase-tabs button{padding:4px 8px;font-size:14px}
.phase-openers .phase-legend-key{display:grid;grid-template-columns:1fr 1fr 1.3fr 1fr;gap:4px;margin:8px 0}
.approach [data-opener-metric]{font-size:14px;padding:5px 1px;min-height:38px;background:none;color:var(--dim);border-color:var(--line)}
.approach [data-opener-metric] span{justify-content:center;gap:4px}
.approach [data-opener-metric][aria-pressed=true]{background:var(--surface);color:var(--fg);border-color:var(--stroke)}
.opener-cols{padding:0 8px 3px;color:var(--dim);font-size:14px}
.approach [data-opener]{display:grid;width:100%;grid-template-columns:88px 1fr 70px;align-items:center;gap:8px;text-align:left;font-size:15px;font-weight:550;line-height:1.45;padding:6px 8px;min-height:42px;border:1px solid transparent;background:none}
.approach [data-opener][aria-pressed=true]{background:var(--pale);border-color:var(--mint)}
.approach [data-opener] span:first-child{display:flex;justify-content:space-between}
.approach [data-opener] span small{font-weight:400}
.approach [data-opener] b{text-align:right;font-weight:550;white-space:nowrap}
.phase-openers .ev-bar{display:flex;height:13px;overflow:hidden;border-radius:4px;gap:0}
.phase-openers p{margin:9px 0 0;font-size:15px;line-height:1.65;color:var(--copy)}
.opener-commitment{margin-top:12px;padding:12px;border-radius:10px;background:var(--surface);font-size:15px;line-height:1.6}
.opener-commitment ul{margin:10px 0 7px;padding:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;list-style:none}
.opener-commitment li{padding-top:3px;text-align:center;border-top:4px solid var(--tone);font-size:14px;color:var(--dim)}
.opener-commitment li b{display:block;color:var(--fg);font-size:16px}
.phase-timeline{margin-top:20px}
.phase-timeline .phase-cols,.approach .phase-timeline button{display:grid;grid-template-columns:65px minmax(0,1fr) 68px minmax(0,1fr) 68px;gap:6px;align-items:center;width:100%;font-size:15px;text-align:right;line-height:1.4;padding:6px 8px}
.phase-timeline .phase-cols{color:var(--dim);font-size:14px;margin-top:6px}
.phase-cols>:nth-child(n+2){grid-column:span 2}
.phase-timeline :is(span:first-child){text-align:left}
.approach .phase-timeline button{background:none;border:1px solid transparent;min-height:42px}
.approach .phase-timeline button[aria-pressed=true]{background:var(--pale);border-color:var(--mint)}
.phase-timeline b{font-weight:600;white-space:nowrap}
.phase-timeline b:last-child{color:var(--coral)}
.phase-timeline p,.phase-risk p{font-size:16px;line-height:1.7;margin:10px 0;color:var(--copy)}
.phase-matched{margin:18px 0}
.approach .phase-matched button{display:grid;grid-template-columns:4em minmax(0,1fr) 4.5em;align-items:center;gap:5px;text-align:left;width:100%;padding:11px 12px;margin-top:8px;color:var(--copy);font-size:15px;background:var(--paper);border:1px solid var(--line);border-radius:10px}
.approach .phase-matched button[aria-pressed=true]{border-color:var(--mint)}
.phase-matched button strong,.phase-matched button small{grid-column:1/-1}
.phase-matched button b{text-align:right;font-variant-numeric:tabular-nums}
.phase-matched p{margin:12px 0;color:var(--copy)}
.phase-tube{background:var(--line);height:8px;overflow:hidden;border-radius:4px}
.phase-tube i{height:100%;display:block;background:var(--mint)}
.phase-tube.ink i{background:var(--coral)}
.approach .phase-timeline details{margin:4px 0;background:none;border:none;border-radius:0}
.approach .phase-timeline summary{font-size:14px;color:var(--mint);padding:8px}
.phase-shift{border-top:1px solid var(--line);padding-top:15px;margin-top:16px}
.phase-shift>div{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:10px 0}
.phase-shift strong{font-weight:600;font-size:15px;min-width:116px}
.approach .phase-shift button{font-size:14px;line-height:1.35;min-height:40px;padding:6px;font-weight:600}
.phase-shift button small{display:inline;font-size:13px;font-weight:400}
.approach .phase-shift button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
.phase-risk{padding-top:24px;border-top:1px solid var(--line);margin:26px 0}
.phase-risk>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}
.phase-risk>div>section{background:var(--paper);border-left:3px solid var(--stroke);border-radius:4px 10px 10px 4px;padding:15px}
.phase-risk>div>section+section{border-left-color:var(--mint)}
.phase-risk>div>section:only-child{grid-column:1/-1}
.phase-risk>div span{color:var(--coral);font-size:15px}
.phase-directions{width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;color:var(--dim)}
.phase-directions :is(th,td){text-align:right;font-weight:500;padding:3px 0}
.phase-directions th:first-child{text-align:left}
.phase-directions tbody tr:first-child{color:var(--mint)}
.phase-directions tbody tr:last-child{color:var(--coral)}
.phase-risk a{display:inline-block;margin:10px 16px 0 0}
.phase-rail+small,.phase-config+small{margin-top:6px}
@media(hover:hover){.approach :is(.phase-timeline,.phase-rail,.phase-shift,.phase-tabs,.phase-openers) button:enabled:hover{color:var(--fg);background:var(--line)}}
@container bubble-lab (max-width:790px){
  .phase-columns{grid-template-columns:1fr;gap:16px}
  .phase-left,.phase-right{width:100%;max-width:572px;margin-inline:auto}
  .phase-config{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
}
@container bubble-lab (max-width:560px){
  .phase-risk>div{grid-template-columns:1fr;gap:8px}
  .phase-focus{padding:12px}
  .phase-rail{gap:3px}
  .phase-message{display:block;margin:14px 0 10px;font-size:15px}
  .phase-message strong{display:block}
  .phase-seats span{font-size:12px}
  .phase-seats span{position:relative;overflow:hidden}
.phase-seats span:not([data-out])::after{position:absolute;content:"";bottom:0;left:0;height:3px;width:var(--length);background:currentColor}
.phase-seats [data-covers]{color:#ffc399}
.phase-seats [data-out]{background:transparent;color:var(--dim)}
.phase-exposure{flex-basis:100%;margin-top:3px}
.phase-seats b{font-size:15px}
  .phase-seats span:nth-child(2){font-size:11px}
  .phase-timeline .phase-cols,.approach .phase-timeline button{grid-template-columns:60px minmax(0,1fr) 59px minmax(0,1fr) 62px;padding-inline:4px;gap:4px;font-size:14px}
  .phase-shift strong{width:100%}
  .phase-shift button{flex:1}
  .phase-legend-key{gap:2px 9px}
  .phase-legend-key span{gap:4px;font-size:13px}
}
@container bubble-lab (max-width:340px){
  .approach .phase-pair button{font-size:14px}
  .approach [data-opener]{grid-template-columns:78px 1fr 62px;font-size:14px;gap:5px;padding-inline:5px}
  .opener-heading .phase-tabs button{padding-inline:6px}
  .phase-directions{font-size:14px}
  .approach .phase-rail button{font-size:12px}
  .phase-seats{gap:1px}
  .phase-seats span:nth-child(2){font-size:10px;letter-spacing:-.04em}
  .phase-shift button small{display:block}
  .phase-focus>div{gap:6px}
  .phase-focus>div>span{width:54px}
}
@container bubble-lab (max-width:600px){
  .phase-config label:nth-child(-n+2){grid-column:1/-1;grid-template-columns:76px minmax(0,1fr);align-items:center}
}
@container bubble-lab (max-width:380px){
  .phase-config label:has([data-switch="spot"]){grid-template-columns:100%}
  .phase-config label select{padding-inline:4px}
}
`;
