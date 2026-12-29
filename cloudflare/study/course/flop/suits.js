import {grid,exhibit,buttonDepth,defence} from './evidence.js';

const spade='c30-BTN-Ks7s2s-X',rainbow='c30-BTN-Ks7d2h-X';
const prices={'1.15bb':spade+'-vs-R1p15','1.9bb':spade+'B'};
const suits='core-board-suits',aces='core-fourbet-aces';

export const mono={
  id:'family-mono',unit:'core-ip-blinds',sources:[
    'core-board-suits','core-board-queen-flush','core-fourbet-aces','suit-queens','suit-nuts',
    'post-suits','button-depth-hearts','middle-deep-heartblock','flop-depth-spade','same-flop-spade',
    'bb-flop-flush','ring-single-jack-red','ring-single-king-alone','ring-single-ace-missing',
    'ring-single-small-flush','ring-single-red-five','ring-single-red-overpair',
    'ring-single-missing-heart','ring-single-king-into-ace','ring-single-red-broadway',
    'ring-single-red-switcher','ring-single-third-heart','ring-single-only-two-hearts',
    'ring-single-king-shove','ring-single-queen-redraw','ring-single-ace-or-kings','short-seats-hearts',
    'middle-short-flush','deep-seats-wheel','after-check-six-clubs','opener-btn-eight-hearts',
    'short-report-hearts','ring-single-low-flush',
  ],
  family:'mono',
  title:'同花面，一張大黑桃怎麼同時影響下注意願和尺寸？',
  intro:'30bb，BTN 開到 2.1bb，大盲跟。翻牌 K♠️7♠️2♠️，大盲過牌。QQ 拿著 Q♠️ 會更想下注。A7 拿著 A♠️ 卻傾向打得比較小。兩件事可以同時成立，因為一張大黑桃既讓自己比較能承受加注，也少了需要保護的轉牌。',
  nodeIds:[spade,rainbow,...Object.values(prices),'f80-co-btn-Ks7s2s'],focus:'QQ',holding:'QsQc',
  sections:[
    {title:'固定三個點數，只換花色',explains:['core-board-queen-flush'],paragraphs:[
      '大盲過牌後，K♠️7🔷2❤️ 和 K♠️7♠️2♠️，BTN 都有約九成下注。底池 5.7bb，彩虹面光是打 1.15bb 就占八成，同花面只剩約 59%。同樣高頻的小注策略，內部怎麼分配已經不一樣。',
      '把整類同花面拿來對照，30bb 平均約 82% 下注，到 80bb 降到約 64%。深碼時，一對帶小黑桃碰到後續的大注，還得考慮反向隱含賠率。即使成花，遇到更大同花時也容易再多跟注一兩次。實戰先把兩張底牌有幾張黑桃、最大一張多大分開看。',
      '換 HJ 開池、BTN 平跟，兩盲都棄牌。HJ 拿 Q♠️J♠️ 在 K72 彩虹面約 44% 下注，三黑桃已經是第二大同花，卻只打約 8%。過牌能等誰幫你把底池做大？BTN 拿 9♠️8♠️ 約 81% 會主動下注，小同花比你更怕轉牌出第四張黑桃。',
    ],comparison:buttonDepth('同花面，BB 過牌後 BTN 的下注','mono',
      '20、30、50、80bb 分別開到 2、2.1、2.3、2.3bb。這裡包含各種點數的同花面，單張 K72 的頻率較高。',1),
    range:grid('30bb，HJ 對 BTN。先看 QJs，再看 BTN 的 98s','QJs',{
      'HJ 彩虹':'hj-Ks7d2h','HJ 三黑桃':'hj-Ks7s2s','過到 BTN':'hj-Ks7s2s-X',
    },2)},
    {title:'六組 QQ，為什麼帶 Q♠️ 的三組更常下注？',explains:[
      'middle-deep-heartblock','ring-single-ace-missing','ring-single-king-alone',
      'ring-single-red-overpair','short-seats-hearts','opener-btn-eight-hearts',
    ],paragraphs:[
      '翻牌 K♠️7♠️2♠️。BTN 拿 Q♠️Q☘️ 約 94% 下注，換成 Q🔷Q☘️ 只剩約 31%。轉牌掉第四張黑桃，前者能用 Q♠️ 成花。轉牌是小黑桃，只有帶 A♠️ 的同花比自己大。要是直接轉 A♠️，Q♠️ 就是最大同花。後者遇到對手任一張黑桃都已經落後。',
      '拿 Q♠️ 還會讓大盲不可能有 Q♠️T♠️、Q♠️J♠️ 這些成花。原本難承受加注的 QQ 變得有更多機會打到河牌。不過願意下注和願意打大要分開。把 1.15bb 改成 4.75bb，連 Q♠️Q☘️ 都少賺約 0.23bb。',
      '同花面也要看 A 在哪裡。100bb，LJ 開池，BB 拿 K❤️8❤️ 跟。三張紅心的 A97 上，LJ 只剩約 3.35 組同花，全部輸給你。換成 974，LJ 正好多七組帶 A❤️ 的同花。現在就算這手牌對整段開池範圍有九成多勝率，只跟這些同花比卻只剩約 32%。',
    ],range:grid('K72 上，BTN 的 QQ 和 A7o','QQ',{'三黑桃':spade,'彩虹':rainbow}),
    chart:exhibit('suit-queens',2,'兩手都是把小注改成八成多底池的 EV 差。帶 Q♠️ 也不代表應該直接打大。',1)},
    {title:'拿 A♠️ 的中對，更願意讓大盲便宜跟注',explains:['ring-single-jack-red','ring-single-ace-or-kings'],paragraphs:[
      '把手牌改成 A7。對大盲的過牌範圍，A♠️7☘️ 約 83% equity，A❤️7☘️ 只有約 62%。打 1.9bb 被跟，兩手的勝率變成約 76% 和 48%。帶最大同花聽牌那組，在底池變大後仍有很大優勢。',
      '但 A♠️7☘️ 打到 1.9bb 或更大只占約 28%，沒黑桃的那組反而有約 54%。拿 A❤️7☘️，對手用一張黑桃跟進來，轉牌再掉黑桃就能超過自己。拿 A♠️7☘️，同一張轉牌會讓自己有最大同花，可以接受讓小黑桃便宜跟。',
    ],chart:exhibit(suits,3,'拿 A♠️，被跟後仍有優勢，也比較不怕讓對手看到下一張黑桃。',1)},
    {title:'哪些牌開始棄牌，哪些牌改成平跟？',explains:[
      'ring-single-king-shove','ring-single-king-into-ace','ring-single-third-heart',
      'after-check-six-clubs',
    ],paragraphs:[
      '看 BB 的 QJ。面對 1.9bb，Q☘️J🔷 沒有黑桃會棄牌，Q♠️J🔷 幾乎都跟。Q♠️J♠️ 已經成花，卻也有約 93% 平跟。跟注範圍裡同時有聽牌和做好的強牌。',
      '再看加注。BB 拿 Q♠️9🔷，面對 1.15bb 還有兩成加注，面對 1.9bb 剩不到 2%。拿 6♠️5♠️ 的小同花，兩次都有五成以上加注。自己能做成大花的牌，可以靠跟注留住對手的弱牌。已經領先但怕第四張黑桃的小同花，則有理由趁現在向 Kx 和單張大黑桃收費。',
      '換成 30bb 的盲戰，小盲開到 3.5bb，翻牌過牌。拿 A🔷6☘️ 對 1bb，跟注比棄牌多約 0.30bb。對 2bb 卻有四分之三棄牌，跟注和棄牌只差約 0.003bb。換 A🔷Q☘️，對 2bb 仍能贏過更多沒中對的 Ax，跟注多約 0.31bb。',
    ],comparison:defence('K♠️7♠️2♠️，BB 面對兩種小注',prices,'加注減少，跟注卻維持五成以上。只看跟注率，很容易漏掉同一手牌換了打法。'),
    range:grid('前兩欄是 BB 對 BTN，後兩欄換成小盲過牌後的防守','QJo',{
      'BB 對 1.15':prices['1.15bb'],'BB 對 1.9':prices['1.9bb'],
      'SB 對 1':'c30-SB-Ks7s2s-X-vs-R1','SB 對 2':'c30-SB-Ks7s2s-X-vs-R2',
    },1)},
    {title:'想擋同花順，紅心 A 和紅心 5 怎麼選？',explains:[
      'ring-single-red-five','button-depth-hearts','ring-single-queen-redraw','ring-single-red-broadway',
      'ring-single-red-switcher','ring-single-small-flush','ring-single-missing-heart',
      'ring-single-only-two-hearts','middle-short-flush','deep-seats-wheel','short-report-hearts',
      'ring-single-low-flush',
    ],paragraphs:[
      '80bb，CO 開池，SB 平跟。翻牌 4❤️3❤️2❤️，你拿 A5o 已經有順子。如果只能選一張紅心，拿 A❤️ 能擋掉最大的普通同花，拿 5❤️ 卻能同時擋掉兩種同花順。',
      '先按小盲翻前的平跟率數。A5s 留下約 41%，65s 留下約 58%。你拿 A❤️5♠️，小盲還有約 0.58 組 6❤️5❤️。改拿 A♠️5❤️，兩組同花順都消失了，對手卻還有約十四組普通同花。',
      '對上 9❤️8❤️，拿 A❤️5♠️ 補到一般的紅心就能反超。拿 A♠️5❤️ 卻只有 A❤️ 和 6❤️ 能讓你成同花順。擋掉最強的牌，和落後時能靠幾張牌追回來，要分開算。',
      '翻到同花順也要這樣算。Q❤️J❤️T❤️ 拿 9❤️8❤️，自己擋掉 K❤️9❤️，還要確認 A❤️K❤️ 翻前有沒有平跟。即使這兩手都不在，對手的 A❤️ 配一張小紅心還有機會等到 K❤️，做成皇家同花順。',
    ],range:grid('小盲面對 CO 開池，A5s、65s 和 98s 留下多少？','65s',{'SB 翻前':'d80-CO-SB-2'}),
    chart:exhibit('ring-single-red-five',1,'這是扣掉公牌和自己手牌以後，小盲能從翻前帶進來的組數。還沒有用翻後下注篩選。',1)},
    {title:'換成 4bet 底池，還要多看一張 A',paragraphs:[
      '80bb，CO 開 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。底池 44.5bb，同一張三黑桃 K72，CO 拿 A♠️A❤️ 只讓 BTN 留下約 2.8 組同花，A❤️A🔷 則約 4.7 組。帶 A♠️ 有約 36% 只打 4.45bb，沒有黑桃的那組只剩約 5%。',
      '輪到 BTN，拿 A☘️J♠️ 面對這筆 4.45bb 約 99% 跟注。',
      'CO 拿 Q♠️Q❤️ 打這個尺寸，還得顧慮對手留下的 A 高牌。若對手拿 A☘️J♠️，轉牌開 A🔷，QQ 有一張大黑桃也只剩約 23% equity，換成 A♠️A❤️ 卻已經是暗三條。A♠️A❤️ 打小注，可以把這些 A 高牌留在跟注範圍裡。換成 Q♠️Q❤️，讓它們便宜看轉牌就有被反超的風險。',
    ],range:grid('80bb 4bet 底池，K72 三黑桃上一成池會留下哪些 AJo？','AJo',{'BTN 回應':'f80-co-btn-Ks7s2s-vs-R4p45'}),
    chart:exhibit(aces,1,'先扣掉 CO 兩張底牌，計算 BTN 跟 4bet 進來的同花組合。A♠️ 比 Q♠️ 擋掉更多現成同花。',1)},
  ],
  rule:'同花面先分開決定要不要打、打多大。比較過牌和下注，先看被加注後還有多少乾淨的 outs。比較尺寸，則看哪些較差的牌願意跟，以及放給對手一張同花色的轉牌，究竟是誰比較有利。',
};
