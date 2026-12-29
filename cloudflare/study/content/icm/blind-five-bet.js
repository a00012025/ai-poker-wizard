import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';

const bb='i25-BB-SB',sb='bi25-R3-R7.5',small=sb+'-R15',direct=sb+'-R30';
const finalCall=small+'-R30';
const late='bi15-R3.5-R8',sixteen=late+'-R16',lateCall=sixteen+'-R30';
const kings=['K4o','K5o','K6o'];

function keptBySmallBlind(action,hands){
  const range=opponentGroup(finalCall,'K5o',action);
  return hands.map(h=>{
    const {w}=range.kept.find(row=>row.name===h);
    return [h+(action==='F'?' 棄牌':' 跟注'),+w.toFixed(2)];
  });
}

export const blindFiveBet=[{
  id:'blind-five-bet-king',title:'大盲拿 K5o，為什麼敢推最後 22.5bb，卻不肯跟同樣的錢？',
  tags:['翻前','ICM','千人賽','BvB','對稱碼量','SB','BB','30bb','K5o','K4o','4bet','5bet jam','阻擋牌'],
  focus:'K5o',holding:'Ks5d',
  nodeIds:[small,direct,bb,sb,finalCall,'i25-SB','i15-SB','i15-BB-SB',late,sixteen,late+'-R30',lateCall],
  focusByNode:{[sb]:'A9o',[finalCall]:'A9o','i25-SB':'A9o','i15-SB':'AKs',[late]:'AKs',[lateCall]:'AKs'},
  pressurePreset:{track:'equal',remaining:250,hero:7,villain:6},
  intro:'千人一般賽剩 250 人，八家各有 30bb。前面六家棄牌，小盲開到 3bb。你在大盲拿 K♠️5🔷 加到 7.5bb，小盲再加到 15bb。你還有 22.5bb，這手約 97% 會全部推回去。',
  question:'如果小盲跳過 15bb，直接推 30bb，你手上的牌和剩下的籌碼都沒變。還願意把 22.5bb 放進去嗎？',
  feedback:'這次 K5o 每次都棄牌。剛才你推，小盲得再決定最後 15bb 要不要跟。這個決定能讓他丟掉一批領先你的 A high。先算兩種打光方式各要再投入多少籌碼，再看你的 K 和 5 各擋掉了誰。',
  sections:[
    {title:'兩次都再放 22.5bb，只有一次能直接拿走 23.5bb',paragraphs:[
      '小盲加到 15bb，桌上有他的 15bb、你的 7.5bb 和 1bb 前注。你推回去，他若棄牌，你立刻拿下原來的 23.5bb。他若跟，兩人各出 30bb，底池 61bb，輸的一方出局。',
      '換成小盲先推，現在桌上有 38.5bb。你若跟，也要再補 22.5bb 爭 61bb，單算籌碼需要約 36.89% 攤牌權益。就算對手拿的是一手想逼你棄牌的 A high，你也得發完五張公共牌。',
      '原解裡，K5o 面對 15bb 推比棄牌多 0.00427 個獎金 EV 單位，面對 30bb 跟卻比棄牌少 2.31906。把可以推的牌拿去跟，這一次代價大得多。換成 AKs，兩條路都願意打光。'
    ],chart:chart('大盲已加到 7.5bb，對小盲兩種 4bet 各有多常打光？',()=>['K5o','AKs'].flatMap(h=>[
      [h+' 對 15bb 推',rate(small,'R30',h)],[h+' 對 30bb 跟',rate(direct,'C',h)]
    ]),'每手的第一列是大盲主動推到 30bb，第二列是跟注小盲的全下。兩次都只算先加到 7.5bb 的部分。',['jam','call','jam','call'])},
    {title:'你拿到十二組 K5o，真的有十一組多會推嗎？',paragraphs:[
      '回到大盲第一次行動。面對 3bb，K5o 有 77.48% 只補 2bb 看翻牌，22.52% 才加到 7.5bb。十二組乘上 22.52%，剩 2.70 組。小盲若再加到 15bb，這些牌有 96.77% 推，約 2.62 組。',
      '手裡的 5 換成 4，第一次加到 7.5bb 的頻率從兩成多變成幾乎每次。面對 15bb 卻只推 16.02%，最後約 1.92 組。換成 K6o，遇到 15bb 更常推，但第一次加到 7.5bb 的只剩約 1.05 組。',
      '這裡只乘大盲自己兩次行動的頻率。要問牌桌上多久看到一次 K5o 推 30bb，還得算前面六家棄牌、小盲開池又加到 15bb 的機會。'
    ],chart:chart('大盲有幾組先加到 7.5bb？若遇到 15bb，其中幾組會推？',()=>kings.flatMap(h=>[
      [h+' 加到 7.5bb',handCombos(bb,h,'R7.5')],[h+' 再推',handCombos(small,h,'R30')]
    ]),'K4o 第一次加注最多，K6o 第二次推的比例最高。兩次合起來，走到全下的組數反而是 K5o 最多。',['raise','jam','raise','jam','raise','jam'],' 組')},
    {title:'K 擋到跟注，5 卻擋到棄牌',paragraphs:[
      '小盲加到 15bb 再遇到全下，整體約 37.14% 棄牌。他拿 A9o 約八組、A8o 約五組，這兩手每次都棄。你拿 K♠️5🔷，這些原本領先你的牌一組都沒少。',
      '小盲的 KK 和 AKo 卻都會跟。你拿走一張 K，六種 KK 的花色只剩三種，十二種 AKo 剩九種。按小盲之前的開池和再加注頻率折算，KK 從約 4.19 組減到 2.10 組，AKo 從 7.79 組減到 5.84 組。',
      '再看 5🔷。小盲原本準備棄掉的 2.18 組 A5o，只剩 1.64 組。用這張表列出的牌扣掉兩張底牌，估計棄牌率約 40.57%。之前加到 15bb 的牌約有 0.03 組沒列出最後回應，這個估算也沒計入前六家棄牌的資訊。'
    ],chart:chart('已知大盲拿 K5o，小盲加到 15bb 後哪些牌棄、哪些牌跟？',()=>[
      ...keptBySmallBlind('F',['A9o','A8o','A5o']),...keptBySmallBlind('C',['KK','AKo'])
    ],'只列五手。A5o 和 AKo 都被擋掉四分之一，但前者棄牌、後者跟注。少掉同樣比例的組合，對詐唬的影響正好相反。',['fold','fold','fold','call','call'],' 組')},
    {title:'小盲先推，K5o 的權益反而比較高',paragraphs:[
      '先假設兩家不再下注，一路發到河牌。用每種對戰抽樣 25 萬次的單挑資料，扣掉大盲兩張牌，再依小盲各手牌走到這一步的組數加權。平手各分一半，沒有算前面六家的棄牌資訊。',
      '對小盲加到 15bb 的整段範圍，K5o 約有 27.88% 權益。等你推、小盲真的跟，A9o、A8o 都不在了，K5o 只剩約 22.67% 權益。你願意推，靠的是小盲不想再花 15bb 跟注，放掉了一批領先你的牌。',
      '如果小盲直接推，裡面有 JTs、QTs 等 K high 目前領先的牌，K5o 估計有 35.15%。這已經比被跟時高出一大截，卻仍低於跟注所需的 36.89% 籌碼門檻。比較原解的獎金 EV，還要考慮跟輸就出局的代價。'
    ],chart:chart('大盲拿 K5o，對小盲三種範圍的估計攤牌權益',()=>[
      ['加到 15bb',against(sb,'K5o','R15')],['加到 15bb 再跟',against(finalCall,'K5o','C')],
      ['直接推 30bb',against(sb,'K5o','R30')]
    ],'第一列還包含小盲稍後會棄的牌。第二列才是大盲推完被跟的估計權益。第三列是小盲先推，要和跟注價格比。')},
    {title:'同樣帶一張 K，為何不能把三手都照著 K5o 推？',paragraphs:[
      'K4o 和 K5o 都擋到 KK 和 AK。小盲會棄的 A4o 原本約 0.96 組，A5o 約 2.18 組。拿 K4o，少擋到一些會棄的牌，聽起來還更適合推。',
      '但小盲跟注時，K4o 的估計權益約 22.20%，稍低於 K5o。原解裡，K4o 推的 EV 略低於棄牌，仍有約 16% 推，K5o 只略高於棄牌就推了約 97%。兩手都接近打平，這麼細的差距可能有收斂誤差。',
      '實戰若對手改拿 A8o 平跟 7.5bb，少了五組多能被你推走的牌。假設其他牌都沒變，你再看到 15bb，就要先重估棄牌率。K5o 原來只有一點優勢，別把 97% 當成保證。'
    ],chart:chart('剩 250 人，大盲對 15bb 推到 30bb 的獎金 EV 減去棄牌 EV',()=>kings.map(h=>[h,gap(small,h,'R30','F')]),
      'K6o 推的優勢比較明顯，但面對小盲直接推，K4o、K5o、K6o 三手都棄。',null,' GTOW EV')},
    {title:'離錢圈更近，小盲仍肯棄約四成，還能照推嗎？',paragraphs:[
      '剩 152 人，八家仍各有 30bb。小盲開到 3.5bb，這次大盲的 K5o 約 44% 會加到 8bb。小盲再加到 16bb，K5o 卻有 96.29% 棄牌。少數仍會推，推的 EV 卻比棄牌低 0.39169，罕見分支的頻率可能受收斂影響。比賽階段、加注尺寸和雙方範圍都變了。',
      '小盲遇到你推仍約 38.16% 棄牌。可是他面對 8bb 時，只有約 1.99% 會先加到 16bb。從這一步的逐手頻率估計，約 1.64 組加到 16bb，最後回應只列出約 1.40 組，兩個數字都還沒扣掉你的底牌。',
      '明細裡 A6o 會棄，AKs、AA、KK 會跟。能用這幾手確認有誰打到最後，卻不能只拿這八種有明細的牌，重算一個精確的 K5o 被跟權益。圖裡的整體棄牌率直接取自原解。'
    ],chart:chart('小盲加到 15bb 或 16bb 的頻率，以及遇到大盲再推後的棄牌率',()=>[
      ['250 人 · 加到 15bb',rate(sb,'R15')],['152 人 · 加到 16bb',rate(late,'R16')],
      ['250 人 · 再棄牌',rate(finalCall,'F')],['152 人 · 再棄牌',rate(lateCall,'F')]
    ],'前兩列從小盲遇到大盲的 3bet 開始算。後兩列只看小盲已用這個尺寸再加注，又遇到大盲推 30bb 的情況。',['raise','raise','fold','fold'])}
  ],
  transfer:'剩 152 人，小盲直接把你的 8bb 加到 30bb。還能拿他「遇到再推會棄約四成」替 K5o 找跟注的理由嗎？',
  resolution:'小盲已經全下，你再補 22bb 就直接攤牌。K5o 每次都棄牌，跟比棄牌少 4.31754 個獎金 EV 單位。連先前那個 16bb 的範圍都沒出現，那張棄牌表自然也用不上。',
  rule:'先看誰還能棄牌。你能再推，就查會被推走的牌、自己擋掉的牌和被跟時的權益。只剩跟或棄，就用對方直接推的範圍重新算價格。'
}];
