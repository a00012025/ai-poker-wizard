import samples from './button-return-folds.json' with {type:'json'};
import reshove from './button-reshove-folds.json' with {type:'json'};
import nodes from '../../data.js';
import {callFigure} from '../../fold-model.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate,comboWeight} from '../../third-weights.js';
import {combos,ev,points,versus} from '../final/seat-evidence.js';

const tables=[samples.chip,samples.bubble];
const open=tables.map(t=>t.open),blind=tables.map(t=>t.jam),allIn=tables.map(t=>t.decision);
const small=['return-7965-BTN-R2-F-R4','br-t11618-BTN-R2-F-R4p5'];
const last=[small[0]+'-RAI',small[1]+'-R12'];
const raise=['R4','R4.5'],jam=['RAI','R12'];
const sizes=['4bb','4.5bb'];
const games=['Chip EV','剩 152 人'];
const tags=['翻前','Chip EV','ICM','泡沫前','15.2%','BTN','BB','非對稱碼量','12bb'];
const pressurePreset={id:'t11618',hero:5,villain:7,pressureMetric:'rp'};
const returns=[...allIn,...open,...blind];
const sixFolds=tables.flatMap(t=>t.folds);
const round=x=>Math.round(100*x)/100;
const pct=x=>round(100*x);
const both=(hands,read,names=games)=>hands.flatMap(h=>names.map((name,i)=>[h+' · '+name,read(h,i)]));
const pairs=(label,read)=>games.map((name,i)=>[name+' · '+label,read(i)]);
const result=(i,h)=>tables[i].hands[h].steps.at(-1);

// Count combinations only where a hand-level action is available. A missing
// small-weight reply is never classified as a fold.
function selected(id,action,keep=()=>true){
  const n=nodes[id],j=n.actions.findIndex(a=>a.code===action);
  return round(Object.entries(n.hands).reduce((s,[h,r])=>s+(keep(h)?comboWeight(h,r,j):0),0));
}
const shared=h=>allIn.every(id=>nodes[id].hands[h]);
const either=h=>!shared(h);

