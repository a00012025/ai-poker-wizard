import {fourBetLevels} from './single-level-fourbets.js';
import {cutoffLevels} from './single-level-cutoff.js';
import {defences} from './single-level-defence.js';
import {deepLevels} from './single-level-deep.js';
import {middleLevels} from './single-level-middle.js';
import {shortLevels} from './single-level-short.js';

export const singleLevelTopics=[
  {key:'single-level-nine',list:shortLevels,
    name:'10 到 20bb，哪幾手還留在全下範圍？',
    summary:'從前位的 A9s 換到小盲的 66，再拿大盲的 22 看 BTN 推 20bb。自己會推的手牌，換座位還值得跟嗎？'},
  {key:'single-level-fives',list:middleLevels,
    name:'前位到中位，差一個座位或一級踢腳',
    summary:'UTG 開池比例差不多，裡面卻換了幾組 55 和 KTo。把 33 從 HJ 挪回 LJ，哪一桌還會開？'},
  {key:'single-level-offsuit-nine',list:deepLevels,
    name:'拿 KTo 和 QJo，比較開池位置和尺寸',
    summary:'同樣的 A9o，有時該先避免錯開，有時更怕漏開。再從 55bb 的 LJ 走到 160bb，看 JTo 和 QJo 的開池次數如何交換。'},
  {key:'single-level-queen',list:defences,
    name:'從 LJ 到大盲，誰還想再加注？',
    summary:'30bb 的 AQo 雖然少加注，整體 3bet 的比例卻沒少多少。換到大盲，分清 99、77 遇上誰才值得直接推。'},
  {key:'single-level-six',list:cutoffLevels,
    name:'CO 開了哪些 6，大盲又怎麼回應？',
    summary:'A6o 兩邊都是每次開池的牌。換到大盲拿 76s，看看 CO 和 BTN 的開池裡各有幾組會跟你一起配到 6。'},
  {key:'single-level-ten-call',list:fourBetLevels,
    name:'對手 4bet，剩一半籌碼和推到底有什麼不同？',
    summary:'30bb 的 ATo 和 KQo 怎麼算都很接近。再看大盲的 JTs 和 BTN 的 TT，遇到罕見的 4bet 尺寸，哪些數字還能用？'},
];
