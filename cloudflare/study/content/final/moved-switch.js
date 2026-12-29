import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {shareOf} from '../core/defence-ranges.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,points,premium,ev} from './seat-evidence.js';
import {answer,calls,choose,offered,openCode,share,subtotal,weight} from './moved-reply-evidence.js';

const co='ft-17530-CO-BB-R14',swap='ft-17531-CO-BB-R4';
const eleven='ft-17530-BTN-BB-R11',rare='ft-17530-BTN-BB-R12',twelve='ft-17531-BTN-BB-R12';
const chip=['br-as20-CO-R14-F-F','ft-7965-CO-BB-RAI'];
const tables=[17530,17531];
const labels=['大盲 4bb','大盲 16bb'];
const parent=id=>nodes[id].parent;
const entries=(id,h)=>handCombos(parent(id),h,openCode(id));
const pressure=(pos,name)=>()=>[[7,pos,'大盲對 '+name],[pos,7,name+' 對大盲']].flatMap(([a,b,seat])=>
  tables.map((t,i)=>[(i?'第二桌 ':'第一桌 ')+seat,premium(t,a,b)]));
const bothCO=[chip[0],co,chip[1],swap];
const each=['4bb 籌碼','4bb 決賽桌','16bb 籌碼','16bb 決賽桌'];
const cutoff=(hands,read)=>choose([co,swap],labels,hands,read);
const marginal=['54s','65s','T5s','K2o'];

