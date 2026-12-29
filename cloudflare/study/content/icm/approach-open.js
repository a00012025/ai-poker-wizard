import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {classes,handFrequency} from '../../hand-classes.js';
import {actionOverlap} from '../../action-overlap.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure-pair.js';
import {parts} from '../../opening-strategy.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';

const stages=['f7979','i25','t10237','t11594','i15'];
const steps=['chip','250','180','160','152'];
const labels=['Chip EV','25%','18%','16%','15.2%'];
const levels=[7979,9648,10237,11594,11564];
const ids=seat=>stages.map(p=>p+'-'+seat);
const bigBlind=seat=>['ap-7979-'+seat+'-BB-R'+(seat==='SB'?3:2),...stages.slice(1).map(p=>p+'-BB-'+seat)];
const utgBB=bigBlind('UTG'),hjBB=bigBlind('HJ'),btnBB=bigBlind('BTN'),sbBB=bigBlind('SB');
const utgBTN=levels.map(t=>'od-'+t+'-UTG-BTN');
// First response with all intervening players folded, not a combined table frequency.
const utgReplies=[7979,9648,10237].map((t,i)=>[
  ...['UTG+1','LJ','HJ','CO','BTN'].map(s=>'od-'+t+'-UTG-'+s),
  (i===2?'od':'cold')+'-'+t+'-UTG-SB',utgBB[i],
]);
const plusLJ=levels.map(t=>'od-'+t+'-UTG+1-LJ');
const coBTN=['cold-7979-CO-BTN','od-9648-CO-BTN'];
const versusButtonJam=['cold-11564-BTN-catch','ap-11564-BTN-BB-R2-R10-R30'];
const btnSB=levels.map(t=>(t===10237?'od':'cold')+'-'+t+'-BTN-SB');
const limped=['ap-7979-SB-BB-C',...stages.slice(1).map(p=>p+'-BB-limp')];
const early=['f7979-UTG','t10261-UTG','t10200-UTG','i25-UTG'];
const middle=['UTG','UTG+1','LJ','HJ'],late=['HJ','CO','BTN'];
const round=x=>+x.toFixed(2);

function chapter(seats,seat,index,hand,evidence,copy){
  const lines=Object.fromEntries(seats.map(s=>[s,ids(s)]));
  const nodeIds=[...new Set([lines[seat][index],...Object.values(lines).flat(),...evidence])];
  return {...copy,focus:hand,nodeIds,stageRange:{labels,lines},
    approachStudy:['approach','equal',seat,steps[index],hand,seat==='SB'?'call':'raise','chip'].join('/'),
    tags:[...new Set(['ICM','翻前','開池','RFI','30bb','對稱碼量','泡沫',...seats,'BB',...copy.tags])]};
}

const open=(id,hand)=>parts(nodes[id],hand).open;
const handRows=(keys,hands)=>hands.map(hand=>[hand,keys.map(id=>open(id,hand))]);
const openingRows=seats=>seats.map(seat=>[seat,ids(seat).map(id=>open(id))]);
const byStage=(label,read,note)=>comparison(label,['',...labels],read,note);
const bySeat=(label,seats,index,hands,note)=>comparison(label,['手牌',...seats],
  ()=>handRows(seats.map(s=>ids(s)[index]),hands),note);
const call=a=>a.code==='C';
const raise=a=>a.code.startsWith('R');
const jam=a=>a.jam;
const fold=a=>a.code==='F';
const threeBet=a=>raise(a)&&!jam(a);

function rates(keys,include,hand){
  return keys.map(id=>{
    const n=nodes[id],freq=hand&&handFrequency(hand,n.hands[hand]);
    return n.actions.reduce((s,a,j)=>s+(include(a)?(freq?freq[j]:a.freq):0),0);
  });
}

function aceShare(id){
  const n=nodes[id];
  let aces=0,total=0;
  for(const h of classes){
    const row=n.hands[h],freq=handFrequency(h,row);
    const w=row.reach*n.actions.reduce((s,a,j)=>s+(raise(a)?freq[j]:0),0);
    if(h[0]==='A')aces+=w;
    total+=w;
  }
  return aces/total;
}

function raisesLeft(id,hand){
  return round(opposition(nodes[id],hand).filter(raise).reduce((sum,g)=>sum+g.weight,0));
}

function swaps(before,after){
  const {added,lost}=actionOverlap(nodes[before],nodes[after],'raise');
  return [['少開',round(lost)],['多開',round(added)]];
}

