import {blindLessons} from './blind-lessons.js';
import {limpPrices} from './blind-limp-prices.js';

const after={
  'core-bvb-seven-price':limpPrices
};

export const blindCourse=blindLessons.flatMap(lesson=>[
  lesson,...(after[lesson.id]??[]).map(({slug,tags,...body})=>({
    id:'core-bvb-'+slug,topic:'bvb_preflop',
    tags:['翻前','ChipEV','BvB Preflop','盲注戰','SB','BB',...tags],...body
  }))
]);
