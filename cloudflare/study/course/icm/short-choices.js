import {actionsTable,edge,evidence,handsTable,lesson,line,range,short,stages} from './comparison.js';

const unit='core-icm-short-rfi';
const last=short.slice(-2);

const small=lesson(unit,'approach-short-sb',['core-bubble-short-blind'],'t11601-SB','TsTd',{
  title:'小盲剩 10bb，越接近泡沫，為什麼 TT 開始推，76s 卻開始棄牌？',
  intro:'千人一般賽，棄牌到 SB。SB 有 10bb，BB 有 15bb。只要讓大盲棄牌，就能直接拿下 2.5bb 的底池。這一桌從剩 160 人打到剩 152 人，BB 願意跟注全下的牌少了大約四分之一。這樣 SB 應該可以推更多吧？先看看 BB 哪幾手牌開始棄牌。',
  sections:[
    {title:'從 Chip EV 到剩 25%，先少掉的是 limp',explains:['core-bubble-short-blind'],paragraphs:[
      '打 Chip EV，小盲總共會玩 77% 左右的牌，約三分之一的入池牌是 limp。只補 0.5bb 就有機會看翻牌，遇到加注也能棄牌。TT 也有將近 95% 會 limp，讓 BB 有機會拿比較弱的牌加注。',
      '換到剩 250 人，小盲直接全下的比例還提高了一點。但把 limp 和開到 2bb 的牌一起加回來，整體入池其實只剩 69%。TT 改成幾乎都開到 2bb，76s 則一直都推。從這時候開始，最值得追的是開池和全下各自拿了哪些牌。',
    ],comparison:actionsTable('SB 10bb，輪到你時已經沒有人入池',line(short,'SB'),stages,
      [['棄牌','fold'],['Limp','call'],['開池','raise'],['全下','jam']],
      '開池這一列，前三欄是 2bb，最後兩欄是 2.25bb。比較最後兩欄，可以把開池尺寸固定在 2.25bb。')},
    {title:'TT 換尺寸，76s 則是考慮棄牌',paragraphs:[
      '剩 160 人，TT 幾乎都開到 2.25bb，讓對手能跟、能 3bet，也保留自己再推的機會。剩 152 人，TT 幾乎全部直接推。同一手 TT，剩 160 人時直接推比開到 2.25bb 少賺約 0.060 GTOW EV，剩 152 人時反而多賺約 0.023。這次改推，確實是兩種尺寸的 EV 高低對調了。',
      '再看 76s。原本推比棄牌多 0.069 GTOW EV，到了剩 152 人，推反而少約 0.004，連開到 2.25bb 或 limp 都非常接近棄牌。這時 76s 約 78% 棄牌，約兩成開到 2.25bb。它的困難在於連入池都不太賺。',
      '兩手牌剛好往相反方向移動。BB 拿 66 跟注，對上 76s，只有 7 比 6 大，對手還能靠順子或同花反超。換成 TT，66 多半得靠剩下兩張 6 追上。兩組對戰各模擬 25 萬次，66 對 76s 約有 60% equity，對 TT 只有 19%。少了 76s、多了 TT，都讓這手 66 更難跟注。',
    ],range:range('SB 開池和全下各留下哪些牌？',line(last,'SB'),edge,'76s')},
    {title:'BB 輸了還有 5bb，為什麼也開始少跟？',paragraphs:[
      '如果只看兩邊的風險溢價，SB 從 16.1% 增加到 19.7%，BB 卻從 9.4% 降到 6.5%。單看出局風險，確實是 SB 比較不想打光。',
      '但 BB 面對的全下已經從 48% 縮到 43%，還多了剛才的 TT。66 跟注原本比棄牌多 0.184 GTOW EV，後來卻少了 0.038。66 和 QJo 幾乎都改成棄牌，77 仍然全跟。整體跟注從 23.7% 降到 17.1%。即使自己比較承受得起輸掉這手牌，也要看原本領先的那些牌還有多少在對方範圍裡。',
    ],range:range('BB 面對 SB 直接推 10bb',line(last,'BB-SB-jam'),edge,'66')},
    {title:'TT 改推，BB 面對 2.25bb 卻更常遇到 QQ 以上',paragraphs:[
      'TT 離開了，這段範圍看起來應該變弱。數一下組合，QQ 以上幾乎一直都在，接近 18 組。整體開池卻從 162 組縮到不到 80 組。BB 現在看到 SB 開到 2.25bb，光 QQ 以上就占了兩成多。',
      '所以 BB 自己拿 TT，原本每次都會再加到 4.5bb，現在反而有 99% 平跟。QJo 更有意思，面對 10bb 全下已經完全不能跟，面對 2.25bb 卻還有約三分之二直接推。拿 QJo 推回去，還能讓小盲直接棄牌。跟注全下卻一定要攤牌。',
    ],range:range('BB 面對 SB 開到 2.25bb',line(last,'BB-SB'),edge,'TT')},
  ],
  rule:'對手跟注全下的頻率降低時，先看自己的全下範圍有沒有變強。要找出還適不適合加注，挑一手中對和一手同花連張，分別檢查它只是換了尺寸，還是連入池都開始虧。',
});

