import {evidence,lesson,range} from './comparison.js';

const unit='core-icm-threebet';
const first='fu-9648-CO-BB-R7.5';
const half=lesson(unit,'cutoff-even-half',['cutoff-return-ten','cutoff-return-king','@cutoff-even-jack','@cutoff-even-half','@cutoff-even-eight'],first,'AsTd',{
  title:'CO 30bb 對 BB，什麼牌願意 4bet 到 15bb，卻不願意跟最後 15bb？',
  intro:'千人賽剩 250 人，全桌 30bb。CO 開到 2bb，BB 加到 7.5bb。CO 拿 ATo 約四分之三加到 15bb，BB 推回來卻每次棄牌。要看懂這個選擇，先找出 BB 多了哪些 3bet，再看 CO 為什麼願意投入一半籌碼。',
  evidence:['fu-7979-CO-BB-R7.5-RAI','fu-11594-CO-BB-R8-R30','fu-11564-CO-BB-R10-R30'],
  sections:[
    {title:'從 Chip EV 到剩 25%，BB 的全下大幅減少',explains:['cutoff-even-jack'],paragraphs:[
      '只看 Chip EV，BB 面對 CO 最小加注，約 9.2% 加到 7.5bb、4.8% 直接推。剩 250 人，約 11.7% 加到 7.5bb，直接推只剩 0.5%。這次如果真的看到全下，KQs 對 BB 約有 46% 勝率，ATs 卻接近 56%。KQs 全棄，ATs 約 95% 跟。',
      '較常見的是加到 7.5bb。BB 先加到這個尺寸的牌從約 122 組增加到 155 組，遇到 CO 直接全下仍然跟注的牌只從約 68 組減為 63 組。跟注率從 56% 降到 41%，很大一部分是先拿來加注的牌變多了。',
      'Chip EV 的 BB 加到 7.5bb，CO 推回來，JTs 跟注比棄牌多賺約 1.63bb。A5o 雖能擋到更多 AK、AQ，遇到剩下的大 A 卻常輸踢腳，跟注要虧約 1.35bb。到了剩 250 人，JTs 從一開始就分在平跟和直接推，已經不會遇到 CO 的 4bet。',
    ],range:range('BB 面對 CO 開池，區分加到 7.5bb 和直接推',['ap-7979-CO-BB-R2','i25-BB-CO'],['Chip EV','剩 250 人'],'A5o')},
    {title:'先把強 A 放好，才知道弱 A 要做什麼',paragraphs:[
      'CO 先開池，看到 7.5bb。剩 250 人約 11% 加到 15bb，約 9% 直接推。AKo 和 QQ 幾乎每次加到 15bb，AQo 卻有約 97% 直接推。AQo 不希望讓 K 高和小對子便宜看到翻牌，AKo 則願意讓 BB 把一些較弱的牌推回來。',
      '往下看，AJo 約八成平跟，ATo 卻有約 75% 加到 15bb。兩手都擋 AA 和 AK，拿 AJo 平跟，兩家都中 J 時，還能向 BB 偶爾拿來 3bet 的 KJo、QJo 拿價值。ATo 平跟和加到 15bb 都跟棄牌接近，三者只差約 0.001 GTOW EV，頻率可能有收斂誤差。直接推到 30bb 卻比棄牌少約 0.085。',
    ],range:range('CO 面對 7.5bb，沿著 AK、AQ、AJ、AT 看下去',[first],['剩 250 人'],'ATo')},
    {title:'拿 54s 的 BB，有沒有機會讓 CO 棄牌？',paragraphs:[
      'CO 加到 15bb，BB 已經放了 7.5bb，直接推可以讓 ATo、KQo 棄牌。這條線上 BB 原本選來 3bet 的少數 54s，每次都推。換 CO 直接推，BB 的 54s 每次都棄。補 22.5bb 爭 61.5bb，至少要約 36.6% 的籌碼勝率，54s 估計只有 33.4%。',
      '現在回到 CO。先加到 15bb 再遇到全下，只要補 15bb，籌碼打平點約 24.4%。ATo 估計有約 29%，KQo 約 30%，兩手卻都棄牌。留下 15bb 的獎金價值，讓 BB 有機會拿 54s 打掉這些更強的高張。',
    ],range:range('BB 加到 7.5bb 後，對照能推回去和只能跟的差別',[first+'-R15',first+'-R30'],['CO 加到 15bb','CO 推到 30bb'],'54s')},
    {title:'CO 已經放進一半，最後 15bb 還能棄嗎？',paragraphs:[
      '拿 ATo 跟注，比留下最後的 15bb 少約 0.228 GTOW EV。同樣先加到 15bb，QQ 卻每次都跟。面對 BB 推回來，除了 54s 這些 ATo 目前領先的牌，還有 AA、KK、AK。要一起算進來，才知道有沒有足夠的勝率跟到底。',
      'BB 不只會拿 54s 推，55 也會推。不過 55 在第一步已經約 99.3% 平跟開池，只有約 0.7% 加到 7.5bb。換句話說，能走到這一步的 55 只有約 0.04 組，不能當成六組都會出現在全下範圍裡。',
    ],range:range('CO 4bet 到 15bb 之後，哪些牌能跟 30bb？',[first+'-R15-R30'],['CO 面對 5bet jam'],'ATo')},
    {title:'泡沫前 BB 加得更大，還要補的金額卻更少',paragraphs:[
      '剩 180 人和 160 人，BB 加到 8bb 遇到 CO 推，整體跟注從約 33% 減少到 30%。QQ 在 BB 先加注再跟的組合從六組減到不到兩組。這裡也要看 AA、KK、QQ 一開始有多少走這個尺寸，不能直接把少掉的組合解讀成最後棄牌。',
      '剩 152 人，BB 先加到 10bb。這次只差 20bb，籌碼門檻從約 35.8% 降到約 32.5%，跟注率反而回到約 32%。越接近泡沫，已投入金額和加注範圍的變化，有時會抵消一部分獎金壓力。',
    ],range:range('固定 CO 最後推 30bb，BB 先前加到不同尺寸',['fu-10237-CO-BB-R8-R30','fu-11594-CO-BB-R8-R30','fu-11564-CO-BB-R10-R30'],['180 人 · 8bb','160 人 · 8bb','152 人 · 10bb'],'QQ')},
  ],
  rule:'4bet 到一半，要同時準備能跟注全下的強牌和遇到全下能棄的阻擋牌。對手跟注率降低，回去看是願意跟的組合真的變少，還是前一步先加了更多弱牌。',
});

