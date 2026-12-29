import {evidence,rates} from './figures.js';

const unit='core-pko';
const events=['一般賽','PKO'];
const buttons=['t3295-BTN','k3226-BTN'];
const blinds=['t3295-BB-BTN','k3226-BB-BTN'];
const raises=['t3295-BTN-BB3','k3226-BTN-BB3'];
const pushes=['t3295-BTN-BB3-jam','k3226-BTN-BB3-jam'];
const seats=['LJ','HJ','CO','BTN'];
const confront=seats.map(p=>'k3226-BB-'+p);

export const twentyOpen={
  nodeIds:['k3226-BTN'],focus:'33',holding:'3s3d',
  id:'ko-equal-small',unit,sources:['compact-field-open-push'],
  title:'對稱碼量 20bb，BTN 不再 open jam，還能多開哪些牌？',
  intro:'200 人剩 33 人，全桌從 30bb 降到 20bb。棄牌到 BTN，你拿 33 或 KTs。這兩手在一般賽幾乎都直接推，PKO 卻改成開到 2bb。這些手牌有沒有因此打得比較保守？把 BB 接下來的回應也放進來，會看到另一個結果。',
  sections:[
    {title:'先加總兩種開池尺寸，再看各自分到哪些牌',paragraphs:[
      '一般賽裡，BTN 先開到 2bb 約 29.5%，直接推約 9.4%，合起來是 38.9%。PKO 只用 2bb，卻開到 41%。兩邊最小加注的頻率相差約 11.5%，總入池率卻只差約 2.1%。原本直接推的牌，很多改成開到 2bb。',
      '對照口袋對。PKO 拿 22 開到 2bb 比棄牌少約 0.021 獎金 EV，33 開了約八成六，EV 卻跟棄牌很接近。到 44，每次開到 2bb，已經比棄牌多約 0.04。這時直接推 20bb 仍比棄牌低了約 0.23。',
      '再看 KTs、KJs、AJo。這三手在一般賽都直接推，PKO 都改開到 2bb。它們中頂對有機會向較弱的牌拿價值，開到 2bb 也保留遇到不同 3bet 採取不同動作的空間。',
    ],range:{label:'剩 33 人，BTN 率先入池的兩種尺寸',ids:buttons,labels:events,hand:'KTs',after:0}},
    {title:'在一般賽，BB 會拿什麼牌跟注 20bb？',paragraphs:[
      '先看一般賽。棄牌到 CO，直接推 20bb 的頻率約 2.6%，BTN 則是 9.4%。CO 的 AQo 每次都推，AJo 卻不推。到了 BTN，AJo 和 KJs 都出現在這個尺寸。這對 BB 拿 AJs 有什麼影響？',
      '面對 AQo，AJs 單中一張 A 還是落後。對上 AJo，有機會平分底池，也有同花優勢。遇到 KJs，對手中 J，自己的踢腳還比較好。結果是 BB 的 AJs 面對 CO 全部棄牌，面對 BTN 每次都跟。',
      '換成 ATs，對 CO、BTN 都還是棄牌。要等到 SB 推了約三成，ATs 才每次跟。挑跟注下限時，別把 CO、BTN、SB 的 20bb 全下當成同一種範圍。',
    ],range:{label:'一般賽，BB 面對不同位置 open jam 20bb',ids:['CO','BTN','SB'].map(p=>'t3295-BB-'+p+'-jam'),labels:['CO','BTN','SB'],hand:'AJs',after:0},
    chart:evidence('compact-field-open-push',3,'一般賽，BB 拿 AJs 跟注 20bb 相對於棄牌的獎金 EV','比較的是其他人都已棄牌，輪到 BB 最後決定。三個對手都直接全下，推牌範圍卻不同。',1)},
    {title:'回到 PKO，BTN 開到 2bb，換成 BB 主動推',paragraphs:[
      '同樣是 BTN 開到 2bb，SB 棄牌，一般賽 BB 推約 7%，PKO 卻推到 14%。BB 拿 88 和 AJo，在一般賽都只跟，PKO 直接推。剛剛一般賽 BTN 的 open jam 讓 BB 只能決定要不要跟，現在輪到 BB 讓 BTN 做這個選擇。',
      '拆開這個決定。BTN 已經放了 2bb，要再補 18bb 才能爭 41.5bb，單看底池需要約 43.4% equity。兩人都有機會拿賞金，也都有出局風險。這個數字還沒算進 ICM 和賞金，不能拿來直接決定跟注。',
      'BTN 對 3bet jam 的跟注率，從一般賽的 19.3% 增到 PKO 的 27.6%。分母是已經開到 2bb 的牌，不能跟前面從所有手牌算的 41% 直接相比。',
    ],range:{label:'BTN 最小加注後，BB 的 20bb 全下範圍',ids:blinds,labels:events,hand:'88',after:0}},
    {title:'44 敢開池，為什麼不願意跟到 20bb？',paragraphs:[
      'BB 推的牌有 33、44，也有 55 到 TT。BTN 拿 44，對 33 有很大的優勢，對 55 以上卻常常只剩兩張 4 能幫上忙。拿 55，原本對 44 經常平分的那一段，變成自己大幅領先。對上 AJo 這類兩張高牌，44 和 55 的差別反而沒這麼大。',
      '只按 BB 原本的推牌範圍估算，44 約有 48.6% equity，55 約有 51.1%。兩手都超過前面算的 43.4%。但看原解，44 跟注比棄牌少 0.53 獎金 EV，55 才接近打平，66 跟注已經多約 0.53。',
      '再看開頭的兩手。33 遇到全下都棄牌，KTs 約七成跟注。兩手都可以先開到 2bb。遇到 BB 反推，33 可以放棄原本想便宜看翻牌的計畫，KTs 則有足夠的勝率考慮跟注全下。',
    ],range:{label:'PKO 的 BTN 開池以後，面對 BB 直接推 20bb',ids:[pushes[1]],labels:['BTN 回應'],hand:'55',after:0},
    chart:evidence('ko-equal-small',3,'PKO，BTN 拿三個相鄰的口袋對，跟注 BB 全下的頻率','原解中 55 跟注與棄牌相差約 0.001 獎金 EV。真正要分清楚的是 44 和 66。',1)},
  ],
  rule:'看到 open jam 變少，先看開到 2bb 以後，誰還會主動全下。這組 20bb 的 PKO，BTN 可以拿 33 開池後棄牌，66 開池後跟注，KTs 和 55 在跟棄之間。把開池成本和遇到全下還要再補的籌碼分開想。',
};

