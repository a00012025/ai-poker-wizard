import nodes from "./data.js";
import {pct} from "./frequency.js";

const seat = (depth, pos) => "c" + depth + "-" + pos;
const jam = action => action.jam;
const play = action => action.code !== "F";
const raise = action => action.code.startsWith("R") && !action.jam;

function chart(label, depths, fn, unit = "%") {
  return {label, unit, rows: depths.map(d => [d, fn(d)])};
}

function gap(id, hand, a, b) {
  const n = nodes[id];
  const value = code => n.hands[hand].ev[n.actions.findIndex(x => x.code === code)];
  return +(value(a) - value(b)).toFixed(3);
}

const early = [3,4,5,6,7,8,9,10];
const middle = [10,12,14,17,20];
const micro = [2,3,4,5,6];
const deep = [17,20,25,30,35,40,50,60,80,100];
const longStacks = [40,50,60,80,100];

export const depthCourse = [
  {
    id: "last-blinds", title: "BTN 剩 2bb，我跟大盲各需要幾成勝率？",
    tags: ["翻前","ChipEV","BTN","極短碼"],
    nodeIds: [...micro.map(d => seat(d,"BTN")), "c2-UTG","c3-UTG"],
    intro: "前面都蓋到 BTN，盲注 0.5/1，八個人的 ante 加起來 1bb。這次從每個人都只剩 2bb 的解開始看，先想想如果我是大盲要不要接",
    question: "我在 BTN 推 2bb，小盲蓋掉。大盲要有多少 equity 才能跟？",
    options: ["18.2%","28.6%","36.4%"],
    answer: 0,
    feedback: "兩邊各放 2bb，再加小盲的 0.5bb 和 ante 的 1bb，總共 5.5bb。大盲已經放了 1bb，所以只要再補 1bb。",
    sections: [
      {
        title: "難怪好像隨便拿兩張都想接",
        paragraphs: [
          "換成 3bb，大盲要補 2bb 去贏 7.5bb，門檻馬上從 18.2% 變 26.7%。到 5bb 變成補 4bb 去分 11.5bb，需要 34.8%。我只多三個盲注，他需要的勝率卻快要翻倍",
          "那是不是代表剩 2bb 大盲就一定全接？光靠賠率還不能這樣講，還要看我拿哪些牌推。假設他接下去只有 15% equity，5.5 × 15% − 1 = −0.175bb，還是應該蓋掉。下面先把我推、SB 蓋掉這條線單獨拉出來算",
        ],
        chart: chart("BTN 全下，BB 跟注打平需要的勝率（各列為 bb）", micro,
          d => +(100 * (d - 1) / (2*d + 1.5)).toFixed(1)),
      },
      {
        title: "換成我在 BTN，想推需要多少？",
        paragraphs: [
          "假設 SB 每次都蓋、BB 每次都跟。我投入的是整個 2bb，對同一個 5.5bb 底池要有 36.4% 才夠。這也解釋為什麼大盲覺得什麼都能接，我卻不能什麼都推。兩個人付的錢根本不同",
          "回去看解，2bb 的 BTN 有 57.2% 會推。拿 K5o 有 0.331bb，22 只剩 0.042bb，65o 推反而虧 0.376bb。解裡 SB 也會跟，而且被兩個人接的時候，22 就很容易遇到好幾張高張",
          "有趣的是換到 UTG，2bb 的 Q9o 推還有 0.057bb，22 卻變成 −0.090bb。多了一個盲注，UTG 的 Q9o 也掉到 −0.059bb。這些是各自的等碼桌，不能拿來當作自己剩兩個盲、全桌其他人都還很深的精準答案",
        ],
        chart: chart("BTN 剩 2bb，各手牌直接推減掉蓋牌", ["K5o","Q9o","22","65o"],
          h => gap("c2-BTN",h,"RAI","F"),"bb"),
      },
    ],
    rule: "極短碼先算對方還要補多少。只假設沒人蓋牌還不夠，要再算自己被接時需要的 equity。",
    transfer: "如果小盲也跟了，BB 還要再補 1bb，賠率怎麼算？",
    resolution: "三家各放 2bb，再加 1bb ante，總共 7bb。小盲先前下的 0.5bb 包含在那 2bb 裡，不要再多算一次。門檻是 1 ÷ 7 ≈ 14.3%，但要看自己的牌在三人底池能分到多少。",
  },
  {
    id: "micro-swap", title: "4bb 推 K6s，5bb 卻換成 22？",
    tags: ["翻前","ChipEV","UTG","極短碼"],
    nodeIds: early.map(d => seat(d,"UTG")).concat("c5-CO"),
    intro: "UTG 第一個講，4bb 大概推 28%，5bb 推 25%。我原本會很想把 4bb 最差的幾手拿掉，當成 5bb 的範圍",
    question: "4bb 推 K6s 比蓋牌多 0.058bb。到了 5bb，K6s 跟 22 哪一手直接推還是正的？",
    options: ["兩手都推","只有 K6s","只有 22"],
    answer: 2,
    feedback: "K6s 從 +0.058bb 掉到 −0.043bb，22 卻從 −0.079bb 變成 +0.007bb。整體縮緊的同時，還是有牌被加進來。",
    sections: [
      {
        title: "被接的代價，和多打蓋幾家",
        paragraphs: [
          "假設都只剩 BB 接，4bb 大盲需要 3 ÷ 9.5 ≈ 31.6%，5bb 就要 4 ÷ 11.5 ≈ 34.8%。加上前面六家，誰會蓋掉、剩誰會接，影響到我們真正攤牌時會遇到幾個人",
          "如果我拿 K6s，對方用比我差的 K 跟進來原本蠻好的。換成跟注的人挑得比較緊，這些牌還會不會進來？我會用這個方向去查，不過只有 UTG 的推牌範圍還不足以算出每種跟注各占多少",
        ],
        chart: chart("UTG 的 K6s，推相對蓋牌（各列為 bb）", early,
          d => gap(seat(d,"UTG"),"K6s","RAI","F"),"bb"),
      },
      {
        title: "22 會希望有幾個人跟？",
        paragraphs: [
          "我拿 22 對 AK 跟另外一個 QJ，多了一家放錢進來，但也多了兩張高張能反超。只看 Flop 直接掉一張對方點數的機率，假設我連兩家的牌都知道，剩 46 張，AK 的六張 A 跟 K 至少出一張約 35%，四種高張十二張至少出一張則約 61%",
          "這個算法只是在看高張出現的機會，沒有算我也可能中 2、後面兩張的逆轉、跟第三家多放的籌碼。回到解，5bb 的 22 雖然是全部推，跟蓋掉只差 0.007bb。我更想留意它和 K6s 的方向相反，不能靠刪掉最差的牌往下一格推",
          "再看 22 這條線，6bb 跟 7bb 推都多賺 0.05bb 左右，8bb 回到幾乎打平，9bb 又是負的。也就是同一個位置從 3bb 看到 10bb，這手牌光是直接推就有兩次跨過 0",
        ],
        chart: chart("UTG 的 22，推相對蓋牌", early,
          d => gap(seat(d,"UTG"),"22","RAI","F"),"bb"),
      },
    ],
    rule: "剩幾個盲先拿一手小對子跟一手帶高張的同花牌對照。總頻率縮了，還是要檢查有什麼牌被換進來。",
    transfer: "5bb 換到 CO，K6s 也該一起蓋嗎？",
    resolution: "CO 的 K6s 推有 +0.393bb，22 是 +0.356bb。後面只剩三家，現在兩手都推，不用在這兩個選項之間二選一。",
  },
  {
    id: "ace-four", title: "10bb UTG 能推 A4s，多兩個盲反而要蓋？",
    tags: ["翻前","ChipEV","UTG","A4s","短碼"],
    nodeIds: [...middle.map(d => seat(d,"UTG")), "c12-LJ","c14-LJ"],
    intro: "八人桌大家等碼，UTG 第一個講。我把幾個很接近的深度放在一起，想試試看拿到 A 小同花能不能只記一個數字",
    question: "10、12、20bb 三個深度，哪一個拿 A4s 開 2bb 跟直接推，兩種都比蓋掉差？",
    options: ["10bb","12bb","20bb"],
    answer: 1,
    feedback: "10bb 推有 0.030bb，20bb 小開有 0.007bb。到了 12bb，小開 −0.032bb、推 −0.064bb，兩種都不想選。20bb 那個多賺的量也相當小。",
    sections: [
      {
        title: "先只看開到 2bb",
        paragraphs: [
          "12bb 開池如果後面有人推，假設不是盲注位推而且其他人都蓋，我還要再補 10bb 去分 26.5bb，需要 37.7% equity。這時候手上有一張 A 可以減少一些 AA、AK，但真的被推了，對方拿比我小的 A 有多少？",
          "再看 20bb 同樣開到 2bb，我能只花一成的籌碼嘗試收下 2.5bb，對方跟進來以後還有 18bb。A4s 在能做出最大同花的面有更多籌碼可以打，不過我也不會把這整個差距都解釋成隱含賠率，因為後面七家的跟注跟反推範圍都在變",
        ],
        chart: chart("UTG 的 A4s，開到 2bb 相對 fold（各列為 bb）", middle,
          d => gap(seat(d,"UTG"),"A4s","R2","F"),"bb"),
      },
      {
        title: "那直接推呢？",
        paragraphs: [
          "把對手跟注範圍先固定，假設被一個非盲注位置接下來有 35% equity。10bb 被接的 EV 是 22.5 × 35% − 10 = −2.125bb，需要大家蓋掉約 45.9% 才能打平。12bb 則是 26.5 × 35% − 12 = −2.725bb，需要約 52.2%。多推 2bb，還要多打蓋六個百分點才夠",
          "這只是固定一個人接、兩個盲都蓋的試算。回去看真實解，推 A4s 從 10bb 到 12bb 少了 0.094bb，剛好跨過 0。另一邊小開又還沒回到打平，所以中間才出現這段兩邊都不想選的深度",
        ],
        chart: chart("UTG 的 A4s，直接推相對 fold", middle,
          d => gap(seat(d,"UTG"),"A4s","RAI","F"),"bb"),
      },
    ],
    rule: "A 小同花要分兩條線記，先找直接推何時掉到 0 以下，再看小開何時開始划算。中間可能有一段要先放棄。",
    transfer: "一樣 12bb，只是前面兩個人蓋掉，輪到 LJ 拿 A4s 呢？",
    resolution: "LJ 直接推 +0.079bb，比開 2bb 的 +0.065bb 高一點。到 14bb，兩者分別變 −0.003bb、+0.023bb。就算還是一樣會玩這手牌，入池的方法也會換。",
  },
  {
    id: "six-crossing", title: "14bb 的 66 能不能推？我先把位置排成一列",
    tags: ["翻前","ChipEV","14bb","66","中對"],
    nodeIds: ["UTG","UTG+1","LJ","HJ","CO","BTN"].map(p => seat(14,p)).concat("c12-LJ","c17-LJ","c20-LJ"),
    intro: "有人問 14bb 拿 66 要小開還是打光，我覺得最有意思的是從 UTG 一路看下去，同樣的 66 竟然可以出現這麼多種分配",
    question: "把 14bb 的 66 從 UTG 挪到 LJ，再挪到 BTN。直接推比開到 2bb 多賺最多的是哪裡？",
    options: ["UTG","LJ","BTN"],
    answer: 2,
    feedback: "UTG 兩個都顯示 0，LJ 推多 0.001bb，BTN 則多了 0.042bb。看起來頻率差很多，但用 EV 排一次，會發現前面那幾格很接近。",
    sections: [
      {
        title: "有幾家會拿兩高張玩這手？",
        paragraphs: [
          "假設我在 BTN，SB 蓋掉。BB 如果跟 2bb 的小開只要再補 1bb，有 18.2% 就夠直接攤牌的價格。我改推 14bb，他就要再補 13bb 去分 29.5bb，需要 44.1%。原本那些要進來看翻牌的兩高張，現在有一部分會陷入兩難",
          "當然小開還有後面三條街，18.2% 不能直接當成跟注標準。另一邊如果我在 UTG，推之前還要再過五個非盲注位置，遇到比我大的對子就麻煩了。這裡我會先問自己，推能讓哪些牌蓋掉，又把多少超對留在對手範圍裡？",
        ],
        chart: chart("14bb，66 第一個入池時直接推的頻率", ["UTG","UTG+1","LJ","HJ","CO","BTN"],
          p => pct(seat(14,p),jam,"66")),
      },
      {
        title: "固定 LJ，只換碼量",
        paragraphs: [
          "LJ 在 12bb 推有 0.755bb、小開 0.742bb。14bb 兩個選項只差 0.001bb，到 17bb 差距一樣小但方向反過來。要是只背 14bb 有幾成推、17bb 有幾成推，很容易把這兩個深度想成完全不同的打法",
          "比較值得修正的是到了 20bb 還是想一次推完。這時候推還有 0.136bb，卻已經比開到 2bb 少 0.084bb。同樣都是正的，替代選項的價值跑得更快",
        ],
        chart: chart("LJ 的 66，直接推減掉開 2bb（各列為 bb）", [12,14,17,20],
          d => gap(seat(d,"LJ"),"66","RAI","R2"),"bb"),
      },
    ],
    rule: "短碼中對先看後面還有幾個人，接著比推跟小開的差距。能推賺錢，跟應該放棄小開，是兩個不同的判斷。",
    transfer: "14bb 的 UTG，既然 66 開到 2bb 跟推都是 0，那還有第三個選項嗎？",
    resolution: "還能蓋掉。這手有約四分之一會蓋，另外大部分小開。在目前顯示精度下三個動作都在打平附近，不用把這個比例當成很精準的分界。",
  },
  {
    id: "deep-queen", title: "我在 BTN 拿 AQo，怎麼 50bb 幾乎不 3b，80bb 又開始加？",
    tags: ["翻前","ChipEV","CO","BTN","深碼","4bet"],
    nodeIds: [50,80].flatMap(d => ["2","3","4","4jam"].map(k => "d" + d + "-CO-BTN-" + k)),
    intro: "CO open 2.3bb，BTN 拿 AQo，其他人都蓋。50bb 的小 3b 尺寸是 6.9bb，80bb 則是 8bb。如果 CO 接下來願意直接推，我要怎麼準備？",
    question: "在 BTN 已經決定小 3b 之後，CO 直接推，哪個深度接下去比較好？",
    options: ["只有 50bb","只有 80bb","兩個都應該跟"],
    answer: 0,
    feedback: "50bb 接下來比蓋掉多 4.023bb，80bb 反而少 3.016bb。差了 7bb 以上。但這兩個數字都要先走到小 3b 被推的分支才成立。",
    sections: [
      {
        title: "先看有多少 AQo 走得到這裡",
        paragraphs: [
          "50bb 面對 open，AQo 只有 1.2% 加到 6.9bb，大概十二組裡面只有 0.14 組。80bb 則有 33.5% 加到 8bb，變成約四組。兩個深度的平跟和小 3b 其實都差不到或等於 0.001bb",
          "如果 CO 只跟，50bb 進翻牌底池有 16.3bb、後手 43.1bb，SPR 約 2.64。80bb 則是 18.5bb、後手 72bb，SPR 約 3.89。就算是同一手牌只換籌碼深度，3b 尺寸跟翻後能玩的空間都跟著改了",
        ],
        chart: chart("CO 開到 2.3bb，BTN 的 AQo 選擇小 3b 的比例", [50,80],
          d => pct("d" + d + "-CO-BTN-2",raise,"AQo")),
      },
      {
        title: "他推的到底是哪一部分？",
        paragraphs: [
          "50bb 接下去要再補 43.1bb 去分 102.5bb，約 42%。80bb 補 72bb 去分 162.5bb，約 44.3%。只差兩個多百分點，但 CO 直接推的比例從 11.8% 降到 2.2%，拿 AQo 自己推的頻率更是從 67% 掉到 0",
          "這代表 80bb 直接推的範圍，少了一批我可以跟他平分的牌。只看到 AQo 不夠解釋整個 EV 差距，但至少我不會直接把 50bb 的接推經驗帶到 80bb",
        ],
        chart: chart("BTN 已小 3b，AQo 面對 CO 直接推，跟注減掉 fold", [50,80],
          d => gap("d" + d + "-CO-BTN-4jam","AQo","C","F"),"bb"),
      },
    ],
    rule: "深碼先拆開對方會拿哪些牌做小 4b、哪些牌直接推，再算自己的跟注門檻。兩種 4b 不能合成同一個範圍。",
    transfer: "那 80bb 的 CO 改成只加到 21bb，BTN 的 AQo 也該蓋嗎？",
    resolution: "解裡全部跟注。補 13bb 去分 44.5bb，跟完還有 59bb。直接 5b jam 的 EV 比跟注低 0.445bb，這次還有位置可以看 Flop。",
  },
  {
    id: "deuces", title: "BTN 拿 22，20bb 能推、50bb 能開，中間呢？",
    tags: ["翻前","ChipEV","BTN","22","口袋對"],
    nodeIds: deep.map(d => seat(d,"BTN")),
    intro: "如果有人問我拿小對子要多深才適合進去抽 set，我會先把自己放到 BTN，因為這個位置有兩個完全不同的理由想玩這手牌",
    question: "前面都蓋掉。17、25、50bb 哪個深度，開小注和直接推都至少比直接棄牌少 0.05bb？",
    options: ["17bb","25bb","50bb"],
    answer: 1,
    feedback: "17bb 推有 0.394bb，50bb 加到 2.3bb 有 0.167bb，卡在中間的 25bb 加到 2.1bb 卻是 −0.097bb，推更低到 −0.312bb。",
    sections: [
      {
        title: "同樣打蓋兩高張，代價不同",
        paragraphs: [
          "22 有點尷尬的地方是就算 BB 只拿 73o，也有兩張高張能反超。只加一個小注，他有機會用很便宜的價格看翻牌。直接推的好處是能把一些這類牌打蓋，問題是對方拿任何其他口袋對接下來，我又只剩兩張 2 可以直接中 set",
          "在 17bb 和 20bb 的解，推都比小開好。到了 25bb 那組，打蓋對方還是只拿到 2.5bb，卻多了 5bb 可能得跟更大的對子打光。注意這裡除了籌碼，也從開 2bb 變 2.1bb，對方怎麼防守會跟著變",
        ],
        chart: chart("BTN 的 22，直接全下相對 fold（各列為 bb）", [17,20,25,30],
          d => gap(seat(d,"BTN"),"22","RAI","F"),"bb"),
      },
      {
        title: "深一點中 set，真的都能打光嗎？",
        paragraphs: [
          "假設我每次都花 2.3bb 看得到翻牌，中 set 或四條的機率大約 11.8%。沒中就直接放棄，完全不算偷盲，那我在有中的時候平均要淨贏 2.3 × 88.2% ÷ 11.8% ≈ 17.2bb 才能打平",
          "這也讓我想到如果我跟對手都有 100bb，他拿兩高張沒中就過牌放棄，後面多出來的碼量不一定有機會拿到。另一邊就算沒中 set，我在 BTN 也能靠位置攤贏一部分底池。所以下面用的是整條線的 EV，沒有直接把有效籌碼當成中牌會拿到的價值",
          "回到 30bb，22 加到 2.1bb 是 −0.004bb，實際上已經非常接近打平。35bb 開到 2.2bb 回到 +0.013bb，50bb 開到 2.3bb 有 +0.167bb，100bb 同樣開到 2.3bb 已經多到 +0.343bb。這些深度的差異，值得接著去看大盲拿什麼牌跟、什麼牌會 3b，還有我們被 3b 以後能不能繼續玩",
        ],
        chart: chart("BTN 的 22，各深度可選的小開相對 fold", deep, d => {
          const key = seat(d,"BTN");
          return gap(key,"22",nodes[key].actions.find(raise).code,"F");
        },"bb"),
      },
    ],
    rule: "小口袋對分開問，直接推能不能賺、便宜進 Flop 能不能賺。兩個都不夠時，就算在 BTN 也可以蓋掉。",
    transfer: "同樣 20bb，如果覺得 22 要抽 set 只開到 2bb，差多少？",
    resolution: "小開 −0.130bb，直接推 +0.142bb，相差 0.272bb。這組解裡願意入池的原因跟拿到便宜看翻牌的機會不同。",
  },
  {
    id: "deep-width", title: "40bb 變成 100bb，UTG 跟 BTN 一起放寬嗎？",
    tags: ["翻前","ChipEV","UTG","BTN","深碼","100bb"],
    nodeIds: longStacks.flatMap(d => [seat(d,"UTG"),seat(d,"BTN")]),
    intro: "深碼我會蠻想多玩一些小對子跟同花連張。但如果這樣就能把原本的開池範圍往外加一圈，UTG 和 BTN 應該都會開得更寬才對",
    question: "固定開到 2.3bb，40bb 和 100bb 兩組解比起來，哪個位置在 100bb 開得更寬？",
    options: ["只有 UTG","只有 BTN","兩個位置都更寬"],
    answer: 1,
    feedback: "UTG 從 19.1% 降到 16.5%，BTN 從 51% 增加到 55.9%。有趣的是 UTG 也有增加小口袋對的開池頻率，怎麼整體反而縮了？",
    sections: [
      {
        title: "把每一格換回組合數，差距才看得出來",
        paragraphs: [
          "UTG 的 22 從 7.5% 開池變 55.5%，多了 48 個百分點，六組合計多 2.88 組。QJo 從 52.5% 掉到 9%，比例差得還比較少，但它有十二組，合計卻少了 5.22 組。光看這兩手牌，總共少開了 2.34 組",
          "再看 ATo，40bb 全開，100bb 只剩 25.5%，少了快九組。我想其中一個原因是，被有位置的 AQ、AJ 跟進來，Flop 同樣中 A，後面有 97.7bb 可以打。這種頂對就算現在領先對方整體的跟注範圍，也未必願意接三條街的大注",
        ],
        chart: chart("UTG 開池比例，五個深度都開到 2.3bb", longStacks,
          d => pct(seat(d,"UTG"),play)),
      },
      {
        title: "換到 BTN，深碼就一定比較賺嗎？",
        paragraphs: [
          "BTN 的 76s 從 40bb 開池有 0.217bb 到 100bb 有 0.442bb。只要盲注跟進來，翻後我都能最後講，面對過牌可以多看一張，也能在有強聽牌時決定要不要把底池做大。這跟 UTG 開完被後位跟注的情況差蠻多",
          "但 BTN 的 ATo 反而從 1.321bb 掉到 1.038bb。這手在兩個深度都是純開，光看開池表會完全看不到這個變化。所以我會分開看，整體可以開哪些牌、某一手牌本身賺多少、被跟注後最想打多大的底池",
        ],
        chart: chart("BTN 開池比例，記得對照同深度的 UTG", longStacks,
          d => pct(seat(d,"BTN"),play)),
      },
    ],
    rule: "深碼研究範圍變化，先固定開池尺寸，再把加進來跟拿掉的牌換算成組合數。檢查容易被壓制的頂對和靠後面幾條街拿價值的牌。",
    transfer: "既然 UTG 的 QJo 開池比例掉這麼多，代表 100bb 開這手一定錯很多嗎？",
    resolution: "兩邊的小開 EV 都顯示 0，這手正好在邊界。頻率差可以拿來解釋範圍怎麼組，想判斷某次決策的代價還要回來比 EV。",
  },
];
