import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {jamScenario,selectJam} from '../../jam-pressure.js';
import {pairIds} from '../../preflop-index.js';
import {percent,versus} from '../core/defence-ranges.js';
import {against,ev} from './jam-early-evidence.js';

export const jams=(d,opener,...seats)=>seats.map(seat=>selectJam(d,opener,seat));
export const openId=s=>nodes[s.id].parent;
export const tag=(name,rows)=>rows.map(([label,v])=>[name+' '+label,v]);
export const smallAces=[...'98765432'].flatMap(k=>['A'+k+'s','A'+k+'o']);
export const bigAces=['AKs','AKo','AQs','AQo','AJs','AJo'];
export function shoved(s,hero,hands){
  const {kept}=against(s,hero);
  return +kept.reduce((sum,r)=>sum+(hands.includes(r.name)?r.w:0),0).toFixed(3);
}

// Reveal the quantities that actually vary. A single row can still need
// both seats when comparing two entirely different opening positions.
export function compare(spots,hands,read=ev){
  const vary=['depth','opener','seat'].filter(k=>spots.some(s=>s[k]!==spots[0][k]));
  return spots.flatMap(s=>hands.map(h=>{
    const parts=vary.map(k=>k==='depth'?s.depth+'bb':s[k]);
    if(hands.length>1||!parts.length)parts.push(h);
    return [parts.join(' '),read(s,h)];
  }));
}

export function closed(s,h){
  const {price,call,pot,delta}=jamScenario(s,h);
  return {price:percent(price),equity:percent((call+delta)/pot)};
}

export function facingJam(key,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'short-return-'+key,focus,holding,jamStudy:'jam/'+spots[0].slug+'/'+focus,
    tags:[...new Set(['翻前','Chip EV','3bet jam',focus,...spots.flatMap(s=>[s.depth+'bb',s.opener,s.seat]),...tags])],
    nodeIds:[...new Set(spots.flatMap(s=>[s.reply,s.id,openId(s)]))],
    ...body
  };
}

export function raised(depth,opener,...seats){
  return seats.map(seat=>{
    const pair=level=>pairIds(depth,opener,seat,level);
    const [reply]=pair('3'),n=nodes[reply],id=n.parent;
    const three=n.line[0].split('-').filter(c=>c.startsWith('R'))[1];
    const last=pair('4jam').find(k=>nodes[k].parent===reply);
    return {depth,opener,seat,id,reply,last,three};
  });
}

export const versusThree=(s,h)=>versus(s.id,h,s.three);
export function facingRaise(key,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'short-return-'+key,focus,holding,
    tags:[...new Set(['翻前','Chip EV','3bet','4bet',focus,...spots.flatMap(s=>[s.depth+'bb',s.opener,s.seat]),...tags])],
    nodeIds:[...new Set(spots.flatMap(s=>[s.reply,s.id,openId(s),s.last].filter(Boolean)))],
    ...body
  };
}
