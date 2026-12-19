import data from "./squeeze.json" with {type:"json"};

const depths = [20,30,50];
const lj = "LJ-HJ-BTN";
const late = "BTN-SB-BB";
const blind = "CO-BTN-BB";
const small = "CO-BTN-SB";
const early = "UTG+1-CO-BB";
const root = (spot, depth = 30) => "sq" + depth + "-" + spot;
const path = id => Object.keys(data).filter(k=>k===id || k.startsWith(id+"-"));
const chips = (label,rows,unit="%") => ({label,rows,unit});
const jam = a => a.jam;
const call = a => a.code === "C";
function pct(id,include,hand) {
  const node = data[id];
  return +(100*node.actions.reduce((s,a,i)=>
    include(a) ? s+(hand ? node.hands[hand].freq[i] : a.freq) : s,0)).toFixed(1);
}
const seats = ["LJ","HJ","CO","BTN","SB","BB"];
const afterFlat = seat => root("UTG-UTG+1-"+seat);
const icm = root(late,"i25a");
const pko = root(late,"p25");

export const squeeze = [
  {
    id:"squeeze-depth", title:"LJ open，HJ call，我在 BTN 拿 AQo 要推幾個 bb？",
    intro:"我想把這個 spot 從 20bb 一路看到 50bb。前面一家開池，後面已經有人跟注，這時候再 3b 就是 squeeze。這裡 20bb 用的是非盲位不能 open limp 的解。HJ 前面已經有加注，還是能跟進去。假設我要加注，可以加小也可以直接推",
    tags:["翻前","ChipEV","BTN","squeeze","20bb","30bb","50bb"],
    nodeIds:depths.map(d=>root(lj,d)).concat([20,50].map(d=>root(lj,d)+"-jam")),
    question:"三組解裡面，哪個深度的 AQo 開始有超過一半只跟進去？",
    options:["20bb","30bb","50bb"], answer:2,
    feedback:"20bb 全推。30bb 有 72.4% 推，其他加到 7.4bb。50bb 直接推的頻率歸零，53.4% 跟注，剩下加到 8.1bb。",
    sections:[
      {title:"先把其他人都放回來",paragraphs:[
        "20bb 時 LJ open 2，HJ 跟，含盲注和 ante 已經有 6.5bb。我在 BTN 推出去，如果大家都蓋掉，籌碼會多 32.5%。50bb 的解開到 2.3，底池 7.1bb，整池拿走也只多 14.2%",
        "會不會只是因為大家都蓋掉能多賺的比例變小？我想還要看被跟注的情況。假設兩個盲注都蓋，LJ 跟、HJ 蓋。20bb 我被跟注時兩個人各放 20，另外還有 HJ 的 2 跟 2.5 的盲注加 ante。我需要 20 / 44.5，約 44.9% equity 才能在這個分支打平。50bb 變成 50 / 104.8，約 47.7%。還沒算另外三家也能跟，跟注的範圍也會變",
      ],chart:chips("BTN 的全範圍 jam 頻率",depths.map(d=>[d+"bb",pct(root(lj,d),jam)]))},
      {title:"只看 30bb 的 AQo，會以為推比較好",paragraphs:[
        "結果加到 7.4 跟推 30 的 EV 都是 1.617bb，call 才是少了 0.327bb。50bb 的 call、小 3b 各是 0.694、0.695bb，推只剩 0.564bb。兩個深度差最多的是我可以把哪個選項先拿掉",
        "那是不是深碼兩高張都不推了？50bb 的 AKo 竟然還有 83.6% 直接推。把對方可能接我的 AQ 放回來看，我拿 AQ 跟他平分的情況，換 AK 就能壓制了。這只是其中一個差異。我再看 AKo 加小跟推的 EV 只差 0.001bb，所以不會把這個比例當成非推不可的證據",
      ],chart:chips("50bb 的 AQo，各行動 EV",[["跟注",0.694],["加到 8.1",0.695],["推 50",0.564]],"bb")},
    ],
    rule:"要 squeeze 先算大家都蓋能賺多少，再挑一個被跟注的分支，算自己要幾成 equity。最後拿小 3b 和跟注一起比。",
    transfer:"如果 HJ 也跟注，還能用 44.9% 當 20bb 的門檻嗎？",
    resolution:"三個人都投入 20bb，總共 62.5bb，我需要 32% 才打平這條線。但現在要算 AQo 對兩個跟注範圍的 equity，不能沿用對 LJ 一家的勝率。",
  },
  {
    id:"squeeze-trap", title:"HJ 都只是跟注了，怎麼還會推回來？",
    intro:"30bb，LJ open 2.1，HJ call，CO 蓋，我在 BTN squeeze 到 7.4，兩個盲注都蓋。剩下這兩家還有多少強牌會 4b jam？",
    tags:["翻前","ChipEV","30bb","HJ","LJ","squeeze","back jam"],
    nodeIds:["d30-LJ-HJ-2",...path(root(lj))],
    question:"如果 LJ 蓋牌，HJ 的 4b jam 大約還有多少？",
    options:["不到 2%","約 19%","超過 40%"], answer:1,
    feedback:"LJ 自己有 19.8% 會推，假設 LJ 蓋掉，HJ 也有 18.9% 會推。這兩個百分比的分母不同。",
    sections:[
      {title:"原本 HJ 有幾組 AA？",paragraphs:[
        "回到 LJ 第一次 open。HJ 的 AA 有 23% 會跟，TT 也有 29%。所以只算這兩手，六組各自乘上跟注頻率，就有 1.38 組 AA、1.74 組 TT 留在跟注範圍。這是解裡的等效組合，還沒指定我手上的兩張牌去扣阻擋",
        "有趣的是 BTN 加到 7.4，LJ 蓋掉，HJ 的 TT 全推，AA 卻有 79.1% 只跟。假設翻牌掉 KQ2，TT 看到兩張高牌，AA 還是超對；如果 BTN 拿 KQ，TT 會很希望他現在蓋掉，AA 就沒這麼急。AA 跟注跟直接推也只差 0.001bb",
      ],chart:chips("HJ 面對 7.4bb，LJ 已蓋。各手牌推回去的頻率",["66","TT","AA","A5s"].map(h=>[h,pct(root(lj)+"-raise-F",jam,h)]))},
      {title:"我本來還以為 HJ 的 66 一定比較想面對小 3b",paragraphs:[
        "如果 BTN 從 7.4 改成直接推 30，HJ 拿 66 竟然還是有 32.4% 會接。換成 LJ 的 66 卻是全部蓋掉。這兩家明明都已經投入 2.1，為什麼？",
        "HJ 看到 LJ 蓋掉以後，補 27.9 去爭 64.6，約需要 43.2%，而且後面沒有人。換成 LJ 我只知道兩個盲注都走了，HJ 還在。LJ 這手 call 比 fold 少 0.803bb，HJ 卻只差 0.003bb。多一家能進來是一個很值得檢查的差異，兩個人的範圍和已知資訊也都不同",
      ]},
    ],
    rule:"把平跟者的強牌乘上原本的平跟頻率，再看他遇到 squeeze 會怎麼分流。輪到自己要接時先看後面還有誰。",
    transfer:"能把 LJ 的 19.8% 跟 HJ 的 18.9% 加起來當成我被推的機率嗎？",
    resolution:"HJ 這一欄只算 LJ 已經蓋掉的情況。要合併至少先乘上走到這條線的機率，另外 LJ 跟注後 HJ 再推是另一條線。還得考慮自己手上的 blocker。",
  },
  {
    id:"squeeze-blinds", title:"同樣一個 6.7bb 的池，為什麼小盲蓋快八成？",
    intro:"30bb，CO open 2.1、BTN call。假設我輪流坐到 SB，還有 SB 蓋掉之後的 BB。我們兩家翻後都沒位置，跟進去的差距會多大？",
    tags:["翻前","ChipEV","30bb","SB","BB","overcall","squeeze"],
    nodeIds:[root(small),root(blind),"c30-BB-CO",...path(root(blind)).slice(1)],
    question:"這兩個位置，哪個動作的全範圍頻率差最多？",
    options:["再跟進去","直接推","小 3b"],answer:0,
    feedback:"SB 只有 10.7% 會 overcall，也就是前面有人跟注自己再跟。BB 有 51.5%。兩邊直接推的比例反而都在 8% 左右。",
    sections:[
      {title:"小盲的價格還沒確定",paragraphs:[
        "先假設我在 SB call，BB 會蓋掉。我得補 1.6 去爭 8.3，約 19.3%。換到 BB 我只要補 1.1 去爭 7.8，約 14.1%。都先假設可以一路過牌看完五張",
        "但小盲的假設很強，BB 看到的價格會再便宜一點，而且還可以 squeeze。假設我拿 Q9o 在 SB，call 的 EV 是 −0.347bb；換到 BB 變成 +0.155bb。大盲補完就能看翻牌，兩個位置光是買到的東西就不一樣",
      ],chart:chips("CO open，BTN 跟注後各位置再跟的比例",[["SB",pct(root(small),call)],["BB",pct(root(blind),call)]])},
      {title:"如果 BTN 蓋掉，我在 BB 是不是反而要少跟？",paragraphs:[
        "BTN 蓋掉的話只剩 4.6bb，我一樣補 1.1，門檻變 19.3%。但 BB 跟注卻從 51.5% 增加到 64.9%。K5o 從跟一半左右變成全跟。想了一下，這手牌除了要中 K，還要考慮中了以後有幾家可能拿更好的 K",
        "66 更有趣，只有 CO 一家的時候 call 1.354、推 1.755bb。多 BTN 進來 call 升到 1.635，推反而降到 1.504。多一家可以在我中 set 的時候付錢，也多一家可以接我的 all in。從這兩條線看，不同選項受到的影響剛好相反",
      ],chart:chips("BB 拿 66，推相對跟注多賺多少",[["只對 CO",0.401],["多了 BTN",-0.131]],"bb")},
    ],
    rule:"看 overcall 的價格要一起算進後面是否還能被加注，以及進翻牌之後有幾家會壓制自己。",
    transfer:"如果 SB 跟了，BB 只要補多少去贏多大的池？",
    resolution:"SB 再補 1.6，池子變成 8.3。BB 補 1.1 之後是 9.4，約 11.7%。這次是四人池，不能把剛才三人池的 BB 跟注表貼過去。",
  },
  {
    id:"squeeze-origin", title:"都有人 open、有人跟，BB 怎麼知道要推多寬？",
    intro:"30bb，UTG+1 open、CO call，其他人蓋到 BB。把這兩家一起往後移成 CO open、BTN call。兩次都開 2.1，底池同樣是 6.7bb",
    tags:["翻前","ChipEV","BB","UTG+1","CO","BTN","squeeze"],
    nodeIds:[root(early),root(blind),"d30-UTG+1-CO-2","d30-CO-BTN-2",
      ...[20,50].flatMap(d=>[root(early,d),root(blind,d)])],
    question:"把前兩家都往後移，大盲的哪個動作增加最多？",
    options:["跟注","小 3b","推 30bb"],answer:2,
    feedback:"跟注只從 51.3% 變成 51.5%，小 3b 從 4.0% 到 5.1%，推卻從 4.1% 增加到 8.6%。",
    sections:[
      {title:"我先拿一手看起來適合推的 A5s",paragraphs:[
        "面對 UTG+1 跟 CO，A5s 有 59.5% 全下，換成 CO 跟 BTN 就全推。A 這個 blocker 一直都在，變的是前面兩家可能拿什麼牌",
        "回去看冷跟的那一家，CO 對 UTG+1 跟了 13.5%，BTN 對 CO 則跟到 20.8%。現在假設其中多了一些 KQ 之類的牌，讓它蓋掉可以直接拿走它的 equity。如果多的是藏起來的 AA，結果剛好相反。單看跟進來的百分比還不能下結論",
      ],chart:chips("BB 拿 A5s 推的頻率",[[early,pct(root(early),jam,"A5s")],[blind,pct(root(blind),jam,"A5s")]])},
      {title:"用 K8o 檢查這個解釋",paragraphs:[
        "30bb 的 K8o 對前一組跟注只有 0.007bb，後一組是 0.111bb。假設我只看到兩邊都幾乎全跟，很容易以為沒差。把碼量加到 50bb，前一組跟注變成 −0.077bb，要全蓋，後一組還是 +0.084bb",
        "有趣的是深到 50bb 同樣要再補 1.3 進一個 7.1 的池，單看價格根本分不出來。這時我會特別在意自己中 K 之後，前面兩個範圍裡有幾手 K 比我差還願意多投錢。這也是為什麼我想把開池和跟注兩個位子都記下來",
      ],chart:chips("BB 的 K8o 跟注 EV",[
        ["30 前位組",0.007],["30 後位組",0.111],["50 前位組",-0.077],["50 後位組",0.084]],"bb")},
    ],
    rule:"同樣的底池價格，分別檢查開池和冷跟範圍，再拿邊緣手牌的跟注 EV 試一下這個解釋。",
    transfer:"如果只想知道開池位置的影響，剛剛有做到嗎？",
    resolution:"兩家都換了位置。可以再找 UTG+1 open、BTN call 跟 CO open、BTN call，但就算固定 BTN，他面對兩個位置也會換一套跟注範圍。要再隔離這個因素得固定他的策略重算。",
  },
  {
    id:"squeeze-kicker", title:"SB 多跟一手，大盲還拿 K5o 加到 10.3bb 嗎？",
    intro:"50bb，BTN open 2.3，SB 跟，輪到我。假設我覺得拿一張 K 可以擋到對手的 KK、AK，那 kicker 變大一點應該沒什麼壞處？",
    tags:["翻前","ChipEV","BB","BTN","SB","50bb","squeeze"],
    nodeIds:[root(late,50),"c50-BB-BTN",root(late),root(late,20),
      ...path(root(late,50)).slice(1)],
    question:"多了 SB 跟注，從 K5o 換成 K8o，哪個行動增加的 EV 比較多？",
    options:["跟注","加到 10.3bb","兩者一樣多"],answer:0,
    feedback:"跟注從 0.104 到 0.314，增加 0.210bb。加到 10.3 從 0.101 到 0.243，也進步了，但只增加 0.142bb。",
    sections:[
      {title:"我加注希望誰蓋牌？",paragraphs:[
        "假設對方有 K7，拿 K5 打掉 K7 是讓一手壓制我的牌離開。換成 K8 我反而可能想留他，尤其 Flop 真的出 K 的時候。這是比較 kicker 的例子，還要回去看這些牌實際會不會走到這裡",
        "解裡 K5o 跟注 94%，只有 6% 加注，兩個動作差 0.003bb。我不太會為了這 6% 特別記它。K8o 卻差到 0.071bb。如果我看加注本身有 +0.243bb 就直接選了，反而錯過更賺的跟注",
      ],chart:chips("50bb，跟注比加到 10.3 多賺多少",[["K5o",0.003],["K8o",0.071]],"bb")},
      {title:"把 SB 拿掉再看一次",paragraphs:[
        "SB 蓋掉，只剩 BTN 跟我。K5o 加到 9.8 有 27%，兩個動作差 0.001bb。這次 K8o 也有 1.5% 加注，一樣只差 0.001bb。現在再看剛才的 0.071bb，已經不能只用一張 K 的阻擋效應去解釋，連加注尺寸跟後續需要打的範圍都換了",
        "再把 SB 放回來，換 20bb 非盲位不能 open limp 的解。BTN 開到 2bb，SB 跟，輪到 BB 加小的尺寸是 6bb。K5o 跟注有 0.146bb，加到 6 有 0.139bb。這時 K5o、K8o 都全跟了，但 K8o 跟注比加注多 0.035bb。兩手選擇一樣，換一個動作的代價還是差了五倍",
      ]},
    ],
    rule:"選 3b bluff 時，先比較加注跟跟注的 EV 差距，再列出想讓對方蓋掉的是哪些比我好的牌。",
    transfer:"如果換成 50bb 拿 66，這裡怕看到高張就應該直接推嗎？",
    resolution:"66 加到 10.3 有 2.817bb，全下 2.816bb，跟注 2.334bb。比較有把握的結論是要加注。只憑怕看到高張，還沒有理由排除加小。",
  },
  {
    id:"squeeze-bounty", title:"加了賞金，大盲的 66 更常推，整體卻推得更少？",
    intro:"剩 25%，BTN 32bb open 2，SB 36bb call，我在 BB 有 34bb。八個位置的籌碼都固定，找了一組一般 ICM 解跟一組 PKO 賞金賽的解",
    tags:["翻前","ICM","PKO","非對稱","BB","SB","BTN","squeeze"],
    nodeIds:[icm,pko,"i25a-BTN","p25-BTN","sqi25a-BTN-SB","sqp25-BTN-SB",
      ...[icm,pko].flatMap(k=>[k+"-jam",k+"-jam-F"])],
    question:"我推 34bb，BTN 蓋掉，剩下 SB 跟我打光。我這手有機會直接拿到 SB 的賞金嗎？",
    options:["有，贏了就有","沒有，他比我多 2bb","要看他拿哪手牌"],answer:1,
    feedback:"我贏他還有籌碼，他贏卻能淘汰我。反而是原本的 BTN 比我短，我有機會拿到他的賞金。前面兩家對我來說很不一樣。",
    sections:[
      {title:"先不看 66，整體多出來的是什麼？",paragraphs:[
        "BB 只要再補 1bb 就能看翻牌。一般 ICM 解跟 52.6%，換 PKO 竟然跟到 67%。直接推卻從 14.6% 降到 10.2%。回去看 SB 之前有多少牌走 call，從 6.5% 變成 10.8%，所以兩組解走到我的時候已經是不同的範圍了",
        "再往後看，假設我推，BTN 蓋。SB 願意接的比例從 8.9% 到 15.9%。同樣是 SB 拿 66，前一組全蓋，PKO 這組全接。我想如果我想靠推去拿下這 6bb，就要把他能接多寬重新估一次",
      ],chart:chips("BTN 蓋掉後，SB 接大盲全下的比例",[
        ["ICM",pct(icm+"-jam-F",call)],["PKO",pct(pko+"-jam-F",call)]])},
      {title:"換成我在大盲拿 66",paragraphs:[
        "一般 ICM 我有 68.9% 推，跟注跟推的 EV 其實差不到 0.002 個解庫單位。到了 PKO，推到 98%，這時跟注的 EV 是 0.62432，加到 8.5 是 0.83790，推是 0.85592。光說自己 cover BTN 可以拿賞金，解釋不了為什麼整體推得更少",
        "我的理解是當有人願意接更寬，某些原本靠對方蓋牌獲利的牌會變得更難推，另一些被跟注還有足夠 equity 的牌卻可能更適合推。這兩組解連前面的開池和跟注策略都一起變了，不能直接把差距算成那顆賞金值多少 bb",
      ],chart:chips("大盲拿 66 推的比例",[["ICM",pct(icm,jam,"66")],["PKO",pct(pko,jam,"66")]])},
    ],
    rule:"PKO 多人池先逐一確認哪兩家可以互相淘汰，再檢查願意跟注的牌換了哪些。整體推得少，單手還是可能推得更多。",
    transfer:"假設把我跟 SB 的籌碼互換，還能套用這個結果嗎？",
    resolution:"現在我有 36bb，兩家都比我短。SB 單獨贏我已經拿不到我的賞金，我卻可以拿他的。連誰承擔出局風險都變了，要重找相同賞金和新籌碼分布的解。",
  },
  {
    id:"squeeze-seats", title:"UTG open、UTG+1 call，我往後坐三格，66 多賺多少？",
    intro:"整桌 30bb。UTG 開 2.1，UTG+1 跟，其他人蓋到我。我把 LJ 一路到 BB 的六組解排在一起，想看看同樣是第三家，選牌的差距有多大",
    tags:["翻前","ChipEV","30bb","UTG","UTG+1","squeeze","overcall"],
    nodeIds:seats.map(afterFlat),
    question:"從 LJ 換到 BTN，66 跟注的 EV 增加了。這時候我補進去的籌碼有變少嗎？",
    options:["有，每多一家蓋就更便宜","沒有，兩邊都要補 2.1bb","BTN 可以扣掉已經下的 BB"],answer:1,
    feedback:"兩個位置都補 2.1 去爭 8.8bb，前提是後面都蓋牌。LJ 跟注只有 0.001bb，BTN 卻有 0.467bb。",
    sections:[
      {title:"如果都上了 Flop，我明明都有位置",paragraphs:[
        "假設我在 LJ 跟，後面五家都蓋，翻後 UTG、UTG+1 都要在我前面講話。換成 BTN 也是一樣。所以如果只看已經發出翻牌的三人池，我反而漏掉了自己有多少機會進到這個池",
        "LJ 跟完還有 HJ、CO、BTN、SB、BB。就算沒人 squeeze，只要 BTN 也跟，我就不再是翻後最後講話的人。自己坐到 BTN 的好處是連這種情況也排除了。這幾個解沒有固定後面每家的策略，所以沒辦法把多出來的 0.466bb 全拆給其中一個原因",
      ],chart:chips("各位置整體跟注頻率",seats.map(seat=>[seat,pct(afterFlat(seat),call)]))},
      {title:"換成 TT，少了後面的人反而更想推？",paragraphs:[
        "TT 在 LJ 只有 12.4% 推，還有 22.9% 跟。到 BTN 剩下小 3b 和推，推已經有 46.5%。我原本只想到跟注以後被 squeeze 很麻煩，但如果自己直接推，後面每多一個人，也多一個沒做過任何篩選、有機會醒來拿到 QQ+ 的範圍",
        "再看 EV。LJ 的 TT 跟注 1.643、加到 7.6 有 1.646、推 1.645bb，三個選項其實都很近。換 BTN 跟注有 2.165bb，加到 7.4 卻有 2.357bb。跟注也變賺了，只是加注進步得更多",
      ],chart:chips("TT 推 30bb 的頻率",seats.map(seat=>[seat,pct(afterFlat(seat),jam,"TT")]))},
    ],
    rule:"拿同一組 open 和 call 換位置，先看加注跟跟注各自進步多少，再看兩者的差距。進入盲注後要把投入價格重新算一次。",
    transfer:"BB 的 TT 推了 59.5%，能用同樣理由說一定該推嗎？",
    resolution:"BB 加到 8.9 有 3.091bb，推有 3.092bb，差 0.001bb。BB 已經放了 1bb，跟注又能關閉行動，跟 BTN 同時有價格和位置的差別。這裡比較值得記的是加注比跟注的 2.530bb 高出超過半個大盲。",
  },
];
