import {shallowBlinds} from './moved-big-shallow.js';
import {twentyBlinds} from './moved-big-twenty.js';
import {thirtyBlinds} from './moved-big-thirty.js';
import {seventeenBlinds} from './moved-big-seventeen.js';
import {fortyBlinds} from './moved-big-forty.js';
import {swapBlinds} from './moved-big-swaps.js';
import {coverBlinds} from './moved-big-cover.js';
import {isolateBlinds} from './moved-big-isolate.js';
import {returnBlinds} from './moved-big-return.js';
import {coldBlinds} from './moved-big-cold.js';
import {lastBlinds} from './moved-big-last.js';

export const movedBigGroups=[
  {key:'moved-big-four',list:shallowBlinds,
    name:'大盲只剩幾個盲注，還能怎麼防守？',summary:'先拿 4bb 的 72o，分開算平跟和推的價格。再看開池的人身後有哪些短碼、直接全下會留下哪些牌，換一手同花牌會不會有差。'},
  {key:'moved-big-fourteen',list:twentyBlinds,
    name:'均碼 20bb，大盲拿到同一手牌該推還是跟？',summary:'兩桌的短碼都推 14bb，先看 A8o 該跟誰。換成開到 2bb，從口袋對子和不同花的邊緣牌練習判斷。'},
  {key:'moved-big-ace-eight',list:thirtyBlinds,
    name:'大盲手上的 17bb，該留多少打翻牌？',summary:'從兩桌均碼 30bb 的 A8s 和 22 出發，再固定 LJ 的深度換大盲，最後對照兩次價格相近的全下。'},
  {key:'moved-big-button-nine',list:seventeenBlinds,
    name:'17bb 的大盲推回來，CO 和 BTN 該跟嗎？',summary:'從 K9s 的跟注門檻，算到開池後拿 A7o 和 A8o 跟注全下的組合數。再換到決賽桌，看看六家棄牌怎麼讓 ATo 追過 A9s。'},
  {key:'moved-big-utg-eights',list:fortyBlinds,
    name:'大盲 45bb，誰開池會讓你換個打法？',summary:'三桌大盲籌碼相同，UTG 卻從 15bb 到 100bb。沿著開池位置看口袋對、同花牌和不同花牌的跟注邊界，再看小盲原本有多少籌碼。'},
  {key:'moved-big-sixteen',list:swapBlinds,
    name:'同一組籌碼換座位，大盲哪些牌跟著換打法？',summary:'固定八份籌碼，讓 16bb 和 58bb 換位，再找兩家有效籌碼相同、出局風險卻換人的情境。最後看 BTN 開到 2.1bb 時，22bb 和 34bb 的大盲怎麼打。'},
  {key:'moved-big-jack-eight',list:coverBlinds,
    name:'大盲有 52bb，能讓每個人出局',summary:'固定一桌，換六個位置先開池。J8s 和 AJs 哪手更想把 KJo 留下來？再找拿 88 直接推的時機。'},
  {key:'moved-big-isolate-king',list:[...isolateBlinds,...returnBlinds],
    name:'小盲推 10bb，大盲有 15bb 要隔離嗎？',summary:'先拿 KQs 分開算兩人和三人攤牌的底池，看 AJo 能壓住哪些小盲的推牌。換回開池者，拿 KQs 和 AQo 算跟注門檻，最後用 55 對照 CO 和 BTN 跟到底的牌。'},
  {key:'moved-big-cold-king',list:[...coldBlinds,...lastBlinds],
    name:'前面已經有人 3bet，大盲 34bb 還能怎麼打？',summary:'拿 KQs 算出兩家對手各能跟多少，再看大盲的 AA 會用哪個尺寸。換成三個同樣有 10.5bb 的底池，練習 AJo、88 和 99 怎麼選。沿著兩盲的全下，查清楚身後剩誰能跟。'},
];
