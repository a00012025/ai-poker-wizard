import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {ev,premium} from '../final/seat-evidence.js';

const seats=['UTG','UTG+1','LJ','HJ'];
const back=(t,p)=>[p==='UTG'?'cold':'fu',t,p,'back'].join('-');
const blind=(t,p)=>[p==='UTG'?'cold':'od',t,p,'SB'].join('-');
const chips=p=>back(8026,p),prizes=p=>back(11601,p);
const bySeat=fn=>()=>seats.map((p,i)=>[p,fn(p,i)]);
const allIn=(p,h)=>versus(blind(8026,p),h,'RAI');
const blinds=[8026,11601].flatMap(t=>seats.map(p=>blind(t,p)));
const rivals=['UTG+1','UTG','LJ','HJ'].flatMap(p=>[chips(p),prizes(p)]);

export const shortPrice={
  id:'bubble-seven-short',title:'小盲推 10bb，A7s 能從哪一位開始跟？換成 A6s 呢？',
  tags:['翻前','ICM','Chip EV','泡沫','千人賽','10bb','UTG','UTG+1','LJ','HJ','SB','A6s','A7s','66','77'],
  nodeIds:[...rivals,...blinds],focus:'A7s',holding:'As7s',
  focusByNode:Object.fromEntries(blinds.map(id=>[id,'66'])),
  thirdStudy:'third/8026/UTG+1-back/A7s/model/11601',
  pressurePreset:{id:'t11601',hero:1,villain:6,pressureMetric:'rp'},
  intro:'先只算籌碼。UTG 棄牌，你在 UTG+1 有 50bb，拿 A♠️7♠️ 開到 2bb。一路棄到小盲，他把 10bb 全推，大盲棄牌。底池 14bb，你要再跟 8bb。',
  question:'跟完是 22bb，按籌碼算需要 36.36% 權益。如果手上換成 A♠️6♠️，同花 A 的踢腳只差一點，這次還能跟嗎？',
  feedback:'A7s 每次跟，A6s 每次棄。往後坐一位，換到 LJ，兩手都跟。先從小盲推的兩個口袋對找出這一點差距值多少，再把名次獎金放回來。',
  sections:[
    {title:'四個位置，剛好有一個位置要分開打',paragraphs:[
      '保持每張椅子上的籌碼不變。UTG 有 45bb、UTG+1 有 50bb、LJ 有 35bb、HJ 有 25bb。每次都輪到你第一個開池，都是開到 2bb，後面只有 10bb 的小盲全下，大盲也都棄了。',
      '你在 UTG，A6s 和 A7s 都棄牌，A7s 跟注比棄牌少約 0.032bb。到 UTG+1，A7s 跟注已經多約 0.074bb，A6s 還少約 0.065bb。再往後移到 LJ，連 A6s 跟注也比棄牌多約 0.080bb。',
      '兩手在四個位置都會開到 2bb。小盲最多只能贏你 10bb，跟完就攤牌，沒有翻牌以後的下注，也不必怕大盲再加注。',
    ],chart:chart('只算籌碼，跟注全下比棄牌多幾個大盲？',()=>seats.flatMap(p=>
      ['A6s','A7s'].map(h=>[p+' '+h,gap(chips(p),h,'C','F')])),
    '每次都拿現在棄牌來比。先前開池的 2bb 已經在底池裡，不用再扣一次。',null,'bb')},
    {title:'你坐得越後面，小盲多推哪些牌？',paragraphs:[
      '只算籌碼這桌，面對 UTG，小盲拿 A8s、A9s、A9o 都不推。改由 UTG+1 開池，這三手幾乎都推。你拿 A7s，怕的正是和他一起中 A，最後比踢腳。',
      '所以從 10.43% 增加到 12.47%，多出來的牌並非每手都對你有利。再看 LJ，小盲連 44 都從幾乎不推換成每次推。換成 HJ，KJo 也有約 43% 會推進來。',
      '現在兩手都是 A 高，對 44 都有兩張比 4 大的牌。換一個口袋對，兩手就有差了。',
    ],chart:chart('只算籌碼，小盲對哪個位置推得多？',bySeat(p=>rate(blind(8026,p),'RAI')),
    '每列看小盲拿到的所有手牌，不限定你已經拿了哪兩張。','jam')},
    {title:'小盲拿 66，你的第二張牌還能不能幫你？',paragraphs:[
      '回到 UTG+1。小盲拿 66 或 77 都會推。你拿 A♠️7♠️，對 66 有兩張高牌，對 77 卻只剩 A 一張高牌。幸好你手裡的 7 也擋掉了三組 77。小盲還有六組 66、三組 77。',
      '換成 A♠️6♠️，這兩個數字剛好對調。小盲只剩三組 66，卻有六組 77。遇到任何一組，能讓你靠一對反超的高牌都只剩 A。',
      '只挑這九組攤牌，A7s 平均約有 42.39% 權益，A6s 約有 33.30%。兩手都擋三組口袋對，可是擋到哪一對，差了 9%。',
    ],chart:chart('小盲只拿這兩個口袋對時，兩手同花 A 的攤牌權益',()=>['66','77'].flatMap(pair=>
      ['A6s','A7s'].map(h=>[h+' 對 '+pair,percent(allIn('UTG+1',h).kept.find(r=>r.name===pair).eq)])),
    '圖中每列只對一個牌型。內文的九組平均則依每次剩下的 66 和 77 組數加權。')},
    {title:'把這兩手口袋對算進完整範圍，跟注還划算嗎？',paragraphs:[
      '估算小盲面對 UTG+1 推的所有牌，扣掉你手上的牌後，A6s 約有 35.94% 權益，A7s 約有 36.66%。跟注門檻 36.36% 正好落在中間。',
      '再試一次，假設小盲其他牌全照舊，只把 66 和 77 拿掉。A6s 約有 36.12%，A7s 約有 36.26%。兩手距離只剩 0.14%，連 A7s 的估計值都掉到門檻下方。',
      '比較兩種行動時，以 Chip EV 解的跟注與棄牌 EV 差為準。這裡按兩家牌型估算，沒有把另外六家已經棄掉哪些牌一起算進去。差距不到 1% 時，適合拿來找原因，很難只靠估算決定跟或棄。',
    ],chart:chart('A7s 對小盲原本整個全下範圍的估計攤牌權益',bySeat(p=>percent(allIn(p,'A7s').eq)),
    '四個位置都把 66 和 77 算進去。只算籌碼，平手平分。')},
    {title:'泡沫前，怎麼只剩 UTG+1 會跟？',paragraphs:[
      '現在是千人賽剩 152 人。八家的籌碼不動，跟注價格不動。這次拿 A7s，UTG 仍然棄，UTG+1 有 99.79% 跟注。坐到 LJ 和 HJ，原解卻都改成每次棄牌。',
      '回去看小盲。對 UTG+1，他還有 10.75% 推到底。碰上 LJ 降到 10.31%，對 HJ 剩 10.10%。剛才只算籌碼時，一路到 HJ 還會增加的趨勢不見了。',
      '逐手找一個例子。你在 UTG+1 開池，小盲拿 55 有約 86% 會推。你換到 LJ 或 HJ，他拿 55 就不推了。原本你有兩張高牌的對局，又少了一些。',
    ],chart:chart('剩 152 人，A7s 跟注全下和棄牌的獎金 EV 差多少？',bySeat(p=>gap(prizes(p),'A7s','C','F')),
    '跟注仍然只補 8bb。這張圖用獎金 EV，不能直接跟用 bb 表示的 Chip EV相減。',null,ev)},
    {title:'每個人都能淘汰小盲，輸掉同樣的籌碼卻有差',paragraphs:[
      '在 UTG+1，你輸了還有 40bb。換成 HJ，輸了就從 25bb 變成 15bb。不會立刻出局，還是會影響你進錢圈的機會。',
      '把兩人打光有效籌碼時，考慮名次獎金後多需要的勝率稱作風險溢價。對這位小盲，UTG+1 不到 1%，HJ 超過 2%。兩人都比小盲深，壓力仍有明顯差距。',
      '這是比較兩家打光的風險。你已經開到 2bb，跟注只要補 8bb，輸贏金額和牌局開始時不同。想知道這一次能不能跟，直接比上一張圖各位置的跟注與棄牌 EV。',
    ],chart:chart('泡沫前，各位置對 10bb 小盲的風險溢價',bySeat((p,i)=>premium(11601,i,6)),
    '看開池者對小盲的方向。不能把這些數字直接加到 36.36% 的跟注門檻上。',null,' 個百分點')},
  ],
  rule:'小盲已經全下、大盲也棄了，先用底池算籌碼門檻。兩手剛好落在門檻兩側，就找一找哪個口袋對讓你從一張高牌變成兩張。泡沫前還得重看對手推哪些牌，和你輸掉這次跟注還剩多少。',
  transfer:'你在泡沫前的 UTG+1。既然 A7s 仍然能跟，A6s 換到後面兩個位置會不會也和只算籌碼時一樣，從 LJ 開始就能跟？',
  resolution:'這桌 A6s 在四個位置都棄。光看 UTG+1，A6s 跟注就比棄牌少約 0.015 的獎金 EV。換去 LJ 或 HJ，小盲推的牌和你能承受的損失都變了，不能照搬原來的分界。',
};
