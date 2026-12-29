import {frontSeats} from './endgame-table-front.js';
import {nineSwitch,nineSuit} from './endgame-table-calls.js';
import {shortButton} from './endgame-table-button.js';
import {middleSeats} from './endgame-table-middle.js';
import {lastPrices} from './endgame-table-last.js';

export const endgameTableTopics=[
  {key:frontSeats[0].id,list:[...frontSeats,nineSwitch,nineSuit],
    name:'剩三桌和兩桌，從前位看到 15bb 大盲',
    summary:'從前位開池走到大盲拿 ATs 或 KJs 推滿。再坐回 HJ，比較 JTs 和 KTs 會碰上哪些推牌，最後把 A9 換一張花色再算一次。'},
  {key:shortButton[0].id,list:shortButton,
    name:'BTN 20bb，兩盲 10bb 和 15bb',
    summary:'從 77 看 BTN 推滿與開到 2bb 的差別，再跟著大盲的 T9s 和 BTN 的 88 走到最後。BTN 棄牌時，換成兩盲比 A5s 和 A9s。'},
  {key:middleSeats[0].id,list:middleSeats,
    name:'同樣是 34bb 的大盲，誰能拿走誰的賞金？',
    summary:'先坐前位找出 66 和 55 的分界，再換到大盲，算 TT 推 22bb 和 26bb 的風險。HJ 和 CO 互換開池時，99 和 A4s 也有自己的選擇。'},
  {key:lastPrices[0].id,list:lastPrices,
    name:'只差 2bb 能淘汰誰，8bb 和全下怎麼選？',
    summary:'大盲 34bb 先看 BTN 32bb，從 66 和 77 走到 AJs。換小盲開到 4bb，AQo 和 AJo 又走不同的路。最後檢查兩個一般賽的罕見全下。'},
];
