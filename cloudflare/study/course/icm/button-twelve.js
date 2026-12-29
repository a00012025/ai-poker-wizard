import {evidence,handsTable,lesson,range} from './comparison.js';

const unit='core-icm-threebet';
const open='br-t11618-BTN-R2';
const big='bub-11618-BTN-BB-R2';
const smallBack=open+'-R4-F';
const bigBack=open+'-F-R4p5';
const smallPush=open+'-R14-F';
const bigPush=open+'-F-R12';
const rejam=lesson(unit,'bubble-button-chip-jacks',['@bubble-button-chip-jack','@bubble-button-four-bet'],bigBack,'As8s',{
  title:'BTN 12bb 開到 2bb，BB 只加到 4.5bb，哪些牌適合直接推回去？',
  intro:'千人賽剩 152 人，CO 4bb 已經棄牌，BTN 12bb、SB 14bb、BB 16bb。BTN 開到 2bb，SB 棄牌。BB 加到 4.5bb，BTN 拿 A8s 幾乎每次推，KQo 卻每次跟。兩手都能擋住大牌，為什麼選擇不同？',
  evidence:['ft-7965-BTN-BB-R2','return-7965-BTN-R2-F-R4'],
  sections:[
    {title:'先看哪些牌還能開到 2bb',explains:['bubble-button-chip-eights'],paragraphs:[
      '只算 Chip EV，BTN 約 11% 最小加注。換成泡沫期，最小加注還有約 10%。整體差不多，但原本會開到 2bb 的 JTs、KTs 現在全都改成 11.9bb 或 12bb。88 也只剩約 3% 開到 2bb，AKo 反而從約 16% 增加到 34%。',
      '所以看到 JTs 原本願意跟注全下，到了泡沫期卻從跟注圖上消失，不能直接判斷它改成開池後棄牌。它在輪到 BB 加注之前，就已經選了另一種打法。77 還有約 8% 開到 2bb，TT 卻把六組全分到 11.9bb 和 12bb。看到跟注全下的圖上有 77 卻沒有 TT，就先回來查這一步。',
    ],range:range('固定 BTN 12bb，先比較 JTs、KTs 和 AKo',['f7965-BTN','t11618-BTN'],['Chip EV','泡沫期'],'JTs')},
    {title:'BB 的兩種 3bet，強牌放在哪一邊？',explains:['bubble-button-nine','bubble-button-chip-nine','bubble-button-chip-jacks'],paragraphs:[
      'Chip EV 的 BB 直接推約 19.5%，加到 4bb 不到 1%。剩 152 人，直接推只剩約 11.5%，加到 4.5bb 卻超過 14%。AKo、AQo 這次都放到 4.5bb。現在看到直接推，反而不必擔心每次都碰到 AK。',
      'BB 推到 12bb，A8o 的估計攤牌勝率已經超過 53%，卻仍然棄牌。補 10bb 爭 25.5bb，算籌碼不到四成就打平。但對手能讓 BTN 出局，CO 還剩 4bb，棄牌能保留 10bb。A9o 和 A8s 才是願意跟注全下的那一邊。',
      '再看 BTN 先開到 2bb 的 K9s。把六家棄牌的資訊算進去，對大盲全下範圍的估計勝率從 Chip EV 的 42.4% 升到 47.6%，卻從全部跟注變成全部棄牌。贏面提高，仍然補不回輸了比 4bb 短碼先出局的代價。',
      'BB 如果只 3bet 到 4bb 或 4.5bb，換 BTN 拿 JJ 來看。打 Chip EV，BTN 面對 4bb 約 65% 推回去。泡沫前，面對 4.5bb 卻每次都推。光看大盲願意跟注全下的牌，JJ 的估計勝率從約 37% 提高到 49%。',
    ],range:range('SB 棄牌，BB 看見 BTN 最小加注',['ft-7965-BTN-BB-R2',big],['Chip EV','泡沫期'],'AKo')},
    {title:'面對 4.5bb，A8s 希望 BB 棄掉什麼？',paragraphs:[
      'BB 選了 4.5bb，BTN 再推，A8s 被跟注時只剩約三成勝率。可是這次 BB 的 3bet 裡還有 K3o、Q5o 這些弱牌。計入前六家的棄牌資訊，估計 A8s 推回去能讓 BB 棄牌約 56%，只看 Chip EV 時約 31%。',
      'A8s 領先很多會棄牌的組合。讓它們棄牌，能直接贏下已經有 8bb 的底池，也讓 K、Q 沒機會在翻後反超。雖然被跟注時勝率較低，BTN 拿 A8s 仍可能值得推，因為 BB 更常直接棄牌。',
    ],range:range('BTN 對 BB 兩種加注，對照 A8s 和 A9o',[bigBack,bigPush],['加到 4.5bb','推到 12bb'],'A8s'),
      chart:evidence('bubble-button-chip-ace',2,'BTN 拿 A8s 推回去，BB 估計有多常棄牌？',
        'Chip EV 是面對 4bb，泡沫期是面對 4.5bb。每一種都列出只考慮兩家和再計入前面棄牌的估算。',1)},
    {title:'KQo 被跟注的勝率更高，為什麼不推？',explains:['bubble-button-four-bet','bubble-button-slow'],
      paragraphs:[
      '再比較 A9o 和 KQo。對 BB 的 3bet，兩手勝率都約五成，推回去被跟卻只剩約 26% 和 30%。A9o 擋到 AA、AK 和 AQ，估計能留下約 104 組會棄牌的牌，KQo 剩約 98 組。A9o 在這裡約七成推，KQo 每次平跟。不過 BTN 原本只有約 6% 的 A9o、8% 的 KQo 會先開到 2bb。這是遇到 4.5bb 以後的分配，不能當成拿到 A9o 就有七成推。',
      '平跟只要再補 2.5bb，翻後還有位置。KQo 可以保留 K3o 和 Q5o，兩邊中一樣的頂對時還能向對手拿價值。AA 也有約一半平跟，KK 只剩約一成，AKo 每次推。牌越不容易被翻牌反超，越有理由讓較弱的牌留下來。實戰若 BB 很少拿 K3o、Q5o 加到 4.5bb，A9o 就少了一批能打掉的牌。這手推和平跟原本只差約 0.0045 GTOW EV，推的頻率較高，平跟的 EV 卻略高，可能有收斂誤差。先重新評估 A9o，別因為擋到 AA 和 AK 就決定推。',
    ],range:range('BB 已經加到 4.5bb，再遇到 BTN 推 12bb',[bigBack+'-R12'],['BB 的回應'],'AKo')},
  ],
  rule:'短碼開池遇到 3bet，先看對手拿哪些強牌直接全下，又拿哪些強牌和詐唬一起加到 4.5bb。再看自己推回去能打掉多少活牌，以及平跟有沒有機會向更差的同點數手牌拿價值。',
});

