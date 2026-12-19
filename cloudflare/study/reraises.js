import duels from "./duels.json" with {type:"json"};

const confrontations = ["UTG-CO", "HJ-BTN", "LJ-SB"];
const branch = (pair, level) => "d30-" + pair + "-" + level;

function potOdds(pair) {
  const n = duels[branch(pair, "4jam")];
  const raises = n.line[0].split("-").filter(code => code.startsWith("R"));
  const invested = Number(raises[1].slice(1));
  const call = n.depth - invested;
  return +(100 * call / (n.pot + call)).toFixed(1);
}

function chart(label, subjects, measure, unit = "%") {
  return {label, unit, rows: subjects.map(k => [k, measure(k)])};
}

function pct(id, code, hand) {
  const n = duels[id];
  const index = n.actions.findIndex(a => a.code === code);
  return +((hand ? n.hands[hand].freq[index] : n.actions[index].freq) * 100).toFixed(1);
}

function gap(id, hand, a, b) {
  const n = duels[id];
  const ev = code => n.hands[hand].ev[n.actions.findIndex(x => x.code === code)];
  return +(ev(a) - ev(b)).toFixed(3);
}

const seats = ["UTG+1", "LJ", "HJ", "CO", "BTN"];
const depths = [20,30,50];
const buttonSpots = ["UTG","UTG+1","LJ","HJ","CO"].flatMap(p => depths.map(d => p + " " + d));
function buttonNode(spot) {
  const [opener, depth] = spot.split(" ");
  return "d" + depth + "-" + opener + "-BTN-2";
}
function nonJam(spot) {
  return duels[buttonNode(spot)].actions.find(a => !a.jam && a.code.startsWith("R"));
}

