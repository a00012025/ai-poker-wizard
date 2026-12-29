import nodes from '../../data.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../core/board-measures.js';
import {gain,round} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,left} from './ring-four-spot.js';
import {spot} from './same-board-study.js';
import {eq} from './priced-four-study.js';

const lj='srp35-lj-btn-QhTd4h',hj='srp35-hj-btn-QhTd4h',small='srp35-hj-sb-QhTd4h';
const button=['d35-LJ-BTN-2','d35-HJ-BTN-2'];
const keep=(...keys)=>r=>keys.includes(r.key);
const kk='KsKc',leads=[lj,hj],strong=keep('QQ','TT','44','AA','QTs','QTo');
const byOpener=read=>leads.map((id,i)=>[i?'HJ':'LJ',read(id)]);
export const twoMoreQueens=spot('two-more-queens',lj,kk,[hj,...button],{
  title:'拿 KK，BTN 的暗三條少了，超對怎麼更怕他？',
  tags:['SRP','LJ','HJ','BTN','KK','QTo','TT','兩對','超對'],
  focusByNode:Object.fromEntries(button.map(id=>[id,'QTo'])),
  intro:'35bb，你在 LJ 拿 K♠️K☘️ 開到 2.2bb，BTN 跟，兩盲都棄牌。翻牌 Q❤️T🔷4❤️，底池 6.9bb，雙方後手 32.8bb。你拿超對先動。先別急著下注，猜猜他帶進來的 TT 和 QT，哪一手比較多？',
  question:'換成你在 HJ 開到一樣大，還是 BTN 跟。這次他的三條 T 只剩原來的一半，這手 KK 就更強了嗎？',
  feedback:'BTN 的 TT 確實少了約 0.73 組，QT 卻多了 2.16 組左右，還多了整整一組以上的 AA。合計翻牌已經領先 KK 的牌，換到 HJ 反而更常遇到。',
  transfer:'你拿黑色 KK，BTN 是 Q♠️T♠️，轉牌 4🔷，河牌 4☘️。兩家都能用桌上的三條 4 湊葫蘆。哪一家比較大？',
  resolution:'你拿三張 4 帶一對 K。他能配桌上的 Q 或 T，最好的是三張 4 帶一對 Q，還是輸你。若他原本拿的是 TT，這時就有三張 T 帶一對 4，反而是他贏。',
  rule:'換個位置開池，先分開數對手的暗三條和兩對。超對碰到這兩群牌都落後，能追回來的牌卻不一樣。把各自的權益乘上組合數，才看得出哪個變化影響較大。',
  sections:[
    {title:'同樣只跟 2.2bb，兩個位置留下的牌不同',paragraphs:[
      '你在 LJ 開池，BTN 的 TT 約有 48.5% 平跟。換成 HJ 開池，只剩 24.2% 平跟。翻牌 T🔷 用掉一張，剩三種 TT。在翻牌逐組加起來，約是 1.46 組對 0.73 組。',
      '換成 QT，翻牌用掉一張 Q 和一張 T，還能搭出九種。黑桃和梅花的兩種 QTs 都平跟。剩下七種不同花，差距就大了。',
      '面對 LJ，QTo 只有約 3.5% 平跟。面對 HJ，增加到 34.4%。這張翻牌還有七組 QTo 可以成為頂兩對。假如平跟率相差 10%，就會差約 0.7 組。'
    ],chart:mass('你在 LJ 或 HJ 開池，BTN 翻出的 TT 和 QT 各有幾組？',()=>[['TT',keep('TT')],['QT',keep('QTs','QTo')]].flatMap(([k,f])=>
      byOpener(id=>left(id,kk,f)).map(([seat,n])=>[seat+' 遇 '+k,n])),
      '固定黑桃 K 和梅花 K。直接加總這張翻牌的手牌權重，與用翻前表顯示的百分比推算有些微取整差異。')},
    {title:'換來的是兩對，總比碰到暗三條好吧？',paragraphs:[
      '一手對一手看，確實如此。先固定 BTN 拿 Q♠️T♠️，轉牌來 4🔷，你的 K 和 4 兩對已經大過他的 Q 和 T 兩對。他能追回去的只有兩張 Q 和兩張 T。你贏剩下 40 張河牌。',
      'BTN 換成 T♠️T☘️，這張 4🔷 讓他的三條 T 補成葫蘆。你只剩兩張 K 能贏。河牌再發 4 也不行，你的小葫蘆打不過他。',
      '把轉牌重新洗回去，黑色 KK 對黑桃 QT 有約 29% 權益，對這組 TT 卻只有約 12%。只是這一次，原本少遇到的每一組 TT，差不多要換成多遇到三組 QT。'
    ],chart:chart('黑色 KK 碰到同花 QT 或 TT，轉牌 4🔷 前後能分多少？',()=>['','4d'].flatMap(t=>
      ['QsTs','TsTc'].map((h,i)=>[(i?'對 TT':'對 QT')+(t?' 轉牌':' 翻牌'),share('QhTd4h'+t,kk,h)])),
      '下方依次發 K🔷、4☘️ 和 Q🔷。先固定轉河，再切換 BTN 的底牌，確認兩家最後都用哪五張。'),
      riverStudy:{board:'QhTd4h4d',seats:['LJ','BTN'],hands:[[kk],['QsTs','TsTc']],initial:'4c'}},
    {title:'還差一手可能被漏掉的超對',paragraphs:[
      '回到翻牌。你坐 LJ，BTN 的 AA 全部加到 6.6bb。你坐 HJ，他的 AA 約有 17.8% 平跟。六種 AA 沒有一張和你的 KK 或桌面相撞，第二桌就多了 1.068 組比你大的超對。',
      '再加上兩桌都有三組 44，QQ 分別約 0.56 和 0.73 組。連同 TT 和 QT，BTN 翻牌領先你的牌從 7.27 組變成 9.93 組。各自除以他所有能拿到的牌，就是 4.03% 和 5.31%。',
      '只看這些強牌，你的權益從 17.19% 升到 19.10%，確實更好追。但它們從一開始就更常出現。對其他牌你兩桌都約有八成權益，合計從 77.37% 降到 76.77%。'
    ],chart:chart('黑色 KK 對不同部分的 BTN 跟注範圍',()=>[
      ...byOpener(id=>against(id,kk,strong)).map(([seat,n])=>[seat+' 對領先你的牌',n]),
      ...byOpener(id=>against(id,kk,r=>!strong(r))).map(([seat,n])=>[seat+' 對其餘',n]),
      ...byOpener(id=>eq(id,kk)).map(([seat,n])=>[seat+' 對全部',n])],
      '第一群是 AA、暗三條和 QT。第二群也包含對手拿 KK 的情況。最後兩列各按那一桌實際的組合數加權。')},
    {title:'下注尺寸變了很多，選錯會損失多少？',paragraphs:[
      '回到你先動的時候。LJ 拿這組 KK，最常打 8.6bb，比底池還大，頻率 51.9%。換成 HJ，打 8.6bb 只剩 7.8%，最常改打 5.75bb，頻率 65.6%。',
      '這兩筆下注相差 2.85bb，EV 卻很接近。固定同一桌比較，兩個尺寸和過牌三者之間，相差都不到 0.01bb，仍有收斂誤差。',
      '你可以從組合數知道，在 HJ 遇到同一個 BTN 平跟，翻牌多看到哪些兩對和超對。光靠這一張牌的下注比例，還無法斷定是多出的 QT 讓你改打 5.75bb。'
    ],chart:chips('黑色 KK，打 5.75bb 或 8.6bb 比過牌多多少 EV？',()=>leads.flatMap(id=>
      ['R5.75','R8.6'].map(code=>[nodes[id].actor+' '+code.slice(1),gain(id,kk,code,'X',3)])),
      '每次只比較同一桌的三個選擇。兩桌都是開池者先行動，還沒有看過 BTN 的翻牌打法。','raise')},
  ],
});

