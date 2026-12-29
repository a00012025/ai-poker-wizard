import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {dealLesson} from '../../lesson-study.js';
import {legalReplies} from '../../reply-weights.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {suitDecision} from '../../suit-decisions.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate,percent} from './board-measures.js';

const both=['lj','btn'].map(p=>'srp80-'+p+'-bb-Ah6d3c-X-vs-R2');
const [early,late]=both,hero='KsTd';
const bettor=id=>nodes[nodes[id].parent].actor;
const compare=measure=>both.map(id=>[bettor(id),measure(id)]);

// A63 rainbow has no made straight or flush. KTo beats every unpaired
// hand below K-high and only the K-high hands with a smaller kicker.
function behindKT(id){
  const opponent=jointDeal(id).find(row=>row.pos===bettor(id));
  let all=0,worse=0;
  for(const {key:[a,b],reach} of legalReplies(hero,opponent.rows)){
    all+=reach;
    if(a===b||/[A63]/.test(a+b))continue;
    if(a!=='K'||!'QJT'.includes(b))worse+=reach;
  }
  return percent(worse/all);
}

function callGain(id,hand){
  const n=nodes[id],h=suitDecision(id,hand);
  const value=code=>h.ev[n.actions.findIndex(a=>a.code===code)];
  return +(value('C')-value('F')).toFixed(5);
}

