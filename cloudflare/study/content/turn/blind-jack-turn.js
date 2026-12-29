import nodes from '../../data.js';
import {suitDecision} from '../../suit-decisions.js';
import {jointDeal} from '../../deal-mass.js';
import {blindShares,routes as lines,tableRate} from './blind-turn-evidence.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {fixedReply} from './turn-responses.js';
import {replyPercent} from '../../reply-equity.js';
import {duels,step} from '../flop/ring-single-study.js';
import {equity,faces,gain,mass,pct,range,rate,riverShares,round,share,weightedEquity} from './seated-evidence.js';
import {flop,bet,call,opened,stab,match,tag,twoFlops,ace,checked,openAce,openedCheck,
  acePair,six,nine,eights,afterEight,deuces,afterTwo} from './blind-jack-lines.js';

const nuts='Tc8h',top='AcTh',both='AcJd';
const actors=[nuts,top,both];
const routes=[flop,bet,call,ace];
const mixes=(hands,code,label)=>hands.map(h=>[boardText(h)+' '+label,rate(checked,h,code)]);

const straight=dealLesson(checked,nuts,[...routes,six,nine],{
  id:'blind-jack-straight',title:'J97 轉牌發 A，大盲拿頂對打 9bb，最大順卻只打 6bb？',
  tags:[...tag,'T8o','ATo','AJo','下注尺寸','最大順'],
  replyStudy:{id:six,combo:nuts},
  holding:'Tc8h',
  intro:'30bb，棄牌到小盲，他 limp，你在大盲拿 T☘️8❤️ 加到 3.5bb，小盲跟注。翻牌 J❤️9🔷7☘️，你已經有最大順。小盲過牌，你打 2bb，他跟注。轉牌 A🔷，底池 12bb，小盲再過牌。',
  question:'現在兩家各剩 24.5bb。你想在河牌把籌碼打光，這裡會先打多少？',
  feedback:'先打一半底池的 6bb，對手跟注，河牌底池就有 24bb，剛好還有 18.5bb 可以推。先打 9bb 也做得到。奇怪的是，T☘️8❤️ 每次都打 6bb，換成只有一對 A 的 A☘️T❤️，卻有九成會打 9bb。',
  transfer:'如果小盲也有 T8，大盲是不是一定可以分到一半的底池？',
  resolution:'先看花色。牌面有兩張方塊。小盲如果是 T🔷8🔷，還有九張方塊讓他獨贏。換成大盲自己拿 T🔷8❤️，擋住那一張 T🔷，就不用擔心對手拿到這一組。',
  rule:'想用大牌打光，可以先算河牌還要打幾成底池，再看轉牌多打的那幾個 bb 會少掉哪些跟注、少掉哪些加注。',
  sections:[
    step('先確認這手順子是怎麼走到轉牌的',[
      '小盲 limp 的時候，大盲可以直接過牌。T☘️8❤️ 加到 3.5bb 的頻率只有約 19%。即使翻牌中了順子，也有將近六成會 check back，打 2bb 約占三成。',
      '把自己換成 A☘️T❤️。翻牌還沒中對，來一張 8 可以成順。換成 A☘️J🔷，翻牌已經有頂對。它們也會打 2bb。我們現在要比的是這三手牌都已經打了 2bb 又被跟注，看到 A🔷 以後怎麼繼續。'
    ],'小盲過牌後，大盲在 J❤️9🔷7☘️ 有多常打 2bb？',
    ()=>faces(actors,h=>rate(bet,h,'R2')),'這一張圖只看翻牌，還沒發轉牌。','%','raise'),
    step('這張 A 幫到了誰？',[
      '大盲的 AT 從 A high 變成頂對，AJ 從頂對變成頂兩對。小盲翻牌可以拿 Q9、87、QT 跟進來，這些牌都沒有因為發一張 A 就超過你。',
      '先假設轉牌和河牌都過牌。對上小盲走到這裡的所有組合，這兩手 Ax 都有八成以上的 equity。原本的最大順更高，能拿回超過九成底池。這三手都有能力向比較弱的牌拿價值。',
      '如果只照現在的勝率排下注尺寸，最適合打大的應該是 T8。下一步就用這個想法來猜三手各打多少。'
    ],'大盲拿這三手牌，小盲轉牌過牌後，各有多少 equity？',
    ()=>faces(actors,h=>pct(equity(checked,h))),'固定大盲的底牌，從小盲範圍扣掉衝突的組合。每一組都算完 44 張河牌。'),
    step('一對、兩對常打 9bb，順子卻選半池',[
      '整個範圍裡，大盲約一半會打 9bb，打 6bb 的只有一成左右。兩手 Ax 都很常用 9bb，T☘️8❤️ 卻全放在比較小的那一注。',
      '先算轉牌打 9bb 的好處。假設小盲拿一手 9 跟注，底池就會有 30bb，河牌只剩 15.5bb。拿 AT 這類頂對，若小盲拿一對 9 或聽牌都願意跟，現在打 9bb 就比打 6bb 多拿到 3bb 的跟注。河牌發 8 時，帶一張 T 就能做成順子，對手未必還願意拿原本的一對跟第二次。',
      '順子面對同一個問題，多了一個選項。轉牌只打 6bb，被跟注後河牌還可以用大約四分之三池打光。既然河牌還能全下，選轉牌尺寸時就可以先看，打小一點能讓對手多跟哪些牌。'
    ],'三手牌分別有多常打 6bb 和 9bb？',()=>[
      ...mixes(actors,'R6','打 6bb'),...mixes(actors,'R9','打 9bb')
    ],'同一手牌的兩列不一定加到 100%，還可以過牌、打其他尺寸或直接全下。','%','raise'),
    {...step('拿著一樣大的順子，還是可能輸掉整個底池',[
      '把小盲的牌翻開，假設他拿 T🔷8🔷。你拿 T☘️8❤️，兩家現在都是 J 高順。河牌發 2🔷，小盲卻可以靠同花把整個底池拿走。發 2♠️，兩家才平分。把花色算進去，這手最大順平均只分到約 40%。',
      '如果你拿的是 A☘️T❤️，河牌來一張 8，兩家都用手上的 T 做順子。剩下三張 8 可以平分，沒有一張能獨贏。換成 A☘️J🔷，剩下兩張 A 和兩張 J 讓你拿到葫蘆，這四張都能獨贏。',
      '再把小盲換成 A♠️9❤️。順子對兩對能贏 40 張河牌，AT 對兩對卻已經落後。大盲看起來都在下注拿價值，願意遇到的對手範圍差很多。'
    ],'大盲對上小盲的方塊 T8 和 A9，能分到多少？',
    ()=>['Td8d','As9h'].flatMap(v=>actors.map(h=>[boardText(h)+' 對 '+v[0]+v[2],duels(nodes[ace].board,h,v)[0][1]])),
    '先用兩手確實在小盲過牌範圍裡的牌做對照。下方可以切換大盲的手牌和河牌。'),
      riverStudy:{board:nodes[ace].board,seats:['BB','SB'],hands:[actors,['Td8d','As9h']],initial:'2d'}},
    step('換成 9bb，小盲多棄掉了什麼？',[
      '把自己固定在 T☘️8❤️。打 6bb，小盲約 32% 會棄牌，59% 跟注，剩下約 9% 會加注。先做個假設。就算你這一組順子改打 9bb，小盲也照原本面對 9bb 的範圍回應。結果他會多棄掉約 10%。',
      '具體看一手 Q🔷9♠️。面對 6bb，它還有接近一半會跟注。換成 9bb，只剩 2% 左右。它只拿了一張方塊，就算河牌發方塊也湊不成同花。河牌來 Q 或 9，它會補到兩對或三條，還是輸給你的順子。',
      '這就跟拿 AT 很不一樣。拿 AT 時，河牌的 Q 和 9 都會讓你失去領先。打 9bb 而非 6bb，對手願意拿 Q9 跟，你就趁領先時讓他多跟 3bb。他要是棄牌，你也不用擔心被反超。拿 T8 時，打掉 Q9 幾乎沒有保護到自己的勝率，卻少了一次讓它跟注的機會。'
    ],'大盲拿 T☘️8❤️。前兩列看小盲棄牌，後兩列看 Q🔷9♠️ 跟注',()=>[
      ...[six,nine].map((id,i)=>[(i?'9bb':'6bb')+' 棄牌率',replyPercent(fixedReply(id,nuts).fold.share)]),
      ...[six,nine].map((id,i)=>[(i?'9bb':'6bb')+' Q9 跟注',rate(id,'Qd9s','C')])
    ],'大盲這組 T8 實際只選 6bb。第二列保留小盲面對 9bb 的原解，扣掉 T☘️ 和 8❤️ 後重算。','%',['fold','fold','call','call']),
    step('打了 6bb，小盲還能加到 13.9bb',[
      '小盲也可能拿著剛才的 A♠️9❤️。這一組翻前很少走到這裡，卻是很清楚的例子。遇到你打 6bb，它幾乎每次都加到 13.9bb。T☘️8❤️ 既能讓一些比較弱的一對跟注，也不怕兩對想把底池打大。',
      '改拿 AT 打 9bb，被全下的時候仍有約 67% 的 equity。這和剛才翻開 A9 看到的結果差很多，因為小盲除了兩對，還會拿其他牌推。不能只拿一手 A9 就判斷自己遇到加注該怎麼做。',
      '把小盲所有回應和河牌打法都算回來，順子打半池比打四分之三池多約 0.30bb。AT 和 AJ 則是 9bb 較好。AT 打 12bb 的 EV 還高出 9bb 約 0.01bb，這點差距可能受收斂誤差影響，不需要硬分哪一個尺寸最好。'
    ],'同一組牌，打 6bb 比打 9bb 多多少 EV？',
    ()=>faces(actors,h=>gain(checked,h,'R6','R9',3)),
    '這張圖直接比較原解的行動 EV。前面的跟注、棄牌和加注牌例分別解釋一部分，沒辦法單獨還原這些差額。','bb')
  ]
});


