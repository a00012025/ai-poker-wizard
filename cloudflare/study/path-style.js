// Delivered with the topic directory, never with an article or the course map.
export const pathStyle=`
.study-paths{margin-top:36px}
.study-paths h1{font-size:28px;margin:0 0 18px 12px}
.path-menu{display:grid;gap:4px}
.path-menu a{display:flex;gap:14px;padding:12px 14px;border-radius:10px;align-items:center;font-weight:700;line-height:1.5}
.path-menu svg{color:var(--mint)}
.path-menu small{display:block;margin-top:2px;color:var(--dim);font-size:14px;font-weight:400}
.path-menu a:hover{background:var(--paper)}
.path-menu a[aria-current]{color:var(--mint);background:var(--pale)}
@media(min-width:761px) and (min-height:650px){.study-paths aside{position:sticky;top:24px}}
.path-start{background:linear-gradient(115deg,var(--pale),var(--well));border:1px solid var(--muted);border-radius:16px;padding:24px 30px 12px}
.path-start p{line-height:1.75;color:var(--copy);margin:8px 0 16px}
.path-first{display:flex;gap:12px;align-items:center;color:var(--mint);padding-block:14px;border-top:1px solid var(--muted)}
.path-first b{color:var(--fg);font-weight:600}
.path-first:hover b{color:inherit}
.path-first span{font-size:14px;font-weight:600;white-space:nowrap}
.path-first svg{margin-left:auto}
.path-clock{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin:4px 0 12px;isolation:isolate}
.path-clock a{position:relative;display:grid;justify-items:center;place-content:center;gap:8px;min-height:48px;padding-block:5px;color:var(--mint);font-weight:700;font-variant-numeric:tabular-nums;line-height:1.4;border-radius:8px;white-space:nowrap}
.path-clock a:before{content:'';width:10px;height:10px;border-radius:50%;background:currentColor}
.path-clock:before{content:'';position:absolute;inset-inline:10%;top:calc(50% - .7em - 5px);height:2px;background:var(--stroke);z-index:-1}
.path-clock a:hover{color:var(--fg);background:color-mix(in srgb,var(--mint) 12%,transparent)}
.topic-rows h3{margin:28px 0 12px;font-size:18px}
.topic-rows a{scroll-margin-block:16vh;line-height:1.6;min-height:58px;padding-block:15px}
.topic-rows a:focus{background:var(--pale);border-radius:8px;color:var(--mint)}
.topic-rows b{font-weight:600;text-wrap:pretty}
.topic-rows small{white-space:nowrap;margin-top:0}
.topic-rows small.topic-aim{white-space:normal;text-wrap:pretty;margin-top:5px;font-size:15px;font-weight:400;line-height:1.65}
.topic-rows > a > span:nth-child(2){flex:1}
.topic-rows .lesson-no{font-size:15px}
.hub-index{margin-top:18px}
.hub-jump,.hub-heading{scroll-margin-top:132px}
.hub-index summary{display:grid;align-items:center;grid-template-columns:3.2ch minmax(0,1fr) auto 16px;gap:13px;
  padding:17px 8px;line-height:1.55;list-style:none}
.hub-index summary::-webkit-details-marker{display:none}
.hub-index summary small,.hub-index summary span,.hub-heading a{font-size:14px;white-space:nowrap;color:var(--dim)}
.hub-index summary span{font-variant-numeric:tabular-nums}
.hub-index summary b{font-weight:600;text-wrap:pretty}
.hub-index summary svg:last-child{color:var(--dim)}
.hub-index details[open]>summary svg:last-child{transform:rotate(90deg)}
.hub-index details[open]>summary,.hub-index summary:hover,.hub-heading a:hover{color:var(--mint)}
.hub-index details[open]>summary span,.hub-heading:target h2,.hub-heading:focus h3{color:var(--mint)}
.hub-jump{background:var(--paper);border-radius:12px;padding-inline:10px}
.hub-jump summary{padding-block:12px}
.hub-jump nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:4px 12px;padding:0 6px 12px}
.hub-jump nav a{border-top:1px solid var(--line);padding:10px 2px;line-height:1.55;font-size:15px}
.hub-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:32px 0 6px}
.hub-heading h2,.hub-heading h3{font-size:20px;line-height:1.45;margin:0}
.hub-index .hub-heading a{min-height:40px;display:inline-flex;align-items:center;border:0;padding:6px 0}
.hub-series{border-bottom:1px solid var(--line)}
.hub-series p{color:var(--dim);margin:0 8px 16px;line-height:1.8;font-size:16px}
.hub-series .topic-rows{padding-left:8px;margin-bottom:14px;border-left:2px solid var(--line)}
.hub-series .topic-rows a{font-size:16px;min-height:46px;padding:12px;border:0;gap:10px}
.hub-series .topic-rows b{font-weight:500}
.hub-series .topic-rows svg{margin-left:auto;flex-shrink:0}
@media(max-width:980px){.path-menu a{gap:10px;padding-inline:10px}}
@media(max-width:760px){
  .study-paths{margin-top:18px}
  .study-paths h1{font-size:24px;margin:0 0 12px}
  .path-menu{grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-bottom:18px}
  .path-menu a{grid-column:span 3;justify-content:center;padding:10px 0;min-height:44px;font-size:15px;background:var(--well);border:1px solid var(--line);border-radius:8px}
  .path-menu a:nth-child(-n+3){grid-column:span 4}
  .path-menu a[aria-current]{border-color:var(--mint)}
  .path-menu small,.path-menu svg{display:none}
  .path-start{padding:16px 16px 4px;border-radius:12px}
  .path-start h2{font-size:20px}
  .path-start p{font-size:15px;margin-bottom:10px}
  .path-clock{margin-inline:-10px;font-size:clamp(13px,3.9vw,16px)}
  .path-first{line-height:1.55;gap:10px;padding-block:12px}
  .topic-rows a{gap:10px;padding-inline:2px}
  .hub-heading h3{font-size:17px}
  .hub-index summary{gap:8px;padding-inline:0;font-size:16px}
  .hub-index summary small,.hub-index summary span{font-size:13px}
  .hub-heading h2{font-size:18px}
  .hub-series p{margin-inline:0}
  .hub-series .topic-rows a{padding-inline:4px;font-size:15px}
}
`;