export const switchFour=answer('switch-four','5s4s',17531,[swap,...bothCO],'BB-CO-jam','call',
['16bb','4bb','14bb','跟注全下','Chip EV','65s','T5s','K2o'],{
  title:'4bb 在 CO 還是大盲？兩次都補 3bb 爭 9.5bb，54s 卻只跟一次',
  intro:'千人賽決賽桌剩八人，CO 推滿 4bb，BTN 和小盲都棄牌。你在大盲有 16bb，拿 5♠️4♠️。就算跟輸，還有 12bb。另一桌除了你和 CO 的碼量對調，UTG 跟 HJ 也互換了碼量。這次你只剩 4bb，跟輸就出局。',
  question:'兩次都能靠 3bb 跟注爭 9.5bb。哪一次大盲可以拿 54s 跟？',
  feedback:'大盲有 16bb 時可以跟。自己只剩 4bb 時，跟注同樣只要補 3bb，卻每次都棄牌。這兩桌的風險和 CO 拿來推的牌都換了。',
  sections:[
    step('先從 4bb 坐在大盲的那一桌說起',[
      '第一桌從 UTG 到 BB 有 50、18、22、24、16、12、14、4bb。CO 有 16bb，後面最多只有小盲的 14bb。他推到 14bb 就能讓三家都打光。決賽桌約 11% 這麼打，另外約 20% 開到 2bb。',
      '第二桌是 24、18、22、50、4、12、14、16bb。CO 和大盲互換，前面 50bb 和 24bb 的座位也對調。這次 CO 只能在推 4bb 和棄牌裡選，約 33% 推。兩桌各自找一張同碼量的籌碼解對照。',
    ],'輪到 CO 還沒人入池，推到有效籌碼的比例',
    ()=>bothCO.map((id,i)=>[each[i],rate(parent(id),openCode(id))]),
    '左邊數字是大盲籌碼。大盲 4bb 時，CO 推到 14bb。大盲 16bb 時，CO 推自己的 4bb。','%','jam'),
    step('第一桌推到 14bb，最後有 10bb 要退回去',[
      'BTN 和小盲都棄牌。第一桌你跟完只有 4bb，CO 多放的 10bb 沒人跟得起，退回給他。第二桌 CO 剛好只有 4bb。兩次都是雙方各投 4bb，加上小盲 0.5bb 和前注 1bb，共 9.5bb。',
      '你原本已投 1bb，跟注只要再補 3bb。只看籌碼，打平需要約 31.58% 權益。第一桌決賽桌跟約 39%，第二桌跟約 53%。各自改成 Chip EV，兩次都跟超過四分之三。',
    ],'兩次都是補 3bb，大盲面對 CO 全下的整體跟注率',
    ()=>bothCO.map((id,i)=>[each[i],calls(id)]),
    '大盲 4bb 時跟輸出局。大盲 16bb 時跟輸留 12bb，跟贏能讓 CO 出局。','%','call'),
    step('第二桌的全下有更多弱牌，也有全部大對子',[
      '第一桌 CO 拿 AA、KK、AKo 都不推到 14bb，這些牌拿去開到 2bb。第二桌這三手都直接推滿。你面對短碼推牌，不能先把他最強的牌刪掉。',
      'CO 的全下範圍從第一桌約 140 組，擴大到第二桌約 438 組。KTo 在第一桌完全沒推，第二桌十二組都推。88 原本推約三組，第二桌也六組全推。',
    ],'決賽桌的 CO 推進來哪些牌？先看五手的組數',
    cutoff(['AA','KK','AKo','KTo','88'],entries),
    '還沒扣大盲的兩張牌。兩桌 CO 可選的開池尺寸也不同。',combos,'jam'),
    step('同樣兩疊籌碼對打，大盲的風險卻換邊',[
      '第一桌你只有 4bb。現在棄牌留 3bb，跟輸立刻第八名。第二桌你拿 16bb，棄牌留 15bb，跟輸還有 12bb，至少不會在這手出局。',
      '用起手籌碼做等額對賭，不先放盲注和前注。因為獎金而需要比五成再多的勝率，叫風險溢價。大盲對 CO 從約 5.10% 降到 2.41%，CO 對大盲剛好反過來。',
    ],'兩張決賽桌，分別從大盲和 CO 看對方的風險溢價',
    pressure(4,'CO'),
    '比較壓力要看座位方向。已經付了大盲的跟注門檻，不能把這些數字直接加在 31.58% 上。',points),
    step('拿 54s，兩次單挑的牌力只差一點點',[
      '扣掉 5♠️4♠️，第一桌 CO 剩約 132 組，第二桌約 422 組。你對這兩批牌的單挑權益約為 37.22% 和 37.69%。相差不到 0.5%，兩次都高過剛才的籌碼門檻。',
      '換成 65s 或 T5s，第二桌的單挑權益反而略低。這兩手到了第二桌也都更常跟。這兩桌的跟注頻率和單挑權益，變化方向剛好相反。',
    ],'決賽桌大盲的四手牌，對 CO 全下範圍的單挑權益',
    cutoff(marginal,share),
    '只看這兩家底牌，平手各分一半。沒有重建其餘六家的棄牌，也沒計入獎金。','%'),
    step('換座後，連 K2o 都能跟',[
      '第一桌 54s、T5s、K2o 都棄，65s 約三成跟。第二桌只有 T5s 留下一點棄牌，另外三手都全跟。',
      'K2o 在第二桌仍怕踢腳更大的 K。只看兩家攤牌，估計權益也不到 35%。但你只要再補 3bb，跟輸也保得住 12bb。看看原解跟和棄到底差多少。',
    ],'決賽桌大盲拿這四手，面對 CO 全下會跟多少？',
    cutoff(marginal,calls),
    '第二桌 T5s 約 92% 跟。確認它的位置，還要和棄牌的價值比一次。','%','call'),
    step('只算籌碼的四手牌，兩次都跟',[
      '各自回到同碼量的 Chip EV。54s 兩次跟注都比棄牌多約 0.45bb，65s 約多半個大盲。兩桌本來都能拿這些同花連張跟。',
      'K2o 則從第一桌跟注多約 0.22bb，變成第二桌多約 0.79bb。第二桌的籌碼解裡，CO 約 49% 推，比決賽桌的 33% 還多，不能用同一批全下牌去驗算。',
    ],'Chip EV 大盲跟注減棄牌，多幾個大盲？',
    choose(chip,labels,marginal,callEV),
    '這兩列用各自的籌碼解，原解單位是 bb。','bb'),
    step('決賽桌拿 K2o 跟，第二桌其實只多一點點',[
      '第一桌 K2o 跟注獎金 EV 少約 0.250，54s 少約 0.070。第二桌 54s 跟注多約 0.049，K2o 卻只多約 0.004。T5s 的差額更接近零。',
      '同樣是每次跟，第二桌 54s 的優勢比 K2o 大得多。只想先記一件事，就記得第一桌拿 K2o 跟輸會出局，這裡付錯 3bb 的代價更明顯。',
    ],'決賽桌大盲跟注減棄牌的獎金 EV',
    cutoff(marginal,callEV),
    '65s 在第一桌和 T5s 在第二桌都靠近打平。混合比例可能隨求解精度變動。',ev),
  ],
  transfer:'大盲 16bb 這桌，直接把同花的 54s 換成 54o，還要補 3bb 嗎？',
  resolution:'54o 棄牌。跟注比棄牌少約 0.088 個獎金 EV 單位。跟輸不會立刻出局，仍有許多手牌不適合付這 3bb。',
  rule:'先把沒人能跟的籌碼退回，再算自己要補多少。兩次價格相同，還要分清哪一方有出局風險，以及開池者是不是只能全下或棄牌。',
});

