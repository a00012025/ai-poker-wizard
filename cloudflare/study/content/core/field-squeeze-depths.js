import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {byDepth,byHand,callEV,equity,size} from './rfi-evidence.js';
import {percent,versus,shareOf} from './defence-ranges.js';
import {jointFolds} from '../preflop/joint-folds.js';
import {withSqueezeStudy} from '../preflop/field-squeeze-evidence.js';

const tags=['翻前','Chip EV','擠壓','squeeze','BTN','BB','30bb','50bb'];
const blinds=[...tags,'SB','20bb','A8o','A8s'];
const depths=[20,30,50];
const small=d=>'d'+d+'-BTN-SB-2';
const big=d=>depths.includes(d)?'sq'+d+'-BTN-SB-BB':'br-d'+d+'-BTN-SB-2-C';
const alone=d=>'c'+d+'-BB-BTN';
const facingJam=id=>id+'-jam';
const last=id=>facingJam(id)+'-F';
const raised=id=>id+'-raise-F';
const both=(d,h,label=seat=>seat+' '+h)=>[[label('BTN'),callEV(facingJam(big(d)),h)],[label('SB'),callEV(last(big(d)),h)]];
const jamOverCall=(id,h)=>gap(id,h,'RAI','C');
const eight='A8o';

const bigAce=withSqueezeStudy({
  slug:'squeeze-eight',topic:'squeeze',focus:eight,tags:blinds,
  title:'小盲多跟一次，大盲的 A8o 怎麼從不推變全部直接推？',
  aim:'把跟注和全下各算一次，再換到開池方和跟注方，找出誰能跟注全下',
  nodeIds:[big(30),alone(30),big(20),alone(20),big(35),big(40),big(50),alone(50),
    ...depths.flatMap(d=>[facingJam(big(d)),last(big(d))]),'c20-BTN',small(20),small(30)],
  holding:'As8d',
  intro:'8 人桌，每人 30bb。BTN 開到 2.1bb，大盲拿 A♠️8🔷。小盲蓋了，這手牌有 87.5% 跟注，剩下加到 8.2bb。小盲跟進來，大盲每次都推 30bb。',
  question:'多一家跟，池裡多了 1.6bb。大盲推進去，是因為全下多賺了很多嗎？',
  feedback:'先看整體有多少牌改成全下，再單獨把 A8o 拉出來。比較兩個選擇時，也要算多一個人看翻牌之後，原本很想跟的那手牌還值多少。',
  sections:[
    {
      title:'同樣要補 1.1bb，能看到的翻牌差在哪裡？',
      paragraphs:[
        '小盲蓋牌，底池有 4.6bb，補 1.1bb 就能和 BTN 單挑。如果小盲也跟，底池變成 6.2bb，你一樣只要補 1.1bb，底池賠率更好。',
        '可是大盲整體跟注從 65.86% 降到 59.91%，全下反而多了約 5%。縮短到 20bb，BTN 開到 2bb，一樣看得到這個變化。',
        '假設翻牌是 A❤️6🔷3☘️。BTN 的 KQ、KJ 都沒中，A8 在他們前面。多一個小盲，即使 BTN 沒中，還得考慮小盲有沒有更大的 A。再換成翻到一張 8，後面還有兩張牌，兩個人的高張都有機會反超。'
      ],
      chart:chart('BTN 開池，大盲整體全下率',()=>[20,30].flatMap(d=>[
        [d+'bb 小盲蓋',rate(alone(d),'RAI')],[d+'bb 小盲跟',rate(big(d),'RAI')]
      ]),'每一列都從輪到大盲時的全部手牌開始算。小盲跟了之後的加注才叫擠壓。','jam')
    },
    {
      title:'影響 A8o 最大的是原本那個跟注',
      paragraphs:[
        '回到 30bb。小盲蓋，A8o 跟注比全下多賺 0.105bb。小盲跟，現在換全下比跟注多賺 0.137bb。兩種打法的差距往全下移了 0.242bb。',
        '這 0.242bb 怎麼來的？先把兩次跟注放在一起，再把兩次全下放在一起。',
        '全下只多賺 0.034bb，跟注卻少了 0.208bb。光是跟注變差就解釋了大約 86% 的變化。小盲跟進來之後，加到 8.1bb 的 EV 是 1.325bb，也已經贏過跟注，還是比推少賺 0.053bb。'
      ],
      chart:chart('30bb，大盲拿 A8o，兩個行動相對棄牌的 EV',()=>['C','RAI'].flatMap(c=>{
        const action=c==='C'?'跟':'推';
        return [[action+' · 小盲蓋',gap(alone(30),eight,c,'F')],[action+' · 小盲跟',gap(big(30),eight,c,'F')]];
      }),'先在同一個顏色裡比較。有沒有人平跟，對兩個行動的影響差很多。',['call','call','jam','jam'],'bb')
    },
    {
      title:'推進去，想讓誰棄牌？',
      paragraphs:[
        'BTN 的 KJo 全部棄牌，KQo 也會棄牌 59.5%。假設拿 A8o 跟 KJo 單挑到攤牌，KJo 還有約 43% 權益。能讓這些牌放棄看到五張公共牌的機會，就是全下的好處之一。',
        '但要直接把 6.2bb 拿走，還得讓小盲也蓋。先拿掉大盲的 A♠️8🔷，再讓兩家各拿一手不會撞牌的組合，照 BTN 先蓋、小盲再蓋的順序加權，可以估出兩家都蓋的比例。',
        '30bb 約六成四，到了 50bb 超過七成。這個估算有算進第一輪開池和平跟留下的牌，沒有回推前面五家蓋了什麼。光看棄牌率，似乎越深越該推。'
      ],
      chart:chart('大盲拿 A♠️8🔷 全下，估計兩家都棄牌的比例',()=>byDepth(depths,d=>
        percent(jointFolds(facingJam(big(d)),last(big(d)),'As8d'))),
        '只有 BTN 先蓋，小盲才會遇到這裡用來計算的決定。','fold')
    },
    {
      title:'為什麼兩個人都更常蓋，大盲卻不推了？',
      paragraphs:[
        '20bb 的大盲已經放了 1bb，現在拿剩下的 19bb 去搶 6bb。到了 50bb，BTN 開到 2.3bb，小盲跟，池裡有 6.6bb，想一次推完要多放 49bb。',
        '沒人跟時，兩桌只差 0.6bb。有人跟時，拿去攤牌的籌碼卻差了 30bb。再比較 A8o 推和跟的 EV，方向就很清楚了。',
        '從 30bb 加到 35bb，A8o 就只剩 11.5% 推，推跟差距只有 0.002bb。40bb 改成全部跟注。到了 50bb 則有 64% 跟注、36% 加到 10.3bb。這兩個選擇的 EV 都是 0.882bb。要讓兩家棄牌，未必需要每次都冒 49bb 的風險。'
      ],
      chart:chart('小盲跟進來，大盲 A8o 全下比跟注多賺多少？',
        ()=>byDepth([20,30,35,40,50],d=>jamOverCall(big(d),eight)),
        '正值代表推比較好，負值代表跟比較好。五桌的開池尺寸依序是 2、2.1、2.2、2.3、2.3bb。',null,'bb')
    },
    {
      title:'換到對面，拿 A8o 能不能跟注？',
      paragraphs:[
        '現在改成大盲推，自己拿 A8o。先看 BTN 已經蓋了、小盲決定要不要跟的情況。20bb 補 18bb 看最後的 43bb，打平需要 41.86%。30bb 要 44.22%，50bb 要 46.18%。',
        '投入的籌碼越多，需要的權益越高。另一邊，大盲願意全下的牌也在變。扣掉自己的 A8o，拿剩下的全下組合估算單挑攤牌，權益反而越來越低。',
        '20bb 大盲的全下裡，約 29% 是 A2 到 A7，這些牌跟 A8 一起中 A 時踢腳比較小。到了 50bb，這一類只剩約 2%，A9 到 AK 卻占了約 37%。同樣拿 A8 跟注，多深時還常遇到比自己差的 A，影響很大。'
      ],
      chart:chart('小盲拿 A8o，估計對大盲全下範圍的單挑權益',
        ()=>byDepth(depths,d=>equity(big(d),eight,'RAI')),
        '只扣自己的牌，未模擬其他人的棄牌。30bb 和打平線差約 0.2%，還要看原解的 EV。')
    },
    {
      title:'兩家都補 27.9bb，為什麼只有小盲跟注？',
      paragraphs:[
        '30bb 大盲推完，池裡有 35.2bb。小盲補 27.9bb，兩家一定攤牌，最後 63.1bb。BTN 先決定的時候也要補 27.9bb，卻不一定只跟大盲打。',
        '如果 BTN 跟注，小盲還可以再跟注。小盲平跟的範圍裡甚至留有 AA。他要是再跟，底池會變大，BTN 也得多打贏一個人，不能直接拿剛才的單挑權益去計算。',
        '小盲拿 A8o 跟注全下只比棄牌多賺 0.027bb，換到 BTN 卻少賺 0.429bb。這是兩個位置跟注收益的差距。要算其中多少來自第三家，還得知道 30bb 這桌 BTN 跟注後，小盲拿哪些牌跟進來。換成更容易做成同花的 A8s，兩個位置都能跟注。'
      ],
      chart:chart('30bb，面對大盲全下，跟注相對棄牌的 EV',()=>[eight,'A8s'].flatMap(h=>both(30,h)),
        'BTN 是原開池方。小盲的兩列都假設 BTN 已經棄牌，分別換位拿同一手牌比較。','call','bb')
    },
    {
      title:'哪一桌最需要多想後面那個人？',
      paragraphs:[
        '回到 20bb，BTN 的 A8o 只有約 7.5% 開到 2bb，小盲的 A8o 也只有 20.5% 平跟。大部分 A8o 在第一輪就推了。只看已經走到這裡的部分，兩個位置再碰到全下都很願意跟注。',
        '反過來，加深到 50bb，兩個位置拿 A8o 跟注都要少賺將近五個大盲。這時就算後面沒人，單挑也很吃虧。',
        '實戰碰到類似的牌，先算自己能不能打贏全下的範圍。接近打平才回頭問，這筆錢放下去是不是就結束了？30bb 的 A8o 很適合拿來練這件事。'
      ],
      chart:chart('換到 20bb 和 50bb，A8o 跟注全下相對棄牌的 EV',()=>[20,50].flatMap(d=>
        both(d,eight,p=>d+'bb '+p)),
        '兩頭的差距都比 30bb 大。先確認這手牌有走到這裡，再看輪到自己時怎麼打。','call','bb')
    }
  ],
  transfer:'同樣在 30bb，BTN 把 8 換成 9，還會擔心後面的小盲嗎？',
  resolution:'小盲還是能跟注，但這一桌 BTN 的 A9o 已經每次都跟注全下。大盲整手推的 A8o，現在也成了自己能壓住的一批牌。',
  rule:'多一家平跟，同時重算跟注與加注的價值。輪到自己跟注全下，先確認身後還有沒有人能跟。'
});

