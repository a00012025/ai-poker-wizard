import {comparison} from '../../lesson-comparison.js';
import {callGroups,evidence,lesson,line,range,replyCounts,share,short} from './comparison.js';

const unit='core-icm-threebet';
const third='core-icm-squeeze';
const four=['250 人','180 人','160 人','152 人'];
const fields=['9572','9524','11588','11601'];
const isolation=lesson(third,'blind-four-nine',['blind-four-deuce','core-coverage-eights'],'cold-9572-BTN-SB','Ks9s',{
  title:'SB 10bb 加到 4bb，哪些人再推，最後 6bb 才能跟？',
  intro:'千人賽剩 250 人，BTN 20bb 開到 2bb，SB 10bb 拿 K9s，BB 15bb 還沒行動。SB 約六成直接推，另外約 38% 加到 4bb。先走一次加到 4bb 這條線，看看留下 6bb 的好處是什麼。',
  evidence:['response-9572-small','response-9572-back','response-9572-third'],
  sections:[
    {title:'只剩一家推，兩種情況都能跟',paragraphs:[
      'BB 棄牌，BTN 加到 10bb，SB 補 6bb 爭 22bb。換成 BB 推到 15bb，BTN 棄牌，BB 超過 10bb 的部分退回。SB 一樣補 6bb，這次還多了 BTN 留下的 2bb，最後底池是 23bb。',
      '兩種情況都只需要打贏一家。SB 最後補這 6bb 的籌碼打平點約 27% 和 26%。K9s 兩種都跟。可是一樣能跟，不代表 SB 的所有牌都一樣。A2o 會跟 BTN 加到 10bb，遇到 BB 先推則幾乎全棄。換成 A6o 也一樣，BTN 推時每次跟，BB 推時卻有約 97% 棄牌。多出 1bb 的底池，補不回遇到較強 Ax 的損失。',
    ],range:range('SB 已經放了 4bb，只有一家願意打光',['response-9572-final','response-9572-short'],['BTN 加到 10bb','BB 推，BTN 棄'],'A2o')},
    {title:'兩家一起打光，價格更好，K9s 卻棄牌',paragraphs:[
      'BB 推到 15bb，BTN 也跟到 15bb。SB 補 6bb，能爭的主池已經有 31bb。兩個深碼玩家另外各放的 5bb，只有他們能贏。單看主池，籌碼打平點不到兩成。',
      '但 BTN 面對 BB 再推，原本開到 2bb 的牌只剩約 21% 會跟。KJs 幾乎都棄，88 也幾乎放棄，TT 才每次跟。K9s 這次要同時贏過兩段篩選過的牌，只要輸給任何一家，剩下的 6bb 就沒了。',
      '所以 BB 推、BTN 棄，SB 有九成以上跟注。BTN 一跟，SB 整體跟注只剩約三分之一，K9s 也改成棄牌。44 是個例外。兩種情況它都跟，兩家都打到 15bb 時，跟注也只比棄牌多約 0.028 GTOW EV。對 K9s 來說，能在這裡棄牌，正是第一步只加到 4bb 的價值之一。',
    ],range:range('同樣是 BB 推，BTN 是否跟注改變了 SB 的決定',['response-9572-short','response-9572-both'],['BTN 棄牌','BTN 跟注'],'K9s')},
    {title:'再往泡沫走，連一對一也不能只看勝率',explains:['blind-four-deuce'],paragraphs:[
      '固定 BB 棄牌、BTN 加到 10bb。從剩 250 人到剩 152 人，SB 的 A2o 對 BTN 這段牌，估計勝率從約 31% 提高到約 42%。跟注比棄牌卻從多 0.12 變成少 0.47 GTOW EV。',
      '這裡 SB 對 BTN 的風險溢價從約 4.3% 增加到約 19.7%。盲注和對手沒換人，靠手上最後的 6bb 撐進錢圈的機會卻大幅提高。兩個階段都要把出局的代價算進去。越靠近泡沫，單看籌碼打平點就越容易高估可以跟注的牌。',
    ],chart:evidence('blind-four-deuce',6,'SB 拿 A2o，跟 BTN 的最後 6bb 比棄牌多多少？',
      '單位為 GTOW EV。四個階段都是 SB 先加到 4bb，BB 棄牌，BTN 加到 10bb。')},
    {title:'如果 SB 直接推，壓力就換到 BB',paragraphs:[
      '換 HJ 25bb 開到 2bb，SB 直接推 10bb。BB 拿 88，從剩 250 人到 152 人，對 SB 的單挑勝率從約 55% 降到約 48%。即使只考慮 SB，也已經比原來難打。',
      '更重要的是 HJ 有 25bb，行動還沒結束。BB 推自己的 15bb，可以讓 HJ 棄牌，也可能被 HJ 跟到打光。到了剩 152 人，99 推比棄牌還少約 0.22 GTOW EV，TT 才多約 0.11。這一層出局風險，單算跟 SB 的價格完全看不到。',
    ],range:range('HJ 開池，SB 直接全下，BB 15bb 還能推哪些口袋對？',fields.map(t=>'fu-'+t+'-HJ-BB'),four,'88')},
  ],
  rule:'短碼只加一部分，先準備三種後續。原開池者再推、後面一家再推、兩家一起打光。最後一種雖然看起來最便宜，卻常是最需要保留棄牌選擇的情況。',
});

