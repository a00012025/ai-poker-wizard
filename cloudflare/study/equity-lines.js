import {validSelection} from './equity-route.js';
import {handClass} from './hand-classes.js';
import nodes from './data.js';
import data from './equity.json' with {type:'json'};
import priced from './priced-replies.json' with {type:'json'};
import {jointDeal} from './deal-mass.js';
import {handEffect} from './deal-projection.js';
import deals from './deals.json' with {type:'json'};
import {equityNote} from './equity-note.js';
import {replyChild} from './reply-sizes.js';
import {boardText,describe,replay,headsUpSeats} from './notation.js';

const groups=new Map();
const sceneInfo=new Map();
const groupKey=n=>[n.depth,n.line[0]].join('/');
export const signature=line=>line.replace(/R[\d.]+/g,'R');
const actions=n=>n.line[n.board.length===6?1:2]||'';
const lane=n=>n.board.length===6?'':n.line[1];
export const sameRoute=(x,y)=>lane(x)===lane(y)&&actions(x)===actions(y);

// The source returns the actor last. Fix the in-position seat first so a
// check never swaps the two curves, their markers or the selected hand.
export function groupFor(n){
  const seats=headsUpSeats(n);
  const codes=n.line[0].split('-').filter(a=>a!=='F');
  const kind=codes[0]==='C'?(codes[1]==='X'?'limp pot':'limp 後加注'):
    ['','SRP','3bet','4bet'][codes.filter(c=>c.startsWith('R')).length];
  return {seats,kind,label:n.depth+'bb · '+seats.join(' × ')+' · '+kind,items:[]};
}
export function orderedPlayers(n){
  indexScenes();
  return groups.get(groupKey(n)).seats.map(pos=>[pos,n.players[pos]]);
}

export function lessonEquity(lesson){
  const {spectrum,focus='QQ',nodeIds}=lesson;
  const actor=!lesson.family&&nodes[nodeIds?.[0]]?.actor;
  const side=orderedPlayers(data[spectrum]).findIndex(([pos])=>pos===actor);
  const combo=lesson.replyStudy?.combo||lesson.sections.find(s=>s.followCombo)?.followCombo;
  const args=[spectrum,focus,'80',lesson.dealStudy?'deal':'curve',side===1?'1':'0'];
  if(combo)args.push(combo);
  if(lesson.replyStudy){
    const {id}=lesson.replyStudy;
    // A newly published price is explicit even if it is currently the
    // only one. Existing links predate the price selector. Route building
    // must also work before this board's individual decisions are loaded.
    const child=replyChild(spectrum,actor,id);
    if(!child||Object.hasOwn(priced,child))args.push(child||id);
  }
  return args;
}

const routes={'X-X':'雙方過牌','X-R-C':'過牌跟注','X-R-R-C':'過牌加注被跟','R-C':'下注被跟'};
// The selector needs board ids and street order. Resolving seats, action
// verbs and the previous street is only necessary for the visible lines.
function describeScene(item){
  if(item.description)return item.description;
  const {id,n}=item;
  const {events,next,street}=replay(n);
  const prior=street===2?events.filter(e=>e.street===1).map(describe).join(' → '):'';
  const recent=events.filter(e=>e.street===street);
  const action=recent.length?describe(recent.at(-1)):(street===1?'剛發翻牌':'剛發轉牌');
  return item.description={id,n,action,next,previous:prior,
    laneLabel:street===2?routes[signature(n.line[1])]||prior:'翻牌'};
}

function indexScenes(){
  if(sceneInfo.size)return;
  for(const [id,n] of Object.entries(data)){
    const key=groupKey(n);
    if(!groups.has(key))groups.set(key,groupFor(n));
    const line=actions(n);
    const item={id,n,order:line?line.split('-').length:0};
    groups.get(key).items.push(item);
    sceneInfo.set(id,item);
  }
}

