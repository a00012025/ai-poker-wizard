import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tables=[7949,7941,8051];
const openers=['UTG','UTG+1','LJ','HJ','CO'];
const spots=seat=>tables.map(t=>openers.slice(0,seat==='BTN'?5:4).map(p=>'ft-'+t+'-'+p+'-'+seat+'-R2'));
const co=spots('CO'),btn=spots('BTN');
const title=id=>nodes[nodes[id].parent].actor;
const jammed=['ft-7949-HJ-CO-RAI','ft-7949-HJ-BTN-RAI'];
const hj=nodes[jammed[0]].parent;
const small=['44','55','66'];
const tags=['非對稱碼量','Chip EV','30bb','40bb','HJ','CO','BTN','全下'];

export const smallFives={
  id:'moved-field-small-fives',title:'HJ 開到 2bb，55 常常要棄。怎麼推 15bb 反而每次都跟得起？',
  focus:'55',holding:'5c5d',tags:[...tags,'55','44','66'],
  nodeIds:[co[0][3],hj,...jammed,...co[0].slice(0,3),...co[1],...co[2]],
  intro:'前面三家棄牌，HJ 有 15bb，開到 2bb。你在 CO 拿 5☘️5🔷，有 30bb。後面 BTN、小盲、大盲分別還有 25、20、45bb。',
  question:'你拿 55 遇到更前面的人開到 2bb，幾乎都跟。現在是 HJ 開池，位置晚一些，怎麼反而要常常棄牌？',
  feedback:'這位 HJ 有兩種開池方式。看完 55 最想碰到的那幾手牌都去了哪裡，你可能會希望他乾脆推 15bb。',
  sections:[
    {title:'同樣只要跟 2bb，哪一次你最少平跟？',paragraphs:[
      '把牌倒回去，分別讓 UTG、UTG+1、LJ 和 HJ 開到 2bb，其他人都棄到你。前面三家各有 100、35、50bb。你拿 55 至少有九成四平跟，其他時候會加到 5.5bb。',
      '遇到 15bb 的 HJ，平跟突然剩 15.66%，其他都棄。這一跟在原解裡比棄牌少約 0.001bb，接近打平。真要避開的是直接推 30bb，比棄牌少了約 0.134bb。'
    ],chart:chart('CO 拿 55，誰開到 2bb 時你會平跟？',()=>
      co[0].map(id=>[title(id),rate(id,'C','55')]),
      '四次都是同一位 CO，後面三家也沒換。平跟後還可能有人再加注，看不看得到翻牌還沒確定。','call')},
    {title:'你最希望他拿 44，偏偏 44 很少只開 2bb',paragraphs:[
      '現在換去看 HJ。他有 19.65% 開到 2bb，另有 5.54% 直接推。單挑碰到他的 44，你的 55 約有 82% 權益，但 44 幾乎都在推的那邊。',
      '換成他的 88 或更大對子，就全部留在 2bb 那邊了。你不只和短碼少打幾輪，連對手的小對子和大對子也分別去了不同的地方。'
    ],chart:chart('輪到 HJ 率先入池，五手對子各有多常推 15bb？',()=>
      ['44','55','66','77','88'].map(h=>[h,rate(hj,'RAI',h)]),
      '這五手沒有棄牌，沒推的部分都開到 2bb。66 比 77 更少推，不能把點數排好就一路往下猜。','jam')},
    {title:'先讓你只和 HJ 打，兩種開池差多少？',paragraphs:[
      '把後面三家暫時拿掉，扣掉你手裡的牌，分開算對 HJ 兩段範圍的攤牌權益。兩邊都假設直接發到河牌，不計前面三家棄牌透露的資訊。',
      '55 對 2bb 的牌只分到約 47%，對全下的牌卻有約 55%。假如他推，你跟，其他人都棄牌，你用 15bb 爭 32.5bb，門檻約 46.15%。連 44 都超過這個數字。'
    ],chart:chart('只跟 HJ 單挑，三手對子各能分到多少？',()=>
      small.flatMap(h=>['R2','RAI'].map(c=>[h+(c==='R2'?' 對 2bb':' 對推'),percent(versus(hj,h,c).eq)])),
      '單挑跟注全下的門檻只用在每一對的第二列。只開到 2bb 的情況還有後續下注。')},
    {title:'換成 44，你把對方最常推的小對子擋掉了',paragraphs:[
      '你拿 5☘️5🔷，對方六組 44 都在，加權後約 5.87 組會推。他的 55 只剩 5♠️5❤️，按全下頻率折算約 0.69 組。',
      '如果你拿的是 4☘️4🔷，這次 44 只剩一組，和你的翻前權益相同，壓住你的 55 卻六組都回來了。這是 44 和 55 對同一次全下、權益差五個多百分點的一個原因。'
    ],chart:chart('扣掉你的兩張牌，HJ 推 15bb 的牌裡有多少 44 和 55？',()=>
      ['44','55'].flatMap(h=>['44','55'].map(v=>['拿 '+h+' 對 '+v,round(combinations(hj,'RAI',[v],h),2)])),
      '換自己的口袋對，同時改變輸給你的組數和贏你的組數。這張圖只抽兩手出來，沒把其餘全下牌算進去。',null,' 組')},
    {title:'單挑權益超過 46.15%，為什麼 CO 拿 44 每次都棄？',paragraphs:[
      '你在 CO 跟注，BTN 和兩盲還沒說話。他們可以跟，也可以再推。只有身後三家都棄牌，你才單獨和 HJ 爭 32.5bb。',
      '把原解打開。CO 拿 44 跟注要少賺約 0.406bb。換到 BTN，前面 CO 已經棄牌，跟注只比棄牌少約 0.005bb。BTN 的 25bb 和 CO 的 30bb 也不一樣，這個差距不能全算在少一家身上。'
    ],chart:chart('HJ 推 15bb，CO 或 BTN 只跟不再推，各比棄牌多賺多少？',()=>
      small.flatMap(h=>jammed.map(id=>[h+' 在 '+nodes[id].actor,gap(id,h,'C','F')])),
      '兩個位置拿 55 都跟得很賺。換 44 後，BTN 會混合跟、再推和棄牌，CO 只剩棄牌。','call','bb')},
    {title:'55 不用棄，跟完要不要把後手也推進去？',paragraphs:[
      '你在 CO 幾乎都只跟 15bb，在 BTN 卻有超過一半會再推到 25bb。兩次都是跟和推的 EV 差不到 0.002bb，別把頻率差讀成一定要選對尺寸。',
      '假如兩盲都棄，BTN 多推的 10bb 會退回。要是小盲棄牌，大盲跟，HJ 只能爭主池，BTN 多押的 10bb 會和大盲另外組一個 20bb 的邊池。判斷要不要再推，得看這個動作對後面的人有什麼影響。'
    ],chart:chart('HJ 全下，55 只跟或再推的比例',()=>
      jammed.flatMap(id=>[['C','跟'],['RAI','再推']].map(([c,label])=>[nodes[id].actor+' '+label,rate(id,c,'55')])),
      '兩個位置都沒有棄牌。CO 再推時最多打到 30bb，BTN 則是 25bb。',['call','jam','call','jam'])},
    {title:'換一桌，還要躲著 HJ 的 2bb 嗎？',paragraphs:[
      '再看兩桌，BTN 和大盲仍有 25、45bb。你在 CO 先拿 100bb，對面四位開池者依序有 20、50、35、30bb。第二次你有 40bb，四位開池者有 15、20、50、35bb。',
      '兩位 HJ 開到 2bb，你都幾乎每次平跟。最值得多看一眼的換成最後一桌的 UTG。他有 15bb，55 只跟一半。這位 UTG 幾乎不直接推，不能再照搬剛才 HJ 把小對子拿去推的理由。'
    ],chart:chart('CO 換成 100bb 和 40bb，拿 55 跟 2bb 的比例',()=>
      co.slice(1).flat().map(id=>[nodes[id].stacks[4]+' 對 '+title(id),rate(id,'C','55')]),
      '最後一桌對 UTG 平跟，比棄牌少不到 0.001bb。相同的有效籌碼，可以有不同的開池組成。','call')}
  ],
  transfer:'回到 HJ 推 15bb，你在 BTN 推 25bb。CO、小盲都棄，大盲跟到底。主池和邊池各多大？',
  resolution:'三家各出 15bb，再加小盲 0.5bb 和大盲前注 1bb，主池 46.5bb。大盲的盲注已在他的 15bb 裡。另有你和大盲各 10bb，邊池 20bb。',
  rule:'拿小對子先查對手把哪些對子拿去推。算完單挑跟注的價格，還要數一遍你後面有幾家能再加注。'
};