const high=[co,eleven,rare],moves=['CO 14bb','BTN 11bb','BTN 12bb'];
const trouble=[...'AKQJT'].flatMap(r=>['9','8'].flatMap(k=>[r+k+'s',r+k+'o']));
const connect=['98o','98s','K2s'];
const border=['K4o','Q3s','54s'];
const common=(hands,read)=>choose(high,moves,hands,read);
const late=(hands,read)=>choose(high.slice(1),moves.slice(1),hands,read);
export const switchEight=answer('switch-eight','9s8d',17530,[eleven,...high],'BB-BTN','call',
['4bb','11bb','12bb','14bb','短碼','跟注全下','98s','K2s','54s'],{
  title:'大盲剩 4bb，98o 能跟 CO 開到 14bb，遇到 BTN 開到 11bb 卻幾乎都棄牌？',
  intro:'千人賽八人決賽桌。BTN 有 12bb，只開到 11bb。小盲棄牌，你在大盲只有 4bb，拿 9♠️8🔷。只要跟，對手就能先收回超過你籌碼的 7bb。',
  question:'同一桌若換成 CO 推到 14bb，BTN 和小盲都棄，價格有變嗎？哪一次更想拿 98o 跟？',
  feedback:'兩次都是補 3bb 爭 9.5bb。98o 對 CO 每次都跟，對 BTN 開 11bb 只跟約 0.04%。如果只看兩家的整體跟注率，會猜反。',
  sections:[
    step('對 CO、對 BTN，都只有 4bb 能配對',[
      '這桌從 UTG 到 BB 是 50、18、22、24、16、12、14、4bb。CO 推到 14bb，BTN 和小盲都棄，退回 CO 10bb。BTN 開到 11bb，退回 BTN 7bb。就算他把最後 1bb 也推進來，也只是多退 1bb。',
      '三次補 3bb，開池者和你各出 4bb，加上小盲 0.5bb 與前注 1bb，底池都是 9.5bb。大盲對 CO 整體跟約 39%，遇到 BTN 的 11bb 或 12bb 都跟約 45%。',
    ],'小盲棄牌後，4bb 大盲面對三種尺寸各有多常跟？',
    ()=>high.map((id,i)=>[moves[i],calls(id)]),
    '只有前面的玩家還在時，11bb 和 12bb 才可能讓 BTN 多輸那 1bb。現在你跟注就直接攤牌。','%','call'),
    step('BTN 推滿 12bb 這條線，一百萬次只遇到二十次',[
      '先把開池者選這個動作的頻率放大。假設一百萬次都棄到 BTN，約有 217,003 次他開到 11bb，直接推 12bb 卻只有約二十次。後者只有 0.002%，以百分比顯示，四捨五入到小數點後兩位會看起來像零。',
      '把 BTN 每手推到 12bb 的比例乘上可用組數，合計約 0.0266 組。開到 11bb 卻有約 288 組。先用比較常遇到的 CO 14bb 和 BTN 11bb 來解釋 98o，最後再回來看這條極少用的線。',
    ],'各自一百萬次棄牌到開池者，有幾次看到這個尺寸？',
    ()=>high.map((id,i)=>[moves[i],Math.round(1e6*nodes[parent(id)].actions.find(a=>a.code===openCode(id)).freq)]),
    'CO 的分母是棄到 CO，BTN 的分母是棄到 BTN，沒有要求你剛好拿到 98o。',' 次',['jam','raise','jam']),
    step('你拿 98o，誰有更多 A9 和 A8？',[
      '對手拿 A9 或 A8，跟你各自配中同樣的一對時，你要小心他的 A 踢腳。扣掉你的 9♠️8🔷，CO 推到 14bb 的 A9o 約 4.66 組，A8o 沒有。BTN 開到 11bb 的 A9o 和 A8o 卻各有約九組。',
      '再把所有共用 9 或 8、另一張是 T 以上的非對子算進來。CO 約 13.67 組，BTN 約 37.66 組。光看組數還不夠，BTN 開到 11bb 的所有牌本來就多一倍左右。',
    ],'大盲拿 98o，共用點數而踢腳更大的牌占了幾組？',
    choose(high.slice(0,2),moves.slice(0,2),['較大踢腳','全部'],(id,h)=>h==='全部'?weight(id,'98o'):subtotal(id,'98o',trouble)),
    '包括同花和不同花，不含對子。最後兩列是扣掉大盲底牌後，這兩個尺寸各自的全部組數。',combos),
    step('換成比例，BTN 這一批仍然比較常壓住你',[
      '對 CO，剛才的較大踢腳約占 10.19%。對 BTN 的 11bb 約占 13.91%。BTN 願意用較多牌開到 11bb，並沒有讓每一手大盲都更好跟。',
      '對上 BTN 的 12bb，類似的牌只剩約 0.003 組，分母也只剩約 0.0253 組。兩個很小的數字一除，得到約 11.86%。只要少數手牌的低頻動作變一點，比例就可能跟著變。',
    ],'扣掉大盲的 98o，對手共用點數且踢腳較大的牌占多少？',
    common(['98o'],id=>shareOf(offered(id,'98o'),trouble)),
    '12bb 那列按尚未四捨五入的組數計算。不要從 11.86% 推論實戰常推滿的人也照這個比例選牌。','%'),
    step('98o 的權益稍降，K2s 的方向相反',[
      '以對手選這個尺寸的牌估算單挑，98o 對 CO 約有 38.89% 權益，對 BTN 開 11bb 約 38.22%。同花 98s 也略降，但兩次都超過四成。',
      '換成 K2s，面對 CO 約有 36.45%，面對 BTN 開 11bb 卻約有 39.24%。這手更怕對手帶 A 或拿著口袋對。扣掉 K2s，CO 這兩類牌分別占約 50% 和 25%，BTN 則約 46% 和 16%。',
    ],'同一位 4bb 大盲，三手牌各自對開池範圍的單挑權益',
    common(connect,share),
    '帶 A 的比例不含 AA，AA 算進口袋對。單挑權益平手各分一半，沒重算其他六家的棄牌。','%'),
    step('K2s 更願意跟 BTN，98o 更願意跟 CO',[
      '大盲拿 K2s，CO 推 14bb 每次都棄，對 BTN 的兩種尺寸都跟。拿 98o 剛好反過來。對 CO 每次跟，對 BTN 的 11bb 幾乎全棄。換成 98s 則三次全跟。',
      '兩手牌要冒的風險一樣。跟輸就出局，現在棄牌留 3bb。不同之處在於對手用什麼牌來打這個底池，以及你對著這批牌能拿走多少。',
    ],'決賽桌大盲拿 98o、98s 和 K2s 的跟注比例',
    common(connect,calls),
    'BTN 開到 11bb 時，98o 跟注只有 0.04%。下一張要看，這麼少跟是不是因為跟注特別吃虧。','%','call'),
    step('98o 兩次跟注的差額都很小',[
      '98o 跟 CO 比棄牌多約 0.014 個獎金 EV 單位，跟 BTN 開 11bb 少約 0.004。兩手看起來一個全跟、一個幾乎全棄，實際都接近打平。98s 則兩次跟注都多約 0.19。',
      'K2s 跟 CO 少約 0.043，跟 BTN 開 11bb 多約 0.129。若把這兩家的大額開池都當成同一個範圍，這手就可能付出更明顯的代價。',
    ],'跟注比棄牌多多少獎金 EV？',
    common(connect,callEV),
    '只比較同一列的兩個選項。直接推滿 12bb 的數字仍要搭配它極低的使用率看。',ev),
    step('兩次都跟約 45%，裡面的手牌一樣嗎？',[
      '只留 BTN 的 11bb 和 12bb。大盲拿 Q3s 跟前者約 44%，跟後者約 17%。換成 54s，反而從約 16% 升到約 60%。就算兩次整體跟注率幾乎一樣，每一手也未必一樣。',
      'K4o 也從約 83% 跟降到約 67%。如果只看這兩個比例，很容易以為兩次跟注都比棄牌好。直接查原解每手兩個動作的 EV，就會發現有些地方不能照單全收。',
    ],'面對 BTN 開到 11bb 或推滿 12bb，三手邊緣牌的跟注率',
    late(border,calls),
    '這裡的 12bb 是 BTN 真正推滿。兩列大盲都只跟自己剩下的 3bb。','%','call'),
    step('遇到低頻動作，別把混合比例當成精準指令',[
      'K4o 跟 11bb 只多約 0.003，跟 12bb 反而少約 0.019。Q3s 跟 12bb 也少約 0.037。即使原解部分跟注，仍可能看到跟注的 EV 低於棄牌。',
      '開到 12bb 的牌太少，逐手頻率的保留位數、求解精度都可能影響這種比較。無法只靠這張表區分各因素的影響。實戰若對手常推滿，先想他是否把這裡原本開到 11bb 的牌一起推了。',
    ],'BTN 兩個尺寸，大盲跟注減棄牌的獎金 EV',
    late(border,callEV),
    '這桌更值得先練的是常遇到的 11bb。別為了罕見的 12bb，把 K4o 的跟注比例背到小數點後。',ev),
  ],
  transfer:'對手從 11bb 改推 12bb，你只剩 4bb。你的 98o 要因為多這 1bb，改算不同的跟注價格嗎？',
  resolution:'價格沒變。你只補 3bb 爭 9.5bb。真正需要重估的是對手拿來推滿的牌，尤其這一桌的 12bb 本來極少出現。',
  rule:'先扣掉無人跟得起的籌碼。即使價格相同，也要看開池者選了哪些牌，還有這個尺寸究竟多常出現。',
});

