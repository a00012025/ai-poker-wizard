import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {duel} from '../final/coverage-evidence.js';
import {ev,premium,versus} from '../final/seat-evidence.js';
import {equityWithout,versus as facing} from '../core/defence-ranges.js';

const co='ai20-CO',btn='br-ai20-CO-R2',sb=btn+'-F';
const openJam='br-ai20-CO-R14',sbJam=openJam+'-F';
const afterBtn=btn+'-R12-F-F',afterSb=sb+'-R14-F';
const afterFive=btn+'-R5-F-F',afterFourHalf=sb+'-R4.5-F';
const lastBtn=afterFive+'-R12',lastSb=afterFourHalf+'-R14';
const chipCo='as20-CO',chipBtnJam='ft-7972-CO-BTN-R14';
const chipSb='ft-7972-CO-SB-R2';
const tags=['ICM','千人賽','泡沫前','15.2%','非對稱碼量','CO','BTN','SB','3bet jam'];
const pressure=(hero,villain)=>({id:'t11600',hero,villain,pressureMetric:'rp'});
const byHand=(hands,read)=>hands.map(h=>[h,read(h)]);

const suitedBroadway={
  id:'bubble-resteal-kqs',title:'泡沫前拿 KQs，願意推 12bb，為什麼不願意跟 12bb？',
  focus:'KQs',holding:'KsQs',tags:[...tags,'12bb','KQs','AJo','風險溢價','Chip EV'],
  nodeIds:[btn,openJam,sb,sbJam,co,chipCo,chipBtnJam,afterBtn],pressurePreset:pressure(5,4),
  focusByNode:{[co]:'KJo',[chipCo]:'AQo',[afterBtn]:'A7o'},
  intro:'千人賽剩 152 人，前面四家棄牌。CO 有 16bb，開到 2bb。你在 BTN 拿 K♠️Q♠️，有 12bb，後面小盲有 14bb，大盲只有 4bb。看完牌，你打算直接推。',
  question:'把牌局倒回去。假如 CO 一開始就推，牌還是那兩張，最多也只會輸 12bb。你還要打光嗎？',
  feedback:'這次要棄牌。面對 2bb，原解的 KQs 每次都推。面對全下，每次都棄牌。有趣的是，單看 CO 的兩段範圍，KQs 對他直接推的牌還多一點勝率。',
  transfer:'換到小盲，BTN 已經棄牌，只剩一個比你短的大盲。這次拿 KQs 能跟 CO 的全下嗎？',
  resolution:'還是棄牌。小盲面對 2bb 一樣會推，推比棄牌多約 0.272 的獎金 EV。CO 直接推，跟注卻比棄牌少約 0.140。把底牌換成 AJo，兩個位置才都能跟注全下。',
  rule:'願意主動推時，先想想你能讓誰棄牌。換成跟注全下，重新看你得拿什麼牌跟誰攤牌，輸了以後還有沒有籌碼。',
  sections:[
    {title:'CO 放了 2bb，還可以把牌丟掉',paragraphs:[
      '底池現在有 4.5bb，包含 CO 的 2bb、兩個盲注和 1bb 的 ante。你推 12bb，假如兩個盲位跟 CO 都棄牌，這 4.5bb 就是你的。要是 CO 已經推了，你跟 12bb，兩個盲位都棄牌，還是得贏過 CO 才能獨得底池。',
      '有沒有辦法少冒一點風險？CO 開到 2bb 時，平跟也有正的獎金 EV，比直接推少約 0.043。加到 5bb 則連棄牌都比不上。你若加到 5bb，小盲或 CO 再推，你才棄牌，就只剩 7bb。大盲只有 4bb，他跟注全下不會讓你再做一次決定。'
    ],chart:chart('BTN 拿 KQs，各種打法的獎金 EV 減去當下棄牌的 EV',()=>[
      ['對 2bb 跟注',gap(btn,'KQs','C','F')],['加到 5bb',gap(btn,'KQs','R5','F')],
      ['推 12bb',gap(btn,'KQs','R12','F')],['跟注全下',gap(openJam,'KQs','C','F')]],
      '前三項都是 CO 開到 2bb。最後一項換成 CO 先推，這時跟注就要打光。',null,ev)},
    {title:'CO 直接推，少了哪些你最不想遇到的牌？',paragraphs:[
      '翻開 CO 兩個尺寸的範圍。AK、AQ 和 99 以上的對子都開到 2bb。你拿 KQs 最怕兩家都中頂對，對方踢腳是 A。CO 一推，這批 AK、AQ 都不在裡面了。',
      '反過來，CO 的 KJo 和 QJo 共 24 組都直接推。扣掉你手上的黑桃 K、黑桃 Q，各剩 9 組。對上其中任何一手，KQs 大約有四分之三的勝率。把所有牌算進來，KQs 對全下範圍的估計勝率還有 58.6%。'
    ],chart:chart('只跟 CO 單挑到河牌，兩手牌對各開池範圍的估計勝率',()=>[
      ['KQs 對 2bb',versus(co,'KQs','R2','eq')],['KQs 對全下',versus(co,'KQs','R14','eq')],
      ['AJo 對 2bb',versus(co,'AJo','R2','eq')],['AJo 對全下',versus(co,'AJo','R14','eq')]],
      '按開池頻率和剩餘組合加權，平手各分一半。沒有重建其他人的棄牌。對 2bb 的數字包含 CO 之後可能棄的牌，不能拿來當你推完被跟注時的勝率。')},
    {title:'超過五成八，為什麼還不夠？',paragraphs:[
      'CO 推到 14bb 就能讓後面每一家打光。假設你跟 12bb，兩個盲位都棄牌，CO 多放的 2bb 會退回。最後底池 26.5bb，只算籌碼，12 除以 26.5，勝率約 45.3% 就能跟。',
      '現在看輸掉的代價。CO 輸給你還有 4bb，輪到你輸就出局了。桌上本來就有一家只剩 4bb。你棄牌能保留的獎金 EV，跟冒出局風險去拚翻倍，要放到同一個獎金結構下比。',
      '表上的風險溢價可以看出誰比較怕輸。實戰這手有盲注和 ante，後面還有人能跟注，不能把 16.41% 直接加到 45.3%，當成跟注門檻。'
    ],chart:chart('同桌兩兩打光，各自承擔的風險溢價',()=>[
      ['BTN 對 CO',premium(11600,5,4)],['CO 對 BTN',premium(11600,4,5)],
      ['SB 對 CO',premium(11600,6,4)],['CO 對 SB',premium(11600,4,6)]],
      '每列前面的位置是你。BTN 和小盲輸給 CO 都會出局，CO 輸給這兩家，分別還有 4bb 和 2bb。')},
    {title:'AJo 能跟注，差別在 CO 也有 A9o',paragraphs:[
      '先只看 KJo。你拿 KQs 或 AJo 都很喜歡遇到它。現在把 CO 的牌換成 A9o，KQs 的勝率只剩約 45%，AJo 卻有約 73%。兩家同時中 A，J 踢腳還是領先。',
      'CO 還會拿 A2s 到 A9s 直接推。這八手同花 Ax，扣掉 AJo 的那張 A，每手仍有三組。原解裡，BTN 拿 AJo 每次都跟。小盲已經下了半個大盲，還要再跟 13.5bb，同樣願意跟。'
    ],chart:chart('CO 推到 14bb，BTN 和小盲各自跟注全下的獎金 EV 減去棄牌 EV',()=>[
      ['BTN · KQs',gap(openJam,'KQs','C','F')],['BTN · AJo',gap(openJam,'AJo','C','F')],
      ['SB · KQs',gap(sbJam,'KQs','C','F')],['SB · AJo',gap(sbJam,'AJo','C','F')]],
      '小盲這兩列都已經看到 BTN 棄牌。跟注以後，大盲還能決定要不要把自己的 4bb 也打進來。',null,ev)},
    {title:'換成 Chip EV，KQs 對手更強，卻可以跟',paragraphs:[
      '八個位置的籌碼都不變，只算 Chip EV。CO 現在會把 AQo 的 12 組都拿去推，還會推一部分 AKo。你拿 KQs，對這段全下範圍的估計勝率只剩 52%。',
      '即使如此，BTN 每次都跟注，跟注比棄牌多約 1.57bb。回到泡沫前，對手把 AQo 留在 2bb，你的攤牌勝率更高，獎金 EV 卻不夠跟。兩桌連開池範圍都變了，無法把這兩個 EV 相減來算泡沫前的代價。'
    ],chart:chart('CO 直接推，兩種賽局各用自己的全下範圍估計單挑勝率',()=>[
      ['KQs · Chip EV',versus(chipCo,'KQs','R14','eq')],['KQs · 泡沫前',versus(co,'KQs','R14','eq')],
      ['AJo · Chip EV',versus(chipCo,'AJo','R14','eq')],['AJo · 泡沫前',versus(co,'AJo','R14','eq')]],
      '兩手牌對泡沫前的全下範圍都更有勝算。再看 BTN 的跟注決策，KQs 從每次都跟改成全部棄牌，AJo 在兩桌都跟。')},
    {title:'回到你推 12bb 的那一手，能打掉比你強的牌嗎？',paragraphs:[
      'CO 開到 2bb，你推 12bb，兩個盲位都棄牌。現在 CO 拿 A7o 會棄牌。假設兩家攤牌，這十二組 A7o 對你的 KQs 還有約 54% 的勝率。能直接贏到這個底池，很有價值。',
      '換成 ATo，CO 就每次跟注了。扣掉你的 K♠️Q♠️，CO 有逐手明細的約 379.54 組牌，約 86.38 組會跟注。裡面有前面說過的 AK、AQ 和大對子。你的 KQs 對這段跟注範圍只剩約 37% 勝率。要知道推 12bb 值不值得，還得算上 CO 拿 A7o 棄牌的那些次數。',
      '換成 BTN 棄牌、輪到 14bb 的小盲。CO 開到 2bb，小盲的 KQs 直接推比棄牌多約 0.272 GTOW EV。CO 先推，KQs 跟注卻比棄牌少約 0.140。換成 AJo，BTN 和小盲才都能跟注全下。'
    ],chart:chart('KQs 對 CO 開池的全部、棄牌和跟注範圍各有多少估計勝率？',()=>[
      ['開到 2bb',versus(co,'KQs','R2','eq')],['遇推棄牌',versus(afterBtn,'KQs','F','eq')],
      ['遇推跟注',versus(afterBtn,'KQs','C','eq')]],
      '後兩列都已看到兩個盲位棄牌，按 CO 各手牌的剩餘組數估算。CO 若棄牌就不必攤牌，中間一列只用來比較被打掉的牌有多強。')},
  ],
};

