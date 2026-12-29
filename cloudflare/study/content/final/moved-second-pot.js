import {handCombos} from '../../frequency.js';
import {potData} from '../../pot-study.js';
import {settlePots} from '../../pot-layers.js';
import {callEV} from '../core/rfi-evidence.js';
import {afterAction} from '../icm/paired-ranges.js';
import {step} from '../preflop/jam-small-evidence.js';
import {shareOf} from '../core/defence-ranges.js';
import {combos,ev,points,premium} from './seat-evidence.js';
import {answer,calls,choose,offered,share,subtotal} from './moved-reply-evidence.js';

const open='f17469-CO';
const small=['ft-17469-CO-SB-R2','ft-17469-CO-SB-R12'];
const prices=['return-17469-CO-R2-F-R16','return-17469-CO-R12-F-R16'];
const [low,high]=prices,labels=['CO 2bb','CO 12bb'];
const first=['AA','KK','QQ','JJ','AKs','AKo','AJs','AJo'];
const four=['AA','KK','QQ','AKo'];
const holes=['AsAh','KhKd','QsQh','AsKd'];
const ranked=['AA','KK','QQ','JJ','AKs','AKo','AQs'];
const larger={
  id:small[1],calls:['BB','CO'],holdings:{CO:'9s9d',SB:'AsJh',BB:'KhKd'},
  boards:['Js7d3s5h9c','Js7d3s5hAc','Js7d3s5h2c'],
};
const lower={id:small[0],calls:['BB']};
const sizes=(hands,read)=>choose(prices,labels,hands,read);

