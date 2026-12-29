import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const sides=['UTG+1','LJ','HJ','CO','BTN'];
const againstFirst=[8012,8003,7992].map(t=>sides.map(s=>'ft-'+t+'-UTG-'+s+'-R2'));
const open=againstFirst.map(ids=>nodes[ids[0]].parent);
const eight=[againstFirst[2][0],againstFirst[1][2]];
const jam=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.jam).code;
const among=(id,hero,villain)=>percent(versus(id,hero,'R2').kept.find(x=>x.name===villain).eq);
const tags=['非對稱碼量','Chip EV','20bb','UTG+1','LJ','HJ','CO','BTN'];
const seats=(ids,read)=>ids.map(id=>[nodes[id].actor+' '+nodes[id].depth+'bb',read(id)]);
const jack=ids=>seats(ids,id=>rate(id,jam(id),'AJo'));

export const eightJack={
  id:'moved-field-eight-jack',title:'UTG+1 有 8bb，AJo 每次都推，KQo 為什麼每次都棄？',
  focus:'AJo',holding:'AsJc',tags:[...tags,'8bb','UTG','AJo','KQo'],
  nodeIds:[eight[0],...againstFirst.flat().filter(id=>id!==eight[0]),...open],
  focusByNode:Object.fromEntries(open.map(id=>[id,'ATs'])),
  intro:'UTG 有 17bb，開到 2bb。你在 UTG+1 拿 A♠️J☘️，只剩 8bb。後面六家都有更多籌碼，從 LJ 到大盲依序有 29、26、32、14、23、11bb。',
  question:'你想推，心裡盤算自己擋到 AA 和 AK。如果把牌換成 K♠️Q☘️，不也擋到 KK、QQ、AK，還多擋一手 AQ 嗎？',
  feedback:'把幾種大牌加起來數，KQo 真的能擋掉更多。可是你拿 AJo 每次推，拿 KQo 卻一次也不推。先試著把後面的人減掉兩家，看看答案會不會改。',
  sections:[
    {title:'兩次推 8bb，UTG 都只補 6bb',paragraphs:[
      '換第二桌，UTG 有 32bb，一樣開到 2bb，UTG+1、LJ 都棄牌。你帶著 8bb 坐到 HJ。這次後面只剩四家，CO、BTN、小盲、大盲各有 17、23、11、26bb。',
      '你推，若後面全棄，兩桌 UTG 都只補 6bb 爭 18.5bb，約需 32.43% 權益。AJo 兩次都推得很賺，KQo 在 HJ 好了一點，推卻仍比棄牌略差。'
    ],chart:chart('固定 8bb，拿 AJo 或 KQo 推比棄牌多賺多少？',()=>
      eight.flatMap(id=>['AJo','KQo'].map(h=>[nodes[id].actor+' '+h,gap(id,h,jam(id),'F')])),
      '兩桌 UTG 和其他玩家的起手籌碼都有變。HJ 的 KQo 偶爾會推，比例不到 1%。','jam','bb')},
    {title:'先把 UTG 開池的牌攤開來',paragraphs:[
      '再加一桌 UTG 有 24bb 的例子。三次都固定他開到 2bb，把你的兩張牌拿掉，先不算其他人的棄牌資訊。假設這段開池範圍每一手都和你單挑到河牌。',
      '三位 UTG 都一樣，AJo 有五成多權益，KQo 都不到四成五。剛才算的 32.43% 是 UTG 已經開到 2bb、再決定要不要補 6bb 的價格。你還沒有放錢，而且要先決定推 8bb，不能把那個門檻套在自己身上。'
    ],chart:chart('兩種不同花高牌對 UTG 開到 2bb 的牌，各有多少單挑權益？',()=>
      open.flatMap(id=>['AJo','KQo'].map(h=>[nodes[id].depth+'bb '+h,percent(versus(id,h,'R2').eq)])),
      '每兩列固定一位 UTG。這些數字把可能棄牌的組合也算進去，並沒有假定他真的會跟注全下。')},
    {title:'你擋得比較多，取決於剛才數了哪些牌',paragraphs:[
      '回到 17bb 的 UTG。先只數 AA、KK、QQ、AK。原本三種對子十八組，AK 十六組。你拿 A♠️J☘️，少了三組 AA、四組 AK。你拿 K♠️Q☘️，少了各三組 KK 和 QQ，另少四組 AK。',
      '換個問題。假設你最擔心的是 AA、AK 和 AQ，拿 AJo 又會剩得比較少。因為你手上的 A 同時擋到三種牌。這兩張清單都只是假設，真正要算的是 UTG 和後面幾家願意跟到底的全部組合。'
    ],chart:chart('17bb 的 UTG 開到 2bb，兩種強牌清單各剩幾組？',()=>
      [[['AA','KK','QQ','AKo','AKs'],'含大對'],[['AA','AKo','AKs','AQo','AQs'],'只看 Ax']].flatMap(([hands,label])=>
        ['AJo','KQo'].map(h=>[label+' '+h,round(combinations(open[2],'R2',hands,h),2)])),
      '每一列按開到 2bb 的頻率加權。後兩列的範圍只含 AA、AK、AQ，先後順序和前兩列倒過來。',null,' 組')},
    {title:'換成 ATs，兩手牌的差距才拉開',paragraphs:[
      'UTG 若拿 AQo，不管你拿 AJo 還是 KQo，都有一張牌容易中對輸踢腳。兩手的單挑權益都只有四分之一左右。',
      '讓 UTG 換成 A❤️T❤️，翻出 A🔷6☘️3♠️。你拿 A♠️J☘️ 也中頂對，J 比他的 T 大。你拿 K♠️Q☘️ 卻連一對也沒有。回到翻前，這兩手牌對 ATs 的單挑權益就已經差了 30%。'
    ],chart:chart('17bb 的 UTG 若拿 AQo 或 ATs，分別發到攤牌',()=>
      ['AQo','ATs'].flatMap(v=>['AJo','KQo'].map(h=>[h+' 對 '+v,among(open[2],h,v)])),
      '這兩手都在 UTG 開到 2bb 的範圍裡。AJo 能不能靠踢腳優勢向 ATs 拿價值，還得看 UTG 遇到 8bb 全下時願不願意跟。這張圖只比較兩家底牌的勝率。')},
    {title:'先看沒有 8bb 短碼的桌子',paragraphs:[
      '現在只拿 AJo，從最前面一路換到 BTN。先讓 24bb 的 UTG 開到 2bb，兩盲有 13、18bb。輪到你之前，其他人一律棄牌。',
      '這次最常推的是 HJ，也是五個位置中籌碼最少的，只有 14bb。再往後 CO 和 BTN 都沒有全下，怎麼處理 AJo？CO 平跟約八成，BTN 平跟九成多，剩下的幾乎都加到 5bb。'
    ],chart:chart('UTG 有 24bb，五個位置拿 AJo 各有多常推？',()=>
      jack(againstFirst[0]),'面對同一個開池者，UTG+1 和 CO 都沒有全下。前者卻棄了約四分之三，後者完全沒棄。','jam')},
    {title:'8bb 坐到 HJ，前面還有一位 14bb',paragraphs:[
      '換回 32bb 的 UTG。這一桌 UTG+1 只有 14bb，拿 AJo 也有九成五以上會直接推。兩次換到不同的短碼座位，選的動作很像。',
      '但是 HJ 推 8bb 比棄牌多賺約 0.942bb，UTG+1 推 14bb 卻只多約 0.036bb。對 UTG+1 來說，後面有六家，而且除了 HJ 和小盲之外，其他人都夠跟滿。'
    ],chart:chart('UTG 有 32bb，AJo 從前位換到後位的全下比例',()=>
      jack(againstFirst[1]),'有 29bb 的 LJ 和 23bb 的 BTN 都沒有推，17bb 的 CO 則約三分之一會推。','jam')},
    {title:'8bb 坐在 UTG+1，另一端的 BTN 又出現 14bb',paragraphs:[
      '回到開頭。17bb 的 UTG 開到 2bb。你從 UTG+1 換去 29bb 的 LJ 和 26bb 的 HJ，AJo 都不再推。等到你坐在 BTN，手上只有 14bb，原解又有約九成全下。',
      '把 UTG 有 32bb、UTG+1 有 14bb 的情況拿來比較。UTG+1 和這桌的 BTN 一樣，拿 AJo 都很常推。這桌 BTN 推比棄牌多賺約 0.543bb。既少了身後四個尚未表態的座位，開池者和盲位籌碼也不同。'
    ],chart:chart('UTG 有 17bb，AJo 哪個位置最常直接推？',()=>
      jack(againstFirst[2]),'8bb 的 UTG+1 每次都推。CO 有 32bb，拿 AJo 近九成九平跟，只有約 1% 推到 23bb。','jam')},
    {title:'全下頻率低，就代表全下的 EV 低於棄牌嗎？',paragraphs:[
      '回頭看 UTG 有 24bb 那桌。LJ 有 16bb，拿 AJo 約四分之一直接推。推和平跟都跟棄牌幾乎打平，EV 差不到 0.001bb。',
      'UTG+1 有 27bb，直接推卻比棄牌少賺約 0.447bb。這一次只因為自己拿到 AJo 就推，代價大得多。'
    ],chart:chart('24bb 的 UTG 開到 2bb，五家拿 AJo 推比棄牌多賺多少？',()=>
      seats(againstFirst[0],id=>gap(id,'AJo',jam(id),'F')),
      '座位旁是該玩家的起手籌碼。UTG+1 和 BTN 蓋過剩下的對手，最多分別推到 26 和 24bb。','jam','bb')}
  ],
  transfer:'回到開頭，你推 8bb，身後六家都棄牌，UTG 跟。兩人各打進 8bb，你要分到多少才回本？',
  resolution:'你拿 8bb 爭 18.5bb，需要約 43.24%。UTG 已經開到 2bb，只補 6bb 就能爭同一筆底池，所以只需要約 32.43%。原解的全下 EV 還包含他棄牌或其他人跟進的結果。',
  rule:'比較兩手高牌時，先說清楚你在數哪些強牌，再想對手開池範圍裡還有哪些你能壓住的踢腳。跟注門檻則要站回正在做決定的位置算。'
};

