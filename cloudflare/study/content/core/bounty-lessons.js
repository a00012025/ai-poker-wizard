import {bountyPrice} from './bounty-price.js';
import {bountyOpen} from './bounty-open.js';
import {bountyResponses} from './bounty-responses.js';
import {bountyLate} from './bounty-late.js';

export const bountyLessons=[
  ...bountyPrice,...bountyOpen,...bountyResponses,...bountyLate
].map(({slug,tags,...lesson})=>({
  id:slug?'core-pko-'+slug:'core-pko',topic:'pko',
  tags:['翻前','PKO','累進賞金','ICM',...tags],...lesson
}));
