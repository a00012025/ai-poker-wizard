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
    id: "utg-flat", title: "UTG open，我往後坐四個位置，多出來的牌去哪了？",
    tags: ["翻前","ChipEV","30bb","CO","跟注"],
    nodeIds: seats.map(seat => branch("UTG-" + seat, 2)),
    intro: "八人桌大家都有 30bb，UTG open 2.1bb，蓋到我。每次往後挪一格，前面多一個人蓋牌，UTG 開的範圍跟我要付的錢都不變",
    question: "從 UTG+1 移到 BTN，面對同一個 UTG，增加最多的是哪個動作？",
    options: ["直接跟注", "3b 到 6.3bb", "30bb all in"],
    answer: 0,
    feedback: "跟注從 4.3% 增加到 14.7%，小 3b 反而從 5.1% 降到 4.2%。原本想說越有位置越能加注，結果多出來的大部分都是想跟進去的牌。",
    sections: [
      {
        title: "拿 66 再走一遍",
        paragraphs: [
          "UTG+1 拿到 66，只有 36% 跟注。換成 LJ 已經接近八成，到 HJ 就全部跟進去了。這幾個位置如果都只有自己跟 UTG 進 Flop，明明都有位置，到底差在哪裡？",
          "在 UTG+1 我跟注以後還有六家。假設每家獨立有 5% 機會再加注，至少一家加注的機率是 1 − 0.95 的六次方，約 26.5%。同樣的假設放到 BTN，後面只剩兩家就不到 10%。這只是試算，還沒把有人也跟進來拿走我位置的情況放進去",
        ],
        chart: chart("UTG 開到 2.1bb，各位置直接跟注的比例", seats,
          seat => pct(branch("UTG-" + seat, 2), "C")),
      },
      {
        title: "輪到 CO，22 跟 66 都是想進去抽 set 嗎？",
        paragraphs: [
          "CO 的 22 有 65.5% 跟注，66 全跟。如果只是算 Flop 至少中一張自己要的點數，兩手一樣，都是 1 − 48/50 × 47/49 × 46/48，約 11.8%",
          "可是翻牌 542，66 有超對加卡順，22 是 set。換到 854，22 就幾乎只剩兩張 2 可以改善成 set，66 還有一對跟卡順。這種沒擊中 set 之後怎麼打的差異，只看中 set 的機率就完全漏掉了。解裡 CO 跟注 22 是 0bb，66 有 0.247bb",
        ],
        chart: chart("CO 跟注各口袋對相對於蓋掉的 EV", ["22","33","44","55","66"],
          hand => gap("d30-UTG-CO-2", hand, "C", "F"), "bb"),
      },
    ],
    rule: "面對前位 open 想跟注，先數後面還有幾家能 squeeze，再想沒中想要的牌時，這手能靠什麼拿下底池。",
    transfer: "如果我在 CO 跟注，UTG 能把我的 AA 都排掉嗎？",
    resolution: "這裡 CO 拿 AA 有 24.5% 跟注，約等於六組裡面留了 1.47 組。call 跟 3b 到 6.3bb 都是 11.944bb，把 AA 全部拿掉會低估這個範圍的上限。",
  },
  {
    id: "five-blocker", title: "同一桌的 A5s，怎麼一邊跟注一邊推 30bb？",
    tags: ["翻前","ChipEV","30bb","UTG","CO","4bet"],
    nodeIds: ["d30-UTG-CO-2","d30-UTG-CO-3","d30-UTG-CO-4jam"],
    intro: "UTG open 2.1bb，CO 3b 到 6.3bb，其他人蓋掉。這次把自己放到兩邊，分別拿 A5s 走一次",
    question: "誰拿 A5s 時，在自己這個決策點最常直接推出去？",
    options: ["CO 面對 open","UTG 面對小 3b","兩邊都是"],
    answer: 1,
    feedback: "CO 拿 A5s 對 open 全部跟注。假設 CO 用別的牌加到 6.3bb，輪到原本 UTG 的 A5s 卻全部推。兩手牌都有 A，光說有 blocker 還不夠。",
    sections: [
      {
        title: "我到底擋掉幾組？",
        paragraphs: [
          "拿 A♠5♠，AA 從六組變三組，AK 從十六組變十二組。這些是發牌前所有可能的組合。真正在 CO 的 3b 範圍裡要再乘上各自加注的比例，例如 AA 有 75.5% 會選 6.3bb，少掉的三組只相當於少了約 2.27 組會走這條線的 AA",
          "而且同時也會擋到 ATo，CO 這手有 51% 會加到 6.3bb。拿掉一張 A 也少三組 ATo，約 1.53 組。假設這些牌遇到推會蓋掉，我其實也擋到一部分很想讓他拿到的牌",
        ],
        chart: chart("CO 面對 UTG，拿到各手牌時 3b 到 6.3bb 的比例", ["AA","AKo","ATo","AQo","A5s"],
          hand => pct("d30-UTG-CO-2", "R6.3", hand)),
      },
      {
        title: "把跟注的選項也算進來",
        paragraphs: [
          "CO 推 30bb 的時候，桌上只有 4.6bb，還沒問過後面三家。UTG 再推只要多放 27.9bb，底池已經有 10.9bb，剩 CO 一個人。假設被跟就一定輸，前者要大家蓋 86.7%，後者需要 71.9%。A5s 當然還有勝率，這裡先把死錢的差別拉出來",
          "CO 的 A5s 直接推比跟少 0.160bb。UTG 卻是推比跟多 0.037bb。比較有趣的是 UTG 拿 AQo 也是擋 AA、AK，卻是全部跟注。AQo 跟進去還能壓制 CO 的 ATo，直接推就不見得留得住了",
        ],
        chart: chart("UTG 遇到 CO 小 3b，直接推減掉跟注", ["A5s","AQo","AKo","QQ","AA"],
          hand => gap("d30-UTG-CO-3", hand, "RAI", "C"), "bb"),
      },
    ],
    rule: "拿 A 當作再加注的理由前，分開數打光的牌跟會蓋掉的牌各少幾組，再回頭比較只跟注值多少。",
    transfer: "那我在 UTG 拿 ATo 也有一張 A，能拿來代替 A5s 嗎？",
    resolution: "ATo 在這條線全蓋。這個節點顯示的 fold 是 0.015，jam 是 −0.923，推相對蓋少了 0.938bb。不能把剛才的打法擴張到所有帶 A 的牌。",
  },
  {
    id: "jack-ten", title: "30bb 拿 JTs 在 BTN 推，會不會太誇張？",
    tags: ["翻前","ChipEV","30bb","BTN","3bet jam"],
    nodeIds: ["LJ","HJ","CO"].map(p => branch(p + "-BTN",2)),
    intro: "假設前面只有一家 open 2.1bb，蓋到我在 BTN 拿 JTs。這麼好打翻後的牌，一般會想跟著進去看 Flop。如果改成 3b 呢？",
    question: "開池的人從 LJ 往後移，在哪裡開始 JTs 推 30bb 的 EV 超過跟注？",
    options: ["LJ","HJ","CO","三個位置都沒有"],
    answer: 1,
    feedback: "LJ 開池時 jam 比跟注少了 0.025bb，換成 HJ 竟然多了 0.006bb，到 CO 則是多了 0.062bb。最有趣的是 HJ 那一格，解裡已經全部推了。",
    sections: [
      {
        title: "我會先把小 3b 一起拉出來",
        paragraphs: [
          "HJ open，JTs 跟注有 0.487bb，3b 到 6.3bb 剩 0.360bb，推有 0.493bb。這時候如果只覺得跟注跟推各有好處，想說取個中間值加到 6.3bb，反而剛好挑到最差的選項",
          "我猜直接推有一個好處。我拿兩張活牌，如果讓一些目前領先我的 A high 和 K high 蓋掉很開心，遇到跟注還是可以看到五張。加到 6.3bb 遇到反推就不一定能看到 Flop 了。要驗證這個解釋，還得分開看他面對兩個尺寸的範圍",
        ],
        chart: chart("BTN 的 JTs 對各位置，推 30bb 減掉跟注", ["LJ","HJ","CO"],
          seat => gap(branch(seat + "-BTN",2), "JTs","RAI","C"), "bb"),
      },
      {
        title: "那我拿到更好的牌，應該更想推？",
        paragraphs: [
          "對 HJ 的 AQo 跟、加到 6.3bb 跟推三個都是 1.895bb，TT 三個動作最多也只差 0.001bb。AA 卻是平跟和小 3b 都有 12.134bb，推只剩 9.894bb。原本很想打蓋的高張，換成 AA 反而希望對方多留一些",
          "而且如果兩個盲注拿到好牌，跟注這條線還有可能等到他們 squeeze。單看 HJ 會蓋掉多少範圍，沒有把這種情況算進去",
        ],
        chart: chart("HJ open，BTN 各手牌小 3b 減掉 jam", ["JTs","AQo","TT","AA"],
          hand => gap("d30-HJ-BTN-2",hand,"R6.3","RAI"), "bb"),
      },
    ],
    rule: "BTN 想把一手平常會跟的牌改成 3b，分三欄比 flat、小 3b 跟 jam。不要因為兩端都能選，就把中間的尺寸當成折衷。",
    transfer: "假設 HJ 開得偏緊，還需要花很多心力執行 JTs 純推嗎？",
    resolution: "原本只差 0.006bb，換成 LJ 的整組對抗已經反過來。這是對範圍敏感的線索，但把 HJ 鎖成比較緊重新求解，才知道要調多少。",
  },
  {
    id: "small-blind-reraise", title: "一樣是 LJ open，拿 AQo 在 BTN 跟 SB 怎麼差這麼多？",
    tags: ["翻前","ChipEV","30bb","LJ","SB","3bet"],
    nodeIds: ["d30-LJ-BTN-2","d30-LJ-SB-2","d30-LJ-BTN-3","d30-LJ-SB-3"],
    intro: "30bb LJ open 2.1bb，我在 BTN 要花 2.1bb 跟注，換到 SB 只要再補 1.6bb，而且後面還少一個人",
    question: "拿 AQo 的時候，哪個位置反而很少平跟？",
    options: ["BTN","SB","兩邊都幾乎不跟"],
    answer: 1,
    feedback: "BTN 有 84% flat，SB 竟然全部加注，其中 94.8% 直接推。可是如果打算記成「在 SB 拿 AQo 一定要推」，還有個細節要先看。",
    sections: [
      {
        title: "只看頻率會以為要推得很精準",
        paragraphs: [
          "SB 跟注 1.789bb，加到 7.5bb 跟推都是 2.251bb，差的是平跟這個選項，足足差了 0.462bb。反過來 BTN 的 AQo 跟注 1.579bb，加到 6.3bb 和推都是 1.578bb",
          "SB 跟注，BB 只要再補 1.1bb 就能進來看總共 7.3bb 的底池。假設他也跟進來，Flop 我第一個講，中了 A 或 Q 還不錯，但沒中時要對兩家把 A high 帶去攤牌就麻煩很多。這是我會想減少跟注的一個原因",
        ],
        chart: chart("SB 面對 LJ，各手牌加到 7.5bb 比跟注多多少", ["AQo","TT","JTs","AA"],
          hand => gap("d30-LJ-SB-2",hand,"R7.5","C"), "bb"),
      },
      {
        title: "如果我是 LJ，遇到小 3b 反而更想跟哪一家？",
        paragraphs: [
          "遇到 BTN 加到 6.3bb，補 4.2bb 去分 15.1bb，約 27.8%。遇到 SB 加到 7.5bb，補 5.4bb 分 17bb，約 31.8%。對 SB 我有位置，但要多付的價格跟要面對的牌也都變了",
          "LJ 對 BTN 小 3b 還會跟 53.7%，對 SB 只剩 34.4%。有趣的是抽出 AA，對 SB 卻是全部跟，跟注比推多 1.5bb。原本拿邊界牌很不想付的價錢，拿 AA 反而希望讓對方在不到 1.4 的 SPR 繼續下注。SPR 就是有效後手除以底池，這裡是 22.5 ÷ 17",
        ],
        chart: chart("LJ 面對小 3b，跟注比例", ["BTN","SB"], seat =>
          pct(branch("LJ-" + seat, 3),"C")),
      },
    ],
    rule: "從 BTN 換到 SB，重新算補多少、BB 跟進來的價格、翻後誰先講，再選 flat、3b 或 jam。",
    transfer: "面對 LJ，SB 的 JTs 也跟 AQo 一樣，平跟會少賺很多嗎？",
    resolution: "JTs 雖然全部推，但 jam 0.446bb，跟注 0.445bb。這手真正掉下去的是 3b 到 7.5bb，只剩 0.286bb。",
  },
  {
    id: "four-small", title: "50bb 面對 4b 到 16bb，AA 還要再推嗎？",
    tags: ["翻前","ChipEV","50bb","HJ","BTN","4bet"],
    nodeIds: ["d50-HJ-BTN-2","d50-HJ-BTN-3","d50-HJ-BTN-4","d50-UTG-CO-4"],
    intro: "大家都有 50bb，HJ open 2.3bb，BTN 3b 到 6.9bb，兩個盲注都蓋，HJ 又 4b 到 16bb。這時在 BTN 拿 AA、TT、AKo",
    question: "把跟注改成直接 5b jam，哪一手少賺最多？",
    options: ["TT","AKo","AA"],
    answer: 2,
    feedback: "AA 推有 35.153bb，只跟卻有 36.421bb，差 1.268bb。TT 兩個動作只差 0.008bb，AKo 反而推多了 0.527bb。",
    sections: [
      {
        title: "剩 34bb，還需要擔心打不完嗎？",
        paragraphs: [
          "BTN 只要再補 9.1bb，進 Flop 底池有 34.5bb，後手 34bb，SPR 已經不到 1。就算現在不推，翻牌也只差一個底池就可以打完。AA 可以先讓對方留下可能蓋給 5b 的牌，代價是多給他機會看三張",
          "我又回頭看 HJ 的選擇，整體有 11% 4b 到 16bb，7.2% 直接推。拿 AA 全部放在 16bb，AKo 卻有 90.5% 直接推。所以這裡不能把所有願意打光的牌都算進 HJ 這個小 4b 裡",
        ],
        chart: chart("BTN 對 16bb，5b jam 減掉跟注", ["AA","TT","AKo","A5s","JTs"],
          hand => gap("d50-HJ-BTN-4",hand,"RAI","C"), "bb"),
      },
      {
        title: "看到 66 純跟，要先問前面它怎麼進來的",
        paragraphs: [
          "打開 BTN 面對 4b 的解，66 竟然全部 call。仔細看上一個節點，BTN 的 66 面對 open 只有約 6.5% 加到 6.9bb，六組加起來走到這裡的權重只剩約 0.4 組。反而 AA 六組全都在",
          "如果把這兩格都當作六組，會大幅高估 BTN 在低牌面的 set 密度。後面研究 4b pot 的 Flop 時，要先把每手牌前面經過的頻率乘回來",
        ],
        chart: chart("BTN 走到面對 4b 時，各牌型剩下的組合權重", ["66","TT","AA","A5s","AKo"],
          hand => duels["d50-HJ-BTN-4"].hands[hand].reach, " 組"),
      },
    ],
    rule: "遇到非全下 4b 先算跟完的 SPR，再看哪些牌已經從直接推的分支離開、哪些牌還能留在小 4b。",
    transfer: "尺寸跟深度都一樣，換成 UTG 對 CO，CO 的 TT 也有將近八成會再推嗎？",
    resolution: "面對 UTG 的 16bb，CO 拿 TT 變成全部跟注，推比跟少 0.345bb。賠率相同，前面兩個位置篩過的範圍不一樣。",
  },
  {
    id: "hijack-three", title: "我在 HJ 開了 ATo，BTN 跟、加到 6.3bb 跟推各代表什麼？",
    tags: ["翻前","ChipEV","30bb","HJ","BTN","3bet"],
    nodeIds: ["d30-HJ-BTN-2","d30-HJ-BTN-3","d30-HJ-BTN-3jam"],
    intro: "30bb HJ open 2.1bb，CO fold，輪到 BTN。我試著把他最可能拿的幾手牌分到三條不同的行動線，再回來看自己的 ATo",
    question: "假設兩個盲注都蓋掉，HJ 拿 ATo 如何回應 BTN 的 6.3bb 跟 30bb？",
    options: ["兩種都蓋","兩種都跟","6.3bb 跟，30bb 蓋","6.3bb 推，30bb 蓋"],
    answer: 2,
    feedback: "對 6.3bb 全跟，對直接推卻全蓋。想知道是因為價格不同還是範圍不同，我會把對方怎麼選牌也放進來。",
    sections: [
      {
        title: "他如果只跟進來，能不能先把 AA 排掉？",
        paragraphs: [
          "BTN 有 19.6% flat，約 3.1% 加到 6.3bb，直接推也有 3%。只看後面兩個頻率差不多，但拿到 AA，他有 58% 只跟、42% 小 3b，完全不直接推。AKo 則是 85.8% 直接推，剩下小 3b，完全不 flat",
          "我拿著 ATo，AA 剩三組，AKo 剩九組。放回 BTN 的分配，flat 這條線還有約 1.74 組 AA，卻沒有 AKo。所以兩個盲注蓋掉，我在 6.7bb 的底池先講，看到 A 高面至少知道這兩手不能一起排掉。其他 Ax 還是要另外算",
          "換成被加到 6.3bb，補 4.2bb 去分 15.1bb。ATo 跟注相對蓋掉多 0.298bb，再推卻比蓋掉少 0.468bb。能跟不代表有理由把它變成 4b bluff",
        ],
        chart: chart("HJ 面對 6.3bb，跟注相對於 fold", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3", hand,"C","F"), "bb"),
      },
      {
        title: "直接推到我，同一手 ATo 又不行了",
        paragraphs: [
          "這次要補 27.9bb 去分 62.5bb，至少要 44.64% equity。雖然剛才數過的三組 AA 都不在這條線，但九組 AKo 按 85.8% 加權，光這手就有約 7.72 組壓制我的牌，還沒算進 AQo",
          "比較有趣的是 66 對小 3b 跟，對直接推竟然也跟。對上 AK 兩高張，小對子現在是領先的，ATo 卻連中 A 都還是落後。解裡 66 接推只多 0.118bb，換算成勝率比打平多 0.118 ÷ 62.5，大概 0.19 個百分點。遇到實戰範圍比這裡緊的人就值得重算",
        ],
        chart: chart("HJ 面對 30bb，跟注相對於 fold", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3jam", hand,"C","F"), "bb"),
      },
    ],
    rule: "被後位 3b，先把會直接推的牌從小 3b 拿掉。只跟注的範圍也要單獨留一份，尤其是會慢打的強牌。",
    transfer: "如果 HJ 換成 A5s，對方加到 6.3bb 跟直接推又怎麼辦？",
    resolution: "對小 3b 有 90.2% 會反推，和只跟相比差 0.003bb。對方先推時卻全蓋，接下來比蓋掉少 2.489bb。先推有機會讓對方蓋牌，跟全下就沒有了。",
  },
  {
    id: "different-shoves", title: "同樣被推 30bb，AQo 從難接到完全不用想？",
    tags: ["翻前","ChipEV","30bb","UTG","LJ","3bet jam"],
    nodeIds: ["UTG-CO","LJ-BTN","LJ-SB"].flatMap(pair => [2,3,"3jam"].map(level => branch(pair,level))),
    intro: "UTG 開池遇到 CO、LJ 開池遇到 BTN 或 SB。三手我都開 2.1bb 拿 AQo，對方直接推 30bb，其他人都蓋掉",
    question: "哪個位置推進來，我跟注比蓋牌多賺最多？",
    options: ["UTG 對 CO","LJ 對 BTN","LJ 對 SB"],
    answer: 2,
    feedback: "LJ 對 SB 接比蓋多 3.894bb，對 BTN 幾乎打平。換到 UTG 遇到 CO，接反而少了 1.612bb。",
    sections: [
      {
        title: "先把價格的影響算出來",
        paragraphs: [
          "對 CO 和 BTN，我都補 27.9bb 去分 62.5bb，需要 44.64%。對小盲還要扣掉原本多算進去的 0.5bb，27.9 ÷ 62 = 45%。也就是對 SB 價格還比較差，怎麼會變成最好接？",
          "回去看 AQo 跟注相對蓋掉的差距，除以總底池再加回打平門檻，可以估算解裡的攤牌權益。對 CO 約 42.1%，對 BTN 約 44.6%，對 SB 則到了 51.3%。這裡我先把後兩組放一起，因為開池的人都是 LJ",
        ],
        chart: chart("開池者拿 AQo 接 3b jam 減掉蓋牌", ["UTG-CO","LJ-BTN","LJ-SB"],
          pair => gap(branch(pair,"3jam"),"AQo","C","F"), "bb"),
      },
      {
        title: "換到小盲，哪些牌會不想跟注？",
        paragraphs: [
          "面對 LJ，BTN 拿 JTs 全部跟注，小盲卻全部直接推。AQo 在 BTN 只有 12% 直接推，到小盲變成 94.8%。如果我自己拿 AQo，JTs 是我領先的四組牌，對方的 AQo 則常會平分底池。這兩種牌放進來，會讓我沒那麼怕他都是 AK 跟大對子",
          "另一個極端是 UTG 遇到 CO，CO 直接推只占整個範圍約 0.3%。他的 JTs、AQo 都不在這條線，TT 跟 AKo 卻各有 12%、15% 推出來。前面那個好接的印象到這裡就要先收起來",
        ],
        chart: chart("面對 LJ 時 JTs 採取 jam 的頻率", ["BTN","SB"],
          defender => pct(branch("LJ-" + defender, 2), "RAI", "JTs")),
      },
    ],
    rule: "遇到 30bb 的直接推，先問同一個人有哪些兩高張或同花連張會改成平跟，再決定自己的 AQo 還有沒有足夠 equity。",
    transfer: "如果三家都只做小 3b，拿 AQo 也要照這個順序蓋掉、跟注、打光嗎？",
    resolution: "UTG 對 CO 的 6.3bb 全跟。LJ 對 BTN 的 6.3bb 約六成跟、四成推。LJ 對 SB 的 7.5bb 全推，推比跟只多 0.05bb。對應的範圍跟價格都換了，第一手已經不用蓋。",
  },
  {
    id: "facing-four", title: "我 3b 之後被推了，還差幾成勝率能接？",
    tags: ["翻前","ChipEV","30bb","4bet jam"],
    nodeIds: confrontations.flatMap(pair => [2,3,"4jam"].map(level => branch(pair,level))),
    intro: "大家都是 30bb，前面有人開到 2.1bb。我在 CO、BTN 會 3b 到 6.3bb，換到 SB 則是 7.5bb。剩下的人蓋掉，開池的人推回來",
    question: "這三手我都拿 AQo。哪一手最接近跟注和棄牌打平？",
    options: ["CO 對 UTG","BTN 對 HJ","SB 對 LJ"],
    answer: 0,
    feedback: "CO 面對 UTG 的推，AQo 跟注比蓋掉少 0.009bb。另外兩手分別多 3.300bb 和 4.237bb。",
    sections: [
      {
        title: "現在決定的只有剩下的錢",
        paragraphs: [
          "3b 到 6.3bb 之後，面對 30bb 還要再補 23.7bb。打完兩個人各放 30bb，兩個盲注加 ante 另外 2.5bb，所以 23.7 ÷ 62.5 = 37.92%。剛才投入的 6.3bb 已經在底池裡了",
          "換成 SB 已經投入 7.5bb，再補 22.5bb 就好。底池也少半個盲，22.5 ÷ 62 ≈ 36.3%。如果我在做 3b 之前就先算一次，至少不會等到對方推回來才發現自己很難蓋",
        ],
        chart: chart("原開池者在左，3b 玩家面對 4b jam 所需 equity", confrontations, potOdds),
      },
      {
        title: "同樣的門檻，為什麼 AQo 差這麼多？",
        paragraphs: [
          "UTG 跟 HJ 反推的整體頻率是 18.8% 跟 19.3%，看起來幾乎一樣。可是這是各自在已經開池、又遇到指定位置 3b 之後的比例。HJ 原本開的牌就更多，兩個百分比不能直接拿來當成起手範圍",
          "例如對 CO，UTG 自己的 AQo 全跟。對 BTN，HJ 拿 AQo 卻有 82.2% 反推。我的 AQo 可以跟對方的 AQo 平分很多底池，跟 AK 打就常被壓制。這只能解釋一部分，還要把其他對子、Ax 和花色組合一起放進來才算得準",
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
    intro: "把 UTG 到 CO 五個位置開池、蓋到 BTN 的解排在一起。每個位置看 20、30、50bb，剛好十五種情況。我最想知道剩幾個盲注開始，加注的方式會整個不一樣",
    question: "CO open，BTN 對 20bb 和 50bb 哪個深度做的 3b 比較多？含全下",
    options: ["20bb 多一點","50bb 多一倍以上","20bb 幾乎都只有平跟"],
    answer: 0,
    feedback: "20bb 約 12.2%，50bb 約 10.4%。20bb 的 CO 對 BTN 這個節點沒有小 3b 選項，所有加注都是推。這裡不能解讀成 solver 比完兩種尺寸只挑了全下。",
    sections: [
      {
        title: "把還有後手的加注單獨拉出來",
        paragraphs: [
          "50bb CO 開 2.3bb，BTN 有 10.4% 的牌會加到 6.9bb，換到 UTG 開池卻只剩 5.4%。像 AKo，對 UTG 約 46% 做小 3b，剩下跟注。對 CO 就全部小 3b",
          "我覺得比較好理解的方法是算對方跟注以後還有多少空間。50bb 跟到 6.9bb，兩個盲注都蓋，剩 43.1bb 看 16.3bb 的底池，SPR 約 2.64。20bb CO 開到 2bb，假設 BTN 加到 4.5bb 被跟，後手 15.5bb 對 11.5bb，SPR 只剩 1.35。這個尺寸不在 20bb 這個節點的選項裡，先用來想像一下後面能打幾條街",
        ],
        chart: chart("BTN 小 3b 比例，左側為開池位置及 bb（省略未提供小 3b 的節點）", buttonSpots.filter(spot => nonJam(spot)), spot =>
          pct(buttonNode(spot), nonJam(spot).code)),
      },
      {
        title: "再把直接推放回來",
        paragraphs: [
          "20bb 拿 AQo，五個位置開池全都推，換成 30bb 對 UTG 跟 UTG+1 卻都不推。從 LJ、HJ 到 CO 才開始有 12%、57.8%、84% 的直接推。到了 50bb 對 CO 反而接近 99% 跟注",
          "所以這十五個情況我會分兩步想。先看我到底能不能打蓋足夠多的牌，再想這手跟進去值多少。多了 30bb 可以打翻後，拿位置跟注的價值也會變。這幾組解連 open 都從 2、2.1 到 2.3bb，不是固定尺寸只改碼量的實驗",
        ],
        chart: chart("十五組中 BTN 直接 jam 的比例", buttonSpots, spot => pct(buttonNode(spot),"RAI")),
      },
    ],
    rule: "研究後位的防守，先把 3b 拆成非全下跟全下，再看同一手牌怎麼在 flat 和這兩個動作間移動。",
    transfer: "那看到 20bb HJ 開得比 UTG 寬，BTN 一定會多平跟嗎？",
    resolution: "平跟反而從 12% 變成 8.3%，直接推從 5.6% 到 10.3%。多出來願意玩的牌不必全都拿去跟，原本會跟的牌也可能搬去推，例如 JTs。",
  },
  {
    id: "ace-depth", title: "20bb 我能拿 A5s 推他，也能拿 A5s 接他嗎？",
    tags: ["翻前","ChipEV","20bb","30bb","50bb","SB","BTN"],
    nodeIds: ["d20-BTN-SB-2","d20-BTN-SB-3jam","d30-BTN-SB-2","d30-BTN-SB-3",
      "d30-BTN-SB-3jam","d50-BTN-SB-2"],
    intro: "先坐小盲，BTN open，我拿 A5s。再換到 BTN，一樣拿 A5s，這次變成小盲推我。假設 BB 都蓋掉，兩邊還能用同一個深度的印象去記嗎？",
    question: "在 20bb 和 30bb 的解，BTN 已經選擇 open 後，哪一次拿 A5s 接小盲的推會賺錢？",
    options: ["兩次都會","只有 20bb","只有 30bb","都不會"],
    answer: 1,
    feedback: "20bb 接多了 0.856bb，30bb 接比蓋少了 0.724bb。可是我自己在 SB，這兩個深度的 A5s 直接推都比跟注好。",
    sections: [
      {
        title: "從可以先推的那一邊開始看",
        paragraphs: [
          "20bb BTN 開 2bb，SB 拿 A5s 推有 0.901bb，跟注 0.834bb。30bb 面對 2.1bb，推 0.717bb，跟注 0.621bb。這兩個深度我都能靠直接推打蓋一部分牌，也不用擔心 BB 跟著進來打三人底池時自己沒位置",
          "換成 50bb，推 0.438bb 雖然還是正的，但跟注變成有 0.606bb。把中間加到 9.2bb 的 0.595bb 也算進來，這手最想用的選項才變得清楚",
        ],
        chart: chart("SB 的 A5s，直接推減掉平跟（各列為 bb）", depths,
          d => gap("d" + d + "-BTN-SB-2","A5s","RAI","C"),"bb"),
      },
      {
        title: "被推以後我能打蓋幾組？一組都沒有",
        paragraphs: [
          "20bb 開到 2bb，被推只要再補 18bb 去分 42bb，門檻 42.86%。30bb 開到 2.1bb，變成 27.9 ÷ 62 = 45%。還有一個差別是小盲直接推從 24.6% 掉到 11.5%，我需要更高的勝率，面對的範圍也換了",
          "還有個細節，20bb 小盲面對 BTN 時，解裡沒有非全下 3b 的分支。到了 30bb 有一部分牌可以拿去加到 7.5bb。拿這兩個解比較，不能把所有差距都歸給籌碼深度",
        ],
        chart: chart("BTN 已開池的 A5s，接 SB 全下減掉 fold（各列為 bb）", [20,30],
          d => gap("d" + d + "-BTN-SB-3jam","A5s","C","F"),"bb"),
      },
    ],
    rule: "把先推和接推分開記。先推要看能打蓋誰，接推則要看已經推進來的範圍跟還要補多少。",
    transfer: "如果 30bb 小盲只加到 7.5bb，BTN 的 A5s 也是蓋牌嗎？",
    resolution: "這條線有 77% 跟、23% 再推，兩個 EV 只差 0.01bb。跟注可以留位置看 Flop，再推又多了棄牌率，跟直接接全下的條件完全不同。",
  },
];
