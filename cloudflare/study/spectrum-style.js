import {dealStyle} from './deal-style.js';
import {replyStyle} from './reply-style.js';
import {suitStyle} from './suit-style.js';

export const spectrumStyle=`
${suitStyle}
${replyStyle}
.spectrum{
  container:equity / inline-size;
  font-variant-numeric:tabular-nums;
  margin:28px auto;
  padding:clamp(12px,2.3vw,28px);
  border:1px solid var(--line);
  border-radius:18px;
  background:var(--bg);
  color:var(--fg);
}
.spectrum :where(select,button){
  background:var(--well);
  border:1px solid var(--stroke);
  border-radius:9px;
  padding:8px 14px;
  font-size:14px;
  font-weight:600;
}
.spectrum :where(button:enabled:hover,button[aria-pressed=true]){
  border-color:var(--side,var(--mint));
  color:var(--side,var(--mint));
  background:color-mix(in srgb,var(--side,var(--mint)) 14%,var(--well));
}
.spectrum select{max-width:100%;min-width:0;font-size:16px;min-height:44px;color:var(--fg);padding:8px}
.spectrum small,.spectrum details,.cursor-tip{color:var(--dim);font-size:14px;line-height:1.65}
.spectrum small{display:block}
.spectrum summary{cursor:pointer;color:var(--mint)}
.spectrum details p{margin:12px 0;max-width:50em}
.spectrum .eq-origin a{color:var(--mint)}
.eq-top,.eq-controls,.eq-line,.eq-alternates,.eq-toggle,.eq-legend,.eq-head,.eq-sides,.eq-class,.combos{
  display:flex;
  align-items:center;
  flex-wrap:wrap;
  gap:8px;
}
.eq-top{
  padding-bottom:22px;
  margin-bottom:24px;
  border-bottom:1px solid var(--line);
  justify-content:space-between;
  gap:18px;
}
.eq-controls{gap:12px;min-width:0}
.eq-controls label{min-width:0;font-size:14px;color:var(--dim)}
.eq-controls select{display:block;margin-top:3px;width:100%}
.eq-line{gap:10px 16px}
.eq-line small{width:100%}
@container equity (min-width:930px){
  .eq-controls{flex:auto}
  .eq-line{flex:1 1 320px;justify-content:flex-start}
  .eq-alternates{flex:1 1 195px}
}
.eq-current{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.eq-current small{text-wrap:balance}
.eq-current button{color:var(--mint);padding:5px 10px}
.eq-history{margin:0 0 22px}
.eq-effect{max-width:54em;font-size:16px;line-height:1.75;text-wrap:balance;color:var(--copy)}
.eq-walk{margin-top:10px}
.eq-walk-head{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:16px}
.eq-walk-head small{display:flex;align-items:center;gap:6px}
.eq-walk-head :is(i,b){border-radius:3px;width:10px;height:10px;background:var(--player)}
.eq-walk-head b{background:var(--fg)}
.eq-walk-track{display:grid;grid-template-columns:repeat(var(--steps),minmax(0,1fr));gap:8px;margin:10px 0}
.spectrum .eq-walk-track button{min-width:0;padding:10px 12px;line-height:1.55;text-align:left;color:var(--copy);font-size:14px}
.spectrum .eq-walk-track button[aria-pressed=true]{color:var(--fg);border-color:var(--player);background:color-mix(in srgb,var(--player) 10%,var(--well))}
@media(prefers-reduced-motion:no-preference){
  .eq-walk-track button{transition:background-color .2s ease,border-color .2s ease,color .2s ease}
}
.eq-step-meter{position:relative;display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:5px;isolation:isolate}
.eq-step-meter:before{content:'';width:100%;height:6px;border-radius:3px;background:#3d4e66}
.eq-step-meter strong{width:49px;flex-shrink:0;text-align:right;white-space:nowrap;font:600 14px/1.4 var(--code)}
.eq-step-meter i,.eq-step-meter b{position:absolute;left:0;width:calc((100% - 57px)*var(--pct));height:6px;border-radius:3px;background:var(--player)}
.eq-step-meter b{background:var(--fg)}
.eq-step-meter:has(i) strong{color:var(--player)}
@container equity (max-width:700px){
  .eq-walk-track{grid-template-columns:repeat(2,minmax(0,1fr))}
  .eq-walk-track button:nth-child(3):last-child{grid-column:1/-1}
}
@container equity (max-width:400px){
  .spectrum .eq-walk-track button{font-size:13px;padding:7px}
  .eq-step-meter strong{font-size:13px}
  .eq-walk-track{gap:6px}
}
.eq-notice:not(:empty){color:var(--coral);font-size:14px;margin:0 0 20px}
.eq-insight{
  max-width:56em;
  margin:22px 0 0;
  padding:0 0 0 14px;
  border-left:3px solid var(--mint);
  line-height:1.75;
  font-size:16px;
  text-wrap:pretty;
}
.eq-line .mini{gap:4px}
.eq-line .mini span{
  display:grid;
  place-items:center;
  font:700 19px/1.4 Georgia,serif;
  background:var(--card);
  border:1px solid var(--line);
  border-radius:6px;
  transform:none;
  width:42px;
  height:56px;
  box-shadow:0 2px var(--muted);
}
.eq-line .mini span:nth-child(4){margin-left:8px}
.eq-alternates{gap:5px}
.eq-alternates span{width:100%;font-size:14px;color:var(--dim)}
.eq-alternates button{padding:5px 9px}
.spectrum-layout{
  display:grid;
  grid-template-columns:minmax(0,1.36fr) minmax(350px,1fr);
  align-items:start;
  gap:clamp(24px,4cqi,46px);
}
.eq-toggle,.eq-sides{gap:4px;background:var(--paper);padding:4px;border-radius:11px}
.eq-toggle{width:max-content;max-width:100%}
.spectrum :is(.eq-toggle,.eq-sides) button{border:none;padding:6px 14px;background:transparent;color:var(--dim)}
.spectrum :is(.eq-toggle,.eq-sides) button[aria-pressed=true]{
  color:var(--side,var(--mint));
  background:color-mix(in srgb,var(--side,var(--mint)) 16%,var(--well));
}
.eq-legend{margin:20px 0 8px;gap:10px 18px}
.eq-graph{scroll-margin-top:70px}
.eq-legend b{display:flex;align-items:center;gap:7px;font-size:15px;color:var(--side)}
.eq-legend b:before{content:"";width:10px;height:10px;border-radius:50%;background:var(--side)}
.eq-graph canvas{display:block;width:100%;height:clamp(246px,30cqi,330px);cursor:crosshair}
.cursor-tip{padding:8px 0;text-align:center}
.eq-graph label{display:flex;align-items:center;gap:12px;font-weight:600;margin:14px 0 4px}
.eq-graph input{min-width:0;flex:1}
.eq-graph output{width:4ch;text-align:right;color:var(--mint)}
.tail-panel{display:grid;gap:4px;margin-top:10px}
.tail-panel>div{display:grid;align-items:center;grid-template-columns:4.5ch 1fr 6.5ch;gap:10px;color:var(--side);font-size:15px}
.tail-panel b{text-align:right}
.tail{height:8px;border-radius:6px;background:var(--line);overflow:hidden}
.tail i{display:block;height:100%;border-radius:6px;background:var(--side)}
.eq-picker{min-width:0}
.eq-head{justify-content:space-between}
.eq-cells{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:2px;margin:14px 0;container-type:inline-size}
.spectrum .eq-cells button{
  position:relative;
  min-width:0;
  padding:0;
  aspect-ratio:1;
  font:600 clamp(11px,3.12cqi,14px)/1 Arial,sans-serif;
  white-space:nowrap;
  border:none;
  border-radius:4px;
  color:var(--fg);
  background:color-mix(in srgb,var(--side) var(--strength),var(--well));
}
.eq-cells button:enabled:after{position:absolute;content:"";bottom:0;left:0;width:var(--reach);height:2px;background:var(--side);border-radius:0 0 4px 4px}
.spectrum .eq-cells button:disabled{background:var(--paper);color:var(--dim);font-weight:400}
.spectrum .eq-cells button:disabled[aria-pressed=true]{
  color:var(--side);
  outline:1px dashed currentColor;
  outline-offset:-1px;
}
@container (max-width:330px){
  .spectrum .eq-cells button{font-weight:500;letter-spacing:-.5px}
}
.spectrum .eq-cells button:enabled:is([aria-pressed=true],:hover){
  background:var(--side);
  color:var(--on-accent);
  outline:1px solid var(--side);
}
.eq-detail{padding-top:24px;margin:26px 0;border-top:1px solid var(--line)}
.eq-detail>strong{display:block;font-size:19px;margin-bottom:4px}
.eq-hands{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:18px}
.eq-class strong,.eq-class b,.combos b{color:var(--side)}
.eq-class{gap:4px 14px}
.combos:not(:empty){margin-top:10px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.spectrum .combos button{font:500 15px/1.5 var(--code);padding:7px 9px}
.spectrum [data-return]{display:none;color:var(--mint);margin-top:20px}
@container equity (max-width:800px){
  .spectrum-layout,.eq-hands{grid-template-columns:minmax(0,1fr)}
  .eq-cells{max-width:540px}
  .eq-picker{width:min(100%,540px);margin:auto}
  .eq-graph{border-bottom:1px solid var(--line);padding-bottom:20px}
  .eq-controls{width:100%}
  .eq-controls label{flex:1 1 auto}
  .spectrum [data-return]{display:inline-block}
}
@container equity (max-width:480px){
  .eq-controls label{flex-basis:100%}
  .eq-top{gap:14px;padding-bottom:16px;margin-bottom:18px}
  .eq-line{gap:12px}
  .eq-alternates{gap:6px}
  .eq-toggle{width:100%}
  .spectrum .eq-toggle button{flex:1;padding:8px 3px}
  .eq-legend{margin-top:14px}
  .eq-cells{gap:1px}
  .eq-graph label{gap:6px}
  .spectrum .combos button{font-size:14px;padding:8px 6px}
}
@media(max-width:420px){
  .spectrum{padding:14px 0;border-inline:none;border-radius:0}
}
${dealStyle}
`;
