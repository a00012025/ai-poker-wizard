import {priceToContinue} from '../../approach-returns.js';
import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from '../core/rfi-evidence.js';

// The opener can be several seats back. A later fold in the replay is not
// the bet that generated the opener's range.
export function openCode(id){
  const n=nodes[id],p=nodes[n.parent];
  return n.line[0].split('-')[p.line[0].split('-').filter(Boolean).length];
}
export const offered=(id,h)=>versus(nodes[id].parent,h,openCode(id));
export const share=(id,h)=>percent(offered(id,h).eq);
export const kept=(id,h,k)=>round(offered(id,h).kept.find(x=>x.name===k)?.w??0);
export const subtotal=(id,h,keep)=>round(offered(id,h).kept.reduce((sum,g)=>sum+(keep.includes(g.name)?g.w:0),0));
export const weight=(id,h)=>round(offered(id,h).weight);
export function priceShare(id){
  const {cost,final}=priceToContinue(nodes[id]);
  return percent(cost/final);
}
export const calls=(id,h)=>rate(id,'C',h);

export const cutoff=(seat,table=17469)=>[12,13].map(d=>'ft-'+table+'-CO-'+seat+'-R'+d);
export const choose=(ids,labels,hands,read)=>()=>hands.flatMap(h=>ids.map((id,k)=>[
  labels[k]+(hands.length>1?' '+h:''),read(id,h),
]));
export const sizes=(ids,hands,read)=>choose(ids,['12bb','13bb'],hands,read);
export const bets=['raise','jam','raise','jam','raise','jam','raise','jam'];

export function answer(slug,holding,table,ids,spot,metric,tags,body){
  const n=nodes[ids[0]],p=nodes[n.parent];
  const {others=[],...lesson}=body;
  const hero=n.positions.indexOf(n.actor),villain=n.positions.indexOf(p.actor);
  const focus=handClass(holding),t='t'+table;
  const link=spot?{strategyStudy:['strategy',t,hero,villain,spot,focus,metric].join('/')}:{};
  return {
    id:'ft-'+slug,holding,focus,...link,
    nodeIds:[...new Set([...ids,...ids.map(id=>nodes[id].parent),...others])],
    rotation:{id:t,hero,villain,metric:'rp'},
    tags:[...new Set(['決賽桌','千人賽','翻前','ICM',n.actor,p.actor,n.depth+'bb',focus,...tags])],
    ...lesson,
  };
}