const seven={
  id:'bubble-resteal-seven',title:'BTN 只剩 12bb，拿 A7o 加到 5bb，打算留下 7bb 做什麼？',
  focus:'A7o',holding:'As7d',tags:[...tags,'12bb','A7o','A7s','阻擋效應','3bet'],
  nodeIds:[btn,co,openJam,afterBtn,afterFive,lastBtn],pressurePreset:pressure(5,4),
  focusByNode:{[co]:'AKo',[afterBtn]:'ATo',[afterFive]:'87s'},
  intro:'千人賽剩 152 人，棄牌到 CO，他有 16bb，開到 2bb。你在 BTN 有 12bb，拿 A♠️7🔷。小盲有 14bb，大盲有 4bb。假如決定再加注，你會想直接推，還是加到 5bb？',
  question:'加到 5bb 就已經投入超過四成籌碼，遇到全下能不能棄牌？乾脆一開始就推呢？',
  feedback:'原解把 A7o 分在棄牌和加到 5bb，沒有拿去推。整個 BTN 範圍只有約 1.3% 會加到 5bb。把這些牌逐手數過，出現最多的是 AA，排第二的居然就是 A7o。',
  transfer:'如果你打算簡化打法，不想記 A7o 哪幾次加到 5bb，全部改成直接推可以嗎？',
  resolution:'這桌全部棄牌就好。加到 5bb 和棄牌的獎金 EV 幾乎一樣，直接推卻比棄牌少約 0.146。換成 A7s，直接推比棄牌多約 0.024。',
  rule:'同樣能擋住 AA、AK，還得問自己，被跟注以後哪一手比較能贏。想省掉一個加注尺寸，先比改成棄牌和改成全下各差多少 EV。',
  sections:[
    {title:'先把棄牌放進選項',paragraphs:[
      '拿 A♠️7🔷 面對 2bb，原解約 78% 棄牌，22% 加到 5bb。如果只看打算入池的那幾次，很容易以為這手是好用的 3bet 詐唬牌，值得多加幾次。',
      '看獎金 EV，加到 5bb 甚至比棄牌少約 0.0008。差距小到可能受收斂誤差影響。平跟和直接推就差得遠了，兩個都明顯比棄牌差。'
    ],chart:chart('BTN 拿 A7o，三種入池方式的獎金 EV 各自減去棄牌 EV',()=>[
      ['跟 2bb',gap(btn,'A7o','C','F')],['加到 5bb',gap(btn,'A7o','R5','F')],['推 12bb',gap(btn,'A7o','R12','F')]],
      '加到 5bb 和棄牌的收益很接近。A7o 的平跟率和直接推的頻率都是 0%，兩種打法都算過，收益都低於棄牌。',null,ev)},
    {title:'只加注兩成，怎麼比 AJs 常見？',paragraphs:[
      '換到 CO 的角度看。你只知道 BTN 加到 5bb，想像一下會看到哪些牌。先不扣掉你手裡的兩張牌，AJs 有四組，約 26% 會加到這個尺寸。A7o 用這個尺寸的頻率更低，卻有十二組。',
      '四組乘以 25.63%，約 1.03 組。十二組乘以 21.95%，約 2.63 組。假設你在 CO 拿 A❤️K☘️，兩手都會少掉四分之一，分別剩約 0.77 和 1.98 組。只看你跟 BTN 兩家的牌，遇到 A7o 的機會依然高出一倍多。'
    ],chart:chart('BTN 加到 5bb 的牌當中，這幾手各占多少組？',()=>
      byHand(['AA','A7o','ATo','A9o','A5o','AJs'],h=>handCombos(btn,h,'R5')),
      '這裡還沒扣掉 CO 的底牌。AA 有六組，其中約 5.8 組會加到 5bb。圖中只列部分手牌。',null,' 組')},
    {title:'黑桃 7 換掉方塊 7，擋住的 AK 一樣多',paragraphs:[
      '回到 BTN。CO 的 AA、AK 都會開到 2bb。你拿走黑桃 A，AA 從六組剩三組，AK 從十六組剩十二組。如果把方塊 7 換成黑桃 7，這兩個數字完全不變。',
      '但是遇到 AKo，你拿 A♠️7♠️ 可能靠黑桃同花贏。這手在原解約 97% 直接推，剩下平跟。拿 A♠️7🔷 也可能做成同花，卻得等到牌面有四張同花色，才能用手裡那一張湊足五張。'
    ],chart:chart('遇到 CO 的兩種強牌，A7o 和 A7s 各有多少攤牌勝率？',()=>[
      duel('A7o','AKo'),duel('A7s','AKo'),duel('A7o','AA'),duel('A7s','AA')],
      '在合法花色搭配中估算單挑結果。這兩組對局只用來看同花的價值，沒有假設 CO 只用這些牌繼續。')},
    {title:'加到 5bb，哪一家還能讓你多放 7bb？',paragraphs:[
      '假設是小盲推，另外兩家都棄牌。你可以棄牌留下 7bb。如果跟注，你跟小盲各放 12bb，加上 CO 的 2bb、大盲的 1bb 和 1bb 的 ante，最後底池 28bb。只看籌碼，補 7bb 要有 25% 勝率。',
      '假設兩個盲位都棄牌，換 CO 要你打光。CO 開池的 2bb 已經算在他的 12bb 裡面，現在多出來的是小盲的 0.5bb。最後底池 26.5bb，一樣跟 7bb，所需勝率升到 26.4%。兩種情形跟輸都會出局，還得看獎金壓力和對方用來推的牌。',
      '如果最後只有大盲跟注，他最多只能放 4bb。多出來的 1bb 會退給你，還有 8bb 留在面前。你一開始就推 12bb，最後也只有大盲跟，結果一樣會留下 8bb。'
    ],chart:chart('BTN 分別跟三家單挑打光時的風險溢價',()=>[
      ['對 CO',premium(11600,5,4)],['對 SB',premium(11600,5,6)],['對 BB',premium(11600,5,7)]],
      '這裡看兩家打光的風險方向。面對已經加到 5bb 的底池，要不要再跟注不能直接套這三個數字。')},
    {title:'再往上找，哪一手不同花 Ax 才願意推？',paragraphs:[
      'A8o 只有約萬分之一加到 5bb，其他都棄牌。A9o 又有約 15% 加到 5bb。兩手跟 A7o 一樣，都沒有直接推。到了 ATo，原解才把八成多拿去推，剩下加到 5bb。',
      'CO 如果一開始就全下呢？A7o 連剛才那個接近打平的選項都沒有了，跟注比棄牌少約 1.44 的獎金 EV。這時候連 A7s 都要棄牌。'
    ],chart:chart('CO 開到 2bb，BTN 推 12bb 的獎金 EV 減去棄牌 EV',()=>
      byHand(['A7o','A8o','A9o','ATo','A7s'],h=>gap(btn,h,'R12','F')),
      '比較這幾手時，別漏看最後的 A7s。同花足以讓 A7 在面對 2bb 時從不推變成幾乎每次都推。',null,ev)},
    {title:'A7s 更常推，是因為能打掉更多牌嗎？',paragraphs:[
      '你在 BTN 推 12bb，兩個盲位都棄牌。在能逐手核對的牌裡，CO 願意跟注的是開到 2bb 的 88 以上對子和 AT 到 AK，沒有一手用到 7。扣掉黑桃 A，這些牌約剩 81.38 組。你另一張是方塊 7 還是黑桃 7，這個數字都不變。',
      '不過 CO 會棄的牌裡面也有 A7o。你拿 A♠️7🔷，他還有七組 A7o。你拿 A♠️7♠️，他只剩六組。把開到 2bb 的所有牌重新加權，只看你和 CO 兩家，估計他的跟注率反而從 21.41% 微升到 21.46%。'
    ],chart:chart('BTN 推 12bb、兩盲棄牌，CO 跟注後兩手 A7 的估計勝率',()=>[
      ['A7o',versus(afterBtn,'A7o','C','eq')],['A7s',versus(afterBtn,'A7s','C','eq')]],
      '遇到 CO 跟注，同花讓你多了約 4% 的勝率。這裡比較的是被跟後的攤牌結果，還沒有算進兩個盲位可能跟注的情形。')},
    {title:'真的加到 5bb，CO 再推，剩下的 7bb 怎麼辦？',paragraphs:[
      '兩個盲位都棄牌，CO 再推到 12bb。現在輪回你，底池 19.5bb。拿 A7o，你對 CO 這段全下範圍的估計勝率約 40%，遠高於只算籌碼需要的 26.4%。單看 CO 願意推的 87s，你對它甚至有約 66% 勝率。',
      '但是你棄牌還有 7bb，比大盲起手的 4bb 都多。跟輸就出局。回到獎金 EV，跟注比棄牌少約 0.792。原本加到 5bb 的約 2.63 組 A7o，遇到 CO 再推都會棄牌。拿 A9o 也要棄牌。換成 ATo，加到 5bb 的約 2.08 組就全部跟注。',
      '不想記 A7o 哪幾次加到 5bb，可以先把它歸到棄牌。兩個選擇只差約 0.001 GTOW EV，直接推卻比棄牌少約 0.146。換成 A7s，全下反而比棄牌多約 0.024。'
    ],chart:chart('BTN 加到 5bb，兩盲棄牌，CO 推到 12bb。BTN 跟注的獎金 EV 減去棄牌 EV',()=>
      byHand(['A7o','A9o','ATo','AJs'],h=>gap(lastBtn,h,'C','F')),
      '這裡只看已經加到 5bb、又遇到 CO 全下的時候。你先前投入的 5bb 已在底池裡，棄牌可以保留剩下的 7bb。',null,ev)},
  ],
};

