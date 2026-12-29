import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {againstCall,arrival,call,deal,labelled,paired,raise,range,seats,shove} from './moved-big-evidence.js';

const [first58,second16,lj28,hj34]=seats(8049,'UTG UTG+1 LJ HJ');
const [first16,second58,lj22,hj28]=seats(8037,'UTG UTG+1 LJ HJ');
const front=[first58,second16,first16,second58],labels=['UTG 58','UTG+1 16','UTG 16','UTG+1 58'];
const sixteen={
  id:'moved-big-sixteen',title:'16bb 和 58bb 對調，大盲的 A7s 會跟著誰推？',
  ...deal('As7s',front,['UTG','UTG+1','16bb','22bb','34bb','58bb','A7s','A5s','AA'],
    Object.fromEntries(['f8049-UTG','f8049-UTG+1','f8037-UTG','f8037-UTG+1'].map(id=>[id,'66']))),
  focus:'A7s',
  intro:'八人桌，均碼 40bb。UTG 有 58bb，開到 2bb。其餘六家都棄，你在大盲有 22bb，拿 A♠️7♠️，底池 4.5bb。',
  question:'如果改成 UTG 棄牌、下一位 16bb 的 UTG+1 開到 2bb，你會推回去。是因為他晚一位開池，還是只有 16bb？',
  feedback:'找另一桌，讓 16bb 坐在 UTG、58bb 坐到 UTG+1。結果兩次面對 16bb 都幾乎全推，面對 58bb 卻每次只跟。把 7 換成 5，這條規律又不見了。',
  sections:[
    {title:'先把兩桌的座位和籌碼放在一起',paragraphs:[
      '第一桌 UTG 有 58bb，UTG+1 有 16bb，小盲有 46bb，你有 22bb。第二桌坐在前兩位的人把籌碼對調，小盲有 52bb，你也變成 34bb。兩桌用的都是同一組八份籌碼，只是分到不同座位。',
      '假設只有其中一家開到 2bb，其他人都棄牌。兩個 UTG 都有約 17% 這樣開。兩個 UTG+1 則都在 20% 左右。位置後一格，開得稍微寬一點，兩桌方向相同。',
    ],chart:chart('前兩位對調籌碼，各有多少起手牌開到 2bb？',labelled(front,labels,arrival),
    '前兩列大盲有 22bb，後兩列有 34bb。標籤是開池者的位置和籌碼。',Array(4).fill('raise'))},
    {title:'先決定你在推誰的全部籌碼',paragraphs:[
      '第一桌對 UTG 推，你要再放 21bb。面對 16bb 的 UTG+1，加到 16bb 就夠，自己還能留 6bb。換去第二桌，面對 16bb 的 UTG 也只需要加到 16bb，自己還能留 18bb。',
      '第二桌面對 58bb 的 UTG+1，他能跟足你全部的 34bb。這四次裡，位置雖然後了一格，這次卻要再冒 33bb 的風險。',
      '原解拿 A7s 只把全下用在開池者剩 16bb 的兩次。面對 58bb，不論他在哪一位開池，都是平跟。',
    ],chart:chart('大盲拿 A7s，面對四次開到 2bb 各有多常推？',labelled(front,labels,id=>rate(id,shove(id),'A7s')),
    '大盲能推到的上限依序是 22、16、16、34bb。兩次面對 16bb 都是對方有出局風險。',Array(4).fill('jam'))},
    {title:'差得最多的是哪一桌？',paragraphs:[
      '面對兩位 16bb，推比跟都只多約 0.05bb。第一桌對 58bb 的 UTG，推已經比跟少約 0.12bb。到了第二桌，對 58bb 的 UTG+1，少贏的幅度擴大到約 0.41bb。',
      '你手裡的 A 能把對手的 AA 從六組擋到三組、AK 從十六組擋到十二組。但這四次能擋的強牌組數一樣，對手棄牌時可拿的底池也都一樣。推到 34bb，光靠這張 A 還補不回更高的代價。',
    ],chart:chart('大盲拿 A7s，推比跟到 2bb 多贏多少？',labelled(front,labels,id=>againstCall(id,'A7s')),
    '每一列都只比較同一桌的兩個選項，沒有把不同桌的棄牌 EV 拿來相減。',null,'bb')},
    {title:'換成 A5s，多一條小順子，卻不再推',paragraphs:[
      '第一桌 16bb 的 UTG+1 會拿六組 66 開到 2bb。你拿 A7s，兩張都比 6 高，對 66 約有 46% 攤牌權益。換成 A5s，順子機會變多，卻有一張牌低於 6，對 66 只剩約 35%。',
      '第一桌 UTG+1 拿 77 每次開到 2bb。你拿 A7s，正好擋掉三組。換成 A5s，擋到的 55 只有約 85% 會開到 2bb，實際少碰到約 2.54 組。這兩種小對子對你並不等價。開池牌裡有這些組合，至於他會拿幾組跟你打光，還得看後面的回應。',
      '兩次對 16bb，A5s 都改成平跟，推各少約 0.026bb、0.019bb。A6s 在第一桌也只剩約 2% 推。A8s 則又幾乎全推。這幾手的推跟差距都小，不必把一張踢腳當成固定界線。',
    ],chart:chart('只把大盲的 A7s 換成 A5s，推比跟多贏多少？',labelled(front,labels,id=>againstCall(id,'A5s')),
    '拿 A5s 對四家都是平跟較好。兩次面對 16bb 的差距最小。',null,'bb')},
    {title:'遇到 16bb 就推，還有一個更強的反例',paragraphs:[
      '拿 AA，兩次對 16bb 都幾乎全跟。兩張 A 在手，對方可能拿來跟你打光的 AK 只剩八組，AA 也只剩一組。你願意讓比較弱的牌看翻牌，再給他下注的機會。換成第二桌 34bb 的大盲拿 QQ 對 UTG 的 16bb，幾乎每次都推。推比加到 6bb 只多約 0.02bb，卻比平跟多約 0.71bb。拿 QQ 更需要向有一張 A 或 K 的牌收費。',
      '兩次對 58bb 也不一樣。你只有 22bb 那桌，約 45% 平跟，其他加到 7bb，兩個選項差不到 0.002bb。你有 34bb 那桌，原解每次加到 8bb，平跟就少贏約 0.61bb。先看兩家能打多深，再選要留下多大的翻牌底池。',
    ],chart:chart('兩桌大盲換成 AA，面對開池有多常平跟？',labelled(front,labels,id=>rate(id,'C','AA')),
    '這裡列的是平跟。拿 AA 時四次都不直接推，其他次數為非全下的 3bet。',Array(4).fill('call'))},
  ],
  rule:'開池位置換了，先檢查推的金額有沒有跟著換。再比較相鄰手牌對中小對子的攤牌機會，別把所有同花 A 當成同一種牌。',
  transfer:'第二桌你有 34bb，16bb 的 UTG 開到 2bb。你拿 QQ，會像 AA 那樣只跟嗎？',
  resolution:'原解約 99.71% 推到 16bb，剩下加到 6bb。推只比加到 6bb 多約 0.017bb，但比平跟多約 0.71bb。先分清楚這兩種加注都比平跟好。',
};

