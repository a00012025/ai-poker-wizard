import nodes from './data.js';
import matches from './matchups.json' with {type:'json'};
import {families} from './flops.js';

const paths=new Map();
for(const [id,n] of Object.entries(nodes)){
  if(n.board||n.mode!=='ChipEV'||!n.actions.some(a=>a.code==='C'&&a.freq>0))continue;
  paths.set([n.gametype,n.depth,n.line[0]].join('/'),id);
}
export function pathFor(m){
  return paths.get([m.gametype,m.depth,m.line.replace(/-C(-F)*$/,'')].join('/'));
}
const byCaller=new Map(matches.map(m=>[pathFor(m),m]));
export const reportFor=id=>byCaller.get(id);

export function reportPreset(hash){
  const [page,d,pot,opener,defender,role,family,...extra]=hash.split('/');
  if(page!=='matchups'||extra.length||!['ip','oop'].includes(role))return;
  if(family!=='all'&&!Object.hasOwn(families,family))return;
  const depth=Number(d);
  if(matches.some(m=>m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender))
    return {depth,pot,opener,defender,role,family};
}
export const reportHash=(m,role='oop',family='all')=>
  ['#matchups',m.depth,m.pot,m.opener,m.defender,role,family].join('/');
