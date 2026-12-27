import {eight,fours} from './third-conditions-squeeze.js';
import {flatJack,nineOpen} from './third-conditions-cutoff.js';
import {thirdAce} from './third-conditions-jack.js';
import {eleven} from './third-conditions-eleven.js';
import {kingsSmall} from './third-conditions-queen.js';
import {behindFours} from './third-conditions-behind.js';
import {nineReturn} from './third-conditions-return.js';

export const thirdConditionsGroups=[
  {key:'third-conditions-squeeze',name:'盲位擠壓全下，開池和平跟的人都要補 18bb',
    summary:'CO 開到 2bb，BTN 平跟。等小盲推、大盲棄，哪一家拿 A8s 能跟？換大盲推，CO 的 A9s 在哪桌能跟？',list:[eight,fours,flatJack,nineOpen]},
  {key:'third-conditions-blind',name:'小盲推了，輪到大盲時，開池的人還在後面',
    summary:'拿到 AJs，前位手上還有多少 AQ？換成 44，哪一次有機會躲過大口袋對？再拿 A9o 坐回開池位置，算已經投入的 2bb。',list:[thirdAce,eleven,kingsSmall,behindFours,nineReturn]}
];
