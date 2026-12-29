import {dealReport,grid,exhibit,defence,comboEV} from './evidence.js';
import {chart} from '../../lesson-chart.js';
import {showdownRates} from '../../runout.js';

export const three60={
  id:'fifty-low',unit:'core-three-oop',sources:[
    'fifty-jack','sb25-low','fifty-nine','fifty-queen','ring-three-board-wheel','ring-three-jack-low',
    'ring-three-deep-red-six','ring-three-deep-red-eight','fifty-tens','ring-three-nines',
  ],
  title:'50bb 盲位做 3bet，為什麼低張面大盲下注 96%，小盲只打 65%？',
  intro:'HJ 開到 2.3bb。第一桌小盲加到 9.2bb，大盲棄牌，HJ 跟。第二桌小盲棄牌，大盲加到 9.8bb，HJ 跟。看整份翻牌報表，小盲的下注率比較高，兩邊相差約 4%。只挑低張散面，大盲約 96% 下注，小盲卻只有 65%。先固定 8🔷7❤️3❤️，沿著 98s 這手牌看兩個方向。',
  ...dealReport({depth:50,pot:'3bet',opener:'HJ',defender:'SB'},{hero:'HJ',board:'8d7h3h'}),
  nodeIds:['d50-HJ-BB-3','d50-HJ-SB-3'],focus:'98s',holding:'9s8s',
  sections:[
    {title:'同一手 98s，先換到 HJ 看',explains:['fifty-low','fifty-jack','sb25-low'],paragraphs:[
      '面對小盲，HJ 補 6.9bb，跟完底池 20.4bb。面對大盲要補 7.5bb，跟完底池 21.1bb。98s 從四組都跟變成全部棄牌。跟注 EV 從多賺約 0.017bb 變成少賺 0.034bb。差距雖小，好幾手牌都剛好落在這附近。',
      '往兩邊找。大盲加注那桌，HJ 的 22 也從約五組半跟注縮到零組，少了會落後一對 8 的弱牌。但 33 從三組暗三條剩約兩組，87s 從約 1.77 組兩對降到 0.72 組。不能只說 HJ 跟得更緊，還要問他在哪一段少了強牌。',
      '同樣 50bb，翻出 J🔷7❤️2❤️，小盲拿 K♠️J☘️ 想向 99、TT 收費。若是 HJ 跟到 9.2bb，這兩手加起來將近十組。換 CO 開池，這兩手遇到 9.2bb 都推 50bb，翻牌一組也沒有。',
      '把位置固定在小盲，換到 30bb 也看得出來。小盲加到 7.5bb，9❤️8🔷2☘️ 拿黑色 TT，對 CO 跟注的牌約有 65%，對 BTN 約 73%。回頭看整組低張散面，小盲對 BTN 也更常下注。',
    ],range:grid('HJ 面對 3bet，依序看 98s、87s、33 和 22','98s',{'SB 加到 9.2':'d50-HJ-SB-3','BB 加到 9.8':'d50-HJ-BB-3'}),
    chart:exhibit('fifty-low',2,'固定 873，扣掉公共牌後才算 33 和 87s。',1)},
    {title:'輪到盲位拿 98s，變化的方向剛好相反',explains:['fifty-nine','fifty-queen'],paragraphs:[
      '小盲拿 98s 約 23% 加到 9.2bb。大盲則有約 63% 加到 9.8bb，還會拿約 22% 的 A8o 做 3bet。翻出 8🔷，剩三張 8，每張配三張不同花的 A。光 A8o 就替大盲增加約兩組頂對，小盲卻把 A8o 全棄。',
      '結果小盲只中頂對約 3%，落後 HJ 的約 5%。大盲約 7%，反而高過 HJ 的約 4%。回去看整組低張，兩個尺寸都是大盲更常打。小注的頻率相差約 20%，較大注也差約 12%。兩桌價格和加注者的選牌一起改變，兩個方向都要查。',
      '同樣地，A❤️9❤️6🔷 上，小盲對 HJ 有約 1.74 組頂兩對。換 CO 開池，小盲雖然不再用 A9s 加到 9.2bb，卻改拿 A9o 加注，頂兩對增加到約 2.39 組。同花牌少了，不代表同一個點數的牌都變少。',
      '再把尺寸拆開。50bb，大盲加到 9.8bb，開池者從 LJ 換成 HJ，報表的多高張面，小注從約 52% 掉到 44%，大注都約 37%。只看總頻率，會以為兩種尺寸都該減少。',
    ],range:grid('同樣是 HJ 開池，兩個盲位拿哪些 8x 去 3bet？','A8o',{'小盲':'d50-HJ-SB-2','大盲':'c50-BB-HJ'}),
    chart:exhibit('fifty-low',5,'這是全部低張散面的下注分配，873 是用來看頂對從哪裡來的一張例子。',1)},
    {title:'低張連起來，除了頂對還要數順子',explains:['ring-three-board-wheel','ring-three-jack-low','ring-three-deep-red-six','ring-three-deep-red-eight','fifty-tens','ring-three-nines'],paragraphs:[
      '先看大盲對 LJ。30bb，LJ 跟到 8.2bb。9❤️3❤️2🔷，大盲幾乎每手都下注。J♠️J☘️ 對 55 約有 88% equity，你想讓他跟。對 A❤️Q♠️ 還有 71%，轉牌一張 A♠️ 就只剩兩張 J 能贏。這一注既能向小對子拿價值，也讓高牌得付出看轉牌的成本。',
      '換到 50bb，LJ 跟小盲到 9.2bb，9❤️8🔷7❤️ 上小盲的 T♠️T☘️ 擋掉一半 JTs，對 LJ 整體有約 71% equity，超過 A☘️A♠️ 的 67%。不過轉牌補到順子也未必贏。30bb，BTN 跟小盲的 7.5bb，在 8❤️7🔷6☘️ 拿 99 碰到 T9，轉牌 5 仍輸，來 T 也只能先平分。',
      '加深到 80bb，LJ 跟盲位的 10.3bb，轉牌同樣發 7❤️。小盲拿 A🔷A♠️，9❤️6❤️2🔷 對上 K♠️K❤️，對手九張紅心和兩張 K 都能贏。大盲拿 K❤️K♠️，9❤️8❤️2🔷 對上 J❤️T❤️，自己帶著 K❤️ 卻連一張能追的牌都沒有。從 7 到 J 的同花順已經成了。',
      '再看 30bb，LJ 跟小盲的 7.5bb。5❤️4❤️3❤️ 拿 A♠️K❤️ 對上 A❤️Q❤️，就算補到 2 做成順子也沒用。轉河牌得連發 2❤️、6❤️ 或 6❤️、7❤️，靠公牌的同花順平分。要靠高張紅心繼續打，先看對方有哪些同花已經追不到了。',
    ],chart:exhibit('ring-three-jack-low',3,'固定 932，JJ 對 K♠️J🔷 比對 A❤️Q♠️ 安全。轉牌 J 能幫對手中對，自己卻中暗三條。',1)},
  ],
  rule:'盲位 3bet 後，先從一手兩家都可能拿到的牌開始。873 上，拿 98s 去 3bet 的大盲多了頂對，面對這個尺寸的 HJ 剛好少跟了 98s 和 87s。兩個變化都讓大盲更容易拿價值。換到 987，重新數一次雙方的 JT，還要看自己的超對擋不擋順子。',
};

