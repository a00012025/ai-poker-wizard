import {unit,grid,figure} from './evidence.js';

export const smallReturn=[
  ...unit('core-threebet',[
    {
      id:'moved-field-queen-back',sources:'@moved-field-queen-back',
      focus:'AQo',holding:'AsQc',replayFrom:'fu-7979-HJ-back',
      title:'30bb 開到 2bb，SB 3bet 到 6.5bb，AQo 為何比 AQs 更常推？',
      intro:'30bb 的 Single Size 解，HJ 開到 2bb，SB 加到 6.5bb，BB 棄牌。AQo 幾乎每次推，AQs 卻每次跟。兩手都擋到 A 和 Q，AQs 被跟時勝率還比較高。差別到底出在哪一個選項？',
      sections:[
        {title:'固定 6.5bb，把開池位置從 UTG+1 換到 HJ',
          paragraphs:[
            'UTG+1 的 AQo 有約 46% 推，到了 LJ 有 77%，到 HJ 幾乎每次推。SB 加到 6.5bb 的範圍也同時從約 6.8% 增加到 8.5%。',
            '拿 AQo，UTG+1 推，SB 估計約 47% 棄牌。換 HJ 推，SB 只棄約 44%。往後開池更常推，卻更常被跟。再看被跟時的單挑勝率，從約 35.3% 增加到 42.2%。',
            '原因之一是 AJo。SB 對 UTG+1 沒有 AJo 跟注全下，對 LJ 約兩組，對 HJ 有將近五組。AQo 被這些牌跟，兩家都中 A 時就能靠踢腳拿價值。'
          ],range:grid('三個位置同樣開到 2bb，SB 加到 6.5bb，對照 AQo 和 AQs','AQo',{'UTG+1':'fu-7979-UTG+1-back',LJ:'fu-7979-LJ-back',HJ:'fu-7979-HJ-back'})},
        {title:'被跟時更有利的 AQs，為什麼不推？',
          paragraphs:[
            'HJ 拿 AQo 或 AQs 推，SB 會棄掉的牌都約 39.4 組。兩手都能擋掉三組 AA、三組 QQ。至於 AK，手上的 A 雖然讓十六種花色組合少了四種，但小盲一開始只拿部分 AKo 加到 6.5bb。只算先加到 6.5bb 再跟注全下的 AK，實際從約 9.61 組減到 7.21 組，少了約 2.40 組。',
            '兩手擋到的 AK 一樣多，差別要看小盲的 AQs。你拿 A♠️Q☘️，他剩兩組 AQs，換成 A♠️Q♠️，他還有三組。這些 AQs 都會跟注。你拿同花時，一方面多留下一組常常能分池的牌，另一方面自己也有同花機會。被跟時估計有約 45% 勝率，確實比 AQo 高。',
            '把另外一個動作補上。HJ 拿 AQo 推多賺約 3.93bb，跟注只賺 3.79bb。AQs 推可以賺 4.88bb，跟注卻有 5.01bb。AQs 保留位置和同花潛力，讓 SB 拿 ATo、KJo、KQo 等原本會棄牌的組合繼續打，能多拿一些價值。',
            'AQs 推的收益高於 AQo，卻還贏不了自己的平跟。要解釋兩手頻率為什麼不同，這是最容易漏掉的一步。'
          ],chart:figure('moved-field-queen-return',1,'這裡只計已經加到 6.5bb、遇到 HJ 全下會棄牌的組合。')},
        {title:'換成 55，光靠中暗三條夠不夠？',explains:['moved-field-five-back'],
          paragraphs:[
            'HJ 的 55 每次跟，補 4.5bb，跟完底池 15bb。按 SB 的牌加權，翻牌至少出現一張 5 的機會約 12.13%。原解跟注多賺約 0.21bb。',
            '假設沒中就完全放棄，只靠中 5 拿回 4.5bb 再賺 0.21bb，中牌時平均要從底池和對方後續投入拿回約 38.8bb。眼前只有 15bb，就算每次都贏對方後面全部 23.5bb，合起來也只有 38.5bb。',
            '所以 55 的平跟還需要一些沒中暗三條也能贏的牌局。實戰中，低牌面有機會過牌到攤牌，對手沒中又示弱時也有機會靠下注贏。若翻牌沒中暗三條就放棄，這些收益都拿不到。'
          ],chart:figure('moved-field-five-back',4,'三個位置中暗三條的機會相近，平跟的收益則從 UTG+1 打平增加到 HJ 約 0.21bb。')},
        {title:'換到 SB，什麼時候能拿 AJo 跟注全下？',
          paragraphs:[
            'SB 再補 23.5bb，最後分 62bb，約需 37.9%。拿 AJo 跟 UTG+1 推要虧 0.68bb，跟 LJ 略虧 0.02bb，跟 HJ 推卻多賺約 0.75bb。雖然會遇到 AQo，還得看 HJ 其餘會推的牌。',
            '換成 77，三桌跟注都多賺超過 1.5bb。對 AJ 而言，對手拿 AQ 和 AK 都很不利。77 對這些牌卻已經有一對，跟注的邊界自然不同。'
          ],range:grid('SB 先加到 6.5bb，拿 AJo 和 77 回應三個開池者的全下','AJo',{'對 UTG+1':'response-7979-SB-UTG+1','對 LJ':'response-7979-SB-LJ','對 HJ':'response-7979-SB-HJ'})}
      ],
      rule:'拿到同點數的同花和不同花，先比兩手各自推和平跟的收益。若推的頻率增加，檢查對方會不會拿更多較弱牌跟注。留下平跟的牌，則要想好翻後能怎麼贏。'
    }
  ]),
  ...unit('core-chip-threebet',[
    {
      id:'core-asym-small-blind-return',sources:'',
      title:'SB 有 36bb，UTG、CO、BTN 開池再遇 3bet，為什麼反而前位最常推？',
      intro:'同一桌，UTG 22bb、CO 24bb、BTN 32bb。三個位置各自開到 2bb，SB 3bet，BB 棄牌。UTG 有約 31% 的開池範圍直接推回來，CO 約 25%，BTN 只剩約 16%。先分清楚哪一個位置的牌比較強，哪一個位置跟完還有最多籌碼。',
      sections:[
        {title:'大盲棄牌以前，SB 可以推到 34bb',
          paragraphs:[
            'SB 有 36bb，BB 有 34bb。即使 UTG 只有 22bb，SB 第一次加注還得考慮大盲，所以這份解的最大尺寸是 34bb，足以讓 BB 面對全下。等到 BB 棄牌，只剩 UTG 願意跟，兩家最多才打到 22bb。',
            '這次先看 SB 拿 AJo。對 UTG 約 4% 直接推，多數加到 7bb。對 CO 約 96% 推，對 BTN 每次推。所以你在 BTN 看到 SB 只加到 6.5bb，已經可以把這手 AJo 從那批牌裡拿掉。',
            '同一桌的 AJs 對 UTG 卻全部平跟，對 CO 和 BTN 都加到 6.5bb。只用一張「SB 會 3bet 的牌」來想，會把兩種不同的 AJ 算錯。'
          ],range:grid('先看 SB 對三個開池位置，沿著 AJo、AJs 找尺寸','AJo',{'UTG 22':'cold-8011-UTG-SB','CO 24':'as30-SB','BTN 32':'cold-8011-BTN-SB'})},
        {title:'UTG 跟完只剩 15bb，BTN 卻還有 25.5bb',
          paragraphs:[
            'UTG 面對 7bb，補 5bb 後底池 16bb，後面還有 15bb。CO 和 BTN 面對 6.5bb，跟完底池都是 15bb，但 CO 還有 17.5bb，BTN 有 25.5bb。',
            'UTG 原本的開池範圍就比較強，跟完只剩不到一個底池。AQo 和 AQs 都可以直接推。BTN 的 AJs 則每次先跟，有位置，還有空間根據翻牌再決定後面的籌碼要怎麼打。',
            '三家整體平跟分別約 15%、28% 和 43%。UTG 的開池範圍雖然有超過一半會棄牌，仍有三成會直接推。BTN 比較少棄，但保留給平跟的牌更多。'
          ],range:grid('SB 先 3bet，開池者拿 55 和 AJs 怎麼回應？','55',{'UTG 對 7bb':'cold-8011-UTG-back','CO 對 6.5bb':'cold-8011-CO-back','BTN 對 6.5bb':'cold-8011-BTN-back'})},
        {title:'整體推最多的 UTG，55 卻完全不推',
          paragraphs:[
            'UTG 拿 55 推虧約 0.25bb，平跟也虧約 0.25bb。CO 推約賺 0.51bb，比跟多賺約 0.05bb。BTN 推 55 的絕對收益更高，約 0.84bb，卻因平跟也能賺這麼多，約九成選擇跟。',
            'AA 是另一個極端。CO 拿 AA 每次都平跟，約賺 18.57bb，直接推也能賺 17.56bb。推當然拿得到價值，小盲有約 5.96 組 KK 和六組 QQ 都願意跟注。',
            '那平跟還多留下哪些牌？扣掉你手上的兩張 A，小盲仍有約 4.43 組 QTo 和 2.68 組 A8o 加到 6.5bb，這些牌遇到全下都會棄牌。平跟讓它們有機會在翻牌下注，或是中了頂對再跟注。要比較的就是這兩種拿價值的方式。'
          ],chart:figure('core-asym-small-blind-return',2,'這張圖只比較 55 推和棄牌。BTN 的推最賺，平跟卻一樣好。')},
        {title:'換邊看 SB，面對誰的推最常跟？',
          paragraphs:[
            'SB 對 UTG 推約 80% 跟，對 CO 約 73%，對 BTN 只剩約 55%。面對 UTG，已經加到 7bb 的牌比較強，現在補 15bb 就能跟。面對 BTN，一開始加到 6.5bb 的牌更寬，卻要再補 25.5bb。',
            '對 CO 推 24bb，KQo 跟注多賺約 1.77bb，ATo 約 1.76bb。往下換成 QTo 和 A8o，跟注各虧約 0.39 和 0.09bb。CO 反推想打掉哪些邊緣牌，從這兩組對照就能看見。'
          ],range:grid('SB 已經 3bet，面對 CO 推 24bb，跟注範圍從哪裡開始？','ATo',{'CO 推 24bb':'cold-8011-CO-catch'})}
      ],
      rule:'開池後遇到盲位 3bet，先看對手用這個尺寸留下哪些牌，再算平跟後還剩幾個底池。越短、原本開池越強，整體反推可以越多。挑到單一手牌時，仍要跟自己的平跟 EV 比較。'
    }
  ])
];
