import {unit,grid,figure} from './evidence.js';

export const middleReturns=unit('core-threebet',[
  {
    id:'deep-return-ace-ten',sources:'@deep-return-ace-ten deep-return-ace-outside',
    title:'35 到 40bb，開池被 SB 3bet，ATo 和 AQo 從哪個位置開始能推回去？',
    intro:'35bb，你拿 ATo 開到 2.2bb，中間的人都棄牌，SB 加到 8.3bb，BB 棄牌。UTG 會棄牌，CO 每次平跟，BTN 卻有一半直接推。三桌都有位置，都只要補 6.1bb，這次改變的是 SB 願意拿哪些牌加到 8.3bb，以及哪些會跟你打光。',
    sections:[
      {title:'先看跟注能不能賺錢',
        paragraphs:[
          'UTG 拿 ATo 對 SB 加到 8.3bb 的範圍，兩家直接攤牌估計有 38.5% 勝率。換到 CO 有 47.8%，BTN 約 50.4%。換成原解裡真正的跟注收益，依序是虧 0.48bb、賺 0.82bb、賺 2.09bb。',
          '跟注後底池 18.6bb，後面還有 26.7bb。UTG 拿 ATo 即使中 A，也很常得面對更好的 Ax 繼續下注。沒中的時候，又可能在翻牌或轉牌先棄掉還有機會贏的牌。不能把單挑的攤牌勝率直接乘上 18.6bb 來估跟注 EV。'
        ],range:grid('SB 加到 8.3bb，比較前位和兩個後位的 ATo','ATo',{UTG:'br-d35-UTG-SB-2-R8.3-F',CO:'br-d35-CO-SB-2-R8.3-F',BTN:'br-d35-BTN-SB-2-R8.3-F'})},
      {title:'SB 願意跟注全下的 KQo，對 CO 和 BTN 各有多少？',
        paragraphs:[
          '看 SB 的 KQo。對 CO 約 9% 加到 8.3bb，對 BTN 增加到約 47%。只要走了這個尺寸，兩桌面對開池者推都會跟。換成 UTG 或 UTG+1 反推，SB 這手牌就全部棄掉。',
          '十二組 KQo 乘上前面的頻率，SB 對 CO 約有 1.1 組 KQo 會跟注全下，對 BTN 則有 5.6 組。拿 ATo 跟 KQo 打光，攤牌約有 60% 勝率。',
          '估計 ATo 推被跟的機率，CO 約 57%，BTN 反而接近 59%。差別在於被跟以後，面對 SB 整個跟注範圍的勝率從約 32.8% 升到 38.3%。KQo 就是其中一批讓 ATo 更願意全下的牌。',
          '最後還得看平跟原本能賺多少。CO 推比跟少賺約 0.56bb，到了 BTN 只差 0.001bb，兩種打法都能保留。'
        ],range:grid('看 SB 的 KQo 和 AJo 分別加到 8.3bb 多少','KQo',{'對 UTG':'d35-UTG-SB-2','對 CO':'d35-CO-SB-2','對 BTN':'d35-BTN-SB-2'}),chart:figure('deep-return-ace-ten',2,'對 CO 開池，SB 已經願意拿 KQo 跟注全下，但進到 8.3bb 這個尺寸的 KQo 還很少。',1)},
      {title:'SB 的 A9o 較常 3bet，最後卻一組都沒跟？',
        paragraphs:[
          '先固定你拿 ATo，扣掉手上的 A。SB 拿 A9o 加到 8.3bb，對 CO 約有 5.49 組，對 BTN 反而只有約 3.47 組。接著換到小盲的角度，看這些 A9o 怎麼回應全下。',
          '小盲看不到你的 ATo，他得考慮開池者會拿哪些牌推。CO 推，小盲拿 A9o 跟注比棄牌少賺約 1.14bb，每次都棄牌。換成 BTN 推，A9o 約有 98% 會跟注，但跟注比棄牌只多賺 0.004bb，這點差距也可能來自收斂誤差。',
          '回到 BTN。你拿 ATo 推，估計會有約 3.42 組 A9o 跟注，另外 A7s、A8s 合計也有約 2.11 組會跟。這三手踢腳都比你小。對手比較常跟注，有時反而讓你多了向弱 Ax 拿價值的機會。'
        ],range:grid('SB 加到 8.3bb 後面對全下，比較 A9o 的跟注頻率','A9o',{'CO 推':'br-d35-CO-SB-2-R8.3-F-RAI','BTN 推':'br-d35-BTN-SB-2-R8.3-F-RAI'})},
      {title:'SB 直接推，剛才的跟注表就不能用了',
        paragraphs:[
          '現在 SB 已經全下，BB 也棄牌了。你只能比較跟注和棄牌，沒機會再打掉 SB 的牌。ATo 要補 32.8bb，最後分 72bb，約需 45.6%。從前位到 LJ 都明顯不夠，HJ 還要虧 1.66bb，CO 接近打平，BTN 跟注多賺約 2.78bb。',
          'SB 對 HJ 直接推 4.10%，對 CO 只有 3.92%。但拿 ATo 時，對 HJ 推的 KQo 約 1.82 組，對 CO 已經有 6.72 組。少推一點，裡面卻多了不少我們領先的牌。'
        ],chart:figure('deep-return-ace-price',0,'只比較 SB 直接推 35bb。這裡的 CO 接近打平，跟前面對 8.3bb 能賺約 0.82bb 是兩個不同決策。')},
      {title:'再深 5bb，用 AQo 驗證這個判斷',explains:['deep-return-ace-outside'],
        paragraphs:[
          '40bb，開到 2.3bb，SB 加到 8.6bb。UTG 的 AQo 約 92.5% 跟，UTG+1 約 68.4% 跟。兩桌全下和平跟的差距都在 0.002bb 以內。',
          '再看 SB 的 AJo。你拿 AQo，SB 對 UTG 約有 4.55 組 AJo 加到 8.6bb，對 UTG+1 約有七組。這兩桌你推回去，AJo 都不跟。',
          '換成 BTN 開池，SB 加到 8.6bb 的 AJo 只剩約 3.06 組，遇到全下卻每次都跟。跟剛才的 A9o 一樣，判斷能不能向弱 Ax 拿價值，要看它最後願意跟幾組。這次 BTN 的 AQo 推比平跟多賺約 0.29bb。'
        ],range:grid('40bb，SB 拿 AJo 加到 8.6bb，遇到哪個位置全下願意跟？','AJo',{'UTG 推':'br-d40-UTG-SB-2-R8.6-F-RAI','UTG+1 推':'br-d40-UTG+1-SB-2-R8.6-F-RAI','BTN 推':'br-d40-BTN-SB-2-R8.6-F-RAI'}),chart:figure('deep-return-ace-outside',2,'只計 SB 先加到 8.6bb，再願意跟注全下的 AJo。第一步直接全下的組合不在裡面。',1)}
    ],
    rule:'有位置面對盲位 3bet，先評估平跟能賺多少，再看反推會打掉哪些牌、有沒有較弱的牌願意跟注。對方若一開始就推，重新算價格和攤牌勝率，別沿用自己的反推範圍。'
  },
  {
    id:'deep-return-wheel',sources:'@deep-return-wheel',
    title:'35bb，ATs 能擋到 TT，為什麼 A5s 反而更常 4bet 全下？',
    intro:'UTG 開到 2.2bb，UTG+1 加到 6.6bb，其他人棄牌。ATs 能把對方的 TT 擋掉一半，A5s 一組都擋不到。UTG 卻拿 A5s 每次都推，ATs 只有四成多推。要比較這兩手牌，還得算一筆帳。選擇全下，會放棄多少原本能靠平跟賺到的收益？',
    sections:[
      {title:'推得比較常，不一定是推的 EV 比較高',
        paragraphs:[
          'UTG 拿 ATs 推，比棄牌多賺約 0.41bb。換 A5s 推多賺約 0.39bb。單看全下，ATs 其實稍微好一點。',
          '再看跟注。ATs 平跟同樣約賺 0.41bb，A5s 平跟只賺 0.31bb。所以 ATs 全下和平跟幾乎沒差，A5s 推卻比平跟多賺約 0.09bb。',
          '兩手都有一張 A，能減少遇到 AA 和 AK 的機會。翻後同樣中一對時，ATs 可以靠一對 T 贏過不少更小的對子，A5s 中 5 比較難做到。這種差別會先反映在保留平跟有多少價值。'
        ],range:grid('UTG 面對 6.6bb，切換 3bet 的位置，再比 ATs 和 A5s','ATs',{'UTG+1':'br-d35-UTG-UTG+1-2-R6.6-F-F-F-F-F-F',LJ:'br-d35-UTG-LJ-2-R6.6-F-F-F-F-F',CO:'br-d35-UTG-CO-2-R6.6-F-F-F'})},
      {title:'3bet 的人移到 CO，ATs 更想跟',
        paragraphs:[
          '拿 ATs，UTG+1 加到 6.6bb 的 AQo 約有七組，LJ 剩五組多，CO 約三組。少遇到 AQo，ATs 中 A 時也少了一個會輸踢腳的對象。',
          '對 CO，ATs 平跟多賺 0.61bb，推卻只賺約 0.31bb。A5s 平跟約賺 0.32bb，推約賺 0.39bb。這時兩手都能跟得起，但 A5s 仍然更想推。',
          '對照 TT 的組數。拿 A5s 對 UTG+1 推，約有 3.52 組 TT 會跟。對 CO 推時只剩 1.48 組。換成 ATs，兩桌都能擋掉一半的 TT。可是對 UTG+1 少碰到 1.76 組，對 CO 只少 0.74 組。'
        ],range:grid('看對手哪些 AQo 和 TT 會先加到 6.6bb','AQo',{'UTG+1':'d35-UTG-UTG+1-2',LJ:'d35-UTG-LJ-2',CO:'d35-UTG-CO-2'}),chart:figure('deep-return-wheel',2,'越往後位，UTG 的 ATs 從兩種打法都行，逐步變成平跟更賺。',1)},
      {title:'同樣的比較放到 KJs，先固定 BTN 3bet',explains:['deep-return-king-jack'],
        paragraphs:[
          'LJ 的 KJs 面對 BTN，推比平跟少賺 0.47bb。把開池位置往後移到 CO，同一手推比平跟多賺 0.075bb。BTN 願意跟注全下的比例分別約 49% 和 50%，差別很小。',
          '攤開 BTN 跟注的牌就不一樣。對 LJ 有六組 AA，對 CO 只有約 2.14 組。KJs 被跟時的估計勝率從 31.0% 變成 33.7%。同時 LJ 平跟時，還留得住約三組被自己壓踢腳的 KTo，CO 平跟只留得住約 1.75 組。'
        ],chart:figure('deep-return-king-jack',0,'前三組固定 LJ，讓 3bet 的位置後移。最後兩組固定 BTN，改變開池位置，結果就反了過來。')},
      {title:'如果手上是 55，該記哪一個邊界？',explains:['deep-return-fives'],
        paragraphs:[
          'UTG+1 拿 55，面對 LJ、HJ、CO、BTN 加到 6.6bb，推的頻率從一成多到兩成多都有。但四桌推比平跟只少賺 0.001 到 0.002bb，小到可能受收斂誤差影響。',
          '再往下試 44，推比平跟少賺約 0.16 到 0.30bb。能用在別桌的判斷是，55 附近兩種打法都還能接受，換成 44 就更有理由把平跟保留下來。'
        ],chart:figure('deep-return-fives',2,'這四桌的 44 都更想跟。實戰拿小對子，這個分界比四種不同的混合頻率好記。')}
    ],
    rule:'挑 4bet jam 的牌，先看直接推比平跟多賺多少。手上的牌能擋掉幾組對手願意跟注全下的牌？改成平跟，又能留下幾組被自己壓制的牌？有些同花高牌即使推了有正 EV，還是更想平跟，等翻後向弱踢腳拿價值。'
  },
  {
    id:'deep-return-tens',sources:'deep-return-kings deep-return-pair-price',
    title:'從 30 到 40bb 看中對子，對手願意拿 88 跟注全下，99 卻棄牌，TT 該調整嗎？',
    intro:'40bb，UTG 開到 2.3bb，UTG+1 加到 6.8bb，其他人棄牌。UTG 拿 TT 全下，對方有六成的 88 會跟，99 卻全棄。要拿這個例子決定 TT 該跟還是該推，得先弄清楚 88 到底還剩幾組。',
    sections:[
      {title:'從六組 88 開始，經過兩次選擇才剩 0.8 組',
        paragraphs:[
          'UTG+1 拿 88，只有 22% 會先加到 6.8bb。原本六組乘上 22%，剩 1.32 組。現在再乘上約 61% 的跟注率，最後跟注全下的只有約 0.80 組。',
          '換 99，先加到 6.8bb 的有 39%，共 2.34 組，卻沒有一組跟推。原解 99 跟注比棄牌少 0.024bb，88 少 0.006bb，都很接近打平。這些小差距也可能受收斂誤差影響。',
          '換 LJ 加到 6.8bb，就變成 88 都棄，99 留下約 1.06 組。把兩手一起看，兩桌其實都只有一組左右比 TT 弱的 88 或 99 願意跟。'
        ],range:grid('先比較 3bet，再比較 3bet 遇到 UTG 推的回應','88',{'UTG+1 先加':'d40-UTG-UTG+1-2','UTG+1 被推':'br-d40-UTG-UTG+1-2-R6.8-F-F-F-F-F-F-RAI','LJ 被推':'br-d40-UTG-LJ-2-R6.8-F-F-F-F-F-RAI'})},
      {title:'再看 TT 推回去，對誰真的比較有利？',
        paragraphs:[
          'UTG 拿 TT，面對 UTG+1 約 8.5% 推，面對 LJ 變 28%，面對 HJ 有 38%。對照平跟，這幾桌全下和平跟的差距都不超過 0.004bb。',
          '換成 35bb，3bet 尺寸從 6.8bb 變成 6.6bb，TT 對同樣三家分別有 49%、65.5%、69% 推。35bb 時反推要再投入 32.8bb，40bb 時要 37.7bb，眼前能贏的底池卻只差 0.3bb。碼量較淺時，TT 更常直接打光，也能讓一些有兩張高牌的對手棄牌。',
          '適合記的是 35bb 會更常推，到 40bb 平跟變多。沒有必要看到一家多跟了不到一組 88，就只對他大幅增加全下。'
        ],range:grid('UTG 拿 TT，固定對手位置，從 35bb 換到 40bb','TT',{'35 對 UTG+1':'br-d35-UTG-UTG+1-2-R6.6-F-F-F-F-F-F','40 對 UTG+1':'br-d40-UTG-UTG+1-2-R6.8-F-F-F-F-F-F','35 對 HJ':'br-d35-UTG-HJ-2-R6.6-F-F-F-F','40 對 HJ':'br-d40-UTG-HJ-2-R6.8-F-F-F-F'}),chart:figure('deep-return-tens',2,'只看 40bb，四桌都接近打平。千分之幾個大盲的差異可能受收斂誤差影響。',1)},
      {title:'如果對手一開始就推，換成 99 遇到的牌也會變',explains:['deep-return-pair-price'],
        paragraphs:[
          '30bb，UTG+1 開池，遇到 CO 或 BTN 直接推。拿 77 時，CO 沒有 99 推，BTN 卻有約 0.96 組。自己換成 99，六種 99 組合只剩一種，BTN 能推的 99 從 0.96 組變成 0.16 組。',
          '為什麼換到 99 對 BTN 特別有用？碰到同樣是 99 的牌，77 原本落後，99 可以分池，而且這手牌出現的次數也大幅減少。估計從 77 升到 99，對 CO 的勝率只從 45.6% 變成 46.2%，對 BTN 卻從 45.8% 增加到 48.0%。'
        ],chart:figure('deep-return-pair-price',2,'先看拿 77 時對方原本就會推幾組 99。若對方根本沒有 99 推，換成兩張 9 也擋不到。')},
      {title:'再往上看，KK 比 AA 更需要現在就拿價值',explains:['deep-return-kings'],
        paragraphs:[
          '40bb，UTG+1 開池，LJ 加到 6.8bb。UTG+1 拿 AA 約三分之一平跟，KK 卻每次推。先看 KK 想向哪些牌拿價值。LJ 會拿約 4.73 組 QQ、3.54 組 JJ 跟注全下，KK 對這兩手都有八成以上勝率。',
          '再看 AKo。拿掉兩張 K，LJ 還有 4.08 組 AKo 願意跟。KK 對 AKo 有約七成勝率，現在就能讓對方投入剩下的 33.2bb。若只平跟，對方沒中翻牌時可能就不願意打光了。',
          '把 LJ 會跟注的 AA 也算進去，KK 被跟時估計仍有 62.7% 勝率。回頭看原解，KK 推比平跟多賺 0.683bb。AA 遇到同樣的加注，少了翻牌出 A 被反超的顧慮，推和平跟只差 0.002bb。',
          '把 3bet 的人從 LJ 換到 HJ、CO 或 BTN，KK 推仍比平跟多賺約 0.54 到 0.76bb。QQ 就沒那麼明顯，對 LJ 推多賺約 0.26bb，對 BTN 則是全下和平跟的收益幾乎一樣。'
        ],range:grid('LJ 加到 6.8bb，UTG+1 推 40bb，看看哪些大對子會跟注','QQ',{'LJ 跟注範圍':'br-d40-UTG+1-LJ-2-R6.8-F-F-F-F-F-RAI'}),
        chart:figure('deep-return-kings',1,'前四組固定開池者在 UTG+1。第五組一起換成 LJ 對 HJ，KK 一樣偏好推。',3)}
    ],
    rule:'口袋對選擇打光前，先算哪些更小的對子和兩張高牌真的會跟，再比較推和平跟的 EV。只要相鄰兩對都貼近跟棄邊界，就把它們合在一起看，不必記住每個位置剛好是哪一對會跟。'
  },
  {
    id:'deep-return-ace-jack',sources:'@deep-return-ace-jack deep-return-thin-range deep-return-small-fifty',
    title:'35 到 50bb，盲位很少直接推，為什麼前位能跟 AJs 卻要棄 AQo？',
    intro:'35bb，UTG 開到 2.2bb，其他人都棄到大盲。BB 直接推 35bb，AJs 跟注多賺約 0.79bb，AQo 卻要虧 1.10bb。到了 CO 開池，兩手都跟，還換成 AQo 多賺將近 4bb。先從前位那一桌看起。',
    sections:[
      {title:'對方多半是 AKo 和 TT，大一級的踢腳沒有幫忙',
        paragraphs:[
          'BB 對 UTG 推的頻率只有約 0.13%。扣掉自己手上的 AJs，按 BB 每手牌的全下頻率加權，總共只有約 1.41 組。其中 AKo 和 TT 各約 0.54 組，其餘主要是 A2o。',
          '遇到 AKo，AJs 和 AQo 都被壓踢腳。同花讓 AJs 還有約 30% 勝率，AQo 約 26%。遇到 TT，兩手都有兩張高牌，AJs 也有約 46%，高於 AQo 的 43%。這兩種對抗，拿 Q 取代 J 都沒能把落後變領先。',
          'AJs 和 AQo 雖然都能壓制 A2o，但這裡的 A2o 只有約 0.27 組。把所有牌一起算進來，AJs 約能分回 46.2%，AQo 約 43.3%。要補 32.8bb，分 71.5bb，打平約要 45.9%。再對照原解，剛好一手跟、一手棄。'
        ],range:grid('固定 BB 推 35bb，比較三個開池位置的 AJs 和 AQo','AQo',{UTG:'br-c35-BB-UTG-RAI',LJ:'br-c35-BB-LJ-RAI',CO:'br-c35-BB-CO-RAI'})},
      {title:'到 CO，AQo 開始遇到自己能壓踢腳的牌',
        paragraphs:[
          '先移到 HJ。大盲還不會拿 AJo 推，但 AQo 已經有 68.6% 全下。你拿 AJs，扣掉一張 A，大盲還有約 6.17 組 AQo 推。換你拿 AQo，這批牌只剩 4.80 組，而且從輸踢腳變成多半分池。對大盲整個全下範圍，AJs 約有 47.9% 勝率，AQo 約 48.3%，兩手已經很接近。',
          '再往後到 CO。大盲推的頻率約 4.15%。AKo 全部加到 8.8bb，AJo 卻有 64% 直接推。拿 AQo，剩下九組 AJo 乘上 64%，約有 5.76 組。這些牌兩家都中 A 時，你能靠 Q 贏。拿 AJs 碰到 AJo，很多時候只能分池。',
          '到了 CO，AQo 跟注全下的估計勝率提高到 53.6%，AJs 約 49.6%。原解裡 AQo 跟注比棄牌多賺約 7.43bb，AJs 多賺約 3.69bb。'
        ],range:grid('看 BB 拿 AKo 用什麼尺寸，再找 AJo 什麼時候開始推','AKo',{'對 UTG':'c35-BB-UTG','對 HJ':'c35-BB-HJ','對 CO':'c35-BB-CO'}),chart:figure('deep-return-ace-jack',4,'這是兩家單挑估算。判斷範圍變化看趨勢，接近打平時以原解的跟棄 EV 為準。')},
      {title:'大盲推 40bb，半組 QJs 可以占全下範圍的三分之一',explains:['deep-return-queen-jack'],
        paragraphs:[
          'UTG 開到 2.3bb，BB 全下，這次拿 KQs。按照逐手明細，大盲約有 0.63 組 AKo、0.48 組 QJs、0.24 組 TT 和 0.06 組 JJ。不到半組的 QJs，已經占這批牌約三分之一。',
          'KQs 碰到 AKo 被壓踢腳，碰到 QJs 則壓著對手。整體跟注只比棄牌少賺 0.07bb。換 UTG+1 開池，大盲不再拿 QJs 推，TT 從 0.24 組增加到約 1.02 組。KQs 同樣跟注全下，卻要虧 3.92bb。這類差距要搭配大盲分別只推約 0.13% 和 0.23% 一起解讀。'
        ],chart:figure('deep-return-queen-jack',2,'先扣掉 KQs，再乘上各手牌的全下頻率。QJs 只剩三組，乘上 16%，就得到約 0.48 組。')},
      {title:'深碼罕見的全下，先檢查估算會不會失真',explains:['deep-return-thin-range','deep-return-small-fifty'],
        paragraphs:[
          '40bb 的 UTG 開池，換 LJ 推，頻率約 0.0054%。拿 99 扣牌後，從逐手表只還原出約 0.06 組。若只照這些明細計算，99 約有 55.2% 勝率，補 37.7bb 爭 82.5bb，應該多賺約 7.9bb。原解卻只多賺 0.21bb。這個差距無法用已顯示的手牌明細精確解釋。',
          '50bb 再換 SB 推。AQo 在 UTG 跟注約虧 17bb，LJ 虧 2.80bb，HJ 才打平。這幾桌 SB 推都不到 0.4%，其中前兩個位置對上 AKo 特別吃虧。先確認對手真的用什麼牌直接推 50bb，再決定這批牌例對實戰有多少參考價值。',
          '50bb，SB 直接推，開池的 LJ 拿 AJs 跟注多賺 0.024bb，AQo 卻要虧約 2.8bb。換成 HJ 開池，兩手跟注都在打平附近。先辨認會虧好幾個大盲的跟注，比猜 HJ 的兩手牌誰應該多跟幾次重要。'
        ],chart:figure('deep-return-small-fifty',0,'固定 SB 全下，AQo 能否跟注隨開池位置改變。這組比較沒有包含 SB 先 3bet、再跟你全下的牌局。',1)}
    ],
    rule:'要判斷從 AJ 換到 AQ 能多贏多少，先找對手會不會拿 AJ 或 AQ 推。若主要對手是 AK 和口袋對，同花反而更關鍵。直接推的人很少走這條線時，先看有多少組合能支持這個結論。'
  }
]);
