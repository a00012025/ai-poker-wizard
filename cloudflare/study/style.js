import {figureStyle} from './figure-style.js';
import {journeyStyle} from './journey-style.js';
import {tableStyle} from './table-style.js';
import {readingStyle} from './reading-style.js';
import {layout} from './layout.js';
import {spectrumStyle} from './spectrum-style.js';
import {compareStyle} from './compare-style.js';

export const css=layout+`
.eyebrow{font-size:15px;font-weight:650;color:var(--mint)}
.quiet{padding:24px 0;color:var(--dim)}
.atlas{padding-top:16px}
.atlas>p,.hub>p{margin:12px 0 22px;max-width:45em;font-size:17px;line-height:1.85;color:var(--dim)}
.atlas>details{margin:12px 0 22px;max-width:760px;color:var(--dim)}
.atlas summary{color:var(--mint);cursor:pointer;margin-bottom:10px}
.atlas details p,.atlas>h2{margin-top:18px}
.filters,.controls,.choose,.branches,.ai-share{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.filters{align-items:end}
.filters label,.controls label{font-size:14px;color:var(--dim);min-width:0}
.filters select,.filters input,.controls select,#range-view label select{
  display:block;color:var(--fg);background:white;font-size:16px;padding:10px 12px;border:1px solid #bfccdf;
  border-radius:8px;max-width:100%;min-height:44px;
}
.controls label select,.filters label select,#range-view label select{width:100%;margin-top:4px}
.filters label,.controls label{flex:auto}
.filters input{flex:1}
.search-filters{margin:24px 0}
.ai-share{margin:20px 0 14px;font-size:14px;gap:8px;color:var(--dim)}
.ai-share button,.ai-share a{color:var(--dim);font-size:14px;padding:8px 10px;font-weight:500;border:1px solid var(--line);border-radius:7px;background:white}
.ai-share button:hover,.ai-share a:hover{color:var(--mint);border-color:var(--mint)}
.ai-share textarea{display:block;width:100%;min-height:8em}
.ai-share button[data-copy]{color:var(--mint)}
.lab{margin:28px 0;background:var(--paper);border-radius:14px;padding:clamp(16px,3vw,30px)}
.lab label{display:block;margin:16px 0}
.lab input{display:block;width:100%;margin:16px 0}
.lab output{font-variant-numeric:tabular-nums;font-size:18px}
.mini{display:flex;align-items:center;justify-content:center;gap:6px}
.mini span{background:white;border:1px solid #c6d2e8;border-radius:6px;box-shadow:0 2px 0 #c7d1e3;font:700 23px/1.3 Georgia,serif;width:55px;height:74px;display:grid;place-items:center}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px;margin-top:28px}
.tiles a{display:grid;gap:22px;align-content:start;border:1px solid var(--line);border-radius:12px;padding:20px;background:color-mix(in srgb,var(--tint) 4%,white)}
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
.deal button{width:56px;height:74px;font:bold 23px Georgia}
.deal [aria-pressed=true]{outline:2px solid var(--mint);outline-offset:3px;transform:translateY(-3px)}
.deck{display:grid;gap:4px;grid-template-columns:repeat(13,minmax(0,1fr));margin-top:10px;container-type:inline-size}
.deck button{min-width:0;padding:0;font:bold clamp(11px,3.35cqi,18px)/1 Georgia;border-radius:4px;height:clamp(38px,4vw,48px)}
.deck button:hover{border-color:var(--mint);background:var(--pale)}
.deck button:disabled{opacity:.28}
.ink-s{color:#142544}.ink-h{color:#bf2445}.ink-d{color:#205fc4}.ink-c{color:#007654}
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
  .ai-share{gap:5px}
  .ai-share button,.ai-share a{font-size:13px;padding:8px}
  .search-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
  .search-filters input{grid-column:1/-1}
  .search-filters select{padding-inline:4px}
  .atlas>p{font-size:16px}
  .tiles a{gap:18px}
  .deck{gap:2px}
  .mini span{width:44px;height:62px;font-size:20px}
  .atlas>.filters label:first-child{flex-basis:100%}
}
.move.secondary{border-color:var(--move);color:var(--move);background:white}
.move.secondary:hover:not(:disabled),.move.secondary[aria-pressed=true]{background:var(--move);border-color:var(--move);color:white}
.single-spot{max-width:980px;margin:auto}
.single-spot .table-toggle>summary{font-size:15px;padding:12px 0;color:var(--mint)}
`+spectrumStyle+compareStyle+tableStyle+readingStyle+figureStyle+journeyStyle;
