import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {gap,handEV} from '../../frequency.js';
import {versus,percent} from '../core/defence-ranges.js';
import {holdingShares,premiumAtTable} from './joint-folds.js';
import {withSqueezeStudy} from './field-squeeze-evidence.js';

// Label by the opener, since the player who flat-called is fixed within a comparison.
export function tables(depths,flat,hero){
  return depths.flatMap(depth=>['UTG','UTG+1','LJ'].map(opener=>{
    const after=flat==='HJ'&&hero==='BTN'?'-F':'';
    const id=depth===50&&opener==='LJ'&&after?'sq50-LJ-HJ-BTN':
      'br-d'+depth+'-'+opener+'-'+flat+'-2-C'+after;
    return {id,label:depth+'bb '+opener,depth,opener};
  }));
}

export function lesson(slug,holding,first,spots,tags,body,extra=[]){
  const focus=handClass(holding);
  const ids=spots.flatMap(({id})=>[nodes[id].parent,nodes[nodes[id].parent].parent]);
  return withSqueezeStudy({
    id:'squeeze-middle-'+slug,focus,holding,
    nodeIds:[...new Set([first.id,...spots.map(s=>s.id),...ids,...extra])],
    tags:[...new Set(['翻前','Chip EV','squeeze',focus,...tags,
      ...spots.flatMap(s=>[s.depth+'bb',s.opener,nodes[nodes[s.id].parent].actor,nodes[s.id].actor])])],
    ...body
  });
}

export const rows=(spots,read)=>spots.map(({id,label})=>[label,read(id)]);
export const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.code!=='RAI').code;
export const jamLead=(id,h)=>gap(id,h,'RAI','C');
export const actions=(id,h)=>['C',raise(id),'RAI'].map((a,i)=>[
  h+' '+['平跟','加到 '+a.slice(1)+'bb','全下'][i],handEV(id,h,a)
]);
export const either=(id,cards,hands)=>percent(holdingShares(nodes[id].parent,cards,h=>hands.includes(h)).either);
export const premium=(id,hero,behind)=>percent(premiumAtTable(nodes[id].parent,hero,behind));

export function againstOpen(id,h){
  const flat=nodes[nodes[id].parent];
  const action=flat.line[0].split('-').find(c=>c.startsWith('R'));
  return percent(versus(flat.parent,h,action).eq);
}

// HJ flats and BTN shoves 50bb. Each seat is first to call after the intervening folds.
export const buttonJamFifty=['UTG','UTG+1'].map(open=>{
  const blind='course-sq50-'+open+'-HJ-BTN-jam-';
  const opener='mid-50-'+open+'-HJ-BTN-jam';
  return {open,ids:[blind+'SB',blind+'BB',opener,opener+'-F']};
});
