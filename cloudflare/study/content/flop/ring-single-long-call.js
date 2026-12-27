import {sizes,shares,equity} from './short-report-study.js';
import {spot,lesson,step,holdings,river,shovePrice,lastBet} from './ring-single-study.js';

const face=spot(35,'UTG','LJ','gap2','oop','matched');
const tenBoards=['AhJdTc','AhKdTc'];
const twoPairs='AsTs';
const highPair=({hand,category})=>category===1&&hand.includes('A');
const twoPlus=r=>r.category>=2;

export const aceTenMix=lesson('ace-ten-mix',face,'KQo','ATs',['頂底兩對','跟注範圍','小注'],{
  lead:{board:tenBoards[0]},holding:twoPairs,
  title:'AT 在 AJT 和 AKT 都贏頂對，被跟時怎麼從四成權益變過半？',
  intro:'35bb，你在 UTG 拿 A♠️T♠️ 開到 2.2bb。UTG+1 棄牌，LJ 平跟，後面都棄牌。翻出 A❤️J🔷T☘️，底池 6.9bb，剩 32.8bb。你拿頂底兩對，想打個小注讓一對 A 跟。',
  question:'把 J🔷 換成 K🔷，變成 A❤️K🔷T☘️。兩次你的 AT 對一對 A 都有約 68% 權益，對兩對以上都只剩約 21%。如果 LJ 每一手頂對以上都跟 2.3bb，你被跟的權益也會很接近嗎？',
  feedback:'把兩對以上一手一手列出來，再數一對 A。對方拿哪一批牌跟得多，最後的結果就會更接近你對那一批牌的權益。先從 AJT 的 KQ、AKT 的 QJ 開始。',
  sections:[
    step('先看 UTG 願不願意打這一注',[
      '這兩張都是雙缺口面。UTG 在這類翻牌平均先打約 23%。AJT 拿到的平均權益還有 51.60%，卻幾乎全部過牌。AKT 升到 54.49%，下注率從 0.71% 跳到 56.93%。',
      'UTG 過牌之後，LJ 在 AJT 約 44% 會打，AKT 約 32%。而且第二次 UTG 已經常常自己先打，他連選擇下注的機會也少了。這兩個比例先看整體。換成你手裡確定有 AT，還要扣掉你擋住的牌。'
    ],'AJT 和 AKT，UTG 先打小注和超過四成底池的比例',
    ()=>sizes(face,'AJT','AKT'),
    'AJT 先下注不到 1%，即使是兩對也不能從整體頻率猜出它一定打。下面用同一注 2.3bb 比較兩張翻牌。','%','raise'),
    step('桌面兩張高牌能讓哪一手做出順子？',[
      'AJT 只有 KQ 能成順。LJ 的 KQs 全跟，KQo 也有 28% 跟。四組同花加上十二組不同花乘 28%，共有 7.36 組。KQo 跟注和棄牌的 EV 都接近零，實戰對手如果省掉這手，就會少掉快一半。',
      'AKT 的順子改成 QJ。QJo 全棄，QJs 有 55.5% 跟，合計只剩 2.22 組。再比頂兩對。AJT 的 AJs 全跟，AJo 也能跟進來。AKT 的 AKs 卻全部加注，只剩不同花的 AK。',
      '還沒亮出你的牌，LJ 的兩對以上從約 26% 降到約 14%，UTG 卻都在兩成多。這是為什麼只把 AJT 上的一張 J 換掉，值得重新檢查你的下注。'
    ],'AJT 和 AKT 各有多少開池牌、平跟牌能做成兩對以上？',
    ()=>shares(face,twoPlus),
    '組合數要按各自的翻前選擇加權。尤其 KQo，十二組裡只有約 3.36 組會平跟。'),
    step('你的一張 A 和一張 T 又改變了什麼？',[
      '現在把 A♠️T♠️ 放回手裡。兩張牌都沒有擋住對方的順子。A 少一張，LJ 能有的一對 A 和手上有 A 的兩對卻得一起減少。',
      '在 AJT，他的兩對以上還有約十三組，一對 A 只有約九組。到了 AKT，原來有些領先你的 AJ，現在只是一對 A，剛好成了你想留下的牌。',
      'AK 也會從你想遇到的一對變成比你大的兩對。可是剩下兩張 A 和三張 K，配得出六組 AK，其中 A☘️K☘️ 在翻前已經加注了。五組不同花乘 36.5%，實際只留下約 1.83 組。'
    ],'UTG 拿 A♠️T♠️，LJ 的一對 A 和兩對以上各剩幾組？',()=>
      tenBoards.flatMap((b,i)=>holdings(face,'LJ',b,{
        [(i?'AKT':'AJT')+' 一對 A']:highPair,[(i?'AKT':'AJT')+' 兩對以上']:twoPlus
      },twoPairs)),
    '一對 A 不含兩對。AJT 上 LJ 拿 A🔷J♠️ 算在兩對以上，AKT 上同一手就要移到一對 A。',' 組'),
    step('權益差不到 1%，混在一起卻差了 11%',[
      '試打 2.3bb。假設對方只用頂對以上跟，不加注，後面雙方都過。AJT 他每跟十次，將近六次已經有兩對以上，你的 AT 對這一批只能分到兩成左右。加上領先一對 A 的好處，被跟時合計約 40%。',
      '到了 AKT，反過來每十次有六次多是你想留下的一對 A。用這次的 10.58 組乘約 68%，再加上 6.095 組乘約 21%，除以 16.675 組，就得到約 51%。',
      '把多投入的籌碼也算進去。假設照這種方式跟，你打 2.3bb，AJT 因為被跟比直接攤牌平均少賺約 0.18bb，AKT 卻多約 0.015bb。稍微改一點跟注組成，這筆很薄的價值就可能不見。'
    ],'AT 只對一對 A、只對兩對以上，和對整批頂對以上的權益',()=>
      tenBoards.flatMap((b,i)=>[highPair,twoPlus,r=>highPair(r)||twoPlus(r)].map((f,j)=>[
        (i?'AKT ':'AJT ')+['一對 A','兩對以上','合起來'][j],equity(face,'LJ',b,twoPairs,f)
      ])),
    '這裡只拆被跟的部分。AJT 若另計對手棄牌讓出的約 0.58bb，整筆下注仍能比直接攤牌多賺約 0.40bb。'),
    river(['UTG','LJ'],'AhKdTcJd',twoPairs,['AdKc','AdJs','KhQh','QsJs'],'Ks',
      'AKT 讓 AJ 跟到轉牌，哪一張又會害你？',[
        '假設轉牌 J🔷。剛才還輸給你的 A🔷J♠️ 現在拿到更大的兩對。你有兩張 T 能贏，四張 Q 能讓桌面成順平分。還有三張你可能漏算的牌，試著發一張 K♠️。',
        '桌上兩張 K，兩家現在都用 A 和 K 兩對，踢腳同樣是 J。對手如果拿 A🔷K☘️，這三張 K 當中有一張在他手裡，另外兩張則會讓他補成葫蘆。'
      ],'對 A🔷J♠️ 有兩張獨贏、七張平分，對 K❤️Q❤️ 則有四張獨贏、三張平分。兩次分到的底池恰好同為 12.5%。')
  ],
  rule:'拿 AT 想打薄價值，先數 LJ 在 AJT 還有幾組 KQ。AKT 只剩較少的 QJ，原來領先你的 AJ 又降回一對。就算單看每類手牌的權益幾乎相同，能向對方拿價值的空間也變了。',
  transfer:'回到 A❤️K🔷T☘️J🔷。LJ 拿 K❤️Q❤️，河牌出 A 為什麼是你贏？換成他拿 A🔷J♠️，同一張 A 還算嗎？',
  resolution:'河牌 A☘️，你能用三條 A 和一對 T 贏過 K❤️Q❤️ 的順子。對方拿 A🔷J♠️ 卻也補了葫蘆，他用三條 A 配一對 J，剛好比你大。'
});

