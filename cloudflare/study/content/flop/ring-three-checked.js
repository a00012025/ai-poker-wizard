import nodes from '../../data.js';
import {checkedReport} from '../../checked-report.js';
import {chart} from '../../lesson-chart.js';
import {reportFor} from '../../links.js';
import {boardText} from '../../notation.js';
import {showdown} from './deep-family.js';
import {caller,round,flopLead} from './short-report-study.js';

// Only the excerpts used below. tests/test_study_check_seventeen.py verifies
// the BB sizes and rebuilds UTG showdown shares from the suited OOP decisions.
// Do not replace tiny flop reaches with rounded preflop frequencies.
export const qtFive={
  QhTh5d:{
    jamRate:{'55':0,AA:0,AKs:31.2,Q8o:41.54,Qd8c:53,Qd8h:11.3},
    jamShare:{Q8o:68.07,AKs:22.72},
    all:{'9h9c':34.37,KsJs:35.41},
    small:{'9h9c':34.88,KsJs:34.94},
    shove:{'9h9c':30.09,KsJs:39.66}
  },
  QhTh5h:{small:{'9h9c':47.23,KsJs:30.25}}
};

const matchup={depth:17,pot:'3bet',opener:'UTG',defender:'BB',role:'ip',family:'all'};
const flat=caller(matchup),raise=nodes[flat].parent,table=reportFor(flat);
const {excluded,groups}=checkedReport(table,'ip');
const two='QhTh5d',three='QhTh5h',nines='9h9c',draw='KsJs';
const hands=[nines,draw];
const sizes=[two,three].flatMap(board=>{
  const example=excluded.find(e=>e.board===board);
  return example.actions.map(a=>({label:boardText(board.slice(-2))+' · '+a.bb+'bb',...a}));
});
const push=sizes.find(a=>a.jam).bb;
const {jamRate,jamShare}=qtFive[two];

function skipped(){
  return [['同花面','mono'],['多高張','broad'],['單 K / Q','king'],['低疊牌面','pairLow'],['低張散面','small']]
    .map(([label,key])=>[label,excluded.reduce((s,e)=>s+(e.family===key?e.count:0),0)]);
}

