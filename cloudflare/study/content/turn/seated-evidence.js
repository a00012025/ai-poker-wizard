import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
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

export function rivers(id,hero,opponents){
  const scores=showdownRates(nodes[id].board,hero,opponents);
  return opponents.map((c,i)=>[boardText(c),round(44*scores[i])]);
}

// Only the two initial turn bets in these examples. This is a check-down
// counterfactual when chips remain, not an estimate of future river play.
export function price(id){
  const {parent,pot}=nodes[id];
  const due=pot-nodes[parent].pot;
  return {due,final:pot+due};
}

export function checkDown(ids,combo){
  return ids.flatMap((id,i)=>{
    const {due,final}=price(id);
    const label=i?'第二槍':'delayed c-bet';
    return [[label+' 攤牌',round(equity(id,combo)*final-due)],
      [label+' 原解',gain(id,combo,'C','F')]];
  });
}
