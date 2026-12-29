import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,five,opponentGroup,premium,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','BB','15bb','25% left','18%','16%','15.2%'];
const equal=five('equal','BB-HJ','ap-7979-HJ-BB-R2');
const short=five('far','BB-HJ');
const shallow=short.at(-1);

const oneBlind={
  topic:'icm_bb',id:'core-bubble-one-blind',title:'HJ 都開了約 29%，大盲為什麼一桌跟七成，另一桌只跟一成？',
  aim:'固定開池位置和價格，分辨跟注的成本、打光的風險和同花帶來的差別',
  tags:[...tags,'HJ','對稱碼量','非對稱','25bb','30bb'],focus:'JTo',
  approachStudy:'approach/far/BB-HJ/152/JTo/call/chip',
  pressurePreset:{track:'far',remaining:152,hero:7,villain:3},
  nodeIds:[shallow,...short.slice(0,-1),...equal,'i15-HJ','t11601-HJ'],
  intro:'千人賽剩 152 人。你在 BB 有 15bb，有 25bb 的 HJ 開到 2bb，CO、BTN 和小盲都棄牌。手上 JTo，底池 4.5bb，再補 1bb 就能看翻牌。換成全桌都 30bb，HJ 也開到 2bb，兩桌的開池頻率只差約 0.2%。',
  question:'開池範圍差不多，價格又一樣，大盲可以照著同一張表防守嗎？',
  feedback:'全桌 30bb 時，JTo 幾乎每次都跟。換成這桌的 15bb，JTo 卻約有 99% 會棄牌。從只算籌碼看到泡沫期，看看兩桌的大盲從什麼時候開始分開。',
  sections:[
    {title:'三十個大盲時，最緊的時候反而離泡沫還有一段',paragraphs:[
      '先看八家都 30bb。大盲跟完底池有 5.5bb，付 1bb 占了約 18.2%。假設接下來雙方都不再下注，而且只算籌碼，這就是打平需要的勝率。',
      '真的跟進去，雙方都還有 28bb，剩餘有效籌碼是底池的五倍左右。碰到 HJ 延續下注，大盲沒位置，有些原本有機會反超的牌，看不到最後一張就得放掉。',
      '剩 250 人時，平跟從約 69% 降到 51%。到了 152 人卻又回到接近 69%。要注意的是，這次非全下 3bet 只剩約 4.7%，幾乎沒有直接推，跟注回到起點，防守總量卻還沒回去。'
    ],chart:progression('全桌 30bb，BB 面對 HJ 開到 2bb 的平跟率',equal,id=>rate(id,'C'),
      '只看第一列和最後一列，會漏掉剩四分之一人時少跟的那一大段。這張圖只算平跟，還要另外查加注。','call')},
    {title:'換成 15bb，跟完還剩多少可以打？',paragraphs:[
      '現在 HJ 25bb，BB 15bb，兩個人跟剛才一樣各放 2bb。大盲還有 13bb，跟底池的比值只剩 2.36。只要翻牌下注、跟注後再來一筆大注，就可能得用一對決定整場比賽的去留。',
      '只算籌碼，這桌的平跟還略多。剩 250 人，兩桌都縮到約一半。剩 180 人，全桌 30bb 那邊已經開始多跟，15bb 這邊卻只剩 22%。要是只記得「泡沫前大盲會再放寬」，剛好會把這一桌看反。',
      '再看能不能把少跟的牌都拿去推。剩 152 人，BB 直接推約 10.5%，加到 5bb 約 1.2%。跟注只剩 11.3%，合計也只繼續約 23%。大部分的牌是直接棄牌。'
    ],chart:progression('HJ 有 25bb，BB 有 15bb，同一個開池價的平跟率',short,id=>rate(id,'C'),
      '兩桌都在剩 25% 少跟。再淘汰七十人之後，哪一邊持續縮、哪一邊開始回升，才是選表的關鍵。','call')},
    {title:'先換到 HJ 看，兩次會怕一樣的事嗎？',paragraphs:[
      '全桌 30bb，HJ 跟大盲單挑打光，誰輸誰出局。換到第二桌，大盲出局的風險還在，HJ 輸掉 15bb 卻還有 10bb。兩家面對的壓力差多少？',
      '剩 152 人，第二桌 BB 對 HJ 的風險溢價約 17.6%，HJ 對 BB 只有約 3.6%。大盲想用再推讓 HJ 放棄，得考慮他比對稱碼量時更有本錢跟。大盲自己先跟，也得承擔對手還能把底池造大的風險。',
      '全桌 30bb 的 HJ 開到 2bb 約 28.8%，第二桌約 28.6%。移除 JTo 後，大盲對這兩段牌的估計攤牌勝率約 39.5% 跟 38.4%。牌力只差一點，兩家的風險卻差很遠。',
      '這裡的額外勝率是拿等額籌碼打光的比較，不能直接加到剛剛 18.2% 的跟注門檻上。兩桌也一起換了有效籌碼和可選的加注尺寸，最後要查每一手跟注的 EV。'
    ],chart:chart('剩 15.2%，分別從兩側看單挑打光的風險溢價',()=>[
      ['30 對 30',premium('equal',7,3)],['15 對 25',premium('far',7,3)],['25 對 15',premium('far',3,7)]],
      '全桌對稱碼量時，兩邊看的數值一樣。大盲變短後，兩邊的風險溢價差了約 14%。',null,'%' )},
    {title:'只改花色，JTo 幾乎全部棄牌，JTs 怎麼幾乎全部直接推？',paragraphs:[
      '回到 15bb。JTo 平跟比棄牌只少 0.00035 個獎金 EV 單位，直接推卻少約 0.031。換成 JTs，跟注和全下都比蓋多約 0.09，最後兩者只差 0.00046。',
      '拿 J♠️T♠️，翻出 A♠️7♠️3❤️，兩張底牌都沒中對，還有同花聽牌。換 J♠️T🔷，只剩後門花的機會。直接推、被跟看完五張，同花也同樣能提供額外勝率。兩條路都因此改善。',
      '再往下一格，T9s 卻幾乎全部跟注。它的平跟比棄牌好約 0.031，直接推只多約 0.003。JTs 幾乎全部直接推，跟注也非常接近。T9s 如果跟著一起推，才真的放掉較多 EV。看頻率之前，先比較哪兩個行動最接近。'
    ],chart:chart('15bb 大盲，跟注相對蓋牌的獎金 EV 差',()=>['JTo','JTs','T9o','T9s'].map(h=>[
      h,gap(shallow,h,'C','F')]),
      'T9o 跟注低於蓋牌，T9s 轉正。JTs 雖然常被拿去推，單獨看平跟也很有價值。',null,' GTOW EV')},
  ],
  transfer:'同桌換成大盲 30bb，對方只有 15bb，可以直接拿剛才的 JTo 蓋牌嗎？',
  resolution:'有效籌碼還是 15bb，但打光輸家的結果換了。先查對方願意開池、直接推的牌有沒有重新分配，再重估 1bb 能買到多少翻後機會。只有底池賠率可以直接沿用。',
  rule:'大盲只差 1bb 時，先算跟完剩幾倍底池，再問誰有能力把後面的錢全放進來，誰輸了就出局。'
};

