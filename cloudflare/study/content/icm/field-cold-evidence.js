import nodes from '../../data.js';
import {handClass,handFrequency} from '../../hand-classes.js';
import {comboWeight} from '../../third-weights.js';
import {pair} from '../../pressure-pair.js';
import {fieldTable} from './blind-field-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {pairedMass} from './paired-ranges.js';
import {equity,freq,gain,jamCode,rows} from '../pko/field-follow-evidence.js';

export {step,ev,combos,equity,rows,total,freq,gain,jamCode,jamMass,jamRate} from '../pko/field-follow-evidence.js';

export const parent=id=>nodes[id].parent;
export const raised=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
export const push=(id,h)=>freq(jamCode(id))(id,h);
export const small=(id,h)=>freq(raised(id))(id,h);
export const value=(id,h)=>gain(jamCode(id))(id,h);
export const edge=(id,h)=>gain(jamCode(id),raised(id))(id,h);
export const pressure=(id,seat)=>{
  const n=nodes[id],j=n.positions.indexOf(seat??nodes[parent(parent(id))].actor);
  return percent(pair(fieldTable(id),n.positions.indexOf(n.actor),j).rp);
};
export const coldSlots=tables=>tables.flatMap(t=>['SB','BB'].map(s=>'fu-'+t+'-cold-'+s));
export const blinds=tables=>tables.map(t=>'od-'+t+'-CO-BTN');
export const stages=['250 人','180 人','160 人'];
export const seats=stages.flatMap(p=>[p+' 小盲',p+' 大盲']);

const weights=(id,action)=>{
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===action);
  return h=>comboWeight(h,n.hands[h],i);
};

// The opener and the reraiser are separate seats. Never multiply two
// unblocked percentages when evaluating the chance that either holds a hand.
export function either(id,action,hole,hands){
  const first=weights(parent(id),'R2'),second=weights(id,action);
  const other=read=>h=>hands.includes(h)?0:read(h);
  return percent(1-pairedMass(hole,other(first),other(second))/pairedMass(hole,first,second));
}

// Compare two opponents after a blind jams. Condition on the CO open and
// the BTN 3bet. Keep their complete original range in the denominator even
// if a very low-weight hand has no published response. Other seats omitted.
export function againstJam(table,button,holes){
  const step=tail=>'reprice-'+table+'-'+tail;
  const blind=step('SB-BB'),co=[step('SB-CO'),step('BB-CO')],btn=[step('SB-BTN'),step('BB-BTN')];
  function compute(id,hero){
    const pos=btn.indexOf(id),holding=holes[hero];
    const response=(key,action)=>{
      const n=nodes[key],i=n.actions.findIndex(a=>a.code===action);
      if(i<0)throw Error('No '+action+' at '+key);
      return h=>handFrequency(h,n.hands[h])?.[i];
    };
    const code=raised(button),first=weights(parent(button),'R2'),second=weights(button,code);
    const left=response(co[pos],'F'),right=response(id,'F'),call=response(id,'C');
    const mass=(a,b)=>pairedMass(holding,a,b);
    const total=mass(first,second);
    const both=(unknown,selection)=>mass(h=>first(h)*(left(h)??unknown),
      h=>!selection||h===selection?second(h)*(right(h)??unknown):0);
    const passed=h=>first(h)*(left(h)??0);
    const kept=h=>second(h)*(call(h)??0);
    const equityByHand=new Map(versus(button,hero,code).kept.map(t=>[t.name,t.eq]));
    const seen=mass(passed,kept);
    const won=mass(passed,h=>kept(h)*(equityByHand.get(h)??0));
    if(!(total>0&&seen>0))throw Error('Missing call range '+id+' '+hero);
    return {low:percent(both(0)/total),high:percent(both(1)/total),
      equity:percent(won/seen),ato:+(100*both(0,'ATo')/total).toFixed(3)};
  }
  const cache=new Map();
  const read=metric=>(id,h)=>{
    const key=id+' '+h;
    if(!cache.has(key))cache.set(key,compute(id,h));
    return cache.get(key)[metric];
  };
  const labels=['小盲推','大盲推'];
  const bounds=()=>btn.flatMap((id,i)=>Object.keys(holes).flatMap(h=>
    [['下限','low'],['上限','high']].map(([label,attr])=>[labels[i]+' '+h+' '+label,read(attr)(id,h)])));
  return {blind,co,btn,labels,bounds,read};
}

export const premiums=['AA','KK','QQ','AKs','AKo'];
export const buttonEquity=(button,hands)=>rows(button,stages,hands,(id,h)=>equity(raised(id))(id,h));
export const heavy=(button,holes)=>rows(button,stages,Object.keys(holes),(id,h)=>
  either(id,raised(id),holes[h],premiums));

export function cold(slug,holding,ids,tags,body){
  const {other=[],villain='SB',...lesson}=body;
  const id=ids[0],n=nodes[id],{track,remaining}=fieldTable(id),focus=handClass(holding);
  return {
    id:'field-cold-'+slug,holding,focus,
    nodeIds:[...new Set([...ids,...ids.map(parent),...other])],
    tags:[...new Set(['千人賽','翻前','ICM','3bet','4bet','SB','BB',focus,...tags])],
    pressurePreset:{track,remaining,hero:n.positions.indexOf(n.actor),villain:n.positions.indexOf(villain)},
    ...lesson,
  };
}
