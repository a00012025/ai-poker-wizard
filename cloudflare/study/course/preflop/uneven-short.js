import {unit,grid,figure} from './evidence.js';

export const unevenShort=unit('core-chip-short-rfi',[
  {
    id:'core-asym-last-orbit',sources:'single-moved-weak-ace single-moved-king-five single-moved-queen-six',
    focus:'Q4o',holding:'Qs4d',replayFrom:'f7965-CO',
    title:'非對稱碼量剩 2 到 9bb，後面還有誰？先算最便宜的那一個跟注',
    intro:'CO 剩 4bb，BTN、SB、BB 各有 12、14、16bb。棄牌到 CO，拿 Q4o 推要虧約 0.16bb。換到 BB，CO 推 4bb，BTN 和 SB 都棄，同樣的 Q4o 跟注卻多賺 0.44bb。最先要分清楚的是，這次誰已經在底池裡放了 1bb？',
    sections:[
      {title:'2bb 和 4bb，兩邊的價格各是多少？',
        paragraphs:[
          'CO 推 4bb，若最後只有 BB 跟，兩家各投入 4bb，加上小盲和前注共 9.5bb。CO 從零開始投入 4bb，這次單挑要分回 42.1% 才打平。BB 只要補 3bb，需要約 31.6%。',
          'CO 改推 2bb，最後分 5.5bb。CO 要分回約 36.4%，BB 卻只要補 1bb，約 18.2% 就夠。CO 推還有機會直接拿走底池，也可能遇上兩人以上，剛才的門檻只適用在指定兩家單挑。'
        ],chart:figure('core-asym-last-orbit',0,'同一個底池，BB 的 1bb 已經放了。決定要不要再跟，只計算還要補的金額。')},
      {title:'CO 沒有辦法指定大盲單獨來跟',
        paragraphs:[
          '回到 CO 推 4bb 這桌。BTN 拿 A8o 幾乎都再推 12bb。若 BTN 棄牌，SB 拿 A8o 也會推 14bb。兩家都能靠再加注打掉後面原本有機會分走主池的牌。等到 BTN、SB 都棄牌，BB 才能按剛才的價格，拿約 83% 的牌跟注。',
          '假設 BTN 推 12bb，小盲棄牌，大盲跟注。CO、BTN、大盲各投入 4bb，加上小盲和前注，主池有 13.5bb。BTN 和大盲多出的 8bb 各自進入邊池。即使 CO 用最好的牌贏下主池，邊池的 16bb 還是由 BTN 和大盲比大小。',
          '在 CO 拿 Q4o 直接推要面對後面三家，這手牌每次都該棄牌。整體來看，CO 能直接推約 49%。換一桌後面是 BTN 18bb、SB 8bb、BB 16bb，CO 同樣 4bb，推約 46%。後面的人數不變，願意再推、願意跟到底的人卻可能不同。'
        ],range:grid('先看 CO 的 Q4o，再換到後面三家。輪到各席前都沒有人跟','Q4o',{'CO 開池':'f7965-CO',BTN:'ft-7965-CO-BTN-RAI',SB:'ft-7965-CO-SB-RAI',BB:'ft-7965-CO-BB-RAI'})},
      {title:'多兩家要過，6bb 的 A2o 還推得動嗎？',
        paragraphs:[
          'UTG 剩 6bb，後面的 LJ 只有 2bb、CO 只有 4bb。即使這兩家都不能讓 UTG 輸光，A2o 推仍要虧約 0.20bb。還有五家能跟滿 6bb，而且短碼跟進來也能分主池。',
          '另一桌換到 LJ 剩 6bb，後面五家都有 7bb 以上，A2o 推反而多賺約 0.06bb，K9o 推仍虧 0.04bb。A2o 遇到 KQ 有 A 高，遇到 AQ 則被壓踢腳。K9o 對 66 有兩張高牌，A2o 卻只有一張。比較兩桌要看後面能拿哪些牌跟，不能只數有幾家比自己短。'
        ],range:grid('同樣手上只有 6bb，UTG 和 LJ 拿 A2o、K9o 的比較','A2o',{'UTG 6bb':'f8080-UTG','LJ 6bb':'f8069-LJ'})},
      {title:'剩 5bb，少一個對手能多推哪些 Qx？',
        paragraphs:[
          '換到 CO 剩 5bb，Q6o 推要虧約 0.27bb。同桌 BTN 還有 6bb，即使棄牌到 BTN，拿 Q6o 推也虧約 0.11bb。再看另一桌 BTN 只剩 5bb，兩盲分別有 10 和 11bb，Q6o 推才勉強打平。',
          '換成 Q6s，三種情況推都能賺，依序約 0.11、0.24 和 0.33bb。遇到 AQ 這類踢腳壓制自己的牌，Q6s 還能靠兩張底牌一起湊成同花。先記住這手在三桌都能推，再看不同花的 Q6o 要少過幾家、少冒多少風險才值得推。'
        ],range:grid('比較 Q6o 和 Q6s，前兩個位置在同一桌','Q6o',{'CO 5bb':'f10130-CO','BTN 6bb':'f10130-BTN','BTN 5bb':'f10131-BTN'})},
      {title:'輪到 BTN，自己有 19bb，也可能最多只推 9bb',
        paragraphs:[
          'BTN 真正只剩 9bb，兩盲各 13 和 30bb。K5o 推約虧 0.07bb，約 97% 棄牌，剩下的開到 2bb。換兩盲 21 和 44bb，K5o 推只虧 0.01bb，約六成選擇開到 2bb。',
          '第三桌 BTN 有 19bb，SB 只有 7bb、BB 9bb。加到 9bb 已經能讓兩家都面對全下。K5o 這次每次都加到 9bb，但比棄牌只多賺約 0.03bb，比開到 2bb 也只多約 0.006bb。',
          '三桌的最高有效籌碼都只有 9bb，但最後一桌小盲跟滿也只需要投入 7bb。K5o 這種接近打平的牌，不能用同一張 9bb 對稱碼量表直接決定。'
        ],range:grid('BTN 推到 9bb，對照兩盲的實際碼量','K5o',{'SB 13／BB 30':'f8090-BTN','SB 21／BB 44':'f7928-BTN','SB 7／BB 9':'f8040-BTN'})}
    ],
    rule:'超短碼先算各家還要補多少，再看中間有誰能隔離。若自己籌碼最多，分別算對每一家的有效籌碼。手上的籌碼、最大的有效籌碼和最短一家願意打光的價格，可能是三個不同數字。'
  },
  {
    id:'single-moved-queen-jack',sources:'single-moved-same-suit single-moved-low-ace single-moved-king-jack @single-moved-queen-ten single-moved-connectors single-moved-eleven',
    focus:'QTs',holding:'QsTs',replayFrom:'f8040-HJ',
    title:'非對稱碼量 11 到 23bb，哪些牌留在 2bb，哪些直接 open jam？',
    intro:'HJ 有 23bb，後面四家分別是 17、19、7、9bb，QTs 每次加到 19bb，已經讓所有人面對全下。另一桌 HJ 只剩 20bb，後面是 16、12、18、53bb，QTs 卻每次只開到 2bb。先把有效籌碼算出來，再看不同牌型怎麼選尺寸。',
    sections:[
      {title:'23bb 這桌不用推滿，20bb 這桌大盲能全跟',
        paragraphs:[
          '第一桌最高有效籌碼 19bb，跟兩個盲位打光最多分別投入 7 和 9bb。第二桌只要 BB 跟，HJ 的 20bb 都要投入。雖然自己變短，和大盲打光的代價反而增加了 11bb。',
          'QTs 第一桌推比開到 2bb 多賺約 0.02bb，第二桌少賺約 0.03bb。把底牌換成 T9s，第一桌推比棄牌多賺約 0.081bb，開到 2bb 卻能賺 0.096bb。第二桌推要虧 0.013bb，開到 2bb 仍然能賺 0.076bb。只看推有沒有賺，就會漏掉第一桌更好的選擇。',
          '兩桌 HJ 參與的比例都約 24%，直接推卻從 8% 降到 0.6%。像 QTs 這類牌，兩桌都要開池，改變的是尺寸。後面四家的碼量都換了，想決定推多少，先算每一家能跟多少。'
        ],range:grid('固定 HJ，先看 QTs，再往下找 T9s','QTs',{'HJ 23／BB 9':'f8040-HJ','HJ 20／BB 53':'f7902-HJ'})},
      {title:'第一桌棄到 CO，T9s 從開到 2bb 變成八成推',
        paragraphs:[
          'CO 有 17bb，後面只剩 BTN 能跟滿，兩盲最多跟到 7 和 9bb。拿 T9s 推或開到 2bb 都賺約 0.22bb。推的頻率雖然高，兩個選擇的 EV 只差 0.0001bb。',
          '另一桌 CO 同樣有 17bb，後面依序是 33、27、53bb。這次被任何一家跟注都要打滿 17bb。T9s 推還能賺 0.08bb，開到 2bb 卻能賺約 0.17bb。往上找 JTs，兩個尺寸又幾乎打平。這桌要優先記住的是 T9s 還能開池，卻已經不適合直接推。'
        ],range:grid('CO 有 17bb，一桌只有 BTN 能跟滿，另一桌三家都能跟滿','T9s',{'兩盲 7、9bb':'f8040-CO','兩盲 27、53bb':'f8057-CO'})},
      {title:'LJ 只剩 12bb，QJo 開到 2bb，T9s 卻推',
        paragraphs:[
          '這桌 LJ 後面五家有 18、13、11、19、16bb。QJo 約九成開到 2bb，收益接近打平。直接推要虧 0.02bb。T9s 直接推多賺約 0.09bb，超過開到 2bb 的 0.05bb。',
          '把 QJo 和 T9s 放回整個範圍。往上看，QTs 和 JTs 都能推。往下看，T8s 已經要棄牌。另一邊 KTo 還能像 QJo 一樣，靠開到 2bb 留在範圍裡。兩張牌都比較大，為什麼直接推的收益反而比 T9s 低？'
        ],range:grid('LJ 12bb，沿著 QJo 找 KTo，再從 T9s 看 T8s','QJo',{'LJ 開池':'f8055-LJ'})},
      {title:'大盲會拿哪些不同花 Ax 跟注？',
        paragraphs:[
          'LJ 推 12bb，其他人都棄牌，大盲有 16bb，要再補 11bb 爭取 25.5bb。約 17% 的牌會跟注，裡面包括 AQo、AJo 和 A9o。改成 LJ 開到 2bb，大盲的 AQo、AJo 都會直接推，A9o 也有約四分之三推。',
          '換成大盲拿 QJo。面對 2bb 每次平跟，面對 12bb 則每次棄牌，勉強跟注要虧約 0.54bb。LJ 拿 T9s 直接推，能打掉這手有兩張高牌的 QJo。',
          '就算被跟注，T9s 對 AQo 和 AJo 都有約 40% equity，QJo 對這兩手卻只有約 27%，因為中 Q 或 J 時常被壓踢腳。換成對 A9o，T9s 中 9 仍然落後，equity 只剩約 35%。這次 QJo 有兩張高於 9 的牌，反而有 43%。',
          '把大盲願意跟的牌全部算進來。LJ 拿 T9s，扣掉兩張底牌後，大盲約有 212 組會跟，T9s 的攤牌勝率估計有 38.9%。換成 QJo，大盲只剩約 204 組會跟，QJo 的勝率反而降到 37.4%。',
          '所以 QJo 確實擋掉更多跟注，但被跟時不如 T9s。這裡只算其他人都棄牌、剩大盲跟注的單挑結果。要比較兩手直接推的收益，還要考慮所有人都棄牌，以及前面有人先跟進來的情況。'
        ],range:grid('LJ 兩種開池尺寸，大盲拿 QJo、AQo、AJo、A9o 分別怎麼打？','QJo',{'LJ 開到 2bb':'course-f8055-LJ-BB-R2','LJ 推 12bb':'course-f8055-LJ-BB-RAI'},1),
        chart:figure('single-moved-queen-jack',3,'對手的踢腳從 Q、J 換成 9，QJo 的 equity 就從落後 T9s 變成領先。',2)},
      {title:'同樣 13bb，小同花 A 和大同花 A 的去向也會互換',explains:['single-moved-same-suit'],
        paragraphs:[
          'LJ 有 13bb，兩盲只有 7 和 9bb。A2s 都開到 2bb，推也差不多打平。AJs 則每次推，比開到 2bb 多賺約 0.05bb。換 CO 有 13bb，後面三家是 11、30 和 14bb，A2s 推比開到 2bb 多賺約 0.08bb，AJs 則留在 2bb。',
          'A2s 能擋到一張 A，卻不希望碰到更好的 A 跟注。到了 CO，後面只剩三家。AJs 被較弱的 A 跟注或再推仍有很高價值，也有理由開到 2bb 讓對方繼續。後一桌 AJs 兩種尺寸的差距只有 0.008bb。',
          '再看 11bb 的 K5s。在 CO 後面有三家，開到 2bb 跟推都剛好打平。換 BTN，面對 30 和 14bb 的兩盲，推比開到 2bb 多賺約 0.03bb。同樣的牌換位置，先看兩種選擇的收益一起增加多少。'
        ],range:grid('13bb 的 LJ 和 CO，切換 A2s 和 AJs','A2s',{'LJ 13bb':'f8040-LJ','CO 13bb':'f8064-CO'})},
      {title:'七家都比你短，還能用 11bb 的後位範圍嗎？',
        paragraphs:[
          'UTG 有 24bb，後面七家依序有 7、8、6、9、5、10、11bb。加到 11bb 就能讓每一家面對全下，即使輸了也還有 13bb。不過拿 A8o 推要虧約 0.08bb。前面比較過後位的短碼，回到 UTG 還要多過好幾家，其中任何一家拿到更大的 A，都可能跟到攤牌。',
          '拿 AKo 推卻比開到 2bb 多賺約 0.08bb。換成 AA，推反而少賺約 0.07bb。AKo 能打掉還有不少勝率的小牌，AA 更希望這些牌多投入一些籌碼。自己有多少籌碼會留在身後，既不能代替位置，也不能告訴你哪個尺寸最能拿價值。'
        ],range:grid('UTG 最多只能打 11bb，切換 A8o、AKo 和 AA','A8o',{'UTG 24bb':'f10131-UTG'})},
      {title:'看到頻率從四分之三變成零，先看選錯尺寸的代價',explains:['single-moved-king-jack','single-moved-fives'],
        paragraphs:[
          'UTG+1 都有 17bb，大盲 23bb 那桌，KJs 約 76% 推，推和開到 2bb 的收益差不到 0.001bb。換大盲 44bb 那桌，KJs 幾乎不推，推會少賺約 0.04bb。後面更短的牌手和位置也都換過，頻率看起來的差別遠大於實際收益。',
          '拿小對子再驗證一次。UTG 20bb，55 約一半開到 2bb。另一桌 LJ 21bb，拿 44 卻有約 85% 開到 2bb。兩手開池都只比棄牌多賺不到 0.001bb，直接推卻分別虧約 0.55 和 0.17bb。最重要的是保留 2bb 和棄牌這兩種選項，別把這兩手誤記成該推的牌。'
        ],chart:figure('single-moved-king-jack',1,'前兩組是 UTG，後兩組是 UTG+1，四桌自己都有 17bb。負值代表開到 2bb 較好。')}
    ],
    rule:'非對稱碼量選開池尺寸，先看誰能跟滿、誰只能跟一部分，再用幾類相鄰的牌比較。offsuit broadway 注意踢腳，同花連張看被跟時會撞哪些點數，小對子尤其要把開到 2bb 和直接推分開。'
  }
]);