const blinds=lesson(unit,'bubble-button-king-five',['@bubble-button-king-five','@bubble-button-risk'],smallBack,'Ks5s',{
  title:'同樣是 8bb 的底池，BTN 12bb 面對兩個盲位，為什麼換一批牌推？',
  intro:'CO 只剩 4bb，千人賽只差兩人進錢圈。BTN 12bb 最小加注，SB 14bb 加到 4bb，BB 16bb 棄牌。換成 SB 棄牌、BB 加到 4.5bb，底池也有 8bb。BTN 兩次都剩 10bb，K5s 在第一種情況約四成推，第二種幾乎全棄。A9o 的方向剛好相反。',
  sections:[
    {title:'先還原兩個盲位的加注範圍',paragraphs:[
      'SB 在翻後沒位置，平跟還可能遇到 BB squeeze。這桌只有約 0.2% 平跟，約 13% 推，約 4.6% 加到 4bb。AA、KK 幾乎全在 4bb，AQo 和大部分 AJo 卻直接推。再往下，A9o 和 KJo 各有約一半加到 4bb。這是一個很極化的 3bet 範圍。',
      'BB 前面只剩 BTN，跟注就能看翻牌，也另有約 14% 加到 4.5bb。AQo、AJo 這次幾乎都在，還能找到 K3o 和 Q5o。SB 會加到 4bb 的 A9o，BB 卻幾乎不會加到 4.5bb。',
    ],range:range('看兩邊的 AA、AQo、A9o、KJo，分別選了哪一個尺寸',[open,big],['SB 14bb','BB 16bb'],'A9o')},
    {title:'兩次推都能賺約 3bb，為什麼一次要棄？',explains:['bubble-button-risk','bubble-button-prize'],
      paragraphs:[
      '拿 K5s 推回去，估計 SB 約 58% 棄牌，BB 約 51% 棄牌。對 SB 比較容易立刻贏，對 BB 被跟注後比較有機會贏。把兩個結果加權，只算籌碼，對 SB 約多 3.0bb，對 BB 約多 3.1bb。',
      '但是兩種推法對預期獎金的影響不一樣。泡沫前，不必攤牌就能從 10bb 增加到 18bb，非常有價值。光看 BTN 對 BB 這一推，如果 BB 棄牌，BTN 就有 18bb。若 BB 跟注，BTN 得分到 25.5bb 的約 71% 才能平均拿回 18bb。就算對某一手牌略微領先，也可能更希望它棄牌。對 BB 被跟注後多出來的勝率，未必補得回更常需要冒出局風險的代價。',
    ],chart:evidence('bubble-button-risk',4,'BTN 推回去比直接棄牌多多少獎金 EV？',
      '原賽事 GTOW EV。同樣的兩次 K5s 全下，改用獎金衡量，一次接近打平，一次有明顯損失。')},
    {title:'A9o 為什麼剛好相反？',paragraphs:[
      'BB 加到 4.5bb 的範圍有 AQo、AJo，SB 不少同樣的牌已經推走。A9o 的 A，能減少 BB 拿到這些強 A 的組合。K5s 的 K 對 SB 的 KK 很有用。只看有沒有一張 A 或 K 不夠，還要看對手把它們放在哪一條線。',
      'BTN 拿 A9o 推，估計 SB 和 BB 各有約 56% 會棄牌。對 SB 推比棄牌少約 0.068 GTOW EV，對 BB 推則多約 0.025。面對 SB，BTN 約 99% 棄牌，面對 BB 卻有約七成推。除了比較被跟注時的勝率，還要注意棄牌那一家的盲注。和 SB 打光能爭 26bb，和 BB 打光只爭 25.5bb。',
    ],range:range('BTN 開到 2bb，分別遇到 SB 和 BB 的 3bet',[smallBack,bigBack],['SB 到 4bb','BB 到 4.5bb'],'K5s')},
    {title:'直接全下時，再看 ATs 的分界',paragraphs:[
      'SB 直接推，BB 棄牌，BTN 拿 ATs 棄牌、AJs 跟。換 BB 直接推，兩手都跟。SB 推的 AJo、AQo 都在壓制 ATs，BB 卻把不少這類牌留在 4.5bb。這一次對手沒有下一步能棄牌了，直接看哪些 A 還在推牌範圍裡。',
      '碰到 AJo，ATs 只能靠 T、順子或同花等方式反超，AJs 卻很常平分底池。這就是為什麼面對 SB 直接推，這兩手會分開。BTN 棄牌還有 10bb，超過 CO 兩倍。當獎金有很大一部分來自跨過泡沫，保留這段領先很有價值。只用平均能多拿幾個大盲，很容易把兩條 EV 接近的線排錯順序。',
    ],range:range('同樣要補 10bb，換成直接面對全下',[smallPush,bigPush],['SB 推，BB 棄','BB 推'],'ATs')},
  ],
  rule:'底池相同，先比較兩個盲位各自拿什麼牌做這個動作。最有用的阻擋牌，是能擋住這條線上真的會繼續的組合。接近泡沫，再把不必攤牌就能贏的機會單獨拿出來看。',
});

