import {evidence,lesson,range} from './comparison.js';

const unit='core-icm-squeeze';
const before=['fu-11601-UTG+1-BB','fu-11601-LJ-BB','fu-11601-HJ-BB'];
const early=lesson(unit,'third-early-wheel',['third-early-king','third-early-queen','bubble-seven-short','third-eighteen-isolate','third-eighteen-queen','third-stage-kicker','field-cold-eights'],before[0],'AsQd',{
  title:'SB 推 10bb，BB 剩 15bb，怎麼從開池位置推回自己的全下範圍？',
  intro:'UTG 45bb，UTG+1 有 50bb，LJ 35bb，HJ 25bb，CO 40bb，BTN 20bb。任一家開到 2bb，SB 推 10bb，BB 剩 15bb。BB 拿 ATo，面對 UTG 開池可能一次都不推，換 BTN 卻每次推。先分開看兩個對手，再回到原本的開池者，確認 BB 棄牌後哪些牌真的願意跟。',
  evidence:['cold-9524-CO-back','cold-11601-CO-back','fu-11601-HJ-back'],
  sections:[
    {title:'開池越後面，SB 可以推得比較寬',paragraphs:[
      '千人賽剩 180 人。UTG 開池，BB 拿 ATo 對 SB 的估計單挑勝率約 41%。換 CO 開池提高到約 50%，BTN 開池則有約 54%。固定 SB 先推，BB 願意再推到 15bb 的比例依序是 0%、約 29% 和 100%。',
      'BB 再推 15bb，除了和 SB 攤牌，還有機會讓原開池者棄牌。BTN 開池的牌通常更寬，跟輸 15bb 卻只剩 5bb。這時 ATo 有機會壓制 SB 的弱 A，又能把另一家打掉。對 UTG 開池，SB 的 A9o 每次都棄。換成 CO 開，SB 拿 A9o 每次推。這就是 ATo 多出來的一批有利對局。',
    ],range:range('剩 180 人，SB 推到 10bb，BB 還能再推哪些 A？',['cold-9524-UTG-BB','cold-9524-CO-BB','cold-9524-BTN-BB'],['UTG 開','CO 開','BTN 開'],'ATo')},
    {title:'接近泡沫，最晚的位置未必開得最寬',explains:['field-cold-eights'],paragraphs:[
      '剩 152 人，UTG+1 的 50bb 蓋住全桌，開池約 35%。HJ 25bb，後面還有 CO 40bb，開池只有約 29%。SB 推 10bb，BB 拿 AQo 面對 UTG+1 約 83% 再推，面對 HJ 卻只剩約 12%。',
      '實際比較 AQo 推和棄，對 UTG+1、LJ、HJ 三個位置都只差不到 0.003 GTOW EV，精確比例很容易受收斂誤差影響。先記住更穩定的邊界，這三家開池，BB 拿 TT 每次都推，99 每次都棄。',
      '換個獎金階段，連這條分界也會移動。剩 180 人，UTG+1 或 LJ 開，BB 拿 88 都推。剩 160 人，對 SB 單挑仍有約 51% 勝率，對 UTG+1 卻已經不能再推。因為眼前的 10bb 還有原開池者能跟，自己可能賠掉整個 15bb。',
    ],range:range('剩 152 人，固定 BB 拿 AQo，換三個開池位置',before,['UTG+1','LJ','HJ'],'AQo')},
    {title:'BB 棄牌後，原開池者反而要多留意同花小 A',paragraphs:[
      '換 UTG+1 先開池，SB 推 10bb，BB 棄牌。從剩 250 人到 152 人，UTG+1 整體跟注從約 68% 降到 39%。A9o 原本約 77% 跟，後來每次都棄。A5s 卻從約 21% 跟變成每次跟。',
      '如果遇到 AT 到 AK，A9o 估計只有約 26% 勝率，A5s 卻保留約 32%。兩手的踢腳平常都落後，A5s 還能做最大同花和小順。再看口袋對，A7s 對 66 還有兩張高牌，A6s 的 6 卻被壓制。這桌剩 152 人，UTG+1 拿 A7s 幾乎每次跟，A6s 每次棄，A5s 又每次跟。把弱 A 一路從大排到小，會漏掉這個例外。',
    ],range:range('BB 已棄牌，UTG+1 只需要再補 8bb',['fu-9572-UTG+1-back','fu-11601-UTG+1-back'],['剩 250 人','剩 152 人'],'A5s')},
    {title:'換 CO 拿 QJo，開到 2bb 的組合變少了嗎？',paragraphs:[
      '剩 250 人和 180 人，CO 的 QJo 都是十二組開到 2bb。剩 160 人，卻只有 43% 會開到 2bb，另外 57% 直接加到身後最大的 20bb。這些組合不會再面對 SB 推回 10bb。',
      '剩 152 人，QJo 更有約 99.7% 直接開到 20bb。開池方式一改，後面能觀察到的 QJo 自然變少。',
    ],range:range('CO 40bb，先看 QJo 開到 2bb 或 20bb',['t9572-CO','t9524-CO','t11588-CO','t11601-CO'],['250 人','180 人','160 人','152 人'],'QJo')},
    {title:'換成 CO，跟注率下降，不代表每一手都少跟',paragraphs:[
      'CO 面對 10bb，跟輸還有 30bb。整體跟注率從剩 250 人約 69% 降到剩 152 人約 31%。QJo 則從剩 250 人幾乎不跟，到剩 180 人約 48% 跟，也就是約 5.7 組。兩次都開 2bb，最先變的其實是跟注頻率。',
      '剩 160 人，QJo 遇到 10bb 每次跟，跟到底的組合卻略減到約 5.2 組。這次才是因為開到 2bb 的牌變少了。實戰要判斷對手會不會跟，得先知道他是拿哪些牌開了這個尺寸。',
      '回到剩 152 人，HJ 的 KJs 面對 10bb 幾乎每次棄，UTG+1 的 KJs 每次跟。兩個位置都是補 8bb，輸了卻一個剩 15bb、一個剩 40bb。一開始看到 AQo 的差別，也就更容易理解。',
    ],range:range('只計入先開到 2bb，再遇到 SB 推 10bb 的 QJo',['cold-9572-CO-back','cold-9524-CO-back','cold-11588-CO-back'],['250 人','180 人','160 人'],'QJo'),
      chart:evidence('third-eighteen-queen',1,'CO 拿 QJo，先開到 2bb 再跟注 10bb 的加權組合',
      '把第一步開池和第二步跟注都算進去，才知道實際有多少組會看到攤牌。',1)},
    {title:'SB 差 0.1bb 才全下，還能算在一起嗎？',paragraphs:[
      '剩 160 人，HJ 開到 2bb，SB 加到 9.9bb。BB 棄牌後，HJ 的 KJs 約 94% 會再加到 10bb，讓 SB 決定最後 0.1bb 要不要跟。另有約 5% 只平跟，兩個選擇的 GTOW EV 只差約 0.00003。',
      'SB 如果一開始就推 10bb，HJ 的 KJs 幾乎每次跟。兩種打法通常都願意打光，但拿來統計時，前者有再加注的選項，後者只剩跟或棄。把它們混在一起，會錯看 HJ 對全下的跟注率。',
    ],range:range('剩 160 人，HJ 拿 KJs 面對 SB 兩個相近的尺寸',['fu-11588-HJ-R9.9-back','fu-11588-HJ-back'],['SB 加到 9.9bb','SB 推 10bb'],'KJs')},
  ],
  rule:'有人開池、短碼再推，先看短碼對不同位置會多推哪些牌，再看開池者有多少牌還能跟你打光。越接近泡沫，位置只告訴你後面還有幾家，還得用碼量判斷誰真的開得寬。',
});

