import nodes from './data.js';
import {gap,pct} from './frequency.js';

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
  tags:['開池','ChipEV','UTG','BB','全下','同花連張'],
  ...example('UTG',4,'98s',[...spots('UTG',micro),...spots('BB-UTG',micro)]),
  intro:'八人桌，大家一樣深。小盲、大盲和前注合起來有 2.5bb。你在 UTG 第一個行動，拿到 98s，後面還有七家。這幾個深度，解只給全下和棄牌兩個選擇。',
  question:'多一點籌碼，大盲比較常蓋，98s 反而推不動了',
  feedback:'剩 3bb 還可以推，剩 4bb 已經接近打平，解選擇蓋牌。要看懂這個變化，可以從最後一個要決定接不接的人開始算。',
  sections:[
    {
      title:'一路蓋到大盲，他要花多少錢看完五張牌？',
      paragraphs:[
        '假設你推 2bb，其他六家都蓋。大盲已經放了 1bb，只要再補 1bb，最後底池有 5.5bb。連平分底池的機會一起算，只要能分到約 18%，接推就打平了。',
        '改推 4bb，大盲要補 3bb 去爭 9.5bb，門檻升到約 32%。拿 96o 當例子，接 3bb 還能多賺 0.31bb，接 4bb 已經比蓋牌少賺 0.05bb。這就是多推一個大盲，實際能讓對手放棄的一手牌。'
      ],
      chart:{
        label:'UTG 全下，其他人都蓋，大盲接推的比例',unit:'%',colors:'call',
        rows:byDepth(micro,d=>pct(seat(d,'BB-UTG'),call)),
        insight:'2bb 和 3bb 幾乎都要攤牌。到 4bb，大盲開始蓋掉三分之一。這只算輪到大盲單獨決定的情況，前面六家有人跟，底池和價格都會變。'
      }
    },
    {
      title:'大盲願意放棄的牌，原本對 98s 有多大威脅？',
      paragraphs:[
        '想像你拿 9♠️8♠️，大盲拿 9🔷6❤️。翻牌來 9☘️4❤️2🔷，兩家都中頂對，你的 8 踢腳還贏他的 6。如果他翻前就蓋，你能直接拿下底池，也少了一次讓踢腳較差的牌付錢攤牌的機會。',
        '更重要的是，所有人都蓋，你贏的始終是 2.5bb。有人接推時，從原本要拿 3bb 出來變成要拿 4bb。增加的棄牌機會值不值得這一個大盲，得看整個接推範圍，包含還沒輪到大盲就有人接的牌局。'
      ],
      chart:{
        label:'UTG 拿 98s，全下比棄牌多賺多少',unit:'bb',
        rows:byDepth(micro,d=>gap(seat(d,'UTG'),'98s','RAI','F')),
        insight:'從 3bb 到 4bb，大盲蓋得更多，UTG 推 98s 卻少賺約 0.11bb。看棄牌率之前，先分清楚自己打掉的是更好的牌，還是原本有機會靠踢腳贏的牌。'
      }
    },
    {
      title:'固定 4bb，換一手同花連張，界線在哪裡？',
      paragraphs:[
        '拿 98s 和 T9s，碰到 AK 都有兩張活牌。把對手換成 99，差別就出來了。T9s 還能靠一張 T 反超，98s 只中一對 8 仍然落後。再把 98s 換成 98o，連用兩張手牌一起成花的機會都沒了。',
        '實戰如果在 4bb 把 98s 推出去，這份解估計只差 0.009bb。若連 98o 也一起推，每次就少了約 0.45bb。複習這一段先分清楚同花與不同花，再去細記同花連張的最後一格。'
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
        '先固定 UTG。把 98s 換成 A2o，一張 A 能把後面每一家的 AA 從六組擋到三組。可是回去看前面的大盲，他幾乎什麼都接。光靠讓他少拿三組 AA，沒辦法讓你常常直接收下底池。',
        '再想像後面已經有人拿 AJ 接推，大盲也跟。A2o 就算中了一張 A，很多時候還是要靠那張 2。拿 98s 至少中 9、中 8 都有機會超過 AJ，另外還能靠順子和同花一起贏過兩家。這也解釋了為什麼短碼有 A 就推的口訣，套在前位會出問題。'
      ],
      chart:{
        label:'2bb UTG，全下相對棄牌的 EV',unit:'bb',
        rows:byHand(['A2o','A2s','98s','T9s'],h=>gap('c2-UTG',h,'RAI','F')),
        insight:'有 A 卻不同花的 A2o 是這幾手裡唯一推了會虧錢的牌。把它換成 A2s，阻擋 AA 的效果完全沒變，推的收益卻多了 0.393bb。'
      }
    }
  ],
  transfer:'把籌碼縮回 2bb，拿 76s 也可以推嗎？多一個大盲又如何？',
  resolution:'2bb 推 76s 約賺 0.059bb，3bb 就虧 0.08bb。同樣只多一個大盲，76s 比 98s 早一步退出。回到範圍圖，把 87s 放在兩手中間看，3bb 時只剩約 0.004bb 的空間。',
  rule:'極短碼想全下，先算大盲的價格。再看多推的籌碼打掉哪些牌、留下哪些牌，最後回到自己在原位置推和蓋的收益差。'
};

