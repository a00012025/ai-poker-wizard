import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tables=[7949,7941,8051];
const reply=(table,opener,seat)=>'ft-'+table+'-'+opener+'-'+seat+'-R2';
const jam=id=>nodes[id].actions.find(a=>a.jam).code;
const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const options=(id,h,label)=>[[label+' 跟',gap(id,h,'C','F')],
  [label+' 加到 '+raise(id).slice(1)+'bb',gap(id,h,raise(id),'F')],[label+' 推',gap(id,h,jam(id),'F')]];
const triple=['call','raise','jam','call','raise','jam'];
const seats=['UTG+1','LJ','HJ'];
const againstUTG=tables.map(t=>seats.map(s=>reply(t,'UTG',s)));
const early=againstUTG.map(ids=>nodes[ids[0]].parent);
const byUTG=read=>early.map((id,i)=>['UTG '+nodes[id].stacks[0]+'bb',read(id,againstUTG[i][1])]);
const tags=['非對稱碼量','Chip EV','30bb','40bb','UTG+1','LJ','HJ','3bet'];

export const eightSize={
  id:'moved-field-eight-size',title:'LJ 拿 88，對手越短，怎麼越常加到 6bb？',
  focus:'88',holding:'8s8c',tags:[...tags,'UTG','88','77'],
  nodeIds:[againstUTG[2][1],...againstUTG.flat().filter(id=>id!==againstUTG[2][1]),...early],
  focusByNode:Object.fromEntries(early.map(id=>[id,'55'])),
  intro:'UTG 有 15bb，開到 2bb。UTG+1 棄牌。你在 LJ 拿 8♠️8☘️，有 50bb。身後從 HJ 到大盲依序有 35、40、25、10、45bb。',
  question:'你加到 6bb，UTG 跟完只剩 9bb。乾脆直接推，讓他現在就決定要不要打光，會更好嗎？',
  feedback:'原解幾乎都加到 6bb。把 UTG 換成 100bb，LJ 還是有 50bb，這手卻變成大多平跟。先猜哪一桌的 88 對 UTG 開池範圍有比較高的權益。',
  sections:[
    {title:'先讓 88 坐在原位，換三個 UTG',paragraphs:[
      '把剛才的牌局放在圖的最後一列。第一桌 UTG 有 100bb，LJ 也跟你一樣有 50bb。中間那桌 UTG 有 20bb，LJ 有 35bb。每次都開到 2bb，UTG+1 都棄牌。',
      '兩頭都能加到 6bb，LJ 拿 88 用這個尺寸的頻率差了快 88%。中間那桌能加到 5.5bb，還是有八成多平跟。'
    ],chart:chart('LJ 拿 88，加到 6bb 或 5.5bb 的頻率',()=>
      byUTG((_,id)=>rate(id,raise(id),'88')),
      '三桌的 BTN 都有 25bb，大盲都有 45bb。前兩桌平均 40bb，第三桌平均 30bb，另有幾個位置的籌碼也不同。','raise')},
    {title:'最常加注那桌，88 反而只分到一半',paragraphs:[
      '先假設 UTG 只要開到 2bb，就和你的 88 單挑發到河牌。把他每手牌開到這個尺寸的比例算進去，扣掉你手裡兩張 8，先不考慮旁人的棄牌資訊。',
      'UTG 有 100bb 時，你約有 52.24% 權益。對 15bb 的 UTG，降到約 50.39%。所以這一次越常加注，並沒有伴隨更高的攤牌權益。'
    ],chart:chart('88 對 UTG 開到 2bb 的整段牌，平均能分到多少底池？',()=>
      byUTG(id=>percent(versus(id,'88','R2').eq)),
      '這裡連遇到 3bet 可能棄掉的牌也算進去。要算被跟注後的權益，得另外篩出願意跟注的牌。')},
    {title:'挑 55 出來看，就知道少了誰',paragraphs:[
      '三桌 UTG 拿 99 到 AA 的三十六組大對子幾乎都開到 2bb。你拿 88，這些牌一組也擋不到。倒是會被你壓住的 55，從六組減到幾乎沒有。',
      '你可能想問，15bb 是不是把這些 55 都拿去推了？這桌 UTG 所有牌合計，直接推的頻率才 0.0091%。就算把這一點點全算給 55，也補不回六組。'
    ],chart:chart('UTG 開到 2bb 的牌裡還有幾組 55？',()=>
      byUTG(id=>round(combinations(id,'R2',['55'],'88'),4)),
      '一組只開一半的時間，就按半組算。第三桌的 55 偶爾仍會開到 2bb，權重只有 0.0012 組。',null,' 組')},
    {title:'兩桌都是 LJ 加到 6bb，UTG 跟完，雙方最多還能各放多少？',paragraphs:[
      '假設其他人都棄牌，UTG 補 4bb。底池同樣是 14.5bb，對 100bb 的 UTG，LJ 還有 44bb 可以輸給他。換成 15bb 的 UTG，兩人最多再打 9bb。',
      '這就說明了 6bb 和直接推有多少差別。第一桌推滿 50bb，光是 UTG 就能跟到底。最後一桌你最多推到 45bb，只有大盲跟到底才可能輸到這麼多。',
      '看原解，兩桌選 6bb 或平跟都差不到 0.003bb，可能有收斂誤差。直接推才拉開差距。尤其對 100bb 那桌，推比棄牌還少了 1.27bb。',
      'UTG 只剩 15bb，LJ 加到 6bb 後遇到 UTG 推，這次再補 9bb 就能爭 32.5bb，約需 27.7% 勝率。原先 88 對 UTG 全部開池牌有約 50.4%，要判斷這次要不要跟，得重新拿 UTG 會推的那一部分來算。'
    ],chart:chart('LJ 同樣有 50bb，88 三種打法各比棄牌多賺多少？',()=>
      [...options(againstUTG[0][1],'88','對 100'),...options(againstUTG[2][1],'88','對 15')],
      '標籤的 100 和 15 是 UTG 的起手籌碼。這張圖回到原解，後面五家都有機會加入。',triple,'bb')},
    {title:'這個 6bb 的習慣，能直接帶到隔壁嗎？',paragraphs:[
      '重發同一手 88，讓你分別坐 UTG+1、LJ、HJ。每次在你之前，除了開池者都棄牌。第一桌你分別有 35、50、15bb，第二桌有 50、35、30bb，最後一桌有 20、50、35bb。',
      '看最後三列。UTG 15bb 開到 2bb，UTG+1 只約 18% 加到 4.5bb，LJ 幾乎都加到 6bb，HJ 約 62% 加到 5.5bb。坐更前面的 UTG+1 很少用小尺寸，難道都在跟注？'
    ],chart:chart('面對三位 UTG，88 有多常 3bet 但不全下？',()=>
      againstUTG.flatMap((ids,i)=>ids.map(id=>[nodes[early[i]].stacks[0]+'bb 對 '+nodes[id].actor,rate(id,raise(id),'88')])),
      '每三列固定一位 UTG。第一桌 HJ 幾乎不用較小的 3bet，因為拿 88 有 99.91% 直接推 15bb。','raise')},
    {title:'只差一個點數，推 20bb 的理由還夠嗎？',paragraphs:[
      '回到最後一桌。你坐 UTG+1，80% 以上拿 88 直接推。把 88 換成 77，原解一次也不推。這手在另外兩家也沒有全下。',
      '先想一手具體的牌。你拿 88，UTG 只剩 8❤️8🔷 這一組 88，兩手翻前權益相同。你拿 77，他有六組 88 全都領先。再查 UTG+1 的 EV，推 20bb 從比棄牌多約 0.304bb，降到比棄牌少約 0.007bb。'
    ],chart:chart('UTG 15bb 開池，88 和 77 在三個位置各推多少？',()=>
      ['88','77'].flatMap(h=>againstUTG[2].map(id=>[nodes[id].actor+' '+h,rate(id,jam(id),h)])),
      '這三家全下分別是 20、45、35bb。若只有 UTG 跟，三人各自跟他最多都只打 15bb。','jam')}
  ],
  transfer:'回到 UTG 只有 15bb 那桌。你在 LJ 加到 6bb，後面都棄到 UTG。他推到 15bb。假設輪到你只要跟或棄，跟注需要多少權益？',
  resolution:'補 9bb 爭最後的 32.5bb，需要約 27.69%。現在要比較 88 對 UTG 再推的牌。前面 50.39% 算進所有開到 2bb 的牌，不能直接拿來回答。',
  rule:'拿中對子對短碼開池，先算小尺寸被跟後還能打多少，再看推到底時誰還能跟。別用一開始的攤牌權益決定要把底池做多大。'
};

