import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {againstCall,arrival,bySeat,call,deal,hurdle,labelled,paired,raise,range,seats,share,shove,shoveEdge,subset} from './moved-big-evidence.js';

const early='ft-8003-UTG+1-BB-RAI',mid='ft-8012-HJ-BB-RAI',low='ft-8012-LJ-BB-RAI';
const pushes=[early,mid,low],min=['ft-8003-UTG+1-BB-R2','ft-8012-HJ-BB-R2'];
const fourteen={
  id:'moved-big-fourteen',title:'短碼同推 14bb，大盲拿 A8o 為什麼只跟其中一家？',
  ...deal('As8d',[...pushes,...min],['14bb','16bb','UTG+1','HJ','LJ','A8o','A8s','44','A7s'],
    {'f8003-UTG+1':'A5s','f8012-HJ':'A5s','f8012-LJ':'A5s'}),
  focus:'A8o',
  intro:'八人桌，均碼 20bb。UTG 棄牌，UTG+1 有 14bb，直接全下。後面五家都棄。你在大盲有 26bb，拿 A♠️8🔷，底池 16.5bb。',
  question:'你輸了還有 12bb，這手能跟嗎？換一桌，14bb 的 HJ 推，其他人都棄，你只剩 18bb。哪次更想跟？',
  feedback:'只算籌碼，原解面對 UTG+1 每次都棄，對 HJ 每次都跟。兩次價格相同，先找 HJ 會拿哪些更小的 A 推。',
  sections:[
    {title:'跟完剩多少，不會改變打平的門檻',paragraphs:[
      '換一桌，HJ 推 14bb，其他人都棄牌，你在大盲有 18bb。兩桌都要補 13bb 去爭 29.5bb，打平都需要約 44.07%。這裡算的是 Chip EV，第二桌就算輸掉只剩 4bb，也沒有額外的名次獎金損失。',
      '在第二桌再換成前一位，16bb 的 LJ 推到你面前。你要補 15bb，最後有 33.5bb，打平門檻只多了約 0.71%。接下來要看的，是他推的牌和 HJ 差多少。',
    ],chart:chart('其他人都棄牌，大盲跟注全下要分回多少底池才能打平？',bySeat(pushes,hurdle),
    '第一桌 UTG+1 推 14bb。第二桌 HJ 推 14bb 或 LJ 推 16bb。大盲三次都能跟足。')},
    {title:'看到全下，先把留給 2bb 的牌分出去',paragraphs:[
      '第一桌 UTG+1 身後還有六家，只有 HJ 的 8bb 和小盲的 11bb 比他少。第二桌 HJ 身後只剩四家，只有小盲的 13bb 比他少。這兩人開到 2bb 的比例約 11.49% 和 12.96%，直接推的比例卻差了快一倍。',
      'LJ 在第二桌會拿約 16.45% 開到 2bb，直接推只有約 3.55%。別把這 3.55% 想成最強的那幾手。JTs 每次直接推，AJs 每次只開到 2bb。',
    ],chart:chart('棄牌到這三家時，各有多常直接推？',bySeat(pushes,arrival),
    '每列用該位置可以先開池時的全部底牌當分母。另有開到 2bb 和棄牌兩個選項。',Array(3).fill('jam'))},
    {title:'HJ 明明多推了大 A，怎麼還能跟？',paragraphs:[
      '你拿走 A♠️ 和 8🔷。對面是 UTG+1，推的 A9 到 AK 約 25 組。換成 HJ，這批壓制你的牌增加到約 39 組。光看到這裡，你很可能會選錯跟注的對手。',
      'UTG+1 全部推牌約 69 組，A2 到 A7 卻只有約 0.63 組 A5s。HJ 全部約 132 組，其中較小的 A 有 15 組。連 A2s 和 A3s 都有機會出現。至於第二桌的 LJ，推的 42 組左右，連一組小 A 都找不到。',
      '你擋掉一張 A，三家剩下的 A 一樣多。關鍵是對手把其中哪些踢腳用來推。換成兩家都擊中一對 A 的翻牌，你在第二桌對 HJ 才有比較多機會領先。',
    ],chart:chart('大盲拿 A8o，三家各推多少組踢腳比 8 大或小的 Ax？',()=>['KQJT9','765432'].flatMap((ranks,i)=>pushes.map((id,j)=>[
      ['UTG+1','HJ','LJ'][j]+(i?' A2–A7':' A9–AK'),subset(range(id,'A8o'),h=>h[0]==='A'&&ranks.includes(h[1])),
    ])),'只扣大盲兩張底牌，按對手每手推的比例加權。這兩組都不含 AA 和 A8。',Array(6).fill('jam'),' 組')},
    {title:'讓兩張底牌同花，結論翻過來',paragraphs:[
      '對 UTG+1 和 LJ，A8o 跟注分別少贏約 0.75bb 和 0.59bb。把 8🔷 換成 8♠️，多了兩張底牌一起做成同花的機會。兩次都變成跟注有利。',
      '換個方向，對 HJ 把 8🔷 換成 7🔷。A7o 跟注只多不到 0.001bb，原解跟了約三分之一。解的精度就可能影響這個比例。如果對手不拿小 A 推，這是可以優先考慮棄的邊界。',
    ],chart:chart('大盲拿 A8，跟注全下比棄牌多贏多少？',paired(pushes,['UTG+1','HJ','LJ'],['A8o','A8s'],call),
    '先讀三列不同花，再讀三列同花。UTG+1、HJ 推 14bb，LJ 推 16bb。',null,'bb')},
    {title:'如果 14bb 的對手先開 2bb',paragraphs:[
      '回到最初兩個對手，現在他們都開到 2bb，其他人都棄。你可以補 1bb 進 5.5bb 的底池，還能加到 5bb 或推到 14bb。',
      '對 UTG+1，原來會棄給全下的 A8o，現在幾乎每次平跟。對 HJ，原來願意跟注全下，現在也選平跟。兩次主動推的 EV 都比棄牌高，卻沒有一次贏過平跟。',
    ],chart:chart('改成開 2bb，大盲拿 A8o 推或平跟各比棄牌好多少？',()=>[
      ...bySeat(min,id=>gap(id,'A8o',shove(id),'F'))().map(([p,x])=>[p+' 推',x]),
      ...bySeat(min,id=>call(id,'A8o'))().map(([p,x])=>[p+' 跟',x]),
    ],'動作都由大盲執行。兩個選項各自和棄牌比較，沒有把平跟當成直接攤牌。',null,'bb')},
    {title:'想推回去，拿小對子和同花 A 再試',paragraphs:[
      '44 面對 UTG+1 開 2bb 每次平跟，面對 HJ 卻每次推。對手有兩張高牌時，小對子很怕翻牌出現好幾張比自己大的牌。推有機會直接拿走底池，也能在被跟注時看完五張牌。',
      'A7s 的方向相反。它對 UTG+1 幾乎每次推，對 HJ 卻幾乎每次跟。HJ 拿 A7o 時有約九成會開到 2bb，你有機會跟同樣踢腳卻少了同花機會的牌打翻後。這手在兩桌推跟的差距都不到 0.04bb，先記住不能把所有牌一起往推的方向調。',
    ],chart:chart('大盲對 2bb 開池，推到 14bb 比平跟多贏多少？',paired(min,['UTG+1','HJ'],['44','A7s'],(id,h)=>againstCall(id,h)),
    '這次只比較推和平跟。正數代表推較好，負數代表平跟較好。',null,'bb')},
  ],
  rule:'遇到相同全下金額，數一數你壓制的牌有幾組，再除以他全部的推牌。改成開到 2bb，還要重新比較平跟和推。',
  transfer:'在第二桌，大盲拿 44，LJ 推 16bb 或 HJ 推 14bb，哪一次跟得更有把握？',
  resolution:'對 HJ。兩次都能跟，但對 LJ 跟注只多約 0.09bb，對 HJ 約多 1.25bb。不要只看兩個盲注的價差，兩家拿來推的牌差得更遠。',
};

