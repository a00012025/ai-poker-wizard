import nodes from './data.js';
import pressure from './approach-pressure.json' with {type:'json'};
import {strategyTables,baseline} from './strategy-panel.js';
import {actionKind,lineName} from './strategy-profile.js';
import {classes,handFrequency} from './hand-classes.js';
import {approximate} from './evidence.js';
import {actionOverlap} from './action-overlap.js';
import {pair} from './pressure-pair.js';
import {events} from './notation.js';
import {defenceIndex,firstResponses,openingDepthTables,openingSides} from './approach-defences.js';
import {returnIndex,returnsAt,priceToContinue,equalPrice} from './approach-returns.js';

export const tracks={
  near:'碼量相近',equal20:'全桌 20bb',equal25:'全桌 25bb',equal:'全桌 30bb',
  equal35:'全桌 35bb',equal40:'全桌 40bb',equal50:'全桌 50bb',far:'盲位短碼',
};
export const metrics={raise:'非全下加注',jam:'全下',call:'跟注',fold:'棄牌'};
const stages=['chip','750','500','250','180','160','152','100'];
const core=new Set(['chip','250','180','160','152']);
const start=['approach','near','HJ','250','33','raise','chip'];

function openingAction(node){
  if(/[RC]/.test(node.line[0]))return;
  const raises=node.actions.filter(a=>actionKind(a)==='raise');
  if(raises.length===1)return raises[0];
}

export function metricName(metric,node,points){
  // A shared timeline label describes every point, including the reference.
  if(metric==='raise'){
    const price=openingAction(node)?.code;
    if(price&&(!points||points.every(p=>openingAction(p.node)?.code===price))){
      return price==='R2'?'最小加注':'開到 '+price.slice(1)+'bb';
    }
  }
  if(metric!=='call')return metrics[metric];
  if(node.actions.some(a=>a.code==='X'))return '過牌';
  return node.actor==='SB'&&!node.line[0].includes('R')?'limp':'跟注';
}
export const stepName=step=>step==='chip'?'Chip EV':(+step/10)+'%';
export const stageLabel=step=>step==='chip'?'Chip EV':'剩 '+step+' 人（'+stepName(step)+'）';

const order=key=>{
  const i=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'].indexOf(key);
  if(key==='BTN-BB5-jam')return 40;
  return i>=0?i:key.startsWith('BB-BTN4')?30:key.startsWith('BTN-')?20:10;
};

// This tool only compares a fixed table. The Chip EV reference may offer a
// different set of prices. Prefer the single-size version whenever we have it.
let index;
function allTracks(){
  if(index)return index;
  const tables=[...strategyTables(),...openingDepthTables(nodes,pressure)];
  const replies=defenceIndex(nodes),returns=returnIndex(nodes);
  const result=new Map();
  for(const track of Object.keys(tracks)){
    const set=tables.filter(t=>t.track===track&&t.field===1000&&stages.includes(String(t.remaining)));
    const first=set[0];
    if(!first)continue;
    const lines=new Map();
    function addLine(spot,points,defence=false,extra){
      const actions=Object.keys(metrics).filter(k=>points.some(p=>p.node.actions.some(a=>actionKind(a)===k)));
      const missing=defence||extra||first.chipLines?[...core].filter(k=>!points.some(p=>p.step===k)):[];
      lines.set(spot,{spot,points,actions,defence,extra,missing,title:extra?.title||lineName(spot)});
    }
    const keys=new Set(set.flatMap(t=>Object.keys(t.lines)));
    for(const spot of [...keys].sort((a,b)=>order(a)-order(b))){
      const chip=first.chipLines?first.chipLines[spot]:baseline(first,spot,true);
      const points=stages.flatMap(step=>{
        const table=set.find(t=>String(t.remaining)===step);
        const id=step==='chip'?chip:table?.lines[spot];
        if(!id)return [];
        const node=nodes[id];
        if(!node||String(node.stacks)!==String(first.stacks))return [];
        return [{step,id,node,table}];
      });
      if(points.filter(p=>core.has(p.step)).length<2||!points.some(p=>p.step==='250'))continue;
      addLine(spot,points);
    }
    if(!first.chipLines){
      for(const {spot,points} of firstResponses(replies,set,core))addLine(spot,points,true);
      // The button already has a full timeline. Keep new exact-price responses
      // without repeating a group already offered by the main decision menu.
      const listed=new Set([...lines.values()].flatMap(row=>row.points.map(p=>p.id)));
      for(const {extra,points} of returnsAt(returns,set,core)){
        if(points.some(p=>!listed.has(p.id)))addLine(extra.spot,points,false,extra);
      }
    }
    if(lines.size)result.set(track,lines);
  }
  // Both menus may arrive after import. An unrecorded decision is not a
  // pending request once the two menus and the preflop catalogue are present.
  if(pressure.length&&result.has('equal'))index=result;
  return result;
}

