import {blindSqueeze} from './blind-squeeze.js';
import {lastCaller} from './squeeze-last-call.js';
import {comparison} from '../../lesson-comparison.js';
import {pct} from '../../frequency.js';
import {jointFolds} from '../../content/preflop/joint-folds.js';
import {buttonJamFifty} from '../../content/preflop/squeeze-middle-evidence.js';
import {versus} from '../../content/core/defence-ranges.js';
import {unit,grid,figure,gains,distribution} from './evidence.js';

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
          '扣掉自己的底牌，以 HJ 的跟注組合加權。88 在這兩桌都不推，這個比較用來理解推的代價。',{after:2})},
      {title:'LJ 已經跟了，HJ 拿 99 怎麼反而要棄？',
        paragraphs:[
          '換你在 HJ 拿 99 平跟，BTN 推 30bb，兩盲棄牌。LJ 棄牌時，你補 27.9bb 爭 64.6bb，需要約 43.2% 勝率。LJ 跟了，最後的底池變成 92.5bb，只要約 30.2% 就能跟。',
          '需要的勝率降低了，99 跟注卻從比棄牌多賺 2.11bb 變成少賺 2.98bb。原本只要贏 BTN，現在還得贏 LJ。LJ 只跟 99 以上、AQ 和 AK。你手上有兩張 9，LJ 的 99 只剩一組，其他願意跟的口袋對都比你大。',
          '換成 TT，LJ 六組 99 都還在，BTN 也有約五組 99 會推。這時跟注多賺 2.09bb。再把 LJ 換成 UTG。UTG 只跟約兩組 99，AQo 全棄，BTN 也只剩約一組半的 99 會推。這次連 TT 跟注都少賺約 2bb。'
        ],range:grid('BTN 推 30bb，輪到 HJ。比較 99 和 TT','99',{
          'LJ 棄牌':'sq30-LJ-HJ-BTN-jam-F','LJ 跟注':'sq30-LJ-HJ-BTN-open-calls',
          'UTG+1 跟注':'sq30-UTG+1-HJ-BTN-open-calls','UTG 跟注':'sq30-UTG-HJ-BTN-open-calls'
        },1),chart:gains('開池者跟注全下，HJ 拿 TT 跟注比棄牌多賺多少？',{
          'LJ 跟 CO':['sq30-LJ-HJ-CO-open-calls','TT','C'],'LJ 跟 BTN':['sq30-LJ-HJ-BTN-open-calls','TT','C'],
          'UTG+1 跟 CO':['sq30-UTG+1-HJ-CO-open-calls','TT','C'],'UTG+1 跟 BTN':['sq30-UTG+1-HJ-BTN-open-calls','TT','C'],
          'UTG 跟 CO':['sq30-UTG-HJ-CO-open-calls','TT','C'],'UTG 跟 BTN':['sq30-UTG-HJ-BTN-open-calls','TT','C']
        },'假設 CO 或 BTN 推之後，一路棄牌回到開池者。換成誰推都一樣，只有 LJ 跟注時，HJ 的 TT 才適合跟。',2)},
      {title:'換成盲位先跟，TT 還能跟到底嗎？',
        paragraphs:[
          'LJ 開、HJ 跟、CO 推 30bb，BTN 棄牌。小盲棄牌，大盲連 99 都跟。小盲跟了，大盲卻只跟 JJ 以上和 AKs，拿 TT 跟注會少賺 1.94bb。',
          '改成小盲棄牌、大盲跟注，輪回 LJ。小盲只會拿約 2.4 組 99 跟，大盲卻會跟滿六組。LJ 拿 TT 有更多機會對上 99，也只要再補 27.9bb，跟注比棄牌多賺 0.25bb。',
          '實戰拿中對，看到有人先跟，除了重算底池賠率，也要看他願意拿幾組更小的對子跟注。最後再看身後還有誰能跟。像這裡 LJ 跟了，還得等 HJ 決定，連最後有幾家攤牌都還不確定。'
        ],range:grid('LJ 開、HJ 平跟。小盲先跟就看 BB，大盲先跟就看 LJ','TT',{
          'CO 推，輪到 BB':'sq30-LJ-HJ-CO-small-calls','CO 推，輪到 LJ':'sq30-LJ-HJ-CO-big-calls',
          'BTN 推，輪到 BB':'sq30-LJ-HJ-BTN-small-calls','BTN 推，輪到 LJ':'sq30-LJ-HJ-BTN-big-calls'
        },1)}
    ],
    rule:'一開一跟，先看身後還有誰沒行動，再看開池和平跟兩家各自會拿哪些小對子跟注。30bb，LJ 開、HJ 跟，BTN 拿 99 推，兩盲棄牌。LJ 棄牌時，BTN 還能向 HJ 的 88 拿價值。LJ 一跟，HJ 連 99 都會棄。'
  },
  {
    id:'squeeze-middle-tens',sources:'@squeeze-middle-tens squeeze-middle-queens',
    title:'35 到 50bb，TT 和 QQ 退出全下範圍後，該平跟還是換尺寸？',
    intro:'LJ 開池，HJ 平跟，輪到 CO 拿 TT。35bb 幾乎每次全下，50bb 一次也不推。碼量加深後怕碰到大對子很合理，但把前面兩家的牌攤開看，50bb 遇到 JJ 以上的機會反而稍低。',
    sections:[
      {title:'先在 35bb 比較開池位置',
        paragraphs:[
          '35bb，開到 2.2bb，HJ 平跟。從 UTG、UTG+1 到 LJ 開池，CO 的 TT 大約有 45%、59%、99.5% 會推。',
          '先扣掉自己的兩張 T。前面至少一家拿 JJ 以上的機會從約 14.7% 降到 11.2%。但碰到大對子的機會降低，能解釋為什麼要推到 35bb 嗎？',
          '對 LJ 開池，推比平跟多賺 0.763bb，加到 7.6bb 也多賺 0.759bb。這裡最值得避免的錯誤是只平跟。兩種加注尺寸其實賺得差不多。'
        ],range:grid('固定 35bb 和 HJ 平跟，CO 的中對如何加注？','TT',{UTG:'br-d35-UTG-HJ-2-C','UTG+1':'br-d35-UTG+1-HJ-2-C',LJ:'br-d35-LJ-HJ-2-C'})},
      {title:'TT 推得更多，對手卻沒有更常棄牌',
        paragraphs:[
          '先看 CO 推完，BTN 和兩盲都棄牌的情況。UTG 拿 99 每次都棄，LJ 拿 99 卻每次都跟。光是這一手，TT 就多了六組能拿價值的牌。',
          '再看開池者棄牌後的 HJ。面對 UTG 和 LJ 開池，他分別留了 4.56 組和 4.26 組 99 平跟，碰到全下都跟。反過來，HJ 的 AJs、KJs 都棄牌，原本還有兩張高牌能反超 TT 的機會也沒了。',
          '拿 T♠️T🔷，把兩家不共用底牌的組合配在一起，兩家都棄的機會估計從 63.4% 略降到 62.6%。對 LJ 更想推，可以先從他願意拿什麼跟注來理解。',
          '換個位置，現在是你在 BTN 拿 TT，面對 CO 推 35bb。UTG 開池這桌，單挑 CO 的全下範圍約有 47.7% 勝率。跟 35bb 爭 76.9bb 只需要 45.5%，為什麼還是要棄牌？',
          '因為 BTN 跟了，兩盲、UTG 和 HJ 都還能跟。你在 BB 拿同一手牌，前面兩家已經棄牌，自己又少補 1bb，才剛好值得跟。換 LJ 開池，CO 還多推了約兩組 99 和近七組 AQo，TT 單挑勝率提高到 52.4%，這次連 BTN 都能跟。'
        ],range:grid('CO 推 35bb，先看開池者的 99，再看他棄牌後的 HJ','99',{
          'UTG 開池':'mid-35-UTG-HJ-CO-jam','UTG 棄，HJ':'mid-35-UTG-HJ-CO-jam-F',
          'LJ 開池':'mid-35-LJ-HJ-CO-jam','LJ 棄，HJ':'mid-35-LJ-HJ-CO-jam-F'
        },1),comparison:comparison('CO 全下，開池者和 HJ 都棄牌的估計機率',['CO','UTG 開池','LJ 開池'],
          ()=>[['TT','TsTd'],['KQs','KsQs']].map(([h,cards])=>[h,['UTG','LJ'].map(open=>{
            const id='mid-35-'+open+'-HJ-CO-jam';
            return jointFolds(id,id+'-F',cards);
          }),'fold']),'只算原先入池的兩家。不含 BTN 或兩盲跟注的情形，也沒推算其他玩家棄掉哪些牌。',{after:2}),
        chart:gains('HJ 平跟、CO 推 35bb，後面三家拿 TT 跟注比棄牌多賺多少？',{
          'UTG 開，BTN':['mid-35-UTG-HJ-CO-jam-BTN','TT','C'],'UTG 開，SB':['mid-35-UTG-HJ-CO-jam-SB','TT','C'],
          'UTG 開，BB':['mid-35-UTG-HJ-CO-jam-BB','TT','C'],'LJ 開，BTN':['mid-35-LJ-HJ-CO-jam-BTN','TT','C'],
          'LJ 開，SB':['mid-35-LJ-HJ-CO-jam-SB','TT','C'],'LJ 開，BB':['mid-35-LJ-HJ-CO-jam-BB','TT','C']
        },'每一列都假設 CO 推了以後還沒有人跟注。單挑勝率只算自己和 CO 的牌，圖裡的 EV 也包括其他人跟注的情況。',4)},
      {title:'35bb，TT 推得更多，JTs、QJs 和 KQs 呢？',
        paragraphs:[
          '固定 HJ 平跟、CO 加注。從 UTG 換成 LJ 開，KQs 的全下率從 100% 降到約 53%，QJs 也少推，JTs 兩桌都不推。為什麼跟 TT 剛好相反？',
          '面對 LJ 開池，HJ 多平跟一些 KJ。你拿 TT，KJ 有兩張高牌能超過你。換成 KQs，兩家都中 K，對手卻很可能拿較弱的踢腳跟注。KQs 推和平跟剛好都賺 0.630bb，放棄平跟的代價比拿 TT 高得多。',
          '再把兩個位置一起往後移。LJ 開、CO 跟，BTN 的 TT 每次推，KQs 每次跟，JTs 卻約四成推。這兩手同花牌選擇全下或平跟，EV 都差不到 0.002bb，實戰可以一起平跟。'
        ],range:grid('同一組裡只換開池者，依序看 TT、JTs、QJs 和 KQs','KQs',{
          'UTG 開 HJ 跟 · CO':'br-d35-UTG-HJ-2-C','LJ 開 HJ 跟 · CO':'br-d35-LJ-HJ-2-C',
          'UTG 開 CO 跟 · BTN':'br-d35-UTG-CO-2-C','LJ 開 CO 跟 · BTN':'br-d35-LJ-CO-2-C'
        }),chart:gains('35bb，直接推比平跟多賺多少？',{
          'CO TT 對 UTG':['br-d35-UTG-HJ-2-C','TT','RAI','C'],'CO TT 對 LJ':['br-d35-LJ-HJ-2-C','TT','RAI','C'],
          'CO JTs 對 UTG':['br-d35-UTG-HJ-2-C','JTs','RAI','C'],'CO JTs 對 LJ':['br-d35-LJ-HJ-2-C','JTs','RAI','C'],
          'BTN JTs 對 UTG':['br-d35-UTG-CO-2-C','JTs','RAI','C'],'BTN JTs 對 LJ':['br-d35-LJ-CO-2-C','JTs','RAI','C']
        },'CO 前面是 HJ 平跟，BTN 前面則是 CO 平跟。換成 LJ 開池，JTs 推和平跟的 EV 更接近。',2)},
      {title:'到 50bb，前兩家拿 JJ 以上的機會沒有同步增加',
        paragraphs:[
          '50bb，LJ 開到 2.3bb，HJ 跟。HJ 平跟 JJ 的比例從 35bb 時的 20% 增加到 28%，KK 和 AA 卻都改成每次 3bet。CO 拿 TT，前兩家至少一家拿 JJ 以上的機會反而降到約 10.4%。',
          '碰到大對子的機會少了一點，直接推卻比平跟少賺約 0.09bb。因為底池只從 6.9bb 增加到 7.1bb，推卻要多冒 15bb 的風險。原本願意跟 35bb 的 99，現在也得重新考慮。'
        ],chart:figure('squeeze-middle-tens',2,'正數是 CO 直接推比平跟多賺的 bb。三種開池位置都在 50bb 轉為負數。',1),
        range:grid('LJ 開池，先比較 HJ 的 JJ，再往上看 KK 和 AA。','JJ',{'35bb':'d35-LJ-HJ-2','50bb':'d50-LJ-HJ-2'})},
      {title:'50bb 的 TT 不推，還能加到 8.1bb 嗎？',
        paragraphs:[
          'UTG、UTG+1 或 LJ 開池，HJ 平跟。CO 拿 TT 加到 8.1bb 和平跟的 EV 都只差不到 0.01bb。對 UTG 也能加注，直接推卻比平跟少賺約 0.72bb。',
          '只比較平跟和推，有時連最好的打法都會漏掉。LJ 開池這桌，CO 拿 AKs 推比平跟多賺 0.441bb。改成加到 8.1bb，比推又多賺 0.415bb。'
        ],range:grid('固定 50bb 和 HJ 平跟，比較 8.1bb 與平跟','TT',{UTG:'br-d50-UTG-HJ-2-C','UTG+1':'br-d50-UTG+1-HJ-2-C',LJ:'br-d50-LJ-HJ-2-C'})},
      {title:'50bb，BTN 拿 QQ 推得更賺，為什麼反而不推？',explains:['squeeze-middle-queens'],
        paragraphs:[
          '還是 HJ 跟，這次 CO 棄牌，輪到 BTN。UTG 開池，QQ 推和加到 8.1bb 都賺 8.41bb。換 UTG+1 開，QQ 推能賺 8.92bb，反而不推了。因為加到 8.1bb 可以賺到 9.16bb。',
          '先看推 50bb 誰願意跟。兩盲棄牌後，UTG 拿 TT 跟注會少賺約 0.73bb，每次都棄。等到 UTG 棄牌，HJ 平跟進來的 3.91 組 TT 卻都跟到底。兩家都補 47.7bb，HJ 跟了就確定單挑。',
          '扣掉兩張 Q，單看 QQ 對 UTG 的跟注範圍約有 47% 勝率，對 HJ 卻有約 73%。除了 TT，HJ 還有一些更小的對子願意跟，這些都是 QQ 推能拿到的價值。',
          '換成 UTG+1 開池，兩盲還會多拿 AKo 跟。從盲位拿 AKo 的角度看，扣掉手上的 K，BTN 推的 KQs 從不到一組增加到三組，QQ 卻從約一組半減到零。AKo 單挑 BTN 的勝率從約 49% 提高到 55%。',
          '看到兩盲願意多跟，能解釋 QQ 有機會多拿價值。最後還是得比較加到 8.1bb 能賺多少。回到 UTG 開池那桌，BTN 拿 KK 推能賺 12.44bb，加到 8.1bb 卻有 13.50bb。越不怕對手看翻牌，越應該留意直接推可能少拿多少價值。'
        ],range:grid('BTN 推 50bb，開池者和最後的 HJ 怎麼跟？','TT',{
          'UTG 開池':'mid-50-UTG-HJ-BTN-jam','UTG 棄，HJ':'mid-50-UTG-HJ-BTN-jam-F',
          'UTG+1 開池':'mid-50-UTG+1-HJ-BTN-jam','UTG+1 棄，HJ':'mid-50-UTG+1-HJ-BTN-jam-F'
        },2),chart:figure('squeeze-middle-queens',1,'UTG 開池那桌加深到 50bb，推和加到 8.1bb 賺得一樣多。'),
        comparison:comparison('HJ 平跟、BTN 推 50bb，誰會拿 AKo 跟？',['開池','SB','BB','開池者','HJ'],
          ()=>buttonJamFifty.map(({open,ids})=>[open,ids.map(id=>pct(id,a=>a.code==='C','AKo')/100),'call']),
          '每欄都是全下之後尚未有人跟注的情況。輪到 HJ 時，開池者已經棄牌。',{after:3})},
      {title:'同樣是 HJ 平跟，換成小盲的 QQ 和 KQs 怎麼分？',
        paragraphs:[
          'UTG 開、HJ 跟，輪到小盲。QQ 推比加到 9.8bb 少賺約 0.34bb。換成 KQs，這裡卻每次都推。小盲平跟，翻後沒有位置，KQs 平跟約賺 0.62bb，加到 9.8bb 約賺 0.71bb，推有 0.89bb。',
          '拿 KQs 擋掉多少大牌，要把兩家分開算。UTG 的六組 KK、六組 QQ 各剩三組。HJ 根本不拿 KK 平跟，原本留在平跟的 QQ 從約 2.59 組減到 1.30 組，AKo 從 6.96 組減到 5.22 組。',
          'KQs 遇到 AJo，翻前還落後 A 高。換成 QQ，對手只剩一張高牌。比較兩個尺寸時，先分清楚自己拿的是哪一手，再判斷對手棄掉 AJo 對你有多少好處。'
        ],range:grid('50bb，HJ 平跟。從 QQ 切到 KQs，看 BTN 和 SB 的選擇','QQ',{
          'BTN 對 UTG':'br-d50-UTG-HJ-2-C-F','BTN 對 UTG+1':'br-d50-UTG+1-HJ-2-C-F',
          'SB 對 UTG':'br-d50-UTG-HJ-2-C-F-F','SB 對 UTG+1':'br-d50-UTG+1-HJ-2-C-F-F'
        }),chart:gains('QQ 推 50bb，跟加到 8.1bb 或 9.8bb 差多少？',{
          'BTN 對 UTG':['br-d50-UTG-HJ-2-C-F','QQ','RAI','R8.1'],'BTN 對 UTG+1':['br-d50-UTG+1-HJ-2-C-F','QQ','RAI','R8.1'],
          'SB 對 UTG':['br-d50-UTG-HJ-2-C-F-F','QQ','RAI','R9.8'],'SB 對 UTG+1':['br-d50-UTG+1-HJ-2-C-F-F','QQ','RAI','R9.8']
        },'負數表示推比非全下加注少賺。BTN 面對 UTG 開池時，兩種加注最接近。',1)},
      {title:'平跟的人變成 CO，KQs 在小盲也會想跟嗎？',
        paragraphs:[
          '50bb，換成 CO 跟到 2.3bb。UTG 開池，SB 拿 KQs 推比平跟多賺約 0.17bb。換 LJ 開，SB 還是約八成推，平跟和推卻只差 0.001bb。',
          '同樣對 LJ 和 CO，從小盲換到 BTN，KQs 平跟的收益提高了，卻每次都推。因為推的收益增加得更多，最後比平跟多賺 0.037bb。換成 QQ，這四桌都選加注後留籌碼，光是 BTN 對 LJ，加到 8.1bb 就比推多賺約 0.79bb。'
        ],range:grid('50bb，改成 CO 跟。比較 KQs 和 QQ 的平跟與加注','KQs',{
          'BTN 對 UTG':'br-d50-UTG-CO-2-C','BTN 對 LJ':'br-d50-LJ-CO-2-C',
          'SB 對 UTG':'br-d50-UTG-CO-2-C-F','SB 對 LJ':'br-d50-LJ-CO-2-C-F'
        }),chart:gains('KQs 推 50bb，相對平跟的收益差多少？',{
          'BTN 對 UTG':['br-d50-UTG-CO-2-C','KQs','RAI','C'],'BTN 對 LJ':['br-d50-LJ-CO-2-C','KQs','RAI','C'],
          'SB 對 UTG':['br-d50-UTG-CO-2-C-F','KQs','RAI','C'],'SB 對 LJ':['br-d50-LJ-CO-2-C-F','KQs','RAI','C']
        },'KQs 的平跟有時已經很賺。直接推的比例很高，未必表示平跟會損失很多。',1)},
      {title:'都推 50bb，為什麼 UTG 的 TT 願意跟小盲？',
        paragraphs:[
          'UTG 開、CO 跟。BTN 推，兩盲棄牌，UTG 拿 TT 每次都棄。改成 BTN 棄牌、小盲推、大盲棄牌，UTG 卻約 84% 會跟。兩次都要補 47.7bb，小盲推的底池還少了 0.5bb。',
          '把 TT 對上這兩個範圍。BTN 只推 JJ、AKo、KQs，JJ 占了將近 27%。小盲推的 JJ 更多，KQs 和 AQs 增加得更快，JJ 的占比反而只剩約 24%。',
          '只看單挑，TT 的勝率從約 46.1% 提高到 46.7%。但 CO 還能跟，原解的 TT 跟小盲只比棄牌多賺 0.021bb。對手少推幾組同花大牌，這點優勢很容易消失。',
          '再把 UTG 換成 LJ。這次 TT 面對誰推都跟，分界變成 99。LJ 拿 99 面對 BTN 全棄，面對小盲約八成跟。'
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
    rule:'拿 TT，先找出會用 99 跟注全下的人。35bb，LJ 願意跟，CO 的 TT 加注比平跟多賺約 0.76bb。拿 QQ，還要比較留後手能多拿多少價值。50bb，UTG+1 開、HJ 跟，BTN 的 QQ 加到 8.1bb 比直接推多賺約 0.24bb。'
  },
  {
    id:'squeeze-thirty-five-queen',sources:'squeeze-thirty-five-ace @squeeze-lojack-ace @squeeze-middle-jack-ten @squeeze-cutoff-queen squeeze-thirty-broadway field-squeeze-queens field-squeeze-ato squeeze-middle-jack squeeze-middle-suited',
    title:'35 到 50bb，BTN 的 suited broadway 靠什麼決定要不要擠壓？',
    intro:'35bb，HJ 平跟，CO 棄牌。BTN 拿 KQs，對 UTG 開池全部推，對 LJ 卻不再推。KJs 剛好反過來，對 UTG 只偶爾推，對 LJ 每次都推。兩手都有 K，先看平跟進去以後，哪一手多了可以拿價值的對象。',
    sections:[
      {title:'推的 EV 沒變，平跟的收益先變了',explains:['squeeze-thirty-five-ace'],
        paragraphs:[
          'UTG 開 2.2bb，HJ 平跟，BTN 拿 KQs 推約賺 0.72bb，平跟只有 0.62bb。換成 LJ 開，推仍然約賺 0.72bb，平跟卻提高到 0.76bb。',
          '扣掉自己的 KQ，HJ 平跟的 KJ 和 QJ 從約 5 組增加到 7.3 組。翻牌兩家都中 K 或 Q，KQs 能利用位置向較弱的踢腳拿價值。換成 KJs，對上 KJ 常會平分，碰到 KQ 還落後。',
          'AQo 也能這樣比較。35bb，UTG 開、UTG+1 跟。自己從 LJ 移到 BTN，身後從五家減到兩家。AQo 全下從虧 0.60bb 變成賺 0.11bb，為什麼到了 BTN 還是不推？因為平跟和加到 7.6bb 都能賺約 0.44bb。'
        ],range:grid('35bb，固定 HJ 平跟，BTN 的 KQs 和 KJs','KQs',{UTG:'x-MTTGeneral-35.0-R2.2-F-F-C-F','UTG+1':'br-d35-UTG+1-HJ-2-C-F',LJ:'br-d35-LJ-HJ-2-C-F'})},
      {title:'同樣有位置，怎麼 AQs 在 BTN 更少平跟？',explains:['squeeze-lojack-ace','field-squeeze-queens'],
        paragraphs:[
          '35bb，改成 UTG 開、LJ 平跟。拿 AQs 從 HJ 移到 BTN，平跟從約 1.13bb 提高到 1.34bb，平跟率卻從九成降到不到 1%。',
          '因為加到 7.6bb 從約 1.13bb 升到 1.42bb，推也從 0.99bb 升到 1.41bb。到了 BTN，平跟雖然比在 HJ 賺，卻輸給兩種加注。',
          '再換成 40bb，HJ 跟，CO 拿 AQs。對 UTG 開池，CO 推比平跟少賺約 0.22bb。對 UTG+1，推反過來贏約 0.01bb。頻率變了，第二桌打錯的代價卻很小。'
        ],chart:figure('squeeze-lojack-ace',2,'對照 AQs 的平跟收益。到了 BTN，加到 7.6bb 和推都比平跟多賺約 0.07bb。')},
      {title:'LJ 平跟，從 HJ 移到 BTN，KQs 少面對哪兩家？',explains:['squeeze-lojack-king','squeeze-lojack-fifty'],
        paragraphs:[
          '40bb，UTG 開到 2.3bb，LJ 平跟。HJ 拿 KQs 推和平跟都賺約 0.53bb。HJ、CO 棄牌，換 BTN 拿 KQs，平跟提高到 0.65bb，推卻提高到 0.76bb。',
          '坐在 BTN，平跟一定有位置。拿去推，身後也從四家可能跟注的對手減到兩家。哪個好處比較大？平跟比在 HJ 多賺 0.12bb，全下多賺約 0.23bb。',
          '同一桌，BTN 拿 AQs 推能賺約 1.11bb，怎麼每次都平跟？先扣自己手上的 A，LJ 還有 7.32 組 AJs、AJo、ATs 平跟。這些牌跟你一起中 A，可以讓你多拿價值。AQs 光是平跟就能賺 1.32bb。',
          '加深到 50bb，前面仍然只有 7.1bb，HJ 和 BTN 都不再推 KQs。到 BTN，加到 8.1bb 和平跟同樣約賺 0.65bb。只把開池者換成 UTG+1，推、加到 8.1bb 和平跟又都賺約 0.68bb。'
        ],range:grid('UTG 開、LJ 跟，固定 KQs 交叉比較位置和碼量','KQs',{
          '40bb HJ':'br-d40-UTG-LJ-2-C','40bb BTN':'br-d40-UTG-LJ-2-C-F-F',
          '50bb HJ':'br-d50-UTG-LJ-2-C','50bb BTN':'br-d50-UTG-LJ-2-C-F-F'
        }),chart:gains('KQs 直接推比平跟多賺多少？',{
          '40bb HJ':['br-d40-UTG-LJ-2-C','KQs','RAI','C'],'40bb BTN':['br-d40-UTG-LJ-2-C-F-F','KQs','RAI','C'],
          '50bb HJ':['br-d50-UTG-LJ-2-C','KQs','RAI','C'],'50bb BTN':['br-d50-UTG-LJ-2-C-F-F','KQs','RAI','C']
        },'40bb 兩個位置都能加到 8bb。50bb 的 HJ 可以加到 9.2bb，BTN 則是 8.1bb。',1)},
      {title:'開池者的跟注率都在 16% 左右，KQs 被跟注時的勝率卻不同',
        paragraphs:[
          '40bb，UTG 開、LJ 跟。不論 HJ 或 BTN 推，一路棄牌回到 UTG，他都只跟 JJ 以上和 AK。移到 BTN 的好處是身後少了兩家，沒多打掉 UTG 的牌。',
          '換 UTG+1 開池，面對 BTN 推，還會跟六組 TT 和少部分 AQs。因為開池範圍也從約 253 組增至 289 組，跟注率只從 15.8% 升到 16.0%。',
          'K♠️Q♠️ 擋住部分 AK、KK、QQ，卻沒擋到 TT。對 AK 中 K 還落後，對 TT 卻有兩張高牌。只看 KQs 單挑開池者願意跟的範圍，勝率從約 29% 提高到 32%。',
          '50bb，UTG 開、LJ 跟。BTN 推，兩盲拿 AKo 都棄，UTG 卻每次跟。他只要補 47.7bb，後面也只剩 LJ。看兩盲願意棄牌，還不能推論開池者也會跟著棄。'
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
          '50bb，HJ 平跟、CO 棄牌。UTG 開池時，BTN 拿 QJs 平跟約賺 0.28bb，直接推會虧。換成 LJ 開，QJs 約 77% 推，卻只比平跟多賺 0.003bb。',
          '這時更值得記的是別把 J9s 也拿去推。J9s 一樣擋到 JJ，遇到 TT 卻只剩一張高牌，碰到較大的 Jx 也容易輸踢腳。平跟和棄牌幾乎打平，推要虧 1.18bb。',
          '30bb，UTG+1 開、LJ 跟，HJ 的 KJs 約 87% 平跟，QJs 卻願意推。翻牌 J♠️6🔷2☘️，KJs 可以向 LJ 的 QJs、JTs 拿價值，換成 QJs 又少了一種踢腳比自己弱的 Jx。'
        ],range:grid('50bb，HJ 跟、CO 棄，BTN 的 QJs 和 J9s 怎麼打？','QJs',{'UTG 開':'br-d50-UTG-HJ-2-C-F','UTG+1 開':'br-d50-UTG+1-HJ-2-C-F','LJ 開':'sq50-LJ-HJ-BTN'},1)},
      {title:'35bb，換成 CO 平跟 KQs，面對 BTN 推要跟嗎？',
        paragraphs:[
          '35bb，UTG 或 LJ 開到 2.2bb，CO 跟，BTN 推。兩盲和開池者都棄牌，CO 補 32.8bb 就能爭 74.7bb，需要約 43.9% 勝率。',
          'CO 拿 K♠️Q♠️，BTN 推的 KJs、QJs 和 KTs，從 UTG 開池時的 3.09 組增加到 LJ 開池時的 6.38 組。不過會壓制 KQs 的 AQo 也從 3.51 組增加到 7.88 組。',
          '把所有牌放回來，KQs 對 BTN 全下範圍的勝率估計從 41.4% 到 43.9%，第二桌剛好碰到門檻。這裡沒推算其他人棄掉哪些牌。原解第二桌約 97% 跟，卻只比棄牌多賺 0.065bb。',
          '退回兩盲還沒棄牌的時候。拿 KQs 怕的是 AQ，換成 99，遇到 AQ 還略佔上風，最怕的是更大的口袋對。扣掉手上的兩張 9，BTN 推的範圍裡，TT 和 JJ 從 UTG 開池時的 27% 降到 LJ 開池時的 20%。',
          '對 UTG 這桌，兩盲拿 TT 都跟，99 都棄。換成 LJ 開池，BB 的 99 每次都跟，SB 雖然有六成多跟注，兩個選項卻只差 0.012bb。想記住跟注的邊界，可以先找全下範圍裡還有多少比自己大一兩級的對子。'
        ],range:grid('BTN 推 35bb，先看開池者，再看他棄牌後的 CO','KQs',{
          'UTG 開池':'mid-35-UTG-CO-BTN-jam','UTG 棄，CO':'mid-35-UTG-CO-BTN-jam-F',
          'LJ 開池':'mid-35-LJ-CO-BTN-jam','LJ 棄，CO':'mid-35-LJ-CO-BTN-jam-F'
        },2),chart:gains('CO 平跟、BTN 推 35bb，兩盲拿 99 跟注比棄牌多賺多少？',{
          'UTG 開，SB':['mid-35-UTG-CO-BTN-jam-SB','99','C'],'UTG 開，BB':['mid-35-UTG-CO-BTN-jam-BB','99','C'],
          'LJ 開，SB':['mid-35-LJ-CO-BTN-jam-SB','99','C'],'LJ 開，BB':['mid-35-LJ-CO-BTN-jam-BB','99','C']
        },'輪到 BB 時，SB 已棄牌。兩盲跟了以後，開池者和 CO 都還能跟注。',4)},
      {title:'回到 BTN，沿著 QJs、JTs 往下看',explains:['field-squeeze-ato'],
        paragraphs:[
          '固定 LJ 開池、CO 平跟。35bb 的 BTN 拿 JTs 約四成推，推和平跟只差 0.001bb。到 40bb，平跟和加到 8.1bb 都賺約 0.19bb，卻不再推。50bb 推比平跟少賺約 0.36bb。',
          '回到 40bb。QJs 推比平跟多賺約 0.08bb，加到 8.1bb 卻少賺約 0.17bb。換成 KQs，推和平跟又都賺約 0.89bb。',
          '同樣拿兩張同花大牌，前兩家至少一家有 QQ 以上或 AK 的機率，拿 JTs 約 15%，QJs 約 14%，KQs 只剩約 11%。KQs 擋得最多，卻只有約 24% 推。原因之一是 KQs 平跟本來就比 QJs 多賺約 0.44bb。',
          '換成 HJ 開、CO 跟，BTN 拿 ATo 和 AJo 都約一半加到 7.3bb。CO 留在平跟範圍裡的 ATo，兩家一起中 A，你得拿 AJo 才能靠踢腳優勢拿價值。'
        ],range:grid('LJ 開池、CO 平跟，BTN 的 JTs 和 QJs','QJs',{'35bb':'br-d35-LJ-CO-2-C','40bb':'br-d40-LJ-CO-2-C','50bb':'br-d50-LJ-CO-2-C'}),
        chart:gains('40bb，BTN 選擇加到 8.1bb 或全下，比平跟多賺多少？',{
          'JTs 加到 8.1':['br-d40-LJ-CO-2-C','JTs','R8.1','C'],'JTs 全下':['br-d40-LJ-CO-2-C','JTs','RAI','C'],
          'QJs 加到 8.1':['br-d40-LJ-CO-2-C','QJs','R8.1','C'],'QJs 全下':['br-d40-LJ-CO-2-C','QJs','RAI','C'],
          'KQs 加到 8.1':['br-d40-LJ-CO-2-C','KQs','R8.1','C'],'KQs 全下':['br-d40-LJ-CO-2-C','KQs','RAI','C']
        },'固定 LJ 開到 2.3bb、CO 平跟。JTs 兩種加注都沒贏過平跟，QJs 則只有直接推更賺。',1)},
      {title:'40bb，QJs 加到 8.1bb 留下哪些牌？',
        paragraphs:[
          '兩盲都棄牌。BTN 加到 8.1bb，LJ 拿 KQs 從不棄，約 38% 直接推回來。LJ 棄牌後，CO 拿 KQs 每次都跟。他補 5.8bb 就能打 21bb 的底池。換成 BTN 全下，CO 要再補 37.7bb。',
          '換成全下後，LJ 的 KQs 和 AJs 都會棄牌，等 LJ 棄牌，CO 也會棄掉這兩手。這正是 QJs 想打掉的牌。一起看翻牌，中 Q 可能輸給 KQs，中 J 可能輸給 AJs。但 88 不同，LJ 拿 88 每次都棄，輪到 CO 的 4.14 組 88 卻全部跟。',
          '拿 KQs 推更容易讓兩家都棄牌，卻不一定要推。因為平跟就已經比 QJs 更賺。'
        ],range:grid('LJ 開到 2.3bb，CO 跟。兩家面對哪個尺寸才會棄掉 KQs？','KQs',{
          'LJ 對 8.1bb':'mid-40-LJ-CO-BTN-raise','LJ 對全下':'mid-40-LJ-CO-BTN-jam',
          'LJ 棄，CO 對 8.1bb':'mid-40-LJ-CO-BTN-raise-F','LJ 棄，CO 對全下':'mid-40-LJ-CO-BTN-jam-F'
        }),comparison:comparison('兩盲棄牌後，LJ 和 CO 都棄牌的機會有多大？',['BTN','加到 8.1bb','推 40bb'],
          ()=>[['JTs','JsTs'],['QJs','QsJs'],['KQs','KsQs']].map(([h,cards])=>[h,['raise','jam'].map(move=>{
            const id='mid-40-LJ-CO-BTN-'+move;
            return jointFolds(id,id+'-F',cards);
          })]),'依開池、平跟和各自的棄牌頻率加權，排除自己和對手共用的牌，沒有推算先前棄牌者拿走哪些牌。',{after:1,columnColors:['raise','jam']})},
      {title:'輪到 CO 的 88，還要看誰先跟了',paragraphs:[
          '先回到 BTN 拿 QJs 的決定。剛才只算 LJ 和 CO 都棄牌的機會，兩盲呢？BTN 加到 8.1bb，BB 的 KQs 有四成多推回來。BTN 直接推 40bb，兩盲的 KQs 才全部棄牌。',
          '兩盲都棄牌，換你在 CO 拿 88。BTN 加到 8.1bb，LJ 棄牌或跟注，你都補 5.8bb 看翻牌。LJ 多跟這一注，底池從 21bb 變成 26.8bb，你翻牌中暗三條，還有機會向兩家拿價值。',
          'BTN 直接推就不同了。LJ 棄牌，你補 37.7bb 爭 84.8bb，需要約 44.5% 勝率。LJ 也跟，底池增加到 122.5bb，只需要約 30.8%，跟注卻從多賺 0.18bb 變成少賺 7.26bb。',
          '為什麼價格好這麼多還得棄？LJ 跟注全下的口袋對從 99 開始，88 碰到每一對都落後。就算 LJ 拿的是兩張高牌，你還得一起贏過 BTN。這時沒有翻後的籌碼可以再拿價值。往上看到 TT，才有比自己小的 99 願意一起打光。'
        ],comparison:distribution('LJ 開、CO 跟，BTN 選哪個尺寸才能打掉兩盲的 KQs？',{
          'SB 對 8.1bb':['mid-40-LJ-CO-BTN-raise-SB','KQs'],'BB 對 8.1bb':['mid-40-LJ-CO-BTN-raise-BB','KQs'],
          'SB 對全下':['mid-40-LJ-CO-BTN-jam-SB','KQs'],'BB 對全下':['mid-40-LJ-CO-BTN-jam-BB','KQs']
        },{棄牌:'fold',跟注:'call',再推:'jam'},'輪到 BB 時，SB 已棄牌。面對 8.1bb，兩盲的 KQs 推和棄牌的 EV 都只差約 0.01bb。'),
        range:grid('兩盲棄牌後，CO 的 88 能跟哪個尺寸？再比較 99、TT 和 AQs。','88',{
          '8.1bb，LJ 棄':'mid-40-LJ-CO-BTN-raise-F','8.1bb，LJ 跟':'mid-40-LJ-CO-BTN-raise-open-calls',
          '全下，LJ 棄':'mid-40-LJ-CO-BTN-jam-F','全下，LJ 跟':'mid-40-LJ-CO-BTN-jam-open-calls'
        },2)},
      {title:'同樣約 13% 平跟，還有哪些差別？',explains:['squeeze-cutoff-queen','squeeze-cutoff-blind'],
        paragraphs:[
          '50bb，UTG、UTG+1 或 LJ 開，CO 平跟率都約 12% 到 13%。BTN 拿 QJs，前兩桌都不推，最後一桌每次推。',
          '差別先看開池者。JTo 從 UTG 約 6% 開池，到 LJ 已經約 89%。這些牌都被 QJs 壓制，QJs 對開池範圍的勝率從約 42% 升到 46%，對 CO 的平跟範圍卻一直在 46% 到 47% 之間。',
          '對 LJ，BTN 推比平跟多賺約 0.08bb。對 UTG+1，推比平跟少賺約 0.06bb。若 BTN 棄牌，換 SB 拿 QJs，雖然約 78% 推，也只比平跟多賺 0.004bb。有沒有位置，會改變放棄平跟的代價。'
        ],chart:figure('squeeze-cutoff-queen',5,'固定 50bb，CO 平跟率接近，但兩家合計遇到強牌的機會仍會隨開池位置改變。'),
        range:grid('固定 50bb，每人都開到 2.3bb。找出 JTo、QTo 和 J8s。','JTo',{UTG:'c50-UTG','UTG+1':'c50-UTG+1',LJ:'c50-LJ'},1)},
      {title:'KQs 對兩種 4bet 都有三成勝率，為什麼只跟一種？',
        paragraphs:[
          '回到 50bb，UTG 開到 2.3bb，LJ 平跟。前面討論過 BTN 的 KQs 可以平跟，也能加到 8.1bb。這次你選擇加注，兩盲棄牌，UTG 4bet，LJ 棄牌。',
          '先看 UTG 的範圍。加到 16bb，裡面有將近五組 AA。直接推，扣掉手上的 K，還有九組 AKo，KQs 中 K 也常輸踢腳。算完兩個範圍，KQs 的單挑勝率一邊約 30%，另一邊約 29.7%。',
          '差別在價格。面對 16bb，你只補 7.9bb 就能打 36.8bb 的底池，翻後還有位置。面對全下，卻要補 41.9bb 爭 104.8bb，需要約 40% 勝率。前者每次都跟，後者跟錯一次會少賺將近 11bb。',
          '換你在 HJ 加到 9.2bb。UTG 加到 18.1bb，LJ 棄牌，補 8.9bb 就能打 41bb 的底池。兩桌補進去的籌碼都只占翻牌底池的兩成多。還要考慮翻後能實現多少勝率，這時 KQs 有位置，又有機會做成順子或同花，兩桌都值得跟。',
          '最後把 KQs 換成 TT。那九組 AKo 變回十二組，TT 對每一組都略佔上風。面對 UTG 全下，HJ 的 TT 約有 39.1% 勝率，BTN 約有 40.4%，兩桌都剛好夠跟。這也是為什麼碰到 4bet，先看要補多少，再看對手的 AK 對自己是好消息還是壞消息。'
        ],range:grid('UTG 4bet，LJ 棄牌。先看 KQs，再比較 TT 和 JJ','KQs',{
          'HJ 對 18.1bb':'course-sq50-UTG-LJ-HJ-four','HJ 對全下':'course-sq50-UTG-LJ-HJ-four-jam',
          'BTN 對 16bb':'course-sq50-UTG-LJ-BTN-four','BTN 對全下':'course-sq50-UTG-LJ-BTN-four-jam'
        },2),chart:gains('UTG 4bet，跟注比棄牌多賺多少？',{
          'HJ KQs 對 18.1':['course-sq50-UTG-LJ-HJ-four','KQs','C'],'BTN KQs 對 16':['course-sq50-UTG-LJ-BTN-four','KQs','C'],
          'HJ KQs 對全下':['course-sq50-UTG-LJ-HJ-four-jam','KQs','C'],'BTN KQs 對全下':['course-sq50-UTG-LJ-BTN-four-jam','KQs','C'],
          'HJ TT 對全下':['course-sq50-UTG-LJ-HJ-four-jam','TT','C'],'BTN TT 對全下':['course-sq50-UTG-LJ-BTN-four-jam','TT','C']
        },'面對全下，HJ 補 40.8bb 需要約 38.9% 勝率，BTN 多補 1.1bb，需要約 40%。面對較小的 4bet 還要打翻後，圖中用原解的 EV 比較。',4)}
    ],
    rule:'在 BTN 拿同花大牌，先數平跟能留下多少踢腳比自己弱的牌，再看推能打掉哪些壓制自己的牌。40bb，LJ 開、CO 跟，QJs 推能打掉兩家的 KQs 和 AJs。換成你在 CO，開池者棄牌後，能跟注全下的範圍又跟他不同。'
  },
  lastCaller,
  ...blindSqueeze
]);
