import nodes from './data.js';
import {pct} from './frequency.js';

const single='c30-BTN-7d6c5c';
const three='c30-BB3-7d6c5c';
const IP=single+'-X';
const facingBet=single+'-XB';
const turns=[['2♥','2h'],['K♦','Kd'],['9♣','9c']];
const afterChecks=turns.map(([,c])=>'xx-'+c);
const secondBarrel=turns.map(([,c])=>single+c+'-X');
const afterRaise=turns.map(([,c])=>'xr-'+c);
const turnTags=['轉牌','ChipEV','30bb','BTN','BB','SRP'];
const chart=(label,rows,unit='%')=>({label,rows,unit});
const check=a=>a.code==='X';
const bet=a=>a.code!=='X';
const byCard=(ids,value)=>turns.map(([name],i)=>[name,value(ids[i])]);

const checkedThrough={
  id:'core-turn-xx',topic:'turn_xx',title:'翻牌雙方過牌，轉牌誰有利？',
  aim:'找出過牌後還剩哪些強牌，再決定大盲能不能先打',
  tags:[...turnTags,'雙方過牌'],nodeIds:[...afterChecks,IP,'xx-Kd-X','xx-2h-X'],focus:'KQo',
  intro:'接下來三課都從同一張翻牌開始。30bb，BTN 開到 2.1bb，BB 跟注，翻牌 7♦6♣5♣。這次兩家都過牌。轉牌還沒發，先看 BTN 把哪些強牌留了下來。',
  question:'原本有十二組 98o，過牌後反而是 77 更多',
  feedback:'BTN 的 77 原本只有三組，約有一組半跟著過牌。98o 幾乎都下注，十二組加起來只剩約 0.01 組。現在換 BB 考慮要不要先打，得從這些實際留下的牌開始。',
  sections:[
    {
      title:'先把翻牌會下注的牌扣掉',
      paragraphs:[
        '假設 BTN 拿 98o，BB 拿 87。轉牌來一張 9，BB 也能排出 56789，原本領先的 98 就可能要分池。換成 BB 拿兩張梅花，再來一張梅花就能反超。現在手上是最大的順子，仍有理由趁對方願意跟注的時候先收錢。',
        '換成 77，拿走兩張 7，對方能拿頂對來跟注的組合就少了很多。就算 BB 已經有順子，轉牌再掉一張 5 或 6，77 還能做成葫蘆。這些差別有助於理解，為什麼 77 比 98o 更常留在過牌範圍裡。',
        '要把這些比例帶到下一街，還得扣掉和轉牌重複的組合。轉牌是 2♥，十二組 KQo 都還有機會出現。轉牌是 K♦，光是公牌就用掉三組帶 K♦ 的 KQo。'
      ],
      chart:chart('BB 過牌後，BTN 跟著過牌的比例',['98o','77','KQo'].map(h=>[h,pct(IP,check,h)]))
    },
    {
      title:'換一張轉牌，原本沒中的高牌追上了嗎？',
      paragraphs:[
        '翻前加注的人在翻牌跟著過牌，下一街由沒位置的一方主動打，叫做 probe bet。底池 5.7bb，轉牌先發一張 2♥。剛才那些 KQo 還是 K 高，BB 拿 A7 仍是頂對，可以向聽牌收錢，也可以讓兩張高牌放棄反超的機會。',
        '換成 K♦，KQ 已經贏了 A7。BB 再過牌的話，BTN 還有將近九組 KQo 可以決定要不要補打第一槍。這種把持續下注留到轉牌的打法，叫做延遲持續下注（delayed c-bet）。',
        '9♣ 又不一樣。KQo 還是沒中對子，但只要一張 8 就能成順，手裡兩張梅花也已經成花。判斷 BB 要不要先打，除了高牌有沒有中對，還要看先前免費看牌的聽牌完成了多少。'
      ],
      chart:chart('雙方過牌後，BB 在轉牌主動下注的比例',byCard(afterChecks,id=>pct(id,bet)))
    },
    {
      title:'拿頂對打兩倍池，天順反而打得小',
      paragraphs:[
        '回到 2♥，BB 拿 A7o 約 99% 打 11.4bb，正好是兩倍底池。同一條線上的 98o 卻完全不用這個尺寸。想像 BTN 拿 K♥Q♦，如果他現在蓋牌，A7 不用再躲三張 K 和三張 Q。換成 98，河牌發 K 或 Q 都贏，反而希望他留下來。',
        '可是，打小一點難道趕不走 KQ 嗎？如果他連小注都蓋，加大尺寸就得另外找理由。例如，能不能讓原本願意跟小注的聽牌，要追就得付更貴的價格？',
        '回來看 EV。A7o 打兩倍池只比過牌多約 0.03bb。98o 如果也跟著打兩倍池，比打 3.15bb 少了約 0.77bb。與其花力氣記住 A7o 有多常打兩倍池，更值得留意哪些強牌不適合這樣打。'
      ]
    }
  ],
  transfer:'BB 再過牌，輪到 BTN 拿 KQo。在 2♥ 和 K♦ 上都值得補打嗎？',
  resolution:'2♥ 上 KQo 幾乎全部過牌，到 K♦ 約六成會下注。原本只贏部分沒中的牌，現在能向一對 7 或 6 取價值。下一課看看 BTN 如果翻牌就先打，還有多少 KQo 能走到這裡。',
  rule:'先想翻牌有哪些強牌和沒中的牌跟著過牌，再看轉牌讓誰追上。準備下注時，找一手希望它跟的牌，再找一手希望它蓋的牌。'
};

