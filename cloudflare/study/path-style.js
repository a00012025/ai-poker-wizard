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
.topic-rows .lesson-no{font-size:15px}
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
  .topic-rows h3{font-size:17px;margin:22px 0 8px}
}
`;