const draws=['AhKh','KhJh'],after=[hj+'-X',lj+'-X'];
const bets=after.map(id=>id+'-vs-R3p8');
const byDraw=read=>after.flatMap((id,i)=>draws.map((h,j)=>[(i?'對 LJ':'對 HJ')+(j?' KJ':' AK'),read(id,h)]));
export const twoBigHearts=spot('two-big-hearts',after[0],draws[0],[after[1],hj,lj,...button,...bets],{
  title:'紅心 AK 常過牌，換成紅心 KJ 卻幾乎都打？',
  tags:['SRP','BTN','HJ','LJ','AKs','KJs','同花聽牌','雙頭順'],
  focusByNode:{[lj]:'QTs',[hj]:'QTs'},
  intro:'35bb，HJ 開到 2.2bb，你在 BTN 拿 A❤️K❤️ 平跟，兩盲棄牌。翻牌 Q❤️T🔷4❤️，底池 6.9bb，後手 32.8bb。HJ 過牌。你有兩張高牌、卡順，還聽著最大同花。',
  question:'你對 HJ 過牌的牌有 71.14% 權益。換成 K❤️J❤️，降到 67.37%。你會拿哪一手更常打 3.8bb？',
  feedback:'紅心 KJ 約 55% 打這一注，紅心 AK 卻一次都沒選 3.8bb。兩手都很能追。要是讓 HJ 拿著頂兩對或暗三條，反而是紅心 KJ 有更多能贏的河牌。',
  transfer:'假如 HJ 有 Q♠️T♠️，轉牌發 T❤️。你的兩張底牌都是紅心，卻已經輸給葫蘆。紅心 AK 和紅心 KJ 各能追幾張？',
  resolution:'紅心 AK 只剩 J❤️ 可以做出皇家同花順。紅心 KJ 除了 A❤️ 能做皇家同花順，9❤️ 也可以接成 K high 同花順。兩張都贏。',
  rule:'比較兩手同花聽牌，先挑對手真的過牌到你面前的強牌，逐張數出能補順或補花的牌，兩者都能補的只算一次。再回到他整個過牌範圍，看哪一手現在就有機會領先。',
  sections:[
    {title:'拿紅心 AK，先確認自己怎麼走到這裡',paragraphs:[
      '你在 BTN，面對 HJ 開到 2.2bb，AKs 約有 24% 跟注，其他加到 6.6bb。換成 LJ 開一樣大，平跟約有 31%。兩桌的同花 KJ 卻都會平跟。',
      '翻牌 HJ 約 70% 過牌，LJ 約 56% 過牌。兩人過牌時都還留著頂兩對和暗三條。比如 Q♠️T♠️，HJ 約有 62% 過牌，LJ 約 44% 過牌。',
      '輪到你行動。兩桌原解拿著紅心 AK 都有一半以上 check back。換成紅心 KJ，兩桌都不到 4% check back。AK 聽更大的花，KJ 則有更多牌能補順。先看看多出來的那幾張能不能贏。'
    ],chart:chart('開池者過牌，BTN 也過牌的頻率',()=>byDraw((id,h)=>rate(id,'X',h)),
      '先看 HJ，後看 LJ。四列都已經確定前面過牌，沒有把對手過牌的比例再乘一次。','call')},
    {title:'固定他拿頂兩對，轉牌先發 2☘️',paragraphs:[
      '如果你也過牌，轉牌發 2☘️。先固定對手拿 Q♠️T♠️。你拿紅心 AK，桌上兩張紅心，手裡兩張，還有九張紅心沒出來。T❤️ 讓他變葫蘆，扣掉一張，剩八張。',
      '發 J 你也贏。紅心 J 已經算過，還有三張非紅心 J，總共十一張。發 A 或 K，只有一對，照樣輸兩對。',
      '換成紅心 KJ。紅心還是八張能用。這次往上有 A 能接，往下有 9。兩個點數各三張非紅心，合計十四張。對方換成 Q♠️Q☘️，連 2❤️ 都會幫他補葫蘆，兩手又各少一張。',
      '如果轉牌先來 T❤️，對手拿 Q♠️T♠️ 已經有葫蘆。拿 A❤️K❤️ 只剩 J❤️ 可以追成皇家同花順。拿 K❤️J❤️ 除了能靠 A❤️ 贏，還能靠 9❤️ 做出 K 高同花順。這次兩組聽牌差的就是一張 9❤️。'
    ],chart:chart('轉牌 2☘️，44 張河牌裡你能獨贏幾張？',()=>draws.flatMap((h,i)=>
      ['QsTs','QsQc'].map((v,j)=>[(i?'KJ':'AK')+(j?' 對 QQ':' 對 QT'),round(44*showdownRates('QhTd4h2c',h,[v])[0])])),
      '四種對局沒有平分。試發 9🔷、2❤️、T❤️。9🔷 測試哪一手能成順，兩張紅心測試不同的葫蘆。',null,' 張'),
      riverStudy:{board:'QhTd4h2c',seats:['BTN','HJ'],hands:[draws,['QsTs','QsQc']],initial:'9d'}},
    {title:'對上強牌更能追，為什麼平均反而少贏？',paragraphs:[
      '回到翻牌，把所有轉牌都放回來。只看 HJ 過牌的 QT，紅心 KJ 有 49.94% 權益，紅心 AK 是 42.29%。只看 QQ、TT 和 44 三種暗三條，也是紅心 KJ 高出 7% 以上。',
      '可是 HJ 的過牌遠不只這些。你拿紅心 KJ，他還有 A❤️7❤️、A❤️9❤️ 等八種以紅心 A 為首的同花聽牌。加權合計約 4.24 組，碰到它們，你的權益只剩 36.82%。拿紅心 AK 就不會遇到這些牌。',
      '還有像 9❤️8❤️ 這樣的聽牌，兩手現在都領先它。把 HJ 所有過牌的組合加起來，兩手都要面對兩百多組。回到這個分母，紅心 AK 平均反而多分到約 4%。'
    ],chart:chart('HJ 已過牌，兩手紅心牌對哪些對手比較有利？',()=>draws.flatMap((h,i)=>{
      const k=i?'KJ':'AK',id=after[0];
      return [[k+' 對 QT',against(id,h,keep('QTo','QTs'))],[k+' 對暗三條',against(id,h,keep('QQ','TT','44'))],[k+' 對全部',eq(id,h)]];
    }),'前兩列各只看一小群牌，第三列也算進目前還沒成對的手牌。下面三列再把你的牌換成 KJ。')},
    {title:'真的打 3.8bb，碰到加注還有一半嗎？',paragraphs:[
      '現在你在 BTN 拿 K❤️J❤️，HJ 過牌。你打 3.8bb，他有約 46.6% 棄牌、46.3% 跟注、7.1% 加注。換成 LJ 先過牌，你同樣下注，碰到加注也約 6.9%。',
      '先單看 HJ 棄掉的牌。假如雙方都可以直接攤牌，你原本能分到約 76%，他也有約 24%。你把這些牌打掉，對方就沒機會再靠轉河追上或保住領先。遇到他跟注，你還有 61%。',
      '只把加注的牌留下來，你在兩桌仍有將近 52%。剛才看到他若是暗三條，你只有約四成。這兩個數字能同時成立，因為對手還有其他牌會加注。至於現在跟還是再加多少，還要看他加到的總額。'
    ],chart:chart('BTN 拿紅心 KJ 打 3.8bb，對手選了各種動作，你的牌還能分多少？',()=>['fold','call','raise'].flatMap((a,i)=>
      bets.map((id,j)=>[(j?'LJ ':'HJ ')+['棄牌','跟注','加注'][i],replyPercent(replyEquity(id,draws[1])[a].equity)])),
      '每列是紅心 KJ 的攤牌權益，先按對手會怎麼做分開計算。棄牌那兩列假設他還能看到河牌。',['fold','fold','call','call','raise','raise'])},
    {title:'想下注時，先量一下 check back 會少多少',paragraphs:[
      '對 HJ，紅心 KJ 打 3.8bb 比 check back 多 0.002bb，紅心 AK 打同樣大小少約 0.03bb。對 LJ，兩手的差距分別只有 0.002bb 和負的 0.003bb。',
      '這些差距都很小，可能受收斂誤差影響。反過來若拿紅心 KJ 直接推 32.8bb，對 HJ 和 LJ 都比過牌少超過 0.6bb。換成紅心 AK，全下少得更多。',
      '下一次拿到雙頭順加同花聽牌，check back 可以免費看一張。要打，也還有 2.3bb、3.8bb 這些選擇。剛才對暗三條多追三張，不等於該把四倍多底池全推進去。'
    ],chart:chips('打 3.8bb 跟過牌比，差多少 EV？',()=>byDraw((id,h)=>gain(id,h,'R3.8','X',3)),
      '兩張底牌都固定紅心。兩桌開池者都已經過牌，從 BTN 看到這個動作後開始比較。','raise')},
  ],
});