const utg=chapter(['UTG'],'UTG',1,'98s',[...early,...utgBB,...utgBTN,...utgReplies.flat()],{
  id:'approach-open-ace',title:'從 Chip EV 到泡沫期，UTG 的開池範圍怎麼調整？',
  tags:['同花連張','小對子','98s','A9o','QJo','阻擋效應','BTN'],
  intro:'8 人桌，全桌 30bb。UTG 拿到 98s，打 Chip EV 會每次都開池。換成千人賽剩 250 人，這手牌卻每次都棄牌。再看 A9o，原本一次都不開，剩 180 人反而會開六成。越接近泡沫，UTG 到底該開得更緊，還是更寬？',
  question:'先把 UTG 的開池尺寸固定在 2bb',
  feedback:'這場比賽有 1,000 人，圖裡的 25%、18%、16% 和 15.2% 分別是剩 250、180、160 和 152 人。UTG 的開池頻率從 Chip EV 的 18.6% 降到剩 250 人時的 16.7%，接近泡沫又慢慢回到 17.6%。如果只是從原本的範圍刪掉幾手牌，A9o 永遠不會出現。先看範圍圖右上方少了哪些同花牌，再看最上面一排的 Axs 和最左邊一欄的 Axo。',
  sections:[
    {title:'開池少了約 26 組，實際上換掉了哪些牌？',explains:['core-bubble-early'],paragraphs:[
      '先把五個階段幾乎每次都開的牌圈起來。口袋對從 77 開始，同花牌有 A3s+、K8s+、QTs+ 和 JTs，不同花有 ATo+、KJo 和 KQo。光是這些牌就有 196 組。剩 25% 時，UTG 總共也只開約 221 組。',
      '先看對角線。打 Chip EV 會開 55、66 和一半的 44。剩 25% 時，44 全棄，55 很少開，66 也只開一半左右。右上方的 T9s、98s、T8s 和 J9s 原本全開，現在只有 T9s 還會偶爾開。',
      '多出來的牌集中在 A 和 K。A2s 從大約四分之一變成全開，整排 Axs 都可以留。K7s 和 K5s 原本不開，現在分別開六成和四成左右。不同花則從 ATo 往下多開一部分 A9o，還不到 A8o。',
    ],chart:chart('UTG 從 Chip EV 到剩 25%，最小加注的組合數變化',()=>swaps('f7979-UTG','i25-UTG'),
      '把每手牌多開或少開的頻率乘上組合數，分開加總。少開約 37 組，同時多開約 12 組。只看淨變化會漏掉後面這批牌。',['fold','raise'],' 組',0)},
    {title:'同花連張為什麼這麼早就要少開？',paragraphs:[
      '如果等到剩 25% 才開始少開 98s，會不會太晚？把比賽往前推到剩 750 人和 500 人，開池尺寸一樣是 2bb。',
      '98s 開池後，如果只有 BB 跟注，最想看到他拿哪些牌？打 Chip EV，BB 拿 97o、96o、86o 幾乎都跟。兩家都中一對 9 或一對 8，98s 有機會向這些踢腳較弱的牌拿價值。剩 25% 時，這三手全部棄牌。',
      '其他人都棄牌，BB 也把 97o 棄掉，UTG 當然樂見。但如果 BB 跟注了呢？扣掉和 98s 衝突的組合，再看 BB 的整段平跟範圍，98s 的 equity 估計從 49.0% 降到 46.6%。能直接拿下底池的機會增加了，被跟注以後卻更難拿價值。接下來還要看，這手牌有多常能看到翻牌。',
    ],comparison:comparison('UTG 的同花連張和同花隔張，從哪個階段開始少開？',['手牌','Chip EV','75%','50%','25%'],
      ()=>handRows(early,['98s','T8s','76s','65s']),
      '剩一半人時，98s 已經不開了，65s 卻還開約 37%。不適合從點數最低的同花連張開始，依序往上棄。')},
    {title:'BB 更常棄牌，BTN 卻更常 3bet',paragraphs:[
      'UTG 開到 2bb，一路棄到 BB。BB 只要補 1bb，跟完的底池就有 5.5bb。從 Chip EV 到剩 25%，底池賠率沒變，BB 平跟卻從 64.5% 降到 41.4%。同樣是 1bb，輸掉時損失的獎金 EV 可能比贏到時增加的還多。原本靠一點賠率優勢就能跟的弱牌，現在更容易棄牌。',
      '再看 BTN。從 Chip EV 到剩 25%，BTN 平跟 UTG 的頻率從 13.5% 降到 5.7%，3bet 卻從 6.6% 增加到 7.9%。拿 KQo 來看，BTN 原本接近九成平跟，現在幾乎每次都加到 5.5bb。站在 UTG 的角度，拿 55 原本有機會用 2bb 看翻牌，現在光是跟注就得再放 3.5bb，翻後還沒有位置。',
      '同花連張和小對子都希望能便宜看翻牌。拿 55 還要多想一步。大部分翻牌都中不了 set，難得中一次，對手會不會願意拿一對把底池造大？如果對手也擔心出局，中了 set 能拿到的價值變少，小對子的隱含賠率就會變差。',
    ],comparison:byStage('UTG 最小加注，其他人棄牌到 BB 時的防守',()=>[
      ['棄牌',rates(utgBB,fold),'fold'],['平跟',rates(utgBB,call),'call'],
      ['3bet',rates(utgBB,threeBet)],['全下',rates(utgBB,jam),'jam']],
      '剩 25% 之後，BB 反而跟得越來越多。這裡把 3bet jam 獨立列出，BB 的棄牌率只算 UTG 開池後，UTG+1 到 SB 都棄牌的情況。')},
    {title:'對手越少 3bet，為什麼一張 A 反而更重要？',paragraphs:[
      '剩 25% 時，QJo 還比 A9o 常開。剩 18% 時，A9o 開六成，QJo 只開三成。這段期間，從 UTG+1 到 BB，前面都棄到他們時，七家的 3bet 頻率都下降了。但把每一家拿來 3bet 的牌單獨攤開，帶 A 的比例卻全部上升。',
      '打 Chip EV，七家各自的 3bet 範圍大約有一半帶 A。剩 25% 時是 56% 到 60%，剩 18% 時，每一家都超過三分之二。這時候拿一張 A，不管後面是哪一家想 3bet，都能擋到他不少組合。',
      '再來看 BB。拿 QJo，對方的 QQ 和 JJ 各從 6 組變成 3 組。打 Chip EV，BB 拿這兩手都會 3bet。剩 18% 時，兩手幾乎都改成平跟。QJo 仍然擋掉六組強牌，只是現在少遇到的主要是平跟。',
      '從 BB 的角度看，QQ 平跟只要再補 1bb，就能看翻牌，還能把 UTG 開池的弱牌都留下來。加到 7bb 雖然能向部分較弱的牌拿價值，卻也要承擔被 UTG 反推 30bb 的風險。',
      '換成 UTG 拿 A9o，AA 從 6 組剩 3 組，AK 從 16 組剩 12 組。剩 18% 時，BB 會拿 AKo 全下，也會拿一部分 A5s、A4s 全下。A9o 很難跟注全下，所以擋到這些牌特別有價值。',
    ],comparison:byStage('UTG 開池頻率，以及 BB 的 3bet 範圍有多少組合帶 A',()=>[
      ...handRows(ids('UTG'),['A9o','QJo']),['BB 含 A',utgBB.map(aceShare),'neutral']],
      '最後一列只看 BB 用來 3bet 的牌，包含全下。剩 18% 時，每 100 組 3bet 約有 72 組帶 A，AA 也算在內。')},
    {title:'越接近泡沫，A 的阻擋效應就一定越好嗎？',replyRange:{ids:utgBB,hand:'AKo',index:2,after:0},paragraphs:[
      'UTG 開到 2bb，其他人都棄牌。比較剩 18% 和剩 15.2% 這兩個階段，BB 都能加到 7bb 或直接全下，先看他拿 AKo 怎麼打。',
      'BB 拿 AKo，剩 18% 時有 72% 會全下，剩 15.2% 時卻有 83% 會平跟。UTG 拿 A9o 一樣擋掉三組 AKo，前者主要少遇到全下，後者主要少遇到平跟。',
      '再把 BB 會 3bet 的牌全部算進來。分別扣掉跟 A9o、QJo 衝突的組合，乘上各手牌的 3bet 頻率，剩 18% 時，拿 A9o 比拿 QJo 少遇到約 13 組 3bet。剩 15.2% 時，差距縮到約 9 組。',
      'A9o 的開池頻率也從六成回到五成。它還是會遇到反向隱含賠率的問題。翻牌兩家都中 A，對上 AK，A9o 可能還要多跟注一兩次。但 BB 也開始跟 A6o 和 A3o，這次就輪到 A9o 向較弱的 Ax 拿價值。要把 Axo 開到哪裡，除了看對手用哪些 Ax 3bet，還要看哪些 Ax 留在平跟範圍。',
    ],chart:chart('UTG 分別拿 A9o 和 QJo，BB 還有幾組牌會 3bet？',()=>[2,4].flatMap(i=>['A9o','QJo'].map(h=>
      ['剩 '+labels[i]+' · '+h,raisesLeft(utgBB[i],h)])),
      '含 3bet jam，只扣掉 UTG 的兩張底牌。沒有推估其他玩家棄掉哪些牌，也不能從這張圖直接算出 UTG 被全桌 3bet 的機率。','raise',' 組',2)},
    {title:'從剩 250 人打到剩 152 人，哪些牌先加回來？',paragraphs:[
      '回到整張範圍圖。從剩 25% 到剩 15.2%，UTG 略為放寬開池範圍，前後只差約 0.9%。這次多開的有 66、55、T9s、Q9s 和 J9s，少開的則有 QJo 和 KTo。',
      'BB 較少 3bet、更多平跟，UTG 有更多機會帶著位置看翻牌。這時可以先加回 T9s。再往下看一格就知道分界在哪裡，剩 16% 時 T9s 已經全開，98s 卻從剩 25% 到剩 15.2% 都不開。',
    ],comparison:byStage('UTG 開池範圍的下緣，哪些牌接近泡沫又開始開？',
      ()=>handRows(ids('UTG'),['66','55','T9s','98s','Q9s','J9s','KTo']),
      '剩 16% 時，66 和 T9s 幾乎全開，55 還在混合，44 則一直到剩 15.2% 都不開。')},
  ],
  transfer:'實戰先分清楚哪些牌真的不該開',
  resolution:'剩 18% 時，A9o 的開池頻率是 QJo 的兩倍。但在同一份解裡，最小加注相對於棄牌的 EV 分別是 +0.00001 和 −0.00020，兩手都接近打平。98s 卻是 −0.01317。這裡沿用 GTO Wizard 的獎金 EV 單位，微小差距可能來自收斂誤差。實戰先改掉每次都開 98s 的習慣，會比精準分配 A9o 和 QJo 的頻率重要。',
  rule:'全桌 30bb，剩 25% 時，UTG 可以先從三個地方調整。小對子少開 55、66，同花連張先拿掉 98s 這一帶，Axs 則整排保留。越接近泡沫，越要看對手用哪些 Ax 3bet。強弱 Ax 都拿來 3bet 時，A9o 的阻擋效應就更有價值。等 BB 開始少 3bet、多平跟，先加回 66、T9s，別急著把 98s 也加回來。',
});

