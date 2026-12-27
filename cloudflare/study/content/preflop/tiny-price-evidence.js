import {handClass} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {openId} from './short-return-evidence.js';

export const push=(s,h)=>gap(s.id,h,'RAI','F');
export const flat=(s,h)=>gap(s.id,h,'C','F');
export const difference=(s,h)=>gap(s.id,h,'RAI','C');
export const jamRate=s=>rate(s.id,'RAI');
export function tiny(slug,holding,spots,tags,body){
  const focus=handClass(holding);
  const call=spots.find(s=>s.reply===(body.replayFrom??spots[0].reply));
  return {
    id:'tiny-price-'+slug,holding,focus,
    tags:[...new Set(['翻前','Chip EV','3bet jam',focus,...spots.flatMap(s=>[s.depth+'bb',s.opener,s.seat]),...tags])],
    nodeIds:[...new Set(spots.flatMap(s=>[s.reply,s.id,openId(s)]))],
    ...(call&&{jamStudy:'jam/'+call.slug+'/'+focus}),
    ...body
  };
}
