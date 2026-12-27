import nodes from './data.js';
import matches from './matchups.json' with {type:'json'};
import {families} from './board-preview.js';
import {callerIndex,spreadId} from './report-routes.js';
import {thinRaise} from './report-arrivals.js';
import spreads from './report-spread.json' with {type:'json'};

// The complete report carries its backlink. Raw snapshots and preflop-only
// menus resolve it with the same rule used to build the browser asset.
let findCaller;
export function pathFor(m){
  if(m.$caller)return m.$caller;
  findCaller??=callerIndex([nodes]);
  return findCaller(m);
}
export function rareRaise(m){
  if(Object.hasOwn(m,'$thinRaise'))return m.$thinRaise;
  const caller=nodes[pathFor(m)];
  return thinRaise(m,caller,nodes[caller?.parent]);
}
const routes=()=>matches.length?matches:matches.$routes??matches.$boardRoutes??matches;
let indexed,byCaller;
export function reportFor(id){
  const source=routes();
  if(source!==indexed){
    byCaller=new Map(source.map(m=>[pathFor(m),m]));
    indexed=source;
  }
  return byCaller.get(id);
}

export const reportMetrics={bet:'下注頻率',small:'小注率',eq:'Equity'};
export const spreadNames={low:'最低',mean:'接近平均',high:'最高',matched:'只換一張'};
export function hasSpread(m,role){
  const key=spreadId(m,role);
  return !!matches.$spreads?.[key]||Object.hasOwn(spreads,key);
}

export function reportPreset(hash){
  const parts=hash.split('/');
  const spread=parts.at(-2)==='spread'?parts.splice(-2)[1]:undefined;
  if(spread!==undefined&&!Object.hasOwn(spreadNames,spread))return;
  const [page,d,pot,opener,defender,role,family,metric='bet',...extra]=parts;
  if(page!=='matchups'||extra.length||!Object.hasOwn(reportMetrics,metric)||!['ip','oop'].includes(role))return;
  if(family!=='all'&&!Object.hasOwn(families,family))return;
  const depth=Number(d);
  const match=routes().find(m=>m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender);
  if(!match||String(depth)!==d||spread&&!hasSpread(match,role))return;
  return {depth,pot,opener,defender,role,family,metric,...(spread?{spread}:{})};
}
export const reportHash=(m,role='oop',family='all',metric='bet',spread)=>
  ['#matchups',m.depth,m.pot,m.opener,m.defender,role,family,...(metric==='bet'?[]:[metric]),
    ...(spread?['spread',spread]:[])].join('/');
