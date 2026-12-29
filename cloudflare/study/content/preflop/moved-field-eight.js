import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const button='ft-8003-HJ-BTN-RAI',cutoff='ft-8003-HJ-CO-RAI';
const early='f7992-UTG+1',late='f8003-HJ',earlyButton='ft-7992-UTG+1-BTN-RAI';
const smallAces=['A2o','A3o','A4o','A5o','A6o','A7o'];
const neighbors=['A7o','A8o','A9o'];
const equity=(opener,h)=>versus(opener,h,'RAI');
const both=(hands,read)=>hands.flatMap(h=>[['CO '+h,read(cutoff,h)],['BTN '+h,read(button,h)]]);

function pots(){
  const {pot,stacks}=nodes[button];
  const [short,,hero,,bb]=stacks.slice(3);
  const side=2*(Math.min(hero,bb)-short);
  const main=pot+short+(short-1);
  return [['兩盲都棄',pot+short],['大盲跟到底，主池',main],
    ['大盲跟到底，邊池',side],['兩池合計',main+side]];
}

export const aceEight={
  id:'moved-field-ace-eight',title:'HJ 推 8bb，A8o 在 CO 要棄，換到 BTN 卻每次都跟？',
  focus:'A8o',holding:'As8d',tags:['非對稱碼量','Chip EV','HJ','CO','BTN','8bb','A8o','A8s','邊池'],
  nodeIds:[button,cutoff,late,earlyButton,early,'course-8003-bb-vs-call','course-8003-bb-vs-23'],focusByNode:{[late]:'A6o',[early]:'A6o'},
  intro:'8 人桌，前面棄到 HJ，他直接推 8bb。CO 還有 17bb，棄牌。你在 BTN 拿 A♠️8🔷，手上有 23bb。小盲 11bb，大盲 26bb。這裡只算籌碼 EV。',
  question:'你可以跟 8bb，也可以把 23bb 都推進去。假設上一家拿到你這手 A8o，他在 CO 也會想跟嗎？',
  feedback:'CO 每次都棄，你卻每次都跟。兩個位置都要跟 8bb，對手也是同一個 HJ。先假設能和他單挑，看看 A8o 本來有多少空間。',
  sections:[
    {title:'單挑時，連小一點的 A7o 都過得了關',paragraphs:[
      '前注共 1bb，兩盲合計 1.5bb，加上 HJ 的 8bb，底池有 10.5bb。你跟 8bb，假如沒有人再跟，兩人爭 18.5bb。拿回 43.24% 就能打平。',
      'HJ 大約有 31% 的牌直接推。扣掉你的兩張牌，讓他照原本的頻率推，先不管別人拿什麼，A8o 平均分到約 49.34%。拿 18.5bb 乘上這個比例，再扣掉 8bb，看起來足足能賺 1.13bb。',
      '把 8 換成 7 還有約 47%。如果你把這個算法當成跟注範圍，接下來會多跟好幾手。'
    ],chart:chart('只和 HJ 的全下範圍單挑，三手不同花 Ax 的底池權益',()=>
      neighbors.map(h=>[h,percent(equity(late,h).eq)]),
      '逐手扣掉自己的底牌，再按 HJ 推的組合數加權。只算兩家攤牌，尚未用其他人的行動篩選底牌。')},
    {title:'坐到 CO 和 BTN，各跟一次 8bb',paragraphs:[
      '換到 CO 拿 A8o，後面有 BTN 和兩盲。你雖然有 17bb，跟完剩 9bb，這三家卻都還有能力加注。輪到 BTN 的版本，已經確定 CO 不參加了。',
      '原解把這些可能都算進去。CO 跟注比棄牌少 0.10bb，BTN 則多 0.14bb。剛才看起來很舒服的 A7o，現在兩個座位跟注都虧。到 A9o 才是兩邊跟注都賺。',
      '你也換掉了自己和其他人的籌碼，還多看到一家棄牌。兩個 A8o 差的 0.24bb 包含這些變化，無法單獨算成 BTN 這個位置值多少。'
    ],chart:chart('HJ 推 8bb，CO 或 BTN 跟注比當下棄牌多賺多少？',()=>
      both(neighbors,(id,h)=>gap(id,h,'C','F')),
      '每兩列固定一手牌。看 A8o 那兩列，單挑都足夠的價格，回到整桌卻分出了跟和棄。','call','bb')},
    {title:'如果推到 23bb，能多贏 HJ 多少？',paragraphs:[
      '回到 BTN。假設你推，兩盲都棄。多放的 15bb 退給你，最後仍是和 HJ 爭 18.5bb。這 15bb 只會影響兩盲的決定，沒辦法讓 HJ 棄牌。',
      '現在只改成小盲棄、大盲跟。他有 26bb，跟到 23bb 就夠了。三家各出 8bb，加上前注和小盲的半個大盲，主池是 25.5bb。你和大盲各多出 15bb，邊池有 30bb。',
      '假如最後 HJ 的牌最大，你比大盲大，還能拿回邊池。反過來，只要大盲贏你，兩個底池你都拿不到。先分清楚在跟誰拚哪一筆，再評估要不要多冒這 15bb 的風險。'
    ],chart:chart('BTN 推到 23bb，小盲棄牌後，底池怎麼分？',pots,
      '第一列是大盲也棄牌。後三列是大盲跟注時的主池、邊池和合計，HJ 只能爭主池。',null,'bb')},
    {title:'多推這 15bb，大盲真的會多棄很多牌嗎？',paragraphs:[
      '小盲已經棄牌。你跟 8bb 或推 23bb，大盲兩次整體棄牌率都約 91.7%。例如 KQo，兩次都棄牌。AJo 卻剛好相反，看到你跟注會加到 23bb，看到你推也會跟。',
      '差別在於自己先跟 8bb，遇到大盲再加注，還能決定要不要繼續。用整桌的結果看，A8o 推比棄牌多賺 0.083bb，但只跟 8bb 能多賺 0.138bb。直接推平均少賺 0.055bb。',
      'A9o 的跟注也優於推，兩者距離已經縮到約 0.018bb。這兩手原解都選跟注，不需要為了單挑就把更好的選項放掉。'
    ],chart:chart('同一個 BTN，把跟 8bb 和推 23bb 各自跟棄牌比',()=>
      neighbors.slice(1).flatMap(h=>[[h+' 跟',gap(button,h,'C','F')],[h+' 推',gap(button,h,'RAI','F')]]),
      '兩手直接推都會賺錢。比較同一手牌的兩列，才能看出直接推有沒有贏過跟注。',['call','jam','call','jam'],'bb')},
    {title:'8 換成黑桃，會讓你更願意推嗎？',paragraphs:[
      '現在改拿 A♠️8♠️。只打 HJ，平均能分到約 52%。多了同花的機會，面對更大的 Ax 也多了一種反超的方式。',
      'A8s 約有九成直接推。不過推和跟的 EV 都在 0.76bb 左右，只差不到 0.001bb，還得考慮收斂誤差。這裡很值得記住的是同花那手怎麼打都能賺不少，很難從九成這個數字推論平跟有問題。'
    ],chart:chart('BTN 只換 8 的花色，原解有多常跟、多常推？',()=>
      ['A8o','A8s'].flatMap(h=>[[h+' 跟',rate(button,'C',h)],[h+' 推',rate(button,'RAI',h)]]),
      'A8o 兩個動作的 EV 差得比較多。A8s 雖然很常推，推和跟的收益幾乎相同。',['call','jam','call','jam'])},
    {title:'換一張桌，還是有人推 8bb',paragraphs:[
      '同樣八份籌碼換了座位。8bb 現在放在 UTG+1，前面只有 UTG 棄牌，他推了約 24%。棄到 BTN，這次你有 14bb，小盲 23bb，大盲 11bb。A8o 跟注比棄牌少 0.25bb。',
      '先看少了誰。扣掉 A♠️8🔷，每一種 A2o 到 A7o 都有九組。HJ 六種幾乎都推，UTG+1 卻主要只推其中的 A5o 和 A7o。你原本靠踢腳領先的這一批，足足少掉約 36 組。'
    ],chart:chart('拿 A8o 時，對方直接推 8bb 的 A2o 到 A7o 共幾組？',()=>
      [late,early].map(id=>[nodes[id].actor,round(combinations(id,'RAI',smallAces,'A8o'),2)]),
      '只數對手推進來的不同花小 A。拿到相同的 8bb，換了開池位置，連這批牌有多少都變了。',null,' 組')},
    {title:'只拿掉這 36 組，能解釋整個差距嗎？',paragraphs:[
      '暫時回到第一桌的 HJ。先把 A2o、A3o、A4o、A6o 從全下範圍拿掉，其他牌推的頻率固定。A8o 單挑權益從 49.34% 降到約 47.47%。',
      '再看第二桌 UTG+1 實際的推牌範圍，單挑剩約 45.45%。可見這幾手小 A 只解釋了一部分。就連最後這個數字，仍高過一開始算的 43.24%。你卻已經知道，坐在第二桌的 BTN 不能只看這個數字跟注。'
    ],chart:chart('BTN 拿 A8o，三種推牌範圍各給你多少單挑權益？',()=>{
      const g=equity(late,'A8o');
      return [['HJ',percent(g.eq)],['HJ 少四手',equityWithout(g,['A2o','A3o','A4o','A6o'])],['UTG+1',percent(equity(early,'A8o').eq)]];
    },'中間那列只調整 HJ 的推牌組合。沒有重算其他座位會怎麼回應。')}
  ],
  transfer:'回到第一桌。BTN 拿 A8o 跟 8bb，小盲棄，大盲推。假如你跟到底，主池和邊池會換大小嗎？',
  resolution:'一樣是 25.5bb 和 30bb。你只剩 15bb 能跟，大盲多推的 3bb 會退回。底池一樣大，這次是大盲先決定加注，不能沿用剛才他願意跟你全下的範圍。',
  rule:'短碼已經全下，先算只和他單挑的價格，再問身後哪一家還能和你打邊池。要不要主動推，最後比的是推和跟的收益。'
};

