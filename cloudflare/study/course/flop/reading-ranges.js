import {grid,exhibit,comboEV,afterWager} from './evidence.js';

const sb='f80-lj-sb-Ad6s2h-9c',rare='c30-BB3-Ad6s2h';
const riverPrice='f80-co-btn-7d6c5c-9c-B';

export const equity={
  id:'deal-total',unit:'core-blinds-ip',sources:[
    'deal-reversal','deal-shove','deal-cutoff','deal-turn','equity-middle','equity-blinds',
    'equity-four','post-initiative',
  ],
  title:'從翻牌範圍算到轉牌，為什麼兩家的 equity 會加起來超過 100%？',
  intro:'80bb，LJ 開到 2.3bb，SB 3bet 到 10.3bb，LJ 4bet 到 22bb，SB 跟。翻牌 A🔷6♠️2❤️，SB 過牌跟了 4.6bb。轉牌 9☘️，SB 再過牌。各自按手牌頻率算平均，LJ 有 55.4% equity，SB 有 53%。兩家只能分一個底池，多出來的 8% 是怎麼算出來的？',
  nodeIds:[sb+'-X',sb,sb+'-B',rare+'-XB',riverPrice],focus:'AA',holding:'AsAc',
  sections:[
    {title:'先拿一手 AA 看，對手還能拿到幾張 A？',paragraphs:[
      'LJ 的 A♠️A☘️ 幾乎穩贏。問題是，如果 LJ 真拿到這兩張牌，公共牌又有 A🔷，小盲只剩一張 A❤️ 能拿。換成 LJ 拿 K♠️K☘️，小盲還能用剩下三張 A，除了更多頂對，也可能拿 AA 慢打。這條線的小盲沒有 A9、A6 和 A2，不能把這三種兩對算進去。',
      '先把小盲每一種底牌走到這裡的頻率加起來，得到約 4.28 組。扣掉含 A♠️ 或 A☘️ 的牌，剩約 2.28 組。改成扣兩張 K，卻幾乎一組都沒少。同樣是 LJ 常走這條路的手牌，另一家能同時拿到合適手牌的機會差了一倍。',
    ],chart:exhibit('deal-total',1,'這是跟完翻牌又在轉牌過牌的組合數。一手只用兩成走這條路，就只算 0.2 組。',1)},
    {title:'AA 的勝率沒變，變的是它占範圍多少',paragraphs:[
      'LJ 自己走到這裡的牌總共約 6.96 組，A♠️A☘️ 占 0.187 組，單算是 2.68%。如果要知道兩家都走到這裡時有多常看到這組 AA，還得乘上剛才小盲能搭配的 2.28 組。',
      '其他底牌也逐一算一次。所有不會撞牌的搭配，權重加起來約 24.25。這組 AA 變成 0.187 × 2.28 ÷ 24.25，約占 1.76%。用同一批可能發生的對局去算兩家勝率，LJ 約 50.4%，SB 約 49.6%，剛好合計一個底池。',
    ],chart:exhibit('deal-total',0,'單算時各自用自己的分母，配對以後兩邊才都在比較實際能同時出現的對局。',1)},
    {title:'拿 AA 最接近穩贏，卻也擋到最多跟注',explains:['equity-middle','equity-blinds','equity-four'],paragraphs:[
      'LJ 拿 A♠️A☘️，這裡約 92% 過牌。拿 A☘️K☘️ 卻幾乎每次都打。AA 已經領先，幾乎不怕免費發河牌，還擋住小盲能用來跟注的 A。換成 AK，較差的 Ax 更容易留下來，轉牌就有機會向這些牌拿價值。',
      '再站到小盲。剛來 9☘️ 時，SB 約有 50.6% equity。自己過牌後剩 49.6%，LJ 再打 13.8bb，對上這段下注的勝率降到 45.7%。轉牌沒有換，變的是誰拿什麼牌走了下一步。',
    ],range:grid('轉牌 9☘️，從 SB 過牌看到 LJ 下注','AA',{'SB 先行':sb,'LJ 下注':sb+'-X','SB 防守':sb+'-B'}),
    chart:exhibit('deal-reversal',2,'每一步都保留兩邊真的能同時出現的組合。這裡比較整體，小盲拿 76s 要另外看那一手。',1)},
    {title:'很少走到的翻牌，少數組合加起來也能改變結論',explains:['deal-cutoff','deal-turn','post-initiative'],paragraphs:[
      '換到 30bb，BTN 開到 2.1bb，BB 3bet 到 8.2bb，BTN 跟。同樣 A62，BB 很少過牌。K🔷Q🔷 翻前有 64% 加到這裡，翻牌只用 5.6% 過牌，兩次相乘只剩約 0.036 組。即使每手都只留一點，整個範圍也可能主要由這些零頭組成。',
      'BB 過牌後面對 4.5bb，只用逐花色行動表裡能查到的 44 種底牌算，BB 平均約 52% equity。還有 259 種權重很低的牌沒有逐手行動明細，卻合計占四成多。放回全部底牌再讓兩家配對，BB 只剩約 48%。缺一筆行動資料，不等於這手牌從來不過牌。',
    ],chart:exhibit('deal-cutoff',2,'這類極少出現的過牌，先查完整範圍的權重，再決定能否用幾手查得到的牌推估全貌。',1)},
    {title:'範圍有五成，不代表自己的 AQ 夠跟',explains:['deal-shove'],paragraphs:[
      '80bb，CO 開 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。7🔷6☘️5☘️ 上 CO 下注 11.1bb 被跟。轉牌 9☘️，CO 推 47.9bb。現在整個 BTN 對全下有約 53% equity，但大對子、同花和沒中的高牌差得很遠。',
      'BTN 跟完底池 162.5bb，打平需要 29.48%。A♠️Q☘️ 自己有 29.51%，跟注只多約 0.05bb。換成 K❤️Q☘️，同樣一張 Q☘️，跟注卻要少賺約 14.4bb。真正做決定時，最後一步仍然是扣掉自己的底牌，對上對手願意推的那一段。',
    ],chart:exhibit('deal-shove',3,'對全下沒有後續下注，可以直接把勝率乘上最終底池，再扣掉跟注成本。')},
  ],
  rule:'估整個範圍時，每手牌要乘上對手能搭配的組合，再算占比。回到一手牌，則固定自己的兩張底牌，只留下對方能用這個行動到達的牌。範圍越窄，少一張 A 就越可能改變對下注和跟注的判斷。',
};

