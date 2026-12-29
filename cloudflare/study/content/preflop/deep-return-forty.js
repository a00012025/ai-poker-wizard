import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {afterPush,byOpen,byRaiser,change,combinations,entered,focus,hero,raiserNodes,rival,shoveReply} from './deep-return-evidence.js';

const blinds=['br-d40-UTG-SB-2-R8.6-F','br-d40-UTG+1-SB-2-R8.6-F','br-d40-BTN-SB-2-R8.6-F'];
const direct=['br-d40-UTG-SB-2-RAI-F','br-d40-UTG+1-SB-2-RAI-F','br-d40-LJ-SB-2-RAI-F','br-d40-BTN-SB-2-RAI-F'];
const tensTable=['br-d40-UTG-UTG+1-2-R6.8-F-F-F-F-F-F','br-d40-UTG-LJ-2-R6.8-F-F-F-F-F','br-d40-UTG-HJ-2-R6.8-F-F-F-F','br-d40-UTG-CO-2-R6.8-F-F-F'];
const closer=['br-d35-UTG-UTG+1-2-R6.6-F-F-F-F-F-F','br-d35-UTG-LJ-2-R6.6-F-F-F-F-F','br-d35-UTG-HJ-2-R6.6-F-F-F-F','br-d35-UTG-CO-2-R6.6-F-F-F'];
const bigPairs=['br-d40-UTG+1-LJ-2-R6.8-F-F-F-F-F','br-d40-UTG+1-HJ-2-R6.8-F-F-F-F','br-d40-UTG+1-CO-2-R6.8-F-F-F','br-d40-UTG+1-BTN-2-R6.8-F-F','x-MTTGeneral-40.0-F-F-R2.3-R6.9-F-F-F-F'];
const tags=['40bb','3bet','4bet jam'];
const extra=(id,h)=>change(id,h,'RAI','C');
const left=read=>bigPairs.map(id=>[hero(id)+' 對 '+rival(id),read(id)]);

