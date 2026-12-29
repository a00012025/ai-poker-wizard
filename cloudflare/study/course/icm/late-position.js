import {actionsTable,evidence,handsTable,lesson,range,replyCounts,stages} from './comparison.js';

const unit='core-icm-open';
const small=['cold-11564-UTG-SB','od-11564-HJ-SB','cold-11564-CO-SB','cold-11564-BTN-SB'];
const from=['UTG','HJ','CO','BTN'];

const ace=lesson(unit,'core-bubble-ace-four',['approach-even-early-ace-ten','approach-hijack-connectors','approach-even-late-deuces','approach-even-late-nine-eight','approach-even-late-nines'],
  small[0],'As4s',{
  title:'30bb 小盲對前位、CO 和 BTN，A4s 為什麼三種打法都會用？',
  intro:'千人賽剩 152 人，全桌 30bb。前面有人開到 2bb，一路棄到 SB。開池者是 UTG，A4s 八成加到 7bb。換成 CO，幾乎每次都跟。再往後換到 BTN，竟然幾乎每次推 30bb。同一張 A 能擋住的 AA 都一樣，差別在於對手多開了什麼牌。',
  sections:[
    {title:'從 UTG 換到 CO，哪些牌能靠踢腳多拿價值？',paragraphs:[
      'A4s 對 UTG、CO 和 BTN 整段開池的估計 equity，依序約 43%、49%、52%。對 UTG 時不容易遇到踢腳更小的 A，平跟又得在沒位置的情況下打 A high 翻牌。3bet 到 7bb 除了有機會讓 UTG 棄牌，也提高了 BB 跟注的成本。',
      '換成 CO，SB 的 A4s 幾乎都跟，ATo 也從對 UTG 時約六成加注改成每次都跟。拿 ATo 扣掉自己的牌，UTG 有約 28 組 A2 到 A9，CO 約 78 組。KT、QT、JT 則從約 10 組增到 36 組。中 A 或 T 以後，能向更差的牌拿價值的機會都增加了。',
      '再看小盲拿 ATo 加到 7bb，BB 棄牌以後，哪些牌真的會被打掉。UTG 約有十四組 AJo、AQo 會棄牌，CO 的 AJo、AQo 卻全部繼續。對 CO 用相同的尺寸，反而會打掉約二十七組較差踢腳的 Tx。這就解釋了為什麼保留平跟對 CO 特別有吸引力。',
    ],range:range('對稱碼量 30bb，固定 SB 看開池位置',small,from,'A4s')},
    {title:'BTN 開得更寬，為什麼 A4s 不繼續跟？',paragraphs:[
      '看 BTN 對 SB 推 30bb 的回應。BB 棄牌後，BTN 只跟約一成的開池牌。AJo 幾乎全棄，88 也幾乎全棄，到 AQo、99 才常跟。SB 直接推能把一整批原本領先 A4s 的牌打掉。',
      '這段全下裡有幾乎四組 A4s、約三組 KJs 和接近十二組 AQo。A4s 能擋住 AA、AQ、AK，被口袋對跟注時，除了 A 還有同花和小順子的機會。AQo 本來就有更好的攤牌價值。AA 卻每次只加到 6bb，保留讓 BTN 再加注的機會。',
      'SB 對 CO 幾乎不推，對 BTN 也只推約 3.3%。所以這裡最值得記的是 A4s 這一類有阻擋牌、能打掉更好牌的例外。不能把整片小同花 A 都自動改成全下。',
    ],range:range('SB 推 30bb、BB 棄牌，BTN 會跟到哪裡？',['cold-11564-BTN-jam-back'],['剩 15.2%'],'AJo')},
    {title:'兩邊都棄約 72%，平跟裡的 98s 和 22 卻不見了',explains:['approach-hijack-connectors','approach-even-late-deuces','approach-even-late-nine-eight'],
      paragraphs:[
      'SB 面對 CO 和 BTN，棄牌率幾乎一樣。可是面對 CO，98s 和 22 幾乎都跟。換成 BTN，98s 約 98% 棄牌，22 也有約 93% 棄牌。兩張圖看起來差不多寬，裡面其實換了不少牌。',
      '65s 也是這個方向。對 UTG 幾乎都跟，對 HJ 跟約 78%，對 CO 約兩成，對 BTN 幾乎都棄。UTG 的開池範圍裡，有 6 或 5 又能壓制 65s 的牌約占 3%，BTN 卻接近 12%。對手開得寬，多出來的 86s、75s、A6o、K5o 這類牌，會讓你中一對時變得難打。',
      '反過來，JTo 遇到較弱的 Jx、Tx 機會增加，從 CO 換成 BTN，少棄了約九組。看到對方多開一批低牌，要先分辨那批牌是被你的高牌壓制，還是反過來壓制你的連張。',
    ],comparison:handsTable('剩 152 人，SB 拿到這手牌有多常平跟？',small,from,
      ['65s','98s','22','A4s','ATo','JTo'],'call','平跟減少可能改加注，也可能改棄牌。A4s 和 98s 正好是兩種不同的結果。')},
    {title:'88 能在 SB 平跟，為什麼 BTN 卻跟不了全下？',explains:['approach-even-late-nines'],paragraphs:[
      '對 BTN 開到 2bb，SB 拿 88 幾乎都跟，99 卻已有一半以上加到 6bb。現在換到 BTN 面對 SB 直接全下，88 幾乎都棄，99 約 96% 跟。雖然兩個位置都在 88、99 這裡出現變化，理由不同。',
      'SB 只要再補 1.5bb 就能平跟，還可以選擇先加注。BTN 面對 30bb 只能比較跟注和棄牌。SB 補 1.5bb 就有機會看翻牌，BTN 卻要再補 28bb 對上全下範圍，跟注門檻當然不同。',
    ],comparison:actionsTable('固定最小加注，SB 對後位開池的整體分配',small.slice(2),['CO 開','BTN 開'],
      [['棄牌','fold'],['平跟','call'],['3bet','raise'],['全下','jam']],'SB 對 CO 加到 7bb，對 BTN 加到 6bb。開池範圍和 3bet 的成本都改變了。')},
  ],
  rule:'對手位置越晚，先看多出來的牌會被你壓制，還是會壓制你。再看你直接全下能不能打掉更好的牌。這兩步可以解釋為什麼同一段防守，有些 Ax 改加注，有些同花連張卻直接退出。',
});

