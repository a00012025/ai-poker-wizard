import nodes from "./data.js";
import {gap,handEV,handCombos,pct} from "./frequency.js";
const seats = ["UTG", "UTG+1", "LJ", "HJ"];

export const edges = [
  {
    id:"edge-connectors", title:"JTs 跟 4b 顯示負 EV，怎麼還會跟三成？",
    tags:["ChipEV","80bb","CO","SB","4bet","同花連張"],
    nodeIds:["d80-CO-SB-4","d80-CO-SB-2","d80-CO-SB-3","d80-CO-BB-4"],
    intro:"80bb，CO 開到 2.3bb，SB 3bet 到 10.3bb，BB 蓋牌，CO 4bet 到 22bb。JTs 比 76s、87s 更常拿來 3bet，為什麼碰到 4bet，反而是 JTs 最常蓋？",
    question:"這組解的 JTs 顯示 call −0.028bb，fold −0.035bb。照表上的精度，跟注相對於蓋牌差多少？",
    feedback:"−0.028 − (−0.035) = +0.007bb。這裡跟注略優於蓋牌。看到負 EV，先確認同一個節點蓋牌的 EV 是多少，才能判斷跟注有沒有損失。",
    sections:[
      {
        title:"為什麼不能把蓋牌 EV 當成 0？",
        paragraphs:[
          "這個節點所有收錄手牌的蓋牌 EV 都是 −0.035bb。如果換成 BB 3bet 到 10.2bb，CO 同樣加到 22bb，蓋牌 EV 則是 −0.012bb。現有輸出無法確認偏移的原因。比較兩個位置時，先各自扣掉該節點的蓋牌 EV。",
          "SB 還要補 11.7bb。跟注後底池 46bb，雙方各剩 58bb。以相同價格看翻牌，76s 跟注比蓋牌多 0.533bb，87s 多 0.423bb，兩手都純跟。JTs 只多 0.007bb，跟和蓋幾乎打平。",
        ],
        chart:{label:"SB 面對 22bb，跟注 EV 減掉棄牌 EV",unit:"bb",rows:["76s","87s","JTs"].map(h=>[h,gap("d80-CO-SB-4",h,"C","F")])},
      },
      {
        title:"76s 比較能接 4bet，為什麼反而比較少 3bet？",
        paragraphs:[
          "退回 CO 剛開池的時候。SB 的 JTs 全部 3bet，87s 只加注 38.5%，76s 約 53%。以 87s 來說，原本有四組，3bet 之後剩下 1.54 組。這些牌碰到 4bet 全跟。JTs 四組都走到這裡，卻只跟 34.5%。把兩個動作的比例都乘回去，哪一手會更常出現在翻牌？",
          "那為什麼一開始還要拿 JTs 加注這麼多？CO 面對 3bet 只有約 2% 加到 22bb，另有約 4.6% 直接推。其餘九成多，SB 靠 CO 蓋牌或跟注能賺多少，對第一個決定影響很大。光看能不能接 4bet，會漏掉最常發生的兩種結果。",
        ],
        chart:{
          label:"SB 先 3bet 再跟到 22bb 的組合數，尚未扣除 CO 的底牌",unit:" 組",colors:"call",
          rows:["76s","87s","JTs"].map(h=>[h,handCombos("d80-CO-SB-4",h,"C")]),
          insight:"87s 每次都跟，JTs 約三次才跟一次。算回組合數卻只差 0.16 組，因為 JTs 走到 4bet 這一步的機會高得多。"
        },
      },
      {
        title:"拿掉一張 J，擋掉的都是好消息嗎？",
        paragraphs:[
          "把 CO 加到 22bb 的牌攤開。我們很容易先想到 AA、KK，現在多看三手，ATo、AJo 和 KJo。這三手本來各有 12 組，雖然每手都不到一成會選這個尺寸，加起來卻有 2.46 組，剛好跟 AA 加 KK 一樣多。",
          "假設拿 J♠️T♠️，對手的 AJo 從 12 組變成 9 組，KJo 跟 ATo 也都少四分之一。拿 7♠️6♠️ 則三手都留著。兩手牌都沒有擋到 AA、KK、AK，拿 JTs 卻先擋掉了一部分比較弱的 4bet。",
          "再想一下面對 AJo。J 高的翻牌看起來很好，JTs 中了頂對卻輸踢腳。76s 在 7 高牌面擊中頂對就沒有這個問題。當然還有很多沒中對、甚至乾脆翻出順子的情況。這些例子能解釋為什麼值得檢查對手有哪些 Jx，不能直接拿來算出那 0.533bb。",
        ],
        chart:{
          label:"CO 選 22bb 的部分組合，先不扣掉 SB 的兩張牌",unit:" 組",colors:"raise",
          rows:["ATo","AJo","KJo","AKs"].map(h=>[h,handCombos("d80-CO-SB-3",h,"R22")]),
          insight:"光是 ATo 就有 1.14 組，已經接近 AKs 的 1.4 組。拿到阻擋牌先分清楚，自己希望對手少拿的是哪幾手牌。"
        },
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
    feedback:"BB 還能推回 34bb，這個動作就佔了 41.95%。把跟注算進來一共 43.41%，跟面對直接推的 43.37% 差不到 0.05 個百分點。",
    sections:[
      {
        title:"BB 只剩 0.1bb 可以再加，這個動作該怎麼算？",
        paragraphs:[
          "BB 要補 26.4bb 才能跟注，也可以把最後 0.1bb 一起推進去。這個全下雖然不到一次完整加注，SB 仍要決定是否再補 0.1bb。跟注後底池 69bb，單看籌碼只需要約 0.145% 勝率。原解中 SB 全部跟注。",
          "再攤開個別手牌看，KJo 面對兩個尺寸都幾乎全蓋，TT 則都願意打光。",
        ],
        chart:{label:"BB 繼續的比例，包含補滿有效碼量",unit:"%",rows:["33.9","34"].map(size=>{
          const fold=nodes["bp25-R3-R7.5-R"+size].actions.find(a=>a.code==="F");
          return [size+"bb",+((1-fold.freq)*100).toFixed(2)];
        })},
      },
      {
        title:"棄牌率這麼接近，兩個尺寸還有差嗎？",
        paragraphs:[
          "BB 跟到 33.9bb 還留了 0.1bb。即使輸掉已經投入的籌碼，只要最後這一點還在，對手就拿不到賞金。這裡沒有後續的翻後解，不能據此認定 BB 選擇平跟是為了避免出局。",
          "回到 SB 拿 TT。碰到 BB 加到 7.5bb，SB 可以平跟，也能加到 15、33.9 或 34bb。先把三種加注的 EV 都減掉平跟 EV，看看選錯尺寸的損失和放棄加注相比，哪一個比較大。",
        ],
        chart:{
          label:"SB 拿 TT，各尺寸 4bet 相對於平跟的收益",unit:" GTOW EV",colors:["raise","raise","jam"],after:1,
          rows:["15","33.9","34"].map(s=>[s+"bb",gap("bp25-R3-R7.5","TT","R"+s,"C")]),
          insight:"三個尺寸最多只差 0.00053，改成平跟卻會少賺約 0.078。就 TT 這手牌而言，先把該加注的牌找出來，比研究要不要留下 0.1bb 重要得多。"
        },
      },
      {
        title:"那少數選擇跟到 33.9bb 的牌是什麼？",
        paragraphs:[
          "固定 BB，先看 AQs。如果只看整個範圍的 1.46%，很容易以為每手強牌都有一點點機率留下 0.1bb。攤開 AQs 卻有 53.24% 跟注，其餘推。四組同花牌乘回去，光是這一手就貢獻了約 2.13 組平跟。",
          "換成 ATo，平跟也有一成左右。兩者起手各有幾組？ATo 雖然有十二組，前一步加到 7.5bb 的只剩約 2.05 組。這時候再取一成，最後大概只會看到 0.23 組。",
          "再把 AQs 的 EV 打開。推滿有 3.68321，跟注有 3.68273，只差 0.00048。即使兩個動作各用了一半，也沒辦法從這些數字推論出留下最後一顆籌碼有多賺。相反地，看到對手只跟到 33.9bb，千萬別把拿到 AQs 的可能性排除掉。",
        ],
        chart:{
          label:"BB 先加到 7.5bb，再只跟到 33.9bb 的部分組合",unit:" 組",colors:"call",
          rows:["AQs","ATo","KTs","TT"].map(h=>[h,handCombos("bp25-R3-R7.5-R33.9",h,"C")]),
          insight:"TT 六組都走得到這裡，卻一組也沒平跟，全都把最後 0.1bb 推回去。若改看願不願意打光，這六組又都要算回來。"
        },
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
    feedback:"對小盲跟注的 GTOW EV 是 1.06616，加到 8bb 是 0.87698，相差 0.18918。換成 BTN 開池，跟注跟加到 10bb 差不到 0.001。",
    sections:[
      {
        title:"先把補盲的牌拿掉",
        paragraphs:[
          "千人賽剩 25% 時，SB 約 56.4% 補盲、25.2% 加到 3bb。到了泡沫期，補盲升到 83.4%，加到 3.5bb 只剩 6.2%。一旦看到 SB 加注，BB 要對付的就只剩這 6.2%。",
          "這會是最強的 6.2% 嗎？SB 拿 AA 有 95% 先補盲。六組 AA 乘上 4.74% 的開池頻率，只有約 0.28 組加到 3.5bb。再算一次 KK 和 KJo，看看 QQ 領先和落後的牌各有多少。",
        ],
        chart:{
          label:"泡沫期 SB 加到 3.5bb 的部分手牌組合數，尚未扣除 BB 的底牌",unit:" 組",colors:"raise",after:1,
          rows:["AA","KK","KJo"].map(h=>[h,handCombos("i15-SB",h,"R3.5")]),
          insight:"AA 和 KK 起手各六組，看到 3.5bb 之後，KK 卻有 AA 的七倍多。連 KJo 都比 AA 多。接著看 BB 拿 QQ 再加注，能不能讓 KJo 留下來。"
        },
      },
      {
        title:"BB 加到 8bb，SB 會用哪些牌繼續？",
        paragraphs:[
          "SB 約 53% 蓋牌、25% 跟注、20% 全下，還有少量加到 16bb。KJo 有九成以上繼續跟，TT 約四分之三會推。QQ 加注確實能從較弱的牌拿到價值。接下來還得問，平跟能保留哪些原本會被打蓋的牌？",
          "平跟後底池 8bb，雙方各剩 26.5bb。加到 8bb 被跟後，底池 17bb，各剩 22bb。前者讓 BB 在有位置的情況下保留更多後續選擇，後者更容易打光。由於各組解的開池和 3bet 尺寸也一起改變，無法把 EV 差距全部歸因於位置或 ICM。",
        ],
        chart:{label:"QQ 非全下 3b 減掉平跟，各自在同節點比較",unit:" GTOW EV",rows:[
          ["剩 25% 對 SB",gap("i25-BB-SB","QQ","R7.5","C")],
          ["泡沫對 SB",gap("i15-BB-SB","QQ","R8","C")],
          ["泡沫對 BTN",gap("i15-BB-BTN","QQ","R10","C")],
        ]},
      },
      {
        title:"讓 K8o 蓋掉，QQ 到底是賺還是虧？",
        paragraphs:[
          "看 SB 開到 3.5bb，手上的 K8o 還有約 1.52 組。BB 加到 8bb，其中約 1.45 組直接不玩。換成 KJo，原本約 1.1 組，最後只打掉 0.08 組。同樣是 K 高，兩手面對加注付錢的意願差很多。",
          "先想像 QQ 跟注，翻牌來 8♠️5🔷2❤️。剛才那批會蓋的 K8o，現在拿到頂對，可能願意繼續付錢。換成 K♠️5🔷2❤️，BB 則會希望剛剛有把 K8o 打蓋。讓弱牌留下來，一方面能從它中小對的時候拿價值，另一方面也讓它有機會反超。",
          "再看 KK。加到 8bb 幾乎一組都趕不走，反而常被推回來。拿 QQ 不會擋到 KK，卻把會跟注的 KQo 從原本十二組先擋掉六組。要評估加注可以拿多少價值，除了比較對手各類手牌怎麼回應，也別忘了先把自己手上那兩張 Q 拿掉。",
        ],
        chart:{
          label:"SB 開到 3.5bb 後，遇到 8bb 會蓋掉的部分組合",unit:" 組",colors:"fold",
          rows:["K8o","65o","KJo","KK"].map(h=>[h,handCombos("bi15-R3.5-R8",h,"F")]),
          insight:"打掉 K8o 能避開一張 K，打掉 65o 卻連一張高於 QQ 的牌都沒趕走。即使棄牌率相同，兩種情況剝奪的勝率也不同。"
        },
      },
    ],
    rule:"面對 SB 開池，先分清楚補盲率和加注率。接著把每手牌的組合數乘上該尺寸的使用頻率，才看得出 QQ 加注能向哪些牌拿價值。",
    transfer:"同樣面對泡沫期的 SB 開池，BB 拿 AKo 也應該優先平跟嗎？",
    resolution:"AKo 平跟是 0.87812，加到 8bb 跟推都約 1.03。拿 A 跟 K 各擋掉對手一半 AA 和 KK 的原始組合，而且現在還沒成對。光靠一句泡沫期少打大池，分不出這兩手。",
  },
  {
    id:"edge-cover",title:"PKO 的 BB 拿 AQo，面對 HJ、CO 和 BTN，哪家最常讓你推？",
    tags:["PKO","ICM","非對稱","BB","HJ","CO","BTN","34bb"],
    nodeIds:["p25-BB-HJ","p25-BB-CO","p25-BB-BTN","p25-HJ","i25a-HJ","i25a-BB-HJ"],
    intro:"千人賽剩四分之一，BB 有 34bb。輪流讓 HJ（38bb）、CO（24bb）、BTN（32bb）開到 2bb，其他人都蓋牌。只有 HJ 能淘汰 BB，這會怎麼影響 AQo 的選擇？",
    question:"拿 AQo 在這組 PKO 解，面對哪個位置最常直接 3b jam？",
    feedback:"對 HJ 推約 79.7%，CO 約 25.6%，BTN 一次都沒推。有趣的是面對 HJ，看起來打得最兇，這一手最高的 EV 其實還是加到 8bb。",
    sections:[
      {
        title:"誰有機會拿到賞金？",
        paragraphs:[
          "BB 推 34bb，就算贏了，HJ 也還剩 4bb。反過來，HJ 卻能拿走 BB 的賞金。面對 CO 和 BTN 則剛好相反。假如想拿賞金是 AQo 選擇全下的主要原因，哪兩個位置應該更常看到 BB 推？",
          "先回去看 HJ 怎麼開池。固定這桌的籌碼，HJ 在一般 ICM 解約有 28.9% 開到 2bb，換成 PKO 約 35%。例如 87s 從約 12% 開池變成全開。賞金可能讓 HJ 多開一些落後 AQo 的牌，也可能讓他更願意接推。要知道能多打蓋幾組，還缺 HJ 的完整接推範圍。",
        ],
        chart:{
          label:"PKO 大盲拿 AQo，面對不同位置開到 2bb 的全下頻率",unit:"%",colors:"jam",
          rows:["HJ","CO","BTN"].map(seat=>[seat,pct("p25-BB-"+seat,a=>a.jam,"AQo")]),
          insight:"偏偏對著唯一能淘汰自己的 HJ，BB 最常推。這三個位置的開池範圍和有效碼量也不同，想單看賞金的影響，先固定 HJ 與 BB 的碼量，再換賽制。"
        },
      },
      {
        title:"推得多，推的 EV 就一定最高嗎？",
        paragraphs:[
          "一般賽裡，BB 拿 AQo 平跟的 EV 是 0.54953，加到 8bb 是 0.54691，直接推只有 0.43001。換到 PKO，推跟加到 8bb 只差 0.00022，兩者都比平跟高約 0.05。跨賽制比較時，先在每個節點內算出各行動相差多少。",
          "換成 CO 開池，BB 能拿賞金了。AQo 有 25.6% 直接推到 24bb，其餘加到 7bb。兩個加注尺寸的 EV 只差 0.00085，和對 HJ 一樣接近。",
          "BTN 開池，BB 也有機會拿到賞金，AQo 卻全都加到 8bb。直接推到 32bb 比加到 8bb 少賺 0.04402。遇到這個位置，才特別值得去查小 3bet 能留下哪些較弱的牌。",
        ],
        chart:{label:"PKO 大盲拿 AQo 面對 HJ 開池，各行動的 EV",unit:" GTOW EV",rows:[["跟注","C"],["加到 8","R8"],["推 34","R34"]].map(([name,code])=>[name,handEV("p25-BB-HJ","AQo",code)])},
      },
      {
        title:"同樣拿一張 A 和一張 Q，改成同花呢？",
        paragraphs:[
          "先把 HJ 的籌碼、賞金和開池尺寸全部固定。拿 A♠️Q🔷 和 A♠️Q♠️，對手的 AA 都從六組變三組，QQ 也一樣。兩手都是拿掉一張 A、一張 Q，光用擋住大口袋對的效果，解釋不了 AQs 為什麼一次都沒推。",
          "假設 HJ 跟到 8bb。翻牌是 8♠️5♠️2❤️，A♠️Q🔷 需要轉牌、河牌連來兩張黑桃才有同花，A♠️Q♠️ 現在就有最大同花聽牌。即使對手是 99，後者也能在很多轉牌繼續打。小 3bet 把這種翻後決策留了下來。",
          "當然，推進去一樣可以發完五張，AQs 的同花勝率不會憑空消失。要比的是兩個選項各自增加多少價值。對 HJ，從 AQo 換成 AQs，全下多約 0.13，加到 8bb 卻多約 0.22。真正拉開差距的是後面這個選項。",
        ],
        chart:{
          label:"BB 拿 AQs，小 3bet 比全下多多少 EV",unit:" GTOW EV",colors:null,
          rows:[["HJ","R8","R34"],["CO","R7","R24"],["BTN","R8","R32"]].map(([seat,r,j])=>["對 "+seat,gap("p25-BB-"+seat,"AQs",r,j)]),
          insight:"三個位置，AQs 都選擇小 3bet。即使對手有機會拿走自己的賞金，這手牌仍願意留下一段碼量看翻牌。"
        },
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
    question:"UTG、UTG+1、LJ 和 HJ 分別開池，BB 拿 AKo 面對哪家最常推 30bb？",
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
          "四個位置的開池範圍不一樣，直接比 AKo 推進去能賺多少，會漏掉平跟也可能變得更賺。先在每個位置把推的 EV 減去平跟 EV。正值代表推比較好，負值代表平跟比較好。",
          "對 LJ，AKo 約四成跟注，跟注 EV 卻比推低 0.04771。這裡可能有 solver 收斂誤差，不需要硬背 37.26% 這個比例。",
          "還有第三個選項。對 HJ，推跟加到 7bb 只差 0.00010。實戰複習可以先看兩個比較明顯的錯誤，對 UTG 推得太多，以及對 UTG+1 跟得太多。遇到 HJ，再進一步看對方怎麼防守小 3bet。",
        ],
        chart:{
          label:"決賽桌 BB 拿 AKo，全下 EV 減去平跟 EV",unit:" GTOW EV",
          rows:seats.map(seat=>[seat,gap("ift-BB-"+seat,"AKo","R30","C")]),
          insight:"從 UTG 換到 UTG+1，兩個選項的優劣對換了。再往後移到 LJ，原本七成多的全下頻率降到四成以下，但全下仍然比平跟賺。"
        },
      },
      {
        title:"換成 AKs，為什麼幾乎看不到這個反轉？",
        paragraphs:[
          "同樣拿走一張 A 跟一張 K，四個位置的 AKs 卻都至少有 95% 加到 7bb。先看差最多的 UTG+1。從 AKo 換成 AKs，推進去的 EV 從 0.49479 升到 0.54930。光看這兩個數字，很容易猜同花應該推得更多。",
          "現在把加到 7bb 的 EV 放回來。AKo 是 0.47919，AKs 卻有 0.56613。改成同花，全下多賺約 0.055，小 3bet 多賺約 0.087。多出來的那一段，剛好足以讓 AKs 改選另一個尺寸。",
          "假設對手跟注，底池是 15.5bb，後手 23bb。翻牌 Q♠️8♠️3🔷，A♠️K♠️ 對上 J🔷J❤️，沒中 A 或 K 也還有九張黑桃可以追。A♠️K🔷 想追同花卻得連中兩張。這也是為什麼複習 AK 時，要另外留意沒中對的翻牌還有多少機會繼續。",
        ],
        chart:{
          label:"決賽桌 BB 拿 AKs，全下 EV 減去加到 7bb 的 EV",unit:" GTOW EV",colors:null,
          rows:seats.map(seat=>[seat,gap("ift-BB-"+seat,"AKs","R30","R7")]),
          insight:"四個位置都落在零以下。跟 AKo 放在一起看，最能說明差別的是 UTG+1，拿一樣的點數，改成同花，原本最常推的位置也改用小 3bet。"
        },
      },
    ],
    rule:"開池率增加，AKo 的全下比例不一定跟著增加。先確認對手範圍多了哪些牌，再比較跟注、小 3bet 和推的 EV 差距。",
    transfer:"面對 UTG+1 開池，QQ 也適合像 AKo 一樣常推嗎？",
    resolution:"同一個節點 QQ 純跟，跟注 0.58186，推只有 0.43290。拿 QQ 不擋 AA、KK，卻已經領先一大批高張。兩手牌能讓對方蓋掉的組合和被跟之後的表現都不同。",
  },
];