const buttons=['ai20-BTN','t11618-BTN'];
const blindSize=['BB 4bb','BB 16bb'];
const swap=lesson(unit,'bubble-button-swap',['bubble-button-five'],'ai20-BTN','9s8s',{
  title:'泡沫期 BTN 剩 12bb，什麼牌直接推，什麼牌開到 2bb 就好？',
  intro:'千人一般賽剩 152 人。兩桌都是 BTN 12bb、SB 14bb。第一桌 BB 只剩 4bb，第二桌 BB 有 16bb，4bb 在 CO，已經棄牌。BTN 拿到 98s，第一桌每次都推，第二桌每次都棄牌。可是第二桌的大盲，跟注頻率還不到第一桌的一半。',
  evidence:['as20-BTN','f7965-BTN'],
  sections:[
    {title:'小盲棄牌後，BTN 最多會輸 4bb 還是 12bb？',paragraphs:[
      '第一桌只要 SB 棄牌，BTN 就最多輸給 BB 4bb。就算 BB 跟注而且贏了，自己還有 8bb。第二桌 SB 棄牌以後，BB 仍然有能力讓 BTN 出局。原解裡 BTN 對 BB 的風險溢價從約 2.1% 拉高到 16.4%。',
      '看 BB 要花多少錢跟也很清楚。第一桌補 3bb 爭 9.5bb，第二桌補 11bb 爭 25.5bb。只看籌碼，打平要的 equity 從約 32% 變成 43%。第二桌 BB 得多補 8bb，光是跟注的價格就差了很多。',
      '第二桌 CO 雖然只剩 4bb，這手已經棄牌。BTN 一旦出局就比他更早離場。從 UTG 到 BB，第一桌依序是 50、18、22、24、16、12、14、4bb，第二桌是 24、18、22、50、4、12、14、16bb。UTG 和 HJ 也交換了碼量，第二桌還多了加到 11.9bb 的選項，不能把差異全算在 BB 身上。',
    ],range:range('SB 棄牌，BB 面對 BTN 直接推 12bb',['ai20-BB-jam','bub-11618-BTN-BB-R12'],blindSize,'55')},
    {title:'少跟的牌，剛好也是 98s 想遇到的牌',paragraphs:[
      'BB 4bb 時會跟約 22%，連 A5o、55 都跟。98s 對 55 有兩張高牌能反超，對 A5o 則中 8 或 9 都可能贏。換成 BB 16bb，兩手都棄牌，只剩約 10% 跟注。',
      '扣掉手上的 98s，照 BB 實際跟注的組合和頻率估計，98s 對第一段範圍有約 39.5% equity，對第二段只剩 34.9%。這只是 SB 棄牌以後的單挑估計，沒算前面玩家棄掉了哪些牌。',
      '回到 BTN 的 98s。第一桌開到 2bb 比棄牌多賺約 0.021 GTOW EV，推 12bb 多賺約 0.052。第二桌呢？推 12bb 比棄牌少約 0.064，就算只開到 2bb 也少了約 0.013。這次少推，連最小加注也不值得。',
    ],range:range('固定 BTN 12bb、SB 14bb，換大盲碼量',buttons,blindSize,'98s')},
    {title:'兩桌都還有一個能讓你出局的小盲',paragraphs:[
      '第一桌只有 SB 能讓 BTN 出局，為什麼 BTN 還要直接推？看看你開到 2bb 時，SB 拿 55、77 幾乎都會推回來，A5o 也有約 97% 會推。這些牌對 98s 都有機會直接拿下底池。',
      '現在由 BTN 先推，SB 拿 55、A5o 都棄牌，77 只跟約 2%。全下可以打掉小盲原本有能力再推的牌。接下來就算大盲跟得比較多，每次要跟他打光的也只有 4bb。',
      '第二桌連這個好處也變小了。SB 面對最小加注，整體棄牌從 64% 增加到 82%，拿 55 也只剩約四分之一會推。BTN 開到 2bb 本來就能讓更多牌棄牌，推 12bb 額外打掉的牌反而少了。',
    ],range:range('兩桌的 SB 都有 14bb，面對 BTN 兩種開池尺寸',['ai20-SB-open','ai20-SB-jam','br-t11618-BTN-R2','br-t11618-BTN-R12'],['BB 4bb · 開 2bb','BB 4bb · 推 12bb','BB 16bb · 開 2bb','BB 16bb · 推 12bb'],'77')},
    {title:'SB 比較容易棄牌，BB 卻更常抵抗最小加注',paragraphs:[
      '同樣是 SB 棄牌，這次 BTN 只開到 2bb。第一桌 BB 棄牌約 71%，第二桌卻只棄約 39%。剛才看到第二桌的 BB 比較少跟注全下，這裡方向完全相反。兩桌都只要補 1bb，第一桌跟了剩 2bb，第二桌還有 14bb。',
      '像 Q9o，第一桌每次都棄牌，第二桌幾乎每次都跟。55 則從每次都跟變成幾乎每次都加到 12bb，讓 BTN 面對全下。想用最小加注偷盲，得先想好遇到反擊怎麼辦。',
    ],range:range('SB 棄牌，BB 面對 BTN 開到 2bb',['ai20-BB-open','bub-11618-BTN-BB-R2'],blindSize,'Q9o')},
    {title:'K5s 開到 2bb，遇到反擊還能留下 10bb',paragraphs:[
      'BTN 拿 K5s，第一桌幾乎每次都推，第二桌約 89% 開到 2bb。這一桌 K5s 開到 2bb 只比棄牌多 0.0012 GTOW EV，接近打平。推 12bb 卻比棄牌少約 0.036。和 98s 不同，K5s 還有一個接近不虧的開池尺寸。',
      '看第二桌的 BB 加到 4.5bb 或 12bb，BTN 拿 K5s 幾乎都棄牌。原本只想偷盲，遇到反擊就保留 10bb。換成同樣開到 2bb 的 AA，面對 4.5bb 約一半跟、一半再推，面對 12bb 每次跟注。同樣開到 2bb 的牌裡還有 AA，BB 想靠 3bet 偷走底池，也可能遇到願意打光的強牌。',
      '把兩張桌子都換成 Chip EV，98s 反而是 BB 16bb 時才直接推，BB 4bb 時改成最小加注。拿同一手牌比較，才能看出出局風險會怎麼改變每個尺寸的價值。',
    ],range:range('第二桌，BTN 開到 2bb，SB 棄牌，BB 再加注',['br-t11618-BTN-R2-F-R4p5','br-t11618-BTN-R2-F-R12'],['BB 加到 4.5bb','BB 加到 12bb'],'K5s')},
    {title:'先記不同花 K 少了多少，再看同花 K 的例外',explains:['bubble-button-five'],paragraphs:[
      '把每一格入池的頻率換算成組合，KQ 往下數到 K2。BB 換成 16bb，不同花 K 從約 104 組降到 40 組，同花 K 從 44 組降到 27 組。口袋對原本 78 組，卻還有約 72 組能玩。真正的大調整在只有一張大牌、又沒有同花的那一區。',
      '同花 K 也有個例外。第二桌 K7s、K5s 大多最小加注，夾在中間的 K6s 幾乎都棄牌。BB 面對最小加注，Q5o、54o 常加到 4.5bb，Q6o、64o 卻很少用這個尺寸。手上的 5 能擋掉其中一部分。',
      '假設 SB 棄牌，扣掉手牌後重算 BB 的回應，BTN 拿 K5s 時，BB 稍微更常棄牌，和拿 K6s 時相差約 0.5%。兩手開池 EV 也只差約 0.0036 GTOW EV。這是邊界附近的小差異，不適合記成 K5s 永遠比 K6s 好開。',
    ],chart:evidence('bubble-button-swap',4,'BTN 12bb，兩桌各有多少組牌還能入池？',
      'AK 算在 Ax。每一手按實際入池頻率換算組合，沒有把 11.9bb 的牌漏掉。')},
  ],
  rule:'泡沫前偷盲，先找出哪一家跟了會讓你出局。想直接推，先看能打掉哪些原本會 3bet 的牌，再看被跟注時要冒幾個大盲的風險。這兩點都不利，先檢查開到 2bb、遇到反擊就棄牌還划不划算。這一桌的 K5s 勉強可以，98s 就不行。',
});

