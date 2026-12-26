import {prizeRanks,prizeSeats} from './button-prize-study.js';

const selectors=[...prizeSeats,...prizeRanks].map(value=>
  `.button-prize input[value="${value}"]:not(:checked)~.bp-results .bp-${value}`
);

export const buttonPrizeStyle=`
.button-prize{--bp-fold:var(--fold-light);--bp-jam:var(--jam-light)}
@supports(color:light-dark(black,white)){
  .button-prize{--bp-fold:light-dark(#6b6159,var(--fold-light));--bp-jam:light-dark(#7135a9,var(--jam-light))}
}
.button-prize figcaption{margin:0}
.button-prize :is(label,summary){-webkit-tap-highlight-color:transparent}
.button-prize p:first-of-type{margin:6px 0 14px;color:var(--copy)}
.button-prize>p:last-child{font-size:13px}
.button-prize .hand-choices{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px}
.button-prize .hand-choices label{min-height:44px;font-weight:600;background:var(--paper)}
.button-prize .hand-choices label:nth-of-type(-n+2){grid-column:span 3}
.button-prize .hand-choices input:checked+label{color:var(--mint);background:var(--pale)}
.bp-prompt,.bp-results{grid-column:1/-1}
.bp-prompt{margin-top:8px;font-size:14px;color:var(--copy)}
.bp-results{margin-top:10px}
.button-prize .bp-results output{display:grid;gap:15px;padding:18px;animation:none}
.bp-head,.bp-scale{display:flex;justify-content:space-between;align-items:center;color:var(--dim);font-size:14px}
.bp-head b{font-size:18px;color:var(--fg)}
.bp-row{display:grid;grid-template-columns:1fr auto minmax(98px,23%);align-items:center;gap:7px 12px}
.bp-row b{font-weight:600}
.bp-row strong,.bp-diff{font:700 21px/1.3 var(--code);text-align:right;color:var(--tone)}
.bp-row .bp-diff{font-size:18px;color:var(--fg)}
.bp-fold{--tone:var(--bp-fold)}
.bp-fold .bp-diff{color:var(--dim)}
.bp-jam{--tone:var(--bp-jam)}
.bp-track{position:relative;grid-column:1/-1;grid-row:2;display:block;height:11px;background:var(--well);border-radius:4px}
.bp-track>i{display:block;width:var(--rate);height:100%;background:var(--tone);border-radius:4px}
.bp-jam .bp-track::before{
  content:"";position:absolute;inset:0 calc(100% - max(var(--rate),var(--baseline))) 0 min(var(--rate),var(--baseline));
  border-radius:3px;background:repeating-linear-gradient(120deg,var(--tone) 0 3px,var(--well) 3px 6px);opacity:.55
}
.bp-jam .bp-track::after{content:"";position:absolute;inset:-4px auto -4px var(--baseline);border-left:2px dashed var(--fg);filter:drop-shadow(0 0 1px var(--well))}
.bp-scale{font-size:13px}
.bp-results details{padding:0 4px}
.bp-results summary{min-height:44px;display:list-item;padding:13px 0 7px;color:var(--mint);font-size:15px}
.bp-results table{border-spacing:0;width:100%;font-size:15px;text-align:right}
.bp-results tr>*{padding:8px 0;border-bottom:1px solid var(--line)}
.bp-results tr>:first-child{text-align:left}
.bp-results th{font-weight:550}
.bp-results thead,.bp-results th small{font-size:13px;color:var(--dim)}
.bp-results th small{margin:0}
.bp-results td:last-child{font-weight:650}
.button-prize .bp-results details>p{margin:8px 0}
${selectors.join(',\n')}{display:none}
@container compare (width<450px){
  .button-prize .hand-choices{gap:5px}
  .button-prize .hand-choices label{font-size:15px}
  .button-prize .bp-results output{gap:14px;padding:14px 12px}
  .bp-head,.bp-results table{font-size:14px}
  .bp-head b{font-size:16px}
  .bp-row{grid-template-columns:1fr auto 94px;gap:5px 8px;font-size:15px}
  .bp-row strong{font-size:19px}
  .bp-row .bp-diff{font-size:17px}
  .bp-results details{padding:0}
}
@container compare (width<320px){
  .button-prize .hand-choices{gap:4px}
  .button-prize .hand-choices label{font-size:14px}
  .button-prize .bp-results output{padding:14px 8px}
  .bp-head,.bp-results table,.bp-scale{font-size:13px}
  .bp-head b,.bp-row .bp-diff{font-size:15px}
  .bp-row{grid-template-columns:1fr auto 75px;font-size:14px}
  .bp-row strong{font-size:17px}
  .bp-scale{font-size:12px}
  .bp-results summary{font-size:14px}
}
`;
