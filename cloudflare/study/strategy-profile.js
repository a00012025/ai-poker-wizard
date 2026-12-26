import nodes from './data.js';
import {classes,handFrequency} from './hand-classes.js';
import {seats} from './pair-grid.js';
import {approximate} from './evidence.js';

// Include the complete action history, in particular each raise size. Only the
// Single Size chip reference lacks an FT stage, so callers must opt into it.
export const decisionKey=(n,tree=n.gametype,stage=n.stage)=>
  [tree,stage,n.stacks,...n.line,n.actor].join('/');

export const actionKind=a=>a.code==='F'?'fold':
  a.code==='C'||a.code==='X'?'call':a.jam?'jam':'raise';

export function actionShares(n,hand,raw=false){
  const result={fold:0,call:0,raise:0,jam:0};
  const freq=hand&&((raw?n.hands[hand]?.freq:handFrequency(hand,n.hands[hand]))||approximate(n,hand));
  if(hand&&!freq)return null;
  n.actions.forEach((a,i)=>{
    result[actionKind(a)]+=hand?freq[i]:a.freq;
  });
  return result;
}

export const handOptions=Object.fromEntries(classes.map(name=>[name,name]));

export function lineKey(n){
  const actions=n.line[0].split('-');
  const live=actions.filter(x=>x&&x!=='F');
  if(!live.length)return n.actor;
  const first=seats[actions.indexOf(live[0])];
  if(live.length===1&&live[0]==='C'&&n.actor==='BB')return 'BB-limp';
  if(live.some(c=>!c.startsWith('R')))return;
  const parent=nodes[n.parent];
  const code=live.at(-1);
  const primary=parent?.actions.filter(a=>a.code.startsWith('R')&&!a.jam)
    .sort((a,b)=>b.freq-a.freq)[0];
  const suffix=parent?.actions.find(a=>a.code===code)?.jam?'-jam':
    primary&&primary.code!==code?'-size'+code.slice(1):'';
  if(live.length===1&&n.actor==='BB')return 'BB-'+first+suffix;
  if(first!=='BTN'||actions[6]!=='F')return;
  if(live.length===2&&n.actor==='BTN')return 'BTN-BB3'+suffix;
  if(live.length===4&&n.actor==='BTN'&&suffix==='-jam'&&parent?.actor==='BB')return 'BTN-BB5-jam';
  if(live.length===3&&n.actor==='BB'&&!parent?.line[0].includes('RAI'))return 'BB-BTN4'+suffix;
}

export function lineName(key){
  const [seat,other]=key.split('-');
  if(!other)return seat+' 開池決策';
  if(key==='BTN-BB5-jam')return 'BTN 對 BB 5bet 全下';
  if(other==='limp')return 'BB 對 SB limp';
  const size=key.split('-size')[1];
  if(size)return lineName(key.split('-size')[0])+'到 '+size+'bb';
  const jam=key.endsWith('-jam');
  if(other==='BB3'||other==='BTN4'){
    return seat+' 對 '+(other==='BB3'?'BB 3bet':'BTN 4bet')+(jam?' 全下':'');
  }
  return seat+' 對 '+other+(jam?' 直接推':' 開池');
}