const cover=lesson(unit,'approach-short-btn',['core-bubble-wheel','bubble-steal'],'t11601-BTN','AsKd',{
  title:'BTN 20bb 蓋住兩個盲位，什麼牌最想讓 BB 再推？',
  intro:'千人一般賽，BTN 20bb，SB 10bb，BB 15bb。前面棄到你，只要加到 15bb 就能讓兩家都面對全下。從剩 160 人到 152 人，BTN 加到 15bb 的頻率從約 27% 增加到 36%。可是打 Chip EV 時幾乎每次都加到 15bb 的 AKo，在這兩個階段都只開到 2bb。為什麼？',
  evidence:['response-9524-tenth'],
  sections:[
    {title:'同樣有 A，先分開看大踢腳和小踢腳',paragraphs:[
      '打 Chip EV，AKo 和 A2s 幾乎每次都直接加到 15bb。進到剩 25%，AKo 已經有約四分之一開到 2bb。再到剩 18%，四次有三次開到 2bb。剩 16% 開始就都是最小加注。',
      'A2s 一次也沒有開到 2bb。剩 18% 時，約 63% 加到 15bb，另外約 37% 加到 14.9bb。兩手牌都擋住 AA、AK，光靠 A 的阻擋效應還解釋不了它們為什麼選不同尺寸。',
    ],comparison:handsTable('BTN 拿到 AKo 或 A2s，有多常只開到 2bb？',line(short,'BTN'),stages,['AKo','A2s'],'minraise',
      '14.9bb 離大盲的 15bb 只差 0.1bb，BTN 自己卻還有 5.1bb。這裡只統計開到 2bb 的部分。'),
      range:range('BTN 20bb，從 Chip EV 看到剩 152 人',line(short,'BTN'),stages,'AKo',1)},
    {title:'BTN 加到 15bb，BB 有哪些較弱的牌會棄？',paragraphs:[
      '剩 152 人，BTN 直接加到 15bb，SB 棄牌，BB 只跟約 11%。AJo、ATo 都會跟，KQo 跟約三分之二，KJo、K9s、A5s 則全部棄牌。拿著 AKo，這三手被你打掉的牌都有一張跟你一樣，另一張又比較小。',
      '開到 2bb 就不同了。KJo、K9s、A5s 幾乎都跟，AJo 則全推回來。你有機會在翻牌中 K 時向 KJo 拿價值，也可能在翻前就碰到被你壓制的 AJo 願意打光。AKo 可以接受兩種結果。',
    ],range:range('剩 152 人，SB 棄牌，BB 面對 BTN 兩種尺寸',['t11601-BB-BTN','t11601-BB-BTN-jam'],['2bb','15bb'],'KJo')},
    {title:'換成 A2s，還希望 BB 拿 A5s 跟注嗎？',paragraphs:[
      '同樣是讓 A5s 進來，現在變成你被壓制。BB 拿 AJo 再推，A2s 也得用更弱的踢腳決定要不要繼續。直接加到 15bb，至少能讓 KJo、K9s 這些面對 A high 有兩張活牌的組合放棄自己的 equity。',
      '把兩手牌分別對上 BB 整段再推範圍，AKo 估計有 63% equity，A2s 卻只有 38%。對上 BB 跟注全下的範圍，兩手都更低。A2s 加到 15bb 的好處，主要來自直接拿到盲注和前注，以及讓對手失去再推逼你棄牌的機會。',
    ],chart:evidence('core-bubble-wheel',2,'只有 BB 繼續時，BTN 對兩段範圍各有多少 equity？',
      '前兩列是 BTN 先開到 2bb，BB 再推。後兩列是 BTN 先加到 15bb，BB 跟注。單挑攤牌 equity 沒有把對手棄牌的收益算進去。')},
    {title:'用 66 到 99 找出兩種打法交會的位置',explains:['approach-short-btn'],paragraphs:[
      '同一桌剩 152 人，66 每次都加到 15bb，88 和 99 都開到 2bb。BB 面對 15bb 會棄掉 77，面對 2bb 卻幾乎都跟。拿 66 能打掉更大的口袋對，拿 88 就比較想讓這六組 77 留下。',
      '自己的 77 夾在中間，約 73% 最小加注。兩種打法的 EV 卻只差 0.00009 GTOW EV，加到 15bb 還稍微高一點。這種差距可能只是收斂誤差。實戰先分清楚 66 和 99 的方向，77 不需要硬背比例。',
    ],chart:evidence('approach-short-btn',5,'剩 152 人，直接加到 15bb 比最小加注多多少獎金 EV？',
      '正值偏向 15bb，負值偏向 2bb。各手都和自己的另一個尺寸比較。')},
    {title:'BB 願意拿 77 跟注全下時，BTN 拿 88 怎麼調整？',paragraphs:[
      '往回看剩 180 人。BTN 拿 88 約 47% 加到 14.9bb，約 53% 加到 15bb。SB 棄牌以後，BB 拿 77 面對 15bb 每次都跟，66 也會跟約 81%。換算下來，光這兩手比 88 小的對子就有約 10.9 組願意打光。',
      '那 14.9bb 呢？BB 的 66 有約 39% 跟到 14.9bb，另有約 45% 直接推 15bb。遇到 BB 再推，BTN 的 88 每次都補最後的 0.1bb。兩個尺寸都能向 66 拿價值，差別在於 BB 平跟 14.9bb 時還留了 0.1bb。',
      '同一桌到了剩 160 人和 152 人，BB 的 66 和 77 面對 15bb 都棄牌。BTN 開到 2bb，77 卻還是會跟。原本能向這兩手牌拿價值的 88，也都改成開到 2bb。',
      '不要假設每一對都會按照點數順序切換。剩 180 人，BTN 的 77 已經有 68% 最小加注，88 卻還沒有。要推廣到另一桌，先挑一手比自己小的對子，檢查它現在還會跟哪一個尺寸。',
    ],range:range('SB 棄牌，先看 BB 的 66，再換成 77',['br-t9524-BTN-R14.9-F','t9524-BB-BTN-jam','t11588-BB-BTN-jam','t11601-BB-BTN-jam'],
      ['180 人 · 14.9bb','180 人 · 15bb','160 人 · 15bb','152 人 · 15bb'],'66',1),
      chart:evidence('approach-short-btn',4,'BTN 加到 15bb，SB 棄牌，BB 的 77 有多常跟注？',
      '這裡固定的是 BB 手上的 77。上一張比較的是 BTN 手上的口袋對。',2)},
  ],
  rule:'能讓兩個盲位都面對全下時，先想想開到 2bb 能留下哪些被你壓制的牌，再問遇到 3bet jam 能不能跟。能從平跟和再推兩邊拿價值的牌，最有理由保留較小的開池尺寸。',
});

