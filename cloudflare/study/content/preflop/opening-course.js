import {
  changedHands,dominatedAces,facingDeuces,facingIsolation,findingAces,
  kingKicker,newCallers,nineSix,secondStraight,
} from './opening-comparisons.js';
import nodes from '../../data.js';
import {gap,pct} from '../../frequency.js';

const seat=(depth,position)=>'c'+depth+'-'+position;
const spots=(position,depths)=>depths.map(depth=>seat(depth,position));
const byDepth=(depths,value)=>depths.map(d=>[d+'bb',value(d)]);
const bySeat=(positions,value)=>positions.map(p=>[p,value(p)]);
const byHand=(hands,value)=>hands.map(h=>[h,value(h)]);
const raise=a=>a.code.startsWith('R')&&!a.jam;
const jam=a=>a.jam;
const call=a=>a.code==='C';
const openingSize=id=>nodes[id].actions.find(raise).code;
const openingGain=(id,hand)=>gap(id,hand,openingSize(id),'F');
const shoveOverRaise=(id,hand)=>gap(id,hand,'RAI',openingSize(id));

function example(position,depth,hand,comparisons){
  return {
    openingStudy:{seat:position,depth,hand},focus:hand,
    nodeIds:[...new Set([seat(depth,position),...comparisons])]
  };
}

const micro=[2,3,4,5];
const rare=[6,7,8,9,10];
const early=[12,14,17];
const later=['UTG+1','LJ','HJ','CO','BTN'];
const sizes=[25,30,35,40];
const deep=[50,60,80,100];
const blindShort=[17,20,25,30,35];
const blindDeep=[40,...deep];

const firstShove={
  id:'open-micro',title:'UTG 剩 2 到 5bb，98s 還能推嗎？',
  tags:['開池','Chip EV','UTG','BB','全下','同花連張'],
  ...example('UTG',4,'98s',[...spots('UTG',micro),...spots('BB-UTG',micro)]),
  intro:'8 人桌，大家一樣深。小盲、大盲和前注合起來有 2.5bb。你在 UTG 第一個行動，拿到 98s，後面還有七家。這幾個深度，解只給全下和棄牌兩個選擇。',
  question:'多了 1bb，大盲更常棄牌，為什麼 UTG 拿 98s 反而不推了？',
  feedback:'剩 3bb 還可以推，剩 4bb 已經接近打平，解選擇棄牌。要看懂這個變化，先算其他人都棄牌時，大盲要跟多少。',
  sections:[
    {
      title:'只剩大盲，他要再跟多少才能攤牌？',
      paragraphs:[
        '假設你推 2bb，其他六家都棄牌。大盲已經放了 1bb，只要再補 1bb，最後底池有 5.5bb。連平分底池的機會一起算，只要能分到約 18%，跟注全下就打平了。',
        '改推 4bb，大盲要補 3bb 去爭 9.5bb，門檻升到約 32%。拿 96o 當例子，面對 3bb 全下時跟注還能多賺 0.31bb。面對 4bb 全下時跟注，已經比棄牌少賺 0.05bb。這就是多推一個大盲，實際能讓對手放棄的一手牌。'
      ],
      chart:{
        label:'UTG 全下，其他人都棄牌，大盲跟注全下的比例',unit:'%',colors:'call',
        rows:byDepth(micro,d=>pct(seat(d,'BB-UTG'),call)),
        insight:'2bb 和 3bb 幾乎都要攤牌。到 4bb，大盲開始棄牌三分之一。這只算輪到大盲單獨決定的情況，前面六家有人跟，底池和價格都會變。'
      }
    },
    {
      title:'大盲願意放棄的牌，原本對 98s 有多大威脅？',
      paragraphs:[
        '想像你拿 9♠️8♠️，大盲拿 9🔷6❤️。翻牌來 9☘️4❤️2🔷，兩家都中頂對，你的 8 踢腳還贏他的 6。如果他翻前就棄牌，你能直接拿下底池，也少了一次讓踢腳較差的牌跟注攤牌的機會。',
        '再找出沒有被多那一盲趕走的牌。BB 的 Q9o、K8o 面對 4bb 全下時跟注，仍能多賺約半個大盲。你推到 5bb，這兩手也都會跟注。Q9o 跟 96o 同樣有一張 9，對你的 98s 卻剛好分居兩邊。當兩人都中一對 9，前者贏你，後者輸你。',
        '假設你在 UTG 推 4bb，後面六家都棄牌，只有 BB 跟注。這時底池 9.5bb。若對上他那手牌只分得到四成，拿回 3.8bb，扣掉自己推的 4bb，這條路平均少 0.2bb。若 BB 直接棄牌，你卻能拿走 2.5bb。',
        '所以就算 96o 被你壓住，也不能說讓它棄牌一定吃虧。要比的是被它跟注時平均能賺多少，和直接拿 2.5bb 哪個好。最後再把其他六家先跟、甚至多人攤牌的情況算回去。上面的四成只用來試算。'
      ],
      chart:{
        label:'UTG 拿 98s，全下比棄牌多賺多少',unit:'bb',
        rows:byDepth(micro,d=>gap(seat(d,'UTG'),'98s','RAI','F')),
        insight:'從 3bb 到 4bb，BB 棄牌增加，98s 的全下收益卻少約 0.11bb。多拿到的棄牌，還得補得回被跟注時多投入的錢。'
      }
    },
    {
      title:'固定 4bb，換一手同花連張，界線在哪裡？',
      paragraphs:[
        '拿 98s 和 T9s，碰到 AK 都有兩張活牌。把對手換成 99，差別就出來了。T9s 還能靠一張 T 反超，98s 只中一對 8 仍然落後。再把 98s 換成 98o，連用兩張手牌一起成花的機會都沒了。',
        '要是只用兩手牌對 AK 的勝率決定推不推，99 這類差別就看不到。另一個值得試的對手是 Q9o。它確實會跟 4bb，98s 和 T9s 都可能被它壓住 9，卻有不同機會靠另一張底牌配對打贏。',
        '實戰如果在 4bb 把 98s 推出去，這份解估計只差 0.009bb。若連 98o 也一起推，每次就少了約 0.45bb。複習這一段先分清楚同花與不同花，再去細記同花連張的最後一格。',
        '再回到 UTG 的 2bb 和 3bb。76s 從推賺 0.059bb 變成虧 0.080bb。此時 87s 推只賺 0.004bb，98s 還能賺 0.100bb。多出 1bb，先離開全下範圍的是 76s，接近打平的換成 87s。'
      ],
      chart:{
        label:'4bb UTG，各手牌全下相對棄牌的 EV',unit:'bb',
        rows:byHand(['87s','98s','T9s','JTs','98o'],h=>gap('c4-UTG',h,'RAI','F')),
        insight:'98s 剛好在零附近，往上一格的 T9s 已有 0.15bb。兩手都有成順、成花的機會，差別還包括中一對時能贏過哪些口袋對。'
      }
    },
    {
      title:'只剩 2bb，拿到一張 A 總能推了吧？',
      paragraphs:[
        '先固定 UTG。把 98s 換成 A2o，一張 A 能把後面每一家的 AA 從六組擋到三組。可是回去看前面的大盲，他幾乎什麼牌都會跟注全下。光靠讓他少拿三組 AA，沒辦法讓你常常直接收下底池。',
        '再想像後面已經有人拿 AJ 跟注，大盲也跟。A2o 就算中了一張 A，很多時候還是要靠那張 2。拿 98s 至少中 9、中 8 都有機會超過 AJ，另外還能靠順子和同花一起贏過兩家。這也解釋了為什麼短碼有 A 就推的口訣，套在前位會出問題。'
      ],
      chart:{
        label:'2bb UTG，全下相對棄牌的 EV',unit:'bb',
        rows:byHand(['A2o','A2s','98s','T9s'],h=>gap('c2-UTG',h,'RAI','F')),
        insight:'有 A 卻不同花的 A2o 是這幾手裡唯一推了會虧損的牌。把它換成 A2s，阻擋 AA 的效果完全沒變，推的收益卻多了 0.393bb。'
      }
    },
    nineSix,
  ],
  transfer:'把籌碼縮回 2bb，拿 76s 也可以推嗎？多一個大盲又如何？',
  resolution:'2bb 推 76s 約賺 0.059bb，3bb 就虧 0.08bb。同樣只多一個大盲，76s 比 98s 早一步退出。回到範圍圖，把 87s 放在兩手中間看，3bb 時只剩約 0.004bb 的空間。',
  rule:'極短碼想全下，先算大盲的價格。再看多推的籌碼打掉哪些牌、留下哪些牌，最後回到自己在原位置推和棄牌的收益差。'
};

