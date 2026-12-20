import nodes from './data.js';
import {pairIds} from './preflop-index.js';
import {classes} from './hand-classes.js';
import {opposition} from './opposition.js';

const seats=nodes['c30-UTG'].positions;
const depths=[...new Set(Object.values(nodes).filter(n=>!n.board&&n.mode==='ChipEV'&&n.gametype.startsWith('MTT')).map(n=>n.depth))].sort((a,b)=>a-b);
const key=(depth,opener,seat)=>[depth,opener,seat].join('/');
const spots=new Map();
// This view assumes a closed, heads-up all-in, equal stacks, a single open
// and no cold call. Never borrow a price from a different opener or size.
for(const depth of depths)for(const [i,opener] of seats.entries())for(const seat of seats.slice(i+1)){
  for(const reply of pairIds(depth,opener,seat,'3jam')){
    const b=nodes[reply],id=b.parent,a=nodes[id];
    if(!a||!pairIds(depth,opener,seat,'2').includes(id)||b.actions.map(x=>x.code).join()!=='F,C')continue;
    const jam=a.actions.find(x=>x.jam&&x.code.startsWith('R'));
    const open=Number(a.line[0].split('-')[i].slice(1));
    if(!jam?.freq||!(open>0&&open<depth))continue;
    if(b.line[0]!==a.line[0]+'-'+jam.code+'-F'.repeat(seats.length-1-seats.indexOf(seat)))continue;
    const slug=key(depth,opener,seat);
    if(spots.has(slug))throw Error('Ambiguous jam '+slug);
    spots.set(slug,{depth,opener,seat,id,reply,slug,open,jam:jam.freq});
  }
}
export const jamSpots=[...spots.values()];
export const selectJam=(depth,opener,seat)=>spots.get(key(depth,opener,seat));
export function jamHands(link){
  const rows=nodes[link.reply].hands;
  return classes.filter(c=>rows[c]?.reach>0&&rows[c].ev.every(Number.isFinite));
}
export function jamEdges(link){
  const hands=nodes[link.reply].hands;
  return jamHands(link).map(name=>{
    const {reach,ev:[fold,call],freq:[,hold]}=hands[name];
    return {name,reach,delta:call-fold,hold};
  }).sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||b.reach-a.reach);
}

const modes={omit:0,half:.5};
const total=rows=>rows.reduce((t,r)=>t+r.weight,0);
function estimate(rows,price,pot){
  const mass=total(rows);
  if(!(mass>0))return null;
  const eq=rows.reduce((sum,r)=>sum+r.weight*r.eq,0)/mass;
  return {mass,eq,ev:(eq-price)*pot};
}

export function jamScenario(link,hero,mode='',remove=[]){
  if(!link||!jamHands(link).includes(hero))return null;
  if(mode?(!Object.hasOwn(modes,mode)||!remove.length):remove.length)return null;
  const omitted=new Set(remove);
  if(omitted.size!==remove.length)return null;
  const {open,depth,id,reply,jam}=link;
  const a=nodes[id],b=nodes[reply],hand=b.hands[hero];
  const call=+(depth-open).toFixed(4),pot=+(b.pot+call).toFixed(4);
  const price=call/pot;
  const group=opposition(a,hero).find(x=>x.jam&&x.code.startsWith('R'));
  if(!group?.weight)return null;
  const rows=group.kept.map(({name,w,eq})=>{
    const share=w/group.weight,edge=eq-price;
    const factor=omitted.has(name)?modes[mode]:1;
    return {name,w,eq,weight:w*factor,share,edge,impact:share*edge*pot};
  });
  if(rows.filter(r=>omitted.has(r.name)).length!==omitted.size)return null;
  const base={eq:group.eq,mass:group.weight,ev:(group.eq-price)*pot};
  const after=remove.length?estimate(rows,price,pot):base;
  if(!after)return null;
  const path=`jam/${link.slug}/${hero}`+(mode?'/'+mode+'/'+remove.join('+'):'');
  const [foldEV,callEV]=hand.ev;
  const precise=rows.every(r=>!!a.hands[r.name])&&Object.keys(a.hands).length===169;
  return {link,hero,call,pot,price,jam,hold:hand.freq[1],reach:hand.reach,delta:callEV-foldEV,
    foldEV,callEV,base,after,rows,mode,remove:[...remove],path,precise,rare:jam<.001};
}
export function jamPath(...args){return jamScenario(...args)?.path??null}
export function readJam(parts){
  if(parts[0]!=='jam'||![5,7].includes(parts.length))return null;
  const [,d,opener,seat,hero,mode,raw]=parts;
  const link=selectJam(d,opener,seat);
  if(!link||raw?.length>675)return null;
  return jamScenario(link,hero,mode,raw?.split('+'));
}
export function nearestJam(link,hero){
  if(jamHands(link).includes(hero))return hero;
  return jamEdges(link)[0].name;
}
