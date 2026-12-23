import {five} from '../core/bubble-charts.js';

// Same eight stacks (45/50/35/25/40/20/10/15bb). At 160 remaining
// only the LJ and HJ trees have kept the 4.5bb price of the 180 table.
export function shortBlind(seat){
  const opens=five('far',seat),blinds=five('far','BB-'+seat);
  return [250,180,160,152].map((remaining,i)=>{
    const open=opens[i+1],blind=blinds[i+1];
    const price=remaining===180||remaining===160&&['LJ','HJ'].includes(seat)?4.5:5;
    const prefix='fu-'+open.slice(1)+'-BB-R';
    return {remaining,price,label:remaining+' 人',open,blind,
      small:prefix+price,shove:prefix+'15'};
  });
}

export const utgTables=shortBlind('UTG').map(t=>({...t,back:t.small+'-R15'}));
