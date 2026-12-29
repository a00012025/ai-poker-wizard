import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {againstCall,arrival,bySeat,call,deal,hurdle,paired,perMillion,price,raise,range,seats,share,shove,subset} from './moved-big-evidence.js';
import {percent,shareOf} from '../core/defence-ranges.js';

const front='br-as20-UTG-R2-F-F-F-F-F-F',middle='br-as20-HJ-R2-F-F-F',finish='br-as20-HJ-R16-F-F-F';
const two=[front,middle],last=[finish,'br-as20-CO-R14-F-F','as20-BB-jam'];
const four={
  id:'moved-big-four',title:'大盲只剩 4bb，連 72o 也要跟到 2bb？',
  ...deal('7s2d',[middle,front,...last],['UTG','HJ','CO','BTN','4bb','72o','72s','A2o','跟注全下'],
    {'as20-HJ':'KTs','as20-UTG':'A2s','as20-CO':'AQo','as20-BTN':'KJo'}),
  focus:'72o',
  intro:'八人桌，均碼 20bb，只算籌碼。你在大盲有 4bb，拿 7♠️2🔷。前面三家棄牌，24bb 的 HJ 開到 2bb。CO、BTN 和小盲都棄，底池 4.5bb。',
  question:'只要再補 1bb 就能看翻牌。你跟了只剩 2bb，連這手也要跟嗎？如果打算跟，乾脆把剩下的 3bb 都推進去呢？',
  feedback:'原解拿 72o 每次都跟。只跟比棄牌多約 0.03bb，直接推卻比棄牌少約 0.46bb。你能用 1bb 看翻牌，還能看完再決定後面那 2bb 怎麼打。',
  sections:[
    {title:'先算補 1bb 能買到什麼',paragraphs:[
      '你已經放了大盲 1bb。加上小盲的 0.5bb、前注 1bb 和 HJ 的 2bb，底池有 4.5bb。再跟 1bb 是 5.5bb。你只要拿回約 18.18% 的底池就能在籌碼上打平，前提是後面都不再下注。',
      '看這桌的打法，原解遇到 HJ 開 2bb，連一手都不棄。約八成平跟、兩成推。換成 50bb 的 UTG 開 2bb，後面六家都棄，你也一手都不棄，卻多了約 9% 的平跟。',
      '這兩次你的有效籌碼都只有 4bb。開池的人多帶了幾十個大盲，這手也不能叫你多放一個。差別要從他們拿哪些牌開到 2bb 找起。',
    ],chart:chart('大盲 4bb 遇到 2bb 開池，平跟和推各有多少？',()=>two.flatMap(id=>{
      const p=nodes[nodes[id].parent].actor;
      return [[p+' 開，跟',rate(id,'C')],[p+' 開，推',rate(id,shove(id))]];
    }),'每兩列都從大盲全部底牌算起。這兩次選單都有棄牌，只是原解都沒用。',['call','jam','call','jam'])},
    {title:'同樣是 72o，跟完還能留下兩個大盲',paragraphs:[
      '先用一個翻牌練習。你拿 7♠️2🔷，翻牌 K❤️Q☘️8♠️。你沒中對子，手上兩張都比公共牌小。如果你先過牌，對手下注，這時候還可以保住 2bb。',
      '換成 7❤️7☘️Q♠️，你有三條 7。對方若拿 A🔷Q☘️，就有 Q 和 7 兩對，踢腳是 A，可能願意再跟你剩下的 2bb。這兩個翻牌只用來想你留下了哪些選擇，沒有假設對手一定會下注。',
      '你直接推到 4bb，對方只要再跟 2bb 就能看到五張公共牌。你也不能等看過前三張，再決定把剩下的籌碼放進去。對 UTG 或 HJ，這樣推都比平跟少拿約半個大盲。',
    ],chart:chart('大盲拿 72o，跟注和推比棄牌多贏幾個大盲？',()=>two.flatMap(id=>{
      const p=nodes[nodes[id].parent].actor;
      return [[p+' 跟',call(id,'72o')],[p+' 推',gap(id,'72o',shove(id),'F')]];
    }),'兩次的棄牌 EV 都是本手比較的基準。負數表示棄牌較好。',null,'bb')},
    {title:'換成 A2o，哪一次會推？',paragraphs:[
      'UTG 拿到任意兩張牌，有約 17.42% 開到 2bb，HJ 約有 23.30%。大盲拿 A2o，按兩家底牌的合法花色估算，對前者約有 38% 攤牌權益，對後者約有 41%。沒有扣掉其他人棄的牌。',
      '面對 UTG，你每次都跟。面對 HJ，這手卻每次都推。差得有多遠？對 HJ 推比跟只多約 0.006bb。對 UTG，推比跟少約 0.016bb。兩邊都比把 72o 拿去推接近得多。',
      '22 也比 72o 更有機會贏，對這兩家卻都是平跟。當你本來有一對，看到翻牌再決定也有價值。圖中這幾個差距很小，求解精度也會影響頻率。',
    ],chart:chart('大盲先放了 1bb，現在推到 4bb 比跟到 2bb 好多少？',paired(two,['UTG','HJ'],['A2o','22'],(id,h)=>againstCall(id,h)),
    '每手先對 UTG，再對 HJ。這裡用平跟當基準，負數不代表全下比棄牌差。',null,'bb')},
    {title:'HJ 有 24bb，為什麼還能看到他推 16bb？',paragraphs:[
      '在你拿到決定權以前，HJ 後面還有 16bb 的 CO、12bb 的 BTN、14bb 的小盲和 4bb 的你。他加到 16bb，就已經能讓後面任何一家打光。解裡有約 2.01% 這樣開。',
      '他拿 AKo 每次開 2bb，KTs 卻每次推到 16bb。AQo 差不多各一半。你看到他推，不能把剛才估算 A2o 用的那批開池牌搬過來。',
      '等 CO、BTN、小盲全棄，能跟的人只剩你。就算前面有人推到 16bb，你也只需要拿 4bb 跟注。',
    ],chart:chart('輪到 HJ 先開池，每一手怎麼分給 2bb 和 16bb？',()=>['AKo','AQo','KJs','KTs'].flatMap(h=>[
      [h+' 開 2',rate('as20-HJ','R2',h)],[h+' 推 16',rate('as20-HJ','R16',h)],
    ]),'分母是 HJ 拿到這手的次數。這裡還沒看到身後四家的動作。',['raise','jam','raise','jam','raise','jam','raise','jam'])},
    {title:'看見 18.5bb 的底池，先退回 12bb',paragraphs:[
      '現在桌面有 16bb 加上兩個盲注和前注，看似有 18.5bb。對手超出你 4bb 的部分有 12bb，沒人能贏走。扣掉以後是 6.5bb。你再補 3bb，最後爭的是 9.5bb。',
      '這次跟完就攤牌。3 除以 9.5，打平需要約 31.58%。原解拿 72o 跟注比棄牌少 0.33393bb，所以平均分回 3 減 0.33393，約 2.67bb，只占底池約 28%。',
      '把 2 換成黑桃，7♠️2♠️ 跟注比棄牌多 0.01485bb，估計分回 31.74%。多出來的同花機會剛好讓這手越過門檻。原解有九成跟注，實戰不要把這個邊界當成很大的優勢。',
    ],chart:chart('面對 HJ 推到 16bb，大盲拿 72 能分到多少底池？',()=>[
      ['打平',hurdle(finish)],['72o',share(finish,'72o')],['72s',share(finish,'72s')],
    ],'這次用跟注相對棄牌的 EV 反推分回底池的比例，平手平分。只適用於跟完就攤牌的情況。')},
    {title:'如果對手只推 12bb，你也沒有變便宜',paragraphs:[
      '換成 16bb 的 CO 推到 14bb，或 12bb 的 BTN 直接全下。只要其他人都棄，面對你的 4bb，就分別有 10bb 或 8bb 要退回。這兩次也都補 3bb 爭 9.5bb。',
      '試拿 J♠️4🔷。對 HJ 和 CO 的全下，原解選擇棄牌，對 BTN 則改成跟注。按三家各自的手牌算，推的比例依序約 2%、14% 和 27%。這裡跟注 EV 跟著改變，價格卻完全沒動。',
      '如果有人告訴你對手通常有好牌才推，還要追問他拿哪一些好牌只開到 2bb。像剛才的 HJ，選了 KTs 推到底，卻讓 AKo 留在小尺寸。',
    ],chart:chart('同樣剩 4bb，大盲拿 J4o 跟注全下比棄牌多贏多少？',bySeat(last,id=>call(id,'J4o')),
    'HJ、CO、BTN 推的金額分別是 16bb、14bb、12bb。金額超出 4bb 的部分都先退回。',null,'bb')},
  ],
  rule:'遇到短碼，先認出開池者身後還有誰，再算最後只剩兩家時實際能打多少。跟完還有籌碼，就把保留翻牌選擇的價值算進去。',
  transfer:'你有 4bb，HJ 先開 2bb。有人說只要兩家都跟到 4bb，最後都是爭 9.5bb，直接推和等對方先推，能當成同一個決定嗎？',
  resolution:'兩次都跟到 4bb 的話，最後一樣是 9.5bb。可是 HJ 先開 2bb 時，你能補 1bb 看翻牌，也能推回去讓他再決定一次。HJ 先推 16bb 時，你只剩跟或棄，面對的牌也換了。',
};