const deuces={
  id:'bubble-resteal-deuces',title:'拿 22 面對 CO 開到 2bb，為什麼小盲比 BTN 更常推？',
  focus:'22',holding:'2s2h',tags:[...tags,'14bb','22','33','小對子','Chip EV'],
  nodeIds:[sb,btn,co,chipSb,chipCo,sbJam,afterSb],pressurePreset:pressure(6,4),
  focusByNode:{[co]:'T8o',[chipCo]:'T8o',[afterSb]:'T8o'},
  intro:'千人賽剩 152 人。棄牌到 CO，他有 16bb，開到 2bb，BTN 的 12bb 棄牌。你在小盲有 14bb，拿 2♠️2❤️，後面是只有 4bb 的大盲。',
  question:'假如換到 BTN，最多只要冒 12bb 的風險。哪個位置會更常拿這手對子直接推？',
  feedback:'小盲每次都推，BTN 只推約 46%。把 22 換成 33，兩個位置就幾乎都推。要看這兩手之間差在哪裡，可以先數 CO 開池範圍裡的 A2o 和 K3o。',
  transfer:'如果你平時拿 22 在小盲面對 2bb，習慣再跟 1.5bb 看翻牌，到了泡沫前應該更常棄牌嗎？',
  resolution:'這桌反而從平跟改成直接推。只看籌碼，CO 用來開到 2bb 的牌少了一半左右。現在連 J9o、T8o 都開到 2bb，這些牌要是棄牌，對 22 都很有價值。',
  rule:'拿小對子考慮再全下時，先看後面還有幾家能讓你出局，再檢查開池的人把哪些兩張高牌放進這個尺寸。',
  sections:[
    {title:'只多一個座位，身後卻多了一家能讓你出局',paragraphs:[
      '你在小盲時，BTN 已經棄牌。如果你推，只有大盲跟注，輸了還有 10bb。能讓你出局的只有 CO。把 22 移到 BTN，小盲就從自己坐的位置變成另一家能淘汰你的人。',
      '你在小盲已經下了 0.5bb。兩個位置推的時候，都是為了爭取眼前的 4.5bb。小盲要再放 13.5bb，BTN 要放 12bb，追加投入相差 1.5bb。至於跟哪一家打光會出局，才是評估獎金風險要另外考慮的。'
    ],chart:chart('CO 開到 2bb，兩個位置拿到 22 和 33 各多常推？',()=>[
      ['BTN · 22',rate(btn,'R12','22')],['SB · 22',rate(sb,'R14','22')],
      ['BTN · 33',rate(btn,'R12','33')],['SB · 33',rate(sb,'R14','33')]],
      '小盲兩列都先看到 BTN 棄牌。在 BTN，22 沒有推的時候全部棄牌。','jam')},
    {title:'便宜半個大盲，平跟還是比棄牌差',paragraphs:[
      '在小盲跟 1.5bb，大盲就算棄牌，翻牌也會是你先行動。只要沒有翻到 2，牌面三張都比你的對子大。大盲還可能在翻前就把剩下的籌碼推進來。',
      '如果打算入池，直接推和平跟差多少？原解裡，小盲直接推比平跟多約 0.172 的獎金 EV。回到 BTN，雖然平跟一樣比棄牌差，推卻只比棄牌多約 0.001。後面這個差距可能受收斂誤差影響。'
    ],chart:chart('拿 22 面對 2bb，直接推和平跟的獎金 EV 各自減去棄牌 EV',()=>[
      ['BTN 推',gap(btn,'22','R12','F')],['小盲推',gap(sb,'22','R14','F')],
      ['BTN 跟',gap(btn,'22','C','F')],['小盲跟',gap(sb,'22','C','F')]],
      '小盲還能選加到 4.5bb。拿 22 這樣打，比棄牌少約 0.031，和平跟差不多。',null,ev)},
    {title:'把 22 換成 33，CO 手裡的 A2o 也變多了',paragraphs:[
      'CO 的 A2o 和 K3o 都開到 2bb。拿 22，你很樂意遇到 A2o，可惜已經擋掉一半，只剩六組。換成 33，A2o 十二組都還在。再看 K3o，你拿 22，要躲 K 也要躲 3，換成 33，反而很想看到翻牌有一張 3。',
      '假設翻牌是 3🔷8❤️J♠️。對手拿 K3o，22 已經落後，33 卻中了暗三條。當然，拿走兩張 3 也會讓 K3o 從十二組減到六組。少算這一步，就會高估換成 33 帶來的好處。'
    ],chart:chart('對上 CO 開到 2bb 的三手牌，小對子的估計攤牌勝率',()=>[
      duel('22','A2o'),duel('33','A2o'),duel('22','K3o'),duel('33','K3o'),duel('22','T8o'),duel('33','T8o')],
      '這裡從翻前開始算。最後兩列對上 T8o，22 和 33 都要躲兩張高牌，勝率幾乎相同。')},
    {title:'原本只跟 1.5bb 的牌，怎麼會改成推？',paragraphs:[
      '把八家的籌碼都留下，先算 Chip EV。小盲拿 22，約 92% 平跟，少數加到 5bb，其餘棄牌。看 EV，平跟只比棄牌多約 0.0015bb，加到 5bb 只多約 0.00002bb。這三個選項幾乎打平，直接推才比棄牌少約 0.091bb。33 和 44 都每次跟注。',
      '這桌的 55 開始常常直接推，約 68%。不過拿 55 平跟還比推多不到 0.001bb，兩個動作幾乎打平。只照著頻率找哪一手開始非推不可，很容易把 55 的差距看得太大。'
    ],chart:chart('只算 Chip EV，小盲有多常平跟 CO 的 2bb？',()=>
      byHand(['22','33','44','55','66'],h=>rate(chipSb,'C',h)),
      '這五手牌在泡沫前都每次直接推。小盲能選的另一個加注尺寸，只算籌碼時是 5bb，換到泡沫前是 4.5bb。','call')},
    {title:'回到泡沫前，CO 的 2bb 多了哪些牌？',paragraphs:[
      '只算 Chip EV，CO 拿 K3o、J9o、T8o 都棄牌。剩 152 人的時候，這三手各十二組都開到 2bb。CO 用這個尺寸的頻率也從 16.43% 增加到 32.51%。',
      'T8o 和 J9o 都有約一半的機會贏過你的 22。你若能讓這些牌棄牌，就不用再跟它們拚這一半。這也說明對方用更多弱牌開池，為什麼對小對子有意義。'
    ],chart:chart('拿小對子對 CO 開到 2bb 的整段範圍，估計單挑勝率有多少？',()=>[
      ['22 · Chip EV',versus(chipCo,'22','R2','eq')],['22 · 泡沫前',versus(co,'22','R2','eq')],
      ['33 · Chip EV',versus(chipCo,'33','R2','eq')],['33 · 泡沫前',versus(co,'33','R2','eq')]],
      '扣掉小對子後，按 CO 各手牌開到 2bb 的組合數估算。沒有重建其他人的棄牌，也還沒篩選 CO 願意跟注全下的牌。')},
    {title:'CO 先推，拿 77 也得棄牌',paragraphs:[
      '如果 CO 直接推到 14bb，BTN 棄牌，你跟注的話，假設大盲也棄牌，最後底池 30bb。你補 13.5bb，只看籌碼要有 45% 勝率。22 對 CO 這段全下範圍的單挑估計剛好在 45% 左右。',
      '現在跟輸就出局，CO 沒有機會再棄牌，大盲也還沒做決定。打開跟注全下的獎金 EV，連 77 都還差很遠。這就是把「拿到對子就推」順手套到跟注時，最容易犯下的錯。'
    ],chart:chart('CO 直接推，BTN 棄牌，小盲跟注的獎金 EV 減去棄牌 EV',()=>
      byHand(['22','55','77','99'],h=>gap(sbJam,h,'C','F')),
      '這四手對子面對 CO 的 2bb 都幾乎每次再全下。面對 CO 的全下，四手裡面只有 99 跟注。',null,ev)},
    {title:'你推 14bb，真的打得掉 J9o 和 T8o 嗎？',paragraphs:[
      '把牌局倒回最前面。CO 開到 2bb，BTN 棄牌，你在小盲拿 22 推 14bb。這次大盲也棄牌。輪回 CO，J9o 和 T8o 十二組各自全都棄牌，連 A8o 開到 2bb 的那部分也都棄牌。',
      '你拿 22，沒有擋住 CO 能逐手核對的任何一組跟注。他用來開到 2bb 的 88 以上對子約有 36.38 組，AT 到 AK 有 64 組，全都跟注。被跟注時你的估計勝率剩不到四成。'
    ],chart:chart('小盲拿 22，對 CO 不同範圍的估計攤牌勝率',()=>[
      ['開到 2bb',versus(co,'22','R2','eq')],['遇推棄牌',versus(afterSb,'22','F','eq')],
      ['遇推跟注',versus(afterSb,'22','C','eq')]],
      '你能打掉的那批牌，平均還有約 48% 的勝率。這是兩家單挑的估計，未重建其他人的棄牌。')},
  ],
};

