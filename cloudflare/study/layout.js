import {rangeStyle} from './range-style.js';
import {brandFontFace,brandFontStack,palette} from '../theme.js';

export const layout=rangeStyle+`
${brandFontFace}
:root{
  color-scheme:dark;
  --bg:${palette.bg};--paper:${palette.panel};--line:${palette.line};--fg:${palette.fg};--dim:${palette.dim};
  --copy:${palette.copy};--surface:${palette.surface};--stroke:${palette.stroke};--well:${palette.well};--muted:${palette.muted};
  --card:#f8f2e7;--card-ink:#1a1410;--on-accent:${palette.onAccent};
  --raise-light:#ff8da0;--jam-light:#c4a1ff;--call-light:#65d9be;--fold-light:#c6b9ab;
  --mint:${palette.accent};--gold:${palette.gold};--coral:${palette.coral};--pale:${palette.pale};
  --brand-font:${brandFontStack};
  --text:"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;
  --code:"SFMono-Regular",Consolas,"Liberation Mono",var(--text);
}
*{box-sizing:border-box}
::selection{background:#6e4b26;color:#fff7e8}
.eyebrow{font-size:15px;font-weight:650;color:var(--mint)}
#reader-wait{position:fixed;z-index:12;inset:auto 50% 24px auto;translate:50% 0;width:max-content;max-width:90%;padding:12px 20px;border:1px solid var(--stroke);border-radius:12px;background:var(--paper);box-shadow:0 5px 24px #0005}
#reader-wait button{margin-top:10px}
button,input,select,textarea{-webkit-tap-highlight-color:transparent}
.inline-cards{white-space:nowrap}.inline-cards .spade{filter:brightness(0) invert(.92)}
.ink-s{color:var(--card-ink)}.ink-h{color:#bf2445}.ink-d{color:#205fc4}.ink-c{color:#007654}
.fx-cards{display:flex;align-items:center;gap:4px;flex:none;padding-inline:5px}
.fx-cards>span{display:grid;justify-items:center;align-content:center;background:var(--card);border-radius:6px;width:clamp(34px,3.3vw,44px);height:clamp(52px,4.9vw,66px);box-shadow:0 3px 0 #cbbfa8,0 7px 14px #08040266}
.fx-cards b{font:bold 24px/1.1 Georgia,serif}
.fx-cards i{font:normal 17px/1.25 var(--text)}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 var(--text);overflow-wrap:anywhere;line-break:strict;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,figure,ol{margin:0}
h1,h2,h3{line-height:1.45;text-wrap:balance}
h1{font-size:clamp(28px,3.5vw,40px);letter-spacing:-.025em;font-weight:800}
h2{font-size:clamp(21px,2vw,26px)}
h3{font-size:19px}
p{color:var(--copy);text-wrap:pretty}
ol{padding:0;list-style:none}
a{text-decoration:none;color:inherit}
button,select,input,textarea{font:inherit;color:inherit;accent-color:var(--mint);min-width:0}
button,select{background:var(--well);border:1px solid var(--stroke);border-radius:8px}
button{padding:0}
button:disabled{cursor:default}
button,a,summary,select{cursor:pointer;touch-action:manipulation;transition:color .14s,background-color .14s,border-color .14s}
summary{font-weight:600}
button:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid var(--mint);outline-offset:3px}
a:hover,summary:hover{color:var(--mint)}
a svg,button svg{flex-shrink:0}
#view:focus{outline:none}
.wrap{width:min(1120px,92%);margin-inline:auto}
.skip-link{position:fixed;top:5px;left:5px;background:var(--surface);color:var(--mint);padding:12px;z-index:10;transform:translateY(-180%)}
.skip-link:not(:focus){clip-path:inset(50%)}
.skip-link:focus{transform:none}
.breadcrumb{margin:18px 0 6px;font-size:13px;color:var(--dim)}
.breadcrumb ol{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.breadcrumb li{display:inline-flex;align-items:center;gap:6px;min-width:0}
.breadcrumb li+li::before{content:'/';color:var(--muted)}
.breadcrumb a{color:var(--copy)}
.breadcrumb a:hover{color:var(--mint)}
.breadcrumb [aria-current="page"]{color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:42ch}
.topic-hubs{margin-top:44px;padding-top:28px;border-top:1px solid var(--line)}
.topic-hubs h2{font-size:20px;margin-bottom:14px}
.topic-hub-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.topic-hub-card{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:10px;background:var(--well);border:1px solid var(--line)}
.topic-hub-card:hover{background:var(--pale);border-color:var(--mint)}
.topic-hub-card svg:first-child{color:var(--mint)}
.topic-hub-card svg:last-child{margin-left:auto;color:var(--dim)}
.topic-hub-card b{display:block;font-size:15px}
.topic-hub-card small{display:block;color:var(--dim);font-size:13px;line-height:1.4;margin-top:2px}
.top{border-bottom:1px solid var(--line);background:var(--bg)}
.top .wrap,.identity,.top nav,.find,footer.wrap,.line,.primary,.secondary,.back,.advance,.tool-crumb{display:flex;align-items:center}
.top .wrap{height:74px;gap:clamp(24px,4vw,64px)}
.identity{gap:10px;font-size:18px;letter-spacing:.01em;white-space:nowrap}
.identity img{width:34px;height:34px;border-radius:50%;flex:none}
.identity-text{display:grid;line-height:1.15;gap:1px}
.identity-brand{font:700 13px/1.1 var(--brand-font);color:var(--gold);letter-spacing:.04em}
.identity b{font-weight:750;font-size:16px;color:var(--fg);letter-spacing:-.01em}
.top nav{gap:clamp(22px,3vw,44px);height:100%}
.top nav a,.find{font-size:15px;color:var(--dim);font-weight:600}
.top nav a{height:100%;display:grid;align-items:center;position:relative}
.top nav [aria-current],.find[aria-current]{color:var(--mint)}
.top nav [aria-current]::after{content:"";position:absolute;bottom:-1px;height:3px;inset-inline:0;background:currentColor;border-radius:3px 3px 0 0}
.top-actions{display:flex;align-items:center;gap:10px;margin-left:auto}
.top-actions button{display:flex;align-items:center;justify-content:center;gap:6px;width:94px;min-height:35px;color:var(--copy);font-size:13px;font-weight:600;white-space:nowrap;background:var(--paper);border-color:var(--line)}
.top-actions button:hover{color:var(--mint);border-color:var(--mint)}
.manual-copy{width:min(90%,40em);border:1px solid var(--stroke);border-radius:14px;color:var(--fg);background:var(--paper);padding:22px}
.manual-copy::backdrop{background:#090503bf}
.manual-copy textarea{background:var(--bg);width:100%;height:35vh;display:block;font-size:16px;margin:12px 0;padding:10px;border:1px solid var(--stroke)}
.find{gap:8px;border-radius:7px;padding:9px 12px}
.find:hover{background:var(--paper)}
footer.wrap{gap:22px;margin-top:72px;border-top:1px solid var(--line);padding:24px 0 38px;color:var(--dim);font-size:14px;flex-wrap:wrap}
footer.wrap a:first-child{font:700 15px var(--brand-font);color:var(--gold);letter-spacing:.02em}
footer.wrap span{margin-right:auto}
.line{justify-content:space-between;gap:16px;flex-wrap:wrap}
.primary,.secondary,.back,.advance,.tool-crumb{display:inline-flex;justify-content:center;gap:10px;padding:11px 18px;font-weight:650;border-radius:9px;min-height:44px}
.primary{background:var(--mint);color:var(--on-accent);border:1px solid var(--mint)}
.primary:hover:not(:disabled){background:var(--gold);color:var(--on-accent)}
.primary:disabled,.secondary:disabled{opacity:.55}
.secondary{background:var(--surface);color:var(--mint);border:1px solid var(--stroke)}
.secondary:hover:not(:disabled),.secondary[aria-pressed=true]{background:var(--pale);border-color:var(--mint)}
.advance,.back,.tool-crumb{color:var(--mint);padding-inline:0}
.advance:hover,.back:hover,.tool-crumb:hover{text-decoration:underline;text-underline-offset:4px}
.tool-crumb{font-size:14px;margin-top:12px}
.opening{position:relative;display:grid;grid-template-columns:56% 44%;align-items:center;isolation:isolate;padding-block:14px}
.opening:before{content:'';z-index:-1;position:absolute;inset:0;background:radial-gradient(ellipse 46% 96% at 72% 50%,#452915 0%,transparent 85%),linear-gradient(125deg,#140e0a,#120d09 55%,#1a120b);margin-inline:calc(50% - 50vw);border-bottom:1px solid var(--line)}
.opening-art{width:100%;max-height:290px;display:block;filter:drop-shadow(0 15px 14px #0003)}
@media(prefers-reduced-motion:no-preference){
  .opening-art{animation:deal-cover .55s cubic-bezier(.2,.8,.2,1)}
  @keyframes deal-cover{from{transform:translate(10px,-8px) rotate(2deg);opacity:.5}}
}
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
.step-no{display:grid;place-items:center;flex:0 0 34px;height:34px;font:700 16px/1 Arial,sans-serif;color:var(--dim);border-radius:50%;border:1px solid var(--stroke);background:var(--bg)}
.steps small,.lesson small,.tool-rows small,.topic-rows small{display:block;color:var(--dim);font-size:14px;line-height:1.55;font-weight:400;margin-top:4px}
.steps svg,.lesson svg,.tool-rows svg:last-child,.topic-rows svg{margin-left:auto;color:var(--dim)}
.steps a:hover,.lesson:hover,.after-core:hover,.tool-rows a:hover,.topic-rows a:hover{background:var(--paper)}
.steps a[aria-current]{background:var(--pale);color:var(--mint)}
.steps a[aria-current] .step-no{background:var(--mint);color:var(--on-accent);border-color:var(--mint)}
.steps [aria-current] svg,.lesson:hover svg,.tool-rows svg:first-child{color:var(--mint)}
.after-core{margin-top:12px;border-top:1px solid var(--line);padding:18px 14px;gap:14px;color:var(--dim)}
.after-core svg:last-child{margin-left:auto}
.syllabus{scroll-margin-top:14px}
.syllabus .bonus-track{margin-top:20px;background:var(--paper);color:var(--mint);padding:15px 20px;border-radius:12px}
.syllabus .bonus-track:hover{background:var(--pale)}
.syllabus .bonus-track svg{margin-left:auto}
.chapter-heading{display:flex;align-items:center;gap:14px}
.chapter-heading span{font-size:15px;color:var(--mint);font-weight:700}
.chapter-heading h2{font-size:26px}
.syllabus>p{margin:10px 0 20px;color:var(--dim);max-width:40em}
.unit-links{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:0 0 26px}
.unit-links a{display:inline-flex;align-items:center;padding:7px 13px;font-size:14px;line-height:1.65;border-radius:9px;color:var(--dim);font-weight:600;border:1px solid var(--line)}
.unit-links a:hover{background:var(--paper);color:var(--mint)}
.unit-links [aria-current]{background:var(--pale);border-color:var(--mint);color:var(--mint)}
.unit-lessons h3{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:19px;margin-bottom:12px}
.unit-path{display:flex;flex-wrap:wrap;gap:10px 0;margin:0 0 26px}
.unit-path a{
  padding:6px 14px;border-inline-start:2px solid var(--stroke);
  font-size:15px;font-weight:600;line-height:1.5;color:var(--copy);
  min-width:112px;flex:1 0 auto;touch-action:manipulation
}
.unit-path span{display:block;color:var(--mint);font:600 13px/1.6 var(--code);font-variant-numeric:tabular-nums}
.unit-path a:hover,.unit-path a:focus-visible{background:var(--pale);border-color:var(--mint)}
.unit-lessons h4{
  margin:32px 0 12px;color:var(--mint);font-size:17px;line-height:1.6;
  text-wrap:balance;scroll-margin-top:24px;outline-offset:6px
}
.unit-path+h4{margin-top:0}
.unit-lessons h4:focus-visible{outline:2px solid}
@media(max-width:500px){
  .unit-path{gap:0;background:var(--well);border-radius:8px}
  .unit-path a{min-width:0;flex:1 1 100%;display:flex;align-items:center;min-height:44px;
    border-inline:0;font-size:15px;gap:16px;padding:8px 14px}
  .unit-path span{min-width:8ch;line-height:1.5}
  .unit-path a+a{border-top:1px solid var(--line)}
  .unit-path a::after{content:"";margin-inline-start:auto;width:6px;height:6px;
    border-right:1.5px solid var(--dim);border-bottom:1.5px solid var(--dim);transform:rotate(45deg)}
}
.unit-lessons h3 small{color:var(--dim);font-size:14px;font-weight:400}
.lesson{padding:19px 10px;border-top:1px solid var(--line);gap:22px}
.lesson-no{color:var(--mint);font:600 17px/1.4 var(--code);font-variant-numeric:tabular-nums;white-space:nowrap;flex-shrink:0}
.lesson b,.tool-rows b{font-size:18px;line-height:1.6;display:block}
.syllabus li:last-child,.hub .lesson:last-child{border-bottom:1px solid var(--line)}
.advance{margin:16px 0 0 auto;display:flex;width:fit-content}
.hub{padding-top:44px}
.atlas>p,.hub>p{margin:12px 0 22px;max-width:45em;font-size:17px;line-height:1.85;color:var(--dim)}
.quiet{padding:24px 0;color:var(--dim)}
.filters,.controls,.choose,.branches{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.filters{align-items:end}
.filters label,.controls label{font-size:14px;color:var(--dim);min-width:0}
.filters select,.filters input,.controls select,#range-view label select{
  display:block;color:var(--fg);background:var(--well);font-size:16px;padding:10px 12px;border:1px solid var(--stroke);
  border-radius:8px;max-width:100%;min-height:44px;
}
.controls label select,.filters label select,#range-view label select{width:100%;margin-top:4px}
.filters label,.controls label{flex:auto}
.filters input{flex:1}
.search-filters{margin:24px 0}
@media(max-width:620px){
  .search-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
  .search-filters input{grid-column:1/-1}
  .search-filters select{padding-inline:4px}
}
.hub h2{margin:36px 0 14px;font-size:20px}
.hub h2 small{font-size:15px;color:var(--dim)}
.small-hub{max-width:810px;margin:auto}
.hub .back{margin-bottom:16px}
.hub p{margin-bottom:18px}
.tool-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:5%}
.tool-rows a,.topic-rows a{border-top:1px solid var(--line);padding:18px 10px}
.topic-rows small{margin-left:auto;flex-shrink:0}
.topic-rows svg{margin-left:0}
.document{white-space:pre-wrap;overflow-wrap:anywhere;max-width:48rem;margin:auto;padding:24px 0;font-size:17px;line-height:1.85}
.document a{color:var(--mint)}.document h1{font-size:32px}.document h2{font-size:22px}.document h3{font-size:19px}
.document h1,.document h2,.document h3{white-space:normal}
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
@media(max-width:810px){.find span{display:none}.top-actions{gap:4px}}
@media(max-width:760px){
  .top .wrap{height:64px;gap:18px}
  .identity{font-size:18px;gap:6px}
  .identity svg{width:31px}
  .top nav{gap:16px}
  .top nav a{font-size:14px}
  .find{padding:12px}.top .wrap{gap:10px}.top-actions button{width:87px}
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
  .unit-links{gap:6px;margin-bottom:20px}
  .unit-links a{padding:7px 10px}
  .tool-rows{grid-template-columns:1fr}
  .hub{padding-top:26px}
  .lesson{padding:16px 2px}
  .lesson b{font-size:17px}
  footer.wrap{font-size:13px;gap:12px;margin-top:42px}
}
@media(max-width:555px){
  .top .wrap{display:grid;grid-template-columns:1fr auto;gap:0;height:auto}
  .top nav{grid-column:1/-1;grid-row:2;height:44px;justify-content:space-between;padding:0 6px}
  .top nav a{font-size:15px}
  .identity{height:50px}
  .find{margin-right:0}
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