const pushed=['ft-7992-UTG+1-BB-RAI','ft-8003-HJ-BB-RAI'];
const min=['ft-7992-UTG+1-BB-R2','ft-8003-HJ-BB-R2'];
const eight={
  id:'moved-big-eight',title:'同樣是 8bb 全下，大盲拿 QTo 要看誰推的',
  ...deal('QsTd',[...pushed,...min],['8bb','UTG+1','HJ','QTo','JTo','QTs','跟注全下'],
    {'f7992-UTG+1':'JTo','f8003-HJ':'JTo'}),
  focus:'QTo',
  intro:'八人桌，均碼 20bb。UTG 棄牌，UTG+1 把 8bb 都推進去，剩下五家棄牌。你在大盲有 11bb，拿 Q♠️T🔷，面前的底池有 10.5bb。',
  question:'跟注輸了還能留 3bb，你要跟嗎？換一桌，你有 26bb，這次是 HJ 推 8bb，其他人也都棄牌。能留下更多籌碼，你會放寬多少？',
  feedback:'只算籌碼，兩次都要補 7bb 爭 17.5bb，打平都需要 40%。原解對 UTG+1 每次棄，對 HJ 每次跟。先別看自己能剩多少，去找 HJ 多推了哪些你想碰到的牌。',
  sections:[
    {title:'輸了剩 3bb 或 18bb，這手都只冒 7bb 的風險',paragraphs:[
      '換一桌，HJ 推 8bb，其他人全棄，你在大盲有 26bb。兩桌的大盲注都已經放了，補 7bb 就能爭 17.5bb，打平都要 40% 的權益。輸了會剩 3bb 或 18bb，打平的門檻相同。差別在 UTG+1 和 HJ 各拿哪些牌推。',
      '對 UTG+1 跟注，比棄牌少 0.19621bb。代表平均拿回 6.80379bb，除以 17.5bb 約 38.88%。換成 HJ，跟注多贏 0.20743bb，分回約 41.19%。比打平多一點就夠了，不必等到五五波。',
    ],chart:chart('大盲拿 QTo 跟注 8bb 全下，平均分回多少底池？',()=>[
      ['打平',hurdle(pushed[0])],...bySeat(pushed,id=>share(id,'QTo'))(),
    ],'用跟注相對棄牌的籌碼 EV 反推，平手只算分回的那一份。')},
    {title:'你等到最後才決定，開池的人沒有這個好處',paragraphs:[
      '第一桌，UTG+1 推的時候後面還有六家。這六家裡連籌碼最少的你都有 11bb，足以讓他出局。第二桌，HJ 身後只剩四家，也都能跟足 8bb。他要一次打掉的人少了兩家。',
      'UTG+1 拿到約四分之一的手牌會推，HJ 推到接近三分之一。兩桌其他人的籌碼也換了，不能把差距全算到位置上。不過你能直接查到，後一桌多了不少讓 QTo 領先的對手。',
    ],chart:chart('先看開池的人推多少，再看輪到大盲時跟多少',()=>[
      ...pushed.map((id,i)=>[i?'HJ 推':'UTG+1 推',arrival(id)]),
      ...pushed.map((id,i)=>[i?'對 HJ 跟':'對 UTG+1 跟',rate(id,'C')]),
    ],'前兩列從開池者全部手牌算起，後兩列從大盲面對該次全下的全部底牌算起。',['jam','jam','call','call'])},
    {title:'同樣中一對 T，誰的踢腳更大？',paragraphs:[
      '你拿 Q♠️T🔷。對手拿 ATo 或 KTo，翻牌同樣中一對 T，你常常得再補一張 Q 才能反超。兩位對手也都會推 AQo、KQo、QJo。扣掉你手上的牌，這五種不同花牌各剩九組，兩桌都推了將近 45 組。',
      '另一個方向，拿 JTo 推的人遇到你才要擔心踢腳。你拿走一張 T，剩下三張 T 各能配三張不同花的 J。這九組在 UTG+1 一組都沒推，在 HJ 幾乎全推。還有三組 Q8s 也只在 HJ 的推牌範圍裡。',
      '只看兩家底牌，你對 JTo 約有 73% 攤牌權益，對 Q8s 約 68%。把其他推牌一起加權，對 UTG+1 約 39%，對 HJ 約 41%。這個估算沒扣掉其他人棄的牌，所以和第一張圖不會完全相同。',
    ],chart:chart('大盲拿 QTo，兩家各推多少組指定的牌？',()=>[
      ['AQo','KQo','QJo','ATo','KTo'],['JTo','Q8s'],
    ].flatMap((hands,i)=>pushed.map((id,j)=>[(j?'HJ ':'UTG+1 ')+(i?'踢腳小':'踢腳大'),subset(range(id,'QTo'),h=>hands.includes(h))])),
    '兩列一組，計入每手實際用來推的比例。這裡只挑出踢腳方向明確、兩桌值得對照的七種牌。',['jam','jam','jam','jam'],' 組')},
    {title:'少一點牌力，還能跟 HJ 嗎？',paragraphs:[
      '把 T🔷 換成 T♠️。同花多了一條贏法，連對 UTG+1 跟注都能多贏約 0.37bb。改拿 Q♠️9🔷，遇到 QTo 就輪到你被壓制，對兩家都棄。',
      'HJ 自己會推 JTo。現在把這手放到大盲，面對他的推，跟注仍比棄牌少約 0.034bb。他先推有機會讓其餘四家全棄。你跟注後就得攤牌，不能拿他願意推的最弱一手當自己的跟注下限。',
    ],chart:chart('兩桌各補 7bb，跟注全下比棄牌多贏多少？',paired(pushed,['UTG+1','HJ'],['QTo','QTs','Q9o','JTo'],call),
    '同一手牌先對 UTG+1，再對 HJ。JTo 對 HJ 的差距比 Q9o 小得多。',null,'bb')},
    {title:'同一位 8bb 短碼只開 2bb，還要棄 QTo 嗎？',paragraphs:[
      '兩桌都有開到 2bb 的選項。一路棄到大盲，現在你能補 1bb 爭 5.5bb，也能加到 8bb 逼他決定要不要打光。這次原解拿 QTo 幾乎都是平跟。',
      '這兩條線極少發生。輪到 UTG+1 先開池時，開 2bb 約占 0.0036%，HJ 更只有 0.0011%。這麼小的比例，解的精度就可能左右後面的打法。實戰碰到常拿 8bb 開到 2bb 的人，要另外觀察他會拿哪些牌這樣打，尤其是大對子。',
    ],chart:chart('改成開到 2bb，大盲拿 QTo 怎麼打？',()=>['C','F'].flatMap(code=>min.map((id,i)=>[
      (i?'對 HJ':'對 UTG+1')+(code==='C'?' 跟':' 棄'),rate(id,code,'QTo'),
    ])),'兩家都極少開到 2bb。這是已經看到這個尺寸後的回應，沒列出的部分為推到 8bb。',['call','call','fold','fold'])},
  ],
  rule:'跟完就攤牌，先算要補多少和最後能爭多少。價格相同，找對手在哪些會共用一張牌的組合上改了打法，再看踢腳站在哪一邊。',
  transfer:'如果 HJ 願意推 KTo 和 QJo，卻把 JTo、Q8s 都棄掉，對你拿 QTo 跟注有利嗎？',
  resolution:'不利。把其他手牌固定，你保留了踢腳輸的對手，少了兩種自己占優勢的牌。原本只高過打平約 1%，值得重新估算。光這兩手的改變還不能保證就該棄牌。',
};

