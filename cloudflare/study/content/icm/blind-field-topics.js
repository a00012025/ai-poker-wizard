import {bubbleLimps} from './blind-field-bubble-limp.js';
import {shortLimps} from './blind-field-short-limp.js';
import {shortOpens} from './blind-field-short-open.js';

export const blindFieldTopics=[
  {key:shortOpens[0].id,list:shortOpens,
    name:'小盲 10bb 開到 2bb，大盲 15bb 怎麼回應？',
    summary:'先拿 72s 和 62s 找跟注的界線，再看 ATs 加到 9.9bb 和 4.5bb，兩種加注讓對手留下多少籌碼？'},
  {key:shortLimps[0].id,list:shortLimps,
    name:'小盲補盲，大盲能免費看翻牌',
    summary:'拿 72o 先加注，QQ 卻過牌。再到最後三桌，大盲把 54o 推出去，換成 54s 卻選擇過牌。'},
  {key:bubbleLimps[0].id,list:bubbleLimps,
    name:'泡沫前的 10bb 小盲，極少補盲的那一次',
    summary:'不到一組的補盲能告訴你什麼？先拿大盲的 99 看小盲留下多少大對子，再換成小盲拿 54s 和 QJs，分開算兩個價格。'},
];
