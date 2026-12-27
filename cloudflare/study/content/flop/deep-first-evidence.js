import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {gain,mass,pct,range} from '../turn/seated-evidence.js';
import {step} from './blind-price-evidence.js';

export const checked=id=>id+'-X';
export const faced=(id,size=2)=>checked(id)+'-vs-R'+String(size).replace('.','p');
export const pre=id=>nodes[id].parent;
export const opener=id=>nodes[checked(id)].actor;
export const fourTables=board=>[50,80].flatMap(d=>['lj','btn'].map(p=>'srp'+d+'-'+p+'-bb-'+board));

export function first(key,roots,hero,more,tags,text){
  const [id,...others]=roots;
  const tables=roots.flatMap(k=>[nodes[k].depth+'bb',opener(k)]);
  return dealLesson(id,hero,[...others,...more],{
    id:'deep-first-'+key,holding:hero,
    tags:[...new Set(['翻牌','Chip EV','SRP','BB','領打',...tables,...tags])],...text,
  });
}

export const penalty=(id,h)=>gain(id,h,'X','R2',3);
export const subjects=(ids,hands,label,read)=>ids.flatMap(id=>hands.map(h=>[label(id)+' '+boardText(h),read(id,h)]));

// Keep the BB's cards fixed. An IP strategy is conditional on getting
// checked to. Use the IP player's own reach, before the particular bet.
function action(id,combo,code){
  const index=nodes[id].actions.findIndex(a=>a.code===code);
  return suitDecision(id,combo).freq[index];
}
export function offered(id,hero,code){
  const ip=checked(id),rows=legalReplies(hero,suitDecisions(ip));
  const index=nodes[ip].actions.findIndex(a=>a.code===code);
  if(index<0)throw Error('Unavailable bet '+code+' at '+ip);
  return rows.reduce((sum,r)=>sum+r.reach*r.freq[index],0)/mass(rows);
}

export function raiseChance(id,hero){
  const reply=faced(id);
  return 1-action(reply,hero,'F')-action(reply,hero,'C');
}

// Start before the BB checks, and follow only the branch that encounters
// this exact bet. The child's raise frequency alone has a different base.
export function checkRaiseTo(id,hero,code){
  return pct(action(id,hero,'X')*offered(id,hero,'R2')*action(faced(id),hero,code));
}

export function madeShare(id,hero,category,rank){
  const rows=range(id,hero);
  const match=rows.filter(row=>madeCategory(nodes[id].board,row.combo)===category&&(!rank||row.key.includes(rank)));
  return pct(mass(match)/mass(rows));
}

export function runout(id,turn,heroes,opponents,initial,title,paragraphs,label,caption){
  const board=nodes[id].board+turn;
  return {...step(title,paragraphs,label,()=>heroes.flatMap(h=>{
    const rates=showdownRates(board,h,opponents);
    return opponents.map((v,i)=>[boardText(h)+' 對 '+boardText(v),pct(rates[i])]);
  }),caption),riverStudy:{board,seats:['BB',opener(id)],hands:[heroes,opponents],initial}};
}