const firstFour=seats(7965,'UTG UTG+1 LJ HJ');
const [early,next,lj,hj]=firstFour;
const [allIn]=seats(7965,'HJ','R16');
const seven={
  id:'moved-big-seven',title:'大盲 16bb，A7s 會推回去對付前位，遇到 HJ 卻只跟',
  ...deal('As7s',[hj,lj,early,next,allIn],['16bb','HJ','LJ','UTG','UTG+1','A7s','3bet jam','QQ','QTs'],
    {'f7965-HJ':'A5o','f7965-LJ':'A5o',[allIn]:'ATo'}),
  focus:'A7s',
  intro:'八人桌，均碼 20bb。三家棄牌，50bb 的 HJ 開到 2bb。CO 只有 4bb，BTN 有 12bb，小盲有 14bb，三家都棄。你在大盲有 16bb，拿 A♠️7♠️。',
  question:'同一桌，拿這手遇到 22bb 的 LJ 開 2bb，你會推回去。換成後面一位開池，更該推嗎？',
  feedback:'原解對 HJ 每次只跟。推比跟少約 0.13bb。最值得看的是，這次平跟會留下更多拿著小 A、跟你一起中頂對的人。',
  sections:[
    {title:'後面四家都短，HJ 開到 2bb 的牌反而少',paragraphs:[
      '從 UTG 到 LJ，三家的籌碼依序有 24、18、22bb。輪到其中一家先開池，後面都有個 50bb 的 HJ。一路看下去，開到 2bb 的比例從約 17% 增加到 21%。',
      '到了 HJ，身後最深的就是你。他只要推到 16bb，每個人都只能跟或棄。他有約 10.66% 這樣推，另外約 14.72% 開到 2bb。兩種合起來確實比 LJ 開得多，但你看到 2bb 時，已經排除了一大批牌。',
    ],chart:chart('這四個位置輪到自己先行動，有多常開到 2bb？',bySeat(firstFour,arrival),
    '各列分母都是該位置前面全棄時的所有手牌。圖中只算開到 2bb，沒把直接推加進去。',Array(4).fill('raise'))},
    {title:'你手上的 A 擋住好牌，也擋住弱牌',paragraphs:[
      '四次都假設開池之後一路棄到你。拿著一張 A，對手的 AA 剩三組，AK 從十六組變成十二組。你把這些強牌擋掉一部分，的確值得考慮 3bet jam。',
      '原解對前三家幾乎每次都推。到了 HJ，AA 和 AK 的組數一樣有減少，卻完全不推。你手上的 A 也會讓 A5o 從十二組減到九組。要比較這兩種效果，還得看對方實際會用多少組 A5o 開到 2bb。',
    ],chart:chart('大盲拿 A7s，對各家開到 2bb 有多常推到 16bb？',bySeat(firstFour,id=>rate(id,shove(id),'A7s')),
    '這四次大盲都可以跟、加到 6bb、推到 16bb 或棄牌。面對 HJ，這手只跟。',Array(4).fill('jam'))},
    {title:'跟進去中一對 A，誰更常被踢腳壓住？',paragraphs:[
      '固定 A♠️7♠️，先估對方開 2bb 的牌裡有多少 A8 到 AK、多少 A2 到 A6。同花和不同花都算，AA 和同樣踢腳的 A7 先放一邊。',
      'LJ 開 2bb 的小 A 都是同花，扣完你手上的 A，A2s 到 A6s 各剩三組。HJ 卻會用九組 A5o 和接近九組 A6o 開到 2bb。這兩種就超過 LJ 全部的小 A。反過來，HJ 拿 ATo、AJo 和 AQo 卻每次直接推。',
      '假設你平跟，翻牌 A❤️9☘️3🔷。現在再扣掉桌上的 A❤️，A9、A3 已經是兩對，也要先放到一旁。只比不同踢腳的頂對，LJ 約有 8 組輸你、39.97 組贏你。換成 HJ，約有 13.38 組輸你、19.15 組贏你。',
      '所以你對 HJ 比較常領先，但遇到踢腳比較大的 A 仍然更多。平跟能留住 A5o 這種踢腳輸你的牌。至於 HJ 拿 A5o 遇到你推 16bb 會不會每次都棄，不能只看開池範圍就決定。',
    ],chart:chart('大盲拿 A7s，開到 2bb 的範圍裡有多少較大和較小的 Ax？',()=>['KQJT98','65432'].flatMap((ranks,i)=>[lj,hj].map((id,j)=>[
      (j?'HJ ':'LJ ')+(i?'A2–A6':'A8–AK'),shareOf(range(id,'A7s'),[...ranks].flatMap(r=>['A'+r+'s','A'+r+'o'])),
    ])),'圖裡先看翻牌發出以前。分母是該位置開到 2bb 的全部組合，只扣大盲底牌，沒有估其他人棄的牌。')},
    {title:'攤牌機會變好，為什麼反而不推？',paragraphs:[
      '只拿兩家底牌估算，A7s 對 LJ 開到 2bb 的範圍約有 45% 攤牌權益，對 HJ 還有約 47%。但你推了，對手可以再挑一次牌，不能指望仍然對著同一批牌攤牌。',
      '看兩個選項各自比棄牌多多少。從 LJ 換到 HJ，平跟從約 1.01bb 增加到 1.10bb，推卻從約 1.05bb 降到 0.96bb。推回去就算仍然能贏籌碼，也有個更好的選擇。',
      '把 A7s 換成 AJo，對 UTG 的最小加注每次平跟，遇到 HJ 最小加注卻每次推。HJ 留在 2bb 的 ATs、A9s、A8o，原本都能靠踢腳贏過 A7s，現在卻都落後 AJo。',
    ],chart:chart('大盲拿 A7s，推到 16bb 比跟到 2bb 多贏多少？',bySeat(firstFour,id=>againstCall(id,'A7s')),
    '正值代表推較好。對前三家，兩種打法的差距都不到 0.06bb。',null,'bb')},
    {title:'換一手大對子，別漏掉 6bb',paragraphs:[
      '大盲對 LJ 開 2bb，整體加到 6bb 只有約 0.03%。面對 HJ，這個選項用到 3.75%。拿 KK，推比加到 6bb 少約 0.15bb，QQ 也少約 0.05bb。',
      '如果你看到小尺寸就認定對手有大對子，再看 QTs。原解面對 HJ 有將近六成加到 6bb。這手加到 6bb 只比次佳選擇多約 0.003bb，精確比例不必硬背。要記得有效籌碼只有 16bb，還是能分兩次進攻。',
    ],chart:chart('兩家都開 2bb，大盲有多常 3bet 到 6bb？',paired([lj,hj],['LJ','HJ'],['KK','QQ','QTs'],(id,h)=>rate(id,raise(id),h)),
    '分母是大盲拿到各手牌的次數。加到 6bb 後，大盲還有 10bb。',Array(6).fill('raise'))},
    {title:'如果是 HJ 先推，A7s 還是會打到底',paragraphs:[
      '回到這桌，HJ 直接推 16bb，其他三家都棄牌。你補 15bb 爭 33.5bb，需要分到約 44.78%。原解 A7s 跟注多贏約 0.92bb，ATo 效果更好，連 A5s 也跟。',
      'HJ 除了推剛才那些大 A，也推 KQo、JTs 和 A5s。現在你一跟就能看到五張公共牌，HJ 沒機會把較弱的牌再挑掉。主動推回去會少贏，換成跟注對方的全下卻有利，兩個判斷完全可以同時成立。',
    ],chart:chart('大盲 16bb 面對 HJ 先推到 16bb，跟注比棄牌多贏多少？',()=>['A7s','ATo','A5s'].map(h=>[h,call(allIn,h)]),
    '前面三家都棄牌，底池還有 1bb 前注和 0.5bb 小盲。這次跟注就攤牌。',null,'bb')},
  ],
  rule:'先分清楚他會拿哪些牌開到 2bb，哪些牌直接推。面對 2bb 還要比較推和平跟，特別是較小踢腳會不會留在底池裡。',
  transfer:'同桌改拿 AJo，對 UTG 和 HJ 開 2bb，可以照搬 A7s 的方向嗎？',
  resolution:'剛好相反。AJo 對 UTG 每次平跟，對 HJ 每次推。換成 J 踢腳，ATs、A9s、A8o 這些 HJ 會開到 2bb 的牌，現在都換成你領先。',
};

