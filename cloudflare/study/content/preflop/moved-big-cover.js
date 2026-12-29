import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {againstCall,arrival,bySeat,call,deal,paired,raise,range,rows,seats,shove} from './moved-big-evidence.js';

const table=[...seats(7802,'UTG UTG+1 LJ HJ'),'ft-7802-CO-BB-R2p1','ft-7802-BTN-BB-R2'];
const [front,next,lj,hj,co,btn]=table;
const jacks=['J8s','J9s','QJs','AJs'];
const jack={
  id:'moved-big-jack-eight',title:'拿 J8s 會加到 9bb，換成 AJs 卻只跟？',
  ...deal('Js8s',[hj,front,next,lj,co,btn],['52bb','HJ','UTG','UTG+1','LJ','CO','BTN','J8s','J9s','AJs','AQs','KJo'],
    {'f7802-HJ':'KJo',[front]:'AQs',[next]:'AQs',[lj]:'AQs',[co]:'AJs',[btn]:'AJs'}),
  focus:'J8s',
  intro:'八人桌，均碼 40bb。前三家都棄，46bb 的 HJ 開到 2bb。CO、BTN 和小盲依序棄牌。你在大盲有 52bb，全桌最多，拿 J♠️8♠️。',
  question:'這手原解有六成多加到 9bb。改拿 A♠️J♠️，牌力更強，也擋住一些 AA 和 AK，應該更常加注嗎？',
  feedback:'對同一個 HJ，AJs 每次只跟。先挑一手他可能拿來開池的 KJo，看看你拿 J8s 和 AJs，哪一次更希望他跟你一起去看翻牌。',
  sections:[
    {title:'同樣帶 J，踢腳愈大反而愈少加注',paragraphs:[
      'HJ 這次開到 2bb，你能補 1bb 平跟，也可以加到 9bb 或推到 46bb。平跟後底池是 5.5bb。加到 9bb 被跟，底池就變成 19.5bb，兩家還能再打 37bb。',
      '先留一張 J♠️，另一張黑桃從 8、9 換到 Q、A。加到 9bb 的比例從約 62% 降到 3%，到了 QJs 和 AJs，每次都只跟。這四手都不直接推。',
    ],chart:chart('大盲 52bb，對 HJ 開 2bb 拿這四手有多常加到 9bb？',rows(jacks,h=>rate(hj,'R9',h)),
    '每列從大盲拿到該手牌的次數算起。沒加注的部分都平跟。',Array(4).fill('raise'))},
    {title:'你想不想打掉 KJo？',paragraphs:[
      '假設 HJ 拿 K❤️J🔷，翻牌 J☘️6🔷2♠️。你拿 J♠️8♠️，頂對輸踢腳。改成 A♠️J♠️，換你踢腳領先。翻牌前這兩手都能擋掉他三組 KJo，擋住的卻是價值完全不同的對手。',
      '只看起手牌，J8s 對 KJo 約有 30% 攤牌權益，AJs 卻有約 75%。你加注如果能讓 KJo 棄牌，J8s 打掉了一手原本領先自己的牌。AJs 如果也這麼做，就失去一個會一起中頂對、自己卻占優勢的對手。',
      'HJ 會開到 2bb 的還有 QJo、JTo。扣掉你那張 J，這三手各九組。他會不會拿其中哪一手跟 9bb，這裡只做條件推演，沒有把他的開池牌當成跟注牌。',
    ],chart:chart('大盲拿 J8s 或 AJs，對 HJ 的三種不同花 Jx 能分到多少底池？',()=>['KJo','QJo','JTo'].flatMap(v=>['J8s','AJs'].map(h=>[
      h+' 對 '+v,percent(range(hj,h).kept.find(o=>o.name===v).eq),
    ])),'這是兩手指定起手牌的平均攤牌權益，包含平分。沒有固定上面舉例的翻牌。')},
    {title:'先學會不把 AJs 加大，再管 J8s 混多少',paragraphs:[
      'J8s 加到 9bb 比平跟只多約 0.005bb。J9s 則少約 0.016bb。兩手的加注比例雖然差很遠，實戰都拿去平跟，這裡付出的代價不大。',
      '改看 AJs，加到 9bb 比平跟少約 0.19bb，推到 46bb 更少約 0.77bb。這手也有黑桃同花的機會，還能在 A 高或 J 高翻牌向較弱的頂對拿價值。平跟讓對方保留所有較小踢腳。',
    ],chart:chart('同一位 HJ 開池，大盲加到 9bb 比平跟多贏多少？',rows(jacks,h=>againstCall(hj,h,'R9')),
    '這裡是大盲對整個開池範圍的 EV，包含 HJ 面對加注的回應。負數表示平跟較好。',null,'bb')},
    {title:'把 J 升成 Q，哪個位置開始加注？',paragraphs:[
      '同一桌，你坐在大盲不動。依序換 37bb 的 UTG、43bb 的 UTG+1、31bb 的 LJ、46bb 的 HJ、49bb 的 CO 或 34bb 的 BTN 開池。只有 CO 開 2.1bb，其他人都開到 2bb。每次其他人全棄。',
      'AQs 面對前兩家都只跟。遇到 LJ 和 HJ，分別約 78% 和 88% 會再加注。到了 CO 和 BTN，每次都加。HJ 拿 AJo，剛才你拿 AJs，兩人踢腳一樣。拿 AQs 時，反而是你在踢腳上領先。',
      '從 AJs 換成 AQs，你能壓制的開池牌也跟著換。只是對 HJ，加到 9bb 比平跟多不到 0.002bb。解的精度就可能影響這八成多的比例。',
    ],chart:chart('大盲拿 AQs，對六個位置各有多常用非全下的 3bet？',bySeat(table,id=>rate(id,raise(id),'AQs')),
    '從 UTG 到 BTN，可用尺寸依序是 8.5、8.5、8、9、9.45、8bb。原解這手沒有直接推。',Array(6).fill('raise'))},
    {title:'AJs 要等到 BTN 才改打法',paragraphs:[
      '換回 AJs，對前五家平跟都贏過非全下加注。即使 CO 約 36% 開到 2.1bb，原解還是每次只跟。直到 BTN 約 48% 開到 2bb，才每次加到 8bb。',
      '拿 AJs 對 CO，按兩家底牌估算約有 61% 攤牌權益，對 BTN 約 63%。兩個人都比你弱的牌很多，卻只有後者加注比較好。對 BTN 被跟後只剩 26bb 有效後手，對 CO 被跟還有 39.55bb。能打的深度和對手範圍都變了。',
      '對 BTN 換成 KJs，解裡每次平跟，加到 8bb 反而比平跟少賺約 0.11bb。兩手同樣能做出 J 高的頂對，遇到 AJ 時，KJs 會被壓踢腳，AJs 卻能平分。',
    ],chart:chart('大盲拿 AJs，非全下 3bet 比平跟多贏多少？',bySeat(table,id=>againstCall(id,'AJs',raise(id))),
    '加注尺寸和上一張圖相同。這裡只有對 BTN，加注的 EV 高過平跟。',null,'bb')},
    {title:'J8s 也只在這一處常加注',paragraphs:[
      '最後回到 J8s。你如果記成 J8s 比 AJs 更適合加注，換個位置很快就錯。對 31bb 的 LJ，J8s 加到 8bb 比平跟少約 0.11bb。對 34bb 的 BTN，也少約 0.14bb。',
      '拿 HJ 這一桌當練習，先說出你想讓哪些比自己好的牌棄掉，哪些較差的牌願意留下來。開池位置一換，願意跟注和會被打掉的牌都可能不同。想得出理由以後，仍要回頭跟平跟的 EV 比。',
    ],chart:chart('同一桌，大盲拿 J8s 對六家有多常用非全下的 3bet？',bySeat(table,id=>rate(id,raise(id),'J8s')),
    '這手只對 HJ 常用 3bet。大盲六次都沒有直接推。',Array(6).fill('raise'))},
  ],
  rule:'同樣帶 J，先找對手也帶 J 的牌。你的加注如果能打掉它，差踢腳可能受益，好踢腳卻可能失去價值。最後記得比較加注和平跟的 EV。',
  transfer:'這一桌 BTN 開到 2bb，你拿 K♠️J♠️。AJs 會每次加到 8bb，KJs 也跟著加嗎？',
  resolution:'原解 KJs 每次平跟，加到 8bb 會少贏約 0.11bb。與其記住同花大牌都要加，不如把 AJs、KJs 和 J8s 分別放回 BTN 的開池牌裡看。',
};

