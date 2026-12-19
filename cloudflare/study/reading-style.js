import {actionColors} from './action-colors.js';
export const readingStyle=`
.reader{
  display:grid;
  grid-template-columns:minmax(200px,252px) minmax(0,724px);
  column-gap:7%;
  padding-top:42px;
  align-items:start;
}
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
.reading-title h1{margin:8px 0 20px;line-height:1.38}
.reading-column :is(.reading-title,.passage,.lead-in,.transfer,.takeaway)>p{line-height:1.96;margin:16px 0;color:#233957}
.reading-title>p{font-size:19px}
.example-table{margin-block:26px}
.lead-in,.passage,.transfer{margin:46px 0}
.lead-in h2,.transfer h2{font-size:21px;color:var(--mint);line-height:1.65;text-wrap:pretty}
.passage h2{font-size:clamp(22px,2.1vw,26px);line-height:1.55;margin-bottom:15px}
.chart{padding:24px 26px;margin:26px 0 24px;background:#f5f7fc;border-radius:14px;font-size:16px;container-type:inline-size;break-inside:avoid}
.chart figcaption{font-size:17px;font-weight:680;margin-bottom:19px;line-height:1.6;text-wrap:pretty}
.bar-row{display:grid;align-items:center;grid-template-columns:minmax(98px,29%) minmax(0,1fr) max-content;column-gap:16px;grid-template-areas:"name bar value";margin:14px 0}
.bar-row:last-child{margin-bottom:2px}
.bar-row>span:first-child{grid-area:name;font-weight:550;line-height:1.55}
.bar-row strong{grid-area:value;text-align:right;white-space:nowrap;font-size:16px;font-variant-numeric:tabular-nums;min-width:var(--w,7ch)}
.track{grid-area:bar;position:relative;display:block;height:10px;border-radius:3px;background:#e0e6f1}
.track b,.track i{position:absolute;display:block;border-radius:3px;inset-block:0}
.track i{width:1px;background:#9cabc3;inset-block:-3px}
.chart-note{margin-top:20px;padding-top:16px;border-top:1px solid #d2dced;line-height:1.8;font-size:16px;color:#203654}
.chart-note b{font-weight:650}
@container (max-width:490px){
  .bar-row{grid-template-columns:minmax(0,1fr) auto;gap:7px 8px;grid-template-areas:"name value" "bar bar";margin:16px 0}
  .bar-row strong,.bar-row>span:first-child{font-size:15px}
  .track{height:8px}
}
.opening-map{container:opening/inline-size;margin-block:26px 20px;font-size:16px;max-width:530px;margin-inline:auto}
.open-positions{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-bottom:12px}
.open-positions button{min-height:40px;font-size:clamp(12px,3.7cqi,16px);font-weight:600}
.open-positions [aria-pressed=true]{background:var(--mint);color:white;border-color:var(--mint)}
.open-range{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:2px}
.open-range button{font:600 clamp(11px,3.2cqi,15px)/1 var(--code);aspect-ratio:1.12;border:none;border-radius:4px;position:relative;background:#e8edf5;color:#425879}
.open-range [data-mix=raise],.open-legend span:first-child:before{background:${actionColors.raise};color:white}
.open-range [data-mix=mixed],.open-legend span:nth-child(2):before{background:#f8d2d9;color:#79102c}
.open-range [data-mix=mixed]:after{content:'';position:absolute;bottom:0;left:0;width:var(--open);height:14%;background:${actionColors.raise};border-radius:4px}
.open-range button[aria-pressed=true]{outline:3px solid #1948cd;box-shadow:inset 0 0 0 2px white;z-index:1}
.open-range button:hover,.open-range button:focus-visible{outline:2px solid var(--mint);outline-offset:0;z-index:2}
.open-legend{display:flex;align-items:center;justify-content:center;gap:18px;margin:13px 0;font-size:14px}
.open-legend span:before{content:'';display:inline-block;width:12px;height:12px;margin-right:6px;border-radius:3px;background:#d1dbed}
.opening-map output{display:grid;font-size:16px;gap:4px;padding:14px 18px;background:var(--paper);border-radius:12px;line-height:1.7}
.opening-key{font-weight:700;color:var(--mint)}
.opening-map small{display:block;color:var(--dim);font-size:14px;margin-top:10px}
@container opening (max-width:420px){
  .open-range{gap:1px}
  .open-range button{border-radius:2px;letter-spacing:-.04em;aspect-ratio:auto;min-height:30px}
  .open-range button[aria-pressed=true]{outline-width:2px;box-shadow:inset 0 0 0 1px white}
}
.takeaway{padding:22px 26px;border-radius:14px;background:#edf3ff}
.takeaway h2{font-size:16px;color:var(--mint)}
.reader .takeaway>p{font-weight:580;margin:8px 0 0}
.lesson-origin{padding-top:24px;color:var(--dim);font-size:14px}
.lesson-origin a{color:var(--mint)}
.reader .ai-share{margin:14px 0}
#data{margin-top:24px}
.support{border-top:1px solid var(--line)}
.support:last-child{border-bottom:1px solid var(--line)}
.support>summary{display:flex;align-items:center;gap:12px;list-style:none;padding:16px 0;font-size:16px;color:var(--mint)}
.support>summary::-webkit-details-marker{display:none}
.support>summary svg:last-child{margin-left:auto}
.support[open]>summary svg:last-child{transform:rotate(180deg)}
.support>div{font-size:16px;margin-bottom:24px}
.onward{margin-top:36px}
.next-read{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px 24px;color:white;background:var(--mint);border-radius:12px;line-height:1.6;font-size:19px;font-weight:650}
.next-read small{color:#e1eaff;display:block;font-size:14px;margin-bottom:4px}
.next-read:hover{background:#163daa;color:white}
.return-row{display:flex;justify-content:space-between;margin:10px 0 30px}
.return-row a{font-size:15px}
.onward details{font-size:16px;border-top:1px solid var(--line);padding-top:16px}
.see-also{display:block;color:var(--mint);margin:10px 0}
@media(min-width:981px){
  .reader #data,.reader .onward{grid-column:2}
  .reader #data:has(.support[open]){grid-column:1/-1}
}
@media(max-width:980px){
  .reader{display:block;padding-top:18px;max-width:724px;margin:auto}
  .lesson-nav{position:static;margin-bottom:18px}
  .lesson-nav .back{padding:0}
  .lesson-nav ol{display:none}
  .reading-index{font-size:14px;color:var(--dim)}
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
