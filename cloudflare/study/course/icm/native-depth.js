import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {approachPath} from '../../approach-model.js';
import {comparison} from '../../lesson-comparison.js';
import {lesson,stages,equal} from './comparison.js';

// Keep the approved 30bb track and its matched Single Size reference.
// Earlier FT work already owns the other Single Size opening controls.
const books={
  20:['ft-7927','ic-9634','ic-11559','ic-9649','ic-11571'],
  25:['ft-7930','ic-9564','ic-9909','ic-10744','ic-11596'],
  30:equal,
  35:['ft-7798','ic-10127','ic-9842','ic-11622','ic-11616'],
  40:['ft-8032','ic-9624','ic-9500','ic-11585','ic-11966'],
  50:['ft-8033','ic-10259','ic-12219','ic-11602','ic-11883'],
};
export const chairs=['UTG','UTG+1','LJ','HJ','CO','BTN'];
export const opening=(d,seat)=>books[d].map(b=>b+'-'+seat);
export const defence=(d,seat,price='R2')=>books[d].map((b,i)=>{
  if(d===30&&i>0)return b+'-BB-'+seat;
  const root=d===30?'ap-7979':!i&&!['CO','BTN','UTG'].includes(seat)?b.replace('ft-','ic-'):b;
  return root+'-'+seat+'-BB-'+(Array.isArray(price)?price[i]:price);
});
export const occupied=(d,positions=chairs)=>positions.flatMap(s=>opening(d,s));
export const defend=[['棄牌','fold'],['平跟','call'],['非全下 3bet','raise'],['3bet jam','jam']];
export const first=[['最小加注','raise'],['open jam','jam'],['總入池','play']];
export function depthGuide(id,spot,hand,article){
  const {unit='core-icm-rfi',tags,...body}=article;
  const {actor,depth,stage,line,positions}=nodes[spot];
  const seat=actor==='BB'?'BB-'+positions[line[0].split('-').findIndex(a=>a.startsWith('R'))]:actor;
  const path=approachPath({
    track:depth===30?'equal':'equal'+depth,spot:seat,hand:handClass(hand),
    step:stage==='PCT25'?'250':stage.match(/\d+/)[0],ref:'chip',
    metric:actor==='BB'?'jam':actor==='SB'?'call':'raise',
  });
  const exploreStages={path,label:'換碼量比較 '+actor+' 拿 '+handClass(hand)+' 在各階段的策略'};
  return lesson(unit,id,[],spot,hand,{additional:true,exploreStages,
    tags:['ICM','泡沫期','對稱碼量','千人賽',...tags],...body});
}

const enter=id=>nodes[id].actions.reduce((total,a)=>total+(a.code==='F'?0:a.freq),0);
export function openingRates(label,d,positions,note){
  return comparison(label,['位置',...stages],()=>positions.map(seat=>
    [seat,opening(d,seat).map(enter),'raise']),note,{baseline:true});
}