export const sideKing=answer('side-king','KhKd',17469,[high,low],null,'call',
['CO','13bb','16bb','邊池','主池','AJo','JJ','QQ','AKo'],{
  others:[open],
  title:'小盲推到 16bb，CO 已經投了 2bb 或 12bb，大盲的 KK 有什麼不同？',
  intro:'千人賽決賽桌剩八人。CO 有 13bb，開到 12bb。BTN 棄牌，小盲有 19bb，推到 16bb。你在大盲有 16bb，拿 K❤️K🔷，要不要把剩下的 15bb 都跟進去？',
  question:'換成 CO 只開到 2bb，BTN 棄牌，小盲一樣推到 16bb。你要補的都是 15bb，看到 CO 已經放了 12bb 的時候會比較好跟嗎？',
  feedback:'KK 兩次都跟。換成 QQ，看到 CO 開到 2bb 每次跟，看到 12bb 卻只跟約 38%。這一次大盲補同樣的籌碼，有更多錢可以爭，卻要對付完全不同的小盲範圍。',
  sections:[
    step('CO 如果棄牌，大盲能爭的底池相差 10bb',[
      '這桌從 UTG 到大盲是 17、14、12、18、13、11、19、16bb。先假設你跟、CO 棄牌。兩盲各投 16bb，前注 1bb。CO 留下他原來投的 2bb，合計 35bb。換成 CO 已經投了 12bb，合計 45bb。',
      '可是 CO 還有決定。他若也補到 13bb，兩種開池金額最後都是三份 13bb 加前注，主池 40bb。兩盲各多放 3bb，另有 6bb 邊池。這回你兩池都能爭，只是主池還得贏過 CO。',
    ],'大盲跟到 16bb，CO 棄牌留下多少，跟注又怎麼分池？',
    ()=>{
      const low=potData(lower),high=potData(larger);
      const [main,side]=high.variants[high.initial].pots;
      return [['開 2bb 後棄',low.variants[1].total],['開 12bb 後棄',high.variants[1].total],
        ['CO 跟 · 主池',main.amount],['CO 跟 · 邊池',side.amount]];
    },'頭兩列各自是兩個盲位爭的全部底池。後兩列是 CO 也跟注時，同一手裡的兩池。','bb'),
    step('CO 只開到 2bb，反而可能拿著 AA',[
      'CO 已經放了 12bb，只要再補 1bb。開到 2bb 卻要再放 11bb 才能攤牌。你不能只拿上一張圖 CO 棄牌的兩個價格來比較，也要問哪些牌有機會跟進來。',
      '先看 CO 的第一步。這桌 AA、KK、QQ、JJ 都只開到 2bb。拿 AJo 卻一組都不開到 2bb，約 6.49 組開到 12bb。你看到 CO 已經投了 12bb，至少不用擔心他一開始拿 AA 開到這個尺寸。',
    ],'CO 起手有 13bb，這些牌有幾組開到 2bb 或 12bb？',
    ()=>first.flatMap(h=>['R2','R12'].map((a,i)=>[labels[i]+' '+h,handCombos(open,h,a)])),
    '這是開池的牌，還沒用後面兩盲的行動篩選。CO 也可以一開始就推滿 13bb。',combos,'raise'),
    step('CO 沒拿 AA，換成小盲把六組 AA 都推進來',[
      'CO 只開到 2bb，小盲拿 AA、KK、QQ、AK 都先加到 4bb。直接推到 16bb 的約 47.76 組裡，有將近四組 KQo、兩組多 ATo，還有不少 88 以下的口袋對。',
      'CO 開到 12bb，小盲直接推到 16bb 的只剩約 28.09 組。這次你要擔心六組 AA，也有約 3.44 組 JJ。另一個很大的變化在 AJ，同花和不同花合計約 13.13 組，將近一半。',
    ],'前面 CO 開的尺寸變了，小盲有幾組推到 16bb？',
    choose(small,labels,first,(id,h)=>handCombos(id,h,'R16')),
    '先看小盲自己的打法，還沒指定你的底牌。小盲仍有 3bb，這次推是要你打光。',combos,'jam'),
    step('大盲拿 KK，AJ 一組也不擋',[
      '你拿走 K❤️K🔷。小盲的 AKo 和 AKs 各少一半，AJ 卻原封不動。CO 開到 12bb 時，小盲推到 16bb 的這批牌，扣掉你手上的 KK，AJ 還有約 13.13 組。',
      '你改拿 AA，對手的 AJ 只剩約 6.57 組。對方的 AA 同時從六組降到只剩一組。拿走兩張 A，會讓這批推牌的總數跟著縮水。',
    ],'只扣掉大盲兩張底牌，小盲推到 16bb 的 AJ 還有幾組？',
    sizes(four,(id,h)=>subtotal(id,h,['AJs','AJo'])),
    '每一列都把 AJs 和 AJo 加在一起。這一步還沒扣掉 CO 可能用到的牌。',combos,'jam'),
    step('連 CO 的牌也扣，KK 對上小盲的 AJ 有多常見？',[
      '已經知道 CO 開池、小盲又推，不能同時把一張 A 發給兩個人。固定你手上的兩張 K，把 CO 每一組開池和小盲每一組全下配在一起，撞到同一張牌的搭配都拿掉。',
      'CO 開到 2bb，你拿 KK，小盲的 AJ 只占他推牌的約 5%。CO 開到 12bb，AJ 卻占約 52%。看到小盲推回來，超過一半的機會遇到還沒成對的 AJ。',
    ],'給定 CO 的開池尺寸和大盲底牌，小盲推到 16bb 的牌有幾成是 AJ？',
    choose(small,labels,four,(id,h)=>afterAction(open,id===small[0]?'R2':'R12')(
      holes[four.indexOf(h)],id,'R16',['AJs','AJo'])),
    '分母是符合這三家底牌限制和前面兩次加注的搭配，按行動頻率加權。未推估其他五家棄掉的牌。','%'),
    step('只和小盲單挑，你的 KK 還是比較怕 CO 開得大',[
      '換一個問題。暫時把 CO 的牌拿開，單看小盲會推的範圍。CO 開到 2bb，小盲沒有 AA 和 AK 直接推。你的 KK 約有 77% 權益。CO 開到 12bb 的那條線，小盲雖然常有 AJ，還有六組 AA，你只剩約 59%。',
      '拿 JJ 的差距更大。你擋住約一半 AJ，卻一組 AA 都沒擋。JJ 的單挑權益從約 71% 降到 48%。而且這兩次都還沒考慮 CO 可能跟進來贏主池。',
    ],'暫時只讓兩盲單挑，大盲這幾手對小盲全下的權益',
    sizes(ranked,share),
    '只扣大盲底牌，平分算一半。上一張算三家之間的牌張衝突，這張單挑圖沒有用 CO 的牌修正，也不代表三人主池權益。','%'),
    {...step('你有可能輸掉主池，卻靠邊池留下 6bb',[
      '回到 CO 開到 12bb 的局面。試算 CO 拿 9♠️9🔷、小盲 A♠️J❤️、大盲 K❤️K🔷，三家都跟到各自的上限。翻牌 J♠️7🔷3♠️，轉牌 5❤️。你拿 KK 領先，試著把河牌換成 9☘️、A☘️ 和 2☘️。',
      '河牌 9☘️，CO 靠三條拿走 40bb，但邊池只有兩盲能爭，你的 KK 贏小盲的一對 J，留下 6bb。換成 A☘️，小盲兩對贏兩池。換成 2☘️，這次變成你贏兩池。',
    ],'三家都打光有效籌碼，河牌改變誰拿到籌碼',
    ()=>[0,1,2].flatMap((i)=>settlePots(potData(larger),3,i).players.map(({seat,won})=>[
      ['9☘️','A☘️','2☘️'][i]+' '+seat,won,
    ])),
    '圖上只算從底池分到的籌碼。小盲原本另有 3bb 留在身後。牌例用來練分池，沒有指定 CO 在兩盲都打光時一定會用 99 跟注。','bb'),potStudy:larger},
    step('兩次都能跟的 KK，優勢差了兩個獎金 EV 單位以上',[
      '回到決賽桌原解，輪到大盲時，CO 還能跟進來。CO 開到 2bb 的那次，KK 跟注比棄牌多約 2.557，QQ 也多約 1.915 個獎金 EV 單位。連 JJ 跟都多約 1.344。',
      'CO 開到 12bb，KK 跟注比棄牌只多約 0.430，QQ 剩約 0.018。JJ 已經比棄牌少約 1.624。看到這裡，再回頭想想 CO 留在底池的 12bb。對面多了 AA，你得贏得夠多次才能拿到那筆錢。',
    ],'大盲補 15bb 跟小盲全下，相對棄牌的獎金 EV',
    sizes(ranked,callEV),'同一桌、同一個小盲推到 16bb。每手各自和棄牌比。',ev),
    step('CO 開到 12bb，大盲跟到 16bb 的只有三種牌',[
      'AA、KK 全部跟注，QQ 約 38% 跟注，其餘全部棄牌。大盲整體跟注率約 1.08%。如果拿 QQ 這一次沒跟，犧牲的獎金 EV 遠小於錯棄 KK。',
      'CO 只開到 2bb 的那次，大盲整體約 3.66% 跟注。AKo 約六成跟注，AQs 約九成四跟，兩手跟注比棄牌的 EV 卻都略低。頻率和 EV 有落差，可能受收斂影響。你要簡化，可以先保住這次明顯值得跟的 JJ 和 AKs。',
    ],'兩條行動線裡，大盲各手跟注全下的比例',
    sizes(ranked,calls),'跟注比例用大盲自己拿到這手牌的次數作分母。前面 AJ 的比重，分母是小盲推進來的牌。','%','call'),
  ],
  transfer:'CO 開到 12bb，兩盲都投入 16bb，CO 再補最後 1bb。河牌若是 9☘️，CO 贏過兩盲，為什麼你在大盲還能留下來？',
  resolution:'你還有一池只跟小盲比。KK 在主池輸給 CO 的三條，卻贏小盲的一對 J，你拿走 6bb 邊池。小盲還有沒推進去的 3bb。',
  rule:'面對同一個人推同樣多，先分清楚前一家開了多少、還能不能跟，再查推進來的範圍和每一池能參與的人。',
});