const jack={
  id:'bubble-button-chip-jack',title:'BTN 剩 12bb，原本會跟注全下的 JTs，到了泡沫前要棄牌嗎？',
  tags:[...tags,'JTs','TT','跟注全下'],pressurePreset,
  focus:'JTs',holding:'JsTs',nodeIds:returns,
  focusByNode:{[allIn[1]]:'77',[blind[0]]:'AJo',[blind[1]]:'AJo'},
  intro:'八人桌，從 UTG 到大盲依序有 24、18、22、50、4、12、14、16bb。前面都棄牌，你在 BTN 拿 J♠️T♠️ 開到 2bb。小盲棄牌，大盲推到有效 12bb。只算 Chip EV，這手每次都跟。',
  question:'保留八家的籌碼，換到千人賽剩 152 人。大盲同樣推到 12bb，BTN 整體跟注率從將近 48% 降到 37%。JTs 是少跟的那幾手之一嗎？',
  feedback:'先回到你第一次拿到 JTs。剩 152 人時，你會加到 11.9bb 或直接推 12bb。這手連開到 2bb 的機會都沒有，自然也看不到大盲怎麼對付這個尺寸。',
  transfer:'朋友說這桌的 77 可以先開到 2bb 再跟注全下，所以 TT 一定更適合這樣打。你會先查哪一個決定？',
  resolution:'先查 TT 怎麼開池。77 有約 7.8% 開到 2bb，TT 卻把六組全分到兩個大尺寸。要回答 TT 開到 2bb 再遇到全下該怎麼打，光靠這份跟注表還不夠。',
  rule:'比較兩張跟注表，先看自己有多少組牌會走到這裡。只有兩張表都找得到的牌，才能逐手比較面對同一個全下時，你改了多少。',
  sections:[
    {title:'JTs 這四組牌，第一次輪到你時怎麼打？',paragraphs:[
      '只算籌碼，JTs 有約 41% 開到 2bb，其餘直接推。四組乘上 41%，約有 1.65 組留給你面對大盲的再加注。小盲棄牌、大盲推回來以後，跟注比棄牌多約 1.08bb。',
      '換成剩 152 人。大約 53% 加到 11.9bb，另外 47% 全下。第一次行動過後，你手上最多只剩 0.1bb。再看 KTs 和 TT，原本幾乎每次都開到 2bb，這次也都換了尺寸。',
      '這三手到了泡沫前依然每次都打。光看第二次行動的表，你會漏掉它們第一次已經加了多少。'
    ],chart:chart('前面都棄牌，BTN 拿到這手牌有多常開到 2bb？',()=>both(['JTs','KTs','TT'],(h,i)=>rate(open[i],'R2',h)),
      '分母是 BTN 拿到該手牌的次數。只計入開到 2bb，加到 11.9bb 和全下另計。','raise')},
    {title:'兩桌開到 2bb 的數量只差十五組左右',paragraphs:[
      '把 BTN 每一手開到 2bb 的組數加起來。只算籌碼有約 148 組，剩 152 人時有約 134 組。看起來新表只要少開一些就行了。',
      '但你面對大盲全下會跟的牌，從約 71 組降到約 49 組。跟注少了將近二十二組，比開到 2bb 少的還多。',
      '拿 KTo 看另一個方向。只算籌碼，每次直接推。到了泡沫前，十二組裡有約 3.8 組開到 2bb。如果接著遇到大盲全下，這批 KTo 都棄牌。這次開到 2bb 的牌裡，也有原本會直接推的牌。'
    ],chart:chart('BTN 開到 2bb 的牌裡，還有多少組會跟大盲的全下？',()=>[
      ...pairs('開到 2bb',i=>selected(open[i],'R2')),...pairs('遇推跟注',i=>selected(allIn[i],'C'))],
      '後兩列以小盲棄牌、大盲全下為前提。按 BTN 的牌逐手加總，沒有乘上兩盲做出這些動作的機會。',['raise','raise','call','call'],combos)},
    {title:'能在兩張跟注表裡都找到的，只有十三種牌',paragraphs:[
      '只算籌碼，面對大盲全下有 41 種起手牌能逐手核對。剩 152 人有 36 種。把名單放在一起，兩邊都看得到的只有 13 種。',
      '先看共同的這十三種。原本約 46 組會跟，後來仍有 44 組。接著看各自表裡其餘的牌，只算籌碼多出將近 25 組跟注，剩 152 人那邊卻只多約 5 組。',
      '光是 TT 和 99，在只算籌碼的表裡就貢獻十二組跟注。換到泡沫前，TT 一組也沒開到 2bb，99 只有約 0.004 組，少到看不到下一步的明細。'
    ],chart:chart('同樣是跟注全下，少掉的組數主要在哪裡？',()=>[
      ...pairs('兩桌都有',i=>selected(allIn[i],'C',shared)),...pairs('僅一桌有',i=>selected(allIn[i],'C',either))],
      '依面對全下時有逐手明細的名單分組。兩桌各有不到 0.03 組開到 2bb 後沒有下一步明細，這裡都略過。','call',combos)},
    {title:'兩桌都會跟，88 怎麼少了兩組半？',paragraphs:[
      '88 碰到大盲推，兩桌都跟 100%。可是原本六組裡有約 2.68 組開到 2bb，這次只有約 0.18 組。跟注的頻率一樣，實際能拿來跟的 88 就少了兩組半。',
      '換成 AKo，兩桌遇到全下也都跟。開到 2bb 的部分卻從約 1.95 組增加到 4.08 組。A8s 也從兩組多變成幾乎四組全在。',
      '因此就算你只挑兩邊都能查到的牌，還是得把開池頻率乘進去，才知道真正多了哪些組合。'
    ],chart:chart('兩桌遇到全下都會跟，第一次開到 2bb 的組數有多少？',()=>both(['88','AKo','A8s'],(h,i)=>handCombos(open[i],h,'R2')),
      '88 有六組，AKo 有十二組，A8s 有四組。各自按開到 2bb 的頻率折算。','raise',combos)},
    {title:'那十三種牌裡，有沒有真的改成棄牌的？',paragraphs:[
      '有。把 K9s 和 K9o 圈起來。只算籌碼，K9s 每次都跟，K9o 還有一成左右會跟。剩 152 人，兩手都棄牌。其餘十一種牌兩邊都每次跟注。',
      '這裡還有一個容易忽略的比例。只算籌碼的 K9s，每次都跟的那一段，其實只有約 0.05 組。你拿到它的時候，幾乎都已經直接推了。',
      '下一次看見大盲全下，把自己當初怎麼開池和現在要不要跟分開複盤。輪到手上這副 K9s 做第二個決定，才真正需要算大盲推了哪些牌。'
    ],chart:chart('已經開到 2bb，遇到大盲推 12bb 會有多常跟？',()=>both(['88','K9s','K9o'],(h,i)=>rate(allIn[i],'C',h)),
      '每一列只算該手已經開到 2bb、小盲棄牌又遇到大盲推的情況。','call')},
  ],
};

