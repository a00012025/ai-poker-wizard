import {familyExplorerStyle} from './family-explorer-style.js';
import {thirdStyle} from './third-style.js';
import {jamStyle} from './jam-style.js';
import {knockoutStyle} from './knockout-style.js';
import {solutionsStyle} from './solutions-style.js';
import {figureStyle} from './figure-style.js';
import {journeyStyle} from './journey-style.js';
import {tableStyle} from './table-style.js';
import {readingStyle} from './reading-style.js';
import {layout} from './layout.js';
import {spectrumStyle} from './spectrum-style.js';
import {compareStyle} from './compare-style.js';

export const css=layout+thirdStyle+jamStyle+familyExplorerStyle+solutionsStyle+knockoutStyle+`
.atlas{padding-top:16px}
.atlas>details{margin:12px 0 22px;max-width:760px;color:var(--dim)}
.atlas summary{color:var(--mint);cursor:pointer;margin-bottom:10px}
.atlas details p,.atlas>h2{margin-top:18px}
.mini{display:flex;align-items:center;justify-content:center;gap:6px}
.mini span{background:var(--card);border:1px solid #c6d2e8;border-radius:6px;box-shadow:0 2px 0 #c7d1e3;font:700 23px/1.3 Georgia,serif;width:55px;height:74px;display:grid;place-items:center}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px;margin-top:28px}
.tiles a{display:grid;gap:22px;align-content:start;border:1px solid var(--line);border-radius:12px;padding:20px;background:color-mix(in srgb,var(--tint) 12%,var(--well))}
.tiles a:hover{border-color:var(--tint)}
.tiles small{font-size:14px;color:var(--tint);font-weight:550}
.tiles strong{font-size:17px;line-height:1.65}
.tiles .more{--tint:var(--mint);align-content:center;justify-content:center;color:var(--mint)}
.tiles .mini span{transform:rotate(calc(var(--tilt)*6deg)) translateY(calc(var(--tilt)*var(--tilt)*4px))}
.picker{display:grid;grid-template-columns:minmax(0,1.45fr) 1fr;gap:5%;padding:clamp(14px,2.5vw,28px);background:var(--paper);border-radius:16px;margin:25px 0 40px;align-items:center}
.picker small{color:var(--dim);font-size:14px;line-height:1.65}
.picker p{margin:10px 0}
.picker b{color:var(--mint)}
.deal{display:flex;gap:12px;margin:20px 0}
.deal button{background:var(--card);width:56px;height:74px;font:bold 23px Georgia}
.deal [aria-pressed=true]{outline:2px solid var(--mint);outline-offset:3px;transform:translateY(-3px)}
.deck{display:grid;gap:4px;grid-template-columns:repeat(13,minmax(0,1fr));margin-top:10px;container-type:inline-size}
.deck button{min-width:0;background:var(--card);padding:0;font:bold clamp(11px,3.35cqi,18px)/1 Georgia;border-radius:4px;height:clamp(38px,4vw,48px)}
.deck button:hover{border-color:var(--mint);background:#dbe9fc}
.deck button:disabled{opacity:.64}
@container (max-width:490px){.deck button span{display:block;word-break:break-all;max-width:1em;margin:auto;font-size:clamp(13px,4cqi,17px)}}
.choose,.branches{margin:18px 0;gap:9px}
.choose button,.branches button{padding:10px 15px}
.branches button{display:flex;align-items:center;gap:10px;border:1px solid var(--line)}
.branches button:hover{border-color:var(--mint)}
.branches .mini span{width:29px;height:38px;font-size:14px}
@media(max-width:950px){
  .picker{grid-template-columns:1fr;gap:22px}
}
@media(max-width:620px){
  .atlas>p{font-size:16px}
  .atlas>.choose:has([data-cat]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .atlas>.choose [data-cat]{padding-inline:4px}
  .tiles a{gap:18px}
  .deck{gap:2px}
  .mini span{width:44px;height:62px;font-size:20px}
  .atlas>.filters label:first-child{flex-basis:100%}
}
.move.secondary{border-color:var(--move);color:color-mix(in srgb,var(--move) 40%,white);background:var(--well)}
.move.secondary:hover:not(:disabled),.move.secondary[aria-pressed=true]{background:var(--move);border-color:var(--move);color:white}
.study-loading{display:flex;align-items:center;gap:8px;font-size:14px;line-height:1.5;color:var(--copy);padding:12px 0}
.study-loading[role=alert] button{pointer-events:auto;min-height:44px;padding:6px 10px;flex-shrink:0;font-weight:600}
.study-pin{position:sticky;bottom:max(12px,env(safe-area-inset-bottom));z-index:6;height:0;pointer-events:none}
.study-pin>.study-loading{position:absolute;bottom:0;right:0;width:max-content;max-width:100%;padding:8px 12px;border:1px solid var(--stroke);border-radius:12px;background:var(--paper);box-shadow:0 4px 14px #0004}
.study-pin>.study-loading[role=alert]{padding:6px 7px 6px 9px;gap:6px;color:var(--fg)}
.study-pin>.study-loading[role=alert] button{padding-inline:6px}
.study-pin.pin-start{top:calc(44px + env(safe-area-inset-top));bottom:auto}
.study-pin.pin-start>.study-loading{top:0;bottom:auto;transform:translateY(-58%)}
.study-loading[role=status]::before{content:'';width:12px;height:12px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%}
@media(prefers-reduced-motion:no-preference){
  .study-loading[role=status]::before{animation:study-spin .8s linear infinite}
}
@keyframes study-spin{to{transform:rotate(360deg)}}
.single-spot{max-width:980px;margin:auto}
.single-spot .table-toggle>summary{font-size:15px;padding:12px 0;color:var(--mint)}
`+spectrumStyle+compareStyle+tableStyle+readingStyle+figureStyle+journeyStyle;