const tiny='return-17312-CO-R2-F-R13';
const action=[tiny,low],answering=action.map(id=>id+'-F');
const opponents=['ft-17312-CO-SB-R2',small[0]],firstIn=['f17312-CO',open];
const tables=[17312,17469],stakes=['大盲 7bb','大盲 16bb'];
const borders=['AJo','AJs','ATs','AQo','77','66','55'];
const weak=[...'98765432'].map(r=>'A'+r+'o');
const stakesChart=(hs,read)=>choose(action,stakes,hs,read);

export const sideJack=answer('side-jack','AdJc',17312,action,null,'call',
['CO','7bb','16bb','AJs','ATs','66','99','邊池'],{
  others:[...firstIn,high,small[1]],
  title:'CO 開到 2bb、小盲推滿，拿 AJo 的大盲只有 7bb 才能跟？',
  intro:'千人賽決賽桌八人，CO 有 13bb，開到 2bb，BTN 棄牌。小盲有 14bb，推到 13bb。你在大盲有 7bb，拿 A🔷J☘️。你補 6bb 就能打光，但 CO 還沒做決定。',
  question:'把大盲換成 16bb，小盲換成 19bb，CO 還是有 13bb，開到 2bb。這次小盲推到 16bb。你的 AJo 和 AJs 哪些還能跟？',
  feedback:'7bb 大盲的 AJo 約三成跟，AJs 每次跟。16bb 大盲兩手都棄。先別把小盲全部推出來的籌碼加進你能贏的底池。',
  sections:[
    step('七個大盲最多補六個，CO 棄牌時只爭 17bb',[
      '第一桌從 UTG 到大盲有 11、8、6、9、13、12、14、7bb。你和小盲各投 7bb，若 CO 棄牌，留下 2bb，加前注是 17bb。多出的 6bb 退給小盲。如果 CO 跟，主池變 22bb，另外 12bb 邊池只有 CO 和小盲能贏。',
      '第二桌是 17、14、12、18、13、11、19、16bb。小盲推到 16bb，你補 15bb。CO 棄牌，底池共 35bb。CO 跟，主池 40bb，這次還有 6bb 的邊池你也能爭。',
    ],'大盲先跟，兩桌各有幾個大盲進主池和邊池？',
    ()=>{
      const trials=[potData({id:opponents[0],calls:['BB']}),potData(lower)];
      return ['CO 棄 · 單挑','CO 跟 · 主池','CO 跟 · 邊池'].flatMap((label,j)=>trials.map(({variants},i)=>[
        stakes[i]+' '+label,j===0?variants[1].total:variants[3].pots[j-1].amount,
      ]));
    },'CO 棄牌時，兩次按籌碼打平分別要 35.29% 和 42.86%。CO 若加入，不能拿單挑權益套在合計金額上。','bb'),
    step('小盲拿哪些牌全下？第一桌的組數接近第二桌的四倍',[
      '第一桌小盲約 13.83% 推到 13bb，約 183 組。KK 和 QQ 合計接近十二組，AKo 約十組。可是 A5o 也有約 11.66 組，這是你拿 AJo 很喜歡遇到的牌。',
      '第二桌小盲有 4bb、12bb 和 16bb 三個加注選項。推到 16bb 的只有約 3.60%，約 48 組。這次 AKo 和 KK、QQ 都加到 4bb，A5o 也沒有一組直接推。',
    ],'CO 開到 2bb、BTN 棄牌，小盲推到 13bb 或 16bb 的各手組數',
    choose(opponents,stakes,['AA','KK','QQ','AKo','AQo','AJs','A5o','KQo','66'],
      (id,h)=>handCombos(id,h,id===opponents[0]?'R13':'R16')),
    '兩桌推的是能讓你和 CO 都打光的尺寸，小盲自己都還有籌碼。',combos,'jam'),
    step('拿 AJo，要找的還有 A2o 到 A9o',[
      '大盲拿走 A🔷，對方每手不同花小 A 原先有十二組，現在最多九組。再乘回各手推的頻率，第一桌小盲的 A2o 到 A9o 合計約 41.17 組，第二桌一組也不剩。',
      '換成 66，你沒有擋到 A，卻擋掉兩張 6。第一桌還有約 51.24 組。這些牌碰到你手上的 AJo，兩家中 A 往往輸給 J 踢腳。對付你的 66 卻只要中一張 A 就有機會反超。',
    ],'扣掉大盲底牌，小盲推進來的 A2o 到 A9o 合計組數',
    stakesChart(borders.slice(0,6),(id,h)=>subtotal(id,h,weak)),
    '這一類只算不同花。第二桌小盲仍會拿部分 A5s 和 A4s 等同花 A 推滿。',combos,'jam'),
    step('連 CO 的開池一起看，小盲的不同花小 A 還有幾成？',[
      '第一桌你拿 AJo，只扣你自己的底牌，小盲的約 41.17 組除以約 152 組全下，占約 27%。可是 CO 已經用 2bb 開過池，他也常有 A，例如 A9o 和 A8o。',
      '把 CO 會開到 2bb 的牌和小盲會推的牌兩兩配對，剔掉和你或彼此相撞的底牌。算完這一次，拿 AJo 仍有約 26.36% 看到小盲有 A2o 到 A9o，拿 66 則約 29.46%。',
    ],'給定大盲底牌和 CO 開到 2bb，小盲直接推的牌有幾成是 A2o 到 A9o？',
    choose(opponents,stakes,['AJo','AJs','77','66'],(id,h)=>{
      const i=opponents.indexOf(id);
      return afterAction(firstIn[i],'R2')(h[0]+'d'+h[1]+(h[2]==='s'?'d':'c'),id,i?'R16':'R13',weak);
    }),'只看 CO 和兩盲用到哪些牌，沒有代入另外五家的棄牌，也沒預設 CO 接著會跟。','%'),
    step('只跟小盲比，AJo 兩次都有五成五以上',[
      '現在先單獨比較兩盲，把 CO 暫時拿開。AJo 對第一桌的小盲約 56.45%，第二桌約 55.12%。少掉四十多組你能壓踢腳的牌，卻也少了很多 AK 和 AQ，整體權益只差 1% 多。',
      '66 的變化就大得多。第一桌約 58.23%，第二桌約 51.43%。第二桌小盲就算沒有拿 KK、QQ 推，還是能拿 77、88、TT 這些比 66 大的對子推。',
    ],'大盲只對小盲這批全下的單挑權益',
    stakesChart(borders,share),
    '只扣大盲底牌、平手對分。這次的計算不含 CO，和前面三家配牌的比重分開看。','%'),
    step('大盲有 16bb 時，棄牌也能留 15bb',[
      '第一桌你棄牌剩 6bb，和 LJ 一樣短。AJo 跟注比棄牌多約 0.053，AJs 約多 0.392。跟下去仍可能遇到 CO 一起爭主池，原解已經把這個決定留給他。',
      '第二桌你棄牌剩 15bb，還比 UTG+1、LJ、CO、BTN 都深。你跟就可能先於這四家出局。這時候連 AJs 都少約 0.481，AQo 也少約 0.320 個獎金 EV 單位。',
    ],'回到有 CO 的原局，大盲跟注相對棄牌的獎金 EV',
    stakesChart(borders,callEV),
    '以大盲當下的選項比較。兩桌改了其他人的籌碼，小盲選項和範圍也變了。',ev),
    step('第一桌 66 還能跟，55 已經要棄',[
      '原解 66 約 98% 跟注，跟注比棄牌多約 0.079。換 55 只和小盲比也有約 55% 權益，跟卻比棄少約 0.256，原解全部棄牌。這是光看單挑權益會錯過的界線。',
      '第一桌 AJo 有約三成二跟，跟注的 EV 略高。頻率和差額有落差，可能受收斂影響。換成 AJs，這一桌每次都跟注。第二桌兩手跟的 EV 明顯較低，都直接棄。',
    ],'小盲分別推到 13bb 和 16bb，大盲各有多常跟注？',
    stakesChart(borders,calls),'圖上只有大盲現在的行動。還沒問 CO 會不會跟。','%','call'),
    step('第二桌大對子的界線移到 99',[
      '換成 16bb 大盲，TT 以上仍然每次跟注。99 約 57% 跟注，88 往下都棄。看到 CO 先開到 2bb，別忘記他也可以拿 AA、KK、QQ 等你先決定要不要打光。',
      '第二桌的 99 跟注比棄牌多約 0.052，88 則少約 0.337。你如果想先簡化一手，保留 99 面對全下的選擇，別順著第一桌把 88、77、66 全部跟注下去。',
      '留在第二桌，只把 CO 的開池改成 12bb，小盲依然推到 16bb。CO 只剩 1bb，小盲這次連六組 AA 都推。大盲拿 JJ，原本面對 2bb 開池再遇小盲全下，跟注比棄牌多約 1.344。現在卻少約 1.624，原解全部棄牌。這次改變整手牌的關鍵，發生在小盲全下以前。',
    ],'從 TT 到 66，兩桌大盲跟小盲全下的比例',
    stakesChart(['TT','99','88','77','66'],calls),
    '兩次 CO 都只開到 2bb。換成開到 12bb，小盲推的範圍完全不同。','%','call'),
  ],
  transfer:'第二桌 CO 開到 12bb、小盲再推 16bb，你拿 JJ 還能跟嗎？',
  resolution:'不能照搬。CO 開到 2bb 的這次，JJ 跟比棄多約 1.344。CO 開到 12bb 時，小盲有六組 AA 直接推，JJ 跟比棄少約 1.624，原解全棄。',
  rule:'短大盲先算主池的上限。換到更深的大盲，重新比較棄牌還有多少籌碼、誰能淘汰你，最後才把跟注界線放回手牌表。',
});

