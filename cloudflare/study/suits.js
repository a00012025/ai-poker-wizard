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
    intro:"30bb，BTN 開到 2.1bb，BB 跟注。翻牌 K♠7♠2♠，BB 過牌。矩陣裡 QQ 大約六成下注、四成過牌。要從六組 QQ 裡挑出適合下注的牌，先看哪張？",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","單色面","阻擋效應"],
    spectrum:mono,focus:"QQ",nodeIds:headsUp([mono,dry]),
    question:"拿 Q♠Q♣ 跟 Q♦Q♣，哪一手更常下注？",
    options:["Q♦Q♣ 比較怕出花，先打保護","Q♠Q♣ 可以打更多","只要是 QQ 都差不多六成"],
    answer:1,
    feedback:"Q♠Q♣ 約 94% 下注，換掉 Q♠ 的 Q♦Q♣ 只剩 31%。帶 Q♠ 和不帶的各有三組，合起來平均是 62.2%，卻沒有任何一組接近這個頻率。",
    sections:[
      {title:"先在權益圖上找 Q♠Q♣ 和 Q♦Q♣",paragraphs:[
        "兩手都輸給一對 K，也都剩兩張 Q 能補暗三條。沒黑桃的 QQ 更怕被反超，是不是該先打保護？先看對上 BB 過牌範圍的 equity，帶 Q♠ 有 83.5%，沒帶只剩 64.3%。",
        "假設 BB 拿 K♦J♥，兩組 QQ 目前都落後。轉牌掉 3♠，Q♠Q♣ 成花反超，Q♦Q♣ 還是落後。換成 BB 拿 A♠J♥，同一張 3♠ 讓 BB 做成最大同花，兩組 QQ 都輸。算勝張時，得先問補到的花能不能贏。",
      ],chart:{label:"BTN 在 BB check 後下注，所有尺寸合計",unit:"%",rows:[
        ["Q♠Q♣",bet(mono,"QsQc")],["Q♦Q♣",bet(mono,"QdQc")],
      ]}},
      {title:"那擋到 Q♠ 到底是好是壞？",paragraphs:[
        "固定看 BTN 打 1.9bb。BB 拿 Q♠J♠ 已經成花，92.5% 跟注，其餘加注。Q♠J♦ 只有 Q 高加同花聽牌，也全部跟注。換成 Q♣J♦，就全部棄牌。",
        "BTN 拿 Q♠，確實少撞上一些已成的花，也少了 Q♠J♦ 這種落後 QQ 卻願意付錢的牌。這張阻擋牌兩邊都有影響。再想一步，下注被跟之後，哪些轉牌能讓帶 Q♠ 的 QQ 繼續打？",
        "Q♠Q♣ 打 1.15bb 比過牌多 0.037bb，Q♦Q♣ 多 0.023bb。兩手小注的 EV 估值都略高，總下注頻率卻差六十幾個百分點。這麼小的 EV 差距，不足以斷定沒黑桃的 QQ 下注就是錯誤。",
      ],chart:{label:"大盲面對 1.9bb 的跟注頻率，不含加注",unit:"%",rows:[
        ["Q♠J♠",response(mono,"QsJs").actions.C[0]],["Q♠J♦",response(mono,"QsJd").actions.C[0]],["Q♣J♦",response(mono,"QcJd").actions.C[0]],
      ]}},
    ],
    rule:"單色面先把 QQ 拆成帶黑桃和不帶黑桃兩類。再把被擋住的牌分成領先 QQ、落後但願意跟、原本就會蓋三類。",
    transfer:"把 7♠2♠ 換成 7♦2♥，這兩組 QQ 的差距還在嗎？",
    resolution:"Q♠Q♣ 跟 Q♦Q♣ 都剩約 79% equity，下注頻率約 72% 跟 75%。單獨一張 Q♠ 這時連後門花都沒有了。這裡只比這兩組，另外四組還要看各自擋到哪些後門花。",
  },
  {
    id:"suit-nuts",
    title:"已經中最大的花，跟還在聽最大的花，怎麼都想打小？",
    intro:"30bb BTN vs BB，單加注池 5.7bb。K♠7♠2♠ 大盲 check，先拿 A♠Q♠，再把 Q♠ 換成 Q♦。",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","AQs","AQo","同花"],
    spectrum:mono,focus:"AQs",nodeIds:headsUp([mono,dry]),
    question:"BTN 拿 A♠Q♠ 已經是最大同花，還有可能在河牌輸嗎？",
    options:["只剩平分的可能","對方有 set 還能補葫蘆或四條","只有對方拿一張黑桃才能贏"],
    answer:1,
    feedback:"例如 BB 拿 77，轉牌再掉一張 K 就能做成葫蘆。A♠Q♠ 在翻牌是 nuts，對整個範圍的勝率接近 100%，仍有被反超的可能。",
    sections:[
      {title:"保留 A♠，只換 Q 的花色",paragraphs:[
        "在圖上先點 AQs 找 A♠Q♠，再換 AQo 找 A♠Q♦。兩手都擋掉 BB 的 A♠。差別在於 BTN 現在能不能贏一對 K，以及 BB 還能不能持有 Q♠。",
        "只看手牌和翻牌，A♠Q♦ 還有九張黑桃，後兩張至少一張黑桃的機率是 1 − 38/47 × 37/46，約 35%。為什麼 equity 卻有 71.6%？BB 範圍裡還有許多沒中對的低張，沒出黑桃，A 高也可能攤贏。就算對上 Kx，補到 A 也可能反超。",
      ],chart:{label:"BB check 過來的範圍，逐花色 equity",unit:"%",rows:[
        ["A♠Q♠",ip(mono,"AsQs").equity],["A♠Q♦",ip(mono,"AsQd").equity],
      ]}},
      {title:"接下來想讓誰跟？",paragraphs:[
        "BTN 拿 A♠Q♠，BB 原本能跟注甚至加注的 Q♠J♠、Q♠T♠、Q♠9♠ 全部消失。若打大，還有多少牌願意付錢？打小注可能留住只有一張小黑桃或沒帶黑桃的一對。要驗證這個推論，得比較 BB 面對不同尺寸的跟注範圍。",
        "換成 A♠Q♦，剛才三手牌又回來了。面對 1.9bb，這三手都不蓋。BTN 雖然落後，再掉一張黑桃就能反超這三手。小注能壓低被跟時的成本，也有機會逼其他沒中的牌放棄勝率。",
        "兩手牌最高 EV 的選項都是打 1.15bb，跟 check 分別只差 0.034bb 和 0.025bb。但如果直接推，A♠Q♠ 的估值還有 11.436bb，A♠Q♦ 剩 4.909bb。要練的是用哪些牌一起打小，還有怎麼往後打，只算有幾張 outs 會把兩手牌分得太開。",
      ],chart:{label:"BB 面對 1.9bb，已經成花只跟的比例",unit:"%",rows:[
        ["Q♠J♠",response(mono,"QsJs").actions.C[0]],["Q♠T♠",response(mono,"QsTs").actions.C[0]],["Q♠9♠",response(mono,"Qs9s").actions.C[0]],
      ]}},
    ],
    rule:"比較花色時先固定一張，分開看自己多了哪些贏法、對手少了哪些會繼續的組合，再比較尺寸。",
    transfer:"換成 K♠7♦2♥，A♠Q♠ 跟 A♠Q♦ 還差多少？",
    resolution:"這時前者要連續兩張黑桃才成花，後者不可能成花。對 BB 過牌範圍的 equity 從相差 27.2 個百分點變成只差 2.2 個百分點，60.5% 對 58.3%。這個差距還包含對方組合改變的影響。",
  },
  {
    id:"suit-cost",
    title:"A62 的第二對跟 765 的超對，哪一手過牌比較可惜？",
    intro:"30bb，BTN 拿 Q♥Q♦ 開到 2.1bb，BB 跟注。翻牌分別是 A♦6♠2♥ 和 7♦6♣5♣，兩手 BB 都過牌。",
    tags:["翻牌","ChipEV","SRP","30bb","BTN","BB","QQ","EV"],
    spectrum:low,focus:"QQ",nodeIds:headsUp([ace,low]),
    question:"固定拿 Q♥Q♦，哪個面過牌比最佳行動損失更多 EV？",
    options:["765，超對要保護","A62，雖然有一張 A","兩邊都差不多"],
    answer:1,
    feedback:"在 A62，Q♥Q♦ 雖然輸給頂對，仍有 83% equity。到了 765，超對反而只剩 67.9%。把下注與過牌的 EV 拿來比，差別更明顯。",
    sections:[
      {title:"先把 765 的六組 QQ 拆開",paragraphs:[
        "公牌兩張梅花，Q♣Q♦ 要轉牌和河牌連出兩張梅花才成花。只有後門同花，BB 過牌後卻接近 99% 下注，換成 Q♥Q♦ 只剩 24%。這張 Q♣ 還改變了什麼？",
        "BTN 打 1.9bb，BB 的 Q♣J♣ 約 92% 跟注，其餘幾乎都加注。Q♣J♦ 卻蓋了 99%，Q♠J♠ 甚至全蓋。拿 Q♣ 除了多一個後門同花，也擋住 Q♣J♣ 這種落後 QQ、能補花又願意繼續的牌。",
        "不過沿著 BB 的範圍往前看，Q♣J♣ 在這個節點只有 0.453 組的權重，不能直接當成一整組算，也不能拿這一手當成頻率差的全部解釋。",
      ],chart:{label:"765 過牌到 BTN，QQ 六組各自下注的比例",unit:"%",rows:[
        ["Q♦Q♣",bet(low,"QdQc")],["Q♥Q♣",bet(low,"QhQc")],["Q♠Q♣",bet(low,"QsQc")],
        ["Q♥Q♦",bet(low,"QhQd")],["Q♠Q♦",bet(low,"QsQd")],["Q♠Q♥",bet(low,"QsQh")],
      ]}},
      {title:"那回去看 A62 的 QQ",paragraphs:[
        "回到 A62，Q♥Q♦ 打 1.9bb 的 EV 約 5.437bb，過牌 5.259bb。BB 拿 Q♠J♠ 有後門同花，面對三分之一池幾乎全跟，換成 Q♠J♦ 卻全蓋。QQ 除了能向小對拿價值，還收得到一些沒中對的牌的錢。",
        "到了 765，同一手 Q♥Q♦ 打 1.9bb 和 3.15bb 的 EV 都在 4.807bb 左右，過牌約 4.802bb。雖然有更多聽牌願意付錢，BB 也可能拿天順、兩對或同時聽順聽花的牌加注。過牌能確保看到轉牌，這項好處在濕面尤其值得考慮。",
        "練習時，先回頭找 A 高面拿 QQ 過牌的牌局，檢查是否漏掉向小對和後門聽牌拿薄價值的機會。至於 765 沒帶梅花的 QQ 要打幾成，這組 EV 差距很小，不需要優先背頻率。",
      ],chart:{label:"Q♥Q♦ 最佳行動 EV 減去 check EV",unit:"bb",rows:[
        ["A♦6♠2♥",edge(ace,"QhQd")],["7♦6♣5♣",edge(low,"QhQd")],
      ]}},
    ],
    rule:"先拿完全相同的兩張牌跨面比較，再固定牌面換一個花色。最後用每組的 EV 差決定先練哪個判斷。",
    transfer:"如果 765 改成拿 Q♥Q♣，幾乎都下注，是不是代表 check 代價很大？",
    resolution:"打 3.15bb 約 5.342bb，過牌約 5.320bb，少約 0.022bb。跟沒有梅花的 Q♥Q♦ 比確實多一些，但還是遠小於前面 A62 少拿的 0.178bb。",
  },
];
