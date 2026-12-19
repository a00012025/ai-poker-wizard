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

const method='下面的攤牌勝率用兩家起手牌各自對打的模擬值加權，平局拆半。先移除我的兩張牌，再依對方走到這裡的權重和行動比例估算，部分頻率以 5 個百分點為一格。這是單挑近似，未還原其他人棄掉的牌。行動 EV 和個別手牌的精細頻率另外取自原解。';
const lesson=l=>({...l,tags:['翻前','ChipEV','30bb',...l.tags],sections:[...l.sections,
  {title:'這裡的數字怎麼看？',paragraphs:[method]}]});

export const denial=[
  lesson({
    id:'deny-ten',title:'我在 BTN 拿 TT 被接還領先，怎麼反而 AQo 比較想推？',
    tags:['BTN','CO','3bet jam','阻擋效應'],focus:'TT',nodeIds:[late,lateJam,small,'d30-CO-BTN-4jam'],
    intro:'30bb CO 開 2.1bb。我在 BTN 拿 TT，可以跟、加到 6.3bb，也可以推。當下如果只想著 TT 很怕翻牌看到 A 或 K，直接推感覺蠻合理的。',
    question:'假設我推完兩盲都蓋，CO 接的時候，哪手牌的攤牌勝率比較高？',
    options:['TT','AQo'],answer:0,feedback:'TT 對這段有約 54%，AQo 只剩約 43%。可是解裡 TT 一次都沒推，AQo 卻推了 84%。',
    sections:[
      {title:'先算誰希望他現在就蓋',paragraphs:[
        'CO 面對推，六組 TT 都願意接。我自己有兩張 T，外面只剩一組 TT，等於擋掉五組會接的牌。聽起來蠻多的，可是 ATo、KTo、QTo 也各少六組，這些大多是他要蓋的。',
        '把兩邊都扣完，CO 接的比例從約 22.2% 變成 23.1%，反而上升。換 AQo，擋住部分 AA、AKo、AQo，估計被接約 20.9%。還有一件事，CO 打蓋那段對 TT 有約三成勝率，對 AQo 還有約三成四。先拿下底池對兩手都有好處。',
        '這些都假設兩盲已經蓋了。我在 BTN 還沒推以前，他們兩個也可能醒來有牌。'
      ],chart:showdown('兩盲蓋，CO 接推時我的單挑勝率',[['TT',lateJam,'TT'],['AQo',lateJam,'AQo']])},
      {title:'如果只加到 6.3bb，我會想聽到什麼？',paragraphs:[
        '拿 TT 只加到 6.3bb，CO 跟的那段我約有 65% 攤牌勝率。甚至 CO 再推的那段我也有約 58%。我還要補 23.7bb，最後底池 62.5bb，門檻約 37.9%。回去看這個節點 TT 全接。對方能再推一些我領先的牌，是我不急著自己先推的理由之一。',
        'CO 拿 AA 在這裡是跟注，所以不能直接把他的跟注都當成弱牌。我會把 TT 自己先推的 3.582bb 跟小加注的 3.709bb 比，少了 0.127bb。AQo 卻是 2.428 跟 2.426，差距只有 0.002bb。這麼接近的時候，84% 這個頻率很難拿來判斷一個實戰錯誤有多大。'
      ],chart:margin('推減掉加到 6.3bb 的 EV',[['TT',late,'TT','RAI','R6.3'],['AQo',late,'AQo','RAI','R6.3']])}
    ],
    rule:'想保護一手牌之前，先看小加注還能不能誘出自己很樂意接的再推。',transfer:'既然 TT 不推，我都 flat 會差很多嗎？',
    resolution:'這組 TT 跟注 3.708bb，跟加注只差 0.001bb。若整段強牌都拿掉，對手反制可能改變，這裡只算單手改動。'
  }),
  lesson({
    id:'deny-six',title:'UTG 換 CO 開池，66 推得動了，TT 怎麼反而不推？',
    tags:['BTN','UTG','CO','中對','equity denial'],focus:'66',nodeIds:[early,late,earlyJam,lateJam],
    intro:'兩家都開 2.1bb，我固定坐 BTN。UTG 先開時 66 直接推是負的，TT 約四成推。換成 CO，兩手推的 EV 都增加。',
    question:'CO 開池時，如果我把 66 和 TT 都從跟注改成推，哪一手少賺得比較多？',
    options:['66','TT'],answer:1,feedback:'66 只少 0.003bb，TT 少了 0.126bb。明明 TT 被接還比較有勝算，為什麼差在這裡？',
    sections:[
      {title:'兩張 6 能不能把兩高張打掉？',paragraphs:[
        '假設兩盲蓋掉。拿 66 對 UTG 推，估計他接約 28%，換成 CO 約 23%。被接的時候，我的攤牌勝率還從約 31% 上升到 39%。同一手牌同時拿到兩個好處。',
        'CO 打蓋那一段對 66 還有約 43% 勝率。像 KTo 兩張都比我大，翻牌來 K 我還很難知道他有沒有中。現在讓他蓋，可以直接拿走那次反超的機會。換 TT，KTo 就只有一張高牌，CO 打蓋那段對 TT 平均只剩約 30%。'
      ],chart:showdown('BTN 推、兩盲蓋，開池者接時我的單挑勝率',[['66 對 UTG',earlyJam,'66'],['66 對 CO',lateJam,'66'],['TT 對 UTG',earlyJam,'TT'],['TT 對 CO',lateJam,'TT']])},
      {title:'不推的時候，我多賺了多少？',paragraphs:[
        'TT 跟注從 2.261bb 增加到 3.708bb，直接推從 2.262bb 增到 3.582bb。對手開得越寬，越多我想留在池裡的牌，這裡光是跟注的增幅就超過直接推。',
        '66 對 CO 幾乎三條路打平，解裡卻一次都沒推。再看整組 77 到 JJ，拿有效組數加權，對 UTG 約 '+familyJam(early,'TT')+'% 直接推，對 CO 約 '+familyJam(late,'TT')+'%。如果只背「中對多推」，反而會把 TT 這一格記反。'
      ],chart:margin('BTN 推減掉跟注的 EV',[['66 對 UTG',early,'66'],['66 對 CO',late,'66'],['TT 對 UTG',early,'TT'],['TT 對 CO',late,'TT']])}
    ],
    rule:'對方開寬時，同時重估能打蓋多少活牌，跟自己保留位置看翻牌能多賺多少。',transfer:'那 44 對 CO 推已經有正 EV，可以直接推嗎？',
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
        '不看我的底牌，這段 BB 接約六成。有一張 A，兩手都會少碰到三組 AA，也都會少碰到一些 AK。可是 A7o 這類打蓋的牌也被擋掉。抵銷完，兩手對蓋牌率的幫助差不多。',
        '被跟的時候 A5s 卻多約 0.7 個百分點勝率。如果跟注比例固定在 58.5%，打光底池 61.5bb，光這一點差距就能讓推的 EV 改變約 0.25bb。這個估算對輸入很敏感，不能拿來分辨百分之一個 bb 的最佳打法。'
      ],chart:showdown('BB 跟 4bet jam 後我的攤牌勝率',[['A4s',fourth,'A4s'],['A5s',fourth,'A5s']])},
      {title:'多一點勝率，跟注也能受惠',paragraphs:[
        '實際看解，A4s 推 1.041bb，A5s 推 1.203bb。可是跟注也從 1.062bb 升到 1.196bb。即使我推能多拿到 0.162bb，原本跟注也多了 0.134bb。最後讓優先順序翻過去的，只有兩者相減的 0.028bb。',
        '如果 BB 習慣少一點 3bet bluff，兩手的推跟跟注都得重算。我會先找他少的是哪幾組，尤其是那批原本會加到 8.2bb 再蓋的牌。'
      ],chart:margin('BTN 4bet jam 減跟注的 EV',[['A4s',button,'A4s'],['A5s',button,'A5s']])}
    ],
    rule:'比較兩手 bluff 時，把共同的阻擋效果先扣掉，再檢查踢腳對兩條路各有多少幫助。',transfer:'這兩手如果都照 A5s 的方式直接推呢？',
    resolution:'固定原解對手，A4s 推比跟少 0.021bb。這和 91 個百分點的推牌頻率差距，是兩件很不一樣的事。'
  }),
  lesson({
    id:'deny-limp',title:'SB 補盲，為什麼 A5s 想跟，66 卻很少只跟？',
    tags:['SB','BB','limp jam','limp raise'],focus:'A5s',nodeIds:[limp,limpJam,'c30-SB','c30-BB-limp'],
    intro:'30bb SB limp，BB 加到 3.5bb。我在小盲要再補 2.5bb，也可以加到 10bb 或推。直覺會想挑一手有 A 的牌推回去。',
    question:'假如我都推回去，哪一手估計比較常被接？',
    options:['A5s','66'],answer:1,feedback:'A5s 約 29% 被接，66 約 32%。可是 A5s 純跟，66 幾乎都推。',
    sections:[
      {title:'兩張 6 把哪些牌擋掉了？',paragraphs:[
        'BB 拿 66 願意接我這個推。我拿 66，六組口袋 6 就剩一組。可是回去看 BB 拿來加到 3.5bb、遇到推會蓋的那一段，96o、T6o、63o 各自也少了約三到四組。打蓋的部分少掉太多，反而更容易被接。',
        'A5s 的 A 可以擋到 AA、AKo 和 AQo，這一點比 66 有利。不過被跟之後，A5s 對這段只有約 37%，66 約 43%。有一張 A 對上更好的 Ax，掉 A 的時候很可能是兩家一起中。'
      ],chart:showdown('BB 加到 3.5bb 再接推，我有多少勝率',[['A5s',limpJam,'A5s'],['66',limpJam,'66']])},
      {title:'便宜看 Flop 留給誰？',paragraphs:[
        '補完 2.5bb，底池 8bb，兩邊都還有 26.5bb。A5s 可以去追最大的同花，碰到 432 也有順子。66 多數時候看不到 set，還要在沒位置的情況下面對一堆高牌。我猜這就是為什麼 A5s 比較不想犧牲跟注。',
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
    intro:'30bb CO 開 2.1bb，BTN 跟，小盲蓋。我在大盲，前面已經有 6.7bb。這裡如果只算自己被接有幾成，會選到哪一手？',
    question:'我推，CO 蓋掉，剩下 BTN 接。哪一手對他這段勝率比較高？',
    options:['A5s','66'],answer:1,feedback:'66 約 41%，A5s 只有約 35%。解裡 A5s 卻推，66 反而跟。',
    sections:[
      {title:'把兩家拆開算',paragraphs:[
        '我拿 A5s，CO 面對推約 20.6% 跟。拿 66，他約 23% 跟。換到 CO 已經蓋掉的分支，BTN 對 A5s 估計跟 24.3%，對 66 跟 26.1%。兩個地方都能看到拿 A 對跟注組合的影響。',
        '有趣的是 BTN 前面只有跟 CO，裡面還是有 AA。A5s 會擋掉三組 AA，也擋到 AJo 這種現在願意接的牌。拿 66 也擋到他會接的 66，但同時減少了他平跟以後遇到推要蓋的 76s、K6s。',
        '我不會直接把兩家的蓋牌率相乘當成精確答案。估算各自只移除我的牌，沒有重建兩家同時拿牌的條件分布。CO 如果先接，BTN 再跟的那條線也不在這張圖裡。'
      ],chart:showdown('CO 蓋、BTN 接，大盲的單挑攤牌勝率',[['A5s',last,'A5s'],['66',last,'66']])},
      {title:'回到還沒推的時候',paragraphs:[
        'BB 再補 1.1bb，底池就有 7.8bb，翻前沒人能再加。66 跟有 1.635bb，改成擠到 8.8bb 還有 1.626bb，直接推卻只剩 1.504bb。想把兩高張打蓋有道理，但這個價格跟進去也很有價值。',
        'A5s 跟有 1.015bb，推有 1.029bb。純推看起來很堅決，差距卻只有 0.014bb。回到只有 BTN open 的那條線，A5s 跟反而比推多 0.098bb，66 推比跟多 0.822bb。不能只靠「小對子要保護」一個理由決定。'
      ],chart:margin('BB squeeze jam 減跟注的 EV',[['A5s',sq,'A5s'],['66',sq,'66']])}
    ],
    rule:'想一次打掉兩家，先分開看誰的跟注被擋，再看跟到底能不能便宜結束翻前。',transfer:'如果這手是 SB 拿到同一個價格，跟完也能確定看到翻牌嗎？',
    resolution:'不能。BB 還能加注，即使先把價格設成一樣，也不能把 BB 的跟注 EV 當成 SB 的答案。'
  }),
  lesson({
    id:'deny-gap',title:'大盲的 87s 有三成六在 3bet，76s 卻都跟？',
    tags:['BTN','BB','同花連張','3bet'],focus:'87s',nodeIds:[bb,button,'d30-BTN-BB-3jam'],
    intro:'BTN 開到 2.1bb，小盲蓋，30bb 我在大盲拿同花連張。有人說 87s 可以把比自己大的牌打蓋。那 76s 應該更需要吧？',
    question:'如果都加到 8.2bb，BTN 面對哪手牌估計會多蓋五個百分點以上？',
    options:['87s','76s','都沒有'],answer:2,feedback:'兩手估出來都在 49% 左右。想靠差很多的蓋牌率解釋 36% 跟 0%，這次找不到。',
    sections:[
      {title:'估一下被打蓋的牌原本有多強',paragraphs:[
        '87s 對 BTN 打蓋那段的勝率約 43%，76s 約 42%。也就是說，成功打掉的牌對我平均還有接近六成勝率。這是一個很直接的 equity denial 例子，但如果我只跟，他們本來也未必拿得到全部勝率。',
        '兩手也都有反效果。87s 擋掉部分 K8o、Q8o、J8o，76s 會擋掉部分 K7o、A6o、K6o，這些是 BTN 願意蓋的牌。再看他跟進來的部分，兩手的攤牌勝率都只有三成六上下。'
      ],chart:showdown('對 BTN 打蓋和跟注那兩段的單挑攤牌勝率',[['76s 對蓋牌',button,'76s','F'],['87s 對蓋牌',button,'87s','F'],['76s 對跟注',button,'76s'],['87s 對跟注',button,'87s']])},
      {title:'這個頻率差，值多少錢？',paragraphs:[
        '76s 只跟有 0.769bb，加到 8.2bb 有 0.746bb。換 87s 跟注增加 0.068bb，小 3bet 卻增加 0.089bb。換掉兩張牌，兩條路都變好，加注追上了跟注。',
        '我會再挑一個兩手差很多的面，例如 9、6、5 彩虹。87s 已經有順，76s 有一對，掉 8 能成順。這只能說翻後有些路線的實現率可能不同。要知道哪些面貢獻這 0.021bb 的差值，還得把整批牌面的頻率、後續策略和 EV 都放進來，單看這張面證明不了。'
      ],chart:margin('BB 加到 8.2bb 減跟注的 EV',[['76s',bb,'76s','R8.2'],['87s',bb,'87s','R8.2']])}
    ],
    rule:'如果兩手能打蓋的牌和被跟勝率都很接近，就先檢查 EV 差距，別為頻率差硬找一個很大的理由。',transfer:'既然想把高牌打蓋，乾脆 87s 推到底呢？',
    resolution:'原解推有 0.768bb，跟注 0.837bb。推可以讓更多牌蓋掉，但被接就失去翻後選擇。這手推比跟少了 0.069bb。'
  })
];
