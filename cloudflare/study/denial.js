import nodes from './data.js';
import {opposition} from './opposition.js';
import {compose,familyOf} from './composition.js';

const late='d30-CO-BTN-2', early='d30-UTG-BTN-2';
const lateJam='d30-CO-BTN-3jam', earlyJam='d30-UTG-BTN-3jam';
const small='d30-CO-BTN-3', bb='c30-BB-BTN', button='c30-BTN-BB3';
const fourth='d30-BTN-BB-4jam', limp='bc30-C-R3.5', limpJam=limp+'-RAI';
const sq='sq30-CO-BTN-BB', sqJam=sq+'-jam', last=sqJam+'-F';
const response=(k,h,c='C')=>opposition(nodes[k],h).find(g=>g.code===c);
const pct=x=>+(100*x).toFixed(1);
const familyJam=(id,h)=>{
  const n=nodes[id],g=compose(n).groups.find(x=>x.id===familyOf(h));
  return pct(g.actionMass[n.actions.findIndex(a=>a.code==='RAI')]/g.mass);
};
const chart=(label,rows,unit='%')=>({label,unit,rows});
const showdown=(label,ids)=>chart(label,ids.map(([name,k,h,c])=>[name,pct(response(k,h,c).eq)]));
function margin(label,rows){
  return chart(label,rows.map(([name,k,h,a='RAI',b='C'])=>{
    const n=nodes[k],ev=c=>n.hands[h].ev[n.actions.findIndex(x=>x.code===c)];
    return [name,+(ev(a)-ev(b)).toFixed(3)];
  }),'bb');
}

const method='文中的攤牌勝率是單挑估計。先排除與已知底牌衝突的組合，再按對手各手牌走到這裡的權重和選擇該行動的頻率，加權計算模擬勝率，平手各算一半。部分頻率以 5 個百分點為一格，未還原其他人蓋掉的牌。行動 EV 與文中個別手牌的精細頻率取自原解。';
const lesson=l=>({...l,tags:['翻前','ChipEV','30bb',...l.tags],sections:[...l.sections,
  {title:'這裡的數字怎麼看？',paragraphs:[method]}]});