const rareRaise={
  id:'open-rare',title:'6 到 10bb，CO 需要另外練開到 2bb 的範圍嗎？',
  tags:['開池','Chip EV','CO','UTG','最小加注','全下'],
  ...example('CO',10,'KJo',[...spots('CO',[5,...rare]),...['UTG','UTG+1','LJ','HJ'].map(p=>seat(10,p)),'c6-BB-CO','c10-BB-CO','c10-BB-UTG','d10-UTG-BB-2']),
  intro:'8 人桌對稱碼量，前面四家都棄牌，你在 CO，後面還有 BTN 和兩盲。剩 5bb 時只有推和棄牌。到了 6bb，多了一個開到 2bb 的選項。要從這裡開始練兩套開池範圍嗎？',
  question:'棄牌到 CO 一萬次，有幾次只開到 2bb？',
  feedback:'把你拿到的所有手牌都算進去，包括最後決定棄牌的那些。就算在最常開到 2bb 的 7bb，一萬次裡平均也只有兩次左右。',
  sections:[
    {
      title:'策略表上有這個尺寸，真的用得上嗎？',
      paragraphs:[
        '把每手牌的組數乘上 CO 拿它開到 2bb 的頻率，再加總所有手牌。這些數字太小，若只顯示到百分比小數第一位，整排會一起變成零。換成一萬次機會，就能看出哪些深度偶爾會開到 2bb。',
        '7bb 拿 J9s，有 7% 會開到 2bb。不過 1,326 組手牌裡，J9s 只有四組。用 4 ÷ 1,326 × 7% 試算，光這一格就解釋了每一萬次裡約 2.1 次開到 2bb 的決定。'
      ],
      chart:{
        label:'每一萬次輪到 CO 開池，平均有幾次開到 2bb',unit:' 次',colors:'raise',
        rows:byDepth(rare,d=>+(nodes[seat(d,'CO')].actions.find(raise).freq*10000).toFixed(2)),
        insight:'6bb 和 10bb 可以開到 2bb，這份解的使用率是零。7 到 9bb 雖然有用，次數也很少。第一輪練習可以把注意力留給推和棄牌的邊界。'
      }
    },
    {
      title:'都練推和棄牌，能共用同一張表嗎？',
      paragraphs:[
        '你直接推，三家都棄牌就拿到 2.5bb。從 6bb 加深到 10bb，多冒了 4bb 的風險，成功偷盲時拿到的錢卻一樣。先看看哪一段碼量把最多手牌移出了全下範圍。',
        '把 K9o 和 KJo 放在一起看。6bb 拿 K9o 推有 0.28bb，10bb 卻虧了約 0.09bb，改成棄牌。KJo 的收益也從約 0.91bb 降到 0.61bb，仍然值得推。',
        '只看 BTN 和 SB 都棄牌的那條路。BB 拿 K8o、Q9o 面對 6bb 全下會跟注，面對 10bb 全下卻全部棄牌。拿 KJo 和 KQo 則連 10bb 全下都會跟注。CO 的 K9o 少了讓更差的 K 跟注的機會，留下來的 KJo、KQo 反而都能壓住它。換自己拿 KJo，至少已經不怕跟另一手 KJo 比踢腳。'
      ],
      chart:{
        label:'棄牌到 CO，直接推的比例',unit:'%',colors:'jam',
        rows:byDepth(rare,d=>pct(seat(d,'CO'),jam)),
        insight:'6bb 到 10bb，全下從 35.6% 降到 31.5%，相差 4.1%。開到 2bb 的比例幾乎沒變，原本會推的牌有些就改成棄牌。用同一種打法練習，仍得按碼量調整手牌。'
      }
    },
    {
      title:'10bb 想留後手，哪些牌最吃虧？',
      paragraphs:[
        '10bb 的 CO 只選擇直接推或棄牌。想知道改成開到 2bb 會少賺多少，可以比較同一手牌兩種行動的 EV。假設 CO 開到 2bb、BTN 和 SB 棄牌，大盲再補 1bb 就能看翻牌。大盲若拿 A 高跟進來，你的 KJo 沒中對時還得想辦法讓他棄牌。大盲若拿兩張比 8 大的牌跟進來，你拿 88 遇到 Q 高或 K 高的翻牌，也不容易一路拿價值。',
        'AA 不同。假設對方拿 KQ，翻牌中一對 K，AA 還是領先。讓 KQ 留到翻後，AA 反而有機會向這手頂對拿更多價值。所以原解這四手牌都選擇全下，但改開到 2bb，KJo 的損失就比 AA 大得多。'
      ],
      chart:{
        label:'10bb CO，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:byHand(['AA','A9o','88','KJo'],h=>shoveOverRaise('c10-CO',h)),
        insight:'AA 和 A9o 的差距都不到 0.01bb，KJo 卻超過 0.12bb。看到整格都選全下，還要比較另一個尺寸的收益，才能排出複習順序。'
      }
    },
    {
      title:'換到前位，AA 還能跟著整套範圍推嗎？',
      paragraphs:[
        '固定 10bb 拿 AA，從 UTG 一路坐到 CO。這次以 open jam 為基準，正值表示開到 2bb 更賺。',
        '改看真的有開池的 UTG，假設中間五家和小盲都棄牌。BB 拿 JTs，面對 UTG 直接推會棄牌，面對 2bb 卻每次都跟注。拿 ATo 對 2bb 更會有將近九成直接推回來。UTG 若有 AA，前一手多補 1bb 看翻牌，後一手甚至願意主動打光。',
        '同樣的 JTs 面對 CO 直接推，BB 現在就願意跟注。CO 拿 AA 根本不用縮小尺寸，也能留下這手牌。這說明兩個位置開池的好處可能差在哪裡。要算完整差額，還得包括大盲以外所有人的反應。'
      ],
      chart:{
        label:'10bb 拿 AA，開到 2bb 比直接推多賺多少',unit:'bb',
        rows:bySeat(['UTG','UTG+1','LJ','HJ','CO'],p=>gap(seat(10,p),'AA','R2','RAI')),
        insight:'先看一個尺寸能不能多留下原本會棄牌的牌。UTG 的 AA 開池多賺約 0.29bb，CO 的 AA 兩個尺寸只差 0.004bb，簡化不能一路從 CO 套到前位。'
      }
    },
    kingKicker,
  ],
  transfer:'10bb 在 HJ 拿 AA，原解有 52.5% 開到 2bb，其餘直接推。只用其中一個打法會少賺多少？',
  resolution:'兩個動作的 EV 都是 5.599bb。依這份解的精度，看不出哪邊會少賺。往前一格到 LJ，開池多賺約 0.13bb，這個差距更值得記。',
  rule:'新尺寸出現時，先看整體使用量，再挑實際會拿來打的牌比較收益。CO 的 6 到 10bb 可以先練推或棄牌，換到前位要重新查。'
};

