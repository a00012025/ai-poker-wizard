import nodes from '../../data.js';
import panels from '../../third.json' with {type:'json'};
import {comboWeight,rate} from '../../third-weights.js';
import {replyPrice,stack} from '../../third-replies.js';
import {events} from '../../notation.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';

const chip=8011,quarter=9765,early=11623,late=11617;
const stages=[chip,quarter,early,late],near=[early,late];
const label={[chip]:'Chip EV',[quarter]:'25%',[early]:'16%',[late]:'15.2%'};
const pair=['CO','BTN'];
const unit=' GTOW EV';
const at=(t,slot)=>panels[t][slot]||'cold-'+t+'-'+slot;
const line=(t,o,...roles)=>[at(t,o),...roles.map(role=>at(t,o+'-'+role))];
const refs=(...ids)=>[...new Set(ids.flat())];
const two=x=>+x.toFixed(2);
const pct=x=>two(100*x);
const byStage=(tables,read)=>tables.map(t=>[label[t],read(t)]);
const byOpener=(hands,read)=>hands.flatMap(h=>pair.map(o=>[o+' 開 · '+h,read(o,h)]));
const advantage=(t,slot,h)=>gap(at(t,slot),h,'C','F');

function odds(t,slot){
  const n=nodes[at(t,slot)];
  const {cost,final}=replyPrice({n,moves:events(n)});
  return pct(cost/final);
}

function smallBet(t,o,hand){
  const id=at(t,o+'-SB');
  const move=nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R'));
  return rate(id,move.code,hand);
}

function callMass(t,slot,paid,only){
  const n=nodes[at(t,slot)],i=n.actions.findIndex(a=>a.code==='C');
  const all=only?[[only,n.hands[only]]]:Object.entries(n.hands);
  return two(all.reduce((sum,[h,r])=>sum+(paid?comboWeight(h,r,i):r.reach),0));
}

function shove(t,slot,hand){
  return opposition(nodes[at(t,slot)],hand).find(a=>a.jam);
}

function mass(group,pattern){
  return group.kept.reduce((sum,r)=>pattern.test(r.name)?sum+r.w:sum,0);
}

// This is a pot split if all three call off, not a model of who overcalls.
function sidePots(){
  return pair.flatMap(o=>{
    const n=nodes[at(early,o+'-jam-BB')];
    const opener=stack(n,o),bb=stack(n,'BB');
    const ante=n.pot-bb-2-1; // SB pushed to BB's stack, opener paid 2, BB posted 1.
    return [[o+' 主池',3*opener+ante],[o+' 邊池',2*(bb-opener)]];
  });
}

