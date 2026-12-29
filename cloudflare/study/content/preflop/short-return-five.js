import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {classes} from '../../hand-classes.js';
import showdown from '../../showdown.json' with {type:'json'};
import rare from './rare-responses.json' with {type:'json'};
import {percent,shareOf} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {compare,facingRaise,raised,tag,versusThree} from './short-return-evidence.js';

const early=raised(17,'UTG','UTG+1','LJ','HJ');
const queen=['KQs'];
const kings=s=>versusThree(s,'KQs');
const shoveVsFlat=(s,h)=>gap(s.reply,h,'RAI','C');

const fiveQueen=facingRaise('five-queen','KsQs',early,['AA','AKo','AJo','KTs'],{
  title:'17bb 拿 KQs，對方只加到 5bb，為什麼 UTG 不直接推回去？',
  intro:'17bb，你在 UTG 拿 K♠️Q♠️ 開到 2bb。UTG+1 再加到 5bb，後面六家都棄牌。底池 9.5bb，你可以補 3bb 看翻牌，或把後面的 15bb 全推進去，讓他決定要不要再補 12bb。',
  question:'如果你擔心沒位置，直接推省去翻後的決定，值得嗎？',
  feedback:'對 UTG+1，推比跟注少賺 0.856bb。換成 LJ 或 HJ 加到一樣的 5bb，差距就縮到不到 0.02bb。你要先查誰拿什麼牌加到 5bb，再看其中哪些牌遇到全下會放手。',
  sections:[
    step('補 3bb 跟注，翻牌還有多少籌碼？',[
      '三桌都是 UTG 開到 2bb，另一家加到 5bb，其他人都棄牌。你再補 3bb，底池有兩份 5bb、盲注和前注合計 2.5bb，共 12.5bb。兩家剩 12bb，翻牌一注不到滿池就能全下。',
      '如果能一路過牌到河牌，你只要分到 3 ÷ 12.5，約 24%。但對方還能下注，尤其你沒位置，單看這 24% 的門檻，還不能確定跟注是否划算。',
      '回到原解。對 UTG+1，補 3bb 只比棄牌多 0.012bb，94.5% 跟、5.5% 棄。對 LJ 和 HJ 跟注的收益上升，反而只約八成會跟，其他時候都拿去推了。'
    ],'UTG 拿 KQs，跟到 5bb 比直接棄牌多賺多少？',
    ()=>compare(early,queen,s=>gap(s.reply,'KQs','C','F')),
    '三桌的跟注成本、跟完的底池和後手完全相同，改的是誰加到 5bb。'),
    step('推回去不能只問有沒有賺',[
      '對 UTG+1，KQs 推比棄牌少 0.844bb，加上放棄平跟的 0.012bb，合計比跟注少賺 0.856bb。',
      '換 LJ 推回去就比棄牌多 0.183bb，換 HJ 多 0.287bb。兩次推都能賺，兩次平跟仍然略好，分別多 0.017bb 和 0.007bb。',
      '原解對 LJ 有 16% 推，對 HJ 有 18.5% 推。這裡推與跟的差距都不大，不需要硬背精確比例。真要把 KQs 簡化成全推，先看對 UTG+1 那筆比較大的代價。'
    ],'UTG 拿 KQs，推到 17bb 比只跟到 5bb 多賺多少？',
    ()=>compare(early,queen,shoveVsFlat),
    '負值代表推少賺。後兩列的加注仍然比棄牌賺，第一列連棄牌都比不上。'),
    step('UTG+1 的 AA 多一倍，真的常撞上兩倍嗎？',[
      'UTG+1 拿 AA 每次都加到 5bb，六組全在。LJ 只有 42% 加到 5bb，另外 58% 推。HJ 有 39.5% 加到 5bb，其餘直接推。你手上的 K 和 Q 都不擋 A，因此三桌約有六組、2.52 組和 2.37 組 AA。',
      '但你眼前已經有一筆 5bb。扣掉 K♠️Q♠️，UTG+1 用來加到這裡的牌約 19.08 組。LJ 只有約 8.07 組，HJ 約 8.02 組。結果 AA 占比分別約 31.45%、31.23% 和 29.54%。',
      '如果你只看六組對 2.52 組，就會以為對 UTG+1 遇到 AA 的機會多一倍以上。現在知道差距很小，得往其他手牌找。例如你擋掉一張 K 後，UTG+1 還有 3 × 38.5% ＝ 1.155 組 KK 加到 5bb，LJ 只剩 3 × 3% ＝ 0.09 組。'
    ],'UTG 拿 KQs，對手加到 5bb 的範圍裡，AA 占多少？',
    ()=>compare(early,queen,s=>shareOf(kings(s),['AA'])),
    '只扣 UTG 的兩張底牌，沒有依其他人棄牌調整。對手一開始就推 17bb 的 AA 都不在這裡。','%'),
    step('如果你真的推回去，他會棄哪幾手？',[
      '先不指定 UTG 的底牌。從對手的位置看，已經加到 5bb，又遇到 UTG 推 17bb。UTG+1 約 17.23% 棄牌，LJ 約 21.66%，HJ 約 20.78%。這次直接讀他們的整體回應，還沒指定你拿的是哪一手。',
      '三桌的 AA 和 KK 都會跟到底。KQo、ATo、A9s 則是另一邊，加到 5bb 的部分，面對全下都棄。你剛好拿了 K♠️Q♠️，十二種 KQo 搭配只剩六種，連你想打掉的牌也擋了一半。',
      '更值得查的是 AJo。UTG+1 約有 1.92 組走到這一步，LJ 約 0.60 組，兩人都棄。HJ 約有 1.488 組，其中卻有約 69% 跟注。下一次換你做那個要補 12bb 的人，別把三次 AJo 當成同一題。',
      '其中一手 KQs 希望對方跟的牌是 KTs。UTG+1 原有約 1.48 組 KTs 會加到 5bb，遇到全下都跟。UTG 拿走一張 K，四種花色只剩三種，實際能跟到攤牌的就剩約 1.11 組。光是 UTG+1 的 AA 卻還有六組。'
    ],'先加到 5bb 的人，看到 UTG 推 17bb 有多常棄牌？',
    ()=>compare(early,queen,s=>rate(s.last,'F')),
    '這一圖的分母是對方已加到 5bb、現在面對 UTG 全下的整段範圍。不能直接當作 UTG 指定拿 KQs 時的棄牌率。','%','fold'),
    step('如果你手裡的 Q 變成 A 呢？',[
      '改拿 K♠️A🔷。這次你一樣擋三組 KK，另外還擋掉三組 AA。對 UTG+1，AA 雖然都會加到 5bb，你推回去之後，最多只有三組能跟。',
      '對手的 AQo 和 AJo 也不能同樣看。KQs 會擋三組 AQo，換 AKo 仍然擋三組。AJo 卻從十二種花色搭配剩九種。碰到 UTG+1 和 LJ，這又少掉一部分他會棄的牌。',
      '把所有牌放回原解。三桌 AKo 都推，推比平跟多賺半個大盲以上。你換了一張牌，既改變對手各手牌的組數，也改變你被跟注時能跟哪些牌競爭。'
    ],'同樣由 UTG 決定，換 AKo 推回去比平跟多賺多少？',
    ()=>compare(early,['AKo'],shoveVsFlat),
    '和前面 KQs 的負值比較。跟注後需要打翻牌，推被跟才是直接攤牌。')
  ],
  rule:'先只數對方用你看到的尺寸加注的牌，再沿著這條線看遇到全下怎麼跟。只把最強幾手的組數攤開，容易忽略整段分母也換了。',
  transfer:'UTG+1 拿 KTs 有約 1.48 組先加到 5bb。你拿 K♠️Q♠️，若真的推回去，還有幾組 KTs 願意跟到底？',
  resolution:'他拿 KTs 加到 5bb 後遇到推會全部跟。扣掉 K♠️，剩三種花色搭配，約 1.48 × 3 ÷ 4 ＝ 1.11 組。KQs 很想被這手跟，但同一個對手也有六組 AA 和一部分 KK 會跟。'
});

