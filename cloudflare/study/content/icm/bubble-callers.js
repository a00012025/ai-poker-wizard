import experiment from '../../bubble-folds.json' with {type:'json'};
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {potData} from '../../pot-study.js';
import {duel} from '../final/coverage-evidence.js';
import {ev,points,premium} from '../final/seat-evidence.js';

const {BTN,SB}=experiment.callers;
const {jam:co,decision:btn}=BTN;
const {decision:sb}=SB;
const chipBtn='ft-7972-CO-BTN-R14',chipSb='ft-7972-CO-SB-R14';
const pct=x=>+(100*x).toFixed(2);
const final=(spot,h)=>spot.hands[h].steps.at(-1);
const entries=(names,read)=>names.map(h=>[h,read(h)]);
const compare=(hands,read)=>hands.flatMap(h=>[BTN,SB].map((spot,i)=>[
  h+(i?' · 小盲':' · BTN'),read(spot,h)]));
const both=[...new Set([btn,sb,co,...BTN.folds,...SB.folds,chipBtn,chipSb])];
const tags=['ICM','千人賽','15.2%','泡沫前','非對稱碼量','CO','BTN','SB','BB','跟注全下'];
const pressure=hero=>({id:'t11600',hero,villain:4,pressureMetric:'rp'});
const headsUp=['88','ATo'];

