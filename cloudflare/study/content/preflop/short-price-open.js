import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {lesson} from './short-price-evidence.js';

const names=['UTG','UTG+1','LJ','HJ'];
const buttons=names.map(p=>'d14-'+p+'-BTN-2');
const opens=['c14-UTG+1','c14-HJ'],seat=['UTG+1','HJ'];
const back=['br-d14-UTG+1-BTN-2-RAI-F-F','br-d14-HJ-BTN-2-RAI-F-F'];
const lower=['d12-UTG+1-BTN-2','d12-HJ-BTN-2'];
const four=action=>buttons.map((id,i)=>[names[i],gap(id,'A9s',action,'F')]);

export const aceNine=lesson('ace-nine','Ad9d',[buttons[3],...buttons,...opens,...back,...lower],
  ['14bb','BTN','UTG+1','HJ','A8s','ATo'],{
  title:'四家都開到 2bb，BTN 的 A9s 怎麼只對 HJ 全下？',
  intro:'每人 14bb，HJ 開到 2bb，CO 棄牌。你在 BTN 拿 A🔷9🔷，後面還有兩盲。這裡平跟比棄牌多賺約半個大盲。你卻每次全下。',
  question:'把開池者依序換成 UTG、UTG+1、LJ，其他人棄到你。平跟變得沒那麼賺，是否反而更需要全下？',
  feedback:'三個位置都改成平跟。哪個動作被選上，同時取決於跟注和全下能賺多少。先在同一桌把兩個動作比完，再換開池的人。',
  focusByNode:{[opens[0]]:'ATo',[opens[1]]:'A8o',[back[0]]:'ATo',[back[1]]:'A8o'},
  sections:[
    step('只看平跟，哪一桌最想跟？',[
      '每一桌你都在 BTN，放進 2bb 之後有 12bb 後手。UTG 開池，平跟多 0.101bb。換成 UTG+1 多 0.163bb，LJ 多 0.257bb，HJ 多 0.499bb。',
      '單看這些數字，四桌都能跟，對 HJ 還是最賺的一次。你在 BTN 的位置優勢沒有變，變的是前面願意用 2bb 開池的牌、誰已經棄牌，以及兩盲怎麼回應。',
    ],'14bb，四個位置各自開到 2bb，BTN 拿 A9s 平跟相對棄牌的 EV',()=>four('C'),
    '每一列只出現一位開池者。兩盲仍有機會跟進來或再加注。'),
    step('現在把 14bb 推出去',[
      '這四桌全下也都比棄牌好。但對 UTG 推只多 0.024bb，平跟好過推 0.077bb。對 UTG+1，選錯動作的差距更大，平跟比推多 0.14bb。',
      '對 LJ，推只比棄牌多 0.199bb，還追不上平跟。換成 HJ，推比棄牌多 0.587bb，第一次超過平跟，多 0.088bb。平跟最賺的那一桌，反而是唯一沒有選平跟的地方。',
    ],'同一手 A9s，BTN 全下相對棄牌的 EV',()=>four('RAI'),
    '不要拿 HJ 桌的全下和 UTG 桌的平跟比較。只拿每一列和上一張圖同一位開池者比較。'),
    step('把最想平跟和最想全下的兩桌放在一起',[
      'UTG+1 開 2bb 約 11.96%，HJ 約 12.66%，相差不到 1%。可是看到 2bb 後，兩人的 ATo 和 A8o 幾乎互換了位置。',
      'UTG+1 拿 ATo 每次開到 2bb，A8o 每次棄牌。HJ 拿 ATo 已經直接全下，不在這次的 2bb 裡。反而拿 A8o 每次開到 2bb。扣掉你的 A🔷，前者還有九組 ATo 贏你踢腳，後者則有九組 A8o 輸給你。',
      '另一手值得留意的是 KTo。你沒擋住它，UTG+1 約有 1.5 組開到 2bb，HJ 有十二組。若你推，這些有機會配到比 9 大的一對的牌會怎麼選？',
    ],'只扣 A9s，UTG+1 和 HJ 開到 2bb 的三種牌各剩多少組？',()=>['ATo','A8o','KTo'].flatMap(h=>
      opens.map((id,i)=>[seat[i]+' '+h,+(versus(id,'A9s','R2').kept.find(k=>k.name===h)?.w??0).toFixed(3)])),
    '只計開到 2bb 的組合。HJ 的 ATo 是用另一個尺寸開池。',' 組','raise'),
    step('推完，兩盲都棄牌。誰還跟得到底？',[
      '兩家拿 KTo 都棄。你對 KTo 估計占 60.24% 權益，讓它棄牌就不必讓它再爭另外約四成底池。HJ 的 A8o 也全棄，這次你打掉的是踢腳比你更弱的 A。推牌會失去和它一起中頂對的機會。',
      '換 UTG+1 的 ATo，約 44.5% 跟。你有 A🔷，剩下的九組裡約 4.005 組會跟。對這一手，你的單挑權益約 32.08%。這種壓制你的對局，HJ 看到你推時根本拿不到。',
      '只扣 A9s 並按實際決策加權，估計開池者從 UTG+1 換到 HJ，棄牌比例從 50.51% 到 55.87%。兩盲先棄牌才有這個選擇，不代表 BTN 一推就有這麼高的機會拿下底池。',
    ],'兩盲都棄後，扣掉 BTN 的 A9s，開池者估計多常棄牌？',()=>back.map((id,i)=>
      [seat[i],percent(versus(id,'A9s','F').share)]),
    '只比較行動回到開池者時的跟棄。沒有把兩盲全棄的機率乘進來。','%','fold'),
    step('剩下會跟的牌，哪一家比較好打？',[
      '對 UTG+1 的跟注範圍，A9s 估計分到約 33.97%。對 HJ 的跟注範圍，約有 36.25%。這桌的好處有兩個，開池者更常棄牌，而且留下來的牌也比較好打。',
      '你對 HJ 棄掉的牌估計有 63.01% 權益，對留下的牌卻只有 36.25%。拿整段開池範圍去估被跟注時的結果，會把剛才已經棄掉的 A8o、KTo 都算回來。',
    ],'固定 A9s，開池者面對全下棄或跟，各部分單挑權益',()=>back.flatMap((id,i)=>[
      [seat[i]+' 棄的牌',percent(versus(id,'A9s','F').eq)],[seat[i]+' 跟的牌',percent(versus(id,'A9s','C').eq)]]),
    '數字從 A9s 的角度看。和棄牌部分的對局是假設它們也能看完公共牌，平手各算一半。','%'),
    step('改成 12bb，還是同一個分界嗎？',[
      '12bb 兩桌也都開到 2bb，BTN 拿 A9s 對 UTG+1 平跟比推多 0.067bb，對 HJ 推比跟多 0.086bb。原來這兩個座位的分界還在。',
      '把 9 換成 8，對 HJ 在 12bb 和 14bb 都更想平跟，但分別只多 0.004、0.012bb。這些小差距比剛才 A9s 的決定輕得多，沒必要把同一套動作硬套到所有同花 A。',
    ],'12bb 和 14bb，BTN 拿 A9s 直接推比平跟多賺多少？',()=>[lower,[buttons[1],buttons[3]]].flatMap((ids,i)=>
      ids.map((id,j)=>[(i?'14bb ':'12bb ')+seat[j],gap(id,'A9s','RAI','C')])),
    '這次直接比較推和跟。正值偏向全下，負值偏向平跟。'),
  ],
  transfer:'14bb 回到 LJ 開 2bb，將 A🔷9🔷 升成 A🔷T🔷。還要保留原本的平跟嗎？',
  resolution:'ATs 改成全下。跟比棄多 0.904bb，推多 0.95bb，相差 0.046bb。A9s 在同一桌則是平跟比推多 0.058bb。',
  rule:'開池頻率相近，先查壓制自己和被自己壓制的兩手牌選了哪個尺寸。再到全下後的跟棄決策，確認哪些牌真會繼續。',
});