const kings={
  id:'bubble-resteal-kings',title:'小盲拿 KK 加到 4.5bb，換到 BTN 為什麼又幾乎都推？',
  focus:'KK',holding:'KcKd',tags:[...tags,'12bb','14bb','AA','KK','QQ','ATs','3bet'],
  nodeIds:[sb,btn,co,afterFive,afterFourHalf,afterSb,lastSb],pressurePreset:pressure(6,4),
  focusByNode:{[co]:'AQo',[afterFive]:'K9o',[afterFourHalf]:'K9o',[afterSb]:'K9o'},
  intro:'千人賽剩 152 人。你在小盲有 14bb，拿 K☘️K🔷。棄牌到 CO，他有 16bb，開到 2bb，BTN 的 12bb 棄牌。大盲只有 4bb，你加到 4.5bb 就能讓他決定要不要跟注全下。',
  question:'對 CO 呢？如果願意跟他打光，現在推 14bb 和加到 4.5bb，差別有多大？',
  feedback:'小盲拿 KK 約 99% 加到 4.5bb，直接推會少約 0.129 的獎金 EV。把同一手 KK 換到 BTN，約 93% 直接推 12bb。兩個位置還有一個差別，BTN 選錯加注尺寸的損失小得多。',
  transfer:'假如只想留一種打法，把小盲的 AA、KK 和 QQ 都直接推，哪一手損失最大？',
  resolution:'AA。少了約 0.481 的獎金 EV，超過 KK 損失的三倍。QQ 直接推反而比加到 4.5bb 略好，原解約 97% 直接推。',
  rule:'想用一個尺寸打完所有大對子，先看這樣做讓哪一手少賺最多。保留再加注空間有多少價值，會隨著牌力、誰有位置和剩餘籌碼一起變。',
  sections:[
    {title:'小盲的 KK 跟著 AA 打，BTN 的 KK 跟著 QQ 打',paragraphs:[
      '在小盲加到 4.5bb 的時候，AA 六組都在，KK 有約 5.91 組，QQ 卻只剩約 0.19 組。小盲其餘的 KK 全部平跟，沒有直接推。',
      '換到 BTN，手裡剩 12bb，除了全下，還能加到 5bb。這個尺寸有約 5.8 組 AA，卻只放了約 0.03 組 KK。QQ 六組全部直接推。'
    ],chart:chart('面對 CO 的 2bb，兩個位置用較小尺寸再加注的頻率',()=>
      ['KK','AA','QQ'].flatMap(h=>[
        ['SB · '+h,rate(sb,'R4.5',h)],['BTN · '+h,rate(btn,'R5',h)]]),
      '小盲加到 4.5bb，BTN 加到 5bb。各列分母是該位置拿到這手牌的六種花色搭配。','raise')},
    {title:'BTN 把 KK 加到 5bb，真的錯得很離譜嗎？',paragraphs:[
      '只看用較小尺寸再加注的頻率，從小盲的 98.56% 掉到 BTN 的 0.48%，落差非常大。再看獎金 EV，BTN 拿 KK 推 12bb 比加到 5bb 多約 0.008，比平跟更只多約 0.0006。',
      '小盲拿 AA，兩個加注尺寸的差距就大多了。加到 4.5bb 比直接推多約 0.481。你要是直接推，有些願意再放籌碼進來的牌，現在連多跟 2.5bb 看翻牌的機會也沒了。'
    ],chart:chart('小尺寸再加注的獎金 EV 減去直接推的 EV',()=>
      ['KK','AA','QQ'].flatMap(h=>[
        ['SB · '+h,gap(sb,h,'R4.5','R14')],['BTN · '+h,gap(btn,h,'R5','R12')]]),
      '正值代表較小的加注尺寸比較好。兩個位置拿 QQ 都是推略好，尤其小盲兩者只差約 0.001，可能受收斂誤差影響。',null,ev)},
    {title:'假設 CO 拿 AQo，你想不想讓他看到翻牌？',paragraphs:[
      '你拿 KK，CO 開到 2bb 的 AQo 十二組都還在。兩家一路攤牌，你有約 72% 勝率。換成 AA，AQo 只剩六組，你的勝率卻提高到約 93%。假設翻牌 A🔷8☘️3❤️，原本讓 KK 落後的那張 A，現在讓你中暗三條，對方中頂對。',
      '把對方的牌換成 K9o，情況又變了。拿 KK，K9o 只剩六組，兩家一起中 K，對方反超的機會很小。你拿 AA，K9o 十二組都還在，對方反而有機會靠兩對贏你。'
    ],chart:chart('CO 開到 2bb 的牌中，挑兩手看大對子的單挑勝率',()=>[
      duel('AA','AQo'),duel('KK','AQo'),duel('AA','K9o'),duel('KK','K9o')],
      '只比較這兩手牌一路攤牌的結果。CO 的 AQo 和 K9o 都會開到 2bb，至於他願意用哪一手繼續，還要看你加到多少。')},
    {title:'都想留住弱牌，平跟和加到 4.5bb 差在哪裡？',paragraphs:[
      '小盲平跟，大盲棄牌，兩家看一個 6bb 的翻牌，你還有 12bb，翻後你先行動。改成加到 4.5bb，大盲棄牌，假設 CO 再跟 2.5bb，底池已經有 11bb，你還有 9.5bb。一個不到滿池的下注就能打光。',
      '坐在 BTN 則不同。假如你只跟 2bb，兩個盲位都棄牌，底池 6.5bb，你還有 10bb，翻後有位置。你加到 5bb，兩個盲位棄牌，CO 跟注，底池 12.5bb，你只剩 7bb。',
      '這幾個假設讓你看到，光是換個座位，平跟能保留多少後手、誰先行動、還有誰能加注都變了。只用 12bb 和 14bb 差兩個大盲，解釋不了所有差異。'
    ],chart:chart('拿 AA 或 KK，小尺寸再加注的獎金 EV 減去平跟 EV',()=>
      ['AA','KK'].flatMap(h=>[
        ['SB · '+h,gap(sb,h,'R4.5','C')],['BTN · '+h,gap(btn,h,'R5','C')]]),
      'BTN 拿 AA 幾乎每次加到 5bb，卻只比平跟多不到 0.001。小盲拿 AA 兩個選項的差距就有約 0.169。',null,ev)},
    {title:'小盲的 4.5bb 還藏著一手 ATs',paragraphs:[
      '看到小盲拿 AA、KK 都愛加到 4.5bb，再看同花大 A。AKs 每次加到 4.5bb，AQs 卻每次直接推。往下到 ATs 又有約 99.8% 加到 4.5bb，跟 AKs 幾乎一模一樣。',
      '現在回到 CO 的 AQo。遇到 AKs，你跟他一起中 A，踢腳輸給他。遇到 ATs，同一張 A 卻讓你有機會拿價值。這兩手原本各有四組，扣掉你那張 A，各有約三組會加到 4.5bb。要決定補 2.5bb、再推還是棄牌，別只數對方可能有幾組 AA。'
    ],chart:chart('CO 開到 2bb、BTN 棄牌，小盲各手同花 Ax 加到 4.5bb 的頻率',()=>
      byHand(['AKs','AQs','AJs','ATs','A9s'],h=>rate(sb,'R4.5',h)),
      'ATs 用 4.5bb 比直接推多約 0.017 的獎金 EV。AQs 則是直接推比加到 4.5bb 多約 0.038。','raise')},
    {title:'同樣開到 2bb，CO 拿 K9o，遇到你加到 4.5bb 呢？',paragraphs:[
      '你在小盲拿 KK 加到 4.5bb，大盲棄牌。CO 的 AQo 約 88% 再推到 14bb，其餘平跟。平跟的獎金 EV 還略高約 0.001，兩個選項幾乎打平。無論你起初選了哪個尺寸，CO 的 AQo 都願意繼續。',
      'K9o 就有意思了。你直接推，CO 每次都棄牌。你加到 4.5bb，CO 卻會拿 K9o 再推約 91%。你拿走兩張 K，對方的 K9o 還有六組，其中約 5.49 組會主動跟你打光。'
    ],chart:chart('CO 拿 AQo 和 K9o 遇到兩個較小的再加注，各有多常推？',()=>
      ['AQo','K9o'].flatMap(h=>[
        [h+' 對 BTN',rate(afterFive,'R12',h)],[h+' 對 SB',rate(afterFourHalf,'R14',h)]]),
      'BTN 加到 5bb、兩盲棄牌，CO 拿 K9o 只推約 0.17%，推比棄牌少約 0.191。不要把這個極低頻率當成實戰應該偶爾推的依據。','jam')},
    {title:'對手再推的牌，跟願意跟注全下的牌差多少？',paragraphs:[
      '回到小盲的 KK。如果你直接推，大盲棄牌，對 CO 的跟注範圍估計有約 70% 勝率。你加到 4.5bb，大盲棄牌，CO 拿 K9o、K8o 這些你最想看到的牌再推，對他整段全下範圍的勝率升到約 76%。你拿 KK 每次都跟，補 9.5bb 比棄牌多約 3.84 的獎金 EV。',
      '還有一個差別。CO 拿 AA 面對你直接推一定跟注，面對 4.5bb 則一律平跟。所以，看到 CO 再推，你還避開了 AA。這不代表整手牌從此不用怕 AA，平跟進來的那六組依然可能在翻牌讓你輸光。',
      '如果把小盲的 QQ、KK、AA 都簡化成直接推，最受影響的是 AA。跟加到 4.5bb 相比，AA 全下少約 0.481 GTOW EV，KK 少約 0.129。QQ 則是全下略好，約 97% 直接推。越不怕被反超的牌，越值得讓對手主動再加注。'
    ],chart:chart('你用較小尺寸再加注後，對 CO 再全下範圍的估計勝率',()=>
      ['KK','AA'].flatMap(h=>[
        ['BTN · '+h,versus(afterFive,h,'R12','eq')],['SB · '+h,versus(afterFourHalf,h,'R14','eq')]]),
      '扣掉你拿走的兩張牌，按 CO 各手再全下的組數加權。沒有把 CO 平跟或棄牌的結果算進來，整手牌賺多少要看前面的獎金 EV。')},
  ],
};