const earlyShift={
  id:'open-early',title:'UTG+1 從 12 到 17bb，原本全下的牌去哪了？',
  tags:['開池','Chip EV','UTG+1','全下','口袋對'],
  ...example('UTG+1',17,'AQo',[...spots('UTG+1',early),'c14-BB-UTG+1','d14-UTG+1-BB-2jam','c17-BB-UTG+1']),
  intro:'UTG 棄牌，輪到你在 UTG+1 開池，後面還有六家。8 人桌對稱碼量，12、14、17bb 都可以開到 2bb 或直接推。先把 12bb 會推的 AQo 和 55 圈起來。',
  question:'少推了約 10%，為什麼入池的牌還是一樣多？',
  feedback:'12bb 願意玩的牌占 17.6%，17bb 約 17.7%。如果只看這兩個數字，很容易以為把原本全下的牌都改成開到 2bb 就好。拿 55 試一次，會發現有些牌連 2bb 都不太想放。',
  sections:[
    {
      title:'從哪一步開始，把全下改成開池？',
      paragraphs:[
        '把手牌先分兩堆，一堆推，一堆只開 2bb。12bb 時直接推的還比開池的多。到了 14bb，開到 2bb 已經占所有手牌的約 12%，再看這時還剩幾手會推。',
        '為什麼加深後，開池開始有吸引力？開到 2bb 遇到再加注，你還能依對手的位置和尺寸決定要不要繼續。直接推則連最後那幾個大盲都要先放進去。保留選擇值多少，可以從同一手牌的兩個 EV 算出來。'
      ],
      chart:{
        label:'前面只有 UTG 棄牌，UTG+1 直接推的比例',unit:'%',colors:'jam',
        rows:byDepth(early,d=>pct(seat(d,'UTG+1'),jam)),
        insight:'12bb 到 14bb，全下先少了一半左右，到了 17bb 幾乎完全消失。要知道該把哪些牌改成開池，還得先確認它們入池有沒有賺。'
      }
    },
    {
      title:'AQo 到了 17bb，直接推已經會虧損嗎？',
      paragraphs:[
        '先停在 14bb，這裡兩種開池都看得到。其餘人棄牌後，BB 拿 QJo 會跟注 2bb，遇到全下卻直接棄牌。拿 AQo 若讓 QJo 跟進來，一起中一對 Q，就很有機會靠 A 踢腳再下一街價值注。',
        '換成 BB 的 66 就不一樣。他面對開池會把 14bb 推回來，面對直接推也會跟注。這種牌無論如何都願意碰你，縮小尺寸的好處就得從別的對手身上找。',
        '到了 17bb，這套 UTG+1 解的全下頻率顯示為零。開 2bb，BB 的 QJo 照樣每次都跟注。AQo 如果改推，對棄牌還多賺 1.091bb，開池卻有 1.129bb。這裡能比較兩個動作的 EV，不能把 14bb 面對全下時的跟注範圍直接套用到 17bb。'
      ],
      chart:{
        label:'UTG+1 拿 AQo，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:byDepth(early,d=>shoveOverRaise(seat(d,'UTG+1'),'AQo')),
        insight:'14bb 的 AQo 還是全部直接推，卻只比開池多 0.007bb。到 17bb 正負號翻過來了。頻率從全推到全開，看起來比實際的收益變化劇烈得多。'
      }
    },
    {
      title:'55 不推之後，還值得開到 2bb 嗎？',
      paragraphs:[
        '12bb 拿 55，推和開池都比棄牌多賺 0.167bb。14bb 再查一次，推、開池、棄牌的 EV 都顯示零。來到 17bb，推已經比棄牌少賺 0.178bb。這次把對照改成棄牌，順便把左右兩個對子也列進來。',
        '這次跟著 BB 的 76s 看。對 UTG+1 開到 2bb，17bb 的大盲拿它全部跟注。翻牌 6、4、2，55 已經被一對 6 超過，66 卻中了暗三條。拿 55 便宜開池，確實也讓別人用一盲買到反超的機會。',
        '翻牌沒中時，55 的價值又常常只剩攤牌。98s 雖然起手連一對都沒有，遇到 7、6、2 卻有雙頭順子聽牌，能用下注製造棄牌，也能靠後兩張公共牌追上。兩手都能開到 2bb，不代表它們需要同樣的牌面。',
        '換成 A5s，12bb 都推，14bb 已經每次開到 2bb。到 17bb，直接推虧 0.125bb，開到 2bb 還能賺 0.058bb。這手牌仍然能阻擋部分強 A，也能在翻後做出最大的同花。看到全下開始虧，先查開池的收益，再決定要不要棄牌。'
      ],
      chart:{
        label:'17bb UTG+1，開到 2bb 相對棄牌的 EV',unit:'bb',
        rows:byHand(['44','55','66'],h=>openingGain('c17-UTG+1',h)),
        insight:'同樣都離開了全下範圍，44 直接棄牌，55 在打平附近只偶爾開，66 則每次都開。三手牌的分界，要靠開池和棄牌的比較才看得出來。'
      }
    },
    {
      title:'55 少玩了，哪些牌剛好開始進來？',
      paragraphs:[
        '回到一開始的 17.6% 跟 17.7%。55 有六組。12bb 拿到 55 每次都入池，17bb 只剩 13.5% 開到 2bb，其餘棄牌，相當於少了約 5.2 組。如果整體入池率沒下降，就得往原本不玩的牌裡面找。',
        '例如 98s，12bb 時怎麼開都虧損。17bb 直接推還更虧，卻有 58.5% 會開到 2bb。四組乘回去，約有 2.34 組重新進來。這一手還補不滿 55 的缺口，卻已經能說明為什麼差不多寬的兩組範圍，到了 9 高連張的翻牌，能拿出的牌會不太一樣。'
      ],
      chart:{
        label:'UTG+1 拿 98s，開到 2bb 相對棄牌的 EV',unit:'bb',
        rows:byDepth(early,d=>openingGain(seat(d,'UTG+1'),'98s')),
        insight:'從 12bb 的負值走到 17bb 的打平線。原本不夠好的開池，現在可以和棄牌混著用。若只拿 12bb 的全下範圍來改，這手很容易被漏掉。'
      }
    },
    changedHands,
  ],
  transfer:'17bb 拿 A5s，直接推比棄牌少賺 0.125bb。它跟 44 一樣可以放掉了嗎？',
  resolution:'開到 2bb 還能比棄牌多賺 0.058bb。A5s 有 A 能擋掉一部分強 Ax，開池被跟後也有機會做出最大同花。這手在 12bb 還全部直接推，到了 14bb 已經全改成開池。',
  rule:'深一點不再直接推，先比推和開池，再把較好的動作跟棄牌比。前一個比較決定怎麼玩，後一個才決定值不值得玩。'
};

