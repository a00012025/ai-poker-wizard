import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {call,hurdle,opening,paired,price,raise,subset} from './moved-big-evidence.js';

const sb=['contrast-80-HJ-BTN-SB','contrast-100-HJ-BTN-SB'];
const bb=['contrast-80-HJ-BTN-BB','contrast-100-HJ-BTN-BB'];
const big=[sb[0]+'-R20p9',sb[1]+'-R21'];
const button=[bb[0]+'-R20p8-F',bb[1]+'-R21-F'];
const dealer=big.map(id=>id+'-F-F');
const versusBlinds=[button[0],dealer[0],button[1],dealer[1]];
const labels=['80 對 BB','80 對 SB','100 對 BB','100 對 SB'];
const depth=['80bb','100bb'];
const tags=['翻前','Chip EV','HJ','BTN','SB','BB','80bb','100bb','冷 4bet'];
const starts=['d80-HJ-BTN-2','d100-HJ-BTN-2','c80-HJ','c100-HJ'];
const decisions=[...versusBlinds,...bb,...sb,...starts];
const push=(id,h)=>rate(id,'RAI',h);
const pushed=(id,h)=>gap(id,h,'RAI','F');
const overCall=(id,h)=>gap(id,h,'RAI','C');
const raised=(id,h)=>versus(opening(id),h,raise(opening(id)));
const alone=(id,h)=>percent(raised(id,h).eq);
const costs=(ids,names)=>()=>ids.flatMap((id,i)=>[
  [names[i]+' 再補',price(id).cost],[names[i]+' 跟完',price(id).final],
]);

