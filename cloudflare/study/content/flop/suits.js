import points from "../../suits.json" with {type:"json"};
import {boardText} from "../../notation.js";

const mono="c30-BTN-Ks7s2s";
const dry="c30-BTN-Ks7d2h";
const ace="c30-BTN-Ad6s2h";
const low="c30-BTN-7d6c5c";
const headsUp = boards=>boards.flatMap(k=>[k+"-X",k+"-XB"]);
const ip=(id,hand)=>points[id+"-X"][hand];
const response=(id,hand)=>points[id+"-XB"][hand];
const bet=(id,hand)=>+(100-ip(id,hand).actions.X[0]).toFixed(1);
function difference(id,hand,action,alternative){
  const a=ip(id,hand).actions;
  return +(a[action][1]-a[alternative][1]).toFixed(3);
}
function edge(id,hand) {
  const a=ip(id,hand).actions;
  return +(Math.max(...Object.values(a).map(pair=>pair[1]))-a.X[1]).toFixed(3);
}

export const suits=[
  {
    id:"suit-queens",
    title:"在 K♠️7♠️2♠️ 拿 QQ，哪三組比較想打？",
    intro:"30bb，BTN 開到 2.1bb，BB 跟注。翻牌 K♠️7♠️2♠️，BB 過牌。矩陣裡 QQ 大約六成下注、四成過牌。要從六組 QQ 裡挑出適合下注的牌，先看哪張？",
    tags:["翻牌","Chip EV","SRP","30bb","BTN","BB","同花面","阻擋效應"],
    spectrum:mono,focus:"QQ",nodeIds:headsUp([mono,dry]),
    question:"拿 Q♠️Q☘️ 跟 Q🔷Q☘️，哪一手更常下注？",
    feedback:"Q♠️Q☘️ 約 94% 下注，換掉 Q♠️ 的 Q🔷Q☘️ 只剩 31%。帶 Q♠️ 和不帶的各有三組，合起來平均是 62.2%，卻沒有任何一組接近這個頻率。",
    sections:[
      {title:"先在權益圖上找 Q♠️Q☘️ 和 Q🔷Q☘️",paragraphs:[
        "兩手都輸給一對 K，也都剩兩張 Q 能補暗三條。沒黑桃的 QQ 更怕被反超，是不是該先打保護？先看對上 BB 過牌範圍的 equity，帶 Q♠️ 有 83.5%，沒帶只剩 64.3%。",
        "假設 BB 拿 K🔷J❤️，兩組 QQ 目前都落後。轉牌掉 3♠️，Q♠️Q☘️ 成花反超，Q🔷Q☘️ 還是落後。換成 BB 拿 A♠️8❤️，同一張 3♠️ 讓 BB 做成最大同花，兩組 QQ 都輸。算勝張時，得先問補到的花能不能贏。",
      ],chart:{label:"BTN 在 BB check 後下注，所有尺寸合計",unit:"%",rows:[
        ["Q♠️Q☘️",bet(mono,"QsQc")],["Q🔷Q☘️",bet(mono,"QdQc")],
      ]}},
      {title:"那擋到 Q♠️ 到底是好是壞？",paragraphs:[
        "固定看 BTN 打 1.9bb。BB 拿 Q♠️J♠️ 已經成花，92.5% 跟注，其餘加注。Q♠️J🔷 只有 Q high 加同花聽牌，也全部跟注。換成 Q☘️J🔷，就全部棄牌。",
        "BTN 拿 Q♠️，確實少撞上一些已成的花，也少了 Q♠️J🔷 這種落後 QQ 卻願意跟注的牌。這張阻擋牌兩邊都有影響。再想一步，下注被跟之後，哪些轉牌能讓帶 Q♠️ 的 QQ 繼續打？",
        "把那些能跟注的組合都算回來。BTN 打 1.9bb 被跟，Q♠️Q☘️ 還有 74.9% 權益，Q🔷Q☘️ 卻只剩 49.1%。例如 BB 拿 J♠️T❤️ 多半會跟，轉牌再出黑桃，帶 Q♠️ 的 QQ 還能向較小的同花拿價值。沒帶黑桃，連這批原來落後的牌都超車了。",
        "Q♠️Q☘️ 打 1.15bb 比過牌多 0.037bb，Q🔷Q☘️ 多 0.023bb。兩手小注的 EV 估值都略高，總下注頻率卻差 60% 以上。這麼小的 EV 差距，不足以斷定沒黑桃的 QQ 下注就是錯誤。",
      ],chart:{label:"大盲面對 1.9bb 的跟注頻率，不含加注",unit:"%",rows:[
        ["Q♠️J♠️",response(mono,"QsJs").actions.C[0]],["Q♠️J🔷",response(mono,"QsJd").actions.C[0]],["Q☘️J🔷",response(mono,"QcJd").actions.C[0]],
      ]}},
      {title:"多了 Q♠️，就能把小注放大嗎？",paragraphs:[
        "把兩手 QQ 都留在下注範圍，試著從 1.15bb 改成 4.75bb。小注被跟，轉牌底池 8bb，後手 26.75bb。大注被跟，底池變成 15.2bb，後手 23.15bb。這次要多投入 3.6bb，換來的是更容易在後面兩街打光的底池。",
        "現在回想剛才的 Q♠️J🔷。拿 Q🔷Q☘️ 希望這手牌跟注，卻要躲開後面的黑桃。拿 Q♠️Q☘️ 則根本遇不到它。要讓下注放大之後還有價值，得另找更差又願意跟的牌。遇到 A♠️ 配一張小牌，反而是自己補到黑桃也可能輸。",
        "同一個改法，兩手 QQ 都少賺兩成盲注以上，比剛才選小注或過牌的差距大多了。實戰若想把這六組 QQ 簡化，第一件事是保留一個能讓弱牌繼續的小尺寸，再決定哪些花色適合多過牌。",
      ],chart:{label:"BTN 從 1.15bb 改打 4.75bb，EV 的變化",unit:"bb",
        rows:["QsQc","QdQc"].map(h=>[boardText(h),difference(mono,h,"R4.75","R1.15")]),
        insight:"手上有 Q♠️，打大的代價小一點，卻仍比小注少賺約 0.23bb。有機會補花，讓自己更敢下注，未必能讓更多弱牌跟大注。"
      }},
    ],
    rule:"同花面先把 QQ 拆成帶黑桃和不帶黑桃兩類。再把被擋住的牌分成領先 QQ、落後但願意跟注、原本就會棄牌這三類。",
    transfer:"把 7♠️2♠️ 換成 7🔷2❤️，這兩組 QQ 的差距還在嗎？",
    resolution:"Q♠️Q☘️ 跟 Q🔷Q☘️ 都剩約 79% equity，下注頻率約 72% 跟 75%。單獨一張 Q♠️ 這時連後門花都沒有了。這裡只比這兩組，另外四組還要看各自擋到哪些後門花。",
  },
  {
    id:"suit-nuts",
    title:"已經中最大的花，跟還在聽最大的花，怎麼都想打小？",
    intro:"30bb BTN vs BB，單次加注底池 5.7bb。K♠️7♠️2♠️ 大盲 check，先拿 A♠️Q♠️，再把 Q♠️ 換成 Q🔷。",
    tags:["翻牌","Chip EV","SRP","30bb","BTN","BB","AQs","AQo","同花"],
    spectrum:mono,focus:"AQs",nodeIds:headsUp([mono,dry]),
    question:"BTN 拿 A♠️Q♠️ 已經是最大同花，還有可能在河牌輸嗎？",
    feedback:"例如 BB 拿 K🔷2❤️，現在是兩對，轉牌再掉一張 K 就能做成葫蘆。A♠️Q♠️ 在翻牌是 nuts，對整個範圍的勝率接近 100%，仍有被反超的可能。",
    sections:[
      {title:"保留 A♠️，只換 Q 的花色",paragraphs:[
        "在圖上先點 AQs 找 A♠️Q♠️，再換 AQo 找 A♠️Q🔷。兩手都擋掉 BB 的 A♠️。差別在於 BTN 現在能不能贏一對 K，以及 BB 還能不能持有 Q♠️。",
        "只看手牌和翻牌，A♠️Q🔷 還有九張黑桃，後兩張至少一張黑桃的機率是 1 − 38/47 × 37/46，約 35%。為什麼 equity 卻有 71.6%？BB 範圍裡還有許多沒中對的低張，沒出黑桃，A high 也可能攤贏。就算對上 Kx，補到 A 也可能反超。",
      ],chart:{label:"BB check 過來的範圍，逐花色 equity",unit:"%",rows:[
        ["A♠️Q♠️",ip(mono,"AsQs").equity],["A♠️Q🔷",ip(mono,"AsQd").equity],
      ]}},
      {title:"接下來想讓誰跟？",paragraphs:[
        "BTN 拿 A♠️Q♠️，BB 原本能跟注甚至加注的 Q♠️J♠️、Q♠️T♠️、Q♠️9♠️ 全部消失。若打大，還有多少牌願意跟注？打小注可能留住只有一張小黑桃或沒帶黑桃的一對。要驗證這個推論，得比較 BB 面對不同尺寸的跟注範圍。",
        "換成 A♠️Q🔷，剛才三手牌又回來了。面對 1.9bb，這三手都不蓋。BTN 雖然落後，再掉一張黑桃就能反超這三手。小注能壓低被跟注時的成本，也有機會逼其他沒中的牌放棄勝率。",
        "對 BB 實際跟 1.9bb 的範圍，A♠️Q♠️ 還有 98% 權益，A♠️Q🔷 也有 60.8%。回頭看開頭的 K🔷2❤️，這手兩對幾乎全部跟注，確實讓沒成花的 AQ 很難受。可是 J♠️T❤️ 也大多會跟，目前還輸給 A high，轉牌補到黑桃還可能拿較小的同花再跟一次。所以拿 A♠️Q🔷 下注，即使還在聽牌，也有機會向 J♠️T❤️ 拿價值。",
        "兩手牌最高 EV 的選項都是打 1.15bb，跟 check 分別只差 0.034bb 和 0.025bb。但如果直接推，A♠️Q♠️ 的估值還有 11.436bb，A♠️Q🔷 剩 4.909bb。要練的是用哪些牌一起打小，還有怎麼往後打，只算有幾張 outs 會把兩手牌分得太開。",
      ],chart:{label:"BB 面對 1.9bb，已經成花只跟的比例",unit:"%",rows:[
        ["Q♠️J♠️",response(mono,"QsJs").actions.C[0]],["Q♠️T♠️",response(mono,"QsTs").actions.C[0]],["Q♠️9♠️",response(mono,"Qs9s").actions.C[0]],
      ]}},
      {title:"兩手相差六個多盲，選錯尺寸的損失也差這麼多嗎？",paragraphs:[
        "直接推時，A♠️Q♠️ 比 A♠️Q🔷 多賺約 6.53bb。這兩手的起點就差很多，一手已成花，一手還可能只靠 A high 攤牌。要知道哪手更不適合推，先替每手牌找一個自己原本能拿到的收益。",
        "用剛才的 1.15bb 當基準。A♠️Q♠️ 打小約有 12.50bb，直接推只剩 11.44bb。A♠️Q🔷 打小約有 5.98bb，推完只剩 4.91bb。把各自本來能拿到的減去推完還有的，結果非常接近。",
        "拿最大同花時，推完就沒有下一街。假如對手是沒黑桃的頂對，原本可能先跟小注，等轉牌再決定。拿最大同花聽牌時，自己還有另一層考量。打小被跟仍然有位置，轉牌若對手過牌，還能選擇免費看河牌。",
        "最後把比較縮小到 1.15bb 和 1.9bb。兩手改用後者都只少賺約 0.02bb。同一組對照，最值得避開的是一次推完 27.9bb，兩個小尺寸如何分配可以留到後面再練。",
      ],chart:{after:1,label:"同一手 AQ，打 1.15bb 比直接全下多賺多少",unit:"bb",
        rows:["AsQs","AsQd"].map(h=>[boardText(h),difference(mono,h,"R1.15","RAI")]),
        insight:"兩手推完能拿回的 EV 差很大，放棄小注卻都損失約 1.06bb。比較失誤代價時，把一手牌和它自己能選的其他打法放在一起。"
      }},
    ],
    rule:"比較花色時先固定一張，分開看自己多了哪些贏法、對手少了哪些會繼續的組合，再比較尺寸。",
    transfer:"換成 K♠️7🔷2❤️，A♠️Q♠️ 跟 A♠️Q🔷 還差多少？",
    resolution:"這時前者要連續兩張黑桃才成花，後者不可能成花。對 BB 過牌範圍的 equity 從相差 27.2% 變成只差 2.2%，60.5% 對 58.3%。這個差距還包含對方組合改變的影響。",
  },
  {
    id:"suit-cost",
    title:"A62 的中對跟 765 的超對，哪一手過牌比較可惜？",
    intro:"30bb，BTN 拿 Q❤️Q🔷 開到 2.1bb，BB 跟注。翻牌分別是 A🔷6♠️2❤️ 和 7🔷6☘️5☘️，兩手 BB 都過牌。",
    tags:["翻牌","Chip EV","SRP","30bb","BTN","BB","QQ","EV"],
    spectrum:low,focus:"QQ",nodeIds:headsUp([ace,low]),
    question:"固定拿 Q❤️Q🔷，哪個面過牌比最佳行動損失更多 EV？",
    feedback:"A62 上漏掉這一槍更可惜。Q❤️Q🔷 雖然輸給頂對，對大盲整段過牌範圍仍有 83% 勝率。到了 765，超對反而只剩 67.9%。",
    sections:[
      {title:"先把 765 的六組 QQ 拆開",paragraphs:[
        "公共牌兩張梅花，Q☘️Q🔷 要轉牌和河牌連出兩張梅花才成花。只有後門花，BB 過牌後卻接近 99% 下注，換成 Q❤️Q🔷 只剩 24%。這張 Q☘️ 還改變了什麼？",
        "BTN 打 1.9bb，BB 的 Q☘️J☘️ 約 92% 跟注，其餘幾乎都加注。Q☘️J🔷 卻蓋了 99%，Q♠️J♠️ 甚至全部棄牌。拿 Q☘️ 除了多一個後門花，也擋住 Q☘️J☘️ 這種落後 QQ、能補花又願意繼續的牌。",
        "不過沿著 BB 的範圍往前看，Q☘️J☘️ 在這個節點只有 0.453 組的權重，不能直接當成一整組算，也不能拿這一手當成頻率差的全部解釋。",
        "還能找到一手有兩張梅花卻很常過牌的例子。A☘️K☘️ 在 765 有 90.4% 過牌，換成 A☘️4☘️ 卻幾乎全打。後者除了追花，還能靠 3 或 8 補順，打掉較好的 A high 也能賺。前一手本來就能贏過這些 A high，過牌又能免費追最大花。",
      ],chart:{label:"765 過牌到 BTN，QQ 六組各自下注的比例",unit:"%",rows:[
        ["Q🔷Q☘️",bet(low,"QdQc")],["Q❤️Q☘️",bet(low,"QhQc")],["Q♠️Q☘️",bet(low,"QsQc")],
        ["Q❤️Q🔷",bet(low,"QhQd")],["Q♠️Q🔷",bet(low,"QsQd")],["Q♠️Q❤️",bet(low,"QsQh")],
      ]}},
      {title:"那回去看 A62 的 QQ",paragraphs:[
        "回到 A62，Q❤️Q🔷 打 1.9bb 的 EV 約 5.437bb，過牌 5.259bb。BB 拿 Q♠️J♠️ 有後門花，面對 33% 底池幾乎全部跟注，換成 Q♠️J🔷 卻全部棄牌。QQ 除了能向小對拿價值，也有機會讓沒中對的高牌跟注。",
        "到了 765，同一手 Q❤️Q🔷 打 1.9bb 和 3.15bb 的 EV 都在 4.807bb 左右，過牌約 4.802bb。雖然有更多聽牌願意跟注，BB 也可能拿天順、兩對或同時順子聽牌同花聽牌的牌加注。過牌能確保看到轉牌，這項好處在潮濕面尤其值得考慮。",
        "把兩張翻牌的第一槍都固定為 1.9bb。Q❤️Q🔷 在 A62 對跟注範圍有 71.6% 權益，換到 765 仍有約 65%。更容易漏看的差別是棄牌的那一段。A62 上會蓋的牌對 QQ 只剩約 6% 權益，765 則有 16%。後者更值得保護，卻也更常挨加注。這兩個考量會把決定推往相反方向。",
        "練習時，先回頭找 A high 牌面拿 QQ 過牌的牌局，檢查是否漏掉向小對和後門花或後門順拿薄價值的機會。至於 765 沒帶梅花的 QQ 要打幾成，這組 EV 差距很小，不需要優先背頻率。",
      ],chart:{label:"Q❤️Q🔷 最佳行動 EV 減去 check EV",unit:"bb",rows:[
        ["A🔷6♠️2❤️",edge(ace,"QhQd")],["7🔷6☘️5☘️",edge(low,"QhQd")],
      ]}},
      {title:"站到大盲這邊，換花色要不要跟？",paragraphs:[
        "固定面對 BTN 的 1.9bb，跟完底池 9.5bb。如果跟一次就能攤牌，需要 20% 權益。A62 上的 Q♠️J♠️ 和 Q☘️J☘️ 都超過這個門檻，765 上也一樣。先看看真正跟下去，每手牌能拿回多少。",
        "A62 上，Q♠️J♠️ 有後門花，轉牌再來一張黑桃，就只差一張能成花。Q☘️J☘️ 則連續兩張梅花也做不成花。後者跟注和棄牌的 EV 差只有約 0.005bb，看到它有一半以上跟注，不需要當作每次都該跟注。",
        "換到 765，Q☘️J☘️ 只差一張就成花。Q♠️J♠️ 連後門花都沒有，雖然對 BTN 這個下注範圍還有約 29% 權益，跟注卻比棄牌少賺約 0.57bb。原因之一是轉牌往往得再面對下注，現在跟注只保證能看到轉牌。",
        "回到原本的 QQ。手上多一張 Q☘️，會把這手靠跟注能賺約 4.86bb 的 Q☘️J☘️ 拿掉。它在翻牌雖然落後 QQ，對整個下注範圍卻很有競爭力。這也說明為什麼看薄價值，不能只數目前贏過幾手牌。",
      ],chart:{label:"BB 過牌面對 1.9bb，跟注比棄牌多賺多少",unit:"bb",
        rows:[["A62",ace],["765",low]].flatMap(([label,id])=>
          ["QsJs","QcJc"].map(h=>[label+" "+boardText(h),response(id,h).actions.C[1]])),
        insight:"在 765 上，兩手 QJ 換個花色，跟注的收益相差超過五個盲。對手後面還能再下注，先看哪些轉牌讓自己願意繼續，才能估這一注值不值得跟。"
      }},
    ],
    rule:"先拿完全相同的兩張牌比較不同翻牌，再固定牌面換一個花色。最後用每組的 EV 差決定先練哪個判斷。",
    transfer:"如果 765 改成拿 Q❤️Q☘️，幾乎都下注，是不是代表 check 代價很大？",
    resolution:"打 3.15bb 約 5.342bb，過牌約 5.320bb，少約 0.022bb。跟沒有梅花的 Q❤️Q🔷 比確實多一些，但還是遠小於前面 A62 少拿的 0.178bb。",
  },
];