export const twentyDefence={
  nodeIds:['k3226-BB-HJ'],focus:'66',holding:'6s6d',
  id:'compact-field-thirds',unit,sources:['compact-field-ten-nine','ko-equal-king'],
  title:'大盲 20bb，哪些牌值得放棄平跟、直接推？',
  intro:'在 200 人剩 33 人的 PKO，八家各有 20bb。HJ 開到 2bb，一路棄到 BB。拿 33、44 都直接推，55 推一半，66 卻幾乎每次平跟。再往上，88、99 又都推。HJ 拿 44 有約 55% 開到 2bb。遇到這手牌，66 領先、33 落後，為什麼更常主動全下的卻是 33？',
  sections:[
    {title:'先算平跟替這手牌保留了多少價值',paragraphs:[
      'BB 只要補 1bb，就能打 5.5bb 的底池，翻牌後還有 18bb。拿 66，翻牌 8♠️5🔷2❤️，還贏著對手的 44、A5s 和沒中的兩張高牌。換成 33，在同一個翻牌面已經輸給 44 和 A5s。面對後續下注，兩手能跟到攤牌的機會不一樣。',
      '換成對手拿 KQo。只看兩家底牌，翻牌出現 K 或 Q 的機率約三分之一。33 和 66 都希望打掉兩張高牌。差別在於 66 只跟，遇到剛才的 8♠️5🔷2❤️ 還能贏 44。換成 8♠️7🔷2❤️，則連 55 也贏。',
      '看同一個動作的 EV。對 HJ，33 推比平跟多約 0.018 獎金 EV，55 幾乎相同，66 推卻少約 0.048。原來牌變大以後，平跟也跟著更有利。',
    ],range:{label:'對稱碼量 20bb，BB 面對不同位置的最小加注',ids:confront,labels:seats,hand:'66',after:0}},
    {title:'大盲推 20bb，打掉的 44 和 55 原本領先誰？',paragraphs:[
      'HJ 已經開到 2bb，現在得再補 18bb。回到 HJ 的回應圖，44、55、66、KQo 和 A5s 全部棄牌。77 約八成跟，88 以上每次跟。開到 2bb 的 44 約有 3.3 組，55 還有完整六組。',
      'BB 拿 33 推，能直接打掉這兩手比自己大的對子。拿 66 推，打掉的卻是兩手只剩兩張牌能中三條反超的較小對子。一旦被跟，最常看到的口袋對又從 77 往上。這就是為什麼比較 33 和 66 時，除了看能不能打掉 KQo，還要看平跟原本領先哪些牌。',
    ],range:{label:'開到 2bb，面對 BB 推 20bb，誰會拿小對子跟注？',ids:['course-pko-hj-bb-20','course-pko20-co-jam','k3226-BTN-BB3-jam'],labels:['HJ','CO','BTN'],hand:'44',after:0}},
    {title:'把開池的人往後移，先看 66 什麼時候開始推',paragraphs:[
      'LJ 開 2bb 的頻率約 23%，HJ 27%，CO 33%，BTN 41%。對上 LJ、HJ 的 2bb，BB 拿 66 幾乎都平跟。對 CO 約 87% 推，剩下加到 6bb。對 BTN 已經有約 97% 推。',
      '三個位置開到 2bb 以後，都有約 28% 的範圍會跟注全下。換成 BB 拿 66，值得比較的是哪一些牌會跟。CO 開池比較寬，KTo、QJo 都會棄牌，ATo 約 65% 跟注。這些牌都可能翻到比 66 大的對子。',
      '能不能向 55 拿價值？HJ 和 CO 都把 55 棄掉，直到 BTN 才有約七成會跟。對這手較小的口袋對，66 有明顯優勢。換成 BTN 同樣有約七成會跟的 KTs，66 只剩約 51% 的 equity。',
      '但不要順著這個方向把每一個小對子的全下頻率都提高。BB 拿 44 面對 HJ 是每次推，對 CO 反而只推約六成。這一手對 CO 推和平跟只差約 0.002，實戰先記 66 在這裡從平跟變成主動加注。',
    ],comparison:rates('BB 面對開到 2bb，直接推 20bb 的頻率',confront,seats,
      ['33','44','55','66','88','99'].map(h=>[h,'jam',h]),'對 HJ，55、66 留了不少平跟。到 BTN，這段口袋對直接推的頻率高很多。')},
    {title:'同花牌能看到便宜翻牌，為什麼 T9s 也推？',paragraphs:[
      '開池者是 CO。一般賽 CO 開到 2bb 約 23%，AQo 已經拿去直接全下。PKO 的 CO 開到 2bb 約 33%，AQo 留在這個尺寸。BB 面對的 2bb 既多了強牌，也多了不少邊緣牌。',
      '一般賽 BB 拿 T9s 只跟，推比跟少約 0.108 獎金 EV。PKO 幾乎每次推，卻只比跟多約 0.005。回頭看 CO 對全下的回應，KTo、QJo 都棄牌，AQo 則每次跟。T9s 能打掉壓制自己的 KTo，遇上 AQo，兩張底牌都有機會中對反超，還能做成順子或同花。',
      '往下移一格，98s 面對 CO 每次都跟，到 BTN 才有約 98% 推。往上看 KQs，對 CO 和 BTN 幾乎都是每次平跟。同樣兩張同花，拿來平跟的價值差很多。',
    ],range:{label:'比較 CO 和 BTN 開 2bb 的範圍',ids:['t3295-CO','k3226-CO',buttons[1]],labels:['一般 CO','PKO CO','PKO BTN'],hand:'AQo',after:0}},
    {title:'KQs 被跟時勝率較好，為什麼推的卻是 KQo？',explains:['ko-equal-king'],paragraphs:[
      '換成 BTN 開到 2bb。BB 拿 KQo 推約 86%，KQs 幾乎都跟。扣掉兩張底牌後，估計 BTN 面對這兩手全下都約 27% 到 28% 跟注。被跟注時，KQo 約有 38% equity，KQs 有 42%。單看這兩個數字，會很想選 KQs 推。',
      '但 KQs 平跟後有機會翻到同花聽牌，也能在 K high 或 Q high 的牌面向較弱的踢腳拿價值。KQo 沒有相同的同花潛力。再看 BTN 面對全下的範圍，QJo 棄牌，KTs 仍然會跟一部分。要留住較弱的 Qx，平跟也有好處。',
      '比較推和平跟，KQo 差不到 0.0001，KQs 推卻少約 0.014。兩種打法都有價值，KQo 的微小差距還可能來自收斂誤差。實戰優先避免把 KQs 也一起推。',
    ],range:{label:'PKO，BTN 開到 2bb 以後，哪些牌跟注 BB 全下？',ids:[pushes[1]],labels:['BTN 回應'],hand:'KTs',after:0},
    chart:evidence('ko-equal-king',2,'BB 直接推 20bb 相對平跟的獎金 EV','同樣面對 BTN 最小加注，負值代表平跟更好。KQo 接近零，最高頻動作與 EV 的微小差異可能來自收斂誤差。',1)},
  ],
  rule:'大盲只要補 1bb，平跟本身就有價值。挑全下手牌，除了看能打掉哪些牌、被跟注能贏多少，還要扣掉放棄平跟的代價。對 HJ 的 66、對 BTN 的 KQs，正好是應該多留意平跟的兩種牌。',
};