const qj=lesson(unit,'approach-even-late-queen-jack',['approach-even-late-king-queen','approach-near-late-queen','approach-near-late-fours','approach-near-late-king'],
  'od-9648-CO-BTN','QsJd',{
  title:'CO 開池，QJo 加注、QJs 平跟。從 BTN 換到 SB 還適用嗎？',
  intro:'千人賽剩 250 人，全桌 30bb。CO 開到 2bb，BTN 拿 QJo 幾乎每次加到 5.5bb，QJs 卻約 87% 平跟。同花平跟、不同花 3bet，很容易記。先換到 SB，再換到另一桌 SB 有 36bb 的牌局，看看這個規律還成不成立。',
  evidence:['cold-11617-BTN-back','cold-11617-BTN-BB'],
  sections:[
    {title:'QJo 比 QJs 更常加注，代表 3bet 比較賺嗎？',paragraphs:[
      '拿 QJo 平跟比棄牌少約 0.060 GTOW EV，加到 5.5bb 則多約 0.002。QJs 平跟和加注都多約 0.015。兩手都能擋住 QQ、JJ、AQ、AJ，真正差很多的是平跟。QJo 就算中一對，也比較容易在大底池裡被壓制。QJs 還有做成同花、拿同花聽牌繼續的機會。',
      '所以 QJo 幾乎每次加注，不能解讀成拿來加注比 QJs 更賺。QJs 改去平跟，能保留幾乎一樣的價值。QJo 如果不用來加注，就得考慮直接棄牌。',
    ],range:range('剩 25%，對稱碼量 30bb，同一個 CO 開到 2bb',['od-9648-CO-BTN','cold-9648-CO-SB'],['BTN','SB'],'QJo')},
    {title:'換到 SB，QJs 和 KQs 一起改成全下',explains:['approach-even-late-king-queen'],paragraphs:[
      'BTN 棄牌，SB 拿 QJs 和 KQs 都幾乎全推 30bb。KQo 卻約一半跟、一半加到 6bb。SB 少付半個大盲就能跟，但翻後沒有位置，還得考慮 BB 會不會跟進來。跟注所能保留的價值已經和 BTN 不一樣。',
      '對照 KQs 和 KQo。KQs 推比平跟多約 0.003 GTOW EV，加到 6bb 卻少約 0.077。KQo 推比平跟少約 0.029，加到 6bb 和平跟則幾乎一樣。全下被跟注後，多了做成同花的機會，同樣會提高攤牌 equity。這一次，同花的 KQs 反而更適合推。',
    ],chart:evidence('approach-even-late-king-queen',3,'SB 對 CO 開池，KQ 加到 6bb 或推 30bb 比平跟多多少？',
      '每手只跟自己的平跟 EV 比。KQo 加注和平跟接近打平，推的損失則比 KQs 明顯。')},
    {title:'小盲變成 36bb，又回到 QJo 加、QJs 跟',paragraphs:[
      '換另一桌，還是剩 250 人。CO 24bb，SB 36bb，BB 34bb。現在 SB 比 CO 和 BB 都深，QJo 每次加到 6.5bb，QJs 約 97% 平跟。BB 棄牌以後，CO 拿 KJo 全棄，ATo 約 89% 棄牌。這些都是 QJo 希望現在就能打掉的牌。',
      '反過來看同一桌的 Chip EV。CO 拿 KJo 只棄約 23%，ATo 幾乎都繼續。兩次 3bet 的尺寸都是 6.5bb，對手手裡願意放棄的牌卻不同。剩 250 人時，QJo 加注比平跟多約 0.050，QJs 加注比平跟少約 0.022 GTOW EV。',
    ],range:range('固定 36bb 小盲面對 CO 開池',['as30-SB','cold-9765-CO-SB','ai30-SB'],['Chip EV','剩 25%','剩 15.2%'],'QJs')},
    {title:'把同一套判斷換個位置試一次',explains:['approach-near-late-fours'],paragraphs:[
      '還是這桌，改成 BTN 32bb 開池。剩 152 人，SB 的 K9o 約 74% 加到 7bb。扣掉自己手上的牌，BTN 面對 7bb 會棄掉約十一組 ATo、九組 KTo、八組 A9o。這些牌有的靠 A high 領先你，有的和你中同一對會贏踢腳。KJo 卻幾乎不棄，不能把所有較好的 K 都當成能打掉。',
      '對子要多考慮一件事。SB 先跟，BB 可能直接推。剩 180 人，SB 的 44 約 58% 自己先推，77 卻幾乎不推。不過 44 平跟、加到 5bb 和全下只差不到 0.002 GTOW EV，可能有收斂誤差。77 全下卻比平跟少約 0.024。實戰要記的是 77 更值得留下來看翻牌，不必硬記 44 的全下比例。',
    ],range:range('剩 152 人，SB 加到 7bb，BB 棄牌，BTN 會留下什麼牌？',['cold-11617-BTN-back'],['BTN 32bb'],'KTo')},
  ],
  rule:'比較同花和不同花版本，先算平跟能賺多少，再看被跟到底時的 equity。當全下也是合理選項，同花的額外勝率有時會讓它比不同花更適合推。換位置後要重新看剩餘玩家和對手實際會棄的牌。',
});