function closest(items,n){
  const identical=items.find(x=>x.n===n);
  if(identical)return identical;
  const sameStreet=items.filter(x=>x.n.board.length===n.board.length);
  // When this exact wager is missing, stay on the known part of the line
  // so the reader can select another price rather than inheriting one.
  const known=sameStreet.filter(x=>lane(x.n)===lane(n)&&isPrefix(actions(x.n),actions(n)));
  return known.sort((a,b)=>b.order-a.order)[0]
    ||sameStreet.find(x=>signature(lane(x.n))===signature(lane(n))&&actions(x.n)===actions(n))
    ||sameStreet.find(x=>signature(lane(x.n))===signature(lane(n)))
    ||items[0];
}
const cardName=n=>(n.board.length===6?'翻牌　':'轉牌　')+boardText(n.board);

export function sceneChoices(id){
  indexScenes();
  const scene=data[id];
  const matches=Array.from(groups.values(),({label,items})=>{
    const same=items.filter(x=>x.n.board===scene.board);
    const flop=items.filter(x=>x.n.board===scene.board.slice(0,6));
    const pick=closest(same.length?same:flop.length?flop:items,scene);
    // A hand-picked spot can share neither the current flop nor its
    // betting line. Show the landing board before the reader changes seats.
    return {label:same.length||flop.length?label:label+' → '+boardText(pick.n.board),id:pick.id};
  });
  const {items}=groups.get(groupKey(scene));
  const physical=new Map();
  for(const item of items){
    const board=item.n.board;
    if(!physical.has(board))physical.set(board,[]);
    physical.get(board).push(item);
  }
  const cards=Array.from(physical,([board,list])=>{
    const {id,n}=closest(list,scene);
    return {board,id,label:cardName(n)};
  });
  const candidates=physical.get(scene.board);
  const routes=[...new Set(candidates.map(x=>lane(x.n)))];
  const lanes=routes.map(k=>{
    const list=candidates.filter(x=>lane(x.n)===k);
    const v=describeScene(list.find(x=>actions(x.n)===actions(scene))||list[0]);
    const multiple=routes.some(other=>other!==k&&signature(other)===signature(k));
    return {id:v.id,label:multiple?v.previous:v.laneLabel,description:v.previous};
  });
  return {matches,cards,lanes};
}

function holds(player,hand,combo){
  return player?.rows?.some(([code])=>combo?code===combo:handClass(code)===hand)
    ??(combo&&player?.outcomes?.has(combo));
}

export function equityPath(id,key,cut,mode='curve',side='0',combo='',price=''){
  if(!Object.hasOwn(data,id)||!validSelection(key,cut,mode,side,combo))return null;
  const path=['equity',id,key,cut];
  if(mode!=='curve'||+side||combo)path.push(mode,side);
  if(combo){
    // Strategy links already have the common hands. Only charts allow a
    // sub-cutoff holding, so other tools do not need to load deal slices.
    const compact=Object.values(data[id].players).some(p=>holds(p,key,combo));
    if(!compact&&!(deals[id]&&jointDeal(id).some(p=>p.rows.some(r=>r.combo===combo))))return null;
    path.push(combo);
  }
  if(price){
    const child=replyChild(id,orderedPlayers(data[id])[side][0],price);
    if(!combo||!child)return null;
    path.push(child);
  }
  return path.join('/');
}

export function actorChart(id,hand,combo=''){
  const scene=data[id];
  if(!scene)return null;
  const side=orderedPlayers(scene).findIndex(([pos])=>pos===nodes[id].actor);
  const holder=scene.players[nodes[id].actor];
  if(!holds(holder,hand,combo))return null;
  return equityPath(id,hand,80,'curve',side,combo);
}

const parentPath=path=>path.split('-').slice(0,-1).join('-');
const isPrefix=(start,path)=>!start||path===start||path.startsWith(start+'-');