const jackTen={
  id:'open-jack-ten',title:'17bb 拿 JTs，為什麼從 HJ 開始全下？',
  tags:['開池','Chip EV','LJ','HJ','CO','BTN','同花連張'],
  ...example('HJ',17,'JTs',[...later.map(p=>seat(17,p)),...spots('BTN',[14,20,25]),'c17-BB-HJ','d17-HJ-BB-2jam','d17-CO-BB-2jam','d17-BTN-BB-2jam']),
  intro:'8 人桌對稱碼量，棄牌到 LJ，你拿到 JTs，17bb 開到 2bb。現在往後移一個位置，同樣的 JTs 到了 HJ，這份解卻變成直接推。',
  question:'身後少了一家，JTs 多了什麼選擇？',
  feedback:'在 LJ 和 HJ，JTs 要玩都沒有問題。差別在於要不要一次把 17bb 放進去。先看哪些位置還在用全下，再把 JTs 單獨抽出來比較。',
  sections:[
    {
      title:'17bb 的全下範圍從哪裡開始變大？',
      paragraphs:[
        '在 LJ，後面是 HJ、CO、BTN 和兩盲。換成 HJ，翻前少一個人可能跟注全下。就算只開到 2bb，翻後可能對你有位置的對手也從三家減到兩家。',
        '以 HJ 來說，全部手牌裡只有約 2.5% 會推。JTs 的四種花色卻全部在裡面。要找出這一小撮牌，光把最強的牌從上面往下圈，會圈錯方向。',
        '假設其他人都棄牌。HJ 開到 2bb，大盲拿 A9o 和 KJo 都會跟。你改推 17bb，這兩手卻都棄牌。A9o 現在靠 A high 領先你，KJo 則在雙方一起中 J 時有更好的踢腳。把這些牌打掉，對 JTs 特別有幫助。'
      ],
      chart:{
        label:'同樣 17bb，輪到各位置率先入池時直接推的比例',unit:'%',colors:'jam',
        rows:bySeat(later,p=>pct(seat(17,p),jam)),
        insight:'LJ 還有一點全下，到了 HJ 才明顯增加。越靠近 BTN，推的牌整體越多，但這還不能告訴你哪個位置拿 JTs 最值得推。'
      }
    },
    {
      title:'坐到 BTN，直接推的好處也最大嗎？',
      paragraphs:[
        'HJ 拿 JTs 直接推賺 0.208bb，開到 2bb 賺 0.169bb。兩種打法都能賺，改成推還可以多賺 0.039bb。',
        '從 CO 到 BTN，JTs 推的收益從 0.454bb 升到 0.625bb，開池卻從 0.324bb 升到 0.576bb，追得更快。坐在 BTN，就算被兩盲跟注，翻後也一定最後行動。拿到聽牌時有機會 check back，免費看下一張。',
        '回到大盲的 KJo。面對 CO 推 17bb，它只有 2% 跟注全下的頻率。換成 BTN 推，則每次都跟注。KJo 對 CO 全下的跟注 EV 還微低 0.012bb，少量混合可能受收斂誤差影響。兩次打平都需要約 45.1% 權益，但大盲評估的是對方整批推牌。你拿 JTs 坐到 BTN，身後少了一家，原本有機會被你打掉的 KJo 卻留了下來。'
      ],
      chart:{
        label:'17bb 的 JTs，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:bySeat(later,p=>shoveOverRaise(seat(17,p),'JTs')),
        insight:'少一個對手有利於全下，開到 2bb 後也更常有位置。再看大盲的 KJo，移到 BTN 後連壓制你的牌都可能願意跟注全下，不能只算身後少了幾個人。'
      }
    },
    {
      title:'同樣是連張，JTo 和 98s 也能跟著推嗎？',
      paragraphs:[
        'JTs 和 JTo 都拿走一張 J、一張 T，可以擋到的 JJ 和 TT 組合數一樣。換成 J♠️T♠️，五張公共牌只要出現三張黑桃，你就有同花。J♠️T🔷 得等四張同花色的公共牌，才能用一張手牌補成花。',
        '再把 JTs 換成 98s。對上 TT，前者有一張高過對方口袋對的 J，後者兩張都比 T 小。兩手雖然同樣有順子和同花的機會，攤牌時只中一對的價值也要算。',
        '大盲拿 KQo 和 44 都會跟注 HJ 的全下。對 KQo，JTs 可以靠任何一張底牌中對反超。對 44，兩張高牌還在，做成同花或順子也能贏。這才是推牌另一半的要求。想讓 KJo 棄牌，也得能接受 KQo 會跟注。'
      ],
      chart:{
        label:'17bb HJ，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:byHand(['JTs','JTo','98s','AQo'],h=>shoveOverRaise('c17-HJ',h)),
        insight:'少了同花或把兩張牌都換小，直接推都比開池少賺超過四分之一個大盲。更強的 AQo 反倒兩個動作打平，不能照牌力高低一路往上推。'
      }
    },
    {
      title:'留在 BTN，多幾個大盲才需要改？',
      paragraphs:[
        '固定 BTN 拿 JTs，14、17、20bb 的開池都是 2bb，到了 25bb 換成 2.1bb。把每個深度的全下都和當下能用的開池比較。',
        '20bb 的 JTs 約有三分之二直接推，但兩個動作都賺 0.501bb。到 25bb，推雖然還能賺 0.17bb，開池卻能賺 0.531bb。把 20bb 的推牌習慣帶過來，這次就有明顯代價了。',
        '固定在 20bb，沿著同花連張往下找。T9s 推賺 0.170bb，開到 2bb 賺 0.237bb。換成 98s，推已經虧 0.115bb，開到 2bb 仍然賺 0.154bb。從 JTs 到 98s，三手都值得開池，選錯尺寸的代價卻從接近零增加到 0.269bb。'
      ],
      chart:{
        label:'BTN 拿 JTs，直接推比開到 2bb 或 2.1bb 多賺多少？',unit:'bb',
        rows:byDepth([14,17,20,25],d=>shoveOverRaise(seat(d,'BTN'),'JTs')),
        insight:'14bb 到 17bb，推的優勢反而先增加。20bb 才打平，25bb 開池明顯領先。這幾個點能分出練習時的優先順序，無法指定中間每個深度的切換點。'
      }
    },
    newCallers,
  ],
  transfer:'20bb 的 BTN 把 JTs 往下挪一格，拿 T9s 直接推還能獲利。那也能隨意在推和開池之間選嗎？',
  resolution:'T9s 推賺 0.17bb，開池賺 0.237bb，解選擇開池。再往下到 98s，直接推已經虧 0.115bb，開池仍賺 0.154bb。三手相鄰的牌，各有不同的全下代價。',
  rule:'位置往後移，直接推和開池可能一起變好。先在同一個位置比較兩個動作的 EV，再決定要不要把這手牌放進全下範圍。'
};

function bigBlindPrice(depth){
  const id=seat(depth,'CO');
  const callAmount=Number(openingSize(id).slice(1))-1;
  return +(100*callAmount/(nodes[seat(depth,'BB-CO')].pot+callAmount)).toFixed(1);
}

