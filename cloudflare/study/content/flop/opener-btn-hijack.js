import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {showdown} from './deep-family.js';
import {boards,flat,lesson,spot,straightMass} from './opener-btn-study.js';
import {count,equity,larger,portion,range,shares,versus} from './short-report-study.js';

const mono=spot(40,'HJ','mono'),wet=spot(40,'HJ','gap2'),high=spot(100,'HJ','mono');
const flush=r=>r.category===5||r.category===8;
const kings=['KsJd','KhJd'];
const onAce=read=>kings.map(h=>[boardText(h),read(boards(mono)[1].board,h)]);
const frequencies=m=>boards(m).map(r=>[r.label+' 下注',r.bet]);
const equities=m=>boards(m).map(r=>[r.label+' 權益',r.eq]);

const hearts=lesson('hearts',[[mono,'KJo','KJo'],[high,'JTo','JTo']],{
  title:'同樣三張紅心，HJ 在 QJT 打一半，AQT 卻只打 6%？',
  tags:['同花面','雙缺口','紅心','順子','阻擋效應'],
  lead:{board:'QhJhTh',hero:'BTN'},holding:'KcJs',
  intro:'40bb，HJ 開 2.3bb，BTN 拿 K☘️J♠️ 平跟，兩盲棄牌。底池 7.1bb。翻出 Q❤️J❤️T❤️，手上的 KJ 有一對和雙頭順。只把 J❤️ 換成 A❤️，一樣是三張紅心，你已經有一手順子。',
  question:'兩張牌面都可能有人拿同花。想知道 HJ 哪一張比較常打，先數哪一邊有比較多同花，夠嗎？',
  feedback:'先從 KJ 回頭看。面對 HJ，BTN 拿 KJo 約九成平跟。拿 AKo 卻一組都沒跟。換一張公共牌，翻前被分開的兩手牌，一次輪到 AK 做成最大順，另一次輪到 KJ。',
  sections:[
    {title:'少掉的 40% 以上，主要是小注',paragraphs:[
      'Q❤️J❤️T❤️，HJ 打約一半。A❤️Q❤️T❤️，整個範圍只打約 6%。同樣已經能做成順子和同花，差別在哪裡？',
      '把不超過 40% 底池的下注單獨挑出來。前一張約 46%，後一張約 6%。就算把所有超過四成的下注都先放一邊，差距依然很大。',
      '所以要找的這批牌，得有理由用小注向許多較弱牌拿價值。先從同花開始數。'
    ],chart:chart('兩張同花面翻牌，HJ 先下注的頻率',()=>[
      ...frequencies(mono),...boards(mono).map(r=>[r.label+' 小注',r.small])
    ],'小注從整個範圍計算，已經包括在前面兩列。','raise')},
    {title:'BTN 在兩張牌面都比較容易成花',paragraphs:[
      '先按翻前開池或跟注比重計算，扣掉三張公共牌。只要拿到兩張紅心，就歸進這一組，連同花順一起算。每一家都除以自己走到翻牌的範圍。',
      'QJT 上 BTN 約有 8% 成花，HJ 約 7%。到 AQT，BTN 約 6%，HJ 約 5%。有趣的是，HJ 比較常下注的那張，對手還更常有同花。',
      '把最強這一層先放在旁邊。假設兩個人都沒有兩張紅心，誰能拿到順子？'
    ],chart:chart('翻牌已經成花的比例，含同花順',()=>shares(mono,flush),
      '如果只看對方有幾成同花，甚至會猜到相反的方向。')},
    {title:'QJT 上是 AK，AQT 上是 KJ',paragraphs:[
      'QJT 拿 AK，十六組全部能從 HJ 開進來。扣掉 A❤️K❤️ 已經是同花順，剩十五組 A high 順。BTN 的 AKo 都去加注，AKs 只有 17.5% 平跟。扣掉紅心後，三組乘 17.5%，只剩 0.525 組。',
      '再加上 K9 和 98，HJ 的順子約占 8.4%，BTN 不到 3%。換成 AQT，能做成順子的只剩 KJ。HJ 還有十五組，BTN 卻也有三組同花色的 KJ 加上十二組 KJo 的九成，合計 13.8 組。',
      'BTN 的平跟範圍更窄。到了 AQT，順子的比例變成 HJ 約 4.8%，BTN 約 7.1%。拿著兩對或暗三條想要一手頂對跟注，除了同花，還要多面對一批已經做成的順子。'
    ],chart:chart('只算順子，剛才算進同花的牌不再重複',()=>straightMass(mono),
      '這裡數加權組合。QJT 上 HJ 有許多跟注方很少帶進來的 AK，AQT 上的 KJ 則兩家都有。',null,' 組')},
    {title:'同樣拿 KJ，哪一張 K 能擋掉對方的同花？',paragraphs:[
      '現在把自己放回 HJ。A❤️Q❤️T❤️ 上，拿 K♠️J🔷 或 K❤️J🔷，眼前都是 A high 順。前一手沒擋任何紅心，BTN 還有約 12.28 組同花，連 K❤️J❤️ 的皇家同花順都在。',
      '換成 K❤️J🔷，對手不能再有任何帶 K❤️ 的同花。原本的同花剩約 7.44 組，皇家同花順也被排除了。',
      '這是阻擋效應的一部分。注意這張 K❤️ 還會參與後面的公共牌。若想知道它值多少，試著把對手所有已經成花的組合都拿掉，再比較一次。'
    ],chart:chart('亮出 HJ 的手牌，BTN 翻前跟注裡還有幾組同花？',()=>[
      ...onAce((b,h)=>count(range(mono,'BTN',b,h),flush)),
      ...onAce((b,h)=>count(range(mono,'BTN',b,h),r=>r.category===8)).map(([h,n])=>[h+' 同花順',n])
    ],'後兩列只挑同花順，包含在前兩列裡。',null,' 組')},
    {title:'假設對手一手同花都沒有，K❤️ 還有用嗎？',paragraphs:[
      '讓兩手 KJ 分別面對整個平跟範圍，依照對手的加權組數把轉河牌發完。K♠️J🔷 約能拿 77%，有 K❤️ 則超過 90%。',
      '現在讓 BTN 不能有兩張紅心。兩手 KJ 都改善了，但有 K❤️ 的那手仍然多約 10%。即使對方沒成花，手裡還可能有一張紅心。',
      '公共牌再出紅心時，沒紅心的順子常常要被反超。有 K❤️，卻可能從原本只能平分變成整池拿走。'
    ],chart:chart('AQT，HJ 的 KJ 對上 BTN 翻前平跟範圍的攤牌權益',()=>[
      ...onAce((b,h)=>equity(mono,'BTN',b,h)),
      ...onAce((b,h)=>equity(mono,'BTN',b,h,r=>!flush(r))).map(([h,n])=>[h+' 拿掉同花',n])
    ],'這裡只移除翻牌已成花的組合。沒有假設 BTN 對某個下注尺寸會怎麼回應。')},
    {title:'兩個人都拿到最大順，是不是一定平分？',paragraphs:[
      '先讓 BTN 拿開頭的 K☘️J♠️。如果 HJ 拿 K♠️J🔷，兩個人都沒有紅心，這裡每一次都會平分。換成 K❤️J🔷，HJ 的權益變成約 68%。',
      '再把 BTN 換成 K☘️J❤️。這次沒紅心的 HJ 只剩約 32%。因為 BTN 有一張紅心，有些河牌會讓他單獨贏走整池。',
      '即使 HJ 有 K❤️，也還有例外。公共牌接著發 8❤️、9❤️，BTN 用 J❤️ 做成 8 到 Q 的同花順，HJ 的 A high 同花就輸了。'
    ],chart:chart('兩邊都拿 KJ，輪流換一張紅心，看 HJ 能分多少',()=>['KcJs','KcJh'].flatMap(v=>
      kings.map(h=>[boardText(h)+' 對 '+boardText(v),showdown(boards(mono)[1].board,h,v)])),
      '每一列都固定兩家的手牌，平分各算一半，數完 990 種轉河牌組合。')},
    {title:'如果只有兩張紅心，AQT 會多打嗎？',paragraphs:[
      '一種猜法是，三張紅心太危險，少一張紅心就能多打。直接把 A❤️ 換成 A🔷，保留 Q❤️T❤️，其他條件完全不變。',
      '這張 A🔷Q❤️T❤️ 已經沒人有同花，HJ 卻只打約 4%。原本做成皇家同花順的 K❤️J❤️ 還是最大順，而且還多了同花聽牌。BTN 的 KJ 一組都沒被這個改動拿掉。',
      '換成 Q❤️T❤️8🔷，最大順要 J9。BTN 只有約 3.72 組現成順子。這時 HJ 的整體權益略低，下注卻增加到約三分之一。'
    ],chart:chart('40bb，固定兩張紅心和兩個缺口，比較 HJ 的策略',()=>[
      ...frequencies(wet),...equities(wet)
    ],'AQT 的低頻下注，在這組聽花面也觀察得到。')},
    {title:'那三張紅心裡有 A，HJ 就該少打嗎？',paragraphs:[
      '換一組反例。100bb，HJ 同樣開 2.3bb，BTN 平跟。A❤️K❤️9❤️，HJ 約打 31%。換成 K❤️Q❤️9❤️，卻只打約 11%。',
      '這時 AK9 沒有現成順子。到了 KQ9，JTo 的不同花組合只要翻前願意跟，都成了順子，J❤️T❤️ 更是同花順。BTN 的 JTo 有約 49% 平跟。',
      '所以下次看到同花面，不妨多往下看一層。先把兩張同花的牌擺到一邊，檢查誰的 offsuit broadway 已經成順，再看自己的順子帶不帶一張大紅心。'
    ],chart:chart('100bb 對 BTN，這次同花面裡有 A 的那張反而更常下注',()=>[
      ...frequencies(high),...boards(high).map(r=>[r.label+' HJ 成花',portion(range(high,'HJ',r.board),flush)])
    ],'這兩張用來檢查「看到 A 就少打」的規則。不能用不同深度、不同點數的差距估計碼量效果。')}
  ],
  rule:'看到同花面，先數成花，再找兩邊的順子來自哪些不同花組合。拿到順子時，再分清楚手裡的大花色能擋掉誰、能在後面超過誰。',
  transfer:'在 A❤️Q❤️T❤️ 上，HJ 拿 K❤️J🔷 有約九成權益，能說這手就一定要先打嗎？',
  resolution:'這裡只有整體下注頻率和翻前範圍，沒有這一手的單牌面行動解。K❤️ 擋掉了不少強牌，也排除一部分會用高紅心同花聽牌的跟注對象。要比較下注和過牌，還得知道對手各會用什麼牌回應。'
});

