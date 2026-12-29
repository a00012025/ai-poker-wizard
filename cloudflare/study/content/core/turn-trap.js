import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {replyEquity} from '../../reply-equity.js';
import {margin,percent} from './turn-measures.js';
import {dealLesson} from '../../lesson-study.js';

const [button,lojack]=['BTN','LJ'].map(p=>'c30-'+p+'-Ks7d2h-X-vs-R1p15-vs-R3p8-C-9c');
const facing=k=>k+'-X-vs-R7p3';
const jam=k=>facing(k)+'-vs-RAI';
const decision=facing(button);
const kings=['KQo','KJo','K9o','K7o'];
const fixed=['KhQd','KhJd','Kh9d','Kh7s'];
const hands=['K❤️Q🔷','K❤️J🔷','K❤️9🔷','K❤️7♠️'];
const rows=f=>kings.map((h,i)=>[h,f(h,i)]);
const lines=[button,lojack].flatMap(k=>[k,k+'-X',facing(k),jam(k)]);

const trap=dealLesson(button,'KhJd',lines.slice(1),{
  id:'core-turn-raise-trap',topic:'turn_xrc',title:'一對想推，兩對怎麼反而只跟？',
  tags:['Chip EV','30bb','BTN','BB','LJ','過牌加注','兩對','慢打'],
  aim:'先算大盲過牌後還剩幾組 KJ 和 K9，再看 BTN 拿哪些牌跟注全下',
  intro:'30bb，BTN 開到 2.1bb，大盲跟。翻牌 K♠️7🔷2❤️，你在大盲過牌。BTN 打 1.15bb，你加到 3.8bb，他跟。轉牌 9☘️，底池 13.3bb，兩家各剩 24.1bb。先看你拿 K❤️J🔷 的頂對，再把 J🔷 換成 9🔷，看看中了兩對還想不想繼續打。',
  question:'轉牌是 9☘️。底池 13.3bb，你們都剩 24.1bb。拿 K❤️J🔷，你想不想繼續打？如果把手上的 J 換成 9，現在中了兩對呢？',
  feedback:'先把這兩手牌拆開。拿 KJ，對方的 AQ 要是免費看到一張 A，就有辦法反超。換成 K9，同一張 A 反而可能幫你在河牌多拿一些價值。',
  sections:[
    {
      title:'先看這張 9 改變了什麼',
      paragraphs:[
        '發到轉牌，桌上四種花色各一張。只剩一張牌要發，雙方都不可能成花。拿 KJ，對上現在還沒有一對的牌，除了怕一張 A，還有哪些河牌要擔心？',
        '例如 BTN 拿 JT。轉牌多了一張 9，現在有兩處能補順。7、9、T、J 中間缺一張 8，9、T、J、K 中間缺一張 Q，這就是雙卡順。大盲過牌後，BTN 可以 check back，免費看河牌，也可以下注半詐唬，試著讓一些目前領先 JT 的牌棄牌。',
        '大盲拿一對 K 配 Q 或 J，多半會先打。剛中兩對的 K9o 卻有九成會過牌。翻牌就中兩對的 K7o，過牌頻率還更高。'
      ],
      chart:chart('大盲先過牌的比例',()=>rows(h=>pct(button,a=>a.code==='X',h)),
        '四手都是 K 開頭。兩手頂對大多會下注，兩手兩對卻經常把下注的機會留給 BTN。','call')
    },
    {
      title:'如果兩種牌都過了，現在各剩幾組？',
      paragraphs:[
        '大盲過牌，BTN 往 13.3bb 的底池下注 7.3bb。站在 BTN 的角度，看到大盲過牌，還能把翻牌那些過牌加注的 KQo 全算進去嗎？',
        '轉牌剛發下來，KQo 還有約 2.74 組。這個數字已經乘進翻前跟注、翻牌過牌加注的比例，所以會有小數。接下來大約每 20 次只過一次牌，留在這條路上的就只剩下零點幾組。反過來看 K9o，原本有 4.32 組，過牌以後還有將近 4 組。',
        '這裡先各自數大盲用這些牌走到這一步的組合。要估對手拿某兩張牌時會碰上多少組，還得把跟那兩張牌衝突的組合扣掉。'
      ],
      chart:chart('大盲過牌，面對 BTN 下注時各剩多少',()=>rows(h=>+nodes[decision].hands[h].reach.toFixed(3)),
        'K9o 的組數將近 KQo 的三十倍。下一張圖要比較全下率，用的是這四個不同的分母。',null,' 組')
    },
    {
      title:'過了又遇到下注，現在就推嗎？',
      paragraphs:[
        '大盲在這裡直接推的牌只占 7.8% 左右。剩下的 KQo 和 KJo 雖然很少，卻幾乎都放在這一小段。這四手裡最強的 K9o 和 K7o 剛好相反，幾乎每次都跟注。',
        '這就是為什麼看加注範圍時，要記得多往前看一步。只記「KQ 在這裡全部直接推」，回到牌桌連第一個動作都改成過牌等著推，等於把原本會拿去下注的一大批 KQ 一起帶了進來。'
      ],
      chart:chart('遇到 7.3bb，四手牌各有多常推到 24.1bb？',()=>rows(h=>pct(decision,a=>a.code==='RAI',h)),
        '前一張圖在問過牌以後還剩多少，這張才問輪回來的時候怎麼打。','jam')
    },
    {
      title:'為什麼拿兩對反而願意讓對手看河牌？',
      paragraphs:[
        '把第一張牌固定成 K❤️。對面下注以後，K❤️J🔷 從八成左右的攤牌權益掉到七成二。可是拿著 K❤️9🔷，權益仍然超過九成。BTN 若是用 K8 下注，河牌再來一張 8，KJ 會被反超，K9 仍然領先。',
        '如果對手拿 KQ 呢？你拿 KJ 時已經輸了，只剩三張 J 有機會反超。你拿 K9，現在輪到他只有三張 Q 能贏。對手同樣拿 KQ，換一張踢腳，等著反超的人就換了。'
      ],
      boardLesson:{
        title:'同一張 9☘️，等兩個人各做一次決定',stage:'先看轉牌剛發下來，再看大盲過牌、BTN 打 7.3bb 以後。',
        frames:[{id:button,label:'轉牌剛發'},{id:decision,label:'面對 7.3bb'}],
        players:{
          BB:{label:'大盲',hands:{
            KhJd:'一對 K 配 J，碰到 BTN 願意下注的那段範圍，權益少了將近 9%。',
            KhQd:'踢腳升了一級，還是會碰上 AK 和兩對。',
            Kh9d:'剛中兩對。連 AK 都要追牌，看到對手下注，權益仍在九成以上。',
            Kh7s:'同樣是兩對，這手卻落後對方剛中的 K9。'
          },pattern:'剩下的兩對仍有很高權益。回到整個大盲的過牌範圍，還有很多其他牌只想棄牌。'},
          BTN:{label:'BTN',hands:{
            AhKd:'大盲經常用兩對過牌，AK 沒有因為看到過牌就變得更強。',
            Kh9d:'從另一家看 K9，這一次對手是大盲願意過牌的整段範圍。',
            AsQd:'沒中對，遇到一對 K 有機會靠河牌中 A 反超。',
            JsTh:'兩個不同點數都能完成順子，能贏過現在的兩對。'
          },pattern:'固定 BTN 自己手上的兩張牌，權益會變化，是因為大盲先選了過牌。'}
        }
      }
    },
    {
      title:'K9 誤推、KJ 誤跟，哪種錯誤比較嚴重？',
      paragraphs:[
        '拿 K❤️9🔷，現在全下比跟注少賺半個大盲以上。對方能用來下注的牌，有多少還會跟你的全下？先讓他把 A high 和沒中的聽牌留到河牌，他至少還有機會再詐唬一次。',
        '換成 K❤️J🔷，直接推比平跟多約 0.28bb。這時候打掉兩張高牌或是有機會補順的牌，就比較有價值。不過頂對也有機會被更好的 K 跟住，還得把被跟注時會輸掉的部分算進去。'
      ],
      chart:chart('大盲全下的 EV 減掉跟注的 EV',()=>fixed.map((h,i)=>[hands[i],margin(decision,h,'RAI','C')]),
        '往右是推比較好，往左是跟比較好。比較的是大盲已經過牌、又面對 7.3bb 的這一步。','jam','bb')
    },
    {
      title:'BTN 願意跟到哪裡？',
      riverStudy:{board:'Ks7d2h9c',seats:['BB','BTN'],hands:[['KhJd','Kh9d'],['Kd8h','KdQc','JsTh']],initial:'8s'},
      paragraphs:[
        '大盲推到 24.1bb，BTN 還要補 16.8bb。跟了總共是 61.5bb，打平需要 27.3% 權益。連 K8o 都會跟注，KJ 有機會向較弱的頂對拿價值。JT 雖然有八張補順的牌，在大盲真的有一對 K 時，八張全算也只有 8 ÷ 44。',
        '再看一手介於跟注和棄牌之間的 A9o。這手剛中了中對，對手拿一對 K 時已經落後，但能贏過沒中的聽牌。遇到全下仍有八成多願意跟。所以大盲拿 KJ 全下，除了 K8o 這類踢腳較小的頂對，連中對 A9o 都可能跟注。',
        '把河牌停在 8♠️，大盲從 KJ 換成 K9，BTN 的 K8 就從贏變成輸。再把 BTN 換成 JT，這張 8 讓他完成順子，兩手 K 都攔不住。大盲拿兩對，就得分清楚哪些牌已經追不上自己，哪些牌還有 8 張 outs。'
      ],
      chart:chart('BTN 打了 7.3bb，再遇到全下時怎麼跟？',()=>['KQo','KTo','K8o','A9o','JTo','AJo'].map(h=>
        [h,pct(jam(button),a=>a.code==='C',h)]),
        'BTN 面對的是整段全下範圍。拿 A9 能抓到詐唬，和對手真的拿 KJ 時有幾成勝率，是兩個問題。','call')
    },
    {
      title:'被跟注時權益不到五成，全下還是比跟注好嗎？',
      paragraphs:[
        '固定大盲是 K❤️J🔷，先扣掉 BTN 不可能拿到的組合。BTN 有 51.7% 會棄牌，對上剩下的跟注範圍，大盲只有約 49.3% 的權益。換成 LJ 開池，沿著相同尺寸走到這裡，被跟注時甚至只有 42.4%。',
        '先算 BTN 這桌。對方棄牌，收走現在的 20.6bb。對方跟注，平均拿回 61.5 × 49.3%，扣掉剛推的 24.1bb，這部分還能賺約 6.2bb。把兩種結果按比例加起來，推的 EV 約 13.65bb。',
        '只是算出這一步可以獲利，還不能說一定要推。平跟也能贏下現有的底池，還可能多抓到一次詐唬。回頭看前面那張差額圖，跟注的 EV 就有 13.37bb。全下比跟注多賺的是 13.65 − 13.37，也就是 0.28bb。'
      ],
      chart:chart('固定大盲這兩張牌，全下被跟注時的攤牌權益',()=>['KhJd','KhQd'].flatMap((h,i)=>[button,lojack].map((k,j)=>[
        (i?'K❤️Q🔷':'K❤️J🔷')+' 對 '+(j?'LJ':'BTN'),percent(replyEquity(jam(k),h).call.equity)
      ])),
        '固定自己的牌，把對手每一組跟注的牌配上剩下 44 張可能的河牌。平手時各分一半。')
    }
  ],
  transfer:'如果對手在你過牌後很少偷打，下注被跟以後，河牌也很少再詐唬，會影響你哪一步的選擇？',
  resolution:'先確認自己正在選哪一步。對手很少在你過牌後下注，兩對主動下注拿價值就更有吸引力。已經面對 7.3bb，還得看他有多少牌現在肯跟注全下，多少牌只會在河牌再打一槍。兩個問題要分開評估。',
  rule:'先數有多少組走到這裡，再看它們怎麼分。要決定現在推或等河牌，還得比較哪一批更差的牌會在哪一街跟注。'
});

export const turnTrap=[trap];