const blind={
  id:'deep-reply-behind-blind',title:'小盲加到 20.9bb，大盲的 AKo 後面還有兩家，怎麼辦？',
  tags:[...tags,'AKo','AKs','QQ','JJ','5bet'],focus:'AKo',holding:'AsKd',
  nodeIds:[...big,...sb,...starts],
  intro:'八人桌，每人 80bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，BTN 加到 8bb。小盲冷 4b 到 20.9bb，你在大盲拿 A♠️K🔷。底池有 33.2bb，你還沒自願入池。',
  question:'大盲的 AKo 該先跟，再等 HJ 和 BTN 表態嗎？如果全桌換成 100bb，小盲加到 21bb，跟注只貴 0.1bb，你會改多少？',
  feedback:'80bb 的 AKo 約七成直接推，還有 27% 棄牌。100bb 幾乎不再棄，約 85% 推，另外約 15% 跟。你雖然是最後一個盲位，卻要讓已經加過注的兩家再各選一次。',
  sections:[
    {title:'只跟到 20.9bb，能確定看翻牌嗎？',paragraphs:[
      '你坐大盲，已經放了 1bb。再補 19.9bb，底池 53.1bb。HJ 只放了 2.3bb，BTN 也只放了 8bb，兩家都還能加注。即使沒人再加，也可能有三家或四家看翻牌。',
      '100bb 先跟到 21bb，兩家都棄牌時的底池只多 0.2bb。小盲和你身後卻從各剩 59.1bb 增到各剩 79bb。看到跟注價格相近，別忘了後面能打的籌碼也變了。'
    ],chart:chart('大盲只跟，假設 HJ 和 BTN 都棄牌',costs(big,depth),
      '跟完的底池包含前注，也包含 HJ 和 BTN 留在桌上的 10.3bb。這裡還沒有打光。',null,'bb')},
    {title:'大盲整體只玩約四十手裡的一手',paragraphs:[
      '80bb，小盲加到 20.9bb，大盲棄約 97.68%。直接推的比例約 2.27%，跟注僅約 0.05%。可以先想想看，如果 AA、KK、QQ 和 AK 加起來就有三十四組，哪些牌最可能還被放掉一部分？',
      '100bb 的大盲可以另加到 37bb，原解整體只用了約 0.02%。較明顯的變化是平跟從約 0.05% 增到 0.38%。對整副牌來說很少，放到 QQ 或 AKo 上已經看得出來。'
    ],chart:chart('輪到大盲，面對小盲的冷 4b 怎麼分配？',()=>big.flatMap((id,i)=>
      nodes[id].actions.map(a=>[depth[i]+' '+({F:'棄',C:'跟',R37:'加 37',RAI:'推'})[a.code],rate(id,a.code)])),
      '每一桌都以大盲尚未自願入池時的全部手牌為分母。',['fold','call','jam','fold','call','raise','jam'])},
    {title:'不同花 AK 約有三組先棄',paragraphs:[
      '80bb，原解 AKo 有 27% 直接棄牌。十二組乘上 27%，相當於 3.24 組。另外 0.3 組跟注，約 8.46 組推。',
      '100bb 的 AKo 不再棄，約 15% 跟注，剩下的直接推。雖然可以加到 37bb，這一手只在平跟和全下之間選。'
    ],chart:chart('只看大盲的 AKo，兩桌各有多少棄、跟、推？',()=>big.flatMap((id,i)=>
      ['F','C','RAI'].map((a,k)=>[depth[i]+' '+['棄','跟','推'][k],rate(id,a,'AKo')])),
      '100bb 的 AKo 沒有加到 37bb。顯示百分比各自取整。',Array(2).fill(['fold','call','jam']).flat())},
    {title:'只對小盲的牌，AKo 還有一半以上',paragraphs:[
      '你拿走一張 A 和一張 K，小盲在兩桌都只剩三組 AA、三組 KK。他還有 AQ、AJ、KQ、KJ，遇到其中一手跟你中相同的對子，你有機會靠踢腳贏。',
      '只發你和小盲的底牌，按他實際加到 20.9bb 或 21bb 的比例加權，AKo 兩次都在 51% 左右。換成 AKs，兩次又都多約 2%。可是你推下去，小盲不必用加到二十幾盲的所有牌跟，HJ 和 BTN 也都沒棄牌。'
    ],chart:chart('只對小盲的這次加注，大盲拿 AK 有多少單挑權益？',
      paired(big,depth,['AKo','AKs'],alone),
      '這步忽略其他六家的牌。沒有把這兩個百分比當成全下被跟時的權益。')},
    {title:'回到原解，推 AKs 比推 AKo 多賺多少？',paragraphs:[
      '80bb，大盲的 AKo 直接推只比棄多約 0.024bb，平跟反而少約 0.054bb。這兩個差距都小，精確比例可能受到收斂影響。拿 AKs 推卻多約 4.05bb，比平跟也好約 0.48bb。',
      '換成 100bb，AKo 推多約 0.22bb，平跟多約 0.18bb。兩桌 AKs 都直接推，AQs 卻連一組都沒推。只差一級踢腳，100bb 推下去已經比棄牌少約 7.53bb。',
      '這些 EV 包含多家回應與不同底池，不能只把剛才單挑小盲多的 2% 乘上某個底池，當成拿 AKs 的全部好處。'
    ],chart:chart('大盲拿三種 A，直接全下比棄牌多贏多少？',paired(big,depth,['AKo','AKs','AQs'],pushed),
      '兩桌都從大盲第一次做決定時算起，還要再放 79bb 或 99bb。',null,'bb')},
    {title:'QQ 的平跟比例反而升到三成多',paragraphs:[
      '80bb 拿 QQ 約 96.5% 全下，剩下 3.5% 跟注。到 100bb，全下剩約 64%，直接平跟約三分之一，還有約 2.49% 加到 37bb。',
      '如果你在兩桌都把 QQ 簡化成直接推，原解裡推比跟分別多約 0.043bb 和 0.031bb。100bb 的平跟比例雖然增加，直接推 QQ 仍是原解最常用的做法。'
    ],chart:chart('拿到 QQ，大盲會多常平跟或推？',()=>big.flatMap((id,i)=>[
      [depth[i]+' 跟',rate(id,'C','QQ')],[depth[i]+' 推',push(id,'QQ')],
    ]),'100bb 剩下的部分加到 37bb。兩桌都沒棄 QQ。',['call','jam','call','jam'])},
    {title:'你拿 JJ，還能靠位置守住嗎？',paragraphs:[
      '如果 HJ 和 BTN 都棄牌，你翻後對小盲有位置。可是一旦 BTN 跟進來，最後行動的就是他。翻前也可能有人再推，讓你沒辦法只補 19.9bb 或 20bb 就看翻牌。',
      '原解裡兩桌的 JJ 都棄牌。平跟少約 0.13bb 和 0.33bb，硬推的損失從約 2.43bb 擴大到 6.61bb。這裡要特別防的是順手把 QQ 的推牌搬給 JJ。'
    ],chart:chart('JJ 跟注或全下，各比棄牌多贏多少？',()=>[call,pushed].flatMap((fn,k)=>
      big.map((id,i)=>[depth[i]+(k?' 推':' 跟'),fn(id,'JJ')])),
      '前兩列只跟小盲的冷 4b，後兩列推到底。兩種選擇都已計入 HJ 和 BTN 的後續回應。',null,'bb')},
  ],
  transfer:'100bb 改拿 A♠️Q♠️，你想保留同花牌偶爾跟注。能不能也照 AKs 的方法推？',
  resolution:'AQs 約 4% 跟，其餘都棄。跟注只比棄少約 0.046bb，推卻少約 7.53bb。同花優勢不足以把 Q 踢腳補成 K。',
  rule:'坐大盲面對小盲冷 4b，先數前面還有幾家沒回應。只有其他人都退出，才是你對小盲有位置的單挑底池。',
};

