import {selectJam} from '../../jam-pressure.js';
import {chart} from '../../lesson-chart.js';
import {matchups,priceRows,against,ev,call,duel,shift,pairOfSeats} from './jam-early-evidence.js';
import {combinations,round} from './field-squeeze-evidence.js';

const two=opener=>['BTN','BB'].map(seat=>selectJam(20,opener,seat));
const utg=two('UTG'),next=two('UTG+1'),late=[...two('LJ'),...two('HJ')];
const price=(s,h)=>priceRows(s,h)[0][1],share=(s,h)=>priceRows(s,h)[1][1];
const contrast=['88','KQs'];
const compare=(spots,read)=>contrast.flatMap(h=>spots.map(s=>[h+' 對 '+s.seat,read(s,h)]));
const under=['22','33','44','55','66','77'],over=['99','TT','JJ','QQ','KK','AA'];
const copies=(s,hand,list)=>round(combinations(s.id,'RAI',list,hand),2);
const stronger=['AKs','AKo','AQs','AQo'];
const smaller=[...'T98765432'].flatMap(k=>['A'+k+'o','A'+k+'s']);

export const twoPots=matchups('two-pots','8s8c',[...utg,...next],['KQs','UTG','UTG+1','BTN','BB','20bb'],{
  title:'UTG 開到 2bb，從 BTN 改成大盲推，為什麼 88 跟了更賺，KQs 卻不一定跟？',
  intro:'8 人桌，每人 20bb。你在 UTG 拿 8♠️8☘️ 開到 2bb，後面四家棄牌，BTN 全下，兩盲都棄。輪回來，只剩你要決定。',
  question:'如果 BTN 和小盲也棄，換大盲推，你仍然補 18bb。兩個人推的比例只差不到 1%，你更想跟哪一個？',
  feedback:'拿 88 跟大盲，比跟 BTN 多賺將近 1bb。換成 K♠️Q♠️，同一個位置變化卻讓你少賺約 0.21bb。先檢查有沒有少算桌上的錢。',
  sections:[
    {title:'BTN 推，你多拿得到哪一個大盲？',paragraphs:[
      'BTN 推，你跟，兩人各 20bb。再加小盲 0.5bb、大盲 1bb 和前注 1bb，共 42.5bb。已開的 2bb 拿不回來，現在補 18bb，需要分到 42.35%。',
      '換成大盲推，他原本放的 1bb 已經算在 20bb 裡，不能再加一次。最後只剩 41.5bb，門檻升到約 43.37%。所以光看價格，兩手都會更想跟 BTN。',
      '大盲推 20bb 這桌，UTG 的 KQs 約能分回 43.36%。如果把大盲原本投入的 1bb 又加一次，跟注的收益就會被高估約 0.43bb。原本幾乎打平的牌，看起來就會像是明顯該跟。'
    ],chart:chart('UTG 補同樣的 18bb，跟誰需要比較高的攤牌權益？',()=>
      utg.map(s=>['對 '+s.seat,price(s,'88')]),
      '若兩次都分回 43%，面對 BTN 平均拿回 18.275bb，面對大盲卻只拿回 17.845bb。一邊有賺，一邊會虧。')},
    {title:'88 和 KQs 面對 BTN 都跟，換大盲推呢？',paragraphs:[
      'UTG 的六組 88 都用 2bb 開池，四組 KQs 也一樣。面對 BTN 推 20bb，兩手都每次跟注。改成大盲推，88 還是每次跟注，KQs 卻只跟 34.5%。',
      '先比較哪個錯誤比較嚴重。拿 88 面對 BTN 直接棄，少賺約 0.60bb。面對大盲棄，少賺約 1.60bb。KQs 跟大盲只比棄牌少約 0.007bb，卻能分出兩種打法。'
    ],chart:chart('20bb 的 UTG，88 和 KQs 跟兩家全下各比棄牌多多少 EV？',()=>
      compare(utg,ev),'先找差距大的兩列。光憑 KQs 對大盲跟約三分之一，很難知道跟錯一次會差多少。','call','bb')},
    {title:'為什麼多分一點，反而少賺？',paragraphs:[
      '兩人都已經打光，後面沒有別人。把跟注比棄牌多賺的金額加回 18bb，就得到這次平均能分回多少。拿 88 面對 BTN，18.602 除以 42.5，約 43.77%。換大盲，19.595 除以 41.5，約 47.22%。',
      'KQs 也從約 42.83% 升到 43.36%，只是多了約 0.5%。底池少了 1bb，打平門檻卻上升超過 1%。這一點進步還補不回來。'
    ],chart:chart('從原解的跟棄 EV 差反推，UTG 攤牌平均能分回多少？',()=>
      compare(utg,share),'用顯示到小數第三位的 EV 倒推，百分比取近似值。KQs 對大盲只差一點就過打平門檻。')},
    {title:'兩個人都推不到 6%，裡面藏了多少小對？',paragraphs:[
      'BTN 遇 UTG 開池直接推 5.59%，大盲推 5.85%。拿掉你的 8♠️8☘️，逐手乘上推的比例。先數 99 以上的對子，兩家都接近二十二組。',
      '再往下找。BTN 拿 77 都平跟，55 也只推 6.5%，六組乘完只剩 0.39 組。大盲拿 77 推 56.5%，拿 55 推 78.5%，還有一部分 44，合計約 9.3 組比你小的對子。'
    ],chart:chart('UTG 拿 88，兩家推的口袋對有幾組比你小、幾組比你大？',()=>
      utg.flatMap(s=>[[under,'22 至 77'],[over,'99 至 AA']].map(([list,label])=>[s.seat+' '+label,copies(s,'88',list)])),
      '先不利用其他人的棄牌資訊。只列比 88 小或大的對子，對方還能拿到的那一組 88 另計。',null,' 組')},
    {title:'換一種你希望他推的牌',paragraphs:[
      '想像大盲拿 5❤️5🔷，翻牌 J♠️7☘️2🔷。你拿 88 還領先，拿 KQs 卻得追。從翻前算到河牌，88 對 55 有約八成權益，KQs 不到一半。',
      '再看 KJs。面對 UTG 開池，BTN 每次都推，大盲卻每次都平跟。若你拿 K♠️Q♠️，對方還剩三組 KJs。翻牌 K🔷7☘️2❤️，遇到 K❤️J❤️，這次換 KQs 靠踢腳領先。拿 88 的人反而想躲掉這張 K。'
    ],chart:chart('只讓對手拿其中一手單挑，88 和 KQs 各有多少攤牌權益？',()=>
      ['55','KJs','AKo'].flatMap(v=>contrast.map(h=>[h+' 對 '+v,duel(utg[0],h,v)])),
      '每手依合法花色取平均。KJs 和 AKo 都有一張 K，對 KQs 卻是一個踢腳較小、一個踢腳較大。')},
    shift('讓大盲少推 4.71 組 55，誰更在意？',[
      '先試著把大盲拿 55 全下的比例從 78.5% 調到零，其他手牌不變。兩種底牌都沒擋住 5，所以兩次都少 4.71 組。',
      '對 88，整段推牌的單挑權益少約 2.27%。換成 KQs，只少約 0.48%。若再想試 77，點那手就好，每次只改一手。',
      '這個試算只扣兩人的底牌，忽略其他人先前的棄牌。原本 88 單挑估計有 48.27%，已經跟原解倒推的 47.22% 不同。別把滑桿的差直接從原解 EV 扣掉。'
    ],utg[1],contrast,['55','77','44','KJs','AKo']),
    shift('回到 BTN，拿掉同一手牌，能讓一邊升、一邊降嗎？',[
      '把 BTN 原本全推的 AKo 拿掉。你拿 88 時，少了十二組你平均能分回約 55% 底池的牌。這比你平均的 44.28% 有利，拿掉後只剩 42.06%。',
      '你拿 K♠️Q♠️，AKo 只剩九組。對它們不到三成權益，把這些對手拿掉反而從 42.59% 升到 44.76%。這次連變化的方向都相反。'
    ],utg[0],contrast,['AKo','KJs','QJs','55','99']),
    {title:'UTG 棄牌，換你在 UTG+1 開池',paragraphs:[
      '每人仍有 20bb。你開到 2bb，又分別遇 BTN 和大盲推，其他人都棄牌。跟注門檻跟剛才一樣，先試著把原解倒推的權益和兩條打平線各比一次。',
      '88 對大盲又多了 2.5% 以上。KQs 對大盲只多約 0.25%，仍然趕不上門檻的變化。'
    ],chart:chart('換 UTG+1 開池，從跟棄差倒推兩手對全下能分多少',()=>
      compare(next,share),'KQs 對大盲和打平門檻四捨五入後都顯示 43.37%。多看一眼 EV，才能分清小數點後的差。')},
    {title:'這次原解跟過一半，有比棄牌賺嗎？',paragraphs:[
      'UTG+1 拿 KQs 跟大盲的比例已經升到 52%，跟仍比棄少約 0.001bb。跟了過半和跟了比較賺，是兩個不同問題。這點差距在原解的精度下只能當作幾乎打平。',
      '拿 88，四種情境都每次跟注全下。面對大盲推，兩個位置跟注都比棄牌多賺超過 1.5bb。遇到這種情境，先改掉看到全下就怕遇到大對子、連 88 都棄牌的習慣，對長期 EV 的影響更大。'
    ],chart:chart('UTG+1 的 88、KQs，跟注全下比棄牌多賺多少？',()=>
      compare(next,ev),'KQs 對 BTN 的跟注多賺約 0.325bb。只看到對大盲能棄，別把這個選擇帶到 BTN 全下那一桌。','call','bb')}
  ],
  transfer:'回到 UTG 拿 KQs，假設對大盲仍能分回 43.36%，卻把他原本的 1bb 又加到最後底池。跟注會被高估多少？',
  resolution:'多算 1bb，平均就多分到 0.4336bb。這一筆已足夠把原本幾乎打平的決定，算成平均能賺約 0.43bb。',
  rule:'同樣補 18bb，先分清最後是 42.5 還是 41.5bb，再數哪幾手牌能讓自己的權益多到足以補回價差。'
});

