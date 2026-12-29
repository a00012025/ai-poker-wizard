import nodes from '../../data.js';
import {ranks} from '../../hand-classes.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {shareOf} from '../core/defence-ranges.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,choose,offered,share,subtotal,weight} from './moved-reply-evidence.js';

const co='ft-17530-CO-BB-R2',btn='ft-17530-BTN-BB-R2',deep='ft-17531-BTN-BB-R2';
const short=[co,btn],button=[btn,deep],seats=['對 CO','對 BTN'],stacks=['大盲 4bb','大盲 16bb'];
const pushCode=id=>id===deep?'R12':'R4';
const push=(id,h)=>rate(id,pushCode(id),h);
const edge=(id,h)=>gap(id,h,pushCode(id),'C');
const actionColors=['fold','fold','call','call','jam','jam'];
const menu=(ids,labels)=>()=>[['棄牌','F'],['平跟','C'],['推',null]].flatMap(([a,c])=>ids.map((id,i)=>[
  labels[i]+' '+a,rate(id,c||pushCode(id)),
]));
const allSuits=k=>[k+'s',k+'o'];
const low=[...'8765432'].flatMap(r=>['K'+r,'9'+r]).concat(['Q9','J9','T9']).flatMap(allSuits);
const high=['AK','KQ','KJ','KT','A9'].flatMap(allSuits);
const king=['K9o','K8o','QJo','A5s'];
const players=(hands,read)=>choose(short,seats,hands,read);

