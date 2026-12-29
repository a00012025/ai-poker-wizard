import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import {gap,handEV} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {holdingShares,premiumAtTable} from './joint-folds.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const openers=['UTG','UTG+1'];
const seats=['HJ','CO','BTN'];
const tables=(d,o=0)=>seats.map((_,i)=>'br-d'+d+'-'+openers[o]+'-LJ-2-C'+'-F'.repeat(i));
const flat=id=>nodes[id].parent;
const origin=id=>flat(flat(id));
const focusIds=(id,ds)=>[...new Set([id,...ds.flatMap(d=>openers.flatMap((_,i)=>{
  const ids=tables(d,i);
  return [...ids,flat(ids[0]),origin(ids[0])];
}))])];
const sides=(d,f)=>seats.flatMap((s,i)=>openers.map((o,j)=>[o+' 開，'+s,f(tables(d,j)[i])]));
const across=(d,f,op=0)=>tables(d,op).map((id,i)=>[seats[i],f(id)]);
const lead=(id,h,a,b)=>round(gap(id,h,a,b));
const pressure=(id,behind,hero='AsQs')=>percent(premiumAtTable(flat(id),hero,behind));
const tags=['Chip EV','平跟','squeeze','LJ',...openers,...seats];

const ace=withSqueezeStudy({
  id:'squeeze-lojack-ace',title:'LJ 跟注後，AQs 從 HJ 移到 BTN，平跟更賺了，怎麼反而很少跟？',
  nodeIds:focusIds(tables(35)[0],[35]),focus:'AQs',holding:'AsQs',
  tags:[...tags,'35bb','AQs','AKo'],
  intro:'全桌 35bb，UTG 開到 2.2bb，UTG+1 棄牌，LJ 跟注。你在 HJ 拿 A♠️Q♠️，身後還有 CO、BTN 和兩個盲位。先把 2.2bb 跟進去，有什麼問題？',
  question:'接著把同一手牌移到 CO，最後再移到 BTN。你越來越有把握能用位置打翻牌，會不會越常平跟？',
  feedback:'三個位置，平跟確實越來越賺。只是另外兩個選項增加得更快。把三張 EV 圖分開看，就知道這兩件事怎麼會同時成立。',
  rule:'手上有一手很適合平跟的牌，移到後位時也要重新看擠壓。身後少了幾個人，對平跟和加注都有好處。會改變首選動作的是兩邊各多賺了多少。',
  transfer:'全桌 35bb，換成 UTG+1 開池，LJ 跟。你在 CO 拿 AQs，還需要記住 UTG 開池時約一半跟注嗎？',
  resolution:'這次平跟只有 2.5%。加到 7.6bb 和全下都比跟注多約 0.025bb。要認得這兩個加注都能用，細的比例可以等回看牌局再查。',
  sections:[
    {title:'先把一手牌移三個位置',paragraphs:[
      '三次都是 UTG 開池，LJ 跟注。輪到你的時候，其他已經行動的人都棄牌。底池裡有 6.9bb，跟注的價格、你手上的牌全都一樣。',
      'HJ 拿 AQs 約九成平跟。到 CO，剩不到一半。到了 BTN，平跟連 1% 都不到。如果直接用這張圖猜平跟的 EV，很容易猜反。'
    ],chart:chart('UTG 開、LJ 跟，AQs 有多常平跟？',
      ()=>across(35,id=>rate(id,'C','AQs')),
      '每列都固定你已經拿到 AQs。從 HJ 到 BTN，身後還沒行動的人從四家減到兩家。','call')},
    {title:'怎麼平跟越來越賺？',paragraphs:[
      '你在 HJ 跟注，CO 和 BTN 還有機會再跟。你雖然對 UTG 和 LJ 有位置，翻後卻可能輪不到你最後一個決定。只要後面有人擠壓，連用 2.2bb 看到翻牌都不一定辦得到。',
      '你在 BTN 跟注，就算兩個盲位也跟進來，翻後你仍然最後行動。原解裡平跟的 EV 從約 1.13bb 升到約 1.34bb，光是這一項就增加了約 0.21bb。'
    ],chart:chart('AQs 平跟比棄牌多賺多少？',
      ()=>across(35,id=>handEV(id,'AQs','C')),
      '這筆 EV 已經把後面的人可能加注，以及看到翻牌後的決定算進去。','call','bb')},
    {title:'如果改成你先加到 7.6bb 呢？',paragraphs:[
      'HJ 拿 AQs 加到 7.6bb，約賺 1.127bb，平跟約賺 1.129bb。到了 CO，兩邊也只差 0.002bb，可能在求解的收斂誤差內。',
      '等到 BTN，加到 7.6bb 的 EV 升到 1.415bb，比在 HJ 多約 0.29bb。這次超過了平跟多出來的 0.21bb，所以最後雖然平跟更有利，卻幾乎都改成加注了。'
    ],chart:chart('AQs 擠壓到 7.6bb，比棄牌多賺多少？',
      ()=>across(35,id=>handEV(id,'AQs','R7.6')),
      '輪到 BTN 時，加到 7.6bb 比平跟多賺約 0.07bb。還有另一個尺寸可以繼續比較。','raise','bb')},
    {title:'身後少兩家，撞上大牌的機會少多少？',paragraphs:[
      '先挑出 QQ、KK、AA 和 AK。假設你拿 AQs，碰到這幾手牌都不輕鬆。第一步只看 UTG 和 LJ。扣掉你的兩張牌，列出他們能同時拿到的底牌，照開池和平跟的頻率加權，至少有一家拿到這幾手牌的機率約 16.75%。',
      '接著把牌發給身後還沒行動的人。你在 HJ，後面還有四家，加上 UTG 和 LJ，至少一個人拿到這幾手牌的機率約 22.4%。換到 BTN，剩約 19.6%。',
      '如果平跟後有人突然推，你還能重新決定。先擠壓到 7.6bb 才遇到反推，想棄牌就得放棄已經多放的 5.4bb。同樣是少遇到身後的大牌，對先加注的人也很有幫助。'
    ],chart:chart('已知你拿 AQs，對手當中至少一人有 QQ 以上或 AK 的機率',
      ()=>[['只看前兩家',pressure(tables(35)[0],0)],...across(35,id=>pressure(id,7-nodes[id].positions.indexOf(nodes[id].actor)))],
      '每張牌只能出現一次。前面棄掉的牌未知，試算忽略那些人的選牌。這裡算的是拿到大牌的機率，沒有假設拿到就一定跟注或全下。')},
    {title:'如果直接全下，位置還有什麼用？',paragraphs:[
      '直接推，自己已經不需要打翻牌了。可是身後有幾家還沒行動，仍然會影響這一步的 EV。拿 AQs 在 HJ 推約賺 0.99bb，到了 BTN 約賺 1.41bb，增加約 0.42bb。',
      '這一點很有意思。三種選擇裡，從 HJ 移到 BTN，增加最多的剛好是自己完全不會再做翻後決定的全下。除了剛才看到的大牌，前面兩家面對不同位置的擠壓，也可能用不同範圍繼續。'
    ],chart:chart('拿 AQs 直接推 35bb 比棄牌多賺多少？',
      ()=>across(35,id=>handEV(id,'AQs','RAI')),
      '到 BTN，直接推和加到 7.6bb 只差 0.001bb。約三分之一直接推，約三分之二加到 7.6bb。','jam','bb')},
    {title:'換成 AKo，還需要等到 BTN 才考慮推嗎？',paragraphs:[
      'AKo 在 HJ 直接推，已經比平跟多賺約半個盲注。AQs 在同一個位置，推反而比跟少賺約 0.14bb。',
      '大盲拿 AK 跟注全下，你拿 AKo，至少牌點一樣。換成 AQs，對手用同一張 A 也能做成頂對，踢腳還比你好。反過來，AQs 平跟進去，還能靠同花的潛力繼續打不少翻牌。手上這兩張牌決定了你有多想保留平跟。'
    ],chart:chart('先把加到 7.6bb 放一旁。推比平跟多賺多少？',
      ()=>['AKo','AQs'].flatMap(h=>across(35,id=>lead(id,h,'RAI','C')).map(([s,v])=>[h+' '+s,v])),
      '只比較兩個選項。AKo 推贏平跟，還要跟加到 7.6bb 比，才能決定要怎麼加。',null,'bb')},
    {title:'只把開池的人改成 UTG+1',paragraphs:[
      '現在 UTG 棄牌，UTG+1 開到 2.2bb，LJ 跟。前一桌開池約 253 組，這一桌約 280 組。LJ 的平跟也從約 83 組增加到 89 組。',
      '兩個人都多了一些牌。你拿 AQs，兩家至少一人有 QQ 以上或 AK 的機率從約 16.75% 降到 15.45%。這次固定你的位置，不需要再把身後的人數一起改掉。'
    ],chart:chart('只看開池者和 LJ，至少一人有 QQ 以上或 AK 的機率',
      ()=>openers.map((o,i)=>[o+' 開',pressure(tables(35,i)[0],0)]),
      '分母是兩家能同時拿到、又能走到這裡的所有底牌。兩家同時有大牌也只算一次。')},
    {title:'影響最明顯的是 CO',paragraphs:[
      '面對 UTG 開池，CO 的 AQs 還有約一半平跟。面對 UTG+1 開池，只剩 2.5%。坐在 BTN，本來就已經很少平跟。坐在 HJ，身後還有四家，仍有超過一半會跟。',
      '如果只想抓一個方便記的地方，先看 CO。自己身後還有 BTN 和兩盲，前面開池的人換一位，平跟和加注就可能換邊。'
    ],chart:chart('LJ 都有平跟，你拿 AQs 也跟注的比例',
      ()=>sides(35,id=>rate(id,'C','AQs')),
      '比較相同位置的上下兩列。面對 UTG+1，CO 多出來的加注還分成兩個尺寸。','call')},
    {title:'平跟率相差 45%，選錯會少賺多少？',paragraphs:[
      '在 CO 面對 UTG，跟注比加到 7.6bb 多約 0.002bb。改成 UTG+1 開池，加到 7.6bb 比平跟多約 0.025bb。這時直接推也跟加到 7.6bb 一樣賺。',
      '實戰如果一時忘記在哪一桌要多平跟，先找這個差距。跟或加的代價很接近，把 AQs 直接棄牌才會少賺超過一個盲注。'
    ],chart:chart('CO 拿 AQs，加到 7.6bb 比平跟多賺多少？',
      ()=>openers.map((o,i)=>[o+' 開',lead(tables(35,i)[1],'AQs','R7.6','C')]),
      '固定你在 CO、LJ 平跟、全桌 35bb。後面加深到 40bb，值得重新比較這三個動作。',null,'bb')}
  ]
});

