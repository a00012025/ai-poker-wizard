export const arcanaStyles=`
.paths{overflow:clip}
.arcana.enchanted{position:relative;isolation:isolate}
.arcana.enchanted a::before{display:none}
.arcana.enchanted a i{
  display:block;width:76%;aspect-ratio:1;position:relative;pointer-events:none;
  background:url(/abilities.webp) var(--x,0%) var(--y,0%)/300% 211%;
  mask-image:radial-gradient(ellipse,#000 58%,transparent 74%)
}
.enchanted i svg{width:100%;display:block;filter:drop-shadow(0 0 5px #ff7610);opacity:0}
.summon{
  position:absolute;left:50%;width:min(760px,120vw);aspect-ratio:1;opacity:0;
  transform:translate(-50%,-50%) perspective(800px) rotateX(58deg);z-index:-1;pointer-events:none;
  background:radial-gradient(circle,#ffefac,#e34501a1 25%,transparent 69%)
}
.seal{color:#ffc269;filter:drop-shadow(0 0 4px #ff6a00);transform:rotate(calc(var(--phase)*120deg))}
@media(max-width:665px){.arcana.enchanted a i{max-width:200px}}
@media(prefers-reduced-motion:no-preference){
  .arcana.enchanted a{
    --lift:0px;--px:0;--py:0;--draw:0;--origin-x:0px;--fan:0deg;
    transform:perspective(1000px)
      translate3d(calc(var(--draw)*var(--origin-x)),calc(var(--draw)*-55px + var(--lift)),calc(var(--draw)*-390px))
      rotateZ(calc(var(--fan)*var(--draw))) rotateX(calc(var(--draw)*63deg - var(--py)*18deg))
      rotateY(calc(var(--draw)*-78deg + var(--px)*20deg));
    opacity:calc(1 - var(--draw)*var(--draw));
    background:radial-gradient(ellipse at bottom,#301507,transparent 72%),#030202;
    box-shadow:0 16px 28px #0009,inset 0 0 30px #c868181c;
  }
  .arcana.enchanted a.landed:not(:hover,:focus-visible){transform:none}
  .arcana.enchanted a:focus-visible{--draw:0!important}
  .arcana.enchanted a:is(:focus-visible,:hover){
    transform-style:preserve-3d;--lift:-7px;z-index:1;outline-color:#ffc965;box-shadow:0 14px 45px #ff5e132e,inset 0 0 48px #ffa23b33
  }
  .arcana.enchanted a::after{
    content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;mix-blend-mode:screen;
    background:radial-gradient(ellipse at calc(50% + 100% * var(--px)) calc(50% + 100% * var(--py)),#ffe0a829,transparent 56%);
    opacity:0;transition:opacity .28s
  }
  .arcana.enchanted a:is(:hover,:focus-visible)::after{opacity:1}
  .arcana.enchanted a i{transform:translateZ(32px)}
  .arcana.enchanted a strong{transform:translateZ(16px)}
  .arcana.enchanted a.casting svg{opacity:1}
  .casting .leaf{transform-origin:100px 124px;animation:folio 3.4s ease-in-out infinite}
  .casting .loupe{transform-origin:109px 54px;animation:lens-flare 3s ease-in-out infinite}
  .casting .impact{transform-origin:101px 98px;animation:clash 2.8s ease-out infinite}
  .casting .sand{animation:trickle 1s linear infinite}
  .casting .iris{animation:survey 4s ease-in-out infinite;transform-origin:100px 93px}
  .casting:hover .iris{animation:none;transform:translate(calc(var(--px)*24px),calc(var(--py)*14px))}
  .casting .bearing{transform-origin:112px 99px;animation:orient 5s ease-in-out infinite}
}
@media(prefers-reduced-motion:reduce){.summon{display:none}}
@keyframes folio{
  0%,72%,100%{opacity:0;transform:rotateY(0)}
  12%{opacity:.95}
  42%{transform:rotateY(85deg) rotate(-26deg)}
  66%,72%{transform:rotateY(170deg);opacity:0}
}
@keyframes lens-flare{
  0%,100%{opacity:.18;transform:scale(.68)}
  52%{opacity:1;transform:scale(1.07)}
}
@keyframes clash{
  0%,32%,100%{opacity:0;transform:scale(.3)}
  7%{opacity:1;transform:scale(1)}
  31%{opacity:0;transform:scale(1.12)}
}
@keyframes trickle{to{stroke-dashoffset:-42}}
@keyframes survey{
  0%,70%,100%{transform:translateX(0)}
  20%{transform:translateX(-7px)}
  45%{transform:translateX(8px)}
  76%{transform:scaleY(.09)}
}
@keyframes orient{
  0%,100%{transform:rotate(0)}
  35%{transform:rotate(-115deg)}
  63%{transform:rotate(30deg)}
  76%{transform:rotate(-10deg)}
}
`;
