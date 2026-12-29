import {unit,grid,figure} from './evidence.js';

export const openerSeat=unit('core-threebet',[
  {
    id:'three-button-price',sources:'three-pair-split three-jack-ten',
    focus:'K8o',holding:'Ks8d',replayFrom:'br-d10-BTN-BB-2-RAI',
    title:'BTN 開池後面對 BB，從 10 到 50bb 分開看「能開、能推、能跟」',
    intro:'10bb，BTN 拿 K8o 約 94.5% 直接全下，只有 5.5% 開到 2bb。這時遇到大盲全下，跟注剛好打平。到 12bb，K8o 每次開到 2bb，卻已經不能跟注全下。先從相差兩個大盲的價格開始，再看中對子和同花連張如何分配。',
    sections:[
      {title:'10bb 變成 12bb，K8o 的勝率幾乎沒動',
        paragraphs:[
          '10bb，SB 棄牌，BTN 還要補 8bb，最後分 21.5bb，約需 37.21%。原解的跟注和棄牌剛好打平。12bb 時改補 10bb 分 25.5bb，需要 39.22%，K8o 從原解回推只有約 37.05%，跟注要虧 0.55bb。',
          'BTN 整體開到 2bb 的頻率從約 1.4% 增加到 10.4%，開到 2bb 後再跟大盲全下的比例卻從 59% 降到 47%。到了 17bb，約四分之一的手牌會開到 2bb，遇推後只跟四成左右。開到 2bb 的牌越來越多，其中也有越來越多牌會對全下棄牌。不能把 2bb 這個尺寸用得更多，當成 BTN 整體入池率上升。光是 10bb 到 12bb，直接全下就從 37.6% 降到了 27.3%。'
        ],range:grid('BTN 開到 2bb，BB 推，沿著碼量看 K8o','K8o',{'10bb':'br-d10-BTN-BB-2-RAI','12bb':'br-c12-BB-BTN-RAI','14bb':'br-c14-BB-BTN-RAI','17bb':'br-c17-BB-BTN-RAI'}),chart:figure('three-button-price',3,'只是多兩個大盲，K8o 跟注就從打平變成虧 0.55bb。')},
      {title:'35bb 的 33 能推回去，卻不能跟注全下',
        paragraphs:[
          'BTN 開到 2.2bb，BB 加到 8.8bb。33 平跟要虧 0.26bb，直接推卻比棄牌多約 0.01bb。98s 平跟多賺約 0.12bb，直接推反而要虧 1.11bb。',
          '看 BB 的 KJo 和 A9o。兩手對 33 都有接近一半的勝率，但遇到 BTN 整體的反推範圍，跟注分別要虧 0.42 和 1.14bb。33 推能打掉這些有兩張高牌的對手。98s 平跟則能帶著位置看翻牌，留住中對和聽順、聽花的機會。',
          'BB 一開始就推，33 跟要虧約 2.58bb，98s 跟也虧約 1.61bb。兩手剛才能靠推或平跟賺錢的理由，現在都不適用。'
        ],range:grid('35bb，同一個 BTN 開池，BB 用兩個不同尺寸 3bet','33',{'加到 8.8bb':'br-c35-BB-BTN-R8.8','推 35bb':'br-c35-BB-BTN-RAI'})},
      {title:'碼量加深，BB 把哪些牌從全下移出去？',
        paragraphs:[
          '30bb，BB 對 BTN 加到 8.2bb 約 7%，推約 11.6%。到 50bb，BB 加到 9.8bb 的頻率增加到 14.5%，直接推只剩 2.1%。',
          '拿 TT 看，30bb 直接推比一般 3bet 多賺約 0.11bb。到 35bb，改成一般 3bet 多賺約 0.12bb，99 兩種打法打平，77 還是推多賺約 0.10bb。夠強的對子可以先加注，再讓對方決定要不要推回來。'
        ],range:grid('這次看 BB 的 TT 和 AJo 會不會直接推','TT',{'30bb':'c30-BB-BTN','35bb':'c35-BB-BTN','50bb':'c50-BB-BTN'})},
      {title:'到了 50bb，拿 JTs 跟注全下竟然比 KQs 賺，先找 AJo 和 AQo',explains:['three-jack-ten'],
        paragraphs:[
          '35bb，BB 有十二組 AJo、約 6.9 組 AQo 推。到了 50bb，AJo 剩不到兩組，AQo 卻還有約 5.46 組。這次少掉的主要是 AJo。',
          'JTs 對 AJo 被壓踢腳，估計只有約 33% 勝率。對 AQo 還有約 40%。KQs 正好相反，對 AJo 有約 44%，對 AQo 卻只剩約 30%。同一批牌離開全下範圍，兩手得到的好處和損失不同。',
          '回到完整解，35bb 的 KQs 跟注多賺約 1.92bb，JTs 只多賺約 0.17bb。50bb 的 JTs 跟注多賺約 0.93bb，KQs 已經接近打平。這個順序仰賴 BB 真的用這些牌推。'
        ],chart:figure('three-jack-ten',0,'固定 BTN 對 BB，兩桌只有在 BB 選擇推到底時，才比較這兩手跟注的收益。')}
    ],
    rule:'BTN 開池後，先分清楚大盲的尺寸有沒有留下反推空間。短碼拿邊緣牌先算跟注價格，中碼看能打掉哪些高牌，深碼則檢查大盲直接推的範圍裡還有多少會壓住自己踢腳的牌。'
  },
  {
    id:'three-utg-queen',sources:'three-utg-ten three-hijack-price three-hijack-sizes',
    title:'UTG 和 HJ 遇到盲位 3bet，哪些牌的攤牌勝率高，平跟卻不賺？',
    intro:'25bb，UTG 開到 2.1bb。SB 加到 7.1bb，AQs 每次推。換成 BB 加到 7.5bb，AQs 幾乎每次跟。只差 0.4bb，真的需要為兩個盲位分別記一種打法嗎？',
    sections:[
      {title:'AQs 的頻率差得多，EV 差得少',
        paragraphs:[
          '面對 SB，UTG 平跟多賺約 2.59bb，推多賺 2.61bb。面對 BB，跟和推都約賺 1.94bb。對兩個位置能賺的數字差了約 0.65bb，但各自比較跟和推，差距都不到 0.03bb。',
          '對照盲位的牌。拿 AQs 推，SB 先加到 7.1bb 再跟注全下的 AK 約 3.11 組、AJ 約 1.49 組。BB 先加到 7.5bb 再跟注全下，AK 約 4.96 組，AJ 一組都沒有。對 SB 推還可能讓更小的 Ax 跟注，對 BB 推則更常遇到更大的 A。'
        ],range:grid('UTG 開到 2.1bb，分別面對 SB 和 BB 的 3bet','AQs',{'SB 7.1bb':'br-d25-UTG-SB-2-R7.1-F','BB 7.5bb':'br-c25-BB-UTG-R7.5'}),chart:figure('three-utg-queen',1,'同一桌先比較跟和推，才能知道自己改用另一種打法會少賺多少。')},
      {title:'把 AQs 換成 ATo 和 KTs，就有值得優先記的差別',explains:['three-utg-ten'],
        paragraphs:[
          '對 SB 的 3bet，ATo 直接攤牌約有 41% 勝率，KTs 約 37%。對 BB 分別約 43% 和 40%。如果只看這裡，會以為 ATo 更能跟。',
          '實際上 ATo 對 SB 跟要虧 0.20bb，對 BB 也只能打平。KTs 卻分別能賺 0.31 和 0.61bb。即使翻牌後 A 高還領先，對手也可能在轉牌再打第二槍，讓 ATo 棄牌。遇到 AK、AQ 時，中 A 又有反向隱含賠率。KTs 多了能靠同花聽牌繼續的翻牌。',
          '把 ATo 換成 ATs，對兩盲跟注分別約賺 0.71 和 0.94bb。固定點數只換同花，差距比前面 AQs 跟或推明顯得多。'
        ],range:grid('看看兩盲的 AKo、AJo 各用哪些尺寸','AKo',{SB:'d25-UTG-SB-2',BB:'c25-BB-UTG'}),chart:figure('three-utg-ten',2,'比較的是跟注後包含翻後決策的完整收益。直接攤牌的勝率沒有把這些決策算進去。',1)},
      {title:'換成 HJ，3bet 變便宜，ATo 竟然沒有更好跟',explains:['three-hijack-price'],
        paragraphs:[
          '35bb，HJ 開到 2.2bb，SB 加到 8.3bb，BB 棄牌。HJ 要補 6.1bb，占跟注後 18.6bb 底池的 32.8%。40bb 時 HJ 開到 2.3bb，SB 加到 7.8bb。這次要補 5.5bb，占跟注後底池的 31.25%。T9s 平跟從打平變成多賺約 0.21bb。ATo 卻從多賺 0.04bb 變成打平。',
          '你拿 ATo，先扣掉手上的 A。35bb 時，SB 加到 8.3bb 的牌裡有約 3.38 組 AJo、沒有 AQo。40bb 加到 7.8bb，卻有約 5.81 組 AJo 和 2.70 組 AQo。這兩手合計占這個尺寸的比例從 4.3% 增加到 9.2%。ATo 中 A 仍輸踢腳的機會也跟著增加，不能光看補得少就放寬平跟。'
        ],chart:figure('three-hijack-price',1,'底池價格改善時，分開看同花連張和容易被壓踢腳的不同花 Ax。')},
      {title:'固定 40bb，BB 從 9.3bb 改加到 14bb',
        paragraphs:[
          '碼量同樣是 40bb。大盲加到 14bb，HJ 平跟從約 45% 降到 16%，推從約 10% 增加到 18%。大部分原本想平跟的邊緣牌改成棄牌。例如 AJo 和 T9s，面對 14bb 再跟就分別虧 0.09bb 和 0.50bb。',
          '再看 JJ。面對 9.3bb，推或跟幾乎打平。面對 14bb，推卻比跟多賺約 0.76bb。為什麼想現在打光？大盲加到 14bb 的 AKo、AQo 都會跟注全下，JJ 對這兩手稍微領先。更重要的是，88、99、TT 合計約 10.5 組，也全部會跟。',
          '把這些較小的對子放回去，JJ 被跟時的單挑勝率估計有 61.1%。推可以直接向這些牌拿價值。再往上換成 AA，平跟卻比推多賺約 0.55bb。牌力更強，也要把平跟的收益一起拿來比。'
        ],range:grid('HJ 面對 BB 兩個尺寸，切換 JJ、T9s 和 AJo','JJ',{'9.3bb':'br-c40-BB-HJ-R9.3','14bb':'br-c40-BB-HJ-R14'})}
    ],
    rule:'盲位的 3bet 尺寸改變，先比較平跟要補多少，再看哪些高張跟著換尺寸。容易被壓踢腳的牌和同花連張要分開估。拿強牌時，把推和平跟的收益擺在一起，優先記差距明顯的決定。'
  },
  {
    id:'three-lojack',sources:'three-facing-twenty-one',
    title:'100bb，LJ 拿 KJs，為什麼面對 HJ 比面對 BTN 更常 4bet？',
    intro:'LJ 開到 2.3bb，分別讓 HJ、CO 和 BTN 加到 8bb，其餘玩家都棄牌。LJ 拿 KJs，加到 21bb 的比例從 72.5% 降到 46.5%，再降到 26.5%。同樣是補 5.7bb 看翻牌，為什麼 KJs 面對 BTN 更常平跟？',
    sections:[
      {title:'先固定 LJ 開池，看 HJ 和 BTN 怎麼處理 KQo',
        paragraphs:[
          'HJ 約 7.9% 加到 8bb，BTN 約 8.3%。先別看總數，直接找 KQo。HJ 約 36% 平跟，其餘加到 8bb。BTN 則有 72% 平跟，讓加到 8bb 的 KQo 從約 7.7 組降到 3.4 組。',
          '同一手 KQo，在 HJ 先跟還得經過 CO、BTN 和兩盲。到了 BTN，後面只剩兩盲，翻後也一定有位置。能留下更多 KQo 平跟，3bet 裡自然少了一批讓 KJs 中 K 仍可能落後的牌。',
          'AJo 也是類似的變化。HJ 約一半加到 8bb，BTN 只有兩成多。這次少掉的，是讓 KJs 中 J 也可能輸踢腳的牌。'
        ],range:grid('LJ 開池，對照 HJ、CO 和 BTN 的 KQo 與 AJo','KQo',{HJ:'d100-LJ-HJ-2',CO:'d100-LJ-CO-2',BTN:'d100-LJ-BTN-2'})},
      {title:'面對 BTN，平跟多賺了多少？4bet 又能打掉幾組 KQo？',
        paragraphs:[
          'KJs 跟 HJ 的 8bb 多賺約 0.96bb，跟 BTN 卻能多賺 1.40bb。換成 JTs，對 HJ 平跟約賺 0.38bb，對 BTN 約 0.32bb。同樣是後位加注，並非所有同花牌都變好跟。',
          '再看回加到 21bb。扣掉手上的 KJs，對 HJ 能打掉約 5.76 組 KQo、4.77 組 AJo。對 BTN 只剩約 2.51 組 KQo、1.55 組 AJo。這兩群會壓住 KJs 的牌，在 BTN 的 3bet 裡本來就比較少。',
          '最後比較 KJs 的兩個選項。對 HJ 加到 21bb 比跟只多賺 0.001bb，對 BTN 則少賺約 0.003bb。兩個位置都能混合，適合記的是 4bet 的目標怎麼變。'
        ],range:grid('換回 LJ，除了 KJs，也看 AJo 能不能繼續','KJs',{'對 HJ':'br-d100-LJ-HJ-2-R8-F-F-F-F','對 CO':'br-d100-LJ-CO-2-R8-F-F-F','對 BTN':'br-d100-LJ-BTN-2-R8-F-F'}),chart:figure('three-lojack',4,'同樣一手 KJs，對 HJ 能打掉更多壓踢腳的牌。',1)},
      {title:'換到 HJ，為什麼拿 KQo 要棄，KQs 可以跟？',
        paragraphs:[
          '現在輪到 HJ 面對 21bb。補 13bb，跟完底池 44.5bb，占約 29.2%。KQo 和 KQs 都擋掉一半 KK 和 QQ，都沒有擋到 AA。單算攤牌，兩手估計各有 34.2% 和 37.6%。',
          '但翻牌後還各有 79bb。KQo 跟注要虧 0.70bb，KQs 卻約賺 1.78bb。想像翻牌 K☘️9♠️2♠️，對手拿 A❤️K🔷。K♠️Q❤️ 中頂對仍然落後，同花要等轉牌、河牌連出黑桃。K♠️Q♠️ 除了中 Q，再一張黑桃也有機會反超。遇到壓力能不能繼續，會影響看到後兩張牌的機會。'
        ],range:grid('LJ 4bet 到 21bb，換邊看 KQo 和 KQs','KQo',{HJ:'br-d100-LJ-HJ-2-R8-F-F-F-F-R21',CO:'br-d100-LJ-CO-2-R8-F-F-F-R21'})},
      {title:'再比較 AJo 和 77，阻擋越多的牌未必越能跟',
        paragraphs:[
          '拿 AJo 能讓 AA 從六組剩三組，77 幾乎沒有擋住任何大牌。兩手對 LJ 加到 21bb 的範圍，單挑估計都有約 37.8% 勝率。HJ 平跟 AJo 卻要虧 0.39bb，拿 77 跟反而多賺 1.26bb。',
          '77 中暗三條，能從 AA、KK 拿到很大的價值。AJo 中 A，對 AK 或 AQ 仍要擔心反向隱含賠率。碼量還深時，平跟除了阻擋牌和眼前的價格，也要看哪些翻牌能繼續向對手拿價值。'
        ],chart:figure('three-facing-twenty-one',3,'這四手單算攤牌都高於 29.2%，真正跟注能賺錢的卻只有 KQs 和 77。')}
    ],
    rule:'面對相近頻率的 3bet，找出哪些比自己好的同類牌留在平跟，哪些會被 4bet 打掉。換成自己跟 4bet，則先看還剩多少碼量，再確認中一對或聽牌後有多少機會繼續打。'
  }
]);