const nines=['K9s','K9o'];
const kings={
  id:'bubble-button-chip-nine',title:'大盲推得少了，K9s 的勝率升了，怎麼反而不能跟？',
  tags:[...tags,...nines,'棄牌效應','底池賠率'],pressurePreset,foldedCards:true,
  focus:'K9s',holding:'Ks9s',nodeIds:[...returns,...sixFolds],
  focusByNode:{[blind[0]]:'AKo',[blind[1]]:'AKo'},
  intro:'你在 BTN 有 12bb，拿 K♠️9♠️ 開到 2bb。小盲棄牌，有 16bb 的大盲直接推。這手在 Chip EV 裡每次都跟。換到千人賽剩 152 人，各位置都保留上一桌的籌碼，大盲全下的頻率從約 19.5% 降到 11.5%。',
  question:'大盲推得少了，你的 K9s 對他全下的範圍，勝率會跟著降低嗎？要不要補最後 10bb？',
  feedback:'這桌 K9s 的勝率反而高了五個百分點左右，跟注卻從每次都跟變成每次棄牌。先把 9♠️ 換成 9🔷，算算只看籌碼時你到底需要多少勝率。',
  transfer:'如果對手還是推一成多，卻喜歡把 AK 拿來推，很少用 K7s 這樣打，K9s 會比較容易跟嗎？',
  resolution:'會更難跟。原本碰到 K7s，你們同時中一對 K，往往是你的 9 踢腳領先。換成 AK 就由對手領先。總頻率相同，這兩種對戰對 K9s 的價值差很多。',
  rule:'遇到全下先算價格，再從對手的全下範圍找出壓制你、也會被你壓制的牌。算籌碼已經快打平時，前面幾家棄牌透露的資訊也值得查。',
  sections:[
    {title:'只算籌碼，拿 K9s 開到 2bb 的機會很少',paragraphs:[
      '先把這兩手 K9 都放回開池表。只算籌碼，你拿 K9s 約 98.8% 直接推。遇到大盲全下會跟的，是剩下 1.2% 開到 2bb 的部分。換成 K9o，卻有一半以上開到 2bb。',
      '一手拿四組乘 1.2%，約 0.05 組。另一手拿十二組乘 57.24%，約 6.87 組。實戰中，單看你自己留給大盲反擊的牌，K9o 比 K9s 多得多。',
      '換成剩 152 人，K9s 開到 2bb 的次數變多，K9o 卻變少。兩手都還會走到這一步，可以直接比較。'
    ],chart:chart('前面五家棄牌，BTN 有多常開到 2bb？',()=>both(nines,(h,i)=>rate(open[i],'R2',h)),
      '只看 BTN 第一次行動，還沒加入小盲棄牌和大盲全下的機會。','raise')},
    {title:'你要再跟 10bb，贏了能拿回 25.5bb',paragraphs:[
      '大盲的 16bb 裡只有 12bb 能和你打，另外 4bb 留在他面前。你和他各拿 12bb，小盲留下 0.5bb，還有全桌合計 1bb 的前注。最後是 25.5bb，你先前放的 2bb 也在裡頭。',
      '棄牌有 10bb，跟注就拿這 10bb 去爭 25.5bb。打平籌碼需要約 39.22% 勝率。平分底池各拿一半，算勝率時也各算一半。',
      '只算籌碼，K9o 還會跟約一成，跟注比棄牌少約 0.003bb。K9s 跟注卻多約 0.82bb。如果只拿兩家的牌算勝率，你很可能會把 K9o 也當成每次都跟的牌。'
    ],chart:chart('已經開到 2bb，遇大盲推到有效 12bb，BTN 跟多少？',()=>both(nines,(h,i)=>rate(allIn[i],'C',h)),
      '兩桌都再補 10bb。39.22% 只用來判斷能不能打平籌碼。','call')},
    {title:'39.88% 明明超過打平線，少算了誰？',paragraphs:[
      '用 Chip EV 的大盲全下範圍，扣掉你手上的 K 和 9，逐一發完所有公共牌。K9o 的勝率約 39.88%。乘上 25.5bb 再扣 10bb，跟注看起來多約 0.17bb。',
      '再加進 UTG、UTG+1、LJ、HJ 四家棄牌。按他們各自可能棄掉的牌重新算，勝率縮到 39.49% 左右。最後加上 4bb 的 CO 棄牌和小盲面對 2bb 棄牌，降到約 39.12%。',
      '這時試算跟注少約 0.024bb，原解只少約 0.003bb。兩者沒有完全對上。這項試算說明棄牌影響的方向和大小，不能用來斷定原解怎麼處理暗牌。差距本來就小，混合頻率也可能受收斂誤差影響。',
      '現在把手上的牌換成 K9s。六家棄牌後仍有約 42.36%，跟注多約 0.80bb，和 K9o 就有明顯的距離。'
    ],chart:callFigure(tables[0],['K9o','K9s'],'只算 Chip EV，六家棄牌怎麼改變跟注的盈虧？',
      '選 K9o，從只看兩家切到全部六家，再試 K9s。前四家到 HJ 為止，最後兩家是 CO 和小盲。')},
    {title:'換到泡沫前，先找大盲的 AK 和 K7s',paragraphs:[
      '大盲拿 AKo，原本每次都推，這次全部加到 4.5bb。你拿 K♠️9♠️，對方本來還有九組 AKo 可以推，現在一組都沒有。KJo 原本還有約七組會推，現在也幾乎沒了。',
      '另一邊，大盲拿 K7s，原本幾乎不推，現在每次都推。扣掉你的 K♠️，還有三組。假設對手拿 K❤️7❤️，翻牌 K☘️6🔷2♠️，兩家都中頂對，你靠 9 踢腳領先。對手換成 A☘️K❤️，這副翻牌就換你落後。',
      '把所有牌一起算，雖然泡沫前大盲的全下範圍縮小，留在裡面的 Kx 對你友善了不少。'
    ],chart:chart('面對 BTN 開 2bb，小盲棄牌後，大盲有多常直接推？',()=>both(['AKo','KJo','K7s'],(h,i)=>rate(blind[i],'R12',h)),
      '這三手看的是大盲拿到該手牌時推的比例。正文的組數另扣掉 BTN 的 K♠️9♠️。','jam')},
    {title:'勝率升到 47.61%，為什麼連 K9s 都棄牌？',paragraphs:[
      '先只看兩家，K9s 的勝率從約 43.13% 升到 47.78%。各自放回六家的棄牌資訊，從約 42.36% 升到 47.61%。不管哪一種算法，都是泡沫前比只算籌碼時高。',
      '現在看看 CO。他這手已經棄牌，還有 4bb。你棄牌有 10bb，跟注輸了就會比他早出局。跟注贏了有 25.5bb，也沒有因此直接拿到獎金。',
      '這桌 BTN 對大盲的風險溢價約 16.42 個百分點。這是按兩家投入相同籌碼估的壓力。你已經開到 2bb，現在棄牌還有 10bb，獨贏比棄牌多拿 15.5bb。把 16.42 個百分點直接加在 39.22% 上，得不到這手的確切門檻。回到原解，K9s 跟注比棄牌少約 1.37 的獎金 EV，K9o 更少約 1.79。兩手都可以放心棄牌。'
    ],chart:chart('固定 BTN 拿 K9s，對大盲全下的單挑勝率',()=>[
      ...pairs('只看兩家',i=>pct(tables[i].hands.K9s.base)),...pairs('六家棄牌',i=>pct(result(i,'K9s').equity))],
      '每手每桌分 128 批，每批八萬次加權抽樣。兩桌 K9s 計入棄牌後的估計誤差約 ±0.008 個百分點，只涵蓋抽樣誤差。')},
  ],
};

