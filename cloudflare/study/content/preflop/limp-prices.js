import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

// Each price is the total bet, including chips already posted. The 25bb and
// 30bb continuations were published separately from the original blind data.
export function afterLimp(depth,...raises){
  const path=raises.map(q=>'-R'+q).join('');
  if([35,40,60,100].includes(depth))return 'br-c'+depth+'-SB-C'+path;
  const bb='c'+depth+'-BB-limp';
  if(!path)return bb;
  if(depth===30&&raises[0]===10)return 'br-'+bb+path;
  const extra=(depth===25&&raises.length>1)||(depth===30&&raises[1]===10);
  return (extra?'br-':'')+'bc'+depth+'-C'+path;
}

export const atPrice=(prices,read)=>prices.map(q=>[q==='AI'?'全下':q+'bb',read(q)]);
export const joined=(d,h,...raises)=>nodes[afterLimp(d,...raises)].hands[h].reach;
export const versusCall=(d,h,...raises)=>versus(afterLimp(d,...raises,'AI'),h,'C');
export const jamGap=(d,h,...raises)=>gap(afterLimp(d,...raises),h,'RAI','C');

export function byRaise(prices,d){
  return atPrice(prices,q=>rate(afterLimp(d),'R'+q));
}

export function afterShove(prices,d,hero){
  const groups=prices.map(q=>versusCall(d,hero,q));
  return [['大盲跟注',g=>g.share],['小盲權益',g=>g.eq]].flatMap(([label,read])=>
    prices.map((q,i)=>[q+'bb '+label,percent(read(groups[i]))]));
}

export const tags=['翻前','Chip EV','BvB','SB','BB','limp'];
