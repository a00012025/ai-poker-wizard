import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {callEV,size} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';

const seats=['HJ','CO'];
const three=seats.map(seat=>'d40-'+seat+'-SB-2');
const cold=['br-d40-HJ-SB-2-R7.8','br-d40-CO-SB-2-R8.6'];
const back=cold.map(id=>id+'-F');
const calls=back.map(id=>id+'-RAI');

export const coldOpener={
  id:'cold-raise-price',focus:'A4s',tags:['翻前','Chip EV','40bb','HJ','CO','SB','BB','A4s','AQo','冷 4b'],
  nodeIds:[cold[1],cold[0],...back,...three,...calls],
  title:'40bb，SB 加到 8.6bb，CO 敢推的 A4s，BB 能跟著推嗎？',
  holding:'Ac4c',
  intro:'CO 開到 2.3bb，BTN 棄牌，SB 加到 8.6bb。你在大盲拿 A☘️4☘️。你記得在 CO 開池，有時會拿這一手回推 40bb。坐在大盲還能不能這樣打？',
  question:'兩個人對同一個 SB，都擋到 AA。大盲已經投入 1bb，看起來也有點折扣，為什麼這裡反而要棄牌？',
  feedback:'假設你棄牌，下一個做決定的人是誰？換成他推，得有幾家棄牌才能直接拿下底池？他自己又要再放多少籌碼？',
  sections:[
    {title:'同一手牌，兩個座位的風險差了多少？',paragraphs:[
      '大盲面前的底池有 12.9bb，包含前注、你已經放的 1bb、CO 的 2.3bb 和 SB 的 8.6bb。推 40bb 要再放 39bb，先等 CO 決定要不要跟，然後才輪到小盲。',
      '現在假設你已經棄牌。輪到 CO，他面前還是 12.9bb，自己只要再放 37.7bb。更重要的是，他確定只要小盲棄牌就能拿走底池。原解 CO 拿 A4s 約六成會推，BB 拿 A4s 卻全部棄牌。',
      '對照 HJ 開到 2.3bb、SB 加到 7.8bb 的另一桌。HJ 推 A4s 只剩 13%，BB 還是完全不推。兩桌都要先區分，自己是原本開池的人，還是中間還隔著一個開池的人。',
    ],chart:chart('A4s 推 40bb 和棄牌的 EV 差，分別坐在 BB 和開池位置',()=>seats.flatMap((s,i)=>[
      [s+' 開、BB 推',gap(cold[i],'A4s','RAI','F')],[s+' 自己推',gap(back[i],'A4s','RAI','F')]]),
      '大盲棄牌後才輪到開池者做這個決定。CO 開池這桌，大盲有 12 種手牌的權重超過實際組數。像 ATs 只有 4 組，原解卻算成 5.74 組。表中 45 格有逐手 EV，其餘 124 格只顯示概略頻率。本例只比較權重正常的 A4s 和 AQo，不用整張表估計跟注或全下的組數。',null,'bb')},
    {title:'小盲 3bet 更多，A4s 怎麼推得更差？',paragraphs:[
      '小盲面對 HJ，約 8.55% 加到 7.8bb。換成 CO，約 11.23% 加到 8.6bb。多了哪些牌？先看 A8o。你拿走一張 A，前一桌沒有這手非全下 3bet，後一桌約有 8.24 組。',
      '再看 AKo，扣完你的牌，前面那桌只剩約 3.33 組，後面卻有九組。就算把 A8o 當作比較弱的 A，它的踢腳仍然大過你的 4。在 A♠️7🔷2❤️，對上這兩手都可能讓你多跟注幾次。',
      '要是拿 AQo，情況就不同了。AKo 一樣很麻煩，但對 A8o 和 A9o 都能靠 Q 領先。小盲多放進去的這些牌，並沒有讓每一手 A 同樣受益。',
    ],chart:chart('大盲拿 A4s，扣牌後 SB 有幾組不同花 A 做非全下 3bet？',()=>three.flatMap((id,i)=>{
      const {kept}=versus(id,'A4s',size(id));
      return ['A8o','A9o','AKo'].map(h=>[seats[i]+' 開 '+h,+(kept.find(x=>x.name===h)?.w??0).toFixed(2)]);
    }),'比較的是大盲行動之前的 SB。先扣掉 A4s，再將各手牌乘上選擇 7.8bb 或 8.6bb 的頻率。','raise',' 組')},
    {title:'兩次單挑權益都提高，不代表兩手都適合推',paragraphs:[
      '先假設你能和小盲拿現在的牌直接攤牌。A4s 的估計權益從 40.48% 增至 41.29%，AQo 從 53.2% 增至 54.72%。就算多碰到 AKo，其他牌合在一起，兩手的單挑權益都提高了。',
      '回到大盲真的要推的時候。AQo 在兩桌分別多賺 1.259bb、2.546bb。A4s 卻從少賺 0.137bb 變成少賺 0.679bb。只看前一張範圍圖，連這一手會往哪個方向走都不一定猜得對。',
      '原因要往兩邊找。小盲不會拿整段加注的牌跟到底，而且開池方仍然有機會拿著比你好的牌跟進來。兩桌的尺寸和大盲能選的再加注也不同，不能把 EV 差全部歸給開池位置。',
    ],chart:chart('只對 SB 原本的非全下 3bet，BB 能分到多少底池？',()=>['A4s','AQo'].flatMap(h=>three.map((id,i)=>[
      h+' 對 '+seats[i]+' 開',percent(versus(id,h,size(id)).eq)])),
      '這是單一對手的攤牌估算，排除了開池方，沒有還原其他人的棄牌，也未限定小盲跟注全下。')},
    {title:'大盲棄牌後，小盲會拿哪些 A 跟注全下？',paragraphs:[
      '假設你棄牌了，現在 HJ 或 CO 把 40bb 推回去。先看小盲拿 ATo，對 HJ 跟注少賺 1.81bb，對 CO 跟注少 0.496bb，兩桌都棄牌。如果開池方拿 A4s，這次能讓小盲放棄踢腳更大的 ATo，正是全下的好處之一。',
      '換成 AJo，遇到 HJ 推仍然棄牌，對 CO 卻每次都跟，跟注多賺 1.287bb。遇到 CO 推，不光是前面提到的 AKo，還有 AJo 這批會壓住 A4s 的牌願意繼續。',
      '這是大盲已經棄牌、開池方推回來的真實回應。你想推估大盲自己全下能打掉幾組 AJo，還得另外查兩家怎麼回應大盲。這兩個問題的推牌範圍不同。',
    ],chart:chart('BB 棄牌後，SB 跟注開池方全下相對棄牌的 EV',()=>calls.flatMap((id,i)=>['ATo','AJo'].map(h=>[
      h+' 對 '+seats[i],callEV(id,h)])),
      '小盲跟注前分別已投入 7.8bb、8.6bb。兩桌都只剩開池方與 SB。',null,'bb')},
  ],
  rule:'開池後能推的同花 A，換成還沒入池的第三家，先檢查自己要多放幾個盲，還要多讓哪一家棄牌。',
  transfer:'你坐在 CO，拿 A4s 已經開到 2.3bb，遇到 8.6bb，大盲也棄牌了。這裡一定要推嗎？',
  resolution:'可以平跟。原解平跟多賺 0.263bb，全下多賺 0.265bb。兩個動作相差 0.002bb，還可能有收斂誤差。大盲拿同一手牌冷跟卻要少賺 0.282bb。',
};
