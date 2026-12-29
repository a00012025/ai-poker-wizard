import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byHand} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {premium,points,ev,combos} from './seat-evidence.js';
import {answer,choose} from './moved-reply-evidence.js';

const tables=[17312,17469];
const button=tables.map(t=>'ft-'+t+'-CO-BTN-R2');
const small=tables.map(t=>'ft-'+t+'-CO-SB-R2');
const labels=['大盲 7bb','大盲 16bb'];
const push=id=>nodes[id].actions.find(a=>a.jam&&a.code.startsWith('R')).code;
const atFour=(id,h)=>rate(id,'R4',h);
const full=(id,h)=>rate(id,push(id),h);
const overFour=(id,h)=>gap(id,h,push(id),'R4');
const lineColors=['call','call','raise','raise','jam','jam'];
const lines=ids=>()=>[['跟注','C'],['加到 4bb','R4'],['推滿',null]].flatMap(([name,c])=>ids.map((id,i)=>[
  labels[i]+' '+name,rate(id,c||push(id)),
]));
const risk=(hero,opponents)=>()=>opponents.flatMap(([seat,name])=>tables.map((t,i)=>[
  labels[i]+' 對 '+name,premium(t,hero,seat),
]));

const options=['AA','AQs','AJo','ATo'];
export const buttonJack=answer('button-jack','AhJc',17312,button,'BTN-CO','jam',
['11bb','13bb','3bet','AQs','ATo','99','TT'],{
  title:'CO 開到 2bb，BTN 拿 AJo 從常加到 4bb 變成直接推',
  intro:'千人賽決賽桌剩八人。CO 有 13bb，開到 2bb。你在 BTN 有 12bb，拿 A❤️J☘️。小盲 14bb，大盲 7bb。你可以棄牌、跟注、加到 4bb，或直接推滿。',
  question:'第二桌 CO 和開池尺寸不變。你只剩 11bb，兩盲卻都比你多，分別是 19bb 和 16bb。這次還是常加到 4bb 嗎？',
  feedback:'第一桌的 AJo 約 57% 加到 4bb，第二桌只剩約 12%。少掉的加注大多換成推滿。換成 ATo，卻是兩桌各約三分之一加到 4bb，很少直接推。',
  sections:[
    step('兩桌都在 BTN，原解很少只跟',[
      '換到第二桌，CO 還是有 13bb，開到 2bb。你在 BTN 有 11bb，兩盲分別有 19bb 和 16bb。只看身後的兩家，第一桌只有小盲能淘汰你，這次兩盲都能。',
      '兩桌要跟都得放 2bb。如果兩盲都棄牌，你和 CO 看一個 6.5bb 的底池。你翻後有位置，但現在還有兩家能再加注。原解 BTN 兩桌整體都只有不到 0.1% 會跟。',
      '第一桌加到 4bb 約占 1.92%，推 12bb 約占 8.16%。第二桌加到 4bb 的比例降到約 1.49%，推滿 11bb 卻增至約 10.26%。這次多推的幅度，比少用 4bb 的幅度更大。',
    ],'CO 開到 2bb，BTN 跟注、加到 4bb 和推滿的比例',
    lines(button),
    '每列用大盲的 7bb 或 16bb 認桌。BTN 自己分別有 12bb 和 11bb。','%',lineColors),
    step('加到 4bb 的 AJo，和一起加注的 AA',[
      '你從 12bb 加到 4bb，兩盲退出、CO 跟注時，底池有 10.5bb，自己還留 8bb。換成第二桌的 11bb，這樣加注後你還留 7bb。兩次加到 4bb，翻後都不到一個底池的有效籌碼。',
      'AA 在兩桌都幾乎每次用這個尺寸，AJo 卻從約 57% 降到約 12%。同花的 AQs 也從約 98% 降到約 26%。ATo 的比例反而略增，得看它減少的是哪一種打法。',
    ],'BTN 四手牌加到 4bb 的比例',
    choose(button,labels,options,atFour),
    '這是拿到該手牌、看到 CO 開到 2bb 以後的動作。棄牌也算在分母。','%','raise'),
    step('大盲看見 4bb，第一桌比第二桌多遇到五組 AJo',[
      '第一桌十二組 AJo 乘上 56.63%，約 6.80 組加到 4bb。這一手的組數比 AA 還多。第二桌只剩 1.43 組，少了五組以上。',
      'ATo 從約 3.54 組增到 3.96 組。若大盲以為這個小尺寸總是同樣一批牌，會高估第二桌的 AJo、AQs。真正輪到大盲，還要扣掉他自己和 CO 已經拿到的牌。',
    ],'BTN 這四手各有幾組加到 4bb？',
    choose(button,labels,options,(id,h)=>handCombos(id,h,'R4')),
    '先按 BTN 的起手組數乘上加注比例，還沒有指定其他人的底牌。',combos,'raise'),
    step('AJo 在第二桌約有十組直接推',[
      '第一桌 AJo 有約 11.6% 推滿，約 1.39 組。到第二桌，86.29% 推滿，約 10.35 組。這次多出的將近九組，除了剛才少加到 4bb 的五組多，也從原來約三成的棄牌裡來。',
      'AQs 兩桌都沒有棄牌，這手才是把原本加到 4bb 的部分直接移去全下。ATo 在第二桌則約 67% 棄牌、33% 加到 4bb，沒有跟，也沒有推滿。',
    ],'BTN 直接推到 12bb 或 11bb 的比例',
    choose(button,labels,options,full),
    '第一桌推滿 12bb，第二桌推滿 11bb。這張圖的 AA 都是零，因為它留在小尺寸加注或跟注。','%','jam'),
    step('AJo 的加注尺寸其實非常接近',[
      '第一桌的 AJo 推滿，比加到 4bb 多約 0.0031 個獎金 EV 單位。第二桌兩個加注只差約 0.0005。即使兩桌的全下頻率相差約 75%，兩個選擇的差額仍然很小，末幾位可能受收斂影響。',
      '換成 AA，第一桌推滿比加到 4bb 少約 0.43，第二桌也少約 0.20。這個例子裡，若想把 BTN 的再加注都簡化成推滿，真正容易損失很多的是最強的那一手。',
    ],'BTN 推滿自己的籌碼，減加到 4bb 的獎金 EV',
    choose(button,labels,options,overFour),
    '各桌同一手牌自己和自己比。ATo 在第二桌直接推比加到 4bb 少約 0.095，還得再看值不值得入池。',ev),
    step('第二桌兩盲都能淘汰你，怎麼對 CO 的壓力反而低？',[
      '第一桌你有 12bb，是全桌第三，還有五個人比你短。第二桌你剩 11bb，全桌最短。只拿起手時的籌碼比較，忽略盲注和前注，用等額對賭比五成還要多的勝率來量，BTN 對 CO 的風險溢價從約 15.68% 降到 10.74%。',
      '對小盲的風險溢價也下降，對大盲卻從 7.46% 升到 11.26%。原本大盲最多拿走你 7bb，現在有能力讓你出局。不能只數幾家能 cover 你，就斷定所有對手都讓你更難入池。',
    ],'兩桌都站在 BTN，分別對 CO、小盲、大盲的風險溢價',
    risk(5,[[4,'CO'],[6,'小盲'],[7,'大盲']]),
    '三個數字分別對應三個對手。前面開池的組合也變了，不能只靠風險溢價解釋 AJo 多推多少。',points),
    step('TT、99 和 AJo 的界線，不能只看單挑權益',[
      '第一桌 99 對 CO 開到 2bb 的全部組合，單挑約有 59% 權益。原解卻每次都棄牌，直接推比棄牌少約 0.268。第二桌 99 對開池範圍的單挑權益只有約 55%，卻有約 96% 直接推。',
      '這個單挑試算只扣 99，沒有考慮棄牌或身後兩家。推之前真正要想的是 CO 要拿哪些牌繼續、兩盲會不會跟，還有輸了會掉到哪裡。第二桌就算 AJo 大多推，ATo 直接推仍比棄牌少約 0.103。',
    ],'BTN 直接推減棄牌的獎金 EV',
    choose(button,labels,['99','TT','AJo','ATo'],(id,h)=>gap(id,h,push(id),'F')),
    '圖中用原解完整決定，沒有假設身後兩盲一定棄牌。',ev),
  ],
  transfer:'第二桌拿 ATo，看到有約三分之一的加注，想少記一個尺寸就直接推，會怎麼樣？',
  resolution:'加到 4bb 和棄牌只差約 0.007，棄牌略好。直接推卻比棄牌少約 0.103。若只想選一個動作，這手先棄會比全推接近得多。',
  rule:'在 BTN 看到自己常再加注，先分清楚是小尺寸還是推滿。想合併兩種打法，先驗 AA 和那些只能偶爾加注的小踢腳牌。',
});