const rareRaise={
  id:'open-rare',title:'6 到 10bb，CO 需要準備小加注嗎？',
  tags:['開池','ChipEV','CO','UTG','小加注','全下'],
  ...example('CO',10,'KJo',[...spots('CO',[5,...rare]),...['UTG','UTG+1','LJ','HJ'].map(p=>seat(10,p))]),
  intro:'八人等碼，前面四家都蓋，你在 CO，身後還有 BTN 和兩盲。剩 5bb 時只有推和蓋。到了 6bb，多了一個開到 2bb 的選項。要從這裡開始練兩套開池範圍嗎？',
  question:'先算一萬次輪到 CO 開池，會有幾次只加到 2bb',
  feedback:'這裡的分母是前面都蓋、輪到你決定要不要打的次數。把所有手牌一起算，最常小開的深度，平均也只有兩次左右。',
  sections:[
    {
      title:'策略表上有這個尺寸，真的用得上嗎？',
      paragraphs:[
        '把 CO 每手牌拿到的機會和使用小加注的比例合起來看。這些數字太小，若只顯示到百分比小數第一位，整排會一起變成零。換成一萬次機會，就能看出哪些深度還有少量小開。',
        '7bb 拿 J9s，有 7% 會開到 2bb。不過 1,326 組起手牌裡，J9s 只有四組。用 4 ÷ 1,326 × 7% 試算，光這一格就解釋了每一萬次裡約 2.1 次小開。'
      ],
      chart:{
        label:'每一萬次輪到 CO 開池，平均有幾次開到 2bb',unit:' 次',colors:'raise',
        rows:byDepth(rare,d=>+(nodes[seat(d,'CO')].actions.find(raise).freq*10000).toFixed(2)),
        insight:'6bb 和 10bb 有小開選項，這份解的使用率是零。7 到 9bb 雖然有用，次數也很少。第一輪練習可以把注意力留給推和蓋的邊界。'
      }
    },
    {
      title:'都練推和蓋，能共用同一張表嗎？',
      paragraphs:[
        '你直接推，三家都蓋就拿到 2.5bb。從 6bb 加深到 10bb，多冒了 4bb 的風險，成功偷盲時拿到的錢卻一樣。先看看哪一段碼量把最多手牌移出了全下範圍。',
        '把 K9o 和 KJo 放在一起看。6bb 拿 K9o 推有 0.28bb，10bb 卻虧了約 0.09bb，改成蓋牌。KJo 的收益也從約 0.91bb 降到 0.61bb，仍然值得推。'
      ],
      chart:{
        label:'前面都蓋，CO 直接全下的比例',unit:'%',colors:'jam',
        rows:byDepth(rare,d=>pct(seat(d,'CO'),jam)),
        insight:'6bb 到 10bb，全下減少約四個百分點。既然小開幾乎沒增加，少掉的主要是改成蓋牌。用同一種打法練習，仍得按碼量調整起手牌。'
      }
    },
    {
      title:'10bb 想留後手，哪些牌最吃虧？',
      paragraphs:[
        '假設 CO 只開 2bb，大盲補 1bb 就能看翻牌。KJo 若讓 A 高看牌，沒中對時還得想辦法把他打走。88 若讓兩張高牌便宜進來，即使翻牌仍領先，看到 Q 或 K 也很難一路收錢。',
        'AA 不同。假設對方拿 KQ，翻牌中一對 K，AA 還是領先。讓這手牌進來，反而可能多收後面的下注。這也是為什麼就算四手牌都用推的，打成小加注的代價卻差很多。'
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
        '把 10bb 和 AA 固定，從 UTG 一路坐到 CO。這次改用小開減掉全下，正數表示先放 2bb 更有利。',
        '前位小開，身後還有好幾家可能拿稍差的牌再推，AA 很樂意接。到了 CO，身後只剩三家。各位置的開池範圍也變了。要分辨哪些對手真的願意多推，還得查各家面對小開的反應。'
      ],
      chart:{
        label:'10bb 拿 AA，開到 2bb 比直接推多賺多少',unit:'bb',
        rows:bySeat(['UTG','UTG+1','LJ','HJ','CO'],p=>gap(seat(10,p),'AA','R2','RAI')),
        insight:'CO 拿 AA，兩種打法只差 0.004bb。換到 UTG，小開多賺約 0.29bb。把 CO 的簡化策略套到整桌，最容易漏掉的反而是最強的牌。'
      }
    }
  ],
  transfer:'如果在 10bb 的 HJ 拿 AA，小加注占 52.5%，比全下多一點。只用其中一個打法會少賺多少？',
  resolution:'兩個動作的 EV 都是 5.599bb。依這份解的精度，看不出哪邊會少賺。往前一格到 LJ，小開多賺約 0.13bb，這個差距更值得記。',
  rule:'新尺寸出現時，先看整體使用量，再挑實際會拿來打的牌比較收益。CO 的 6 到 10bb 可以先練推或蓋，換到前位要重新查。'
};