const cutoffSize={
  id:'open-price',title:'25 到 40bb，CO 多開 0.2bb 改變了什麼？',
  tags:['開池','Chip EV','CO','BB','尺寸','跟注成本'],
  ...example('CO',30,'33',[...spots('CO',sizes),...spots('BB-CO',sizes)]),
  intro:'8 人桌對稱碼量，棄牌到 CO。25 和 30bb 開到 2.1bb，35bb 開到 2.2bb，40bb 開到 2.3bb。每個深度只提供一個非全下尺寸，先看大盲跟注還要補多少。',
  question:'底池裡多了 0.2bb，大盲跟注也多花 0.2bb，價格一樣嗎？',
  feedback:'小盲和前注沒有跟著變大。從 2.1bb 換成 2.3bb，大盲補進去的錢占最後底池的比例提高了。對原本就只賺一點點的牌，多補這 0.2bb 就可能改變決定。',
  sections:[
    {
      title:'大盲補進去的錢，占跟完底池的多少？',
      paragraphs:[
        '假設 BTN 和小盲都棄牌。CO 開到 2.1bb，大盲補 1.1bb，最後底池有兩份 2.1bb、小盲 0.5bb 和前注 1bb，共 5.7bb。把 1.1 除以 5.7，就知道大盲至少得拿回幾成。',
        '跟完還要打翻牌。拿到一手目前分得到兩成底池的牌，若之後常被迫棄牌，就未必拿得回這兩成。接著要用實際跟注的 EV 來檢查。'
      ],
      chart:{
        label:'大盲跟注的成本，占跟完底池的比例',unit:'%',
        rows:byDepth(sizes,bigBlindPrice),
        insight:'25 和 30bb 的價格完全一樣，因為都開到 2.1bb。到了 40bb，大盲補 1.3bb 去爭 6.1bb，跟注成本占底池的比例從 19.3% 升到 21.3%，提高約 2%。'
      }
    },
    {
      title:'哪一手牌在 2.1bb 跟得動，2.2bb 就放棄了？',
      paragraphs:[
        '試著替大盲拿一手 96o。它有機會靠一對 9 贏過兩張高牌，可是碰上 T9 或 A9，即使兩家都中 9，也很難靠踢腳拿到價值。又沒位置，便宜看翻牌格外重要。',
        'CO 拿 33 本來領先 96o，為什麼還想讓它棄牌？假設翻牌是 9、7、2，96o 已經反超。換成 8、7、2，它有一張 5 或 T 就能成順。讓它只補 1.1bb 就看到翻牌，對 33 有實際代價。',
        '不過 96o 面對兩次 2.1bb 開池，跟注比棄牌多的錢從 0.011bb 變成 0.005bb。開池尺寸沒變，跟注的 EV 也可能改變。真想估計多開 0.2bb 的作用，還要把後手、開池範圍和翻後打法一起控制住。'
      ],
      chart:{
        label:'大盲拿 96o 面對 CO 開池，跟注相對棄牌的 EV',unit:'bb',
        rows:byDepth(sizes,d=>gap(seat(d,'BB-CO'),'96o','C','F')),
        insight:'前兩個深度 96o 都跟，後兩個都棄牌。最靠近分界的 30 和 35bb，兩個收益只差 0.015bb。兩桌跟注頻率相差很大，選錯一次卻不一定損失很多。'
      }
    },
    {
      title:'大盲直接推得少，CO 就比較不怕再加注嗎？',
      paragraphs:[
        'CO 如果拿 33，一開池就碰到大盲全下，只剩跟注或棄牌。再加注到 7.1bb 或 9.2bb 則不同，有機會選擇跟進去看翻牌，也要準備面對下一街的下注。',
        '以大盲的 AKo 為例，25bb 面對 CO 幾乎都推，40bb 幾乎都加到 9.2bb。假如只準備一張面對全下的跟注表，這批強牌就會從你的視線裡消失。',
        '再看 55。25bb 大盲幾乎都再加注，其中 88% 直接推。30bb 換成約四分之三加到 8.2bb，推剩約四分之一。到了 40bb，55 反而全部跟。大盲少推的牌分成兩類。AKo 仍會 3bet，55 到了 40bb 卻讓 CO 用 2.3bb 看翻牌。'
      ],
      chart:{
        label:'輪到大盲抵抗 CO，兩種再加注各占多少',unit:'%',colors:['jam','raise','jam','raise'],
        rows:[25,40].flatMap(d=>[
          [d+'bb 全下',pct(seat(d,'BB-CO'),jam)],
          [d+'bb 非全下 3bet',pct(seat(d,'BB-CO'),raise)]
        ]),
        insight:'大盲直接推少了約 10%，沒有全下的再加注卻多了約 7%。估計 CO 能多常輕鬆看翻牌，要把兩種反擊一起算。'
      }
    },
    {
      title:'回到 CO，33 要等到尺寸改變才開得動嗎？',
      paragraphs:[
        '這次坐回 CO。先固定開到 2.1bb，只把後手從 25bb 加深到 30bb。假如最後只剩大盲跟注，兩次底池一樣大，中暗三條時，30bb 那桌最多卻能再多贏 5bb。當然，對方也得拿到願意跟注的牌。',
        '另一邊是沒中暗三條的時候。翻牌三張都比 3 大很常見，有位置可以在大盲過牌後跟著過，不必再投入籌碼就能看轉牌。兩盲以外，BTN 也可能跟注或再加注。圖中 CO 的開池 EV 已經把這些情況算進去。',
        '一個容易漏掉的反例是大盲的 22。對 CO 開池，35bb 它全部跟注，40bb 卻又推了 27%。但在 40bb，推還比跟少 0.002bb。真要修正自己的對策，先確認盲位的 AKo 轉去哪個尺寸，比猜他 22 多推幾次重要。'
      ],
      chart:{
        label:'CO 拿 33，用各深度的開池尺寸比棄牌多賺多少',unit:'bb',
        rows:byDepth(sizes,d=>openingGain(seat(d,'CO'),'33')),
        insight:'25 到 30bb，開池尺寸沒變，33 就已經從略虧變成獲利。35 到 40bb，尺寸再多 0.1bb，收益卻幾乎沒動。光看開多大，抓不到這手牌的分界。'
      }
    },
    facingDeuces,
  ],
  transfer:'如果要判斷 30bb 的 CO 改開 2.3bb，33 是不是能賺更多，可以直接拿 40bb 的結果來比嗎？',
  resolution:'還缺一個條件。要在同一個 30bb、相同前注與位置，讓對手依 2.3bb 重新調整，再比較兩次開池收益。眼前能算準的是大盲的跟注成本，無法單獨算出換尺寸的好處。',
  rule:'開池尺寸變了，先算大盲的跟注成本，再拆開平跟、再加注和全下。驗證某一手牌時，先找尺寸相同的兩個深度當對照。'
};

const middleDepth={
  id:'open-middle',title:'50 到 100bb，LJ 為什麼越來越少開 A9o？',
  tags:['開池','Chip EV','LJ','HJ','CO','BTN','深碼'],
  ...example('LJ',50,'A9o',[...spots('LJ',deep),...['HJ','CO','BTN'].map(p=>seat(100,p)),'c50-BB-LJ','c100-BB-LJ','c50-HJ']),
  intro:'8 人桌對稱碼量，UTG 和 UTG+1 都棄牌，輪到 LJ。從 50、60、80 一路看到 100bb，開池尺寸固定在 2.3bb。這次可以把注意力放在同一格 A9o 上。',
  question:'同一手牌從八成開到完全不開，少賺了多少？',
  feedback:'50bb，LJ 的 A9o 大多會開，開和棄牌的平均收益卻已經打平。要看清楚邊界，可以先算十二組 A9o 有多少進了範圍，再看哪些情況讓它難以繼續獲利。',
  sections:[
    {
      title:'十二組 A9o，到底留下了幾組？',
      paragraphs:[
        '四種 A 各配三種不同花色的 9，共十二組。50bb 拿 A9o 有 83.8% 會開，換算起來約十組。到了 60bb，乘回去只剩約四組半。',
        '把開和棄牌的收益一起攤開，50、60、80bb 的開池 EV 都顯示 0bb。這幾個點上，牌譜裡多開一次或少開一次，未必就有可觀的損失。直到 100bb，開池才比棄牌少賺 0.042bb。',
        '如果有人說「大盲越深越愛 3bet，所以 LJ 得少開」，先驗證這條路。假設中間都棄牌，50bb 大盲有約 8% 會加到 9.8bb，到了 100bb 加到 11.5bb 的比例只有 6.5%。次數少了，但每次遇到加注，跟注看翻牌要多補 1.7bb。單用被加注的次數，方向甚至猜反了。'
      ],
      chart:{
        label:'LJ 拿 A9o，開到 2.3bb 的比例',unit:'%',colors:'raise',
        rows:byDepth(deep,d=>pct(seat(d,'LJ'),raise,'A9o')),
        insight:'80bb 只剩相當於 0.77 組。從 50bb 拿掉的 A9o 已經超過九組，比一整格口袋對還多。分析範圍變化時，不同花的邊緣牌尤其值得先查。'
      }
    },
    {
      title:'同樣一張 A，換成同花會留下什麼？',
      paragraphs:[
        '以 50bb 為例，假設你在 LJ 開到 2.3bb，只有大盲平跟。翻牌 A❤️7♠️4♠️。你拿 A♠️9🔷，對手拿 A☘️Q🔷，現在踢腳落後。只換一張手牌為 9♠️，遇到同一個 AQ，除了補到 9，現在再來一張黑桃也能反超。',
        '兩手都拿走一張 A，擋到 AA 的效果相同。差別在於被跟以後，面對更好的頂對，還有多少機會做成一手願意把底池造大的牌。尤其在 LJ，身後三個非盲位都可能有位置對你。',
        '換到大盲拿同一手 A9o。50bb 時 面對 LJ 開池，四成左右加到 9.8bb。100bb 卻每次只跟，換成 A9s 才有近四成加到 11.5bb。被加注時要以更深的後手繼續，一張 A 能擋的牌沒有變，這張 9 有沒有同花卻能影響後面可以怎麼打。'
      ],
      chart:{
        label:'LJ 拿 A9s，開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:byDepth(deep,d=>openingGain(seat(d,'LJ'),'A9s')),
        insight:'A9s 在四個深度都開，但從 50 到 100bb 也少賺了約 0.12bb。能做成最大同花讓它留在範圍裡，並不保證後手越多，這手牌就越賺。'
      }
    },
    {
      title:'100bb 只往後移一個位置，A9o 還要棄牌嗎？',
      paragraphs:[
        '固定 100bb，這次棄牌到 HJ。身後少了原本在 HJ 的那一家，翻前被跟或再加注的對手也換了一批。先查 HJ 的收益，再一路比到只剩兩盲的 BTN。',
        'LJ 到 HJ 這一步雖然跨過打平線，兩次只差 0.057bb。到了 BTN，翻後一定有位置。若翻牌只想拿一對 A 看攤牌，兩盲過牌時可以自己決定要不要多打一街。'
      ],
      chart:{
        label:'100bb 拿 A9o，各位置開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:bySeat(['LJ','HJ','CO','BTN'],p=>openingGain(seat(100,p),'A9o')),
        insight:'LJ 和 HJ 剛好分居打平線兩側。若把 LJ 的棄牌一路套到 BTN，每次放掉的收益就接近半個大盲。先查身後還有誰，再決定要不要套用深碼的調整。'
      }
    },
    {
      title:'如果想少記一格，LJ 可以從哪裡切？',
      paragraphs:[
        '回到 100bb 的 LJ，拿 A8o、A9o、ATo 依序往上比。這次大盲拿 A9o 確實會跟。翻牌 A♠️7🔷3❤️，兩邊都中頂對，三手牌依次是落後、暫時平手、領先。可是大盲的 ATo 也有約三分之二只跟，自己拿 A9o 看到一張 A，並不能一路放心拿價值。',
        '同花的 A 又如何？把踢腳一路降到 2。即使中一對 A 很難靠踢腳贏，拿 A♠️2♠️，翻牌 K♠️8♠️4🔷 還是有最大同花聽牌。要簡化範圍，可以先記不同花的分界，另外把最小的同花 A 找出來，不必兩邊一起縮。'
      ],
      chart:{
        label:'100bb LJ，開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:byHand(['A8o','A9o','ATo','A2s'],h=>openingGain('c100-LJ',h)),
        insight:'同樣對上 BB 願意平跟的一段 Ax，不同花的 A 需要 T 踢腳才轉正。同花那一側還有其他獲利的牌面，A2s 也能留。'
      }
    },
    dominatedAces,
  ],
  transfer:'同樣在 HJ，A9o 到 100bb 還能開，A8o 是不是也可以一起放進來？',
  resolution:'50bb 的 A8o 全開，能多賺約 0.023bb。到了 100bb，只剩約 19% 開池，開和棄牌打平。少一點踢腳就足以把一手穩定開池的牌推到邊界。',
  rule:'看到深碼少開一格，先用組合數估它對範圍的影響，再看開池 EV。最後把同花版本與下一個位置各查一次，界線就清楚了。'
};