export const returnCover=[
  {
    id:'return-cover-refund',title:'小盲推到 34bb，CO 拿 99 到底在跟多少？',
    focus:'99',tags:['翻前','非對稱碼量','Chip EV','ICM','泡沫','CO','SB','99','跟注全下'],
    thirdStudy:'third/11617/CO-jam-back/99/model/11623',
    nodeIds:refs(at(late,'CO-jam-back'),at(early,'CO-jam-back'),
      ...stages.map(t=>line(t,'CO','SB','jam-BB','jam-back')),
      ...['UTG','BTN'].map(o=>line(chip,o,'SB','jam-BB','jam-back')),at(late,'CO-BB'),at(late,'CO-back')),
    holding:'9s9d',
    intro:'8 人桌，CO 有 24bb，拿 9♠️9🔷 開到 2bb，BTN 蓋。小盲有 36bb，直接推到 34bb。大盲原本有 34bb，現在也蓋了。畫面上的底池是 38bb。',
    question:'CO 跟注再補 22bb，跟完可以贏到 60bb 的底池嗎？',
    feedback:'有 10bb 沒人跟得到，要還給小盲。這筆錢算錯，會把一手要有 44% 勝率才夠跟的牌，算成只需要 36.7%。先把籌碼分清楚，再看接近泡沫時，連 99 都會遇到什麼難題。',
    sections:[
      {title:'真正押上整條命的是誰？',paragraphs:[
        '小盲推出去的 34bb，是因為後面的大盲跟得到這麼多。等大盲蓋牌，CO 最多只能打 24bb。小盲原本還有 2bb，加上退回來的 10bb，輸掉這次攤牌還有 12bb。CO 輸了就出局。',
        '兩邊各放 24bb，加上大盲留下的 1bb 和全桌合計的 1bb 前注，底池是 50bb。CO 開池已經付了 2bb，現在再補 22bb。只算籌碼，跟注打平需要 22 ÷ 50。',
        '同桌換成 22bb 的 UTG 開到 2bb，大盲蓋後，小盲能拿回 12bb。換 32bb 的 BTN 開到 2bb，退回來只剩 2bb。三次都寫著全下，被跟後小盲最少能留下的籌碼卻差了 10bb。'
      ],chart:chart('大盲棄牌後，開池方跟注全下的籌碼打平門檻',()=>['UTG','CO','BTN'].map(o=>
        [o+' '+nodes[at(chip,o)].depth+'bb',odds(chip,o+'-jam-back')]),
        '開池方越短，原本付的 2bb 和桌上的死錢占比越高。三家籌碼不同，先扣掉沒人能跟的部分，才能比較價格。')},
      {title:'99 一直都想開，怎麼開始不想跟？',paragraphs:[
        '現在固定 CO 的 24bb，先看以籌碼計分的 Chip EV，再看千人賽剩 250、160、152 人。四桌的座位和各家的起始碼量都相同，CO 的六組 99 也都開到 2bb。',
        'Chip EV 拿 99 開池相對棄牌多 2.47bb。走到小盲推、大盲蓋這一步，跟注全下比蓋牌多 7.18bb。第一筆已經考慮後面各種可能，不能把兩筆加起來。',
        '剩 152 人，開池相對棄牌還多約 0.136 個獎金 EV 單位。面對這一推，跟注的獎金 EV 卻低於棄牌。開池能拿下盲注、被較弱的牌跟，也可以遇到全下再放棄。跟注全下只剩攤牌。'
      ],chart:chart('CO 已經拿 99 開池，小盲推、大盲蓋後跟幾成？',()=>byStage(stages,t=>rate(at(t,'CO-jam-back'),'C','99')),
        '獎金制三桌，小盲對 CO 直接推的比例分別只有約 0.10%、0.20%、0.77%。這是少見分支的跟注和棄牌的分界，不能拿來決定 99 一開始要不要玩。','call')},
      {title:'99 跟得更少，整段範圍卻跟得更多？',paragraphs:[
        '剩 160 人到剩 152 人，CO 面對這一推的整體跟注率從 21.96% 升到 23.74%。除了 99，88、AJs 和 AQo 也都跟得更少。多出來的跟注從哪裡來？',
        '先把每手牌按開到 2bb 的比例折成組數。像 55 有六種花色，到剩 152 人時，只剩約 5.52 組開進來。把每手開進來的組數乘上它面對全下的跟注比例，再分別加總開池和跟注的組數。',
        '最後肯跟的其實還少了三組多。可是原本開進來的牌少了將近 36 組。分母縮得更快，才會看到比較高的跟注率。'
      ],chart:chart('CO 帶到這一步的牌，和其中願意跟的牌',()=>[false,true].flatMap(paid=>near.map(t=>
        [label[t]+(paid?' 跟注':' 開池'),callMass(t,'CO-jam-back',paid)])),
        '這是 CO 自己的加權組數，保留原本的開池頻率。沒有把小盲推和大盲棄牌的機率乘進去。',[null,null,'call','call'],' 組')},
      {title:'口袋對往上一格，差在哪一張高牌？',paragraphs:[
        '剩 152 人，小盲的全下範圍折算約 10.16 組，光 KJs 就占約 3.49 組。拿 99 或 TT，對方的 K 和 J 都是高牌，換成 TT 多的勝率其實有限。',
        '對上 KTs 才看得出不同。拿 99，對手中 K 或 T 都可能領先。拿 TT，翻牌來一張 T 就是自己的暗三條。手裡兩張 T 也會讓小盲的 KTs 從約 0.90 組減到 0.45 組。',
        '圖裡用每對手牌 25 萬次的單挑模擬，計入平分底池。全下還有 AQo、小對子和同花小 A。扣掉自己的兩張牌，再按小盲的全下組合量加權，99 對整段約 61%，TT 約 63%。這個試算沒有推估其他人棄牌的暗牌。'
      ],chart:chart('單挑攤牌，99 和 TT 對兩種同花 K 的估計權益',()=>['KJs','KTs'].flatMap(v=>['99','TT'].map(h=>
        [h+' 對 '+v,pct(shove(late,'CO-SB',h).kept.find(r=>r.name===v).eq)])),
        'TT 對 KTs 的權益比 99 高約 11.7%，放回整段全下範圍只高約 2%。除了改善多少，還要看對面剩多少組這種牌。')},
      {title:'籌碼門檻都過了，為什麼還要分 99 和 TT？',paragraphs:[
        'CO 跟輸就出局，蓋牌卻還有 22bb。靠近泡沫，從 22bb 掉到零損失的獎金價值，不能用多贏同樣數量的籌碼抵銷。剛才的 44% 只能回答籌碼問題。',
        '固定剩 152 人，比同一手牌此刻跟注和棄牌的獎金 EV。88 和 99 偏向蓋，TT 和 JJ 偏向跟。99 仍有三成多跟，兩個選項的 EV 也沒有完全打平。這條全下線本來就少見，混合頻率可能受求解收斂影響。'
      ],chart:chart('剩 152 人，CO 跟注全下比棄牌多多少獎金 EV？',()=>['88','99','TT','JJ'].map(h=>
        [h,advantage(late,'CO-jam-back',h)]),
        '把最接近分界的 99 和兩側的牌一起看。若實戰對手很少拿 KJs 推，卻把 JJ 以上放進來，連原本願意跟注的 TT 都得重新估。',null,unit)},
    ],
    rule:'先看還在牌局裡的人各能跟到多少，再扣掉沒人能跟的籌碼。再分開檢查開池和跟注全下，別讓後面一次難跟的決策，把前面有價值的開池一起刪掉。',
    transfer:'如果小盲只加到 5bb，大盲蓋，CO 還要把 99 當成只能跟注或棄牌的牌嗎？',
    resolution:'剩 152 人這桌，CO 的 99 約 85% 自己推回去，其餘平跟，兩個選項只差約 0.00014 個獎金 EV 單位。自己推還能逼小盲放棄，跟注全下沒有這個機會。'
  },
  {
    id:'return-cover-between',title:'大盲拿 AQo 夾在中間，換 BTN 開池就能跟？',
    focus:'AQo',tags:['翻前','ICM','非對稱碼量','16%','CO','BTN','SB','BB','AQo','邊池'],
    thirdStudy:'third/11623/CO-jam-BB/AQo/opener/BTN',
    nodeIds:refs(at(early,'CO-jam-BB'),at(early,'BTN-jam-BB'),
      ...pair.map(o=>line(early,o,'SB','BB','jam-back')),
      ...pair.map(o=>line(chip,o,'SB','jam-BB'))),
    holding:'AsQd',
    intro:'千人賽剩 160 人。你坐大盲有 34bb，拿 A♠️Q🔷。24bb 的 CO 開到 2bb，BTN 蓋，36bb 的小盲推到 34bb。輪到你，還要補 33bb。下一次換 32bb 的 BTN 開到 2bb，小盲照推。',
    question:'同樣補 33bb，同一個能淘汰你的小盲，為什麼一次大多蓋，一次卻全部跟注？',
    feedback:'兩次都還沒輪到開池的人回應這一推。他手上有多少籌碼、拿什麼開、能跟多少，會影響你跟完到底在爭哪一筆錢。開池位置換了，小盲願意推進來的牌也換了。',
    sections:[
      {title:'先把 33bb 放進去，輪到誰？',paragraphs:[
        '眼前底池 38bb。假設大盲跟，底池變 71bb。如果開池方現在放棄，這才是兩家攤牌的金額。大盲若輸給小盲會出局，小盲輸了還有 2bb。',
        '改成 CO 也跟。三家各拿 24bb，加上前注，主池 73bb。小盲和大盲各多放了 10bb，另外爭一個 20bb 的邊池。就算 CO 最大，只要你贏過小盲，還能拿回這 20bb 繼續打。',
        '換 BTN 跟，三家各出 32bb，兩個盲位各多出 2bb。同樣大盲第二大、只輸開池方，現在只剩 4bb。這是三家都跟到底的試算，沒有假設開池方一定會跟。'
      ],chart:chart('開池方也跟的話，大盲能爭的兩筆底池',sidePots,
        '主池要贏過兩家，邊池只要贏小盲。不能把兩筆錢加完，拿同一個單挑勝率去算跟注值不值得。',null,'bb')},
      {title:'AQ 多了同花，跟注差幾成？',paragraphs:[
        '回到小盲剛推完的時候。CO 開，大盲整體只跟約 3.9%。AA、KK、QQ 和 AK 全部跟注。輪到 AQ，花色開始很重要。換 BTN 開，大盲整體跟約 5.1%，連不同花的 AQ 都放了進來。',
        '往下看 AJs，這次兩邊卻全部棄牌，所以不能把差異簡化成「對 BTN 就把跟注範圍再放寬一格」。即使有同花的機會，碰到 AQ 或 AK，中一張 A 還是常輸在踢腳。',
        '同一組碼量，只算籌碼的 Chip EV 解，面對兩個位置，大盲的 AQo 和 AQs 原本全部跟注。現在這條分界出現在剩 16% 的賽段。'
      ],chart:chart('小盲已經推了，大盲拿 AQ 跟幾成？',()=>byOpener(['AQo','AQs'],(o,h)=>rate(at(early,o+'-jam-BB'),'C',h)),
        '分母是大盲拿到這手、已經面對全下。小盲對 CO 直接推只占約 0.20%，對 BTN 約 2.51%。前一種局面特別少見。','call')},
      {title:'大盲手上的 A，擋掉了哪些本來想遇到的牌？',paragraphs:[
        '小盲對 CO 推的牌，按各手推的比例折算，總共約 2.65 組。對 BTN 卻有 33.29 組。拿掉大盲的 A♠️ 和 Q🔷，分別還有 2.22 和 27.47 組。要比較兩段裡面放了什麼，得先各自除以自己的總量。',
        '例如 A♠️ 讓小盲少一組 A♠️5♠️，Q🔷 也會拿掉 K🔷Q🔷，兩手攤牌前都被 AQ 壓住一張。KJs 卻四種花色都在。對 BTN 開池，小盲連 KJs、KTs 都幾乎整手推，還多了不少同花小 A。',
        '只把大盲 AQo 和這兩段小盲全下牌單挑，用每對手牌 25 萬次的模擬加權，約有 57.4% 和 59.4% 權益。這裡沒算別家棄牌的暗牌，更沒有算開池方跟進來的結果。'
      ],chart:chart('大盲拿 AQo，小盲推的牌裡有幾成是這兩類？',()=>[
        ['A2s～A5s',/^A[2-5]s$/],['KTs～KQs',/^K[QJT]s$/],
      ].flatMap(([name,re])=>pair.map(o=>{
        const group=shove(early,o+'-SB','AQo');
        return [o+' · '+name,pct(mass(group,re)/group.weight)];
      })),'對 BTN 多了很多組 KJs、KTs，這三種同花 K 占整段的比例卻降低。真正提高占比的同花小 A，對 AQ 來說特別有利。')},
      {title:'如果大盲棄牌，才輪到另一個跟注範圍',paragraphs:[
        '大盲一蓋，CO 拿 AQo 跟約 83%，BTN 拿 AQo 全部跟注。這兩筆都可以直接查到。可是剛才大盲如果跟了，底池多了 33bb，還多一個全下對手。開池方面對的是另一個決策。',
        '所以不能拿 CO 那個 83%，當作大盲跟了以後還會被 CO 跟進來的機率。要判斷大盲自己值不值得跟，直接回去讀輪到大盲那一刻的獎金 EV。'
      ],chart:chart('剩 160 人，大盲跟注全下相對棄牌的 EV 差',()=>byOpener(['AQo','AQs'],(o,h)=>advantage(early,o+'-jam-BB',h)),
        '對 CO 開，AQo 跟注的 EV 已低於蓋牌，卻仍混合一些跟。小盲很少走這條路，solver 在這裡的混合頻率可能還不夠穩定。實戰優先掌握兩種花色分居門檻兩側。',null,unit)},
      {title:'小盲如果沒推，就多了讓兩家棄牌的機會',paragraphs:[
        '同樣剩 160 人，CO 開，小盲改加到 5bb。大盲拿 AQo 有約 45% 再加到 10bb，其他棄牌。加到 10bb 相對棄牌只少約 0.003 個獎金 EV 單位，這手很接近。',
        '換成 BTN 開，小盲加到 6bb。大盲的 AQo 全部推到 34bb。跟前面一樣，最後都可能拿整疊去攤牌，但這次小盲還能棄牌，而且原本開池的 BTN 還要先決定敢不敢跟注。'
      ],chart:chart('大盲拿 AQo 面對小盲的非全下 3bet',()=>[
        ['CO 開 · 加到 10',rate(at(early,'CO-BB'),'R10','AQo')],['CO 開 · 推',rate(at(early,'CO-BB'),'R34','AQo')],
        ['BTN 開 · 加到 12',rate(at(early,'BTN-BB'),'R12','AQo')],['BTN 開 · 推',rate(at(early,'BTN-BB'),'R34','AQo')],
      ],'小盲直接推的時候，大盲只剩跟注或棄牌。小盲留下後手，AQo 就能用阻擋 AA、QQ、AK 的效果主動爭取棄牌。',['raise','jam','raise','jam'])},
    ],
    rule:'大盲夾在中間，先畫出開池方跟注和棄牌兩條路。跟注全下要承受兩家都在的風險，自己再推還有機會讓兩家放棄。',
    transfer:'對手說「他在 BTN 都開四成多，看到兩家全下一定蓋」，能把這句話當成單挑賠率的前提嗎？',
    resolution:'這桌 BTN 確實開了約 42.6%，裡面也有 AA 和 KK。只有開池方已經蓋牌，才能確定最後是單挑。無資料的三家跟注頻率要保留未知。'
  },
  {
    id:'return-cover-price',title:'KQo 可以拿來 3bet，為什麼遇到反推就該棄牌？',
    focus:'KQo',tags:['翻前','非對稱碼量','Chip EV','ICM','CO','SB','3bet','4bet','KQo','AQo'],
    thirdStudy:'third/11617/CO-catch/KQo/model/11623',
    nodeIds:refs(at(late,'CO-catch'),at(early,'CO-catch'),
      ...stages.map(t=>line(t,'CO','SB','BB','back','catch'))),
    holding:'KsQd',
    intro:'24bb 的 CO 開到 2bb，BTN 蓋。你在小盲有 36bb，拿 K♠️Q🔷 做了一次非全下 3bet。34bb 的大盲棄牌，CO 把剩下的籌碼全部直接推了回來。',
    question:'同樣是跟注 24bb 的全下，怎麼有時候 KQo 跟了快九成，有時候卻全部放掉？',
    feedback:'先回頭看自己加到多少。對手都蓋時，兩種尺寸贏到的死錢一樣多。小一點的 3bet，碰上再加注想放棄時損失比較少。真被推回來，反而要再補更多錢。而且對手看見不同價格，願意推的牌也會換。',
    sections:[
      {title:'第一次加注想賺的錢，不全靠最後攤牌',paragraphs:[
        '只看籌碼，小盲拿 KQo 對 CO 多半直接推到 34bb。加到 6.5bb 也很好，兩個選項只差約 0.002bb。改成剩 250 人，小盲的 KQo 已經不直接推了，主要在加到 6.5bb 和平跟之間選。',
        '剩 152 人，小盲改加到 5bb。這手牌加到 5bb 的獎金 EV 是 0.05170，平跟是 0.05190，都比直接棄牌好，彼此只差 0.00020。手上的 K 和 Q 能各減少一半的 KK 和 QQ，也拿掉部分 AK、AQ。',
        '沿著大盲棄牌這條路，CO 的範圍約 47% 蓋，19% 平跟，少量加到 10bb，另有約三分之一直接推。前面已經有不必攤牌就拿到底池的機會。遇到全下要不要跟注，得另外算。'
      ],chart:chart('小盲拿 KQo 選非全下 3bet 的比例',()=>byStage(stages,t=>smallBet(t,'CO','KQo')),
        '前兩桌加到 6.5bb，後兩桌只加到 5bb。越接近泡沫也沒有一路少加。先看加注和跟注各自能賺多少，再決定哪些牌需要分開處理。','raise')},
      {title:'同一個 50bb 底池，還差 17.5bb 或 19bb',paragraphs:[
        'CO 推到 24bb，大盲已蓋。兩邊各付 24bb，加上大盲和前注，跟完都是 50bb。這次小盲原本只加到 6.5bb 或 5bb，沒有多推出去的錢要退。小盲跟輸還有 12bb，CO 輸了就出局。',
        '加到 6.5bb 的那兩桌，跟注還要補 17.5bb，籌碼門檻 35%。加到 5bb 的兩桌，得再補 19bb，門檻升到 38%。先前少投入 1.5bb，現在的跟注門檻就高了 3%。',
        '剩 250 人，KQo 有 87% 跟注全下，可是跟注相對棄牌只多 0.00026 個獎金 EV 單位。這手本來就在邊界上，看到八成多就當成穩賺的跟注，容易高估它。'
      ],chart:chart('已經用 KQo 做非全下 3bet，面對 CO 全下再跟多少？',()=>byStage(stages,t=>rate(at(t,'CO-catch'),'C','KQo')),
        '小盲拿 KQo 做非全下 3bet，打 Chip EV 時約有 2.62 組，剩 250 人約有 7.08 組。這張圖只看這些 KQo，前一步平跟和直接推的都不在分母裡。','call')},
      {title:'對手願意推 KJs，為什麼還不夠？',paragraphs:[
        '剩 250 人，CO 面對 6.5bb，KJs 約 27% 推，AJo 全部直接推。剩 160 人，面對 5bb，KJs 幾乎整手推，連 KTs 也全部直接推，AJo 卻完全不推了。拿 KQ 當然比較想看到被自己壓住踢腳的 KJ。',
        '把和 K♠️Q🔷 撞牌的組合拿掉，每手按 CO 開池後再推的份量加權，用每對手牌 25 萬次的單挑模擬估算。剩 160 人，KQo 對全下那段的攤牌權益還比剩 250 人高。',
        '即使估計權益高過 38%，這桌跟下去仍比蓋牌少約 0.288 個獎金 EV 單位。剛才只算兩手牌攤牌能拿幾成底池，沒推算先前棄牌的暗牌，也沒算輸到只剩 12bb 的代價。'
      ],chart:chart('小盲 KQo 對 CO 整段 4bet jam 牌的估計權益',()=>byStage(stages.slice(1),t=>pct(shove(t,'CO-back','KQo').eq)),
        '從 25% 到 16%，估計權益多約 2%，光是少放進去的 3bet 就讓籌碼門檻提高 3%。再考慮獎金，跟注或棄牌要看原解的兩個 EV。')},
      {title:'同樣擋住強牌，KQ 也擋住想遇到的牌',paragraphs:[
        '固定剩 152 人。CO 的 AKo、AQo 都開到 2bb，也都對 5bb 推。自己拿 K♠️Q🔷，對面每一手原本十二組不同花，現在各剩九組。對上這兩手，中 K 或 Q 也可能被更好的踢腳壓住。',
        '換成 A♠️Q🔷，對面 AKo 還有九組，AQo 只剩七組。更重要的是，對上 AQ 常常平分，手上的 K 換成 A，對面同花的 KJ 和 KT 還各多一組。',
        'CO 在這桌幾乎不拿 KQo 推，KJs 卻還是幾乎全部直接推，KTs 也推九成多。看清楚這幾種牌的去向，才知道手上的 K 究竟擋掉哪些想遇到的組合。'
      ],chart:chart('剩 152 人，扣掉小盲底牌後，CO 還有幾組會推？',()=>[
        ['強 A',/^A[KQ]o$/],['同花 K',/^K[JT]s$/],
      ].flatMap(([name,re])=>['KQo','AQo'].map(h=>[h+' · '+name,two(mass(shove(late,'CO-back',h),re))])),
        '強 A 只算 AKo、AQo，同花 K 只算 KJs、KTs。換成 AQo，同時少遇到兩組不同花強 A，多遇到將近兩組較小的同花 K。',null,' 組')},
      {title:'真正該先記的是哪一次棄牌？',paragraphs:[
        '這桌小盲拿 KQo，第一次要不要加注，和直接平跟幾乎沒差。可是加完以後面對 24bb 的全下，勉強跟注就要少約 0.41 個獎金 EV 單位。如果要少犯一個錯，先練習在這一步棄牌，比調整第一次的加注比例有用得多。',
        '小盲同樣加到 5bb，AJo 也全部棄牌，AQo 和 99 卻全部跟注。至於 KQs，這桌一開始大多平跟，其餘直接推，沒有走到加 5bb 再跟注全下的決策。不能看到表裡少一格，就認定 KQs 也該棄牌。'
      ],chart:chart('剩 152 人，小盲跟 CO 的 24bb 全下相對棄牌的 EV 差',()=>['KQo','AQo','AJo','99'].map(h=>
        [h,advantage(late,'CO-catch',h)]),
        '可以拿來加注的牌，裡面本來就會有準備放棄的一段。想知道哪些牌容易跟注過頭，把 KQo 和 AJo 放到被推的那一步看。',null,unit)},
    ],
    rule:'非全下 3bet 能不能賺，和被推以後能不能跟，要在各自的決策點比較。尤其改用較小的尺寸時，先重算遇到全下還要補多少。',
    transfer:'如果 CO 幾乎不拿 KJs 和 KTs 推，卻照樣推 AK 和 AQ，KQo 會變成比較好的跟注嗎？',
    resolution:'少掉的正是 KQo 最希望對上的兩類牌。其他組合不變，KQo 對這段的攤牌權益會下降。至於第一步還要不要加注，得再看這些 KJs、KTs 改成平跟，還是直接棄牌。'
  },
  {
    id:'return-cover-ace-jack',title:'小盲的 AJo，怎麼從只有兩成會跟注全下變成幾乎每次都跟注全下？',
    focus:'AJo',tags:['翻前','非對稱碼量','ICM','泡沫','SB','BTN','CO','AJo','4bet','跟注全下'],
    thirdStudy:'third/11617/BTN-SB/AJo/model/11623',
    replayFrom:at(early,'BTN-SB'),nodeIds:refs(at(late,'BTN-SB'),at(early,'BTN-SB'),line(chip,'BTN','SB'),
      ...stages.slice(1).map(t=>line(t,'BTN','SB','BB','back','catch')),
      line(late,'CO','SB','BB','back','catch')),
    holding:'AsJd',
    intro:'千人賽剩 160 人，32bb 的 BTN 開到 2bb。你在小盲有 36bb，拿 A♠️J🔷 加到 6bb。大盲蓋，BTN 推。小盲只有兩成多會跟注全下。換成剩 152 人，同樣的起始籌碼，小盲改加到 7bb，被推卻幾乎每次都跟注。',
    question:'離泡沫更近，AJo 反而可以打得更兇嗎？',
    feedback:'先把兩次行動放在一起看。剩 152 人，小盲拿到 AJo 時，大部分連第一個加注都沒有做。要先看他拿多少 AJo 加注，才能知道最後這個全部跟注代表幾組牌。',
    sections:[
      {title:'跟著這十二組 AJo，從第一次輪到小盲開始',paragraphs:[
        '先看 Chip EV。小盲的 AJo 整手直接推到 34bb，所以沒有這手先加到 6.5bb、再面對 BTN 推回來的跟注資料。改成剩 250 人，才有八成多 AJo 選擇先加到 6.5bb。',
        '剩 160 人，小盲拿 AJo 約四分之三加到 6bb。剩 152 人，只剩兩成多加到 7bb，另有約 78% 直接平跟。這一步如果平跟，大盲還能跟或加，接下來就走到別條路了。',
        '兩桌能直接對照的是小盲面對 BTN 開到 2bb 的那一步。要看後面怎麼打，可以在三家攻防裡沿著各自的尺寸找到大盲蓋、BTN 推回來的局面。中間加的金額有變，不能當成同價的實驗。'
      ],chart:chart('第一次輪到小盲，AJo 選非全下 3bet 的比例',()=>byStage(stages,t=>smallBet(t,'BTN','AJo')),
        'Chip EV 這列的零，代表那十二組都選了直接推。之後即使查得到整段 3bet 遇到全下的回應，也不能替沒走進去的 AJo 補上跟注或棄牌。','raise')},
      {title:'第二次輪到小盲，才問能不能跟注全下',paragraphs:[
        '這裡只看大盲已經棄牌、BTN 推到 32bb 的分支。原本有 34bb 的大盲如果再加注，BTN 面對的對手和金額都換了，不能一起算。',
        '剩 250 人，這批 AJo 面對全下都跟。剩 160 人，跟注的獎金 EV 比蓋牌低 0.00191，兩個選項很近。剩 152 人，跟注相對蓋牌多 0.05538。只看最後一步，AJo 確實又值得跟注了。',
      ],chart:chart('小盲已經做過 3bet，AJo 面對 BTN 全下的跟注率',()=>byStage(stages.slice(1),t=>rate(at(t,'BTN-catch'),'C','AJo')),
        '這一張的分母會跟著上一張變。剩 152 人那個幾乎全部跟注的數字，只適用於原先選擇加到 7bb 的少數 AJo。','call')},
      {title:'跟注率跳了快 80%，實際差幾組？',paragraphs:[
        'AJo 有十二組。剩 160 人，其中 9.09 組加到 6bb。沿著對手推回來這條路，只看小盲自己的選擇，這一段有 21.37% 會跟，折成約 1.94 組。',
        '剩 152 人，先加到 7bb 的只有 2.69 組。幾乎每次都跟注，也就約 2.69 組。前後真正差的不到一組。花色在翻前對稱，意思是把混合比例折成組合數，沒有指定哪兩種花色要跟注。',
        '這裡只算小盲自己的範圍。要算整桌多久會出現一次小盲用 AJo 跟注全下，還得知道對手有哪些合法底牌能一路走到這一步。不能把畫面上每一家各自的平均頻率一路相乘。'
      ],chart:chart('小盲的 AJo，從加注到願意跟注全下各剩幾組？',()=>[false,true].flatMap(paid=>near.map(t=>
        [label[t]+(paid?' 跟注全下':' 加注'),callMass(t,'BTN-catch',paid,'AJo')])),
        '兩桌加注後準備放掉的量相差很大。剩 160 人有七組多，剩 152 人幾乎沒有。要調整 AJo 的打法，先從第一次加注選了多少開始。',['raise','raise','call','call'],' 組')},
      {title:'是不是 BTN 多拿一些小 A 推了？',paragraphs:[
        '如果 BTN 拿 A2s、A6s 全下，AJo 很喜歡這種對手。翻出 A、9、4，兩家都有頂對，現在是我們的 J 踢腳大。實際上 BTN 面對 6bb，這兩手全部直接推。面對 7bb 卻幾乎全部棄牌。',
        '固定小盲拿 A♠️J🔷，先扣掉每種同花小 A 裡的黑桃那一組。剩 160 人，從 A2s 加到 A7s，能推進來的有約 15 組。剩 152 人只剩兩組左右。會壓住 AJo 的 AKo 和 AQo 卻還有十六組多。'
      ],chart:chart('扣掉小盲的 AJo，BTN 實際推了幾組這類牌？',()=>[
        ['A2s～A7s',/^A[2-7]s$/],['AKo、AQo',/^A[KQ]o$/],
      ].flatMap(([name,re])=>near.map(t=>[label[t]+' · '+name,two(mass(shove(t,'BTN-back','AJo'),re))])),
        '看到小盲跟注頻率高，先別倒推出 BTN 一定推得更弱。小盲最想抓到的那一批小 A，反而少掉十三組左右。',null,' 組')},
      {title:'權益下降，價格也變便宜了',paragraphs:[
        '按 BTN 全部推牌的組合量加權，用每對手牌 25 萬次的單挑模擬估計，沒推算其他人棄掉的暗牌。AJo 對這段的攤牌權益從約 49% 降到 46%。跟注頻率更高，很難單靠對手變弱來解釋。',
        '兩桌跟完都是 66bb。先加到 6bb，之後要再補 26bb。先加到 7bb，只要再補 25bb。小盲若輸給 BTN 仍有 4bb。把自己加過的錢算進去，才看得出第二次決策的價格。',
        '還有一個方向可以核對。這兩桌小盲對 BTN 打光的風險溢價，也就是按獎金計分相較只算籌碼多需要的勝率，從約 9.17% 降到 7.24%。這是對位基準，不能直接加到圖上的門檻。'
      ],chart:chart('小盲跟注全下的估計攤牌權益與籌碼門檻',()=>[
        ...near.map(t=>[label[t]+' 權益',pct(shove(t,'BTN-back','AJo').eq)]),
        ...near.map(t=>[label[t]+' 門檻',odds(t,'BTN-catch')]),
      ],'價格變好也不足以單獨解釋反轉。獎金壓力、對手的推牌和原來的尺寸都變了，跟注或棄牌結論仍以各桌當下的獎金 EV 為準。')},
      {title:'反過來找一個價格幾乎一樣的對手',paragraphs:[
        '同樣剩 152 人。換 24bb 的 CO 開到 2bb，BTN 蓋，小盲拿 AJo 加到 5bb，大盲蓋，CO 推。跟注要補 19bb，跟完 50bb，門檻是 38%。對 BTN 那手約 37.9%，幾乎一樣。',
        'CO 的 KJo 面對 5bb 全部棄牌。BTN 的 KJo 面對 7bb 卻有六成多推。拿掉自己的 J，光這一手被我們壓住踢腳的牌，BTN 還有約 5.63 組能推。把整段放回去，AJo 對 CO 的估計權益只有約 39%。'
      ],chart:chart('剩 152 人，小盲 AJo 跟注全下相對棄牌的 EV 差',()=>pair.map(o=>
        [o+' 推',advantage(late,o+'-catch','AJo')]),
        '跟注 CO 輸了還剩 12bb，跟注 BTN 輸了只剩 4bb。結果反而只願意跟注 BTN。小盲兩家都能 cover，差別是他們各自拿什麼推。',null,unit)},
    ],
    rule:'遇到「越近泡沫反而越常跟」的牌，先看原本用了多少組加注，再看要補多少錢、對手會拿哪些牌推。',
    transfer:'既然 AJo 加到 7bb 能跟注全下，剩 152 人是不是可以乾脆整手都加？',
    resolution:'這桌 AJo 加到 7bb 和平跟各有 0.14020、0.13999 個獎金 EV 單位，微小差距可能受收斂影響。把原本平跟的牌整批挪進來，對手看到的加注範圍也變了。原本那個跟注全下的優勢不能保證還在。'
  },
];