const earlyShift={
  id:'open-early',title:'UTG+1 從 12 到 17bb，原本全下的牌去哪了？',
  tags:['開池','ChipEV','UTG+1','全下','口袋對'],
  ...example('UTG+1',17,'AQo',spots('UTG+1',early)),
  intro:'UTG 棄牌，輪到你在 UTG+1 開池，後面還有六家。八人等碼，12、14、17bb 都可以開到 2bb 或直接推。先把 12bb 會推的 AQo 和 55 圈起來。',
  question:'少推了約十個百分點，為什麼入池的牌還是一樣多？',
  feedback:'12bb 願意玩的牌占 17.6%，17bb 約 17.7%。如果只看這兩個數字，很容易以為把所有原本全下的牌改成小加注就好。拿 55 試一次，會發現有些牌連 2bb 都不太想放。',
  sections:[
    {
      title:'從哪一步開始，把全下改成小開？',
      paragraphs:[
        '把手牌先分兩堆，一堆推，一堆只開 2bb。12bb 時直接推的還比小開的多。到了 14bb，開到 2bb 已經占所有起手牌的約 12%，再看這時還剩幾手會推。',
        '為什麼加深後，小開開始有吸引力？開到 2bb 遇到再加注，你還能依對手的位置和尺寸決定要不要繼續。直接推則連最後那幾個大盲都要先放進去。保留選擇值多少，可以從同一手牌的兩個 EV 算出來。'
      ],
      chart:{
        label:'前面只有 UTG 棄牌，UTG+1 直接全下的比例',unit:'%',colors:'jam',
        rows:byDepth(early,d=>pct(seat(d,'UTG+1'),jam)),
        insight:'12bb 到 14bb，全下先少了一半左右，到了 17bb 幾乎完全消失。要知道該把哪些牌改成小開，還得先確認它們入池有沒有賺。'
      }
    },
    {
      title:'AQo 到了 17bb，直接推已經會虧錢嗎？',
      paragraphs:[
        'AQo 開到 2bb，大盲拿更差的 Q 有機會跟進來。假設對方拿 QJ，翻牌是 Q 高的乾燥牌面，兩家都有頂對，你的 A 踢腳還可以繼續收錢。直接推，對手可能早就把 QJ 放掉了。',
        '在 17bb 把兩個收益拆開看。全下比蓋牌多賺 1.091bb，開到 2bb 卻能多賺 1.129bb。這手牌仍然很想玩，只是有更好的方式讓籌碼進去。'
      ],
      chart:{
        label:'UTG+1 拿 AQo，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:byDepth(early,d=>shoveOverRaise(seat(d,'UTG+1'),'AQo')),
        insight:'14bb 的 AQo 還是全推，卻只比小開多 0.007bb。到 17bb 正負號翻過來了。頻率從全推到全開，看起來比實際的收益變化劇烈得多。'
      }
    },
    {
      title:'55 不推之後，還值得開到 2bb 嗎？',
      paragraphs:[
        '12bb 拿 55，推和小開都比蓋牌多賺 0.167bb。14bb 再查一次，推、小開、蓋的 EV 都顯示零。來到 17bb，推已經比蓋少賺 0.178bb。這次把對照改成棄牌，順便把左右兩個對子也列進來。',
        '假設大盲跟注，手上是 6 和 5。翻牌 6、4、2，55 已經被超過，66 卻中了暗三條。更常見的是，翻牌出現好幾張高牌，你得決定這個小對子還能不能撐過後面的下注。這些後續選擇也算在現在開 2bb 的收益裡。'
      ],
      chart:{
        label:'17bb UTG+1，開到 2bb 相對棄牌的 EV',unit:'bb',
        rows:byHand(['44','55','66'],h=>openingGain('c17-UTG+1',h)),
        insight:'同樣都離開了全下範圍，44 直接蓋，55 在打平附近只偶爾開，66 則每次都開。三手牌的分界，要靠小開和棄牌的比較才看得出來。'
      }
    },
    {
      title:'55 少玩了，哪些牌剛好開始進來？',
      paragraphs:[
        '回到一開始的 17.6% 跟 17.7%。一手口袋對有六組，55 從整手入池變成只開 13.5%，大約少了 5.2 組。如果整體入池率沒下降，就得往原本不玩的牌裡面找。',
        '例如 98s，12bb 時怎麼開都虧錢。17bb 直接推還更虧，卻有 58.5% 會開到 2bb。四組乘回去，約有 2.34 組重新進來。這一手還補不滿 55 的缺口，卻已經能說明為什麼差不多寬的兩組範圍，到了 9 高連張的翻牌，能拿出的牌會不太一樣。'
      ],
      chart:{
        label:'UTG+1 拿 98s，開到 2bb 相對棄牌的 EV',unit:'bb',
        rows:byDepth(early,d=>openingGain(seat(d,'UTG+1'),'98s')),
        insight:'從 12bb 的負值走到 17bb 的打平線。原本不夠好的小開，現在可以和蓋牌混著用。若只拿 12bb 的全下範圍來改，這手很容易被漏掉。'
      }
    }
  ],
  transfer:'17bb 拿 A5s，直接推比棄牌少賺 0.125bb。它跟 44 一樣可以放掉了嗎？',
  resolution:'開到 2bb 還能比蓋牌多賺 0.058bb。A5s 有 A 能擋掉一部分強 Ax，小開被跟後也有機會做出最大同花。這手在 12bb 還全推，到了 14bb 已經全改成小開。',
  rule:'深一點不再直接推，先比推和小開，再把較好的動作跟棄牌比。前一個比較決定怎麼玩，後一個才決定值不值得玩。'
};