const earlySeats=['UTG','UTG+1','LJ'];
const opens=earlySeats.map(pos=>'f8003-'+pos);
const faced=earlySeats.map(pos=>'ft-8003-'+pos+'-HJ-R2');
const highOpen=opens[1],lowPrice=faced[1],highPrice='ft-8003-UTG+1-HJ-RAI';
const higherPairs=['66','77','88','99','TT','JJ','QQ','KK','AA'];
const costByOpener=(h,code)=>faced.map((id,i)=>[earlySeats[i],gap(id,h,code,'F')]);
const twoMoves=(id,hands)=>hands.flatMap(h=>[
  [h+' 跟',gap(id,h,'C','F')],[h+' 推',gap(id,h,'RAI','F')]
]);

export const fiveCall={
  id:'moved-field-five-call',title:'你剩 8bb，UTG+1 推 14bb 可以跟 55，只開到 2bb 卻要棄？',
  focus:'55',holding:'5s5d',tags:['非對稱碼量','Chip EV','8bb','14bb','UTG+1','HJ','55','66','底池賠率'],
  nodeIds:[highPrice,lowPrice,highOpen,faced[0],faced[2],opens[0],opens[2]],
  focusByNode:{[highOpen]:'88'},
  intro:'你在 HJ 剩 8bb，拿 5♠️5🔷。UTG 棄牌，UTG+1 直接全下 14bb，LJ 棄牌。你後面還有 CO 17bb、BTN 23bb、小盲 11bb 和大盲 26bb。',
  question:'底池裡已經有 16.5bb。你只剩 8bb，跟注只要拿回 8 除以 24.5，約 33% 就夠了嗎？',
  feedback:'先把 UTG+1 多推的 6bb 放到一旁。就算有人能跟足 14bb，你也贏不到那一筆。算清楚這件事，才好回頭看他只開到 2bb 時該怎麼辦。',
  sections:[
    {title:'只有你跟，哪幾個大盲會退回去？',paragraphs:[
      '假設後面四家都棄牌。看到底池有 16.5bb，直接用 8 ÷ 24.5 算出 32.65%，會把你贏不到的籌碼也算進去。UTG+1 多推的 6bb 要退還給他。你們各出 8bb，加上前注和兩盲的 2.5bb，你能爭的只有 18.5bb，打平要 8 ÷ 18.5 ≈ 43.24%。',
      '如果 CO 也跟 14bb，兩盲和 BTN 都棄牌，主池變成三份 8bb 加 2.5bb。你有機會拿走 26.5bb，另外兩人各多放的 6bb 都進邊池。',
      '看原解，55 跟注比棄牌多 0.03bb，幾乎每次都跟。到 66，跟注已經能多賺 0.41bb。真的只要三成多就夠，55 怎麼會這麼接近打平？'
    ],chart:chart('UTG+1 已推 14bb，HJ 跟完最後 8bb 比棄牌多賺多少？',()=>
      ['55','66','88'].map(h=>[h,gap(highPrice,h,'C','F')]),
      '三手都把後面四家可能跟進來的情況算進去。這是各手跟注的 EV 差，沒有先假定一定單挑。','call','bb')},
    {title:'開池的兩種尺寸，分別留下哪些牌？',paragraphs:[
      '同一張桌，回到 UTG+1 第一次行動。他約有 11.5% 的牌開到 2bb，另外 6.1% 直接推。這兩個比例的分母，都是輪到 UTG+1 時的全部手牌。',
      '如果他拿 AA 或 KK，兩手都只開到 2bb。看到他直接推，這十二組先拿掉。看到 2bb，反而一組都不能少算。'
    ],chart:chart('UTG 已棄牌，UTG+1 有 14bb 時怎麼開池？',()=>
      [['開到 2bb',rate(highOpen,'R2')],['推 14bb',rate(highOpen,'RAI')]],
      '兩個尺寸加起來才是所有開池。你拿 55 做決定時，已經看見他選了哪一種。',['raise','jam'])},
    {title:'從 TT 數到 66，在哪裡開始直接推？',paragraphs:[
      'TT 也全開到 2bb。到 99，約有 13% 改推。再往下看，88 直接推，77 也幾乎都推。你拿 55，碰到 88 不比碰到 TT 好打多少，單挑兩手都只拿得到兩成左右。',
      '可是降到 66，開到 2bb 的比例又超過八成。你不能把 88 以下連成一整段都當成推牌。尤其自己拿的是 55，這六組 66 都還有可能出現。'
    ],chart:chart('UTG+1 拿到這個對子，各有多常開到 2bb 或推？',()=>
      ['TT','99','88','66'].flatMap(h=>[[h+' 開 2bb',rate(highOpen,'R2',h)],[h+' 推',rate(highOpen,'RAI',h)]]),
      '同一手的兩列合看。最容易漏算的是 66，大約五組走 2bb，只有一組左右直接推。',['raise','jam','raise','jam','raise','jam','raise','jam'])},
    {title:'還要把組數放回各自的範圍比',paragraphs:[
      '扣掉你手上的兩張 5，UTG+1 開到 2bb 約有 149 組，其中 66 以上有 40 組左右。直接推的約有 77 組，其中約 14 組是這些對子。',
      '一邊原本就有比較多牌。把組數各自除回去，面對 2bb，大約每四次就會碰到一次更大的對子。面對全下，這個比例不到兩成。'
    ],chart:chart('HJ 拿 55，UTG+1 的 66 到 AA 有幾組走這個尺寸？',()=>
      [['開到 2bb','R2'],['推 14bb','RAI']].map(([label,c])=>[label,round(combinations(highOpen,c,higherPairs,'55'),2)]),
      '每一種對子都從六組開始，乘上它選這個尺寸的頻率。這裡還沒有把高牌算進來。',['raise','jam'],' 組')},
    {title:'單挑還有 44%，跟 2bb 為什麼不行？',paragraphs:[
      '放回所有牌，55 對 2bb 的範圍單挑約有 44%，對全下則有 46% 多。你可能又想算一次底池賠率。跟 2bb，暫時只有兩家，2 除以 6.5 約是 31%。',
      '這次跟完你還有 6bb。後面有人再加注，你得重新決定。就算一路棄到翻牌，對方也能再下注。假如翻出 K❤️J☘️7♠️，UTG+1 拿 A♠️K🔷 已經領先，拿 A♠️T🔷 還落後，兩手卻都有理由讓你面對下注。',
      '只把公共牌一路發到河牌，無法告訴你這 44% 能拿回多少。這點和前面跟完 8bb 就能攤牌差很多。'
    ],chart:chart('假設不用再做決定，兩家直接攤牌，HJ 分到多少底池？',()=>
      ['55','66'].flatMap(h=>[['開 2bb','R2'],['推 14bb','RAI']].map(([label,c])=>[h+' 對'+label,percent(versus(highOpen,h,c).eq)])),
      '這裡只用 UTG+1 的當下範圍。遇到 2bb 時，這個單挑試算略過了後面的人和翻後下注。')},
    {title:'那改成自己推 8bb 呢？',paragraphs:[
      '假設你推，身後的人都棄牌。UTG+1 已經開到 2bb，再跟 6bb 就能爭 18.5bb。他拿 AA、KK 都在這條線上，你靠全下很難把真正壓住你的牌趕走。',
      '回到原解。55 跟比棄少 0.047bb，推少 0.153bb，兩個選項都不合算。換 66，兩個動作反而都賺約 0.124bb。即使這次有七成多直接推，兩種打法的 EV 只差約 0.0003bb，要留意收斂誤差。'
    ],chart:chart('UTG+1 只開 2bb，HJ 平跟或推 8bb 相對棄牌的 EV',()=>
      twoMoves(lowPrice,['55','66']),
      '同一個 14bb 的對手，改成讓他先開 2bb，再分別看你跟與推，55 都沒辦法重現面對全下的獲利。',['call','jam','call','jam'],'bb')},
    {title:'換一個人開 2bb，55 也要跟著調整',paragraphs:[
      '這次固定 HJ 的 8bb 和身後四家。UTG 有 32bb、UTG+1 有 14bb、LJ 有 29bb。輪流讓這三家先開到 2bb，中間的人都棄牌。',
      '遇到 UTG，55 跟與棄幾乎打平，原解大多棄牌。遇到 UTG+1，跟注更差。輪到 LJ 開到 2bb，55 不但跟注能賺 0.13bb，乾脆推 8bb 也差不多。剛才讓你放掉 55 的那個 2bb，要連開池的人一起記。'
    ],chart:chart('同桌 HJ 拿 55，跟不同位置的 2bb 比棄牌多多少？',()=>
      costByOpener('55','C'),
      'LJ 約有 21% 開到 2bb，UTG+1 只有約 11.5%。兩個位置的籌碼和開池範圍都不同。','call','bb')}
  ],
  transfer:'如果大盲也跟足 14bb，另外三家都棄，HJ 拿 55 最多能分到多大的主池？',
  resolution:'三家各算 8bb，加 1bb 前注和棄牌的小盲 0.5bb，主池 25.5bb。大盲的 1bb 已算在他的 8bb 裡。UTG+1 和大盲另爭 12bb 的邊池。',
  rule:'面對全下，先把自己贏不到的籌碼扣掉。對手改開到 2bb，重新看他留下的牌，再比較平跟、推和棄的 EV。'
};