const equity=(h,v)=>showdown.matrix[classes.indexOf(h)][classes.indexOf(v)]/10_000;
const replies=(hands,read)=>hands.flatMap(h=>tag(h,compare(early,[h],read)));
const fiveLast=facingRaise('five-last','AsJd',early,['KTs','ATo','KQo','AQo'],{
  title:'先加到 5bb，UTG 推 17bb，UTG+1 的 AJo 要棄，KTs 卻能跟？',
  replayFrom:early[0].last,
  intro:'UTG 開到 2bb，你在 UTG+1 拿 A♠️J🔷 再加到 5bb。身後六家都棄牌，UTG 把剩下的籌碼全推，總共 17bb。你面前只剩 12bb。這次你有一張 A，能擋三組 AA，就一定比拿 K♠️T♠️ 更好跟嗎？',
  question:'現在補 12bb，最後底池有 36.5bb。兩手都能擋住大對子，誰比較有機會分回這 12bb？',
  feedback:'AJo 跟注比棄牌少賺 0.378bb。KTs 跟注反而多賺 0.436bb。遇到 UTG 手裡的 AQ 時，你拿 KTs 能靠兩張不同點數的牌反超，拿 AJo 卻有一張牌和對方重複。',
  sections:[
    step('你已經投入 5bb，只算現在這 12bb',[
      'UTG 推完，底池有他的 17bb、你的 5bb，外加盲注和前注 2.5bb，共 24.5bb。你再補 12bb 直接攤牌，需要 12 ÷ 36.5，約 32.88% 權益。',
      '拿 AJo 跟注，從原解倒推能分到（12 − 0.378）÷ 36.5，約 31.84%。換 KTs 則約 34.07%。價格一樣，兩手剛好在打平線的兩側。',
      '換到 LJ 和 HJ，UTG 開池後都沒人跟注或加注。你同樣加到 5bb，後面的人都棄牌，UTG 推回來。兩桌的 KTs 都更好跟。AJo 到了 HJ，跟和棄的 EV 顯示一樣。'
    ],'已加到 5bb 的人，跟注 UTG 全下比棄牌多賺多少？',
    ()=>replies(['AJo','KTs'],(s,h)=>gap(s.last,h,'C','F')),
    '前三列拿 AJo，後三列拿 KTs。這裡是最後的跟注決定，沒有再加注或打翻牌的選項。'),
    step('先把根本沒加到 5bb 的 AJo 扣掉',[
      '你坐 UTG+1，AJo 只有 16% 加到 5bb，其餘棄牌。十二組乘 16%，約 1.92 組。LJ 只有 5% 加到 5bb，約 0.6 組。兩桌都只有先加到 5bb 的 AJo，才會再遇到要不要跟注全下的決定。',
      'HJ 約有 1.488 組 AJo 走到眼前，約 69.36% 跟，換算約 1.032 組。分母若誤用最初的十二組，你會把跟注組數算成八組以上。這裡用最後一步的權重，和前一步顯示的比例相乘可能略有出入。',
      'KTs 三桌都跟到底，卻也不是最初四組都在。LJ 拿到 KTs 時有 76.5% 先推 17bb，只有 23.5% 加到 5bb。面對 UTG 推的 KTs 約 0.944 組。'
    ],'UTG 推回來，已加到 5bb 的這手牌有多常跟？',
    ()=>replies(['AJo','KTs'],(s,h)=>rate(s.last,'C',h)),
    '只看對手已推 17bb 的時候。HJ 的 AJo 即使有約七成跟注，也不能從這個比例推斷跟注比棄牌多賺很多。','%','call'),
    step('你擋掉 AQ，剩下的 AQ 卻更難打',[
      '回到 UTG+1。UTG 拿 AQo 先開十二組，遇到你的 5bb，98% 推。你拿 A♠️J🔷，AQo 剩九組，乘 98% 約 8.82 組。改拿 K♠️T♠️，十二組都在，約 11.76 組推。',
      '如果對方拿 A❤️Q☘️，翻牌 A🔷8♠️2❤️，AJo 中了 A 也還是落後。改拿 KTs，翻牌 K🔷8♠️2❤️ 能靠 K 領先，翻出 T 也有機會。同樣單挑發到河牌，對 AQo，AJo 只分約 26.12%，KTs 卻約有 41.14%。',
      '遇到 TT 就反過來了。AJo 有兩張高牌，KTs 只有 K 比 T 大，中 T 還會讓對手做成暗三條。這次 AJo 約有 43% 勝率，KTs 只有 35.7%。要看對上整段範圍誰的勝率較高，得按每手牌實際全下的組數加權。'
    ],'指定 UTG 的一手牌，AJo 和 KTs 攤牌時各能分到多少？',
    ()=>['AQo','AKo','TT'].flatMap(v=>['AJo','KTs'].map(h=>[h+' 對 '+v,percent(equity(h,v))])),
    '每兩列都固定 UTG 的牌，先按花色搭配算單挑權益，平手分一半。未按其他人棄牌調整，也還沒把對手各手組數加權。','%'),
    step('再換兩手也常有一張高牌的牌',[
      '你坐 UTG+1，拿 ATo 和 KQo 加到 5bb，遇到 UTG 推，跟注分別少賺 1.276bb 和 0.721bb。換到 HJ，兩手還是要棄。連 HJ 的 AJo 也只是打平附近，別把其他踢腳一起放進跟注。',
      '再問自己為什麼一開始還加？以 AJo 為例，你坐 UTG+1，最初加到 5bb 比直接棄牌只少 0.001bb，若直接推 17bb 卻少 0.336bb。加到 5bb 留了遇到全下後棄牌的機會，也有直接打掉 UTG 的時候。',
      'UTG 面對 UTG+1 的 5bb，整體約 56.43% 棄牌。這個比例要等你加到 5bb、身後六家都棄牌，回到 UTG 面對你的 3bet 時才適用。不能把它當成你拿 AJo 加注，整桌都會棄牌的機率。',
      'UTG+1 用 AJo 加到 5bb 再遇到全下，勉強跟注要少賺約 0.38bb。這裡已經把前面投入的 5bb 算進去了。若想知道從一開始拿到 AJo 計算的平均損失，還得乘上自己先加到 5bb、後面六家棄牌、UTG 再推的機率。'
    ],'加到 5bb 後，ATo 和 KQo 跟 UTG 的全下比棄牌多賺多少？',
    ()=>replies(['ATo','KQo'],(s,h)=>gap(s.last,h,'C','F')),
    '前三列是 ATo，後三列是 KQo。比較的是遇到全下後多補 12bb 的代價。')
  ],
  transfer:'你坐 UTG+1 拿 AJo。如果只因為已經放進去 5bb，就把先加到 5bb 的部分都跟到底，走到最後這次決定會少多少？',
  resolution:'單次少賺 0.378bb。若想估最初拿到 AJo 時的代價，還要乘上你先選擇這個尺寸、後面六家棄牌、UTG 推回來的機率。最初放的 5bb 不能再扣一次。',
  rule:'遇到全下，把「擋掉哪些強牌」和「對上沒被擋掉的牌，自己還剩多少權益」分開問。拿 A 擋掉一部分 AQ，並不保證碰到剩下的 AQ 時更好跟。'
});

