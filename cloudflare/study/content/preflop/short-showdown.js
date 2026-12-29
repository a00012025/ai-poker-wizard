import estimates from './short-showdown-equity.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {percent} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {holdingShares} from './joint-folds.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const {lines}=estimates;
const big=lines['8-BB'],small=lines['8-SB'],nine=lines['9-SB'];
const shoves=['JTs','QTs','Q8s','K9s','A3o'];
const flats=['K9s','K6s','QTs','Q8s','JTs'];
const calls=['A8s','QJs','KJs','JTs','44'];
const labels=(hands,read)=>hands.map(h=>[h,read(h)]);
const replay=line=>[line.decision,...line.ids.filter(id=>id!==line.decision)];
const original=(line,h)=>gap(line.decision,h,line===big?'RAI':'C','F');
const redraw=(line,hands,mode)=>labels(hands,h=>round(line.hands[h][mode].ev));
const margin=(line,hands)=>labels(hands,h=>round(line.hands[h].folded.margin95.ev,4));
const tags=['翻前','Chip EV','三人池','全下','小盲','大盲'];

const over=withSqueezeStudy({
  id:'short-showdown-over',title:'大盲推 8bb，兩家一定跟，JTs 能拿回 28% 的底池嗎？',
  holding:'JsTs',focus:'JTs',tags:[...tags,'8bb','CO','SB','BB',...shoves],
  nodeIds:replay(big),
  focusByNode:{'tiny-flat-CO':'A3o','c8-CO':'A3o'},
  intro:'八人桌，每人 8bb。CO 開到 2bb，BTN 棄牌，小盲平跟。你在大盲拿 J♠️T♠️。原解每次只補 1bb。現在做個實驗，假如你改推 8bb，兩家都跟，能不能贏回你多放的籌碼？',
  question:'大盲推到 8bb，比棄牌還要投入 7bb，比跟注只多投 6bb。重算全下 EV，究竟扣哪一個？',
  feedback:'扣 7bb，這樣算出推比棄多賺多少，才能和原解的全下 EV 比較。若只扣 6bb，就漏算了你平跟也得補的 1bb。',
  sections:[
    step('把可能直接贏下底池的情況查完',[
      '先沿著這手罕見的開池走到底。CO 只有 A3o 會開到 2bb，每一組約 0.5% 這樣打。大盲推，CO 拿 A3o 每次都跟。小盲剛才平跟的 K9s、K6s、QTs、Q8s 和 JTs，輪回來也每次都跟。',
      '所以你這次推，依公開的逐手回應，沒有一家會棄牌。三家各投入 8bb，加上前注 1bb，最後有 25bb，沒有邊池。你要分到 7 ÷ 25，也就是 28%，這次推才不輸給棄牌。'
    ],'原解裡，大盲推到 8bb 比棄牌多賺多少',()=>labels(shoves,h=>original(big,h)),
    '每次都假定你推，包括原解這手根本不推的情況。JTs 少 0.042bb，反推要拿到約 27.83% 的底池才符合這個數字。'),
    step('小盲還能和你拿同一手 JTs 嗎？',[
      '你拿 J♠️T♠️，小盲的 JTs 剩三組。他拿 Q♠️T♠️ 也不可能了，QTs 原本就只有約 0.02 組跟，現在剩 0.015 組。其他三手的組合數不受影響。',
      '小盲平跟的牌從 10.38 組變成 9.375 組。JTs 還占 3 ÷ 9.375，剛好 32%。CO 的 A3o 沒有一張會和這五手撞牌。若你改拿 Q8s，小盲四組 JTs 全在，分母卻也跟著變。'
    ],'固定大盲這兩張牌，已知 CO 開到 2bb、小盲跟，小盲拿 JTs 的機率',
    ()=>labels(shoves,h=>percent(holdingShares('d8-CO-SB-2',h[0]+'s'+h[1]+(h[2]==='s'?'s':'d'),v=>v==='JTs').response)),
    '枚舉兩個對手不撞牌的組合，按開池和平跟頻率加權。暫時沒用五家棄牌透露的資訊。','%'),
    step('只發給三家，能重現 −0.042bb 嗎？',[
      '先固定你在大盲拿 J♠️T♠️。依公開的開池與平跟比例抽兩家底牌，只保留六張牌都不同的結果，再從剩下的 46 張隨機發五張。每手取 400 萬次有效發牌。兩家並列第一各拿一半，三家平手各拿三分之一。',
      '這次 JTs 分到約 31.34% 的底池。乘 25bb，扣 7bb，推比棄牌多約 0.834bb。原解卻少 0.042bb。先別急著換動作，真實牌局還有五家已經棄牌。'
    ],'只計三家底牌，重算大盲全下比棄牌多賺多少',()=>redraw(big,shoves,'base'),
    '平跟以後還有翻後行動，這裡只重算全下的結果。Q8s 這一列約多 0.014bb，離打平尤其近。'),
    step('把五次棄牌都放回來',[
      'UTG、UTG+1、LJ、HJ 都在沒人開池時棄牌。BTN 面對 CO 開到 2bb 才棄牌。比如前四家拿 JTs 都不棄，BTN 在這裡拿 JTs 卻會棄約 62.5%。這五家不能共用同一張棄牌表。',
      '這次把五家的牌也按各自的棄牌率抽出來，只要有任何兩家撞牌，整副重抽。每次發公共牌前，牌堆只剩 36 張。Q8s 從小賺變成虧約 0.209bb。JTs 也少賺了約 0.133bb，仍然沒有跌回零以下。'
    ],'重播計入五家棄牌，大盲全下比棄牌多賺多少',()=>redraw(big,shoves,'folded'),
    'JTs 估計多約 0.701bb，跟原解差約 0.743bb。另一端的 K9s 反而低於原解約 0.577bb，沒有同一筆固定差額能補上。'),
    step('大盲也拿 A3o，怎麼幾乎贏不到整池？',[
      '看大盲拿 A♠️3🔷 的那一列。CO 只可能有另一手 A3o。兩人牌點完全一樣，想獨贏，得靠花色分出高下，還要超過小盲。計入五家棄牌，約 1.45% 獨贏，卻有約 48% 平手分到籌碼。',
      '兩家分池的次數要除以二，三家分池的次數要除以三。最後拿到約 25.39% 的底池，仍低於 28% 的門檻。這也解釋了為什麼把平手都當半勝，三人池裡不夠準確。'
    ],'大盲 A3o 的獨贏、分池機率與平均底池份額',()=>{
      const {main,win,split}=big.hands.A3o.folded;
      // split = two + three, main - win = two/2 + three/3.
      const two=6*(main-win)-2*split;
      return [['獨贏',percent(win)],['兩家平分',percent(two)],['三家平分',percent(split-two)],['平均份額',percent(main)]];
    },'前三列以所有重播為分母，沒分到錢的局也算。最後一列已把平手折成你拿到的底池份額，不能再加一次。','%'),
    step('這次差距能怪發牌運氣嗎？',[
      '每手固定底牌、範圍和規則，估算單一結果約 95% 的抽樣誤差。以 JTs 為例，約 0.701bb 上下各 0.011bb，遠小於和原解的差額。五手都無法只用這個量級的抽樣誤差解釋。',
      'CO 全部手牌裡只有約 0.06 組會開到 2bb。公開頻率的精度、極低頻路線的求解精度、我們對未知底牌的加權方式，都可能影響比較。這些資料不能判斷是哪一項造成落差，也沒有重算平跟的收益。'
    ],'計入五家棄牌，重算全下 EV 的約 95% 抽樣誤差半寬',()=>margin(big,shoves),
    '每手用該手底池份額的標準差，乘 25bb，再乘 1.96 除以 400 萬的平方根。只衡量抽牌波動，不涵蓋策略或模型誤差。'),
  ],
  transfer:'JTs 重算推約賺 0.701bb，比原解平跟的 0.54bb 高。能就此把平跟改成推嗎？',
  resolution:'不能。這是兩套計算的結果。原解內推比平跟少 0.582bb。若用這次重播的對手範圍重新比較，還需要同一套假設下的翻後策略和平跟 EV。',
  rule:'跟到底的牌都知道時，可以用攤牌份額檢查全下的收益。若連正負都對不上，先保留差異，別把重播的全下 EV 和另一套平跟 EV 拼成策略。',
});

