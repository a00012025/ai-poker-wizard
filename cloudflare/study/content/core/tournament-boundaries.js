import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,five,opponentGroup,premium,progression} from './bubble-charts.js';
import {ev,points,pressure} from './final-figures.js';

const pairLabels=['BB 4bb','BB 16bb'];
const lj=['ft-7972-LJ-SB-R2','ft-7965-LJ-SB-R2'];
const early=['ft-7972-UTG+1-SB-R2','ft-7965-UTG+1-SB-R2'];
const opens=['as20-LJ','f7965-LJ','as20-UTG+1','f7965-UTG+1'];
const bySeat=['LJ · BB 4','LJ · BB 16','前位 · BB 4','前位 · BB 16'];
const rows=(labels,measure)=>labels.map((label,i)=>[label,measure(i)]);
const paired=['call','jam','call','jam'];

const pairs={
  id:'core-coverage-pairs',topic:'chip_open',focus:'44',
  title:'小盲同樣有 14bb，哪一桌的 44 比較想推？',
  aim:'固定開池者與小盲的有效碼，看看大盲還能投入多少，再用 55 和 66 找到跟注、全下的分界',
  tags:['翻前','ChipEV','非對稱','LJ','UTG+1','SB','BB','4bb','14bb','16bb','44','55','3bet jam'],
  nodeIds:[...lj,...early,...opens],
  focusByNode:{[early[0]]:'55',[early[1]]:'55',[opens[2]]:'55',[opens[3]]:'55'},
  intro:'LJ 有 22bb，開到 2bb，其他人蓋到小盲。你有 14bb，拿 4♠️4🔷。大盲只剩 4bb。換一桌，前面一樣由 LJ 開到 2bb，你也一樣拿 44。這次大盲卻有 16bb。',
  question:'哪一桌比較值得把 14bb 全推出去？',
  feedback:'大盲只有 4bb 的那桌，小盲每次都跟。大盲夠深，能把你淘汰的那桌，44 反而每次都推。先想想看，你推完以後大盲的牌會怎麼打。',
  sections:[
    {title:'先確認 LJ 在兩桌開了哪些牌',paragraphs:[
      '第一桌 CO 有 16bb，BB 有 4bb。第二桌這兩家對調，UTG 跟 HJ 的碼量也換了位置。等到你要決定，CO 已經蓋掉了，LJ 開池時卻還得把他算進去。',
      '第一桌 LJ 約開 22.4%，第二桌約 21.5%。只看寬窄，第二桌還收緊了一點。拿 44 對各自整段開池牌估計攤牌權益，也從約 46% 降到 45%。',
      '換成 UTG+1 有 18bb 開到 2bb，開池少了大概三個百分點。以下把這一家列成前位，等一下再把同樣的兩張牌發到小盲。'
    ],chart:chart('同一個位置換桌，開到 2bb 的比例',()=>rows(bySeat,i=>rate(opens[i],'R2')),
      '先看前兩列，再看後兩列。大盲變深，兩個位置都開得略少。只憑這個現象，很難猜到小盲會多推哪些牌。','raise')},
    {title:'全下變好，平跟有變差嗎？',paragraphs:[
      '先回到 LJ 開池。小盲面前有 4.5bb，再補 1.5bb 就跟上了。平跟有個代價，大盲現在花 1bb 就能一起看翻牌，還可以再加注。',
      '直覺上會想，大盲變成 16bb，身後多了一個能推回來的人，44 平跟應該比較難賺。把跟注和直接推分別拿去跟棄牌比，看看這個想法對不對。',
      '第一桌 44 跟注能賺約 0.32bb，第二桌竟然能賺約 0.43bb。兩個動作都變好，只是全下從約 0.27bb 增加到 0.50bb，增加得更多，才超過了原來的平跟。'
    ],chart:chart('LJ 開池，小盲拿 44 相對棄牌的 EV',()=>lj.flatMap((id,i)=>[
      [pairLabels[i]+' 跟',gap(id,'44','C','F')],[pairLabels[i]+' 推',gap(id,'44','RAI','F')]]),
      '兩桌都捨不得把 44 蓋掉。問題在於先付一點，和現在就讓兩家決定要不要跟，哪一個留下的價值更大。',paired,'bb')},
    {title:'兩張高牌能用多少錢看完五張？',paragraphs:[
      '假設你推，有人拿 8❤️7☘️ 在大盲。先把其中一種結果單獨算一遍。假如大盲接，LJ 最後蓋，第一桌你多出的 10bb 會退回來。底池是兩家各 4bb，加上 LJ 的 2bb 和前注 1bb，合計 11bb。',
      '大盲已經放了 1bb，只要補 3bb，打平需要約 27% 權益。換成 16bb 的大盲，這回要補 13bb 爭 31bb，打平需要約 42%。如果因為價格提高，兩張高牌會退出，你的 44 就多了一種不必躲 8 和 7 的贏法。',
      '大盲實際上要比 LJ 先決定。這兩筆價格只適用於 LJ 最後棄牌，沒有把它當大盲真正的跟注門檻。原解收錄到小盲這一步，可以驗證推跟的差距，無法據此指定大盲的 87o 一定怎麼做。'
    ],chart:chart('假設 LJ 最後棄牌，大盲接推的籌碼門檻',()=>[
      [pairLabels[0],+(100*3/11).toFixed(2)],[pairLabels[1],+(100*13/31).toFixed(2)]],
      '同樣寫著小盲推 14bb，第一桌的大盲只需承擔 4bb。現在多放的籌碼，有一大部分對這一家施不上力。','call')},
    {title:'換成前位開，哪一對也會這樣換？',paragraphs:[
      '這次 UTG+1 有 18bb，仍然足夠跟滿小盲的 14bb。先把 44 換成 55，再讓大盲從 4bb 變成 16bb，會看到幾乎同樣的過程。第一桌全跟，第二桌全推。',
      '要一起記住這兩組，可以把選擇放在同一條線上。先算推的 EV，減掉平跟的 EV。負數代表平跟比較賺，穿過零才換成全下。'
    ],chart:chart('小盲直接推，和先跟到 2bb 相差多少？',()=>[
      ...lj.map((id,i)=>['對 LJ · 44 · '+[4,16][i],gap(id,'44','RAI','C')]),
      ...early.map((id,i)=>['對前位 · 55 · '+[4,16][i],gap(id,'55','RAI','C')])],
      '末尾是大盲的碼量。相同的一對，只換整桌的座位配置，就有機會跨過零。','jam','bb')},
    {title:'回來看 44，差這一級有多重要？',paragraphs:[
      '固定大盲 16bb。對 LJ，44 每次都推。對 UTG+1 卻又幾乎每次平跟。你推了以後，前位和 LJ 都有能力跟滿，但他們起初帶進底池的牌不同。',
      '例如前位開池時，44 全蓋，55 全開。你拿 44，碰到這六組 55 只剩兩張 4 能直接超車。換成自己拿 55，對面只剩一組 55，還變成了同一對。這只是其中一排，66 以上仍然都在。',
      '44 對前位的跟注只領先推約 0.013bb。55 已經反過來領先約 0.10bb，66 差距更大。實戰先記比較有餘裕的那幾手，最靠近零的一手，留給你對身後玩家的觀察。'
    ],chart:chart('前位開、大盲 16bb，小盲推減跟的 EV',()=>['44','55','66'].map(h=>[h,gap(early[1],h,'RAI','C')]),
      '同樣面對比較深的大盲，推牌的分界仍會隨開池範圍改變。','jam','bb')}
  ],
  transfer:'如果這個大盲拿到兩張比 4 大的牌都捨不得蓋，44 還要照表推嗎？',
  resolution:'先看他多跟的是 87o 這樣的兩張高牌，還是 55、66 這樣的口袋對。前者讓 44 少了直接收下底池的機會，攤牌卻還有得拚。後者一跟就大幅領先你。要是開池者也很少棄牌，先回頭比較平跟，別把兩家都當成會退讓的對手。',
  rule:'小口袋對想推，先把還沒決定的人找出來。你多推的錢要能讓他的兩張高牌付出代價，再去比較平跟本來能賺多少。'
};

