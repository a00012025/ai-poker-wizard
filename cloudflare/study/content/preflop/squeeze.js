import data from "../../squeeze.json" with {type:"json"};
import {combinations,round} from "./field-squeeze-evidence.js";
import {gap,handCombos,pct} from "../../frequency.js";
import {opposition} from "../../opposition.js";
import {chart} from "../../lesson-chart.js";
import {jointFolds} from "./joint-folds.js";
import {equityWithout,percent,versus} from "../core/defence-ranges.js";

const depths = [20,30,50];
const lj = "LJ-HJ-BTN";
const late = "BTN-SB-BB";
const blind = "CO-BTN-BB";
const small = "CO-BTN-SB";
const early = "UTG+1-CO-BB";
const root = (spot, depth = 30) => "sq" + depth + "-" + spot;
const hijackFlat=data[root(lj,50)].parent;
const path = id => Object.keys(data).filter(k=>k===id || k.startsWith(id+"-"));
const chips = (label,rows,unit="%") => ({label,rows,unit});
const jam = a => a.jam;
const call = a => a.code === "C";
const seats = ["LJ","HJ","CO","BTN","SB","BB"];
const afterFlat = seat => root("UTG-UTG+1-"+seat);
const icm = root(late,"i25a");
const pko = root(late,"p25");

function kingSevenResponses(){
  const id=root(late,50)+"-raise";
  const button=opposition(data[id],"K5o");
  const smallBlind=opposition(data[id+"-F"],"K5o");
  const weight=(groups,action,h)=>groups.find(g=>g.code===action).kept.find(x=>x.name===h).w;
  return [
    ["BTN 棄牌 K7o",weight(button,"F","K7o")],
    ["BTN 跟 K7s",weight(button,"C","K7s")],
    ["SB 棄牌 K7s",weight(smallBlind,"F","K7s")],
  ];
}

