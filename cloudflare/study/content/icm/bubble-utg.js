import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {against,five,opponentGroup,progression} from '../core/bubble-charts.js';
import {equityWithout,percent,shareOf} from '../core/defence-ranges.js';
import {utgTables} from './short-bb-tree.js';

const [quarter,eighteen,sixteen,bubble]=utgTables;
const opens=five('far','UTG');
const blinds=five('far','BB-UTG');
const both=[quarter,bubble];
const tags=['ICM','泡沫','非對稱','UTG','BB','15bb'];
const pairs=['55','66','77'];
const weakA=[...'23456789'].map(k=>'A'+k+'s');
const allWeakA=weakA.flatMap(h=>[h,h.slice(0,2)+'o']);
const matching=utgTables.filter(t=>t.price===5);

function series(read,tables=utgTables){
  return tables.map(t=>[t.label,read(t)]);
}
function handRows(hands,read){
  return hands.map(h=>[h,read(h)]);
}
function keep(group,hands,field){
  let weight=0,won=0;
  for(const c of group.kept){
    if(!hands.includes(c.name))continue;
    weight+=c.w;
    won+=c.w*c.eq;
  }
  return field==='eq'?percent(won/weight):+weight.toFixed(2);
}
const small=h=>opponentGroup(bubble.blind,h,'R5');
const shoved=(t,h)=>opponentGroup(t.blind,h,'R15');