const buttonDepth={
  id:'open-button',title:'100bb 的 BTN 能開 43s，CO 差在哪裡？',
  tags:['開池','Chip EV','CO','BTN','BB','深碼','同花連張'],
  ...example('BTN',100,'43s',[...spots('BTN',deep),'c100-CO','c100-BB-CO','c100-BB-BTN']),
  intro:'8 人桌對稱碼量，棄牌到 BTN，拿到 43s。這手牌沒有大牌，擋不到 AA 或 AK，但只要有人跟進去，翻後一定有位置。從 50bb 到 100bb 都開到 2.3bb，這手牌需要多深才值得玩？',
  question:'100bb 的 43s，往前移一個位置就要棄牌',
  feedback:'50bb 在 BTN 還是棄牌，100bb 會開。把這手牌原封不動往前移到 CO，就算一樣有 100bb，開池卻比棄牌少賺 0.074bb。',
  sections:[
    {
      title:'在 BTN，43s 什麼時候開始接近打平？',
      paragraphs:[
        '先把開到 2.3bb 的收益和棄牌比。假設只有大盲跟，底池是 6.1bb。50bb 時你還有 47.7bb，100bb 還有 97.7bb。同樣花 2.3bb，有機會在後面幾街多拿一些價值錢。',
        '要收到這筆錢，你得先做成強牌，對手還要有一手願意跟注的牌。就算兩張手牌一起成花，對手拿同花色的 A 或 K 搭另一張同花牌，還是贏你。不能只看後面多了 50bb，就把它全算成自己的好處。',
        '算一條最簡單的路。如果開池後只要有人繼續就認輸，拿 2.3bb 爭 2.5bb，需要兩盲一起棄牌約 48%。但 100bb 的大盲單獨面對 BTN，就只有約兩成會棄牌。要讓 43s 的開池有利可圖，不能把被跟以後的收益全部拿掉。'
      ],
      chart:{
        label:'BTN 拿 43s，開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:byDepth(deep,d=>openingGain(seat(d,'BTN'),'43s')),
        insight:'60 和 80bb 都在打平附近。80bb 偶爾會開，顯示的 EV 卻低了 0.001bb，可能是收斂或取位誤差。到了 100bb 才有比較清楚的正收益。'
      }
    },
    {
      title:'退回 CO，為什麼 54s 還能開？',
      paragraphs:[
        '拿 43s，兩張手牌都用上，可以排成 A 到 5、2 到 6、3 到 7 三種順子。換成 54s，除了這三種，還多了一種 4 到 8。這一格的差距，可以用同一張翻牌想像。',
        '翻牌 8❤️7🔷6☘️，54s 已經成順，43s 卻還要等一張 5。即使真的來了 5，公共牌上有 5、6、7、8，拿一張 9 的對手就比你大。算聽牌時，還要分清楚補到以後能向誰拿價值。'
      ],
      chart:{
        label:'100bb 開到 2.3bb，兩手同花連張各比棄牌多賺多少',unit:'bb',
        rows:['43s','54s'].flatMap(h=>['CO','BTN'].map(p=>[p+' '+h,openingGain(seat(100,p),h)])),
        insight:'兩手牌換到 BTN 都變好，但只有 43s 需要靠這一步跨過打平線。54s 在 CO 已有正收益，不能把所有低同花連張一起推到 BTN 才開。'
      }
    },
    {
      title:'BTN 開得動，是因為大盲更願意讓出底池嗎？',
      paragraphs:[
        '固定 100bb，兩個位置都只開 2.3bb。CO 開池要等 BTN 和小盲都棄牌，BTN 開池只要等小盲棄牌。現在把這兩條線都走到大盲，看看他放棄和加到 11.5bb 的比例。',
        '拿其中兩格來看。CO 開池，大盲拿 96o 只跟 12%，遇到 BTN 卻每次都跟。87s 對 CO 大約六成再加注，對 BTN 更是每次都加到 11.5bb。拿 43s 絕對不想看見對手拿著更大的同花連張把底池造大。',
        '但退回 CO 又得先經過 BTN。那一家跟進來，你連翻後的位置都失去了。自己坐到 BTN，被大盲拿 96o 跟，雖然翻前牌力落後，卻能看完大盲的過牌或下注再決定要不要花下一筆錢。對手比較常反擊，和你有能力多開幾手，可以同時成立。'
      ],
      chart:{
        label:'100bb 輪到大盲單獨面對開池，棄牌和加注各占多少',unit:'%',colors:['fold','fold','raise','raise'],
        rows:[['棄牌',a=>a.code==='F'],['加注',raise]].flatMap(([label,action])=>
          ['CO','BTN'].map(p=>['對 '+p+' '+label,pct('c100-BB-'+p,action)])),
        insight:'面對 BTN，大盲反而少棄牌約 10%，也更常再加注。能開更弱的牌，不能單靠「大盲比較好偷」來解釋。先看途中少過哪一家。'
      }
    },
    {
      title:'53s 中間隔一張，反而比 43s 更賺？',
      paragraphs:[
        '先別急著把同花連張排在前面。53s 兩張都用到時，能做出 A 到 5、2 到 6、3 到 7 三種順子，剛好跟 43s 一樣多。靠近最小的點數，從連張改成中間隔一張，未必會少一種順子。',
        '兩手需要的公共牌卻不一樣。翻牌 7♠️6🔷4❤️，53s 已經成順，43s 只有一對和卡順聽牌。換成 7♠️6🔷5❤️，43s 成順，53s 反而要再追一張 4。回到沒做成順子的牌局，拿 53s 還有機會用一對 5 贏過一對 4。',
        '你在 BTN 拿 4♠️3♠️，大盲平跟，翻牌 7♠️6🔷5❤️。剛才看到大盲拿 87s 每次都再加注，但他拿 87o 每次都平跟。假如他拿 8☘️7🔷，你現在的 7 高順還領先。轉牌來 9，他就有 9 高順。來 4，他也能用手上的 8 做出 8 高順。'
      ],
      chart:{
        label:'100bb BTN，低同花牌開池相對棄牌的 EV',unit:'bb',
        rows:byHand(['43s','53s','54s'],h=>openingGain('c100-BTN',h)),
        insight:'53s 開池比 43s 多賺 0.065bb。再把 53s 換成 54s，這次真的多出一種順子，收益又往上跳了一段。這三個數字也包含中對、成花和翻牌沒中時的打法。'
      }
    },
    secondStraight,
  ],
  transfer:'100bb 已經坐到 BTN，把 43s 再往下移到 32s，或改成不同花的 43o，還能開嗎？',
  resolution:'32s 開池虧約 0.128bb，43o 虧約 0.265bb。32s 用上兩張手牌只剩兩種順子，43o 少了兩張手牌一起成花的機會。位置好也補不回這些差距。',
  rule:'判斷低同花連張能不能開，先看有沒有人能在你後面跟進來，再挑一張相同的翻牌，數一數兩手牌能做成哪些夠強的牌。'
};