const queens=['AQs','KQs'];
const onButton=tables(40)[2];
const compareQueens=f=>queens.map(h=>[h,f(h)]);
const facing=(classes)=>compareQueens(h=>percent(holdingShares(flat(onButton),h[0]+'sQs',x=>classes.includes(x)).either));

const ljFacingButton=['course-sq40-UTG-LJ-BTN-raise-flat','course-sq40-UTG-LJ-BTN-jam-flat'];
const king=withSqueezeStudy({
  id:'squeeze-lojack-king',title:'AQs 推 40bb 比 KQs 更賺，為什麼 AQs 平跟，KQs 卻每次都推？',
  nodeIds:[...focusIds(onButton,[40]),...ljFacingButton],focus:'KQs',holding:'KsQs',
  tags:[...tags,'40bb','AQs','KQs','阻擋效應'],
  intro:'UTG 開到 2.3bb，LJ 跟注，其餘的人棄牌到 BTN。你在 BTN 拿 K♠️Q♠️，會想直接推 40bb 嗎？如果只把 K♠️ 換成 A♠️ 呢？',
  question:'如果兩手牌全下都很賺，拿有 A 的那一手推，是不是更有把握？',
  feedback:'先比較兩手牌全下能賺多少，再分別看它們放棄平跟要付出多少代價。第二步會把順序整個反過來。',
  rule:'一手牌適不適合全下，要看這手牌全下比其他打法多賺多少。阻擋到什麼牌能幫忙解釋其中一部分，平跟可以留住哪些優勢也要一起算。',
  transfer:'如果 UTG 棄牌，換成 UTG+1 開到 2.3bb，LJ 照跟。在 BTN 看到 A♠️Q♠️，還要每次都跟嗎？',
  resolution:'這時加到 8bb 約賺 1.53bb，全下也有 1.52bb，兩個都比平跟的 1.50bb 多一點。換一個開池位置，AQs 就從每次都平跟變成兩個加注尺寸都用。',
  sections:[
    {title:'先看兩手牌最後怎麼打',paragraphs:[
      'UTG 開，LJ 跟，底池一共 7.1bb。BTN 拿 AQs 每次都跟 2.3bb，拿 KQs 卻每次都推 40bb。中間明明還有一個加到 8bb 的選項，這兩手牌都沒有用。',
      '如果把全下範圍當成一張依照牌力往下排的清單，在這裡就會碰到問題。KQs 有推，那為什麼同屬 suited broadway、點數還更高的 AQs 沒推？'
    ],chart:chart('面對 UTG 和 LJ，BTN 怎麼分配這兩手牌？',
      ()=>queens.flatMap(h=>[['平跟','C'],['加到 8bb','R8'],['全下','RAI']].map(([s,c])=>[h+' '+s,rate(onButton,c,h)])),
      '每三列是一手牌的三種打法。這兩手都沒有棄牌。',['call','raise','jam','call','raise','jam'])},
    {title:'只看全下，確實是 AQs 比較好',paragraphs:[
      '先假設你一定得推。拿 AQs 直接推，長期平均比棄牌多賺約 1.11bb。拿 KQs 也能賺約 0.76bb。',
      '兩手牌都能讓對手棄牌，也都有機會在被跟注時贏下底池。光是知道 AQs 推比 KQs 推多賺 0.35bb，還沒回答拿到 AQs 的時候要怎麼打。'
    ],chart:chart('BTN 直接全下的 EV',()=>compareQueens(h=>handEV(onButton,h,'RAI')),
      '這裡比較兩手不同的牌做同一件事。接著固定手牌，改變打法。','jam','bb')},
    {title:'把原本能賺的平跟放回來',paragraphs:[
      'AQs 只要跟 2.3bb，就能賺約 1.32bb。你如果推，反而少賺 0.21bb。KQs 平跟只有約 0.65bb，改成推可以多賺 0.11bb。',
      '兩手牌的全下 EV 差 0.35bb，平跟卻差了 0.67bb。AQs 在平跟這件事上領先得更多，所以才捨不得推。'
    ],chart:chart('都只跟 2.3bb，哪一手比較能利用位置？',()=>compareQueens(h=>handEV(onButton,h,'C')),
      'KQs 平跟也有正 EV。看到平跟會賺，也別漏掉比較全下這一步。','call','bb')},
    {title:'平跟進去，兩個人分別拿什麼牌？',paragraphs:[
      '把 UTG 的開池範圍和 LJ 的跟注範圍分開。拿 AQs 分別跟他們單挑，兩邊都有超過一半的勝率。KQs 對這兩個範圍都不到一半。',
      '翻牌有一張 Q，兩手都可能做成頂對，但 AQ 可以向 KQ 拿價值。你拿 KQ，對方有 AQ，翻牌同樣是 Q 高，底池越打越大就越難處理。'
    ],chart:chart('只留其中一位對手，各自單挑到攤牌的勝率',
      ()=>queens.flatMap(h=>[['UTG',origin(onButton),'R2.3'],['LJ',flat(onButton),'C']].map(([s,id,c])=>[h+' 對 '+s,percent(versus(id,h,c).eq)])),
      '分開看誰的範圍對你比較有利。兩個數字無法相加或平均成三人底池的勝率，平跟也還可能遇到盲位加注。')},
    {title:'K 擋到 KK，A 擋到 AA，誰擋到的 AK 比較多？',paragraphs:[
      '你拿一張 A，還剩三張 A 和四張 K，對手有十二組 AK。改拿一張 K，一樣是十二組。兩個人先後進底池，考慮他們各自的打法後，前面至少一人拿 AK 的機率也都接近一成。',
      '差最多的地方反而是口袋對。AQs 讓 AA 少了約一半，KQs 讓 KK 少了約一半。只看自己擋到一手很強的牌，兩邊都有理由推。'
    ],chart:chart('已知你的底牌，UTG 和 LJ 至少一人有這手牌的機率',
      ()=>[['AA'],['KK'],['AKo','AKs']].flatMap(g=>facing(g).map(([h,v])=>[h+' 遇 '+(g.length===1?g[0]:'AK'),v])),
      '把兩家可以同時拿到的牌按開池和平跟的比例加權。有人拿到大牌，和有人願意跟注 40bb，是兩個不同的問題。')},
    {title:'有一類牌，碰到 Q 反而讓你更傷',paragraphs:[
      '只看 AQ。你拿 AQs，前面至少一家也有 AQ 的機率約一成。你拿 KQs，只擋掉一張 Q，遇到 AQ 的機率增加到 12.6%。',
      '如果翻牌是 Q❤️7🔷2☘️，你拿 K♠️Q♠️，對手拿 AQ 連打兩槍。有位置可以晚一點做決定，但想在這個牌面就把頂對棄掉也很難。反向隱含賠率會影響這類牌平跟的價值。'
    ],chart:chart('兩個進底池的人當中，至少一人拿 AQ 的機率',()=>facing(['AQo','AQs']),
      '這是翻牌前的機率。看到一張 Q 之後，還要重新扣掉包含那張公牌的組合。')},
    {title:'只加到 8bb，會留下多少 AQ 願意跟？',paragraphs:[
      'AQs 加到 8bb 能賺約 1.25bb，比全下好，還是輸給平跟。KQs 加到 8bb 只賺約 0.50bb，三種選項裡排最後。',
      '比較兩盲和 UTG 都棄牌後的 LJ。你拿 K♠️Q♠️，加到 8bb 會留下約 2.6 組被你壓制的 KJs，卻也留下約 6.5 組壓制你的 AQ。直接推 40bb，KJs 全部棄牌，但 AQo 也全部棄牌，AQs 只剩約 1.6 組願意跟。'
    ],chart:chart('BTN 加到 8bb 的 EV',()=>compareQueens(h=>handEV(onButton,h,'R8')),
      '三種打法都要和同一手牌的其他選項比較。KQs 加到 8bb 比直接推少約 0.26bb。','raise','bb',0),
      comparison:comparison('拿 K♠️Q♠️ 擠壓，LJ 還會用哪些牌跟？',['LJ','加到 8bb','全下 40bb'],
        ()=>['AQo','AQs','KJs'].map(h=>[h,ljFacingButton.map(id=>combinations(id,'C',[h],'KQs')),'call']),
        '兩盲和 UTG 已經棄牌。先扣除你手上的 K 和 Q，再把 LJ 平跟開池、面對擠壓選擇跟注的頻率算進去。',{unit:'組',after:1})},
    {title:'往前移到 HJ，KQs 還要推嗎？',paragraphs:[
      '同樣是 UTG 開、LJ 跟。你坐 HJ，身後還有四家。KQs 的全下和平跟只差 0.003bb，兩個都用。到了 CO 和 BTN，推才比跟穩定多出約 0.1bb。',
      'AQs 在三個位置都偏好平跟。到了 BTN，推仍然比跟少賺 0.21bb。少了 CO 和 BTN 兩個可能跟注的對手，KQs 和 AQs 各自少冒多少風險？',
      '先假設你在 HJ 推。CO 只跟 JJ 以上和 AK，合計 40 組。你拿 K♠️Q♠️，KK、QQ 各少三組，AK 少四組，剩 30 組。換成 A♠️Q♠️，這次少的是 AA、QQ 和 AK，總數還是 30 組。CO 棄牌後，BTN 願意跟的牌也一樣，只是 AKo 約 89% 跟。',
      '先不估前面幾家拿走了哪些牌，排除 CO、BTN 和自己共用的底牌。這兩家至少一家跟注的機會，拿 KQs 和 AQs 都約 4.8%。少面對兩家的好處很接近，分出打法的關鍵還是 AQs 平跟能向更多弱 Ax 拿價值。'
    ],chart:chart('同一手牌，全下比平跟多賺多少？',
      ()=>seats.flatMap((s,i)=>queens.map(h=>[s+' '+h,lead(tables(40)[i],h,'RAI','C')])),
      '正數代表全下比較賺。接近零的微小差距可能受求解精度影響。',null,'bb')},
    {title:'如果改由 UTG+1 開池',paragraphs:[
      '現在把 AQs 留在手上，LJ 一樣跟注。只改開池位置，HJ 還是每次都平跟，CO 從每次跟變成約六成四跟，BTN 一次也不跟了。',
      '上面比較的是同一桌、不同手牌。這次換成同一手牌、不同對手。兩個方向都值得練，才不會記成 AQs 適合平跟、KQs 適合推就結束了。'
    ],chart:chart('LJ 平跟後，你拿 AQs 也平跟的比例',()=>sides(40,id=>rate(id,'C','AQs')),
      '每兩列比較同一個座位，先看是哪個位置的平跟最早開始減少。','call')},
    {title:'開池者移一位，對手的範圍變在哪裡？',paragraphs:[
      '你拿 A♠️Q♠️，面對 UTG 開池、LJ 跟注，至少一家有 QQ 以上或 AK 的機率約 17.2%。換成 UTG+1 開，降到 14.8%。想把底池打大的時候，現在比較少直接遇到這批牌。',
      '在 BTN，加到 8bb 和直接推都只比平跟多賺一點。回看這手牌，先抓兩個方向。對手開得越緊，AQs 越值得留下來平跟。對手開得比較寬，自己還在後位，就要把兩種加注都放回來比較。'
    ],chart:chart('拿 AQs，前面至少一家有 QQ 以上或 AK 的機率',
      ()=>openers.map((o,i)=>[o+' 開',pressure(tables(40,i)[0],0)]),
      '這裡固定 LJ 跟注、全桌 40bb。要知道對方真的跟注全下多少，還要往後看他的決定。')}
  ]
});