const lesser=['fu-10246-CO-BB-R6','fu-11617-CO-BB-R6'];
const two=['剩 180 人','剩 152 人'];
const cover=lesson(unit,'cutoff-return-wheel',['cutoff-return-jack','@cutoff-cover-seven'],lesser[1],'As4s',{
  title:'CO 24bb 被 BB 蓋住，A5s 和 A4s 什麼時候要分開打？',
  intro:'這桌 CO 24bb、BTN 32bb、SB 36bb、BB 34bb。CO 開到 2bb，BB 加到 6bb。千人賽剩 180 人，A4s 幾乎每次推回去，A5s 約八成推。剩 152 人，A5s 還是約八成推，A4s 卻只剩約一成。兩手都能擋住大 A，為什麼會分開？',
  evidence:['fu-11623-CO-BB-R7-R24'],
  sections:[
    {title:'跟注還剩 18bb，推回去卻可能出局',paragraphs:[
      'CO 補 4bb，翻牌底池 13.5bb，有效後手 18bb。直接推，則有機會立刻拿下 9.5bb，卻也給 BB 用強牌跟到攤牌的機會。CO 一輸出局，BB 輸了還有 10bb。',
      '兩個階段 CO 都有約兩成直接全下，平跟從約 28% 增到約 35%。剩 152 人，A4s 約 48% 棄牌、40% 平跟，只有約 13% 推。A5s 沒有這一大段棄牌，保留兩成多平跟，其餘直接推。',
    ],range:range('CO 24bb 開到 2bb，面對 BB 加到 6bb',lesser,two,'A4s')},
    {title:'兩手小 A 擋掉的跟注差不多，留下的棄牌卻不同',paragraphs:[
      '扣掉 CO 的 A4s，BB 先加到 6bb、遇到 24bb 全下會跟的牌約 36.5 組。換成 A5s 還是約 36.5 組。差別反而是 A4s 留下約 81.3 組會棄牌的牌，A5s 約 83.1 組。不能把整個策略差距都歸給擋 AA。',
      '再看 CO 自己。A4s 平跟和推都接近棄牌的獎金 EV，A5s 兩個動作都比棄牌多約 0.05 GTOW EV。A5s 能留在繼續範圍，A4s 則已經走到邊界。拿到 A5s 應該繼續這件事，比確定要推七成還是八成重要。',
    ],chart:evidence('cutoff-cover-six',3,'剩 152 人，扣掉 CO 底牌後，BB 有幾組先加到 6bb 再棄或再跟？',
      '兩手都擋住一張 A。這張圖比較組合數，跟注和棄牌的獎金 EV 還要另外看。')},
    {title:'把多出來的棄牌追到 BB 的 A4o',paragraphs:[
      '剩 152 人，BB 的 A4o 約 96% 加到 6bb，遇到 CO 推就棄牌。拿 A♠️5♠️，BB 還有九組 A4o，按加注頻率加權約 8.68 組。改拿 A♠️4♠️，連 4♠️ 一起扣掉，只剩六組，加權後約 5.79 組。',
      '光這手就差了約 2.89 組。為什麼上面那張圖，全部棄牌卻只差了約 1.83 組？因為拿 A5s 也會擋到原本能打掉的 A5o、K5o。看到一張小牌有阻擋效果，還要把其他詐唬組合放回來，才看得出整體差多少。',
    ],range:range('BB 拿 A4o，先看怎麼 3bet，再看面對全下怎麼打',['t11617-BB-CO','fu-11617-CO-BB-R6-R24'],['面對 2bb','面對 24bb'],'A4o')},
    {title:'CO 偶爾先加到 12bb，BB 的 AQs 從推改成跟',explains:['cutoff-cover-six'],paragraphs:[
      '剩 180 人，CO 加到 12bb 約有 7.6 組，剩 152 人只剩約 1.15 組。拿著 BB 的 AQs，估計 CO 這段牌裡 KK、AKs 從約 27% 增加到 58%。BB 加注能打掉的牌和願意跟到底的牌，已經不是同一批。',
      'BB 的 AQs 原本約 97% 推，後來幾乎每次只跟。BB 整體平跟從不到 1% 增到約 17%。再看 A4o。遇到 12bb，BB 推回去的頻率從約 75% 降到 25%，但 BB 先前加到 6bb 的比例從約 15% 增到 96%。光算 BB 自己，先加到 6bb 再推的 A4o 反而從約 1.36 組增加到 2.85 組。要算桌上多常看到這種全下，還得乘回 CO 選 12bb 的機會。',
    ],range:range('BB 加到 6bb，CO 再加到 12bb',lesser.map(id=>id+'-R12'),two,'AQs')},
    {title:'BB 如果直接推，ATs 的踢腳較小也有理由跟',explains:['cutoff-cover-seven'],paragraphs:[
      '剩 180 人，BB 一開始就推滿 CO 的 24bb，AJo 約兩成跟，ATs 卻每次跟。兩手都擋住同樣多的 AQo、AKo，ATs 擋三組 TT，AJo 擋三組 JJ。這次 BB 幾乎每次都推 TT，JJ 卻只推約 11%。ATs 能擋掉更多實際會推的大對子，還多了同花潛力。剩 160 人，AJo 每次棄牌，ATs 也只剩約一成跟。',
      '換到 BB 先加到 7bb 再遇到 CO 全下，從 Chip EV 到剩 250 人、160 人，BB 跟注從約 61% 降到 46%、36%。BB 輸了還有 10bb 仍然要在意這筆風險。這和 CO 一開始面對全下，是兩個不同的決定。',
    ],range:range('CO 面對 BB 直接加到 24bb，AJo 和 ATs 的跟注邊界',['fu-10246-CO-BB-R24','fu-11623-CO-BB-R24','fu-11617-CO-BB-R24'],['180 人','160 人','152 人'],'ATs')},
  ],
  rule:'被蓋住時，先比較平跟能保留的碼量，再看全下能打掉哪些牌。兩手都拿 A，常常擋住同樣多的強牌，還要看小踢腳擋住哪些詐唬，以及這手本身有沒有值得保留的跟注價值。',
});

