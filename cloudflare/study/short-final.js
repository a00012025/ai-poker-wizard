import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {pct} from './frequency.js';

const equal=['t17311','t17468','t17257'];
const btn=equal.map(k=>k+'-BTN');
const defend=equal.map(k=>k+'-BB-BTN');
const catchJam=defend.map(k=>k+'-jam');
const reraise=equal.map(k=>k+'-BTN-BB3');
const tags=['決賽桌','ICM','10bb','15bb','20bb','BTN','BB'];
const jam=a=>a.jam&&a.code.startsWith('R');
const code=c=>a=>a.code===c;
const call=code('C');
const chart=(label,rows,unit='%')=>({label,rows,unit});
const series=(ids,action,hand,label=hand)=>ids.map(k=>[label+' '+nodes[k].depth,pct(k,action,hand)]);
const bb=defend[2],chip='c20-BB-BTN',four='t17257-BB-BTN4';
const mixed='t17687-BTN',mixedChip='s17687-BTN';
function pressureRows(){
  const table=pressure.find(t=>t.id==='t17687');
  const seat=p=>nodes[mixed].positions.indexOf(p);
  return [['BTN','SB'],['SB','BTN'],['BTN','BB'],['BB','BTN']].map(([p,q])=>
    [p+' 對 '+q,+(table.rp[seat(p)*8+seat(q)]*100).toFixed(2)]);
}
export const shortFinal=[
  {
    id:'ft-size',focus:'A9o',title:'整桌從 10bb 變 20bb，為什麼 BTN 能玩的牌少了？',
    tags:[...tags,'Open jam'],nodeIds:[...btn,...catchJam,...defend],
    intro:'千人賽決賽桌剩八家，大家籌碼都一樣。假設下一級盲注直接翻倍，原本整桌 20bb 變成 10bb。我的位置跟獎金都沒變，後面還是兩家，我可以繼續沿用原本的開池範圍嗎？',
    question:'10、15、20bb，哪一桌 BTN 第一家入池會玩最多牌？',
    options:['10bb','15bb','20bb'],answer:0,
    feedback:'10bb 約玩 49.4%，15bb 約 40.2%，20bb 只剩 36.5%。這三桌 BTN 對大盲的風險溢酬卻一樣，都是約 13.13 個百分點',
    sections:[
      {title:'獎金壓力一樣，偷到一次盲值多少？',paragraphs:[
        '八家原本都佔總籌碼八分之一。假設單挑打光，贏家都變成四分之一，輸家都出局。這個等額輸贏比較裡，輸掉的獎金期望除以贏到的獎金期望，也就是 bubble factor，三桌都約 1.71',
        '但兩盲跟 ante 一共 2.5bb。10bb 我打蓋一次，籌碼直接多四分之一。20bb 只多八分之一。假設被接必輸，先用 ChipEV 看全下打平需要兩家都蓋的比例，10 ÷ 12.5 = 80%，20 ÷ 22.5 約 88.9%。真的被接我還有勝率，還得換回獎金價值，這個算式只隔離下注成本的差別',
        '對照解，直接推從 40.8% 降到 10.7%，小開從 8.6% 上升到 25.8%。有一部分轉去小開，剩下那段連小開都不想玩了',
      ],chart:chart('BTN 全範圍，分開看兩種尺寸（bb）',[...series(btn,jam,null,'推'),...series(btn,code('R2'),null,'小開')])},
      {title:'哪一手我最容易記錯？',paragraphs:[
        '15bb 拿 A9o，直接推只剩約 22%，換 ATo 卻全推。這兩手如果都先開 2bb，遇到大盲推還可以蓋牌。拿比較好的那一手反而先打光，我會想查哪些更差的 A 願意接，以及打蓋 KQ 這種有兩張活牌的組合有多值錢',
        '看大盲的答案，15bb 面對 BTN 推，A9o 蓋而 ATo 接。這代表我拿 A9o 的時候，對方願意接的 ATo 會壓著我。換我拿 ATo，碰到對方 ATo 能平分來得多。這只是其中一格，還有小盲和其他牌，不能單靠它斷定全推的成因',
        '再看 BTN 自己推減小開，A9o 是負 0.00200，ATo 是正 0.01690，單位沿用該節點 GTOW EV。動作差到快八十個百分點，A9o 卻非常接近無差異',
      ],chart:chart('BTN 直接推，固定一手換碼量（bb）',[...series(btn,jam,'A9o'),...series(btn,jam,'ATo')])},
    ],
    rule:'盲注一漲，先重算無人抵抗能拿到自己籌碼的幾成，再看邊界牌要換尺寸還是退出範圍。',
    transfer:'87s 在 10bb 直接推，到了 20bb 是不是只要改成開小就好？',
    resolution:'20bb 拿 87s 約 73% 蓋，只有約 27% 開小。小開相對蓋的 EV 是負 0.00029，接近打平。把原本會推的牌全部搬進小開範圍，會多出不少邊界牌。',
  },
  {
    id:'ft-catch',focus:'ATo',title:'BTN 推過來，BB 的 ATo 到幾個盲要放掉？',
    tags:[...tags,'ChipEV','接全下'],nodeIds:[...catchJam,'c10-BB-BTN',...btn,'c10-BTN'],
    intro:'決賽桌八人等碼，BTN 直接推，SB 蓋。我在 BB 拿 ATo，前面有個位置推這麼多牌，還有一個盲已經放了，第一個反應很容易是這手怎麼能蓋',
    question:'只比較這三個深度，哪一桌 ATo 會接，往下一格 A9o 就蓋？',
    options:['10bb','15bb','20bb'],answer:1,
    feedback:'10bb 兩手都接。15bb 只接 ATo。20bb 兩手都蓋。先把對方打幾個盲跟他拿什麼打分開看',
    sections:[
      {title:'籌碼門檻只多了不到四個百分點',paragraphs:[
        '10bb 接要補 9，最後池子 21.5，籌碼打平約 41.9%。15bb 補 14 去分 31.5，約 44.4%。20bb 補 19 去分 41.5，約 45.8%。裡面都有 ante 合計 1bb 跟小盲的半個盲',
        '但我面對的全下範圍從 40.8% 變成 24.3%，再縮到 10.7%。碰到 15bb 的推，我拿 ATo 跟比蓋多 0.24617 個 GTOW EV 單位，A9o 卻少 0.45082。對方 ATo 還全推，A9o 卻有快八成走小開，我希望壓制的牌少了很多',
        '到了 20bb，BTN 的 ATo 跟 A9o 自己都不推了。這裡不是把同一個人的同一段牌拿來多收我幾個盲。想重現實戰對手如果推太寬，要把他多推的牌一組一組放回來',
      ],chart:chart('BB 對 BTN 直接推的跟注比例（bb）',[...series(catchJam,call,'A9o'),...series(catchJam,call,'ATo')])},
      {title:'把碼量固定在 10bb，拿掉獎金試一次',paragraphs:[
        '同樣八家各 10bb、BTN 推、SB 蓋，ChipEV 的大盲約接 30.6%，決賽桌只接 11.5%。回頭看 BTN，ChipEV 直接推 37.6%，決賽桌還稍微增加到 40.8%。光看對方推多寬，我可能會往完全相反的方向調整',
        '例如 66，ChipEV 接比蓋多 2.117bb。換決賽桌同一條線卻是純蓋。等碼打光輸了第八名，贏了有四分之一籌碼，但還沒拿到冠軍的獎金。這兩個結果的獎金價值不對稱，另外兩棵樹的推牌組成也跟著改變',
        '等額輸贏時 BF 約 1.71，打平要約 63.1%，比五成多出的 13.1 個百分點叫風險溢酬。這裡我蓋掉還有 9bb，跟贏拿 21.5bb，兩端跟等額輸贏的例子不一樣，不能直接拿 41.9% 加 13.1% 當精確答案',
      ],chart:chart('同樣 10bb，BB 整體接推比例',[['ChipEV',pct('c10-BB-BTN',call)],['決賽桌',pct(catchJam[0],call)]])},
    ],
    rule:'先用死錢算籌碼價格，然後查對方真的用哪些牌推。接輸會出局時，再把跟贏、跟輸、蓋牌後的籌碼各換成獎金期望。',
    transfer:'10bb 既然 A9o 都能接，A5s 有同花又能成小順，要不要一起接？',
    resolution:'這裡 A5s 跟比蓋少 0.16571 個 GTOW EV 單位。拿 A9o 能壓住的一些小 A，換成 A5s 反而會壓住我。同花和順子的補償要對照實際範圍。',
  },
  {
    id:'ft-resteal',focus:'TT',title:'BB 的 TT，10bb 推、15bb 跟、20bb 又推？',
    tags:[...tags,'3bet jam','ChipEV'],nodeIds:[...defend,chip,...reraise,...equal.map(k=>k+'-BTN-BB3-jam')],
    intro:'BTN 沒推，只開 2bb。SB 蓋到我在大盲拿 TT。原本想從短到深找到一個點，超過這個點就不用推。結果中間有一格完全不照這個順序走',
    question:'哪一個深度，BB 拿 TT 幾乎全部只補 1bb？',
    options:['10bb','15bb','20bb'],answer:1,
    feedback:'10bb 約八成推，15bb 全跟，20bb 又有將近八成推。先把頻率拿掉，只看我如果三桌都跟，哪一桌真的會少賺很多',
    sections:[
      {title:'這個反轉值得多背一個例外嗎？',paragraphs:[
        '10bb 推比跟多 0.00087，20bb 多 0.00074。15bb 剛好相反，推比跟少 0.03199。這是分別在各桌比較兩個行動的 GTOW EV。前後兩格很接近無差異，中間一格才值得多看',
        '15bb 的 BTN 原本有 24.3% 直接推，只有 15.9% 開到 2。小開遇到 BB 推，有 75% 會蓋。拿 TT 我既希望讓兩張高牌放棄勝率，也不想把比我小很多的對子全部趕走。可是一開始 22 到 66 幾乎都先推掉了，根本不能假設現在還有完整的小對可以收',
        '再到 20bb，66 有超過一半小開，但面對 BB 直接推又會蓋。單看開池範圍多了 66，不代表它會接。要找出讓 TT 改變策略的原因，還得把小開後會接跟會蓋的部分分開，接著估平跟翻後能拿多少',
      ],chart:chart('BB 拿 TT 對 BTN 開 2bb 的直接推比例',series(defend,jam,'TT'))},
      {title:'同一個位置，換成 A5s 跟 66 就往兩邊走了',paragraphs:[
        '固定 20bb。ChipEV 拿 66 全推，到了決賽桌卻全跟。A5s 在 ChipEV 全跟，到了決賽桌反而推約 82%。如果我只記得決賽桌大家少打光，這兩手至少會記錯一手',
        'A5s 會把對方 AA 從 6 組減到 3 組，AKo 從 12 組減到 9 組。66 沒擋到這些手牌。這個效果兩種計分方式都有，重要的是對方現在願意拿哪一段接。決賽桌 BTN 小開面對推，只有約 21.1% 跟。若他留下的多是大 A 跟大對，擋到它們可能特別有用',
        '也要看成本。決賽桌 A5s 推比跟只多 0.00223，66 推卻比跟少 0.04232。兩個解的 BB 小 3bet 也不同，ChipEV 加到 6，決賽桌加到 5。固定了碼量和開池大小，沒有固定所有後續選項',
      ],chart:chart('20bb 大盲面對 2bb，兩手牌的直接推比例',['66','A5s'].flatMap(h=>[chip,bb].map(k=>[h+(k===chip?' 籌碼':' 決賽桌'),pct(k,jam,h)])))},
    ],
    rule:'想簡化混合策略，先看自己習慣那個動作少多少 EV。三張表的顏色很跳，可能只有一格選錯真的比較貴。',
    transfer:'如果我把 TT 在 15bb 也改成小 3bet 到 4bb，能不能少付一點代價？',
    resolution:'跟是 0.54937，小 3bet 只有 0.49291，差 0.05646。這裡小加注比直接推還差。中間的尺寸不保證是兩種打法的折衷。',
  },
  {
    id:'ft-five',focus:'K5o',title:'決賽桌 20bb，BB 拿 K5o 竟然加到 5bb？',
    tags:['決賽桌','ICM','20bb','BB','BTN','3bet','4bet'],
    nodeIds:[bb,reraise[2],four,four+'-jam',...reraise.slice(0,2)],
    intro:'八人決賽桌等碼 20bb，BTN 開到 2bb，小盲蓋。我在大盲原本想看 AK 怎麼挑 3bet 尺寸，反而先注意到 K5o。它有四成多跟 AK 一起加到 5bb',
    question:'K5o 換成 K8o，對方並沒有換人。BB 小 3bet 的比例會怎麼變？',
    options:['更常加','差不多','只剩約 4%'],answer:2,
    feedback:'K5o 約 42.2% 加到 5，K8o 只剩 4.2%。先把這兩手都拿去跟，看看原本平跟各有多少價值',
    sections:[
      {title:'換了一張 kicker，兩個行動到底差多少？',paragraphs:[
        'K5o 跟 0.00599，加到 5 有 0.00588。K8o 跟 0.01435，加到 5 有 0.01447。兩手的跟和加注在各自那格都差不到 0.0002 個 GTOW EV 單位。連稍微領先的方向都和高頻行動對不上，我不會硬替這個四成跟四趴編一個唯一的解釋',
        '我會先查兩件事。第一，兩手都擋一張 K，對方的 KK 都從 6 組降到 3 組。第二，K8o 平跟能壓制更多 Kx。比方他有 K7o，我們都中 K 的時候，拿 K5o 跟 K8o 差很多。但要確認這個想法，得先看 K7o 有沒有走小開，以及遇到 5bb 會不會蓋',
        '讓我更在意的是 K5o 直接推變成負 0.01781，K8o 也變成負 0.02450。手上有一張 K 可以拿來做小加注的理由，還不足以讓我把 20bb 全推進去',
      ],chart:chart('BB 面對小開，加到 5bb 的比例',['K5o','K8o','AKo','AA'].map(h=>[h,pct(bb,code('R5'),h)]))},
      {title:'真的被推回來，這兩手有多好蓋？',paragraphs:[
        'BTN 面對 5bb 有 46% 蓋、22.6% 跟、2.2% 加到 10，另外 29.3% 直接推。最後這條線我已經放了 5bb，需要再補 15 去分 41.5bb。純籌碼價格約 36.1%，決賽桌還有出局成本',
        '走到這裡 K5o 約 5.07 組，K8o 只剩約 0.51 組。兩手都全蓋，硬接分別比蓋少 2.92350 跟 2.65317。對照第一步平跟和小加注那一點點差距，我會先把第二步的計畫想清楚',
        '另外看 AKo。它約 98% 先加到 5，遇到 BTN 推卻會全接。把 K5o 和 AKo 放在同一個尺寸，遇到反擊以後，這兩手的任務就分開了',
      ],chart:chart('BB 加到 5bb，面對 BTN 推 20bb 的跟注比例',['K5o','K8o','AKo','AA'].map(h=>[h,pct(four+'-jam',call,h)]))},
      {title:'那個看起來很奇怪的 10bb 是誰在用？',paragraphs:[
        '20bb BTN 拿 AA 遇到 5bb，約 57% 跟、43% 加到 10，自己完全不先推。跟有 3.34240，加到 10 有 3.34122，推只剩 3.09952。拿 AKo 卻是直接推。我猜 AA 比較不介意讓 BB 再往下走，甚至再推一次',
        'BB 遇到 10bb 約 55.4% 蓋、43.6% 推，平跟不到 1%。這時 K5o 一樣全蓋。直接推跟加到 10，都能打蓋 K5o，想知道 AA 為什麼挑小尺寸，就要去找那些會對兩種尺寸做不同決定的牌',
        '再換 10bb 跟 15bb，BB 都是加到 4。BTN 的 AA 前者全推、後者全跟。補完 2bb 後底池同樣 9.5bb，後手一個剩 6、一個剩 11。兩個解連再加一次的非全下選項都沒有，不能直接套這裡加到 10 的打法',
      ],chart:chart('BTN 拿 AA 面對小 3bet 的直接推比例',series(reraise,jam,'AA'))},
    ],
    rule:'學小 3bet 時，先把被推要蓋跟被推要接的牌各挑一手。最容易犯的大錯往往在付了第一筆錢以後。',
    transfer:'如果我拿 K5o 加到 5bb，只想立刻打蓋對方，被繼續就輸掉全部新增投入，46% 的蓋牌率夠嗎？',
    resolution:'先用籌碼算，從 1 加到 5 要多放 4bb，打平要 4 ÷ (4 + 4.5) ≈ 47.1%。整體 46% 還差一點。但指定 K5o 會改變對方組合，被跟也有翻後，而且決賽桌的籌碼價值不線性。這個估算只能幫忙找下一個要查的條件。',
  },
  {
    id:'ft-between',focus:'22',title:'BTN 還是 20bb，只有一個盲位能淘汰我，22 怎麼反而要蓋？',
    tags:['決賽桌','ICM','ChipEV','20bb','BTN','SB','BB','非等碼'],
    nodeIds:[mixed,mixedChip,btn[2],'c20-BTN','t17687-BB-BTN','s17687-BB-BTN'],
    intro:'千人賽決賽桌，從 UTG 到 BB 依序是 23、29、75、35、15、20、26、17bb。前面蓋到我，SB 可以讓我出局，BB 只能拿走 17bb。等碼 20bb 兩家都能淘汰我，怎麼那桌敢推的 22，來這桌卻不玩了？',
    question:'把這八個人的籌碼一模一樣放進 ChipEV 解，輪到 BTN 拿 22，會怎麼打？',
    options:['蓋掉','開 2bb','推 20bb'],answer:2,
    feedback:'ChipEV 推比蓋多約 0.256bb。決賽桌兩個尺寸都比蓋差。先把桌上的另外五個人放回去，看看輸掉一手會換到什麼位置',
    sections:[
      {title:'大盲不能淘汰我，卻可以把我打到剩 3bb',paragraphs:[
        '我有 20bb，原本還有 15bb 跟 17bb 兩家比我短。如果只有 BB 接我，輸掉剩 3bb，馬上變成最短。換 SB 接，輸掉直接第八名。兩種結果差很多，但贏了也還有一個 75bb 的人在上面',
        '這桌 BTN 對 SB 的 BF 約 1.61，對 BB 約 1.43。BF 比的是等額籌碼輸掉和贏到時，獎金期望變化的比值。用 BF ÷ (1 + BF) 減掉五成，風險溢酬 RP 分別約 11.74 跟 8.79 個百分點。換 BB 看 BTN，RP 約 9.96。不能拿我的數字代替他接我的壓力',
        '有趣的是等碼 20bb，兩盲對我的 RP 都有 13.13 個百分點。這張非等碼桌我自己承擔的壓力比較低，對手接我的壓力也比較低。光數幾家能淘汰我，還漏掉他們願意接多寬',
      ],chart:chart('左方是做決策的人，右方是對手',pressureRows(),' 個百分點')},
      {title:'我想分開看碼量和獎金，先做兩次比較',paragraphs:[
        '第一組都看決賽桌。20bb 等碼 BTN 推 10.7%，換成這桌只推 2.9%。拿 22，等碼推比蓋多 0.01043。換成非等碼，推比蓋少 0.02284，開 2 也少 0.02958。兩邊都不算離邊界很遠',
        '第二組固定整桌籌碼，把非等碼決賽桌換成 ChipEV，推從 2.9% 增加到 8.5%，22 又回到純推。前面那組換了八家籌碼比例，這組固定了碼量，但對手也換了策略。像 BB 面對 2bb，決賽桌能加到 5，ChipEV 則是 6。這兩組對照都不能單獨證明是某一個因素造成',
        '實戰我會特別找兩盲有沒有願意接我推的中對。拿 22 沒擋到那些比我大的口袋對，平常很想打蓋的兩高張如果也多接一些，連直接收池的機會都少了。這是要回去檢查的假設，RP 本身不會告訴我哪一手一定接',
      ],chart:chart('BTN 有 20bb，首入池直接推的比例',[['等碼 FT',pct(btn[2],jam)],['非等碼 FT',pct(mixed,jam)],['非等碼籌碼',pct(mixedChip,jam)]])},
      {title:'退一步，還有哪些牌其實可以繼續玩？',paragraphs:[
        '這桌拿 66 約 68% 小開、32% 推。小開跟推的 EV 分別是 0.01807 和 0.01751。22 兩個都負，66 兩個都正。當我看到 22 被拿掉，還不能直接推到小對全部不玩',
        'JTs 的差距更有趣。ChipEV 有約 71% 推，決賽桌只剩 12%。但是決賽桌 JTs 小開 0.04584，推 0.04562，行動切換得很明顯，兩個價值卻很接近。這種牌我會先想自己有沒有把握處理開 2 以後的反擊',
      ],chart:shareMixed()},
    ],
    rule:'把覆蓋關係往兩邊算。自己輸了會剩多少，對手如果接輸又會剩多少。再用同一組籌碼的 ChipEV 解查哪些差別在獎金加入以前就存在。',
    transfer:'這桌如果只有 BB 跟，BTN 推 20bb 以後看見的最後底池是不是 41.5bb？',
    resolution:'BB 只能跟到 17bb，另 3bb 退回 BTN。兩家各放 17，加上 SB 的 0.5 跟 ante 的 1，底池 35.5bb。拿 41.5bb 算會高估被接能贏到多少。',
  },
];
function shareMixed(){
  return chart('非等碼決賽桌，BTN 各手牌的小開和推',['22','66','JTs'].flatMap(h=>[
    [h+' 小開',pct(mixed,code('R2'),h)],[h+' 推',pct(mixed,jam,h)]
  ]));
}
