import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {riverOutcomes,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';

export const round=(value,d=2)=>+value.toFixed(d);
export const pct=value=>round(value*100);
export const faces=(cards,read)=>cards.map(c=>[boardText(c),read(c)]);
export const compare=(ids,name,read)=>ids.map((id,i)=>[(i?'下注被跟':'翻牌雙過')+' '+name,read(id)]);

export function example(combo,id,turnAgainst,refs,price){
  const replyStudy=price?{id:price,combo}:undefined;
  return {focus:handClass(combo),spectrum:id,turnAgainst,replyStudy,nodeIds:[id,turnAgainst,...refs,...(price?[price]:[])]};
}

const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
export const rate=(id,combo,code)=>pct(suitDecision(id,combo).freq[index(id,code)]);
export function gain(id,combo,code,relative,d=2){
  const {ev}=suitDecision(id,combo);
  return round(ev[index(id,code)]-ev[index(id,relative)],d);
}

// A known hero faces the opponent's own reach, including sub-0.5% rows.
// The marginal over random pairings would apply card removal twice.
export function range(id,combo){
  const other=jointDeal(id).find(p=>p.pos!==nodes[id].actor);
  return legalReplies(combo,other.rows);
}
export const mass=rows=>rows.reduce((sum,row)=>sum+row.reach,0);
export const share=(rows,keep)=>pct(mass(rows.filter(keep))/mass(rows));
export function equity(id,combo){
  const actor=jointDeal(id).find(p=>p.pos===nodes[id].actor);
  return actor.rows.find(row=>row.combo===combo).equity;
}

// Count the pot shares earned on 44 rivers against each live opponent.
// Unlike unweighted examples, preserve reach for full-range distributions.
export function riverShares(id,hero){
  const rows=range(id,hero);
  const rates=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  return rows.map((r,i)=>({...r,points:Math.round(88*rates[i])/2}));
}

// Default to the equity against these hands. Passing the full range as
// denominator instead gives their contribution to overall pot share.
export function weightedEquity(rows,denominator=rows){
  return rows.reduce((sum,r)=>sum+r.reach*r.points,0)/(44*mass(denominator));
}

// Group each legal river by rank after fixing Hero's two cards. A holding
// that blocks a river contributes fewer outcomes to that rank's denominator.
export function equityByRiverRank(id,hero,ranks){
  const tally=new Map(ranks.map(rank=>[rank,{points:0,mass:0}]));
  for(const {combo,reach} of range(id,hero)){
    for(const {card,result} of riverOutcomes(nodes[id].board,hero,combo)){
      const row=tally.get(card[0]);
      if(!row)continue;
      row.mass+=reach;
      row.points+=reach*(1+result)/2;
    }
  }
  return ranks.map(rank=>{
    const {mass,points}=tally.get(rank);
    if(!mass)throw new RangeError('No legal river '+rank+' at '+id);
    return [boardText(hero)+' 河牌 '+rank,pct(points/mass)];
  });
}

export function rivers(id,hero,opponents){
  const scores=showdownRates(nodes[id].board,hero,opponents);
  return opponents.map((c,i)=>[boardText(c),round(44*scores[i])]);
}

// In a heads-up pot each raise first matches the previous bet. Only the
// excess is due. Stop at the deal, when contributions reset to zero.
export function price(id){
  const {pot,street}=nodes[id];
  let due=0;
  for(let node=nodes[id];nodes[node.parent]?.street===street;node=nodes[node.parent]){
    const chips=node.pot-nodes[node.parent].pot;
    due+=node.actor===nodes[id].actor?chips:-chips;
  }
  return {due:round(due,8),final:round(pot+due,8)};
}

export function checkDown(ids,combo){
  return ids.flatMap((id,i)=>{
    const {due,final}=price(id);
    const label=i?'第二槍':'delayed c-bet';
    return [[label+' 攤牌',round(equity(id,combo)*final-due)],
      [label+' 原解',gain(id,combo,'C','F')]];
  });
}
