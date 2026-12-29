import {unit,grid,figure} from './evidence.js';

export const tinyRaises=unit('core-short-rfi',[
  {
    id:'tiny-price-six-jack',sources:'@tiny-price-six-jack tiny-price-seven-king tiny-price-seven-jack',
    focus:'QJo',holding:'QsJd',replayFrom:'br-d6-UTG+1-SB-2-RAI-F',
    title:'只剩 6 到 7bb，為什麼偶爾開到 2bb，遇到全下卻幾乎都跟？',
    intro:'6bb，UTG+1 拿 QJo 開到 2bb，SB 推，跟注能多賺 1.35bb。換 BB 推，跟注也能多賺約 0.97bb。這能不能用來支持 QJo 每次都開到 2bb？先把拿牌當下和已經投入 2bb 之後的收益分開。',
    sections:[
      {title:'已經開到 2bb，剩下四個大盲要爭多大的底池？',explains:['tiny-price-six-twos','tiny-price-six-eight','tiny-price-seven-king'],
        paragraphs:[
          '先固定只有一家全下，其他人都棄牌。若是 LJ、HJ、CO 或 BTN 推，兩家各投入 6bb，再加兩盲和前注，底池 14.5bb。補 4bb 只需約 27.6% equity。',
          '換 SB 推，原本桌上 0.5bb 的小盲也算在他的 6bb 裡，跟注門檻提高到 28.6%。BB 推，門檻再提高到 29.6%。所以同樣是對手推 6bb，換位置連價格都會變。',
          'QJo 面對不同位置的全下，跟注比棄牌多賺約 0.97 到 1.35bb。價格最便宜的是前面四家，跟注最賺的卻是面對小盲。這次要從對手怎麼選牌找原因。',
          '比較剩下幾組就知道這種情況有多罕見。6bb，LJ 的 22 和 JTo 都只有 0.5% 開到 2bb，分別留下 0.03 組和 0.06 組。換 HJ 拿 K7s 或 7bb 的 UTG 拿 KTs，同樣的 0.5% 只剩 0.02 組。'
        ],chart:figure('tiny-price-six-jack',2,'UTG+1 已經開到 2bb，只剩一家全下。SB 推時 QJo 跟注最賺，BB 推時則最少。')},
      {title:'SB 和 BB 都推 KJo，QJo 還能跟嗎？',
        paragraphs:[
          '扣掉自己的 QJo，LJ 和 HJ 沒有 KJo 推回來。兩盲卻各有九組 KJo 推，這些牌都能壓制你的 J。光看這一手，似乎不應該最想遇到 SB 推。',
          'SB 約 22% 推，BB 約 20%，LJ 卻只有約 13%。LJ 每次都棄牌的 QTs，SB 約有 63% 會全下。碰上 QTs，兩家都中 Q 時，QJo 就靠踢腳領先。再看 44，LJ 每次棄牌，SB 每次全下，QJo 仍然有兩張高牌能反超。'
        ],range:grid('UTG+1 開到 2bb，先比 KJo，再切到 QTs 和 44','KJo',{LJ:'d6-UTG+1-LJ-2',SB:'d6-UTG+1-SB-2',BB:'d6-UTG+1-BB-2'})},
      {title:'為什麼跟注能多賺 1bb，拿到 QJo 卻很少開到 2bb？',
        paragraphs:[
          '回到 UTG+1 還沒入池時。QJo 直接推有 0.129bb，開到 2bb 則有 0.126bb。兩種打法的 EV 只差 0.003bb，可能只是收斂誤差，實際上約 99% 直接推。十二組 QJo 裡只剩 0.12 組會先開到 2bb。',
          '6bb 換成 LJ，22 只有 0.03 組、JTo 約 0.06 組開到 2bb。被 HJ 推回來，兩手跟注卻分別能多賺約 1.99bb 和 0.93bb。',
          '7bb 的 LJ 也一樣。JTo 開到 2bb 比直接棄牌還少賺 0.006bb，已經開了再被 CO 推，跟注就比當下棄牌多賺 0.93bb。前一個決定是在比較要不要先投入 2bb，後一個決定只要考慮剩下 5bb。',
          '選開池尺寸時，還要算對手全部棄牌、平跟、同時有兩家繼續等情況。單挑面對全下時跟注很賺，只算到了其中一個結果。'
        ],range:grid('7bb，LJ 先怎麼入池？已經開到 2bb 又遇到 CO 推呢？','JTo',{'LJ 入池':'c7-LJ','LJ 對 CO 全下':'br-d7-LJ-CO-2-RAI-F-F-F'},2)},
      {title:'換到 CO 拿 55，開池位置越後就越適合推嗎？',explains:['tiny-price-six-fives'],
        paragraphs:[
          '6bb，CO 拿 55。面對 UTG+1 開到 2bb，全下比棄牌少賺 0.044bb。把開池者換成 LJ，CO 全下多賺 0.018bb。再換 HJ 開池，CO 全下卻又虧 0.074bb。',
          '最小加注本來就少見，開池者多留下幾組強牌，就可能讓 55 從全下改成棄牌。拿 66，CO 面對三個位置的開池，全下都比棄牌多賺至少 0.1bb。再換成大盲拿 55，面對 UTG+1 開到 2bb，直接全下有 0.787bb，平跟也有 0.788bb。兩種防守都值得，差距小到可能只是收斂誤差。'
        ],chart:figure('tiny-price-six-fives',0,'CO 和 BTN 的 55 只對 LJ 推略賺。這六格都在打平附近。')}
    ],
    rule:'短碼已經開池再被推，先把要補的數量除以最後底池。回頭檢討第一個動作，另外比較直接推、開池和棄牌的 EV，不能只挑開完被推那一次來判斷。'
  },
  {
    id:'tiny-price-seven-ace',sources:'@tiny-price-seven-nine',
    focus:'A7o',holding:'As7d',replayFrom:'br-d7-LJ-CO-2-RAI-F-F-F',
    title:'7 到 8bb，拿弱 A 開到 2bb，為什麼更喜歡兩盲推回來？',
    intro:'7bb，LJ 拿 A7o 開到 2bb，只有 CO 全下，跟注比棄牌多賺約 0.75bb。換成只有小盲全下，補的一樣是 5bb，最後能爭的底池還小了半個大盲，跟注的收益卻升到 1.8bb。哪些牌讓兩個位置差了 1bb？',
    sections:[
      {title:'先找自己能贏踢腳的那些 A',
        paragraphs:[
          '先記住這手牌走到這裡的機會。LJ 拿 A7o 約 98% 直接推，只有 2% 開到 2bb。接下來先把這 2% 的牌挑出來，看看有人全下以後，為什麼補 5bb 的收益會差這麼多。',
          '扣掉自己的 A7o，CO 約有 13.7 組 A2 到 A6 推，BTN 約 15 組，SB 約 37.5 組，BB 約 26.2 組。A7o 遇到這些牌，都能靠踢腳領先。',
          '再看 A8o 到 AKo 占對方全下多少。CO 和 BTN 都在三成四左右，SB 卻只有約兩成二。SB 多推弱 A，較強的 Axo 占比也一起下降。',
          '所以對 SB 跟注雖然價格稍差，拿 A7o 被更好的踢腳壓制的機會也低很多。對 BB 跟注同樣有利，收益約 1.32bb，介於 CO 和 SB 之間。'
        ],range:grid('7bb，LJ 開到 2bb，從 A5o 看誰願意推弱 A','A5o',{CO:'d7-LJ-CO-2',BTN:'d7-LJ-BTN-2',SB:'d7-LJ-SB-2',BB:'d7-LJ-BB-2'},1)},
      {title:'站到想拿 A5o 推的那一邊',
        paragraphs:[
          'CO 拿 A5o，推比棄牌少賺約 0.37bb。BTN 還虧約 0.24bb。到 SB，推能多賺約 0.20bb，BB 則多賺 0.74bb。',
          'CO 還有 BTN 和兩盲能跟進來，也沒有先付盲注。換到 SB 只剩 BB，已經付了半個盲注。BB 更是最後一家，推只要再放 6bb。即使只看大盲，直接推和平跟的收益也只差 0.002bb，所以 A5o 約 58% 推，42% 平跟。',
          '回到 LJ，A7o 面對 CO 或小盲全下都會跟注。小盲的範圍多了 A5o 這一類牌，解釋了為什麼面對他跟注更賺。'
        ],chart:figure('tiny-price-seven-ace',3,'先用棄牌當基準，確認 A5o 在哪些位置主動推有利。')},
      {title:'8bb 拿 A3o，能贏的弱 A 已經很少了',
        paragraphs:[
          '8bb，CO 開到 2bb 再被推。A3o 跟 BTN 多賺約 0.38bb，跟 SB 或 BB 則都多賺超過 1bb。這次更弱的 Axo 只剩 A2o，要從別的地方找原因。',
          '看 KQ、KJ、QJ、KT、QT、JT 這六手不同花牌。扣掉 A3o，BTN 推不到九組，SB 推約 48 組，BB 推約 57 組。BTN 只推其中一部分 KQo。兩盲卻連 KJo、QJo 都推。兩家都沒中對，A3o 很多時候光靠 A 高就能贏。',
          '兩盲也多推了不少比 A3o 大的 Ax。把這些變化一起算進去，A3o 對 BTN 全下約能分回 34.5%，對兩盲約四成，還是改善了不少。'
        ],range:grid('8bb，CO 開到 2bb，從 KQo 和 QJo 找到兩盲多推的高張','KQo',{BTN:'d8-CO-BTN-2',SB:'d8-CO-SB-2',BB:'d8-CO-BB-2'})},
      {title:'換成 Q9s 和 J9s，剛才喜歡看到的 KQ 反而有麻煩',explains:['tiny-price-seven-nine','tiny-price-eight-queen'],
        paragraphs:[
          '8bb，LJ 拿 Q9s 開到 2bb。BTN 拿 KQo 面對這次開池都不推，SB 和 BB 卻每次推。Q9s 遇到 KQ，即使中 Q 也要輸踢腳。這次跟 BTN 賺約 0.75bb，跟 BB 只賺約 0.42bb。',
          '7bb 的 CO 拿 J9s，被 BB 推也要面對更多 K9o、Q9o。不過跟注仍能多賺約 0.89bb。看見幾手壓制自己的牌，還要算其他能贏的牌，以及跟注時只需要再補 5bb 的價格。'
        ],chart:figure('tiny-price-eight-queen',1,'這桌是 LJ 拿 Q9s。跟注收益最高的是面對 BTN，兩盲推得更多，卻沒有讓 Q9s 更賺。')}
    ],
    rule:'弱 A 開完被推，先看自己贏踢腳的 Ax。踢腳已經接近最小，就看對手會不會把 KQ、KJ、QJ 也推進來。換成 Q9s，原本 A 高喜歡看到的高張可能反過來壓制自己。'
  },
  {
    id:'tiny-price-nine',sources:'@tiny-price-nine @tiny-price-nine-ten jam-early-short',
    title:'9bb，UTG 開到 2bb 遇到全下，為什麼跟 Q9s 卻棄 A9o？',
    intro:'UTG 開到 2bb，UTG+1 推 9bb，後面都棄牌。拿 A9o 可以擋掉對手幾組 AK、AJ，卻要棄牌。Q9s 一組 AK 都沒擋到，跟注還能賺 0.28bb。阻擋效應只回答你比較少遇到什麼，還沒說明真的遇到以後能分回多少。',
    sections:[
      {title:'先確認兩手都能走到這個決定',
        paragraphs:[
          'UTG 的 A9o 約 4.2 組開到 2bb，Q9s 約 0.94 組。這時 UTG+1 直接推，其他人棄牌。UTG 再補 7bb，兩家加上盲注和前注一共 20.5bb。打平需要約 34.1% equity。',
          'A9o 面對這一段全下，跟注少賺 0.058bb。Q9s 跟注多賺 0.283bb。把兩個收益分別加回要補的 7bb，再除以 20.5bb，兩手平均分回約 33.9% 和 35.5%。'
        ],range:grid('UTG 開到 2bb，先比較面對 UTG+1 和 BB 全下的 A9o','A9o',{'UTG+1 推':'br-d9-UTG-UTG+1-2-RAI-F-F-F-F-F-F','BB 推':'br-d9-UTG-BB-2-RAI'})},
      {title:'多遇到六組大 A，自己卻有兩張活牌',
        paragraphs:[
          'UTG+1 拿 AKo 和 AJo 都會推。自己有一張 A，兩手合計還有十八組。拿 Q9s，兩手加起來有二十四組。',
          '碰到 AJo，A9o 中 A 仍然落後，單挑 equity 約 27%。換成 Q9s，中 Q 或中 9 都可能反超，還有同花的機會，equity 約 41%。對 AKo 也是從約 26% 提高到 38%。',
          '所以 Q9s 雖然更常遇到這兩種大 A，每一種對抗卻都高過剛才的 34.1% 門檻。最後要用兩手牌各自對整段全下範圍的 equity 做決定。'
        ],range:grid('UTG 開到 2bb，從 AJo、AKo 看後面會推哪些 Ax','AJo',{'UTG+1':'d9-UTG-UTG+1-2',CO:'d9-UTG-CO-2',BB:'d9-UTG-BB-2'})},
      {title:'位置改了，混合頻率可能變很多，跟錯的代價卻很小',explains:['tiny-price-nine-ten','tiny-price-nine-deuce'],
        paragraphs:[
          'UTG 開到 2bb 後拿 A9o，面對 CO 全下約 12% 跟注，面對 BTN 約 23%，面對兩盲則都在五成左右。這四種情況下，跟注和棄牌的 EV 在目前精度都相同。',
          'LJ 開池的 KTo 也一樣。這手原本只有約 0.18 組開到 2bb，面對 CO 全下約 13% 跟注，面對 BTN 約 87% 跟注，跟注收益卻只差 0.004bb，可能受收斂誤差影響。',
          '換成 LJ 拿 22，兩次跟注都能多賺 1.25bb 以上。復盤時先查自己有沒有錯棄這類牌，比微調 KTo 的跟注比例更有價值。',
          '9bb，改成 LJ 或 HJ 先開到 2bb，兩桌都面對 CO 推。A9o 在 HJ 跟注比在 LJ 多賺 0.753bb。要估計實戰多常碰到這個決策，再看原本會開到 2bb 的有幾組。LJ 只有約 0.06 組，HJ 也只有約 0.36 組，其餘都已經直接推了。'
        ],chart:figure('tiny-price-nine-ten',2,'9bb，LJ 的 KTo 已經開到 2bb。不同位置推回來，跟注和棄牌大多接近打平。')},
      {title:'跟注很賺，值得多拿 55 開到 2bb 嗎？',
        paragraphs:[
          '回到 9bb 的 UTG。開到 2bb，LJ 推，55 跟注比棄牌多賺 1.284bb。換 HJ 推，還是多賺 1.246bb。兩桌都應該跟。',
          '但第一次輪到 UTG，55 有 95.5% 直接全下。六組裡只有 0.27 組開到 2bb，才會遇到這個跟注決定。能在 LJ 推的時候多賺 1.284bb，還沒算進其他人直接棄牌、平跟或換一家推的結果。',
          '把所有後續一起算回第一步，55 開到 2bb 和直接推的 EV 在目前精度打平。再看 66，六組都先推了。跟注表裡少了 66，正是因為這手牌不會走到這裡。'
        ],range:grid('UTG 已開到 2bb，55 面對不同位置的全下','55',{'LJ 推':'br-d9-UTG-LJ-2-RAI-F-F-F-F-F','HJ 推':'br-d9-UTG-HJ-2-RAI-F-F-F-F'})},
      {title:'站到 BB，KQs 推也賺，卻更想平跟',
        paragraphs:[
          '同樣 UTG 開到 2bb，BB 的 KQs 推比棄牌多賺 0.64bb。可是 BB 已經有一個大盲在底池裡，只補 1bb 就能關閉翻前行動。平跟又比推多賺約 0.09bb。',
          '換到 CO 或 BTN 拿 KQs，推反而都比平跟多賺約 0.11bb。這兩個位置付的是完整 2bb，跟完還可能遇到後面的人全下。開池者相同，改變自己剩下的選擇，最好的動作也會變。'
        ],range:grid('UTG 開到 2bb，KQs 面對開池，哪一家只差 1bb 就能看翻牌？','KQs',{CO:'d9-UTG-CO-2',BTN:'d9-UTG-BTN-2',BB:'d9-UTG-BB-2'}),
        chart:figure('tiny-price-king',1,'各個位置分別比較推和平跟。負值表示 BB 寧願補 1bb 看翻牌。')}
    ],
    rule:'短碼已經開池，被推時先算剩下要補的籌碼，再看自己能中哪兩張牌反超。拿弱 A 擋住幾組強 A，不代表遇到全下後比兩張同花牌更適合跟注。'
  },
  {
    id:'tiny-price-button-ten',sources:'@tiny-price-button-queen @tiny-price-nine-aces',
    focus:'T9o',holding:'Ts9d',replayFrom:'br-d8-BTN-BB-2-RAI',
    title:'BTN 只剩 6 到 9bb，極少出現的最小加注值得練到多細？',
    intro:'8bb，BTN 拿 T9o 開到 2bb，BB 推，跟注能多賺約 0.19bb。到 9bb，T9o 對 BB 的 equity 反而更高，跟注卻只多賺 0.05bb。遇到這麼細的分界，先看看這手牌有幾次真的會走到這裡。',
    sections:[
      {title:'6bb 的 Q3s 走到 2bb 只剩 0.02 組',
        paragraphs:[
          'BTN 一共有四組 Q3s，乘上先開到 2bb 的頻率，只剩 0.02 組。若 BB 全下，自己補 4bb 爭 13.5bb，打平需要約 30% equity。原解跟注能多賺 0.79bb。',
          '小盲全下、大盲棄牌，補一樣的 4bb，跟注能多賺約 0.83bb。這兩次都很容易跟，但一開始拿到 Q3s 就開到 2bb 的機會非常低。',
          '7bb 的 Q5s 也只有 0.14 組開到 2bb。先把跟注的價格算清楚，下一手遇到相近情況就能重用，不必記住每種低張同花牌有幾成先開。'
        ],range:grid('棄牌到 BTN，Q3s 和 T9o 有幾次會選最小加注？','Q3s',{'6bb':'c6-BTN','7bb':'c7-BTN','8bb':'c8-BTN','9bb':'c9-BTN'})},
      {title:'從 8bb 到 9bb，T9o 的 equity 提高，跟注為什麼少賺？',explains:['tiny-price-button-ten'],
        paragraphs:[
          '8bb，T9o 約 0.36 組開到 2bb，遇到 BB 推，自己補 6bb 爭 17.5bb，約需 34.3%。從跟注 EV 倒推，T9o 能分回約 35.4%。',
          '9bb 只剩 0.06 組開到 2bb。補 7bb 爭 19.5bb，需要約 35.9%。T9o 雖然可以分回約 36.2%，卻只比門檻高 0.3%。多出來的 equity 跟不上跟注成本的變化。',
          '所以兩次都能跟，後一次卻更接近打平。換成 SB 推，跟注收益也是從多賺 0.34bb 降到約 0.11bb。'
        ],chart:figure('tiny-price-button-ten',1,'同樣已經開到 2bb，換深度時不能把剩下要補的金額也當成一樣。')},
      {title:'換到大盲拿 22，跟注收益為什麼忽高忽低？',
        paragraphs:[
          'BTN 開到 2bb。BB 拿 22，6bb 補 1bb 賺約 0.43bb，7bb 約 0.11bb，8bb 卻略虧約 0.01bb，9bb 又回到約 0.17bb。',
          'BB 推的收益也來回變。7bb 推多賺 0.12bb，8bb 虧 0.22bb，9bb 又多賺 0.17bb。到 9bb，BTN 的 T9o 約 99.5% 直接推，只有 0.5% 開到 2bb。大部分牌都走全下這條路，留下來開到 2bb 的牌只要多幾組大對子，就足以改變大盲的判斷。'
        ],range:grid('BB 拿 22，面對 BTN 同樣開到 2bb','22',{'6bb':'d6-BTN-BB-2','7bb':'d7-BTN-BB-2','8bb':'d8-BTN-BB-2','9bb':'d9-BTN-BB-2'})},
      {title:'如果明細看起來只剩 AA，先確認權重是否足夠精細',explains:['tiny-price-nine-aces','tiny-price-nine-ace-king'],
        paragraphs:[
          '9bb 這套解，UTG+1 每十萬次輪到開池，約 39 次開到 2bb。CO 更只有約九次。逐手看這兩個位置，只有 AA 顯示出非零的最小加注頻率。其他極低頻的動作可能已經被四捨五入，這個分支本身也可能還沒收斂。',
          'BB 推回去以後，兩張跟注表也都只看得到 AA，而且每次都跟。UTG+1 有 0.51 組，CO 只剩 0.12 組。假設真的只會遇到 AA，兩桌都要再放 8bb 爭 19.5bb。先不考慮前面六家棄牌的影響，AKo 對 AA 約有 6.84% 勝率，推下去約虧 6.67bb。',
          '但回到 BB 的原解，拿 AKo 推回去，對 UTG+1 比棄牌多賺 2.17bb，對 CO 多賺 3.215bb。只用表裡看得到的 AA，連正負都算反了。在這麼少出現的分支，既不能把可見的 AA 當作對手完整的範圍，也很難靠這個落差猜出他還會拿什麼牌開池。',
          '實戰遇到常用最小加注的對手，先看他拿哪些手牌開、會拿哪些牌跟注全下。這兩個條件比記住罕見分支的精確頻率更重要。'
        ],range:grid('9bb，有人開到 2bb，BB 的 AKo 和 22 怎麼選？','AKo',{'UTG+1 開池':'d9-UTG+1-BB-2','CO 開池':'d9-CO-BB-2'},2),
        chart:figure('tiny-price-nine-ace-king',1,'BB 還有平跟選項。即使知道推能賺，也要確認它有沒有贏過只補 1bb。',2)}
    ],
    rule:'極短碼看到最小加注，先分這個人通常這樣開，還是大多直接推。自己已經投入 2bb，重算跟注門檻。對手在原解幾乎不用這個尺寸，就別拿少數看得到的組合當成完整範圍。'
  }
]);