const queens={
  id:'deep-reply-behind-queens',title:'同樣加到 21bb，換哪個盲位加注，BTN 拿 QQ 會更常推？',
  tags:[...tags,'QQ','JJ','AA','KK','5bet'],focus:'QQ',holding:'QsQd',
  nodeIds:[dealer[1],...decisions.filter(id=>id!==dealer[1]),'course-cold100-btn-bb'],
  intro:'八人桌，每人 100bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，你在 BTN 拿 Q♠️Q🔷 加到 8bb。小盲加到 21bb，大盲和 HJ 都棄，現在底池 33.3bb。',
  question:'你拿 QQ，大約一成直接推。換成小盲棄、大盲加到 21bb、HJ 一樣棄，你還是只要補 13bb。這次會不會打得一樣？',
  feedback:'對大盲，QQ 全下增加到約 43%。兩次比較推和跟的 EV，都差不到 0.005bb。真正容易推錯的是 JJ，尤其從 80bb 搬到 100bb 的時候。',
  sections:[
    {title:'同樣加到 21bb，底池差了半個大盲',paragraphs:[
      '大盲加注時，小盲棄掉 0.5bb。換小盲加注，就是大盲棄掉 1bb。加上 HJ 留下的 2.3bb 和 1bb 前注，你補完 13bb，兩人看翻牌的底池分別是 45.8bb 和 46.3bb。',
      '換成每人 80bb，大盲加到 20.8bb，小盲加到 20.9bb。算進這 0.1bb 的尺寸差，跟完底池相差 0.7bb。你四次都能在翻後最後行動。'
    ],chart:chart('BTN 跟到兩盲各自的冷 4b，要補多少、底池多大？',costs(versusBlinds,labels),
      '每個碼量先列大盲加注，再列小盲加注。HJ 和沒有加注的盲位都已棄牌。',null,'bb')},
    {title:'80bb 的 JJ 還在推，100bb 全改跟',paragraphs:[
      '先固定 80bb。你拿 JJ 面對大盲加到 20.8bb，約七成推，換成小盲加到 20.9bb，剩四成推。QQ 也有類似方向，從約 96% 降到 80%。',
      '到了 100bb，BTN 拿 JJ 面對兩個盲位都只跟注。QQ 看到大盲還有約 43.49% 推，看到小盲只剩約 10.96%。這兩手雖然可以加到 37bb，原解都沒有用到這個尺寸。'
    ],chart:chart('BTN 拿 JJ 或 QQ，面對兩盲各有多常直接全下？',paired(versusBlinds,labels,['JJ','QQ'],push),
      '前四列是 JJ，後四列是 QQ。每手只看已經加到 8bb 的組合，沒推的部分都跟注。','jam')},
    {title:'從 80bb 加深到 100bb，哪一手最怕直接推？',paragraphs:[
      '80bb 的 JJ 推或跟幾乎一樣，兩次相差不到 0.02bb。100bb，對大盲就算直接推仍比棄多賺約 2.83bb，跟注卻能多賺約 4.77bb。推下去，相對跟注少賺約 1.94bb。',
      '換小盲加到 21bb，推 JJ 比跟少約 3.11bb。反過來看 QQ，四次不論哪個動作比較好，推和跟都差不到 0.03bb。這麼小的差距可能受收斂影響，用不著背到小數點。'
    ],chart:chart('BTN 拿 JJ、QQ，反推比跟注多賺多少？',
      paired(versusBlinds,labels,['JJ','QQ'],overCall),
      '正數表示推比較好，負數表示跟注比較好。這次沒有拿任何一手和棄牌比。',null,'bb')},
    {title:'大盲的 21bb 裡，多出哪些牌？',paragraphs:[
      '改拿 J♠️J🔷。100bb，大盲原本有 2.16 組 TT 和 0.84 組 99 用這個尺寸。小盲卻只有 1.08 組 TT 和 0.42 組 99。你沒擋到這些牌，前後差了 1.5 組。',
      '大盲的 AQo 也有約 5.34 組，小盲只剩約 2.34 組。只數這三手，已經差 4.5 組。扣掉你的兩張 J 以後，兩邊的 21bb 分別約有 51.49 和 44.64 組。',
      '你再推，大盲的 99 和 AQo 都棄牌，TT 也只跟約 0.67 組。你拿 QQ 卻還有六組 JJ 願意跟注全下。只看大盲加到 21bb 再跟注全下的範圍，扣掉你的兩張牌，JJ 約有 35.2% 勝率，QQ 則有 46.4%。'
    ],chart:chart('固定 BTN 拿 JJ，兩盲分別有幾組拿來做這次冷 4b？',
      paired(versusBlinds,labels,['JJ'],(id,h)=>+raised(id,h).weight.toFixed(2)),
      '按兩盲各自加到二十幾盲的頻率折算。只扣 BTN 的兩張 J，沒有把其他棄牌的影響放進來。','raise',' 組')},
    {title:'AA 和 KK 都拿來冷 4b，為什麼小盲有大對子的機率更高？',paragraphs:[
      '兩個碼量、兩個盲位，AA 和 KK 都各有六組用這個尺寸。你拿 JJ，一組都擋不掉。把這十二組放進不同大小的加注範圍，100bb 的大盲約占 23%，小盲約占 27%。',
      '所以同樣跟到 21bb，你對小盲比較常需要追 AA 或 KK。要是兩家都沒改善，對手的 99、TT 和 AQ 則可能讓你贏得底池。這裡看的是對方原本加到 21bb 的牌，還沒篩過你再推時他願不願意跟。'
    ],chart:chart('你拿 JJ，AA 和 KK 在這次冷 4b 裡占多少？',paired(versusBlinds,labels,['JJ'],
      (id,h)=>shareOf(raised(id,h),['AA','KK'])),
      '分母是上一圖各自的所有加注組合，分子都是十二組。','raise')},
    {title:'多留下這些牌，跟注的價值差多少？',paragraphs:[
      '80bb，你拿 JJ 面對大盲的加注，原解平跟比棄多約 5.95bb，面對小盲多約 3.96bb。到 100bb，兩邊仍差約 1.74bb。面對小盲，雖然跟完底池稍大，原解跟注的 EV 反而較低。',
      '另一個容易忽略的地方是最初那次 3bet。BTN 的 JJ 在 80bb 有約 73% 加到 8bb，100bb 只有 40%。再碰上冷 4b，後一桌大約只拿 2.4 組 JJ 在做這個選擇。'
    ],chart:chart('只看 BTN 的 JJ，平跟冷 4b 比棄牌多賺多少？',
      paired(versusBlinds,labels,['JJ'],call),
      '這裡比較跟注比棄牌多賺多少，已經算進翻後的決策。差距不能完全歸因於 AA 和 KK 的比重。',null,'bb')},
    {title:'有一手牌比 QQ 大，卻更想跟注',paragraphs:[
      '四次 KK 都推，AA 卻有 95% 以上跟注。100bb 對大盲，AA 跟比推多約 0.95bb。拿 AA 留住對方的 KK、QQ、AK 和其他牌，翻後還有位置，直接推的代價就值得注意。',
      '換成小盲加到 21bb，AA 的跟注和全下只差約 0.002bb。頻率一樣偏向跟，簡化成全下的損失差很遠。KK 則兩桌對兩盲都還是推比較好。'
    ],chart:chart('把 AA 和 KK 改成直接推，和跟注相差多少？',paired(versusBlinds,labels,['AA','KK'],overCall),
      '前四列 AA，後四列 KK。正數表示推比較好。',null,'bb')},
  ],
  transfer:'100bb 對大盲，拿 JJ 推仍能賺約 2.83bb。你會把它和 QQ 一起簡化成全推嗎？',
  resolution:'先讓 JJ 跟注。QQ 推或跟只差約 0.003bb，推 JJ 比跟注少賺約 1.94bb。能贏過棄牌，仍然可能放掉更好的跟注。',
  rule:'兩手都沒棄過，還要比較各自跟注和反推的 EV，才知道簡化成同一種打法會損失多少。',
};