const near=['ATo','A9o','A8o','AJs','AQs','AKo'];
const close=high+'-F';
const large=['AKs','AKo','AQs','AQo','AJs','AJo'];
const kicks=[...weak,...weak.map(h=>h.slice(0,2)+'s')];
const compare=read=>choose(answering,stakes,near,read);
const versusAce=read=>choose(answering,stakes,['AK、AQ、AJ','A9 到 A2'],
  (id,label)=>read(id,label.startsWith('AK')?large:kicks));
const left=read=>choose([close,answering[1]],['補 1bb','補 11bb'],['A9o','AKo'],read);

export const sideTen=answer('side-ten','AsTh',17312,[...answering,close],null,'call',
['BB','13bb','16bb','跟注全下','A9o','AJs','AKo'],{
  others:firstIn,
  title:'CO 拿 ATo 都補 11bb 爭 28bb，權益較高的那桌反而棄？',
  intro:'千人賽決賽桌八人。你在 CO 有 13bb，拿 A♠️T❤️ 開到 2bb。BTN 棄牌，小盲有 14bb，推到 13bb。大盲只有 7bb，剛剛選了棄牌。你是最後一個決定的人。',
  question:'換一桌，小盲有 19bb，這次推到 16bb。大盲有 16bb，也選了棄牌。小盲多推了 3bb，你用 ATo 要跟得更少嗎？',
  feedback:'兩次你都只補 11bb。第一桌對小盲約有 55% 權益，全棄。第二桌約 52%，反而全跟。不過第二桌拿到 ATo，你幾乎不會先開到 2bb。',
  sections:[
    step('跟注價格相同，走到這一步的 ATo 差三十多倍',[
      '第一桌從 UTG 到大盲有 11、8、6、9、13、12、14、7bb。第二桌是 17、14、12、18、13、11、19、16bb。你兩次都只帶 13bb。大盲棄牌留 1bb，另有前注 1bb，跟完兩家各投 13bb，底池 28bb。第二桌小盲多投的 3bb 退回。',
      '第一桌你拿 ATo，約 4.46 組開到 2bb。第二桌只有約 0.12 組。拿 A9o，兩桌都有十一組以上開到 2bb。談實戰遇到的次數，第二桌的 A9o 更值得仔細看。',
    ],'各桌 CO 有幾組先開到 2bb？',
    choose(firstIn,stakes,near,(id,h)=>handCombos(id,h,'R2')),
    '圖上用大盲的碼量認桌。輪到你決定時，他已經棄牌。',combos,'raise'),
    step('拿 ATo，先分出小盲有哪些踢腳比你大或小的 A',[
      '先拿走你的 A♠️ 和 T❤️。第一桌小盲推到 13bb 的牌裡，AK、AQ、AJ 合計約 19.24 組。A9 到 A2 合計約 62.17 組。你們都中一對 A 時，前一批通常贏你，後一批通常輸你。',
      '第二桌小盲推到 16bb，這兩批各剩約 3.97 組和 7.25 組。小盲還能加到 4bb 或 12bb，KK、QQ 和 AK 都只加到 4bb。要知道現在更容易遇到誰，還要算每一類的比重。',
    ],'扣掉 CO 的 ATo，小盲推滿的牌裡，較大和較小踢腳各有幾組？',
    versusAce((id,set)=>subtotal(id,'ATo',set)),
    '包含同花和不同花，不含同樣拿 AT、口袋 AA 或沒拿 A 的牌。',combos,'jam'),
    step('少遇到大踢腳，也少了更多能贏的牌',[
      '第一桌扣牌後，小盲約有 151 組推滿。你碰到更大踢腳的 A 約占 13%，較小的卻占約 41%。第二桌分母只剩約 41 組。較大踢腳占約 10%，較小只剩約 18%。',
      '所以光說小盲拿大 A 推的比例降低，漏掉了更大的變化。當對方有 A，你能靠 T 踢腳領先的機會也跟著減少。',
    ],'固定 CO 拿 ATo，兩類牌占小盲這次全下的幾成？',
    versusAce((id,set)=>shareOf(offered(id,'ATo'),set)),
    '每個比例都除以該桌小盲全下的全部組數，包含口袋對、KQ 等其他手牌。','%'),
    step('只算籌碼，兩桌都遠超過 39.29%',[
      '你補 11bb 爭 28bb，按籌碼打平約需 39.29%。ATo 對第一桌小盲有約 54.66% 權益，第二桌降到約 51.95%。只看籌碼，兩次都很有理由跟。',
      'A9o 第一桌也有約 51.76%，幾乎追上第二桌的 ATo。換到第二桌，小盲手裡讓 A9o 能靠踢腳贏的 A 也少了，這手掉到約 47.53%。',
    ],'大盲已棄，CO 對小盲全下範圍的單挑權益',
    compare(share),'扣掉 CO 自己的牌，沒重建另外六家的棄牌。平手各分一半。','%'),
    step('第一桌 CO 是第二名，第二桌已經排到第六',[
      '第一桌你只比小盲短，若跟輸，六個籌碼比你少的人都會比你晚出局。第二桌原本只有兩家比你短。兩桌你跟輸都第八名，棄牌留下的一樣是 11bb，能保住的名次機會卻不一樣。',
      '從 CO 看小盲，起手的風險溢價約從 16.48% 降到 12.95%。換成小盲看 CO，兩次他都能淘汰你，自己卻不會出局。第一桌若輸只剩 1bb，第二桌若輸還有 6bb。',
    ],'從兩個方向看，CO 和小盲打光有效籌碼的風險溢價',
    ()=>[[4,6,'CO 對小盲'],[6,4,'小盲對 CO']].flatMap(([h,v,name])=>tables.map((t,i)=>[
      stakes[i]+' '+name,premium(t,h,v),
    ])),
    '這是起手籌碼、不含底池的參考。你已經投入 2bb，不能把這個數字直接加到 39.29% 上。',points),
    step('兩桌真正翻轉的是 ATo',[
      '第一桌 ATo 跟注比棄牌少約 0.145 個獎金 EV 單位。換成 AJs 就多約 0.533。第二桌 AJs 依然能跟，ATo 也比棄牌多約 0.093。',
      '踢腳只降一格的 A9o 卻兩桌都棄牌。拿 A9o，跟注比棄牌各少約 0.685 和 0.623。這桌的 ATo 之所以能跟，不代表你可以拿權益接近五成的不同花 A 都跟。',
    ],'CO 補 11bb 跟注，相對棄牌的獎金 EV',
    compare(callEV),'同一桌先看跟與棄的正負。兩桌的差異不能只歸給小盲的碼量。',ev),
    step('第二桌你拿 ATo 每次跟注，小盲也很少碰到你這手',[
      '第一桌原先開到 2bb 的 4.46 組 ATo，看到小盲推都棄。第二桌拿 ATo 每次跟到底，卻只留下約 0.12 組。開到 2bb 以前的那一步，已經把絕大部分 ATo 分走了。',
      '反倒是兩桌都會跟的 AJs 和 AKo，第二桌能跟的組數各多了約 3.7 和 6.6 組。要估計你的全下會被什麼牌跟，不能只對著跟注率找變化。',
    ],'從開到 2bb 一路算到跟注，CO 還有幾組？',
    compare((id,h)=>handCombos(id,h,'C')),
    '以小盲已推、大盲已棄為前提。尚未指定小盲底牌。',combos,'call'),
    step('留在第二桌，CO 如果先開到 12bb 呢？',[
      '這次小盲還是推到 16bb，大盲一樣棄牌。你只剩 1bb，小盲多出的 3bb 還是一樣退回。拿 A9o，對手幾乎有一半全下是 AJ，還有六組 AA 沒扣。扣完你這手的牌再算，單挑權益只有約 23.57%。',
      '只開到 2bb 的時候，A9o 對小盲還有約 47.53%。兩次對手都推到 16bb，對面是看到你不同的開池尺寸才推，範圍當然要重算。',
    ],'只留第二桌，CO 手牌對小盲推到 16bb 的單挑權益',
    left(share),'兩次如果跟完，都是 28bb。你現在還要補的金額差了十個大盲。','%'),
    step('補一盲的 A9o，反而比補十一盲更該跟',[
      '你已經投 12bb，補 1bb 爭 28bb，約 3.57% 權益就能在籌碼上打平。回到這次的獎金 EV，拿 A9o 跟注比棄牌多約 2.398，拿 AKo 更多約 6.84。原解三十九種牌都跟。',
      '別因此拿 A9o 刻意開到 12bb。開池前你有十三個大盲可以安排。這個結果只回答你已經開到 12bb、看到小盲推和大盲棄之後，是否值得留下最後 1bb。',
    ],'第二桌 CO 拿 A9o 和 AKo，跟注相對棄牌的獎金 EV',
    left(callEV),'補 1bb 和補 11bb 的棄牌保留不同碼量。每列都和當下的棄牌比較。',ev),
  ],
  transfer:'第二桌 CO 開到 2bb，小盲推到 16bb，若大盲也跟，CO 補 11bb 還是爭 28bb 嗎？',
  resolution:'三份 13bb 加前注，共 40bb 主池。兩盲多放的各 3bb 組成邊池，你贏不到。這時候要面對兩個對手，不能拿剛才的單挑權益算。',
  rule:'對方推得比較大，先扣除沒人跟的部分。價格相同，還要看你跟輸會放掉多少名次機會，以及開池時有多少手牌會走到這裡。',
});
