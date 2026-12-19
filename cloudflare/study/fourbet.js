import post from "./fourbet.json" with {type:"json"};
import duels from "./duels.json" with {type:"json"};

const co = "f80-co-btn-";
const lj = "f80-lj-sb-";
const dry = "Ad6s2h";
const wet = "7d6c5c";
const lines = board => [
  ...["", "-B", "-9c", "-9c-B"].map(s => co + board + s),
  ...["", "-X", "-B", "-9c", "-9c-X", "-9c-B"].map(s => lj + board + s),
];
function percent(id, code, hand) {
  const n = post[id] || duels[id];
  const i = n.actions.findIndex(a=>a.code === code);
  return Number((100 * (hand ? n.hands[hand].freq[i] : n.actions[i].freq)).toFixed(1));
}

export const fourbet = [
  {
    id:"four-range",
    title:"80bb 打到 4bet，誰的 AA 還在？",
    intro:"CO 開 2.3bb，BTN 3b 到 8bb，我在 CO 加到 21bb。換成 LJ 開 2.3bb，SB 3b 到 10.3bb，我在 LJ 加到 22bb。兩手對方都跟",
    tags:["翻前","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:["c80-CO","d80-CO-BTN-2","d80-CO-BTN-3","d80-CO-BTN-4","c80-LJ","d80-LJ-SB-2","d80-LJ-SB-3","d80-LJ-SB-4"],
    question:"兩個 3bettor 都只跟，誰更常拿 AA 這樣打？",
    options:["BTN","SB","都幾乎會直接推"],
    answer:0,
    feedback:"BTN 拿 AA 幾乎都跟注，SB 拿 AA 反而約七成三直接推。這兩個解即使碼量相同，能帶進 Flop 的牌也差很多",
    sections:[
      {title:"先看我拿什麼牌 4b",paragraphs:[
        "如果把 4b 都放在一起看，會把直接推 80bb 跟加到 21、22bb 混在一起。偏偏這次要研究的是翻後，那我先把 jam 的部分拿掉",
        "CO 拿 AA 加到 21bb 的 EV 約 29.41bb，跟注 27.04bb，直接推掉到 25.53bb。換成 LJ 就很有趣，拿 AA 面對小盲，跟注跟加到 22bb 都在 31.56bb 左右，結果大概四分之三直接跟了。Flop 如果只看有 4b 的情況，已經少了很多 AA",
      ],chart:{label:"面對 3b，選非全下 4b 的範圍比例",unit:"%",rows:[
        ["CO",percent("d80-CO-BTN-3","R21")],["LJ",percent("d80-LJ-SB-3","R22")],
      ]}},
      {title:"換到跟注的人這邊",paragraphs:[
        "BTN 補 13bb 贏 44.5bb，純看價格需要 29.2%。SB 已經放了 10.3bb，補 11.7bb 贏 46bb，只需要 25.4%。結果 SB 面對這次 4b 卻有約 26% 直接推，BTN 只有約 19%",
        "我會先想兩件事。BTN 跟了後面都能等 CO 先講，拿 AA 可以讓他繼續 bluff。SB 跟了就變成每一街都先講。另外 LJ 前面已經把不少強牌分到 call 3b 或直接 jam，不能只用位置早就認定他加到 22bb 一定都是超強牌。這兩個解同時換了範圍跟尺寸，沒辦法單獨算出位置值多少",
      ],chart:{label:"拿 AA 面對非全下 4b，只跟注的比例",unit:"%",rows:[
        ["BTN",percent("d80-CO-BTN-4","C","AA")],["SB",percent("d80-LJ-SB-4","C","AA")],
      ]}},
    ],
    rule:"看 4bet pot 先把兩邊拿去 flat 或提早打光的組合扣掉，尤其是 AA 和 AK，再估翻後強牌密度",
    transfer:"如果兩個解都換成 QQ，跟注 4b 的比例還是 BTN 高嗎？",
    resolution:"剛好反過來，BTN 拿 QQ 只跟約一成三，SB 卻有接近七成。這也是為什麼我不會把『有位置多埋伏』直接套給所有大對子",
  },
  {
    id:"four-ace",
    title:"4bet pot 只打 10%，拿 QQ 竟然也要蓋？",
    intro:"80bb，A♦6♠2♥。CO 4b 到 21bb，BTN call，CO 打 4.45bb。另一桌 LJ 4b 到 22bb，SB call，check 給 LJ 打 4.6bb",
    tags:["翻牌","轉牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(dry),
    question:"兩邊都是十分之一池。換到跟注 4b 的人手上，誰拿 QQ 蓋得比較多？",
    options:["BTN 面對 CO","SB 面對 LJ","價格這麼便宜都不蓋"],
    answer:1,
    feedback:"BTN 拿 QQ 幾乎全跟，SB 卻蓋約 85%。價格完全相同，兩邊買到的後續機會差很多",
    sections:[
      {title:"便宜到只要 8.3% 的勝率",paragraphs:[
        "假設小盲補 4.6bb 之後就直接攤牌，底池 55.2bb，4.6 ÷ 55.2 = 8.33%。如果指定對方是 AK，我還有兩張 Q，剩下兩條街至少中一張的機會 1 − 43/45 × 42/44 ≈ 8.8%。光看這樣好像已經很接近可以跟了",
        "但這裡算到的是有發 Q 的機會，對上 AA 連掉一張 Q 都不夠，對方沒中 A 也可能是我本來就領先。更重要的是打完這一槍還有 53.4bb 後手，我如果 Turn 沒中又被打，真的看得到 River 嗎？",
      ],chart:{label:"面對一成池，整個範圍蓋掉多少",unit:"%",rows:[
        ["BTN",percent(co+dry+"-B","F")],["SB",percent(lj+dry+"-B","F")],
      ]}},
      {title:"拿 QQ 這一格回去比",paragraphs:[
        "BTN 在這個節點只剩約 0.76 組 QQ，跟注 EV 還有 12.24bb。SB 在過牌後有約 4.05 組，跟注平均 EV 已經在零附近。大盲注的價格明明差不多，LJ 這一注整個範圍有約 69.5% equity，CO 則是 61.3%。這也解釋了我為什麼還想回頭看兩邊翻前怎麼分牌",
        "再往下追到跟注後 Turn 9♣，LJ 的 equity 竟然剩 49.5% 左右。小盲過牌跟注那段在 Flop 只佔約 15%，另外三成加注、五成多蓋牌。只拿這 15% 去發 Turn，難怪跟剛才差很多。再過回 LJ，打 13.8bb，SB 也只蓋約 24%。換成 CO 這條線，Turn 如果再打 5.35bb 的一成池，BTN 只蓋約 16%，反而四分之一左右會加回來",
      ]},
    ],
    rule:"面對超小注，先算買一張跟買兩張有什麼差別，再看跟注留下的範圍有多強。前一街便宜，下一街不一定也是",
    transfer:"如果只算下一張就要中 Q，已知對手拿 AK，機會是多少？",
    resolution:"只剩 2/45 ≈ 4.4%。這個數字也不能直接拿來決定棄牌，還少算了中了以後能多拿的錢和沒中也能攤贏的情況",
  },
  {
    id:"four-wet",
    title:"一樣是 765 出花，為什麼這次 QQ 卻想打光？",
    intro:"80bb CO 2.3bb、BTN 8bb、CO 21bb、BTN call。7♦6♣5♣ 我在 CO 打 11.1bb 被跟，Turn 9♣，底池 66.7bb",
    tags:["轉牌","翻牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(wet),
    question:"假設我推剩下的 47.9bb，BTN 跟注要多少勝率？",
    options:["41.8%","29.5%","50%"],
    answer:1,
    feedback:"贏的時候自己補進去的 47.9bb 也在總池裡。47.9 ÷ (66.7 + 47.9 × 2) ≈ 29.5%。這是對手拿一手牌決定要不要接的門檻",
    sections:[
      {title:"回到我這邊，為什麼拿順子反而不急？",paragraphs:[
        "CO 在這張 9♣ 的 equity 只剩約 43.7%，接近七成過牌。結果看 QQ 大約 87% 推，拿 88 有順子卻約 96% 過牌。拿 88 的時候我自己擋住兩張 8，對方有一張 8 跟我分池的機會少了，但我也沒辦法把花打蓋",
        "那 QQ 推是希望誰跟？往後看 BTN 拿 QQ、KK、AA 都幾乎不蓋，走到這裡的 KQs 卻都蓋。但 KQs 加權只剩約 0.12 組，不能把這個結果套到四種花色，K♣Q♣ 在這裡已經成花了。能把還有機會反超的兩高張打掉，跟被更好的牌接住是兩個方向相反的效果。只靠這幾手我還不能判定 QQ 純粹是在打哪一段價值",
      ],chart:{label:"CO 在 9♣ 推 47.9bb 的比例",unit:"%",rows:[
        ["QQ",percent(co+wet+"-9c","RAI","QQ")],["88",percent(co+wet+"-9c","RAI","88")],
      ]}},
      {title:"但這裡拿 QQ 不推會少賺多少？",paragraphs:[
        "QQ 推跟過牌的平均 EV 都在 29.79bb 左右。這麼大的底池，看到八九成的頻率很容易覺得必須打光，實際上還要先點開有沒有 Q♣ 分開看。加權平均一樣也可能是不同花色的差距剛好抵銷",
        "再看同樣 80bb，LJ 4b 到 22bb 被 SB 跟。Flop 小盲約 38% 先打，我只看他過牌、LJ 打 4.6bb、小盲跟的情況。Turn 9♣ 又過到 LJ，底池 55.2bb 後手 53.4bb。這次 QQ 幾乎都不推，主要在 5.5 和 13.8bb 之間選。拿 13.8 這條線繼續看，SB 有約 15% 會推回來，拿 98s 幾乎都推。自己打小還得先準備好被問這一題",
      ]},
    ],
    rule:"遇到四張成順又出花，先還原翻前有哪些 8x 跟同花牌，再算翻牌尺寸有沒有把後手壓到只剩一槍",
    transfer:"CO 那桌如果 Flop 也只打 10% 被跟，到 Turn 還剩幾倍底池？",
    resolution:"44.5 + 4.45 × 2 = 53.4bb，剩 54.55bb，SPR 約 1.02。跟原來約 0.72 已經不一樣，兩邊走到這裡的組合也得重看",
  },
];
