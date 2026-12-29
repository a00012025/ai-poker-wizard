import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {againstCall,arrival,bySeat,call,deal,hurdle,labelled,paired,perMillion,raise,range,seats,share,shove,subset} from './moved-big-evidence.js';

const early=seats(8129,'UTG UTG+1 LJ HJ');
const other=['s17687-BB-UTG','s17687-BB-UTG+1'];
const ace={
  id:'moved-big-ace-eight',title:'大盲 17bb，前位開池拿 A8s 推，後面開池反而跟',
  ...deal('As8s',[...early,...other],['17bb','A8s','A7s','A6s','22','UTG','UTG+1','LJ','HJ'],
    {'f8129-UTG':'A7o','f8129-HJ':'A7o','f8129-LJ':'A5o'}),
  focus:'A8s',
  intro:'八人桌，均碼 30bb。15bb 的 UTG 開到 2bb，六家棄牌。你在大盲有 17bb，拿 A♠️8♠️。除了平跟，還能加到 5bb 或推到 15bb。',
  question:'對這位短碼，原解拿 A8s 幾乎每次都推。改成 HJ 有 20bb，前面都棄，他開到 2bb，後面也都棄。你還要推嗎？',
  feedback:'面對 HJ 幾乎每次只跟。你拿 A8s 對他的開池牌更占優勢，平跟比原來更有價值。把手牌換成 22，方向就倒過來。',
  sections:[
    {title:'大盲和小盲的位置固定，換四家來開池',paragraphs:[
      '這桌有 75bb 的 CO、23bb 的 BTN、26bb 的小盲，和 17bb 的你。現在從前面四家依序挑一位，假設前面都棄、他開 2bb，其餘的人也都棄。',
      'UTG 有 15bb，後面七家都能讓他出局。UTG+1 有 35bb，LJ 有 29bb，HJ 有 20bb。雖然後面都有 75bb 的 CO，輪到比較後面的位置，開到 2bb 的牌還是從約 16% 一路增加到約 26%。',
    ],chart:chart('這桌的前四家，各有多少起手牌開到 2bb？',bySeat(early,arrival),
    '比較同一桌輪到不同位置先開池的打法。四列都只計入 2bb 的尺寸。',Array(4).fill('raise'))},
    {title:'大盲整體推得更勤，A8s 卻走另一邊',paragraphs:[
      '從 UTG 到 HJ，大盲對 2bb 的整體全下頻率依序約 8%、9%、11%、14%。只看總數，很容易以為碰到後面的人開池，多推幾手同花 A 就對了。',
      '固定 A8s，原解從幾乎全推，降到約六成推，再降到幾乎不推。面對 UTG 只要加到 15bb，後面三次則要推到 17bb。從 UTG+1 到 HJ，連要冒的風險都沒變，這手卻愈來愈想平跟。',
    ],chart:chart('大盲拿 A8s，遇到各家開 2bb，有多常推？',bySeat(early,id=>rate(id,shove(id),'A8s')),
    '分母是大盲拿 A8s 面對該次開池的次數。對 LJ 和 HJ 主要都改成平跟。',Array(4).fill('jam'))},
    {title:'對手範圍變寬，多了哪些你願意一起看翻牌的牌？',paragraphs:[
      '先看 UTG。扣掉 A♠️，他拿 A4s 到 A7s 各有三組開到 2bb，再加上一點 A3s。對手也拿 A，踢腳比你小的只有約十二組。',
      'HJ 除了 A2s 到 A7s 的十八組，還有約 3.28 組 A7o 和 2.52 組 A5o。如果你補 1bb，翻牌 A❤️J🔷3☘️，他拿 A7o 也中頂對，卻要小心你的踢腳。你推到 17bb，他有機會在翻牌前就放棄。',
      '這些是平跟能留下的牌。不能直接推論他一定會棄給全下，也不能保證他中了頂對一定跟到底。先用這批手牌理解平跟的好處，再去看 EV。',
    ],chart:chart('大盲拿 A8s，對手有多少組 A2 到 A7 開到 2bb？',bySeat(early,id=>subset(range(id,'A8s'),h=>h[0]==='A'&&'234567'.includes(h[1]))),
    '同花與不同花都算，只扣大盲底牌。四家的全部開池組合數也各不相同。',Array(4).fill('raise'),' 組')},
    {title:'兩個選項都改善，平跟進步更多',paragraphs:[
      '面對 UTG，平跟比棄牌多約 0.93bb，推多約 0.98bb。面對 HJ，平跟增加到約 1.37bb，推增加到約 1.32bb。如果只問推能不能賺，兩邊都能賺。',
      '再換成 A6s，面對 HJ 推反而比跟好約 0.029bb。剛剛舉的 A7o，現在換你踢腳比較小。換成 A7s，對 HJ 也幾乎每次推。連著三手同花 A，大的那手反而只跟。',
    ],chart:chart('大盲拿 A8s，推比跟多贏多少？',bySeat(early,id=>againstCall(id,'A8s')),
    '這裡用平跟當基準。對 UTG+1 只差不到 0.001bb，混合比例可能受求解精度影響。',null,'bb')},
    {title:'拿 22，讓對手看到翻牌的代價就不一樣',paragraphs:[
      '還是那手 A7o。你拿 A8s 時，兩家一起中一對 A 是好消息。改拿 22，對手兩張牌都能各自中一對反超你。像 A❤️J🔷3☘️ 這個翻牌，輪到你落後。',
      '原解拿 22，對 UTG 約 98% 平跟，對 UTG+1 約七成推，對 LJ 和 HJ 幾乎每次推。特別是 HJ，推比跟多約 0.20bb。你要是把 A8s 的結論也套到小對子上，這次少贏的幅度更大。',
    ],chart:chart('同一桌把大盲的 A8s 換成 22，推比跟多贏多少？',bySeat(early,id=>againstCall(id,'22')),
    'UTG 和 UTG+1 兩次的差距都很小。對 HJ 開池，推贏過平跟，也贏過加到 6bb。',null,'bb')},
    {title:'把 75bb 的籌碼從 CO 挪到 LJ，再查前兩家',paragraphs:[
      '換一桌同樣均碼 30bb，你和小盲還是 17bb、26bb。這次 LJ 有 75bb，CO 只有 15bb。前兩家變成 23bb 的 UTG 和 29bb 的 UTG+1。兩家都開到 2bb，其他人全棄時，你推的代價相同。',
      'A8s 對 UTG 約 99% 推，對 UTG+1 約一半推。22 對 UTG 幾乎不推，對 UTG+1 卻約八成推。方向和第一桌相同，但四個 EV 差都不到 0.015bb。這兩類牌的全下頻率雖然不同，平跟和全下的 EV 卻很接近。',
    ],chart:chart('第二桌，面對前兩家開到 2bb，大盲推到 17bb 比跟多贏多少？',paired(other,['UTG','UTG+1'],['A8s','22'],(id,h)=>againstCall(id,h)),
    '這次兩位開池者都能讓大盲出局。A8s 對 UTG+1 推的頻率稍高，但平跟的 EV 高了約 0.002bb。',null,'bb')},
  ],
  rule:'對手多開了哪些牌，決定你更想留他看翻牌，還是現在就讓他棄。看過全下的總比例，記得拿一手小對子和一手同花 A 分開試。',
  transfer:'第一桌對 HJ 開池，A8s 約有一半攤牌權益。直接推是不是一定最賺？',
  resolution:'按兩家底牌估算，對著 HJ 全部開池牌約有 49.78% 攤牌權益。他面對全下可以再挑牌。原解推仍比棄牌好，但平跟比推再多約 0.048bb。',
};

