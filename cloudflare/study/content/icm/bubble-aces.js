import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {jointActions} from '../../preflop-joint.js';
import {combos,ev} from '../final/seat-evidence.js';

const co='ai20-CO',btn='br-ai20-CO-R14',sb=btn+'-C',bb=sb+'-C';
const line=[[co,'R14'],[btn,'C'],[sb,'C']];
const hands={KK:'KsKd',QQ:'QsQd',AA:'AsAd'};
const pct=(n,d)=>+(100*n/d).toFixed(2);

// Count the intersection separately; adding the two marginal chances would
// include every deal with aces in both seats twice.
function shares({rows,mass}){
  let button=0,blind=0,both=0,larger=0;
  for(const {hands:{CO,BTN,SB},weight} of rows){
    if(CO==='AA'||CO==='KK')throw Error('Revisit the CO open jam range');
    if(BTN==='AA')button+=weight;
    if(SB==='AA')blind+=weight;
    if(BTN==='AA'&&SB==='AA')both+=weight;
    if(BTN==='AA'||SB==='AA'||BTN==='KK'||SB==='KK')larger+=weight;
  }
  return {button:pct(button,mass),blind:pct(blind,mass),both:pct(both,mass),
    either:pct(button+blind-both,mass),kingsPlus:pct(larger,mass)};
}

// Only the published figures need the enumeration. Retain summaries, never
// the expanded card lists or all of the underlying matchups.
const summaries=new Map();
function study(h){
  if(!summaries.has(h)){
    const deal=jointActions(hands[h],line);
    const single=jointActions(hands[h],line.slice(2));
    summaries.set(h,{...shares(deal),count:deal.count,solo:shares(single).blind});
  }
  return summaries.get(h);
}

function givenButton(){
  const {rows}=jointActions(hands.KK,line.slice(1));
  return ['99','QQ','AJo','AA'].map(h=>{
    const selected=rows.filter(r=>r.hands.BTN===h);
    const total=selected.reduce((s,r)=>s+r.weight,0);
    const aces=selected.reduce((s,r)=>s+(r.hands.SB==='AA'?r.weight:0),0);
    return ['BTN 拿 '+h,pct(aces,total)];
  });
}