const callJam={
  id:'bubble-resteal-call',title:'CO 要多跟 2bb，為什麼 ATo 更想跟，99 卻少賺了？',
  focus:'ATo',holding:'AsTd',tags:[...tags,'16bb','ATo','A8o','99','跟注全下'],
  nodeIds:[afterBtn,afterSb,co,btn,sb],pressurePreset:pressure(4,5),
  focusByNode:{[co]:'A9o',[btn]:'A5o',[sb]:'A5o'},
  intro:'千人賽剩 152 人。棄牌到 CO，你有 16bb，拿 A♠️T🔷 開到 2bb，BTN 推 12bb，小盲的 14bb 和大盲的 4bb 都棄牌。再跟 10bb 就能攤牌，輸了還有 4bb。',
  question:'換成 BTN 棄牌、小盲推 14bb、大盲棄牌。現在要補 12bb，輸了只剩 2bb。這兩次全下，你比較喜歡跟哪一家打？',
  feedback:'拿 ATo 兩家都跟，而且跟小盲的獎金 EV 更高。原來小盲會拿 A5o、QTo 這些你很喜歡遇到的牌推。換成 99，兩家仍然都跟，卻變成跟 BTN 比較賺。',
  transfer:'你發現 ATo 兩次都跟，A8o 兩次都棄牌。那 A9o 是不是剛好卡在中間，遇到 BTN 跟，遇到小盲棄牌？',
  resolution:'A9o 在 CO 第一次行動時就直接推了，根本不會走到這兩個跟注決定。A8o 約四成二會開到 2bb，走到這裡以後兩次都要棄牌。',
  rule:'跟注範圍一樣，不代表裡面每手牌對兩個對手賺得一樣多。先檢查你開到 2bb 的牌，再把對手多推的牌換成具體對局。',
  sections:[
    {title:'底池變大，跟注價格也變差',paragraphs:[
      'BTN 推 12bb，輪回你，底池是 16.5bb。補 10bb 爭取最後的 26.5bb，只看籌碼需要約 37.7% 勝率。換成小盲推 14bb，他原本的半個大盲也在這 14bb 裡，現在底池 18bb。補 12bb 爭取 30bb，需要 40%。',
      '兩次棄牌都還有 14bb。跟 BTN 打光，獨贏後你有 30.5bb，全輸還有 4bb。換成小盲，贏了有 32bb，輸了剩 2bb。贏的時候只多拿 1.5bb，輸的時候卻少了 2bb。看起來跟小盲時應該少跟幾手。打開原解，兩次跟注的比例竟然一樣。'
    ],chart:chart('CO 開到 2bb，其他人棄牌後，面對單一對手全下有多常跟注？',()=>[
      ['BTN 推 12bb',rate(afterBtn,'C')],['SB 推 14bb',rate(afterSb,'C')]],
      '分母是 CO 已經開到 2bb 的範圍。兩次都跟 23.29%，能逐手核對的 64 種牌，跟注決定也完全相同。另外六種極少開到 2bb 的牌合計約 0.032 組，兩邊都沒有後續明細。','call')},
    {title:'先把沒有走到這裡的牌劃掉',paragraphs:[
      'CO 的跟注範圍可以寫成 88 以上，加上 AT、AJ、AQ、AK，同花和不同花都算。不過 88 在這裡只有約 0.38 組。其餘五組多的 88 在第一次行動就推了。',
      '再從 ATo 往下找，下一手能在這裡做決定的不同花 Ax 就是 A8o，約有 5.1 組。A9o 十二組都不在。你不能看見 ATo 跟、A8o 棄，就幫 A9o 補上一個跟注頻率。'
    ],chart:chart('CO 拿到這些牌，有多少組會開到 2bb？',()=>
      byHand(['A8o','A9o','ATo','88','99'],h=>handCombos(co,h,'R2')),
      '不同花 Ax 原本各有十二組，對子各六組。圖中還沒有扣掉對手的底牌。',null,' 組')},
    {title:'小盲願意推的弱 A 多了，對哪一手幫助最大？',paragraphs:[
      '你拿 A♠️T🔷，小盲推 14bb 的範圍裡，A5o 還有約 6.75 組。原本十二組，扣掉你的黑桃 A，剩下九組乘以小盲拿 A5o 推的 74.98%。同樣算法，A4o 約 6.35 組，A9o 約 3.94 組。這三手都可能跟你一起中 A，踢腳卻輸給你。換成 BTN 推 12bb，這三手一組都沒有。',
      '再看 A9o。拿 ATo 遇到它，單挑勝率約 72%。把你的 T 換成 8，現在一起中 A，踢腳落後的就是你，勝率只剩約 31%。同樣是對方多推一些不同花 Ax，A8o 就沒那麼高興了。'
    ],chart:chart('CO 拿不同的牌，對兩家全下範圍的估計攤牌勝率',()=>
      ['A8o','ATo','99'].flatMap(h=>[
        [h+' 對 BTN',versus(btn,h,'R12','eq')],[h+' 對 SB',versus(sb,h,'R14','eq')]]),
      '按對手各手牌推的組數加權，扣掉你拿的牌，沒有重建其他人的棄牌。ATo 對小盲比對 BTN 多約 6.6%，99 只多約 2.3%。')},
    {title:'再加上 KTo 和 QTo，做一次反過來的比較',paragraphs:[
      '假設翻牌 T❤️6♠️2☘️。你拿 ATo，遇到 KTo 或 QTo 同樣是頂對，你踢腳領先。你若拿 99，對手只中這張 T 就已經贏過你。這兩手不同花 Tx，小盲會拿一部分推，BTN 都不推。',
      '把 KTo、QTo 跟前面的 A4o、A5o、A9o 暫時從小盲的全下範圍拿掉。你拿 ATo 時，這五手合計約 26.35 組，佔小盲全下範圍近 12%。少了它們，ATo 的估計勝率下降約 2.6%。99 則只下降約 0.7%。'
    ],chart:chart('對小盲的估計勝率，拿掉這五手牌會相差多少？',()=>
      ['ATo','99'].flatMap(h=>{
        const all=facing(sb,h,'R14');
        return [[h+' 原範圍',versus(sb,h,'R14','eq')],
          [h+' 去掉五手',equityWithout(all,['KTo','QTo','A4o','A5o','A9o'])]];
      }),
      '這次試算固定其餘手牌的打法。可以看出哪些對局影響較大，無法預測小盲真的少推以後，整桌會怎麼調整。')},
    {title:'對小盲勝率都提高了，跟注的獎金 EV 呢？',paragraphs:[
      '多跟 2bb，ATo 跟注比棄牌多賺的獎金 EV 從約 0.266 升到 0.487。換成 99，原本約 1.043，現在剩約 0.789。99 的勝率也有提高，還不足以讓跟小盲的這次全下比跟 BTN 更賺。',
      '最後看最容易誤跟的 A8o。對小盲估計有 46% 的勝率，高過只看籌碼的 40%。但跟輸了你只剩 2bb，連原本全桌最短的大盲起手都還有 4bb。在這桌的獎金結構下，兩次跟注都比棄牌差。',
      '再找 A8o 和 ATo 中間的 A9o，會發現跟注表裡根本沒有這手牌。CO 第一次行動就拿 A9o 推到 14bb。A8o 約 42% 會先開到 2bb，走到這一步才要決定要不要跟，遇到這兩種全下都會棄牌。'
    ],chart:chart('BTN 或小盲直接推，CO 跟注的獎金 EV 減去棄牌 EV',()=>
      ['A8o','ATo','99'].flatMap(h=>[
        [h+' 對 BTN',gap(afterBtn,h,'C','F')],[h+' 對 SB',gap(afterSb,h,'C','F')]]),
      '這裡已計入 CO 先放的 2bb。看 A8o 的兩列，開池本身可以有正的 EV，之後遇到全下仍然可以棄牌。',null,ev)},
  ],
};