const trio=seats(8012,'UTG UTG+1 LJ');
const [deep]=seats(8003,'UTG'),[short,second,lojack]=trio;
const eights={
  id:'moved-big-eights',title:'UTG 都開約 16%，大盲拿 88 多了 8bb 就不推？',
  ...deal('8s8d',[short,deep,second,lojack],['88','99','77','AJo','18bb','26bb','UTG','UTG+1','LJ','3bet jam'],
    {'f8012-UTG':'J9s','f8003-UTG':'J9s','f8012-LJ':'AQo','f8012-UTG+1':'AQo'}),
  focus:'88',
  intro:'八人桌，均碼 20bb，UTG 有 24bb，開到 2bb。六家棄牌，你在大盲有 18bb，拿 8♠️8🔷，底池 4.5bb。',
  question:'你可以平跟、加到 6bb 或推到 18bb。換一桌，你和 UTG 各多了 8bb，他照樣開到 2bb。哪個選項的吸引力變化最大？',
  feedback:'原解第一桌每次推，第二桌約 98% 平跟。兩位 UTG 開到 2bb 的比例都在 16% 左右，拿 88 對著這些開池牌打，攤牌權益也都在 51% 附近。差異要回到推的價格來看。',
  sections:[
    {title:'兩位 UTG 都能讓你出局',paragraphs:[
      '第一桌 UTG 有 24bb，你和他之間的六家從 13bb 到 27bb 都有。第二桌 UTG 有 32bb，後面連最深的 LJ 都只有 29bb。兩桌輪到你時，都只剩 UTG 還能對你的加注做回應。',
      '第一桌 UTG 有約 16.16% 開到 2bb，第二桌是 16.34%。這兩批牌比你想像的接近。待會也看第一桌的 UTG+1 和 LJ，他們雖然坐在更後面，開到 2bb 的比例卻不會一路增加。',
    ],chart:chart('兩桌的 UTG 和第一桌的 UTG+1、LJ，各有多常開到 2bb？',labelled([short,deep,second,lojack],['UTG 24','UTG 32','UTG+1 27','LJ 16'],arrival),
    '標籤是開池者的位置和籌碼。每列都從前面全棄、輪到他開池的次數算起。',Array(4).fill('raise'))},
    {title:'88 看起來領先，最想看到哪幾手牌？',paragraphs:[
      '兩位 UTG 都會拿 66 和 77 開到 2bb，也都會拿 99 到 AA 這樣開。光這六種比你大的對子就有 36 組。你手上兩張 8 不會擋掉其中任何一組。',
      '對 99，88 只分得到約 18% 的底池。對 AKo，你反而有約 55%。再看 J9s，兩張都比 8 大，你只剩約 52%。對手如果願意棄掉這種牌，你能直接拿走底池，不用冒將近一半的機會被反超。',
      '這裡只能判斷哪些牌棄掉對你有價值。對方如果只拿強牌跟注，被跟時 88 分到的底池就會比圖上少。要算推的 EV，不能假設 UTG 用整個開池範圍跟。',
    ],chart:chart('大盲拿 88，對著對方全部開到 2bb 的牌，攤牌權益有多少？',labelled([deep,...trio],['UTG 32','UTG 24','UTG+1 27','LJ 16'],id=>percent(range(id,'88').eq)),
    '先扣掉大盲的 88，按對手開到 2bb 的手牌加權。沒計入其他人棄牌的影響。')},
    {title:'要贏的同樣是 4.5bb，推的風險不同',paragraphs:[
      '大盲先放了 1bb。第一桌推到 18bb，要再放 17bb。第二桌推到 26bb，要再放 25bb。對方棄牌時兩桌都能拿走 4.5bb，碰到大對子跟注時，你要多冒 8bb 的風險。',
      '第一桌推比加到 6bb 多約 0.086bb，比平跟多約 0.43bb。第二桌加到 7.5bb 和平跟差不到 0.01bb，推卻比平跟少約 0.077bb。解的精度可能影響跟和小尺寸之間的比例，先記哪一桌特別不想只跟。',
      '你若只看推比棄牌好多少，兩桌都大於 1bb。能不能賺錢和要不要推，這裡還隔著兩個值得考慮的選項。',
      '第一桌 18bb 的大盲對 UTG，88 每次推，換成 KK 就都加到 6bb。只有 A 高過 K，對手不可能有兩張不同點數的高牌都能只靠中一對反超你。讓他跟進來或再推，原解比直接推多賺約 0.03bb。',
    ],chart:chart('大盲拿 88，三種防守各比棄牌多贏多少？',()=>[short,deep].flatMap((id,i)=>[
      [i?'26 跟':'18 跟',call(id,'88')],[i?'26 加到 7.5':'18 加到 6',gap(id,'88',raise(id),'F')],
      [i?'推 26':'推 18',gap(id,'88',shove(id),'F')],
    ]),'前三列大盲有 18bb，後三列有 26bb。每列都和當桌棄牌的籌碼 EV 比較。',null,'bb')},
    {title:'換到更後面開池，99 哪一次反而不用急著推？',paragraphs:[
      '回第一桌，你有 18bb。換 27bb 的 UTG+1 開池，或 16bb 的 LJ 開池。兩家都開到 2bb，其他人全棄。你拿 99，加到 6bb 和直接推都比平跟好。',
      '對前兩家，你推到 18bb，比加到 6bb 多贏約 0.12bb。對 LJ，只要加到 16bb 就能讓他打光，但這次推比加到 6bb 只多約 0.037bb。原解三次都幾乎全推，少贏多少卻差得多。',
      '再把 99 換成 77。對 UTG，推比加到 6bb 只多約 0.002bb，連平跟都只落後約 0.007bb。把三個動作硬挑成一個，這手比 88 容易簡化。',
    ],chart:chart('第一桌大盲拿 99，直接推比 3bet 到 6bb 多贏多少？',bySeat(trio,id=>gap(id,'99',shove(id),raise(id))),
    'UTG 和 UTG+1 能跟足 18bb。LJ 只有 16bb，兩家打光大盲也會留下 2bb。',null,'bb')},
    {title:'換成 AJo，才看得出 LJ 把哪些牌移走了',paragraphs:[
      '把 99 換成 AJo。面對 UTG 和 UTG+1 開 2bb，原解幾乎每次平跟。換成 LJ，每次都推。這三家都開到 2bb，為什麼拿 AJo 的差距比 99 大？',
      'LJ 拿 AQo 約有 81% 直接推，拿 ATo 卻每次開到 2bb。你拿 AJo，看到 LJ 選 2bb，對手剩下的九組 AQo 只來了約 1.71 組，九組 ATo 還在。UTG+1 這兩手幾乎都開到 2bb。換人開池，你被較大 A 壓制的機會變了。',
      'LJ 也只有 16bb，推回去少冒 2bb 風險。這裡同時變動了對手的手牌和價格，不能把結果只歸給他坐得比較後面。',
    ],chart:chart('第一桌大盲拿 AJo，推比其餘選項中最好的打法多贏多少？',bySeat(trio,id=>shoveEdge(id,'AJo')),
    '前兩列推輸給平跟，最後一列推贏過加到 6bb。每列都先找出推以外 EV 最高的行動。',null,'bb')},
  ],
  rule:'看完對手開多少，還要問自己推多少才能拿走同一個底池。換一手有 A 的牌，記得再查哪些踢腳已被分到直接全下。',
  transfer:'第一桌你拿 KK，UTG 開 2bb。88 會每次推，KK 更強也每次推嗎？',
  resolution:'原解每次加到 6bb，比推多約 0.026bb。對 KK 來說，只有 A 比 K 大，對手不可能拿著兩張不同點數的高牌都大過你。讓他有機會跟進來或再推，和 88 想打掉兩張高牌的考量不同。',
};

