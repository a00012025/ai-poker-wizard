export const crystalStyles = `
#coach{overflow-x:clip;background:radial-gradient(ellipse at 24% 29%,#401505,transparent 33%),#090605}
#coach h2{margin-bottom:18px}
#coach .cta{margin-top:20px}
#coach .cta+p{margin-top:12px}
.crystal{position:relative;width:min(100%,350px,47svh);aspect-ratio:1.56;margin-bottom:22px;pointer-events:none}
.crystal::before,.crystal::after,.sphere,.sphere::before,.sphere::after,.sphere i,.astrolabe,.astrolabe i,.astrolabe i::before,.astrolabe i::after{content:"";position:absolute;border-radius:50%}
.crystal::before{inset:-14% -5%;background:radial-gradient(ellipse,#fff3ad 12%,#ff6300aa 27%,#c4320022 49%,transparent 70%)}
.astrolabe{inset:4% 20.5%;transform:rotate(var(--orbit,20deg));border:1px solid #fda85c}
.astrolabe::before{content:"";position:absolute;inset:2%;border-radius:50%;background:repeating-conic-gradient(#ffc878 0deg 1deg,transparent 1deg 5deg);mask-image:radial-gradient(closest-side,transparent 93%,black 93%)}
.astrolabe i{inset:-6%;border:1px solid #f6aa5455}
.astrolabe i:nth-child(2){transform:rotate(52deg)}
.astrolabe i:nth-child(3){transform:rotate(120deg)}
.astrolabe i::before,.astrolabe i::after{width:6px;height:6px;background:#fff9c1;box-shadow:0 0 4px #fff,0 0 12px 3px #ff8a0d;left:50%;top:0;transform:translate(-50%,-50%)}
.astrolabe i::after{top:100%}
.sphere{inset:12% 25.64%;overflow:hidden;background:#190403;box-shadow:0 0 2px 1px #ffe4a6,0 0 24px #ff3700}
.sphere i{inset:-15%;background:url(/abilities.webp) 51% 7% / 780% auto;filter:saturate(1.5);transform:rotate(calc(-1 * var(--orbit,20deg)))}
.sphere::before{inset:0;z-index:1;background:radial-gradient(ellipse 26% 20% at 49% 70%,#fff5bc,#fb46057a 38%,transparent),radial-gradient(circle at 46% 44%,transparent 41%,#28000cb3 58%,#ff8711 71%,#ffe4bd 74%);box-shadow:inset -4px 4px 14px #fff2b344}
.sphere::after{inset:0;z-index:2;transform:rotate(-26deg);background:radial-gradient(ellipse 26% 8% at 50% 9%,#fff,#ffddc1a8 39%,transparent),radial-gradient(ellipse 48% 30% at 50% 18%,#fff4d655,transparent),radial-gradient(ellipse 18% 6% at 52% 94%,#fff8b9,transparent)}
.crystal::after{inset:32% 2%;border:1px solid #ffa551;border-top-color:transparent;transform:rotate(-16deg);box-shadow:0 4px 6px -4px #ff8a29,inset 0 -4px 6px -4px #ff8a29}
#coach blockquote{border:1px solid #895020;margin:22px 0 36px 8%;padding:24px;background:linear-gradient(115deg,#2b150d,#190c06);border-radius:18px 18px 0 18px}
#coach blockquote+p b{display:block;margin-bottom:8px;font:700 21px var(--display)}
#coach blockquote+p b::before{content:"✦";margin-right:10px;color:#ffaf62;text-shadow:0 0 18px #ff6700}
#coach .reading>img{margin:32px 0}
@media(prefers-reduced-motion:no-preference){
  #coach .reading :is(blockquote,p,img){opacity:var(--read,1)}
  #coach img{clip-path:inset(0 calc(100% - var(--read,1) * 100%) 0 0 round 12px)}
  #coach .reading img:focus-visible{opacity:1;clip-path:none}
}
@media(max-width:800px){
  #coach{background:radial-gradient(ellipse 78% 20% at 50% 10%,#401505,transparent),#090605;gap:56px}
  .crystal{margin:0 auto 24px;width:min(90%,315px)}
  #coach blockquote{padding:16px;margin-left:0}
}
@media(min-width:801px) and (max-height:760px){
  #coach>div:first-child{position:static}
}
`;