const jackTen={
  id:'open-jack-ten',title:'17bb 拿 JTs，為什麼從 HJ 開始全下？',
  tags:['開池','ChipEV','LJ','HJ','CO','BTN','同花連張'],
  ...example('HJ',17,'JTs',[...later.map(p=>seat(17,p)),...spots('BTN',[14,20,25])]),
  intro:'八人等碼，前面都蓋。你在 LJ 拿到 JTs，17bb 開到 2bb。現在往後移一個位置，同樣的 JTs 到了 HJ，這份解卻變成直接推。',
  question:'少過一家，這手牌究竟多了什麼選擇？',
  feedback:'在 LJ 和 HJ，JTs 要玩都沒有問題。差別在於要不要一次把 17bb 放進去。先看哪些位置還在用全下，再把 JTs 單獨抽出來比較。',
  sections:[
    {
      title:'17bb 的全下範圍從哪裡開始變大？',
      paragraphs:[
        '在 LJ，後面是 HJ、CO、BTN 和兩盲。換成 HJ，除了少過一家，翻牌後可能坐在你後面的人，也從三家變成兩家。前者有利於直接推，後者連小開也受惠。',
        '以 HJ 來說，全部起手牌裡只有約 2.5% 會推。JTs 的四種花色卻全部在裡面。要找出這一小撮牌，光把最強的牌從上面往下圈，會圈錯方向。'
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
        '先把直接推的收益減掉開 2bb 的收益。以 HJ 為例，推賺 0.208bb，開 2bb 賺 0.169bb，相差 0.039bb。兩個動作都能贏錢，這次要比的是多贏多少。',
        '從 CO 到 BTN，JTs 推的收益從 0.454bb 升到 0.625bb，小開卻從 0.324bb 升到 0.576bb，追得更快。坐在 BTN，就算被兩盲跟注，翻後也一定最後行動。拿到聽牌時有機會跟著過牌，免費看下一張。'
      ],
      chart:{
        label:'17bb 的 JTs，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:bySeat(later,p=>shoveOverRaise(seat(17,p),'JTs')),
        insight:'從 LJ 換到 HJ，差值轉正。CO 推比小開多賺 0.13bb，到了 BTN 反而只多約 0.05bb。整體推得更寬，這一手小開的代價卻變小了。'
      }
    },
    {
      title:'同樣是連張，JTo 和 98s 也能跟著推嗎？',
      paragraphs:[
        'JTs 和 JTo 都拿走一張 J、一張 T，可以擋到的 JJ 和 TT 組合數一樣。換成 J♠️T♠️，五張公牌只要出現三張黑桃，你就有同花。J♠️T🔷 得等四張同花色的公牌，才能用一張手牌補成花。',
        '再把 JTs 換成 98s。對上 TT，前者有一張高過對方口袋對的 J，後者兩張都比 T 小。兩手雖然同樣有順子和同花的機會，攤牌時只中一對的價值也要算。'
      ],
      chart:{
        label:'17bb HJ，直接推比開到 2bb 多賺多少',unit:'bb',
        rows:byHand(['JTs','JTo','98s','AQo'],h=>shoveOverRaise('c17-HJ',h)),
        insight:'少了同花或把兩張牌都換小，直接推都比小開少賺超過四分之一個大盲。更強的 AQo 反倒兩個動作打平，不能照牌力高低一路往上推。'
      }
    },
    {
      title:'留在 BTN，多幾個大盲才需要改？',
      paragraphs:[
        '固定 BTN 拿 JTs，14、17、20bb 的小開都是 2bb，到了 25bb 換成 2.1bb。把每個深度的全下都和當下能用的小開比較。',
        '20bb 的 JTs 約有三分之二直接推，但兩個動作都賺 0.501bb。到 25bb，推雖然還能賺 0.17bb，小開卻能賺 0.531bb。把 20bb 的推牌習慣帶過來，這次就有明顯代價了。'
      ],
      chart:{
        label:'BTN 拿 JTs，全下比當下的小加注多賺多少',unit:'bb',
        rows:byDepth([14,17,20,25],d=>shoveOverRaise(seat(d,'BTN'),'JTs')),
        insight:'14bb 到 17bb，推的優勢反而先增加。20bb 才打平，25bb 小開明顯領先。這幾個點能分出練習時的優先順序，無法指定中間每個深度的切換點。'
      }
    }
  ],
  transfer:'20bb 的 BTN 把 JTs 往下挪一格，拿 T9s 直接推還能賺錢。那也能隨意在推和小開之間選嗎？',
  resolution:'T9s 推賺 0.17bb，小開賺 0.237bb，解選擇小開。再往下到 98s，直接推已經虧 0.115bb，小開仍賺 0.154bb。三手相鄰的牌，各有不同的全下代價。',
  rule:'位置往後移，直接推和小開可能一起變好。先把同一手牌兩個動作的收益相減，再決定要不要把它移進全下範圍。'
};

function bigBlindPrice(depth){
  const id=seat(depth,'CO');
  const callAmount=Number(openingSize(id).slice(1))-1;
  return +(100*callAmount/(nodes[seat(depth,'BB-CO')].pot+callAmount)).toFixed(1);
}