const cold=open+'-R4';
const squeeze=lesson('core-icm-squeeze','bubble-button-sixes',['@bubble-button-sixes'],cold,'6s6d',{
  title:'BTN 開池、SB 3bet，為什麼 BB 拿 66 推，99 卻幾乎都棄牌？',
  intro:'千人賽剩 152 人。BTN 12bb 開到 2bb，SB 14bb 加到 4bb，BB 16bb。BB 拿 66 幾乎每次推到 14bb，這筆全下有約一半不用攤牌就能贏。這個一半是怎麼算出來的？把行動順序走一遍，還能解釋為什麼 SB 拿 TT 有時候要跟，有時候要棄。',
  evidence:[open,'t11618-BTN'],
  sections:[
    {title:'先算 BTN 棄牌，再算 SB 跟著棄牌的機會',explains:['bubble-button-king-queen'],paragraphs:[
      'BB 推到 14bb，先輪到 BTN。BTN 最多跟到 12bb，跟輸直接出局。扣掉 BB 的 66、算進前面五家的棄牌，估計 BTN 約 79.7% 棄牌。A9o、KQo 原本可以開到 2bb，看到 SB 加到 4bb、BB 又推回來就不跟了，連 JJ 都幾乎每次棄牌。',
      'BTN 棄牌以後，SB 已經放了 4bb，還要補 10bb，估計約 62.8% 棄牌。把 79.7% 乘上 62.8%，得到約 50%。第二個比例一定要用 BTN 已經棄牌之後的數字，才能算出兩個人都放棄底池的機會。',
      '改拿大牌就能看到差別。面對小盲加到 4bb，大盲拿 KQo 約 78% 推，AJo 卻不到 1% 推。換成小盲直接推 14bb，大盲不能再讓他棄牌，這時拿 KQo 全棄，AJo 卻約八成跟。單挑對小盲這一段牌，KQo 估計只有約 43% equity，AJo 則有約 55%。',
    ],range:range('BB 面對兩家加注，推到 14bb 的牌從哪裡來？',[cold],['BB 16bb'],'66')},
    {title:'兩家都棄只是其中一個結果',paragraphs:[
      '只照兩個還在底池的對手估算，66 約 53% 能讓兩家棄牌。把前面五家棄牌也算進去，才降到約 50%。99 同樣從約 51% 降到 48%。拿到中對，沒有擋住大部分願意跟的高張，想靠對手都棄牌，這 3% 的差距就會影響推牌的收益。',
      'BB 的 44 約 38% 推，55 約 69%，66 幾乎每次推。再往上，77 約 87%，88 只剩三成，99 不到 3%。到了 TT，卻又幾乎每次都推。這個反常的順序，要從 SB 會棄掉哪些牌來解釋。',
    ],chart:evidence('bubble-button-both-fold',1,'BB 推回去，兩家都棄牌的估計機會',
      '只看仍在底池的兩位對手，和再加入前五家棄牌後的估計。兩種都按先後順序計算。')},
    {title:'99 多擋了三組會棄牌的 A9o，TT 擋到的卻是跟注',explains:['bubble-button-sixes'],paragraphs:[
      'SB 的 A9o 約一半加到 4bb。BTN 棄牌後，這將近六組 A9o 遇到全下都會棄。拿 99，六組立刻少掉一半。66 也擋掉一半的 A6o，但 SB 原本就幾乎不會拿 A6o 加到 4bb。',
      '看 SB 願意跟注的牌，主要有 AA、KK、TT 和 AK。66 和 99 對這段範圍的攤牌勝率都只有三成左右，99 對 A8o 的優勢用不上，因為 A8o 早就棄牌了。換成 TT，卻能把 SB 原本會跟的 TT 從約三組減到半組。回到 BB 決定要不要推，66 比棄牌多約 0.094 GTOW EV，99 少約 0.067，TT 又多約 0.214。',
      '如果 SB 直接推 14bb，這次 BB 拿 66 每次棄牌，99 卻有約四成跟注。因為 SB 會用 77 直接推，99 對它的領先能一路保留到攤牌。看看同一個對手能不能再棄牌，就知道哪一手中對比較值得拿來打光。',
    ],range:range('BTN 開到 2bb，BB 面對 SB 的兩個加注尺寸',[cold,open+'-R14'],['SB 加到 4bb','SB 推 14bb'],'99')},
    {title:'BTN 一跟，SB 的 TT 從每次跟變成每次棄牌',paragraphs:[
      '固定 SB 的 TT。BTN 棄牌，SB 對 BB 約有 55% 勝率，兩家打光，SB 每次跟。BTN 跟到 12bb，SB 補的還是 10bb，最後底池更多，TT 卻每次棄牌。',
      'BTN 跟到 12bb、兩盲各放進 14bb，主池 37bb，邊池只有 4bb。TT 對 BB 單獨爭的邊池平均能拿約 57%，但是對到 BTN 願意跟兩家全下的強牌，主池平均只剩約 25%。就算贏過 BB，輸給 BTN 也可能只拿回 4bb，少於現在棄牌能留下的 10bb。',
    ],range:range('SB 已加到 4bb，輪到自己補 10bb，先看 BTN 怎麼選',[cold+'-R14-F',cold+'-R14-C'],['BTN 棄牌','BTN 跟注'],'TT')},
    {title:'換成 SB 直接全下，BTN 的 AKs 也會遇到同一個問題',paragraphs:[
      'SB 直接推到 14bb。BB 棄牌，BTN 拿 AKs、AKo 都跟。BB 跟到 14bb，輪到 BTN 只要補最後 10bb，兩手 AK 卻都棄牌。這時 BTN 只能爭主池，連額外的 4bb 都跟他無關。',
      'QQ 還能跟。估計 QQ 約 46% 能獨贏主池，AKs 只約 36%，雖然 AKs 更常平分，能拿回的部分還是不同。再回到最初那條線，SB 只加到 4bb，BB 推回 14bb，BTN 拿 AKo 卻約 99% 跟注。因為 SB 還能棄牌，BB 也能拿 KQo、66 這些牌推。想看主池勝率，要用兩個人都已經願意打光的範圍，不能拿原本開池和 3bet 的牌來算。',
    ],range:range('BTN 面對全下，兩盲都已經放進 14bb 了嗎？',[smallPush,open+'-R14-C',cold+'-R14'],['SB 推、BB 棄','SB 推、BB 跟','SB 4bb、BB 推'],'AKo')},
  ],
  rule:'兩個對手還在，先算第一家棄牌，接著算第一家棄後第二家也棄的機會。有人已經跟注全下，就切換到新的跟注範圍，再把自己能贏的主池、邊池分開估。',
});

