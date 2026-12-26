import nodes from '../../data.js';
import charts from '../../equity.json' with {type:'json'};
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText,headsUpSeats} from '../../notation.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {equity,faces,gain,pct,price,range,rate,round,share} from './seated-evidence.js';

export function scene(key,id,combo,refs,tags,text){
  const n=nodes[id],focus=handClass(combo);
  const [first,...rest]=text.sections;
  return {id:'seven-path-'+key,spectrum:id,focus,nodeIds:[id,...refs],
    tags:['Chip EV',n.depth+'bb','轉牌',...headsUpSeats(charts[id]),focus,...tags],...text,
    sections:[{...first,followCombo:combo},...rest]};
}

export function section(title,paragraphs,label,rows,insight,colors=null,unit='%'){
  return {title,paragraphs,chart:chart(label,rows,insight,colors,unit,0)};
}

export const frequency=(id,combos,code)=>faces(combos,c=>rate(id,c,code));
export const value=(id,combos,code='C',base='F')=>faces(combos,c=>gain(id,c,code,base));
export const shares=(id,combos)=>faces(combos,c=>pct(equity(id,c)));
export const reaches=(id,combos)=>faces(combos,c=>round(suitDecision(id,c).reach,4));

// The reply aggregate includes all-ins. Keep small positive mass before
// formatting either bar, including shoves below 0.01%.
export function raiseSplit({actions,raise}){
  const jam=actions.find(a=>a.code==='RAI').share;
  return [['加注',round(100*(raise.share-jam),4)],['全下',round(100*jam,4)]];
}

// The two holdings are fixed here. Ties count as half a pot.
export function outs(id,heroes,opponents){
  return opponents.flatMap(o=>heroes.map(h=>[
    boardText(h)+' 對 '+boardText(o),
    round(44*showdownRates(nodes[id].board,h,[o])[0])
  ]));
}

// Opponent's remaining range, conditional on one exact holding.
// The list uses all combinations with positive reach, even below 0.005.
export function composition(id,hero,groups){
  const rows=range(id,hero);
  return groups.map(([label,accept])=>[label,share(rows,t=>accept(t.combo,madeCategory(nodes[id].board,t.combo)))]);
}

// Unraised turn wager only. The hypothetical check-down has no river action.
export function checkThrough(id,combos){
  const {due,final}=price(id);
  return combos.flatMap(c=>[
    [boardText(c)+' 攤牌',round(equity(id,c)*final-due)],
    [boardText(c)+' 原解',gain(id,c,'C','F')],
  ]);
}
