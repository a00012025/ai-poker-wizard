import nodes from "./data.js";

function ev(id, hand, code) {
  const node = nodes[id];
  return node.hands[hand].ev[node.actions.findIndex(a => a.code === code)];
}

const change = (id, hand, action, alternative) =>
  +(ev(id, hand, action) - ev(id, hand, alternative)).toFixed(5);

const seats = ["UTG", "UTG+1", "LJ", "HJ"];

export const edges = [
  {
    id:"edge-connectors", title:"JTs 跟 4b 顯示負 EV，怎麼還會跟三成？",
    tags:["ChipEV","80bb","CO","SB","4bet","同花連張"],
    nodeIds:["d80-CO-SB-4","d80-CO-SB-2","d80-CO-SB-3","d80-CO-BB-4"],
    intro:"80bb，CO 開到 2.3bb，SB 3bet 到 10.3bb，BB 蓋牌，CO 4bet 到 22bb。JTs 比 76s、87s 更常拿來 3bet，為什麼碰到 4bet，反而是 JTs 最常蓋？",
    question:"這組解的 JTs 顯示 call −0.028bb，fold −0.035bb。照表上的精度，跟注相對於蓋牌差多少？",
    options:["少 0.028bb","多 0.007bb","少 0.063bb"],
    answer:1,
    feedback:"−0.028 − (−0.035) = +0.007bb。這裡跟注略優於蓋牌。看到負 EV，先確認同一個節點蓋牌的 EV 是多少，才能判斷跟注有沒有損失。",
    sections:[
      {
        title:"為什麼不能把蓋牌 EV 當成 0？",
        paragraphs:[
          "這個節點所有收錄手牌的蓋牌 EV 都是 −0.035bb。如果換成 BB 3bet 到 10.2bb，CO 同樣加到 22bb，蓋牌 EV 則是 −0.012bb。現有輸出無法確認偏移的原因。比較兩個位置時，先各自扣掉該節點的蓋牌 EV。",
          "SB 還要補 11.7bb。跟注後底池 46bb，雙方各剩 58bb。以相同價格看翻牌，76s 跟注比蓋牌多 0.533bb，87s 多 0.423bb，兩手都純跟。JTs 只多 0.007bb，跟和蓋幾乎打平。",
        ],
        chart:{label:"SB 面對 22bb，跟注 EV 減掉棄牌 EV",unit:"bb",rows:["76s","87s","JTs"].map(h=>[h,change("d80-CO-SB-4",h,"C","F")])},
      },
      {
        title:"76s 比較能接 4bet，為什麼反而比較少 3bet？",
        paragraphs:[
          "退回 CO 剛開池的時候。SB 的 JTs 全部 3bet，87s 只加注 38.5%，76s 約 53%。以 87s 來說，原本有四組，3bet 之後只剩 4 × 38.5% = 1.54 組。JTs 有四組走到這裡，即使只跟 34.5%，仍有 1.38 組跟注。兩手牌的跟注率差很多，實際跟進去的組合數卻很接近。",
          "76s 在 854 能翻到順子，還有機會從超對拿到價值。JTs 在 AKQ 也有順子，兩者差在哪？要確認這個解釋，得比較 CO 的 4bet 範圍在這些牌面上有哪些牌願意繼續付錢，再看其他牌面的結果。只挑兩個中順的例子，還解釋不了整體 EV。",
          "更重要的是，CO 面對 3bet 只有約 2% 加到 22bb，另有約 4.6% 直接推。決定該不該 3bet 時，對方蓋牌或跟注後的收益也要算進去。只看遇到 4bet 能不能跟，等於忽略了最常發生的兩種結果。",
        ],
      },
    ],
    rule:"先比較跟注和蓋牌的 EV 差，再用上一輪的 3bet 頻率還原組合數。能接 4bet 是選擇 3bet 手牌時的其中一項考量。",
    transfer:"同一手 JTs 換成 BB，表上跟注 −0.009bb，比 SB 的 −0.028bb 好很多嗎？",
    resolution:"BB 蓋掉是 −0.012bb，跟注相對蓋掉只多 0.003bb。兩個節點各自都接近打平，不能直接拿兩個跟注值相減當成位置優勢。",
  },
  {
    id:"edge-tenth", title:"PKO 差 0.1bb 就能讓大盲幾乎不跟？",
    tags:["PKO","BvB","SB","BB","非對稱","4bet","34bb"],
    nodeIds:["bp25-R3-R7.5","bp25-R3-R7.5-R33.9","bp25-R3-R7.5-R34","bp25-R3-R7.5-R33.9-R34"],
    intro:"SB 36bb 開 3bb，BB 有 34bb 加到 7.5bb。小盲這裡竟然可以回加到 33.9bb 或直接打滿 34bb。第一種尺寸，大盲只跟 1.46%，第二種卻跟 43.37%。",
    question:"SB 加到 33.9bb，BB 有多少比例會繼續？",
    options:["1.46%","43.41%","56.59%"],
    answer:1,
    feedback:"BB 還能推回 34bb，這個動作就佔了 41.95%。把跟注算進來一共 43.41%，跟面對直接推的 43.37% 差不到 0.05 個百分點。",
    sections:[
      {
        title:"BB 只剩 0.1bb 可以再加，這個動作該怎麼算？",
        paragraphs:[
          "BB 要補 26.4bb 才能跟注，也可以把最後 0.1bb 一起推進去。這個全下雖然不到一次完整加注，SB 仍要決定是否再補 0.1bb。跟注後底池 69bb，單看籌碼只需要約 0.145% 勝率。原解中 SB 全部跟注。",
          "要比較兩個尺寸能讓對方蓋掉多少牌，BB 跟注和推回 34bb 都算繼續。再攤開個別手牌看，KJo 面對兩個尺寸都幾乎全蓋，TT 則都願意打光。",
        ],
        chart:{label:"BB 繼續的比例，包含補滿有效碼量",unit:"%",rows:["33.9","34"].map(size=>{
          const fold=nodes["bp25-R3-R7.5-R"+size].actions.find(a=>a.code==="F");
          return [size+"bb",+((1-fold.freq)*100).toFixed(2)];
        })},
      },
      {
        title:"棄牌率這麼接近，兩個尺寸還有差嗎？",
        paragraphs:[
          "比較打蓋的效果可以先合看。但 BB 跟到 33.9bb 還留了 0.1bb，輸掉翻牌前這一輪投入的籌碼，跟整個人出局讓對方拿到賞金，在 PKO 有差別。這裡沒有後續那 0.1bb 的翻後解，不能說留下來一定是為了躲賞金。",
          "再看 SB 的 TT。加到 15、33.9、34bb 的 GTOW EV 分別是 1.70599、1.70546、1.70559，最大差距不到 0.001。平跟卻只有 1.62764。這手牌真正影響收益的決定是要不要 4bet。至於 4bet 後要不要留 0.1bb，影響小得多。",
        ],
      },
    ],
    rule:"比不同尺寸要先決定問題。要看對方有沒有退出就比 fold，要看他還剩幾個籌碼能打翻後才把 call 跟 jam 拆開。",
    transfer:"換到小盲拿 AA，這三個加注尺寸也都差不多，所以選一個就好？",
    resolution:"這次還漏掉跟注。AA 平跟有 6.95198，加到 15bb 只有 6.80815，另外兩個都在 6.66 左右。這組解 AA 直接平跟，跟剛才 TT 的選擇完全不同。",
  },
  {
    id:"edge-queens",title:"泡沫期 SB 開到 3.5bb，為什麼 BB 的 QQ 幾乎只跟？",
    tags:["ICM","BvB","30bb","泡沫期","QQ","BB","SB"],
    nodeIds:["i25-SB","i25-BB-SB","i15-SB","i15-BB-SB","bi15-R3.5-R8","i15-BB-BTN"],
    intro:"八人等碼 30bb，SB 將近九成的牌會入池。乍看之下，BB 拿 QQ 應該很容易加注拿價值。但現在看到的是 SB 開到 3.5bb。那九成裡有多少牌會選這個尺寸？",
    question:"比較泡沫期 SB 開 3.5bb、BTN 開 2bb，哪個對手讓 QQ 平跟比非全下 3b 好得比較明顯？",
    options:["SB","BTN","兩個位置加注都比較好"],
    answer:0,
    feedback:"對小盲跟注的 GTOW EV 是 1.06616，加到 8bb 是 0.87698，相差 0.18918。換成 BTN 開池，跟注跟加到 10bb 差不到 0.001。",
    sections:[
      {
        title:"先把補盲的牌拿掉",
        paragraphs:[
          "千人賽剩 25% 時，SB 約 56.4% 補盲、25.2% 加到 3bb。到了泡沫期，補盲升到 83.4%，加到 3.5bb 只剩 6.2%。一旦看到 SB 加注，BB 要對付的就只剩這 6.2%。",
          "這 6.2% 也不等於最強的 6.2%。AA 只有 4.74% 會這樣開，6 組乘上 4.74% 只剩 0.2844 組。KJo 有 9.18% 會這樣開，12 組乘上去約 1.1 組。這裡還沒扣除 BB 的底牌。",
        ],
      },
      {
        title:"BB 加到 8bb，SB 會用哪些牌繼續？",
        paragraphs:[
          "SB 約 53% 蓋牌、25% 跟注、20% 全下，還有少量加到 16bb。KJo 有九成以上繼續跟，TT 約四分之三會推。QQ 加注確實能從較弱的牌拿到價值。接下來還得問，平跟能保留哪些原本會被打蓋的牌？",
          "平跟後底池 8bb，雙方各剩 26.5bb。加到 8bb 被跟後，底池 17bb，各剩 22bb。前者讓 BB 在有位置的情況下保留更多後續選擇，後者更容易打光。由於各組解的開池和 3bet 尺寸也一起改變，無法把 EV 差距全部歸因於位置或 ICM。",
        ],
        chart:{label:"QQ 非全下 3b 減掉平跟，各自在同節點比較",unit:" GTOW EV",rows:[
          ["剩 25% 對 SB",change("i25-BB-SB","QQ","R7.5","C")],
          ["泡沫對 SB",change("i15-BB-SB","QQ","R8","C")],
          ["泡沫對 BTN",change("i15-BB-BTN","QQ","R10","C")],
        ]},
      },
    ],
    rule:"面對 SB 開池，先分清楚補盲率和加注率。接著把每手牌的組合數乘上該尺寸的使用頻率，才看得出 QQ 加注能向哪些牌拿價值。",
    transfer:"同樣面對泡沫期的 SB 開池，BB 拿 AKo 也應該優先平跟嗎？",
    resolution:"AKo 平跟是 0.87812，加到 8bb 跟推都約 1.03。拿 A 跟 K 各擋掉對手一半 AA 和 KK 的原始組合，而且現在還沒成對。光靠一句泡沫期少打大池，分不出這兩手。",
  },
  {
    id:"edge-cover",title:"拿不到對手的賞金，為什麼 AQo 還是推了將近八成？",
    tags:["PKO","ICM","非對稱","BB","HJ","CO","BTN","34bb"],
    nodeIds:["p25-BB-HJ","p25-BB-CO","p25-BB-BTN","p25-HJ","i25a-HJ","i25a-BB-HJ"],
    intro:"千人賽剩四分之一，BB 有 34bb。輪流讓 HJ（38bb）、CO（24bb）、BTN（32bb）開到 2bb，其他人都蓋牌。只有 HJ 能淘汰 BB，這會怎麼影響 AQo 的選擇？",
    question:"拿 AQo 在這組 PKO 解，面對哪個位置最常直接 3b jam？",
    options:["CO，籌碼最短","BTN，開池最寬","HJ，唯一比 BB 深的對手"],
    answer:2,
    feedback:"對 HJ 推約 79.7%，CO 約 25.6%，BTN 一次都沒推。有趣的是面對 HJ，看起來打得最兇，這一手最高的 EV 其實還是加到 8bb。",
    sections:[
      {
        title:"誰有機會拿到賞金？",
        paragraphs:[
          "BB 推 34bb，就算贏了，HJ 也還剩 4bb。只有 HJ 能在這手牌拿到賞金。HJ 已經投入 2bb，還要補 32bb，跟注後底池為 69.5bb。單看籌碼約需要 46% 勝率。再把賞金算進去，哪些原本會蓋的牌現在值得接？",
          "對照同一組碼量的一般 ICM 解，HJ 開到 2bb 的頻率從約 28.9% 增至 PKO 的 35%。例如 87s 從約 12% 開池變成全開。賞金可能同時讓 HJ 多開一些落後 AQo 的牌，也讓他更願意接推。這裡缺少完整的接推範圍，還不能把多開的牌全部當成會被打蓋的牌。",
        ],
      },
      {
        title:"推得多，推的 EV 就一定最高嗎？",
        paragraphs:[
          "一般賽裡，BB 拿 AQo 平跟的 EV 是 0.54953，加到 8bb 是 0.54691，直接推只有 0.43001。換到 PKO，推跟加到 8bb 只差 0.00022，兩者都比平跟高約 0.05。跨賽制比較時，先在每個節點內算出各行動相差多少。",
          "換成 BTN 開池，BB 有機會拿到賞金，AQo 卻全都加到 8bb。全下的 EV 是 1.29980，加到 8bb 則是 1.34382。即使確認這手牌適合加注，仍要比較小 3bet 能留下哪些較弱的牌。",
        ],
        chart:{label:"PKO 大盲 AQo 面對 HJ open",unit:" GTOW EV",rows:[["跟注","C"],["加到 8","R8"],["推 34","R34"]].map(([name,code])=>[name,ev("p25-BB-HJ","AQo",code)])},
      },
    ],
    rule:"看到賞金賽推得多，先排除自己根本拿不到的賞金，再比小 3b 的 EV，最後檢查對方原本多開了哪些牌。",
    transfer:"面對 HJ 開池，BB 整體也有將近八成會推嗎？",
    resolution:"這是拿 AQo 的條件頻率。整個 BB 範圍只有約 2.81% 直接推。光是 12 組 AQo 乘上 79.66% 就約 9.56 組，還要把其他手牌各自乘回去才能組出整段範圍。",
  },
  {
    id:"edge-ace-king",title:"決賽桌拿 AKo，開池的人往後移一格就改推？",
    tags:["ICM","決賽桌","BB","UTG","UTG+1","LJ","HJ","30bb"],
    nodeIds:["ift-BB-UTG","ift-BB-UTG+1","ift-BB-LJ","ift-BB-HJ","ift-UTG","ift-UTG+1","ift-LJ","ift-HJ"],
    intro:"八人決賽桌，全桌 30bb。固定開池尺寸 2bb，其他人全蓋到 BB。讓 UTG 到 HJ 四個位置輪流開池，BB 可選的 3bet 尺寸都相同。開池範圍越寬，AKo 就越常推嗎？",
    question:"只看大盲手上是 AKo 時，面對下面哪家最常推 30bb？",
    options:["UTG","UTG+1","LJ","HJ"],
    answer:1,
    feedback:"對 UTG 幾乎不推，對 UTG+1 卻推約 78%，到 LJ 又降回約 37%。如果只看 UTG 和 HJ，就會漏掉中間這次反轉。",
    sections:[
      {
        title:"固定底池、位置和下注尺寸",
        paragraphs:[
          "BB 翻後都沒有位置，底池同樣是 4.5bb，除了蓋牌，還能跟注、加到 7bb 或直接推。UTG 到 HJ 開到 2bb 的比例依序約為 16.4%、18.2%、21.6%、26.7%。",
          "A9o 在 UTG 開四成多，到 UTG+1 就全開。QJo 從完全不開變成開四成左右。這兩手都落後 AKo。假如對方遇到全下會蓋，遇到 7bb 卻會跟，兩個尺寸各自賺的是什麼？推能直接拿下底池，小 3bet 則有機會讓被壓制的牌繼續。要比較兩者的收益，還需要知道對手怎麼回應。",
        ],
        chart:{label:"BB 拿 AKo 直接推，依開池位置比較",unit:"%",rows:seats.map(seat=>{
          const n=nodes["ift-BB-"+seat];
          return [seat,+(100*n.hands.AKo.freq[n.actions.findIndex(a=>a.jam)]).toFixed(2)];
        })},
      },
      {
        title:"哪些位置真的會因為選錯行動而損失 EV？",
        paragraphs:[
          "對 UTG，跟注和加到 7bb 的 EV 分別是 0.38542、0.38409，推只有 0.31453。對 UTG+1，跟注是 0.43278，推則有 0.49479。只換一個位置，跟注和全下的優劣就反過來了。",
          "對 LJ，AKo 約四成跟注，跟注 EV 卻比推低 0.04771。這裡可能有 solver 收斂誤差，不需要硬背 37.26% 這個比例。",
          "對 HJ，推跟加到 7bb 只差 0.00010。實戰複習可以先抓最有代價的兩種錯誤，對 UTG 推得太多，以及對 UTG+1 跟得太多。遇到 HJ，才進一步看對方怎麼防守小 3bet。",
        ],
      },
    ],
    rule:"開池率增加，AKo 的全下比例不一定跟著增加。先確認對手範圍多了哪些牌，再比較跟注、小 3bet 和推的 EV 差距。",
    transfer:"面對 UTG+1 開池，QQ 也適合像 AKo 一樣常推嗎？",
    resolution:"同一個節點 QQ 純跟，跟注 0.58186，推只有 0.43290。拿 QQ 不擋 AA、KK，卻已經領先一大批高張。兩手牌能讓對方蓋掉的組合和被跟之後的表現都不同。",
  },
];
