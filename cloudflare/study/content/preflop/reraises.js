import nodes from "../../data.js";
import {gap,handCombos,pct as percentage} from "../../frequency.js";
import {allInEquity,squeezeChoices,jackPrices,jackResponse,tenFolds,
  hijackTrial,hijackExample,buttonTrial,buttonExample,missingAceTen,blindSqueeze,
  overpairOrOvercards,lighterShoves,strongestShoves} from './reraise-experiments.js';

const confrontations = ["UTG-CO", "HJ-BTN", "LJ-SB"];
const branch = (pair, level) => "d30-" + pair + "-" + level;

function chart(label, subjects, measure, unit = "%", name = k => k) {
  return {label, unit, rows: subjects.map(k => [name(k), measure(k)])};
}
const defenderFirst = pair => pair.split("-").reverse().join(" 對 ");

const pct = (id,code,hand) => percentage(id,a=>a.code===code,hand);

function afterBlockers(id, hand, code, remaining) {
  const n = nodes[id];
  const index = n.actions.findIndex(a => a.code === code);
  return +(remaining * n.hands[hand].freq[index]).toFixed(2);
}

const behindCutoff = ["BTN","SB","BB"].map(seat=>"sq30-UTG-CO-"+seat);
const behindFlat = ["sq30-LJ-BTN-BB","sq30-LJ-SB-BB"];
const seats = ["UTG+1", "LJ", "HJ", "CO", "BTN"];
const depths = [20,30,50];
const buttonSpots = ["UTG","UTG+1","LJ","HJ","CO"].flatMap(p => depths.map(d => p + " " + d));
function buttonNode(spot) {
  const [opener, depth] = spot.split(" ");
  return "d" + depth + "-" + opener + "-BTN-2";
}
function nonJam(spot) {
  return nodes[buttonNode(spot)].actions.find(a => !a.jam && a.code.startsWith("R"));
}

