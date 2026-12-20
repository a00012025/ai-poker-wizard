import deals from './deals.json' with {type:'json'};
import {turnBuckets} from './turn-buckets.js';
import {packTurnShape} from './turn-shape-codec.js';

// Tenths of a percentage point. Keep a nonempty tail distinct from zero
// (notably the straight flush on 7d6c5c9c), and a mix distinct from 100%.
function share(p){
  const n=Math.round(1000*p);
  if(!n&&p>0)return -1;
  if(n===1000&&p<1-1e-12)return 1001;
  return n;
}

/** Build the complete browser projection, or just the two decisions the
 * Worker is describing. Each side is [four equity bands, seven made hands],
 * IP first, followed by the actor's signed contributions vs. a split pot
 * and observed top-band betting rate. Never infer play for the other side. */
export function turnShapes(ids=Object.keys(deals)){
  const data={};
  for(const id of ids){
    const seats=turnBuckets(id);
    if(!seats.length)continue;
    const sides=seats.map(s=>[s.byEquity,s.byMade].map(rows=>rows.map(r=>share(r.p))));
    const bands=seats.find(s=>s.acting).byEquity;
    const top=bands[3];
    const effect=[bands[0],top].map(r=>r.p?Math.round(1000*r.p*(r.equity-.5)):0);
    data[id]=packTurnShape([...sides,effect,top.coverage>=.995?share(top.bet):null]);
  }
  return data;
}
