import {finalHand,step,rows,total,freq,gain,ev,equity} from './covered-final-evidence.js';

const hj='f17132-HJ',co='ft-17132-HJ-CO-R11',alone='ft-17132-HJ-BTN-R11';
const extra='return-17132-HJ-R11-C',second='return-17132-HJ-R2-R5';
const cards=['88','99','A7s','ATs','AJo','KQs'];
export const buttonSix=[
  finalHand('button-six','AsTs',[extra,alone,co,hj,second],['HJ','CO','BTN','6bb','跟注全下','邊池',...cards],{
    title:'HJ 推到 11bb，CO 跟了 5bb。BTN 拿 ATs 敢跟，AJo 卻要棄？',
    intro:'千人 PKO 八人決賽桌，前三家棄牌，HJ 有 24bb，推到身後最深的 11bb。CO 已經跟完 5bb，你在 BTN 拿 A♠️T♠️，還有 6bb。小盲 10bb、大盲 11bb，都還能決定要不要跟。',
    question:'假如 CO 剛剛棄牌，你拿 A7s 也能跟。現在多一個跟注者，還可能贏他的賞金，怎麼反而連 AJo 都要棄？',
    feedback:'先看 HJ 推到 11bb 後，哪些籌碼會退回。假設你跟、兩盲棄牌，HJ 的籌碼有多少真的留在底池？',
    sections:[
      step('多了 5bb，卻少了過半能跟的牌',[
        'CO 棄牌，你跟 6bb，假設兩盲都棄，HJ 超過你那 5bb 會退回。兩家各出 6bb，加上大小盲和前注，最後爭 14.5bb。',
        'CO 跟了 5bb，你也跟，假設兩盲仍然棄。三家各放 5bb，加上 2.5bb 死錢，主池 17.5bb。你和 HJ 再各放 1bb，另爭 2bb。合計 19.5bb，不能拿眼前的 18.5bb 加上你的 6bb，當成你有機會全拿的 24.5bb。',
        '你能淘汰 CO，拿到折合約 0.70bb 的賞金。可是你若棄牌，CO 也可能輸給 HJ 出局，你能保住 6bb 等下一手。兩盲還沒行動，也都蓋得住你。'
      ],'HJ 推到 11bb，輪到 BTN 時的整體跟注率',
      total([alone,extra],['CO 棄牌','CO 已跟'],'C'),
      '這是 BTN 還沒看到兩盲決定時的跟注率。前面拆池時，才暫時假設他們都棄牌。','%','call'),
      step('CO 跟注後，88 每次都棄，99 每次都跟',[
        'CO 棄，圖裡六手全跟。CO 跟，六組 88 全棄，六組 99 全跟。四組 ATs 還跟了約 3.97 組，十二組 AJo 卻全棄。',
        '想靠一張 A 擋掉對手的 AA，先看是哪一家。HJ 這桌拿 AA 都開 2bb，推到 11bb 的牌裡找不到 AA。CO 卻會拿 AA 跟，A♠️ 可以把這六組減到三組。'
      ],'HJ 推到 11bb，CO 棄牌或跟注後，BTN 對應的跟注率',
      rows([alone,extra],['CO 棄牌','CO 已跟'],cards,freq('C')),
      '有沒有 A 是第一步。ATs 和 AJo 都能擋到 CO 的 AA，仍然分到不同動作。','%','call'),
      step('如果只跟 CO 比，AJo 的權益還更高嗎？',[
        'HJ 有約 35.5% 的牌直接推。只跟這批牌比，ATs 約分到 63.53%，AJo 約 62.46%。對上 CO 跟注的約 15.54%，反而是 AJo 的 51.95% 高過 ATs 的 49.89%。',
        '拿 A♠️T♠️ 會把 CO 的 TT 從六組減到三組，卻還留下九組 AJo。換拿不同花的 AJ，對方 TT 六組都在，AJo 剩七組。擋到的牌不同，ATs 還有兩張底牌一起成花的機會。'
      ],'只挑一名對手，BTN 對該段範圍的估計攤牌權益',
      rows([hj,co],['對 HJ','對 CO'],cards,(id,h)=>equity(id===hj?'R11':'C')(id,h)),
      '各自依行動頻率和合法花色加權，平手分半，沒有計入其他人的棄牌。兩列不能相乘，也不能代替三家主池的權益。'),
      step('只贏過 HJ，還能留下多少？',[
        '回到兩盲都棄的例子。若 CO 最大，你第二，你會拿到 2bb 邊池，仍能繼續比賽。若 HJ 最大，兩個短碼都輸。若你最大，兩池 19.5bb 都是你的，還能領 CO 的賞金。',
        '真正要比的是現在跟和棄的獎金 EV。ATs 跟多約 0.019，AJo 跟少約 0.078，A7s 更少約 1.067。只挑一段單挑權益，連 ATs 和 AJo 的順序都排不準。'
      ],'CO 已跟 5bb，BTN 跟 6bb 減掉棄牌的獎金 EV',
      rows([extra],['BTN'],cards,gain('C')),
      '把分池算清楚能看出哪些情況還有籌碼。表裡保留原解的決定，沒有用前面兩個單挑硬算賞金 EV。',ev,'call'),
      step('改成 HJ 開 2bb，CO 推 5bb，ATs 還打光嗎？',[
        '這次 HJ 沒有先推到 11bb，你在 BTN 只能棄或推 6bb。看起來是同一批人、差不多的有效籌碼，對手的牌卻變了。HJ 的 AA 在開池時六組都在，CO 主動推的也比剛才跟的緊。',
        'ATs 改成全棄，99 仍然推。兩手若都只記成「兩個人進池，我有 6bb」，就會漏掉哪一家先把籌碼推進去。'
      ],'HJ 只開 2bb，CO 反推，BTN 推 6bb 減掉棄牌的獎金 EV',
      rows([second],['BTN'],cards,gain('R6')),
      '這次還有逼退 HJ 的可能。ATs 推仍比棄少約 0.447，不能只靠這個機會決定全下。',ev,'jam'),
    ],
    transfer:'HJ 先推 11bb，CO 跟 5bb，你跟 6bb。小盲棄牌，大盲也跟 11bb。最後 10bb 的邊池你能贏嗎？',
    resolution:'不能。四家各投入 5bb，加上小盲與前注，主池 21.5bb。你、HJ 和大盲各再投入 1bb，爭第一個 3bb 邊池。最後只有 HJ 和大盲各再投入 5bb，所以第二個 10bb 邊池只能由他們兩人爭。',
    rule:'先看第一家開到 2bb 還是全下，再看第二家主動推還是跟。把能贏的池分清楚，再決定同一手是否值得跟進去。',
  }),
];