const suited=['A8s','A9s','ATs'];
const reenter=d=>raised(big(d));
const smallAce={
  slug:'squeeze-back',topic:'squeeze',focus:eight,tags:[...blinds,'A9s','ATs','AA','4bet'],
  title:'小盲先跟再推，20bb 和 30bb 都有一成半，用的是同一批牌嗎？',
  aim:'從第一次平跟找到真正能再加注的牌，沿著 A8o、A8s、A9s 看到 50bb',
  nodeIds:[reenter(20),...depths.map(small),...depths.map(big),reenter(30),reenter(50),last(big(50))],
  focusByNode:{[small(20)]:'AA',[small(30)]:'AA',[small(50)]:'AA',[reenter(50)]:'A9s',
    [big(50)]:'A9o',[last(big(50))]:'A9s'},
  holding:'As8d',
  intro:'BTN 開到 2bb，小盲拿 A♠️8🔷 跟注，大盲加到 6bb，BTN 蓋牌。小盲平跟的時候看起來沒那麼強，現在卻把剩下的 18bb 全推進去。',
  question:'如果早就打算全下 20bb，第一輪面對 BTN 為什麼不直接推？',
  feedback:'這手牌確實常常直接推，也會留下約兩成平跟。大盲如果只補 1bb，小盲就用 2bb 看三人池。現在大盲多放了 5bb，原本開池的人也退出了，新決定值得再算一次。',
  sections:[
    {
      title:'先數有多少牌選擇跟進來',
      paragraphs:[
        '8 人桌，棄牌到 BTN。20bb 開到 2bb，30bb 開到 2.1bb，50bb 開到 2.3bb。小盲跟了以後，大盲還可以平跟、加注或全下。',
        '先看小盲第一輪拿到所有牌，會挑多少去跟。20bb 小盲面對開池只能棄牌、平跟或全下。30bb 多了加到 7.5bb 的選擇，50bb 可以加到 9.2bb。',
        '小盲在 20bb 跟進來的牌不到 5%，50bb 超過 15%。即使之後遭遇擠壓時兩桌都拿一成去推，這一成在兩桌也代表很不一樣的牌量。'
      ],
      chart:chart('BTN 開池，小盲第一次平跟的整體比例',()=>byDepth(depths,d=>rate(small(d),'C')),
        '分母是最初輪到小盲時的全部手牌。下一次輪回小盲，只剩下這裡跟進去的部分。','call')
    },
    {
      title:'強牌都在第一輪加掉了嗎？',
      paragraphs:[
        '先拿 AA 來看。20bb 面對 BTN，直接推有機會打掉兩家。只跟注 2bb，大盲可能自己加到 6bb，甚至直接推 20bb。小盲有機會讓較弱牌跟注、拿價值，也得接受大盲只補 1bb 進來一起看翻牌。',
        '20bb 有將近一半的 AA 走平跟，30bb 仍有三成多。這兩桌跟注後再推的人，真的可能拿到最強的牌。',
        '加深到 50bb，小盲的 AA 全部先加到 9.2bb。兩家如果只跟注到 2.3bb，翻牌底池才 7.9bb，身後各有 47.7bb。想和願意多跟注的牌打大池，翻前就把價格拉高很有價值。'
      ],
      chart:chart('小盲拿到 AA，第一輪只跟的比例',()=>byDepth(depths,d=>rate(small(d),'C','AA')),
        '50bb 這條平跟線沒有 AA。之後的圖也就不會替它安排一個跟注後再推的頻率。','call')
    },
    {
      title:'大盲加了，BTN 先蓋，小盲怎麼回應？',
      paragraphs:[
        '把大盲直接推的牌先放一邊。這次只看大盲加到 6、8.1、10.3bb，另外兩家都有機會再加的情況。BTN 棄牌以後，輪回小盲。',
        '20bb、30bb 都有約 15% 反推。50bb 已經沒有平跟的 AA，仍有約一成二會把籌碼推完。',
        '20bb 的大盲整體只有 2.17% 加到 6bb，卻有 22.37% 直接推。所以這裡的一成半，要先等到小盲有跟、大盲選了比較少用的尺寸、BTN 又蓋牌，才用得上。'
      ],
      chart:chart('小盲平跟後，面對大盲擠壓，BTN 蓋牌時的反推率',
        ()=>byDepth(depths,d=>rate(reenter(d),'RAI')),
        '三桌只看走完前面這幾步的小盲。加到 6、8.1、10.3bb 後，小盲要跟的話各補 4、6、8bb。','jam')
    },
    {
      title:'20bb，除了 AA，還有誰能推？',
      paragraphs:[
        '拿 A8o，第一輪有 79.5% 直接推，剩下才平跟。真的遇到 6bb 擠壓、BTN 蓋牌，現在池裡有 11bb，小盲補 4bb 就能看翻牌。為什麼連這個價格也不要？',
        '大盲的 AA 全部加到 6bb，QTs 也有 58.5% 這樣加，還有部分 JTo、J9s。小盲的一張 A 把 AA 從六組減到三組，沒有擋到這幾手會跟 A8 爭底池的高張。',
        '如果平跟，翻牌先行動，碰到 Q、T、J 都會讓一部分原本落後的牌反超。推有機會讓它們馬上棄牌。A8o 推比跟多賺 0.195bb，踢腳往下，A7o、A6o 兩個選擇都很接近。'
      ],
      chart:chart('20bb，小盲遇到 6bb 擠壓，全下比跟注多賺多少？',
        ()=>byHand(['A6o','A7o',eight],h=>jamOverCall(reenter(20),h)),
        'A7o 有約 77% 推，推的 EV 卻略低 0.005bb。小差距可能受求解收斂影響。',null,'bb')
    },
    {
      title:'30bb，再把 8 換成同花',
      paragraphs:[
        '30bb 的 A8o 有 45% 先跟。大盲加到 8.1bb，BTN 蓋，這手牌仍有約 59% 反推。不過跟和推都只差棄牌不到 0.02bb，已經走到要不要繼續的邊界。',
        '換成 A8s。20bb 的小盲拿這手牌第一輪就全部推完，根本走不到這裡。30bb 卻是先全部平跟，現在也真的有牌可以反推。',
        '大盲加到 8.1bb 的牌裡有 A2o、A6o，也有 AQ、AK。自己拿 A8s，遇到前兩手有踢腳優勢，遇到後兩手還多了兩張底牌一起做成同花的機會。這能解釋 A8s 就算落後也有機會反超。要算推比跟多賺多少，還要看全下能打掉大盲的哪些牌，以及只跟的話，翻後有機會再賺多少。'
      ],
      chart:chart('30bb，小盲面對 8.1bb，跟注與全下相對棄牌的 EV',()=>[eight,'A8s'].flatMap(h=>[
        [h+' 跟',callEV(reenter(30),h)],[h+' 推',gap(reenter(30),h,'RAI','F')]
      ]),'這一桌棄牌的 EV 是 0.015bb。每根柱都先扣掉這個值，A8s 推還比跟多賺 0.118bb。',['call','jam','call','jam'],'bb')
    },
    {
      title:'50bb，哪一張踢腳開始想推？',
      paragraphs:[
        '現在小盲 A8s、A9s、ATs 第一輪都只跟。大盲加到 10.3bb，BTN 蓋，補 8bb 就能打 23.9bb 的底池。小盲翻牌先行動，還剩 39.7bb。',
        '如果想用全下讓對方棄牌，小盲這次得多放 47.7bb。還可以加到 18bb，不過這三手牌都沒有用到它。',
        'A8s 全部跟注。A9s 跟 62.5%、推 37.5%，兩者只差 0.007bb。ATs 每次都推。這次三手牌都有同花的潛力，差別要回大盲的牌裡找。'
      ],
      chart:chart('50bb，小盲遇到 10.3bb 擠壓，全下比跟注多賺多少？',
        ()=>byHand(suited,h=>jamOverCall(reenter(50),h)),
        '從 8 到 T，推相對跟的價值提高了約 1.38bb。中間那手 A9s 最接近兩種打法都可以。',null,'bb')
    },
    {
      title:'只抽出大盲的 A9o',
      paragraphs:[
        '50bb 的大盲有 71% 會拿 A9o 加到 10.3bb。小盲拿 A8s 或 ATs 時，扣掉一張 A，還有九組 A9o 可以發給大盲，乘上 71% 大約是 6.39 組。',
        '遇到這一批牌，兩邊都中 A，到底誰能贏？先單獨讓三手牌跟 A9o 打到攤牌。',
        'A8s 輸踢腳，A9s 常常平分，ATs 換成可以壓住對方。這是三手牌對原本加注範圍的差別。大盲拿 A9o 面對反推會不會跟注，還得看下一個決定，不能直接把 6.39 組都算成會跟注全下的牌。'
      ],
      chart:chart('假設大盲拿 A9o，三手牌的單挑攤牌權益',
        ()=>byHand(suited,h=>percent(versus(big(50),h,'R10.3').kept.find(x=>x.name==='A9o').eq)),
        '小盲也拿 9 時，對方 A9o 只剩六組，按 71% 加權後約 4.26 組。')
    },
    {
      title:'同一桌，大盲改成直接推呢？',
      paragraphs:[
        '再把時間往前拉。小盲還是只跟到 2.3bb，大盲這次直接推 50bb，BTN 蓋。A9o 在大盲這個全下範圍裡一組也沒有，換成 AJo 全部直接推、ATo 有 73% 推。',
        '換成這批對手，A8s 跟注全下很吃虧，ATs 卻能跟 ATo 平分不少底池，還有機會做成同花。A9s 只有部分跟，和棄牌又很接近。',
        '所以先跟進來之前，可以先想大盲用不同尺寸時會拿哪些牌。面對非全下 squeeze，還有機會再推讓對手棄牌。面對直接推，要看真的推進來的那一批，能不能給自己足夠的攤牌權益。'
      ],
      chart:chart('大盲直接推 50bb，BTN 蓋牌，小盲跟注相對棄牌的 EV',
        ()=>byHand(suited,h=>callEV(last(big(50)),h)),
        '這次沒有反推的選項。三手牌都是補 47.7bb，爭最後的 103.3bb。','call','bb')
    }
  ],
  transfer:'換成 50bb 的 A8o，原本有平跟，碰到 10.3bb 還能照 A8s 的方式跟嗎？',
  resolution:'A8o 第一輪有 35.5% 平跟。大盲加到 10.3bb、BTN 蓋之後，跟注比棄牌少賺 1.434bb，這手牌全部放掉。A8s 平跟還比棄牌多賺 0.297bb。',
  rule:'先看哪些牌在第一輪留下來，再比較遇到非全下 squeeze 時能不能反推，以及面對全下時能不能跟注。'
};