const late=[...seats(8012,'CO BTN'),...seats(8003,'CO BTN')];
const [co,button,smallCo,smallButton]=late;
const jam=['ft-8012-CO-BB-RAI','ft-8012-BTN-BB-R18',...seats(8003,'CO BTN','RAI')];
const [coJam,buttonJam,sCoJam,sBtnJam]=jam;
const labels=['CO 22','BTN 26','CO 17','BTN 23'];
const nine={
  id:'moved-big-nine-six',title:'大盲拿 96o 會跟 CO，怎麼反而棄給 BTN？',
  ...deal('9s6d',[button,co,smallCo,smallButton,coJam,buttonJam],['96o','96s','95o','QJo','18bb','26bb','CO','BTN'],
    {'f8012-CO':'T9o','f8012-BTN':'T9o','f8003-CO':'T9o','f8003-BTN':'T9o'}),
  focus:'96o',
  intro:'八人桌，均碼 20bb。前面都棄，26bb 的 BTN 開到 2bb，13bb 的小盲棄牌。你在大盲有 18bb，拿 9♠️6🔷，只要再補 1bb。',
  question:'如果同桌 22bb 的 CO 開 2bb，BTN 和小盲都棄，你拿這手每次都跟。現在換到 BTN 開，還有什麼好猶豫的？',
  feedback:'這桌原解面對 BTN 反而棄了約 99.87%。同樣補 1bb，平跟只比棄牌少約 0.017bb。要學的是怎麼發現 BTN 開 2bb 的範圍和你想的不一樣。',
  sections:[
    {title:'BTN 開得更多，開到 2bb 卻更少',paragraphs:[
      '先坐到 CO 那一邊。他有 22bb，身後的 BTN 有 26bb，能讓他出局。還有 13bb 的小盲和 18bb 的大盲。原解約 27.47% 開到 2bb，直接推只有約 2.08%。',
      '輪到 BTN，兩個盲位都比他短。他推到 18bb 就能讓任何一家打光。從全部手牌來看，BTN 約 16.97% 直接推，只有約 21.78% 開到 2bb。兩種加起來，BTN 約 38.75% 會進池，仍比 CO 多約 9%。',
      '你看到他開到 2bb，直接推那批牌就得先拿掉。譬如 T9s，CO 每次都放在 2bb，BTN 每次都推。換成 T9o，CO 每次棄，BTN 卻幾乎都開到 2bb。',
    ],chart:chart('第一桌，CO 和 BTN 用每個尺寸開池的頻率有多高？',()=>[
      ['CO 開 2',arrival(co)],['CO 推 22',arrival(coJam)],['BTN 開 2',arrival(button)],['BTN 推 18',arrival(buttonJam)],
    ],'同一位置兩列相加，才是前面都棄到他時的總開池比例。',['raise','jam','raise','jam'])},
    {title:'同樣均碼，第二桌才是熟悉的方向',paragraphs:[
      '換一桌，你在大盲有 26bb，小盲有 11bb。這次 CO 有 17bb，BTN 有 23bb。你能讓兩家出局。假設其中一家開 2bb，其他人都棄牌。',
      '第二桌兩家用 2bb 開池的比例依序約 18.71% 和 32.97%，大盲的棄牌也從約 22% 降到 15%。回到第一桌，從 CO 走到 BTN，大盲棄牌反而增加了約 6%。先確認他用這個尺寸打多少，才知道後面一位開池，你能不能多跟。',
    ],chart:chart('四次都開到 2bb，大盲有多常棄牌？',labelled(late,labels,id=>rate(id,'F')),
    '標籤是開池位置和他的籌碼。前兩列大盲有 18bb，後兩列有 26bb。',Array(4).fill('fold'))},
    {title:'拿 96o，你最容易高估哪一種翻牌？',paragraphs:[
      '先想 9❤️5☘️2♠️。你中了頂對。對方拿 K9o、Q9o、J9o 或 T9o，現在都領先。回到翻牌還沒發以前，扣掉你的一張 9，這四手各剩九組，最多有 36 組。',
      '第一桌 CO 只用約六組開到 2bb，BTN 卻用了將近 36 組，你的頂對更容易遇到踢腳大的對手。不過第二桌 BTN 也用了約 36 組，那一桌為什麼還能跟？',
      '同樣扣掉你的底牌，第一桌 BTN 開到 2bb 的牌一共約 267 組，第二桌約 405 組。剛才那四手占比從約 13% 降到 9%。只數對你不利的牌有幾組，會漏掉其他跟著進來的手牌。',
    ],chart:chart('你拿 96o，四家各用多少組 K9o、Q9o、J9o、T9o 開到 2bb？',labelled(late,labels,id=>subset(range(id,'96o'),h=>['K9o','Q9o','J9o','T9o'].includes(h))),
    '這是翻牌前的組數，只扣掉大盲底牌。例題的 9 高翻牌用來辨認踢腳，沒有把公共牌也扣進去。',Array(4).fill('raise'),' 組')},
    {title:'平跟不是花 1bb 就能看到河牌',paragraphs:[
      '第一桌對 BTN，拿 96o 按兩家底牌估算，約有 32% 攤牌權益。補 1bb 進 5.5bb 的底池，直接除只需要約 18%。怎麼會連跟都跟不了？',
      '如果兩家翻牌以後一路過牌，這個比較才夠用。你在翻後先行動，沒中對子時常得在轉牌或河牌發出前棄牌，中了 9 又可能落後。這裡原解算過後面的行動，平跟和棄牌其實很接近。',
      '第二桌對 CO 平跟多約 0.055bb。原解還拿少量 96o 加到 6bb，加注只比平跟少約 0.008bb。實戰遇到這桌，先把直接推排掉更重要，推比平跟少了約 0.42bb。',
    ],chart:chart('大盲拿 96o，平跟到 2bb 比棄牌多贏多少？',labelled(late,labels,id=>call(id,'96o')),
    '比較的是原解平跟後的籌碼 EV。只有第一桌對 BTN 那列低於零。',null,'bb')},
    {title:'哪一手錯棄最可惜？',paragraphs:[
      '回到第一桌，BTN 開到 2bb。把 6 換成 5，95o 更該棄。換成 9♠️6♠️ 能用兩張底牌做成同花，平跟多贏約 0.43bb。你如果怕踢腳小，把這兩手一起棄，很快就會少贏一截。',
      '再換成 QJo，平跟多贏約 1.18bb。原解還有約三成推，推只比平跟少約 0.003bb。碰到這個 BTN，優先修正的是把能賺的牌棄掉，邊緣牌幾成跟可以排在後面。',
    ],chart:chart('第一桌，對 BTN 開 2bb 平跟比棄牌多贏多少？',()=>['95o','96o','96s','QJo'].map(h=>[h,call(button,h)]),
    '同一個對手、同一個尺寸，只換大盲的底牌。正值只說平跟贏過棄牌。',null,'bb')},
  ],
  rule:'對方在後位進池更多，先看多的是哪個尺寸。估你的頂對有多怕被壓制，還要把較大踢腳放回整個開池範圍算比例。',
  transfer:'第一桌 BTN 拿 T9s 每次都推，看到他開到 2bb，能不能放心在 9 高面打頂對？',
  resolution:'T9o 還在，扣掉你的一張 9，翻牌前就有約 8.71 組這樣開。再加上 J9o、Q9o、K9o，少了一手同花牌，還是有不少較好的頂對。',
};