export const twentyReturn={
  nodeIds:['k3226-BTN-BB3'],focus:'A5s',holding:'As5s',
  id:'core-pko-wheel',unit,sources:['@ko-equal-return-kings'],
  title:'BTN 遇到 6bb 和 20bb，哪些牌能推回去，哪些牌只能跟？',
  intro:'200 人剩 33 人，對稱碼量 20bb 的 PKO。BTN 拿 A5s 開到 2bb，SB 棄牌。BB 推 20bb，A5s 全部棄牌。BB 改加到 6bb，A5s 卻有約 98% 會 4bet jam。同一手牌，最後都可能投入 20bb。差別出在誰還有一次棄牌的機會。',
  sections:[
    {title:'先認出 BB 用兩個尺寸各自在打什麼牌',explains:['core-pko-wheel'],paragraphs:[
      'BB 直接推約 14%，加到 6bb 約 7.7%。前者有 77、88、TT、ATo、AQo，也有 T9s 和 98s。後者有 JJ、QQ、KK、AA，另一邊卻找得到 A6o、J7o 和 Q4o。加到 6bb 的範圍兩端很明顯，呈現極化。',
      'BTN 拿 A5s 會擋住部分 AA 和 AK。面對 6bb 推回去，可以讓原本領先自己的 A6o 棄牌，也能讓 J7o 放棄兩張活牌。面對直接全下，這兩個好處都沒有，更常碰到的是踢腳更好的 Ax 和口袋對。',
      '20bb 時，BB 拿 A7o 有約 71% 會推。BTN 拿 A5s 被 A7o 壓制，A9s 卻反過來壓制它。對 BB 整段全下範圍，A5s 有約 46% equity，跟注比棄牌少約 0.57 獎金 EV。A9s 有約 51%，跟注多約 0.60。',
    ],range:{label:'BB 面對 BTN 最小加注，換碼量看兩種 3bet',ids:[blinds[1],'k3185-BB-BTN'],labels:['20bb','30bb'],hand:'TT',after:0},
    chart:evidence('core-pko-wheel',4,'BTN 開到 2bb，再跟注 BB 全下相對棄牌的獎金 EV','20bb 時 A9s 已能跟注。30bb 時遇到的推牌範圍更窄，A9s 也回到棄牌這一邊。',1)},
    {title:'BB 只加到 6bb，為什麼 KK 和 AA 都想平跟？',paragraphs:[
      '一般賽的 BB 加到 6bb 約 7.3%，和 PKO 很接近。BTN 的平跟率卻從約 7% 增到 32%。一般賽 KK 直接推，PKO 每次跟。A5s 想打掉的 A6o、J7o，剛好是大對子想讓對手帶去看翻牌的牌。',
      '拿 KK，對方原本六組 QQ、六組 JJ 都還在 6bb 的範圍裡。平跟要再補 4bb，翻牌底池 13.5bb，雙方只剩 14bb。這時不需要翻前再加注，翻後也很容易向較弱的對子拿到全部籌碼。',
      'QQ 卻約 93% 推。按 BB 加到 6bb 的牌估算，拿 KK 平跟，翻牌約兩成會有 A。拿 QQ，遇到 A 或 K 的機率接近四成。QQ 想早點打光很合理，但推和平跟只差約 0.0025。AA 平跟比推多約 1.00，這才是值得優先修正的差別。',
    ],range:{label:'對稱碼量 20bb，BTN 面對 BB 加到 6bb',ids:raises,labels:events,hand:'KK',after:0},
    comparison:rates('BTN 面對 6bb，選擇平跟的頻率',raises,events,
      ['AA','KK','QQ','77','ATs','99'].map(h=>[h,'C',h]),'77 和 ATs 也常平跟。它們需要的翻牌不同，不能把這整段看成大對子慢打。',1)},
    {title:'哪些牌跟到 6bb，哪些牌想主動推？',explains:['ko-equal-return-sevens','ko-equal-return-queen'],paragraphs:[
      'PKO 的 BTN 拿 77 約 97% 平跟，ATs 也幾乎每次都跟。對 BB 加到 6bb 的整個範圍，兩手約有 53% 到 54% equity。翻牌如果是 6、3、2，77 還是超對，ATs 只有 A high。換成 A、6、3，ATs 中頂對，77 反而很難向弱牌拿價值。',
      '拿 KQo，BTN 約三分之二跟、三分之一推。換成 KQs，近 95% 推。兩手都能擋掉部分 KK、QQ 和 AK，扣牌後估計對手都會棄掉約 59%。差別在被跟注時，KQo 約有 28% equity，KQs 接近 32%。',
      '再拿 KQo 跟一般賽比較。一般賽 BB 跟注全下的牌集中在 AA、KK、AK 和 AQs，被跟時 KQo 只有約 20% equity。PKO 還多了 JJ、AJs 等牌，遇到這些牌，中 K 或 Q 都可能反超。BB 更常跟注，KQo 被跟時的勝率反而提高。',
    ],chart:evidence('ko-equal-return-queen',6,'BTN 拿 KQo 或 KQs 推到 20bb，BB 會怎麼回應？','棄牌率已扣掉 BTN 的底牌，權益只對 BB 願意跟注全下的牌計算。最後兩列看 BTN 本身推的頻率。比較同花優勢時，別忘記 BTN 平跟要補 4bb，上一課 BB 面對開池只要補 1bb。',1)},
    {title:'BB 跟注全下的範圍裡，怎麼找得到 55，卻沒有 77？',paragraphs:[
      'BB 拿 77，面對第一次 2bb 就已經直接推。拿 55，約兩成二會先加到 6bb，六組裡平均只有 1.34 組會走到這裡。這些 55 遇到 BTN 推 20bb，每次都跟。圖上沒有 77，不能解讀為 77 棄牌。',
      'BB 補 14bb 去爭 41.5bb，單算底池需要 33.7% equity。按六家已棄牌的範圍估算，55 約有 47.7%，A6o 約有 35.9%，J7o 約有 32%。其中 A6o 的獨贏率約 31.0%，甚至比 J7o 的 31.6% 低，差在 A6o 還有接近 10% 平分。',
      '平分會拿回籌碼，卻不能淘汰 BTN。加上輸掉會出局，原解裡 A6o 跟注比棄牌少約 0.95 獎金 EV，J7o 少約 1.96，55 則多約 1.76。這也正是 BTN 拿 A5s 願意推回去的原因之一，BB 確實會放棄一部分踢腳更好的 Ax。',
    ],range:{label:'BB 加到 6bb 後，哪些牌會再跟 BTN 的 20bb 全下？',ids:['response-3226-king'],labels:['BB 回應'],hand:'55',after:0},
    chart:evidence('ko-equal-return-folds',1,'BB 跟注全下後，A6o、J7o 各能獨贏、平分幾次？','按六家已棄牌的手牌分布估算。A6o 平分較多，只有獨贏時才能拿到 BTN 的賞金。',1)},
    {title:'同一個判斷，換成 30bb 要改哪裡？',paragraphs:[
      '30bb 的 BB 只約 4.5% 直接推，卻有 13.6% 加到 7.5bb。BTN 開到 2bb 遇到 7.5bb，A5s 只剩約 0.15% 直接全下。',
      '20bb 時，BTN 從 2bb 推回去多投 18bb，去爭當下的 9.5bb。30bb 時要多投 28bb，底池只有 11bb。要靠對手棄牌直接獲利，後者需要對手棄得更多。被跟時也得重新看 7.5bb 裡有哪些牌願意打光。',
      '如果大盲直接推 30bb 呢？A9s 原本能壓制的 A7o 已經不推了。再看 66 到 88。A9s 對這三手都有兩張高牌，當中還有多少組會推？',
      '對上這 10.21 組 77 和 88，A9s 估計有 45.9% 權益，A5s 只有 34.2%。A9s 還是好得多。可是對上整個全下範圍，A9s 也只有 49.4%，跟注比棄牌少約 0.054 獎金 EV。換碼量時，先找原本想跟注的理由，再確認那些牌還會不會推。',
    ],range:{label:'BTN 已開到 2bb，面對 BB 不同尺寸的 3bet',ids:[raises[1],'k3185-BTN-BB3'],labels:['20bb 遇到 6bb','30bb 遇到 7.5bb'],hand:'A5s',after:0},
    comparison:rates('BTN 開到 2bb，大盲拿這手牌有多常直接推？',[blinds[1],'k3185-BB-BTN'],['20bb','30bb'],
      ['A7o','66','77','88'].map(h=>[h,'jam',h]),'每個口袋對有六組。30bb 時 66 不推了，剩下 77 和 88，合計 6 ×（71.07% ＋ 99.07%）約 10.21 組。',2)},
  ],
  rule:'先找 BB 哪些牌加到 6bb 之後還能棄牌。A5s 想打掉其中一部分，AA 卻想把它們留著。再把主動推和被動跟注分開，遇到直接全下，能不能讓對手棄牌這項優勢就完全消失了。',
};
