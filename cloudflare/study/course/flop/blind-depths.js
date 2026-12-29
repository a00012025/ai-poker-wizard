import {dealReport,grid,exhibit,reportBets} from './evidence.js';

export const blinddepth={
  id:'small-depth-fives',unit:'core-bvb',sources:[
    'small-depth-sevens','small-depth-royal','small-depth-midpair','small-depth-wheel',
    'small-depth-house','small-depth-nines','small-depth-kings','small-depth-pairs',
    'small-depth-broadway','small-depth-hearts','small-depth-density','small-depth-jacks',
    'small-depth-flush','small-depth-check','ring-single-low-straight',
  ],
  title:'從 17bb 到 100bb，哪些牌會回到大盲的平跟範圍？',
  intro:'小盲開池，大盲跟注。17bb，在 A55 拿 99，可能比在 Q55 更安心。40bb，換成 AA2，反而要記得大盲有一手 30bb 幾乎找不到的葫蘆。把碼量往上調，翻前原本會全下的那批牌，正好能幫忙記住翻牌哪些地方要跟著改。',
  ...dealReport({depth:17,pot:'SRP',opener:'SB',defender:'BB'},{hero:'SB',board:'Ah5h5d'}),
  nodeIds:['c17-SB','c17-BB-SB'],focus:'99',holding:'9c9s',
  sections:[
    {title:'17bb，小盲拿 A9o 直接全下，大盲也會推嗎？',explains:['small-depth-royal'],paragraphs:[
      '小盲拿 A9o 直接推，大盲面對 2.5bb 也直接推。A 可以擋到一些願意跟注全下的強牌，現在收下底池，也讓對手沒機會靠兩張還有勝率的牌反超。Q9o 卻不同，小盲約一半開到 2.5bb，大盲遇到這個尺寸全部跟注。',
      '翻出 Q❤️5❤️5🔷，大盲還有 Q9o、Q8o、Q7o 和 Q6o。把 Q5 的葫蘆另外算，大盲用 Q 配上一對 5 做成兩對的機會約 17%。換成 A❤️5❤️5🔷，A9o 到 AKo 都沒平跟，只剩約 3% 是 A 和 5 兩對。',
    ],range:grid('17bb，從 A9o 和 Q9o 看兩家怎麼分配全下和跟注','A9o',{'SB 開池':'c17-SB','BB 對 2.5':'c17-BB-SB'}),
    chart:exhibit('small-depth-fives',2,'小盲也有很多 A 在翻前全下，但留在 2.5bb 開池裡的比例仍然比大盲平跟後高。',1)},
    {title:'對 99，A 是比較安全的高張',explains:['small-depth-midpair'],paragraphs:[
      '小盲拿 9☘️9♠️，Q55 對平跟範圍約有 60% equity，A55 反而有 70%。換成 KK 卻都在 82% 左右。Q9 從領先 99 變成落後，對 KK 則兩次都落後。牌面變化對中間那批口袋對影響特別大。',
      '看回小盲的下注，Q55 打四成底池以內約 36%，A55 已經有 86%。同樣兩張 5，兩邊的 55 都在翻前全下。這次小注的差別，往下數哪家更常配到那張高牌，就比找四條更有用。',
    ],chart:exhibit('small-depth-fives',5,'兩張牌面主要都打小注。改變的是有多少牌適合一起用這個尺寸。',1)},
    {title:'25 到 35bb，A9o 回來以後誰最有感？',paragraphs:[
      '25bb，小盲的 A9o 約 99% 直接推。35bb 已經改成約 62% 開到 3.5bb，其餘 limp。翻牌 9❤️8🔷2☘️，小盲扣掉這張 9 以後，單次加注底池裡的 A9 從 2.25 組增加到約 8.54 組。',
      '大盲拿 K♠️9☘️，對小盲全部開池的牌還是約 72% equity。只跟小盲其他頂對比，卻從約 72% 降到 64%。兩家都中 9，A9 正好是唯一能靠踢腳贏 K9 的頂對。打到轉牌還有第二注時，這一段更值得回頭確認。',
    ],range:grid('小盲拿 A9o，換深度後從直接全下改成哪幾種打法？','A9o',{'25bb':'c25-SB','35bb':'c35-SB'}),
    chart:exhibit('small-depth-nines',3,'K9 對所有開池牌的勝率幾乎沒變，差別集中在同樣中頂對的情況。',1)},
    {title:'30 到 50bb，AA 離開平跟，22 剛好補進來',paragraphs:[
      '小盲都開 3.5bb。30bb，大盲 AA 全跟，22 完全不跟。40bb，AA 只剩約 4% 跟注，22 卻每次都跟。跟注一樣只要補 2.5bb，拿 22 直接推得多冒十個大盲的風險，拿 AA 則開始更常用 3bet 提早把底池做大。',
      '40bb，A🔷A☘️J❤️ 換成 A🔷A☘️2❤️，大盲多了 22 的葫蘆。等到小盲過牌，BB 的小注從約 16% 增加到 37%。但這兩張小盲都約九成先打。每一百次翻牌，大盲真的能先打的次數，只從約三次變成四次多。',
    ],range:grid('面對 3.5bb，切換 AA、22，找出兩端交換打法的深度','22',{'30bb':'c30-BB-SB','35bb':'br-c35-SB-R3.5','40bb':'br-c40-SB-R3.5','50bb':'c50-BB-SB'}),
    chart:exhibit('small-depth-pairs',5,'這一張已經把小盲先過牌的機會算進去。',1)},
    {title:'60 到 100bb，翻出低連張還能排除超對嗎？',paragraphs:[
      '小盲開到 4bb，大盲跟。6❤️5🔷4☘️，兩個深度的小盲都有約 2% 順子、約 10% 超對。60bb 先打約 21%，100bb 卻只打約 3%。大盲拿 87s 遇到過牌，沒有理由先排除對面的大對子。打得越深，拿一對在三連張把底池造大，要承擔的後續壓力也越大。',
      '再看 J❤️6🔷2☘️ 和 T❤️6🔷2☘️。大盲拿 JJ 在兩個深度都很少平跟，TT 卻有約 44% 和 66% 平跟。T62 還多了 98、97、87 分別能靠 7、8、9 補成順子。小盲打小注從 J62 的四成多降到 T62 約兩成。只換一個點數，強牌和聽牌都要一起更新。',
    ],range:grid('大盲對 4bb，除了 JJ、TT，也看 98s 和 87s','TT',{'60bb':'br-c60-SB-R4','100bb':'br-c100-SB-R4'}),
    chart:exhibit('small-depth-jacks',5,'兩個深度都能看到同樣方向。這裡只統計四成底池以內的下注。',1)},
  ],
  rule:'小盲開池、大盲平跟，短碼先扣掉直接全下的 Axo 和小對子。打深一點，重新放回這批牌，再扣掉改去 3bet 的大對子。拿中間的對子和第二好的踢腳，最值得重算自己能向哪些牌收費。',
};

