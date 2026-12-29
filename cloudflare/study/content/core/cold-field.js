import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {callEV} from './rfi-evidence.js';
import {percent,versus} from './defence-ranges.js';
import {closer,matchPrice,reraiser,seats,thirdSeat} from '../preflop/cold-field-lines.js';

const jam=d=>[...seats.map(s=>thirdSeat(d,s,true)),closer(d)];
const tag=['翻前','Chip EV','LJ','CO',...seats];
const pair=['AQs','AQo'];
const co25=reraiser(25);

const priceLesson={
  id:'core-cold-button',topic:'threebet',focus:'AQo',
  title:'CO 推了 25bb，拿 AQo 從 BTN 移到大盲，為什麼就能跟？',
  aim:'先算單挑的跟注門檻，再把還能跟注全下的人放回來，最後讓開池方自己拿 AQo',
  tags:[...tag,'25bb','30bb','3bet 全下','第三家','AQo','AQs'],
  nodeIds:[...jam(25),...jam(30),co25,reraiser(30)],
  holding:'AsQd',
  intro:'8 人桌，每人 25bb。LJ 開到 2.1bb，HJ 棄牌，CO 直接推。BTN 低頭看見 A♠️Q🔷。兩個人已經放了錢，輪到我們第一次決定要不要入池。',
  question:'假設你知道 AQo 對 CO 大約有 48% 勝率，夠不夠跟？',
  feedback:'先假設其餘的人都蓋。算完以後，再一位一位看，這個假設在哪個位置才真的成立。',
  sections:[
    {title:'跟注以前，桌上已經有 29.6bb',paragraphs:[
      '小盲 0.5bb、大盲 1bb，加上前注合計 1bb，開池前先有 2.5bb。再加上 LJ 的 2.1bb 和 CO 的 25bb，現在底池有 29.6bb。',
      '如果兩盲和 LJ 都棄牌，你在 BTN 要拿出 25bb，跟完一共 54.6bb。25 除以 54.6，打平只需要 45.79%。接下來就看 AQo 對 CO 的全下範圍有多少勝率。',
      '換到 SB，手上還要拿出 24.5bb，在 BB 再補 24bb 就好。大盲已經付的 1bb 本來就算在底池裡，不需要再加一次。輪回 LJ，前面放了 2.1bb，只要補 22.9bb，門檻最低。',
    ],chart:chart('只跟 CO 單挑，跟注全下需要多少權益？',()=>jam(25).map(id=>{
      const {cost,pot}=matchPrice(id);
      return [nodes[id].actor,percent(cost/pot)];
    }),'每一列都假設其他人棄牌，底池裡保留他們已經放進來的籌碼。換座位時，拿到 AQo 的人也跟著換。')},
    {title:'先核對一下，AQo 真的有快五成嗎？',paragraphs:[
      '把 CO 的全下範圍攤開。AKo 全部直接推，AQo 也全部直接推。比較意外的是，AA、KK、QQ 在這個尺寸一組都沒有。這三手有一部分平跟，另一部分加到 6.1bb。',
      '那還有哪些牌跟著推進來？KJs 全部直接推，QJs 也推了九成多。拿 AQo 碰上 QJs，雙方一起中 Q，踢腳是我們的大。碰上 A5s，一起中 A，領先的也還是我們。',
      '拿掉 A♠️ 和 Q🔷，把剩下每一種牌照 CO 推進來的組合數加權。用兩家直接攤牌的勝率去估，AQo 有 47.83%。看起來三個位置都值得跟注全下。',
    ],chart:chart('LJ 開池，CO 拿到各手牌多常全下？',()=>
      ['AA','AKo','AQo','KJs','QJs','A5s'].map(h=>[h,rate(co25,'RAI',h)]),
      '每一手各從 100% 開始。AKo 和 KJs 全部直接推，前者有十二組，後者只有四組。','jam')},
    {title:'如果現在就能把牌翻開，BTN 可以多賺 1.12bb',paragraphs:[
      '用 47.83% 乘上 54.6bb，扣掉跟進去的 25bb。假如其他人一定棄牌，拿 AQo 跟注大約會比棄牌多賺 1.12bb。對照解裡的跟注 EV，卻比棄牌少了 0.418bb。',
      '差別在哪裡？BTN 跟了，小盲和大盲還能跟。即使兩個盲位都棄牌，LJ 有 AA 可以跟注全下，有 KK 也可以跟注全下。多一家跟進來，底池變大，但原本對 CO 的 47.83% 就不能繼續用了。',
      '下面的單挑估算只扣自己兩張底牌。原解還會考慮不同座位拿什麼牌棄、拿什麼牌繼續。兩條數字的落差可以提醒我們還漏算了什麼，不能把差額全算在某一個人身上。',
    ],chart:chart('拿 AQo 跟注全下，比棄牌多賺多少？',()=>jam(25).slice(0,3).flatMap(id=>{
      const {cost,pot}=matchPrice(id),seat=nodes[id].actor;
      const estimate=versus(co25,'AQo','RAI').eq*pot-cost;
      return [[seat+' 假設單挑',+estimate.toFixed(3)],[seat+' 實際決策',callEV(id,'AQo')]];
    }),'每組上面一列假設其餘玩家自動棄牌，下面一列保留他們之後的決定。',null,'bb')},
    {title:'同一手 AQo，誰真的可以關門？',paragraphs:[
      '輪到 SB，BTN 已經棄牌。身後少一個人，自己還少補半個大盲，跟注和棄牌的 EV 只差 0.002bb。SB 跟了 29%，這麼小的 EV 差可能落在求解的收斂誤差內。',
      '輪到 BB，剩下一個 LJ 能跟注全下。BB 跟注已經多賺了 0.416bb，AQo 全部跟注。這裡很容易誤以為自己在大盲就能關門，意思是跟了以後再也沒有人能決定要不要放錢。',
      '還記得原本開池的 2.1bb 嗎？BTN 和兩個盲位都做完決定，最後行動的仍是 LJ。這裡先看三家都棄牌的情況。把同一手 AQo 發給他，跟注比棄牌多賺 2.428bb。BB 和 LJ 全部跟注，選錯時要付的代價卻差了兩個大盲。',
      '換成 AJs，差距就影響到要不要跟注了。BB 只對推的那一家估計有約 46.4% 勝率，已超過單挑需要的 44.8%。但 LJ 仍能跟，BB 跟注反而比棄牌少賺約 0.03bb。等到真的輪回 LJ，同一手跟注卻多賺約 1.53bb。',
    ],chart:chart('坐在哪裡，AQo 才開始跟？',()=>jam(25).map(id=>[nodes[id].actor,rate(id,'C','AQo')]),
      '每一列都從前面的人已經棄牌、輪到該位置開始算。LJ 是原本的開池方。','call')},
    {title:'把 Q🔷 換成 Q♠️，還要挑位置嗎？',paragraphs:[
      'A♠️Q♠️ 對這批全下的單挑權益約 50.49%，只比不同花多 2.66%。假設底池有 54.6bb，光這樣就多了約 1.45bb。',
      '兩張牌同花，除了有機會靠同花反超 AKo，擋掉的組合也略有不同。A♠️Q🔷 留給 CO 七組 AQo，A♠️Q♠️ 只留六組。',
      '把後面的人也算進去，BTN 拿 AQs 已經可以賺 1.341bb，三家都還能跟注全下。對照同位置的 AQo，跟注反而虧 0.418bb。兩手的單挑權益只差 2.66%，放進這個底池，就可能改變跟注的決定。',
    ],chart:chart('換一種花色，跟注全下相對棄牌的 EV',()=>seats.flatMap(s=>
      pair.map(h=>[s+' '+h,callEV(thirdSeat(25,s,true),h)])),
      '每組上面是同花，下面是不同花。這裡看完整決策的差距。',null,'bb')},
    {title:'加深到 30bb，CO 直接全下的牌變少了',paragraphs:[
      '30bb 仍然開 2.1bb。現在 CO 的全下從 4.45% 縮到 1.49%，AKo、AQo 進到全下裡的比例變了，A5s、A4s 也不再跟著推。用同樣的方法估，AQo 單挑降到 44.49%。',
      '大盲要補 29bb，跟完 63.6bb，單挑打平就要 45.60%。還沒把 LJ 跟進來的可能算進去，已經不夠。回到原解，BB 跟注要少賺 1.359bb。等到開池的 LJ 做決定，跟注和棄牌的 EV 才又接近。',
      '這兩桌除了碼量，能選的再加注尺寸也不同。遇到另一個深度，先確認對手還會不會把那些比較弱的 A 推進來，才知道自己願意跟注全下到哪一手。',
    ],chart:chart('CO 推 30bb，AQo 跟注相對棄牌的 EV',()=>jam(30).map(id=>[nodes[id].actor,callEV(id,'AQo')]),
      '前面三家都還沒入池。最後一列換成已經開到 2.1bb 的 LJ。',null,'bb')},
  ],
  rule:'遇到全下先算自己還要補多少。拿這個價格對照單挑權益，再數一次，後面還有幾個人能跟注全下，原本開池的那一家也要算進去。',
  transfer:'25bb 換成大盲拿 AJs。估計單挑有 46.42%，比打平要的 44.78% 高，能不能放心跟？',
  resolution:'大盲跟注比棄牌仍少約 0.028bb，原解棄牌。LJ 如果拿同一手 AJs，跟反而多賺 1.532bb。這一手再提醒一次，坐在大盲跟真正關門，還隔著一個開池方。',
};

export const coldField=[priceLesson];
