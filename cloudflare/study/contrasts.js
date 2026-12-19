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
    title:"我都在 UTG，也都沒位置，c-bet 怎麼會差一倍？",
    intro:"30bb，我在 UTG 開到 2.1bb，只有一個人跟，兩個盲注都蓋掉。把跟注的人從 UTG+1 一路換到 BTN，我要先講話，底池也一直是 6.7bb",
    tags:["ChipEV","30bb","SRP","UTG","冷跟","c-bet"],
    question:"平均所有翻牌，UTG 面對哪一家平跟，下注最多？",
    options:["UTG+1","CO","BTN"],answer:2,
    feedback:"對 UTG+1 只打 26.24%，換成 BTN 卻有 59.26%。報表按每類翻牌代表的花色組合數加權，先讓兩條線看到相同的牌面分布。",
    sections:[
      {title:"先看對方跟進來的範圍有多窄",paragraphs:[
        "UTG+1 翻前只跟 4.35%，後面還有六家能 squeeze。BTN 有 14.66% 跟注，後面剩兩家。這兩組牌裡面都有很強的牌，甚至 AA 在前者只有 16% 會跟，到 BTN 反而有 27.5%",
        "如果只數哪邊 AA 比較多就會猜反。把 AKo 拉出來看，UTG+1 跟了 26.5%，BTN 則全部加注。換成 ATo，UTG+1 全蓋，BTN 跟了一半。假設我在 UTG 拿 AQ，翻牌掉 A，那兩手牌剛好一手壓制我、一手被我壓制",
      ],chart:compare(caller,"defender",["UTG+1","LJ","HJ","CO","BTN"],"UTG 對不同跟注者的下注頻率")},
      {title:"回去專看 A 高的面",paragraphs:[
        "把同花、疊牌、能直接成順還有第二張高到 T 以上的牌面先分出去，剩下 A 高彩虹這組，UTG 對 UTG+1 只打 9.67%，對 BTN 卻有 53.70%。打開下面報表切到這一組，還能看到我對 BTN 光小注就有 40.53%",
        "我會先把這個差異理解成有多少踢腳比我差的 Ax 可以拿價值。但還要留意自己沒中時能不能逼他蓋掉一部分 equity。這是整個範圍的資料，無法光靠這張表決定 AQ 本身打幾成",
      ],chart:compare({...caller,family:"aceDry"},"defender",["UTG+1","BTN"],"A 高彩虹組的 UTG 下注頻率")},
    ],
    rule:"沒位置的開池者要先問跟進來的是哪一家。把對方翻前拿去 3b 和留下來跟的牌分開看，再判斷中頂對時能找誰拿價值。",
    transfer:"跟 BTN 打，我先講時有 53.45% equity。那他在我過牌後的 equity 就是 46.55% 嗎？",
    resolution:"把我有下注的部分拿掉以後，他看到的是另一個範圍。報表裡面我過牌後 BTN 的平均 equity 是 49.89%，兩欄的條件不同。",
  },
  {
    id:"blind-leads",matchup:blind,
    title:"BTN 開池只剩一個盲注跟，換哪一家會先打差這麼多？",
    intro:"30bb，BTN open 2.1，SB 跟、BB 蓋，另一組是 SB 蓋、BB 跟。看所有 J 或 T 最高的翻牌，先排除疊牌、三同花、已能成順或有第二張 T 以上的面，例如 J♦9♥2♥ 就留在這組",
    tags:["ChipEV","30bb","BTN","SB","BB","donk","J 高"],
    question:"這兩個位置都是翻前跟注、翻後沒位置。哪一個比較常主動領打？",
    options:["小盲","大盲","兩家都不到 1%"],answer:0,
    feedback:"小盲打 27.51%，大盲只有 0.26%。而且這兩欄的下注幾乎都在四成底池以下。",
    sections:[
      {title:"同樣是拿 QJo 跟進來，分母差太多了",paragraphs:[
        "如果只看 QJo 大盲全跟，小盲只跟 57.5%，好像在 J 高面應該是大盲更容易中。但小盲翻前整體只有 9.61% 會跟，大盲卻跟了 65.86%。拿一手牌的跟注頻率當成它在整個跟注範圍裡的佔比，這兩件事其實差很多",
        "另外 SB 還有 31.5% 的 AA 留在跟注範圍，BB 的 AA 則全部加注。回到這組翻牌，SB 的整體 equity 有 49.87%，BB 只有 42.94%。當然不能只靠 AA 那幾組解釋完整個差距",
      ],chart:compare(blind,"defender",["SB","BB"],"J、T 高組，盲注先打的比例")},
      {title:"我拿 J，為什麼想先打小？",paragraphs:[
        "比方 J♦9♥2♥，我拿 Q♣J♠，對方拿 A♠K♣。過牌給對方，他如果也過，六張 A、K 都有機會讓他在 Turn 反超。假設他願意跟小注，這些高張就要先付錢。他如果蓋，我也少看一張可能輸的牌",
        "但這只是解釋領打有什麼好處。換成 A 高彩虹組，小盲只剩 2.21% 領打。自己中 J 的牌變成沒中，BTN 那些有 A 的高張現在又成了能繼續的牌。不能因為坐 SB 就每一張面先丟小注",
      ],chart:compare({...blind,family:"aceDry"},"defender",["SB","BB"],"A 高彩虹組，盲注先打的比例")},
    ],
    rule:"要從 BB 的打法推到 SB，先重建平跟範圍的分母，再想有哪些脆弱成牌想收高張的錢。",
    transfer:"BB 翻前已投入比較多，兩手翻牌底池也一樣大嗎？",
    resolution:"SB 跟的時候 BB 留下 1bb，底池 6.2bb。BB 跟的時候 SB 留下 0.5bb，底池 5.7bb。後手雖然一樣，後手跟底池的比例已經不同。",
  },
  {
    id:"co-pots",matchup:pots,
    title:"CO 從 0.5% 打到快 95%，翻前只差一個動作？",
    intro:"50bb，我在 CO open 2.3，BTN 3b 到 6.9，盲注都蓋。假設我跟注，跟我加回去到 15 他跟注，兩組都是我先看 Flop 先講話",
    tags:["ChipEV","50bb","CO","BTN","3bet","4bet","SPR"],
    question:"如果我只有跟注 6.9，翻牌平均會主動打幾成？",
    options:["幾乎都過牌","約一半","幾乎全打"],answer:0,
    feedback:"看下面同樣是 CO 先講的三個底池，平跟 3b 後只打 0.50%。我 4b、對方跟的時候，卻會打到 94.91%。",
    sections:[
      {title:"把 AA 在哪一邊找出來",paragraphs:[
        "BTN 對我開池，拿 AA 全部加到 6.9。我如果只是跟他，自己拿 AA 的時候卻全都會 4b 到 15，所以跟注那邊就少了這手。QQ 一樣，部分 4b 到 15，其他直接推。結果 CO 跟注後，全翻牌平均 equity 是 42.53%",
        "那是不是我 4b 以後 AA 就只有我有？回頭看 BTN 面對 15，AA 竟然全部只跟，QQ 反而有九成左右直接推。這條線雙方都有 AA，CO 整體 equity 有 56.85%。要比較的是兩邊怎麼把一整組牌帶進來，光說我有 AA 對方沒有，連前提都不成立",
      ],chart:compare(pots,"pot",["SRP","3bet","4bet"],"CO 第一個動作下注的比例")},
      {title:"都快全打了，要打到多大？",paragraphs:[
        "跟 3b 時，後手 43.1、底池 16.3，SPR 約 2.64。換 4b pot 只剩 35 / 32.5，約 1.08。假設我在後者先打三成，他跟，Turn 底池 52bb、我只剩 25.25bb，打一半就能打光",
        "難怪這個 4b pot，光是四成池以內的小注就有 85.21%。但換到三張連號又不是同花的組別，小注只剩 53.14%，整體還是打 88.52%。在這種牌面想把錢先放進去的動機更值得研究。至少現在知道，要追的是下注尺寸怎麼換",
      ],chart:compare({...pots,family:"run"},"pot",["SRP","3bet","4bet"],"連號組，CO 下四成池以內的頻率","small")},
    ],
    rule:"比較不同底池時把最後一次加注者、兩邊還有哪些超對和剩多少後手一起寫出來。高頻下注還要拆尺寸。",
    transfer:"3bet pot 的 BTN 看到我過牌後打 82.12%，可以拿 100% 減掉它當成我的領打率嗎？",
    resolution:"我先決定要不要領打。只有我 check，BTN 才在自己的範圍選擇下注或過牌。17.88% 是他過牌看 Turn 的比例。",
  },
  {
    id:"mono-lead",matchup:flush,
    title:"翻牌三同花，為什麼我 equity 更高反而不領打？",
    intro:"CO open、BTN 3b，我在 CO 跟。30bb 是從 2.1 加到 6.3，50bb 從 2.3 加到 6.9。我想把所有 Flop 就三張同花的面挑出來，看一下哪邊更想先打",
    tags:["ChipEV","30bb","50bb","CO","BTN","3bet","單色面","donk"],
    question:"CO 的平均 equity 從 30bb 的 42.10% 增加到 50bb 的 44.02%。那領打頻率呢？",
    options:["也增加","從接近兩成掉到不到 3%","都在一半左右"],answer:1,
    feedback:"30bb 打 17.81%，50bb 只打 2.90%。如果把這組 equity 當作要打幾成的依據，連變化方向都會猜錯。",
    sections:[
      {title:"先看 AA 是哪一邊在慢打",paragraphs:[
        "30bb 解裡 BTN 拿 AA 對 CO open 全跟，CO 面對 BTN 的小 3b 拿 AA 也全跟。也就是一旦走到 BTN 小 3b、CO 跟這條線，AA 反而是 CO 有。50bb 兩邊剛好倒過來，BTN 的 AA 會 3b，CO 的 AA 會 4b，CO 只跟這邊就沒有了",
        "假設 Flop K♥J♥2♥，AA 的六組裡有三組帶 A♥，現在是超對加堅果同花聽牌。另外三組沒有紅心。只看 AA 的平均牌力，甚至同一手牌把六組都放在一起，也看不出哪些牌遇到加注特別有底氣",
      ],chart:compare(flush,"depth",[30,50],"三同花組，CO 領打的比例")},
      {title:"換到 BTN 這邊，還會開幾槍？",paragraphs:[
        "CO 先過牌的話，BTN 在兩個深度竟然都打八成左右。30bb 的 CO 假設先打三成池被跟，剩 23.7 − 4.53 = 19.17bb，底池 24.16bb。50bb 一樣打三成，剩 38.21bb，底池 26.08bb。打完同一個比例，下一條街要面對的壓力完全不同",
        "我會把 AA 的去向和被跟之後剩多少後手當成兩個要繼續查的原因。三同花這個分類還混著 A 高同花面，在那些面上手裡根本拿不到同花色的 A。要確認機制還得固定牌面拆到花色，不能把整組差距都算給那三組 AA",
      ],chart:compare({...flush,role:"ip"},"depth",[30,50],"三同花組，CO 過牌後 BTN 的下注頻率")},
    ],
    rule:"遇到單色面，先找同花色的 A 會在哪些組合裡。再算下注被跟後的 SPR，最後才看整體 equity 能解釋多少。",
    transfer:"30bb 這個領打策略主要是直接推嗎？",
    resolution:"領打 17.81% 裡面，17.45 個百分點是四成池以內。大的尺寸合計只剩 0.36 個百分點，還不確定其中多少是全下。",
  },
  {
    id:"rare-fourbet",matchup:rare,
    title:"看到 99.75% c-bet，我反而先把這個 spot 往後排",
    intro:"50bb，BTN open 2.3，BB 加到 9.8，BTN 再加到 18，BB 跟。底池 37.5bb，大盲 check，BTN 在幾乎所有翻牌都想下注。這張報表我差一點就想直接記起來",
    tags:["ChipEV","50bb","80bb","BTN","BB","4bet","低頻分支"],
    question:"如果要決定這個策略值不值得優先練，還少看哪個數字？",
    options:["BTN 翻前有多少牌真的加到 18","有沒有剛好 100%","只要看底池大小"],answer:0,
    feedback:"BTN 面對 9.8，只有 0.0106% 加到 18。這是極少走到的分支，拿來研究條件很有趣，實戰套用的信心很低。",
    sections:[
      {title:"1,755 類翻牌很完整，怎麼還是要小心？",paragraphs:[
        "我一開始看到 BTN 的平均 equity 高到 69.63%，想說難怪他可以一直打。往前看，BTN 拿 AA 對 9.8 全跟，AKo 全推。整個範圍有 9.087% 的確會推，但這些牌根本不會打到這個 Flop",
        "如果已經面對這個 3b 一萬次，照 0.0106% 的比例只會加到 18 約一次。還得 BB 願意跟，Flop 再過牌才輪到 BTN。完整列舉翻牌不會讓一條極少走到的線變得常見，這種小權重分支的策略對求解細節也可能很敏感",
      ],chart:compare(rare,"depth",[50,80],"BB 過牌後，BTN 在 4bet pot 的下注比例")},
      {title:"那我換一組更常走到的來比",paragraphs:[
        "80bb，BTN 一樣開 2.3，BB 加到 10.2，BTN 加到 22 的頻率是 2.6057%。這裡 AA 有 17.5% 會加到 22。BB 跟了以後 SPR 約 58 / 45.5 = 1.27，已經跟原本 32 / 37.5 = 0.85 差不少",
        "再看一次 BB 過牌後的 BTN。80bb 小注有 75.09%，整體打 83.34%。50bb 小注只有 39.42%，整體卻幾乎全打。連尺寸都不同。拿一個極少出現的 18bb 加注去代表所有 BTN 4bet pot，我很可能會把該練的重點放錯地方",
      ],chart:compare(rare,"depth",[50,80],"同一決策，四成池以內的小注頻率","small")},
    ],
    rule:"發現很極端的報表，先退回上一街檢查有多少牌選這個尺寸，再評估選錯會損失多少。罕見分支的高頻動作不直接當成實戰規則。",
    transfer:"如果對手在 50bb 用全部 AA 跟 KK 加到 18，我能照這個報表打嗎？",
    resolution:"這個假設已經改掉 BTN 的 4bet 範圍，原本 BB 翻前的回應也可能要變。這張圖只能當原始對照，要把新的範圍放回去重算。",
  },
];