const coOpens=five('far','CO');
const threeBets=['cold-8026-CO-BTN','od-9572-CO-BTN','od-9524-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN'];
const facing=['cold-8026-cold-CO','fu-9572-cold-CO','fu-9524-cold-CO','fu-11588-cold-CO','cold-11601-cold-CO'];
const catches=[8026,9572,9524,11588,11601].map(t=>'fu-'+t+'-cold-BTN-R20');
const bubble=['ICM','ChipEV','非對稱','泡沫期','25% left','18%','16%','15.2%'];
const stages=['剩 25%','剩 18%','剩 16%','剩 15.2%'];
const king={
  id:'core-coverage-king',topic:'icm_threebet',focus:'KTo',
  title:'CO 拿 KTo，怎麼越靠近錢圈，遇到 3bet 反而越敢推？',
  aim:'追蹤原本十二組 KTo 到底有幾組開小，又有幾組能在第二次輪到自己時推回去',
  tags:[...bubble,'翻前','CO','BTN','40bb','20bb','3bet','4bet','KTo'],
  pressurePreset:{track:'far',remaining:152,hero:4,villain:5},
  replayFrom:facing[1],nodeIds:[...facing,...coOpens,...threeBets,...catches],
  focusByNode:Object.fromEntries([...threeBets,...catches].map(id=>[id,'AKo'])),
  intro:'千人賽還剩 250 人，CO 有 40bb，BTN 有 20bb，兩個盲位分別有 10bb、15bb。你在 CO 拿 K♠️T🔷 開到 2bb，BTN 加到 4.5bb，兩個盲位都蓋。現在輪回你，會推回去，讓對方拿剩下的 15.5bb 做決定嗎？',
  question:'如果告訴你，還剩 250 人時 KTo 全蓋，剩 152 人時 KTo 全推，你回去會怎麼開這一手牌？',
  feedback:'先保留「開到 2bb」這個條件。剩 152 人，十二組 KTo 有超過九組一開始就開推了。真的會先開到 2bb，再遇到 3bet 的，只有剩下那一小段。',
  sections:[
    {title:'從手上的十二組 KTo 開始算',paragraphs:[
      '先不看 BTN 要做什麼。這一桌輪到 CO 的時候，後面最深的人只剩 20bb。直接加到 20bb 已經能讓每個人打光，再拿更多籌碼出來也沒有人能跟。',
      '只算籌碼，KTo 每次開到 2bb。把同桌的籌碼固定，換成千人賽剩 250 人和 180 人，答案都一樣。剩 160 人，開始有約四成改成直接推。',
      '剩 152 人時，CO 整個範圍開到 2bb 的比例反而從 250 人時的 30% 增加到 47%。開小的手牌多了，裡面的 KTo 卻只剩十二組乘上 23.42%，約 2.81 組。'
    ],chart:chart('CO 原有的十二組 KTo，還有幾組開到 2bb？',()=>rows(['ChipEV',...stages],i=>handCombos(coOpens[i],'KTo','R2')),
      '這裡算的是 CO 自己的開池分配。還沒乘上對手選擇 3bet 的機會。','raise',' 組')},
    {title:'KTo 全推，怎麼整段範圍反而少推了？',paragraphs:[
      '再讓 BTN 加到 4.5bb。原本兩家分別放了 2bb 和 4.5bb，加上盲注與前注 2.5bb，桌上是 9bb。CO 再補 2.5bb 就能看翻牌，或多放 18bb，讓 BTN 決定要不要打光。',
      '剩 160 人，走到這一步的 KTo 有 94.84% 再推，約 6.45 組。剩 152 人再推率升到 100%，卻只剩約 2.81 組。要估計 BTN 可能遇到多少 KTo，該看的就會是組數。',
      '如果拿 CO 所有已經開小的牌來看，對 4.5bb 再推的比例從剩 250 人的 34% 降到 152 人的 19%。兩個方向可以同時成立。開小的手牌變了，留下來再推的也跟著換了。'
    ],chart:progression('已經開小的 KTo，遇到 4.5bb 再推的比例',facing,id=>rate(id,'R20','KTo'),
      '最後兩列的柱子變長，前面那張圖的組數卻縮得更快。','jam')},
    {title:'誰輸得起這 20bb？',paragraphs:[
      '這次換到 BTN 的位置。自己接輸就結束比賽，CO 推輸還有 20bb。要知道這筆差距有多大，先看兩家各拿 20bb 對押，拿掉前注、盲注等額外籌碼。',
      'ICM 用籌碼估計預期獎金。等額對押時，考慮獎金之後，打平勝率比單算籌碼的五成多出的部分，叫風險溢價。這張圖的箭頭從做決定的人指向對手。',
      '剩 152 人，CO 的風險溢價縮到約 2.6 個百分點，BTN 卻接近 16 個。換到真正的牌局，兩人已經投進去的錢不一樣，不能直接把這兩個數字加在跟注門檻上。'
    ],chart:chart('單挑打光，兩個方向的風險溢價',()=>[250,152].flatMap(n=>[
      [n+' 人 CO → BTN',premium('far',4,5,n)],[n+' 人 BTN → CO',premium('far',5,4,n)]]),
      '越接近錢圈，兩人對這一筆籌碼的評價越不一樣。',null,points)},
    {title:'把對手的 3bet 拆成兩半',paragraphs:[
      'BTN 沒有因為怕出局就把所有加注收起來。加到 4.5bb 的牌從 5.16% 增加到 10.34%。其中一部分準備跟到底，另一部分看到 CO 推回來就蓋。',
      '剩 152 人，KQo 有約 8.66 組加到 4.5bb，面對再推全蓋。AKo 約有 11.52 組走同一條路，卻全接。你手上的 K 會各擋掉四分之一。擋住 AKo 有利，擋住 KQo 卻少了一批壓著自己、原本可以逼走的牌。',
      '扣除 K 和 T 後，對手遇推的棄牌率兩次都在五成附近。再看真的被跟，KTo 對剩 250 人的跟注範圍約有 24.9% 攤牌權益，剩 152 人約有 28.6%。這些估計只扣自己的底牌，沒有回推前面蓋掉的暗牌。'
    ],chart:chart('CO 已拿 KTo，BTN 面對再推會蓋多少？',()=>[1,4].flatMap(i=>[
      [stages[i-1]+' 扣牌前',rate(catches[i],'F')],[stages[i-1]+' 扣牌後',against(catches[i],'KTo','F','share')]]),
      '把方向拆開看。能打掉多少牌是一件事，被跟時剩多少權益是另一件事。','fold')},
    {title:'還要贏過平跟這個選項',paragraphs:[
      '剩 250 人，賺到 9bb 的機會看起來很誘人。可是 KTo 推相對蓋牌仍然少約 0.22 個獎金 EV 單位，平跟也少約 0.17。對手有在蓋牌，這手還是得放棄。',
      '剩 180 人，還可以加到 9bb。再到 160 人，推比蓋好約 0.011，加到 9bb 好約 0.006。到了 152 人，連平跟都比蓋好約 0.136。推的優勢要改成和這個最好的替代選項比較，約多 0.035。',
      '把這條路和一開始直接推分開。剩 152 人，直接推跟先開小的 EV 只差約 0.00001，這種差距也可能來自求解收斂。比較值得練的是已經開小、又遇到 4.5bb 時，怎麼處理手上剩下的這一部分 KTo。'
    ],chart:chart('遇到 4.5bb，KTo 推到 20bb 相對棄牌的 EV',()=>rows(stages,i=>gap(facing[i+1],'KTo','R20','F')),
      '每一列都和同一階段的棄牌比較。這是錦標賽原解的 EV，跟只算籌碼時的 bb 分開看。','jam',ev)}
  ],
  transfer:'如果 BTN 的小 3bet 幾乎全是準備接的牌，還能用 KTo 推嗎？',
  resolution:'先把 KQo、A5s 這些原本會加了再蓋的牌找出來。如果對手把它們拿去平跟或直接棄牌，只留下 AKo 這類準備接的牌，KTo 推出去就很少能直接拿下 9bb。這時連平跟面對的範圍也變強，棄牌要一起放回來比較。',
  rule:'先問這手牌有多少會開小，再問其中多少會反推。最後看擋到的 K，究竟多擋了一批會接的牌，還是一批原本能被逼走的牌。'
};

