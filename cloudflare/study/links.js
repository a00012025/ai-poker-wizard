import nodes from './data.js';
import matches from './matchups.json' with {type:'json'};
import {families} from './flops.js';
import {callerIndex} from './report-routes.js';

// The complete report carries its backlink. Raw snapshots and preflop-only
// menus resolve it with the same rule used to build the browser asset.
let findCaller;
export function pathFor(m){
  if(m.$caller)return m.$caller;
  findCaller??=callerIndex([nodes]);
  return findCaller(m);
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