const lateOpen=['s17636-CO','t9572-CO','t9524-CO','t11588-CO','t11601-CO'];
const lateReply=['cold-8026-cold-CO','fu-9572-cold-CO','fu-9524-cold-CO','fu-11588-cold-CO','cold-11601-cold-CO'];
const late=['cold-8026-CO-BTN','od-9572-CO-BTN','od-9524-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN'];

const versusJam=['8026','9572','9524','11588','11601'].map(key=>'course-invite-'+key+'-CO');

const invite=lesson(unit,'core-bubble-invite',['approach-far-late-flat','approach-far-late-nine'],'cold-11601-CO-BTN','AsKd',{
  title:'BTN 20bb 對 CO，哪幾手牌願意 3bet 到 4.5bb，再跟注全下？',
  intro:'千人賽剩 152 人。CO 40bb 開到 2bb，BTN 有 20bb，身後兩盲只剩 10bb 和 15bb。你拿 AKo，約 96% 只加到 4.5bb。拿 88，卻約 97% 直接推。要找出兩手牌的分界，可以把下一個決定先交給 CO，看看他會用什麼牌推回來。',
  evidence:['cold-11601-sq-CO','cold-11601-sq-BTN','cold-11601-sq-SB'],
  sections:[
    {title:'越接近泡沫，AKo 越少直接推，還打算跟注全下嗎？',paragraphs:[
      '打 Chip EV，BTN 拿 AKo 只有約 8% 加到 4.5bb，剩 25% 時也差不多。從剩 18% 開始，約三分之一加到 4.5bb，剩 16% 已經超過四分之三。到了剩 15.2%，幾乎都用這個尺寸。',
      '從剩 25% 開始，QQ 每次都加到 4.5bb。到了剩 152 人，AKo 的打法越來越像 QQ。這兩手牌遇到 CO 推回來都會跟注。要解釋為什麼換尺寸，得先看 CO 拿哪些牌開到 2bb，還有這些牌面對兩種 3bet 會怎麼打。',
    ],range:range('BTN 面對 CO 最小加注，哪些牌會改用 4.5bb？',late,stages,'AKo',1),
      comparison:handsTable('BTN 加到 4.5bb 的頻率',late,stages,['QQ','AKo','88'],'raise','只算加到 4.5bb。從範圍圖看同一手牌還會平跟、全下或棄牌。')},
    {title:'CO 拿 KQo 直接推，BTN 就沒機會對它 3bet',paragraphs:[
      '先退回 CO。前面四家都棄牌。CO 有 40bb，後面最深的是 BTN 的 20bb。CO 可以開到 2bb，也可以直接推 20bb，讓後面任何一個人都得決定要不要跟到全下。',
      '打 Chip EV，CO 拿 AJo、KQo 都直接推。看到 CO 只開到 2bb，這兩手已經可以排除。剩 25%，兩手牌卻幾乎都會開到 2bb。到這時候，BTN 拿 AKo 加到 4.5bb，才有機會讓這些踢腳落後的牌再加注。',
      '再看剩 160 人和 152 人。CO 開到 2bb 的總頻率從 40.4% 增加到 46.6%。KQo 從全部直接推變成約 91% 開到 2bb，QJo 卻往另一邊跑，從 43% 開到 2bb 變成幾乎都推。只記得 CO 開得更寬，很容易把這兩手牌都算進來。',
    ],range:range('回到 CO 還沒開池時，分開看 2bb 和直接推 20bb',lateOpen,stages,'KQo',2),
      comparison:handsTable('CO 拿到這手牌，有多常開到 2bb？',lateOpen,stages,['AJo','KQo','QJo'],'minraise','這三手牌在五個階段都會開池，剩下的頻率用來直接推 20bb。',1)},
    {title:'BTN 加到 4.5bb，CO 會拿什麼牌推回來？',paragraphs:[
      '固定兩盲都棄牌。先看 CO 的 QQ。打 Chip EV，六組都推回來。剩 152 人，QQ 幾乎都加到 9bb，只剩約 0.02 組直接推到 20bb。反過來看 AJo、KQo，現在 AJo 幾乎每次都推，KQo 也有約六成會推。',
      '這兩手各有幾組？BTN 手上的 A 和 K 各擋掉三組，AJo、KQo 分別剩九組。AJo 都開到 2bb，遇到 4.5bb 幾乎都推，算下來有 8.98 組。KQo 先有 91.1% 開到 2bb，輪到 CO 再加注時有 60.7% 會推。九組乘上這兩個比例，只剩 4.98 組。',
      '現在把 CO 所有推到 20bb 的牌放回來。AKo 對這段範圍的攤牌 equity 從 Chip EV 的 52.8%，一路提高到剩 152 人的 63.6%。QQ 改加到 9bb 仍然很麻煩，但當 CO 直接推，AKo 比之前更常碰到自己壓制的牌。',
    ],range:range('CO 開到 2bb，BTN 加到 4.5bb，兩盲都棄牌',lateReply,stages,'QQ'),
      comparison:replyCounts('BTN 拿 AKo，CO 還會用幾組牌反推？','AKo',['QQ','AKo','AJo','KQo'],
        lateReply.map((id,i)=>[stages[i],id,'R20']),'只列四手牌。剩 15.2% 時，QQ 仍有約 0.02 組會推。',1)},
    {title:'BTN 直接推 20bb，CO 的 AJo 和 KQo 還會一起繼續嗎？',paragraphs:[
      '回到剩 152 人。這次 BTN 拿 88，直接推 20bb，兩盲都棄牌。CO 的 AJo 十二組全跟，KQo 開到 2bb 的約 10.93 組卻全部棄牌。兩手牌都會對 4.5bb 再推。自己推還有機會讓 BTN 棄牌，跟注全下就只能靠攤牌贏。',
      '從 BTN 的角度看，AKo 對 KQo 有約 75% 的勝率，很希望 KQo 把 20bb 推進來。換成 88，對 KQo 只有約 54%。直接推讓 KQo 棄牌，可以拿下底池，也不用再讓它看五張牌。至於 AJo，兩種打法最後都很常打光，不能把它也算進全下能打掉的牌。',
      '再往下看口袋對。88 對 77、66 都有八成以上的勝率。直接推，77 還有約 5.57 組跟注，88 仍能向這些牌拿價值。代價在哪裡？加到 4.5bb 能讓約 5.93 組 66 推回來，直接推卻只剩約 0.01 組 66 會跟。',
      '把 CO 的兩段範圍拿來比較，88 對反推範圍有約 57.4% 的勝率，對跟注全下的範圍只剩約 43.3%。但扣掉兩張 8，估計 CO 面對全下約有 82% 會棄牌。只看打光時的勝率，漏掉了最常發生的結果。',
      '實際上，BTN 的 88 完全不加到 4.5bb。全下比加到 4.5bb 多約 0.048 GTOW EV，和平跟卻只差約 0.003。拿 AKo 比較兩個加注尺寸，EV 也只差約 0.002，可能在收斂誤差內。',
    ],range:{...range('BTN 直接推 20bb，兩盲棄牌，CO 拿哪些牌跟注？',versusJam,stages,'KQo'),index:4},
      comparison:replyCounts('BTN 拿 88，CO 還有幾組牌跟注 20bb？','88',['AQo','AJo','ATo','KQo','KJs','77','66'],
        versusJam.map((id,i)=>[stages[i],id,'C']),'組數已計入 CO 開到 2bb 的頻率。打 Chip EV，KQo 一開始就直接推。剩 15.2%，KQo 開到 2bb 後棄牌。兩欄都是零組跟注，原因不同。',2)},
    {title:'A9o 也加到 4.5bb，打算跟到底嗎？',explains:['approach-far-late-nine'],paragraphs:[
      '剩 152 人，A9o 幾乎每次都加到 4.5bb，A8o 只有約 13%。扣掉各自的底牌，估計 CO 棄牌的機會都在 49% 左右，推回來的機會也都在 17% 左右。兩手的差別，很難只靠能讓對手多棄多少來解釋。',
      '看 CO 平跟的部分。Q9o 約八成跟，T9o 約一半跟。A9o 中 9 可以靠 A 踢腳向這些牌拿價值。它對整段平跟的估計 equity 約 59%，A8o 約 56%。可是 CO 真推到 20bb，BTN 的 A9o、A8o 都棄。到 ATo 才約六成跟，AJo、AKo 都跟。',
    ],range:range('BTN 已加到 4.5bb，CO 推到 20bb，誰跟到底？',['fu-11601-cold-BTN-R20'],['CO 推 20bb'],'A9o')},
    {title:'另一種留住對手的方式，是直接平跟',explains:['approach-far-late-flat'],paragraphs:[
      '同一桌 BTN 平跟只有約 1.7%，77 和 A9s 卻分別有約 45% 和 61% 平跟。這兩手都讓後面的人有機會 squeeze，但不代表都打算跟注全下。',
      'SB 推 10bb、BB 和 CO 都棄牌，BTN 的 77 跟注比棄牌多約 0.181 GTOW EV，A9s 卻少約 0.033。遇到這段全下，77 已經有一對，A9s 卻容易被較好的 A 壓制。兩手牌都能先跟 2bb，但碰上同一段 squeeze 全下，77 還能繼續，A9s 就該棄牌。',
    ],chart:evidence('approach-far-late-flat',4,'BTN 先平跟，最後只剩 SB 全下，跟注比棄牌多多少？',
      '只看 SB 推 10bb、BB 和 CO 已棄牌。這裡的跟注成本跟上一段 CO 推 20bb 不同。')},
  ],
  rule:'比較 3bet 尺寸時，先找會反推、卻不會跟注全下的牌。AKo 很希望 KQo 推回來，88 則樂於讓 KQo 棄牌。接著檢查自己推了以後，還有多少更弱的牌願意跟。這裡 77 仍然會跟，66 幾乎都棄，兩者剛好在跟注分界的兩側。',
});

