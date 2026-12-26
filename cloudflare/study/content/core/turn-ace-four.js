import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {jointDeal} from '../../deal-mass.js';
import {dealLesson} from '../../lesson-study.js';
import {faces,gain,rate,round,share} from '../turn/seated-evidence.js';
import {
  barrels,buttonFlops,buttonPrices,callValues,cutoffFlops,delay,delayedPrice,pocketAboveSeven,probe,rareProbe,secondPrice,utgFlop
} from '../turn/ace-four-lines.js';

const utg=id=>jointDeal(id).find(p=>p.pos==='UTG').rows;
const leaders=f=>['53s','22','44','77'].map(key=>[key,f(key)]);
const wheel='5s3s';
const delayed=dealLesson(probe,wheel,[utgFlop,delay,delayedPrice,cutoffFlops[0],rareProbe],{
  id:'core-turn-ace-delay',topic:'turn_xx',title:'轉牌中了最大的順子，為什麼大盲先過？',
  tags:['Chip EV','80bb','50bb','SRP','UTG','BB','CO','翻牌雙過','過牌加注','53s'],
  aim:'先分清楚哪一手常加注，再算對手實際會遇到多少組',
  focusByNode:{[utgFlop]:'KK',[delay]:'88',[cutoffFlops[0]]:'88'},
  intro:'8 人桌 80bb，UTG 開到 2.3bb，你在大盲拿 5♠️3♠️ 跟。翻牌 A♠️7🔷2☘️，兩家都過。轉牌發 4❤️，底池還是 6.1bb。',
  question:'手上有 A 到 5 的順子。對手翻牌連 2bb 都沒打，現在還有理由再過一次嗎？換成拿 22 呢？',
  feedback:'大盲的 53s 約四次過三次，22 卻幾乎每次都自己打。先找出對方翻牌跟著過的牌，再發幾張河牌，看看這兩手各自怕什麼。',
  sections:[
    {title:'先站到 UTG 那邊，翻牌拿什麼會跟著過？',paragraphs:[
      '拿 KK 開池，來了一張 A。面對過牌，在這裡打小注，很多還沒中對的牌都會直接棄牌。讓他們再看一張也沒那麼可怕。像 QJ，下一張中 Q，你還是贏。',
      '實際看這桌，UTG 翻牌有 88.5% 打 2bb，只有 4.2% 跟著過。把 88 到 KK 放在一起，原本占不到兩成，到了 4❤️ 卻占三成半。這批牌贏過大盲的 7，落後每一張 A。',
      '不過，UTG 也會拿 A 跟著過。把兩對和暗三條都算進去，轉牌他手上有 A 的比例還有 28%。要是再給他一次出手的機會，他有哪些牌想收一筆錢？'
    ],chart:chart('UTG 自己的範圍裡，88 到 KK 占多少？',()=>[
      ['翻牌輪到他',share(utg(utgFlop),pocketAboveSeven)],['雙過後發 4❤️',share(utg(probe),pocketAboveSeven)]
    ],'把每種組合按走到這裡的比例加起來。第二列已經扣掉拿著 4❤️ 的牌，還沒指定大盲的底牌。')},
    {title:'手上留著三條，怕哪張河牌？',paragraphs:[
      '在大盲拿 2♠️2❤️，對面是 9♠️9🔷。河牌若發 9，你會輸給更大的三條。再換成對面拿 A❤️3❤️。這次他已經有頂對，還有四張 5 可以做順子。這幾手都在 UTG 跟著過的範圍裡。',
      '現在改拿 5♠️3♠️。面對 99，44 張河牌你全部都贏。對 A❤️3❤️，河牌來 5 兩家平分。你自己還拿走一張 5，連平分的機會都只剩三張。',
      '順子也有不想看到的牌。把 UTG 換成 A❤️A☘️，河牌只要讓公共牌成對，他就能湊出葫蘆或四條。可以在下面切換兩家的牌，各發一次 9 和 7。'
    ],chart:chart('大盲剛看到 4❤️，選擇過牌的比例',()=>leaders(h=>pct(probe,a=>a.code==='X',h)),
      '兩張底牌同花的 53 合計四組。拿黑桃這一組單獨看，過牌更高，約 93%。','call'),
    riverStudy:{board:'As7d2c4h',seats:['BB','UTG'],hands:[[wheel,'2s2h'],['9s9d','Ah3h','AhAc']],initial:'9h'}},
    {title:'過牌了，UTG 真的會替你把底池造大嗎？',paragraphs:[
      '這桌大盲約 82% 過牌。打兩倍池或三倍池的牌加起來，占整段範圍一成多。22 經常選 18.3bb，65o 也有三成多用同一個尺寸。對手手裡有 99，現在要擔心的就不只三條。你可能在用聽順逼他蓋牌。',
      '如果先過，UTG 有約 54% 會打，其中最常打的是 2bb。除了 AJ、AQ，連 88 也有將近七成會選 2bb。剛才看起來像是放棄下注的那些口袋對，轉牌還是願意付錢。',
      '這裡有一個取捨。自己打 18.3bb 可以直接向好牌收一大筆，也可能讓一些本來願意打 2bb 的牌直接放棄。過牌能讓它們自己放錢，代價是 UTG 有時也跟著過，免費把河牌看完。'
    ],chart:chart('大盲過牌後，UTG 用哪些牌延遲打 2bb？',()=>['KK','QQ','88','AJo'].map(h=>
      [h,pct(delay,a=>a.code==='R2',h)]),
      '前一街是 UTG 跟著過，這一街才第一次下注。每一列都只算這種牌手上還剩的組合。','raise')},
    {title:'要猜對手過牌加注的牌，先把第一步乘回去',paragraphs:[
      'UTG 打了 2bb。只看這個決定，大盲的 22 約九成加到 14.1bb，53s 只有七成。你在 UTG 拿 88 碰到這次加注，是比較容易看到哪一手？',
      '先不指定 UTG 的花色。大盲原本三組 22，前面只有 1.2% 過牌，剩下 0.036 組。53s 原本四組，過了將近四分之三，還有約三組。這些小數是各種花色按先前行動頻率加總的結果。',
      '再把每手加到 14.1bb 的比例乘進去。22 約剩 0.032 組，光是同花 53 就有約 2.11 組。UTG 拿兩張 8，這些底牌都不衝突。兩種牌看起來都很想加注，真正會撞到的次數卻差了幾十倍。'
    ],chart:chart('大盲過牌後，還有幾組能面對這一注？',()=>leaders(h=>round(nodes[delayedPrice].hands[h].reach,3)),
      '換成 44 或 77，大部分的暗三條也早就先打了。拿 53o 過牌的組合還沒算進來。',null,' 組')},
    {title:'順子也有同樣的問題，能不能直接推？',paragraphs:[
      '換回 5♠️3♠️。對方打 2bb，跟注要補 2bb，加到 14.1bb 則讓對方再決定要不要付 12.1bb。如果跟，河牌底池有 34.3bb，雙方各剩 63.6bb。',
      '直接推 77.7bb，對方要再付 75.7bb。你是拿最大的順子沒錯，問題是想讓哪一段牌跟？如果拿一對的牌都付不起這個價格，贏他們的那一筆就只剩眼前的 2bb。',
      '這裡能核對大盲三個行動的 EV。至於對方哪一組 88 真願意再付 12.1bb，還需要他面對加注的解。前面查到 88 會打 2bb，只能用來解釋過牌可以誘到下注。'
    ],chart:chart('拿 5♠️3♠️，跟注或加注比直接蓋牌多多少 EV？',()=>[
      ['跟 2bb',gain(delayedPrice,wheel,'C','F')],['加到 14.1bb',gain(delayedPrice,wheel,'R14.1','F')],
      ['全下',gain(delayedPrice,wheel,'RAI','F')]
    ],'跟注讓好牌少付一次錢，全下又把價錢抬得太高。原解這組牌約 89% 加到 14.1bb。',['call','raise','jam'],'bb')}
  ],
  transfer:'改成 50bb 的 CO 開到 2.3bb，大盲跟。翻牌一樣雙過，還能照著剛才的比例等對方打 2bb 嗎？',
  resolution:'這次 CO 翻牌跟著過的比例只有約 0.022%。發出 4❤️ 後，CO 每組確切花色的剩餘權重都小於 0.005 組。可以看大盲先怎麼做，接下來 CO 會如何 delayed c-bet，現有資料不足以逐手比較。',
  rule:'想過牌加注，先找對手願意主動打的牌，再看他跟著過會讓你多輸哪些河牌。換到對面抓詐，要把對方上一個決定留下的組數一起算進去。'
});

