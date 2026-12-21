export const styles = `
:root{--ink:#191528;--paper:#fff9e9;--purple:#956aff;--blue:#5428c6}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.8 "PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;overflow-wrap:anywhere}
header,main,footer{width:min(1180px,90%);margin:auto}
header,footer,nav,.actions,.brand{display:flex;align-items:center;flex-wrap:wrap;gap:1.7rem}
header,footer{justify-content:space-between;padding:21px 0;font-size:15px;font-weight:700}
header{border-bottom:2px solid}
footer{border-top:2px solid;padding:34px 0}
a{color:var(--blue);text-underline-offset:.25em}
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
.hero{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;padding:clamp(36px,5vw,80px) 0}
.tag{font-size:15px;letter-spacing:.06em}
.tag span{color:var(--blue);font:23px Georgia,serif;margin-right:10px}
.hero h1{font-size:min(7.8vw,101px);margin:17px 0 25px}
.hero p{max-width:28em;font-size:clamp(17px,1.46vw,20px)}
.actions{margin-top:34px;font-weight:800}
.cta{display:inline-block;background:var(--ink);color:var(--paper);border-radius:40px;padding:13px 26px;font-weight:800}
.cta:hover{background:var(--blue);text-decoration:none}
.cta:focus-visible{outline-color:var(--ink)}
.wizard{width:100%;overflow:visible}
@media(prefers-reduced-motion:no-preference){
  .wizard .hat,.wizard .heart,.wizard .spade{transition:transform .4s cubic-bezier(.2,.9,.35,1.4)}
  .hat{transform-origin:280px 180px}
  .glint{transform-box:fill-box;transform-origin:center;animation:shine 1s ease-out}
  @keyframes shine{50%{transform:scale(1.35) rotate(25deg)}}
  .wizard:hover .heart{transform:translate(16px,-9px) rotate(7deg)}
  .wizard:hover .spade{transform:translate(-14px,-9px) rotate(-6deg)}
  .wizard:hover .hat{transform:rotate(6deg) translateY(-10px)}
}
.paths,.guide{padding:clamp(50px,6vw,92px) 0}
.paths{background:#c0a7ff;box-shadow:0 0 0 100vmax #c0a7ff;clip-path:inset(0 -100vmax)}
.paths a{display:grid;grid-template-columns:25% 1fr 21%;align-items:center;padding:26px 0;border-top:2px solid}
.paths strong{font-size:clamp(21px,2vw,28px);font-weight:900}
.paths b{text-align:right}
.paths a:hover{color:#372075;text-decoration:none}
.paths a:hover b{text-decoration:underline}
.guide{display:grid;grid-template-columns:36% 54%;justify-content:space-between}
.guide+.guide{border-top:2px solid}
.guide .cta,.steps>p{margin-top:28px}
.steps section+section{margin-top:26px}
details{border-top:1px solid}
details:last-of-type{border-bottom:1px solid}
summary{cursor:pointer;padding:12px 0;font:bold 21px/1.6 Arial,sans-serif;color:var(--blue)}
details p{padding-bottom:22px}
dl{display:grid;grid-template-columns:auto 1fr;gap:10px 20px}
dt{font-weight:800}
code{background:#eae0ff;padding:2px 4px;font-size:.93em;user-select:all}
blockquote{padding:18px 22px;background:#ffdf74;margin-bottom:18px;user-select:all}
article{margin:60px auto;max-width:780px}
article h1{font-size:clamp(32px,5vw,48px)}
article h2{font-size:24px;margin:32px 0 10px;padding-top:24px;border-top:1px solid}
article p+p,li+li{margin-top:12px}
ul{padding-left:1.25rem}
@media(min-width:801px) and (min-height:650px){
  .guide>div:first-child{position:sticky;top:45px;align-self:start}
}
@media(max-width:800px){
  .hero,.guide,.paths a{grid-template-columns:1fr;gap:24px}
  .hero h1{font-size:min(15.1vw,84px)}
  .wizard{max-width:440px;justify-self:center}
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