const wheel={
  id:'bubble-resteal-wheel',title:'小盲拿 A5o 推 14bb，換成 A7o 怎麼就不推了？',
  focus:'A5o',holding:'As5d',tags:[...tags,'14bb','A5o','A7o','A9o','阻擋效應'],
  nodeIds:[sb,afterSb,co,afterFourHalf,lastSb],pressurePreset:pressure(6,4),
  focusByNode:{[afterSb]:'A7o',[co]:'99',[afterFourHalf]:'K9o',[lastSb]:'A9s'},
  intro:'千人賽剩 152 人。前面棄牌到 CO，他有 16bb，開到 2bb。BTN 的 12bb 棄牌。你在小盲有 14bb，拿 A♠️5🔷，後面還有一個只剩 4bb 的大盲。',
  question:'如果你會想拿 A5o 直接推，換成踢腳更好的 A7o，會更常推嗎？',
  feedback:'A5o 約四分之三直接推，A7o 一次都不推。看到這個差別，先別急著下結論說 5 這張牌擋得比較好。大盲棄牌以後，CO 願意跟注全下的牌，兩次都還有約 81.38 組。',
  transfer:'換成 A9o，明明能擋掉 CO 的 99，怎麼反而比 A5o 更少直接推？',
  resolution:'A9o 被 CO 跟注時的攤牌勝率比較低，但直接推還是比棄牌好。它另有超過一半加到 4.5bb，跟直接推的獎金 EV 只差約 0.0005。要選加注尺寸，只看擋掉多少跟注組合不夠。',
  rule:'拿不同花小 A 再全下，先找對手願意跟的最小對子和最弱的 A。踢腳變大以後，如果還是被壓制，就要再比順子的機會和擋住的牌。',
  sections:[
    {title:'同樣是小盲，先從 A3o 看到 A9o',paragraphs:[
      '面對這個 2bb，A3o 沒有直接推，到了 A4o 和 A5o，兩手反而都有七成以上直接推。往上到 A6o、A7o 又完全不推，A8o 也只有約萬分之二直接推。',
      '只看 A5o 跟 A7o，會以為小盲挑的是兩張底牌都能用來湊 A 到 5 順子的牌。可是 A3o 也能用兩張底牌湊這條順子，A9o 只能用到 A，偏偏 A9o 又有四成多直接推。'
    ],chart:chart('CO 開到 2bb，BTN 棄牌，小盲拿這些不同花 Ax 有多常推 14bb？',()=>
      byHand(['A3o','A4o','A5o','A6o','A7o','A8o','A9o'],h=>rate(sb,'R14',h)),
      '圖上的零只代表沒有推 14bb。A7o 還有約 37% 加到 4.5bb，其餘棄牌。','jam')},
    {title:'你拿走黑桃 A，先幫 CO 數願意跟注的牌',paragraphs:[
      '你推 14bb，大盲棄牌。CO 會用 AT 到 AK 跟注，原本每手十六組，扣掉黑桃 A 各剩十二組，共 48 組。AA 剩三組，99 到 KK 有三十組，再加上開到 2bb 的 88 約 0.38 組。',
      '能逐手核對的跟注合計約 81.38 組，沒有一手用到 5 或 7。把方塊 5 換成方塊 7，CO 這些跟注的牌一組都沒變。這也表示你雖然把踢腳從 5 升到 7，碰到 CO 拿 Ax 跟注，同時中 A，踢腳還是落後。'
    ],chart:chart('大盲棄牌，扣掉小盲底牌後，CO 還有幾組會跟注全下？',()=>
      byHand(['A5o','A7o','A8o','A9o'],h=>versus(afterSb,h,'C','weight')),
      'A8o 能擋掉約一半的 88，少約 0.19 組。A9o 能把六組 99 減到三組，影響明顯得多。',null,' 組')},
    {title:'CO 都拿 AK 跟注，5 和 7 還有什麼差別？',paragraphs:[
      '想像 CO 拿 A❤️K☘️ 跟你打光。公共牌一路發出 2♠️3🔷4☘️J❤️Q♠️，你的 A♠️5🔷 做成順子。換成 A♠️7🔷，兩家都只有 A 高，對方靠 K 踢腳贏。',
      '只把翻牌的 4☘️ 換成 7♠️，其他四張都不變。現在你得拿 A7o 才能靠一對 7 贏。A5o 的順子沒來，A 高的踢腳也贏不了。你想知道這兩手到底哪一手比較好，就得把這兩種情形都算進去。'
    ],chart:chart('CO 跟注全下以後，小盲各手不同花 Ax 的估計勝率',()=>
      byHand(['A4o','A5o','A6o','A7o','A8o','A9o'],h=>versus(afterSb,h,'C','eq')),
      '把各種合法花色和公共牌一起算，A5o 對 CO 的跟注範圍有約 28.1% 勝率，比 A7o 高約 1.3%。上述兩個牌面只用來說明可能的贏法。')},
    {title:'跟注的牌一樣多，為什麼跟注率還有一點差？',paragraphs:[
      '你拿 A5o，CO 有九組 A7o 會棄牌。假如攤牌，對方原本約有 62% 的勝率。你換成 A7o，雖然 CO 還是會把 A7o 丟掉，卻只剩七組，兩手的平均勝率也變成各半。',
      '連其他會棄的牌一起數。你拿 A5o，CO 約有 303.41 組棄牌。你拿 A7o，只剩約 298.81 組。兩次分子都是 81.38 組跟注，第二次的分母比較小，估計跟注率就稍微高一點。'
    ],chart:chart('只看小盲與 CO 兩家，扣掉小盲這手牌後，CO 的估計跟注率',()=>
      byHand(['A5o','A7o','A8o','A9o'],h=>versus(afterSb,h,'C','share')),
      '用跟注組數除以此時跟注和棄牌的合計組數，沒有重建大盲或前面玩家的棄牌。這點差距還不能解釋整個推牌頻率。','call')},
    {title:'A5o 常推，卻還有另一個幾乎一樣好的選擇',paragraphs:[
      '你拿 A5o 推 14bb，獎金 EV 比棄牌多約 0.022。加到 4.5bb 還略好一點，兩個尺寸只差約 0.0008，可能受收斂誤差影響。拿 A9o 也很接近。別看一手推約 75%、另一手只推約 44%，就把兩者當成截然不同的打法。',
      'A7o 才是要小心的地方。加到 4.5bb 跟棄牌幾乎打平，直接推卻比加到 4.5bb 少約 0.036。即使你覺得實戰的 CO 比這桌更容易棄牌，還得估他會多丟哪些牌，以及大盲拿什麼跟注，才知道要不要把 A7o 也拿來推。'
    ],chart:chart('小盲推 14bb 的獎金 EV 減去加到 4.5bb 的 EV',()=>
      byHand(['A4o','A5o','A6o','A7o','A8o','A9o'],h=>gap(sb,h,'R14','R4.5')),
      '越靠近零，兩種加注尺寸的 EV 越接近。A6o 到 A8o 都是加到 4.5bb 比推好，還要跟棄牌比過才能決定是否加注。',null,ev)},
    {title:'加到 4.5bb，CO 再推，A7o 的勝率反而比 A5o 高',paragraphs:[
      '換個走法。你加到 4.5bb，大盲棄牌，CO 推到 14bb，還要再跟 9.5bb。CO 的範圍裡出現 K9o、K8o、87s。要是你一開始就推 14bb，大盲一樣棄牌，CO 這三手全部棄牌。',
      '現在 CO 還會拿 A5o 推，對 A7o 就有差了。你拿 A7o，扣掉手中的 A，對方還有九組 A5o。先乘以開到 2bb 的 95.75%，再乘以遇到 4.5bb 再推的 98.13%，約有 8.46 組。兩家一起中 A，這次你反而是踢腳比較好的一方。'
    ],chart:chart('小盲加到 4.5bb，對 CO 再推到 14bb 的估計攤牌勝率',()=>
      byHand(['A5o','A7o','A9o','A9s','ATs'],h=>versus(afterFourHalf,h,'R14','eq')),
      '跟第三節對照。你先推，CO 跟注，A5o 的勝率比 A7o 高。換成 CO 再推，A7o 約有 46%，比 A5o 高 2%。')},
    {title:'還有 9.5bb，哪一手才值得跟到底？',paragraphs:[
      '眼前的 20.5bb 包含你放的 4.5bb、CO 的 14bb、大盲和 ante 各 1bb。再跟 9.5bb，最後底池 30bb。只看籌碼要約 31.7% 勝率。換成獎金 EV，A5o、A7o 都棄牌，連攤牌勝率估計有 48% 的 A9o 也不跟。',
      'A9s 則會跟注。這裡要小心分母。原本四組 A9s，約 98% 在第一次再加注時就直接推了。只有約 2.31% 先加到 4.5bb，約 0.09 組。原解這一點點 A9s 遇到全下都跟，A9o 加到 4.5bb 的約 6.59 組則全部棄牌。',
      '小盲的 A9o 雖然能擋到 CO 的 99，卻只推約 44%，另外約 55% 加到 4.5bb。兩個尺寸只差約 0.0005 GTOW EV。只看擋到多少跟注組合，還無法判斷全下是不是比另一個尺寸更賺。'
    ],chart:chart('小盲已加到 4.5bb，跟注 CO 全下的獎金 EV 減去棄牌 EV',()=>
      byHand(['A5o','A7o','A9o','A9s','ATs'],h=>gap(lastSb,h,'C','F')),
      'ATs 約四組都會加到 4.5bb，遇推再跟。想找一手實戰常走這條線的牌，ATs 比 A9s 更合適。',null,ev)},
  ],
};

