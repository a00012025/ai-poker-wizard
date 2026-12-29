import matches from "../../matchups.json" with {type:"json"};
import samples from "../../flops-data.json" with {type:"json"};
import {caller as reportCaller,flopLead} from "./short-report-study.js";
import {handCombos} from "../../frequency.js";

const caller = {depth:30,opener:"UTG",defender:"UTG+1",pot:"SRP",role:"oop",family:"all"};
const blind = {...caller,opener:"BTN",defender:"SB",family:"jack"};
const pots = {...caller,depth:50,opener:"CO",defender:"BTN",pot:"4bet"};
const flush = {...pots,depth:30,pot:"3bet",family:"mono"};
const rare = {...pots,opener:"BTN",defender:"BB",role:"ip"};

function rowsFor(base,field,values,metric){
  return values.map(v=>{
    const {depth,pot,opener,defender,role,family} = {...base,[field]:v};
    const m=matches.find(x=>x.depth===depth && x.pot===pot && x.opener===opener && x.defender===defender);
    const g=m[role].groups[family];
    const value=metric==="above40"?+(g.bet-g.small).toFixed(2):g[metric];
    return [field==="depth"?v+"bb":v,value];
  });
}

function pairedRows(base,labels,values,metric="bet",field="defender"){
  return labels.flatMap(([label,part])=>rowsFor({...base,...part},field,values,metric)
    .map(([key,value])=>[label+" "+key,value]));
}

function compare(base,field,values,label,metric="bet"){
  const {n,count} = samples["30-BTN-ip"].groups[base.family];
  const rows=rowsFor(base,field,values,metric);
  return {label:label+" · 每組 "+n.toLocaleString("en-US")+" 類，共 "+count.toLocaleString("en-US")+" 種翻牌",unit:"%",rows};
}

