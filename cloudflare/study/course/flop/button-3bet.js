import {grid,exhibit,comboEV} from './evidence.js';

const lead='hj3-Jh9d7c',low='hj3-7d6c5c',middle='hj3-Th8d7c',high='hj3-KhTd5h';
const push={'J97 彩虹':lead+'-vs-RAI','765 兩梅花':low+'-vs-RAI'};
const counter={'J97 彩虹':lead+'-X-vs-R3p8','T87 彩虹':middle+'-X-vs-R3p8','KT5 兩紅心':high+'-X-vs-R3p8'};
const paired='three30-hj-btn-AhKhKd',pairedDeep='three50-hj-btn-AhKhKd';

export const h3={
  id:'priced-three-ahead',unit:'core-three-ip',sources:[
    'reraise-depth-wheel','@priced-three-first','@priced-three-pocket','@priced-three-deeper',
  ],
  title:'BTN 做 3bet，對手直接推或過牌再推，能拿 AK 跟嗎？',
  intro:'30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 J❤️9🔷7☘️，底池 15.1bb，各剩 23.7bb。拿 A♠️K♠️，碰到 HJ 直接全下接近打平。等到他過牌，先打 3.8bb 才被推，跟注明明便宜不少，這組 AK 怎麼又在邊界？',
  nodeIds:[lead+'-vs-RAI',lead,low],focus:'AKs',holding:'AsKs',
  sections:[
    {title:'還沒下注就遇到全下，先找 HJ 拿哪些一對推',paragraphs:[
      '跟 23.7bb，最後底池 62.5bb，需要約 37.9% equity。J97 上，HJ 有約 8% 先推。扣掉你手上的黑桃 AK，單是 AJo 和 KJo 就有四組多。換成 7🔷6☘️5☘️，這兩手幾乎都不推，換成約 1.43 組 44 和 0.83 組 33。',
      'A♠️K♠️ 面對這兩次全下，剛好都有約 38% equity。改拿 8♠️8☘️，J97 只有約 43%，765 卻有約 75%。你現在領先 44 和 33，還聽雙頭順。轉牌一張 4，33 補到 7 高順，88 卻剛好補到更大的 8 高順。',
    ],range:grid('HJ 翻牌先推，BTN 從 AKs 比到 88','88',push),
    chart:exhibit('priced-three-ahead',3,'固定 765，對手現在有一對。88 已經領先，AK 需要靠轉河牌改善。',1)},
    {title:'過牌之後，哪一段強牌留在平跟？',explains:['priced-three-ten-seats'],paragraphs:[
      '回到 J97。HJ 過牌，BTN 打 3.8bb，HJ 約 18% 推。沿著 99、JT 和 T8s 找。99 中了暗三條，幾乎每次只跟。T8s 做成最大順，也留在跟注。JT 有頂對加卡順，卻約八成直接推。',
      'JT 不希望看到 A、K、Q 讓對手超過自己，也不想等到轉牌 8 出現，拿一對的牌突然不願意再跟注。最大順跟注保留對手再下注的機會。換成 T❤️8🔷7☘️，一樣是 99，這次只有中間的口袋對加雙頭順，過牌遇到 3.8bb 超過一半直接推。',
      '同樣 30bb，J🔷5❤️3❤️ 面對 BTN 打 1.5bb，HJ 的 T❤️8❤️ 約 56% 加到 7.45bb。這手 T high 有機會打掉目前領先的兩張高牌。但別把這個打法直接套到 BTN。翻前兩家都能拿到這手同花隔張，走到翻牌，HJ 約 0.708 組，BTN 只有約 0.016 組。',
    ],range:grid('BTN 打四分之一池，換到 HJ 看過牌後的回應','99',counter),
    chart:exhibit('priced-three-already-in',1,'跟注和全下以外，還有加到 11.3 或 16.3bb 的選項。',1)},
    {title:'跟注門檻相差 6%，對手的牌也換了',explains:['priced-three-already-in'],paragraphs:[
      'BTN 先打過 3.8bb，現在只要補 19.9bb，最後底池還是 62.5bb。需要的 equity 降到 31.84%。A♠️K♠️ 對 J97 的過牌全下約有 31.82%，原本直接面對全下的 38% 不能照搬。',
      '換成 A❤️K❤️，J97 有後門花，約有 32.55%。在 T87，兩種 AK 的差距更明顯，約 31.54% 和 34.08%。用同一個全下的價格換算，跟注的差距接近 1.6bb。換花色時除了多了補花的機會，對方能拿來推的組合也跟著換了。',
    ],chart:exhibit('priced-three-already-in',4,'依 HJ 過牌全下的範圍計算。跟注價值等於 equity 乘上 62.5bb，再扣掉 19.9bb。',1)},
    {title:'換成 QQ，遇到過牌全下還要看最高張',paragraphs:[
      'J❤️8❤️8🔷，BTN 拿 Q♠️Q☘️ 打 3.8bb，遇到 HJ 跟注約有 69% equity，被推反而有 75%。換到 K❤️T🔷5❤️，被跟還有約 54%，被推卻只剩約 32%。頂對現在就贏你，還可能遇到帶卡順的同花聽牌。',
      '沿著 HJ 的範圍找。J88 這次 AJs 約四分之一會推，AA 幾乎不推。換到 KT5，KQo 和 AA 卻各有約四分之一和三分之一會推。QQ 能贏的頂對變成了輸給的頂對，還多碰到一批 AA。',
      '把 Q♠️ 換成 Q❤️，HJ 能推的雙紅心從約 4.89 組降到 4.20 組，但你也放回了 Q♠️。整體全下的組數反而略增。最後兩手 QQ 跟注分別約少賺 0.04bb 和多賺 0.10bb。真正的大差距出在 J88 和 KT5 之間。',
    ],range:grid('BTN 打 3.8bb，HJ 的哪幾手牌從平跟改成全下？','AA',{'J88 兩紅心':'hj3-Jh8h8d-X-vs-R3p8','KT5 兩紅心':high+'-X-vs-R3p8'}),
    chart:exhibit('priced-three-queens',1,'固定兩張黑 Q。對方跟注和推回來要分開看，尤其當超對變成第二對。',2)},
    {title:'領打還有後手，不能只用攤牌勝率決定',explains:['priced-three-lead-queen','priced-three-nines'],paragraphs:[
      'A❤️K❤️K🔷，HJ 先打四分之一池，Q♠️Q☘️ 約有 34% equity。打半池，反而增加到 39%。大注裡的 K 多了，但 A 少了，連 33 到 55 都從三組多增加到接近八組。QQ 對這批小對子已經領先。',
      '跟半池後兩家各剩 16.15bb。轉牌沒有補到 Q，再遇到全下，不能指望那些小對子都會繼續下注。QQ 跟 3.8bb 接近打平，跟 7.55bb 卻少賺約 0.29bb。50bb 同樣面對半池，跟注又回到接近打平。後面還有行動，就要看這一次跟注本身的 EV。',
      'HJ 只領打 1.5bb。K♠️7🔷2❤️，BTN 的 Q♠️Q☘️ 約 51% 加到 7.45bb，換成 K♠️7♠️2♠️ 卻只剩 8%。這手牌面對下注的 equity 從約 59% 升到 67%，現在可以先跟，第四張黑桃還能追過小同花。',
      '拿 KKK 上的黑色 99 再比一次。HJ 打 1.5bb，BTN 加到 7.45bb，HJ 對這批加注只剩約 38% equity。換成 HJ 過牌，BTN 拿黑色 99 打 3.8bb 被加到 11.3bb，反而有約 77%。HJ 加注的牌裡光 AJ 就約 7.83 組，JJ、QQ 和 AA 卻一組都沒有。',
    ],range:grid('AKK，從 QQ 看到 AQ。兩種尺寸與不同深度的回應','QQ',{'30bb ¼ 池':paired+'-vs-R3p8','30bb 半池':paired+'-vs-R7p55','50bb 半池':pairedDeep+'-vs-R8p15'}),
    chart:comboEV('Q♠️Q☘️ 跟注領打，相對棄牌的 EV',[
      ['30bb 跟 3.8',paired+'-vs-R3p8','QsQc','C','F'],['30bb 跟 7.55',paired+'-vs-R7p55','QsQc','C','F'],
      ['50bb 跟 8.15',pairedDeep+'-vs-R8p15','QsQc','C','F'],
    ],'50bb 這個尺寸只有約 2% 出現，30bb 卻約有 24%。',1)},
    {title:'換成 HJ 想過牌加注，BTN 哪些牌已經不怕同花？',explains:['priced-three-red-queen'],paragraphs:[
      '40bb，HJ 跟到 6.8bb。K❤️K🔷9❤️ 過牌，BTN 打 4bb，HJ 拿 Q❤️J❤️ 約 99% 加注。換成 A❤️K❤️K🔷，同樣是再來 T❤️ 能有同花順，面對 4bb 卻全部跟注。差別是 BTN 的 AK 在第一張牌面只有三條，在第二張已經是葫蘆。加權後，這一注裡葫蘆以上從約 0.74% 變成 4.72%。',
      'KK9 上，加到 11.95bb 的 EV 和平跟相差不到 0.002bb。換到 AKK，加注就比跟注少賺約 0.24bb。兩手都聽同花順，差別在於如果只補到一般的同花，能不能贏過對方願意繼續跟注的強牌。',
    ],chart:exhibit('priced-three-red-queen',2,'先固定 40bb 比較兩張牌面，後兩欄再看加深之後，AKK 還剩多少葫蘆以上。',0)},
    {title:'面對一成底池，為什麼 88 要分花色看？',explains:['priced-three-deuces'],paragraphs:[
      '還是 40bb 的 A❤️K❤️K🔷，BTN 改打 1.6bb。HJ 的 88 合計有 43.7% 棄牌。拆開看，8♠️8☘️ 高達 87.3% 棄牌，換成 8❤️8☘️ 卻有 99.4% 跟注。',
      '讓 BTN 拿 Q♠️J☘️，轉牌來 Q❤️，兩手 88 都被反超。河牌再發 3❤️，8❤️8☘️ 就能靠同花贏回來。算進 BTN 整個下注範圍，多了這張 8❤️，跟注比棄牌多賺的 EV 從約 0.02bb 增加到 0.09bb。原本就在跟注邊緣，這點差異就很重要。',
      '換成 2♠️2☘️，卻有 99% 過牌加注。這手對上 Q♠️J☘️ 只有約 52% equity，如果能讓 QJ 棄牌，就能打掉它將近一半的 equity。但加到 7.95bb 也只比跟注多賺約 0.04bb，翻前跟完再過牌的 2♠️2☘️ 更只剩約 0.13 組。別把這一組的打法套到所有小對子。8♠️8☘️ 照著加到 7.95bb，反而比棄牌少賺約 0.47bb。',
    ],range:grid('HJ 面對 1.6bb，對照 88 和 22 的防守','88',{'HJ 對 BTN':'three40-hj-btn-AhKhKd-X-vs-R1p6'},0)},
    {title:'翻到同花時，反而不想打掉對方的超對',explains:['reraise-depth-wheel','priced-three-wheel'],paragraphs:[
      '60bb，HJ 跟到 7.5bb，翻出 5❤️4❤️3❤️。讓 BTN 拿 A♠️A☘️。自己拿 6♠️6❤️，轉牌有四張 2、四張 7、兩張 6、九張紅心，扣掉重複的 2❤️ 和 7❤️，共十七張可以反超。發完兩張還有約 60% equity。若他拿 A❤️A🔷，紅心中只剩 2❤️、7❤️ 能靠同花順反超，現在只剩約 34%。',
      '再換你拿 A❤️Q❤️，HJ 過牌，BTN 打 4.4bb。5🔷4❤️3❤️ 只有聽花時，約 27% 直接推，跟注和全下的 EV 相差不到 0.02bb。換回三張紅心，現在你有約 99% equity，全下反而比跟注少約 1.57bb。原本想讓一對 6 棄牌，現在更希望把它留到下一街。',
    ],chart:exhibit('reraise-depth-wheel',3,'先固定對手拿 AA。自己多一張 6❤️ 有多少幫助，要看對方的 A 有沒有紅心。',0)},
  ],
  rule:'遇到全下，先算還要補多少，再把對手留在跟注的強牌和急著推的一對分開。已經打過小注，價格比較好，卻不保證跟得比較寬。還有後手的領打，多想一步，哪幾手目前輸你的牌會繼續打轉牌？',
};

