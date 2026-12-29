import nodes from '../../data.js';
import {versus} from '../../content/core/defence-ranges.js';
import {comparison} from '../../lesson-comparison.js';
import {handsTable,range,share} from './comparison.js';
import {defence,depthGuide,opening} from './native-depth.js';

function line(depth,seat,stage,price){
  const blind=defence(depth,seat)[stage];
  const open=blind+'-R'+price;
  return {blind,open,call:open+'-R'+depth};
}

const early=line(20,'UTG',1,6);
const late=line(20,'CO',1,6);
const front=line(20,'UTG',4,7);
const cutoff=line(20,'CO',4,6);
const deeper=['UTG','CO','BTN'].map(seat=>line(25,seat,4,8));
const last=deeper.map(p=>p.open);
const seats=['UTG','CO','BTN'];
const dates=['剩 25%','剩 15.2%'];

function againstJam(spot,hand){
  const take=versus(spot.call,hand,'F');
  const paid=versus(spot.call,hand,'C');
  return [hand,[take.share,paid.eq,take.eq]];
}

export const aceFourbet=depthGuide('icm-ace-fourbet',opening(20,'UTG')[4],'AsQd',{
  unit:'core-icm-threebet',
  evidence:deeper.map(p=>p.blind),
  title:'20bb 泡沫期，為什麼 UTG 拿 AQo 常常棄牌，A5s 卻敢 4bet jam？',
  tags:['UTG','CO','BTN','BB','20bb','25bb','AQo','A5s','AQs','3bet','4bet jam','阻擋效應'],
  intro:'千人賽剩 152 人，全桌 20bb。你在 UTG 開到 2bb，棄牌到 BB，對手加到 7bb。AQo 和 A5s 都能擋到 AA 和 AK。兩手牌都推的話，大盲對哪一手棄牌更多？答案是 AQo。可是 AQo 有約 85% 棄牌，A5s 卻幾乎每次都推。',
  sections:[
    {title:'先把大盲加到 7bb 的牌分成兩群',paragraphs:[
      '先看大盲會跟注全下的部分。AA、KK 各有六組。AK 雖然總共有十六組，卻有不少在第一輪就平跟，加到 7bb 的 AKs 和 AKo 合計只剩約六組。這批牌遇到 UTG 全下都願意跟注。',
      '再看會棄牌的部分。光 A2o 到 A8o 就有一整排，還有 K5o、K7o 和少量 T9o。用這些牌 3bet，可以打掉像 AQo 這麼強的牌。對上願意推回來的範圍，就沒有必要再補 13bb。',
      '這裡的 3bet 很極化。大盲拿 QQ、JJ 可以平跟，拿 A3o 卻常常加注。你拿 AQo 原本很想遇到的弱 A，剛好都在你一推就會棄牌的那一邊。',
    ],range:range('大盲先選哪些牌加到 7bb？遇到 UTG 推 20bb 又留下哪些？',
      [front.blind,front.call],['面對開池','面對全下'],'A3o')},
    {title:'拿 AQo 推，擋到更多跟注了嗎？',paragraphs:[
      '只看 AA、KK 和 AK，兩手的阻擋效果其實一樣。都拿走一張 A，AA 從六組減為三組，AK 也都少四分之一。Q 在這裡沒有多擋到一組願意跟注的 QQ 或 AQ，因為對手根本沒拿它們這樣打。',
      '扣掉自己的兩張牌，大盲面對 AQo 的估計棄牌率約 64%，對 A5s 約 63%。拿到 5 會擋掉部分 K5o 這類希望對手棄掉的牌。但真正拉開差距的是最後兩欄。AQo 對那群會棄的牌有超過七成勝率，被跟注時卻只剩約 22%。A5s 被跟注反而還有約 28%。',
      '假設大盲拿 AK，兩家都只中一對 A，AQo 和 A5s 都輸踢腳。A5s 還能靠兩張同花底牌成花，也可以用 A 和 5 配出小順。換成不同花 AQ，這兩種贏法少了很多。這個差別只在對手跟注範圍夠強時特別重要。',
    ],comparison:comparison('BB 面對 UTG 全下，先看棄牌率，再看 UTG 對兩群牌各有多少勝率',
      ['UTG','BB 棄牌','被跟注時','對棄牌'],()=>['AQo','A5s','AQs'].map(h=>againstJam(front,h)),
      '只扣掉 UTG 的底牌，按 BB 加到 7bb 及回應全下的加權組數，估計兩家發到河牌的 equity。先前棄掉的牌沒有納入。最後一欄用來看打掉的是哪些牌，不能當成平跟的 EV。',
      {columnColors:['fold','call','call'],after:0})},
    {title:'那為什麼不乾脆拿 AQs 推？',paragraphs:[
      'AQs 也能做同花。拿它推，被跟時有約 27% 勝率，全下也比棄牌多約 0.143 獎金 EV。可是平跟比棄牌多約 0.207，比推還多約 0.064。你翻後有位置，BB 拿 A3o 中了頂對，還可能再跟注你一次。即使沒中對，你也有機會靠最大同花聽牌繼續。',
      '拿 A5s，平跟也有正 EV，可是會碰上 A6o、A7o、A8o 這些頂對踢腳比你大的牌。現在推，這些牌都會棄。推比跟多約 0.014 獎金 EV，優勢沒有接近每次都推的頻率看起來那麼大。',
      'AQo 沒有兩張同花底牌，被跟時又落後。平跟約 −0.008，勉強接近棄牌。直接推卻約 −0.175。這手若不確定，多跟了一點與直接推錯，嚴重程度差很多。',
    ],range:range('開池後遇到 BB 加注，先比較 AQo、AQs 和 A5s',
      [early.open,front.open],['剩 25% · 6bb','剩 15.2% · 7bb'],'AQo',1)},
    {title:'剩 250 人時，AQo 還會推六成多',paragraphs:[
      '把時間往前移。大盲加到 6bb，這次願意跟注全下的範圍裡，多了 QQ、JJ 和 AQs。Q 就能擋到對手的跟注，AQo 也比較有機會碰到翻出 A 或 Q 就能反超的對子。',
      'UTG 的 AQo 約 65% 推、35% 平跟，但兩個選項只差約 0.0002 獎金 EV，可能受收斂誤差影響。要記得的是這時候還能繼續，接近泡沫後卻連平跟都很勉強。兩桌連加注尺寸都不同，不能只用離泡沫的遠近解釋。',
    ],range:range('BB 加注後遇到 UTG 全下，兩個賽段有哪些跟注？',
      [early.call,front.call],dates,'AKo')},
    {title:'如果換成 CO 開池，這個規律還能用嗎？',paragraphs:[
      '兩桌都由 CO 開到 2bb，BB 加到 6bb。剩 25% 時，AQo 每次都推，A5s 約三分之二推。到了剩 15.2%，A5s 幾乎全推，AQo 則約 38% 推，其餘平跟，沒有像 UTG 一樣大多棄牌。',
      '這次大盲加注的牌中，多出 J8o、Q5o 和 97o。扣掉 CO 的 AQo，推回去估計可以讓大盲棄牌約七成。而且 CO 只要再付 4bb 就能看翻牌，比剛才 UTG 少付 1bb。改了位置，也改了對手與價格。',
    ],range:range('固定 CO 開池，分開看大盲的 3bet、CO 的回應和最後哪些牌跟注',
      [cutoff.blind,late.open,cutoff.open,late.call,cutoff.call],
      ['BB 加注','CO · 25%','CO · 15.2%','BB 跟 · 25%','BB 跟 · 15.2%'],'AKo',1)},
    {title:'三個位置都面對 8bb，再驗一次',paragraphs:[
      '最後固定剩 152 人，全桌換成 25bb。三個位置都開到 2bb，大盲都加到 8bb。UTG 拿 AQo 約 65% 棄牌，一次都不推。換成 CO 和 BTN 就沒有棄牌，到了 BTN 約三分之二推。',
      '三個位置拿到 AQs 都沒有棄牌，差別在於有多想加注。UTG 每次平跟，CO 約一半會推，BTN 則幾乎每次都推。要解釋這個變化，再換到 BB 那邊看。',
    ],comparison:handsTable('剩 15.2%，固定 25bb，開池方有多常推回去？',last,seats,
      ['AQo','AQs','A5s','AJo'],'jam','先在同一列換位置。再回到 UTG 那欄看，哪些牌不推是因為更想平跟，哪些牌已經想棄牌。'),
    range:range('BB 加到 8bb，對照開池方的 AQo 和 AQs',last,seats,'AQo',1)},
    {title:'同樣是 BB 加到 8bb，願意跟到底的牌多了哪些？',paragraphs:[
      '看 BB 的 AKo。三個位置推回來，圖上都是 100% 跟注。差別在前一步。面對 UTG 開池，BB 拿 AKo 只有約 13% 加到 8bb，其餘都平跟。換成 BTN 開池，十二組 AKo 全部加到 8bb。',
      '所以同樣是 100% 跟注，對 UTG 只有約 1.5 組 AKo，對 BTN 卻有十二組。再看 QQ 和 AQs。對 UTG，這兩手都在第一輪平跟了。換成 CO 開池，BB 開始拿部分 QQ 加到 8bb。對 BTN，BB 連 AQs 也常常這樣加。',
      '對 UTG，BB 願意跟注全下的只有 AA、KK 和 AK。換成 BTN，光是 QQ 和 AQs 就多出約 9.2 組。這時拿 A♠️Q🔷，QQ 只剩三種花色組合，AQs 只剩紅心和梅花，按剛才的頻率算，這兩手合計剩約 4.6 組。換成 A♠️5♠️，QQ 一組都沒擋到，AQs 也只少一種花色，合計還有約 8.4 組。',
      '拿 AQo 推，被跟注時的勝率也從 UTG 的約 22% 提高到 BTN 的約 26%。不過，BTN 拿 AQo 推和平跟的獎金 EV 只差約 0.0005，可能有收斂誤差。選錯一次影響很小。比較需要記住的是，同樣面對 8bb，在 UTG 拿 AQo 直接推，比棄牌少約 0.156。',
    ],range:range('BB 已加到 8bb，再遇到全下，先比較 AKo 的跟注頻率',
      deeper.map(p=>p.call),['對 UTG','對 CO','對 BTN'],'AKo'),
    comparison:comparison('BB 有幾組牌會先加到 8bb，再跟注全下？',['手牌','對 UTG','對 CO','對 BTN'],
      ()=>['AKo','QQ','AQs'].map(hand=>[hand,deeper.map(({blind,call})=>{
        if(!share(blind,'raise',hand))return 0;
        return nodes[call].hands[hand].reach*share(call,'call',hand);
      }),'call']),
      '先按 BB 加到 8bb 的比例算組數，再乘上遇到全下時的跟注頻率。這裡只算 BB 的兩次決定，還沒扣掉開池方的底牌。',{unit:'組',after:1})},
  ],
  rule:'想拿一手牌 4bet jam，先看它擋掉的是大盲的跟注還是棄牌，再看被跟注時怎麼贏。最後別漏掉平跟。AQs 可以靠位置向較弱的 Ax 拿價值，A5s 反而有一部分價值來自直接打掉踢腳比自己大的 A。',
});
