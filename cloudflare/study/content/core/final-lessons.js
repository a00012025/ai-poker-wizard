import {firstIn} from './final-open.js';
import {buttonLessons} from './final-button.js';
import {facingOpen} from './final-defence.js';
import {laterActions} from './final-raises.js';

export const finalLessons=[...firstIn,...buttonLessons,...facingOpen,...laterActions].map(({slug,tags,...lesson})=>({
  id:'core-final-'+slug,topic:'final_table',
  tags:['決賽桌','翻前','FT','ICM','風險溢價','RP',...tags],...lesson
}));