const jackRows=read=>late.map(s=>[pairOfSeats(s),read(s,'AJo')]);

export const jackPrice=matchups('jack-price','AsJc',late,['ATs','KQs','88','LJ','HJ','BTN','BB','20bb'],{
  title:'LJ 拿 AJo 開池，跟 BTN 和大盲推 20bb，怎麼都剛好打平？',
  intro:'你在 LJ 拿 A♠️J☘️，前兩家都棄，開到 2bb。HJ、CO 都棄，BTN 推 20bb，兩盲也棄。你和他一樣深，還要補 18bb。',
  question:'原解跟了將近四分之三。若改成 BTN 和小盲也棄，換大盲推，AJo 卻只跟一半多一點。你會覺得哪一邊棄牌比較可惜？',
  feedback:'看跟棄差，這兩邊都是 0.000bb。換你在 HJ 開池，才真的出現兩種不同的損失。這次一起找出大盲手裡有幾組踢腳輸你的 A。',
  sections:[
    {title:'AJo 的十二組都先開到 2bb',paragraphs:[
      '同一桌，每人 20bb。從 LJ 往後移一位，前面三家都棄，換你在 HJ 開池。這兩個位置拿 AJo 都只開到 2bb。現在分別讓 BTN 和大盲直接推，其他人都棄。',
      '拿 LJ 那兩列比，跟注比例足足差 22%。到了 HJ，兩次卻都選擇 100% 跟注全下。若你想按這個差距來決定哪一手先練，下面一張圖剛好能試試。'
    ],chart:chart('開到 2bb 遇推，LJ 和 HJ 拿 AJo 多常跟注全下？',()=>
      jackRows(call),'四種情境都只剩你能決定。這裡看的是 AJo 已經開到 2bb 之後的跟注頻率。','call')},
    {title:'跟得一樣多，錯棄一次差多少？',paragraphs:[
      'LJ 兩次跟注和棄牌的 EV 差都是零，精度到 0.001bb，看不出哪一手棄了比較可惜。到了 HJ，對 BTN 棄少賺約 1.56bb，對大盲棄少賺約 1.12bb。',
      '你若在 HJ 還沿用 LJ 那一半左右的跟注率，假設每兩次遇到大盲全下就棄一次，平均每次少賺約 0.56bb。分母是 HJ 已經拿 AJo 遇到這個全下的次數。'
    ],chart:chart('同一手 AJo，跟注比棄牌多多少 EV？',()=>
      jackRows(ev),'後兩列都是每次跟注全下，但面對 BTN 推時棄牌，比面對大盲推時棄牌多損失約 0.44bb。這裡固定對手按原策略打。','call','bb')},
    {title:'一手跟 BTN，另一手跟大盲，為什麼都能打平？',paragraphs:[
      'BTN 推，最後 42.5bb。大盲推，最後 41.5bb。都是補 18bb，打平要分到的比例不同。LJ 的 AJo 從 EV 倒推，恰好各自落在 42.35% 和 43.37%。',
      '移到 HJ，對兩家反而都分到約 46%。同樣分到四成六，底池多 1bb，就能再多拿約 0.46bb。這已經能解釋大部分的 0.44bb 差距。'
    ],chart:chart('只剩單挑，從原解跟棄差倒推 AJo 的攤牌權益',()=>
      jackRows(share),'HJ 對大盲的權益甚至略高，但平均分回的籌碼稍少。先用底池乘權益，再扣補進去的 18bb。')},
    {title:'換成 HJ 開池，對方就少推 AK 和 AQ 嗎？',paragraphs:[
      '你拿 A♠️J☘️。AK 原有十六組，扣掉 A♠️ 後剩十二組，AQ 也一樣。若兩種全推，最多就是二十四組。對 LJ 和 HJ，BTN 幾乎都把這二十四組推進來，大盲也差不多。',
      '但對 LJ，BTN 能推約 87 組，這些大 A 就占約 28%。對 HJ 能推約 112 組，大 A 只占約 21%。大盲也從約 22% 降到約 18%。組數幾乎沒減，占比卻明顯下降。'
    ],chart:chart('扣掉 AJo，兩家全下範圍和其中的 AK、AQ 各剩幾組？',()=>
      late.flatMap(s=>[[pairOfSeats(s)+' 全部',round(against(s,'AJo').weight,2)],
        [pairOfSeats(s)+' 大 A',copies(s,'AJo',stronger)]]),
      '每兩列一起讀。大 A 只算 AK 和 AQ，同花、不同花都算。組數按對手全下頻率加權，先不計其他人的棄牌資訊。',null,' 組')},
    {title:'再往下找，大盲竟然有 A7o，卻沒有 ATo',paragraphs:[
      '只數 A2 到 AT，不含 AJo 自己。從 LJ 換到 HJ，BTN 推的這些小 A 多了約六組，大盲多了約五組。點開大盲對 HJ 的範圍，會發現 ATo 和 ATs 都沒推。',
      '大盲拿 A7o 卻有 64.8% 推。你手上有 A♠️，原本十二組不同花 A7 剩九組，乘完約 5.83 組。A5o 也有 47.6% 推，還能再添約 4.28 組。',
      '翻牌 A❤️8🔷2♠️，若他拿 A🔷7☘️，你的 J 踢腳仍領先。換成 A🔷Q☘️，同樣中頂對卻是你要追。這些小 A 有幾組，會直接影響拿 AJo 跟注的好處。'
    ],chart:chart('你拿 AJo，全下範圍裡有幾組 A2 到 AT？',()=>
      jackRows((s,h)=>copies(s,h,smaller)),
      '最後一列的大盲約有 11.36 組，全來自 A7o、A6o 和 A5o。直接用一條踢腳門檻去猜會數錯。',null,' 組')},
    shift('大盲不再推 A7o，AJo 和 KQs 各少多少？',[
      '固定 HJ 開到 2bb。你拿 AJo 單挑 A7o，約有 72.6% 權益。換成 KQs 還沒有一對，攤牌平均只分到約 45.7%。',
      '讓大盲把 A7o 全部拿掉。AJo 只擋到其中三組，估計整段權益卻少約 1.27%。KQs 一組也沒擋，少了約 7.78 組全下牌，權益反而只少約 0.04%。',
      '這裡每次只改大盲一種手牌，忽略旁人棄牌。AJo 對原本全下範圍的試算是 45.09%，跟用原解 EV 倒推的 46.07% 有落差。不能把試算值當成原解重算過的跟注 EV。'
    ],late[3],['AJo','KQs'],['A7o','A5o','ATo','AKo','QQ']),
    {title:'同花 AT 能贏過不同花 AJ 嗎？',paragraphs:[
      '回到 LJ 開池。遇 BTN 和大盲推，AJo 兩次跟注和棄牌都打平。換 A♠️T♠️，跟 BTN 多約 0.24bb，跟大盲多約 0.86bb，兩次都值得跟。',
      '到了 HJ，遇 BTN 反過來是 AJo 多賺約 0.31bb。先看一個可能影響順序的例子。BTN 對 HJ 拿 AJo 每次推，你拿 AJo 對到一樣的牌，平均各半。換成 ATs 對 AJo，只能分到約 31%。',
      '這一手對照只能說明踢腳有什麼用。遇 AKo，ATs 又比 AJo 多約 4.5%。整段推牌都得算，才能比較跟注的收益。'
    ],chart:chart('LJ 和 HJ 拿 AJo、ATs 跟注全下，各比棄牌多多少 EV？',()=>
      late.flatMap(s=>['AJo','ATs'].map(h=>[pairOfSeats(s)+' '+h,ev(s,h)])),
      '最後兩列換大盲推。HJ 拿 ATs 比 AJo 多賺約 0.051bb，剛才對 BTN 的順序又換回來。','call','bb')},
    {title:'88 和 KQs 看到同樣兩家，還在意那 1bb 嗎？',paragraphs:[
      '再試兩手都不帶 A 的牌。拿 88，無論從 LJ 或 HJ 開池，跟大盲比跟 BTN 賺。你拿 88 時，大盲對 HJ 推的更小的口袋對約 35.6 組，BTN 只有約 19.7 組。',
      '換成 KQs，兩個位置都是跟 BTN 賺得更多。跟大盲也早就不用糾結了，連 LJ 都比棄牌多賺約 0.6bb。四種情境下，88 和 KQs 都每次跟注全下。',
      'HJ 拿 AJo 跟注大盲的 20bb 全下，每次比棄牌多賺約 1.12bb。若沿用 LJ 的打法只跟 52.5%，另外 47.5% 棄牌，平均每次遇到這個決定就少賺約 0.53bb。若要換算成每百手的損失，還要知道有多少手真的走到 HJ 拿 AJo 面對全下。'
    ],chart:chart('換成 88、KQs 開池，面對哪一家的全下，棄牌會多損失一些？',()=>
      late.flatMap(s=>contrast.map(h=>[pairOfSeats(s)+' '+h,ev(s,h)])),
      'HJ 拿 88，跟大盲比跟 BTN 多賺約 0.45bb。拿 KQs 剛好相反，跟 BTN 多約 0.49bb。','call','bb')}
  ],
  transfer:'HJ 拿 AJo，面對大盲推 20bb 每次都跟。有人堅持要照 LJ 的 52.5% 跟，其餘棄牌。對手策略不變，平均每次遇到這個全下會少賺多少？',
  resolution:'棄牌比例是 47.5%，乘上 1.121bb，平均每次少賺約 0.532bb。再把它換算成每百手的損失，還需要先知道有多少手真的走到這裡。',
  rule:'先算跟注比棄牌多賺多少，再看用了哪一個底池當分母。兩家都會推 AK 和 AQ 時，繼續數還有幾組踢腳輸你的 A 願意推。'
});