export const pairedDepths={
  id:'check-reach-sevens',unit:'core-three-oop',sources:[
    'check-reach-tens','check-reach-nines','check-reach-draws','check-reach-pockets','ring-three-nines-on-aces',
    'ring-three-higher-straight-turn','ring-three-kings-share','sb25-eights','sb25-boats',
    'ring-three-four-four-ace','ring-three-jacks-into-deuces','ring-three-jack-three-half',
    'ring-three-eights-payoff','ring-three-tens-block-value',
  ],
  title:'翻出公對，超對想拿價值，還是想打掉兩張高牌？',
  intro:'50bb，LJ 開到 2.3bb，小盲拿 A❤️A☘️ 加到 9.2bb，LJ 跟。翻牌 T❤️7🔷7☘️，小盲幾乎每手都打。把 7☘️ 換成 7❤️，會多出一批同花聽牌。既然對手更容易跟注，AA 會想打大一點嗎？同樣碰到 AQ，拿 JJ 和 AA，哪一手更希望對手跟注？',
  ...dealReport({depth:50,pot:'3bet',opener:'LJ',defender:'SB'},{hero:'SB',board:'Th7d7c'}),
  nodeIds:['d50-LJ-SB-2','d50-LJ-SB-3'],focus:'AA',holding:'AhAc',
  sections:[
    {title:'同樣多一張紅心，AA 和 JJ 為什麼往兩個方向走？',explains:['check-reach-sevens','check-reach-tens'],paragraphs:[
      '小盲只用 5.1bb 和 10.2bb。從彩虹面換成兩張紅心，JJ 打半池從約 90% 增到 97%，AA 卻從 66% 降到 39%。兩手都是超對，選尺寸的理由卻不同。',
      'JJ 很樂意打掉 AQ、KQ。AA 留著 AQ，轉牌 Q 還有機會再向一對 Q 收費。再看兩張紅心的牌面，拿 A❤️A☘️，對方剩約六組聽花，拿 A♠️A☘️ 卻有約十三組。後者更有機會讓聽花跟較大的一注，也更怕讓對方便宜補到花。',
      '還是 50bb，改成 HJ 跟小盲到 9.2bb。把 T🔷T☘️4❤️ 換成 T🔷T☘️9❤️，多了會跟注的 9x，QJ、87 也開始聽雙頭順。AA 打半池就從約 33% 增加到 99.5%。',
    ],chart:exhibit('check-reach-sevens',2,'兩種尺寸對 AA 的 EV 差都在 0.02bb 內。理解 A❤️ 拿掉哪些聽牌，比記精確的混合比例實用。',1)},
    {title:'大盲拿 K9，三條比頂對更適合打小？',explains:['check-reach-nines','check-reach-draws'],paragraphs:[
      '同樣是 LJ 開池，改成大盲加到 9.8bb，LJ 跟。9❤️7❤️7🔷，K9s 幾乎都打半池 10.55bb。這一注能向踢腳較小的 T9s、J9s 收費，AQ、AJ 則可能靠一張 A 反超。換成 9❤️9🔷7❤️，K9s 的 equity 從約 66% 升到 88%，反而全改打 5.3bb。',
      '固定 K☘️9☘️，LJ 的同花 9x 從約七組減到三組半。可以向較差踢腳收費的機會減少，留著 AQ 看轉牌的風險也降低。看起來牌變大了，兩個原本想打半池的理由卻一起變弱。',
      '再把 7❤️ 換成 8❤️，開池者換成 HJ。大盲拿 76 等 5 或 T。轉牌發 T，自己成順，對手的 QJ 卻能做成更大的順子。HJ 四組 QJs 都會跟到 9.8bb。挑半詐唬時，還得檢查補中會不會幫到對手。',
    ],chart:exhibit('check-reach-nines',3,'比較 K9s 和 A9o。頂對變三條，兩手打半池的頻率都下降。')},
    {title:'公對越大，踢腳和翻前慢打的牌越重要',explains:['check-reach-pockets','ring-three-nines-on-aces','ring-three-higher-straight-turn','ring-three-kings-share','sb25-eights','sb25-boats'],paragraphs:[
      '25bb，HJ 面對小盲的 6.6bb，88 全推，99 全跟。AA9 要算進 HJ 的 99，AA8 不必留 88。HJ 拿 99 對小盲的三條以上，在 AA9 約有 61% equity，KK9 卻只有 42%。小盲的 Kx 比 Ax 少，四條占強牌的比重就更大。',
      '再換成 60bb，UTG 拿 9♠️9☘️ 跟大盲到 10.3bb。A❤️A🔷9❤️，兩家都可能有三條 A。大盲翻前加注留下 6.68 組 AK、2.12 組 AQ，UTG 卻是 AQ 比 AK 多。',
      '只對大盲拿一張 A 的牌，轉牌 Q🔷，99 約有 76% equity。轉牌 K🔷，卻掉到 54%。兩張高牌都可能讓對方做更大的葫蘆，真正的差距要從大盲願意 3bet 哪一手 Ax 找。',
      '這也解釋了 CO 跟到 10.3bb，在 K🔷K☘️Q❤️ 拿 J❤️T❤️ 為什麼寧願轉牌來 9❤️。9❤️ 和 A❤️ 都能成順，但 A❤️ 讓大盲的 AA、AK 都能贏你，葫蘆以上合計約 15.55 組。9❤️ 讓 99 和 K9 補成葫蘆，連同原本領先的牌合計約 10.08 組。',
      '回到 50bb，CO 跟小盲的 9.2bb。K🔷K☘️3❤️，小盲手裡的 JJ 擋掉一半 KJo，但碰到 KJo 就一張都追不到。最後一張 J 讓兩家一起補成葫蘆，對手的三條 K 還是比較大。',
      '最後換 60bb，BTN 跟大盲的 10.3bb，在 K❤️K🔷6❤️ 拿 K♠️6♠️，轉牌 6☘️。大盲若只用 Kx 跟，兩家暫時打平，自己對這批牌卻只有約 48% equity。對 AK，三張 A 讓他贏，你只剩一張 6 能獨贏。想下注拿價值，就要看打多大還有 A6 願意跟。',
    ],range:grid('60bb，兩家各自怎麼分配 AKo 和 AQo？','AKo',{'BB 加注':'c60-BB-UTG','UTG 回應':'br-c60-BB-UTG-R10.3'}),
    chart:exhibit('ring-three-nines-on-aces',3,'這裡只換公共牌，保留大盲翻前 3bet 的所有單張 A。',1)},
    {title:'100bb，哪些較弱的牌會因為你打大而棄牌？',explains:['ring-three-four-four-ace','ring-three-jacks-into-deuces','ring-three-jack-three-half','ring-three-eights-payoff','ring-three-tens-block-value'],paragraphs:[
      '100bb，大盲加到 11.5bb，底池 24.5bb。先假設翻牌只打一注，被跟以後都過牌到攤牌。8❤️2🔷2☘️ 拿 8♠️7♠️ 打半池，如果 HJ 只跟 8x 和超對，被跟後只有 11% equity。不過每手靠對手棄牌平均多賺 4.10bb，足以補回被跟時平均少賺的 2.26bb。',
      '換成 T❤️3❤️3🔷 拿 T♠️T☘️，想留下 CO 的同花聽牌，值得從 16bb 降到 6bb 嗎？假設小注能讓超對、3x、頂對和聽花都跟。大注只留得住超對和 3x，兩種下注每手只差約 0.10bb。只要頂對中約 17% 願意跟大注，就算聽花全棄，打 16bb 也能追平。',
      '手上有高張紅心，還得先扣掉對方拿不到的牌。在 A❤️4❤️4🔷 上，A♠️K🔷 換成 A♠️K❤️，UTG 的同花聽牌從約五組減到三組。J❤️3❤️3🔷 上，A🔷J♠️ 換成 A❤️J♠️，LJ 的聽花從約十二組剩五組。後者除了較少被聽牌跟注，遇到第三張紅心，還有機會在河牌贏回來。',
      '前面假設對手只會跟注或棄牌。實戰還得考慮他會不會加注，或在下一街全下。Q❤️2🔷2☘️ 拿 K♠️Q♠️，假設打 16bb 被 UTG+1 跟，轉牌 2❤️ 對方推 72.5bb，跟注需要約 36%。對方全拿 Qx、AA、KK 推，自己有了葫蘆卻只有約 32%。若他連兩組 JJ 都這樣打，才提高到約 39%。翻牌想向 JJ 多拿價值，就要考慮他願意跟多大、下一街還會不會這樣打。',
    ],chart:exhibit('ring-three-tens-block-value',4,'對照 CO 跟多少手 Tx，這幾列都是假設只打翻牌這一注，計算比一路過牌多賺多少。',2)},
  ],
  rule:'T77 的超對想打到半池，先看哪些 Tx 和同花聽牌願意跟。自己拿 A❤️，會少一批能跟的聽牌。再看 AQ，拿 JJ 很希望它棄牌，拿 AA 卻希望它轉牌中 Q，多跟注一次。兩手都能拿價值，卻不必用同一個尺寸。',
};

