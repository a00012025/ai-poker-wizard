import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {seatOrder} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {percent} from '../core/defence-ranges.js';
import {withSqueezeStudy} from './field-squeeze-evidence.js';
import {holdingShares} from './joint-folds.js';

// Each table is identified by the opener and the first caller. All later seats
// fold up to BB. Two older samples use complete action histories for their ID.
export function table(depth,open,flat){
  let id;
  if(depth===30)id='sq30-'+open+'-'+flat+'-BB';
  else if([80,100].includes(depth)&&open==='LJ'&&flat==='SB')id='x-MTTGeneral-'+depth+'.0-F-F-R2.3-F-F-F-C';
  else id='br-d'+depth+'-'+open+'-'+flat+'-2-C'+'-F'.repeat(seatOrder.indexOf('SB')-seatOrder.indexOf(flat));
  const raise=nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
  return {id,open,flat,depth,raise};
}

export function rows(tables,read){
  const vary=key=>tables.some(t=>t[key]!==tables[0][key]);
  const depth=vary('depth'),opener=vary('open'),caller=vary('flat');
  return tables.map(t=>{
    const label=[depth&&t.depth+'bb',opener&&t.open+' 開',caller&&t.flat+' 跟'].filter(Boolean);
    return [label.join(' '),read(t)];
  });
}

export const raiseEdge=({id,raise},hand)=>gap(id,hand,raise,'C');
export const jamEdge=({id},hand)=>gap(id,hand,'RAI','C');
export function share({id},hero,hands,seat='either'){
  return percent(holdingShares(nodes[id].parent,hero,h=>hands.includes(h))[seat]);
}

export function lesson(slug,holding,tables,tags,body){
  const focus=handClass(holding);
  return withSqueezeStudy({
    id:'squeeze-big-'+slug,holding,focus,nodeIds:tables.map(t=>t.id),
    tags:[...new Set(['翻前','Chip EV','BB','擠壓','squeeze',focus,...tables.map(t=>t.depth+'bb'),...tags])],
    ...body,
  });
}