const shoved='br-t11618-BTN-R12';
const over=lesson('core-icm-short-rfi','bubble-button-tens',['bubble-button-kings','bubble-button-queen','bubble-button-last-two'],shoved+'-R14','TsTd',{
  title:'BTN 推 12bb、SB 再推 14bb，BB 的 TT 比 AKo 更常獨贏，為什麼卻要棄牌？',
  intro:'千人賽剩 152 人。BTN 12bb 直接全下，SB 14bb 也推，BB 有 16bb。只算三個人爭的主池，TT 大約 37% 能獨贏，AKo 約 34%。實際上 TT 幾乎全部棄牌，AKo 每次都跟。先從 SB 還多出來的 2bb 看起。',
  evidence:[shoved+'-C-R14'],
  sections:[
    {title:'SB 可以留下 2bb，先看哪些牌願意這樣做',paragraphs:[
      'BTN 推了以後，SB 全部手牌裡約有 2% 只跟到 12bb，另外約 5% 推到 14bb，合計約 7% 繼續。AA 幾乎每次只跟，KK 卻幾乎每次推。TT 多半推，QQ 又有超過一半只跟。',
      '看起來 AA 很想讓 BB 一起打，KK 和 TT 則希望 BB 棄牌。但對這三手來說，平跟和全下的獎金 EV 都差不到 0.002，頻率也可能受收斂誤差影響。先確認多推 2bb 到底會讓哪些牌改變決定。',
      'SB 只跟 12bb，BB 再推到 14bb，SB 還能棄牌留下 2bb。實際上 AQo 在這裡幾乎都補最後 2bb，AJo 卻有約兩成會棄牌。',
    ],range:range('BTN 推 12bb，SB 有 14bb，對照 AA、KK、QQ 和 TT',[shoved],['SB 決定'],'KK')},
    {title:'SB 多推 2bb，BB 的 AQs 為什麼就要棄牌？',paragraphs:[
      'BB 拿 AK，無論 SB 跟或推都會繼續。往下看到 AQo、AJs，兩種情況都棄牌。真正有差的是 AQs。SB 跟 12bb，BB 的 AQs 約六成會跟。SB 推到 14bb，BB 的 AQs 卻幾乎每次棄牌。',
      '所以 SB 拿 AA，只跟到 12bb 還有機會向 AQs 拿價值。換成 KK、TT，多推 2bb 可以打掉 AQs，卻打不掉 AK。即使公共牌出現 A 對 KK 不利，也不能假設全下就能避免遇到 Ax。',
      '把前五家的棄牌算進去，假設 BB 也跟注，翻後不再下注，兩次試算中 AQs 平均都能分到約 36% 的主池。跟到 12bb 時，SB 還有 2bb、BB 還有 4bb，實戰翻後仍可以下注。跟到 14bb，SB 已經全下，BB 只剩 2bb。',
      'BB 要多冒的這 2bb，只能用來跟 SB 爭 4bb 的邊池。它不會讓 BB 更常贏過 BTN。接近泡沫時，兩個大盲還能讓自己多撐幾手，這個差異值得另外算。',
    ],range:range('BB 面對兩家入池，先選 AQs，再比較 TT 和 AKo',[shoved+'-C',shoved+'-R14'],['SB 跟 12bb','SB 推 14bb'],'AQs'),
      comparison:handsTable('SB 多推 2bb，BB 的 Ax 有多常繼續？',[shoved+'-C',shoved+'-R14'],['SB 跟 12bb','SB 推 14bb'],
        ['AKs','AKo','AQs','AQo','AJs'],'play','SB 只跟時，BB 還能再加到 14bb。第一欄把跟注和再加注都算在內。',1)},
    {title:'三個人攤牌，獨贏不等於平均能分多少',explains:['bubble-button-tens'],paragraphs:[
      '固定 SB 推到 14bb。三人各拿 12bb 出來，再加上前注，主池 37bb。TT 約 37.4% 獨贏，只有約 1.6% 平分。AKo 約 33.7% 獨贏，卻有約 13.6% 平分。因為兩家都可能拿 AK，打到攤牌常常會一起贏過第三家。',
      '兩家平分拿一半，三家平分拿三分之一。把實際分到的部分加回來，TT 平均拿主池約 38%，AKo 約 40%。換成 JJ，獨贏已經約 43%，平均能拿約 44%，也能跟。',
    ],chart:evidence('bubble-button-tens',1,'三人主池，TT 和 AKo 獨贏與平分各有多常？',
      '每次只固定 BB 底牌，另外兩家依原本的全下策略分配，排除互相衝突的組合。')},
    {title:'最後 4bb，只有兩個盲位在爭',paragraphs:[
      '邊池只要打贏 SB。TT 估計能拿約 47%，AKo 約 56%，JJ 約 55%。AKo 一方面更常從主池分回一部分，另一方面也更有機會拿下邊池。兩邊加起來，剛才只比較獨贏時看到的順序就換了。',
      'BB 跟輸還有 2bb。只拿邊池會剩 6bb，和兩池都輸的後續差很多。回到這手的獎金 EV，TT 跟注比棄牌少約 0.266 GTOW EV，AKo 卻多約 0.506。只差兩個人就進錢圈，每種結果能留下多少籌碼都要分開看。',
    ],chart:evidence('bubble-button-tens',3,'只爭兩盲多放的 4bb，BB 平均能分多少？',
      '同一手牌的主池和邊池對手不同，兩個百分比要分別乘上各自的底池大小。')},
  ],
  rule:'多人全下，先分清楚獨贏、平分和平均份額。AK 很容易跟另一家分主池，別只看它有多常全拿。還有邊池，就另外算只要贏過那一家時，最後能留下多少籌碼。',
});

export const buttonTwelve=[rejam,blinds,squeeze,over];