const bubbleTables=[9572,9524,11588,11601];
const bigCold=bubbleTables.map(t=>'fu-'+t+'-HJ-BB');
const smallPush=bubbleTables.map(t=>'od-'+t+'-HJ-SB');
const alone=five('far','BB-HJ');
const shortRaise='fu-11588-HJ-R9.9-BB';
const eights={
  id:'core-coverage-eights',topic:'icm_threebet',focus:'88',
  title:'大盲拿 88，小盲這一推，為什麼讓你從全推變全蓋？',
  aim:'比較 HJ 開池後小盲蓋掉和推滿的兩種底池，分開算主池、邊池和出局風險',
  tags:[...bubble,'翻前','HJ','SB','BB','10bb','15bb','25bb','88','cold 4bet','邊池'],
  pressurePreset:{track:'far',remaining:160,hero:7,villain:3},
  nodeIds:[...bigCold,...smallPush,...alone,shortRaise,'fu-11601-HJ-back'],
  intro:'千人賽，HJ 25bb 開到 2bb，CO 和 BTN 都蓋，小盲把 10bb 全推出來。你在大盲有 15bb，拿 8❤️8☘️。小盲比你短，你可以輸給他一次。這樣有沒有理由加到 15bb，把 HJ 趕走？',
  question:'如果自己只想跟小盲單挑，什麼時候還值得冒著 HJ 跟進來的風險？',
  feedback:'固定八家的籌碼，還剩 250 人、180 人，88 每次都推。剩 160 人開始，這手直接蓋掉。把小盲的動作換成棄牌，88 卻一路推到剩 152 人。',
  sections:[
    {title:'先看輪到大盲時能做什麼',paragraphs:[
      'HJ 開到 2bb 是第一次加注，小盲推 10bb 是 3bet。大盲還沒主動投過錢，直接再加注，叫 cold 4bet。這一份解只有蓋掉跟推到 15bb 兩個選項。實戰還可以跟到 10bb，這裡沒有那個選項的 EV。',
      '第一個對照先固定住小盲推滿 10bb 的這一次。還剩 250 人，大盲約有 8% 會再推。剩 152 人，降到不到 4%。要判斷 88 什麼時候離開這段範圍，直接看推比棄多賺多少。',
      '剩 180 人，推還多約 0.19 個獎金 EV 單位。再少二十個人，變成少約 0.20。兩桌底池都一樣大，動作卻整個反過來。'
    ],chart:chart('小盲推滿，大盲拿 88 再推相對棄牌的 EV',()=>rows(stages,i=>gap(bigCold[i],'88','R15','F')),
      '零是各自那一桌的棄牌 EV。先找到決定翻過去的那兩站，再找變的是哪一家。','jam',ev)},
    {title:'如果小盲先蓋，88 還捨得蓋嗎？',paragraphs:[
      '假設 HJ 開了 2bb，小盲跟著前面的人一起蓋。桌上只有 4.5bb，你現在推，HJ 一蓋，整個底池就歸你。只算籌碼，88 推比平跟多賺約 1.19bb。',
      '換回接近泡沫的兩桌，即使 HJ 有能力把你淘汰，88 還是每次都推。剩 152 人，平跟比蓋好約 0.19，推又比平跟好約 0.04。只看到自己輸了會出局，不能解釋前面為什麼要蓋掉。',
      '差別是小盲一推，就算真的把 HJ 趕走，你也得跟小盲攤牌。再看一次桌上那 14bb，其中有 10bb 的主人已經不可能被你打掉。'
    ],chart:chart('同一手 88，先看小盲是否已經全下',()=>[2,3].flatMap(i=>[
      [stages[i]+' SB 蓋',gap(alone[i+1],'88','R15','F')],[stages[i]+' SB 推',gap(bigCold[i],'88','R15','F')]]),
      '每一對都在同一個階段，柱子表示大盲推相對棄牌的 EV。差別從輪到小盲的那一步開始。','jam',ev)},
    {title:'先假設 HJ 真的蓋掉了',paragraphs:[
      '大盲推出 15bb，HJ 蓋掉，多出的 5bb 退回。兩家各放 10bb，再加 HJ 的 2bb 和前注 1bb，共 23bb。大盲已經放了 1bb，現在多冒 9bb 的風險。只看籌碼，需要約 39.1% 權益。',
      '扣掉兩張 8，估計 88 對小盲推牌的單挑攤牌權益。剩 250 人約有 54.6%，到了剩 152 人，只剩 48.5%。小盲的 A9o 原本全推，最後一次一組都沒有推滿，99、TT 卻還是全推。',
      '假設只剩你跟小盲，這四次都高過 39.1%。但這個估計取的是小盲當時推進去的牌，沒有重建 HJ 最後蓋掉什麼，更沒把 HJ 跟進來的那些結果算進去。'
    ],chart:chart('只對小盲推滿 10bb 的牌，88 估計有多少攤牌權益？',()=>rows(stages,i=>against(smallPush[i],'88','R10')),
      '剩 160 人，小盲還有約 6.9% 加到 9.9bb 留一點。圖裡只算真的推滿的約 7.1%，兩段牌分開。')},
    {title:'真正會讓你出局的是哪一家？',potStudy:{id:'fu-11588-HJ-BB',calls:['HJ']},paragraphs:[
      '現在讓 HJ 改成跟。三家各有 10bb 加上前注，主池是 31bb。你跟 HJ 各有多出的 5bb，另外形成 10bb 邊池。小盲可以拿主池，卻沒有資格拿走你最後這 5bb。',
      '如果你輸給小盲，還是贏過 HJ，你會拿到 10bb 邊池。只要 HJ 打贏你，主池、邊池你都拿不到。大盲這 15bb 的出局風險，得把 HJ 放進來才看得清楚。',
      '剩 160 人往 152 人走，大盲對小盲等額打光的風險溢價反而下降。換成對 HJ，卻繼續上升。這兩筆各自以單挑等額對押做比較，不能相加當成三家底池的跟注門檻。'
    ],chart:chart('從大盲看兩個對手，打光各多需要幾個百分點？',()=>[160,152].flatMap(n=>[
      [n+' 人對 SB',premium('far',7,6,n)],[n+' 人對 HJ',premium('far',7,3,n)]]),
      '如果只拿較短的小盲當對手，連最後兩站的壓力變化方向都可能看反。',null,points)},
    {title:'88 蓋了，再往上一對呢？',paragraphs:[
      '剩 160 人，小盲推滿時，大盲的 99 約有九成會再推。推比棄只多約 0.021。換成小盲加到 9.9bb 的那次，99 幾乎全推，88 仍然全蓋。',
      '剩 152 人，99 也離開了，TT 才是每次都推的那一手。小盲的 99 還有六組。你拿 88 遇到它是小對打大對，拿 TT 就換成你在前面。',
      '大盲棄牌之後，HJ 對小盲這一推會跟約 35%。這一步卻是大盲已經推了 15bb。不能拿前一種跟注率替代後一種，去估自己究竟有幾次只需要跟小盲攤牌。'
    ],chart:chart('剩 152 人，對小盲全下再推的 EV',()=>['99','TT'].map(h=>[h,gap(bigCold[3],h,'R15','F')]),
      '從 88 換到 TT，小盲推的 99 就從領先你變成落後你。','jam',ev)}
  ],
  transfer:'如果 HJ 這次本來只會拿很強的牌開，看到小盲推就更應該讓大盲把他趕走嗎？',
  resolution:'先想他還有多少開了願意蓋的牌。若那一段變薄，你就更常得打三家底池。反過來，如果他開得很寬，又經常放棄，小盲的推牌也偏寬，才值得回查 88 和 99 這兩手。實戰若有跟到 10bb 的選項，還得估 HJ 之後再加注的機會。',
  rule:'桌上已經有人全下時，把還能被你打掉的牌和一定得攤牌的牌分開。最後再找出真正能讓你出局的那個人。'
};

const ftTags=['翻前','決賽桌','FT','ICM','風險溢價','RP','泡沫係數','BF','SB','BB'];
const btnTags=[...ftTags,'BTN','20bb','ATo','接全下'];
const tableIds=[1219,1382];
const seatIds=suffix=>tableIds.map(t=>'t'+t+'-'+suffix);
const tables=['第一桌','第二桌'];
const btn=seatIds('BTN'),bbCatch=seatIds('BB-BTN-jam');
const bbRaise=seatIds('BB-BTN'),btnCatch=seatIds('BTN-BB3-jam');

function bigAceShare(id,action){
  const range=opponentGroup(id,'ATo',action);
  const aces=range.kept.reduce((sum,r)=>sum+(/^A[KQJ]/.test(r.name)?r.w:0),0);
  return +(100*aces/range.weight).toFixed(2);
}

function callComparison(ids,other){
  return ['ATo',other].flatMap(h=>ids.map((id,i)=>[tables[i]+' '+h,gap(id,h,'C','F')]));
}

