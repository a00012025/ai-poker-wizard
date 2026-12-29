import {queenJack,sixes,tenOff} from './short-price-early.js';
import {kingTen,deuces} from './short-price-late.js';
import {wheel,aceJack} from './short-price-flat.js';
import {lastEight} from './short-price-after.js';
import {aceNine} from './short-price-open.js';
import {nines,five,fiveBlinds} from './short-price-extra.js';
import {jackTen,aces} from './short-price-family.js';
import {kingQueen,aceQueen} from './short-price-twenty-five.js';

export const shortPriceTopics=[
  {key:queenJack.id,list:[queenJack,sixes,tenOff,kingTen,deuces],
    name:'前面直接推，怎麼決定跟不跟？',summary:'從小盲的 QJs 開始，試著換掉推牌的人，再換自己後面還有幾家。看看哪些牌跟注只差一點，哪些牌跟錯會多損失一個大盲。'},
  {key:wheel.id,list:[wheel,lastEight,aceJack,jackTen,aces],
    name:'開到 2bb，前面多了一家平跟',summary:'先用 A4s 比較 UTG 和 LJ 開池，再由 HJ 平跟。看多了兩個大盲的底池，哪些原本能推的牌會棄，哪些原本會跟的牌反而要推。'},
  {key:aceNine.id,list:[aceNine,nines,five,fiveBlinds,kingQueen,aceQueen],
    name:'對手開到 2bb，哪些牌值得再加注？',summary:'固定 BTN 拿 A9s，換四個位置開池，看誰最願意跟注全下。從 10bb 到 25bb，再比較哪些牌會從直接推改成非全下 3bet。'},
];