// Some boards also have a lead. A check and a lead can never be two
// consecutive actions. Follow one path, link to the other choices.
function streetPath(scene,items,child){
  const street=items.filter(x=>x.n.board===scene.board&&lane(x.n)===lane(scene));
  const continuations=street.filter(x=>isPrefix(actions(child||scene),actions(x.n)));
  const end=continuations.sort((a,b)=>b.order-a.order)[0];
  const line=street.filter(x=>isPrefix(actions(x.n),actions(end.n))).sort((a,b)=>a.order-b.order);
  const onPath=new Set(line.map(x=>actions(x.n)));
  const branches=street.filter(({n})=>!onPath.has(actions(n))&&onPath.has(parentPath(actions(n))))
    .map(item=>({id:item.id,action:describeScene(item).action}));
  return {line:line.map(describeScene),branches};
}

// During a cold chart load, yield between deals. The immutable marginals
// are shared with the chart via jointDeal for this document.
export async function prepareDeals(id,pause){
  if(!Object.hasOwn(data,id))return;
  indexScenes();
  const scene=data[id];
  const {line}=streetPath(scene,groups.get(groupKey(scene)).items);
  for(const step of line){
    await pause();
    jointDeal(step.id);
  }
  await pause();
}

const percent=n=>(n*100).toFixed(1)+'%';
function effectText({action,freq,actor,before,after}){
  const howOften=freq===1?'100%':freq>.9995?'超過 99.9%':freq<.0005?'不到 0.1%':percent(freq);
  const intro=`${action}，頻率${howOften.startsWith('超')||howOften.startsWith('不')?'':'是 '}${howOften}。`;
  if(freq>=.99)return intro+'幾乎整個範圍都走這條線，光看這個動作，還很難排除哪些牌。';
  if(freq<.01)return intro+'總頻率很低，也可能是很多手牌都偶爾這樣打。看下方的牌格，分開比較每組牌有多常走到這裡。';
  const lead=`把 ${actor} 原本勝率達 70% 的牌放在一起看，`;
  if(Math.abs(after-before)<.01)return intro+lead+'做完這個動作，這些牌在範圍裡的占比變化不到 1%。';
  return intro+lead+`這些牌在範圍裡的占比從約 ${percent(before)} ${after>before?'升':'降'}到 ${percent(after)}。`;
}

// Follow the actor's original high-equity combinations instead of rebucketing
// after the action. Frequencies come from the exact preceding decision.
function actionEffect(previous,current){
  if(!previous||!current||parentPath(actions(current.n))!==actions(previous.n))return null;
  const node=nodes[previous.id];
  const move=node?.actions.find(a=>a.code===actions(current.n).split('-').at(-1));
  if(!move||node.actor!==previous.next)return null;
  const actor=node.actor;
  const first=jointDeal(previous.id).find(p=>p.pos===actor);
  const second=jointDeal(current.id).find(p=>p.pos===actor);
  const strong=new Set(first.rows.filter(r=>r.equity>=.7).map(r=>r.combo));
  const share=seat=>seat.rows.reduce((sum,r)=>strong.has(r.combo)?sum+r.weight:sum,0);
  const effect={actor,action:current.action,freq:move.freq,before:share(first),after:share(second)};
  return {...effect,text:effectText(effect)};
}

export function equityTrail(id,focus,side,combo='',price=''){
  indexScenes();
  const active=describeScene(sceneInfo.get(id));
  const scene=active.n;
  const {items,seats}=groups.get(groupKey(scene));
  const seat=seats[side];
  const child=price&&replyChild(id,seat,price);
  const {line,branches}=streetPath(scene,items,data[child]);
  const index=Math.max(1,line.indexOf(active));
  const effect=actionEffect(line[index-1],line[index]);
  const steps=line.map(({id,action,next})=>{
    const cards=jointDeal(id);
    const selected=handEffect(cards,side,focus,combo);
    return {id,action,next,equity:100*cards[side].equity,
      mass:selected?.mass??0,hand:selected?100*selected.plain:null};
  });
  // The reader can see every step's equity, even with another step selected.
  const notes=line.flatMap(({id,action})=>{
    const {replay,thin}=equityNote(id);
    return [replay&&action+'後，'+replay,thin].filter(Boolean);
  });
  return {seat,steps,branches,effect,notes,next:active.next,previous:active.previous};
}