export const aceOutside={
  id:'deep-return-ace-outside',title:'小盲加到 8.6bb，拿 AQo 推回去，還是希望他直接推？',
  focus:'AQo',holding:'AsQd',tags:[...tags,'SB','UTG','BTN','AQo','AJo'],
  nodeIds:[...blinds,...direct,...raiserNodes([...blinds,direct[2]]),...blinds.map(shoveReply)],
  focusByNode:focus(blinds.map(shoveReply),'AJo'),
  intro:'你在 UTG 拿 A♠️Q🔷，開到 2.3bb。其他人都棄到小盲，他加到 8.6bb，大盲棄牌。你和小盲一開始都有 40bb，輪到你了。',
  question:'如果你拿 AQo 推，能讓小盲的 AJo 跟進來嗎？換成你在 BTN 開池，這個問題會有什麼不同？',
  feedback:'對 UTG，小盲拿 AJo 加到 8.6bb 後，碰到全下一律棄牌。對 BTN，他拿 AJo 走到這裡卻每次都跟。推回去能留下哪些比你差的牌，會影響你要不要留到翻後再打。',
  sections:[
    {title:'你的位置比小盲好，平跟有多少空間？',paragraphs:[
      '你已經放了 2.3bb，小盲 8.6bb，加上大盲和前注各 1bb，底池 12.9bb。再跟 6.3bb，底池會有 19.2bb，後手 31.4bb。',
      '只算這筆跟注，投入占跟完底池的 32.81%。還有約 1.64 倍底池能打，這個比例沒有算到後面幾輪的輸贏。翻牌先由小盲行動，你看完再決定。',
      'UTG 拿 AQo 有 92.5% 跟注，UTG+1 有 68.4% 跟注。換成 BTN，這手牌也有位置，卻一次都不平跟。三桌都沒棄牌，少掉的平跟全改成推。'
    ],chart:chart('小盲加到 8.6bb，開池者拿 AQo 平跟的比例',()=>byOpen(blinds,id=>rate(id,'C','AQo')),
      '三次跟注價格相同，翻後也都能後行動。要了解最後一桌為什麼捨得直接打光，得看小盲怎麼回應全下。','call')},
    {title:'推回去，賺得比平跟多嗎？',paragraphs:[
      '你加到 40bb 得再投入 37.7bb。小盲若棄牌，你拿下眼前的 12.9bb。小盲若跟，最後兩家各出 40bb，另有 2bb，合計 82bb。',
      '對 UTG 和 UTG+1，推相較於跟只差 0.002bb 以內，兩家用不同頻率混合，收益幾乎一樣。對 BTN，跟注已比棄牌多 5.64bb，全下還能再多約 0.29bb。'
    ],chart:chart('AQo 改成推 40bb，比平跟多賺多少？',()=>byOpen(blinds,id=>extra(id,'AQo')),
      '負數表示平跟略好。UTG 推仍然比棄牌多約 0.69bb，兩種比較的基準不同。','jam','bb')},
    {title:'剩下的 AJo 要再補 31.4bb',paragraphs:[
      '換到小盲的座位。現在底池是 50.6bb，輪到你補 31.4bb 爭 82bb，打平需要約 38.29% 權益。你看不到對方是不是 AQo，要對他整批會推的牌做決定。',
      '切回開池者，固定你拿 A♠️Q🔷。小盲還能拿九組 AJo。對 UTG，他用 AJo 加到 8.6bb 的約有 4.55 組。對 UTG+1 有約七組。你推回去，兩批 AJo 卻一組都不跟。',
      '改成 BTN 開池，小盲拿 AJo 加到 8.6bb 的只有約 3.06 組，你推回去，他拿這些 AJo 每次都跟。原先看見比較多 AJo 的兩桌，最後反而一次都碰不到。'
    ],chart:chart('AQo 推回去後，小盲有幾組 AJo 真的跟到攤牌？',()=>byOpen(blinds,id=>combinations(afterPush(id,'AQo'),'AJo')),
      '小盲這次決定的到達組數已經計入先前加到 8.6bb 的比例。只扣掉和你底牌衝突的組合，再算跟注。',null,' 組')},
    {title:'多碰到一些跟注，對 AQo 有利嗎？',paragraphs:[
      '對 UTG，小盲跟到底的約 35.24 組裡有約 5.90 組 AKo、六組 KK，沒有 AJo、ATo 和 KQo。你的 AQo 對留下來的牌只有約 32.10% 權益。',
      '對 BTN，他拿 AKo 跟到底的多到九組，還多了剛才的 AJo、約 2.43 組 ATo 和 3.92 組 KQo。AQo 對這三手各有七成以上權益，整體升到約 45.20%。',
      '只依兩家的底牌加權估計，小盲加到 8.6bb 之後，跟注全下的比例從約 51% 到約 53%。他沒有比較常棄，卻會拿更多踢腳落後的牌跟。這對推回去的 AQo 很有幫助。'
    ],chart:chart('固定你拿 AQo 推，小盲跟注後你能分到多少底池？',()=>byOpen(blinds,id=>percent(afterPush(id,'AQo').eq)),
      '每種對戰抽樣 25 萬次，平手各半。這裡只算有人跟時的單挑權益，沒計入其他人棄牌的資訊，也沒有加上推完直接拿下底池的收益。')},
    {title:'小盲先推，大盲棄牌，你只剩跟注或棄牌',paragraphs:[
      '重新發一手牌。你一樣開到 2.3bb，小盲直接推 40bb，大盲棄牌。這次你要補 37.7bb 爭 82bb，打平約需 45.98% 權益。你只能跟或棄。',
      'UTG 拿 AQo 跟注少約 1.80bb，UTG+1 約打平，LJ 小賺約 0.12bb，換成 BTN 就多了約 11.06bb。不能把剛才小盲跟注全下的 45.20% 搬過來，現在是他挑牌先推。',
      '小盲對 LJ 直接推的牌裡，有約 6.84 組 AKo，但也有四組 KJs 和三組 QJs。這些 suited broadway 讓 AQo 有機會從被壓踢腳的一方變成領先的一方。'
    ],chart:chart('小盲直接推 40bb，開池者的 AQo 跟注相對棄牌的 EV',()=>byOpen(direct,id=>change(id,'AQo')),
      'LJ 這列補在兩個前位和 BTN 之間。這裡的 AQo 跟注雖然高於棄牌，優勢仍比 BTN 小很多。','call','bb')},
    {title:'兩家都打光，留下的牌怎麼不同？',paragraphs:[
      '回到 BTN。小盲對你的開池沒有拿 AKo 直接推，卻有約 5.94 組 AJo 和 5.09 組 KQo 推。你拿 AQo 對他整批全下牌估計有 57.88% 權益。',
      '剛才小盲先加到 8.6bb，等你推了再跟，AKo 有九組，這次卻是零。只看兩人最後都出了 40bb，會把兩個很不同的對手範圍混在一起。',
      '把 BTN 的 AQo 換成 AJs。SB 推 40bb，AJs 跟注多賺約 4.67bb。SB 只加到 8.6bb，AJs 平跟能賺約 5.04bb，直接推則賺約 4.84bb。這次即使對手拿 AJo 跟到底，AJs 也沒有 AQo 的踢腳優勢。'
    ],chart:chart('小盲先推時，開池者拿 AQo 的單挑權益',()=>byOpen(direct,id=>percent(entered(id,'AQo').eq)),
      'UTG+1 的估計值和打平門檻四捨五入後都約 45.98%。判斷這種邊界時，先看原解跟注和棄牌差多少。')}
  ],
  transfer:'你在 BTN 改拿 A♠️J♠️。小盲直接推，跟注多約 4.67bb。若他只加到 8.6bb，你也該搶先推嗎？',
  resolution:'這手每次平跟。跟注比棄牌多約 5.04bb，推則多約 4.84bb。小盲拿 AJo 跟你時，你已經少了 AQo 對它的踢腳優勢。要再跟哪幾手打到底，值得重新看。',
  rule:'打光前先說清楚誰推、誰跟。你推時要看對手棄掉什麼，也要看他拿哪些較差的牌跟。輪到你跟時，只看對方已經推進來的範圍。'
};