export const bubbleUtg=[
  {
    id:'bubble-utg-small',title:'大盲加到 5bb，UTG 的 KQo 全部棄牌，T9s 卻幾乎全部直接推？',
    tags:[...tags,'3bet','4bet','阻擋'],focus:'T9s',
    approachStudy:'approach/far/UTG-reply-2-5/152/T9s/jam/250',
    pressurePreset:{track:'far',remaining:152,hero:0,villain:7},
    replayFrom:bubble.small,nodeIds:[...utgTables.flatMap(t=>[t.small,t.shove,t.back]),...blinds.slice(1),...opens],
    intro:'千人賽剩 152 人。UTG 有 45bb，開到 2bb，其他人都棄牌到 BB。BB 只有 15bb，卻只加到 5bb，留下 10bb。這時 UTG 拿 T9s，跟注只要 3bb，為什麼還想加到 15bb？',
    question:'換成 KQo，兩張牌都比較大，還能擋住 KK、QQ。拿它來 4bet，效果會更好嗎？',
    feedback:'KQo 在這裡連平跟都不划算。要比較兩手牌，得先弄清楚 BB 把 KK、QQ 放在哪一個尺寸。',
    sections:[
      {title:'先找出有幾組 T9s 會走到這裡',paragraphs:[
        '從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。UTG 能淘汰六家，但左手邊有一家 50bb。開池時，七個人都還有機會反擊。等到 BB 加到 5bb，UTG 已經確定這手最多只會輸 15bb。',
        '固定這張桌子，只算籌碼，UTG 的 T9s 四組全開。剩 250 人卻只開 1.87%，四組乘上去剩 0.0748 組。這時開池比蓋牌少 0.00018 個獎金解的 EV 單位，微小的混合比例可能受收斂誤差影響。',
        '剩 180 人，T9s 還不到半組。接著只少了二十位選手，突然又接近四組了。越接近泡沫，UTG 對 BB 的風險溢價從剩 250 人的 3.15 降到剩 152 人的 1.66%，反過來 BB 對 UTG 卻從 5.93 升到 17.58。兩家打光的代價越差越多，已經棄牌的 10bb 小盲還在等人先出局。'
      ],chart:progression('固定八家碼量，UTG 拿 T9s 開到 2bb',opens,id=>rate(id,'R2','T9s'),
        '從起手的四組 T9s 算起。剩 250 人時，就算後面每次都跟，也很難在翻牌看到這手牌。','raise')},
      {title:'同樣面對 5bb，T9s 從跟注變成再加注',paragraphs:[
        '底池有 8.5bb，UTG 再補 3bb，兩家就會帶著 11.5bb 的底池看翻牌。BB 後手剩 10bb，UTG 有位置。這手牌有同花、順子的潛力，為什麼不跟三個大盲看翻牌？',
        '剩 250 人，當 T9s 真的開池又碰到這個尺寸，93.55% 會平跟。剩 160 和 152 人，幾乎每次都直接加到 15bb。把整個開池範圍拿來看，從剩 250 人到 152 人，推回去的比例反而從 34.70% 略降到 33.69%。',
        '中間少了剩 180 人那桌。那時 BB 只加到 4.5bb，UTG 再補 2.5bb，底池是 10.5bb。這個價格下，T9s 有 80.3% 跟、19.7% 推。想單看賽程的影響，這一桌要另外比。'
      ],chart:chart('只看 BB 加到 5bb，UTG 拿 T9s 推到 15bb',()=>series(t=>rate(t.small,'R15','T9s'),matching),
        '加到 15bb 就能讓 BB 面臨淘汰。UTG 即使輸掉這手，還有 30bb。','jam')},
      {title:'KQo 擋住的強牌，還留在 5bb 裡面嗎？',paragraphs:[
        '回到剩 152 人。BB 加到 5bb 的牌只有約 1%。先不看 UTG 的底牌，這一小段有完整六組 AA。KK 卻全推到 15bb，QQ 也有 99.5% 直接推。手上的 K、Q 雖然能各擋三組 KK、QQ，這個尺寸裡的 KK 已經是零，QQ 也只剩約 0.03 組。',
        '扣掉 KQo，BB 約剩 13.1 組加到 5bb，裡面還是六組 AA。換成 A5s，六組 AA 只剩三組。不過 BB 小加注的 A2s、A6s、ATo 也被擋掉一部分，整段剩 8.42 組。AA 的占比從 45.8% 降到 35.6%，沒有直接減半。',
        'T9s 更有趣。拿著 T 跟 9，會擋掉部分 ATo、A9o，卻完全不擋 AA，所以看到 AA 的比例比拿 KQo 時還高。光靠阻擋這一點，解釋不了 T9s 為什麼敢推。'
      ],chart:chart('先扣掉 UTG 的底牌，BB 加到 5bb 有多少是 AA？',()=>
        handRows(['KQo','T9s','A5s'],h=>shareOf(small(h),['AA'])),
        '分子是剩下的 AA，分母是剩下的所有非全下 3bet。手上的一張 A 會同時改變兩邊。')},
      {title:'把 AA 拿出來，分兩次算勝率',paragraphs:[
        '先假設兩家直接攤牌。把 AA 暫時從非全下 3bet 拿掉，KQo 和 T9s 對其他牌都有四成左右勝率。單獨碰上 AA，KQo 剩 12.9%，T9s 卻有 22.2%。',
        '拿 K♠️Q🔷，翻牌出一張 K 或 Q 都還落後。KQ 要用兩張底牌做順，公共牌得配上 AJT 或 JT9。T♠️9♠️ 可以搭 876、J87、QJ8、KQJ，還多了一條兩張底牌一起做同花的路。',
        '把 AA 放回去，KQo 對整段小加注有 27.82%，T9s 有 31.90%。這裡算的是對方加到 5bb 的所有牌。要算推了被跟注時的勝率，還得再篩一次願意補最後 10bb 的牌。'
      ],chart:chart('兩手牌直接攤牌，差距出在哪一段？',()=>[
        ...['KQo','T9s'].map(h=>[h+' 對 AA',keep(small(h),['AA'],'eq')]),
        ...['KQo','T9s'].map(h=>[h+' 對其他',equityWithout(small(h),['AA'])])
      ],'兩張高牌的優勢要看對手是誰。當對方近一半都是 AA，兩張牌能不能一起做成順子或同花就很重要。')},
      {title:'對 AA 的勝率差約 9 個百分點，會讓全下門檻差多少？',paragraphs:[
        '先做一個只算籌碼的練習。假設被跟的時候一定撞到 AA，對手要棄牌多少牌，UTG 推回去才比自己棄牌好？',
        '手上已經放了 2bb，現在從 2bb 加到 15bb，另外冒的風險是 13bb。BB 棄牌，UTG 直接賺面前的 8.5bb。假設被跟一定輸，BB 的棄牌率要達到 13 ÷（13 ＋ 8.5），約 60.5%，UTG 這一推才能打平。',
        '換成 T9s。即使撞上 AA，平均還能拿回 31.5 × 22.15%，約 6.98bb。被跟一次的平均損失從 13bb 降到 6.02bb。再算一次，6.02 ÷（6.02 ＋ 8.5），只需要約 41.5% 蓋牌。KQo 攤牌能拿回的少，得靠對方多蓋將近 10%。',
        '這個練習先把跟注全下的手牌固定，才能看清楚攤牌勝率值多少。實戰還得換回大盲真正會跟注全下的範圍，把 ICM 也算進去，再比較全下和平跟的 EV。'
      ],chart:chart('假設被跟一定對 AA，只算籌碼需要 BB 蓋多少？',()=>{
        const pot=nodes[bubble.small].pot;
        const cost=15-2,final=pot+cost+(15-bubble.price);
        return [['沒有勝率',0],...handRows(['KQo','T9s'],h=>keep(small(h),['AA'],'eq')/100)].map(([label,equity])=>{
          const loss=cost-final*equity;
          return [label,percent(loss/(pot+loss))];
        });
      },'圖裡算的是推相對於棄牌的打平條件。它沒有估計 BB 實際會蓋幾成，更沒把平跟的價值當成零。','fold')},
      {title:'換回大盲真正的跟注全下的範圍，哪手比較容易打掉對手？',paragraphs:[
        '剩 152 人，讓 UTG 主動推到 15bb。先固定大盲原來的策略，分別扣掉 KQo 和 T9s。拿 KQo 能讓對手棄牌約 48.6%，比 T9s 多了 2% 以上。原來能打掉更多牌的，反而是全部棄牌的 KQo。',
        '接著看沒打掉的牌。扣掉 T9s，BB 約有 6.72 組會跟。AA 就占六組，其餘主要是 AJs，還有少量 AQs、99、QQ。光是 AA 就接近九成，所以剛才單獨對 AA 算的勝率，在這裡影響很大。',
        '把被跟注時的勝率放回去。T9s 試算的籌碼期望約是 46.23% × 8.5 ＋ 53.77% ×（23.73% × 31.5 − 13），約賺 0.96bb。KQo 用同樣算法卻略虧 0.05bb。這裡只算籌碼，實際的 ICM 解還要把籌碼換成獎金期望。'
      ],chart:chart('UTG 推到 15bb，BB 蓋多少？被跟注時 UTG 能贏多少？',()=>
        [['F','share','BB 蓋'],['C','eq','被跟勝率']].flatMap(([code,field,label])=>
          ['KQo','T9s'].map(h=>[h+' · '+label,against(bubble.back,h,code,field)])),
        'BB 加到 5bb 約有 13.16 組，下一步有逐手回應的約 13.12 組。圖中只用有回應的手牌扣牌試算。',['fold','fold','call','call'])},
      {title:'勝率更高的 TT，為什麼想跟？',paragraphs:[
        'BB 小加注的牌，一端有 AA，另一端有 A2s、A6s、ATo，夾在中間的 KK、QQ、JJ 反而幾乎都推掉了。這就是極化。對付這樣的範圍，平跟能留下哪些自己領先的牌？',
        '拿 TT 對小加注裡的 ATo、A9o，直接攤牌約有 71% 勝率。換成 T9s，對同一批牌只剩 33%。再往下查，ATo 和 A9o 遇到 15bb 都會蓋。T9s 推回去，能把原本落後的底池拿走。TT 卻會趕走兩手自己很有機會贏的牌。',
        '剩 152 人，TT 有 97.5% 跟，跟注的 EV 比全下高 0.02101 個獎金解 EV 單位。T9s 則是全下的 EV 比跟注高 0.01563。連 AA 這時也全部跟注。這三手牌裡面，最常主動把 15bb 打進去的，反而是最不想讓弱 A 留下來看翻牌的那一手。'
      ],chart:chart('UTG 面對 5bb，把 TT 和 T9s 推回去的比例',()=>['TT','T9s'].flatMap(h=>
        both.map(t=>[h+' · '+t.label,rate(t.small,'R15',h)])),
        '這兩手牌交換了行動。看到推回去的總量差不多，要把當中的手牌拆開來看。','jam')},
      {title:'如果 BB 一開始就推 15bb 呢？',paragraphs:[
        'UTG 再跟 13bb，最後底池 31.5bb。先只算籌碼，13 除以 31.5，需要 41.27% 勝率。這次沒辦法靠再加注讓對手棄牌，BB 推的範圍也換了。',
        '剩 152 人，T9s 對 BB 直接推的牌有 36.33% 攤牌勝率，甚至比面對 5bb 時更高，卻只能蓋牌。A5s 面對 5bb 也是全部直接推，但這裡連四成勝率都不到，一樣全部棄牌。',
        '實戰很容易把「這手牌可以打光」記成「對手推過來也能跟注全下」。先確認最後一個有機會蓋牌的人是誰，再決定要拿哪一段範圍算勝率。'
      ],chart:chart('剩 152 人，UTG 對 BB 直接推 15bb 的攤牌勝率',()=>
        handRows(['KQo','T9s','A5s'],h=>against(bubble.blind,h,'R15')),
        '三手都低於只算籌碼的打平線，原解也都棄牌。別把 4bet 時能讓對方棄牌的收益，算進跟注全下裡。')},
    ],
    rule:'先看對手把哪些強牌分到這個尺寸，再比較加注能打掉的牌和平跟能留下的牌。',
    transfer:'拿 A5s 同樣面對 5bb，比 T9s 多了什麼條件？',
    resolution:'它能直接把 AA 從六組擋成三組，被跟還有同花和小順子的機會。剩 152 人，A5s 推的 EV 比平跟高 0.05873，差距比 T9s 更明顯。'
  },
  {
    id:'bubble-utg-shove',title:'大盲直接推 15bb，UTG 的 ATs 和 AJo 為什麼反過來打？',
    tags:[...tags,'3bet jam','跟注全下','同花'],focus:'ATs',
    approachStudy:'approach/far/UTG-reply-2-15-jam/152/ATs/call/250',
    pressurePreset:{track:'far',remaining:152,hero:0,villain:7},
    replayFrom:bubble.shove,nodeIds:utgTables.flatMap(t=>[t.shove,t.blind,t.open]),
    intro:'千人賽，從 UTG 到 BB 是 45、50、35、25、40、20、10、15bb。UTG 開到 2bb，其他人都棄牌，BB 推 15bb。從剩 250 人到剩 160 人，UTG 拿 ATs 從每次跟變成幾乎每次都棄，拿 AJo 卻從約兩成跟到九成多。等比賽剩 152 人時，ATs 每次都棄，AJo 又只跟約 47%。',
    question:'越接近泡沫，UTG 能跟注全下的牌變少。照原來的範圍從最弱的一手往上刪，會漏掉哪些變化？',
    feedback:'先算實際有幾組牌在跟，接著把大盲的推牌拆成幾段。對 ATs 很好打的一段，和對 AJo 很好打的一段，不一定相同。',
    sections:[
      {title:'同樣要跟 13bb，為什麼跟注比例一路下降？',paragraphs:[
        'UTG 開進去的 2bb 已經在底池，還要再跟 13bb。加上大盲的 15bb、小盲留下的半個盲與全桌 1bb 的 ante，最後有 31.5bb。只算籌碼需要 41.27% 勝率。',
        '輸掉這手，UTG 還有 30bb。反過來如果 BB 輸，就會比已經蓋牌的 10bb 小盲先出局。從剩 250 人走到 152 人，UTG 對 BB 的風險溢價從 3.15 降到 1.66%，跟注全下率卻從 43.05% 一路降到 26.89%。',
        '這兩個數字的分母不同。風險溢價是在等額對押、不算底池死錢時，相對於只算籌碼多需要的勝率。這張圖則是 UTG 已經開到 2bb，又面對 BB 推的時候，有多少牌願意跟。先回頭看 UTG 用哪些牌開池。'
      ],chart:chart('固定大盲推 15bb，UTG 跟注的比例',()=>series(t=>rate(t.shove,'C')),
        '如果先開進來的牌多了，即使願意跟的組數不變，比例也會往下掉。','call')},
      {title:'跟注率從 43% 掉到 37%，跟的牌反而變多',paragraphs:[
        '一副牌有 1,326 組手牌。剩 250 人，UTG 開到 2bb 的比例是 17.23%，約 228.5 組。剩 180 人，開池增加到 20.70%，約 274.4 組。這些組數是站在 UTG 這邊看，還沒指定 BB 拿哪兩張。',
        '把每一手走開池的組數乘上它的跟注全下率，再加總一次。剩 250 人約 98.37 組跟，剩 180 人約 102.59 組。光是 AJo，十二組都開池，跟注全下率從 23% 升到 65.23%，就多了五組左右。',
        '接著從剩 160 人到 152 人，開池從約 310 組再增到 336 組，但能跟的牌從約 100 組降到 90 組。這一段是分母變大、分子又變小，必須再看哪些手牌開始蓋。'
      ],chart:chart('把 UTG 開池的組數乘回來，有幾組跟注全下？',()=>series(t=>{
        const n=nodes[t.shove],i=n.actions.findIndex(a=>a.code==='C');
        return +Object.entries(n.hands).reduce((sum,[h,d])=>sum+comboWeight(h,d,i),0).toFixed(2);
      }),'剩 250 人到 180 人，多出來的 AJo 已經超過整段跟注的淨增幅。其他牌合計有一部分退出去了。','call',' 組')},
      {title:'先追蹤一手 AJo，再把 ATs 放到旁邊',paragraphs:[
        'UTG 拿 AJo，四個時間點都是十二組全開。剩 160 人，約 11.23 組能跟注全下。八位選手出局以後，還能跟注全下的只剩 5.60 組。這一次光是 AJo，就少了五組半的跟注。只看 46.68%，你可能會覺得 AJo 跟或棄都行。乘回十二組就知道，這手牌的變化占了整段跟注組數降幅的一半以上。',
        '再看 ATs。剩 250、180 人，這四組都跟注全下。剩 160 人只有 1.26% 會跟注全下，剩 152 人全部棄牌。也就是說，AJo 跟注最多的那一站，ATs 已經幾乎不跟注全下了。',
        '同花通常讓攤牌勝率更好，但 AJo 多了一級踢腳。要知道這一級值多少，先找 BB 有幾組 AJ 在推。'
      ],chart:chart('UTG 面對 15bb，兩手牌各自有多少會跟注？',()=>['AJo','ATs'].flatMap(h=>
        [quarter,sixteen,bubble].map(t=>[h+' · '+t.label,rate(t.shove,'C',h)])),
        '從 250 人到 160 人，兩手牌往反方向調整。接著到 152 人，AJo 又退回混合跟注。','call')},
      {title:'ATs 能壓住的弱 A 少了，反過來壓住它的 AJ 多了',paragraphs:[
        '先固定 UTG 拿 ATs。剩 250 人，BB 推牌裡面有不少 A8s、A7s、A5s。把 A2s 到 A9s 加總，再扣掉手上這張 A，還有約 13.35 組。這些牌如果只中 A，多數時間是 ATs 的 T 踢腳贏。',
        '剩 152 人，這批牌只剩約 8.22 組。另一邊，原本 BB 的 AJo 沒有直接推，後來十二組全部直接推。拿著 ATs 會擋掉三組，還有九組 AJo，再加一小部分 AJs。',
        '這個變化對 ATs 特別傷。原本常常是兩家同樣有 A，自己踢腳好。現在有一大批牌換成對手踢腳比較好。UTG 如果拿的是 AJo，遇到 AJ 的時候，常常還能分池。'
      ],chart:chart('固定 UTG 的 ATs，BB 推牌裡有幾組這些牌？',()=>[weakA,['AJo','AJs']].flatMap((group,i)=>
        both.map(t=>[(i?'AJ':'弱 A')+' · '+t.label,keep(shoved(t,'ATs'),group)])),
        '兩邊都先扣掉 ATs。只看 BB 總共推了多少，會漏掉同一張 A 後面換了什麼踢腳。','jam',' 組')},
      {title:'多一級踢腳，在哪一段最值錢？',paragraphs:[
        '剩 152 人，只跟 BB 推的弱同花 A 攤牌，ATs 跟 AJo 都有約 68% 勝率。換成對 AJ，AJo 有接近一半，ATs 只剩約 31%。把對手再往上換成 AQ、AK，兩手都被壓制，這時 ATs 能做同花的優勢又回來了。',
        '所以檢查這段跟注全下的範圍，最值得先問的是對手推了幾組 AJ。如果只多推 AQ、AK，拿 AJo 多出來的那一級踢腳，效果就差很多。',
        '把所有牌放回去，用翻前組合權重估算，ATs 和 AJo 分別是 42.29%、42.26%，幾乎一樣。這張近似的攤牌勝率表分不出兩者該混多少。原解裡 ATs 跟注的 EV 比棄牌低 0.03172 個獎金解 EV 單位，AJo 少 0.00134，後者接近打平，頻率也可能受收斂誤差影響。',
        '原因在於這裡只拿兩家的底牌對算一次，沒根據前面六家一路棄牌去改變剩餘牌的分布，也沒將贏、輸、平分各自換算成獎金期望。要解釋勝率有明顯差距的兩手牌還有幫助，拿來排列只差 0.03 個百分點的兩手，精度就不夠了。'
      ],chart:chart('剩 152 人，各自對大盲推牌的三段範圍攤牌',()=>[
        ['弱 A',weakA],['AJ',['AJo','AJs']],['AQ+', ['AQs','AQo','AKs','AKo']]
      ].flatMap(([label,group])=>['ATs','AJo'].map(h=>[h+' 對 '+label,keep(shoved(bubble,h),group,'eq')])),
        '每一對都只比較圖上那段牌。弱 A 指 A2s 到 A9s。範圍完整的勝率還要放回口袋對和其他 suited broadway。')},
      {title:'如果踢腳相同，只差一個同花呢？',paragraphs:[
        '讓 UTG 改拿 KQo 或 KQs。這次兩手都會把 BB 的 AK、AQ 各擋掉一部分。剩 152 人，扣牌之後，BB 推的 AK 加上 AQ 都約有 23.94 組。碰到這一段，KQo 約 25% 勝率，KQs 多了同花的機會，有約 29%。',
        '對完整全下範圍，KQo 約 39.50%，KQs 約 42.74%。這 3% 以上，剛好把兩手牌分到只算籌碼的打平線兩側。這時 KQo 全部棄牌，KQs 約 79% 會跟注全下，跟注的 EV 比棄牌只高 0.00104。',
        '再看剩 180 人，KQo 約 42.26%，已經過了 41.27% 這條線。拿 42.26% 乘上 31.5bb，再扣掉跟注的 13bb，估起來能多約 0.31bb。可是同一手 KQo 在這個獎金解裡，跟注的 EV 比棄牌低了 0.13142，全部棄牌。只算籌碼的價格適合用來找到邊界。要不要跨過去，還要看這一桌實際的獎金風險和跟注 EV。'
      ],chart:chart('同樣是 KQ，對 BB 全下範圍的攤牌勝率',()=>[eighteen,bubble].flatMap(t=>
        ['KQo','KQs'].map(h=>[t.label+' · '+h,against(t.blind,h,'R15')])),
        '同一站先看花色差異，再固定 KQo 看兩站的對手。跟注全下價格沒變，對手押進去的牌卻換了。')},
    ],
    rule:'跟注全下率變小時，先還原開池組數，再找出能壓住自己或被自己壓住的那批牌。',
    transfer:'剩 152 人，UTG 拿 AQo 也會因為對手多推 AJo 而減少跟注嗎？',
    resolution:'這次剛好相反。對手拿 AJ 中了 A，換成 AQo 的踢腳比較好。AQo 四個階段都是全部跟注，剩 152 人對完整全下範圍約有 49.2% 攤牌勝率。'
  },
  {
    id:'bubble-utg-sixes',title:'大盲 15bb，55 推，77 也推。中間的 66 呢？',
    tags:[...tags,'小對子','3bet jam','阻擋'],focus:'66',
    approachStudy:'approach/far/BB-UTG/250/66/jam/chip',
    pressurePreset:{track:'far',remaining:250,hero:7,villain:0},
    replayFrom:quarter.blind,nodeIds:[...blinds,...utgTables.flatMap(t=>[t.open,t.shove])],
    intro:'千人賽剩 250 人。從 UTG 到 BB 依序有 45、50、35、25、40、20、10、15bb。UTG 開到 2bb，其餘人都棄牌到 BB。要把口袋對的策略簡化，最直覺的做法是先找最小能推的那一對，往上一路推到最大對。',
    question:'BB 拿 55 有 97% 推，77 也有將近 94% 推。放在這兩手中間的 66，推多少？',
    feedback:'66 完全不推，超過 97% 只跟。要理解這一格，得同時看自己放棄了多好的跟注，還有對手會拿什麼牌跟你的全下。',
    sections:[
      {title:'先別急著把 66 填回去',paragraphs:[
        '剩 250 人，UTG 開到 2bb 的牌約占 17.2%。BB 面前的底池是 4.5bb，補 1bb 就能看翻牌，加到 5bb 得再放 4bb，直接推則得再放 14bb。',
        '三手牌都願意繼續。55 除了全下，還有一點點平跟和小加注。77 除了全下，另外 6.3% 加到 5bb。66 卻幾乎都選最便宜的平跟。',
        '要是 66 推出去會虧損，答案就很簡單了。打開原解，66 推的 EV 是 0.22915，蓋牌是 0。既然推能賺，為什麼一次也不推？'
      ],chart:chart('剩 250 人，BB 面對 UTG 開到 2bb，直接推 15bb',()=>handRows(pairs,h=>rate(quarter.blind,'R15',h)),
        '如果照 55 或 77 的頻率去推 66，就會多推 90 個百分點以上。','jam')},
      {title:'全下和平跟，哪個 EV 高？',paragraphs:[
        '66 只跟的 EV 是 0.28390，比直接推多了 0.05475。加到 5bb 是 0.27697，也比推好。這三個行動都比棄牌賺，但選擇全下，要放棄一個更好的跟注機會。用這手牌來看，能直接把底池拿走的機會，要跟少花十三個盲就能進翻牌的價值一起衡量。',
        '換成 55，全下和平跟的 EV 是 0.24654 和 0.24185。雖然有 97% 直接推，兩個行動只差 0.00469。77 的差距大一點，但加到 5bb 其實有 0.37521，離推的 0.37791 也很近。',
        '同樣拿對子，付 1bb 就能看翻牌。遇到 UTG 的 A 高牌，對子原本就能在雙方都沒改善的時候贏。要把這一批牌直接趕走，還有多少好處？先看 UTG 會拿哪些牌跟注最後的 13bb。'
      ],chart:chart('剩 250 人，BB 直接推減去平跟的 EV',()=>handRows(pairs,h=>gap(quarter.blind,h,'R15','C')),
        '正值代表全下的 EV 比跟注高，負值代表跟注的 EV 比全下高。三手都用同一個決策點的獎金解單位，數字只拿來比較這兩個行動。',null,' GTOW EV')},
      {title:'把牌桌轉過來，先看 UTG 自己的 66',paragraphs:[
        'UTG 拿 55，六組裡只有約 0.19 組開到 2bb，碰到全下都蓋。換成 66，有 5.87 組開池，看起來已經跟 77 差不多了。',
        '可是開池以後真的遇到大盲推 15bb，UTG 的 66 只有 8.12% 跟注，5.87 組乘上去，剩約 0.48 組。77 則是六組全開、六組每次都跟注。',
        '所以 UTG 的 66 大部分會開了又蓋，77 卻是開了就跟注。BB 手裡的兩張牌正好會決定，對方更容易少掉哪一邊。'
      ],chart:chart('輪到 UTG 拿這三手，先開池與後來跟注全下各剩幾組？',()=>pairs.flatMap(h=>[
        [h+' · 開池',handCombos(quarter.open,h,'R2')],[h+' · 跟注全下',handCombos(quarter.shove,h,'C')]
      ]),'還沒指定大盲的手牌。紅色和綠色的落差，就是 UTG 開了又會棄牌的那一批。',['raise','call','raise','call','raise','call'],' 組')},
      {title:'自己拿 66，剛好擋掉一批原本會蓋的牌',paragraphs:[
        '假設 BB 拿 6♠️6❤️，UTG 只可能拿到 6🔷6☘️。原本六種組合只剩一種，剛才 5.87 組開池也只剩六分之一，約 0.98 組。其中只有 0.08 組跟注全下。',
        '光算同一點數的 66，大盲手上的這一對就擋掉約 4.49 組原本會開了又蓋的牌，卻只擋掉約 0.40 組會跟的牌。換成大盲拿 77，對手同點數的口袋對一樣少五組，這五組卻全部都會跟。',
        '把含有 6 或 7 的其他牌也算進去，假設 BB 對三手牌都推，UTG 維持原本的跟注全下的範圍。BB 拿 66 時反而最容易被跟。',
        '以 66 這一格來算，UTG 的開池範圍扣牌後剩下約 97.97 組會跟、123.64 組會蓋。跟注率是 97.97 ÷（97.97 ＋ 123.64），約 44.21%。自己改拿 77，約剩 93.37 組會跟、128.13 組會蓋，跟注全下率降到 42.15%。這只能解釋一部分差異，還得看被跟以後有多常贏。'
      ],chart:chart('換大盲的兩張底牌，UTG 遇到推有多常跟？',()=>
        handRows(pairs,h=>against(quarter.shove,h,'C','share')),
        '這是在固定 UTG 策略下試算三種底牌。原解的 BB 拿 66 從不推，44.21% 是假設推了會遇到的回應。','call')},
      {title:'從 77 再往上一格，88 多贏了誰？',paragraphs:[
        '把手牌從 55 升到 66，對 UTG 願意跟全下的牌，攤牌權益只增加約 0.23 個百分點。因為 UTG 拿 55 跟注全下的組數是零，拿 66 時也只用一小部分跟注。就算升到 77，可以壓住的小對子還是很少。',
        '拿 88 就不一樣了。原本 UTG 六組都會跟注的 77，一組也沒被手上的 8 擋到。88 對 77 有約 82% 勝率。對手願意把整份 15bb 放進來，又剛好是大幅落後的一方。',
        '對整段跟注全下的範圍，77 約 38% 勝率，88 超過 42%。所以找全下的邊界，先找對手從哪一對開始願意把錢放進來，再回頭檢查自己剛好大一級的那一對。'
      ],chart:chart('BB 推到 15bb，只對 UTG 願意跟的牌攤牌',()=>
        handRows([...pairs,'88'],h=>against(quarter.shove,h,'C')),
        '55 到 66、66 到 77、77 到 88 都只大一級。最後這一步增加的攤牌勝率，比前兩步合計還多。')},
      {title:'還剩 152 人，這條界線又往上移了',paragraphs:[
        '剩 160 人，BB 的 77 幾乎全部直接推。再過八位選手，77 變成全部跟注。UTG 的 77 原本開了就跟注，現在只用 53.22% 跟注全下。換成大盲拿 77，能擋掉的同點數跟注全下也從五組降到約 2.66 組。',
        '跟注和直接推都還有價值。這時 BB 拿 77，跟的 EV 是 0.09490，推是 0.08024。88 卻還是全部直接推，比跟多 0.04447。即使 UTG 的 77 只剩約 3.19 組跟注，88 仍然能完整留住這三組多的劣勢牌。',
        '實戰看到對手開池很勤，還得再看他拿哪一對跟注全下。假設一個人常開 66 卻不跟注全下，把他的 66 擋掉就少了一批能讓他棄牌的牌。假如他連 66 都會跟注全下，自己拿 77 時就多了一手可以向他拿價值的較弱牌。'
      ],chart:progression('同一桌，BB 面對 UTG 開到 2bb，77 直接推',blinds,
        id=>rate(id,id===blinds[0]?'RAI':'R15','77'),
        '前四個時間點都常推，最後一站才改成跟。跟注的價值、被跟注時的勝率和打光的代價都在變。','jam')},
    ],
    rule:'判斷一對牌要不要推，先比較直接推和平跟的 EV，再查自己擋掉的是對手會開了又蓋的牌，還是會跟注全下的牌。',
    transfer:'如果對手把 66 從開池後棄牌改成開了就跟注，自己拿 77 直接推一定變好嗎？',
    resolution:'碰到 66，放棄直接收池，換來一個約八成勝率的攤牌機會。只算籌碼，被跟能拿回約 31.5 × 81.78% 也就是 25.76bb，扣掉你還要再投入的 14bb，平均賺約 11.76bb，多於逼他蓋牌能拿到的 4.5bb。能贏的籌碼變多，出局的風險也增加了。還要看賽程和其他跟注全下牌怎麼變，不能直接把八成勝率換成獎金 EV。'
  },
  {
    id:'bubble-utg-return',title:'大盲拿 ATo，被推回來的勝率從 37% 升到 48%，怎麼反而蓋了？',
    tags:[...tags,'3bet','4bet','風險溢價','跟注全下'],focus:'ATo',
    approachStudy:'approach/far/BB-vs-UTG-2-5-15-jam/152/ATo/call/250',
    pressurePreset:{track:'far',remaining:152,hero:7,villain:0},
    replayFrom:bubble.back,nodeIds:utgTables.flatMap(t=>[t.back,t.small,t.blind,t.open]),
    intro:'千人賽剩 152 人。從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。UTG 開到 2bb，其他人都棄牌到 BB。BB 拿 ATo 加到 5bb，UTG 再加到 15bb。輪到大盲，眼前有 21.5bb，手上只剩 10bb。',
    question:'大盲在這裡有接近 48% 攤牌勝率。剩 250 人，同樣兩家、同樣的價格，只有約 37% 就全部跟注了。現在還能跟嗎？',
    feedback:'剩 152 人，ATo 全部棄牌。這個例子很適合把兩件事拆開來看。對手推得更寬，自己的勝率可以變好。可是在泡沫前夕，留住那 10bb 也變得更有價值。',
    sections:[
      {title:'前面加進去的 5bb，不能再算一次',paragraphs:[
        '面對 UTG 第一次開到 2bb，BB 一開始就有補 1bb 跟注的選項。剩 250 人，ATo 有 97.37% 平跟，只有 2.62% 加到 5bb。十二組乘上去，約 0.31 組會走這條非全下 3bet。',
        '剩 152 人，ATo 仍然有 84.56% 只跟，但加到 5bb 的已經有 12%，也就是 1.44 組。所謂先前的全部跟注和現在的全部棄牌，都是這一小部分先加了注，又碰到 UTG 推回來以後才要做的決定。',
        '到了這一步，5bb 已經在底池裡。棄牌還有 10bb，再跟 10bb，兩邊就各投入 15bb，加上小盲和 ante，最後有 31.5bb。只算籌碼，10 除以 31.5，有 31.75% 勝率就能打平。'
      ],chart:chart('從收到 ATo 算，BB 有多少先選非全下 3bet？',()=>
        utgTables.map(t=>[t.label+' · '+t.price+'bb',rate(t.blind,'R'+t.price,'ATo')]),
        '剩 180 人，大盲加到 4.5bb，因此被推回來時還要補 10.5bb。其餘三桌加到 5bb，剩下的價格完全相同。','raise')},
      {title:'BB 手上的兩張牌沒變，攤牌勝率卻一路變好',paragraphs:[
        '從剛才所有開到 2bb 的牌裡，先留下 UTG 遇到大盲非全下 3bet 又推回來的牌。再扣掉 BB 手中的 A 和 T，依照每一手走到這裡的組數加權。這樣估算，ATo 的勝率從 36.8% 一路上升到 47.9%。',
        '注意一個反直覺的地方。剩 250 人和剩 152 人，UTG 碰到 5bb 以後推的比例是 34.7% 和 33.7%，甚至略為下降。那為什麼 ATo 突然好打這麼多？',
        '先前 UTG 約開了 229 組，現在約開 336 組。扣掉 ATo，再經過一次開池和推回來的篩選，UTG 有效的推牌從約 65 組增加到 92 組。多出來的二十幾組，對大盲手上的 T 踢腳很重要。'
      ],chart:chart('固定大盲的 ATo，對 UTG 推回來的範圍攤牌',()=>series(t=>against(t.small,'ATo','R15')),
        '這張圖只回答直接攤牌能贏多少。剩 180 人還有半個盲的價格差異，下一步只對照同樣加到 5bb 的兩桌。')},
      {title:'把 UTG 的弱 A 和大對子分開數',paragraphs:[
        '看 UTG 拿 A5o。剩 152 人，大盲有一張 A，原本十二組剩九組。把開池頻率和面對 5bb 再推的比例都乘上去，約有 4.33 組會推到 15bb。面對這一手，ATo 有約 70% 攤牌勝率。',
        '把 A2 到 A9，不論同花、不同花，全部合在一起。扣掉大盲手上的 A，這群牌從約 7 組增加到 29 組。另一邊，TT 到 AA 從將近 18 組縮到約 7 組。最讓人意外的是 UTG 的 AA 面對 5bb 全部跟注，完全沒有推。',
        '所以大盲拿 ATo，碰到自己踢腳比較好的 A 越來越多，碰到大對子越來越少。自己對這兩群牌的勝率大約是一邊 68%、一邊 29%。讓它們在推牌裡的占比互換，效果非常明顯。'
      ],chart:chart('固定大盲的 ATo，UTG 推回來的牌各有幾組？',()=>[
        ['弱 A',allWeakA],['TT+', ['TT','JJ','QQ','KK','AA']]
      ].flatMap(([label,hands])=>both.map(t=>[label+' · '+t.label,keep(opponentGroup(t.small,'ATo','R15'),hands)])),
        '這裡的弱 A 指 A2 到 A9。前面開池增加了哪些牌，碰到 3bet 又願意拿哪些牌推，兩步都會影響結果。','jam',' 組')},
      {title:'能贏更多籌碼，但輸掉最後 10bb 的代價更大',paragraphs:[
        '剩 152 人，BB 拿 ATo 有 47.88% 攤牌勝率。先用剛才的價格估算，31.5 × 47.88% 減掉 10bb，跟注的 EV 比棄牌高約 5.08bb。可是換成獎金期望，原解跟注卻比棄牌少了 0.31115 個單位。',
        '如果棄牌，BB 留下 10bb，和小盲一樣多，還有機會等到其他人先出局。跟了輸掉，這些機會全部消失。贏到 31.5bb 當然有幫助，卻不能直接當作手上 10bb 的三倍獎金價值。',
        '這桌 BB 對 UTG 的風險溢價從 5.93 增到 17.58%，方向很好用，卻不能直接加進底池賠率。試著把剩 250 人的 5.93 加到 31.75%，會得到 37.68%。ATo 當時估起來只有 36.80%，原解仍然全部跟注。風險溢價假設等額對押，這手卻是補 10bb 去爭已經在桌上的 21.5bb。'
      ],chart:chart('只看還要補 10bb 的三桌，ATo 跟注減棄牌的 EV',()=>
        series(t=>gap(t.back,'ATo','C','F'),matching),
        '每桌只比較跟注和棄牌的正負。獎金解單位和 bb 不一樣，不能把兩個數字直接相減。',null,' GTOW EV')},
      {title:'如果 ATo 得棄牌，那 AJo 呢？',paragraphs:[
        '先回頭看發到 AJo 的第一個決定。剩 152 人，面對 UTG 開到 2bb，BB 的 AJo 已經全部直接推 15bb。所以找不到 AJo 加到 5bb 再碰到 4bet 的跟注頻率。沒有走這條線，不能把那一格填成棄牌。',
        '換成真的有加到 5bb 的 AJs，這裡就全部跟注了。UTG 推回來的 AJo，對 ATo 有很大的踢腳優勢，ATo 只有 27% 左右。面對同一手 AJo，大盲的 AJs 卻有約 53% 勝率，常常能分池，還多了做同花的機會。',
        '另一個差別是手上的 J 把 UTG 的 JJ 從約 3.90 組擋到 1.95 組。把其餘手牌都放回去，AJs 對推牌約有 52.83% 勝率，這次跟注的 EV 比棄牌高 0.41752。ATo 和 AJs 剛好分到兩邊，這不代表每一手都能拿 50% 當門檻。'
      ],chart:chart('剩 152 人，只留下先加到 5bb 的幾手 A 高牌',()=>
        handRows(['A9o','ATo','AJs','AQs'],h=>against(bubble.small,h,'R15')),
        '前兩手遇到 15bb 都蓋，後兩手都跟。AJo 已經在前一步直接推了，這裡沒有它的數字。')},
      {title:'不準備跟注全下，為什麼還會拿 ATo 加到 5bb？',paragraphs:[
        '固定大盲拿 ATo，剩 152 人，UTG 約有 45% 直接棄牌。光是 KQo、KJo、QJo 就有 36 組。ATo 對這幾手都領先，可是對方兩張牌還有不少機會反超。加注讓它們放掉，就能直接拿走底池。',
        '那為什麼更多時候選平跟？這些原本領先的牌，平跟也有機會在翻後繼續贏它們的錢。遇到 UTG 的 AJo 就比較麻煩，對方碰到 5bb 有約一半跟、一半推，完全打不掉。中 A 的時候，反而容易讓更好的踢腳多贏幾個盲。',
        '原解 ATo 平跟的 EV 是 0.00021，加到 5bb 是負的 0.00377，兩個行動都在棄牌附近。混合比例可能受收斂誤差影響。實戰簡化可以優先跟，真正需要分清楚的是加完 5bb 又遇到全下，不要因為已經放了三分之一籌碼就勉強跟注。'
      ],chart:chart('剩 152 人，BB 拿 ATo 加到 5bb，UTG 的三種回應',()=>
        [['蓋牌','F'],['平跟','C'],['推到 15bb','R15']].map(([label,code])=>[label,against(bubble.small,'ATo',code,'share')]),
        '對方只有三分之一左右會再推。其餘有些直接棄牌，有些跟進來打翻後。要評估 3bet 本身，三個結果都得算。',['fold','call','jam'])},
    ],
    rule:'先分清楚自己還能不能讓對手棄牌。輪到跟注全下，重算還要補多少，再看留下這些籌碼能保住多少獎金機會。',
    transfer:'剩 152 人，BB 拿 A2s 有將近六成願意直接推。那它加到 5bb 以後，對手推回來也能跟注全下嗎？',
    resolution:'A2s 直接推有 58.66%，加到 5bb 有 41.33%。但選擇小加又碰到 UTG 推回來，A2s 只有約 40% 攤牌勝率，全部棄牌。主動推還能把對手逼走，跟注全下只能靠攤牌。'
  },
];