const king={
  id:'moved-big-king-jack',title:'面對 BTN 推，KJo 跟 18bb，遇到 23bb 差在哪裡？',
  ...deal('KsJd',[buttonJam,coJam,sBtnJam,sCoJam],['18bb','26bb','KJo','KJs','KTo','A3s','CO','BTN','跟注全下'],
    {'f8012-CO':'JTo','f8012-BTN':'JTo','f8003-CO':'JTo','f8003-BTN':'JTo'}),
  focus:'KJo',
  intro:'八人桌，均碼 20bb。前面都棄，BTN 有 26bb，推到 18bb。小盲有 13bb，棄牌。你在大盲有 18bb，拿 K♠️J🔷，底池有 20.5bb。',
  question:'同桌如果是 22bb 的 CO 直接推，其他人都棄，你會拿 KJo 棄牌。輪到 BTN 推到 18bb，能跟的理由是他少推了 4bb 嗎？',
  feedback:'兩次都補 17bb，爭 37.5bb。你拿 KJo 跟 CO 的全下少贏約 0.19bb，跟 BTN 卻多贏約 0.49bb。要找差別，就查兩家把哪些 Jx 留在全下裡。',
  sections:[
    {title:'先把能贏走的籌碼算對',paragraphs:[
      'CO 推 22bb、BTN 和小盲棄牌時，桌面有 24.5bb。退回 CO 多推的 4bb，和 BTN 推 18bb 時一樣剩 20.5bb。大盲補 17bb，要分到約 45.33% 才能跟。',
      '換一桌，大盲有 26bb，小盲有 11bb。CO 推 17bb 或 BTN 推 23bb，其他人都棄牌。這兩次你都能跟足，所以要分別算。前者補 16bb 爭 35.5bb，後者補 22bb 爭 47.5bb。',
      '第二桌面對 BTN，名目上只比第一桌的 CO 多推 1bb，你實際卻要多放 5bb。你自己的籌碼也變多了。',
    ],chart:chart('四次只剩大盲能跟，攤牌要分回多少底池才打平？',labelled(jam,labels,hurdle),
    '標籤列的是開池者起手籌碼。第一桌的 BTN 有 26bb，推到 18bb 就能讓兩個盲位打光。')},
    {title:'看起來都是 BTN 推，兩個人用的牌差很多',paragraphs:[
      '第一桌，CO 必須越過一個能讓他出局的 BTN，直接推只有約 2%。輪到 BTN，兩個盲位都比他短，推到 18bb 就夠了。直接推占了約 17%。',
      '第二桌，CO 還有 17bb，身後兩家能跟足，直接推約 11%。到了 BTN，他有 23bb，身後的大盲能跟足，直接推反而只剩約 6%。',
      '同樣看 JTo。第一桌 BTN 約 84% 直接推，第二桌 BTN 只有約 12%。你拿 KJo，希望碰到的就是這種跟你共用一張 J、踢腳卻更小的牌。',
    ],chart:chart('輪到 CO 或 BTN 先開池，直接全下的比例',labelled(jam,labels,arrival),
    '每列的分母是棄牌到該位置時的全部手牌，還沒扣大盲的 KJo。',Array(4).fill('jam'))},
    {title:'被 KQo、AJo 壓制，數組合還要看分母',paragraphs:[
      '固定你拿 K♠️J🔷。對手的 KQo、AJo 各剩九組。第一桌 CO 合計只推了約五組，BTN 卻把十八組全推。怎麼會是 BTN 比較好跟？',
      'CO 能和你同時出現的全部推牌約 24.52 組，光這兩手就占約兩成。BTN 的推牌約 207.74 組，十八組放進去不到 9%。還有約 7.55 組 JTo、3.66 組 QJo，兩種都是你更想跟的對手。',
      '換回第二桌 BTN，他推的組合約 78.84 組，KQo 和 AJo 合計約九組，JTo 卻只推一組左右。你要的對手變少，跟注門檻反而變高。',
    ],chart:chart('大盲拿 KJo，四家各推了多少組 KQo 和 AJo？',labelled(jam,labels,id=>subset(range(id,'KJo'),h=>h==='KQo'||h==='AJo')),
    '兩手合計最多十八組。先扣大盲的底牌，再按各家推的頻率加權，沒有扣其他人棄的牌。',Array(4).fill('jam'),' 組')},
    {title:'第二桌 BTN 的價格少一點，KJo 就能跟嗎？',paragraphs:[
      '用原解跟注 EV 反推，對第一桌 BTN 約分回 46.63%，比打平多約 1.30%。對第二桌 BTN 只分回約 44.44%，低於 46.32% 的門檻。補 22bb 跟注，平均少贏約 0.89bb。',
      '做一道假設題。先保留第二桌對手的全部推牌，只把打平門檻降到第一桌的 45.33%。這時 44.44% 還是差一點。便宜幾個大盲有用，但想把這手從棄改跟，還要他願意拿更多你領先的牌推。',
    ],chart:chart('大盲拿 KJo 跟注全下，平均能分回多少底池？',labelled(jam,labels,id=>share(id,'KJo')),
    '跟注後就攤牌，按各桌跟注比棄牌多贏或少贏的籌碼反推。打平門檻依序是 45.33%、45.33%、45.07%、46.32%。')},
    {title:'最容易多跟一手的是 KTo',paragraphs:[
      '回到第一桌，BTN 推到 18bb。KJo 能跟，KJs 跟了多贏約 1.54bb。降到 KTo，原本你壓制的 JTo 仍然踢腳輸給你，但 KJo 這次換成壓制你的牌。原解 KTo 幾乎每次都棄，跟注只比棄牌少大約 0.01bb。',
      '同一桌 A6o 和 A3s 卻都跟得很舒服。再回頭看另外三家，這兩手又都棄。你如果只記大盲可以拿小 A 跟後位，第二桌碰到 BTN 推 23bb，拿 A3s 跟就會少贏約 0.52bb。',
    ],chart:chart('第一桌對 BTN 推到 18bb，哪些牌跟注比棄牌好？',()=>['KTo','KJo','KJs','A6o','A3s'].map(h=>[h,call(buttonJam,h)]),
    '只換大盲底牌。KTo 接近打平，對手推牌組成稍有變化就值得重算。',null,'bb')},
  ],
  rule:'對方推得比較少，先問自己真的少補了多少。接著用全部推牌當分母，比較壓制你和被你壓制的牌各占多少。',
  transfer:'第二桌 BTN 推 23bb，你把 J🔷 換成 J♠️。KJs 也要棄嗎？',
  resolution:'KJs 跟注多贏約 0.51bb，原解每次都跟。相同踢腳，改成同花就多了足以跨過門檻的攤牌機會。',
};

export const twentyBlinds=[fourteen,eights,nine,king];
