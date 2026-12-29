import {actionsTable,evidence,lesson,line,range,short,stages} from './comparison.js';

const unit='core-icm-bvb-preflop';
const jamField=['t9572','t9524','t11601','t9704','t17636'];
const jamLabel=['250 人','180 人','152 人','100 人','決賽桌'];
const minBack=['fu-9572-SB-R2-R4','fu-9524-SB-R2-R4'];
const ten=lesson(unit,'approach-blind-return-four',['approach-blind-return-short','@blind-field-sparse','late-call'],minBack[1],'4s3s',{
  title:'盲戰 10bb，從剩 25% 到進錢圈，為什麼先放棄大部分的 limp？',
  intro:'千人賽，SB 10bb、BB 15bb。只看 Chip EV，SB 拿 43s 每次都補盲。剩 250 人，多半開到 2bb，遇到 4bb 就跟。剩 180 人，約 66% 開到 2bb，這時遇到 4bb 卻幾乎每次全下。再等二十個人出局，第一步就棄牌。這幾次變化，要先從整個範圍看起。',
  evidence:['t9572-BB-SB','t9524-BB-SB','fu-11601-SB-C-R2.5','fu-11601-SB-C-R10','fu-9572-SB-C-R10'],
  sections:[
    {title:'一開始消失的是補盲，再來才是全下',paragraphs:[
      'Chip EV 有四分之一的牌補盲，最小加注不到 1%。到了剩 25%，兩個行動的角色對調，最小加注約 14%，補盲不到 1%。原本的補盲當然沒有全部變成加注，還有不少牌直接棄牌。',
      '剩 18% 時，SB 還有超過一半的牌直接推。接下來從 180 人走到 152 人，全下率降到約 43%，兩個階段相差約 10%。開池也從約 13% 減到 6%。此時 BB 可以讓 SB 出局，SB 贏了卻只會把 BB 打到 5bb。兩邊需要冒的風險差得很遠。',
    ],comparison:actionsTable('SB 10bb，還沒指定手牌時的第一個選擇',line(short,'SB'),stages,
      [['補盲','call'],['開池','raise'],['全下','jam'],['棄牌','fold']],
      '前三欄開到 2bb，後兩欄開到 2.25bb。看棄牌增加了多少，再看是從哪些行動減少。'),
      range:range('先看同花連張 43s、54s，再看大對子 QQ',line(short,'SB'),stages,'43s',1)},
    {title:'開到 2bb 後，對手用哪些牌讓你再做一次決定？',paragraphs:[
      '固定剩 250 和 180 人，兩次都是 SB 開到 2bb，BB 可以加到 4bb 或直接推。BB 用 4bb 的頻率從 3% 增加到約 11%。剩 250 人，J5o 幾乎直接推、87o 幾乎都平跟。到了剩 180 人，扣掉 SB 的 43s，BB 加到 4bb 的牌除了 AQo、KQo 各接近十二組，也多了約九組半 J5o、七組多 87o。',
      'SB 面對 4bb，平跟從三成掉到約 1%。43s 原本幾乎每次平跟，現在幾乎每次推。QQ 也一起從多半跟注變成多半推。這樣打，43s 有機會直接贏下 7bb，QQ 則有機會被那批兩張大牌跟注。這裡沒有 BB 最後跟注的逐手解，不能把所有 J5o 和 87o 都算成會棄牌。實戰遇到只拿大對子加到 4bb 的對手，43s 不容易讓他棄牌，被跟時也少了對兩張高牌的勝率，反推的理由就弱了很多。',
      'BB 如果一開始就推，43s 在這兩個階段都棄牌。自己推還能讓對手棄牌，跟注全下只能靠攤牌贏。這兩個決定一定要分開看。',
    ],range:range('同一個價格，SB 面對 4bb 怎麼回應？',minBack,['剩 250 人','剩 180 人'],'43s')},
    {title:'看到 99 從加注變過牌，先看這條線多久發生一次',explains:['blind-field-sparse','blind-field-jack-call','approach-blind-return-short'],
      paragraphs:[
      'SB 補盲，BB 的 99 在剩 180 人時幾乎每次加到 2.5bb，剩 152 人只剩約 0.6%。看起來變化非常大。但在剩 152 人的解裡，每一萬次棄牌到 SB，只會有約八次補盲。扣掉 BB 的 99，所有補盲的牌加起來甚至不到一個完整組合。',
      '少數走到這裡的牌，仍然要區分加注和全下。剩 250 人，SB 補盲遇到全下還能跟 Q8s。剩 152 人，K9s 面對 2.5bb 大多跟，面對全下卻連約 55% 的估計攤牌勝率都不夠。補 1.5bb 能保留籌碼，補 9bb 一輸就出局。',
    ],chart:evidence('blind-field-jack-call',4,'剩 152 人，SB 補盲遇到全下，跟注比棄牌多多少？',
      '單位為 GTOW EV。這是少數先補盲的牌，不代表 K9s 在第一步就應該棄牌。',1)},
    {title:'進了錢圈，再把 BB 原本棄掉的小對子找回來',paragraphs:[
      '換到 BB 面對 SB 直接推。剩 250 人跟約 37%，剩 152 人只跟約 17%。一過泡沫，剩 100 人又回到約 40%。22 有一段時間完全跟不了，進圈後一路到剩兩桌都能跟，到了決賽桌才又開始混合。',
      'SB 也跟著改變。從剩 152 人到剩 100 人，補盲從不到 0.1% 回到約 7%，全下從約 43% 回到 51%。到了決賽桌，SB 仍有約 50% 會推，BB 卻只跟約 32.5%。從剩 100 人到決賽桌，BB 對 SB 的風險溢價從約 2.5% 升到 4.9%。SB 推得一樣多，還要看裡面是哪些牌，以及跟輸後只剩 5bb 的代價。',
    ],range:range('BB 15bb 面對 SB 推 10bb，追蹤 22',line(jamField,'BB-SB-jam'),jamLabel,'22')},
  ],
  rule:'10bb 盲戰，先看第一步還有沒有一整段牌值得補盲，再準備遇到再加注時怎麼打。接近泡沫，主動全下和跟注全下之間的差距會拉大。進圈後要重新檢查小對子能不能跟。',
});

