export const styles = `
:root{--ink:#0b090b;--paper:#fff4e1;--red:#ff4926;--link:#ff8766}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--ink);color:var(--paper);font:17px/1.8 "PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;overflow-wrap:anywhere}
header,main,footer{width:min(1180px,90%);margin:auto}
header,footer,nav,.actions,.brand{display:flex;align-items:center;flex-wrap:wrap;gap:1.7rem}
header,footer{justify-content:space-between;padding:21px 0;font-size:15px;font-weight:700}
header{border-bottom:2px solid}
footer{border-top:2px solid;padding:34px 0}
a{color:var(--link);text-underline-offset:.25em}
nav a,.brand,.cta,.paths a{color:inherit;text-decoration:none}
a:hover,nav [aria-current]{text-decoration:underline}
:focus-visible{outline:3px dashed currentColor;outline-offset:5px}
.brand{gap:10px;font:900 23px Arial,sans-serif;letter-spacing:-1px}
.brand img{border-radius:50%}
h1,h2,h3,p,dd,blockquote{margin:0}
h1,h2{font-weight:1000;line-height:1.15;letter-spacing:-.025em}
h2{font-size:clamp(34px,4.2vw,57px);margin-bottom:32px}
h3{font-size:23px;margin:30px 0 12px}
h3:first-child{margin-top:0}
.home header{color:#fff;position:absolute;inset:0 0 auto;z-index:2;border:0;text-shadow:0 2px 8px black}
.home main{width:100%}
.flight{--fade:0;--night:0}
.lens{height:max(100svh,600px);position:sticky;top:0;overflow:hidden;background:#030203}
.lens canvas,.lens::before,.lens::after,.conjurer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.conjurer{opacity:calc(1 - var(--night));height:max(100%,56.25vw);width:max(100%,177.78svh);left:50%;top:26%;transform:translate(-50%,-26%)}
.conjurer img{width:100%;height:100%;object-fit:cover}
.conjurer::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 8% 6% at 50.5% 22.5%,#000 57%,transparent);opacity:0}
.lens::before,.lens::after{content:"";z-index:1}
.lens::before{background:linear-gradient(#050303de,transparent 17%,transparent 43%,#07040585 61%,#030203f5);opacity:calc(1 - var(--fade))}
.lens::after{background:radial-gradient(ellipse,#fffad6,#ff591999 38%,transparent 73%);opacity:var(--flare,0)}
.lens canvas{visibility:hidden}
.ready canvas{visibility:visible}
.hero,.scroll{position:absolute;left:0;right:0;z-index:2;opacity:calc(1 - var(--fade));text-align:center}
.hero{bottom:13%;transform:translateY(calc(var(--fade)*60px))}
.inside .hero,.inside .scroll{visibility:hidden}
.hero:has(:focus-visible){opacity:1;transform:none;background:var(--ink)}
.hero h1{font:600 min(10.8vw,16svh)/1 "Times New Roman",serif;letter-spacing:-.055em}
.hero h1{background:linear-gradient(#fffffd 6%,#ffecbc 38%,#cc8b54 54%,#fff5d4 73%,#f88a47);background-clip:text;color:transparent;filter:drop-shadow(0 5px 16px #160500)}
.hero p{margin:1.6svh 0 2.7svh;font-weight:600;font-size:clamp(17px,1.45vw,23px);letter-spacing:.14em}
.actions{justify-content:center;font-weight:800}
.actions a,.scroll{color:var(--paper);text-underline-offset:6px}
.cta{display:inline-block;background:var(--red);color:var(--ink);padding:12px 24px;border-radius:4px;font-weight:900}
.actions .cta,.cta:hover{color:var(--ink)}
.cta:hover{background:var(--paper);text-decoration:none}
.scroll{bottom:4%;font-weight:700;font-size:14px;letter-spacing:.12em;text-decoration:none}
.scroll:focus-visible{opacity:1}
@media(max-aspect-ratio:1/1){
  .conjurer{height:78%;width:138.67svh;min-width:830px;top:7%;transform:translateX(-50%);mask-image:linear-gradient(transparent,#000 13%,#000 70%,transparent)}
  .hero h1{font-size:min(18vw,11svh);line-height:.89}
  .hero h1 span{display:block}
}
@media(forced-colors:active){.hero h1{color:CanvasText}}
.paths,.guide{padding:clamp(58px,7vw,106px) max(6%,(100% - 1180px)/2)}
.paths{background:var(--red);color:var(--ink)}
.paths h2{font-size:clamp(34px,6.7vw,99px);letter-spacing:-.035em}
.paths p{max-width:34em;margin:24px 0 52px;font-size:clamp(18px,1.55vw,24px);font-weight:600}
.paths a{display:grid;grid-template-columns:25% 1fr 21%;align-items:center;padding:30px 0;border-top:2px solid}
.paths strong{font-size:clamp(21px,2.1vw,32px);font-weight:900}
.paths b{text-align:right}
.paths a:hover{text-decoration:none;background:var(--paper)}
.guide{display:grid;grid-template-columns:36% 54%;justify-content:space-between}
@media(prefers-reduced-motion:no-preference) and (min-height:600px){
  .conjurer::after{animation:wake 1.3s ease-out both}
  @keyframes wake{0%,30%{opacity:1}100%{opacity:0}}
  .flight.ready{height:465svh}
  .flight.ready ~ .paths{position:relative;margin-top:-100svh;clip-path:circle(calc(var(--reveal,0)*160vmax) at 50% 50svh)}
  .flight.ready ~ .paths:focus-within{clip-path:none}
  .paths a{transition:padding .3s,background .3s}
  .paths a:hover{padding-inline:2%}
}
.guide+.guide{border-top:2px solid}
.guide .cta,.steps>p{margin-top:28px}
.steps section+section{margin-top:26px}
details{border-top:1px solid}
details:last-of-type{border-bottom:1px solid}
summary{cursor:pointer;padding:12px 0;font:bold 21px/1.6 Arial,sans-serif;color:var(--link)}
details p{padding-bottom:22px}
dl{display:grid;grid-template-columns:auto 1fr;gap:10px 20px}
dt{font-weight:800}
code{background:#3b2b28;padding:2px 4px;font-size:.93em;user-select:all}
blockquote{padding:18px 22px;background:var(--paper);color:var(--ink);margin-bottom:18px;user-select:all}
article{margin:60px auto;max-width:780px}
article h1{font-size:clamp(32px,5vw,48px)}
article h2{font-size:24px;margin:32px 0 10px;padding-top:24px;border-top:1px solid}
article p+p,li+li{margin-top:12px}
ul{padding-left:1.25rem}
@media(min-width:801px) and (min-height:600px){
  .guide>div:first-child{position:sticky;top:45px;align-self:start}
}
@media(max-width:800px){
  .guide,.paths a{grid-template-columns:1fr;gap:24px}
  .hero p{font-size:clamp(14px,4vw,18px);letter-spacing:0}
  .paths h2{font-size:9.6vw}
  header,footer,nav,.actions{gap:16px}
  header,footer{justify-content:center}
  .paths a{gap:8px}
  .paths b{text-align:left}
  #install h2 br{display:none}
  h2{margin-bottom:18px}
  .actions{margin-top:20px}
  .cta{padding:12px 18px}
  body{font-size:16px}
  dl{display:block}
  dd{margin-bottom:12px}
  dd code{font-size:clamp(12px,3.85vw,16px)}
}
`;