const pairedQueen=spot(40,'UTG','LJ','pairHigh','ip','matched');
const queenFlops=['QdQc7h','AhQdQc'];
const redKingQueen='KhQh';
const checkJam=r=>r.category>=3;

export const queenBoat=lesson('queen-boat',pairedQueen,'KQs','QJo',['過牌全下','三條','葫蘆'],{
  lead:{board:queenFlops[1]},holding:redKingQueen,
  title:'AQQ 拿 KQ，面對過牌全下，為什麼要先問 AA 在哪裡？',
  intro:'40bb，UTG 開到 2.3bb，UTG+1 棄牌。你在 LJ 拿 K❤️Q❤️ 平跟，跟他單挑。翻牌 A❤️Q🔷Q☘️，底池 7.1bb。對方過牌，你拿三條打了 5bb，結果他把剩下的 37.7bb 全推了。',
  question:'假設 UTG 拿三條以上都這樣打，其他牌絕不推。你要補 32.7bb，跟得起嗎？如果你看過他好幾次拿 AA 在翻牌就自己打，答案會怎麼變？',
  feedback:'你拿著 Q❤️，桌面已經有兩張 Q。對手只剩一張 Q♠️ 可以拿。先列他能用這張 Q 組成的牌，再把完全不需要 Q 的葫蘆算進來。',
  sections:[
    step('翻到第三張 Q，先看輪到你打時常見的大小',[
      'UTG 開池，LJ 拿 KQs 全部平跟。翻到大對子面，輪到 LJ 時平均打約 57%。先把 A 換成 7，翻出 Q🔷Q☘️7❤️，UTG 幾乎全過，LJ 等到過牌能打約 81%，光是小注就有八成。',
      '回到 AQQ。UTG 自己就打了約 46%，他過牌才輪到你。這次 LJ 只打約 33%，其中四次有三次以上超過四成底池。先前常見的小注反而很少出現。',
      '底下選 QQ7 打 1.8bb、AQQ 打 5bb 練習面對加注。兩個大小取自這裡要比的小注和大注，沒有指定這一手 KQ 一定要打多少。'
    ],'UTG 過牌後，LJ 在 QQ7 和 AQQ 各打多少小注、大注？',
    ()=>sizes(pairedQueen,'QQ7','AQQ'),
    'AQQ 上輪到你之前已經有將近一半的牌先打了。究竟哪些牌會留在過牌裡，是接下來要試的條件。','%','raise'),
    step('兩張翻牌你都擋了四條，卻有不同的葫蘆要防',[
      '先讓 UTG 拿所有開池的三條以上過牌全下。QQ7 有三組 77 能贏你，另有四張 A 各配 Q♠️，都能用踢腳壓過你。碰上 AQ 你還能靠一張 K 反超。',
      'AQQ 只剩三組 AQ。不過這三組全成了葫蘆。你再拿到一張 K，仍然只是 Q 滿 K，追不上 Q 滿 A。再加上三組 AA，現在整整六組你都很難贏。',
      '你能贏的三條有 QJ、QT、Q9。UTG 拿 QJo 只開 52.5%，所以 Q♠️ 能配四張 J，卻只能算 1 加上 3 乘 52.5%，共 2.575 組。'
    ],'你拿 K❤️Q❤️，UTG 開池牌裡的三條和葫蘆',
    ()=>queenFlops.flatMap((b,i)=>holdings(pairedQueen,'UTG',b,{
      [(i?'AQQ':'QQ7')+' 三條']:r=>r.category===3,[(i?'AQQ':'QQ7')+' 葫蘆']:r=>r.category===6
    },redKingQueen)),
    '三條另有三組 KQ，跟你同點數。把同點數當作你領先的牌，會高估這一手。',' 組'),
    step('多投入 3.2bb 雖然讓跟注變便宜，還是差了一點',[
      '若跟到底，兩桌都是 7.1 加上兩份 37.7，總共 82.5bb。QQ7 你已經打了 1.8bb，再跟要 35.9bb，需要約 43.52%。拿紅心 KQ 或黑桃 KQ 都夠。',
      'AQQ 再跟只要 32.7bb，門檻降到 39.64%。黑桃 KQ 約 38%，紅心 KQ 能靠連續兩張紅心多贏幾次，仍只到 39.51%。照題目給的對手，跟注平均少約 0.1bb。'
    ],'依序比較紅心 KQ、黑桃 KQ 的攤牌權益和最低跟注權益',
    ()=>queenFlops.flatMap((b,i)=>{
      const label=i?'AQQ ':'QQ7 ';
      return [[label+'紅心',equity(pairedQueen,'UTG',b,redKingQueen,checkJam)],
        [label+'黑桃',equity(pairedQueen,'UTG',b,'KsQs',checkJam)],
        [label+'門檻',shovePrice(pairedQueen,i?5:1.8)]];
    }),
    '這是下注以後的跟注成本。事前想多打幾個 bb，還得先看哪些弱牌願意跟。'),
    step('如果 AA 自己先打了呢？',[
      '假設 UTG 的 AA 都自己下注。拿掉三組 AA，其他三條以上照樣過牌全下。現在紅心 KQ 面對全下的權益變成約 49%，可以跟了。',
      '倒過來試。保留 AA，只讓他拿 QJo 過牌跟注，面對你打 5bb 不再推。少了 1.575 組較弱的三條，你的權益掉到約 34%。若只改成 Q9s 不推，少一組，權益也只剩約 36%。'
    ],'AQQ 拿 K❤️Q❤️，每次只改一個條件，對全下的權益',
    ()=>[['全推三條以上',''],['少 AA','AA'],['少 QJo','QJo'],['少 Q9s','Q9s']].map(([name,skip])=>
      [name,equity(pairedQueen,'UTG',queenFlops[1],redKingQueen,r=>checkJam(r)&&r.hand!==skip)]),
    '原先兩種決定只差約 0.1bb。實戰最有用的線索是他拿大葫蘆會不會先下注，還有他肯不肯拿小踢腳的三條推。'),
    river(['LJ','UTG'],'AhQdQcKc',redKingQueen,['AdQs','AcAs','QsJs','KdQs'],'Ks',
      '轉牌 K☘️，現在也是葫蘆了，河牌還有幾張？',[
        '面對 A🔷Q♠️，只剩兩張 K 能讓你贏。連續兩張 K 讓你改用三條 K 配一對 Q，對手仍是 Q 滿 A。',
        '換成 A☘️A♠️，這兩張 K 又不夠了，他有三條 A 配一對 Q。你只剩 Q♠️ 能做成四條。'
      ],'選 Q♠️J♠️ 試著發 A🔷。這次對手連一張能獨贏的牌都沒有，卻可以靠三張 A 平分。')
  ],
  rule:'AQQ 拿 KQ 遇到過牌全下，先問 AA 會不會在這條線，再看 QJ、Q9 能不能這樣打。差一兩組的影響，已經比你手上兩張牌是不是紅心還大。',
  transfer:'回到翻牌 A❤️Q🔷Q☘️，亮出對方的 A🔷Q♠️。除了連續兩張 K，你拿 K❤️Q❤️ 還能怎麼獨贏？',
  resolution:'J❤️ 和 T❤️ 一起出現，你能做成最大的同花順。三種兩張 K 的組合，再加這一種，990 種轉河牌裡正好能贏四次，約 0.40%。'
});

