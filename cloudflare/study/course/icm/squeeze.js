import {evidence,lesson,range} from './comparison.js';

const unit='core-icm-squeeze';
const three=['cold-11564-sq-SB','ai30-SB-sq','cold-11601-sq-SB'];
const react=lesson(unit,'core-bubble-middle-pairs',['core-bubble-sevens','third-cover-king-jack'],three[0],'4s4d',{
  title:'CO 開、BTN 跟，SB 30bb 多推，為什麼只剩 10bb 反而少推？',
  intro:'千人賽剩 152 人，CO 開到 2bb，BTN 跟注。SB 原本面對 4.5bb 的底池，現在有 6.5bb 可以爭。多了 2bb 當然有吸引力，但也多了一個可能跟注全下的人。這兩件事誰影響比較大，換三種碼量就能看出來。',
  sections:[
    {title:'先固定全桌 30bb，只換 BTN 的決定',paragraphs:[
      'BTN 棄牌，SB 面對 CO 最小加注，幾乎沒有直接全下。BTN 平跟，SB 卻有約 8.6% 直接推 30bb。這兩家跟輸都會出局。已經有 6.5bb 在底池裡，SB 可以讓 CO 和 BTN 同時放棄手裡還有勝率的牌。',
      '只看 Chip EV，BTN 棄牌和跟注，SB 的全下率約為 7.3% 和 11.2%。兩個階段都是 BTN 平跟以後，SB 更常全下。泡沫期特別的是，原本面對一家幾乎都不推，現在多了一家反而能保留一段很明確的全下範圍。',
    ],range:range('全桌 30bb，固定 CO 開到 2bb，SB 看見 BTN 棄牌或平跟',['cold-11564-CO-SB',three[0]],['BTN 棄牌','BTN 平跟'],'44')},
    {title:'沿著口袋對看，44 和 JJ 都想推，99 卻跟',explains:['core-bubble-middle-pairs'],paragraphs:[
      '44 約八成推，55 約四分之三，66 約四成。到 77 幾乎都跟，99 每次平跟，JJ 又幾乎每次推。回頭看 BTN，66 到 99 幾乎每次都跟 CO 的開池。這一整段都領先 44，99 卻能壓制其中的 66 到 88。SB 拿 44 希望打掉的牌，換成 99 反而很想留在底池。',
      '看全下比平跟的獎金 EV。44 推多約 0.023，66 幾乎一樣，99 推少約 0.106。換成 JJ，推反而多約 0.28 GTOW EV。前面的小對子想讓對手棄牌，後面的強對子被跟注也有較多價值。兩者中間保留一段牌去看翻牌。',
    ],chart:evidence('core-bubble-middle-pairs',3,'SB 遇到一開一跟，各種口袋對直接推比平跟多多少？',
      '單位為 GTOW EV。先看 44、99、JJ 三手，再把 66 和 77 放回兩個交界。')},
    {title:'SB 36bb 蓋住兩家，KJs 和 KQo 開始分開',paragraphs:[
      '換 CO 24bb、BTN 32bb、SB 36bb、BB 34bb。BTN 原本只有約 2.4% 平跟。SB 拿 KJs，對 CO 願意跟注全下的範圍估計有約 33% 勝率，對 BTN 約 42%。KQo 分別只有約 29% 和 35%。',
      'KJs 遇到更強的 K 或 A 高，還能靠兩張底牌一起做成同花。這桌 KJs 每次加到 34bb，比平跟多約 0.11 GTOW EV。KQo 反而約 83% 加到 7bb，推比平跟少約 0.04。再看 99，從上桌每次跟變成約 98% 加到 7bb，碼量優勢讓 SB 多了一個有吸引力的選項。',
    ],range:range('CO 開、BTN 跟，三桌比較 SB 的 99 和 KJs',three,['全桌 30bb','SB 36bb','SB 10bb'],'99')},
    {title:'兩人都先放了 2bb，還要補多少？',paragraphs:[
      'SB 加到 34bb，BB 棄牌。CO 還要補 22bb，後面有 BTN 沒行動。CO 拿 AQo 約 39% 跟。如果 CO 也棄牌，輪到 BTN，AQo 卻只剩約 8% 跟。',
      'BTN 要補 30bb。而且面對 CO 開池時，BTN 拿 AQo 原本就只有約 20% 平跟。要算這條路有幾組 AQo 會跟到底，先用十二組乘上這兩成，再乘 8%，結果連四分之一組都不到。',
    ],range:range('BB 已棄牌，CO 先決定，CO 也棄牌才看 BTN 的單挑回應',['ai30-CO-sq-jam','ai30-BTN-sq-jam'],['CO 補 22bb','BTN 補 30bb'],'AQo')},
    {title:'SB 剩 10bb，BTN 多跟一次的威脅大過多出的 2bb',paragraphs:[
      '最後一桌，CO 40bb、BTN 20bb、SB 10bb、BB 15bb。SB 全下率從 BTN 棄牌時約 17% 降到平跟時約 10%。這時三家都能淘汰 SB。BTN 平跟只有約 1.7%，還願意先跟 2bb 的牌值得特別注意。',
      'BTN 棄牌時，SB 拿 44 到 77 都推。BTN 跟，66 幾乎每次棄，77 才推。只對 BTN 願意跟注全下的牌，66 估計約有 30% 勝率，77 卻有約 43%。',
    ],range:range('SB 10bb 遇到同一個 CO 開池，先看 66 和 77',['cold-11601-CO-SB',three[2]],['BTN 棄牌','BTN 平跟'],'66')},
    {title:'同樣是小對子，為什麼差一個點數就差這麼多？',paragraphs:[
      '看 BTN 的 77。面對 2bb 有約 45% 平跟，在 BB 和 CO 都棄牌後每次跟注 10bb。SB 拿 66，對面約有 6 × 45% 也就是 2.7 組 77 壓著自己。SB 拿 77，剩下兩張 7 只能湊一組，乘回去只剩 0.45 組，碰到也多半平分底池。',
      '這才是實戰值得確認的地方。對手拿 77 到底會先平跟，還是面對開池就推？如果他很少跟進來，這個阻擋效應就弱了。接著還得查他會不會拿 AA、KK 平跟等人加注。',
    ],range:range('BTN 20bb 的 77，先看平跟，再看 SB 推 10bb 的回應',['cold-11601-CO-BTN','cold-11601-sq-BTN'],['CO 開到 2bb','只剩 SB 全下'],'77')},
  ],
  rule:'看到一開一跟，先確認誰有能力讓誰出局。對手都得用全部籌碼跟注時，弱口袋對能靠全下打掉活牌。自己最短時，先查平跟者還能拿哪些牌跟你的全下，再判斷多出來的底池值不值得爭。',
});