const mid=chapter(middle,'LJ',1,'A8o',[...plusLJ,...hjBB,...bigBlind('LJ'),...ids('CO')],{
  id:'approach-open-connectors',title:'從 UTG 到 HJ，往後一個位置可以多開哪些牌？',
  tags:['Axo','A5o','A8o','Kxs','同花連張','87s','76s','小對子'],
  intro:'上一節把 UTG 的 A9o 放在開池範圍的下緣。千人賽剩 25%，大家都是 30bb。現在 UTG 棄牌，換成 UTG+1 拿 A9o，已經幾乎每次都開。再往後到 LJ，連 A8o 都開了九成多。其他牌也可以這樣一個位置多開一格嗎？',
  question:'先固定剩 25%，從不同花 A 開始',
  feedback:'8 人桌，從 UTG 到 HJ 都開到 2bb。固定剩 25%，找出 A8o，從 UTG+1 看到 LJ、HJ。UTG+1 只偶爾開，LJ 開九成多，到了 HJ 就全開。牌力一樣，每往後一個位置，身後就少了一家可能平跟或 3bet 的對手。',
  sections:[
    {title:'先記 A9o、A8o、A7o，再把 A5o 單獨拿出來',paragraphs:[
      '剩 25% 時，UTG+1 可以把 A9o 當成常規開池，LJ 往下加到 A8o，HJ 再加到 A7o。少了一家有位置的對手，開池後碰到更好 Ax 的機會也跟著降低。',
      'A6o 卻一路都不開，A5o 在 LJ 就已經開一半。兩手都擋到 AA 和 AK，差別可以從翻後來想。翻牌 8♠️4🔷3❤️，A5o 多了一個卡順，轉牌來 2 就有順子。A6o 踢腳好一點，卻沒有任何一張轉牌能讓它成順。',
      '如果只看能不能做順子，又會把 A4o 一起加進去。A4o 也能湊出 A 到 5 的順子，踢腳卻更小。在剛才的 843，A4o 雖然已經有一對 4，想成順還得轉牌和河牌剛好發出 2 和 5。剩 25% 的 HJ，開池相對棄牌的獎金 EV，A5o 略高、A6o 和 A4o 都略低。先記 A5o 這個例外就夠了。',
    ],comparison:bySeat('剩 25% 時，各位置拿到 Axo 的開池頻率',middle,1,['A9o','A8o','A7o','A6o','A5o','A4o'],
      '從左往右看，A9o、A8o、A7o 依序變成常開的牌。看到 A5o 可以開，別順手把 A6o 補進去。')},
    {title:'同樣拿 A9o，為什麼剩 25% 時在 UTG+1 就能常開？',replyRange:{ids:plusLJ,hand:'A4s',index:1,after:1},paragraphs:[
      'UTG+1 拿 A9o，從 Chip EV 到剩 25%，開池頻率從 33% 提高到 97%。同一個位置的 98s 從全開變成全棄。兩手都有一張 9，把另一張牌從 8 換成 A，會擋到哪些人的 3bet？',
      'LJ 拿 A4s，打 Chip EV 幾乎每次都棄牌，剩 25% 時卻幾乎每次都加到 5bb。LJ 用 A4s 擋掉一部分 UTG+1 的強 Ax，反過來看，UTG+1 拿 A9o，也擋掉一組 LJ 會拿來 3bet 的 A4s。',
      '把 LJ 的 169 種牌都算進去，UTG+1 拿 98s 時，LJ 約有 9.7% 會 3bet，換成 A9o 就只剩 8.2%。這裡只扣掉 UTG+1 的兩張底牌，算的是下一家 LJ 的反應，還沒考慮其他人的行動。',
    ],comparison:byStage('UTG+1 開到 2bb 後，LJ 怎麼防守？',()=>[
      ['平跟',rates(plusLJ,call),'call'],['3bet',rates(plusLJ,raise)],['含 A',plusLJ.map(aceShare),'neutral']],
      '3bet 包含全下。最後一列的分母是所有 3bet 組合。越接近泡沫，LJ 的 3bet 越集中在 Ax，但整體 3bet 頻率反而下降。')},
    {title:'其他牌型要分開記，口袋對和大牌的邊界不同',paragraphs:[
      '仍然固定剩 25%。UTG 已經會開幾乎所有 suited broadway。位置往後移，先看同花 K 的踢腳和 offsuit broadway。UTG+1 的 QJo、KTo 幾乎全開，到了 LJ，QTo、JTo 才各開一半，HJ 則兩手都全開。',
      '同花 K 有點不一樣。K5s 在 UTG 和 UTG+1 都只開一部分，到了 LJ 就幾乎全開。K4s 在 LJ 只開一成多，到了 HJ 才全開。K9o 雖然踢腳好得多，到了 HJ 也還只開四分之一。開池被跟注時，能用兩張同花底牌做出強聽牌，是 K5s 多出來的優勢。',
      '口袋對可以先記 55。Chip EV 在 UTG 就全開，剩 25% 要等到 LJ 才全開。再低一級的 44，到了 HJ 才開一半。至於 33，Chip EV 的 HJ 會全開，這四個 ICM 階段都棄牌。',
    ],comparison:bySeat('剩 25% 時，哪些牌已經可以穩定開池？',middle,1,['KTo','QTo','JTo','K5s','K4s','55','44'],
      'LJ 的 55 跟 K5s 都已經全開，JTo 卻還是混合。把同一個位置的幾手邊緣牌一起記，比逐排往下背更容易。')},
    {title:'LJ 兩次都開 23.4%，98s 卻從幾乎全棄變成幾乎全開',paragraphs:[
      '剛才固定剩 25%，現在把位置固定在 LJ。剩 250 人到剩 152 人，開池頻率從 23.38% 變成 23.42%。如果照原來的表打，哪些牌最容易開錯？',
      '逐手比較，LJ 少開約 11 組，又多開約 11 組。98s 和 T8s 接近全開，44 開一半左右。同時少開了 JTo、QTo 和 A5o。就算前面幾個位置很重視 A 的阻擋效應，弱 Axo 也有可能越接近泡沫越少開。',
      'LJ 拿 98s 開池，一路棄到 BB。從剩 25% 到 15.2%，BB 拿 97o 平跟從四成變成九成多，86o 從幾乎全棄變成每次都跟。光看這兩手，很容易以為 98s 被跟注以後的 equity 變好了很多。',
      '把 BB 平跟的牌全部算進去，扣掉和 98s 衝突的組合，98s 的 equity 估計只從 47.18% 變成 47.26%。更大的差別在於，同樣扣掉 98s，BB 會 3bet 的組合占比從 8.0% 降到 4.2%。LJ 更常能用原本的 2bb 看翻牌。BB 的 3bet 尺寸也從 7.5bb 改成 10bb，這一點在比較時也要考慮進去。',
    ],comparison:byStage('LJ 開池頻率幾乎一樣，換了哪些牌？',
      ()=>handRows(ids('LJ'),['98s','T8s','44','JTo','QTo','A5o']),
      '從 Chip EV 到剩 25% 是一種調整，從剩 25% 到泡沫期又是另一種。把第一欄和最後一欄直接相比，會錯過中間的變化。')},
    {title:'到了 HJ，87s 比 76s 更想遇到 BB 平跟',paragraphs:[
      '剩 18% 時，HJ 的 98s 幾乎全開，87s 卻全棄。剩 16% 時，87s 開到八成多，76s 只開三成多。這兩手都能做同花和順子，差距也可能出在更常發生的情況，也就是翻牌只中一對。',
      '這段期間，BB 面對 HJ 開池，拿 86o 從兩成平跟變成九成多平跟。HJ 拿 87s，兩家都中 8，7 踢腳領先。HJ 改拿 76s，兩家都中 6，就輪到對手的 8 踢腳領先。每組對戰各模擬 25 萬次，87s 對 86o 約有 65% 的 equity，76s 卻只有 35%。',
      '如果 BB 拿 98s，情況又反過來，這次 87s 中 8 會被壓制。把 BB 剩 16% 時整段平跟範圍都算進來，扣掉手牌衝突後，87s 和 76s 的攤牌 equity 估計是 44.8% 和 42.8%。差距只剩 2%，還沒算翻後怎麼打。BB 的 3bet 尺寸也從 8bb 換成 10bb，不能用一手 86o 解釋全部變化。',
    ],comparison:byStage('HJ 的同花連張，在哪個階段回到開池範圍？',
      ()=>handRows(ids('HJ'),['98s','87s','76s','65s']),
      '剩 15.2% 時，98s 和 87s 幾乎全開，76s 和 65s 都只開約三分之一。這裡的分界在 87s。')},
  ],
  transfer:'把同一手 98s 從 UTG 一路帶到 HJ',
  resolution:'剩 25% 時，98s 要等到 HJ 才常開。剩 15.2% 時，UTG 仍然不開，UTG+1 開三分之一，LJ 就幾乎全開。換成 87s，即使到了泡沫期，LJ 仍然全棄。下一篇再往後移，看看 CO 多開的同花連張，跟 BTN 多開的牌有什麼差別。',
  rule:'先固定獎金階段，再往後加牌。剩 25% 的 UTG+1、LJ、HJ 可以先記 A9o、A8o、A7o，另外留意 A5o。越接近泡沫，除了看 BB 多跟哪些弱牌，更要看他少了哪些原本會讓你棄牌的 3bet。這時 LJ 可以先加回 98s，HJ 再加回 87s。',
});

