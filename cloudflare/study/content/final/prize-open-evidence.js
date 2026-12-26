import nodes from '../../data.js';
import {seatOrder} from '../../notation.js';
import {chart} from '../../lesson-chart.js';
import {actionKind,actionShares} from '../../strategy-profile.js';
import {gap} from '../../frequency.js';

// Each key identifies one PKO draw. Keep the cohort fixed when more FT solutions arrive.
const draws=[
  ['k17128','t17636'],['k17138','t17657'],['f17125','f17310'],['f17129','f17467'],
  ['f17132','f17465'],['f17131','f17464'],['f17133','f17312'],['f17565','f17259'],
  ['f17570','f17258'],['f17554','f17249'],['f17562','f17470'],['f17541','f17469'],
  ['f17572','f17531'],['f17578','f17530'],['f17534','f17238'],['f17561','f17529'],
  ['f17581','f17250'],['f17139','f17605'],['f17137','f17609'],['f17130','f17616'],
  ['f17127','f17615'],['f17135','f17580'],['f17134','f17638'],['f17146','f17684'],
  ['f17142','t17687'],['f17148','f17392'],['f17613','f17391'],['f17229','f17187'],
  ['f17610','f17411'],['f17598','f17414'],['f17596','f17214'],['f17608','f17213'],
  ['f17617','f17532'],['f17614','f17528'],['f17612','f17463'],['f17435','f17188'],
  ['f17438','f17166'],['f17348','f17550'],['f17291','f17521'],['f17318','f17576']
];
export function draw(number,seat){
  const [pko,regular]=draws.find(([stem])=>Number(stem.slice(1))===number);
  return [regular+'-'+seat,pko+'-'+seat];
}
const menu=n=>n.actions.map(a=>a.code+'/'+actionKind(a)).join();
export function openingSeats(){
  return draws.flatMap(([stem])=>seatOrder.slice(0,7).map((seat,j)=>{
    const ids=draw(Number(stem.slice(1)),seat),[a,b]=ids.map(id=>nodes[id]);
    const rest=b.stacks.slice(j+1);
    return {ids,sb:seat==='SB',depth:b.depth,behind:rest.length,
      cover:rest.filter(d=>d<b.depth).length,
      wider:actionShares(a).fold>actionShares(b).fold,same:menu(a)===menu(b)};
  }));
}

export function lesson(key,focus,tables,{metric='enter',tags=[],...copy}){
  const nodeIds=tables.flat(),id=nodeIds[1];
  const labels=tables.flatMap(([key])=>[nodes[key].actor,nodes[key].depth+'bb']);
  return {id:'prize-open-'+key,focus,nodeIds,bountyStudy:{id,hand:focus,metric},
    tags:[...new Set(['決賽桌','千人賽','翻前','開池','ICM','PKO','賞金',focus,...labels,...tags])],...copy};
}
export function step(title,paragraphs,label,read,insight,unit='%',colors=null){
  return {title,paragraphs,chart:chart(label,read,insight,colors,unit,0)};
}
const side=['一般','PKO'];
// Keep positive tails visible in the chart instead of presenting them as pure actions.
const openingRate=(kind,precision=1)=>(id,hand)=>{
  const s=actionShares(nodes[id],hand);
  const value=100*(kind==='enter'?1-s.fold:s[kind]);
  return +value.toFixed(value<.05||value>99.95?4:precision);
};
export const enter=openingRate('enter');
export const jam=openingRate('jam');
export const raise=openingRate('raise');
export const limp=openingRate('call',2);
export const edge=(code,base='F')=>(id,h)=>gap(id,h,code,base);
export const both=(ids,hands,read=enter)=>()=>hands.flatMap(h=>ids.map((id,i)=>[side[i]+' '+h,read(id,h)]));
export const tables=(pairs,labels,read=enter,hand)=>()=>pairs.flatMap((pair,j)=>
  pair.map((id,i)=>[labels[j]+' '+side[i],read(id,hand)]));
export const one=(id,hands,read)=>()=>hands.map(h=>[h,read(id,h)]);
export const options=(ids,actions,hand)=>()=>actions.flatMap(([name,read])=>
  ids.map((id,i)=>[name+' '+side[i],read(id,hand)]));
export const bounties=(ids,indices)=>()=>indices.map(i=>[seatOrder[i],nodes[ids[1]].bounties[i]]);
