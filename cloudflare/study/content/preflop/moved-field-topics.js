import {aceEight,fiveCall,jackTen} from './moved-field-eight.js';
import {aceKing,sixes} from './moved-field-lojack.js';
import {trap,jackKicker,tenNine} from './moved-field-thirty.js';
import {jacks,kingTen} from './moved-field-thirty-front.js';
import {kingFlat} from './moved-field-king-flat.js';
import {eightSize,kingQueen} from './moved-field-forty.js';
import {smallFives,jackOnButton} from './moved-field-forty-late.js';
import {queenTen,tensBehind} from './moved-field-sixteen.js';
import {deuces,wheelAce} from './moved-field-late-odds.js';
import {twelveFours,halfStack,ninesOpen} from './moved-field-four-left.js';
import {eightJack,lowAce} from './moved-field-two-aces.js';
import {nineNext,kingStack,jacksMore} from './moved-field-two-prices.js';
import {rareEight} from './moved-field-rare-eight.js';
import {twoPots,jackPrice} from './moved-field-opener.js';
import {queenReturn,catchSeven} from './moved-field-six-return.js';
import {queenBack,fiveBack} from './moved-field-six-half.js';
export const movedFieldTopics=[
  {key:aceEight.id,list:[aceEight,fiveCall,jackTen,aceKing,sixes],
    name:'短碼開池，輪到你要打多大？',summary:'從 HJ 推 8bb 開始，把 A8o 換到 CO 和 BTN。再看短碼只開到 2bb 時，平跟、3bet 和全下各適合哪些牌。'},
  {key:trap.id,list:[trap,jackKicker,tenNine,jacks,kingTen,kingFlat],
    name:'平均 30bb，誰能跟滿你的全下？',summary:'你在 CO 拿 AA，從 15bb 換成 75bb，哪裡會改成 3bet？再比較兩種 AJ 和三手同花連張，最後看 HJ 平跟 AKs，CO 會拿哪些牌推。'},
  {key:eightSize.id,list:[eightSize,kingQueen,smallFives,jackOnButton],
    name:'前位開到 2bb，要不要打光？',summary:'固定 BTN 25bb、大盲 45bb，對照三桌的 88、KQ、55 和 KJs。換了開池者和自己的籌碼，改成哪個動作損失的 EV 最多？'},
  {key:queenTen.id,list:[queenTen,tensBehind,deuces,wheelAce],
    name:'平均 40bb，輪到你要跟還是加？',summary:'前位 16bb 開池，拿 QTs 和 TT 先看誰能跟到底。換到 CO 和 BTN，再檢查 22 跟進去的隱含賠率和 A2s 的 3bet 尺寸。'},
  {key:twelveFours.id,list:[twelveFours,halfStack,ninesOpen,eightJack,lowAce],
    name:'只剩 4bb 的人，坐在你前面還是後面？',summary:'換兩桌平均 20bb 的座位。先讓 BTN 拿 44 跟注全下，換到 CO 只有 4bb 仍會平跟，再看 99 要怎麼處理前位開池。'},
  {key:nineNext.id,list:[nineNext,kingStack,jacksMore,rareEight],
    name:'先開 2bb 或直接推，輪到你有什麼差別？',summary:'看 BTN 拿 A9s 遇到 14、16bb 全下，再用 KQo 和 55 比較四桌 CO 的推牌。碰到 LJ 只開 2bb，拿 JJ 要跟、加到 5.5bb 還是推？'},
  {key:twoPots.id,list:[twoPots,jackPrice],
    name:'都補 18bb，跟誰比較賺？',summary:'每人 20bb，拿 88 和 KQs 在 UTG 開池，遇到 BTN 或大盲全下。再換 LJ 與 HJ 的 AJo，看少推一手 A7o 會影響誰的權益。'},
  {key:queenBack.id,list:[queenBack,fiveBack,queenReturn,catchSeven],
    name:'小盲加到 6.5bb，輪回你要推嗎？',summary:'每人 30bb，從 UTG+1 換到 HJ 開池，看 AQo 跟 AQs 為什麼選不同打法。再試著只拿翻牌中三條的好處，算一次 55、77 能不能跟。最後換到小盲，AJo 或 77 還要補 23.5bb，對手少推哪一手會讓你改變決定？'},
];
