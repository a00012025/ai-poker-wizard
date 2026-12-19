export const layout=`
:root{
  color-scheme:light;
  --bg:#fff;--paper:#f3f6fc;--line:#dbe2ef;--fg:#142544;--dim:#52627a;
  --mint:#214dc4;--coral:#ae451a;--pale:#eaf0ff;
  --text:"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;
  --code:"SFMono-Regular",Consolas,"Liberation Mono",var(--text);
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 var(--text);overflow-wrap:anywhere;line-break:strict;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,figure,ol{margin:0}
h1,h2,h3{line-height:1.45;text-wrap:balance}
h1{font-size:clamp(28px,3.5vw,40px);letter-spacing:-.025em;font-weight:800}
h2{font-size:clamp(21px,2vw,26px)}
h3{font-size:19px}
p{color:#354765;text-wrap:pretty}
ol{padding:0;list-style:none}
a{text-decoration:none;color:inherit}
button,select,input,textarea{font:inherit;color:inherit;accent-color:var(--mint);min-width:0}
button,select{background:var(--bg);border:1px solid #c5d1e4;border-radius:8px}
button{padding:0}
button:disabled{cursor:default}
button,a,summary,select{cursor:pointer;touch-action:manipulation;transition:color .14s,background-color .14s,border-color .14s}
summary{font-weight:600}
button:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid #3565dc;outline-offset:3px}
a:hover,summary:hover{color:var(--mint)}
a svg,button svg{flex-shrink:0}
#view:focus{outline:none}
.wrap{width:min(1120px,92%);margin-inline:auto}
.skip-link{position:fixed;top:5px;left:5px;background:white;color:var(--mint);padding:12px;z-index:10;transform:translateY(-180%)}
.skip-link:focus{transform:none}
.top{border-bottom:1px solid var(--line);background:white}
.top .wrap,.identity,nav,.find,footer.wrap,.line,.primary,.secondary,.back,.advance,.tool-crumb{display:flex;align-items:center}
.top .wrap{height:74px;gap:clamp(32px,6vw,88px)}
.identity{gap:8px;font-size:21px;letter-spacing:-.025em;white-space:nowrap}
.identity svg{color:var(--mint)}
.identity b{font-weight:850}
nav{gap:clamp(22px,3vw,44px);height:100%}
nav a,.find{font-size:15px;color:var(--dim);font-weight:600}
nav a{height:100%;display:grid;align-items:center;position:relative}
nav [aria-current],.find[aria-current]{color:var(--mint)}
nav [aria-current]::after{content:"";position:absolute;bottom:-1px;height:3px;inset-inline:0;background:currentColor;border-radius:3px 3px 0 0}
.find{margin-left:auto;gap:8px;border-radius:7px;padding:9px 12px}
.find:hover{background:var(--paper)}
footer.wrap{gap:22px;margin-top:72px;border-top:1px solid var(--line);padding:24px 0 38px;color:var(--dim);font-size:14px;flex-wrap:wrap}
footer.wrap a:first-child{font-weight:700;color:var(--fg)}
footer.wrap span{margin-right:auto}
.line{justify-content:space-between;gap:16px;flex-wrap:wrap}
.primary,.secondary,.back,.advance,.tool-crumb{display:inline-flex;justify-content:center;gap:10px;padding:11px 18px;font-weight:650;border-radius:9px;min-height:44px}
.primary{background:var(--mint);color:white;border:1px solid var(--mint)}
.primary:hover:not(:disabled){background:#153eab;color:white}
.primary:disabled,.secondary:disabled{opacity:.55}
.secondary{background:white;color:var(--mint);border:1px solid #b8c9e7}
.secondary:hover:not(:disabled),.secondary[aria-pressed=true]{background:var(--pale);border-color:var(--mint)}
.advance,.back,.tool-crumb{color:var(--mint);padding-inline:0}
.advance:hover,.back:hover,.tool-crumb:hover{text-decoration:underline;text-underline-offset:4px}
.tool-crumb{font-size:14px;margin-top:12px}
.opening{position:relative;display:grid;grid-template-columns:56% 44%;align-items:center;isolation:isolate;padding-block:14px}
.opening:before{content:'';z-index:-1;position:absolute;inset:0;background:#eff4ff;box-shadow:0 0 0 100vmax #eff4ff;clip-path:inset(0 -100vmax)}
.opening-art{width:100%;max-height:290px;display:block}
.opening h1{font-size:clamp(36px,4.1vw,52px);line-height:1.3;font-weight:850;letter-spacing:-.035em}
.opening p{max-width:24em;font-size:18px;line-height:1.85;margin:15px 0 24px}
.opening .primary{gap:18px;padding:11px 22px}
.course-layout{display:grid;grid-template-columns:26% minmax(0,1fr);gap:6%;margin-top:48px;scroll-margin-top:24px}
.course-layout aside{align-self:start}
.course-layout aside h2{font-size:18px;margin:3px 0 16px}
.steps a,.after-core,.lesson,.tool-rows a,.topic-rows a{display:flex;align-items:center;gap:16px;font-weight:600}
.steps a{position:relative;isolation:isolate;padding:14px;border-radius:10px}
.steps a:before,.steps a:after{content:"";position:absolute;left:30px;width:2px;background:var(--line);height:50%;z-index:-1}
.steps a:before{top:0}.steps a:after{bottom:0}
.steps li:first-child a:before,.steps li:last-child a:after{display:none}
.step-no{display:grid;place-items:center;flex:0 0 34px;height:34px;font:700 16px/1 Arial,sans-serif;color:var(--dim);border-radius:50%;border:1px solid #c6d1e6;background:white}
.steps small,.lesson small,.tool-rows small,.topic-rows small{display:block;color:var(--dim);font-size:14px;line-height:1.55;font-weight:400;margin-top:4px}
.steps svg,.lesson svg,.tool-rows svg:last-child,.topic-rows svg{margin-left:auto;color:#667995}
.steps a:hover,.lesson:hover,.after-core:hover,.tool-rows a:hover,.topic-rows a:hover{background:var(--paper)}
.steps a[aria-current]{background:var(--pale);color:var(--mint)}
.steps a[aria-current] .step-no{background:var(--mint);color:white;border-color:var(--mint)}
.steps [aria-current] svg,.lesson:hover svg,.tool-rows svg:first-child{color:var(--mint)}
.after-core{margin-top:12px;border-top:1px solid var(--line);padding:18px 14px;gap:14px;color:var(--dim)}
.after-core svg:last-child{margin-left:auto}
.syllabus{scroll-margin-top:14px}
.chapter-heading{display:flex;align-items:center;gap:14px}
.chapter-heading span{font-size:15px;color:var(--mint);font-weight:700}
.chapter-heading h2{font-size:26px}
.syllabus>p,.hub>p{margin:10px 0 24px;color:var(--dim);max-width:40em}
.lesson{padding:19px 10px;border-top:1px solid var(--line);gap:22px}
.lesson-no{color:var(--mint);font:600 17px/1.4 var(--code);font-variant-numeric:tabular-nums;white-space:nowrap;flex-shrink:0}
.lesson b,.tool-rows b{font-size:18px;line-height:1.6;display:block}
.syllabus li:last-child,.hub .lesson:last-child{border-bottom:1px solid var(--line)}
.advance{margin:16px 0 0 auto;display:flex;width:fit-content}
.hub{padding-top:44px}
.hub h2{margin:36px 0 14px;font-size:20px}
.hub h2 small{font-size:15px;color:var(--dim)}
.hub .lesson{content-visibility:auto;contain-intrinsic-size:auto 90px}
.small-hub{max-width:810px;margin:auto}
.hub .back{margin-bottom:16px}
.hub p{margin-bottom:18px}
.tool-rows,.topic-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:5%}
.tool-rows a,.topic-rows a{border-top:1px solid var(--line);padding:18px 10px}
.topic-rows small{margin-left:auto;flex-shrink:0}
.topic-rows svg{margin-left:0}
.policy{padding:16px 0;color:var(--dim);border-block:1px solid var(--line)}
.policy summary{color:var(--mint)}
.policy p{margin-top:14px}
.policy a{color:var(--mint)}
.counts{width:100%;border-collapse:collapse;font-size:clamp(12px,2vw,15px);font-variant-numeric:tabular-nums}
.counts th,.counts td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right}.counts th:first-child{text-align:left}
@media(max-width:980px){
  .opening{padding-block:30px}
  .opening p{font-size:16px;max-width:96%}
  .course-layout{grid-template-columns:235px minmax(0,1fr);gap:4%}
  .steps a{gap:10px}
  .lesson{gap:14px}
}
@media(max-width:760px){
  .top .wrap{height:64px;gap:18px}
  .identity{font-size:18px;gap:6px}
  .identity svg{width:31px}
  nav{gap:16px}
  nav a{font-size:14px}
  .find{padding:12px}.find span{display:none}
  .opening h1{font-size:32px}
  .opening{grid-template-columns:60% 40%;padding-block:28px}
  .course-layout{display:block;margin-top:28px}
  .course-layout aside h2{margin-bottom:10px}
  .steps a{padding:8px 10px;gap:12px}
  .steps a:before,.steps a:after{left:23px}
  .steps small{display:none}
  .step-no{flex-basis:28px;height:28px;font-size:14px}
  .after-core{display:none}
  .syllabus{margin-top:28px}
  .chapter-heading h2{font-size:23px}
  .syllabus>p{margin:8px 0 16px}
  .tool-rows,.topic-rows{grid-template-columns:1fr}
  .hub{padding-top:26px}
  .lesson{padding:16px 2px}
  .lesson b{font-size:17px}
  footer.wrap{font-size:13px;gap:12px;margin-top:42px}
}
@media(max-width:530px){
  .top .wrap{display:grid;grid-template-columns:1fr auto;gap:0;height:auto}
  nav{grid-column:1/-1;grid-row:2;height:44px;justify-content:space-between;padding:0 6px}
  nav a{font-size:15px}
  .identity{height:50px}
  .find{margin-right:-8px}
  .opening{display:block;padding-block:24px}
  .opening h1{font-size:clamp(25px,7.5vw,34px)}
  .opening p{font-size:15px;max-width:none;margin:10px 0 18px;line-height:1.8}
  .opening-art{position:absolute;right:-2%;width:46%;bottom:6px;max-height:96px}
  .opening .primary{font-size:14px;gap:8px;padding:9px 13px}
  .steps a{font-size:15px}
  .lesson{gap:12px}
  .lesson small{font-size:14px}
  .lesson-no{font-size:15px}
  footer.wrap span{display:none}
  footer.wrap a:first-child{margin-right:auto}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