const over=lesson('core-icm-bb','blind-four-two-pots',['blind-four-sevens','blind-four-ace-seven','blind-four-over','blind-four-eight'],'response-11601-R15-over','TsTd',{
  title:'BTN 推滿兩盲，BB 跟 TT 卻棄 AQs，邊池改變了什麼？',
  intro:'千人賽剩 152 人。BTN 20bb 加到 15bb，SB 10bb 跟注全下，BB 也有 15bb。BB 拿 TT 或 AQs，跟注平均都能多贏約 5bb。結果 TT 幾乎每次跟，AQs 卻每次棄牌。這種多人全下，先問自己跟輸以後，有沒有其他底池可以贏。',
  evidence:['t11601-BTN','fu-11601-BTN-R15-SB'],
  sections:[
    {title:'面對同一個 15bb，小盲和大盲先付的價格就不同',paragraphs:[
      '先往前到剩 160 人，還是 BTN 加到 15bb。SB 補 9.5bb，只要 BB 棄牌，最後底池有 22bb。SB 棄牌換 BB 決定，BB 要補 14bb，最後底池 31.5bb。兩個人跟輸都出局，SB 卻能用比較少的籌碼看到攤牌。',
      '剩 160 人，SB 拿 77 或 KJs 都跟，BB 卻都棄牌。剩 152 人，77 兩個位置都棄牌，KJs 卻換成 SB 棄、BB 跟。大盲能結束翻前行動，不能保證跟注範圍一定比小盲寬。',
    ],range:range('兩個盲位分別面對 BTN 加到 15bb，先看 77，再看 KJs',['fu-11588-BTN-R15-SB','t11588-BB-BTN-jam','fu-11601-BTN-R15-SB','t11601-BB-BTN-jam'],['160 人 SB','160 人 BB','152 人 SB','152 人 BB'],'77')},
    {title:'SB 已經跟注，BB 贏過 BTN 就能保留 10bb',paragraphs:[
      '現在回到剩 152 人。三人各出 10bb，加前注是 31bb 的主池。BTN、BB 再各出 5bb，成為 10bb 的邊池。BB 要補 14bb。贏過兩家就拿 41bb，輸給 SB 但贏過 BTN，還有 10bb。輸給 BTN 就兩池都拿不到。只贏邊池雖然能留在比賽裡，比起現在棄牌保留 14bb，還是少了 4bb。',
      '這時 SB 的牌力越強，越難贏主池。可是如果自己常常領先 BTN，仍然很有機會保住邊池。這種牌跟只能靠同時打贏兩家才能繼續比賽的牌，出局風險會不一樣。',
    ],range:range('剩 152 人，BB 面對 BTN 加到 15bb，SB 的決定改變了哪些跟注？',['t11601-BB-BTN-jam','response-11601-R15-over'],['SB 棄牌','SB 跟注'],'AQs')},
    {title:'把平均賺 5bb 拆成全拿、只贏邊池和出局',explains:['blind-four-two-pots'],paragraphs:[
      'TT 平均能從主池拿約 11.9bb，邊池拿約 7.1bb。AQs 兩個數字是約 12.5bb 和 6.7bb。扣掉要補的 14bb，分別多約 5.07bb 和 5.15bb。只看平均籌碼，AQs 甚至略高。',
      '再看結果怎麼分布。TT 約 32% 只贏邊池，AQs 約 22%。兩池都分不到，TT 約 28%，AQs 約 33%。泡沫前，只剩 10bb 還能繼續爭獎金，出局就完全沒有這個機會。TT 的優點在這裡特別有價值。不過 TT 跟注也只比棄牌多約 0.044 GTOW EV，換成 99 已經少約 0.550。SB 拿 99 的時候，BB 的 TT 可以領先六組。換成 BB 也拿 99，對手只剩一組 99，自己連這一組都沒有領先。',
      '也不能只按出局率選牌。AKo 兩池都分不到的機率略高於 AQs，但平均能拿回更多籌碼，獨贏 41bb 的機會也比較高。要把每種結果一起算。',
    ],chart:evidence('blind-four-two-pots',5,'BB 跟注後，獨贏 41bb 和只贏 10bb 的機會',
      '另有平分和出局，兩欄不會相加成 100%。採用這桌兩位對手原本的策略估算。',1)},
    {title:'88 的出局率降低，怎麼還是從跟注變棄牌？',paragraphs:[
      '剩 250 人，88 約 38% 能全拿，約 23% 只贏邊池。剩 152 人，全拿降到約 31%，只贏邊池增加到約 33%。兩池都拿不到的機會甚至比原來少。',
      '問題是棄牌可以保留 14bb。只差兩人進錢圈時，14bb 的保障比剩 250 人大得多。拿它去換更少的全拿機會、更多只剩 10bb 的結果，已經不值得。BB 整段跟注也從約 9.5% 縮到約 3.5%。',
    ],range:range('固定 BTN 加到 15bb、SB 已跟注，BB 拿 88 怎麼變？',fields.map(t=>'response-'+t+'-R15-over'),four,'88')},
  ],
  rule:'跟注能贏兩個池，先列出全拿、只贏邊池、平分和出局四類結果，最後再跟棄牌能留下的籌碼比。兩手牌平均能多贏一樣多的籌碼，保住進錢圈機會的能力仍然可能不同。',
});

