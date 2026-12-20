import matches from './matchups.json' with {type:'json'};
import {boardPicker} from './board.js';
import {handClass} from './hand-classes.js';
import {familyExplorerPath} from './family-explorer.js';
import {familyLines} from './family-lines.js';
import reports from './flops-data.json' with {type:'json'};
import {families} from './flops.js';
import {boardText as face} from './notation.js';

const groups=reports['30-BTN-ip'].groups;
const guide={
  trips:[
    'KKK 上拿 55，已經有葫蘆，還需要保護嗎？','假設 BB 拿 QJo。讓他免費看轉牌，這手小葫蘆要躲哪幾張？',
    'all','bet','小口袋對最怕哪張轉牌？',
    'KKK 上，55 組成 KKK55，領先 QJo。轉牌開 Q 或 J，對手會做出更大的葫蘆。還有一張容易漏掉的 K♠️。公牌變四條，改比踢腳，對方的 Q 贏你的 5。只看轉牌，三張 Q、三張 J 和最後一張 K，合計七張能反超。',
    'BTN 有六組 55，BB 的跟注範圍卻連一組都沒有。大盲拿 55 面對 2.1bb 已在翻前全下。換成 BTN 拿 AQ，碰到 BB 的 QJ，兩家都是三條，AQ 靠 A 踢腳領先。這時打小注，還有機會向較弱的高張收錢。',
    '把公共的三條遮起來，重新排一次口袋對和高張踢腳的強弱。','換成 222，口袋 33 會怕什麼？','轉牌和河牌如果連開兩張 8，公牌的 22288 就比 22233 大。對手如果拿更大的口袋對，翻牌當下就已經領先 33。'],
  pairHigh:[
    'QQ6 只剩兩張 Q，拿 77 還有價值嗎？','對手拿 A6 跟注，或拿 KJ 蓋牌，哪個結果對 77 有利？先把紅心聽牌放一邊，看看這兩手各有幾張牌能反超。',
    'pairLow','small','同一筆小注，能向 6x 收錢，也能打掉高張',
    '先把翻牌改成 Q♠️Q🔷6☘️，排除正門同花聽牌。77 對上 A6，雙方都有兩對，QQ77 贏 QQ66，A 踢腳還用不上。A6 還有三張 A 和兩張 6 能在轉牌反超。換成 KJ，雖然現在落後 77，轉牌卻有三張 K、三張 J 可以反超。小注如果讓 A6 跟、KJ 蓋，就同時拿到薄價值也保護了 77。',
    '把 6 換成 K，KQ 變成葫蘆，KJ、KT 的兩對都贏 77。原本希望打掉的 KJ，現在有充分理由跟這個小注。這就是為什麼同樣一對 Q，旁邊那張牌值得單獨拿出來看。',
    '疊對旁邊那張牌，決定了哪些更差的牌還願意跟小注。','77 看到 KQQ，還能找 K6 拿薄價值嗎？','K6 現在是 KKQQ，77 只有 QQ77。要打薄價值，得另外找出願意跟的更差牌。'],
  pairLow:[
    'J88、K55 和 992 都是低疊對，能一起記嗎？','如果 BB 用 J7 跟注，99 已經落後。把公牌的一對 8 遮住，先看那張 J，再把這個方法用在 K55 和 992。',
    'pairHigh','bet','低疊對也可能配一張高牌',
    '把 J88 換成 K55，仍然拿 99，對方只要有一張 K 就領先。換成 992 拿 88，對方拿 A2 還是落後，因為 9988 贏 9922。兩手口袋對都比公牌最大點數小，卻只有後者能向對手配到旁牌的組合拿價值。',
    '還要看誰比較容易有三條。假設 BB 用 65o 跟進來，K55 就有三條，992 卻只剩公牌那一對。在 K55，牌堆裡只剩兩張 5。BTN 願意開池的 5x 和 BB 願意跟注的 5x 可能差很多。',
    '比較疊牌點數、旁牌和自己口袋對三者的順序。','K55 把 99 換成 AA 呢？','現在單張 K 變成可以拿價值的目標了。對方還是有 5x，選尺寸時還得看這些三條會怎麼回應。'],
  mono:[
    '三同花的 K72、764 和 AJT，差別在哪裡？','現在是頂對頂踢腳，再來一張黑桃就成花。把手裡的 A♠️ 換成 A☘️，自己少了哪些贏法，對方又多了哪些成花？',
    'rainbow','bet','A❤️ 在手上，還是在公牌上？',
    '在 K72，手上的 A♠️ 讓 BB 少了所有 A♠️ 搭另一張黑桃的成花。接著把翻牌換成 7❤️6❤️4❤️，手牌改拿 A❤️K☘️。最大花聽還在，頂對卻變成 A 高。如果改拿 A☘️K☘️，對方就可能拿到 A❤️9❤️ 這樣的成花。轉牌即使再掉一張紅心，A☘️K☘️ 也還沒成花。',
    '再看 A❤️J❤️T❤️，A❤️ 就在桌上，雙方都拿不到。A☘️K☘️ 從 A 高變成頂對，K❤️Q❤️ 更已經是皇家同花順。比較兩個三同花面，要一起看哪些高張中對、哪些組合能做出最大的花。',
    '先看最大的同花牌在誰手上，再數自己擋掉哪些成花。','7❤️6❤️4❤️ 拿 K❤️Q❤️ 是不是 nuts？','還有 A❤️ 搭紅心的更大花，以及 8❤️5❤️ 這樣的同花順。要再對照 BB 的跟注範圍。'],
  run:[
    '765、543 和 A32 都是三連，能成順的底牌差幾種？','除了超對和雙頭順聽牌，這兩張 8 還擋住了哪些已經成順的底牌？把翻牌換成 543 和 A32，再算一次。',
    'all','bet','先數能成順的點數組合',
    '先只看點數。765 上能成順的是 98、84 和 43。手裡兩張 8 會讓前兩種各少一半，43 卻一組都沒少。換成 543，A2、62、76 都能成順。換成 A32 則只有 54，這兩張 8 完全沒擋到。這還沒把翻前範圍放進去，光是點數就從三種變一種，而且 A32 同時讓不少 Ax 中了頂對。',
    '回到 7🔷6☘️5☘️，先把指定的 88 放回去，對照兩邊剛看到翻牌時的整個範圍。BTN 開池有完整 16 組 98，卻沒有 84 和 43。BB 則保留了 4 組 84s、16 組 43，光是這兩種就比 BTN 全部的順子還多。要比較兩邊成順的比例，還得各自除以整個到達範圍的組合數。',
    '三連面先列出哪些底牌能成順，再按 BTN 開池和 BB 跟注的頻率估算雙方各有幾組順子。','QJT 最好的順是什麼？底端還有誰？','AK 是天順，K9 和 98 也有順。還要檢查 BB 有多少 AK 在翻前就加注了。'],
  gap1:[
    'T87 上拿 99，擋到對手多少順子？','9 剛好補上公牌的缺口。假如 BB 拿 J9 或 96，每一手還能有幾組順子？',
    'gap2','bet','把兩張 9 從大盲的範圍裡扣掉',
    '先退回 T❤️8🔷7☘️ 剛發出、大盲還沒行動時。BB 的翻前跟注範圍有 4 組 J9s、12 組 J9o。96 也一樣，4 組 96s 加上 12 組 96o。這 32 組都是順子。指定 BTN 拿 99 之後，每一張 J 和 6 都只剩兩張 9 可以搭，順子也就少了一半。',
    '換個角度，BB 的 A9、K9 還有 6 或 J 可以補順，可能拿來過牌加注。BTN 手上的兩張 9 也會擋掉這些半詐唬。若遇到加注，不能只因為少了 16 組順子就多跟，還得看對方少了多少較弱的牌。',
    '評估阻擋牌（blocker）時，價值牌和詐唬牌各少幾組，都要算進去。','T87 拿 95，掉 6 能放心打光嗎？','95 能用 9 成順，但 J9 原本就有更大的順，還得看花色和深度。'],
  gap2:[
    'J97 和 632 都缺兩個點數，AK 有幾張牌能反超？','假設 BB 拿 JT，再開 A 或 K，你就能反超。換到 632，對手拿 A6，開 A 又會讓誰領先？',
    'run','small','一張 A 可以同時幫到兩邊',
    '先算第二手。632 上只有 54 能直接中順。轉牌開 A，AK 中頂對，但對方拿 A6、A3、A2 卻升級成兩對，拿 54 也依然領先。要把六張高牌全部算成乾淨 outs 會太樂觀。',
    '回到 J97，同樣只有一組點數能成順，這次是 T8。假設 BB 跟進來的是 JT，轉牌開 A，AK 翻成領先，JT 在河牌還能靠 8 補順。考慮拿頂對收多少價值時，也要估算這類落後的牌還有多少機會反超。',
    '拿兩張高牌時，先排除那些讓自己中對、卻同時讓對手變得更強的牌，再估算真正能反超的機會。','632 拿 54，Turn 掉 4 有差嗎？','現在對方只要一張 5 也有六高順，75 還能做更大的順。'],
  broad:[
    '有兩張高牌，頂對該找誰拿價值？','頂對打價值，除了 Tx，還有多少 QJ、Q9 和紅心聽牌願意跟？把 J☘️ 換成 J❤️，對手會少哪一組特別強的聽牌？',
    'king','bet','同樣沒中對子，能跟的理由差很多',
    'KT5 上，QJo 等 A 或 9 就能成順，Q9o 只有 J 能補順。BTN 拿 KJ，還會拿走一張 J，BB 能有的 QJ 也變少了。比較不同踢腳時，除了看能贏哪些 Kx，還要看擋掉多少願意跟注的聽牌。',
    '對照 K73，QJ 已經沒辦法一張補順。假如沒有同花聽牌，面對同樣大小的下注，QJ 就少了一個跟注的理由。即使兩個牌面都能向弱 Kx 收錢，大注能留住的聽牌仍有差別。',
    '把能付錢的次對和高 equity 聽牌分開算。','KT5 拿 KQ，對方 QJ 從幾組變幾組？','先不算翻前頻率，QJ 從 16 組變 12 組。若只算 QJs 就只少一組。'],
  aceDry:[
    '從 A62 換到 A84，KK 和 65s 下注各想得到什麼？','假設打小注能讓 BB 蓋掉 QJ。就算讓他免費看到一張 Q 或 J，KK 也還是領先。換成更弱的牌，打掉 QJ 的價值會怎麼變？',
    'aceWet','bet','先問更差的牌願意跟多少',
    '先把翻牌換成 A♠️8🔷4☘️，仍然是單 A 彩虹。KK 有機會向 8x 拿價值。對上 QJ，就算免費讓對方看一張 Q 或 J，KK 都還領先。現在把手牌換成 6♠️5♠️，雖然有 7 可以補順，眼前卻連 K 高都贏不了。這時打掉 QJ，等於讓一手領先的牌直接放棄底池。',
    '換到 BB 拿 8x 面對小注，光知道 BTN 有多少 Ax 還不夠。沒中 A 的牌裡，65 是 8x 能贏的半詐唬，KK 卻還是領先 8x。判斷能不能跟，要把這兩類分開算。',
    '幾乎整個範圍都下注時，練習重點就放在每手牌該用多大尺寸。','A84 彩虹是不是代表沒有聽牌？','65、76、75 都有一張能補順的點數。彩虹只排除了正門同花聽牌。'],
  aceWet:[
    'A64 多了同花聽牌，持續下注會少很多嗎？','這手頂對只帶一張紅心，還得連來兩張紅心才能成花。對手如果已經有兩張紅心，BTN 會多過牌，還是繼續下注但調整尺寸？',
    'aceDry','small','同樣拿 AK，換一張 K 的花色',
    'A❤️6🔷4❤️ 上，A♠️K❤️ 可以擋到 K❤️Q❤️、K❤️J❤️。換成 A♠️K☘️，這些願意繼續的聽牌又回來了。拿著 K❤️，還得在轉牌和河牌連續開出紅心才會成花。',
    '另一邊 75 已經有 3 和 8 可以補順，拿 7❤️5❤️ 還多了同花聽牌。這類強聽牌既能跟注也能加注。拿 AK 選尺寸時，可以先看手上的 K 擋掉哪些跟注或加注。兩組的平均小注率即使接近，帶 K❤️ 和不帶 K❤️ 的 AK 仍可能採用不同打法。',
    '兩同花面上，先分清楚手牌是正門花聽還是後門花聽，再看擋掉哪些原本會跟注的牌。','如果 A 在桌上但不是紅心，哪裡會變？','A❤️ 回到雙方的可用手牌。A❤️Q❤️ 可能同時有頂對與最大同花聽牌，原本 K❤️ 的影響得重算。'],
  king:[
    'K72、Q73 和 A73，哪一手頂對更需要保護？','頂對拿 9 當踢腳。BB 拿著 A8，現在落後，轉牌出 A 就能反超。頂對從 K 換成 Q 或 A，還要躲哪些高張？',
    'aceDry','bet','哪些高張會讓頂對變成第二對？',
    '換成 Q73 拿 Q9，仍然是頂對配 9 踢腳。假設對方真有 AK，轉牌就要躲三張 A、三張 K。換成 A73 拿 A9，已經沒有比 A 大的點數。這時更該留意對手跟進來的 Ax 裡，有多少踢腳比 9 大。',
    '在這組解，BB 沒有平跟 AK，KJ 和 A8 卻都會平跟。拿 KJ 要等 K，拿 A8 才是等 A。估算 Q9 需要多少保護，要按兩手的實際跟注頻率算。',
    '把可能的高張放回翻前跟注範圍，再看自己需要多少保護。','Q73 拿 AQ，對手拿 A8，Turn A 誰比較開心？','AQ 中了頂兩對，A8 雖然也中頂對，還是落後。'],
  jack:[
    'J53 拿 88，最怕轉牌掉什麼？','先排除同花聽牌。BB 若拿 KQ，轉牌開 K 會反超你。對方換成 76，哪個點數才真的會讓 88 落後？',
    'king','bet','KQ 和 76 想等的牌完全不同',
    'J53 上，88 對 KQ 有六張 K 或 Q 要躲。如果下注能打掉 KQ，就能保護 88。換成 76，轉牌開 K，76 仍落後，開 4 卻能補順。要判斷過牌的代價，得看 KQ 和 76 各有多少組合，又有多少會在翻牌面對下注時棄牌。',
    '對 BTN 的開池，大盲拿 KQo 約一半平跟，76s 卻全部平跟。這個差距會影響對手更常拿哪一種牌看到轉牌。還要把翻牌下注的影響分開看，聽牌有沒有理由繼續，跟手上的花色也有關係。',
    '先鎖定一手對方可能跟的牌，再說哪張 Turn 是壞牌。','J53 拿 J8，掉 8 就一定安全嗎？','J8 雖然升級成頂兩對，還是輸給暗三條。對方如果拿 76，河牌也能靠 4 或 9 補順。'],
  small:[
    '973 上拿 AQ，打掉一對 3 和打掉 KJ 差在哪？','假設你下注，BB 拿 KJ 蓋掉。換成拿 43s 蓋掉，你同樣收下底池，這筆下注賺錢的原因有什麼不同？',
    'jack','small','先比較過牌攤牌時誰領先',
    '翻牌 9❤️7❤️3🔷，BTN 拿 A☘️Q🔷，BB 若有 K☘️J🔷，目前落後，轉牌開 K 或 J 就能反超。假如 BB 拿 43s 裡的 4☘️3☘️，一對 3 已經領先。假設下注能打掉兩手牌，讓 KJ 蓋是保護，讓一對 3 蓋則是詐唬。',
    '同樣是 43s，換成 4❤️3❤️ 就多了同花聽牌。再看 86，轉牌開 5 或 T 都能補順。假設 BB 在翻牌蓋掉不少 KJ，卻留下大部分 86，轉牌開 5 就要特別小心。打第二槍之前，先看 BB 過牌跟注後剩下什麼。',
    '先分清楚打掉的是領先的牌，還是落後卻有機會反超的牌。被跟後，從對手留下來的牌規劃第二槍。','973 上拿 AK 跟 AQ，若對方是 KJ，掉 K 對誰有利？','AK 和 KJ 都中頂對，AK 踢腳更大，AQ 卻被反超。兩手都是兩高張，需要保護的程度不同。']
};