function queenGain(id){
  const n=nodes[id];
  const ev=code=>n.hands.QQ.ev[n.actions.findIndex(a=>a.code===code)];
  return +(ev('R7.9')-ev('X')).toFixed(2);
}

const betCalled={
  id:'core-turn-bc',topic:'turn_bc',title:'翻牌下注被跟，第二槍打多大？',
  aim:'分開判斷整體下注頻率和一手牌適合的尺寸',
  tags:[...turnTags,'下注被跟'],nodeIds:[...secondBarrel,IP,facingBet],focus:'QQ',
  intro:'同樣 30bb，BTN 開到 2.1bb，BB 跟注。7♦6♣5♣ 上 BB 過牌，這次 BTN 打 1.9bb，BB 跟注。轉牌底池 9.5bb，BB 再過牌，BTN 拿 QQ。',
  question:'QQ 想向 A7o 收錢，2♥ 和 9♣ 上該打多大？',
  feedback:'2♥ 上，BTN 拿 QQ 還可以打到 7.9bb。到了 9♣，整個範圍打第二槍的比例反而更高，QQ 卻得把尺寸縮小。差別要從 BB 願意付錢看到轉牌的那批牌找起。',
  sections:[
    {
      title:'跟注留下的牌，跟雙方過牌差在哪？',
      paragraphs:[
        '上一課，BTN 翻牌拿 KQo 幾乎都跟著過牌，自然沒幾組會打 1.9bb。到了 K♦，BB 再過牌，BTN 的 KQo 只剩相當於 0.03 組。看到 K 就把上一課的八、九組 KQo 全算進來，會高估這條線上的頂對。',
        '反過來看 BB。翻牌面對這一注，QJo 幾乎都蓋，A6o 幾乎都跟，拿到最大順子的 98o 也有四分之三左右只跟。跟注範圍裡少了很多沒中的高牌，卻同時留著可以收錢的一對和領先 QQ 的順子。'
      ]
    },
    {
      title:'K♦ 和 9♣ 的第二槍差不到兩個百分點',
      paragraphs:[
        'K♦ 上，BTN 拿 AKo 變成頂對，QQ 卻多了一批打不贏的 Kx。這兩手一個幾乎全打，一個幾乎全過。整體頻率回答不了其中一手牌該怎麼做。',
        '9♣ 上，QQ 仍然領先只中一對的 A7o 和 A6o，卻輸給兩張梅花或任何一張 8。打小一點，還有機會讓較差的一對或單張梅花的聽牌付錢。打大以後，要再問一次，哪些輸給 QQ 的牌願意付到這個價錢？'
      ],
      chart:chart('BB 再過牌，BTN 全範圍打第二槍的比例',byCard(secondBarrel,id=>pct(id,bet)))
    },
    {
      title:'把「想打」和「想打多大」分開驗證',
      paragraphs:[
        '在 2♥，假如 BB 拿 8♥7♥ 或 K♣J♣，都還得等河牌才有機會反超 QQ。這一街還能趁領先向聽牌收錢。打 5.2bb 和 7.9bb 的 EV 幾乎相同，兩個尺寸都比過牌多賺約 0.29bb。',
        '換成 9♣，QQ 約有 87% 打 3.15bb。跟過牌比，這筆小注多賺約 0.05bb。跟照舊打 7.9bb 比，卻能多賺約 0.49bb。實戰如果只注意到 QQ 仍然常下注，很容易忽略尺寸已經縮小。'
      ],
      chart:chart('BTN 拿 QQ，打 7.9bb 相對過牌的 EV 差',byCard(secondBarrel,queenGain),'bb')
    }
  ],
  transfer:'現在雙方各剩 26bb。打 7.9bb 被跟，和改打 3.15bb 被跟，河牌全下各是多大一注？',
  resolution:'前者剩 18.1bb，底池 25.3bb，推進去約七成池。後者剩 22.85bb，底池 15.8bb，全下接近一倍半底池。下一課把加注提前到翻牌，看看它怎麼改變轉牌的選項。',
  rule:'先從翻牌實際的下注尺寸重建跟注範圍，再分開比較過牌、小注和大注。同一手超對可以在兩張轉牌上都想下注，卻只有一張適合打大。'
};