const sample=['A5o','ATo','AJo','KK'];
const sizes=['A5o','ATo','AJo','KQo','TT','66'];
const deep=small[1];

export const smallFive=answer('small-five','Ad5h',17312,small,'SB-CO','jam',
['3bet','19bb','13bb','BB','AJo','ATo','KK','KQo'],{
  title:'CO 開到 2bb，身後大盲從 7bb 換成 16bb，小盲還能拿 A5o 推嗎？',
  intro:'千人賽決賽桌最後八人，CO 有 13bb，開到 2bb，BTN 棄牌。你在小盲有 14bb，拿 A🔷5❤️。大盲只剩 7bb，原解的 A5o 約 97% 直接推到 13bb。',
  question:'換到第二桌，CO 還是 13bb 開到 2bb。小盲換成 19bb，大盲 16bb。手上的 A5o 能繼續這樣推嗎？',
  feedback:'A5o 約 71% 加到 4bb，其他棄牌。這次直接推會讓一個有 16bb 的人拿到跟注機會。先算這兩筆再加注自己各要冒多少，再看還能不能選中間的 12bb。',
  sections:[
    step('兩桌的小盲都是全桌最大碼',[
      '第一桌你有 14bb，比 CO 多 1bb，比大盲多 7bb。要把兩家都推到全下，最多投入 13bb。第二桌你有 19bb，比 CO 多 6bb，比大盲多 3bb。這次要推到 16bb，才會讓大盲把籌碼都放進來跟。',
      '如果只跟 CO 的開池，兩桌都是再補 1.5bb。大盲若棄牌，底池共 6bb，小盲翻後先行動。換到第二桌，原解的小盲整體跟注比例從約 3.62% 降到 0.30%。加到 4bb 的比例卻增加到約一成。',
    ],'小盲面對 CO 的 2bb，平跟、加到 4bb 或推到有效籌碼的比例',
    lines(small),
    '第一桌推到 13bb，第二桌推到 16bb。第二桌還有約 6.11% 加到 12bb，稍後另看。','%',lineColors),
    step('A5o 和 KK 同時更常加到 4bb',[
      '拿 A5o，第一桌約 3% 加到 4bb，第二桌卻有約 71%。看看 KK，第一桌約 4% 加到 4bb，第二桌每次都加到 4bb。這兩手在第一桌原本都約 96% 到 97% 直接推。',
      'ATo 則相反，第一桌約七成用 4bb，第二桌只剩不到四成。多出 12bb 這個選項後，有些 ATo 選了它，有些則推滿。只看小盲整體更多用 4bb，還不知道哪一手加得少。',
    ],'兩桌小盲拿這四手加到 4bb 的比例',
    choose(small,labels,sample,atFour),
    '兩次加到 4bb 都要多投 3.5bb。你已投入的小盲 0.5bb 算在這 4bb 裡。','%','raise'),
    step('只拿 A5o，第一桌就貢獻了近十二組全下',[
      '把十二組 A5o 乘上 97.15%，第一桌約有 11.66 組全下。還有約 5.74 組 KK、4.61 組 AJo。第二桌這三手合起來只剩約 2.38 組全下，而且全是 AJo。',
      '第二桌小盲推滿的整段只有約 48 組，第一桌卻約有 183 組。這時大盲面對一次全下，要看小盲選了什麼尺寸。不能把加到 12bb 的另一批牌都當成推到 16bb。',
    ],'小盲推到 13bb 或 16bb 的四手組數',
    choose(small,labels,sample,(id,h)=>handCombos(id,h,push(id))),
    '只按小盲自己的分配計算。還沒有指定前面 CO 的底牌，也沒有扣大盲的底牌。',combos,'jam'),
    step('A5o 直接推比加到 4bb，多還是少？',[
      '第一桌 A5o 推到 13bb 比加到 4bb 多約 0.023 個獎金 EV 單位。第二桌推到 16bb 比加到 4bb 少約 0.107。回到第二桌，4bb 又只比棄牌多約 0.002，因此這手可以先在加到 4bb 和棄牌之間選。',
      '第二桌的 KK 也是推滿比加到 4bb 少約 0.103。但 KK 加到 4bb 比棄牌多約 1.52，怎麼都不能一起棄掉。兩手都偏好較小的加注，退一步的選擇完全不同。',
    ],'小盲推滿有效籌碼，減加到 4bb 的獎金 EV',
    choose(small,labels,sample,overFour),
    '比較的兩個加注都能讓大盲再做決定。每桌用該桌自己的選項和獎金解。',ev),
    step('加到 12bb，留給誰選？',[
      '只看第二桌。你從 0.5bb 加到 12bb，大盲原本有 16bb，他若只跟也還留 4bb。CO 原本有 13bb，面對你加到 12bb，平跟要再補 10bb，還能保留最後 1bb。',
      '拿 A5o，這個 12bb 選項完全用不上。KQo、TT 和 66 卻常用它。如果只記得 CO 起手有 13bb，就把小盲的 12bb 當成全下，會連大盲能留下多少籌碼也一起算錯。',
    ],'剩下 19bb 的小盲，有多常加到 12bb？',
    ()=>byHand(sizes,h=>rate(deep,'R12',h)),
    '只有第二桌能這樣加。原本的 CO 是開到 2bb，這次選擇 12bb 的人是小盲。','%','raise'),
    step('KQo 用 12bb 和直接推的差額',[
      '這桌 KQo 約 63% 加到 12bb，約 33% 推到 16bb，另有約 5% 跟。12bb 比推滿只多約 0.004 個獎金 EV 單位。66 兩種加注甚至只差約 0.00007，別把細微的正負看得太重。',
      '有些手牌雖然常選較大的兩個加注，還得回頭和 4bb、平跟或棄牌比較。ATo 約三分之一加到 12bb，但這個尺寸比棄牌略少約 0.006，反而加到 4bb 略勝棄牌。這類混合數字可能受求解精度影響。',
    ],'第二桌小盲推到 16bb 減加到 12bb 的獎金 EV',
    ()=>byHand(sizes.slice(1),h=>gap(deep,h,'R16','R12')),
    '這張先不和加到 4bb 比。A5o 在兩個大尺寸都是零次，另外處理。',ev),
    step('對 CO 壓力變小，對大盲卻大了不少',[
      '第一桌，小盲對 CO 的風險溢價約 15.17%，對大盲約 6.69%。第二桌對 CO 降到約 9.32%，對大盲卻升到約 12.29%。這是先拿起手籌碼比較等額對賭，不計盲注、前注和底池。',
      'CO 還是只有 13bb。真正能讓你從 19bb 掉到 3bb 的，是身後那個 16bb 的大盲。桌上其他人籌碼和 CO 的開池組合也跟著換，不能只把 A5o 不再直接推的原因歸給某一個座位。',
    ],'兩桌的小盲分別對 CO 和大盲的風險溢價',
    risk(6,[[4,'CO'],[7,'大盲']]),
    '圖中座位都是小盲的對手。前面開池的 CO 和還沒輪到的大盲，兩個方向分開看。',points),
  ],
  transfer:'第二桌小盲推到 16bb，若大盲棄牌，CO 跟完 13bb，究竟小盲有多少籌碼在冒險？',
  resolution:'只有 13bb。超過的 3bb 退回去，輸了還留 6bb。要是大盲也跟到 16bb，兩盲才有另外 6bb 邊池可以爭。',
  rule:'小盲再加注要看開池者，還要看身後大盲。先算兩家都能跟到哪裡，再決定要選小尺寸、讓 CO 留一盲，或直接推滿。',
});
