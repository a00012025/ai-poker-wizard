import tables from '../../icm.json' with {type:'json'};
import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pair} from '../../pressure-pair.js';
import {opposition,reconstructionWarning} from '../../opposition.js';

// These eight-handed tables stay full. Label each stage by the players left in the field.
function phase(id){
  const n=nodes[id];
  if(n.mode==='ChipEV')return 'ChipEV';
  const t=tables.find(t=>t.track&&t.field===1000&&t.stage===n.stage&&String(t.stacks)===String(n.stacks));
  return t.remaining+' 人';
}

export function byStage(label,ids,read,insight,colors){
  return chart(label,()=>ids.map(id=>[phase(id),read(id)]),insight,colors);
}

export function riskLine(label,{track,hero,villain},insight){
  return chart(label,()=>tables.filter(t=>t.field===1000&&t.track===track)
    .sort((a,b)=>b.remaining-a.remaining)
    .map(t=>[t.remaining+' 人',+(100*pair(t,hero,villain).rp).toFixed(2)]),
  insight,null,' 個百分點');
}

export function estimatedShare(id,hand,code){
  const groups=opposition(nodes[id],hand);
  const warning=reconstructionWarning(nodes[id],groups);
  if(warning)throw Error(id+' '+warning);
  return groups.find(g=>g.code===code).eq;
}

export function showdown(label,id,hands,code,insight){
  return chart(label,()=>hands.map(hand=>{
    return [hand,+(100*estimatedShare(id,hand,code)).toFixed(2)];
  }),insight);
}