const tops=['QsTh','QsTc'],foes=['QdQc','4s4c','AhKh'];
const byTen=read=>tops.map((h,i)=>[i?'梅花 T':'紅心 T',read(h)]);
export const redTen=spot('red-ten',small,tops[0],['d35-HJ-SB-2','c35-HJ',small+'-X'],{
  title:'頂兩對換一張紅心 T，多贏 45 次還是一次？',
  tags:['SRP','SB','HJ','QTo','QQ','44','後門花','同花順'],
  focusByNode:{'c35-HJ':'QQ',[small+'-X']:'AKs'},
  intro:'35bb，HJ 開到 2.2bb。你在小盲拿 Q♠️T❤️ 跟注，大盲棄牌。翻牌 Q❤️T🔷4❤️，底池 6.4bb，雙方各剩 32.8bb。你有頂兩對和後門花。把手上的 T❤️ 換成 T☘️，牌力看起來還是頂兩對。',
  question:'如果 HJ 拿 Q🔷Q☘️，還是拿 A❤️K❤️，哪一次更需要你手上的 T 是紅心？',
  feedback:'對三條 Q，紅心 T 讓你多了 45 種贏法。對紅心 AK，自己補到普通同花也沒用，卻仍然能多贏一次。多出來的那一次，和對手原本能做成的皇家同花順有關。',
  transfer:'你拿 Q♠️T☘️，對手是 A❤️K❤️。轉牌發 T❤️，你已經有葫蘆。這次對手剩幾張可以反超？',
  resolution:'只剩 J❤️。他用手上的紅心 A、K 和桌上的紅心 Q、T，再補一張紅心 J，就能做成皇家同花順。發其他紅心都只是同花，仍然輸葫蘆。',
  rule:'拿一張紅心，除了看自己多了哪些同花，記得把這張牌從公共牌的可能性裡拿掉。它有時剛好是對手連成同花順不可少的一張。',
  sections:[
    {title:'先把同一手頂兩對的兩種顏色發到手上',paragraphs:[
      '小盲的 QTo 對 2.2bb 約 30.4% 平跟，約 8% 加到 8.3bb，其餘棄牌。翻牌剩三張 Q 和三張 T，能組成九種 QT。扣掉黑桃和梅花兩種同花，剩七種不同花。',
      '所以你在小盲這裡約有 7 乘 0.304，合計 2.128 組 QTo。Q♠️T❤️ 和 Q♠️T☘️ 都能到。輪到你先動，這兩手都是過牌。',
      '換個角度數 HJ。他拿 QQ、TT、44 都開池。你拿走一張 Q、一張 T，桌上又有一張 Q、一張 T，QQ 和 TT 就各剩一種。口袋 4 還有三種。紅心 T 換成梅花 T，不會改變這些數量。'
    ],chart:mass('你拿頂兩對，HJ 還能有幾組 QQ 和 44？',()=>['QQ','44'].flatMap(k=>
      byTen(h=>left(small,h,keep(k))).map(([name,n])=>[name+' 對 '+k,n])),
      '你手上的 Q 固定黑桃。HJ 的 QQ 只剩方塊和梅花這一種搭配。')},
    {title:'只對 QQ，先算沒有紅心 T 的一次',paragraphs:[
      '你拿 Q♠️T☘️，對方是 Q🔷Q☘️。如果只再來一張 T，你會有三張 T 帶一對 Q，對方卻有三張 Q 帶一對 T。要連來 T♠️ 和 T❤️，你才能靠四條反超。',
      '換成 Q♠️T❤️，兩張 T 一起出來仍然贏。多出來的是後門花。對方兩張 Q 都沒紅心，桌上又只有紅心 Q 和紅心 4，連同你拿走的一張 T，紅心還剩十張。任挑兩張有 45 種。',
      '這十張裡沒有 Q、T 或 4，兩張紅心也不會點數相同。只要補花，對手就沒辦法同時補成葫蘆。對上 4♠️4☘️ 也是一樣，多贏 45 種。'
    ],chart:chart('固定底牌，990 種轉河裡頂兩對能獨贏幾種？',()=>foes.flatMap((v,i)=>
      byTen(h=>round(990*showdownRates(nodes[small].board,h,[v])[0])).map(([name,n])=>[name+' 對 '+['QQ','44','AK'][i],n])),
      '三手對手牌依序是 Q🔷Q☘️、4♠️4☘️ 和 A❤️K❤️。六種對局都沒有平分。',null,' 種')},
    {title:'對手已經有兩張紅心，為什麼還能多贏一次？',paragraphs:[
      '先讓對手拿 A❤️K❤️。轉牌發 2❤️，你拿紅心 T，再來紅心就能補花，可是他已經有最大同花。你還是得靠剩下兩張 Q 或兩張 T 補葫蘆。換成梅花 T，也只能贏四張。',
      '回到翻牌找那多贏的一次。你拿梅花 T，轉河是 T❤️ 和 J❤️。你雖然有葫蘆，對手卻能連成皇家同花順。',
      '把手上的 T☘️ 和桌上的 T❤️ 交換。你仍然有三張 T 帶一對 Q，他卻失去皇家同花順，只剩普通同花。原本輸的那一次，剛好變成你贏。'
    ],chart:chart('轉牌固定 2❤️，44 張河牌裡你能贏幾張？',()=>foes.flatMap((v,i)=>
      byTen(h=>round(44*showdownRates('QhTd4h2h',h,[v])[0])).map(([name,n])=>[name+' 對 '+['QQ','44','AK'][i],n])),
      '試發 7❤️。對 QQ 和 44，手裡有紅心 T 才能贏。對紅心 AK，這張河牌怎麼換底牌都贏不了。',null,' 張'),
      riverStudy:{board:'QhTd4h2h',seats:['SB','HJ'],hands:[tops,foes],initial:'7h'}},
    {title:'把對手的紅心 T 也算進來',paragraphs:[
      '剛才都固定 HJ 的牌。現在讓他拿回所有開池的牌。你拿梅花 T，HJ 的兩張紅心合計約 30.53 組。換成紅心 T，只剩 24.53 組。',
      '剛好少六種。紅心 T 原本能搭 A、K、J、9、8 或 7。每一手都已經有一對 T，又在聽花。你拿走紅心 T，這些對手就不會出現。',
      '所有牌算回來，你的攤牌權益從 81.56% 升到 83.25%。小盲這張翻牌都是過牌。拿紅心 T，過牌比自己打 2.1bb 多約 0.02bb，差額可能有收斂誤差。換成直接推 32.8bb，則少約 0.34bb。'
    ],chart:chart('對 HJ 全部開池的牌，小盲兩種頂兩對有多少權益？',()=>byTen(h=>eq(small,h)),
      '這裡還沒要求 HJ 下注。你有紅心 T，對手能拿到的牌和自己能追的牌會一起改變。')},
  ],
});