const qLow=['Qd2c','Qh2c','Qd3s','Qh3s','Qd4c','Qh4c'];
const qCalls=['Qd8d','Qh8h','Qd7d','Qh7h','Qd5d','Qh5h'];
const diamondQueen=dealLesson(checked,qLow[0],[...routes,nine],{
  id:'blind-jack-diamond-queen',title:'河牌發方塊也湊不成同花，Q🔷2☘️ 為什麼還想繼續詐唬？',
  tags:[...tag,'Q2o','Q3o','Q4o','阻擋效應','兩槍'],
  replyStudy:{id:nine,combo:qLow[0]},
  focusByNode:Object.fromEntries([flop,call,ace,nine].map(id=>[id,'Q8s'])),
  holding:'Qd2c',
  intro:'30bb，棄牌到小盲，他 limp，你在大盲拿 Q🔷2☘️ 加到 3.5bb，他跟注。翻牌 J❤️9🔷7☘️，小盲過牌，你打 2bb，他跟注。轉牌 A🔷，底池 12bb，小盲再過牌。',
  question:'桌上兩張方塊，你手上只有一張。哪怕河牌再發一張方塊，也只能湊到四張。把 Q🔷 換成 Q❤️，會影響你要不要再打一槍嗎？',
  feedback:'拿 Q🔷2☘️，大約 44% 會打 9bb。拿 Q❤️2☘️，打同一注只剩 0.5%。這張 Q 的花色，最直接影響的是小盲還能拿什麼牌繼續。',
  transfer:'換到對面。小盲如果拿的是 Q9，想用一對 9 跟這 9bb，大概會比較想拿哪一張 Q？',
  resolution:'對手的詐唬裡有 Q🔷2☘️、Q🔷3♠️ 和 Q🔷4☘️。你自己拿著 Q🔷，他一手都拿不到。下一篇把 9♠️ 留在手上，只換 Q 的花色，看看這個影響有多大。',
  rule:'挑詐唬的時候，把自己手上這張牌交給對手試試看。如果他會拿它跟注或加注，你擋到這些組合有好處。也要反過來看，另一個花色有沒有擋到你希望他棄掉的牌。',
  sections:[
    step('先確認兩個花色都會打到這裡',[
      '這一手大盲翻前拿 Q2o 加到 3.5bb 的頻率約 76%。翻牌打 2bb，Q🔷2☘️ 約 44%，Q❤️2☘️ 約 48%。在看到 A🔷 以前，兩種花色都會拿來下注。',
      '先看轉牌這個 9bb 的尺寸。把 2☘️ 換成 3♠️ 或 4☘️，三組不同的踢腳都出現同樣的規律。手上有 Q🔷 的那一組，明顯更常打。',
      '它們都沒中對，沒有順子聽牌，也沒聽花。只看自己河牌能補到什麼，很難想出為什麼會差這麼多。'
    ],'大盲在 A🔷 上有多常再打 9bb？',()=>faces(qLow,h=>rate(checked,h,'R9')),
    '每兩列固定第二張牌，只換 Q 的花色。沒打 9bb 還可以打別的尺寸。','%','raise'),
    step('如果方塊 Q 在小盲手上呢？',[
      '先留著自己手上的 Q❤️2☘️，這樣小盲還能拿 Q🔷8🔷。翻牌他就能靠一張 T 補到順子，轉牌多了同花聽牌。現在你打 9bb，他幾乎每次都跟。',
      '改成你拿 Q🔷2☘️，小盲就不可能再有 Q🔷8🔷。相反地，你讓他有機會拿 Q❤️8❤️。翻牌原本還有後門花，轉牌來的是方塊，這一手遇到 9bb 每次都棄牌。',
      '換成 Q7s 也一樣。有一對 7 加同花聽牌，他會跟。只剩一對 7，他就棄牌。甚至 Q🔷5🔷 沒有一對，還是幾乎每次都跟。'
    ],'把這幾組牌發給小盲，面對 9bb 他有多常跟注？',()=>faces(qCalls,h=>rate(nine,h,'C')),
    '小盲拿哪一張 Q，大盲就不能拿同一張。這裡依次對照不同發牌結果，只列跟注，不含全下。','%','call'),
    step('3% 的棄牌率，夠改變選擇嗎？',[
      '現在把所有不衝突的牌都放回去。大盲拿 Q🔷2☘️，小盲約 41% 棄牌。大盲改拿 Q❤️2☘️，小盲約 38% 棄牌。剛才單獨看 Q7s，兩個花色差了整整 100%。把其他牌加回來，整體只差了 3%。',
      '先做個簡單估計。假設小盲棄牌時你就贏 12bb，其他時候一律損失 9bb。對手的回應從繼續變成棄牌一次，你就從損失 9bb 變成贏 12bb，前後差了 21bb。多 3%，平均就能差到 0.63bb。',
      '這個假設下，打 9bb 需要約 43% 的棄牌率才不虧。兩手都沒達到。真實牌局裡，被跟注還有機會在河牌反超，也有些河牌可以繼續詐唬。這些機會值多少，要再和現在過牌的 EV 比。'
    ],'固定大盲的兩張牌打 9bb，小盲有多常棄牌？',
    ()=>faces(qLow,h=>replyPercent(fixedReply(nine,h).fold.share)),
    '保留小盲面對 9bb 的原解。每換一組大盲底牌，都重新扣掉跟它衝突的組合。','%','fold'),
    step('最值得記的是拿錯花色的代價',[
      'Q🔷2☘️ 打 9bb 比過牌多約 0.02bb。換成 Q❤️2☘️ 再打一樣大，反而比過牌少了約 0.22bb。Q3 和 Q4 的方向也相同。剛才算的 0.63bb 不能直接當成兩手實際的 EV 差。',
      '這也解釋了為什麼不需要記住 43.9% 這個比例。拿 Q🔷2☘️，過牌和打 9bb 的差距很小。若把沒方塊的 Q2 都拿來打，才是這一組比較嚴重的錯誤。',
      '下次看到轉牌多出一門同花聽牌，先回想翻牌對手會拿哪些同花牌跟注。這些牌有多少因為轉牌的花色，從原本可以打掉的牌，變成現在願意跟的牌？'
    ],'大盲打 9bb 比過牌多多少 EV？',()=>faces(qLow,h=>gain(checked,h,'R9','X',3)),
    '圖中包含後續所有行動。稍微領先的選擇和最常用的打法未必完全一致，微小差距可能受收斂誤差影響。','bb')
  ]
});

