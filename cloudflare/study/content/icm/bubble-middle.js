import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {priceToContinue} from '../../approach-returns.js';
import {rate} from '../../third-weights.js';
import {against,five,opponentGroup,premium,progression} from '../core/bubble-charts.js';
import {shortBlind} from './short-bb-tree.js';
import {equityWithout,shareOf} from '../core/defence-ranges.js';

const hijack=shortBlind('HJ');
const [,,sixteen,bubble]=hijack;
const seats=['UTG+1','LJ','HJ'];
const openers=seats.map(s=>shortBlind(s)[2]);
const last=seats.map(s=>shortBlind(s)[3]);
const weakA=[...'23456789'].flatMap(v=>['A'+v+'s','A'+v+'o']);
const strongA=['AJo','AJs','AQo','AQs','AKo','AKs'];
const jamAt=t=>opponentGroup(t.blind,'ATo','R15');

function count(group,hands){
  return +group.kept.filter(v=>hands.includes(v.name)).reduce((sum,v)=>sum+v.w,0).toFixed(2);
}
const stages=(tables,read)=>tables.map(t=>[t.label,read(t)]);
const tags=['ICM','泡沫','非對稱','BB','15bb','3bet'];
const hands=(list,read)=>list.map(h=>[h,read(h)]);

// Hold each ICM response fixed and change the payoff to chips, relative
// to folding the BB. This is a two-player estimate, not a Chip EV solve.
function chipGain(t,hand){
  const call=opponentGroup(t.shove,hand,'C');
  const pot=nodes[t.blind].pot,afterPush=nodes[t.shove].pot;
  const extra=afterPush-pot,{final}=priceToContinue(nodes[t.shove]);
  return +((1-call.share)*pot+call.share*(call.eq*final-extra)).toFixed(2);
}