const ace=spot(60,'HJ','aceDry'),aceDepths=[40,60,80,100].map(d=>({...ace,depth:d}));
const deep=aceDepths.at(-1),strong=r=>r.category>=2;

function noNine(m){
  return boards(m).map(({board,label})=>{
    const rows=range(m,'HJ',board).filter(r=>r.hand!=='A9o');
    return [label+' 去掉 A9o',portion(rows,strong)];
  });
}

const aceNine=lesson('ace-nine',[ace,...aceDepths.filter(m=>m.depth!==60)].map(m=>
  [m,m.depth<80?'A9o':'A9s','A9o']),{
  title:'A65 換成 A96，兩家都有 A9，為什麼 HJ 從打 31% 變成打 56%？',
  tags:['單 A 彩虹','不同花','兩對','頂對'],
  lead:{board:'Ah6d5c',hero:'HJ'},holding:'As9d',
  intro:'60bb，HJ 拿 A♠️9🔷 開到 2.3bb，BTN 平跟，SB、BB 棄牌。翻出 A❤️6🔷5☘️，頂對加一個 9。再看 A❤️9☘️6🔷，現在有頂兩對。兩張翻牌，HJ 平均能分到的底池都稍微超過一半。',
  question:'一手 A9 從頂對升級到兩對，真的會影響整個範圍嗎？BTN 也能拿 A9，會不會兩家剛好抵銷？',
  feedback:'先把同花 A9 放到旁邊。只算不同花的組合，扣掉公共牌後，HJ 還有七組，BTN 卻連一組都不到。差別在翻前就已經決定了。',
  sections:[
    {title:'同樣是 A high 彩虹面，兩邊都沒有現成順子',paragraphs:[
      '底池都是 7.1bb，HJ 翻後先行。A65 上下注約 31%，A96 卻打到 56%。單看全範圍權益，兩張翻牌只差約 1.7%。',
      '如果擔心 A65 讓不少牌順子聽牌，想想 87。在 A65 來 4 或 9 可以成順，在 A96 來 5 或 T 也可以成順。兩張牌面都要留意這一手。',
      '換個問題。對手拿 A8，願意在兩張牌面都跟小注，HJ 這邊有多少牌能放心先收這一注，之後還能繼續收？'
    ],chart:chart('60bb，HJ 對 BTN，兩張牌面各打多少、權益多少？',()=>[
      ...frequencies(ace),...equities(ace)
    ],'A96 增加的主要是小注。不超過 40% 底池的部分從約 26% 升到 47%。')},
    {title:'同花 A9 兩邊都有，不同花呢？',paragraphs:[
      '棄牌到 HJ，A9s、A9o 都會開。換到 BTN，面對 HJ，A9s 全部平跟，A9o 卻只有約 14% 跟，約一半加到 7.5bb，剩下的棄牌。',
      '平跟能利用位置，也保留對手的 A8s、A7s。可是翻到 A，HJ 還有很多踢腳更好的牌。拿 A9o 去加注，可以擋掉一部分 AA、AK，又不需要等到攤牌才能贏。這兩個好處在不同碼量下不一定一樣。',
      '到 80bb、100bb，BTN 拿 A9o 在這組解裡已經沒有平跟。40bb 和 60bb 仍然有，跟注和其他選項的 EV 很接近，比例可能受解算收斂誤差影響。'
    ],chart:chart('HJ 都開 2.3bb，BTN 拿 A9o 的平跟率',()=>aceDepths.map(m=>
      [m.depth+'bb',flat(m,'A9o')]),
      '圖裡固定 HJ 開到 2.3bb。35bb 那桌開到 2.2bb，BTN 拿 A9o 約 31% 平跟，開池尺寸不同就另外比較。那桌有 Q❤️T🔷4❤️ 這張翻牌的解，不能用它推算 A65 或 A96 上的下注率。','call')},
    {title:'發出 9☘️，兩家分別多了幾組兩對？',paragraphs:[
      '在 A❤️9☘️6🔷 上，A 和 9 各有三張剩下，可以配成九組。其中 A♠️9♠️、A🔷9🔷 同花，所以不同花還有七組。',
      '這七組在 HJ 都能進來。BTN 的七組乘上翻前平跟的比重，大約只剩 0.95 組。拿掉這七組以後就會發現，光靠同花 A9，兩邊都只能各拿到兩組。',
      '換成 A65，兩家翻前都沒有靠 A5o 走到這裡。把所有兩對、暗三條都算進來，A65 是 BTN 略多一點。A96 卻換成 HJ 多。'
    ],chart:chart('各家範圍扣掉公共牌，兩對以上各占多少？',()=>shares(ace,strong),
      '每手按翻前走進這條路的頻率折算。兩邊的分母分別是 HJ 開池和 BTN 平跟的組合。')},
    {title:'把 A9o 拿掉，再看一次',paragraphs:[
      'A96 上，HJ 有二十組兩對以上，包含 AA、99、66 各三組，A6s 兩組，A9 共九組。整個範圍約 327 組，除起來是 6.12%。',
      '假設 HJ 開池時少開 A9o，先保留對手原本的平跟範圍。最強的這一段從二十組減到十三組，總組合也從 327 左右減到 320 左右。除起來只剩 4.07%，低於 BTN 的 4.55%。',
      'A65 卻相反。拿掉的九組 A9o 都只有一對，原本的兩對和暗三條一組也沒少。分母縮小，強牌比例就稍微上升。'
    ],chart:chart('只改 HJ 的開池組合，兩對以上的比例怎麼變？',()=>[
      ...boards(ace).map(({board,label})=>[label+' 原本',portion(range(ace,'HJ',board),strong)]),
      ...noNine(ace)
    ],'這個做法能確認 A9o 足以改變強牌比例的高低。不能用它直接算少開 A9o 後的均衡下注頻率。')},
    {title:'既然 HJ 在 A96 更常下注，AK 也更強了嗎？',paragraphs:[
      '固定開頭的 A♠️9🔷。對 BTN 翻前平跟的牌，假設轉河牌都發完，這手從約 79% 權益進步到 90%。原本被 AJ、AT 壓著打，現在反過來領先。',
      '再拿 A♠️K♠️ 比一次。在兩張翻牌都還是頂對頂踢腳，自己的攤牌權益幾乎一樣。到了 A96，對手的 A9 升成兩對，但原本在 A65 可贏 AK 的 A5、65 又落回後面。',
      '兩手牌都可以向較弱的 A 拿價值，只是範圍裡多了一批在 A96 能贏過對手大踢腳的 A9，AK 自己未必改善。'
    ],chart:chart('HJ 固定一手牌，對上 BTN 平跟範圍的攤牌權益',()=>versus(ace,'BTN',[['A9','As9d'],['AK','AsKs']]),
      '每次先扣掉 HJ 手裡兩張牌，再發完合法轉河牌。報表沒有逐手下注解，約九成權益不等於約九成下注。')},
    {title:'四十到八十個大盲，同樣三張牌都能比',paragraphs:[
      '剛才只看 60bb。現在把位置、開池尺寸、跟注方、三張公共牌和花色全都固定，先回到 40bb，再加深到 80bb。',
      '兩個深度都是 A96 比 A65 多打。假設兩張翻牌各碰到一百次，40bb 時約多打十七次，60bb 多二十五次，80bb 又回到二十四次。方向穩定，差距卻沒有隨著碼量一直增加。',
      '回頭看第二張圖。80bb BTN 已經沒有 A9o 平跟，但 HJ 也只用約三分之一的 65s 開池。A65 上 HJ 少掉一些兩對，兩張牌面都得重新看。'
    ],chart:chart('40bb 和 80bb，HJ 在同一組翻牌的下注頻率',()=>[aceDepths[0],aceDepths[2]].flatMap(m=>
      boards(m).map(r=>[m.depth+'bb · '+r.label,r.bet])),
      '60bb 的兩個數字在第一張圖。碼量改變時，翻前走進來的組合也隨之改變。','raise')},
    {title:'換到 100bb，拿掉 A9o 就一定會落後嗎？',paragraphs:[
      '這次換一對接近的翻牌。A❤️9🔷7☘️ 和 A❤️7☘️5🔷，HJ 分別打 50% 和約 24%。還是一張多了 9，還是能留下七組不同花 A9。',
      '但 A97 上 HJ 有兩組同花 97 也能做成兩對，原來的 A96 卻沒有 96s。這次即使拿掉 A9o，HJ 還有約 4.84% 的兩對以上，比 BTN 的 4.72% 稍多。',
      '所以遇到兩張小牌，除了問哪一張能配對開池方的不同花 A，還可以再問，這兩個點數能不能湊成翻前會開的同花牌？一兩個組合就可能改變很接近的比較。'
    ],chart:chart('100bb，實際下注頻率與假設不開 A9o 的兩對以上比例',()=>[
      ...frequencies(deep),...noNine(deep)
    ],'上面兩列是原解的下注頻率。下面兩列只比較假設少開 A9o 的強牌比例，兩者分開看。')}
  ],
  rule:'在 A high 牌面想找能繼續向較弱牌拿價值的兩對，先看第二張牌配不配得到不同花 Ax。再數同花小牌有幾組，最後除以兩家各自的範圍。',
  transfer:'如果對手拿 A9o 很少平跟，在 A96 上是不是就不用擔心頂兩對？',
  resolution:'60bb 的 BTN 還有兩組同花 A9。再加上 A6s、99、66，兩對以上本來就有好幾種來源。A9o 的缺口會改變比例，不能把所有強牌一起刪掉。'
});

