import {chart} from '../../lesson-chart.js';
import {percent} from '../core/defence-ranges.js';
import {holdingShares} from './joint-folds.js';
import {price} from './third-conditions-price.js';
import {afterSmall,atDepth,chips,jamEquity,lineIds,mass} from './third-conditions-blind.js';

const rounds=[14,17].map(d=>({...afterSmall(d,'UTG+1'),back:'br-d'+d+'-UTG+1-SB-2-RAI-F'}));
const dominated=h=>['AA','AKs','AKo','AQs','AQo'].includes(h);
const three=['AJs','AJo','77'];
function biggerAces(){
  return rounds.flatMap(s=>{
    const {opener,response,both,either}=holdingShares(s.small,'AsJs',dominated,'RAI');
    return [['前位',opener],['小盲',response],['兩家都有',both],['至少一家',either]]
      .map(([label,p])=>[atDepth(s)+' '+label,percent(p)]);
  });
}

export const thirdAce={
  id:'third-conditions-third-ace',holding:'AsJs',focus:'AJs',
  nodeIds:[...lineIds(rounds),...rounds.map(s=>s.back)],
  tags:['翻前','Chip EV','UTG+1','SB','BB','14bb','17bb','AJs','AJo','77','阻擋效應'],
  title:'小盲推 17bb，大盲拿 AJs，碰到 AA、AK 或 AQ 的機會有多大？',
  intro:'14bb，UTG 棄牌，UTG+1 開到 2bb。LJ 到 BTN 都棄，小盲全下。你在大盲拿 A♠️J♠️，決定跟。再遇到同一個情況，這次大家有 17bb，你還能跟嗎？',
  question:'如果你知道一件事，14bb 時 UTG+1 拿 AQo 會直接推，17bb 卻全都開到 2bb，會讓你重新考慮嗎？',
  feedback:'除了小盲推的牌，還得看 UTG+1 開到 2bb 的牌。你手中有一張 A，兩家只能從其餘三張 A 裡拿牌，同一張不能發兩次。',
  sections:[
    {title:'跟注後，還有人能決定要不要進來',paragraphs:[
      '14bb 這桌，你面前有小盲的 14bb、UTG+1 的 2bb、大盲和前注各 1bb。其中 1bb 大盲是你先前放的。再補 13bb，UTG+1 棄牌，底池有 31bb。如果他也跟，則是三家各 14bb 加前注，合計 43bb。',
      '到了 17bb，你要補 16bb。跟完看前位，他若棄牌就是 37bb，他也跟就是 52bb。你只能跟注或棄牌，無法再加注提高前位玩家的跟注門檻。'
    ],chart:chart('你跟小盲的全下，各種結局要分到多少底池才打平？',
      ()=>rounds.flatMap(s=>[[atDepth(s)+' 單挑',price(s.big)],[atDepth(s)+' 三人',price(s.big,'UTG+1')]]),
      '同一手牌對一家和對兩家的權益不同。這張圖把兩個價格分開，還不知道前位會選哪一邊。')},
    {title:'先只看前位放進來的 2bb',paragraphs:[
      '14bb 時 UTG+1 拿 AQo 全都直接推，還會把 AKo 的 38% 拿去直接推。你如果看見他只開到 2bb，AQo 可以先劃掉，AKo 留約六成二。',
      '你拿 A♠️J♠️，原本的十二組 AKo，扣掉用到 A♠️ 的三組，還有九組。九組再乘 62%，剩 5.58 組。到了 17bb，UTG+1 不再直接推。這次開到 2bb，兩手各有九組。'
    ],chart:chart('大盲拿 A♠️J♠️，UTG+1 開到 2bb 的牌中，有幾組 AKo 和 AQo？',
      ()=>mass(rounds,'AJs',['AKo','AQo'],'open'),
      '你沒看到他直接推，已經拿到一條線索。這裡只算不同花的兩手，同花 AK 和 AQ 在兩桌都還有。','raise',' 組')},
    {title:'再來才看小盲',paragraphs:[
      'UTG+1 在 14bb 不拿 AQo 開 2bb，不代表小盲不會拿它推。兩桌的小盲拿到 AQo、AKo 都全推。拿比較小的 ATo 就差多了，一桌全推，另一桌一組都不推。',
      '小盲拿 AA 也有變化。你拿走 A♠️，剩三組 AA。14bb 小盲只用其中的 37% 推，17bb 卻有 82% 推。你不想見到的 AA 變多，原本最想見到的 ATo 卻不見了。'
    ],chart:chart('先只扣大盲手上的牌，小盲的全下裡有幾組 AA、ATo？',
      ()=>mass(rounds,'AJs',['AA','ATo']),
      '剛才兩張手牌組數圖分開看各家，還沒有處理一個問題。假如前位拿 A❤️Q☘️，小盲的 A❤️ 就得拿掉。','jam',' 組')},
    {title:'至少一家拿了 AA、AK 或 AQ 的機會',paragraphs:[
      '輪到你，還不知道前位要不要跟。先問兩家目前手上有什麼。把前位用來開 2bb 的牌，跟小盲用來推的牌一組一組配對。只要用到你手上的 A♠️ 或 J♠️，或他們兩家用到同一張牌，這組搭配就不算。',
      '到 17bb，在這些可能的搭配裡，前位約 13.07% 拿到 AA、AK 或 AQ，小盲約 22.15%。兩家同時有的約占 2.07%。例如一邊拿 A❤️Q☘️，另一邊拿 A🔷K🔷，這一次就會在兩家各算到一次。',
      '所以把兩個比例相加，再減掉算了兩次的 2.07%，至少一家有這些牌的機會約 33.15%。14bb 只有約 27.92%。這裡還沒看到前位的下一個決定，當然也不能說他有三分之一會跟。',
      '對照 14bb 的數字。UTG+1 約 10.05%，小盲約 19.30%，兩家同時拿到這類牌約 1.43%。相加再扣掉重複的部分，剛好是 27.92%。剩下的 72.08% 還可能遇到 KK 和 QQ，和 AJs 的勝率是兩回事。'
    ],chart:chart('你拿 A♠️J♠️，已看見 2bb 和全下。兩家各有多少機會拿 AA、AK 或 AQ？',
      biggerAces,
      '兩家手牌按各自採取這個動作的頻率加權，忽略其他人的棄牌。只看開池和全下都已發生的情況。')},
    {title:'假如現在只讓小盲和你攤牌',paragraphs:[
      '17bb 拿兩張黑桃 AJ，單看小盲推的牌，你約有 44.32% 權益。跟 16bb 分 37bb 只要 43.24%，看起來還多 1%。',
      '換成 A♠️J🔷，對小盲只剩約 41.27%。即使只算兩家單挑，同花與不同花就足以讓跟注的 EV 分在零的兩側。再把前位還能跟的機會放回去看。'
    ],chart:chart('忽略其他座位，只用大盲的兩張牌和小盲會推的牌算單挑',
      ()=>three.slice(0,2).flatMap(h=>rounds.map(s=>[atDepth(s)+' '+h,jamEquity(s.small,h)])),
      '這裡只替你扣掉底牌。沒有用前位開池去改小盲的組合，也沒有模擬三人一起攤牌。')},
    {title:'回到大盲，17bb 還能跟嗎？',paragraphs:[
      '回到原解。14bb 拿 AJs 每次都跟，比棄牌多賺 0.537bb。到了 17bb 每次都棄牌，若跟反而少賺 0.407bb。剛才只算你和小盲，漏掉的正好足以讓結論不同。',
      '拿 AJo，兩桌都棄。拿 77 也像 AJs 一樣，14bb 跟、17bb 棄，可是兩次跟和棄的差額都不到 0.04bb。把 77 判斷錯一次，和把 AJs 判斷錯一次，代價差很多。'
    ],chart:chart('大盲跟注全下，相對棄牌的 EV',
      ()=>chips(rounds,three),
      '小盲推的牌、UTG+1 開池的牌與跟注價格都變了。單獨那九組 AQo，解釋不了整筆差額。',null,'bb')},
    {title:'現在讓大盲棄牌，換你拿著前位的 AJ',paragraphs:[
      '17bb，你開到 2bb，被小盲推、大盲棄。現在再補 15bb 就能單挑，最後有兩家各 17bb，加上大盲和前注各 1bb，合計 36bb。需要 41.67%。',
      '你拿 AJs 跟注多賺 1.064bb，連 AJo 也會有約 96% 跟。可是後一手只多賺 0.001bb，差距小到可能只是取整或收斂誤差。'
    ],chart:chart('這次是開池者 UTG+1 跟小盲全下，比棄牌多賺幾 bb？',
      ()=>chips(rounds,three,atDepth,'back'),
      '14bb 的 AJo 有約 2.11 組走到這一步，17bb 則有十二組。圖中只比較已經開到 2bb 的牌。',null,'bb')}
  ],
  rule:'面對一家全下、還有一家開池者，先把兩個對手的牌都列進來。這裡 UTG+1 拿 AQo 從直接推改成開到 2bb。只扣掉你手上的 A，他開到 2bb 的牌裡就多出整整九組 AQo。',
  transfer:'14bb 拿 A♠️J♠️，前位和小盲各有約 10.05%、19.30% 拿到 AA、AK 或 AQ。兩家都沒有的機會是多少？',
  resolution:'約 72.08%。先算 10.05% 加 19.30%，減去兩家都有的 1.43%，得出至少一家有的 27.92%。剩下的牌裡還包括 KK、QQ，別把 72.08% 當成你的勝率。'
};