const almost=lesson(third,'approach-last-tenth-aq',['@approach-last-tenth-aq'],'fu-11588-UTG+1-R9.9-BB','AsQd',{
  title:'SB 10bb 加到 9.9bb，誰還有下一個決定？',
  intro:'千人賽剩 160 人，SB 10bb、BB 15bb。前面開到 2bb，SB 加到 9.9bb。只少了 0.1bb，最容易犯的錯有兩個。第一個是忘了 BB 還可以推 15bb，第二個是只看開池者直接推回去的頻率，把跟到 9.9bb 的牌全部漏掉。',
  sections:[
    {title:'固定 BB 拿 AQo，先把開池位置移動一格',paragraphs:[
      'UTG 45bb 開池，SB 加到 9.9bb，BB 的 AQo 只有約 0.2% 會推到 15bb。換 UTG+1 有 50bb 開池，同樣看到 SB 加到 9.9bb，AQo 約 79% 推。兩次開池者的籌碼都比 BB 多，AQo 推比棄牌卻從少約 0.069 GTOW EV 變成多約 0.042。',
      'BB 推的時候，要同時面對 SB 已經選過的範圍，以及原開池者可能跟注的風險。SB 對 UTG+1 用這個尺寸的弱 A 比對 UTG 多。AQo 能壓制這些弱 A，手上的 A 也減少開池者拿 AA、AK 的機會。假設 SB 補完最後 0.1bb，開池者棄牌，BB 多放的 5bb 就會退回。只有開池者也跟到 15bb，BB 才要用最後的 5bb 跟他爭邊池。',
    ],range:range('開到 2bb，SB 加到 9.9bb，BB 15bb 的選擇',['UTG','UTG+1','LJ','HJ'].map(p=>'fu-11588-'+p+'-R9.9-BB'),['UTG','UTG+1','LJ','HJ'],'AQo')},
    {title:'到 BTN 開池，ATs 對一家和對兩家差在哪裡？',paragraphs:[
      'BTN 開到 2bb，SB 棄牌，BB 只要補 1bb 就能看翻牌。換成 SB 已經放了 9.9bb，BB 不可能再用同一個價格保留 ATs 的同花潛力。這桌面對 9.9bb，只剩推到 15bb 和棄牌兩種選擇。',
      'ATs 對 SB 這段牌估計有約 56% 勝率，還擋了部分 BTN 能繼續的強 A。BB 每次推。多了一個對手，反而更常全下，因為能把原開池者打掉的價值和便宜看翻牌的選項都變了。',
    ],range:range('固定 BTN 開池，BB 拿 ATs，比較 SB 的決定',['t11588-BB-BTN','fu-11588-BTN-R9.9-BB'],['SB 棄牌','SB 加到 9.9bb'],'ATs')},
    {title:'BB 棄牌，換回原開池者，先把兩種繼續方式相加',paragraphs:[
      'BTN 拿 A7o 已經開到 2bb。SB 加到 9.9bb，BB 棄牌，BTN 約 48% 跟到 9.9bb，約 52% 加到 10bb。兩個行動的獎金 EV 都比棄牌多約 0.138。只讀最後那一欄，會把這手幾乎每次繼續的牌看成一半要棄。',
      '直接遇到 SB 推滿 10bb，BTN 的 A7o 在剩 180 和 160 人都跟，剩 152 人卻棄牌。先把同一個獎金階段的 9.9bb 和 10bb 放在一起看，接著再往泡沫移，才能分清楚是換了打法還是真的開始棄牌。',
    ],range:range('剩 160 人，BB 已棄牌，BTN 如何面對 SB 兩種加注？',['fu-11588-BTN-R9.9-back','cold-11588-BTN-back'],['加到 9.9bb','推 10bb'],'A7o')},
    {title:'LJ 和 HJ 的 KTs，真正改變的是損失 10bb 的代價',paragraphs:[
      'LJ 35bb 開池，SB 加到 9.9bb，BB 棄牌。KTs 約 43% 跟、50% 加到 10bb。換到 HJ 25bb，KTs 對 SB 的估計勝率反而從 38.6% 提高到 40%，卻幾乎每次棄牌。',
      'LJ 打光這 10bb 輸了還有 25bb，HJ 只剩 15bb。兩人面對 SB 的風險溢價分別約 1.7% 和 3.3%。更高的勝率沒有補回籌碼受損的影響。往上換一個踢腳，KJs 在兩個位置加到 10bb 都有明顯的獎金價值。還有一個交叉檢查。若 SB 直接推 10bb，HJ 拿 KTs 跟注比棄牌少約 0.067 GTOW EV，KJs 卻幾乎每次都跟。這桌分界一樣，但兩種尺寸下 SB 拿來加注的牌未必相同。',
    ],range:range('同一個 9.9bb，LJ 和 HJ 比較 KTs、KJs',['fu-11588-LJ-R9.9-back','fu-11588-HJ-R9.9-back'],['LJ 35bb','HJ 25bb'],'KTs')},
  ],
  rule:'短碼留下極少籌碼，先看還有沒有人能再加注。輪到原開池者，把跟到 9.9bb 和加到 10bb 都算進繼續範圍，再跟直接面對全下相比。真正值得記的是哪些牌從繼續變棄牌。',
});


