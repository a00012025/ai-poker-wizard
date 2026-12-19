import matches from "./matchups.json" with {type:"json"};
import samples from "./flops-data.json" with {type:"json"};

const caller = {depth:30,opener:"UTG",defender:"UTG+1",pot:"SRP",role:"oop",family:"all"};
const blind = {...caller,opener:"BTN",defender:"SB",family:"jack"};
const pots = {...caller,depth:50,opener:"CO",defender:"BTN",pot:"4bet"};
const flush = {...pots,depth:30,pot:"3bet",family:"mono"};
const rare = {...pots,opener:"BTN",defender:"BB",role:"ip"};

function compare(base,field,values,label,metric="bet"){
  const {n,count} = samples["30-BTN-ip"].groups[base.family];
  const rows = values.map(v=>{
    const {depth,pot,opener,defender,role,family} = {...base,[field]:v};
    const m=matches.find(x=>x.depth===depth && x.pot===pot && x.opener===opener && x.defender===defender);
    return [field==="depth"?v+"bb":v,m[role].groups[family][metric]];
  });
  return {label:label+" · 各 n = "+n+" 類（"+count+" 種）",unit:"%",rows};
}

export const contrasts=[
  {
    id:"utg-caller",matchup:caller,
    title:"同樣是 UTG 在沒位置時 c-bet，換個跟注者就差一倍？",
    intro:"30bb，UTG 開到 2.1bb，只有一家冷跟，兩個盲注都棄牌。把跟注者從 UTG+1 一路換到 BTN，翻牌都是 UTG 先行，底池也同樣是 6.7bb。那下注頻率為什麼會變？",
    tags:["ChipEV","30bb","SRP","UTG","冷跟","c-bet"],
    question:"平均所有翻牌，UTG 面對哪一家平跟，下注最多？",
    options:["UTG+1","CO","BTN"],answer:2,
    feedback:"對 UTG+1 只打 26.24%，換成 BTN 卻有 59.26%。報表按每類翻牌代表的花色組合數加權，先讓兩條線看到相同的牌面分布。",
    sections:[
      {title:"先看對方跟進來的範圍有多窄",paragraphs:[
        "UTG+1 翻前只跟 4.35%，後面還有六家能 squeeze。BTN 有 14.66% 跟注，後面剩兩家。兩家都會留下部分強牌慢打。拿到 AA 時，UTG+1 有 16% 只跟，BTN 反而有 27.5%。",
        "但 BTN 的跟注範圍寬了三倍多，AA 的跟注頻率較高，不代表它佔整個跟注範圍的比例也較高。再看 AKo，UTG+1 跟了 26.5%，BTN 則全部加注。換成 ATo，UTG+1 全蓋，BTN 跟了一半。假設 UTG 拿 AQ，翻牌開 A73。對上 AKo 踢腳落後，對上 ATo 卻有機會收好幾街價值。",
      ],chart:compare(caller,"defender",["UTG+1","LJ","HJ","CO","BTN"],"UTG 對不同跟注者的下注頻率")},
      {title:"回去專看 A 高的面",paragraphs:[
        "只看單 A 彩虹面，另外兩張都小於 T、不成對，也沒有任何底牌能直接成順。這一組 UTG 對 UTG+1 只打 9.67%，對 BTN 卻打 53.70%，光是小注就佔整個範圍的 40.53%。",
        "這個差距可以從兩頭查。UTG 拿 AQ 時，有多少踢腳較差的 Ax 願意付錢？UTG 沒中對時，小注又能打掉哪些還有機會反超的牌？這張表只列整體頻率，要知道 AQ 本身打幾成，還得看逐手策略。",
      ],chart:compare({...caller,family:"aceDry"},"defender",["UTG+1","BTN"],"A 高彩虹組的 UTG 下注頻率")},
    ],
    rule:"開池後沒位置，先看跟注者身後還有幾家，再查哪些強牌拿去 3bet。這樣才能判斷中頂對時能向哪些踢腳拿價值。",
    transfer:"看全部翻牌，UTG 先行時對 BTN 有 53.45% equity。UTG 過牌後，BTN 的 equity 就是 46.55% 嗎？",
    resolution:"46.55% 是 UTG 尚未行動時的互補值。扣掉 UTG 會下注的部分，BTN 面對過牌範圍的平均 equity 是 49.89%。",
  },
  {
    id:"blind-leads",matchup:blind,
    title:"BTN 開池，哪個盲位在 J、T 高面更常領打？",
    intro:"30bb，BTN 開到 2.1bb，只有 SB 或 BB 跟注。先看 J♦9♥2♥ 這類單 J 或 T 高的翻牌。其餘兩張要小於 T，另排除疊牌、三同花和已經能成順的牌面。",
    tags:["ChipEV","30bb","BTN","SB","BB","donk","J 高"],
    question:"這兩個位置都是翻前跟注、翻後沒位置。哪一個比較常主動領打？",
    options:["小盲","大盲","兩家都不到 1%"],answer:0,
    feedback:"小盲打 27.51%，大盲只有 0.26%。而且這兩欄的下注幾乎都在四成底池以下。",
    sections:[
      {title:"QJo 跟得少，佔跟注範圍的比例卻更高",paragraphs:[
        "拿到 QJo，大盲全跟，小盲只跟 57.5%。但小盲整體只跟 9.61%，大盲卻跟 65.86%。先忽略牌張移除，12 組 QJo 在小盲跟注範圍裡約佔 12 × 57.5% ÷（1,326 × 9.61%）＝5.4%，在大盲卻只佔約 1.4%。所以 J 高面翻出頂對的機會，不能只看單手牌的跟注率。",
        "另外，SB 拿 AA 有 31.5% 會只跟，BB 的 AA 則全部加注。回到這組翻牌，SB 的整體 equity 有 49.87%，BB 只有 42.94%。當然不能只靠 AA 那幾組解釋完整個差距。",
      ],chart:compare(blind,"defender",["SB","BB"],"J、T 高組，盲注先打的比例")},
      {title:"頂對先打小注，想讓哪手牌付錢？",paragraphs:[
        "J♦9♥2♥，小盲拿 Q♣J♠，BTN 拿 A♠K♣。雙方過牌，AK 就能免費追六張 A、K。小盲先打小注，AK 若跟，要先付錢看轉牌。若蓋，QJ 就不用再躲這六張牌。",
        "把牌面換成 A96 彩虹，QJ 連一對都沒有，AK 卻中頂對頂踢腳。剛才領打想達成的兩件事都做不到。看整組單 A 彩虹面，小盲領打也只剩 2.21%。",
      ],chart:compare({...blind,family:"aceDry"},"defender",["SB","BB"],"A 高彩虹組，盲注先打的比例")},
    ],
    rule:"比較兩個盲位時，先算頂對佔各自跟注範圍的比例，再找哪些成牌容易被高張反超，值得先收一筆小注。",
    transfer:"BB 翻前已投入比較多，兩手翻牌底池也一樣大嗎？",
    resolution:"SB 跟的時候 BB 留下 1bb，底池 6.2bb。BB 跟的時候 SB 留下 0.5bb，底池 5.7bb。後手雖然一樣，後手跟底池的比例已經不同。",
  },
  {
    id:"co-pots",matchup:pots,
    title:"CO 從 0.5% 打到快 95%，翻前只差一個動作？",
    intro:"50bb，CO 開到 2.3bb，BTN 3bet 到 6.9bb，盲注都蓋。接下來比較兩條線。第一條 CO 只跟，第二條 CO 4bet 到 15bb，BTN 跟。翻牌都由 CO 先行。",
    tags:["ChipEV","50bb","CO","BTN","3bet","4bet","SPR"],
    question:"CO 跟了 6.9bb 的 3bet，翻牌平均會領打幾成？",
    options:["幾乎都過牌","約一半","幾乎全打"],answer:0,
    feedback:"CO 跟 3bet 之後領打 0.50%。改成 CO 4bet、BTN 跟，CO 的 c-bet 頻率卻有 94.91%。",
    sections:[
      {title:"把 AA 在哪一邊找出來",paragraphs:[
        "BTN 拿 AA 全部 3bet 到 6.9bb。CO 拿 AA 則全部 4bet 到 15bb，拿 QQ 一部分加到 15bb，其餘直接推。所以 CO 如果只跟，範圍裡連 AA、QQ 都沒有，BTN 卻還有 AA。走這條線，CO 的全翻牌平均 equity 是 42.53%。",
        "改走 4bet，CO 就獨佔 AA 嗎？BTN 面對 15bb，拿 AA 全部只跟，QQ 反而約九成直接推。這次雙方都有 AA，CO 整體 equity 升到 56.85%。比較兩邊的強牌時，還要查有多少口袋對翻前就推了，根本看不到翻牌。",
      ],chart:compare(pots,"pot",["SRP","3bet","4bet"],"CO 第一個動作下注的比例")},
      {title:"都快全打了，要打到多大？",paragraphs:[
        "跟 3bet 時，後手 43.1bb、底池 16.3bb，後手與底池的比值（SPR）約 2.64。換成 4bet pot，SPR 只有 35 ÷ 32.5 ≈ 1.08。假設 CO 先打三成池，BTN 跟，轉牌底池 52bb，後手只剩 25.25bb，不到半池就能打光。",
        "這個 4bet pot，CO 用四成池以內的小注就佔整個範圍的 85.21%。但只看三連面，排除三同花後，小注降到 53.14%，總下注還有 88.52%。兩者相減，有 35.38% 的範圍改用超過四成池的尺寸。再查逐手策略時，值得看哪些超對想先向順聽收大注。",
      ],chart:compare({...pots,family:"run"},"pot",["SRP","3bet","4bet"],"連號組，CO 下四成池以內的頻率","small")},
    ],
    rule:"比較不同底池時把最後一次加注者、兩邊還有哪些超對和剩多少後手一起寫出來。高頻下注還要拆尺寸。",
    transfer:"3bet pot 裡，CO 過牌後 BTN 打 82.12%。用 100% 減掉這個數字，就是 CO 的領打率嗎？",
    resolution:"CO 先決定要不要領打。只有 CO 過牌，BTN 才能選擇下注或跟著過牌。17.88% 是 BTN 跟著過牌看轉牌的比例。",
  },
  {
    id:"mono-lead",matchup:flush,
    title:"翻牌三同花，為什麼 CO 的 equity 更高，領打卻更少？",
    intro:"CO 開池，BTN 3bet，只有 CO 跟。30bb 時從 2.1bb 加到 6.3bb，50bb 時從 2.3bb 加到 6.9bb。只看翻牌三同花，CO 在哪個碼量更常先下注？",
    tags:["ChipEV","30bb","50bb","CO","BTN","3bet","單色面","donk"],
    question:"CO 的平均 equity 從 30bb 的 42.10% 增加到 50bb 的 44.02%。那領打頻率呢？",
    options:["也增加","從接近兩成掉到不到 3%","都在一半左右"],answer:1,
    feedback:"30bb 打 17.81%，50bb 只打 2.90%。如果把這組 equity 當作要打幾成的依據，連變化方向都會猜錯。",
    sections:[
      {title:"先看 AA 是哪一邊在慢打",paragraphs:[
        "30bb 時，BTN 拿 AA 面對 CO 開池全部只跟，根本不會加到 6.3bb。反過來，CO 拿 AA 面對這個 3bet 也全部只跟。所以走到 BTN 3bet、CO 跟的翻牌，只有 CO 有 AA。50bb 時剛好倒過來，BTN 的 AA 會 3bet，CO 的 AA 會 4bet。這次只有 BTN 還拿得到 AA。",
        "假設 Flop K♥J♥2♥，AA 的六組裡有三組帶 A♥，現在是超對加堅果同花聽牌。另外三組沒有紅心。面對加注，帶 A♥ 的三組就算已經落後成花，轉牌還有機會反超。把六組混在一起算平均，就看不出這個差別。",
      ],chart:compare(flush,"depth",[30,50],"三同花組，CO 領打的比例")},
      {title:"CO 過牌，BTN 會少打嗎？",paragraphs:[
        "CO 過牌後，BTN 在 30bb 打 79.13%，50bb 打 79.71%，都接近八成。反過來算 CO 領打三成池被跟的情況。30bb 剩 23.7 − 4.53 = 19.17bb，底池 24.16bb，轉牌推不到八成池。50bb 剩 38.21bb，底池 26.08bb，轉牌要推將近一倍半底池。",
        "AA 留在哪一邊、領打被跟後剩多少籌碼，都值得查。但三同花裡還有 A 高面，這時誰都拿不到同花色的 A。要驗證帶 A♥ 的 AA 對領打有多少影響，得固定 K♥J♥2♥ 這一面，分開看六組 AA 的策略。",
      ],chart:compare({...flush,role:"ip"},"depth",[30,50],"三同花組，CO 過牌後 BTN 的下注頻率")},
    ],
    rule:"遇到單色面，先找同花色的 A 會在哪些組合裡。再算下注被跟後的 SPR，最後才看整體 equity 能解釋多少。",
    transfer:"30bb 這個領打策略主要是直接推嗎？",
    resolution:"領打 17.81% 裡面，17.45 個百分點是四成池以內。大的尺寸合計只剩 0.36 個百分點，還不確定其中多少是全下。",
  },
  {
    id:"rare-fourbet",matchup:rare,
    title:"99.75% 都會 c-bet，這條線值得優先練嗎？",
    intro:"50bb，BTN 開到 2.3bb，BB 加到 9.8bb，BTN 再加到 18bb，BB 跟。底池 37.5bb。大盲過牌後，BTN 平均下注 99.75%。要把它當成實戰規則，先回頭看翻前。",
    tags:["ChipEV","50bb","80bb","BTN","BB","4bet","低頻分支"],
    question:"如果要決定這個策略值不值得優先練，還少看哪個數字？",
    options:["BTN 翻前有多少牌真的加到 18","有沒有剛好 100%","只要看底池大小"],answer:0,
    feedback:"BTN 面對 9.8，只有 0.0106% 加到 18。這個 4bet 尺寸幾乎用不到。練習時，應該優先看 BTN 更常採用的行動。",
    sections:[
      {title:"1,755 類翻牌很完整，怎麼還是要小心？",paragraphs:[
        "BTN 在這條線平均有 69.63% equity。這麼高，應該有很多 AA 吧？實際上 BTN 面對 9.8bb，AA 全跟，AKo 全推。整個範圍有 9.087% 會直接推，這些牌和只跟的 AA 都不會出現在這個 4bet pot。",
        "如果已經面對這個 3b 一萬次，照 0.0106% 的比例只會加到 18 約一次。還得 BB 願意跟，Flop 再過牌才輪到 BTN。完整列舉翻牌不會讓一條極少走到的線變得常見，這種小權重分支的策略對求解細節也可能很敏感。",
      ],chart:compare(rare,"depth",[50,80],"BB 過牌後，BTN 在 4bet pot 的下注比例")},
      {title:"換成 80bb，這個 4bet 尺寸常用得多",paragraphs:[
        "80bb，BTN 同樣開到 2.3bb，BB 加到 10.2bb，BTN 加到 22bb 的頻率是 2.6057%。拿到 AA 有 17.5% 會用這個尺寸。BB 跟了以後，SPR 約 58 ÷ 45.5 ≈ 1.27，比 50bb 時的 32 ÷ 37.5 ≈ 0.85 高。",
        "BB 過牌後，80bb 的 BTN 整體打 83.34%，光小注就佔整個範圍的 75.09%。50bb 的 BTN 幾乎全打，小注卻只有 39.42%。如果把 50bb 那條線套到 80bb，除了打太多，還會把太多牌放進大注。",
      ],chart:compare(rare,"depth",[50,80],"同一決策，四成池以內的小注頻率","small")},
    ],
    rule:"發現很極端的報表，先退回上一街檢查有多少牌選這個尺寸，再評估選錯會損失多少。罕見分支的高頻動作不直接當成實戰規則。",
    transfer:"如果 50bb 的 BTN 把所有 AA 和 KK 都加到 18bb，這份報表還適用嗎？",
    resolution:"這個假設已經改掉 BTN 的 4bet 範圍，原本 BB 翻前的回應也可能要變。這張圖只能當原始對照，要把新的範圍放回去重算。",
  },
];
