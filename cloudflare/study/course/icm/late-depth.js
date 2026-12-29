import nodes from '../../data.js';
import {comparison} from '../../lesson-comparison.js';
import {handsTable,range,share} from './comparison.js';
import {depthGuide,opening,openingRates} from './native-depth.js';

const dates=['剩 18%','剩 15.2%'];
const labels=['CO 18%','CO 15.2%','BTN 18%','BTN 15.2%'];
const points=seat=>[2,4].map(i=>opening(50,seat)[i]);
const co=points('CO'),btn=points('BTN');
const against=seat=>id=>id+'-'+seat+'-R2p1';
const sb=btn.map(against('SB'));
const bb=btn.map(against('BB'));
const coCalls=co.map(against('BTN'));
const first=[...co,...btn];
const back=first.map(id=>against('BB')(id)+'-R12p5');
const depths=[35,40,50].map(d=>opening(d,'BTN')[4]);

export const lateDepth=depthGuide('icm-late-depth',btn[1],'Ks5d',{
  title:'50bb 越靠近泡沫，兩盲都少棄牌，BTN 怎麼還能多開？',
  tags:['50bb','CO','BTN','SB','BB','K5o','K5s','87s','A4o','3bet','4bet'],
  intro:'千人賽，八人都是 50bb。BTN 開到 2.1bb，從剩 180 人到剩 152 人，SB 的棄牌頻率從 69% 降到 64%。SB 棄牌以後，BB 的棄牌頻率也從 20% 降到 14%。兩盲都更願意防守，BTN 的開池範圍卻從 49% 放寬到 53%。多出來的手牌到底想遇到什麼？',
  sections:[
    {title:'把防守拆成平跟和 3bet，方向就清楚了',paragraphs:[
      '兩個階段都用同樣的開池尺寸。剩 18% 時，SB 約有 14% 會 3bet，剩 15.2% 時降到約 10%。同樣拿 KJo，原本有三分之一會 3bet，越靠近泡沫就越常平跟。SB 的 3bet 減少了，平跟卻從 17% 上升到 26%。',
      'SB 棄牌後也是一樣。BB 多跟了將近 9%，加到 12.5bb 的頻率卻從 11% 降到 9% 左右。BTN 不容易直接偷到盲注，但也比較少遇到 3bet，被跟注時還能在有位置的情況下打翻後。',
      '拿 K5o 最能看出這兩種防守的差別。對手加到 12.5bb，BTN 要多跟 10.4bb，K5o 幾乎沒有繼續的空間。對手只平跟，BTN 不必多花一個籌碼就可以看翻牌。',
    ],comparison:comparison('BTN 開到 2.1bb，兩盲怎麼防守？',['階段','SB 平跟','SB 3bet','BB 平跟','BB 3bet'],
      ()=>dates.map((label,i)=>[label,[share(sb[i],'call'),share(sb[i],'raise'),share(bb[i],'call'),share(bb[i],'raise')]]),
      '每次 BTN 開池都會輪到 SB。表中 BB 的兩欄只算 SB 已棄牌的情況，分母不同，四欄不能相加。',{after:1,columnColors:['call','raise','call','raise']}),
    range:range('先固定 BTN 開池，對照兩盲拿 KJo 的行動',[...sb,...bb],
      ['SB · 18%','SB · 15.2%','BB · 18%','BB · 15.2%'],'KJo',1)},

    {title:'多開的牌，從 K5o 往同花那一邊找',paragraphs:[
      '先看不同花的 Kx。剩 180 人，K5o 每次都棄牌。剩 152 人，K5o 每次都開，K4o 還是棄牌。這種多開一格的牌很好記，還有另一大類很容易漏掉。',
      '對手怎麼防守，會影響 K5o 中頂對有多好打。SB 面對 2.1bb，K2o 到 K4o 都棄牌。SB 棄牌後輪到 BB，這三手卻都有七成以上會跟。翻牌兩家都中一對 K，K5o 有機會向這些較弱的 Kx 拿價值。不過 BB 的 KTo、KJo、KQo 也都會跟，不能只看自己贏的那幾手牌。',
      '再看同花牌。J2s、T4s、74s 和 43s 都明顯多開。74s、43s 比較依賴翻後能不能拿到順子、同花或聽牌。這些牌和 K5o 的優點不同，遇到 3bet 卻都有同樣的困難。',
      '最後看別的位置。CO 也多開了一些，幅度只有 BTN 的三分之一左右。CO 還要先過 BTN 這一關，就算 BTN 只平跟，CO 也沒辦法像 BTN 對兩盲一樣，每一街都最後行動。',
    ],range:range('固定 50bb 與 2.1bb，先看 BTN 再換 CO',[...btn,...co],[...labels.slice(2),...labels.slice(0,2)],'K5o'),
    comparison:openingRates('從 Chip EV 到泡沫期，哪些位置開得更寬？',50,['CO','BTN'],
      '全桌 50bb，兩家都開到 2.1bb。剩 15.2% 時，BTN 的開池率已經接近 Chip EV，CO 還相差約 3%。')},

    {title:'有一個例外，BB 自己拿 K5o 反而更常 3bet',paragraphs:[
      'BB 整體少 3bet，K5o 卻從約 5% 加到 12.5bb，變成約 90%。那少掉的 3bet 從哪裡來？先看 JJ 和 QQ。剩 180 人，JJ 有一半以上加注，QQ 幾乎每次加注。剩 152 人，JJ 全部平跟，QQ 也有四分之三改成平跟。',
      '同樣拿一張 K，都能擋到 KK 和 AK。K5s 在兩個階段卻幾乎每次平跟，因為跟注就有機會拿到強同花和聽牌。K5o 少了這種翻後價值，比較有理由拿去 3bet，讓 BTN 放掉一部分更好的 Kx。',
      '不過 K5o 的平跟與 3bet 非常接近。兩個階段的 EV 差都小於 0.0001，混合頻率可能受到收斂誤差影響。這裡更值得記的是 JJ、QQ 多平跟時，BB 的 3bet 範圍仍有 AA、KK 和一些較弱的 Kx，整體變得更極化。',
    ],range:range('固定 BB，對照 K5o 跟右上方的 K5s',bb,dates,'K5o'),
    comparison:handsTable('BB 面對 BTN，哪些牌會加到 12.5bb？',bb,dates,
      ['AA','KK','QQ','JJ','K5s','K5o'],'raise','每列只看該手牌使用 12.5bb 的頻率，並沒有把不同牌型加在一起。',1)},

    {title:'BTN 拿 87s 遇到 3bet，還要再分一次',paragraphs:[
      '看 BTN 面對 12.5bb 的範圍。剩 152 人，剛才多開的 K5o 和 J2s 都棄牌，連 KJo 都棄牌。這是 BB 願意拿 K5o 加注的一個理由。翻到 K 原本可能輸不少，現在可以直接打掉 KJo。',
      '87s 不一樣。剩 180 人遇到 12.5bb 幾乎都棄牌，剩 152 人卻有約 61% 跟注。它不太需要靠一對 8 打到底，翻到強聽牌能跟注或加注，成了順子或同花還可以向高對拿價值。只是跟注 EV 也只比棄牌高 0.00111，仍然是邊緣牌。',
      '同一手 87s 換成 CO 開池，兩個階段遇到 BB 加到 12.5bb 都會棄牌。只記得「同花連張深碼可以跟」會漏掉對手是對哪個位置 3bet。',
    ],range:range('開池方遇到 12.5bb，先比較兩個位置的 87s',back,labels,'87s'),
    comparison:handsTable('同一個價格，開池方有多常平跟？',back,labels,
      ['KJo','KQo','ATo','87s','77'],'call','兩家都有位置，CO 和 BTN 面對的 BB 3bet 範圍卻不一樣。')},

    {title:'從 BTN 往前移到 CO，哪些牌會先受影響？',paragraphs:[
      '剩 152 人，CO 開到 2.1bb，BTN 還有約 12% 的 3bet 和 12% 的平跟。BTN 拿 ATo、A7s 都有六成以上平跟。CO 的 A4o 擋到一部分 Ax，但真的被跟注，翻出 A 也可能因為踢腳輸掉更大的底池。',
      '回到 CO 的開池圖。A4o 從約 58% 降到 13%，33 卻從 53% 升到 99%，86s 也從三成多變成幾乎每次都開。手上有 A 可以減少對手拿到強牌的機會，對手多跟少加時，也要考慮自己被跟注後能靠什麼贏。',
      '開池頻率和 4bet 頻率很容易混在一起。剩 152 人，CO 那些已經開到 2.1bb 的 A4o，遇到 BB 加到 12.5bb，有 83% 再加到 25bb。看起來很多，但一開始 12 組 A4o 只開了約 1.5 組。照這兩步算，最後約有 1.3 組拿去 4bet。',
    ],range:range('先看 CO 面對哪幾家，再回來看 A4o 的兩次決定',
      [co[0],co[1],coCalls[1],against('SB')(co[1]),against('BB')(co[1]),back[1]],
      ['CO · 18%','CO · 15.2%','BTN 回應','SB 回應','BB 回應','CO 遇到 3bet'],'A4o',1),
    comparison:comparison('CO 拿 A4o，原本的 12 組還有多少會走到這一步？',['階段','開到 2.1bb','4bet 到 25bb'],
      ()=>dates.map((label,i)=>{const h=nodes[back[i]].hands.A4o;
        return [label,[h.reach,h.reach*share(back[i],'raise','A4o')]]}),
      '假設 BTN、SB 棄牌，BB 每次都加到 12.5bb。這裡只算 CO 自己這兩步的組數，沒有乘上其他三家採取對應行動的機率。',{unit:'組',after:2})},

    {title:'換到 35bb 和 40bb，還能用 K5o 當參考嗎？',paragraphs:[
      '同樣剩 152 人，35bb 和 40bb 的 BTN 都有八成以上開 K5o，K4o 都棄牌。這兩手牌在三個碼量的分界很接近。J2s 就沒那麼穩定，35bb 和 40bb 幾乎都棄，到了 50bb 才每次都開。',
      '再比 T4s 和 74s。三桌的 T4s 幾乎每次都開，74s 卻從 35bb 只開約 24%，到 40bb 開約 94%，50bb 每次都開。在 35bb 和 40bb 這兩桌，74s 的開池 EV 都很接近棄牌，實戰漏開一次的代價其實很小。',
      '實戰先記住比較穩定的邊界。不同花 Kx 開到 K5o，T4s 也能開。拿到 74s 或 J2s 時，再看兩盲會怎麼回應。對手比較常平跟，這些牌還有位置可以打翻後。對手常 3bet，就要重新評估開池後被迫棄牌的代價。',
    ],range:range('剩 15.2%，對照 BTN 三種碼量',depths,['35bb','40bb','50bb'],'74s'),
    comparison:handsTable('BTN 開池頻率，哪些邊界比較穩定？',depths,['35bb','40bb','50bb'],
      ['K5o','K4o','J2s','T4s','74s'],'raise','35bb 開到 2bb，40bb 和 50bb 開到 2.1bb。這組比較同時改變了碼量和尺寸。')},
  ],
  rule:'後位開池時，先把身後的平跟和 3bet 分開看。兩盲多跟、少加，BTN 還有位置可以利用。換成 CO，還要多看 BTN 願意平跟哪些會壓制自己的牌。',
});