const last=['fu-9524-CO-BB-R4.5','fu-11601-CO-BB-R4.5'];
const short=lesson(unit,'cutoff-return-volume',['cutoff-return-sevens','@cutoff-short-reply-five'],last[1],'7s7d',{
  title:'CO 40bb 面對 BB 推 15bb，跟注頻率下降，為什麼跟注組合反而比 Chip EV 多？',
  intro:'千人賽，CO 40bb 最小加注，BTN 20bb 和 SB 10bb 棄牌，BB 15bb。BB 直接推，CO 從 Chip EV 跟約 46% 降到剩 152 人只跟約 23%。看實際組合，卻從約 116 組增加到 141 組。這是讀 ICM 範圍最容易誤會的地方之一。',
  evidence:['fu-9572-CO-BB-R5-R15','fu-11588-CO-BB-R5-R15'],
  sections:[
    {title:'先看 CO 到底多開了多少牌',paragraphs:[
      '跟注率的分母，是 CO 已經開到 2bb 的手牌。CO 蓋住後面所有人，三家都不願意太常冒出局風險，原本不能開的牌也開始值得開。這些新加進來的牌遇到全下，很多都要棄掉。',
      '所以剩 250 人，跟注比例從約 46% 降到 43%，願意跟的組合反而增加到約 170 組。之後越接近泡沫，從 170 組往下減到約 141 組，仍然比 Chip EV 的約 116 組多。這兩種數字回答的問題不同。',
    ],chart:evidence('cutoff-return-volume',1,'CO 原本開池，再跟 BB 全下的加權組合數',
      '每手先乘開池頻率，再乘遇到全下時的跟注頻率。可以跟著右上、左下兩側的高張一起看。'),
      range:range('CO 面對 BB 直接推 15bb',['fu-8026-CO-BB-RAI','fu-9572-CO-BB-R15','fu-9524-CO-BB-R15','fu-11588-CO-BB-R15','fu-11601-CO-BB-R15'],['Chip EV','250 人','180 人','160 人','152 人'],'A7s',1)},
    {title:'BB 加到 4.5bb，這次 77 推，88 反而跟',paragraphs:[
      '固定剩 180 人和 152 人。CO 的 77 從約 7% 推到約 78%，88 卻從約 69% 推變成幾乎每次平跟。先看剩 152 人，BB 有哪些加到 4.5bb、又願意棄給全下的牌。',
      'T8o 和 98o 合計約 2.20 組。CO 拿 77，兩手各有兩張高牌，中 T、9 或 8 都有機會反超。換成 88，T8o 和 98o 只剩約 1.10 組。對手中一對 8，自己同時就中了暗三條。讓這兩手棄牌，對 77 更有價值。',
    ],range:range('BB 只加到 4.5bb，CO 的 77 和 88',last,two,'77')},
    {title:'66 更怕高張，為什麼不一起推？',paragraphs:[
      'BB 還有約 3.28 組 A6o 加到 4.5bb，遇到全下會棄牌。CO 拿 66 就先擋掉一半。這時 CO 平跟只要補 2.5bb，推到 15bb 卻要再放 13bb。為了打掉 T8o、98o，比平跟多冒 10.5bb 的風險，還可能遇到 BB 的六組 AA。',
      '66 推比平跟少約 0.070 GTOW EV，88 少約 0.022。77 推的頻率雖然接近八成，推卻比跟少約 0.0045，這點差距可能有收斂誤差。先把 66 和 88 留在平跟裡，比精確記住 77 要推幾成重要。',
    ],range:range('剩 152 人，找 BB 拿來加注又會棄牌的 T8o、98o 和 A6o',['t11601-BB-CO','fu-11601-CO-BB-R4.5-R15'],['面對 2bb','面對 15bb'],'T8o')},
    {title:'換 BB 先加注，要準備被推回來',paragraphs:[
      'BB 先加到 4.5bb，CO 推回 15bb，BB 還要補 10.5bb。剩 152 人，A9s 對 CO 全下範圍估計有約 55% 勝率，A6o 約 44%。兩手都可以先加到 4.5bb，最後 A9s 跟，A6o 棄牌。',
      'BB 先拿 T8o 加注也有同樣的考量。它擋住部分 TT、88，能讓 CO 一些弱牌棄掉，但遇到全下，跟注卻比棄牌少約 1.7 GTOW EV。看到 A9s 願意跟到底，不要直接把所有同花 A 都當成價值加注。先看對方推回來時，還有多少踢腳較小的 A 願意打光。',
    ],range:range('BB 加到 4.5bb 再遇到全下，查看 A9s、A6o 和 T8o',last.map(id=>id+'-R15'),two,'A9s')},
    {title:'如果 BB 可以選 5bb，還要確認哪些牌提早推了',paragraphs:[
      '剩 250 和 160 人時，BB 都能加到 5bb。A2o 從約 73% 加到 5bb、幾乎不直接推，變成約 27% 加到 5bb、其餘直接推。原本有機會遇到 CO 再加注的牌，有一大部分已經提前打光。',
      '同一段時間，BB 對 CO 的風險溢價從約 5.9% 增加到 16.4%，CO 對 BB 卻從約 3.5% 降到 2.1%。兩邊會用不同方式處理風險。CO 可以多開、遇到全下再放棄，BB 主動推則能讓這批牌當場棄掉。',
    ],range:range('固定 CO 開到 2bb，BB 如何分配 A2o？',['t9572-BB-CO','t11588-BB-CO'],['剩 250 人','剩 160 人'],'A2o')},
  ],
  rule:'比較大碼對短碼的跟注，先把開池比例乘回去。開得很寬，即使只跟其中一小部分，仍然可能比原來跟更多組合。遇到沒有直接推的 3bet，才另外找哪些牌可以利用對方的出局壓力。',
});

export const cutoffReturns=[half,cover,short];
