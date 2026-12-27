import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {withSqueezeStudy} from './field-squeeze-evidence.js';

// SB acts after the flat. BB has yet to act, so these are entry ranges only.
export function tables(ids){
  return ids.map(id=>{
    const n=nodes[id],caller=nodes[n.parent],opener=nodes[caller.parent];
    const raise=n.actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
    return {id,open:opener.actor,flat:caller.actor,depth:n.depth,raise};
  });
}
export function lesson(slug,holding,spots,tags,body){
  const focus=handClass(holding),depths=new Set(spots.map(s=>s.depth+'bb'));
  return withSqueezeStudy({
    id:'squeeze-small-'+slug,focus,holding,nodeIds:spots.map(s=>s.id),
    tags:['翻前','Chip EV','小盲','擠壓','squeeze',focus,...depths,...tags],...body
  });
}