export const reraises = [
  {
    id: "utg-flat", focus: "66", title: "UTG 開池，從 UTG+1 移到 BTN，多玩的牌怎麼分配？",
    tags: ["翻前","Chip EV","30bb","CO","跟注"],
    nodeIds: [...seats.map(seat => branch("UTG-" + seat, 2)),...behindCutoff],
    intro: "8 人桌全員 30bb，UTG 開到 2.1bb。從 UTG+1 到 BTN，輪流假設前面其他人都已棄牌。每往後坐一格，UTG 原先用哪些牌開池、要跟多少都不變，還能在後面加注的人卻少了一家。",
    question: "座位越靠後，多玩的牌會放在平跟，還是再加注？",
    feedback: "從 UTG+1 換到 BTN，非全下 3bet 的比例還略降了一點。要了解為什麼平跟的牌變多了，可以先拿 66 跟到 2.1bb，看看身後還有幾家可能再加注。",
    sections: [
      {
        title: "拿 66 再走一遍",
        paragraphs: [
          "UTG+1 拿 66 只有 36% 跟注。換成 LJ 已經接近八成，到 HJ 就全部跟進去。假設翻後只剩 UTG 和跟注方，這幾個位置都能最後行動，那平跟的價值差在哪？",
          "UTG+1 跟完還有六家。假設每家獨立有 5% 機會再加注，至少一家加注的機率是 1 − 0.95⁶ ≈ 26.5%。換成 BTN，後面只剩兩家，機率就降到 10% 以下。這只是試算。即使沒人加注，UTG+1 後面只要有非盲位玩家平跟，翻後就失去了最後行動的優勢。",
        ],
        chart: chart("UTG 開到 2.1bb，各位置直接跟注的比例", seats,
          seat => pct(branch("UTG-" + seat, 2), "C")),
      },
      {
        title: "CO 拿 22 和 66，跟注都只為了中暗三條嗎？",
        paragraphs: [
          "CO 拿 22 有 65.5% 平跟，66 則全部跟注。只看自己的兩張底牌，翻牌至少中一張相同點數的機率，兩手都是 1 − 48/50 × 47/49 × 46/48 ≈ 11.8%。",
          "翻牌 542，22 中了暗三條，66 也有超對加卡順。換成 854，兩手都沒中暗三條，22 只有兩張 2 能直接補成暗三條，66 除了還有一對，來 7 也能成順。差別出在沒中暗三條時還能怎麼繼續。解裡 CO 拿 22 平跟和棄牌的 EV 打平，66 平跟卻多賺 0.247bb。",
        ],
        chart: chart("CO 跟注各口袋對相對於棄牌的 EV", ["22","33","44","55","66"],
          hand => gap("d30-UTG-CO-2", hand, "C", "F"), "bb"),
      },
      {
        title:"CO 跟完，後面三家真的會再加多少？",
        paragraphs:[
          "剛才先假設每家都只有 5% 會加注。現在回到實際的牌局。UTG 開到 2.1bb，CO 跟，BTN 眼前已經有 6.7bb。拿一手有阻擋效應的牌，可以加到 7.4bb，也可以直接推。把這兩個動作加起來，才是 CO 要提防的再加注。",
          "先只算加注以前沒有人再跟的情況。把『BTN 直接加注』和『BTN 棄牌，輪到小盲加注』分開看。第一條就占約 7.2%。第二條先要等 BTN 棄牌，所以要拿他的棄牌率 85.9%，乘上小盲在這個情境加注的 7.8%，得到約 6.7%。",
          "再把 BTN 和小盲都棄牌、大盲才加注的那一條算進來，三條合計就有約 19%。還沒算前面有人再跟一手，後面才有人加注。這裡用的是 CO 整段跟注範圍，若指定拿 66，每一家可拿的牌還會再變。"
        ],
        chart:{
          label:"UTG 開、CO 跟，前面其他人棄牌到這一席時的再加注率",unit:"%",colors:"raise",
          rows:behindCutoff.map(k=>[nodes[k].actor,percentage(k,a=>a.code.startsWith("R"))]),
          insight:"三個位置各有約 7% 到 8% 再加注。把三個百分比直接相加，會把 BTN 已經加注、小盲根本沒走到這一條線的情況也算進去。"
        }
      },
      {
        title:"有哪一對，三個位置都捨不得只跟？",paragraphs:[
          "把自己放到 BTN。UTG 開、CO 跟，拿 88 平跟，輪到兩盲。換成 99，接近九成都要加注。再往後看，輪到小盲和大盲時也有同一道分界，甚至連可以關門的大盲都很少拿 99 只跟。",
          "試著翻出 9、5、2。大盲拿 88，翻前領先的 A9s、T9s 現在都反超了。換成 99，大盲就有暗三條。再回到翻前看，CO 拿 88 有 78.5% 平跟，相當於 4.71 組。如果大盲拿 99，這些組合一組都沒擋到，而且每組都落後 99。回到 CO 的 66，若預設每次 squeeze 都是兩張高牌，會把自己被迫攤牌的勝率估得太高。"
        ],chart:{
          label:"UTG 開、CO 跟，依次棄牌到各席時只跟的比例",unit:"%",colors:"call",
          rows:behindCutoff.flatMap(id=>["99","88"].map(h=>[nodes[id].actor+" "+h,pct(id,"C",h)])),
          insight:"三個位置拿 88 都平跟。拿 99，光是全下就各有將近四成到五成。CO 拿 66 跟注全下的話，得跟這些較大對子打到攤牌。"
        }
      },
      squeezeChoices(behindCutoff),
    ],
    rule: "面對前位開池，先數後面還有幾家能 squeeze，再想翻牌沒中暗三條時，這個口袋對還有哪些牌面能繼續。",
    transfer: "CO 只跟，UTG 可以排除對方拿 AA 的可能嗎？",
    resolution: "這裡 CO 拿 AA 有 24.5% 跟注，約等於六組裡面留了 1.47 組。跟注和 3bet 到 6.3bb 的 EV 都是 11.944bb，把 AA 全部拿掉會低估這個範圍的上限。",
  },
  {
    id: "five-blocker", focus:"A5s", title: "同一桌的 A5s，怎麼一邊跟注一邊推 30bb？",
    tags: ["翻前","Chip EV","30bb","UTG","CO","4bet"],
    nodeIds: ["d30-UTG-CO-2","d30-UTG-CO-3","d30-UTG-CO-4jam"],
    intro: "30bb，UTG 開到 2.1bb。先坐在 CO，拿 A5s 面對開池。再換一手牌，這次 A5s 在 UTG，開池後遇到 CO 加到 6.3bb，其他人都棄牌了。",
    question: "同樣擋住 AA，為什麼 CO 跟、UTG 卻推？",
    feedback: "CO 面對開池，A5s 全部平跟。換成 UTG 面對 3bet，A5s 卻全部推回去。先從後一種情況看起。CO 既然選了加注，手上那張 A 真正擋掉多少會加到 6.3bb 的牌？",
    sections: [
      {
        title: "拿 A♠️5♠️，實際擋掉多少組會 3bet 的牌？",
        paragraphs: [
          "UTG 拿到 A♠️5♠️ 之後，CO 可能持有的 AA 從六組減到三組，AK 從十六組減到十二組。但 CO 拿 AA 只有 75.5% 會加到 6.3bb。把被擋掉的三組乘上加注頻率，這條線約少了 2.27 組 AA。",
          "同一張 A 也會擋到三組 ATo。CO 拿 ATo 有 51% 加到 6.3bb，換算約少了 1.53 組。拿 A 推的同時，也可能減少對手原本會放棄的組合。要分辨兩種效果哪個比較大，得繼續看 CO 面對全下會怎麼選。",
        ],
        chart: chart("CO 面對 UTG，拿到各手牌時 3bet 到 6.3bb 的比例", ["AA","AKo","ATo","AQo","A5s"],
          hand => pct("d30-UTG-CO-2", "R6.3", hand)),
      },
      {
        title: "把跟注的選項也算進來",
        paragraphs: [
          "CO 直接推 30bb，底池只有 4.6bb，還有三家沒行動。換 UTG 推，只要再放 27.9bb，底池已經有 10.9bb，剩 CO 一家能跟注全下。先假設被跟注一定輸，CO 需要所有對手都棄牌的機率達到 86.7%，UTG 只需 71.9%。這項試算先比較死錢，還沒算 A5s 被跟後的勝率。",
          "CO 的 A5s 直接推比跟少 0.160bb。UTG 卻是推比跟多 0.037bb。比較有趣的是 UTG 拿 AQo 也是擋 AA、AK，卻是全部跟注。AQo 跟進去還能壓制 CO 的 ATo，直接推就不見得留得住了。",
        ],
        chart: chart("CO 3bet 到 6.3bb，UTG 反推比跟注多賺多少？", ["A5s","AQo","AKo","QQ","AA"],
          hand => gap("d30-UTG-CO-3", hand, "RAI", "C"), "bb"),
      },
      {
        title:"反推以後，CO 真正拿來跟注全下的有幾組？",
        paragraphs:[
          "UTG 推到 30bb，CO 要補 23.7bb。假設你是 UTG，手上還是那張 A♠️。扣掉它以後，CO 剩三組 AA、九組 AKo。再乘上他拿到各手牌會加到 6.3bb 的比例，AA 約 2.27 組，AKo 約 5.13 組。這兩手走到面對全下時都會跟注。",
          "換成 ATo，九組裡也有約 4.59 組加到 6.3bb，遇到全下卻一組都不跟注全下。這手牌會影響 CO 的 3bet 頻率，到了計算 A5s 被跟注的勝率，就得把它從跟注全下的範圍裡拿掉。",
          "AQo 剛好卡在中間。CO 大多棄牌，約 5.5% 會跟。跟注只比棄牌少 0.009bb，解裡的混合也可能受收斂精度影響。如果對手幾乎不會拿 ATo 這類牌加注，先拿掉幾組只加不跟注全下的牌，再想自己還能不能常常推。"
        ],
        chart:{
          label:"CO 加到 6.3bb 遇到 UTG 反推，跟注相對於棄牌的 EV",unit:"bb",colors:null,
          rows:["ATo","AQo","AKo","TT"].map(h=>[h,gap("d30-UTG-CO-4jam",h,"C","F")]),
          insight:"ATo 跟 AQo 都有一張 A，前者如果跟到底，卻要虧超過兩個大盲。先找出 CO 願意跟注全下打滿 30bb 的牌，才能判斷擋掉一張 A 到底幫了誰。"
        }
      },
      {
        title:"拿走同一張 A，為什麼 5 比 T 好用？",paragraphs:[
          "把 A♠️5♠️ 換成 A♠️T❤️。AA 和 AKo 都沒多回來，CO 卻少了 A🔷T❤️ 和 A☘️T❤️ 這兩組會加注又會棄牌的 ATo。扣掉原本加到 6.3bb 的比例，少了約一組棄牌。另有三組 TT 被擋住，這對我們有利。光看哪邊少得多，很難知道推的結果。",
          "被 AKo 跟注全下時，ATo 中 A 還輸踢腳，A5s 至少能多靠兩張黑桃做花，也有兩張底牌都用上的 A 到 5 順子。反過來看 66，遇上 AK 還略占上風，平跟本來就比棄牌多賺 0.587bb。就算能把推的結果改善到打平，這手也不值得從跟注挪過去。"
        ],chart:{
          label:"UTG 遇到 6.3bb，推回去比棄牌多賺多少",unit:"bb",
          rows:["A5s","ATo","66"].map(h=>[h,gap("d30-UTG-CO-3",h,"RAI","F")]),
          insight:"同樣有一張 A，推的結果差了超過一個大盲。先看自己減少哪些棄牌，再看被跟注後還有哪些贏法，最後跟平跟的價值比較。"
        }
      },
      missingAceTen,
    ],
    rule: "拿 A 當作再加注的理由前，分開數打光的牌跟會棄牌的牌各少幾組，再回頭比較只跟注值多少。",
    transfer: "UTG 換拿 ATo 也有一張 A，可以照 A5s 的打法推嗎？",
    resolution: "ATo 在這條線全部棄牌。解庫列出的棄牌 EV 是 0.015bb，全下是 −0.923bb，推比棄牌少了 0.938bb。不能把剛才的打法擴張到所有帶 A 的牌。",
  },
  {
    id: "jack-ten", focus:"JTs", title: "BTN 拿 JTs，什麼時候值得推 30bb？",
    tags: ["翻前","Chip EV","30bb","BTN","3bet jam"],
    nodeIds: [...["LJ","HJ","CO"].map(p => branch(p + "-BTN",2)),"d30-HJ-BTN-3","d30-HJ-BTN-3jam","sq30-HJ-BTN-SB","sq30-HJ-BTN-BB"],
    intro: "30bb，前面只有一家開到 2.1bb，其他人都棄牌到 BTN。JTs 有同花和順子潛力，又能在翻後最後行動，平跟很有吸引力。那什麼情況值得放棄位置優勢，直接推 30bb？",
    question: "把平跟改成加到 6.3bb，能兼顧位置和棄牌率嗎？",
    feedback: "開池的人從 LJ 往後移到 HJ，直接推才開始比平跟多賺一點。兩個打法在這裡很接近，剛好適合拿來比較。推想打掉哪些牌？跟注又能保留什麼好處？",
    sections: [
      {
        title: "非全下 3bet 是平跟和推之間的折衷嗎？",
        paragraphs: [
          "HJ 開池，JTs 跟注有 0.487bb，3bet 到 6.3bb 有 0.360bb，推有 0.493bb。跟注和推都很賺，選中間的尺寸反而比兩者都差。",
          "原因可以從 JTs 看不看得到五張公共牌來想。直接推有機會讓目前領先的 A high、K high 棄牌，被跟注也能一路看到河牌。若先加到 6.3bb，遇到反推後只要決定棄牌，就連翻牌都看不到。這組解的 JTs 沒走非全下 3bet，沒有這一格跟注反推的收益可查。可以先換到 HJ 的位置，看看他會留下哪些牌。",
        ],
        chart: chart("BTN 拿 JTs，推 30bb 比平跟多賺多少？", ["LJ","HJ","CO"],
          seat => gap(branch(seat + "-BTN",2), "JTs","RAI","C"), "bb"),
      },
      {
        title: "JTs 適合推，換成更強的牌呢？",
        paragraphs: [
          "HJ 開池，BTN 拿 AQo 平跟、加到 6.3bb 和推的 EV 都是 1.895bb。TT 三個動作最多也只差 0.001bb。換成 AA，平跟和非全下 3bet 都有 12.134bb，推只剩 9.894bb。拿 JTs 時希望對手讓高張棄牌，拿 AA 時反而希望留下這些牌，向它們拿價值。",
          "平跟還有另一個好處。兩盲拿到合適的牌，可能主動 squeeze。若只計算 HJ 面對全下會棄牌多少牌，就漏掉了 AA 誘使後面玩家加注的價值。",
        ],
        chart: chart("HJ 開池，BTN 加到 6.3bb 比直接推多賺多少", ["JTs","AQo","TT","AA"],
          hand => gap("d30-HJ-BTN-2",hand,"R6.3","RAI"), "bb"),
      },
      {
        title:"挑兩手高張，看誰願意多補 23.7bb",
        paragraphs:[
          "兩盲棄牌，回到 HJ。BTN 加到 6.3bb 時，HJ 的 KQo 和 ATs 全部跟注。跟完兩人各剩 23.7bb，底池 15.1bb。假設這次 BTN 拿 JTs，翻出 T、7、3，面對 KQo 領先，遇到 ATs 卻輸踢腳。兩手高張留下來，對 JTs 的意義很不一樣。",
          "換成 BTN 推到 30bb。HJ 拿 KQo 跟要少賺 1.306bb，十二組都棄牌。ATs 跟卻比棄牌多 0.494bb，四組都會跟注。再扣掉 BTN 手裡的一張 T，ATs 剩三組，KQo 一組也沒少。",
          "這就是推的好處和代價。可以讓兩張都比 J 大的牌棄牌，遇到跟注全下時，卻還得面對一些跟自己共用一張 T、踢腳比較大的牌。即使 KQo 全部棄牌，也不能只憑這十二組就判定推一定比平跟好。"
        ],
        chart:{
          label:"HJ 拿兩手高張，跟 BTN 的兩種尺寸各比棄牌多賺多少？",unit:"bb",colors:null,
          rows:["KQo","ATs"].flatMap(h=>[
            [h+" 對 6.3",gap("d30-HJ-BTN-3",h,"C","F")],
            [h+" 對推",gap("d30-HJ-BTN-3jam",h,"C","F")]
          ]),
          insight:"如果實戰對手連 KQo 都願意跟注全下，先把它加回跟注全下的範圍。JTs 會少掉一批直接收池的機會，AA 卻多了十二組可能跟注的牌。"
        }
      },
      {
        title:"把兩盲放回來，誰最怕他們拿到 AJo？",paragraphs:[
          "倒回 BTN 跟了 2.1bb 的情況。小盲拿 AJo 幾乎都推。小盲若棄牌，換大盲拿到同一手，也很少只跟進來看牌。這兩個比例要分開讀，大盲那欄不包含小盲已經推了的情況。",
          "BTN 拿 JTs，AJo 還有九組。即使 HJ 棄牌，兩家攤牌一起中 J，踢腳還是輸。把 JTs 換成 AA，AJo 只剩六組，可是一旦盲位推了，AA 可以很放心地跟注全下。同一群喜歡 squeeze 的對手，會讓慢打大對子更有吸引力，也會提高邊緣同花連張平跟的風險。"
        ],chart:{
          label:"HJ 開、BTN 跟，輪到各盲位時全下的比例",unit:"%",colors:"jam",
          rows:["AJo","KQs"].flatMap(h=>["SB","BB"].map(s=>[s+" "+h,pct("sq30-HJ-BTN-"+s,"RAI",h)])),
          insight:"大盲 KQs 推得少，其餘全加到 8.8bb。若只看全下率，還會低估 BTN 跟了卻沒辦法照原價看到翻牌的機會。"
        }
      },
      blindSqueeze,
    ],
    rule: "BTN 想把一手平常會跟的牌改成 3bet，可以分三欄比較平跟、非全下 3bet 和直接推 30bb。不要因為兩端都能選，就把中間的尺寸當成折衷。",
    transfer: "假設 HJ 開得偏緊，還需要花很多心力執行 JTs 100% 全下嗎？",
    resolution: "原解推只比跟多 0.006bb，換成 LJ 開池，優劣就反過來了。這表示 JTs 很可能對開池範圍敏感。想知道 HJ 開得更緊時該調整多少，得把 HJ 的開池範圍固定成實戰估計再求解。",
  },
  {
    id: "small-blind-reraise", focus:"AQo", title: "LJ 開池，為什麼 AQo 在 BTN 平跟，換到 SB 卻加注？",
    tags: ["翻前","Chip EV","30bb","LJ","SB","3bet"],
    nodeIds: ["d30-LJ-BTN-2","d30-LJ-SB-2","d30-LJ-BTN-3","d30-LJ-SB-3",...behindFlat,...jackPrices],
    focusByNode:Object.fromEntries(jackPrices.map(id=>[id,'AJo'])),
    intro: "30bb，LJ 開到 2.1bb。BTN 跟注要補 2.1bb，SB 只要再補 1.6bb，後面還少一家。光看要補的籌碼，好像小盲更適合平跟 AQo。",
    question: "小盲跟注少補 0.5bb，能抵銷翻後先行動的劣勢嗎？",
    feedback: "BTN 拿 AQo 多半平跟，SB 卻幾乎每次都直接推。這裡有兩個決定要分開看。坐在 SB 再加注能比跟注多賺多少？既然要加注，有沒有必要一次就推完？",
    sections: [
      {
        title: "平跟少賺多少？換一個位置就不一樣",
        paragraphs: [
          "小盲跟注有 1.789bb，加到 7.5bb 和推都是 2.251bb。該優先避免的是平跟，因為會少賺 0.462bb。換到 BTN，AQo 跟注有 1.579bb，加到 6.3bb 和推都有 1.578bb，三者幾乎一樣。",
          "小盲一跟，眼前有 LJ 和 SB 各 2.1bb、大盲 1bb，加上 1bb 前注，合計 6.2bb。大盲只要補 1.1bb 就能爭 7.3bb。假設大盲也跟，翻牌小盲得第一個行動。中 A 或 Q 還有機會拿價值，沒中卻要設法把 A high 帶到攤牌，對手還有兩家。這是小盲減少平跟的一個可能原因。",
        ],
        chart: chart("SB 面對 LJ，各手牌加到 7.5bb 比跟注多多少", ["AQo","TT","JTs","AA"],
          hand => gap("d30-LJ-SB-2",hand,"R7.5","C"), "bb"),
      },
      {
        title: "換到 LJ，面對哪一家的非全下 3bet 會跟得更多？",
        paragraphs: [
          "BTN 加到 6.3bb，LJ 補 4.2bb 去爭 15.1bb，約占 27.8%。小盲加到 7.5bb，LJ 得補 5.4bb 去爭 17bb，約占 31.8%。LJ 對小盲雖然有位置，跟注要拿回更高比例的底池才能打平，對手的加注範圍也不同。",
          "LJ 面對 BTN 非全下 3bet 跟 53.7%，面對 SB 只跟 34.4%。但單看 AA，對 SB 卻全部跟注，跟注比推多賺 1.5bb。跟完的 SPR，也就是有效後手除以底池，只有 22.5 ÷ 17，不到 1.4。AA 不急著推，還能讓小盲保留翻後繼續下注的機會。",
        ],
        chart: chart("LJ 面對非全下 3bet，跟注比例", ["BTN","SB"], seat =>
          pct(branch("LJ-" + seat, 3),"C")),
      },
      {
        title:"小盲選平跟，留給大盲什麼機會？",
        paragraphs:[
          "固定 LJ 開到 2.1bb。第一手 BTN 跟，SB 棄牌，輪到 BB。第二手 BTN 棄牌，由 SB 跟。大盲兩次都只要補 1.1bb，但第二手小盲的 0.5bb 已經算在跟注裡，跟完分別是 7.8bb 和 7.3bb 的底池。換成勝率，小盲跟的那桌價格反而稍差。",
          "再數兩個跟注範圍裡的大對。BTN 拿 AA 約 43% 平跟，六組裡還有約 2.6 組。SB 拿 AA 卻全加到 7.5bb。大盲手上的 66 沒擋住任何一組 AA。這是換了跟注方以後，大盲願不願意主動把底池造大的一個考量。",
          "實際看解，BTN 跟的那桌，BB 拿 66 全部跟注。SB 跟的那桌，66 約 87% 加到 8.4bb，剩下直接推。大盲能用的尺寸也從 8.9bb 改成 8.4bb，不能把整個改變都歸因於那幾組 AA。"
        ],
        chart:{
          label:"LJ 開池，BB 拿 66 平跟或 squeeze 各比棄牌多賺多少？",unit:"bb",colors:["call","raise","call","raise"],
          rows:behindFlat.flatMap((k,i)=>{
            const seat=i?"SB":"BTN";
            return [[seat+" 跟 · BB 跟",gap(k,"66","C","F")],[seat+" 跟 · BB "+(i?"8.4":"8.9")+"bb",gap(k,"66",i?"R8.4":"R8.9","F")]];
          }),
          insight:"第一桌加注比跟少 0.194bb，第二桌反而多 0.049bb。回到小盲的 AQo，選平跟不只要考慮翻後沒位置，也要準備應付大盲的再加注。"
        }
      },
      {
        title:"小盲想留下被 AQo 壓制的牌，辦得到嗎？",paragraphs:[
          "先讓 BTN 加到 6.3bb，兩盲棄牌。另一桌換 SB 加到 7.5bb，大盲棄牌。LJ 的總跟注率差很多，細看卻有一批幾乎沒動。加注者拿 AQo，AJo、ATo 和 KQo 各剩九組。乘上 LJ 平跟的頻率，兩個尺寸各自都能留下約 24 組。",
          "假設翻牌是 Q、8、2，AQo 就有機會向 KQo 拿價值。換成 A、8、2，AJo 和 ATo 也可能跟注。小盲加大依然留得住這批牌，但翻牌沒中對時得先行動，還要先想好 LJ 推回來怎麼辦。若實戰對手面對非全下 3bet 連 AJo 都棄牌，先把原本可以收的這一塊價值扣回去。"
        ],chart:{
          label:"加注者拿 AQo，LJ 各有幾組平跟？",unit:" 組",colors:"call",
          rows:["AJo","ATo","KQo"].flatMap(h=>["BTN","SB"].map(s=>[
            "對 "+s+" · "+h,afterBlockers(branch("LJ-"+s,3),h,"C",9)
          ])),
          insight:"整體跟得少了，AQo 最想留住的牌卻幾乎都還在。比較兩個位置，先把能一起中頂對的較差踢腳挑出來。"
        }
      },
      jackResponse,
    ],
    rule: "從 BTN 換到 SB，重新算補多少、BB 跟進來的價格、翻後誰先講，再選平跟、3bet 或全下。",
    transfer: "面對 LJ，SB 的 JTs 也跟 AQo 一樣，平跟會少賺很多嗎？",
    resolution: "JTs 雖然全部直接推，但推有 0.446bb，跟注也有 0.445bb。最該避免的是 3bet 到 7.5bb，只有 0.286bb。",
  },
  {
    id: "four-small", focus:"AA", title: "50bb 面對 4bet 到 16bb，拿 AA 還要再推嗎？",
    tags: ["翻前","Chip EV","50bb","HJ","BTN","4bet"],
    nodeIds: ["d50-HJ-BTN-2","d50-HJ-BTN-3","d50-HJ-BTN-4","d50-UTG-CO-4","d50-HJ-BTN-4jam"],
    replayFrom: "d50-HJ-BTN-4",
    intro: "8 人桌對稱碼量 50bb，HJ 開到 2.3bb，BTN 3bet 到 6.9bb。兩盲都棄牌，HJ 4bet 到 16bb。輪到 BTN，分別用 AA、TT、AKo 比較平跟和直接推的價值。",
    question: "同一筆 4bet，AA 和 AKo 怎麼沒一起推？",
    feedback: "AA 平跟多賺超過一個大盲，AKo 卻是推回去比較好。想看懂這個差別，先假設選擇平跟。到了翻牌，還要靠幾次下注才有機會把剩下的籌碼放完？",
    sections: [
      {
        title: "剩 34bb，還需要擔心打不完嗎？",
        paragraphs: [
          "BTN 只要再補 9.1bb，翻牌底池就有 34.5bb，後手 34bb，有效後手除以底池，也就是 SPR，已經不到 1。假設翻牌 HJ 下注約 33% 底池的 11.5bb，BTN 跟注。轉牌底池就有 57.5bb，兩家各剩 22.5bb，再下 40% 底池就打光了。BTN 拿 AA 平跟，能讓 HJ 留住一些面對 5bet 會棄掉的牌，代價是讓他有機會在翻牌反超。",
          "回到 HJ 面對 3bet 的決策。整體有 11% 會 4bet 到 16bb，7.2% 直接推。拿 AA 全加到 16bb，AKo 卻有 90.5% 直接推。所以看到 16bb 時，不能把 HJ 願意打光的 AKo 全算進來。",
        ],
        chart: chart("BTN 面對 16bb，推回去比跟注多賺多少", ["AA","TT","AKo","A5s","JTs"],
          hand => gap("d50-HJ-BTN-4",hand,"RAI","C"), "bb"),
      },
      {
        title: "看到 66 純跟，要先問前面它怎麼進來的",
        paragraphs: [
          "BTN 面對 4bet，66 全部平跟。但這手牌遇到 HJ 開池，只有約 6.5% 會先加到 6.9bb。六組 66 走到這裡只剩約 0.4 組，AA 卻還有完整六組。",
          "兩格都算六組，就會大幅高估 BTN 在低張面中暗三條的機會。研究 4bet pot 的翻牌策略時，先把每手牌的實體組合數乘上前面各次採取該行動的頻率，才知道真正有多少組走到翻牌。",
        ],
        chart: chart("BTN 遇上 4bet 時，各手牌還剩多少組", ["66","TT","AA","A5s","AKo"],
          hand => nodes["d50-HJ-BTN-4"].hands[hand].reach, " 組"),
      },
      {
        title:"把位置換回 HJ，16bb 裡還有幾組 AK？",
        paragraphs:[
          "HJ 拿 AKo，十二組雖然都願意把底池造大，只有約 9.5% 會加到 16bb。先不扣 BTN 的牌，這條線上只剩約 1.14 組。反過來，AA 和 KK 十二組全在。要是把 HJ 會 4bet 的牌全部放進來，這裡就會多算十組以上的 AKo。",
          "再給 BTN 一手 AA。HJ 能有的 AA 只剩一組，KK 還有六組，AKo 剩六組。乘上剛才的比例，16bb 那段的 AKo 只剩約 0.57 組。最強的 AA 會擋掉不少願意跟它打光的牌，卻不會擋到任何一組 KK。",
          "換成 BTN 拿 AKo，HJ 的 AA 和 KK 都只剩三組。BTN 推有機會讓一部分牌棄牌，遇到跟注也能保證看到河牌。對照原解，這手推比跟多賺 0.527bb，和拿 AA 想把牌留在底池裡的方向相反。"
        ],
        chart:{
          label:"HJ 加到 16bb 的組數，尚未扣 BTN 的底牌",unit:" 組",colors:"raise",
          rows:["AA","KK","QQ","AKo","TT"].map(h=>[h,handCombos("d50-HJ-BTN-3",h,"R16")]),
          insight:"QQ 留了三組多，AKo 只剩一組多。原本 AKo 的實體組數是 QQ 的兩倍，經過尺寸分配，底池裡的比例已經倒過來了。"
        }
      },
      {
        title:"如果 HJ 把 16bb 改成 50bb，哪些跟注會先消失？",paragraphs:[
          "BTN 拿 AQo 面對 16bb，只要再補 9.1bb，翻後還有位置。HJ 的 4bet 範圍裡也有 AJo、ATo 和 KQo，這三手都被 AQo 壓制。面對 50bb 全下，BTN 得一次補 43.1bb，剛才那三手一組都沒跟著推，反而會遇到很多 AKo。",
          "換到 HJ 的角度。拿 AA 加到 16bb，光是 AQo 願意再跟 9.1bb，就多了一次拿價值的機會，代價是讓它看到翻牌。圖裡比較的是 BTN 面對兩個尺寸時跟注的 EV。HJ 的 4bet 範圍也跟著變了，兩欄的差距不能拿來估算 AA 加到 16bb 比直接推多賺多少。"
        ],chart:{
          label:"BTN 跟兩種 4bet，比直接棄牌多賺多少",unit:"bb",
          rows:["AQo","ATs","JTs"].flatMap(h=>["4","4jam"].map((line,i)=>[
            h+(i?" 對推":" 對 16"),gap("d50-HJ-BTN-"+line,h,"C","F")
          ])),
          insight:"這三手都會跟到 16bb，面對直接全下則都會棄牌。拿 AA 想讓哪批牌跟注，先從這兩欄之間找。"
        }
      },
      overpairOrOvercards,
    ],
    rule: "遇到非全下 4bet，先算平跟後的 SPR，再回頭查對手通常會把哪些牌拿去直接推。估算 HJ 加到 16bb 的範圍時，像 AKo 也會直接推，就只能算進選擇 16bb 的那幾組。",
    transfer: "尺寸跟深度都一樣，換成 UTG 對 CO，CO 的 TT 也有將近八成會再推嗎？",
    resolution: "面對 UTG 的 16bb，CO 拿 TT 變成全部跟注，推比跟少 0.345bb。賠率相同，前面兩個位置篩過的範圍不一樣。",
  },
  {
    id: "hijack-three", focus:"ATo", jamStudy:hijackTrial.path, title: "HJ 開池拿 ATo，BTN 平跟、加到 6.3bb 和推各代表什麼？",
    tags: ["翻前","Chip EV","30bb","HJ","BTN","3bet"],
    nodeIds: ["d30-HJ-BTN-2","d30-HJ-BTN-3","d30-HJ-BTN-3jam","d30-HJ-BTN-4jam"],
    intro: "30bb，HJ 開到 2.1bb，CO 棄牌，輪到 BTN。先把 BTN 可能持有的強牌分到平跟、非全下 3bet 和直接推三條線，再回頭看 HJ 的 ATo 對哪一段還能繼續。",
    question: "BTN 用哪些牌推，會讓 ATo 連跟注都不划算？",
    feedback: "假設兩盲都棄牌，HJ 拿 ATo 能跟到 6.3bb，卻不能跟注 30bb 全下。兩個尺寸除了價格不同，BTN 放進去的牌也不同。用 AA 和 AKo 各走一次，就能看出這兩種範圍的差別。",
    sections: [
      {
        title: "他如果只跟進來，能不能先把 AA 排掉？",
        paragraphs: [
          "BTN 約兩成平跟，加到 6.3bb 和直接推各占約 3%。拿到 AA，58% 只跟、42% 非全下 3bet，完全不直接推。AKo 則有近 86% 直接推，剩下非全下 3bet，完全不平跟。",
          "HJ 拿 ATo，BTN 的 AA 剩三組，AKo 剩九組。按頻率加權，BTN 平跟範圍仍有約 1.74 組 AA，卻沒有 AKo。兩盲都棄牌，HJ 在 6.7bb 的底池先行動。翻牌出 A，能排除 AKo，卻不能排除 AA，其他 Ax 也得另外算。",
          "換成被加到 6.3bb，補 4.2bb 去分 15.1bb。ATo 跟注相對棄牌多 0.298bb，再推卻比棄牌少 0.468bb。能跟不代表有理由把它變成 4bet 詐唬。",
        ],
        chart: chart("HJ 面對 6.3bb，跟注比棄牌多賺多少", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3", hand,"C","F"), "bb"),
      },
      {
        title: "BTN 直接推，為什麼 ATo 就不能跟注了？",
        paragraphs: [
          "HJ 要補 27.9bb 去爭 62.5bb，至少需要 44.64% 勝率。BTN 的三組 AA 都不在推的範圍裡，但九組 AKo 乘上 85.8%，就有約 7.72 組會壓制 ATo，還沒算 AQo。",
          "66 遇到非全下 3bet 能跟，遇到全下也能跟。面對 AK，66 翻前有一對，ATo 即使中 A 還可能輸踢腳。但 66 跟注全下只比棄牌多賺 0.118bb，換算成勝率只高過打平門檻 0.118 ÷ 62.5，約 0.19%。若對手推得更緊，這手就值得重算。",
        ],
        chart: chart("HJ 面對 30bb，跟注比棄牌多賺多少", ["ATo","JTs","66","A5s","AQo"],
          hand => gap("d30-HJ-BTN-3jam", hand,"C","F"), "bb"),
      },
      {
        title:"把 AKo 的十二組放回三條線",paragraphs:[
          "假設 HJ 拿的是 A♠️T❤️。BTN 可以有的 AKo 剩九組。把九組拆開，大約 7.72 組推，1.28 組加到 6.3bb。這兩段加起來剛好九組。若先把九組 AKo 算進加到 6.3bb 的範圍，又替全下放進九組，就等於重複算了一次。",
          "AA 剛好相反。扣掉一張 A，還有三組，其中約 1.74 組只跟，1.26 組加到 6.3bb。遇到 6.3bb 時，這兩手牌的組數幾乎一樣多。假設翻牌再發出一張 A，牌堆裡只剩兩張 A 可以配對。原本三組 AA 還得再縮到一組，再乘上前面選那個尺寸的比例。",
          "回到 HJ 的 ATo。補 4.2bb 後，兩家各有 23.7bb，底池 15.1bb。就算這手跟得起，翻牌出 A 也不代表已經準備好把剩下的籌碼全部放進去。"
        ],
        chart:{
          label:"HJ 拿 ATo，BTN 的 AA 和 AKo 各走到哪裡？",unit:" 組",colors:["call","raise","raise","jam"],
          rows:[["AA 跟","AA","C",3],["AA 6.3bb","AA","R6.3",3],["AKo 6.3bb","AKo","R6.3",9],["AKo 推","AKo","RAI",9]]
            .map(([label,h,code,count])=>[label,afterBlockers("d30-HJ-BTN-2",h,code,count)]),
          insight:"加到 6.3bb 和直接推的範圍裡都有 AKo。拿 ATo 面對這兩個尺寸，差別在於各自會遇到幾組 AKo。"
        }
      },
      {
        title:"從同花 A 看出 6.3bb 裡少了哪一段",paragraphs:[
          "如果 BTN 從最強的牌一路往下加，拿 ATo 都能加，照理說 ATs 和 AJs 應該加得更多。打開非全下 3bet 那一欄，AKs 全在，AJs、ATs 卻整段留下來平跟，再往下才看到部分 ATo、QJo。這種把中間好跟的牌抽走，留下強端和一部分較弱牌的分法，就有極化的特徵。",
          "再讓 HJ 推回來檢查一次。BTN 拿 AKs 跟注全下比棄牌多賺 11.611bb，ATo、QJo 則都棄牌。保留能跟注的 suited broadway，另外挑有阻擋效應的不同花牌來爭取棄牌，可以減少被推時得放棄的翻後價值。非全下 3bet 裡還有部分中對，實戰不用把每一手硬分成兩端。",
          "再看 HJ 的 A5s。BTN 加到 6.3bb，A5s 約 90% 會推回去，但推和平跟只差 0.003bb。BTN 直接全下，A5s 跟注卻虧約 2.49bb。能不能讓 BTN 棄牌，會直接改變這手同花 A 的價值。"
        ],chart:{
          label:"面對 HJ，BTN 拿到各手牌時加到 6.3bb 的比例",unit:"%",colors:"raise",
          rows:["AKs","AJs","ATs","ATo","QJo"].map(h=>[h,pct("d30-HJ-BTN-2","R6.3",h)]),
          insight:"較強的 ATs 全部跟注，較弱的 ATo 反而偶爾加。面對非全下 3bet，不能把對手可能有的所有同花大 A 都算進去。"
        }
      },
      hijackExample,
    ],
    rule: "面對後位 3bet，按尺寸分開估算對手的範圍。混合策略要按頻率分配組合，別漏掉只跟注的慢打強牌。",
    transfer: "如果 HJ 換成 A5s，對方加到 6.3bb 跟直接推又怎麼辦？",
    resolution: "面對非全下 3bet，A5s 有 90.2% 推回去，EV 和平跟只差 0.003bb。面對直接推卻全部棄牌，因為跟注比棄牌少賺 2.489bb。主動推有機會讓對手棄牌，跟注全下就只能靠攤牌勝率。",
  },
  {
    id: "different-shoves", focus:"AQo", jamStudy:"jam/30/LJ/SB/AQo/omit/AJo+JTs", title: "開池遇到 30bb 全下，拿 AQo 能跟注誰的全下？",
    tags: ["翻前","Chip EV","30bb","UTG","LJ","3bet jam"],
    nodeIds: ["UTG-CO","LJ-BTN","LJ-SB"].flatMap(pair => [2,3,"3jam"].map(level => branch(pair,level))),
    replayFrom: branch("UTG-CO","3jam"),
    intro: "比較三個 30bb 的對局。UTG 開池遇到 CO 推，LJ 開池遇到 BTN 或 SB 推。三次開池方都拿 AQo 開到 2.1bb，面對 30bb 全下，其他人都已棄牌。",
    question: "為什麼跟注小盲的全下價格更差，卻比跟注 BTN 的全下更有利？",
    feedback: "同樣拿 AQo，LJ 面對 BTN 的推，跟注和棄牌幾乎打平。換成小盲推，跟注卻能多賺近 4bb。先把底池裡的盲注算清楚，再看全下範圍差在哪。",
    sections: [
      {
        title: "先把價格的影響算出來",
        paragraphs: [
          "CO 或 BTN 推，開池方補 27.9bb 去爭 62.5bb，需要 44.64% 勝率。小盲推，原本的 0.5bb 已含在 30bb 裡，總池少半個盲，門檻變成 27.9 ÷ 62 = 45%。對小盲的價格更差，為什麼反而最好跟注全下？",
          "把跟注比棄牌多賺的 EV 除以最後總池，再加上打平門檻，就能估算 AQo 對全下範圍的勝率。對 CO 約 42.1%，對 BTN 約 44.6%，對 SB 約 51.3%。後兩組同樣是 LJ 開池，剛好可以集中比較 BTN 和 SB 的選牌。",
        ],
        chart: chart("開池方拿 AQo 跟注全下，比棄牌多賺多少", ["UTG-CO","LJ-BTN","LJ-SB"],
          pair => gap(branch(pair,"3jam"),"AQo","C","F"), "bb", pair => pair.replace("-", " 對 ")),
      },
      {
        title: "換到小盲，哪些牌會不想跟注？",
        paragraphs: [
          "面對 LJ，BTN 拿 JTs 全部跟注，小盲卻全部直接推。AQo 在 BTN 只有 12% 直接推，到小盲變成 94.8%。LJ 拿 AQo 領先全部四組 JTs，對上另一手 AQo 也常能平分底池。全下範圍裡多了這些牌，LJ 就比較少遇到 AK 和大對子。",
          "另一個極端是 UTG 遇到 CO，CO 直接推只占整個範圍約 0.3%。他的 JTs、AQo 都不在這條線，TT 跟 AKo 卻各有 12%、15% 推出來。前面那個好跟注全下的印象到這裡就要先收起來。",
        ],
        chart: chart("面對 LJ 開池，拿 JTs 直接推的比例", ["BTN","SB"],
          defender => pct(branch("LJ-" + defender, 2), "RAI", "JTs")),
      },
      {
        title:"小盲多推了 AQo，AKo 真的變少了嗎？",paragraphs:[
          "先把 LJ 的牌翻開，假設是 A♠️Q❤️。對手只剩三張 A 和三張 Q，兩兩相配有九組。其中兩組是同花的 A🔷Q🔷、A☘️Q☘️，所以 AQo 還有七組。AKo 沒有少掉任何 K，剩三張 A 各配三張不同花色的 K，共九組。",
          "先算 AQo。BTN 拿到這手只有 12% 推，七組乘上去還不到一組。小盲拿到 AQo 幾乎全部直接推，同樣七組可以留下六組多。那九組壓住我們的 AKo 呢？兩個位置竟然都有約 84% 拿去推。",
          "這個例子裡 AKo 的組數幾乎沒變。改變的是全下範圍還多了能平分底池的 AQo，以及前面看到的四組 JTs。加進這些牌，就算一組 AKo 都沒拿掉，被推的時候撞到 AKo 的比例也會下降。"
        ],
        chart:{
          label:"LJ 拿 AQo，BTN 和 SB 各會推幾組 AQo、AKo？",unit:" 組",colors:"jam",
          rows:["AQo","AKo"].flatMap(h=>["BTN","SB"].map(seat=>[
            seat+" "+h,afterBlockers(branch("LJ-"+seat,2),h,"RAI",h==="AQo"?7:9)
          ])),
          insight:"對 BTN，AKo 約是 AQo 的九倍。對小盲，兩手的組數已經差不多。解釋跟注全下的門檻，先看這個比例比只數強牌有用。"
        }
      },
      {
        title:"小盲多推一些牌，LJ 能放寬到哪裡？",paragraphs:[
          "把 AQo 降一級換成 AJo。剛才多出來的六組多 AQo，原本常能分池，現在全都壓住我們。兩張底牌也改了，放回一張 Q 會讓小盲有更多 AQo，拿走一張 J 則連原本好打的 JTs 也少一組。AQo 能輕鬆跟注全下，不能直接推論 AJo 也一樣。",
          "看小盲推的那欄，LJ 拿 KJs 約 78% 跟注全下，AJo 卻只有三成。兩手跟注全下或棄牌的差距都在 0.001bb 左右，這麼小的差異也可能來自求解精度。賽後想檢查跟太鬆，先看對手實際會不會把 JTs 推進來，再判斷這幾手跟注全下是不是還有足夠勝率。"
        ],chart:{
          label:"面對不同位置的全下，LJ 跟注比棄牌多賺多少？",unit:"bb",
          rows:["KJs","AJo","ATs"].flatMap(h=>["BTN","SB"].map(s=>[
            h+" 對 "+s,gap(branch("LJ-"+s,"3jam"),h,"C","F")
          ])),
          insight:"換成小盲推，三手都移到打平附近。這是最容易因對手少推幾組同花連張，就需要調整的地方。"
        }
      },
      lighterShoves,
    ],
    rule: "遇到 30bb 直接推，先看對手會把哪些兩高張或同花連張留在平跟範圍，再評估 AQo 對全下範圍的勝率能否達到跟注門檻。",
    transfer: "如果三家都只做非全下 3bet，拿 AQo 也要照這個順序棄牌、跟注、打光嗎？",
    resolution: "UTG 對 CO 的 6.3bb 全部跟注。LJ 對 BTN 的 6.3bb 約六成跟、四成推。LJ 對 SB 的 7.5bb 全部直接推，推比跟只多 0.05bb。對應的範圍跟價格都換了，第一手已經不用棄牌。",
  },
  {
    id: "facing-four", focus:"AQo", title: "3bet 之後遇到 4bet jam，還差多少勝率才夠跟注全下？",
    tags: ["翻前","Chip EV","30bb","4bet jam"],
    nodeIds: confrontations.flatMap(pair => [2,3,"4jam"].map(level => branch(pair,level))),
    intro: "全桌 30bb，開池尺寸都是 2.1bb。CO 對 UTG、BTN 對 HJ 都加到 6.3bb，SB 對 LJ 則加到 7.5bb。其他人棄牌，開池方推回來。現在輪到先前 3bet 的玩家。",
    question: "要補的籌碼相同，拿 AQo 面對 UTG 和 HJ 的全下都能跟注嗎？",
    feedback: "兩筆 6.3bb 的加注都遇到全下。CO 拿 AQo 面對 UTG 推，跟注和棄牌幾乎打平。BTN 拿 AQo 面對 HJ 推，跟注卻比棄牌多賺 3.3bb。先把跟注門檻算出來，才知道要從哪裡找這段差距。",
    sections: [
      {
        title: "現在決定的只有剩下的錢",
        paragraphs: [
          "3bet 到 6.3bb 之後，面對 30bb 還要再補 23.7bb。打完兩個人各放 30bb，兩個盲注加 ante 另外 2.5bb，所以 23.7 ÷ 62.5 = 37.92%。剛才投入的 6.3bb 已經在底池裡了。",
          "SB 已投入 7.5bb，補 22.5bb 就夠了。總池也少半個盲，22.5 ÷ 62 ≈ 36.3%。做 3bet 前就可以先算好這個門檻，再決定哪些牌準備加注後跟注全下。",
        ],
        chart: chart("3bet 玩家跟注全下 4bet jam 所需的勝率", confrontations, pair=>allInEquity(branch(pair,"4jam")), "%", defenderFirst),
      },
      {
        title: "同樣的門檻，為什麼 AQo 差這麼多？",
        paragraphs: [
          "UTG 和 HJ 反推的整體頻率分別是 18.8% 和 19.3%，看起來幾乎一樣。可是這是各自在已經開池、又遇到指定位置 3bet 之後的比例。HJ 原本開的牌就更多，兩個百分比不能直接拿來當成起手範圍。",
          "例如 UTG 遇到 CO 的 3bet，AQo 全部跟注。HJ 遇到 BTN 的 3bet，AQo 卻有 82.2% 推回去。拿 AQo 跟注全下，對上另一手 AQo 常能平分，對上 AK 就容易被壓制。要算出真正的攤牌勝率，還得放進其他對子、Ax 和各種組合。",
        ],
        chart: chart("3bet 玩家拿 AQo 跟注全下，比棄牌多賺多少", confrontations,
          pair => gap(branch(pair,"4jam"),"AQo","C","F"), "bb", defenderFirst),
      },
      {
        title:"AQo 沒擋到的中對，哪幾組換了位置？",paragraphs:[
          "只談 A 和 Q 會漏掉另一批重要的牌。拿 AQo 遇到 88，有兩張高牌可以反超。遇到 AK，即使翻牌中 A 也還落後。開池方把哪些中對從跟注移到全下，會改變 AQo 被迫攤牌時的勝率。",
          "固定剛才兩個位置的 6.3bb 3bet。UTG 拿 88 全部跟注，HJ 卻有約 81% 直接推。AQo 一張 8 都沒擋到，六組 88 乘上這個比例，HJ 的全下範圍多出約 4.87 組。換成 TT，兩人都會推三組多，差距就小很多。",
          "回到 3bet 那一步。CO 拿 AQo 對 UTG 約有 29% 加到 6.3bb，忽略其他人的底牌，遇到 UTG 反推時，CO 原本十二組 AQo 還有 3.48 組走到這裡。換成 BTN 面對 HJ，AQo 只有 2.6% 加到 6.3bb，大約 0.31 組。BTN 在這裡跟注全下雖然很賺，實戰遇到這個決定的機會卻很少。"
        ],
        chart:{
          label:"對手 3bet 到 6.3bb，開池方會反推幾組中對？",unit:" 組",colors:"jam",
          rows:["88","TT"].flatMap(h=>["UTG-CO","HJ-BTN"].map(pair=>[
            pair.split("-")[0]+" "+h,handCombos(branch(pair,3),h,"RAI")
          ])),
          insight:"先把 88 放回 HJ 的全下範圍，再把前面多出來的 AQo 也放回去。兩邊推的百分比接近，拿 AQo 準備跟注全下時要打贏的牌已經換了一批。"
        }
      },
      {
        title:"再退一格，AJo 跟得起，ATo 呢？",paragraphs:[
          "BTN 在 HJ 後面加到 6.3bb，遇到反推，AJo 跟注全下和棄牌打平，ATo 跟卻少賺 0.718bb。這兩手都擋住 AKo 和 AQo，差別之一在中對。AJo 拿走一張 J，對手的 JJ 只剩三組，碰到 TT 還有兩張高牌。換成 ATo，對手的 TT 變少，JJ 卻一組都沒被擋到。碰到 JJ，能靠一對反超的就只剩 A。",
          "再把人換到小盲。對 LJ 加到 7.5bb，遇到推只要補 22.5bb。LJ 的 KJs 約一半會推，AJo 碰到它中 J 可以贏踢腳，ATo 就少了這個好處。若對手把 KJs 全留在跟注，其他牌不變，AJo 原本薄薄的優勢會再縮小。"
        ],chart:{
          label:"非全下 3bet 遇到反推，跟注比棄牌多賺多少",unit:"bb",
          rows:["AJo","ATo"].flatMap(h=>confrontations.map(pair=>[
            pair.split("-")[1]+" "+h,gap(branch(pair,"4jam"),h,"C","F")
          ])),
          insight:"依次是 CO 對 UTG、BTN 對 HJ、SB 對 LJ。跟到 AJo 的兩個位置，還不能順勢跟到 ATo。"
        }
      },
      strongestShoves,
    ],
    rule: "非全下 3bet 前先想好如果被推還要補多少。回頭查原開池方的 4bet jam 牌型，尤其留意有哪些牌會選平跟。",
    transfer: "三個位置都改拿 ATo。小盲跟注只要約 36.3% 就能打平，這次夠跟了嗎？",
    resolution: "還是不夠。拿 ATo 跟注全下，CO、BTN、SB 分別比棄牌少賺 2.269、0.718、0.342bb。三個位置都偶爾會拿 ATo 做非全下 3bet，遇到反推卻都棄牌。",
  },
  {
    id: "position-depth", focus: "AKo", title: "BTN 的 3bet 範圍，如何隨位置與碼量改變？",
    tags: ["翻前","Chip EV","20bb","30bb","50bb","BTN"],
    nodeIds: [...buttonSpots.map(buttonNode),'d30-CO-BTN-3','d30-CO-BTN-3jam'],
    focusByNode:{'d30-CO-BTN-3':'KQo','d30-CO-BTN-3jam':'KQo'},
    intro: "你坐 BTN，拿到 AKo。前面一家開池，其餘人都棄牌。你打算平跟、加注留後手，還是直接推？讓 UTG 到 CO 五個位置輪流開池，每個位置再試 20、30、50bb，看看哪幾桌能用同一種打法。",
    question: "對 CO，20bb 和 50bb 都有一成多的牌再加注。兩次加注會是同一批牌嗎？",
    feedback: "20bb 時 BTN 只能用全下做 3bet，50bb 時幾乎都加到 6.9bb。20bb 這組解沒有提供其他 3bet 尺寸，所以無法判斷如果能加到 4.5bb，哪些牌會改用這個尺寸。",
    sections: [
      {
        title: "把還有後手的加注單獨拉出來",
        paragraphs: [
          "50bb CO 開 2.3bb，BTN 有 10.4% 的牌會加到 6.9bb，換到 UTG 開池卻只剩 5.4%。像 AKo，對 UTG 約 46% 做非全下 3bet，剩下跟注。對 CO 就全部非全下 3bet。",
          "先算非全下 3bet 被跟後還有多少空間。50bb 跟到 6.9bb，兩盲都棄牌，後手 43.1bb，底池 16.3bb，SPR 約 2.64。換成 20bb，CO 開到 2bb，假設 BTN 加到 4.5bb 被跟，後手 15.5bb，底池 11.5bb，SPR 只剩 1.35。這個 4.5bb 只用來試算，原解沒有提供這個尺寸。",
        ],
        chart: chart("BTN 非全下 3bet 的比例", buttonSpots.filter(spot => nonJam(spot)), spot =>
          pct(buttonNode(spot), nonJam(spot).code)),
      },
      {
        title: "再把直接推放回來",
        paragraphs: [
          "先看圖裡 CO 開池的三列。分母是輪到 BTN 時的所有手牌。20bb 有 12.2% 直接推，30bb 只剩 3%，50bb 幾乎不推。你手上的牌也會照這個比例推嗎？",
          "把手牌換成 AQo。20bb，無論 UTG 到 CO 哪一家開池，你在 BTN 都推。30bb，對 UTG 和 UTG+1 都不推，對 LJ、HJ、CO 則分別有 12%、57.8%、84% 直接推。到了 50bb，對 CO 卻接近 99% 平跟。三桌的開池尺寸也從 2bb、2.1bb 變到 2.3bb，不能把差異全歸給碼量。",
        ],
        chart: chart("面對各位置開池，BTN 的所有手牌有多少會直接推？", buttonSpots, spot => pct(buttonNode(spot),"RAI")),
      },
      {
        title:"同樣面對 CO，哪一桌把 AQo 改成平跟最吃虧？",paragraphs:[
          "20bb，CO 開到 2bb，你拿 AQo 平跟平均賺 2.291bb，推能賺 3.029bb。這桌沒有非全下 3bet 可選。若每次都改成平跟，拿到 AQo 就少賺 3.029 − 2.291 ＝ 0.738bb。",
          "30bb，拿 AQo 仍有八成四會推，其餘平跟。推和跟的 EV 分別是 2.428bb 和 2.426bb，改成平跟只少賺 0.002bb。加到 6.3bb 也有 2.426bb。三個選項的差距很小，要留意求解誤差。",
          "到了 50bb，BTN 只跟 2.3bb，兩盲都棄牌，翻牌底池 7.1bb，後手 47.7bb。翻牌出 Q 可以向較弱的 Q 拿價值，沒中也有機會利用位置免費看轉牌。若改成推 50bb，要冒的風險變大，眼前可以直接拿走的底池卻只從 20bb 那桌的 4.5bb 增到 4.8bb。"
        ],
        chart:{
          label:"對 CO 開池，BTN 的 AQo 直接推比平跟多賺多少？",unit:"bb",colors:null,
          rows:depths.map(d=>[d+"bb",gap(buttonNode("CO "+d),"AQo","RAI","C")]),
          insight:"從 20bb 到 30bb 都很常推，但改成平跟的損失從 0.738bb 縮到 0.002bb。50bb 不想只跟，還能加到 6.9bb，只比跟少 0.001bb。把再加注一律改成全下，才會漏掉明顯的收益。"
        }
      },
      {
        title:"TT 先退出全下，JTs 卻留了下來",paragraphs:[
          "20bb 對 CO，從 AQo、AJo、KQo、KJs 到 JTs，以及 66 到 JJ，都能在全下欄找到。中間強度的牌也一起推，這是去極化的特徵。即使如此，AA、KK 卻都慢打，不能照牌力從上往下整排塗滿。",
          "到了 30bb，TT 平跟和加到 6.3bb 都能賺約 3.71bb，直接推反而少賺約 0.13bb。JTs 正好相反，加到 6.3bb 比直接推少賺 0.185bb。TT 願意留住不少較小的對子，JTs 卻有機會用推讓 KQo 放棄。再到 50bb，連 JTs 都回去平跟，原解幾乎不用全下。分類以前，先看有哪些尺寸可選，再看中間那段真正去了哪裡。"
        ],chart:{
          label:"CO 開池，BTN 拿 TT 或 JTs 直接推的比例",unit:"%",colors:"jam",
          rows:["TT","JTs"].flatMap(h=>depths.map(d=>[h+" · "+d+"bb",pct(buttonNode("CO "+d),"RAI",h)])),
          insight:"20bb 兩手都推，30bb 只剩 JTs 推，50bb 兩手都不推。推得少時，留下來的未必是原來最強的牌。"
        }
      },
      tenFolds,
    ],
    rule: "研究後位防守時，把 3bet 分成非全下和全下。固定同一手牌，換一個深度，看原本平跟的牌會改用哪種尺寸加注。",
    transfer: "那看到 20bb HJ 開得比 UTG 寬，BTN 一定會多平跟嗎？",
    resolution: "平跟反而從 12% 變成 8.3%，直接推從 5.6% 到 10.3%。多出來願意玩的牌不必全都拿去跟，原本會跟的牌也可能搬去推，例如 JTs。",
  },
  {
    id: "ace-depth", focus:"A5s", jamStudy:buttonTrial.path, title: "20bb 的 A5s 能拿來推，也能拿來跟注全下嗎？",
    tags: ["翻前","Chip EV","20bb","30bb","50bb","SB","BTN"],
    nodeIds: ["d20-BTN-SB-2","d20-BTN-SB-3jam","d30-BTN-SB-2","d30-BTN-SB-3",
      "d30-BTN-SB-3jam","d50-BTN-SB-2","c20-BTN","c30-BTN"],
    intro: "比較兩手牌。第一手 BTN 開池，SB 拿 A5s 考慮直接推。第二手拿 A5s 的人換成 BTN，開池後遇到小盲全下，大盲已棄牌。",
    question: "從 20bb 加深到 30bb，A5s 還能主動推，也還能跟注全下嗎？",
    feedback: "20bb 和 30bb，小盲拿 A5s 主動推都比平跟好。換到 BTN，20bb 還能跟注全下，30bb 就得棄牌。差別在於主動推還有機會直接收池，跟注全下只能靠攤牌。",
    sections: [
      {
        title: "從可以先推的那一邊開始看",
        paragraphs: [
          "20bb 時 BTN 開到 2bb，SB 拿 A5s 推有 0.901bb，跟注 0.834bb。30bb 時 BTN 開到 2.1bb，推有 0.717bb，跟注 0.621bb。小盲先推有機會直接收池。即使大盲也跟注全下，A5s 仍能看完五張公共牌，省去沒位置打三人池的難題。",
          "換成 50bb，推 0.438bb 雖然還是正的，但跟注變成有 0.606bb。把中間加到 9.2bb 的 0.595bb 也算進來，這手最想用的選項才變得清楚。",
        ],
        chart: chart("SB 拿 A5s，直接推比平跟多賺多少？", depths,
          d => gap("d" + d + "-BTN-SB-2","A5s","RAI","C"),"bb"),
      },
      {
        title: "換成 BTN 跟注全下，就沒有棄牌率可賺",
        paragraphs: [
          "20bb 開到 2bb，被推只要再補 18bb 去爭 42bb，門檻 42.86%。30bb 開到 2.1bb，門檻變成 27.9 ÷ 62 = 45%。同時，小盲直接推的比例從 24.6% 降到 11.5%。BTN 需要更高的勝率，面對的範圍也變了。",
          "還有個細節，20bb 小盲面對 BTN 時，這組解沒有非全下 3bet 的分支。到了 30bb 有一部分牌可以拿去加到 7.5bb。拿這兩個解比較，不能把所有差距都歸給籌碼深度。",
        ],
        chart: chart("BTN 拿 A5s 開池，跟注 SB 的全下比棄牌多賺多少", [20,30],
          d => gap("d" + d + "-BTN-SB-3jam","A5s","C","F"),"bb"),
      },
      {
        title:"差在價格，還是 A5s 打不贏了？",paragraphs:[
          "大盲已經棄牌，跟完不用再做決定，可以把跟注收益直接換成攤牌勝率。20bb 時還要補 18bb，跟注比棄牌多賺 0.856bb，代表平均分回 18.856bb。除以 42bb，A5s 估計拿到約 44.9% 的底池。這種算法需要跟完就攤牌。假如小盲只加到 7.5bb，還有翻後的下注，跟注 EV 就不能這樣反推勝率。",
          "30bb 這一格要先留意，解庫列的跟注是 −0.709bb，棄牌卻是 0.015bb。兩者相減，跟才是少拿 0.724bb。把 27.9 減掉 0.724，再除以 62，得到約 43.8%。這裡算的是包含分池的平均底池份額。",
          "試著只換價格。即使仍有 20bb 那次的 44.9% 權益，換到 30bb，也略低於跟注所需的 45%。實際上小盲推的範圍也換了，A5s 能拿回的比例又少了一點。"
        ],
        chart:{
          label:"BTN 拿 A5s 跟注小盲的全下，打平所需和實際攤牌勝率",unit:"%",colors:null,
          rows:[20,30].flatMap(d=>{
            const k="d"+d+"-BTN-SB-3jam";
            return [[d+"bb 門檻",allInEquity(k)],[d+"bb 勝率",allInEquity(k,"A5s")]];
          }),
          insight:"20bb 的 BTN 拿 A5s 約八成直接推，只有約 0.7 組先開到 2bb。『遇到小盲推就每次都跟注全下』只適用於這一小段，不能把四組 A5s 都放進開池後跟注全下的範圍。"
        }
      },
      {
        title:"價格變差，有哪一手仍然願意跟注全下？",paragraphs:[
          "固定 BTN 已經開池。小盲拿 33 兩桌都直接推，44 在 30bb 還留了一部分用非全下 3bet。BTN 拿 55 剛好壓住這些小對，被 AJo 或 KQo 推也還領先。換成 QJs，遇到 33 還能靠兩張高牌競爭，遇到 AJo 或 KQo，中 J 或 Q 反而可能輸踢腳。",
          "另一頭的 A9o 在 30bb 還能跟注全下，遇到小盲的 A5s 可以贏踢腳，換成 A5s 自己就沒有這個好處。實戰遇到只挑大 A 和中對推的對手，QJs 原本就貼著打平，A9o 也只多一點。至於 55，還要再問他是不是連 33、44 都不推了。"
        ],chart:{
          label:"SB 全下、BB 棄牌，BTN 跟注比棄牌多賺多少？",unit:"bb",
          rows:["A9o","QJs","55"].flatMap(h=>[20,30].map(d=>[
            h+" · "+d+"bb",gap("d"+d+"-BTN-SB-3jam",h,"C","F")
          ])),
          insight:"A9o 原本比 55 更能跟注全下，到了 30bb 卻換 55 明顯領先。按高牌大小決定放棄的順序，容易把小對一起放掉。"
        }
      },
      buttonExample,
    ],
    rule: "主動推還能讓對手棄牌，跟注全下只能靠攤牌。前者要找出哪些牌會棄牌，後者要算還得補多少、對上全下範圍有多少勝率。",
    transfer: "如果 30bb 小盲只加到 7.5bb，BTN 的 A5s 也是棄牌嗎？",
    resolution: "這條線有 77% 跟、23% 再推，兩個 EV 只差 0.01bb。跟注可以留位置看翻牌，再推又多了棄牌率，跟直接跟注全下的條件完全不同。",
  },
];
