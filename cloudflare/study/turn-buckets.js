import nodes from './data.js';
import charts from './equity.json' with {type:'json'};
import deals from './deals.json' with {type:'json'};
import decisions from './suit-decisions.json' with {type:'json'};
import {jointDeal} from './deal-mass.js';
import {suitDecisions} from './suit-decisions.js';
import {bandLabels,bandIndex} from './turn-shape-codec.js';
import {madeCategory} from './runout.js';

const made=[
  ['high','高牌'],['pair','一對'],['twoPair','兩對'],['trips','三條'],
  ['straight','順子'],['flush','同花'],['fullPlus','葫蘆以上'],
];
const bands=['lt25','25to50','50to75','gte75'].map((key,i)=>[key,bandLabels[i]]);

function groups(labels){
  return labels.map(([key,label])=>({key,label,mass:0,p:0,points:0,covered:0,bets:0,rep:null}));
}

function include(group,row,bet){
  group.mass+=row.reach;
  group.p+=row.p;
  group.points+=row.p*row.equity;
  const known=bet!=null;
  if(known){
    group.covered+=row.p;
    group.bets+=row.p*bet;
  }
  // Prefer a clickable strategy, then the most likely legal deal.
  const pick=group.rep;
  const better=!pick||known&&!pick.known||known===pick.known&&row.p>pick.p;
  if(row.p>0&&better){
    group.rep={known,p:row.p,hand:row.key,combo:row.combo};
  }
}

function partition(seat,board,acting,rates){
  const byMade=groups(made),byEquity=groups(bands);
  for(const row of seat.rows){
    const bet=acting?rates.get(row.combo):null;
    // Quads and straight flushes share the last bin with full houses.
    include(byMade[Math.min(6,madeCategory(board,row.combo))],row,bet);
    // Do not use the rounded percentages from the plotted curve.
    include(byEquity[bandIndex(row.equity)],row,bet);
  }
  function finish({key,label,mass,p,points,covered,bets,rep}){
    return {key,label,mass,p,equity:p?Math.min(1,Math.max(0,points/p)):null,
      bet:covered?bets/covered:null,coverage:acting&&p?covered/p:null,
      hand:rep?.hand??null,combo:rep?.combo??null};
  }
  return {actor:seat.pos,acting,byMade:byMade.map(finish),byEquity:byEquity.map(finish)};
}

/** IP then OOP. Each partition covers the full unpaired reach and the
 * full legal-deal probability. Only the acting seat has strategy detail. */
export function turnBuckets(id){
  if(typeof id!=='string')return [];
  const n=nodes[id];
  if(n?.street!=='turn'||!['','X'].includes(n.line[2])||
    !deals[id]||!charts[id]?.players[n.actor]?.rows||!decisions[id])return [];
  const check=n.actions.findIndex(a=>a.code==='X');
  const rates=new Map(suitDecisions(id).map(r=>[r.combo,1-r.freq[check]]));
  return jointDeal(id).map(seat=>partition(seat,n.board,seat.pos===n.actor,rates));
}
