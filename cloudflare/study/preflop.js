import nodes from "./nodes.json" with {type: "json"};
import {pct} from "./frequency.js";

const seats = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN"];
const firstIn = [...seats, "SB"];
const covered = seats.filter(seat => seat !== "HJ"); // BB 34bb, HJ 38bb in the matched bounty comparison.
const raises = a => a.jam || a.code.startsWith("R");
const plays = a => a.code !== "F";
const jams = a => a.jam;


function chart(label, items, value, unit = "%") {
  return {label, unit, rows: items.map(item => [item, value(item)])};
}

export const preflop = [
  {
    id: "first-in", title: "前面都蓋了，開池前還要過幾家？",
    tags: ["翻前", "ChipEV", "30bb", "開池"],
    nodeIds: firstIn.map(seat => "c30-" + seat),
    intro: "八人等碼 30bb。前面都沒人進池，同一手牌在 UTG 要蓋，到了 BTN 卻能開。少了五家對手，究竟差多少？",
    question: "先看後面的人數怎麼影響開池頻率。UTG、BTN、SB 哪兩個位置比較適合放在一起比？",
    options: ["UTG 跟 SB，後面差最多人", "UTG 跟 BTN，兩個位置都還沒下盲注", "BTN 跟 SB，兩個位置相鄰"],
    answer: 1,
    feedback: "SB 已經放了半個盲注，可以再補半個，而且被 BB 跟注之後翻後都要先講。把 SB 放進來會同時改掉好幾個條件。",
    sections: [
      {
        title: "先不看底牌，光靠大家蓋牌夠不夠？",
        paragraphs: [
          "假設身後每家都有 20% 的機會跟注或加注，彼此的決定互相獨立。只要有一家繼續，開池者就輸掉投入的籌碼。UTG 要連過七家，偷到盲注的機率是 0.8 的 7 次方，約 21%。BTN 只要過兩家，機率就提高到 64%。",
          "投入 2bb 去偷 2.5bb，需要 2 ÷ 4.5 ≈ 44% 的成功率才打平。光是少過幾家，一手完全沒有攤牌價值的牌就能從虧錢變成賺錢。實戰還得考慮 BB 會看誰開池調整防守，而且被跟注後還是有機會贏。",
        ],
        chart: chart("輪到各位置時，主動加注的比例（含 jam）", firstIn, seat => pct("c30-" + seat, raises)),
      },
      {
        title: "位置還會影響被跟注之後的價值",
        paragraphs: [
          `實際解中，UTG 加注 ${pct("c30-UTG", raises)}%，BTN 加注 ${pct("c30-BTN", raises)}%。UTG 開池被 BTN 跟注，翻後得先行動。BTN 開池被任一盲位跟注，翻後都能最後行動。前面的試算只看直接偷盲的收益，還沒計入這個位置優勢。`,
          "SB 只剩一家要過，為什麼加注頻率沒有跟著衝高？小盲還能補半個盲注。要比較兩個位置有多少牌願意進池，SB 得把 limp 和 raise 加起來看。接著再拆開，哪些牌願意便宜看翻牌，哪些牌值得先把底池做大？",
        ],
      },
    ],
    rule: "復盤未開池的牌局，先數後面還有幾家，哪些人跟注會讓你翻後沒位置，再找出剛好在開與蓋交界的牌。",
    transfer: "如果前面都蓋到 SB，還能拿 2 ÷ 4.5 當作加到 2bb 的打平棄牌率嗎？",
    resolution: "SB 已經下了 0.5bb，跟直接蓋牌比，只要再投入 1.5bb。沿用底池 2.5bb、遇到跟注或加注就放棄的假設，門檻是 1.5 ÷ 4 = 37.5%。但還得跟 limp 的 EV 比才知道值不值得加。",
  },
  {
    id: "defend", title: "大盲拿到一樣的賠率，為什麼還要看誰 open？",
    tags: ["翻前", "ChipEV", "30bb", "BB 防守"],
    nodeIds: seats.map(seat => "c30-BB-" + seat),
    intro: "八人等碼 30bb，一家開池，其他人都蓋到 BB。只要開池尺寸相同，跟注的價格就一樣。可是同樣拿 Q9o 中頂對，對手有哪些更差的 Q 願意付錢？",
    question: "假設 UTG 和 BTN 都開到 2bb，輪到 BB。換開池位置，哪件事一定維持不變？",
    options: ["補 1bb 會拿到的底池賠率", "同一手牌對上開池範圍的 equity", "翻後過牌到對方，他繼續下注的頻率"],
    answer: 0,
    feedback: "其他人都蓋掉、盲注和 ante 一樣，底池裡的錢就一樣。對方用哪些牌放進這 2bb 才是差別。",
    sections: [
      {
        title: "勝率超過 18%，大盲就可以跟嗎？",
        paragraphs: [
          "八人桌 ante 合計 1bb 的情況，SB 0.5、BB 1、open 2，再補 1，總共 5.5bb。如果後面三條街都 check 到攤牌，1 ÷ 5.5 大概只需要 18.2% equity。",
          "假設這手牌有 30% equity，直接攤牌平均能分到 5.5 × 30% = 1.65bb。翻後碰到下注，有時還領先就得蓋，有時落後又多付了一槍。假如扣掉後續投入，最後只拿回上述金額的 60%，也就是 0.99bb，那現在花 1bb 跟注已經虧了。",
        ],
        chart: chart("各位置開池，BB 繼續玩的比例（call + 3b）", seats, seat => pct("c30-BB-" + seat, plays)),
      },
      {
        title: "把 BTN 多開的牌放回範圍裡",
        paragraphs: [
          `這組解實際開 2.1bb，BB 要補 1.1bb 去分 5.7bb，門檻約 19.3%。面對 UTG 繼續 ${pct("c30-BB-UTG", plays)}%，面對 BTN 則是 ${pct("c30-BB-BTN", plays)}%。對照上篇的開池範圍，挑一張讓 BB 中對的牌，看看 BTN 多開的那些牌裡，有幾手願意多付一條街？`,
          "例如 BB 拿 Q9o，翻牌 Q62。假如 BTN 有開 Q8、Q7，兩家都中頂對，BB 的 9 踢腳還領先。換成只開 AQ、KQ 這類強 Q 的對手，輪到 BB 被壓制。要估這個差距，得看每手 Qx 開幾成、中對後又願意付幾條街。",
        ],
      },
    ],
    rule: "BB 防守先算還要補多少，再挑一張能中對的牌，列出對手範圍裡哪些組合會付錢、哪些組合會壓制你。",
    transfer: "如果 BTN 改開 2.5bb，其他條件都一樣，還只需要 18.2% 嗎？",
    resolution: "要補 1.5bb 去分 6.5bb，直接攤牌的門檻變 23.1%。開得更大還可能改變他的範圍，原本的 BB 跟注表不能整張搬過來。",
  },
  {
    id: "queen-nine", title: "Q9o 往後移一格，從全蓋變全開",
    tags: ["翻前", "ChipEV", "30bb", "開池"],
    nodeIds: ["c30-HJ", "c30-CO", "c30-BTN"],
    intro: "HJ 拿 Q9o 要蓋掉，CO 卻每次都 open。假如在 HJ 開了，或在 CO 蓋了，兩種錯誤的代價一樣嗎？",
    question: "在 HJ、CO、BTN 三個位置各一次拿 Q9o，都做跟解相反的決定，哪一次損失最多？",
    options: ["HJ 開了", "CO 蓋了", "BTN 蓋了", "都是純策略，損失一樣"],
    answer: 2,
    feedback: "HJ 開錯只差 0.002bb，CO 蓋錯差 0.018bb，BTN 蓋錯卻差了 0.194bb。列到小數第三位是為了看出差距。接近零的 EV 還可能受求解精度影響。",
    sections: [
      {
        title: "哪一手最值得花時間去改？",
        paragraphs: [
          "看到 HJ 純蓋，容易以為開了會虧很多。其實從 HJ 移到 CO，加注的 EV 只增加 0.02bb，策略就從全蓋變全開。再往後到 BTN，EV 多了 0.176bb，策略反而完全沒變。",
          "三個位置的蓋牌 EV 都是 0。先只比較開和蓋。只要開池 EV 從略低於 0 變成略高於 0，最佳行動就會翻轉。只看開池頻率，看不出這手牌離打平有多遠。",
        ],
        chart: chart("Q9o 加到 2.1bb 相對 fold 的 EV", ["HJ","CO","BTN"],
          seat => ev("c30-" + seat,"Q9o","R2.1"), "bb"),
      },
      {
        title: "那 CO 跟 BTN 都是純開，差別在哪？",
        paragraphs: [
          "CO 開池後，BTN 可以跟注或 3b，而且翻後有位置。換成 BTN 開池，兩個盲注就算跟進來，翻後也都要先行動。後面的人數、翻後位置和對手的防守範圍一起變了，單靠這兩個解沒辦法把 0.176bb 拆給各個因素。",
          "假設桌上幾個人特別常 3b，合計讓 open 少賺 0.03bb，CO 的 Q9o 就剩 −0.012bb，BTN 還有 0.164bb。要根據桌況調整，先檢查 CO 這手。0.03bb 是假設值，實際影響還要看對手多拿哪些牌 3b。",
        ],
      },
    ],
    rule: "練習時記下選錯動作少了多少 EV。優先修正 BTN 錯蓋這類有明顯差距的牌，接近打平的留著研究敏感度。",
    transfer: "CO 的 Q9o 有正 EV，那改推 30bb 至少也應該能賺一點吧？",
    resolution: "這裡 jam 是 −1.064bb。從小開換成推，風險和被跟注時面對的牌都變了，不能沿用原本的 +0.018bb。",
  },
  {
    id: "short-button", title: "BTN 剩 10bb，AA 也要直接推嗎？",
    tags: ["翻前", "ChipEV", "10bb", "短碼"],
    nodeIds: ["c10-BTN","c20-BTN","c30-BTN","c50-BTN"],
    intro: "前面都蓋到 BTN，兩個盲注也各有 10bb。把 66、JTs、AA 三手牌放在一起看，哪一手最值得放棄小開、直接打光？",
    question: "BTN 採 no limp。從開到 2bb 改成 jam，哪一手增加的 EV 最多？",
    options: ["66", "AA", "JTs"],
    answer: 0,
    feedback: "66 直接推有 1.607bb，加到 2bb 有 1.593bb，只差 0.014bb 就是純推。AA 跟 JTs 則是兩個打法在這個精度下都打平。",
    sections: [
      {
        title: "兩個盲注都蓋，對哪一手最有利？",
        paragraphs: [
          "不管 BTN 拿 AA 還是 66，兩家都蓋就收下 2.5bb。差別在於，66 能讓 K8o 蓋掉，就省去被兩張高牌反超的風險。AA 卻有機會靠小開讓 K8o 進來中一張 K，甚至誘使盲位直接推回來。",
          "小開也有代價。BB 只要補 1bb 就能看翻牌，兩個盲注也可能都跟。這組 AA 小開和推的 EV 都是 5.327bb，solver 用 35.5% 小開，其餘直接推。整體 BTN 只有 1.4% 的牌開到 2bb，遇到這個罕見的尺寸，別忘了裡面還有 AA。",
        ],
        chart: chart("直接 jam 減掉開到 2bb 的 EV", ["66","JTs","AA"],
          hand => delta("c10-BTN",hand,"RAI","R2"), "bb"),
      },
      {
        title: "同一個 BTN，為什麼不能一路照推到 20bb？",
        paragraphs: [
          "10bb 拿 66 直接推有 1.607bb，到了 20bb jam 還有 1.336bb，好像也能推。但回去看只開到 2bb 卻有 1.510bb，多了 0.174bb。把後面兩家打蓋都只贏一樣的錢，被接的時候卻要放進去兩倍的籌碼。",
          "先假設被跟就輸。推 20bb 搶 2.5bb，需要兩家都蓋的機率達到 20 ÷ 22.5 ≈ 88.9% 才打平。推 10bb 則是 10 ÷ 12.5 = 80%。這是用來比較風險的簡化算法。要算 66 實際需要多少棄牌率，還得把被接時的攤牌勝率放回去。",
        ],
        chart: chart("BTN 第一個進來，直接 jam 的比例（各列為 bb）", [10,20,30,50],
          depth => pct("c" + depth + "-BTN", jams)),
      },
    ],
    rule: "短碼先比較小開和直接推的 EV，再看兩類牌的差別。中對能打蓋多少高張？大口袋對小開能多留住哪些願意付錢的牌？",
    transfer: "如果某手牌開到 2bb 跟 jam 的 EV 相同，代表整個範圍都能隨便選一個動作嗎？",
    resolution: "只代表目前對手策略下這手牌兩個動作很接近。把整個小開範圍都搬去 jam，對手面對的範圍也會變，原本的 EV 就未必成立。",
  },
  {
    id: "six-six", title: "BB 拿 66，前面開池的人換成 BTN 會差多少？",
    tags: ["翻前", "ChipEV", "30bb", "3bet"],
    nodeIds: seats.map(seat => "c30-BB-" + seat),
    intro: "八人等碼 30bb，一家開到 2.1bb，其他人蓋到 BB。拿 66 跟進去，翻牌很常出現比 6 大的牌。那乾脆翻前直接推，碰到誰開池都適用嗎？",
    question: "對上 UTG 和 BTN，哪個位置讓 66 直接推的 EV 高過 call？",
    options: ["只有 UTG", "兩邊都是", "只有 BTN"],
    answer: 2,
    feedback: "對 UTG 推比跟少了 0.299bb，對 BTN 反而多 0.822bb。翻牌會有高張的問題兩邊都有，這點解釋不了差異。",
    sections: [
      {
        title: "推 66 最希望打蓋哪些牌？",
        paragraphs: [
          "先把對手的牌分成三類。對手拿 55 接推，66 還是大幅領先。KQ 有兩張高牌，讓它蓋掉就能直接收池。最希望打蓋的是已經領先 66 的 77 以上口袋對，但這些牌遇到推真的會蓋嗎？",
          "UTG 開 19%，BTN 開 48.8%。假設兩家都會開 77 以上的口袋對，同樣 48 組大對子，在 19% 的範圍裡占比就高得多。這只是開池當下的粗估，還沒考慮底牌阻擋，也沒扣掉遇到 jam 會蓋掉的牌。",
        ],
        chart: chart("BB 拿 66 對各位置，jam 減掉 call", seats, seat => delta("c30-BB-" + seat,"66","RAI","C"), "bb"),
      },
      {
        title: "既然推比跟多這麼多，打小一點呢？",
        paragraphs: [
          "有趣的是，對上 HJ，跟注、加到 8.2bb、直接推三個動作竟然都是 1.305bb。換一個開池位置就把 66 移到了三種打法交界的地方。",
          "BB 對 BTN 加到 8.2bb 的 EV 有 2.249bb，跟直接推的 2.367bb 只差 0.118bb。前面看到推比跟多 0.822bb，其中大部分只要從跟注改成小 3b，就已經拿到了。",
          "換成 AA，再問哪些牌願意跟小 3b，卻會對 all in 蓋掉。面對 BTN，AA 加到 8.2bb 有 10.476bb，直接推只剩 9.168bb。這也解釋了為什麼大盲的 jam range 不能從最強的牌一路往下排。",
        ],
      },
    ],
    rule: "BB 拿中對考慮 jam，先看開池範圍裡有多少更大的口袋對，再把 call、小 3b、jam 三個 EV 並排比較。",
    transfer: "對上 UTG，既然 66 推出去還有 0.853bb，算打錯嗎？",
    resolution: "跟直接蓋相比賺 0.853bb，但跟注有 1.152bb。這個 spot 要回頭練的是少拿的 0.299bb。",
  },
  {
    id: "call-ten", title: "BB 剩 10bb，KJo 要從哪個位置開始接？",
    tags: ["翻前", "ChipEV", "10bb", "BB 防守"],
    nodeIds: ["c10-SB","c10-BTN", ...firstIn.map(seat => "c10-BB-" + seat)],
    intro: "八人等碼 10bb。一家直接推，其他人都蓋到大盲。BB 拿 KJo，只要跟注就能看完五張公共牌，這次可以直接用底池賠率找出接推的門檻。",
    question: "從 UTG 一路換到 SB，BB 的 KJo 最早在哪個位置遇到正 EV 的跟注？",
    options: ["UTG", "UTG+1", "LJ", "BTN"],
    answer: 2,
    feedback: "對 UTG 跟注是 −0.017bb。對 UTG+1 顯示 0bb，解裡有 25.5% 會跟。到 LJ 才有明顯的正 EV，跟注比棄牌多賺 0.328bb。",
    sections: [
      {
        title: "這次可以直接用賠率了",
        paragraphs: [
          "UTG 推 10bb，BB 已經下了 1bb，池裡還有 0.5bb 小盲跟整桌的 1bb ante。BB 再補 9bb 去分 21.5bb，需要大約 41.86% equity。後面沒有下注，只要把平手能分到的底池也算進去。",
          "用跟注 EV 還能反推 KJo 的勝率。對 UTG，把 −0.017bb 加回跟注成本 9bb，再除以 21.5bb，得到 41.78%。換成 UTG+1 是 41.86%，兩邊只差約 0.08 個百分點。遇到這種邊界，值得先查對手有沒有把原本該推的牌改拿去小開。",
        ],
        chart: chart("BB 拿 KJo 接各位置 10bb 全下的 EV", firstIn, seat =>
          ev("c10-BB-" + seat, "KJo", "C"), "bb"),
      },
      {
        title: "換成 SB 推，底池為什麼少了半個盲注？",
        paragraphs: [
          "SB 推的 10bb 已經包含原先放的 0.5bb，所以大盲跟注後底池只有 21bb。打平要 9 ÷ 21 ≈ 42.86% 勝率，門檻比接 BTN 還高。",
          "但拿 KJo 接 BTN 有 1.785bb，接 SB 有 2.897bb。雖然少了半個盲注，SB 直接推 46.9% 的牌，BTN 只有 37.6%。這次換掉的範圍對 KJo 影響大得多。",
        ],
      },
    ],
    rule: "最後一個人接 all in 先扣掉已經投入的錢，再確認對手實際拿來推的範圍，特別留意 SB 那半個盲注。",
    transfer: "如果前面已經有人跟了，賠率又變更好，那 KJo 更能接嗎？",
    resolution: "要重新算對兩個範圍的 equity。雖然要分的錢增加，還要同時贏過兩手牌，這張單挑的表就不適用了。",
  },
  {
    id: "blind-war", title: "只剩大盲，JTs 和 Q9o 哪一手更適合推？",
    tags: ["翻前", "ChipEV", "盲注戰", "短碼"],
    nodeIds: ["c10-SB","c20-SB","c30-SB","c50-SB","c10-BTN"],
    intro: "前面都蓋到小盲，雙方 10bb。SB 補盲後每條街都得先行動，直接推可以避開這個劣勢。那哪些牌還值得留下來打翻後？",
    question: "小盲的 JTs 和 Q9o 在這個解分別最常怎麼打？",
    options: ["JTs 推、Q9o 補盲", "JTs 補盲、Q9o 推", "兩手都推"],
    answer: 1,
    feedback: "JTs 全部 limp，Q9o 全部 jam。奇怪的是單獨比 jam 的 EV，JTs 還比 Q9o 高很多。",
    sections: [
      {
        title: "推有正 EV，為什麼還要補盲？",
        paragraphs: [
          "JTs 推有 1.326bb，Q9o 只有 0.884bb。回去看只補半個盲注，JTs 變成有 1.388bb，Q9o 卻剩 0.859bb。也就是 JTs 用比較便宜的方法進到 Flop，反而多了 0.062bb。",
          "一個可能的原因是 JTs 補盲後，有不少翻牌能繼續打。例如 982 有雙頭順，翻出兩張跟底牌同花色的牌還能聽花。Q9o 如果能直接打蓋 K 小踢腳，連比 Q 大的高張都能趕走。要知道這兩個因素各值多少，還得比較不同翻牌，以及 BB 加注後兩手牌各自怎麼回應。",
        ],
        chart: chart("SB 10bb 拿不同牌，jam 減掉補盲", ["JTs","Q9o","K5o","AA"],
          hand => delta("c10-SB",hand,"RAI","C"), "bb"),
      },
      {
        title: "換成 20bb，剛才的兩手牌還適用嗎？",
        paragraphs: [
          "小盲整體直接推的比例從 46.9% 掉到 10.2%。這時 JTs 有 74.5% 會加到 3bb，Q9o 有 46.5% 也會加到 3bb，兩手都不直接推了。",
          "20bb 的 K5o 則很接近三種打法的交界。補盲、開 3bb、推的 EV 分別是 0.343、0.343、0.342bb。不需要硬背三個頻率。先看桌上的 BB 多常對 limp 加注，哪些牌願意跟到 3bb，再評估哪個動作最容易受影響。",
        ],
        chart: chart("SB 開池直接推的比例，各列為 bb", [10,20,30,50], depth => pct("c" + depth + "-SB", jams)),
      },
    ],
    rule: "小盲先比較推和補盲差多少，再看有哪些牌有足夠的翻後價值值得留下。換深度要重新比一次。",
    transfer: "同樣 10bb，BTN 的 JTs 也是選擇便宜進 Flop 嗎？",
    resolution: "BTN 不開放平跟入池，36% 開到 2bb，64% jam，兩個動作 EV 同為 0.723bb。後面多了一個人，可用的動作也不同。",
  },
  {
    id: "free-flop", title: "大盲免費看翻牌，拿 96o 幹嘛加注？",
    tags: ["翻前", "ChipEV", "30bb", "盲注戰"],
    nodeIds: ["c30-SB","c30-BB-limp","c30-BB-SB"],
    intro: "雙方 30bb，小盲補進來，底池 3bb。BB 過牌就能免費看翻牌。假設 A5s 跟 96o 只能挑一手加到 3.5bb，哪手放棄免費看牌比較可惜？",
    question: "解裡哪一手更常加到 3.5bb？",
    options: ["96o", "A5s", "兩手都 check"],
    answer: 0,
    feedback: "96o 約六成加注，A5s 卻全部 check。這裡最容易漏算的是 check 本身的價值。",
    sections: [
      {
        title: "check 到底值多少錢？",
        paragraphs: [
          "已經輪到 BB，check 就一定能進 Flop。拿 96o 免費看三張牌有 1.239bb，加到 3.5bb 是 1.240bb，幾乎一樣。拿 A5s 加注有 2.381bb，但只要 check 就有 2.408bb。",
          "假設小盲一遇到加注就蓋，兩手牌都能收下 3bb。相對於原本 check，96o 多拿 1.761bb，A5s 只多拿 0.592bb。這只是單獨算出打蓋對手的好處。真要比較加注和過牌，還得把小盲跟注、再加注的情況算進來。",
        ],
        chart: chart("SB limp，BB 加到 3.5bb 減掉 check", ["96o","A5s","66","AA"],
          hand => delta("c30-BB-limp", hand, "R3.5", "X"), "bb"),
      },
      {
        title: "同一個 3.5bb，換成小盲先加呢？",
        paragraphs: [
          "SB 自己開到 3.5bb，96o 跟注是 −0.089bb，3b 到 9bb 也還是 −0.035bb，只好蓋掉。明明剛才還可以自己加到 3.5bb，現在卻連跟都跟不動。",
          "SB 補盲時，BB 加注還有機會直接收池。換成 SB 先加到 3.5bb，BB 得再補 2.5bb 去分 8bb，而且對手已經從起手牌挑出一批願意開大的牌。這時要重新估算 96o 對這批牌的勝率。",
        ],
      },
    ],
    rule: "BB 對 limp 要比較 raise 跟 check 的差，對 open 才能從 fold 的 0 開始算。",
    transfer: "96o 加到 3.5bb 跟 check 差不多，那加到 6bb 也一樣嗎？",
    resolution: "這個解加到 6bb 有 1.221bb，已經比 check 少 0.018bb。雖然差得不多，還是要分開看不同尺寸。",
  },
  {
    id: "icm-big-blind", title: "再補的錢變少了，BB 反而蓋掉一半？",
    tags: ["翻前", "ICM", "ChipEV", "30bb", "BB 防守"],
    nodeIds: ["c30-UTG","i25-UTG","c30-BB-UTG","i25-BB-UTG","c30-BB-BTN","i25-BB-BTN"],
    intro: "八人等碼 30bb，UTG 開池，其他人都蓋到大盲。比較兩組解，一組只算籌碼，另一組用 ICM 估算還剩 25% 選手時的獎金期望值。",
    question: "ChipEV 的 UTG 開到 2.1bb，ICM 只開到 2bb。哪個解 BB 反而蓋得更多？",
    options: ["ChipEV，開得比較大", "ICM，開得比較小", "兩個差不到一個百分點"],
    answer: 1,
    feedback: "BB 的棄牌率從 25.3% 增加到 53.1%。單只看要補多少錢，會把方向整個猜反。",
    sections: [
      {
        title: "如果把 96o 放進去",
        paragraphs: [
          "只算籌碼，96o 跟注有 0.045bb，比直接蓋好一點。換成 ICM，這手全蓋。ICM 依各家的籌碼和獎金結構估計名次獎金的期望值。兩種解的 EV 單位不同，要分別看跟注相對於蓋牌的價值。",
          "除了價格變便宜，還有兩個變化。UTG 開池從 19% 縮到 16.7%，大盲面對的範圍通常更強。再來，翻前只補 1bb，中一對後卻可能再付兩條街。贏 10bb 帶來的獎金期望值，未必抵得過輸 10bb 的損失。",
        ],
        chart: chart("UTG 開池，BB 的棄牌率", ["ChipEV","ICM 25%"], name =>
          pct(name === "ChipEV" ? "c30-BB-UTG" : "i25-BB-UTG", a => a.code === "F")),
      },
      {
        title: "那遇到 ICM，3b 也跟著一起減少嗎？",
        paragraphs: [
          "換成 BTN 開池，BB 加到 8.2bb 的比例在 ChipEV 是 7%，直接推有 11.6%。到了 ICM，加到 7.5bb 有 12.6%，推剩 6.1%。兩個尺寸加起來幾乎沒變，裡面的牌卻差很多。",
          "例如 66 原本直接推，換成 ICM 約九成跟注。小 3b 遇到反推還能決定要不要接，直接推就沒有這個選項。不過兩組解的開池範圍跟尺寸也都改變了，不能把所有差距單獨歸給風險溢價。",
        ],
      },
    ],
    rule: "換到有獎金壓力的解，先查開池的人自己收緊多少，BB 再拆成跟注、小 3b、推三個動作比較。",
    transfer: "看到 96o 對 UTG 全蓋，面對 BTN 也是一樣嗎？",
    resolution: "這組 ICM 裡，96o 對 BTN 約三成 3b 到 7.5bb，其他蓋掉。加注的 EV 非常接近 0。實戰要決定是否跟著 3b，先看 BTN 有沒有開到這組解的寬度。",
  },
  {
    id: "bounty-defense", title: "BB 能淘汰開池者，PKO 是多跟還是多推？",
    tags: ["翻前", "PKO", "ICM", "非對稱", "BB 防守"],
    nodeIds: ["i25a-UTG","p25-UTG", ...covered.flatMap(seat => ["i25a-BB-" + seat, "p25-BB-" + seat])],
    intro: "剩 25% 選手，UTG 到 BB 分別有 22、26、28、38、24、32、36、34bb。UTG 開到 2bb，其他人都蓋到 BB。大盲能淘汰 UTG，該怎麼把這個優勢用在翻前？",
    question: "把相同籌碼的普通賽換成 PKO（淘汰對手能領賞金，自己的賞金也會增加），BB 哪個動作增加最多？",
    options: ["直接推他 22bb", "跟注", "3b 到 7bb"],
    answer: 1,
    feedback: "BB 跟注從 46.1% 增加到 64.4%，推到有效 22bb 反而從 1.4% 掉到 0.7%。要拿賞金，光是讓對手面臨全下還不夠。直接推，他會拿多少牌接？",
    sections: [
      {
        title: "想拿賞金，對方要先留在底池裡",
        paragraphs: [
          "UTG 在普通賽開 17.1%，到了 PKO 只開 14.9%。大盲面對更緊的範圍，跟注價格相同，卻多跟了 18 個百分點。兩組解八個位置的籌碼都一樣，可以先排除大盲碼量增加的影響。",
          "BB 推、UTG 蓋，這手就只能拿到底池。換成跟注，如果 BB 翻牌中兩對，UTG 拿超對還有可能投入剩下的 20bb。這是一條有機會領到賞金的路徑。要估計賞金實際貢獻多少，還得控制 UTG 的開池範圍，不能直接拿兩組跟注率的差距換算。",
        ],
        chart: chart("BB 面對開池，PKO 比一般 ICM 多跟幾個百分點（限 BB cover）", covered,
          seat => Number((pct("p25-BB-" + seat, calls) - pct("i25a-BB-" + seat, calls)).toFixed(1)), " pp"),
      },
      {
        title: "對 UTG 跟得動，對 LJ 應該也可以吧？",
        paragraphs: [
          "同樣拿 96o，PKO 對 UTG 有 92.6% 跟注，對 LJ 卻只剩 6.8%。頻率幾乎翻轉，但在各自的解裡，call 跟 fold 的 EV 差都不到 0.001 個解庫單位。兩邊其實都很接近打平。",
          "再看對手，UTG 有 22bb、LJ 有 28bb，兩人頭上的賞金也不同。即使大盲都能淘汰對方，打光要冒的風險仍然不同。這時還沒人全下，不能直接把整筆賞金加進底池算賠率。",
        ],
      },
    ],
    rule: "PKO 先確認誰能淘汰誰，再分開比較跟注、小 3b、打到有效全下。補進去看翻牌跟現在投入所有籌碼是兩個問題。",
    transfer: "如果改成 32bb 的 BTN 開池，BB 多防守的牌也都拿去跟嗎？",
    resolution: "跟注從 59.6% 到 67.6%，小 3b 從 13.4% 到 14.9%，推從 3.7% 到 2.3%。整體還是多跟，但像 66 這手原本幾乎都跟，換 PKO 約 68% 加到 8bb。",
  },
  {
    id: "bounty-blinds", title: "大盲拿不到小盲的賞金，66 怎麼也跟著變了？",
    tags: ["翻前", "PKO", "ICM", "非對稱", "盲注戰"],
    nodeIds: ["i25a-SB","p25-SB","i25a-BB-SB","p25-BB-SB"],
    intro: "剩 25% 選手，前面都蓋到 SB。小盲有 36bb，開到 3bb。大盲有 34bb，就算打光贏了，小盲還剩 2bb。",
    question: "BB 沒辦法淘汰 SB，就能直接用沒有賞金的 ICM 解嗎？",
    options: ["可以，大盲贏了拿不到賞金", "可以，兩邊開池尺寸相同", "要先看 SB 拿哪些牌開到 3bb"],
    answer: 2,
    feedback: "普通賽小盲開到 3bb 有 19.8%，PKO 卻有 40.8%。同樣的尺寸，大盲面對的開池範圍已經擴到兩倍多。",
    sections: [
      {
        title: "多出來的牌都是本來要蓋的嗎？",
        paragraphs: [
          "小盲在普通賽蓋 15.7%、補盲 64.5%。到了 PKO 蓋 16.4%，補盲剩 42.7%。有趣的是他其實還蓋得多一點，只是把很多原本願意便宜進來玩的牌改成加注。",
          "例如 A5s 在普通賽約 76% 補盲，換成 PKO 約 99% 加注。只看總入池率，兩桌的小盲看起來差不多。把補盲和加注拆開，才看得到 A5s 這類牌去了哪裡。",
        ],
        chart: chart("小盲加到 3bb 的比例", ["一般 ICM","PKO"], mode =>
          pct(mode === "PKO" ? "p25-SB" : "i25a-SB", a => a.code === "R3")),
      },
      {
        title: "換成大盲拿 66，要怎麼回？",
        paragraphs: [
          "普通賽的 66 全部跟注，PKO 約 46% 推 34bb。看看 PKO 這個決策點，跟注跟推的 EV 分別是 0.62112 和 0.61979，兩個選項很接近。這裡沿用 GTOW 的錦標賽 EV 單位，不能把差額當成 bb。",
          "大盲吃不到小盲的賞金，小盲卻能淘汰大盲。假如小盲因此把更多牌從補盲改成加注，大盲面對 3bb 的策略也得跟著調整。實戰拿到 66，先確認對方真的有開到四成，再決定要不要把部分跟注改成推。",
        ],
      },
    ],
    rule: "被 cover 也要看 PKO 的解。對手可能只是把 limp 換成 raise，光靠入池率很容易低估他的加注範圍。",
    transfer: "SB 還是 36bb，BB 多 3bb 變成 37bb，可以沿用這組數據嗎？",
    resolution: "現在換 BB 可以拿 SB 的賞金，輸掉有效 36bb 還剩 1bb。兩家能淘汰誰已經反過來，原本的開池範圍也要重查。這組數字只適用 36 對 34。",
  },
];

function calls(a) {
  return a.code === "C";
}

function ev(id, hand, code) {
  const n = nodes[id];
  return n.hands[hand].ev[n.actions.findIndex(a => a.code === code)];
}

function delta(id, hand, a, b) {
  return Number((ev(id, hand, a) - ev(id, hand, b)).toFixed(3));
}
