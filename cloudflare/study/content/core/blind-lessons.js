import {blindStarts} from './blind-first.js';
import {afterLimp} from './blind-limp.js';
import {afterOpen} from './blind-raises.js';
import {limpPrices} from './blind-limp-prices.js';
import {openPrices,fourPrices} from './blind-open-prices.js';

const after={
  'seven-price':limpPrices,
  'three-bet':openPrices,
  'four-bet':fourPrices
};

export const blindLessons=[...blindStarts,...afterLimp,...afterOpen]
  .flatMap(l=>[l,...(after[l.slug]??[])])
  .map(({slug,tags,...lesson})=>({
    id:'core-bvb-'+slug,topic:'bvb_preflop',
    tags:['翻前','Chip EV','BvB Preflop','BvB','SB','BB',...tags],...lesson
  }));
