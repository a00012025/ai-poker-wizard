import nodes from "./nodes.json" with {type:"json"};

import {pct as share} from "./frequency.js";

const bet = (id, hand) => share(id, a => a.code !== "X", hand);
const fold = id => share(id, a => a.code === "F");
const raise = id => share(id, a => a.code.startsWith("R") || a.jam);
const pct = (label, rows) => ({label, unit:"%", rows});
const lj = "c30-LJ-Ad6s2h";
const btn = "c30-BTN-Ad6s2h";
const wet = "c30-BTN-7d6c5c";
const three = "c30-BB3-7d6c5c";
const threeAce = "c30-BB3-Ad6s2h";
const blind = "c30-SB-7d6c5c";

export const postflop = [
  {
    id:"post-position",
    title:"同樣都是 A62，LJ 開池跟 BTN 開池差在哪？",
    intro:"有效 30bb，前面都蓋牌，open 之後只有 BB call。Flop A♦6♠2♥ 大盲 check 回來，我想先把手牌蓋住看一下這個 spot",
    tags:["翻牌","ChipEV","SRP","LJ","BTN","BB","30bb"],
    nodeIds:[lj, lj+"-X", btn, btn+"-X"],
    question:"如果把開池位置從 LJ 換成 BTN，哪兩個範圍要重看？",
    options:["只換開池範圍，BB 跟注範圍沿用","只換 BB 的防守","開池和 BB 的跟注都要換"],
    answer:2,
    feedback:"BB 面對不同位置 open，能 call 的牌和想拿去 3b 的牌都可能變。兩邊剩下什麼牌走到 Flop 才是我要比較的",
    sections:[
      {title:"大盲 check 完才輪到我", paragraphs:[
        "如果把兩邊的 AA 拿出來看，牌面有一張 A，各自最多都剩 3 個組合。看起來很公平，但 BB 如果有一部分 AA 翻前就 3b，那進到這個 SRP 又會剩幾組？",
        "同樣的道理，在這個面有多少頂對，還要看我拿哪些 Ax open、對方拿哪些 Ax 跟。就算 BTN 比 LJ 多開幾手小 A，如果同時多開更多沒中的牌，整體中 A 的比例也不見得上升",
      ], chart:pct("BB check 後，開池者所有尺寸合計的 c-bet 頻率", [
        ["LJ",bet(lj+"-X")],["BTN",bet(btn+"-X")],
      ])},
      {title:"再往前看一個動作", paragraphs:[
        "結果兩個位置都幾乎全範圍下注。差在哪裡？同樣底池 5.7bb，LJ 拿約 49% 的牌打 1.15bb，但 BTN 只有 15%。再看 4.75bb，LJ 只有約 1%，BTN 卻有 23%。如果我只記得 A high 可以全範圍下注，就會把兩個 spot 打成同一個尺寸",
        `另外我也想確認兩邊是不是都能走到這一步。對 LJ 他先打的頻率是 ${bet(lj)}%，對 BTN 是 ${bet(btn)}%。只有剩下 check 的分支，才會問到我怎麼 c-bet`,
        "為什麼要這麼麻煩？假設大盲習慣把兩對都拿去領打，那他過牌之後我拿 AK 被 check raise 時，要擔心的強牌就少了一塊。就算他領打的總頻率沒改，換一批牌去打也會有差。這是假設的對手，光看這兩個百分比還不知道他是不是這樣打",
      ]},
    ],
    rule:"換開池位置時，先寫出雙方各有哪些牌在翻前被分流，再看大盲 check 完留了什麼給我打",
    transfer:"如果換成 BTN open、SB call、BB 也 call，能直接參考這兩欄嗎？",
    resolution:"多了一家要防守，連 BB 翻前面對的價格都改了。這兩個解只算單挑，要重新找三人池",
  },
  {
    id:"post-price",
    title:"打 1/3 pot，到底要他蓋幾成？",
    intro:"BTN vs BB，30bb。A♦6♠2♥ 跟 7♦6♣5♣，同樣 check 到我，假設我想選三分之一池偷一下",
    tags:["翻牌","ChipEV","SRP","BTN","BB","30bb","底池賠率"],
    nodeIds:[btn+"-X",btn+"-XB",wet+"-X",wet+"-XB"],
    question:"假設我的牌完全沒勝率，被跟注或加注都放棄。打剛好 1/3 pot，相對於直接放棄要多少棄牌率打平？",
    options:["20%","25%","33.3%"],
    answer:1,
    feedback:"底池 3 下注 1，成功一次贏 3，失敗三次各輸 1。四次成功一次就好。20% 則是對方補 1 去贏最後 5 的門檻，還要假設後面不用再投錢",
    sections:[
      {title:"先看大盲怎麼回應", paragraphs:[
        "我想看的是兩個不同的問題。第一個是我隨便拿兩張都能直接收池嗎？第二個是就算打了有賺，有沒有比過牌好？",
        "先看第一個。這兩個解都打 1.9 進 5.7bb，剛好是三分之一池，都讓對方蓋了超過 25%。還有這是大盲對整個下注範圍的反應，我手上拿不同的兩張牌，會擋到的組合也不一樣",
      ],chart:pct("BB 面對小注，分開看 fold 跟 check raise",[
        ["A62 蓋牌",fold(btn+"-XB")],["A62 加注",raise(btn+"-XB")],
        ["765 蓋牌",fold(wet+"-XB")],["765 加注",raise(wet+"-XB")],
      ])},
      {title:"把 check 的價值放回來", paragraphs:[
        "假設底池 3 打 1，他蓋三成，那完全沒中又只打一槍的 EV 是 3 × 0.3 − 1 × 0.7 = 0.2。很容易就想說既然他蓋這麼多，我拿一手有點勝率的牌更該打",
        "但如果拿的是有機會攤贏的 K high 呢？假設 check back 有 0.4 的 EV，打了被繼續時又只剩很少機會贏，那原本看起來很好賺的 0.2 還不夠。這時就要算被跟之後還能多實現多少，以及被加注會不會被迫放掉本來能贏的底池",
        "像在 765 兩張梅花，手上拿 8 就有雙頭順，對方拿 98 已經是天順。看起來都是打完沒收池，被 call 還能看 Turn，遇到很大的 check raise 卻要重新算價格。這也是我會把圖上兩個數字分開看的原因",
      ]},
    ],
    rule:"先算零勝率詐唬的打平點，再把自己過牌能拿到的 EV 和被加注的成本放回去",
    transfer:"如果下注改成 3/4 pot，純空氣和純抓詐分別要多少？",
    resolution:"底池 4 打 3，純空氣需要他蓋 3/7 ≈ 42.9%。假設這是最後一槍，抓詐補 3 贏總池 10，要有 30% 勝率",
  },
  {
    id:"post-suits",
    title:"K72 換成單色面，c-bet 還剩幾成？",
    intro:"30bb BTN open、BB call，Flop K♠7♦2♥。我把 7 跟 2 都換成黑桃，想看誰多了哪些強牌",
    tags:["翻牌","ChipEV","SRP","BTN","BB","30bb","單色面"],
    nodeIds:["c30-BTN-Ks7d2h-X","c30-BTN-Ks7s2s-X","c30-BTN-Ks7d2h-XB","c30-BTN-Ks7s2s-XB"],
    question:"如果 BTN 拿 A♠K♥ 在 K♠7♠2♠，現在有什麼？",
    options:["已經是最大的花","頂對加最大同花聽牌","頂對，只有後門花"],
    answer:1,
    feedback:"手上一張黑桃加牌面三張一共四張，還差一張。A♠ 在我手上，BB 就不可能已經有 A high 的花",
    sections:[
      {title:"一樣叫 AKo，先拆成兩類",paragraphs:[
        "K♠ 在桌上，AKo 還有 9 組，A♠ 配上另外三種 K 有 3 組，剩下沒黑桃的有 6 組。先只看自己的牌和 Flop，帶 A♠ 的 3 組，Turn 還有 9/47 的機會直接出花，沒黑桃那 6 組就算掉黑桃也做不出自己的花",
        "再把原本的 K♠7♦2♥ 放回來。A♠K♥ 這時只有兩張黑桃，後面兩張都出黑桃也湊不滿五張。這手牌連後門花都沒有，同樣是頂對最大的踢腳，能打到 River 的方式差蠻多的",
      ],chart:pct("大盲 check 後 BTN 全範圍下注",[
        ["K♠7♦2♥",bet("c30-BTN-Ks7d2h-X")],["K♠7♠2♠",bet("c30-BTN-Ks7s2s-X")],
      ])},
      {title:"拿到 A♠ 是想打還是想過？",paragraphs:[
        "結果兩個面竟然都接近九成下注。再拆開來看，打 1.15bb 的比例從彩虹面的 80.4% 降到單色面的 58.7%。如果我兩邊都打 1.9bb，大盲 check raise 的比例則從約 25% 降到 9%，跟注從 31% 增加到 53%。這樣看才發現被跟注進 Turn 的情況多了很多",
        "我一開始會想既然擋到對方最強的花，那應該更敢打。但反過來想，大盲有哪些本來落後我，又很願意多付一條街的牌？像 A♠ 配一張不是黑桃的小牌，剛好也被我擋掉了",
        "所以我會先用圖看整體尺寸加起來的結果，再去看單一花色。這裡的手牌統計把 AKo 按到達權重合在一起，沒辦法從 AKo 的平均頻率推出 A♠K♥ 該打幾成。實戰要復盤那一組，我會回原解點開 9 個組合分開比",
      ]},
    ],
    rule:"在單色面先數自己的花色，分開問擋到哪些強牌、又擋掉哪些希望他跟注的牌",
    transfer:"如果改拿 A♥K♥，Flop 還是 K♠7♦2♥，有後門花嗎？",
    resolution:"有，現在已經有三張紅心。只看自己和 Flop，後兩張都紅心的機會是 10/47 × 9/46 ≈ 4.16%，這是發牌機率，沒有把對手範圍或後續棄牌算進去",
  },
  {
    id:"post-stacks",
    title:"剩 20bb 跟 50bb，一樣中超對還差幾槍？",
    intro:"BTN 前面都蓋到我，三個深度都用不能 open limp 的解，開池後 BB 跟注。同樣在 7♦6♣5♣ 拿到 QQ。我想先不看 solver 頻率，試算一下如果想在 River 打光要怎麼下",
    tags:["翻牌","ChipEV","SRP","BTN","BB","20bb","30bb","50bb","SPR"],
    nodeIds:[20,30,50].flatMap(d => ["","-7d6c5c","-7d6c5c-X"].map(suffix => "c"+d+"-BTN"+suffix)),
    question:"如果每一街兩邊都剛好放半池，三條街結束的底池會是 Flop 的幾倍？",
    options:["2.5 倍","4 倍","8 倍"],
    answer:2,
    feedback:"每次下注半池再被跟注，底池就翻倍。三次是 2 × 2 × 2，每人投入 0.5 + 1 + 2 = 3.5 個原始底池",
    sections:[
      {title:"先算如果想打光", paragraphs:[
        "SPR 是有效後手除以底池。假設兩個人 Flop 都還有 3.5 倍底池的籌碼，那三槍半池剛好打完。如果一開始只有 2 倍，打完兩次半池，River 就只剩半個原始底池，對當時的底池來說是 12.5%",
        "反過來算，假設每一街都打當下底池的 x 倍，被跟就變成 1 + 2x 倍。最後整池要等於一開始的 1 + 2 × SPR 倍，所以把這個數字開三次方，減一再除以二，就知道三槍同樣比例該打多少",
      ],chart:pct("三條街剛好打光的等比尺寸，假設過牌、下注、跟注",[
        ["SPR 2",35.5],["SPR 3.5",50],["SPR 8",78.6],
      ])},
      {title:"但我拿 QQ 真的想打三槍嗎？", paragraphs:[
        "先把 98、84 跟 43 寫出來，這些在牌型上已經是順子，但大盲會拿哪些花色跟進來？再拿 87 這種頂對加雙頭順來看，我現在領先，Turn 掉 4、9、7、8 卻都有麻煩",
        "所以我比較想問，如果好幾種 Turn 我都沒那麼想再打，Flop 到底要不要趁還能找一對跟聽牌拿價值先下注？把三個深度的 QQ 單獨拉出來看，這裡每一欄都加總所有尺寸",
        `在 20bb 如果能 limp，原本有些牌可以用 1bb 進來，現在這條路拿掉了。我會先回頭看有多少牌走 raise。這個解 BTN 開到 2bb 的比例是 ${share("c20-BTN",a=>a.code==="R2")}%，拿 QQ 開到 2bb 的比例是 ${share("c20-BTN",a=>a.code==="R2","QQ")}%，下面只看走了這條線的 QQ`,
        `大盲在 20bb 有 ${bet("c20-BTN-7d6c5c")}% 先打，50bb 卻只有 ${bet("c50-BTN-7d6c5c")}%。過牌到我，20bb 的 QQ 有 ${bet("c20-BTN-7d6c5c-X","QQ")}% 下注，30bb 跟 50bb 都在六成多。翻前尺寸、雙方範圍跟翻後先打的牌都變了，不能把這個落差全部解釋成後手變深`,
      ],chart:pct("BB check 後 BTN 的 QQ 下注頻率", [20,30,50].map(d => [d+"bb",bet("c"+d+"-BTN-7d6c5c-X","QQ")]))},
    ],
    rule:"先算每一街如果下注被跟，下一街剩多少比例，再找會讓自己不敢繼續打的牌。能打光跟想打光要分開算",
    transfer:"SPR 3.5，Flop 只打 1/4 pot 被 call，剩下兩槍半池夠嗎？",
    resolution:"Turn 底池 1.5，後手 3.25，兩槍半池只能再投入 0.75 + 1.5 = 2.25。River 會剩下整整一個原始底池沒拿到",
  },
  {
    id:"post-pair",
    title:"大盲 Flop 一次都沒領打，Turn 突然整個範圍都打？",
    intro:"30bb BTN vs BB，A♦6♠2♥ 大盲 check call 1.9bb，Turn 底池 9.5bb。只換一張牌，想看看誰先下注",
    tags:["轉牌","ChipEV","SRP","BTN","BB","30bb","疊牌","Donk"],
    nodeIds:[btn,btn+"-XB",btn+"9c",btn+"6c",btn+"6c-X"],
    question:"9♣ 和 6♣，哪一張讓 BB 開始大量領打？",
    options:["9♣，多了新的兩對","6♣，跟進來的中對變 trips","兩張都接近 range check"],
    answer:1,
    feedback:"兩張都沒有同花，也都沒讓順子完成。差別是 BB 在 Flop 有多少 6x 會選 check call，現在這批牌全部贏過 AK",
    sections:[
      {title:"我想先看大盲怎麼走到這裡", paragraphs:[
        `Flop 還沒有人動作時，大盲的整體 equity 是 ${(nodes[btn].equity.BB*100).toFixed(1)}%。面對 1.9bb 他蓋了 ${fold(btn+"-XB")}%，所以就算 Turn 看起來沒什麼影響，也不能繼續拿 Flop 的範圍去算`,
        "例如 BB 拿 76s 大約八成會跟，65s 七成多會跟。BTN 拿 AA 的確在 Flop 就有 set，但 BTN 也會拿一大堆沒中的牌下注。大盲這邊願意留下來的中對，密度跟翻牌前已經差很多了",
      ],chart:pct("Turn 一發出來，BB 主動下注",[
        ["9♣",bet(btn+"9c")],["6♣",bet(btn+"6c")],
      ])},
      {title:"反而是 KQo 讓我覺得最有趣",paragraphs:[
        "Turn 6♣，BB 的 equity 從另一個 9♣ 分支的 47.7% 變成 57.7%。76s 打半池很合理，但 KQo 這手完全沒中的牌竟然幾乎都要打 1.9bb。拿它去跟 76s 比，兩手牌都想打，想拿到的結果卻很不一樣",
        "我猜是 6x 能讓對手的 Ax 不敢隨便加回來，這時連 K high 都有機會很便宜地打掉一些還能反超的牌。要驗證這個解釋還得看 BTN 對這一注到底蓋了哪些組合。這裡能確定的是 KQo 小注 EV 約 2.884bb，check 約 2.820bb，差距只有 0.064bb",
        "如果只查大盲 check 後的 BTN 策略就很容易看錯，因為這條線在 6♣ 只剩約千分之二會發生。實戰對手如果還是永遠過牌，他會把本來想領打的 6x 一起留下來",
      ]},
    ],
    rule:"轉牌疊中對先數翻牌跟進來的中對，還要看對方會把多少強牌分到領打。很少出現的 check 分支要特別小心",
    transfer:"如果 Flop 改成 check check，Turn 一樣掉 6♣，能照抄嗎？",
    resolution:"不能。BB 沒有蓋掉那五成多的牌，BTN 也選過一次 check back。尤其這個 Flop 解 BTN 幾乎全範圍都打，實戰的雙過分支需要另外估計",
  },
  {
    id:"post-barrel",
    title:"Turn 發 K 跟出花，拿 QQ 反而比較想打哪一張？",
    intro:"BTN 30bb open，BB call。7♦6♣5♣ 大盲過牌，我打 1.9bb 他跟。Turn 又 check 回來，底池 9.5bb",
    tags:["轉牌","ChipEV","SRP","BTN","BB","30bb","超對","二槍"],
    nodeIds:[wet+"-X",wet+"-XB",wet+"2h-X",wet+"Kd-X",wet+"9c-X"],
    question:"2♥、K♦、9♣ 三張轉牌，哪一張 QQ 最常 check back？",
    options:["2♥ 沒改變牌力","9♣ 又有花又有順","K♦ 讓 QQ 變成第二對"],
    answer:2,
    feedback:"有趣的地方是 BTN 全範圍在 K♦ 還蠻常打的，偏偏輪到 QQ 卻幾乎全部過牌",
    sections:[
      {title:"我以為出花應該會少打很多",paragraphs:[
        "9♣ 讓兩張梅花成花，連只有一張 8 的牌都做成順子。反而 K♦ 讓 BTN 很多 AK 變成頂對，直覺上應該是這張會打得比較多",
        "結果把兩邊的頻率加一加，前兩張的差距不到兩個百分點。再看尺寸才發現 9♣ 最常打 3.15bb，K♦ 最常打 5.2bb。2♥ 反而常看到 7.9bb。光看有沒有打會漏掉這整段差異",
      ],chart:pct("BTN 全範圍打第二槍", ["2h","Kd","9c"].map((c,i)=>[["2♥","K♦","9♣"][i],bet(wet+c+"-X")]))},
      {title:"拿 QQ 單獨出來看",paragraphs:[
        "在 K♦ 如果想打價值，原本會付錢的 K high 現在反超了我。更麻煩的是我的 AK 這時可以很開心的下注，有一批新的強牌能去打，QQ 留下來過牌，還能在 River 接住一些 missed draw 的詐唬",
        "那 9♣ 呢？QQ 依然是超對，可以選很小的尺寸。打 3.15bb 約 5.597bb EV，check 5.542bb，差 0.055bb。假設我覺得對方很容易有花就過牌，跟我拿 QQ 在 2♥ 過牌少了約 0.29bb 相比，代價小很多。這是QQ 依到達頻率做的加權比較，有沒有 Q♣ 還是得分開看",
      ],chart:pct("同條線只留 QQ", ["2h","Kd","9c"].map((c,i)=>[["2♥","K♦","9♣"][i],bet(wet+c+"-X","QQ")]))},
    ],
    rule:"Turn 先看新的價值牌是誰，再問手上這一組還有沒有更差的牌會跟。比較頻率時尺寸跟 EV 要一起看",
    transfer:"在 9♣ 如果我有 98s，順子比超對大，是否更應該下注？",
    resolution:"這條線的 98s 約 83% 過牌。自己拿 8 剛好少了一些對方也拿 8 的組合，還要考慮已經輸給同花。打 3.15bb 跟過牌的平均 EV 只差約 0.008bb，不能把頻率排序當成牌力排序",
  },
  {
    id:"post-initiative",
    title:"同樣是大盲先打，哪一次算 donk？",
    intro:"30bb，BTN open 2.1bb。第一次我在 BB 只 call，第二次我 3b 到 8.2bb，BTN 跟進來。兩次都發 A♦6♠2♥",
    tags:["翻牌","ChipEV","SRP","3bet pot","BB","BTN","30bb"],
    nodeIds:[btn,threeAce,threeAce+"-X",threeAce+"-XB"],
    question:"兩次我都沒位置先講。如果都主動打出來，哪一次叫 donk？",
    options:["只有第一次","只有第二次","只要大盲先下注就算"],
    answer:0,
    feedback:"上一街最後一次加注的是誰？第一次 BTN 是最後加注的人，我搶在他前面打。第二次是我自己 3b，所以我打是 c-bet",
    sections:[
      {title:"我把手上的 AA 放回來看", paragraphs:[
        "第一次大盲 check 的頻率幾乎是 100%，第二次卻只剩 1% 左右。我一開始很想用上一街有沒有主動權來記，但如果兩邊翻前拿一模一樣的範圍、進翻牌時底池跟後手也都相同，光是改個名稱怎麼會影響 EV？",
        "A62 剩下 3 組 AA，這三組在 3b 的解裡都找得到，KK 也有 6 組，還有一部分 AKo。回去看兩邊的 equity，大盲從單加注池的 37.9% 上升到 55.3%。原本擔心被對方壓制的牌，換條路進來就不一樣了",
      ],chart:pct("BB 在 A62 第一個動作就下注",[
        ["翻前 call",bet(btn)],["翻前 3b",bet(threeAce)],
      ])},
      {title:"再算打小有多小",paragraphs:[
        "3b pot 的 17.9bb 打 4.5bb 只有四分之一，但被跟一次底池就來到 26.9bb。我一開始有 30bb，翻前放 8.2bb，Flop 再放 4.5bb 就只剩 17.3bb。Turn 只要再打六成多就打完了，Flop 沒有非得先打很大的壓力",
        "有趣的是 BB check 之後，BTN 也只打約 27%。這個分支裡 BB 還有約 53% equity，如果想說對手肯示弱就偷一下，拿 4.5bb 試，會遇到兩成左右的 check raise。這裡看的已經是 BTN 在對方放棄 c-bet 之後補打一槍",
      ]},
    ],
    rule:"記誰先打之前，先看翻前把哪些強牌留給誰，再算這個池打一次小注後還剩幾槍",
    transfer:"如果我把 4.5bb 原封不動拿回第一手單加注池，被跟注後剩多少 SPR？",
    resolution:"5.7 + 9 = 14.7bb，後手 30 − 2.1 − 4.5 = 23.4bb，SPR 約 1.59。跟 3b pot 剩約 0.64 差很多，還沒考慮同樣的錢在這裡已經打了近八成池",
  },
  {
    id:"post-overpair",
    title:"翻牌 765，為什麼 QQ 比 AA 更常直接推？",
    intro:"BTN 2.1bb，BB 3b 到 8.2bb，BTN call。有效 30bb，7♦6♣5♣，我在 BB 剩 21.8bb，底池 17.9bb",
    tags:["翻牌","ChipEV","3bet pot","BB","BTN","30bb","超對"],
    nodeIds:[three,threeAce],
    question:"我拿 QQ，假如對方有 AKo，光是 Turn 直接掉 A 或 K 就讓他反超的機會有多大？",
    options:["6/47","6/45","8/45"],
    answer:1,
    feedback:"已經指定兩邊的手牌，還剩 45 張，A 跟 K 各三張。拿 AA 對同一手 AKo，Turn 發 A 或 K 都不會讓我落後",
    sections:[
      {title:"推了希望他 call 還是 fold？",paragraphs:[
        "如果他拿一手沒中又沒什麼聽牌的兩高張，蓋掉就沒機會反超我了。至於他拿 87 有頂對加雙頭順，跟注的話我現在還是領先，但能不能賺要看攤完兩張牌的勝率和他整個跟注範圍，不能只看現在",
        "拿 AA 的時候就比較不怕兩高張免費看牌。再加上 98s 這種已經成順的牌，希望留下哪些手牌跟 QQ 蠻不一樣的。我先把大盲最強的幾手牌拿出來看，這裡只比較直接推的比例",
      ],chart:pct("BB 第一個動作就 all in", ["AA","KK","QQ","98s"].map(h=>[h,share(three,a=>a.jam,h)]))},
      {title:"如果拿 QQ 沒推，少賺多少？",paragraphs:[
        "結果 QQ 推約 14.315bb，打 13.4bb 約 14.314bb，打半池也是 14.314bb。差距小到我不會根據千分之一個 bb 去排這三個尺寸的好壞，尤其這裡還是把不同花色平均後的值",
        "再把已經中天順的 98s 拉出來，check 約 26.84bb，直接推約 26.34bb，差到半個 bb。我覺得『這個面太濕了先把錢打進去』最大的問題就在這裡，拿到真的不怕很多牌的強牌，有時反而先把願意多付我錢的牌趕走了",
      ]},
    ],
    rule:"先分辨誰需要保護，再用 EV 差距決定哪些選擇值得花時間練。牌越強不一定越急著打光",
    transfer:"如果換回 A♦6♠2♥，QQ 一樣拿去推會怎樣？",
    resolution:"QQ 已經不是超對了，BTN 能拿很多 A 跟。四分之一池平均約 11.13bb，推只剩約 10.26bb，這個差距就大得多了",
  },
  {
    id:"post-blinds",
    title:"小盲 check，手上還有多少 QQ 準備推回來？",
    intro:"30bb 盲注戰，SB open 3.5bb，BB call。Flop 7♦6♣5♣，SB check，BB 在 8bb 裡打了 2bb",
    tags:["翻牌","ChipEV","盲注戰","SB","BB","30bb","check raise"],
    nodeIds:[blind,blind+"-X",blind+"-XB"],
    question:"假設我看到 SB 在這裡拿 QQ 很常 check jam，想估計 BB 會遇到多少組 QQ 推回來，還缺什麼？",
    options:["QQ 在兩高張前面多少勝率","SB 有多少 QQ 會先選 check","只要知道 QQ 一共有六組就夠了"],
    answer:1,
    feedback:"決定先打跟選擇過牌之後遇到下注再推，是兩次不同的篩選。已經主動打掉的 QQ 不會再從 check 裡跑出來",
    sections:[
      {title:"我先站在 BB 想一下",paragraphs:[
        "這手是小盲先加注，我有位置。他過牌我再打，常會直覺覺得他沒什麼牌。但回去看小盲有約 65% 過牌，連 AA 都有約四分之三過牌。我只打四分之一池，遇到他加回來的比例還有兩成左右",
        "那他是拿什麼牌加回來？我把 QQ 跟 AA 拿出來看，乍看之下 QQ 竟然比 AA 更常 jam",
      ],chart:pct("SB 已經 check 又面對 2bb，直接推的比例",["AA","QQ","98s"].map(h=>[h,share(blind+"-XB",a=>a.jam,h)]))},
      {title:"把分母補回來，結果剛好反過來",paragraphs:[
        "QQ 翻牌還有六組，其中約 77% 直接打滿池，過牌後剩約 0.99 組。這裡就算 87% 都推，權重也只有約 0.86 組。AA 過牌留下約 4.53 組，就算只有 46% 推，權重還是有約 2.1 組",
        "這個算法從小盲自己出發，先不指定 BB 的兩張牌。如果今天我在大盲拿 A♣Q♣，兩邊各擋掉三組，還要看剩下的組合各自什麼頻率走這條線。直接把剛才算的兩個數字除以二可能又會有誤差",
      ]},
    ],
    rule:"看對手會不會這樣打，先算他翻前有幾組，再扣掉前幾次已經選別條線的牌，最後才乘這次的頻率",
    transfer:"如果我在 BB 有 98s，SB 不太可能也有天順，因為 98s 會直接打嗎？",
    resolution:"這個解裡 SB 走到翻牌的 98s 本來就只有約 0.56 組，約九成過牌，遇到 2bb 又約九成跟。要分清楚是翻前就少，還是翻後走掉了。還得另查 98o 才能談全部 98",
  },
  {
    id:"post-turn-blinds",
    title:"盲注戰轉牌一張 9♣，有順子跟有兩對誰還想打？",
    intro:"30bb，SB 加到 3.5bb，BB 跟注。7♦6♣5♣ 小盲 check，大盲打 2bb 被跟，Turn 9♣，底池 12bb，又過到大盲",
    tags:["轉牌","ChipEV","盲注戰","SB","BB","30bb","薄價值"],
    nodeIds:[blind+"-XB",blind+"9c",blind+"9c-X"],
    question:"在 BB 這裡，76s、87s、98s，哪一手最常打 3bb？",
    options:["98s 有順子又擋 9","87s 擋到 7","76s 只有兩對"],
    answer:2,
    feedback:"76s 幾乎都打四分之一池，兩手有順子的牌反而都接近六成過牌。再來想為什麼我拿兩對的時候對手會比較容易有一手想跟注的牌",
    sections:[
      {title:"先把順子拆開來看",paragraphs:[
        "牌面 7659，單靠一張 8 已經能排到 56789。87 跟 98 對上其他只有一張 8 的牌常常平分，遇到 T8 會輸，再加上兩張梅花已經成花。那兩手牌都不會有兩張梅花嗎？",
        "7♣ 還在外面，8♣7♣ 剛好可以用 5♣6♣7♣8♣9♣ 做成同花順。這就是只看 87s 這一格容易漏掉的事。98s 則確定沒有梅花組合，兩個平均看起來像，不代表每種花色都一樣",
      ],chart:pct("大盲在 12bb 打 3bb 的比例",["76s","87s","98s"].map(h=>[h,share(blind+"9c-X",a=>a.code==="R3",h)]))},
      {title:"那兩對希望誰繼續？",paragraphs:[
        "76s 沒擋住 9x，還可能被一對跟。另一方面就算對方現在只有兩張高牌帶一張大梅花，River 再掉梅花還是可以超過我。小注讓這些牌付點錢或是直接放棄權益，我猜都比免費看牌有吸引力。這個解釋還需要回到小盲面對 3bb 的節點，看他實際用哪些牌跟",
        "從結果來看，76s 打 3bb 約 7.09bb，過牌 7.03bb，差不到 0.1bb。98s 打跟過都在 9.56bb 左右。如果實戰我怕出花全部都過，這兩手放掉的 EV 還不見得是這條線最值得修正的地方",
      ]},
    ],
    rule:"四張成順的面，先看只有一張關鍵牌的順子能向誰拿價值，再把更大順、同花、平分跟反超機會分開算",
    transfer:"如果 Turn 同樣是 9，但換成 9♥，能把剛才的頻率拿過來嗎？",
    resolution:"9♣8♣ 這時又可能出現，兩張梅花都還沒成花，拿一張梅花也不可能只靠 River 做成花。雙方能跟注跟加注的牌都變了，要另外查解",
  },
  {
    id:"post-face-bet",
    title:"同樣面對大盲打 1/4 pot，為什麼兩邊都蓋兩成多還差這麼多？",
    intro:"換到 BTN 這邊，我 open 2.1bb，BB 3b 到 8.2bb 我跟。有效 30bb，大盲 Flop 在 17.9bb 裡打 4.5bb",
    tags:["翻牌","ChipEV","3bet pot","BTN","BB","30bb","IP 加注"],
    nodeIds:[threeAce+"-B",three+"-B"],
    question:"A♦6♠2♥ 跟 7♦6♣5♣，如果 BTN 蓋掉的比例很接近，BB 在 765 拿沒中的 AK 打 4.5bb 要特別擔心什麼？",
    options:["被跟注跟被推回來，能不能看到 Turn 差很多","代表兩邊 bluff 的 EV 一樣","只要蓋超過兩成就比 check 好"],
    answer:0,
    feedback:"被跟注只要還有後手就可以看 Turn，被推回來要先決定願不願意再放 17.3bb。兩個面真正差很多的是加注頻率",
    sections:[
      {title:"把防守拆開就很明顯了", paragraphs:[
        "A62 的 BTN 約蓋 25%，765 約蓋 23%，看起來差不多。結果 A62 連 AA 都幾乎只跟，765 卻有三成左右的牌直接推，再加上一些加到 13.4bb 的牌，超過三分之一會讓大盲再做一次決定",
        "如果大盲下注只是想便宜地打掉兩高張，遇到後者就蠻麻煩的。被推之後跟注要再補 17.3bb 去贏 17.9 + 21.8 × 2 = 61.5bb，打平大約要 28.1%。AK 兩張都沒中，有沒有帶梅花跟對手推了哪些牌都很重要",
      ],chart:pct("BTN 的加注比例，包含 all in",[
        ["A62",raise(threeAce+"-B")],["765",raise(three+"-B")],
      ])},
      {title:"結果拿天順反而都跟注",paragraphs:[
        "在 765 我拿 88 有超對加雙頭順，遇到更大的超對還能靠 4、9 跟 8 反超。碰到 AK 這種還有兩張高牌的對手，讓他現在放棄也可以。那如果換成 98s 呢？手上有一張 8 還有一張 9，對方同樣拿 98 的組合變少，原本想打蓋的 AK 要反超天順也難很多",
        "這也是我看到 88 約九成直接推，98s 卻幾乎全跟時覺得很有趣的地方。回到 A62，88 連超對都沒有，跟 98s 又完全不一樣了",
      ],chart:pct("765 面對小注，只算直接推", ["88","A7o","77","98s"].map(h=>[h,share(three+"-B",a=>a.jam,h)]))},
    ],
    rule:"復盤自己打小注的 bluff，先看對方蓋多少，再把會被加注、被迫放掉 equity 的牌單獨列出來",
    transfer:"如果我在 BTN 拿 A7o 是頂對，該用 QQ 的策略代替嗎？",
    resolution:"同樣是 765，A7o 約 94% 推，QQ 卻約 97% 跟。Turn 一張 T 已經能讓對手拿 KT 反超 A7，對 QQ 卻未必有影響。保護需求差很多",
  },
];