const jj='c30-BB3-Jd5h3h-vs-R4p5',nine='c30-BB3-9h7h3d-vs-R4p5',ah='c30-BB3-Ah6d4h-vs-R4p5';
const shove=jj+'-vs-RAI',rainbow='c30-BB3-Ks7d2h-X',spade='c30-BB3-Ks7s2s-X';

export const threeback={
  id:'priced-three-ten-eight',unit:'core-three-oop',sources:[
    'priced-three-tens-four','priced-three-tens-six','post-overpair','post-face-bet',
  ],
  title:'大盲打四分之一池，BTN 的聽牌該推回去還是留在跟注？',
  intro:'30bb，BTN 開到 2.1bb，大盲加到 8.2bb，BTN 跟。底池 17.9bb，各剩 21.8bb。J🔷5❤️3❤️ 遇到 4.5bb，T❤️8❤️ 約八成直接推。9❤️7❤️3🔷，同一手牌多了雙頭順，反而每次都跟注。先拆開全下能賺多少，再看跟注保留了哪些機會。',
  nodeIds:[jj,nine,shove],focus:'T8s',holding:'Th8h',
  sections:[
    {title:'J53 上用 T 高推，能讓哪一批牌棄牌？',paragraphs:[
      '固定 BTN 拿 T❤️8❤️，BB 打 4.5bb 被推，約 30% 棄牌。Q2、Q4、Q6 加起來約 6.59 組都會棄，44 也幾乎都棄。可是 AK 約 7.67 組全跟，QQ 到 AA 約十四組也都跟。不能只想像對手會棄掉所有沒中的高牌。',
      '大盲棄牌時，你直接拿到 22.4bb，乘上棄牌率，平均貢獻約 6.68bb。被跟時，對剩下的牌約有 40.6% equity。乘上 61.5bb，扣掉自己推的 21.8bb，被跟一次還有約 3.17bb。再乘上被跟的機會，兩段合計約賺 8.9bb。',
    ],range:grid('BTN 推 21.8bb，先找大盲會棄的 44，再找 AK','44',{'BB 面對全下':shove}),
    chart:exhibit('priced-three-tens-four',6,'對手最後跟注的範圍比直接棄掉的牌強，但 T❤️8❤️ 被跟還有足夠的勝率。',1)},
    {title:'手上有一對的 44 為什麼不能跟？',explains:['priced-three-tens-four','priced-three-tens-six'],paragraphs:[
      '換到 BB，補 17.3bb 爭 61.5bb，需要約 28.1%。對面只拿 T❤️8❤️，4♠️4☘️ 還有約 43% equity。但把 BTN 整個全下範圍放回來，44 卻只剩約 23%。這些推裡面還有約八組半 66 到 88，以及一批 A5 和 K5。',
      '44 對 66 到 88 約有 11% 勝率，A♠️K♠️ 卻有約 26%。拿 AK 還能擋掉一部分 A5 和 K5。最後黑桃 AK 對全下約有 29% equity，跟注多賺約 0.50bb。兩張黑 4 跟注卻要少賺約 2.92bb。',
      '換到 9❤️7❤️3🔷，大盲打一樣的 4.5bb 被推。拿 A♠️6☘️ 約有 25% equity，改拿 A♠️6❤️ 升到約 28.4%，剛好跨過門檻。BTN 的全下裡連一張 6 都沒有。差別來自自己的後門花，對手拿 T♠️8♠️ 時，連發 2❤️、J❤️ 雖讓他成順，卻讓你成花。',
    ],chart:exhibit('priced-three-tens-four',4,'把一張黑 4 換成 4❤️ 有幫助，仍然不足以讓跟注打平。',1)},
    {title:'縮到 20bb，更容易打光，聽花就該更常推嗎？',paragraphs:[
      '回到 J🔷5❤️3❤️。20bb 這桌，BTN 開到 2bb，跟大盲的 3bet 到 6bb，大盲在 13.5bb 裡打 3.4bb。兩桌都打四分之一池，20bb 大盲拿 KK 約 98% 選這個尺寸。翻前有 85% 直接推的 QQ，這裡只剩約 0.9 組，30bb 卻有六組。先別把剛才大盲跟注全下的牌照搬過來。',
      'BTN 若推 14bb，大盲只要再補 10.6bb 爭 41.5bb，打平需要 25.5% equity。30bb 時要 28.1%。跟注的條件寬了一點，能不能多跟，還得看兩家在 20bb 留下哪些牌。',
    ],range:grid('先比較大盲的下注，留意 QQ 在翻前剩幾組','QQ',{'20bb':'three20-btn-bb-Jd5h3h','30bb':'c30-BB3-Jd5h3h'})},
    {title:'跟注和全下差不到 0.01bb，怎麼整理打法？',paragraphs:[
      '20bb，BTN 的 T❤️8❤️ 約 88% 跟注，只有 12% 推。30bb 卻約 84% 推。直接比較這手牌的兩個選項，兩桌的 EV 都差不到 0.01bb。solver 的收斂誤差就可能影響分配，不需要把這兩個頻率當成翻轉打法的碼量分界。',
      '再看 20bb 的一對。6♠️6☘️ 約 94% 推，8♠️8☘️ 約 20%，9♠️9☘️ 每次都跟。舉例來說，大盲拿 8♠️7♠️ 打這一注，轉牌發 7 或 8 就能超過 66，卻都追不上 99。這是拿小對子想早點讓對手棄牌的理由。這幾組對子加注和跟注的 EV 也很接近，像 66 雖然常推，跟注還高了約 0.02bb。',
    ],range:grid('換到 BTN 看 T8s 的花色，再比 66、77 和 99 推多少','T8s',{'20bb 對 3.4':'three20-btn-bb-Jd5h3h-vs-R3p4','30bb 對 4.5':jj})},
    {title:'973 多了雙頭順，跟注本身值多少？',explains:['priced-three-ten-eight'],paragraphs:[
      'J53 的 T❤️8❤️ 推和跟都約賺 8.9bb。換成 973，拿同樣的牌推約賺 16.86bb，跟注卻有約 17.35bb。多出 6 或 J 可以補順，對 A❤️K❤️ 的 equity 也從約 18% 增加到 43%。就算對方聽更大的花，還有另一條路能贏。',
      '跟注能保留大盲所有的小注，轉牌看過他的動作再決定剩下的 17.3bb 要不要打光。牌力變強，推的 EV 的確增加，跟注的 EV 卻增加更多。回去看 T8s，973 拿兩張黑桃反而約四分之一會推，紅心這組完全不用推。',
    ],range:grid('同樣在 30bb 面對 4.5bb，換兩張翻牌看 T8s','T8s',{'973 兩紅心':nine,'A64 兩紅心':ah}),
    chart:comboEV('同一手 T❤️8❤️，全下減去跟注的 EV',[
      ['20bb J53','three20-btn-bb-Jd5h3h-vs-R3p4','Th8h','RAI','C'],['30bb J53',jj,'Th8h','RAI','C'],
      ['30bb 973',nine,'Th8h','RAI','C'],['30bb A64',ah,'Th8h','RAI','C'],
    ],'兩個碼量的 J53 都差不到 0.01bb，頻率可能受收斂影響。973 和 A64 的跟注優勢比較明顯。',1)},
    {title:'換成 765，為什麼 88 推，最大順卻跟注？',explains:['post-overpair'],paragraphs:[
      '大盲都打 4.5bb。A🔷6♠️2❤️，BTN 約四分之一棄牌，其餘都跟。7🔷6☘️5☘️，棄牌率也只有約 23%，但多了約 36% 加注。88 和 A7o 都有九成以上直接推，最大順 98s 卻每次都跟。',
      '假設大盲拿 A♠️K❤️，轉牌發 A🔷。88 從領先變落後，98 卻多了一手頂對可以拿價值。回到翻牌，對上大盲整個下注範圍，BTN 拿 9♠️8♠️ 直接推約賺 32.25bb，跟注有 32.71bb。換成 8♠️8❤️，推約賺 15.21bb，跟注有 15.17bb，兩個打法差得很少。',
      '這會影響大盲怎麼打超對。拿 Q♠️Q❤️ 打 4.5bb，遇到全下還有約 63% equity，對上跟注卻只有約 53%。原因就在 BTN 會推很多 88、A7o，卻把四組 98s 都留在跟注。翻牌沒被加注，轉牌還是得考慮對手有最大順的可能。',
    ],comparison:defence('BTN 面對四分之一池，棄牌相近，加注卻差很多',
      {'A62 彩虹':'c30-BB3-Ad6s2h-B','765 兩梅花':'c30-BB3-7d6c5c-B'},
      '加注包含加到 13.4bb 和直接全下 21.8bb。'),
    range:grid('先看 BTN 在 765 怎麼分配 88、A7o 和 98s，再換 A62 比較','88',{'765 兩梅花':'c30-BB3-7d6c5c-B','A62 彩虹':'c30-BB3-Ad6s2h-B'},1)},
    {title:'BTN 拿 88 推，會希望大盲的 AK 跟注嗎？',explains:['post-face-bet'],paragraphs:[
      '固定 7🔷6☘️5☘️，BTN 拿 8♠️8❤️。大盲打 4.5bb，BTN 直接推 21.8bb。大盲棄牌就賺 22.4bb。如果他拿 A♠️K❤️ 跟注，88 有約 80% 勝率。把最後的 61.5bb 乘上勝率，扣掉自己推的 21.8bb，平均能賺 27.46bb。',
      '光是 A♠️K❤️ 願意跟，就比讓他棄牌多賺約 5bb。換成 A☘️K☘️，大盲多了同花聽牌，88 的勝率降到約 49%，被跟只賺 8.45bb。兩手都是 AK，BTN 希望看到的結果剛好相反。',
      '那大盲拿 A♠️K❤️ 為什麼還要跟？對上 88 只有約 20% 勝率，但 BTN 拿 K♠️8♠️ 也幾乎每次都推，這時 AK 有約 59%。對上整個全下範圍有 30.2%，補 17.3bb 爭 61.5bb 只需要 28.1%，跟注比棄牌多賺約 1.27bb。',
      '大盲打 4.5bb 遇到全下，整體跟注率是 85.98%。固定 BTN 拿 8♠️8❤️，扣掉大盲不可能有的組合，跟注率變成 85.34%。算進大盲會跟的超對、順子和聽牌，88 被跟還有約 58% 勝率，平均賺 13.97bb。',
      '只看沒聽花的 AK，88 當然希望他跟。換成整個跟注範圍，平均收益就低於對方棄牌的 22.4bb。把被跟的 85.34% 和對方棄牌的 14.66% 分開算，13.97 × 85.34% 加上 22.4 × 14.66%，就是剛才全下的 EV，約 15.21bb。',
    ],chart:chart('BTN 拿 8♠️8❤️ 全下，大盲怎麼回應最有利？',()=>{
      const [high,draw]=showdownRates('7d6c5c','8s8h',['AsKh','AcKc']);
      const net=equity=>+(61.5*equity-21.8).toFixed(2);
      return [['BB 棄牌',22.4],['A♠️K❤️ 跟注',net(high)],['A☘️K☘️ 跟注',net(draw)]];
    },'從輪到 BTN 決定時算起。每列只算這種結果發生時，BTN 平均能賺多少。',['fold','call','call'],' bb',0),
    range:grid('大盲面對全下，先看 AKo 和 AKs，再看 QQ、98s','AKo',{'BB 面對 21.8bb':'c30-BB3-7d6c5c-B-vs-RAI'},2)},
  ],
  rule:'有成牌又有聽牌，先看哪些更弱的牌願意跟注。765 拿 88，連沒聽花的 AK 都願意跟，現在就能拿價值。自己只有聽牌，更需要看能打掉哪些領先的牌。最後再比較全下和跟注的 EV。973 的 T❤️8❤️ 有兩種方式能反超，把對方沒中的高牌留到轉牌，比現在推多賺約半個大盲。',
};