const short=lesson(unit,'field-cold-short-jack',['field-cold-short-king','field-cold-short-return'],'reprice-11588-SB-BB','JsJd',{
  title:'CO 開池、BTN 3bet，SB 一推，BB 的 JJ 為什麼要棄牌？',
  intro:'千人賽剩 160 人。CO 40bb 開到 2bb，BTN 20bb 加到 4.5bb。SB 10bb，BB 15bb。SB 棄牌，BB 的 TT、JJ 都願意直接推。SB 改成全下，BB 反而要把 TT 和 JJ 都棄掉。底池多了 9.5bb，怎麼連 JJ 都不想打了？',
  sections:[
    {title:'先看 SB 10bb 到底願意推什麼',paragraphs:[
      'CO 和 BTN 都可以淘汰 SB，後面還有 BB。剩 250 人，SB 還有約 7% 推，拿 88、99、AJo 幾乎都願意打光。剩 160 人，整體推牌只剩約 5%，這三手都改成棄牌。TT 也只剩約六成推，JJ 才是每次都推。',
      '只看 BTN 的 3bet，KQs 估計有約 42% 勝率，AJo 約 49%，TT 約 51%。但 BB、CO、BTN 都有機會跟，三家都棄牌才能直接拿下底池。KQs 在這兩個階段都沒有靠同花潛力擠進全下範圍。',
    ],range:range('CO、BTN 都已加注，SB 10bb 的冷 4b 全下',['fu-9572-cold-SB','fu-11588-cold-SB'],['剩 250 人','剩 160 人'],'99')},
    {title:'SB 已經全下，BB 還能打掉誰？',paragraphs:[
      'SB 棄牌，BB 推 15bb，CO 和 BTN 有可能都放棄。直接贏下底池，BB 不用冒攤牌出局的風險。SB 已經推了，BB 就算把兩個深碼打掉，仍然要跟 SB 攤牌。',
      '剩 160 人，SB 推的牌已經少了 88、99 和 AJo，JJ 少了很多原本占優勢的對局。BB 仍然有機會讓 CO 和 BTN 棄牌，這時多推的 5bb 會退回。但是只要其中一家跟進來，BB 連最後的 5bb 都可能輸掉。',
    ],range:range('固定剩 160 人，BB 看見 SB 棄牌或全下',['fu-11588-cold-BB','reprice-11588-SB-BB'],['SB 棄牌','SB 推 10bb'],'JJ')},
    {title:'從 JJ 再往上，哪一手開始能繼續？',paragraphs:[
      'BB 的 JJ 在 SB 棄牌時，推比棄多約 0.59 GTOW EV。SB 推了以後，BB 再推卻少約 0.57。換成 QQ，兩邊都能推。AKo 在 SB 已全下時也還有約 0.17 的優勢。',
      'AKo 擋住部分 AA、KK，也能壓制 AQ。QQ 多壓住 JJ。TT 和 JJ 在面對第三個強範圍時，最怕的是原本會跟自己打光的弱牌已經棄掉，留下很多更大的口袋對。這也是看到一手很強的牌，仍然要先翻回上一個位置看一次的原因。',
    ],chart:evidence('field-cold-short-jack',1,'BB 推到 15bb 比棄牌多多少獎金 EV？',
      '單位為 GTOW EV。原開池者和 BTN 都還能行動。先比較同一手 JJ，再往上找 QQ。')},
    {title:'如果是 CO 拿 JJ，現在要跟嗎？',explains:['field-cold-short-jack'],paragraphs:[
      'SB 推 10bb，BB 棄牌，CO 的 JJ 約 93% 只補 8bb，另外約 7% 加到 20bb。換成 SB 棄牌、BB 推 15bb，CO 的 JJ 反而約 81% 加到 20bb。後一種情況加注和平跟只差約 0.001 GTOW EV。',
      'CO 有 40bb，就算跟 BTN 打光也還有 20bb。SB 推 10bb，CO 跟到 10bb，BTN 若也跟注，三人翻牌底池有 32bb，CO 和 BTN 還能再打 10bb。換了位置，JJ 可以承擔的風險和後續選項都變了。',
    ],range:range('CO 40bb 拿 JJ，後面還有 BTN 20bb',['reprice-11588-SB-CO','reprice-11588-BB-CO'],['SB 推 10bb','BB 推 15bb'],'JJ')},
    {title:'最後換 BTN，面對 10bb 和 15bb 只差 5bb 嗎？',paragraphs:[
      '只有 SB 推，BB、CO 都棄，BTN 補 5.5bb 爭 24bb。換成 SB 棄牌、BB 推，CO 棄牌，BTN 要補 10.5bb 爭 33.5bb。籌碼門檻從約 23% 提高到約 31%。輸了留下的籌碼也從 10bb 減到 5bb。',
      'AJo 面對 SB 幾乎每次跟，A5s 和 99 也都跟。面對 BB 這三手全部棄牌，TT 才幾乎每次跟。但別把 99 記成經常先加到 4.5bb 再跟注。回到 CO 開池那一步，BTN 拿 99 有約 96% 直接推，只有約 1.7% 加到 4.5bb。上面討論的，正是那一小部分。',
    ],range:range('其他人已經棄牌，BTN 面對不同盲位的全下',['reprice-11588-SB-BTN','reprice-11588-BB-BTN'],['SB 推 10bb','BB 推 15bb'],'AJo')},
  ],
  rule:'前面兩家加注，後面短碼再推，先問是否還有機會直接贏下底池。只要已經有人全下，就另外看這個人會推的範圍，再算其餘玩家跟進來時，自己還要冒多少風險。',
});