const eights={
  id:'bubble-call-eights',title:'CO 推到 14bb，為什麼 BTN 會考慮跟 ATo，卻直接棄掉 88？',
  tags:[...tags,'Chip EV','88','99','ATo','12bb','棄牌效應'],
  focus:'88',holding:'8s8d',nodeIds:both,foldedCards:true,pressurePreset:pressure(5),
  focusByNode:{[co]:'A9o',[sb]:'ATo'},
  intro:'千人賽剩 152 人。UTG 到 HJ 都棄牌，CO 有 16bb，直接推到後面最深的 14bb。你在 BTN 有 12bb，拿 8♠️8🔷。小盲有 14bb，大盲只剩 4bb。',
  question:'CO 會推 22 到 77，99 以上卻都只開到 2bb。拿 88 連一手更大的口袋對都碰不到，這樣能跟嗎？',
  feedback:'這桌的 88 全部棄牌。換成 ATo，反而有兩成左右會跟注。把 CO 推的牌放進勝率計算機，你很可能更困惑，因為算出來是 88 的勝率比較高。少算了什麼？',
  transfer:'假設同桌的 CO 改拿 A9o、QTo 開到 2bb，只用 22 到 77 直接推。你拿 ATo 還能照原來的頻率跟注嗎？',
  resolution:'不能照搬。ATo 對 A9o 和 QTo 都有七成以上勝率，現在卻遇不到這兩手。CO 只推 22 到 77，ATo 需要反超，88 卻大幅領先。要決定 88 能不能跟，還得看兩個盲位會拿哪些牌跟進來。',
  rule:'泡沫前拿中口袋對跟注全下，先看對方有多少小對子，再看他有哪些牌的兩張點數都比你大。尤其前面幾家已經棄牌，這兩類牌出現的機會也會變。',
  sections:[
    {title:'先看不考慮獎金時，這手有多好跟',paragraphs:[
      '固定這八家的籌碼，從 UTG 到 BB 依序是 50、18、22、24、16、12、14、4bb。只算 Chip EV，BTN 拿 88 跟注比棄牌多約 2.82bb。ATo 也會跟，差約 2.36bb。',
      '到了泡沫前，BTN 整體跟注的頻率從約 14% 降到不到 7%。如果只是把原本最勉強的牌刪掉，應該是 88 比 ATo 更容易留下來。偏偏這兩手的順序反過來了。',
      '先別急著用風險溢價解釋。你同樣有 12bb，對手也都是 CO，輸給他一樣出局。要找出兩手的差別，得先把他的底牌攤開來看。'
    ],chart:chart('CO 推到 14bb，BTN 拿這兩手牌各有多常跟注？',()=>headsUp.flatMap(h=>[
      [h+' · Chip EV',rate(chipBtn,'C',h)],[h+' · 152 人',rate(btn,'C',h)]]),
      '兩桌的碼量相同，CO 自己會拿來全下的牌也隨著獎金壓力改變。','call')},
    {title:'CO 的牌換成 A9o，哪一手比較想看到？',paragraphs:[
      '88 碰到 66 很舒服，因為對手的兩張牌都是 6。換成 A9o 就不同了。兩張牌都比 8 大，發一張 A 或 9 都可能讓你落後。只看這兩家，88 對 A9o 約有 57% 勝率。',
      '你拿 ATo 遇到 A9o，翻牌 A☘️7🔷3♠️，兩家都中頂對，你的 T 踢腳領先。假如對手拿 QTo，翻牌換成 T☘️7🔷3♠️，這次換成靠 A 踢腳領先。這兩種對戰，ATo 都有七成以上勝率。',
      '這桌 CO 拿 A9o 每次都推，QTo 也有八成推。不過把所有牌按組合數和頻率加權，88 對全下範圍約有 61.72%，ATo 約有 60.53%。到這一步，還是 88 領先。'
    ],chart:chart('只看兩家的底牌，攤牌時有多少勝率？',()=>['66','A9o','QTo'].flatMap(v=>
      headsUp.map(h=>duel(h,v))),'每種對戰用不重複的底牌和公共牌模擬 25 萬次，平手各算一半。先不考慮其他人棄掉哪些牌。')},
    {title:'把前面四家棄牌的資訊加回來',paragraphs:[
      '假設 UTG 拿 84o，這桌每次都棄牌。換成 KQo，每次都開池。你看到 UTG 棄牌，還會覺得 84o 和 KQo 有一樣的機會躺在棄牌堆裡嗎？',
      '同樣的事情從 UTG 到 HJ 發生四次。這四家拿 A9o、KQo 都不會棄牌，拿 84o、87o 卻都會棄牌。留在牌堆裡的高張比例就比一開始高。',
      '現在逐家按棄牌範圍分配底牌。四家的八張牌不能互相重複，也不能跟你或 CO 手上的牌衝突。只加進這四次棄牌，估計 88 降到約 59.4%，ATo 升到約 62.2%。這裡就已經反過來了。'
    ],chart:chart('仍然只跟 CO 比大小，加入前四家棄牌後的試算',()=>headsUp.flatMap(h=>[
      [h+' · 只看兩家',pct(BTN.hands[h].base)],[h+' · 前四家棄牌',pct(BTN.hands[h].steps[0].equity)]]),
      '這裡還沒有看兩個盲位怎麼回應。CO 每一手牌的全下策略都維持原樣。')},
    {title:'高張變多，影響的是對手的底牌，還是接下來的五張牌？',paragraphs:[
      '現在把你跟注以後，兩個盲位也棄牌的情況算進來。一共六家棄牌。先固定 CO 每一手牌原本的對戰勝率，只改他拿到這些牌的機會。假如前面有人棄掉一張 6，六組 66 就只剩三組。光是對手各種底牌的比重改變，就讓 88 少了約 0.67%。',
      '接著固定雙方的底牌。發公共牌時也要扣掉前面棄掉的牌。拿 88，希望對手的兩張高牌都沒中，自己還有機會中暗三條。現在高張比較容易出現，這手又少了將近 2%。',
      'ATo 在這兩項都受益。比方說你對著小對子，中 A 或 T 是最常見的反超方式之一。這些牌留在牌堆裡，對你就有利。'
    ],chart:chart('兩個盲位也棄牌時，勝率相對只看兩家改變多少？',()=>headsUp.flatMap(h=>[
      [h+' · CO 底牌比重',pct(final(BTN,h).composition)],[h+' · 公共牌分布',pct(final(BTN,h).runout)]]),
      '同一手牌的兩列相加，就是整體勝率的變化。試算使用每家在這條行動線上的棄牌頻率。',null,points)},
    {title:'把 88 往上移一格，99 有什麼不一樣？',paragraphs:[
      '你拿 99，CO 還是會推 88。碰到 A9o，假設翻牌 9、7、3，對方中頂對，你卻是三條。這兩個改變都對你有利。假設兩個盲位都棄牌，估計你對 CO 從 88 的 59.24% 提高到 99 的 62.79%。',
      '現在才看原解的決定。88 跟注比棄牌少約 0.498，99 則多約 0.024。ATo 跟注只比棄牌少約 0.0015，混合頻率可能受收斂誤差影響。實戰更值得記住的是 88 跟 99 分在兩邊。',
      '還有一件事。你現在跟注，兩個盲位也可能跟進來。前面試算的是只剩你跟 CO 時的勝率，原解的跟注 EV 則連後面還有人參與的情況都算進去了。'
    ],chart:chart('BTN 跟注比棄牌多多少獎金 EV？',()=>entries(['88','99','ATo','AJo'],h=>gap(btn,h,'C','F')),
      '這張圖直接讀取原解。正數代表跟注較好，零附近要留意混合與收斂誤差。',null,ev)},
  ],
};

