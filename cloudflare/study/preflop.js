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
    id: "first-in", title: "前面都蓋了，換我開池。後面還有誰？",
    tags: ["翻前", "ChipEV", "30bb", "開池"],
    nodeIds: firstIn.map(seat => "c30-" + seat),
    intro: "八人桌大家都有 30bb。假設我把 UTG 的牌一路拿到 BTN，翻前明明都沒人進來，這手牌多了什麼價值？",
    question: "想先隔離位置的影響，UTG、BTN、SB 三個位置，哪兩個拿來比較 open 頻率會比較單純？",
    options: ["UTG 跟 SB，後面差最多人", "UTG 跟 BTN，兩個位置都還沒下盲注", "BTN 跟 SB，兩個位置相鄰"],
    answer: 1,
    feedback: "SB 已經放了半個盲注，可以再補半個，而且被 BB 跟注之後翻後都要先講。把 SB 放進來會同時改掉好幾個條件。",
    sections: [
      {
        title: "先把自己的手牌蓋起來",
        paragraphs: [
          "我想先做個有點不合理的假設，假設我拿到的牌只要被跟注就直接輸掉，後面的人也都固定用 20% 的範圍繼續玩，每個人的決定互相獨立。那麼在 UTG 偷到盲注的機率只有 0.8 的 7 次方，大約 21%。到了 BTN 只要過兩家就有 64%",
          "如果是拿 2bb 去偷 2.5bb，打平需要 2 ÷ 4.5 ≈ 44%。光是少過幾家，同一手完全沒攤牌價值的牌就可以從虧錢變成賺錢。這邊是為了理解人數的影響故意簡化，實際上 BB 當然會調整，而且被 call 也還可以贏",
        ],
        chart: chart("輪到各位置時，主動加注的比例（含 jam）", firstIn, seat => pct("c30-" + seat, raises)),
      },
      {
        title: "但前面多蓋一家，真的只差一家嗎？",
        paragraphs: [
          `回去看解，UTG 加注 ${pct("c30-UTG", raises)}%，BTN 加注 ${pct("c30-BTN", raises)}%。如果在 UTG 被 BTN 跟注，Flop 要先講，換成 BTN 開池，被任何一家跟注都有位置。剛才的算法還漏掉這一塊`,
          "那 SB 只剩一家了，照理說應該最想加注？我會先把 limp 加回來再看。補盲跟加注都可以讓牌進到 Flop，但花的成本、留給 BB 的選擇完全不同。單看 raise 那一欄很容易把願意便宜看牌的範圍都當成蓋掉了",
        ],
      },
    ],
    rule: "復盤沒人開池的手牌，先數後面有幾家、哪幾家跟注會讓我翻後沒位置，再找同位置的邊界牌。",
    transfer: "如果前面都蓋到 SB，還能拿 2 ÷ 4.5 當作加到 2bb 的打平棄牌率嗎？",
    resolution: "SB 已經下了 0.5bb，跟直接蓋牌比，只要再投入 1.5bb。沿用底池 2.5bb、被繼續就放棄的假設，門檻是 1.5 ÷ 4 = 37.5%。但還得跟 limp 的 EV 比才知道值不值得加。",
  },
  {
    id: "defend", title: "大盲拿到一樣的賠率，為什麼還要看誰 open？",
    tags: ["翻前", "ChipEV", "30bb", "BB 防守"],
    nodeIds: seats.map(seat => "c30-BB-" + seat),
    intro: "同樣是 30bb，前面一家加注，其他人都蓋到我。這時候我會先想賠率夠不夠，但還差一個很重要的條件",
    question: "假設 UTG 和 BTN 都開到 2bb，輪到 BB。換開池位置，哪件事一定維持不變？",
    options: ["補 1bb 會拿到的底池賠率", "同一手牌對上開池範圍的 equity", "翻後過牌到對方，他繼續下注的頻率"],
    answer: 0,
    feedback: "其他人都蓋掉、盲注和 ante 一樣，底池裡的錢就一樣。對方用哪些牌放進這 2bb 才是差別。",
    sections: [
      {
        title: "我有超過 18% 勝率，這樣就可以跟了嗎？",
        paragraphs: [
          "八人桌 ante 合計 1bb 的情況，SB 0.5、BB 1、open 2，再補 1，總共 5.5bb。如果後面三條街都 check 到攤牌，1 ÷ 5.5 大概只需要 18.2% equity",
          "但假設一手牌有 30% equity，在 5.5bb 裡面分得到 1.65bb。只要實際拿回其中 60%，也就是扣掉後面再投入的錢只拿回 0.99bb，現在花 1bb 就已經虧了。這就是我覺得看賠率最容易忽略的地方",
        ],
        chart: chart("各位置開池，BB 繼續玩的比例（call + 3b）", seats, seat => pct("c30-BB-" + seat, plays)),
      },
      {
        title: "把沒進來的那些牌放回去想",
        paragraphs: [
          `這組解實際開 2.1bb，BB 要補 1.1bb 去分 5.7bb，門檻約 19.3%。面對 UTG 繼續 ${pct("c30-BB-UTG", plays)}%，面對 BTN 則是 ${pct("c30-BB-BTN", plays)}%。對照上篇的開池範圍，我想知道 BTN 多開的牌裡面，有哪些剛好讓我擊中一對時可以多拿一條街的價值？`,
          "例如拿 Q9o 在 Q 高面，對方如果開了 Q8、Q7，我們有機會從更弱的頂對拿價值。把這些牌抽掉，留下 AQ、KQ，同樣擊中 Q，想打大底池的意願就差很多。這是拿踢腳舉例，實際還要看每手牌進來多少、翻後願意打到哪一街",
        ],
      },
    ],
    rule: "BB 防守先算再補多少，再拿一張自己想中的牌，列出對方範圍裡能拿價值跟會被壓制的組合。",
    transfer: "如果 BTN 改開 2.5bb，其他條件都一樣，還只需要 18.2% 嗎？",
    resolution: "要補 1.5bb 去分 6.5bb，直接攤牌的門檻變 23.1%。開得更大還可能改變他的範圍，原本的 BB 跟注表不能整張搬過來。",
  },
  {
    id: "queen-nine", title: "Q9o 往後移一格，從全蓋變全開",
    tags: ["翻前", "ChipEV", "30bb", "開池"],
    nodeIds: ["c30-HJ", "c30-CO", "c30-BTN"],
    intro: "如果 HJ 拿 Q9o 要蓋掉，CO 拿到卻每次都 open，這兩個位置開錯一次，代價會差多少？",
    question: "在 HJ、CO、BTN 三個位置各一次拿 Q9o，都做跟解相反的決定，哪一次損失最多？",
    options: ["HJ 開了", "CO 蓋了", "BTN 蓋了", "都是純策略，損失一樣"],
    answer: 2,
    feedback: "HJ 開錯只差 0.002bb，CO 蓋錯差 0.018bb，BTN 蓋錯卻差了 0.194bb。報到小數第三位是為了看差距，接近零的正負號我不會太執著。",
    sections: [
      {
        title: "哪一手最值得花時間去改？",
        paragraphs: [
          "我自己練翻前很容易把「這手怎麼會是純蓋」跟「這手開了一定錯很多」想成同一件事。把三個位置攤開來看，HJ 到 CO 加注的 EV 只變了 0.02bb，策略就翻過來了。再往後一個位置增加 0.176bb，策略卻完全沒變",
          "原因蠻單純，直接蓋掉都是 0。假設只有兩個選項，加注從略低於 0 到略高於 0，最好的行動就會換邊。光看加注的頻率看不出離這條線還有多遠",
        ],
        chart: chart("Q9o 加到 2.1bb 相對 fold 的 EV", ["HJ","CO","BTN"],
          seat => ev("c30-" + seat,"Q9o","R2.1"), "bb"),
      },
      {
        title: "那 CO 跟 BTN 都是純開，差別在哪？",
        paragraphs: [
          "CO 開池後還有一個可以拿位置跟注或 3b 的 BTN。換成自己在 BTN，後面兩家都沒辦法拿到位置。這個解同時改變後面的人數、位置跟防守範圍，我沒辦法把那 0.176bb 都算在某一項上面",
          "不過如果我想找一手容易因為桌況改變就掉出範圍的牌，CO 這手會比 BTN 值得拿來研究。假設其他因素合起來讓 open 少賺 0.03bb，CO 就剩 −0.012bb，BTN 還有 0.164bb。這是試算，還沒對某一桌的玩家做調整",
        ],
      },
    ],
    rule: "練習時記下選錯動作少了多少 EV。優先修正 BTN 錯蓋這類有明顯差距的牌，接近打平的留著研究敏感度。",
    transfer: "CO 的 Q9o 有正 EV，那改推 30bb 至少也應該能賺一點吧？",
    resolution: "這裡 jam 是 −1.064bb。從小開換成推，風險和被跟注時面對的牌都變了，不能沿用原本的 +0.018bb。",
  },
  {
    id: "short-button", title: "BTN 剩 10bb，我拿 AA 會想直接推嗎？",
    tags: ["翻前", "ChipEV", "10bb", "短碼"],
    nodeIds: ["c10-BTN","c20-BTN","c30-BTN","c50-BTN"],
    intro: "前面都蓋到 BTN，兩個盲注也各有 10bb。我把 66、JTs、AA 三手牌放在一起看，想知道哪些牌最希望現在就打光",
    question: "不考慮平跟進池，這三手牌從開到 2bb 改成 jam，哪一手多賺最多？",
    options: ["66", "AA", "JTs"],
    answer: 0,
    feedback: "66 直接推有 1.607bb，加到 2bb 有 1.593bb，只差 0.014bb 就是純推。AA 跟 JTs 則是兩個打法在這個精度下都打平。",
    sections: [
      {
        title: "如果兩個盲注都蓋了，我最開心的是哪一手？",
        paragraphs: [
          "這時候不管我拿 AA 還是 66，大家都蓋就拿 2.5bb。可是我拿 66 讓 K8o 蓋掉，省掉被兩高張反超的機會。換成 AA 我反而蠻希望他進來中一張 K，或是看到我只開到 2bb 就想把我打掉",
          "但小開也有代價，BB 只要再補 1bb 就能進來看，還有可能兩個盲注都跟。這裡 AA 小開和推都有 5.327bb，解把 35.5% 放到小開，剩下的直接推。整體 BTN 只用 1.4% 的牌開到 2bb，看到這種很少出現的小注，我會先檢查有沒有把強牌放在裡面",
        ],
        chart: chart("直接 jam 減掉開到 2bb 的 EV", ["66","JTs","AA"],
          hand => delta("c10-BTN",hand,"RAI","R2"), "bb"),
      },
      {
        title: "同一個 BTN，為什麼不能一路照推到 20bb？",
        paragraphs: [
          "10bb 拿 66 直接推有 1.607bb，到了 20bb jam 還有 1.336bb，好像也能推。但回去看只開到 2bb 卻有 1.510bb，多了 0.174bb。把後面兩家打蓋都只贏一樣的錢，被接的時候卻要放進去兩倍的籌碼",
          "如果我想靠推 20bb 讓兩家都蓋，先假設被跟就輸，會需要 20 ÷ 22.5 ≈ 88.9% 棄牌率。10bb 的時候是 10 ÷ 12.5 = 80%。當然 66 還有攤牌勝率，這個算法只是讓我看清楚多推那 10bb，到底要多打蓋多少牌才抵得掉",
        ],
        chart: chart("BTN 第一個進來，直接 jam 的比例（各列為 bb）", [10,20,30,50],
          depth => pct("c" + depth + "-BTN", jams)),
      },
    ],
    rule: "短碼先比較開到 2bb 跟直接推，再對照最想打蓋高張的中對、願意留人進來的超對，各自用什麼方式入池。",
    transfer: "如果某手牌開到 2bb 跟 jam 的 EV 相同，代表整個範圍都能隨便選一個動作嗎？",
    resolution: "只代表目前對手策略下這手牌兩個動作很接近。把整個小開範圍都搬去 jam，對手面對的範圍也會變，原本的 EV 就未必成立。",
  },
  {
    id: "six-six", title: "BB 拿 66，前面開池的人換成 BTN 會差多少？",
    tags: ["翻前", "ChipEV", "30bb", "3bet"],
    nodeIds: seats.map(seat => "c30-BB-" + seat),
    intro: "大家都是 30bb，有一家開到 2.1bb，其他人蓋掉。我在 BB 拿到 66，有點擔心跟進去大部分的面都有高張，乾脆直接推呢？",
    question: "對上 UTG 和 BTN，哪個位置讓 66 直接推的 EV 高過 call？",
    options: ["只有 UTG", "兩邊都是", "只有 BTN"],
    answer: 2,
    feedback: "對 UTG 推比跟少了 0.299bb，對 BTN 反而多 0.822bb。翻牌會有高張的問題兩邊都有，這點解釋不了差異。",
    sections: [
      {
        title: "我推的時候希望他蓋掉什麼？",
        paragraphs: [
          "把 66 對上的牌分開想。如果他拿 55，我其實希望他接。如果是 KQ，兩張高張還有很多機會反超，能直接收下底池就蠻開心。至於對上 77 以上，我最希望他能蓋掉，可是這些牌真的都會蓋嗎？",
          "UTG 開 19%，BTN 開 48.8%。假設兩邊 77 以上都開，那同樣 48 組超對，在一個 19% 的範圍裡占比就高得多。這是忽略自己手牌阻擋的粗估，也還沒扣掉他們面對 jam 會蓋掉的部分",
        ],
        chart: chart("BB 拿 66 對各位置，jam 減掉 call", seats, seat => delta("c30-BB-" + seat,"66","RAI","C"), "bb"),
      },
      {
        title: "既然推比跟多這麼多，打小一點呢？",
        paragraphs: [
          "有趣的是，對上 HJ，跟注、加到 8.2bb、直接推三個動作竟然都是 1.305bb。換一個開池位置就把 66 移到了三種打法交界的地方",
          "BB 對 BTN 加到 8.2bb 有 2.249bb，跟直接推的 2.367bb 只差 0.118bb。剛才看起來差很多，其實大部分的差距在於我有沒有主動加注",
          "換成 AA 我又會很想留住那些會跟小 3b、面對 all in 卻要蓋掉的牌。對 BTN 拿 AA 加到 8.2bb 有 10.476bb，直接推只剩 9.168bb。可見看大盲的 jam range，不能從最強的牌一路往下數",
        ],
      },
    ],
    rule: "BB 的中對考慮 jam 時，先比較 opener 的超對密度，再把 call、小 3b、jam 三個 EV 都列出來。",
    transfer: "對上 UTG，既然 66 推出去還有 0.853bb，算打錯嗎？",
    resolution: "跟直接蓋相比賺 0.853bb，但跟注有 1.152bb。這個 spot 要回頭練的是少拿的 0.299bb。",
  },
  {
    id: "call-ten", title: "BB 剩 10bb，KJo 要從哪個位置開始接？",
    tags: ["翻前", "ChipEV", "10bb", "BB 防守"],
    nodeIds: ["c10-SB","c10-BTN", ...firstIn.map(seat => "c10-BB-" + seat)],
    intro: "大家 10bb，前面一個人直接推，其他都蓋了。我在大盲拿 KJo，這次接下去就能看到五張公共牌",
    question: "從 UTG 一路換到 SB，BB 的 KJo 最早在哪個位置遇到正 EV 的跟注？",
    options: ["UTG", "UTG+1", "LJ", "BTN"],
    answer: 2,
    feedback: "對 UTG 跟注是 −0.017bb。對 UTG+1 顯示 0bb，解裡有 25.5% 會跟。到 LJ 才有明顯的正 EV，接下來多賺 0.328bb。",
    sections: [
      {
        title: "這次可以直接用賠率了",
        paragraphs: [
          "UTG 推 10bb，自己已經下了 1bb，還有 0.5bb 小盲跟整桌的 1bb ante。我再補 9bb 去分 21.5bb，需要大約 41.86% equity。沒有後面的下注，算到平分底池的部分就夠了",
          "還可以反過來算解裡隱含的勝率。拿 UTG 的 −0.017bb 加回我要補的 9bb，再除以 21.5bb，得到 41.78%。換成 UTG+1 算出來是 41.86%，兩邊只差約 0.08 個百分點。這種情況我會把它記成交界，去看對手會不會把原本該推的牌拿去小開",
        ],
        chart: chart("BB 拿 KJo 接各位置 10bb 全下的 EV", firstIn, seat =>
          ev("c10-BB-" + seat, "KJo", "C"), "bb"),
      },
      {
        title: "SB 推的時候才發現算錯了半個盲",
        paragraphs: [
          "SB 推 10bb 已經包含他原本的 0.5bb，底池打完只有 21bb。要接下來需要 42.86%，反而比接 BTN 還高",
          "但拿 KJo 接 BTN 有 1.785bb，接 SB 有 2.897bb。雖然少了半個盲注，SB 直接推 46.9% 的牌，BTN 只有 37.6%。這次換掉的範圍對 KJo 影響大得多",
        ],
      },
    ],
    rule: "最後一個人接 all in 先扣掉已經投入的錢，再確認對手實際拿來推的範圍，特別留意 SB 那半個盲注。",
    transfer: "如果前面已經有人跟了，賠率又變更好，那 KJo 更能接嗎？",
    resolution: "要重新算對兩個範圍的 equity。雖然要分的錢增加，還要同時贏過兩手牌，這張單挑的表就不適用了。",
  },
  {
    id: "blind-war", title: "同樣只剩大盲，JTs 和 Q9o 我想用哪手推？",
    tags: ["翻前", "ChipEV", "盲注戰", "短碼"],
    nodeIds: ["c10-SB","c20-SB","c30-SB","c50-SB","c10-BTN"],
    intro: "前面都蓋到小盲，雙方 10bb。跟進去以後每一條街都要先講，感覺有點牌力乾脆推一推算了",
    question: "小盲的 JTs 和 Q9o 在這個解分別最常怎麼打？",
    options: ["JTs 推、Q9o 補盲", "JTs 補盲、Q9o 推", "兩手都推"],
    answer: 1,
    feedback: "JTs 全部 limp，Q9o 全部 jam。奇怪的是單獨比 jam 的 EV，JTs 還比 Q9o 高很多。",
    sections: [
      {
        title: "不是已經推了就會賺錢嗎？",
        paragraphs: [
          "JTs 推有 1.326bb，Q9o 只有 0.884bb。回去看只補半個盲注，JTs 變成有 1.388bb，Q9o 卻剩 0.859bb。也就是 JTs 用比較便宜的方法進到 Flop，反而多了 0.062bb",
          "我猜跟 JTs 在蠻多面可以繼續玩有關。像是掉 982 有雙頭順，遇到同花色的兩張牌又可以買花。Q9o 多了一張 Q，但要是把大盲一些帶 K 的垃圾牌打蓋，直接拿下底池也很有吸引力。這是我的理解，還要把不同翻牌跟對方隔離加注的情況一起拆開才知道各占多少",
        ],
        chart: chart("SB 10bb 拿不同牌，jam 減掉補盲", ["JTs","Q9o","K5o","AA"],
          hand => delta("c10-SB",hand,"RAI","C"), "bb"),
      },
      {
        title: "換成 20bb，剛才的兩手牌還適用嗎？",
        paragraphs: [
          "小盲整體直接推的比例從 46.9% 掉到 10.2%。這時 JTs 有 74.5% 會加到 3bb，Q9o 有 46.5% 也會加到 3bb，兩手都不直接推了",
          "有趣的是換成 K5o，補盲、開 3bb、推的 EV 分別是 0.343、0.343、0.342bb。這種牌要我記三個頻率真的太難了，我會先記住它在三個動作的交界，然後去看桌上 BB 到底多常加注我的 limp",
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
    intro: "30bb 小盲補進來，底池 3bb。我在 BB 拿到 A5s 或 96o，假設只能選一手加到 3.5bb，直覺上會想選哪一手？",
    question: "解裡哪一手更常加到 3.5bb？",
    options: ["96o", "A5s", "兩手都 check"],
    answer: 0,
    feedback: "96o 約六成加注，A5s 卻全部 check。這裡最容易漏算的是 check 本身的價值。",
    sections: [
      {
        title: "check 到底值多少錢？",
        paragraphs: [
          "已經輪到 BB，check 就一定能進 Flop。拿 96o 免費看三張牌有 1.239bb，加到 3.5bb 是 1.240bb，幾乎一樣。拿 A5s 加注有 2.381bb，但只要 check 就有 2.408bb",
          "假設小盲不管拿什麼都直接蓋，那兩手牌加注都收下 3bb。相對於原本 check，96o 多拿 1.761bb，A5s 只多拿 0.592bb。當然小盲不可能都蓋，這邊只是把「對方蓋掉我到底有多開心」單獨拿出來算",
        ],
        chart: chart("SB limp，BB 加到 3.5bb 減掉 check", ["96o","A5s","66","AA"],
          hand => delta("c30-BB-limp", hand, "R3.5", "X"), "bb"),
      },
      {
        title: "同一個 3.5bb，換成小盲先加呢？",
        paragraphs: [
          "SB 自己開到 3.5bb，96o 跟注是 −0.089bb，3b 到 9bb 也還是 −0.035bb，只好蓋掉。明明剛才還可以自己加到 3.5bb，現在卻連跟都跟不動",
          "一邊是小盲已經選擇 limp，我們加注還有機會直接收池。另一邊他已經挑出加注的範圍，我要再補 2.5bb 去分 8bb，不能拿對上整個 limp range 的結果去套",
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
    intro: "八人桌大家都有 30bb。先看只算籌碼的解，再換成還剩 25% 選手的 ICM 解，輪到大盲面對 UTG 的加注",
    question: "ChipEV 的 UTG 開到 2.1bb，ICM 只開到 2bb。哪個解 BB 反而蓋得更多？",
    options: ["ChipEV，開得比較大", "ICM，開得比較小", "兩個差不到一個百分點"],
    answer: 1,
    feedback: "BB 的棄牌率從 25.3% 增加到 53.1%。單只看要補多少錢，會把方向整個猜反。",
    sections: [
      {
        title: "如果把 96o 放進去",
        paragraphs: [
          "只算籌碼時跟注有 0.045bb，比直接蓋好一點。換成 ICM（用各自籌碼和獎金結構估計名次獎金的期望值），這手變成全蓋。這兩個解的 EV 單位不同，所以我只看各自在目前這一手跟 fold 比的結果",
          "這裡其實動了兩個地方。UTG 自己從 19% 變成只開 16.7%，BB 面對的牌已經變強。再來我雖然現在只補 1bb，但如果中一對之後要再付兩條街呢？同樣贏 10bb 跟輸 10bb，對獎金期望值的影響未必抵得掉",
        ],
        chart: chart("UTG 開池，BB 的棄牌率", ["ChipEV","ICM 25%"], name =>
          pct(name === "ChipEV" ? "c30-BB-UTG" : "i25-BB-UTG", a => a.code === "F")),
      },
      {
        title: "那遇到 ICM，3b 也跟著一起減少嗎？",
        paragraphs: [
          "換成 BTN 開池，BB 加到 8.2bb 的比例在 ChipEV 是 7%，直接推有 11.6%。到了 ICM，加到 7.5bb 有 12.6%，推剩 6.1%。兩個尺寸加起來幾乎沒變，裡面的牌卻差很多",
          "例如 66 原本直接推，這裡約九成跟注。小 3b 還可以在遇到反推時重新決定，直接推就沒有這個選項。不過兩個解的開池範圍跟尺寸都變了，我沒辦法把所有差距單獨歸給風險溢價",
        ],
      },
    ],
    rule: "換到有獎金壓力的解，先查開池的人自己收緊多少，BB 再拆成跟注、小 3b、推三個動作比較。",
    transfer: "看到 96o 對 UTG 全蓋，面對 BTN 也是一樣嗎？",
    resolution: "ICM 這組 96o 對 BTN 竟然有約三成直接 3b 到 7.5bb，其他蓋掉。加注的 EV 非常接近 0，這種邊界我會特別留意對手的開池範圍。",
  },
  {
    id: "bounty-defense", title: "我 cover 他，PKO 是多跟還是多推？",
    tags: ["翻前", "PKO", "ICM", "非對稱", "BB 防守"],
    nodeIds: ["i25a-UTG","p25-UTG", ...covered.flatMap(seat => ["i25a-BB-" + seat, "p25-BB-" + seat])],
    intro: "剩 25% 選手，UTG 到 BB 分別有 22、26、28、38、24、32、36、34bb。我在 BB，前面 UTG 開到 2bb，其他人都蓋了",
    question: "把相同籌碼的普通賽換成 PKO（淘汰對手能領賞金，自己的賞金也會增加），BB 哪個動作增加最多？",
    options: ["直接推他 22bb", "跟注", "3b 到 7bb"],
    answer: 1,
    feedback: "BB 跟注從 46.1% 增加到 64.4%，推到有效 22bb 反而從 1.4% 掉到 0.7%。我一開始會想說既然要拿他的賞金就要想辦法打光，但有個問題，直接推他到底會跟多少牌？",
    sections: [
      {
        title: "想拿賞金，對方要先留在底池裡",
        paragraphs: [
          "UTG 在普通賽開 17.1%，到了 PKO 只開 14.9%。我面對的範圍更緊、價格一樣，大盲竟然還多跟了 18 個百分點。這兩個解用的是同一桌碼量，至少可以先排除是我突然變成大籌碼",
          "如果直接推，對方蓋掉就只能拿到底池。跟注後還有機會在翻牌中很大，讓對方拿超對投入剩下的 20bb。這是我想到的一條可能路線，兩個解連 UTG 的範圍都不一樣，不能直接把多跟的部分全部解釋成賞金的價值",
        ],
        chart: chart("BB 面對開池，PKO 比一般 ICM 多跟幾個百分點（限 BB cover）", covered,
          seat => Number((pct("p25-BB-" + seat, calls) - pct("i25a-BB-" + seat, calls)).toFixed(1)), " pp"),
      },
      {
        title: "對 UTG 跟得動，對 LJ 應該也可以吧？",
        paragraphs: [
          "拿 96o 看，PKO 對 UTG 有 92.6% 跟注，到了 LJ 反而只剩 6.8%。看起來很奇怪，回去看兩邊 call 跟 fold 的差距在這個解顯示的 EV 單位都不到 0.001。這種數字我只會當作兩邊都在邊界",
          "而且 UTG 22bb、LJ 28bb，對應的 bounty 也不同。不能只記「我 cover 他」就把兩個位置當成一樣，更不能把顯示的賞金直接加進翻前這個還沒人打光的底池去算賠率",
        ],
      },
    ],
    rule: "PKO 先確認誰能淘汰誰，再分開比較跟注、小 3b、打到有效全下。補進去看翻牌跟現在投入所有籌碼是兩個問題。",
    transfer: "如果改成 32bb 的 BTN 開池，BB 多防守的牌也都拿去跟嗎？",
    resolution: "跟注從 59.6% 到 67.6%，小 3b 從 13.4% 到 14.9%，推從 3.7% 到 2.3%。整體還是多跟，但像 66 這手原本幾乎都跟，換 PKO 約 68% 加到 8bb。",
  },
  {
    id: "bounty-blinds", title: "我拿不到他的賞金，66 怎麼也跟著變了？",
    tags: ["翻前", "PKO", "ICM", "非對稱", "盲注戰"],
    nodeIds: ["i25a-SB","p25-SB","i25a-BB-SB","p25-BB-SB"],
    intro: "同一桌剩 25% 選手，這次都蓋到 SB，36bb 的小盲加到 3bb。我在 BB 有 34bb，贏了也只會讓他剩 2bb",
    question: "BB 沒辦法淘汰 SB，就能直接用沒有賞金的 ICM 解嗎？",
    options: ["可以，我贏了拿不到賞金", "可以，兩邊開池尺寸相同", "要先看 SB 拿哪些牌開到 3bb"],
    answer: 2,
    feedback: "普通賽小盲開到 3bb 有 19.8%，PKO 卻有 40.8%。同樣的尺寸，我們面對的範圍已經差了一倍。",
    sections: [
      {
        title: "多出來的牌都是本來要蓋的嗎？",
        paragraphs: [
          "小盲在普通賽蓋 15.7%、補盲 64.5%。到了 PKO 蓋 16.4%，補盲剩 42.7%。有趣的是他其實還蓋得多一點，只是把很多原本願意便宜進來玩的牌改成加注",
          "像 A5s 在普通賽約 76% 補盲，換成 PKO 變成約 99% 加注。假設我只看對方入池率，大概會覺得這兩個人玩得差不多，真的面對加注時卻是完全不同的問題",
        ],
        chart: chart("小盲加到 3bb 的比例", ["一般 ICM","PKO"], mode =>
          pct(mode === "PKO" ? "p25-SB" : "i25a-SB", a => a.code === "R3")),
      },
      {
        title: "那我在大盲拿 66 呢？",
        paragraphs: [
          "原本是全部跟注，PKO 竟然有約 46% 推 34bb。回去看跟注跟推的 EV 分別是 0.62112 跟 0.61979，差距很小。這個單位沿用 GTOW 的錦標賽解，我不會把它解讀成少了多少 bb",
          "我想這手最值得記的是，我雖然吃不到他的賞金，但他吃得到我的。對方為了跟我打大底池做的調整，會反過來改變我面對 3bb 時的決定。至於 66 是不是一定要照這個比例推，我會先確認現場對手真的有開到四成嗎？",
        ],
      },
    ],
    rule: "被 cover 也要看 PKO 的解。對手可能只是把 limp 換成 raise，光靠入池率很容易低估他的加注範圍。",
    transfer: "如果 SB 還是 36bb，我只多 3bb 變 37bb，可以沿用這組數據嗎？",
    resolution: "兩人的淘汰方向已經反過來。現在我可以拿他的賞金，輸掉有效 36bb 還剩 1bb。原本面對的開池範圍也要重查，這組數字只適用 36 對 34。",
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