const nineKick=['Qd9s','Qh9s','Qc9s'];
// Holding one queen rules out the other scenario's bluffs and value bets.
// Count only combos using the queen we put back into BB's range.
function tradedQueens(){
  const allowed=[['Qd9s','Qh'],['Qh9s','Qd']];
  return [false,true].flatMap(made=>allowed.map(([h,q])=>{
    const selected=range(nine,h).filter(r=>r.combo.includes(q)
      &&(made?/^(AQ|QJ|QQ)/:/^Q[2345]/).test(r.key));
    return [boardText(h)+(made?' 對強牌':' 對詐唬'),round(mass(selected),3)];
  }));
}
function fewerBluffs(){
  const sets=nineKick.slice(0,2).map(h=>[h,riverShares(nine,h)]);
  const holding=(label,omit)=>sets.map(([h,hands])=>[
    boardText(h)+' '+label,pct(weightedEquity(hands.filter(r=>!omit(r.key))))
  ]);
  return [
    ...holding('原解',()=>false),
    ...holding('少 Q2o',k=>k==='Q2o'),
    ...holding('少 Q2o 到 Q5o',k=>/^Q[2345]o$/.test(k))
  ];
}
const queenNine=dealLesson(nine,nineKick[0],[...routes,checked],{
  id:'blind-jack-queen-nine',title:'剛才大盲想拿 Q🔷 詐唬，現在你在小盲拿 Q9，還想要這張 Q🔷 嗎？',
  tags:[...tag,'Q9o','阻擋效應','抓詐','勝率實現'],
  holding:'Qd9s',
  intro:'30bb，棄牌到小盲，你拿 Q🔷9♠️ 補盲，大盲加到 3.5bb，你跟注。翻牌 J❤️9🔷7☘️，你過牌，大盲打 2bb，你跟注。轉牌 A🔷，你再過牌，大盲打 9bb，底池原本有 12bb。',
  question:'如果 Q🔷 會讓對手少一些同花聽牌，手上有這張牌，跟注會比較安心嗎？',
  feedback:'在小盲拿著 Q🔷9♠️，遇到這一注幾乎每次都棄。只把 Q🔷 換成 Q❤️，原解卻有一半會跟。先看這張 Q 在對面時，會被拿來做什麼。',
  transfer:'假設大盲只把原本打 9bb 的 Q2o 改成過牌，其他一切不變。Q❤️9♠️ 的勝率還比較高嗎？',
  resolution:'還是比較高，從原本領先約 0.73% 縮到約 0.27%。把 Q3o、Q4o、Q5o 也一起拿掉，勝率高低才會對調。',
  rule:'拿一對抓詐，別只問有沒有擋到同花聽牌。先找出你最想遇到的幾手詐唬，看看是哪一張牌讓他願意繼續下注。',
  sections:[
    step('翻牌都跟，轉牌才分開',[
      '先把 9♠️ 固定，只看 Q🔷、Q❤️、Q☘️。翻牌面對 2bb，這三組 Q9 都有 98% 以上會跟注。轉牌發了 A🔷，大盲打 9bb，後兩組還有一半左右會跟，Q🔷9♠️ 只剩 2% 左右。',
      '三組都只有一對 9。手上有 Q🔷，就算河牌再發方塊，也不會變成同花。它唯一多出來的資訊是，大盲不可能再拿到這張牌。'
    ],'固定 9♠️，只換 Q 的花色，轉牌有多常跟 9bb？',
    ()=>faces(nineKick,h=>rate(nine,h,'C')),'只列跟注。這三手面對這個尺寸都沒有加注。','%','call'),
    step('明明三手都有四成多的勝率，為什麼還要棄牌？',[
      '補 9bb，底池會變成 30bb。只要河牌保證能看到攤牌，三成的 equity 就夠了。這三組不但都超過四成，差距連 1% 都不到。',
      '但兩家還各有 15.5bb，大盲在河牌可以再推。就算河牌對你沒有什麼影響，你也不能保證拿一對 9 跟到底。現在的 equity，和算完河牌所有下注以後的跟注 EV，回答的是兩個不同的問題。'
    ],'假設跟完直接攤牌，Q9 對大盲打 9bb 的範圍有多少 equity？',
    ()=>faces(nineKick,h=>pct(equity(nine,h))),'每一組小盲的底牌，都會讓大盲能拿來下注的組合稍微不同。'),
    {...step('把手上的 Q🔷 交給大盲，換回 Q❤️',[
      '你拿 Q❤️9♠️，大盲就有機會拿到 Q🔷2☘️。假設對手真的是這一手，44 張河牌全部都由你贏。來一張 2，他還是比你小。來一張 Q，他只補到一對，你卻拿到兩對。',
      '大盲拿 Q🔷2☘️ 約 44% 會打 9bb，拿 Q❤️2☘️ 只有 0.5%。小盲的方塊 Q 一換成紅心 Q，這手你很希望遇到的詐唬就多了起來。把 Q2 到 Q5 都算進去，光是使用剛放回去那一張 Q 的詐唬，就從約 0.01 組變成 0.90 組。',
      '不過，讓大盲拿到 Q🔷，也會多出一些 AQ、QJ 和 QQ。這三類有用到換回去那張 Q 的牌，約從 0.75 組變成 1.11 組。兩邊都有增加，前面那群詐唬增加得比較多。',
      '這個對照能說明為什麼兩個花色的勝率會往這個方向變。要把差距換算成跟注能賺多少，還得把其他組合和河牌行動放回去。'
    ],'只看大盲用另一張 Q 打 9bb，詐唬和強牌各有幾組？',
    tradedQueens,'你拿 Q🔷 就數 Q❤️，拿 Q❤️ 就數 Q🔷。前兩列只數 Q2 到 Q5，後兩列只數 AQ、QJ 和 QQ。',' 組'),
      riverStudy:{board:nodes[ace].board,seats:['SB','BB'],hands:[['Qh9s'],['Qd2c','Qd4c','KsJs']],initial:'Qc'}},
    step('哪一組比較值得練習？',[
      '把後續決定一起算，Q❤️9♠️ 和 Q☘️9♠️ 跟注都只比棄牌多不到 0.01bb，這種差距可能受收斂誤差影響。就算兩手跟注頻率有一點差別，實戰可以把它們當成同一類邊緣牌。',
      '換成 Q🔷9♠️，跟注少了約 0.11bb。把 9♠️ 換成 9☘️ 再算一次，Q🔷9☘️ 跟注也少約 0.10bb，Q❤️9☘️ 則接近打平。',
      '如果你只記得「有方塊就比較好抓詐」，這兩組很容易跟過頭。先想對手會拿 Q🔷 配哪一張小牌打第二槍。你擋掉的這些牌，碰巧也是你最希望留在他下注範圍裡的牌。'
    ],'小盲補 9bb，比現在棄牌多多少 EV？',
    ()=>faces(nineKick,h=>gain(nine,h,'C','F',3)),'這裡使用原解的跟注 EV，已包含後續可能的河牌下注。','bb'),
    step('如果對手很少拿這種 Q high 打第二槍呢？',[
      '先只改一件事。大盲原本拿 Q2o 打 9bb 的部分全部改成過牌。其他牌繼續照原本的頻率打。面對剩下的下注範圍，這兩組 Q9 還能贏多少？',
      '拿 Q🔷9♠️，本來就遇不到 Q🔷2☘️，少了 Q2o 這一群，勝率只從 42.38% 降到 42.32%。拿 Q❤️9♠️，少了好幾組原本很常遇到、而且你有把握贏過的詐唬，勝率從 43.11% 降到 42.59%。',
      '再多拿掉 Q3o、Q4o、Q5o，Q🔷9♠️ 的勝率反而稍微高一點。注意兩手都比一開始少了。對手詐唬變少，原本比較適合抓詐的花色失去優勢，不代表另一手就能多跟。',
      '下次看到對手河牌攤出 Q🔷3♠️，除了記得他敢打第二槍，也可以回想這手如果換成 Q❤️3♠️，他還會不會打。這個差別才會影響你要拿哪一張 Q 來跟。'
    ],'依序減少大盲的詐唬，兩組 Q9 對剩下的下注範圍有多少 equity？',
    fewerBluffs,'只改這幾手不同花 Qx。每次重新計算剩下組合的比重，枚舉 44 張河牌。沒有重算河牌策略或跟注 EV。')
  ]
});


