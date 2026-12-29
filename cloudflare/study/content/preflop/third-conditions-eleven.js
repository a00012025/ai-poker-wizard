import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {price} from './third-conditions-price.js';
import {afterSmall,jamEquity,lineIds} from './third-conditions-blind.js';

const seats=['UTG+1','LJ'].map(opener=>({...afterSmall(12,opener),direct:'d12-'+opener+'-BB-2jam'}));
const [early]=seats,reply='br-d12-UTG+1-SB-2-RAI-F';
const large=['JJ','QQ','KK','AA'];
const contrast=f=>seats.flatMap(s=>[[s.opener+' 直接推',f(s.direct,s.open)],[s.opener+' 開，SB 推',f(s.big,s.small)]]);

export const eleven={
  id:'third-conditions-eleven',holding:'AsJd',focus:'AJo',
  nodeIds:[early.direct,...lineIds(seats),seats[1].direct,reply],
  focusByNode:{[reply]:'ATs'},tags:['翻前','Chip EV','UTG+1','LJ','BB','SB','12bb','AJo','ATs','open jam','3bet jam'],
  title:'大盲拿 AJo 都要補 11bb。底池多了 1.5bb，怎麼反而要棄？',
  intro:'12bb，UTG 棄牌，UTG+1 直接推。一路棄到你，大盲拿 A♠️J🔷，剩下 11bb。這手跟注比棄牌多賺 2.155bb。',
  question:'同一位 UTG+1 改開到 2bb，中間都棄，小盲推 12bb。你還是補 11bb，眼前卻多了 1.5bb。這次跟注能多賺多少？',
  feedback:'反而少賺 0.187bb。先把兩次的底池重新加一遍。UTG+1 投入的 2bb 還在底池裡。你跟了，他也有權跟。',
  sections:[
    {title:'多的是 1.5bb，怎麼不是整整 2bb？',paragraphs:[
      'UTG+1 直接推 12bb，其他人都棄。小盲留下 0.5bb，加上你的大盲和前注各 1bb，眼前 14.5bb。跟注就是花 11bb 爭 25.5bb。',
      '換成 UTG+1 開 2bb、小盲推 12bb。小盲的 0.5bb 已經算進那 12bb，現在是 16bb。你跟了，UTG+1 棄牌就有 27bb。他也跟，三人打光是 37bb。',
      '最後一種情況，假設你在大盲棄牌。UTG+1 一開始投了 2bb，這時只剩 10bb 要補。跟完 26bb，價格跟你剛才不一樣。'
    ],chart:chart('前三列是大盲跟 11bb，最後一列是開池者補 10bb。各需要多少權益？',()=>[
      ['直接推',price(early.direct)],['小盲推，前位棄',price(early.big)],['三人打光',price(early.big,'UTG+1')],['大盲棄，前位跟',price(reply)]
    ],'最後一列只剩兩家。底池裡有大盲棄牌時留下的 1bb，沒有另一筆小盲。')},
    {title:'同一個人可以開 2bb，也可以直接推',paragraphs:[
      'UTG+1 直接全下，常叫作 open jam。你看到這個動作，已經可以把所有只肯開 2bb 的牌拿掉。特別是 JJ、QQ、KK 和 AA，這四手在這裡都只開到 2bb。',
      '再讓 UTG+1 棄牌，換 LJ 第一家入池。LJ 比較常直接推，開到 2bb 的比例卻差不多。剛才那四手大口袋對，在 LJ 也都留在 2bb。'
    ],chart:chart('棄牌到這兩家，開到 2bb 和直接全下各有多常見？',
      ()=>seats.flatMap(s=>[[s.opener+' 開 2',rate(s.open,'R2')],[s.opener+' 推',rate(s.open,'RAI')]]),
      '小盲推之前，UTG+1 或 LJ 已經開到 2bb。這種對開池再加注全下，叫 3bet jam。',['raise','jam','raise','jam'])},
    {title:'大口袋對現在在哪一家？',paragraphs:[
      '你拿 A♠️J🔷，AA 和 JJ 各有三組，KK 和 QQ 各六組。UTG+1 直接推時，這十八組都不在他的全下裡。只開 2bb 時，十八組都在。',
      '小盲看見 2bb 以後，手上如果有 AA，這一桌會先平跟。但 KK、QQ 和 JJ 全都直接推。原本看到 UTG+1 直接推時，你能排除的牌，現在兩家都拿得到其中幾種。',
      '不能把兩家剩下的組數加起來當成一個對手的牌。先拿到 K♠️K🔷 的那一家，會讓另一家只剩 K❤️K☘️ 能拿。'
    ],chart:chart('大盲拿 A♠️J🔷，分別看各家做這個動作時還有幾組 JJ 到 AA',()=>[
      ['前位直接推',round(combinations(early.open,'RAI',large,'AJo'))],
      ['前位開 2',round(combinations(early.open,'R2',large,'AJo'))],
      ['小盲推',round(combinations(early.small,'RAI',large,'AJo'))]
    ],'每一列各自扣掉大盲的兩張牌，還沒有把另一家拿牌的可能也扣掉。',['jam','raise','jam'],' 組')},
    {title:'大盲拿 AJo 對小盲有 48% 勝率，為什麼還要看 UTG+1？',paragraphs:[
      'UTG+1 直接推，你拿 AJo 和他的牌單挑約有 51.06%。25.5bb 乘上這個比例，再扣 11bb，大概多賺 2.02bb，和開頭的結果同方向。',
      '如果改成小盲推，只讓你和小盲攤牌，你還有約 48.07%。剛才那個 27bb 的單挑池只需要約 40.74%。照這樣算，很容易以為這手也是輕鬆跟注。',
      '可是你在第二次還沒看到 UTG+1 棄牌。他拿 KK，開到 2bb 以後見到你也跟，仍然有機會一起打光。你跟注的時候，不能先假設他會棄牌。'
    ],chart:chart('只看推的那一家，估計大盲拿 AJo 的單挑權益',
      ()=>contrast((_,id)=>jamEquity(id,'AJo')),
      '都只排除你自己的底牌，不模擬其他座位的行動。第一桌還略過棄牌的影響，第二桌連開池者都沒算進去。')},
    {title:'讓 LJ 開池，AJo 又能跟了',paragraphs:[
      '換成 LJ 開到 2bb，後面一路棄到小盲，還是小盲推。你拿 AJo 跟比棄多賺 0.123bb。和 UTG+1 開的那桌相差 0.31bb。',
      '找一手大盲很想看見的牌。你拿著 A♠️J🔷，小盲還有九組 A9o 可以拿。對 UTG+1 開池，他推 42.5%，約 3.83 組。對 LJ 開池，他把九組都推了。你對這手約有 73% 權益。',
      '這只是一手牌的差別。換成 LJ 的時候，連開 2bb 之後還能跟進來的牌也換了。'
    ],chart:chart('回到大盲的原解，AJo 跟注比棄牌多賺多少？',
      ()=>contrast(id=>gap(id,'AJo','C','F')),
      '開池者只換一個座位，兩次小盲推的價格完全相同。AJo 卻從全部棄牌變成全部跟注。',null,'bb')},
    {title:'如果拿的是 A♠️T♠️ 呢？',paragraphs:[
      '踢腳小了一點，多了同花的機會。對前位直接推或 LJ 直接推，這手牌的跟注都還能賺超過 1.8bb。',
      '如果看到的是 2bb 加上小盲的全下，分界和 AJo 一樣。UTG+1 開時，跟注少賺 0.143bb。LJ 開時，多賺 0.087bb。碰到這種差距，先確定前位是不是真的也會把大對子全部留在 2bb。'
    ],chart:chart('仍然在大盲，ATs 跟 11bb 比棄牌多賺多少？',
      ()=>contrast(id=>gap(id,'ATs','C','F')),
      '固定開池位置來比較。換了全下的人，還多了開池者能跟注，這兩桌的 EV 差比你把 AJo 換成 ATs 還大。',null,'bb')}
  ],
  rule:'大盲都要跟 11bb，看到第一家直接推，可以算最後的單挑池。看到有人開 2bb、小盲再推，要先列出開池者有哪些牌只會開到 2bb。',
  transfer:'回到 UTG+1 開到 2bb、小盲推的這一桌。你在大盲棄牌。現在若換 UTG+1 拿 ATs，他可以跟嗎？',
  resolution:'可以。四組 ATs 都會先開到 2bb，這時只要再補 10bb，跟注比棄牌多賺 2.024bb。要是把 ATs 換成 AJo 就遇到另一個問題。這桌 UTG+1 拿 AJo 一開始已經全推了，不會有後面的決定。'
};