export function compareAceBets(reports){
  const counts={total:0,lessBet:0,lessSmall:0};
  for(const {pot,defender,ip,oop} of reports){
    if(pot!=='3bet') continue;
    const g=[ip,oop].find(p=>p?.actor===defender)?.groups;
    const dry=g?.aceDry,wet=g?.aceWet;
    if(![dry?.bet,wet?.bet,dry?.small,wet?.small].every(Number.isFinite)) continue;
    counts.total++;
    if(wet.bet<dry.bet) counts.lessBet++;
    if(wet.small<dry.small) counts.lessSmall++;
  }
  return counts;
}

function aceThreeBet(){
  const {total,lessBet,lessSmall}=compareAceBets(matches);
  const co=matches.find(m=>m.depth===50&&m.pot==='3bet'&&m.opener==='HJ'&&m.defender==='CO').ip.groups;
  const bb=matches.find(m=>m.depth===30&&m.pot==='3bet'&&m.opener==='BTN'&&m.defender==='BB').oop.groups;
  const larger=g=>(g.bet-g.small).toFixed(2);
  return {
    title:'換成 3bet pot，少下注就代表少打小注嗎？',
    paragraphs:[
      `剛才 30bb BTN 對 BB 的單加注底池，單 A 彩虹和兩同花的 c-bet 率都是 ${groups.aceDry.bet}%。換到單挑 3bet pot，按位置、碼量和翻前行動線分開看。在 3bet 方有完整資料的 ${total} 條線裡，從彩虹換成兩同花，有 ${lessBet} 條的總下注率下降，有 ${lessSmall} 條的小注率下降。小注指四成池以內的下注。沒位置時看第一個行動，有位置時看對手過牌後的決策。`,
      '這兩組用的是同樣 22 種點數搭配，按花色組合數加權。拿 A❤️6🔷4☘️ 對照 A❤️6🔷4❤️，K❤️Q❤️ 從後門花變成正門花聽，面對小注多了跟注或加注的理由。拿空氣牌想靠小注收池，得先問對手有多少這樣的牌。即使整組的下注率下降，也不能推論每一個翻牌面換個花色都會少打。',
      `50bb，HJ 開到 2.3bb，CO 3bet 到 6.9bb，HJ 跟注，翻牌過牌。從彩虹換成兩同花，CO 總下注從 ${co.aceDry.bet}% 降到 ${co.aceWet.bet}%。從下圖可以看出，小注降幅更大，超過四成池的下注反而從 ${larger(co.aceDry)}% 增加到 ${larger(co.aceWet)}%。`,
      `30bb，BTN 開到 2.1bb，BB 3bet 到 8.2bb，BTN 跟。BB 先行，總下注從 ${bb.aceDry.bet}% 降到 ${bb.aceWet.bet.toFixed(2)}%，還是幾乎全打。這次小注卻增加了，因為超過四成池的下注從 ${larger(bb.aceDry)}% 降到 ${larger(bb.aceWet)}%。所以看到兩同花，先分清楚這條線多了多少過牌，再看留下來下注的牌用多大尺寸。`
    ],
    chart:{after:2,label:'小注佔整個範圍的比例 · 50bb CO 對 HJ、30bb BB 對 BTN',unit:'%',rows:[
      ['CO 彩虹',co.aceDry.small],['CO 兩同花',co.aceWet.small],
      ['BB 彩虹',bb.aceDry.small],['BB 兩同花',bb.aceWet.small]
    ]}
  };
}