const middle=[lj28,lj22,hj34,hj28],names=['LJ 28','LJ 22','HJ 34','HJ 28'];
const pair={
  id:'moved-big-twenty-two',title:'大盲拿 77，從可能出局變成能淘汰 LJ，還會推到 22bb 嗎？',
  ...deal('7s7d',middle,['LJ','HJ','77','TT','44','22bb','28bb','34bb','3bet jam'],
    {'f8049-LJ':'44','f8037-LJ':'44','f8049-HJ':'33','f8037-HJ':'33'}),
  focus:'77',
  intro:'八人桌，均碼 40bb。前兩家棄牌，28bb 的 LJ 開到 2bb，其他人都棄。你在大盲有 22bb，拿 7♠️7🔷。輸光會出局的是你。',
  question:'第二桌 LJ 有 22bb，開到 2bb，輪到你在大盲有 34bb。現在你能讓他出局，兩次都能加到 7bb 或推到 22bb。哪一桌該推得更多？',
  feedback:'只算籌碼，兩次拿 77 都每次推。大盲整體推的比例也只差 0.07%。換成後一位 HJ 開池，第一桌仍是你有出局風險，第二桌仍是對手有出局風險，兩桌的回應卻拉開了。',
  sections:[
    {title:'誰有出局風險換了，能輸的籌碼沒換',paragraphs:[
      '第一桌你推到 22bb，LJ 跟完還有 6bb。第二桌你加到 22bb，LJ 跟完就沒籌碼了，你還能留 12bb。假設他跟，兩桌最後都有 45.5bb，你都只需要在原本的大盲上再放 21bb。',
      '第一桌 LJ 後面有 34bb 的 HJ 和 64bb 的 CO。第二桌 HJ 變成 28bb，CO 還是有 64bb。兩位 LJ 的籌碼並不同，開到 2bb 的比例卻只差約 0.05%。換成 HJ 開池，兩桌也都開約 28%。',
    ],chart:chart('兩桌依序由 LJ、HJ 先開池，各有多常開到 2bb？',labelled(middle,names,arrival),
    '第一桌 LJ 28bb、HJ 34bb、大盲 22bb。第二桌 LJ 22bb、HJ 28bb、大盲 34bb。',Array(4).fill('raise'))},
    {title:'相近的開池率，哪一組大盲回應差得多？',paragraphs:[
      '兩桌 LJ 開池後一路棄到大盲，整體推的比例都是約 6%。只估兩家底牌，77 對兩位 LJ 的開池牌大約都有 51% 攤牌權益。LJ 拿 44，第一桌六組都開，第二桌也開了約五組。',
      '再看 HJ 開池。第一桌大盲推約 8%，第二桌只有約 2%。第一桌出局風險在你、第二桌在對手，這點跟前面兩次一樣。變的是你現在能推到 22bb 和 28bb，兩桌不再同價。',
    ],chart:chart('一路棄到大盲，對 LJ 和 HJ 開 2bb 各有多常直接推？',labelled(middle,names,id=>rate(id,shove(id))),
    '前三列推到 22bb，最後一列推到 28bb。每列都用該次大盲全部底牌當分母。',Array(4).fill('jam'))},
    {title:'拿 77，從全推改成大多加到 7.5bb',paragraphs:[
      '前三次，大盲都能選加到 7bb 和推到 22bb。77 每次推，比加到 7bb 多贏約 0.06 到 0.09bb。若 LJ 或 HJ 棄掉兩張高牌，你就能直接拿走底池。',
      '第二桌對 HJ，加到 7.5bb 比推到 28bb 多約 0.015bb，也只比平跟多約 0.006bb。原解雖然有約 91% 加到 7.5bb，三個選項其實都接近。這個頻率變化不代表推就會損失很多。',
      '你加到 7.5bb 被跟，底池有 16.5bb。HJ 還有 20.5bb，翻牌後仍然能下注。你如果只練了全下，最容易漏掉的是這個底池接下來怎麼打。',
    ],chart:chart('大盲拿 77，推比非全下 3bet 多贏多少？',labelled(middle,names,id=>gap(id,'77',shove(id),raise(id))),
    '前三列比較推到 22bb 和加到 7bb，最後一列比較推到 28bb 和加到 7.5bb。',null,'bb')},
    {title:'對手拿 88 或 99，改拿 TT 就換你領先',paragraphs:[
      '77 如果加到 7bb 遇到對方拿 88、99 繼續，通常要再補一張 7 才比較有機會贏。換成 TT，這十二組全成了你想留下來的牌。原解用 TT 推和一般加注，四次的 EV 差都不到 0.01bb。',
      '可別把平跟也算進去。第二桌對 HJ，TT 加到 7.5bb 比只跟多贏約 0.67bb。你如果要挑一個好記的打法，先把 TT 放進再加注的範圍。兩個加注尺寸之間挑錯，代價小多了。',
    ],chart:chart('拿 TT，推比非全下 3bet 多贏多少？',labelled(middle,names,id=>gap(id,'TT',shove(id),raise(id))),
    '正值表示推較好，負值表示另一個加注尺寸較好。四個差距都很小。',null,'bb')},
    {title:'看起來最不一樣的 44',paragraphs:[
      '回到兩位 LJ 都只能和你打到 22bb 的情境。大盲拿 44，第一桌有約 47% 推，第二桌約 76% 推。這次有效籌碼沒變，頻率卻差了近 30%。',
      '拿 44 會把對手的 44 從六組擋到一組，55 和 66 還是每手六組。剛才 77 能壓住的較小對子，現在反過來領先你。這兩次拿 44 沒推的部分都在平跟，先別急著把那三成的差距歸給出局風險。',
    ],chart:chart('大盲拿 44，對四家開到 2bb 有多常推？',labelled(middle,names,id=>rate(id,shove(id),'44')),
    '前兩列對 LJ，後兩列對 HJ。原解對第一桌 HJ 推得最多。',Array(4).fill('jam'))},
    {title:'把頻率換成少贏幾個大盲',paragraphs:[
      '對第一桌 LJ，44 推比跟少不到 0.001bb。對第二桌 LJ，推比跟多約 0.002bb。這兩個差距都小到求解精度可能影響混合比例。即使拿同一個簡化打法，也幾乎沒有代價。',
      '兩桌都只算籌碼。能讓誰出局可以幫你找有效籌碼，在這裡不會另外多一筆淘汰賞金或名次成本。到了獎金跳級很大的場合，要重新看當桌的獎金和籌碼分布。',
      '回到只算籌碼的第二桌。大盲 34bb 對 HJ 的 28bb，拿 KK 每次加到 7.5bb，直接推會少賺約 0.77bb。對手多數口袋對和兩張高牌都落後 KK，這次留下後手的好處明顯得多。',
    ],chart:chart('大盲拿 44，推比平跟多贏多少？',labelled(middle,names,id=>againstCall(id,'44')),
    '和上一張圖的次序相同。即使對兩位 HJ，推跟差距也都不到 0.01bb。',null,'bb')},
  ],
  rule:'把誰能讓誰出局換算成兩家真正能打到多少。兩桌同價，就查兩邊範圍和 EV。兩桌不同價，別把額外冒的風險漏掉。',
  transfer:'第二桌你有 34bb，HJ 有 28bb。你拿 KK 加到 7.5bb 或推到 28bb，還像 TT 那麼接近嗎？',
  resolution:'不接近。拿 KK 原解每次加到 7.5bb，比推多贏約 0.77bb。對手的大多數對子和兩張高牌都被你壓住，保留較小的加注尺寸更有價值。',
};