const changing=['cold-11617-UTG-SB','ai30-SB','cold-11617-BTN-SB'];
const answer=lesson(unit,'third-cover-ace-ten',['approach-near-early-small','field-defence-nine-seat','third-cover-overlap','third-eighteen-cover','third-stage-flats','third-stage-reshove'],changing[1],'AsTd',{
  title:'SB 36bb，面對 UTG、CO、BTN 開池，ATo 為什麼分別想棄、加、跟？',
  intro:'千人賽剩 152 人，再淘汰兩人就進錢圈。BB 34bb，SB 36bb，前面一位玩家開到 2bb。SB 蓋住全桌大部分玩家，ATo 面對 UTG 卻多數棄牌，面對 CO 幾乎每次 3bet，面對 BTN 每次平跟。開池位置越晚，SB 越想保留哪些牌一起看翻牌？',
  sections:[
    {title:'先看對手開了多少比 AT 小的 A',paragraphs:[
      'UTG 22bb 開池，ATo 約 64% 棄牌。CO 24bb 開，ATo 幾乎每次加到 5bb。BTN 32bb 開，ATo 每次只跟。先把手上的 A 和 T 扣掉，CO 開池裡 A2 到 A9 約三十組，AJ 到 AK 有三十六組。',
      '換 BTN，AJ 到 AK 還是三十六組，較小的 A 卻增加到約八十四組。SB 平跟，只要 BB 沒有再加注，就能讓這些弱 A 留到翻後。兩邊都中一對 A 時，ATo 遇到更小踢腳的機會也就多了。',
      '把 ATo 換成 AJo，對 CO 就有約 64% 平跟。多了 AT 這一批會被自己壓制的牌，平跟和加到 5bb 的 GTOW EV 只差約 0.00008。ATo 幾乎每次加注，不代表踢腳更好的 A 都得跟著加。',
      '往前看剩 160 人時的同一桌，AJo 對 UTG 每次加到 5bb，對 CO 卻幾乎都跟。扣掉自己的 A 和 J，CO 會開 36 組 ATo、A9o、KJo 和 QJo。SB 加到 5bb，BB 棄牌，CO 會放棄其中約 34 組。換成 UTG 開，這四手加起來連一組都不到，平跟能留下的弱牌少得多。',
    ],range:range('SB 固定 36bb，換三個開池位置，觀察 ATo',changing,['UTG 22bb','CO 24bb','BTN 32bb'],'ATo'),
      chart:evidence('third-cover-ace-ten',1,'扣掉 ATo，兩個開池範圍裡有多少較弱和較強的 A？',
        '只比較 A2 到 A9 和 AJ 到 AK。每一組都依原本的開池頻率加權。',1)},
    {title:'如果改用 ATo 3bet，會少掉多少弱 A？',paragraphs:[
      '固定剩 152 人，假設 BB 棄牌。SB 對 BTN 加到 7bb，剛才那 84 組弱 A 裡，約 66 組棄牌，只有約 10 組平跟，其餘會再加注。這裡的 66 組，正是 ATo 原本希望留下來一起看翻牌的牌。',
      '對 CO 改加到 5bb，約 30 組弱 A 裡面有 22 組棄牌，平跟約四組。這次放棄的機會少了很多。同時 CO 的 KJo 全部棄牌，QJo 也有約 11 組棄牌，讓這些有兩張活牌的組合沒機會在翻牌反超 ATo。',
      '兩個位置面對的尺寸、有效籌碼都不同。要把這個判斷帶到別桌，可以先看加注會讓多少被你壓制的牌棄牌，再看它還能打掉哪些牌，決定放棄平跟值不值得。',
    ],range:range('BB 棄牌後，CO 和 BTN 拿 A9o 怎麼回應？',['cold-11617-CO-back','cold-11617-BTN-back'],['CO 面對 5bb','BTN 面對 7bb'],'A9o')},
    {title:'兩邊都推約 8%，不表示推的是同一批牌',explains:['third-cover-overlap'],paragraphs:[
      '把同一桌換回 Chip EV。SB 對 CO 直接推約 8.2%，對 BTN 也約 8.2%。把兩個範圍放在一起，大約八十組重疊，兩邊各有約二十八到二十九組的差異，包含同一手牌在兩邊不同的全下頻率。',
      '即使有效籌碼一個是 24bb、一個是 32bb，頻率仍然可能接近。面對 CO，SB 的 KJs 約 97% 推，ATo 約 36% 推。換 BTN，KJs 只剩 23%，ATo 卻增加到約 86%。開池範圍不同，CO 和 BTN 也分別要補 22bb 和 30bb 才能跟到底。',
      '99 和 TT 也可以一起比較。對 CO，99 推比加到 6.5bb 多賺約 0.05bb，對 BTN 兩者幾乎打平。拿 TT 對 BTN 改成推，卻要少賺約 0.25bb。要簡化的話，先把 TT 對 BTN 留在較小的 3bet 尺寸。',
    ],chart:evidence('third-cover-overlap',1,'Chip EV 下，SB 對 CO 和 BTN 全下的組合有多少重疊？',
      '同一手取兩個位置較小的全下權重算重疊，剩下的部分分別歸到兩邊。')},
    {title:'KQs 在剩 18% 特別常推，前後兩個階段卻不一樣',paragraphs:[
      '固定 CO 24bb 開池。剩 250 人，SB 拿 KQs 約 94% 加到 6.5bb。剩 180 人，幾乎每次直接加到 34bb。再到剩 160 人，約 89% 只平跟，約 11% 推。三個階段同一手牌，最常用的行動換了兩次。',
      '34bb 的尺寸是為了連 BB 也必須面對全下。BB 棄牌，CO 最多只跟到 24bb。如果 SB 只加到 5bb 或 6.5bb，BB 還能再加注。要是 BB 棄牌，就輪到 CO 決定要不要推回 24bb。這裡不能只用一條「越靠近泡沫越常推」解釋。',
    ],range:range('CO 24bb 開池，SB 的 KQs 先加注、再全下、最後平跟',['cold-9765-CO-SB','od-10246-CO-SB','cold-11623-CO-SB'],['250 人','180 人','160 人'],'KQs')},
    {title:'小盲也要防著更深的 HJ。A9o 開始平跟，A8o 呢？',paragraphs:[
      '同一桌還有 38bb 的 HJ，這次小盲打光輸了就會出局。HJ 開到 2bb，SB 的平跟率從剩 180 人時的 13.6% 增到剩 160 人的 17.9%。A9o 原本約 55% 棄牌，其餘加到 7bb，現在卻有約 64% 平跟。',
      'HJ 開池從約 32% 增至 35%。扣掉 A9o，HJ 多開了約 36 組牌，裡面只有約六組是 A2 到 A8。單靠多了幾手較弱的 A，還不足以解釋為什麼小盲更常平跟。這一桌加注也從 7bb 變成 8bb，平跟依然只要補 1.5bb。',
      '直接比較平跟和棄牌，A9o 從少約 0.003 變成多約 0.007 獎金 EV。A8o 在兩個階段平跟都少了至少 0.013。實戰看到平跟範圍變寬，先拿下一手踢腳試一次，才知道要調整到哪裡。',
    ],range:range('HJ 38bb 開到 2bb，小盲 36bb 的不同花 A',['od-10246-HJ-SB','od-11623-HJ-SB'],['剩 180 人','剩 160 人'],'A9o')},
    {title:'換回全桌 30bb，拿 KQs 和 A3s 分別試一次',paragraphs:[
      'BTN 最小加注，SB 的平跟從剩 250 人約 3% 增到 152 人約 11%。KQs 從約九成直接推改成每次跟，QTs 也從幾乎全推變成幾乎全跟。把對手較差的 K、Q 留在底池，兩邊都中頂對時就有機會拿價值。',
      'A3s 走的方向相反。剩 250 人，SB 約 97% 加到 6bb，只有約 3% 直接推。剩 152 人，改成每次直接推。A3s 就算中頂對，遇到 A4 到 A9 仍會被壓制。讓這些牌在翻前棄牌，對 A3s 更有吸引力。',
    ],range:range('全桌 30bb，BTN 開池時 SB 的 KQs 和 A3s',['cold-9648-BTN-SB','cold-11564-BTN-SB'],['剩 250 人','剩 152 人'],'KQs')},
    {title:'同樣拿 A3s，換成 BB 面對兩家加注',paragraphs:[
      'BTN 開到 2bb，SB 加到 6bb。剩 250 人 BB 拿 A3s 每次都棄，剩 152 人幾乎每次推。這次手上的 A 可以同時減少兩邊的強 A 組合。',
      '換成 ATo，一樣擋住 AA，剩 152 人卻幾乎每次棄牌。推比棄少約 0.18 GTOW EV。碰到 QQ 以上或 AK，T 踢腳壓制不了這些牌，A3s 還有同花和小順的機會。對手願意打光的牌換了，踢腳好一點就未必有用。',
    ],range:range('BB 面對 BTN 開池與 SB 的 3bet，切換 A3s 和 ATo',['cold-9648-BTN-BB','cold-11564-BTN-BB'],['剩 250 人','剩 152 人'],'A3s')},
  ],
  rule:'對手換到後位，多出來的牌先按踢腳分組。自己能壓制很多同點數的弱牌，平跟更容易拿價值。踢腳常落後，又能擋住強牌，才更需要靠加注讓對手棄牌。',
});

