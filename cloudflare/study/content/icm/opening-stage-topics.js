import {kingSeven,fiveLow,aceGap,suitedSeven} from './opening-stage-equal.js';
import {eightKicker,twoBlinds,sevenLimp} from './opening-stage-near.js';
import {wheelRebound,thirdFour} from './opening-stage-far.js';
import {firstKicker,connectorOrder,sixThree} from './opening-stage-early.js';
import {lastAce,remainder} from './opening-stage-short.js';
import {pairSwap,tenFace} from './opening-stage-blinds.js';
import {bubbleJack,bubbleTwin} from './opening-stage-bubble.js';

export const stageOpeningTopics=[
  {key:kingSeven.id,list:[kingSeven,fiveLow,aceGap,suitedSeven],
    name:'全桌 30bb，從剩 100 人到最後兩桌怎麼開？',summary:'從 UTG 的 K7s 和 J9s 開始，先看開池邊界往哪裡移，再檢查大盲跟進來的牌、被跟後的攤牌權益和開池的收益。'},
  {key:eightKicker.id,list:[eightKicker,twoBlinds,sevenLimp],
    name:'碼量接近，誰還得怕後面的人？',summary:'從 26bb、28bb 兩個相鄰位置，到 BTN 32bb 和小盲 36bb。同一桌換座位，看看大盲留下哪些牌，再回頭判斷開池、limp 或棄牌。'},
  {key:wheelRebound.id,list:[wheelRebound,thirdFour],
    name:'兩盲都是短碼，遇到大盲推 15bb，哪手能跟？',summary:'小盲 10bb、大盲 15bb。跟著 UTG 到 HJ 的開池決策，先扣除手上的牌，看大盲還多常全下，再算真的被推時要跟多少。'},
  {key:firstKicker.id,list:[firstKicker,connectorOrder,sixThree],
    name:'剩 750 人到 500 人，哪幾手牌先換位置？',summary:'千人賽拿同一手牌，對照全桌 30bb 和籌碼落在 22 到 38bb 的兩張桌。從前位的 A9o 到中後位的小同花連張，逐手檢查大盲跟與推的範圍。'},
  {key:lastAce.id,list:[lastAce,remainder],
    name:'兩盲分別有 10bb 和 15bb，先開的人怎麼選？',summary:'把 A9o 從 UTG 一路往後移。先看哪些踢腳可以開，再把大盲的推牌頻率和真的推過來時的跟注門檻分開。'},
  {key:pairSwap.id,list:[pairSwap,tenFace],
    name:'剩半場的盲戰，為什麼換一批牌推？',summary:'從每人 30bb 的小對子，到小盲只有 10bb 時的 J7o。分清楚大盲跟注機會、被跟後的權益，以及直接推和 limp 的收益差。'},
  {key:bubbleJack.id,list:[bubbleJack,bubbleTwin],
    name:'200 人賽剩 33 人，全桌 20bb 的開池界線',summary:'前四個位置先用 QJo、KTo 比從哪裡開始開。走到 CO，改用 AQo 和 AKo 比較開到 2bb 與直接推的取捨。'},
];
