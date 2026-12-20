export const evidenceStyle=`
.ev-lab{
  container:ev / inline-size;
  margin:24px auto;
  border:1px solid var(--line);
  border-radius:18px;
  padding:clamp(12px,2vw,28px);
  background:var(--bg);
  color:var(--fg);
  font:15px/1.65 var(--text,system-ui,sans-serif);
  font-variant-numeric:tabular-nums;
}
.ev-lab *{min-width:0;box-sizing:border-box}
.ev-lab a,.ev-lab summary{color:var(--mint);cursor:pointer}
.ev-lab p{margin:12px 0;line-height:1.8;max-width:45em}
.ev-lab details{color:var(--fg);max-width:none}
.ev-lab summary{padding:6px 0;margin:0;font-size:14px;line-height:1.6}
.ev-lab>details{border-top:1px solid var(--line)}
.ev-lab>details>summary{padding:14px 0;font-size:16px;font-weight:650}
.ev-lab details[open]{padding-bottom:16px}
.ev-lab small{display:block;font-size:14px;color:var(--dim);line-height:1.65}
.ev-lab button,.ev-lab select{
  font:600 14px/1.4 var(--text,system-ui,sans-serif);
  color:var(--fg);background:var(--well);
  border:1px solid var(--stroke);
  padding:7px 10px;
  min-height:38px;
  border-radius:8px;
  cursor:pointer;
}
.ev-lab button:is(:hover,[aria-pressed=true]){
  color:var(--mint);background:var(--pale);border-color:var(--mint)
}
.ev-lab :is(button,select,summary,a):focus-visible{outline:2px solid var(--mint);outline-offset:2px}
.ev-lab select,.ev-lab label select{font-size:16px;max-width:100%;width:100%;min-height:44px}
.ev-lab .ev-row,.ev-lab .ev-links,.ev-lab .ev-tabs,.ev-lab .ev-legend,.ev-lab .ev-hand label{
  display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;
}
.ev-lab .ev-row,.ev-lab .ev-hand label{justify-content:space-between}
.ev-lab select[data-ev-node]{max-width:100%;width:180px;margin-left:auto;color:var(--mint)}
.ev-top{padding-bottom:12px;border-bottom:1px solid var(--line)}
.ev-context .ev-row{color:var(--dim);font-size:14px;column-gap:10px}
.ev-context .ev-row strong{color:var(--fg);font-size:21px}
.ev-context .ev-row strong span{font-size:16px;font-weight:550}
.ev-lab .ev-context .ev-row{justify-content:flex-start}
.ev-context .ev-row>span:last-child{margin-left:auto}
.ev-path{margin:5px 0 0;line-height:1.75}
.ev-seats{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin:16px 0 6px}
.ev-seats>div{border-radius:6px;text-align:center;padding:6px 0;background:var(--paper);color:var(--dim);font-size:13px}
.ev-seats strong{display:block;font-size:17px;color:var(--fg)}
.ev-seats .ev-active{background:var(--pale);outline:1px solid var(--mint);color:var(--mint)}
.ev-board{display:flex;gap:5px;margin:12px 0}
.ev-card{
  background:var(--card);font:700 22px/1 var(--code);
  border:1px solid var(--line);box-shadow:0 2px var(--muted);border-radius:6px;padding:10px 7px 16px;
}
.ev-card:nth-child(4){margin-left:10px}
.ev-lab .ev-grid{
  display:grid;grid-template-columns:minmax(295px,1fr) minmax(446px,1fr);
  gap:28px;padding:22px 0;align-items:start
}
.ev-hand label,.ev-lab .ev-head{font-size:17px;font-weight:680;line-height:1.45}
.ev-lab .ev-hand select{width:auto;min-width:98px;color:var(--mint);font-weight:700}
.ev-detail{margin:10px 0 18px;container:hand / inline-size}
.ev-lab .ev-warning{color:var(--coral);margin:4px 0 10px}
.ev-numbers{
  display:grid;grid-template-columns:116px minmax(60px,1fr) 82px;
  gap:8px;padding:10px 0;text-align:right;align-items:center;
  border-bottom:1px solid var(--line);font-size:15px;
}
.ev-numbers>span:first-child{text-align:left;overflow-wrap:normal}
.ev-numbers>span:nth-child(2){display:flex;align-items:center;gap:8px;justify-content:flex-end}
.ev-numbers>span:nth-child(2) b{min-width:61px}
.ev-numbers .ev-best{color:var(--mint);font-weight:700}
.ev-titles{color:var(--dim);font-size:14px}
.ev-numbers>span>i,.ev-legend i{
  display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--ink);margin-right:6px
}
.ev-scale{display:block;flex:1;background:var(--paper);border-radius:4px;overflow:hidden;height:9px}
.ev-scale i{display:block;height:100%;background:var(--ink)}
.ev-lab .ev-detail-note{margin-top:6px;gap:4px}
.ev-lab .ev-detail-note small{font-size:13px}
.ev-lab .ev-detail-note button[data-ev-value]{border:0;color:var(--mint);padding:6px 3px}
.ev-lab .ev-bar{display:flex;height:10px;overflow:hidden;border-radius:5px;margin:12px 0}
.ev-lab .ev-legend{gap:6px 15px;font-size:14px;margin-top:10px}
.ev-lab .ev-legend>span{white-space:nowrap}
.ev-equity{padding:12px 0;color:var(--dim)}
.ev-note{padding:8px 0}
.ev-note small{margin-top:10px}
.ev-lab .ev-tabs{gap:6px;margin:12px 0}
.ev-hands{display:grid;grid-template-columns:repeat(auto-fit,minmax(52px,1fr));gap:5px;margin-top:12px}
.ev-lab .ev-hands:not(.ev-matrix) button{padding:6px 4px}
.ev-hands .ev-bar,.ev-compare .ev-bar{height:5px;margin:5px 0 2px}
.ev-lab .ev-matrix{
  grid-template-columns:repeat(13,1fr);gap:2px;
  container:matrix / inline-size;
  margin-inline:auto;
  max-width:620px;
}
.ev-lab .ev-matrix button[data-hand]{
  border:0;min-height:32px;padding:0;aspect-ratio:1/1.02;min-width:0;
  border-radius:4px;
  color:var(--fg);
  background:color-mix(in srgb,var(--ink) 49%,var(--well));
  font:650 clamp(12px,2.75cqi,15px)/1.2 Arial,sans-serif;
  letter-spacing:0;white-space:nowrap;
}
.ev-lab .ev-matrix button.ev-missing[data-hand]{
  color:var(--dim);
  background:repeating-linear-gradient(135deg,var(--paper) 0 6px,var(--line) 6px 8px);
  font-weight:400;
}
.ev-lab .rank-filter{display:none}
.post-tendency{display:grid;gap:4px;margin-block:14px;border-left:2px solid var(--line);padding-left:12px;font-size:14px;line-height:1.55;font-variant-numeric:tabular-nums}
.post-tendency strong{margin-bottom:3px;font-size:15px}
.post-tendency>div{display:grid;align-items:center;grid-template-columns:52px 1fr 68px;color:var(--dim)}
.post-tendency i{display:block;border-radius:4px;height:7px;background:var(--line)}
.post-tendency i i{background:var(--ink)}
.post-tendency b{text-align:right;color:var(--fg)}
.ev-lab .post-grid button[data-hand]{position:relative;padding-bottom:5px}
.post-grid [data-absent]{display:block;border-radius:4px;background:repeating-linear-gradient(135deg,var(--bg) 0 6px,var(--paper) 6px 8px)}
.post-grid .post-mix{display:flex;height:5px;position:absolute;bottom:2px;inset-inline:2px;border-radius:3px;overflow:hidden}
.ev-lab .ev-matrix button[data-full=true]{box-shadow:inset 0 -3px var(--ink)}
.ev-lab .ev-matrix button[data-hand]:is(:hover,[aria-pressed=true]){
  color:var(--on-accent);background:var(--mint);outline:2px solid var(--mint);z-index:1;
  box-shadow:inset 0 -4px var(--ink,var(--muted))
}
.ev-lab .ev-matrix button[data-hand]:focus-visible{outline:2px solid var(--mint);outline-offset:2px}
.ev-lab .ev-shapes,.ev-lab .ev-peek{display:none}
.ev-lab .ev-compare{display:grid;gap:6px;margin-top:10px}
.ev-lab .ev-compare button[data-node]{
  display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5px 18px;
  text-align:left;padding:12px;font-size:14px;line-height:1.65;
}
.ev-compare button>span:last-child{font-weight:400}
.ev-links{padding-top:20px;border-top:1px solid var(--line);font-size:14px}
@container hand (max-width:315px){
  .ev-numbers{grid-template-columns:minmax(80px,1fr) 64px 76px;gap:4px;font-size:14px}
  .ev-scale{display:none}
}
@container ev (max-width:799px){
  .ev-lab .ev-grid{grid-template-columns:1fr;gap:24px}
  .ev-lab .ev-compare button[data-node]{grid-template-columns:1fr}
  .ev-lab .ev-peek{
    display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;
    padding:8px;margin-top:10px;border-radius:9px;
    font-size:14px;border:1px solid var(--line);
    background:var(--surface)
  }
  .ev-peek span{flex:1 1 8em}
  .ev-lab .ev-peek button[data-ev-show]{font-size:13px;color:var(--mint);padding:5px}
}
@container ev (max-width:560px){
  .ev-seats{grid-template-columns:repeat(4,1fr)}
  .ev-lab select[data-ev-node]{width:100%;order:-1;margin-bottom:6px}
}
@container ev (max-width:439px){
  .ev-lab .rank-filter{display:flex;gap:8px;align-items:center;margin-top:16px;font-size:14px;color:var(--dim)}
  .ev-lab .rank-filter select{flex:1;padding:6px 9px;color:var(--fg)}
  .post-grid [data-absent],.post-grid:not([data-rank=all]) button[data-rank-match=false]{display:none}
  .ev-lab .post-grid button[data-hand]{padding-bottom:6px}
  .ev-lab .ev-shapes{display:flex;gap:4px;flex-wrap:wrap;margin:16px 0 10px}
  .ev-lab .ev-shapes button[data-shape-filter]{flex:1;white-space:nowrap;padding:6px 4px;font-size:14px}
  .ev-lab .ev-matrix{grid-template-columns:repeat(auto-fit,minmax(40px,1fr));gap:4px}
  .ev-lab .ev-matrix button[data-hand]{font-size:14px;min-height:40px;aspect-ratio:auto}
  .ev-matrix[data-show=p] button:not([data-shape=p]),
  .ev-matrix[data-show=s] button:not([data-shape=s]),
  .ev-matrix[data-show=o] button:not([data-shape=o]){display:none}
}

.ev-lab h3{font-size:18px;color:var(--fg);margin-top:12px}
.ev-lab .combo-picks,.ev-lab .variants{
  display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;
}
.ev-lab .combo-picks i,.op-result .ev-row i{
  display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:3px;background:var(--ink);
}
.ev-lab .combo-insight,.ev-lab .combo-counts>div,.ev-lab .op-result{
  padding:14px;border-radius:10px;background:var(--paper);color:var(--fg)
}
.ev-lab .combo-insight{max-width:46em;line-height:1.85;margin-bottom:12px}
.ev-lab .combo-counts,.ev-lab .op-groups{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin:10px 0
}
.ev-lab .combo-counts{max-width:690px}
.ev-lab .combo-counts>div{display:flex;flex-direction:column;justify-content:space-between;font-size:14px}
.ev-lab .combo-counts strong{display:block;font-size:22px;color:var(--mint)}
.ev-lab .combo-counts>div+div strong{color:var(--coral)}
.ev-lab .combo-chart{margin:10px 0;max-width:700px}
.ev-lab .combo-row,.ev-lab button.combo-row{
  display:grid;width:100%;grid-template-columns:1fr 25% 25%;gap:6px;
  font:550 14px/1.5 var(--text,system-ui);padding:8px;align-items:center;text-align:right;
  border-color:transparent;border-radius:6px;
}
.ev-lab .combo-row>:first-child{text-align:left}
.ev-lab .combo-row>span{
  font-weight:650;padding-bottom:3px;
  background:linear-gradient(to right,var(--mint) var(--width),var(--line) var(--width)) left bottom/100% 3px no-repeat;
}
.ev-lab .combo-row>span+span{
  background-image:linear-gradient(to right,var(--coral) var(--width),var(--line) var(--width));
}
.ev-lab .op-lab select{display:block;margin:6px 0 12px;max-width:400px}
.ev-lab .op-groups{align-items:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.ev-lab .op-result{max-width:620px}
.ev-lab .op-result .ev-row{font-size:17px}
.ev-lab .op-rail{height:7px;background:var(--surface);margin:8px 0;border-radius:3px;overflow:hidden}
.ev-lab .op-rail i{display:block;height:100%;background:var(--ink)}
.ev-lab .op-result details[open]{padding-bottom:0}
.ev-lab .variants a{color:var(--mint);text-decoration:none}
.ev-lab .variants a:is(:hover,:focus-visible){border-color:var(--mint)}
.ev-lab .variants>a,.ev-lab .variants>span{
  display:inline-block;background:var(--paper);border:1px solid var(--line);
  font:600 15px/1.5 var(--code);padding:6px 10px;border-radius:8px;
}
.ev-lab .variants[data-suit-mix]{
  display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))
}
.ev-lab .variants[data-suit-mix]>a{
  display:flex;flex-direction:column;gap:6px;padding:10px;
  color:var(--fg);font:500 14px/1.5 var(--text);font-variant-numeric:tabular-nums
}
.ev-lab .variants[data-suit-mix]>a:hover{background:var(--pale)}
.variant-hand,.variant-action{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:2px 5px
}
.variant-hand b{font-size:15px;color:var(--mint);font-weight:650}
.variant-hand span{color:var(--dim)}
.variant-action{margin-top:auto}
.variant-action b{font-weight:600}
.variant-action strong{margin-left:auto}
.ev-lab .variants .ev-bar{height:6px;margin:0}
@container ev (min-width:320px) and (max-width:427px){
  .ev-lab .variants[data-suit-mix]{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ev-lab .variants[data-suit-mix]>a{padding:8px}
  .variants[data-suit-mix=tagged] .variant-hand{flex-direction:column;align-items:start}
}
.ev-lab .post-combo small{max-width:45em}
`;
