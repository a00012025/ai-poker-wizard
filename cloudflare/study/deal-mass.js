import deals from './deals.json' with {type:'json'};
import charts from './equity.json' with {type:'json'};
import {headsUpSeats} from './notation.js';
import {handClass} from './hand-classes.js';

// The chart row array is decoded lazily and released after a Worker request.
// Do not attach decoded deals to the permanent snapshot or index every scene.
export const strategyCutoff=.005;
const cache=new WeakMap();
const empty=Object.freeze([]);
const pair=(a,b)=>a<b?a+b:b+a;
// The solver may report an unbeatable hand a fraction above one.
const validEquity=e=>Number.isFinite(e)&&e>=-1e-6&&e<=1+1e-6;

function range(id,pos,scene){
  const player=scene.players[pos];
  if(!player||!validEquity(player.equity))throw new Error('Invalid deal seat '+id+' '+pos);
  let raw;
  try{raw=player.readDeal?.()??JSON.parse(player.rows)}
  catch{throw new Error('Invalid deal data '+id+' '+pos)}
  if(!Array.isArray(raw)||!raw.length)throw new Error('Empty deal range '+id+' '+pos);
  const cards=new Map(),pairs=new Map(),rows=[];
  let mass=0;
  for(const row of raw){
    if(!Array.isArray(row)||row.length!==3||!/^(?:[2-9TJQKA][cdhs]){2}$/.test(row[0]))
      throw new Error('Invalid deal row '+id+' '+pos);
    const [combo,reach,equity]=row,a=combo.slice(0,2),b=combo.slice(2),key=pair(a,b);
    if(a===b||scene.board.includes(a)||scene.board.includes(b)||pairs.has(key)||
       !Number.isFinite(reach)||reach<=0||reach>1||!validEquity(equity))
      throw new Error('Invalid deal combination '+id+' '+pos+' '+combo);
    mass+=reach;
    cards.set(a,(cards.get(a)??0)+reach);
    cards.set(b,(cards.get(b)??0)+reach);
    pairs.set(key,reach);
    rows.push({combo,key:handClass(combo),reach,equity,p:0,weight:0});
  }
  return {pos,cards,pairs,mass,rows,expected:player.equity};
}

function marginal(id,{pos,mass,rows,expected},other){
  let joint=0,shown=0,shownPoints=0,plainEquity=0,equity=0;
  for(const row of rows){
    const {combo,reach}=row,a=combo.slice(0,2),b=combo.slice(2);
    // Subtracting both cards removed the exact opposing combo twice.
    const available=other.mass-(other.cards.get(a)??0)-(other.cards.get(b)??0)
      +(other.pairs.get(pair(a,b))??0);
    row.available=Math.max(0,available);
    row.p=reach*row.available;
    row.weight=reach/mass;
    joint+=row.p;
    plainEquity+=row.equity*row.weight;
    if(reach>=strategyCutoff){
      shown+=reach;
      shownPoints+=reach*row.equity;
    }
  }
  if(!(joint>0))throw new Error('No legal deal '+id);
  for(const row of rows){
    row.p/=joint;
    equity+=row.equity*row.p;
    Object.freeze(row);
  }
  if(!validEquity(equity)||Math.abs(equity-expected)>1e-6)
    throw new Error('Mismatched deal equity '+id+' '+pos);
  return Object.freeze({pos,rows:Object.freeze(rows),mass,equity,plainEquity,
    shownEquity:shown?shownPoints/shown:null,shownShare:shown/mass});
}

/** IP then OOP. weight normalises a player's reach in isolation. p is the
 * marginal probability after pairing that hand with every legal opponent. */
export function jointDeal(id){
  if(!Object.hasOwn(deals,id))return empty;
  const scene=deals[id],chart=charts[id];
  if(!chart||chart.mode!=='ChipEV'||scene.board!==chart.board||scene.depth!==chart.depth||
     scene.line.join('/')!==chart.line.join('/')||Object.keys(scene.players).length!==2)
    throw new Error('Mismatched deal scene '+id);
  const [ip,oop]=headsUpSeats(chart),key=chart.players[ip].rows;
  if(cache.has(key))return cache.get(key);
  const first=range(id,ip,scene),second=range(id,oop,scene);
  const result=Object.freeze([marginal(id,first,second),marginal(id,second,first)]);
  cache.set(key,result);
  return result;
}