export function approachState(parts=start){
  if(!Array.isArray(parts)||parts[0]!=='approach'||parts.some(x=>typeof x!=='string'))return null;
  const changes=parts[7]==='changes',byHand=parts.at(-1)==='hand';
  if(parts.length!==7+Number(changes)+Number(byHand))return null;
  const [,track,spot,step,hand,metric,ref]=parts;
  const index=allTracks();
  const lines=index.get(track);
  const row=lines?.get(spot);
  if(!row||(byHand&&!row.defence)||!classes.includes(hand)||!row.actions.includes(metric)||ref===step)return null;
  const current=row.points.find(p=>p.step===step);
  // A link saved before a second observation was added stays usable.
  const single=(row.defence||row.extra)&&ref==='only'&&!changes;
  const reference=row.points.find(p=>single?p.step!==step:p.step===ref);
  if(!current||(!reference&&!single))return null;
  const absent=Object.keys(tracks).filter(k=>!index.get(k)?.has(spot));
  const openers=[];
  if(row.defence)for(const other of lines.values()){
    if(!other.defence)continue;
    const point=other.points.find(p=>p.step===step);
    if(point?.node.actor!==current.node.actor)continue;
    openers.push({...point,spot:other.spot,opener:other.spot.split('-')[1]});
  }
  const match=metric==='call'?equalPrice(row,current,lines):undefined;
  const sides=track.startsWith('equal')?openingSides(lines,spot,step,ref):[];
  const opening=!!(sides.length||(current.table??reference?.table)?.chipLines);
  return {track,lines,...row,absent,step,hand,metric,match,ref:reference?.step??ref,current,reference,changes,byHand,openers,opening,sides};
}

export function approachPath({track,spot,step,hand,metric,ref,changes,byHand}){
  return ['approach',track,spot,step,hand,metric,ref].join('/')+(changes?'/changes':'')+(byHand?'/hand':'');
}

export function moveApproach(state,update){
  const next={...state,...update};
  const lines=allTracks().get(next.track);
  const row=lines?.get(next.spot);
  if(!row)return state;
  if(!row.defence)next.byHand=false;
  // Calling is unavailable to an unopened CO. Temporarily show its raise,
  // then restore the chosen BB action unless the reader selected a new one.
  const paired=state.sides.some(choice=>choice.spot===next.spot);
  const preferred=update.metric??(paired&&state.preferredMetric||state.metric);
  next.metric=row.actions.includes(preferred)?preferred:row.actions[0];
  if(!row.points.some(p=>p.step===next.step)){
    next.step=['250','152'].find(k=>row.points.some(p=>p.step===k))||
      (row.points.find(p=>p.step!=='chip')??row.points[0]).step;
  }
  if(next.step===next.ref)next.ref=state.step;
  if(next.step===next.ref||!row.points.some(p=>p.step===next.ref)){
    next.ref=row.points.find(p=>p.step!==next.step)?.step??'only';
  }
  if(next.ref==='only')next.changes=false;
  const selected=approachState(approachPath(next).split('/'));
  if(selected&&paired&&preferred!==next.metric)selected.preferredMetric=preferred;
  return selected;
}

// Pick a visible change in actual combos. One tiny, almost absent hand
// switching from 0 to 100% should not outrank several live combos.
function example(points,actions){
  const shared=actions.filter(k=>k!=='fold'&&points.every(p=>p.node.actions.some(a=>actionKind(a)===k)));
  let best;
  for(const hand of classes){
    const records=points.map(p=>p.node.hands[hand]);
    if(records.some(h=>!(h?.reach>0)||!h.freq.some(x=>x>0)))continue;
    const freqs=records.map(h=>handFrequency(hand,h));
    for(const metric of shared){
      const counts=points.map(({node},i)=>records[i].reach*kindRate(node,freqs[i],metric));
      const peak=Math.max(...counts);
      const change=peak-Math.min(...counts);
      if(!best||change>best.change||change===best.change&&peak>best.peak)best={hand,metric,change,peak};
    }
  }
  return best;
}