export const reraises = [
  {
    id: "utg-flat", title: "UTG open，從 UTG+1 換到 BTN，多玩的牌都拿去加注嗎？",
    tags: ["翻前","ChipEV","30bb","CO","跟注"],
    nodeIds: seats.map(seat => branch("UTG-" + seat, 2)),
    intro: "八人桌全員 30bb，UTG 開到 2.1bb。從 UTG+1 到 BTN，輪流假設前面其他人都已蓋牌。每往後坐一格，UTG 的開池範圍和跟注價格都不變，還能在後面加注的人卻少了一家。",
    question: "從 UTG+1 移到 BTN，面對同一個 UTG，增加最多的是哪個動作？",
    options: ["直接跟注", "3b 到 6.3bb", "30bb all in"],
    answer: 0,
    feedback: "平跟從 4.3% 增加到 14.7%，小 3bet 卻從 5.1% 降到 4.2%。位置越後面，多出來的牌大部分選擇平跟。",
    sections: [
      {
        title: "拿 66 再走一遍",
        paragraphs: [
          "UTG+1 拿 66 只有 36% 跟注。換成 LJ 已經接近八成，到 HJ 就全部跟進去。假設翻後只剩 UTG 和跟注者，這幾個位置都能最後行動，那平跟的價值差在哪？",
          "UTG+1 跟完還有六家。假設每家獨立有 5% 機會再加注，至少一家加注的機率是 1 − 0.95⁶ ≈ 26.5%。換成 BTN，後面只剩兩家，機率就降到 10% 以下。這只是試算。即使沒人加注，UTG+1 後面只要有非盲位玩家平跟，翻後就失去了最後行動的優勢。",
        ],
        chart: chart("UTG 開到 2.1bb，各位置直接跟注的比例", seats,
          seat => pct(branch("UTG-" + seat, 2), "C")),
      },
      {
        title: "CO 拿 22 和 66，跟注都只為了中暗三條嗎？",
        paragraphs: [
          "CO 拿 22 有 65.5% 平跟，66 則全跟。只看自己的兩張底牌，翻牌至少中一張相同點數的機率，兩手都是 1 − 48/50 × 47/49 × 46/48 ≈ 11.8%。",
          "翻牌 542，22 中了暗三條，66 也有超對加卡順。換成 854，兩手都沒中暗三條，22 只有兩張 2 能直接補成暗三條，66 除了還有一對，來 7 也能成順。差別出在沒中暗三條時還能怎麼繼續。解裡 CO 拿 22 跟注的 EV 是 0bb，66 則有 0.247bb。",
        ],
        chart: chart("CO 跟注各口袋對相對於蓋掉的 EV", ["22","33","44","55","66"],
          hand => gap("d30-UTG-CO-2", hand, "C", "F"), "bb"),
      },
    ],
    rule: "面對前位開池，先數後面還有幾家能 squeeze，再想翻牌沒中暗三條時，這個口袋對還有哪些牌面能繼續。",
    transfer: "CO 只跟，UTG 可以排除對方拿 AA 的可能嗎？",
    resolution: "這裡 CO 拿 AA 有 24.5% 跟注，約等於六組裡面留了 1.47 組。call 跟 3b 到 6.3bb 都是 11.944bb，把 AA 全部拿掉會低估這個範圍的上限。",
  },
  {
    id: "five-blocker", title: "同一桌的 A5s，怎麼一邊跟注一邊推 30bb？",
    tags: ["翻前","ChipEV","30bb","UTG","CO","4bet"],
    nodeIds: ["d30-UTG-CO-2","d30-UTG-CO-3","d30-UTG-CO-4jam"],
    intro: "30bb，UTG 開到 2.1bb，CO 3bet 到 6.3bb，其他人都蓋。先看 CO 拿 A5s 面對開池，再看 UTG 拿 A5s 面對 3bet。同一張 A 能擋住的牌相同，推的代價卻差很多。",
    question: "哪個位置拿 A5s 最常推 30bb？",
    options: ["CO 面對 open","UTG 面對小 3b","兩邊都是"],
    answer: 1,
    feedback: "CO 拿 A5s 對 open 全部跟注。假設 CO 用別的牌加到 6.3bb，輪到原本 UTG 的 A5s 卻全部推。兩手牌都有 A，光說有 blocker 還不夠。",
    sections: [
      {
        title: "拿 A♠5♠，實際擋掉多少組會 3bet 的牌？",
        paragraphs: [
          "拿到 A♠5♠ 之後，對手可能持有的 AA 從六組減到三組，AK 從十六組減到十二組。但 CO 拿 AA 只有 75.5% 會加到 6.3bb。把被擋掉的三組乘上加注頻率，這條線約少了 2.27 組 AA。",
          "同一張 A 也會擋到三組 ATo。CO 拿 ATo 有 51% 加到 6.3bb，換算約少了 1.53 組。如果這些牌遇到全下會蓋，拿 A 推的同時，也減少了對手原本會放棄的組合。",
        ],
        chart: chart("CO 面對 UTG，拿到各手牌時 3b 到 6.3bb 的比例", ["AA","AKo","ATo","AQo","A5s"],
          hand => pct("d30-UTG-CO-2", "R6.3", hand)),
      },
      {
        title: "把跟注的選項也算進來",
        paragraphs: [
          "CO 直接推 30bb，底池只有 4.6bb，還有三家沒行動。換 UTG 推，只要再放 27.9bb，底池已經有 10.9bb，剩 CO 一家能接。先假設被接一定輸，CO 需要所有對手都蓋的機率達到 86.7%，UTG 只需 71.9%。這項試算先比較死錢，還沒算 A5s 被跟後的勝率。",
          "CO 的 A5s 直接推比跟少 0.160bb。UTG 卻是推比跟多 0.037bb。比較有趣的是 UTG 拿 AQo 也是擋 AA、AK，卻是全部跟注。AQo 跟進去還能壓制 CO 的 ATo，直接推就不見得留得住了。",
        ],
        chart: chart("UTG 遇到 CO 小 3b，直接推減掉跟注", ["A5s","AQo","AKo","QQ","AA"],
          hand => gap("d30-UTG-CO-3", hand, "RAI", "C"), "bb"),
      },
    ],
    rule: "拿 A 當作再加注的理由前，分開數打光的牌跟會蓋掉的牌各少幾組，再回頭比較只跟注值多少。",
    transfer: "UTG 換拿 ATo 也有一張 A，可以照 A5s 的打法推嗎？",
    resolution: "ATo 在這條線全蓋。這個節點顯示的 fold 是 0.015，jam 是 −0.923，推相對蓋少了 0.938bb。不能把剛才的打法擴張到所有帶 A 的牌。",
  },
  {
    id: "jack-ten", title: "30bb 拿 JTs 在 BTN 推，會不會太誇張？",
    tags: ["翻前","ChipEV","30bb","BTN","3bet jam"],
    nodeIds: ["LJ","HJ","CO"].map(p => branch(p + "-BTN",2)),
    intro: "30bb，前面只有一家開到 2.1bb，其他人都蓋到 BTN。JTs 有同花和順子潛力，又能在翻後最後行動，平跟很有吸引力。那什麼情況值得放棄位置優勢，直接推 30bb？",
    question: "開池的人從 LJ 往後移，在哪裡開始 JTs 推 30bb 的 EV 超過跟注？",
    options: ["LJ","HJ","CO","三個位置都沒有"],
    answer: 1,
    feedback: "LJ 開池時，推比跟少 0.025bb。換成 HJ，推多了 0.006bb。到了 CO，推多了 0.062bb。注意 HJ 這一格，解裡 JTs 已經全推，EV 卻只比跟注高一點點。",
    sections: [
      {
        title: "小 3bet 是平跟和推之間的折衷嗎？",
        paragraphs: [
          "HJ 開池，JTs 跟注有 0.487bb，3bet 到 6.3bb 有 0.360bb，推有 0.493bb。跟注和推都很賺，選中間的尺寸反而比兩者都差。",
          "原因可以從 JTs 看不看得到五張公牌來想。直接推有機會打蓋目前領先的 A 高、K 高，被接也能一路看到河牌。若先加到 6.3bb，遇到反推又得蓋牌，連翻牌都看不到。要驗證這項推論，還得查 HJ 對兩個尺寸各會拿哪些牌繼續。",
        ],
        chart: chart("BTN 的 JTs 對各位置，推 30bb 減掉跟注", ["LJ","HJ","CO"],
          seat => gap(branch(seat + "-BTN",2), "JTs","RAI","C"), "bb"),
      },
      {
        title: "JTs 適合推，換成更強的牌呢？",
        paragraphs: [
          "HJ 開池，BTN 拿 AQo 平跟、加到 6.3bb 和推的 EV 都是 1.895bb。TT 三個動作最多也只差 0.001bb。換成 AA，平跟和小 3bet 都有 12.134bb，推只剩 9.894bb。拿 JTs 時希望對手蓋掉的高張，拿 AA 時反而希望留下來收價值。",
          "平跟還有另一個好處。兩盲拿到合適的牌，可能主動 squeeze。若只計算 HJ 面對全下會蓋多少牌，就漏掉了 AA 誘使後面玩家加注的價值。",
        ],
        chart: chart("HJ open，BTN 各手牌小 3b 減掉 jam", ["JTs","AQo","TT","AA"],
          hand => gap("d30-HJ-BTN-2",hand,"R6.3","RAI"), "bb"),
      },
    ],
    rule: "BTN 想把一手平常會跟的牌改成 3b，分三欄比 flat、小 3b 跟 jam。不要因為兩端都能選，就把中間的尺寸當成折衷。",
    transfer: "假設 HJ 開得偏緊，還需要花很多心力執行 JTs 純推嗎？",
    resolution: "原解推只比跟多 0.006bb，換成 LJ 開池，優劣就反過來了。這表示 JTs 很可能對開池範圍敏感。想知道 HJ 開得更緊時該調整多少，得把 HJ 的開池範圍固定成實戰估計再求解。",
  },
  {
    id: "small-blind-reraise", title: "一樣是 LJ open，拿 AQo 在 BTN 跟 SB 怎麼差這麼多？",
    tags: ["翻前","ChipEV","30bb","LJ","SB","3bet"],
    nodeIds: ["d30-LJ-BTN-2","d30-LJ-SB-2","d30-LJ-BTN-3","d30-LJ-SB-3"],
    intro: "30bb，LJ 開到 2.1bb。BTN 跟注要付 2.1bb，SB 只要再補 1.6bb，後面還少一家。光看價格，好像小盲更適合平跟 AQo。",
    question: "拿 AQo 的時候，哪個位置反而很少平跟？",
    options: ["BTN","SB","兩邊都幾乎不跟"],
    answer: 1,
    feedback: "BTN 拿 AQo 有 84% 平跟，SB 卻全部加注，其中 94.8% 直接推。要知道該優先練習哪一個選擇，還得比較三個行動各自的 EV。",
    sections: [
      {
        title: "只看頻率會以為要推得很精準",
        paragraphs: [
          "小盲跟注有 1.789bb，加到 7.5bb 和推都是 2.251bb。該優先避免的是平跟，因為會少賺 0.462bb。換到 BTN，AQo 跟注有 1.579bb，加到 6.3bb 和推都有 1.578bb，三者幾乎一樣。",
          "小盲一跟，大盲只要補 1.1bb 就能爭 7.3bb。假設大盲也跟，翻牌小盲得第一個行動。中 A 或 Q 還有機會收價值，沒中卻要設法把 A 高帶到攤牌，對手還有兩家。這是小盲減少平跟的一個可能原因。",
        ],
        chart: chart("SB 面對 LJ，各手牌加到 7.5bb 比跟注多多少", ["AQo","TT","JTs","AA"],
          hand => gap("d30-LJ-SB-2",hand,"R7.5","C"), "bb"),
      },
      {
        title: "換到 LJ，面對哪一家的小 3bet 會跟得更多？",
        paragraphs: [
          "BTN 加到 6.3bb，LJ 補 4.2bb 去爭 15.1bb，約占 27.8%。小盲加到 7.5bb，LJ 得補 5.4bb 去爭 17bb，約占 31.8%。對小盲雖然有位置，跟注卻更貴，對手的加注範圍也不同。",
          "LJ 面對 BTN 小 3bet 跟 53.7%，面對 SB 只跟 34.4%。但單看 AA，對 SB 卻全跟，跟注比推多賺 1.5bb。跟完的 SPR，也就是有效後手除以底池，只有 22.5 ÷ 17，不到 1.4。AA 不急著推，還能讓小盲保留翻後繼續下注的機會。",
        ],
        chart: chart("LJ 面對小 3b，跟注比例", ["BTN","SB"], seat =>
          pct(branch("LJ-" + seat, 3),"C")),
      },
    ],
    rule: "從 BTN 換到 SB，重新算補多少、BB 跟進來的價格、翻後誰先講，再選 flat、3b 或 jam。",
    transfer: "面對 LJ，SB 的 JTs 也跟 AQo 一樣，平跟會少賺很多嗎？",
    resolution: "JTs 雖然全推，但推有 0.446bb，跟注也有 0.445bb。最該避免的是 3bet 到 7.5bb，只有 0.286bb。",
  },
  {
    id: "four-small", title: "50bb 面對 4b 到 16bb，AA 還要再推嗎？",
    tags: ["翻前","ChipEV","50bb","HJ","BTN","4bet"],
    nodeIds: ["d50-HJ-BTN-2","d50-HJ-BTN-3","d50-HJ-BTN-4","d50-UTG-CO-4"],
    intro: "八人等碼 50bb，HJ 開到 2.3bb，BTN 3bet 到 6.9bb。兩盲都蓋，HJ 4bet 到 16bb。輪到 BTN，分別用 AA、TT、AKo 比較平跟和直接推的價值。",
    question: "把跟注改成直接 5b jam，哪一手少賺最多？",
    options: ["TT","AKo","AA"],
    answer: 2,
    feedback: "AA 推有 35.153bb，只跟卻有 36.421bb，差 1.268bb。TT 兩個動作只差 0.008bb，AKo 反而推多了 0.527bb。",
    sections: [
      {
        title: "剩 34bb，還需要擔心打不完嗎？",
        paragraphs: [
          "BTN 只要再補 9.1bb，進 Flop 底池有 34.5bb，後手 34bb，SPR 已經不到 1。就算現在不推，翻牌也只差一個底池就可以打完。AA 可以先讓對方留下可能蓋給 5b 的牌，代價是多給他機會看三張。",
          "回到 HJ 面對 3bet 的決策。整體有 11% 會 4bet 到 16bb，7.2% 直接推。拿 AA 全加到 16bb，AKo 卻有 90.5% 直接推。所以看到 16bb 時，不能把 HJ 願意打光的 AKo 全算進來。",
        ],
        chart: chart("BTN 對 16bb，5b jam 減掉跟注", ["AA","TT","AKo","A5s","JTs"],
          hand => gap("d50-HJ-BTN-4",hand,"RAI","C"), "bb"),
      },
      {
        title: "看到 66 純跟，要先問前面它怎麼進來的",
        paragraphs: [
          "BTN 面對 4bet，66 全部平跟。但這手牌遇到 HJ 開池，只有約 6.5% 會先加到 6.9bb。六組 66 走到這裡只剩約 0.4 組，AA 卻還有完整六組。",
          "兩格都算六組，就會大幅高估 BTN 在低張面中暗三條的機會。研究 4bet pot 的翻牌策略時，先把每手牌的實體組合數乘上前面各次採取該行動的頻率，才知道真正有多少組走到翻牌。",
        ],
        chart: chart("BTN 走到面對 4b 時，各牌型剩下的組合權重", ["66","TT","AA","A5s","AKo"],
          hand => duels["d50-HJ-BTN-4"].hands[hand].reach, " 組"),
      },
    ],
    rule: "遇到非全下 4bet，先算平跟後的 SPR，再回頭查對手通常會把哪些牌拿去直接推。估算小 4bet 的範圍時，只保留這些牌選小尺寸的比例。",
    transfer: "尺寸跟深度都一樣，換成 UTG 對 CO，CO 的 TT 也有將近八成會再推嗎？",
    resolution: "面對 UTG 的 16bb，CO 拿 TT 變成全部跟注，推比跟少 0.345bb。賠率相同，前面兩個位置篩過的範圍不一樣。",
  },
  {
    id: "hijack-three", title: "HJ 開池拿 ATo，BTN 平跟、加到 6.3bb 和推各代表什麼？",
    tags: ["翻前","ChipEV","30bb","HJ","BTN","3bet"],
    nodeIds: ["d30-HJ-BTN-2","d30-HJ-BTN-3","d30-HJ-BTN-3jam"],
    intro: "30bb，HJ 開到 2.1bb，CO 蓋，輪到 BTN。先把 BTN 可能持有的強牌分到平跟、小 3bet 和直接推三條線，再回頭看 HJ 的 ATo 對哪一段還能繼續。",
    question: "假設兩個盲注都蓋掉，HJ 拿 ATo 如何回應 BTN 的 6.3bb 跟 30bb？",
    options: ["兩種都蓋","兩種都跟","6.3bb 跟，30bb 蓋","6.3bb 推，30bb 蓋"],
    answer: 2,
    feedback: "對 6.3bb 全跟，對直接推卻全蓋。兩個尺寸除了價格不同，BTN 放進去的牌也不同。從 AA 和 AKo 就能看出差別。",
    sections: [
      {
        title: "他如果只跟進來，能不能先把 AA 排掉？",
        paragraphs: [
          "BTN 有 19.6% flat，約 3.1% 加到 6.3bb，直接推也有 3%。只看後面兩個頻率差不多，但拿到 AA，他有 58% 只跟、42% 小 3b，完全不直接推。AKo 則是 85.8% 直接推，剩下小 3b，完全不 flat。",
          "HJ 拿 ATo，BTN 的 AA 剩三組，AKo 剩九組。按頻率加權，BTN 平跟範圍仍有約 1.74 組 AA，卻沒有 AKo。兩盲都蓋，HJ 在 6.7bb 的底池先行動。翻牌出 A，能排除 AKo，卻不能排除 AA，其他 Ax 也得另外算。",
          "換成被加到 6.3bb，補 4.2bb 去分 15.1bb。ATo 跟注相對蓋掉多 0.298bb，再推卻比蓋掉少 0.468bb。能跟不代表有理由把它變成 4b bluff。",
        ],
        chart: chart("HJ 面對 6.3bb，跟注相對於 fold", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3", hand,"C","F"), "bb"),
      },
      {
        title: "BTN 直接推，為什麼 ATo 就接不住了？",
        paragraphs: [
          "HJ 要補 27.9bb 去爭 62.5bb，至少需要 44.64% 勝率。BTN 的三組 AA 都不在推的範圍裡，但九組 AKo 乘上 85.8%，就有約 7.72 組會壓制 ATo，還沒算 AQo。",
          "66 遇到小 3bet 能跟，遇到全下也能跟。面對 AK，66 翻前有一對，ATo 即使中 A 還可能輸踢腳。但 66 接推只比蓋多賺 0.118bb，換算成勝率只高過打平門檻 0.118 ÷ 62.5，約 0.19 個百分點。若對手推得更緊，這手就值得重算。",
        ],
        chart: chart("HJ 面對 30bb，跟注相對於 fold", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3jam", hand,"C","F"), "bb"),
      },
    ],
    rule: "面對後位 3bet，按尺寸分開估算對手的範圍。混合策略要按頻率分配組合，別漏掉只跟注的慢打強牌。",
    transfer: "如果 HJ 換成 A5s，對方加到 6.3bb 跟直接推又怎麼辦？",
    resolution: "面對小 3bet，A5s 有 90.2% 推回去，EV 和平跟只差 0.003bb。面對直接推卻全蓋，因為跟注比蓋牌少賺 2.489bb。主動推有機會讓對手蓋牌，接全下就只能靠攤牌勝率。",
  },
  {
    id: "different-shoves", title: "同樣被推 30bb，AQo 從難接到完全不用想？",
    tags: ["翻前","ChipEV","30bb","UTG","LJ","3bet jam"],
    nodeIds: ["UTG-CO","LJ-BTN","LJ-SB"].flatMap(pair => [2,3,"3jam"].map(level => branch(pair,level))),
    intro: "比較三個 30bb 的對局。UTG 開池遇到 CO 推，LJ 開池遇到 BTN 或 SB 推。三次開池者都拿 AQo 開到 2.1bb，面對 30bb 全下，其他人都已蓋牌。",
    question: "哪一組對抗中，開池者拿 AQo 跟注，相對於蓋牌的 EV 優勢最大？",
    options: ["UTG 對 CO","LJ 對 BTN","LJ 對 SB"],
    answer: 2,
    feedback: "LJ 對 SB 接比蓋多 3.894bb，對 BTN 幾乎打平。換到 UTG 遇到 CO，接反而少了 1.612bb。",
    sections: [
      {
        title: "先把價格的影響算出來",
        paragraphs: [
          "CO 或 BTN 推，開池者補 27.9bb 去爭 62.5bb，需要 44.64% 勝率。小盲推，原本的 0.5bb 已含在 30bb 裡，總池少半個盲，門檻變成 27.9 ÷ 62 = 45%。對小盲的價格更差，為什麼反而最好接？",
          "把跟注比蓋牌多賺的 EV 除以最後總池，再加上打平門檻，就能估算 AQo 對推牌範圍的勝率。對 CO 約 42.1%，對 BTN 約 44.6%，對 SB 約 51.3%。後兩組同樣是 LJ 開池，剛好可以集中比較 BTN 和 SB 的選牌。",
        ],
        chart: chart("開池者拿 AQo 接 3b jam 減掉蓋牌", ["UTG-CO","LJ-BTN","LJ-SB"],
          pair => gap(branch(pair,"3jam"),"AQo","C","F"), "bb"),
      },
      {
        title: "換到小盲，哪些牌會不想跟注？",
        paragraphs: [
          "面對 LJ，BTN 拿 JTs 全跟，小盲卻全推。AQo 在 BTN 只有 12% 直接推，到小盲變成 94.8%。LJ 拿 AQo 領先全部四組 JTs，對上另一手 AQo 也常能平分底池。推牌範圍裡多了這些牌，LJ 就比較少遇到 AK 和大對子。",
          "另一個極端是 UTG 遇到 CO，CO 直接推只占整個範圍約 0.3%。他的 JTs、AQo 都不在這條線，TT 跟 AKo 卻各有 12%、15% 推出來。前面那個好接的印象到這裡就要先收起來。",
        ],
        chart: chart("面對 LJ 時 JTs 採取 jam 的頻率", ["BTN","SB"],
          defender => pct(branch("LJ-" + defender, 2), "RAI", "JTs")),
      },
    ],
    rule: "遇到 30bb 直接推，先看對手會把哪些兩高張或同花連張留在平跟範圍，再評估 AQo 對推牌範圍的勝率能否達到跟注門檻。",
    transfer: "如果三家都只做小 3b，拿 AQo 也要照這個順序蓋掉、跟注、打光嗎？",
    resolution: "UTG 對 CO 的 6.3bb 全跟。LJ 對 BTN 的 6.3bb 約六成跟、四成推。LJ 對 SB 的 7.5bb 全推，推比跟只多 0.05bb。對應的範圍跟價格都換了，第一手已經不用蓋。",
  },
  {
    id: "facing-four", title: "3bet 之後遇到 4bet jam，還差多少勝率才夠接？",
    tags: ["翻前","ChipEV","30bb","4bet jam"],
    nodeIds: confrontations.flatMap(pair => [2,3,"4jam"].map(level => branch(pair,level))),
    intro: "全桌 30bb，開池尺寸都是 2.1bb。CO 對 UTG、BTN 對 HJ 都加到 6.3bb，SB 對 LJ 則加到 7.5bb。其他人蓋，開池者推回來。現在輪到先前 3bet 的玩家。",
    question: "三次都拿 AQo，哪一次跟注和棄牌的 EV 最接近？",
    options: ["CO 對 UTG","BTN 對 HJ","SB 對 LJ"],
    answer: 0,
    feedback: "CO 面對 UTG 的推，AQo 跟注比蓋掉少 0.009bb。另外兩手分別多 3.300bb 和 4.237bb。",
    sections: [
      {
        title: "現在決定的只有剩下的錢",
        paragraphs: [
          "3b 到 6.3bb 之後，面對 30bb 還要再補 23.7bb。打完兩個人各放 30bb，兩個盲注加 ante 另外 2.5bb，所以 23.7 ÷ 62.5 = 37.92%。剛才投入的 6.3bb 已經在底池裡了。",
          "SB 已投入 7.5bb，補 22.5bb 就夠了。總池也少半個盲，22.5 ÷ 62 ≈ 36.3%。做 3bet 前就可以先算好這個門檻，再決定哪些牌準備加注後接推。",
        ],
        chart: chart("原開池者在左，3b 玩家面對 4b jam 所需 equity", confrontations, potOdds),
      },
      {
        title: "同樣的門檻，為什麼 AQo 差這麼多？",
        paragraphs: [
          "UTG 跟 HJ 反推的整體頻率是 18.8% 跟 19.3%，看起來幾乎一樣。可是這是各自在已經開池、又遇到指定位置 3b 之後的比例。HJ 原本開的牌就更多，兩個百分比不能直接拿來當成起手範圍。",
          "例如 UTG 遇到 CO 的 3bet，AQo 全跟。HJ 遇到 BTN 的 3bet，AQo 卻有 82.2% 推回去。拿 AQo 接推，對上 AQo 常能平分，對上 AK 就容易被壓制。要算出真正的攤牌勝率，還得放進其他對子、Ax 和各種花色組合。",
        ],
        chart: chart("3b 玩家拿 AQo 接下去相對於 fold", confrontations,
          pair => gap(branch(pair,"4jam"),"AQo","C","F"), "bb"),
      },
    ],
    rule: "小 3b 前先想好如果被推還要補多少。回頭查原開池者的 4b jam 牌型，尤其留意有哪些牌會選平跟。",
    transfer: "三個位置都改拿 ATo，SB 付的比例最低，這次足夠跟了嗎？",
    resolution: "還是不夠。三個位置接下去分別比蓋掉少 2.269、0.718、0.342bb。這三手 ATo 都有一部分會先小 3b，被推回來卻都是蓋掉。",
  },
  {
    id: "position-depth", title: "BTN 的 3b 表，只看加起來的比例會漏掉什麼？",
    tags: ["翻前","ChipEV","20bb","30bb","50bb","BTN"],
    nodeIds: buttonSpots.map(buttonNode),
    intro: "UTG 到 CO 共五個位置，各自開池、其他人蓋到 BTN。每個位置再比較 20、30、50bb，合計十五種情況。把 BTN 的 3bet 分成全下和非全下，就能看見總頻率掩蓋的變化。",
    question: "CO open，BTN 對 20bb 和 50bb 哪個深度做的 3b 比較多？含全下",
    options: ["20bb 多一點","50bb 多一倍以上","20bb 幾乎都只有平跟"],
    answer: 0,
    feedback: "20bb 約 12.2%，50bb 約 10.4%。20bb 的 CO 對 BTN 這個節點沒有小 3b 選項，所有加注都是推。這裡不能解讀成 solver 比完兩種尺寸只挑了全下。",
    sections: [
      {
        title: "把還有後手的加注單獨拉出來",
        paragraphs: [
          "50bb CO 開 2.3bb，BTN 有 10.4% 的牌會加到 6.9bb，換到 UTG 開池卻只剩 5.4%。像 AKo，對 UTG 約 46% 做小 3b，剩下跟注。對 CO 就全部小 3b。",
          "先算小 3bet 被跟後還有多少空間。50bb 跟到 6.9bb，兩盲都蓋，後手 43.1bb，底池 16.3bb，SPR 約 2.64。換成 20bb，CO 開到 2bb，假設 BTN 加到 4.5bb 被跟，後手 15.5bb，底池 11.5bb，SPR 只剩 1.35。這個 4.5bb 只用來試算，原解沒有提供這個尺寸。",
        ],
        chart: chart("BTN 小 3b 比例，左側為開池位置及 bb（省略未提供小 3b 的節點）", buttonSpots.filter(spot => nonJam(spot)), spot =>
          pct(buttonNode(spot), nonJam(spot).code)),
      },
      {
        title: "再把直接推放回來",
        paragraphs: [
          "20bb 拿 AQo，五個位置開池全都推，換成 30bb 對 UTG 跟 UTG+1 卻都不推。從 LJ、HJ 到 CO 才開始有 12%、57.8%、84% 的直接推。到了 50bb 對 CO 反而接近 99% 跟注。",
          "比較這十五種情況，先找直接推能打蓋哪些牌，再看平跟能保留多少位置優勢。從 20bb 加深到 50bb，多出的 30bb 讓翻後還能打好幾街。開池尺寸也從 2bb、2.1bb 變到 2.3bb，頻率差異不能全歸因於碼量。",
        ],
        chart: chart("十五組中 BTN 直接 jam 的比例", buttonSpots, spot => pct(buttonNode(spot),"RAI")),
      },
    ],
    rule: "研究後位防守時，把 3bet 分成非全下和全下。固定同一手牌，換一個深度，看原本平跟的牌會改用哪種尺寸加注。",
    transfer: "那看到 20bb HJ 開得比 UTG 寬，BTN 一定會多平跟嗎？",
    resolution: "平跟反而從 12% 變成 8.3%，直接推從 5.6% 到 10.3%。多出來願意玩的牌不必全都拿去跟，原本會跟的牌也可能搬去推，例如 JTs。",
  },
  {
    id: "ace-depth", title: "20bb 的 A5s 能拿來推，也能拿來接推嗎？",
    tags: ["翻前","ChipEV","20bb","30bb","50bb","SB","BTN"],
    nodeIds: ["d20-BTN-SB-2","d20-BTN-SB-3jam","d30-BTN-SB-2","d30-BTN-SB-3",
      "d30-BTN-SB-3jam","d50-BTN-SB-2"],
    intro: "BTN 開池，SB 拿 A5s 考慮直接推。接著換到 BTN，也拿 A5s，這次面對小盲的全下，大盲已蓋。兩邊有效碼量一樣，選牌的條件卻不同。",
    question: "在 20bb 和 30bb 的解，BTN 已經選擇 open 後，哪一次拿 A5s 接小盲的推會賺錢？",
    options: ["兩次都會","只有 20bb","只有 30bb","都不會"],
    answer: 1,
    feedback: "BTN 拿 A5s，20bb 接比蓋多 0.856bb，30bb 接比蓋少 0.724bb。換到小盲，這兩個深度拿 A5s 主動推都比平跟好。",
    sections: [
      {
        title: "從可以先推的那一邊開始看",
        paragraphs: [
          "20bb 時 BTN 開到 2bb，SB 拿 A5s 推有 0.901bb，跟注 0.834bb。30bb 時 BTN 開到 2.1bb，推有 0.717bb，跟注 0.621bb。小盲先推有機會直接收池。即使大盲也接，A5s 仍能看完五張公牌，省去沒位置打三人池的難題。",
          "換成 50bb，推 0.438bb 雖然還是正的，但跟注變成有 0.606bb。把中間加到 9.2bb 的 0.595bb 也算進來，這手最想用的選項才變得清楚。",
        ],
        chart: chart("SB 的 A5s，直接推減掉平跟（各列為 bb）", depths,
          d => gap("d" + d + "-BTN-SB-2","A5s","RAI","C"),"bb"),
      },
      {
        title: "換成 BTN 接推，就沒有棄牌率可賺",
        paragraphs: [
          "20bb 開到 2bb，被推只要再補 18bb 去爭 42bb，門檻 42.86%。30bb 開到 2.1bb，門檻變成 27.9 ÷ 62 = 45%。同時，小盲直接推的比例從 24.6% 降到 11.5%。BTN 需要更高的勝率，面對的範圍也變了。",
          "還有個細節，20bb 小盲面對 BTN 時，解裡沒有非全下 3b 的分支。到了 30bb 有一部分牌可以拿去加到 7.5bb。拿這兩個解比較，不能把所有差距都歸給籌碼深度。",
        ],
        chart: chart("BTN 已開池的 A5s，接 SB 全下減掉 fold（各列為 bb）", [20,30],
          d => gap("d" + d + "-BTN-SB-3jam","A5s","C","F"),"bb"),
      },
    ],
    rule: "主動推還能打蓋對手，接推只能靠攤牌。前者要找出能打蓋哪些牌，後者要算還得補多少、對上全下範圍有幾成勝率。",
    transfer: "如果 30bb 小盲只加到 7.5bb，BTN 的 A5s 也是蓋牌嗎？",
    resolution: "這條線有 77% 跟、23% 再推，兩個 EV 只差 0.01bb。跟注可以留位置看 Flop，再推又多了棄牌率，跟直接接全下的條件完全不同。",
  },
];