export const tens={
  id:'deep-return-tens',title:'40bb 的 TT 面對 6.8bb，怎麼 88 會跟你推，99 卻不跟？',
  focus:'TT',holding:'TsTd',tags:[...tags,'35bb','UTG','TT','99','88'],
  nodeIds:[...tensTable,...closer,...raiserNodes(tensTable),...tensTable.map(shoveReply)],
  focusByNode:focus(tensTable.map(shoveReply),'88'),
  intro:'你在 UTG 拿 T♠️T🔷，開到 2.3bb，UTG+1 加到 6.8bb，棄一圈回來。你們都有 40bb。你想推回去，免得翻牌掉一張 A，卻又想到一件事。',
  question:'有沒有比你小的對子肯跟 40bb？如果對手告訴你，他拿 88 偶爾會跟，能不能把他加注過的 99 都算進來？',
  feedback:'不能。這一桌 UTG+1 拿 88 加注後有約六成跟注，拿 99 卻一律棄牌。先看你的 TT 有多少理由要推，再回過頭看他做這個選擇差幾個盲。',
  sections:[
    {title:'先讓你有平跟的選項',paragraphs:[
      '眼前有 2.3bb 加 6.8bb，兩盲和前注再加 2.5bb，合計 11.6bb。平跟只要補 4.5bb，翻牌底池 16.1bb，雙方後手 33.2bb，你先行動。',
      '如果推，要再投入 37.7bb。對方棄牌你就收下 11.6bb，跟注則一起爭 82.5bb。這兩種結果和保留 33.2bb 看翻牌，要分開比較。',
      '原解拿 TT 對 UTG+1 只推 8.5%。把對手換成 LJ、HJ 或 CO，三家也都加到 6.8bb。HJ 是你最常推回去的一家，可是仍有 62% 平跟。'
    ],chart:chart('UTG 的 TT 面對哪一家加到 6.8bb，最常推 40bb？',()=>byRaiser(tensTable,id=>rate(id,'RAI','TT')),
      '每一桌都是 UTG 做決定，列出的是加注者。四次都不棄牌，剩下的比例全部平跟。','jam')},
    {title:'少五個盲，再算一次對手要補多少',paragraphs:[
      '換一組同樣的座位，全桌都是 35bb。你開到 2.2bb，對手加到 6.6bb。平跟要補 4.4bb，和剛才只差 0.1bb。若推，這次要多投入 32.8bb，少了 4.9bb。',
      '換到對手這一邊。35bb 時他要補 28.4bb 爭 72.5bb，打平要約 39.17%。40bb 時補 33.2bb 爭 82.5bb，約需 40.24%。後者要多分到一點底池才值得跟。',
      '換成 35bb，你的 TT 四桌都推得更多。當中連雙方前兩次加注的大小都變了，這個現象可以拿來對照，沒辦法只歸因於跟注門檻。'
    ],chart:chart('同樣由 UTG 開池，面對 6.6bb，TT 推 35bb 的比例',()=>byRaiser(closer,id=>rate(id,'RAI','TT')),
      '對 UTG+1 從 40bb 的 8.5% 上升到這桌的 49%。哪個動作比較值得優先練，還得看 EV 差。','jam')},
    {title:'推得少，代表推了會少賺很多嗎？',paragraphs:[
      '回到 40bb。對 UTG+1 平跟相對棄牌多約 1.468bb，推多約 1.464bb。兩者只差 0.004bb。拿 TT 每十次推一次或三次，遠不如別把它棄掉來得重要。',
      '另外三桌也都只差千分之幾個盲。既然兩個選擇都合理，下個問題就可以問得更具體。你以為對手肯用哪些更小的對子跟？'
    ],chart:chart('40bb 拿 TT，推比平跟多賺多少？',()=>byRaiser(tensTable,id=>extra(id,'TT')),
      '負數表示推略遜於跟。最大差距也只有 0.004bb，把順序硬排出來沒有多少實戰意義。','jam','bb')},
    {title:'UTG+1 有 2.34 組 99，最後卻一組也不跟',paragraphs:[
      '看 UTG+1 前一次加注。拿 99 時，六組裡有 39% 加到 6.8bb，共 2.34 組。拿 88 則只有 22%，共 1.32 組。你拿兩張 T，沒有擋到其中任何一組。',
      '你推了以後，UTG+1 拿 99 跟注比棄牌少約 0.024bb，全部棄掉。拿 88 跟注只少約 0.006bb，約 61% 仍然跟。1.32 組乘上跟注比例，最後留下約 0.80 組。',
      '這兩手的跟注 EV 都離打平很近。不要因此認定 88 天生比 99 適合抓全下。換個 LJ 加到 6.8bb，恰好倒過來，88 都棄，99 留下約 1.06 組。'
    ],chart:chart('UTG 拿 TT 推回去，對手的 88 和 99 各剩幾組跟注？',()=>
      tensTable.flatMap(id=>['88','99'].map(h=>[rival(id)+' '+h,combinations(afterPush(id,'TT'),h)])),
      '同一列位置的兩手牌要分開乘上前一次加注和最後跟注的比例。CO 兩手都跟，所以最後看到的是全部加注過的組合。',null,' 組')},
    {title:'你希望 99 跟，還有誰也會跟？',paragraphs:[
      'TT 碰到 99 平均分到約 81.92% 底池，碰到 QQ 只分到約 18.44%。換到 CO，他肯跟的 99 有 1.32 組，QQ 則約 2.62 組。對 UTG+1 沒有 99，QQ 約有 4.08 組。',
      '加上 AA、KK、JJ 和 AK 等牌後，TT 被跟的權益從對 UTG+1 的約 34.34%，到對 CO 的約 36.09%。這個差距要配著對手會棄多少牌一起看。',
      '千萬別拿剛才的 40.24% 來判斷 TT 推錯了。那是對手跟注的門檻。你有機會直接拿下 11.6bb，被跟只是其中一種結果。'
    ],chart:chart('UTG 的 TT 推到 40bb 後，被各家跟注時的單挑權益',()=>byRaiser(tensTable,id=>percent(afterPush(id,'TT').eq)),
      '每種對戰抽樣 25 萬次，平分算一半。忽略先前的棄牌資訊，並且只計入已加到 6.8bb 又跟到底的組合。')},
    {title:'輪到你自己拿 99，差別反而清楚',paragraphs:[
      '現在你還是在 UTG，把 T♠️T🔷 換成 9♠️9🔷。對方拿得到的 TT 從一組變成六組。只要碰上這手牌，你的 99 就落後。你也擋到了對方可能跟注的 99。',
      'UTG+1 拿 TT 加到 6.8bb 的約有 3.16 組。你推回去，他每次都跟。這批牌對你手上的 99 很不利。推還比直接棄牌多約 0.01bb，平跟卻能多約 0.71bb。',
      '再往上看 JJ，對 UTG+1 的 6.8bb 有 88.5% 全下。推比棄牌多賺 3.149bb，平跟多賺 3.144bb。偶爾改成平跟只差 0.005bb，遠小於拿 99 推所放棄的收益。'
    ],chart:chart('UTG 換成 99 後，推 40bb 比平跟多賺多少？',()=>byRaiser(tensTable,id=>extra(id,'99')),
      '四桌的 99 都每次平跟。拿 TT，平跟和直接推的 EV 只差約 0.004bb，換成 99，平跟至少多賺約 0.60bb。','jam','bb')}
  ],
  transfer:'那就把 TT 換成 JJ。對 UTG+1，這次有 88.5% 推。若偶爾只跟，會少賺半個盲嗎？',
  resolution:'只少約 0.005bb。JJ 推比棄牌多 3.149bb，平跟多 3.144bb。你可以用哪幾手小對子會跟，來理解推的好處，但不能用推的比例當成跟注損失。',
  rule:'先把加注過的組數和肯跟到底的組數分開。看到較小對子反而跟得多，先檢查兩手跟或棄各差多少，再決定這個例外值不值得記。'
};