const five='fu-9572-UTG+1-BB-R5',fifteen='fu-9572-UTG+1-BB-R15';
const direct=['fu-8026-UTG-BB-RAI',...fields.map(t=>'fu-'+t+'-UTG-BB-R15')];
const dates=['Chip EV',...four];
const early=lesson(unit,'bubble-utg-small',['bubble-utg-shove','bubble-utg-sixes','bubble-utg-return','bubble-middle-wheel','bubble-middle-eight'],'fu-9572-UTG-BB-R5','As5s',{
  title:'UTG 開池，BB 剩 15bb，怎麼分配平跟、推回去和跟注全下？',
  intro:'千人賽剩 250 人，UTG 45bb 開到 2bb，BB 15bb 加到 5bb。UTG 拿 A5s 幾乎每次推，A9s 每次跟，KQo 卻每次棄牌。等到只剩 152 人，連 T9s 都幾乎每次推。想把這個判斷帶到中位，先把 BB 兩個尺寸分開。',
  evidence:[...line(short,'UTG'),'s17636-BB-UTG+1','t9572-BB-UTG+1','fu-11601-UTG-BB-R5-R15'],
  sections:[
    {title:'55 和 77 都常推，66 怎麼反而多半平跟？',paragraphs:[
      '剩 250 人，UTG 約 17% 開池。BB 拿 55、77 各有九成以上直接全下，夾在中間的 66 卻有約 97% 平跟。66 推比棄牌多約 0.229 GTOW EV，但補 1bb 看翻牌就比棄牌多約 0.284，推反而少賺約 0.055。',
      '再看 UTG。55 原本只開約 0.19 組，66 開約 5.9 組。BB 拿 66 會擋住一批 UTG 願意開、遇到全下卻多半棄牌的組合。估計 UTG 面對 55、66、77 各有約 43.5%、44.2%、42.2% 跟注。差異不大，但在平跟和推接近的時候，足以提醒我們不能替口袋對畫一條直線。',
    ],range:range('先看 BB 面對 UTG 最小加注，追蹤 55、66 和 77',['t9572-BB-UTG','t11601-BB-UTG'],['剩 250 人','剩 152 人'],'66')},
    {title:'BB 留 10bb，A5s 和 A9s 的用途不一樣',explains:['bubble-middle-wheel'],paragraphs:[
      'BB 加到 5bb，UTG 平跟再放 3bb，翻牌底池 11.5bb，BB 還有 10bb。A9s 面對弱 A 能拿價值，平跟保留這些牌。A5s 的踢腳較弱，拿來推可以擋住 AA、AK，被跟注時還有做小順的機會。KQo 看起來兩張都很大，碰到 AK、AQ 卻容易被壓制。',
      '把開池者往後移一位，UTG+1 有 50bb。同一個階段，A5s 仍然推，A9s 平跟，KQo 棄牌。這比單獨背 UTG 的三格更有用。再回去查 BB 加到 5bb 的牌。對 UTG，A7o 和 A8o 分別有約 11% 和 16% 會這樣打。對 UTG+1，A7o 還有約 28% 加注。這些牌在 A 高翻牌都會被 A9s 壓制，換成 A5s 就輪到自己要擔心踢腳。',
    ],range:range('剩 250 人，兩個前位遇到同一個 5bb',['fu-9572-UTG-BB-R5',five],['UTG 45bb','UTG+1 50bb'],'A5s')},
    {title:'換成 BB 拿 AA，為什麼想加到 5bb？',paragraphs:[
      '剛才 UTG+1 拿 A5s 願意再加到 15bb。現在換到大盲，手上是 AA。剩 250 人，面對 UTG+1 開到 2bb，BB 整體只有 1.8% 加到 5bb，拿 AA 卻有約 87% 用這個尺寸。',
      '先找 77。BB 直接推 15bb，UTG+1 六組都跟。改成加到 5bb，也幾乎每次都跟。想知道少加 10bb 能多賺到什麼，得去找那些看到 15bb 不願意跟的牌。',
      'JTs、QTs 面對全下都棄牌。只要補 3bb 就能看翻牌，兩手卻幾乎每次都跟，合計約八組。A5s 遇到全下也都棄牌。扣掉大盲手上的兩張 A，剩下兩組 A5s 面對 5bb，反而都會主動加到 15bb。',
      '所以 AA 加到 5bb，既能向 JTs、QTs 這些較弱的牌拿價值，又能讓 A5s 有機會主動打光。這樣打比直接推多約 0.154 獎金 EV，卻只比平跟多約 0.001。平跟也能留下對手的弱牌，讓他翻後繼續下注。',
      '打 Chip EV，BB 拿 AA 卻有約 86% 平跟。這時候整體加到 5bb 的頻率只有 0.083%，加權後約 1.1 組。AA 六組乘上約 6.7% 的加注頻率，就有 0.4 組。AA 很少加到 5bb，這個尺寸裡卻有三成多是 AA。這條線太少出現，用來理解組數就好。',
    ],range:range('UTG+1 開到 2bb，面對兩種加注，各有哪些牌會繼續？',[five,fifteen],['BB 加到 5bb','BB 推 15bb'],'JTs',1),
      comparison:replyCounts('BB 拿 AA，UTG+1 有幾組牌願意繼續？','AA',['77','JTs','QTs','A5s'],
        [['跟 5bb',five,'C'],['再加到 15bb',five,'R15'],['跟注全下',fifteen,'C']],
        '前兩欄是大盲加到 5bb，最後一欄是大盲直接推 15bb。已扣掉 AA，按 UTG+1 實際開池與回應的頻率加權。',2)},
    {title:'BB 直接推 15bb，UTG 願意跟的牌少了一半嗎？',paragraphs:[
      '打 Chip EV，UTG 面對全下約 50% 跟注。千人賽剩 152 人，只剩 27%。想知道原本哪些牌不能跟，先把這兩個比例換成組數。',
      'Chip EV 的 UTG 開到 2bb 約 217 組，遇到 15bb，約有 108 組能跟。剩 152 人，UTG 45bb 能蓋住兩盲，開池增加到約 336 組，其中還有約 90 組能跟。跟注率看起來快少一半，真的少掉的只有十八組左右。很多牌是現在能開了，遇到全下還是要棄。',
      '再看一手兩次都有開池的 ATs。BB 直接推的頻率都在 8% 左右，ATs 對這兩段範圍的估計勝率也很接近，分別是 42.1% 和 42.3%。再補 13bb 爭 31.5bb，光看籌碼需要 41.3%。Chip EV 的 ATs 每次跟注，比棄牌多約 0.43bb。',
      '剩 152 人時，UTG 跟輸還有 30bb，出局壓力比 BB 小，卻仍要考慮輸掉這 13bb 的代價。這次 ATs 每次棄牌，跟注反而少約 0.032 獎金 EV。兩次的勝率都只扣掉自己的底牌，沒有推估其他人棄了哪些牌。接近打平時，以當下跟注和棄牌的 EV 來判斷。',
    ],comparison:comparison('UTG 45bb 開到 2bb，BB 15bb 直接全下',['階段','UTG 開池','跟注全下'],()=>direct.map((id,i)=>{
        const opened=1326*share(short[i]+'-UTG','minraise');
        return [dates[i],[opened,opened*share(id,'call')]];
      }),'按 UTG 開池頻率加權，再乘上遇到全下時的跟注率。兩欄都還沒指定大盲的底牌。',{unit:'組',columnColors:['raise','call']}),
      range:range('BB 直接推 15bb，UTG 的 ATs、77 和 66 有多常跟注？',direct,dates,'ATs',2)},
    {title:'換成 UTG 主動推，誰比較怕打光？',explains:['bubble-utg-return'],paragraphs:[
      '再看 BB 只加到 5bb。從剩 250 人走到 152 人，UTG 拿 T9s 從約 2% 開池變成每次都開。原本少數開池的 T9s 面對 5bb 多半平跟，現在幾乎全部加到 15bb。BB 一開始就推，UTG 的 T9s 在這兩個階段卻都每次棄牌。差別在哪裡？',
      '把位置換到 BB，拿 ATo 加到 5bb 再遇到 UTG 推。ATo 對 UTG 的估計勝率從約 37% 增加到 48%，跟注比棄牌卻從多約 0.10 變成少約 0.31 GTOW EV。還有 10bb 可以棄牌等錢圈，這就是 UTG 可以主動推更寬的重要條件。UTG 拿 A5s 推比跟多約 0.059 GTOW EV，T9s 則多約 0.016。兩手都能靠棄牌率獲利，A5s 還能擋掉三組 AA。',
    ],range:range('BB 只加到 5bb，UTG 可以再加到 15bb',['fu-9572-UTG-BB-R5','fu-11588-UTG-BB-R5','fu-11601-UTG-BB-R5'],['250 人','160 人','152 人'],'T9s'),
      chart:evidence('bubble-utg-return',3,'BB 先加到 5bb 再遇到全下，ATo 跟最後 10bb 的價值',
        '跟注減棄牌，單位為 GTOW EV。剩 180 人加到 4.5bb，這裡只比較同為 5bb 的三個階段。',1)},
    {title:'推廣到 LJ，A8s 比 A9s 先改成全下',paragraphs:[
      'LJ 35bb 開到 2bb，剩 180 人和 160 人，BB 都加到 4.5bb。LJ 的 A8s 從約 5% 推到約 85%，A9s 兩次都幾乎不推。這次 A8s、A9s 的四組牌都先開池，能排除前面開池比例不同的影響。',
      'BB 的 A9o 加到 4.5bb 從不到 1% 提高到約兩成，A3o 卻從約 13% 降到不到 1%。遇到 A9o，A8s 中一張 A 還落後，A9s 至少踢腳相同又多同花潛力。兩張牌都帶 A，保留在平跟裡的價值卻開始分開。如果 BB 一開始就推滿 15bb，LJ 拿 A8s 在這兩個階段都每次棄牌。',
    ],range:range('固定 LJ 35bb，先比較 A8s 和 A9s',['fu-9524-LJ-BB-R4.5','fu-11588-LJ-BB-R4.5'],['剩 180 人','剩 160 人'],'A8s')},
  ],
  rule:'拿 AA 選加注尺寸，先找哪些較弱的牌願意跟到 5bb、哪些還會再推。換成開池者拿 A5s，要比較平跟容易被壓制的代價，以及再推能讓對手棄牌的機會。對手已經全下，才回到跟注的價格、對方的全下範圍和跟輸後的碼量。',
});

