import {dealLesson} from '../../lesson-study.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {showdownRates} from '../../runout.js';
import {pct,round} from '../turn/seated-evidence.js';

export const board='9h7h3d';
export const checked='c30-LJ-'+board+'-X',bet=checked+'-vs-R4p75';
export const raised=bet+'-vs-R9p75',small=raised+'-vs-R18p05',jam=raised+'-vs-RAI';
export const last=small+'-vs-RAI';

// Keep the replay on the acting player. The linked decisions switch
// between LJ and BB, so each side needs its own example.
export function reopened(slug,id,lj,bb,{tags,...text}){
  const ids=[checked,bet,raised,small,jam];
  if(id===last||text.replyStudy?.id===last)ids.push(last);
  const hand=k=>k===checked||k===raised||k===last?lj:bb;
  const focusByNode=Object.fromEntries(ids.map(k=>[k,handClass(hand(k))]));
  const holding=hand(id);
  return dealLesson(id,holding,ids.filter(k=>k!==id),{
    id:'lj-reopened-'+slug,holding,focusByNode,
    tags:['Chip EV','翻牌','30bb','SRP','LJ','BB','過牌加注',...tags],...text,
  });
}

export const hearts=c=>c[1]==='h'&&c[3]==='h';
export const aceHearts=c=>hearts(c)&&c[0]==='A';
export const bareAce=c=>c.startsWith('Ah')&&!hearts(c)&&'2456'.includes(c[2]);
export const chips=x=>round(x,3);

export function duels(hands,others){
  return hands.flatMap(h=>Array.from(showdownRates(board,h,others),(v,i)=>
    [boardText(h)+' 對 '+boardText(others[i]),pct(v)]));
}
