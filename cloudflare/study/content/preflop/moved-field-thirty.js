import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const seats=['UTG','UTG+1','LJ','HJ'];
const facing=(table,seat)=>seats.map(p=>'ft-'+table+'-'+p+'-'+seat+'-R2');
const byOpener=(ids,read)=>ids.map((id,i)=>[seats[i],read(id,nodes[id].parent)]);
const parents=ids=>ids.map(id=>nodes[id].parent);
const headsUp=(id,h,v)=>percent(versus(id,h,'R2').kept.find(a=>a.name===v).eq);
const first=facing(8014,'CO'),second=facing(8129,'CO');
const tags=['非對稱碼量','Chip EV','30bb','CO','BTN'];

export const trap={
  id:'moved-field-trap',title:'CO 只剩 15bb，UTG 開池，為什麼 AA 平跟而 KK 直接推？',
  focus:'AA',holding:'AsAc',tags:[...tags,'15bb','75bb','AA','KK','慢打'],
  nodeIds:[...first,...second,...parents(first)],
  focusByNode:{[nodes[first[0]].parent]:'AQo'},
  intro:'8 人桌，平均 30bb，只算籌碼 EV。UTG 有 23bb，開到 2bb，中間都棄牌。你在 CO 拿 A♠️A☘️，剩 15bb。後面 BTN 20bb、小盲 26bb、大盲 17bb。',
  question:'三個人都能讓你打光。直接推可以向 UTG 拿價值，跟注又有機會等到後面加注。你會把 AA 和 KK 放在一起打嗎？',
  feedback:'原解拿 AA 超過 99% 只跟，拿 KK 卻超過 99% 直接推。先把這一桌的開池者輪流換過一次，看看這個差別能維持多久。',
  sections:[
    {title:'你坐著不動，改讓前面四家輪流開 2bb',paragraphs:[
      '第一桌你固定有 15bb，身後三家的籌碼不變。前面四家依序有 23、29、75 和 35bb。一次只讓一家開池，其餘人都棄到你。每一手你都能跟 2bb、加到 4bb，或推 15bb。',
      'UTG 開池，你的 AA 幾乎都跟。改成 UTG+1 和 LJ 開，還有一半左右選跟。等到 HJ 開池，平跟突然只剩約 5%。',
      'KK 就簡單得多。四個位置開到 2bb，它都至少有 99.8% 推。你若想知道慢打值不值得，從兩手分得最開的那一桌看。'
    ],chart:chart('CO 拿 AA，面對哪一家的 2bb 最常平跟？',()=>
      byOpener(first,id=>rate(id,'C','AA')),
      '身後還有 BTN 和兩盲能加注。這裡只換前面誰開池，CO 一直拿 15bb。','call')},
    {title:'明明是 KK 比較弱，怎麼錯在沒有推？',paragraphs:[
      '回到 UTG 開池。AA 平跟比推多約 0.059bb。拿 KK 卻是推多約 0.132bb。把兩手一起平跟，比一起推損失更多。',
      '還有一個選項是加到 4bb。AA 加到 4bb 只比平跟少約 0.001bb，雖然原解很少用，不能說平跟有明顯優勢。KK 選 4bb 和跟注一樣，都賺得比全下少。'
    ],chart:chart('UTG 開到 2bb，CO 跟或推比棄牌多賺多少？',()=>
      ['AA','KK'].flatMap(h=>[[h+' 跟',gap(first[0],h,'C','F')],[h+' 推',gap(first[0],h,'RAI','F')]]),
      '各自和同一手的另一個選項比較。AA 推也能賺 8.84bb，問題是有沒有賺更多的方法。',['call','jam','call','jam'],'bb')},
    {title:'兩手分開打，先看一張 A 落在誰手上',paragraphs:[
      '假設 UTG 拿 AQo。你有 A♠️A☘️，另外兩張 A 各能配三張不同花色的 Q，剩六組 AQo。你換成 K♠️K☘️，十二組全在。',
      '就算真的碰到 AQo，兩手擔心的事情也不一樣。例如對手拿 A❤️Q🔷，翻出 A🔷8☘️3♠️。你的 AA 成了暗三條，KK 卻已落後。只算兩家攤牌，AQo 對 AA 約有 7%，對 KK 約有 28%。',
      '換成 JTs，AA 和 KK 能分到的比例倒很接近。慢打會留下哪些牌，遠比籠統地說多讓人看一張牌很危險更值得想。這兩種對手牌都能從 UTG 開到 2bb，還沒假設他會怎麼回應你的推。'
    ],chart:chart('UTG 固定一種開池手牌，CO 拿 AA 或 KK 的單挑權益',()=>
      ['AQo','JTs'].flatMap(v=>['AA','KK'].map(h=>[h+' 對 '+v,headsUp(nodes[first[0]].parent,h,v)])),
      '每列都抽合法的底牌花色和五張公共牌，沒有指定哪一張 A 會出現在翻牌。')},
    {title:'輪到 HJ 開池，慢打真的差很多嗎？',paragraphs:[
      'UTG 約 17% 開到 2bb，HJ 約 25%。你推到 15bb，後面全棄，不管是這兩家裡的哪一家，都要再補 13bb 爭 32.5bb 的底池。',
      '你拿 AA，對 HJ 只跟看似很少見。可是拿推減跟，差距只在 0.002bb 左右。換成 UTG+1 或 LJ，方向相反，也只差不到 0.002bb。這些細微差距可能受收斂誤差影響。',
      '實戰想調整，先看平跟後身後三家會不會積極加注，再看開池者肯不肯跟 15bb。不用把這四個百分比當成四條不能改的規則。'
    ],chart:chart('第一桌 CO 有 15bb，拿 AA 推比平跟多賺多少？',()=>
      byOpener(first,id=>gap(id,'AA','RAI','C')),
      '正數代表推較賺。UTG+1 和 HJ 兩列平跟率差了五十多個百分點，推與跟的 EV 卻都只差千分之幾個大盲。',null,'bb')},
    {title:'現在把 CO 的籌碼換成 75bb',paragraphs:[
      '第二桌兩盲仍是 26bb 和 17bb。前面依序換成 15、35、29、20bb，BTN 也從 20bb 換成 23bb。你的 75bb 是全桌最多。',
      '如果 HJ 開 2bb，你們兩個人最多打 20bb。可是小盲還沒行動，他有 26bb。這時你最多加到 26bb。換成 UTG+1 開池，他自己就有 35bb，你才有機會打得更大。'
    ],chart:chart('第二桌 CO 有 75bb，遇到四家分別開池時最多能加到多少？',()=>
      byOpener(second,id=>Number(nodes[id].actions.find(a=>a.jam).code.slice(1))),
      '各列都先把已棄牌的籌碼移開，再看還能跟你打光的最大對手。','jam','bb')},
    {title:'75bb 就比較常平跟 AA 嗎？',paragraphs:[
      '對 UTG 開池，兩桌都很常跟。但第二桌遇到 UTG+1 或 LJ 開池，你的 AA 幾乎不跟了。這兩種情況也沒有直接推。你會分別加到 6bb 和 5.5bb。',
      '遇到 HJ，原本 15bb 很少跟，換成 75bb 反而超過九成跟。這次跟注和加到 5.5bb 仍只差約 0.001bb。要是只看平跟的變化，就會漏掉兩個桌況裡不同的另一個選項。'
    ],chart:chart('還是 CO 拿 AA，這次有 75bb，面對誰會平跟？',()=>
      byOpener(second,id=>rate(id,'C','AA')),
      '兩盲籌碼固定。開池者、BTN 與 CO 的後手都有變，這裡可以比較整桌打法，無法只歸因於 CO 變深。','call')},
    {title:'加到 6bb 到底留下多少？',paragraphs:[
      '拿 UTG+1 開池這手來算。他有 35bb，你加到 6bb，其他人都棄，他跟了。底池 14.5bb，他還有 29bb，翻後你有位置。就算他把剩下的都放進來，你也還能跟。',
      '原解加到 6bb 比平跟多約 0.095bb。若直接推到 35bb，比加到 6bb 少賺約 2.17bb。這手牌要特別分清楚兩種加注的收益。'
    ],chart:chart('UTG+1 開到 2bb，CO 拿 AA 三個動作相對棄牌的 EV',()=>
      [['跟 2bb','C'],['加到 6bb','R6'],['加到 35bb','R35']].map(([label,c])=>[label,gap(second[1],'AA',c,'F')]),
      '原解包含其他家後續的選擇。14.5bb 是假設只有 UTG+1 跟到 6bb 的翻牌底池。',['call','raise','jam'],'bb')}
  ],
  transfer:'第二桌改成 UTG 15bb 開池。你有 75bb，推到 26bb，只有 UTG 跟。假設你輸掉這一手，還剩多少？',
  resolution:'剩 60bb。多推的 11bb 退回來。UTG 能贏你的上限是 15bb，小盲的 26bb 是決定你可以推到多大的原因。',
  rule:'大對子很少平跟時，接著問少掉的部分去了哪個加注尺寸。把每個尺寸的 EV 都列出來，才能看出最需要避免的錯誤。'
};