const btn=['ft-8049-BTN-BB-R2p1','ft-8037-BTN-BB-R2p1'],bb=['BB 22','BB 34'];
const button={
  id:'moved-big-two-point-one',title:'BTN 開 2.1bb，大盲從 22bb 加深到 34bb，A8o 還推嗎？',
  ...deal('As8d',btn,['BTN','22bb','34bb','A8o','A9o','ATo','KQs','TT','JJ','22','33'],
    {'f8049-BTN':'87o','f8037-BTN':'87o'}),
  focus:'A8o',
  intro:'八人桌，均碼 40bb。前五家棄牌，52bb 的 BTN 開到 2.1bb，46bb 的小盲棄牌。你在大盲有 22bb，拿 A♠️8🔷。',
  question:'這次你有一張 A 擋住對手的強牌，原解每次推。換一桌，BTN 有 46bb、小盲有 52bb，你有 34bb。他開一樣的 2.1bb，小盲也棄。你還要推嗎？',
  feedback:'第二桌 BTN 開得更寬，AQ、AK 也一樣被你擋住，你拿 A8o 卻完全不推。約 87% 平跟，其餘加到 8.4bb。先把推的代價和能贏的底池分開。',
  sections:[
    {title:'兩桌都是補 1.1bb，推卻差了 12bb',paragraphs:[
      'BTN 開 2.1bb，加上前注 1bb、小盲 0.5bb 和你已經放的 1bb，現在共 4.6bb。你跟要再放 1.1bb，翻牌底池才會變成 5.7bb。兩桌都一樣。',
      '兩桌 BTN 都比你深。你推，第一桌要再放 21bb，第二桌再放 33bb。第二桌要多冒 12bb 的風險，對方棄牌時卻一樣拿回 4.6bb。',
      '偏偏第二桌 BTN 拿超過一半的牌開到 2.1bb。只看他開得多就跟著多推，很容易忽略這次得多冒的 12bb 風險。',
    ],chart:chart('兩桌的盲位籌碼不同，兩位 BTN 各有多常開到 2.1bb？',labelled(btn,bb,arrival),
    '標籤列大盲的籌碼。第一桌 BTN 有 52bb，第二桌有 46bb，兩人都能讓大盲出局。',['raise','raise'])},
    {title:'3bet 少了嗎？要拆兩個尺寸看',paragraphs:[
      '大盲有 22bb 時，除了推還能加到 6.82bb。原解把約 18% 的底牌拿來推，另有約 5% 加到 6.82bb。大盲換成 34bb，推只剩約 7%，加到 8.4bb 卻增加到約 12%。',
      '大盲較少直接推，全下率相差約 11%。兩種加注加起來，總加注率卻相差不到 5%。你如果只練哪些牌能推，就會漏掉該換尺寸的牌。',
    ],chart:chart('BTN 開 2.1bb，大盲各有多少底牌加注或直接推？',()=>btn.flatMap((id,i)=>[
      [i?'加到 8.4':'加到 6.82',rate(id,raise(id))],[i?'推 34':'推 22',rate(id,shove(id))],
    ]),'前兩列是第一桌大盲，後兩列是第二桌大盲。沒列出平跟和棄牌。',['raise','jam','raise','jam'])},
    {title:'拿 A8o，兩桌都擋掉一樣多的大 A',paragraphs:[
      '拿走 A♠️，兩位 BTN 的 A9o 到 AKo 各剩 45 組，A2o 到 A7o 各剩 54 組。這兩批牌都用 2.1bb 開池。你做成一對 A，第一批讓你吃虧，第二批反而有機會向他們拿價值。',
      '兩位 BTN 全部開到 2.1bb 的牌，扣掉你手上兩張，約有 550 組和 601 組。你對他的 A9o 只分到約 31%，對 A5o 有約 65%。兩種都可能跟你一起中頂對，不能只問自己有沒有 A。',
      '對整個開池範圍，兩桌的 A8o 都領先。但他可以棄牌，沒必要把 A5o 也拿來跟足 34bb。你被跟的時候還有多少機會贏，不能用這個數字代替。',
    ],chart:chart('大盲拿 A8o，對兩位 BTN 開到 2.1bb 的牌有多少攤牌權益？',labelled(btn,bb,id=>percent(range(id,'A8o').eq)),
    '按兩家底牌加權，沒計入其餘六人棄牌的影響，也沒有替 BTN 選跟注範圍。')},
    {title:'A9o 也不推，ATo 卻留了下來',paragraphs:[
      '第一桌 A8o 推比平跟多約 0.12bb。第二桌推比平跟少約 0.12bb，改成加到 8.4bb 卻只比平跟少約 0.001bb。你可以保留加注這個選項，不必只剩全下和跟注二選一。',
      '把 8🔷 往上換，第二桌 A9o 也多半平跟。ATo 卻約 92% 推。剛才輸給 A9o 的牌，現在反過來領先 A9o。ATo 推比平跟多贏約 0.11bb，不過只比加到 8.4bb 多約 0.0015bb，兩個加注尺寸都可以考慮。',
    ],chart:chart('三手不同花 A，大盲直接推比平跟多贏多少？',paired(btn,bb,['A8o','A9o','ATo'],(id,h)=>againstCall(id,h)),
    '每手先看大盲 22bb，再看 34bb。這裡用平跟當基準。',null,'bb')},
    {title:'強牌從推換成加到 8.4bb',paragraphs:[
      '拿 TT、JJ 或 KQs，第一桌每次直接推。第二桌 TT 和 JJ 每次加到 8.4bb，KQs 也有約 98% 這樣加。你選這個尺寸被跟，翻牌底池 18.3bb，兩家還能再打 25.6bb。',
      '對 JJ 來說，BTN 如果拿 TT 跟進來，很多翻牌他還是有機會繼續跟注。你不想只為了打掉兩張高牌，就把這些對手一起趕走。第二桌 JJ 推比加到 8.4bb 少約 0.39bb，是三手裡最明顯的一手。',
    ],chart:chart('大盲拿這三手，直接推比非全下 3bet 多贏多少？',paired(btn,bb,['TT','JJ','KQs'],(id,h)=>gap(id,h,shove(id),raise(id))),
    '大盲 22bb 時和加到 6.82bb 比，34bb 時和加到 8.4bb 比。',null,'bb')},
    {title:'留在推牌裡的，反而有 22 和 33',paragraphs:[
      '第二桌 22 和 33 幾乎都推。你拿 22，對手只要不是對子也不帶 2，就有兩張高牌。你拿 JJ，對手的 T9s 和 87s 都是兩張較小的牌。讓同一手牌看到翻牌，兩個對子的顧慮差很多。',
      '不過 22 推比跟也只多約 0.023bb，33 約 0.044bb。這兩手和 JJ 不一樣的地方，在於你拿小對子不想加到 8.4bb 留著翻後打。原解 22 這樣加，比推少了約 0.35bb。',
    ],chart:chart('BTN 開 2.1bb，大盲拿 22 和 33 各有多常直接推？',paired(btn,bb,['22','33'],(id,h)=>rate(id,shove(id),h)),
    '這裡是大盲主動 3bet jam。第一桌 22 沒推的部分拿去加到 6.82bb。',Array(4).fill('jam'))},
  ],
  rule:'大盲更深，先把推的牌分三類。部分不同花 A 回到平跟，部分強牌改用非全下 3bet，小對子仍有理由讓兩張高牌現在就棄。',
  transfer:'第二桌拿 55，能不能也像 22 一樣，把加到 8.4bb 排除？',
  resolution:'不能。55 約 55% 推，45% 加到 8.4bb，兩個尺寸只差約 0.0001bb。原解選項接近時，先練好再加注後的決策，不必背到個位數。',
};

export const swapBlinds=[sixteen,pair,button];
