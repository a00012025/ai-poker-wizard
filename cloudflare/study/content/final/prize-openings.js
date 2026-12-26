import {openDeepBlind} from './prize-open-deep-blind.js';
import {openShortBlind} from './prize-open-short-blind.js';
import {openMoves} from './prize-open-moves.js';
import {openOptions} from './prize-open-options.js';
import {openSizes} from './prize-open-sizes.js';
import {openCover} from './prize-open-cover.js';

export const prizeOpenings=[
  {key:'prize-open-sevens',list:openCover,heading:'同一桌換成 PKO，從開池方看賞金',
    name:'能讓誰出局，就能多打幾手？',summary:'對照 40 組千人賽決賽桌，先看 75s，再看只剩 2bb 的兩個例外。'},
  {key:'prize-open-almost',list:openSizes,heading:'兩場可以打的尺寸不一樣',
    name:'剩 6 到 12bb，PKO 多一個加注金額',summary:'先看開到 11bb 為什麼很少用，再換 7bb 的 JJ 和 8bb 的 KQs。最後看只能推或棄的三桌，換成 PKO 多了 4bb 這一注，哪些牌用得上？'},
  {key:'prize-open-missing',list:openOptions,
    name:'12bb 的那一注不見了，誰改推？',summary:'先追 CO 的 K9s，再固定 BTN 12bb 比三種盲位。最後讓 CO 和大盲交換 4bb 與 16bb，看 J8s 怎麼改。'},
  {key:'prize-open-two-threes',list:openMoves,heading:'把開池和直接推拆開看',
    name:'同樣的入池比例，換掉哪些牌？',summary:'先固定 BTN 和大盲，重算多出來的組合。再沿著 53s、44 和 K4s 看不同對手，回到前位追一次 65s。'},
  {key:'prize-open-one-behind',list:openShortBlind,heading:'小盲先決定要不要補半盲',
    name:'兩盲只差一盲，誰會先出局？',summary:'先看 10bb 對 11bb 的兩桌，再追 30bb 原本會打的 32o。接著把小盲固定在 19bb，最後找出拿不到賞金還多打牌的例子。'},
  {key:'prize-open-suited-king',list:openDeepBlind,
    name:'從 2.5bb 到 5bb，什麼牌願意加注？',summary:'先算大盲跟完還能打多深，追 KQs、T9s 和 82s 怎麼換尺寸。最後拿 65o 和 J3o，看大盲比你深時還能不能補半盲。'},
];
