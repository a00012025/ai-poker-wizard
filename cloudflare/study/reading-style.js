import {openingStagesStyle} from './opening-stages-style.js';
import {growthStyle} from './growth-style.js';
import {potStyle} from './pot-style.js';
import {riverStyle} from './river-style.js';
import {familyTurnStyle} from './family-turn-guide-style.js';
import {boardLessonStyle} from './board-lesson-style.js';
import {blindStyle} from './blind-style.js';
import {handCompareStyle} from './hand-compare-style.js';
import {impactStyle} from './turn-card-style.js';
import {suitMixStyle} from './suit-mixture-style.js';
import {denialStyle} from './denial-style.js';
import {replyPairStyle} from './reply-pair-style.js';
import {rangeSwapStyle} from './range-swap-style.js';
import {openingPairStyle} from './opening-pair-style.js';
import {jamShiftStyle} from './jam-shift-style.js';
import {threeWayStyle} from './three-way-style.js';
import {buttonPrizeStyle} from './button-prize-style.js';
import {openingOverlapStyle} from './opening-overlap-style.js';
import {openingStyle} from './opening-style.js';
export const readingStyle=growthStyle+potStyle+riverStyle+boardLessonStyle+familyTurnStyle+`
.reader{
  display:grid;
  grid-template-columns:minmax(200px,252px) minmax(0,724px);
  column-gap:7%;
  padding-top:42px;
  align-items:start;
}
.chapter-column{align-self:stretch;min-width:0}
.lesson-nav{position:sticky;top:24px;min-width:0}
.lesson-nav .back{padding:0 8px;min-height:38px}
.lesson-nav ol{margin-top:8px}
@media (max-height:760px){.lesson-nav{position:static}}
.lesson-nav li>*{display:flex;align-items:baseline;padding:11px 9px;gap:10px;font-size:15px;font-weight:500;line-height:1.55;color:var(--dim);border-radius:9px;text-wrap:pretty}
.lesson-nav li>*>span{flex:none;white-space:nowrap;font:600 14px/1.55 var(--code)}
.lesson-nav li>a:hover{color:var(--mint);background:var(--paper)}
.lesson-nav [aria-current]{background:var(--pale);color:var(--mint);font-weight:700}
.reading-column{min-width:0;font-size:18px}
.reading-index{font-size:15px;font-weight:650;color:var(--mint);padding:5px 0}
.unit-position{margin-left:14px;padding-left:14px;border-left:1px solid var(--line);color:var(--dim);font-weight:500;font-variant-numeric:tabular-nums}
.passage{scroll-margin-top:88px}
.case-section{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--mint);line-height:1.65;padding:14px 0}
.case-section svg{flex:none}
.case-section:hover{text-decoration:underline}
.case-back{color:var(--copy);font-size:15px;text-wrap:pretty}
.case-back:hover{color:var(--mint);text-decoration:underline}
.case-index{margin-top:26px;border-top:1px solid var(--stroke)}
.case-index summary{display:flex;gap:12px;align-items:center;padding-block:18px;color:var(--mint);cursor:pointer;font-weight:600}
.case-index summary span{color:var(--dim);font:500 15px var(--code)}
.case-index summary svg,.case-row svg{flex:none;margin-left:auto}
.case-index[open] summary svg{transform:rotate(180deg)}
.case-row{display:flex;align-items:center;gap:12px;line-height:1.6;padding:14px 4px;border-top:1px solid var(--line);color:var(--copy)}
.case-row:hover{color:var(--mint)}
.reading-title h1{margin:8px 0 20px;line-height:1.38}
.reading-column :is(.reading-title,.passage,.lead-in,.transfer,.takeaway)>p{line-height:1.96;margin:16px 0;color:var(--copy)}
.reading-title>p{font-size:19px}
.example-table{margin-block:26px}
.lead-in,.passage,.transfer{margin:46px 0}
.lab{margin:28px 0;background:var(--paper);border-radius:14px;padding:clamp(16px,3vw,30px)}
.lab label{display:block;margin:16px 0}
.lab input{display:block;width:100%;margin:16px 0}
.lab output{font-variant-numeric:tabular-nums;font-size:18px}
.lead-in h2,.transfer h2{font-size:21px;color:var(--mint);line-height:1.65}
.passage h2{font-size:clamp(22px,2.1vw,26px);line-height:1.55;margin-bottom:15px}
.chart{padding:24px 26px;margin:26px 0 24px;background:var(--paper);border-radius:14px;font-size:16px;container-type:inline-size;break-inside:avoid}
.chart figcaption{font-size:17px;font-weight:680;margin-bottom:19px;line-height:1.6;text-wrap:pretty}
.bar-row{display:grid;align-items:center;grid-template-columns:minmax(98px,29%) minmax(0,1fr) max-content;column-gap:16px;grid-template-areas:"name bar value";margin:14px 0}
.bar-row:last-child{margin-bottom:2px}
.bar-row>span:first-child{grid-area:name;font-weight:550;line-height:1.55}
.reader a.hand-source{color:inherit;text-decoration:underline dotted var(--dim);text-underline-offset:.23em}
.reader a.hand-source:is(:hover,:focus-visible){color:var(--mint);text-decoration:underline}
.lesson-comparison td .hand-source::after{content:"";position:absolute;inset:0;z-index:1}
.lesson-comparison th .hand-source{display:block;margin-block:-6px;padding-block:6px}
.bar-row strong{grid-area:value;text-align:right;white-space:nowrap;font-size:16px;font-variant-numeric:tabular-nums;min-width:var(--w,7ch)}
.track{grid-area:bar;position:relative;display:block;height:11px;border-radius:3px;background:var(--surface)}
.track b,.track i{position:absolute;display:block;border-radius:3px;inset-block:0}
.track b{box-shadow:inset 0 1px 0 #ffffff21}
.track i{width:1px;background:var(--dim);inset-block:-3px}
.chart-note{margin-top:20px;padding-top:16px;border-top:1px solid var(--stroke);line-height:1.8;font-size:16px;color:var(--copy)}
.chart-note b{font-weight:650}
@container (max-width:490px){
  .bar-row{grid-template-columns:minmax(0,1fr) auto;gap:7px 8px;grid-template-areas:"name value" "bar bar";margin:16px 0}
  .bar-row strong,.bar-row>span:first-child{font-size:15px}
  .track{height:8px}
}
${openingStyle}
${openingStagesStyle}
${openingPairStyle}
${openingOverlapStyle}
${jamShiftStyle}
${handCompareStyle}
${threeWayStyle}
${buttonPrizeStyle}
${rangeSwapStyle}
${replyPairStyle}
${denialStyle}
${suitMixStyle}
${impactStyle}
${blindStyle}
.takeaway{padding:22px 26px;border-radius:14px;background:var(--pale)}
.takeaway h2{font-size:16px;color:var(--mint)}
.reader .takeaway>p{font-weight:580;margin:8px 0 0}
.lesson-video{margin-top:22px;padding:18px 22px;border:1px solid var(--stroke);border-radius:14px;background:var(--paper)}
.lesson-video h2{font-size:19px;line-height:1.5;color:var(--gold)}
.lesson-video p{margin-top:8px;font-size:17px}
.lesson-video a{display:inline-block;padding:10px 0;color:var(--mint);font-size:15px;font-variant-numeric:tabular-nums}
.lesson-video a:hover{text-decoration:underline;text-underline-offset:4px}
.lesson-video a span{white-space:nowrap}
.lesson-video small{display:block;color:var(--dim);font-size:14px}
.lesson-origin{padding-top:24px;color:var(--dim);font-size:14px}
.lesson-origin a{color:var(--mint)}
#data{margin-top:24px}
.support{border-top:1px solid var(--line)}
.support:last-child{border-bottom:1px solid var(--line)}
.support>summary{display:flex;align-items:center;gap:12px;list-style:none;padding:16px 0;font-size:16px;color:var(--mint)}
.support>summary::-webkit-details-marker{display:none}
.support>summary svg:last-child{margin-left:auto}
.support[open]>summary svg:last-child{transform:rotate(180deg)}
.support>div{font-size:16px;margin-bottom:24px}
.onward{margin-top:36px}
.next-read{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px 24px;color:var(--on-accent);background:var(--mint);border-radius:12px;line-height:1.6;font-size:19px;font-weight:650}
.next-read small{color:#3c2a12;display:block;font-size:14px;margin-bottom:4px}
.next-read:hover{background:var(--gold);color:var(--on-accent)}
.return-row{display:flex;justify-content:space-between;margin:10px 0 30px}
.return-row a{font-size:15px}
.related-reading h2{font-size:18px;margin-bottom:10px}
.see-also{display:grid;grid-template-columns:8em minmax(0,1fr) auto;gap:12px;align-items:center;padding:14px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.6;color:var(--mint)}
.see-also small{color:var(--dim);font-size:14px}
.next-read>span,.see-also>span{text-wrap:balance}
@media(max-width:600px){
  .see-also{grid-template-columns:minmax(0,1fr) auto;row-gap:4px}
  .see-also>svg{grid-column:2;grid-row:1/3}
}
@media(min-width:981px){
  .reader #data,.reader .onward{grid-column:2}
  .reader #data:has(.support[open]){grid-column:1/-1}
}
@media(max-width:980px){
  body:has(.reader) .breadcrumb{display:none}
  .reader{display:block;padding-top:18px;max-width:724px;margin:auto}
  .lesson-nav{position:static;margin-bottom:18px}
  .lesson-nav .back{padding:0}
  .lesson-nav ol{display:none}
  .reading-index{font-size:14px;color:var(--dim);line-height:1.6;text-wrap:pretty}
}
@media(max-width:640px){
  .reading-column{font-size:17px}
  .reading-title>p{font-size:17px}
  .reading-title h1{margin:5px 0 14px}
  .lead-in,.passage,.transfer{margin:32px 0}
  .lead-in h2,.transfer h2{font-size:19px}
  .reading-column :is(.reading-title,.passage,.lead-in,.transfer,.takeaway)>p{line-height:1.88;margin-block:13px}
  .lesson-nav{margin-bottom:8px}
  .chart,.takeaway{padding:18px 16px}
  .chart-note{font-size:15px}
  .next-read{font-size:17px;padding:16px}
  .lesson-origin{font-size:14px}
}
`;