const limp=['t10275-BB-limp','t9704-BB-limp','t12046-BB-limp','t12265-BB-limp'];
const last=['24 人','16 人'];
const limpEnd=['stage-12046-limp-R10','stage-12265-limp-R10'];
const free=lesson(unit,'blind-field-five-four',['@blind-field-free','@blind-field-queen-call'],limp[2],'5s4d',{
  title:'有免費翻牌可以看，BB 為什麼拿 54o 推，54s 卻過牌？',
  intro:'千人賽最後三桌，SB 10bb、BB 15bb。棄牌到 SB，他補盲。BB 拿 54o 約 94% 推到 10bb，拿 54s 卻每次都過牌。兩手牌擋住相同點數，讓 SB 棄牌的機會幾乎一樣。差別要從過牌可以保留多少價值開始看。',
  evidence:['t12046-SB','t12265-SB'],
  sections:[
    {title:'先用 72 看懂免費翻牌的價值',explains:['blind-field-free','blind-field-queens'],paragraphs:[
      '先回到同樣碼量、還有 750 人的時候。SB 補盲，BB 的 72o 會加到 4bb，72s 卻過牌。72s 加注的獎金 EV 確實比 72o 高，大約是 0.302 對 0.262。可是 72s 過牌已經有 0.362，這次加注反而少了 0.06。',
      '72o 過牌只有 0.252，換成加注，現在就多了一個讓對手棄牌的機會。換成 72s，免費看翻牌就有機會拿到同花聽牌或後門同花。算加注好不好，要拿它跟這手牌自己的過牌比。',
      '另一個極端是 QQ。剩 750 人，BB 拿 AA、KK、JJ 都加到 2.5bb，QQ 卻幾乎每次都過牌。扣掉兩張 Q，SB 留在 limp 的 Q2o 從約 9.5 組變成 4.8 組。較弱的 Qx 變少是其中一個考量。到了最後三桌，同樣的阻擋效應還在，QQ 卻已經更適合加注。',
    ],chart:evidence('blind-field-free',3,'SB 補盲，BB 加到 4bb 比過牌多多少獎金 EV？',
      '單位為 GTOW EV。只比較能選 4bb 的三個階段，最後三桌沒有這個選項。')},
    {title:'最後三桌，過牌和推到 10bb 差多少？',paragraphs:[
      '剩 24 人，BB 可以過牌、加到 2.5bb，或推到 10bb。54o 和 54s 全下時，按手牌組合估計，對手都有約 73% 棄牌。兩手推都很常直接拿到 3bb，但 54s 過牌的好處也更大。',
      '54o 推比過牌只多約 0.0016 GTOW EV，54s 推反而少約 0.011。A8o、A8s 也有類似的差異。這時不需要硬記 54o 推九成多、65o 有幾成。像 54o 這麼接近的差距，很容易受到收斂誤差影響。若不想把 54o 打得這麼積極，過牌比加到 2.5bb 更合適。這個小尺寸反而比過牌少約 0.009 GTOW EV。',
    ],range:range('SB 補盲，觀察 BB 的 54o 和 54s',limp,['750 人','100 人',...last],'54o'),
      chart:evidence('blind-field-five-four',3,'剩 24 人，過牌和推到 10bb 各有多少獎金 EV？',
        '單位為 GTOW EV。先拿同一手牌的兩個行動相減，再比較同花與非同花。',1)},
    {title:'T2o 也常推，這次還多擋到一些跟注',explains:['blind-field-ten-two-jam'],paragraphs:[
      'T2o 和 54o 都很常推。扣掉 T2o 之後，估計 SB 棄牌增加到約 75%。這張 T 擋掉了什麼？先看 TT，再看 QTs、JTs。拿著一張 T，原本六種 TT 只剩三種，四種 QTs 和 JTs 也各少一種。',
      '把 SB 先補盲、再跟注的比例都算進去，TT 從約 1.28 組降到 0.64 組。JJ 就完全沒變。這裡適合先找會跟注全下的牌，再談一張 T 有沒有用。光知道它能擋住 T 開頭的牌，還不知道全下能多打掉多少牌。',
    ],chart:evidence('blind-field-ten-two-jam',2,'拿 54o 或 T2o，SB 還有幾組牌先補盲再跟注全下？',
      '同一手牌可能很少補盲，所以加權後常常不到一整組。')},
    {title:'倒過來，SB 有四成四勝率，還是不能跟',paragraphs:[
      'SB 拿 Q7o，看到對手會推 T2o、54o，當然有不少機會領先。BB 也會推 A7o、K7o、A8o。整體估算約 44.5% 勝率，補 9bb 爭 21bb，剛好超過籌碼打平點的 42.9%。',
      '剩 24 人，SB 跟輸就出局。看跟注的獎金 EV，Q7o 和 J8o 都要棄牌。換成 Q8s、J9s，估計勝率接近 49%，才值得跟。剩 16 人，J8o 對 54o 有約 63% equity，對 BB 全部會推的牌卻只剩約 45%，跟注比棄牌少約 0.203 GTOW EV。知道對手偶爾推得很弱，還得看他總共會推多少這種牌。',
    ],range:range('SB 補盲後遇到全下，哪些牌還能跟？',limpEnd,last,'Q7o')},
  ],
  rule:'BB 有免費翻牌可看，先從過牌本來就能贏多少想起。同花讓過牌有價值，非同花弱牌才比較需要靠加注取勝。再看它擋掉的是會跟注的 TT，還是本來就要棄牌的弱牌。',
});