const raised={
  id:'core-turn-xrc',topic:'turn_xrc',title:'翻牌過牌加注被跟，轉牌該打光嗎？',
  aim:'算出加注後還有多少後手，分清楚誰想推、誰能慢打',
  tags:[...turnTags,'過牌加注被跟'],focus:'A7o',
  nodeIds:[...afterRaise,'xr-call','xr-2h-X',facingBet,afterChecks[0],single+'2h'],
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。7♦6♣5♣ 上 BB 過牌，BTN 打 1.9bb。這次 BB 加到 7.1bb，BTN 跟注。光是翻牌這一街，兩家就各放了將近四分之一的起始籌碼。',
  question:'剩下約一個底池，兩對比順子更急著推',
  feedback:'轉牌發 2♥，BB 的 76s 幾乎全推，98o 卻幾乎全過牌。先回到翻牌，從 BTN 跟這筆加注的價格，看看他可能拿哪些牌走到這裡。',
  sections:[
    {
      title:'加到 7.1bb，BTN 還要補多少？',
      paragraphs:[
        'BTN 已經放了 1.9bb，所以再補 5.2bb 就能跟。跟完底池是 5.7 加上兩份 7.1，合計 19.9bb。假設現在就攤牌，跟注要分到 5.2 ÷ 19.9，約 26% 的底池。實際上，兩人各還有 20.8bb，拿一手邊緣牌跟進去，轉牌可能得再付一整個底池。',
        '打開 BTN 面對加注的策略。AKo 幾乎全蓋，88 則幾乎都再推回去。QQ 和 77 幾乎全跟，連 98o 也超過九成平跟。只看 BTN 沒有再加注，就把最大的順子排除掉，會低估 BB 推進去時可能碰到的牌。'
      ]
    },
    {
      title:'兩對想推，順子為什麼能等？',
      paragraphs:[
        '在 2♥，假設 BB 拿 7♥6♥，BTN 拿 Q♠Q♥。河牌發 5，BB 最好的兩對還是 7 和 6，BTN 卻能用 Q 和 5 反超。BB 現在推，QQ 若蓋，這些反超機會就消失了。QQ 若跟，BB 在領先時把籌碼放了進去。',
        '換成 BB 拿 98o，同樣的 QQ 已經沒有牌能反超。讓 QQ 在轉牌自己下注，或等到河牌再收錢，都有吸引力。BB 過牌後，BTN 全範圍仍有約三分之二會打。這裡 BB 拿 98o 直接推，平均比過牌少了約 1.07bb。',
        '換成 9♣，連 98o 也得重新算。假設對手拿 T8，現在就有更大的順子。拿兩張梅花也已經成花。要決定哪些牌適合繼續推，先回去查這些手牌有多少會在翻牌跟這筆加注。'
      ],
      chart:chart('過牌加注被跟後，BB 在轉牌直接推的比例',byCard(afterRaise,id=>pct(id,a=>a.jam)))
    },
    {
      title:'把三條線放在一起，回頭看大盲的 A7o',
      paragraphs:[
        '三次都發 2♥，BB 也都拿頂對頂踢腳。翻牌雙方過牌，BTN 把很多 KQ 留在範圍裡，BB 可以主動打。翻牌 BB 過牌跟注，BTN 先打過一槍，範圍裡多了很多 98。這時 BB 拿 A7o 幾乎都再過牌。',
        '第三次，BB 翻牌加到 7.1bb 被跟，轉牌 A7o 全推。仔細看，翻牌面對 1.9bb，BB 只把約 4% 的 A7o 加到這個尺寸。走到轉牌，這格相當於 0.12 組，跟翻牌雙方過牌留下的將近三組差很遠。',
        '把 BB 的後手也放回來想。只跟翻牌那一注，轉牌要推得拿 26bb 去爭 9.5bb。翻牌加注被跟後，推約一個底池就能讓聽牌決定要不要打光。圖裡最後一列的 100%，只適用於真的走到這裡的那一小部分 A7o。'
      ],
      chart:chart('同一張 2♥，BB 拿 A7o 主動下注的比例',[
        ['雙方過牌',pct(afterChecks[0],bet,'A7o')],
        ['過牌跟注',pct(single+'2h',bet,'A7o')],
        ['過牌加注',pct(afterRaise[0],bet,'A7o')]
      ])
    }
  ],
  transfer:'同樣是 BB 過牌加注被跟，轉牌換成 K♦，還能拿 A7o 推嗎？',
  resolution:'這條線的 A7o 已經全過牌了。K♦ 讓一對 7 降成第二對，BB 的 76s 卻還是兩對，仍然很常直接推。自己拿的牌怎麼變，和整體範圍怎麼變，要各看一次。',
  rule:'過牌加注後，先算還剩幾倍底池，再從對手的跟注範圍裡挑一手會被你打掉的牌。讓它看河牌，對你是多一次收錢的機會，還是多一次被反超的風險？'
};

