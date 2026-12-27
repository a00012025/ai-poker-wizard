import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {handClass} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

export const prize=' GTOW EV',points=' 個百分點';
export const equal=['t10261','t10200','t10142','t9883','t11871','t12351'];
export const near=['t10277','t10067','t10082','t9645','t12079','t12335'];
export const far=['t10275','t10260','t9704','t9997','t12046','t12265'];
const table=key=>tables.find(t=>t.id===key);

export function stages(keys,seats){
  return keys.flatMap(key=>seats.map(seat=>{
    const id=key+'-'+seat,n=nodes[id],t=table(key);
    const raise=n.actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
    const jam=n.actions.find(a=>a.jam).code;
    const label=[keys.length>1&&t.remaining+' 人',seats.length>1&&seat].filter(Boolean).join(' ');
    return {id,key,t,seat,label,raise,jam,bb:key+'-BB-'+seat};
  }));
}

export function opening(slug,holding,group,tags,body){
  const focus=handClass(holding),{t,seat,id}=group[0];
  const {refs=group.map(x=>x.bb),...text}=body;
  const nodeIds=[...group.map(x=>x.id),...refs];
  const pressure=t?{pressurePreset:{track:t.track,remaining:t.remaining,hero:nodes[id].positions.indexOf(seat),villain:7}}:{};
  return {id:'opening-stage-'+slug,focus,holding,nodeIds,...pressure,
    tags:['ICM','翻前','開池',focus,...tags],...text};
}

export const across=(group,read)=>group.map(x=>[x.label,read(x)]);
export const compare=(group,hands,read)=>group.flatMap(x=>hands.map(h=>[x.label+' '+h,read(x,h)]));
export const byHand=(hands,read)=>hands.map(h=>[h,read(h)]);
export const frequency=(x,h)=>rate(x.id,x.raise,h);
export const difference=(x,h)=>gap(x.id,h,x.raise,'F');
export const risk=(x,other='BB')=>{
  const {positions}=nodes[x.id];
  return percent(pair(x.t,positions.indexOf(x.seat),positions.indexOf(other)).rp);
};
export const called=(x,h)=>percent(versus(x.bb,h,'C').eq);
