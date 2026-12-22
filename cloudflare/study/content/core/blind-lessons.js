import {blindStarts} from './blind-first.js';
import {afterLimp} from './blind-limp.js';
import {afterOpen} from './blind-raises.js';

export const blindLessons=[...blindStarts,...afterLimp,...afterOpen].map(({slug,tags,...lesson})=>({
  id:'core-bvb-'+slug,topic:'bvb_preflop',
  tags:['翻前','ChipEV','BvB Preflop','盲注戰','SB','BB',...tags],...lesson
}));