const lastTwelve={
  id:'bubble-last-twelve',title:'拿 ATo 在 BTN 只跟兩成，換到小盲要多補 1.5bb，怎麼反而每次都跟？',
  tags:[...tags,'Chip EV','ATo','A9s','KQs','12bb','14bb','風險溢價'],
  focus:'ATo',holding:'AdTs',nodeIds:[sb,...both.filter(k=>k!==sb)],
  focusByNode:{[co]:'QTo',[BTN.folds[4]]:'AKs',[SB.folds[5]]:'AKo'},
  foldedCards:true,pressurePreset:pressure(6),
  intro:'千人賽剩 152 人。CO 有 16bb，推到 14bb。這次 BTN 拿著 12bb 棄牌，輪到你在小盲看見 A🔷T♠️。你有 14bb，後面的大盲只有 4bb。',
  question:'坐在 BTN 拿同樣的 ATo，大部分時候都會棄牌。換到小盲，跟注要多放 1.5bb，你反而更想跟嗎？',
  feedback:'這桌的小盲每次都跟。想知道這 1.5bb 的差別，先假設後面的人都棄牌，算算你打贏了到底能拿回多少。',
  transfer:'如果 BTN 這次跟了，手上的 ATo 還能繼續嗎？假設你拿的是 AJs 呢？',
  resolution:'兩手都棄牌。CO 拿來推的 A9o 和 A8o 都被你的 AJs 壓制。可是 BTN 願意跟的牌裡有 AQ 和 AK，碰上這些牌就換你的踢腳被壓制。輪到小盲面對 CO 全下、BTN 跟注時，連 AKo 都會棄牌。',
  rule:'跟注全下時，先算自己能贏的底池，再看還有誰能淘汰你。前面多一個人跟注，和後面少一個人能跟注，對你的影響剛好可能相反。',
  sections:[
    {title:'小盲多跟 1.5bb，贏了多拿多少？',paragraphs:[
      '先坐回 BTN。你跟 12bb，兩個盲位都棄牌。CO 推了 14bb，但沒人跟最後那 2bb，這部分會退給他。你能贏的是兩份 12bb、兩個盲注和 1bb 的 ante，一共 26.5bb。',
      '換成小盲。你已經放了 0.5bb，再跟 13.5bb。假設大盲棄牌，這次 CO 的 14bb 都算進去，最後是兩份 14bb、大盲的 1bb 和 1bb 的 ante，一共 30bb。',
      '假設後面的人都棄牌。你換到小盲多跟 1.5bb，贏下整池卻多拿回 3.5bb。換成所需勝率，兩個位置其實只差不到 0.3%。光看價格，很難解釋為什麼策略會差到八成。'
    ],chart:chart('假設只跟 CO 單挑，先算籌碼損益兩平的勝率',()=>[
      ['BTN · 12 ÷ 26.5',pct(BTN.call/BTN.pot)],['小盲 · 13.5 ÷ 30',pct(SB.call/SB.pot)]],
      '只算 Chip EV，兩個位置的 ATo 都會跟。上圖沒有把出局的代價算進去。')},
    {title:'多一個 BTN 棄牌，留給小盲的 ATo 有比較好打嗎？',paragraphs:[
      'CO 直接推，拿到 A9o 每次都推，拿到 QTo 大約八成推。這兩手跟 ATo 都共用一個點數，另一張又比你小。換位置前後，CO 都會這樣打。',
      '不過已知其他人棄牌，留在牌堆裡的牌就可能不同。先算你坐在 BTN 跟注，兩個盲位都棄牌。再算 BTN 已經棄牌，你坐在小盲跟注，大盲也棄牌。兩次都根據另外六家各自的棄牌範圍估算。',
      '結果 ATo 只差約 0.1%。這兩次只剩你跟 CO 時，攤牌條件真的很像。下一步要看的是，有多常不能只跟 CO 單挑。'
    ],chart:chart('排除其他人跟進來的情況，對 CO 的估計勝率',()=>compare(['ATo','AJo'],(spot,h)=>pct(final(spot,h).equity)),
      'ATo 約 62.23% 和 62.33%。換成 AJo，兩個位置都略高於 63%。')},
    {title:'BTN 跟了，還有誰能把你淘汰？',paragraphs:[
      '你在 BTN 跟注，小盲拿 QQ 還是會跟，AKs 也有超過九成會跟。假設小盲拿 QQ，最後公共牌都沒有幫到你，就算你贏過 CO 的 A9o，還是一個籌碼都拿不回來。',
      '你在小盲跟注，BTN 已經棄牌，只剩一個 4bb 的大盲。他也可能拿 QQ 跟注，但最多跟到 4bb。假設大盲贏了主池，你只要贏過 CO，還是能拿走兩家各自多放的 10bb。',
      '所以兩桌都有人跟進來，後果卻很不一樣。小盲能贏走 BTN 的全部籌碼，大盲只能贏走小盲放進去的前 4bb。',
      '這時小盲拿 ATo、AJs 都會棄牌。CO 推的牌裡有 A9o、A8o，兩手都被 AJs 壓制。BTN 願意跟的牌裡卻有 AQ、AK，換成小盲被大踢腳壓制。光看 CO 的全下範圍，很容易漏掉 BTN 的跟注有多強。'
    ],chart:chart('你跟注後，至少再有一人跟注的估計機會',()=>compare(['ATo','88','KQs'],(spot,h)=>pct(spot.hands[h].overcall.rate)),
      '固定你的牌和 CO 已經全下，按每個位置當時的策略試算。BTN 身後有兩家，小盲身後只剩一家。','call')},
    {title:'如果最怕有人跟進來，拿 KQs 不就更好？',paragraphs:[
      '在 BTN 拿 KQs，小盲的 KK 和 QQ 各少三組。換成 ATo，變成 AA 少三組。至於 AKs，拿這兩手牌都各擋掉一組。只看有人在後面跟進來的機會，KQs 的確比 ATo 低。可是你能擋掉盲位的強牌，也會擋住 CO 全下的 KQo、QTo。',
      '而且 CO 拿 A9o 時，你的 KQs 還要想辦法反超。ATo 卻剛好壓制對方。小盲只跟 CO 單挑，計入六家棄牌後，ATo 的估計勝率比 KQs 高了將近 3%。',
      '把 KQs 換成 A9s 呢？同樣拿走一張 A，碰到 A9o 卻常常只能平分，遇到 QTo 對手又有兩張比 9 大的牌。原解裡小盲的 KQs 全部棄牌，A9s 也幾乎全部棄牌。'
    ],chart:chart('你在小盲，遇到 CO 兩種常推的牌',()=>['A9o','QTo'].flatMap(v=>
      ['ATo','A9s','KQs'].map(h=>duel(h,v))),'這裡單獨比較兩種對戰，平分算一半。A9s 比 ATo 多了同花的機會，少了踢腳帶來的優勢。')},
    {title:'最後再回來看兩家的獎金壓力',paragraphs:[
      '開打前，BTN 對 CO 的風險溢價約 '+premium(11600,5,4)+'%，小盲對 CO 約 '+premium(11600,6,4)+'%。再加上小盲的價格稍微好一點，後面能跟注的人也變少了，幾個差異對 ATo 都是往同一個方向。',
      '這些因素在原解裡一起變動，沒辦法把兩家的 EV 差額逐項分配。尤其不能把開打前的風險溢價直接加到底池賠率上，這樣會忽略哪一家已經投入了多少，也沒處理第三家跟注的情況。',
      '回到實戰，你可以先記住這桌小盲的 ATo 願意跟，A9s 多了同花的機會，仍然補不回踢腳從 T 降到 9 的差距。假設大盲換成 20bb，他也能把你淘汰。這時候連「後面只剩一家」的意義都變了。'
    ],chart:chart('CO 直接全下，你跟注比棄牌多多少獎金 EV？',()=>compare(['ATo','A9s','KQs'],(spot,h)=>gap(spot.decision,h,'C','F')),
      'BTN 的 ATo 接近無差異，小盲則明顯偏好跟注。其他兩手雖然也變好，還是低於棄牌。',null,ev)},
  ],
};