const cutoffSize={
  id:'open-price',title:'25 到 40bb，CO 多開 0.2bb 改變了什麼？',
  tags:['開池','ChipEV','CO','BB','尺寸','跟注價格'],
  ...example('CO',30,'33',[...spots('CO',sizes),...spots('BB-CO',sizes)]),
  intro:'八人等碼，前面都蓋，輪到 CO。25 和 30bb 開到 2.1bb，35bb 開到 2.2bb，40bb 開到 2.3bb。每個深度只提供一個非全下尺寸，先從大盲多付的錢看起。',
  question:'底池裡多了 0.2bb，大盲跟注也多花 0.2bb，價格一樣嗎？',
  feedback:'小盲和前注沒有跟著變大。從 2.1bb 換成 2.3bb，大盲補進去的錢占最後底池的比例提高了。對原本就只賺一點點的牌，這幾分之一個大盲很重要。',
  sections:[
    {
      title:'大盲補進去的錢，占跟完底池的多少？',
      paragraphs:[
        '假設 BTN 和小盲都蓋。CO 開到 2.1bb，大盲補 1.1bb，最後底池有兩份 2.1bb、小盲 0.5bb 和前注 1bb，共 5.7bb。把 1.1 除以 5.7，就知道大盲至少得拿回幾成。',
        '跟完還要打翻牌。拿到一手目前分得到兩成底池的牌，若之後常被迫棄牌，就未必拿得回這兩成。接著要用實際跟注的 EV 來檢查。'
      ],
      chart:{
        label:'大盲跟注的成本，占跟完底池的比例',unit:'%',
        rows:byDepth(sizes,bigBlindPrice),
        insight:'25 和 30bb 的價格完全一樣，因為都開到 2.1bb。到了 40bb，大盲補 1.3bb 去爭 6.1bb，成本提高約兩個百分點。'
      }
    },
    {
      title:'哪一手牌在 2.1bb 跟得動，2.2bb 就放棄了？',
      paragraphs:[
        '試著替大盲拿一手 96o。它有機會靠一對 9 贏過兩張高牌，可是碰上 T9 或 A9，即使兩家都中 9，也很難靠踢腳拿到價值。又沒有位置，便宜看翻牌格外重要。',
        '從 CO 的角度看，開大一點確實有機會讓 96o 退出。但 25 和 30bb 明明都是 2.1bb，96o 的收益也有變化。後手、開池範圍和翻後打法都會影響結果。'
      ],
      chart:{
        label:'大盲拿 96o 面對 CO 開池，跟注相對棄牌的 EV',unit:'bb',
        rows:byDepth(sizes,d=>gap(seat(d,'BB-CO'),'96o','C','F')),
        insight:'前兩個深度 96o 都跟，後兩個都蓋。最靠近分界的 30 和 35bb，兩個收益只差 0.015bb。頻率跳得很快，打錯一次卻不一定很貴。'
      }
    },
    {
      title:'大盲直接推得少，CO 就比較不怕再加注嗎？',
      paragraphs:[
        'CO 如果拿 33，一開池就碰到大盲全下，只剩接或蓋。再加注到 7.1bb 或 9.2bb 則不同，有機會選擇跟進去看翻牌，也要準備面對下一街的下注。',
        '以大盲的 AKo 為例，25bb 面對 CO 幾乎都推，40bb 幾乎都加到 9.2bb。當對手少推時，原本那些強牌可能正好移進了較小的再加注裡。'
      ],
      chart:{
        label:'輪到大盲抵抗 CO，兩種再加注各占多少',unit:'%',colors:['jam','raise','jam','raise'],
        rows:[25,40].flatMap(d=>[
          [d+'bb 全下',pct(seat(d,'BB-CO'),jam)],
          [d+'bb 小 3bet',pct(seat(d,'BB-CO'),raise)]
        ]),
        insight:'大盲直接推少了約十個百分點，沒有全下的再加注卻多了約七個百分點。估計 CO 能多常輕鬆看翻牌，要把兩種反擊一起算。'
      }
    },
    {
      title:'回到 CO，33 要等到尺寸改變才開得動嗎？',
      paragraphs:[
        '這次坐回 CO。先固定開到 2.1bb，只把後手從 25bb 加深到 30bb。假如最後只剩大盲跟注，兩次底池一樣大，中暗三條時卻有機會多收 5bb。當然，對方也得拿到願意付錢的牌。',
        '另一邊是沒中暗三條的時候。翻牌三張都比 3 大很常見，有位置可以在大盲過牌後跟著過，少付一街的錢。兩盲以外，BTN 也可能跟注或再加注。圖中 CO 的開池 EV 已經把這些情況算進去。'
      ],
      chart:{
        label:'CO 拿 33，用各深度的開池尺寸比棄牌多賺多少',unit:'bb',
        rows:byDepth(sizes,d=>openingGain(seat(d,'CO'),'33')),
        insight:'25 到 30bb，開池尺寸沒變，33 就已經從略虧變成賺錢。35 到 40bb，尺寸再多 0.1bb，收益卻幾乎沒動。光看開多大，抓不到這手牌的分界。'
      }
    }
  ],
  transfer:'如果要判斷 30bb 的 CO 改開 2.3bb，33 是不是能賺更多，可以直接拿 40bb 的結果來比嗎？',
  resolution:'還缺一個條件。要在同一個 30bb、相同前注與位置，讓對手依 2.3bb 重新調整，再比較兩次開池收益。眼前能算準的是大盲的跟注價格，無法單獨算出換尺寸的好處。',
  rule:'開池尺寸變了，先算大盲的跟注成本，再拆開平跟、再加注和全下。驗證某一手牌時，先找尺寸相同的兩個深度當對照。'
};

const middleDepth={
  id:'open-middle',title:'50 到 100bb，LJ 為什麼越來越少開 A9o？',
  tags:['開池','ChipEV','LJ','HJ','CO','BTN','深碼'],
  ...example('LJ',50,'A9o',[...spots('LJ',deep),...['HJ','CO','BTN'].map(p=>seat(100,p))]),
  intro:'八人等碼，UTG 和 UTG+1 都蓋，輪到 LJ。從 50、60、80 一路看到 100bb，開池尺寸固定在 2.3bb。這次可以把注意力放在同一格 A9o 上。',
  question:'同一手牌從八成開到完全不開，少賺了多少？',
  feedback:'50bb，LJ 的 A9o 大多會開，開和蓋的平均收益卻已經打平。要看清楚邊界，可以先算十二組 A9o 有多少進了範圍，再看哪些情況讓它難以繼續賺錢。',
  sections:[
    {
      title:'十二組 A9o，到底留下了幾組？',
      paragraphs:[
        '四種 A 各配三種不同花色的 9，共十二組。50bb 拿 A9o 有 83.8% 會開，換算起來約十組。到了 60bb，乘回去只剩約四組半。',
        '把開和蓋的收益一起攤開，50、60、80bb 的開池 EV 都顯示 0bb。這幾個點上，牌譜裡多開一次或少開一次，未必就有可觀的損失。直到 100bb，開池才比蓋牌少賺 0.042bb。'
      ],
      chart:{
        label:'LJ 拿 A9o，開到 2.3bb 的比例',unit:'%',colors:'raise',
        rows:byDepth(deep,d=>pct(seat(d,'LJ'),raise,'A9o')),
        insight:'80bb 只剩相當於 0.77 組。從 50bb 拿掉的 A9o 已經超過九組，比一整格口袋對還多。分析範圍變化時，不同花的邊界牌尤其值得先查。'
      }
    },
    {
      title:'同樣一張 A，換成同花會留下什麼？',
      paragraphs:[
        '假設 BTN 跟注，翻牌 A❤️7♠️4♠️。你拿 A♠️9🔷，對手拿 A☘️Q🔷，現在踢腳落後。只換一張手牌為 9♠️，遇到同一個 AQ，除了補到 9，現在再來一張黑桃也能反超。',
        '兩手都拿走一張 A，擋到 AA 的效果相同。差別在於被跟以後，面對更好的頂對，還有多少機會做成一手願意把底池打大的牌。尤其在 LJ，身後三個非盲位都可能有位置對你。'
      ],
      chart:{
        label:'LJ 拿 A9s，開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:byDepth(deep,d=>openingGain(seat(d,'LJ'),'A9s')),
        insight:'A9s 在四個深度都開，但從 50 到 100bb 也少賺了約 0.12bb。能做成最大同花讓它留在範圍裡，並不保證後手越多，這手牌就越賺。'
      }
    },
    {
      title:'100bb 只往後移一個位置，A9o 還要蓋嗎？',
      paragraphs:[
        '固定 100bb，現在 HJ 前面都蓋了。身後少了原本在 HJ 的那一家，翻前被跟或再加注的對手也換了一批。先查 HJ 的收益，再一路比到只剩兩盲的 BTN。',
        'LJ 到 HJ 這一步雖然跨過打平線，兩次只差 0.057bb。到了 BTN，翻後一定有位置。若翻牌只想拿一對 A 看攤牌，兩盲過牌時可以自己決定要不要多打一街。'
      ],
      chart:{
        label:'100bb 拿 A9o，各位置開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:bySeat(['LJ','HJ','CO','BTN'],p=>openingGain(seat(100,p),'A9o')),
        insight:'LJ 和 HJ 剛好分居打平線兩側。若把 LJ 的蓋牌一路套到 BTN，每次放掉的收益就接近半個大盲。先查身後還有誰，再決定要不要套用深碼的調整。'
      }
    },
    {
      title:'如果想少記一格，LJ 可以從哪裡切？',
      paragraphs:[
        '回到 100bb 的 LJ，拿 A8o、A9o、ATo 依序往上比。想像大盲拿 A9，翻牌 A♠️7🔷3❤️。換一張踢腳，三手牌從落後、平分，一路變成領先。假如對手會拿這些較弱的 A 跟進來，中一對以後的差別就很實在。',
        '同花的 A 又如何？把踢腳一路降到 2。即使中一對 A 很難靠踢腳贏，拿 A♠️2♠️，翻牌 K♠️8♠️4🔷 還是有最大同花聽牌。要簡化範圍，可以先記不同花的分界，另外把最小的同花 A 找出來，不必兩邊一起縮。'
      ],
      chart:{
        label:'100bb LJ，開到 2.3bb 相對棄牌的 EV',unit:'bb',
        rows:byHand(['A8o','A9o','ATo','A2s'],h=>openingGain('c100-LJ',h)),
        insight:'不同花的 A 要到 T 踢腳才轉正。同花這一邊，連 A2s 都還有一點正收益。這個分界只用在當前位置和尺寸。'
      }
    }
  ],
  transfer:'同樣在 HJ，A9o 到 100bb 還能開，A8o 是不是也可以一起放進來？',
  resolution:'50bb 的 A8o 全開，能多賺約 0.023bb。到了 100bb，只剩約 19% 小開，開和蓋打平。少一點踢腳就足以把一手穩定開池的牌推到邊界。',
  rule:'看到深碼少開一格，先用組合數估它對範圍的影響，再看開池 EV。最後把同花版本與下一個位置各查一次，界線就清楚了。'
};