const [co,button]=raised(17,'UTG','CO','BTN');
const [twenty]=raised(20,'HJ','BTN');
const rareReply=rare['br-d20-HJ-BTN-3-RAI'];
const late=[co,button,twenty];
const buttonOnly=[button,twenty];
const label=s=>s.depth+'bb '+s.seat;
// A diagnostic scenario, deliberately using just the visible KK. Do not
// interpret this as the solver's unrounded range or infer hands from its EV.
const finalPot=s=>s.depth*2+2.5;
const blindTest=s=>+(equity('KQs','KK')*finalPot(s)-(s.depth-2)).toFixed(4);
const fiveRare=facingRaise('five-rare','KdQd',[button,co,twenty],['KK','AKs','低頻'],{
  title:'BTN 加到 5bb 只看得到 KK，怎麼原解拿 KQs 推回去還能賺？',
  focusByNode:{[button.last]:'KK',[co.last]:'AKs'},
  intro:'17bb。你在 UTG 拿 K🔷Q🔷 開到 2bb，UTG+1 到 CO 都棄牌，BTN 加到 5bb，兩盲棄牌。你想知道推回去會被什麼牌跟注。往下查，BTN 只剩 KK 這一手，而且每次都跟。',
  question:'只跟 KK 攤牌，KQs 的權益約 13.90%。為什麼你推 17bb 的原解 EV 卻比棄牌多 0.382bb？',
  feedback:'照著這一手 KK 算，推的確會大幅虧損。這筆帳和原解對不起來。先回到 BTN 面對開池的時候，看這個 5bb 平常有多罕見，再決定哪些數字能拿來練。',
  sections:[
    step('先數一百萬次裡出現幾次',[
      '你在 UTG 開到 2bb，假如輪到 CO，他約 5.61% 平跟，6.61% 直接推。還可以加到 5bb，卻只用約 0.0063%。換成 BTN，這個尺寸只有約 0.0027%。',
      '換一桌，每人 20bb。HJ 開到 2bb，CO 棄牌，BTN 有約 8.25% 跟，10.28% 推。加到 5bb 剩約 0.0018%，一百萬次面對這個開池，也只相當於十八次。',
      '這裡的一百萬次，指的是對手已經輪到要回應開池的次數。還沒要求你剛好拿 KQs、兩盲也棄牌、你還推回去。那些條件放進來，能走到最後一次跟注的機會更少。'
    ],'每百萬次面對 2bb 開池，對手約有幾次加到 5bb？',
    ()=>late.map(s=>[label(s),Math.round(1e6*nodes[s.id].actions.find(a=>a.code===s.three).freq)]),
    '前兩列對 UTG，最後一列對 HJ。這是由原解頻率換算的次數，沒有觀察一百萬手實戰。',' 次','raise'),
    step('只剩幾百分之一組，還能看出什麼？',[
      '先不看你手上的 K 和 Q。17bb，CO 拿 KK 有約 1% 加到 5bb，AKs 有約 0.5%。你再推 17bb，最後一步有明細的 KK 約 0.060 組，AKs 約 0.024 組，兩手都跟。',
      '改成 BTN 加到 5bb，你再推，最後只有 KK 約 0.036 組。若從前一步自己算，KK 的權重約 6.03 組，乘上約 0.498% 卻只有約 0.030 組。六種花色搭配不會變多，6.03 是原解裡近似的計算權重。兩個算法相差不到 0.01 組，已占最後那 0.036 組的六分之一左右。',
      '到了 20bb，HJ 推回去，BTN 最後也只有 KK，約 0.024 組。平均分給六種搭配，每一組只剩 0.4% 的權重，低於一般範圍圖顯示的 0.5% 門檻。這裡直接列最後的逐手明細。',
      '這 0.024 組是 BTN 先加到 5bb、走到這個決定的 KK 組數，不能讀成 2.4% 跟注。只看已經加到 5bb 再遇 HJ 全下的 KK，跟注率是 100%。'
    ],'開池方推回去，先加到 5bb 的玩家還有幾組牌面對全下？',
    ()=>[['17bb CO 的 KK',nodes[co.last].hands.KK.reach],['17bb CO 的 AKs',nodes[co.last].hands.AKs.reach],
      ['17bb BTN 的 KK',nodes[button.last].hands.KK.reach],['20bb BTN 的 KK',rareReply.hands.KK.reach]],
    '圖中先不指定開池方底牌。兩桌 BTN 都只有 KK 的明細，17bb 跟注比棄牌多 13.251bb，20bb 多 14.551bb。',' 組'),
    step('換你坐回開池的位置',[
      '17bb，UTG 面對 CO 的 5bb，KQs 跟注比棄牌多 0.694bb，推多 0.578bb。換 BTN 加，跟注多 0.542bb，推多 0.382bb。',
      '20bb，換成 HJ 開池。面對 BTN 的 5bb，KQs 跟注比棄牌多 0.878bb，推多 0.884bb。跟注約 68.2%、推約 31.8%，兩個動作只差 0.006bb。這次開池的位置和碼量一起變了。',
      '這是輪到開池方時，原解給這手牌各個動作的 EV。先把它們寫下來，等一下才有東西能和只拿 KK 算的結果對照。'
    ],'遇到 5bb，開池方拿 KQs 跟注或推回去比棄牌多賺多少？',
    ()=>late.flatMap(s=>[['跟注','C'],['全下','RAI']].map(([name,code])=>[label(s)+' '+name,gap(s.reply,'KQs',code,'F')])),
    '標示的是哪個人加到 5bb。17bb 是 UTG 做決定，20bb 是 HJ 做決定。'),
    step('刻意讓 BTN 只拿 KK 跟，自己算一次',[
      '現在假設 BTN 只會拿 KK 加到 5bb，遇到全下從不棄牌。拿 K🔷Q🔷，你擋掉三種 KK 的搭配。剩下三種都是 KK。把這些權重縮小一半，不會改變被跟時碰到 KK 的比例。',
      '先略去其他六家棄牌的影響。單挑 KQs 對 KK 約有 13.90% 權益，平手各半。17bb 這桌，你再放 15bb 爭 36.5bb。拿回 36.5 × 13.90%，再扣 15bb，結果約是負 9.93bb。',
      '20bb 這桌，你再放 18bb 爭 42.5bb。按同一假設算約是負 12.09bb。這兩個負值都是刻意把對手限制為 KK 的試算。它們和上一張圖的正值差得太遠，顯然不能用這一手牌重建原解。'
    ],'假設 BTN 只拿 KK 加到 5bb 且每次跟注全下，KQs 推比棄牌多賺多少？',
    ()=>buttonOnly.map(s=>[label(s),blindTest(s)]),
    '兩家底牌試算，未納入其他人的棄牌資訊。這一張只檢查假設，不能當成原解的 EV。', 'bb'),
    step('如果真的沒有棄牌，得分到多少才對得上？',[
      '沿用「BTN 一次都不棄」這個條件，先不指定他拿 KK。17bb，想要推比棄牌多賺 0.382bb，你得分到（15 ＋ 0.382）÷ 36.5，約 42.14%。20bb，得分到（18 ＋ 0.884）÷ 42.5，約 44.43%。',
      '這兩個數字是為了對上原解 EV 倒推的條件。如果 BTN 會棄牌，所需的攤牌權益就會變。光憑這些數字無法反推出他到底另有什麼牌、多少組，或偏差是在哪一步產生的。',
      '實戰若遇到真的常用 5bb 的對手，先查他平常會拿哪些牌這樣加，哪些會對全下棄牌。不能把一百萬次只出現幾十次的行動當成他的日常打法，更不能因為表上只看得到 KK，就替他排除所有其他牌。'
    ],'維持 BTN 從不棄牌的假設，KQs 要分到多少才能對上原解的全下 EV？',
    ()=>buttonOnly.map(s=>[label(s),percent((s.depth-2+gap(s.reply,'KQs','RAI','F'))/finalPot(s))]),
    '分子是再投入的籌碼加上原解比棄牌多賺的金額。這裡求的是符合指定 EV 的條件，目標收益比打平高。','%')
  ],
  transfer:'若只知道 BTN 最後剩約 0.024 組 KK，能把 0.024 當成 2.4% 的跟注率嗎？',
  resolution:'0.024 的單位是組。先指定這 0.024 組已經加到 5bb 並遇到全下，它們全都跟注。要估對手平常怎麼跟，還需要足夠的手牌分布，並先確認用它重算的結果和眼前決定相符。',
  rule:'分母只有幾百分之一組時，先做一個能手算的極端假設。若它跟原解差了好幾個大盲，把問題留在這次估算，別把缺的牌自行填上。'
});

export const shortFive=[fiveQueen,fiveLast,fiveRare];
