import nodes from './data.js';

const co='f80-co-btn-Ad6s2h';
const small=co+'-9c-B';
const wet='c30-BB3-7d6c5c';
const clubs=wet+'9c-X';
const dry='c30-BB3-Ad6s2h';
const nine=dry+'9c-X';
const sb='f80-lj-sb-7d6c5c';
const paid=sb+'-9c-B';
const srp='c30-BTN-7d6c5c';
const ev=(id,k,a)=>nodes[id].hands[k].ev[nodes[id].actions.findIndex(x=>x.code===a)];
const diff=(id,k,a,b)=>+(ev(id,k,a)-ev(id,k,b)).toFixed(4);
const chart=(label,rows)=>({label,rows,unit:'bb'});
const compare=(label,id,hands,a,b)=>chart(label,hands.map(k=>[k,diff(id,k,a,b)]));
const coLine=[small,co+'-9c',co+'-B',co];
const coTags=['轉牌','ChipEV','80bb','CO','BTN','4bet pot'];
const threeTags=['轉牌','ChipEV','30bb','BTN','BB','3bet pot'];

export const turnCourse=[
  {
    id:'turn-punt',title:'兩槍都打 10%，55 怎麼突然想加到五倍？',
    tags:[...coTags,'詐唬','小對子'],nodeIds:coLine,focus:'55',
    intro:'80bb，CO 開到 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。翻牌 A♦6♠2♥，CO 打 4.45bb 被跟。轉牌 9♣，底池 53.4bb，CO 再打 5.35bb。輪到 BTN，先比較 55、77、88。',
    question:'三手都輸給一對 A。面對這筆小注，哪手最少加到 26.5bb？',
    options:['55','77','88'],answer:2,
    feedback:'55 跟 77 都超過九成五 raise，88 大概只有三成。在這個尺寸上，用 88 跟注的 EV 還高了約 0.34bb。',
    sections:[
      {title:'把小對子轉成詐唬，能比跟注多賺多少？',paragraphs:[
        '55 跟注的 EV 約 0.173bb，加注有 0.665bb。換成 88，跟注還有 0.146bb，加注卻變成負值。兩手跟注的 EV 很接近，真正拉開差距的是加注的收益。只說「88 有攤牌價值」還解釋不完。',
        '先做個簡化。BTN 加到 26.5bb，CO 蓋就收 58.75bb，CO 跟或再加就當作 BTN 輸掉 26.5bb。打平需要 CO 蓋 26.5 ÷ 85.25 ≈ 31.1%。要勝過 55 跟注的 EV，還要把 0.173 加進分子。這個估算暫時忽略加注被跟之後的河牌決策。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['55','77','88'],'R26.5','C')},
      {title:'拿 88，會擋住 CO 哪些下注後願意蓋的牌？',paragraphs:[
        'CO 拿 88 約 37% 打 5.35bb，77 約 42%。如果 BTN 持有 88，CO 的 88 從最多六組縮成一組。假如這些牌下注後會蓋，BTN 就擋掉了詐唬最想逼走的牌。不過 77 同樣擋住對手的 77。要比較這兩手，還得查 CO 各有幾組走到這裡，以及面對加注各蓋多少。',
        '再看 BTN 有幾組 55。翻牌面對第一槍時已經只剩約 0.36 組，其中四成多直接加注，平跟到轉牌只剩約 0.2 組。即使這裡幾乎全加，對整體加注範圍的貢獻也不到一組。'
      ]},
    ],
    rule:'拿小對子詐唬，先比加注和跟注的 EV，再找出對手下注後可能棄牌的組合，確認手上兩張牌擋掉幾組。',
    transfer:'既然 55 想讓他蓋，直接推是不是更乾脆？',
    resolution:'這條線 55 推的 EV 約 −2.367bb，和小一點的加注差約 3bb。推多冒的風險，要有更多原本會接 26.5bb 的牌改蓋才補得回來。'
  },
  {
    id:'turn-trap',title:'同一個小注，AKs 想加，AA 卻慢打到 Turn？',
    tags:[...coTags,'慢打','阻擋效應'],nodeIds:coLine,focus:'AA',
    intro:'80bb，CO 4b 到 21bb，BTN 拿 AA 跟注。翻牌 A♦6♠2♥，CO 打 4.45bb，BTN 拿最大暗三條平跟。轉牌 9♣，CO 再打 5.35bb。已經慢打一街，現在加注還能向哪些牌收錢？',
    question:'這裡拿哪一手加到 26.5bb，平均 EV 反而比跟注少了將近 1bb？',
    options:['AA','AKs','66'],answer:0,
    feedback:'AA 在 Flop 已經全部跟，到 Turn 還是幾乎全跟。AKs 和 66 則幾乎都加到 26.5bb。',
    sections:[
      {title:'要向 AK 拿價值，對手最多能有幾組？',paragraphs:[
        '公牌已經有一張 A。BTN 拿 66，CO 最多有 3 × 4 = 12 組 AK。換成 BTN 拿 AA，CO 的 AK 只剩 1 × 4 = 4 組，連翻前可能拿來 4b 的 AA 也全部消失。',
        '這只是扣掉已知牌後的上限。CO 拿 AKs、AKo 在轉牌打 5.35bb 的比例都只有約四分之一，更常打 26.7bb。小注裡本來就只剩部分 AK，再被 BTN 的兩張 A 擋掉一批，現在加注能收錢的對象就更少了。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['AA','AKs','66'],'R26.5','C')},
      {title:'轉牌只跟，河牌來得及打光嗎？',paragraphs:[
        '轉牌跟完，底池 53.4 + 5.35 × 2 = 64.1bb，後手 80 − 21 − 4.45 − 5.35 = 49.2bb。即使 CO 在河牌過牌，BTN 有位置，仍能用約 77% pot 推全下。跟深碼單加注池相比，慢打一街比較不必擔心底池做不大。',
        '再想想慢打會讓哪些牌免費反超。66 對上 AK，河牌掉 A 看似危險，試著把雙方最好的五張牌排出來。反過來，AA 對上 66，最後一張 6 確實會讓對手變四條。先辨認真正的勝張，再看對方有多少這樣的組合。'
      ]},
    ],
    rule:'慢打前先算 River 剩多少，再扣掉自己手上的牌，看對方有多少頂對真的可以付兩次。',
    transfer:'假如 66 對上 AK，River 發 A，兩家各打什麼？',
    resolution:'66 做成 666AA 葫蘆，AK 只有三條 A。剩下的兩張 A 都無法讓 AK 反超 66。'
  },
  {
    id:'turn-redraw',title:'3bet pot 的 9♣，AA 推八成，88 做成順反而不推？',
    tags:[...threeTags,'順子','阻擋效應'],nodeIds:[clubs,wet+'9c',wet+'-X',wet+'-XB'],focus:'88',spectrum:wet+'9c',
    intro:'30bb，BTN 開到 2.1bb，BB 3b 到 8.2bb，BTN 跟注。翻牌 7♦6♣5♣，BB 過牌跟注 BTN 的 4.5bb。轉牌 9♣，底池 26.9bb，雙方各剩 17.3bb，BB 再次過牌。',
    question:'如果把所有 88 簡化成打光，和直接 check back 比，每次平均少多少？',
    options:['不到 0.01bb','約 0.27bb','超過 2bb'],answer:1,
    feedback:'這手牌最常打的其實是 2.7bb。光是拿全下跟過牌比，已經少了約 0.267bb，跟小注比則少約 0.315bb。',
    sections:[
      {title:'翻牌同樣六組，為什麼轉牌 AA 剩不到兩組？',paragraphs:[
        '翻牌 BTN 的 88 和 AA 各有六組。88 是超對加雙頭順，約 98% 打 4.5bb，AA 卻約七成過牌。沿著打 4.5bb 這條線來到轉牌，88 約剩 5.85 組，AA 只剩約 1.1 組。即使 AA 有八成推全下，加權後也貢獻不到一組。',
        'BTN 拿 88，外面只剩兩張 8。BB 的 T8 能做更大的順，其他單張 8 很多會分池，兩種組合都變少了。但 88 最多只帶一張梅花，BB 仍有不少兩張梅花的組合能做成同花。擋住順子，並沒有排除更強的花。'
      ],chart:compare('Turn 全下相對過牌',clubs,['AA','88'],'RAI','X')},
      {title:'拿走一張 A♣ 又差多少？',paragraphs:[
        '轉牌 BB 還沒過牌前，A♥A♦ 對 BB 範圍的 equity 約 59%，A♥A♣ 約 74%。拿 A♣ 排除了 BB 所有 A 高同花，河牌再掉梅花，BTN 也能做成 A 高花。還要留意牌面很連，別漏算同花順。',
        '假設 BB 拿 7♥6♥，AA 目前落後兩對，河牌再發 5 就能反超。換成 88，順子已經領先。若推全下能讓對手蓋掉兩對，AA 逼走了更好的牌，88 卻失去向弱牌拿價值的機會。這是假設，還得看 BB 面對全下實際會不會蓋兩對。'
      ]},
    ],
    rule:'先把順子的平分、輸給更高順、輸給花三種結果拆開，再問推牌打掉的是哪一段。',
    transfer:'如果拿 A♣A♥ 對 8♣7♣，River 再來一張普通梅花就贏嗎？',
    resolution:'8♣7♣ 在 Turn 已經湊成 5♣ 到 9♣ 的同花順。A 高花還是輸，不能把看得到的所有梅花都當乾淨 outs。'
  },
  {
    id:'turn-pair-draw',title:'同樣掉 9♣，98s 多了一對，87s 多了雙頭順，誰想打？',
    tags:[...threeTags,'第二槍','聽牌'],nodeIds:[nine,dry+'9c',dry+'-X',dry+'-XB'],focus:'98s',
    intro:'30bb，BTN 跟了 BB 加到 8.2bb 的 3b。翻牌 A♦6♠2♥，BB 過牌跟注 BTN 的 4.5bb。轉牌 9♣，BB 再過牌。87s 多了八張能成順的牌，值得拿來打第二槍嗎？',
    question:'固定打 6.7bb，跟 check 比，哪手多拿到超過 0.7bb？',
    options:['98s','87s','兩手都沒有'],answer:0,
    feedback:'98s 的 EV 從過牌 14.561bb 升到下注 15.288bb，87s 卻從 9.451bb 降到 9.260bb。多了八張能成順的河牌，下注的價值並沒有跟著上升。',
    sections:[
      {title:'把 KQ 打掉，兩手牌各賺到什麼？',paragraphs:[
        '98s 中了 9，已經領先 KQ。若 BB 棄牌，就放棄了靠三張 K、三張 Q 反超的機會。換成 87s，逼走的是一手目前領先的牌，收益更直接。問題在於 BB 還剩多少 KQ？',
        'BB 在轉牌第一次行動前，KQs 只剩約 0.16 組，其中一部分還會先下注。舉出一手適合逼走的牌，和證明對手有足夠多組合會棄牌，中間還差這一步。'
      ],chart:compare('打 6.7bb 相對過牌',nine,['98s','87s'],'R6.7','X')},
      {title:'過牌保證看到 River，這件事值多少？',paragraphs:[
        '87s 和公牌的 6、9 連成四張，5 和 T 都能成順。假設 BTN 打 6.7bb 被推，還要補 10.6bb，最後底池 61.5bb，打平約需 17.2% 勝率。只看八張順子牌，8 ÷ 46 約 17.4%，兩個數字很近。',
        '面對全下，要改算對上 BB 推牌範圍的勝率。若 BB 拿 A5，少了一張 5。若 BB 也拿 87，補到順子仍會分池。對上 KQ，7 或 8 也能讓 87s 反超。不能直接用 17.4% 判斷該不該接。',
        '再看一次分母。98s 和 87s 在翻牌大多過牌，這條線到 Turn 只剩約 0.07 和 0.05 組。這是拿來想過牌價值的邊界例子，實戰不值得為了它們去改整個翻牌策略。'
      ]},
    ],
    rule:'聽牌多了 outs，同時也增加免費看 River 的價值。下注前把可能被推的價格算完。',
    transfer:'如果 BTN 改打 2.7bb 被推，最後同樣打光，跟注門檻變多少？',
    resolution:'還要補 14.6bb，14.6 ÷ 61.5 約 23.7%。投入少，遇到推牌時剩下要補的反而比較多。兩個尺寸誘發的推牌範圍也可能不同。'
  },
  {
    id:'turn-club',title:'KQs 跟注有 11.57bb，為什麼還有八成蓋掉？',
    tags:['轉牌','ChipEV','80bb','LJ','SB','4bet pot','花色'],nodeIds:[paid,sb+'-9c-X',sb+'-9c',sb+'-B'],focus:'KQs',spectrum:sb+'-9c',
    intro:'80bb LJ 開池，SB 3b 到 10.3bb，LJ 回加到 22bb，SB 跟。7♦6♣5♣ 小盲過牌跟 4.6bb。Turn 9♣ 再過牌，LJ 打 13.8bb。',
    question:'SB 拿 KQs 全部跟注，能不能賺到和逐一挑選花色相同的 EV？',
    options:['可以，call 的平均 EV 最高','不行，要看哪一組 KQs 在賺錢'],answer:1,
    feedback:'KQs 這格裡，有一組已經成花，其他三組只有兩張高牌。要求四種花色採取同一個行動，就放棄了依牌力分別決策的好處。',
    sections:[
      {title:'先遮住花色，看起來兩手一樣好',paragraphs:[
        '輪到 SB 時底池有 69bb。假設跟完就攤牌，要 13.8 ÷ 82.8 ≈ 16.7%。KQs 的平均 call EV 約 11.567bb，AKo 約 11.562bb，差不到 0.01bb。結果 AKo 幾乎不蓋，KQs 卻約八成蓋。',
        '先回到 Turn 一開始。K♦Q♦ 對 LJ 範圍的 equity 約 12%，到達權重約 31%。K♣Q♣ 已經成花，equity 約 95%，到達權重卻只有約 8%。另外兩組 KQs 也都約 12% equity，權重各約 1%。四種花色不能各算四分之一。',
      ],chart:chart('面對 13.8bb 的平均跟注 EV',['KQs','AKo'].map(k=>[k,ev(paid,k,'C')]))},
      {title:'先平均再選，跟先選再平均，有什麼差？',paragraphs:[
        '假設有五手牌，跟注比棄牌少賺 1bb 的有四手，多賺 10bb 的有一手。全跟平均多賺 1.2bb。若前四手都蓋，只跟最後一手，平均能多賺 2bb。整體跟注有賺，逐手判斷卻該蓋掉八成，兩件事可以同時成立。',
        '再確認看的是哪一步。權益圖取自 SB 尚未過牌時，決策表則是 SB 過牌、LJ 下注後。中間多了兩次篩選。不能把圖上的 95% 當成面對這一槍的勝率，也無法光靠當時的組合權重推算出 81% 的棄牌率。'
      ]},
    ],
    rule:'若整格只能選一個動作，就比各動作的平均 EV。實戰看得見花色，先分清楚哪一組已成花，再決定該不該跟。',
    transfer:'K♣Q♣ 擋掉 A 高花了嗎？',
    resolution:'A♣K♣、A♣Q♣ 沒了，A♣J♣ 若翻前有走到這裡，還是更大的花。要再看 LJ 的 4bet 範圍。'
  },
  {
    id:'turn-air',title:'拿 QJo 沒中，怎麼偏偏等到出花才打第二槍？',
    tags:['轉牌','ChipEV','30bb','BTN','BB','SRP','阻擋效應'],nodeIds:[srp+'9c-X',srp+'2h-X',srp+'Kd-X',srp+'-X'],focus:'QJo',spectrum:srp+'9c',
    intro:'30bb，BTN 對 BB 單加注池。翻牌 7♦6♣5♣，BTN 拿 QJo 打 1.9bb 被跟。轉牌底池 9.5bb，BB 過牌。',
    question:'2♥、K♦、9♣ 都沒讓 QJo 中對。哪一張讓 BTN 將近八成繼續打？',
    options:['2♥','K♦','9♣'],answer:2,
    feedback:'2♥ 約九成過，K♦ 更少打。換成 9♣，過牌只剩約兩成。可是沿著 9♣ 最常用的 3.15bb 去看，下注只比過牌多約 0.035bb。',
    sections:[
      {title:'先把尺寸固定，才知道在比什麼',paragraphs:[
        '翻牌 QJo 約六成過牌，約 16% 打 1.9bb。三張轉牌輪到 BTN 再決策時，QJo 都只剩約 1.98 組。9♣ 一出，Q♣J♦ 多了同花聽牌，Q♥J♦ 卻沒有這條反超的路。',
        'Q♣J♦ 也擋住 A♣Q♣、K♣Q♣ 等同花。這些牌能不能走到這裡，得先查 BB 翻前有沒有拿去 3b。另一方面，Q♣ 也可能擋掉一些帶一張梅花、願意跟翻牌卻會蓋轉牌的牌。只算擋掉哪些強牌，容易高估詐唬的收益。',
      ],chart:chart('三張都打 3.15bb，和過牌差多少',[['2♥','2h'],['K♦','Kd'],['9♣','9c']].map(([face,c])=>[face,diff(srp+c+'-X','QJo','R3.15','X')]))},
      {title:'河牌掉 8，QJ 真的有四張勝張嗎？',paragraphs:[
        '在 7♦6♣5♣9♣，河牌發 8♥，五張公牌已經排成 5 到 9 的順子。QJ 缺一張 T，無法做更大的順。對手只要拿 T 或兩張梅花就能贏，其他情況也可能平分。不能把四張 8 都算成 QJ 的勝張。',
        '回到 BB 過牌前，Q♣J♦ 對 BB 整體範圍的 equity 約 30%，Q♥J♦ 約 14%。Q♣ 既會擋掉對手的牌，也讓自己有機會補花。若要分辨哪個因素對下注收益影響更大，還得看 BB 面對 3.15bb 怎麼選牌。過牌前的 equity 無法直接代表被跟後的勝率。'
      ]},
    ],
    rule:'選第二槍 bluff 時，分開算自己新增的勝張、對手少掉的強牌，以及公牌成順只能分池的情況。',
    transfer:'若河牌是 8♣，BTN 拿 Q♣J♦，也只能用公牌的順子嗎？',
    resolution:'Q♣ 可以搭配 9♣8♣6♣5♣ 做成同花。不過對手拿 7♣ 就有 5 到 9 的同花順。'
  },
];
