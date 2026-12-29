import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {comboWeight} from '../../third-weights.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,bets,calls,cutoff,kept,share,sizes} from './moved-reply-evidence.js';

const big=cutoff('BB'),[twelve]=big;
const compare=['AA','KK','QQ','JJ','TT','AKo','ATo','AJs','ATs'];

export const oneMore=answer('one-more','AcAd',17469,big,'BB-CO-size12','jam',
['13bb','跟注','全下','ATo','77','66','KK','AJs','ATs'],{
  title:'CO 開到 12bb 留一盲，大盲會拿什麼再加到 13bb？',
  intro:'千人賽決賽桌剩八人。CO 有 13bb，開到 12bb。BTN 和小盲都棄牌。你在大盲有 16bb，拿 A☘️A🔷。可以跟到 12bb，也可以要他最後的 1bb。',
  question:'拿 AA 加到 13bb 不難。換成 KK、QQ 或 AKo，也要把這 1bb 要進來嗎？',
  feedback:'這三手都只跟。大盲加到 13bb 的牌幾乎全是 AA。這裡先把平跟後的底池和雙方後手算好，再看大盲還有哪些跟注快要划不來。',
  sections:[
    step('大盲加到 13bb 的六組牌',[
      '前四家都棄牌。CO 投了 12bb，小盲留下 0.5bb，加上你已投的 1bb 和前注 1bb，底池共 14.5bb。跟注要補 11bb，翻牌前有 25.5bb。你還有 4bb，CO 還有 1bb。',
      '如果你再多投 1bb，就能讓 CO 現在決定要不要打光。你只推到有效籌碼 13bb，自己還留 3bb。原解的大盲只有約 0.45% 這麼做，六組 AA 全都在裡面。',
      '另外有兩個很小的尾數。AJs 和 ATs 都只用 0.01% 加到 13bb，各自四組乘完都只有 0.0004 組。全部加起來是 6.0008 組。',
    ],'CO 開到 12bb，大盲各手推到有效 13bb 的組數',
    ()=>byHand(compare,h=>{
      const n=nodes[twelve];
      return +comboWeight(h,n.hands[h],n.actions.findIndex(a=>a.code==='R13')).toFixed(4);
    }),
    '先看大盲自己會怎麼選，還沒指定 CO 的底牌。這裡多保留兩位小數，才看得到 AJs 和 ATs。',combos,'jam'),
    step('拿 KK 平跟，還能讓 CO 留著最後一盲',[
      '先看大盲當下的兩個選項。拿 AA 推到 13bb，比跟到 12bb 多約 0.021 個獎金 EV 單位。KK 的方向反過來，平跟多約 0.008。QQ 平跟多約 0.013，到了 TT，平跟多約 0.035。',
      '即使只剩一盲有效後手，平跟仍能先看翻牌。兩人都能依牌面決定最後的 1bb 會不會進去。只憑這裡的 EV 差額，還無法指定 CO 會在哪些翻牌把最後一盲留下。',
    ],'大盲加到 13bb 減跟到 12bb 的獎金 EV',
    ()=>byHand(compare,h=>gap(twelve,h,'R13','C')),
    '連 AJs 和 ATs 也是平跟較好。那兩筆極低頻率的全下可能受求解精度影響，實戰可以先以跟注為主。',ev),
    step('同樣是跟注，這次能不能直接看到河牌？',[
      '現在把 CO 改成一開始就推滿 13bb。輪到你時，已經沒有人能再加注。補 12bb 爭 27.5bb，兩家直接攤牌。按籌碼打平約需 43.64% 權益，跟輸剩 3bb。',
      '這時 AA 當然每次跟。回看開到 12bb 那一欄，AA 的跟注率是零，原因剛好是它全部推回去。再看 66，遇到兩個尺寸都幾乎不跟，卻是因為它常常棄牌。',
    ],'CO 開到 12bb 或推滿 13bb，大盲各手的跟注比例',
    sizes(big,['AA','KK','77','66','ATo'],calls),
    '面對 12bb 可以平跟或再加，也可以棄牌。面對 13bb 只剩跟和棄。','%','call'),
    step('ATo 在哪邊比較少輸踢腳？',[
      '固定大盲拿 ATo。CO 開到 12bb，扣完你的一張 A，AJo、AQo 和 AKo 合起來還有約 11.95 組。推滿 13bb，這三手合計只有約 7.33 組。雙方都有 A 時，直接推的這一邊較少碰到大踢腳。',
      '但你也得看較弱的 Ax 留下幾組，以及對手會用什麼別的牌補上來。光是 KQo，從 12bb 的約 1.24 組增到 13bb 的約 10.68 組。遇上 KQo，你靠 A 高暫時領先。翻牌就算中了 T，對方只要也中 K 或 Q，仍可能領先。',
    ],'大盲拿 ATo，CO 開到 12bb 或推到 13bb 的四手 offsuit broadway',
    sizes(big,['AJo','AQo','AKo','KQo'],(id,h)=>kept(id,'ATo',h)),
    '按 CO 開池的組合加權，只移除大盲底牌。沒有重建其餘六家棄牌的資訊。',combos,bets),
    step('ATo 少碰到大踢腳，單挑權益卻沒升',[
      '拿 ATo，對 CO 開到 12bb 的牌約有 53.76% 權益。對直接推的牌，約有 52.99%。光看踢腳更好的 Ax 少了幾組，解釋不了這個變化。',
      '77 卻是對直接推的權益較高。AJo 和 77 的權益都在 56% 到 57% 附近，實戰仍要分開看。AJo 遇到兩個尺寸都跟，77 面對 12bb 卻還有約 3.56% 棄牌。',
    ],'從大盲看，對 CO 兩批牌各有多少單挑權益？',
    sizes(big,['ATo','AJo','77'],share),
    '都假設直接攤牌，含平分。CO 開到 12bb 時，若你只是跟注，他還有 1bb，這個假設少算了翻後決定。','%'),
    step('輪到你有 ATo，怎麼處理那 1bb？',[
      '面對 12bb，ATo 平跟比棄牌多約 0.037，直接推到 13bb 也比棄牌多約 0.020。問題是平跟還要更好。原解約 89% 跟注，其餘棄牌，沒有拿來全下。',
      '如果 CO 已經推了，大盲 ATo 跟注比棄牌多約 0.026，約 99% 跟。66 卻是兩次跟注都比棄牌少，面對 12bb 只跟約 2%。實戰可以把 66 放在跟注範圍之外。',
    ],'在各自的價格下，大盲跟注減棄牌的獎金 EV',
    sizes(big,['ATo','AJo','77','66'],callEV),
    '每列只在同一個決定裡比較。面對 12bb 的跟注，已經包含還有後手的影響。',ev),
  ],
  transfer:'CO 開到 12bb，你拿 AKo。算出推到 13bb 比棄牌有利，這就足以選全下嗎？',
  resolution:'還要跟平跟比。AKo 平跟比推到 13bb 多約 0.0068 個獎金 EV 單位，原解每次只跟。',
  rule:'對手開到只剩一盲，先把平跟後還能做的決定保留下來。只有他已經打光，才能直接用跟到底的問題來算。',
});