const race=['88','AKo'];
const final=h=>result(1,h);
const chips=h=>tables[0].hands[h];
const estimated=x=>round(x*25.5-10);
const eights={
  id:'bubble-button-chip-eights',title:'88 和 AKo 都會跟，哪一手比較怕前面六家棄牌？',
  tags:[...tags,...race,'棄牌效應','單挑勝率'],pressurePreset,foldedCards:true,
  focus:'88',holding:'8s8d',nodeIds:[allIn[1],allIn[0],...open,...blind,...sixFolds],
  focusByNode:{[blind[0]]:'AQo',[blind[1]]:'A3o'},
  intro:'千人賽剩 152 人。前面五家棄牌，你在 BTN 剩 12bb，拿 8♠️8🔷 開到 2bb，小盲棄牌，16bb 的大盲推到有效 12bb。你知道這桌 88 和 AKo 都會跟。',
  question:'如果現在有人讓你把 88 換成 A♠️K🔷，你會換嗎？先拿兩手各自對大盲的全下範圍算一次，再把剛才棄牌的六家放回去。',
  feedback:'只看兩家，88 明明多了四個百分點左右。考慮六家棄牌，卻換成 AKo 多三個半百分點。原來就算兩手牌都會跟，對手和公共牌怎麼發，還是會影響你跟注的價值。',
  transfer:'如果大盲拿 AQo 不再加到 4.5bb，全部改成推，其他手牌不變，哪一手比較想看到這個改動？',
  resolution:'AKo 對 AQo 有踢腳優勢。88 遇到 AQo，則要避開兩張高牌。就算你拿 AKo 會擋掉三組 AQo，剩下的九組還是你很想看到的對戰。',
  rule:'判斷棄牌對你有利還是不利，分兩次看。先看對手更容易拿到哪些牌，再看手上這兩張牌希望公共牌發出哪些點數。一手口袋對和兩張高牌，常常希望看到不同的牌。',
  sections:[
    {title:'先確認 88 是怎麼走到這裡的',paragraphs:[
      '泡沫前這桌的 88 很少開到 2bb，六組裡只有約 0.18 組。AKo 卻有約 4.08 組會這樣開。這次只看已經開到 2bb，又遇到大盲推的部分。',
      '先扣掉你手上的兩張牌，再固定大盲的一組底牌。從剩下四十八張牌列出每一種發完五張公共牌的結果，最後按大盲各組牌的全下頻率加權。88 約有 66.27% 勝率，AKo 只有約 62.07%。',
      '接著照 UTG 到 CO 各自的策略，和小盲遇到你開 2bb 的策略，重新算他們可能棄掉的十二張牌。這次 88 掉到約 63.08%，AKo 卻升到約 66.57%。'
    ],chart:chart('剩 152 人，BTN 對大盲全下的勝率',()=>[
      ...race.map(h=>[h+' · 只看兩家',pct(tables[1].hands[h].base)]),...race.map(h=>[h+' · 六家棄牌',pct(final(h).equity)])],
      '只看兩家時，先固定對手的一組底牌才剩四十八張。計入棄牌時，所有底牌和公共牌都不能重複，平手算一半。')},
    {title:'大盲拿小口袋對的機會也跟著變了',paragraphs:[
      '大盲拿 22 到 55 幾乎每次都推。88 很喜歡碰到這些口袋對。換成 AKo，兩張牌都得靠公共牌幫忙，才能從 A 高反超。',
      '大盲拿 22 至少得有兩張 2 沒被前面六家拿走。如果有兩張 2 已經躺在棄牌堆裡，原本六組 22 就只剩一組。你看不到那十二張牌，但可按各家拿到什麼牌會棄牌，估計這種情形有多常發生。',
      '把大盲所有會推的口袋對一起算，不論你自己拿 88 或 AKo，對方口袋對的比重都下降了。這裡連 99、TT 這些 88 不想碰到的牌也算進去，還得逐手看影響有多大。'
    ],chart:chart('大盲已經推，裡面有多少是口袋對？',()=>race.flatMap(h=>{
      const r=tables[1].hands[h].groups.pairs;
      return [[h+' · 只看兩家',pct(r.baseShare)],[h+' · 六家棄牌',pct(r.share)]];
    }),'分母是扣掉你拿的牌之後，大盲會推的整個範圍。標籤的 88 和 AKo 是 BTN 的底牌。')},
    {title:'固定對手的牌，公共牌還能改變多少？',paragraphs:[
      '先照新的比重挑大盲的底牌，但仍從四十八張隨機發公共牌。光是大盲更常拿到哪些牌這一項，讓 88 少了約 0.57 個百分點，AKo 多了約 1.24 個百分點。',
      '再調整公共牌的分布。假設大盲拿 A❤️3☘️。翻牌 A☘️7🔷2♠️，你的 88 就落後，換成 A♠️K🔷 卻能靠 K 踢腳領先。假如六家棄掉較多小牌，公共牌就較容易出高張，對這兩手牌的影響可能相反。',
      '算完所有對戰，單是公共牌這一步，88 又少了約 2.62 個百分點，AKo 多了約 3.25 個百分點。這部分已經比對手換牌的影響更大。'
    ],chart:chart('計入六家棄牌，兩手的勝率各改變多少？',()=>race.flatMap(h=>[
      [h+' · 大盲底牌',pct(final(h).composition)],[h+' · 公共牌',pct(final(h).runout)]]),
      '每手的兩列相加，就是第一張圖裡計入六家之前、之後相差的百分點。',null,points)},
    {title:'換回 Chip EV，能不能跟原解對得上？',paragraphs:[
      '只算籌碼的好處是，知道攤牌勝率就能算跟注多賺幾個大盲。保留八家籌碼，整桌換成 Chip EV 的策略。拿這張表的勝率乘上 25.5bb，再扣 10bb。',
      '88 如果只看兩家，跟注多約 5.59bb，原解只有約 4.65bb。放回六家棄牌，試算變成約 4.62bb。AKo 剛好相反，原本只估到 6.46bb，後來提高到約 7.19bb，接近原解的 7.21bb。',
      '這兩手都是加進棄牌資訊後更接近原解，但還有約 0.03bb 的差距。抽樣誤差約 ±0.002bb，解釋不完這段差距。不能把試算當作原解精確的計算方式。'
    ],chart:chart('只看 Chip EV，BTN 跟注比棄牌多幾個大盲？',()=>race.flatMap(h=>[
      [h+' · 只看兩家',estimated(chips(h).base)],[h+' · 六家棄牌',estimated(result(0,h).equity)],[h+' · 原解',round(gap(allIn[0],h,'C','F'))]]),
      '這三列都用同一桌的 Chip EV 策略。第一張圖是剩 152 人時的另一套範圍，不能直接拿來乘。',null,'bb')},
    {title:'回到泡沫前，輸掉最後 10bb 的機會呢？',paragraphs:[
      '剩 152 人時，88 跟注後約有 36.38% 出局，AKo 約 32.17%。兩邊都算過六家棄牌，平分底池時你還有 12.75bb，不會出局。',
      '原解裡，88 跟注比棄牌多約 0.90 的獎金 EV，AKo 則多約 1.47。兩手都會跟，價值卻差了一截。',
      '所以你要是複盤這手 88，第一件事仍然是檢查開池尺寸。它約九成七一開始就加到 11.9bb 或直接推。前面這幾張勝率圖，只解釋你開到 2bb 以後的其中一個決定。'
    ],chart:chart('剩 152 人，BTN 跟注全下後會拿到多少？',()=>race.flatMap(h=>[
      [h+' · 獨贏 25.5bb',pct(final(h).win)],[h+' · 平分 12.75bb',pct(final(h).split)],[h+' · 出局',pct(final(h).loss)]]),
      '各手牌三列合計約 100%。各自抽樣 1,024 萬次，出局機率的估計誤差約 ±0.01 個百分點。')},
  ],
};

