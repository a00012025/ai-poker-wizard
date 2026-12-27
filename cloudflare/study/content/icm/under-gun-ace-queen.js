import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';
import {step} from '../final/prize-open-evidence.js';
import {combos,ev} from '../final/seat-evidence.js';
import {subset} from '../pko/range-slice.js';

const root='cold-11617-UTG-';
const sb=root+'SB',bb=root+'BB',back=root+'back',catchJam=root+'catch';
const bigBlind=root+'jam-BB',full=root+'jam-back';
const hands=['AQs','AQo','AKo'];
const sizes=[['4.5bb','R4.5'],['34bb','R34']];

export const underGunAceQueen=[{
  id:'under-gun-ace-queen',title:'UTG 有 22bb，小盲加到 4.5bb 或推到 34bb，AQs 要跟哪一注？',
  focus:'AQs',holding:'AsQs',
  tags:['翻前','ICM','泡沫前','千人賽','UTG','SB','BB','非對稱碼量','22bb','36bb','3bet','AQs','AKo'],
  nodeIds:[back,full,'t11617-UTG',sb,bb,bigBlind,catchJam],
  focusByNode:{[sb]:'AKo',[bb]:'QQ',[bigBlind]:'QQ',[catchJam]:'AJo'},
  pressurePreset:{track:'near',remaining:152,hero:0,villain:6},
  intro:'千人一般賽剩 152 人。你在 UTG 有 22bb，拿 A♠️Q♠️ 開到 2bb。中間五家棄牌，小盲有 36bb，加到 4.5bb，大盲有 34bb，棄牌。你補 2.5bb 就能看翻牌，這手約 98% 平跟。',
  question:'換成小盲直接推到 34bb，大盲一樣棄牌。你補完最後 20bb，能爭的底池有多大？',
  feedback:'兩人各放 22bb，算上大盲留下的 1bb 和全桌前注 1bb，最後爭 46bb。小盲多推的 12bb 退回去。這次 UTG 拿 AQs 每次都棄。兩個尺寸裡，小盲拿 AKo 的組數其實很接近。',
  sections:[
    step('兩次都輪回 UTG，先算還要放多少',[
      '遇到 4.5bb，桌上已有 8.5bb。補 2.5bb，翻牌底池 11bb，有效後手 17.5bb。你在小盲後面行動，可以先看他怎麼打，再決定要不要繼續。',
      '遇到 34bb，眼前雖有 38bb，裡面有 12bb 你拿不到。跟注實際只要補 20bb，最後爭 46bb，單看籌碼需要 43.48% 攤牌權益。小盲輸了還有 14bb，你跟輸卻會出局。',
      '先看 AKo 那兩列。對 4.5bb 完全不跟，對 34bb 卻幾乎每次跟。因為面對 4.5bb，AKo 全部推到 22bb。你只看跟注率，會把最願意打光的牌看成棄牌。'
    ],'大盲棄牌後，UTG 面對小盲兩種尺寸的跟注率',()=>hands.flatMap(h=>[
      [h+' 對 4.5bb',rate(back,'C',h)],[h+' 對 34bb',rate(full,'C',h)]
    ]),'每組第一列只算平跟到 4.5bb，還可以加到 9bb 或推滿 22bb。第二列跟完就打光了。','%','call'),
    step('小盲只跟你打 22bb，為什麼還能推到 34bb？',[
      '小盲行動時，34bb 的大盲還沒棄牌。小盲若推到 34bb，大盲可以再補 33bb 跟注全下。這桌的小盲有 36bb，即使跟大盲打光，自己還能留 2bb。',
      '小盲加到 4.5bb 時，大盲整體約 96.56% 棄牌，還能加到 9bb 或推到 34bb。拿 QQ 有約 12% 加到 9bb。這套解沒提供大盲平跟 4.5bb 的選項。',
      '小盲推到 34bb，大盲整體約 97.82% 棄牌。若他跟了，後面就算 UTG 也跟，兩盲仍得另外爭那兩筆 12bb。以下只看大盲已經棄牌、你和小盲單挑的情況。'
    ],'小盲用哪個尺寸？大盲看到後有多常棄牌？',()=>[
      ['小盲加到 4.5bb',rate(sb,'R4.5')],['小盲推到 34bb',rate(sb,'R34')],
      ['大盲對 4.5bb 棄',rate(bb,'F')],['大盲對 34bb 棄',rate(bigBlind,'F')]
    ],'前兩列從小盲遇到 UTG 開池開始算。後兩列已經知道小盲的尺寸。小盲直接推的機會不到 1%。','%',['raise','jam','fold','fold']),
    step('兩邊都有四組多的 AKo，差別在其他牌',[
      '固定你拿 A♠️Q♠️。小盲原本有十二組 AKo，你拿走一張 A，留下九組。他約 50.78% 加到 4.5bb、49.22% 推到 34bb，分別約 4.57 組和 4.43 組。',
      '把小盲其他手牌也扣掉撞牌的組合，乘上各自使用這個尺寸的頻率。加到 4.5bb 的約有 74.34 組，推到 34bb 的卻只剩約 6.15 組。AKo 在前者只占約 6%，在後者就占了約 72%。',
      '兩邊都先按小盲自己的行動算，還沒重建中間五家和大盲棄了哪些牌。實戰有人只拿 AA、KK 用大尺寸，也有人愛拿小對子推。這個 72% 只適用於眼前的範圍。'
    ],'UTG 拿 AQs，小盲每個尺寸裡有多少比例是 AKo？',()=>sizes.map(([label,code])=>
      [label,subset(opponentGroup(sb,'AQs',code),['AKo']).share]),
    '分母是小盲使用該尺寸的所有組合。若把 72% 當成小盲拿到 AKo 時會推的頻率，就把問題讀反了。'),
    step('翻出一張 A，你想讓小盲拿什麼？',[
      '假設翻牌是 A🔷8☘️3❤️。小盲拿 AJo 或 ATo 時也中頂對，你的 Q 踢腳領先。小盲拿 AKo 就反過來。加到 4.5bb 的牌裡，發翻牌前只扣掉你的底牌，還有約 7.04 組 AJo 和 3.20 組 ATo，兩手都沒有拿去推 34bb。',
      '把每種對戰各抽樣 25 萬次的單挑攤牌權益，照小盲使用該尺寸的組數加權，平手各分一半。發翻牌前，AQs 對 4.5bb 約有 56.62%，對 34bb 卻只剩約 37.27%，已經低於剛才的 43.48% 籌碼門檻。',
      'AQo 對 4.5bb 也有約 54%，卻有約 55% 棄牌。用 A♠️Q🔷 看 K♠️8♠️3❤️，想成花還得轉牌、河牌都來黑桃。換回 A♠️Q♠️，只要再一張黑桃。平跟買到的是看翻牌的機會，翻後能實現多少權益，兩手會有差別。'
    ],'假設一路發到河牌，UTG 對小盲兩種範圍的估計權益',()=>hands.flatMap(h=>sizes.map(
      ([label,code])=>[h+' 對 '+label,against(sb,h,code)])),
    '平跟到 4.5bb 後仍有下注，不能把這一列當成跟注的實際收益。AQo 平跟比棄牌低 0.00013 個獎金 EV 單位，兩個動作很接近。'),
    step('如果你推 22bb，剛才那些弱 A 還在嗎？',[
      '回到小盲加到 4.5bb、大盲棄牌。這次你推到 22bb，小盲還要補 17.5bb 爭 46bb。他整體約 68% 棄牌。先把你的底牌蓋起來，單看小盲做過哪些選擇。',
      '小盲加到 4.5bb 的牌裡，約 9.39 組 AJo、6.80 組 AQo 遇到全下都會棄牌。要是你拿 AQs，剛才想讓小盲一起中頂對的 AJo，連翻牌都看不到了。小盲自己拿 AQs 則每次只跟最初的 2bb，根本不會走到這裡。',
      'TT 恰好相反。小盲第一次約 84% 平跟，只有約 0.95 組先加到 4.5bb。這不到一組遇到 22bb，每次都會跟。最後那張表上寫 100% 跟注，不能把六組 TT 全算進去。'
    ],'未扣 UTG 底牌，小盲有幾組加到 4.5bb，又有幾組跟注 22bb？',()=>['AJo','AQo','TT'].flatMap(h=>[
      [h+' 先加注',handCombos(sb,h,'R4.5')],[h+' 再跟注',handCombos(catchJam,h,'C')]
    ]),'兩個數字都從原始組合數算起。最後的跟注率則只看已經加到 4.5bb 的那一部分。',combos,['raise','call','raise','call','raise','call']),
    step('為什麼 AKo 不怕把 AJo 趕走？',[
      'AKo 和 AQs 都會讓一部分踢腳較小的 A 棄牌。差別在於真的打光時，AKo 遇到對面的 AKo 還能平分很多底池，AQs 遇到 AKo 則常輸在踢腳。拿走一張 K 也把小盲會跟的六組 KK 減成三組。',
      '照剛才的方式估，UTG 若推到 22bb 再被跟，AKo 約有 37.45% 權益，AQs 約 30.39%。這是按小盲有明細的跟注組合試算，另有約 0.01 組加到 4.5bb 的牌沒列最後回應。AQs 在原解裡沒有推，這裡是拿它試一次。',
      '回到 UTG 的獎金 EV。AKo 推比平跟多 0.1723，AQs 推比平跟少 0.04716。AA 被跟當然很強，直接推卻比平跟少約 0.34。面對 4.5bb，AA 約一半平跟、一半加到 9bb，兩個動作都留給對方繼續打的機會。'
    ],'小盲加到 4.5bb 後，UTG 推 22bb 的獎金 EV 減去平跟 EV',()=>['AQs','AKo','JJ','AA'].map(h=>[h,gap(back,h,'R22','C')]),
    '圖上只比推和平跟。AA 還有一個加到 9bb 的選項，和它平跟的 EV 只差 0.0005。',ev),
    step('小盲直接推時，能從跟注率找出最低一對嗎？',[
      '這次才換回小盲直接推 34bb、大盲棄牌。UTG 拿 AQs 跟比棄少 3.27578，原解全部棄牌。AKo 跟比棄多 0.25925，約 99.79% 跟。這兩手差得很遠。',
      '再看 TT、JJ、QQ。表上跟注 EV 都高於棄牌，TT 卻只跟 9.43%，QQ 也只跟 16.28%。小盲推 34bb 原本就只占約 0.59%，這條少見路線的頻率和 EV 並不一致，可能有收斂誤差。',
      '遇到這種情形，先問對手的全下範圍裡，AKo 真的有剛才那麼多嗎？若他把 AKo 大多留給 4.5bb，只拿高對子推，TT 對全下的權益就要重估。不要照著 9.43% 把 TT 定成精確的跟注邊界。'
    ],'小盲直接推 34bb，大盲棄牌，UTG 跟注的獎金 EV 減去棄牌 EV',()=>['TT','JJ','QQ','AKo'].map(h=>[h,gap(full,h,'C','F')]),
    '這四手跟注的 EV 都比棄牌高。再看各自的跟注頻率，前三手和最後一手相差很大。',ev)
  ],
  transfer:'把 A♠️Q♠️ 換成 A♠️J♠️。小盲一樣加到 4.5bb，大盲棄牌，UTG 願意繼續嗎？',
  resolution:'AJs 約 96% 平跟，改成 AJo，UTG 原先開到 2bb 的 3.47 組都會棄牌。AJo 若平跟，獎金 EV 比棄牌低約 0.15。兩手都擋到 AA 和 AK，能不能用兩張底牌一起成花仍有差別。',
  rule:'先扣掉單挑時必須退回的籌碼。再按對手的尺寸數一次組合，尤其要看哪些較弱的牌能一起看翻牌、哪些只要你推就會棄。'
}];