const last=withSqueezeStudy({
  id:'short-showdown-last',title:'小盲剩 6bb，跟到底能賺多少？QTs 和 JTs 的排序翻過來了',
  holding:'QsTs',focus:'QTs',tags:[...tags,'8bb','CO','SB','BB',...flats],
  nodeIds:replay(small),
  focusByNode:{'tiny-flat-CO':'A3o','c8-CO':'A3o'},
  intro:'八人桌，每人 8bb。你在小盲拿 Q♠️T♠️。CO 開到 2bb，BTN 棄牌。你平跟以後，大盲推 8bb，CO 跟注。輪回來，底池有 19bb，你還有 6bb。',
  question:'QTs 原解跟注比 JTs 賺得多。把對手會打到這一步的牌抽出來，重發 400 萬次，還會是 QTs 比較賺嗎？',
  feedback:'先算跟注至少要分到 6 ÷ 25，也就是 24%。再各自拿 QTs、JTs 算一次。兩手都高過門檻，可是原解和另一次攤牌估計，對誰能拿回更多籌碼的答案並不一致。',
  sections:[
    step('先忘掉最初平跟的 2bb',[
      '小盲最初補 1.5bb，連同小盲注共 2bb。現在棄牌，這 2bb 不會退。跟注還要放 6bb。CO 和大盲也各投入了 8bb，加上前注，最後是 25bb，三人爭同一個底池。',
      '原解 QTs 跟比棄多 1.707bb。加回 6bb，除以 25bb，相當於分到約 30.83%。換 JTs 多 1.075bb，分到 28.30%。兩手都值得跟，QTs 還多賺 0.632bb。'
    ],'原解裡，小盲跟注全下比棄牌多賺多少',()=>labels(flats,h=>original(small,h)),
    '這些收益都從你跟到 2bb、又看到大盲推和 CO 跟之後算起。QTs 最初平跟的只有約 0.02 組，代表很少遇到這個決定。真的輪到你決定要不要跟注，就不用再乘上這個組數。'),
    step('這次固定小盲，大盲要換哪些牌？',[
      '固定小盲拿 Q♠️T♠️，CO 只剩 A3o。輪到大盲，必須照他在一開一跟後各手牌的全下頻率加權。K9s 約有 58.5% 會推，JTs 卻不會。即使我們能算出大盲拿 JTs 推的 EV，也不能把它放進實際的全下範圍。',
      '每次讓三人拿到互不重複的底牌，先忽略另外五家棄牌的資訊。各發 400 萬次公共牌，算上平手，QTs 約賺 3.239bb。JTs 約賺 3.438bb，兩手差約 0.20bb，反而是 JTs 多拿。'
    ],'只用三個人的底牌，估計小盲再跟 6bb 能多賺多少',()=>redraw(small,flats,'base'),
    '兩個對手依不撞牌的組合一起加權。若 CO 有 A♠️3🔷，大盲不可能還拿著 A♠️。任何兩家撞牌，整副重抽。'),
    step('讓棄牌的人也各拿兩張',[
      'UTG 到 HJ 依序棄牌，CO 開到 2bb，BTN 棄牌。重算時每一家按當下拿到那手牌的棄牌率加權，只在整桌沒有重複牌時發五張公共牌。',
      'QTs 約賺 3.235bb，JTs 約 3.428bb。兩手各自的估值只比前一張圖少不到 0.01bb。換成 Q8s，從 2.633bb 降到 2.487bb，差約 0.146bb。棄牌資訊對每手牌的影響並不相同。'
    ],'連五家棄牌也算進來，估計小盲跟注比棄牌多賺多少',()=>redraw(small,flats,'folded'),
    '五手都高於原解。差距最小的 K6s 還多約 1.12bb，差距最大的 JTs 多約 2.35bb。'),
    step('差近 0.2bb，和差不到 0.01bb，哪個看得清楚？',[
      '以 QTs 為例，重播估計約 3.235bb，單一估計的約 95% 抽樣誤差是上下各 0.012bb。拿來比的另一批發牌也有誤差。比較兩批獨立樣本，把兩個半寬平方相加，再開平方根。',
      'QTs 加入棄牌前後只差約 0.004bb，小於兩批差額的誤差半寬約 0.017bb。可是算入棄牌後，JTs 比 QTs 多賺約 0.194bb，半寬也約 0.017bb。固定這套範圍，兩手的排序相當清楚。'
    ],'計入五家棄牌，小盲跟注 EV 的約 95% 抽樣誤差半寬',()=>margin(small,flats),
    '這些數字只衡量固定假設下重抽底牌和公共牌的波動。原解的輸出精度與求解誤差不在這個區間裡。'),
    step('單看大盲，會多算多少大牌？',[
      '先只扣掉你手上的 Q♠️T♠️，大盲的 AA 還有六組，AK 十六組。CO 每一手能走到這裡的牌卻都有 A。只要把 CO 的 A3o 一起放回來，AA 剩三組，AK 剩十二組。',
      '這也影響跟注的直覺。你拿 QTs，遇到 AK，翻出 Q 高的牌面有機會反超，遇到 AA，光一張 Q 還不夠。重播已經同時扣了三家底牌，這個例子只說明怎麼計數，無法單獨解釋與原解的差額。'
    ],'小盲拿 QTs，算入 CO 的 A3o 前後，大盲推的 AA 和 AK 組數',()=>[['AA',['AA']],['AK',['AKs','AKo']]].flatMap(([name,hands])=>
      [[name+' 未扣 CO',combinations(big.decision,'RAI',hands,'QTs')],[name+' 扣掉 CO',combinations(big.decision,'RAI',hands,'A3o')]]),
    'QTs 沒有 A 或 K，所以扣到 CO 那一步，只要再算 A3o 擋到哪些 AA、AK。這四列未加入五家棄牌資訊。',' 組'),
  ],
  transfer:'兩套計算都讓 QTs 跟注賺超過 1bb，是否代表第一次小盲也應該多平跟 QTs，等大盲推？',
  resolution:'不能倒過來推。第一次你還不知道大盲會不會推。原解當時 QTs 直接全下比平跟多 0.069bb。這次只重算了大盲推、CO 跟之後的最後一個選擇。',
  rule:'一手牌跟注能不能贏過棄牌，和它比另一手多賺多少，各有自己的證據。兩種算法都支持跟注，卻可能把最值得跟的幾手牌排出不同順序。',
});