export const kings={
  id:'deep-return-kings',title:'40bb 的 AA 還會平跟，KK 怎麼五桌都推？',
  focus:'AA',holding:'AsAd',tags:[...tags,'UTG+1','LJ','AA','KK','QQ'],
  nodeIds:[...bigPairs,...raiserNodes(bigPairs),...bigPairs.map(shoveReply)],focusByNode:focus(bigPairs.map(shoveReply),'AKo'),
  intro:'你在 UTG+1 拿 A♠️A🔷 開到 2.3bb，LJ 加到 6.8bb，後面一路棄牌。全桌都是 40bb。你看他加得不大，想先跟進去，讓他翻牌再打一注。',
  question:'換成 K♠️K🔷，能不能也這樣打？你擋了他的 K，他會不會少拿很多 AK 跟注全下？',
  feedback:'有趣的是，拿 AA 和拿 KK，對手能拿到的 AK 組數相同。兩手都推得動，原解卻願意拿 AA 平跟約三分之一，拿 KK 全推。',
  sections:[
    {title:'誰還想把 33.2bb 留到翻牌？',paragraphs:[
      'LJ 加到 6.8bb，你只補 4.5bb，翻牌有 16.1bb，後手 33.2bb。你先行動。如果你拿 AA，假設翻牌 A❤️8🔷3☘️，你中了最大的暗三條。換成 KK，同一張 A 卻讓所有拿 A 的對手領先。',
      '先看四桌 UTG+1 開池。依序換成 LJ、HJ、CO 和 BTN 加到 6.8bb。AA 仍有約四分之一到三分之一平跟，剩下都推。',
      '最後一桌換成 LJ 開 2.3bb，HJ 加到 6.9bb。平跟補 4.6bb，剩 33.1bb，翻牌底池 16.3bb。這桌的 AA 還有 21% 平跟，稍後再看對手願意跟到底的牌。'
    ],chart:chart('左邊開池，面對右邊的 3bet，AA 有多少平跟？',()=>left(id=>rate(id,'C','AA')),
      '前四桌是同一個開池位置和加注大小。最後一桌連開池者也換了，不能把比例變化只算在多出的 0.1bb 上。','call')},
    {title:'拿 KK 只跟，要放棄多少收益？',paragraphs:[
      '對 LJ，AA 推比平跟多約 0.002bb。KK 卻從平跟多賺約 11.69bb，升到推多賺約 12.37bb，差距約 0.68bb。這裡都是和現在棄牌相比。',
      '其餘四桌，KK 推都比跟多出半個盲以上。如果把「偶爾拿最大的對子平跟」一併用在 KK，這幾桌都有可見的損失。',
      '先別急著說因為怕 A。要檢查推的代價，第一個問題是對手還願意跟多少 AK。'
    ],chart:chart('開池者拿 KK，推到 40bb 比平跟多賺多少？',()=>left(id=>extra(id,'KK')),
      'KK 每次都推。對同樣加到 6.8bb 的四家，差距最小的是 BTN，仍有約 0.54bb。','jam','bb')},
    {title:'你拿兩張 A，和拿兩張 K，AK 都剩八組',paragraphs:[
      '沒有擋牌時，四張 A 配四張 K，共十六組。你拿走兩張 A，變成二乘四。拿走兩張 K，變成四乘二。兩種都剩八組，裡面兩組同花、六組不同花。',
      '回到 LJ 面對 UTG+1。LJ 拿 AKs 四組都有加到 6.8bb，AKo 則有 8.16 組走到這裡。碰到你推，先加到 6.8bb 的這些 AK 每次都跟。你的 AA 和 KK 都使它們各少一半，所以最後都是兩組 AKs 和 4.08 組 AKo。',
      '用同樣方法換別的對手，AKo 的數量會動，但你從 AA 換到 KK 並不會再少掉一批 AKo。'
    ],chart:chart('你拿 KK 推，3bet 的對手有幾組 AKo 跟到底？',()=>left(id=>combinations(afterPush(id,'KK'),'AKo')),
      '逐桌把你的 KK 換回 AA，這張圖每一列都相同。兩手最大的不同，在這批 AKo 能從你手上分到多少底池。',null,' 組')},
    {title:'都是 4.08 組 AKo，亮牌卻很不一樣',paragraphs:[
      '你拿 AA 打 AKo，平均分到約 93.16% 底池。拿 KK 打 AKo，約有 69.89%。同樣是對方拿著一張 A，這次他有三張 A 可以在翻牌就反超，當然還要看有沒有 K 一起出來。',
      '還有一批會加注卻不跟你全下的 A。以第一桌為例，你拿 AA，LJ 有約 3.67 組 AQo 和 4.32 組 AJo 會先加注。你推回去，兩手都棄。你若只跟，這些牌還有機會用較差的牌力再下注。',
      '換成 KK，你沒有擋 A，對方的 AQo 和 AJo 都有機會多一倍。讓它們棄牌，也讓它們失去拿一張 A 反超的機會。這是兩種打法的差別之一。平跟後，不能假設對手翻後一定會再下注。'
    ],chart:chart('KK 推回去又被跟，對各家跟注範圍的單挑權益',()=>left(id=>percent(afterPush(id,'KK').eq)),
      '每種對戰抽樣 25 萬次，先不管前面各家的棄牌，平分算一半。第一桌除了 AK，還有約 5.96 組 AA 跟到底，整體比只對 AKo 更低。')},
    {title:'再往下一級，QQ 還會照 KK 打嗎？',paragraphs:[
      '你拿 Q♠️Q🔷，沒有擋到 AK，LJ 跟到底的 AKo 回到 8.16 組，AKs 也回到四組。這次有兩種高牌會讓你在翻牌先落後。',
      '前三桌的 QQ 每次推，碰到 BTN 卻有 19% 平跟。這裡全下和平跟只差約 0.001bb。看看 BTN，願意拿 JJ 和 TT 跟注的分別約 2.40 和 1.54 組，AA 和 KK 合計卻有約 11.48 組。',
      '換到最後一桌，HJ 拿 JJ 和 TT 跟注的合計約 6.36 組，還多出一手原來不跟的牌。'
    ],chart:chart('開池者拿 QQ，推比平跟多賺多少？',()=>left(id=>extra(id,'QQ')),
      'QQ 對 BTN 的兩個選擇很接近，換到 LJ 開池、HJ 加到 6.9bb 就差了約 0.56bb。','jam','bb')},
    {title:'HJ 願意拿 AQo 跟到底的那一桌',paragraphs:[
      '前四桌對手拿 AQo 加到 6.8bb，再遇到 UTG+1 全下，全部棄牌。最後一桌的 HJ 有約 6.24 組 AQo 加到 6.9bb，面對 LJ 推，約 43.46% 會跟。',
      '你拿兩張 Q，AQo 先減半，剩 3.12 組。再乘上跟注比例，還有約 1.36 組。你的 QQ 遇到這手牌平均分到約 69.70%。',
      '跟前一桌相比，QQ 被跟注的單挑權益從約 46.35% 回到 51.61%。AQo 是能直接點名的一批差異，兩家能跟的小對子也有變化。',
      '固定 LJ 對 HJ，改拿 KK。這手沒有擋到 AQo，HJ 先加到 6.8bb 的 6.24 組 AQo 都還在，最後約有 2.71 組跟注全下。即使 HJ 拿 AQo 跟注的比例相同，LJ 拿 KK 時也會比拿 QQ 多遇到一倍的 AQo。'
    ],chart:chart('開池者拿 QQ 推，最後有幾組 AQo 跟注？',()=>left(id=>combinations(afterPush(id,'QQ'),'AQo')),
      '前四列歸零的原因是對手最後棄掉 AQo。這手牌仍有可能先加注，若你選平跟就能在翻牌碰到。',null,' 組')}
  ],
  transfer:'最後一桌不換位置，只把 LJ 的 QQ 改成 KK。HJ 肯跟的 AQo 會剩多少？',
  resolution:'約 2.71 組。兩張 K 完全沒擋到 AQo，所以原本的 6.24 組都能帶進最後一次決定。跟注比例不變，你碰到的 AQo 還是會多一倍。',
  rule:'拿強牌要不要留到翻後，先找推了會跟的牌，再找推了就棄的牌。擋住多少組和讓對手失去哪些反超機會，是兩個不同問題。'
};
