import {blindSqueeze} from './blind-squeeze.js';
import {comparison} from '../../lesson-comparison.js';
import {pct} from '../../frequency.js';
import {jointFolds} from '../../content/preflop/joint-folds.js';
import {versus} from '../../content/core/defence-ranges.js';
import {unit,grid,figure,gains} from './evidence.js';

// The two final LJ/HJ replies were already published with the original 30bb example.
function afterJam(open,pusher,seat){
  const prefix='sq30-'+open+'-HJ-'+pusher;
  if(prefix==='sq30-LJ-HJ-BTN'&&[open,'HJ'].includes(seat))return prefix+(seat===open?'-jam':'-jam-F');
  return prefix+'-push-'+seat;
}

function ninesFacingJam(pusher,after){
  const seats=pusher==='CO'?['BTN','SB','BB']:['SB','BB'];
  return comparison(pusher+' 推 30bb，各家拿 99 有多常跟注全下？',['開池',...seats,'開池者','HJ'],
    ()=>['UTG','UTG+1','LJ'].map(open=>[open,[...seats,open,'HJ'].map(seat=>
      pct(afterJam(open,pusher,seat),a=>a.code==='C','99')/100),'call']),
    '每一欄都假設全下之後，前面幾家已經棄牌。讀的是各自拿到 99 會怎麼選，不能把同一列的頻率相加。',{after});
}