const pair=['fu-10237-cold-SB','fu-10237-cold-BB'];
const big=lesson(unit,'field-cold-even-ten',['@field-cold-even-queen','@field-cold-cover-four'],pair[0],'TsTd',{
  title:'CO 開、BTN 3bet，為什麼 SB 棄掉 TT，BB 卻很常推？',
  intro:'全桌 30bb，千人賽剩 180 人。CO 開到 2bb，BTN 加到 5bb。輪到 SB，99 有六成直接推，TT 卻幾乎每次棄牌。換成 SB 棄牌、BB 決定，TT 又有八成推。要解釋這個斷點，先找出 BTN 準備 3bet 後棄牌的組合。',
  sections:[
    {title:'剩 250 人，兩個盲位都比較想推 TT',paragraphs:[
      '先往前一個階段。BTN 加到 5.5bb，SB 拿 99 約 36% 推，TT 約 78% 推。BB 拿這兩手則約 41%、97% 推。兩個位置的 AQo 有一部分只加到 11bb，KQs 卻幾乎每次推到 30bb。',
      '換到剩 180 人，BTN 改成 5bb，SB 的 99 約 60% 推，TT 幾乎不推。先核對 TT 有沒有改成 10bb。這一次 SB 的 TT 幾乎每次棄牌，推比棄少約 0.086 GTOW EV。BB 同樣面對開池和 3bet，卻有約 83% 直接推，推比棄多約 0.018。',
    ],range:range('剩 180 人，CO 和 BTN 已經加注，兩盲各自怎麼做？',pair,['SB 先決定','SB 棄後的 BB'],'TT')},
    {title:'TT 擋掉了約六組原本可以打掉的 ATo',explains:['field-cold-ten-return'],paragraphs:[
      '只拿 BTN 的 3bet 範圍來算，TT 約有 56% 勝率，比 99 的約 54% 還高。可是拿 99，BTN 有約 11.5 組 ATo 加到 5bb。拿 TT，ATo 只剩約 5.8 組。這些牌遇到盲位直接推，幾乎每次棄牌。',
      '拿 TT 把對手的詐唬擋掉，平均遇到強牌的機會就可能提高。這只是其中一個因素，SB 後面還有一個 BB，BB 則已經知道 SB 棄牌。兩個位置遇到 CO 和 BTN 的回應也不一樣，不能只靠阻擋效應解釋全部差異。',
      'SB 拿 99 推和棄只差約 0.0005 GTOW EV，精確的混合比例可能受收斂誤差影響。再看 AQo，SB 同樣很少推，卻有約 83% 加到 10bb。推比棄少約 0.045，加到 10bb 反而比棄多約 0.009。很少推，還要分清楚是棄牌還是改用較小的尺寸。',
    ],chart:evidence('field-cold-even-ten',3,'固定盲位拿 99 或 TT，BTN 還有幾組 ATo 會先 3bet？',
      '扣掉兩張 T，ATo 從十二種組合剩六種。再乘上各階段 BTN 實際 3bet 的頻率。')},
    {title:'回到 BTN，自己拿 TT 時又怎麼選？',paragraphs:[
      '盲位推到 30bb，其他人都棄牌，BTN 補 25bb。SB 推，BTN 的 TT 幾乎都棄，JJ 約 99% 跟，AQs 也都棄。換 BB 推，TT 約 46% 跟，JJ 每次跟，AQs 約 58% 跟。',
      'SB 推，BTN 補 25bb 爭 64bb。BB 推，BTN 同樣補 25bb，卻只能爭 63.5bb。價格還稍微差一點，TT 卻更願意跟。回頭看前一張圖，SB 只有約 4.1% 直接推，BB 卻有約 5.9%。遇到的範圍也得跟著換。',
    ],range:range('剩 180 人，BTN 已加到 5bb，輪回自己決定',['reprice-10237-SB-BTN','reprice-10237-BB-BTN'],['SB 推','BB 推'],'TT')},
    {title:'換非對稱碼量，先檢查弱 A 和中對的分工',paragraphs:[
      '剩 160 人，CO 24bb，BTN 32bb，SB 36bb，BB 34bb。BTN 加到 4.5bb。SB 的 A4s 約 95% 加到 9bb，BB 卻約 92% 直接推。SB 還可能遇到 BB 再推，BB 已經知道 SB 棄牌。如果 BB 加到 32bb，只有 CO 跟，多出的 8bb 會退回。BB 輸了還有 10bb，只有 BTN 能讓他輸到剩 2bb。',
      '再比較 88 和 99。兩個盲位拿 88 都比 99 更常直接推。可是 SB 的 88 推比棄只差約 0.003 GTOW EV，BB 也很接近。這樣的混合比例很容易受收斂誤差影響。先抓住兩個盲位都能對 CO 和 BTN 施壓的條件，再看手上的對子會擋掉哪些原本能讓對手棄牌的組合。',
    ],range:range('非對稱碼量，SB 和 BB 面對 BTN 的 4.5bb',['fu-11623-cold-SB','fu-11623-cold-BB'],['SB 36bb','BB 34bb'],'A4s')},
  ],
  rule:'冷 4b 前，不只算自己對 3bet 範圍有多少勝率。把對手會 3bet 再棄的牌列出來，檢查手裡的口袋對有沒有擋掉一大批詐唬。再換到後面沒有其他盲位的情況，重新找一次推牌邊界。',
});


