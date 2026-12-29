import {unit,grid,figure} from './evidence.js';

export const shortCalls=unit('core-open',[
  {
    id:'tiny-call-sixes',sources:'@tiny-call-sixes jam-small-seven jam-small-jack',
    title:'前位推 2 到 5bb，越靠近 BTN，哪些牌反而更不想跟？',
    intro:'UTG+1 推 2bb，LJ 拿 65s 能跟，A2o 要棄。前面都棄到 BTN，兩手的決定卻剛好交換。越後位剩下的對手越少，通常可以多跟一些牌，但有些牌在多人池裡反而比較有價值。',
    sections:[
      {title:'先固定 2bb，從 LJ 一路換到 BTN',explains:['jam-small-seven'],
        paragraphs:[
          '面對同一個 UTG+1 全下，輪到 LJ 跟約 31%，HJ 約 35%，CO 約 36%，BTN 約 38%。把增加的牌攤開來看，A2o 從 LJ 跟注要虧 0.19bb，變成 BTN 跟能多賺約 0.04bb。',
          '65s 卻從 LJ 多賺 0.03bb，變成 BTN 少賺 0.07bb。HJ 剛好打平，移到 CO 開始不夠跟。後位的範圍雖然更寬，並沒有把前位願意跟的每一手都留下。',
          '籌碼已經全下，這裡沒有翻後的位置優勢。位置影響的是有幾家還沒行動，已經棄牌的人又比較可能拿走哪些牌。',
          '同花連張也值得單獨比較。LJ 推 3bb，拿 87s 在 HJ 跟注賺 0.032bb，到 CO 只賺 0.010bb，到 BTN 反而虧 0.009bb。位置靠後能讓你更常單挑，87s 卻少了一些靠順子或同花贏下多人池的機會。三次的 EV 都很接近打平。'
        ],range:grid('UTG+1 推 2bb，觀察 65s 和 A2o 隨位置的變化','65s',{LJ:'d2-UTG+1-LJ-2jam',HJ:'d2-UTG+1-HJ-2jam',CO:'d2-UTG+1-CO-2jam',BTN:'d2-UTG+1-BTN-2jam'})},
      {title:'後面越多人能跟，A 高贏到底的機會越少',explains:['tiny-call-two'],
        paragraphs:[
          'A2o 對一手 KQ，兩邊都沒中，A 高就可以贏。再加進一手 A8，自己中 A 也只做到第二好的牌。65s 很少靠高牌獲勝，但做成順子或同花，就有機會贏到多家一起投入的籌碼。',
          'UTG+1 推 2bb、BTN 跟注。SB 約 74% 跟注，即使 SB 棄牌，BB 也幾乎每次都跟。到了 7bb，SB 只剩約 11% 跟，SB 棄牌後 BB 也只跟約 18%。所以即使坐到 BTN，2bb 的跟注還是得先考慮三家以上打光的情況。',
          '4bb，面對 UTG 直接推，LJ 的 A2s 跟注虧 0.023bb，A8o 跟注虧 0.024bb。踢腳差了六級，多一種做成同花的機會，兩手的跟注 EV 卻幾乎一樣。'
        ],chart:figure('tiny-call-both-blinds',1,'把深度從 2bb 拉到 7bb，兩盲跟進來的機會就小得多。')},
      {title:'3bb，CO 的 A5o 能跟，A6o 反倒要棄',explains:['tiny-call-ace-five','jam-small-jack'],
        paragraphs:[
          'UTG+1 推 3bb，CO 拿 A5o 跟約賺 0.013bb，A6o 跟卻虧 0.026bb。只算兩家單挑，A5o 和 A6o 都約 46% 勝率。A5o 還能用 A 和 5 同時參與 A2345，A6o 卻比較依賴一對的踢腳。',
          '這麼小的差距別勉強只歸因於順子。把兩手往前移到 HJ，都不夠跟。往後移到 BTN，又都夠跟。CO 只是剛好讓這兩手分到不同邊。',
          '開池者換成更早的 UTG，CO 連 A5o 都不夠跟，得等到 BTN。UTG+1 願意多推的 A3o、K3s 和 Q9o，正是讓 A5o 更有機會領先的手牌。',
          '固定 HJ 推、CO 拿 JTo 要跟。從 2bb 到 3bb，跟注的收益由 0.366bb 降到 0.211bb，4bb 雖然還有九成跟注，這時跟和棄已經只差 0.002bb。'
        ],chart:figure('tiny-call-ace-five',0,'固定 UTG+1 推 3bb，兩手不同花小 A 都愈往後位愈想跟。')},
      {title:'5bb 的 KTo 想遇到 QTo 和 K6s',
        paragraphs:[
          '4bb，UTG 直接推。LJ 拿 A2s 和 A8o 跟都虧約 0.02bb，到了 HJ 兩手都能跟。再往下看 A2o，同樣是 LJ 跟卻虧 0.61bb。少了同花，弱踢腳的問題就更明顯。',
          '5bb，BTN 拿 KTo，跟 UTG 的全下少賺約 0.03bb，跟 UTG+1 的全下反而多賺約 0.04bb。扣掉自己的 K 和 T，UTG 只剩約半組 QTo 會推，UTG+1 卻有九組，還多了三組 K6s。碰上 QTo，兩家都中 T 是 KTo 贏踢腳。碰上 K6s，兩家都中 K 也一樣。'
        ],range:grid('5bb，BTN 拿 KTo，換成前面兩個位置分別推','KTo',{UTG:'d5-UTG-BTN-2jam','UTG+1':'d5-UTG+1-BTN-2jam'})}
    ],
    rule:'面對極短碼全下，先估還會有幾家跟進來。越容易打成多人池，越要替弱 Axo 的踢腳打折，留意同花連張能不能靠強成牌贏更大的底池。剩下的對手少了，再把能壓制對方弱高張的牌加回來。'
  },
  {
    id:'tiny-call-queen-ten',sources:'@tiny-call-queen-ten jam-small-queen',
    title:'前位推 6 到 9bb，CO 和 BTN 怎麼抓跟注的高張底線？',
    intro:'6bb，UTG+1 推，CO 跟 QTs 卻棄 JTs。8bb，UTG 推，CO 跟 KJs 卻棄 KQo。第一手似乎點數大就夠，第二手卻是踢腳較小的同花牌先進範圍。先把對手的高張拆開來看。',
    sections:[
      {title:'同樣擋一張 T，Q 和 J 會碰到不同的踢腳問題',
        paragraphs:[
          '扣掉 QTs 或 JTs，UTG+1 推 6bb 的組合數都在 315 組附近。兩手擋掉的總數一樣，對上不同 Ax 和 Kx，能不能靠中一對反超就不一樣。',
          '對手拿 AJo，QTs 約有 42% 勝率，JTs 約 33%。對手拿 KJo 也是 QTs 領先約 9%。換成 AQo，JTs 兩張都能中，勝率就反過來比 QTs 高約 9%。',
          '加權後，QTs 單挑約有 42.32% 勝率，JTs 約 42.13%，都高過單挑所需的 41.38%。算進 BTN 和兩盲有機會跟注後，CO 拿 QTs 仍多賺約 0.025bb，JTs 卻少賺 0.011bb。移到 BTN，JTs 就能多賺 0.005bb。'
        ],range:grid('UTG+1 推 6bb，觀察 QTs 和 JTs 何時可以跟','QTs',{LJ:'d6-UTG+1-LJ-2jam',HJ:'d6-UTG+1-HJ-2jam',CO:'d6-UTG+1-CO-2jam',BTN:'d6-UTG+1-BTN-2jam'})},
      {title:'7bb 拿 A9o，看看哪個對手會推更多弱 A',
        paragraphs:[
          'UTG 推 7bb，CO 拿 44 跟注多賺 0.009bb，A9o 略虧。等到 BTN，兩手都能賺約 0.09bb。換成 UTG+1 推，CO 的 44 能賺 0.09bb，A9o 卻提高到約 0.25bb。',
          '看兩手 UTG 不推、UTG+1 卻每次都推的牌，A7o 和 A5o。拿 44 對它們，單挑勝率約 54% 到 55%。換成 A9o，雖然各擋掉三組，遇上時卻有約 69% 和 67% 勝率。對手中 A 還是輸踢腳。這能解釋為什麼開池位置只換一席，A9o 的跟注收益比 44 多改善了將近 0.2bb。'
        ],range:grid('7bb 的開池範圍，從 A7o 看到 A5o，別漏看 A6o','A7o',{UTG:'c7-UTG','UTG+1':'c7-UTG+1'}),
          chart:figure('tiny-call-fours',1,'這三手裡，UTG+1 不推 A6o。對他的全下，HJ 的 44 只勉強打平，A9o 已經能多賺約 0.07bb。')},
      {title:'8bb 的 KJs 和 KQo，單挑勝率幾乎一樣',explains:['jam-small-queen'],
        paragraphs:[
          '兩手只對 UTG 全下的範圍單挑，都有約 44.4% 勝率。原解卻在 CO 讓 KJs 跟注多賺約 0.02bb，KQo 跟注少賺約 0.05bb。',
          '單挑的數字還沒考慮 BTN 和兩盲也能跟。KJs 能靠兩張底牌做成同花，KQo 要靠一張 K 或 Q 做成同花，牌面至少要有四張同花色。越往前位，兩者跟注的差距通常更明顯。UTG+1 面對 UTG 推，KJs 比 KQo 少虧約 0.17bb。到了 BTN，兩手都能跟，只差約 0.05bb。',
          '換成 UTG+1 推，KJs 在 LJ 就能跟，KQo 要到 HJ 才接近打平。KJs 和 KQo 雖然只差一級踢腳，實戰應先把同花和不同花的跟注分界拆開記。',
          '固定 8bb，讓自己坐在 CO 拿 QJs。遇到 LJ 全下，跟要虧 0.053bb。換成 HJ 全下，跟反而賺 0.198bb。身後都還有三家，要補的籌碼也相同，光是全下範圍改變就能讓這四組牌改跟。'
        ],range:grid('UTG 推 8bb，跟注者往後移，KJs 和 KQo 哪手先能跟？','KJs',{LJ:'d8-UTG-LJ-2jam',HJ:'d8-UTG-HJ-2jam',CO:'d8-UTG-CO-2jam',BTN:'d8-UTG-BTN-2jam'})},
      {title:'9bb，UTG 推的牌裡沒有 AA，ATo 還是只能勉強跟',
        paragraphs:[
          'UTG 的 AA 每次都開到 2bb，UTG+1 的 AA 卻有九成以上直接推。LJ 拿 ATo，對第一個人的全下剛好打平，面對第二個人反而多賺約 0.34bb。',
          '扣掉 ATo，UTG+1 只有約 2.75 組 AA 會推。再看我們能壓制的 A9o 和 A8o。UTG 的全下只剩不到一組，UTG+1 卻有十八組，ATo 對這兩手都有約 72% 勝率。開池者多推 AA 固然不利，影響卻比不上這批較弱的 Ax。'
        ],range:grid('9bb，換開池者，對照 AA 和 A9o、A8o','A9o',{UTG:'c9-UTG','UTG+1':'c9-UTG+1'}),
          chart:figure('tiny-call-ace-ten',0,'UTG 推 9bb，LJ 的 ATo 和 A9s 都在邊界，CO 和 BTN 已經比較能放心跟。')}
    ],
    rule:'遇到 A9s、ATo 這類接近跟注邊界的手牌，先檢查有幾張活牌、會不會中一對還輸踢腳。只看單挑勝率很接近，就再看身後能跟進來的對手，尤其別忽略兩盲。'
  },
  {
    id:'tiny-call-threes',sources:'@tiny-call-threes',
    focus:'33',holding:'3d3s',replayFrom:'d3-CO-BTN-2jam',
    title:'CO 推 2 到 9bb，BTN 的弱 A 和小對子怎麼輪流進出跟注範圍？',
    intro:'CO 推 3bb，BTN 拿 A2o 能跟，33 卻要棄。推到 5bb，這兩手剛好交換。等到 8bb，兩手都棄。身後一直只有兩盲，為什麼小對子在最便宜的時候反而不夠跟？',
    sections:[
      {title:'先看比較好記的 A2o 到 A4o',
        paragraphs:[
          'A2o 在 2bb 跟能多賺 0.17bb，3bb 縮到 0.06bb，4bb 剛好打平。十二組裡約一半跟。5bb 跟注虧約 0.07bb，6bb 已經虧 0.23bb。',
          '換成 A3o 和 A4o，5bb 還分別能多賺 0.03bb 和 0.12bb。到了 6bb，A3o 虧 0.12bb，A4o 也剛低於打平。',
          'A2o 沒有更小的 Ax 可以壓制，特別仰賴對手拿 Kx、Qx 這些落後 A 高的牌推。CO 的全下範圍從 3bb 的約 44% 縮到 6bb 的 36%，自己還要補更多籌碼，A2o 就最先離開跟注範圍。'
        ],range:grid('固定 CO 推，比較 BTN 拿 A2o、A3o、A4o 能跟到幾個大盲','A2o',{'3bb':'d3-CO-BTN-2jam','4bb':'d4-CO-BTN-2jam','5bb':'d5-CO-BTN-2jam','6bb':'d6-CO-BTN-2jam'})},
      {title:'33 從 3bb 到 4bb，CO 開始拿更多 22 推',explains:['tiny-call-threes'],
        paragraphs:[
          '33 跟 3bb 少賺 0.038bb，跟 4bb 多賺 0.021bb。差距很小，但方向跟 A2o 相反。CO 用 22 推的組數，剛好從約 4.6 組增加到六組。這六組面對 33，勝率都只有約兩成。',
          '換成 UTG 推，BTN 的 33 也是 4bb 略虧、5bb 略賺。UTG 的 22 在這兩桌從完全不推變成六組都推。',
          '33 的價值就在這一對之差。4 到 6bb 面對 CO，22 跟注都要虧約 0.16 到 0.19bb，33 卻還能小賺，44 每次跟更能多賺 0.24 到 0.35bb。'
        ],range:grid('換到 CO，看 22 和相鄰口袋對有多常全下','22',{'2bb':'c2-CO','3bb':'c3-CO','4bb':'c4-CO','5bb':'c5-CO'}),
          chart:figure('tiny-call-threes',4,'4 到 6bb，只有 33 的跟注接近打平。拿 22 跟或拿 44 棄，損失都大得多。')},
      {title:'還有一件事，BTN 跟完不一定只對 CO',
        paragraphs:[
          '只用 CO 推的範圍估兩家單挑，33 在 3bb 和 4bb 跟注都能多賺約 1.1bb。算進兩盲也有機會跟注後，兩桌的跟注 EV 就都接近打平了。',
          '小對子對兩張高牌還能略微領先。多一個對手跟進來，可能同時有四張高牌，也可能對方正好是更大的口袋對。單看 CO 多推幾組 22，不足以解釋兩盲進來以後還能分回多少。'
        ],chart:figure('tiny-call-threes',3,'單挑試算只用來找出遺漏的風險。最後跟不跟，以包括兩盲在內的原解為準。')},
      {title:'到了 9bb，用 A7o 和 A8o 重新找一次底線',
        paragraphs:[
          'CO 從 8bb 加深到 9bb，原本會推的 K9o、K4s、T7s 都退出全下範圍。A7o 跟注從多賺 0.14bb 掉到剛好打平。A8o 卻還有 0.44bb。',
          '差一點踢腳，遇到 A7o 就從可能平分變成大幅領先。對手拿 77，A7o 只有約三成勝率，A8o 卻有約 43%。對手拿 98s，A8o 也能壓住對方的 8。',
          '所以在邊界上比較相鄰兩手 A，除了看對手推哪些 A，也可以找自己剛好多一張高牌的口袋對，或剛好能贏踢腳的同花連張。'
        ],range:grid('BTN 拿 A7o，從 6bb 到 9bb，順便比較 A8o','A7o',{'6bb':'d6-CO-BTN-2jam','7bb':'d7-CO-BTN-2jam','8bb':'d8-CO-BTN-2jam','9bb':'d9-CO-BTN-2jam'})}
    ],
    rule:'面對後位 open jam，拿弱 A 先看對手還會推哪些 Kx、Qx。小對子另算對手拿幾組更小的對子推，最後再看身後兩盲有多大機會一起打光。33 在 4 到 6bb 能跟，不等於更短就一定能跟。'
  },
  {
    id:'tiny-call-third-ace',sources:'@tiny-call-third-ace tiny-blinds-five-two tiny-blinds-two',
    title:'前面已經有人跟注全下，BTN 和兩盲該多跟哪些牌？',
    intro:'UTG+1 推 2bb，棄到 BTN，拿 65s 跟注會虧。前面的 LJ 也跟，價格變好，65s 開始能跟。換成 A2o，卻從原本能跟變成跟一次虧 0.27bb。多一家投入籌碼，哪一段範圍真正受益？',
    sections:[
      {title:'先把前面多跟的 2bb 換成勝率',
        paragraphs:[
          'UTG+1 推 2bb，沒人跟，BTN 要放 2bb。光看目前入池的兩家，底池最後 6.5bb，自己要約 30.8% 勝率。LJ 已跟，底池增加到 8.5bb，門檻降到約 23.5%。',
          '用這個價格先比較兩手。A2o 從多賺 0.044bb 變成少賺 0.272bb。65s 從少賺 0.071bb 變成多賺 0.066bb。換成 CO 先跟，方向也一樣。',
          '扣掉自己的 A2o，LJ 跟注後，前兩家至少一家有 A3 到 AK 的機會約 49%。換 CO 跟約 51%。換句話說，跟注之前就有將近一半的機會已經被更好的 Ax 壓制。'
        ],range:grid('UTG+1 推 2bb，BTN 面前已經有誰跟注？','A2o',{'還沒人跟':'d2-UTG+1-BTN-2jam','LJ 跟':'tiny-2-LJ-call-BTN','CO 跟':'tiny-2-CO-call-BTN'})},
      {title:'BTN 後面的兩盲還能拿很弱的牌跟進來',explains:['tiny-call-both-blinds','tiny-blinds-two'],
        paragraphs:[
          '2bb，UTG+1 全下，BTN 拿 A9o 跟注。SB 約 74% 會跟。即使 SB 棄牌，BB 再補 1bb 也有約 99.93% 會跟。BTN 想靠 A 高贏，幾乎每次都得贏過兩家以上。',
          '拿 72o 看兩盲的差距。SB 補 1.5bb 跟注要虧 0.35bb，換成 SB 已經棄牌，BB 補 1bb 跟卻能多賺 0.26bb。除了少補半個大盲，BB 走到這裡也不用再擔心後面有人加入。',
          '大盲可以跟得多寬？2bb，CO 直接推，BTN 棄牌，SB 的 82o 跟一次要虧 0.244bb。換你在 BB 拿 82o，即使 SB 已經跟進來，你也有足夠的賠率再跟。'
        ],range:grid('UTG+1 和 BTN 都已經投入 2bb，輪到兩個盲位','72o',{SB:'tiny-2-BTN-call-SB','SB 棄牌後的 BB':'tiny-2-BTN-call-BB'})},
      {title:'3bb 的 52o，為什麼小盲一跟就不夠了？',explains:['tiny-blinds-five-two'],
        paragraphs:[
          'CO 推 3bb，BB 拿 52o。小盲棄牌，BB 再補 2bb 爭 7.5bb，需要約 26.7% 勝率，原解跟注多賺約 0.04bb。小盲跟注，底池增加到 10bb，打平只需要 20%，跟注卻少賺約 0.08bb。',
          '只按 CO 全下和小盲跟注的頻率發牌，52o 約能分回 21.4%，看來還夠跟。可是 UTG 到 HJ 和 BTN 都已經棄牌。棄牌範圍裡低張比較多，計入這五家的棄牌資訊後，52o 能分回的比例降到約 19.2%，低於打平所需的 20%。',
          '同樣 CO 推、小盲跟，把大盲換成 82o。2bb 時只要再補 1bb 爭 7bb，跟注多賺約 0.25bb。多一個大盲，補 2bb 爭 10bb，跟注卻少賺約 0.23bb。這些很弱的不同花牌，特別仰賴大盲已經投入的那 1bb。'
        ],chart:figure('tiny-blinds-five-two',3,'看最後四列。計入其餘五家棄牌後，52o 單挑仍有 27.24% 能跟，三人底池只剩 19.22%。這是抽樣估計，分池依實際能分回的比例計算。',1)},
      {title:'7bb，第一個跟注的人留下的範圍更強',
        paragraphs:[
          'UTG+1 推 7bb、CO 跟注。BTN 再跟，單看前三家，打平所需的勝率從 42.4% 下降到 29.8%。拿 QJs，前面至少一家有 AQ、KQ、AJ 或 KJ 的機會約 37%，跟注只差約 0.01bb 打平。',
          'A9o 就不同了。前面至少一家有 AT 到 AK 的機會約 43%。若 CO 棄牌，BTN 跟注可以多賺 0.42bb。CO 跟了，自己再跟反而虧 1.49bb。就算換 ATo 還不夠，到 AJo 才重新能跟。',
          '再看口袋對，44 近一半會遇到更大的對子，跟注虧約 0.59bb。換 66，碰到更大對子的機會降到四成，跟注能多賺約 0.20bb。'
        ],range:grid('UTG+1 推 7bb，CO 跟注全下後，BTN 少跟哪些 Ax？','A9o',{'CO 棄牌':'d7-UTG+1-BTN-2jam','CO 跟注':'tiny-7-CO-call-BTN'})}
    ],
    rule:'前面多一家跟注，先算改善了多少價格，再列出兩家都會拿哪些牌壓制自己。特別短時，同花連張常能受益。加深後先收掉容易輸踢腳的 Axo，重新檢查小對子有多常撞上大對子。'
  }
]);