export const denial=[
  lesson({
    id:'deny-ten',title:'BTN 拿 TT 被接還領先，怎麼反而是 AQo 更常推？',
    tags:['BTN','CO','3bet jam','阻擋效應'],focus:'TT',nodeIds:[late,lateJam,small,'d30-CO-BTN-4jam'],
    intro:'30bb，CO 開 2.1bb。BTN 拿 TT，可以跟、加到 6.3bb，也可以推。直接推能避免翻牌出現 A 或 K 時的難題，但小加注能留下哪些 TT 想繼續打的牌？',
    question:'假設 BTN 推、兩盲都蓋，CO 接的時候，哪手牌的攤牌勝率比較高？',
    options:['TT','AQo'],answer:0,feedback:'TT 對這段有約 54%，AQo 只剩約 43%。可是解裡 TT 一次都沒推，AQo 卻推了 84%。',
    sections:[
      {title:'CO 蓋掉哪些牌，對哪一手幫助更大？',paragraphs:[
        'CO 拿 TT 願意接推。BTN 兩張 T 讓 CO 的 TT 從六組剩一組，少了五組會接的牌。但 ATo、KTo、QTo 也各少六組，這些大多是 CO 會蓋的牌。',
        '把兩邊都扣完，CO 接的比例從約 22.2% 變成 23.1%，反而上升。換 AQo，擋住部分 AA、AKo、AQo，估計被接約 20.9%。還有一件事，CO 會蓋的那段牌對 TT 有約三成勝率，對 AQo 還有約三成四。先拿下底池對兩手都有好處。',
        '這些比例都以兩盲已經蓋牌為前提。輪到 BTN 做決定時，SB 和 BB 還有機會拿強牌接推。'
      ],chart:showdown('兩盲蓋，CO 接推時 BTN 的單挑勝率',[['TT',lateJam,'TT'],['AQo',lateJam,'AQo']])},
      {title:'加到 6.3bb，能留下哪些 TT 領先的牌？',paragraphs:[
        'BTN 拿 TT 加到 6.3bb，對 CO 平跟的範圍約有 65% 攤牌勝率，對 CO 再推的範圍也有約 58%。遇到再推，BTN 補 23.7bb 就能分 62.5bb 的底池，打平只要約 37.9%。原解 TT 全接。小加注能讓 CO 主動拿一些落後 TT 的牌推回來，這是保留小尺寸的好處之一。',
        'CO 拿 AA 在這裡也會跟，不能把整段跟注都當成弱牌。回到 BTN 的選擇，TT 直接推有 3.582bb，比小加注的 3.709bb 少 0.127bb。AQo 推和小加注分別是 2.428 跟 2.426bb，只差 0.002bb。實戰不必硬背 AQo 推 84%，先分清楚兩手改用另一個尺寸的代價。'
      ],chart:margin('推減掉加到 6.3bb 的 EV',[['TT',late,'TT','RAI','R6.3'],['AQo',late,'AQo','RAI','R6.3']])}
    ],
    rule:'想靠全下保護手牌，先看小加注能不能誘使對手拿落後的牌再推。',transfer:'既然 TT 不推，全部改成 flat 會差很多嗎？',
    resolution:'這組 TT 跟注 3.708bb，跟加注只差 0.001bb。若整段強牌都拿掉，對手反制可能改變，這裡只算單手改動。'
  }),
  lesson({
    id:'deny-six',title:'UTG 換 CO 開池，66 推得動了，TT 怎麼反而不推？',
    tags:['BTN','UTG','CO','中對','equity denial'],focus:'66',nodeIds:[early,late,earlyJam,lateJam],
    intro:'30bb，UTG 或 CO 開到 2.1bb，輪到 BTN。面對 UTG，66 直接推是負 EV，TT 約四成推。換成 CO，兩手推的 EV 都增加，TT 卻不再推了。',
    question:'CO 開池時，BTN 把 66 和 TT 都從跟注改成推，哪一手少賺得比較多？',
    options:['66','TT'],answer:1,feedback:'66 只少 0.003bb，TT 少了 0.126bb。明明 TT 被接還比較有勝算，為什麼差在這裡？',
    sections:[
      {title:'兩張 6 能不能把兩高張打掉？',paragraphs:[
        '假設兩盲蓋掉。拿 66 對 UTG 推，估計他接約 28%，換成 CO 約 23%。被接的時候，66 的攤牌勝率還從約 31% 上升到 39%。同一手牌同時拿到兩個好處。',
        'CO 會蓋的牌對 66 還有約 43% 勝率。譬如 KTo，兩張都比 6 大，翻牌來 K 或 T 都可能反超。讓 KTo 現在蓋掉，就能拿走這個機會。換成 TT，KTo 只剩一張高牌，CO 會蓋的整段牌對 TT 平均也只剩約 30% 勝率。'
      ],chart:showdown('BTN 推、兩盲蓋，開池者接時 BTN 的單挑勝率',[['66 對 UTG',earlyJam,'66'],['66 對 CO',lateJam,'66'],['TT 對 UTG',earlyJam,'TT'],['TT 對 CO',lateJam,'TT']])},
      {title:'對手開得更寬，平跟多賺了多少？',paragraphs:[
        '從 UTG 換到 CO 開池，TT 跟注從 2.261bb 增加到 3.708bb，直接推從 2.262bb 增到 3.582bb。開池範圍裡多了 TT 願意留在池裡的弱牌，跟注的 EV 增幅比直接推更大。',
        '66 對 CO 幾乎三條路打平，解裡卻一次都沒推。再看整組 77 到 JJ，拿有效組數加權，對 UTG 約 '+familyJam(early,'TT')+'% 直接推，對 CO 約 '+familyJam(late,'TT')+'%。如果只背「中對多推」，反而會把 TT 這一格記反。'
      ],chart:margin('BTN 推減掉跟注的 EV',[['66 對 UTG',early,'66'],['66 對 CO',late,'66'],['TT 對 UTG',early,'TT'],['TT 對 CO',late,'TT']])}
    ],
    rule:'對手開得寬，先看推能打掉多少仍有勝率的牌，再看保留位置優勢跟進去能多賺多少。',transfer:'那 44 對 CO 推已經有正 EV，可以直接推嗎？',
    resolution:'推有 0.076bb，但跟注有 0.168bb。比起蓋掉有賺，跟原本能打的選項比還少了 0.092bb。'
  }),
  lesson({
    id:'deny-wheel',title:'BTN 面對 8.2bb，A4s 推 5%，A5s 卻推 96%？',
    tags:['BTN','BB','4bet jam','同花 A'],focus:'A5s',nodeIds:[button,fourth,'c30-BTN','c30-BB-BTN'],
    intro:'30bb BTN 開到 2.1bb，SB 蓋，BB 加到 8.2bb。這兩手都能擋到 AA、AK，也都能湊成 A2345。',
    question:'換了這一張踢腳，對方接推的比例估計差多少？',
    options:['不到 1 個百分點','超過 5 個百分點'],answer:0,feedback:'估計 BB 對 A4s 接約 58.6%，對 A5s 約 58.5%。要解釋這麼大的頻率落差，只講有一張 A 好像不太夠。',
    sections:[
      {title:'先把這張 A 的效果拿掉',paragraphs:[
        '還沒移除 BTN 的底牌前，這段 BB 接約六成。有一張 A，兩手都會少碰到三組 AA，也都會少碰到一些 AK。可是 A7o 這類會蓋給全下的牌也被擋掉。抵銷完，兩手對蓋牌率的幫助差不多。',
        '被跟的時候 A5s 卻多約 0.7 個百分點勝率。如果跟注比例固定在 58.5%，打光底池 61.5bb，光這一點差距就能讓推的 EV 改變約 0.25bb。這個估算對輸入很敏感，不能拿來分辨百分之一個 bb 的最佳打法。'
      ],chart:showdown('BB 跟 4bet jam 後 BTN 的攤牌勝率',[['A4s',fourth,'A4s'],['A5s',fourth,'A5s']])},
      {title:'多一點勝率，跟注也能受惠',paragraphs:[
        '實際看解，A4s 推 1.041bb，A5s 推 1.203bb。可是跟注也從 1.062bb 升到 1.196bb。換成 A5s，推的 EV 多了 0.162bb，原本跟注也多了 0.134bb。最後讓優先順序翻過去的，只有兩者相減的 0.028bb。',
        '實戰如果 BB 很少拿弱牌 3bet，先找出他少加了哪些牌，尤其是原本會加到 8.2bb、遇到再推就蓋的組合。少了這些牌，BTN 直接推和跟注的 EV 都得重算。'
      ],chart:margin('BTN 4bet jam 減跟注的 EV',[['A4s',button,'A4s'],['A5s',button,'A5s']])}
    ],
    rule:'比較兩手 bluff 時，把共同的阻擋效果先扣掉，再檢查踢腳對兩條路各有多少幫助。',transfer:'這兩手如果都照 A5s 的方式直接推呢？',
    resolution:'固定原解對手，A4s 推比跟少 0.021bb。這和 91 個百分點的推牌頻率差距，是兩件很不一樣的事。'
  }),
  lesson({
    id:'deny-limp',title:'SB 補盲，為什麼 A5s 想跟，66 卻很少只跟？',
    tags:['SB','BB','limp jam','limp raise'],focus:'A5s',nodeIds:[limp,limpJam,'c30-SB','c30-BB-limp'],
    intro:'30bb，SB limp，BB 加到 3.5bb。SB 可以補 2.5bb 跟注、加到 10bb，或直接推。A5s 擋到一些會接推的強牌，這個好處值得放棄便宜看翻牌的機會嗎？',
    question:'假設 SB 拿這兩手都推回去，哪一手估計比較常被接？',
    options:['A5s','66'],answer:1,feedback:'A5s 約 29% 被接，66 約 32%。可是 A5s 純跟，66 幾乎都推。',
    sections:[
      {title:'兩張 6 把哪些牌擋掉了？',paragraphs:[
        'BB 願意拿 66 接推。SB 拿走兩張 6，BB 的 66 從六組剩一組。但 BB 會加到 3.5bb、遇到推會蓋的 96o、T6o、63o，也各少了約三到四組。當蓋牌組合減少得更多，接推的比例反而上升。',
        'A5s 的 A 可以擋到 AA、AKo 和 AQo，這一點比 66 有利。不過被跟之後，A5s 對這段只有約 37%，66 約 43%。有一張 A 對上更好的 Ax，掉 A 的時候很可能是兩家一起中。'
      ],chart:showdown('BB 加到 3.5bb 再接推，SB 的攤牌勝率',[['A5s',limpJam,'A5s'],['66',limpJam,'66']])},
      {title:'便宜看 Flop 留給誰？',paragraphs:[
        '補完 2.5bb，底池 8bb，兩邊都還有 26.5bb。A5s 有機會聽最大的同花，翻出 432 也能成順。66 多數時候翻牌沒中 set，還要在沒位置時面對好幾張高牌。比較平跟價值時，可以從這些牌面開始查，看看兩手各能繼續到哪一街。',
        '66 只跟有 1.665bb，改成加到 10bb 已經有 1.906bb，推到 30bb 才是 1.937bb。把「不要只跟」和「一定要推」拆開來看，前一個判斷對 EV 影響比較大。',
        '而且這手是已經 limp 才開始算。66 原本只有約 53% 會補盲，其他會先開到 3.5bb。不能把這裡的推牌頻率搬回去當第一個動作。'
      ],chart:margin('SB limp jam 減 limp call 的 EV',[['A5s',limp,'A5s'],['66',limp,'66']])}
    ],
    rule:'有好阻擋牌，只能解釋為什麼對方比較難接。還要算這手牌便宜進翻牌的價值。',transfer:'如果把 66 換成 TT 呢？',
    resolution:'TT 面對 3.5bb 有八成加到 10bb，推只有兩成。更早一層，TT 本來就只有 2% 會補盲。這條低頻分支不能代表整手 TT。'
  }),
  lesson({
    id:'deny-squeeze',title:'多人池想把兩家都打蓋，A5s 和 66 哪一手適合推？',
    tags:['CO','BTN','BB','squeeze','阻擋效應'],focus:'A5s',nodeIds:[sq,sqJam,last,'c30-BB-BTN'],
    intro:'30bb，CO 開 2.1bb，BTN 跟，小盲蓋。輪到大盲時底池已經有 6.7bb。若只比全下被接時的勝率，會漏掉兩家各自蓋牌的機會，以及 BB 補 1.1bb 就能看翻牌的價值。',
    question:'BB 推，CO 蓋，BTN 接。哪一手對 BTN 接推範圍的勝率比較高？',
    options:['A5s','66'],answer:1,feedback:'66 約 41%，A5s 只有約 35%。解裡 A5s 卻推，66 反而跟。',
    sections:[
      {title:'把兩家拆開算',paragraphs:[
        'BB 拿 A5s，CO 面對推約 20.6% 跟。拿 66，他約 23% 跟。換到 CO 已經蓋掉的分支，BTN 對 A5s 估計跟 24.3%，對 66 跟 26.1%。兩個地方都能看到拿 A 對跟注組合的影響。',
        '有趣的是 BTN 前面只有跟 CO，裡面還是有 AA。A5s 會擋掉三組 AA，也擋到 AJo 這種現在願意接的牌。拿 66 也擋到他會接的 66，但同時減少了他平跟以後遇到推要蓋的 76s、K6s。',
        '兩家的蓋牌率不能直接相乘當成精確答案。這裡分別移除 BB 的底牌，沒有重建 CO 跟 BTN 同時拿牌的條件分布。CO 如果先接，BTN 再跟的那條線也不在這張圖裡。'
      ],chart:showdown('CO 蓋、BTN 接，大盲的單挑攤牌勝率',[['A5s',last,'A5s'],['66',last,'66']])},
      {title:'回到還沒推的時候',paragraphs:[
        'BB 再補 1.1bb，底池就有 7.8bb，翻前沒人能再加。66 跟有 1.635bb，改成擠到 8.8bb 還有 1.626bb，直接推卻只剩 1.504bb。想把兩高張打蓋有道理，但這個價格跟進去也很有價值。',
        'A5s 跟有 1.015bb，推有 1.029bb。純推看起來很堅決，差距卻只有 0.014bb。回到只有 BTN open 的那條線，A5s 跟反而比推多 0.098bb，66 推比跟多 0.822bb。不能只靠「小對子要保護」一個理由決定。'
      ],chart:margin('BB squeeze jam 減跟注的 EV',[['A5s',sq,'A5s'],['66',sq,'66']])}
    ],
    rule:'想一次打蓋兩家，先分開看各自少了哪些跟注組合，再算平跟要付多少、後面還有沒有人能加注。',transfer:'如果這手是 SB 拿到同一個價格，跟完也能確定看到翻牌嗎？',
    resolution:'不能。BB 還能加注，即使先把價格設成一樣，也不能把 BB 的跟注 EV 當成 SB 的答案。'
  }),
  lesson({
    id:'deny-gap',title:'大盲的 87s 有三成六在 3bet，76s 卻都跟？',
    tags:['BTN','BB','同花連張','3bet'],focus:'87s',nodeIds:[bb,button,'d30-BTN-BB-3jam'],
    intro:'30bb，BTN 開到 2.1bb，小盲蓋，大盲拿同花連張。87s 加注可以打掉不少比 8 大的牌。照這個理由，76s 需要打掉的高牌更多，為什麼反而全跟？',
    question:'如果都加到 8.2bb，BTN 面對哪手牌估計會多蓋五個百分點以上？',
    options:['87s','76s','都沒有'],answer:2,feedback:'兩手估出來都在 49% 左右。光靠蓋牌率，解釋不了 87s 加注 36%、76s 卻一次都不加的差別。',
    sections:[
      {title:'估一下被打蓋的牌原本有多強',paragraphs:[
        '87s 對 BTN 會蓋的牌有約 43% 勝率，76s 約 42%。換個方向看，這些牌對 BB 還有將近六成勝率。加注讓對手蓋掉，剝奪他繼續爭取底池的機會，這就是 equity denial。不過 BB 如果只跟，對方也未必能把這些勝率全部實現。',
        '兩手也都有反效果。87s 擋掉部分 K8o、Q8o、J8o，76s 會擋掉部分 K7o、A6o、K6o，這些是 BTN 願意蓋的牌。再看他跟進來的部分，兩手的攤牌勝率都只有三成六上下。'
      ],chart:showdown('對 BTN 打蓋和跟注那兩段的單挑攤牌勝率',[['76s 對蓋牌',button,'76s','F'],['87s 對蓋牌',button,'87s','F'],['76s 對跟注',button,'76s'],['87s 對跟注',button,'87s']])},
      {title:'這個頻率差，值多少錢？',paragraphs:[
        '76s 只跟有 0.769bb，加到 8.2bb 有 0.746bb。換 87s 跟注增加 0.068bb，小 3bet 卻增加 0.089bb。換掉兩張牌，兩條路都變好，加注追上了跟注。',
        '例如翻出 965 彩虹，87s 已經成順，76s 只有一對，還要再掉 8 才能成順。這張牌面可以說明兩手翻後怎麼走會不同，但要找出哪些牌面貢獻了 0.021bb 的差距，還得一起看整批牌面的出現頻率、後續策略和 EV。'
      ],chart:margin('BB 加到 8.2bb 減跟注的 EV',[['76s',bb,'76s','R8.2'],['87s',bb,'87s','R8.2']])}
    ],
    rule:'如果兩手能打蓋的牌和被跟勝率都很接近，就先檢查 EV 差距，不必從頻率落差推論兩手的打法價值也相差很大。',transfer:'既然想把高牌打蓋，乾脆 87s 推到底呢？',
    resolution:'原解推有 0.768bb，跟注 0.837bb。推可以讓更多牌蓋掉，但被接就失去翻後選擇。這手推比跟少了 0.069bb。'
  })
];