const completeOrJam={
  id:'open-complete',title:'小盲拿 87s，從直接推到 limp，中間為何還會加注？',
  tags:['開池','Chip EV','SB','BB','BvB','limp','同花連張'],
  ...example('SB',25,'87s',[...spots('SB',blindShort),'c25-BB-SB','c30-BB-SB','c30-BB-limp','bc30-C-R3.5']),
  intro:'8 人桌對稱碼量，六家都棄牌，小盲只剩大盲一個對手。你已經放了半個大盲，再補 0.5bb 就能把決定交給他。拿到 87s，先把 limp 當成比較其他打法的起點。',
  question:'推 30bb 還能贏錢，為什麼 87s 卻全部 limp？',
  feedback:'全下相對棄牌還賺 0.351bb，limp 卻能賺 0.643bb。要找出哪裡該停止直接推，可以在每個深度都扣掉 limp 已經賺得到的錢。',
  sections:[
    {
      title:'放棄便宜看翻牌的機會，直接推多賺多少？',
      paragraphs:[
        '你 limp，大盲如果過牌，底池有 3bb。假設他拿 K 和 3，讓他免費看翻牌，有機會被他用一對 3 贏走底池。直接推若能讓他放棄，你連一對都不必補，就能把目前領先的 K high 打掉。',
        '可是，17bb 推和 30bb 推，對方棄牌你贏到的底池一樣大。每多放一個大盲，就得看多趕走了哪些牌，以及被跟注時還能分到多少。20bb 這手有 98% 直接推，卻只比 limp 多賺 0.006bb。'
      ],
      chart:{
        label:'小盲拿 87s，直接推比 limp 多賺多少',unit:'bb',
        rows:byDepth(blindShort,d=>gap(seat(d,'SB'),'87s','RAI','C')),
        insight:'17 和 20bb 還是全下略好。到了 25bb，limp 先超過全下，30bb 已領先約 0.29bb。接下來只要再查有沒有比 limp 更好的加注。'
      }
    },
    {
      title:'不直接推，開到 3bb 或 3.5bb 值得嗎？',
      paragraphs:[
        '25bb 時小盲能加到 3bb，比 limp 多放 2bb。30 和 35bb 時，加注選項換成 3.5bb，比 limp 多放 2.5bb。這次把全下先移開，只比較剩下兩種入池方式。',
        '留意 35bb。87s 又有約四成會加到 3.5bb，limp 和加注的收益都顯示 0.678bb。若想簡化練習，這三個深度都先從 limp 出發，沒有一個會因此放棄明顯的收益。',
        'limp 還要預留被加注的計畫。30bb 的大盲拿 96o，有 61% 會加到 3.5bb。小盲拿 87s 先補 0.5bb，大盲過牌就能看翻牌。碰到這次加注，小盲也每次都願意再補 2.5bb，跟到 3.5bb。'
      ],
      chart:{
        label:'小盲拿 87s，非全下加注比 limp 多賺多少',unit:'bb',
        rows:byDepth([25,30,35],d=>{
          const id=seat(d,'SB');
          return gap(id,'87s',openingSize(id),'C');
        }),
        insight:'25bb 有 63.5% 加到 3bb，卻只和 limp 打平。30bb limp 領先 0.028bb，35bb 又打平。不能把 30bb 的全 limp 當成往後不再加注的分界。'
      }
    },
    {
      title:'大盲更常棄牌，87s 怎麼反而不加注了？',
      paragraphs:[
        '同樣拿著 96o，若改成由小盲率先加注呢？25bb 面對 3bb，大盲有 24% 跟，另有 3% 會再加注。30bb 面對 3.5bb，大盲改成全部棄牌。原本會趁小盲 limp 拿來加注的牌，現在連跟注都不願意。',
        '但每次加注也多花了 0.5bb。有人跟，87s 還得在沒位置的情況下打更大的底池。假設翻牌 K、8、2，中一對 8 想便宜看到攤牌，自己先過牌，大盲仍然可以下注。',
        '小盲拿 87s 能讓一手 9 高棄牌，再看打不掉的 KJo。25bb 和 30bb，大盲拿 KJo 都會跟注。遇到兩張比 8 大的牌，翻後又得先行動。30bb 的 87s 雖然靠加注讓 96o 棄牌，算進其他結果後，limp 還是多賺 0.028bb。'
      ],
      chart:{
        label:'面對小盲加注，大盲棄牌的比例',unit:'%',colors:'fold',
        rows:[25,30].map(d=>[d+'bb 對 '+openingSize(seat(d,'SB')).slice(1)+'bb',pct(seat(d,'BB-SB'),a=>a.code==='F')]),
        insight:'開到 3.5bb 能打掉 96o，卻讓 KJo 繼續。先 limp 能留下 96o 自己加注，再用 87s 跟進去。兩條路碰到的對手顯然不同。'
      }
    },
    {
      title:'不同花的 87o 更弱，怎麼反而會加注？',
      paragraphs:[
        '同樣是 30bb。把 87s 的花色拆開，這次居然有 35% 會加到 3.5bb。先看兩手如果都 limp，87s 能賺 0.643bb，87o 只有 0.186bb。拿掉同花的機會，便宜看翻牌的價值少了一大截。',
        '那加注本身呢？87s 加注有 0.615bb，87o 只有 0.186bb。87s 兩種打法都比較賺，只是跟自己原本能賺到的錢比，加注得放棄 0.028bb。87o 反而可以在兩種打法之間換來換去。'
      ],
      chart:{
        label:'30bb，小盲開到 3.5bb 比 limp 多賺多少？',unit:'bb',
        rows:byHand(['65s','76s','87s','87o'],h=>gap('c30-SB',h,'R3.5','C')),
        insight:'連同花連張也沒有一路往上加得更多。65s 有約四分之三會加注，76s 和 87s 全部 limp。65s 加注只多賺 0.001bb，實戰不必為了這一點差距記三套比例。'
      }
    },
    facingIsolation,
  ],
  transfer:'30bb 把 87s 換成更高的 T9s，也可以全部 limp 嗎？',
  resolution:'T9s 在解裡全都加到 3.5bb，limp 賺 1.159bb，加注賺 1.164bb。拿 T9s 也跟著 limp，少賺 0.005bb，遠小於拿 87s 直接全下的損失。',
  rule:'小盲還能 limp。以 limp 為基準，分別看改成直接推或開到 3.5bb 可以多賺多少。'
};

