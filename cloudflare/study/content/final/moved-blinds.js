import {cutoffTen,cutoffTwelve} from './moved-cutoff.js';
import {smallFour} from './moved-small.js';

export const movedBlinds=[
  {key:cutoffTen.id,list:[cutoffTen,cutoffTwelve],
    name:'CO 固定 13bb，大盲從 7bb 換成 16bb',
    summary:'除了大盲，BTN 和小盲也能回應，先從 ATs 和 ATo 的差別看誰能讓 CO 出局，再算拿 98s 留 1bb 和直接推各有什麼代價。'},
  {key:smallFour.id,list:[smallFour],
    name:'4bb 短碼坐在大盲，還是剛從 CO 棄牌？',
    summary:'小盲有 14bb，從 54s 開始算能不能只補半盲。再固定大盲有 16bb，分清楚哪些牌改動很大，真的選錯卻只差一點。'},
];