export const checkedThree={
  id:'priced-three-spade-queen',unit:'core-three-oop',sources:[
    'priced-three-fourth-king','priced-three-rare-check','priced-three-check-draw',
    'ring-three-two-hearts-ace','ring-three-king-pairs-four','ring-three-eight-heart',
    'ring-three-paired-seven','ring-three-queen-turn','priced-three-straight','priced-three-jack-ten',
    'blind-check-straight',
  ],
  title:'大盲過牌以後，BTN 要防哪一批過牌加注？',
  intro:'30bb，BTN 開到 2.1bb，跟大盲的 8.2bb。翻出 K♠️7♠️2♠️，大盲過牌，BTN 往 17.9bb 裡打 1.8bb。大盲拿 Q♠️Q☘️，這張 Q♠️ 會讓你想跟注多看一張，還是更願意加注？判斷之前，先把手裡的黑桃 Q 換成方塊 Q。',
  nodeIds:[spade+'-vs-R1p8',rainbow+'-vs-R1p8',spade,rainbow],focus:'QQ',holding:'QsQc',
  sections:[
    {title:'Q♠️ 讓大盲少碰到哪些同花？',explains:['priced-three-spade-queen','priced-three-fourth-king'],paragraphs:[
      'K♠️7🔷2❤️ 和 K♠️7♠️2♠️，過到 BTN 都約一半打 1.8bb。大盲拿 Q☘️Q🔷，彩虹面約 95% 加到 8.9bb，三張黑桃卻不到 1%。換成 Q♠️Q☘️，三張黑桃上還有約 73% 加到 8.9bb。',
      '拿著 Q♠️，BTN 少了所有用 Q♠️ 做成的同花。轉牌再來一張黑桃，自己也有同花，只有拿著 A♠️ 的對手能贏。這手 QQ 加到 8.9bb 和跟注的 EV 只差約 0.02bb。實戰遇到過牌加注，要想到這批還沒成花的牌。',
      '也別預設 BTN 打得越大，強牌就越多。K❤️K🔷K☘️，大盲拿 A♠️A☘️ 過牌，遇到 1.8bb，對方四條占約 22%。改成 4.5bb 卻只占約 3%，許多較小的葫蘆更常用這個尺寸。',
    ],range:grid('BTN 打 1.8bb，大盲過牌後怎麼打 QQ？','QQ',{'K72 彩虹':rainbow+'-vs-R1p8','K72 同花':spade+'-vs-R1p8'}),
    chart:exhibit('priced-three-spade-queen',3,'彩虹面兩組都常加，三張黑桃時才開始明顯分開。',1)},
    {title:'大盲本來很少過牌，還值得用小注偷底池嗎？',explains:['priced-three-rare-check','priced-three-check-draw'],paragraphs:[
      '換回 BTN。A❤️6🔷4❤️ 拿 T♠️8♠️，大盲整體只有約 0.6% 過牌。遇到這一小部分牌，打 1.8bb 只讓對方棄牌約 3%，比 check back 少賺約 0.42bb。要判斷這次過牌有沒有示弱，先看哪些牌願意過牌。',
      '在 973 兩張紅心，BTN 打 4.5bb，還會遇到大盲拿沒有紅心的 AK 過牌全下。A♠️K♠️ 選擇過牌以後，面對這一注約 41% 會推。若 BTN 拿 T♠️8♠️，對上它約有 49% equity，對 A❤️K❤️ 卻只有約 28%。但 A❤️K❤️ 面對 4.5bb 每次都只跟。BTN 真的遇到過牌全下時，要把這手最大同花聽牌拿掉，留下會推的那些 AK。',
    ],range:grid('973，BTN 打 4.5bb，大盲的 AKs 會不會過牌加注？','AKs',{'BB 對 4.5bb':'c30-BB3-9h7h3d-X-vs-R4p5'})},
    {title:'把更多詐唬算進去，哪一手聽花值得跟注？',explains:['ring-three-two-hearts-ace','ring-three-king-pairs-four'],paragraphs:[
      '同樣的問題也適用於大盲直接下注。60bb，UTG+1 開池，跟大盲的 10.3bb。A❤️A🔷4❤️，假設對手打半池，跟完都能直接看到攤牌，需要 25% equity。若大盲只拿帶 A 的牌打，K❤️Q❤️ 有 24.8%，8❤️7❤️ 只有 23%。現在把他翻前 3bet 的同花聽牌也全放進來。',
      '拿 K❤️Q❤️ 對上新增的牌，補花能贏，兩邊都沒補到也有機會靠 K 踢腳贏。拿 8❤️7❤️ 卻可能兩頭落後。結果前者提高到約 34%，後者仍只有 23%。面對更常詐唬的人，值得先調高跟注頻率的，是直接贏過這批詐唬的牌。',
      '一樣在 60bb，LJ 跟大盲的 10.3bb，K🔷K☘️4❤️ 碰到四分之一池，若能直接攤牌，打平需要約 17%。假設他原本只拿 Kx、4x 和口袋對打，再把其餘 Ax 也加進去。A♠️4♠️ 可以贏 AQ，equity 從約 11% 提高到 35%。A♠️5♠️ 卻只有一對 K 帶 A 踢腳，從約 8% 升到 15%，連免費看完兩張都還不夠。',
    ],chart:exhibit('ring-three-two-hearts-ace',2,'AA4 的半池練習只改大盲下注的手牌。還要面對第二槍時，得再考慮自己能不能看到河牌。',2)},
    {title:'對手如果再打一槍，哪些轉牌會讓你多跟一次？',explains:['ring-three-eight-heart','ring-three-paired-seven','ring-three-queen-turn'],paragraphs:[
      '50bb，BTN 跟大盲的 9.8bb，Q❤️Q🔷7❤️ 拿 A♠️7♠️。翻牌還贏 A❤️K🔷，轉牌 A☘️ 卻變成兩家都是 A 和 Q 兩對，對方的 K 踢腳贏。這張 A 幫你反超 JJ、KK，卻讓 AK 從可能繼續詐唬的牌，變成有能力向你拿價值的牌。',
      '同樣是 50bb，跟小盲的 9.2bb，在 9❤️3🔷2❤️ 拿 8❤️8♠️。轉牌 A❤️ 對上 A♠️K🔷 有九張紅心、兩張 8 能贏。把對方的 K 換成 K❤️，紅心全部沒用，只剩兩張 8。已經落後時，會反過來讓自己多跟一注的牌尤其要小心。',
      '80bb，BTN 跟小盲的 10.3bb，K🔷J❤️8❤️ 拿 A♠️T🔷，連補到順子都要看花色。對手拿 K❤️K☘️，轉牌 Q♠️ 讓你領先，還要躲十張讓公牌成對的河牌。如果轉牌是 Q❤️，河牌再來紅心也會輸。越深、後面還能打的金額越大，翻牌就越要分清楚這幾種結果。',
    ],chart:exhibit('ring-three-paired-seven',4,'QQ7 轉牌 A，A7 對 AK 僅剩兩張 7 能獨贏，另外兩張 Q 和最後一張 A 平分。',1)},
    {title:'反過來，哪些強牌希望詐唬繼續下注？',explains:['priced-three-straight','priced-three-jack-ten','blind-check-straight'],paragraphs:[
      '回到 30bb，BTN 跟到 8.2bb。J❤️9🔷7☘️，T♠️8♠️ 是最大順。大盲打半池 8.95bb，BTN 整體約 51% 推，T8s 卻幾乎都跟。比它弱的 9♠️9☘️ 約 97% 推，J♠️T♠️ 更是每次都推。',
      '大盲拿 QQ 很願意跟你打光。問題出在其他牌。轉牌來 K，JT 已經輸給 KQ。你若拿 T8，對手的 KQ 反而從一手沒中的高牌變成可能願意跟注的頂對。只是這張 K 也讓 QT 做出更大的順子，不能再把自己當成最大順。對手若拿沒中的牌再打一槍，這也是跟注才有的收益。手裡越多牌能在轉牌放心繼續，越不急著讓他現在就棄牌。',
      'J❤️8❤️8🔷 也能看到類似的差別。大盲打 4.5bb，T♠️8♠️ 跟注比推多賺約 1.20bb。J♠️T♠️ 則幾乎都加注，但跟注、加到 13.4bb 和推的 EV 相差只有約 0.01bb。這裡適合記三條願意留在跟注，JT 的精確頻率可能受收斂誤差影響。',
    ],chart:exhibit('priced-three-straight',1,'J97 彩虹面碰到半池，頂對加卡順和暗三條都常推，最大順卻幾乎不推。',1)},
  ],
  rule:'看到過牌，先看對手願意用哪些強牌等你下注。拿聽牌面對加注，找出他會用哪些還沒成牌的組合推，你目前贏不贏得過它們。若連詐唬也在壓制你的聽牌，算進更多詐唬，未必足以讓跟注變好。',
};
