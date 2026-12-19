import matches from './matchups.json' with {type:'json'};
import {boardPicker} from './board.js';
import reports from './flops-data.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import {families} from './flops.js';

const suit={s:'♠',h:'♥',c:'♣',d:'♦'};
const face=b=>b.match(/../g).map(([r,s])=>r+suit[s]).join('');
const groups=reports['30-BTN-ip'].groups;
const guide={
  trips:[
    'KKK 已經拿到葫蘆，還需要保護嗎？','牌堆裡只剩一張 K。先想像 22 對上 AQ，哪一手比較想免費看轉牌？',
    'all','bet','小口袋對最怕哪張轉牌？',
    '先只比牌力。KKK 上，22 拿的是 KKK22，領先 AQ。但轉牌只要開 A 或 Q，AQ 就組成更大的葫蘆。即使兩張高牌都沒中，轉牌和河牌連開兩張 8，兩家也只能共用公牌 KKK88 平分底池。小葫蘆下注有個好處，能讓對手放棄這些反超或追平的機會。',
    '不過，打開下方權益圖，22 那格為什麼是灰的？30bb 的 BTN 拿 22 全部棄牌，開到 2.1bb 比棄牌少 0.004bb。輪到 BB 拿 22 面對開池，又會直接 3bet jam。實際沿這條線進翻牌的小對子，可以看圖上的 55。再往下看沒成對的牌，AQ 對 QJ 同樣是三條，AQ 靠 A 踢腳領先，也可能向較差的高張收小注。這時要查的是 BB 翻前把多少強 Ax 拿去 3bet，跟注範圍還剩哪些高張。',
    '把公共的三條遮起來，重新排一次口袋對和高張踢腳的強弱。','換成 222，口袋 33 會怕什麼？','轉牌和河牌如果連開兩張 8，公牌的 22288 就比 22233 大。對手如果拿更大的口袋對，翻牌當下就已經領先 33。'],
  pairHigh:[
    'QQ6 只剩兩張 Q，拿 77 還有價值嗎？','拿 77 打小注，最希望 BB 拿什麼牌跟？如果 BB 蓋掉兩張高牌，77 又賺到什麼？',
    'pairLow','small','同一筆小注，能向 6x 收錢，也能打掉高張',
    '先用 Q♠Q♦6♣ 排除正門花聽。77 對上 A6，雙方都有兩對，QQ77 贏 QQ66，A 踢腳還用不上。換成 KJ，雖然現在落後 77，轉牌卻有三張 K、三張 J 可以反超。小注如果讓 A6 跟、KJ 蓋，就同時拿到薄價值也保護了 77。',
    '把 6 換成 K，KQ 變成葫蘆，KJ、KT 的兩對都贏 77。原本希望打掉的 KJ，現在有充分理由跟這個小注。比較這組下注最少的幾個牌面時，試著找出哪些牌也從落後變成領先。',
    '疊對旁邊那張牌，決定了哪些更差的牌還願意跟小注。','77 看到 KQQ，還能找 K6 拿薄價值嗎？','K6 現在是 KKQQ，77 只有 QQ77。要打薄價值，得另外找出願意跟的更差牌。'],
  pairLow:[
    '同樣低疊對，992 跟 K55 可以一起記嗎？','這組只規定疊到的點數在 9 以下。第三張比對子大或小，會怎麼影響口袋對的價值？',
    'pairHigh','bet','低疊對也可能配一張高牌',
    'K55 上拿 99，對方只要有一張 K 就領先。換成 992 拿 88，對方拿 A2 還是落後，因為 9988 贏 9922。兩手口袋對都比公牌最大點數小，卻只有後者能向對手配到旁牌的組合拿價值。',
    '還要看誰比較容易有三條。假設 BB 用 65o 跟進來，K55 就有三條，992 卻只剩公牌那一對。兩家能拿到的 5 都只剩兩張，但 BTN 願意開池的 5x 和 BB 願意跟注的 5x 可能差很多。',
    '比較疊牌點數、旁牌和自己口袋對三者的順序。','K55 把 99 換成 AA 呢？','現在單張 K 變成可以拿價值的目標了。對方還是有 5x，選尺寸時還得看這些三條會怎麼回應。'],
  mono:[
    '都是三同花，為什麼 764 和 AJT 差這麼多？','假設 BTN 拿 A♥K♣。除了還有幾張紅心能補花，再數一數 BB 少了哪些已經成花的組合。',
    'rainbow','bet','A♥ 在手上，還是在公牌上？',
    '7♥6♥4♥ 拿 A♥K♣ 目前只有 A 高，還沒成花。不過對手所有 A♥ 搭另一張紅心的組合都沒有了。換成 A♣K♣，對方又能拿 A♥Q♥ 這樣的成花來加注。轉牌即使再掉一張紅心，A♣K♣ 也還沒成花。',
    '再看 A♥J♥T♥，A♥ 就在桌上，雙方都拿不到。A♣K♣ 從 A 高變成頂對，K♥Q♥ 更已經是皇家同花順。比較兩個三同花面，要一起看哪些高張中對、哪些組合能做出最大的花。',
    '先看哪張大花在公牌，再數自己擋掉哪些成花。','7♥6♥4♥ 拿 K♥Q♥ 是不是 nuts？','還有 A♥ 搭紅心的更大花，以及 8♥5♥ 這樣的同花順。要再對照 BB 的跟注範圍。'],
  run:[
    '543 和 A32 都是三連，能成順的底牌差幾種？','先試著從 T98 的兩端延伸，找出所有已經成順的底牌。換成 A32，還能往兩端接嗎？',
    'all','bet','先數能成順的點數組合',
    '543 上 A2、62、76 都能成順。A32 則只有 54。這還沒把翻前範圍放進去，光是點數就從三種變一種，而且 A32 同時讓不少 Ax 中了頂對。',
    '換到 T98 又有 76、J7、QJ。QJ 跟 62 都能做出順子，但進到 BTN open、BB call 這條線的比重可能很不一樣。把 QJs、QJo、62s、62o 分開查，才能看出哪一邊實際帶進來的順子較多。',
    '三連面先列出哪些底牌能成順，再按 BTN 開池和 BB 跟注的頻率估算雙方各有幾組順子。','QJT 最好的順是什麼？底端還有誰？','AK 是天順，K9 和 98 也有順。還要檢查 BB 有多少 AK 在翻前就加注了。'],
  gap1:[
    'T87 缺一張 9，拿 9x 都想加注嗎？','9 剛好補上公牌的缺口。另一張底牌是 J、A 或 9，這三手面對下注能用同一個理由加注嗎？',
    'gap2','bet','同一張 9 有三種用途',
    'T87 上 J9 跟 96 都已經中順。換成 A9，6 或 J 來了都能成順，拿 99 還另外有一個對子。BB 拿 99 還有一個效果，BTN 能用來組 J9 和 96 的 9 從四張減為兩張。',
    '同樣兩張 9 也擋到 BTN 可能拿來半詐唬的 A9、K9。若這些牌面對加注原本會蓋，擋掉它們反而讓加注更難直接收池。要衡量阻擋效應，就得把對手會繼續和會棄牌的組合都列出來。',
    '評估阻擋牌（blocker）時，價值牌和詐唬牌各少幾組，都要算進去。','T87 拿 95，掉 6 能放心打光嗎？','95 能用 9 成順，但 J9 原本就有更大的順，還得看花色和深度。'],
  gap2:[
    '632 和 J97 都缺兩個點數，AK 有幾張牌能反超？','拿 AK 看到 632，A 和 K 加起來還有六張。這六張都能放心當成 outs 嗎？',
    'run','small','一張 A 可以同時幫到兩邊',
    '632 上只有 54 能直接中順。轉牌開 A，AK 中頂對，但對方拿 A6、A3、A2 卻升級成兩對，拿 54 也依然領先。要把六張高牌全部算成乾淨 outs 會太樂觀。',
    'J97 上同樣只有一組點數能成順，這次是 T8。假設 BB 跟進來的是 JT，轉牌開 A，AK 翻成領先，JT 在河牌還能靠 8 補順。考慮拿頂對收多少價值時，也要估算這類落後的牌還有多少機會反超。',
    '拿兩張高牌時，先排除那些讓自己中對、卻同時讓對手變得更強的牌，再估算真正能反超的機會。','632 拿 54，Turn 掉 4 有差嗎？','現在對方只要一張 5 也有六高順，75 還能做更大的順。'],
  broad:[
    '有兩張高牌，頂對該找誰拿價值？','K♥T♦5♥ 拿 KJ 打價值，除了 Tx，還有多少 QJ、AQ 和紅心聽牌願意跟？',
    'king','bet','同樣沒中對子，能跟的理由差很多',
    'KT5 上 QJ 掉 A 或 9 就有順，AQ 只有 J 能補順，但 A 也可能反超 KJ。但 KJ 本身拿走一張 J，BB 能有的 QJ 也變少了。比較不同踢腳時，除了看能贏哪些 Kx，還要看擋掉多少願意跟注的聽牌。',
    '對照 K73，QJ 已經沒辦法一張補順。假如沒有同花聽牌，面對同樣大小的下注，QJ 就少了一個跟注的理由。即使兩個牌面都能向弱 Kx 收錢，大注能留住的聽牌仍有差別。',
    '把能付錢的次對和高 equity 聽牌分開算。','KT5 拿 KQ，對方 QJ 從幾組變幾組？','先不算翻前頻率，QJ 從 16 組變 12 組。若只算 QJs 就只少一組。'],
  aceDry:[
    'A84 彩虹，KK 和 65 都能下注，理由一樣嗎？','如果小注能讓 BB 蓋掉 QJ，對 KK 和 65 各有什麼好處？',
    'aceWet','bet','先問更差的牌願意跟多少',
    'A84 上，KK 能向 8x 拿價值。對上 QJ，就算免費讓對方看一張 Q 或 J，KK 都還領先。換成 65，雖然有 7 可以補順，眼前卻連 K 高都贏不了。這時打掉 QJ，等於讓一手領先的牌直接放棄底池。',
    '換到 BB 拿 8x 面對小注，光知道 BTN 有多少 Ax 還不夠。沒中 A 的牌裡，65 是 8x 能贏的半詐唬，KK 卻還是領先 8x。判斷能不能跟，要把這兩類分開算。',
    '幾乎整個範圍都下注時，練習重點就放在每手牌該用多大尺寸。','A84 彩虹是不是代表沒有聽牌？','65、76、75 都有一張能補順的點數。彩虹只排除了正門同花聽牌。'],
  aceWet:[
    'A64 多了同花聽牌，c-bet 會少很多嗎？','比較單 A 彩虹和單 A 兩同花。多了正門花聽以後，BTN 會多過牌，還是繼續下注但調整尺寸？',
    'aceDry','small','同樣拿 AK，換一張 K 的花色',
    'A♥6♦4♥ 上，A♠K♥ 可以擋到 K♥Q♥、K♥J♥。換成 A♠K♣，這些願意繼續的聽牌又回來了。拿著 K♥ 還需要 Turn River 連掉兩張紅心才會成花。',
    '另一邊 75 已經有 3 和 8 可以補順，拿 7♥5♥ 還多了同花聽牌。這類強聽牌既能跟注也能加注。拿 AK 選尺寸時，可以先看手上的 K 擋掉哪些跟注或加注。兩組的平均小注率即使接近，帶 K♥ 和不帶 K♥ 的 AK 仍可能採用不同打法。',
    '兩同花面上，先分清楚手牌是正門花聽還是後門花聽，再看擋掉哪些原本會跟注的牌。','如果 A 在桌上但不是紅心，哪裡會變？','A♥ 回到雙方的可用手牌。A♥X♥ 可能同時有頂對與最大同花聽牌，原本 K♥ 的影響得重算。'],
  king:[
    'Q73 的 Q，跟 A73 的 A 差在哪？','BTN 拿 Q9 中了頂對。BB 翻前跟進來的高張裡，哪些還能在轉牌反超 Q9？',
    'aceDry','bet','哪些高張會讓頂對變成第二對？',
    'Q73 拿 Q9，對上 AK，轉牌有三張 A、三張 K 會讓 Q9 從頂對變成第二對。換成 A73 拿 A9，已經沒有比 A 大的點數。這時更該留意對手跟進來的 Ax 裡，有多少踢腳比 9 大。',
    '不過，BB 翻前真的會拿 AK 跟嗎？就算 AK 幾乎都拿去 3bet，KJ、A8 還各有一張高牌。估算 Q9 需要多少保護，要看這些牌實際跟注多少。下表還包含 K 高和兩同花面，組內平均不能直接當成 Q73 的下注率。',
    '把可能的高張放回翻前跟注範圍，再看自己需要多少保護。','Q73 拿 AQ，對手拿 A8，Turn A 誰比較開心？','AQ 中了頂兩對，A8 雖然也中頂對，還是落後。'],
  jack:[
    'J53 拿 88，最怕轉牌掉什麼？','A、K、Q 都比 88 大。假設 BB 拿的是 76，哪個點數才真的會讓 88 落後？',
    'king','bet','KQ 和 76 想等的牌完全不同',
    'J53 上，88 對 KQ 有六張 K 或 Q 要躲。如果下注能打掉 KQ，就能保護 88。換成 76，轉牌開 K，76 仍落後，開 4 卻能補順。要判斷過牌的代價，得看 KQ 和 76 各有多少組合，又有多少會在翻牌面對下注時棄牌。',
    '再把開池者從 BTN 換成 UTG。開池範圍裡，88 以下的口袋對佔多少？BB 面對前位開池，還會跟進一樣多的 76o 嗎？這兩個數字都可能改變。同樣一張 4，對兩個位置的整體範圍也可能有不同影響。',
    '先鎖定一手對方可能跟的牌，再說哪張 Turn 是壞牌。','J53 拿 J8，掉 8 就一定安全嗎？','J8 雖然升級成頂兩對，還是輸給暗三條。對方如果拿 76，河牌也能靠 4 或 9 補順。'],
  small:[
    '973 拿 AQ，打掉 22 和 KJ 差在哪？','AQ 有兩張高牌。下注能讓 BB 放棄哪些原本領先的牌？又能讓哪些落後的牌放棄追牌？',
    'jack','small','先比較過牌攤牌時誰領先',
    '973 上，AQ 已經贏 KJ。打掉 KJ 的好處，是對方沒機會再靠 K 或 J 反超。22 則領先 AQ，能讓 22 棄牌就是一次成功的詐唬。同一筆下注可以同時有保護和詐唬的效果。',
    '再看 86，轉牌開 5 或 T 都能補順，面對下注就比 KJ 多一個繼續的理由。假設 BB 在翻牌蓋掉不少 KJ，卻留下大部分 86，轉牌開 5 就得特別小心。評估第二槍能打掉多少牌，要從 BB 過牌跟注後剩下的範圍算起。',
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
      '這兩組用的是同樣 22 種點數搭配，按花色組合數加權。拿 A♥6♦4♣ 對照 A♥6♦4♥，K♥Q♥ 從後門花變成正門花聽，面對小注多了跟注或加注的理由。拿空氣牌想靠小注收池，得先問對手有多少這樣的牌。即使整組的下注率下降，也不能推論每一個翻牌面換個花色都會少打。',
      `50bb，HJ 開到 2.3bb，CO 3bet 到 6.9bb，HJ 跟注，翻牌過牌。從彩虹換成兩同花，CO 總下注從 ${co.aceDry.bet}% 降到 ${co.aceWet.bet}%。從下圖可以看出，小注降幅更大，超過四成池的下注反而從 ${larger(co.aceDry)}% 增加到 ${larger(co.aceWet)}%。`,
      `30bb，BTN 開到 2.1bb，BB 3bet 到 8.2bb，BTN 跟。BB 先行，總下注從 ${bb.aceDry.bet}% 降到 ${bb.aceWet.bet.toFixed(2)}%，還是幾乎全打。這次小注卻增加了，因為超過四成池的下注從 ${larger(bb.aceDry)}% 降到 ${larger(bb.aceWet)}%。所以看到兩同花，先分清楚這條線多了多少過牌，再看留下來下注的牌用多大尺寸。`
    ],
    chart:{label:'小注佔整個範圍的比例 · 50bb CO 對 HJ、30bb BB 對 BTN',unit:'%',rows:[
      ['CO 彩虹',co.aceDry.small],['CO 兩同花',co.aceWet.small],
      ['BB 彩虹',bb.aceDry.small],['BB 兩同花',bb.aceWet.small]
    ]}
  };
}

