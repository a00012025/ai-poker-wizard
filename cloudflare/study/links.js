import nodes from './data.js';
import matches from './matchups.json' with {type:'json'};
import {families} from './flops.js';

// An equity-only visit can evaluate this module before any preflop menu.
let paths;
function preflopIndex(){
  if(paths)return paths;
  const map=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(n.board||n.mode!=='ChipEV'||!n.actions.some(a=>a.code==='C'&&a.freq>0))continue;
    map.set([n.gametype,n.depth,n.line[0]].join('/'),id);
  }
  paths=map;
  return map;
}
export function pathFor(m){
  return preflopIndex().get([m.gametype,m.depth,m.line.replace(/-C(-F)*$/,'')].join('/'));
}
const routes=()=>matches.length?matches:matches.$routes??matches;
let indexed,byCaller;
export function reportFor(id){
  const source=routes();
  if(source!==indexed){
    byCaller=new Map(source.map(m=>[pathFor(m),m]));
    indexed=source;
  }
  return byCaller.get(id);
}

export const reportMetrics={bet:'下注率',small:'小注率',eq:'Equity'};
export function reportPreset(hash){
  const [page,d,pot,opener,defender,role,family,metric='bet',...extra]=hash.split('/');
  if(page!=='matchups'||extra.length||!Object.hasOwn(reportMetrics,metric)||!['ip','oop'].includes(role))return;
  if(family!=='all'&&!Object.hasOwn(families,family))return;
  const depth=Number(d);
  if(routes().some(m=>m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender))
    return {depth,pot,opener,defender,role,family,metric};
}
export const reportHash=(m,role='oop',family='all',metric='bet')=>
  ['#matchups',m.depth,m.pot,m.opener,m.defender,role,family,...(metric==='bet'?[]:[metric])].join('/');