const middles=['JJ','88'];
const bySize=(list,read)=>both(list,read,sizes);
const bigPairs=h=>['AA','KK','QQ'].includes(h);
const jacks={
  id:'bubble-button-chip-jacks',title:'大盲加到 4bb 或 4.5bb，你拿 JJ 要不要推回去？',
  tags:[...tags,...middles,'3bet','4bet jam'],pressurePreset,
  focus:'JJ',holding:'JsJd',nodeIds:[...small,...blind,...open,...last],
  focusByNode:{[blind[0]]:'QQ',[blind[1]]:'QQ',[last[0]]:'QQ',[last[1]]:'QQ'},
  intro:'你在 BTN 拿 J♠️J🔷，有 12bb，前面五家棄牌。你開到 2bb，小盲棄牌，16bb 的大盲再加注。八家的籌碼固定，Chip EV 的大盲加到 4bb，換到千人賽剩 152 人，大盲加到 4.5bb。',
  question:'大盲只多放半個大盲，你會把 JJ 從有時平跟改成全部推回去嗎？',
  feedback:'兩桌 JJ 都每次開到 2bb，遇到再加注時也確實這樣改。先看另一個更大的差別。只算籌碼，大盲整個範圍裡只有八組多加到 4bb。到了泡沫前，加到 4.5bb 的牌超過一百九十組。',
  transfer:'如果對手也加到 4.5bb，卻幾乎只拿 QQ、KK 和 AA 這樣打，JJ 還能每次都推嗎？',
  resolution:'先確認他願不願意拿比 JJ 弱的牌跟你打光。只剩這三手大口袋對又都會跟，JJ 推回去既很難直接拿下底池，被跟注時也通常只剩兩張 J 能幫你中暗三條。原本支持全下的條件已經變了。',
  rule:'看到非全下 3bet，先查對手有多常用這個尺寸。接著看會跟注全下的牌裡，大口袋對佔多少、較弱的牌又有多少。對手多加半個大盲只是其中一項差別。',
  sections:[
    {title:'非全下再加注從一百次不到一次，變成七次左右就有一次',paragraphs:[
      '輪到大盲，底池 4.5bb。只算籌碼，他大約 19.48% 直接推到有效 12bb，只有 0.64% 加到 4bb。大部分時間你看到他再加注，就得決定要不要跟注全下。',
      '剩 152 人，同一位大盲拿同樣的 16bb，全下約 11.54%，加到 4.5bb 卻有約 14.44%。這次反而是還留後手的再加注比較常見。',
      '只算籌碼時，就算你記得怎麼對付 4bb，實戰更常用到的還是前幾篇的跟注全下。到了這張泡沫前的桌子，是否要自己推回去，才變成經常遇到的決定。'
    ],chart:chart('小盲棄牌，面對 BTN 開到 2bb，大盲怎麼再加注？',()=>[
      ...pairs('非全下',i=>rate(blind[i],raise[i])),...pairs('全下',i=>rate(blind[i],'R12'))],
      'Chip EV 的非全下尺寸是 4bb，剩 152 人是 4.5bb。兩桌都保留跟注與棄牌。',['raise','raise','jam','jam'])},
    {title:'大盲拿 QQ 以上的牌，每次都加到 4.5bb，怎麼還比較好打？',paragraphs:[
      '只算籌碼，大盲拿 QQ、KK 各有約 27% 加到 4bb，AA 只有約 3%。六組各乘上自己的頻率，三手合計約 3.4 組。',
      '換成 4.5bb，這三手每次都這樣加，十八組全到。你拿 JJ，這三手連一張都擋不到。單看組數，遇到大口袋對的問題好像更嚴重了。',
      '現在把分母放回來。4bb 的範圍只有 8.47 組，這三手佔了四成。4.5bb 有約 191.52 組，十八組只佔不到一成。另外一百七十多組，除了 AK、AQ，還能找到 54o、Q5o 和 72s。'
    ],chart:chart('大盲非全下 3bet 的範圍裡，有多少組 QQ、KK、AA？',()=>[
      ...pairs('全部',i=>selected(blind[i],raise[i])),...pairs('QQ 以上',i=>selected(blind[i],raise[i],bigPairs))],
      '分母是大盲加到各自尺寸的所有牌，尚未扣掉 BTN 的兩張 J。','raise',combos)},
    {title:'你想先跟注，兩桌價格差多少？',paragraphs:[
      '大盲加到 4bb，你補 2bb，底池從 7.5bb 變成 9.5bb，還有 8bb。換成 4.5bb，你補 2.5bb，底池變成 10.5bb，剩 7.5bb。',
      '跟注多花 0.5bb 看翻牌，後面卻還要打。拿 K9o 看，面對 4bb 每次都跟，跟注比棄牌多約 0.245bb。面對 4.5bb 每次都棄，跟注比棄牌少約 0.144 的獎金 EV。',
      '回到整個範圍，平跟從約 53% 掉到 12%。少掉的平跟，一部分變成棄牌，另一部分變成推回去。這兩桌連你原本拿來開 2bb 的牌都換了，不能把差距全算在價格頭上。'
    ],chart:chart('大盲留後手再加注，輪回 BTN 的兩種防守',()=>[
      ...pairs('平跟',i=>rate(small[i],'C')),...pairs('全下',i=>rate(small[i],jam[i]))],
      '這是各自拿來開到 2bb 的整段範圍。Chip EV 棄牌 24.78%，剩 152 人棄牌 45.55%。',['call','call','jam','jam'])},
    {title:'先拿 JJ 和 88 對大盲的整段範圍',paragraphs:[
      '把你手上的兩張 J 拿掉，4bb 還有約 8.36 組可以加。你對這些牌的單挑勝率約 50%。換到 4.5bb，還有約 175.71 組，勝率升到約 66%。',
      '換成 88 也是同一個方向。但你跟大盲打光，他還能挑牌。4bb 那桌，大盲拿 66、77 加到 4bb 的部分，碰到你全下都會跟注。這是你拿 88 喜歡看到的對戰。',
      '問題是這兩手加起來僅約 0.23 組，對面光 QQ 和 KK 就超過三組。拿 88 推，和那批會跟到底的牌攤牌，估計只有約 32% 勝率。'
    ],chart:chart('扣掉 BTN 的底牌，對大盲非全下 3bet 的勝率有多少？',()=>bySize(middles,(h,i)=>versus(blind[i],h,raise[i],'eq')),
      '只看兩家發完五張公共牌，尚未篩出會跟注全下的部分，也沒有計入前面棄掉的牌。')},
    {title:'為什麼 JJ 可以每次都推，88 卻多半平跟？',paragraphs:[
      '換到 4.5bb。大盲拿 ATo、AJo 加到這個尺寸的部分，面對全下都跟。88 遇到這兩手，對方都有兩張高牌。換成 JJ，對方只有 A 是高牌，尤其遇到 AJo，發一張 J 還能幫你中三條。',
      '只算籌碼，JJ 跟注和推回去的 EV 差約 0.005bb，兩者都有用。剩 152 人，JJ 推回去比跟注多約 0.144 的獎金 EV。88 則是跟注高約 0.002，這麼小的差距可能受收斂誤差影響。',
      '還記得 88 很少走到這裡嗎？剩 152 人，88 面對 4.5bb 雖然有兩成推回去，但開到 2bb 本來就只有約 0.18 組。兩段頻率都乘進去，僅約 0.04 組，不需要把這兩成背得很精確。'
    ],chart:chart('已經開到 2bb，BTN 有多常推 12bb？',()=>bySize(middles,(h,i)=>rate(small[i],jam[i],h)),
      '4bb 是 Chip EV，4.5bb 是剩 152 人的獎金解。這兩手沒有棄牌，其餘都是平跟。','jam')},
    {title:'大盲真的跟你打光，JJ 和 88 又差在哪裡？',paragraphs:[
      '大盲加到 4bb，遇到你推還跟的牌裡，QQ 和 KK 就佔了三組多。只看兩家，你拿 JJ 被跟注時約有 37% 勝率。換成 88，剛才算過只有約 32%。',
      '泡沫前你拿 JJ，對方的 AJo 從十二組剩六組。拿 88，十二組 AJo 卻幾乎都能加到 4.5bb 再跟。把其他願意跟的牌一起算進來，JJ 被跟時約有 49% 勝率，88 約 45%。',
      '兩手都比面對 4bb 的結果好。可是你還有平跟能選，JJ 和 88 分別放棄了多少平跟的價值，也會影響最後要不要推。下一手換成 A8s，打光被跟的勝率反而下降，推的次數卻變多。'
    ],chart:chart('BTN 推回去，大盲跟注。兩手牌還有多少勝率？',()=>bySize(middles,(h,i)=>versus(last[i],h,'C','eq')),
      '只算兩家，平分各算一半。4bb 與 4.5bb 的再加注分別有約 0.07 組和 0.18 組缺少下一步明細，這裡只估有明細的部分。')},
  ],
};

