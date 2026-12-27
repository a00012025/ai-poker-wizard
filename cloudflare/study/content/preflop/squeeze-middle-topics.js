import {afterHijackCO} from './squeeze-middle-cutoff.js';
import {afterHijackBTN} from './squeeze-middle-button.js';
import {afterCutoffBTN} from './squeeze-middle-late.js';

export const squeezeMiddleTopics=[
  {key:afterHijackCO[0].id,list:afterHijackCO,name:'HJ 平跟，CO 還有三家在後面',
    summary:'35bb 到 50bb，TT 停止全下卻繼續擠壓。拿 KQs 和 AQs 各看一張翻牌，找出平跟能留下哪些較弱的頂對。'},
  {key:afterHijackBTN[0].id,list:afterHijackBTN,name:'HJ 平跟，CO 棄牌，輪到 BTN',
    summary:'QQ 的全下明明更賺，為何改加到 8.1bb？再看 J9s 和 Q9s 的平跟差別，跟著 QJs 查誰願意跟注 50bb 的全下。'},
  {key:afterCutoffBTN[0].id,list:afterCutoffBTN,name:'CO 平跟，BTN 的同花牌怎麼分？',
    summary:'JTs 直接推，算一次被跟注的代價和需要的棄牌率。再換 Q9s 與 QTs，檢查加到 7.6bb 到底比平跟多賺多少。'}
];