const two=[8003,8012].map(t=>sides.slice(1).map(s=>'ft-'+t+'-UTG+1-'+s+'-R2'));
const leaders=two.map(ids=>nodes[ids[0]].parent);
const low=['A5s','A9s'];
const twoHands=read=>leaders.flatMap(id=>low.map(h=>[nodes[id].depth+'bb '+h,read(id,h)]));
const end=(ids,read)=>ids.slice(2).flatMap(id=>low.map(h=>[nodes[id].actor+' '+h,read(id,h)]));
const latePush=ids=>end(ids,(id,h)=>rate(id,jam(id),h));

export const lowAce={
  id:'moved-field-low-ace',title:'CO 有 17bb，A5s 約八成半推，A9s 怎麼一次也不推？',
  focus:'A5s',holding:'Ac5c',tags:[...tags,'A5s','A9s','17bb'],
  nodeIds:[two[0][2],...two.flat().filter(id=>id!==two[0][2]),...leaders],
  focusByNode:Object.fromEntries(leaders.map(id=>[id,'88'])),
  intro:'UTG 棄牌，UTG+1 有 14bb，開到 2bb。LJ、HJ 棄牌。你在 CO 拿 A☘️5☘️，有 17bb。後面 BTN 有 23bb，小盲 11bb，大盲 26bb。',
  question:'不管你拿 A☘️5☘️ 還是 A☘️9☘️，對手都少了三組 AA。你會把哪一手拿來推？',
  feedback:'你若想拿較強的 A9s 推，先別忘了比較平跟能賺多少。這一桌 CO 和 BTN 都拿較小的 A 推得更多。把 UTG+1 換到 27bb 的另一桌，答案又不太一樣。',
  sections:[
    {title:'先從 CO 走到 BTN，兩次都是小踢腳先推',paragraphs:[
      '原解裡，你在 CO 拿 A5s 約 85% 推 17bb。A9s 卻有 99.93% 平跟，極少數加到 4.5bb。輪到 BTN 做決定時，CO 已經棄牌，A5s 仍約七成推，A9s 一律平跟。',
      '如果只剩 UTG+1 一家跟，兩個位置都只能和他打 14bb。你推 17bb 或 BTN 推 23bb，超過 14bb 的部分只有在後面也有人跟時才要拿出來。'
    ],chart:chart('UTG+1 有 14bb，CO 和 BTN 拿兩種同花 A 各推多少？',()=>
      latePush(two[0]),'UTG+1 這次只開到 2bb。這兩手的取捨是你要不要主動加注到全下。','jam')},
    {title:'這張 A 到底擋了幾組大牌？',paragraphs:[
      '拿 A☘️，AA 從六組變三組，AK 和 AQ 從各十六組變各十二組。如果 UTG+1 全部用 2bb 開池，剩下合計二十七組。',
      '這位 14bb 的 UTG+1 還會直接推一部分手牌，光 AKo 就有 54.2% 直接推。只留你真的看到的 2bb，三種強牌剩約十三組。換一張同樣平均 20bb、UTG+1 有 27bb 的桌子，才真的接近二十七組。',
      '你手上的 5 和 9 都擋不到 AA、AK、AQ，兩手牌在同一桌擋到這些強牌的效果完全一樣。'
    ],chart:chart('扣掉同花 A，UTG+1 開到 2bb 的 AA、AK 和 AQ 剩幾組？',()=>
      twoHands((id,h)=>round(combinations(id,'R2',['AA','AKs','AKo','AQs','AQo'],h),2)),
      '每兩列固定一位 UTG+1。第一桌只看 11.49% 開到 2bb 的部分，不計另外約 6.10% 直接推的牌。',null,' 組')},
    {title:'把沒擋到的大牌和其他開池手牌一起算',paragraphs:[
      '既然擋到的幾種強牌一樣，是不是 A5s 攤牌能力比你想像中好？兩位 UTG+1 的開池範圍分別算一次，A9s 兩次都比較好。',
      '注意這是面對 2bb 開池、先不計旁人棄牌資訊的單挑權益。你推完若被跟，還得把 UTG+1 不願意跟的牌拿掉，並且考慮後面的人。'
    ],chart:chart('直接對開池牌發到河牌，兩種同花 A 各能分到多少？',()=>
      twoHands((id,h)=>percent(versus(id,h,'R2').eq)),
      '第一桌 A9s 多 4% 以上，第二桌多 3.5% 左右。這個優勢也可能發生在平跟以後。')},
    {title:'只對 AKo，小踢腳反而多了一種順子',paragraphs:[
      '把對手固定為 A♠️K🔷。要是五張公共牌是 2❤️3🔷4♠️J☘️Q🔷，你拿 A☘️5☘️ 就有五高順，A☘️9☘️ 卻輸踢腳。只對 AKo 打到河牌，A5s 確實比 A9s 多一點權益。',
      '但 UTG+1 也開 A7s。翻出 A❤️8🔷3♠️，對方拿 A♠️7♠️，你的 9 踢腳能贏，5 卻輸。再看 99，兩手的踢腳都不夠大。不是每一次有人願意打光，5 和 9 都扮演同樣的角色。'
    ],chart:chart('固定第一桌，兩手同花 A 單挑 UTG+1 的 AKo、A7s 或 99',()=>
      ['AKo','A7s','99'].flatMap(v=>low.map(h=>[h+' 對 '+v,among(leaders[0],h,v)])),
      '按對手手牌分開看，A9s 對 A7s 的優勢最明顯。單看 AKo，反而會把兩種 A 的順序看反。')},
    {title:'這次是平跟 A9s 賺，還是直接推 A9s 會虧？',paragraphs:[
      '在 CO 拿 A5s 推，比棄牌多 0.037bb，平跟多約 0.035bb。頻率雖然明顯偏向推，兩者 EV 只差約 0.002bb，可能有收斂誤差。',
      'A9s 平跟約賺 0.034bb，跟 A5s 其實差不多。這兩手真正拉開差距的是直接推，A9s 推比棄牌少約 0.032bb。在 BTN 拿 A9s 平跟的好處才明顯放大，平跟比推多賺將近 0.2bb。'
    ],chart:chart('第一桌的 CO 和 BTN，兩手牌平跟或推相對棄牌的 EV',()=>
      two[0].slice(2).flatMap(id=>low.flatMap(h=>[['C','跟'],[jam(id),'推']].map(([c,s])=>[nodes[id].actor+' '+h+' '+s,gap(id,h,c,'F')]))),
      '分開看兩個位置。CO 平跟兩手都賺約 0.035bb，BTN 平跟 A9s 約賺 0.154bb。',['call','jam','call','jam','call','jam','call','jam'],'bb')},
    {title:'讓 8bb 的 HJ 試一次，這次誰推？',paragraphs:[
      '第一桌再往前一位，HJ 只有 8bb。面對 UTG+1 開到 2bb，A9s 每次都推，A5s 每次都棄。兩手都不平跟，理由一個是值得推，另一個是打下去會虧。',
      '第二桌 UTG+1 有 27bb，LJ 和 HJ 分別有 16、14bb。這次 HJ 拿 A9s 仍有約 87% 推，而 A5s 約 96% 棄。剛才 CO 那組小 A 反而更常推的結論，放到 HJ 兩次都不適用。'
    ],chart:chart('兩位 UTG+1 開到 2bb，LJ 和 HJ 哪些牌只跟？',()=>
      two.flatMap(ids=>ids.slice(0,2).flatMap(id=>low.map(h=>[nodes[id].actor+' '+nodes[id].depth+' '+h,rate(id,'C',h)]))),
      '座位旁是自己的起手籌碼，單位 bb。第一桌 HJ 兩手都不平跟，拿 A5s 每次棄牌，拿 A9s 每次推。','call')},
    {title:'同樣等到 CO、BTN，這次兩手都很少推',paragraphs:[
      '完成第二桌最後兩個位置。CO 有 22bb、BTN 有 26bb，兩盲是 13、18bb。開池的 UTG+1 有 27bb，這次他有辦法跟滿你全部籌碼。',
      'CO 拿 A5s 直接推只剩約 2.5%，A9s 仍然不推。BTN 拿 A5s 也幾乎不推。要說這桌根本不能推 A5s 卻太快了，CO 推比棄牌還多約 0.036bb，只是平跟多約 0.041bb。'
    ],chart:chart('開池者有 27bb，CO 和 BTN 拿同花小 A 的全下頻率',()=>
      latePush(two[1]),'第二桌的 A9s 在 CO 約有三成加到 5bb，到了 BTN 每次平跟。兩家雖然都沒推 A9s，加到 5bb 的頻率卻不同。','jam')}
  ],
  transfer:'第一桌你在 HJ 只有 8bb，UTG+1 開到 2bb。想跟 CO 一樣用 A5s 推，這次和 A9s 比會差多少？',
  resolution:'A5s 推比棄牌少約 0.271bb，A9s 推多約 0.269bb。差了約 0.54bb。前面的開池者沒變，自己的籌碼和身後能跟的人都變了。',
  rule:'先判斷高踢腳的優勢出現在平跟還是全下，再看對手會不會拿一部分強牌直接全下。兩張牌都擋到 A，仍可能選完全不同的動作。'
};