const button={
  id:'core-coverage-button',topic:'final_table',unit:'final-catch',focus:'ATo',
  title:'BTN 都推 20bb，大盲的 ATo 怎麼一桌全接、一桌全蓋？',
  aim:'從兩張決賽桌的籌碼分布，追到按鈕位直接推的牌裡還有多少組 AJ 以上',
  tags:[...btnTags,'77','open jam'],
  rotation:{id:'t1219',hero:7,villain:5,metric:'rp'},
  strategyStudy:'strategy/t1219/7/5/BB-BTN-jam/ATo/call',
  nodeIds:[...bbCatch,...btn],
  focusByNode:Object.fromEntries(btn.map(id=>[id,'AQo'])),
  intro:'八人決賽桌，前面蓋到 BTN，他直接推 20bb，小盲蓋。你在大盲拿 A♠️T🔷。第一桌你有 32bb，小盲有 17bb。第二桌你有 25bb，小盲則有整整 88bb。',
  question:'兩次都蓋得住 BTN，輸了也都還能繼續打。大盲只要記一張 20bb 的接推範圍就好了嗎？',
  feedback:'第一桌這手每次都接，第二桌全部放棄。第二桌就算把 T 換成跟 A 同花，也幾乎每次都蓋。先把兩桌完全一樣的部分算完，才知道還要比較什麼。',
  sections:[
    {title:'兩桌都只要補 19bb',paragraphs:[
      'BTN 推 20bb，小盲留下半個盲注，你放了 1bb，還有全桌前注 1bb。輪到你，桌上已經有 22.5bb。補 19bb，爭的是 41.5bb，只算籌碼需要約 45.8% 權益。',
      '第一桌輸掉還有 12bb，和開局的 CO 一樣多。第二桌輸了剩 5bb，整桌第二短的玩家開局有 15bb，目前最短也還有 12bb。光是輸完以後要拿幾個盲注繼續打，已經是兩個不同的情境。',
      '再看大盲對 BTN 等額打光的風險溢價。這個數字是雙方各拿 20bb 對押，考慮獎金後，打平需要的權益比五成高多少。第一桌約 8 個百分點，第二桌約 8.9 個。方向對得上，但還有另一個差別更容易漏掉。'
    ],chart:chart('小盲已蓋，大盲遇到 BTN 推 20bb 的跟注率',()=>rows(tables,i=>rate(bbCatch[i],'C')),
      '這是大盲真的遇到全下以後的跟注比例。兩桌遇到全下的機會本身也不同。','call')},
    {title:'先坐到按鈕位，看看兩個盲位',paragraphs:[
      '第一桌按鈕有 20bb，能把 17bb 的小盲淘汰。第二桌小盲變成 88bb，跟輸也還有 68bb，輪到按鈕輸掉就出局。在這一桌，按鈕連一個盲位都蓋不住。',
      '第一桌 BTN 加到 2bb 約 23.7%，第二桌還有 24.5%。直接推的變化比較大。第一桌 33 約有 95% 推，66 約 85% 推。換到第二桌，這兩手一次都不推，33 直接放棄，66 則是每次都開小。',
      '這兩桌本來的均碼也分別是 30bb 和 35bb，前面五家的籌碼一起換過。能確認的是同樣有 20bb，按鈕拿來全下的牌改變了，不能把全部差距算在小盲一個人身上。'
    ],chart:chart('前面都蓋到 BTN，直接推 20bb 的比例',()=>rows(tables,i=>rate(btn[i],'RAI')),
      '第一桌直接推的組合約是第二桌的六倍。下一步要看，哪些牌縮得比整段還快。','jam')},
    {title:'明明大 A 也少了，怎麼更容易撞到？',paragraphs:[
      '大盲手上是 ATo，先挑被 AJ、AQ、AK 壓住的情況。同花和不同花都算。遇到這些牌，就算翻牌來一張 A，你也常常需要再找一張 T 才追得過。',
      '拿 AQo 算一遍。原本十二組，手上有 A 就剩九組。第一桌 AQo 約一半推，扣完底牌大概剩 4.6 組。第二桌約三分之一推，剩約 3.1 組。單看組數，確實少了。',
      '把 AJ、AK 一起加進來，第一桌約 12.26 組，第二桌約 4.27 組。再看每一桌全部推的牌，扣掉 A 和 T 後，第一桌約有 106 組，第二桌卻只剩約 15 組。'
    ],chart:chart('大盲拿 ATo，BTN 推牌裡 AJ、AQ、AK 占多少？',()=>rows(tables,i=>bigAceShare(btn[i],'RAI')),
      '從差不多九組碰到一次，變成不到四組就會碰到一次。大 A 少了，其他牌少得更快。','jam')},
    {title:'同一批小口袋對，誰比較希望它們留下？',paragraphs:[
      '第一桌有不少 33、44、55。大盲拿 ATo，對這些牌有兩張高牌能追。拿 77 就更喜歡，因為兩家都沒進步時，你已經能贏。第二桌連 33、44 都不直接推，77 少了整整一批自己領先很多的對局。',
      '另外還要看會被 ATo 壓制的小 A。扣除自己兩張底牌後，A2 到 A9 占全下的比例約從 14% 降到 11%。同時比較一手牌在兩端多碰到誰，通常比只問對方的推牌範圍有多寬更有用。',
      '把每一手留下的組合乘上各自對戰的估計權益，再除以整段組數。下面只估兩家看完五張牌，平分底池各分一半，沒有算其他人已蓋掉的暗牌。'
    ],chart:chart('大盲單挑 BTN 的全下，估計攤牌權益',()=>['ATo','77'].flatMap(h=>
      btn.map((id,i)=>[tables[i]+' '+h,against(id,h,'RAI')])),
      '從第一桌換到第二桌，77 少掉約 5.4 個百分點，ATo 約少 2.7 個。兩手的損失來源不同。')},
    {title:'超過 45.8%，為什麼還要蓋？',paragraphs:[
      '第二桌 ATo 仍有約 50.8% 權益，77 約有 54.4%。只算籌碼都願意跟。可是一旦輸了，你從原本的 25bb 變成剩 5bb，贏到 46.5bb 增加的預期獎金，跟失去這 20bb 的代價不對稱。',
      '要精確比較，拿蓋牌以後的預期獎金當起點，再分別估跟贏、跟輸和平分時的全桌籌碼。這和前面各拿 20bb 對押不一樣，不能直接把風險溢價加在 45.8% 上。最後回到原解，比跟和蓋的 EV。',
      '有沒有一手往上一級就過了？第二桌 ATs 仍然幾乎全蓋，換成 AJo 卻有約 77% 接。像 A❤️8♠️3🔷2☘️7♠️ 這副公牌，ATo 對 AJo 輸在踢腳，自己也拿 AJo 就平分。'
    ],chart:chart('以蓋牌為基準，大盲接全下的 EV',()=>callComparison(bbCatch,'77'),
      '第一桌兩手都賺，第二桌兩手都虧。有效碼和要付的錢完全相同，仍然不能共用這兩張接推表。','call',ev)}
  ],
  transfer:'如果第二桌的 BTN 習慣直接推 33 到 66，卻把 AQo 全部拿去開小，應該先複習哪兩手？',
  resolution:'先回去看 77 和 ATo。77 多了幾對遠遠領先的牌，ATo 除了能對小口袋對抽兩張高牌，還少碰到 AQo。兩手都值得往跟注方向重算，能不能跨過零，還要看對方多推和少推各幾組。',
  rule:'看到短碼直接推，先算自己要補多少，再站到他的位置看身後有誰。回到自己手上，找出最希望對手留下來、卻可能改成開小或棄牌的那幾手。'
};

// Preserve the original weights of all other hands. This estimates showdown
// equity against a different mix, without re-solving either player's choices.
function equityWithout(id,hero,code,dropped){
  const keep=opponentGroup(id,hero,code).kept.filter(r=>!dropped.includes(r.name));
  return +(100*keep.reduce((sum,r)=>sum+r.w*r.eq,0)/keep.reduce((sum,r)=>sum+r.w,0)).toFixed(2);
}