const mono='c30-BTN-Ks7s2s-XB',rain='c30-BTN-Ks7d2h-XB';
const drawPrices={'對 BTN':'c30-BTN-7d6c5c-XB','對 LJ':'c30-LJ-7d6c5c-XB'};

export const suit={
  id:'suitline-spade-ten',unit:'core-blinds-ip',sources:[
    '@suitline-spade-ten','postrange-connect','postrange-spades','postrange-reraise','post-pair',
    'post-barrel',
  ],
  title:'拆開同一格手牌，哪些花色的差異值得優先記？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。翻牌 K♠️7♠️2♠️，BB 過牌，BTN 在 5.7bb 打 1.9bb。看 KTo 這一格，大盲約八成跟注、兩成加注。把九組不同花 KT 攤開來，加注卻集中在其中三組。面對同一個價格，先找出是哪張牌讓它們特別想加注。',
  nodeIds:[mono,rain,...Object.values(drawPrices),'c30-BTN-Ad6s2h9c-X','c30-LJ-Ad6s2h9c-X'],focus:'KTo',holding:'KcTs',
  sections:[
    {title:'三組 KT 帶 T♠️，另外六組沒有',paragraphs:[
      'K♠️ 在桌上，手上能拿的 K 還有三張，每張都可以搭 T♠️。這三組都有一對 K 和同花聽牌，平均約 51% 加注。其他六組沒有黑桃，加注不到 3%。按三比六合在一起，才看到整格約 19% 的加注率。',
      '固定 K☘️。拿 T♠️ 時，BTN 不可能有 A♠️T♠️、J♠️T♠️，自己還能靠第四張黑桃反超一些較小的同花。對下注範圍約有 79% equity，換成 T🔷 剩約 66%。彩虹 K72 上，同兩組 KT 的勝率都約 82%。',
    ],range:grid('BB 都面對 1.9bb，只換 K72 的花色','KTo',{'三黑桃':mono,'彩虹':rain}),
    chart:exhibit('suitline-spade-ten',1,'這裡合計所有加注，三組帶黑桃和六組沒黑桃的 KT 不能各算一半。',1)},
    {title:'加注頻率差十幾倍，選錯動作的代價呢？',paragraphs:[
      'BB 加到 5.05bb，和跟注相比，帶 T♠️ 多約 0.002bb，帶 T🔷 少約 0.003bb。差距小到可能受收斂誤差影響。若改成推 27.9bb，沒黑桃的 KT 卻要少賺約 0.78bb。',
      '換成沒對的 QT，花色就直接決定能否跟注。Q☘️T🔷 跟注比棄牌少賺約 0.50bb。換成 Q☘️T♠️ 多賺 1.42bb，Q♠️T☘️ 多賺 2.88bb。轉牌出小黑桃，Q♠️ 能贏過 J♠️ 或 T♠️ 補成的同花。這種會讓一手牌從棄牌變得很值得跟的差距，才該優先記。',
    ],chart:exhibit('suitline-spade-ten',3,'同樣面對 1.9bb。先比有沒有黑桃，再比黑桃在 Q 或 T 上。',1)},
    {title:'只有兩張梅花，手上的 7☘️ 有什麼作用？',paragraphs:[
      '換成 7🔷6☘️5☘️，其他行動不變。BB 的 A♠️7☘️ 在過牌面對 1.9bb 後，幾乎每次都推。A♠️7❤️ 卻只有約 8% 全下。這次手上只有一張梅花，還得接連發兩張梅花才會成花。',
      '拿走 7☘️，對方少了 8☘️7☘️ 這類已經有一對、又同時聽順和同花的牌。還要注意這兩手在前一步就不同。A♠️7☘️ 約四分之一先領打，A♠️7❤️ 卻接近六成。後者在過牌後能拿來跟注的組合，原本就剩得比較少。',
    ],range:grid('765，大盲先過牌再面對 1.9bb','A7o',{'BB 先行':'c30-BTN-7d6c5c','BB 防守':drawPrices['對 BTN']})},
    {title:'同一張梅花，換個開池位置就不夠了',paragraphs:[
      '開池者換成 LJ，還是開 2.1bb。這張 765，LJ 遇到過牌只約 2% 會打 1.9bb，遠低於 BTN 的 19%。扣掉 A♠️7☘️，LJ 這一注裡超對約占 12%，同花聽牌約 13%。BTN 對應的數字只有約 7% 和 7%。',
      '從大盲看，A7o 對 BTN 約 45% 全下，對 LJ 卻有約 96% 跟注。固定拿 A♠️7☘️，對 BTN 全下比跟注多約 0.09bb，對 LJ 少約 0.44bb。若是 A♠️7❤️ 對 LJ 推，損失接近 1bb。換位置改變了整段下注的組成，一張梅花帶來的好處不一定足夠。',
    ],range:grid('大盲同樣過牌、面對 1.9bb，A7o 對不同位置怎麼調整？','A7o',drawPrices),
    chart:exhibit('suitline-seven-club',2,'只比較已經過牌又遇到 1.9bb 的組合。LJ 用這個尺寸很少，不能外推到他所有的下注。',1)},
    {title:'到了轉牌，要把翻牌已經加注的組合拿掉',explains:['suitline-ace-kicker','post-pair','suitline-middle-set'],paragraphs:[
      '還是兩個開池位置，翻牌換成 A🔷6♠️2❤️，BB 過牌跟 1.9bb。轉牌 9☘️，BB 再過牌。拿 A♠️7♠️，BTN 打 7.9bb 比過牌多賺約 0.35bb，換成 LJ 則少約 0.04bb。',
      '大盲拿 A❤️8❤️、A❤️9❤️，翻牌對 BTN 都只有約三成平跟，對 LJ 卻幾乎全跟。這裡只比較兩組紅心。大盲拿 A9o 對 BTN 只跟約 17%。這些領先 A7 的牌在轉牌出現的機會不同。拆花色本來就是為了還原對手剩下的牌，到了下一街，記得連前面的行動也一起算進來。',
    ],chart:exhibit('suitline-ace-kicker',1,'這張圖只比較 A❤️8❤️ 和 A❤️9❤️。兩手在翻牌過牌加注的部分，都已經離開跟注範圍。')},
  ],
  rule:'先看花色會不會改變能否跟注，或讓錯推的代價變大，再記混合頻率。遇到換位置、換底池或多走一街，先把對方已經拿去領打、加注的花色扣掉，才能判斷剩下這張阻擋牌還有多少作用。',
};