const names={all:'全部翻牌',rainbow:'所有彩虹面',...families};
const textureName=key=>names[key]+(key==='king'||key==='jack'?' 高牌面':'');
// Each opening hand is also present in the linked, pre-check equity sample.
const firstHands={
  trips:['KhKdKc','5d5c'],pairHigh:['QhQd6h','7d7c'],pairLow:['Jh8h8d','9d9c'],
  mono:['Ks7s2s','AsKd'],run:['7d6c5c','8h8d'],gap1:['Th8d7c','9d9c'],
  gap2:['Jh9d7c','AcKd'],broad:['KhTd5h','KdJc'],aceDry:['Ad6s2h','KdKc'],
  aceWet:['Ah6d4h','AsKh'],king:['Ks7d2h','Kc9d'],jack:['Jd5h3h','8d8c'],
  small:['9h7h3d','AcQd']
};
const examples={
  trips:'在下方權益圖看 K❤️K🔷K☘️。BTN 的 5🔷5☘️ 對整個 BB 範圍有約 72% 權益。即使對上 QJo 領先，還得把持有最後一張 K 的四條算進去。',
  pairHigh:'把彩虹面換成權益圖的 Q❤️Q🔷6❤️。BTN 的 7🔷7☘️ 約有 71% 權益，7❤️7☘️ 約 72%。手裡一張紅心只能聽後門花，兩組權益只差約 1 個百分點。',
  pairLow:'權益圖裡的 J❤️8❤️8🔷 比較像 K55。BTN 拿 9🔷9☘️ 雖然已經輸給 Jx，對 BB 全範圍的權益仍有約 67%。能不能打價值，要再看面對下注願意繼續的牌裡還有多少輸給 99。',
  mono:'打開權益圖，固定 K♠️7♠️2♠️。A☘️K🔷 和 A♠️K🔷 都是頂對頂踢腳，BTN 的權益卻從約 75% 增加到 92%。A♠️ 同時擋掉對方最大的成花，自己再等一張黑桃就能成花。',
  run:'在 7🔷6☘️5☘️，BTN 的 8❤️8🔷 對 BB 全範圍約有 75% 權益。兩張 8 擋到 98 和 84，手上還有超對和兩頭順聽牌。即使 BB 有不少順子，這手仍能靠多種方式贏。',
  gap1:'權益圖的 T❤️8🔷7☘️ 上，BTN 拿 9🔷9☘️ 對 BB 全範圍有約 77% 權益。這個數字包括還沒成對的高張。若面對加注，分母就要換成 BB 願意加注的那部分牌。',
  gap2:'在 J❤️9🔷7☘️，BTN 拿 A☘️K🔷 對大盲整個範圍的權益約 50%。這裡還有許多比 AK 小的高張。只拿 JT 這類已成對的牌來算，就會低估 AK 過牌攤牌的價值。',
  broad:'同樣在 K❤️T🔷5❤️，BTN 的 K🔷J☘️ 約有 83% 權益，K🔷J❤️ 約 86%。J❤️ 擋住 Q❤️J❤️ 這類強聽牌。拿著 J❤️ 比較不怕被反超，也少了一手可能願意付大注的牌。',
  aceDry:'換到權益圖的 A🔷6♠️2❤️，BTN 拿 K🔷K☘️ 仍有約 85% 權益。雖然公牌有 A，BB 的範圍還有很多沒中對和只中小對子的牌。要決定打多大，得再看其中哪些會跟。',
  aceWet:'對照 A❤️6🔷4❤️ 的權益圖，BTN 拿 A♠️K☘️ 約有 84% 權益，A♠️K❤️ 約 87%。這是兩手對上大盲整個範圍的差距。哪一手更想打大注，還要看大盲跟注後會留下哪些牌。',
  king:'看看同組的 K♠️7🔷2❤️，BTN 拿 K☘️9🔷 約有 88% 權益。這次只剩 A 比頂對大。對手拿 A8，開 A 會反超你，拿 KJ 則是原本就領先你。',
  jack:'回到 J🔷5❤️3❤️，BTN 的 8🔷8☘️ 約有 66% 權益。把 BB 的 7☘️6☘️ 換成 7❤️6❤️，同樣能等 4 補順，後者卻還有正門同花聽牌。要估計下注能打掉幾組 76，得再按花色拆開。',
  small:'打開 9❤️7❤️3🔷 的權益圖，BTN 拿 A☘️Q🔷 約有 51% 權益，換成 A❤️Q🔷 則是 54%。拿走 A❤️，大盲少了一批最大的同花聽牌，自己還有機會連開兩張紅心追成花。',
};
export const familyLessons=Object.keys(families).map(family=>{
  const [title,story,other,metric,subtitle,first,second,rule,transfer,resolution]=guide[family];
  const [board,combo]=firstHands[family];
  const g=groups[family],ref=groups[other];
  const {question,heading,depth,nodeIds,sections}=familyLines[family];
  const a=g[metric], b=ref[metric];
  const gap=Math.abs(a-b);
  const target=metric==='small'?'打小注':'持續下注';
  const [more,less]=a>b?[family,other]:[other,family];
  const diff=gap<1?`${names[family]}和${names[other]}的${metric==='small'?'小注率':'下注率'}相差不到 1 個百分點。`:
    `${textureName(more)}比${textureName(less)}${metric==='small'?'更常打小注':'更常下注'}，差約 ${gap.toFixed(1)} 個百分點。`;
  const rows=[[names[family],a],[names[other],b]];
  const bb=reports['30-BTN-bb'].groups[family];
  const bounds=g.max.bet-g.min.bet < .1 ?
    '30bb 時，組內最高和最低下注率相差不到 0.1 個百分點。要理解手牌之間的差異，下一步得看下注尺寸。':
    `回到 30bb，這 ${g.n} 類翻牌裡，${face(g.min.board)} 只打 ${g.min.bet}%，${face(g.max.board)} 則打 ${g.max.bet}%。`;
  return {
    spectrum:'c30-BTN-'+board,
    focus:handClass(combo),question,nodeIds,
    family,id:'family-'+family,title,tags:['ChipEV','30bb','BTN vs BB',names[family]],
    intro:`八人等碼 30bb，BTN 開到 2.1bb，只有 BB 跟注。翻牌 ${face(board)}，BB 過牌。你在 BTN 拿 ${face(combo)}。${story}`,
    feedback:`${diff}${metric==='small'?'小注指不超過四成池，分母包含過牌和所有下注。':''}下圖比較 BB 過牌後 BTN 的整體策略。「${names[family]}」這一組包含 ${g.n} 類翻牌，按花色組合數加權。手牌權益則從 BB 還沒行動時算起。`,
    sections:[
      {title:subtitle,paragraphs:[first,second,examples[family]],followCombo:combo,chart:{label:'30bb，BB 過牌後 BTN '+target+'的比例',unit:'%',rows}},
      {title:heading,paragraphs:[
        `固定 BTN 開池、BB 平跟。20bb 開到 2bb，30bb 開到 2.1bb，50bb 開到 2.3bb。換桌時，開池尺寸和雙方的翻前範圍也跟著變。${bb.bet>1?'30bb 時，BB 在這組翻牌有 '+bb.bet+'% 會先領打。':''}下圖只看 BB 過牌後的決策。`,
        bounds,depth
      ],chart:{label:names[family]+'，大盲過牌後 BTN 的持續下注率',unit:'%',rows:[20,30,50].map(d=>[d+'bb',reports[d+'-BTN-ip'].groups[family].bet])}},
      ...(family==='aceWet'?[aceThreeBet()]:sections),
    ],rule,transfer,resolution,
  };
});

