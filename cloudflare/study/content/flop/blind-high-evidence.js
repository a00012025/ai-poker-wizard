import {dealLesson} from '../../lesson-study.js';
import nodes from '../../data.js';
import {boardText} from '../../notation.js';
import {equity,gain,pct,rate} from '../turn/seated-evidence.js';

// Names refer to preflop action. A requester facing a bet after a
// check is always SB. A requester facing the first bet is always BB.
export function lines(board,seat,sizes){
  const names={'limp':'補盲過牌','iso':'大盲加注','c30-SB':'小盲開池'};
  return Object.entries(sizes).map(([line,bet])=>{
    const start=line+'-'+board,from=start+(seat==='SB'?'-X':'');
    const id=from+'-vs-R'+bet;
    if(nodes[id]?.actor!==seat||nodes[id]?.parent!==from||nodes[id].pot!==nodes[from].pot+bet)
      throw Error('Missing blind decision '+id);
    return {id,board,bet,from,start,name:names[line]};
  });
}

export const shareAtBet=({id},hand)=>pct(equity(id,hand));
export const call=({id},hand,d=3)=>gain(id,hand,'C','F',d);
export const mix=({id},hand,code)=>rate(id,hand,code);
export const across=(spots,read)=>spots.map(s=>[s.name,read(s)]);
export const cards=(spots,hands,read)=>spots.flatMap(s=>hands.map(h=>[s.name+' '+boardText(h),read(s,h)]));

export function blindReply(group,{slug,ids,combo,tags,...body}){
  const [first]=ids;
  const refs=new Set(ids);
  for(const id of ids){
    const parent=nodes[id].parent;
    refs.add(parent);
    if(nodes[id].actor==='SB')refs.add(nodes[parent].parent);
  }
  refs.delete(first);
  return dealLesson(first,combo,[...refs],{
    id:'blind-'+group+'-'+slug,holding:combo,
    tags:['翻牌','Chip EV','30bb','BvB','SB','BB',...tags],...body,
  });
}
