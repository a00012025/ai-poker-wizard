export const styles = `
@font-face{font-family:Cinzel;src:url(/cinzel.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:APW Ming;src:url(/ming.woff2?v=growth) format("woff2");font-weight:700;font-display:swap}
.home{--display:Cinzel,"APW Ming","Songti TC","Noto Serif CJK TC",serif;--gold:#ffdda0;--line:#604024;--link:#ff975d}
:root{--ink:#0b090b;--paper:#fff4e1;--red:#ff4926;--link:#ff8766}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--ink);color:var(--paper);font:17px/1.8 "PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;overflow-wrap:anywhere}
header,main,footer{width:min(1180px,90%);margin:auto}
header,footer,nav,.actions,.brand{display:flex;align-items:center;flex-wrap:wrap;gap:1.7rem}
header,footer{justify-content:space-between;padding:21px 0;font-size:15px;font-weight:700}
header{border-bottom:2px solid}
footer{border-top:1px solid var(--line,currentColor);padding:34px 0}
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
.home .brand,.home footer b{font:700 19px var(--display);letter-spacing:.01em;color:var(--gold)}
.home footer b{font-size:16px}
.home footer{color:#dfc8ab;font-weight:500}
.home footer a:hover,.home header a:hover{color:var(--link)}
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
.hero h1{font:700 min(6.4vw,10svh)/1.25 var(--display);letter-spacing:-.03em}
.hero h1{background:linear-gradient(#fffffd 6%,#ffecbc 38%,#cc8b54 54%,#fff5d4 73%,#f88a47);background-clip:text;color:transparent;filter:drop-shadow(0 5px 16px #160500)}
.hero p{margin:1.6svh 0 2.7svh;font-weight:600;font-size:clamp(17px,1.45vw,23px);letter-spacing:.14em}
.actions{justify-content:center;font-weight:800}
.actions a,.scroll{color:var(--paper);text-underline-offset:6px}
.cta{display:inline-block;background:linear-gradient(#ffae65,#ff712f);border:1px solid #ffb277;color:var(--ink);padding:12px 24px;border-radius:4px;font-weight:900}
.actions .cta,.cta:hover{color:var(--ink)}
.cta:hover{background:var(--paper);text-decoration:none}
.scroll{bottom:4%;font-weight:700;font-size:14px;letter-spacing:.12em;text-decoration:none}
.scroll:focus-visible{opacity:1}
@media(max-aspect-ratio:1/1){
  .conjurer{height:78%;width:138.67svh;min-width:830px;top:7%;transform:translateX(-50%);mask-image:linear-gradient(transparent,#000 13%,#000 70%,transparent)}
  .hero h1{font-size:min(10vw,8svh)}
  .hero h1 span{display:block}
}
@media(forced-colors:active){.hero h1{color:CanvasText}}
.rift{display:none}
.ready .rift{display:block;position:absolute;top:50%;width:100%;height:0;z-index:2;opacity:var(--spark,0);transform:scaleX(var(--spark,0));pointer-events:none}
.rift::before,.rift::after{content:"";position:absolute;left:0;width:100%;height:3px;background:linear-gradient(90deg,#f20,#ffab46,#fffae2,#ffb544,#f30);box-shadow:0 0 5px #ffb230,0 0 17px 5px #ff4800,0 0 65px 18px #e6320066}
.rift::before{bottom:calc(50svh * var(--opening,0))}
.rift::after{top:calc(50svh * var(--opening,0))}
.paths,.guide{padding:clamp(60px,7vw,106px) max(6%,(100% - 1180px)/2)}
.paths{background:#050403;color:var(--paper)}
.feature{display:grid;grid-template-columns:52% 48%;align-items:center;margin-bottom:52px}
.feature img{width:100%;height:auto;mix-blend-mode:screen;mask-image:radial-gradient(ellipse,#000 52%,transparent 73%)}
.home :is(h2,h3,.paths strong,summary){font-family:var(--display);font-weight:700;text-wrap:balance}
.home h2{font-size:clamp(38px,4.3vw,61px);line-height:1.29;color:var(--gold)}
.paths h2{font-size:clamp(38px,5.4vw,77px)}
.home :is(.paths p,.paths span,.guide p,.guide dd){color:#e2d4c5;text-wrap:pretty}
.paths p{max-width:29em;font-size:clamp(17px,1.4vw,21px)}
.home small{display:block;color:var(--link);font:700 15px/1.6 var(--display);letter-spacing:.17em;margin-bottom:16px}
.arcana{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.arcana a{position:relative;display:flex;flex-direction:column;text-align:center;align-items:center;padding:26px 8%;border:1px solid #875428;border-radius:18px;outline:1px solid #86532680;outline-offset:-8px;background:radial-gradient(ellipse at bottom,#301507,transparent 70%),#030202}
.arcana a::before{content:"";width:76%;aspect-ratio:1;background:url(/abilities.webp) var(--x,0%) var(--y,0%)/300% 211%;mask-image:radial-gradient(ellipse,#000 58%,transparent 74%)}
.arcana a:nth-child(3n+2){--x:50%;--delay:5%}
.arcana a:nth-child(3n){--x:100%;--delay:10%}
.arcana a:nth-child(n+4){--y:95%}
.arcana small{order:-1;margin:0}
.arcana strong{font-size:clamp(24px,2.2vw,32px);color:var(--gold)}
.arcana span{margin:8px 0 20px}
.arcana b{margin-top:auto;color:var(--link)}
.arcana a:is(:hover,:focus-visible){border-color:var(--gold);outline-color:#ff9451;box-shadow:0 0 42px #ee641735;text-decoration:none}
@keyframes turn{from{opacity:.1;transform:perspective(900px) rotateY(-65deg) translateY(36px)}}
@supports(animation-timeline:view()){
  @media(prefers-reduced-motion:no-preference){
    .arcana a:not(:focus){animation:turn linear both;animation-timeline:view();animation-range:entry 0% entry calc(45% + var(--delay,0%))}
    .arcana a::before{transition:filter .4s,transform .4s}
    .arcana a:hover::before{filter:brightness(1.25);transform:scale(1.07)}
  }
}
.story img{display:block;width:100%;height:auto;margin:20px auto;border:1px solid var(--line);border-radius:12px;box-shadow:0 0 44px #e75a111a}
.story figure{margin:36px auto;text-align:center;max-width:420px}
.story figcaption{font-size:14px;color:#d4b79d}
.story p+*,.story .cta+p{margin-top:20px}
.story p+a{display:inline-block}
.story b{color:var(--gold)}
.cycle{display:flex;align-items:center;justify-content:space-between;margin:28px 0 0;padding:0;list-style:none;color:var(--gold);font-weight:700;font-size:clamp(14px,1.25vw,18px)}
.cycle li{display:flex;align-items:center;gap:.55em}
.cycle li+li::before{content:"→";color:var(--link)}
.story h2{font-size:clamp(30px,3.35vw,49px)}
#start h3 a{text-decoration:none;color:var(--gold)}
#start h3 a:hover{text-decoration:underline}
@media(max-width:1000px){
  .home header{justify-content:center;gap:8px}
  .arcana{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:665px){
  .arcana{grid-template-columns:1fr}
  .arcana a::before{max-width:200px}
  .home header nav a:is([href="/study"],[href="#coach"],[href="#training"]){display:none}
  .hero p{max-width:18em;margin-inline:auto;text-wrap:balance}
}
.guide{display:grid;grid-template-columns:39% 54%;justify-content:space-between;position:relative;background:radial-gradient(ellipse at 12% 0%,#2a1309,transparent 51%),#090605}
.guide::before{content:"";position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,#905225,#fdbc73,#905225,transparent)}
.guide::after{content:"✦";top:0;display:grid;place-items:center;background:#100906;position:absolute;left:50%;transform:translate(-50%,-50%) rotate(45deg);border:1px solid #ab7441;box-shadow:0 0 32px #d3511644;color:var(--gold);width:29px;height:29px;font:24px/1 Georgia,serif}
.guide h2::before{content:"";display:block;background:linear-gradient(90deg,#fb812d,transparent);width:120px;height:2px;margin-bottom:26px}
.guide>div:last-child{counter-reset:step}
.guide h3{color:var(--gold);font-size:clamp(22px,2vw,27px);line-height:1.55;counter-increment:step}
.guide h3::before{content:counter(step,decimal-leading-zero);font:700 .76em var(--display);color:var(--link);margin-right:16px;letter-spacing:.05em}
@media(prefers-reduced-motion:no-preference) and (min-height:600px){
  .conjurer::after{animation:wake 1.3s ease-out both}
  @keyframes wake{0%,30%{opacity:1}100%{opacity:0}}
  .flight.ready{height:410svh}
  .flight.ready ~ .paths{position:relative;margin-top:-100svh}
  .flight.ready:not(.finished) ~ .paths:not(:focus-within){
    --gap:calc(var(--opening,1) * 50svh);
    --center:calc(50svh - var(--remaining,0px));
    clip-path:inset(calc(var(--center) - var(--gap)) 0 calc(100% - var(--center) - var(--gap)) 0)
  }
}
.guide .cta,.steps>p{margin-top:28px}
.steps section+section{border-top:1px solid var(--line);padding-top:26px;margin-top:26px}
details{border-top:1px solid var(--line)}
details:last-of-type{border-bottom:1px solid var(--line)}
summary{cursor:pointer;padding:12px 0;font:bold 21px/1.6 Arial,sans-serif;color:var(--link)}
details p{padding-bottom:22px}
dl{display:grid;grid-template-columns:auto 1fr;gap:10px 20px}
dt{font-weight:800}
code{background:#352117;color:#ffe1b9;padding:2px 4px;font-size:.93em;user-select:all}
blockquote{padding:18px 22px;background:#21120b;border-left:2px solid var(--link);color:var(--paper);margin-bottom:18px;user-select:all}
article{margin:60px auto;max-width:780px}
article h1{font-size:clamp(32px,5vw,48px)}
article h2{font-size:24px;margin:32px 0 10px;padding-top:24px;border-top:1px solid}
article p+p,li+li{margin-top:12px}
ul{padding-left:1.25rem}
@media(min-width:801px) and (min-height:600px){
  .guide>div:first-child{position:sticky;top:45px;align-self:start}
}
@media(max-width:800px){
  .guide{grid-template-columns:1fr;gap:24px}
  .hero p{font-size:clamp(14px,4vw,18px);letter-spacing:0}
  .feature{grid-template-columns:1fr;gap:12px;margin-bottom:15px}
  .feature img{max-width:440px;margin:auto}
  .home h2{font-size:clamp(32px,8vw,46px)}
  .paths h2{font-size:clamp(32px,10vw,56px)}
  header,footer,nav,.actions{gap:16px}
  header,footer{justify-content:center}

  h2{margin-bottom:18px}
  .actions{margin-top:20px}
  .cta{padding:12px 18px}
  body{font-size:16px}
  dl{display:block}
  dd{margin-bottom:12px}
  dd code{font-size:clamp(12px,3.85vw,16px)}
}
`;
