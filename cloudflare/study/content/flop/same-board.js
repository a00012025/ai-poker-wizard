import nodes from '../../data.js';
import {showdownRates} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {spot} from './same-board-study.js';
import {redJack,foldABoat} from './same-board-full.js';
import {oneRoyal,aceNine,lastAces,fourthQueen} from './same-board-queen-price.js';
import {bothSevens} from './same-board-king-price.js';
import {leadNine,oppositeAces} from './same-board-blind-lead.js';
import {whichAce,oneLastEight} from './same-board-ace.js';
import {threeBlackHands,fifthClub,sevenOrTen} from './same-board-ace-price.js';
import {twoMoreQueens,twoBigHearts,redTen} from './same-board-queen.js';
import {equity,gain,pct,round,range,mass as weight} from '../turn/seated-evidence.js';
import {against,fraction,left} from './ring-four-spot.js';
import {chips,mass,share} from './ring-four-table.js';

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

const hjKing='srp35-hj-bb-Kh7d3c',kings=[ljKing,hjKing];
const openers=read=>kings.map((id,i)=>[i?'HJ':'LJ',read(id)]);
const beatsK3=r=>['33','77','KK','K7s'].includes(r.key);
const groupOf=(...keys)=>r=>keys.includes(r.key);
// On this one board HJ includes every part of LJ's opening range.
// Subtract each legal combo's unnormalised reach, preserving partial opens.
function hjExtra(){
  const prior=new Map(range(ljKing,threes[0]).map(r=>[r.combo,r.reach]));
  const added=range(hjKing,threes[0]).map(row=>{
    const reach=row.reach-(prior.get(row.combo)??0);
    if(reach<0)throw Error('HJ opened less '+row.combo);
    prior.delete(row.combo);
    return {...row,reach};
  });
  if(prior.size)throw Error('HJ omitted an LJ open');
  return added.filter(r=>r.reach);
}
function extraEquity(rows){
  const rates=showdownRates(nodes[hjKing].board,threes[0],rows.map(r=>r.combo));
  return pct(rows.reduce((n,r,i)=>n+r.reach*rates[i],0)/weight(rows));
}

