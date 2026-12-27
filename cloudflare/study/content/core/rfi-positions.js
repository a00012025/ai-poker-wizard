import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {openingID} from '../../opening-book.js';
import {rate,comboWeight} from '../../third-weights.js';
import {round,open,byDepth,byHand,ladder,raise,size,openRate,openEV,callEV,equity,example} from './rfi-evidence.js';

const earlyDepths=[20,25,30,35,40];
const early={
  title:'從 UTG 到 UTG+1，87s 怎麼突然每次都開？',
  aim:'分清楚開池頻率和開池的利潤，再算同花連張遇上兩種 3bet 能不能跟',
  tags:['UTG','UTG+1','LJ','同花連張','3bet'],
  ...example('UTG+1',30,'87s',['c30-UTG','c30-LJ','d30-UTG-UTG+1-2',
    'd30-UTG+1-BTN-2','d30-UTG+1-BTN-3','c30-BB-UTG+1','d30-UTG+1-BB-3',...ladder('UTG+1',earlyDepths)]),
  focusByNode:{'d30-UTG+1-BTN-2':'KTo','c30-BB-UTG+1':'AQo'},
  intro:'8 人桌，每人 30bb。UTG 蓋牌，輪到你在 UTG+1 拿 8♠️7♠️。上一手換你坐 UTG，這手牌幾乎都要蓋。現在只少一家，開到 2.1bb 就很賺嗎？',
  question:'同樣往後移一個位置，頻率和 EV 各變了多少？',
  feedback:'87s 的開池頻率從 3% 跳到 100%。到了 UTG+1，這手牌每次開池只比棄牌多賺 0.002bb。頻率差了 97 個百分點，開池和棄牌的 EV 仍幾乎打平。',
  sections:[
    {
      title:'先把 87s 放回整個開池範圍',
      paragraphs:[
        'UTG 開 19.02%，UTG+1 開 21.93%。兩個數字的分母都包含輪到這個位置時可能拿到的所有手牌。多了 2.91%，換成 1,326 種兩張底牌的組合，大約多開 39 組。',
        '接著把分母改成拿到 87s 的情況。四種花色各有一組，開池頻率從幾乎 0% 變成 100%，換算到整個範圍只多開約四組。就算範圍圖上一整格都變了，對整體開池範圍的影響仍可能很小。',
        '再往後移到 LJ。87s 在 UTG、UTG+1、LJ 開池比棄牌多賺的 EV 依序是 0、0.002、0.046bb。第一步頻率變最多，第二步頻率沒變，利潤反而增加更多。'
      ],
      chart:chart('30bb，拿到 87s 有多常開到 2.1bb？',()=>['UTG','UTG+1','LJ'].map(s=>[s,openRate(open(30,s),'87s')]),
        'UTG 跟 UTG+1 都在開池和棄牌的交界。到了 LJ，繼續全開的理由才明顯多了一點。','raise'),
      depthTrack:true
    },
    {
      title:'如果 UTG 先開了，還是那手 87s',
      paragraphs:[
        'UTG 若開到 2.1bb，輪到 UTG+1，有 4.35% 的牌跟注、5.14% 再加注，其餘幾乎都蓋。換句話說，坐 UTG 開池時，光是緊鄰的這一家，每十次就大約有一次會留下來，而且翻後有位置。',
        '現在換你坐 UTG+1。前面都棄牌時，你投入 2.1bb 有機會直接收下 2.5bb。前面已經開池時，你一樣投入 2.1bb，卻不可能直接拿下底池；UTG 還在牌局裡，後面六家也都能再加注。投入相同，換到的機會差很多。',
        '再看 87o。順子的可能性還在，但要湊出同花，至少得有四張公共牌跟某一張底牌同花色。少了兩張底牌一起聽同花的機會，連前面蓋到你都不值得開。'
      ],
      chart:chart('UTG+1 投入 2.1bb 開池或跟注，相對棄牌的 EV',()=>[
        ['87s 開池',openEV('c30-UTG+1','87s')],['87s 跟注',callEV('d30-UTG-UTG+1-2','87s')],['87o 開池',openEV('c30-UTG+1','87o')]
      ],'把 87s 少開幾次，代價很小。有人開了還跟，或把範圍放寬到 87o，付出的代價就大得多。',null,'bb')
    },
    {
      title:'開完有人再加注，先算需要補多少',
      paragraphs:[
        '回到 UTG+1 開 2.1bb，BTN 再加注到 6.3bb，其他人都蓋了。大盲算第一注，開池算第二注，這次再加注就叫 3bet。底池有 10.9bb，你補 4.2bb，最後會有 15.1bb。假設兩家從此都過牌到攤牌，打平要拿回 4.2 ÷ 15.1，約 27.8%。',
        '換成 BB 加到 8.2bb，你得補 6.1bb 去爭 17.9bb，打平提高到 34.1%。對手換了，拿哪些牌再加注也會換。先移除跟你底牌衝突的組合，再按他拿每手牌加注的頻率，估計發完五張公共牌平均能分到多少比例的底池。這個比例就叫權益（equity）。',
        '87s 對兩個加注範圍的攤牌權益都在三分之一附近。面對 BTN，假設過牌到底仍有一些利潤；面對 BB，光看攤牌就已經很接近打平。接下來要問的是，翻後真的能不再投入籌碼就看到河牌嗎？'
      ],
      chart:chart('87s 對上各自的 3bet 範圍，估計權益和打平門檻',()=>[
        ['對 BTN',equity('d30-UTG+1-BTN-2','87s','R6.3')],['BTN 門檻',round(420/(nodes['d30-UTG+1-BTN-3'].pot+4.2))],
        ['對 BB',equity('c30-BB-UTG+1','87s','R8.2')],['BB 門檻',round(610/(nodes['d30-UTG+1-BB-3'].pot+6.1))]
      ],'權益以單挑發完五張公共牌的模擬估算，平手時雙方各分一半底池；沒有推算前面棄牌玩家的底牌。這裡先單獨看跟注成本。')
    },
    {
      title:'換成 ATo，攤牌更常贏，為什麼反而蓋？',
      paragraphs:[
        '面對 BTN 加到 6.3bb，ATo 的估計權益有 42.06%，比 87s 高了將近 9%。可是 solver 用 87s 跟，ATo 蓋。兩手牌在翻後遇到下注時，有哪些不同？',
        '假設翻牌是 A♠️8🔷2☘️。ATo 對 BTN 拿來加注的 KTo 已經領先很多，但 KTo 願意跟注幾街？碰到同樣會加注的 AK，你也中頂對，卻可能一路跟注，輸給更大的踢腳。這樣一來，贏的時候可能只贏小底池，輸的時候卻要輸掉好幾注。',
        '換成 8♠️7♠️ 遇到 6♠️5♠️2☘️。現在只有八高，卻有雙頭順聽牌和同花聽牌，對手下注還有跟注甚至加注的空間。這兩個牌面只用來說明翻後的選擇，所有牌面和後續下注合起來的結果，要回到翻前的 EV 看。'
      ],
      chart:chart('UTG+1 面對 3bet，跟注比現在蓋牌多賺多少？',()=>[
        ['BTN · 87s',callEV('d30-UTG+1-BTN-3','87s')],['BTN · ATo',callEV('d30-UTG+1-BTN-3','ATo')],
        ['BB · 87s',callEV('d30-UTG+1-BB-3','87s')],['BB · ATo',callEV('d30-UTG+1-BB-3','ATo')]
      ],'對 BB 雖然有位置，87s 仍負擔不起這個價格。ATo 在這裡跟注或棄牌的 EV 接近。每一列都扣掉當下棄牌的 EV，先前投入的 2.1bb 不用再扣一次。',null,'bb')
    },
    {
      title:'少五個大盲，需要重背一張表嗎？',
      paragraphs:[
        '再回到 UTG 已經棄牌的情況。只改全桌碼量，UTG+1 的 87s 在 25bb 只開 37%，30bb 全開，35bb 又退回 86.5%。如果靠顏色記範圍，這三格看起來需要三套打法。',
        '把同一排換成開池相對棄牌的 EV。20bb 時少賺 0.013bb，25 到 40bb 幾乎都打平。這麼小的差距可能受求解收斂和四捨五入影響。這組解在 20bb 開 2bb、25 和 30bb 開 2.1bb、35bb 開 2.2bb、40bb 開 2.3bb，尺寸也一起變了。'
      ],
      chart:chart('UTG+1 的 87s，各碼量開池相對棄牌的 EV',()=>byDepth(earlyDepths,d=>openEV(open(d,'UTG+1'),'87s')),
        '這手牌可以幫你找出同花連張的邊界。實戰更該分清楚的，是前面有人開了，或後面加得更大時還要不要跟。',null,'bb')
    }
  ],
  transfer:'30bb 換成 76s，棄牌到你。UTG、UTG+1、LJ、HJ，哪裡開始有比較明確的開池利潤？',
  resolution:'UTG 開池少賺 0.03bb。UTG+1 開三成，LJ 開了將近八成，兩邊都還在打平附近。到了 HJ，開池才多賺 0.048bb。每次往後移，少了一家可能在你後面跟注或加注的人。',
  rule:'先用頻率找邊界，再用 EV 判斷哪種錯誤比較嚴重。開池以後遇到 3bet，先算還要補多少，再看這手牌翻後能怎麼繼續。'
};