export const aceKicker=dealLesson(early,hero,[late,...both.map(k=>nodes[k].parent)],{
  id:'core-ace-kicker',topic:'blinds_ip',
  title:'同一張 A63，同樣下 33% 底池，為什麼 KTo 對 LJ 棄牌、對 BTN 跟注？',
  aim:'從對方下注的牌找出跟注下限，回頭檢查哪些 K high 願意下注',
  tags:['翻牌','Chip EV','SRP','BB','LJ','BTN','80bb','跟注','KTo','K7s','KQs'],
  focusByNode:Object.fromEntries(both.map(k=>[nodes[k].parent,'K7s'])),
  matchup:{depth:80,pot:'SRP',opener:'LJ',defender:'BB',role:'oop',family:'aceDry'},
  holding:'KsTd',
  intro:'80bb，你在大盲拿 K♠️T🔷，跟了 2.3bb 的開池。翻牌 A❤️6🔷3☘️，你過牌。對方在 6.1bb 的底池下 2bb。把開池的人從 LJ 換成 BTN，其他都一樣，你會從哪裡開始調整？',
  question:'如果對方拿 QJ，K high 還領先。那面對這次下注，我們實際上有多常領先？',
  feedback:'先把對方過牌和下大注的牌拿走，再扣掉你手上的黑桃 K 和方塊 T。留下來的牌裡，LJ 約有三成二目前輸給你，BTN 卻超過一半。',
  sections:[
    {
      title:'跟完底池 10.1bb，只要贏兩成就夠了嗎？',
      paragraphs:[
        '如果補完 2bb 就可以一路過到河牌，打平要 2 除以 10.1，約 19.80%。這次特別指定 K♠️T🔷，先讓兩家都不再下注，看看這手牌最後能分到多少。',
        '面對 LJ 下的 2bb，K♠️T🔷 有約 34% 權益。換成 BTN，約 45.5%。兩邊都高過剛才的 19.80%。如果今天是河牌，沒有後面兩張牌和兩輪下注，照這樣比就可以了。',
        '現在有個麻煩。轉牌來 8☘️，對方又下半池，你還願不願意拿 K high 跟第二次？假如那次棄牌，對手拿 QJ 也會把整池收走。K high 如果常在轉牌被打掉，翻牌看起來領先的那部分權益，就不一定能實現。'
      ],
      chart:chart('K♠️T🔷 對下注 2bb 這批牌的攤牌權益',()=>compare(id=>percent(suitDecision(id,hero).equity)),
        '這裡的分母只包含下 2bb 的牌。開池方過牌或下更大注的手牌都已經移除。')
    },
    {
      title:'先把跟了以後平均能拿到的錢算出來',
      paragraphs:[
        '面對 LJ，跟注比棄牌少約 0.027bb。也就是現在付 2bb，以後扣掉自己的額外下注，平均只拿回約 1.973bb。離打平只差一點，這組花色仍有 99.5% 蓋牌。',
        '對上 BTN 卻能拿回約 2.409bb，比補進去的錢多約 0.409bb。結果變成 99.9% 跟注。兩次都是花 2bb，拿回來的錢卻差了將近 0.44bb。',
        '下一步再問，這筆錢從哪裡來？先把轉牌蓋住，只看對方現在下注的牌，當中有多少是 K high 已經贏的。'
      ],
      chart:chart('大盲拿 K♠️T🔷，跟注相對於放棄的收益',()=>compare(id=>callGain(id,hero)),
        '翻前付出去的錢已經在底池裡。這裡從翻牌輪到大盲面對這一注開始算。',null,'bb')
    },
    {
      title:'先找現在就會輸給你的牌',
      paragraphs:[
        '這張翻牌還沒有成順或成花的可能。對方手上只要有 A、6、3，或是任何口袋對，你都落後。沒成對的牌，還要扣掉 KQ、KJ 和會平分的 KT。剩下的 K9、QJ、54 這些牌，你現在都領先。',
        '把和 K♠️T🔷 衝突的牌拿走，每一組再乘上翻前走到這裡和翻牌下 2bb 的比例。LJ 大約有 157 組，其中 51 組現在輸給你。BTN 約有 471 組，現在輸給你的就有 242 組。',
        '這是此刻誰領先，跟剛才發完兩張牌的權益不同。像 54 可以補 2 或 7 成順，來一張 4 或 5 也可能反超。即使現在有一半以上領先，真的到河牌未必分得到一半。'
      ],
      chart:chart('只比翻牌當下，下 2bb 的牌有多少輸給 K♠️T🔷？',()=>compare(behindKT),
        '每個位置用自己的下注組數當分母。這裡用到能逐手核對的花色資料，極低頻組合的省略和四捨五入會造成些微差距。')
    },
    {
      title:'跟注的邊界搬到哪一手？',
      paragraphs:[
        '暫時把花色平均掉。從 KJo 開始，面對 LJ，跟注比棄牌只多約 0.006bb。往下移一格到 KTo，跟就少了約 0.059bb。再到 K9o，少拿約 0.28bb。',
        '換成 BTN。KJo 跟注能多拿約 0.645bb，KTo 還有 0.414bb，K9o 也有 0.108bb。到 K8o 才剩 0.017bb，跟注和棄牌都有。',
        '為什麼踢腳有差？例如對手拿 K9，KJ 和 KT 都領先，K8 卻輸。即使下一張發 K，雙方同時中對，原來輸踢腳的一邊通常還是輸。對方拿來下注的弱 K 越多，留下能贏這批牌的 K high 就越有價值。'
      ],
      chart:chart('把所有花色合起來，跟注相對蓋牌多拿多少？',()=>both.flatMap(id=>['KJo','KTo','K9o'].map(h=>[
        bettor(id)+' · '+h,gap(id,h,'C','F')
      ])),'對 LJ 的 KJo 已經接近打平。對 BTN 就算踢腳降兩級，還有一段距離。',null,'bb')
    },
    {
      title:'有個例外，這張翻牌沒有黑桃',
      paragraphs:[
        '同樣面對 LJ，K❤️T❤️ 幾乎全部跟注不難理解。翻牌有一張紅心，後面再來兩張就能成花。那 K♠️T♠️ 呢？桌上連一張黑桃都沒有，最多只能湊到四張黑桃。',
        '結果 K♠️T♠️ 還是跟了 85.3%。把它跟剛才的 K♠️T🔷 並排，兩手攤牌權益顯示的都是 34.0%，對手目前落後的牌也都占三成二左右。真正的跟注收益卻從少 0.027bb 到多 0.021bb。',
        '這次變的是 T。手上拿 T🔷，對手就不可能有 Q🔷T🔷 這一組帶後門花的牌，拿 T♠️ 則會擋到 Q♠️T♠️。後面來方塊時，對方能帶哪些牌繼續下注會跟著變。這些差異同時存在，光靠翻牌的資料，還不能把 0.048bb 全都算在某一組阻擋上。'
      ],
      chart:chart('面對 LJ 下 2bb，同樣 KT 的跟注率',()=>[['K♠️T🔷','KsTd'],['K♠️T♠️','KsTs'],['K❤️T❤️','KhTh']].map(([name,c])=>[
        name,rate(early,'C',c)
      ]),'K♠️T♠️ 的跟注率很高，收益仍靠近零。實戰先抓對不同位置的整體邊界，才有必要修到這一格。','call')
    },
    {
      title:'換拿 K♠️7♠️，這一注想打掉哪些牌？',
      paragraphs:[
        '從開池方再看同一件事。拿 K♠️7♠️ 下 2bb，先排除大盲拿到這兩張牌的可能。你在 LJ 時，大盲棄牌率約 43%。換成 BTN，大盲只棄約 36%。',
        '大盲兩次棄牌的範圍也不同。假設這批牌都能看到河牌，LJ 的 K♠️7♠️ 對上大盲的棄牌範圍有 67.67% 權益。換到 BTN，反而有 75.98%。',
        '為什麼這次權益高，讓對手棄牌的好處反而小？在 LJ 下注，連 KT 都可能直接放棄。你在 BTN，KT 幾乎一定跟。留下來領先你的手牌變多，棄牌的牌又有更多原本就打不過你。'
      ],
      chart:chart('大盲多常棄牌？K♠️7♠️ 對棄牌範圍有多少權益？',()=>[
        ...compare(id=>replyPercent(replyEquity(id,'Ks7s').fold.share)).map(([p,x])=>[p+' 遇棄牌',x]),
        ...compare(id=>replyPercent(replyEquity(id,'Ks7s').fold.equity)).map(([p,x])=>[p+' 對棄牌',x])
      ],'前兩列是 BB 棄牌率，後兩列是 K♠️7♠️ 對這批牌的攤牌權益。兩者的分母不同。',['fold','fold',null,null])
    },
    {
      title:'換成 K🔷Q🔷，對方拿 KT 跟進來是好消息',
      paragraphs:[
        '坐 BTN 拿 K🔷Q🔷，下 2bb 被跟注時，攤牌權益還有約四成。坐 LJ 同樣下 2bb，被跟以後只有不到三成。大盲拿 KT 跟進來、轉牌又來一張 K 的時候，連後面能不能再下一街價值注都不一樣。',
        '把 K♠️7♠️ 也補回圖上。對方願意多跟，本來就會讓很多手牌被跟後的權益上升。可是面對同一手 KT，KQ 能讓踢腳更差的牌跟注。K7 則少了一次讓更好的牌棄牌的機會。',
        '這兩手都還要考慮加注、過牌能看到哪些轉牌，以及後面再下注會發生什麼。單看被跟後的權益，會漏掉 K7 這一邊最重要的差別。'
      ],
      chart:chart('下 2bb 被跟，對留下來這批牌還有多少權益？',()=>[['K🔷Q🔷','KdQd'],['K♠️7♠️','Ks7s']].flatMap(([name,h])=>both.map(id=>[
        bettor(id)+' '+name,replyPercent(replyEquity(id,h).call.equity)
      ])),'這是被跟以後直接攤牌的比較。對方加注和翻到下一張牌後的打法都還沒算進去。')
    }
  ],
  transfer:'大盲對這兩個位置都用 KTo 跟注，開池方拿 K7 當詐唬的理由會怎麼變？',
  resolution:'原來在 LJ 能直接打掉的 KTo 也留下來，這個理由就弱了。接著看他多跟了哪些輸給 K7 的牌、加注有沒有跟著減少，才好估計總效果。',
  rule:'從大盲找出剛好跟得住的 K high，再換到開池方，分辨自己的踢腳能贏這批跟注，還是要靠它們棄牌才有好處。'
});