const wheel=spot(60,'UTG','LJ','run','ip','matched');
const wheelBoard='Ah3d2c';
const wheelHand='5s4s';
const onePair=r=>r.category>=1;
const nutsBet=(b,h,bet,keep)=>lastBet(wheel,'UTG',b,h,bet,keep);

export const wheelSize=lesson('wheel-size',wheel,'54s','ATo',['最大順','下注尺度','頂對'],{
  lead:{board:wheelBoard},holding:wheelHand,
  title:'A32 拿 54，對方的一手 AT 怎麼決定你該打 2bb 還是 5bb？',
  intro:'60bb，UTG 開到 2.3bb，UTG+1 棄牌。你在 LJ 拿 5♠️4♠️ 平跟，後面都棄牌。翻出 A❤️3🔷2☘️，底池 7.1bb，UTG 過牌。你已經有最大順，後手 57.7bb，想從他手裡的一張 A 多拿一點。',
  question:'先想像自己每次打 2bb，UTG 只要有一對就跟。改打 5bb，他得拿多弱的頂對跟，你才比打小注多賺？他如果遇到大注就把 AT 棄掉，結果會差多少？',
  feedback:'拿最大順，你很少擔心被跟注時落後。你要算的是從 2bb 提到 5bb，對手還願意跟的組合剩多少。先用另一手最大順比較看看。',
  sections:[
    step('三連面，兩次都幾乎一定輪到你',[
      '先把 A❤️ 換成 4❤️，翻出 4❤️3🔷2☘️。UTG 只有約 0.13% 會先打。A32 他也只打約 4%。位置在後的你，兩次都很常看到對方過牌。',
      'LJ 在三連面看到過牌，平均打約 47%。432 打到 75%，A32 只打約 34%。看下注大小，A32 超過四成底池的下注反而比 432 多，真正少掉的是小注。'
    ],'UTG 過牌後，LJ 面對 432 和 A32，分別有多少牌打小、打大？',
    ()=>sizes(wheel,'432','A32'),
    'A32 只有不到 5% 打小注。你想拿最大順打大，先找出哪一批牌夠強，能跟上這個價格。','%','raise'),
    step('最大順兩次都在 LJ 這邊，卻很少發到你手裡',[
      'UTG 在 60bb 拿 65s 和 54s 都不開。你在 LJ 平跟的比例分別是 26.2% 和 12.4%。四種花色都能在 432 拿 65s，在 A32 拿 54s，照比例各算約 1.05 組和 0.50 組。',
      '432 還有 A5s 能做成小順。UTG 四組都開，LJ 有約 2.69 組平跟。來到 A32，只有 54 能成順，兩家都沒有不同花的 54。'
    ],'翻牌前走到這裡的牌，哪一家有多少比例已經成順？',
    ()=>shares(wheel,r=>r.category===4),
    'LJ 拿 54s 平跟的 EV 顯示約負 0.001bb，和棄牌相當接近。若有人乾脆都棄，A32 連這不到半組的順子也不會有。'),
    step('先打 2bb，兩手最大順被跟都有約 94% 權益',[
      '把下注和過到攤牌相比。假設 UTG 全部過牌，你打 2bb，他拿一對以上都跟，不加注，也不再下注。432 你拿 6♠️5♠️，A32 你拿 5♠️4♠️。這次看兩手最大順各能賺多少。',
      '432 一對以上只占約三成，A32 卻超過六成。光是一對 A 就有將近六十組。你打 2bb，被跟的部分每次平均多賺約 1.76bb，因為兩家合計多放 4bb，你能拿回其中約 94%，再扣自己的 2bb。',
      '再乘上被跟的機會，432 這部分平均只多賺約 0.54bb，A32 多了約 1.07bb。若連對方棄牌讓出的權益也算，才是約 0.66bb 和 1.18bb。'
    ],'LJ 拿最大順打 2bb，UTG 跟注的比例和被跟注時 LJ 的權益',
    ()=>[['432','4h3d2c','6s5s'],['A32',wheelBoard,wheelHand]].flatMap(([name,b,h])=>{
      const x=nutsBet(b,h,2,onePair);
      return [[name+' 被跟',x.frequency],[name+' 權益',x.called]];
    }),
    '每次被跟幾乎拿到同樣的好處。UTG 原本在 432 只拿到一張 A 的牌，換成 A32 才有理由跟注。','%',['call',null,'call',null]),
    step('大注少了哪些跟注，才會輸給小注？',[
      '回到 A32。假設你打 5bb，他只要有頂對以上仍會跟，拿 KK 這種口袋對卻改成棄牌。跟注剩下約 34%。這次比直接攤牌多賺約 1.62bb，打大還是比較好。',
      '接下來保留兩對和暗三條，只動一對 A。如果 UTG 拿 AT 或更好踢腳才跟，你仍多賺約 1.32bb。再把 AT 拿掉，只留 AJ、AQ、AK 和更強的成牌，變成約 1.15bb，反而輸給打小注。',
      '為什麼光這一手就夠？ATs 三組全開，ATo 九組有 54.2% 開，合計 7.878 組。他願意拿 AT 跟，5bb 這一注平均又能多賺約 0.17bb。'
    ],'A32 拿黑桃 54，UTG 用哪些頂對跟 5bb，和過到攤牌比能多賺多少？',()=>[
      ['2bb 一對以上',nutsBet(wheelBoard,wheelHand,2,onePair).gain],
      ...[['所有 A','KQJT987654'],['AT 起','KQJT'],['AJ 起','KQJ'],['AQ 起','KQ']].map(([label,ranks])=>
        ['5bb '+label,nutsBet(wheelBoard,wheelHand,5,r=>twoPlus(r)||(highPair(r)&&ranks.includes(r.hand[1]))).gain])
    ],'只留 AJ 以上時，兩個大小差約 0.03bb。現實中還有兩街，能不能再跟一注也得放進決定裡。','bb'),
    river(['LJ','UTG'],wheelBoard+'5d',wheelHand,['AsKd','Ac5c','Ad4d','5h5c','Ac4c'],'4h',
      '轉牌 5🔷，誰還願意跟第二注？',[
        '現在 64 能做出更大的順子。不過 UTG 拿 64s、64o 都沒有開池，你的 5 高順仍然不落後。對方若是 A☘️4☘️，兩家只能平分。',
        '碰上 A♠️K🔷，三張 4 能讓他平分，其他河牌你都贏。換成 A☘️5☘️，對手升到兩對，還能靠河牌補葫蘆獨贏。',
        '碰到 A🔷4🔷，你們都有 A 到 5 的順子。但現在只有對手能靠九張方塊獨贏，你最多只能平分。'
      ],'翻牌想留住的一對 A，轉牌後可能只剩三次平分，也可能已經跟你一樣強，還能單方面追花。')
  ],
  rule:'A32 拿最大順要選尺寸，先試著把 AT 從大注的跟注範圍抽掉。若對方遇到小注肯拿每個口袋對跟，卻連 AT 都不肯跟大注，光看一對 A 有幾組，很容易把 5bb 能拿到的價值算太高。',
  transfer:'還是 A❤️3🔷2☘️5🔷。對手拿 A☘️5☘️，兩對等葫蘆，能把兩張 A 和兩張 5 都算給他嗎？',
  resolution:'你拿著 5♠️。對手只剩一張 5❤️ 和兩張 A 能獨贏。三張 4 是公牌順，兩家平分。四十四張河牌中，你能贏三十八張、平三張，權益約 89.77%。'
});

