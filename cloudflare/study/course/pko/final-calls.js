import {articleById} from '../../catalog.js';
import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const btn=['f17250-BTN','f17581-BTN'];
const bb=['ft-17581-BTN-BB-R2','ft-17581-BTN-BB-R18'];
const sb=['ft-17581-BTN-SB-R2','ft-17581-BTN-SB-R18'];
const calls=['return-17581-BTN-R2-R13-F','return-17581-BTN-R2-F-R18'];
const both='return-17581-BTN-R2-R13-R18';
const sizes=['開到 2bb','推 18bb'];

export const blindCalling={
  nodeIds:['ft-17581-BTN-BB-R2'],focus:'A8o',holding:'Ah8c',
  id:'covered-final-eight-ace',unit,sources:['covered-final-ten-king','covered-final-button-kings','covered-final-blind-isolation'],
  title:'決賽桌 BTN 能淘汰兩盲，為什麼有些牌能跟 18bb 全下，卻不想自己先推？',
  intro:'千人 PKO 剩最後八人，BTN 有 26bb，SB 13bb，BB 18bb。你在 BB 拿 A❤️8☘️。如果 BTN 開到 2bb、SB 棄牌，你只會跟。如果 BTN 直接推到 18bb、SB 棄牌，你還是每次跟。既然願意跟注全下，為什麼不乾脆自己先推？',
  sections:[
    {title:'先把 BTN 的兩個範圍拆開',paragraphs:[
      '前五家都棄牌。BTN 約 43% 開到 2bb，另外約 7% 直接推到 18bb。一般賽直接推的比例原本約 20%。只看全下率，會覺得 PKO 的推牌應該強很多。',
      '往對角線看。BTN 拿 44 每次推，55、66、88、99 卻每次只開到 2bb。不同花的 A8o 和 A9o 也是每次開到 2bb，A5o 反而有八成直接推。JTs 每次推，KTs 只有約 27% 直接推。',
      '這些組合對 BB 的 A8o 很重要。BTN 直接推，你可以碰到一批踢腳比你小的 Ax。開到 2bb，原本會讓你難打的 A9o 和 88、99 都還在。即使只差一個開池尺寸，面對的是不同的手牌。',
    ],range:{label:'兩盲 13bb、18bb，26bb 的 BTN 如何開池？',ids:btn,labels:['一般賽','PKO'],hand:'A5o',after:0},
    chart:evidence('covered-final-eight-ace',2,'如果 BTN 推 18bb，BB 拿三手 Ax 的估計單挑 equity','只按兩家底牌估算。PKO 的直接全下率降到約 7%，A8o 卻仍有約 55% equity。',1)},
    {title:'A8o 能跟 18bb，為什麼遇到 2bb 卻只想平跟？',paragraphs:[
      'BTN 直接推，BB 要補 17bb，最後底池 37.5bb。贏了 BTN 還有 8bb，BB 拿不到賞金。這裡 A8o 跟注比棄牌高約 0.21 獎金 EV。一般賽對上更寬的推牌範圍，估計 equity 還略高一點，跟注卻比棄牌低約 0.22。',
      '這手贏了雖然沒有賞金，但 BB 能帶著 37.5bb 繼續比賽，之後有更多機會淘汰別人。換了賽制，同一疊籌碼的獎金價值也會變。把眼前的跟注門檻和手牌 equity 算完，仍要回頭對照獎金 EV。',
      'BTN 如果只開到 2bb，BB 多了一個選擇。補 1bb 就能看 5.5bb 的底池。A8o 反推比平跟低約 0.011 獎金 EV，A9o 反而高約 0.048。要證明值得自己先推，得先贏過這個便宜的跟注。',
    ],range:{label:'SB 棄牌，BB 面對 BTN 兩種尺寸',ids:bb,labels:sizes,hand:'A8o',after:0},
    chart:evidence('covered-final-eight-ace',5,'BTN 只開到 2bb，BB 推 18bb 相對平跟的獎金 EV','這次基準是平跟。同一手 A8o 願意跟注全下，卻不想放棄平跟去推。',1)},
    {title:'換到 SB，身後還有一個人，KTs 為什麼常加到 7bb？',paragraphs:[
      'SB 自己有 13bb，後面還有一個比自己深的 BB。面對最小加注，KTs 約 95% 加到 7bb，A9o 約 97% 加到 7bb，KJs、KQs 卻幾乎每次推滿。',
      '若只有 BTN 跟 7bb，底池 16bb，SB 還有 6bb。即使沒有直接推，兩家也只剩不到四成底池可以下注。拿 KTs 推或加到 7bb 的獎金 EV 差約 0.0002，這手最值得記的是願意主動加注。',
      '若 BTN 直接推 18bb，SB 只需補到 13bb。假設 BB 棄牌，最後底池是 28bb。SB 的 KTs 約 97% 跟，但跟注比棄牌只多約 0.007。若 SB 棄牌，輪到 BB 拿 KTs，這次要補 17bb，跟注比棄牌低約 0.061。兩家都拿不到 BTN 的賞金，仍然不能照抄彼此的範圍。',
    ],range:{label:'SB 13bb 先面對 BTN，BB 還沒行動',ids:sb,labels:sizes,hand:'KTs',after:0}},
    {title:'換到 BTN，開 2bb 遇到一位盲位全下',paragraphs:[
      'KQo 只有約 26% 先開到 2bb，KTs 約 73%。這些留下來的牌，遇到 SB 推 13bb、BB 棄牌，兩手都跟。換成 SB 棄牌、BB 推 18bb，KQo 卻每次棄牌，KTs 每次跟。',
      'BTN 跟 SB 要補 11bb 爭 28bb，跟 BB 要補 16bb 爭 37.5bb。兩次都有機會拿賞金，但打輸剩 13bb 和只剩 8bb 的代價不同。只看 BB 推的範圍，KQo 估計有 45.6% equity，KTs 約 46.9%。',
      '扣掉 BTN 的底牌，KTs 讓 BB 的 TT 從六組減為三組，ATo 從十二組減到九組。KQo 則能減少 AQo。再加上 KTs 有同花潛力，這次原解 KTs 跟比棄多約 0.066 獎金 EV，KQo 卻低約 0.054。',
    ],range:{label:'BTN 先開到 2bb，兩盲只有一家全下',ids:calls,labels:['SB 推 13bb','BB 推 18bb'],hand:'KQo',after:0},
    chart:evidence('covered-final-button-kings',3,'拿 KQo 和 KTs，BB 推到 18bb 的牌各剩幾組？','只扣掉 BTN 的底牌。T 擋到 TT 和 ATo，卻也會減少一部分 JTo。',1)},
    {title:'SB 先推 13bb，BB 還要不要再推到 18bb？',paragraphs:[
      '這次回到 BB。BTN 開 2bb，SB 已經推 13bb。拿 55，對 SB 的推牌範圍估計有 50.6% equity，66 約 53.3%。BB 能拿到 SB 的賞金，但 BTN 仍能淘汰 BB。原解 55 約 38% 推，66 每次推。',
      '從 BTN 拿 77 的角度看。只有 SB 推 13bb，BTN 每次跟。只有 BB 推 18bb，也每次跟。兩盲都推，BTN 卻每次棄牌。這就是 BB 拿 66 再推的好處，能把原本會跟注 SB、而且領先自己的 77 打掉。',
      '把 BTN 的牌往上換成 88，三種情況都跟。兩盲都推時，AJs 幾乎都棄，AQo 卻每次跟。BB 再推有機會和 SB 單挑，但不能當作 BTN 一定會棄牌。',
    ],range:{label:'BTN 開到 2bb，面對一個或兩個盲位全下',ids:[...calls,both],labels:['只有 SB 推','只有 BB 推','兩盲都推'],hand:'77',after:0}},
  ],
  rule:'跟注全下只需要比棄牌好，自己反推卻還要贏過平跟和其他尺寸。先分清楚對手是哪段牌，再比較每個選項的價格。遇到兩家都全下，原本能跟的牌還要再檢查一次。',
};