export const fieldSqueeze=unit('core-squeeze',[
  {
    id:'squeeze-inside-nines',sources:'@squeeze-inside-nines squeeze-thirty-jacks squeeze-seats field-squeeze-menu',
    title:'30bb，一開一跟，CO 和 BTN 的 99 先看哪一家的範圍？',
    intro:'HJ 平跟 2.1bb，輪到 CO 拿 99。前面是 UTG 開池，99 每次都留後手。換成 UTG+1 開，大約兩成推。改成 LJ 開，就有將近七成推。開池尺寸和底池都一樣，先找出這兩家還有多少比你大的口袋對。',
    sections:[
      {title:'原本平跟的範圍越寬，大對子也可能越多',explains:['squeeze-seats'],
        paragraphs:[
          '先固定 UTG 開池，比較 LJ 跟注和 HJ 跟注。LJ 約 6.4% 平跟，HJ 約 8.6%。只數 TT 以上，LJ 留了約 8 組，HJ 卻有約 9 組。HJ 真的留下更多比 99 大的對子。',
          '但看到平跟後，要問的是這些牌占平跟範圍多少。算進自己手上的兩張 9 和對手行動以後，LJ 平跟有約 10% 是 TT 以上，HJ 平跟只有約 8.4%。',
          '所以不能單看 HJ 多留一組大對子就決定少推。他多跟的其他牌更多。CO 拿 99 推比平跟，前者少賺約 0.30bb，後者只少賺約 0.01bb。',
          '再固定 30bb 的 UTG 開、UTG+1 平跟，改看 TT。LJ 的跟注、加到 7.6bb 和推都賺約 1.65bb。換到 BTN，跟注升到 2.165bb，加到 7.4bb 卻有 2.357bb。位置越好，平跟能多賺，也要比較加注多賺多少。'
        ],range:grid('固定 UTG 開到 2.1bb，LJ 和 HJ 分別會拿什麼跟？','TT',{LJ:'d30-UTG-LJ-2',HJ:'d30-UTG-HJ-2'})},
      {title:'再固定 HJ 平跟，開池位置往後移',explains:['squeeze-thirty-jacks'],
        paragraphs:[
          '扣掉 CO 的兩張 9，前兩家至少一家拿 TT 以上的機率，UTG 開約 20%，UTG+1 開約 18%，LJ 開約 16%。這裡還沒加上後面的 BTN 和兩盲。',
          '拿 99 看三種入池方式。UTG 開池，平跟和加到 7.5bb 都賺約 1.12bb，推只少賺 0.012bb。UTG+1 開，三種都在 1.25bb 附近。到 LJ 開，加到 7.4bb 和推都能賺 1.98bb，平跟只剩 1.82bb。',
          '真正值得記住的是最後這一桌。對 LJ 加注有明顯優勢。加到 7.4bb 或推 30bb 仍然打平，沒有必要只因推的頻率高就認定另一種尺寸不對。往上看 TT 也一樣。雖然 TT 每次推，賺 3.84bb，加到 7.4bb 也有 3.83bb，只有平跟降到 3.06bb。',
          '換成 CO 平跟，BTN 的 JJ 也有值得留意的例外。開池位置從 UTG 移到 HJ，BTN 整體全下從 3.31% 增加到 4.30%，JJ 反而少推，改把更多組合加到 7.4bb。'
        ],range:grid('固定 HJ 平跟，CO 拿 99 面對三個開池位置','99',{UTG:'sq30-UTG-HJ-CO','UTG+1':'sq30-UTG+1-HJ-CO',LJ:'sq30-LJ-HJ-CO'})},
      {title:'CO 推 30bb，還沒行動的三家拿 99 都會跟嗎？',
        paragraphs:[
          '先換到對手的位置。還是 LJ 開池、HJ 平跟，現在 CO 推 30bb。假設沒有人先跟，99 在 BTN 每次棄牌，在小盲約四成會跟，到大盲每次跟。換成 TT，三家卻都會跟。',
          '第一個差別是價格。BTN 要放 30bb，小盲要補 29.5bb，大盲只要補 29bb。第二個差別是身後還有幾家能跟。BTN 跟了，後面還有兩盲、LJ 和 HJ。大盲跟了，只剩 LJ 和 HJ。',
          '當然，位置往後移也不保證跟注會賺。只把開池者換成 UTG+1，這三家拿 99 就都棄牌。即使在大盲，跟注也比棄牌少賺 1.017bb。換回 LJ 開池，跟注才多賺 0.094bb。',
          '回到 CO 拿 TT。LJ 開池這桌，不只 HJ，連 LJ 和大盲都願意拿 99 跟，TT 推還能向較小的對子拿價值。換成自己拿 99，六組 99 先被你擋掉五組，即使遇到剩下那一組，雙方的翻前勝率也都約一半。'
        ],range:grid('LJ 開池、HJ 跟，CO 推。按照行動順序看 99 和 TT','99',{
          BTN:'sq30-LJ-HJ-CO-push-BTN',SB:'sq30-LJ-HJ-CO-push-SB',BB:'sq30-LJ-HJ-CO-push-BB',
          LJ:'sq30-LJ-HJ-CO-push-LJ',HJ:'sq30-LJ-HJ-CO-push-HJ'
        }),comparison:ninesFacingJam('CO',2)},
      {title:'換到 BTN，為什麼平跟和推都更賺？',explains:['field-squeeze-menu'],
        paragraphs:[
          '改成 CO 棄牌，輪到 BTN 拿 99，身後只剩兩盲。跟剛才坐在 CO 相比，直接推少了一家可能拿 TT 以上跟注的對手。選擇平跟，則確定翻後有位置。',
          'LJ 開、HJ 跟，99 從 CO 移到 BTN，平跟多賺約 0.12bb，全下卻多賺約 0.30bb。推比跟的優勢從 0.16bb 擴大到 0.34bb。換成 UTG+1 開，兩個位置的 99 都是推和平跟接近打平。',
          '看不同碼量之前，先確認還能不能平跟。UTG 開池、UTG+1 跟，BTN 的 99 在 40bb 有 81% 平跟。到了 50bb，這份解不讓 BTN 平跟，99 每次都加到 8.1bb，卻只比棄牌多賺 0.085bb。不能把這兩桌記成碼量越深，99 就越想加注。',
          '再換到大盲，自己拿 99 面對 BTN 推。LJ 開池這桌，跟注和棄牌只差 0.005bb，約四成跟。換成 UTG 開池，跟注就比棄牌少賺 1.19bb。兩桌都只要補 29bb，真正改變的是 BTN 會拿哪些牌推，以及原先兩家可能留下的牌。'
        ],comparison:ninesFacingJam('BTN',3),range:grid('HJ 平跟、CO 棄牌，換成 BTN 拿 99','99',{UTG:'sq30-UTG-HJ-BTN','UTG+1':'sq30-UTG+1-HJ-BTN',LJ:'sq30-LJ-HJ-BTN'}),
        chart:figure('squeeze-inside-button',0,'從 CO 到 BTN，99 在三組對抗都更常推，但頻率差距並不等於選錯動作的 EV 損失。',1)},
      {title:'少面對一家，原來的兩家也會更常棄牌嗎？',
        paragraphs:[
          '假設身後都棄牌，輪回開池者。UTG 或 UTG+1 拿 AQo，不管誰推都棄。LJ 卻不同，遇到 CO 推會跟 78%，換成 BTN 推就全部跟。這次多留下來的是兩張高牌，99 對它還略微領先。',
          '固定自己拿 9♠️9🔷，把開池者和 HJ 的牌配在一起，排除共用的底牌。只看這兩家，從 CO 移到 BTN，三桌反而都稍微少棄了一點。以 LJ 開池為例，兩家都棄的機會從約 60% 降到 59%。',
          '所以在 BTN 推更賺，可以先從身後少一個人、被跟注時還有哪些牌能贏來理解。對手多拿一手 AQo 跟，和多拿一手 TT 跟，對 99 是兩回事。'
        ],range:grid('開池者面對 30bb 全下，AQo 到了哪個位置才會跟？','AQo',{
          'UTG 對 CO':'sq30-UTG-HJ-CO-push-UTG','UTG+1 對 CO':'sq30-UTG+1-HJ-CO-push-UTG+1',
          'LJ 對 CO':'sq30-LJ-HJ-CO-push-LJ','LJ 對 BTN':'sq30-LJ-HJ-BTN-jam'
        }),comparison:comparison('拿 99 推，開池者和 HJ 都棄牌的估計機率',['開池','CO 推','BTN 推'],
          ()=>['UTG','UTG+1','LJ'].map(open=>[open,['CO','BTN'].map(pos=>
            jointFolds(afterJam(open,pos,open),afterJam(open,pos,'HJ'),'9s9d')),'fold']),
          '只估這兩家的回應，沒加入其他玩家的底牌。UTG 開池時 CO 實際上不拿 99 推，這一格用來看全下的 EV 為什麼接近平跟。',{after:1})},
      {title:'BTN 拿 99 推到 30bb，哪一家會拿更小的對子跟？',
        paragraphs:[
          'LJ 開、HJ 跟，CO 棄牌。BTN 擠到 7.4bb 或全下，先輪到 SB 和 BB。假設兩盲都棄牌，才輪回 LJ。如果 LJ 也棄牌，就剩原本平跟的 HJ。這兩個位置面對同樣的全下，跟注範圍差在哪裡？',
          '先固定 BTN 拿 99。LJ 不會拿比 99 更小的對子跟注全下。等到 LJ 棄牌，HJ 卻會拿約 1.94 組 66 和 3.37 組 88 跟。兩手加起來占 HJ 跟注範圍約 21%。99 能向小對子拿價值，這桌要看的是 HJ。',
          '再看 AJs。LJ 和 HJ 各自面對 7.4bb，每次都跟。換成 30bb，兩家都棄牌。99 單挑 AJs 大約有 53% 勝率，雖然領先，對手仍有將近一半的機會反超。推能打掉兩張高牌，不讓它實現這部分 equity。',
          '把 AJs 換成 KQs。面對全下，LJ 每次棄牌，輪到 HJ 卻約有一半會跟。換成 88，LJ 仍然棄牌，HJ 卻約八成跟。兩家都要補 27.9bb，但 HJ 跟了就確定單挑，LJ 跟了還得等 HJ 決定。KQs 跟注和棄牌比，LJ 少賺 0.261bb，HJ 只差 0.024bb。HJ 拿 88 跟注更只差 0.001bb。這麼小的 EV 差可能包含收斂誤差。',
          '固定 BTN 拿 9♠️9🔷，依兩家實際拿到這一步的組合和棄牌頻率加權，排除彼此共用的牌。推 30bb 約有 59% 能讓這兩家都棄牌，擠到 7.4bb 只有約 36%。這個估計沒有把其他人棄掉的底牌算進去，也沒算兩盲跟注的情況。',
          '再把 99 換成 TT。牌更強，兩家都棄牌的機會怎麼反而降到約 56%？LJ 有 12 組 KTo、12 組 QTo，面對全下都棄牌。你拿 99，這 24 組全都還在。換成 TT，光這兩手就各少了 6 組可以打掉的牌。',
          '再看 HJ 願意跟注全下的牌。他平跟到這裡的 99 約有 3.64 組，TT 卻只有 1.74 組。自己拿 99，還會比拿 TT 擋掉更多 HJ 原本要跟注的對子。擋掉對手的跟注和擋掉對手的棄牌，對全下能不能直接拿走底池，影響剛好相反。',
          '回到 BTN 的 99。直接推打掉更多牌，怎麼兩種加注都賺 2.285bb？加到 7.4bb 沒有立刻拿下底池，還能帶著位置看翻牌，或等對方再推回來。只統計對手棄牌，會漏掉這一整段收益。'
        ],range:grid('兩盲都棄牌。先看 LJ，再看 LJ 棄牌後的 HJ','AJs',{
          'LJ 對 7.4bb':'sq30-LJ-HJ-BTN-raise','LJ 對全下':'sq30-LJ-HJ-BTN-jam',
          'HJ 對 7.4bb':'sq30-LJ-HJ-BTN-raise-F','HJ 對全下':'sq30-LJ-HJ-BTN-jam-F'
        }),chart:gains('跟注全下比棄牌多賺多少？',{
          'LJ KQs':['sq30-LJ-HJ-BTN-jam','KQs','C'],
          'HJ KQs':['sq30-LJ-HJ-BTN-jam-F','KQs','C'],
          'LJ 88':['sq30-LJ-HJ-BTN-jam','88','C'],
          'HJ 88':['sq30-LJ-HJ-BTN-jam-F','88','C'],
        },'這兩個位置的棄牌 EV 都是 +0.015bb。以 HJ 的 KQs 為例，跟注 EV 是 −0.009bb，扣掉棄牌的 +0.015bb 才是兩種打法的差距。',3),
        comparison:comparison('只看 LJ 和 HJ，兩家都棄牌的機會有多少？',['BTN','擠到 7.4bb','推 30bb'],
          ()=>['8','9','T'].map(rank=>[rank+rank,['raise','jam'].map(move=>{
            const id='sq30-LJ-HJ-BTN-'+move;
            return jointFolds(id,id+'-F',rank+'s'+rank+'d');
          })]),'只比較輪回 LJ 以後的兩家。三手牌推完都能打掉更多牌，並不保證推的 EV 最高。',{after:4,columnColors:['raise','jam']})},
      {title:'再往下看一對，88 更想保留位置',
        paragraphs:[
          '固定 UTG 開池、HJ 平跟。CO 的 88 平跟約賺 0.57bb，全下約賺 0.38bb。換到 BTN，平跟約賺 0.81bb，推卻只賺 0.18bb。',
          '看最後輪到 HJ 的情形。面對 CO 推，HJ 有 3.54 組 66 願意跟，換成 BTN 推，卻只剩 0.06 組。另一邊，願意跟的 88 從 1.28 組增加到 4.08 組。兩手跟注和棄牌的 EV 差都不到 0.03bb，這段頻率也可能受收斂誤差影響。',
          '拿 99，打 66 和 88 都是大對子打小對子，對 HJ 整段跟注範圍的估計勝率都在 47% 左右。自己拿 88 就不同了。原本最想看到的 66 幾乎消失，對方想跟的 88 又被你擋掉五種花色組合。少了一家能跟，不保證自己推更賺。',
          '再換成 LJ 開池、HJ 跟。BTN 的 88 有約四成加到 7.4bb，和平跟只差 0.001bb。直接推卻比平跟少賺 0.21bb。兩桌都不適合推，只有對 LJ 開池才經常加到 7.4bb。'
        ],chart:figure('squeeze-inside-button',4,'三個位置開池、HJ 平跟，88 推都比跟少賺。尤其到 BTN，平跟更有價值。'),
        range:grid('UTG 已棄牌，HJ 會跟多少 66？再點 88 看差別','66',{
          '面對 CO 推':'sq30-UTG-HJ-CO-push-HJ','面對 BTN 推':'sq30-UTG-HJ-BTN-push-HJ'
        },1),comparison:comparison('只剩 HJ 跟注，兩手對子的估計勝率',['手牌','CO 推','BTN 推'],
          ()=>['88','99'].map(h=>[h,['CO','BTN'].map(pos=>versus(afterJam('UTG',pos,'HJ'),h,'C').eq),'call']),
          '扣掉自己的底牌，以 HJ 的跟注組合加權。88 在這兩桌都不推，這個比較用來理解推的代價。',{after:2})}
    ],
    rule:'一開一跟，先看身後還有誰沒行動，再數開池和平跟兩家各自留下多少大對子。30bb，LJ 開池、HJ 平跟，BTN 拿 99 推能打掉兩家的 AJs，加到 7.4bb 也一樣賺。換成 88，反而要保留平跟，因為推會比平跟少賺 0.21bb。'
  },
  {
    id:'squeeze-middle-tens',sources:'@squeeze-middle-tens squeeze-middle-queens',
    title:'35 到 50bb，TT 和 QQ 退出全下範圍後，該平跟還是換尺寸？',
    intro:'LJ 開池，HJ 平跟，輪到 CO 拿 TT。35bb 幾乎每次全下，50bb 一次也不推。碼量加深後怕碰到大對子很合理，但把前面兩家的牌攤開看，50bb 遇到 JJ 以上的機會反而稍低。',
    sections:[
      {title:'先在 35bb 比較開池位置',
        paragraphs:[
          '每個位置都開到 2.2bb，HJ 平跟。CO 拿 TT，UTG 開池時約 45% 直接推，UTG+1 開約 59%，LJ 開約 99.5%。',
          '扣掉自己的兩張 T，前兩家至少一家拿 JJ 以上的估計機率從 14.7% 降到 13.1%、11.2%。較少遇到壓制自己的大對子，TT 被跟注時就比較有機會領先。',
          '不過面對 LJ 開池，TT 推比平跟多賺 0.763bb，加到 7.6bb 也多賺 0.759bb。最需要避免的是只平跟。加注到哪裡，對這手收益的影響小得多。'
        ],range:grid('固定 35bb 和 HJ 平跟，CO 的中對如何加注？','TT',{UTG:'br-d35-UTG-HJ-2-C','UTG+1':'br-d35-UTG+1-HJ-2-C',LJ:'br-d35-LJ-HJ-2-C'})},
      {title:'TT 推得更多，對手卻沒有更常棄牌',
        paragraphs:[
          '先假設 CO 推完，BTN 和兩盲都棄牌，輪到開池者回應。UTG 拿 99 每次都棄，LJ 拿 99 卻每次都跟。這六組比 TT 小的對子，讓 CO 拿 TT 推的時候多了一批可以拿價值的對象。',
          '如果開池者棄牌，才輪到 HJ。UTG 開池時，HJ 願意拿 4.56 組 99 跟到底。換成 LJ 開池，HJ 只剩 4.26 組，但仍然全部跟。兩桌的 AJs、KJs 面對全下都會棄牌。拿 TT 推，既能向小一級的對子拿價值，也能讓兩張高牌放棄反超的機會。',
          '固定 T♠️T🔷，把兩家不共用底牌的組合配在一起，算開池者和 HJ 都棄牌的機會。從 UTG 換成 LJ，估計從 63.4% 略降到 62.6%。這點差距很小，足以提醒我們，TT 更常推，不能解讀成對手更常棄。'
        ],range:grid('CO 推 35bb，先看開池者的 99，再看他棄牌後的 HJ','99',{
          'UTG 開池':'mid-35-UTG-HJ-CO-jam','UTG 棄，HJ':'mid-35-UTG-HJ-CO-jam-F',
          'LJ 開池':'mid-35-LJ-HJ-CO-jam','LJ 棄，HJ':'mid-35-LJ-HJ-CO-jam-F'
        }),comparison:comparison('CO 全下，開池者和 HJ 都棄牌的估計機率',['CO','UTG 開池','LJ 開池'],
          ()=>[['TT','TsTd'],['KQs','KsQs']].map(([h,cards])=>[h,['UTG','LJ'].map(open=>{
            const id='mid-35-'+open+'-HJ-CO-jam';
            return jointFolds(id,id+'-F',cards);
          }),'fold']),'只算原先入池的兩家。不含 BTN 或兩盲跟注的情形，也沒推算其他玩家棄掉哪些牌。',{after:2})},
      {title:'35bb，TT 推得更多，JTs、QJs 和 KQs 呢？',
        paragraphs:[
          '仍然是 HJ 平跟、CO 做決定。從 UTG 開池換成 LJ 開池，TT 推得更多，KQs 卻從每次都推降到約 53%。換 QJs，全下也從約 69% 降到 59%。JTs 在兩桌都不推。',
          '換成 LJ 開池後，HJ 多跟了哪些牌？拿 KJ 和 QJ 來看，TT 翻前雖然領先，卻得躲兩張高牌。KQs 遇到 KJ 就很不一樣。如果翻牌有一張 K，兩家都中頂對，KQs 還能靠踢腳優勢向 KJ 拿價值。對 LJ 開池，KQs 推和平跟剛好都賺 0.630bb，TT 推卻比平跟多賺 0.763bb。',
          '如果改成 CO 平跟、BTN 做決定，面對 LJ 開池，TT 每次都推，KQs 每次都跟，JTs 反而四成會推。KQs 平跟只比推多賺 0.002bb，JTs 也只差 0.001bb。實戰把兩手都拿去平跟，損失很小。反而要記得，剛才 CO 對 LJ 開池拿 TT，只平跟會少賺約 0.76bb。',
          '比較這兩組時，平跟方和自己都移了一個位置。想單看開池位置的影響，就在同一組裡比較 UTG 和 LJ。'
        ],range:grid('同一組裡只換開池者，依序看 TT、JTs、QJs 和 KQs','KQs',{
          'UTG 開 HJ 跟 · CO':'br-d35-UTG-HJ-2-C','LJ 開 HJ 跟 · CO':'br-d35-LJ-HJ-2-C',
          'UTG 開 CO 跟 · BTN':'br-d35-UTG-CO-2-C','LJ 開 CO 跟 · BTN':'br-d35-LJ-CO-2-C'
        }),chart:gains('35bb，直接推比平跟多賺多少？',{
          'CO TT 對 UTG':['br-d35-UTG-HJ-2-C','TT','RAI','C'],'CO TT 對 LJ':['br-d35-LJ-HJ-2-C','TT','RAI','C'],
          'CO JTs 對 UTG':['br-d35-UTG-HJ-2-C','JTs','RAI','C'],'CO JTs 對 LJ':['br-d35-LJ-HJ-2-C','JTs','RAI','C'],
          'BTN JTs 對 UTG':['br-d35-UTG-CO-2-C','JTs','RAI','C'],'BTN JTs 對 LJ':['br-d35-LJ-CO-2-C','JTs','RAI','C']
        },'CO 前面是 HJ 平跟，BTN 前面則是 CO 平跟。JTs 從推會明顯少賺，逐漸接近推跟打平。',2)},
      {title:'到 50bb，前兩家拿 JJ 以上的機會沒有同步增加',
        paragraphs:[
          'LJ 開到 2.3bb，HJ 平跟。前兩家至少一家有 JJ 以上的機會約 10.4%，比 35bb 那桌還低約 1%。只看 JJ，反而會以為大對子變多了。HJ 拿 JJ 平跟的比例從 20% 升到 28%，原本偶爾會平跟的 KK 和 AA 卻都改成每次 3bet。',
          '眼前的底池從 6.9bb 增加到 7.1bb，自己要推的籌碼卻多了 15bb。TT 這時推比平跟少賺約 0.09bb，換成加到 8.1bb 比平跟只多賺 0.007bb。對 UTG 和 UTG+1，全下甚至比平跟少賺約 0.72bb 和 0.44bb。',
          '多推 15bb，被跟注時要爭的底池也跟著變大。但願意跟 35bb 的牌，未必願意跟 50bb。只統計前面有多少 JJ 以上，還不能判斷哪些較弱的牌願意跟到最後。'
        ],chart:figure('squeeze-middle-tens',2,'正數是 CO 直接推比平跟多賺的 bb。三種開池位置都在 50bb 轉為負數。',1),
        range:grid('LJ 開池，先比較 HJ 的 JJ，再往上看 KK 和 AA。','JJ',{'35bb':'d35-LJ-HJ-2','50bb':'d50-LJ-HJ-2'})},
      {title:'50bb 的 TT 不推，還能加到 8.1bb 嗎？',
        paragraphs:[
          '看 50bb 這三張圖。TT 加到 8.1bb 和平跟的 EV 差都不到 0.01bb。平跟只要放 2.3bb。改成加到 8.1bb，多花 5.8bb，能向身後還沒行動的 BTN 和兩盲施壓。',
          '如果 BTN 棄牌、前面兩家跟注，你能在較大的底池裡有位置打翻後。如果有人推回來，手上還有 41.9bb 可以重新評估。換成 LJ 開、HJ 跟，CO 拿 AKs，推比平跟多賺 0.441bb。再加入第三個選項，加到 8.1bb 賺 4.802bb，比全下還多 0.415bb。只比較平跟和推，反而會錯過最賺的行動。'
        ],range:grid('固定 50bb 和 HJ 平跟，比較 8.1bb 與平跟','TT',{UTG:'br-d50-UTG-HJ-2-C','UTG+1':'br-d50-UTG+1-HJ-2-C',LJ:'br-d50-LJ-HJ-2-C'})},
      {title:'再拿大兩級的 QQ 看例外',explains:['squeeze-middle-queens'],
        paragraphs:[
          '改成 CO 棄牌，BTN 拿 QQ。UTG 開、HJ 跟，40bb 時推比非全下加注少賺約 0.14bb，50bb 反而打平，還有約四分之一直接推。',
          '若開池者是 UTG+1，50bb 的 QQ 就不直接推。非全下加注多賺約 0.24bb。原先 TT 擔心的 AJ、KJ，對 QQ 就只剩一張高牌。如果這些弱牌願意跟 8.1bb，QQ 比 TT 更願意讓它們看翻牌。再回到 UTG 開、HJ 跟，改拿 KK。推 50bb 賺 12.436bb，加到 8.1bb 卻賺 13.498bb。QQ 兩種加注打平，KK 推卻少賺超過 1bb。',
          'QQ 推能向誰拿價值？先看 UTG 開池那桌，兩盲都棄牌。UTG 拿 TT 跟 50bb，比棄牌少賺 0.73bb。等到 UTG 棄牌，HJ 平跟進來的 3.91 組 TT 卻都會跟，跟注多賺 0.82bb。兩人都要再補 47.7bb，但 HJ 補完就確定單挑。',
          '同一張 HJ 的表還有個例外。66 約 97% 跟，99 卻只跟約 9%。看看 BTN 推了哪些牌，只有 JJ、QQ、AKo 和 KQs。66 和 99 都落後 JJ、QQ，也都領先 AKo 和 KQs。從 66 換到 99，沒有多贏過任何一個對子。',
          '兩手跟注相對棄牌約為 +0.043bb 和 −0.079bb。不能光憑頻率就把 66 當成更好的跟注牌。這種低頻全下，細微的 EV 差還可能受到收斂誤差影響。換成 UTG+1 開，HJ 拿 66 全棄、99 全跟，原本的順序就倒過來了。'
        ],range:grid('BTN 推 50bb，開池者和最後的 HJ 怎麼跟？','TT',{
          'UTG 開池':'mid-50-UTG-HJ-BTN-jam','UTG 棄，HJ':'mid-50-UTG-HJ-BTN-jam-F',
          'UTG+1 開池':'mid-50-UTG+1-HJ-BTN-jam','UTG+1 棄，HJ':'mid-50-UTG+1-HJ-BTN-jam-F'
        },2),chart:figure('squeeze-middle-queens',1,'BTN 拿 QQ，這次用非全下加注作為基準。UTG 那一桌加深後，推的相對收益反而提高。')},
      {title:'同樣是 HJ 平跟，換成小盲的 QQ 和 KQs 怎麼分？',
        paragraphs:[
          '固定 50bb。UTG 開池、HJ 平跟，QQ 在 BTN 推和加到 8.1bb 同樣賺。讓 BTN 棄牌，改坐 SB 拿 QQ，直接推卻比加到 9.8bb 少賺 0.335bb。把開池者換成 UTG+1，兩個位置的 QQ 都偏好加注後留籌碼，直接推分別少賺 0.242bb 和 0.264bb。',
          '同一張表點 KQs。SB 不論面對 UTG 或 UTG+1 開池都直接推。以 UTG 開池為例，平跟能賺 0.623bb，加到 9.8bb 能賺 0.707bb，推卻有 0.886bb。這裡的 KQs 少了一個願意平跟的理由，跟進去之後翻後每一街都得先行動。',
          'KQs 擋掉了誰的大牌？UTG 原本有六組 KK、六組 QQ，現在各剩三組，AK 從 16 組減到 12 組。HJ 卻根本不會拿 KK 平跟。扣掉小盲的 K 和 Q，HJ 平跟的 QQ 從約 2.59 組減到 1.30 組，AKo 從 6.96 組減到 5.22 組。不能把前位開池的組數再套用一次。',
          '再看 AJ。假如對手願意跟到 9.8bb，卻會面對全下棄牌，QQ 可以向 AJ 拿價值。KQs 卻還落後 A 高，更希望直接打掉 AJ。這個判斷要分開看兩家面對兩種尺寸時實際會怎麼回應。'
        ],range:grid('50bb，HJ 平跟。從 QQ 切到 KQs，看 BTN 和 SB 的選擇','QQ',{
          'BTN 對 UTG':'br-d50-UTG-HJ-2-C-F','BTN 對 UTG+1':'br-d50-UTG+1-HJ-2-C-F',
          'SB 對 UTG':'br-d50-UTG-HJ-2-C-F-F','SB 對 UTG+1':'br-d50-UTG+1-HJ-2-C-F-F'
        }),chart:gains('QQ 推 50bb，跟加到 8.1bb 或 9.8bb 差多少？',{
          'BTN 對 UTG':['br-d50-UTG-HJ-2-C-F','QQ','RAI','R8.1'],'BTN 對 UTG+1':['br-d50-UTG+1-HJ-2-C-F','QQ','RAI','R8.1'],
          'SB 對 UTG':['br-d50-UTG-HJ-2-C-F-F','QQ','RAI','R9.8'],'SB 對 UTG+1':['br-d50-UTG+1-HJ-2-C-F-F','QQ','RAI','R9.8']
        },'負數表示推比非全下加注少賺。BTN 面對 UTG 開池時，兩種加注最接近。',1)},
      {title:'平跟的人變成 CO，KQs 在小盲也會想跟嗎？',
        paragraphs:[
          '50bb，CO 都是跟到 2.3bb。UTG 開池，SB 拿 KQs 每次直接推，推比平跟多賺 0.172bb。換成 LJ 開池，SB 雖然還是約八成推，這次平跟賺 0.965bb，推賺 0.964bb，兩者幾乎一樣。',
          '往前坐到 BTN，面對同一組 LJ 和 CO，KQs 反而每次全下。平跟能賺 1.032bb，比在 SB 好，但全下增加到 1.069bb，增加得更多。拿 QQ 則四桌都選擇加注後留籌碼。在 BTN 對 LJ，QQ 選 8.1bb 比推還多賺 0.793bb。',
          '拿到 QQ，先比兩種加注。拿到 KQs，先算放棄平跟的代價。最後換到開池者的位置，看看兩個人推一樣的 50bb，對手願意跟注的牌差在哪裡。'
        ],range:grid('50bb，改成 CO 跟。比較 KQs 和 QQ 的平跟與加注','KQs',{
          'BTN 對 UTG':'br-d50-UTG-CO-2-C','BTN 對 LJ':'br-d50-LJ-CO-2-C',
          'SB 對 UTG':'br-d50-UTG-CO-2-C-F','SB 對 LJ':'br-d50-LJ-CO-2-C-F'
        }),chart:gains('KQs 推 50bb，相對平跟的收益差多少？',{
          'BTN 對 UTG':['br-d50-UTG-CO-2-C','KQs','RAI','C'],'BTN 對 LJ':['br-d50-LJ-CO-2-C','KQs','RAI','C'],
          'SB 對 UTG':['br-d50-UTG-CO-2-C-F','KQs','RAI','C'],'SB 對 LJ':['br-d50-LJ-CO-2-C-F','KQs','RAI','C']
        },'KQs 的平跟有時已經很賺。直接推的比例很高，未必表示平跟會損失很多。',1)},
      {title:'都推 50bb，為什麼 UTG 的 TT 願意跟小盲？',
        paragraphs:[
          'UTG 開到 2.3bb，CO 平跟。等到 BTN 全下、兩盲棄牌，UTG 拿 TT 每次都棄，跟注少賺約 0.30bb。換成 BTN 棄牌、小盲推、大盲棄，UTG 卻約 84% 跟。兩次都要補 47.7bb，後面也都還有 CO。',
          '小盲推的時候，底池反而少了 0.5bb，因為他的盲注已經包含在 50bb 裡。差別出在推的範圍。BTN 只推 JJ、AKo、KQs，JJ 占了將近 27%。小盲也會推 JJ，甚至比 BTN 多推一組以上，但他推 KQs、AQs 的組數增加得更多，JJ 的占比反而降到約 24%。',
          '只算 TT 對這兩個全下範圍的勝率，約從 46.1% 升到 46.7%。實際上 CO 還能跟注，大盲棄掉的底牌也會影響結果。回到原解，跟小盲只比棄牌多賺 0.021bb。對手少推幾組同花大牌，TT 就可能又不適合跟了。',
          '再把 UTG 換成 LJ。現在不管誰推，輪到 LJ 拿 TT 都跟。邊界換成了 99，面對 BTN 每次棄，面對小盲約八成跟。先確認誰開、誰推，再看對方有多少全下是你領先的兩張高牌。'
        ],range:grid('CO 跟了 2.3bb。輪回開池者，先看 TT 再點 99','TT',{
          'UTG 對 BTN':'sq50-UTG-CO-BTN-push-UTG','UTG 對 SB':'sq50-UTG-CO-SB-push-UTG',
          'LJ 對 BTN':'sq50-LJ-CO-BTN-push-LJ','LJ 對 SB':'sq50-LJ-CO-SB-push-LJ'
        }),comparison:comparison('CO 平跟後，遇到 50bb 全下，哪一家的 TT 會跟？',['跟注方對誰','UTG 開池','LJ 開池'],
          ()=>[['SB','BTN'],['BB','BTN'],['BB','SB'],['開池者','BTN'],['開池者','SB']].map(([seat,pos])=>
            [seat+' 對 '+pos,['UTG','LJ'].map(open=>{
              const id='sq50-'+open+'-CO-'+pos+'-push-'+(seat==='開池者'?open:seat);
              return pct(id,a=>a.code==='C','TT')/100;
            }),'call']),'每格都假設沒有人先跟注全下。換成 LJ 開池，兩盲拿 TT 就都願意跟。',{after:2})}
    ],
    rule:'看到全下變少，先分辨哪些牌回到平跟，哪些牌仍然想加注。再看對手願意跟到多少。50bb 拿 QQ 加到 8.1bb，還能讓一些面對全下會棄牌的弱牌跟進來。'
  },
  {
    id:'squeeze-thirty-five-queen',sources:'squeeze-thirty-five-ace @squeeze-lojack-ace @squeeze-middle-jack-ten @squeeze-cutoff-queen squeeze-thirty-broadway field-squeeze-queens field-squeeze-ato squeeze-middle-jack squeeze-middle-suited',
    title:'35 到 50bb，BTN 的 suited broadway 靠什麼決定要不要擠壓？',
    intro:'35bb，HJ 平跟，CO 棄牌。BTN 拿 KQs，對 UTG 開池全部推，對 LJ 卻不再推。KJs 剛好反過來，對 UTG 只偶爾推，對 LJ 每次都推。兩手都有 K，先看平跟進去以後，哪一手多了可以拿價值的對象。',
    sections:[
      {title:'推的 EV 沒變，平跟的收益先變了',explains:['squeeze-thirty-five-ace'],
        paragraphs:[
          'UTG 開到 2.2bb，HJ 平跟。BTN 的 KQs 推 35bb 賺 0.724bb，平跟賺 0.624bb。換成 LJ 開池，推賺 0.725bb，平跟卻增加到 0.761bb。',
          '把自己的 KQ 扣掉，HJ 平跟的 KJ、QJ 從約 5 組增加到約 7.3 組。KQs 在有位置時碰到這些牌，雙方都中 K 或 Q，能向較弱的踢腳多拿價值。',
          'KJs 則沒有同樣的好處。面對 KJ 常會平分，遇到 KQ 還要擔心踢腳。兩手推的頻率往不同方向調整，不能只用同花 K 這個分類記憶。',
          '35bb，UTG 開、UTG+1 跟。拿 AQo 從 LJ 移到 BTN，身後還沒行動的人從五家減到兩家，平跟更常用。即使在 BTN 推有正 EV，也得扣掉原本能靠平跟或擠到 7.6bb 賺到的籌碼。'
        ],range:grid('35bb，固定 HJ 平跟，BTN 的 KQs 和 KJs','KQs',{UTG:'x-MTTGeneral-35.0-R2.2-F-F-C-F','UTG+1':'br-d35-UTG+1-HJ-2-C-F',LJ:'br-d35-LJ-HJ-2-C-F'})},
      {title:'同樣有位置，怎麼 AQs 在 BTN 更少平跟？',explains:['squeeze-lojack-ace','field-squeeze-queens'],
        paragraphs:[
          '換成 UTG 開、LJ 跟，依序比較 HJ、CO 和 BTN。拿 AQs 平跟的收益一路從 1.13bb 增加到約 1.34bb，平跟頻率卻從九成降到不到 1%。',
          '因為加到 7.6bb 的收益從約 1.13bb 增加到 1.42bb，推也從 0.99bb 增加到約 1.41bb。把前兩人和還沒行動的人一起算，估計至少一家拿 QQ 以上或 AK 的機會從約 22% 降到 20%。',
          '平跟變好，並不妨礙加注變得更好。拿到手牌後往後移一個位置，要比較的是兩種行動誰增加得更多。',
          '再看另一組 40bb 的牌局。HJ 平跟到 2.3bb，輪到 CO。若是 UTG 開，AQs 平跟賺 1.294bb，推只有 1.075bb。換 UTG+1 開，平跟升到 1.467bb，全下也追到約 1.48bb。全下跟著增加到三成多，卻只比跟注多賺約 0.01bb。'
        ],chart:figure('squeeze-lojack-ace',2,'對照 AQs 的平跟收益。到了 BTN，加到 7.6bb 和推都比平跟多賺約 0.07bb。')},
      {title:'LJ 平跟，從 HJ 移到 BTN，KQs 少面對哪兩家？',explains:['squeeze-lojack-king','squeeze-lojack-fifty'],
        paragraphs:[
          '先固定 UTG 開到 2.3bb、LJ 平跟。40bb 的 HJ 拿 KQs，平跟能賺 0.532bb，推能賺 0.529bb。讓 HJ、CO 都棄牌，換 BTN 拿同一手。平跟提高到 0.650bb，推卻提高到 0.757bb。這回全下才有明顯優勢。',
          'HJ 推完，CO、BTN 和兩盲都能跟。BTN 推完，前兩個位置已經棄牌。反過來想，如果只是平跟，BTN 已經確定有位置，HJ 還可能被 CO 或 BTN 加注。把兩種打法分開算，平跟多賺 0.118bb，全下多賺 0.228bb。',
          '同一桌的 BTN 拿 AQs，推能賺 1.107bb，比 KQs 推還賺，卻每次都平跟。為什麼？AQs 平跟本來就能賺 1.321bb。扣掉自己的 A，LJ 平跟的 AJs、AJo、ATs 加起來還有 7.32 組。平跟讓這些牌一起看翻牌，兩人都中頂對時，你有機會向較弱的踢腳拿價值。換成 KQs，就算中 K 或 Q，還得擔心 AK、AQ。',
          '到了 50bb，UTG 和 LJ 仍然各放 2.3bb。HJ 和 BTN 拿 KQs 都不再推。HJ 推比跟少賺 0.823bb，BTN 少賺 0.259bb。全下要多冒 10bb 的風險，對手棄牌時能直接拿到的仍然只有 7.1bb。不過 BTN 還可以加到 8.1bb，賺 0.646bb，跟平跟的 0.648bb 幾乎相同。',
          '不能把這句話延伸成 50bb 的 KQs 一律不推。只把開池者換成 UTG+1，LJ 仍然跟。BTN 拿 KQs 約 46% 推，平跟、加到 8.1bb、推卻都賺約 0.68bb。拿 JTs 就不同，平跟能賺 0.294bb，推要虧 0.942bb。實戰優先區分這兩手。'
        ],range:grid('UTG 開、LJ 跟，固定 KQs 交叉比較位置和碼量','KQs',{
          '40bb HJ':'br-d40-UTG-LJ-2-C','40bb BTN':'br-d40-UTG-LJ-2-C-F-F',
          '50bb HJ':'br-d50-UTG-LJ-2-C','50bb BTN':'br-d50-UTG-LJ-2-C-F-F'
        }),chart:gains('KQs 直接推比平跟多賺多少？',{
          '40bb HJ':['br-d40-UTG-LJ-2-C','KQs','RAI','C'],'40bb BTN':['br-d40-UTG-LJ-2-C-F-F','KQs','RAI','C'],
          '50bb HJ':['br-d50-UTG-LJ-2-C','KQs','RAI','C'],'50bb BTN':['br-d50-UTG-LJ-2-C-F-F','KQs','RAI','C']
        },'40bb 兩個位置都能加到 8bb。50bb 的 HJ 可以加到 9.2bb，BTN 則是 8.1bb。',1)},
      {title:'開池者的跟注率都在 16% 左右，KQs 被跟注時的勝率卻不同',
        paragraphs:[
          '40bb，UTG 開池、LJ 平跟。HJ 推或 BTN 推，一路棄牌回到 UTG，他都只拿 JJ 以上和 AK 跟。從 HJ 移到 BTN，少了身後兩個可能跟注的人，卻沒有多打掉 UTG 的牌。',
          '只把開池者換成 UTG+1。面對 BTN 推，他還會跟六組 TT 和少部分 AQs。跟注率卻只從 15.8% 升到 16.0%，因為開池的牌也從約 253 組增加到 289 組。',
          '拿 K♠️Q♠️ 再算一次。UTG 的跟注剩 30 組，UTG+1 多出的六組 TT 卻完全沒被擋到。KQs 對 AK，中一對 K 還是輸踢腳，對 TT 卻有兩張高牌。只看單挑開池者的跟注範圍，估計勝率從 29.4% 增加到 32.2%。',
          '加深到 50bb，UTG 開池、LJ 平跟。面對 BTN 全下，兩盲拿 AKo 都棄，UTG 卻每次都跟。同樣一手牌，兩盲要補 49.5bb 或 49bb，還得等開池者回應。UTG 只要補 47.7bb，身後也只剩 LJ。',
          '甚至連兩盲的 AKo 都能打掉，BTN 拿 KQs 怎麼還是不推？UTG 的跟注範圍完全沒變。如果只跟他的 AKo 單挑，你多投入 10bb，平均只能從多出的 20bb 拿回約 6bb。'
        ],range:grid('LJ 平跟、BTN 全下，兩盲都棄牌。追蹤開池者的 TT','TT',{
          '40bb UTG':'sq-middle-40-UTG-BTN-UTG','40bb UTG+1':'sq-middle-40-UTG+1-BTN-UTG+1',
          '50bb UTG':'sq-middle-50-UTG-BTN-UTG','50bb UTG+1':'sq-middle-50-UTG+1-BTN-UTG+1'
        },1),comparison:comparison('LJ 平跟後，三個位置拿 AKo 有多常跟注全下？',['誰開、誰推','SB','BB','開池者'],
          ()=>[[40,'UTG','HJ'],[40,'UTG','BTN'],[40,'UTG+1','BTN'],[50,'UTG','BTN'],[50,'UTG+1','BTN']]
            .map(([d,open,pos])=>[d+'bb '+open+'、'+pos,['SB','BB',open].map(seat=>{
              const id='sq-middle-'+d+'-'+open+'-'+pos+'-'+seat;
              return pct(id,a=>a.code==='C','AKo')/100;
            }),'call']),'每一欄都假設全下後，行動到自己之前沒人跟注。輪回開池者時，後面還有 LJ。',{after:2})},
      {title:'固定 HJ 平跟，QJs 什麼時候值得推 50bb？',explains:['squeeze-thirty-broadway'],
        paragraphs:[
          '回到 BTN，現在改看 50bb。UTG 開到 2.3bb，HJ 平跟，CO 棄牌。拿 QJs 平跟能賺約 0.28bb，加到 8.1bb 也差不多，直接推卻比棄牌少賺約 0.05bb。',
          '換成 LJ 開池，QJs 推約 77%，但推只比跟多賺 0.003bb。期待對手棄牌的同時，還要把自己放棄的平跟 EV 算進去。能跟著進去看翻牌，又有位置，跟注本來就能賺約 0.43bb。',
          '再往下看 J9s。面對 LJ 和 HJ，平跟與棄牌只差 0.001bb，推卻要虧 1.18bb。同樣擋到 JJ，J9s 遇到較大的 Jx 會輸踢腳，還少了一張能贏過 TT 的 Q。',
          '把碼量減到 30bb，UTG+1 開池、LJ 跟，HJ 拿 KJs 約 87% 平跟，QJs 卻願意直接推。翻牌 J♠️6🔷2☘️，KJs 可以向 LJ 的 QJs、JTs 拿價值，換成 QJs 就少了一種踢腳比自己弱的 Jx。'
        ],range:grid('50bb，HJ 跟、CO 棄，BTN 的 QJs 和 J9s 怎麼打？','QJs',{'UTG 開':'br-d50-UTG-HJ-2-C-F','UTG+1 開':'br-d50-UTG+1-HJ-2-C-F','LJ 開':'sq50-LJ-HJ-BTN'},1)},
      {title:'35bb，換成 CO 平跟 KQs，面對 BTN 推要跟嗎？',
        paragraphs:[
          '先把開池位置從 UTG 換成 LJ，兩桌都開到 2.2bb。CO 跟，BTN 推，兩盲和開池者都棄牌。CO 再補 32.8bb，就能打 74.7bb 的底池，約需 43.9% 勝率。',
          '拿 K♠️Q♠️，先數 BTN 會推多少被你壓制的 KJs、QJs 和 KTs。扣掉自己手上的兩張牌，UTG 開池時合計只有 3.09 組，換成 LJ 就有 6.38 組。可是會壓制你的 AQo 也從 3.51 組增加到 7.88 組。',
          '把其餘的牌一起算進去，單看 KQs 對 BTN 全下範圍的勝率，兩桌估計是 41.4% 和 43.9%。這個算法沒考慮其他人棄掉哪些牌，卻可以看出 KQs 在第二桌已經很接近跟注門檻。',
          '對照原解。UTG 開池時，CO 跟注比棄牌少賺 1.685bb。換成 LJ 開池，CO 約 97% 跟，卻只多賺 0.065bb。若對手很少拿 KJs、KTs 擠壓全下，這麼小的優勢很容易消失。'
        ],range:grid('BTN 推 35bb，先看開池者，再看他棄牌後的 CO','KQs',{
          'UTG 開池':'mid-35-UTG-CO-BTN-jam','UTG 棄，CO':'mid-35-UTG-CO-BTN-jam-F',
          'LJ 開池':'mid-35-LJ-CO-BTN-jam','LJ 棄，CO':'mid-35-LJ-CO-BTN-jam-F'
        },2)},
      {title:'回到 BTN，沿著 QJs、JTs 往下看',explains:['field-squeeze-ato'],
        paragraphs:[
          'LJ 開到 2.2bb、CO 跟，BTN 拿 JTs，35bb 約四成推。推比平跟少賺 0.001bb，兩種幾乎一樣。40bb 改開到 2.3bb，JTs 就不再推。平跟賺 0.192bb，加到 8.1bb 也有 0.188bb。50bb 推只賺約 0.01bb，平跟卻賺約 0.37bb。',
          'QJs 不一樣。40bb 推比跟多賺 0.079bb，但加到 8.1bb 比跟少賺 0.173bb。這一手全下才比平跟更賺。換成 KQs，推和平跟都賺 0.891bb，加到 8.1bb 卻只賺 0.669bb。',
          '兩個尺寸給 CO 的賠率差多少？假設兩盲和 LJ 都棄牌，BTN 加到 8.1bb，CO 補 5.8bb 就能打 21bb 的底池，翻後還有 31.9bb。換成 BTN 直接推，CO 得補 37.7bb，跟注後底池 84.8bb，需要約 44.5% 勝率。前一種雖然只要補進底池的約 28%，但還得看翻後能實現多少 equity。',
          '固定 40bb，按 LJ 開池、CO 平跟的組合加權，排除和自己以及彼此共用的牌。拿 J♠️T♠️，前面至少一家有 QQ 以上或 AK 的機會約 15.3%。拿 Q♠️J♠️，減到 13.9%。拿 K♠️Q♠️，只剩 10.7%。KQs 擋掉最多強牌，卻只有約 24% 全下。別忘了 KQs 平跟本來就比 QJs 多賺 0.439bb。這裡數的是前兩家已經入池的牌，還不能當成他們跟注全下的範圍。',
          '再看 35bb 的 Q9s。BTN 約 93% 加到 7.6bb，但只比平跟多賺 0.001bb。QTs 雖然更強，平跟卻已經能賺 0.218bb，比加到 7.6bb 多賺 0.063bb，於是每次平跟。',
          '40bb，HJ 開、CO 跟，BTN 拿 ATo 有 51% 加到 7.3bb，AJo 則是 55.5%。兩手加注看起來差不多，但 CO 還有 57.5% 的 ATo 先平跟。兩邊一起中 A，AJo 能多向一批 ATo 拿價值。'
        ],range:grid('LJ 開池、CO 平跟，BTN 的 JTs 和 QJs','QJs',{'35bb':'br-d35-LJ-CO-2-C','40bb':'br-d40-LJ-CO-2-C','50bb':'br-d50-LJ-CO-2-C'}),
        chart:gains('40bb，BTN 選擇加到 8.1bb 或全下，比平跟多賺多少？',{
          'JTs 加到 8.1':['br-d40-LJ-CO-2-C','JTs','R8.1','C'],'JTs 全下':['br-d40-LJ-CO-2-C','JTs','RAI','C'],
          'QJs 加到 8.1':['br-d40-LJ-CO-2-C','QJs','R8.1','C'],'QJs 全下':['br-d40-LJ-CO-2-C','QJs','RAI','C'],
          'KQs 加到 8.1':['br-d40-LJ-CO-2-C','KQs','R8.1','C'],'KQs 全下':['br-d40-LJ-CO-2-C','KQs','RAI','C']
        },'固定 LJ 開到 2.3bb、CO 平跟。JTs 兩種加注都沒贏過平跟，QJs 則只有直接推更賺。',1)},
      {title:'40bb，QJs 加到 8.1bb 留下哪些牌？',
        paragraphs:[
          '先假設兩盲都棄牌。BTN 加到 8.1bb，LJ 拿 KQs 每次都繼續，約 38% 還會推回來。如果 LJ 棄牌，CO 拿 KQs 每次都跟。再點 AJs，兩個位置也都不會棄牌。換成 BTN 推 40bb，這兩手在兩個位置卻都棄牌。',
          'QJs 遇到 KQs、AJs，中 Q 或 J 都可能輸踢腳。加到 8.1bb 留下這些牌，還得考慮反向隱含賠率。直接推能打掉它們。不過也有推不掉的牌。LJ 拿 88 會棄，輪到 CO 的 4.14 組 88 卻全部跟。',
          '用兩家實際的棄牌範圍再看一次。BTN 拿 KQs 推，比拿 QJs 推還容易讓兩家都棄牌。KQs 卻更少推，因為平跟本來就能賺約 0.89bb，QJs 只有約 0.45bb。'
        ],range:grid('LJ 開到 2.3bb，CO 跟。兩家面對哪個尺寸才會棄掉 KQs？','KQs',{
          'LJ 對 8.1bb':'mid-40-LJ-CO-BTN-raise','LJ 對全下':'mid-40-LJ-CO-BTN-jam',
          'CO 對 8.1bb':'mid-40-LJ-CO-BTN-raise-F','CO 對全下':'mid-40-LJ-CO-BTN-jam-F'
        }),comparison:comparison('兩盲棄牌後，LJ 和 CO 都棄牌的機會有多大？',['BTN','加到 8.1bb','推 40bb'],
          ()=>[['JTs','JsTs'],['QJs','QsJs'],['KQs','KsQs']].map(([h,cards])=>[h,['raise','jam'].map(move=>{
            const id='mid-40-LJ-CO-BTN-'+move;
            return jointFolds(id,id+'-F',cards);
          })]),'依開池、平跟和各自的棄牌頻率加權，排除自己和對手共用的牌，沒有推算先前棄牌者拿走哪些牌。',{after:1,columnColors:['raise','jam']})},
      {title:'同樣約 13% 平跟，還有哪些差別？',explains:['squeeze-cutoff-queen','squeeze-cutoff-blind'],
        paragraphs:[
          '固定 50bb 和 CO 平跟。UTG、UTG+1、LJ 依序開池，CO 的平跟率都約 12% 到 13%。BTN 拿 QJs，前兩桌都不推，最後一桌卻每次推。',
          '扣掉 Q♠️J♠️，前兩家至少一家有 QQ 以上或 AK 的機會約從 19% 降到 13%。QJs 對 CO 平跟範圍的 equity 仍然在 46% 到 47%，對開池方卻從約 42% 升到 46%。看 JTo 就能理解其中一個原因。UTG 只有約 6% 開池，UTG+1 約 36%，到 LJ 已經約 89%。後位多開了不少被 QJs 壓制的牌。',
          '所以只查 CO 跟得多不多，還看不出差異。UTG 開池時 QJs 推只賺約 0.05bb，平跟還有 0.34bb。換成 UTG+1，推能賺 0.31bb，平跟和加到 8.1bb 都賺約 0.37bb。再換成 LJ，推才有約 0.63bb，超過平跟的 0.55bb。',
          '回到 UTG+1 開、CO 平跟那一桌。BTN 不推 QJs，假如 BTN 棄牌，輪到 SB 拿 QJs 卻約 78% 會推。頻率差很大，SB 推能賺 0.418bb，平跟也有 0.414bb。值得注意的是位置改變之後，全下追上了平跟。兩種打法只差 0.004bb，實戰不需要刻意湊到八成全下。'
        ],chart:figure('squeeze-cutoff-queen',5,'固定 50bb，CO 平跟率接近，但兩家合計遇到強牌的機會仍會隨開池位置改變。'),
        range:grid('固定 50bb，每人都開到 2.3bb。找出 JTo、QTo 和 J8s。','JTo',{UTG:'c50-UTG','UTG+1':'c50-UTG+1',LJ:'c50-LJ'},1)}
    ],
    rule:'想保留位置，先找平跟範圍內被你壓制的牌。想改推，則看前兩家一起留下多少強牌、後面還有多少人。最後比較同一手牌平跟和推的 EV，suited broadway 的相對強弱會隨兩家範圍改變。'
  },
  ...blindSqueeze
]);