const buttonDepth={
  id:'open-button',title:'100bb 的 BTN 能開 43s，CO 差在哪裡？',
  tags:['開池','ChipEV','CO','BTN','BB','深碼','同花連張'],
  ...example('BTN',100,'43s',[...spots('BTN',deep),'c100-CO','c100-BB-CO','c100-BB-BTN']),
  intro:'八人等碼，前面都蓋，BTN 拿到 43s。這手牌沒有大牌，擋不到 AA 或 AK，但只要有人跟進去，翻後一定有位置。從 50bb 到 100bb 都開到 2.3bb，這手牌需要多深才值得玩？',
  question:'100bb 的 43s，往前移一個位置就要蓋',
  feedback:'50bb 在 BTN 還是蓋牌，100bb 會開。把這手牌原封不動往前移到 CO，就算一樣有 100bb，開池卻比棄牌少賺 0.074bb。',
  sections:[
    {
      title:'在 BTN，43s 什麼時候開始接近打平？',
      paragraphs:[
        '先把開到 2.3bb 的收益和棄牌比。假設只有大盲跟，底池是 6.1bb。50bb 時你還有 47.7bb，100bb 還有 97.7bb。同樣花 2.3bb，有機會在後面幾街多收一筆錢。',
        '要收到這筆錢，你得先做成強牌，對手還要有一手願意付錢的牌。就算兩張手牌一起成花，對手拿同花色的 A 或 K 搭另一張同花牌，還是贏你。不能只看後面多了 50bb，就把它全算成自己的好處。'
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
        '翻牌 8❤️7🔷6☘️，54s 已經成順，43s 卻還要等一張 5。即使真的來了 5，公牌上有 5、6、7、8，拿一張 9 的對手就比你大。算聽牌時，還要分清楚補到以後能向誰收錢。'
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
        '固定 100bb，兩個位置都只開 2.3bb。CO 開池要等 BTN 和小盲都蓋，BTN 開池只要等小盲蓋。現在把這兩條線都走到大盲，看看他放棄和加到 11.5bb 的比例。',
        '差別還在大盲出手之前。CO 開池，BTN 可以在有位置的情況下跟進來，也能再加注。自己就是 BTN，這個風險全消失了。大盲肯拿更多牌跟注，翻後也由你最後決定要不要讓底池變大。'
      ],
      chart:{
        label:'100bb 輪到大盲單獨面對開池，棄牌和加注各占多少',unit:'%',colors:['fold','fold','raise','raise'],
        rows:[['棄牌',a=>a.code==='F'],['加注',raise]].flatMap(([label,action])=>
          ['CO','BTN'].map(p=>['對 '+p+' '+label,pct('c100-BB-'+p,action)])),
        insight:'面對 BTN，大盲反而少蓋約十個百分點，也更常再加注。能開更弱的牌，不能單靠「大盲比較好偷」來解釋。先看途中少過哪一家。'
      }
    },
    {
      title:'53s 中間隔一張，反而比 43s 更賺？',
      paragraphs:[
        '先別急著把同花連張排在前面。53s 兩張都用到時，能做出 A 到 5、2 到 6、3 到 7 三種順子，剛好跟 43s 一樣多。靠近最小的點數，從連張改成中間隔一張，未必會少一種順子。',
        '兩手需要的公牌卻不一樣。翻牌 7♠️6🔷4❤️，53s 已經成順，43s 只有一對和卡順聽牌。換成 7♠️6🔷5❤️，43s 成順，53s 反而要再追一張 4。回到沒做成順子的牌局，拿 53s 還有機會用一對 5 贏過一對 4。'
      ],
      chart:{
        label:'100bb BTN，低同花牌開池相對棄牌的 EV',unit:'bb',
        rows:byHand(['43s','53s','54s'],h=>openingGain('c100-BTN',h)),
        insight:'53s 開池比 43s 多賺 0.065bb。再把 53s 換成 54s，這次真的多出一種順子，收益又往上跳了一段。這三個數字也包含中對、成花和沒中牌時的打法。'
      }
    }
  ],
  transfer:'100bb 已經坐到 BTN，把 43s 再往下移到 32s，或改成不同花的 43o，還能開嗎？',
  resolution:'32s 開池虧約 0.128bb，43o 虧約 0.265bb。32s 用上兩張手牌只剩兩種順子，43o 少了兩張手牌一起成花的機會。位置好也補不回這些差距。',
  rule:'判斷低同花連張能不能開，先看有沒有人能在你後面跟進來，再挑一張相同的翻牌，數一數兩手牌能做成哪些夠強的牌。'
};