export const shortNine=answer('short-nine','Kd9h',17530,short,'BB-CO','call',
['4bb','12bb','16bb','短碼','K8o','QJo','A5s','86o','Q4o'],{
  title:'大盲剩 4bb 拿 K9o，CO 開到 2bb 就跟，換 BTN 開一樣大卻要推？',
  intro:'千人賽最後八人，CO 有 16bb，開到 2bb。BTN 和小盲棄牌，你在大盲剩 4bb，拿 K🔷9❤️。現在補 1bb 就能看翻牌，另外 2bb 可以先留著。',
  question:'如果 CO 棄牌，改成有 12bb 的 BTN 開到 2bb，小盲一樣棄牌。為什麼這一次 K9o 反而把 4bb 全推？',
  feedback:'先看看對手有哪些 K 和 9 願意只開到 2bb。你對 CO 的 KTo 和 KJo 會吃虧，對上 BTN 的 K8o、K7o 和 K6o，情況倒過來了。',
  sections:[
    step('兩次平跟，都只留 2bb 打 5.5bb 的底池',[
      '這桌從 UTG 到 BB 有 50、18、22、24、16、12、14、4bb。你是全桌最短。開池者 2bb、小盲 0.5bb、你已投的 1bb 和 1bb 前注合計 4.5bb。兩次補 1bb，翻牌都有 5.5bb。',
      '你若再加到 4bb，就把手上 3bb 全投進去。對方若跟，再放 2bb 爭 9.5bb。兩次價格一樣，你對 CO 約 20% 推，對 BTN 約 26% 推。棄牌比例也略微升高。少掉的是平跟。',
    ],'大盲只剩 4bb，面對兩位開池者的三個選擇',
    menu(short,seats),
    '整體平跟從約 49% 降到 42%。拿不同的 Kx 時，平跟比例可能變得更多。','%',actionColors),
    step('對手有 KTo 和 KJo，還是 K8o 和 K7o？',[
      'CO 開到 2bb 的牌裡，KTo 十二組全在，KJo 約十二組也在。拿 K9o 和他一起中一對 K，多半得靠下一張 9 或公共牌幫忙，才有機會追回來。',
      'BTN 拿 KTo、KJo 都沒開到 2bb，卻拿 K8o、K7o 和 K6o 各十二組開到 2bb。現在翻牌只中一對 K，是他想追上你的 9 踢腳。',
    ],'尚未扣大盲底牌，CO 和 BTN 用哪些不同花 Kx 開到 2bb？',
    players(['K8o','K7o','K6o','KTo','KJo'],(id,h)=>handCombos(nodes[id].parent,h,'R2')),
    '只數開到 2bb 的組合。BTN 拿 KTo 和 KJo 往往開到 11bb，這裡不算。',combos,'raise'),
    step('扣掉你的 K 和 9，再看誰有踢腳優勢',[
      '你手上有 K🔷，對手的 K8o、K7o、K6o 各剩九組。BTN 光是這三手就能拿二十七組開到 2bb。算上其他共用一個點數、另一張較小的非對子，約有六十組。對 CO 只約二十二組。',
      '如果兩人都只中一對 9，對方拿 Q9、J9、T9 或 98 也都算你占優勢。比你的踢腳大的則有 AK、KQ、KJ、KT 或 A9。這一類在 CO 約有三十四組，BTN 卻只剩九組多。',
    ],'大盲拿 K9o，對手開到 2bb 後較小踢腳、較大踢腳和全部牌各幾組？',
    players(['較小','較大','全部'],(id,h)=>h==='全部'?weight(id,'K9o'):subtotal(id,'K9o',h==='較小'?low:high)),
    '兩種踢腳都限定對手拿非對子，和你恰好共用一個點數。全部還包括口袋對和其他牌。',combos),
    step('對上 BTN，約三次有一次遇到較弱踢腳',[
      'CO 的開池範圍扣掉 K9o 後約有 240 組，其中較小踢腳約占 9.27%，較大踢腳約占 14.30%。你遇到較大踢腳的機會還高一點。',
      'BTN 的開池牌約剩 180 組。較小踢腳占 33.54%，較大踢腳只占 5.21%。他開到 2bb 的牌總數較少，但你更常拿到踢腳優勢。',
    ],'同樣拿 K9o，較小和較大踢腳各占對手開池的幾成？',
    players(['較小','較大'],(id,h)=>shareOf(offered(id,'K9o'),h==='較小'?low:high)),
    '每列除以對手開到 2bb、扣除大盲 K9o 的組數。兩家在這個尺寸之外還有其他開池選擇。','%'),
    step('只看兩家攤牌，K9o 受益最多',[
      '你拿 K9o，對 CO 開到 2bb 的牌約有 41.71% 單挑權益。對 BTN 升到約 48.65%。在 169 種手牌裡，從 CO 換成 BTN，這手的升幅最大。',
      'K8o、QJo、A5s 也都提高。這個估計只問對方拿原來開池的所有牌陪你攤到河牌會怎樣。你若先跟，還要打翻牌。你若推，這桌的 CO 和 BTN 剛好都拿開到 2bb 的牌全部跟。',
    ],'大盲四手牌對 CO 和 BTN 開到 2bb 的單挑權益',
    players(king,share),
    '按開池比例加權，只扣大盲手牌，未計入其他六家的棄牌。','%'),
    step('K8o、QJo 跟著 K9o 改推，A5s 卻改成常跟',[
      'K9o 和 K8o 面對 CO 都平跟，對 BTN 都推。QJo 也從幾乎每次平跟變成每次推。你已經是全桌最短，兩次卻不是拿到同一手都打光。',
      'A5s 剛好相反。對 CO 幾乎全推，對 BTN 只推約 17%。它的單挑權益也提高了，平跟的價值卻同樣在變。要比較兩個動作，還得多看一張圖。',
    ],'大盲拿這四手，加到 4bb 全下的比例',
    players(king,push),
    'A5s 遇到 BTN 約 83% 平跟。它沒有因為少推而多棄牌。','%','jam'),
    step('兩次都想入池，推和平跟差多少？',[
      '拿 K9o 對 CO，推比跟少約 0.022 個獎金 EV 單位。對 BTN 則多約 0.008。K8o 對 CO 推比跟少約 0.069，差距更大。兩次你都願意玩，問題是要不要先看翻牌。',
      'A5s 對兩家，推和跟的差額卻都不到 0.001。即使兩次頻率相差超過 80%，這裡也沒有證據說一定要分得很精細。',
    ],'決賽桌大盲推到 4bb 減平跟的獎金 EV',
    players(king,edge),
    '每次只比這手牌推和跟。對手面對 4bb 全跟，可以從下一組 CO 和 BTN 拿 K8o 的決定核對。',ev),
    step('更弱的牌，連要不要跟都得分開看',[
      '86o 面對 CO 平跟比棄牌多約 0.013，面對 BTN 少約 0.016。這手對 CO 全跟，對 BTN 全棄。Q4o 則反過來，對 CO 棄牌，對 BTN 約 96% 跟。',
      '所以遇到 BTN 偷盲，不能直接把對 CO 會跟的牌全部留下，再多推幾手。先看對手在這個尺寸把哪些牌換進來，你的踢腳和看翻牌的機會都可能改變。',
    ],'遇到 2bb 開池，86o 和 Q4o 平跟減棄牌的獎金 EV',
    players(['86o','Q4o'],callEV),
    '這兩手在兩次決定都沒有推。現在只看多投 1bb 有沒有比棄牌好。',ev),
  ],
  transfer:'換成 K9s，是否只因為能做同花，就應該兩次都把 4bb 推進去？',
  resolution:'仍是對 CO 全跟、對 BTN 全推。K9s 對 CO 推比跟少約 0.022，對 BTN 多約 0.006。辨認對手哪些 Kx 用這個尺寸，比背哪一張同花 K 能推更有用。',
  rule:'價格和自己的籌碼一樣，先把開池者換掉，重數踢腳比較小和比較大的牌。最後比較推和平跟，確認頻率改變到底值多少。',
});

