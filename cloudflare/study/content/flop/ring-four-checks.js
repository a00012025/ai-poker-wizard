import paired from './blind-check-comparison.json' with {type:'json'};
import {table} from './ring-four-table.js';

export const checkedAKT=['f35-sb-bb-AhKdTc-X','f40-sb-bb-AhKdTc-X'];

// The linked report always uses the full SB sample. Compare BB decisions
// only on boards present for both seats at both depths. Keep the unrounded
// percentages until the chart selects a denominator.
export function blinds(family){
  const {rates,examples,count}=paired.groups[family];
  return rates.map(({lead,ip,after},i)=>{
    const depth=Number(paired.routes[i].split('/')[0]);
    const sb=100-lead,bb=100-ip,through=sb-after;
    return {
      ...table(depth,'SB','BB',family),depth,
      common:{lead,sb,bb,after,through,conditional:100*through/sb,
        count,perTenThousand:100*through*count/paired.groups.all.count},
      examples:examples.map(({board,oop,ip})=>({
        board,sb:oop[i],bb:ip[i],through:oop[i]*ip[i]/100,after:oop[i]*(100-ip[i])/100,
      })),
    };
  });
}