export const three20={
  id:'utg-threebet-nines',unit:'core-three-ip',sources:[
    'utg-threebet-tens','second20-aces','utg-threebet-hearts','second20-menu','utg-threebet-straight',
    'second20-fives','lj-3bet-draws','utg-threebet-nut-share','lj-3bet-top','lj-3bet-trace',
  ],
  title:'20bb，UTG 跟了 3bet，哪些翻牌值得領打？',
  intro:'UTG 開到 2bb，UTG+1 加到 5bb，UTG 跟。翻牌底池 12.5bb，兩家各剩 15bb。A❤️9❤️9🔷 和 J❤️9❤️9🔷，UTG 都有約 42% equity，領打卻從 58% 降到 1%。要理解這個差異，可以先替 UTG+1 拿一手 KK。翻牌過到你，你會自己下注嗎？如果 UTG 先打，你又會不會跟？',
  nodeIds:['three20-utg-utg+1-Ah9h9d','d20-UTG-UTG+1-3','d20-UTG-UTG+1-2'],focus:'A5s',holding:'As5s',
  sections:[
    {title:'UTG 慢打 AA，KK、QQ 和 99 去哪了？',explains:['utg-threebet-nines'],paragraphs:[
      '面對 5bb，UTG 拿 AA 約九成跟注。KK、QQ 和 99 卻都直接推。翻牌 A99，跟進來的 AA 變成最大葫蘆，99 的四條卻不在。換到 J99，AA 還有超對，但不能再把剛才已經全下的 KK、QQ 補回來。',
      '扣掉公牌，UTG 的 A9s 約有 1.78 組，對面只剩 0.92 組。UTG 還有約 3.67 組 T9s 和 98s，UTG+1 卻都不用這個尺寸加注。換成 J99，T9s 和 98s 一樣有三條。A99 還多了整批能贏過 KK 的 Ax，才是兩張翻牌最大的差別。',
    ],range:grid('UTG+1 加到 5bb，UTG 留下哪些大對和 9x？','AA',{'UTG+1':'d20-UTG-UTG+1-2','UTG 回應':'d20-UTG-UTG+1-3'}),
    chart:exhibit('utg-threebet-nines',2,'兩個整體勝率只差約 0.4%，領打卻差了約 57%。',1)},
    {title:'UTG 先打，能向哪些本來會過牌的牌拿價值？',paragraphs:[
      'A❤️9❤️9🔷，UTG 拿 A♠️5♠️ 約 71.5% 打 3.4bb。換到 UTG+1，最值得先看的是 KK。等 UTG 過牌，KK 約 73% 也過牌，UTG 先打 3.4bb 卻能讓這六組 KK 全部跟注。QQ 也都跟，但它原本就約有四分之三會在 UTG 過牌後下注。',
      '不過，UTG+1 拿 AKs、AJo 也都跟，連 9♠️9☘️ 的四條都只跟。拿 A♠️5♠️ 打 3.4bb 和過牌的 EV 相差不到 0.01bb。這手牌值得學的是怎麼找出 KK 這種願意跟、自己卻很少下注的牌。',
      '把 A❤️ 換成 J❤️，即使 UTG 拿到 KJs，KK 和 QQ 都還領先。這次想找更弱的牌跟注，已經要往沒中的高張找。看到兩張 9，先看自己有多少三條，再看另一張公牌能不能讓原本輸給 KK 的一批牌開始向它收費。',
    ],range:grid('UTG 拿 A5s，換到 UTG+1 看 KK 怎麼回應過牌和領打','A5s',{'UTG 先行':'three20-utg-utg+1-Ah9h9d','對過牌':'three20-utg-utg+1-Ah9h9d-X','對 3.4bb':'three20-utg-utg+1-Ah9h9d-vs-R3p4'})},
    {title:'還有哪些牌面有足夠的強牌可以先打？',explains:['utg-threebet-tens','second20-aces'],paragraphs:[
      '公對從 22 到 99，配上一張不同點數的牌，按花色展開共有 2,304 種。只有 24 種 UTG 至少一半領打，A99 就在其中。換位置開池，先看跟進來的範圍還有多少 Ax。',
      '例如改由 LJ 加到 5bb。A🔷7❤️6❤️，UTG 約 74% 領打，換 UTG+1 只剩約 51%。把兩家的 AQ、AJ 和 AT 攤開，UTG 約有 2.11 組頂對加堅果同花聽牌，UTG+1 只剩 0.95 組。開池比較寬，跟進來的強牌反而變少。',
      '再看 UTG 過牌後，LJ 想怎麼打 KK。T🔷9❤️6❤️ 會遇到兩組 T9s 頂兩對。換成 T🔷8❤️6❤️，T9s 只剩一對加卡順，UTG 卻多了三組 88 中暗三條。LJ 的整體勝率同樣約 56%，打四成池以內從 36% 升到 92%，超過四成池從 30% 降到 4%。光看平均勝率，連尺寸往哪裡調都看不出來。',
    ]},
    {title:'換成 HJ 做 3bet，少了一半大對子，比例也變少嗎？',explains:['utg-threebet-hearts','second20-menu'],paragraphs:[
      '面對 UTG，這組解的 HJ 沒有平跟選項，約 3.5% 加到 5bb。改成 UTG+1 開池，HJ 約 4.7% 平跟，加到 5bb 只剩 1.6%。QQ 以上從十七組降到八組，全部加注也從四十七組減到二十二組。大對子仍占 36% 到 37%。',
      '兩桌過到 HJ，平均都約 92% 下注。差別要往牌面和尺寸找。對 UTG+1，K❤️Q❤️6🔷 約 64% 下注，Q❤️T❤️6🔷 約 96%。UTG+1 平跟的 KQ 從頂兩對變成頂對，HJ 拿 KK 反而多了一批能收費的牌。',
      'UTG 跟 HJ 到 5bb，在 A❤️7❤️6❤️ 留下 K❤️Q❤️、K❤️J❤️ 和 K❤️T❤️。HJ 的同花卻只有 0.36 組 K❤️T❤️。若拿 K❤️Q❤️ 領打，連這 0.36 組都擋掉了。這時想拿價值，就得看對方願不願意拿暗三條或一張紅心跟注。',
    ],range:grid('同樣拿 AA，HJ 對兩個開池位置怎麼選？','AA',{'對 UTG':'d20-UTG-HJ-2','對 UTG+1':'d20-UTG+1-HJ-2'}),
    chart:exhibit('second20-menu',4,'Q、T 都比 K 小，HJ 超過四成底池的下注也從約 23% 增到約 49%。',1)},
    {title:'把一張 9 換成 2，HJ 還會想打大嗎？',explains:['utg-threebet-straight','second20-fives','lj-3bet-draws'],paragraphs:[
      'LJ 開池跟 HJ 的 5bb，T❤️9❤️5🔷 上，剛才 UTG+1 幾乎沒有的 87s、QJs，LJ 各有四組。HJ 拿 K♠️K☘️，擋掉 QJ 能補順的兩張 K，87 要等的 6 和 J 卻一張都沒擋到，還得面對三組 T9s、三組 55。',
      'LJ 過牌，HJ 約 52% 打超過四成池。換 T❤️5🔷2❤️，T9s 只剩頂對，87 和 QJ 要連補兩張才成順。大注只剩 6%，總下注反而升到 98%。對手的強牌和聽牌一起減少，HJ 可以多拿一些牌打小注。',
      '面對 CO 加到 5bb，先把跟注頻率乘回開池率。UTG+1 只開約一半的 55，翻出 J85 最多 1.46 組暗三條。UTG 在 J98 還有約 2.76 組 QTs 成順，JTs 有頂對加雙頭順，約 38% 領打，986 卻幾乎都過牌。',
    ],range:grid('面對 HJ 加到 5bb，UTG+1 和 LJ 各跟哪些同花牌？','QJs',{'UTG+1 跟注':'d20-UTG+1-HJ-3','LJ 跟注':'d20-LJ-HJ-3'}),
    chart:exhibit('lj-3bet-draws',2,'固定開池者 LJ。T52 幾乎全打，主要靠小注。',1)},
    {title:'先確認翻前會多常走到這裡',explains:['utg-threebet-nut-share','lj-3bet-top','lj-3bet-trace'],paragraphs:[
      '20bb，CO 面對 LJ 只有約 0.2% 加到 5bb，直接推卻有 7.5%。真的遇到 5bb，LJ 在 K❤️6🔷5☘️ 約 35% 領打，Q❤️6🔷5☘️ 不到 1%。讓 LJ 拿 K♠️Q☘️，K65 扣掉兩張 K，CO 只剩一組 KK。Q65 還有三組 KK，頂對都輸給它。',
      'BTN 對 LJ 更少用 5bb，只有約 0.0018%。即使 KK9 過到 BTN 每次都打、KKT 只打約兩成，實戰也很少需要這個比較。反過來，對 UTG 時 BTN 雖然只用 0.06 組 KQo 加到 5bb，整個範圍也只有 0.71 組。真的走到這裡，光 KQo 就占約 8%。翻出 JT9，不能忽略這批最大順。',
    ],chart:exhibit('lj-3bet-top',2,'KK 的組合數還要乘上 CO 翻前選 5bb 的頻率。Q65 上 KK 的組合數是 K65 的三倍。')},
  ],
  rule:'考慮領打，先數自己的三條、兩對和強聽牌，再看哪一批頂對贏得過對手的口袋對。若對方拿這些口袋對常常跟注，自己卻會過牌，主動下注就有機會多拿價值。換張公牌，原本願意跟的 KK 變成領先你的牌，就要重新判斷。',
};
