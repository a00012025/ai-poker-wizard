import {gap,handCombos} from '../../frequency.js';
import {bountyView} from '../../knockout-lab.js';
import {equity} from '../core/bounty-figures.js';

function stages(id,metric){
  const {series}=bountyView(['bounty',id,'all',metric]);
  return new Map(series.map(s=>[s.left,s]));
}
function sources(series,...stops){
  return stops.flatMap(left=>{
    const {knockout,regular}=series.get(left);
    return [knockout.id,regular.id];
  });
}
function difference(series,left){
  const {knockout,regular}=series.get(left);
  return +((knockout.value-regular.value)*100).toFixed(1);
}
const covered=stages('k9361-BTN','enter');
const covering=stages('k11587-BTN','enter');
const facingButton=stages('k11587-BB-BTN-jam','call');
const facingSmall=stages('k11587-BB-SB-jam','call');
const small=stages('k11587-SB','jam');
const vsSmall=equity(small.get(750).knockout.id,'98s','R10');
const vsButton=equity(covering.get(750).knockout.id,'98s','R15');
const tags=['翻前','ICM','PKO','非對稱碼量','BTN','BB'];
const points=' 個百分點';
const ev=' GTOW EV';

export const knockoutPatterns=[
  {
    id:'ko-button-coverage',title:'BTN 能淘汰兩盲，為什麼有兩個階段在 PKO 反而開得更緊？',
    tags:[...tags,'開池','20bb','32bb','K5o','76s','96o'],focus:'K5o',
    nodeIds:[...sources(covering,750,500,180,160,152,100),...sources(covered,750,500),...sources(facingButton,152)],
    bountyStudy:{id:'k11587-BTN',metric:'enter'},
    intro:'千人賽剩 750 人，前面五家棄牌。BTN 拿 K5o，有 20bb，兩個盲位分別有 10 和 15bb。一般賽這手棄牌，換成 PKO 卻推到有效 15bb。兩盲都比自己短，一路打到決賽桌，都可以比一般賽多開嗎？',
    question:'先把 BTN 的 20bb 換成 32bb，兩個盲位也換成 36 和 34bb，還想一樣打嗎？',
    feedback:'20bb 那桌，和大盲單挑打光，輸了還有 5bb。32bb 這桌，贏了大盲還剩 2bb，輸了卻是自己出局。同樣只要過兩家，誰能領誰的賞金剛好相反。',
    sections:[
      {title:'先在同一桌比較兩種賽制',paragraphs:[
        '先把兩盲的碼量也列出來。第一桌你有 20bb，兩盲只有 10bb 和 15bb。第二桌你有 32bb，小盲 36bb、大盲 34bb，這次兩家都能淘汰你。',
        '同樣是 PKO，20bb 的 BTN 玩約 56%，32bb 卻只玩 43%。是有機會領賞金讓 BTN 更敢開，還是淺碼本來就更適合推？各自找一桌剩餘人數相同、這八家碼量也相同的一般賽來比。',
        '剩 750 人，20bb 這桌從一般賽的 37.8% 變成 PKO 的 56.2%，多了 18.4%。換成 32bb，從 48.2% 降到 43.2%。每一列都把開池和直接推加在一起，再減掉一般賽入池率。',
        '為什麼只說這八家？看 BTN 有 32bb、剩 16 人的那一組。還沒扣前注時，全場最短的籌碼在一般賽是 5.31bb，PKO 是 9.38bb。全場最多的則是 46.22bb 和 62.56bb。另一桌有人只剩五個多盲，會影響自己等下一次獎金級距的價值。這組對照要到最後八人，全場籌碼才完全相同。'
      ],chart:{
        label:'BTN 入池率，PKO 減一般賽',unit:points,colors:null,
        rows:[750,500].flatMap(n=>[['20bb · '+n,difference(covering,n)],['32bb · '+n,difference(covered,n)]]),
        insight:'把 32bb 這桌一路查到決賽桌，十一個階段都少開。20bb 這桌只有十組可比，剩 250 人時沒有對應的解，其中八組多開。'
      }},
      {title:'K5o 和 76s 都不棄牌，差在哪裡？',paragraphs:[
        '回到 20bb。K5o 有四種花色的 K，每張可以配三種不同花色的 5，共十二組。76s 只有四組。剩 750 人，這兩手在一般賽都棄牌，到了 PKO 幾乎全部直接推。畫在範圍表上各多一格，實際上 K5o 多帶進來的組合卻是 76s 的三倍。',
        '往後看一站。剩 500 人時，K5o 拿走一張 K，仍然能讓對手可能有的 KK 從六組減到三組，AK 從十六組減到十二組。阻擋效應沒有變，這十二組 K5o 卻全都改開到 2bb 了。'
      ],chart:{
        label:'PKO 的 BTN 直接推到 15bb，各有幾組？',unit:' 組',colors:'jam',
        rows:['K5o','76s'].flatMap(h=>[750,500].map(n=>[h+' · '+n,handCombos(covering.get(n).knockout.id,h,'R15')])),
        insight:'剩 500 人，K5o 開池比推多 0.00903 GTOW EV。76s 雖然還有約 97% 推，推比開池只多 0.00070。先分辨這手會不會入池，再看選錯尺寸的代價。'
      }},
      {title:'多開了 10% 以上，怎麼還比一般賽緊？',paragraphs:[
        '20bb 這桌從剩 160 人到 152 人，PKO 的 BTN 入池率從 53% 增到 66%。同一段時間，一般賽卻從 55% 增到 76%。兩邊在泡沫期都多開了，一般賽增加的幅度更大。再看一個能檢驗的理由，大盲願意放掉多少牌？',
        '其中一條線可以看得很清楚。剩 152 人，BTN 推到 15bb，SB 棄牌，BB 得拿全部籌碼來跟注全下。一般賽 BB 約有 11% 會跟注全下，PKO 則約 16%。光看大盲，這一推就比較難直接收下底池。小盲怎麼反應、被跟注時還有多少勝率，也要一起算。',
        '假設 BTN 拿 K5o 也直接推，BB 照原解跟注全下。KJo 有 39.7% 跟注，66 有 57.9% 跟注。這兩手都領先 K5o，能讓其中一部分離開當然是好事。可是碰到 KQo，這桌大盲每次都跟注全下，自己打光時還常輸踢腳。',
        '這張 K 到底能擋掉多少跟注全下？先假設小盲已經棄牌，其他人的棄牌都當作未知。扣掉 K5o，估計大盲約 15.9% 會跟注全下，換成 76s 約 16.3% 會跟注全下。兩手只差約 0.4%。被跟注時，K5o 卻只能分到約 31.2% 的底池，76s 約 35.5%。拿到一張 K 的確比較容易讓這家棄牌，但全下被跟注後，權益也會因此下降。',
        '這份大盲回應有 45 種手牌的明細，其餘按範圍圖估算。試算只替換 BTN 的底牌，沒有假設 BTN 真的會把這十二組 K5o 全改推。要比較兩手完整的開池 EV，還得把小盲可能先跟進來的結果算進去。',
        '如果 BTN 只開 2bb，KJo 改成全部跟，66 卻幾乎每次都推回去。這次輪到 BTN 拿 K5o 做決定，補 13bb 比棄牌少 1.06031，直接放棄還留有 18bb。能淘汰大盲，和這手牌值不值得跟注他的全下，要分開判斷。'
      ],chart:{
        label:'20bb 的 BTN，PKO 比一般賽多開多少？',unit:points,colors:null,
        rows:[180,160,152,100].map(n=>[n+' 人',difference(covering,n)]),
        insight:'兩個例外都出現在泡沫期。剩 100 人又換回 PKO 開得多。兩種賽制的獎金結構和別桌籌碼都不同，這個落差不等於多一筆賞金就能多偷幾次盲。'
      }},
      {title:'在少開的那一段，先找被拿掉的牌',paragraphs:[
        '剩 152 人，一般賽的 96o 十二組全都開到 2bb，PKO 只開約四組。K5o 在兩邊都入池，一般賽約八組直接推，PKO 則十二組全開池。只看這兩格，入池率的差距全來自 96o。',
        '把兩手各自跟棄牌比。96o 開池只差 0.00005，可能落在收斂誤差內。直接推的損失就清楚多了。這手值得練的是開池與棄牌的取捨。'
      ],chart:{
        label:'PKO 剩 152 人，BTN 各種開池比棄牌多賺多少？',unit:ev,colors:['raise','jam','raise','jam'],
        rows:['K5o','96o'].flatMap(h=>[[h+' 開 2bb',gap('k11969-BTN',h,'R2','F')],[h+' 推',gap('k11969-BTN',h,'R15','F')]]),
        insight:'K5o 推也比棄牌少賺一點，但有明確更好的開池。看到一手牌不能推，先查它改開 2bb 的收益，才知道該從哪一段範圍拿掉。'
      }},
    ],
    transfer:'剩 100 人，20bb 的 BTN 又比一般賽多開。K5o 和 76s 都回來了嗎？',
    resolution:'76s 全部入池，約七成推，三成開池。K5o 只剩約 17% 開池，其餘棄牌。整段範圍比較寬，也可能輪到你手上這一格先縮回去。',
    rule:'先把自己和兩盲的碼量排出來，再比較兩種賽制的入池率。若差距跟預期相反，就沿著同一個全下尺寸去查，哪一家還願意跟注全下。'
  },
  {
    id:'ko-big-blind-calls',title:'十個賽段，PKO 大盲都比一般賽常跟注全下。98s 每次都能跟嗎？',
    tags:[...tags,'SB','15bb','跟注全下','98s','87s','K6s'],focus:'98s',
    nodeIds:[...sources(facingSmall,750,500,152,100,8),...sources(facingButton,750,500,100),...sources(covering,750,500),...sources(small,750,152,100,8)],
    bountyStudy:{id:'k11587-BB-SB-jam',metric:'call'},
    intro:'千人 PKO，BTN 20bb，SB 10bb，BB 15bb。先把自己放在大盲，拿 98s。剩 750 人，小盲推 10bb，這手每次都跟注全下。換成 BTN 先推到 15bb，小盲棄牌，98s 卻全部棄牌。多補的 5bb 到底差在哪裡？',
    question:'跟注誰的全下，輸了還能留下 5bb？',
    feedback:'跟注小盲全下只需補 9bb，輸了還剩 5bb，贏了可以領賞金。跟注 BTN 全下要補 14bb，輸了就出局，贏了 BTN 還有 5bb。接下來把兩種價格拆開看。',
    sections:[
      {title:'先把自己的大盲扣掉',paragraphs:[
        '小盲推完，底池有 12bb，包含 1bb 的全桌前注和自己已經放進去的 1bb。再補 9bb，最後的底池是 21bb。如果只算籌碼，打平需要的勝率是 9 除以 21，約 42.9%。',
        '換成 BTN 推，算進小盲的 0.5bb，補 14bb 後底池是 31.5bb，打平需要約 44.4%。兩個價格換成勝率只差約 1.6%。兩個跟注全下的範圍差多少呢？',
        `剩 750 人，分別扣掉 98s 擋住的組合，再按對手 169 種手牌各自的推牌頻率加權。平手各分一半，估計 98s 對 SB 能分到 ${vsSmall.toFixed(2)}% 的底池，對 BTN 有 ${vsButton.toFixed(2)}%。兩邊都沒達到籌碼打平價，攤牌權益比較低的那邊反而每次都跟注全下。`,
        `把權益乘上最後的底池，再扣掉跟注要補的籌碼。跟注小盲全下平均少 ${(9-21*vsSmall/100).toFixed(2)}bb，跟注 BTN 全下少 ${(14-31.5*vsButton/100).toFixed(2)}bb。跟注小盲全下要補的籌碼本來就比較少，贏了還能領賞金，輸了又有 5bb 能繼續打。這三件事都讓 98s 比較願意跟注小盲全下。`
      ],chart:{
        label:'PKO 的 BB，面對兩種全下，各有多常跟注全下？',unit:'%',colors:'call',
        rows:[750,100].flatMap(n=>[['SB · '+n,+(100*facingSmall.get(n).knockout.value).toFixed(1)],['BTN · '+n,+(100*facingButton.get(n).knockout.value).toFixed(1)]]),
        insight:'剩 750 人，對小盲的跟注率比對 BTN 高約 30%。打平需要的勝率只差一點，但對手推的牌、輸掉後的處境、贏了能否拿賞金，三件事都變了。'
      }},
      {title:'先說清楚，這裡說「更常跟注全下」，是和誰比？',paragraphs:[
        '剩 750 人，BB 面對小盲全下時，一般賽約有 43% 會跟注全下，PKO 約 64%，高出約 21%。面對 BTN 時，則從約 23% 增到 34%，高出約 11%。能領賞金的那條線，跟注全下範圍擴得更寬。',
        '這 21% 裡，有多少是淘汰小盲的獎勵換來的？兩組解都剩 750 人，但只有眼前八家的籌碼對得上。別桌的籌碼和小盲的全下範圍都變了。換個時點再比，大盲一定會對有賞金可拿的小盲放寬更多嗎？',
        '現在移到剩 100 人。小盲還是 10bb，BB 贏了照樣能淘汰他。一般賽原本就有將近四成會跟注全下，PKO 只再多一些。反倒是拿不到賞金的 BTN 這條線，兩種賽制的差距比較大。'
      ],chart:{
        label:'同一位對手推，BB 的 PKO 跟注率減一般賽',unit:points,colors:null,
        rows:[750,100].flatMap(n=>[['SB · '+n,difference(facingSmall,n)],['BTN · '+n,difference(facingButton,n)]]),
        insight:'從剩 750 人到最後八人，兩條線各有十組可比。二十組 PKO 的跟注全下頻率都高於一般賽。差距有時不到 2%，不能把最早那桌較高跟注全下頻率的牌整批搬過來。'
      }},
      {title:'先看 BTN 少推了哪幾組 K',paragraphs:[
        '拿 K♠️6♠️ 面對 BTN。剩 750 人，BTN 有約 51% 推到 15bb，K5o 十二組全部直接推。你手上有一張 K，扣掉它以後，還有三張 K 各能搭三張不同花色的 5。這九組都被你的 K6s 壓住。',
        '剩 500 人，BTN 推的範圍縮到約 39%。K5o 全挪去開池，剛才的九組一組也沒留下。那壓住你的 K8o 呢？扣掉同一張 K，九組裡還有約八組會推。K6s 想遇到的 K5o 消失了，遇到 K8o 的機會卻沒少多少。',
        '這九組有多重要？拿剩 750 人的推牌，只抽走 K5o，其餘保留，K6s 的估計權益從 48.53% 變成 48.34%。九組聽起來很多，放進扣完大盲底牌、還有六百多組的範圍，才占約 1.5%。',
        '真正換成剩 500 人的整段推牌，估計權益約 46.3%。這桌部分牌要用範圍圖近似。單看 K5o 有助於理解方向，卻不足以解釋兩個階段的全部落差。'
      ],chart:{
        label:'PKO 拿 K6s 跟注 BTN 全下，相對於棄牌的 EV',unit:ev,colors:'call',
        rows:[750,500].map(n=>[n+' 人',gap(facingButton.get(n).knockout.id,'K6s','C','F')]),
        insight:'兩個階段的 BB 跟注全下率都比一般賽高，K6s 卻從每次跟注全下變成全部棄牌。兩個 EV 數字各自和當下棄牌相比。光靠九組 K5o，還算不出整段範圍改變的影響。'
      }},
      // src.study.bunching.simulate(hero='98s') using each table's UTG–BTN
      // handFrequency(F) and SB handFrequency(R10). Each run used 200 batches
      // of 125000 deals (seed 20261223, direct check with seed 20261225).
      {title:'換成小盲推，98s 比 87s 多贏誰？',paragraphs:[
        '剩 100 人，SB 推 10bb。假設你拿 9♠️8♠️，對手的 87s 還有三組，而且全都推。如果翻牌是 8、4、2，兩家都中頂對，你的 9 踢腳領先。改拿 8♠️7♠️，對手的 98s 也有三組，但只有約 36% 會推，加權後大約一組。',
        '兩手都有做成順子和同花的機會，攤牌時還得常常靠一對贏。剛才只挑了共用一張 8 的情況。遇到大兩張或口袋對，還有其他組合要計入。再看完整範圍算出來的跟注收益。',
        '最後固定 98s，挑三個能查到前六家完整棄牌率的階段。前面六家拿到大牌比較少棄牌，留下來的牌堆自然和隨機拿掉十二張有差。每桌用 2,500 萬次發牌重算，把剛才略過的 bunching effect 放回去。',
        '剩 750 人，面對小盲全下估計有 39.78% 權益；剩 152 人，還有 39.71%。兩桌幾乎一樣，大盲卻從每次跟注全下變成全部棄牌。先看小盲的賞金折算，從約 5.95bb 降到 1.59bb。再看輸掉剩下的 5bb，這時候要拿它撐過泡沫。',
        '到了決賽桌，估計權益還升到 41.57%，大盲照樣全部棄牌。模擬只計能分到多少籌碼，跟棄看各桌原解。這兩個數字值得放在一起，因為想靠「小盲推得更強」解釋較少跟注全下，在這裡就說不通。'
      ],chart:{
        label:'剩 100 人，PKO 的 BB 跟注小盲全下 10bb 相對於棄牌的 EV',unit:ev,colors:'call',
        rows:['98s','87s','54s'].map(h=>[h,gap('k10233-BB-SB-jam',h,'C','F')]),
        insight:'98s 還有利可圖，往下移一格的 87s 已經該棄牌。兩手都叫同花連張，但只要壓住的對子和高張不同，就可能剛好落在界線的兩邊。'
      }},
    ],
    transfer:'回到小盲推 10bb，從剩 500 人、152 人到 100 人，98s 會一路跟注全下嗎？',
    resolution:'先每次都跟注全下，接近錢圈時全部棄牌，進圈後又每次都跟注全下。三次對手都比你短 5bb。每次能不能拿賞金的答案一樣，值得冒多少風險、對手用哪些牌推，答案卻會變。',
    rule:'先把跟注全下的價格和輸後剩餘籌碼算清楚。再拿一手邊緣牌，找出對手推的範圍裡，有哪些組合剛好被你壓住，哪些反過來壓住你。'
  }
];