const names={all:'全部翻牌',rainbow:'所有彩虹面',...families};
const focusHands={trips:'55',pairHigh:'77',pairLow:'99',mono:'QQ',run:'88',gap1:'99',
  gap2:'T8s',broad:'KJo',aceDry:'A6o',aceWet:'A5s',king:'QQ',jack:'76s',small:'TT'};
export const familyLessons=Object.keys(families).map(family=>{
  const [title,story,other,metric,subtitle,first,second,rule,transfer,resolution]=guide[family];
  const g=groups[family],ref=groups[other];
  const a=g[metric], b=ref[metric];
  const target=metric==='small'?'用四成池以內的小注':'c-bet';
  const rows=[[names[family],a],[names[other],b]];
  const bb=reports['30-BTN-bb'].groups[family];
  const bounds=g.max.bet-g.min.bet < .05 ?
    '組內最高和最低下注率相差不到 0.05 個百分點。這時比較小注和大注各佔多少，比記總下注率更有用。要知道單手牌選錯尺寸會損失多少 EV，還要查該手牌的行動 EV。':
    `同組最少下注的 ${face(g.min.board)} 只有 ${g.min.bet}%，另一端 ${face(g.max.board)} 則是 ${g.max.bet}%。先對照這兩個面，哪一邊的強牌和聽牌改變了？`;
  return {
    spectrum:Object.keys(equity).find(id=>id.startsWith('c30-BTN-')&&equity[id].board.length===6&&equity[id].family===family),
    focus:focusHands[family],
    family,id:'family-'+family,title,tags:['ChipEV','30bb','BTN vs BB',names[family]],
    intro:`8 人等碼 30bb，BTN 開到 2.1bb，BB 跟注，翻牌 BB 過牌。${face(g.board)} 是這組下注率最接近平均的例子。${story}`,
    question:`先不限定底牌。把翻牌按花色組合數加權，BTN 在下面哪一組更常${target}？`,
    options:[names[family],names[other],'差不到 1 個百分點'],
    answer:Math.abs(a-b)<1 ? 2 : +(a<b),
    feedback:`${names[family]}有 ${g.n} 類，平均 ${a}%。${names[other]}有 ${ref.n} 類，平均 ${b}%。差 ${Math.abs(a-b).toFixed(2)} 個百分點。${metric==='small'?'這裡的分母含 check 和所有下注尺寸。':''}這是整組的平均。接下來用幾手牌比較下注和過牌各有什麼好處。`,
    sections:[
      {title:subtitle,paragraphs:[first,second],chart:{label:'BTN '+target+'的範圍佔比',unit:'%',rows}},
      {title:'BB 先決定要不要領打，才輪到 BTN',paragraphs:[
        `這組牌面上，BB 平均領打 ${bb.bet}%。只有 BB 過牌，BTN 才能 c-bet。面對這個過牌範圍，BTN 的平均 equity 是 ${g.eq}%，下注 ${g.bet}%，其中小注佔整個範圍 ${g.small}%。BB 領打和 BTN 下注的條件不同，頻率不能直接相加。`,
        bounds,'固定 BTN 對 BB，把碼量從 20bb 換到 50bb，開池也從 2bb 變成 2.3bb。對照下圖，再到報表點「BB 領打」，讀最右邊 BTN 那一欄。如果領打頻率也變了，記得檢查 BB 翻前跟進來哪些牌，又把哪些牌留在過牌範圍。'
      ],chart:{label:'BB 過牌後，BTN 各深度 c-bet（同組）',unit:'%',rows:[20,30,50].map(d=>[d+'bb',reports[d+'-BTN-ip'].groups[family].bet])}},
      ...(family==='aceWet'?[aceThreeBet()]:[]),
    ],rule,transfer,resolution,
  };
});