const quarter=withSqueezeStudy({
  id:'short-showdown-quarter',title:'小盲跟 7bb，JTs 剛好從賺變虧，QJs 為什麼還能跟？',
  holding:'QsJs',focus:'QJs',tags:[...tags,'9bb','UTG','SB','BB',...calls],
  nodeIds:replay(nine),
  focusByNode:{'tiny-flat-UTG':'A9o','c9-UTG':'A9o'},
  intro:'八人桌，每人 9bb。UTG 開到 2bb，接下來五家都棄牌。你在小盲拿 Q♠️J♠️ 跟注，大盲推到 9bb，UTG 也跟。底池 21bb，輪到你補最後 7bb。',
  question:'若另外五家手上的牌完全未知，QJs 和 JTs 算出來都值得跟。加進他們各自棄牌的資訊，還能一起跟嗎？',
  feedback:'QJs 仍值得跟，JTs 變成略虧。這次可以驗證原解在哪兩手之間改成棄牌。再仔細一點，只計獨贏，連 QJs 也會被誤判。',
  sections:[
    step('先留下原解裡最接近零的兩手',[
      '兩人已經全下，你跟了就打完 28bb 的三人池。現在拿回四分之一的底池就打平。原解 QJs 跟比棄多 0.053bb，JTs 少 0.048bb。分別相當於拿回約 25.19% 和 24.83%。',
      '拿 A8s，你手上有 A，會少遇到一半的 AA 組合，仍然比這兩手虧得多。換成 44，跟注也虧。先把五手放在同一張圖裡，再看哪些差距能重現。'
    ],'原解裡，UTG 跟注大盲全下後，小盲補 7bb 比棄牌多賺多少',()=>labels(calls,h=>original(nine,h)),
    '只看 UTG 已跟注的牌局。UTG 棄牌時，分母是另一個底池，不能併進來算。'),
    step('UTG 的牌，怎麼從開池一路算到跟注全下？',[
      '看 A9o。十二組裡有 35% 開到 2bb，剩 4.2 組。看到大盲推，約 54% 跟，留下 2.268 組。若你拿 A8s，少掉的那張 A 讓十二組先變九組，最後只剩 1.701 組。AA 則從六組減成三組。',
      '每次先固定你的兩張牌，再給 UTG 和大盲發不重複的牌。UTG 依開池後又跟的比例，大盲依看到一開一跟後的全下率。先不用另外五家的棄牌資訊，每手重播 400 萬次。JTs 估計能多賺約 0.0415bb。'
    ],'忽略五家棄牌的資訊，重算小盲跟注全下比棄牌多賺多少',()=>redraw(nine,calls,'base'),
    'A8s、44 仍然虧，QJs、KJs 仍然賺。五手中只有 JTs 和原解的正負不同。'),
    step('讓已棄牌的十張底牌也參與計算',[
      'UTG+1 到 BTN 都面對 UTG 開到 2bb 棄牌。依各自在這一步的棄牌率，給每家兩張可能棄掉的牌。八家只要任何兩張重複，就整副重抽，最後再從剩餘的 36 張牌發公共牌。',
      'JTs 從約多賺 0.0415bb 變成少賺 0.0199bb。QJs 其實少了更多，從多賺 0.133bb 掉到多賺約 0.036bb。它原本高出門檻較多，才得以留在跟注那邊。'
    ],'五家棄牌也納入後，重算小盲跟注比棄牌多賺多少',()=>redraw(nine,calls,'folded'),
    '這次五手的正負都和原解相符。重播同時改變了兩個對手還能拿到哪些牌、哪些牌能翻出來，不能把差額全歸給公共牌。'),
    step('JTs 只差 0.02bb，足以判斷嗎？',[
      '固定這些範圍，依每手拿到底池份額的波動估算約 95% 的區間。JTs 這次大約是 −0.032 到 −0.008bb。QJs 在 0.025 到 0.048bb。兩手都沒有跨過零。',
      'JTs 兩次重播相差約 0.061bb，兩次獨立抽樣的差額誤差半寬約 0.017bb。這個反轉大於抽樣波動，但不代表你遇到別的 UTG，對方多跟一點或少跟一點，JTs 還是得棄牌。'
    ],'計入五家棄牌，單手跟注 EV 約 95% 的抽樣誤差半寬',()=>margin(nine,calls),
    '半寬是每手分池份額的標準差乘 28bb，再乘 1.96 除以 400 萬的平方根。只衡量重播抽樣誤差。'),
    step('QJs 獨贏不到四分之一，差的籌碼從哪裡來？',[
      '假設 UTG 拿 Q❤️J❤️，大盲拿 A🔷K☘️。牌面發出 Q🔷8🔷5☘️3❤️2☘️，你的 Q♠️J♠️ 和 UTG 都是一對 Q，踢腳相同，一人拿 14bb。這局你沒獨贏，卻比棄牌多拿回 7bb。',
      '五家棄牌納入後，QJs 獨贏約 24.38%，另有約 1.62% 能平手分到籌碼。兩家平分算一半，三家平分算三分之一，才得到 25.13%。KJs 也得把分池算進來，才過 25%。'
    ],'小盲這三手的獨贏機率和平均底池份額',()=>['QJs','KJs','JTs'].flatMap(h=>{
      const {win,main}=nine.hands[h].folded;
      return [[h+' 獨贏',percent(win)],[h+' 平均份額',percent(main)]];
    }),'JTs 算上分池約有 24.93%，仍差約 0.07%。三手的獨贏機率都不到 25%。','%'),
    step('五手都選對了，能說重現原解嗎？',[
      '把重播的收益減去原解。44 仍差約 0.060bb，JTs 約差 0.028bb，都大於各自的抽樣誤差半寬。KJs 則差約 0.011bb，和半寬接近。',
      '回想 8bb 那手，CO 只有 0.06 組開到 2bb，小盲 JTs 跟到底的差額超過 2bb。這手 UTG 約有 21.82 組開到 2bb，差距小很多。兩桌的範圍、深度和行動順序也一起變了，不能單靠出現頻率解釋。'
    ],'把其他人的棄牌納入試算，跟注 EV 和原解差多少？',()=>labels(calls,h=>round(nine.hands[h].folded.ev-original(nine,h))),
    '負值表示重播估得較低。兩套結果都支持跟 QJs、KJs，棄 A8s、JTs 和 44，沒有精確到每一手都能對上。'),
  ],
  transfer:'若把 JTs 的平均底池份額四捨五入成 25%，還能看出最後 7bb 該不該跟嗎？',
  resolution:'看不出來。0.24929 乘 28bb 再扣 7bb，約少 0.020bb。QJs 也能四捨五入成 25%，卻多約 0.036bb。先算完再取近似值。',
  rule:'靠近跟棄邊界，要保留平分的份額和前面棄牌的資訊。重播能檢查決策方向，誤差區間只回答這套假設下抽樣夠不夠。',
});

export const shortShowdown=[over,last,quarter];