export function compareLesson(l){
  if(l.flopStudy)return familyExplorerPath(l.flopStudy);
  return familyExplorerPath({family:l.family,hand:l.focus,combo:l.sections[0].followCombo});
}

export function preview(board){
  return (board.match(/../g)||[]).map(([r,s],i)=>`<span class="ink-${s}" style="--tilt:${i-1}">${r}${face(s)}</span>`).join('');
}

export function familyIndex(el,initialBoard){
  const colors=['var(--mint)','var(--call-light)','var(--coral)','var(--jam-light)'];
  const tiles=familyLessons.map(({family,id,title},i)=>{
    const g=groups[family], color=colors[i<3?0:i<7?1:i<10?2:3];
    return `<a href="#${id}" style="--tint:${color}"><div class="line"><small>F${String(i+1).padStart(2,'0')} / ${families[family]}</small><small>${g.n} 類 ↗</small></div>
      <div class="mini">${preview(firstHands[family][0])}</div><strong>${title}</strong></a>`;
  });
  el.innerHTML=`<section class="atlas">
    <h1>翻牌家族</h1>
    <p>從 30bb BTN 對 BB 出發。先看同一類翻牌中，哪些底牌能成為強牌，再換位置、深度或花色，找出需要調整的地方。</p>
    <div id="board-picker"></div><h2>13 種翻牌結構</h2>
    <details><summary>這 13 組怎麼分？</summary>
      <p>每個翻牌面只歸一組，符合前面的條件就停止分類。先看三條、疊對（T 以上算高）、三同花。接著看三張牌能不能用兩張底牌組成順子，A 也能當 1，按最短跨度分成三連、缺一或缺兩個點數。</p>
      <p>其餘翻牌中，至少兩張 T 以上歸為多高張。只有一張高牌的話，A 高分為彩虹和兩同花，K 高和 Q 高一組，J 高和 T 高一組。剩下的就是低張散面。每張卡片展示該篇開頭的翻牌。報表中的代表牌面則選用最接近組內平均下注率的一張。</p>
    </details>
    <div class="tiles">${tiles.join('')}<a class="more" href="#flops">交叉比較 36 份完整報表　→</a></div></section>`;
  boardPicker(el.querySelector("#board-picker"),families,groups,initialBoard);
}