const low=['br-ai20-CO-R2','br-ai20-CO-R2-F'];
const smallBlindRaise='br-ai20-CO-R2-F-R4.5-F',smallBlindJam='br-ai20-CO-R2-F-R14-F';
const rest=lesson(unit,'bubble-resteal-kqs',['@bubble-resteal-kqs'],'br-ai20-CO-R2','KsQs',{
  title:'BB 只剩 4bb，BTN 12bb 和 SB 14bb 能怎麼反擊 CO？',
  intro:'千人賽剩 152 人。CO 有 16bb，開到 2bb。BTN 12bb、SB 14bb 都比他短，BB 卻只剩 4bb。看起來應該盡量避免比大盲先出局，可是 BTN 和 SB 拿 KQs 都選擇直接全下。CO 一開始就加到 14bb 時，這兩手 KQs 卻又都棄牌。',
  evidence:[smallBlindRaise+'-R14'],
  sections:[
    {title:'先推和跟注全下，差在 CO 能不能棄牌',paragraphs:[
      'CO 先開到 2bb，BTN 拿 KQs 平跟比棄牌多約 0.128 GTOW EV，直接推 12bb 多約 0.171，加到 5bb 反而少約 0.125。若 CO 直接加到 14bb，跟到底比棄牌少約 0.339。',
      '看 CO 真正的回應。BTN 推完兩盲棄牌，CO 約 77% 棄牌。SB 推 14bb、BB 棄牌，CO 也約 77% 棄牌。這兩個 77% 都要等其他人棄牌後才成立。就算 CO 碼量比你深，只要剩他一個人還沒決定，你仍很有機會直接拿下盲注、前注和他的 2bb。',
    ],range:range('CO 開到 2bb，BTN 與 SB 各自的反擊',low,['BTN 12bb','SB 14bb'],'KQs')},
    {title:'BTN 加到 5bb 以後，哪些牌還能棄牌保留 7bb？',explains:['bubble-resteal-seven'],paragraphs:[
      '拿 A7o，BTN 平跟比棄牌少約 0.093，推 12bb 少約 0.146。加到 5bb 卻只少約 0.001 GTOW EV。原解約 22% 會用這個尺寸，其餘幾乎都棄。這手有一張 A，但打光時很容易被更大的 A 壓制。',
      'CO 遇到 5bb，兩盲棄牌後約 36% 推到 12bb。這時 BTN 的 A7o 全棄，ATo 全跟。A7o 在被推時確實能保留 7bb，這才是用較小尺寸來 3bet 和直接全下的實際差別。',
      'CO 自己拿 87s 也看得出來。碰到 BTN 的 5bb，再推比棄牌多約 0.174。換成 BTN 直接推，CO 拿 87s 跟注卻少約 1.093。能打掉 A7o 這些原本領先自己的牌，正是 87s 反擊的好處之一。',
    ],range:range('BTN 加到 5bb 或推 12bb，兩盲棄牌，CO 怎麼選？',['br-ai20-CO-R2-R5-F-F','br-ai20-CO-R2-R12-F-F'],['面對 5bb','面對 12bb'],'87s')},
    {title:'換到小盲，22 多推，KK 反而少推',explains:['bubble-resteal-deuces','bubble-resteal-wheel'],
      paragraphs:[
      'BTN 拿 22 只有約 46% 直接推，SB 卻每次都推。BTN 推完還有一個能淘汰自己的 SB，SB 推完卻只剩 4bb 的 BB 和開池的 CO。CO 跟輸給 BTN 還有 4bb，跟輸給 SB 只剩 2bb。這兩邊都讓 SB 施壓比較有利。',
      'KK 剛好相反。BTN 拿 KK 只有約 0.5% 加到 5bb，到了 SB 卻有將近 99% 加到 4.5bb。先記得這個反差，等一下換到 CO 的位置就比較容易看出原因。',
      '小盲的 A5o 約四分之三推，A7o 卻不推。對上 CO 願意跟下來的範圍，A5o 估計約 28% equity，A7o 約 27%。小順子讓踢腳較小的 A 不一定比較差。不過要比較推和棄牌，仍然要把對方所有棄牌的機會算進去。',
    ],comparison:handsTable('前面只剩 CO 開池，兩個位置各有多常直接全下？',low,['BTN 12bb','SB 14bb'],
      ['22','33','KQs','QQ','KK','AA'],'jam','SB 這一欄已經知道 BTN 棄牌，後面只剩 BB。')},
    {title:'SB 拿 KK，怎麼讓 CO 願意拿 87s 打光？',explains:['bubble-resteal-kings'],paragraphs:[
      '假設 BTN 和 BB 都棄牌。小盲直接推 14bb，CO 拿 AKo 和 TT 都跟，拿 87s 和 A5o 就都棄牌。小盲只加到 4.5bb，後面這兩手卻有超過 98% 會主動加到 14bb。',
      'CO 為什麼敢這樣打？小盲還有 9.5bb，拿 A5o、A7o 加到 4.5bb 的那部分，遇到 CO 再加注都會棄牌。CO 拿 87s 有機會打掉兩手領先自己的 A high。直接面對全下就沒有這個機會。',
      '現在回到小盲手上的 KK。CO 拿 AKo、TT 一樣會打到 14bb，光 A5o 和 87s 又多了約 15 組。你希望對手拿這些牌多放 12bb，給他一次再加注的機會就能做到。KK 遇到這個加注每次都跟，先加到 4.5bb 比直接推多約 0.129 獎金 EV。',
    ],range:range('SB 3bet、BB 棄牌後，換 CO 拿 87s',[smallBlindRaise,smallBlindJam],['面對 4.5bb','面對 14bb'],'87s'),
      comparison:replyCounts('SB 拿 KK，CO 有幾組牌願意打到 14bb？','KK',['AKo','TT','A5o','87s'],
        [['跟 4.5bb',smallBlindRaise,'C'],['加到 14bb',smallBlindRaise,'R14'],['跟注全下',smallBlindJam,'C']],
        '前兩欄是小盲加到 4.5bb，最後一欄是小盲直接全下。已扣掉 KK 並計入 CO 先開到 2bb 的頻率。CO 加到 14bb 時自己還剩 2bb。',1)},
    {title:'換到 CO，為什麼多跟 2bb，ATo 反而更賺？',explains:['bubble-resteal-call'],paragraphs:[
      'CO 拿 ATo，對 BTN 的 12bb 全下估計約 46% equity，對 SB 的 14bb 卻有約 52%。多補 2bb，遇到的範圍也變了。小盲有更多被 AT 壓制的小 A 願意推，ATo 跟注比棄牌多的 EV，也從約 0.266 增加到 0.487 GTOW EV。',
      '99 的估計 equity 則只從約 57% 升到 60%。小盲多推的牌對 AT 和 99 並沒有一樣的影響。當兩段跟注比例看起來一樣，還是要回到自己的牌，分清楚對手多推的牌到底跟你有什麼關係。',
    ],chart:evidence('bubble-resteal-call',2,'CO 已經最小加注，對兩個位置全下範圍的估計單挑 equity',
      'A8o、ATo、99 每手各自對照兩個位置。這裡只比較攤牌 equity，兩種尺寸的跟注成本不同。')},
  ],
  rule:'桌上有更短碼，仍然可以對寬開池主動全下。拿 22，先看自己推完還有誰能讓你出局、開池者跟輸剩多少。拿 KK，反過來找出對手不願意跟注全下、卻會主動再加注的牌。對手有越多這樣的牌，KK 越有理由保留讓他加注的空間。',
});

export const latePosition=[ace,qj,invite,rest];