const afterLimp='bc80-C-R3.5';
const deepSmallBlind={
  id:'open-blind-depth',title:'40 到 100bb，小盲加注更少，怎麼反而玩得更寬？',
  tags:['開池','Chip EV','SB','BB','BvB','limp','深碼'],
  ...example('SB',80,'AA',[...spots('SB',blindDeep),'c80-BB-limp',afterLimp,'bc80-C-R3.5-R11','bc80-C-R3.5-R18']),
  intro:'8 人桌對稱碼量，棄牌到小盲，只剩兩盲。從 40bb 加深到 100bb，小盲沒有全下的加注從接近三成降到一成。只看這一列，會以為小盲變得非常緊。',
  question:'這些沒加注的牌，最後棄牌了幾手？',
  feedback:'棄牌也跟著減少了。要看清楚小盲在做什麼，得把 limp 加回來，再拿 AA 檢查 limp 裡保留了多少強牌。',
  sections:[
    {
      title:'加注變少，是因為尺寸變大嗎？',
      paragraphs:[
        '40 和 50bb 可以開到 3.5bb。到了 60、80、100bb，解裡的非全下尺寸換成 4bb。先比尺寸一樣的兩個深度，再看換尺寸以後的變化。',
        '已經放了 0.5bb 的小盲，加到 4bb 還要放 3.5bb。若大盲跟，兩個人各放 4bb 加上前注，底池就有 9bb。翻牌、轉牌和河牌，小盲都得先行動。想用一對牌控制底池大小，對手也有機會把價格抬上去。'
      ],
      chart:{
        label:'小盲率先加注且沒有全下的比例',unit:'%',colors:'raise',
        rows:byDepth(blindDeep,d=>pct(seat(d,'SB'),raise)),
        insight:'40 到 50bb 同樣加到 3.5bb，已經少了約 8%。60 到 100bb 尺寸也沒變，加注卻繼續減少。不能只拿開得更大來解釋。'
      }
    },
    {
      title:'limp 和加注合起來，小盲總共玩多少牌？',
      paragraphs:[
        '把所有沒棄牌的牌加起來。這幾個深度幾乎沒有直接推，剩下就是加注和 limp。以 100bb 為例，約 78% limp，加上約 10% 開到 4bb，小盲只放棄約八分之一。',
        'limp 只要補 0.5bb，大盲過牌就能看一個 3bb 的底池，但他也可以再加注。要知道小盲能不能拿很多弱牌補進來，就得查大盲加注時，小盲還拿得出哪些強牌。',
        '把大盲想成拿著一手原本只想免費看翻牌的中等牌。若小盲每次拿到好牌都已經加注，大盲看到 limp 就更有理由抬價。反過來，連 AA 都有機會先補再加，大盲想向那些弱牌拿價值，還得先想好遇到再加注願意跟多少。'
      ],
      chart:{
        label:'棄牌到小盲時的入池率',unit:'%',
        rows:byDepth(blindDeep,d=>pct(seat(d,'SB'),a=>a.code!=='F')),
        insight:'40 到 100bb，整體入池增加約 6%。少掉的加注加上新進來的牌，讓 limp 從約 53% 增到 78%。看小盲鬆緊，先看他棄牌多少。'
      }
    },
    {
      title:'limp 多了這麼多，裡面還有 AA 嗎？',
      paragraphs:[
        '固定拿 AA，這次看拿到這手牌以後，多少比例先 limp。40bb 每次都加注。到了 80bb，六組 AA 裡相當於三組多已經在 limp 範圍裡。',
        '換回小盲自己的決定。40bb 加到 3.5bb 比 limp 多賺 0.186bb，80bb 加到 4bb 卻只多 0.001bb。兩條路能賺到差不多的錢，關鍵在 limp 以後還能做什麼。'
      ],
      chart:{
        label:'小盲已經拿到 AA，先 limp 的比例',unit:'%',colors:'call',
        rows:byDepth(blindDeep,d=>pct(seat(d,'SB'),call,'AA')),
        insight:'100bb 拿 AA 約七成 limp。分母是全部六組 AA，換算起來約四組。大盲看見一次 limp，仍然會碰到許多其他牌，不能把這個七成當成對方拿 AA 的機率。'
      }
    },
    {
      title:'80bb limp 後，大盲加到 3.5bb，AA 怎麼拿價值？',
      paragraphs:[
        '小盲 limp，大盲有約 59% 過牌，約 36% 加到 3.5bb。現在只看後一種。小盲已經放了 1bb，可以再補 2.5bb 平跟，也可以加到 11bb、18bb，或直接推。把平跟當作零。',
        '這條線的 AA 約 84% 加到 11bb，其餘加到 18bb。假設加到 11bb 被跟，底池有 23bb，雙方各剩 69bb，正好還有三個底池的後手。先花半個大盲補進來，一樣能在翻牌前把底池造大。',
        '把鏡頭轉到先加了 3.5bb 的大盲。拿 KJo 面對 11bb，約 86% 會跟注，其他頻率再加注。換成 18bb 卻有 73% 棄牌。拿 98s 就更乾脆，面對 11bb 全部跟注，面對 18bb 全部棄牌。AA 在 11bb 那條路能繼續向這兩手拿價值。',
        '那為什麼還會用 18bb？跟注的牌較少，但一旦有人跟，翻牌底池已經有 37bb，兩家各剩 62bb。大盲的 KQo、A9s、JTs 仍然全部跟注。少讓一些較弱的牌繼續，換來向願意留下的牌多拿七盲，是兩個加注 EV 能靠得很近的一種解釋。',
        '回到第一個決定。小盲 80bb 拿 AA 選擇 limp，約六成的時候大盲會過牌，只能從 3bb 的底池開始拿價值。所有回應一起算，limp 和直接開到 4bb 都賺約 9.35bb。只看大盲願意加注的牌局，很容易高估 limp。'
      ],
      chart:{
        label:'80bb 小盲 limp 遇到 3.5bb，AA 再加注比平跟多賺多少',unit:'bb',
        colors:['raise','raise','jam'],
        rows:[['加到 11bb','R11'],['加到 18bb','R18'],['全下','RAI']].map(([name,code])=>
          [name,gap(afterLimp,'AA',code,'C')]),
        insight:'大盲的 98s 正好替兩個尺寸劃出界線。再加到 11bb 能讓它繼續跟注，18bb 可以向 KQo 這類願意跟更大尺寸的牌多拿一些價值。AA 的兩種選擇幾乎打平。'
      }
    },
    findingAces,
  ],
  transfer:'看到大盲加到 3.5bb，AA 再加注有這麼大的好處，能推論 80bb 拿 AA 應該每次 limp 嗎？',
  resolution:'還有約六成大盲直接過牌，這時你只能從 3bb 的底池開始拿價值。把所有分支算回去，limp 賺 9.345bb，直接開到 4bb 賺 9.346bb。只挑對方配合加注的牌局，會高估 limp 的收益。',
  rule:'看小盲先把 limp 和加注合起來，再追一條大盲反擊的路徑。評估要不要先 limp 時，記得把他直接過牌的那些局也算回去。'
};

export const openingCourse=[firstShove,rareRaise,earlyShift,jackTen,cutoffSize,middleDepth,buttonDepth,completeOrJam,deepSmallBlind];