const defend={
  id:'core-coverage-defend',topic:'final_table',unit:'final-catch',focus:'ATo',
  title:'BTN 都接四分之一的全下，ATo 怎麼整批換掉了？',
  aim:'反過來讓大盲推，確認小開剩多少手牌、大盲用哪一段牌推，以及泡沫係數能解釋多少',
  tags:[...btnTags,'A9s','3bet jam','AKo'],
  rotation:{id:'t1219',hero:5,villain:7,metric:'bf'},
  strategyStudy:'strategy/t1219/5/7/BTN-BB3-jam/ATo/call',
  nodeIds:[...btnCatch,...btn,...bbRaise],
  focusByNode:Object.fromEntries(bbRaise.map(id=>[id,'AKo'])),
  intro:'同樣兩張決賽桌，這次把 A♠️T🔷 發到 BTN。你有 20bb，開到 2bb，小盲蓋，大盲直接推。第一桌小盲 17bb、大盲 32bb。第二桌小盲 88bb、大盲 25bb。兩次輸了你都會出局。',
  question:'如果事先知道兩桌的 BTN 都會跟約四分之一，你會把哪幾手放在那四分之一裡？',
  feedback:'第一桌遇到推，ATo、A9s 都接。第二桌兩手一起蓋掉。更有趣的是，第二桌面對大盲打光的泡沫係數還比較低。先看看這個四分之一各是從哪些牌裡挑的。',
  sections:[
    {title:'這次跟到 20bb，價格和上一手一樣嗎？',paragraphs:[
      '小盲留下半個盲注，前注 1bb，加上兩家各放 20bb，最後還是 41.5bb。你在 BTN 已經放了 2bb，現在再補 18bb，籌碼打平需要約 43.4% 權益。換成大盲接 BTN 推，當時只先放了 1bb，要補 19bb。',
      '兩桌遇到推以後的整體跟注比例相差不到半個百分點。如果要檢查自己能不能把兩桌放在一起學，第一件事應該是確認分母。',
      '先前直接推的那些牌，現在不會再決定一次。這裡的分母只剩當初開到 2bb 的範圍。'
    ],chart:chart('BTN 已開到 2bb，面對 BB 全下的跟注率',()=>rows(tables,i=>rate(btnCatch[i],'C')),
      '兩個比例很接近。先不要把某一張跟注表套到另一桌，回頭看看哪些牌才有機會遇到這一推。','call')},
    {title:'ATo 的兩個決定要分開看',paragraphs:[
      '第一桌，十二組 ATo 約有 85% 已經開推，留下約 1.77 組開小。遇到 BB 推，每一組都接。第二桌反過來，開到 2bb 的 ATo 約有 9.55 組，這整批卻都不接。',
      '所以第一桌的接推表雖然有整格 ATo，大盲真正推進去的時候，對面能跑出來的 ATo 還不到兩組。第二桌想檢查自己會不會接太多，碰到這一手尤其要小心。',
      '會不會只是兩桌 ATo 一開始的分配不同？拿 A9s 再驗證一次。兩桌的 A9s 都是四組全部開到 2bb，遇推卻也從全接變成全蓋。下一個要查的是對手。'
    ],chart:chart('十二組 ATo，會先開到 2bb 的組數',()=>rows(tables,i=>handCombos(btn[i],'ATo','R2')),
      '接推率回答的是最後的決定。組數告訴你這個決定扮演多大的角色。','raise',' 組')},
    {title:'泡沫係數的方向，先寫對再比較',paragraphs:[
      '泡沫係數（BF）衡量輸掉一筆籌碼會損失多少期望獎金，除以贏到同樣多的籌碼能增加多少期望獎金。從 BTN 看 BB，第一桌約 1.67，第二桌約 1.57。第二桌輸滿的代價相對於贏滿，確實比較低。',
      '反過來看 BB，第一桌約 1.38，第二桌約 1.43。大盲本身輸掉這手以後還能拿幾個盲注繼續打，也會影響他願意選哪些牌推。',
      '兩桌大盲面對 2bb 開池，一桌約推 9.3%，一桌約推 10.4%。第二桌推得還稍微多一點。這兩個線索都沒有直接告訴你，ATo 為什麼反而要蓋。'
    ],chart:chart('同樣打 20bb，從兩個位置看泡沫係數',()=>tableIds.flatMap((t,i)=>[
      [tables[i]+' BTN → BB',pressure(t,5,7,'bf')],[tables[i]+' BB → BTN',pressure(t,7,5,'bf')]]),
      '每次只讀一個方向。這個倍數用來比較等量得失，沒有指定對手會拿哪些牌打光。',null,' 倍')},
    {title:'大盲不加到 5bb 的 AKo 跑去哪裡了？',paragraphs:[
      '第一桌，大盲的 AA、KK、QQ、AKo 都拿去加到 5bb。你遇到他推 20bb 時，反而不會碰到這幾手。像 K4s 幾乎全推，TT 也幾乎全推。這段全下範圍裡有不少能接受攤牌、又很樂意打掉兩張高牌的口袋對，最強的幾手卻留在小加注裡，還有機會等你再推回來。',
      '第二桌 AA、KK 一樣留在 5bb。AKo 卻有約 8.91 組改推，AQo 也從 7.1 組增加到將近十二組。原本只有約 9% 推的 K9s 也全推。新進來的兩種牌，一種壓住 ATo，另一種反而落後。',
      '拿著 ATo，對 AJ、AQ、AK 這一段的攤牌權益約 27%。扣除底牌再加權，這一段從約 10.62 組增加到 21.53 組。放回整段大盲推牌，ATo 的估計權益從 56.1% 降到 50.9%。'
    ],chart:chart('BTN 拿 ATo，BB 的全下裡 AJ、AQ、AK 占多少？',()=>rows(tables,i=>bigAceShare(bbRaise[i],'R20')),
      '整體推牌只多一個百分點左右，裡面壓住 ATo 的大 A 卻接近原本的兩倍。','jam')},
    {title:'換回同花的 A，能不能補上這個差距？',paragraphs:[
      '對第二桌大盲的推牌，ATo 約有 50.9% 權益，A9s 約 51.3%。把踢腳降一級，靠同花機會補回了一些。兩手都超過單算籌碼的 43.4%，考慮淘汰風險後仍然不夠。',
      '再把 A9s 換成 ATs。這回估計權益升到約 53.6%。跟注比蓋牌好約 0.016 個原解單位，開始有九成會接。另一個能接的是 AJo，跟注比蓋牌好約 0.041。',
      '前面算的權益只估兩家看完五張公牌，沒有重建已棄牌對手的底牌。接近分界的牌也會受求解精度影響。比起記住 ATs 剛好接九成，把 A9s、ATo、ATs 三手放在一起，會比較容易發現自己的跟注多了哪一排。'
    ],chart:chart('BTN 開小遇推，跟注相對棄牌的 EV',()=>callComparison(btnCatch,'A9s'),
      '先開小的組數相同，A9s 一樣反轉。兩個位置之間的風險和對手拿來推的牌，都要重新估。','call',ev)},
    {title:'把大盲的 AKo 放回小 3bet，再算一次',paragraphs:[
      '假設你觀察到第二桌的大盲拿 AKo 一律加到 5bb。只要覺得這個觀察有把握，就能先做個小實驗。從他的全下範圍拿掉 AKo，其他牌的組數保留，重新計算 ATo 的攤牌權益。',
      '假如 AQo 也跟著改成小 3bet，ATo 會進一步增加到約 54.8%。反過來，如果他連 K4s、K9s 也不推，改用這兩手跟注，ATo 就會少掉一些本來領先的對局。',
      '這個算法適合複盤時找出哪個觀察最值得驗證。原解裡的跟注 EV 只對應原來的範圍。改完以後只有新的攤牌權益，還沒有新的獎金 EV。'
    ],chart:chart('只改第二桌 BB 推的牌，ATo 的攤牌權益',()=>[
      ['原來的範圍',against(bbRaise[1],'ATo','R20')],
      ['拿掉 AKo',equityWithout(bbRaise[1],'ATo','R20',['AKo'])],
      ['再拿掉 AQo',equityWithout(bbRaise[1],'ATo','R20',['AKo','AQo'])],
      ['再拿掉兩手 K',equityWithout(bbRaise[1],'ATo','R20',['AKo','AQo','K4s','K9s'])]],
      '每一列接續上一列。只移走 AKo，約多 1.5 個百分點。多拿走的牌如果原本就領先不了你，效果反而會抵銷一部分。')}
  ],
  transfer:'如果只看到第二桌的大盲幾次拿 AA、KK 加到 5bb，能把 ATo 換回跟注嗎？',
  resolution:'這兩手在原解裡本來就沒有直接推。真正有用的線索是 AKo、AQo 在兩個尺寸之間怎麼分配。尤其拿 AQo 推跟加到 5bb，對兩桌的 ATo 有很不一樣的影響。還沒看過的部分先保留原來的假設。',
  rule:'兩桌接推率一樣，先檢查自己開小時留下幾組，再檢查對方用小 3bet 留下哪些強牌。兩邊都要從前一個動作往後讀。'
};