const lj=['ft-7992-LJ-BB-R2',early[2],'ft-8003-LJ-BB-R2','s17657-BB-LJ'];
const depth=['大盲 11','大盲 17','大盲 26','大盲 34'];
const sevens={
  id:'moved-big-sevens',title:'LJ 約 29bb，大盲拿 77 從哪一桌開始平跟？',
  ...deal('7s7d',lj,['LJ','77','99','KK','11bb','17bb','26bb','34bb','3bet jam'],
    {'f7992-LJ':'44','f8129-LJ':'44','f8003-LJ':'44','s17657-LJ':'44'}),
  focus:'77',
  intro:'八人桌，前兩家棄牌。29bb 的 LJ 開到 2bb，四家棄牌。你在大盲有 11bb，拿 7♠️7🔷。底池 4.5bb，你還可以加到 4bb 或直接推。',
  question:'如果你多一些籌碼，哪一桌開始想平跟？把 77 換成 KK，還是同一個答案嗎？',
  feedback:'大盲有 11bb 和 17bb 這兩桌，原解拿 77 每次推。換到 26bb 和 34bb 兩桌，幾乎每次只跟。拿 KK 也不再推，卻改成加到 7.5bb。',
  sections:[
    {title:'LJ 的籌碼差不多，大盲各自能推到多少？',paragraphs:[
      '前三桌 LJ 都有 29bb，你在大盲分別有 11、17、26bb。第四桌你有 34bb，LJ 有 28bb。四次他都開 2bb，其他人全棄。',
      '你直接推，前三桌要再放 10、16、25bb。第四桌只需要加到 28bb，現在多放 27bb 就好，還能留 6bb。四桌只要 LJ 棄牌，你拿下的都是原本的 4.5bb。',
      '大盲整體直接推的比例，在後兩桌降到 1% 左右。加到 7.5bb 卻分別有約 7% 和 8%。大盲還是能用不少手牌 3bet，只是留下了更多籌碼。',
    ],chart:chart('LJ 開到 2bb，大盲有多常直接推？',labelled(lj,depth,id=>rate(id,shove(id))),
    '標籤是大盲起手籌碼。最後一桌只算加到 28bb 讓 LJ 打光，並非把大盲的 34bb 全放進去。',Array(4).fill('jam'))},
    {title:'換到後兩桌，LJ 有拿更強的牌開池嗎？',paragraphs:[
      '四家開到 2bb 的比例依序約 21%、22%、21%、24%。拿 77 按兩家底牌估算，攤牌權益都在五成到五成二之間。後兩桌還稍微高了一點。',
      '看 44 就知道其中一個差別。第一桌 LJ 後面有 32bb 的 CO 和 23bb 的小盲，44 只用約 0.17 組開到 2bb。第三桌他後面沒有一家比他深，44 六組都開。第四桌雖然身後好幾家比他深，44 也開了六組。還要看輪到 LJ 開池時，他身後有幾家能讓他出局。',
      '對 77 來說，44 當然是想遇到的手牌。LJ 願意開到 2bb，和他願不願意再跟足 26bb，是兩個不同的決定。',
    ],chart:chart('大盲拿 77，對著各桌 LJ 全部開到 2bb 的牌，攤牌權益有多少？',labelled(lj,depth,id=>percent(range(id,'77').eq)),
    '只排除大盲的兩張 7，沒有扣掉其他人棄的牌，也沒讓 LJ 在面對 3bet 後重新挑牌。')},
    {title:'推贏過平跟最多的，反而是第二桌',paragraphs:[
      '拿 77 在第一桌，推比平跟多約 0.73bb。第二桌你得多推 6bb，優勢還增加到約 0.90bb。看到後面兩桌改成平跟，很容易誤記成大盲每多一個籌碼，推的價值就一定更低。',
      '再比較 3bet。第二桌你可以加到 6bb，推還多贏約 0.13bb。第三桌你能加到 7.5bb，這次只跟和加到 7.5bb 都比推好，平跟又比加注多約 0.05bb。你只要補 1bb，就能保留 24bb 後手看翻牌。',
      '就算你推，對手棄牌時也只能贏原來那個底池。對方若用更大的對子跟注，你可能輸光 26bb。先問自己願不願拿這手和對方打那麼大，再決定有沒有必要推。',
    ],chart:chart('大盲拿 77，直接推比跟到 2bb 多贏多少？',labelled(lj,depth,id=>againstCall(id,'77')),
    '用每桌的平跟 EV 當基準。沒有固定其他六家的籌碼，不能從四個例子推算精確的分界深度。',null,'bb')},
    {title:'KK 同樣不想推，卻更想先把底池做大',paragraphs:[
      '四桌大盲都有一個非全下的 3bet 尺寸，依序是 4、6、7.5、7.5bb。把 77 換成 KK，比較直接推和用這個尺寸再加注。',
      '前兩桌幾乎都推。第二桌加到 6bb 卻只少約 0.002bb。後兩桌每次加到 7.5bb，推少贏超過 0.8bb。KK 不怕 LJ 拿 99、TT 跟進來，甚至希望他再投入更多籌碼。一下推到底，他反而可能現在就把這些牌棄掉。',
      '如果你第三桌照 77 的打法只跟，拿 KK 會比加到 7.5bb 少約 0.48bb。同樣排除了全下，下一步不能省掉平跟和再加注的比較。',
    ],chart:chart('大盲拿 KK，推比非全下的 3bet 多贏多少？',labelled(lj,depth,id=>gap(id,'KK',shove(id),raise(id))),
    '後兩桌兩個動作差得明顯。第二桌很接近，解的精度也會影響頻率。',null,'bb')},
    {title:'99 卻能留在直接推的範圍',paragraphs:[
      '拿 99，後兩桌竟然分別有約 77% 和 73% 直接推，剩下的都加到 7.5bb。遇到對手拿 88，你已經領先。拿到兩張高牌的對手，還是有機會在翻牌後超過你。',
      '看 EV，兩桌推只多約 0.001bb 和 0.002bb。真要簡化，先把 77 和 KK 分開，再思考 99 怎麼選尺寸。不要花最多時間記一個錯了也幾乎沒差的比例。',
    ],chart:chart('大盲拿 99，推比非全下的 3bet 多贏多少？',labelled(lj,depth,id=>gap(id,'99',shove(id),raise(id))),
    '第一桌推到 11bb，最後一桌推到 28bb。每列都和同桌可用的另一個加注尺寸比。',null,'bb')},
  ],
  rule:'先用較短一家的籌碼算出推的代價，再比較平跟和非全下 3bet。推得少了，想保留低成本看翻牌的牌和想做大底池的牌會分開走。',
  transfer:'第四桌你有 34bb，LJ 有 28bb。拿 KK 加到 7.5bb 被跟，兩個人實際還能再打多少？',
  resolution:'你剩 26.5bb，LJ 剩 20.5bb。只剩兩家，後面最多各再打 20.5bb。拿自己的 26.5bb 當有效後手會多算 6bb。',
};