const middle=lesson(unit,'third-early-double',['third-early-sixes','third-early-ten','@field-cold-ace-jack','@field-cold-cover-king'],'fu-11564-LJ-BB','KsQs',{
  title:'LJ 開池、SB 3bet，BB 和 LJ 都拿 KQs，為什麼一個要棄、一個能跟？',
  intro:'千人賽，全桌 30bb。LJ 開到 2bb，SB 加到 7bb，BB 還沒行動。剩 160 人，BB 拿 KQs 約 97% 推。如果 BB 棄牌，換 LJ 拿 KQs，也約 99% 推。剩 152 人，兩家都只剩約 5% 推，這次 BB 大多棄牌，LJ 卻大多跟注。',
  evidence:['fu-11623-LJ-back','fu-11617-LJ-back'],
  sections:[
    {title:'同樣面對 7bb，誰能保證看到翻牌？',paragraphs:[
      'BB 已經放了 1bb，還要過原本開到 2bb 的 LJ。這份解裡，BB 可以棄牌、加到 14bb 或直接推，沒有平跟。換到 LJ，BB 已棄牌，LJ 補 5bb 就能在有位置的情況下看翻牌，還有 23bb 可以打。',
      '剩 152 人，BB 的 KQs 約 95% 棄牌，LJ 的 KQs 約 96% 平跟。兩邊同樣很少全下，一邊放棄整手牌，另一邊卻幾乎每次繼續。換成 LJ 拿 KQo，卻也有約 99% 棄牌。它跟 KQs 擋到的 KK 和 QQ 一樣多，但少了兩張底牌一起做成同花的機會。平跟比棄牌少約 0.015 GTOW EV，直接推更少約 0.10。',
    ],range:range('SB 加到 7bb，換 BB 或 LJ 拿 KQs',['fu-11594-LJ-BB','fu-11594-LJ-back','fu-11564-LJ-BB','fu-11564-LJ-back'],['160 人 BB','160 人 LJ','152 人 BB','152 人 LJ'],'KQs')},
    {title:'先固定 BB，換開池者的位置',paragraphs:[
      '全桌 30bb 剩 250 人，SB 加到 6.5bb。UTG+1 開池，BB 的 AJs 幾乎全棄，KQs 約 46% 推。換 HJ 開池，AJs 約 84% 推，KQs 幾乎每次推。只看對 SB 的勝率，AJs 兩邊都比 KQs 高，卻不能解釋為什麼對前位反而很少動手。',
      'BB 面對的是兩個人。AJs 擋住強 A，也可能擋掉原本會棄牌的弱 A。KQs 同時擋住 KK、QQ、AK、AQ。當兩家的繼續範圍都偏向這批大牌，K 和 Q 才能同時發揮作用。',
    ],range:range('BB 30bb，面對不同開池位置和同一個 6.5bb',['fu-9648-UTG+1-BB','fu-9648-LJ-BB','fu-9648-HJ-BB'],['UTG+1 開','LJ 開','HJ 開'],'AJs')},
    {title:'同一個原則也能解釋，為什麼 66 偶爾比 JJ 更想推',paragraphs:[
      '換非對稱碼量。LJ 28bb，SB 36bb 加到 7bb，BB 34bb。剩 152 人，66 約八成推，JJ 卻不直接推。扣掉 66，SB 加注的 KJo 和 QJo 還有約 14.4 組。扣掉 JJ，這兩手只剩約 7.2 組。這兩手遇到 LJ 推回 28bb 都會棄牌。換成 BB 推 34bb，還得重新看兩家的回應，不能把對 LJ 的棄牌率照搬過來。拿 JJ 同時也把對手的 JJ 從六組減成一組，擋住詐唬只是其中一個考量。',
      '全桌 30bb、剩 160 人也有類似例子。HJ 開池、SB 加到 7bb，BB 拿 TT 約 94% 推，JJ 幾乎不直接推，卻有約三分之二加到 14bb。JJ 加到 14bb 比棄牌多約 0.026 GTOW EV。可是 TT 加到 14bb 卻比直接推少約 0.23。都是大對子，兩手的加注尺寸不適合一起記。',
    ],range:range('兩個獎金階段，BB 面對 SB 加到 7bb，分別找 66、TT、JJ',['fu-11617-LJ-BB','fu-11594-HJ-BB'],['LJ 28bb 開','HJ 30bb 開'],'JJ')},
    {title:'最後才把蓋碼和阻擋牌放回來',explains:['third-early-ten'],paragraphs:[
      '剩 180 人，BB 34bb 對 UTG 22bb 的風險溢價約 6.9%，對 HJ 38bb 卻約 12.7%。看起來對 UTG 比較安全，但 UTG 先開、SB 再加到 5bb，BB 的 KQs 只有約 3% 推。換 HJ 開池、SB 到 7bb，KQs 卻每次推。',
      '同一桌 UTG+1 開池，SB 加到 5bb，BB 拿 A3s 約 71% 再加到 10bb。A4s 只約 9%，A5s 約 1%。三手遇到至少一家有 QQ 以上或 AK 的機會都約 36%，這個差異不能只用擋住 AA 解釋。',
      '回到 LJ 28bb 被 SB 36bb 蓋住的那一桌。剩 152 人，ATs 對 SB 整段 7bb 約有 54% 勝率，卻有約 83% 棄牌。LJ 對 SB 的風險溢價約 14%，真正願意跟注全下的牌也比原本的加注範圍強。單挑勝率只能用來檢查其中一步。',
    ],range:range('BB 34bb，原開池者可以是短碼，也可以是蓋住自己的大碼',['cold-10246-UTG-BB','fu-10246-UTG+1-BB','fu-10246-HJ-BB'],['UTG 開','UTG+1 開','HJ 開'],'KQs')},
  ],
  rule:'第一步先看誰還能再加注，第二步才看對手誰蓋住誰。原開池者能用位置跟注，BB 卻還要處理兩家回應。拿阻擋牌選再加注時，連同會被自己擋掉的詐唬一起數。',
});