const before='ft-7992-UTG-UTG+1-R2',next='f7992-UTG';
const versusLJ=faced[2];
export const jackTen={
  id:'moved-field-jack-ten',title:'只剩 8bb，JTs 還值得花 2bb 看翻牌嗎？',
  focus:'JTs',holding:'JsTs',tags:['非對稱碼量','Chip EV','8bb','LJ','HJ','UTG+1','JTs','KJs','A9s'],
  nodeIds:[versusLJ,...faced.slice(0,2),...opens,before,next,highPrice],
  focusByNode:{[next]:'KJs',[before]:'KJs'},
  intro:'你在 HJ 拿 J♠️T♠️，手上 8bb。前兩家棄牌，LJ 有 29bb，開到 2bb。CO、BTN 和兩盲還沒行動，每一家都能和你打光。',
  question:'如果跟，先花掉四分之一，剩下的還不到一個底池。這種深度，平跟有比直接推好多少？',
  feedback:'差了約 0.66bb。這裡的 JTs 每次都跟，卻只比棄牌多賺約 0.02bb。先看看推完會讓 LJ 拿到什麼價格。',
  sections:[
    {title:'你推 8bb，LJ 只要補 6bb',paragraphs:[
      '你還沒放籌碼。底池 4.5bb，現在推，要把手上的 8bb 全放進去。如果身後四家都棄牌，LJ 只要再補 6bb 就能爭 18.5bb，打平約需 32.43%。',
      '例如他拿 K❤️J🔷。你翻到一張 J，兩家一起中對，你還輸踢腳。只針對這兩種牌型做單挑試算，KJo 平均分到約 68%，你約 32%。想靠推 8bb 趕走所有能壓住 JTs 的牌，這個價格給不了你多少把握。',
      '看原解，JTs 推比棄牌少 0.643bb。反過來，先跟 2bb 還有一點點利潤。這個決定最需要小心的，是把一手靠近平跟邊界的牌改拿去推。'
    ],chart:chart('LJ 開到 2bb，HJ 拿 JTs 繼續打，相對棄牌的 EV',()=>
      twoMoves(versusLJ,['JTs']),
      '對手並不知道你是 JTs。前面的 KJo 是指定兩種牌型來看攤牌結果，圖裡才是把後面的人和整段策略算進去。',['call','jam'],'bb')},
    {title:'還剩 6bb，翻牌仍然有得選',paragraphs:[
      '先看你跟注、身後的人都棄牌的情況。底池 6.5bb，你剩 6bb。假設 LJ 推，這次換你拿 6bb 去爭 18.5bb。價格相同，你已經能看見三張公共牌。',
      '同樣對 K❤️J🔷。翻出 J☘️7🔷3❤️，K 的踢腳還在前面。換成 9☘️8🔷3❤️，兩家都沒中對，你有雙頭順。四張 Q 和四張 7 都能讓你在轉牌成順。剩得再少，也得分開判斷這兩個翻牌。',
      '這兩面只是說明跟完還能看牌決定。原解裡，這麼短還會平跟的牌占比其實很小。把 LJ 換成前兩個位置，平跟的部分又會變。'
    ],chart:chart('同一個 HJ 有 8bb，面對三個位置的 2bb，整體有多常平跟？',()=>
      faced.map((id,i)=>[earlySeats[i]+' 開池',rate(id,'C')]),
      '分母是輪到 HJ 時的所有手牌。對 LJ，整體約 2.37% 平跟，拿到 JTs 卻是每次都跟。','call')},
    {title:'碰到 UTG+1 怎麼特別難跟？',paragraphs:[
      '把 J♠️T♠️ 留在手上。UTG 32bb 開到 2bb，跟與棄很接近，約 9% 會跟。UTG+1 有 14bb，跟注卻比棄牌少 0.16bb，JTs 每次都棄。',
      '先看一手你想遇到的牌。JTs 碰到 88 還有兩張高牌，單挑權益約一半。UTG 和 LJ 拿 88 幾乎都開到 2bb。UTG+1 拿 88 每次直接推，這六組牌先前就不在 2bb 裡。',
      '再找不太想遇到的 KJo。三個位置都會拿它開到 2bb。手上有 J♠️，原本十二組 KJo 還是各剩九組。開池牌少了，這九組卻沒跟著少。'
    ],chart:chart('只看 HJ 的 JTs，跟哪一家的 2bb 最划算？',()=>
      costByOpener('JTs','C'),
      '這三個數字是跟注相對棄牌的 EV。UTG 和 LJ 兩列都在零附近，實戰還得留意對手開了哪些牌。','call','bb')},
    {title:'換成單挑，三家各差多少？',paragraphs:[
      '放回每位開池者所有開到 2bb 的牌，暫時把後面的人移開，直接發完五張公共牌。對 UTG+1 的範圍約有 38%，對 LJ 約 41%。從 88 和 KJo 看到的方向，在這個簡化比較裡也看得到。',
      '三個數字都超過 2 除以 6.5。可是跟完你還得決定怎麼打那 6bb，後面的人也可能翻前就把你推到全下。別拿直接攤牌的數字跳過這兩步。'
    ],chart:chart('JTs 單獨對開池者，按各自開到 2bb 的範圍算底池權益',()=>
      opens.map((id,i)=>[earlySeats[i],percent(versus(id,'JTs','R2').eq)]),
      '這次固定 JTs，只換開池範圍。三個位置都各自按剩下的合法組合加權。')},
    {title:'想找可以推的牌，從 JTs 往上試',paragraphs:[
      '回到 LJ 開到 2bb。改成 QJs，打光還是比棄牌差。再換 KJs，推已經能多賺 0.33bb。你拿 K♠️J♠️，剛才頭痛的 KJo 現在和你同點數，反而是你有同花的好處。',
      '再往上到 KQs，推比棄牌多賺約 0.79bb。不過每次把手牌往上換，跟注通常也跟著變好。剛才那手推能賺的 KJs，會真的拿去推嗎？'
    ],chart:chart('LJ 開到 2bb，HJ 把 8bb 推進去，比棄牌多賺多少？',()=>
      ['JTs','QJs','KJs','KQs'].map(h=>[h,gap(versusLJ,h,'RAI','F')]),
      '推的 EV 第一次翻正，還得和這手牌能選的平跟比一次。','jam','bb')},
    {title:'跟注都賺 0.37bb 左右，為什麼只有一手推？',paragraphs:[
      'KJs 跟比棄多賺約 0.38bb，原解全部平跟。換成 A9s，跟也多賺 0.36bb，推卻能拿到 0.53bb。這次原解全部推。',
      '你拿 A♠️9♠️，對方原本六組 AA 剩三組。再遇到 KJo 或 KQo，A 高本來就在前面。兩手如果能免費看到河牌，對 A9s 都還有四成左右的權益。若能讓其中一些牌棄掉，你就不用再躲兩張高牌。',
      '這裡沒有指定 LJ 會把哪一組 KJo 棄掉。實戰若知道對方很願意跟注全下，要再看被跟時能碰到多少較弱的牌。'
    ],chart:chart('同桌只換 HJ 的底牌，跟 2bb 和推 8bb 分別比棄牌多多少？',()=>
      twoMoves(versusLJ,['KJs','A9s']),
      'KJs 從跟改推少賺約 0.05bb，A9s 卻多賺約 0.17bb。兩手的平跟 EV 互相很接近。',['call','jam','call','jam'],'bb')},
    {title:'把自己的 8bb 換到 UTG+1',paragraphs:[
      '換成另一桌，仍然是那八份籌碼。UTG 換成 17bb，開到 2bb。現在你在 UTG+1 拿 K♠️J♠️，後面還有六個人，籌碼從 11bb 到 32bb。這手跟注已經貼近打平，原解約 96.5% 棄牌。',
      '原本那桌也有 UTG 開到 2bb 的情況。他有 32bb，你坐 HJ，兩家之間已經有兩個人棄牌。你拿 KJs 跟注還多賺約 0.19bb。兩家 UTG 的開池比例都在 16% 上下，不能只看這個比例來決定要不要跟。'
    ],chart:chart('UTG 開到 2bb，拿 KJs 的 8bb 坐在不同位置，各比棄牌多賺多少？',()=>
      [['跟','C'],['推','RAI']].flatMap(([label,code])=>[before,faced[0]].map(id=>[nodes[id].actor+' '+label,gap(id,'KJs',code,'F')])),
      '兩桌開池者的籌碼和身後的人一起換了。平跟的差距無法只算在某一位對手身上。',['call','call','jam','jam'],'bb')}
  ],
  transfer:'回到你坐 HJ 的桌子。若 UTG+1 沒開到 2bb，改成直接推 14bb，你只剩 8bb，JTs 可以跟嗎？',
  resolution:'要棄。後面還有四家，單挑時也只能爭 18.5bb。原解 JTs 跟比棄少約 0.53bb。願意花 2bb 看翻牌和願意把 8bb 都放進去是兩個決定。',
  rule:'只剩幾個大盲，平跟和全下還是有不同的代價。先算對方要補多少，再看自己跟完還能做哪些選擇。'
};