export function approachCases(){
  const paths=[];
  for(const [track,lines] of allTracks()){
    for(const {spot,points,actions} of lines.values()){
      const common=example(points,actions);
      for(const current of points){
        const reference=points.find(p=>p!==current);
        // A few limp ranges have no hand in common across the whole series.
        const sample=common||reference&&example([current,reference],actions)||example([current],actions);
        paths.push(approachPath({track,spot,step:current.step,ref:reference?.step??'only',...sample}));
      }
    }
  }
  return paths;
}

export function approachIds(parts){
  const state=approachState(parts?.length===1?start:parts);
  return state?approachDecisions(state):[];
}

// Range bars use metadata only. Exact hands need one point per opener,
// never the other openers' entire stage sequences.
export function approachDecisions({points,openers,byHand,match}){
  const ids=points.map(p=>p.id);
  if(match)ids.push(match.id);
  return byHand?[...new Set(ids.concat(openers.map(p=>p.id)))]:ids;
}

export function conditionalMix(node,hand){
  const record=node.hands[hand];
  if(record&&!(record.reach>0))return null;
  const freq=record?handFrequency(hand,record):approximate(node,hand);
  if(!freq?.some(x=>x>0))return null;
  return {freq,scaled:!!record&&freq!==record.freq,approx:!record};
}

export function kindRate(node,frequencies,kind){
  if(!frequencies||!node.actions.some(a=>actionKind(a)===kind))return null;
  return node.actions.reduce((sum,a,i)=>sum+(actionKind(a)===kind?frequencies[i]:0),0);
}

// Single Size and ICM can encode the same all-in as RAI or a named amount.
function prices(node){
  const code=(seat,value)=>value==='RAI'?'R'+node.stacks[node.positions.indexOf(seat)]:value;
  return [...events(node).map(e=>code(e.seat,e.code)),...node.actions.map(a=>code(node.actor,a.code))].join('/');
}

function measure(point,hand,metric){
  const {node,table}=point;
  const live=events(node).filter(a=>a.code!=='F');
  const opponent=live.at(-1)?.seat||'BB';
  const hero=node.positions.indexOf(node.actor),villain=node.positions.indexOf(opponent);
  const risk=table?pair(table,hero,villain):{rp:0,bf:1};
  const reverse=table?pair(table,villain,hero):risk;
  const opening=live.length?live[0]:openingAction(node);
  const openSize=opening?.code.startsWith('R')&&!opening.jam?Number(opening.code.slice(1)):null;
  const mix=conditionalMix(node,hand);
  const total=kindRate(node,node.actions.map(a=>a.freq),metric);
  const rate=kindRate(node,mix?.freq,metric);
  const handRow=node.hands[hand];
  const reach=mix&&handRow?handRow.reach:null;
  const count=reach==null||rate==null?null:reach*rate;
  const ev=reach&&handRow.ev?.every(Number.isFinite)?handRow.ev:null;
  const zeroShown=!mix&&node.mass?.[classes.indexOf(hand)]===0;
  return {...point,hero,villain,opponent,...risk,reverse,mix,total,rate,reach,count,ev,metric,openSize,zeroShown};
}

// After action returns from the big blind the other six players have folded.
function headsUpRisk({hero,villain,node:{stacks,positions}},returned){
  const effective=Math.min(stacks[hero],stacks[villain]);
  const behind=returned?[]:positions.filter((s,i)=>i>hero&&stacks[i]>=stacks[hero]);
  return {effective,left:stacks[hero]-effective,behind};
}

export function inspectApproach(state){
  const points=state.points.map(p=>measure(p,state.hand,state.metric));
  const current=points.find(p=>p.step===state.step);
  const reference=points.find(p=>p.step===state.ref);
  const priceChange=reference?prices(current.node)!==prices(reference.node):null;
  const primary=points.filter(p=>core.has(p.step));
  const overlap=reference?actionOverlap(reference.node,current.node,state.metric):null;
  const exposure=state.defence||state.extra?headsUpRisk(current,state.extra&&!state.extra.first):undefined;
  const price=state.extra?priceToContinue(current.node):undefined;
  const parallel=state.match?measure(state.match,state.hand,state.metric):undefined;
  return {...state,current,reference,points,primary,priceChange,overlap,exposure,price,parallel};
}
