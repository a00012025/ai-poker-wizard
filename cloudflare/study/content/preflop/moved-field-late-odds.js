import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {hitByBlocked,hitOnFlop} from './moved-field-flop-pair.js';

const tables=[7802,8037,8049];
const late=tables.map(t=>['HJ','CO','BTN'].map(a=>'ft-'+t+'-LJ-'+a+'-R2'));
const open=late.map(ids=>nodes[ids[0]].parent);
const example=open[1],heroes=late[1];
const focus='22';
const hands=[focus,'44','66'];
const actor=id=>nodes[id].actor;
const equity=(id,h,c,v)=>percent(versus(id,h,c).kept.find(x=>x.name===v).eq);
const tags=['非對稱碼量','Chip EV','40bb','HJ','CO','BTN'];

const randomHit=1-47*46/(50*49);
const [twoLeft,oneLeft]=hitByBlocked;

export const deuces={
  id:'moved-field-deuces',title:'LJ 有 22bb，你拿 22 想跟進去拚暗三條。CO 和 BTN 差在哪？',
  focus,holding:'2h2d',tags:[...tags,'LJ','22','44','66','隱含賠率'],
  nodeIds:[heroes[1],...late.flat().filter(id=>id!==heroes[1]),...open],
  focusByNode:Object.fromEntries(open.map(id=>[id,'A2s'])),
  intro:'前兩家棄牌，LJ 有 22bb，開到 2bb，HJ 棄牌。你坐 CO 有 64bb，拿 2❤️2🔷。後面 BTN、小盲和大盲各有 46、52、34bb。',
  question:'你想，2bb 跟進去，中了暗三條最多還能贏他 20bb。照這樣算，這一跟應該有賺吧？',
  feedback:'最多能多贏 20bb 沒錯。真正要算的是，中到 2 的那些次數，平均還得從對方手裡多贏多少？先把身後的人拿掉，再一個個放回來。',
  sections:[
    {title:'同樣只跟 2bb，最後一個位置才跟得很乾脆',paragraphs:[
      '從 HJ 開始。你有 28bb，LJ 開到 2bb，拿 22 每次都棄。移到有 64bb 的 CO，平跟只有 0.01%。換成 46bb 的 BTN，卻每次都跟。',
      '三個位置都比 LJ 深。只有你平跟、其他人都棄牌時，每一次都會進入同樣的 6.5bb 底池，對方都剩 20bb。單拿後手除以跟注金額，這三個位置會得到完全相同的答案。'
    ],chart:chart('LJ 22bb 開池，換三個位置拿 22 有多常跟注？',()=>
      heroes.map(id=>[actor(id),rate(id,'C',focus)]),
      '三家拿 22 都沒有 3bet。從 CO 換到 BTN，身後少了一家能再加注的人，也沒有人能搶走你翻後的位置。','call')},
    {title:'如果直接發五張，你常常不需要中 2',paragraphs:[
      '假設 LJ 拿 A♠️K♠️。攤牌是 Q☘️9🔷7❤️5🔷3☘️，你靠手裡的 22 已經贏了。要是中途有人下注，你願不願意把那兩張 2 留到河牌，才是實戰的難處。',
      '同樣是 LJ 開到 2bb，再加兩桌平均 40bb 的牌局。三位 LJ 起手有 31、22、28bb。只對開池範圍直接發到攤牌，22 三次都能分到約 43.5% 的底池。'
    ],chart:chart('扣掉兩張 2，對三位 LJ 開到 2bb 的牌有多少單挑權益？',()=>
      open.map(id=>['LJ '+nodes[id].depth+'bb',percent(versus(id,focus,'R2').eq)]),
      '這三個數字都沒計入其他人的棄牌資訊。能靠一對 2 贏的牌，不一定撐得過翻後的下注。')},
    {title:'真的只想拚暗三條，翻牌中 2 的機會是多少？',paragraphs:[
      '只知道自己的兩張 2，從另外五十張裡發三張。三張都沒 2 的機率是 48/50 乘 47/49 再乘 46/48。拿一減掉它，至少來一張 2 約有 11.76%，連一次來兩張都算。',
      '可是你還知道這位 22bb 的 LJ 開了池。他開到 2bb 的牌裡只有 A2s 用到 2。你拿 2❤️2🔷，能配的只剩 A♠️2♠️ 和 A☘️2☘️。他多半沒拿走任何一張 2。',
      '若兩張 2 都在剩下的四十八張牌裡，翻牌中 2 的機會又比剛才高了一點。依 LJ 的牌逐一重算再加權，大約是 12.20%。'
    ],chart:chart('翻牌至少出現一張 2 的機率',()=>
      [['只看自己',percent(randomHit)],['LJ 沒有 2',percent(twoLeft)],['LJ 有一張 2',percent(oneLeft)],['依開池加權',percent(hitOnFlop(example,focus,'R2'))]],
      '最後一列按扣掉兩張 2 後的可用組數與開池頻率加權。只用了 LJ 的資訊，沒有估其他人棄掉哪兩張。')},
    {title:'跟完已經有 6.5bb，平均還得多贏近 10bb',paragraphs:[
      '先做個刻意簡化的試算。假設其他人一定棄，沒中 2 就放棄，中 2 就一定贏，而且之後自己放進去的籌碼全拿得回來。每次跟進去都花 2bb，靠約 12.20% 的機會收回，平均每次中牌得拿回約 16.4bb 才打平。',
      '跟完的 6.5bb 已經算在裡面，還差約 9.9bb，要由 LJ 在翻後補上。假如他平均四次裡只有一次願意把 20bb 全打進去，其他時候都不再放籌碼，中到 2 平均也只多贏 5bb。',
      '這就是隱含賠率要問的事。你靠未來可能多贏的籌碼，替現在這次跟注補了多少？算的是對方平均真會再放多少進去。'
    ],chart:chart('只靠翻牌中 2 回本，還得多贏多少？和 LJ 剩下的籌碼比較',()=>
      [['只看自己',round(2/randomHit-6.5,2)],['看 LJ 開池',round(2/hitOnFlop(example,focus,'R2')-6.5,2)],['LJ 最多再出',nodes[example].depth-2]],
      '前兩列都是中到 2 的那些次數所需的平均額。最後一列是上限。沒中也能贏、中牌也可能輸，兩項在這筆試算裡都先省略。',null,'bb')},
    {title:'讓後面的人重新回來，再看跟注 EV',paragraphs:[
      '三張桌都從 HJ、CO、BTN 試。LJ 有 31bb 時，你分別有 46、49、34bb。LJ 有 22bb 是開頭那桌。LJ 有 28bb 時，你有 34、64、52bb。每一次都比 LJ 深。',
      '這次直接看原解，身後有人能跟或加注，沒中 2 也能繼續打。三桌的 HJ 平跟都損失 EV，BTN 卻都賺。CO 居中，甚至 LJ 有 31bb 時也只接近打平。'
    ],chart:chart('跟 2bb 比棄牌多賺多少？每三列換一位 LJ',()=>
      late.flatMap((ids,i)=>ids.map(id=>['對 '+nodes[open[i]].depth+' '+actor(id),gap(id,focus,'C','F')])),
      '每三列中，LJ 能和你打的有效籌碼相同。這張圖保留原解的後續決策，沒有要求你一定要翻到 2。','call','bb')},
    {title:'44 和 66 也只剩兩張能中暗三條，差在哪？',paragraphs:[
      '想像 LJ 開的是 5♠️5☘️。你翻到一張 2 或一張 4 可能反超，但拿 66 從一開始就領先。換成 A♠️3♠️，拿 22 要躲兩張高牌，拿 44 和 66 都只剩 A 比你大。',
      '所以不能把每一手小對子都當成只能靠暗三條回本。當別人跟你一起過牌、讓你用原本那一對去攤牌，偶爾多贏的就是這些底池。'
    ],chart:chart('固定 LJ 22bb，三手對子對 55 或 A3s 的單挑權益',()=>
      ['55','A3s'].flatMap(v=>hands.map(h=>[h+' 對 '+v,equity(example,h,'R2',v)])),
      '兩種牌都在 LJ 的開池範圍裡。對 55，66 和前兩手的權益差超過六十個百分點。')},
    {title:'回到原位，跟注從哪裡開始有賺？',paragraphs:[
      '回到第一手的 CO。拿 22 只跟 2bb 比棄牌少賺約 0.015bb。拿 44 多賺約 0.059bb，拿 66 已經多賺約 0.296bb。後兩手都只跟。',
      '往後到 BTN，三手平跟都有賺。這才是你值得記下的差異。下次拿小對子，先想沒中暗三條時，自己能不能比別人多看到一張牌。'
    ],chart:chart('這桌的 CO 和 BTN，拿哪一手對子平跟比棄牌好？',()=>
      heroes.slice(1).flatMap(id=>hands.map(h=>[actor(id)+' '+h,gap(id,h,'C','F')])),
      '同樣平跟 2bb，三手牌在 BTN 都比在 CO 賺得多。BTN 拿 66 還有 4.5% 加到 6.5bb。','call','bb')}
  ],
  transfer:'回到只靠中 2 回本的假設。這次每五次跟進去，就有一次遇到後面再加注而棄牌。其餘四次仍有約 12.20% 翻出 2，還要平均多贏 9.9bb 就夠嗎？',
  resolution:'要多贏約 14bb。現在既能看到翻牌又中 2 的機率只有 0.8 乘 12.20%，拿 2bb 除以這個機率再扣 6.5bb。這裡的兩成是練習假設，沒有拿它代替原解。',
  rule:'想靠暗三條回本，把看到翻牌的機率、中牌後平均能多贏的金額、沒中時還能贏的牌分開想。'
};