const strongAce='AsQd';
const aceLead=dealLesson(openAce,strongAce,[opened,stab,match,openedCheck,...routes,checked],{
  id:'blind-jack-ace-lead',title:'同樣跟了 2bb，轉牌發 A，為什麼只有一桌的小盲會先打？',
  tags:['Chip EV','30bb','SB','BB','轉牌','J97','AQo','範圍優勢','堅果優勢'],
  focusByNode:Object.fromEntries([stab,openedCheck,flop,call,ace].map(id=>[id,'Q9o'])),
  holding:'AsQd',
  intro:'30bb，棄牌到小盲，你拿 A♠️Q🔷 開到 3.5bb，大盲跟注。翻牌 J❤️9🔷7☘️，你過牌，大盲打 2bb，你跟注。轉牌 A🔷，底池 12bb。現在你有頂對，會先打嗎？',
  question:'換一桌。小盲先 limp，大盲加到 3.5bb，小盲跟注。翻牌同樣過牌跟了 2bb。這次先別指定小盲是哪兩張牌。轉牌一樣發 A🔷，他還會主動下注嗎？',
  feedback:'小盲自己開池，轉牌有四分之一左右會先下注。小盲補盲再跟注，轉牌卻整個範圍過牌。兩桌連底池都一樣，先找 A♠️Q🔷 是怎麼來到轉牌的。',
  transfer:'如果把小盲開池這桌的 AQ 換成 K🔷9♠️，還要照著範圍優勢打 6bb 嗎？',
  resolution:'K🔷9♠️ 大約 93% 過牌，打 6bb 只占 0.2%。你希望對手拿更差的一對跟注，但打這個尺寸能留下多少？範圍有很多 A，能讓小盲多下注，卻不保證每一對都能從同樣的尺寸拿到價值。',
  rule:'看到一張高牌，先回翻前找兩家的強 Ax，再看翻牌哪些會過牌跟注、哪些會下注。即使上一街下注和跟注的頻率都很接近，兩家留下的牌也可能完全不同。',
  sections:[
    step('先把轉牌蓋起來，只看翻牌',[
      '後面先看小盲補盲的那一桌，再看小盲開池的那一桌。兩桌翻牌一開始都是 8bb，小盲過牌後，大盲用大約四分之一的範圍打 2bb。小盲碰到這個尺寸，跟注的頻率都接近 63%。',
      '如果你只看這兩個數字，可能覺得同樣是盲戰，同一張轉牌大概可以用同一套打法。試著從這裡再發一張 A🔷。'
    ],'小盲過牌後，大盲有多常打 2bb？打了以後小盲有多常跟？',()=>[
      ...lines('大盲打 2bb',[bet,stab],id=>tableRate(id,'R2')),
      ...lines('小盲跟注',[call,match],id=>tableRate(id,'C'))
    ],'標籤裡的 limp 和開池都是小盲翻前的選擇。前後兩組的分母不同。','%',['raise','raise','call','call']),
    step('小盲先下注，這一桌用什麼尺寸？',[
      '小盲補盲的那一桌，轉牌整個範圍過牌。小盲開池那桌過牌降到約 74%，多出來的下注主要打 6bb，另外有少量打 2.4bb。',
      '一樣是翻牌過牌跟注後轉牌先打。第一桌大盲是翻前加注者，第二桌小盲自己才是翻前加注者。要知道差在哪，最簡單的方式就是看自己手上這組 AQ。'
    ],'A🔷 發出來，小盲先過牌和打半池的頻率各是多少？',()=>[
      ...lines('過牌',acePair,id=>tableRate(id,'X')),...lines('打 6bb',acePair,id=>tableRate(id,'R6'))
    ],'一樣都是底池 12bb，兩家剩下 24.5bb。','%',['call','call','raise','raise']),
    step('把翻前就走到別條路的 AQ 拿掉',[
      '第一桌，小盲補盲再跟加注，來到這裡的牌裡已經沒有 AQ 和 AK。翻牌即使願意用 A high 跟 2bb，轉牌中了頂對，常常也要面對大盲踢腳更好的 A。',
      '第二桌小盲開池就不同了。他可以拿 AK 和 AQ 開到 3.5bb，翻牌過牌，再跟這注四分之一池。把翻前和翻牌的頻率都乘進去，小盲還有 9.2 組 AK 和約 5 組 AQ，大盲跟注進來的牌打到這裡，這兩手加起來卻一組都沒有。',
      '大盲的 A 也跟著變少。現在先別指定自己的底牌，把兩家所有不衝突的牌配在一起。看見一張 A 在其中一家手上，機會比較大的那一方，從大盲換成了小盲。'
    ],'到轉牌還沒人行動時，兩家各有多大機會拿到至少一張 A？',
    ()=>blindShares(acePair,k=>k[0]==='A'),
    '每一桌分開算，包含 AA。兩家可能各有一張 A，兩列不能直接相加。組合數看的是單邊範圍，圖中再扣掉對手拿走的牌。'),
    step('可是，誰的最大順比較多？',[
      '第一桌小盲有不少 T8，補盲再跟注、翻牌過牌跟注都很自然。大盲翻前拿 T8o 可以直接過牌，少了一批會加到 3.5bb 的組合。兩家真的走到轉牌，小盲拿到 T8 的機會約 5%，大盲還不到 1%。',
      '換成第二桌，大盲翻前拿 T8 跟注，翻牌打 2bb。現在是大盲比較常有最大順。這個方向剛好和先前的 A 相反。',
      '如果只看誰有比較多最大順，會猜第一桌小盲先下注比較多。結果他卻每次都過牌。還要看順子以外，誰有比較多可以向一對 J、一對 9 收費的頂對。'
    ],'同樣的四個範圍，各有多大機會拿到 T8？',()=>blindShares(acePair,k=>k.startsWith('T8')),
    'T8 同花、不同花都算。此時牌面只有兩張方塊，T8 仍是最大順。'),
    step('小盲兩桌的平均勝率都比較高，差在哪？',[
      '把兩家一路帶來的牌全部放進去，假設後面都過牌。小盲兩桌都能分到一半以上的底池，一桌約 53%，另一桌約 58%。用五成當成先不先下注的分界，也猜不出兩桌的打法。',
      '第一桌小盲先過牌，大盲有約 65% 會下注，光是打 9bb 就過半。小盲的順子過牌，很有機會等到大盲自己把底池做大。',
      '第二桌小盲如果過牌，大盲有約 58% 會 check back。小盲手上的 AK、AQ 想向一對 9 或聽牌拿價值，等對手自己下注就沒那麼可靠。兩家的過牌和下注範圍會一起調整，不能把這個差距當成小盲先打的唯一原因。'
    ],'如果一路過牌到攤牌，小盲整個範圍能分到多少？',
    ()=>lines('小盲 equity',acePair,id=>pct(jointDeal(id).find(p=>p.pos==='SB').equity)),
    '這張圖在小盲轉牌還沒過牌時算。文中的大盲下注率，要等小盲已經過牌再看。'),
    step('回到第一手的 A♠️Q🔷',[
      '小盲開池那桌，回到你拿 A♠️Q🔷 的情況。原解約四分之三會打 6bb。把牌換成 A☘️K☘️，踢腳更大，打 6bb 反而只剩 46% 左右。兩手的過牌和半池 EV 都差不到 0.01bb，這個頻率順序不適合直接拿來記。',
      '再把 A♠️Q🔷 裡的 A♠️ 換成 9♠️。Q🔷9♠️ 還有兩成左右會打 6bb，K🔷9♠️ 幾乎沒有。拿 K9 的時候，先過牌比打 6bb 多約 0.04bb。對手有些還沒中對的牌，遇到你下注會棄牌，看到你過牌卻可能繼續下注。',
      '在實戰裡先把強 Ax 找出來，確認自己有哪些牌可以先打。再去挑哪些牌要留下來過牌。這個順序會比背下四手的下注頻率更有用。',
      '小盲自己開池的這桌，把 A♠️Q🔷 換成 K🔷9♠️，轉牌約 93% 過牌，打 6bb 只有 0.2%。小盲留下許多頂對，能拿來打半池的是一部分強 Ax。換成一對 9，得另外確認有哪些更弱的一對願意跟注。'
    ],'只看小盲開池的那一桌，這四手牌有多常先打 6bb？',
    ()=>faces([strongAce,'AcKc','Qd9s','Kd9s'],h=>rate(openAce,h,'R6')),
    '這裡只列半池。除了過牌，還可以打 2.4bb 或全下。','%','raise')
  ]
});


