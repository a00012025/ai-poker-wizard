import {handCombos} from '../../frequency.js';
import {shareOf} from '../core/defence-ranges.js';
import {callEV,round} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,bets,calls,cutoff,offered,share,sizes} from './moved-reply-evidence.js';

const short=cutoff('BB',17312);
const both=k=>[k+'s',k+'o'];
const higher={
  KTs:['AK','KQ','KJ','AT'],
  QTs:['AQ','KQ','AT','KT','QJ'],
  KQo:['AK','AQ'],
};
const strongerKicker=(id,h)=>shareOf(offered(id,h),higher[h].flatMap(both));
const king=['KJs','KTs','KTo','KQo'];

export const sevenKing=answer('seven-king','KhTh',17312,short,'BB-CO-size12','call',
['13bb','跟注全下','QTs','KTo','KQo','A4s','A5s'],{
  title:'大盲剩 7bb，CO 兩次都要你補 6bb，KTs 只跟其中一次',
  intro:'千人賽決賽桌最後八人，CO 有 13bb，開到 12bb，BTN 和小盲都棄牌。你在大盲有 7bb，拿 K❤️T❤️。換成 CO 推滿 13bb，一樣只要補 6bb。',
  question:'每次跟注都能爭 15.5bb。兩個尺寸的跟注表，可以直接合起來嗎？',
  feedback:'大盲整體都跟約 14% 到 15%，KTs 卻只有在 CO 開到 12bb 才跟約一半，面對 13bb 每次都棄。KQo 剛好往另一邊走。',
  sections:[
    step('CO 開到 12bb，多出來的 5bb 要退回去',[
      '你已經投了 1bb，手上還有 6bb。跟完你和 CO 各放 7bb，加小盲的 0.5bb 和前注 1bb，最後爭 15.5bb。CO 開到 12bb 就退 5bb，他手上本來還留 1bb，合起來也是 6bb。',
      'CO 改推滿 13bb，退回 6bb，兩家最後能爭的底池完全一樣。只算籌碼要有 38.71% 權益。你輸了兩次都出局，CO 輸了兩次都還剩 6bb。這次值得查的是他的牌。',
    ],'大盲 7bb，面對 CO 開到 12bb 或推滿 13bb，各手 Kx 的跟注比例',
    sizes(short,king,calls),
    'KJs 兩次都跟，KTo 兩次都棄。兩個尺寸讓 KTs 和 KQo 的跟注比例往相反方向變。','%','call'),
    step('拿 K❤️T❤️，你想避開的是哪些牌？',[
      '先看 CO 的 KQ 和 KJ。兩家都中一對 K 時，對方的踢腳更大。扣掉你的 K❤️，KQ 有九組不同花、三組同花。按開池比例加權，開到 12bb 約 1.32 組，推滿 13bb 約 10.68 組。KJ 也從不到兩組增到十組左右。',
      '又如翻牌兩家都中 T，你得防備 AT。這桌 CO 沒有用 AT 開到 12bb，卻有約 8.65 組直接推。手上同樣是 KTs，面對 13bb 連中 T 都更容易碰到踢腳更大的牌。',
    ],'固定大盲拿 KTs，CO 這四手開到 12bb 或推滿的組數',
    sizes(short,higher.KTs,(id,key)=>round(offered(id,'KTs').kept.filter(r=>both(key).includes(r.name)).reduce((s,r)=>s+r.w,0))),
    '同花和不同花加起來，先按 CO 選該尺寸的比例加權。只扣大盲底牌，未估其餘六家棄牌。',combos,bets),
    step('再除以各自全部的開池組合',[
      '扣完 KTs，CO 開到 12bb 約有 101 組，直接推約有 223 組。整段已經多一倍以上，只看 KQ 或 KJ 多了幾組還不夠。前圖四手合計，在兩批牌裡約占 6.71% 和 15.16%。',
      '大盲改拿 QTs，對手能拿更好踢腳的牌變成 AQ、KQ、AT、KT 和 QJ。這幾手合計從約 6% 增到 21%。換成 KQo，只怕 AK 或 AQ 壓住同一對，這兩手的比重反而從 6.70% 降到 4.61%。',
    ],'CO 的牌裡，有多少和大盲共用一個點數，另一張卻更大？',
    sizes(short,['KTs','QTs','KQo'],strongerKicker),
    '每列分母是大盲拿圖中手牌時，CO 選這個尺寸的全部組合。分子只看兩張點數不同的牌，口袋對另計。','%'),
    step('QTs 對兩批牌都高過籌碼門檻，還是都棄',[
      '把口袋對和其他不同點數的牌一起算回來。QTs 對 12bb 開池有約 49% 權益，對直接推約 45%。都超過剛才的 38.71%，大盲卻兩次都棄牌。',
      'KTs 對 12bb 估計有約 52%，對 13bb 約 49%。ATo 則是對直接推更有利，因為多了不少只有較小踢腳的 Ax 和 Tx。不要把 QTs 的跌幅直接套在每手帶 T 的牌。',
    ],'大盲各手對 CO 兩個尺寸的單挑權益',
    sizes(short,['KTs','QTs','KQo','ATo'],share),
    '假設直接發完五張，含平分。這個估計沒把名次獎金換算進去，還不能取代跟注 EV。','%'),
    step('同花的 KTs，跟錯哪一次代價比較大？',[
      'KTs 跟 12bb 比棄牌多約 0.096 個獎金 EV 單位，跟 13bb 卻少約 0.239。兩次自己都只補 6bb，原解的選擇卻已經分到打平的兩側。跟注比例和 EV 差距未必完全吻合，這一手不必把 52.69% 當成精準目標。',
      '換成 KTo，兩次的跟注 EV 都明顯低於棄牌。KJs 則兩次跟注都有利。KQo 對 13bb 的單挑權益稍低於對 12bb，但仍每次都跟。只憑跟注頻率升降猜哪一手權益提升，會猜錯。',
    ],'大盲拿不同的 Kx 跟注，減去棄牌的獎金 EV',
    sizes(short,king,callEV),
    '每列比較當下跟和棄。只要在這裡棄牌，大盲仍有 6bb，和前面已棄牌的 6bb 短碼一樣多。',ev),
    step('跟注範圍總共少約兩組，還有哪些牌換了？',[
      '大盲全部起手牌按跟注率加權，對 12bb 約有 193 組跟，對 13bb 約有 191 組。光是 KTs 就少了 2.11 組，A4s 又少約 1.47 組。合起來已經超過整體的減幅。',
      '再看增加的牌。KQo 從約 9.85 組補滿十二組，A5s 從約 3.69 組補滿四組。兩張跟注表總數差不多，裡面確實有手牌進出。',
    ],'大盲的 KTs、A4s、A5s 和 A7o，各有幾組跟注？',
    sizes(short,['KTs','A4s','A5s','A7o'],(id,h)=>handCombos(id,h,'C')),
    '換回只看大盲的分配，尚未指定 CO 的底牌。A7o 兩次都約五組，下一張圖看它的 EV。',combos,'call'),
    step('連 A7o 都不能只看兩個約四成跟注',[
      'A7o 的跟注頻率分別約 41.57% 和 41.47%。若用頻率猜跟和棄差不多，回頭看 EV，面對 12bb 跟注多約 0.067，面對 13bb 反而少約 0.047。這筆混合比例和差額並不完全一致。',
      'A4s 也是跟 12bb 有利，跟 13bb 不利。A5s 才是兩次跟注都值得。這些差異可能受求解精度影響。要簡化時，先把跟錯後損失較大的 KTs 和 KTo 分清楚。',
    ],'大盲拿 A4s、A5s、A7o 跟注減棄牌的獎金 EV',
    sizes(short,['A4s','A5s','A7o'],callEV),
    '頻率記錄的是原解怎麼分配。每一個選項的代價要從同手的獎金 EV 讀。',ev),
  ],
  transfer:'如果 CO 總是把同一批牌全都直接推，不再分開選 12bb 和 13bb，這裡的結論還能照抄嗎？',
  resolution:'底池和退款算法相同，牌的分布卻已經換了。先確認他還會不會把 AT、KQ 和 KJ 集中在較大尺寸，再重新估 KTs 能跟多少。',
  rule:'兩次跟注價格一樣，先看開池者的組合有沒有換。用自己的手牌扣掉衝突組合，最後再看跟注相對棄牌的獎金 EV。',
});