const blindOpens=['t17311-SB','f17465-SB','t17636-SB','f17638-SB'];
const chipBlinds=['c10-SB','f10130-SB','s17636-SB','f8051-SB'];
const blindCalls=['t17311-BB-SB-jam','t17636-BB-SB-jam'];
const bigStacks=['BB 10bb','BB 11bb','BB 15bb','BB 45bb'];
const tens={
  id:'core-coverage-tens',topic:'final_table',unit:'final-four',focus:'T4s',
  title:'小盲都剩 10bb，為什麼有一桌推七成七，另一桌只推四成半？',
  aim:'比較四張決賽桌的大盲接推代價，從 T3s 到 T6s 逐手看小開、推跟棄牌怎麼分配',
  tags:[...ftTags,'盲戰','BvB','10bb','11bb','15bb','45bb','T4s','K5s','ChipEV'],
  rotation:{id:'t17311',hero:6,villain:7,metric:'rp'},
  strategyStudy:'strategy/t17311/6/7/SB/T4s/jam',
  nodeIds:[...blindOpens,...blindCalls,...chipBlinds],
  focusByNode:Object.fromEntries(blindCalls.map(id=>[id,'K5s'])),
  intro:'八人決賽桌，每個人都是 10bb，前面蓋到你在小盲拿 T♠️4♠️。假如這手打算推，換到下一桌，你還有 10bb，大盲變成 11bb，另外五個人都比你短。這時候會不會想把手上的牌先蓋掉，等短碼出局？',
  question:'如果自己有這麼多理由不想打光，大盲看到你推，會不會也有同樣的顧慮？',
  feedback:'這兩桌小盲拿 T4s 都全推，整段範圍也都有四分之三左右直接推。把大盲換成有 45bb，其他人的籌碼也換了，小盲卻改成拿 T4s 開小。一起比較四桌，最值得先算的是對面輸了還剩多少。',
  sections:[
    {title:'先拿全桌等碼當起點',paragraphs:[
      '第一桌八家都是 10bb，小盲推、大盲跟，一定有人出局，除非平分。第二桌就是剛才那一手。前面六家分別有 8、7、9、24、5、6bb。你是第三深，大盲 11bb 是第二深。',
      '第三桌，小盲 10bb 成了全桌最短的，大盲 15bb 第二短。第四桌把同樣八份籌碼重新排過，大盲換成 45bb，第二短的 15bb 已經坐到 UTG 蓋掉了。',
      '四桌的小盲推滿都只能放入 10bb。單算 ChipEV，四桌直接推的比例約在 46% 到 50% 之間。換成決賽桌，最大的差距卻超過三十個百分點。'
    ],chart:chart('小盲有 10bb，前面都蓋到自己時直接推多少？',()=>rows(bigStacks,i=>rate(blindOpens[i],'R10')),
      '在第二桌，五個短碼沒有阻止小盲拿四分之三的牌先推。要理解這個數字，得看第二深的那個人為什麼會怕。','jam')},
    {title:'跟輸留 1bb，和跟輸留 35bb',paragraphs:[
      '第二桌大盲只要蓋牌，盲注交出去之後還有 10bb，仍然比那五家深。跟輸卻會從第二深變成只剩 1bb，五個短碼一口氣全部跑到他前面。',
      '第四桌的大盲輸了還有 35bb，短碼一個也沒追上來。看他為了補償獎金風險，等額打光比五成多需要多少勝率。第二桌約 13.4 個百分點，第四桌只剩約 2.7 個。',
      '再回頭看第二桌小盲自己。推輸就出局，風險溢價更高，約 14.9 個百分點。但大盲不接，你就能收下盲注與前注。這個機會只有主動推的那一家才有。'
    ],chart:chart('從大盲看小盲，等額打光的風險溢價',()=>rows(bigStacks,i=>pressure([17311,17465,17636,17638][i],7,6)),
      '四次都只比較這兩家各拿 10bb 對押。真正的跟注還有盲注和前注，不能把圖上的數字直接加到跟注價格上。',null,points)},
    {title:'拿一手 K5s，真的會比較敢接嗎？',paragraphs:[
      '回頭挑兩張有收錄大盲回應的桌子。第一桌 BB 有 10bb，第三桌有 15bb。小盲推 10bb，兩次大盲都要補 9bb 爭 21bb，籌碼打平需要約 42.9%。',
      '先看第一桌。小盲推得很寬，K5s 對這批牌的攤牌權益約有 53.6%。第三桌小盲少推很多，K5s 權益降到約 49.6%。只憑這兩個數字，應該會覺得第一桌比較好接。',
      '結果剛好相反。第一桌大盲拿 K5s 每次都蓋，第三桌每次都接。第一桌跟輸就結束比賽，第三桌還有 5bb。整體接推率也從約 21% 增加到 33%。'
    ],chart:chart('大盲拿 K5s 接小盲 10bb，相對棄牌的 EV',()=>blindCalls.map((id,i)=>[
      bigStacks[i*2],gap(id,'K5s','C','F')]),
      '攤牌權益比較高的那桌，跟注的 EV 卻在零以下。誰的籌碼少到會被淘汰，得和對手怎麼推一起看。','call',ev)},
    {title:'不想推，就只能放棄這手嗎？',paragraphs:[
      '最後回到你在小盲拿 T4s 的決定。前三桌每次都推。第四桌的 45bb 大盲卻讓 T4s 約有 99% 改成開到 2bb。推比棄少約 0.007，開小仍比棄多約 0.002。',
      '從 T3s 開始，一張一張把第二張牌往上換。T3s 幾乎全蓋，T4s 和 T5s 大多開小，到了 T6s 又全部直接推。開小有機會只花多出的 1.5bb 就讓大盲蓋牌。大盲有能力繼續，你也仍然可以面對再加注放棄。',
      'T6s 還多一種用兩張底牌一起做成順子的方式。拿 T♠️6♠️，公牌 9❤️8🔷7☘️ 就有順子。換 T♠️5♠️ 還是聽兩頭。這個例子能幫忙記住差別，沒有把推牌的整段 EV 都歸給這一種牌面。'
    ],chart:chart('BB 有 45bb，小盲推滿和開到 2bb 的 EV 差',()=>['T3s','T4s','T5s','T6s'].map(h=>[h,gap(blindOpens[3],h,'R10','R2')]),
      '正數是推比較好。負數只表示開小贏過推，像 T3s，還有一個更好的選項叫棄牌。','jam',ev)},
    {title:'再把決賽桌的獎金拿掉',paragraphs:[
      '第三桌和第四桌用同樣的八份籌碼，小盲都是最短的。先只算籌碼，前面一路棄牌，剩下小盲和大盲兩個人。大盲就算有 45bb，也只能跟你打 10bb。',
      '換回這兩桌的 ChipEV 解，小盲拿 T4s 都幾乎每次直接推。看整段範圍，連補半個盲注進去的 limp 也都接近 26%。決賽桌這兩桌的 limp 卻都只有約 0.1%。',
      '還有一個比較細的限制。前兩桌的小加注是 2.25bb，後兩桌則是 2bb。要單看大盲從 15bb 換到 45bb 時，手上的 T4s 怎麼分，就用後兩桌，至少還能把小開的價格固定住。'
    ],chart:chart('固定兩桌，小盲拿 T4s 直接推多少？',()=>[2,3].flatMap(i=>[
      [bigStacks[i]+' 籌碼',rate(chipBlinds[i],'RAI','T4s')],[bigStacks[i]+' 決賽桌',rate(blindOpens[i],'R10','T4s')]]),
      '大盲多出來的 30bb 不會增加單挑能贏的底池，卻能改變他接輸之後在決賽桌的位置。','jam')}
  ],
  transfer:'遇到 45bb 的大盲，開 2bb 他常常直接推回來，T4s 還值得開嗎？',
  resolution:'先看他是少跟、多推，還是把原本要蓋的牌也拿來推。後一種會讓你少掉直接收池的機會。T4s 開小只比蓋牌好一點，這種牌可以先檢查。T6s 原本就推，對手面對小開怎麼反擊，跟他願不願意接全下得分開看。',
  rule:'自己剩 10bb，除了算輸了會不會出局，再把同樣的 10bb 從大盲那一疊扣掉。他會因此被幾個人超過，往往能解釋你為什麼還有機會先推。'
};

