import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct as frequency} from '../../frequency.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {equity,gain,pct,rate} from '../turn/seated-evidence.js';
import {
  barrels,blindPrices,buttonCalls,buttonFlops,buttonPrices,byCard,byDepth,coFlops,coPrices,raised
} from '../turn/king-bet-lines.js';

const [shortNine,shortAce,nine,ace]=barrels;
const second=dealLesson(ace,'KcQd',[nine,shortNine,shortAce,...buttonFlops,...buttonCalls,...buttonPrices],{
  id:'core-turn-king-second',topic:'turn_bc',title:'KQ 打完第一槍，轉牌來 A 還能向哪些牌拿價值？',
  tags:['Chip EV','80bb','50bb','SRP','UTG','BTN','第二槍','KQo'],
  aim:'從翻牌跟注的組合，推算轉牌再打一次的薄價值',
  turnAgainst:nine,replyStudy:{id:buttonPrices[1],combo:'KcQd'},
  holding:'KcQd',
  intro:'8 人桌 80bb，UTG 拿 K☘️Q🔷 開到 2.3bb，只有 BTN 跟。翻牌 K♠️7🔷2❤️，底池 7.1bb。你打 2.35bb，BTN 跟。轉牌底池 11.8bb。',
  question:'轉牌來 9☘️，KQ 可以再向 KJ 拿一次價值。改成 A☘️，KJ 還會跟嗎？如果會，為什麼 KQ 反而常常過牌？',
  feedback:'直接看 BTN 面對 3.9bb 的反應。這兩張轉牌，K🔷J🔷 都跟超過九成五。真正改變這筆下注的，是翻牌拿 A high 跟進來的那一批牌。',
  sections:[
    {title:'BTN 翻牌跟了，手上一定有對子嗎？',paragraphs:[
      '先把牌倒回翻牌。BTN 跟注 2.35bb 就能看一張轉牌，跟完底池有 11.8bb。拿 A♠️8♠️，除了可能已經領先 QJ，還有機會連發兩張黑桃做成最大的同花。',
      '在 80bb 這桌，這組 A8 翻牌跟了約 79%。一起跟進來的還有 K🔷J🔷 和 7♠️6♠️，前者有頂對，後者有一對 7。下一張發梅花，三手都不用再想同花了，牌力的順序卻可能整個換掉。',
      '再看碼量怎麼影響雙方帶到轉牌的範圍。80bb，UTG 拿這組 KQ 約 68% 打 2.35bb。換成 50bb，只剩 31%。下面比較的都是已經打了這個尺寸、又被跟住的那一部分。'
    ],chart:chart('UTG 翻牌打 2.35bb 的比例',()=>buttonFlops.flatMap(id=>[
      [nodes[id].depth+'bb 全範圍',frequency(id,a=>a.code==='R2.35')],
      [nodes[id].depth+'bb K☘️Q🔷',rate(id,'KcQd','R2.35')]
    ]),'兩桌翻牌的下注金額完全一樣。80bb 這個尺寸用得更廣，不能直接把 50bb 的跟注範圍搬過來。','raise')},
    {title:'先試著打半池多一點',paragraphs:[
      '9☘️ 這張牌，會讓 99 中三條、K9 中兩對。不過 BTN 原本拿 KJ、KT 跟的那些牌，現在還是頂對。你有 Q 當踢腳，想打個 6.5bb，讓他們拿一對跟注。',
      '改成 A☘️，KQo 幾乎不再下注 6.5bb。80bb 的過牌從 14% 增加到 50%，打 2.35bb 也從 15% 增加到 36%。縮到 50bb，過牌一樣從 16% 增加到 48%。',
      '如果只看 UTG 全範圍，80bb 過牌大約從 44% 變成 48%，很容易以為沒差多少。其實 KQ 減少了價值下注，只是其他牌增加了下注頻率。'
    ],chart:chart('UTG 拿 KQo 打 6.5bb 的比例',()=>byDepth(barrels,id=>frequency(id,a=>a.code==='R6.5','KQo')),
      '先在同一個碼量內換轉牌，再換下一個碼量。兩桌的 KQo 都在 9☘️ 常打這個尺寸。','raise')},
    {title:'改打 3.9bb，KJ 願意跟就夠了嗎？',paragraphs:[
      '固定 80bb。9☘️ 上，A♠️8♠️ 面對這筆小注有 99.5% 棄牌，K🔷J🔷 約 97% 跟注。到了 A☘️，KJ 還是跟，A8 卻從幾乎每次都棄牌變成每次都跟注。這次他是帶著頂對來跟的。',
      '把河牌先發完。K☘️Q🔷 對上 A♠️8♠️，只有兩張 K 和三張 Q 能贏。對 K🔷J🔷 則有 35 張能贏，三張 J 會輸，另有三張 7 和三張 2 平分。試著發一張 7，兩家都是 K 和 7 兩對，踢腳用桌上的 A。',
      '接著把 UTG 換成 A🔷K☘️。剛剛讓 KQ 很難再打的 A8，這次跟進來，44 張河牌都輸給你。轉牌多出願意跟注的牌，先看自己究竟領先還是落後這些牌。'
    ],chart:chart('80bb，BTN 面對 3.9bb 跟注的比例',()=>byCard(['As8s','KdJd'],buttonPrices,(id,h)=>rate(id,h,'C')),
      '看同一組底牌從 9☘️ 換成 A☘️。KJ 幾乎沒變，A8 卻從幾乎都棄牌變成每次都跟注。','call'),
    riverStudy:{board:nodes[ace].board,seats:['UTG','BTN'],hands:[['KcQd','AdKc'],['As8s','KdJd','7s6s']],initial:'Qh'}},
    {title:'其他跟注的牌也加進來算一次',paragraphs:[
      '現在把每一組會跟的牌都列進來。先扣掉和自己撞牌的組合，再用翻牌走到這裡的比例乘上轉牌跟注率。最後逐組發 44 張河牌，贏的算一份、平分算半份，按剛剛算出的權重取平均。',
      '拿 K☘️Q🔷 打 3.9bb，轉牌從 9☘️ 換成 A☘️，對手棄牌從約 28% 增加到 36%，跟注從 60% 降到 54%。雖然更容易讓對手棄牌，可是被跟注時，你的攤牌權益從 85.46% 降到 57.40%，少了約 28%。',
      '換成 A🔷K☘️，方向剛好相反。兩對被跟以後還有 96% 權益。轉牌的 A 讓 KQ 變弱，卻也讓 AK 這類牌更適合下注。這就是為什麼 KQ 的下注頻率降了這麼多，UTG 的整體頻率卻變化不大。'
    ],chart:chart('UTG 打 3.9bb，對上 BTN 跟注範圍的權益',()=>byCard(['KcQd','AdKc'],buttonPrices,(id,h)=>pct(replyEquity(id,h).call.equity)),
      '只算跟注後直接攤牌。對方加注、河牌還有下注，會另外影響這手牌的 EV。')},
    {title:'有 57% 權益，為什麼還要過牌？',paragraphs:[
      '過牌也有機會贏下這個底池。KQ 過牌，有時候 BTN 會拿一手原本不願意跟注的牌來偷。自己打出去，對手則可以把很強的牌拿來加注。兩邊都還有河牌要打。',
      '把後面的選擇都交給 solver，A☘️ 上打 3.9bb 和過牌只差約 0.01bb。改打 14.75bb 就少了約 0.82bb。我們只確認過 KJ 面對 3.9bb 時願意跟注，不能假設他面對超過底池的下注還是照跟。',
      '實戰如果已經知道對手連 7 都肯跟小注，就把這些比 KQ 弱的牌補回來估。反過來，若他翻牌很少跟 A high，轉牌來 A 時，新出現的頂對也會少一批。這兩種判讀都需要對手的實際紀錄。'
    ],chart:chart('80bb，K☘️Q🔷 下注比過牌多賺幾 bb？',()=>['3.9','14.75'].flatMap(size=>
      [nine,ace].map((id,i)=>[(i?'A☘️':'9☘️')+' 打 '+size,gain(id,'KcQd','R'+size,'X',3)])),
      '接近零的差距可能來自收斂誤差。優先分辨哪一種尺寸在換牌後明顯變差。','raise','bb')}
  ],
  transfer:'把 UTG 換回 K☘️Q🔷。轉牌 A☘️，BTN 若只剩 KJ 和 A8 會跟，數量又恰好一樣多，直接攤牌有多少權益？',
  resolution:'對 KJ 有 35 勝、6 平，合計 38 份，對 A8 有 5 份。兩手各發 44 張，合計 43 除以 88，約 49%。這個假設少算了實際跟注裡的其他弱牌，所以比原解低。',
  rule:'第二槍想做薄價值下注，先列一手原本就會跟注的牌，再列一手轉牌才願意跟注的牌。換個尺寸，這份名單也得重算。'
});

