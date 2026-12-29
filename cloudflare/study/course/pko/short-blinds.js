import {evidence,rates} from './figures.js';

const near=['k10204','k11996','k11969'];
const stages=['180 人','160 人','152 人'];

export const shortBlinds={
  nodeIds:['k11969-BB-SB'],focus:'T9s',holding:'Ts9s',
  id:'bubble-hunt-ten-nine',unit:'core-pko-bubble',
  sources:['bubble-hunt-eights','early-prize-short-limp','@late-prize-eight-seven','endgame-table-free-ace','endgame-table-small-nine'],
  title:'盲戰剩 10bb，小盲先推、開到 2.25bb 或 limp，大盲怎麼分配對子和同花連張？',
  intro:'千人 PKO 剩 152 人。SB 有 10bb，BB 有 15bb。你在 BB 拿 T9s，小盲開到 2.25bb，你有接近九成會推回去。但如果小盲直接推滿 10bb，你卻每次棄牌。兩人打光，BB 都是再投入 9bb，爭取 21bb 和小盲的賞金。這兩次的差別在哪裡？',
  sections:[
    {title:'先從小盲的 88 和 Q9o 看起',paragraphs:[
      '從剩 180 人到 152 人，SB 直接推的範圍從 42% 縮到 29%。通常會先想到，Q9o 這種踢腳不大的不同花牌要少推。再往對角線看，原本一次也不推的 88，卻改成幾乎每次都推。',
      '看剩 152 人這張圖。小盲的 AA 和 Q9o 都有超過九成開到 2.25bb。88、55、44 和 T9s 卻大多直接推。要是只把 2.25bb 當成一段中等牌力的範圍，會多算好幾手中小對子，也會低估自己撞到 AA 的機會。',
      '對 44 而言，讓大盲拿兩張高牌棄牌很有價值。AA 則希望讓大盲保留反推的機會。開到 2.25bb 比直接推，AA 多約 0.29 獎金 EV。Q9o 雖然同樣常開到 2.25bb，兩種打法卻只差約 0.002。',
    ],range:{label:'前面六家棄牌，SB 先入池的範圍',ids:near.map(k=>k+'-SB'),labels:stages,hand:'88',after:0},
    comparison:rates('小盲直接推 10bb 的頻率',near.map(k=>k+'-SB'),stages,
      [['整體','jam'],...['AA','88','55','Q9o','T9s'].map(h=>[h,'jam',h])],'Q9o 和 88 在最後兩個階段往相反方向調整，55 和 T9s 都繼續推。',1)},
    {title:'大盲主動推，還多了哪一種贏法？',paragraphs:[
      '小盲開到 2.25bb，底池 4.25bb。BB 推滿，SB 還要再補 7.75bb，跟輸就出局。BB 的 T9s 面對 Q9o，兩家都中 9 時會輸踢腳。全下能不能讓這類牌棄牌，直接影響 T9s 想不想推。',
      '看 BB 的獎金 EV，T9s 推比平跟只多約 0.002，幾乎打平。反而是對子比較有規律。22 推比跟多約 0.042、55 多約 0.015，到了 77 和 88 卻分別少約 0.030、0.049。以小盲常開到 2.25bb 的 K7o 為例。BB 拿 22，對手的 K 和 7 都能中對反超。換成 88，只有 K 比自己大，平跟還能利用位置向弱牌拿價值。',
      '換成小盲先推，T9s 沒有讓對手棄牌的機會，還要對付直接推的 88、A5s 等牌。跟注比棄牌少約 0.24。往右上找相鄰的 JTs，跟注卻多約 0.09。對手的 T9s 也會推，兩家都中 T 時，這次是 JTs 踢腳較大。',
    ],range:{label:'剩 152 人，BB 面對 SB 的三種入池方式',ids:['k11969-BB-SB','k11969-BB-SB-jam','k11969-BB-limp'],labels:['開 2.25bb','推 10bb','limp'],hand:'T9s',after:0}},
    {title:'輪到小盲，哪些比 T9s 強的 9 會棄牌？',paragraphs:[
      '還是剩 152 人，SB 開到 2.25bb，BB 推到 10bb。小盲拿 Q9o 或 J9o，兩手每次都棄。Q9o 跟比棄牌少約 0.38 獎金 EV，J9o 少約 0.66。剛才 BB 的 T9s 如果只跟，翻牌中 9 可能輸踢腳，直接推卻能打掉這兩手。',
      '再往上看，K9s 和 KTs 都每次跟，AA 也全跟。Q9o 會棄牌，說明了為什麼 T9s 能推。還有這麼多壓制自己的牌願意跟，也就不必因為 T9s 有九成推，就以為平跟錯得很嚴重。',
    ],range:{label:'SB 開到 2.25bb，面對 BB 推到 10bb',ids:['course-pko-sb-bb-10'],labels:['SB 要補 7.75bb'],hand:'Q9o',after:0}},
    {title:'小盲只補半個盲，88 怎麼連加注都省了？',explains:['bubble-hunt-eights'],paragraphs:[
      '剩 152 人，BB 拿 88 面對 limp 約 97% 過牌。先別把它記成短碼盲戰的常規打法。這時候小盲只有 0.6% 的牌會 limp，平均還不到八組。例如 KK 只有 4.5% 會 limp，六組乘回去約 0.27 組。放在不到八組的範圍裡，這一手就占了約 3%。',
      '換成剩 500 人，小盲有約 26% 的牌會 limp。BB 拿 AA、KK、JJ 每次加到 2.5bb，22 每次推。拿 AA 只加到 2.5bb，對手補 1.5bb 就能看翻牌，底池已經有 6bb，有效後手只剩 7.5bb。這個尺寸能讓更多弱牌跟注，翻後還是很容易打光。',
      '拿 22 就不同。連 87s 都有兩張高牌，讓這種牌免費看翻牌的代價高得多。BB 推 10bb 比過牌多約 0.006。換成 AA 推，卻比過牌少約 0.55。',
    ],range:{label:'都遇到小盲 limp，先看比賽前半段，再看接近泡沫時的大盲',ids:['k11580-BB-limp','k11996-BB-limp','k11969-BB-limp'],labels:['500 人','160 人','152 人'],hand:'88',after:0}},
    {title:'進圈之後，44 不推了，改成加到多少？',explains:['late-prize-eight-seven'],paragraphs:[
      '剩 100 人或 50 人，SB 都有約 29% 的牌會 limp。這時候 BB 拿 44，推的比例從 95% 降到約 4%。看完整範圍，第二次約 62% 加到 4bb，只有約三分之一過牌。',
      '加到 4bb 被跟，底池 9bb，後手 6bb。拿 44 看翻牌仍然可能遇到高牌，卻只剩三分之二個底池能下注。這個選擇跟免費過牌、保留 9bb 去打 3bb 的底池很不一樣。',
      '同一桌小盲拿 98s 和 76s，會在 limp 和直接推之間變化，87s 卻兩次都推。只看剩 50 人，76s 推和 limp 的獎金 EV 差不到 0.001。少量的頻率變化，不足以推出一條「同花連張從 87s 開始推」的規則。',
    ],range:{label:'進圈後小盲 limp，大盲的對子各自選哪個尺寸？',ids:['k10233-BB-limp','k9828-BB-limp'],labels:['100 人','50 人'],hand:'44',after:0},
    chart:evidence('late-prize-eight-seven',1,'回到小盲，三手同花連張各有幾組直接推？','每手一共四組。98s 往 limp 移動，76s 卻多推了一些。',1)},
    {title:'兩種很像全下的尺寸，需要分開記嗎？',explains:['endgame-table-free-ace','late-prize-almost-ten','endgame-table-small-nine'],
      paragraphs:[
      '剩 50 人，SB 只有約 0.5% 開到 2bb。BB 拿 ATo 遇到這個尺寸，有約 95% 加到 9.9bb。這個 0.1bb 是小盲跟完後可能留下的籌碼，大盲自己有 15bb。實戰上不需要為這個少見的開池特別背一個加注尺寸。',
      '最後三桌，遇到小盲開到 2bb，BB 拿 A9s 改成約 69% 推到 10bb。剩兩桌只推約 20%。兩次推和加到 4.5bb 的獎金 EV 都相差不到 0.001。小盲若直接推 10bb，A9s 在這兩桌卻都每次跟注。',
      '到剩三桌和兩桌，BB 遇到 limp，A5s 加到 2.5bb 從約 18% 增到 91%，T9s 卻從 81% 降到 16%。但兩次這兩手加注和過牌的獎金 EV 都差不到 0.001。值得優先分清楚的，仍然是直接推、給對手便宜的跟注機會，以及面對全下要不要跟。',
    ],chart:evidence('endgame-table-free-ace',1,'剩三桌和兩桌，BB 面對 limp 各有幾組加到 2.5bb？','有時候只差很小的 EV，就能讓同一手牌換到另一個行動。')},
  ],
  rule:'10bb 盲戰，先看 SB 這個尺寸留下哪些對子和大牌。BB 主動推能打掉有機會反超或壓制自己的牌，跟注全下卻只能靠攤牌。遇到 limp，先看對手有多常這樣打，再比較免費看翻牌和加注後的 SPR。',
};