const completeOrJam={
  id:'open-complete',title:'小盲拿 87s，從直接推到補盲，中間為何還會加注？',
  tags:['開池','ChipEV','SB','BB','盲注戰','補盲','同花連張'],
  ...example('SB',25,'87s',[...spots('SB',blindShort),'c25-BB-SB','c30-BB-SB']),
  intro:'八人等碼，六家都蓋，小盲只剩大盲一個對手。你已經放了半個大盲，再補 0.5bb 就能把決定交給他。拿到 87s，先把補盲當成比較其他打法的起點。',
  question:'推 30bb 還能贏錢，為什麼 87s 卻全部補盲？',
  feedback:'全下相對棄牌還賺 0.351bb，補盲卻能賺 0.643bb。要找出哪裡該停止直接推，可以在每個深度都扣掉補盲已經賺得到的錢。',
  sections:[
    {
      title:'放棄便宜看翻牌的機會，直接推多賺多少？',
      paragraphs:[
        '你補盲，大盲如果過牌，底池有 3bb。假設他拿 K 和 3，讓他免費看翻牌，有機會被他用一對 3 贏走底池。直接推若能讓他放棄，你連一對都不必補，就能把目前領先的 K 高打掉。',
        '可是，17bb 推和 30bb 推，對方蓋掉你贏到的底池一樣大。每多放一個大盲，就得看多趕走了哪些牌，以及被接時還能分到多少。20bb 這手有 98% 直接推，卻只比補盲多賺 0.006bb。'
      ],
      chart:{
        label:'小盲拿 87s，直接全下比補盲多賺多少',unit:'bb',
        rows:byDepth(blindShort,d=>gap(seat(d,'SB'),'87s','RAI','C')),
        insight:'17 和 20bb 還是全下略好。到了 25bb，補盲先超過全下，30bb 已領先約 0.29bb。接下來只要再查有沒有比補盲更好的加注。'
      }
    },
    {
      title:'不直接推，開到 3bb 或 3.5bb 值得嗎？',
      paragraphs:[
        '25bb 時小盲能加到 3bb，比補盲多放 2bb。30 和 35bb 時，加注選項換成 3.5bb，比補盲多放 2.5bb。這次把全下先移開，只比較剩下兩種入池方式。',
        '留意 35bb。87s 又有約四成會加到 3.5bb，補盲和加注的收益都顯示 0.678bb。若想簡化練習，這三個深度都先從補盲出發，沒有一個會因此放棄明顯的收益。'
      ],
      chart:{
        label:'小盲拿 87s，非全下加注比補盲多賺多少',unit:'bb',
        rows:byDepth([25,30,35],d=>{
          const id=seat(d,'SB');
          return gap(id,'87s',openingSize(id),'C');
        }),
        insight:'25bb 有 63.5% 加到 3bb，卻只和補盲打平。30bb 補盲領先 0.028bb，35bb 又打平。不能把 30bb 的全補盲當成往後不再加注的分界。'
      }
    },
    {
      title:'大盲蓋得更多，87s 怎麼反而不加注了？',
      paragraphs:[
        '看大盲實際面對兩種開池的反應。25bb 面對 3bb，大盲的 96o 還有約四分之一跟注。30bb 面對 3.5bb，這手牌已經全蓋。這手 9 高現在就贏 87s，讓他放棄當然有好處。',
        '但每次加注也多花了 0.5bb。有人跟，87s 還得在沒有位置的情況下打更大的底池。假設翻牌 K、8、2，中一對 8 想便宜看到攤牌，自己先過牌，大盲仍然可以下注。'
      ],
      chart:{
        label:'面對小盲加注，大盲棄牌的比例',unit:'%',colors:'fold',
        rows:[25,30].map(d=>[d+'bb 對 '+openingSize(seat(d,'SB')).slice(1)+'bb',pct(seat(d,'BB-SB'),a=>a.code==='F')]),
        insight:'大盲確實多蓋了約七個百分點。這是他面對整段加注範圍的反應，沒有固定你手上的 8 和 7。評估 87s 該不該加注，還得回到上一張圖。'
      }
    },
    {
      title:'不同花的 87o 更弱，怎麼反而會加注？',
      paragraphs:[
        '同樣是 30bb。把 87s 的花色拆開，這次居然有 35% 會加到 3.5bb。先看兩手如果都補盲，87s 能賺 0.643bb，87o 只有 0.186bb。拿掉同花的機會，便宜看翻牌的價值少了一大截。',
        '那加注本身呢？87s 加注有 0.615bb，87o 只有 0.186bb。87s 兩種打法都比較賺，只是跟自己原本能賺到的錢比，加注得放棄 0.028bb。87o 反而可以在兩種打法之間換來換去。'
      ],
      chart:{
        label:'30bb SB，加到 3.5bb 的 EV 減去補盲 EV',unit:'bb',
        rows:byHand(['65s','76s','87s','87o'],h=>gap('c30-SB',h,'R3.5','C')),
        insight:'連同花連張也沒有一路往上加得更多。65s 有約四分之三會加注，76s 和 87s 全部補盲。65s 加注只多賺 0.001bb，實戰不必為了這一點差距記三套比例。'
      }
    }
  ],
  transfer:'30bb 把 87s 換成更高的 T9s，也可以全部補盲嗎？',
  resolution:'T9s 在解裡全都加到 3.5bb，補盲賺 1.159bb，加注賺 1.164bb。拿 T9s 也跟著補盲，少賺 0.005bb，遠小於把 87s 直接推掉的損失。',
  rule:'小盲多一個補盲選項。先把全下和加注各自減掉補盲的收益，就能看出哪一種調整真的值得做。'
};