const twenty=facing(8014,'BTN'),twentyThree=facing(8129,'BTN');
const lj=twenty[2];
const smallAces=['ATo','A9o','A8o'];
const allInOrCall=(id,hands)=>hands.flatMap(h=>[
  [h+' 跟',gap(id,h,'C','F')],[h+' 推',gap(id,h,'RAI','F')]
]);

export const jackKicker={
  id:'moved-field-jack-kicker',title:'BTN 拿 AJo 常推，換成 AJs 怎麼反而跟注？',
  focus:'AJo',holding:'AdJs',tags:[...tags,'20bb','23bb','LJ','UTG','UTG+1','HJ','AJo','AJs','3bet'],
  nodeIds:[lj,twenty[0],twenty[1],twenty[3],...twentyThree,...parents(twenty),...parents(twentyThree)],
  focusByNode:{[nodes[lj].parent]:'A8o'},
  intro:'LJ 有 75bb，開到 2bb，HJ 和 CO 棄牌。你在 BTN 有 20bb，拿 A🔷J♠️。小盲 26bb、大盲 17bb。只看籌碼 EV，你會平跟、加到 4.5bb，還是直接推？',
  question:'這手 AJo 約有三分之二直接推。如果改成同花的 A♠️J♠️，還是適合這樣打嗎？',
  feedback:'換成 AJs，平跟直接超過 99%。如果你猜它推了很容易被更好的牌跟，先拿兩手的全下 EV 比一比。',
  sections:[
    {title:'先看原解到底少推了多少',paragraphs:[
      '只換一張 A 的花色，兩家盲注都還沒決定。拿 AJo，每三次大約有兩次推、一次跟。拿 AJs，偶爾會加到 4.5bb，其餘都跟。',
      '你不管拿哪一手，都有一張 A 和一張 J。對手的 AA 剩三組，JJ 也是三組，AK 和 AQ 各剩十二組。兩手 AJ 的打法差這麼多，單靠擋了幾組大牌很難解釋。'
    ],chart:chart('LJ 開到 2bb，BTN 有 20bb，拿兩種 AJ 怎麼分配？',()=>
      ['AJo','AJs'].flatMap(h=>[['跟','C'],['加到 4.5','R4.5'],['推','RAI']].map(([label,c])=>[h+' '+label,rate(lj,c,h)])),
      '先比最後一列全下的比例，再看看跟注和加到 4.5bb 各分走多少。',['call','raise','jam','call','raise','jam'])},
    {title:'AJs 的推牌其實賺得更多',paragraphs:[
      'AJo 推比棄牌多賺約 0.792bb，AJs 推能多賺 1.404bb。你拿同花，推的收益增加約 0.61bb。',
      '再算平跟。AJo 約 0.792bb，AJs 約 1.449bb。換同花以後，跟注多賺約 0.66bb。原來平跟和推幾乎一樣好的 AJo，到 AJs 就變成平跟多賺約 0.045bb。',
      '例如翻牌 K♠️8♠️3❤️，A♠️J♠️ 有九張黑桃可以補同花。你拿 A🔷J♠️ 得連來兩張黑桃才有同花，還得擔心別人拿 A♠️。兩手在翻後可以繼續打的牌面不同。這是其中一個例子，不能把全部 EV 差都算在這種翻牌上。'
    ],chart:chart('同一桌，兩種 AJ 跟或推比棄牌多賺多少？',()=>
      allInOrCall(lj,['AJo','AJs']),
      'AJo 推與跟只差不到 0.001bb，可能受收斂誤差影響。與其記住三分之二，不如記住兩個動作非常接近。',['call','jam','call','jam'],'bb')},
    {title:'讓開池者從 UTG 換到 HJ',paragraphs:[
      '你還是 20bb，這次只拿 AJo。UTG 有 23bb，開到 2bb 以後棄到你，你幾乎每次都跟。換 UTG+1 有 29bb，約三分之一推。再來是剛才的 LJ，最後換 HJ 的 35bb 開池，原解全部推。',
      '四個人開池的比例從約 17% 慢慢增加到 25%。有個價格卻完全不動。你推 20bb、兩盲都棄，每位開池者都要再補 18bb，打 42.5bb 的底池，需要分到約 42.35%。'
    ],chart:chart('第一桌 BTN 拿 AJo 推 20bb 的頻率',()=>
      byOpener(twenty,id=>rate(id,'RAI','AJo')),
      '四人都比 BTN 深。非盲位各自只開到 2bb，平跟以後能跟 BTN 打的有效籌碼也一樣。','jam')},
    {title:'四個人開池，各有幾組踢腳比你小的 Ax？',paragraphs:[
      '拿 A🔷J♠️，先挑最接近的三種不同花 Ax 來數。三張 A 各能配三張不同花的 T，ATo 有九組。A9o 和 A8o 也各九組。',
      'UTG 會拿 ATo 開到 2bb，A9o 和 A8o 都不開。UTG+1 有約六成 A9o 開池。LJ 的 A9o 全開，還開了一小部分 A8o。輪到 HJ，這 27 組都開了。',
      '能讓你擔心踢腳的 AK 和 AQ 呢？四個位置這兩種大 A 幾乎都開，合計大約 24 組。開池範圍增加的這段，至少有一些是你會希望他放進來的牌。'
    ],chart:chart('BTN 拿 AJo，開到 2bb 的牌裡有幾組 ATo、A9o、A8o？',()=>
      byOpener(twenty,(id,p)=>round(combinations(p,'R2',smallAces,'AJo'),2)),
      '只算開池那一步，不等於有這麼多組會跟你的 20bb。',null,' 組')},
    {title:'如果有些小 A 跟到底呢？',paragraphs:[
      '假設 LJ 是 A❤️T☘️，翻牌有一張 A，兩家都有可能願意繼續打。你拿 AJo 單挑 ATo，直接攤牌約有 73% 的底池權益。換成 AJs，約 74%。',
      '若碰到的是 AQo，兩手都落後，同花多出來的機會就明顯一點。這也是為什麼要分清楚對方肯拿哪些 Ax 開池，以及哪些 Ax 願意繼續打。前者能從剛才的圖看，後者不能從開池率直接推算。'
    ],chart:chart('只對 LJ 一種開池手牌，兩種 AJ 攤牌各能分到多少？',()=>
      ['AQo','ATo'].flatMap(v=>['AJo','AJs'].map(h=>[h+' 對 '+v,headsUp(nodes[lj].parent,h,v)])),
      '這裡各自平均合法的花色和公共牌。兩盲的手牌以及後續跟注的選擇都先略過。')},
    {title:'換一桌就沒有一路往上了',paragraphs:[
      '仍是平均 30bb 的八人桌，兩盲依舊 26bb 和 17bb。現在你在 BTN 有 23bb。前四家依序是 15、35、29、20bb，CO 75bb 已棄牌。',
      '第一位 UTG 只剩 15bb。他開到 2bb，你拿 AJo 約 94% 推。往後移一個位置，UTG+1 有 35bb，明明開池比例更高，你的 AJo 卻每次都跟。',
      '兩盲棄牌後，UTG 最多只能補 13bb 爭 32.5bb。UTG+1 要補 21bb 爭 48.5bb。剛才四家都能跟滿你全下的條件已經不在了。'
    ],chart:chart('第二桌 BTN 有 23bb，遇到四個位置開 2bb，AJo 各有多常推？',()=>
      byOpener(twentyThree,id=>rate(id,'RAI','AJo')),
      '第二桌的四位開池者裡，只有 UTG+1 和 LJ 能跟滿 BTN 的 23bb。兩盲還沒決定時，別漏掉後面有 26bb 的小盲。','jam')},
    {title:'真要選一個最不該推的位置',paragraphs:[
      '對 15bb 的 UTG，推比跟多賺約 0.003bb。看到超過九成推，別急著把平跟列成大錯。再看 UTG+1，推比跟少賺約 0.20bb，這個差距值得特別留意。',
      '換成 LJ，推比跟只少約 0.001bb。輪到 HJ 開到 2bb，推才又贏過平跟約 0.064bb。同一張桌上，BTN 對 UTG 和 HJ 都很常推回去，平跟的代價卻不同。'
    ],chart:chart('第二桌 AJo 改拿去推 23bb，和直接平跟差多少 EV？',()=>
      byOpener(twentyThree,id=>gap(id,'AJo','RAI','C')),
      '負值是平跟更好。UTG+1 那一列即使全下能賺，平跟仍能賺更多。',null,'bb')}
  ],
  transfer:'第一桌換 HJ 35bb 開到 2bb。你在 BTN 拿 AJs，還像對 LJ 時那樣幾乎每次都平跟嗎？',
  resolution:'這次 AJs 有約 84% 推，原解推 20bb 比跟注多約 0.034bb。你拿同一手牌、手上也一樣有 20bb，仍要回頭看 HJ 多開的那些牌。',
  rule:'同花和不同花的打法分開時，先比推牌多賺多少，再比平跟多賺多少。換開池位置後，重新確認對手能跟到的價格。'
};

