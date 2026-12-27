import nodes from '../../data.js';
import {actionShares} from '../../strategy-profile.js';
import {seatOrder} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {opposition} from '../../opposition.js';
import {afterSetup,chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {ev,points,combos,premium,versus} from './seat-evidence.js';

// Older 30bb BTN and blind examples predate table numbers in the spot key.
const table=id=>/^(?:ift|bift)-/.test(id)?17658:+id.match(/\d+/)[0];
const seat=name=>seatOrder.indexOf(name);

export function defence(slug,holding,spots,tags,body,focusByNode={}){
  const [[first]]=spots,n=nodes[first],hero=seat(n.actor),villain=seat(nodes[n.parent].actor);
  const focus=handClass(holding);
  return {
    id:'defence-field-'+slug,holding,focus,focusByNode,nodeIds:spots.map(([id])=>id),
    rotation:{id:'t'+table(first),hero,villain,metric:'rp'},
    tags:[...new Set(['決賽桌','一般賽','ICM','翻前',n.actor,focus,...tags])],
    ...body,
  };
}

const units={best:ev,weight:combos,kept:combos,reach:combos,risk:points,reverse:points};
const colors={fold:'fold',replyFold:'fold',call:'call',check:'call',raise:'raise',jam:'jam'};
const round=(v,digits=2)=>+v.toFixed(digits);

function measure(id,hand,kind,other){
  const n=nodes[id],p=nodes[n.parent];
  if(kind==='replyFold')return versus(id,hand,'F','share');
  if(kind==='calledEquity')return versus(id,hand,'C','eq');
  if(kind==='check')return rate(id,'X',hand);
  if(kind==='call')return rate(id,'C',hand);
  if(kind==='fold')return rate(id,'F',hand);
  if(kind==='raise'||kind==='jam')return round(100*actionShares(n,hand)[kind]);
  if(kind==='reach')return round(n.hands[hand].reach,3);
  const baseline=n.actions[0].code;
  if(kind==='best')return Math.max(...n.actions.slice(1).map(a=>gap(id,hand,a.code,baseline)));
  if(kind==='ev')return gap(id,hand,other,baseline);
  if(kind==='risk'||kind==='reverse'){
    const h=seat(n.actor),v=seat(p.actor);
    return kind==='risk'?premium(table(id),h,v):premium(table(id),v,h);
  }
  // A BB decision after an opener may skip several intervening folds.
  // Read the opener's own action, not the last token in the BB history.
  const code=n.line[0].split('-')[p.line[0].split('-').filter(Boolean).length];
  if(kind==='prior'){
    if(hand)return rate(n.parent,code,hand);
    const pct=p.actions.find(a=>a.code===code).freq*100;
    return round(pct,pct<.01?4:2);
  }
  const range=opposition(p,hand).find(g=>g.code===code);
  if(kind==='equity')return round(100*range.eq);
  if(kind==='weight')return round(range.weight,3);
  if(kind==='kept')return round(range.kept.find(t=>t.name===other)?.w??0,3);
  throw Error('Unknown FT comparison '+kind);
}

export function view(title,paragraphs,label,spots,hands,kind,insight,other){
  const list=hands?hands.split(' '):[undefined];
  const rows=()=>spots.flatMap(([id,name])=>{
    if(kind==='kept'&&Array.isArray(other)){
      return other.map(k=>['對 '+name+' '+k,measure(id,hands,kind,k)]);
    }
    return list.map(h=>[list.length>1?name+' '+h:name,measure(id,h,kind,other)]);
  });
  const unit=kind==='ev'?ev:units[kind]??'%';
  return {title,paragraphs,chart:chart(label,rows,insight,colors[kind]??null,unit,afterSetup(paragraphs))};
}
