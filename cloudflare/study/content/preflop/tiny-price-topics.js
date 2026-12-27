import {tinyNine} from './tiny-price-nine.js';
import {tinyAces} from './tiny-price-aces.js';
import {tinyMiddle} from './tiny-price-middle.js';
import {tinyButton} from './tiny-price-button.js';
import {tinySix} from './tiny-price-six.js';
import {tinySeven} from './tiny-price-seven.js';
import {tinyLate} from './tiny-price-late.js';

export const tinyPriceTopics=[
  {key:'tiny-price-nine',list:tinyNine,
    name:'只剩 9bb，UTG 開到 2bb，誰會推回來？',
    summary:'拿 A9o 或 Q9s 看同樣的全下。再換到大盲，KQs 能推，還有沒有更好的選擇？'},
  {key:'tiny-price-nine-aces',list:tinyAces,
    name:'9bb 只看見 AA 開到 2bb，能怎麼驗算？',
    summary:'先拿 AA 比較對誰的全下分得更多，再到大盲拿 AKo，驗一次低頻明細能不能直接當成對手範圍。'},
  {key:'tiny-price-nine-ten',list:tinyMiddle,
    name:'9bb，中間位置開到 2bb 後的邊界牌',
    summary:'用 KTo 和 22 比較一次棄牌的代價，再從 A9o 開池換到對手手裡的 A8o。'},
  {key:'tiny-price-button-queen',list:tinyButton,
    name:'6bb 到 9bb，BTN 開到 2bb 只剩兩盲',
    summary:'先拿 Q3s 和 T9o 等兩盲推，算同樣補 4bb 或 7bb 要分到多少。再換到大盲，22 只要 1bb 還會棄牌嗎？'},
  {key:'tiny-price-six-jack',list:tinySix,
    name:'6bb 開到 2bb，剩下 4bb 要怎麼打？',
    summary:'從 UTG+1 的 QJo 換到 LJ 和 HJ，再拿 55 面對這三個位置開池，看哪些牌推跟之間只差一點。'},
  {key:'tiny-price-seven-king',list:tinySeven,
    name:'7bb，第一步很少開，第二步還要跟嗎？',
    summary:'先拿 KTs 看七個座位推回來，再試 JTo 和 A7o。起手不值得開池，輪回自己卻值得跟，差別在哪裡？'},
  {key:'tiny-price-seven-nine',list:tinyLate,
    name:'7bb 和 8bb，誰會用更大的踢腳推你？',
    summary:'J9s 怕 K9o，Q9s 怕 KQo。數完對手的組數，再用 A3o 試一次，輸踢腳的對局都不值得跟嗎？'}
];
