import nodes from '../../data.js';
import {callEV} from '../core/rfi-evidence.js';
import {comboWeight,rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {both,step} from '../final/prize-open-evidence.js';
import {combos,ev,points,premium} from '../final/seat-evidence.js';
import {subset} from './range-slice.js';
import {opening,button,co,sb,bb,facingCO,facingSB,facingBB,
  tags,middle,suitedWheel,labels,weight} from './cold-bounty-lines.js';

const btnTags=[...tags,'32bb','跟注全下'];
const call=(id,h)=>rate(id,'C',h);
const bigKings=['KJs','KQs','KQo'];
const push=(id,h)=>opponentGroup(id,h,nodes[id].actions.find(a=>a.jam).code);
const btnStudy=(id,hand)=>({id,hand,metric:'call'});
// Exclude the chips a covering blind cannot lose before computing a call price.
function price(id){
  const n=nodes[id],jam=nodes[n.parent].actions.find(a=>a.jam);
  const announced=Number(jam.code.slice(1));
  const cost=Math.min(announced,n.depth)-4.5;
  return {cost,pot:n.pot+cost-Math.max(0,announced-n.depth)};
}

const kingJack={
  id:'pko-cold-king-jack',title:'CO 推 24bb，BTN 的 KJs 勝算變小了，怎麼反而願意跟？',
  focus:'KJs',holding:'KsJs',tags:[...btnTags,'KJs','KQs','KQo','88'],
  nodeIds:[facingCO[1],facingCO[0],...button,...co,...opening,facingSB[1]],
  focusByNode:{[co[0]]:'QJs',[co[1]]:'QJs'},
  bountyStudy:btnStudy(facingCO[1],'KJs'),
  intro:'千人 PKO 剩 152 人。CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 K♠️J♠️ 加到 4.5bb。兩盲棄牌，CO 推到 24bb。你想了一下，上次拿這手牌連 3bet 都省了，直接跟 2bb。現在還要再補 19.5bb 嗎？',
  question:'一般賽遇到同樣的全下，KJs 每次都棄牌。換到 PKO，CO 反而更少把你最喜歡遇到的 QJs 推進來。這次還有什麼理由跟？',
  feedback:'這一步 KJs 每次都跟。你可以淘汰 CO，輸了自己還有 8bb。要看賞金能改變多少，先試算一個最簡單的情況，再拿 KQo 檢查這個算法會在哪裡失準。',
  sections:[
    step('你本來就很少拿 KJs 加到 4.5bb',[
      '兩桌都從四家棄牌、CO 開到 2bb 開始。你在 BTN 拿 KJs，一般賽有 31.25% 再加注，四組剩 1.25 組。PKO 只有 10.33% 再加注，四組只剩 0.4132 組。',
      '另外約九成 KJs 早就平跟。現在問要不要跟全下，你手上剛好是少數有加注的 KJs。反過來看 KQo，PKO 原本幾乎每次都加到 4.5bb，接近十二組都能走到這裡。',
      '看到 KJs 每次跟全下，不能回頭把最初的平跟改成每次再加注。PKO 第一次平跟的 EV 還比加注略高 0.00032 個 GTOW EV 單位，兩個選項很接近。'
    ],'第一次看到 CO 開池，BTN 拿這手牌有多常加到 4.5bb？',
    both(button,bigKings,(id,h)=>rate(id,'R4.5',h)),
    '兩桌前面都是 CO 有 24bb，BTN 有 32bb。一般賽和 PKO 的八個座位逐一對應，別桌籌碼分布及獎金結構可能不同。','%','raise'),

    step('輸了還有 8bb，贏了能多拿什麼？',[
      '你已經放了 4.5bb。CO 推到 24bb，連兩盲和前注，桌上有 31bb。你棄牌還有 27.5bb。若跟注，另外放進去 19.5bb，底池 50.5bb，手邊留下 8bb。',
      '只算籌碼，19.5 除以 50.5，打平需要約 38.61% 權益。再做一個試算。假設沒有平手，每 1bb 的價值都一樣，再把解庫裡 CO 的賞金折算值 3.967bb 全數算作淘汰他的額外收益。這樣打平所需的勝率就是 19.5 ÷（50.5 + 3.967），約 35.80%。',
      '你贏了，桌上能拿回的籌碼仍是 50.5bb。PKO 淘汰對手時，只有一部分賞金當下領到，另一部分累進到自己頭上。不能把 3.967bb 當成當下實領的獎金。真的平手，兩人分底池，CO 還在，你沒有賞金。'
    ],'BTN 跟注 CO 全下，兩種簡化算法各需要多少？',()=>{
      const id=facingCO[1],{cost,pot}=price(id),n=nodes[id];
      return [['只算籌碼',percent(cost/pot)],['折算值全計，無平手',percent(cost/(pot+n.bounties[n.positions.indexOf('CO')]))]];
    },'第一列算籌碼打平的權益，第二列假設沒有平手，把賞金折算值全算進去。兩列都沒算錢圈前保住籌碼的價值。'),

    step('先查 CO 有沒有多推你領先的牌',[
      '你拿 K♠️J♠️，最想看見的兩手是 QJs 和 KTs。只要一起中 J 或 K，往往是你踢腳大。對這兩手的單挑權益分別約 71% 和 70%。',
      '一般賽的 QJs 四組都開池，扣掉你手裡的 J♠️，三組乘上 77.12%，還有約 2.31 組會推。PKO 的 QJs 卻只推 0.02%，同樣三組合計只剩 0.0006 組。',
      '再加上 KTs，一般賽兩手約 5.15 組，PKO 只有約 1.99 組。你碰到也有將近一半權益的 55 到 77 同樣少了。倒是 AQo 和 AKo，加起來兩桌都有二十一組。'
    ],'拿著 K♠️J♠️，CO 推 24bb 的牌裡各有幾組？',()=>
      [['QJs、KTs',['QJs','KTs']],['55～77',['55','66','77']],['AQo、AKo',['AQo','AKo']]].flatMap(([name,hands])=>
        co.map((id,i)=>[(i?'PKO ':'一般 ')+name,weight(push(id,'KJs'),hands)])),
    '拿一張 K，AKo 剩九組，AQo 十二組都還在。每手都按 CO 開池後再推的頻率加權。',combos,'jam'),

    step('把 QJs 和 KTs 拿掉，差距還有多大？',[
      '把兩次所有能推的 CO 底牌算進去。每一手的單挑權益乘上它的組數，合計後除以總組數。一般賽的分母約 72.47 組，KJs 約拿回 41.34%。PKO 的分母約 62.51 組，KJs 只拿回 38.86%。',
      '假設你遇到一位 CO，QJs 和 KTs 都不推，其餘照原來的頻率。分子扣掉這兩手的組數乘上各自的權益，分母也扣掉同樣的組數，兩桌的差距從約 2.48 個百分點縮到 1.29 個百分點。',
      '這兩手有影響，還沒解釋全部。更重要的是，實際要做決定時，權益比較高的那一桌，反而是該棄牌的一桌。'
    ],'BTN 的 KJs 對 CO 推牌，估計攤牌權益',()=>[
      ...co.map((id,i)=>[i?'PKO':'一般賽',percent(push(id,'KJs').eq)]),
      ...co.map((id,i)=>[(i?'PKO':'一般')+' 去掉兩手',equityWithout(push(id,'KJs'),['QJs','KTs'])])
    ],'單挑模擬，平手分半，未用另外六家棄牌的資訊調整權重。後兩列只是改組合，沒有重新求解。'),

    step('KQo 超過 35.80%，卻每次都棄',[
      '回到獎金 EV。一般賽 KJs 跟注比棄牌少 0.40417，PKO 跟注卻多 0.05376，各看自己的原解單位。多出來的賞金確實是 PKO 能贏的東西，但兩場比賽連先前的範圍都不同，兩個數字相減算不出賞金價值。',
      '手裡換成 K♠️Q🔷。PKO 的單挑權益估計有 35.98%，原解跟注卻少賺約 0.414。若直接拿 35.98% 去比 35.80%，這裡就會跟錯。前者包含平手分到的籌碼，後者假設沒有平手，還忽略了保住 27.5bb 的獎金價值。',
      '遇到 CO 的 AQo，你拿 KJs 中一張 J 有機會反超，KQo 中 Q 卻仍輸踢腳。估計權益從約 41% 掉到 25%。換成 KQs，靠同花和其他對局補回來，對 CO 整段約有 39.53%，原解每次跟。'
    ],'BTN 已加到 4.5bb，跟 CO 全下相對棄牌的獎金 EV',
    both(facingCO,bigKings,callEV),
    '比較同一列裡跟與棄哪一個高。兩桌都保留各自的 GTOW EV 尺度。',ev,'call'),

    step('最後，把 BTN 願意跟的牌放回桌上',[
      '你坐回 PKO 的 CO，拿 QJs 猜 BTN 可能有 KJs、KQs、AJs。這三手面對 24bb 都跟，光看頻率，像是十二組都會留下。',
      '其實不扣你的底牌，三手就只剩約 3.37 組。你手裡再拿 Q♠️J♠️，三手都各少一種花色搭配，各乘四分之三，合計只剩約 2.53 組。',
      '反過來，88 的跟注率只有 91.78%，卻有約 2.26 組真的跟全下，單獨一手就快趕上那三手。你拿 QJs 又剛好一張 8 都沒擋掉。'
    ],'PKO 的 BTN 先加到 4.5bb、再跟 CO 全下，各有幾組？',()=>{
      const n=nodes[facingCO[1]],j=n.actions.findIndex(a=>a.code==='C');
      return ['KJs','KQs','AJs','ATs','88'].map(h=>[h,+comboWeight(h,n.hands[h],j).toFixed(4)]);
    },'圖中還沒扣 CO 底牌。ATs 先加注約 1.08 組，最後只跟 3.51%，留下約 0.038 組。',combos,'call'),
  ],
  transfer:'換成小盲推到 34bb，大盲和 CO 棄牌。你拿 KJs，能把小盲的賞金也加進去嗎？',
  resolution:'小盲有 36bb，你只有 32bb。你贏了，他還有 4bb。這次 PKO 的 KJs 跟注比棄牌少約 1.753 個 GTOW EV 單位。下一手換成 99，先算清楚小盲有多少籌碼真的進了底池。',
  rule:'拿得到賞金，先用簡化價格估個大概。落在門檻附近，回到同一桌的獎金 EV，再查這手有幾組真的走到跟注全下。'
};

const opponents=[
  {seat:'CO',index:4,decision:co,answers:facingCO},
  {seat:'小盲',index:6,decision:sb,answers:facingSB},
  {seat:'大盲',index:7,decision:bb,answers:facingBB},
];
const threePrices=read=>()=>opponents.map(line=>[line.seat,read(line)]);
const threeCalls=read=>()=>opponents.flatMap(({seat,decision,answers})=>answers.map((id,i)=>
  [seat+(i?' · PKO':' · 一般'),read(id,decision[i])]));

const nines={
  id:'pko-cold-nines',title:'小盲推 34bb，BTN 拿 99 有五成多權益，一般賽怎麼很少跟？',
  focus:'99',holding:'9c9d',tags:[...btnTags,'99','88','TT','風險溢價'],
  nodeIds:[facingSB[1],facingSB[0],...facingBB,...facingCO,...sb,...bb,...co,...button],
  bountyStudy:btnStudy(facingSB[1],'99'),
  intro:'千人 PKO 剩 152 人。CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 9☘️9🔷 加到 4.5bb。小盲有 36bb，推到 34bb。34bb 的大盲棄牌，CO 也棄。你面前還有 27.5bb。',
  question:'你把底池裡的籌碼數了一遍，現在有 42.5bb。再加你的 27.5bb，這手牌贏了能拿走 70bb 嗎？',
  feedback:'你最多只有 32bb 跟小盲打，贏了拿 68bb。這 2bb 會影響打平價格。還有更容易看錯的一點，三種對手推回來，你拿 99 單挑權益最高的那一種，在一般賽卻很少跟。',
  sections:[
    step('小盲推 34bb，哪 2bb 要退回去？',[
      '小盲推的當下，大盲還在，所以可能打到 34bb。現在大盲和 CO 都棄牌，最多只能跟到你手上的 32bb。多出的 2bb 還給小盲。你跟了，兩人各放 32bb，另有 CO 的 2bb、大盲的 1bb 和 1bb 前注。',
      '把順序換一下。小盲先棄牌，大盲推到 32bb，CO 棄牌。兩人還是各放 32bb，這次留下來的是小盲的 0.5bb，能贏的底池少半個大盲。',
      '最後，假設兩盲都棄牌，CO 推 24bb。你跟了，底池 50.5bb，另有 8bb 根本不用跟他打。'
    ],'BTN 選擇跟注後，和推牌的這家實際爭多少？',
    threePrices(({answers})=>price(answers[1]).pot),
    '三列都從 CO 開到 2bb、BTN 加到 4.5bb 開始。每次只有一家推，其他兩家都棄牌。','bb'),

    step('用實際能贏的底池算一次',[
      '小盲推，你補 27.5bb 打 68bb，只算籌碼要約 40.44% 權益。若把 70bb 都當成贏得到，會誤算成 39.29%。大盲推，補同樣的 27.5bb 打 67.5bb，約要 40.74%。',
      '你在 PKO 贏過小盲，他還有 4bb。贏過大盲，他還有 2bb。兩人頭上各有折合 5.554bb 的賞金，你一份都拿不到。相反地，你跟輸就出局，對手能拿你的賞金。',
      '只有 CO 推那次，你可以淘汰他。這次除了要補的籌碼最少，跟輸也還有 8bb。'
    ],'暫時只算籌碼，BTN 跟注打平需要多少權益？',
    threePrices(({answers})=>{
      const {cost,pot}=price(answers[1]);
      return percent(cost/pot);
    }),'分子是這次要補的籌碼。已經放進去的 4.5bb 算在底池裡，不用再計入跟注成本。'),

    step('兩盲的賞金都拿不到，還會多跟嗎？',[
      '一般賽，BTN 拿 99 約有 48% 先加到 4.5bb，六組剩約 2.90 組。小盲推，這批牌只有 6.41% 跟注，約 0.19 組。大盲推，跟注只剩 0.36%，約 0.01 組。',
      'PKO 拿 99 約有 81% 先加到 4.5bb，六組剩約 4.85 組。兩個盲位不管哪一家推，只要另外兩家都棄牌，這批 99 幾乎全跟。',
      'CO 推的那次，兩桌卻都每次跟。能拿賞金的對局，跟注率反而沒有再增加的空間了。'
    ],'已經拿 99 加到 4.5bb，現在 BTN 有多常跟注全下？',
    threeCalls(id=>call(id,'99')),
    '各列只從這手 99 已經加注的組合算。第一輪更常加注，最後即使同樣跟 100%，能留下的組數也不同。','%','call'),

    step('只看單挑權益，會把兩場比賽排反',[
      '先拿 99 對小盲實際推到 34bb 的牌。一般賽約有 54.65% 攤牌權益，PKO 反而降到 51.35%。換大盲推，從約 53.61% 降到 51.71%。',
      '反過來，CO 推的牌兩桌都讓 99 拿不到一半。CO 開過池，KK 六組都能推到 24bb。兩盲的 KK 卻全拿去加到 9bb。你若只看最後都有人喊全下，就會把兩種完全不同的牌放在一起。'
    ],'拿 99 單挑，對方在這條線推的牌能讓你分到多少？',
    threeCalls((id,source)=>percent(push(source,'99').eq)),
    '按推牌的組數加權，扣掉兩張 9，平分算一半。沒有把其餘六家的棄牌資訊用來推算他們手上的牌。'),

    step('小盲多推了 QJs，99 的權益怎麼反而掉了？',[
      'PKO 小盲有約 3.89 組 QJs 推進來，99 對這手約有 52% 權益。更大的改變在口袋對。一般賽拿 TT 以上直接推，合計約 2.84 組，幾乎都是 JJ。',
      'PKO 則有約六組 JJ、四組 TT 和 1.73 組 QQ。扣掉你的 99，小盲整段推牌從約 26 組擴到將近 59 組，TT 以上的比例還是從約 11% 升到 20%。你的 99 遇上這段，只剩約 18% 權益。',
      '小盲的 55 到 88 也多推了，讓你還有機會帶著八成權益去攤牌。可是另有一批原本很好打的 A2s 到 A5s，從推牌範圍的約 9% 掉到不到 2%。'
    ],'BTN 拿 99，小盲全下的範圍裡這幾類牌各占多少？',()=>
      [['TT 以上',['TT','JJ','QQ','KK','AA']],['55～88',['55','66','77','88']],['A2s～A5s',suitedWheel]].flatMap(([name,hands])=>
        sb.map((id,i)=>[(i?'PKO ':'一般 ')+name,subset(push(id,'99'),hands).share])),
    '分母是各桌小盲已經推到 34bb 的牌。例如 19.97% 指這批牌裡約五分之一是 TT 以上。'),

    step('回到一般賽，先看看輸掉這一手有多傷',[
      '回到一般賽發牌前，假設兩家單挑打光。要讓獎金 EV 打平，比只算籌碼多需要幾個百分點的勝率？這個差距叫風險溢價。BTN 對 CO 約多 4.81 個百分點，對兩盲都約多 13.6 個百分點。',
      '這是發牌前對兩家碼量的比較。現在你已經放了 4.5bb，還有別人留下的籌碼，不能把 13.6 直接加在 40.44 上，拿來判斷 99 差一點還是多一點。',
      '換到 PKO，BTN 拿 99 面對小盲或大盲全下都更常跟。你只有 32bb，贏了淘汰不了任何一個盲位，輸了對方卻能領你的賞金。這次跟注不能靠淘汰對手多賺一筆，還得比較兩場的名次獎金、未來爭取賞金的機會、其他桌的籌碼和對手推牌的範圍。'
    ],'一般賽發牌前，BTN 對不同座位的風險溢價',
    threePrices(({index})=>premium(11617,5,index)),
    '這是一般賽同一桌的 ICM 對照。數字描述誰對你的錦標賽價值威脅比較大。',points),

    step('哪一家推，99 跟錯最傷？',[
      '在一般賽，對小盲跟注比棄牌少約 0.110，對大盲卻少約 0.404 個 GTOW EV 單位。對 CO 跟注則多約 0.197。即使對 CO 的估計攤牌權益最低，這次跟注才有賺。',
      '換成 PKO，99 對三家跟注都贏過棄牌。把牌降到 88，對 CO 約 92% 跟注，跟和棄的 EV 卻只差 0.00047。遇小盲或大盲改成大多棄牌，跟注分別少約 0.093 和 0.042。',
      '幾個混合頻率和 EV 高低沒有剛好對上，可能受收斂誤差影響。實戰先辨認遇到的是不是能讓你出局的對手，再去調整那幾個百分點的跟注。'
    ],'BTN 拿 99 跟注全下，和現在棄牌的獎金 EV 差',
    threeCalls(id=>callEV(id,'99')),
    '每列都只減掉當下棄牌的 EV。一般賽與 PKO 保留各自的單位。',ev,'call'),
  ],
  transfer:'一般賽大盲推，改拿 TT，還是像 99 一樣棄牌嗎？',
  resolution:'TT 約 71% 跟，跟注只比棄牌多 0.00069 個 GTOW EV 單位，接近打平。換成 PKO，TT 每次跟。若在 PKO 改拿 AQo，跟注和棄牌又很接近了。',
  rule:'算跟注價格時只拿自己能贏到的籌碼當分母。接著看跟輸還剩幾個大盲，最後才比較手裡這一對和對手真正推進來的牌。'
};

const aces=['AQo','AQs'];
const blindHolding=['A5s','AQo'];
const handsAgainst=(id,hero,hands)=>subset(opponentGroup(id,hero,'C'),hands).equity;
const buttonFolds=(id,hands)=>()=>hands.map(h=>[h,against(id,h,'F','share')]);
const showdown=(id,hands)=>()=>['F','C'].flatMap(code=>hands.map(h=>
  [h+' 對'+labels[code],against(id,h,code)]));

// Conditional chip accounting from the blind before pushing, assuming every
// other player folds. No estimate of the other players' fold probabilities.
function onlyButton(id,hands){
  return ()=>{
    const {pot}=price(id),blind=nodes[nodes[id].parent];
    const added=nodes[id].depth-(blind.actor==='SB'?0.5:1);
    return hands.map(h=>{
      const f=opponentGroup(id,h,'F'),c=opponentGroup(id,h,'C');
      return [h,+(f.share*blind.pot+c.share*(pot*c.eq-added)).toFixed(2)];
    });
  };
}

const bigQueen={
  id:'pko-cold-big-queen',title:'大盲推 32bb，BTN 拿 AQo 在一般賽有五成多權益，為什麼每次都棄？',
  focus:'AQo',holding:'AsQd',tags:[...btnTags,'AQo','AQs','A5s','阻擋牌'],
  nodeIds:[facingBB[1],facingBB[0],...bb,...button,...co],
  focusByNode:{[bb[0]]:'A5s',[bb[1]]:'AQo'},
  bountyStudy:btnStudy(facingBB[1],'AQo'),
  intro:'千人 PKO 剩 152 人。CO 有 24bb，開到 2bb。你在 BTN 拿 A♠️Q🔷，把 32bb 裡的 4.5bb 放進去。小盲棄牌，34bb 的大盲推到 32bb，CO 棄牌。你看了看大盲手邊那 2bb。就算贏了，也拿不到他的賞金。',
  question:'你記得大盲會拿 A5s 推，自己還擋掉一張 A。要是跟了，真的那麼容易碰上小踢腳的 A 嗎？',
  feedback:'大盲的 A5s 在一般賽幾乎都推，PKO 大多加到 9bb。可是你拿 AQo，在比較容易碰到 A5s 的那一桌反而全部棄牌。先查大盲推的牌，再換你坐大盲，看看 BTN 願意拿什麼跟你。',
  sections:[
    step('十二組 AQo，幾組先加到 4.5bb，幾組再跟全下？',[
      '一般賽 BTN 拿 AQo，約 80% 先加到 4.5bb。大盲現在全下，這約 9.65 組全棄。PKO 約 95% 先加到 4.5bb，到這一步還有約 11.46 組，其中 31.72% 跟注，約 3.63 組。',
      '換成 AQs，一般賽有約 2.33 組先加到 4.5bb，現在約四分之一跟注。PKO 幾乎四組都先加注，遇到全下再全部跟注。先記著這個差別，待會兒看跟注和棄牌的 EV 差多少。'
    ],'CO 棄牌後，BTN 面對大盲推 32bb 的跟注率',
    both(facingBB,aces,call),
    '只看先加到 4.5bb 的 AQ。平跟開池的牌不在這裡。','%','call'),

    step('大盲都只推約 4%，手裡拿的牌一樣嗎？',[
      '大盲在一般賽有 4.41% 直接推，PKO 有 4.14%。你拿走 A♠️ 和 Q🔷，一般賽還有約 46.58 組能推，PKO 約 45.22 組。總量很接近。',
      '一般賽大盲拿 A5s 推約 99%。你扣掉一張 A，還有約 2.98 組。再算進 A2s 到 A4s，合計約 6.54 組。PKO 這四手同花 A 合計卻只剩約 0.03 組推。',
      '你喜歡碰到的 KQo 也少了約 4.40 組。另一邊，大盲拿 AKo 直接推的量從約 8.50 組降到 4.55 組。你最不想看到的大踢腳 A 也變少了。'
    ],'BTN 拿 A♠️Q🔷，大盲推 32bb 還剩多少組？',()=>
      [['KQo',['KQo']],['A2s～A5s',suitedWheel],['AQo',['AQo']],['AKo',['AKo']]].flatMap(([name,hands])=>
        bb.map((id,i)=>[(i?'PKO ':'一般 ')+name,weight(push(id,'AQo'),hands)])),
    '照大盲的推牌頻率加權，先排除你兩張底牌，沒有再替別家指定底牌。',combos,'jam'),

    step('PKO 新出現的 6.21 組 AQo，怎麼數？',[
      '你手裡是 A♠️Q🔷。大盲的 A🔷 還能配 Q♠️、Q❤️、Q☘️。A❤️ 和 A☘️ 各自只能配兩張不同花色的 Q。總共七種，乘上 PKO 大盲拿 AQo 推的 88.69%，約 6.21 組。',
      '兩家都是 AQo，平均各分一半。一般賽少了這些對局，卻有約 10.95 組 KQo 或 A2s 到 A5s，合計讓你拿到約 71% 權益。把所有推牌放在一起，你的 AQo 在一般賽約有 51.83%，在 PKO 只有 49.12%。',
      '若在一般賽暫時去掉 KQo 和這四手小踢腳同花 A，其他牌推的比例不變，AQo 的估計權益會降到約 46%。你原本的五成多，確實很仰賴大盲會拿這批牌推。'
    ],'只對大盲推到 32bb 的範圍，BTN 的單挑權益',
    both(bb,aces,(id,h)=>percent(push(id,h).eq)),
    '平手分到的底池份額包含在內。若對手也拿 AQo，不能把各拿一半讀成你有一半機會獨贏。'),

    step('三成跟注，這一步值得花多少心力調整？',[
      '兩桌你都要補 27.5bb 去打 67.5bb。以籌碼算，約 40.74% 權益就夠。以獎金算，一般賽 AQo 跟注卻比棄牌少約 0.582 個 GTOW EV 單位。這次跟錯的代價不小。',
      'PKO 的 AQo 跟注也略低於棄牌，差約 0.009，仍有約三成跟。一般賽 AQs 跟注約四分之一，跟注也低約 0.041。混合比例要留意收斂誤差。這兩個決定都比一般賽的 AQo 更接近打平。',
      '真正差很多的是 PKO 的 AQs。跟注多約 0.520。遇到大盲同樣拿 AQo，你的 AQs 還能靠同花多分一點，碰到 AKo 也從約 26% 權益提高到約 30%。'
    ],'BTN 跟注全下比棄牌多多少獎金 EV？',
    both(facingBB,aces,callEV),
    '原解已經在這一步比較出局與留下 27.5bb 的價值。兩桌都不能直接拿籌碼權益代替。',ev,'call'),

    step('坐到大盲，A5s 推和 AQo 推，誰比較容易讓 BTN 棄牌？',[
      '換你坐 PKO 的大盲，CO 已經對你的全下棄牌。現在只扣你自己的兩張底牌，把 BTN 加到 4.5bb 後每一手的棄牌和跟注組數分開。',
      '拿 A5s，約有 98.75 組棄牌、49.54 組跟注。拿 AQo，約有 90.72 組棄牌、44.97 組跟注。換 AQo，會跟的牌少了，會棄的牌也跟著少了。',
      '算棄牌率要各用自己的分母。兩次都接近三分之二，相差不到 0.3 個百分點。只看擋掉了幾組 QQ，會高估多擋一張 Q 帶來的好處。'
    ],'大盲推，CO 棄牌後，BTN 對兩手牌各有多常棄牌？',
    buttonFolds(facingBB[1],blindHolding),
    '只對有明細的 BTN 底牌重新加權，沒有推算 CO 會不會棄牌。','%','fold'),

    step('兩次都能打掉那十九組 AJ 和 AT',[
      '你拿 A5s，BTN 有約 19.21 組 AJ 或 AT 先加注，這次全棄。假設直接發到河牌，對手這批牌約有 67% 權益。你換成 AQo，還是打掉同樣約十九組，可是對手這時只剩約 27% 權益。',
      '再看整批棄牌。你拿 A5s，對手放棄了約 52% 的平均權益。你拿 AQo，他放棄的是約 34%。若只看這項，反而是 A5s 更需要他棄牌。',
      '等到對手真的跟注，兩手的差距又縮小了。要找出 AQo 在哪裡多拿回一些籌碼，得改看留下來的那一批。'
    ],'PKO 大盲推，只和 BTN 棄牌或跟注的部分攤牌，各有多少權益？',
    showdown(facingBB[1],blindHolding),
    '四列都站在大盲這一邊。對手若已棄牌，圖中是假設發到攤牌的結果。'),

    step('碰上中口袋對，AQo 才真的多了幾張牌可以追',[
      'BTN 的 77 和 88 幾乎都棄，99 和 TT 幾乎都跟。合計還有約 10.97 組中口袋對跟全下。你拿 A5s 只中一張 5 還輸，拿 AQo 卻能靠中一張 Q 反超。',
      '換成他跟的是 AK，兩手都常輸踢腳，A5s 還有同花和小順子的機會。BTN 的十二組 AK 都留了下來，在這一段 A5s 反而比較好。',
      '最後看 AQ。你拿 AQo，對方拿 AQ，兩邊常常平分。換你拿 A5s，這段 AQ 又成了會壓制你的大踢腳。'
    ],'BTN 真的跟注以後，大盲兩手牌對各段跟注的攤牌權益',()=>
      [['77～TT',middle],['AK',['AKs','AKo']],['AQ',['AQs','AQo']]].flatMap(([name,hands])=>
        blindHolding.map(h=>[h+' 對 '+name,handsAgainst(facingBB[1],h,hands)])),
    '只算每段願意跟的組合，平分算一半。三段的組數不同，不能把三個百分比直接平均。'),

    step('只留 BTN 一家，會不會把 A5s 算得太好？',[
      '做一次故意簡化的試算。你在大盲已經放了 1bb，現在再放 31bb。假設 CO 一定棄牌，BTN 也棄牌就立刻多拿 9bb。若 BTN 跟注，拿你的攤牌權益乘 67.5bb，再扣 31bb。',
      '你拿 A5s，BTN 跟注時平均少約 9.78bb。把 9bb 乘上 66.59%，再扣 9.78bb 乘上 33.41%，平均還多約 2.73bb。可是原解的大盲 A5s 推比棄牌少 0.01852 個 GTOW EV 單位。',
      '你在大盲真正做決定時，CO 根本還沒棄牌。這個例子只算 CO 讓開的一條路，並且把籌碼當等值，沒算賞金和名次獎金。拿它替大盲選尺寸，連推是否勝過棄牌都會判斷錯。'
    ],'只算籌碼、假設 CO 棄牌，大盲推到 32bb 比直接棄牌多拿多少？',
    onlyButton(facingBB[1],blindHolding),
    '按未四捨五入的估計權益和行動比例計算。大盲被跟注時打 67.5bb，不含任何賞金。','bb'),
  ],
  transfer:'AQo 的簡化試算也比棄牌好。回到 PKO 原解，推 32bb 比加到 9bb 好很多嗎？',
  resolution:'推比加到 9bb 只多 0.00609 個 GTOW EV 單位。A5s 卻是加到 9bb 比推多 0.05448。若時間有限，先記得把 A5s 留給較小的尺寸。',
  rule:'換阻擋牌時，先把跟注和棄牌的組數都重算。再比較兩段牌原本有多少權益，最後回到 CO 還沒回應前的決定，檢查全下和加到 9bb 的 EV。'
};

const suited=['AQs','AQo','KQs','AJs'];
const queenJack=['QJs','QJo'];
const smallQueen={
  id:'pko-cold-small-queen',title:'小盲連 QJs 都推，BTN 拿 KQs、AJs 怎麼還是棄牌？',
  focus:'AQs',holding:'AsQs',tags:[...btnTags,'AQs','AQo','QJs','QJo','KQs','AJs'],
  nodeIds:[facingSB[1],facingSB[0],...sb,...button,...opening,co[1],facingCO[1]],
  focusByNode:{[sb[0]]:'QJs',[sb[1]]:'QJs',[button[1]]:'KQs'},
  bountyStudy:btnStudy(facingSB[1],'AQs'),
  intro:'千人 PKO 剩 152 人。CO 有 24bb，開到 2bb。你在 BTN 拿 A♠️Q♠️ 加到 4.5bb。小盲有 36bb，推到 34bb。大盲和 CO 都棄牌。你剩 27.5bb，跟了就打光。剛才換到小盲，你知道他會拿 QJs 推。',
  question:'拿 AQs，你很希望他翻出 QJs。那麼換成 KQs 或 AJs，也都能壓制 QJs，這兩手能一起跟嗎？',
  feedback:'三手遇到 QJs 都有七成左右的權益。對整個推牌範圍，只有 AQs 幾乎每次都跟。最後再換回小盲，看看你拿 QJs 推，究竟有多少組 KQs 和 AJs 願意跟到底。',
  sections:[
    step('先站在 BTN，分清楚哪些牌真的走得到這裡',[
      '一般賽的 AQs 原先約有 2.33 組加到 4.5bb，遇到小盲推全部棄牌。PKO 有將近四組先加注，遇到小盲推約 99.99% 跟注。換成 AQo，PKO 也只有約兩成一跟。',
      '再看 PKO 的 KQs 和 AJs。前一輪 KQs 有約 2.35 組再加注，AJs 約 0.61 組。這批牌能走到最後的決定，可是全部棄牌。一般賽的 AJs 卻是一開始就全平跟，這個位置根本看不到它。'
    ],'BTN 先加到 4.5bb，遇到小盲推、另兩家棄牌，這手有多常跟？',()=>[
      ...both(facingSB,suited.slice(0,3),call)(),
      ['PKO AJs',call(facingSB[1],'AJs')]
    ],'一般賽 AJs 沒有先加到 4.5bb，圖中不列這一手。走到這裡才棄牌的 KQs，兩桌都有。','%','call'),

    step('只對 QJs，哪一手權益最高？',[
      '你拿 A♠️Q♠️，小盲只剩三組 QJs 可以拿。三組乘上他的 97.36%，約有 2.92 組推進來。你拿 K♠️Q♠️，同樣擋掉一張 Q。改拿 A♠️J♠️，則是擋一張 J。結果還是三組乘上同一個比例。',
      '如果兩家一起中 Q，KQs 和 AQs 都贏 QJs 的踢腳。若一起中 J，AJs 一樣有優勢。只選這個對手，KQs 的攤牌權益甚至還比 AQs 略高。'
    ],'只挑小盲的 QJs，比較 BTN 這四手的單挑權益',()=>
      suited.map(h=>[h,subset(push(sb[1],h),['QJs']).equity]),
    '每列只取小盲的同一種牌。你看不到他的底牌，下一步要數這手在整段推牌裡有多常出現。'),

    step('把那 2.92 組拿掉，還有幾成權益？',[
      '你拿 AQs 時，小盲能推的牌約 49.38 組，QJs 只占約 5.91%。若暫時把 QJs 全部拿走，其他手牌推的比例照舊，AQs 的權益從約 51.52% 降到 50.36%。',
      '拿 KQs，小盲還會拿約十組 AQ 推。遇到 AQ，兩家一起中 Q，現在換你常常輸踢腳，你對這一段約有 29% 權益。拿 AJs 一起中 A 也很麻煩，對那十組 AQ 只有約 30%。',
      '拿 AQs 呢？小盲的 AQ 被你擋到只剩約 7.65 組，對這段你的權益還有約 52%。不論假設小盲推不推 QJs，真正把這三手分開的牌，還包括小盲的 AQ。'
    ],'只算單挑攤牌，暫時拿掉小盲的 QJs 會改變多少？',()=>[
      ...suited.map(h=>[h+' 原本',percent(push(sb[1],h).eq)]),
      ...suited.map(h=>[h+' 去掉 QJs',equityWithout(push(sb[1],h),['QJs'])])
    ],'每列只扣 BTN 的底牌及指明移除的手牌。這次試算沒有改動小盲的其他決定。'),

    step('再看原解裡最接近打平的 AQo',[
      '你要補 27.5bb 打 68bb。只算籌碼，圖裡四手對整段的權益都高過 40.44%。但在這場 PKO，KQs 跟注比棄牌少約 1.274，AJs 也少約 1.089 個 GTOW EV 單位。',
      'AQo 的跟注 EV 只比棄牌多 0.00036。AQs 卻多約 0.606。小盲約有 9.46 組 55、66 推進來。AQs 對這一段約有 48% 權益，AQo 只有約 46%。碰到 AK，AQs 約 30%，AQo 只有約 26%。',
      '所以你不能只用哪一手擋到一張 Q 來選擇跟注。兩張同花底牌在好幾種對局都會多拿一些份額，合在一起就能讓這次跟注的把握大很多。'
    ],'PKO 小盲推，BTN 把剩下 27.5bb 跟進去的獎金 EV 減去棄牌',()=>
      suited.map(h=>[h,callEV(facingSB[1],h)]),
    '四列都是同一桌同一步的選擇。跟了輸掉就出局，贏了小盲還有 4bb。',ev,'call'),

    step('現在換你坐小盲，QJs 能讓 KQs 棄牌，QJo 呢？',[
      '你在小盲拿 Q♠️J♠️ 推，大盲和 CO 都棄牌。BTN 的 KQs、AJs 現在分別剩約 1.76 組和 0.46 組，沒有一組跟注。這兩手對你原本都有七成左右權益。',
      '把手裡的 J♠️ 換成 J🔷。原解的 QJo 每次都棄。現在假設你也拿它推一次，BTN 仍照原來的方式回應。KQs 和 AJs 的組數不變，仍然都棄牌。',
      '整段算下來，QJs 約能讓 BTN 棄 66.59%，QJo 約 66.50%。只有這麼一點差距，還不足以說明為什麼你應該拿 QJs 推，QJo 卻要棄牌。'
    ],'只剩 BTN 回應時，小盲換一張 J 的花色，估計 BTN 棄牌率',
    buttonFolds(facingSB[1],queenJack),
    '這裡假設 QJo 也推到 34bb。沒有估算大盲和 CO 先棄牌的機率。','%','fold'),

    step('真的跟你打光的牌，兩次都剩約五十組',[
      '逐手算回去，這兩次 BTN 都有約 49.90 組跟注。你手裡沒有 A 或 K，十六組 AK 幾乎都在。BTN 最後願意跟的牌，每三組就有一組左右是 AK。',
      '對 AKo，QJs 約有 39.15% 權益，QJo 約 35.17%。對 BTN 願意跟的 99、TT，前者約 47.48%，後者約 44.76%。就算兩手都沒擋到這幾張牌，你被跟以後的處境仍然不一樣。',
      '把約五十組都放回來，QJs 對跟注的牌約有 33.50% 權益，QJo 約 29.81%。兩次要爭的都是 68bb，相差的 3.69 個百分點，每次被跟就約差 2.51bb 的底池份額。'
    ],'小盲假設推到 34bb，對 BTN 會棄和會跟的牌各有多少權益？',
    showdown(facingSB[1],queenJack),
    '對棄牌的權益是假設發到河牌。後兩列才是大盲和 CO 棄牌，BTN 跟到底的單挑估計。'),

    step('已知大盲和 CO 都會棄，才會有這筆帳',[
      '假設你事先知道大盲和 CO 都會棄牌，暫時也不算賞金和名次獎金。BTN 若棄，你贏到加注前底池的 9bb。BTN 若跟，從你原先放的 0.5bb 再補 31.5bb，兩家打 68bb。',
      'QJs 被跟時，68bb 乘上約 33.50%，再扣 31.5bb，平均少約 8.72bb。用 66.59% 乘上 9bb，再扣掉 33.41% 乘上 8.72bb，這條線平均多約 3.08bb。換成 QJo 仍然多約 2.22bb。',
      '可是你決定推的那一刻，還有三家能跟。回放真正的小盲決定，PKO 的 QJs 推比棄多 0.03787，QJo 卻少 0.33232 個 GTOW EV 單位。這個假設適合比較兩手對 BTN 的差別，拿來決定哪些牌都能推就太樂觀。'
    ],'假設大盲和 CO 都棄牌，只算籌碼，小盲推比棄多拿多少？',
    onlyButton(facingSB[1],queenJack),
    '按未四捨五入的頻率和權益計算，只保留 BTN 這一家會跟注的情況。實際全桌的獎金 EV 要回到小盲推牌前比較。','bb'),
  ],
  transfer:'如果你不是小盲，而是在 CO 拿 QJs，有辦法照著這次的 66.59% 去算嗎？',
  resolution:'CO 只能推 24bb。兩盲已經棄牌，BTN 跟了能淘汰 CO。用這個價格重算，QJs 估計讓 BTN 棄牌約 59.03%，PKO 的 CO 幾乎每次只跟到 4.5bb。',
  rule:'看到對手能用一手弱牌推，先數這手在全下範圍裡占多少。換你推回去時，再把對方原本的加注分成會棄和會跟的兩批，別把最希望遇到的對局當成每次都會發生。'
};

export const coldBountyReplies=[kingJack,nines,bigQueen,smallQueen];