const afterFolds=[reshove.bbChip.hands.A8s,reshove.bb.hands.A8s];
const ace={
  id:'bubble-button-chip-ace',title:'A8s 被跟注只剩三成勝率，為什麼反而更常推？',
  tags:[...tags,'A8s','4bet jam','棄牌效應'],foldedCards:true,pressurePreset,
  focus:'A8s',holding:'As8s',nodeIds:[...small,...blind,...open,...last,...sixFolds],
  focusByNode:{[blind[0]]:'KTo',[blind[1]]:'A6o',[last[0]]:'KTo',[last[1]]:'A6o'},
  intro:'前面五家棄牌。你在 BTN 拿 A♠️8♠️，從 12bb 開到 2bb。小盲棄牌，16bb 的大盲加到 4bb。先只算籌碼，接著保留全桌籌碼，換到千人賽剩 152 人，這時大盲加到 4.5bb。',
  question:'兩次你都能再放 10bb 推回去。只算籌碼時，被跟注約有四成勝率。剩 152 人，被跟注卻只剩三成。哪一次你比較常推？',
  feedback:'只算籌碼，A8s 約八成半平跟。到了泡沫前，A8s 卻幾乎每次都推。關鍵是你推回去之後，有多少次連攤牌都不需要。',
  transfer:'如果大盲還是加到 4.5bb，卻把 Q5o、Q2o、54o 都改成棄牌，也沒拿其他手補進來，你會更想拿 A8s 推嗎？',
  resolution:'這三手本來加到 4.5bb 以後都會棄給全下。現在你少了許多直接拿下底池的機會。被跟注時的勝率就算完全沒變，推回去也少了一項好處，要重新比較跟注和全下。',
  rule:'評估 4bet jam，先把大盲加注後會棄和會跟的牌分開算。再檢查你自己那兩張牌擋住了哪一邊，最後和同一桌的平跟比較。',
  sections:[
    {title:'A8s 有幾組能推回去？',paragraphs:[
      '先看只算籌碼的桌子。四組 A8s 裡，約 54% 開到 2bb，剩下的一開始就推 12bb。所以你有約 2.16 組能走到大盲加到 4bb 的情況。',
      '這 2.16 組再乘上遇到 4bb 會推回去的約 15%，只剩 0.32 組。換到泡沫前，BTN 拿 A8s 幾乎四組都開到 2bb，大盲加到 4.5bb 後，又幾乎每次都推回去。',
      '這兩件事要分開看。你更常把 A8s 留在 2bb 裡，遇到大盲再加注也更常推。最後能拿來推回去的牌，從不到半組變成將近四組。'
    ],chart:chart('拿到 A8s，BTN 有幾組開到 2bb 又能推回去？',()=>[
      ...pairs('開到 2bb',i=>handCombos(open[i],'A8s','R2')),
      ...pairs('遇再加注推回去',i=>handCombos(small[i],'A8s',jam[i]))],
      '後兩列計入 BTN 兩次行動。條件是小盲棄牌，大盲分別加到 4bb 或 4.5bb，未乘上兩盲這樣打的機會。',['raise','raise','jam','jam'],combos)},
    {title:'你推了，大盲拿 KTo 會怎麼做？',paragraphs:[
      '只算籌碼，大盲拿 KTo 約 5% 會加到 4bb。這部分遇到你推，他每次都跟。對手拿 K❤️T☘️，你的 A♠️8♠️ 目前是 A 高領先。換成 Q♠️Q🔷，你就得靠公共牌反超。',
      '泡沫前，大盲拿 KTo 根本不加到 4.5bb。反而會拿 AKo、AQo、AJo 加到這個尺寸，再跟注全下。你雖然擋到一張 A，對方光這三手加起來，仍有約二十七組會跟。',
      '遇到這些 Ax，你就算中了一對 A，往往還要擔心踢腳比對手小。光看大盲願意跟注全下的牌，泡沫前確實更難打。回頭看 BTN 的選擇，怎麼這時候反而更常推？'
    ],chart:chart('輪回 BTN，開到 2bb 的 A8s 會跟注還是全下？',()=>[
      ...pairs('平跟',i=>rate(small[i],'C','A8s')),...pairs('推回去',i=>rate(small[i],jam[i],'A8s'))],
      'Chip EV 面對 4bb，剩 152 人面對 4.5bb。兩桌 A8s 都沒有棄牌。',['call','call','jam','jam'])},
    {title:'大盲再加注以後，每十次會棄幾次？',paragraphs:[
      '只扣掉你的 A♠️8♠️，照大盲各手牌加注之後的打法，估計他面對全下分別棄約 33% 和 63%。泡沫前明顯比較常讓你直接拿下底池。',
      '前面棄牌的五家，還有面對你開到 2bb 才棄牌的小盲，手上可能有哪些牌？他們要是拿走不少小牌，大盲原本能拿來再加注、遇推再棄牌的組合，也跟著減少。',
      '把六家都放回去，兩個數字分別變成約 31% 和 56%。仍然是泡沫前更容易讓大盲棄牌，只是每十次裡，直接拿下底池的機會從六次多降到五次多。'
    ],chart:chart('已知大盲非全下 3bet，遇 BTN 拿 A8s 推回去會有多常棄牌？',()=>[
      ...pairs('只看兩家',i=>versus(last[i],'A8s','F','share')),...pairs('六家棄牌',i=>pct(afterFolds[i].foldKnown))],
      '先只算有最後回應明細的牌。納入六家後，未列明細約佔 0.71% 和 0.08%。即使分別假設全跟或全棄，棄牌率也只落在 30.34%～31.05% 與 56.41%～56.50%。','fold')},
    {title:'你打掉的那些牌，本來有多少機會反超？',paragraphs:[
      '只算籌碼的例子裡，大盲拿 K6o 加到 4bb，遇推棄牌。泡沫前，大盲拿 54o 加到 4.5bb，遇推也棄牌。雖然現在 A 高領先，但假如讓這些牌看翻牌，像 5❤️4🔷 遇到 7♠️6☘️3❤️ 就已經有順子。',
      '假設把大盲會棄牌的部分全留下來，發完五張公共牌。兩桌 A8s 都只能分到約三分之二的底池。你推回去讓大盲棄牌，就讓他放棄了三成多的攤牌權益。',
      '反過來看大盲會跟的牌。只算籌碼，A8s 被跟時有約 39.6% 勝率。到了泡沫前，只剩約 30.0%。所以你得把沒被跟注的好處也放進來，才能看清整個決定。'
    ],chart:chart('把大盲分成遇推會棄和會跟兩部分，A8s 各有多少勝率？',()=>[
      ...pairs('對會棄的牌',i=>pct(afterFolds[i].equityVsFolds)),...pairs('對會跟的牌',i=>pct(afterFolds[i].equityVsCalls))],
      '已計入六家棄牌，只看有明細的組合。兩桌都是單挑攤牌，平分算一半。前兩列是假設把本來會棄牌的部分也發到河牌。')},
    {title:'只算籌碼，大盲一棄牌你就多 7.5bb',paragraphs:[
      '回到 4bb 那桌。你棄牌會留著 10bb。推回去，大盲約 30.56% 棄牌，你拿回自己剛推的 10bb，還多拿原本底池的 7.5bb。',
      '假如大盲跟注，勝率約 39.6%。乘上最後的 25.5bb，再扣你多放的 10bb，被跟時仍多約 0.10bb。兩種結果按機率加權，推比棄牌多約 2.36bb。',
      '回頭看原解，推比棄牌多約 2.415bb，平跟卻多約 2.444bb。這次全下試算和原解的差距約 0.055bb，比原解跟注和全下的差距 0.029bb 還大。',
      '別忘了約 0.71% 的牌沒有最後回應明細。假設這些牌都跟，讓你每次都輸，或每次都贏。試算結果最低約 2.272bb，最高約 2.453bb。原解也在這兩個極端之間。光憑剛才的 0.055bb，還找不出差距的來源。'
    ],chart:chart('Chip EV，拿 A8s 面對 4bb，比棄牌多幾個大盲？',()=>{
      const {foldKnown:f,equityVsCalls:q,missing:u}=afterFolds[0];
      const known=7.5*f+(1-f)*(25.5*q-10),bb=x=>+x.toFixed(3);
      return [['推 · 已知部分',bb(known)],['推 · 未列全輸',bb((1-u)*known-u*10)],
        ['推 · 未列全贏',bb((1-u)*known+u*15.5)],['推 · 原解',bb(gap(small[0],'A8s','RAI','F'))],
        ['跟 · 原解',bb(gap(small[0],'A8s','C','F'))]];
    },'前面三列是試算。未列的牌都跟注，你輸一局少 10bb，贏一局多 15.5bb。要比較跟注和全下，兩個決策都用同一份原解的 EV。',null,'bb')},
    {title:'剩 152 人，最想留下來的是哪一手？',paragraphs:[
      '舉個例子。大盲拿 A6o 加到 4.5bb，你的 A8s 有踢腳優勢。你推回去，他會棄牌。你如果只跟，翻牌發 A☘️7🔷2❤️，就有機會向較弱的 A 拿價值。',
      '可是對手還有大量 Q5o、Q2o、54o。現在推可以讓這些牌棄牌。再加上底池已經有 8bb，直接拿下底池的好處很大。',
      '回到這桌的獎金 EV，A8s 平跟比棄牌多約 0.231，推回去多約 0.263。要是你碰到一位很少用弱牌加到 4.5bb 的大盲，先重新算他願意棄掉多少牌，再決定要不要推。'
    ],chart:chart('剩 152 人，A8s 平跟或推，比棄牌多多少獎金 EV？',()=>[
      ['跟注',gap(small[1],'A8s','C','F')],['全下',gap(small[1],'A8s','R12','F')]],
      '兩列都用原解的獎金 EV。前面估計的棄牌率和攤牌勝率用來理解不同對戰，不能直接折算成獎金。',['call','jam'],ev)},
  ],
};

export const bubbleButtonChip=[jack,kings,eights,jacks,ace];