const jam=lesson(unit,'field-cold-nines',['@field-cold-nines'],'cold-10237-BTN-jam-BB','8s8d',{
  title:'BTN 開、SB 全下，BB 拿 88 對 SB 已經有六成勝率，還少算哪一家？',
  intro:'千人賽剩 180 人，全桌 30bb。BTN 開到 2bb，SB 直接推，BB 拿 88。只看 SB 的全下範圍，估計有六成勝率。現在補 29bb，BTN 棄牌就能爭 63bb，怎麼還是幾乎每次棄牌？',
  sections:[
    {title:'先只算 BB 對 SB，有多少攤牌勝率？',paragraphs:[
      'SB 約有 7.4% 的牌直接推，接近九十八組。BB 拿 88、99、AJs、AQo，對 SB 分別約有 60%、62%、57%、60% 勝率。這裡還沒用 BTN 的行動篩過可能的底牌。如果 BB 跟、BTN 棄牌，BB 就是補 29bb 爭 63bb，只算籌碼約 46% 就夠。',
      '實際選擇卻很清楚。88、AJs 幾乎每次棄牌，99、AQo 幾乎每次跟。88 和 AQo 對 SB 的單挑勝率差不多，但是 AQo 能擋住 BTN 可能繼續的 AA、QQ、AK。這是其中一個差別。把其他因素也算進去，88 跟注比棄牌少約 0.20 GTOW EV，AQo 跟注多約 0.58。',
    ],range:range('剩 180 人，BB 面對 SB 直接全下，BTN 還沒回應',['cold-10237-BTN-jam-BB','cold-10246-BTN-jam-BB'],['全桌 30bb','BB 34bb'],'88')},
    {title:'原開池者一跟，BB 就得同時打贏兩家',paragraphs:[
      '全桌 30bb，BTN 也跟，三人底池有 91bb。這時沒有邊池，只要 SB 或 BTN 獨贏，BB 就出局。要算 BB 在這種情況下的勝率，得知道 BTN 看過 SB 推、BB 跟，還願意把最後 28bb 放進去的範圍。手上的 BTN 回應圖只涵蓋 BB 棄牌的情況，不能用它估計三人的勝率。',
      '再換一張桌子，BTN 32bb、SB 36bb、BB 34bb。SB 推到 34bb 的牌只有約五十一組，接近前一桌的一半。如果 BTN 棄牌，BB 補 33bb 爭 71bb，籌碼門檻約 46.5%。兩桌單挑的價格很接近，BB 也都只跟約 5.1%。但是 BTN 如果也跟，後一桌的兩個盲位還會多出一個邊池。',
    ],chart:evidence('field-cold-nines',3,'BB 拿這四手牌，兩桌實際跟注全下的頻率',
      '分母是已經面對全下時，各手牌自己的組合。第一桌三家都 30bb，另一桌兩盲分別有 36bb、34bb。')},
    {title:'如果 BB 棄牌，換 BTN 拿 AJs 呢？',paragraphs:[
      '全桌 30bb，BTN 補 28bb 爭 62bb。AJs 每次都跟，跟注比棄牌多約 0.35 GTOW EV。同樣面對這段全下，BB 的 AJs 卻幾乎每次棄。BTN 確定只要贏過 SB，還能少補 1bb。',
      '換 BTN 32bb 面對 SB 的 34bb，BB 已棄牌。BTN 補 30bb 爭 66bb，AJs 只有約 22% 跟。這裡跟注的 GTOW EV 反而高約 0.06，頻率可能受收斂誤差影響。不要把每一次少跟都當成跟注已經虧損。',
    ],range:range('BB 棄牌後，BTN 的 AJs 只需要和 SB 單挑',['cold-10237-BTN-jam-back','cold-10246-BTN-jam-back'],['全桌 30bb','BTN 32bb'],'AJs')},
    {title:'開池者變成 CO，連 AQo 都不一定跟得了',paragraphs:[
      '剩 160 人，全桌 30bb。CO 開池，SB 約有 32 組直接推，BB 的 AQo 幾乎都棄，TT 約四分之三跟，QQ 和 AKo 每次跟。換到剩 152 人，SB 面對 CO 直接推只剩約 0.01 組。',
      '這時 BB 的 88 面對全下約 19% 跟，99 約 23% 跟，兩手的跟注 EV 卻都高於棄牌約 0.14。這條路幾乎不會發生，頻率和 EV 很可能受收斂誤差影響，不適合拿來當實戰的跟注標準。',
    ],range:range('CO 開池，兩個階段 BB 都能查到面對 30bb 的回應',['cold-11594-CO-jam-BB','cold-11564-CO-jam-BB'],['剩 160 人','剩 152 人'],'AQo')},
    {title:'剩 152 人，SB 最常用的加注是 7bb',paragraphs:[
      '面對 CO 開池，SB 有約 10% 加到 7bb，直接推只有 0.0008%。回到比較常遇到的 7bb，BB 拿 AQo 約 54% 加到 14bb，13% 直接推，另外約三分之一棄牌。',
      '原本面對全下只能跟或棄，現在 BB 可以用 A 和 Q 的阻擋效應再加注，讓兩家都有機會棄牌。加到 14bb 比棄牌只多約 0.006 GTOW EV。先確認還能不能加注，比記住某個低頻分支的棄牌率重要。',
    ],range:range('同桌 CO 開池，對照 SB 最常用的加注與 BB 的 AQo',['cold-11564-CO-SB','cold-11564-CO-BB','cold-11564-CO-jam-BB'],['SB 先決定','BB 面對 7bb','BB 面對 30bb'],'AQo')},
    {title:'有邊池的時候，要重新列一次結果',explains:['field-cold-side-pot'],paragraphs:[
      '非對稱碼量那一桌，如果 UTG 22bb 開、SB 推到 34bb、BB 跟注，UTG 最後也跟，主池 67bb，兩盲還能爭 24bb 的邊池。BB 只輸給 UTG，手上仍然有 24bb。換 BTN 32bb 開池並跟到底，主池 97bb，邊池卻只有 4bb。如果 BTN 贏了主池，BB 仍然能靠贏過 SB 拿回這 4bb。',
      '在剩 250 人的解裡，SB 對這兩個位置直接推都不到 0.03 組。這裡最適合學的是怎麼分清楚哪一部分能由 BB 單獨向 SB 爭取。換到實際常出現的全下，再把當時的範圍代進來。',
    ],chart:evidence('field-cold-side-pot',1,'非對稱碼量，SB 在這三個場景直接加到 34bb 的組合數',
      '數字都不到一組。用來核對這條線出現的機會，不能拿一手罕見的混合決定整個位置的打法。')},
  ],
  rule:'BB 夾在開池和全下中間，先分開原開池者棄牌與跟到底兩種結果。短碼跟進來時可能有邊池，三家同碼量就得贏過兩家。最後還要確認對手真的常用這個尺寸推。',
});

export const thirdPlayer=[early,short,big,middle,jam];
