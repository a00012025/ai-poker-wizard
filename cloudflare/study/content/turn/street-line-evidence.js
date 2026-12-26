import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {jointDeal} from '../../deal-mass.js';
import {equity,faces,gain,pct,range,rate,rivers,round,share} from './seated-evidence.js';

export function trace(slug,combo,ids,details){
  const {reply,sections,tags,...text}=details;
  const [spectrum]=ids;
  const focus=handClass(combo);
  return {id:'street-line-'+slug,focus,spectrum,...text,
    nodeIds:ids,replyStudy:reply?{id:reply,combo}:undefined,
    tags:['Chip EV',nodes[spectrum].depth+'bb','轉牌',focus,...tags],
    sections:[{...sections[0],followCombo:combo},...sections.slice(1)]};
}

export function step(title,paragraphs,label,build,insight,unit='%',colors=null,riverStudy){
  return {title,paragraphs,chart:chart(label,build,insight,colors,unit,0),riverStudy};
}

export const choices=(id,cards,action)=>()=>faces(cards,h=>rate(id,h,action));
export const arrival=(id,cards)=>()=>faces(cards,h=>round(suitDecision(id,h).reach,4));
export const shares=(id,cards)=>()=>faces(cards,h=>pct(equity(id,h)));
export const difference=(id,cards,action,base)=>()=>faces(cards,h=>gain(id,h,action,base,3));
export const pool=(id,code)=>pct(nodes[id].actions.find(a=>a.code===code).freq);
export const part=(id,h,keep)=>share(range(id,h),keep);
export const seat=(id,pos)=>jointDeal(id).find(p=>p.pos===pos);
export const called=(id,cards)=>()=>faces(cards,h=>pct(replyEquity(id,h).call.equity));
export const replies=(id,h)=>()=>{
  const {fold,call,raise}=replyEquity(id,h);
  return [['棄牌',pct(fold.share)],['跟注',pct(call.share)],['加注',pct(raise.share)]];
};

export function showdown(id,hands,others,initial,title,paragraphs,insight){
  const hero=hands[0],{board,actor}=nodes[id];
  return step(title,paragraphs,'固定對手底牌，44 張河牌平均能分到幾張？',()=>rivers(id,hero,others),
    insight,'張',null,{board,seats:[actor,Object.keys(nodes[id].equity).find(pos=>pos!==actor)],hands:[hands,others],initial});
}

export const pairRows=(ids,names,read)=>()=>ids.map((id,i)=>[names[i],read(id,i)]);
export const pairedHands=(ids,names,hands,labels,read)=>()=>hands.flatMap((h,j)=>
  ids.map((id,i)=>[names[i]+' '+labels[j],read(id,h,i)]));

export function wager(id){
  const {pot,parent}=nodes[id],size=pot-nodes[parent].pot;
  return {size,pot:pot+size,required:pct(size/(pot+size))};
}

export const showdownGain=(id,h)=>{
  const {pot,size}=wager(id);
  return round(pot*equity(id,h)-size);
};
export const doubleSpade=r=>r.combo[1]==='s'&&r.combo[3]==='s';

export function buttonLine(board,size){
  const flop='c30-BTN-'+board+'-X';
  const bet=flop+'-vs-R'+size.replace('.','p');
  const bb=[flop+'-X-9c',bet+'-C-9c'];
  return {flop,bet,bb,btn:bb.map(id=>id+'-X')};
}

const names=['雙過','一注一跟'];
export const lineHands=(ids,hands,labels,read)=>pairedHands(ids,names,hands,labels,read);
export const lineChecks=(ids,hands,labels)=>lineHands(ids,hands,labels,(id,h)=>rate(id,h,'X'));
export const lineEquity=(ids,hands,labels)=>lineHands(ids,hands,labels,(id,h)=>pct(equity(id,h)));
export const lineReach=(ids,hands,labels)=>lineHands(ids,hands,labels,(id,h)=>round(suitDecision(id,h).reach,4));
export function includesRank(ids,h,ranks){
  return lineHands(ids,ranks,ranks,(id,a)=>part(id,h,r=>r.combo.includes(a)));
}