export const blind3={
  id:'reraise-depth-blind-jack',unit:'core-bvb',sources:[
    '@reraise-depth-blind-jack','@reraise-depth-blind-ace-flat','@reraise-depth-blind-lower','@reraise-depth-blind-suited',
    '@reraise-depth-blind-boats','@ring-three-gaps',
  ],
  title:'盲戰 3bet 底池，大盲有十八組超對，怎麼還是小盲先打？',
  intro:'80bb，小盲開到 4bb，大盲加到 12bb，小盲跟。底池 25bb，兩家各剩 68bb。J❤️5❤️2🔷，大盲有完整的 QQ、KK 和 AA。小盲的 A☘️J🔷 沒有紅心，碰到這些牌很難打光。可是看單 J、單 T 這組牌面，小盲平均約三分之二會領打。要理解這一注，先把兩家的頂對都算一次。',
  ...dealReport({depth:80,pot:'3bet',opener:'SB',defender:'BB'},{hero:'SB',board:'Jh5h2d'}),
  nodeIds:['d80-SB-BB-3','c80-BB-SB','c80-SB'],focus:'AJo',holding:'AcJd',
  sections:[
    {title:'兩家都約十一組頂對，為什麼小盲更常拿到？',paragraphs:[
      '先扣掉 J❤️5❤️2🔷。小盲跟到翻牌的牌約五十組，光是剛好一對 J 就有約 10.85 組。大盲用來 3bet 的牌約一百三十一組，只有約 10.83 組頂對。兩家頂對數幾乎一樣，小盲卻是五手就有一手，大盲要十二手才有一手。',
      '把超對和兩對以上都加回來，兩邊頂對以上才都到約 23%。大盲當然能拿超對打大，但也帶了大量沒中的高牌。小盲有一批能向高牌收費的 Jx，在整組牌面光是領打四成底池以內的頻率就接近一半。',
    ],range:grid('80bb，先看大盲拿什麼 3bet，再看小盲跟哪些 Jx','KJs',{'BB 對 4bb':'c80-BB-SB','SB 對 12bb':'d80-SB-BB-3'}),
    chart:exhibit('reraise-depth-blind-jack',1,'兩家都約 23% 是頂對以上，但大盲主要靠超對，小盲主要靠頂對。',1)},
    {title:'把 J 換成 A，打深後領打的規律還在嗎？',paragraphs:[
      '同樣是小盲跟 3bet，單 J、單 T 的領打從 30bb 約 16% 增加到 50bb 的 33%，80bb 約 66%。換成單 A 彩虹面，30bb 有約 23% 先打，50bb 幾乎不打，80bb 也只有不到 4%。',
      '拿 40bb 兩張翻牌對照。小盲開到 3.5bb，跟了大盲加到 9bb 的 3bet。JT5 上，小盲約 14% 頂對，大盲約 10%。換成 AT5，小盲增加到約 16%，大盲卻增加到約 30%。大盲拿來 3bet 的 Ax 在翻牌中頂對，剛才可以收費的對象，現在變成壓制你的那一批。',
    ],comparison:reportBets('固定小盲跟 3bet，比較兩組牌面的領打尺寸',
      [30,50,80].flatMap(d=>[['單 J、T','jack'],['單 A 彩虹','aceDry']].map(([name,key])=>
        [d+'bb '+name,d,'3bet','SB','BB','SB',key])),
      '30 和 50bb 都是開到 3.5bb、加到 9bb。80bb 改成 4bb、12bb。')},
    {title:'小盲增加同花牌，改的是哪一種聽牌？',explains:['ring-three-ace-ten','ring-three-red-nine'],paragraphs:[
      '35 和 40bb 都開到 3.5bb、跟到 9bb。小盲的 J9 都有六組多，J9s 卻從約 1.56 組增加到 3.84 組。固定 Q❤️T❤️4🔷，同樣等一張 K 或 8 補順，40bb 更常同時聽花。',
      '對 A♠️A☘️，J♠️9🔷 約有 33% equity，J❤️9❤️ 有約 55%。若轉牌 2☘️，後者還有九張紅心和六張不重複的順子牌。對手拿到 A❤️K❤️，紅心反而大多幫到對手。判斷強聽牌能不能打光，還得數大盲 3bet 裡的高張同花牌。',
      '換大盲拿 A🔷K♠️ 看 60bb 的 AT5。翻牌 A❤️T❤️5🔷，對小盲的 K☘️Q☘️ 有 83% equity，對 K❤️Q❤️ 卻只剩 54%。自己的 K 換成 K❤️，兩次都擋掉一組 KQs，這一次才真的擋到同時聽花聽順的那一組。',
    ],range:grid('同樣面對 9bb，J9s 和 J9o 各剩多少組能跟？','J9s',{'35bb':'br-c35-SB-R3.5-R9','40bb':'br-c40-SB-R3.5-R9'}),
    chart:exhibit('reraise-depth-blind-suited',1,'分開看同花和不同花，才看得到小盲同時聽花、聽順的機會有沒有改變。',1)},
    {title:'876 上，順子多了，最大順卻少了',explains:['ring-three-queen-nine'],paragraphs:[
      '8❤️7🔷6☘️，從 30bb 到 80bb，小盲所有順子的比例從 5.6% 增加到約 6.6%，最大順 T9 卻從約 4.1% 降到 2.1%。30bb 的 T9o 開池以後還能跟到 9bb，80bb 跟不起 12bb，T9s 又有七成多一開始就 limp。',
      '大盲那邊剛好相反。30bb 沒有 T9 加到 9bb，80bb 有約 1.72 組 T9s 加到 12bb。小盲的 5❤️4❤️ 對大盲全部 3bet 的牌都有九成左右 equity，遇到 T♠️9♠️ 卻只剩約 5%。打深後最該確認的是對方手上還有沒有更大的順。',
      '反過來，拿大順想向小順收費，也要確認對方能拿到幾組。50bb，K❤️J🔷T❤️ 上大盲拿 A♠️Q🔷，小盲開到 3.5bb 再跟到 9bb，還有約 2.16 組 Q9。轉牌再來紅心，原本想留住的 Q❤️9❤️ 就已經成花了。',
    ],range:grid('面對開池，換大盲看 T9s 會不會加注','T9s',{'30bb':'c30-BB-SB','80bb':'c80-BB-SB'}),
    chart:exhibit('reraise-depth-blind-lower',2,'兩家都算進翻牌的 T9，包含小盲的開池率和面對 3bet 的跟注率。',1)},
    {title:'練習順序也要看走到這裡的機會',explains:['reraise-depth-blind-ace-flat'],paragraphs:[
      'A❤️9🔷7☘️，小盲過牌，大盲在 20 和 50bb 都有約 98% 以上下注。20bb 小盲開 3bb，大盲約 13% 直接全下，加到 6.5bb 卻只有約 0.5%。50bb 小盲開 3.5bb，大盲加到 9bb 約 13%，幾乎不直接推。',
      '同樣從棄牌到小盲開始，50bb 走到大盲 3bet、小盲跟注看翻牌的機會，估計是 20bb 的二十多倍。想先練大盲的 c-bet 和小盲的領打，從常碰到的 50bb 開始，短碼再回去檢查哪些牌在翻前已經打光。',
    ],chart:exhibit('reraise-depth-blind-ace-flat',1,'這裡只估計翻前行動走完的機會，還沒有指定要翻到 A97。')},
  ],
  rule:'盲戰 3bet 底池先比兩家頂對占自己的範圍多少，再把超對和順子加回來。前者幫你判斷能不能常打小注，後者決定對手願意把底池做大時，自己還能靠哪些牌繼續。',
};