const fives='5h5d',sixes='6h6d';
const sequence=[buttonFlops[1],buttonPrices[1],barrels[1]];
const choices=read=>faces([fives,sixes],read);
const pocket=dealLesson(secondPrice,fives,sequence,{
  id:'core-turn-ace-pocket',topic:'turn_bc',title:'一對 6 想棄，一對 5 卻在找機會加注',
  tags:['Chip EV','80bb','SRP','UTG','BTN','第二槍','55','66','權益實現'],
  aim:'分辨跟注的價格、直接攤牌能拿多少，以及河牌還有人下注時跟注值多少',
  intro:'80bb，UTG 開到 2.3bb，你在 BTN 跟。翻牌 A♠️7🔷2☘️，對方打 2.35bb，你跟。轉牌 4❤️，底池 11.8bb，UTG 再打 3.9bb。',
  question:'拿 5❤️5🔷 和 6❤️6🔷，都贏他沒中的 KQ，也都輸給一張 A。面對這筆 33% 底池，哪一手能留？',
  feedback:'這組 66 有將近八成會棄。55 一次也沒棄，約七成跟，剩下的加注。先從兩手在翻牌付 2.35bb 時有多像開始看。',
  sections:[
    {title:'翻牌的一對 6，原本還比較願意跟',paragraphs:[
      'UTG 在 7.1bb 裡打 2.35bb。他會拿 AJ、AK 打，也會拿還沒中對的 QJ 打。兩手口袋對目前都贏過 Q high，站在有位置的一邊，可以先付一次錢，等轉牌再判斷。',
      '實際看 5❤️5🔷 和 6❤️6🔷，翻牌只跟的比例各有 92% 和 99% 左右。55 偶爾加注，66 幾乎都跟。等到 4❤️ 發出來，這兩組牌都還有九成以上的機會留在手裡。',
      '這裡的九成是從 BTN 自己可能拿到的一組底牌開始，乘過翻前平跟和翻牌跟注。還得 UTG 願意開池和下注，才會走到這手牌。'
    ],chart:chart('BTN 看到翻牌的 2.35bb 與轉牌的 3.9bb，各有多常棄？',()=>[
      ...choices(c=>rate(buttonPrices[1],c,'F')).map(([h,v])=>['翻牌 '+h,v]),
      ...choices(c=>rate(secondPrice,c,'F')).map(([h,v])=>['轉牌 '+h,v])
    ],'翻牌兩組都留下。轉牌的落差，從這一張 4❤️ 開始拆。','fold')},
    {title:'先排除一種直覺，3.9bb 有沒有貴到不能跟？',paragraphs:[
      '補完 3.9bb 以後，底池有 19.6bb。假設河牌一定過到攤牌，打平要拿回 3.9 除以 19.6，約 19.9%。兩組的攤牌權益都超過這個門檻，連 66 都還有約 30%。',
      '為什麼有這麼多？剛到轉牌，UTG 約 38% 的牌含 A。打 3.9bb 以後，含 A 的比例升到約 66%。另外還有約三成連一對都沒有，兩手口袋對現在都贏過這一段。',
      '把下面的圖切到 BTN，先看看兩手口袋對的變化，再點 8♠️7♠️。現在它也贏過所有沒成對的牌。遇到對方那一大批 A，三手各剩幾張河牌可以贏？'
    ],boardLesson:{
      title:'UTG 的 3.9bb，讓 BTN 的哪些手牌掉了權益？',
      stage:'固定 4❤️。上面剛跟完翻牌，下面只留 UTG 打這個大小的牌。',
      frames:[{id:barrels[1],label:'轉牌剛發'},{id:secondPrice,label:'面對 3.9bb'}],
      players:{
        BTN:{label:'BTN 跟注方',hands:{
          '5h5d':'掉到約 36%，遇到一對 A 還可以靠一張 3 反超。',
          '6h6d':'轉牌還有將近三成，跟注以後不一定能全部拿到。',
          '8s7s':'一對 7。若對方拿 AJ，河牌來 8 或 7 都能贏。'
        },pattern:'三手都贏散牌。對方拿頂對時，往前追的方法各不相同。'},
        UTG:{label:'UTG 開池方',hands:{
          AhJd:'BTN 還沒對這次下注做回應，拿著這組 AJ 面對的牌沒有變。',
          AhAc:'暗三條也會打小，看到 3.9bb 不能排除它。',
          QsJh:'只拿 Q high，還是有機會用這個尺寸試著打掉一手口袋對。'
        },pattern:'UTG 做選擇會改變自己的整體組成。固定選中的底牌，對上 BTN 的攤牌權益要等 BTN 行動才會改變。'}
      }
    }},
    {title:'兩張 5 還有四張 3，能不能六張都算？',paragraphs:[
      '把 UTG 的牌先翻開，假設是 A❤️J🔷。發 5，手裡的 55 變成三條。發 3，拿手上一張 5 配 A、2、3、4，剛好五張。這六張都能反超。66 呢？要發剩下的兩張 6 才有用。',
      '換成對方拿 A❤️A☘️。補 5 雖然有三條，還是輸。55 只剩四張 3 可贏。66 連最後那兩張 6 都沒有用了。換成 Q♠️J❤️，現在是他在追，兩種口袋對都能贏 38 張。',
      '兩手底牌都指定後，剩下 44 張河牌。從下面直接換 UTG 的手牌，看看發 5♠️ 時，這三種結果要怎麼分。'
    ],riverStudy:{board:'As7d2c4h',seats:['BTN','UTG'],hands:[[fives,sixes],['AhJd','AhAc','QsJh']],initial:'5s'}},
    {title:'如果河牌一定看得到底牌，兩手都賺',paragraphs:[
      '把 UTG 所有會打 3.9bb 的牌放回來。每手乘上出現機率，平分各拿一半。拿 66，約 29.9% 乘上 19.6bb，再扣這次付的 3.9bb，約賺 1.96bb。',
      '但跟完雙方各剩 71.45bb。河牌來一張 T，對手繼續打，你要再付錢才知道他拿的是 AJ 還是 QJ。當你把領先的 66 棄牌，原本算進來的那些勝率就收不到。能用兩張牌把理論上的攤牌權益換成多少實際收益，通常稱作權益實現。',
      '同樣要面對河牌下注，55 等到 3 還有機會多收一筆。你可以用原解的跟注 EV 看兩手最後差多少。至於有多少來自河牌蓋牌、多少來自贏到額外一注，光靠這一街還分不開。'
    ],chart:chart('現在跟注比蓋牌多拿多少？先假設免費攤牌，再看原解',()=>callValues(secondPrice,[fives,sixes]),
      '66 看起來多出來的 1.96bb，放回河牌決策之後幾乎歸零。這手跟或棄的差距不到 0.01bb。',null,'bb')},
    {title:'那把 55 加到 27.4bb，是希望誰棄？',paragraphs:[
      '先找有資格收大錢的牌。BTN 翻牌會拿 4🔷4☘️ 跟，現在成了暗三條。面對 3.9bb，這組 44 有約 68% 加到 27.4bb。55 跟著用同一個大尺寸，對方手上有 AJ，就要再考慮值不值得補 23.5bb。',
      '只有在他願意放掉比 55 好的牌，或把本來能在河牌反超你的牌打走，這筆加注才多了立即的好處。假設遇到 A❤️J🔷 跟注，剛才那四張 3 仍有用。若把 55 換成 66，對這一手 AJ 只剩兩張 6。',
      '原解這組 55 的加注和跟注只差約 0.02bb，頻率和最高 EV 的排序也可能受求解精度影響。66 用同樣的尺寸會少拿約 0.38bb。想簡化打法，先把 66 和 55 分開，比記住 55 何時混哪個尺寸有幫助。'
    ],chart:chart('加到 27.4bb 的 EV 減去只跟的 EV',()=>faces([fives,sixes,'4d4c'],c=>gain(secondPrice,c,'R27.4','C')),
      '這裡有 BTN 如何加注的解。UTG 拿 AJ 會不會真的棄牌，還要看下一個決定。','raise','bb')}
  ],
  transfer:'同樣的 3.9bb，換成 3❤️3🔷。河牌有哪些牌能反超 AJ？',
  resolution:'四張 5 都能湊成順子，另有兩張 3 可以中三條。這組 33 也沒有棄，約 83% 跟注。面對不同的 A，要重新扣掉會讓對方成順、平分或反超的牌。',
  rule:'先用底池賠率算直接攤牌的門檻，再問跟完還有多少錢會被拿來下注。把落後時能追的牌、領先時能不能撐到攤牌，分開估一次。'
});

export const aceFourCore=[delayed,pocket];