const three=[lj,co,btn];
const cover={
  id:'moved-big-cover',title:'大盲籌碼全桌最多，88 對 BTN 推 34bb，對 LJ 卻不推 31bb',
  ...deal('8s8d',[btn,lj,co,front,next,hj],['52bb','31bb','34bb','LJ','CO','BTN','88','99','QQ','AA','95o','95s'],
    {[front]:'99',[next]:'99',[hj]:'99','f7802-LJ':'K8o','f7802-BTN':'K8o'}),
  focus:'88',
  intro:'八人桌，均碼 40bb。五家棄牌，34bb 的 BTN 開到 2bb，28bb 的小盲棄牌。你在大盲有 52bb，拿 8♠️8🔷，底池 4.5bb。',
  question:'這桌你能讓所有人出局。BTN 開池，原解拿 88 每次推到 34bb。換成 31bb 的 LJ 開到 2bb，其他人都棄牌。你推回去還少冒 3bb 的風險，該照推嗎？',
  feedback:'對 LJ 一次都不推，約七成平跟、三成加到 8bb。你能跟所有人打光，但你想和哪一批牌打到三十幾個大盲，才是這裡的分別。',
  sections:[
    {title:'先把推的次數數清楚',paragraphs:[
      '這桌從 UTG 到 BTN，籌碼依序有 37、43、31、46、49、34bb。假設輪到其中一家先開池，CO 開到 2.1bb，其他人開到 2bb。中間的人都棄牌，輪到你在大盲行動。你只跟就能看翻牌，推回去則輪到開池者決定跟或棄。',
      '先看原解對每一家開池會拿多少底牌推。除了對 BTN 約 5.23%，其他五次連 0.03% 都不到。LJ 雖然只有 31bb，原解也幾乎不推回去。',
      '大盲如果真拿到 99，對 LJ 約 2.14% 會推。99 只占六組，還要乘上它出現的比重。拿到 99 時約有 2% 會全下，不代表整個範圍有 2% 會全下。',
    ],chart:chart('各有一百萬次面對這個位置開池，大盲預計直接推幾次？',bySeat(table,id=>Math.round(nodes[id].actions.find(a=>a.code===shove(id)).freq*1e6)),
    '依照大盲的整體頻率換算，六家分開計算。前五個位置都極少遇到大盲推回去，零星的次數可能受求解精度影響。',Array(6).fill('jam'),' 次')},
    {title:'先看能被你推回去的牌有多少',paragraphs:[
      '取三位開池者。LJ 後面五家裡，你、HJ、CO 和 BTN 都比他深。他開到 2bb 的比例約 24%。BTN 後面只剩兩個盲位，只有你能淘汰他。他開到 2bb 的比例約 48%。',
      '再把位於中間的 CO 放進來。CO 有 49bb，身後三家也只有你比他深，可是他開到 2.1bb 的牌只有約 36%。同樣只有大盲能讓他出局，他面對的家數和能打的深度都不同。',
    ],chart:chart('LJ、CO、BTN 各拿多少起手牌用這個尺寸開池？',bySeat(three,arrival),
    'LJ 和 BTN 開到 2bb，CO 開到 2.1bb。還沒扣掉你手上的 88。',Array(3).fill('raise'))},
    {title:'你手裡的 88，剛好拿掉一些想遇到的牌',paragraphs:[
      '拿走兩張 8，對手的 99、TT、JJ、QQ、KK、AA 一組都不會少。K8o、Q8o、J8o、T8o 則從各十二組降到六組。這些牌碰到你的 88，都只有一張牌比 8 大。',
      'LJ 這四手都沒拿來開 2bb。BTN 扣完你的 88，還有整整二十四組開到 2bb。你擋住的弱牌對兩個範圍影響不同。即使已經扣掉這些組合，只按兩家底牌估算，88 對 BTN 還有約 61% 攤牌權益。',
      '如果你拿 88 加注，對方有機會棄掉兩張高牌，你就不必再讓他們看翻牌。不過你原本領先的 K8o 也可能一起棄，所以不能只看對方起手牌寬，就推論任何牌都值得推。',
    ],chart:chart('大盲拿 88，對著三家開池牌各有多少攤牌權益？',bySeat(three,id=>percent(range(id,'88').eq)),
    '已扣大盲兩張底牌。只比較開池者和大盲，沒有估其他人棄牌的影響。')},
    {title:'對 CO 推，代價比對 BTN 更大',paragraphs:[
      '大盲對 LJ 推到 31bb 要再放 30bb，對 BTN 推到 34bb 要再放 33bb。對 CO 推到 49bb，卻要再放 48bb。原來可以直接拿走的底池只從 4.5bb 變成 4.6bb。',
      '原解對 LJ 和 CO 都以平跟為主，大約三成再加注。兩次再加注和平跟都差不到 0.002bb。推卻各比再加注少約 0.12bb 和 0.37bb。',
      '對 BTN，88 推比加到 8bb 多約 0.07bb，卻比平跟多約 0.77bb。這次最該記住的，是別再像前兩次一樣只跟。',
    ],chart:chart('大盲拿 88，推比非全下 3bet 多贏多少？',bySeat(three,id=>gap(id,'88',shove(id),raise(id))),
    '對 LJ 和 BTN，另一個尺寸是加到 8bb。對 CO 則是加到 9.45bb。',null,'bb')},
    {title:'比 88 更強，反而要少推',paragraphs:[
      '現在只看 BTN 開 2bb。大盲拿 99，推和加到 8bb 差不到 0.001bb，約四成推。換成 QQ，推就比加到 8bb 少約 0.74bb，AA 更少約 2.26bb。',
      '你拿 88，BTN 如果拿 KQo 棄掉，少了一個有兩張高牌的對手。你拿 AA，KQo 只中一對就贏不了你，反而可能用那一對繼續跟。原解拿 QQ、AA 都每次加到 8bb，留給對方決定願不願再放 6bb 進來。',
      '另一端的 22 面對 BTN，平跟和推差不到 0.001bb。加到 8bb 卻比平跟少約 0.44bb。即使都在考慮直接推，22 和 99 放棄推之後能選的好打法也不同。',
    ],chart:chart('面對 34bb 的 BTN，大盲推到 34bb 比加到 8bb 多贏多少？',rows(['99','QQ','AA'],h=>gap(btn,h,'R34','R8')),
    '三手都主動加注。99 兩個尺寸幾乎打平，求解精度可能影響比例。',null,'bb')},
    {title:'底池只差 0.1bb，邊界牌也要跟著換',paragraphs:[
      '拿 9♠️5🔷，對 CO 補 1.1bb 爭 5.7bb，原解每次棄。對 BTN 補 1bb 爭 5.5bb，每次跟。兩次價格不同，BTN 也帶了更多牌進來，不能把差距全算給 0.1bb。',
      '只把 5 換成黑桃，兩次都能跟，對 CO 跟注還多贏約 0.47bb。即使你有全桌最多籌碼，也不需要把這些能平跟的牌拿去推。對 CO，95s 推到 49bb 連棄牌都不如。',
    ],chart:chart('同桌面對 CO、BTN 開池，拿 95o 和 95s 平跟比棄牌多贏多少？',paired([co,btn],['CO','BTN'],['95o','95s'],call),
    '每手先看 CO 的 2.1bb，再看 BTN 的 2bb。平跟之後，還要在沒位置的情況下打翻牌。',null,'bb')},
  ],
  rule:'大盲能讓所有人出局，不表示手裡每一張牌都值得把對手推滿。先看能打多深，再看他用這個尺寸開哪些牌，最後比較平跟和兩個加注尺寸。',
  transfer:'對 BTN 開到 2bb，你拿 22。有些小對子會直接推，那 22 要在推和加到 8bb 之間挑嗎？',
  resolution:'這裡主要是在平跟和推之間挑。22 平跟和推只差約 0.0006bb，加到 8bb 卻比平跟少約 0.44bb。別把 99 的兩個加注尺寸直接搬過來。',
};

export const coverBlinds=[jack,cover];
