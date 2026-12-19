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
    intro:'80bb CO 開 2.3bb，我在 BTN 3b 到 8bb，面對 21bb 跟。A♦6♠2♥ 他打 4.45bb，我跟。Turn 9♣，53.4bb 又打 5.35bb。我想先把 55、77、88 放在一起',
    question:'這三手都比 A 小，對方這麼便宜，哪一手反而最不想 raise 到 26.5bb？',
    options:['55','77','88'],answer:2,
    feedback:'55 跟 77 都超過九成五 raise，88 大概只有三成。在這個尺寸上，用 88 跟注的 EV 還高了約 0.34bb。',
    sections:[
      {title:'拿一手願意跟的牌改成 bluff，要付多少？',paragraphs:[
        '先看 55。call 的 EV 約 0.173bb，raise 0.665bb。換成 88，call 還有 0.146bb，raise 已經變成負的。這次差最多的是加注本身能賺多少，單靠「88 有攤牌價值」還解釋不完。',
        '如果我現在加到 26.5bb，每次被繼續都輸、沒人跟就收 58.75bb，要他蓋 26.5 ÷ 85.25 ≈ 31.1% 才打平。要贏過 55 原本的 call，再把 0.173 放進分子。這只是把後面整棵樹先拿掉的成本線。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['55','77','88'],'R26.5','C')},
      {title:'再看一下他的小注裡有沒有 88',paragraphs:[
        'CO 這裡 88 約 37% 打 5.35bb，77 約 42%。我拿 88，對方本來最多六組 88 只剩一組。假如這些牌打完會蓋，我自己擋掉一批 bluff 想打掉的牌。不過拿 77 也擋 77，還需要知道兩手的到達量跟面對 raise 的策略才有辦法比較。',
        '回頭看 Flop，BTN 的 55 原本只剩約 0.36 組，打完第一槍又有四成多先加注。Turn 只剩約 0.2 組。這裡接近純 raise，對全範圍的貢獻其實不到一組。'
      ]},
    ],
    rule:'拿小對子 bluff，先比 raise 跟 call 的差，再看對方這個尺寸裡哪些牌怕加注，以及我自己擋掉幾組。',
    transfer:'既然 55 想讓他蓋，直接推是不是更乾脆？',
    resolution:'這條線 55 推的 EV 約 −2.367bb，和小一點的加注差約 3bb。推多冒的風險，要有更多原本會接 26.5bb 的牌改蓋才補得回來。'
  },
  {
    id:'turn-trap',title:'同一個小注，AKs 想加，AA 卻慢打到 Turn？',
    tags:[...coTags,'慢打','阻擋效應'],nodeIds:coLine,focus:'AA',
    intro:'CO 4bet 到 21bb，我在 BTN 跟。A♦6♠2♥ 他打 4.45bb 被我跟，9♣ 又打 5.35bb。現在我有 AA。整個 Flop 等他多打一槍，這次總該加了吧？',
    question:'這裡拿哪一手加到 26.5bb，平均 EV 反而比跟注少了將近 1bb？',
    options:['AA','AKs','66'],answer:0,
    feedback:'AA 在 Flop 已經全部跟，到 Turn 還是幾乎全跟。AKs 和 66 則幾乎都加到 26.5bb。',
    sections:[
      {title:'最想讓他接的那一手，剩幾組？',paragraphs:[
        '假設我想找 AK 收錢。公牌一張 A，拿 66 還有 3 × 4 = 12 組 AK 可能在對面。換我拿兩張 A，只剩 1 × 4 = 4 組。連他能拿來 4bet 的 AA 也全部消失。',
        '這不是在說對方每一組 AK 都會打這麼小。回去看 CO 這裡的 AKs、AKo，打 5.35bb 的比例都只有約四分之一，更多是打 26.7bb。再把我的兩張 A 扣掉，想逼他現在接一個很大的 raise，能收錢的牌又更少了。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['AA','AKs','66'],'R26.5','C')},
      {title:'我只跟，River 來不來得及打光？',paragraphs:[
        'Turn 跟完，底池 53.4 + 5.35 × 2 = 64.1bb，還有 80 − 21 − 4.45 − 5.35 = 49.2bb。對方過牌給我，我照樣有位置可以打約 77% pot 全下。慢打一街的成本和深碼單加注池差很多。',
        '我一開始還想說 66 要防 AK 在 River 中 A。把五張牌排完就知道，這個保護理由其實不成立。但我不會說 AA 穩贏，假如他拿 66，最後一張 6 能讓他變四條。這兩個例子要和對方實際的跟注組合一起看。'
      ]},
    ],
    rule:'慢打前先算 River 剩多少，再扣掉自己手上的牌，看對方有多少頂對真的可以付兩次。',
    transfer:'假如 66 對上 AK，River 發 A，兩家各打什麼？',
    resolution:'這裡要小心，66 會變成 666AA，AK 只有三條 A。這兩張 A 其實不能反超 66。'
  },
  {
    id:'turn-redraw',title:'3bet pot 的 9♣，AA 推八成，88 做成順反而不推？',
    tags:[...threeTags,'順子','阻擋效應'],nodeIds:[clubs,wet+'9c',wet+'-X',wet+'-XB'],focus:'88',spectrum:wet+'9c',
    intro:'30bb BTN 開 2.1bb，BB 3b 到 8.2bb，我跟。7♦6♣5♣ 他 check，我打 4.5bb 被跟。Turn 9♣，他又過牌。我後面 17.3bb，底池 26.9bb。',
    question:'如果把所有 88 簡化成打光，和直接 check back 比，每次平均少多少？',
    options:['不到 0.01bb','約 0.27bb','超過 2bb'],answer:1,
    feedback:'這手牌最常打的其實是 2.7bb。光是拿全下跟過牌比，已經少了約 0.267bb，跟小注比則少約 0.315bb。',
    sections:[
      {title:'88 有六組，AA 怎麼不到兩組？',paragraphs:[
        '翻牌 BTN 兩手都還有六組。88 在這裡超對加兩頭順，約 98% 打 4.5bb，AA 約七成 check。結果走到這條 Turn 線，88 有約 5.85 組，AA 約 1.1 組。AA 有八成要推，對整個推牌範圍的貢獻也不到一組。',
        '我拿 88，只剩兩張 8 在外面。對方 T8 能做更大的順，其他單張 8 很多跟我分池。兩種都被我擋掉了。麻煩的是對方成花需要兩張梅花，我最多只有一張梅花，拿兩張 8 沒有把這整段強牌擋掉。'
      ],chart:compare('Turn 全下相對過牌',clubs,['AA','88'],'RAI','X')},
      {title:'拿走一張 A♣ 又差多少？',paragraphs:[
        'Turn 大盲還沒 check 之前，A♥A♦ 對 BB 範圍的 equity 約 59%，A♥A♣ 約 74%。拿 A♣，BB 所有 A 高成花消失，River 再掉梅花我自己也能成 A 高花。別忘了公牌很連，還有同花順的可能。',
        '假設對方只有 7♥6♥，AA 落後，River 公牌再發 5 就能反超。換成我拿 88，現在已經領先，所以同樣一次讓他蓋掉兩對，兩手牌拿到的好處差很多。這是我會檢查的方向，沒有他面對全下的跟注明細，不能說他一定蓋兩對。'
      ]},
    ],
    rule:'先把順子的平分、輸給更高順、輸給花三種結果拆開，再問推牌打掉的是哪一段。',
    transfer:'如果拿 A♣A♥ 對 8♣7♣，River 再來一張普通梅花就贏嗎？',
    resolution:'8♣7♣ 在 Turn 已經湊成 5♣ 到 9♣ 的同花順。A 高花還是輸，不能把看得到的所有梅花都當乾淨 outs。'
  },
  {
    id:'turn-pair-draw',title:'同樣掉 9♣，98s 多了一對，87s 多了雙頭順，誰想打？',
    tags:[...threeTags,'第二槍','聽牌'],nodeIds:[nine,dry+'9c',dry+'-X',dry+'-XB'],focus:'98s',
    intro:'30bb BTN 跟了 BB 8.2bb 的 3b。A♦6♠2♥ 他過牌，我打 4.5bb，他跟。Turn 9♣ 過回來。現在拿 87s，我原本會想說這張很適合繼續 bluff。',
    question:'固定打 6.7bb，跟 check 比，哪手多拿到超過 0.7bb？',
    options:['98s','87s','兩手都沒有'],answer:0,
    feedback:'98s 從 14.561 到 15.288bb，87s 從 9.451 掉到 9.260bb。牌多了八張能成順的 River，下注的價值並沒有跟著上去。',
    sections:[
      {title:'如果我只需要他蓋掉 KQ',paragraphs:[
        '我拿 98s 已經領先 KQ，但對方還有三張 K 跟三張 Q 能反超。假設他會蓋，我直接把這六張的機會拿走。換成 87s，KQ 原本領先我，能打蓋當然更好，問題是對方還剩多少 KQ。',
        '回頭看 BB 這裡，能走到 Turn 第一個動作的 KQs 只有約 0.16 組。他還會拿一部分自己先打。只舉一手我很想打蓋的牌，沒有說明足夠多的組合會蓋。'
      ],chart:compare('打 6.7bb 相對過牌',nine,['98s','87s'],'R6.7','X')},
      {title:'過牌保證看到 River，這件事值多少？',paragraphs:[
        '87s 在 6、9 之間連起來，5 和 T 都能成順。假設我打 6.7bb 被推，要補 10.6bb，最後底池 61.5bb，打平約 17.2%。只看八張順子牌，8 ÷ 46 約 17.4%，兩個數字很近。',
        '但知道他願意推以後，要改成對他推牌範圍的勝率。假如指定他拿 A5，少了一張 5。假如他也是 87，補到就分。另一邊碰到 KQ，7、8 還能幫我贏。別直接把 17.4% 當成被推以後能接的答案。',
        '再看一次分母。98s 和 87s 在翻牌大多過牌，這條線到 Turn 只剩約 0.07 和 0.05 組。這是拿來想過牌價值的邊界例子，實戰不值得為了它們去改整個翻牌策略。'
      ]},
    ],
    rule:'聽牌多了 outs，同時也增加免費看 River 的價值。下注前把可能被推的價格算完。',
    transfer:'如果我打 2.7bb 被推，最後一樣打光，跟注門檻變多少？',
    resolution:'還要補 14.6bb，14.6 ÷ 61.5 約 23.7%。投入少，遇到推牌時剩下要補的反而比較多。兩個尺寸誘發的推牌範圍也可能不同。'
  },
  {
    id:'turn-club',title:'KQs 跟注有 11.57bb，為什麼還有八成蓋掉？',
    tags:['轉牌','ChipEV','80bb','LJ','SB','4bet pot','花色'],nodeIds:[paid,sb+'-9c-X',sb+'-9c',sb+'-B'],focus:'KQs',spectrum:sb+'-9c',
    intro:'80bb LJ 開池，SB 3b 到 10.3bb，LJ 回加到 22bb，SB 跟。7♦6♣5♣ 小盲過牌跟 4.6bb。Turn 9♣ 再過牌，LJ 打 13.8bb。',
    question:'我在 SB 把所有 KQs 都改成跟注，能不能拿到矩陣上這手牌的最佳逐花色策略 EV？',
    options:['可以，call 的平均 EV 最高','不行，要看哪一組 KQs 在賺錢'],answer:1,
    feedback:'同一格 KQs 裡面有成花，也有兩張高牌、沒有梅花。硬把這幾組全綁在一起，相當於多加了一條 solver 本來沒有的限制。',
    sections:[
      {title:'先遮住花色，看起來兩手一樣好',paragraphs:[
        '輪到我時底池有 69bb。假設跟完就攤牌，要 13.8 ÷ 82.8 ≈ 16.7%。KQs 的平均 call EV 約 11.567bb，AKo 約 11.562bb，差不到 0.01bb。結果 AKo 幾乎不蓋，KQs 卻約八成蓋。',
        '先回到 Turn 一開始。K♦Q♦ 對 LJ 範圍的 equity 約 12%，到達權重約 31%。K♣Q♣ 已經成花，equity 約 95%，到達權重卻只有約 8%。另外兩組 KQs 也都約 12% equity，權重各約 1%。四種花色不能各算四分之一。',
      ],chart:chart('面對 13.8bb 的平均跟注 EV',['KQs','AKo'].map(k=>[k,ev(paid,k,'C')]))},
      {title:'先平均再選，跟先選再平均，有什麼差？',paragraphs:[
        '假設我一共五手，四手跟注各少 1bb，一手跟注多 10bb。每次都跟平均多 1.2bb。能挑的話，把前四手蓋掉只跟最後一手，平均多 2bb。這時候整體跟注有賺，同時八成要蓋，兩件事都成立。',
        '回到原解，權益圖在 SB 還沒 check 以前，決策表則是 check 過又看到下注以後。中間有兩次篩選，我不能把圖上的 95% 拿來當成面對這槍的勝率，更不能說看到那些權重就算出了 81% 棄牌。'
      ]},
    ],
    rule:'一格牌的最高平均 EV，最多告訴我把整格簡化成哪個動作較好。想知道每個花色怎麼打，要把它拆開。',
    transfer:'K♣Q♣ 擋掉 A 高花了嗎？',
    resolution:'A♣K♣、A♣Q♣ 沒了，A♣J♣ 若翻前有走到這裡，還是更大的花。要再看 LJ 的 4bet 範圍。'
  },
  {
    id:'turn-air',title:'拿 QJo 沒中，怎麼偏偏等到出花才打第二槍？',
    tags:['轉牌','ChipEV','30bb','BTN','BB','SRP','阻擋效應'],nodeIds:[srp+'9c-X',srp+'2h-X',srp+'Kd-X',srp+'-X'],focus:'QJo',spectrum:srp+'9c',
    intro:'30bb BTN 對 BB 單加注池。我拿 QJo 在 7♦6♣5♣ 打 1.9bb 被跟。Turn 過回來，剩下 9.5bb 的底池。',
    question:'2♥、K♦、9♣ 都沒讓 QJo 中對。哪一張我會有將近八成繼續打？',
    options:['2♥','K♦','9♣'],answer:2,
    feedback:'2♥ 約九成過，K♦ 更少打。換成 9♣，過牌只剩約兩成。可是沿著 9♣ 最常用的 3.15bb 去看，下注只比過牌多約 0.035bb。',
    sections:[
      {title:'先把尺寸固定，才知道在比什麼',paragraphs:[
        '翻牌 QJo 有約六成 check，約 16% 打這個 1.9bb。Turn 三個分支到 BTN 再決策時都大概剩 1.98 組。9♣ 一出，Q♣J♦ 一張花的牌再掉梅花會成花，Q♥J♦ 就完全沒有這個機會。',
        'Q♣J♦ 還擋掉 A♣Q♣、K♣Q♣ 等成花，這幾手原本能不能走到這裡，要先看 BB 翻前有沒有把它們拿去 3b。另一面，Q♣ 也可能擋掉一手願意先跟再蓋的單張花，不能只數最強那頭。',
      ],chart:chart('三張都打 3.15bb，和過牌差多少',[['2♥','2h'],['K♦','Kd'],['9♣','9c']].map(([face,c])=>[face,diff(srp+c+'-X','QJo','R3.15','X')]))},
      {title:'這張 8 是我的順子牌嗎？',paragraphs:[
        '7♦6♣5♣9♣，River 發 8♥，五張公牌自己就是 5 到 9 的順子。拿 QJ，缺一張 T 才能打更大的順。有人拿 T 就贏我，拿兩張梅花也贏我。我不能把四張 8 都當成自己的勝張。',
        '回到大盲過牌以前，Q♣J♦ 對他的整體範圍約 30%，Q♥J♦ 約 14%。這次不只擋到對方的牌，自己被跟後還可能改善。但那是大盲還沒行動時的 equity，不是跟注之後的勝率。要分辨兩者哪個影響更大，還要有他面對 3.15bb 怎麼選牌。'
      ]},
    ],
    rule:'選第二槍 bluff 時，分開算自己新增的勝張、對手少掉的強牌，以及公牌成順只能分池的情況。',
    transfer:'如果 River 是 8♣，我拿 Q♣J♦，是不是只能打公牌？',
    resolution:'公牌雖然成順，我用 Q♣ 加上 9♣8♣6♣5♣ 可以打同花。但對方拿 7♣ 就有 5 到 9 的同花順。'
  },
];