export function preview(board){
  return (board.match(/../g)||[]).map(([r,s],i)=>`<span style="--tilt:${i-1};color:${{s:'#152039',h:'#c64141',c:'#087763',d:'#2163b1'}[s]}">${r}${suit[s]}</span>`).join('');
}

export function familyIndex(el,initialBoard){
  const colors=['#65e6bc','#a1b7ff','#ffb577','#ff97b1'];
  const tiles=familyLessons.map(({family,id,title},i)=>{
    const g=groups[family], color=colors[i<3?0:i<7?1:i<10?2:3];
    return `<a href="#${id}" style="--tint:${color}"><div class="line"><small>F${String(i+1).padStart(2,'0')} / ${families[family]}</small><small>${g.n} 類 ↗</small></div>
      <div class="mini">${preview(g.board)}</div><strong>${title}</strong></a>`;
  });
  el.innerHTML=`<section class="atlas"><div class="eyebrow">FLOP ATLAS　 /　 1,755 FLOPS</div>
    <h1>先認出這是哪一種翻牌</h1>
    <p>以 30bb BTN 對 BB 為起點。先選一組，拿組內最極端的兩個面考驗自己的直覺，再換開池位置與深度。</p>
    <div id="board-picker"></div>
    <details><summary>這 13 組怎麼分？</summary>
      <p>每個翻牌面只歸一組，符合前面的條件就停止分類。先看三條、疊對（T 以上算高）、三同花。接著看三張牌能不能用兩張底牌組成順子，A 也能當 1，按最短跨度分成三連、缺一或缺兩個點數。</p>
      <p>其餘翻牌中，至少兩張 T 以上歸為多高張。只有一張高牌的話，A 高分為彩虹和兩同花，K 高和 Q 高一組，J 高和 T 高一組。剩下的就是低張散面。每張卡片用組內最接近平均 c-bet 的牌面作例子。</p>
    </details>
    <div class="tiles">${tiles.join('')}<a class="more" href="#flops">交叉比較 36 份完整報表　→</a></div></section>`;
  boardPicker(el.querySelector("#board-picker"),families,groups,initialBoard);
}