const depths=[40,50];
const later=tables(50,1)[2];
const repeatAt=f=>depths.map(d=>[d+'bb',f(d,tables(d)[2])]);
const deeperSeats=f=>seats.flatMap((s,i)=>depths.map(d=>[s+' '+d+'bb',f(tables(d)[i])]));
// Only UTG calls. Their open is already part of the pot, as is LJ's dead money.
const calledPot=(d,id)=>nodes[id].pot+2*d-2.3;
const againstOne=other=>{
  const eq=versus(origin(onButton),'KQs','R2.3').kept.find(v=>v.name===other).eq;
  return repeatAt((d,id)=>round(eq*calledPot(d,id)-d)).map(([s,v])=>[other+' '+s,v]);
};

const facingJam=['UTG','LJ'].map((_,i)=>depths.map(d=>i?'course-sq'+d+'-UTG-LJ-BTN-jam-flat':'sq-middle-'+d+'-UTG-BTN-UTG'));
const fifty=withSqueezeStudy({
  id:'squeeze-lojack-fifty',title:'從 40bb 加深到 50bb，KQs 還需要直接推嗎？',
  nodeIds:[...focusIds(later,depths),...facingJam.flat()],focus:'KQs',holding:'KsQs',
  tags:[...tags,'40bb','50bb','KQs','KQo','99'],
  intro:'50bb，UTG+1 開到 2.3bb，LJ 平跟，HJ 和 CO 都棄牌。你在 BTN 拿 K♠️Q♠️，三種打法賺得差不多。開池者往前一位換成 UTG，KQs 卻完全不推。先看同一桌從 40bb 加深到 50bb，差在哪裡？',
  question:'開池的尺寸一樣，LJ 跟進來的錢也一樣。多出來的 10bb，什麼時候才會真的影響你能贏多少、輸多少？',
  feedback:'先把全下之後的結果分兩種。大家都棄牌，你拿回來的錢沒變。有人跟注，多出來的籌碼才有機會從一個人手上跑到另一個人手上。',
  rule:'先算大家都棄牌時能贏多少，再算有人跟注時自己要冒多少風險。開池者的位置、身後還有幾家能跟注，都會影響全下的 EV。最後再和平跟、非全下 3bet 比較。',
  transfer:'全桌 50bb。改成 UTG+1 開到 2.3bb，LJ 跟。你在 CO 拿 KQs，看到 BTN 還會推將近一半，CO 可以直接比照辦理嗎？',
  resolution:'CO 沒有推。不過全下也只比平跟少約 0.007bb。移到 HJ，差距才擴大到 0.27bb。看到全下消失，還要分辨是在兩個很接近的打法裡選了別的，還是真的差了一截。',
  sections:[
    {title:'先固定 UTG 開池，把三個座位排在一起',paragraphs:[
      '先改成 UTG 開到 2.3bb、LJ 跟注。40bb，HJ 拿 KQs 約三分之一會推。前面都棄牌，換到 CO 或 BTN 拿 KQs，每次都推。',
      '開池者仍是 UTG，改成全桌 50bb，從 HJ 一路到 BTN，一次也不推了。圖裡第三桌是開場那手，UTG+1 開池，BTN 仍有 45.5% 全下。先固定 UTG 開池，看看多出來的 10bb 會怎麼影響決定。'
    ],range:{label:'LJ 平跟，BTN 拿 KQs。先換碼量，再換開池位置',hand:'KQs',after:0,
      ids:[onButton,tables(50)[2],later],labels:['40bb，UTG 開','50bb，UTG 開','50bb，UTG+1 開']},
      chart:chart('UTG 開、LJ 跟，各位置拿 KQs 直接全下的比例',
      ()=>deeperSeats(id=>rate(id,'RAI','KQs')),
      '同一個位置上下對照。兩桌都能平跟、加注或直接全下。','jam')},
    {title:'如果所有人都棄牌，你多贏了多少？',paragraphs:[
      '先算最簡單的結果。UTG 和 LJ 各放進 2.3bb，加上盲注和前注 2.5bb，一共 7.1bb。你推了 40bb，所有人都棄牌，就賺 7.1bb。',
      '推到 50bb，大家也都棄牌，你還是只賺 7.1bb。尺寸大了可能多打掉一些牌，可是每次成功能拿走的底池一樣大。'
    ],chart:chart('BTN 全下，其他人都棄牌時的淨利',
      ()=>repeatAt((d,id)=>nodes[id].pot),'自己推出去、沒人跟的籌碼會拿回來，沒有多賺這一筆。',null,'bb')},
    {title:'只讓 UTG 跟，先算一筆帳',paragraphs:[
      '現在兩盲棄牌，UTG 跟注，LJ 棄牌。40bb 那桌，兩個人各放進 40bb，加上 LJ 留下的 2.3bb 和盲注前注，最後底池 84.8bb。你拿出 40bb，要分回 47.17% 才能打平。',
      '到了 50bb，最後底池 104.8bb。原本那 4.8bb 占的比例變小，打平需要的勝率升到 47.71%。同一手牌被跟，差這一點會影響盈虧嗎？'
    ],chart:chart('假設只有 UTG 跟，BTN 從決定推的那一刻要有多少勝率才能打平？',
      ()=>repeatAt((d,id)=>percent(d/calledPot(d,id))),
      '單獨看確定被一家跟注的結果。要算推的整體 EV，還要放回大家棄牌和其他人跟注的機會。')},
    {title:'拿 99 和 AKo 各算一次',paragraphs:[
      'KQs 對 99 單挑約有 47.3% 勝率，介於兩個門檻之間。只被 99 跟注，推 40bb 約打平，推 50bb 就會小虧。這裡誰會拿 99 跟？兩盲棄牌，UTG 兩桌都不跟。等到 UTG 棄牌，LJ 面對 40bb 約九成跟，面對 50bb 也棄了。',
      '換成 AKo，這才是 UTG 在兩桌都會跟的牌。KQs 只剩約 29.8%。你跟對手各多放 10bb，新增的 20bb 平均只能分回約 6bb。自己出了 10bb，等於又多虧約 4bb。這才是遇到一手壓制你的牌，加深後代價會變大的原因。'
    ],chart:chart('BTN 全下，只被一手牌跟注，平均賺或虧多少？',
      ()=>['99','AKo'].flatMap(againstOne),
      '用單挑的估計勝率乘以最終底池，再扣掉自己的全下金額。兩種深度都沒把 99 算進 UTG 實際的跟注範圍。',null,'bb',0),
      comparison:comparison('BTN 拿 KQs 對上各家的跟注範圍，單挑有多少勝率？',['對手','40bb','50bb'],
        ()=>['UTG','LJ'].map((seat,i)=>[seat,facingJam[i].map(id=>versus(id,'KQs','C').eq),'call']),
        '兩盲棄牌後，先看 UTG，再看 UTG 棄牌後的 LJ。這裡只比較各自的跟注範圍，50bb 的 BTN 實際上不推 KQs。',{after:1})},
    {title:'把所有可能的回應放回來',paragraphs:[
      '回到完整的解。50bb 在 HJ 推 KQs，反而比棄牌少約 0.23bb。換成 CO 推已經能賺一點，到 BTN 推還有約 0.39bb。',
      '同樣多了 10bb，在 HJ 推少賺約 0.76bb，在 BTN 推少賺約 0.37bb。你在 HJ，身後的 CO、BTN 和兩盲都還沒行動，任何一家都可能有大牌。只看前面兩家的範圍，會漏掉這個差別。'
    ],chart:chart('同樣面對 UTG 和 LJ，KQs 直接推的 EV',
      ()=>deeperSeats(id=>handEV(id,'KQs','RAI')),
      '這裡才包含每一家可能做的決定。比較深度時，對手原本進底池的牌和接下來願意跟注的牌也可能一起變。','jam','bb')},
    {title:'多了 10bb，KQs 就只剩平跟嗎？',paragraphs:[
      '50bb 在 HJ，KQs 有約兩成二加到 9.2bb。到 CO 可以加到 8.1bb，有約四成四會加。到 BTN 用同一個尺寸，差不多一半加、一半跟。',
      '把兩種打法的 EV 放在一起，三個位置最多只差約 0.01bb。你原本靠全下讓別人棄牌，現在還能用較小的尺寸擠壓，對手平跟時也有同花和順子的機會。'
    ],chart:chart('50bb 拿 KQs，非全下加注比平跟多賺多少？',
      ()=>across(50,id=>lead(id,'KQs',nodes[id].actor==='HJ'?'R9.2':'R8.1','C')),
      'HJ 的加注尺寸和另兩個座位不同。這組數字很接近，混合比例也可能受求解精度影響。',null,'bb')},
    {title:'只把開池者往後移一位，例外就出現了',paragraphs:[
      'UTG 棄牌，UTG+1 開，LJ 一樣跟注。你在 HJ 拿 KQs 推 50bb，還是比平跟少賺約 0.27bb。到 CO 只差 0.007bb，到了 BTN，推和平跟幾乎一樣。',
      '你在 BTN 拿 KQs，前面兩人至少一家有 QQ 以上或 AK 的機率，從約 17% 降到 15%。換到比較寬的開池範圍、身後又只剩兩家，全下才重新有機會跟其他打法競爭。'
    ],chart:chart('50bb 對稱碼量，KQs 從平跟改成全下，EV 怎麼變？',
      ()=>sides(50,id=>lead(id,'KQs','RAI','C')),
      '數字越低代表放棄平跟越可惜。同一個座位先比較兩位開池者，再沿著 HJ、CO、BTN 往下看。',null,'bb')},
    {title:'這次在 BTN，真的要分三種打法？',paragraphs:[
      '對 UTG+1 開池，BTN 拿 KQs 約兩成平跟、三分之一加到 8.1bb、其餘直接推。三種打法的 EV 都在 0.68bb 左右，最大差距約 0.002bb。',
      '從 UTG 換成 UTG+1，全下從完全不用變成用了將近一半。要複習這手牌，最值得記的是對 UTG 開池推會少賺約 0.26bb。對 UTG+1 這三個選項很接近，沒有必要把四成多的全下當成一定得做到的頻率。'
    ],chart:chart('UTG+1 開池，LJ 跟注，BTN 拿 KQs 的選擇',
      ()=>[['平跟','C'],['加到 8.1bb','R8.1'],['全下','RAI']].map(([s,c])=>[s,rate(later,c,'KQs')]),
      '牌局工具預設停在這一桌。切換不同的牌，看看同樣的打法能不能沿用。',['call','raise','jam'])},
    {title:'兩張牌的點數不變，只拿走同花',paragraphs:[
      'KQs 跟 KQo 都擋住一張 K 和一張 Q，照理說遇到 KK、QQ 和 AK 的組合數很接近。可是這次 KQo 一推就虧約 0.60bb，跟 KQs 差了將近 1.28bb。',
      '對手跟注，兩手都要把五張公牌看完。同花多出來的勝率，這時能完整實現。手牌看起來只差一個花色，這麼大的底池，勝率稍微改變，就足以讓一個打法從賺錢變成虧錢。'
    ],chart:chart('面對 UTG+1 開、LJ 跟，BTN 推 50bb 的 EV',
      ()=>['KQs','KQo'].map(h=>[h,handEV(later,h,'RAI')]),
      '不同花色也會稍微改變對方能拿到的組合。KQo 的平跟和加到 8.1bb 都很接近棄牌。','jam','bb')}
  ]
});

export const lojackFlats=[ace,king,fifty];