const middleDepths=[20,30,50,80,100];
const middle={
  title:'LJ 到 HJ，K9o 有一張 K，為什麼 JTo 先進範圍？',
  aim:'從後位跟注和加注的組合，拆開高張、阻擋效應和連張各自的價值',
  tags:['LJ','HJ','不同花','阻擋效應'],
  ...example('HJ',30,'K9o',['c30-LJ','c30-CO','d30-HJ-BTN-2','d30-HJ-BTN-3',
    'c30-BB-HJ','d30-HJ-BB-3',...ladder('HJ',middleDepths)]),
  focusByNode:{'d30-HJ-BTN-2':'A9o','c30-BB-HJ':'87o'},
  intro:'8 人桌 30bb，棄牌到 HJ。K♠️9🔷 跟 J♠️T🔷 都是不同花。K9o 有一張 K，可以少碰到一些 KK 和 AK。對上 BTN 或 BB 平跟的範圍，它的攤牌權益也比較高。那開池時會想先選哪一手？',
  question:'先回到前一個位置 LJ，哪一手已經快要全開了？',
  feedback:'LJ 開 JTo 約九成，K9o 全部棄牌。到 HJ 才開始常見 K9o，JTo 早就全開了。先拿後面的對手檢查一下，K 的兩個好處各有多大。',
  sections:[
    {
      title:'往後移一個位置，多開的牌從哪裡來？',
      paragraphs:[
        'LJ 開到 2.1bb 的範圍占 25.34%，到了 HJ 是 29.58%。多了約 56 組牌。如果一手牌在 LJ 好不容易夠開，到了 HJ 它還能多貢獻幾組？',
        '以 JTo 來說，四張 J 各可以配三張不同花色的 T，共十二組。LJ 已經開了約 10.85 組，到 HJ 最多就再加 1.15 組。K9o 在 LJ 原本一組都沒開，到了 HJ 開 63.6%，一次多了約 7.63 組。',
        '所以要學 HJ 多玩哪些牌，可以從 K9o 這些剛進來的牌找。要決定手上哪一手更值得開，得看開下去能多賺多少。'
      ],
      chart:chart('30bb，開到 2.1bb 相對棄牌的 EV',()=>['LJ','HJ'].flatMap(s=>['JTo','K9o'].map(h=>[s+' · '+h,openEV(open(30,s),h)])),
        '兩個位置的順序都一樣。到了 HJ，JTo 已經高過打平線，K9o 才剛碰到。',null,'bb'),
      depthTrack:true
    },
    {
      title:'先發完五張看看，K high 有沒有用？',
      paragraphs:[
        '固定 HJ 開到 2.1bb。CO 棄牌以後，BTN 願意平跟的牌約占 19.63%。如果棄牌到 BB，他只需要補 1.1bb，平跟的牌多到 64.79%。同樣是被跟，兩家願意留下來的牌強度差很多。',
        '固定你手上的牌，移除對手不可能再拿到的組合，依照他平跟的比重，估算兩家不再下注、一路發到河牌的平均權益。這裡把 BTN 當作單一對手看，還沒算到兩盲後續的行動。',
        '例如 BB 用 87o 平跟，公共牌跑出 Q、6、5、3、2，大家都沒做成同花。K9o 的 K high 可以贏。問題是碰到下注時，K high 能在翻牌、轉牌、河牌一路跟到底嗎？'
      ],
      chart:chart('HJ 的手牌對上各家的平跟範圍，單挑估計權益',()=>['BTN','BB'].flatMap(s=>['JTo','K9o'].map(h=>
        [s+' · '+h,equity(s==='BTN'?'d30-HJ-BTN-2':'c30-BB-HJ',h,'C')])),
        'K9o 對兩家都領先 JTo。光看平跟以後直接攤牌，解釋不了 JTo 開池比較賺的原因。')
    },
    {
      title:'擋掉 KK，還要看對手拿什麼牌再加注',
      paragraphs:[
        '拿著一張 K，KK 從六組減到三組，AK 從十六組減到十二組。這叫阻擋效應。可是你手裡的 J 和 T 也有用，能擋到 JJ、TT，還有拿來混合加注的 KJo、ATo。',
        '把兩家各自會 3bet 的牌加總，全下也算進去。每一手先扣掉跟你手牌衝突的花色，再乘上對手用這手牌加注的頻率。這樣可以估計手上拿 K9o 跟 JTo，對手實際少了幾組牌能加注。',
        '對 BTN，兩手相差約一組。對 BB，差了五組半左右。已知手上兩張牌，對手還有 1,225 組可能，五組半換成機會不到 0.5%。擋到強牌確實有幫助，靠這個理由還分不出誰該先開。'
      ],
      chart:chart('HJ 拿下列手牌時，對手約有幾組牌會 3bet？',()=>['BTN','BB'].flatMap(s=>['JTo','K9o'].map(h=>{
        const n=nodes[s==='BTN'?'d30-HJ-BTN-2':'c30-BB-HJ'];
        return [s+' · '+h,round(opposition(n,h).reduce((v,g)=>g.code.startsWith('R')?v+g.weight:v,0))];
      })),'這是單獨看一家的估計，保留原本的加注頻率，沒有重建前面玩家的棄牌。兩家加注組數不能直接相加當作全桌機率。',null,' 組')
    },
    {
      title:'翻後有多少機會把牌打下去？',
      paragraphs:[
        'JTo 要用上兩張底牌，翻牌直接做成順子，可以等 AKQ、KQ9、Q98、987 四種點數組合。K9o 只剩 QJT 一種，碰到 AK 還輸更大的順子。每種點數都有 4 × 4 × 4 種花色，放進五十張未知牌能發出的 19,600 種翻牌，兩手直接成順的機會約為 1.31% 和 0.33%。',
        '真正比較常遇到的是還差一張。比如 9♠️8🔷2☘️，JTo 看到四張 Q 和四張 7 都能成順。K9o 雖然暫時有頂對，但如果 BTN 拿著常常會平跟的 A9o，兩家一起中 9，K9o 還得擔心踢腳。',
        '把底牌換成同花，再看遇到 BTN 加到 6.3bb 時，HJ 補 4.2bb 的結果。這條線看得出多一種聽牌機會有多少價值。前面舉的幾種翻牌只用來推演，無法把開池 EV 的差額都算在某一種聽牌上。'
      ],
      chart:chart('HJ 面對 BTN 3bet，跟注比棄牌多賺多少？',()=>byHand(['JTo','JTs','K9o','K9s'],h=>callEV('d30-HJ-BTN-3',h)),
        'JTo 和 K9o 遇到這個加注都蓋，所以這一條線兩手都損失原來的開池。換成 JTs 和 K9s 就都能跟。',null,'bb')
    },
    {
      title:'K9o 大概要坐到哪裡才好開？',
      paragraphs:[
        '同樣是 30bb，往後再移到 CO，K9o 跟 JTo 都已經全開，分別賺 0.053bb、0.188bb。這時候用 K9o 開池，少了一家可能在後面跟進來，讓你翻後先說話的人。',
        '固定 HJ 換碼量又如何？20bb 的 K9o 還嫌鬆，30 跟 50bb 都在混合，80 到 100bb 卻又退出去。深碼遇到一手也中頂對、踢腳更大的牌，能輸掉的籌碼更多。這裡開池尺寸跟著碼量變，不能把全部差額都歸給踢腳。'
      ],
      chart:chart('HJ 拿 K9o，開池相對棄牌的 EV',()=>byDepth(middleDepths,d=>openEV(open(d,'HJ'),'K9o')),
        '30 和 50bb 的 K9o 開池 EV 都接近打平。拿 JTo 做對照，這五個碼量 HJ 都開九成以上。',null,'bb')
    }
  ],
  transfer:'HJ 開池只剩 BB 加到 8.2bb，還能照 BTN 加到 6.3bb 時的排序，說 JTs 一定比 K9s 更適合跟嗎？',
  resolution:'兩手都跟。這次 K9s 跟注比棄牌多賺 0.567bb，JTs 多賺 0.353bb，順序對調了。換人加注以後，對手的範圍、價格和翻後位置都變了。兩手能成幾種順子卻完全沒變。',
  rule:'中位開池拿不同花牌，先檢查高張能贏誰的弱踢腳，再想沒中對時靠什麼繼續。想把阻擋牌算進去，記得連對手會用來反擊的其他牌一起算。'
};

