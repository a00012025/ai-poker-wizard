export const tableStyle=`
.replay{container:replay/inline-size;padding:clamp(12px,2vw,22px);background:var(--paper);border:1px solid var(--line);border-radius:16px;margin:22px auto;max-width:740px}
.replay-head,.replay-head label,.playback{display:flex;align-items:center;gap:10px;min-width:0}
.replay-head{justify-content:space-between;margin-bottom:14px}
.replay-head label{font-size:14px;white-space:nowrap;font-weight:600}
.replay-head select{display:block;width:100%;max-width:100%;padding:9px 10px;color:var(--fg);font-weight:500;font-size:15px;text-overflow:ellipsis}
.scene-select{position:relative;display:flex;gap:8px;align-items:center;min-width:0;max-width:100%;min-height:44px;
  background:var(--well);border:1px solid var(--line);border-radius:8px;padding:8px 12px}
.replay-head .scene-select select{position:absolute;inset:0;height:100%;opacity:0;margin:0;cursor:pointer}
.scene-choice{display:block;min-width:0;color:var(--fg);white-space:normal;text-wrap:pretty;overflow-wrap:anywhere;
  font-size:15px;font-weight:500;line-height:1.55}
.scene-select:has(select:focus-visible){outline:2px solid var(--mint);outline-offset:3px}
.scene-select svg{flex:none;color:var(--mint)}
.scene-select:hover{border-color:var(--mint)}
.table-note{color:var(--dim);font-size:14px;white-space:nowrap}
.table-scene{
  --seat-w:clamp(66px,16cqi,96px);--seat-h:clamp(46px,11cqi,57px);--card-w:clamp(25px,10.8cqi,48px);
  --side:calc(var(--seat-w)/2 + 4px);--row:calc(var(--seat-h)/2 + 17px);
  --drop:clamp(25px,8cqi,39px);--gap:clamp(2px,1cqi,6px);
  width:100%;max-width:620px;margin:auto;position:relative;height:clamp(306px,42cqi + 177px,378px);isolation:isolate
}
.cloth{position:absolute;inset:12% 7%;border-radius:160px;
  background:radial-gradient(ellipse at 50% 30%,#1f5046,#102f2a 76%,#0a211d);
  box-shadow:0 0 0 6px #18120e,0 0 0 7px #8b6a42,0 8px 0 4px #0e0a07,0 14px 18px #00000088,inset 0 3px 16px #031512b3}
.cloth:before{content:"";position:absolute;inset:10px;border-radius:inherit;border:1px solid #e8be7a38}
.pot-size{position:absolute;top:50%;left:50%;translate:-50% -50%;
  border-radius:99px;white-space:nowrap;background:#0a1e1acc;border:1px solid #e8be7a55;
  font:650 clamp(13px,3cqi,16px)/1.55 var(--text);color:#fff6e6;font-variant-numeric:tabular-nums;padding:2px 13px}
.community,.pocket{position:absolute;top:44%;left:50%;translate:-50% -50%;display:flex;gap:var(--gap);perspective:480px}
.pot-size.spread{transform:translateY(var(--drop))}
.table-scene [hidden],.playback[hidden]{display:none}
.preview-action[aria-hidden=true]{visibility:hidden}
.community b,.pocket b{display:grid;place-items:center;border-radius:5px;background:var(--card);font:700 clamp(12px,4cqi,19px)/1 Georgia,serif;
  white-space:nowrap;width:var(--card-w);aspect-ratio:.76;box-shadow:0 2px 0 #c9baa4,0 4px 7px #08040280}
.pocket b{width:clamp(35px,10cqi,50px);font-size:clamp(16px,4.3cqi,23px)}
.pocket b:first-child{transform:rotate(-6deg)}
.pocket b:last-child{transform:rotate(5deg)}
.pocket{gap:5px}
.snapshot{scroll-margin-block:10px}
.snapshot:has(.hero-holding){padding-bottom:clamp(46px,10cqi,54px)}
.hero-holding{position:absolute;top:100%;left:50%;translate:-50%;pointer-events:none}
.hero-holding .fx-cards{gap:3px;padding:0}
.hero-holding .fx-cards>span{width:clamp(31px,8cqi,39px);height:clamp(43px,10cqi,51px);border-radius:4px}
.hero-holding .fx-cards>span:first-child{transform:rotate(-6deg)}
.hero-holding .fx-cards>span:last-child{transform:rotate(6deg)}
.hero-holding .fx-cards b{font-size:clamp(18px,4cqi,21px)}
.hero-holding .fx-cards i{font-size:15px}
.hero-holding:not([hidden])~.seat-hands .p5{visibility:hidden}
.place,.card-pair,.turn-light{position:absolute;translate:-50% -50%;width:var(--seat-w);height:var(--seat-h)}
.p0,.p1,.p2{top:var(--row)}
.p4,.p5,.p6{top:calc(100% - var(--row))}
.p0,.p6{left:21%}.p1,.p5{left:50%}.p2,.p4{left:79%}
.p3,.p7{top:50%}.p3{left:calc(100% - var(--side))}.p7{left:var(--side)}
.seat-hands,.chip-layer,.turn-light{pointer-events:none}
.card-pair{width:35px;height:24px}
.card-pair:is(.p0,.p1,.p2,.p3,.p7){margin-top:calc(var(--seat-h)/-2 - 1px)}
.card-pair:is(.p4,.p5,.p6){margin-top:calc(var(--seat-h)/2 - 1px)}
.card-pair:before,.card-pair:after,.community .card-back{border:1px solid #dfb67b;
  background:repeating-linear-gradient(45deg,#6b2c26 0 2px,#52201b 2px 4px);
  box-shadow:inset 0 0 0 1px #391411,0 1px 3px #09030280}
.card-pair:before,.card-pair:after{position:absolute;content:"";width:18px;height:100%;border-radius:3px;transform:rotate(-13deg)}
.card-pair:after{right:0;transform:rotate(13deg)}
.card-pair.folded{visibility:hidden}
.place{display:grid;place-items:center;align-content:center;min-width:min-content;padding-inline:3px;border-radius:11px;color:var(--fg);
  background:linear-gradient(#2d231c,#19130f);border:1px solid #6e553b;box-shadow:0 3px 7px #06030166}
.place b{font:700 clamp(13px,3.4cqi,16px)/1.35 var(--text)}
.place span{font:600 clamp(12px,3cqi,14px)/1.45 var(--text);letter-spacing:-.02em;
  color:color-mix(in srgb,var(--move) 37%,white);font-variant-numeric:tabular-nums;white-space:nowrap}
.place.out{background:#15110e;box-shadow:none;color:var(--dim);border-color:#3a2e24}
.place.out span{color:var(--dim)}
.place.acting{background:#3a2816;border-color:transparent}
.place.acting b{color:var(--gold)}
.place.p5:after{content:"HERO";pointer-events:none;position:absolute;top:100%;left:50%;translate:-50%;
  width:max-content;white-space:nowrap;padding:0 6px;border-radius:0 0 6px 6px;font:750 10px/15px var(--text);letter-spacing:.06em;
  color:#1a1108;background:var(--mint);box-shadow:0 1px 3px #060301b8}
.table-scene:not(.in-motion) .acting,.turn-light{box-shadow:0 0 0 2px #140e09,0 0 0 4px var(--mint),0 0 24px #e8be7a4d}
.turn-light{display:none;left:0;top:0;border-radius:11px;box-shadow:0 0 0 2px #140e09,0 0 0 4px var(--mint),0 0 18px #e8be7a99}
.turn-spark{display:none;position:absolute;pointer-events:none;left:0;top:0;translate:-50% -50%;
  width:10px;height:10px;background:#ffebc2;border-radius:50%;box-shadow:0 0 10px #e8be7a;opacity:0}
.in-motion :is(.turn-light,.turn-spark){display:block;will-change:transform,opacity}
.chip-layer{--coin:clamp(20px,4.6cqi,26px);--step:clamp(2.65px,.61cqi,3.6px);--face:calc(var(--coin)*.53)}
.chip-layer i{position:absolute;width:var(--coin);translate:-50% -50%;visibility:hidden}
.chip-layer .posted{visibility:visible}
.tower,.flying-chip{display:block;height:calc(var(--face) + var(--steps)*var(--step))}
.tower{border-radius:50%;box-shadow:0 4px 5px -1px #080402b3}
.token{position:absolute;bottom:calc(var(--z)*var(--step));left:0;width:100%;height:var(--face);
  border-radius:50%;background-color:var(--edge);box-shadow:0 1px 0 #0a050380;
  background-image:linear-gradient(95deg,#1209045e,transparent 38%,#fff3 53%,transparent 62%,#160b0663),
  linear-gradient(90deg,transparent 8%,#fff8ec 9% 17%,transparent 18% 40%,#fff5e1e0 41% 54%,transparent 55% 82%,#fff8ec 83% 91%,transparent 92%)}
.token:before{content:"";position:absolute;inset:calc(-1 * var(--step)) 0 var(--step);border-radius:50%;color:var(--edge);
  background:repeating-conic-gradient(from -12deg,#fff5e1 0 21deg,currentColor 22deg 60deg);
  box-shadow:0 0 0 .55px #12090470,inset 0 1px 0 #fff8}
.token:after{content:"";position:absolute;inset:calc(2px - var(--step)) 16% calc(2px + var(--step));border-radius:50%;background:var(--edge);box-shadow:0 0 0 .65px #fff9}
:is(.tower>.token:last-child,.cap>.token):before{color:var(--move)}
:is(.tower>.token:last-child,.cap>.token):after{background:var(--move)}
.t0{--edge:#e8be7a}.t1,.t2{--edge:#b56b38}.t3,.t4{--edge:#a83b3e}
.t5,.t6{--edge:#c99846}.t7,.t8{--edge:#3d7a6e}
.flying-chip{left:0;top:0;will-change:transform,opacity}
.table-scene :is(.places,.pot-size,.pocket,.community,.turn-light,.turn-spark){z-index:1}
.table-scene .place{z-index:2}
.w0,.w1,.w2{top:calc(var(--row) + var(--seat-h)/2 + 29px)}
.w4,.w5,.w6{top:calc(100% - var(--row) - var(--seat-h)/2 - 23px)}
.w0,.w6{left:26%}.w1,.w5{left:50%}.w2,.w4{left:74%}
.w3,.w7{top:50%}.w3{left:calc(100% - var(--seat-w) - 31px)}.w7{left:calc(var(--seat-w) + 31px)}
.pot-nav{display:flex;align-items:center;gap:4px;margin-top:7px;border-bottom:1px solid var(--line);padding-bottom:5px}
.pot-nav button,.pot-history button{background:none;font-size:14px;min-height:44px;color:var(--dim);border:0;font-weight:600}
.pot-nav button{display:flex;align-items:center;justify-content:center;gap:3px;padding:4px 9px;white-space:nowrap}
.pot-nav button:hover,.pot-nav button[aria-current=true],.pot-nav button[data-pot-toggle]{color:var(--mint)}
.pot-nav button[data-pot-toggle]{margin-left:auto}
.pot-nav button[aria-expanded=true] svg{transform:rotate(180deg)}
.street-track{display:flex;gap:5px;align-items:center}
.street-track button{position:relative;min-width:42px}
.street-track button:after{content:"";position:absolute;bottom:0;width:70%;height:2px;border-radius:3px;background:currentColor;transform:scaleX(0)}
.street-track button[aria-current=true]:after{transform:scaleX(1)}
.street-track button:first-child:before{content:"";height:11px;width:9px;background:currentColor;
 clip-path:polygon(0 0,100% 50%,0 100%);margin-right:6px}
.pot-history{font-size:14px;font-variant-numeric:tabular-nums;background:var(--well);border-radius:0 0 12px 12px;padding:12px 18px}
.pot-history[hidden]{display:none}
.replay .pot-history p{font-size:14px;line-height:1.65;color:var(--dim);margin:6px 0 12px}
.pot-history strong{display:block;padding:13px 4px 6px;font-size:14px;color:var(--fg);line-height:1.7}
.payment-head,.pot-history button{width:100%;padding:4px 7px;display:grid;grid-template-columns:minmax(0,1fr) minmax(64px,22%) minmax(60px,20%);align-items:center;text-align:right;gap:3px;color:var(--dim)}
.pot-history :is(span,b){font-variant-numeric:tabular-nums}
.pot-history span:first-child{text-align:left}
.pot-history button{padding-block:8px;row-gap:5px;font-weight:500;line-height:1.35;min-width:0}
.pot-history button:is(:hover,:focus-visible,[aria-current=true]){background:var(--paper);color:var(--fg)}
.pot-history button[data-paid=true] b{color:var(--fg)}
.pot-meter{display:flex;grid-column:1/-1;border-radius:3px;overflow:hidden;background:var(--line);height:5px}
.pot-meter i:first-child{background:var(--dim)}
.pot-meter i+i{background:var(--ink);transform-origin:left center}
[data-paid=false] .pot-meter{opacity:.42}
@media(prefers-reduced-motion:no-preference){
 .pot-nav button:after,.pot-nav button svg{transition:transform .2s ease-out}
 .pot-meter{transition:opacity .2s}
 .pot-nav button,.pot-history button{transition:background-color .14s,color .14s,transform .14s}
 .pot-guide button:active{transform:scale(.97)}
}
@container replay (max-width:380px){
 .pot-nav button{padding-inline:3px}
 .street-track{gap:0}
 .pot-history{padding:9px 6px}
 .payment-head,.pot-history button{padding-inline:3px;font-size:13px}
}
.table-caption{display:grid;font-size:15px;color:var(--fg);margin:12px 0 0;line-height:1.8;text-wrap:pretty;font-weight:500}
.table-caption>*{grid-area:1/1}
.table-caption [aria-hidden=true]{visibility:hidden}
.playback{margin-top:14px}
.scrub{position:relative;flex:1;height:44px}
.scrub input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;touch-action:pan-y}
.scrub span{position:absolute;container-type:inline-size;pointer-events:none;left:7px;right:7px;top:calc(50% - 2.5px);
  height:5px;border-radius:6px;background:#49392b;color:var(--mint)}
.scrub input:focus-visible+span{outline:2px solid var(--fg);outline-offset:6px}
.scrub i{position:absolute;inset:0;border-radius:inherit;transform-origin:left center}
.scrub i:first-child{background:currentColor}
.scrub i:last-child{width:0;transform:translateX(100cqi)}
.scrub i:last-child:after{content:"";position:absolute;left:0;top:50%;translate:-50% -50%;background:currentColor;
  width:13px;height:13px;border-radius:50%;box-shadow:0 0 0 2px #1a1410}
.playback button{display:flex;align-items:center;justify-content:center;gap:4px;min-width:44px;min-height:44px;color:var(--mint);border-color:var(--line);font-weight:600}
.playback button[data-speed]{width:60px;font:600 14px var(--code)}
.playback button:first-child{display:flex;align-items:center;justify-content:center;gap:6px;
  font-size:14px;width:94px;background:var(--pale);border-color:#7d5e37}
.playback button:first-child:before{content:"";width:10px;height:12px;background:currentColor;
  clip-path:polygon(0 0,50% 25%,50% 75%,50% 75%,50% 25%,100% 50%,100% 50%,0 100%)}
.playback button[data-playing=true]{color:#fff1d6;background:#593d1f}
.playback button[data-playing=true]:before{clip-path:polygon(0 0,34% 0,34% 100%,66% 100%,66% 0,100% 0,100% 100%,0 100%)}
@media(prefers-reduced-motion:no-preference){
  .playback button{transition:transform .12s ease-out,background-color .13s ease-out,color .13s ease-out}
  .playback button:active:not(:disabled){transform:scale(.94)}
  .playback button:before{transition:clip-path .13s ease-in-out}
  .scrub i:last-child:after{transition:transform .12s ease-out}
  .scrub input:active+span i:last-child:after{transform:scale(1.2)}
}
.playback button[data-step="-1"] svg{transform:rotate(180deg)}
.playback button:hover:not(:disabled){border-color:var(--mint)}
.playback button:disabled{color:#8c7d6b}
@container replay (max-width:480px){
  .replay-head:has(select){display:block}
  .replay-head label{display:block;white-space:normal}
  .replay-head select{margin-top:5px;font-size:16px}
  .scene-select{justify-content:space-between;margin-top:5px}
  .replay-head:has(select) .table-note{display:none}
  .table-scene{--seat-w:clamp(64px,22cqi,82px)}
  .place span{font-size:12px;letter-spacing:-.04em}
  .w3,.w7{top:calc(50% + var(--seat-h)/2 + 35px)}
  .w7{left:calc(26% - 25px)}.w3{left:calc(74% + 25px)}
  .playback{gap:7px;font-size:14px}
  .table-caption{font-size:14px}
}
@container replay (max-width:410px){
  .playback{display:grid;grid-template-columns:94px 1fr 1fr}
  .scrub{grid-column:2/-1}
  .playback button[data-speed]{width:100%}
  .playback button[data-speed]:before{content:"倍速";font-family:var(--text)}
  .playback button[data-step="-1"]:after{content:"上一步"}
  .playback button[data-step="1"]:before{content:"下一步"}
}
@container replay (max-width:300px){
  .table-scene{--seat-w:63px}
  .place span{font-size:11px}
  .p0,.p6{left:17%}.p2,.p4{left:83%}
}
.place .seat{position:absolute;inset:0;background:none;border:0;border-radius:10px;touch-action:manipulation}
.place .seat:hover{outline:2px solid var(--mint);outline-offset:1px}
.place:has(.seat):not(.acting){border-color:#9e7642}
`;