const connectors={
  id:'bubble-resteal-connectors',title:'CO 拿 87s，BTN 加到 5bb，還有空間再推？',
  focus:'87s',holding:'8s7s',tags:[...tags,'16bb','87s','76s','K9o','4bet jam'],
  nodeIds:[afterFive,afterBtn,afterFourHalf,afterSb,co,btn,sb,lastBtn,lastSb],pressurePreset:pressure(4,5),
  focusByNode:{[btn]:'AA',[sb]:'KK',[lastBtn]:'A7o',[lastSb]:'A9o'},
  intro:'千人賽剩 152 人。棄牌到 CO，你有 16bb，拿 8♠️7♠️ 開到 2bb。BTN 有 12bb，卻只加到 5bb。小盲的 14bb、大盲的 4bb 都棄牌，輪回你。',
  question:'再跟 3bb 看翻牌，還是推到 12bb，讓 BTN 決定最後的 7bb 要不要也放進來？',
  feedback:'原解每次都再推。更有趣的是，BTN 加到 5bb 的牌當中有很高的比例是 AA。你拿 87s 對這段範圍的攤牌勝率，還低於對方直接推的時候。',
  transfer:'同花連張能這樣打，換成 76s 呢？假如再加注的人變成小盲，還是每次再推嗎？',
  resolution:'面對 BTN 加到 5bb，76s 幾乎每次推。面對小盲加到 4.5bb，約四分之三平跟。換到小盲再加注，你跟注以後翻後有位置，底池和雙方後手也都變了。',
  rule:'面對再加注，先看對手還有沒有棄牌的選項。要拿同花連張再推，還得算被跟注會遇到哪些大對子，以及平跟能不能賺到差不多的 EV。',
  sections:[
    {title:'再跟 3bb，翻牌只有 7bb 能打',paragraphs:[
      '底池 9.5bb。你跟 3bb 就變成 12.5bb，自己還有 11bb，BTN 卻只剩 7bb。翻後你先行動，假如你過牌，BTN 把剩下的都推進來，你拿什麼牌跟？',
      '這是考慮平跟時可以先想的問題。回到翻前原解，平跟比棄牌多約 0.077 的獎金 EV。現在推到 12bb 則多約 0.174，還能讓對方考慮棄牌保留 7bb。'
    ],chart:chart('你拿 87s，面對 BTN 的兩種再加注，各行動的獎金 EV 減去當下棄牌的 EV',()=>[
      ['對 5bb 跟注',gap(afterFive,'87s','C','F')],['對 5bb 再推',gap(afterFive,'87s','R12','F')],
      ['跟注全下',gap(afterBtn,'87s','C','F')]],
      '前兩項對手只加到 5bb，最後一項是 BTN 直接推 12bb。直接面對全下，補 10bb 跟注會比棄牌少約 1.093。',null,ev)},
    {title:'看見 5bb，更要擔心 AA',paragraphs:[
      '先扣掉你手裡的兩張黑桃。BTN 的 5bb 約剩 16.59 組，其中 AA 約 5.8 組，佔了將近 35%。你手上這張 7 讓對方加到 5bb 的 A7o 從約 2.63 組減為 1.98 組，卻擋不住任何一組 AA。換成 BTN 直接推，AA 反而一組都沒有。',
      '估計兩家一路打到河牌，拿 87s 對 5bb 的勝率約 35%，對全下反而有 38%。只用這兩個數字，沒辦法解釋你為什麼願意在勝率較低的時候主動推。'
    ],chart:chart('你拿 87s，對兩個位置不同再加注範圍的估計勝率',()=>[
      ['BTN · 5bb',versus(btn,'87s','R5','eq')],['BTN · 全下',versus(btn,'87s','R12','eq')],
      ['SB · 4.5bb',versus(sb,'87s','R4.5','eq')],['SB · 全下',versus(sb,'87s','R14','eq')]],
      '先看對手第一次再加注的所有牌，按各手的組數和頻率估算。你再推以後，對方還能棄牌，跟注範圍要另外算。')},
    {title:'如果對方拿了 AA，87s 和 K9o 哪手比較好？',paragraphs:[
      '假設你在 CO 再推，BTN 拿 A❤️A☘️ 跟注。翻牌 6♠️5🔷K♠️，8♠️7♠️ 有雙頭順聽牌，也有同花聽牌。把你的牌換成 K❤️9🔷，反而是中了頂對還落後。',
      '回到翻前，對上 AA，87s 約有 22% 勝率，K9o 只有約 13%。遇到另一手常加到 5bb 的 A7o 又不同了。你拿 87s 跟他一起中 7，踢腳是他比較好，反而 K9o 有兩張比 7 大的牌可以配對。'
    ],chart:chart('CO 的兩手牌遇到 BTN 的 AA 和 A7o，翻前各有多少勝率？',()=>[
      duel('87s','AA'),duel('K9o','AA'),duel('87s','A7o'),duel('K9o','A7o')],
      '只看兩個對局，還得知道對方會拿哪些牌跟注全下。能打掉原本有機會贏你的 A7o，跟讓對方拿 A7o 跟到底，價值差很多。')},
    {title:'小盲只加到 4.5bb，CO 多了很多平跟',paragraphs:[
      '現在換成 BTN 棄牌，14bb 的小盲加到 4.5bb，大盲棄牌。你跟 2.5bb，底池 11bb，有效後手還有 9.5bb。小盲翻後先行動。比較剛才跟 BTN 打的情形，你跟得便宜一點，翻牌還有位置。',
      'CO 面對 BTN 加到 5bb 只平跟約 3%，面對小盲加到 4.5bb 卻平跟約 15%。兩家用來再加注的牌也不同。你拿 87s 的時候，BTN 這個尺寸約三分之一是 AA，小盲只有約 12% 是 AA，卻多了約 12% 的 KK。'
    ],chart:chart('CO 開到 2bb 後，面對兩家的較小再加注，如何繼續？',()=>[
      ['對 BTN 平跟',rate(afterFive,'C')],['對 SB 平跟',rate(afterFourHalf,'C')],
      ['對 BTN 再推',rate(afterFive,'R12')],['對 SB 再推',rate(afterFourHalf,'R14')]],
      '各列分母是 CO 開到 2bb 的全部牌，還沒扣掉對手的底牌。CO 要對 BTN 再推，會推到 12bb。換成小盲，則要推到 14bb。',['call','call','jam','jam'])},
    {title:'CO 多跟的牌，找得到 76s，幾乎找不到 87s',paragraphs:[
      '面對小盲的 4.5bb，87s 仍有約 99% 再推。76s 卻約 76% 平跟。你若想把兩手都簡化成推，先比較 76s 的兩個行動。再推還比平跟多約 0.005 的獎金 EV，兩者很接近，可能有收斂誤差。',
      'K9o 更值得單獨看。面對 BTN 的 5bb，原解幾乎每次都棄牌。面對小盲的 4.5bb，K9o 卻有約 91% 再推。小盲會拿 KK 加到 4.5bb，你拿一張 K，能擋掉其中約三組。BTN 加到 5bb 的 KK 原本只有約 0.03 組，擋掉一半也只少了約 0.014 組。',
      '改成 BTN 加到 5bb，CO 的 76s 卻幾乎每次都推。小盲加到 4.5bb 時，CO 少補 0.5bb，平跟後翻後每一街還有位置。'
    ],chart:chart('CO 拿到這三手牌，遇到較小的再加注有多常推？',()=>
      ['87s','76s','K9o'].flatMap(h=>[
        [h+' 對 BTN',rate(afterFive,'R12',h)],[h+' 對 SB',rate(afterFourHalf,'R14',h)]]),
      'K9o 對小盲推比棄牌多約 0.012。拿走一張 K 只是其中一個差別，兩桌的價格、後手和對手用來再加注的牌也不同。','jam')},
    {title:'拿 87s 推回去，對方連 A9o 都會棄牌',paragraphs:[
      '回到 BTN 把 2bb 加到 5bb 的那一手。你推到 12bb，BTN 只需要再跟 7bb。原解裡他拿 A7o、A9o 仍然每次都棄牌。只跟 87s 打，這兩手原本分別有約 66% 和 59% 的勝率，對方棄牌就讓你直接拿下眼前的 9.5bb。',
      '扣掉你手上的 8 和 7，能核對到的棄牌約 7.239 組，跟注約 9.276 組。跟注的牌裡光是 AA 就有約 5.8 組，超過六成。被跟注時你的勝率只剩約 29%。'
    ],chart:chart('CO 拿 87s 推到 12bb，BTN 加到 5bb 的牌怎麼分？',()=>[
      ['BTN 棄牌率',versus(lastBtn,'87s','F','share')],
      ['對 BTN 棄牌範圍的勝率',versus(lastBtn,'87s','F','eq')],['對 BTN 跟注範圍的勝率',versus(lastBtn,'87s','C','eq')]],
      '第一列只用有最後決定的約 16.514 組當分母。少數極低頻手牌沒有最後明細，合計比前面 16.59 組少約 0.08 組。後兩列分別估算 87s 對兩批牌的攤牌勝率，含平手分池。',['fold',null,null])},
    {title:'換小盲加到 4.5bb，K9o 比 87s 更能讓對方棄牌',paragraphs:[
      '你在 CO 再推到 14bb。拿 87s，小盲會跟注的牌約有 23.06 組。換成 K9o，小盲的 KK 少了約三組，AKs 也少了一組，再加上部分 AKo 等，跟注剩約 18.66 組。你手裡的 9 雖然也擋掉一些會棄的 A9o，最後仍然是拿 K9o 更常讓小盲棄牌。',
      '但是 K9o 真碰到小盲跟注，估計只剩約兩成勝率，87s 還有三成。單獨拿 KK 來看就很清楚。你拿 K9o，對手的 KK 少了一半，真遇到時卻只有約 8% 的勝率。拿 87s 完全沒擋到 KK，真遇到時還有約 22% 的勝率。'
    ],chart:chart('CO 推到 14bb，底牌對小盲棄牌率和被跟後勝率的影響',()=>[
      ['87s · SB 棄牌',versus(lastSb,'87s','F','share')],['K9o · SB 棄牌',versus(lastSb,'K9o','F','share')],
      ['87s 被跟',versus(lastSb,'87s','C','eq')],['K9o 被跟',versus(lastSb,'K9o','C','eq')]],
      '前兩列用小盲加到 4.5bb 且有最後決定的牌當分母。後兩列只估算你被跟注後的攤牌勝率。都扣掉你拿走的牌，沒有重建其他人的棄牌。',['fold','fold',null,null])},
  ],
};

export const bubbleResteal=[suitedBroadway,seven,deuces,kings,callJam,wheel,connectors];