// Multiply the public frequencies along one line. No card-removal correction
// across seats: these are deliberately first estimates, not the EV calculation.
function blindPath(seat,action){
  const line=seat==='CO'?['d30-CO-BTN-2','d30-CO-SB-2']:['d30-BTN-SB-2'];
  const prob=(id,code)=>nodes[id].actions.find(a=>a.code===code).freq;
  const throughSB=line.reduce((p,id)=>p*prob(id,'F'),1);
  return round(100*throughSB*prob('c30-BB-'+seat,action));
}

const lateDepths=[20,25,30,50,100];
const late={
  title:'CO 換到 BTN，多開的牌靠什麼獲利？',
  aim:'算一次直接偷到盲注和單挑大盲的機會，再用 T8o 追蹤誰留下來看翻牌',
  tags:['CO','BTN','BB','偷盲','位置'],
  ...example('BTN',30,'T8o',['c30-CO','d30-CO-BTN-2','d30-CO-SB-2','c30-BB-CO',
    'd30-BTN-SB-2','c30-BB-BTN','c30-BTN-BB3',...ladder('BTN',lateDepths),...ladder('CO',lateDepths)]),
  focusByNode:{'d30-CO-BTN-2':'T7o','c30-BB-CO':'T7o','c30-BB-BTN':'T7o'},
  intro:'8 人桌 30bb，前面棄牌到 BTN，拿到 T♠️8🔷。你開到 2.1bb，兩個盲位如果都蓋了，馬上多 2.5bb。把自己移回 CO，身後多了一個 BTN，這筆錢有多難拿？',
  question:'BTN 可以比 CO 多開將近 12%，直接偷到盲注的機會也多這麼多嗎？',
  feedback:'把後面每一家的棄牌率乘起來粗估，兩個位置都只有一成左右。真正差很多的一條線，是前面都棄牌，剩 BB 一個人平跟。',
  sections:[
    {
      title:'先算一種只靠偷盲的打法',
      paragraphs:[
        '假設開到 2.1bb 以後，只要有人繼續，你就一定輸掉這 2.1bb。大家蓋牌贏 2.5bb，其他時候輸 2.1bb。想讓這種打法打平，後面得有 2.1 ÷（2.5＋2.1），約 45.7% 的機會全部棄牌。',
        '在這組解，CO 開 37.15%，BTN 開 48.84%。前面的 45.7% 算的是開了以後希望幾次沒人跟，這兩個數字則是拿到什麼牌會開。分母不同，要分開看。',
        '拿 T8o 來看，CO 蓋，BTN 開。先把它和 T8s 放在一起。兩手都能靠一對或順子贏，T8s 被跟以後多了兩張底牌一起做成同花的可能，在 CO 已經有明顯的利潤。'
      ],
      chart:chart('30bb，開到 2.1bb 相對棄牌的 EV',()=>['CO','BTN'].flatMap(s=>['T8o','T8s'].map(h=>[s+' · '+h,openEV(open(30,s),h)])),
        '只換位置，T8o 從少賺 0.034bb 變成多賺 0.04bb。這個變化剛好跨過打平線。',null,'bb'),
      depthTrack:true
    },
    {
      title:'把後面的人一個一個翻過來',
      paragraphs:[
        'CO 開了，BTN 蓋 73.48%。剩下兩盲，SB 蓋 72.55%。輪到 BB 結束行動，最後只蓋 20.37%。沿路相乘，三家全部棄牌的機會約 10.86%。',
        '改成 BTN 開，SB 蓋 70.73%，BB 只蓋 15.5%。少了要通過的一家，兩盲也願意守得更寬。把前面幾步保留，最後一步從 BB 蓋牌改成 BB 跟注，會看到完全不同的結果。',
        'BTN 每開十次，光是只剩 BB 平跟，就可能遇到四、五次。這時翻牌後 BB 先行動，你能先看到他的選擇，再決定要不要下注、讓底池繼續變大。'
      ],
      chart:chart('每開一次池，直接贏和只剩 BB 平跟各占多少？',()=>[
        ['CO 偷盲',blindPath('CO','F')],['BTN 偷盲',blindPath('BTN','F')],
        ['CO 對 BB',blindPath('CO','C')],['BTN 對 BB',blindPath('BTN','C')]
      ],'前兩列指開池方身後全部棄牌。用沿途的整體頻率相乘，忽略暗牌間的關聯，只能估量級。這四列分屬兩個位置，也沒列出再加注等分支。',['fold','fold','call','call'])
    },
    {
      title:'中了頂對，哪些牌會跟注？',
      paragraphs:[
        '回到 CO。假設破例開了 T8o，BTN 平跟。看看他用哪些 Tx 跟，ATo、KTo、QTo 幾乎全在，JTo 也跟了 99%。換成 T7o 和 T6o，兩手都沒有。碰到 T❤️5♠️2☘️，同樣中一張 T，你想贏的那幾手牌還在嗎？',
        '如果 BTN 和 SB 蓋，輪到 BB，答案就不同了。BB 面對 CO 會跟全部的 T7o 和約七成三的 T6o。再換成你在 BTN 開，BB 也跟了八成以上的 T7o 和 T6o。這次確實有比較差的踢腳願意進來。',
        '同樣拿 T8o，對上兩家的差距很大。更重要的是，CO 被 BTN 跟，就算兩盲都不玩，翻牌後也得先行動。輪到 BTN 開池，可能在後面拿位置對付你的人已經一個都沒有了。'
      ],
      chart:chart('T8o 如果單挑這一家的平跟範圍，估計攤牌權益',()=>[
        ['CO 對 BTN',equity('d30-CO-BTN-2','T8o','C')],['CO 對 BB',equity('c30-BB-CO','T8o','C')],['BTN 對 BB',equity('c30-BB-BTN','T8o','C')]
      ],'拿原本的平跟範圍，扣掉跟 T8o 衝突的組合，單挑發完五張。CO 實際會蓋 T8o，這兩列是用來比較對手的假設，沒有重算 CO 放寬之後別人怎麼調整。')
    },
    {
      title:'位置好，遇到 3bet 還要補嗎？',
      paragraphs:[
        'BTN 開到 2.1bb，SB 蓋牌。BB 除了平跟，還會拿 7.02% 的牌加到 8.2bb，另外推 11.62%。這兩種加注都會讓你有位置的好處縮水。推進去，連翻後的決定都沒有了。',
        '先看加到 8.2bb。BTN 要補 6.1bb，跟完底池 17.9bb，兩邊各剩 21.8bb。換成 BB 只平跟，底池才 5.7bb，兩邊還有 27.9bb。前一種情況，對方只需一兩次下注就能逼你拿全部籌碼做決定。',
        '有趣的是，T7o 剩下的 19% 全拿來加到 8.2bb。抓到他會用更差的 T 加注，就能跟嗎？別忘了 AA、KK、QQ 十八組都用這個尺寸。T8o 對整段加注範圍的估計權益有 35.77%，略高於過牌到底需要的 34.08%，卻很難把這些權益都拿回來。'
      ],
      chart:chart('BB 加到 8.2bb，BTN 補 6.1bb 相對於棄牌的 EV',()=>byHand(['T8o','T8s'],h=>callEV('c30-BTN-BB3',h)),
        '兩手都可以開。到了這一步 T8s 能跟，T8o 應該蓋。一次跟錯 T8o 少賺的 EV，超過二十次拿到它開池的平均利潤。',null,'bb')
    },
    {
      title:'如果兩盲很常跟，少開哪些牌？',
      paragraphs:[
        '先看 BB 多跟的牌原本會怎麼行動。BB 把原本會棄牌的弱 T 改成跟注，你少了直接贏 2.5bb 的機會，卻多了中頂對時贏過它的機會。兩種結果要一起算。若他把原本要全下的強牌改成平跟，又是另一種調整。',
        '碼量也會改變這筆帳。20bb 的 BTN，T8o 開到 2bb 只混了 37.5%，直接推比棄牌少賺 0.646bb。到了 50 和 100bb，開到 2.3bb 仍然有利潤。籌碼愈深，有位置時選擇過牌、下注或再加注的空間愈大。'
      ],
      chart:chart('BTN 拿 T8o，各碼量開池比蓋牌多賺多少？',()=>byDepth(lateDepths,d=>openEV(open(d,'BTN'),'T8o')),
        '20 和 25bb 接近打平，拿它當作觀察兩盲反應的起點。這些數字來自各碼量原本的策略，無法直接讀出對手多跟以後的新 EV。',null,'bb')
    }
  ],
  transfer:'同桌 30bb，A2o 有 A 可以擋到 AA 和 AK。從 BTN 提前到 CO，會比 T8o 更容易留下來嗎？',
  resolution:'A2o 在 BTN 開池只多賺 0.001bb，回到 CO 會少賺 0.137bb。T8o 在 CO 只少賺 0.034bb。當後面還有 BTN，弱 A 中了頂對能贏哪些跟注牌，跟擋掉幾組 AK 一樣值得先想。',
  rule:'後位多開一手牌以前，試著說出最常遇到的跟注方、他願意留下的弱牌，以及碰到什麼加注就要放棄。只看兩盲平常守得多不多，容易把平跟和推回來混在一起。'
};