const small='ft-8014-CO-BTN-R2',shove='ft-8014-CO-BTN-RAI',big='ft-8129-CO-BTN-R2';
const open=nodes[small].parent,wide=nodes[big].parent;
const suited=['JTs','T9s','98s'];

export const tenNine={
  id:'moved-field-ten-nine',title:'你在 BTN，JTs 推、T9s 跟、98s 棄，真的差一點就換打法？',
  focus:'T9s',holding:'Th9h',tags:[...tags,'15bb','20bb','JTs','T9s','98s','同花連張'],
  nodeIds:[small,shove,big,open,wide],focusByNode:{[open]:'T9s',[wide]:'T9s'},
  intro:'前面都棄到 CO。他有 15bb，開到 2bb。你在 BTN 拿 T❤️9❤️，有 20bb。兩盲各有 26bb 和 17bb。這一桌只算籌碼 EV。',
  question:'三手相鄰的同花連張，原解剛好用三個不同動作。假如只想先記一件事，哪一手選錯動作的代價最大？',
  feedback:'要看選錯的是哪個動作。98s 從棄牌改成跟注，少賺不到 0.01bb。要是拿它推，卻會比棄牌少約 0.42bb。先回去看 CO 是怎麼分配這三手牌的。',
  sections:[
    {title:'先辨認 CO 的兩種開池',paragraphs:[
      '輪到 CO，前面四家已棄牌。他整體約有三成會開池。裡面有相當一部分會直接推，只有約 18% 的起手牌開到 2bb。',
      'CO 推，你可以跟 15bb 或推到 20bb。CO 只開到 2bb，你還能平跟、加到 4.5bb，或推 20bb。雖然兩次都有全下這個選擇，後一次還能讓 CO 棄牌。'
    ],chart:chart('前面四人都棄牌，CO 的 15bb 有多常開到這兩個尺寸？',()=>
      [['開到 2bb',rate(open,'R2')],['推 15bb',rate(open,'RAI')]],
      '分母包括 CO 原本就打算棄掉的牌。兩個尺寸加起來才是約三成的開池。',['raise','jam'])},
    {title:'誰也拿 T9s，先後順序大不相同',paragraphs:[
      '回到 CO 自己的牌。AA 跟 KK 都只開到 2bb，JTs 和 T9s 卻全部推。看到 CO 開到 2bb，那兩手同花連張可以先拿掉。',
      '98s 呢？CO 又把它放回 2bb 裡。你拿 T❤️9❤️，四組 98s 去掉紅心還有三組。你若翻到一張 9，可能靠 T 贏他的 8。'
    ],chart:chart('換到 CO 的位置，各拿一次 AA 和三手同花連張',()=>
      ['AA',...suited].flatMap(h=>[[h+' 開 2bb',rate(open,'R2',h)],[h+' 推',rate(open,'RAI',h)]]),
      '這張圖只是比較 CO 自己的選擇。下一步才把 T❤️9❤️ 放回你的手上。',['raise','jam','raise','jam','raise','jam','raise','jam'])},
    {title:'如果每一種尺寸都讓你看到河牌',paragraphs:[
      '先看 T9s。對上 CO 開到 2bb 的整段範圍，單挑大約 39%。改成他推的牌，反而有 42% 多。剛才那六組 AA 和六組 KK 都沒直接推，88 以上也都留在 2bb。',
      '把自己換成 JTs，兩個數字都高一點。拿 98s，兩個數字都低一點。比較難的是，CO 推過來，這三手能跟嗎？'
    ],chart:chart('只對 CO 一家，BTN 三手同花連張對不同開池範圍的底池權益',()=>
      suited.flatMap(h=>[['開 2bb','R2'],['推 15bb','RAI']].map(([label,c])=>[h+' 對'+label,percent(versus(open,h,c).eq)])),
      '每兩列都先扣同一手 BTN 的牌。這裡先不算兩盲，也把開 2bb 後的下注全部略過。')},
    {title:'對全下的權益比較高，卻一手都不能跟',paragraphs:[
      'CO 推 15bb，假設只有你跟，最後底池 32.5bb。打平要 46.15%。就連 JTs 也只有 44.82%。先前看起來比較好打的那一批牌，現在得花 15bb 才能打。',
      '回到整桌，跟注和推到 20bb 都輸給棄牌。這時推到 20bb 最多只能增加兩盲的跟注成本。CO 已經打光，沒辦法透過加注讓他棄牌。'
    ],chart:chart('CO 直接推 15bb，BTN 跟注比棄牌多賺多少？',()=>
      suited.map(h=>[h,gap(shove,h,'C','F')]),
      '原解計入了兩盲的後續決定。三手的跟注 EV 都低於棄牌。','call','bb')},
    {title:'只有開到 2bb，才出現一手推、一手跟、一手棄',paragraphs:[
      '回到一開始的價格。JTs 推比跟多賺約 0.032bb。T9s 則是跟比推多約 0.115bb。最容易低估的是 98s，跟幾乎打平，推卻平均少賺約 0.42bb。',
      '你若推，小盲和大盲都棄，CO 只要再補 13bb 爭 32.5bb。舉一手能開到 2bb 的 AQo。對 JTs 和 T9s 單挑，它都還能分到將近六成。單看這手牌，解釋不了為什麼 JTs 推、T9s 卻不推。',
      '再找對手的 A9s。你拿 T9s，翻到 9 容易輸踢腳。你拿 JTs，還有兩張比 9 大的牌。要把這些牌分開來看，再加回對手有多常開池和後面的人怎麼回應。'
    ],chart:chart('CO 只開到 2bb，BTN 平跟或推 20bb 相對棄牌的 EV',()=>
      allInOrCall(small,suited),
      '這三手都很少加到 4.5bb。98s 的跟注比棄牌少約 0.008bb，和拿它全下的損失差很多。',['call','jam','call','jam','call','jam'],'bb')},
    {title:'換成 CO 有 75bb，還是要分開打嗎？',paragraphs:[
      '換到另一桌，仍是小盲 26bb、大盲 17bb。CO 有 75bb，BTN 現在有 23bb。CO 約 32% 開到 2bb，幾乎不直接推。看到他開到 2bb，原本拿去全下的 JTs、T9s 也都還在。',
      '這桌 JTs 仍推，T9s 仍然幾乎都跟。可是 T9s 推本身已經能賺約 0.053bb，只比跟注少 0.013bb 左右。若只看你手上這一格的跟注頻率，會錯過這個變化。'
    ],chart:chart('第二桌 BTN 拿 JTs 或 T9s，跟注或推 23bb 各比棄牌多多少？',()=>
      allInOrCall(big,suited.slice(0,2)),
      'CO 和 BTN 一起換了籌碼。現在 CO 不但有不同的開池範圍，還能跟滿你的 23bb。',['call','jam','call','jam'],'bb')}
  ],
  transfer:'如果第一桌 CO 自己拿 T9s 會直接推，輪到 BTN 拿 T9s，為什麼不能照著做？',
  resolution:'CO 先開池，有機會直接贏走前注和盲注。你已經看見他開到 2bb，他這批牌裡還有全部 AA 和 KK。這時拿 T9s 仍能平跟，推卻比棄牌少賺約 0.077bb。',
  rule:'先把先開池和回應開池分開。面對同一手全下，再確認還能讓誰棄牌，以及自己要花多少才能攤牌。'
};