const shortCo='s17687-BB-CO-jam',bigCo='ft-8129-CO-BB-R26',btn='ft-8129-BTN-BB-RAI';
const raised=seats(8129,'CO BTN');
const common=[shortCo,btn];
const ten={
  id:'moved-big-ten-nine',title:'大盲拿 T9s，棄給 15bb 的 CO，卻跟 23bb 的 BTN',
  ...deal('Ts9s',[shortCo,btn,bigCo,...raised],['17bb','CO','BTN','T9s','T8s','JTs','A3s','跟注全下'],
    {'s17687-CO':'ATo','f8129-BTN':'ATo','f8129-CO':'ATo'}),
  focus:'T9s',
  intro:'八人桌，均碼 30bb。前面四家棄牌，15bb 的 CO 全下。BTN 有 20bb，小盲有 26bb，都棄牌。你在大盲有 17bb，拿 T♠️9♠️。',
  question:'第一桌你可以跟到 15bb，輸了還有 2bb。換一桌，小盲仍有 26bb，你仍有 17bb。這次是 23bb 的 BTN 先推，小盲棄牌。哪一次比較想跟？',
  feedback:'原解對 CO 每次棄，對 BTN 每次跟。第二次跟注得搭上全部籌碼，卻有更多機會碰到小對子，更少碰到一樣有 T 或 9、踢腳比你大的牌。',
  sections:[
    {title:'金額看起來差 8bb，實際只多補 2bb',paragraphs:[
      '第一桌你補 14bb 爭 31.5bb，打平要分回約 44.44%。第二桌 BTN 推 23bb，26bb 的小盲原本能跟足，但他棄牌了。現在要退回 6bb，你補 16bb 爭 35.5bb，打平約 45.07%。',
      '第二桌如果改成 75bb 的 CO 先推到 26bb，他就能讓身後三家都打光。BTN 和小盲一棄，退回 9bb，你還是只補 16bb。這個尺寸和 BTN 推 23bb 價格相同，實際出現的機會卻非常不同。',
    ],chart:chart('大盲有 17bb，跟注各次全下需要分回多少底池？',labelled([shortCo,bigCo,btn],['CO 推 15','CO 推 26','BTN 推 23'],hurdle),
    '第一桌 CO 推 15bb。後兩列在第二桌，只有大盲能跟，最多打到 17bb。')},
    {title:'遇到小對子，你有兩張高牌',paragraphs:[
      '先比較第一桌 CO 推 15bb，和第二桌 BTN 推 23bb。你拿的是 T♠️9♠️。對 44 約有 53% 攤牌權益，對 ATo 卻只有約 32%，對 A9o 約 35%。',
      '扣掉你的底牌，CO 約推 150 組，BTN 約推 62 組。把帶 T 或 9、另一張是 J 到 A 的牌抓出來。CO 約推 36 組，占全部推牌約 24%。BTN 只推不到六組，占約 9%。尤其 ATo，CO 九組全推，BTN 九組都只開到 2bb。',
      '再看 22 到 77。CO 約推 32 組，占約 22%。BTN 只有 22、33、44 這十八組，除以較小的分母，反而占約 29%。這位 BTN 雖然推得更少，推的牌對 T9s 卻更有利。',
    ],chart:chart('你拿 T9s，兩家各推多少組較大踢腳的 Tx、9x，多少組小對子？',()=>[
      h=>'T9'.includes(h[1])&&'JQKA'.includes(h[0]),
      h=>h[0]===h[1]&&'234567'.includes(h[0]),
    ].flatMap((keep,i)=>common.map((id,j)=>[(j?'BTN ':'CO ')+(i?'22–77':'Tx、9x'),subset(range(id,'T9s'),keep)])),
    '前兩列只算另一張為 J、Q、K 或 A 的手牌。按各家推的頻率加權，沒估其他人棄了哪些牌。',Array(4).fill('jam'),' 組')},
    {title:'兩邊只差 0.63% 的門檻，手牌卻差得更多',paragraphs:[
      '第一桌跟注比棄牌少 0.85852bb，原本要補 14bb，平均只拿回約 13.14bb。用 31.5bb 當分母，分回的底池只有約 41.72%。',
      '第二桌跟注比棄牌多約 0.36bb，算回去約能分到 46.07%。兩桌相差超過 4%，足夠彌補第二桌較高的門檻。這也解釋為什麼只記短碼推得寬、大盲就要多跟，容易選錯手牌。',
    ],chart:chart('拿 T9s 跟注，平均分回多少底池？',bySeat(common,id=>share(id,'T9s')),
    '用原解跟注 EV 反推。CO 這列要超過 44.44%，BTN 那列要超過 45.07%。')},
    {title:'往上、往下各換一手，再試一張 A',paragraphs:[
      '把 9 換成 J，JTs 兩次都能跟。把 9 換成 8，T8s 兩次都棄。如果你只記住連張能跟，順手把 T9o 也跟進去，對 BTN 會少贏約 0.71bb。',
      '再看 A3s，剛好反過來，原解對 CO 跟，對 BTN 幾乎全棄。你拿走一張 A 和一張 3，兩家的 22、33、44 都還能推十五組。你面對 44 時只剩一張高牌，原本 T9s 喜歡的對手變得沒那麼好打。',
    ],chart:chart('兩個全下尺寸，換一手牌跟注比棄牌多贏多少？',paired(common,['CO','BTN'],['T8s','T9s','JTs','A3s'],call),
    '每兩列換一手。先對 CO 的 15bb，再對 BTN 的 23bb。第二次最多跟到 17bb。',null,'bb')},
    {title:'為什麼不把第二桌 CO 的全下拿來當常見對照？',paragraphs:[
      '第二桌 CO 有 75bb，後面是 23bb、26bb 和 17bb。原解有約 32% 開到 2bb。推到 26bb 雖然也是一個選項，卻只占約 0.0009%。',
      '這條罕見的路線裡，拿 T9s 跟注比棄牌少約 0.60bb，原解卻還有約 12% 跟注。扣掉你手上的兩張牌，對方推的組合加權後只剩約 0.01 組。有這麼大的落差，不能把跟注的比例當成實戰目標。先學他真正常用的尺寸。',
    ],chart:chart('第二桌，每一百萬次輪到自己先開池，CO 和 BTN 各會怎麼分配？',()=>[
      ['CO 開 2',perMillion(raised[0])],['CO 推 26',perMillion(bigCo)],['BTN 開 2',perMillion(raised[1])],['BTN 推 23',perMillion(btn)],
    ],'每個位置各自換算成一百萬次，沒列出的都是棄牌。',['raise','jam','raise','jam'],' 次')},
    {title:'同樣的 T9s，看到 2bb 就換你決定要不要推',paragraphs:[
      '第二桌 CO 開 2bb，其他人全棄，大盲拿 T9s 約 98% 平跟。換成 BTN 開 2bb、小盲棄牌，這手幾乎都加注，約 54% 加到 6bb、46% 直接推。',
      '對 BTN，加到 6bb 和推到 17bb 各比棄牌多約 1.12bb，兩者差不到 0.001bb。平跟也只少約 0.022bb。雖然三個選項看起來頻率差很多，實戰最重要的是別因為怕被壓制，看到 2bb 就棄掉這手同花連張。',
    ],chart:chart('第二桌面對 CO 或 BTN 開到 2bb，大盲拿 T9s 怎麼打？',()=>['C','R6','RAI'].flatMap((code,i)=>raised.map((id,j)=>[
      (j?'BTN ':'CO ')+['跟','加到 6','推 17'][i],rate(id,code,'T9s'),
    ])),'動作屬於大盲。每兩列比較一次同一個動作，兩家開池後都沒有其他人跟注。',['call','call','raise','raise','jam','jam'])},
  ],
  rule:'比較兩次全下，先扣掉退回的籌碼，再找讓這手牌有兩張高牌或踢腳落後的對手。換一手牌，同一批對手的吸引力也會變。',
  transfer:'第二桌 BTN 推 23bb，T9s 能跟，改成 J9s 也能照跟嗎？',
  resolution:'J9s 少了連接性，跟注比棄牌少約 0.026bb，原解有約三成跟。這手接近打平，較大的第一張牌沒有保證較高的跟注 EV。',
};

export const thirtyBlinds=[ace,sevens,ten];