const afterHJ=['fu-9572-HJ-BB-R5-R15','fu-11601-HJ-BB-R5-R15'];
const middle=['UTG+1','LJ','HJ'];
const chipJam=middle.map(p=>'fu-8026-'+p+'-BB-RAI');
const mid=lesson(unit,'bubble-middle-ace',['bubble-middle-king','@bubble-blind-return','@field-return-seven-fold'],'fu-11601-HJ-BB-R15','AsTd',{
  title:'UTG+1 到 HJ，面對 BB 推 15bb，為什麼 ATo 有一樣的勝率卻不能一樣跟？',
  intro:'千人賽剩 152 人，BB 15bb。UTG+1 有 50bb，LJ 35bb，HJ 25bb，各自開到 2bb 遇到 BB 全下。ATo 對這三段牌的估計勝率是 42.1%、42.8%、42.1%。跟注率卻是 82%、20% 和 0%。先看同樣的 13bb，輸掉之後對誰傷害最大。',
  evidence:['t9572-BB-HJ','fu-11601-UTG+1-BB-R5-R15',...middle.map(p=>'s17636-BB-'+p)],
  sections:[
    {title:'同樣跟 13bb，輸了還剩多少？',paragraphs:[
      '三個位置最後都能爭 31.5bb，籌碼打平點約 41.3%。UTG+1 跟輸還有 35bb，LJ 剩 20bb，HJ 卻只剩 10bb，和桌上最短的 SB 一樣。這三個位置對 BB 的風險溢價分別約 1.5%、2.2% 和 3.6%。',
      '再看 BB 推的牌。扣掉開池者的 ATo，對 UTG+1，BB 用來推的 ATo 和 KQo 合計還有約十二組。對 HJ 卻幾乎沒有這兩手，22 到 44 反而從約七組增加到十六組。平均勝率很接近，對手手裡的牌和我們輸掉後的碼量卻完全不一樣。',
      '再看跟注比棄牌多賺多少。UTG+1 是 −0.00009 GTOW EV，LJ 是 +0.00005，兩手都幾乎打平。82% 和 20% 可能受收斂誤差影響，不需要硬背。值得先記的是 HJ 拿 ATo 跟注會少約 0.25，這裡棄牌的理由明確得多。',
    ],range:range('固定 BB 推 15bb，換開池者的位置和碼量',['UTG+1','LJ','HJ'].map(p=>'fu-11601-'+p+'-BB-R15'),['UTG+1 50bb','LJ 35bb','HJ 25bb'],'ATo')},
    {title:'打 Chip EV，反而是 HJ 最想拿 ATo 跟注',paragraphs:[
      '位置、碼量和開池尺寸都不變。打 Chip EV，UTG+1、LJ、HJ 面對 15bb 都會跟注大約一半的開池範圍。只看 ATo，UTG+1 每次棄牌，LJ 約 62% 跟注，HJ 每次都跟。跟注比棄牌分別少約 0.20bb、多不到 0.01bb、多約 1.20bb。三個位置只有 LJ 接近打平。',
      '先看 BB 拿 A7o。遇到 UTG+1 開池，幾乎都平跟。遇到 LJ，約一半會推 15bb。遇到 HJ，幾乎每次都推。扣掉 HJ 的 ATo，還有九組 A7o 會全下。兩家都中一對 A，這些就是 T 踢腳能贏的牌。',
    ],range:range('Chip EV，BB 推 15bb，三個開池者拿 ATo 怎麼打？',chipJam,['UTG+1 50bb','LJ 35bb','HJ 25bb'],'ATo'),
      comparison:comparison('面對不同位置開池，BB 拿 A7o 有多常直接推？',['行動',...middle],()=>[
        ['BB 整體全下',middle.map(p=>share('s17636-BB-'+p,'jam')),'jam'],
        ['BB 拿 A7o 推',middle.map(p=>share('s17636-BB-'+p,'jam','A7o')),'jam'],
        ['ATo 跟注',chipJam.map(id=>share(id,'call','ATo')),'call']],
        '每一欄都是該位置開到 2bb，其他人棄牌到大盲。最後一列回到開池者面對 15bb 的決定。',{after:1})},
    {title:'越接近錢圈，BB 還會推這九組牌嗎？',paragraphs:[
      '固定 HJ 開到 2bb。剩 152 人時，BB 拿 A7o 有約 94% 直接棄牌，其餘加到 5bb，沒有一組推 15bb。把 A2o 到 A9o 一起算，扣掉 HJ 手上的 ATo，打 Chip EV 還有約十四組會推，這時已經一組都沒有。',
      'HJ 的 ATo 對 BB 全下範圍的估計勝率從 44.2% 降到 42.1%，又要考慮跟輸只剩 10bb。兩個理由都讓跟注變差。回到實戰，比起記住後位開池就該跟得更寬，先看大盲還願不願意推那些踢腳比你小的 Ax。',
    ],range:range('HJ 開到 2bb，BB 15bb 拿 A7o 怎麼打？',['s17636-BB-HJ','t11601-BB-HJ'],['Chip EV','剩 152 人'],'A7o')},
    {title:'BB 能不能利用這個差距？看 KTo',paragraphs:[
      '往前到剩 160 人，BB 拿 KTo 面對 UTG+1 不推，面對 LJ 約 8% 推，面對 HJ 卻約 87% 推。估計三個開池者面對這一推約有 32%、31%、30% 跟注，最高和最低只差約 2%。',
      '這手牌本來還能補 1bb 看翻牌，推多推少要把平跟價值和被跟注後的勝率一起考慮。看到 HJ 的 ATo 不能跟，不能直接假設 BB 所有高張都能放心推。實戰先找會受影響的邊界，再沿著同一排往兩邊確認。',
    ],range:range('剩 160 人，換 BB 拿 KTo',['UTG+1','LJ','HJ'].map(p=>'t11588-BB-'+p),['UTG+1 開','LJ 開','HJ 開'],'KTo')},
    {title:'BB 只加到 5bb，HJ 拿 KK 和 T9s 怎麼選？',paragraphs:[
      '剩 250 人，HJ 拿 KK 每次加到 15bb，T9s 幾乎從不加注。剩 152 人，KK 卻幾乎每次平跟，T9s 反而每次加到 15bb。',
      '先看大盲的 QQ 和 AQs。剩 250 人，兩手各有約 54% 和 70% 先加到 5bb。剩 152 人，QQ 每次直接推 15bb，AQs 也有約 98% 直接推。大盲願意跟 KK 打光的牌，很多在上一步就已經推了。',
    ],range:range('固定 HJ 25bb，BB 都加到 5bb',['fu-9572-HJ-BB-R5','fu-11601-HJ-BB-R5'],['剩 250 人','剩 152 人'],'T9s')},
    {title:'少了六組比 KK 弱的牌，AA 還剩幾組？',paragraphs:[
      '兩次都是六組。大盲拿 AA 每次都先加到 5bb，遇到 15bb 再跟注。扣掉 HJ 手上的兩張 K，剩 250 人時，BB 會跟的牌合計約 18.5 組，AA 占三分之一。剩 152 人，只剩 7.2 組，光是 AA 就占了八成多。',
      '所以 HJ 的 KK 一旦被跟注，估計勝率就從約 54% 掉到 26%。剩 250 人，加到 15bb 比平跟多約 0.021 獎金 EV。剩 152 人，反而是平跟多約 0.026。只跟到 5bb，還能讓原本會棄牌的弱 Ax 留到翻後。',
      '換成 T9s，現在就讓 A5o、A9o 棄牌反而是好事。扣掉 T9s，BB 面對 15bb 約有 53% 棄牌。反過來，BB 一開始就推 15bb，HJ 的 T9s 每次都棄牌。這兩種情況最後都可能打到 15bb，差在誰還有機會讓對手棄牌。',
    ],range:range('HJ 加到 15bb，BB 哪些牌會跟？',afterHJ,['剩 250 人','剩 152 人'],'AA'),
      comparison:callGroups('HJ 拿 KK，BB 能跟注的牌還有幾組？','KK','階段',
        [['250 人',afterHJ[0]],['152 人',afterHJ[1]]],[['AA',['AA']],['QQ、AQs',['QQ','AQs']]],
        '只算 BB 先加到 5bb 再跟到 15bb 的部分。已扣掉兩張 K，最後一欄也包含其他會跟注的牌。',1)},
    {title:'最後換到 BB，先加注的牌裡有哪些能跟注全下？',explains:['field-return-seven-fold'],paragraphs:[
      '剩 152 人，BB 對 HJ 加到 5bb，真的遇到 HJ 推回 15bb，只跟約 45%。AJs 對 HJ 的估計勝率約 54%，每次跟，ATo 卻棄牌。別忘了先看上一個動作。四組 AJs 約有 1.09 組先加到 5bb，四組 AKs 卻只剩約 0.05 組，因為 AKs 幾乎都在第一步直接推了。同一手 ATo 對 LJ 推回來，還有約 99% 跟注，跟比棄只多約 0.02 GTOW EV。',
      '再往前看 UTG+1，BB 的 A7o 走這條線，估計攤牌勝率從剩 250 人的 35% 提高到 152 人的 45%，最後仍然棄牌。拿它做 3bet 可以讓開池者棄牌，遇到對手願意打光，最後 10bb 值不值得投入還要重新判斷。',
    ],range:range('BB 加到 5bb 再面對全下，AJs 和 ATo 的邊界',['fu-11601-LJ-BB-R5-R15','fu-11601-HJ-BB-R5-R15'],['LJ 推','HJ 推'],'ATo')},
  ],
  rule:'同樣能蓋住短碼，先把跟輸後的碼量算出來。還有 35bb 和只剩 10bb 的玩家，面對相同價格、近似勝率，可能需要不同的跟注標準。還能再推時，才另外算讓對手棄牌的價值。',
});

export const shortResponses=[early,mid,over,almost,isolation];
