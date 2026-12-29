import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {afterSmall,byPosition,chips,jamEquity,lineIds} from './third-conditions-blind.js';

function returns(depth,opener){
  const t=afterSmall(depth,opener);
  const back=opener==='UTG+1'?'br-d'+depth+'-UTG+1-SB-2-RAI-F':t.big+'-F';
  return {...t,back};
}

const positions=['UTG+1','LJ','HJ','CO'];
const main=positions.map(s=>returns(12,s));
const short=positions.slice(0,3).map(s=>returns(10,s));
const all=[...main,...short];
const co=main.at(-1);
const hand='A9o';

export const nineReturn={
  id:'third-conditions-nine-return',focus:hand,holding:'As9d',
  nodeIds:[co.back,...all.slice(0,3).map(s=>s.back),...short.map(s=>s.back),...lineIds(all)],
  tags:['翻前','Chip EV','10bb','12bb','SB','BB','A9o','跟注全下',...positions],
  title:'CO 拿 A9o，跟小盲全下能多賺 2.72bb，為什麼還有 97.5% 自己先推？',
  intro:'12bb，你在 CO 拿 A♠️9🔷。前面都棄，你開到 2bb，BTN 棄牌，小盲全下，大盲棄牌。輪到你補 10bb，這一跟比棄牌多賺 2.719bb。',
  question:'你想著，下次不如再開到 2bb，等小盲推。可是原解裡這手牌幾乎都自己直接推。既然跟注能多賺這麼多，為什麼很少給小盲推回來的機會？',
  feedback:'先比較兩個時間點。開池前棄牌，你不必放進任何籌碼。小盲推了才棄牌，先前開池的 2bb 就拿不回來了。',
  sections:[
    {title:'這一跟的 2.719bb 要從哪一刻算？',paragraphs:[
      '底池有你的 2bb、小盲的 12bb、大盲和前注各 1bb。花 10bb 爭 26bb。現在棄，你不用多放籌碼，先前的 2bb 也回不來。拿這個結果當零，跟注平均多拿回 2.719bb。',
      '把時間往前推到你剛拿牌那一刻。如果已經知道後面會這樣打，跟注的結果再扣掉你開池的 2bb，還有約 0.72bb。這只算這一次碰到小盲推、大盲棄的情況。',
      '你一開始決定開池，後面也可能全部棄牌、有人平跟，或是換另一家推。這些情況都算進去，開到 2bb 和直接推相對於一開始棄牌，兩個選擇都多賺 1.048bb。'
    ],chart:chart('A9o 在 CO 做決定時，各比當下棄牌多賺多少？',()=>[
      ['先開 2bb',gap(co.open,hand,'R2','F')],['直接推',gap(co.open,hand,'RAI','F')],['被推再跟',gap(co.back,hand,'C','F')]
    ],'只有前兩列能直接互比。最後一列在你知道小盲已推、大盲已棄後才出現。',['raise','jam','call'],'bb')},
    {title:'這個好跟的局面，有多少 A9o 會走到？',paragraphs:[
      'CO 拿 A9o，原解 97.5% 推，只有約 2.5% 開到 2bb。十二組裡只留下約 0.3 組。到了這一注，實際紀錄還有 0.312 組。前後顯示的比例有取整，直接用這一步的組數就好。',
      '坐到 HJ，留下的數量剛好相同。往前再看 LJ，有六組多，UTG+1 更有九組多。開到 2bb 愈常見，待會兒這一跟就一定愈好嗎？'
    ],chart:chart('小盲推、大盲棄，輪回這四個位置時各有幾組 A9o？',
      ()=>main.map(s=>[s.opener,nodes[s.back].hands[hand].reach]),
      '這裡記的是開池者自己的手牌。要算一百次拿到 A9o 有幾次遇到這個決定，還要把其他人的動作算進去。',null,' 組')},
    {title:'先停在小盲推完，還沒輪回你',paragraphs:[
      '現在你暫時換到大盲拿 A♠️9🔷。只要前面有人開 2bb、小盲推了，你就得決定要不要再補 11bb。這是另外一個問題。你已經放了 1bb，原開池者卻還有 10bb 可以跟進來。',
      '四個位置開池，你跟注都會比棄牌虧。即使是 CO 開的那桌，你在大盲也還少賺 0.22bb。剛才那一個多賺 2.719bb 的數字，在這裡完全用不上。'
    ],chart:chart('先換大盲拿 A9o。小盲全下時，大盲跟注比棄牌多賺多少？',
      ()=>chips(main,[hand],byPosition),
      '圖上標的是開池位置。每一列正在做決定的都是大盲。接下來讓他棄牌，換回你剛才開池的座位。',null,'bb')},
    {title:'為什麼小盲對 CO 推，你這麼喜歡？',paragraphs:[
      '固定你拿 A♠️9🔷 開到 2bb，只看兩手踢腳比你小的 A。拿走 A♠️ 後，小盲還有九組不同花 A8，也有九組不同花 A6。你對這兩手各有約 69% 單挑權益。',
      '對 UTG+1 或 LJ 開池，小盲兩手都不推。對 HJ，他把九組 A8o 全推。對 CO，連九組 A6o 都推。這時你一看到對方翻出 A，未必就要擔心踢腳。'
    ],chart:chart('扣掉開池者的 A♠️9🔷，小盲全下有幾組 A8o 和 A6o？',
      ()=>main.flatMap(s=>['A8o','A6o'].map(h=>[s.opener+' '+h,round(combinations(s.small,'RAI',[h],hand))])),
      '只挑兩手能說清楚差別的例子。小盲的 AK 和 AQ 也不能漏掉，下一張圖把整批牌放回去。','jam',' 組')},
    {title:'只要 38.46%，前兩個位置卻要仔細算',paragraphs:[
      '輪回開池者，10bb 除以 26bb，打平需要約 38.46%。拿 A9o 對小盲所有會推的牌，UTG+1 只估到約 38.07%，LJ 則約 38.65%。兩桌的估計值和門檻都只差不到 0.5%。',
      '換成 CO，估計已經有約 48.64%。乘 26bb 再扣 10bb，約多賺 2.65bb，和開頭算出的 EV 很接近。這裡只扣掉你自己的牌，沒有用其他人的棄牌去推算還剩哪些牌。'
    ],chart:chart('大盲已棄，開池者拿 A9o 對小盲全下的單挑估計',
      ()=>main.map(s=>[s.opener,jamEquity(s.small,hand)]),
      'UTG+1 和 LJ 的估計值太接近打平線。原解有這兩個決定，回到實際跟、棄的 EV 來看。')},
    {title:'現在才把四家的跟注擺在一起',paragraphs:[
      'UTG+1 有 9.48 組 A9o 等到這個決定，全部棄牌。跟比棄只差 0.034bb。LJ 剩下的 6.072 組則都會跟注，跟比棄多 0.133bb。',
      'HJ 和 CO 留下的都是 0.312 組，也都跟。HJ 跟注已經能多賺約 1.57bb。CO 多賺約 2.72bb，卻偏偏只有那麼少的組合能打到這裡。',
      '以 12bb 的 LJ 拿 A9o 為例。開到 2bb，遇到小盲推、大盲棄，這次跟注比棄牌多賺 0.133bb。若從開池前算，棄牌會損失 2bb，跟注仍約損失 1.87bb。開池整體賺不賺，要連同其他人都棄牌、有人平跟等結果一起算。'
    ],chart:chart('12bb 大盲棄牌後，開池者拿 A9o 跟小盲全下的 EV 差',
      ()=>chips(main,[hand],byPosition,'back'),
      '四列都要補 10bb，可以直接比較跟注相對棄牌的收益。不能反過來把這四列拿去排序第一個動作。',null,'bb')},
    {title:'如果只剩 10bb，前位也跟得起嗎？',paragraphs:[
      '這一回 UTG+1 開到 2bb，後面棄到小盲，小盲推 10bb，大盲棄。你補 8bb 爭 22bb，只需約 36.36%。最早留下來的 A9o 有六組，其中約四分之三會跟。',
      '不過圖上跟注和棄牌的 EV 差是零。只要小盲拿來推的牌不太一樣，這個選擇就很容易改變。相較之下，LJ 跟注多賺約 1.15bb，HJ 多賺約 1.89bb。'
    ],chart:chart('10bb 再試一次，哪家的 A9o 跟注比棄牌多賺最多？',
      ()=>chips(short,[hand],byPosition,'back'),
      '10bb 這裡是小盲推，大盲棄。換成 BTN 推的牌局，連兩個盲位可能怎麼做都要重新確認。',null,'bb')}
  ],
  rule:'同一手牌分兩次決定，先確認這一次棄牌會放掉多少籌碼。只有當兩個選項都來自同一步，EV 才能直接相比。',
  transfer:'12bb 的 LJ 拿 A9o，開到 2bb 被小盲推，大盲棄。跟注能多賺 0.133bb。難道這次跟到底，一開始放的 2bb 都能賺回來嗎？',
  resolution:'沒有。這一條路跟下去，從開池前算仍約少 1.87bb。現在棄牌則少 2bb。已經走到這裡，跟注能把損失減少 0.133bb。一開始是否開池，還需要看其餘結果。'
};
