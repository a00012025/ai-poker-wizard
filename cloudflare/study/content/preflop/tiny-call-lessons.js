import {tinyLater} from './tiny-call-later.js';
import {tinyButton} from './tiny-call-button.js';
import {tinyMiddle} from './tiny-call-middle.js';
import {tinyFront} from './tiny-call-front.js';

export const tinyCallGroups=[
  {key:'tiny-call-sixes',list:tinyFront,
    name:'短碼跟注全下，還有幾家沒行動？',summary:'從 2bb 的 65s 和 A2o 比到 5bb 的 KTo。換個位置，哪些牌反而跟得少？換個人推，哪幾組牌讓你想跟？'},
  {key:'tiny-call-queen-ten',list:tinyMiddle,
    name:'前位直接推，哪些踢腳值得跟？',summary:'CO 拿 QTs 能跟 6bb，換成 JTs 卻要棄牌。再拿 44、KJs 和 ATo，看看 7 到 9bb 的對手多推幾組小 Ax 對誰有利。'},
  {key:'tiny-call-threes',list:tinyButton,
    name:'CO 直接推，BTN 拿小對子和小 Ax 怎麼跟？',summary:'33 在 3bb 幾乎全棄，到了 4bb 卻全跟。再從 A2o 一路換到 A8o，算算哪些對局會因為踢腳大一級就改變。'},
  {key:'tiny-call-third-ace',list:tinyLater,
    name:'一個人全下，另一個人已經跟了',summary:'從 2bb 的 A2o 和 65s 到 7bb 的 QJs，看 BTN 跟兩家怎麼選。再把兩盲的牌一起算進去，估計 BTN 有多常能單挑。'},
];