const [eight,openEight]=eights,queenTen='QdTh';
const straightHands=['Tc9c','KcTc','8d8c','QcTd'];
const facing=(label,fn)=>lines(label,afterEight,id=>share(range(id,queenTen),r=>fn(r.key)));
const quarterPot=afterEight.map(id=>id+'-vs-R3');
function smallerStraightReplies(){
  const straights=Object.fromEntries(quarterPot.map(id=>[id,fixedReply(id,queenTen,c=>c.includes('T')&&!c.includes('Q'))]));
  return [
    ...lines('跟注',quarterPot,id=>pct(straights[id].call.share)),
    ...lines('加注',quarterPot,id=>pct(straights[id].raise.share)),
    ...lines('占全部過牌',quarterPot,id=>pct(straights[id].raise.mass/fixedReply(id,queenTen).total.mass)),
  ];
}
const queenHigh=dealLesson(afterEight[1],queenTen,[opened,stab,match,...eights,...routes.slice(0,3),afterEight[0],...quarterPot],{
  id:'blind-jack-queen-ten',title:'轉牌補到最大順，為什麼一桌過牌 99%，另一桌打 3bb 卻有 98%？',
  tags:['Chip EV','30bb','SB','BB','轉牌','J97','QTo','最大順','慢打'],
  holding:'QdTh',
  intro:'30bb，小盲開到 3.5bb，你在大盲拿 Q🔷T❤️ 跟注。翻牌 J❤️9🔷7☘️，小盲過牌，你打 2bb，他跟注。轉牌 8♠️，底池 12bb，小盲過牌。現在你從 8 連到 Q，拿到最大順。',
  question:'假設翻前換成小盲 limp，你加到 3.5bb，他跟注。兩家再走完同一條翻牌行動。這張 8♠️ 上，你想拿最大順收多少？',
  feedback:'小盲開池那桌，大盲拿這組 QT 有約 98% 打 3bb。換成大盲自己翻前加注，卻有接近 99% 會過牌。兩桌你都能贏到九成六左右，差別得退到翻前找。',
  transfer:'如果小盲也有一張 T，河牌再來一張 Q，兩家就一定平分嗎？',
  resolution:'小盲如果是 KT，他會靠手上的 K 和 T，加上桌面的 Q、J、9 連到 K。你手上原本的 Q 高順沒有變大。這三張 Q 對 T9 只能平分，對 KT 卻可以讓他獨贏。',
  rule:'慢打最大順之前，先想自己的過牌範圍還有沒有這種牌，再看對手有多少比你小一級、願意跟注或加注的牌。兩個條件都會跟著翻前的行動改變。',
  sections:[
    step('先看同一組 QT，多常會走到這裡？',[
      '第一桌小盲補盲。你在大盲拿 Q🔷T❤️，約四分之一會加到 3.5bb。到了翻牌，小盲過牌，你有接近九成 check back，只有約 8% 會打 2bb。',
      '第二桌小盲開池。你翻前拿這組 QT 每次都跟，到了翻牌有約 36% 會打 2bb。假設每一桌都發給你一千次這組牌，並固定都是這張翻牌、小盲翻牌先過牌。只看你自己兩次的選擇，第一桌走這條路的剩約 19 次，第二桌有 357 次。',
      '這個算法暫時沒乘進小盲跟注的機會，也沒管之後發哪張轉牌。它只告訴你，這組 QT 在大盲自己加注的範圍裡，本來就少很多。'
    ],'先看大盲翻前加到 3.5bb 或跟注，再看翻牌打 2bb',()=>[
      ['大盲加到 3.5bb',pct(suitDecision(bet,queenTen).reach)],['大盲跟 3.5bb',pct(suitDecision(stab,queenTen).reach)],
      ...lines('翻牌打 2bb',[bet,stab],id=>rate(id,queenTen,'R2'))
    ],'前兩列看大盲翻前的選擇。後兩列的標籤是小盲翻前的行動。','%',['raise','call','raise','raise']),
    step('小盲轉牌過牌，大盲還剩多少最大順？',[
      '現在把其他花色都加回來，也算進小盲的選擇和牌面。小盲補盲那桌，看到他在 8♠️ 上過牌，大盲整個範圍只有約 0.43% 是 QT，小盲自己卻有約 4%。',
      '換成小盲開池。這次兩家都有約 3% 的 QT。兩桌都是一張 T 就成順，大盲拿到最大順的比例卻比剛才高了好幾倍。如果大盲每次拿 QT 都下注，過牌範圍就少了這些能贏過其他 Tx 的強牌。'
    ],'轉牌小盲已經過牌。先不看大盲的手牌，兩家各有多常拿到 QT？',
    ()=>blindShares(afterEight,k=>k.startsWith('QT')),
    '這裡還沒指定大盲是 Q🔷T❤️，兩家所有相容的底牌都算進來。'),
    step('現在才翻開 Q🔷T❤️',[
      '你真的拿到這組 QT，對兩個過牌範圍都有約 96% 的 equity。第一桌幾乎每次都 check back，第二桌幾乎每次都打 3bb。這個小注只占底池四分之一。',
      '先想你打 3bb 時，最希望小盲拿什麼。兩對可以跟，暗三條也可以跟。更想遇到的是一樣有 T，卻沒有 Q 的順子。它們現在很強，想在河牌贏過你卻很難。'
    ],'大盲拿 Q🔷T❤️，兩桌的 equity、過牌率和打 3bb 的頻率',()=>[
      ...lines('勝率',afterEight,id=>pct(equity(id,queenTen))),
      ...lines('過牌',afterEight,id=>rate(id,queenTen,'X')),
      ...lines('打 3bb',afterEight,id=>rate(id,queenTen,'R3'))
    ],'勝率是假設直接攤牌。過牌和下注的頻率則包含了河牌還可以繼續行動的考量。','%',[null,null,'call','call','raise','raise']),
    {...step('把河牌固定成 Q♠️，先比較 T9 和 KT',[
      '小盲拿 T☘️9☘️，Q♠️ 讓他跟你一樣從 8 連到 Q，兩家平分。你手上一張 Q，還剩三張 Q 可以讓他平分。其餘 41 張都由你贏。',
      '換成 K☘️T☘️，發 Q♠️ 時他可以從 9 連到 K。剛才那三張平分的牌，現在全部是你輸。即使如此，你對這手 KT 還有約 93% 的勝率。',
      '反而是現在只有暗三條的 8🔷8☘️ 比較麻煩。剩下一張 8，三張 J、三張 9、三張 7，共十張河牌可以讓他拿到四條或葫蘆。能讓這些牌現在就跟注，也是下注的理由。'
    ],'拿 Q🔷T❤️，對小盲這四手牌能分到多少底池？',
    ()=>duels(nodes[openEight].board,queenTen,...straightHands),
    '四手都在小盲開池這桌的過牌範圍。試著把河牌從 Q♠️ 換成 9♠️，看看哪一手能反超。'),
      riverStudy:{board:nodes[eight].board,seats:['BB','SB'],hands:[[queenTen],straightHands],initial:'Qs'}},
    step('你拿走一張 Q 和一張 T，小盲的過牌範圍裡還剩多少順子？',[
      '剛才沒看手牌，第一桌小盲有 4% 左右的 QT。你手上確定拿走一張 Q 和一張 T 以後，小盲剩下的 QT 只占約 2.8%，第二桌還不到 2%。',
      '拿 T 卻沒有 Q 的部分，第一桌約 12.6%，第二桌約 14.4%。還有一手容易漏掉。小盲開池那桌有接近一組 65s，靠 5、6、7、8、9 做成更小的順子，占了約 0.8%。換到第二桌，對手和你平分的順子變少，能向他拿價值的順子變多。現在只看拿 T 卻沒有 Q 的 J 高順，小盲會怎麼回應你的 3bb？'
    ],'固定大盲的兩張牌，三種順子各占小盲過牌範圍多少？',()=>[
      ...facing('QT',k=>k.startsWith('QT')),
      ...facing('有 T 沒有 Q',k=>k.includes('T')&&!k.includes('Q')),
      ...facing('65s',k=>k==='65s')
    ],'分母是小盲能拿到的所有過牌組合。不能再拿上一張圖的單手勝率當作跟注率。'),
    step('打四分之一池，對手會自己把底池加大嗎？',[
      '第一桌有個限制。你拿 Q🔷T❤️ 偶爾打 1.2bb，從不打 3bb。這裡假設你改打 3bb，小盲仍照原來面對這個尺寸的策略回應。第二桌你有 97.6% 會選 3bb。',
      '扣掉你的 Q 和 T，小盲拿 J 高順時，兩桌都幾乎不棄牌。第一桌約 49% 會加注，第二桌提高到約 55%。算回小盲全部過牌的手牌，第二桌每一百次過牌，約有 14.4 次拿 J 高順，其中約 7.9 次會加注。',
      '第一桌同樣算只有約 6.2 次。第二桌更常碰到小一級的順子，對方拿這種順子又更願意加注。你只打 3bb，就多了一些讓他主動放進更多籌碼的機會。'
    ],'小盲過牌後遇到 3bb，手上有 T 卻沒有 Q 的順子怎麼打？',
    smallerStraightReplies,
    '前四列只看 J 高順。最後兩列改看小盲所有過牌的手牌，有多少是拿 J 高順加注。limp 和開池都指小盲翻前的動作。','%',['call','call','raise','raise','raise','raise']),
    step('接近百分之百的頻率差，等於多大的錯誤？',[
      '第一桌拿大盲的 Q🔷T❤️ 打 3bb，比過牌少約 0.12bb。第二桌過牌，則比打 3bb 少約 0.11bb。頻率看起來完全相反，真正選錯的代價都在 0.1bb 左右。',
      '再看第一桌。如果見到最大順就打半池，這手打 6bb 卻比過牌少約 0.69bb。你本來就很少走到這一步，真遇到了，先顧好下注尺寸，比精確分出要過牌 99% 還是 95% 更有幫助。'
    ],'大盲拿 Q🔷T❤️，打 3bb 比過牌多多少 EV？',
    ()=>lines('打 3bb',afterEight,id=>gain(id,queenTen,'R3','X',3)),
    '這裡比較原解的兩個行動，已計入對手回應和河牌行動。','bb')
  ]
});

