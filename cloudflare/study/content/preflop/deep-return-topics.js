import {aceTen,acePrice} from './deep-return-ace-ten.js';
import {wheel,fives,kingJack} from './deep-return-six-six.js';
import {aceJack,queenJack} from './deep-return-blind-jams.js';
import {pairPrice,thinRange,smallFifty} from './deep-return-narrow.js';
import {aceOutside,tens,kings} from './deep-return-forty.js';
import {smallFour,aceFour,lateAces,hundred,seventyNine} from './deep-return-large.js';

export const deepReturnTopics=[
  {key:aceTen.id,list:[aceTen,acePrice],
    name:'35bb 開池，小盲加到 8.3bb 或直接推，ATo 還能跟嗎？',summary:'從 UTG 一路換到 BTN，先把平跟、推回去和跟注全下分開，再查小盲有多少 KQo 會跟到底。'},
  {key:wheel.id,list:[wheel,fives,kingJack],
    name:'35bb 開池遇到 6.6bb，拿哪幾手推回去？',summary:'從 UTG 的 ATs 和 A5s 做起，數清對方先加注再跟到底的組合。再換到後位，檢查小對子和同花 K 各自保留跟注的好處。'},
  {key:aceJack.id,list:[aceJack,queenJack],
    name:'大盲直接推，哪張高牌還有用？',summary:'一起算 35bb 和 40bb 的跟注價格，從 AJs、AQo 和 KQs 找出讓勝率換邊的幾組牌。'},
  {key:pairPrice.id,list:[pairPrice,thinRange,smallFifty],
    name:'30bb 到 50bb，遇到很少見的全下怎麼讀？',summary:'從 77 換成 99，檢查對手有沒有推你擋到的牌。再看兩個極少出現的例子，學會分開解讀跟注比例、EV 和單挑估算。'},
  {key:aceOutside.id,list:[aceOutside,tens,kings],
    name:'40bb 遇到 3bet，想讓哪幾手繼續跟？',summary:'從 AQo 碰到小盲的兩種加注開始，再用中對子和大對子，看你推回去後留下哪些跟注。'},
  {key:smallFour.id,list:[smallFour,aceFour,lateAces,hundred,seventyNine],
    name:'60bb 和 100bb，哪些牌適合 4bet 後保留後手？',summary:'先看 AA 用什麼尺寸能讓 AQo 跟注，再比較小同花 A 平跟、4bet 和直接推的 EV，最後看對手怎麼用 AK 回應。'},
];