const bountyTags=['翻前','ICM','PKO','累進賞金','25% left','非對稱','SB','36bb'];
const formats=['一般賽','PKO'];
const smallThree=['cold-9765-CO-SB','cold-9370-CO-SB'];
const fourBet=['cold-9765-CO-back','cold-9370-CO-back'];
const smallCatch=['cold-9765-CO-catch','cold-9370-CO-catch'];
const wheel={
  id:'core-coverage-wheel',topic:'pko',unit:'pko-open',focus:'A5s',
  title:'A5s 對上更強的推牌，怎麼反而從全蓋變成全接？',
  aim:'從小盲的 3bet 追到 CO 推滿 24bb，分開看拿得到的賞金、手牌權益和實際跟注價值',
  tags:[...bountyTags,'CO','24bb','3bet','4bet','接全下','A5s','A9o'],
  bountyStudy:{id:smallCatch[1],hand:'A5s',metric:'call'},
  nodeIds:[smallCatch[1],smallCatch[0],...smallThree,...fourBet,'p25-CO','i25a-CO'],
  focusByNode:Object.fromEntries(fourBet.map(id=>[id,'KQo'])),
  intro:'千人賽還剩 250 人，CO 24bb 開到 2bb。你在小盲有 36bb，拿 A♠️5♠️ 加到 6.5bb，大盲蓋，CO 直接推滿。一般賽打到這裡 A5s 全蓋，換成累進賞金賽，卻每次都接。',
  question:'會不會是賞金賽的 CO 推了更多弱牌，才讓 A5s 接得下來？',
  feedback:'先把兩桌的 A5s 分別拿去對付 CO 的推牌。賞金賽這一手的攤牌權益還少了約 2.3 個百分點。答案得從小盲自己怎麼走到這裡，以及贏了還可以拿到什麼開始找。',
  sections:[
    {title:'「A5s 全接」指的是四組裡的哪幾組？',paragraphs:[
      '先退回 CO 剛開池的時候。小盲拿到 A5s，還有平跟、加到 6.5bb、直接推和棄牌可以選。這兩份解最常做的都是平跟，一般賽約 76%，賞金賽約 71%。',
      '一般賽約 23% 的 A5s 加到 6.5bb，賞金賽則有約 29%。四組乘上各自的出手比例，分別只剩 0.93 組和 1.15 組。前面平跟的那些牌，不會再遇到這次四推。',
      '兩個情境的八家籌碼和位置相同。兩種比賽的獎金結構、其他桌的碼量分布和對手採用的策略仍然可能不同。先把能核實的部分分開比較。'
    ],chart:chart('小盲拿 A5s，加到 6.5bb 的組數',()=>rows(formats,i=>handCombos(smallThree[i],'A5s','R6.5')),
      '每格都是原來四組裡拿來 3bet 的部分。考慮接全下時，分母縮到這裡。','raise',' 組')},
    {title:'CO 還留 0.1bb 時算不算？',paragraphs:[
      'CO 開到 2bb，大盲也已經蓋了。這時他可以蓋、跟，或再加注。賞金賽這份解還多了一個加到 23.9bb 的選項。只差 0.1bb，為什麼還要單獨拿出來？',
      '小盲跟到 23.9bb，CO 並沒有出局，還有籌碼可以在下一街放。跟到 24bb，CO 已經推滿，贏下整個底池就能確定淘汰他。小盲現在只剩跟或蓋，得用這一段牌來估。',
      '一般賽的 CO 約有 33% 直接推滿，賞金賽約 26%。像 55，原本有約 95% 推滿，在賞金賽卻只剩 19%，約 73% 拿去平跟。'
    ],chart:chart('CO 已經開小，面對 6.5bb 再加注的比例',()=>[
      ['一般賽推滿',rate(fourBet[0],'R24')],['PKO 留 0.1',rate(fourBet[1],'R23.9')],['PKO 推滿',rate(fourBet[1],'R24')]],
      '先確認自己面對的是最後一根柱子。把前一根也加進來，等於把兩個不同決定混在一起。',['jam','raise','jam'])},
    {title:'哪些原本領先的牌變少了？',paragraphs:[
      '小盲拿著 A♠️5♠️，遇到 KQo，兩家都沒中牌時往往是你贏。遇到 AJo，卻常常連翻牌中 A 都還落後。拿 KQo 和 AJo 分開看，兩種牌各走掉多少組？',
      'KQo 沒有被你擋到。十二組乘上一般賽約 95% 的全下率，約有 11.4 組。賞金賽只剩 7.14 組。AJo 扣掉手上的 A 後，則是從九組減少到約八組。你希望留下的 KQo 少得比較多。',
      '把 AJ、AQ、AK 的同花和不同花合計，扣完自己的兩張牌，它們占整段全下的比例從約 30% 增加到 37%。現在再放回其他組合，估算兩家看完五張牌的平均底池份額。'
    ],chart:chart('小盲拿 A5s，對 CO 推滿的估計攤牌權益',()=>rows(formats,i=>against(fourBet[i],'A5s','R24')),
      '一般賽攤牌權益較高，實際跟注 EV 卻比較差。還有一筆價值沒有算進來。')},
    {title:'贏的時候才多拿到一筆賞金',paragraphs:[
      '桌上有 CO 的 24bb、小盲的 6.5bb、大盲的 1bb 和前注 1bb，合計 32.5bb。小盲補 17.5bb，最後底池 50bb。只算籌碼，打平需要 35%。',
      '小盲輸了還有 12bb，CO 沒辦法領走你的賞金。你贏了卻能淘汰 CO。原解把這筆賞金換算成 3.674bb。先假設每顆籌碼等值、沒有平手，贏才有賞金，打平需要 17.5 除以 53.674，約 32.6%。',
      '這只是方便估價的算法。平分底池通常沒有人被淘汰，不能把一半賞金配給每一方。更重要的是，剩下 12bb 和贏到 62bb，後續能得到的預期獎金也不同。'
    ],chart:chart('同一筆 17.5bb，兩種簡化算法的打平勝率',()=>[
      ['只算籌碼',100*17.5/50],['加上賞金試算',+(100*17.5/(50+nodes[smallCatch[1]].bounties[4])).toFixed(2)]],
      '賞金放進贏了能拿到的那一邊。真的跟輸，17.5bb 還是得付，不能事先把成本扣掉。')},
    {title:'那 A9o 也有 33% 多，為什麼不接？',paragraphs:[
      '先看 A5s 自己。一般賽的估計攤牌權益有 38.8%，高過 35% 的籌碼價格，接卻比蓋少約 0.27 個獎金 EV 單位。換成賞金賽，權益掉到 36.5%，跟注反而多約 0.17。單靠勝率高低已經會排反。',
      '接著把 A5s 換成 A9o。面對同一批賞金賽推牌，A9o 有約 33.4% 權益。即使高過剛才試算的 32.6%，完整解仍然蓋掉。換成 ATo，約 35.9%，才又全部跟。',
      'A9o 的踢腳比較大，輸在哪裡？遇到 77，A9o 有兩張高牌，約有 43.5% 權益，比 A5s 的 34.2% 好得多。遇到 AJo，兩手都被壓制，A9o 卻只剩約 27% 權益，A5s 還有約 33%。除了兩張同花的好處，翻牌出 2、3、4 時，A5s 還能同時用上兩張底牌湊成順子。'
    ],chart:chart('小盲接 CO 四推，相對棄牌的 EV',()=>[
      ['一般賽 A5s',gap(smallCatch[0],'A5s','C','F')],
      ...['A5s','A9o','ATo'].map(h=>['PKO '+h,gap(smallCatch[1],h,'C','F')])],
      '同一份賞金讓贏牌變得更有價值，沒辦法替每一種手牌保證跟注會賺。','call',ev)}
  ],
  transfer:'假如對手把 KQo 都改成平跟小盲的 3bet，頭上的賞金一樣多，A5s 要不要照樣全接？',
  resolution:'把那約七組 KQo 從全下裡移走，少掉的是 A5s 約有六成權益的對局。先重算剩下的組合再看價格。若對手同時連 AJo 也不推，少碰到被壓制的牌又會抵銷一部分影響。觀察要細到是哪類牌換了打法。',
  rule:'算賞金之前先確認能淘汰誰。再把這一手真的需要跟到底的範圍挑出來，避免把留 0.1bb 的牌也算進去。'
};

