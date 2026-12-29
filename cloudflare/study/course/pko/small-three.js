import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const early=['fu-8011-UTG+1-back','fu-9765-UTG+1-back','contrast-9370-UTG+1-F-R2-F-F-F-F-R7-F'];
const events=['Chip EV','一般賽','PKO'];
const catchEarly=['8011','9765','9370'].map((id,i)=>'contrast-'+id+'-SB-F-R2-F-F-F-F-R7-F-'+(i?'R26':'RAI'));

export const earlyReturn={
  nodeIds:['contrast-9370-UTG+1-F-R2-F-F-F-F-R7-F'],focus:'55',holding:'5s5d',
  id:'prize-comparisons-fives',unit,sources:['prize-comparisons-jack','prize-comparisons-collect','chip-five-jam','prize-comparisons-last-tenth'],
  title:'小盲 3bet 之後，前位到底有幾組口袋對會 4bet jam？',
  intro:'千人賽剩 250 人。UTG+1 有 26bb，開到 2bb，36bb 的 SB 加到 7bb，BB 棄牌。只算 Chip EV，UTG+1 拿 55 約 28% 直接推。一般賽的 ICM 解卻幾乎每次推。換到 SB 的位置，要不要因此擔心對手會拿更多小對子打光？',
  sections:[
    {title:'從拿到 55 的那一刻開始算',paragraphs:[
      'Chip EV 裡，UTG+1 的 55 六組都開到 2bb，遇到 7bb 再推約 28%，平均約 1.67 組。一般賽先開池的 55 只有約四分之一，六組剩 1.48 組。就算幾乎全推，也只有約 1.47 組。',
      '同樣用這個方式往上數，66、77 才是變化比較大的兩手。Chip EV 裡，兩手幾乎都不推。一般賽裡，66 約有 3.47 組推，77 約 3.94 組。站在 SB 這邊，真正容易多碰到的對子從 66 開始。',
      '這裡先只乘 UTG+1 自己的兩次行動。要估算 SB 拿某手牌會遇到幾次全下，還需要扣掉 SB 自己的兩張牌，並考慮前面其他人的棄牌。',
    ],range:{label:'UTG+1 已開到 2bb，面對 SB 加到 7bb',ids:early,labels:events,hand:'55',after:0},
    chart:evidence('prize-comparisons-fives',3,'UTG+1 的口袋對，從六組手牌到開池再推滿的組數','每手先乘開池頻率，再乘已經開池後面對 7bb 推滿的頻率。這裡尚未乘上其他人的動作。',1)},
    {title:'平跟只要 5bb，JTs 怎麼跟得比以前少？',explains:['prize-comparisons-jack'],paragraphs:[
      '三種解裡，UTG+1 的 JTs 都會開到 2bb。面對 7bb，Chip EV 約 97% 平跟，一般賽約 96% 棄牌，PKO 約 84% 棄牌。這次改變的就是第二個決定。',
      '補 5bb，翻牌底池 16bb，雙方有效後手只有 19bb。JTs 可以做成順子和同花，但中 J 時要小心 AJ、KJ，遇到大對子也很難只靠一對跟到最後。只剩略高於一個底池的籌碼，能利用位置慢慢實現 equity 的空間有限。',
      '一般賽拿 T9s 跟注比棄牌少約 0.034 獎金 EV，JTs、QJs 都差不到 0.002，KJs 跟注已經多約 0.094。要記下限，T9s 偏棄，JTs、QJs 在邊緣，KJs 要繼續比較跟注和全下。',
    ],comparison:rates('UTG+1 面對 7bb，棄牌的頻率',early,events,
      ['T9s','JTs','QJs','KJs'].map(h=>[h,'F',h]),'同樣已經先開池。KJs 不棄牌，但一般賽很常直接推，不能把不棄牌全部算成平跟。')},
    {title:'換成賞金賽，SB 加到 7bb 以後願意跟到哪一對？',paragraphs:[
      'UTG+1 真的推到 26bb，SB 要補 19bb。一般賽 SB 棄約 51%，PKO 約 44%。重要的是哪些牌從 7bb 一路跟到 26bb。一般賽的 99 平均約 0.3 組，PKO 有約 4.96 組。AQo 也從約 6.56 組增加到 11.72 組。',
      '對拿 55 的 UTG+1 來說，兩種增加很不一樣。被 99 跟，自己大幅落後。被 AQo 跟，兩張高牌都能反超，但自己往往還有一半左右的機會贏。兩次棄牌率相差約 7%，這個數字只告訴你多常能直接贏下底池。要估計被跟注時 55 有多少勝率，還得看多出來的跟注裡有多少口袋對、多少兩張高牌。',
      '反過來算 SB 自己的 99，對一般賽全下範圍約有 46% equity，對 PKO 約 40%。勝率比較低，卻有更多組合願意先加注再跟。這時 SB 能淘汰 UTG+1，輸了仍有 10bb。',
    ],range:{label:'SB 加到 7bb，面對 UTG+1 推到 26bb',ids:catchEarly,labels:events,hand:'99',after:0},
    chart:evidence('prize-comparisons-collect',1,'SB 先加到 7bb，再跟注 UTG+1 全下的組數','TT、AKo 在兩種賽制都接近全數加注再跟。99 和 AQo 才是變化大的兩手。',1)},
    {title:'看到 25.9bb，別把它和 26bb 混成同一個動作',explains:['prize-comparisons-last-tenth'],paragraphs:[
      'PKO 的 UTG+1 約 46% 拿 55 開池。遇到 7bb，留下來的 55 約 22% 推滿、11% 加到 25.9bb，其他大多棄牌。兩個尺寸的獎金 EV 只差約 0.0003。',
      '站在 SB 看，面對 26bb 棄約 44%，面對 25.9bb 也棄約 44%。差別在還剩 0.1bb 時，SB 約 14% 平跟、42% 再推。UTG+1 若只加到 25.9bb，還是有機會先看到翻牌。兩個尺寸對棄牌率的作用很接近，後面的決策卻不同。',
      '實戰要簡化記憶，可以先把兩者一起看成願意投入接近全部籌碼的牌。要查 SB 跟注全下的範圍，就只選真的推滿 26bb 的那一次。',
    ],range:{label:'UTG+1 留下 0.1bb，SB 可以選擇平跟或再推',ids:['contrast-9370-SB-F-R2-F-F-F-F-R7-F-R25p9',catchEarly[2]],labels:['面對 25.9bb','面對 26bb'],hand:'TT',after:0},
    chart:evidence('prize-comparisons-last-tenth',2,'SB 已經放了 7bb，分別面對 26bb 和 25.9bb','只有遇到 25.9bb，SB 才能再加到 26bb。兩邊的平跟不能直接合計為跟注全下。')},
    {title:'55 的估計勝率只差 1%，為什麼還值得查？',explains:['chip-five-jam'],paragraphs:[
      '回到 Chip EV。只用 UTG+1 和 SB 兩家的牌，55 被跟時估計有 35.6% equity。把其餘六家在這條行動線的棄牌範圍算回去，約剩 34.6%。這次打光的總底池有 54bb，被跟時的 equity 相差 1%，分到的籌碼就差約 0.54bb。',
      '小對子想贏過大對子，常常要等剩下兩張 5。前面棄牌的人也可能拿走 5。按照棄牌範圍估算，五張公牌至少發出一張 5 的機率從約 20.0% 降到 19.3%。這是被跟注時的差額。要比較推和棄牌，還得乘上被跟注的機率，加上對手直接棄牌時贏到的籌碼。',
    ],chart:evidence('chip-five-jam',4,'Chip EV，55 對指定跟注牌的估計 equity','兩家表示只考慮交手者的底牌，六家棄後表示還計入其他座位已棄牌的資訊。')},
  ],
  rule:'估算對手打光的範圍，從第一次的開池組數開始乘。自己拿 55 準備推，再看對手多跟的是 AQo 還是 99。頻率變化最大的那一手，未必是被跟時最常碰到的牌。',
};