const highHearts=spot(100,'UTG','LJ','mono','oop','matched');
const heartBoards=['AhJhTh','KhJhTh'];
const spadeHeart='AsQh';

export const missingHeart=lesson('missing-heart',highHearts,'A9s','AQo',['同花面','跟注門檻','同花順'],{
  lead:{board:heartBoards[1]},holding:spadeHeart,
  title:'三張紅心，為什麼 AQ 翻到順子，反而比只有頂對更難跟加注？',
  intro:'100bb，你在 UTG 拿 A♠️Q❤️ 開到 2.3bb。UTG+1 棄牌，只有 LJ 跟。底池 7.1bb，翻出 K❤️J❤️T❤️。你已經是 A 高順，有兩張牌能做成同花順。假設你打 2.3bb，對手加到 7.5bb。',
  question:'如果他只拿同花加注，跟完兩家就過到攤牌，你該補這 5.2bb 嗎？把 K❤️ 換成 A❤️，翻成 A❤️J❤️T❤️，你只剩頂對，聽花、聽卡順，現在還有多少機會？',
  feedback:'兩張翻牌對方都有 9❤️8❤️ 這類比你聽的花小的同花。他要拿兩張紅心，又要讓你補成普通同花也贏不了，兩次分別能用什麼牌做到？',
  sections:[
    step('先確認兩張翻牌誰常打第一注',[
      'UTG 在同花面平均打約 24%。KJT 上差不多，只有約 23%。到了 AJT，平均權益從約 55% 升到 56%，下注卻跳到約 63%，而且超過四成底池的下注從不到 2% 增到 21% 左右。',
      '你過牌，LJ 在 KJT 約 26% 會打，到了 AJT 約 34%。但在 AJT，UTG 常自己先打。每發一百次，實際輪到 LJ 打出第一注的只有約十二次，KJT 卻有二十次。'
    ],'UTG 在 AJT 和 KJT，先打小注、大注各有多少？',
    ()=>sizes(highHearts,'AJT','KJT'),
    'AJT 的小注和大注都增加。只看誰的平均權益高，還看不到這兩張翻牌差在哪裡。','%','raise'),
    step('LJ 平跟的不同花高牌，哪一手剛好能成順？',[
      'AJT 上，UTG 有全部 KQ，LJ 的 KQs 有 67% 平跟，KQo 卻只剩 3.5%。先不看你手上的牌，十六組 KQ 裡面，他實際只留了約 3.1 組，包含一種可能的同花順。',
      'KJT 上換成 AQ。LJ 拿 AQs 有 62% 平跟，AQo 卻有 49%。四組同花加十二組不同花，各乘平跟比例，合起來有 8.36 組。再把其他同花算進來，這次兩家順子以上的比例都接近 15%。'
    ],'開池和跟注的牌中，順子、同花和同花順共占多少？',
    ()=>shares(highHearts,r=>r.category>=4),
    'AJT 上順子以上的比例，UTG 約是 LJ 的兩倍。把 K 和 A 交換，原先的差距幾乎不見了。'),
    step('看見自己的 Q❤️，還要再刪一遍',[
      '回到你拿 A♠️Q❤️。對手不能再有 A❤️Q❤️ 或 K❤️Q❤️。現在看他拿兩張紅心時，有幾組一定拿著你最想要的那張紅心。',
      'AJT 上他得拿 K❤️。J❤️ 和 T❤️ 在桌上，Q❤️ 在你手裡。配一張更小的紅心，翻前還會平跟的只剩 K❤️9❤️，平跟率是 9.5%。換成 KJT，能配 A❤️ 的有 9、8、7、5、4 和 3，一共約 2.39 組。',
      '至於對手兩張紅心都比 Q 小，兩次都是 98s、87s、76s、65s 和 54s 的紅心組合。按平跟比例計算，剛好各 1.09 組。'
    ],'UTG 拿 A♠️Q❤️，LJ 做成同花後，有沒有拿到牌堆裡最大的紅心？',
    ()=>heartBoards.flatMap((b,i)=>{
      const lead=i?'Ah':'Kh',label=i?'KJT ':'AJT ';
      return holdings(highHearts,'LJ',b,{
        [label+(i?'有 A❤️':'有 K❤️')]:r=>r.category===5&&r.combo.includes(lead),
        [label+'兩張都小']:r=>r.category===5&&!r.combo.includes(lead)
      },spadeHeart);
    }),
    'AJT 上碰到同花，十次有九次以上還能追大花。KJT 上卻有將近七成，對方已經拿著 A❤️。',' 組'),
    step('只用同花加注，哪一次值得繼續？',[
      '你跟完，底池是 7.1bb 加兩份 7.5bb。再投 5.2bb 分 22.1bb，需要約 23.53%。AJT 拿頂對對這些同花，還有約 28% 權益。KJT 拿順子卻只有約 11%。',
      '拿最極端的兩手試試。AJT 遇到 K❤️9❤️，還能連續補兩張 A 做成四條，也能追葫蘆。KJT 遇到 A❤️9❤️，能讓你做同花順的兩端都被拿走，連平分也沒機會。',
      '對手若把所有順子也拿來加注，兩次都超過 36%。特別是 KJT，他拿沒有紅心的 AQ，只能跟你平分或被你補成同花反超。'
    ],'AQ 遇到 LJ 加到 7.5bb，只推算兩種加注範圍下的攤牌權益',
    ()=>heartBoards.flatMap((b,i)=>[5,4].map(k=>[
      (i?'KJT ':'AJT ')+(k===5?'只同花':'加順子'),equity(highHearts,'LJ',b,spadeHeart,r=>r.category>=k)
    ])),
    '跟完還剩 90.2bb。實戰中如果轉牌沒補到，對手又繼續下注，你還得再跟一注才能看河牌。這條 23.53% 的線只適用於題目約定的直接攤牌。'),
    river(['UTG','LJ'],heartBoards[1]+'7c',spadeHeart,['Ah9h','Ah8h','9h8h','5h4h'],'7h',
      'KJT 轉牌 7☘️，河牌 7❤️ 一定幫你嗎？',[
        '對手拿 A❤️8❤️，你只剩 9❤️ 能做出 9 到 K 的同花順。換成 9❤️8❤️，他沒拿 A❤️，你又可以靠多張紅心追過他。',
        '試著發 7❤️。你看到自己用 Q❤️ 補到同花，他卻用 7、8、9、T、J 做出同花順。剩下七張紅心裡，你只能用六張。'
      ],'對手若是 5❤️4❤️，同一張 7❤️ 反而讓你贏。兩次都能數到七張紅心，最後的權益卻差了四十四分之一。')
  ],
  rule:'同花面拿一張 Q❤️ 跟加注，先估對手有多少組更大的同花。再問他會不會把順子也加進來。KJT 上你已經成順，對只拿同花加注的人反而更難跟。',
  transfer:'回到 K❤️J❤️T❤️7☘️。對手拿 A❤️8❤️，河牌 9❤️ 會讓對方拿 8❤️ 和你一起做成同花順嗎？',
  resolution:'他用 8❤️、9❤️、T❤️、J❤️，還缺 7❤️ 或 Q❤️，做不成同花順。你有 Q❤️，能從 9❤️ 一路用到 K❤️，獨贏。'
});