function offsuitCombos(id){
  const n=nodes[id],index=n.actions.findIndex(raise);
  return round(Object.entries(n.hands).reduce((total,[h,row])=>
    h.endsWith('o')?total+comboWeight(h,row,index):total,0));
}

const deepDepths=[40,50,60,80,100];
const deep={
  title:'40bb 加深到 100bb，UTG 收緊，BTN 卻開更寬',
  aim:'固定開池尺寸，找出深碼增減的牌，再比較兩種口袋對的隱含賠率',
  tags:['深碼','UTG','CO','BTN','口袋對','SPR'],
  ...example('UTG',100,'22',[...ladder('UTG',deepDepths),...ladder('CO',deepDepths),
    ...ladder('BTN',deepDepths),...ladder('BB-BTN',deepDepths),'d40-UTG-BTN-2','d100-UTG-BTN-2',
    'br-c40-BB-BTN-RAI','br-c40-BB-BTN-R9.2','d80-BTN-BB-3','br-c100-BB-BTN-R11.5']),
  focusByNode:{'c40-BB-BTN':'77','br-c40-BB-BTN-RAI':'88'},
  intro:'8 人桌，每人 100bb。你在 UTG 拿 2♠️2🔷，考慮開到 2.3bb。籌碼這麼深，中暗三條可能贏很大。照這個邏輯，加深碼量應該會想玩更多牌。為什麼 UTG 整體反而開更少？',
  question:'把新增的牌跟被擠出去的牌分開算，哪一邊的組合多？',
  feedback:'從 40bb 到 100bb，UTG 確實多開了將近三組 22。光是少開的 ATo 卻有將近九組。再把位置換到 BTN，受到影響最大的那群牌，變化方向整個反過來。',
  sections:[
    {
      title:'先控制加注尺寸，再換位置',
      paragraphs:[
        '選 40、50、60、80、100bb 這五個深度，理由很簡單。這組解從 UTG 到 BTN 都開 2.3bb，前面底池都是 2.5bb。初始風險一樣，剩在身後、翻後還能繼續下注的籌碼不同。',
        'UTG 的比例從 19.06% 降到 16.48%，中間三步是 17.74%、17.17%、16.63%。換成 BTN，40bb 就已經開過一半。從 40bb 加到 60bb，多開了 4.41%。再加到 100bb，卻只多了 0.47%。',
        '那 CO 呢？五個碼量都在 36% 到 38% 左右。只看兩端很容易推論，位置愈後，深碼就愈該多開。CO 這個反例提醒你，從 CO 到 BTN 特別的地方，是翻後終於沒有人能坐在你後面。'
      ],
      chart:chart('一樣開 2.3bb，UTG 和 BTN 各開多少？',()=>['UTG','BTN'].flatMap(s=>
        (s==='BTN'?[40,60,100]:[40,100]).map(d=>[s+' · '+d,openRate(open(d,s))])),
        '40bb 到 100bb，UTG 少開約 2.6%，BTN 多開約 4.9%。','raise'),
      depthTrack:true
    },
    {
      title:'是哪一群牌拉開差距？',
      paragraphs:[
        '把 13×13 範圍圖分成口袋對、同花和不同花。拿到一手不同花牌有十二組，只要少開一半，就少了六組，等於拿掉完整一手口袋對。逐格乘上開池頻率再相加，才能看出影響。',
        'UTG 全部少開大約 34 組，其中不同花就少了約 26 組。同花少了約九組，口袋對反而略增一組。回到 BTN，口袋對本來就全開，新增的牌裡，不同花又占了約四十組。',
        '看一眼 UTG 開池之後，棄牌到 BTN 的情況。40bb 時 BTN 平跟 16.93%、再加注 4.41%。100bb 時平跟 18.17%、再加注 5.78%。就算 UTG 自己收緊了，身後有位置的人仍然願意多玩。'
      ],
      chart:chart('開到 2.3bb 的不同花手牌，依實際頻率換算組合數',()=>['UTG','BTN'].flatMap(s=>[40,100].map(d=>[s+' · '+d,offsuitCombos(open(d,s))])),
        '同一群不同花牌，沒位置時少開，有位置時反而多開。這裡算的是手牌組合，沒有把每格當成一票。',null,' 組')
    },
    {
      title:'UTG 拿 22 和 ATo，希望底池都打大嗎？',
      paragraphs:[
        '假設 BTN 跟，翻牌 A♠️7🔷2☘️。ATo 和 22 都很可能領先。對手只有一對 7，願意跟一街，這兩手都能拿到價值。如果你連續下了三條街，對手在河牌又推進來，哪一手還願意把底池打到 200bb？',
        '22 不但能贏普通的 Ax，連 A7 兩對也在它下面。ATo 要讓更差的一對 A 付很多錢，難度就高得多。這就是為什麼把翻後還能贏到的籌碼算進來，也就是考慮隱含賠率時，兩手牌能受惠的程度不同。',
        '換碼量看 UTG 開池，22 的頻率從 7.5%、11%、19.8%、21%，跳到 55.5%。可是每一步的開池 EV 都離棄牌不到 0.002bb。100bb 仍有四成多直接蓋，因為沒中暗三條時，這手小對子很難承受延續下注。'
      ],
      chart:chart('UTG 的 ATo，籌碼加深以後還開多少？',()=>byDepth(deepDepths,d=>openRate(open(d,'UTG'),'ATo')),
        'ATo 在 40bb 全開，多賺 0.059bb。從 50bb 開始就接近打平。跟 22 對照，兩手都混合，增減方向卻相反。','raise')
    },
    {
      title:'換成 BTN，BB 用什麼方式反擊？',
      paragraphs:[
        'BTN 開 2.3bb，SB 蓋，BB 跟。底池 6.1bb。40bb 開始，兩邊各剩 37.7bb，剩餘有效籌碼除以底池，也就是 SPR，約 6.2。100bb 開始，同一個底池，SPR 已經約 16。',
        '底池一樣大，BTN 卻可以先看 BB 怎麼行動，再決定要不要讓下一條街變貴。手上只有中對，有機會 check back。拿到暗三條，則有空間分幾次把籌碼放進去。這些選擇都建立在能看到翻牌的前提下。',
        'BB 面對 BTN，平跟從 59.23% 升到 65.37%，直接打光的機會則下降。還是要小心另一種反擊。40bb 時 BB 會拿 12.33% 加到 9.2bb。100bb 時改拿 14.95% 加到 11.5bb。'
      ],
      chart:chart('BTN 開 2.3bb，SB 蓋，BB 直接推的比例',()=>byDepth(deepDepths,d=>rate('c'+d+'-BB-BTN','RAI')),
        '在這組碼量，60bb 開始幾乎看不到直接推。翻前的小尺寸 3bet 仍會讓開池方棄掉部分範圍。','jam')
    },
    {
      title:'22 比較想打深，88 呢？',
      paragraphs:[
        '固定 BTN。22 和 88 都有兩張同點數的牌在外面。從五十張未知牌中發三張，至少來一張的機率都是 1 減去 48/50 × 47/49 × 46/48，約 11.76%，包含四條。籌碼加深，這個機率完全沒變。',
        '22 很依賴這約八次才遇到一次的機會。88 卻有不少翻牌本來就能贏，例如 7♠️5🔷3☘️。兩手在翻前也有一個很大的差別。40bb 的 BB 會把 77、33、AJo 全部推進來，這幾手剛好有兩手是比 88 小、比 22 大的口袋對。',
        '對 BB 整段全下範圍，BTN 拿 88 跟注全下比棄牌多賺 15.67bb，22 跟注全下卻少賺 7.76bb。打深到很少碰到直接推，88 少了一次很賺的跟注全下機會，22 卻少了一次要放棄開池籌碼的機會。',
        '再拿 BB 平跟的牌做檢查。40bb 和 100bb，22 對這段範圍的估計攤牌權益約 51% 和 50%，88 約 69% 和 70%。發完五張的數字幾乎沒動，開池 EV 卻往不同方向走。所有分支合起來的差額，無法只歸給中暗三條。'
      ],
      chart:chart('BTN 拿兩種口袋對，開池比棄牌多賺多少？',()=>['22','88'].flatMap(h=>[40,100].map(d=>[h+' · '+d,openEV(open(d,'BTN'),h)])),
        '22 隨深度增加多賺約 0.28bb，88 反而少賺約 0.48bb。兩手一樣都全開，88 仍然賺得多。',null,'bb',2)
    },
    {
      title:'已經夠深，看到 3bet 就可以跟進去買暗三條？',
      paragraphs:[
        '80bb 時 BTN 拿 22 開池，BB 加到 10.2bb，還要補 7.9bb。100bb 時 BB 改加到 11.5bb，要補 9.2bb。身後有更多籌碼可贏，先付的門票也變貴了。',
        '再把 40bb 放進來看。BB 只加到 9.2bb，門票更便宜，但跟完就只剩 30.8bb。偶爾翻到暗三條，就算較差的牌願意跟注全下，也不一定賺得回前面多次沒有中的成本。'
      ],
      chart:chart('BTN 拿 22 面對 BB 的 3bet，跟注相對棄牌的 EV',()=>[
        ['40bb',callEV('br-c40-BB-BTN-R9.2','22')],['80bb',callEV('d80-BTN-BB-3','22')],['100bb',callEV('br-c100-BB-BTN-R11.5','22')]
      ],'80bb 跟了 55.5%，100bb 卻只跟 34%。兩邊 EV 都差約千分之一個大盲，頻率變化不適合當作明確分界。',null,'bb')
    }
  ],
  transfer:'把 BTN 的 22 換成 76s 或 ATo。哪一手比較像 22，從 40bb 打到 100bb，開池利潤會增加？',
  resolution:'76s 從 0.217bb 升到 0.442bb。ATo 從 1.321bb 降到 1.038bb。76s 偶爾有機會做成很強的順子，同時有位置決定底池大小。ATo 中頂對已經能贏不少底池，卻未必想再投入六十個大盲。',
  rule:'遇到深碼，先找出跟注以後誰坐在後面。再問這手牌最常怎麼贏、贏的時候能向哪些較弱的牌收費，最後才算遇到加注要先付多少。'
};