const [first,second,third]=btn;
const eachOpen=ids=>ids.map(id=>[title(id),rate(id,'RAI','KJs')]);
const exampleOpens=[first[0],first[2],first[4],second[4],third[4]].map(id=>nodes[id].parent);
const lj=first[2];
export const jackOnButton={
  id:'moved-field-jack-on-button',title:'BTN 有 25bb，KJs 遇到 LJ 幾乎都推，遇到 CO 怎麼又想跟？',
  focus:'KJs',holding:'KhJh',tags:[...tags,'LJ','25bb','KJs','KQs'],
  nodeIds:[lj,...btn.flat().filter(id=>id!==lj),...exampleOpens],
  focusByNode:Object.fromEntries(exampleOpens.map(id=>[id,'KTo'])),
  intro:'UTG 和 UTG+1 棄牌，LJ 有 50bb，開到 2bb。HJ 和 CO 都棄牌。你坐 BTN 拿 K❤️J❤️，有 25bb，後面小盲 20bb、大盲 45bb。',
  question:'你打算直接推，兩盲和 LJ 都有可能棄牌。要是開池的是打更多牌的 CO，這一推應該更划算吧？',
  feedback:'沒錯，對 CO 推確實多賺一點。出乎意料的地方是，雖然推更賺，原解反而把一半以上的 KJs 改成平跟。還有另一個數字漲得更多。',
  sections:[
    {title:'先讓你手上這兩張紅心一路等到 CO',paragraphs:[
      '前面五家按順序有 100、35、50、15、30bb。每次讓其中一位開到 2bb，其他人都棄到 BTN。你拿 KJs，從 UTG 到 HJ，至少有八成會直接推。',
      '輪到 CO 開池，BTN 推的比例卻突然掉到 44.24%。他有 30bb，也能跟滿你的 25bb。兩家都只開到 2bb，單看跟到底的價格，CO 和 LJ 都要補 23bb 爭 52.5bb。'
    ],chart:chart('換五個人開到 2bb，BTN 拿 KJs 有多常推 25bb？',()=>
      eachOpen(first),'每列都先假設只有一家開池。HJ 是唯一少於 25bb 的開池者，兩盲仍然有機會加入。','jam')},
    {title:'先別急著把人打走，找一下他的 J 和 K',paragraphs:[
      '你拿 K❤️J❤️，碰到 KTo、K9o 和 JTo 都是踢腳領先。這三種不同花的牌各剩九組。UTG 開到 2bb 時找不到這三手，LJ 合計約十一組，CO 卻二十七組全開。',
      '想像 CO 拿 K🔷T♠️，翻出 K☘️8🔷3♠️。你們都中頂對。要是他願意拿這樣的牌跟翻牌和轉牌，你有機會靠 J 踢腳向他拿價值。翻前若一推就讓他棄牌，這幾次下注的機會也一起消失了。'
    ],chart:chart('扣掉 KJs，開池者還有多少 KTo、K9o 和 JTo？',()=>
      exampleOpens.slice(0,3).map(id=>[nodes[id].actor,round(combinations(id,'R2',['KTo','K9o','JTo'],'KJs'),2)]),
      '這三種牌只是一部分較弱的 Kx 和 Jx。按開池頻率加權，還沒假設對方會怎麼回應你的全下。',null,' 組')},
    {title:'真把他打掉，也是有好處的',paragraphs:[
      'KTo 留在底池裡，發到河牌平均還能分走約 26%。剛才那張 K☘️8🔷3♠️，再來一張 T☘️，你就從頂對領先變成輸給兩對。能讓他現在棄牌，至少省掉被反超的風險。',
      '另外，對方不只開比較弱的 K。換成 K🔷Q♠️，同一張翻牌就變成你輸踢腳。要是能讓 KQo 棄牌，拿走的好處更大。至於 CO 拿這些牌到底跟不跟全下，不能從開池比例猜。'
    ],chart:chart('只和 CO 的這四手單挑，KJs 有多少權益？',()=>
      ['KTo','K9o','JTo','KQo'].map(v=>['對 '+v,percent(versus(exampleOpens[2],'KJs','R2').kept.find(x=>x.name===v).eq)]),
      '這張圖算翻牌發出前的單挑權益。前三手你都佔優勢，最後一手才是你想避免被踢腳壓住的例子。')},
    {title:'推多賺了 0.061bb，平跟卻多了 0.125bb',paragraphs:[
      '把對手從 LJ 換成 CO，看原解每一次選擇的 EV。推從 0.689bb 增到 0.750bb，平跟從 0.624bb 增到 0.749bb。剛才提到的弱踢腳可以幫你理解平跟的價值，實際差額還包含兩盲和翻後的策略。',
      '這時才看得懂開頭的 44%。對 CO，跟和推的差距只剩約 0.001bb，可能落在收斂誤差裡。若以為既然能推，改加到 5bb 也差不多，光對 LJ 就會少賺約 0.274bb。'
    ],chart:chart('BTN 拿 KJs，平跟、加到 5bb 和全下各比棄牌多賺多少？',()=>
      [lj,first[4]].flatMap(id=>[['C','跟'],['R5','加到 5'],['RAI','推']].map(([c,s])=>['對 '+title(id)+' '+s,gap(id,'KJs',c,'F')])),
      '兩位開池者都跟得起 25bb。對 CO 改加到 5bb，也會比直接推少賺約 0.086bb。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'先不換人，只把 J❤️ 升成 Q❤️',paragraphs:[
      '還是面對 LJ。KJs 推比跟好，換 KQs 卻是平跟比推多賺約 0.09bb。兩種牌如果推，當然都是把兩盲和 LJ 一起算進去。',
      '回想剛才的 K🔷Q♠️。換成 K❤️Q❤️，對手再拿 KQo，已經不能靠踢腳壓住你。原本跟 KJs 幾乎勢均力敵的 KJo，現在還要擔心跟你一起中 K。'
    ],chart:chart('同一位 LJ 開到 2bb，兩種同花 Kx 跟或推的 EV',()=>
      ['KJs','KQs'].flatMap(h=>[[h+' 跟',gap(lj,h,'C','F')],[h+' 推',gap(lj,h,'RAI','F')]]),
      '只把踢腳升一級，兩種打法的 EV 都提高，平跟增加得更多。',['call','jam','call','jam'],'bb')},
    {title:'CO 有 100bb，會不會反而更想推？',paragraphs:[
      '換第二桌。你在 BTN 仍有 25bb，大盲 45bb，小盲改成 15bb。前面五個座位各有 20、50、35、30、100bb。這次深碼到了 CO，和你單挑最多也只能打 25bb。',
      '先猜 KJs 面對哪一家推得最少。圖上又是 CO。這桌對 CO 推比平跟多賺不到 0.0001bb，兩個動作幾乎分不出高下。'
    ],chart:chart('小盲有 15bb，BTN 拿 KJs 對哪位開池者最少推？',()=>
      eachOpen(second),'這桌的 LJ 只有 35bb，KJs 面對他依然全推。面對 UTG 除了跟和推，還有 6.84% 加到 5bb。','jam')},
    {title:'小盲只剩 10bb，哪些地方跟著動？',paragraphs:[
      '最後一桌平均 30bb，BTN 和大盲不變，小盲 10bb。前面五家有 15、20、50、35、40bb。這次面對 UTG 開池，KJs 有將近一半只跟。遇到 UTG+1、LJ 和 HJ 則幾乎都推。',
      'CO 還是那個讓你最常平跟的人。三桌的 KJs 對 CO 直接推，都落在 43% 到 45% 之間。幾個比例接近，可以拿來記這個例子，卻不代表小盲多少籌碼都不影響你的決定。'
    ],chart:chart('小盲有 10bb，BTN 拿 KJs 全下的頻率',()=>
      eachOpen(third),'這次 UTG 也只有 15bb。面對他的 2bb，KJs 推和跟的 EV 差不到 0.001bb。','jam')},
    {title:'最容易被誤用的數字，是推的時候有幾成勝算',paragraphs:[
      '假設只和開池者發到攤牌，先不計旁人的棄牌資訊。對第一桌 UTG，你的 KJs 權益只有約 45%。對三位 CO 卻都超過一半。',
      '你若真推了，願意跟到攤牌的是另外一段牌。像 KTo 和 KQo，光是其中一手棄掉的比例改變，留下來跟你的 Kx 就會不同。開池範圍適合拿來解釋你想留下哪些牌，算推的 EV 還要知道哪些人會棄、哪些人會跟。'
    ],chart:chart('KJs 對一位 UTG 和三位 CO 全部開到 2bb 的牌',()=>
      exampleOpens.filter((_,i)=>i!==1).map(id=>[nodes[id].actor+' '+nodes[id].depth+'bb',percent(versus(id,'KJs','R2').eq)]),
      '第一列是最早說話的 UTG，後三列依序是 30、100、40bb 的 CO。都還沒篩選跟注全下的牌。')}
  ],
  transfer:'第一桌你拿 KJs，CO 開到 2bb。只因為這手對他的開池範圍有 52.33% 權益，就認定推比平跟好很多，少看了什麼？',
  resolution:'少看了平跟能留下哪些弱踢腳，也沒查誰會跟到底。回到原解，平跟約賺 0.749bb，推約賺 0.750bb，幾乎沒有差別。',
  rule:'你坐 BTN，有位置留下對手用較弱踢腳開池的牌。看到直接推能賺，記得再問一句，平跟能賺多少？'
};