const threat=['AA','KK','QQ','AKs','AKo'];
const suited={
  id:'deep-reply-behind-suited',title:'BTN 拿 A5s 四次都跟，AQo 有時卻放掉兩成？',
  tags:[...tags,'A5s','AQo','KTs','同花 A','阻擋牌'],focus:'A5s',holding:'As5s',
  nodeIds:[button[1],...decisions.filter(id=>id!==button[1])],
  intro:'八人桌，每人 100bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌。你在 BTN 拿 A♠️5♠️ 加到 8bb，小盲棄牌，大盲加到 21bb。HJ 棄牌，輪到你。底池有 32.8bb。',
  question:'你可以補 13bb 看翻牌、加到 37bb、直接全下或棄牌。A5s 有 A 擋住大對子，又有位置，你打算拿它再加一次嗎？',
  feedback:'這次原解每次都跟。把牌換成 A♠️Q🔷，面對大盲也幾乎都跟。換成小盲加到同樣的 21bb，AQo 卻有約 15% 棄牌。先看你在每一桌還要補多少才能看翻牌。',
  sections:[
    {title:'跟小盲稍微便宜一些',paragraphs:[
      '100bb，你補 13bb，對大盲最後底池 45.8bb，對小盲則是 46.3bb。跟注額分別占 28.38% 和 28.08%。80bb，對小盲要多補 0.1bb，可是跟完的底池多了 0.7bb，比例仍然稍低。',
      '這次即使只剩兩家，也還沒全下。以開頭的大盲為例，雙方翻牌都剩 79bb。你跟的位置很好，能看到對手先怎麼打，也可能在後面幾條街輸掉更多。這個比例只告訴你跟注的價格。'
    ],chart:chart('BTN 補到兩盲各自的加注額，要投入跟完底池的幾成？',()=>versusBlinds.map((id,i)=>[labels[i],hurdle(id)]),
      '80bb 對大盲補 12.8bb，對小盲補 12.9bb。100bb 都補 13bb。後面還會下注，不能單靠這一列決定跟棄。')},
    {title:'四次都跟，是從哪裡開始算？',paragraphs:[
      '你拿 A5s 一開始面對 HJ 的 2.3bb，80bb 約有 42% 加到 8bb，100bb 約 45.5%。所以最後雖然每次都跟，算的也只有先加到 8bb 的那 1.68 組和 1.82 組。',
      '換成 AQo，80bb 對大盲跟約 94.5%，對小盲只跟約 78.6%，剩下的都棄。100bb 對大盲幾乎每次都跟，另有約 0.37% 加到 37bb。對小盲則只跟約 84.87%，其餘都棄牌。比較便宜的那邊，兩次都棄得更多。'
    ],chart:chart('先加到 8bb，又碰到冷 4b，BTN 會多常跟注？',
      paired(versusBlinds,labels,['A5s','AQo'],(id,h)=>rate(id,'C',h)),
      '先看 A5s，再看 AQo。每列以已經加到 8bb 的那一部分為分母。','call')},
    {title:'最高頻那個動作，贏過棄牌多少？',paragraphs:[
      '80bb，A5s 每次都跟，和棄牌其實也只差約 0.05bb。100bb 對大盲多約 0.34bb，對小盲多約 0.29bb。這兩次跟注就更值得保留。',
      'AQo 剛好提供另一個例子。100bb 對小盲，跟與棄的原解 EV 都是 0.033bb，顯示到小數點後三位一樣。看到它還有約 85% 會跟，別以為少跟一次損失很大。差距太小，比例也可能受取整或收斂影響。'
    ],chart:chart('同樣八次跟注，比直接棄牌多賺多少？',paired(versusBlinds,labels,['A5s','AQo'],call),
      '每次都先扣掉棄牌的 EV。最後一列的 0 代表兩個行動在這份資料的精度下打平。',null,'bb')},
    {title:'AQo 看到哪些牌最不舒服？',paragraphs:[
      '先固定 A♠️Q🔷。對方拿 AA、KK、QQ，翻牌前已經領先你。對方拿 AK，兩人一起中 A 時，你還會輸踢腳。只數這四種牌，100bb 小盲加到 21bb 有約 17.55 組，大盲卻有約 18.98 組。',
      '明明單看組數，是大盲的強牌多。你怎麼會更願意跟大盲？這時候才輪到其他牌上場。大盲除了這些牌，還有約五組 AQ，以及約七組 AJ、AT 和 KQ。'
    ],chart:chart('你拿 AQo，冷 4b 裡還有幾組 QQ 以上和 AK？',paired(versusBlinds,labels,['AQo'],
      (id,h)=>subset(raised(id,h),k=>threat.includes(k))),
      '已扣掉一張 A 和一張 Q。只計入對手加到二十幾盲的牌，沒有算他直接推的部分。','raise',' 組')},
    {title:'用全部加注組數當分母',paragraphs:[
      '100bb，扣掉你的兩張牌，小盲剩約 39.69 組加到 21bb，大盲還有約 45.60 組。剛才那批強牌分別占約 44% 和 42%。80bb 也一樣，小盲的強牌組數少，比重卻更高。',
      '你一旦跟注，對方的 AK 或大對子能在有利的牌面繼續下注。即使你有位置，翻出 A 或 Q 也未必能放心跟到底。這就是看到 AQo 時，除了算有幾組強牌，還要查它們在這個尺寸裡有多常出現的原因。'
    ],chart:chart('你拿 AQo，QQ 以上和 AK 占兩盲冷 4b 的多少？',
      paired(versusBlinds,labels,['AQo'],(id,h)=>shareOf(raised(id,h),threat)),
      '分子是上一圖的組數，分母是扣掉兩張底牌以後，該位置選擇這個尺寸的全部牌。','raise')},
    {title:'A5s 的直接攤牌權益明明比較低',paragraphs:[
      '把對手其他加注牌也放回來，假設兩家不再下注，一路看到河牌。四次都是 AQo 權益較高。100bb 對大盲，AQo 約 42%，A5s 不到 36%。',
      '可是一旦還能下注，兩手會遇到不同的決定。A♠️5♠️ 遇到兩張黑桃能聽最大同花，遇到 4🔷3❤️2☘️ 已經有順子。A♠️Q🔷 遇到一張 A 常有攤牌價值，卻也可能一路跟注輸給 AK。這些例子說明你為什麼還要看跟注 EV，不能把翻前權益直接當成翻後能拿回的比例。'
    ],chart:chart('只發兩家牌，假設跟完都能免費看到河牌',paired(versusBlinds,labels,['A5s','AQo'],alone),
      '只用兩盲加到指定尺寸的牌估單挑權益。未計入 HJ 和其他棄牌，也沒有模擬任何翻後下注。')},
    {title:'有 A 擋牌，還要拿去推嗎？',paragraphs:[
      '100bb 面對大盲，A5s 推比跟少約 1.99bb。換成小盲，損失擴大到約 3.45bb。AQo 的代價更高，分別少約 4.94bb 和 6.66bb。',
      '就連加到 37bb 也不便宜。100bb 對大盲，A5s 再加一次比跟少約 0.71bb。這手已經能有利可圖地看翻牌，不能只因為能擋掉三組 AA 就急著放棄這個選項。'
    ],chart:chart('BTN 如果把跟注改成直接全下，多賺或少賺多少？',paired(versusBlinds,labels,['A5s','AQo'],overCall),
      '圖中以跟注為基準。數值越低，代表直接推比跟注少賺越多。',null,'bb')},
  ],
  transfer:'100bb 面對小盲的 21bb，BTN 拿 K♠️T♠️ 有約 69% 會跟。能不能像 A5s 一樣，簡化成每次都跟？',
  resolution:'KTs 跟注和棄牌只差約 0.001bb，連哪個稍好都不值得過度解讀。A5s 跟比棄多約 0.29bb。兩手都跟得多，要優先保留的是 A5s。',
  rule:'你手裡有 A，先看擋住哪些牌，再問能不能用位置把跟注打好。決定要不要再加時，拿它和跟注比較。',
};
export const behindButton=[blind,queens,suited];
