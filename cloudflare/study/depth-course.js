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
const nonBlinds = nodes['c40-UTG'].positions.slice(0,6);

export const depthCourse = [
  {
    id: "last-blinds", title: "BTN 推 2bb，為什麼大盲只要一半的勝率就能接？",
    tags: ["翻前","ChipEV","BTN","極短碼"],
    nodeIds: [...micro.map(d => seat(d,"BTN")), "c2-UTG","c3-UTG"],
    intro: "八人桌等碼 2bb，盲注 0.5/1bb，八家 ante 合計 1bb。前面都蓋到 BTN，BTN 推，SB 蓋牌。先從 BB 的角度算一次，再換到 BTN。為什麼兩個人爭的是同一個底池，打平所需的勝率卻差了一倍？",
    question: "BTN 推 2bb，SB 蓋牌。BB 至少要有多少勝率才能跟注？",
    options: ["18.2%","28.6%","36.4%"],
    answer: 0,
    feedback: "兩邊各放 2bb，再加小盲的 0.5bb 和 ante 的 1bb，總共 5.5bb。大盲已經放了 1bb，所以只要再補 1bb。",
    sections: [
      {
        title: "BB 已經投入的 1bb，對跟注門檻影響有多大？",
        paragraphs: [
          "當雙方各有 2bb，BB 只要補 1bb，跟注後底池有 5.5bb，打平需要 1 ÷ 5.5 ≈ 18.2%。換成 3bb，門檻升到 2 ÷ 7.5 ≈ 26.7%。到了 5bb，則是 4 ÷ 11.5 ≈ 34.8%。多了三個大盲，跟注所需的勝率就接近兩倍。",
          "18.2% 的門檻這麼低，BB 可以拿任意兩張接嗎？這還要看 BTN 用哪些牌推。假設某手牌對 BTN 的推牌範圍只有 15% 勝率，跟注 EV 是 5.5 × 15% − 1 = −0.175bb，仍然應該蓋牌。",
        ],
        chart: chart("BTN 全下，BB 跟注打平需要的勝率（各列為 bb）", micro,
          d => +(100 * (d - 1) / (2*d + 1.5)).toFixed(1)),
      },
      {
        title: "同一個底池，BTN 得投入多少？",
        paragraphs: [
          "假設 SB 全蓋、BB 全接，BTN 要投入完整的 2bb，打平需要 2 ÷ 5.5 ≈ 36.4%。兩家最後都放了 2bb，差別在於 BB 早就下了 1bb，蓋牌也拿不回來，BTN 卻可以在投入任何籌碼前就放棄。",
          "實際解裡，SB 也可能接，BTN 有 57.2% 會推。K5o 推有 +0.331bb，22 只有 +0.042bb，65o 則是 −0.376bb。試想兩家都接的情況，22 可能要同時避開三、四種不同的高張。只用單挑的 36.4% 當標準，會漏掉這部分風險。",
          "換到 UTG，後面還有七家。2bb 時 Q9o 推有 +0.057bb，22 卻是 −0.090bb。到 3bb，Q9o 也降到 −0.059bb。這裡比較的是全桌等碼的解。如果只有一人剩 2bb，其他人都很深，後面各家的接推範圍還要重看。",
        ],
        chart: chart("BTN 剩 2bb，各手牌直接推減掉蓋牌", ["K5o","Q9o","22","65o"],
          h => gap("c2-BTN",h,"RAI","F"),"bb"),
      },
    ],
    rule: "算打平勝率時，只算這次決策還得多付的籌碼。換到推牌方，再分開考慮全桌蓋牌、單挑和多人攤牌。",
    transfer: "如果小盲也跟了，BB 還要再補 1bb，賠率怎麼算？",
    resolution: "三家各放 2bb，再加 1bb ante，總共 7bb。小盲先前下的 0.5bb 包含在那 2bb 裡，不要再多算一次。門檻是 1 ÷ 7 ≈ 14.3%，但要看自己的牌在三人底池能分到多少。",
  },
  {
    id: "micro-swap", title: "4bb 推 K6s，5bb 卻換成 22？",
    tags: ["翻前","ChipEV","UTG","極短碼"],
    nodeIds: early.map(d => seat(d,"UTG")).concat("c5-CO"),
    intro: "UTG 在 4bb 約推 28%，5bb 縮到 25%。如果把 4bb 範圍裡 EV 最低的幾手刪掉，能得到 5bb 的推牌範圍嗎？拿 K6s 和 22 驗算一次。",
    question: "4bb 推 K6s 比蓋牌多 0.058bb。到了 5bb，K6s 跟 22 哪一手直接推還是正的？",
    options: ["兩手都推","只有 K6s","只有 22"],
    answer: 2,
    feedback: "K6s 從 +0.058bb 掉到 −0.043bb，22 卻從 −0.079bb 變成 +0.007bb。整體縮緊的同時，還是有牌被加進來。",
    sections: [
      {
        title: "多推 1bb，會讓哪些牌退出？",
        paragraphs: [
          "假設其他人全蓋，只剩 BB 決定接不接。4bb 時，BB 打平需要 3 ÷ 9.5 ≈ 31.6%，5bb 就需要 4 ÷ 11.5 ≈ 34.8%。往前還有六家也要決定是否接推。各家只要調整一小部分手牌，UTG 攤牌時遇到的人數和手牌強度都可能改變。",
          "以 K6s 為例。較弱的 Kx 跟注時，K6s 常能靠踢腳領先。如果跟注範圍收緊，這些原本有利的對局可能會先消失。要驗證這個推論，還得逐家比對手的接推範圍，光看 UTG 的推牌表不夠。",
        ],
        chart: chart("UTG 的 K6s，推相對蓋牌（各列為 bb）", early,
          d => gap(seat(d,"UTG"),"K6s","RAI","F"),"bb"),
      },
      {
        title: "22 會希望有幾個人跟？",
        paragraphs: [
          "假設 22 遇到 AK 和 QJ，六張底牌都已知，牌堆還有 46 張牌。翻牌至少出現一張 A 或 K 的機率約 35%。若連 Q、J 一起算，對手能配對的高張從 6 張增加到 12 張，翻牌至少出現一張的機率就升到約 61%。",
          "這個 61% 只代表對手翻牌配對的機率。22 也可能中 set，轉牌、河牌還會改變勝負，而且第三家跟注讓底池變大。回到 5bb 的解，22 雖然全推，卻只比蓋牌多 0.007bb。這是很接近打平的一手牌。",
          "沿著同一個位置往下看，6bb 和 7bb 的 22 推都約多賺 0.05bb，8bb 接近打平，9bb 又轉負。3bb 到 10bb 之間，22 的全下 EV 兩次跨過 0。K6s 和 22 進出範圍的順序也會跟著變。",
        ],
        chart: chart("UTG 的 22，推相對蓋牌", early,
          d => gap(seat(d,"UTG"),"22","RAI","F"),"bb"),
      },
    ],
    rule: "比較兩個深度時，分別找出新增和移出的手牌。即使整體推得更少，小對子仍可能取代一部分同花高張。",
    transfer: "5bb 換到 CO，K6s 也該一起蓋嗎？",
    resolution: "CO 的 K6s 推有 +0.393bb，22 是 +0.356bb。後面只剩三家，現在兩手都推，不用在這兩個選項之間二選一。",
  },
  {
    id: "ace-four", title: "10bb UTG 能推 A4s，多兩個盲反而要蓋？",
    tags: ["翻前","ChipEV","UTG","A4s","短碼"],
    nodeIds: [...middle.map(d => seat(d,"UTG")), "c12-LJ","c14-LJ"],
    intro: "同樣是八人等碼，UTG 拿 A4s。先把直接推和小開分開看。如果推已經不賺了，小開卻還沒開始賺，中間那段碼量該怎麼打？",
    question: "10、12、20bb 三個深度，哪一個拿 A4s 開 2bb 跟直接推，兩種都比蓋掉差？",
    options: ["10bb","12bb","20bb"],
    answer: 1,
    feedback: "10bb 推有 0.030bb，20bb 小開有 0.007bb。到了 12bb，小開 −0.032bb、推 −0.064bb，兩種都不想選。20bb 那個多賺的量也相當小。",
    sections: [
      {
        title: "先只看開到 2bb",
        paragraphs: [
          "12bb 開到 2bb，若有一名非盲位玩家推，其他人全蓋，UTG 還要補 10bb。跟注後底池為 26.5bb，需要約 37.7% 勝率。拿著 A 確實會減少 AA、AK 的組合，但面對全下時，還得看對方有多少比 A4s 更弱的 Ax。",
          "20bb 同樣開到 2bb，只需投入一成籌碼就有機會直接拿下 2.5bb。被跟注後雙方各剩 18bb，A4s 做成最大同花時也有更多籌碼可贏。這是隱含賠率的一部分。要解釋開池 EV 為何改變，還得把身後七家的跟注與反推範圍算進去。",
        ],
        chart: chart("UTG 的 A4s，開到 2bb 相對 fold（各列為 bb）", middle,
          d => gap(seat(d,"UTG"),"A4s","R2","F"),"bb"),
      },
      {
        title: "那直接推呢？",
        paragraphs: [
          "先固定對手範圍，假設只有一名非盲位玩家跟注，A4s 被跟時有 35% 勝率。10bb 被跟的 EV 是 22.5 × 35% − 10 = −2.125bb，要有約 45.9% 的機會直接收下盲注和 ante 才能打平。12bb 被跟的 EV 變成 26.5 × 35% − 12 = −2.725bb，所需棄牌率升到約 52.2%。多推 2bb，全桌蓋牌的機率得多六個百分點左右才夠。",
          "這個試算只考慮一位非盲位對手跟注。實際解中，A4s 直接推的 EV 從 10bb 到 12bb 下降 0.094bb，剛好由正轉負。12bb 小開同樣虧損，所以這個深度選擇蓋牌。",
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
    id: "six-crossing", title: "14bb 拿 66，從哪個位置開始偏好全下？",
    tags: ["翻前","ChipEV","14bb","66","中對"],
    nodeIds: ["UTG","UTG+1","LJ","HJ","CO","BTN"].map(p => seat(14,p)).concat("c12-LJ","c17-LJ","c20-LJ"),
    intro: "八人桌 14bb，前面都蓋到你。把 66 從 UTG 一路移到 BTN，觀察兩件事。第一，推能不能賺錢？第二，推比小開多賺多少？",
    question: "把 14bb 的 66 從 UTG 挪到 LJ，再挪到 BTN。直接推比開到 2bb 多賺最多的是哪裡？",
    options: ["UTG","LJ","BTN"],
    answer: 2,
    feedback: "UTG 兩個都顯示 0，LJ 推多 0.001bb，BTN 則多了 0.042bb。看起來頻率差很多，但用 EV 排一次，會發現前面那幾格很接近。",
    sections: [
      {
        title: "有幾家會拿兩高張玩這手？",
        paragraphs: [
          "BTN 開到 2bb，SB 蓋牌，BB 只要再補 1bb。假設跟注後就攤牌，門檻是 1 ÷ 5.5 ≈ 18.2%。如果 BTN 改推 14bb，BB 就得補 13bb，跟注後底池 29.5bb，門檻升到 44.1%。原本願意看翻牌的一部分兩高張，現在得直接放棄。",
          "小開被跟之後還有三條街，所以 18.2% 只能用來比較價格。換到 UTG，還有五個非盲位玩家沒行動，遇到更大口袋對的機率也增加了。推能讓一部分兩高張放棄勝率，但比 66 大的口袋對有多少也會蓋掉？這兩個效果要一起評估。",
        ],
        chart: chart("14bb，66 第一個入池時直接推的頻率", ["UTG","UTG+1","LJ","HJ","CO","BTN"],
          p => pct(seat(14,p),jam,"66")),
      },
      {
        title: "固定 LJ，只換碼量",
        paragraphs: [
          "LJ 在 12bb 推有 0.755bb、小開有 0.742bb，相差 0.013bb。14bb 兩者只差 0.001bb，到 17bb 差距仍然很小，領先的行動卻換了。只要兩個選擇的 EV 足夠接近，頻率上很大的變化也可能只對應很小的收益差距。",
          "到了 20bb，直接推仍有 +0.136bb，卻比開到 2bb 少賺 0.084bb。若只檢查推的 EV 有沒有大於 0，就會漏掉小開能多賺的這一段。",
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
    id: "deep-queen", title: "CO 開池，BTN 的 AQo 在 50bb 很少 3bet，80bb 怎麼又加回來了？",
    tags: ["翻前","ChipEV","CO","BTN","深碼","4bet"],
    nodeIds: [50,80].flatMap(d => ["2","3","4","4jam"].map(k => "d" + d + "-CO-BTN-" + k)),
    intro: "CO 開到 2.3bb，BTN 拿 AQo。50bb 可以 3bet 到 6.9bb，80bb 可以加到 8bb。先假設兩盲都蓋，CO 直接推回來。在哪個碼量，BTN 付得起這個價格？",
    question: "BTN 已經做了小 3bet，兩盲蓋牌。面對 CO 全下，在哪個深度跟注比蓋牌更賺？",
    options: ["只有 50bb","只有 80bb","兩個都應該跟"],
    answer: 0,
    feedback: "50bb 跟注比蓋牌多 4.023bb，80bb 卻少 3.016bb。差距超過 7bb。但這是 BTN 已經 3bet、CO 又推回來之後的結果。退回 BTN 第一次行動的時候，3bet 和平跟又差多少？",
    sections: [
      {
        title: "先算有多少組 AQo 會面對 4bet",
        paragraphs: [
          "AQo 有 12 組。50bb 時，BTN 只有 1.2% 會加到 6.9bb，折合 0.14 組。80bb 則有 33.5% 會加到 8bb，約四組。兩個深度的加注頻率差了三十幾個百分點，平跟和小 3bet 的 EV 差距卻都不超過 0.001bb。",
          "如果 CO 只跟，50bb 時翻牌底池有 16.3bb，後手 43.1bb，後手與底池的比值（SPR）約 2.64。80bb 時底池 18.5bb，後手 72bb，SPR 約 3.89。後一種情況下，BTN 能利用位置控制底池的空間更大。",
        ],
        chart: chart("CO 開到 2.3bb，BTN 的 AQo 選擇小 3b 的比例", [50,80],
          d => pct("d" + d + "-CO-BTN-2",raise,"AQo")),
      },
      {
        title: "CO 願意拿哪些牌直接推？",
        paragraphs: [
          "50bb 時，BTN 要補 43.1bb，跟注後底池 102.5bb，需要約 42% 勝率。80bb 時，要補 72bb，跟注後底池 162.5bb，需要約 44.3%。勝率門檻只提高了兩個多百分點，CO 的推牌頻率卻從 11.8% 降至 2.2%。例如 CO 自己拿到 AQo，直接推的比例就從 67% 降到 0。",
          "對方推牌範圍少了 AQo，BTN 就少了一批大多能平分底池的對局。單靠這一手牌無法解釋全部 EV 差距，但足以提醒你，80bb 面對的是另一組範圍。除了算價格，也要重新估計被推時的勝率。",
        ],
        chart: chart("BTN 已小 3b，AQo 面對 CO 直接推，跟注減掉 fold", [50,80],
          d => gap("d" + d + "-CO-BTN-4jam","AQo","C","F"),"bb"),
      },
    ],
    rule: "先把對手的小 4bet 和 4bet jam 分開，再各自算價格。小 4bet 被跟後還有翻後決策，直接推則可以用攤牌勝率和底池賠率比較。",
    transfer: "如果 80bb 的 CO 只加到 21bb，BTN 拿 AQo 也該蓋嗎？",
    resolution: "這次 AQo 全部跟注。BTN 再補 13bb，底池就有 44.5bb，雙方各剩 59bb，BTN 翻後還有位置。直接 5bet jam 的 EV 比跟注低 0.445bb。",
  },
  {
    id: "deuces", title: "BTN 拿 22，20bb 能推、50bb 能開，中間呢？",
    tags: ["翻前","ChipEV","BTN","22","口袋對"],
    nodeIds: deep.map(d => seat(d,"BTN")),
    intro: "前面都蓋到 BTN，拿到 22 有兩個很不同的獲利來源。短碼能直接推，讓一些兩高張放棄看牌的機會。深碼能小開，翻到 set 時有機會贏得大底池。哪一種打法在中間的碼量還能賺錢？",
    question: "前面都蓋掉。17、25、50bb 哪個深度，開小注和直接推都至少比直接棄牌少 0.05bb？",
    options: ["17bb","25bb","50bb"],
    answer: 1,
    feedback: "17bb 推有 0.394bb，50bb 加到 2.3bb 有 0.167bb，卡在中間的 25bb 加到 2.1bb 卻是 −0.097bb，推更低到 −0.312bb。",
    sections: [
      {
        title: "同樣打蓋兩高張，代價不同",
        paragraphs: [
          "即使 BB 只拿 73o，也有兩張高於 2 的牌可以配對。小開讓 BB 有機會便宜看翻牌，直接推則能迫使部分兩高張蓋牌。代價是遇到更大口袋對跟注時，22 通常得靠剩下兩張 2 中 set 才能反超。",
          "在 17bb 和 20bb 的解，推都比小開好。到了 25bb 那組，打蓋對方還是只拿到 2.5bb，卻多了 5bb 可能得跟更大的對子打光。注意這裡除了籌碼，也從開 2bb 變 2.1bb，對方怎麼防守會跟著變。",
        ],
        chart: chart("BTN 的 22，直接全下相對 fold（各列為 bb）", [17,20,25,30],
          d => gap(seat(d,"BTN"),"22","RAI","F"),"bb"),
      },
      {
        title: "深一點中 set，真的都能打光嗎？",
        paragraphs: [
          "做一個簡化試算。假設每次付 2.3bb 都能看到翻牌，沒中 set 或四條就放棄，也完全不計偷盲收益。翻牌命中的機率約 11.8%，所以命中時平均要淨贏 2.3 × 88.2% ÷ 11.8% ≈ 17.2bb 才能打平。",
          "就算雙方都有 100bb，對手拿兩高張沒中就過牌放棄，22 中 set 也未必贏得到 17.2bb。反過來，BTN 沒中 set 也能靠位置便宜攤牌，甚至直接拿下底池。評估小對子能不能開，得把這些結果一起算進去。",
          "30bb 時，22 開到 2.1bb 是 −0.004bb，幾乎打平。35bb 開到 2.2bb 回到 +0.013bb，50bb 開到 2.3bb 有 +0.167bb，100bb 同樣開到 2.3bb 有 +0.343bb。下一步可以固定 BTN 的 22，逐一看 BB 哪些牌會跟、哪些會 3bet，以及 22 面對 3bet 還能不能繼續。",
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
    nodeIds: longStacks.flatMap(d => (d===40||d===100?nonBlinds:["UTG","BTN"]).map(p=>seat(d,p))),
    intro: "籌碼變深，小對子和同花連張中強牌時能贏得更多。照這個邏輯，UTG 和 BTN 都應該開得更寬。但如果原本會開的非同花高張退出更多，整體範圍會怎麼變？",
    question: "固定開到 2.3bb，40bb 和 100bb 兩組解比起來，哪個位置在 100bb 開得更寬？",
    options: ["只有 UTG","只有 BTN","兩個位置都更寬"],
    answer: 1,
    feedback: "UTG 從 19.1% 降到 16.5%，BTN 從 51% 增加到 55.9%。有趣的是 UTG 也有增加小口袋對的開池頻率，怎麼整體反而縮了？",
    sections: [
      {
        title: "把每一格換回組合數，差距才看得出來",
        paragraphs: [
          "UTG 的 22 從 7.5% 開池變 55.5%，多了 48 個百分點，六組合計多 2.88 組。QJo 從 52.5% 掉到 9%，比例差得還比較少，但它有十二組，合計卻少了 5.22 組。光看這兩手牌，總共少開了 2.34 組。",
          "ATo 在 40bb 全開，100bb 只開 25.5%，少了將近九組。考慮被後位的 AQ、AJ 跟注的情況。翻牌同樣中 A，UTG 沒有位置，後面還有 97.7bb 可以打。即使頂對領先整體跟注範圍，也可能在面對連續大注時被更好的踢腳壓制。",
        ],
        chart: chart("UTG 開池比例，五個深度都開到 2.3bb", longStacks,
          d => pct(seat(d,"UTG"),play)),
      },
      {
        title: "換到 BTN，深碼就一定比較賺嗎？",
        paragraphs: [
          "BTN 的 76s 在 40bb 開池有 0.217bb，100bb 增至 0.442bb。當盲位跟注，BTN 翻後一定最後行動。對手過牌時可以免費看下一張，有強聽牌也能主動把底池做大。UTG 被後位跟注時，這兩個選擇都更受限制。",
          "同樣在 BTN，ATo 的開池 EV 卻從 1.321bb 降至 1.038bb。兩個深度都純開，只看範圍表會漏掉這個變化。比較深碼策略時，除了看哪些牌開始入池，也要看原本就會開的牌還能賺多少。",
        ],
        chart: chart("BTN 開池比例，記得對照同深度的 UTG", longStacks,
          d => pct(seat(d,"BTN"),play)),
      },
      {
        title: "整體開得更寬，哪些牌卻賺得更少？",
        paragraphs: [
          "把中間四個位置也放進來。固定八人等碼、開到 2.3bb，比較 40bb 和 100bb。從 UTG 到 CO，五個位置的開池率都下降，只有 BTN 上升。就連 CO 也從 37.0% 略降到 36.3%。CO 身後還有 BTN 能取得位置，這是兩個位置很容易被忽略的差別。",
          "再把 A9o、ATo、AJo、AQo、AKo 各放到六個位置，結果更一致。30 組比較裡，100bb 開到 2.3bb 的 EV 全部比 40bb 低。連 BTN 的 AKo 也從 4.362bb 降到 3.931bb。這些牌常靠一對拿價值，後手多了一倍多，對手卻未必會用更差的一對多付一倍。這能解釋為什麼深碼不一定更有利，但各家防守方式也會改變，還不能單靠這點斷定原因。",
          "反過來，也別把同花連張一律加進去。LJ 的 76s 從全開降到 43%，開池 EV 則從 0.009bb 降到約 0。看到類似的頻率落差，先確認這手牌是不是本來就接近打平。實戰調整可以先問，開池被跟後誰有位置？如果只中一對，後面還能從哪些較弱的牌拿到價值？",
        ],
        chart:{label:"ATo 開到 2.3bb 的 EV 變化，100bb 減 40bb",unit:"bb",rows:nonBlinds.map(p=>{
          const value=d=>{
            const n=nodes[seat(d,p)];
            return n.hands.ATo.ev[n.actions.findIndex(a=>a.code==="R2.3")];
          };
          return [p,+(value(100)-value(40)).toFixed(3)];
        })},
      },
    ],
    rule: "深碼研究範圍變化，先固定開池尺寸，再把加進來跟拿掉的牌換算成組合數。檢查容易被壓制的頂對和靠後面幾條街拿價值的牌。",
    transfer: "既然 UTG 的 QJo 開池比例掉這麼多，代表 100bb 開這手一定錯很多嗎？",
    resolution: "兩邊的小開 EV 都顯示 0，這手正好在邊界。頻率差可以拿來解釋範圍怎麼組，想判斷某次決策的代價還要回來比 EV。",
  },
];