const pocket=['88','99','TT','JJ'];
const large=['TT','JJ','QQ','KK','AA'];
const greater=h=>[...ranks.slice(0,ranks.indexOf(h[0]))].map(k=>k+k);

export const coverNine=answer('cover-nine','9s9d',17531,[deep,btn],'BB-BTN','call',
['16bb','4bb','12bb','3bet','88','TT','JJ','QQ','KK','AA'],{
  title:'大盲有 16bb，22 到 88 都推，99 突然只跟，TT 又推',
  intro:'千人賽剩最後八人。4bb 短碼已在 CO 棄牌。BTN 有 12bb，開到 2bb，小盲棄牌。你在大盲有 16bb，拿 9♠️9🔷。如果你推到 12bb，BTN 跟輸就出局。',
  question:'小對子可以推，TT 和 JJ 也推，為什麼中間的 99 反而只跟？',
  feedback:'先看兩張 9 擋了哪些開池牌。BTN 沒有用 99 或更小的對子開到 2bb，卻放進約三十組帶 9 的不同花牌。再看實際 EV，99 加到 4bb 和推到 12bb 都不如跟。',
  sections:[
    step('還是 BTN 開到 2bb，大盲從 4bb 換成 16bb',[
      '原桌從 UTG 到大盲是 50、18、22、24、16、12、14、4bb。新桌換成 24、18、22、50、4、12、14、16bb。除了 CO 和大盲換座，UTG 和 HJ 也對調。兩次 BTN 都拿 12bb 開到 2bb。',
      '你兩次都只要再跟 1bb，底池就有 5.5bb。原桌跟注後只能再打 2bb。新桌跟注後，你還有 14bb，BTN 剩 10bb。你要推到 12bb 才能讓他打光。若他跟，你輸了還剩 4bb。',
    ],'BTN 開到 2bb，大盲棄牌、跟注與推滿有效籌碼的比例',
    menu(button,stacks),
    '16bb 大盲另外約 7.72% 加到 4bb，兩家都還有後手。原桌的大盲加到 4bb 就已經全下。','%',actionColors),
    step('先把 99 前後幾手攤開',[
      '4bb 大盲拿 22 約 1% 推、33 卻約 93% 推。看 88 幾乎只跟，99 約 65% 推，TT 每次推。手上有 16bb 時，22 一路到 88 每次都推到 12bb，99 每次都跟，TT 又回到每次都推。',
      '這兩桌你推完以後，對手補跟的價格不同。4bb 那桌你推，BTN 要補 2bb 爭 9.5bb。16bb 那桌你推，BTN 得再補 10bb 爭 25.5bb。這次他自己也有出局風險。',
    ],'大盲拿這五手口袋對，有多常推到有效籌碼？',
    choose(button,stacks,['22','33','88','99','TT'],push),
    '原桌推到 4bb。新桌推到 12bb，大盲還留著 4bb。','%','jam'),
    step('16bb 那桌，BTN 拿幾組帶 9 的牌開到 2bb？',[
      'BTN 用 K9o 十二組、Q9o 約九組、J9o 約七組、T9o 約兩組，合計約 30.34 組開到 2bb。其他帶 9 的牌在這個尺寸裡都沒有，連 99 也是零。',
      '你拿 99，每種原本十二組的不同花牌只剩六組可用。乘回 BTN 開到 2bb 的比例，這四手合計只剩約 15.17 組。你拿 88，這四手一組都沒擋。',
    ],'還沒扣大盲底牌，BTN 把哪些帶 9 的牌開到 2bb？',
    ()=>byHand(['K9o','Q9o','J9o','T9o','99','98s'],h=>handCombos(nodes[deep].parent,h,'R2')),
    '這一桌的 BTN 拿 99 都選推到 12bb。這裡只分析你已經看到他開到 2bb 的情形。',combos,'raise'),
    step('擋掉十五組帶 9 的牌，整段範圍卻沒有少十五組',[
      '你拿 88，BTN 開到 2bb 的牌還有約 151.53 組。換成 99，剩約 146.11 組，兩者只差約 5.42 組。剛才擋掉的明明是十五組，為什麼只少五組多？',
      '你拿 88 時，對手的 K8o、T8o 等牌已經先被扣過。換成 99，這些帶 8 的牌就回來了。要比較兩手牌，不能只看新擋住什麼，也得記得先前擋住的牌現在能發給對手了。',
    ],'扣掉大盲手上的口袋對，BTN 開到 2bb 各剩多少組？',
    ()=>byHand(pocket,h=>weight(deep,h)),
    '四列的對手原本都從約 161.28 組開始。分別扣掉你手上的牌，沒有再推算其餘六家的棄牌。',combos),
    step('拿 99，正好沒擋住任何更大的對子',[
      '拿 88 或 99 時，BTN 開到 2bb 的口袋對都是 TT 以上，合計約 27.16 組。對著 88，除以約 151.53 組，占 17.92%。對著 99，除以約 146.11 組，占 18.59%。',
      '你換成 TT，對手要拿 JJ 以上才有更大的對子。在他的開池範圍裡，這些牌只占約 15.71%。這是對手牌分布的一個差別，不能只靠這一項斷定 99 一定不適合推。',
    ],'BTN 已經開到 2bb，他的口袋對比大盲大的機會',
    ()=>byHand(pocket,h=>shareOf(offered(deep,h),greater(h))),
    '拿 TT 時，對方仍可拿剩下兩張 T。這次只算比你大的對子，沒有把同點數算進去。','%'),
    step('回到自己的選擇，99 平跟多留下多少價值？',[
      '16bb 大盲拿 88 推比跟多約 0.041，99 推反而少約 0.035。再往上 TT、JJ 推分別多約 0.033 和 0.052。原解的差額確實在 99 這裡變了方向。',
      '拿 99 平跟只花 1bb，保留翻牌後的選擇。推到 12bb，若被跟，贏能讓 BTN 出局，輸卻會從 16bb 掉到 4bb，和 CO 一樣短。回頭看 BTN 的決定，剛才那四種帶 9 的牌遇到 12bb 全部棄牌。下一組換你坐 BTN 拿 T9o，再算 99 擋掉多少棄牌。',
    ],'16bb 大盲推到 12bb 減平跟的獎金 EV',
    ()=>byHand(['22',...pocket],h=>edge(deep,h)),
    '99 加到 4bb 也比平跟少約 0.073。這手有兩種加注可以選，兩種都不如跟。',ev),
    step('真正的大對子又換了一種加注方式',[
      '新桌的 QQ 約七成加到 4bb，剩下三成推到 12bb。KK 和 AA 全部加到 4bb。這次你只多投 3bb。對手若補 2bb，兩人爭 9.5bb，BTN 還有 8bb。',
      '這和原桌有個容易搞混的地方。兩桌都是大盲加到 4bb，BTN 都有機會再補 2bb 爭 9.5bb。原桌大盲已經全下，新桌兩人卻都能繼續加注。',
    ],'16bb 大盲拿 TT 以上，加到 4bb 的比例',
    ()=>byHand(large,h=>rate(deep,'R4',h)),
    '這次 4bb 只是一個較小的 3bet。要讓 BTN 打光，必須推到 12bb。','%','raise'),
    step('兩種加注的差距從 QQ 開始換邊',[
      'TT、JJ 推到 12bb 都比加到 4bb 好。到了 QQ，兩者差約 0.0002，已經難分高下。KK 推比加到 4bb 少約 0.038，AA 差距拉到約 0.272。',
      '實戰先把 AA 跟兩張中小對子分開想。小對子常願意推到 12bb，拿 AA 卻更希望留著下一次加注的空間。至於 99，還得記得那個只要 1bb 的跟注選項。',
    ],'大盲推到 12bb 減加到 4bb 的獎金 EV',
    ()=>byHand(large,h=>gap(deep,h,'R12','R4')),
    '跟上一張加注比例一起看。QQ 即使常用 4bb，兩種加注的 EV 也接近打平。',ev),
  ],
  transfer:'原桌 4bb 大盲用 99 約 65% 推，是否要把新桌改成平跟的原因全歸給擋住 K9o？',
  resolution:'不能。兩桌對手開到 2bb 的牌不同，推牌價格、誰有出局風險也不同。原桌拿 99，推和平跟只差約 0.00004 個獎金 EV 單位，頻率本來就容易變動。',
  rule:'比較兩手相鄰的口袋對，記得把不再擋住的牌加回去。看到同樣加到 4bb，也要先看這次還有沒有後手。',
});
