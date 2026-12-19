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
    intro:"有效籌碼都是 80bb。第一手 CO 開 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。第二手 LJ 開 2.3bb，SB 3b 到 10.3bb，LJ 4b 到 22bb，SB 跟注。",
    tags:["翻前","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:["c80-CO","d80-CO-BTN-2","d80-CO-BTN-3","d80-CO-BTN-4","c80-LJ","d80-LJ-SB-2","d80-LJ-SB-3","d80-LJ-SB-4"],
    question:"面對 4b，BTN 和 SB 哪一方拿 AA 更常平跟？",
    options:["BTN","SB","都幾乎會直接推"],
    answer:0,
    feedback:"BTN 拿 AA 幾乎都跟注，SB 拿 AA 反而約七成三直接推。這兩個解即使碼量相同，能帶進 Flop 的牌也差很多。",
    sections:[
      {title:"先把直接推 80bb 的牌分出去",paragraphs:[
        "要研究 4bet pot 的翻後策略，得把翻前直接全下的組合扣掉。先看開池者面對 3b，哪些牌會平跟，哪些牌加到 21 或 22bb，哪些牌直接推 80bb。",
        "CO 拿 AA 加到 21bb 的 EV 約 29.41bb，跟注 27.04bb，直接推降到 25.53bb。換成 LJ 面對 SB，AA 跟注和加到 22bb 的 EV 都在 31.56bb 左右，約四分之三選擇平跟。所以在 LJ 的 4b 範圍裡，AA 已經少了一大半。",
      ],chart:{label:"面對 3b，選非全下 4b 的範圍比例",unit:"%",rows:[
        ["CO",percent("d80-CO-BTN-3","R21")],["LJ",percent("d80-LJ-SB-3","R22")],
      ]}},
      {title:"跟注比較便宜，為什麼 SB 反而更常推？",paragraphs:[
        "假設跟完就攤牌，BTN 補 13bb 爭取總池 44.5bb，需要 29.2% 勝率。SB 已經放了 10.3bb，補 11.7bb 爭取總池 46bb，只需要 25.4%。但 SB 面對 4b 有約 26% 的範圍直接推，BTN 只有約 19%。",
        "BTN 跟注後每一街都能等 CO 先行動，拿 AA 有機會讓 CO 繼續詐唬。SB 跟注後卻每一街都得先行動。再看 LJ，已經把部分強牌拿去跟 3b 或直接推，不能只因為位置早就認定加到 22bb 的全是超強牌。這兩手的範圍和尺寸都不同，無法把差距全部歸因於位置。",
      ],chart:{label:"拿 AA 面對非全下 4b，只跟注的比例",unit:"%",rows:[
        ["BTN",percent("d80-CO-BTN-4","C","AA")],["SB",percent("d80-LJ-SB-4","C","AA")],
      ]}},
    ],
    rule:"看 4bet pot 先把兩邊拿去 flat 或提早打光的組合扣掉，尤其是 AA 和 AK，再估翻後強牌密度。",
    transfer:"如果兩個解都換成 QQ，跟注 4b 的比例還是 BTN 高嗎？",
    resolution:"剛好反過來。BTN 拿 QQ 只跟約一成三，SB 卻接近七成。AA 有位置更常慢打，這條觀察不能直接套用到所有大對子。",
  },
  {
    id:"four-ace",
    title:"4bet pot 只打 10%，拿 QQ 竟然也要蓋？",
    intro:"80bb，A♦6♠2♥。CO 4b 到 21bb，BTN call，CO 打 4.45bb。另一桌 LJ 4b 到 22bb，SB call，check 給 LJ 打 4.6bb。",
    tags:["翻牌","轉牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(dry),
    question:"兩邊都是十分之一池。換到跟注 4b 的人手上，誰拿 QQ 蓋得比較多？",
    options:["BTN 面對 CO","SB 面對 LJ","價格這麼便宜都不蓋"],
    answer:1,
    feedback:"BTN 拿 QQ 幾乎全跟，SB 卻蓋約 85%。底池賠率相同，跟注後能不能順利看到攤牌，還得看位置和雙方剩下的範圍。",
    sections:[
      {title:"8.3% 的門檻，得先假設跟完就攤牌",paragraphs:[
        "假設 SB 補 4.6bb 就能直接攤牌，總池 55.2bb，打平需要 4.6 ÷ 55.2 = 8.33% 勝率。若指定 LJ 拿 AK，剩兩張 Q，後兩街至少出一張 Q 的機率是 1 − 43/45 × 42/44 ≈ 8.8%。這樣就能跟嗎？",
        "先分清楚中 Q 的機率和贏下底池的機率。對上 AA，掉一張 Q 也不夠。對手若拿沒中 A 的高張，QQ 可能本來就領先。更重要的是，跟完還剩 53.4bb。轉牌沒中又面對下注，SB 未必能看到河牌。",
      ],chart:{label:"面對一成池，整個範圍蓋掉多少",unit:"%",rows:[
        ["BTN",percent(co+dry+"-B","F")],["SB",percent(lj+dry+"-B","F")],
      ]}},
      {title:"同樣拿 QQ，兩邊各剩幾組？",paragraphs:[
        "BTN 面對下注只剩約 0.76 組 QQ，跟注 EV 還有 12.24bb。SB 過牌後有約 4.05 組，跟注平均 EV 卻在零附近。同樣打十分之一池，LJ 下注範圍的 equity 約 69.5%，CO 則是 61.3%。要理解 QQ 的處境，得從翻前兩邊留下哪些強牌開始。",
        "再看 SB 跟注、轉牌 9♣，LJ 的 equity 降到約 49.5%。SB 面對翻牌小注只有約 15% 跟注，另外三成加注、五成多棄牌。這 15% 走到轉牌，再過牌面對 LJ 打 13.8bb，只蓋約 24%。換成 CO 在轉牌繼續打十分之一池 5.35bb，BTN 只蓋約 16%，還有約四分之一會加注。",
      ]},
    ],
    rule:"面對超小注，先算買一張跟買兩張有什麼差別，再看跟注留下的範圍有多強。前一街便宜，下一街不一定也是。",
    transfer:"如果只算下一張就要中 Q，已知對手拿 AK，機會是多少？",
    resolution:"只剩 2/45 ≈ 4.4%。已知對方拿 AK 時，還要考慮中 Q 能再贏多少、沒中是否還看得到河牌。實戰對上整個下注範圍，還得算進 QQ 沒改善也能攤贏的情況。",
  },
  {
    id:"four-wet",
    title:"一樣是 765 出花，為什麼這次 QQ 卻想打光？",
    intro:"80bb，CO 開到 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。翻牌 7♦6♣5♣，CO 打 11.1bb 被跟。轉牌 9♣，底池 66.7bb。",
    tags:["轉牌","翻牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(wet),
    question:"假設 CO 推剩下的 47.9bb，BTN 跟注需要多少勝率？",
    options:["41.8%","29.5%","50%"],
    answer:1,
    feedback:"贏的時候自己補進去的 47.9bb 也在總池裡。47.9 ÷ (66.7 + 47.9 × 2) ≈ 29.5%。這是對手拿一手牌決定要不要接的門檻。",
    sections:[
      {title:"從 CO 的角度看，為什麼拿順子反而不急？",paragraphs:[
        "轉牌 9♣，CO 整體 equity 約 43.7%，接近七成過牌。單看 QQ 約 87% 推，88 做成順子卻約 96% 過牌。拿 88 擋住兩張 8，BTN 能拿一張 8 分池的組合少了，已經成花的牌卻很難被打掉。",
        "QQ 推全下，哪些牌會接？BTN 拿 QQ、KK、AA 幾乎不蓋，走到這裡的 KQs 卻都蓋。留意 KQs 加權後只剩約 0.12 組，不能套用到四種花色，K♣Q♣ 在這裡已經成花。逼高張放棄反超機會是一項收益，被更好的牌跟住則是成本。只看這幾手，還無法判斷有多少更差的牌會付錢給 QQ。",
      ],chart:{label:"CO 在 9♣ 推 47.9bb 的比例",unit:"%",rows:[
        ["QQ",percent(co+wet+"-9c","RAI","QQ")],["88",percent(co+wet+"-9c","RAI","88")],
      ]}},
      {title:"但這裡拿 QQ 不推會少賺多少？",paragraphs:[
        "QQ 推跟過牌的平均 EV 都在 29.79bb 左右。這麼大的底池，看到八九成的頻率很容易覺得必須打光，實際上還要先點開有沒有 Q♣ 分開看。加權平均一樣也可能是不同花色的差距剛好抵銷。",
        "同樣 80bb，改看 LJ 4b 到 22bb、SB 跟注。翻牌 SB 約 38% 領打，這裡只取 SB 過牌、LJ 打 4.6bb、SB 跟注的分支。轉牌 9♣，SB 再過牌，底池 55.2bb，後手 53.4bb。這次 LJ 拿 QQ 幾乎不推，主要選 5.5 或 13.8bb。若打 13.8bb，SB 約 15% 會推回來，拿 98s 幾乎全推。選小注前，先想好被推時要用哪些牌接。",
      ]},
    ],
    rule:"遇到四張成順又出花，先還原翻前有哪些 8x 跟同花牌，再算翻牌尺寸有沒有把後手壓到只剩一槍。",
    transfer:"CO 那桌如果 Flop 也只打 10% 被跟，到 Turn 還剩幾倍底池？",
    resolution:"44.5 + 4.45 × 2 = 53.4bb，剩 54.55bb，SPR 約 1.02。跟原來約 0.72 已經不一樣，兩邊走到這裡的組合也得重看。",
  },
];
