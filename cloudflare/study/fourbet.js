import post from "./fourbet.json" with {type:"json"};
import equity from "./equity.json" with {type:"json"};
import {boardText} from "./notation.js";
import {gap,handCombos,pct} from "./frequency.js";

const co = "f80-co-btn-";
const lj = "f80-lj-sb-";
const dry = "Ad6s2h";
const wet = "7d6c5c";
const lines = board => [
  ...["", "-B", "-9c", "-9c-B"].map(s => co + board + s),
  ...["", "-X", "-B", "-9c", "-9c-X", "-9c-B"].map(s => lj + board + s),
];
const percent=(id,code,hand)=>pct(id,a=>a.code===code,hand);

function queensAfterBet(seat,id) {
  return [
    [seat+" 面對下注",+post[id].hands.QQ.reach.toFixed(2)],
    [seat+" 跟注後",handCombos(id,"QQ","C")],
  ];
}

export const fourbet = [
  {
    id:"four-range",
    title:"80bb 打到 4bet，誰的 AA 還在？",
    intro:"有效籌碼都是 80bb。第一手 CO 開 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。第二手 LJ 開 2.3bb，SB 3b 到 10.3bb，LJ 4b 到 22bb，SB 跟注。",
    tags:["翻前","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:["c80-CO","d80-CO-BTN-2","d80-CO-BTN-3","d80-CO-BTN-4","c80-LJ","d80-LJ-SB-2","d80-LJ-SB-3","d80-LJ-SB-4"],
    question:"把 AA 分到兩邊，看誰還會帶它進翻牌",
    feedback:"BTN 拿 AA 幾乎都跟注，SB 拿 AA 反而約七成三直接推。這兩個解即使碼量相同，能帶進 Flop 的牌也差很多。",
    sections:[
      {title:"先把直接推 80bb 的牌分出去",paragraphs:[
        "要研究 4bet pot 的翻後策略，得把翻前直接全下的組合扣掉。先看開池者面對 3b，哪些牌會平跟，哪些牌加到 21 或 22bb，哪些牌直接推 80bb。",
        "CO 拿 AA 加到 21bb 的 EV 約 29.41bb，跟注 27.04bb，直接推降到 25.53bb。換成 LJ 面對 SB，AA 跟注和加到 22bb 的 EV 都在 31.56bb 左右，約四分之三選擇平跟。所以在 LJ 的 4b 範圍裡，AA 已經少了一大半。",
      ],chart:{label:"面對 3b，選非全下 4b 的範圍比例",unit:"%",rows:[
        ["CO",percent("d80-CO-BTN-3","R21")],["LJ",percent("d80-LJ-SB-3","R22")],
      ]}},
      {title:"跟注比較便宜，為什麼 SB 反而更常推？",paragraphs:[
        "假設跟完就攤牌，BTN 補 13bb 爭取總池 44.5bb，需要 29.2% 勝率。SB 已經放了 10.3bb，補 11.7bb 爭取總池 46bb，只需要 25.4%。但 SB 面對 4b 有約 26% 的範圍直接推，BTN 只有約 19%。",
        "BTN 跟注後每一街都能等 CO 先行動，拿 AA 有機會讓 CO 繼續詐唬。SB 跟注後卻每一街都得先行動。再看 LJ，已經把部分強牌拿去跟 3b 或直接推，不能只因為位置早就認定加到 22bb 的全是超強牌。這兩手的範圍和尺寸都不同，無法把差距全部歸因於位置。",
      ],chart:{label:"拿 AA 面對非全下 4b，只跟注的比例",unit:"%",rows:[
        ["BTN",percent("d80-CO-BTN-4","C","AA")],["SB",percent("d80-LJ-SB-4","C","AA")],
      ]}},
      {title:"翻牌出 A，誰手上的 AK 比較多？",paragraphs:[
        "先看 BTN。翻前拿 AKo 約有 11.59 組會 3bet 到 8bb，一碰到 CO 的 21bb 全部推掉。所以看到 BTN 跟，AKo 可以整格劃掉。但拿 AKs 面對同一注，約有一半會跟，四組裡還有約 1.94 組能走到翻牌。",
        "小盲的情況剛好倒過來。拿 AKs 對上 LJ 的 22bb 全推，AKo 卻有 28.4% 跟注。這時可以直接拿十二組乘嗎？還要退回上一個動作。當初小盲拿 AKo 有約 11.42 組加到 10.3bb，走到翻牌的是其中約 3.24 組。",
        "假設翻牌 A🔷6♠️2❤️，AKs 只能留下三種花色，AKo 剩九組。用翻前各花色同樣頻率估算，BTN 約剩 1.46 組 AKs，小盲約剩 2.43 組 AKo。這時還沒扣掉對手自己的底牌，也還沒有人在翻牌行動。",
        "回到 4bet 的人。假設你拿 KK，一次擋掉兩張 K。對方若只剩 AKs，手上的 K 是哪種花色就很重要。拿 K🔷K♠️，A🔷K🔷 本來就不可能，還有紅心和梅花兩組能出現。換成 K❤️K♠️，就只剩梅花一組。看到 A 覺得難打之前，可以先把這一列算完。"
      ],chart:{label:"跟注 4bet 留到翻牌的組合，尚未扣公牌",unit:" 組",colors:"call",after:1,
        rows:["QQ","AKs","AKo"].flatMap(hand=>[["BTN","d80-CO-BTN-4"],["SB","d80-LJ-SB-4"]].map(
          ([seat,id])=>[seat+" · "+hand,handCombos(id,hand,"C")])),
        insight:"同樣是 AK，兩桌能跟到翻牌的花色完全不同。碰到 A 高翻牌，先分出對手留下的是哪一種，再算自己的 K 擋掉幾組。"
      }},
    ],
    rule:"看 4bet pot 先把兩邊拿去 flat 或提早打光的組合扣掉，尤其是 AA 和 AK，再估翻後強牌密度。",
    transfer:"換成 QQ，跟注 4bet 的比例還是 BTN 高嗎？",
    resolution:"剛好反過來。BTN 拿 QQ 只跟約一成三，SB 卻接近七成。再看收益，兩邊拿 QQ 跟注和推的差距都不到 0.02bb，求解收斂誤差也可能影響排序。值得記的是兩個跟注範圍差在哪裡。",
  },
  {
    id:"four-ace",
    title:"4bet pot 只打 10%，拿 QQ 竟然也要蓋？",
    intro:"80bb，A🔷6♠️2❤️。CO 4b 到 21bb，BTN call，CO 打 4.45bb。另一桌 LJ 4b 到 22bb，SB call，check 給 LJ 打 4.6bb。",
    tags:["翻牌","轉牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(dry),focus:"QQ",
    question:"兩家面對一成池，QQ 的選擇怎麼差這麼多？",
    feedback:"BTN 拿 QQ 幾乎全跟，SB 卻蓋約 85%。底池賠率相同，跟注後能不能順利看到攤牌，還得看位置和雙方剩下的範圍。",
    sections:[
      {title:"8.3% 的門檻，得先假設跟完就攤牌",paragraphs:[
        "假設 SB 補 4.6bb 就能直接攤牌，總池 55.2bb，打平需要 4.6 ÷ 55.2 = 8.33% 勝率。若指定 LJ 拿 AK，剩兩張 Q，後兩街至少出一張 Q 的機率是 1 − 43/45 × 42/44 ≈ 8.8%。這樣就能跟嗎？",
        "先分清楚中 Q 的機率和贏下底池的機率。對上 AA，掉一張 Q 也不夠。對手若拿沒中 A 的高張，QQ 可能本來就領先。更重要的是，跟完還剩 53.4bb。轉牌沒中又面對下注，SB 未必能看到河牌。",
      ],chart:{label:"面對一成池，整個範圍蓋掉多少",unit:"%",rows:[
        ["BTN",percent(co+dry+"-B","F")],["SB",percent(lj+dry+"-B","F")],
      ]}},
      {title:"小盲原本有五倍多的 QQ，跟完反而更少",paragraphs:[
        "先看翻牌面對下注時的組合數。BTN 的 QQ 在翻前大多已經推掉，只帶進約 0.76 組。SB 翻前留得多，翻牌過牌後還有約 4.05 組。現在只留下願意跟這一注的部分。",
        "再來看兩邊各自要跟的是什麼牌。CO 打這一注時，下注範圍對上 BTN 有約 61% 的權益。換成 LJ 對 SB，這個數字接近 70%。BTN 拿 QQ 跟注能賺約 12.24bb，SB 拿 QQ 跟注的平均收益卻在打平附近。",
      ],chart:{label:"面對一成池，兩家在跟注前後各有幾組 QQ？",unit:" 組",
        rows:[...queensAfterBet("BTN",co+dry+"-B"),...queensAfterBet("SB",lj+dry+"-B")],
        insight:"SB 約有 85% 的 QQ 直接蓋，還有少數拿去加注，真正跟到下一街的只有約 0.51 組。估轉牌會碰上多少 QQ，得把這兩條路都扣掉。"
      }},
      {title:"只跟進來的那一段，到了轉牌還容易打掉嗎？",paragraphs:[
        "先留在 LJ 對 SB 這桌。翻牌小盲面對 4.6bb，用整個範圍的約 15% 跟注，另外三成加注，五成多棄牌。轉牌發 9☘️，輪到 SB 行動前，LJ 對上這段跟注範圍的權益已經降到約 49%。",
        "SB 再過牌，LJ 往 55.2bb 的底池打 13.8bb，這次只打掉約四分之一的牌。要靠一槍直接收池，得重算面前這批對手，不能再套用翻牌的五成多棄牌率。",
        "但如果只看兩個口袋對，情況又不同。翻牌有約三分之一的 88 蓋掉，比 QQ 少得多。到了轉牌，只看翻牌跟注、轉牌再過牌的那一段，面對 13.8bb，88 卻全部放棄。",
      ],chart:{label:"小盲各自面對兩槍，剩下的口袋對放棄多少？",unit:"%",colors:"fold",after:1,
        rows:["QQ","88"].flatMap(hand=>[["翻牌","-B"],["轉牌","-9c-B"]].map(
          ([street,suffix])=>[hand+" · "+street,percent(lj+dry+suffix,"F",hand)])),
        insight:"88 翻牌蓋得少，轉牌卻沒有一組接第二槍。每一街的分母都只算走到眼前這一步的牌，不能把翻牌沒蓋的全部帶到轉牌。"
      }},
      {title:"88 留得比較多，錢是從哪裡賺的？",paragraphs:[
        "回頭看過牌加注。LJ 只打 4.6bb，SB 拿 88 約四成二回加到 22.8bb，QQ 卻只有約 2.5%。把兩手都當成想付小錢抽暗三條，就無法解釋這一大段主動加注。",
        "LJ 拿 KQo 有約 0.86 組加到 22bb，其中約 0.73 組打翻牌小注。QQ 只怕下一張 K，手上兩張 Q 還擋掉一半 KQo。88 沒擋 KQ，對手中 K 或 Q 都能反超。如果加注能逼走 KQ，88 讓對手放棄的勝張就更多。這是加注的好處之一，還得扣掉被頂對繼續的成本。",
        "88 翻牌面對小注時約有 1.24 組，只拿四分之一去跟。跟完約剩 0.31 組。轉牌 9☘️ 發出後，其中約兩成二改為先下注，最後只剩約 0.24 組過牌面對第二槍。圖中的全部棄牌，指的正是這一小段。"
      ]},
    ],
    rule:"面對超小注，先算買一張跟買兩張有什麼差別，再看跟注留下的範圍有多強。前一街便宜，下一街不一定也是。",
    transfer:"如果只算下一張就要中 Q，已知對手拿 AK，機會是多少？",
    resolution:"只剩 2/45 ≈ 4.4%。已知對方拿 AK 時，還要考慮中 Q 能再贏多少、沒中是否還看得到河牌。實戰對上整個下注範圍，還得算進 QQ 沒改善也能攤贏的情況。",
  },
  {
    id:"four-wet",
    title:"同樣是 765 出花，為什麼 CO 拿 QQ 比 LJ 更常推？",
    intro:"80bb，CO 開到 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。翻牌 7🔷6☘️5☘️，CO 打 11.1bb 被跟。轉牌 9☘️，底池 66.7bb。",
    tags:["轉牌","翻牌","ChipEV","4bet pot","80bb","CO","BTN","LJ","SB"],
    nodeIds:lines(wet),focus:"QQ",spectrum:co+wet+"-9c",
    question:"先從 BTN 的座位算接推門檻",
    feedback:"CO 推剩下的 47.9bb。BTN 要是跟注，最後的底池是 66.7bb 加上兩份 47.9bb，合計 162.5bb。補 47.9bb 去爭這個底池，至少要有約 29.5% 的攤牌權益才打平。",
    sections:[
      {title:"從 CO 的角度看，為什麼拿順子反而不急？",paragraphs:[
        "轉牌 9☘️，CO 整體 equity 約 43.7%，接近七成過牌。單看 QQ 約 87% 推，88 做成順子卻約 96% 過牌。拿 88 擋住兩張 8，BTN 能拿一張 8 分池的組合少了，已經成花的牌卻很難被打掉。",
        "QQ 推全下，哪些牌會接？BTN 拿 QQ、KK、AA 幾乎不蓋，走到這裡的 KQs 卻都蓋。留意 KQs 加權後只剩約 0.12 組，不能套用到四種花色，K☘️Q☘️ 在這裡已經成花。逼高張放棄反超機會是一項收益，被更好的牌跟住則是成本。只看這幾手，還無法判斷有多少更差的牌會付錢給 QQ。",
      ],chart:{label:"CO 在 9☘️ 推 47.9bb 的比例",unit:"%",rows:[
        ["QQ",percent(co+wet+"-9c","RAI","QQ")],["88",percent(co+wet+"-9c","RAI","88")],
      ]}},
      {title:"同一張轉牌，換到 LJ 還能推嗎？",paragraphs:[
        "再看另一桌 80bb 的牌。LJ 4bet 到 22bb，SB 跟。翻牌 7🔷6☘️5☘️，SB 有約 38% 會領打。這次只看 SB 過牌、LJ 打 4.6bb 被跟，轉牌 9☘️，SB 再過牌的那條線。",
        "兩家各有 53.4bb，底池 55.2bb。LJ 如果想推，得打將近整個底池。上一桌 CO 則只需要打約七成池。除了位置和價格，翻牌已經領打或加注的牌也不同。",
        "LJ 拿 QQ 主要打 5.5bb 或 13.8bb。選 13.8bb 還要留意，SB 整個範圍約有 15% 會推回來，拿 98s 幾乎全推。這時候輪到 LJ 想，自己願意再補多少？",
      ],chart:{label:"9☘️ 上拿 QQ，直接推比過牌多賺多少",unit:"bb",after:1,
        rows:[["CO",co+wet+"-9c"],["LJ",lj+wet+"-9c-X"]].map(([seat,id])=>
          [seat,+gap(id,"QQ","RAI","X").toFixed(3)]),
        insight:"CO 約八成七直接推，平均收益卻和過牌非常接近。換成 LJ，照推會比過牌少賺約 0.82bb。兩桌都還要把 QQ 拆成帶梅花和不帶的組合來看。"
      }},
      {title:"固定一張 Q🔷，另一張 Q 換成梅花",paragraphs:[
        "先回到 9☘️ 剛發出，兩桌還沒有人在轉牌行動的時候。CO 此刻就能選擇推，LJ 則還要等小盲先決定是否過牌。把兩組 QQ 分別對上各桌的整個跟注範圍，看看一張梅花的影響。",
        "拿 Q☘️ 有兩個好處。BTN 原本可能拿 A☘️Q☘️，現在不可能了。對手若拿 J☘️T☘️，自己雖然已經落後，河牌再出一般的梅花還有機會靠 Q 高花反超。換成沒梅花的 QQ，這兩個好處都消失。",
        "但也有救不回來的牌。對上 A☘️K☘️，河牌再來梅花仍然輸。即使都是聽同花，對方願意接推的成花裡，A 高和 K 高的比重越大，自己的補花機會就越不值錢。",
        "再翻回 CO 這桌。轉牌剛發出時，把權益圖裡每種花色的權重加起來，帶 Q☘️ 的 QQ 約有 1.01 組，沒帶的約 0.12 組。走到這裡的 QQ 本來就將近九成都帶梅花。這個數字接近全下頻率，還不能據此判定每一組都怎麼打，得看各自的下注明細。"
      ],chart:{label:"9☘️ 剛發出，兩組 QQ 各自對上整個範圍的權益",unit:"%",colors:null,
        rows:[["CO",co],["LJ",lj]].flatMap(([seat,prefix])=>{
          const {rows}=equity[prefix+wet+"-9c"].players[seat];
          return ["QhQd","QdQc"].map(hand=>[seat+" · "+boardText(hand),rows.find(([combo])=>combo===hand)[1]]);
        }),
        insight:"兩桌換上 Q☘️ 都多約十一個百分點。LJ 的權益甚至更高，卻很少全下。還要把後手、對手面對下注的選擇，以及自己能用的小尺寸一起放回來。"
      }},
    ],
    rule:"遇到四張成順又出花，先還原翻前有哪些 8x 跟同花牌，再算翻牌尺寸有沒有把後手壓到只剩一槍。",
    transfer:"CO 那桌如果 Flop 也只打 10% 被跟，到 Turn 還剩幾倍底池？",
    resolution:"44.5 + 4.45 × 2 = 53.4bb，剩 54.55bb，SPR 約 1.02。跟原來約 0.72 已經不一樣，兩邊走到這裡的組合也得重看。",
  },
];
