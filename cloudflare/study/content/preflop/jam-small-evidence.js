import {handClass} from '../../hand-classes.js';
import {chart,afterSetup} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {callEV,open} from '../core/rfi-evidence.js';
import {matchPrice} from './cold-field-lines.js';

export function at(pusher,depths,...seats){
  return depths.flatMap(d=>seats.map(seat=>({
    id:seat==='BB'&&d<=10?'c'+d+'-BB-'+pusher:'d'+d+'-'+pusher+'-'+seat+'-2jam',
    jam:open(d,pusher),depth:d+'bb',seat,pusher,
  })));
}

const ev=(s,h)=>callEV(s.id,h);
export const calls=(s,h)=>rate(s.id,'C',h);
export const jamRate=s=>rate(s.jam,'RAI');
export const range=(s,h)=>versus(s.jam,h,'RAI');
export const duel=(s,h,villain)=>percent(range(s,h).kept.find(t=>t.name===villain).eq);
export function jamWeight(s,h,villain,digits=3){
  const value=range(s,h).kept.find(t=>t.name===villain)?.w??0;
  return +value.toFixed(digits);
}

export function threshold(s){
  const {cost,pot}=matchPrice(s.id);
  return percent(cost/pot);
}

// The last player has a known final pot. An earlier caller may face overcalls.
export function implied(s,h){
  if(s.seat!=='BB')throw Error('Unknown final pot at '+s.id);
  const {cost,pot}=matchPrice(s.id);
  return percent((cost+ev(s,h))/pot);
}

// Distinguish only the seats or depths that vary within a figure.
export function compare(spots,hands,read=ev){
  const vary=['pusher','depth','seat'].filter(key=>spots.some(s=>s[key]!==spots[0][key]));
  return spots.flatMap(s=>hands.map(h=>{
    const label=vary.map(k=>s[k]);
    if(hands.length>1)label.push(h);
    return [label.join(' '),read(s,h)];
  }));
}

export function lesson(slug,holding,spots,tags,body,extra=[]){
  const focus=handClass(holding);
  return {
    id:'jam-small-'+slug,focus,holding,
    tags:[...new Set(['翻前','Chip EV','open jam',focus,...tags])],
    nodeIds:[...new Set([...spots.map(s=>s.id),...spots.map(s=>s.jam),...extra])],
    ...body,
  };
}

export function step(title,paragraphs,label,build,insight,unit='bb',colors=null){
  return {title,paragraphs,chart:chart(label,build,insight,colors,unit,afterSetup(paragraphs))};
}