const mixed={
  id:'core-mixed-flop',topic:'mixed_flop',title:'綜合翻牌，從翻前重建雙方範圍',
  aim:'固定位置和牌面，比較單加注池與 3bet 底池的打法',
  tags:['翻牌','ChipEV','30bb','BTN','BB','SRP','3bet pot'],focus:'98s',
  nodeIds:[IP,three+'-X',single,three],
  intro:'現在把翻前到轉牌串起來。兩次都是 30bb，BTN 開到 2.1bb。第一次 BB 跟注，第二次 BB 加到 8.2bb，BTN 跟注。翻牌都是 7♦6♣5♣，BB 都過牌。這次你坐在 BTN，拿到 98s。',
  question:'翻前多一次加注，為什麼天順就能慢打？',
  feedback:'把四種花色的 98s 合起來看，BTN 在單加注池幾乎都打，在 3bet 底池卻大多跟著過牌。先比較兩次 BB 的過牌各留下了哪些牌，再算分兩街打還能不能收足。',
  sections:[
    {
      title:'兩次都輪到 BTN，前面的過牌有什麼不同？',
      paragraphs:[
        '第一次 BB 翻前跟注，BTN 仍是翻前最後加注的人。BB 過牌後，BTN 可以決定要不要持續下注。第二次 BB 才是翻前最後加注的人。他先放棄持續下注，BTN 才有機會出手。',
        '還記得 BB 拿 QQ 和 AA 的差別嗎？在 3bet 底池裡，QQ 幾乎都先打，AA 卻還有約兩成過牌。如果 BTN 拿 KK，看到對手過牌，原本能贏的 QQ 已經少了很多，輸給的 AA 卻還有一部分在。'
      ],
      chart:chart('同一張翻牌，BB 整個範圍的過牌率',[
        ['單加注池',pct(single,check)],['3bet 池',pct(three,check)]
      ])
    },
    {
      title:'過牌以後，只靠轉牌和河牌來得及嗎？',
      paragraphs:[
        '單加注池有 5.7bb，每人還有 27.9bb。假設翻牌都過牌，轉牌打滿池被跟，到河牌仍有 22.2bb，要打進 17.1bb 的底池。對方一路平跟的話，想打光就得有一街下超過底池。',
        '3bet 底池已經有 17.9bb，每人只剩 21.8bb。翻牌跟著過，轉牌就算只打半池被跟，河牌剩 12.85bb，推進 35.8bb 的池裡只要再打約三成六。這時留著天順，讓對手有機會把沒中的牌變成一對，代價就小多了。',
        '回想翻牌第一課的 88。這手也擋住對手的順子，但如果讓兩張高牌免費看到轉牌，中一對就可能反超。兩個底池裡，BTN 拿 88 幾乎每次都下注。慢打來得及，還得看這手牌多怕下一張。',
        '這也是比較兩個範圍時值得一起挑 98s 和 88 的原因。兩手都很強，一手能讓對方補到一對再收錢，另一手卻有理由現在就讓他蓋牌。'
      ],
      chart:chart('BB 過牌後，BTN 全範圍和 98s 的過牌率',[
        ['全部 單加注',pct(IP,check)],['全部 3bet',pct(three+'-X',check)],
        ['98s 單加注',pct(IP,check,'98s')],['98s 3bet',pct(three+'-X',check,'98s')]
      ])
    },
    {
      title:'下一次遇到陌生的翻牌，從哪裡開始？',
      paragraphs:[
        '先把牌面遮住，講出翻前誰開池、誰再加注、誰只跟。翻開三張公牌，找出雙方能有的最大牌，再挑一手需要保護的牌。像剛才的 98s 和 88，如果下一張發 K♦，哪手會開始後悔讓對方免費看牌？',
        '進階比較就從這裡開始。這次從單加注池換到 3bet 池，後手和兩家的範圍都變了。想知道多深才需要提早收錢，可以先固定位置和牌面，對照不同碼量的 3bet 池。想研究翻牌結構，就保留碼量和翻前行動，把 765 換成 A 高彩虹面。每次挑一手打法改變的牌，再用雙方的範圍和各個選項的 EV 檢查原因。'
      ]
    }
  ],
  transfer:'如果翻牌兩家都過，轉牌發 2♥，兩個底池裡 BTN 各還有多少組 98s？',
  resolution:'兩邊原本各四組，2♥ 不會移除任何一組。用四乘上翻牌過牌率，單加注池約剩 0.12 組，3bet 底池約剩 3.26 組。現在回到第一堂轉牌課，BB 同樣面對一次過牌，卻要對付兩個很不一樣的範圍。',
  rule:'先從翻前找出兩家能帶進來的牌，再看上一步行動留下多少組。把後手除以底池，算出還有幾街能收錢，最後才選手牌和下注尺寸。'
};

export const turnCourseCore=[checkedThrough,betCalled,raised,mixed];