export const contrasts=[
  {
    id:"utg-caller",matchup:caller,
    title:"同樣是 UTG 在沒位置時 c-bet，換個跟注方就差一倍？",
    intro:"30bb，UTG 開到 2.1bb，只有一家冷跟，兩個盲注都棄牌。把跟注方從 UTG+1 一路換到 BTN，翻牌都是 UTG 先行，底池也同樣是 6.7bb。那下注頻率為什麼會變？",
    tags:["Chip EV","30bb","SRP","UTG","冷跟","c-bet"],
    question:"平均所有翻牌，UTG 面對哪一家平跟，下注最多？",
    feedback:"對 UTG+1 只打 26.24%，換成 BTN 卻有 59.26%。報表按每類翻牌代表的組合數加權，先讓兩條線看到相同的牌面分布。",
    sections:[
      {title:"先看對方跟進來的範圍有多窄",paragraphs:[
        "UTG+1 翻前只跟 4.35%，後面還有六家能 squeeze。BTN 有 14.66% 跟注，後面剩兩家。兩家都會留下部分強牌慢打。拿到 AA 時，UTG+1 有 16% 只跟，BTN 反而有 27.5%。",
        "但 BTN 的跟注範圍寬了三倍多，AA 的跟注頻率較高，不代表它佔整個跟注範圍的比例也較高。再看 AKo，UTG+1 跟了 26.5%，BTN 則全部加注。換成 ATo，UTG+1 全部棄牌，BTN 跟了一半。假設 UTG 拿 AQ，翻牌開 A73。對上 AKo 踢腳落後，對上較弱的 ATo，UTG 則有機會多街下注拿價值。",
        '看全部翻牌，UTG 還沒行動時，對 BTN 的平均 equity 是 53.45%，BTN 是 46.55%。等 UTG 過牌，BTN 面對的那批牌已經不同，平均 equity 也升到 49.89%。要判斷過牌後能不能下注，得用後一個數字。',
      ],chart:compare(caller,"defender",["UTG+1","LJ","HJ","CO","BTN"],"UTG 對不同跟注方的下注頻率")},
      {title:"回去專看 A 高的面",paragraphs:[
        "只看單 A 彩虹面，另外兩張都小於 T、不成對，也沒有任何底牌能直接成順。這一組 UTG 對 UTG+1 只打 9.67%，對 BTN 卻打 53.70%，光是小注就佔整個範圍的 40.53%。",
        "繼續用 A73 看，拿 KK 就很難照著 AQ 打。假設對手的 88 願意跟注小注，KK 的確還能下注拿價值；遇到 AJ 時，KK 則得跟注更大的下注。換成沒中的 QJ，小注若能打掉 K high，立刻贏到原本落後的池。夾在兩者中間的 KK 即使過牌，也很少怕一張高牌反超，還能讓對手拿沒中的牌下注。",
        "這個差距可以從兩頭查。UTG 拿 AQ 時，有多少踢腳較差的 Ax 願意跟注？UTG 沒中對時，小注又能打掉哪些還有機會反超的牌？這張表只列整體頻率，要知道 AQ 本身打幾成，還得看逐手策略。",
        "把 A73 固定下來。UTG 拿 AQ，公共牌一張 A，手裡再一張，對手最多只剩六組 AJo 能拿。乘上翻前跟注的比例，UTG+1 約 0.33 組，BTN 約 4.23 組。光這一手踢腳輸你的頂對，就差了將近四組。要估計小注能向哪些較弱 Ax 拿價值，從這裡查比只數 AA 更具體。",
      ],chart:compare({...caller,family:"aceDry"},"defender",["UTG+1","BTN"],"A high 彩虹組的 UTG 下注頻率")},
      {title:"對上 BTN，哪種面反而少打大注？",paragraphs:[
        "單 A 彩虹面從對 UTG+1 換成對 BTN，UTG 多打約 44%。先扣掉 40% 底池以內的小注，只看會讓一對小踢腳比較為難的價格。差距還在，卻只剩約 8%。多出來的下注，大部分其實只打小。",
        "再把翻牌換成同花面，點數不限。UTG 的總下注頻率仍從約 28% 提高到 40%，但這次光是小注就從約 22% 提高到 37%。小注多出來的比總量還多，超過 40% 底池的下注自然變少。",
        "為什麼值得另外看這一組？例如 A❤️7❤️3❤️，BTN 翻前用 98s 全部跟注、87s 也常跟。這時 9❤️8❤️ 已經成花，但 8❤️7❤️ 不可能出現，因為 7❤️ 已經在桌上。跟進來的同花連張不能每一手都算一組花。",
        "換成 UTG+1，98s 全部沒有跟進來，卻有全部跟注的 KQs 可以成 K high 同花。要判斷拿 AQ 是否願意打大，還得比較兩邊有幾組已經成花、多少一張紅心願意繼續。單看哪家跟得寬，連多打的尺寸都可能估反。",
      ],chart:{after:1,label:"UTG 打超過 40% 底池，占全部手牌的比例",unit:"%",colors:"raise",
        rows:pairedRows(caller,[["單 A",{family:"aceDry"}],["同花面",{family:"mono"}]],["UTG+1","BTN"],"above40"),
        insight:"跟注方換成 BTN，兩組翻牌的總下注頻率都上升。單 A 彩虹面連較大的下注一起增加，同花面卻往小注集中。換位置時別把所有尺寸一起調高。"
      }},
    ],
    rule:"開池後沒位置，先看跟注方後面還有幾家，再查哪些強牌拿去 3bet。這樣才能判斷中頂對時能向哪些踢腳拿價值。",
    transfer:"看全部翻牌，UTG 先行時對 BTN 有 53.45% equity。UTG 過牌後，BTN 的 equity 就是 46.55% 嗎？",
    resolution:"46.55% 是 UTG 尚未行動時的互補值。扣掉 UTG 會下注的部分，BTN 面對過牌範圍的平均 equity 是 49.89%。",
  },
  {
    id:"blind-leads",matchup:blind,holding:"QcJs",focus:"QJo",
    nodeIds:[reportCaller(blind),reportCaller({...blind,defender:"BB"})],
    flopLead:flopLead(blind,{board:"Jd9h2h",hero:"SB"}),
    title:"BTN 開池，哪個盲位在 J、T high 面更常領打？",
    intro:"30bb，BTN 開到 2.1bb，你在 SB 拿 Q☘️J♠️ 平跟，BB 棄牌。翻牌 J🔷9❤️2❤️，你會主動下注嗎？換成 SB 棄牌、BB 跟注，大盲會多常領打？先看單 J 或 T high 的翻牌。其餘兩張要小於 T，另外排除疊牌、同花面和已經能成順的牌面。",
    tags:["Chip EV","30bb","BTN","SB","BB","donk","J high"],
    question:"這兩個位置都是翻前跟注、翻後沒位置。哪一個比較常領打？",
    feedback:"小盲打 27.51%，大盲只有 0.26%。而且這兩欄的下注幾乎都在 40% 底池以下。",
    sections:[
      {title:"QJo 跟得少，佔跟注範圍的比例卻更高",paragraphs:[
        "拿到 QJo，大盲全部跟注，小盲只跟 57.5%。但小盲整體只跟 9.61%，大盲卻跟 65.86%。先不扣掉已知的牌，12 組 QJo 在小盲跟注範圍裡約佔 12 × 57.5% ÷（1,326 × 9.61%）＝5.4%，在大盲卻只佔約 1.4%。所以 J high 面翻出頂對的機會，不能只看單手牌的跟注率。",
        "另外，SB 拿 AA 有 31.5% 會只跟，BB 的 AA 則全部加注。回到這組翻牌，SB 的平均 equity 有 49.87%，BB 只有 42.94%。當然不能只靠 AA 那幾組解釋完整個差距。",
      ],chart:compare(blind,"defender",["SB","BB"],"J、T high 組，盲注先打的比例")},
      {title:"頂對先打小注，想讓哪手牌跟注？",paragraphs:[
        "J🔷9❤️2❤️，小盲拿 Q☘️J♠️，BTN 拿 A♠️K☘️。雙方過牌，AK 就能免費追六張 A、K。小盲先打小注，AK 若跟注，就得投入籌碼看轉牌。若 AK 棄牌，QJ 就不用再躲這六張高牌。",
        "SB 的平跟範圍還有四組 87s。8❤️7❤️ 在 J🔷9❤️2❤️ 上同花聽牌，也能等 T 補順，若打小能讓 BTN 棄牌 K high，這手 8 高就多一條贏法。8☘️7☘️ 也等 T，卻連後門花都沒有，遇到加注難繼續得多。兩手值得分開比較，不能把整組領打率當成 87s 的策略。",
        "把牌面換成 A96 彩虹，QJ 連一對都沒有，AK 卻中頂對頂踢腳。剛才領打想達成的兩件事都做不到。看整組單 A 彩虹面，小盲領打也只剩 2.21%。",
        "回到 J🔷9❤️2❤️。若你坐 BTN，還要反過來估計 SB 的過牌裡有什麼。假設他把大部分 QJ 拿去領打，過牌時卻留著 AA，拿 JT 時會少碰到好踢腳，遇到過牌加注卻照樣有超對。要不要下一街薄價值下注，和面對加注時要不要跟注，得分開決定。",
      ],chart:compare({...blind,family:"aceDry"},"defender",["SB","BB"],"A high 彩虹組，盲注先打的比例")},
      {title:"小盲也過牌了，BTN 能不能照打？",paragraphs:[
        "站到 BTN 的位置，對手都已經過牌。J、T high 面有些小盲的牌先打掉了，大盲卻幾乎一手都沒打。在單 A 彩虹面，兩家都很少先打，這時再比較 BTN 的下注頻率，比較容易看清翻前跟注範圍的影響。",
        "先看 A96 彩虹。小盲翻前帶了約 1.89 組 AA 進來，桌上翻掉一張 A 後，若各花色同樣混合，仍約有 0.95 組頂暗三條。換成大盲就是零組。再看 98s，小盲全部跟注，大盲只有 2% 跟，其餘都 3bet。所以同樣翻出 A96，兩家連拿 98 中一對 9 的機會也差很多。",
        "報表裡，BTN 在單 A 彩虹面對小盲過牌約有 52% 權益，對大盲卻接近 63%。當手上是沒中的 K high，能讓多少牌直接放棄，遇到加注又有多少強牌能繼續，兩個座位都要各自評估。",
        "再把尺寸拆開。對小盲，BTN 打 40% 底池以內的比例約 65%，對大盲反而只有 34%。對大盲整體打得更多，真正增加的是較大的下注。只把小注頻率一路往上拉，會漏掉這個調整。",
      ],chart:{label:"盲位過牌後，BTN 在兩組翻牌的下注頻率",unit:"%",colors:"raise",
        rows:pairedRows({...blind,role:"ip"},[["J、T high",{family:"jack"}],["單 A",{family:"aceDry"}]],["SB","BB"]),
        insight:"小盲比大盲常領打的現象，在單 A 彩虹面幾乎消失，BTN 的下注頻率差距卻更大。雙方過牌，仍要記得翻前留下來的牌有多不同。"
      }},
    ],
    rule:"比較兩個盲位時，先算頂對佔各自跟注範圍的比例，再找哪些成牌容易被高張反超，值得先下注小注拿價值。",
    transfer:"BB 翻前已投入比較多，兩手翻牌底池也一樣大嗎？",
    resolution:"SB 跟的時候 BB 留下 1bb，底池 6.2bb。BB 跟的時候 SB 留下 0.5bb，底池 5.7bb。後手雖然一樣，後手跟底池的比例已經不同。",
  },
  {
    id:"co-pots",matchup:pots,
    title:"CO 從 0.5% 打到快 95%，翻前只差一個動作？",
    intro:"50bb，CO 開到 2.3bb，BTN 3bet 到 6.9bb，盲注都棄牌。接下來比較兩條線。第一條 CO 只跟，第二條 CO 4bet 到 15bb，BTN 跟。翻牌都由 CO 先行。",
    tags:["Chip EV","50bb","CO","BTN","3bet","4bet","SPR"],
    question:"CO 跟了 6.9bb 的 3bet，翻牌平均會領打幾成？",
    feedback:"CO 跟 3bet 之後領打 0.50%。改成 CO 4bet、BTN 跟，CO 的 c-bet 頻率卻有 94.91%。",
    sections:[
      {title:"把 AA 在哪一邊找出來",paragraphs:[
        "BTN 拿 AA 全部 3bet 到 6.9bb。CO 拿 AA 則全部 4bet 到 15bb，拿 QQ 一部分加到 15bb，其餘直接全下。所以 CO 如果只跟，範圍裡連 AA、QQ 都沒有，BTN 卻還有 AA。走這條線，CO 的全翻牌平均 equity 是 42.53%。",
        "改走 4bet，CO 就獨佔 AA 嗎？BTN 面對 15bb，拿 AA 全部只跟，QQ 反而約九成直接推。這次雙方都有 AA，CO 平均 equity 升到 56.85%。比較兩邊的強牌時，還要查有多少口袋對翻前就全下了，根本看不到翻牌。",
      ],chart:compare(pots,"pot",["SRP","3bet","4bet"],"CO 第一個動作下注的比例")},
      {title:"都快全打了，要打到多大？",paragraphs:[
        "跟 3bet 時，後手 43.1bb、底池 16.3bb，後手與底池的比值（SPR）約 2.64。換成 4bet pot，SPR 只有 35 ÷ 32.5 ≈ 1.08。假設 CO 先打 30% 底池，BTN 跟，轉牌底池 52bb，後手只剩 25.25bb，不到半池就能打光。",
        "這個 4bet pot，CO 用 40% 底池以內的小注就佔整個範圍的 85.21%。但只看不含同花面的三連面，小注降到 53.14%，總下注還有 88.52%。兩者相減，有 35.38% 的範圍改用超過 40% 底池的尺寸。再查逐手策略時，值得看哪些超對想用大尺寸向順子聽牌拿價值。",
      ],chart:compare({...pots,family:"run"},"pot",["SRP","3bet","4bet"],"連號組，CO 下 40% 底池以內的頻率","small")},
      {title:"三連面上，CO 過牌又留下什麼？",paragraphs:[
        "改看 BTN。先把三個底池翻前的行動排好。單次加注底池是 BTN 平跟 CO，3bet pot是 BTN 加注被跟，4bet pot則是 BTN 加注後又跟了一次。只有中間這欄輪到 BTN 做延續下注，另外兩欄都是跟注方遇到過牌後決定要不要出手。",
        "先看最容易誤讀的 4bet pot。三連面上 CO 打了約 89%，剩下一成多才會過牌。BTN 此時面對的牌和剛進翻牌相比，已經扣掉了絕大部分。回到 3bet pot，CO 在三連面只領打約 3%，這次 BTN 看到的卻幾乎是 CO 全部的牌。",
        "再拿 7🔷6☘️5☘️ 看一次。50bb 的 BTN 拿 98s 有 29% 加到 6.9bb，這部分面對 15bb 全部跟注。四組乘上 29%，只有約 1.16 組走到 4bet pot。CO 拿 98s 面對 6.9bb 則全部跟注，沒有一組選擇再加到 15bb。",
        "拿 CO 的 KK 比較好想。4bet 被跟後，BTN 還有約 3.36 組 JJ，也有六組 AA。若 BTN 只用 JJ 跟注小注，卻用 AA 跟注大注，CO 拿 KK 打大就要承擔很高的代價。換成 A☘️K☘️，面對 JJ 有兩張高牌和同花可追，對手若棄牌，現在就拿走原本落後的底池。兩手都可能想下注，希望 JJ 怎麼回應卻不同。",
        "所以這個 4bet pot即使 CO 常打，BTN 仍有機會在 765 拿著最大順。要判斷 CO 過牌後 BTN 能不能下注，還得看 CO 把哪些超對留在過牌。三連面報表能帶你找到要查的手牌，不能直接把整組的下注頻率套到 765。",
        "接著試一張不成花的 2。JJ 仍然是 KK 想留住的牌，A☘️K☘️ 卻只剩一張牌能追。若自己翻牌選了小注，現在得想好全下能不能讓 JJ 棄牌。報表列出的是翻牌的分配，這個轉牌問題還得靠對手實際願意拿哪些牌跟注判斷。",
      ],chart:{after:1,
        ...compare({...pots,role:"ip",family:"run"},"pot",["SRP","3bet","4bet"],"三連面上，CO 過牌後 BTN 的下注頻率"),
        colors:"raise",insight:"單次加注底池和 4bet pot的 BTN 都打約 48%，能輪到他下注的機會卻差很多。估一局裡誰會先打，要先看 CO 把多少牌留在過牌。"
      }},
    ],
    rule:"比較不同底池時把最後一次加注者、兩邊還有哪些超對和剩多少後手一起寫出來。高頻下注還要拆尺寸。",
    transfer:"3bet pot 裡，CO 過牌後 BTN 打 82.12%。用 100% 減掉這個數字，就是 CO 的領打率嗎？",
    resolution:"CO 先決定要不要領打。只有 CO 過牌，BTN 才能選擇下注或 check back。17.88% 是 BTN check back 看轉牌的比例。",
  },
  {
    id:"mono-lead",matchup:flush,
    title:"翻牌同花面，為什麼 CO 的 equity 更高，領打卻更少？",
    intro:"CO 開池，BTN 3bet，只有 CO 跟。30bb 時從 2.1bb 加到 6.3bb，50bb 時從 2.3bb 加到 6.9bb。只看翻牌同花面，CO 在哪個碼量更常先下注？",
    tags:["Chip EV","30bb","50bb","CO","BTN","3bet","同花面","donk"],
    question:"CO 的平均 equity 從 30bb 的 42.10% 增加到 50bb 的 44.02%。那領打頻率呢？",
    feedback:"30bb 打 17.81%，50bb 只打 2.90%。如果把這組 equity 當作要打幾成的依據，連變化方向都會猜錯。",
    sections:[
      {title:"先看 AA 是哪一邊在慢打",paragraphs:[
        "30bb 時，BTN 拿 AA 面對 CO 開池全部只跟，根本不會加到 6.3bb。反過來，CO 拿 AA 面對這個 3bet 也全部只跟。所以走到 BTN 3bet、CO 跟的翻牌，只有 CO 有 AA。50bb 時剛好倒過來，BTN 的 AA 會 3bet，CO 的 AA 會 4bet。這次只有 BTN 還拿得到 AA。",
        "假設 Flop K❤️J❤️2❤️，AA 的六組裡有三組帶 A❤️，現在是超對加堅果同花聽牌。另外三組沒有紅心。面對加注，帶 A❤️ 的三組就算已經落後成花，轉牌還有機會反超。把六組混在一起算平均，就看不出這個差別。",
        "還有夾在中間的一段。30bb 的 CO 平跟範圍有四組 QJs。J❤️ 在桌面，現在能拿的三組 QJs 都沒有紅心，只中一對 J。若對手拿 A high 沒紅心，先打能保護，遇到 AK 卻很難靠後續下注逼走。過牌時若還保留帶 A❤️ 的 AA，對手也不能看見你過牌就把這批 Jx 當成上限。",
      ],chart:compare(flush,"depth",[30,50],"同花面組，CO 領打的比例")},
      {title:"CO 過牌，BTN 會少打嗎？",paragraphs:[
        "CO 過牌後，BTN 在 30bb 打 79.13%，50bb 打 79.71%，都接近八成。反過來算 CO 領打 30% 底池被跟的情況。30bb 剩 23.7 − 4.53 = 19.17bb，底池 24.16bb，轉牌全下只相當於約 80% 底池。50bb 剩 38.21bb，底池 26.08bb，轉牌全下要將近一倍半底池。",
        "AA 留在哪一邊、領打被跟後剩多少籌碼，都值得查。但同花面裡還有 A high 牌面，這時誰都拿不到同花色的 A。要驗證帶 A❤️ 的 AA 對領打有多少影響，得固定 K❤️J❤️2❤️ 這一面，分開看六組 AA 的策略。",
      ],chart:compare({...flush,role:"ip"},"depth",[30,50],"同花面組，CO 過牌後 BTN 的下注頻率")},
      {title:"大約都打八成，對手會打多大？",paragraphs:[
        "先分清兩次下注。CO 領打用的是翻牌剛發出時的範圍。BTN 的下注只看 CO 已經過牌的情況。各自用總下注頻率減去 40% 底池以內的比例，就知道各自有多少牌會打超過 40% 底池。",
        "以 30bb 為例，CO 領打有 17.81%，光是小注就有 17.45%。換成 BTN 面對過牌，約 79% 的下注頻率裡也有約 74% 來自小注。CO 拿強牌想過牌加注，經常等得到對手出手，卻很少直接等到大注。",
        "回到 K❤️J❤️2❤️。30bb 時，CO 拿 T9s 面對 3bet 全部跟注。若手上是 T❤️9❤️，已經成花。假設對手是 A❤️K♠️，他只有一對 K，卻有機會靠第四張紅心反超。打小被跟、過牌等對手打小再加注，或讓他免費看轉牌，這三種結果各值多少，取決於對手哪幾手會選擇 check back。",
        "換成 CO 拿 Q❤️J♠️，現在是中對加同花聽牌。碰到同一手 A❤️K♠️，再開普通紅心只會讓兩邊都成花，自己的花還比較小。這種牌若打掉對方A♠️9🔷 是保護，若被更大的紅心加注，連聽牌都可能不值錢。先找出讓對手願意跟注的弱牌，再決定小注要包到哪一手。",
        "換回 T❤️9❤️。若轉牌來 Q❤️，自己反而排出 9 到 K 的同花順。看到對手有 A❤️，也得核對哪些紅心實際上讓自己贏。這個例子說明，研究同花面除了找 A 在哪裡，還要保留底牌和公共牌連成順子的細節。",
      ],chart:{after:1,label:"同花面，輪到各自決策時打超過 40% 底池的比例",unit:"%",colors:"raise",
        rows:pairedRows(flush,[["CO",{role:"oop"}],["BTN",{role:"ip"}]],[30,50],"above40","depth"),
        insight:"從 30bb 到 50bb，CO 和 BTN 使用較大尺寸的方向剛好相反。尤其 BTN 看似都打八成，過牌想等他打大時，50bb 更常等不到。"
      }},
    ],
    rule:"遇到同花面，先找同花色的 A 會在哪些組合裡。再算下注被跟後剩多少後手，最後才看整體權益能解釋多少。",
    transfer:"30bb 這個領打策略主要是直接全下嗎？",
    resolution:"領打 17.81% 裡面，17.45% 是 40% 底池以內。大的尺寸合計只剩 0.36%，還不確定其中多少是全下。",
  },
  {
    id:"rare-fourbet",matchup:rare,
    title:"99.75% 都會 c-bet，這條線值得優先練嗎？",
    intro:"先看一條罕見的行動線。50bb，BTN 開到 2.3bb，BB 加到 9.8bb，BTN 再加到 18bb，BB 跟。底池 37.5bb。大盲過牌後，BTN 平均下注 99.75%。這次要用這個邊界案例，練習判斷報表值不值得花時間研究。",
    tags:["Chip EV","50bb","80bb","BTN","BB","4bet","低頻分支"],
    question:"如果要決定這個策略值不值得優先練，還少看哪個數字？",
    feedback:"BTN 面對 9.8bb，只有 0.0106% 加到 18bb。這個 4bet 尺寸幾乎用不到。練習時，應該優先看 BTN 更常採用的行動。",
    sections:[
      {title:"1,755 類翻牌很完整，怎麼還是要小心？",paragraphs:[
        "BTN 在這條線平均有 69.63% equity。這麼高，應該有很多 AA 吧？實際上 BTN 面對 9.8bb，AA 全部跟注，AKo 全部直接全下。整個範圍有 9.087% 會直接全下，這些牌和只跟的 AA 都不會出現在這個 4bet pot。",
        "如果已經面對這個 3b 一萬次，照 0.0106% 的比例只會加到 18 約一次。還得 BB 願意跟，Flop 再過牌才輪到 BTN。完整列舉翻牌不會讓一條極少走到的線變得常見，這種小權重分支的策略對求解細節也可能很敏感。",
      ],chart:compare(rare,"depth",[50,80],"BB 過牌後，BTN 在 4bet pot 的下注比例")},
      {title:"換成 80bb，這個 4bet 尺寸常用得多",paragraphs:[
        "80bb，BTN 同樣開到 2.3bb，BB 加到 10.2bb，BTN 加到 22bb 的頻率是 2.6057%。拿到 AA 有 17.5% 會用這個尺寸。BB 跟了以後，SPR 約 58 ÷ 45.5 ≈ 1.27，比 50bb 時的 32 ÷ 37.5 ≈ 0.85 高。",
        "BB 過牌後，80bb 的 BTN 整體打 83.34%，光小注就佔整個範圍的 75.09%。50bb 的 BTN 幾乎全打，小注卻只有 39.42%。如果把 50bb 那條線套到 80bb，除了打太多，還會把太多牌放進大注。",
      ],chart:compare(rare,"depth",[50,80],"同一決策，40% 底池以內的小注頻率","small")},
      {title:"把一萬次決策換成手牌，剩下哪幾組？",paragraphs:[
        "逐手看 50bb 加到 18bb 的牌，這份解只有 QQ 和 AKs 留下非零的比例。QQ 六組裡有 0.5% 選這個尺寸，乘起來是 0.03 組。AKs 四組裡有 1%，也只有 0.04 組。兩手合起來，連一整組的十分之一都不到。",
        "80bb 時，四組 AKs 全部加到 22bb，QQ 也留下約 1.77 組。假設翻牌 A🔷6♠️2❤️，四組 AKs 裡可以留下三組頂對頂踢腳。跟 50bb 那條只有零點幾組強牌的線相比，現在你能說得出哪些牌真的在用這個尺寸。",
        "那 80bb 要先練哪種翻牌？大盲過牌後，單 A 彩虹面 BTN 約 96% 下注，幾乎都打小。改成三連面，下注只剩約 72%，40% 底池以內的部分又降到約 54%。同樣的 AKs 在 A62 已經是頂對，到了 765 卻得另外看花色和能逼走哪些口袋對。",
        "把三連面固定為 7🔷6☘️5☘️。80bb 的 BB 跟完 22bb，按翻前權重扣掉公共牌，還有 98s 約 3.6 組、87s 約 3 組、76s 約 2 組。翻牌一發，這批牌就分別是最大順、頂對加雙頭順、兩對。這是 BB 剛進翻牌時的數量，還沒扣掉可能領打的部分。",
        "假設這些連張都過牌，BTN 仍有 QQ 可以向 87 拿價值，拿 A☘️K☘️ 也能承受一定反擊，因為落後兩對還能追花。反過來，A♠️K♠️ 連後門花都沒有，想靠一槍讓這三種牌棄牌就很勉強。這樣拆解，才知道要先找哪些沒中的高張 check back，也知道換深度後要重新查哪幾手。",
      ],chart:{after:1,label:"BTN 選擇非全下 4bet，個別手牌留下的組數",unit:" 組",colors:"raise",
        rows:["QQ","AKs"].flatMap(h=>[[50,18],[80,22]].map(([d,size])=>
          [d+"bb "+h,handCombos("d"+d+"-BTN-BB-3",h,"R"+size)])),
        insight:"50bb 的小 4bet 裡，連 QQ 和 AKs 加起來都不到 0.1 組。80bb 卻只靠 AKs 就有四組，這時才值得沿著後續翻牌，研究沒中對怎麼打。"
      }},
      {title:"如果大盲拿 AQ，這兩桌還差在哪裡？",paragraphs:[
        "先算兩次跟注各需要多少權益。50bb 的 BB 要補 8.2bb 爭 37.5bb，跟完就攤牌需要 21.9%。80bb 要補 11.8bb 爭 45.5bb，門檻反而提高到 25.9%。可是 BB 的跟注比例卻從 28.4% 升到 46.8%。",
        "挑 AQo 來看。50bb 這十二組裡，只有約 6.53 組先加到 9.8bb，接下來約 39% 跟，剩 2.54 組。80bb 則是十二組都先加到 10.2bb，其中 93.5% 跟，最後有 11.22 組。兩桌差了四倍多，不能只用跟注要補幾個大盲解釋。",
        "現在固定翻牌 A🔷6♠️2❤️，先扣掉 A🔷，再假設 BTN 拿 A♠️K♠️。BB 剩 A❤️ 和 A☘️，各有三張不同花的 Q 能搭。按翻前同一手牌的各種花色等比例估算，50bb 大盲約留 1.27 組 AQo，80bb 卻有 5.61 組。這些都是 AK 可能跟注的牌，還沒扣掉翻牌先領打的部分。",
        "也要看另一面。80bb 的 BTN 加到 22bb 已經有 A9o、ATo，連 QTo 都有約 1.2 組。BB 拿 AQ 在 A high 牌面可以贏過一些頂對，拿 TT 在低張面也會遇到不少沒中的高牌。50bb 那條線只剩 QQ 跟 AKs，讓人覺得理所當然的高頻下注，換深一點就得重算。"
      ],chart:{after:2,label:"BB 先 3bet 再跟 4bet，翻牌前還剩幾組？",unit:" 組",colors:"call",
        rows:["QQ","TT","AQo"].flatMap(h=>[50,80].map(d=>[d+"bb · "+h,handCombos("d"+d+"-BTN-BB-4",h,"C")])),
        insight:"50bb 的 QQ 在大盲面對 4bet 時全部直接全下，80bb 還有約兩組跟進來。AQo 的差距更大，連第一次願意 3bet 的數量都不一樣。"
      }},
    ],
    rule:"發現很極端的報表，先退回上一街檢查有多少牌選這個尺寸，再評估選錯會損失多少。罕見分支的高頻動作不直接當成實戰規則。",
    transfer:"如果 50bb 的 BTN 把所有 AA 和 KK 都加到 18bb，這份報表還適用嗎？",
    resolution:"這個假設已經改掉 BTN 的 4bet 範圍，原本 BB 翻前的回應也可能要變。這張圖只能當原始對照，要把新的範圍放回去重算。",
  },
];
