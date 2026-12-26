import nodes from '../../data.js';
import {showdownRates} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {equity,gain,pct,round} from '../turn/seated-evidence.js';
import {against,left} from './ring-four-spot.js';
import {chips,mass,share} from './ring-four-table.js';

// Each comparison starts at one observed board. The same ranks in a
// neighbouring preflop line do not imply coverage of a board family.
function spot(slug,id,hero,refs,{tags,...text}){
  return dealLesson(id,hero,refs,{
    id:'same-board-'+slug,holding:hero,tags:['Chip EV','翻牌',nodes[id].depth+'bb',...tags],...text,
  });
}

const ljKing='srp35-lj-bb-Kh7d3c';
const threes=['Ks3s','Kd3d'];
const byThree=(label,read)=>threes.map((h,i)=>[(i?'方塊':'黑桃')+' '+label,read(h)]);
export const missingSeven=spot('missing-seven',ljKing,threes[0],['c35-BB-LJ','c35-LJ'],{
  title:'K73 上拿兩對，多擋一組 K7，怎麼反而弱一點？',
  tags:['SRP','LJ','BB','K3s','K7s','阻擋','兩對','後門花'],
  focusByNode:{'c35-LJ':'K7s'},
  intro:'8 人桌 35bb，LJ 開到 2.2bb，其他人棄牌。你在大盲拿 K♠️3♠️ 跟注。翻牌 K❤️7🔷3☘️，底池 5.9bb，後手 32.8bb。你中了兩對，先看一手已經領先你的牌。LJ 可以拿 K☘️7☘️，卻不可能拿 K♠️7♠️。',
  question:'把手上的牌換成 K🔷3🔷，黑桃 K7 又回到對手手裡。假如兩家都不再下注，你想拿哪手 K3？',
  feedback:'方塊 K3 略好。桌上有 7🔷，再來兩張方塊就能成花。對手多出一組頂兩對確實不利，卻還不足以抵銷這條追牌的路。',
  transfer:'你拿 K♠️3♠️，對方是 K☘️7☘️。轉牌 K🔷，兩家都有葫蘆。河牌 3🔷 能不能反超？換成 7♠️ 呢？',
  resolution:'河牌是 3，你的三張 K 配一對 3，還是輸給對方三張 K 配一對 7。河牌是 7，桌上就有一對 7，兩家都用三張 K 配一對 7，平分底池。',
  rule:'拿兩對比較花色，先數換牌後對手多了哪幾組，再固定他原本就能拿的牌，找出轉河多了哪些贏法。兩件事可能指向不同的選擇。',
  sections:[
    {title:'只要換掉黑桃 K，LJ 的頂兩對就多一倍',paragraphs:[
      'LJ 會拿四種 K7s 開池，K7o 都棄牌。翻牌已經用了 K❤️ 和 7🔷，整副牌只剩黑桃、梅花兩種同花 K7 能發給他。',
      '你拿黑桃 K3，對手只剩梅花 K7。你拿方塊 K3，手上的 K🔷 原本就配不到 7🔷，兩種 K7 都留給了他。',
      '這兩手 K3 也都擋掉兩組 KK，讓三組暗三條只剩一組。至於 77，兩手都擋不到。只看這幾種已經贏你的牌，拿黑桃看起來占了便宜。'
    ],chart:mass('扣掉你的 K3，LJ 剩幾組頂兩對和暗三條 7？',()=>['K7s','77'].flatMap(k=>
      byThree('對 '+k,h=>left(ljKing,h,r=>r.key===k))),
      '每列都從 LJ 開池的範圍開始，依序扣掉三張公共牌和大盲的兩張底牌。')},
    {title:'先固定他拿梅花 K7，轉牌發方塊 A',paragraphs:[
      '你拿 K♠️3♠️，桌上是 K❤️7🔷3☘️A🔷。只剩兩張 3 能讓你贏。來 K 反而麻煩，兩家都有三條 K，他配的是一對 7，你只能配一對 3。',
      '還有三張 A 值得一提。河牌來 A，兩家最好的五張都是兩張 A、兩張 K 和一張 7。雖然牌局裡只有對方拿到 7，你也能用桌上的 7 平分。',
      '換成 K🔷3🔷。除了兩張 3 和三張 A，沒露面的九張方塊全都能讓你獨贏。試著把河牌改成 Q🔷，再看一次兩手牌。'
    ],chart:chart('對手拿 K☘️7☘️，轉牌 A🔷 前後的攤牌權益',()=>['','Ad'].flatMap(t=>
      byThree(t?'轉牌':'翻牌',h=>share(nodes[ljKing].board+t,h,'Kc7c'))),
      '轉牌後的 44 張河牌，黑桃 K3 獨贏 2 張，方塊 K3 獨贏 11 張，兩手都平分 3 張。'),
      riverStudy:{board:'Kh7d3cAd',seats:['BB','LJ'],hands:[threes,['Kc7c']],initial:'Qd'}},
    {title:'退回翻牌，方塊 K3 多了 45 種贏法',paragraphs:[
      '仍然讓對手拿 K☘️7☘️。七張牌已知，剩下 45 張任挑兩張，共 990 種。先算黑桃 K3。要發出一張 3，另一張不能是 K 或 7。除了兩張 3、最後一張 K 和兩張 7，還有 40 張能搭配。',
      '兩張 3 各配 40 張，再加兩張 3 一起出來的四條，合計 81 種獨贏。平分也要算。轉河一張 K 一張 7 有兩種。再從 A、Q、J、T、9、8 任選一個點數連發兩張，各有六種。合計 38 種平分。',
      '換成方塊 K3，原來的贏法和平分都還在。剩下十張方塊任挑兩張，另有 45 種同花。這些牌裡沒有 K、7 或 3，也不會是同一點數，剛好都是原先會輸的發法。'
    ],chart:chart('只對梅花 K7，990 種轉河裡平均分到幾個底池？',()=>
      byThree('K3',h=>round(990*showdownRates(nodes[ljKing].board,h,['Kc7c'])[0])),
      '把平分的 38 次算成 19 個底池。方塊 K3 多拿的 45 個底池，除以 990 約是 4.55 個百分點。',null,' 個')},
    {title:'多給他一組 K7，差距還剩多少？',paragraphs:[
      '回到 LJ 所有開池的牌。先做個練習，把他兩種 K7s 都拿掉。這時黑桃 K3 有 88.40% 權益，方塊 K3 有 89.01%。兩手只差約 0.61 個百分點。畢竟對手拿 AK 之類的牌時，你現在就領先。',
      '把 K7s 放回來。黑桃 K3 只需面對多出來的一組，權益少約 0.29 個百分點。方塊 K3 多遇到兩組，少約 0.54 個百分點。',
      '最後是 88.11% 對 88.47%。多一組頂兩對很顯眼，但你拿方塊時，對手能拿的牌合計約 275 組。要把這一組放回全部可能性裡，才知道擋住它值多少。'
    ],chart:chart('大盲拿 K3，把 LJ 的 K7s 拿掉再放回來',()=>[
      ...byThree('去掉 K7s',h=>against(ljKing,h,r=>r.key!=='K7s')),
      ...byThree('全部',h=>pct(equity(ljKing,h)))],
      '兩家直接發到河牌。前兩列只排除 K7s，其他手牌的相對權重不變。後兩列回到原本的對手範圍。')},
    {title:'拿到比較好的那手，現在要先打嗎？',paragraphs:[
      '這張 K❤️7🔷3☘️ 輪大盲先動。你可以過牌、打 1.95bb 或推 32.8bb。這份解裡，大盲每手都過牌。換了花色，你的兩對強了一點，第一步仍然相同。',
      '要知道自己打出去會差多少，就把同一手牌的過牌 EV 減掉下注 EV。兩手打 1.95bb 都少約 0.1 到 0.2bb。直接推，少了約 1.5bb。這兩個錯誤的代價相差將近十倍。',
      '過牌後，LJ 還能拿一對 K 下注，你也還能跟注或加注。看到兩家攤牌能贏將近九成，先別把這個數字套到被跟注的情況。尤其是推 32.8bb 去爭 5.9bb，對方可以把很多你想遇到的牌都棄掉。'
    ],chart:chips('在這張翻牌，大盲過牌比自己先打多多少 EV？',()=>['R1.95','RAI'].flatMap(code=>
      byThree(code==='RAI'?'比全下':'比小注',h=>gain(ljKing,h,'X',code,3))),
      '每列都從大盲第一次行動時算起，不需要再扣翻前的 2.2bb。只比較這張翻牌上能選的三個動作。')},
  ],
});

export const sameBoardGroups=[
  {key:missingSeven.id,list:[missingSeven],name:'K73 上，擋住對手的強牌值多少？',
    summary:'大盲拿同花 K3 跟注。從 K❤️7🔷3☘️ 的兩對看起，換個花色算一次後門花能追回幾個底池。'},
];