const squeezeNodes=['sqi25a-BTN-SB-BB','sqp25-BTN-SB-BB'];
const smallFlat=['sqi25a-BTN-SB','sqp25-BTN-SB'];
const facingEight=squeezeNodes.map(id=>id+'-raise');
const closeEight=facingEight.map(id=>id+'-F');
const pushed=squeezeNodes.map(id=>id+'-jam');
const closePush=pushed.map(id=>id+'-F');
const squeeze={
  id:'core-coverage-squeeze',topic:'pko',unit:'pko-open',focus:'QTs',
  title:'大盲擠壓到 8.5bb，BTN 不想跟的 QTs，小盲怎麼全跟？',
  aim:'把 QTs 輪流發給三個位置，分清楚誰能再加注、誰可以結束行動，以及誰能拿到賞金',
  tags:[...bountyTags,'BTN','BB','32bb','34bb','squeeze','擠壓','QTs','K9s'],
  bountyStudy:{id:facingEight[1],hand:'QTs',metric:'call'},
  nodeIds:[facingEight[1],facingEight[0],...smallFlat,...squeezeNodes,...closeEight,...pushed,...closePush],
  intro:'千人 PKO 還剩 250 人。BTN 32bb 開到 2bb，SB 36bb 跟，大盲有 34bb，加到 8.5bb。假設你在 BTN 拿 Q❤️T❤️，會怎麼做？換一手牌，前面動作都一樣，BTN 蓋了，現在 Q❤️T❤️ 發到小盲。',
  question:'兩個位置都已經放了 2bb，桌上都是 13.5bb。按鈕位翻後還有位置，為什麼反而是小盲跟得比較乾脆？',
  feedback:'BTN 有約 58% 放棄，剩下跟。小盲只要等到 BTN 蓋掉，原本拿來平跟的 QTs 就全部再跟一次。先分開兩個人的決定，最後再把同一手牌發給大盲。',
  sections:[
    {title:'同樣多付 6.5bb，買到的機會一樣嗎？',paragraphs:[
      '大盲前面有一個人開池、一個人先跟，這時候再加注就叫擠壓。這一手大盲加到 8.5bb，加上兩家各 2bb 和前注 1bb，現在有 13.5bb。多付 6.5bb，下一刻底池就有 20bb。',
      '輪到 BTN 時，小盲還能蓋、跟或再加注。你決定補錢，卻不一定有機會看到翻牌。換成 BTN 已經蓋，輪到小盲補錢，這次再也沒有人能加注，翻牌一定會發出來。',
      '在這份賞金賽的解裡，小盲一開始拿 QTs 約 98.6% 平跟，約有 3.94 組能走到這一步。以下算的第二次跟注率，只看前面已經先跟的手牌。'
    ],chart:chart('面對 8.5bb，兩個位置拿 QTs 跟多少？',()=>[
      ['BTN 先決定',rate(facingEight[1],'C','QTs')],['BTN 蓋後的 SB',rate(closeEight[1],'C','QTs')]],
      '付同樣的錢，小盲能確定只和大盲兩個人看翻牌，按鈕位還有一關要過。','call')},
    {title:'先讓按鈕位有機會推回去',paragraphs:[
      '把同桌碼量換成一般賽，BTN 的 QTs 約有 95.5% 推滿 32bb。只要兩家都蓋，現在就能拿下 13.5bb。假如對手願意把 A 高、K 高打到 8.5bb 再放棄，Q 高就有機會把目前領先自己的牌趕走。',
      '回到 PKO。BTN 最短，推滿 32bb 也沒有辦法在這手淘汰任何一家。反過來看，兩名對手卻都能拿你的賞金。自己先推所承擔的風險，跟推成功能多拿到的獎勵，分在不同人身上。',
      '原解裡推到底已經比蓋少約 0.21。留 0.1bb、只加到 31.9bb 也差不多。真正很接近的是平跟和棄牌，只差約 0.006。不要因為平跟的 EV 稍高，就把 58% 的棄牌解讀成另一套策略，這種小差距可能有收斂誤差。'
    ],chart:chart('BTN 拿 QTs，面對 8.5bb 各自比蓋好多少？',()=>facingEight.flatMap((id,i)=>[
      [formats[i]+' 跟',gap(id,'QTs','C','F')],[formats[i]+' 推',gap(id,'QTs','R32','F')]]),
      '兩種賽制各自和棄牌比較。一般賽跟和推都賺，賞金賽最先失去吸引力的是再推。',paired,ev)},
    {title:'大盲自己的 QTs，為什麼還是願意推？',paragraphs:[
      '回到大盲剛看見前面兩個 2bb 的時候。大盲 34bb，能淘汰 BTN，卻淘汰不了 36bb 的小盲。你可以只補 1bb 進去看翻牌，也可以加到 8.5bb，或推滿 34bb。',
      '兩種賽制的大盲拿 QTs 都每次直接推。換成 K9s，一般賽推，PKO 卻全跟。想找原則，可以先把推的 EV 減掉只補 1bb 的 EV。跟很便宜的時候，就算有機會拿到 BTN 的賞金，也未必每一手同花牌都值得放棄平跟。',
      '再看拿去加到 8.5bb 的牌。一般賽大盲的 J5o 有約 7.45 組走這條路，PKO 只剩約 2.17 組，卻多了約 4.75 組 Q6o。這幾手翻到 Q 或 J，對同花 QJ、QT 的影響都不一樣。兩套解的對手範圍也跟著變，無法單獨歸因給賞金。'
    ],chart:chart('大盲自己選擠壓全下，跟只補 1bb 比',()=>['QTs','K9s'].flatMap(h=>
      squeezeNodes.map((id,i)=>[formats[i]+' '+h,gap(id,h,'R34','C')])),
      '兩組牌都能在兩家棄牌時收下底池。平跟本身的價值一高，改推需要補回的就更多。','jam',ev)},
    {title:'最後一個決定的人能留下哪些牌？',paragraphs:[
      '再把 Q❤️T❤️ 放回小盲。BTN 蓋掉，補 6.5bb，翻牌底池 20bb。大盲後面還有 25.5bb，小盲有 27.5bb。小盲雖然必須先行動，卻能在後面把大盲淘汰，自己輸滿還有 2bb。',
      '回頭看大盲那批 Q6o。手上有一張 Q，原本十二組剩九組，乘上加到 8.5bb 的比例，約有 3.57 組。翻牌 Q♠️8🔷3☘️，兩家都中頂對，小盲的 T 就能贏 6。碰到大盲拿 KQs，就換成自己被壓住。',
      '先保留對手這整段牌，小盲拿 QTs 跟注，一般賽比蓋少約 0.011，PKO 比蓋多約 0.041。換成 QJs，賞金賽多約 0.11。兩手都跟，賺的幅度卻不同。'
    ],chart:chart('BTN 蓋後，小盲拿 QTs 跟到 8.5bb 相對棄牌的 EV',()=>rows(formats,i=>gap(closeEight[i],'QTs','C','F')),
      '現在只是付錢看翻牌，還沒有任何人出局。大盲頭上的賞金不能直接算進這 20bb。','call',ev)},
    {title:'小盲蓋得住大盲，現在能不能跟滿？',paragraphs:[
      '假如大盲當初直接推 34bb，小盲等到 BTN 蓋掉，現在要再付 32bb。兩家各 34bb，加上 BTN 的 2bb 和前注 1bb，共 71bb。只算籌碼需要約 45.1% 權益。',
      '估計 QTs 對大盲這批推牌約有 44.1% 權益。假設籌碼等值、沒有平手，贏了還能領到折合 6.123bb 的賞金，簡化的門檻降到約 41.5%。看起來能跟，原解卻每次都蓋。',
      '拿全部籌碼去跟，輸了只剩 2bb，這筆代價沒辦法光靠把賞金放進底池算清楚。換成前面只加到 8.5bb，你可以先看三張牌，遇到不合適的牌面還有選擇。'
    ],chart:chart('PKO 的大盲推滿，拿 QTs 跟相對蓋牌的 EV',()=>[
      ['BTN 先決定',gap(pushed[1],'QTs','C','F')],['BTN 蓋後的 SB',gap(closePush[1],'QTs','C','F')]],
      '只補到 8.5bb，小盲很樂意跟。改成跟到底，就算確定是單挑，也每次放棄。','call',ev)}
  ],
  transfer:'如果 BTN 面對 8.5bb 先跟了，小盲還能照著剛才的 QTs 全跟嗎？',
  resolution:'多一家付 6.5bb，小盲補完的底池變成 26.5bb，價格變好。可是同一張 Q 高翻牌，還得考慮 BTN 手上的 Q 和踢腳。這裡的解只驗證 BTN 蓋後的小盲決定。再碰到三家都要看翻牌，先保留這個差別，別沿用單挑的頻率。',
  rule:'先算補錢之後還有誰能再加注，再看往後真能淘汰哪一家。能接一個小尺寸，和願意一次跟到底，是兩件要分開估的事。'
};

export const tournamentBoundaries=[pairs,king,eights,button,defend,tens,wheel,squeeze];