const blinds=[9370,11964,11943].map(k=>'cold-'+k+'-BTN-BB');
const labels=['250 人','160 人','152 人'];

export const buttonThree={
  nodeIds:['cold-9370-BTN-BB'],focus:'QQ',holding:'QsQd',
  id:'pko-field-big-button',unit,sources:['pko-field-big-catch','pko-field-jack-ten','pko-field-ten-nine','final-reply-cold-king','final-reply-answer-back','final-reply-last-caller'],
  title:'BTN 開池、小盲再加注，大盲的 QQ 和 KQs 都要推嗎？',
  intro:'千人 PKO，BTN 有 32bb，SB 36bb，BB 34bb。BTN 開到 2bb，SB 3bet，BB 一旦全下，可以淘汰 BTN，卻也可能被 SB 淘汰。從剩 250 人到 152 人，這個決定裡 BB 始終有九成左右棄牌。留下的 QQ 和 KQs 卻選了不同的尺寸。',
  sections:[
    {title:'先看 SB 把哪些牌放進了 3bet',paragraphs:[
      '剩 250 人，SB 可以平跟、加到 6.5bb、直接推到 34bb。JTs 和 KTs 幾乎每次直接推。剩 160 人時，非全下尺寸改成 6bb，這兩手幾乎不再推。拿 JTs，直接推比平跟低約 0.032 獎金 EV，剩 152 人已經低約 0.060。',
      '再看 T9s。剩 160 人時，BTN 已經棄牌，SB 的 T9s 幾乎每次開到 3.5bb。遇到 BTN 開池，SB 的 T9s 約六成平跟、四成加到 6bb。這時還有兩個人能繼續加注，跟前面棄完、只剩 BB 要過不同。',
      'BB 真正面對的是 SB 選擇 6.5bb 或 6bb 那一段。JTs 從推改成跟，會改變前面的入池範圍，卻不能因此說 SB 多了四組 JTs 在 3bet。',
    ],range:{label:'BTN 開到 2bb，先看 36bb 的 SB',ids:['sqp25-BTN-SB','cold-11964-BTN-SB','cold-11943-BTN-SB'],labels,hand:'JTs',after:0}},
    {title:'QQ 的全下頻率從八成到不到 2%，再回到四成',paragraphs:[
      '剩 250 人，BB 的 QQ 約 82.5% 推 34bb，另外約 17% 加到只剩 0.1bb。剩 160 人，約 98% 加到 12bb，只有約 2% 推滿。到剩 152 人，又有約 41% 推。',
      '看各尺寸的 EV。剩 250 人，推滿和留 0.1bb 幾乎相同，比加到 13bb 只高約 0.003。剩 160 人，改成加到 12bb 比全下多約 0.016。剩 152 人，兩個主要尺寸又只差約 0.001。先記得 QQ 每個階段都願意把底池造大，不需要硬背各階段該推幾成。',
      'AA 三次都偏好較小的 4bet。BB 第一次進池就加到 12bb，已經有機會讓對方加回來。AA 保留被更弱的牌加注的機會，翻牌也很少會變成落後的一方，QQ 卻還會擔心翻牌發 A 或 K。',
    ],range:{label:'SB 已 3bet，原開池的 BTN 還在，BB 的冷 4b',ids:blinds,labels,hand:'QQ',after:0},
    comparison:rates('BB 直接推到 34bb 的頻率',blinds,labels,
      ['AA','QQ','AJo','77','KQs'].map(h=>[h,'jam',h]),'剩 250 人時另有加到 33.9bb 的選項。這裡只統計推滿，不能把其他組合都算成棄牌。',1)},
    {title:'KQs 跟 QQ 哪一手更需要把尺寸選對？',paragraphs:[
      '剩 160 人，KQs 每次推，推比加到 12bb 多約 0.26 獎金 EV。剩 152 人，差距仍有約 0.25。跟 QQ 兩種尺寸的差別相比，這一手更值得記。',
      'KQs 能阻擋部分 KK、QQ、AK 和 AQ。但遇到 AK 或 AQ 願意繼續，中了 K 或 Q 還有被壓制的問題。全下能讓一部分領先自己的 A high 現在就棄牌，被 JJ 以下的口袋對跟注時，兩張高牌都有機會反超，還能做成同花。KK、AA 想留下的部分牌，KQs 剛好想先打掉。',
      '再看 AJo。剩 250 人有一半直接推，剩 160 人和 152 人都不直接推，但仍有六成多加到 12bb。直接推的頻率降到零，仍然有不少 AJo 願意用較小尺寸參與。',
    ],chart:evidence('pko-field-big-button',1,'BB 只看加到 13bb 或 12bb 的比例','剩 250 人，SB 加到 6.5bb，BB 可加到 13bb。之後兩次是 6bb 對 12bb。')},
    {title:'大盲推 34bb，兩家都拿 AQo，誰會跟？',paragraphs:[
      '固定剩 152 人這桌。BTN 開到 2bb，SB 加到 6bb，BB 推到 34bb。BTN 還要補 30bb，跟了就得打光，且小盲還沒決定。BTN 只跟約 9%，AQo、AQs 和 99 全棄，AK、JJ 以上才每次都跟。',
      '換成 BTN 棄牌，SB 補 28bb 就能爭 71bb。SB 贏了有大盲的賞金，輸了還留 2bb。這時 SB 跟約 32%，連 88 都每次跟。拿 AQo，BTN 跟比棄牌低約 1.33 獎金 EV，到了 SB 卻高約 1.61。',
      '所以 BB 拿 KQs 推，確實能打掉 BTN 的 AQo，卻打不掉 SB 的 AQo。兩邊都能打掉的有 ATo。換成 QQ，被 SB 的 88、99 跟反而很有價值。估算一次全下能讓哪些牌棄牌，得把兩家分開看。',
    ],range:{label:'BB 推 34bb，先看 BTN，再看 BTN 棄牌後的 SB',ids:['course-pko-btn-bb-34','course-pko-sb-bb-34'],labels:['BTN 要補 30bb','SB 要補 28bb'],hand:'AQo',after:0}},
    {title:'BB 棄牌，換成 BTN 拿 KQs 會怎麼回應？',paragraphs:[
      'BTN 已經開到 2bb，遇到 SB 加到 6bb，再補 4bb 就能有位置看翻牌。這時 BB 已經棄牌，BTN 就算跟 SB 打光而且贏了，也淘汰不了 SB。兩個條件都跟 BB 面對兩家時不同。',
      'BTN 拿 KQs，直接推滿從剩 250 人的 97% 降到 160 人的 58%，再到 152 人只約 5%。不過剩 152 人時，推只比平跟低約 0.003。真正穩定的是 AQo，這三個階段推滿都比平跟多約 0.18 到 0.20。',
      '遇到 BTN 推，SB 跟注頻率從約 47% 降到約 37%。最後這桌剩 152 人，SB 拿 KQs 跟注比棄牌多約 0.55 獎金 EV，換成 KQo 卻少約 0.11。兩手一樣只要跟到 32bb，輸了還有 4bb。即使贏了能拿賞金，KQo 也不到跟注的下限。',
    ],range:{label:'BB 已經棄牌，BTN 先回應 3bet，再看 SB 面對全下的範圍',ids:['cold-11943-BTN-back','cold-11943-BTN-catch'],labels:['BTN 對 6bb','SB 對 32bb'],hand:'KQs',after:0}},
    {title:'到了決賽桌，換 UTG 先開，還是同一個 KQs 嗎？',paragraphs:[
      '同樣的兩個盲位。決賽桌 UTG 22bb 開池，SB 加到 4.5bb。BB 的 KQs 約一半棄牌，一半加到 9bb，完全不推。換 BTN 開池，SB 加到 5bb，BB 的 KQs 幾乎每次推到 34bb。',
      '暫時只看 SB 的 3bet 範圍，BB 的 KQs 對前一段估計有約 42.5% equity，對後一段有約 50.7%。換了開池者，SB 願意再加注的牌也變了。要把這個例子用在實戰，就先認出 SB 是在對付哪一個位置。',
    ],range:{label:'決賽桌，SB 已 3bet，BB 依開池位置決定 4bet',ids:['cold-17138-UTG-BB','cold-17138-BTN-BB'],labels:['UTG 先開','BTN 先開'],hand:'KQs',after:0}},
    {title:'BB 棄牌後，開池者的 KQs 和 99 為什麼正好對調？',explains:['final-reply-answer-back'],paragraphs:[
      'UTG 開到 2bb，SB 加到 4.5bb，BB 棄牌。UTG 拿 KQs 約 73% 推到 22bb，99 每次平跟。換成 BTN 開到 2bb，SB 加到 5bb，BB 棄牌。BTN 拿 KQs 每次平跟，99 卻幾乎都推到 32bb。',
      '拿 99 對上 SB 的整段 3bet 範圍，UTG 的估計 equity 約 48%，BTN 接近 56%。BTN 推回去，SB 除了拿更大的對子跟，還會拿部分 77、AJo 跟。換成 KQs，對手的 77 是一對領先，AJo 也有一張 A 比你大。',
      '再把平跟的價值算進來。BTN 補 3bb 後，雙方各投入 5bb，再加大盲和前注，底池 12bb。BTN 還有 27bb，拿 KQs 可以利用位置打翻後，直接推比平跟少約 0.044 獎金 EV。UTG 拿 KQs 看起來常推，推和平跟其實只差約 0.0004，可能有收斂誤差。',
    ],range:{label:'BB 棄牌，輪到開池者回應 SB 的 3bet',ids:['cold-17138-UTG-back','cold-17138-BTN-back'],labels:['UTG 22bb','BTN 32bb'],hand:'KQs',after:0}},
    {title:'同桌小盲直接全下，拿 99 的大盲和 BTN 誰更想跟？',paragraphs:[
      '決賽桌 BTN 開到 2bb，SB 改推到 34bb。BB 拿 99 要補 33bb。假如 BTN 也跟，BB 有機會淘汰 BTN，代價是得贏過兩家才能獨贏主池。SB 有 36bb，這一手誰都拿不到他的賞金。',
      '如果 BB 棄牌，BTN 拿 99 只要補 30bb，爭 66bb 的底池。SB 會拿 KTs、KJs、QJs 推，還有被 99 壓制的 55 和 44。只看這次單挑，99 對 SB 整段推牌範圍約有 60% equity。',
      '一般賽 BB 每次棄牌，BTN 約一半跟注。換成 PKO，BB 跟約 45%，跟注比棄牌低約 0.008 獎金 EV，混合頻率可能受收斂誤差影響。BTN 每次跟，跟注比棄牌高約 0.227。實戰優先記住輪到 BTN 最後行動時，99 已經能跟。',
    ],range:{label:'BTN 32bb 開池，SB 推到 34bb。比較 BB 和 BB 棄牌後的 BTN',ids:['cold-17657-BTN-jam-BB','cold-17138-BTN-jam-BB','cold-17657-BTN-jam-back','cold-17138-BTN-jam-back'],labels:['一般賽 BB','PKO BB','一般賽 BTN','PKO BTN'],hand:'99',after:0}},
  ],
  rule:'面對開池和 3bet，先看兩家分別能不能淘汰你，再看哪一手選錯尺寸損失最大。這組接近泡沫的 KQs，比 QQ 更需要選對全下或加到 12bb。換成前位開池，重新檢查兩家的範圍。',
};