const moves=tables.map(t=>['ft-'+t+'-HJ-CO-R2','ft-'+t+'-HJ-BTN-R2','ft-'+t+'-CO-BTN-R2p1']);
const fromCO=moves.map(ids=>ids[2]);
const cutoffs=fromCO.map(id=>nodes[id].parent);
const byDepth=(ids,read)=>ids.map(id=>['BTN '+nodes[id].depth+'bb',read(id)]);
const size=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;

export const wheelAce={
  id:'moved-field-wheel-ace',title:'BTN 拿 A2s，跟 2.1bb 還是加到 7.35bb？',
  focus:'A2s',holding:'As2s',tags:[...tags,'A2s','A5s','3bet'],
  nodeIds:[fromCO[2],...moves.flat().filter(id=>id!==fromCO[2]),...cutoffs],
  focusByNode:Object.fromEntries(cutoffs.map(id=>[id,'22'])),
  intro:'前面都棄牌，CO 有 64bb，開到 2.1bb。你在 BTN 拿 A♠️2♠️，有 52bb，兩盲各有 46、22bb。這桌 A2s 約有 98% 加到 7.35bb。',
  question:'把你和小盲的 52、46bb 交換，其他位置也調整一下。CO 還是同一個位置、同樣有 64bb，照樣開到 2.1bb。你還會這麼常 3bet 嗎？',
  feedback:'只剩約四分之一。問題在這裡，從幾乎每次變成四次才一次，究竟能不能說明你原本很需要加注？',
  sections:[
    {title:'從 34bb 到 52bb，三次都只要跟 2.1bb',paragraphs:[
      '先看三桌。第一桌 CO 有 49bb，你有 34bb，兩盲有 28、52bb。第二桌 CO 有 64bb，你有 46bb，兩盲有 52、34bb。第三桌就是開頭那一手。',
      '原解用的 3bet 尺寸依序是 6.3、6.82、7.35bb。第一桌 A2s 幾乎都平跟，第二桌大約四次會加注一次，第三桌則只剩不到 2% 平跟。',
      '如果是第三桌，兩盲都棄，CO 補 5.25bb 後底池會有 17.2bb。兩人還能再打 44.65bb。換成第一桌，只要補 4.2bb，跟完底池 15.1bb，有效後手 27.7bb。'
    ],chart:chart('三位 BTN 面對 CO 開到 2.1bb，拿 A2s 有多常 3bet？',()=>
      byDepth(fromCO,id=>rate(id,size(id),'A2s')),
      '三桌都沒有棄牌或直接推。三個尺寸、後手和開池範圍都不同，不能只拿這張圖推論越深越該加注。','raise')},
    {title:'九成八都選的動作，實際差距只有 0.002bb',paragraphs:[
      '第三桌你跟 2.1bb，平均比棄牌多賺約 0.248bb。加到 7.35bb，多賺約 0.250bb。對原解的對手來說，這兩個動作幾乎沒有差別。',
      '第二桌略偏向平跟，兩邊也只差約 0.002bb，可能有收斂誤差。三桌裡差距最大的是第一桌，加到 6.3bb 比平跟少約 0.009bb。'
    ],chart:chart('拿 A2s 平跟或用各桌較小的 3bet，比棄牌多賺多少？',()=>
      fromCO.flatMap(id=>['C',size(id)].map(c=>[nodes[id].depth+'bb '+(c==='C'?'跟':'加到 '+c.slice(1)),gap(id,'A2s',c,'F')])),
      '同桌兩列看一次出手的差距。拿第一桌跟第三桌相比，換的不只有自己的動作。',['call','raise','call','raise','call','raise'],'bb')},
    {title:'手上有 A，先別忘了另一張是 2',paragraphs:[
      '拿 A♠️2♠️ 或 A♠️5♠️，擋到的 AA、AK 和 AQ 完全一樣。AA 剩三組，AK 和 AQ 各十二組。可是你拿 2，還會把對方的 22 從六組減成三組。',
      '這三組有多重要，得看 CO 開不開 22。第一桌他約七成開池，第二桌全開。到了第三桌，CO 根本不拿 22 開到 2.1bb。這一次你拿 2 擋不到他的口袋對，換成 5 才會擋掉三組 55。'
    ],chart:chart('你拿 A2s，三位 CO 開到 2.1bb 的牌裡有多少 22 和 55？',()=>
      cutoffs.flatMap((id,i)=>['22','55'].map(h=>['第 '+(i+1)+' 桌 '+h,round(combinations(id,'R2.1',[h],'A2s'),2)])),
      '第二桌和第三桌的 CO 都有 64bb，開池範圍卻不同。擋到哪一手，得先確認對手真的會拿那手牌開池。',null,' 組')},
    {title:'只跟這位 CO 比，A5s 確實比較強',paragraphs:[
      '分別拿兩種同花 A，扣除撞牌後，按 CO 開到 2.1bb 的比例加權。三桌的 A5s 對整段牌都有接近一半的單挑權益，A2s 各少約兩個百分點。',
      '回到第三桌。你拿 A5s，平跟就能賺約 0.462bb，3bet 約賺 0.458bb。兩個動作都比拿 A2s 賺，3bet 的比例卻從 98.29% 變成 56.24%。'
    ],chart:chart('只對 CO 開池範圍直接發到攤牌，兩種同花 A 各有多少權益？',()=>
      cutoffs.flatMap((id,i)=>['A2s','A5s'].map(h=>['第 '+(i+1)+' 桌 '+h,percent(versus(id,h,'R2.1').eq)])),
      '這裡沒有篩選 CO 會跟 3bet 的手牌，也沒算兩盲和其他人的棄牌資訊。')},
    {title:'翻出 6、4、3，兩手都聽順，卻不一樣好打',paragraphs:[
      '假如翻牌是 6❤️4🔷3☘️，你的 A♠️2♠️ 需要一張 5 來做六高順。換成 A♠️5♠️，來 2 是六高順，來 7 是七高順。兩手都用得到小牌，能等的牌差了一倍。',
      '另外，假如 CO 是 4♠️4❤️，翻牌前你的 5 就比他的 4 大。對 33 和 44，A5s 比 A2s 都多了約十四個百分點的權益。換成 55，這個差距就小多了。'
    ],chart:chart('第三桌，兩手同花 A 對 CO 三種小對子的翻前單挑權益',()=>
      ['33','44','55'].flatMap(v=>['A2s','A5s'].map(h=>[h+' 對 '+v,equity(cutoffs[2],h,'R2.1',v)])),
      '這三手都開得到 2.1bb。權益從翻前算，沒有把牌面固定在剛才那張 643。')},
    {title:'換 HJ 開到 2bb，CO 和 BTN 也要分開看',paragraphs:[
      '現在改由 HJ 開到 2bb。三位 HJ 依序有 46、28、34bb。你先在 CO 拿 A2s，然後讓 CO 棄牌，換你在 BTN 拿同一手。',
      '第二桌最容易看出位置差異。你在 CO 有 64bb，A2s 有約七成加到 7bb。到了 BTN 有 46bb，幾乎每次平跟。前後兩人的起手籌碼不同，但只跟 28bb 的 HJ 單挑時，有效籌碼相同。',
      '再想想前面那個 25.15%。同一桌 BTN 對 CO 開到 2.1bb 還會加注一些，對 HJ 開到 2bb 卻幾乎不加注。換了開池位置、籌碼和尺寸，不能把差別全推給那 0.1bb。'
    ],chart:chart('每桌改由 HJ 開到 2bb，A2s 在兩個位置的 3bet 頻率',()=>
      moves.flatMap(ids=>ids.slice(0,2).map(id=>[actor(id)+' 對 '+nodes[id].stacks[3]+'bb',rate(id,size(id),'A2s')])),
      '每兩列的開池者相同。CO 身後還有 BTN 和兩盲。輪到 BTN 時，CO 已經棄牌。','raise')},
    {title:'同樣叫做 3bet，直接推會怎麼樣？',paragraphs:[
      '最後回到第三桌。用較小的尺寸，CO 對 HJ、BTN 對 HJ、BTN 對 CO 三次拿 A2s 都還有賺。要是改成直接推，三次都比棄牌差。',
      '差最多的是 CO 對 HJ。你在 CO 有 64bb，開池的 HJ 只有 34bb，但後面還有 52bb 的 BTN 和 46bb 的小盲。加到 7bb 和推到 52bb，會把截然不同的決定丟給後面的人。'
    ],chart:chart('第三桌，A2s 用較小的尺寸或直接推，各比棄牌多賺多少？',()=>
      moves[2].flatMap(id=>[size(id),nodes[id].actions.find(a=>a.jam).code].map((c,i)=>
        [actor(id)+' 對 '+actor(nodes[id].parent)+(i?' 推':' 加注'),gap(id,'A2s',c,'F')])),
      '三次較小的 3bet 依序是 7、6.5、7.35bb。直接推則依序是 52、46、52bb。',['raise','jam','raise','jam','raise','jam'],'bb')}
  ],
  transfer:'第三桌你在 BTN 拿 A2s 面對 CO 的 2.1bb。原解幾乎每次都加到 7.35bb。若改成平跟或直接推 52bb，哪種改法損失比較大？',
  resolution:'直接推要少賺約 0.852bb，改平跟只少約 0.002bb。就算手上的 A 都擋到三組 AA，也不能把 3bet 的兩個尺寸互換。',
  rule:'同花小 A 用多少比例加注，跟能用多大尺寸加注要分開查。先找哪些牌真的會被你擋到，再比較同一桌的平跟、較小 3bet 和全下。'
};
