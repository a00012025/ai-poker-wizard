import {bountyPrice} from './bounty-price.js';
import {bountyOpen} from './bounty-open.js';
import {bountyResponses} from './bounty-responses.js';
import {bountyLate} from './bounty-late.js';
import {bountyCutoff,bountyEqualBlinds} from './bounty-phases.js';

export const bountyLessons=[
  ...bountyPrice,bountyEqualBlinds,...bountyOpen,...bountyResponses,
  ...bountyLate.flatMap(l=>l.slug==='bubble'?[l,bountyCutoff]:[l])
].map(({slug,tags,...lesson})=>({
  id:slug?'core-pko-'+slug:'core-pko',topic:'pko',
  tags:['翻前','PKO','累進賞金','ICM',...tags],...lesson
}));