export const bubbleMiddle=[
  {
    id:'bubble-middle-king',title:'從剩 160 人到 152 人，BB 拿 KTo 對 HJ 怎麼從推九成變成幾乎不推？',
    tags:[...tags,'HJ','UTG+1','LJ','阻擋'],focus:'KTo',
    approachStudy:'approach/far/BB-HJ/160/KTo/jam/152',
    pressurePreset:{track:'far',hero:7,villain:3,remaining:160},
    replayFrom:sixteen.blind,
    nodeIds:[...five('far','BB-HJ'),...five('far','HJ'),...hijack.map(t=>t.shove),
      ...openers.slice(0,2).flatMap(t=>[t.open,t.blind,t.shove])],
    intro:'千人賽剩 160 人，HJ 有 25bb，開到 2bb。棄牌到 BB，你剩 15bb，拿到 KTo。這個情境，BB 有 87.14% 直接推。等到只剩 152 人，假設八家籌碼都沒變，KTo 推的比例只剩 0.07%。',
    question:'是因為 HJ 越靠近泡沫，開池範圍越來越強嗎？',
    feedback:'HJ 反而多開了。要拆開看兩件事。KTo 對整段開池範圍打得怎樣？如果推回去，留下來跟的又是哪一段？',
    sections:[
      {title:'先看 KTo 原本在做什麼',paragraphs:[
        '從 UTG 到 BB，八家依序是 45、50、35、25、40、20、10、15bb。先把獎金拿掉，只看 Chip EV。面對 HJ 開到 2bb，整個大盲範圍有 14.18% 推，KTo 卻每次都平跟。',
        '加回獎金，剩 250 人，KTo 也全部跟注。剩 180 人開始混一點全下，剩 160 人才大幅轉去推。到了 152 人，推幾乎消失了，平跟卻只回到 28.80%，剩下七成直接棄牌。',
        '所以這手牌先從平跟跑到全下，接下來又從全下跑到棄牌。把這兩次變化放在一起看，應該先問原本那個很便宜的平跟，怎麼越來越不吸引人。'
      ],chart:progression('BB 拿 KTo，面對 HJ 開到 2bb 的全下率',five('far','BB-HJ'),
        id=>rate(id,nodes[id].actions.find(a=>a.jam).code,'KTo'),
        '只看 Chip EV 和泡沫前，兩端都幾乎沒在推，會漏掉中間整段調整。','jam')},
      {title:'只要補 1bb，有四成勝率還嫌不夠？',paragraphs:[
        'BB 已經放了 1bb，再補 1bb，底池變成 5.5bb。如果跟完就能攤牌，只算籌碼需要 18.18% 勝率。現在還有 13bb 要打，翻後又是 BB 先行動。',
        '把 KTo 的兩張牌扣掉，算它對 HJ 所有開到 2bb 的牌，直接攤到河牌能分到多少底池。剩 160 到 152 人，HJ 多開了一些 K9o，KTo 對整段範圍的勝率也從 42.30% 升到 43.76%。',
        '這裡有兩個假設跟真實牌局不同。沒中牌的時候，BB 不一定看得到河牌。中了 K，碰到 KJ、KQ、AK，一樣可能輸掉剩下的籌碼。這時 BB 被淘汰的代價也越來越高，對 HJ 的風險溢價從 16.39 個百分點升到 17.56 個百分點。'
      ],chart:progression('BB 的 KTo 對 HJ 開池範圍的攤牌勝率',five('far','HJ'),id=>against(id,'KTo','R2'),
        '剩 250 人和 160 人，估算的攤牌勝率都在 42.3% 左右，實際行動差很多。這個數字看不到翻後的成本。')},
      {title:'換到 HJ 看，同樣輸掉 15bb 會怎樣？',paragraphs:[
        'BB 輸了直接出局。HJ 輸了，25bb 還剩 10bb，跟小盲一樣。兩邊在比賽裡要承擔的風險差很多，連變化的方向都不一樣。',
        '風險溢價（RP）衡量兩家打光時，考慮獎金之後要多多少勝率才划算。HJ 對 BB 的數字從剩 180 人就開始往下走。越接近能領到獎金的時候，輸掉這一手還能留下 10bb，和直接出局差得越多。',
        'HJ 已經放了 2bb，跟注全下只要再補 13bb，最後底池有 31.5bb。只算籌碼的門檻是 41.27%。桌上的 RP 描述兩個位置之間的風險，未把這條路線的投入和死錢逐項重算。HJ 到底有沒有多跟注，還是得回到跟注全下的範圍確認。'
      ],chart:chart('HJ 對 BB 的風險溢價',()=>stages(hijack,t=>premium('far',3,7,t.remaining)),
        '剩 160 人到 152 人，BB 更怕輸，HJ 的風險溢價反而在下降。',null,' 個百分點')},
      {title:'開得最多的人，就最適合拿 KTo 去推嗎？',paragraphs:[
        '回到剩 160 人。改成 UTG+1 開 2bb，有 50bb 的他開了 29.97%。換成 35bb 的 LJ，開 28.23%。HJ 只有 25bb，開 26.04%。三個人裡，位置最前面的 UTG+1 反而開最多。',
        '大盲拿 KTo 對 UTG+1 都平跟，對 LJ 推 8.12%，對 HJ 卻推 87.14%。如果想拿全下攻擊最寬的開池範圍，三個位置剛好會猜反。',
        '把對手跟注全下輸了這手牌後的籌碼算一次。UTG+1 還有 35bb、LJ 有 20bb、HJ 只有 10bb。這三家對 BB 的風險溢價依序是 1.54、2.65、5.59 個百分點。BB 自己對這三家，卻都在 16.4 個百分點左右。'
      ],chart:chart('剩 160 人，面對不同位置開 2bb，BB 拿 KTo 全下的比例',()=>
        openers.map((t,i)=>[seats[i],rate(t.blind,'R15','KTo')]),
        '三次 BB 都剩 15bb。最大的差別在於誰輸了還能繼續打大底池。','jam')},
      {title:'把 KTo 拿在手上，三家分別有多常跟注？',paragraphs:[
        '先扣掉 KTo，再把三家開到 2bb 的每手牌，按實際跟注全下率加總。HJ 約有 306 組會開、92 組跟注。換成 UTG+1，開池多了約 44 組，跟注全下也跟著多了約 20 組。',
        'BB 推 15bb，遇到 UTG+1 跟注約有 33.29% 勝率，對 HJ 只有 32.55%。對 HJ 的好處是他更容易棄牌。有些會棄掉的手牌，跟 KTo 打其實佔了很大的便宜。',
        '舉例來說，HJ 拿 KJo 或 KQo 都會開池，面對全下都蓋。手上的 K 讓這兩手各剩九組。平跟看到 K 高的翻牌，這十八組牌都可能讓自己輸一大池。推回去，十八組直接讓出底池。'
      ],chart:chart('剩 160 人，BB 拿 KTo 推，開池方有多常跟注？',()=>
        openers.map((t,i)=>[seats[i],against(t.shove,'KTo','C','share')]),
        '每一列的分母是該位置開池的組數，已扣掉 KTo。沒有再推估前面棄牌的人拿走了哪些牌。','call')},
      {title:'那為什麼 HJ 蓋得更多，BB 反而不肯推？',paragraphs:[
        '剩 152 人，HJ 的風險溢價雖然降低，實際上卻跟注全下的頻率更低。固定大盲拿 KTo，HJ 跟注全下率從 30.17% 降到 25.52%。連 KQs 也從全部跟注變成只跟 0.77%。此時 BB 整體的全下率也從 14.03% 收到 10.52%，HJ 要跟注的是另一段牌了。',
        '被跟注時，KTo 的攤牌勝率從 32.55% 到 32.58%，幾乎沒變。假設 HJ 維持這兩套打法，先把得失都換成籌碼算。對手棄牌，BB 拿回底池 4.5bb。對手跟，拿最後的 31.5bb 乘上勝率，再扣掉現在要多放的 14bb。',
        '剩 160 人，69.83% 直接贏 4.5bb，其餘 30.17% 平均輸約 3.75bb。兩項加起來，全下的 EV 比棄牌多 2.01bb。剩 152 人還能多賺一點籌碼。可是換回獎金解，推相對於蓋的 EV 卻從正的 0.02453 變成負的 0.00184。多拿幾次盲注的價值，已經不夠補償偶爾出局的代價。'
      ],chart:chart('沿用各階段 HJ 的策略，BB 推 KTo 比蓋牌多幾個盲？',()=>
        stages([sixteen,bubble],t=>chipGain(t,'KTo')),
        '這是把當下兩家打到攤牌和棄牌的結果改用籌碼計價。重新讓雙方都以 Chip EV 做決策，範圍會跟著變。',null,'bb')},
      {title:'最後把 T 換成 J，阻擋效應更好，會推得更多嗎？',paragraphs:[
        '回到剩 160 人。HJ 有十二組 AJo 每次都跟注，ATo 卻只有一成左右會跟注。大盲拿 KJo，能擋掉三組會跟注的 AJo。拿 KTo，擋掉的 ATo 裡面只有約 0.31 組會跟注。',
        '算完所有手牌，KJo 確實更容易讓 HJ 蓋，卻只推 3.47%。為什麼？剛剛那九組會棄牌的 KJo，現在換成 HJ 的九組 KTo。拿 KJo 平跟，只要兩邊都只中 K，賺到大底池的很可能是 BB。',
        'KJo 平跟的 EV 有 0.06768，推也有 0.06531。KTo 平跟只剩 0.02331，推卻還有 0.02453。強一點的 K 拿來推也更賺，問題是它放棄了更值錢的平跟。這幾個差距都小，細部頻率可能受收斂誤差影響。'
      ],chart:chart('剩 160 人對 HJ，BB 推比平跟多多少 EV？',()=>
        hands(['KTo','KJo','KQo'],h=>gap(sixteen.blind,h,'R15','C')),
        '只比較同一手牌、同一個節點。KQo 兩條路只差 0.00034 個獎金解單位，兩種打法都有。',null,' GTOW EV')},
    ],
    rule:'先找推回去能讓哪些更好的手牌棄牌，再問自己平跟能留下哪些更差的牌。接近泡沫時，還要把輸掉這一手後雙方各剩多少籌碼算進去。',
    transfer:'剩 152 人，HJ 開得更寬，KTo 改成全部跟注可以嗎？',
    resolution:'平跟的 EV 比棄牌只高 0.00022 個獎金解單位，已經接近無差別。若實戰的 HJ 連 K9o 都很少開，KTo 能壓制的牌就會更少，平跟的理由也跟著減弱。'
  },
  {
    id:'bubble-middle-ace',title:'ATo 的勝率都算出 42.13%，為什麼 UTG+1 有八成會跟注，HJ 卻全部棄牌？',
    tags:[...tags,...seats,'跟注全下','風險溢價'],focus:'ATo',
    approachStudy:'approach/far/HJ-reply-2-15-jam/152/ATo/call/160',
    pressurePreset:{track:'far',hero:3,villain:7,remaining:152},
    replayFrom:bubble.shove,
    nodeIds:[...last.flatMap(t=>[t.shove,t.blind,t.open,t.small]),
      ...hijack.slice(0,3).flatMap(t=>[t.shove,t.blind,t.open])],
    intro:'千人賽剩 152 人。你在 HJ 拿 ATo 開到 2bb，其他人都棄牌到 BB，他直接推 15bb。假設把 ATo 換到 UTG+1，前面都棄牌，開到 2bb 以後也只遇到 BB 推。兩次跟注都還差 13bb，要怎麼選？',
    question:'換到前位，BB 推的牌應該比較強，所以前位更難跟注。哪裡可能猜錯？',
    feedback:'先查 BB 對兩個位置各自推什麼，再看同樣輸掉 15bb，兩個位置各自還有多少籌碼。這裡兩種影響很容易混在一起。',
    sections:[
      {title:'輪流在三個位置拿 ATo，跟注價格一樣嗎？',paragraphs:[
        '八家從 UTG 開始是 45、50、35、25、40、20、10、15bb。輪到 UTG+1、LJ、HJ 第一個入池時，ATo 十二組都會開到 2bb。三家也都 cover BB，所以 BB 能跟他們打的有效籌碼一樣。',
        'BB 推以後，底池裡有他放進去的 15bb、我們已經開的 2bb、小盲留下的 0.5bb，還有總共 1bb 的 ante。你再跟 13bb，最後底池是 31.5bb。先只算籌碼，13 除以 31.5，需要 41.27% 勝率。',
        '把 ATo 從牌堆扣掉，再用每手牌實際推的組數加權。三個位置估出來的勝率都高於這條線。UTG+1 和 HJ 四捨五入到小數點後兩位，甚至剛好都是 42.13%。如果只把這兩套策略換算成籌碼，兩邊跟注都比棄牌高約 0.27bb。'
      ],chart:chart('剩 152 人，ATo 對 BB 推 15bb 的攤牌勝率',()=>
        last.map((t,i)=>[seats[i],against(t.blind,'ATo','R15')]),
        '這是單挑估算，平分底池按一半計算，未模擬已棄牌玩家的底牌。接下來還要看輸掉這一手的代價。')},
      {title:'勝率一樣，對手推的牌也一樣嗎？',paragraphs:[
        '假設手上是 A♠️T❤️。大盲要拿到一樣的 ATo，剩三張 A、三張 T，兩兩配有九組。其中 A🔷T🔷 和 A☘️T☘️ 是同花，要扣掉，所以 ATo 還有七組。',
        '對 UTG+1，BB 把這七組都推掉了，另外還推約 4.65 組 KQo。換成 HJ 開池，這兩手都沒有直接推。這時 BB 的小對子卻多了很多，22 到 44 從約七組變成十六組。',
        '兩邊的 ATo 都有機會打贏小對子，碰到另一手 ATo 卻常常把底池分回來。即使平均分到的籌碼差不多，對手是哪一段範圍、自己贏輸各幾次、平分幾次，都還可能不同。'
      ],chart:chart('扣掉手上的 ATo，BB 還有幾組直接推？',()=>last.flatMap((t,i)=>[
        [seats[i]+' · ATo、KQo',count(jamAt(t),['ATo','KQo'])],
        [seats[i]+' · 22 到 44',count(jamAt(t),['22','33','44'])]
      ]),'只挑兩群差異大的牌比較。加起來還是整段全下範圍的一部分。','jam',' 組')},
      {title:'輸完剩 35bb，跟輸完剩 10bb，差在哪裡？',paragraphs:[
        '這次先不看牌。UTG+1 跟注全下後輸掉還有 35bb，LJ 還有 20bb，HJ 只剩 10bb。HJ 本來 cover BTN 和兩個盲位，一旦輸給大盲，就會跟小盲並列全桌最短。',
        '泡泡係數（BF）衡量單挑打光時，輸掉的獎金價值相對於贏到的獎金價值有多大。UTG+1 對 BB 大約是 1.06，HJ 對 BB 卻到 1.15。換到 HJ，要靠更多贏下來的機會，才能補回一次輸掉的損失。',
        '用一個兩邊押一樣多、沒有死錢、也不平分底池的例子想。輸一次損失 1.15，贏一次賺 1，打平要贏 1.15 除以 2.15，約 53.5%。比 50% 多出的部分就是風險溢價。這手牌已經開池，底池裡還有盲注和 ante，所以不能直接拿 53.5% 當作現在跟注全下的門檻。'
      ],chart:chart('三個開池位置各自對 BB 的風險溢價',()=>
        seats.map((seat,i)=>[seat,premium('far',i+1,7)]),
        '三家輸了都還能繼續打。即使沒有人會被 BB 淘汰，風險溢價最高的 HJ 和最低的 UTG+1 也相差超過 2 個百分點。',null,' 個百分點')},
      {title:'對照 EV，哪一個差距值得記？',paragraphs:[
        'UTG+1 拿 ATo 跟了 81.65%，LJ 只跟 19.52%。去看獎金解的 EV，UTG+1 跟注的 EV 比棄牌低 0.00009，LJ 卻多 0.00005。跟注率相差超過 60 個百分點，兩個位置跟注和棄牌的 EV 都非常接近。',
        '微小的 EV 差距和頻率的排序不一定一致，可能受取整與收斂誤差影響。換到 HJ，跟注的 EV 比棄牌低了 0.24975，ATo 十二組都放掉。這裡把 HJ 和前兩個位置分開，實戰上更有用。',
        '要找 HJ 能站住的邊界，可以把 T 換成 J。AJo 的攤牌勝率約 45.12%，跟注的 EV 比棄牌高 0.0661，十二組每次都跟注。BB 這裡根本沒推 AT。踢腳大一級的好處之一，是對方全部直接推的九組 AJo，現在只剩七組，而且從壓住自己變成拿到相同牌型。'
      ],chart:chart('面對 BB 推 15bb，三個位置的 ATo 跟注全下率',()=>
        last.map((t,i)=>[seats[i],rate(t.shove,'C','ATo')]),
        '前兩家跟注和棄牌的 EV 都很接近。第三家棄牌的理由明確得多。','call')},
      {title:'把比賽往回推八個人，KTo 去哪了？',paragraphs:[
        '剩 160 人，BB 對 HJ 有 14.03% 全下。剩 152 人只推 10.52%。多出來的那批牌，哪些是 ATo 很希望看到的？',
        '一個很明顯的例子是 KTo。手上有 T，對手拿得到的 KTo 剩九組。剩 160 人，九組乘上 87.14%，約有 7.84 組會推。剩 152 人，九組乘上 0.07%，只剩 0.0063 組。',
        '先在剩 160 人的範圍裡只拿掉 KTo，其他手牌照舊。ATo 的勝率從 46.87% 降到 45.46%。還沒降到 42.13%，因為接下來消失的還有約五組 KQo，加上 A2 到 A9 的同花牌也少了約六組。'
      ],chart:chart('HJ 的 ATo 對 BB 全下，拿掉 KTo 差多少？',()=>[
        ['160 人',against(sixteen.blind,'ATo','R15')],
        ['160 人 · 扣 KTo',equityWithout(jamAt(sixteen),['KTo'])],
        ['152 人',against(bubble.blind,'ATo','R15')]
      ],'中間只改一手牌，沒有重新求解。即使知道哪一手影響很大，也要回來檢查剩下的範圍。')},
      {title:'如果大盲只加到 5bb，這手 ATo 呢？',paragraphs:[
        '同樣剩 152 人，HJ 現在只要再補 3bb，平跟後底池有 11.5bb，BB 還剩 10bb。ATo 幾乎都跟，跟注率有 98.05%。',
        '看看 5bb 的範圍。扣掉手牌後，BB 拿 A2 到 A9 的比例接近六成，AJ 到 AK 卻不到一成。換成推 15bb，弱 A 只剩約 8%，強 A 卻接近三成。ATo 能壓制的那一段，兩個尺寸差非常多。',
        '所以只記得「無法跟注 BB 的全下」，下次對手小加也把 ATo 棄牌，就會少打一個有位置、而且對手經常拿著更差踢腳的底池。'
      ],chart:chart('從 HJ 的 ATo 看出去，兩個尺寸裡各有多少弱 A、強 A？',()=>
        ['R5','R15'].flatMap((code,i)=>{
          const g=opponentGroup(bubble.blind,'ATo',code);
          return [[(i?'推 15bb':'加到 5bb')+' · A2 到 A9',shareOf(g,weakA)],
            [(i?'推 15bb':'加到 5bb')+' · AJ 到 AK',shareOf(g,strongA)]];
        }),'每一個尺寸用自己的整段範圍當分母。同花、不同花都算，AA 和 AT 都沒放進這兩組。',['raise','raise','jam','jam'])},
    ],
    rule:'面對同樣的全下價格，先確認對手推的範圍和自己輸掉之後的籌碼。碰到幾乎無差別的牌，再看對手平常是多推哪幾手。',
    transfer:'回到剩 160 人。假設一個對手很少拿 KTo 推，卻說自己多推了等量的 AQo，總量一樣。這個假設成立嗎？',
    resolution:'這裡 AQo 原本就全部直接推，沒有多出來的第十三組。要分析他如何維持相同全下率，得先找原本會平跟、小加或棄牌的組合，再判斷這些牌對 ATo 好不好打。'
  },
];