const reRaised=['stage-12046-SB-R4p5','stage-12265-SB-R4p5'];
const finalBB=['stage-12046-SB-R4p5-R10','stage-12265-SB-R4p5-R10'];
const five=lesson(unit,'blind-field-four-three',['@blind-field-seven-two','@blind-field-queens-limp','@blind-field-four-three'],reRaised[0],'4s3s',{
  title:'SB 只剩 10bb，開到 2bb 遇到 4.5bb，怎麼找適合推回去的牌？',
  intro:'千人賽剩 24 人，SB 10bb，BB 15bb。SB 開到 2bb 遇到 4.5bb，43s 約 97% 全下，53s 卻只跟。這兩手對 BB 的整段加注範圍都有約 36.6% 勝率。真正值得比較的，是你推回去以後，BB 會把哪些牌棄掉。',
  evidence:['t9704-BB-SB','stage-12046-limp-R2p5','t12046-BTN-BB3'],
  sections:[
    {title:'先認出 4.5bb 在這張桌子代表什麼',paragraphs:[
      'SB 開到 2bb，BB 約 47% 平跟，約 21% 直接推，另外約 9% 加到 4.5bb。圈出 ATs、99，兩手都常加到 4.5bb。再看 AA、KK，反而沒有走這條線。往下還能找到 95o、T5o、85o 這些很弱的非同花牌。',
      '換到剩 100 人，BB 原本還能加到 4bb、9.9bb 或 10bb。ATs 約一半選 9.9bb，另一半推到 10bb，兩個尺寸的獎金 EV 幾乎一樣。最後三桌沒有 9.9bb，ATs 變成加到 4.5bb。比較階段之前，要先確認哪些尺寸真的能選。',
      '像 72s 面對 2bb，早期勉強能跟，剩 24 人跟注就比棄牌少約 0.022 GTOW EV。小牌的平跟邊界也會動，不能把所有變化都歸給加注尺寸。',
    ],range:range('BB 面對 SB 最小加注，先找 ATs、99，再找 95o',['t9704-BB-SB','t12046-BB-SB','t12265-BB-SB'],['100 人',...last],'ATs')},
    {title:'一張 5，擋住的剛好是最希望 BB 拿到的牌',explains:['blind-field-four-three'],paragraphs:[
      '拿 43s，算進 BB 加到 4.5bb 的頻率，95o、T5o、85o 各有六到七組。換成 53s，三手各少四分之一。多放回來的是一部分 T4o、J4o，補不回剛才那麼多的組合。',
      'BB 加到 4.5bb 以後，要再補 5.5bb 才能跟注全下。剛才那三手帶 5 的弱牌全部棄牌。SB 的 53s 把原本可以打掉的牌擋掉了，43s 卻完整保留這三手。兩手對整段加注的勝率差不多，推回去能直接拿下 7.5bb 的機會就不一樣。43s 推只比跟多約 0.002 GTOW EV，53s 推卻比跟少約 0.040。這裡比較值得避免的錯誤，是看到 43s 常推就連 53s 也一起推。',
    ],range:range('BB 加到 4.5bb 再遇到全下，確認 95o、T5o 和 85o 的去向',finalBB,last,'95o')},
    {title:'同一個規律，在 Q5o 和 T9s 身上怎麼看？',paragraphs:[
      'Q5o 對整段加注的勝率還比 Q7o 稍高。但 Q5o 願意繼續時只跟，Q7o 卻可以推。拿著 5 一方面擋掉不少準備棄牌的組合，另一方面，平跟後碰到 95o、85o 同時中一對 5，Q 踢腳還能拿價值。',
      '再比 T9s 和 J9s。兩手都擋一張 9，T9s 額外擋掉 T5o、T4o，J9s 則擋掉更多 AJo、KJo。這裡 T9s 幾乎只跟，J9s 幾乎只推。除了阻擋效應，T9s 兩張相連，平跟後也有更好的順子潛力。',
    ],range:range('回到 SB，先比較 43s 與 53s，再看 Q5o、Q7o、J9s 和 T9s',reRaised,last,'43s')},
    {title:'換成先補盲，或換個開池位置，這條界線就要重找',explains:['blind-field-queens-limp','blind-field-jack-eight'],
      paragraphs:[
      '同樣剩 24 人，SB 先補盲，BB 加到 2.5bb，43s 只約 14% 全下，53s 反而有三成。QQ 在這裡每次平跟，開到 2bb 遇到 4.5bb 卻有八成全下。底池從 4.5bb 換成 7.5bb，能留給翻後的籌碼和立刻拿下底池的好處都變了。',
      '換成 BTN 開到 2bb，也遇到 BB 加到 4.5bb。這次 BB 有 AA、KK，卻找不到剛才的 95o、T5o 和 85o。SB 拿 J8o 雖然有約 82% 直接推，一旦選了開到 2bb，遇到 4.5bb 就幾乎都跟。在有位置的 BTN，J8o 遇到 4.5bb 反而要棄牌。同樣再補 2.5bb，買到的是對完全不同範圍的翻牌。',
    ],chart:evidence('blind-field-jack-eight',2,'剩 24 人，開池者拿 J8o，BB 對兩個位置各有幾組加到 4.5bb？',
      '已扣掉 J8o。BTN 和 SB 的碼量不同，位置和籌碼都會影響 BB 這次加注的內容。',1)},
  ],
  rule:'先在對手的 3bet 範圍裡找會棄給全下的牌，再挑自己的再加注。要打掉的是一串 95o、T5o、85o，就盡量讓那張 5 留在對手手裡。換位置或換尺寸後，再確認一次這些牌還在不在。',
});

export const blindTen=[ten,free,five];
