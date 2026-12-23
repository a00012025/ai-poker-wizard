export const orbitStyles=`
.orbit{position:relative;background:#070404;border-top:1px solid var(--line)}
#diagnosis{position:absolute;top:0}
.orbit.pinned{height:300svh}
.pinned #diagnosis{top:50svh}
.orbit-stage{padding:44px 4%;display:grid;grid-template-columns:26% 48% 22%;align-items:center;justify-content:space-between;background:radial-gradient(ellipse at center,#64220766,transparent 64%)}
.orbit.pinned .orbit-stage{position:sticky;top:0;min-height:100svh}
.orbit .orbit-intro h2{font-size:clamp(27px,2.7vw,54px)}
.orbit .cta{font-size:clamp(14px,1.2vw,18px);padding:10px 15px}
.orbit figure{margin:0 auto;width:min(100%,44svh)}
.orbit figure img{margin-top:0;border-color:#a3632d}
.orbit h3{color:var(--gold)}
.orbit-wheel{position:relative;isolation:isolate}
.enchanted .orbit-wheel{width:min(100%,81svh);justify-self:center;aspect-ratio:1;display:grid;place-items:center;container-type:inline-size;background:radial-gradient(circle,#0e0705 40%,#e5701826 51%,transparent 69%)}
.orbit-wheel svg{position:absolute;inset:0;fill:none;stroke:#bb7639;stroke-width:.21;filter:drop-shadow(0 0 5px #ff6700aa);z-index:-1}
.orbit-runes{transform-origin:center;transform:rotate(calc(var(--phase)*72deg))}
.orbit-path{stroke:#ffdf8a;stroke-width:.61;stroke-dasharray:var(--arc) 5}
.orbit-wheel button{position:absolute;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(#351b0c,#080300);border:1px solid #da8e3e;color:var(--gold);box-shadow:0 0 0 3px #291304,0 0 0 4px #8a5426;cursor:pointer;width:16%;aspect-ratio:1;padding:0;font:700 clamp(14px,4cqw,24px) var(--display)}
.orbit-wheel button.lit{border-color:#ffc965;box-shadow:0 0 18px #e9701d99,inset 0 0 14px #e9701d77}
.orbit-wheel button[aria-pressed=true]{color:#251306;background:radial-gradient(#fffbda,#ffc665 60%,#db4412);box-shadow:0 0 0 4px #632e0a,0 0 0 5px #ffd889,0 0 30px #fe5900}
.orbit-wheel button:hover{outline:1px solid #fff6b1;outline-offset:5px}
.orbit-wheel button:focus-visible{outline-color:white;outline-offset:8px}
.enchanted [data-stage]{text-align:center;width:61%;aspect-ratio:1;align-content:center;border-radius:50%;background:radial-gradient(#341404,#0e0805 72%);border:1px solid #a4622b}
.enchanted [data-stage] h3{margin:0 0 .4em;font-size:clamp(17px,5cqw,30px)}
.enchanted [data-stage] p{width:82%;margin:auto;font-size:clamp(14px,3.5cqw,20px);color:#ecdaca;line-height:1.65;text-wrap:pretty}
@media(prefers-reduced-motion:no-preference){
  .orbit-runes{transition:transform .9s cubic-bezier(.18,.75,.26,1)}
  .orbit-path{transition:stroke-dasharray .5s}
  .enchanted [data-stage]{animation:orbit-reveal .38s ease-out}
  @keyframes orbit-reveal{from{opacity:.6;transform:scale(.95)}}
}
@media(max-width:1000px){
  .orbit-stage{align-content:center;grid-template-columns:65% 32%;gap:16px 0;padding:28px 3%}
  .orbit-intro{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}
  .orbit-intro small{display:none}
  .orbit-intro h2{margin:0}
  .enchanted .orbit-wheel{max-width:62svh}
}
@media(max-width:700px){
  .orbit-stage{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:18px 3%}
  .orbit-intro{flex-direction:column;text-align:center;gap:12px}
  .orbit .orbit-intro h2{font-size:clamp(21px,5.9vw,30px)}
  .orbit-intro br{display:none}
  .orbit figure{width:min(80%,310px)}
  .enchanted figure{display:flex;align-items:center;justify-content:center;gap:14px;width:100%}
  .enchanted figure img{flex-shrink:0;width:clamp(52px,9svh,90px);margin:0;border-radius:5px}
  .enchanted figure figcaption{max-width:12em;text-align:left}
}
@media(max-width:375px){
  .enchanted [data-stage] p{font-size:13px;line-height:1.45}
}
`;