const pile={
  id:co,calls:['BTN','SB','BB'],
  holdings:{CO:'7h7d',BTN:'JhJc',SB:'QhQc',BB:'AsAd'},
  boards:['9s5s2s8h3s','9s5s2s8hJs','9s5s2s8h7c'],
};
const afterBoth=btn+'-C-C',overcall=btn+'-C';
const last=[experiment.decision,BTN.folds.at(-1),SB.folds.at(-1),afterBoth];
const callers=read=>['都棄牌','只有 BTN 跟','只有小盲跟','兩家都跟'].map((name,i)=>[name,read(i)]);

const fourWay={
  id:'bubble-four-way',title:'大盲只剩 4bb，CO 推，BTN 和小盲都跟，KK 還要棄牌？',
  tags:[...tags,'主池','邊池','4bb','AA','KK','AKo'],
  nodeIds:[afterBoth,...last.slice(0,3),overcall,btn,sb,co],
  pressurePreset:pressure(7),focus:'KK',holding:'KsKd',
  focusByNode:{[co]:'77',[btn]:'JJ',[overcall]:'QQ',[last[1]]:'AKo',[last[2]]:'AKo'},
  intro:'千人賽剩 152 人。CO 有 16bb，推到 14bb。BTN 跟 12bb，小盲跟到 14bb。輪到你，大盲只有 4bb，手上是 K♠️K🔷。已經放了 1bb，再跟 3bb 就能攤牌。',
  question:'底池裡已經有 42bb，拿 KK 只要跟 3bb。你覺得自己要有多少勝率才夠？',
  feedback:'先看你有資格贏哪一池。跟完桌上有 45bb，裡面只有 17bb 跟你有關。只算籌碼需要 17.65% 勝率，原解在這裡連 KK 都幾乎每次棄牌。',
  transfer:'假設 CO 推到 14bb，BTN 跟了 12bb，小盲棄牌。現在你能贏的主池變小了，KK 還要棄嗎？',
  resolution:'主池剩 13.5bb，但 KK 變成每次都跟。小盲棄牌仍會留下 0.5bb，主池少了 3.5bb，卻也少了一家幾乎只拿 QQ 以上和 AKs 跟注的對手。比較底池賠率之前，先看少掉的是哪個人的哪一段範圍。',
  rule:'多人翻前全下，先算最短碼能贏多少。再看如果他棄牌，其他人還會爭哪幾個底池，有誰可能先出局。',
  sections:[
    {title:'跟 3bb，最多能贏回多少？',paragraphs:[
      '你的籌碼只能跟到 4bb。四個人各放 4bb，再加 1bb 的 ante，主池一共 17bb。如果拿 3 除以桌上全部的 45bb，會算出只需要 6.67% 的勝率，連正確門檻 17.65% 的一半都不到。',
      '接著看 BTN。他比你多放 8bb。CO 和小盲各拿出同樣的 8bb，三家另外打 24bb。最後 CO 和小盲還各有 2bb 放在中間，兩家再打 4bb。',
      '所以即使你拿到全桌最大的牌，最多也只能把 4bb 變成 17bb。剩下 28bb 必須發給別人。'
    ],chart:chart('CO 推到 14bb，BTN 和小盲的跟注如何影響大盲能贏的主池？',()=>
      callers(i=>potData(pile).variants[i+4].pots[0].amount),
      '只有 BTN 跟時，小盲棄掉的 0.5bb 還在。只有小盲跟時，BTN 沒有留下任何籌碼。',null,'bb')},
    {title:'BTN 已經跟了 12bb，小盲還會拿哪些牌跟注？',paragraphs:[
      'CO 拿 77 會推，BTN 拿 JJ 會跟。只想到這兩手，KK 當然很想打光。但小盲是在看完兩家行動之後，還願意把 14bb 全部放進去的人。',
      '如果 BTN 棄牌，小盲拿 99、ATo、AKo 都跟。現在 BTN 已經跟注，小盲三手都棄牌。剩下次數夠多的跟注，集中在 QQ、KK、AA 和 AKs。',
      '你拿兩張 K，對方的 KK 只剩一組，AKs 也只剩兩組可能的花色，AA 卻還有六組。這裡先只扣掉你自己的牌，還沒有從 CO 和 BTN 的範圍推估另外四張底牌。'
    ],chart:chart('CO 推到 14bb，BTN 的決定怎麼影響小盲跟注？',()=>['ATo','AKo','AKs','QQ'].flatMap(h=>[
      [h+' · BTN 棄牌',rate(sb,'C',h)],[h+' · BTN 跟注',rate(overcall,'C',h)]]),
      '小盲整體跟注率從 7.54% 降到 1.65%。同樣拿 AK，這時候有沒有同花就會改變決定。','call')},
    {title:'如果你棄牌，誰可能先出局？',paragraphs:[
      '大盲棄牌後還有 3bb。CO 就算輸了，自己留著 2bb。BTN 和小盲卻都已經把籌碼打光。這時你完全不必冒出局的風險，就有機會看到其他人先出局。',
      '如果跟注又輸掉主池，你就出局了。即使 BTN 和小盲也一起出局，這手開打前你的籌碼比他們都少。站在泡沫前，保住最後 3bb 的獎金價值，不能只用三個大盲來衡量。',
      '回頭看原解，兩家都跟時，大盲拿 AA 跟注比棄牌多約 2.415，KK 卻少約 0.675。KK 只剩 0.03% 跟注，這麼小的頻率可能來自收斂誤差。'
    ],chart:chart('大盲拿 KK，跟注比棄牌多多少獎金 EV？',()=>callers(i=>gap(last[i],'KK','C','F')),
      '只要 BTN 或小盲有一家棄牌，KK 跟注就有明顯優勢。兩家都跟才反過來。',null,ev)},
    {title:'換成 AA，試著只改一張河牌',potStudy:pile,paragraphs:[
      '現在假設 CO 推到 14bb，後面三家都跟，CO 自己還剩 2bb。把大盲的 KK 換成 A♠️A🔷。CO 拿 7❤️7🔷，BTN 拿 J❤️J☘️，小盲拿 Q❤️Q☘️。這四手在原解裡都會走到這裡。接下來的公共牌是為了練習分池而選的。',
      '前四張固定是 9♠️5♠️2♠️8❤️。河牌 3♠️，大盲成花，拿走 17bb。小盲的 QQ 雖然輸給 AA，卻贏過 JJ 和 77，兩個邊池一共 28bb 都是他的。BTN 被淘汰。',
      '河牌改成 J♠️。大盲一樣拿走 17bb，BTN 的三條 J 贏下 24bb，小盲只剩最後一個 4bb 的邊池。這次四個人都還在。再換成 7☘️，CO 的三條 7 贏走全部 45bb，加上自己留下的 2bb，一共 47bb。'
    ]},
    {title:'如果只多一個人跟，怎麼判斷該留哪些牌？',paragraphs:[
      '回到 CO 直接推的時候。假如 BTN 和小盲都棄牌，大盲會跟約 23%。如果 BTN 願意跟，小盲棄牌，大盲就只跟約 2.5%。換成 BTN 棄牌、小盲跟，大盲只跟約 1.7%。',
      '這兩種情況最有意思的是 AKo。只有 BTN 跟，大盲拿 AKo 跟約 98%。只有小盲跟，大盲拿 AKo 卻只跟約 5%。兩次跟注和棄牌的 EV 都很近，實戰不要把頻率落差理解成一次非常嚴重的錯誤。',
      '先記得看主池。只有 BTN 跟，你補 3bb 打 13.5bb。只有小盲跟，你補同樣的 3bb，卻只打 13bb。兩家跟注的範圍、這次有誰可能出局也跟著改變了。光看自己拿 AK，或是桌上推進來多少籌碼，都不夠。',
      '只剩 BTN 跟注時，小盲棄牌留下 0.5bb，主池從 17bb 減到 13.5bb。BB 的 KK 從每次棄牌變成每次跟注。雖然能贏的籌碼少了 3.5bb，卻也少了一家幾乎只拿 QQ 以上和 AKs 跟注的對手。'
    ],chart:chart('大盲拿 AKo，只多一個人跟注，兩個決定差多少？',()=>[
      ['只有 BTN 跟',gap(last[1],'AKo','C','F')],['只有小盲跟',gap(last[2],'AKo','C','F')]],
      '一邊多約 0.029，另一邊少約 0.012。兩次都比前面 KK 遇到 CO 推、兩家跟注的差距小很多。',null,ev)},
  ],
};

export const bubbleCallers=[eights,lastTwelve,fourWay];