const single='c30-BTN-Ad6s2h-X',singleLJ='c30-LJ-Ad6s2h-X',wet='c50-BTN-Ah6d4h-X';
const ten='c20-BTN-Jh9d7c-X';
const smallK='c20-BTN-Ks7s2s-X-vs-R1p1';

export const size={
  id:'reply-faces',unit:'core-blinds-ip',sources:[
    'reply-king-high','reply-ten-high','@boundary-tens','reply-monotone-kicker',
    'reply-same-call','post-price','equity-draw',
  ],
  title:'多打一點能多打掉誰？把對手的棄牌、跟注和加注一起比較',
  intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 A🔷6♠️2❤️，BB 過牌。拿 K♠️K🔷 或 K❤️8❤️，都約有 42% 打 1.9bb。兩次大盲也都會棄掉五成多。兩手牌同樣拿下底池，這筆下注增加的 EV 卻差了三倍多。要怎麼看出一個尺寸到底幫了哪一手？',
  nodeIds:[single,single+'B',singleLJ+'B',wet,ten],focus:'KK',holding:'KsKd',
  sections:[
    {title:'讓對手棄牌，保護了多少原本會輸掉的底池？',paragraphs:[
      '拿 KK 打 1.9bb，大盲約棄牌 56%、跟注 36%、加注 8%。先挑出會棄牌的那批。就算讓他們直接看到河牌，平均也只能分走約 3.5%。例如 K9o，補到 9 也贏不了 KK。',
      '同樣打掉 K9o，拿 K8 卻是把一手踢腳比自己大的牌直接打掉。把這次所有會棄牌的組合放回來，它們原本對 K8 還有約 24% equity。單看保護和詐唬成功時的好處，是 K8 受益更多。',
    ],chart:exhibit('reply-faces',1,'這裡只算對手會棄牌的部分。不能拿這個比例直接當成自己下注的收益。',1)},
    {title:'被跟注的時候，才看出 KK 為什麼更賺',paragraphs:[
      '面對大盲的跟注，KK 還有約 72% equity，K8 只剩約 33%。被加注，KK 仍有接近六成。把之後的打法算進來，K♠️K🔷 下注比過牌多賺約 0.24bb，K❤️8❤️ 則多約 0.07bb。',
      '只改成 LJ 開，KK 打 1.9bb，BB 還是約 37% 跟注。可是跟注裡帶 A 的牌從約 15% 增到 29%。例如 A❤️8❤️，對 BTN 七成加注，對 LJ 幾乎全跟。KK 這次被跟只剩約 62% equity，下注和過牌的 EV 幾乎相同。',
    ],range:grid('A62，大盲面對同一個價格，哪些頂對改成跟注？','A8s',{'對 BTN':single+'B','對 LJ':singleLJ+'B'}),
    chart:comboEV('打 1.9bb 相對於過牌的 EV',[
      ['BTN 的 KK',single,'KsKd','R1.9','X'],['LJ 的 KK',singleLJ,'KsKd','R1.9','X'],
      ['BTN 的 K8',single,'Kh8h','R1.9','X'],['LJ 的 K8',singleLJ,'Kh8h','R1.9','X'],
    ],'固定花色比較。開池位置不同，KK 能拿到的價值也不一樣。',1)},
    {title:'多打 0.8bb，找到六組會改成棄牌的 K9',paragraphs:[
      '50bb，BTN 開 2.3bb，大盲跟。A❤️6🔷4❤️，BB 過牌，BTN 拿 T❤️T🔷。底池 6.1bb，打 1.2bb 和 2bb 都很常用。把每一種 K9o 的跟注和加注頻率攤開，多打 0.8bb 約能多打掉六組 K9o。',
      '拿 K♠️9🔷，跟 1.2bb 多賺約 0.06bb，跟 2bb 卻少約 0.09bb。換成 K❤️9🔷，兩個價格都能跟。轉牌掉紅心，拿 K❤️ 可以繼續聽最大同花。想知道哪些高牌會因為加價而放棄，先找沒有這條後門的組合。',
    ],range:grid('大盲過牌後，比較兩個小注的防守範圍','K9o',{'1.2bb':wet+'-vs-R1p2','2bb':wet+'-vs-R2'}),
    chart:exhibit('boundary-tens',2,'兩組同樣拿一張 K、一張 9，改變的是哪一張轉牌還能繼續。',1)},
    {title:'跟注率都是 52%，組成卻換了三十幾組',paragraphs:[
      '回到 30bb，BTN 對 BB，翻牌 K♠️7♠️2♠️。固定 BTN 有 T♠️9🔷，打 1.15bb 和 1.9bb，BB 的跟注率四捨五入後都約 52.4%。圖中還沒扣掉 BTN 這兩張牌，兩個跟注率則是 52.4% 和 53%。',
      '從小注加到 1.9bb，A☘️5🔷 原本九成跟注，現在都棄。K☘️J🔷 卻從約四成跟注增加到八成多，Q♠️J♠️ 也從約 54% 增到 93%。加總起來，約三十組跟注消失，又有三十組從其他行動轉過來。翻牌跟注率相近，到轉牌面對的牌可能差很多。',
    ],range:grid('大盲在 K72 三黑桃面，用 A5o、KJo 和 QJs 分別怎麼回應？','A5o',{'1.15bb':'c30-BTN-Ks7s2s-X-vs-R1p15','1.9bb':mono}),
    chart:exhibit('reply-same-call',2,'A high 離開跟注範圍，頂對和同花從加注轉向跟注。分開看兩個方向才知道留下來的牌強不強。',1)},
    {title:'固定打五分之一池，大盲怎麼從加注頂對換成加注同花？',explains:['reply-monotone-kicker'],paragraphs:[
      '還是 K♠️7♠️2♠️。BTN 開池，BB 跟注。把碼量從 20bb 拉到 50bb，BTN 翻牌分別打 1.1bb 和 1.2bb。大盲整體加注從約 16% 降到 13%，看起來差不多。單看頂對，從約 38% 降到 3%。拿成花卻從約 28% 增到 46%。',
      '20bb，大盲拿 K☘️9❤️ 約 15% 加注，換成 K☘️9♠️ 就每次都加。手上有 9♠️，BTN 少了 A♠️9♠️ 和 Q♠️9♠️。碰到 K🔷J☘️ 這種踢腳比較好的頂對，轉牌來一張小黑桃，也能反超。',
      '50bb，同一手 K☘️9♠️ 約 99% 跟注。有一張黑桃，未必就該加注。對手如果拿 Q♠️J☘️，轉牌來小黑桃，你會補成比較小的同花。後手越多，要向頂對收費以前，越得想一下碰到更大的同花聽牌，後面還可能輸多少。',
    ],range:grid('K72 三張黑桃，追蹤 K9o 和 QJs 的加注頻率','K9o',{'20bb':smallK,'30bb':'c30-BTN-Ks7s2s-X-vs-R1p15','50bb':'c50-BTN-Ks7s2s-X-vs-R1p2'}),
    chart:exhibit('reply-monotone-kicker',0,'各自在已經拿到頂對或同花的牌裡，看大盲有多常加注。頂對不含兩對和三條。',1)},
    {title:'拿 K9 加到 3.65bb，BTN 有哪些更差的牌會跟？',paragraphs:[
      '再看 20bb，BTN 打 1.1bb，大盲加到 3.65bb。BTN 的 K🔷8❤️ 每次都跟，K🔷J☘️ 約三分之二跟，剩下多半全下。大盲拿 K☘️9♠️，對跟注範圍有約 68% equity，遇到再加注還有約 57%。把 9♠️ 換成 9❤️，遇到再加注卻只剩約 38%。',
      '換到 BTN，K❤️Q🔷 和 K❤️Q♠️ 都是頂對，卻一手直接全下，一手只跟。沒黑桃的 KQ 想趁大盲還有弱 K 和單張黑桃時拿價值，也不想讓對方便宜看到第四張黑桃。帶 Q♠️ 的那一手，轉牌發第四張黑桃，通常只有 A♠️ 能贏你。跟注讓對手繼續詐唬，也有機會再向小同花拿價值。',
      '大盲若改加到 5.35bb，BTN 的棄牌率從 33% 升到 44%。A❤️Q🔷 原本還有約六成跟注，這次幾乎全棄。K🔷8❤️ 仍幾乎全跟。實戰先抓 A high 和頂對哪一批牌會先棄。大盲只有約 0.3% 加到 5.35bb，不需要硬背這條線的混合頻率。',
    ],comparison:afterWager('大盲加到 3.65bb，兩組 K9 對 BTN 的 equity',smallK+'-vs-R3p65',['Kc9s','Kc9h'],
      '每一列都扣掉大盲的兩張牌。最後一欄合併 BTN 的所有再加注，包含全下。'),
    range:grid('BTN 面對過牌加注，固定 KQ 換花色，再看 AQo 怎麼防守','KQo',{'到 3.65bb':smallK+'-vs-R3p65','到 5.35bb':smallK+'-vs-R5p35'},2)},
    {title:'加注變少，也可能更常面對全下',paragraphs:[
      '20bb，BTN 開到 2bb，BB 跟注。J❤️9🔷7☘️，BB 過牌。拿 Q♠️T♠️，從 1.8bb 改打 3bb，被加注從約 16% 降到 11%，直接被推卻從不到 1% 升到約 2.6%。',
      '看大盲的 J8o。對 1.8bb，約 98% 加到 6.8bb。對 3bb，還有一半多會加到這個尺寸，但現在有接近四分之一直接推。換成已經有兩對的 J9s，原本面對 1.8bb 還會加注六成，面對 3bb 反而全部跟注。所以看到對方加注得更少，還得往下看，是哪一批牌少了。',
      '打 3bb 碰到 18bb 全下，補 15bb 可以爭取 41.5bb，需要 36.14%。Q♠️T♠️ 只有約 36.03%，Q❤️T❤️ 有後門花則有約 38.56%。尺寸多打一些能讓更多牌棄牌，也別漏了偶爾被推時，哪一手雙頭順能跟、哪一手正好不夠。',
    ],range:grid('J97，大盲的頂對加卡順和兩對怎麼回應？','J8o',{'面對 1.8bb':ten+'-vs-R1p8','面對 3bb':ten+'-vs-R3'},1),
    chart:exhibit('boundary-queen-ten',3,'被推是所有被加注中的一部分。兩次都已經扣掉 BTN 手上的 Q♠️T♠️。')},
  ],
  rule:'比較尺寸時先找會多棄的牌，算它們原本有多少勝率。接著確認跟注裡少了哪些弱牌、多了哪些慢打，如果對手加注，還要分開看他拿什麼牌加到 6.8bb，哪些牌直接推到 18bb。把這三件事想完，再用下注相對過牌的 EV 驗證。',
};