const afterLimp='bc80-C-R3.5';
const deepSmallBlind={
  id:'open-blind-depth',title:'40 到 100bb，小盲加注更少，怎麼反而玩得更寬？',
  tags:['開池','ChipEV','SB','BB','盲注戰','補盲','深碼'],
  ...example('SB',80,'AA',[...spots('SB',blindDeep),'c80-BB-limp',afterLimp]),
  intro:'八人等碼，前面都蓋，小盲對大盲。從 40bb 加深到 100bb，小盲沒有全下的加注從接近三成降到一成。只看這一列，會以為小盲變得非常緊。',
  question:'這些沒加注的牌，最後蓋掉了幾手？',
  feedback:'棄牌也跟著減少了。要看清楚小盲在做什麼，得把補盲加回來，再拿 AA 檢查補盲裡保留了多少強牌。',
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
        insight:'40 到 50bb 同樣加到 3.5bb，已經少了約八個百分點。60 到 100bb 尺寸也沒變，加注卻繼續減少。不能只拿開得更大來解釋。'
      }
    },
    {
      title:'補盲和加注合起來，小盲總共玩多少牌？',
      paragraphs:[
        '把所有沒蓋的牌加起來。這幾個深度幾乎沒有直接推，剩下就是加注和補盲。以 100bb 為例，約 78% 補盲，加上約 10% 開到 4bb，小盲只放棄約八分之一。',
        '補盲只多付 0.5bb，大盲過牌就能看一個 3bb 的底池，但他也可以再加注。要知道小盲能不能拿很多弱牌補進來，就得查大盲加注時，小盲還拿得出哪些強牌。'
      ],
      chart:{
        label:'前面都蓋，小盲選擇入池的總比例',unit:'%',
        rows:byDepth(blindDeep,d=>pct(seat(d,'SB'),a=>a.code!=='F')),
        insight:'40 到 100bb，整體入池增加約六個百分點。少掉的加注加上新進來的牌，讓補盲從約 53% 增到 78%。看小盲鬆緊，先看他蓋掉多少。'
      }
    },
    {
      title:'補盲多了這麼多，裡面還有 AA 嗎？',
      paragraphs:[
        '固定拿 AA，這次看拿到這手牌以後，多少比例先補盲。40bb 每次都加注。到了 80bb，六組 AA 裡相當於三組多已經在補盲範圍裡。',
        '換回小盲自己的決定。40bb 加到 3.5bb 比補盲多賺 0.186bb，80bb 加到 4bb 卻只多 0.001bb。兩條路能賺到差不多的錢，關鍵在補盲以後還能做什麼。'
      ],
      chart:{
        label:'小盲已經拿到 AA，先補盲的比例',unit:'%',colors:'call',
        rows:byDepth(blindDeep,d=>pct(seat(d,'SB'),call,'AA')),
        insight:'100bb 拿 AA 約七成補盲。分母是全部六組 AA，換算起來約四組。大盲看見一次補盲，仍然會碰到許多其他牌，不能把這個七成當成對方拿 AA 的機率。'
      }
    },
    {
      title:'80bb 補盲後，大盲加到 3.5bb，AA 怎麼收錢？',
      paragraphs:[
        '小盲補盲，大盲有約 59% 過牌，約 36% 加到 3.5bb。現在只看後一種。小盲已經放了 1bb，可以再補 2.5bb 平跟，也可以加到 11bb、18bb，或直接推。把平跟當作零。',
        '這條線的 AA 約 84% 加到 11bb，其餘加到 18bb。假設加到 11bb 被跟，底池有 23bb，雙方各剩 69bb，正好還有三個底池的後手。先花半個大盲補進來，一樣能在翻牌前把底池做大。'
      ],
      chart:{
        label:'80bb 小盲補盲遇到 3.5bb，AA 再加注比平跟多賺多少',unit:'bb',
        colors:['raise','raise','jam'],
        rows:[['加到 11bb','R11'],['加到 18bb','R18'],['全下','RAI']].map(([name,code])=>
          [name,gap(afterLimp,'AA',code,'C')]),
        insight:'兩個非全下尺寸都比平跟多賺約 2.77bb，直接推卻輸給平跟。想把底池打大，還要留一個大盲願意拿較差手牌繼續的價格。'
      }
    }
  ],
  transfer:'看到大盲加到 3.5bb，AA 再加注有這麼大的好處，能推論 80bb 拿 AA 應該每次補盲嗎？',
  resolution:'還有約六成大盲直接過牌，這時你只能從 3bb 的底池開始收錢。把所有分支算回去，補盲賺 9.345bb，直接開到 4bb 賺 9.346bb。只挑對方配合加注的牌局，會高估補盲的收益。',
  rule:'看小盲先把補盲和加注合起來，再追一條大盲反擊的路徑。評估要不要先補盲時，記得把他直接過牌的那些局也算回去。'
};

export const openingCourse=[firstShove,rareRaise,earlyShift,jackTen,cutoffSize,middleDepth,buttonDepth,completeOrJam,deepSmallBlind];