export const moreThrees=spot('more-threes',hjKing,threes[0],[ljKing,'c35-BB-HJ','c35-BB-LJ','c35-HJ','c35-LJ'],{
  title:'K73 上對手多了一組暗三條，你的兩對怎麼還多贏一點？',
  tags:['SRP','BB','LJ','HJ','K3s','K3o','33','暗三條','開池範圍'],
  focusByNode:{'c35-LJ':'33','c35-HJ':'33','c35-BB-HJ':'K3o','c35-BB-LJ':'K3o'},
  intro:'8 人桌 35bb，HJ 開到 2.2bb，其他人棄牌。你在大盲拿 K♠️3♠️ 跟注。翻牌 K❤️7🔷3☘️，底池 5.9bb，後手 32.8bb。你有兩對。對手有沒有可能拿到 3❤️3🔷？',
  question:'如果開池的人往前移一位，改成 LJ，同樣的 3❤️3🔷 就很少進來。你這手兩對更想遇到 LJ 嗎？',
  feedback:'只比攤牌權益，遇到 HJ 還略高一點。HJ 確實多開了將近一組暗三條 3，不過他同時帶進來將近 49 組現在落後你的牌。算完全部牌，兩桌都只有約 1.86% 會遇到已經贏你的牌。',
  transfer:'對手是 3❤️3🔷。轉牌 7☘️，河牌 7♠️。你們都有葫蘆，誰贏？要是對手是 7❤️7♠️，轉牌同樣發 7☘️，你還能追幾張？',
  resolution:'發出第三張 7，你用三張 7 帶一對 K，對方只能用三張 7 帶一對 3。換成對方拿 77，轉牌他已經有四條。最後一張 7 在他手上，你沒有河牌可以反超。',
  rule:'換一個人開池，數完多出來的強牌，還要數同時多出的其他牌。要算這個差額，固定同一張翻牌、同一副底牌，按兩個位置各自開池的頻率去扣。',
  sections:[
    {title:'最後兩張 3，他多常一起拿進來？',paragraphs:[
      '桌上有 3☘️，手裡有 3♠️，留下來的只有 3❤️3🔷。HJ 拿 33 都會開池。LJ 拿 33 約 7.5% 開池。從這張翻牌的實際組合看，前者留下整組，後者剩約 0.076 組。',
      '還有誰已經贏你？三種 77、一種 KK、還有 K☘️7☘️。兩個位置的 K7o 都不開池。這五種牌在兩桌都有，同一種花色的數量也一樣。',
      '把這些已經領先的牌加起來，LJ 有 5.076 組，HJ 有六組。下次拿到這手牌，看到 33 多了將近一組，先把這個數記住。'
    ],chart:mass('大盲拿黑桃 K3，開池方翻牌就贏你的各有幾組？',()=>['33','77','KK','K7s'].flatMap(k=>
      openers(id=>left(id,threes[0],groupOf(k))).map(([seat,n])=>[seat+' '+k,n])),
      '已經扣掉三張公共牌和兩張手牌。數量用這張翻牌逐組記錄的權重，和翻前表格顯示的百分比有些取整差異。')},
    {title:'六組比五組多，怎麼都有 1.86%？',paragraphs:[
      'LJ 手上可能的牌，加權後一共約 273.52 組。5.076 除以 273.52，約 1.86%。換成 HJ，分母已經增至 323.20 組。六組除以 323.20，顯示到小數第二位還是 1.86%。',
      '這只算誰在翻牌領先。比如兩家都遇到 3❤️3🔷。轉牌來 7☘️，對手用三張 3 帶一對 7，你只剩 K 和 7 兩對。河牌兩張 K 和兩張 7 都能幫你改用更大的葫蘆。',
      '若對手換成 7❤️7♠️，這張轉牌卻讓他補到四條。即使翻牌落後的比例一樣，落後哪幾手，仍會影響最後能贏多少。'
    ],chart:chart('只發完翻牌，對手已經領先黑桃 K3 的比例',()=>openers(id=>pct(fraction(id,threes[0],beatsK3))),
      '下方把轉牌固定為 7☘️，先發 K🔷，再換對手的底牌。兩次你都有葫蘆，只有一次能贏。'),
      riverStudy:{board:'Kh7d3c7c',seats:['BB','HJ'],hands:[[threes[0]],['3h3d','7h7s']],initial:'Kd'}},
    {title:'把 HJ 多帶進來的 49.68 組單獨攤開',paragraphs:[
      '這張翻牌剛好可以把 LJ 的牌，一組一組從 HJ 的牌裡扣掉。兩家都會用 K☘️7☘️ 開池，這手扣完就沒了。3❤️3🔷 則只扣掉 0.076，留下 0.924。你只能把這部分算成 HJ 多出來的暗三條。',
      '再看 K4s、K5s 和 K9o。它們全都有一對 K，現在輸你的兩對。光這三手就多出約 5.78 組。不過它們都能靠另一張底牌配成更大的兩對，你對這群頂對只有約 74% 權益。',
      'A7o、A8o 多約 13.26 組，你對這兩手能分到約 95%。其他增加的牌還包括 22、54s、T9o、QTo。合起來，多出來的 49.68 組裡，只有那 0.924 組現在就贏你。'
    ],chart:mass('開池的人從 LJ 換成 HJ，增加哪些牌？',()=>{
      const rows=hjExtra(),groups=[groupOf('33'),groupOf('K4s','K5s','K9o'),groupOf('A7o','A8o')];
      return [...groups,r=>!groups.some(f=>f(r))].map((f,i)=>[['33','三種 Kx','A7o 和 A8o','其他'][i],round(weight(rows.filter(f)),3)]);
    },'同一組牌若從偶爾開池變成經常開池，只算增加的部分。數量相加前先扣掉公共牌和大盲的手牌。')},
    {title:'把多出的牌放回整桌，還差多少？',paragraphs:[
      '先算 HJ 比 LJ 多出的牌，暫時拿掉新增的 33。你對剩下 48.756 組能分到 90.59%。把 33 補回去，這一小群的權益降到 89.08%，仍高於對 LJ 的 88.11%。',
      '全部放回去。原來的 273.516 組占大多數，新增的 49.68 組只占約 15%。最後對 HJ 是 88.26%，只多 0.15 個百分點。輪你先動，兩桌這手都過牌。',
      '回頭看看翻前。如果拿的是 K♠️3🔷，面對 HJ 原解全跟，面對 LJ 全棄。跟注比棄牌的 EV，前者多 0.012bb，後者少 0.005bb。差額都在可能的收斂誤差內。要像剛才一樣拿原解的兩桌手牌做比較，才特別挑兩邊都會跟的 K♠️3♠️。'
    ],chart:chart('大盲黑桃 K3 對四群牌的攤牌權益',()=>{
      const rows=hjExtra(),without=rows.filter(r=>r.key!=='33');
      return [['原有的牌',pct(equity(ljKing,threes[0]))],['新增先去掉 33',extraEquity(without)],
        ['新增全部',extraEquity(rows)],['HJ 全部',pct(equity(hjKing,threes[0]))]];
    },'首尾兩列用各桌全部開池的牌。中間兩列才是只看增加的部分。每一列都假設後續不再下注。')},
  ],
});

export const sameBoardGroups=[
  {key:whichAce.id,list:[whichAce,oneLastEight,leadNine,oppositeAces,threeBlackHands,fifthClub,sevenOrTen],name:'60bb，AJ8 上哪一組兩對還在？',
    summary:'CO 和 BTN 開池，小盲各會留下幾種 AJ？看看小盲拿 T9 什麼時候自己先打，再換到面對下注的那一邊，拿聽牌和小對子試算一次。'},
  {key:twoMoreQueens.id,list:[twoMoreQueens,twoBigHearts,redTen,oneRoyal,fourthQueen,aceNine,lastAces],name:'35bb，同一張 QT4 的三個位置',
    summary:'LJ 和 HJ 都有超對，BTN 會留下幾組 AA？再讓 BTN 和小盲各遇到一筆下注，看哪些聽牌能跟、哪些強牌值得加注。'},
  {key:redJack.id,list:[redJack,foldABoat],name:'40bb，KTT 追得贏葫蘆嗎？',
    summary:'在這手罕見的 4bet 底池裡，HJ 只帶進三種 KK。大盲拿 AJ 還有哪些贏法？換成 KT 有葫蘆，能跟多大？'},
  {key:missingSeven.id,list:[missingSeven,moreThrees,bothSevens],name:'K73 上，擋住對手的強牌值多少？',
    summary:'大盲拿同花 K3 跟注。從 K❤️7🔷3☘️ 的兩對看起，換個花色算一次後門花能追回幾個底池，再看 HJ 開池多了幾組暗三條。'},
];