export const queenTenCheck={
  id:'ring-three-queen-ten-check',matchup,holding:nines,focus:'99',
  tags:['Chip EV','17bb','3bet','UTG','BB','99','KJs','多高張','同花面','跟注全下'],
  nodeIds:[flat,raise],focusByNode:{[raise]:'Q8o'},
  flopLead:flopLead(matchup,{board:two}),
  title:'QT5 拿 99，等大盲過牌。怎麼他每一手都打？',
  intro:'17bb，你在 UTG 拿 9❤️9☘️ 開到 2bb。一路棄到大盲，他加到 5.5bb，你跟。翻牌 Q❤️T❤️5🔷，底池 12.5bb，兩人各剩 11.5bb。',
  question:'你想著，如果他過牌，我就跟著過牌，看能不能再來一張 9。結果他全下了。你寧可拿這一對 9，還是連一對都沒有的 K♠️J♠️？',
  feedback:'拿 K♠️J♠️。先看看你還有沒有機會跟著過牌，再找一手大盲真會推的頂對。你可能會想換掉那一對 9。',
  sections:[
    {title:'想免費看轉牌，要先等大盲過牌',paragraphs:[
      '大盲面對 UTG 開池，只有約 0.05% 會加到 5.5bb。這條路很少見。真遇到了，你拿 99 約四分之三跟注。換成 KJs，四組都跟。',
      '到了 Q❤️T❤️5🔷，大盲每一手都下注。九成左右打 3.25bb，另有約 5.91% 全下。你遇到的是後面這一小部分。',
      '把 5🔷 換成 5❤️，大盲還是全部下注。你原先的計畫兩次都用不上。可是這次大盲幾乎都打 3.25bb，直接推的只剩約 0.04%。'
    ],chart:chart('固定 Q❤️T❤️，第三張牌不同，大盲各尺寸用多少？',
      ()=>sizes.map(a=>[a.label,round(100*a.freq)]),
      '5🔷 那一桌，三個尺寸合計顯示 100.01%，差在四捨五入。這兩張翻牌的過牌頻率都正好是零。',
      sizes.map(a=>a.jam?'jam':'raise'))},
    {title:'還有哪些翻牌輪不到你跟著過牌？',paragraphs:[
      '全部 1,755 類翻牌，大盲完全不過牌的有 17 類，其中 11 類是 Q high。光是三張同花就有六類，全都帶一張 Q。不過連 Q❤️7🔷5☘️ 也在裡面。剩下六類沒有 Q，像 7❤️2❤️2🔷 和 8🔷8☘️2❤️。',
      '發牌時，這些牌面也不是一樣常見。Q、T、5 三張同花只有四種花色。Q 和 T 同花，5 不同花，有四乘三共十二種。Q、7、5 三張不同花，則有四乘三乘二共二十四種。',
      '照這樣算，17 類加起來有 168 種實體翻牌。打開這篇的報表，展開「哪些牌面只會下注？」就能逐張對照大盲用了哪些尺寸。'
    ],chart:chart('把大盲不過牌的 168 種實體翻牌分組，各有幾種？',skipped,
      'Q❤️T❤️5🔷 算在多高張，Q❤️T❤️5❤️ 算在同花面。一張翻牌只算進其中一組。',null,' 種')},
    {title:'UTG 看到過牌，平均下注 49.83%。剛才那兩張呢？',paragraphs:[
      '兩張都要拿掉。翻前最後加注的是大盲，先問他會不會持續下注。他要是過牌，你才有機會先下注。在這 17 類翻牌，你根本沒有面對過牌的決定，不能替 UTG 填上下注 0%。',
      '從 1,755 類扣掉 17 類，剩 1,738 類。從 22,100 種實體翻牌扣掉 168 種，剩 21,932 種。這些翻牌上，UTG 看到過牌的下注率，按花色排列數平均是 49.83%。',
      '換回同花面，J❤️8❤️6❤️ 就能看到過牌。看到以後，UTG 會打 45.62%。至於實戰打了一百次這種底池，UTG 有幾次先下注，還得逐張乘上大盲過牌的機會。這個平均沒有多做那一步。'
    ],chart:chart('只計大盲會過牌的翻牌，UTG 看到過牌有多常下注？',()=>[
      ['全部有過牌',groups.all.bet],['多高張',groups.broad.bet],[boardText(groups.broad.board),groups.broad.exampleBet],
      ['同花面',groups.mono.bet],[boardText(groups.mono.board),groups.mono.exampleBet]
    ],'同花面剩 280 類、1,120 種實體翻牌。看到 UTG 平均打 45.59%，不能拿它來猜 Q❤️T❤️5❤️ 上的決定。','raise')},
    {title:'你遇到的全下裡，大盲最常拿什麼？',paragraphs:[
      '回到 Q❤️T❤️5🔷。你拿 9❤️9☘️，大盲推 11.5bb。先猜他拿 AA，還是 55。這兩手都是你追得很辛苦的牌，偏偏他拿到這兩手都打 3.25bb。',
      '往下找頂對。翻牌拿走一張 Q，還有九組不同花 Q8。大盲在翻前用它加到 5.5bb 的機會很小，真走到這裡，他拿 Q🔷8☘️ 有 53% 會推。換成 Q🔷8❤️，卻只有 11.3%。',
      `九組按到達的權重平均，Q8o 會推 ${jamRate.Q8o}%。現在倒過來算。把大盲每組牌走到翻牌的權重乘上全下頻率，再看 Q8o 占其中多少，竟然有 ${jamShare.Q8o}%。AKs 另占 ${jamShare.AKs}%。這兩手合計就超過九成。`
    ],chart:chart('Q❤️T❤️5🔷，大盲拿這手牌有多常推 11.5bb？',
      ()=>['55','AA','AKs','Q8o','Qd8c','Qd8h'].map(h=>[h.length===4?boardText(h):h,jamRate[h]]),
      '最後兩列是 Q8o 裡的兩種花色。你手上的兩張 9 不擋大盲翻前加到 5.5bb 的任何一手牌。','jam')},
    {title:'換成 K♠️J♠️，你想對方翻出哪一手？',paragraphs:[
      '先讓對方亮出 Q🔷8☘️。9❤️9☘️ 要追上頂對，直接中暗三條只剩兩張 9。也能連發兩張紅心反超。換成 K♠️J♠️，來 A 或 9 都成順，來 K 也能暫時超前。',
      '把他的手牌換成 A🔷K🔷。這次 9❤️9☘️ 反而已經領先，K♠️J♠️ 還要追。來 K 兩家都中頂對，還是對方踢腳大。來 J 更糟，你中了一對，他卻補成最大順。'
    ],chart:chart('兩次都對上大盲會推的牌，攤牌各有多少權益？',
      ()=>['Qd8c','AdKd'].flatMap(v=>hands.map(h=>[boardText(h)+' 對 '+boardText(v),showdown(two,h,v)])),
      '大盲推得最多的那一手 Q8o，剛好是 K♠️J♠️ 比 9❤️9☘️ 更願意碰到的牌。')},
    {title:'你只有一對 9，能不能再跟 11.5bb？',paragraphs:[
      '跟到底，底池有 12.5bb 加上兩筆 11.5bb，合計 35.5bb。拿 11.5bb 除以 35.5bb，打平需要 32.39%。如果你只知道大盲翻前加注之後有哪些牌，9❤️9☘️ 約有 34.37%，很容易以為這一注能跟。',
      '可是他已經推了。照大盲實際拿各種花色推的頻率，扣掉你手上的兩張牌，逐組發完轉河牌。9❤️9☘️ 只剩 30.09%，比打平門檻低約 2.3 個百分點。換成 K♠️J♠️ 則有 39.66%，足夠跟。'
    ],chart:chart('Q❤️T❤️5🔷，對大盲所有牌、只對全下的牌，權益有什麼不同？',()=>[
      ...hands.flatMap(h=>[[boardText(h)+' 全部',qtFive[two].all[h]],[boardText(h)+' 對全下',qtFive[two].shove[h]]]),
      ['跟注門檻',round(100*push/(table.potBb+2*push))]
    ],'每種配對有 990 種轉河牌，平分各算一半。這裡估計兩家攤牌，沒有模擬中間六家的棄牌，也沒有重算 UTG 的策略。')},
    {title:'最常遇到的 3.25bb，兩手牌竟然差不多',paragraphs:[
      '如果大盲打 3.25bb，9❤️9☘️ 有 34.88%，K♠️J♠️ 有 34.94%。剛才全下時差了將近十個百分點，現在只差 0.06 個百分點。',
      '還記得那張 5❤️ 嗎？把它放回來取代 5🔷。拿 9❤️9☘️，現在一張紅心就能補同花。對手拿 Q🔷8❤️ 時，轉牌來 2❤️，兩家都成花，你靠 9❤️ 贏過 8❤️。換成 K♠️J♠️，同一張 2❤️ 發出來，河牌就算補順，你也贏不了對方的同花。',
      '這次大盲打 3.25bb，你跟完底池有 19bb，後手還有 8.25bb。用 3.25bb 除以 19bb，只能算出不再下注時的門檻。要不要跟這個小注，還得考慮轉牌又遇到全下怎麼辦。'
    ],chart:chart('同樣面對 3.25bb，第三張翻牌換花色，兩手牌的攤牌權益',
      ()=>hands.flatMap(h=>[two,three].map(b=>[boardText(h)+' · '+boardText(b.slice(-2)),qtFive[b].small[h]])),
      '每次都用當張翻牌上大盲打 3.25bb 的牌重新算。翻牌還有後手，這裡的權益不保證你能免費看完轉河牌。')}
  ],
  rule:'先看你有沒有機會在對方過牌後下注。對方一定先打時，改問自己遇到哪個尺寸，再找出這個尺寸裡最常出現的幾手牌。',
  transfer:'還是 Q❤️T❤️5❤️。你拿 9❤️9☘️，大盲打 3.25bb，你跟，轉牌又是 2❤️。如果他亮出 A❤️A☘️，你還有兩張 9 能反超嗎？',
  resolution:'沒有。大盲已經有 A high 同花。河牌來 9♠️ 或 9🔷，你雖然湊得出三條，最好的五張仍然是原本的同花。兩家各有一張紅心，這次你被對方的 A❤️ 壓著。'
};