const singleDepths=[26,28,30,32,38];
const singleCO=d=>openingID('single',d,'CO');
const coBooks=['c30-CO',singleCO(30)];
const bbBooks=['c30-BB-CO','ap-7979-CO-BB-R2'];

function openingChanges(){
  const [before,after]=coBooks.map(id=>nodes[id]);
  const oldRaise=before.actions.findIndex(raise),newRaise=after.actions.findIndex(raise);
  let removed=0,added=0;
  for(const [hand,row] of Object.entries(before.hands)){
    const difference=comboWeight(hand,row,oldRaise)-comboWeight(hand,after.hands[hand],newRaise);
    if(difference>0)removed+=difference;
    else added-=difference;
  }
  return [['少開',round(removed)],['多開',round(added)],['合計少了',round(removed-added)]];
}

const sizing={
  title:'CO 開 2bb 或 2.1bb，54s 和 96s 為什麼換了位置？',
  aim:'學會比較兩套解，從開池價追到大盲的平跟、全下和開池方的下一個決定',
  tags:['CO','BB','Multi Size','Single Size','開池尺寸'],
  ...example('CO',30,'54s',[singleCO(30),...bbBooks,'d30-CO-BB-3','fu-7979-CO-BB-R7.5','d30-CO-BB-3jam','fu-7979-CO-BB-RAI',
    ...singleDepths.map(singleCO),'c30-UTG','f7979-UTG','c30-BTN','f7979-BTN']),
  focusByNode:{'c30-BB-CO':'44','ap-7979-CO-BB-R2':'44','d30-CO-BB-3jam':'96s','fu-7979-CO-BB-RAI':'66'},
  intro:'8 人桌 30bb，棄牌到 CO。你拿 5♠️4♠️，平常習慣開到 2.1bb。今天打算把開池統一改成 2bb。少付 0.1bb，是不是把原本的牌都留下，再補幾手進去就好了？',
  question:'如果開池便宜了，哪一手牌反而被拿掉？',
  feedback:'在這兩套解，54s 從很少開變成全開，96s 卻從全開變成全部棄牌。先不要急著把差別歸給那 0.1bb，沿著大盲的回應往下看。',
  sections:[
    {
      title:'兩張開池表只差不到 1%，能直接互換嗎？',
      paragraphs:[
        '前面幾篇主要用 Multi Size 這套解，30bb 的 CO 開 2.1bb。換成 Single Size，同樣 30bb，CO 開 2bb。兩張表各自包含後面所有人能用哪些尺寸反擊、原本開池的人又能怎麼回應。這些選擇連在一起，就是一棵行動樹。',
        'CO 在兩套解分別開 37.15% 和 36.31%。初看只差不到 1%，約十一組。要是只從比較寬的那張表拿掉十一組，54s 和 96s 會發生什麼事？',
        '96s 四組全拿掉，還說得通。54s 原本只開 0.54 組，換成 2bb 卻要四組全開。光從原本的表裡刪牌，怎麼刪都得不到第二張表。'
      ],
      chart:chart('CO 拿同花小牌，各自有多常開池？',()=>coBooks.flatMap((id,i)=>['54s','96s'].map(h=>[h+' · '+(i?'2':'2.1'),openRate(id,h)])),
        '每一列的 2.1 和 2 是開池到幾個大盲。先固定 30bb，追完兩套解裡 CO 和 BB 怎麼打，最後再看固定開 2bb，碼量加深會有什麼變化。','raise'),
      depthTrack:true
    },
    {
      title:'兩張開池表的交集有多大？',
      paragraphs:[
        '拿 54s 算一次。四種花色各一組，開 13.5% 就相當於開了 0.54 組。兩張表都有這 0.54 組，換成 2bb 多開的是剩下的 3.46 組。',
        '把 13×13 範圍圖裡每一格都這樣算，取兩邊比較小的組合數加起來，兩張表共有 475.88 組。再把每一格多開和少開的部分分開加總。',
        '換成 2bb，光是 96s 和 K8o 就少開了快十組。反過來，J9o 從開 82% 變成幾乎全開，多了約 2.15 組。加上剛才的 54s，已經能解釋幾乎所有新增的組合。'
      ],
      chart:chart('30bb，CO 從開 2.1bb 換成開 2bb，哪些組合有變動？',openingChanges,
        '原本開 492.62 組，少開 16.74 組又多開 5.61 組，最後開 481.49 組。只比較總數，會漏掉往相反方向移動的牌。',null,' 組')
    },
    {
      title:'你少放 0.1bb，BB 跟注省了多少？',
      paragraphs:[
        '先固定 BTN 和 SB 都蓋牌。開到 2.1bb，BB 已經放了一個大盲，補 1.1bb，跟完底池 5.7bb。如果不用再下注，打平需要約 19.3% 的權益。',
        '開到 2bb，BB 補 1bb，跟完底池 5.5bb，打平需要約 18.2%。你從 2.1bb 變成 2bb，少付約 4.8%。對 BB 來說，從 1.1bb 變成 1bb，少付的比例卻有約 9.1%。',
        '現在看 BB 怎麼做。面對 2bb，棄牌率從 20.37% 降到 15.92%，平跟率多了約 5%。繼續加注的牌裡，直接全下的比例卻下降。哪些牌會因為價格改變，特別想留下來看翻牌？'
      ],
      chart:chart('CO 開池，輪到 BB 以後的平跟和全下頻率',()=>bbBooks.flatMap((id,i)=>[
        [(i?'2':'2.1')+' · 跟',rate(id,'C')],[(i?'2':'2.1')+' · 推',rate(id,'RAI')]
      ]),'兩種行動都以整個 BB 範圍為分母。除了平跟和全下，BB 對 2.1bb 還會加到 8.2bb，對 2bb 則加到 7.5bb。',['call','jam','call','jam'])
    },
    {
      title:'BB 拿 44，少推的牌都拿去平跟了嗎？',
      paragraphs:[
        '先看 CO 開 2.1bb 的 96s。兩張底牌都比 4 大，如果 BB 拿 44 平跟，翻牌出一張 9 或 6 就可能被反超。BB 直接推能讓 96s 每次都棄牌，現在就拿下底池。',
        '為了讓 96s 棄牌，需要冒這麼大的風險嗎？回頭查 CO 面對 8.2bb 的回應，96s 也會全部棄牌。現在再看 BB：44 有 14% 加到 8.2bb，其餘 86% 直接全下。',
        '換成 CO 開 2bb，BB 拿 44 有約 78% 平跟，其餘全下。平跟多了 78%，全下卻只少了約 64%。原本那 14% 的非全下 3bet 也消失了。'
      ],
      chart:chart('BB 拿 44，CO 的開池尺寸換了，怎麼分配？',()=>[
        ['2.1 · 跟',rate(bbBooks[0],'C','44')],['2.1 · 加到 8.2',rate(bbBooks[0],'R8.2','44')],
        ['2.1 · 推',rate(bbBooks[0],'RAI','44')],['2 · 跟',rate(bbBooks[1],'C','44')],['2 · 推',rate(bbBooks[1],'RAI','44')]
      ],'前三列合計 100%。後兩列也合計 100%，這次 BB 可以加到 7.5bb，但 44 一次都沒用。',['call','raise','jam','call','jam'])
    },
    {
      title:'同樣想讓兩張高牌棄牌，這次加到 7.5bb 夠嗎？',
      paragraphs:[
        '換一手兩張表都會開的 76s。CO 開 2.1bb，碰到 8.2bb 就蓋。開 2bb，碰到 7.5bb 卻有約 98% 跟注。第二種情況下，BB 加完常常還是得拿 44 在沒位置的情況下打翻後。要讓 76s 棄牌，這次得直接推。',
        '再把每個加注的 EV 減掉平跟的 EV。面對 2.1bb，加到 8.2bb 和推都比平跟多賺約 0.14bb。面對 2bb，平跟只要補 1bb，加到 7.5bb 反而比平跟少賺約 0.15bb。',
        '那為什麼 77 兩次都幾乎全部直接推？看 CO 拿 66，兩套解都會跟注全下。BB 拿 77 可以讓小一級的對子跟注全下，拿 44 卻是自己被更大的對子跟注全下。就算面對 2bb，77 推仍比平跟多賺約 0.44bb。'
      ],
      chart:chart('BB 拿 44，改用兩種尺寸加注，各比平跟多賺多少？',()=>bbBooks.flatMap((id,i)=>[
        [(i?'2 · 加到 7.5':'2.1 · 加到 8.2'),gap(id,'44',size(id),'C')],
        [(i?'2':'2.1')+' · 推',gap(id,'44','RAI','C')]
      ]),'對 2.1bb，兩種加注只差 0.001bb。對 2bb，推跟平跟只差約 0.004bb。這種差距可能受收斂誤差影響，值得記的是哪個選項明顯落後。',['raise','jam','raise','jam'],'bb')
    },
    {
      title:'54s 能開，是因為遇到再加注能跟嗎？',
      paragraphs:[
        '回到 CO 的 54s。BB 加到 8.2bb 要補 6.1bb，改成加到 7.5bb，只要補 5.5bb。假設跟了就直接看完五張，兩次分別需要約 34.1% 和 33.3% 權益。',
        '拿 BB 各自的加注範圍，扣掉衝突牌後估算，54s 的單挑攤牌權益都在 35% 左右。跟完還要打翻後，這個價格到底能不能跟？',
        '兩個結果都低於棄牌。特別是開 2bb 的那一組，54s 幾乎每次開，遇到 7.5bb 又幾乎每次蓋。這手牌開池的利潤得從其他結果找，例如直接拿走底池、被較弱的範圍平跟，或減少碰到全下的次數。'
      ],
      chart:chart('CO 拿 54s，面對 BB 的 3bet，跟注相對棄牌的 EV',()=>[
        ['到 8.2bb',callEV('d30-CO-BB-3','54s')],['到 7.5bb',callEV('fu-7979-CO-BB-R7.5','54s')]
      ],'在開到 2bb 的解，跟錯一次 3bet 約少賺 0.092bb，差不多抵掉四次拿 54s 開池的預期收益。',null,'bb')
    },
    {
      title:'同樣是同花牌，低一點的連張有什麼好處？',
      paragraphs:[
        '54s 兩張底牌一起用，可以做成 A 到 5、2 到 6、3 到 7、4 到 8 四種順子。96s 則只有 5 到 9 和 6 到 T 兩種。96s 也有好處。對 BB 平跟的範圍，配到 9 比配到 5 更有機會直接領先。',
        '以 2bb 這套解估算，對 BB 平跟的牌，96s 單挑攤牌權益約 46.8%，54s 只有約 41.4%。不過 96s 在這套解會蓋，這個比較只是假設用它去打同一段範圍。能不能把聽牌打到河牌、做成大牌還能向哪些較弱的牌收費，都沒算在這裡。',
        '最後用相鄰碼量驗證。固定開 2bb，26bb 的 54s 還是虧的，28bb 接近打平，30bb 以後才逐漸拉開。96s 到 32bb 還很少開，38bb 已經開了約四分之三，EV 仍跟蓋牌差不到 0.001bb。'
      ],
      chart:chart('固定 Single Size，CO 的 54s 開到 2bb，相對棄牌的 EV',()=>byDepth(singleDepths,d=>openEV(singleCO(d),'54s')),
        '30bb 時，另一套解的 54s 和 96s 開池 EV 分別只差棄牌 −0.001bb 和 +0.001bb。截一個深度的顏色，很容易把接近打平的選擇看得太重。',null,'bb')
    }
  ],
  transfer:'如果把 30bb 的開池尺寸都改成 2bb，UTG 和 BTN 的範圍會一起變寬嗎？',
  resolution:'這兩套解裡，UTG 從 19.02% 變成 18.6%，BTN 從 48.84% 變成 48.7%。跟 CO 一樣都略窄。這個比較同時換了後面的加注尺寸和範圍。想單獨測出少開 0.1bb 的效果，還要固定其他條件再求解。',
  rule:'練習時選定一套開池尺寸，連同後面的回應一起學。切換解的時候，先看 BB 補多少、怎麼反擊，再拿原本範圍邊緣的牌檢查一次。'
};

export const byPosition={early,middle,late,deep,sizing};