export const bubbleAces=[{
  id:'bubble-aces',title:'泡沫前大盲拿 KK，對面三家有多常拿到 AA？',
  tags:['ICM','千人賽','泡沫前','15.2%','CO','BTN','SB','BB','4bb','KK','AA','QQ','阻擋效應','跟注全下'],
  focus:'KK',holding:hands.KK,nodeIds:[bb,sb,btn,co],
  focusByNode:{[sb]:'AA',[btn]:'AJo',[co]:'A9o'},
  pressurePreset:{id:'t11600',hero:7,villain:6,pressureMetric:'rp'},
  intro:'千人賽剩 152 人。前面四家棄牌，CO 有 16bb，推到 14bb。BTN 拿剩下的 12bb 跟注，小盲也跟到 14bb。你在大盲只有 4bb，看著手上的 K♠️K🔷，想知道自己有多常碰到 AA。',
  question:'只看小盲，他願意跟的牌裡約有四成是 AA。再算上 BTN，至少一人拿 AA 的機會會不會超過一半？',
  feedback:'估出來還不到四成。你明明多算了一個可能拿 AA 的人，怎麼機會反而變小了？假如 BTN 拿 AJo 跟注，想想小盲那六組 AA 還剩幾組。',
  transfer:'假如你看到 BTN 亮出兩張 A，能不能把小盲的 AA 全部刪掉？',
  resolution:'不能。只看到 BTN 亮出 A♠️A🔷，還有兩張 A，小盲仍可能拿 A❤️A☘️。等到小盲也亮出這組 AA，四張 A 才都找齊了。這時才能把 A9o、A8s 和其他所有 Ax 從 CO 的範圍裡刪掉。',
  rule:'多人跟注全下，先找出哪幾家可能拿到你最怕的牌。把各家的底牌放回同一副牌裡，算至少一家有這手牌的機會，最後再看自己還會輸給誰。',
  sections:[
    {title:'小盲手上還有六組 AA，分母是多少？',paragraphs:[
      'CO 拿 AA、KK 都只開到 2bb。這次他直接推，我們要找的 AA 只可能在 BTN 或小盲手裡。先看 CO 推到 14bb、BTN 跟了 12bb 以後，小盲還會拿哪些牌跟注。',
      '你拿走兩張 K，小盲的 KK 剩一組，AKs 剩 A❤️K❤️、A☘️K☘️。這兩組各有 96.47% 會跟，合起來約 1.93 組。加上 AA、QQ 各六組，還有極少數的 JJ，總共約 14.93 組。',
      '六除以 14.93，得到約 40.19%。這個算法已經挑對小盲的跟注範圍，卻還沒有扣掉 BTN 和 CO 手裡可能拿著的牌。'
    ],chart:chart('只扣掉大盲的兩張 K，小盲各有幾組牌跟注？',()=>
      jointActions(hands.KK,line.slice(2)).rows.map(r=>[r.hands.SB,+r.weight.toFixed(4)]),
      'AA 每次跟注，有完整的六組。JJ 只跟萬分之一，六組合起來才 0.0006 組。','call',combos)},
    {title:'同樣看到 BTN 跟注，你希望他翻出 AJo 還是 QQ？',paragraphs:[
      '假如你只擔心小盲有 AA，會希望 BTN 拿 AJo。譬如他拿 A❤️J☘️，小盲就只剩三張 A 可以湊對，六組 AA 變成三組。另一邊，六組 QQ 都還在。',
      '把 BTN 的牌換成 Q❤️Q☘️。這次小盲的 AA 六組全在，反而是 QQ 剩下 Q♠️Q🔷 一組。剛才的 14.93 組少了五組，六除以 9.93，小盲拿 AA 的機會一下子超過六成。',
      '現在換成 BTN 拿 99。小盲本來就不跟 99，也不跟任何一手帶 9 的牌，拿走兩張 9 對這個算法完全沒有影響。'
    ],chart:chart('大盲拿 KK，假設知道 BTN 的牌，小盲跟注時有多常拿 AA？',givenButton,
      '先只算兩位跟注者。每列都固定 BTN 的牌型，所有合法花色一起算。正文的 A❤️J☘️ 只是其中一組。')},
    {title:'沒看到 BTN 的底牌，要怎麼把這幾種情況合起來？',get paragraphs(){
      return [
        'BTN 拿 AJo 有十二組，每一組都跟。換成 ATo，也有十二組，但每一組只跟 21.34%。遇到小盲的牌時還要逐組檢查。假如小盲拿著 A❤️A☘️，BTN 手裡就不能再出現這兩張 A。',
        '再把 CO 加回來。他拿 77 都推，拿 88 約 94% 推。假如他拿 A9o 推，也會帶走一張 A。每一種發法都要把 CO 推、BTN 跟、小盲跟的三個頻率乘起來，才知道這一組底牌要算多少次。',
        '固定你的 K♠️K🔷，共有 '+study('KK').count.toLocaleString('en-US')+' 種不撞牌、三個動作都有機會發生的配法。把小盲拿 AA 的那些配法加權後，除以全部配法的總權重，就得到約 34.16%。'
      ];
    },chart:chart('大盲拿 KK，逐一算入其他人的底牌，小盲有 AA 的機會',()=>[
      ['只看小盲',study('KK').solo],['加入 BTN',shares(jointActions(hands.KK,line.slice(1))).blind],
      ['再加入 CO',study('KK').blind]],
      '這一手最大的變化出現在加入 BTN 時。三次都沿用同一份小盲跟注策略。從頭到尾都沒有估計 UTG 到 HJ 四家棄掉了哪些牌。')},
    {title:'如果兩個人剛好各拿一對 A',paragraphs:[
      '現在假設 CO 拿 7❤️7🔷，BTN 拿 A♠️A🔷，小盲拿 A❤️A☘️。三家都會這樣打。把兩位跟注者手上的 AA 交換，這又是另一種可能的發法。',
      '固定 CO 的兩張 7，BTN 有六種 AA 可以拿。每一種都只留下一種 AA 給小盲。所以兩家同時拿 AA 有六種配法。換成 CO 拿 A9o，連一種都沒有。',
      '回到全部配法。BTN 拿 AA 約 6.07%，小盲約 34.16%。直接相加，剛才看到的兩家 AA 就會算兩次。扣掉重複的約 0.68%，至少一人拿 AA 的機會約 39.55%。'
    ],chart:chart('大盲拿 KK，兩位跟注者有幾個人拿 AA？',()=>{
      const r=study('KK');
      return [['BTN 有 AA',r.button],['小盲有 AA',r.blind],['兩家都有',r.both],['至少一家有',r.either]];
    },'四列都用三家全部合法配法的總權重當分母。只看小盲算出的 40.19% 跟最後的 39.55% 很接近，卻高估了小盲、漏算了 BTN。')},
    {title:'如果大盲拿 AA，對面還會有 AA 嗎？',get paragraphs(){
      const aa=study('AA'),qq=study('QQ');
      return [
        '你拿 A♠️A🔷，剩下兩張 A 只能湊成一組。單看小盲，這一組約占跟注範圍的 '+aa.solo+'%。把其他兩家的底牌也算進來，BTN 拿 AA 約 '+aa.button+'%，小盲約 '+aa.blind+'%。這次兩人絕不會同時拿到。',
        '換成 Q♠️Q🔷，單看小盲，AA 占約 '+qq.solo+'%。算完三家的牌，BTN 有 AA 約 '+qq.button+'%，小盲約 '+qq.blind+'%，兩人同時拿 AA 的機會約 '+qq.both+'%。結果你拿 QQ 比拿 KK 還少碰到 AA。',
        '看一下這次沒擋到什麼。你拿 QQ，小盲的 KK 六組都在，AKs 也有四組可以跟。這些牌讓 AA 在跟注範圍裡占得比較少。可是你現在連 KK 也輸，兩家至少一人有 AA 或 KK 的機會已經超過七成。'
      ];
    },chart:chart('換大盲的底牌，看至少一家有指定口袋對的機會',()=>[
      ...['KK','QQ','AA'].map(h=>['拿 '+h+' · 遇 AA',study(h).either]),
      ['拿 QQ · 遇 AA 或 KK',study('QQ').kingsPlus]],
      '各列先用未四捨五入的權重計算。大盲拿 AA 時，遇到的另一組 AA 跟你點數相同，兩家也還得贏過另外兩位對手。')},
    {title:'六成左右沒碰到 AA，拿 KK 能跟嗎？',paragraphs:[
      '先想像 CO 拿 77，BTN 拿 JJ，小盲拿 QQ。現在你確實領先。可是只要其中一家在公共牌上反超，你就可能拿不到主池。反過來，就算碰到 AA，你也有機會靠剩下兩張 K 反超。',
      '所以剛才算出來的四成，只回答你有多常在翻牌前碰到更大的口袋對。這次沒有發公共牌，算不出四家攤牌時你能分到多少，也沒有衡量棄牌保住 3bb、等其他人先出局的價值。',
      '要做決定，回到這桌大盲的原解。KK 跟注比棄牌少約 0.675，QQ 少得更多。AA 雖然也有機會撞上另一組 AA，跟注仍然明顯有利。'
    ],chart:chart('CO 推到 14bb，BTN 和小盲都跟，大盲跟注比棄牌多多少獎金 EV？',()=>
      ['QQ','KK','AA'].map(h=>[h,gap(bb,h,'C','F')]),
      '這張圖直接讀取原解。前面的配牌試算用來比較對手的範圍，沒有重新求解。',null,ev)},
  ],
}];
