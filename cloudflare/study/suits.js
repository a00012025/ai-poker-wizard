import points from "./suits.json" with {type:"json"};

const mono="c30-BTN-Ks7s2s";
const dry="c30-BTN-Ks7d2h";
const ace="c30-BTN-Ad6s2h";
const low="c30-BTN-7d6c5c";
const headsUp = boards=>boards.flatMap(k=>[k+"-X",k+"-XB"]);
const ip=(id,hand)=>points[id+"-X"][hand];
const response=(id,hand)=>points[id+"-XB"][hand];
const bet=(id,hand)=>+(100-ip(id,hand).actions.X[0]).toFixed(1);
function edge(id,hand) {
  const a=ip(id,hand).actions;
  return +(Math.max(...Object.values(a).map(pair=>pair[1]))-a.X[1]).toFixed(3);
}

export const suits=[
  {
    id:"suit-queens",
    title:"在 K♠7♠2♠ 拿 QQ，哪三組比較想打？",
    intro:"30bb，BTN 開到 2.1bb，BB call，Flop check 到我。這裡如果只看 QQ 那一格，大概六成下注四成過牌。這六成要怎麼挑？",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","單色面","阻擋效應"],
    spectrum:mono,focus:"QQ",nodeIds:headsUp([mono,dry]),
    question:"拿 Q♠Q♣ 跟 Q♦Q♣，哪一手更常下注？",
    options:["Q♦Q♣ 比較怕出花，先打保護","Q♠Q♣ 可以打更多","只要是 QQ 都差不多六成"],
    answer:1,
    feedback:"Q♠Q♣ 約九成四下注，換掉 Q♠ 剩三成一。六組各拿一半算出來剛好是 62.2%，實際上沒有任何一組接近這個頻率",
    sections:[
      {title:"我想先把兩手牌在圖上找出來",paragraphs:[
        "同樣輸給一張 K，也都還有兩張 Q 能中 set。如果把花色遮住，我本來會想沒黑桃的 QQ 更怕被反超，應該趁對方沒中趕快收池。結果在大盲 check 過來的範圍裡，帶 Q♠ 還有 83.5% equity，沒帶就剩 64.3%",
        "假設大盲拿 K♦J♥，現在兩手都落後。Turn 掉一張黑桃，Q♠Q♣ 直接變同花，Q♦Q♣ 還是在後面。如果是大盲拿 A♠J♥，同樣這一張黑桃卻是他變最大的花，兩組 QQ 都輸。能補花跟補到一定贏是兩件事",
      ],chart:{label:"BTN 在 BB check 後下注，所有尺寸合計",unit:"%",rows:[
        ["Q♠Q♣",bet(mono,"QsQc")],["Q♦Q♣",bet(mono,"QdQc")],
      ]}},
      {title:"那擋到 Q♠ 到底是好是壞？",paragraphs:[
        "假設我打 1.9bb，回去看大盲的防守，Q♠J♠ 已經是花，有 92.5% 跟注，剩下會加回來。Q♠J♦ 只是 Q high 加聽花，竟然也全部跟。再換成 Q♣J♦ 就全部蓋了",
        "所以當我拿 Q♠，確實少碰到一些已經贏我的花，同時也少了 Q♠J♦ 這類我現在領先而且願意付錢的牌。光說有 blocker 就想打，會漏掉後面這一塊。我比較在意的是自己被跟之後還有多少 Turn 願意再放錢進去",
        "再看值不值得花時間記。Q♠Q♣ 打 1.15bb 跟 check 差 0.037bb，Q♦Q♣ 差 0.023bb。兩組小注的 EV 竟然都略高，頻率卻差六十幾個百分點。這是這棵樹回傳的估值，差這麼小不能拿來說沒黑桃下注就打錯了",
      ],chart:{label:"大盲面對 1.9bb 的跟注頻率，不含加注",unit:"%",rows:[
        ["Q♠J♠",response(mono,"QsJs").actions.C[0]],["Q♠J♦",response(mono,"QsJd").actions.C[0]],["Q♣J♦",response(mono,"QcJd").actions.C[0]],
      ]}},
    ],
    rule:"單色面把 QQ 拆成有花色跟沒有花色兩組，再分類被擋住的手牌是贏我、輸我會跟、還是直接蓋",
    transfer:"把 7♠2♠ 換成 7♦2♥，這兩組 QQ 的差距還在嗎？",
    resolution:"Q♠Q♣ 跟 Q♦Q♣ 都剩約 79% equity，下注頻率約 72% 跟 75%。單獨一張 Q♠ 這時連後門花都沒有了。這裡只比這兩組，另外四組還要看各自擋到哪些後門花",
  },
  {
    id:"suit-nuts",
    title:"已經中最大的花，跟還在聽最大的花，怎麼都想打小？",
    intro:"30bb BTN vs BB，單加注池 5.7bb。K♠7♠2♠ 大盲 check，先拿 A♠Q♠，再把 Q♠ 換成 Q♦",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","AQs","AQo","同花"],
    spectrum:mono,focus:"AQs",nodeIds:headsUp([mono,dry]),
    question:"我拿 A♠Q♠，還有沒有可能在 River 輸？",
    options:["只剩平分的可能","對方有 set 還能補葫蘆或四條","只有對方拿一張黑桃才能贏"],
    answer:1,
    feedback:"例如大盲拿 77，Turn 掉 K 就已經是葫蘆。所以 Flop 是 nuts，equity 還是只有接近 100%",
    sections:[
      {title:"對照組我想留著 A♠",paragraphs:[
        "圖上先點 AQs，再換 AQo 找 A♠Q♦。兩手都讓大盲不可能拿到 A♠。真正差在我現在能不能贏一張 K，還有對方手上能不能出現 Q♠",
        "如果只看到自己的牌和 Flop，A♠Q♦ 還有九張黑桃，後兩張至少一張黑桃的機會是 1 − 38/47 × 37/46，大約 35%。那怎麼會有 71.6% equity？大盲範圍還有很多沒對子的低張，沒出黑桃有時我 A high 就攤贏了。即使對 Kx，補到 A 也有機會贏",
      ],chart:{label:"BB check 過來的範圍，逐花色 equity",unit:"%",rows:[
        ["A♠Q♠",ip(mono,"AsQs").equity],["A♠Q♦",ip(mono,"AsQd").equity],
      ]}},
      {title:"接下來想讓誰跟？",paragraphs:[
        "拿 A♠Q♠ 的時候，BB 能跟注甚至再加注的 Q♠J♠、Q♠T♠、Q♠9♠ 三手全部消失。這時候如果我還打得很大，對方要拿什麼付錢？反過來打小注，手上只有一張小黑桃或是沒帶黑桃的一對也有機會留下來。這是我對尺寸的猜測",
        "換成 A♠Q♦，剛才三手牌又回來了。面對 1.9bb，這三手都不蓋。這次我還落後，但再掉一張黑桃就能反超它們。小注可以用比較低的成本繼續跟這些牌玩，還有機會讓其他沒中的牌放棄權益",
        "兩手牌最高 EV 的選項都是打 1.15bb，跟 check 分別只差 0.034bb 和 0.025bb。但如果直接推，A♠Q♠ 的估值還有 11.436bb，A♠Q♦ 剩 4.909bb。要練的是用哪些牌一起打小，還有怎麼往後打，只算有幾張 outs 會把兩手牌分得太開",
      ],chart:{label:"BB 面對 1.9bb，已經成花只跟的比例",unit:"%",rows:[
        ["Q♠J♠",response(mono,"QsJs").actions.C[0]],["Q♠T♠",response(mono,"QsTs").actions.C[0]],["Q♠9♠",response(mono,"Qs9s").actions.C[0]],
      ]}},
    ],
    rule:"比較花色時先固定一張，分開看自己多了哪些贏法、對手少了哪些會繼續的組合，再比較尺寸",
    transfer:"換成 K♠7♦2♥，A♠Q♠ 跟 A♠Q♦ 還差多少？",
    resolution:"這時前者要連續兩張黑桃才成花，後者不可能成花。對 BB 過牌範圍的 equity 從相差 27.2 個百分點變成只差 2.2 個百分點，60.5% 對 58.3%。這個差距還包含對方組合改變的影響",
  },
  {
    id:"suit-cost",
    title:"A62 的第二對跟 765 的超對，哪一手過牌比較可惜？",
    intro:"30bb BTN 2.1bb open，BB 跟注。我拿 Q♥Q♦，先在 A♦6♠2♥ 看到大盲 check，再把 Flop 換成 7♦6♣5♣",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","QQ","EV"],
    spectrum:low,focus:"QQ",nodeIds:headsUp([ace,low]),
    question:"用同一組 Q♥Q♦ 比較，哪個面 check 相對最高 EV 的行動放掉更多？",
    options:["765，超對要保護","A62，雖然有一張 A","兩邊都差不多"],
    answer:1,
    feedback:"在 A62 我拿第二對有 83% equity，到了 765 拿超對反而只剩 67.9%。再看打跟過的 EV，這個差距更明顯",
    sections:[
      {title:"先把 765 的六組 QQ 拆開",paragraphs:[
        "牌面有兩張梅花，我拿 Q♣Q♦ 的時候，Turn River 要連續兩張梅花才做得出花，只是後門。結果大盲一過牌，我這手接近 99% 下注，換 Q♥Q♦ 只剩 24%。同樣一個後門花，有需要差那麼多嗎？",
        "假設我打 1.9bb，大盲的 Q♣J♣ 有約 92% 跟，剩下幾乎都加回來。Q♣J♦ 卻蓋了 99%，Q♠J♠ 甚至全蓋。拿 Q♣ 擋到的不只有一個後門，還讓他少一手很容易繼續、被我領先但能補花的牌",
        "不過沿著 BB 的範圍往前看，Q♣J♣ 在這個節點只有 0.453 組的權重，不能直接當成一整組算，也不能拿這一手當成頻率差的全部解釋",
      ],chart:{label:"765 過牌到 BTN，QQ 六組各自下注的比例",unit:"%",rows:[
        ["Q♦Q♣",bet(low,"QdQc")],["Q♥Q♣",bet(low,"QhQc")],["Q♠Q♣",bet(low,"QsQc")],
        ["Q♥Q♦",bet(low,"QhQd")],["Q♠Q♦",bet(low,"QsQd")],["Q♠Q♥",bet(low,"QsQh")],
      ]}},
      {title:"那回去看 A62 的 QQ",paragraphs:[
        "我拿 Q♥Q♦，A62 打 1.9bb 的 EV 約 5.437bb，過牌 5.259bb。大盲拿 Q♠J♠ 有後門花，面對三分之一池幾乎全部跟，換 Q♠J♦ 卻全部蓋。除了可以找小對拿價值，原來還有這種完全沒對子的牌願意跟我",
        "到了 765，同樣的 Q♥Q♦ 打 1.9bb 跟 3.15bb 都在 4.807bb 左右，過牌約 4.802bb。我會猜雖然有很多聽牌可以收費，但 BB 也有天順、兩對跟各種 combo draw 可以打回來，check back 省下來的麻煩比 A62 多",
        "如果這週只能練一件事，我會先抓出哪些看起來牌面不喜歡，我就直接放棄打薄價值的 spot。至於 765 沒帶梅花的 QQ 要打幾成，這一組的 EV 差實在太小，還不足以讓我優先背它",
      ],chart:{label:"Q♥Q♦ 最佳行動 EV 減去 check EV",unit:"bb",rows:[
        ["A♦6♠2♥",edge(ace,"QhQd")],["7♦6♣5♣",edge(low,"QhQd")],
      ]}},
    ],
    rule:"先拿完全相同的兩張牌跨面比較，再固定牌面換一個花色。最後用每組的 EV 差決定先練哪個判斷",
    transfer:"如果 765 改成拿 Q♥Q♣，幾乎都下注，是不是代表 check 代價很大？",
    resolution:"打 3.15bb 約 5.342bb，過牌約 5.320bb，少約 0.022bb。跟沒有梅花的 Q♥Q♦ 比確實多一些，但還是遠小於前面 A62 少拿的 0.178bb",
  },
];
