import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tables=[7802,8037,8049];
const replies=(seat,actors)=>tables.map(t=>actors.map(a=>'ft-'+t+'-'+seat+'-'+a+'-R2'));
const utg=replies('UTG',['UTG+1','LJ','HJ','CO','BTN']);
const next=replies('UTG+1',['LJ','HJ','CO','BTN']);
const across=(ids,read)=>ids.map(id=>[nodes[id].actor+' '+nodes[id].depth+'bb',read(id)]);
const jam=id=>nodes[id].actions.find(a=>a.jam).code;
const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const match=(opener,h,v)=>percent(versus(opener,h,'R2').kept.find(x=>x.name===v).eq);
const tags=['非對稱碼量','Chip EV','40bb','16bb','LJ','HJ','CO','BTN','3bet'];
const weak=utg[1],shortOpen=nodes[weak[2]].parent;
const callQueen=ids=>across(ids,id=>rate(id,'C','QTs'));

export const queenTen={
  id:'moved-field-queen-ten',title:'UTG 有 16bb，HJ 拿 QTs 常棄牌，KTs 怎麼敢加到 5bb？',
  focus:'QTs',holding:'QsTs',tags:[...tags,'UTG','UTG+1','QTs','KTs'],
  nodeIds:[weak[2],...utg.flat().filter(id=>id!==weak[2]),shortOpen],
  focusByNode:{[shortOpen]:'QJo'},
  intro:'UTG 只有 16bb，開到 2bb。UTG+1、LJ 棄牌。你坐 HJ 有 28bb，拿 Q♠️T♠️。後面 CO、BTN、小盲和大盲分別有 64、46、52、34bb。',
  question:'你覺得兩張同花高牌值得在有位置時跟一下。假如把 Q♠️ 換成 K♠️，會比較常平跟嗎？',
  feedback:'平跟頻率反而較低，兩邊相差 2%。QTs 大多棄牌，KTs 則大多加到 5bb。先看 QTs 在哪一個位置開始不用棄牌。',
  sections:[
    {title:'只往後移一位，七成棄牌就不見了',paragraphs:[
      '重發五次牌，UTG 都開到 2bb，其他人都棄到你。前兩次你坐 UTG+1 和 LJ，有 58、22bb。即使拿著 58bb，QTs 也只有約 4% 平跟，其餘都棄牌。',
      '在 HJ 平跟已經接近三成。移到 CO，QTs 突然全部打，還有約 55% 加到 7bb。坐到 BTN 也幾乎一半跟、一半加到 6.5bb。'
    ],chart:chart('同一位 UTG 開到 2bb，五個位置拿 QTs 的棄牌率',()=>
      across(weak,id=>rate(id,'F','QTs')),
      '這桌 CO 的 64bb 是全桌最多，BTN 是最後一位有位置的玩家。換座位時，身後人數與籌碼也會跟著變。','fold')},
    {title:'現在換 K♠️T♠️，同一桌再走一遍',paragraphs:[
      '五個位置都不棄，也都不推。你在 HJ 平跟約 27%，其他都加到 5bb。換成 QTs，平跟差不多，卻一次都不加注。只看平跟的數字，會錯過最大的調整。',
      '再看 CO 和 BTN。CO 拿 KTs 每次都加到 7bb，BTN 每次都加到 6.5bb。假設你在 CO 加到 7bb，只有 UTG 跟，底池已經有 16.5bb，他只剩 9bb。這一加很容易讓後面一注就打光。'
    ],chart:chart('從 QTs 換成 KTs，各位置拿 KTs 有多常做非全下 3bet？',()=>
      across(weak,id=>rate(id,raise(id),'KTs')),
      '加注總額依座位順序是 6、5、5、7、6.5bb。每家只跟同一桌的自己比較，對手都只開到 2bb。','raise')},
    {title:'一張 K 擋掉七組，Q 也一樣',paragraphs:[
      '拿 K♠️T♠️，對手的 KK 從六組剩三組，AK 從十六組剩十二組。你擋了七組。拿 Q♠️T♠️，對手的 QQ 和 AQ 也正好少掉七組。',
      '只把 AA、KK、AK、QQ 和 AQ 放在一起，兩次都剩約四十三組。差在你擋到的七組是哪幾手。如果對手願意用 AK 打到底，卻會把部分 AQ 棄掉，擋到 AK 才會更有幫助。這是假設，還要看他的回應才能確認。'
    ],chart:chart('扣掉 KTs 或 QTs，UTG 開到 2bb 的兩組強牌各剩幾組？',()=>
      ['KTs','QTs'].flatMap(h=>[['AA、KK、AK',['AA','KK','AKo','AKs']],['QQ、AQ',['QQ','AQo','AQs']]]
        .map(([label,hands])=>[h+' 對 '+label,round(combinations(shortOpen,'R2',hands,h),2)])),
      '兩手都擋不到 AA。這桌的 AA、KK、AK、QQ、AQ 幾乎全開到 2bb，所以加權組數很接近直接數出來的組數。',null,' 組')},
    {title:'要是真打到攤牌，哪張高牌中對能領先？',paragraphs:[
      '假設 UTG 拿 A❤️Q🔷，你拿 Q♠️T♠️。翻牌 Q☘️8🔷2❤️，你中頂對卻輸踢腳。換 K♠️T♠️，翻出 K☘️8🔷2❤️ 時就先領先。對 AQo，拿 KTs 的確比 QTs 多近 10% 的權益。',
      '換成 A❤️K🔷，剛才的好處就倒過來了。別把所有兩張高牌都當成同一種對手，也別把 KTs 較多的 3bet 都歸功於擋到 AK。'
    ],chart:chart('兩手同花 Tx 對 AKo 或 AQo 的單挑權益',()=>
      ['KTs','QTs'].flatMap(h=>['AKo','AQo'].map(v=>[h+' 對 '+v,match(shortOpen,h,v)])),
      '每列從翻前算到攤牌，不是只看剛才兩張示範翻牌。對 AKo 時，QTs 反而比 KTs 多約 9%。')},
    {title:'真正要避免的是把 HJ 的 QTs 也加到 5bb',paragraphs:[
      'HJ 拿 QTs，平跟和棄牌只差約 0.001bb，加到 5bb 就會少賺約 0.118bb。KTs 加到 5bb 比棄牌多約 0.054bb，和只跟 2bb 很接近。',
      '到了 CO，拿 QTs 加到 7bb 或平跟都能賺約 0.122bb。拿 KTs 就不同了，加到 7bb 比跟注多約 0.043bb。兩手牌同樣不棄，差別在你願不願意把底池做大。'
    ],chart:chart('HJ、CO、BTN 拿這兩手做非全下 3bet，各比棄牌多賺多少？',()=>
      weak.slice(2).flatMap(id=>['QTs','KTs'].map(h=>[nodes[id].actor+' '+h,gap(id,h,raise(id),'F')])),
      '最後兩列在 BTN，兩手都是加到 6.5bb。KTs 平跟原本約賺 0.317bb，加注還能多賺約 0.080bb。','raise','bb')},
    {title:'八家都在 28bb 以上，平跟開始變得常見',paragraphs:[
      '換一張同樣平均 40bb 的桌子，UTG 有 37bb，還是開到 2bb。你能換坐的五個位置各有 43、31、46、49、34bb，兩盲有 28、52bb。',
      '這次五家拿 QTs 都不用棄。兩次都坐 HJ，平跟從大約三成變成接近每次。假設後面都棄，前一桌兩人跟完最多再打 14bb，現在能再打 35bb。'
    ],chart:chart('UTG 37bb 開到 2bb，QTs 有多常平跟？',()=>
      callQueen(utg[0]),'這桌 QTs 除了平跟，其餘全做非全下 3bet。LJ 約有 16% 加到 5.5bb，是這五家中最高的。','call')},
    {title:'UTG 已經有 58bb，還有誰要棄？',paragraphs:[
      '把第一桌的籌碼重新分配。讓 UTG 和 UTG+1 交換 16 和 58bb，其他幾家也換座。這次只有 UTG+1 拿 QTs 仍會大量棄牌，跟注不到 4%。',
      '你在 UTG+1 有 16bb，跟完只剩 14bb，還有六家能再加注。就算 UTG 很深，你也不能跟他多贏幾十個 bb。'
    ],chart:chart('UTG 58bb 開池，QTs 在哪裡還能常常平跟？',()=>
      callQueen(utg[2]),'UTG+1 的 QTs 除了約 4% 跟注，還有約 0.1% 加到 4.5bb。位置再往後，四家都不棄。','call')}
  ],
  transfer:'回到 16bb 的 UTG 開到 2bb。你在 HJ 拿 QTs，不小心照著 KTs 加到 5bb。這和在 CO 拿 QTs 加到 7bb 一樣接近平跟的價值嗎？',
  resolution:'不一樣。HJ 加到 5bb 比平跟少賺約 0.117bb，CO 加到 7bb 和平跟卻差不到 0.001bb。兩次都跟同一個短碼打，還得注意身後幾家能再加注。',
  rule:'兩手平跟頻率很像，先看沒跟的時候是棄牌還是加注。分析阻擋效果時，除了數組數，也要看擋到哪幾手牌。'
};

