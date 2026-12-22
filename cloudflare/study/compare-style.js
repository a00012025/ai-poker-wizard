export const compareStyle=`
.report-nearby{margin:16px 0 0}
.report-nearby small{margin-bottom:8px}
.report-nearby small:not(:first-child){margin-top:18px}
.report-nearby .secondary[aria-pressed=true]{color:white;background:var(--pale);border-color:var(--mint)}
.check-scope{padding:18px 20px;background:var(--well);border:1px solid var(--line);border-radius:15px}
.check-scope a{color:var(--mint);text-decoration:underline;text-underline-offset:3px}
.check-scope .compare-note[open] p{margin:8px 0 12px}
.match-depth{margin:0 0 18px}
.spot-trend+.match-depth{border-top:1px solid var(--line);padding-top:20px;margin-top:22px}
.match-depth .spot-trend{margin-bottom:9px}
.duo .match-depth .spot-trend h3{font-size:clamp(16px,3.8vw,17px);text-wrap:balance}
.duo .match-depth>h3{font-size:18px;line-height:1.55;text-wrap:balance}
.match-depth .spot-trend p{margin-bottom:6px}
.depth-chart{--ink:#ff7287;--tint:#9e243b;container-type:inline-size;font-size:15px}
.depth-chart.depth-eq{--ink:var(--mint);--tint:#2b5997}
.depth-cap,.depth-scale{display:flex;justify-content:space-between;color:var(--dim)}
.depth-cap{align-items:baseline;gap:8px}
.depth-cap b{color:var(--ink);font:700 19px/1.4 var(--code)}
.depth-plot{padding:10px 10px 24px 0;margin:16px 0 14px;display:flex;position:relative;color:var(--dim);font:550 13px/1.2 var(--code)}
.depth-scale{flex-direction:column;align-items:end;margin:-8px 10px -8px 0}
.depth-line{flex:1;position:relative;height:clamp(118px,29cqw,152px);border-block:1px solid var(--stroke)}
.depth-line svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.depth-mark{position:absolute;width:9px;height:9px;background:var(--well);border:2px solid var(--ink);border-radius:50%;transform:translate(-50%,-50%);cursor:pointer}
.depth-mark:after{content:"";position:absolute;inset:-8px;border-radius:50%}
.depth-mark.is-peer,.depth-mark:hover{background:var(--ink)}
.depth-mark.is-current{width:13px;height:13px;background:var(--ink);border-color:white;box-shadow:0 0 0 6px color-mix(in srgb,var(--ink) 23%,transparent);z-index:1}
.depth-mark.is-thin{border-color:var(--dim);background:var(--bg);border-radius:1px}
.depth-start,.depth-end{position:absolute;top:calc(100% + 10px)}
.depth-start{left:0}.depth-end{right:0}
.depth-choices{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px}
.depth-choices button{background:var(--surface);color:var(--copy);min-height:40px;border:1px solid var(--line);border-radius:8px;line-height:1.2;padding:5px 2px;font-size:15px}
.depth-choices button:is(:hover,.depth-peer){color:var(--ink);border-color:var(--ink)}
.depth-choices button[aria-pressed=true]{background:var(--tint);border-color:var(--ink);color:white;font-weight:700}
@container(max-width:445px){
 .depth-choices{grid-template-columns:repeat(min(var(--n),4),minmax(0,1fr))}
 .depth-choices button{font-size:14px}
}
@media(max-width:800px){
 .duo:has(.report-nearby):not(:has(.match-depth,.spot-trend)) aside{order:-1}
 .duo:has([data-checked-flops]) aside{order:-1}
 .duo:has(.report-nearby) aside .report-nearby{margin-top:0}
}

.size-study{margin-top:24px;padding-top:20px;border-top:1px solid var(--line)}
.size-study p{font-size:16px;color:var(--copy);line-height:1.8;max-width:54em}
.size-rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin:12px 0}
.size-option{display:grid;text-align:left;gap:10px;border-radius:14px;padding:16px;background:var(--paper);color:var(--fg);border:1px solid var(--line)}
.size-option .mix{height:13px;display:flex;overflow:hidden;border-radius:5px}
.size-option[aria-pressed=true]{border-color:var(--mint)}
.size-option:is(:hover,:focus-visible) b,.size-study a{color:var(--mint)}
.size-study a{font-size:15px}
.atlas:has(.duo) h1+.filters{margin-top:16px}
.duo{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:clamp(18px,3vw,40px);align-items:start;margin:22px 0}
.duo>*,.duo aside>*{min-width:0;max-width:100%}
.duo aside,.compare-pots,.branch-path{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:clamp(15px,2vw,26px)}
.duo h3,.compare-pots h3,.branch-path h3{margin:6px 0 12px;line-height:1.45}
.duo p,.compare-pots p,#range-view .duo p,.branch-path p{margin:10px 0;font-size:15px;line-height:1.75;color:var(--dim)}
.duo aside a,.compare-pots a{display:block;color:var(--mint);margin-top:12px}
.duo aside .mini{padding:0}
.duo p.report-caution{border-inline-start:3px solid var(--coral);padding:2px 0 2px 14px;margin:16px 0 20px;font-size:14px}
.report-caution b{display:block;color:var(--coral);font-size:15px;margin-bottom:4px}
.duo .secondary{font-size:14px;padding:8px 11px;margin:2px}
.duo small,#range-view small,.compare-pots small{display:block;font-size:13px;line-height:1.65;color:var(--dim)}
.line-code{font:13px/1.6 var(--code);padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg);margin:10px 0;overflow-wrap:anywhere}
.compare-pots,.node-data{margin:28px auto 0}
.compare-note{margin-top:12px;border-top:1px solid var(--line);font-size:14px;line-height:1.75;color:var(--dim)}
.compare-note summary{color:var(--mint);font-weight:600;cursor:pointer;padding:10px 0}
.compare-note[open]{padding-bottom:10px}
.pair-map,.depth-map{container-type:inline-size}
.pair-title,.pair-scale,.ladder-key,.ladder-key span{display:flex;align-items:center;gap:8px}
.pair-title{justify-content:space-between;flex-wrap:wrap}
.pair-title label{font-size:13px;color:var(--dim);cursor:pointer;display:flex;align-items:center;gap:5px}
.pair-title input{width:16px;height:16px;accent-color:var(--mint);margin:0}
.pair-scale{font:12px var(--code);color:var(--dim);margin:10px 0}
.pair-scale i{max-width:190px;flex:1;height:8px;border-radius:8px}
.pair-grid{width:100%;table-layout:fixed;border-spacing:clamp(2px,.65cqw,5px);margin:0 0 12px}
.pair-grid td,.pair-grid th{padding:0}
.pair-grid th{font:500 clamp(10px,3cqw,14px)/1.3 var(--code);color:var(--dim);white-space:nowrap;height:26px}
.pair-grid .pair-axis{font-weight:800;color:var(--mint)}
.pair-grid button{width:100%;height:clamp(35px,9cqw,57px);font:650 clamp(11px,3cqw,15px)/1 var(--code);padding:0;border:0;border-radius:6px;white-space:nowrap;color:var(--fg)}
.pair-grid button[aria-pressed=true],.pair-grid button:hover,.pair-grid button:focus-visible{outline:2px solid var(--fg);outline-offset:-1px;box-shadow:inset 0 0 0 3px var(--well)}
.pair-muted{visibility:hidden}
.pair-map:has([data-labels]:checked) .pair-muted,.pair-grid button:is(:hover,:focus-visible) .pair-muted{visibility:visible}
.facts{display:grid;gap:10px;margin:16px 0 18px}
.facts>div{display:grid;grid-template-columns:minmax(70px,auto) minmax(18px,1fr) 7.2ch;gap:10px;align-items:center;color:var(--dim);font-size:14px}
@supports(grid-template-columns:subgrid){.facts{grid-template-columns:max-content minmax(18px,1fr) max-content}.facts>div{grid-column:1/-1;grid-template-columns:subgrid}}
.facts b{color:var(--fg);font:650 15px/1.4 var(--code);white-space:nowrap;text-align:right;justify-self:end}
.facts i{display:block;height:8px;border-radius:5px;background:var(--surface);overflow:hidden}
.ladder-key{flex-wrap:wrap;gap:7px 16px;margin:10px 0 14px;font-size:14px;color:var(--dim)}
.ladder-key i{display:inline-block;width:11px;height:11px;border-radius:3px}
.mix{display:flex;flex:1;height:16px;border-radius:4px;overflow:hidden;background:var(--surface)}
.depth-row{display:flex;align-items:center;width:100%;padding:9px 6px;gap:10px;border-radius:7px;background:none;border:0;text-align:left;font-size:14px;color:var(--fg)}
.depth-row:is(:hover,[aria-pressed=true],:focus-visible),.pot-list button:is(:hover,[aria-pressed=true]){background:var(--pale);outline:1px solid var(--mint)}
.depth-row b{font:600 14px/1.4 var(--code);white-space:nowrap}
.depth-row[data-seat] b{width:5.5ch}
.depth-columns{display:grid;grid-template-columns:repeat(11,1fr);gap:12px 3px;margin:16px 0}
.depth-columns .depth-row{flex-direction:column;padding:3px 2px;gap:7px;min-width:0}
.depth-columns .mix{flex-direction:column-reverse;width:100%;height:90px;flex:auto}
.depth-columns b{font-size:clamp(11px,3.5cqw,13px)}
@container(min-width:560px){.depth-columns{grid-template-columns:repeat(21,1fr)}.depth-columns .mix{height:152px}}
.model-group{font-weight:650;color:var(--fg);font-size:15px;border-top:1px solid var(--line);padding-top:14px;margin:16px 0 6px}
.depth-row[data-model]{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center}
.depth-row[data-model] .mix{grid-column:1/-1}
.depth-row[data-model]+small,.depth-row[data-seat]+small{margin-top:10px}
.depth-row[data-model] b{grid-column:2;grid-row:1}
.pot-list{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr));margin:15px 0}
.pot-list button{background:var(--bg);border:1px solid var(--line);border-radius:12px;text-align:left;padding:16px;color:var(--fg)}
.pot-list b{color:var(--mint)}
.pot-list span,.report-figure{display:block;font:650 26px/1.5 var(--code);color:var(--fg);margin:5px 0}
.report-figure{font-size:clamp(30px,4vw,42px)}
.branch-path{margin:18px 0}.branch-path .branches{margin-bottom:8px}.branch-path h3{overflow-wrap:anywhere}
.sq-unavailable:not(:empty){padding:10px 14px;background:var(--paper);border-left:3px solid var(--mint);border-radius:0 10px 10px 0}
.sq-unavailable p{margin:0 0 8px;font-size:15px}
.sq-unavailable .secondary{white-space:normal;text-align:left}
.sq-depths{container-type:inline-size;border-block:1px solid var(--line);padding-block:16px 6px;margin:16px 0}
.sq-hand{display:flex;align-items:center;gap:12px;color:var(--fg);font-size:16px;font-weight:650}
#range-view .sq-hand select{width:94px;margin-top:0;color:var(--mint);font-weight:650}
.branch-path .sq-reading{font-size:16px;color:var(--copy);max-width:41em}
.sq-depths .ladder-key{gap:5px 12px;font-size:13px;margin:8px 0 12px}
.sq-depths .ladder-key span{gap:5px}
.sq-depths .ladder-key i,.sq-moves i{width:9px;height:9px;border-radius:3px}
.sq-switch{display:grid;gap:5px;max-width:780px;margin-bottom:10px}
.sq-switch>*{display:grid;grid-template-columns:50px 130px minmax(0,1fr) 94px;align-items:center;gap:10px;padding:0 10px}
.sq-switch>div{font-size:13px;line-height:1.4;color:var(--dim);border-inline:1px solid transparent}
.sq-switch .sq-tree{display:flex;padding:0;margin:5px 0 0;font:600 13px/1.4 var(--text);color:var(--fg)}
.sq-switch .sq-tree::after{content:"";height:1px;background:var(--line);flex:1}
.sq-switch>div span:last-child,.sq-switch strong{grid-column:-2;text-align:right}
.sq-switch button{min-height:46px;text-align:left;font:14px/1.4 var(--code);color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:10px}
.sq-switch button:is(:hover,:focus-visible){border-color:var(--dim)}
.sq-switch button[aria-pressed=true]{border-color:var(--mint);background:var(--pale)}
.sq-switch [aria-pressed=true] b{color:var(--mint)}
.sq-switch button>span:nth-child(2){color:var(--dim)}
.sq-switch .mix{height:12px}
.sq-depths summary{font-size:14px;padding:12px 0 6px;margin:0}
.sq-moves{display:grid;gap:10px;margin:8px 0 12px;font-size:14px;max-width:780px}
.sq-moves>div{display:grid;grid-template-columns:6ch 1fr;gap:8px;padding-top:8px;border-top:1px solid var(--line)}
.sq-moves b{font:650 14px/1.6 var(--code)}
.sq-moves>div>span{display:grid;grid-template-columns:repeat(auto-fit,minmax(152px,1fr));gap:5px}
.sq-moves>div>span>span{display:grid;grid-template-columns:9px 1fr;column-gap:6px;align-items:center;line-height:1.6}
.sq-moves>div>span>span>span{grid-column:2;color:var(--dim);font:13px/1.4 var(--code)}
@container(max-width:490px){
  .sq-switch>*{grid-template-columns:46px 1fr 82px;gap:5px;padding-inline:6px}
  .sq-switch button{font-size:13px;padding-block:6px}
  .sq-switch>div{font-size:12px}
  .sq-switch .mix{grid-row:2;grid-column:1/-1;height:9px}
  .sq-moves>div{grid-template-columns:1fr}
  .sq-moves>div>span{grid-template-columns:1fr;gap:7px}
  .sq-moves>div>span>span{grid-template-columns:9px 1fr auto}
  .sq-moves>div>span>span>span{grid-column:3}
}
@media(max-width:389px){
  #range-view select[data-filter=setup]{
    padding-inline:4px;
    font-family:Arial,sans-serif;
    letter-spacing:clamp(-1px,3vw - 10.6px,0px);
  }
}
@media(max-width:800px){.duo{grid-template-columns:minmax(0,1fr);gap:16px}}

.sweep{container-type:inline-size}
.sweep-title,.sweep-title i{display:flex;align-items:center}
.sweep-title{gap:8px;margin-bottom:12px;font-weight:650;line-height:1.5}
.sweep-title i{height:11px;width:11px;border-radius:3px;background:var(--ink);flex-shrink:0}
.sweep-series{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:clamp(2px,1cqw,11px)}
.sweep-series button{display:grid;gap:4px;padding:7px 0;border:0;background:var(--paper);align-items:end;white-space:nowrap;font:550 clamp(10px,3.4cqw,15px)/1.4 var(--code);border-radius:7px;min-width:0;color:var(--dim)}
.sweep-series button:is([aria-pressed=true],:focus-visible,:hover),.sweep-compare{background:color-mix(in srgb,var(--accent) 14%,var(--well));color:var(--fg)}
.sweep-series button[aria-pressed=true],.sweep-series button:hover{outline:2px solid var(--accent);outline-offset:-1px}
.sweep-series button.sweep-compare{outline:1px dashed var(--accent);outline-offset:-1px}
.sweep-series button b,.sweep-series button strong{font-weight:600}
.sweep-series button[aria-pressed=true] strong{color:var(--accent);font-weight:800}
.sweep-series button>i{display:flex;align-items:end;height:clamp(85px,22cqw,125px);border-bottom:1px solid var(--line);padding-inline:18%}
.sweep-series button>i>i{display:block;width:100%;max-width:55px;margin-inline:auto;background:var(--ink);border-radius:4px 4px 0 0}
.sweep-series button:is([aria-pressed=true],.sweep-compare,:hover)>i>i{background:color-mix(in srgb,var(--ink) 60%,var(--accent))}
.sweep-depth button>i{height:60px}
.sweep-depth button{font-size:clamp(10px,3cqw,14px)}
.spot-trend{margin:18px 0 0}
.spot-trend>h3{font-size:clamp(18px,2vw,22px);text-wrap:pretty}
.spot-trend>p,.duo .spot-trend>p{font-size:16px;color:var(--fg);margin:7px 0;line-height:1.75}
.spot-grids{margin-top:16px}
.spot-grids .pair-grid{margin-top:8px}
.spot-example{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.spot-example strong{font:700 19px var(--code);color:var(--fg)}
.spot-example b{font-size:14px;color:var(--dim)}
.spot-example button{margin-left:auto;font-size:14px;color:var(--mint);border:1px solid var(--line);padding:6px 10px}
.spot-slices{display:flex;gap:12px;align-items:center;margin:7px 0;font:600 14px var(--code)}
.spot-slices b{min-width:5.5ch}
.spot-slices .mix{height:18px}
.highlight-copy{margin:14px 0 16px;border-left:3px solid var(--mint);padding-left:13px;font-size:16px;color:var(--fg);line-height:1.75}
@container(max-width:385px){.sweep-series button{font-size:11px}.sweep-depth button{font-size:10px}}
`;