const nonBlinds=[...middle,'CO','BTN'];
function suitedChanges(){
  return nonBlinds.map(seat=>{
    const [chip,quarter]=ids(seat);
    const {rows}=actionOverlap(nodes[chip],nodes[quarter],'raise');
    let first=0,next=0;
    for(const {hand,before,after} of rows){
      if(!hand.endsWith('s')||hand[0]==='A'||hand[0]==='K')continue;
      first+=before;
      next+=after;
    }
    return [seat,[first,next,first-next].map(round)];
  });
}

function buttonGains(){
  const {rows}=actionOverlap(nodes['t11594-BTN'],nodes['i15-BTN'],'raise');
  return rows.map(({hand,after,before})=>[hand,round(after-before)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
}

const button=chapter(late,'CO',1,'A4o',[...coBTN,...btnSB,...btnBB,'t11594-BTN-BB3','i15-BTN-BB3','cold-11564-BTN-back',...versusButtonJam,...middle.slice(0,-1).flatMap(s=>ids(s).slice(0,2))],{
  id:'approach-open-button',title:'CO 和 BTN 怎麼擴大開池範圍？從兩盲的防守看泡沫期的調整',
  tags:['A4o','J9o','98o','22','偷盲','阻擋效應','SB','風險溢價'],
  intro:'千人賽，8 人桌，每家 30bb。剩 180 人時，BTN 開到 2bb，SB 棄牌，BB 大約四次會棄一次。剩 152 人時，BB 七、八次才棄一次。如果偷盲越來越難，為什麼 BTN 反而從開 43% 增加到 49%？',
  question:'先從 HJ 往後加牌，看看少了哪一個對手',
  feedback:'上一節講到 HJ 在剩 25% 時已經會開 A5o 和 98s。往後到 CO，A4o 和 87s 也幾乎全開。再換到 BTN，連 65s 都全開。先固定剩 25%，比較這三個位置右上方的同花連張，再看左下方的不同花牌。',
  sections:[
    {title:'CO 還要過 BTN，到了 BTN 就只剩兩盲',paragraphs:[
      '把四個 ICM 階段的 169 種手牌逐一比較，從 HJ 到 CO，再從 CO 到 BTN，沒有一手牌的最小加注頻率下降。這組解可以直接沿用前一個位置的開池範圍，再記多出來的牌。',
      '先看同花連張。剩 25% 的 CO，87s 全開，76s 開兩成，65s 連一成都不到。到了 BTN，三手都全開。CO 開池如果被 BTN 跟注，翻後得先行動。BTN 開池後只要有人跟注，翻後一定有位置。拿 65s 翻到中對或弱聽牌，對手過牌時可以 check back，免費看一張轉牌。',
      '再看口袋對。剩 25% 時，33 在 HJ 全棄，CO 偶爾開，BTN 全開。22 比 33 弱一級，到了 BTN 還是幾乎全棄。多了位置的優勢，也不見得就值得把整排小對子都加進去。',
    ],comparison:byStage('同樣開到 2bb，三個位置的開池頻率',()=>openingRows(late),
      '剩 18% 時，CO 比剩 25% 開得更寬，BTN 反而開得更緊。固定階段可以一路加牌，固定位置就要重新看後面的人怎麼打。')},
    {title:'CO 從 Chip EV 換到剩 25%，A4o 和 J9o 剛好相反',paragraphs:[
      'Chip EV 的 CO 幾乎每次都開 J9o，A4o 幾乎不開。剩 25% 時，J9o 剩兩成不到，A4o 卻開了將近 97%。兩手都有 12 組，光是這兩格，就能讓開池範圍換掉約十組牌。',
      '先看後面的 BTN。面對 CO 開到 2bb，BTN 平跟從 14.2% 降到 4.1%，3bet 卻從 10.8% 增加到 12.9%。BTN 自己拿到 A4o，原本每次都棄牌，現在有四分之三會加到 5.5bb。',
      '所以 CO 拿一張 A，除了擋到 AA、AK，也擋到 BTN 拿來 3bet 的弱 Ax。扣掉 CO 的兩張底牌，Chip EV 拿 A4o 比拿 J9o 少遇到約 5 組 BTN 的 3bet，剩 25% 時差距擴大到 15 組。這和前位開 A9o 的考量相同，差別在 CO 後面只剩一家有位置的對手。',
    ],chart:chart('CO 拿不同的底牌，BTN 還有幾組牌會 3bet？',()=>coBTN.flatMap((id,i)=>['A4o','J9o'].map(h=>
      [(i?'剩 25%':'Chip EV')+' · '+h,raisesLeft(id,h)])),
      '含 3bet jam。固定 BTN 的策略，分別扣除和 A4o、J9o 衝突的組合。這裡只算 BTN，兩盲還沒行動。','raise',' 組')},
    {title:'從 CO 移到 BTN，哪些牌適合拿來記開池下限？',paragraphs:[
      '在 CO，Q8o、J8o、T8o、98o 從 Chip EV 到泡沫期都不開。到了 BTN，98s、87s 和 76s 五個階段都全開。這時想找出範圍差在哪裡，可以直接去看 98o 這一帶。',
      '剩 18% 時 J8o 和 98o 幾乎都不開，到了剩 15.2%，J8o 全開，98o 開八成多，甚至比 Chip EV 還常開。不同花 K 則可以記 K6o，剩 25% 和 18% 都不開，剩 15.2% 卻開八成。',
      '這時也別忘了同花牌。54s 在剩 25% 時只開四分之一，剩 18% 已經開八成多。即使整體開池頻率還在下降，有些同花連張已經比之前更常開。',
    ],comparison:byStage('BTN 的開池範圍，哪些牌先加回來？',()=>handRows(ids('BTN'),['A2o','J8o','T8o','98o','54s','33','22']),
      'A2o 在剩 25% 就已經開八成多。和 CO 相比，BTN 的不同花 A 幾乎沒有再往下加的空間。')},
    {title:'BB 多跟的牌，原本會棄牌還是 3bet？',paragraphs:[
      '先分清楚 BB 多出來的防守是平跟還是 3bet。從剩 18% 到剩 16%，BB 都可以加到 8bb。他平跟從 59.6% 提高到 70.2%，3bet jam 卻從 3.7% 降到 0.8%。同一段期間，SB 直接全下的頻率也從 7.4% 降到 6.2%。',
      'BTN 拿 98o，遇到 BB 加到 8bb 會棄牌，已經投入的 2bb 就拿不回來。BB 平跟，BTN 還有機會在有位置的情況下贏到 5.5bb 的底池。原本會棄的牌改成跟注，BTN 少了一次直接拿下底池的機會。原本會 3bet 的牌改成平跟，卻讓 98o 多了一次看到翻牌的機會。',
      '剩 16% 到 15.2%，兩人打光時的風險溢價幾乎沒變，BB 卻又多跟了將近 8%。BB 的 3bet 尺寸也從 8bb 變成 10bb。只看全下需要多高的勝率，推不出 2bb 開池後雙方會怎麼打。',
    ],comparison:byStage('BTN 最小加注後，兩盲會怎麼打？',()=>[
      ['SB 全下',rates(btnSB,jam),'jam'],['BB 棄牌',rates(btnBB,fold),'fold'],
      ['BB 平跟',rates(btnBB,call),'call'],['BB 3bet',rates(btnBB,threeBet)],['BB 全下',rates(btnBB,jam),'jam'],
      ['風險溢價',[0,...levels.slice(1).map(id=>pair(tables.find(t=>t.id==='t'+id),5,7).rp)],'neutral']],
      'BB 的四列都以 SB 棄牌為前提，全下獨立列出。最後一列是兩家投入相同籌碼、不計死錢時，BTN 對 BB 打光比 Chip EV 額外需要的勝率。')},
    {title:'拿 98o 最想看到的是哪一種 9x？',replyRange:{ids:btnBB,hand:'96o',index:3,after:0},paragraphs:[
      'BTN 開到 2bb，SB 棄牌。BB 拿 96o，剩 16% 時還有四成會加到 8bb，剩 15.2% 時卻每次都平跟。',
      '原本 96o 加到 8bb，會直接打掉 BTN 的 98o。現在 96o 平跟，兩家都中 9，反而輪到 98o 向 96o 拿價值。',
      '換成 Q9o 就反過來了。兩家都中 9，98o 可能還要多跟注一兩次。這兩組對戰各模擬 25 萬次，98o 對 96o 有 67% 的 equity，對 Q9o 卻只有 28.94%。Q9o 原本就幾乎都平跟，所以這次增加的平跟主要來自其他牌。',
      '回到上一節看 LJ 的方法。扣掉 98o，對 BB 整段平跟範圍的 equity 估計只從 45.4% 升到 45.8%。差別更明顯的是，BB 平跟從七成增加到將近八成，BTN 更常有位置看翻牌。',
      '把 BTN 多開的牌換算成組合數。98o 從開 29% 增加到 86%，多了將近 7 組。22 從幾乎全棄變成開三分之二，頻率增加得更多，卻只多了 4 組。不同花牌只要多開一半，就等於多開一整手口袋對。',
    ],chart:chart('從剩 16% 到 15.2%，BTN 哪五手牌增加的組合最多？',buttonGains,
      'BTN 總共多開約 35 組，沒有一手牌減少開池。排在前五名的牌，四手是不同花牌。','raise',' 組',3)},
    {title:'如果 22 開池被 3bet，先看是哪一個盲位',paragraphs:[
      '剩 15.2%，BTN 開到 2bb。如果 SB 加到 6bb、BB 棄牌，22 每次都 4bet jam。換成 SB 棄牌、BB 加到 10bb，22 每次都棄牌。',
      '回想 UTG 拿 A9o 開池時，希望擋掉對手的 3bet。現在已經被 3bet，考慮的是 4bet jam。這一次最不希望擋到的，反而是對手拿來 3bet、遇到全下就會棄牌的組合。',
      'SB 的 A4o 和 A5o 幾乎每次都會加到 6bb，A2o 卻很少這樣打。BB 剛好相反，A2o 每次都加到 10bb，Q2o、52o、K2o 也會用一部分加注。這些牌遇到全下都會棄牌。拿著 22，光是 A2o 就從 12 組變成 6 組。',
      '把整段範圍算進去，22 幾乎沒擋到兩家會跟注全下的牌，卻擋掉 BB 約 16 組原本會棄牌的組合。兩家的 3bet 尺寸和範圍都不同，這是 22 面對 BB 時特別不利的一項因素。',
    ],chart:chart('BTN 拿 22，擋掉幾組會 3bet 再棄牌的組合？',()=>versusButtonJam.map((id,i)=>{
      const g=opposition(nodes[id],'22').find(fold);
      return [i?'BB 加到 10bb':'SB 加到 6bb',round(g.raw-g.weight)];
    }),'按各手牌的組合數重算，扣掉 22 後，BB 面對全下的棄牌率估計從 68.4% 降到 63.3%，SB 只從 72.4% 降到 72.2%。','fold',' 組',2)},
    {title:'從 UTG 到 BTN，剩 25% 時都少開了哪一類牌？',paragraphs:[
      '回頭看第一篇的 98s。剩 25% 時，UTG 連 98s 都不開，BTN 卻一路開到 65s。跟 Chip EV 相比，哪個位置少開的同花牌比較多？先把有 A 或 K 的牌放在一旁，只看 Q 高以下的同花牌。從 UTG 到 BTN，每個位置都少開了約 24 到 29 組，差不多是範圍圖上六、七格的份量。',
      '差別在原本開了多少。UTG 原本只開這類牌約 38 組，少了 25 組，等於拿掉三分之二。BTN 原本開了約 143 組，少了 26 組，連五分之一都不到。像 J3s、85s、64s，原本每次都開，現在每次都棄。',
      '剩 25% 時，從 UTG 到 CO 都多開了一些 Axo，BTN 卻沒有。因為 BTN 打 Chip EV 已經把每一手 Axo 都開了。調整時可以從自己原本會開的牌往回想，前中位還有空間多開哪些 Axo，後位又有哪些弱同花牌可以先拿掉。',
    ],comparison:comparison('不帶 A 或 K 的同花牌，開到 2bb 的組合數',['位置','Chip EV','剩 25%','少開'],suitedChanges,
      '每手同花牌有 4 組，開一半就算 2 組。「少開」是兩個階段的淨差。這個規律只比較全桌 30bb、開到 2bb 的解。',{unit:'組',columnColors:['raise','raise','fold']})},
  ],
  transfer:'BB 平跟變多，對 BTN 有什麼影響？',
  resolution:'剩 18% 時，BB 的 96o 約七成棄牌、三成 3bet。剩 15.2% 時，這兩部分都變成平跟。對 BTN 的 98o 來說，少了一些直接拿下底池的機會，也少了一些開池後被迫棄牌的損失。下一篇換到 SB，看看失去翻後位置時，還能怎麼調整。',
  rule:'剩 25% 先從 HJ 加到 CO，記 A4o、87s，再到 BTN 加上 76s、65s。剩 15.2% 時，BTN 又開到跟 Chip EV 一樣接近一半，卻多開了 98o 和 22。判斷能不能多開 J8o、98o，除了看兩盲多常棄牌，還要看有多少次能帶著位置看翻牌，對方又會拿哪些更弱的牌跟注。',
});

const sbOpen=ids('SB');
const sbFacingJam=['fu-10237-SB-R4.5-R30','fu-11594-SB-R4.5-R30'];
const small=chapter(['SB'],'SB',3,'A9o',[...sbBB,...limped,'ap-7979-SB-BB-RAI','c30-SB','fu-11594-SB-C-R2.5',
  ...sbFacingJam,'fu-11594-SB-R4.5-R9','bi15-C-R3','bi15-C-R3-R9','bi15-C-R3-R9-R30'],{
  furtherReading:[['approach-blind-queens','換到 BB 面對 4.5bb'],['approach-blind-return-tens','SB 先 limp 再全下']],
  id:'approach-open-small',title:'泡沫期的 SB，為什麼開池越來越少，入池的牌卻越來越多？',
  tags:['盲戰','limp','limp raise','A9o','A2o','AJs','92s','極化','3bet jam'],
  intro:'千人賽剩 180 人，8 人桌，每家 30bb。棄牌到 SB，他大約用 18% 的牌開到 4.5bb。剩 160 人時，同樣開到 4.5bb 的頻率只剩 8%。這時候拿到 A9o 或 22，還要不要玩？',
  question:'SB 多了 limp，先分開看入池和加注',
  feedback:'上一節 BTN 拿 22，棄牌或開池的差距很小。輪到 SB，已經放了半個大盲，再補 0.5bb 就有機會看翻牌。22 和 A9o 從 Chip EV 到泡沫期都會入池。接下來要比較的是，哪些牌值得多放籌碼，哪些牌用 limp 就夠了。',
  sections:[
    {title:'剩 16% 時，新增的牌幾乎都來自四手不同花牌',paragraphs:[
      '先看哪些牌不用棄。這五個階段，SB 拿到任何口袋對、Ax、Kx 或同花牌，幾乎都會入池。想知道 SB 到底多玩了哪些牌，直接看範圍圖左下方的弱不同花牌。',
      '剩 18% 到剩 16%，SB 棄牌從 14.6% 降到 10.8%，多玩約 51 組牌。光是 74o、84o、94o 和 T2o 就多出將近 48 組。這四手幾乎都改成 limp。遇到 BB 加到 2.5bb，四手全部棄牌。',
      'SB 拿 94o 再補 0.5bb，BB 過牌就能看翻牌，這時底池有 3bb。BB 加到 2.5bb 就棄牌，相較於直接棄牌，只多損失 0.5bb。這段期間，BB 過牌的頻率其實從 65.3% 降到 63.0%。即使 BB 稍微更常加注，SB 還是有六成多的機會只花 0.5bb 就看到翻牌。',
    ],comparison:byStage('SB 的第一個決定，先把 limp 和開池分開看',()=>[
      ['棄牌',rates(sbOpen,fold),'fold'],['limp',rates(sbOpen,call),'call'],['開池',sbOpen.map(id=>open(id))],['全下',rates(sbOpen,jam),'jam']],
      '開池尺寸依序是 3、3、4.5、4.5、3.5bb。剩 18% 和剩 16% 的開池尺寸相同，BB 面對 limp 的加注尺寸則從 3.5bb 變成 2.5bb。')},
    {title:'A9o 和小對子原本會 open jam，現在怎麼打？',paragraphs:[
      'Chip EV 這組解，SB 拿 A9o 有九成多會 open jam，22 和 33 也有七成以上會直接全下。舉例來說，BB 拿 T9s 對 22 其實還有約 54% 的 equity。SB 直接全下，BB 這手牌卻每次都棄牌。對 22 來說，能直接打掉這種有兩張高牌的對手，價值很高。',
      '但為了搶盲注和前注，一次拿 30bb 冒出局的風險，也有代價。考慮 ICM，剩 25% 時，22 和 33 大部分改成 limp。A9o 有 A 可以擋到 AA、AK，對不少較弱的 Ax 也有優勢，還有三分之二會開到 3bb。到了剩 16%，這三手都以 limp 為主。',
      '實戰不需要把 Chip EV 的全下頻率背起來。這裡 A9o 直接全下只比 limp 多賺約 0.003bb。換一組同樣 30bb、SB 能開到 3.5bb 的 Chip EV 解，A9o 的 open jam 就只剩 6%。先確認自己學的是哪一組開池尺寸。',
    ],comparison:byStage('同樣願意入池，這幾手牌有多常 limp？',()=>['A9o','22','33','AA','KK'].map(h=>[h,rates(sbOpen,call,h),'call']),
      '剩 16%，AA 約 97% 會 limp，KK 卻有 96% 開到 4.5bb。不能把 SB 的 limp 範圍當成只有中等牌力。')},
    {title:'SB 只開 8%，92s 怎麼還在裡面？',paragraphs:[
      '剩 16% 時，SB 拿 KK、AKs、AQs、AJs 都很常開到 4.5bb。往下找 QJs 和 98s，幾乎全部 limp。再往右找 92s 和 83s，這兩手反而幾乎每次都開池。KK 加注拿價值、92s 加注詐唬，中間的 QJs 和 98s 留在 limp 範圍。這裡的開池範圍就很極化。',
      '先看 BB 遇到 4.5bb 會棄掉的兩手牌，Q8o 和 97o。SB 拿 QJs，會希望 Q8o 留下來。兩家都中 Q，QJs 有機會向它拿價值。換成 92s，兩家都中 9，輸踢腳的卻是自己。這時候能在翻前直接打掉 97o，對 92s 就很有利。',
      '那 QJs 先 limp，遇到 BB 加注怎麼辦？剩 16% 時，BB 加到 2.5bb，QJs 每次都跟。跟注後底池只有 6bb，翻後還有機會向較弱的 Qx、Jx 拿價值。至於開到 4.5bb 的弱同花牌，遇到 BB 3bet 到 9bb，92s、83s、73s 和 62s 全部棄牌。',
    ],comparison:comparison('同樣開到 4.5bb，SB 的加注範圍怎麼變？',['手牌','剩 18%','剩 16%'],
      ()=>handRows(sbOpen.slice(2,4),['KK','AJs','QJs','98s','92s','83s','32s']),
      '兩個階段的 BB 面對 4.5bb，棄牌從 59.1% 降到 55.8%，平跟從 27.8% 升到 37.0%。SB 沒有位置，被跟注後還要先行動。')},
    {title:'AJs 面對全下，從每次都跟變成幾乎全棄',replyRange:{ids:sbBB.slice(2,4),hand:'A7o',index:0,after:1},paragraphs:[
      '固定 SB 開到 4.5bb。剩 18% 和剩 16%，BB 都能加到 9bb 或直接全下。兩次拿 AJs 跟注全下都要再放 25.5bb，為什麼決定差這麼多？',
      '先看 BB 拿 A7o。剩 18% 時，這手牌有 58% 會全下。剩 16% 時，A7o 還是每次都防守，卻變成六成平跟、四成加到 9bb。',
      '少了 A7o、KTo 這些牌，SB 拿 AJs 跟注全下就少了很多優勢對局。AJs 對這兩手分別有約 74% 和 65% 的 equity，對 BB 還會拿來全下的 AQo 卻只剩三成。',
      '扣掉手上的 AJs，對 BB 整段全下範圍的 equity 估計從 56.6% 降到 47.3%。底池有 35.5bb，要再跟 25.5bb。只算籌碼，需要 25.5 ÷ 61，也就是 41.8% 的 equity，兩次都能跟。但這手牌一輸就會出局。剩 16% 時離錢圈更近，出局的代價更高，對手全下的範圍又更強。即使 47.3% 還高於 41.8%，跟注的獎金 EV 已經低於棄牌。',
      '同樣剩 16%，BB 如果只加到 9bb，裡面還有 A2o、K5o 等牌。SB 拿 AJs 反而有 95% 會 4bet jam。自己全下可以讓對手棄牌，跟注全下就一定要攤牌。比較這兩個決定，先看對手在哪一步還保留了弱牌。',
    ],comparison:comparison('SB 開到 4.5bb 後，誰會打光？',['手牌','剩 18%','剩 16%'],()=>[
      ...['A7o','KTo','AQo'].map(h=>[h,rates(sbBB.slice(2,4),jam,h),'jam']),
      ['AJs',rates(sbFacingJam,call,'AJs'),'call']],
      '前三列是 BB 拿各手牌 3bet jam 的頻率。最後一列是 SB 拿 AJs 面對全下的跟注頻率。')},
    {title:'剩 152 人，先 limp 再加注的牌怎麼挑？',paragraphs:[
      'SB 有八成多的牌會 limp。如果 BB 加到 3bb，最強的 AA 和 KK 會再加到 9bb。再看 A2o，將近七成也會加到 9bb。換成 A2s，反而每次都跟注。',
      '兩手都有 A 的阻擋效應，也都有最小的踢腳。翻牌中 A，對手也有 A，光比踢腳最多只能打平。A2s 還能多靠同花聽牌繼續打，平跟比加到 9bb 多出約 0.051 的獎金 EV。換成 A2o，兩種打法只差 0.00037。',
      '再看 BB 遇到 9bb 會棄哪些牌。K9o、K8o、98o 全部棄牌，K9s 和 98s 卻幾乎全跟。98o 對 A2o 其實還有約 45% 的 equity，加到 9bb 能直接打掉這類牌。BB 如果再全下，A2o 便棄牌，AA、KK 則都跟注。',
    ],comparison:comparison('SB limp，BB 加到 3bb，輪到 SB',['手牌','棄牌','跟注','加到 9bb','全下'],
      ()=>['AA','QQ','A9o','A2s','A2o','87s','94o'].map(h=>[h,handFrequency(h,nodes['bi15-C-R3'].hands[h])]),
      '同樣先 limp，94o 遇到加注就棄牌，87s 跟注，AA 再加注。記住這三種後續打法，才知道 limp 範圍要保留哪些牌。',{columnColors:['fold','call','raise','jam']})},
  ],
  transfer:'從 UTG 一路打到 SB，回頭看同一手 A9o',
  resolution:'剩 25% 時，UTG 拿 A9o 只開約四分之一，UTG+1 幾乎全開。到了 BTN，早已不需要考慮棄牌。換成 SB，後面只剩一個人，A9o 卻又有三分之一先 limp。少了一個對手，也失去了翻後的位置，還多了只補半個大盲的選擇。',
  rule:'盲戰先記入池的下限，再分配加注。剩 152 人時，SB 幾乎所有同花牌都能玩。弱不同花牌看 92o、93o、94o，依序是棄牌、一半 limp、幾乎都 limp。面對 BB 加注，留強牌保護 limp 範圍，用好打的同花牌跟注，再從平跟價值較低的牌挑一部分加注詐唬。',
});

export const approachOpen=[utg,mid,button,small];