const flop='c30-LJ-Ks7d2h',price=flop+'-X-vs-R1p15',raise=price+'-vs-R3p8';
const setFifty='srp50-co-bb-Ks7d2h-X-vs-R2';

export const lead={
  id:'blind-check-seven',unit:'core-blinds-ip',sources:[
    'bb-flop-diamond','bb-flop-club','blind-check-aces','blind-price-eight-six',
    'blind-price-lower-pair','blind-price-ten-lead','blind-price-ten-seven','blind-price-two-kings',
    'deep-first-sevens','deep-first-nine-four','deep-first-seven-six','deep-first-bottom',
    'deep-first-threes','deep-first-nine-six',
  ],
  title:'沒位置想保護中對，為什麼等對手打了才加注？',
  intro:'30bb，LJ 開 2.1bb，只有 BB 跟。翻牌 K♠️7🔷2❤️，BB 拿 7❤️4❤️。中對不想讓兩張高牌免費看轉牌，自己先打 1.9bb 卻比過牌少賺約 0.12bb。過牌遇到 LJ 打 1.15bb，這手又有三成左右加注。兩個動作都能打掉高牌，差別在等對手下注的成本。',
  nodeIds:[flop,price,raise,setFifty,'c30-LJ-7d6c5c'],focus:'74s',holding:'7h4h',
  sections:[
    {title:'先看過牌會不會讓對手免費看牌',explains:['bb-flop-club'],paragraphs:[
      'K72 彩虹面，兩邊拿到至少八成 equity 的牌，LJ 約占 24%，BB 只有 5%。拿中對主動把底池做大，還得考慮對方有許多超對、頂對好踢腳和暗三條，自己能一起領打的強牌卻不多。',
      '更直接的理由是，BB 過牌，LJ 幾乎一定下注。拿 74 過牌，幾乎不用擔心對手免費看轉牌，還有機會等到沒中的高牌主動下注。換成 765，LJ 只打約 43%，大盲就有接近兩成領打。',
    ],chart:exhibit('blind-check-seven',2,'同一組位置和深度，換牌面之後，過牌能等到下注的機會不同。',1)},
    {title:'打掉兩張高牌，也可以向較差的牌拿價值',paragraphs:[
      '回到 K72，LJ 打 1.15bb。BB 把 7❤️4❤️ 加到 3.8bb，碰到 QJo 幾乎都能直接拿下底池。對手如果拿 ATo，也會棄掉約三分之二。這兩手各有六張轉牌可以反超。',
      '再看跟注。AQo 有一半左右跟，88 約八成跟。前者還沒中對，後者已經領先 74。加總對手的跟注，這手中對還有約 51% equity。即使對上所有再加注，也還有約 45%。加注除了能打掉高牌，還保留被沒中對的牌跟注的機會。',
    ],range:grid('LJ 打 1.15bb，BB 加到 3.8bb。比較 BB 的 74s 和 LJ 的 AQo','74s',{'BB 防守':price,'LJ 回應':raise}),
    chart:exhibit('blind-check-seven',4,'固定 BB 拿 7❤️4❤️。三欄是分別對上每一類回應的 equity，沒有把三種結果混在一起。',1)},
    {title:'能加注，不表示每次都值得加注',explains:['bb-flop-diamond'],paragraphs:[
      '拿 7❤️4❤️，平跟約值 2.812bb，加到 3.8bb 約值 2.816bb。兩個做法只差 0.004bb。加到 7.8bb 卻只剩約 2.67bb。加得越大，越難讓較差的高牌願意跟。',
      '比較這些選項時記得，先領打和過牌加注的決定發生在不同時間。要判斷一開始該不該打，比的是領打和過牌。等到 LJ 真的打了 1.15bb，才從這個時候重新算加注和平跟的差距。',
    ],chart:exhibit('blind-check-seven',5,'先看第一個決定。765 兩種做法接近，K72 彩虹面的過牌則有比較明顯的優勢。')},
    {title:'換成兩對，還有那麼急著讓高牌棄牌嗎？',explains:['blind-price-lower-pair','blind-price-two-kings'],paragraphs:[
      '20bb，BTN 開到 2bb，大盲跟注。9❤️7❤️3🔷 過牌面對 3bb，9☘️8🔷 約 52% 直接推，7☘️3☘️ 卻每次都跟。拿 A♠️K♠️ 當對手。轉牌發 A 或 K，能超過一對 9，還贏不了兩對。大盲拿後者，讓 AK 留下來，還有機會等到對手在轉牌繼續下注。',
      'K❤️T🔷5❤️，面對 1.1bb 也有類似的差別。K♠️8🔷 約 90% 加到 5.35bb，K☘️5🔷 約 67% 跟注。若對手拿 A♠️9♠️，轉牌發 A 也只能反超一對。先挑出對手不必補順、補花就能反超你的牌，加注到底想打掉誰會清楚很多。',
    ],range:grid('BTN 開池，大盲遇到下注。973 看 98o 和 73s，KT5 看 K8o 和 K5o','98o',{'973 對 3':'c20-BTN-9h7h3d-X-vs-R3','KT5 對 1.1':'c20-BTN-KhTd5h-X-vs-R1p1'}),
    chart:exhibit('blind-price-lower-pair',3,'973 上拿 7☘️3☘️，20bb 直接推比跟注少賺約 1.07bb。換到 50bb，加注到 10.4bb 和推 47.7bb 要分開看。',1)},
    {title:'碼量變深，一對和順子剛好往不同方向調整',explains:['blind-price-eight-six','blind-price-ten-seven'],paragraphs:[
      '7🔷6☘️5☘️，BTN 打約 55% 底池。20bb，面對 3bb，大盲拿 8♠️6🔷 有中對加雙頭順，約 63% 推，拿順子 8❤️4❤️ 每次都跟。50bb，面對 3.35bb，前者每次跟，後者卻約 99% 加注，主要加到 7.55bb。',
      '差別在哪裡？20bb 只跟，轉牌剩 15bb 打 11.5bb。順子還有兩街可以收費。50bb 只跟，轉牌要拿 44.35bb 打 12.8bb，想向更弱的牌拿足價值，現在就有理由加注，把底池造大。只有中對加聽牌，兩桌雖都有約六成 equity，深碼直接推卻比跟注少賺約 0.68bb。',
      '同樣的比較也能用在 T❤️8🔷7☘️。大盲的 K♠️T☘️ 面對約三分之一池，20bb 從不跟注，50bb 卻約 83% 跟注。怕高張反超的理由還在，願意拿頂對冒的風險卻有上限。',
    ],range:grid('先比較 765 的 86o 和 84s，再到 T87 看 KTo','86o',{
      '765 20':'c20-BTN-7d6c5c-X-vs-R3','765 50':'c50-BTN-7d6c5c-X-vs-R3p35',
      'T87 20':'c20-BTN-Th8d7c-X-vs-R1p8','T87 50':'c50-BTN-Th8d7c-X-vs-R2',
    }),chart:exhibit('blind-price-eight-six',4,'固定比較 765 上直接全下和跟注。50bb 的 8❤️4❤️ 會加注拿價值，卻不想推 47.7bb。',1)},
    {title:'弱對子想加注，轉牌有沒有機會繼續？',explains:['deep-first-seven-six','deep-first-bottom'],paragraphs:[
      'LJ 開到 2.3bb，大盲跟注。A♠️7🔷2☘️ 面對 2bb，50bb 拿 7☘️6☘️ 約六成跟注，80bb 卻只剩約 1% 跟注。把 6☘️ 換成 6❤️，80bb 仍然有約 77% 跟。若遇到 A🔷K🔷，轉牌發 5☘️，兩手都有兩張 7 和三張 6 能反超。拿兩張梅花，還多了九張梅花，五張補牌變十四張。',
      '同樣想保護，換成更弱的底對就未必想加。50bb，A❤️6🔷3☘️，拿 T♠️3♠️ 面對 LJ 打 2bb，約有 46% equity，換成 BTN 打 2bb 升到 53%，兩桌卻都幾乎每次只跟。翻牌一張黑桃都沒有，手上就算同花，後面也補不出來。BTN 這一注約 59% 還沒中對，底對本來就贏這一段。',
    ],range:grid('先看 A72 的 76s 與 76o，再換到 A63 的 T3s','76s',{
      'LJ 50':'srp50-lj-bb-As7d2c-X-vs-R2','LJ 80':'srp80-lj-bb-As7d2c-X-vs-R2',
      'A63 LJ':'srp50-lj-bb-Ah6d3c-X-vs-R2','A63 BTN':'srp50-btn-bb-Ah6d3c-X-vs-R2',
    }),chart:exhibit('deep-first-seven-six',0,'先確認翻前能不能跟到這裡。80bb，面對 BTN 開池，大盲的 76s 都拿去 3bet，這組過牌加注就不會出現。',1)},
    {title:'換成暗三條，過牌的理由還在，加注理由卻變了',paragraphs:[
      '50bb，CO 開到 2.3bb，BB 跟，還是 K72。BB 拿 7♠️7☘️，先過牌比領打 2bb 多賺約 0.16bb。換成 2♠️2🔷，過牌多約 0.29bb。這次兩手都希望對手主動下注。',
      'CO 真的打 2bb 以後，77 約八成只跟，22 卻幾乎都加注。拿 77，CO 這一注裡只剩約 4.3 組一對 7。拿 22，卻有約 12.9 組。22 沒有擋到這些中對，加到 5.35bb 比跟注多賺約 0.39bb。',
    ],range:grid('大盲面對 CO 的 2bb，怎麼打 77 和 22？','77',{'50bb':setFifty,'80bb':'srp80-co-bb-Ks7d2h-X-vs-R2'}),
    chart:exhibit('deep-first-sevens',4,'固定 50bb 和加到 5.35bb。換成 A72，兩手都更有動機加注。',1)},
    {title:'底兩對比頂兩對更想加注，關鍵在對手的 Ax',explains:['deep-first-threes','deep-first-nine-six'],paragraphs:[
      '80bb，HJ 開到 2.3bb，大盲跟注。A❤️6🔷3☘️，過牌面對 2bb。拿 3❤️3🔷 加到 10.4bb 比跟注多賺約 1.87bb，6♠️3♠️ 卻多賺約 2.15bb。假設 HJ 拿 AK，轉牌發 A 或 K 都能反超底兩對，卻還贏不了 33。',
      '換成 LJ 開池，A❤️9🔷6☘️，過牌遇到 6.1bb 滿池。拿 9❤️6❤️，對手這一注約有 38% 是一對 A。換成 A🔷9♠️，自己拿走一張 A，只剩 28%。底兩對既有更多可以收費的對象，又特別怕被這些頂對反超。',
      '這次直接比較加到 16.15bb 和跟注。底兩對加注能多賺約 1.43bb，頂兩對卻不到 0.01bb 的差距。拿強牌想加注，先看手上的牌有沒有把願意跟的頂對擋掉。',
    ],range:grid('A63 面對 HJ 打 2bb 看 33 和 63s，A96 面對 LJ 打滿池看 96s 和 A9o','33',{
      'HJ · A63':'srp80-hj-bb-Ah6d3c-X-vs-R2','LJ · A96':'srp80-lj-bb-Ah9d6c-X-vs-R6p1',
    }),chart:exhibit('deep-first-nine-six',4,'只看 A96。把 LJ 換成 BTN，兩手牌的差距還在，但 BTN 這個滿池尺寸很少用。',2)},
    {title:'真遇到領打，先看自己是超對還是低於頂對',paragraphs:[
      '30bb，LJ 對 BB，翻到 9❤️7❤️3🔷。BB 很少先打 1.9bb，在這組解不到 1%。但真的遇到，LJ 拿 T♠️T☘️ 還有約 75% equity。這批領打有約 27% 頂對，兩對以上不到 2%。LJ 的 TT 每次都加注，還能向很多較弱的一對收費。',
      '換成 BTN 對 BB 的 J🔷5❤️3❤️，BB 先打 1.9bb 也不到 1%。TT 已經輸給所有 Jx，直接攤牌約 59% equity，這次約 99% 只跟。拿 T♠️T☘️ 加到 5.05bb，反而比跟注少賺約 0.28bb。兩條都很少見，實戰碰到常領打的玩家，要先辨認他有沒有拿很多頂對先打。',
    ],range:grid('大盲先打 1.9bb，拿 TT，哪些情況會加注？','TT',{'LJ 973':'c30-LJ-9h7h3d-vs-R1p9','BTN J53':'c30-BTN-Jd5h3h-vs-R1p9'}),
    chart:exhibit('blind-price-ten-lead',2,'第一欄再加一組 20bb 的 973。每一欄都只看大盲已經先打約三分之一池的牌。',1)},
  ],
  rule:'沒位置先估計過牌能不能等到一注。對手幾乎全打，可以把中對的保護留到過牌加注。遇到小注再決定，自己擋掉多少肯跟的牌、打掉哪些會反超的高牌，以及加到多大還能留住較差的牌。',
};
