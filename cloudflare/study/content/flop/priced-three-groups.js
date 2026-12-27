import {tenEight,checkDraw} from './priced-three-draw.js';
import {fourFacing,sixFacing} from './priced-three-tens.js';
import {straight,jackTen} from './priced-three-pairs.js';
import {fourthKing,spadeQueen} from './priced-three-kings.js';
import {rareCheck} from './priced-three-rare.js';
import {ahead,alreadyIn} from './priced-three-ahead.js';
import {tenSeats} from './priced-three-seats.js';
import {pocketQueens,leadQueen} from './priced-three-queens.js';
import {nines} from './priced-three-nines.js';
import {halfPot,smallPair} from './priced-three-ace.js';
import {redQueen,wheel} from './priced-three-red.js';

export const pricedThreeGroups=[
  {key:'priced-three-button',list:[tenEight,fourFacing,sixFacing,checkDraw,straight,jackTen],
    name:'大盲 3bet，BTN 的 T8 和 JT 怎麼打？',
    summary:'30bb 的 T8 從聽花、雙頭順一路打到最大順。遇到全下，先查對手會推哪些 AK。到了 J88，一對 J 比三條 8 還常加注。'},
  {key:'priced-three-check',list:[spadeQueen,fourthKing,rareCheck],
    name:'大盲過牌，BTN 打一成底池能贏什麼？',
    summary:'K72 多一張黑桃，誰會過牌加注？KKK 看大盲怎麼猜最後一張 K 的去向。A64 難得過牌，算棄牌率連不到百分之一組的牌都要留下。'},
  {key:'priced-three-first',list:[ahead,alreadyIn,tenSeats],
    name:'HJ 先推，還是等 BTN 打了才推？',
    summary:'兩家打光都是 62.5bb。從 765 的小口袋對、J97 的雙黑桃 AK，一路追到 J53 的紅心 T8，看誰已經放了第一注。'},
  {key:'priced-three-pocket',list:[pocketQueens,leadQueen,nines],
    name:'HJ 和 BTN，哪一家的口袋對比較怕被加注？',
    summary:'拿 QQ 遇到過牌全下，紅心放在哪裡有差嗎？換成 99，翻到葫蘆，兩邊被加注後的權益反而相差近四成。'},
  {key:'priced-three-deeper',list:[halfPot,smallPair,redQueen,wheel],
    name:'30bb 到 60bb，底池愈深就愈常跟嗎？',
    summary:'AKK 先拿 QQ 迎戰領打，換到 HJ 比較 88 和 22。接著追一手 Q 高聽花，最後檢查拿最大同花還怕哪張河牌。'}
];