const even=lesson(unit,'return-even-fives',['@return-even-fives','third-eighteen-split','third-eighteen-jacks'],'cold-9648-CO-back','5s5d',{
  title:'同樣全桌 30bb，換誰先推，55、AJo 和 99 的用途都會改變',
  intro:'千人賽，CO 開到 2bb，SB 加到 6bb，BB 棄牌。剩 250 人，CO 拿 55 約三分之二直接推。換成 SB 一開始就推，CO 的 55 卻每次棄牌。兩條線最後都是 30bb，差別要從哪些牌還有機會棄牌看起。',
  sections:[
    {title:'遇到 6bb 可以打掉兩張高牌，遇到全下就不行',paragraphs:[
      'SB 只加到 6bb，底池已經有 10bb。55 推回去，可以讓 KQo、ATo 和部分 AJo 棄牌。這些牌沒配對，卻常有兩張比 5 大的活牌。直接收下底池，等於不再給它們反超的機會。',
      'SB 如果直接推，55 對這段牌的估計勝率從 Chip EV 約 47% 提高到剩 250 人約 52%，跟注卻從約 64% 降到零。棄牌可以保留 28bb。跟輸就出局，還失去了讓對手棄牌的機會。換回只加到 6bb，55 雖然常常推，但推跟平跟的 GTOW EV 只差約 0.0004。實戰更重要的是分清楚何時還能讓對手棄牌。',
    ],range:range('固定 CO 30bb，SB 給兩種加注',['cold-9648-CO-back','cold-9648-CO-jam-back'],['加到 6bb','推 30bb'],'55')},
    {title:'AJs 和 KJs 想留下來的牌不同',paragraphs:[
      '剩 180 人，SB 還是加到 6bb。CO 拿 AJs 對這一整段牌估計有約 57% 勝率，KJs 約 44%。一旦推回去、只看 SB 會跟注全下的牌，兩手卻都剩三成左右。',
      'KJs 這次約 99% 推，AJs 每次都跟，保留 SB 的弱 A、弱 J。換到剩 152 人，SB 用 7bb，KJs 又有九成以上改成平跟。對手的加注組成、遇到全下仍然跟的牌和位置優勢要一起考慮。',
    ],range:range('CO 面對 SB 的 3bet，從 AJs 換到 KJs',['cold-9648-CO-back','cold-10237-CO-back','cold-11564-CO-back'],['250 人','180 人','152 人'],'KJs')},
    {title:'換 SB 拿 AJo，加到 6bb 能向誰拿價值？',paragraphs:[
      '剩 152 人，BTN 開到 2bb，SB 的 AJo 約 87% 加到 6bb。BB 棄牌，扣掉手上的 A 和 J，BTN 平跟的牌有九組 ATo、約五組 KJo、六組 QJo。翻牌兩家都中一對 A，SB 領先 ATo。兩家都中一對 J，SB 領先 KJo 和 QJo。對上 BTN 整段平跟範圍，AJo 約有 56% 勝率。',
      '換 UTG 開到 2bb，SB 加到 7bb，BB 棄牌。這三手牌只要有開池，遇到 7bb 都會棄牌。對手開池位置不同，SB 給的價格也不同，原本希望能跟注的牌，這次一組都沒留下來。',
    ],range:range('SB 3bet，BB 棄牌，換開池者拿 ATo',['cold-11564-BTN-back','cold-11564-UTG-back'],['BTN 面對 6bb','UTG 面對 7bb'],'ATo')},
    {title:'AJo 對 BTN 全下還有五成多勝率，能跟嗎？',paragraphs:[
      '回到 BTN 開池、SB 加到 6bb。BTN 推到 30bb，AJo 對這段牌估計還有約 52.6% 勝率。補 24bb 爭 62bb，籌碼打平只需要約 38.7%。只算籌碼，這個跟注很划算。',
      '但棄牌還有 24bb，跟輸就出局。這桌 SB 對 BTN 的風險溢價約 13.9%，可以用來理解出局有多傷。這是兩人翻前打光的參考值，不能直接加在已經放了 6bb 的跟注門檻上。看實際決策，AJo 只跟約 19%，跟注比棄牌少約 0.0045 獎金 EV，已經很接近打平。',
      '換成 UTG 開池、SB 先加到 7bb，UTG 再推。UTG 的 AKo 每次都推，SB 拿 AKo 碰到這批牌大多會平分底池，拿 AQo 就被壓制了。這也是 SB 的 AKo 每次都跟、AQo 卻全部棄牌的原因之一。',
    ],range:range('同樣剩 152 人，SB 先加注再遇到全下',['cold-11564-UTG-catch','cold-11564-BTN-catch'],['UTG 推','BTN 推'],'AJo')},
    {title:'SB 直接推，BTN 的 99 又能跟了',explains:['return-even-nines'],paragraphs:[
      'SB 對 BTN 直接推，BB 已棄牌，BTN 的 99 約 96% 跟。這次是最後一個決定。換成 BB 還要先決定是否跟 SB 打光，拿 99 的跟注率只約 20%。因為 BTN 還可能一起跟，BB 必須再承擔打三人底池的風險。',
      '價格也不同。BTN 補 28bb 爭 62bb，BB 即使最後等到 BTN 棄牌，也要補 29bb 爭 63bb。BB 的 99 跟注和棄牌差不到 0.002 GTOW EV。換 TT，跟注多約 0.40，就每次都跟。不能只因為後面還有人，就把這兩手一起棄掉。',
    ],chart:evidence('return-even-nines',0,'BTN 開池、SB 直接全下，BB 和 BTN 拿 99 分別有多常跟？',
      'BTN 的數字只算 BB 已棄牌。BB 做決定時，還不知道 BTN 是否會跟注。')},
    {title:'開池者換成 UTG，拿 AKo 更常平分有什麼好處？',paragraphs:[
      '剩 180 人，UTG 開到 2bb，小盲直接推 30bb，大盲棄牌。UTG 拿 QQ 對小盲的全下範圍估計約有 58% equity，AKo 只有約 51%。可是 QQ 只跟約 34%，AKo 卻每次都跟。',
      '扣掉 UTG 的 AKo，小盲全下的牌裡約有 4.72 組 AKo，其他牌合起來只有約 0.81 組。兩家都拿 AKo，公共牌沒有四張以上同花就一定平分。平分能拿回 31bb，比棄牌剩下的 28bb 還多，也不用承擔出局的風險。換 QQ 對 AKo，雖然勝率高一些，卻更常出現一個人拿走整池、另一個人出局的結果。',
      '這條全下很少出現，QQ 跟注比棄牌少約 0.135 GTOW EV，頻率可能受收斂誤差影響。值得記住的是遇到很窄的全下範圍時，先看自己有多常和對手拿到相同的牌。'
    ],range:range('剩 180 人，小盲面對 UTG 開池，再看 UTG 會拿什麼跟注全下',['od-10237-UTG-SB','cold-10237-UTG-jam-back'],['小盲防守','UTG 對全下'],'AKo',1)},
  ],
  rule:'遇到再加注，先看還有誰能棄牌。能打掉兩張活牌，小對子可以主動推。能被較弱踢腳平跟，強 A 可以加注拿價值。真的要跟注全下，重新看對手願意打光的範圍和後面還有誰。',
});

export const squeeze=[react,answer,even];
