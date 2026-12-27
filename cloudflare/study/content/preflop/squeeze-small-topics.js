import {twoEights} from './squeeze-small-pairs.js';
import {queenNine,aceJack} from './squeeze-small-flops.js';
import {queenPrice,twoTens,lateTen} from './squeeze-small-forty.js';
import {twoQueens,nines} from './squeeze-small-fifty.js';
import {withoutFlat,twoJacks} from './squeeze-small-sixty.js';
import {pairJacks,jackCost} from './squeeze-small-eighty.js';
import {wheelCost,bigPrice} from './squeeze-small-hundred.js';

export const squeezeSmallTopics=[
  {key:twoEights.id,list:[twoEights],
    name:'小盲拿著對子，要不要一次擠到全下？',summary:'先從 30bb 的 88 比較平跟和兩種加注，檢查前面兩家各留下多少更大的對子，再看同桌的 77 和 99。'},
  {key:queenNine.id,list:[queenNine,aceJack],
    name:'35bb 面對一開一跟，中了頂對要怕誰？',summary:'從 Q9s 和 AJs 走到指定翻牌，數出原來平跟的人帶走多少高牌。換一個跟注座位，看看小盲何時值得加到 9.2bb。'},
  {key:queenPrice.id,list:[queenPrice,twoTens,lateTen],
    name:'40bb 小盲的兩種擠壓大小，哪一種值得選？',summary:'先固定加注大小看 AQo，再比較 JTs 和 KTs 各擋住誰。最後用後位跟注的例子檢查，少碰到大對子會不會就應該多推。'},
  {key:twoQueens.id,list:[twoQueens,nines],
    name:'50bb 面對一開一跟，同一個加注大小，哪些牌值得推？',summary:'AQs 和 AQo 只換花色，99 則固定 BTN 平跟，逐桌比較留到翻牌和一次全下的得失。'},
  {key:withoutFlat.id,list:[withoutFlat,twoJacks],
    name:'60bb 小盲擠壓，先查能不能平跟',summary:'從 99 的加注比例辨認哪些動作有得選，再看同花的 QJ 和 KJ 遇到相同價格時，為什麼更好的 K 未必更想直接推。'},
  {key:pairJacks.id,list:[pairJacks,jackCost],
    name:'80bb 開池後有人跟，小盲怎麼看加注比例？',summary:'JJ 五桌都擠壓，QQ 偶爾推，AJo 則從棄掉一大半變成每次都玩。分開看能選的動作、手牌組合和改選另一個動作的損失。'},
  {key:wheelCost.id,list:[wheelCost,bigPrice],
    name:'100bb 能加到 11.5bb，哪些牌想留籌碼？',summary:'用 A2s、A6s、K9s 檢查跟注的邊界，再換 QQ 和 AA，比較平跟、擠壓和直接全下的代價。'},
];
