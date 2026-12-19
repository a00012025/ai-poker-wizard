export const css=`
:root{color-scheme:dark;--bg:#0b111b;--paper:#111c2a;--mint:#65e6bc;--coral:#ffb577;--fg:#f0f5fb;--dim:#a6b6ca;--line:#283648;--code:ui-monospace,"SFMono-Regular",Consolas,monospace}
*{box-sizing:border-box}
body{color:var(--fg);margin:0;font:16px/1.7 system-ui,"Noto Sans CJK TC","PingFang TC",sans-serif;overflow-wrap:anywhere}
a{text-decoration:none;color:inherit}
button,input,select{font:inherit;color:inherit;accent-color:var(--mint)}
button,a,select{cursor:pointer;transition:color .18s,background .18s,transform .2s,border-color .2s}
button{background:transparent;border:0}
button:disabled{cursor:default}
a:hover,.reader a:not(.primary),.eyebrow,.index,.mark,.lead h1 span{color:var(--mint)}
:focus-visible{outline:2px solid var(--coral);outline-offset:3px}
#view:focus,#explanation:focus{outline:0}
.wrap{width:min(1160px,92%);margin:auto}
.top,.feature,.lesson,.chapter,.crumb{border-bottom:1px solid var(--line)}
.top .wrap,nav,.identity,.flow,.switch,.line,.commit,footer,.tracks button{display:flex;align-items:center;gap:20px}
.top .wrap,.line,.flow,.tracks button,footer{justify-content:space-between}
.top .wrap{height:74px}
.identity{font-size:21px;gap:10px;letter-spacing:.04em}
.mark{font:34px Georgia;transform:rotate(-12deg)}
nav{gap:34px;font-weight:600}
nav a,.brand,footer,.progress,.crumb,.switch,.lesson .labels,.reader small{color:var(--dim);font-size:14px}
nav a[aria-current]{color:var(--mint);position:relative}
nav a[aria-current]:after{content:"";position:absolute;background:currentColor;height:2px;inset:auto 0 -25px}
.brand{font:13px var(--code)}
footer.wrap{padding:26px 0;margin-top:74px;border-top:1px solid var(--line)}
h1,h2,h3,p{margin:0}
h1,h2,h3{line-height:1.4;text-wrap:balance}
.feature{display:grid;grid-template-columns:44% 56%;position:relative;align-items:center;padding:clamp(40px,5vw,68px) 0}
.lead{grid-area:1/1;z-index:1}
.eyebrow,.index,.spot,.switch,.progress,.crumb span{font:600 13px/1.55 var(--code);letter-spacing:.08em}
.signal{display:inline-block;width:8px;height:8px;background:var(--mint);border-radius:50%;box-shadow:0 0 15px var(--mint)}
.lead h1{font-size:clamp(34px,4.55vw,58px);line-height:1.23;margin:17px 0 20px;letter-spacing:-.035em}
.lead p,.chapter p,.quiet,.atlas>p{color:var(--dim)}
.lead p{font-size:17px;max-width:25em;min-height:3.5em}
.flow{margin-top:30px;max-width:395px}
.primary,.secondary{display:inline-block;font-weight:700;padding:12px 22px;border-radius:8px}
.primary{background:var(--mint);color:#08281f}
.primary:hover:not(:disabled){background:#9affdb;color:#05251b;transform:translateY(-2px)}
.secondary{border:1px solid #4e6a77;color:var(--mint)}
.secondary:disabled,.primary:disabled{opacity:.45}
.switch{gap:10px}
.switch button{font-size:20px;border:1px solid var(--line);border-radius:50%;width:38px;height:38px}
.switch button:hover{background:var(--paper);color:white}
.art{position:relative;grid-area:1/2;height:100%;min-height:330px;display:grid;place-items:center;background:radial-gradient(ellipse,#12514877,transparent 68%);container-type:inline-size}
.contours{position:absolute;width:100%;height:105%;color:#6ffad7;mask-image:linear-gradient(90deg,transparent,#000 22%,#000 82%,transparent)}
.fan{position:relative;display:grid;place-items:center;transform:translateY(-9%);height:36cqw;width:100%}
.poker{position:absolute;display:block;width:25cqw;aspect-ratio:5/7;padding:1.85cqw;color:var(--ink);background:linear-gradient(130deg,#fffffd,#d4e0de);border:1px solid white;border-radius:2cqw;box-shadow:0 3px #9cadaa,0 5px #738784,-7px 10px 32px #03121666;transform:translateX(calc(var(--j)*15cqw)) translateY(calc(var(--j)*var(--j)*2cqw)) rotate(calc(var(--j)*12deg));transition:transform .4s;animation:deal .55s ease-out}
.poker b,.poker small,.poker i{display:block;text-align:center;width:6cqw;font:bold 7cqw/.96 Arial,sans-serif}
.poker small{font:5cqw/1 Georgia,serif}
.poker i{width:100%;font:17cqw/.85 Georgia,serif}
.fan:hover .poker{transform:translateX(calc(var(--j)*17cqw)) rotate(calc(var(--j)*5deg))}
@keyframes deal{from{opacity:.2;transform:translateY(10px) rotate(-12deg)}}
.spot{position:absolute;bottom:0;color:#aececa;white-space:pre}
#path{padding-top:36px}
#path h2{font-size:28px}
.shelves{margin-top:24px;display:grid;grid-template-columns:215px 1fr;gap:5%}
.tracks{align-self:start;position:sticky;top:24px}
.tracks button,.tracks .report{width:100%;padding:12px 16px;border-radius:8px;color:var(--dim);font-weight:600}
.tracks button:hover,.lesson:hover{background:var(--paper)}
.tracks button[aria-pressed=true]{background:#15332f;color:var(--mint)}
.tracks small{font:13px var(--code)}
.tracks .report{display:grid;gap:8px;border:1px solid var(--line);margin-top:20px;background:linear-gradient(115deg,#1b2436,transparent);color:var(--coral)}
.report small{color:var(--dim)}
.library{min-width:0}
.filters{display:flex;gap:8px}
.filters input,.filters select{border:1px solid var(--line);background:#101a28;border-radius:8px;padding:10px 12px;min-width:0;font-size:14px}
.filters input{flex:1}
.chapter{padding-top:34px}
.chapter p{margin:7px 0 20px}
.lesson{border-bottom:0;border-top:1px solid var(--line);display:grid;grid-template-columns:36px 1fr 28px;gap:10px;align-items:center;padding:19px 10px}
.lesson b{font-size:18px}
.lesson .labels{display:flex;flex-wrap:wrap;gap:5px 16px;margin-top:4px;font-size:13px}
.index{color:#849cb4}
.open{color:var(--dim);font-size:20px}
.narrow{max-width:736px;margin:auto}
.reader .crumb{padding:24px 0;margin-bottom:46px}
.reader h1,.atlas h1{font-size:clamp(32px,4vw,46px);margin:15px 0 22px}
.reader .narrow p,.atlas>p{line-height:1.95;color:#ced9e6;font-size:18px;margin:16px 0}
.reader .narrow h2{margin:12px 0 20px;font-size:clamp(21px,3vw,29px)}
.challenge,.lab,.chart,.takeaway,.reaction{border:1px solid var(--line);background:var(--paper);border-radius:15px;padding:clamp(18px,3vw,30px);margin:30px 0}
.reader .challenge h2{font-size:21px;line-height:1.65}
.choices{display:grid;gap:10px}
.choices button{display:flex;align-items:center;gap:16px;text-align:left;padding:14px;background:var(--bg);border:1px solid var(--line);border-radius:9px}
.choices button span{color:var(--dim);font:15px var(--code)}
.choices button[aria-pressed=true],.choices button:not(:disabled):hover{border-color:var(--mint);color:var(--mint)}
.commit{justify-content:flex-end;margin-top:22px}
#explanation,#data{scroll-margin-top:24px}
#data{max-width:1040px;margin:45px auto}
.reaction{background:#112824;border-color:#22463f}
.reaction .eyebrow{font-size:16px}
.passage{margin-top:48px}
.chart figcaption,.lab label{display:block;font-weight:650;margin:10px 0 20px}
.chart>div{display:grid;grid-template-columns:minmax(72px,26%) 1fr minmax(84px,auto);align-items:center;gap:15px;margin:12px 0;font-size:14px}
.chart strong{text-align:right;font:600 14px var(--code)}
.track{position:relative;background:var(--line);height:11px;border-radius:4px}
.track b,.track i{position:absolute;height:100%;border-radius:3px}
.track i{width:1px;background:#c0d0dd}
.lab input{display:block;width:100%;margin:16px 0}
.transfer button{margin-top:20px}
.lab output{font:18px/1.6 var(--code)}
.reader .narrow h3{margin-top:12px;line-height:1.7}
.takeaway{background:transparent;border-color:#594839}
.takeaway .eyebrow{color:var(--coral)}
.line{flex-wrap:wrap}
.quiet{padding:32px 0}
@media(max-width:880px){
.shelves{grid-template-columns:1fr;gap:18px}.tracks{display:flex;position:static;flex-wrap:wrap;gap:6px}
.tracks button,.tracks .report{width:auto;padding:9px 12px;gap:8px;font-size:14px;margin:0}
.report small,.brand{display:none}.lead p{font-size:15px}.flow{gap:10px}.switch{gap:6px}
}
@media(max-width:680px){
.top .wrap{height:62px;gap:5px}.identity{font-size:16px;gap:4px}.mark{font-size:24px}
nav{gap:14px}nav a{font-size:13px}nav a[aria-current]:after{bottom:-20px}
.feature{display:flex;flex-direction:column;padding:12px 0 28px}.art{height:60vw;width:100%;max-height:300px;min-height:0;max-width:470px}
.lead{width:100%;margin-top:24px}.lead h1{font-size:36px;margin:10px 0 14px}.lead p{max-width:none;min-height:0}
.flow{margin-top:20px}.switch button{width:34px;height:34px}.primary{padding:12px 15px}
#path{padding-top:26px}#path h2{font-size:22px}.line{gap:12px}.progress{font-size:11px}
.filters{display:grid;grid-template-columns:repeat(3,1fr)}.filters input{grid-column:1/-1}
.filters select{padding:10px 3px}.lesson{padding:15px 0;grid-template-columns:24px 1fr 20px}.lesson b{font-size:16px}
.reader .crumb{margin-bottom:28px}.reader .narrow p,.atlas>p{font-size:16px}
.chart>div{gap:8px;font-size:13px}.chart strong{font-size:12px}.lesson .labels{gap:3px 10px}
.tracks button small{display:none}.tracks button,.tracks .report{font-size:13px;padding:8px}
}
.atlas{padding-top:60px}.atlas details{color:var(--dim);max-width:760px}.atlas summary{color:var(--mint);cursor:pointer;margin-bottom:10px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px;margin-top:28px}
.tiles a{display:grid;gap:26px;align-content:start;border:1px solid var(--line);border-radius:15px;padding:23px;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--tint) 10%,transparent),transparent 78%),var(--paper)}
.tiles a:hover{border-color:var(--tint);transform:translateY(-4px);color:white}.tiles small{font:13px var(--code);color:var(--tint)}.tiles strong{font-size:18px}.tiles .more{--tint:var(--mint);align-content:center;justify-content:center;color:var(--mint)}
.mini{display:flex;justify-content:center;gap:5px}.mini span{background:linear-gradient(145deg,#fff,#dde6eb);border-radius:6px;box-shadow:0 3px #9caebe,0 8px 17px #0003;font:bold 24px/1 Georgia,serif;width:61px;height:84px;display:grid;place-items:center;transform:rotate(calc(var(--tilt)*6deg)) translateY(calc(var(--tilt)*var(--tilt)*5px));transition:transform .25s}.tiles a:hover .mini span{transform:translateX(calc(var(--tilt)*4px))}
.battle{display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:7%;margin:40px 0}
.felt{margin:55px auto;position:relative;width:80%;aspect-ratio:1.85;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;border:3px solid #408572;border-radius:44%/55%;background:radial-gradient(#246350,#123830);box-shadow:inset 0 0 26px #06271e,0 0 0 8px #162735,0 0 0 10px #344c5c,0 15px 40px #03080e99}
.seat,.pot{font:600 13px/1.45 var(--code);text-align:center}
.seat{position:absolute;transform:translate(-50%,-50%);min-width:72px;border-radius:9px;border:1px solid #345370;background:var(--paper);padding:7px 10px}
.seat b,.seat span{display:block}.seat span{color:var(--coral)}
.seat.active{color:var(--mint);border-color:currentColor;box-shadow:0 0 20px #65e6bc55}
.seat.folded{color:#8d9aa9;background:#101826}
.felt .mini span{font-size:20px;width:45px;height:60px}
.decision small,.review small{color:var(--dim)}
.decision p{font:15px/1.7 var(--code);margin:12px 0}
.decision h2{margin-top:12px}
.decision label{display:block;margin-top:15px}
.decision select{margin-left:8px;padding:7px 12px;background:var(--paper);border-radius:6px}
.choose,.branches{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
.choose button,.branches button{padding:9px 15px}
.choose [aria-pressed=true],.choose button:hover,.branches button:hover{background:var(--mint);color:var(--bg)}
.branches button{display:flex;align-items:center;gap:12px;border:1px solid #417167;border-radius:10px}
.branches .mini span{width:29px;height:38px;font-size:14px}
.review{scroll-margin-top:30px}.review .reaction p{margin-top:12px}
#view>.fr-lab{padding-top:48px}
@media(max-width:950px){.battle{grid-template-columns:1fr;gap:24px}.felt{max-width:500px}.atlas .filters{display:flex;flex-wrap:wrap}}
@media(max-width:510px){
.felt{width:86%;aspect-ratio:1.5;gap:6px}.seat{min-width:48px;font-size:11px;padding:5px}
.felt .mini span{width:31px;height:41px;font-size:15px}.battle{margin-top:16px}
.top .wrap{height:auto;flex-wrap:wrap;padding:10px 0 0;justify-content:center}.identity{font-size:18px}
nav{width:100%;justify-content:space-around}nav a{padding:6px 0 12px}nav a[aria-current]:after{bottom:-1px}
}
.duo{display:grid;grid-template-columns:1.6fr 1fr;align-items:start;gap:3%;margin-top:28px}
.duo>*{min-width:0}.duo aside,.compare-pots{border:1px solid var(--line);background:var(--paper);border-radius:15px;padding:clamp(14px,2vw,28px)}
.duo aside h3{margin:9px 0}.duo p,.compare-pots p,#range-view p{margin:14px 0;line-height:1.85;color:#c6d2df}
.duo aside a,.compare-pots a{display:block;color:var(--mint);margin-top:16px}.duo aside .mini{padding:15px 0}.duo small,#range-view small{color:var(--dim)}
.pair-grid{width:100%;table-layout:fixed;border-spacing:4px;margin-bottom:14px}
.pair-grid th{font:14px var(--code);color:#cbd9ea}
.pair-grid td{padding:0}
.pair-grid button{width:100%;font:600 clamp(12px,1.2vw,16px) var(--code);border-radius:5px;padding:0;aspect-ratio:1.45;min-height:34px}
.pair-grid button[aria-pressed=true],.pair-grid button:hover{box-shadow:inset 0 0 0 2px var(--mint);color:white}
.facts{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}.facts div{flex:1;font-size:14px;color:var(--dim)}
.facts b{display:block;font:600 18px/1.6 var(--code);color:var(--mint)}
.mix{display:flex;background:#3a5067;height:13px;border-radius:6px;overflow:hidden}.mix b{background:var(--mint)}.mix i{background:var(--coral)}
.line-code{font:14px/1.7 var(--code);padding:12px;background:#0a1320;color:var(--coral);margin:10px 0}
.filters.controls{display:flex;flex-wrap:wrap;gap:12px}.controls label{font-size:14px;color:var(--dim);flex:auto}
.controls label select,#range-view label select{display:block;color:white;background:#111e30;width:100%;font-size:16px;margin-top:4px;padding:9px;border-radius:8px;max-width:100%}
#range-view label select{border:1px solid var(--line)}
.duo .secondary{font-size:14px;padding:8px 11px;margin:2px}
.pot-list{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}
.pot-list button{background:var(--bg);border:1px solid var(--line);border-radius:10px;text-align:left;padding:15px}
.pot-list button[aria-pressed=true],.pot-list button:hover{border-color:var(--mint)}
.pot-list b{color:var(--mint)}.pot-list span{display:block;font-size:14px;margin-top:8px}
.compare-pots,.node-data{margin:30px auto 0;max-width:1040px}
.tracks{max-height:95vh;overflow:auto}
@media(max-width:1020px){nav{gap:14px}.brand{display:none}}
@media(max-width:800px){.duo{grid-template-columns:1fr;gap:10px}.tracks{max-height:none}.pair-grid{border-spacing:2px}.pair-grid th{font-size:12px}}
@media(max-width:740px){
.top .wrap{height:auto;flex-wrap:wrap;padding:10px 0 0;justify-content:center;gap:4px}.identity{font-size:18px}
nav{display:grid;grid-template-columns:repeat(3,1fr);width:100%;gap:1px}
nav a{padding:8px 0;text-align:center;font-size:14px}nav a[aria-current]{background:#14352e;border-radius:6px}
nav a[aria-current]:after{display:none}
}
@media(max-width:390px){.pair-grid button,.pair-grid th{font-size:10px}.flow{gap:6px}.switch{font-size:10px}}
.policy{margin:18px 0;color:var(--dim);font-size:14px}.policy summary{cursor:pointer;color:var(--mint)}.policy p{max-width:62em;margin-top:10px}
.ladder-key{display:flex;gap:18px;margin-top:22px}.ladder-key b{color:var(--dim);font-size:14px}
.depth-row{display:flex;align-items:center;gap:10px;width:100%;padding:8px 4px;border-radius:6px;font:13px var(--code)}
.depth-row b{width:75px;text-align:right}.depth-row b:first-child{width:46px;text-align:left}
.depth-row span{display:flex;flex:1;height:16px;overflow:hidden;border-radius:4px}
.depth-row:hover,.depth-row[aria-pressed=true]{background:#203345}.depth-row[aria-pressed=true]{outline:1px solid var(--mint)}
.spectrum{--panel:#101b29;margin:30px 0;border:1px solid var(--line);border-radius:16px;padding:clamp(10px,2vw,24px);background:var(--panel)}
.spectrum-layout{display:grid;grid-template-columns:minmax(350px,39%) minmax(0,1fr);gap:28px}
.spectrum select{font-size:16px;max-width:100%;padding:10px;border-radius:8px;border:1px solid #486782;background:var(--bg)}
.board-tabs,.eq-sides,.toggle,.eq-line,.combos{display:flex;flex-wrap:wrap;gap:6px}
.board-tabs{margin:14px 0}.eq-line{align-items:center;gap:32px;margin:28px 0;justify-content:center}
.eq-line a{color:var(--mint);font-size:14px}.eq-line .line-code{margin:5px 0}
.spectrum button{border:1px solid #38485d;padding:7px 10px;border-radius:7px}
.spectrum button[aria-pressed=true],.spectrum button:hover:not(:disabled){border-color:var(--mint);color:var(--mint);background:#122d31}
.eq-cells{display:grid;grid-template-columns:repeat(13,1fr);gap:2px;margin:12px 0}
.eq-cells button{aspect-ratio:1;min-width:0;font:550 clamp(10px,.93vw,13px) Arial,sans-serif;padding:0;border:0;border-radius:3px}
.eq-cells button:disabled{color:#51617a}
.eq-cells button[aria-pressed=true]{outline:2px solid white;color:white}
.eq-sides,.toggle{font-size:14px}.eq-sides button,.eq-sides button[aria-pressed=true]{color:var(--side)}
.eq-graph canvas{display:block;width:100%;height:clamp(255px,27vw,360px);margin:12px 0;border-radius:10px;cursor:crosshair}
.eq-graph label{display:flex;gap:16px;align-items:center;margin:15px 0}.eq-graph input{flex:1;min-width:0}
.cursor-tip,.tail-panel{font:13px/1.6 var(--code);color:#c6d9ec}
.tail-panel,.eq-hands{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.tail{background:var(--line);height:7px;margin:7px 0}.tail i{display:block;height:100%;background:var(--side)}
.tail-panel b,.eq-hands h3,.combos b{color:var(--side)}
.eq-hands{padding:20px 0;border-top:1px solid var(--line);margin-top:22px}
.combos button{padding:6px;font:14px var(--code)}.combos{margin-top:12px}
.spectrum small,.spectrum details{font-size:14px;line-height:1.8;color:var(--dim)}.spectrum summary{cursor:pointer}
.spectrum details p{margin-top:12px}
nav{gap:clamp(10px,1.8vw,28px)}
@media(max-width:1100px){.brand{display:none}}
@media(max-width:920px){.spectrum-layout{grid-template-columns:1fr}.eq-graph{grid-row:1}.eq-cells{max-width:520px}.eq-cells button{font-size:clamp(10px,2.5vw,16px)}.eq-hands{grid-template-columns:1fr}.eq-line{gap:18px}}
@media(max-width:860px){.top .wrap{height:auto;flex-wrap:wrap;padding:8px 0 10px;justify-content:center;gap:4px}.identity{font-size:17px}
nav{display:grid;grid-template-columns:repeat(4,1fr);width:100%;gap:1px}
nav a{padding:6px 0;text-align:center;font-size:14px}nav a[aria-current]{background:#14352e;border-radius:6px}
nav a[aria-current]:after{display:none}}
@media(max-width:420px){.mini span{width:52px;height:73px}.eq-cells{gap:1px}.eq-cells button{font-size:9px}.board-tabs button{font-size:13px;padding:5px}.eq-sides button{font-size:13px}.tail-panel,.eq-hands{gap:9px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.counts{width:100%;max-width:670px;border-collapse:collapse;font-size:clamp(12px,2.5vw,15px);font-variant-numeric:tabular-nums}.counts th,.counts td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right}.counts th:first-child{text-align:left}.counts td{color:var(--mint)}
.picker{display:grid;grid-template-columns:minmax(0,1.6fr) 1fr;gap:5%;border:1px solid var(--line);padding:clamp(10px,2vw,28px);background:var(--paper);border-radius:18px;margin:25px 0;align-items:center}
.picker small{color:var(--dim)}.picker b{color:var(--mint)}
.deal{display:flex;gap:9px;margin:18px 0}.deal button{width:56px;height:74px;border-radius:6px;background:#f5faff;font:bold 23px Georgia}
.deal [aria-pressed=true]{outline:2px solid var(--mint);outline-offset:3px;transform:translateY(-4px)}
.deck{display:grid;gap:3px;grid-template-columns:repeat(13,1fr);margin-top:10px;container-type:inline-size}
.deck button{min-width:0;padding:0;font:bold clamp(9px,3.6cqi,17px)/1 Georgia;background:#ebf1f6;border-radius:4px;height:clamp(36px,4vw,46px)}
.deck button:hover{background:var(--mint);transform:translateY(-2px)}.deck button:disabled{opacity:.17;pointer-events:none}
.ink-s{color:#162338}.ink-h{color:#bf2445}.ink-d{color:#205fc4}.ink-c{color:#007654}
@media(max-width:830px){.picker{grid-template-columns:1fr;gap:10px}.deck{gap:2px}.deck button span{display:block;word-break:break-all;max-width:1em;margin:auto;font-size:clamp(13px,3.6cqi,16px)}}
.icm-rows{margin:16px 0}.icm-row{display:grid;width:100%;grid-template-columns:minmax(230px,2fr) 3fr 60px;align-items:center;gap:16px;padding:12px 8px;border-bottom:1px solid var(--line);text-align:left}
.icm-row[aria-pressed=true],.icm-row:hover{background:#183232;color:var(--mint)}
.icm-row small{display:block;color:var(--dim);font:12px/1.8 var(--code)}
.icm-row b{text-align:right}.icm-bar{display:flex;height:22px;border-radius:5px;overflow:hidden}
.filters select{max-width:100%}.risk-strategy .ladder-key{flex-wrap:wrap}
@media(max-width:1250px){.brand{display:none}}
@media(max-width:1010px){.top .wrap{height:auto;flex-wrap:wrap;padding:9px 0;gap:6px;justify-content:center}
nav{display:grid;grid-template-columns:repeat(5,1fr);width:100%;gap:1px}
nav a{text-align:center;padding:7px 0;font-size:clamp(12px,3.35vw,15px);white-space:nowrap}
nav a[aria-current]{background:#14352e;border-radius:7px}nav a[aria-current]:after{display:none}}
@media(max-width:680px){.icm-row{grid-template-columns:1fr 54px;gap:5px}.icm-bar{grid-row:2;grid-column:1/-1}.icm-row b{grid-row:1;grid-column:2}}
`;