export const squeeze = [
  {
    id:"squeeze-depth", focus:"AQo", title:"LJ open、HJ 跟注，BTN 的 AQo 在多深時還會直接推？",
    intro:"LJ 開池，HJ 平跟，CO 棄牌。輪到 BTN 拿 AQo，這時再做 3bet 就叫 squeeze。把有效籌碼從 20bb 拉到 50bb，除了選擇加多少，還得考慮平跟能保留多少翻後價值。先固定兩盲還沒做決定，等確認誰願意跟注全下，再分別估算只剩一家對手的情況。",
    tags:["翻前","Chip EV","BTN","squeeze","20bb","30bb","50bb"],
    nodeIds:depths.map(d=>root(lj,d)).concat([20,50].map(d=>root(lj,d)+"-jam"),root(lj,50)+"-jam-F",hijackFlat),
    question:"只看 20、30、50bb 三個深度，哪一組的 AQo 主要靠平跟進翻牌？",
    feedback:"20bb 全部直接推。30bb 有 72.4% 推，其他加到 7.4bb。50bb 直接推的頻率歸零，53.4% 跟注，剩下加到 8.1bb。",
    sections:[
      {title:"直接收池和被跟注，分開算",paragraphs:[
        "20bb 時 LJ 開到 2bb，HJ 跟注，加上盲注和 ante，底池有 6.5bb。BTN 一推，四家都棄牌，拿走的籌碼相當於有效籌碼的 32.5%。換成 50bb，LJ 開到 2.3bb，底池增加到 7.1bb，贏下它只相當於有效籌碼的 14.2%。",
        "再看兩盲都棄牌、LJ 跟注全下、HJ 棄牌的情況。20bb 時兩家各放 20bb，加上 HJ 留下的 2bb 和盲注、ante 共 2.5bb，BTN 需要 20 ÷ 44.5 ≈ 44.9% 的攤牌勝率才能打平。50bb 時門檻變成 50 ÷ 104.8 ≈ 47.7%。這裡先假設只有 LJ 跟注。實戰還有 HJ 和兩盲也能跟，各家願意跟到底的牌也會隨碼量改變。",
      ],chart:chips("BTN 的全範圍 jam 頻率",depths.map(d=>[d+"bb",pct(root(lj,d),jam)]))},
      {title:"30bb 推了七成多，真的比加到 7.4bb 賺嗎？",paragraphs:[
        "30bb 的 AQo 加到 7.4bb 和推 30bb，EV 同為 1.617bb，平跟則少了 0.327bb。換成 50bb，平跟和非全下 3bet 各有 0.694、0.695bb，推只剩 0.564bb。簡化策略時，30bb 可以先排除平跟，50bb 可以先排除直接推。",
        "如果把這個結論套到所有兩高張，就會漏掉 AKo。50bb 時 AKo 仍有 83.6% 直接推。假設對手願意拿 AQ 跟注全下，同樣中 A，拿 AQ 常要平分，拿 AK 則有踢腳優勢。但 AKo 非全下 3bet 和推的 EV 只差 0.001bb，實戰不必精準模仿這個比例。",
      ],chart:chips("50bb 的 AQo，各行動 EV",[["跟注",0.694],["加到 8.1",0.695],["推 50",0.564]],"bb")},
      {title:"BTN 推進去，LJ 還願意拿 AQo 跟注全下嗎？",paragraphs:[
        "前面假設有人拿 AQ 跟注全下，現在沿著這條線去看。BTN 推，兩盲棄牌，輪到最初開池的 LJ 決定。20bb 時 LJ 已經放了 2bb，只要再補 18bb。假設 HJ 棄牌，最後底池 44.5bb，LJ 需要約 40.4% 勝率，比剛才 BTN 主動推進去所需的 44.9% 低。",
        "到了 50bb，LJ 還要補 47.7bb。同樣先假設 HJ 會棄牌，底池是 104.8bb，打平要約 45.5%。這時 LJ 連 99 都棄牌，AQo 也全部棄牌。以 BTN 拿 AKo 來說，原本想讓對方拿較差的 A 跟注，現在得先扣掉這一批 AQo。",
        "圖裡的 EV 已經包含 HJ 還能行動的影響。兩個深度的 BTN 全下範圍也不同，不能用門檻升高多少，直接換算成 LJ 的損失。這裡更好用的分界是同花與不同花。50bb 的 AQs 仍然全部跟注全下，如果還沒指定 BTN 手牌，直接把 AQ 全部排除會少算四組。假設 BTN 拿 AKo，這張 A 又會擋掉一組 AQs。"
      ],chart:{
        label:"兩盲都棄牌，LJ 跟注 BTN 的全下比棄牌多賺多少",unit:"bb",colors:"call",
        rows:["AQo","AQs"].flatMap(h=>[20,50].map(d=>
          [h+" · "+d+"bb",gap(root(lj,d)+"-jam",h,"C","F")])),
        insight:"20bb 的兩種 AQ 都能跟。到了 50bb，AQo 退場，AQs 還能跟。換位看跟注全下的範圍，才能知道 BTN 推進去後有多少機會遇到踢腳較差的 A。"
      }},
      {title:"LJ 放棄 99，還能把另外那家也算成會棄牌嗎？",paragraphs:[
        "50bb 那桌，BTN 推，兩盲都棄牌。LJ 和先前跟注的 HJ 各投入 2.3bb，眼前都有機會看到 57.1bb。LJ 拿 99 不願意跟注全下，等到 LJ 棄牌，HJ 拿 99 卻願意補完 47.7bb。這時只要擊敗 BTN 就能拿走底池。",
        "別一下把六組 99 都放進 HJ 的跟注全下的範圍。前面選擇平跟的部分只剩約 3.70 組。再把底牌換回 AQo，兩家就都棄牌。光是讓原開池方棄牌，還算不出 BTN 推 AQo 有多少機會直接收池。"
      ],chart:{
        label:"BTN 推 50bb，LJ 和 HJ 跟注各比棄牌多賺多少？",unit:"bb",colors:null,
        rows:["99","TT","AQo"].flatMap(h=>["","-F"].map((suffix,i)=>[
          (i?"HJ ":"LJ ")+h,gap(root(lj,50)+"-jam"+suffix,h,"C","F")
        ])),
        insight:"HJ 的數字以 LJ 已棄牌為前提。兩家拿 TT 都跟，拿 AQo 都棄牌，99 卻只有 HJ 願意跟注全下。"
      }},
      {title:"HJ 剛才平跟，手上還可能有 KK 嗎？",paragraphs:[
        "把牌局倒回 HJ 第一次行動。LJ 開到 2.3bb，HJ 的 AA 全部 3bet。拿 KK 也幾乎每次加注，但有 0.4% 會平跟。六組 KK 乘完，還有 0.024 組。",
        "再往下看，QQ 留下 1.08 組，JJ 約 1.7 組，TT 超過四組。所以 BTN 推出去，遇到 LJ 跟注，和 LJ 棄牌、換成 HJ 跟注，碰到大對子的機會會差很多。"
      ],chart:chart("50bb，HJ 面對 LJ 開池，平跟範圍裡各有幾組？",
        ()=>["AA","KK","QQ","JJ","TT","99"].map(h=>[h,round(combinations(hijackFlat,"C",[h]))]),
        "先不指定 BTN 的牌。HJ 的 KK 平跟非常少，最後面對全下的明細沒有列出這 0.024 組，不能把它當成確定棄牌。","call"," 組")},
      {title:"假如都只剩一家跟注全下，遇到哪一家比較好？",paragraphs:[
        "固定 50bb，兩個盲位都棄牌。先把 LJ 願意跟注全下的牌拿出來，假設 HJ 也棄牌。假設 BTN 拿 AQo 也推 50bb，最怕碰到 AK 和大對。這是拿原解不推的牌來試算。LJ 的 AKo 還有九組、AKs 三組，KK 六組、AA 三組。這四手就占了願意跟注全下的 38 組裡的 21 組。",
        "把 BTN 手牌換成 AKo，LJ 的 KK 只剩三組，QQ 卻從三組回到六組。這兩種手牌湊起來都還有九組，但是碰到 QQ 有兩張高牌，碰到 KK 只有 A 比它大。再看對方的 AK，原本中了 A 還輸踢腳，現在有不少會平分。這幾個差別加起來，兩手被 LJ 跟注全下時的估計權益差了超過 11%。",
        "換成 LJ 棄牌，輪到 HJ。HJ 當初平跟的 99，約 3.7 組全都願意跟到底。AA 已經在前面加注，KK 極少平跟，以下試算只納入有跟注回應的牌。BTN 拿 AKo 遇到這段範圍，估計剛好有機會分回推進去的 50bb，拿 AQo 還差得遠。",
        "試算把兩家的跟注範圍分開，扣除 BTN 底牌，按剩餘組合和跟注頻率加權，單挑模擬發完公共牌，平分各算一半。沒有還原其他人的棄牌。最接近 47.7% 的那一欄，跟門檻只差不到 0.5%，不能光憑這個差距斷定划算。"
      ],chart:chart("BTN 推 50bb，假設只有指定的一家跟注全下，攤牌能拿回幾成？",()=>
        ["","-F"].flatMap((suffix,i)=>["AQo","AKo"].map(h=>[
          h+(i?" 對 HJ":" 對 LJ"),percent(versus(root(lj,50)+"-jam"+suffix,h,"C").eq)
        ])),
        "圖裡只看被跟注後的權益。即使被跟時拿不回 50bb，只要四家夠常棄牌，直接推仍可能賺錢。接著要跟加到 8.1bb、平跟的 EV 比較。",null,"%",2)},
    ],
    rule:"準備 squeeze，先算所有人都棄牌能拿多少，再選一種被跟注的情況，算出打平需要的勝率。最後比較直接推、非全下 3bet 和平跟的 EV。",
    transfer:"如果 HJ 也跟注，還能用 44.9% 當 20bb 的門檻嗎？",
    resolution:"兩盲棄牌，LJ、HJ 都跟，三家各放 20bb，總池 62.5bb。BTN 只需分到 32% 就能打平，但得重算 AQo 對兩個跟注範圍的勝率，不能沿用單挑 LJ 的數字。",
  },
  {
    id:"squeeze-trap", focus:"AA", title:"HJ 都只是跟注了，怎麼還會推回來？",
    intro:"30bb，LJ 開到 2.1bb，HJ 平跟，CO 棄牌。BTN squeeze 到 7.4bb，兩盲都棄牌。LJ 還能 4bet jam，那先前放棄 3bet 的 HJ 呢？",
    tags:["翻前","Chip EV","30bb","HJ","LJ","squeeze","back jam"],
    nodeIds:["d30-LJ-HJ-2",...path(root(lj)),"course-sq30-lj-call-hj"],
    question:"如果 LJ 棄牌，HJ 的 4b jam 大約還有多少？",
    feedback:"LJ 有 19.8% 直接推。若 LJ 棄牌，輪到 HJ 仍有 18.9% 推回來。後一個比例只計算 LJ 已經棄牌的情況。",
    sections:[
      {title:"原本 HJ 有幾組 AA？",paragraphs:[
        "LJ 開池時，HJ 拿 AA 有 23% 平跟，TT 有 29%。兩手各六組，乘上平跟頻率，跟注範圍就保留了 1.38 組 AA、1.74 組 TT。這裡先算等效組合數，還沒扣除 BTN 底牌造成的阻擋。",
        "BTN 加到 7.4bb，LJ 棄牌後，HJ 的 TT 全部直接推，AA 卻有 79.1% 只跟。假設 BTN 拿 KQ，翻牌只中一張 K 或 Q，就能超過 TT，卻仍輸給 AA。若翻牌是 KQ2，連 AA 也落後。慢打都有風險，但讓兩張活牌現在就棄牌，對 TT 更有價值。AA 平跟和推的 EV 只差 0.001bb。",
      ],chart:chips("HJ 面對 7.4bb，LJ 已棄牌。各手牌推回去的頻率",["66","TT","AA","A5s"].map(h=>[h,pct(root(lj)+"-raise-F",jam,h)]))},
      {title:"BTN 直接推 30bb，為什麼 66 在 HJ 能跟注全下，在 LJ 卻要棄牌？",paragraphs:[
        "兩家都已投入 2.1bb，LJ 拿 66 全部棄牌。等 LJ 棄牌，HJ 拿同一手 66 卻有 32.4% 會跟注。這裡多知道了一件事，LJ 不會再參與這個底池。",
        "HJ 補 27.9bb 去爭 64.6bb，約需 43.2% 勝率，跟完就攤牌。LJ 做決定時只知道兩盲棄牌了，跟注後還可能打三人池。兩個位置原先入池的範圍也不同。先比較兩家拿 66 跟注全下的代價，再看 HJ 如果換成 77、88 會怎麼選。",
        "回頭看 BTN，66、77、88 都沒放進全下範圍，99 卻有八成多會推，TT 全部直接推。HJ 從 66 換成 77，能贏的口袋對幾乎沒增加。光憑這份資料，還分不清這幾手接近打平的牌，差距有多少來自求解精度。",
      ],chart:{
        label:"BTN 直接推 30bb，跟注比棄牌多賺多少？HJ 一律在 LJ 棄牌後行動",unit:"bb",colors:"call",after:1,
        rows:[["LJ","66"],["HJ","66"],["HJ","77"],["HJ","88"]].map(([seat,h])=>
          [seat+" "+h,gap(root(lj)+(seat==="HJ"?"-jam-F":"-jam"),h,"C","F")]),
        insight:"LJ 拿 66 跟注要少賺約 0.8bb，HJ 卻幾乎打平。再看 HJ 三手口袋對，66 和 88 都有時會跟注，夾在中間的 77 反而全部棄牌。為什麼對子大一點，勝率卻不一定高多少？"
      }},
      {title:"先跟再推的範圍裡，為什麼還有 A5s？",paragraphs:[
        "回到 HJ，先跟了 2.1bb，等到 BTN 加到 7.4bb，兩盲和 LJ 都棄牌。拿 A5s 現在有約四成推回去。如果 BTN 先推，A5s 反而每次都棄牌。這手牌究竟靠什麼才有機會全下獲利？",
        "先看自己還能推的情況。眼前有 14.1bb，HJ 推要再放 27.9bb。假設被跟一定輸，得有約三分之二的機會讓 BTN 棄牌才打平。A5s 手上的 A 能把 AA 從六組減成三組，拿掉部分對手很願意跟注全下的牌。萬一撞到 KK，還有機會中 A，或靠順子和同花反超。",
        "如果 BTN 已經推了，即使擋到三組 AA，也沒有機會打掉其他比自己強的牌。HJ 現在只能靠攤牌，跟注相對棄牌少賺約 3.18bb。這個差距跟對 7.4bb 時的幾個千分之一大盲不同，已經足以改變實戰決定。"
      ],chart:{
        label:"LJ 棄牌後，HJ 拿 A5s 各種打法相對當下棄牌的 EV",unit:"bb",colors:["call","jam","call"],
        rows:[["對 7.4 跟","raise","C"],["對 7.4 推","raise","RAI"],["對全下跟","jam","C"]].map(([label,branch,code])=>
          [label,gap(root(lj)+"-"+branch+"-F","A5s",code,"F")]),
        insight:"還有機會讓 BTN 棄牌時，跟注、推和棄牌的 EV 都相當接近。推的頻率雖然高過平跟，EV 卻略低，這點差距可能來自收斂誤差。"
      }},
      {title:"先跟再推，看到 A5s 的機會比 AA 大？",paragraphs:[
        "HJ 原本有約 3.36 組 A5s 跟進來。等到 LJ 面對 7.4bb 加注棄牌，再乘上 HJ 此時約四成的推牌率，剩 1.35 組。AA 本來只跟進 1.38 組，在這裡又多半選跟，最後反推只剩約 0.29 組。先不看 BTN 的底牌，兩手就差了四倍多。",
        "如果 LJ 也跟到 7.4bb，HJ 拿 A5s 每次都棄牌，拿 AA 則是 1.38 組全推。現在底池已有 19.4bb，還有兩家可能願意跟注。AA 推比平跟多賺約 1.96bb，A5s 推卻比棄牌少賺約 0.71bb。只要多一家跟注，這兩手在全下範圍裡的比例就反過來了。",
        "回到 BTN。兩盲棄牌之後，LJ 約 19.8% 直接推。若 LJ 棄牌，HJ 約 18.9% 推。若 LJ 跟注，HJ 則剩 11.4% 推。先不扣各自手上的牌，後兩種情況分別乘上 LJ 棄牌的 75.3% 和跟注的 4.9%，三種加起來，粗估 BTN 會有約 34.6% 遇到全下。"
      ],chart:{
        label:"BTN 加到 7.4bb，兩盲與 LJ 棄牌，HJ 原本平跟的牌還有幾組推？",unit:" 組",colors:"jam",
        rows:["AA","TT","A5s","AQo"].map(h=>[h,handCombos(root(lj)+"-raise-F",h,"RAI")]),
        insight:"LJ 先棄牌時，A5s 比 AA 常見，AQo 又比 A5s 多。LJ 先跟注時，這張圖就不適用了。"
      }},
      {title:"輪到 BTN，88 跟 KQo 最在意的是同一手牌嗎？",paragraphs:[
        "BTN 拿 88 有約四成一加到 7.4bb，KQo 有約四成四走這條路。現在 HJ 推，其他人都棄牌了。兩手都要再補 22.6bb 去分 64.6bb，打平需要約 35%。",
        "先看剛才算出來的 A5s。88 對它有約 66% 勝率，KQo 卻只有約 40%，因為兩張高牌都比 A 小。再看 HJ 推得更多的 AQ。88 可以跟兩張高牌拚，KQo 即使中 Q，還得想辦法打贏對手更大的踢腳。",
        "把 HJ 每手牌依照先跟再推的比例加權，扣掉 BTN 的兩張牌，模擬兩家打到攤牌。假設 HJ 把所有 A5s 改成棄牌，其餘不動，88 從 38% 掉到約 35.8%，還貼著門檻。若留下 A5s，改成把 AQo、AQs 全拿去平跟，88 對剩下的推牌只剩約 28%。",
        "同樣把 AQ 移出全下，KQo 卻從約 34% 拉高到 38.4%。這也說明一件事。對手越少拿 AQ 推，想用 88 跟注全下越辛苦，拿 KQo 跟注全下反而輕鬆了。兩種改法都沒重算其他手牌的策略，也沒還原前面幾家的棄牌，接近 35% 時尤其要保留誤差。",
      ],chart:chart("HJ 先跟再推，改掉其中一種牌之後，BTN 的估計勝率",()=>
        ["88","KQo"].flatMap(h=>{
          const jammed=versus(root(lj)+"-raise-F",h,"RAI");
          return [[h+" 對全部",percent(jammed.eq)],[h+" 少 A5s",equityWithout(jammed,["A5s"])],
            [h+" 少 AQ",equityWithout(jammed,["AQs","AQo"])]];
        }),
        "每次只拿掉一類牌。拿 88 的時候 HJ 約有 6.86 組 AQ 推，拿 KQo 擋住一張 Q，還有約 5.15 組。兩手牌期待對手放進來的組合剛好相反。")},
    ],
    rule:"面對跟注方，先算有多少強牌會先跟再推。輪到你跟注全下，還要看跟完能不能結束翻前行動。",
    transfer:"BTN 加到 7.4bb 後，被推的機率是 19.8% 加 18.9% 嗎？",
    resolution:"HJ 的 18.9% 要先乘上 LJ 棄牌的機率。還得另外計入 LJ 跟注後 HJ 再推的分支，並扣除 BTN 底牌擋住的組合。",
  },
  {
    id:"squeeze-blinds", focus:"66", title:"同樣一個 6.7bb 的池，為什麼小盲棄牌快八成？",
    intro:"30bb，CO 開到 2.1bb，BTN 平跟。先看 SB，接著假設 SB 棄牌，換 BB 做決定。兩家翻後都沒位置，跟進去的價格和風險差多少？",
    tags:["翻前","Chip EV","30bb","SB","BB","overcall","squeeze"],
    nodeIds:[root(small),root(blind),"c30-BB-CO","c30-BB-BTN",root(late),...path(root(blind)).slice(1),root(small)+"-jam",root(small)+"-jam-F"],
    question:"這兩個位置，哪個動作的全範圍頻率差最多？",
    feedback:"SB 只有 10.7% 會 overcall，BB 有 51.5%。兩邊直接推的比例反而都在 8% 左右。",
    sections:[
      {title:"小盲的價格還沒確定",paragraphs:[
        "假設 SB 跟、BB 棄牌，SB 補 1.6bb 去爭 8.3bb，打平需要約 19.3%。如果 SB 棄牌，BB 只要補 1.1bb 去爭 7.8bb，門檻降到約 14.1%。兩個數字都假設翻後一路過牌到攤牌。",
        "SB 跟了，BB 其實拿到更好的底池賠率，還能 squeeze。SB 花了 1.6bb 仍可能在翻前被迫棄牌，BB 補完 1.1bb 卻一定看得到翻牌。以 Q9o 為例，SB 跟注 EV 是 −0.347bb，BB 則有 +0.155bb。",
      ],chart:chips("CO open，BTN 跟注後各位置再跟的比例",[["SB",pct(root(small),call)],["BB",pct(root(blind),call)]])},
      {title:"BTN 棄牌，BB 的價格變差，怎麼反而跟得更多？",paragraphs:[
        "BTN 棄牌後，底池剩 4.6bb，BB 一樣補 1.1bb，門檻升到 19.3%。但 BB 跟注率從 51.5% 升到 64.9%，K5o 也從約一半跟注變成全部跟注。翻牌中 K 時，少了一家可能拿更好 K 的對手，頂對就比較容易拿到價值。",
        "66 的兩種打法甚至往相反方向變。只對 CO，跟注有 1.354bb，推有 1.755bb。多了 BTN 平跟，跟注升到 1.635bb，推卻降到 1.504bb。中暗三條時多一家可能跟注，翻前推時也多一家可能跟注全下。哪個影響更大，得分別比較兩條線。",
      ],chart:chips("BB 拿 66，推相對跟注多賺多少",[["只對 CO",0.401],["多了 BTN",-0.131]],"bb")},
      {title:"讓 KJs 從盲位換到前兩家，誰最難跟注全下？",paragraphs:[
        "小盲的 KJs 約六成推、四成加到 8.1bb，換成大盲卻全部跟注。實戰若想把兩家都趕走，先不看自己的底牌，從對面看這一推。小盲推、大盲棄牌，CO 拿 KJs 也棄牌。若 CO 已棄牌，輪到 BTN 拿 KJs，補完就能單挑，這次跟注全下比棄牌多 0.111bb。",
        "改成小盲先棄牌，由大盲推。CO 拿 KJs 約三分之二會跟注，跟注全下和棄牌只差 0.011bb。大盲原先的 1bb 算在全下裡，底池反而少半個盲，不能用價格較好來解釋。兩個盲位各自拿來推的牌不同。"
      ],chart:{
        label:"盲位推 30bb，CO 或 BTN 拿 KJs 跟注比棄牌多賺多少？",unit:"bb",colors:null,
        rows:[small,blind].flatMap(spot=>["","-F"].map((suffix,i)=>[
          (i?"BTN 對 ":"CO 對 ")+data[root(spot)].actor,gap(root(spot)+"-jam"+suffix,"KJs","C","F")
        ])),
        insight:"BTN 的數字以 CO 已棄牌為前提。BTN 先前只是平跟，這時跟注就確定單挑，反而能拿比 CO 更邊緣的牌跟注全下。"
      }},
      {title:"輪到 BTN 拿 KJs，怎麼底池小一點還多賺了？",paragraphs:[
        "剛才都是 CO 棄牌，BTN 補 27.9bb，跟完就攤牌。小盲推，底池最後有 64.1bb，打平要 43.53%。大盲推，最後只有 63.6bb，反而要 43.87%。把跟注比棄牌多賺的錢加回 27.9bb，再除以總池，KJs 在原解能分到約 43.70% 和 44.63%。",
        "想像翻牌只有一張 K，最不想看到的是 AK、KQ。只中一張 J 呢？還要躲 AJ。兩盲的 AKo、AJo 都直接推，差別出在 KQo、KQs 和 AJs。扣掉 BTN 的 K 和 J，小盲拿這三手合計約 8.21 組推，大盲卻只剩 2.52 組。",
        "把這三手暫時從兩邊的推牌裡扣掉，其餘頻率固定，剩下的牌照組合加權。模擬單挑發完公共牌，KJs 能分到的比例都回到約 45%。圖上原本將近 1% 的落差幾乎消失了。",
        "還有個很醒目的差別。大盲的 ATo 有 11.16 組推，小盲一組也沒推。可是 KJs 對 ATo 還有約 43.6% 勝率，跟整體很接近。只拿掉大盲的 ATo，KJs 的估計勝率只變動約 0.1%。多出很多組，未必就對勝率影響最大。",
      ],chart:chart("BTN 拿 KJs，對方全下裡少了 KQo、KQs 和 AJs，勝率怎麼變？",()=>
        [small,blind].flatMap(spot=>{
          const id=root(spot),seat=data[id].actor,range=versus(id,"KJs","RAI");
          return [[seat+" 原範圍",percent(range.eq)],[seat+" 扣掉三手",equityWithout(range,["KQo","KQs","AJs"])]];
        }),
        "四格都用同一套單挑試算。只扣 BTN 底牌，沒還原其他人的棄牌，也沒重算對手會改推哪些牌。原範圍的模擬勝率和從跟注 EV 換算的結果會有小幅落差。")},
      {title:"多一家平跟，為什麼 22 和 ATo 的跟注價值往反方向走？",paragraphs:[
        "回到 CO 開 2.1bb、SB 棄牌的例子。把 BTN 從棄牌換成平跟，BB 拿 22 跟注的 EV 從 0.892bb 升到 1.400bb，打法也從全部直接推變成全部跟注。換成 ATo，跟注卻從 1.890bb 降到 1.192bb。兩手都要補一樣多的籌碼，底池也都多了 2.1bb。",
        "想像翻牌是 A、7、2。拿 22 中暗三條，多一家拿 Ax 跟注是好事。拿 ATo 中頂對，多一家拿 Ax 就得問踢腳了。A9 願意跟，還有價值可拿。遇到 AJ，就可能拿著踢腳較小的頂對一路跟注。這是一種理解兩手差異的方式，單靠這張翻牌解釋不了整體 EV。",
        "把 8 人桌對稱碼量 30bb 的 Chip EV 解全部排開。每次固定開到 2.1bb 的位置和輪到誰決策，只讓中間一家從棄牌改成平跟。比較跟注相對於棄牌能多賺多少，56 組裡 22 全部上升，ATo 全部下降。這 56 組位置搭配共用 21 個無人平跟的對照節點，每組算一次，沒有按實戰出現頻率加權。",
        "那 22 就一定要跟嗎？偏偏跟注改善最多的那組，BB 仍然全部直接推。BTN 開池，SB 從棄牌改成跟，BB 的 22 跟注從 0.959bb 升到 1.611bb，但推有 1.897bb。反過來，剛才 CO 開池、BTN 跟注時，BB 的 ATo 雖然跟注價值下降，推也只有 1.197bb，比跟多 0.005bb。知道哪手更受益於多人池，下一步還得跟加注比。",
      ],chart:chips("多一家平跟後，跟注相對棄牌的 EV 變化（56 組位置搭配）",[
        ["22 最小值",0.017],["22 中位數",0.406],["22 最大值",0.652],
        ["ATo 最小值",-0.784],["ATo 中位數",-0.3695],["ATo 最大值",-0.021]],"bb")},
    ],
    rule:"前面有人平跟，別只算多出來的底池賠率。先看後面還有誰能 squeeze，再看翻牌中一對時，可能被幾家的踢腳壓制。",
    transfer:"如果 SB 也跟，BB 需要補多少？跟完底池有多大？",
    resolution:"SB 再補 1.6bb，底池變成 8.3bb。BB 補 1.1bb 後總池有 9.4bb，假設翻後過牌到底，約需 11.7% 勝率。這次是四人池，不能直接套用三人池的 BB 跟注範圍。",
  },
  {
    id:"squeeze-origin", focus:"A5s", title:"都有人 open、有人跟，BB 怎麼知道要推多寬？",
    intro:"30bb，UTG+1 open、CO call，其他人棄牌到 BB。把這兩家一起往後移成 CO open、BTN call。兩次都開到 2.1bb，底池同樣是 6.7bb。",
    tags:["翻前","Chip EV","BB","UTG+1","CO","BTN","squeeze"],
    nodeIds:[root(early),root(blind),"d30-UTG+1-CO-2","d30-CO-BTN-2",root("UTG+1-BTN-BB"),
      ...[20,50].flatMap(d=>[root(early,d),root(blind,d)]),
      ...[early,blind].flatMap(spot=>[root(spot)+"-jam",root(spot)+"-jam-F"])],
    question:"把前兩家都往後移，大盲的哪個動作增加最多？",
    feedback:"跟注只從 51.3% 變成 51.5%，非全下 3bet 從 4.0% 到 5.1%，推卻從 4.1% 增加到 8.6%。",
    sections:[
      {title:"拿 A5s 來比，兩次都能擋住 AA 和 AK",paragraphs:[
        "面對 UTG+1 跟 CO，A5s 有 59.5% 全下，換成 CO 跟 BTN 就全部直接推。A 這個 blocker 一直都在，變的是前面兩家可能拿什麼牌。",
        "CO 面對 UTG+1 有 13.5% 平跟，BTN 面對 CO 則跟到 20.8%。假如平跟裡多了 KQo 這類面對全下會棄牌的牌，A5s 推就能剝奪它翻牌反超的機會。若多出的是慢打的 AA，對 A5s 反而不利。要判斷推的價值，得看多了哪些牌。",
      ],chart:chips("BB 拿 A5s 推的頻率",[
        ["UTG+1 開，CO 跟",pct(root(early),jam,"A5s")],["CO 開，BTN 跟",pct(root(blind),jam,"A5s")]
      ])},
      {title:"用 K8o 檢查這個解釋",paragraphs:[
        "30bb 時，K8o 面對 UTG+1 開池、CO 跟注，跟進去只賺 0.007bb。換成 CO 開池、BTN 跟，能賺 0.111bb。兩次幾乎都跟，前者卻已經接近棄牌邊界。到了 50bb，前者跟注剩 −0.077bb，改為全部棄牌，後者還有 +0.084bb。",
        "50bb 時，兩組都是補 1.3bb 進入已有 7.1bb 的底池。價格完全相同，差別要從對手的牌找。試著列出兩家可能持有的 Kx，翻牌中 K 後，哪些踢腳比 8 差，還願意繼續跟注？",
      ],chart:chips("BB 的 K8o 跟注 EV",[
        ["30 前位組",0.007],["30 後位組",0.111],["50 前位組",-0.077],["50 後位組",0.084]],"bb")},
      {title:"先固定 UTG+1 開池，只把平跟的人換到 BTN",paragraphs:[
        "一次換兩個位置，很難判斷多推的 A5s 從哪裡來。加一組對照，保留 UTG+1 開池，這次 CO 棄牌、BTN 跟。大盲的 A5s 從約六成推變成約九成六推。光是換掉跟注方，原本的頻率落差就消失了大半。",
        "換個角度看，大盲整體只從 4.1% 推到 4.5%，直到換成 CO 開池才增加到 8.6%。即使 A5s 幾乎全部直接推，平跟仍然很賺。若從它推了幾成，去推測其他同花 A 或整體的加注策略，會高估這一次換位的影響。"
      ],chart:{
        label:"30bb，大盲 A5s 直接推比平跟多賺多少",unit:"bb",colors:null,
        rows:[["UTG+1、CO",early],["UTG+1、BTN","UTG+1-BTN-BB"],["CO、BTN",blind]].map(([label,k])=>
          [label,gap(root(k),"A5s","RAI","C")]),
        insight:"只換跟注方，推的頻率增加 36%，推相對於跟的優勢卻只多 0.003bb。這裡推跟平跟的 EV 幾乎相同，頻率變化很容易放大解的微小差異。"
      }},
      {title:"平跟的牌變多，慢打的 AA 也會變多嗎？",paragraphs:[
        "回到最初兩組對照，把跟注方的 AA 和 KQo 找出來。CO 面對 UTG+1 時，AA 約兩成跟。BTN 面對 CO 時，AA 全部平跟。KQo 倒是從約八成六跟降到七成左右，其餘改成直接推。",
        "大盲拿 A5s，這兩組對抗裡有機會遇到的 AA 都先減半，剩下約 0.65 組和三組。即使後一組留下更多 AA，大盲整體仍推得更寬。判斷這裡可以推多少，得把其他平跟牌和開池方願意跟注全下的牌一起算進去。"
      ],chart:{
        label:"兩位跟注方各自帶進來的牌，尚未扣除大盲底牌",unit:" 組",colors:"call",
        rows:["AA","KQo"].flatMap(h=>[["CO","d30-UTG+1-CO-2"],["BTN","d30-CO-BTN-2"]].map(([seat,id])=>
          [seat+" · "+h,handCombos(id,h,"C")])),
        insight:"後位組的平跟範圍較寬，偏偏 AA 更多、KQo 更少。要解釋大盲為什麼更常推，得看他能多打掉哪些牌。只挑 KQo 來看，反而會看錯方向。"
      }},
      {title:"同樣想用 A5s 讓較大的 A 棄牌，這次能讓 AJo 棄牌嗎？",paragraphs:[
        "大盲推 30bb。前位那桌，UTG+1 拿 AJo 跟注要少賺 2.444bb。等他棄牌，原本跟進來的 CO 拿 AJo 也全部棄牌。換成後位那桌，CO 自己開到 2.1bb，拿 AJo 已經能跟注全下。若 CO 棄牌，BTN 拿 AJo 也會跟注。",
        "回到大盲的 A5s，拿走一張 A 只會擋掉四分之一的 AJo。後位那桌留下來的 AJo 依然壓著自己，倒是 KQo 在這四次決定卻都會棄牌。這裡推得更寬，並沒有讓每一手較大的 A 都更怕跟注全下。實戰看見對手開得寬，先查遇到推時，他連哪些邊緣牌也願意跟。"
      ],chart:{
        label:"大盲推 30bb，開池方和跟注方拿 AJo 跟注各比棄牌多賺多少？",unit:"bb",colors:null,
        rows:[early,blind].flatMap(spot=>["","-F"].map((suffix,i)=>{
          const id=root(spot)+"-jam"+suffix;
          return [data[id].actor+(i?" 先跟":" 先開"),gap(id,"AJo","C","F")];
        })),
        insight:"每一組先看開池方，再假設他棄牌了才看跟注方。CO 拿同一手 AJo，在兩桌的任務完全不同，不能只靠位置背跟注全下表。"
      }},
      {title:"後位這桌，為什麼 66 平跟，77 卻推了？",paragraphs:[
        "前位那桌，66、77 全部跟注。換成 CO 開池、BTN 平跟，66 還是全部跟注，77 卻全部直接推。多一點牌力，到底是讓兩個人都棄牌的機會變高了，還是被跟注時差很多？",
        "先算第一件事。固定 BB 的兩張牌，把開池方和跟注方的底牌兩兩配起來，不能共用同一張牌。每一對按先開、先跟的比例加權，當中開池方會棄牌、接著跟注方也會棄牌的權重，除以全部配法的權重，就是直接收下 6.7bb 的估計機率。",
        "換到後位那桌，拿 77 比拿 66 多不到 0.5% 能直接贏。原解中，77 推比跟多賺 0.482bb，66 推卻比跟少 0.131bb。只看這麼小的棄牌率落差，還解釋不了兩手的取捨。",
      ],chart:chart("BB 推 30bb，前兩家都棄牌的估計機率",()=>
        [early,blind].flatMap((spot,i)=>["6","7"].map(rank=>{
          const id=root(spot)+"-jam";
          return [(i?"後位 · ":"前位 · ")+rank+rank,percent(jointFolds(id,id+"-F",[rank+"s",rank+"d"]))];
        })),
        "這裡有扣掉兩家彼此擋住的牌，沒模擬其他已棄牌的人。開池方先棄牌，才用到跟注方這一段回應。")},
      {title:"CO 棄牌以後，拿 77 多贏了哪些牌？",paragraphs:[
        "輪到 BTN 決定。他先跟的 66 有 4.92 組，77 有約 3.76 組，在這裡兩手都跟注全下。BB 拿 77，對那 4.92 組 66 有約 82% 勝率。BB 拿 66，卻只剩約 0.82 組同點數的口袋對可以平分，還得面對全部 3.76 組 77。",
        "假設 BTN 這次不拿 66、77 跟注全下，其他手牌照舊。用剩下的組合數替單挑勝率加權，BB 拿這兩手牌對上 BTN 的勝率就都在 42% 附近。剛才 4% 左右的差異，幾乎都集中在這兩手對子的互動。",
        "也別忘了，77 除了能推，加到 8.8bb 還有 2.304bb，只比推少 0.009bb。比較值得記的是，遇上這樣的跟注全下的範圍，77 從平跟改成加注的好處，比 66 明顯得多。至於兩種加注怎麼分，幾手跟注全下牌的變化就可能影響選擇。",
      ],chart:chart("CO 已棄牌，BB 面對 BTN 跟注全下的範圍的單挑估計勝率",()=>
        ["66","77"].flatMap(h=>{
          const calls=versus(root(blind)+"-jam-F",h,"C");
          return [[h+" 原範圍",percent(calls.eq)],[h+" 少兩對子",equityWithout(calls,["66","77"])]];
        }),
        "這次只挑 BTN 願意跟注全下的牌，扣掉 BB 手牌，模擬發完公共牌。沒計入 CO 及其他人的 bunching effect，也沒把 CO 跟注全下的情況混進來。")},
    ],
    rule:"價格相同時，分開看開池方和跟注方的範圍。挑一手像 K8o 這樣接近棄牌邊界的牌，檢查換一組對手後，跟注還能不能賺。",
    transfer:"這兩組對抗能單獨說明開池位置的影響嗎？",
    resolution:"兩家都換了位置。可以改比 UTG+1 開池、BTN 跟，以及 CO 開池、BTN 跟。不過即使固定跟注方的位置，BTN 面對不同開池方也會調整範圍。要排除這個影響，還得固定 BTN 的跟注策略重算。",
  },
  {
    id:"squeeze-kicker", focus:"K5o", title:"SB 多跟一手，大盲還拿 K5o 加到 10.3bb 嗎？",
    intro:"50bb，BTN 開到 2.3bb，SB 跟，輪到 BB。K5o 和 K8o 都擋住部分 KK、AK。換成較大的踢腳，跟注和加注哪一邊受益更多？最後再查 KJo、KQo 遇到加注會不會放棄。",
    tags:["翻前","Chip EV","BB","BTN","SB","50bb","squeeze"],
    nodeIds:[root(late,50),"c50-BB-BTN",root(late),root(late,20),
      ...path(root(late,50)).slice(1)],
    question:"多了 SB 跟注，從 K5o 換成 K8o，哪個行動增加的 EV 比較多？",
    feedback:"跟注從 0.104 到 0.314，增加 0.210bb。加到 10.3 從 0.101 到 0.243，也進步了，但只增加 0.142bb。",
    sections:[
      {title:"加注讓 K7 棄牌，對哪手牌有利？",paragraphs:[
        "假設對手會拿 K7 入池，卻不願意跟到 10.3bb。拿 K5o 加注可以讓壓制自己的牌棄牌，拿 K8o 卻可能趕走一手中了 K 還會跟注的牌。這個例子要成立，得確認 K7 真在對方的入池範圍裡。",
        "K5o 有 94% 跟、6% 加注，兩個行動只差 0.003bb，不需要硬背這 6%。換成 K8o，跟注卻多賺 0.071bb。加注雖然有 +0.243bb，選它仍然會犧牲更有價值的平跟。",
      ],chart:chips("50bb，跟注比加到 10.3 多賺多少",[["K5o",0.003],["K8o",0.071]],"bb")},
      {title:"把 SB 拿掉再看一次",paragraphs:[
        "SB 棄牌後，BB 單挑 BTN。K5o 有 27% 加到 9.8bb，K8o 也有 1.5% 加注，兩手的加注和平跟都只差 0.001bb。對照三人池裡 K8o 的 0.071bb 差距，單看 K 能擋住幾組 KK 並不足以解釋。加注尺寸和對手範圍也都換了。",
        "再讓 SB 平跟，分別看 50、30、20bb。BB 拿 K8o 能加到的尺寸依序是 10.3、8.1 和 6bb。這三桌選擇平跟，各比加注多賺多少？",
        "把踢腳再換回 5。30bb 面對 BTN 開到 2.1bb、SB 跟，K5o 只跟比加到 8.1bb 多賺 0.006bb，K8o 卻多賺 0.095bb。兩手都是純跟。如果想找加注的候選牌，先從放棄跟注損失較小的 K5o 看起。",
      ],chart:{
        label:"BB 拿 K8o，平跟比非全下 3bet 多賺多少？",unit:"bb",after:1,
        rows:[["50bb 單挑","c50-BB-BTN","R9.8"],["50bb 擠壓",root(late,50),"R10.3"],
          ["30bb 擠壓",root(late),"R8.1"],["20bb 擠壓",root(late,20),"R6"]]
          .map(([name,id,code])=>[name,gap(id,"K8o","C",code)]),
        insight:"有 SB 平跟時，K8o 在三個碼量都更想跟。從 50bb 縮到 30bb，跟注的優勢先變大，縮到 20bb 又變小。要檢查踢腳的影響，先挑差距最大的 30bb。"
      }},
      {title:"剛才舉的 K7，真的會被迫棄牌嗎？",paragraphs:[
        "沿著 50bb 大盲拿 K5o 加到 10.3bb 這條線走。先看 BTN，兩種 K7 原本都有開池。大盲拿走一張 K，剩下三張 K 可以配四張 7，十二組裡有三組同花，九組不同花。",
        "BTN 的九組 K7o 全部棄牌。K7s 卻有 99% 跟，三組乘上 99%，等於還有 2.97 組跟進來。大盲拿 K5o 能讓九組踢腳比自己好的 K7o 棄牌。換拿 K8o，讓九組中 K 後踢腳輸給自己的牌棄牌。",
        "假設 BTN 棄牌，換小盲回應。小盲翻前沒拿 K7o 平跟，K7s 也只跟進來約 2.9 組。扣掉大盲的一張 K 後，約剩 2.18 組。這次面對 10.3bb，K7s 卻只跟約 1.1%，有約 2.15 組會棄牌。小盲跟了雖然能直接看翻牌，接下來每一街卻都得比大盲先行動。"
      ],chart:{
        label:"大盲拿 K5o 加到 10.3bb 後，兩家還有哪些 K7",unit:" 組",colors:["fold","call","fold"],
        rows:kingSevenResponses(),
        insight:"同一手 K7s，BTN 幾乎都跟，換到小盲卻幾乎全部棄牌。第三列只看 BTN 已經棄牌的情況，三列相加，算不出一次加注能打掉幾組 K7s。"
      }},
      {title:"沒有被趕走的 K，哪些還會加回來？",paragraphs:[
        "把 K7o 換成 KJo。BTN 全跟到 10.3bb。假如 BTN 棄牌，輪到先跟進來的 SB，KJo 約 58% 再跟一次。大盲的 K5o 和 K8o 一起中 K 時都可能輸給這些牌。拿 K 加注確實能擋到 KK，卻沒有讓較大的 K 全部棄牌。",
        "再往上一格，兩家拿 KQo 都有七成左右推回來。BTN 原本開了十二組，SB 卻只先跟進約 5.33 組。扣掉大盲一張 K，分別剩九組和約四組。即使同樣七成會推，兩邊也只各有約 6.35 組和 2.88 組會這樣打。"
      ],chart:{
        label:"BB 加到 10.3bb，BTN 或 BTN 棄牌後的 SB 怎麼處理兩種 K？",unit:"%",colors:["call","call","jam","jam"],
        rows:["KJo","KQo"].flatMap((h,j)=>["","-F"].map((suffix,i)=>[
          (i?"SB ":"BTN ")+h+(j?" 推":" 跟"),pct(root(late,50)+"-raise"+suffix,j?jam:call,h)
        ])),
        insight:"同一張 K，踢腳從 J 換成 Q，就從可能跟注看翻牌變成多半要你回應全下。選 K5o 做少量加注，也得把這些反擊算進去。"
      }},
      {title:"K5o 能讓更多牌放棄，還是讓原本更難打的牌放棄？",paragraphs:[
        "先估對手會不會棄牌。拿 K5o 加到 10.3bb，扣掉你手上的兩張牌，BTN 原先開池的約 659 組裡，約 425 組會棄牌。換成 K8o，約 644 組裡會讓 414 組棄牌。單看數量，K5o 多讓十一組牌棄牌。換成比例，卻是 64.45% 比 64.22%，只差約 0.23%。",
        "為什麼連分母都會變？拿 K5o，對方還能有十二組 Q8o。換成 K8o，Q8o 剩九組。反過來你拿 5，對方少了三組 Q5o，但這一桌 BTN 本來就沒有拿 Q5o 開池。不同的踢腳，會擋掉不同數量的開池牌。",
        "接著看那批會棄牌的牌。如果發完五張公共牌，BTN 棄牌那段對 K5o 約有五成勝率，對 K8o 則是四成五。假設 BTN 已棄牌，換小盲這一段也有同樣的方向。兩手讓對手棄牌的比例接近，但拿 K5o 時，對手棄掉的牌原本有更高的勝率。",
        "這裡只移除大盲的 K 和踢腳。每次單獨看一家，按對手原本入池又會棄牌的組合數加權，模擬兩家打到攤牌，平分各算一半。兩個棄牌率指的是輪到各自決定時的比例，不能相加當成大盲直接贏下底池的機率。"
      ],chart:chart("假設發到攤牌，會被迫棄牌的牌對大盲有多少勝率？",()=>
        ["","-F"].flatMap((suffix,i)=>["K5o","K8o"].map(h=>[
          (i?"SB 對 ":"BTN 對 ")+h,percent(1-versus(root(late,50)+"-raise"+suffix,h,"F").eq)
        ])),
        "每列只看會棄牌的那一段，數字越大，對手放棄的攤牌勝率越多。要決定用哪手加注，還得考慮萬一被跟、被推，還有平跟原本能賺多少。",null,"%",2)},
    ],
    rule:"挑 3bet bluff 時，先列出能打掉哪些比自己好的牌，再比較加注和平跟的 EV，避免把原本很賺的跟注拿去詐唬。",
    transfer:"如果換成 50bb 拿 66，這裡怕看到高張就應該直接推嗎？",
    resolution:"66 加到 10.3bb 的 EV 是 2.817bb，直接推有 2.816bb，平跟則是 2.334bb。兩種加注都比平跟多賺約 0.48bb。即使不想在翻牌看到高張，也沒有必要因此放棄加到 10.3bb 的選項。",
  },
  {
    id:"squeeze-bounty", focus:"66", title:"PKO 大盲的 66 比一般賽常推，整體卻推得更少？",
    intro:"賽事剩 25% 選手。BTN 32bb 開到 2bb，SB 36bb 平跟，BB 有 34bb。比較一般賽跟 PKO，這桌八家的位置和碼量都相同。",
    tags:["翻前","ICM","PKO","非對稱","BB","SB","BTN","squeeze"],
    nodeIds:[icm,pko,"i25a-BTN","p25-BTN","sqi25a-BTN-SB","sqp25-BTN-SB",
      ...[icm,pko].flatMap(k=>[k+"-jam",k+"-jam-F"])],
    question:"BB 推 34bb，BTN 棄牌，SB 跟注。BB 贏下這手能直接領到 SB 的賞金嗎？",
    feedback:"SB 輸了還剩 2bb，BB 輸了卻會出局。只有 BTN 比 BB 短，所以 BB 若想在這一手領到賞金，得讓 BTN 留在池裡並淘汰他。",
    sections:[
      {title:"先不看 66，整體多出來的是什麼？",paragraphs:[
        "BB 再補 1bb 就能看翻牌。從一般 ICM 換成 PKO，BB 跟注從 52.6% 升到 67%，直接推卻從 14.6% 降到 10.2%。再往前看，SB 平跟的比例從 6.5% 升到 10.8%。輪到 BB 時，前面兩家的範圍已經不同。",
        "假設 BB 推、BTN 棄牌，SB 跟注全下的比例從 8.9% 升到 15.9%。例如 SB 的 66 在一般賽全部棄牌，在 PKO 每次都跟注全下。若打算靠全下直接收走這 6bb，得把 SB 更願意跟注全下這件事算進去。",
      ],chart:chips("BB 推 34bb，BTN 棄牌後，SB 有多常跟注？",[
        ["ICM",pct(icm+"-jam-F",call)],["PKO",pct(pko+"-jam-F",call)]])},
      {title:"換 BB 拿 66，為什麼推得更多？",paragraphs:[
        "BB 拿 66 在一般 ICM 下有 68.9% 推，跟注與推的 EV 差不到 0.002 個 GTOW EV 單位。到了 PKO，推的頻率升至 98%。在這個 PKO 節點，跟注、加到 8.5bb、推的 EV 依序是 0.62432、0.83790、0.85592。BB 能淘汰 BTN，卻無法靠這點解釋所有手牌的變化。",
        "對手跟注全下的範圍更寬，靠棄牌率獲利的詐唬就更難推。反過來，若新增的跟注裡有足夠多兩高張，66 被跟注時還有機會領先。要驗證這個解釋，得連 BTN、SB 起初的開池和平跟範圍一起看。另外，兩份解連別桌的籌碼分布都不同。SB 跟注全下的比例高了約 7%，不能據此推算淘汰 BB 值幾個大盲。",
      ],chart:chips("大盲拿 66 推的比例",[["ICM",pct(icm,jam,"66")],["PKO",pct(pko,jam,"66")]])},
      {title:"小盲願意跟注全下的 66，真的有將近五組嗎？",paragraphs:[
        "固定 PKO，大盲全下後 BTN 棄牌。這時小盲要再補 32bb，底池最後有 71bb，包含 BTN 留下的 2bb 和 1bb 前注。若只算籌碼，小盲需要約 45.1% 勝率。由於贏了還可以淘汰大盲，實際要看這組賞金賽的解願意拿哪些牌跟注全下。",
        "先不看大盲的底牌，小盲的 66 有將近五組會走到跟注全下這一步，KQo 則有約 3.51 組。現在回到題目，大盲自己就拿了兩張 6。剩下的兩張 6 只有一種配法，原本六組只剩一組，4.94 組也得跟著縮到約 0.82 組。KQo 一組都沒被擋到。",
        "對大盲來說，碰上另一手 66 多半平分，遇到 KQo 則得躲過兩張高牌。若小盲拿 77，大盲的處境更差。這三手不足以算出整體攤牌勝率，卻能說明為何不能把小盲整體跟注全下率的變化直接套到大盲手上的 66。",
        "最後換成只有 BTN 跟注全下。兩家有效籌碼是 32bb，大盲多出的 2bb 退回，輸掉也還留在比賽裡。大盲的風險和賞金收入都取決於哪一家留下來。"
      ],chart:{
        label:"PKO，BTN 棄牌後小盲跟注全下的組合，尚未移除大盲的 66",unit:" 組",colors:"call",
        rows:["77","66","KQo"].map(h=>[h,handCombos(pko+"-jam-F",h,"C")]),
        insight:"小盲的 77、66 都願意跟注全下，留下的 77 卻只有約 0.6 組。先前走平跟的比例和大盲手上的兩張牌，會先後改變這段跟注全下的範圍。"
      }},
      {title:"同樣拿 ATo，為什麼到 PKO，BTN 更少跟、SB 反而更常跟？",paragraphs:[
        "大盲推 34bb，先輪到只有 32bb 的 BTN。他無法淘汰大盲，輸了卻會出局。一般賽的 ATo 偶爾會跟注，到了 PKO 幾乎都棄牌，KQs 也從幾乎每次都跟注全下變成幾乎全部棄牌。",
        "若 BTN 已棄牌，輪到小盲拿 ATo。一般賽先跟進來約 3.05 組，又只有約 6% 跟注全下，最後只剩約 0.18 組。換成 PKO，平跟範圍就先放進約 7.17 組，遇推全部跟注全下。大盲拿 66 一組 ATo 都沒擋到，遇到它還能靠原本的一對 6 贏。"
      ],chart:{
        label:"BB 推全下，輪到各席時願意跟注全下的比例",unit:"%",colors:"call",
        rows:[["BTN","ATo",""],["SB","ATo","-F"],["BTN","KQs",""]].flatMap(([seat,h,suffix])=>
          [icm,pko].map((id,i)=>[seat+" "+h+(i?" 賞金":" 一般"),pct(id+"-jam"+suffix,call,h)])
        ),
        insight:"圖上接近零的比例有四捨五入。SB 那兩格先假設 BTN 已棄牌。小盲能淘汰大盲，BTN 卻不能，不適合用一句「賞金賽多跟注全下」處理兩家。"
      }},
      {title:"66 幾乎每次推，是因為更常讓對手棄牌嗎？",paragraphs:[
        "你在大盲拿 6♠️6🔷。先把兩家原本入池的牌照頻率配在一起，排除重複用到的底牌。每種配法都先看 BTN 面對 BB 全下時會不會棄牌，等他棄牌了，再看小盲會不會也棄牌。",
        "這一步只看一個結果，BB 不用攤牌就贏走底池。若 PKO 比一般賽更常收池，原本沒那麼想推的 66，確實可以因此多推一些。"
      ],chart:chart("BB 拿 66 全下，估計 BTN 和 SB 都棄牌的機率",()=>
        [icm,pko].map((id,i)=>[i?"PKO":"一般賽",percent(jointFolds(id+"-jam",id+"-jam-F",["6s","6d"]))]),
        "結果剛好相反，PKO 少收約 4.5%。兩份解除了賞金，別桌的籌碼分布也有差異。這個配對試算沒用其他人的棄牌資訊，但已經能告訴我們，被跟注的情況得另外拆。")},
      {title:"如果只有小盲跟注全下，大盲希望他多拿哪些牌跟？",paragraphs:[
        "先讓 BTN 棄牌。一般賽的 SB 原本只剩約 7.67 組跟注全下，其中 88 就有約 1.87 組。拿 66 遇到 88 很吃虧。換到 PKO，SB 單獨跟注全下的範圍約 18.65 組，這次連 ATo 和 KQo 合起來就有約 10.68 組。",
        "把大盲的兩張 6 拿走，分別對兩家願意跟注全下的牌估計攤牌權益。BTN 跟注全下的那一段仍然有很多比 66 大的口袋對。真正值得比較的是 BTN 棄牌了以後的小盲。"
      ],chart:chart("BB 拿 66，分開對 BTN 或 SB 跟注全下的牌試算單挑權益",()=>
        [["BTN",""],["SB","-F"]].flatMap(([seat,suffix])=>[icm,pko].map((id,i)=>
          [seat+(i?" · PKO":" · 一般賽"),percent(versus(id+"-jam"+suffix,"66","C").eq)])),
        "對小盲從四成四增加到五成二，但大盲就算贏了也收不到他的賞金。對 BTN 則是有賞金可拿，攤牌比較吃虧，而且小盲還可能入池。要評估全下，賞金和權益都得對著同一個人算。")},
    ],
    rule:"PKO 多人池先逐一確認誰能淘汰誰，再檢查哪些牌會跟注全下。即使整體推得更少，66 這類被跟注仍有勝率的牌，也可能推得更多。",
    transfer:"如果 BB 和 SB 的籌碼互換，還能套用這個結果嗎？",
    resolution:"BB 有 36bb，兩家都比 BB 短。SB 單獨贏下底池也拿不到 BB 的賞金，BB 卻能淘汰 SB。出局風險跟著反轉，得用新的籌碼分布和相同的賞金配置重新比較。",
  },
  {
    id:"squeeze-seats", focus:"66", title:"UTG open、UTG+1 call，從 LJ 換到 BTN，66 平跟多賺多少？",
    intro:"全桌 30bb，UTG 開到 2.1bb，UTG+1 跟。從 LJ 到 BB 逐一換位置，每次都假設中間的人棄牌。你是第三個考慮入池的人，坐得越後面，平跟一定越好嗎？",
    tags:["翻前","Chip EV","30bb","UTG","UTG+1","squeeze","overcall"],
    nodeIds:seats.map(afterFlat),
    question:"從 LJ 換到 BTN，66 跟注的 EV 增加了。要補進去的籌碼有變少嗎？",
    feedback:"兩個位置都補 2.1bb 去爭 8.8bb，前提是後面都棄牌。LJ 跟注只有 0.001bb，BTN 卻有 0.467bb。",
    sections:[
      {title:"同樣是三人池，LJ 和 BTN 都有位置，差在哪？",paragraphs:[
        "假如 LJ 跟，後面五家都棄牌，翻後 UTG、UTG+1 都得比 LJ 先行動。換成 BTN 跟，翻後順序也一樣。關鍵在於兩個位置有多少機會照這個順序進翻牌。",
        "LJ 跟完，HJ、CO、BTN、SB、BB 都還沒行動。就算沒人 squeeze，只要 BTN 也跟，LJ 翻後就得比 BTN 先行動。換到 BTN，只剩兩盲能加注，而且不管誰跟，翻後都有位置。這幾組解沒固定後面每家的策略，不能把多出的 0.466bb 全歸給單一原因。",
      ],chart:chips("各位置整體跟注頻率",seats.map(seat=>[seat,pct(afterFlat(seat),call)]))},
      {title:"換成 TT，少了後面的人反而更想推？",paragraphs:[
        "TT 在 LJ 有 12.4% 推、22.9% 跟。到了 BTN，只剩非全下 3bet 和推，推的比例升到 46.5%。後面人多，除了平跟怕被 squeeze，直接推也有代價。每多一家沒行動過，就多一家可能拿到 QQ+ 跟注全下。",
        "再看 EV。LJ 的 TT 跟注 1.643、加到 7.6 有 1.646、推 1.645bb，三個選項其實都很近。換 BTN 跟注有 2.165bb，加到 7.4 卻有 2.357bb。跟注也變賺了，只是加注進步得更多。",
      ],chart:chips("TT 推 30bb 的頻率",seats.map(seat=>[seat,pct(afterFlat(seat),jam,"TT")]))},
      {title:"換到兩盲都沒位置，為什麼 ATo 在大盲能跟？",paragraphs:[
        "先讓前面兩家照原本的方式入池。小盲如果要跟，再補 1.6bb，假設大盲棄牌，最後有 8.3bb。大盲如果要跟，則是在小盲棄牌後補 1.1bb，最後有 7.8bb。假設翻後都過牌，兩個位置分別需要約 19.3% 和 14.1% 勝率。",
        "小盲拿 ATo 跟進去已經虧損，換成 JTs 卻可以跟。舉一個例子，假設前位有 AQ，翻牌 A、9、4，ATo 雖然中頂對，若想靠下一張做成兩對反超，能用的 T 只剩三張。換成 JTs 在 Q、9、4 的牌面，面對同一手 AQ 還有雙頭順子聽牌。這兩個例子只用來比較落後時能怎麼反超。",
        "再看大盲，ATo 的跟注回到正值，約有八成四會跟，剩下用來加到 8.9bb。大盲便宜了半個盲，還能確定看見翻牌。至於跟注比加注多賺多少，兩者只差 0.003bb，比較值得先記住的是從小盲的純棄牌改成可以繼續。"
      ],chart:{
        label:"UTG 開、UTG+1 跟，兩盲再跟相對棄牌的 EV",unit:"bb",colors:"call",
        rows:["ATo","JTs"].flatMap(h=>["SB","BB"].map(seat=>
          [seat+" · "+h,gap(afterFlat(seat),h,"C","F")])),
        insight:"同樣從小盲移到大盲，兩手跟注的 EV 都多了約半個大盲。ATo 因此跨過能不能跟的分界，JTs 在兩個位置本來就都能跟。"
      }},
      {title:"後面少了三家，AA 平跟反而比較不值錢",paragraphs:[
        "從 LJ 移到 BTN，66 平跟多賺 0.466bb，AA 平跟卻從 14.855 降到 13.116bb。跟了以後若有人繼續加注，拿 66 可能得在看到翻牌前就放棄，拿 AA 卻能再加注。同一個風險，換成足夠強的牌反而可能是好處。",
        "有機會誘人加注，也不代表 AA 真要慢打。LJ 自己先加到 7.6bb，比平跟多 0.320bb。BTN 先加到 7.4bb，優勢已接近兩個盲。原本沒行動的每一家會拿什麼牌再加，這裡沒有逐一收錄，能確認的是六個座位拿 AA 都會先加注。"
      ],chart:{
        label:"UTG 開、UTG+1 跟，AA 用非全下尺寸加注比再跟多賺多少",unit:"bb",colors:null,
        rows:seats.map(seat=>{
          const id=afterFlat(seat),raise=data[id].actions.find(a=>a.code.startsWith("R")&&!a.jam);
          return [seat,gap(id,"AA",raise.code,"C")];
        }),
        insight:"前四家都得花 2.1bb 才能跟，越後面，AA 放棄主動加注的代價越大。到了兩盲，補的錢和翻後位置也要一起重算。"
      }},
      {title:"拿 66 跟進去，有多少空間承受後面的加注？",paragraphs:[
        "假設這桌後面幾家比平常更常 squeeze。先試算一個刻意簡單的情境。從原本的結果隨機抽出一成，改成自己剛跟完 2.1bb 就被迫棄牌，其他九成照原來打。這一成每次都損失 2.1bb。",
        "拿 BTN 舉例。66 原本跟注多賺 0.467bb，換掉一成結果後，還有 0.9 × 0.467 − 0.1 × 2.1 ≈ 0.210bb。在 LJ，原本只比棄牌多 0.001bb，同樣的變動就變成少賺約 0.209bb。",
        "反過來算，在 CO 拿 66，替換掉多少結果會打平？每換掉一次，原本平均多賺的 0.262bb 也沒了，因此要算 0.262 ÷（2.1 + 0.262），約 11%。換 BTN，約 18% 才打平。價格一樣，兩手承受額外損失的空間差了不少。",
        "原解已包含後面的人正常加注。這個假設只用來比較哪裡最容易從跟注變成棄牌。有人更常 squeeze 的時候，他的範圍也會變，66 或許還能跟小尺寸，不能把圖上的一成直接當成對手的加注率。",
      ],chart:chart("66 跟 2.1bb，假設一成結果改成被迫棄牌，跟注比棄牌多賺多少",()=>
        seats.slice(0,4).map(seat=>[seat,+(0.9*gap(afterFlat(seat),"66","C","F")-0.1*2.1).toFixed(3)]),
        "同樣多一份風險，LJ 和 HJ 的跟注先變成虧損。CO 剩下的空間也很小，BTN 還有約 0.21bb。",null,"bb")},
    ],
    rule:"固定開池方和跟注方的位置，再換自己的座位，分開比較加注與跟注的 EV 變化。換到盲位，還得重算已經投入多少。",
    transfer:"BB 的 TT 推了 59.5%，能用同樣理由說一定該推嗎？",
    resolution:"BB 加到 8.9bb 有 3.091bb，推有 3.092bb，差 0.001bb。BB 已經放了 1bb，平跟就能看翻牌，但翻後沒位置。比較值得記的是兩種加注都比平跟的 2.530bb 多賺半個大盲以上。",
  },
];