const connected=spot(100,'HJ','run'),middle=spot(60,'HJ','run'),low=spot(40,'HJ','run');
const heroShares=(m,keep,label='對全部')=>boards(m).map(r=>[
  r.label+' '+label,equity(m,'BTN',r.board,'JsTs',keep)
]);

const twoPair=lesson('two-pair',[[connected,'KQo','JTs'],[middle,'KQo','JTs'],[low,'QJo','JTo']],{
  title:'底兩對換成頂兩對，自己變強，整個範圍卻要少打？',
  tags:['三連張','兩對','順子','最大順','不同花'],
  lead:{board:'QhJdTc',hero:'HJ'},holding:'JsTs',
  intro:'100bb，HJ 拿 J♠️T♠️ 開 2.3bb，BTN 平跟，兩盲棄牌。底池 7.1bb，翻出 Q❤️J🔷T☘️。這手已經有兩對，偏偏碰到 QJ、QT、暗三條、順子都還在後面。現在把 Q❤️ 換成 9❤️。',
  question:'J🔷T☘️9❤️ 上變成頂兩對，HJ 整體會想更常下注嗎？這手 J♠️T♠️ 又有沒有真的變強？',
  feedback:'先把這兩件事拆開來。HJ 在 JT9 得面對更多的最大順。但拿著 JT，原本壓著自己的另外兩種兩對，現在都變成自己能贏的牌。',
  sections:[
    {title:'兩張牌面都連在一起，先看下注尺寸',paragraphs:[
      'QJT，HJ 約打 57%。換成 JT9，只剩約 19%。再把下注拆開。小注從 34% 降到 18%，超過 40% 底池的部分從 22% 降到連百分之一都不到。',
      '這個變化很值得注意。如果有不少手想把底池造大，通常還能搭配一些現在落後、後面有機會反超的牌。到了 JT9，連願意下重注的牌都很難找。',
      '最直覺的猜法是 HJ 到了 JT9，最大的那些牌少了。先把順子全部列出來看看。'
    ],chart:chart('100bb，HJ 先下注的頻率，下面兩列只看超過 40% 底池',()=>[
      ...frequencies(connected),...boards(connected).map(r=>[r.label+' 超四成',larger(r)])
    ],'超過 40% 底池的下注已經算在前兩列裡。一百次發到 JT9，大約只有半次會看到這個尺寸。','raise')},
    {title:'HJ 兩邊都有二十四組順子，換成 BTN 呢？',paragraphs:[
      'QJT 上，HJ 開池有十六組 AK、四組 K9s、四組 98s。換成 JT9，變成十六組 KQ、四組 Q8s、四組 87s。兩邊剛好都是二十四組。',
      'BTN 卻從不到八組變成超過十六組。再除以各自能走到翻牌的範圍，QJT 上是 HJ 約 7.8%，BTN 約 4.1%。JT9 上 HJ 約 7.65%，BTN 卻有 8.2%。',
      '想像自己拿到 87s，已經有順子了。假設遭到很大的加注，這張 JT9 能不能讓你放心把後面將近一百個大盲全放進去？還要看對方能有多少 KQ。'
    ],chart:chart('從翻前開池、平跟的比重算起，各有幾組現成順子？',()=>straightMass(connected),
      '先扣公共牌，還沒指定 HJ 的底牌。平跟一半的組合只算半組。','call',' 組')},
    {title:'為什麼光換一個點數，對手就多了這麼多最大順？',paragraphs:[
      '拿 AK 面對 HJ 開池，BTN 有很好的理由翻前就加注。手上同時擋住 AA、KK，還能讓一些比較弱的 Ax、Kx 放錢進來。AKs 全部加注，AKo 也只有 16% 平跟。',
      '拿 KQ 就不太一樣了。加注遇到 AK、AQ 都可能被壓制，平跟能留下 HJ 的 KJ、QJ，而且翻後還有位置。這裡 KQs 跟 67%，KQo 跟 73%。',
      '現在讓 HJ 拿第二大順，順便把自己擋掉的組合扣掉。QJT 拿 K9s，剩下九組不同花 AK 乘上 16%，對手只有 1.44 組最大順。到了 JT9，拿 Q8s 擋掉四分之一的 KQ，對手還是有 8.58 組。'
    ],chart:chart('只留下最大順，QJT 算 AK，JT9 算 KQ',()=>
      straightMass(connected,(r,b)=>r.hand.startsWith(b.startsWith('Q')?'AK':'KQ')),
      '圖上仍然先看兩家完整的範圍。BTN 的十一組多裡面，光不同花 KQ 就有 8.76 組。','call',' 組')},
    {title:'回到 J♠️T♠️，怎麼對手順子變多，自己的權益還提高了？',paragraphs:[
      '先扣掉自己的兩張牌，再把 BTN 每一種平跟都放進來，轉河牌發完。QJT 上，這手有約 69% 的權益。換到 JT9，反而有約 72%。',
      '試著單挑出對手的兩對。QJT 上，對方拿 Q☘️J☘️，J♠️T♠️ 只能分到約一成。換到 JT9，對方拿 J☘️9☘️，現在有約 84%。兩家都配到了 J，誰的另一對比較大，結果完全不同。',
      '對方也會拿到同樣的 JT。把平分底池一起算進來，對整段兩對，底兩對只有約 19% 權益。換成頂兩對就超過六成。'
    ],chart:chart('HJ 固定 J♠️T♠️，對手的牌從整個平跟範圍縮到恰好兩對',()=>[
      ...heroShares(connected),...heroShares(connected,r=>r.category===2,'對兩對')
    ],'這裡沒有篩選 BTN 面對下注會跟哪些牌。每組合法底牌都發完 990 種轉河牌。')},
    {title:'兩對這麼少，真的足以改變結果嗎？',paragraphs:[
      '在 QJT 上，把對方所有的兩對都移除，連跟自己平分的 JT 也一起拿掉。再到 JT9 做同一件事。兩張牌面的權益竟然都落在 71.7% 附近。',
      '接著把兩對放回來，只拿掉對手所有的順子。這次，JT9 的頂兩對從約 72% 上升到 77%，跟 QJT 的差距反而更大了。',
      '所以一開始有兩股力量同時在作用。對手更多順子，對 J♠️T♠️ 不利。可是從輸給另外兩種兩對，換成贏過它們，得到的好處足以蓋過這個損失。'
    ],chart:chart('每次只從 BTN 平跟範圍拿掉一類牌，重算 J♠️T♠️ 的權益',()=>[
      ...heroShares(connected,r=>r.category!==2,'去掉兩對'),...heroShares(connected,r=>r.category!==4,'去掉順子')
    ],'每次都用剩下來的組合重新算平均。這個比較能分辨權益差從哪裡來，仍然無法決定 JTs 這一手該不該下注。')},
    {title:'剩下六十個大盲，會不會比較願意下注？',paragraphs:[
      '固定位置、2.3bb 開池和三張公共牌。60bb 時，翻牌後面還有 57.7bb，約八個底池。100bb 則還有將近十四個底池。',
      '兩張牌面都變得比較常打。特別是 JT9，從不到兩成增加到約三成二。可是超過 40% 底池的下注仍然只有 0.6%，加回來的幾乎全是小注。',
      '再看 J♠️T♠️，權益跟剛才差不到 1%。後面可下的錢少了，翻前兩家走進來的組合也有變化，不能光靠一手兩對去猜整體會怎麼調整。'
    ],chart:chart('60bb，上面看 HJ 下注，下面看 J♠️T♠️ 的攤牌權益',()=>[
      ...frequencies(middle),...heroShares(middle)
    ],'自己拿頂兩對的權益比較高，整體下注頻率比較低，這兩件事在 60bb 仍然同時成立。')},
    {title:'換到 40bb，三連張越低，開池方就越要少打嗎？',paragraphs:[
      '如果只比較 QJT 和 JT9，很容易記成牌面越高越能打。這次從 9❤️8🔷7☘️ 往上挪一格，變成 T☘️9❤️8🔷。HJ 的下注頻率反而從接近七成降到四成多。',
      '先找最大順。987 要 JT，T98 要 QJ。40bb 時 BTN 面對 HJ，JTo 只有約 18% 平跟，QJo 卻有約 63% 會跟注。翻前看起來很像的兩手 offsuit broadway，現在差了五組以上。',
      '實戰可以直接問，今天對手願意平跟到哪一手不同花連張？如果他 JTo 幾乎全棄，QJo 卻常常留著，兩張看起來差不多的牌面，對手能拿來把底池造大的牌就差很多。'
    ],chart:chart('40bb，HJ 的下注頻率和 BTN 範圍裡的順子比例',()=>[
      ...frequencies(low),...boards(low).map(r=>[r.label+' BTN 順子',portion(range(low,'BTN',r.board),t=>t.category===4)])
    ],'後兩列包含所有大小的順子。兩張翻牌 HJ 的平均權益都接近 53%，只看這個數字很難分辨。')}
  ],
  rule:'先找最大順用哪兩張牌，對照翻前哪些會平跟。決定自己的兩對有多強時，另外看對手能有哪兩對，自己能贏過其中幾種。',
  transfer:'如果對手翻前拿 KQo 幾乎都加注，JT9 上的第二大順會比這個例子更放心嗎？',
  resolution:'少了平跟的 KQo，確實少掉一大批最大順。不過還要看 KQs、雙方暗三條和兩對的比例，以及對手真的加注時是哪一些牌。不能把還沒下注以前的勝率直接拿來決定跟不跟大注。'
});

export const openerButtonHijack=[hearts,aceNine,twoPair];