const reply=['bub-11618-BTN-BB-R11p9','bub-11618-BTN-BB-R12'];
const replies=['br-t11618-BTN-R11p9-R14-F','br-t11618-BTN-R11p9-R14-C','br-t11618-BTN-R11p9-F-R12'];

const tenth=lesson(unit,'bubble-button-tenth',['bubble-button-last-chip'],'t11618-BTN','As9d',{
  title:'12bb 加到 11.9bb，最後的 0.1bb 還有機會省下來嗎？',
  intro:'千人一般賽剩 152 人，CO 4bb 已經棄牌，BTN 12bb，SB 14bb，BB 16bb。BTN 拿 A9o，有約四成會加到 11.9bb，五成多直接全下。只差 0.1bb，難道是在等兩個盲位打光，好把最後一點籌碼留下來？',
  evidence:[...replies,'response-9524-tenth'],
  sections:[
    {title:'先把 11.9bb 和 12bb 分開看',paragraphs:[
      'BTN 約 10% 的牌開到 2bb，另有 6.9% 加到 11.9bb，10.3% 直接全下。AJo、TT、JTs 幾乎都只用後面這兩個尺寸。把 11.9bb 也算成一般開池，會以為這些牌常常在等對手 3bet。',
      '要知道最後 0.1bb 有什麼用，得先看 BB 能做什麼，再把牌局走回 BTN。只憑留下籌碼這個動作，還看不出來最後會不會棄牌。',
    ],range:range('BTN 12bb，哪些牌同時用 11.9bb 和 12bb？',['t11618-BTN'],['剩 15.2%'],'A9o')},
    {title:'BB 只跟 0.45%，另外 9.9% 的牌怎麼打？',paragraphs:[
      'SB 棄牌。BB 面對 12bb 時，跟注約 10.4%。改成 11.9bb，看起來只剩 0.45% 跟注。原因很簡單，BB 還能把最後 0.1bb 加回去。約 9.9% 的牌都用了這個選項。',
      '把平跟和再加注合併，兩種尺寸各有約 10.3%、10.4% 會繼續。比較哪個尺寸更容易偷盲成功，直接看 BB 的棄牌率就清楚了。',
    ],range:range('SB 棄牌，BB 16bb 最多和 BTN 打 12bb',reply,['11.9bb','12bb'],'A8s')},
    {title:'兩個盲位真的打光了，BTN 還會棄嗎？',explains:['bubble-button-last-chip'],paragraphs:[
      'SB 推 14bb，BB 跟。眼前已經有 40.9bb，BTN 卻贏不到全部。跟完 0.1bb，主池是三家各 12bb 加 1bb 前注，共 37bb。兩個盲位多出的 4bb 在邊池。只算籌碼，補這一點需要分到主池約 0.27% 就能打平。',
      '即使現在棄牌有機會看見 SB 出局，自己也只剩 0.1bb，還不夠付下一手的 0.125bb 前注。真正把獎金算進去，A9o 跟注比棄牌多約 2.65 GTOW EV，KQo 則多約 3.27。兩手都跟，整段範圍也都跟。',
      '換成只剩一個對手，BB 或 SB 單獨推回來，BTN 還是全部跟注。至少在這幾條路上，11.9bb 沒有替開池的人保留實際能用的棄牌機會。',
    ],comparison:actionsTable('BTN 加到 11.9bb，再次輪到自己，還有多少牌願意跟？',replies,
      ['SB 推，BB 棄','SB 推，BB 跟','SB 棄，BB 推'],[['跟注','call'],['棄牌','fold']],
      '分母是已經加到 11.9bb、再碰到對應行動的那段範圍。',1)},
    {title:'BB 防守總量接近，KQs 和 A8s 卻往不同方向調整',paragraphs:[
      'BB 拿 KQs，面對 11.9bb 約 97% 繼續，面對 12bb 約 90% 跟。扣掉手上的 KQs 後，它對前一段範圍估計有 51.2% equity，對後一段約 49.9%。有些牌兩邊都出現，出現的比重卻不同。',
      'A8s 就沒這麼好解釋了。它對 11.9bb 的估計 equity 一樣略高，防守頻率反而更低，兩邊相差約 20%。這裡只估了單挑攤牌，邊界的混合頻率也可能受收斂誤差影響。拿這一格推論對方留下 0.1bb 一定有特別用意，證據還不夠。',
    ],comparison:handsTable('BB 面對兩種尺寸，跟注和再加注合計',reply,['11.9bb','12bb'],['KQs','A8s'],'play',
      '同一手牌橫著比。11.9bb 這一欄包含了 BB 加到 12bb 的部分。')},
    {title:'換成 20bb 對 15bb，試一次相同的判斷',paragraphs:[
      '另一桌剩 180 人，BTN 20bb、SB 10bb、BB 15bb。BTN 加到 14.9bb，SB 棄牌，BB 跟注與加到 15bb 合計約 12.7%。BTN 一開始就加到 15bb，BB 也跟約 12.7%。',
      '這次即使打光有效籌碼，BTN 輸了還有 5bb。BB 加回來時，BTN 都補完最後的 0.1bb。A2o 跟注也比棄牌多約 3.62 GTOW EV。兩桌 BTN 輸掉的結果不同，面對對手再推，卻都會跟完剩下的 0.1bb。',
    ],range:range('剩 18%，SB 棄牌，BB 15bb 面對 BTN 20bb',['br-t9524-BTN-R14.9-F','t9524-BB-BTN-jam'],['14.9bb','15bb'],'A2o')},
  ],
  rule:'看到只留 0.1bb 的尺寸，先把對方的跟注和再加注合計，再查最後輪回來會不會棄牌。估計偷盲成功率時，可以把這兩桌接近全下的尺寸一起看。要分析個別手牌，仍然要分開看兩段範圍。',
});

export const shortChoices=[small,swap,cover,tenth];