const vsCo=five('far','BB-CO-jam'),vsBtn=five('far','BB-BTN-jam');
const co='t11601-CO',btn='t11601-BTN';
const firstFive=['t11601-UTG','t11601-UTG+1','t11601-LJ','t11601-HJ',co];
const smallBlind='fu-11601-BTN-R15-SB';

// Offline estimates (hand, win %, chop %), not solver EV. For each hand fix
// suits c,d and use src/study/bunching.cpp with seed 20261222, 25M draws.
// Sample legal BTN holdings by R15 frequency, then five board cards. Weight
// each half_pots outcome by Deal.fold for firstFive and smallBlind in order
// (direct=false, last=true only on SB). A second pass accepting actual
// folds before dealing the board (seed 20261223) confirms the reversal.
const sixFolds=[['77',60.41559,.87892],['A9o',60.91502,3.52684]];

function lowerAces(id,action){
  const group=opponentGroup(id,'A9o',action);
  const weight=group.kept.filter(h=>/^A[2-8]/.test(h.name)).reduce((sum,h)=>sum+h.w,0);
  return +(100*weight/group.weight).toFixed(2);
}

const nine={
  topic:'icm_bb',id:'core-bubble-nine',title:'大盲剩 15bb，拿 A9o 能跟注 BTN，為什麼不能跟注 CO？',
  aim:'扣掉退回的籌碼，分開驗算同樣價格下的推牌組成與跟注全下邊界',
  tags:[...tags,'非對稱','CO','BTN','20bb','40bb','open jam','bunching effect','77'],focus:'A9o',
  approachStudy:'approach/far/BB-CO-jam/152/A9o/call/chip',
  pressurePreset:{track:'far',remaining:152,hero:7,villain:4},
  nodeIds:[...vsCo,...vsBtn,...firstFive,btn,smallBlind],
  focusByNode:{[co]:'A5o',[btn]:'A8o'},
  intro:'大盲剩 15bb，拿 A9o。第一手 CO 有 40bb，開到 20bb，BTN 跟小盲都棄牌。第二手 CO 先棄牌，輪到有 20bb 的 BTN 開到 15bb，小盲棄牌。現在兩次都是你最後決定。把這兩手牌放在一起，哪裡會讓你的跟注門檻不同？',
  question:'對方多推 5bb，會讓你拿到更好的賠率嗎？',
  feedback:'兩次都只需要再跟 14bb，跟完都只能爭 31.5bb。剩 152 人時，大盲對兩位開池方打光的風險溢價也都約 17.6%。價格一樣，風險溢價也很接近，先看對手各拿哪些牌推。',
  sections:[
    {title:'CO 多放的 5bb，先還給他',paragraphs:[
      '把 CO 的 20bb、兩個盲注跟前注加起來，畫面上是 22.5bb。BB 手上剩 14bb，補完以後總共放了 15bb。沒有人能跟 CO 超過 15bb 的那一段，所以先把 5bb 還回去。',
      '這樣就是 22.5 加 14 再減 5，最後 31.5bb。換成 BTN 加到 15bb，17.5 加 14 也正好是 31.5bb。只算籌碼，要打平都需要約 44.4% 勝率。',
      'Chip EV 兩次都跟注。剩 250 人，A9o 對 CO 已經只跟注約 8.5%，後面幾乎全部棄牌。對 BTN 卻從頭到尾都跟注。這裡只比較對方真的開到 20bb 或 15bb 的那一次，不能把所有開池也算進對手範圍。',
      '如果 BTN 加到 15bb，SB 也跟了 10bb，BB 雖然一樣要補 14bb，這次卻有兩個底池。三家各放 10bb，加上前注，主池是 31bb。BTN 和 BB 各多放 5bb，另爭 10bb 邊池。BB 就算輸給 SB，只要贏 BTN，還能留下 10bb。'
    ],chart:progression('CO 加到 20bb，BB 拿 A9o 跟到 15bb 的頻率',vsCo,id=>rate(id,'C','A9o'),
      '剩 25% 時，CO 本來就只有約 0.25% 的牌會加到 20bb。這一列回答的是碰到這個少見動作怎麼回應，跟整場會遇到幾次分開看。','call')},
    {title:'對面也拿 A，哪一邊比較常輸踢腳？',paragraphs:[
      '剩 152 人，CO 開到 20bb 約 20%，BTN 開到 15bb 約 36%。只知道這兩個頻率相差約 16% 還不夠。多進來的是什麼牌，才決定 A9o 適不適合跟注。',
      '從大盲手上拿走一張 A 和一張 9，再把對手每一手留下來的組合，乘上他用這個尺寸開池的比例。像 A8o，原本有十二組，現在剩九組。BTN 拿它加到 15bb 的頻率約 57%，算進來就有約 5.1 組，CO 幾乎一組都沒有。',
      '把 A2 到 A8 的同花、不同花都加回來，CO 約有 31 組，BTN 約有 67 組。看起來超過兩倍，別忘了 BTN 加到 15bb 的範圍也比較寬。各自除以使用這個尺寸的總組數，再看占比。'
    ],chart:chart('大盲拿 A9o，對手加到有效籌碼的範圍裡有多少是 A2 到 A8？',()=>[
      ['CO 20bb',lowerAces(co,'R20')],['BTN 15bb',lowerAces(btn,'R15')]],
      'BTN 確實多了較差的 A，但比較兩段加注範圍，這些牌的占比只差約 2.5%。還要把其他牌一起算，不能只拿這一類下結論。')},
    {title:'只多 2% 的勝率，夠不夠讓你改變決定？',paragraphs:[
      '把口袋對、兩張高牌和其他同花牌也照同樣方式加權。攤牌贏算一份，平手算半份，平均分到的底池比例就是這裡說的攤牌權益。A9o 對 CO 加到 20bb 的範圍約有 58.7%，對 BTN 加到 15bb 的範圍約有 60.9%。兩邊都遠高於 44.4%，卻只有後者每次都跟注。',
      '這手跟輸，你就會在泡沫期出局。跟贏了，籌碼大約翻倍，獎金 EV 卻不會跟著翻倍。兩者之間多出來的門檻，要按實際盲注、前注和誰贏走誰的籌碼計算。如果直接加上兩人等額打光的風險溢價，連 A9o 對 BTN 都可能被誤判成該棄牌。',
      '換成 A8s，踢腳降了一級，對 CO 的估計勝率卻提高到約 60.4%。它有時可以靠同花贏過較好的牌。跟注全下後五張公共牌一定會發完，翻後沒位置的問題也一起消失了。'
    ],chart:chart('剩 15.2%，只扣大盲底牌後對各家全下的估計攤牌權益',()=>['A9o','A8s'].flatMap(h=>[
      [h+' 對 CO',against(co,h,'R20')],[h+' 對 BTN',against(btn,h,'R15')]]),
      '先固定 A9o 換對手，再固定 CO 換底牌。兩次估計勝率都只增加約 2%，都值得回到原解核對跟注全下 EV。')},
    {title:'用跟注全下相對蓋牌的 EV 確認界線',paragraphs:[
      '先看 CO。A9o 跟注全下低於蓋牌約 0.175 個獎金 EV 單位。A8s 則高約 0.004，雖然接近每次都跟注，優勢很薄。對手只要少推幾手小 A，這種邊界就可能移動。',
      '換成 BTN。A9o 轉正，A8o 卻還是略低於蓋牌。想把這段記得簡單一點，可以先記大盲對 BTN 的不同花 A 從 9 開始繼續。再把對手換回 CO，A9o 就是第一手要重查的牌。',
      '再拿前面學過的 77 試一次。同樣是 BTN 加到 15bb，照剛才的算法，77 有約 63.7% 權益，比 A9o 還高。可是 77 跟注全下比蓋牌少了約 0.142 個獎金 EV 單位，A9o 卻多約 0.155。價格、對手、輸了會不會出局都一樣，怎麼會算反？'
    ],chart:chart('剩 15.2%，大盲跟注全下相對蓋牌的 EV 差',()=>[
      ['A9o 對 CO',gap(vsCo.at(-1),'A9o','C','F')],['A8s 對 CO',gap(vsCo.at(-1),'A8s','C','F')],
      ['A9o 對 BTN',gap(vsBtn.at(-1),'A9o','C','F')],['A8o 對 BTN',gap(vsBtn.at(-1),'A8o','C','F')]],
      '找最靠近零的那一列。A8s 對 CO 雖然跟注了約 97%，和蓋牌的差距仍然比 A9o 對 BTN 小得多。',null,' GTOW EV')},
    {title:'前面六家都棄牌了，剩下的牌堆會多出什麼？',paragraphs:[
      '先站在 CO 想。拿到 AKo，這桌每次都開。換成 72o，每次都棄牌。既然已經看到他棄牌了，這兩張暗牌裡面，哪一種更可能出現？從 UTG 到 CO 五家都棄牌，BTN 推了以後，小盲也棄牌。這十二張牌跟隨機抽掉十二張，會有什麼差別？',
      '固定大盲拿 77。只看 BTN 推的牌，五張公共牌裡至少有一張 A 的機會約 35%。把那六家各自會棄掉的牌也算進去，就升到約 43%。如果對面拿 A5，這張 A 能讓他從落後 77 變成領先。改拿 A9，兩家都中 A，現在比較的是踢腳。',
      '這就是 bunching effect。前面幾家比較少把 A 棄牌，留下的 A 可能發到 BTN，也可能出現在公共牌上。兩邊一起重算，77 的權益從約 63.7% 降到 60.9%，A9o 卻從約 60.9% 升到 62.7%。',
      '這裡另外做了模擬。每手各抽樣 2,500 萬次，按 BTN 每組牌的推牌頻率抽對手，再依六家各自的棄牌率加權。所有人的牌跟公共牌都不能重複。前面講的 35% 和 43% 只適用於你拿 77，換成 A9o，自己就已經拿走一張 A。'
    ],chart:chart('同樣跟注 BTN 這一推，計入六家棄牌後，攤牌權益改變多少？',()=>sixFolds.map(([h,win,tie])=>[
      h,+(win+tie/2-against(btn,h,'R15')).toFixed(1)]),
      '77 往下，A9o 往上。兩手面對同一段推牌，只把底池賠率加上相同的風險溢價，找不到這個差別。',null,'%' ,2)},
    {title:'兩手各跟注一千次，少出局的那幾次去了哪裡？',paragraphs:[
      '把這次模擬換算成各跟注一千次。77 大約出局 387 次，A9o 約 356 次。少出局 31 次，就代表多贏了 31 次嗎？把單贏跟平手拆開來看，A9o 只多贏約 5 次，卻多了約 26 次平手。',
      '還記得剛才對手的 A5 嗎？公共牌一路發出 A♠️K🔷Q❤️J☘️3♠️，77 只能看著對手拿一對 A 贏走底池。換成 A9o，兩家都是一對 A，三張踢腳都用桌上的 K、Q、J。你的 9 跟他的 5 都用不到。這次幫你分回半池的是手上那張 A。',
      '大盲蓋牌剩 14bb。跟注了，獨贏拿到 31.5bb，輸了歸零，平手則分到 15.75bb。平手也比蓋牌多留了 1.75bb。算籌碼時平分就是拿一半，算獎金時卻要看分完這 15.75bb 還值多少，不能把贏和輸的獎金 EV 直接取平均。',
      '這兩手有個方便的地方。拿 A9o 單獨贏下底池的次數稍多，出局又比較少。只要知道獨贏比平手好、平手比出局好，就能判斷哪手跟注比較有利。至於有沒有比蓋牌好，仍要回到原解看各自的 EV。'
    ],chart:chart('大盲各跟注一千次，估計單贏、平手和出局的次數',()=>['單贏','平手','出局'].flatMap((label,i)=>
      sixFolds.map(([h,win,tie])=>[h+' '+label,Math.round(10*[win,tie,100-win-tie][i])])),
      '同一種結果上下兩列一起看。這是按六家棄牌加權的模擬，能解釋兩手的差別，沒有還原原解每種結果的獎金價值。',null,' 次')},
  ],
  transfer:'如果 BTN 推 15bb，小盲這次也跟注了 10bb，大盲還只要算 14 除以 31.5 嗎？',
  resolution:'大盲仍然補 14bb，但小盲多放了 9.5bb。三家各出 10bb 加前注，主池 31bb，BTN 跟 BB 另外各有 5bb，邊池 10bb。大盲可以只贏邊池，兩個底池的勝率要分開估，不能沿用剛才的單挑跟注全下表。',
  rule:'跟注全下前先扣掉沒有人能跟的那一段。價格相同，再比較對手推了哪些你能壓制的牌。兩手的攤牌權益和跟注全下 EV 排序相反時，別漏掉前面棄掉的牌，還有平手時能留下多少籌碼。'
};

export const bubbleBigBlind=[oneBlind,nine];
