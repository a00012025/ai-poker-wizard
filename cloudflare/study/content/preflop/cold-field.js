import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {callEV} from '../core/rfi-evidence.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {closer,reraiser,seats,thirdSeat} from './cold-field-lines.js';

const depths=[25,30],hands=['KQs','AQo'];
const jamAtBB=d=>thirdSeat(d,'BB',true);
const jam=(d,h)=>versus(reraiser(d),h,'RAI');
const aces=['AQo','ATs','A5s','A4s'];
const byDepth=read=>depths.flatMap(d=>hands.map(h=>[d+'bb '+h,read(jam(d,h))]));
const tags=['翻前','Chip EV','LJ','CO',...seats];

const kickers={
  id:'cold-kicker-cross',title:'CO 同樣推進來，25bb 想拿 AQo，30bb 怎麼換成 KQs？',
  tags:[...tags,'25bb','30bb','KQs','AQo','3bet 全下'],focus:'KQs',
  nodeIds:[...depths.map(jamAtBB),...depths.map(closer),...depths.map(reraiser)],
  intro:'LJ 開到 2.1bb，CO 全下，BTN 和 SB 都棄牌。大盲如果能在 AQo 和 KQs 之間選，哪手牌比較想拿來跟注全下？',
  question:'25bb，AQo 跟注可以多賺 0.416bb，KQs 跟注卻要少賺 1.238bb。加深到 30bb，兩手的順序有沒有可能反過來？',
  feedback:'先把還能跟進來的 LJ 暫時放到一旁。看看這兩手對 CO 的全下範圍，哪一手的單挑權益變化比較大。',
  sections:[
    {title:'多帶 5bb，兩手牌往相反的方向走',paragraphs:[
      '把每一手牌分開算。AQo 對 CO 的單挑權益從 47.83% 掉到 44.49%。這一段滿好想像，CO 推更多籌碼，願意推進來的牌從 4.45% 縮到 1.49%，遇到大牌的機會可能更高。',
      '但拿 KQs，對上縮小的範圍，單挑權益反而從 43.64% 升到 46.59%。只知道對手推得比較少，連往哪個方向調整都還不確定。',
      '先找一種會讓兩手表現差很多的牌。對方拿 A5s，AQo 同樣有一張 A，踢腳還比較大。KQs 呢？只要兩邊都沒中，底池就是對方的。',
    ],chart:chart('只和 CO 攤牌，各有多少權益？',()=>byDepth(g=>percent(g.eq)),
      '每一列都先扣掉大盲自己的兩張牌。這是單挑估算，還沒考慮 LJ 要不要一起跟。')},
    {title:'消失最快的是 AQo',paragraphs:[
      '25bb，CO 拿 AKo 全部直接推，拿 AQo 也全部直接推。不同花各有十二組，兩手合計二十四組。30bb 的時候，AKo 還有六成多推，AQo 卻只剩一成多。',
      '把它們換成組合數。AKo 約剩 7.54 組，AQo 剩 1.49 組。原本 25bb 還有 ATs、A5s 和 A4s 跟著全下，現在這三手也沒了。',
      '再往下看，CO 拿 QJs 還是九成多全下，兩桌差不到 0.04 組。KJs 也還有 2.62 組。看起來少推了很多牌，這兩手卻留了大半。想一下，面對 KJs 和 QJs，你比較希望拿 AQo 還是 KQs？',
    ],chart:chart('扣大盲的底牌以前，CO 有幾組會推？',()=>
      ['AKo','AQo','KJs','QJs'].flatMap(h=>depths.map(d=>[h+' '+d+'bb',handCombos(reraiser(d),h,'RAI')])),
      '全下頻率要先乘上每手原本的組合數。QJs 最多四組，AQo 最多十二組。','jam',' 組')},
    {title:'AKo 也變少，怎麼更常撞到？',paragraphs:[
      '輪回大盲，先拿 A♠️Q🔷。CO 還有三張 A 可以配 K，所以滿打滿算剩九組 AKo。25bb 這九組全都會推。30bb 乘上 62.8%，剩下約 5.65 組。',
      '接著算分母。25bb 扣掉自己的兩張牌，整個全下範圍大概 48.08 組。30bb 只剩約 16.30 組。原本九組占不到兩成，現在五組多卻占了三成半。',
      '這對 AQo 有多傷？如果只對 AKo，攤牌大概只剩四分之一。換成 KQs，雖然跟著被壓制，至少還有同花的機會，對 AKo 約有三成。兩手都怕撞到這一段，程度不同。',
    ],chart:chart('大盲拿 AQo，CO 推進來的牌有多少是 AKo？',()=>
      depths.map(d=>[d+'bb',shareOf(jam(d,'AQo'),['AKo'])]),
      '只看 CO 確定已經全下的時候。分母是拿走 AQo 以後，還能全下的所有組合。')},
    {title:'對 KQs 更重要的是，少撞到哪些 A？',paragraphs:[
      '把 AQo、ATs、A5s、A4s 先放在一起。拿 KQs 面對這四手，遇到 AQo，共用的 Q 被對方踢腳壓著。遇到另外三手，現在也都落後一張 A。',
      '換成拿 AQo，對方也拿 AQo 大多會平分，遇到 ATs、A5s、A4s 則有接近七成權益。拿走 KQs，比較容易遇到這幾手，偏偏這幾手又是 KQs 比較不想遇到的。',
      '看 25bb，拿 KQs 這一群占 CO 全下的三成多。30bb 掉到 7% 左右。留在裡面的 KJs、QJs，KQs 分別可以靠 Q 和 K 去壓住對方的 J。這時剩下的牌對 KQs 友善多了。',
    ],chart:chart('CO 全下後，AQo、ATs、A5s、A4s 合計占多少？',()=>byDepth(g=>shareOf(g,aces)),
      '每一列標的是大盲底牌。拿 AQo 會擋掉部分 A，拿 KQs 就留住這些 A。')},
    {title:'只拿走這四手，兩手牌會不會換順序？',paragraphs:[
      '回到 25bb，保留 CO 原本推進來的口袋對、AK 和其他同花牌。現在只把剛才那四手 A 拿掉，其餘每手的權重都不變，再算一次單挑。',
      'KQs 升到 47.62%，AQo 卻退到 44.52%。保留原本的碼量，連 AKo 都沒多放一組，順序已經反過來了。少掉的牌剛好同時拿走了 AQo 的好處和 KQs 的麻煩。',
      '這個假設只回答「對這批牌攤牌會怎麼變」。被拿掉的牌如果改成平跟、非全下 3bet 或棄牌，其他人會跟著調整。要知道調整後的策略和 EV，還得重新求解。',
    ],chart:chart('固定 25bb，只改一群牌的權重',()=>hands.flatMap(h=>{
      const g=jam(25,h);
      return [[h+' 原本',percent(g.eq)],[h+' 拿走四手',equityWithout(g,aces)]];
    }),'拿掉的是對方四種牌型，兩邊都照剩下的合法組合重新加權。')},
    {title:'輪到真的要跟注，先看還有誰沒表態',paragraphs:[
      '30bb，大盲拿 KQs 的單挑權益有 46.59%，已經超過只跟 CO 打的 45.60% 門檻。可是 LJ 還沒動。原解大盲跟 KQs 比棄牌少賺 0.155bb，跟 AQo 更少了 1.359bb。兩手的順序是換了，決定卻一樣，兩手都棄牌。',
      '換大盲棄牌，把選擇交回 LJ。開池的 2.1bb 已經在底池，現在補 27.9bb，跟完一共 62.5bb，打平要 44.64%。LJ 真的可以跟 CO 單挑。KQs 跟進去多賺 1.089bb，AQo 就在跟棄邊緣。',
      '兩家直接攤牌的估算沒還原先前玩家的棄牌分布，也有勝率估計誤差。像 LJ 的 AQo 只差 0.004bb，還可能受收斂誤差影響。這種地方留給混合策略就好。',
    ],chart:chart('30bb，跟注全下相對棄牌的 EV',()=>
      [jamAtBB(30),closer(30)].flatMap((id,i)=>hands.map(h=>[(i?'LJ':'BB')+' '+h,callEV(id,h)])),
      'BB 後面還有 LJ，輪到 LJ 時已經確定只剩 CO。',null,'bb')},
  ],
  rule:'對手少推了，先找少掉的是哪幾手。共用一張點數的牌，踢腳大還是小，會讓同一批組合的消失對兩手牌產生相反的影響。',
  transfer:'如果把 AQo 換成 AQs，30bb 的大盲還要棄牌嗎？',
  resolution:'AQs 跟注全下比棄牌多賺 0.642bb。少了弱 A 一樣有影響，但遇到 AKo 時同花能追回一些權益，碰到口袋對也比較有機會。這次已經能跨過跟注門檻。',
};

export const coldFieldComparisons=[kickers];