const button=d=>'sq'+d+'-LJ-HJ-BTN';
const blind=d=>'sq'+d+'-UTG+1-CO-BB';
const hijack=d=>raised(button(d));
const cutoff=d=>raised(blind(d));
const pairs=['99','TT','JJ'];
const seats=(d,read)=>['HJ','CO'].flatMap((p,i)=>pairs.slice(1).map(h=>
  [p+' '+h,read(i?cutoff(d):hijack(d),h)]));
const backraise=(id,h)=>rate(id,'RAI',h);

const pair={
  slug:'squeeze-pairs',topic:'squeeze',focus:'99',
  tags:[...tags,'UTG+1','LJ','HJ','CO','口袋對','99','TT','JJ','4bet'],
  title:'HJ 的 99 不想推 50bb，換成 BTN 直接全下，怎麼又能跟注？',
  aim:'比較 99、TT、JJ 跟注後碰到的兩批牌，再看 CO 有位置時哪一對更常反推',
  nodeIds:[hijack(50),'d50-LJ-HJ-2',button(50),last(button(50)),'d50-UTG+1-CO-2',blind(50),cutoff(50),
    button(30),hijack(30),blind(30),cutoff(30)],
  focusByNode:{[button(50)]:'AKo',[blind(50)]:'JJ',[cutoff(50)]:'TT',
    [hijack(30)]:'TT',[blind(30)]:'JJ',[cutoff(30)]:'JJ'},
  holding:'9s9d',
  intro:'8 人桌，每人 50bb。LJ 開到 2.3bb，HJ 拿 9♠️9🔷 跟進來。BTN 加到 8.1bb，兩盲和 LJ 都蓋。HJ 全部平跟，選擇推 50bb 還比蓋牌差。',
  question:'如果 BTN 直接全下 50bb，兩盲和 LJ 都棄牌，HJ 還能跟注嗎？',
  feedback:'這一次 99 每次都跟注。兩條路都有機會把整副籌碼放進去，但要先看 BTN 分別拿了哪些牌，再看自己推進去還有哪些牌願意跟。',
  sections:[
    {
      title:'99 旁邊還有多少 TT、JJ？',
      paragraphs:[
        '先回到 LJ 剛開池的時候。HJ 的 99 有 61.6% 只跟，剩下加到 6.9bb。TT 反而有更多平跟，JJ 則大多在這時候加注。',
        '每一對都有六種組合。把六組乘上先跟的比例，可以估出下一輪在 HJ 的平跟範圍裡還能遇到多少組。',
        'JJ 跟到這裡只剩約 1.7 組，TT 還有 4.2 組。之後如果說 JJ 全部反推，指的是這 1.7 組，不代表一拿到 JJ 就會先跟再加。'
      ],
      chart:chart('50bb，HJ 第一次平跟留下的加權組數',()=>byHand(pairs,h=>nodes[hijack(50)].hands[h].reach),
        '這裡用 HJ 再次決定時的手牌權重。前面那次平跟已經算過，不用再乘一次。',null,' 組')
    },
    {
      title:'先看 BTN 加到 8.1bb',
      paragraphs:[
        'LJ 蓋牌，池裡有 15.2bb。補 5.8bb，翻牌底池有 21bb，兩人各剩 41.9bb。HJ 得先行動，翻到 A、K、Q，99 到 JJ 全部都會遇到比自己大的牌。',
        '如果直接反推，BTN 拿兩張高牌有機會現在就放掉。這對三手對子都有好處，為什麼最後選擇反推的主要是 JJ？',
        '99 平跟的 EV 有 0.615bb，推卻是負 0.925bb。TT 兩個選項幾乎一樣，JJ 才明顯想推。先不用猜 BTN 會拿什麼跟注，光看他用什麼加到 8.1bb，就能看到三手牌的處境不一樣。'
      ],
      chart:chart('50bb，HJ 遇到 8.1bb，反推比跟注多賺多少？',
        ()=>byHand(pairs,h=>jamOverCall(hijack(50),h)),
        'HJ 還能加到 17bb，這三手牌都沒採用。圖上只比較推和跟。',null,'bb')
    },
    {
      title:'把 BTN 的 QQ 和 AKo 拿出來',
      paragraphs:[
        'BTN 的 QQ、KK、AA 全部加到 8.1bb。這十八組牌，HJ 拿 99、TT、JJ 都擋不到，一旦推進去，就要承擔碰到大對子的代價。',
        '接著看 AKo。這手牌不管遇到 99、TT、JJ 都還有兩張高張，直接推可以讓前面兩家的一部分口袋對放棄攤牌。BTN 的 AKo 確實大多選了全下。',
        '這就讓兩個尺寸差很多。估算跟 8.1bb 的整段範圍單挑到攤牌，99 約 42.5%，JJ 約 53.4%。JJ 還能壓住加進來的 TT、99。自己反推後，對方可能再棄掉一部分較弱的牌，不能直接用這組權益當成被跟注時的勝率。'
      ],
      chart:chart('BTN 拿到 QQ 或 AKo，各自怎麼擠壓？',
        ()=>['QQ','AKo'].flatMap(h=>[[h+' 加到 8.1',rate(button(50),'R8.1',h)],[h+' 推',backraise(button(50),h)]]),
        '每一手牌各自加回 100%。QQ 留在較小的尺寸，AKo 主要用全下。',['raise','jam','raise','jam'])
    },
    {
      title:'換成直接推，最大的對子只到 JJ',
      paragraphs:[
        '這桌 BTN 直接推 50bb 的牌裡，口袋對只有 JJ 和 TT。再來是 AKo、AQs、KQs 和 QJs。剛才最擔心的 QQ 以上，一組都沒有。',
        '拿 99，對方六組 JJ、六組 TT 都還可能發到。拿 JJ，對方只剩一組 JJ 可拿，六組 TT 又變成比自己小的對子。',
        '所以拿 99 的時候，BTN 全下的範圍裡將近四分之一是比自己大的對子。換成 JJ，圖上剩下不到一成的對子，連一組比自己大的都沒有。'
      ],
      chart:chart('扣掉 HJ 的兩張牌後，JJ 與 TT 占 BTN 全下範圍的比例',
        ()=>byHand(pairs,h=>shareOf(versus(button(50),h,'RAI'),['JJ','TT'])),
        '先依 BTN 直接推的頻率加權，再扣掉和 HJ 撞牌的組合。拿 TT 時，這個比例也包含可能平分的 TT。')
    },
    {
      title:'現在才來算 99 能不能跟注',
      paragraphs:[
        'BTN 推完，前面都蓋，底池有 57.1bb。HJ 已經跟過 2.3bb，還要補 47.7bb。最後有 104.8bb，打平需要約 45.52% 權益。',
        '拿 99，照剛才那六種牌加權估算單挑，權益約 45.46%。這兩個數字近到不能靠估算作決定。直接看原解，跟注比棄牌多賺 0.287bb。',
        '單挑估算只扣掉 HJ 自己的牌，沒有還原 LJ 開池後又棄牌、其餘玩家都蓋牌造成的分布變化，權益表也有估計誤差。99 可以當成接近跟注全下邊界的牌。JJ 則多賺十二個大盲以上，雖然兩手牌的跟注率都是 100%，能承受的範圍變化差很多。'
      ],
      chart:chart('BTN 直接推 50bb，HJ 跟注相對棄牌的 EV',
        ()=>byHand(pairs,h=>callEV(last(button(50)),h)),
        'BTN 先加到 8.1bb 時，99 推比棄牌少賺 0.93bb。這次要跟注的是對方主動全下的另一批牌。','call','bb')
    },
    {
      title:'換到 CO 有位置時，TT 怎麼反而比 JJ 常推？',
      paragraphs:[
        '再看另一桌 50bb。UTG+1 開到 2.3bb，CO 平跟，大盲擠到 10.4bb，UTG+1 蓋。這次 CO 要補 8.1bb 打 24.6bb 的池，比 HJ 那次貴一些，好處是翻後可以最後行動。',
        '先看真正走到這裡的 TT、JJ。HJ 面對 BTN，JJ 全部直接推，TT 約四次推一次。換成 CO 面對大盲，兩手牌的順序反過來了。',
        'CO 拿 JJ，平跟就能把大盲的 TT、部分 AJo 留下來。大盲先行動，翻牌他過牌時，CO 還能選擇下注或跟著過。想保留這些選擇，較強的對子也有理由只跟。'
      ],
      chart:chart('原開池方棄牌後，50bb 的跟注方反推率',()=>seats(50,backraise),
        'HJ 面對 BTN 的 8.1bb，CO 面對大盲的 10.4bb。兩桌的開池位置和擠壓範圍也一起改變。','jam')
    },
    {
      title:'這個順序值得記嗎？',
      paragraphs:[
        '如果只背頻率，容易記成在有位置時，TT 應該推，JJ 應該跟。先看看反過來打，實際上少賺多少。',
        'CO 的 TT 有將近 73% 選全下，推卻比跟少賺 0.006bb。JJ 也只差 0.015bb。兩手牌其實都能用平跟和全下，細小的 EV 差異也可能受到求解收斂影響。',
        '再往上看 QQ 就有幫助了。CO 面對大盲全部跟，推比跟少賺 0.518bb。HJ 面對 BTN 卻有將近 99% 推，推還比跟多賺 0.442bb。這兩桌連 QQ 的打法都有差，值得回頭比較的是整段強牌願不願意留下來看翻牌。'
      ],
      chart:chart('50bb，原本平跟的人反推比再跟多賺多少？',
        ()=>seats(50,jamOverCall),
        '四個決定裡，差距最大的是 HJ 的 JJ。兩桌的 TT 剛好都是負 0.006bb。',null,'bb')
    },
    {
      title:'縮到 30bb，再驗一次',
      paragraphs:[
        '同樣兩組位置，開池都縮到 2.1bb。BTN 加到 7.4bb，大盲加到 8.9bb。原開池方都蓋，HJ 補 5.3bb、CO 補 6.8bb，就能看翻牌。',
        'HJ 的 TT、JJ 現在全部推，CO 仍然是 TT 比 JJ 常推。兩桌看起來不同，實際上最值得注意的地方跟剛才一樣。',
        'HJ 推 TT 比跟多賺 0.057bb，推 JJ 多賺 0.045bb。CO 的 TT 和 JJ，推跟差距都在 0.01bb 以內。實戰如果換了對手，先想他有沒有把 QQ 以上全留在小尺寸，以及哪些高張會直接推，再決定哪幾對得重新評估。'
      ],
      chart:chart('換成 30bb，開池方棄牌後的反推率',()=>seats(30,backraise),
        'HJ 面對 BTN 的 7.4bb，CO 面對大盲的 8.9bb。這次依然只看第一輪有平跟的部分。','jam')
    }
  ],
  transfer:'回到 50bb，HJ 拿 88 面對 BTN 全下，能像 99 一樣每次都跟注嗎？',
  resolution:'88 跟注比棄牌少賺 0.001bb，原解有約 68% 跟。對手只要多推一些大對子，最先值得重算的就是 88、99。',
  rule:'跟注後再推，得考慮小尺寸裡還有多少強牌會跟注。面對對方全下，重新看他直接推的範圍。兩件事要分開算。'
};