const [lowCheck,openLowCheck]=afterTwo;
const kingJackHands=['KsJs','KcJc'],[spades]=kingJackHands;
const twoPaths=[...twoFlops,...deuces];
const clubDraw=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const twoRoutes=(label,read)=>lines(label,afterTwo,read);
const kingJack=dealLesson(lowCheck,spades,[...twoPaths,openLowCheck],{
  id:'blind-jack-king-jack',title:'J97 轉一張 2，頂對多了同花聽牌，怎麼反而不打滿池了？',
  tags:[...tag,'KJs','頂對','同花聽牌','下注尺寸'],
  focusByNode:Object.fromEntries([flop,call,...deuces].map(id=>[id,'T8o'])),
  holding:'KsJs',
  intro:'30bb，盲戰。小盲 limp，你在大盲拿 K♠️J♠️ 加到 3.5bb，小盲跟注。翻牌 J❤️9🔷7☘️，你在小盲過牌後打 2bb，他跟。轉牌 2☘️，小盲再過牌。底池 12bb，兩家各剩 24.5bb。',
  question:'你有頂對，對手的 9x、7x、順子聽牌都可能繼續。先想你要打 9bb 還是 12bb。再把手上的黑桃都換成梅花，你想打大一點嗎？',
  feedback:'K♠️J♠️ 有三成五打滿池，多了同花聽牌的 K☘️J☘️ 卻幾乎都打 9bb。先看滿池這個尺寸在哪一種盲戰裡比較常出現。',
  sections:[
    step('同樣是兩家都放了 3.5bb，誰先加注很重要',[
      '第一桌小盲 limp、大盲加到 3.5bb。第二桌改成小盲直接開到 3.5bb、大盲跟。兩桌都是小盲在 J❤️9🔷7☘️ 過牌跟 2bb，轉牌發 2☘️。',
      '先看小盲，兩桌幾乎都是過牌。再看大盲，兩桌也差不多，大約六成會繼續下注。如果只看轉牌下注頻率，會很容易把這兩種盲戰放在一起學。'
    ],'轉牌發 2☘️，先看小盲，再看大盲有多常過牌',()=>[
      ...lines('小盲過牌',deuces,id=>tableRate(id,'X')),...twoRoutes('大盲過牌',id=>tableRate(id,'X'))
    ],'圖裡的 limp 和開池都指小盲翻前的行動。大盲那兩列只看小盲已經過牌的情況。'),
    step('兩桌都常打 9bb，另外一個尺寸卻差了一倍',[
      '把大盲的下注拆開。第一桌有三成三打 9bb，第二桌也是三成三。現在先把這一段拿開，其他下注都打多少？',
      '第一桌另外有約 23% 打滿池，第二桌只有 1% 左右。第二桌反而常用 6bb。小盲翻前是 limp 還是開池，連帶改變了大盲現在比較常用的兩個尺寸。',
      '在桌上聽到對手說「我盲戰都打半池」，先確認一下他講的是哪一桌。對上第一桌的小盲，大盲打半池只有不到 3%。'
    ],'小盲過牌後，大盲打 6、9、12bb 的頻率',()=>['R6','R9','R12'].flatMap(code=>
      twoRoutes('打 '+code.slice(1)+'bb',id=>tableRate(id,code))
    ),'分母是大盲輪到行動的整個範圍，沒有先把過牌拿掉。','%','raise'),
    step('拿著 K♠️J♠️，兩桌各要顧慮哪些強牌？',[
      '第一桌你對小盲大約有 80% 的底池權益。第二桌也有 79%。把手牌攤開，真正讓你一張河牌也追不回來的牌卻不太一樣。',
      '第一桌小盲的 T8 約占 5.2%，沒留下暗三條。第二桌只有 2.4% 左右的 T8，卻多了接近 2.8% 的暗三條。你拿 K♠️J♠️ 對上其中任何一種，河牌就算來 K、J 都贏不了。',
      '用總勝率看，兩桌的 KJ 都很想下注拿價值。要決定能不能把尺寸放到滿池，還得看弱一點的牌願意跟到哪裡，以及大盲要拿哪些牌一起打這個尺寸。'
    ],'大盲拿 K♠️J♠️，自己的底池權益與小盲過牌範圍裡的強牌',()=>[
      ...twoRoutes('KJ 權益',id=>pct(equity(id,spades))),
      ...twoRoutes('對手 T8',id=>share(range(id,spades),r=>r.key.startsWith('T8'))),
      ...twoRoutes('對手暗三條',id=>share(range(id,spades),r=>['JJ','99','77','22'].includes(r.key)))
    ],'每桌都先扣掉 K♠️J♠️。前兩列是大盲平均分到的底池，後四列是小盲持有特定牌型的比例。'),
    step('這一組 KJ 真的會跟著整體改尺寸嗎？',[
      '兩桌這組 KJ 都幾乎每次下注。第一桌有約 64% 打 9bb、35% 打滿池。第二桌也有約 69% 打 9bb，剩下的幾乎都去打 6bb。',
      '想像河牌的底池。你打 6bb 被跟，剩 18.5bb，底池 24bb。打 12bb 被跟，剩 12.5bb，底池已經有 36bb。第二種打法會在轉牌就先向聽牌收比較多，也讓自己只剩三分之一底池左右可以打。',
      '現在回到第一桌。底池和籌碼完全不動，只換這手牌的花色。'
    ],'固定大盲拿 K♠️J♠️，兩桌各打多少？',()=>['R6','R9','R12'].flatMap(code=>
      twoRoutes('打 '+code.slice(1)+'bb',id=>rate(id,spades,code))
    ),'這張圖每一桌只看這一組 KJ，和剛才的全範圍分布分開比較。','%','raise'),
    {...step('河牌一張梅花，兩個人都想要，誰真的贏？',[
      '試著把小盲的牌翻開。先給他 T♠️8🔷。大盲的 K♠️J♠️ 沒有一張河牌能贏。換成 K☘️J☘️，剩下九張梅花都能讓你反超順子。',
      '再把小盲換成 8☘️6☘️。你拿黑桃時，小盲除了能靠梅花贏，5 或 T 也會讓他成順。把重複的梅花扣掉，他有十五張牌可以反超。',
      '你改拿梅花，小盲河牌補到同花時，你的同花更大。連 5☘️ 和 T☘️ 都是你贏。他只剩六張非梅花的 5 或 T。點一下 T☘️，兩家都成花，你贏。再換成 T❤️，小盲靠順子贏你的頂對。'
    ],'同一手頂對，換兩種花色，對順子和雙頭順加同花聽牌各有多少權益？',()=>
      ['Ts8d','8c6c'].flatMap(v=>kingJackHands.map(h=>[
        boardText(h)+' 對 '+v[0]+v[2],duels(nodes[lowCheck].board,h,v)[0][1]
      ])),'兩手小盲的牌都能從這條路打到轉牌。每次固定兩家底牌，完整比較 44 張河牌。'),
      riverStudy:{board:nodes[lowCheck].board,seats:['BB','SB'],hands:[kingJackHands,['Ts8d','8c6c']],initial:'Tc'}},
    step('拿梅花有兩個效果，一個是擋到，一個是不用怕',[
      '小盲有些同花聽牌原本還有機會反超你。你拿 K☘️，對手就不會有 K☘️9☘️、K☘️T☘️。兩張都拿梅花，小盲過牌範圍裡的同花聽牌從約 13% 降到 9% 左右。',
      '再來是剛才看到的 8☘️6☘️。這種牌還在，卻已經少了很多反超你的河牌。你沒有那麼急著為了保護頂對，把價格加到滿池。對手仍有 A 高同花聽牌，因此你拿 K 高同花聽牌，不能把每張梅花都算成乾淨的 outs。',
      '回頭看這兩組牌的下注頻率，K☘️J☘️ 的勝率比較高，但打 12bb 的部分幾乎都移到 9bb。'
    ],'固定第一桌，先看小盲有同花聽牌的機會，再看大盲權益和滿池頻率',()=>[
      ...kingJackHands.map(h=>[boardText(h)+' 對手聽花',share(range(lowCheck,h),clubDraw)]),
      ...kingJackHands.map(h=>[boardText(h)+' 權益',pct(equity(lowCheck,h))]),
      ...kingJackHands.map(h=>[boardText(h)+' 滿池',rate(lowCheck,h,'R12')])
    ],'轉牌有兩張梅花，小盲手上也要兩張梅花才有同花聽牌。','%',['call','call','call','call','raise','raise']),
    step('三個尺寸都能拿價值，哪個錯誤比較嚴重？',[
      '先看 K♠️J♠️。9bb 和滿池的 EV 只差約 0.012bb，改打 6bb 則少約 0.096bb。拿 K☘️J☘️ 時，9bb 和 6bb 反而幾乎沒有差別。',
      '這裡值得學的是哪個方向比較容易少賺。沒有梅花的頂對，打太小會讓不少聽牌便宜看河牌。兩張都是梅花，對上其中好幾種聽牌已經有很大的優勢，打小一點的代價就低得多。',
      '很接近的 EV 可能受收斂誤差影響。實戰只想選一個尺寸，這兩組 KJ 都可以先從 9bb 開始想。'
    ],'第一桌，打 9bb 比另外兩個尺寸多賺多少？',()=>['R12','R6'].flatMap(code=>
      kingJackHands.map(h=>[boardText(h)+' 比 '+code.slice(1)+'bb',gain(lowCheck,h,'R9',code,3)])
    ),'只比較這兩手牌，其他頂對還要看踢腳、花色和對手願意跟注的牌。','bb','raise')
  ],
  transfer:'如果轉牌換成 2🔷，K☘️J☘️ 對小盲 T♠️8🔷 還有九張梅花可以反超嗎？',
  resolution:'沒有。翻牌只有一張梅花，轉牌沒再來一張。就算河牌是梅花，你也只能湊到四張。這時不能直接沿用剛才拿同花聽牌的理由。',
  rule:'同一手頂對換花色，先找出哪些聽牌被你擋掉，再找出哪些聽牌還在，卻少了能反超你的河牌。'
});

export const blindJack=[straight,diamondQueen,queenNine,aceLead,queenHigh,kingJack];