const pairs=tables.map(t=>[reply(t,'UTG+1','LJ'),reply(t,'UTG+1','HJ'),reply(t,'LJ','HJ')]);
const hjPairs=pairs.map(([,a,b])=>[a,b]);
const sources=hjPairs.flat().map(id=>nodes[id].parent);
const byHJ=read=>hjPairs.flat().map(id=>[nodes[id].stacks[3]+' 對 '+nodes[nodes[id].parent].actor,read(id)]);
const first=pairs[0][1];

export const kingQueen={
  id:'moved-field-king-queen',title:'HJ 只有 15bb，KQo 推得出去，KQs 要留下來看翻牌嗎？',
  focus:'KQo',holding:'KsQd',tags:[...tags,'KQo','KQs','15bb'],
  nodeIds:[first,...pairs.flat().filter(id=>id!==first),...sources],
  focusByNode:Object.fromEntries(sources.map(id=>[id,'QJo'])),
  intro:'UTG 棄牌，UTG+1 有 35bb，開到 2bb。LJ 棄牌。你坐 HJ，有 15bb，拿 K♠️Q🔷。後面 CO、BTN、小盲和大盲各有 30、25、20、45bb。',
  question:'你覺得不同花有點難打，想直接推。要是兩張都是黑桃，值得只跟 2bb，看看能不能翻到大聽牌嗎？',
  feedback:'平跟 KQs 的確很賺。可是這桌最值得推的，恰好是那手你捨不得推的 KQs。要找出差別，可以先把兩手擋掉的牌排在一起。',
  sections:[
    {title:'讓 K♠️ 留在手裡，只換一張 Q',paragraphs:[
      '先看 K♠️Q🔷。原解約 74% 全下，約 8% 平跟，其餘棄牌。光看推的頻率很難猜到，這三個動作的 EV 其實全在棄牌上下 0.002bb 以內。',
      '換成 K♠️Q♠️，光跟 2bb 就比棄牌多賺約 0.491bb。直接推多賺約 0.641bb，兩者差了足足 0.15bb。最不想做的反而是只加到 4bb，兩種 KQ 都一樣。'
    ],chart:chart('HJ 面對 UTG+1，兩種 KQ 各比棄牌多賺多少？',()=>
      [...options(first,'KQo','KQo'),...options(first,'KQs','KQs')],
      '以棄牌為零，KQo 只加到 4bb 會少賺近 0.19bb。拿 KQs 這樣打仍能賺，卻比推少約 0.22bb。',triple,'bb')},
    {title:'你擋得到 AK，也擋得到 KJ',paragraphs:[
      '對手拿不同花 AK，原來有十二組。你拿 K♠️，他少了配 A❤️、A🔷、A☘️ 的三組。照這個方式數 KJo，一樣從十二組變成九組。你手上的 Q 對 AQo 和 QJo 也有一樣的效果。',
      '這四種對手牌的價值差很多。假設翻出 K❤️7🔷3☘️，你的 K♠️Q🔷 對 A☘️K🔷 踢腳落後，對 K🔷J☘️ 卻能靠 Q 領先。連翻牌都還沒發時，兩邊的單挑權益就已經差了將近 50%。'
    ],chart:chart('如果只對 UTG+1 的這一手牌，KQo 能分到多少？',()=>
      ['AKo','AQo','KJo','QJo'].map(v=>['對 '+v,percent(versus(sources[0],'KQo','R2').kept.find(x=>x.name===v).eq)]),
      '四種牌都在開池範圍裡。後兩手如果碰到全下就棄，你收下當前底池，也放棄跟約有四分之一權益的對手打到攤牌。')},
    {title:'換個人開池，還有多少較弱的 K 和 Q？',paragraphs:[
      '看三桌。你在 HJ 分別有 15、30、35bb，UTG+1 各有 35、50、20bb，LJ 則有 50、35、50bb。每桌試兩次，先讓 UTG+1 開到 2bb，LJ 棄牌。再讓前兩家棄牌，改由 LJ 開到 2bb。',
      '只挑 KJo 和 QJo，兩種 KQ 擋掉的組數相同。剩下最多十八組，三位 LJ 都開滿了。三位 UTG+1 則會棄掉一部分 QJo。相較之下，AKo 和 AQo 可用的十八組幾乎全開。'
    ],chart:chart('扣掉你手上的一張 K 和一張 Q，開池者有幾組 KJo 加 QJo？',()=>
      byHJ(id=>round(combinations(nodes[id].parent,'R2',['KJo','QJo'],'KQo'),2)),
      '每兩列固定 HJ 的起手籌碼，單位是 bb。這裡按開到 2bb 的頻率加權，尚未篩出會跟注全下的牌。',null,' 組')},
    {title:'弱一點的牌留下來，你就更該推嗎？',paragraphs:[
      '在第一桌，HJ 拿 KQo 面對 LJ 全下約 93%，比面對 UTG+1 高。可是下一桌，LJ 同樣有十八組 KJo 和 QJo，你卻一次也不推。單看這兩手的數量說不通。',
      '把兩人打光的價格算一次。假設你推，後面都棄到 LJ。第一桌他補 13bb 爭 32.5bb，需要 40% 權益。第二桌你有 30bb，他得補 28bb 爭 62.5bb，需要 44.8%。你也要多冒 15bb 的風險，才有機會直接拿下同樣的 4.5bb。'
    ],chart:chart('HJ 拿 KQo 面對 2bb 開池，有多常直接推？',()=>
      byHJ(id=>rate(id,jam(id),'KQo')),
      '保留同一桌的其他位置，讓開池者從 UTG+1 換成 LJ。跨桌比較時，開池者和身後籌碼也有變化。','jam')},
    {title:'你有 35bb，開池的人卻只有 20bb',paragraphs:[
      '回到 UTG+1 開池。你有 30bb 那桌，他有 50bb，最多打滿你全部籌碼。到了你有 35bb 的那桌，他只剩 20bb。如果只剩你們兩家，推到底最多輸他 20bb。',
      '這桌拿 KQo 平跟或加到 5.5bb，都比棄牌多約 0.107bb，推卻少了約 0.086bb。別忘了你後面的 CO 有 40bb、大盲有 45bb。直接推還得面對這兩家，真有人跟到最後，你的 35bb 都可能輸光。'
    ],chart:chart('固定 UTG+1 開到 2bb，HJ 拿 KQo 各比棄牌多賺多少？',()=>
      [...options(pairs[1][1],'KQo','30bb'),...options(pairs[2][1],'KQo','35bb')],
      '前後兩桌的 HJ 都會平跟，也都會 3bet。這兩種打法的差距不到 0.001bb，不必解讀細微高低。',triple,'bb')},
    {title:'最後往前坐一位，這次哪手更常加注？',paragraphs:[
      '三次都改坐 LJ，籌碼依序是 50、35、50bb。前面仍是 UTG+1 開到 2bb。看原解，拿 KQo 至少有三成會用較小的 3bet。拿 KQs 卻三桌都平跟。',
      '拿 K♠️Q♠️ 看剛才那張 K❤️7🔷3☘️，還不容易體會同花的好處。把下面兩張改成 7♠️3♠️，遇到 A☘️K🔷，你除了等 Q 還能聽同花。第一桌 LJ 平跟 KQs 比棄牌多 0.461bb，KQo 卻只跟棄牌打平。兩手牌放棄看翻牌的代價很不同。'
    ],chart:chart('LJ 面對 UTG+1，有多常加到 6、5.5、6bb？',()=>
      pairs.flatMap(([id])=>['KQo','KQs'].map(h=>['對 '+nodes[id].stacks[1]+'bb '+h,rate(id,raise(id),h)])),
      '三位 LJ 都不用這兩種牌直接推。KQo 沒加注時還會棄掉一部分，KQs 沒有棄牌。','raise')}
  ],
  transfer:'在第一桌，UTG+1 開到 2bb，你在 HJ 有 15bb。把 KQo 的全下改成平跟，和把 KQs 的全下改成平跟，哪個錯誤比較嚴重？',
  resolution:'KQs。這一改平均少賺約 0.15bb。KQo 約差 0.002bb，接近原解的收斂誤差。兩手同樣擋到 AK 和 AQ，卻不能因此用一樣的打法。',
  rule:'面對前位開池，先找你擋到哪些強牌和弱牌，再比較平跟與各種 3bet 各能賺多少。能跟得很賺的牌，也可能直接推更賺。'
};