const deep=[40,50,60,80,100];
const offsuit=['A8o','A9o','ATo','AJo'];
const jacks='AJo';
const high=big(80);
const price=withSqueezeStudy({
  slug:'squeeze-price',topic:'squeeze',focus:jacks,
  tags:['翻前','Chip EV','擠壓','squeeze','BTN','SB','BB','40bb','50bb','60bb','80bb','100bb','A8o','ATo','AJo','AKo'],
  title:'大盲推 80bb 還能賺 2.5bb，AJo 怎麼一次都不推？',
  aim:'固定 BTN 開到 2.3bb、小盲跟注，從 40bb 到 100bb 看全下的牌去了哪裡',
  nodeIds:[high,big(40),big(50),big(60),big(100),small(80),alone(80)],
  focusByNode:{[small(80)]:'A9o',[alone(80)]:eight},
  holding:'AsJd',
  intro:'8 人桌，BTN 開到 2.3bb，小盲跟，大盲拿 A♠️J🔷。40bb 全部直接推，50bb 也全部直接推。加深到 80bb，大盲選擇推進去，平均還能比棄牌多賺 2.509bb，現在卻全部改成加到 11.5bb。',
  question:'既然推有賺，為什麼一次都不用？還有，大盲不推的時候，其他那些牌都改跟了嗎？',
  feedback:'先把大盲所有加注算在一起，看看他到底少打了多少牌。再拿 AJo 比較，換一個尺寸去打同一批對手，還能多賺多少。',
  sections:[
    {
      title:'全下不見了，加注還在',
      paragraphs:[
        '這五桌 BTN 開得一樣大，小盲也都有跟。含前注，池裡一樣有 6.6bb。大盲只要再放 1.3bb 就能看三人翻牌，想加注則有一個非全下尺寸，也能直接推。',
        '40bb 的大盲有 11.91% 推，到了 50bb 有 5.88%，60bb 剩 2.12%。80bb 和 100bb 都已經看不到直接推。如果把非全下加注放回來呢？',
        '從 40bb 到 100bb，兩種尺寸加起來的頻率略降，前後只差約 2%。大盲還是常常擠壓，對手要補的籌碼卻差很多。大盲拿 AJo 推 40bb，BTN 還要補 37.7bb。到了 80bb，大盲同一手牌加到 11.5bb，BTN 只要補 9.2bb，小盲也還能再加注。'
      ],
      chart:chart('BTN 開、小盲跟，大盲整體擠壓率',
        ()=>byDepth(deep,d=>percent(nodes[big(d)].actions.reduce((s,a)=>s+(a.code.startsWith('R')?a.freq:0),0))),
        '每列都包含全下和非全下加注，從輪到大盲的全部手牌開始算。')
    },
    {
      title:'先沿著 AJo 這手牌走',
      paragraphs:[
        '40bb、50bb，AJo 在大盲都直接推。60bb 的大盲整體只剩約 2% 推，AJo 卻還有將近一半會推。',
        '再往下看，80bb 和 100bb 的 AJo 全下都降到零，兩桌卻有一個小差別。',
        '80bb 的 AJo 全部加到 11.5bb。100bb 有 91% 加到 12bb，還有 9% 只跟。所以看到全下率降低，接著就要找另外一個尺寸和跟注各分到多少。'
      ],
      chart:chart('大盲拿 AJo 直接推的比例',()=>byDepth(deep,d=>backraise(big(d),jacks)),
        '60bb 剩下的 53.4% 都加到 10.9bb。這時候 AJo 還沒有選擇跟注。','jam')
    },
    {
      title:'80bb 推有賺，打錯了會少賺多少？',
      paragraphs:[
        '大盲已經放了 1bb。現在棄牌不需要再投入籌碼，當成零。跟注要補 1.3bb，加到 11.5bb 需要多放 10.5bb，全下則再放 79bb。',
        '同樣拿 AJo，三個選擇的 EV 都比蓋牌好。先不要只看全下那根柱子，找出最高的那個選擇，再往回比。',
        '推 80bb 比跟注多賺 0.3bb，卻比加到 11.5bb 少賺 0.297bb。實戰如果覺得全下可以打掉很多牌，還要多想一步。那些遇到全下會棄掉的牌裡，有幾手其實也不想跟到 11.5bb？'
      ],
      chart:chart('80bb，AJo 三個行動相對棄牌的 EV',()=>[
        ['跟注',callEV(high,jacks)],['加到 11.5',gap(high,jacks,size(high),'F')],['全下',gap(high,jacks,'RAI','F')]
      ],'少賺多少要跟當下最好的選擇比。這手牌全下有正 EV，仍然會少賺將近 0.3bb。',['call','raise','jam'],'bb')
    },
    {
      title:'想收同一個池，全下多冒多少風險？',
      paragraphs:[
        '40bb 加到 9.7bb，兩家都蓋的話，和直接推 40bb 拿到一樣的底池。加深到 100bb，非全下的尺寸才從 9.7bb 變成 12bb，直接推卻要多放 60bb。',
        '這段多放的籌碼，有機會讓一手原本能跟的牌放棄攤牌的機會。碰到願意打到底的更強範圍，代價也變大。把全下和非全下的 EV 直接相減，就能看到兩者的先後順序什麼時候換過來。',
        'AJo 在 60bb 的兩個加注都是 4.174bb。再往上，推進去的 EV 低於加注。這幾桌連兩家怎麼開池、怎麼跟的範圍都可能變，不能單靠多押多少錢推算出這條分界。'
      ],
      chart:chart('大盲 AJo 全下比非全下加注多賺多少？',
        ()=>byDepth(deep,d=>gap(big(d),jacks,'RAI',size(big(d)))),
        '五桌的非全下尺寸依序是 9.7、10.3、10.9、11.5、12bb。負值代表用較小的尺寸更好。',null,'bb')
    },
    {
      title:'60bb，為什麼中間那幾手 A 還會推？',
      paragraphs:[
        '這一桌 AJo 接近一半推，往上換成 AKo 卻完全不推，往下換成 A9o 也不推。兩邊都不推，原因可以很不一樣。',
        '拿 AKo，加到 10.9bb 還可以讓踢腳較差的 A、K 跟注看翻牌，遇到再加注也比 A9o 有更多能打贏的牌。大盲的 AKo 每次都加到 10.9bb，比平跟多賺 4.735bb，比直接推 60bb 多賺 0.044bb。',
        'A9o 加到 10.9bb 和跟注只差 0.001bb，直接推又比加注少賺 0.644bb。中間的 AJo、AQo 還有理由讓高張和小對子現在就放棄，又保留一定的攤牌價值。只看這排不同花 A，全下集中在中間，最強的 AKo 留在小尺寸。'
      ],
      chart:chart('60bb，大盲各手不同花 A 的全下率',
        ()=>byHand(['A9o','ATo',jacks,'AQo','AKo'],h=>backraise(big(60),h)),
        '這裡可以看出哪些牌在推。哪些對手面對全下真的會棄牌，仍要另看他們回應的範圍。','jam')
    },
    {
      title:'80bb，A8o 怎麼比 ATo 更常加注？',
      paragraphs:[
        '再換回 80bb。如果小盲沒跟，大盲的 A8o 和 A9o 都只跟，ATo 有 29.5% 會加到 10.2bb。現在小盲跟了，這三手牌都開始用 11.5bb 擠壓。',
        '最常用這個尺寸的竟然是三手裡踢腳最小的 A8o。加上 AJo 一起看，兩頭加得多，中間加得少。',
        '這一小段有極化的樣子。較強的 AJo 每次都加到 11.5bb，較弱的 A8o 也常加注，中間的 A9o、ATo 反而常平跟。要是只從行動頻率去猜牌力，很容易以為 A8o 更能打贏小盲。'
      ],
      chart:chart('80bb，大盲加到 11.5bb 的比例',()=>byHand(offsuit,h=>rate(high,size(high),h)),
        '四手都不全下，沒加注的部分都跟。這一段的形狀不能直接套到整個範圍。','raise')
    },
    {
      title:'把小盲原本跟進來的牌攤開',
      paragraphs:[
        '小盲拿 A8o 有 84.5% 跟、A9o 有 75% 跟。輪到 ATo，反而全部在第一輪加到 10.3bb。小盲平跟裡還有部分 AJo 和 AQo，TT 以上的對子和 AK 都先加掉了。',
        '大盲拿 ATo，翻到一張 A 時可以贏過小盲留下的 A8o 和 A9o。自己只拿 A8o，碰到 A9o 就輸踢腳。把小盲所有跟進來的牌一起算，這個差別還在嗎？',
        'ATo 的確比 A8o 多了 6% 多的單挑權益。真正平跟還有 BTN 會一起看翻牌，大盲也得在 BTN 前面行動。這張圖只能幫忙辨認小盲跟了哪些牌，不能拿來當成三人池的勝率。'
      ],
      chart:chart('假設只跟小盲平跟的範圍攤牌，大盲的估計權益',
        ()=>byHand(offsuit,h=>equity(small(80),h,'C')),
        '分別拿掉大盲的兩張牌，照小盲的平跟組合加權。沒有把 BTN 算進這個單挑估計。')
    },
    {
      title:'那 A8o 加得比較多，真的比較需要加嗎？',
      paragraphs:[
        'A8o 和 ATo 都能擋掉 BTN 的一部分 AA、AK。拿 ATo，還能壓住小盲一批跟進來的弱 A，留著它們一起看翻牌也有價值。把加注和平跟兩邊的 EV 放在一起，才能看出多常加和多需要加有什麼分別。',
        'A8o 加注比跟多賺 0.002bb。ATo 加注只比平跟少賺 0.001bb。A8o 加注的頻率是 ATo 的兩倍，兩手的跟注和加注卻幾乎都一樣好。',
        '反而是 AJo，在 80bb 用 11.5bb 擠壓比跟注多賺將近 0.6bb。到了 100bb，AJo 仍有九成以上加到 12bb，卻只比跟多賺 0.001bb。兩桌看起來打法相近，值得花時間修正的決定不一樣。'
      ],
      chart:chart('80bb，大盲加到 11.5bb 比跟注多賺多少？',
        ()=>byHand(offsuit,h=>gap(high,h,size(high),'C')),
        'A8o、A9o、ATo 都接近打平，細小差距可能受到求解收斂影響。AJo 才明顯拉開。',null,'bb')
    }
  ],
  transfer:'100bb 的 AJo 可以偶爾只跟，換成 AQo 和 AKo 呢？',
  resolution:'AQo、AKo 都加到 12bb，分別比跟多賺 2.317bb、5.141bb。即使三手牌的加注率都超過九成，少加這兩手的代價大得多。',
  rule:'評估全下時，一起比較平跟和非全下加注。再從 EV 差判斷，哪些牌值得保留彈性，哪些牌少加一次就很傷。'
});

export const squeezeDepths=[bigAce,smallAce,pair,price];