const [even,deep,short]=next;
const open16=nodes[short[0]].parent;
const jamTens=ids=>across(ids,id=>rate(id,jam(id),'TT'));
const middle=[deep[0],short[0]];

export const tensBehind={
  id:'moved-field-tens-behind',title:'LJ 拿 TT，為什麼對 58bb 的 UTG+1 反而更常推？',
  focus:'TT',holding:'ThTd',tags:[...tags,'UTG+1','TT','99','22bb'],
  nodeIds:[...deep,...short,...even,open16],focusByNode:{[open16]:'ATo'},
  intro:'UTG 棄牌，UTG+1 有 58bb，開到 2bb。你在 LJ 只剩 22bb，拿 T❤️T🔷。後面 HJ、CO、BTN、小盲和大盲分別有 28、64、46、52、34bb。',
  question:'UTG+1 可以跟滿你全部的 22bb。把他換成 16bb 的短碼，你也多拿 6bb，這次會更想直接推嗎？',
  feedback:'對 58bb 的 UTG+1 反而更常推。不過這一手只問推不推，很容易把明明差不多的選擇看得太重。先看看原解怎麼分配尺寸。',
  sections:[
    {title:'他有 58bb，你的 22bb 是場上最短的',paragraphs:[
      '你有 22bb，身後每一家都能跟滿。假設你推，其他人全棄到 UTG+1。他要補 20bb，爭最後的 46.5bb，門檻約 43.01%。',
      '拿 TT，LJ 有接近九成會這樣推。只往後一個位置，HJ 有 28bb，遇到同一位 UTG+1，推的頻率卻剩約 2%。這一次收下盲注和開池的 4.5bb，要拿更多籌碼去冒險。'
    ],chart:chart('UTG+1 有 58bb，TT 在四個位置各有多常直接推？',()=>
      jamTens(deep),'每次只讓一位玩家拿 TT，開池後都棄到他。CO 有 64bb，但其他人最多只能和他打到 58bb。','jam')},
    {title:'他只剩 16bb，為什麼你還能推 28bb？',paragraphs:[
      '同一組籌碼重新排座位。UTG 有 58bb，這一手已棄牌。UTG+1 只有 16bb，開到 2bb。你在 LJ 有 28bb，後面依序是 34、64、52、46、22bb。',
      '這次若你推，UTG+1 單獨跟，剩下的 12bb 會退回。他只補 14bb，爭 34.5bb，門檻降到約 40.58%。但只要後面 CO 也願意跟，你跟 CO 就要另外爭 24bb 的邊池。'
    ],chart:chart('UTG+1 換成 16bb，四個位置拿 TT 又各推多少？',()=>
      jamTens(short),'LJ 推 28bb 仍然最常見。BTN 也有 52bb，輪到他決定時，最多只能和小盲打 46bb。','jam')},
    {title:'只看 LJ 的選項，三個動作差不到 0.002bb',paragraphs:[
      '兩次 LJ 都能跟 2bb 或加到 5bb。第一桌還能推 22bb，第二桌能推 28bb。各自看三個動作，最高和最低都只差不到 0.002bb，可能落在收斂誤差裡。',
      '所以你若在實戰中比較常加到 5bb，這一手不用急著改。更值得留意的是 5bb 被跟以後。兩次都只有 UTG+1 跟，翻牌底池一樣是 12.5bb，第一桌有效後手 17bb，第二桌只剩 11bb。'
    ],chart:chart('兩桌的 LJ 拿 TT，跟、加到 5bb 和推各比棄牌多賺多少？',()=>
      middle.flatMap(id=>[['C','跟'],['R5','加到 5'],[jam(id),'推']].map(([c,l])=>[nodes[id].depth+'bb '+l,gap(id,'TT',c,'F')])),
      '標籤是 LJ 的起手籌碼。在原解的對手回應下，推的頻率差了約 21%，單次改成 5bb 的 EV 變化卻很小。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'拿掉兩張 T，誰的高牌少掉一半？',paragraphs:[
      '第二桌 UTG+1 開到 2bb 的範圍裡有十二組 ATo。你拿 T❤️T🔷，留下 T♠️ 和 T☘️ 各配三張不同花的 A，總共六組。換成 9❤️9🔷，十二組又都在。',
      '假設對手拿 A🔷T♠️，翻出 T☘️7❤️3♠️。拿 TT 你已經是暗三條，對手是頂對。拿 99，光是這張 T 就讓你落後。但碰到 AKo 時，無論 99、TT 都得躲兩張高牌。'
    ],chart:chart('對同一位 UTG+1 的 ATo 和 AKo，TT 或 99 有多少單挑權益？',()=>
      ['ATo','AKo'].flatMap(v=>['TT','99'].map(h=>[h+' 對 '+v,match(open16,h,v)])),
      '看 ATo 時，兩手對子的權益差近 14%。換 AKo，只差不到 2%。這裡沒有把開池直接當成跟注全下。')},
    {title:'LJ 換成 99，第二桌只剩約 1% 推',paragraphs:[
      '同樣在 LJ，拿 99 對 58bb 的 UTG+1 還有超過一半直接推，對 16bb 的 UTG+1 卻幾乎都加到 5bb。',
      '別把剛才的 ATo 當成唯一理由。兩桌的 UTG+1 都會拿 ATo 開到 2bb。換桌時連自己的籌碼和後面五家的分布都動了。第二桌 99 加到 5bb 確實比推多賺，但也只差約 0.009bb。'
    ],chart:chart('LJ 拿 99，直接推和加到 5bb 各佔多少？',()=>
      ['推','加到 5'].flatMap(l=>middle.map(id=>[nodes[id].depth+'bb '+l,rate(id,l==='推'?jam(id):'R5','99')])),
      '每兩列依序是 22bb 和 28bb 的 LJ。各桌沒有加注的 99 都平跟。',['jam','jam','raise','raise'])},
    {title:'換到 CO，從加到 7bb 改成直接推，會少賺多少？',paragraphs:[
      '回到 TT，把你換到兩桌都有 64bb 的 CO。這兩次都能加到 7bb。第一桌 UTG+1 還能跟到 58bb，第二桌他最多只能跟到 16bb，但後面 BTN 仍能跟到 52bb。',
      '第一桌加到 7bb 比推多賺約 0.985bb，第二桌也多賺約 0.174bb。和 LJ 比起來，籌碼越多，你在這兩個例子越不能隨便把小一點的 3bet 換成全下。'
    ],chart:chart('CO 拿 64bb 的 TT，加到 7bb 和推各比棄牌多賺多少？',()=>
      [deep[2],short[2]].flatMap(id=>[['R7','加到 7'],[jam(id),'推']].map(([c,l])=>['對 '+nodes[id].stacks[1]+'bb '+l,gap(id,'TT',c,'F')])),
      '第一桌全下是 58bb，第二桌全下是 52bb。兩桌都沒有人能和 CO 打滿 64bb。',['raise','jam','raise','jam'],'bb')},
    {title:'再試一桌，沒有誰少於 28bb',paragraphs:[
      '第三桌一樣平均 40bb。UTG+1 有 43bb，開到 2bb。LJ、HJ、CO 和 BTN 依序有 31、46、49、34bb，兩盲各有 28、52bb。',
      '這次四個位置幾乎都只選平跟或非全下 3bet。特別看 HJ，有 46bb，加到 6bb 比推多賺約 0.405bb。跟注卻只比加到 6bb 多賺約 0.001bb。'
    ],chart:chart('UTG+1 有 43bb，後面各位置拿 TT 有多常做非全下 3bet？',()=>
      across(even,id=>rate(id,raise(id),'TT')),
      '四個位置依序加到 5.5、6、6.5、6bb。BTN 全下約 0.02%，其餘三家沒有全下。','raise')}
  ],
  transfer:'第二桌你在 LJ 推 28bb，CO 跟，其他人都棄到 UTG+1。他有 16bb，已經放了 2bb，現在要補多少爭多大的主池？',
  resolution:'補 14bb 爭 50.5bb，約需 27.72% 的主池權益。LJ 和 CO 另外各放 12bb 的邊池和 UTG+1 無關。多一家跟讓主池變大，也讓他得同時打贏兩家才能獨贏主池。',
  rule:'看推的金額別只看開池的人。先看誰能跟滿，再比較非全下 3bet 和直接推的 EV。'
};