const buttons=[eleven,twelve];
const highKing=['KJo','KJs','KQo','KQs'];
const thin=['55','66','A6s','A7s','A7o','A8o'];
const rivals=(hands,read)=>choose(buttons,labels,hands,read);
const kings=h=>[...(h[1]==='J'?['AK','KQ','AJ']:['AK','AQ'])].flatMap(a=>[a+'o',a+'s']);

export const switchJack=answer('switch-jack','KhJh',17531,[twelve,eleven],'BB-BTN-jam','call',
['4bb','11bb','12bb','16bb','跟注全下','KQo','KQs','66','A7s'],{
  title:'大盲有 16bb，BTN 推 12bb，KJs 有時跟，KQo 卻每次都棄',
  intro:'千人賽決賽桌八人。CO 只剩 4bb，已經棄牌。BTN 推滿 12bb，小盲棄牌，你在大盲有 16bb，拿 K❤️J❤️。這一手跟輸就只剩 4bb。',
  question:'把 J❤️ 換成 Q♠️，踢腳提高一級。KQo 會比 KJs 更常跟嗎？',
  feedback:'KJs 約 68% 跟，KQo 卻全棄。這兩手都很靠近打平。先回到 4bb 在大盲的那張桌子，看同樣的 BTN 12bb 有什麼不同。',
  sections:[
    step('第一桌大盲跟輸出局，第二桌大盲面對的壓力反而更高',[
      '第一桌從 UTG 到大盲是 50、18、22、24、16、12、14、4bb。BTN 開到 11bb，小盲棄牌，你補 3bb 爭 9.5bb，打平要約 31.58%。第二桌是 24、18、22、50、4、12、14、16bb。BTN 推滿 12bb，你補 11bb 爭 25.5bb，打平要約 43.14%。',
      '先不放盲注和前注，只看起手籌碼等額對賭，因為名次獎金而需要多出的勝率叫風險溢價。從大盲看 BTN，第一桌約 4.57%，第二桌約 8.55%。你雖能淘汰 BTN，跟輸會從 16bb 掉到和最短的 CO 一樣多。',
    ],'兩桌決賽桌的風險溢價，分開看大盲和 BTN',
    pressure(5,'BTN'),
    '第一桌大盲 4bb，第二桌大盲 16bb。風險溢價用來比較壓力，不能直接加進這次跟注的籌碼門檻。',points),
    step('BTN 從開到 11bb 換成推滿 12bb，AQo 和 AKo 並不同步',[
      'BTN 第一桌約 22% 開到 11bb，第二桌約 25% 推到 12bb。第一桌的 11bb 裡約有兩組 AQo、三組半 AKo。第二桌直接推的 AQo 十二組全在，AKo 卻只約一組半。',
      '再看 99 和 TT。第一桌只有約四組 99、沒有 TT，第二桌卻有六組 99 和近三組 TT。兩桌都遇到 BTN 下重注，還得先看他在每個尺寸裡放了什麼。',
    ],'尚未扣大盲底牌，第一桌 BTN 開 11bb 和第二桌推 12bb 的組數',
    rivals(['AQo','AKo','99','TT'],entries),
    '第一桌 BTN 有意留著 1bb 的選項。第二桌他直接打光。',' 組',['raise','jam','raise','jam','raise','jam','raise','jam']),
    step('KQo 比 KJs 少碰到更大的踢腳',[
      '你拿 KJs，對手拿 AK 或 KQ，兩人只中一對 K 時你吃虧。對手拿 AJ，兩人只中一對 J 時也是。第二桌扣掉你手上的牌，這三類約有 22.14 組。',
      '拿 KQo，對手要用更大的踢腳壓住你，得拿 AK 或 AQ。第二桌只剩約 10.14 組。換成 KQs，能遇到的 AK、AQ 組數相同。只看這幾手，KQo 似乎比 KJs 好跟。',
    ],'大盲拿這三手，BTN 有幾組非對子跟你共用點數又有更大踢腳？',
    rivals(['KJs','KQo','KQs'],(id,h)=>subtotal(id,h,kings(h))),
    '第一桌針對 11bb，第二桌針對 12bb。沒有把口袋對算進這批牌。',combos),
    step('把同花和其他牌算回來，兩手都在五成一附近',[
      '現在把 BTN 所有開到這個尺寸的手牌都放回來。第一桌 KJs 約 51.03% 權益，KQo 約 51.18%。第二桌 KJs 約 51.93%，KQo 約 51.51%。雖然 KJs 更常碰到大踢腳，多一種做同花的機會也有價值。',
      '再看 KQs，第二桌估計權益約 53.96%。拿同樣的 K 和 Q，較大踢腳的對手牌組數完全一樣，手上兩張牌是不是同花仍會改變攤牌結果。',
    ],'大盲四種 Kx 對 BTN 大額開池的單挑權益',
    rivals(highKing,share),
    '平手各分一半。這個估算只扣大盲底牌，沒有重建其他人的棄牌，差距不到 1% 時，不能只靠這個估計決定跟不跟。','%'),
    step('第一桌四手全跟，第二桌只剩一手全跟',[
      '第一桌你只剩 4bb，對 BTN 開 11bb，KJo、KJs、KQo、KQs 全跟。第二桌要多放 11bb，KJo 和 KQo 全棄。KJs 約 68% 跟，KQs 每次跟。',
      '兩桌的 BTN 都是 12bb。第一桌你棄牌留 3bb，第二桌可以保住 15bb。即使跟輸還能繼續打，為了這一手從 15bb 掉到 4bb，仍是一筆很大的代價。',
    ],'面對 BTN 的 11bb 或 12bb，大盲拿四手 Kx 各跟多少？',
    rivals(highKing,calls),
    '第一桌 BTN 真正推到 12bb 極少見。第一桌看的是他較常用的 11bb。','%','call'),
    step('KJs 約七成跟，實際和棄牌幾乎打平',[
      '第二桌 KJs 跟注比棄牌少約 0.002 個獎金 EV 單位。雖然它仍有約七成跟，差距小到可能受求解精度影響。KQo 跟注少約 0.022，也不是很大的差別。',
      '比較值得先分清楚的是 KJo 和 KQs。第二桌 KJo 跟注少約 0.252，KQs 卻多約 0.212。把 KJ 和 KQ 統一處理，最容易在這兩手把代價放大。',
    ],'兩桌各自的跟注減棄牌，換成獎金 EV 看',
    rivals(highKing,callEV),
    '沒有把兩桌 EV 相減。只在同一手、同一桌比較跟和棄。',ev),
    step('第二桌往旁邊找，66、A7s、A8o 才能跟',[
      '留在大盲 16bb 這桌。拿口袋對，55 每次棄，66 每次跟。拿同花 A，A6s 棄、A7s 跟。換成不同花，A7o 棄、A8o 跟。',
      '你若只記得 A7，就很容易在不同花那十二組多跟。再看每手的獎金 EV，哪一張踢腳最值得小心？',
    ],'BTN 推滿 12bb，16bb 大盲對三組相鄰手牌的跟注率',
    ()=>byHand(thin,h=>calls(twelve,h)),
    '每兩列只換一個點數。三個邊界都是這張八人決賽桌的結果。','%','call'),
    step('A7o 和 A7s 之間，別漏了同花的差別',[
      'A7o 跟注比棄牌少約 0.195，A7s 反而多約 0.067。A8o 跟注多約 0.066，和 A7s 很接近。這桌若把 A7o 也當成能跟，代價比把 KJs 棄掉更明顯。',
      '55 跟注少約 0.119，66 多約 0.052。你可以先用這三組找大概的起點。回到另一場比賽，如果再沒有 4bb 短碼，或 BTN 換了開池方式，就得重新估計。',
    ],'16bb 大盲面對 BTN 全下，跟注減棄牌的獎金 EV',
    ()=>byHand(thin,h=>callEV(twelve,h)),
    '這六手的跟注率都很明確，選錯一次的代價卻不相同。',ev),
  ],
  transfer:'如果 KJs 願意部分跟注，能不能直接把十二組 KJo 也加進跟注？',
  resolution:'不行。第二桌 KJs 和棄牌接近打平，KJo 跟注卻少約 0.252。踢腳點數一樣，能不能用兩張底牌做同花仍很重要。',
  rule:'先把自己的碼量和賠率算對，再拿相同點數、不同花色的手比較。不要把一手接近打平的混合跟注，擴大成所有同點數的牌都跟。',
});