const [shallowNine,shallowAce,deepNine,deepAce]=raised;
const draws=['8s6s','5s4s'];
const draw=dealLesson(deepNine,draws[0],[deepAce,shallowNine,shallowAce,...coFlops,...blindPrices,...coPrices],{
  id:'core-turn-king-draw',topic:'turn_xrc',title:'翻牌過牌加注，轉牌要繼續拿 86 還是 54 打？',
  tags:['Chip EV','50bb','80bb','SRP','CO','BB','過牌加注','聽順','86s'],
  aim:'先篩出會過牌加注的組合，再從有效 outs 和剩餘籌碼選第二槍',
  turnAgainst:deepAce,
  holding:'8s6s',
  intro:'8 人桌 80bb，CO 開到 2.3bb，只有大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，CO 往 6.1bb 打 2bb。大盲拿 8♠️6♠️ 加到 7.55bb，CO 補了 5.55bb。',
  question:'轉牌 9☘️，底池 21.2bb。你拿 8♠️6♠️ 還沒中對，有什麼理由再打一大注？換成 5♠️4♠️，兩手翻牌都有後門，現在怎麼分？',
  feedback:'先把 CO 願意跟加注的牌放在對面，再一張一張發河牌。9☘️ 讓 86 有兩頭可以成順，A☘️ 則讓 54 只差一張 3。下一步才是找哪些牌真的能替你贏下底池。',
  sections:[
    {title:'先看這次加注有多常出現',paragraphs:[
      'CO 面對過牌，在 80bb 這桌有約 92% 打 2bb，範圍裡有很多還沒成對的牌。這些牌有一部分會對加注棄牌，讓大盲直接贏下底池。但要研究加到 7.55bb，得先把更常見的 5.35bb 分開。',
      '翻牌有一張黑桃，8♠️6♠️ 同時有後門花和後門順。80bb，這組牌走到面對 2bb 的權重約 0.705，當中約 13.6% 加到 7.55bb。相乘只剩 0.096 組。換到 50bb，加到這裡的比例只剩 3.4%。',
      'CO 願意跟注加注的牌也不只頂對。80bb，K🔷Q🔷 約 86% 跟，Q❤️J❤️ 約 94% 跟。帶著這兩手不同的牌到轉牌，等一下再看同一張河牌夠不夠好。'
    ],chart:chart('大盲面對 2bb，分別加到多少？',()=>blindPrices.flatMap(id=>['5.35','7.55'].map(size=>
      [nodes[id].depth+'bb 加到 '+size,frequency(id,a=>a.code==='R'+size)])),
      '大盲全範圍加到 7.55bb 的比例，兩桌都只有約 1% 到 2%。以下固定這條較少出現的打法。','raise')},
    {title:'兩手都有後門，哪一手還能成順？',paragraphs:[
      '翻牌拿 86，看到那張 7，可以先把 6、7、8 排在一起。轉牌發 9☘️，只差一張 5 或 T。54 想用同一張 7 做順子，還缺兩張牌，河牌只剩一次機會。',
      '轉牌改發 A☘️，桌上的 A 和 2 接上 54，河牌來 3 就有 A 到 5 的順子。這次換成 86 來不及湊滿五張。兩張轉牌都讓桌面湊齊四種花色，原本的黑桃後門一起消失。',
      '過牌的比例就跟著翻過來。86 在 9☘️ 幾乎都繼續打，在 A☘️ 幾乎都停。54 則剛好相反。兩手都還沒成對，差在被跟之後有沒有機會反超。'
    ],chart:chart('80bb，大盲過牌的比例',()=>byCard(draws,[deepNine,deepAce],(id,h)=>rate(id,h,'X')),
      '同一手先比較兩張轉牌。接著把另一手放進來，看看誰接替了原本要下注的組合。','call')},
    {title:'牌堆裡明明還有四張 T，為什麼一張也不能算？',paragraphs:[
      '先固定 9☘️。對手拿 K🔷Q🔷，河牌每一張 5 和 T 都會讓 8♠️6♠️ 贏，總共 8 張。改成對手拿 Q❤️J❤️，再發一張 T。你湊成 6 到 T，他卻湊成 9 到 K。',
      '這時候 5 仍然全贏，T 全輸。還有三張 8 和三張 6，會讓你用一對贏過 QJ。算完反而有 10 張能贏。只背「雙頭順有 8 張 outs」，會同時高估 T、低估一對。',
      '再換成對手拿 99。河牌中一對已經沒用，但四張 T 又都能讓 86 反超。對整個 CO 範圍加權，86 約有 24% 權益，54 不到 4%。換成 A☘️，兩手約為 5% 和 12%。'
    ],chart:chart('大盲剛看到轉牌，對 CO 的攤牌權益',()=>byCard(draws,[deepNine,deepAce],(id,h)=>pct(equity(id,h))),
      '分母包含 CO 翻牌跟加注後的全部組合。指定其中一手，再用下面 44 張河牌拆開看。'),
    riverStudy:{board:nodes[deepNine].board,seats:['BB','CO'],hands:[draws,['KdQd','QhJh','9h9d']],initial:'Tc'}},
    {title:'決定要打以後，先算跟完還剩多少',paragraphs:[
      '回到 9☘️。把翻前和翻牌投入的 9.85bb 扣掉，50bb 還有 40.15bb，80bb 還有 70.15bb。兩桌底池都是 21.2bb，往後能打的錢差了 30bb。',
      '50bb 打 11.65bb 被跟，河牌底池 44.5bb，還有 28.5bb 可以推。80bb 如果照打，河牌會剩 58.5bb。改打 17.6bb，底池變成 56.4bb，後手剩 52.55bb，河牌推進去剛好接近一池。',
      '再看看大盲的 2🔷2☘️。這手翻牌就有暗三條，在 50bb 也常打 11.65bb，到 80bb 常打 17.6bb。一手成牌、一手聽牌可以用相同的尺寸，讓 CO 拿 KQ 很難只靠注碼判斷自己領先多少。'
    ],chart:chart('9☘️ 上，兩手各自採用這個尺寸的比例',()=>[[shallowNine,'11.65'],[deepNine,'17.6']].flatMap(([id,size])=>
      ['8s6s','2d2c'].map((h,i)=>[(i?'22':'86')+' 打 '+size+'bb',rate(id,h,'R'+size)])),
      '前兩列是 50bb 打 11.65bb，後兩列是 80bb 打 17.6bb。固定黑桃 86 和方塊、梅花的 22。','raise')},
    {title:'有聽牌，就一定要搶這個底池嗎？',paragraphs:[
      '假設打 17.6bb，對手只會棄或跟，被跟你就一定輸。要讓這筆下注打平，對手的棄牌率至少要有 17.6 ÷ 38.8，約 45%。這個門檻把過牌的價值也先當成零。',
      '真正的 86 過牌仍有機會看到河牌，打出去被跟也有機會反超。把兩種打法的 EV 拿來比，9☘️ 上打 17.6bb 只比過牌多約 0.01bb。改成 A☘️，繼續打卻會少掉約 1.09bb。',
      '54 在 A☘️ 只有四張 3 可以成順，打 17.6bb 卻比過牌多約 0.50bb。54 靠攤牌贏的機會很小，打掉比自己大的高牌也有價值。我們能比較下注和過牌的 EV，沒有 CO 面對這筆下注的逐手回應，不能指定他一定會棄掉哪一手。'
    ],chart:chart('80bb，打 17.6bb 比過牌多賺幾 bb？',()=>byCard(draws,[deepNine,deepAce],(id,h)=>gain(id,h,'R17.6','X',3)),
      '很小的差距可能是收斂誤差。兩張轉牌各有一手，選錯繼續打的代價明顯比較大。','raise','bb')}
  ],
  transfer:'如果 CO 是 Q❤️J❤️，9☘️ 上拿大盲的 5♠️4♠️，河牌 T、5、4 各會怎麼樣？',
  resolution:'T 讓 CO 成順。剩下三張 5 和三張 4 卻都能用一對贏過 QJ。面對這一手有六張能贏，換成 KQ 立刻變成零張。',
  rule:'翻牌用後門牌加注，先想好哪些轉牌能繼續。轉牌到了，挑兩手會跟上來的牌重算 outs，再用河牌想留下的籌碼回推這一注。'
});

export const kingBetCore=[second,draw];