const overcall='return-17581-BTN-R18-C';

export const buttonPots={
  nodeIds:['f17581-BTN'],focus:'44',holding:'4s4d',
  id:'covered-final-button-pot',unit,sources:['covered-final-overcall','covered-final-side-chance'],
  title:'兩盲都跟 18bb 全下，贏了邊池拿得到賞金嗎？',
  intro:'決賽桌 BTN 有 26bb，拿 4♠️4🔷 推到 18bb。SB 只剩 13bb，BB 有 18bb。原本 BB 的 88 願意跟，現在 SB 先跟，BB 有機會領走一筆賞金，反而不跟了。先把最後的 50bb 分成兩個池，就知道哪一段勝率才跟賞金有關。',
  sections:[
    {title:'先算誰能贏到最後 10bb',explains:['covered-final-button-pot'],paragraphs:[
      '假設兩盲都跟。SB 只有 13bb，三家各出 13bb，加上 1bb 前注，主池 40bb。BTN 和 BB 另外各放了 5bb，形成 10bb 邊池。BTN 還有 8bb 在身後。',
      '先把三家底牌固定下來。BTN 拿 4♠️4🔷，SB 拿 A♠️A❤️，BB 拿 K☘️K🔷。前四張公共牌是 6♠️2❤️9❤️T🔷。換幾張河牌看最後的籌碼，先不管三家各有多常走到這裡。',
      '河牌 Q☘️，SB 的 AA 最大，只能贏主池。BB 的 KK 輸給 AA 卻贏過 44，仍能收下 10bb 邊池。三家最後各有 8、40、10bb。兩盲都全下，這次卻沒有人出局。',
    ],potStudy:articleById.get('covered-final-button-pot').lesson.sections[4].potStudy},
    {title:'只贏一個池，也能拿賞金嗎？',paragraphs:[
      '河牌換成 K♠️，BB 做成三條 K，贏下 50bb，還能淘汰 SB。BTN 的 8bb 沒有投入，BB 拿不到 BTN 的賞金。換成 4❤️，BTN 做成三條 4，兩個池都拿，最後有 58bb，兩盲一起出局。',
      '再換一副公牌 A☘️4☘️2♠️8🔷7❤️。SB 的三條 A 贏了 40bb 主池。BTN 的三條 4 只贏 10bb 邊池，卻能淘汰 BB，拿到 BB 的賞金。因為 BB 最後的 5bb 在邊池，SB 沒有參與這個池。',
      '回頭想 BB 的決定。SB 已經跟到 13bb，BB 多了一個可以淘汰的對手，但要贏過 SB 和 BTN 才能獨拿主池。只有贏過 BTN、輸給 SB 時，BB 還能保住 10bb，卻不能拿這筆賞金。',
      '如果 BB 選擇棄牌，BTN 推到 18bb 的最後 5bb 會退還。這時 SB 贏了，也只能拿到 13 加 13、BB 留下的 1bb 和 1bb 前注，共 28bb。',
    ],chart:evidence('covered-final-button-pot',3,'兩盲都跟，50bb 分成哪兩個池？','SB 沒有投入 13bb 以上的部分。邊池只比較 BTN 和 BB。')},
    {title:'小盲跟注以後，A9o 少贏的是哪幾手牌？',paragraphs:[
      '回到未知底牌。BTN 已經推 18bb。SB 棄牌時，BB 約 14% 會跟。SB 跟到 13bb，BB 只跟約 7%。A9o、KQs 和 88 從每次跟變成每次棄，99 和 ATs 卻兩次都跟。',
      '拿大盲 A❤️9🔷，先把這兩張扣掉。BTN 的全下範圍有九組 A2s 到 A4s，另有約七組 A5o，ATo 到 AKo 一組都沒有。SB 的跟注範圍裡卻有完整三十六組 ATo 到 AKo，A5o 一組都沒有。BTN 主動推、SB 跟注，看起來都是打光，兩家選的 Ax 卻差這麼多。',
      '單獨對 BTN，A9o 估計有 57% equity，單獨對 SB 只有 41%。多出來的對手正好有一大段牌壓制自己。這也是為什麼雖然 BB 贏了有賞金，跟注反而比棄牌低約 1.17 獎金 EV。',
    ],range:{label:'BTN 已經推 18bb，BB 在兩種情況下的跟注範圍',ids:[bb[1],overcall],labels:['SB 棄牌','SB 跟 13bb'],hand:'A9o',after:0},
    chart:evidence('covered-final-overcall',3,'固定 BB 拿 A❤️9🔷，分別計算 BTN 推和 SB 跟的組合數','兩邊各自扣掉大盲底牌，用來比較範圍組成。真正三人攤牌還要排除兩家互相撞牌的組合。',1)},
    {title:'換成 88，要把兩個池分開算',paragraphs:[
      '這次把前五家棄牌的資訊也放進來，按 BTN 和 SB 能同時拿到的牌加權。假設 BB 拿 88 跟，主池估計有 35.66% equity，邊池有 61.31%。兩個池同一副牌發到底，不能當成兩次獨立抽獎。',
      '40bb 乘 35.66%，主池平均約拿回 14.26bb。10bb 乘 61.31%，邊池約拿回 6.13bb。合計約 20.39bb，現在還要補 17bb，單看籌碼確實有賺。',
      '換成 99，主池約 38.61%，邊池約 64.08%。主池多拿約 1.18bb，邊池多約 0.28bb。兩個勝率都增加接近 3%，但大部分新增的籌碼來自較大的主池。',
    ],range:{label:'回頭看兩位對手的範圍，先選 BTN 的推牌，再看 SB 會跟哪些對子',ids:[btn[1],sb[1]],labels:['BTN 先入池','SB 遇到全下'],hand:'88',after:0},
    chart:evidence('covered-final-side-chance',4,'假設 BB 跟注，兩個池合計平均拿回多少 bb？','計入前面五家棄牌後，88 從 21.39bb 降到 20.39bb。這是拿回的籌碼，尚未扣掉要跟的 17bb。',1)},
    {title:'能多賺三個大盲，為什麼原解還是棄 88？',explains:['covered-final-side-chance'],paragraphs:[
      '88 約有四分之一的攤牌，沒分到主池卻能獨拿 10bb 邊池。這次活下來了，卻從棄牌能保留的 17bb 變成只剩 10bb。另有約 38% 兩個池都沒分到，直接出局。',
      '99 出局的機會降到約 36%，爭取主池和賞金的機會也一起上升。回到同一份 PKO 解，88 跟注比棄牌低約 0.063 獎金 EV，99 卻高約 0.48。光是平均拿回的籌碼，沒有說出這些不同名次和賞金的價值。',
    ],chart:evidence('covered-final-side-chance',5,'SB 已跟，BB 補 17bb 跟注相對棄牌的獎金 EV','AJo 在邊緣，A9o 明顯不夠。兩個口袋對則剛好落在跟注線的兩側。')},
  ],
  rule:'多人全下，先按最短碼切出主池。每個池分開比較有資格爭取的手牌，再看哪一種結果真的會淘汰對手。SB 贏主池時，BB 贏邊池可以保住 10bb，沒有人出局。換成 BTN 贏邊池，BB 就會出局，由 BTN 拿走 BB 的賞金。平均多拿幾個大盲，也不保證決賽桌跟注有利。',
};