const sixteen=[...seats(7965,'UTG+1 LJ','RAI'),allIn];
const eleven=seats(7992,'UTG HJ','RAI');
const rare={
  id:'moved-big-rare',title:'大盲拿 ATo，遇到幾乎沒人推的 18bb 全下',
  ...deal('AsTd',[...sixteen,...eleven],['16bb','11bb','ATo','A5s','UTG+1','LJ','HJ','跟注全下'],
    Object.fromEntries([...sixteen,...eleven].map(id=>[nodes[id].parent,'AQo']))),
  focus:'ATo',
  intro:'八人桌，均碼 20bb。UTG 棄牌，18bb 的 UTG+1 全下。後面五家都棄，你在大盲有 16bb，拿 A♠️T🔷。底池顯示 20.5bb。',
  question:'原解拿 ATo 有約 45% 跟注。實戰碰到同樣的全下，值得照著這個比例打嗎？',
  feedback:'先看對手有多常用這個尺寸。UTG+1 每一百萬次輪到他先開池，照原解的比例只有約 35 次直接推。這種情況要先檢查自己假設的推牌範圍。',
  sections:[
    {title:'先排除一個很容易算錯的差別',paragraphs:[
      'UTG+1 推了 18bb，你只能跟到 16bb。現在底池有 20.5bb，先退回 2bb，再加上你的 15bb，最後是 33.5bb。',
      '同桌換成 LJ 推 22bb，你也只要補 15bb，超出的 6bb 都退回。再換成 50bb 的 HJ，因為你已經是他後面籌碼最多的一家，他推到 16bb 就夠了。三次你都需要分到約 44.78% 才能跟。',
    ],chart:chart('大盲 16bb，三次全下各有多少籌碼退還開池者？',bySeat(sixteen,id=>price(id).refund),
    'UTG+1、LJ、HJ 依序推到 18bb、22bb、16bb。扣掉退回的部分，三次輪到你時都剩下 18.5bb 可以爭。',null,'bb')},
    {title:'把全下的分母拉到一百萬次',paragraphs:[
      'UTG 棄牌，UTG+1 開到 2bb 約 18.58%，LJ 約 21.46%。這兩家如果直接推，兩個比例都不到 0.01%。同桌 HJ 卻有約 10.66% 直接推。',
      '這是把解裡的比例換成同一個分母，方便你想像差距。觀察實戰時，如果有人只打了幾圈就從前位連推兩次 18bb，不能光憑兩手牌就猜出他的完整範圍。但只要他常用這個尺寸，先別急著學一個極少出現的情境怎麼混合。',
    ],chart:chart('各有一百萬次機會先開池，三家預計各推幾次？',bySeat(sixteen,perMillion),
    '各位置分開計算，只換算頻率。沒有把前面的人棄到這個位置的機率乘進去。',Array(3).fill('jam'),' 次')},
    {title:'拿 ATo，先問會碰到幾手 AQo',paragraphs:[
      '固定你拿了 A♠️T🔷，對手還可以有九組 AQo。照 UTG+1 每手推的比例加權，這九組合計只推了約 0.014 組。可是所有能跟你同時出現的推牌加起來也只有約 0.039 組，光 AQo 就占了三成多。',
      'HJ 的 AQo 卻推足九組。這九組放進他約 118 組的推牌裡，還不到一成。他還有十二組 KQo，這手對你的 A 高牌就落後。看對手常不常推 AQo，還要比它在整個範圍裡占多少。',
      '原解對 UTG+1 跟注只多約 0.06bb，卻棄了約 55%。對 LJ 跟注約多 0.46bb，對 HJ 則多了約 2.69bb。前兩家推的組合都太少，光看大盲跟注和棄牌的比例，很難判斷實戰該怎麼調整。',
    ],chart:chart('大盲拿 ATo，補 15bb 跟注比棄牌多贏多少？',bySeat(sixteen,id=>call(id,'ATo')),
    '三次都用大盲跟完就攤牌的原解。上面數組合時只扣了大盲的兩張牌。',null,'bb')},
    {title:'在 11bb 的大盲，再試一次',paragraphs:[
      '換一桌，17bb 的 UTG 或 26bb 的 HJ 直接推，其他人都棄，你在大盲有 11bb。兩次分別要先退 6bb 和 15bb。你補 10bb，爭 23.5bb，需要分到約 42.55%。',
      '這兩家平常幾乎都用 2bb 開池。以一百萬次可以先開池的機會來算，UTG 只有約 27 次直接推，HJ 甚至只有 8 次。這比剛才的 UTG+1 還罕見。',
    ],chart:chart('大盲換成 11bb，兩位開池者每一百萬次各推多少次？',bySeat(eleven,perMillion),
    '這桌只有 UTG+1 剩 8bb，大盲有 11bb。圖中比較的是 UTG 和 HJ 先開池時的選擇。',['jam','jam'],' 次')},
    {title:'同一個推牌範圍，兩種估算卻給出相反方向',paragraphs:[
      '只看開池者各手推的比例，扣掉你的 ATo，再把每一種對局加權。對 UTG 和 HJ 得出的攤牌權益都不到 39%。照這個算法，兩家都得棄。',
      '改用大盲在原解裡跟注相對棄牌的 EV 反推。對 UTG 平均可分回 42.78%，對 HJ 甚至有 47.65%。同一個打平門檻，現在兩個都過了。',
      '前一種算法沒計入其他人棄牌的影響。尤其 HJ 推的組合，扣掉你的底牌後合計只剩約 0.008 組，公開頻率保留幾位小數、極低頻分支求得多準，都可能影響結果。這幾個數字沒辦法分辨各項因素占多少，不能把差異都歸因於單一因素。',
    ],chart:chart('大盲拿 ATo，對 UTG 和 HJ 全下估計能分回多少底池？',()=>[
      ...eleven.map((id,i)=>[i?'HJ 兩家底牌':'UTG 兩家底牌',percent(range(id,'ATo').eq)]),
      ...eleven.map((id,i)=>[i?'HJ 由 EV 反推':'UTG 由 EV 反推',share(id,'ATo')]),
    ],'前兩列只估兩家手牌，後兩列用原解的跟注 EV。這桌打平需要約 42.55%。')},
  ],
  rule:'極少用的尺寸，價格仍然算得準。對手範圍卻可能差幾個組合就完全不同，先核對哪些強牌和弱牌真的會推，再決定拿什麼跟。',
  transfer:'第一桌有人把平常用來開 2bb 的 AK 和大對子都挪去推，其他手牌不變。你拿 ATo，還要照著跟四成多嗎？',
  resolution:'要往棄牌調。每多一組 AK，ATo 就多碰到一組被壓制的牌。放進原來不到一組的推牌範圍，只要挪一小部分，就可能把跟注原有的微小優勢吃掉。',
};

export const shallowBlinds=[four,eight,seven,rare];
