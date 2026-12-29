import nodes from '../../data.js';
import {approachState} from '../../approach-model.js';
import {actionShares} from '../../strategy-profile.js';
import {actionOverlap} from '../../action-overlap.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure-pair.js';

const labels=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const steps=['chip','250','180','160','152'];
const digits=(x,d=2)=>+x.toFixed(d);
const percent=x=>digits(x*100);
const ev=' GTOW EV',points=' 個百分點';
const byHand=(hands,value)=>hands.map(h=>[h,value(h)]);
const timeline=(ids,value)=>ids.map((id,i)=>[labels[i],value(id)]);
const group=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);

const blind=['cold-7979-BTN-SB','cold-9648-BTN-SB','od-10237-BTN-SB','cold-11594-BTN-SB','cold-11564-BTN-SB'];
const back='cold-9648-BTN-back',jamBack='cold-9648-BTN-jam-back';
const near=suffix=>[8011,9765,10246,11623,11617].map(t=>'od-'+t+'-'+suffix);
const cutoff=near('UTG-CO'),small=near('LJ-SB');
const far=suffix=>[8026,9572,9524,11588,11601].map(t=>'od-'+t+'-'+suffix);
const vsHJ=far('HJ-CO'),button=far('UTG+1-BTN');
const openers=['i25a-UTG','t11617-UTG'];
const ends=ids=>[ids[1],ids[4]];
const vsUTG=[ends(near('UTG-HJ')),ends(cutoff),ends(near('UTG-BTN')),['cold-9765-UTG-SB','cold-11617-UTG-SB']];
const jamHands=['44','88','K9s','AKo'];

// Use the stage tool's verified first responses. Only chart builders visit
// this index. Counting an action across seats never requires a hand grid.
function responses(){
  // This comparison holds the original three tables with all 21 responses each.
  return ['near','equal','far'].flatMap(track=>{
    const {lines}=approachState(['approach',track,'SB-BTN','250','ATo','raise','chip']);
    return [...lines.values()].filter(x=>x.defence).map(({spot,points})=>{
      const series=steps.map(step=>points.find(p=>p.step===step).node);
      return {spot,series,rates:series.map(n=>actionShares(n))};
    });
  });
}

function quarter(){
  const all=responses();
  const count=predicate=>all.filter(({rates:[p,q]})=>predicate(p,q)).length;
  return [
    ['平跟減少',count((p,q)=>q.call<p.call)],
    ['棄牌增加',count((p,q)=>q.fold>p.fold)],
    ['非全下 3bet 增加',count((p,q)=>q.raise-p.raise>.005)],
    ['整體 3bet 增加',count((p,q)=>q.raise+q.jam>p.raise+p.jam)],
  ];
}

function coverage(){
  const groups=['全都比你短','身後有大碼','開池方較深','對稱碼量桌'].map(label=>({label,n:0,less:0}));
  for(const {spot,series:[,p,,,q]} of responses()){
    const [hero,opener]=spot.split('-');
    const other=q.stacks[q.positions.indexOf(opener)];
    const behind=q.stacks.slice(q.positions.indexOf(hero)+1);
    const i=other===q.depth?3:other>q.depth?2:behind.some(s=>s>=q.depth)?1:0;
    groups[i].n++;
    if(actionShares(q).fold<actionShares(p).fold)groups[i].less++;
  }
  return groups.map(g=>[g.label+'／'+g.n,g.less]);
}

const pairs=['99','TT','JJ'],aces=['A2s','A3s','A4s','A5s'];
const raised=(node,hands)=>hands.reduce((sum,h)=>sum+node.hands[h].reach*actionShares(node,h).raise,0);
function steadyRates(){
  const sample=responses().filter(({rates:[a,,,,b]})=>
    Math.min(a.raise,b.raise)>=.01&&Math.abs(a.raise-b.raise)<=.005);
  return labels.slice(1).map((label,i)=>[label,sample.filter(({series})=>{
    const a=series[0],b=series[i+1];
    return raised(a,pairs)-raised(b,pairs)>1&&raised(b,aces)-raised(a,aces)>1;
  }).length]);
}

function turnover(ids){
  const {common,lost,added}=actionOverlap(nodes[ids[0]],nodes[ids[4]],'jam');
  return [['兩邊都有',digits(common)],['減少',digits(lost)],['新增',digits(added)]];
}

function tightEquity(hand){
  const g=group('t11601-HJ',hand,'R2');
  const core=g.kept.filter(r=>['AA','KK','QQ','AKo','AKs'].includes(r.name));
  return percent(core.reduce((s,r)=>s+r.w*r.eq,0)/core.reduce((s,r)=>s+r.w,0));
}

export const approachPatterns=[
  {
    id:'approach-patterns-quarter',title:'剩 25% 時平跟變少，多出來的非全下 3bet 從哪裡來？',
    tags:['翻前','ICM','跨位置','平跟','3bet','全下','SB','BTN','ATo'],
    focus:'ATo',approachStudy:'approach/equal/SB-BTN/250/ATo/raise/chip',
    pressurePreset:{track:'equal',remaining:250,hero:6,villain:5},
    replayFrom:blind[1],nodeIds:[...blind,'cold-9648-BTN-BB',back,'cold-9648-BTN-catch','cold-9648-BTN-jam-BB',jamBack,'od-8011-HJ-SB','od-9765-HJ-SB'],
    holding:'AsTd',
    intro:'千人賽剩 250 人，八家各 30bb。BTN 開 2bb，你在小盲拿 A♠️T🔷。在這一段比賽，先檢查哪些原本想跟的牌該棄牌。但非全下 3bet 變多，未必是把原本平跟的牌拿去加注。',
    question:'小盲這時候加到 6bb 的比例明明提高了，怎麼會連同全下一起算，反而更少進攻？',
    feedback:'先看 ATo 原本怎麼打。只算籌碼的 Chip EV 解裡，十二組 ATo 全部直接推。剩四分之一時，約 97% 改加到 6bb。光是 ATo 就多了將近十二組非全下 3bet，全部來自原本直接推的牌。',
    sections:[
      {title:'先確認哪些調整可以一起學',paragraphs:[
        '8 人桌有人開到 2bb，中間都棄牌，輪到你第一次回應。先不放進大盲，因為他只要再補 1bb，跟了就能結束翻前行動。從 UTG+1 到小盲，依序可以碰到一到六個開池位置，合計二十一種對抗。',
        '拿全桌 30bb、碼量相近、兩個盲位短碼這三桌，各做一次相同的比較。每一種都把純籌碼解和剩 250 人的獎金解對起來，能加的金額也相同。每個位置組合算一次，沒有按實戰碰到的次數加權。',
        '六十三種都少跟，也都多棄牌。有六十二種對抗提高了非全下加注的比例，但其中五種是短碼小盲，加到 4bb 的比例前後都不到 0.001%。把門檻設在增加超過 0.5%，還有五十七種。',
        '36bb 的小盲面對 38bb 的 HJ，是這組比較裡的例外。從 Chip EV 到剩 250 人，小盲平跟少了約 5%，加到 7.5bb 也從 10.2% 降到 9.5%。99 原本約 78% 加到 7.5bb，其餘直接推，這時卻每次平跟。'
      ],chart:chart('從 Chip EV 到剩 25%，63 種對抗各有多少符合各項變化？',quarter,
        '第三列的「明顯增加」指非全下加注率增加超過 0.5%。最後一列把全下也算進去，只看有沒有增加。這些條件可以同時成立，四列不能相加。',['call','fold','raise','raise'],' 種',2)},
      {title:'小盲少推的牌，比多加到 6bb 的還多',paragraphs:[
        '回到對稱碼量桌的小盲。原本約 12% 會全部直接推，現在只剩約 5%。把這一塊和加到 6bb 合起來，整體 3bet 從約 21.2% 降到 19.8%。原來最容易被忽略的變化，發生在兩種加注之間。',
        '平跟也少了約 4.6%。最後多出來的棄牌，除了少跟的部分，還有兩種加注合計少掉的那一段。這是四個行動加起來等於百分之百的結果，還看不出每手牌各自去了哪裡。'
      ],chart:chart('小盲對 BTN，剩 25% 的行動率減去 Chip EV',()=>{
        const [a,b]=blind.slice(0,2).map(id=>actionShares(nodes[id]));
        return [['平跟','call'],['加到 6bb','raise'],['推 30bb','jam'],['蓋牌','fold']].map(([label,k])=>[label,percent(b[k]-a[k])]);
      },'往左的兩根分別是少跟和少推。若只注意紅色的加注，會漏掉紫色那段減得更多。',['call','raise','jam','fold'],points)},
      {title:'ATo 用 6bb 買到什麼選擇？',paragraphs:[
        '小盲已經放了 0.5bb。加到 6bb 要再放 5.5bb，還有 24bb 留著。只要大盲棄牌，BTN 想看翻牌可以補 4bb，也能加到 12bb 或直接推回來。',
        '大盲棄牌、BTN 推回來時，前面用 ATo 加到 6bb 的小盲約 82% 棄牌。偶爾跟注全下，EV 比棄牌多 0.00059 個獎金解 EV 單位。這種混合裡很小的差距，可能受求解收斂精度影響。',
        '如果一開始就推，對方一跟注，你就沒有第二次決定的機會。如果對手拿的牌連 6bb 都不願意跟，你直接推得多冒 24bb 的風險，贏到的底池卻沒有變大。'
      ],chart:chart('全桌 30bb，小盲拿 ATo 加到 6bb 的比例',()=>timeline(blind,id=>rate(id,'R6','ATo')),
        '五個階段都能加到 6bb。剩 25% 時，ATo 只有約 3% 補 1.5bb 平跟。剩 18% 時已經有 32%，剩 15.2% 時更到了 66%。同一手牌，接近錢圈時反而更常想看翻牌。','raise')},
      {title:'同樣是 BTN 願意跟，兩次跟的牌力差多少？',paragraphs:[
        '固定剩 250 人，大盲已棄牌。小盲加到 6bb，BTN 拿 A9s 全部跟注，KQo 六成多跟，其餘推回來。如果小盲直接推 30bb，這兩手全部棄牌。AJo 就不同，兩個價格都願意繼續。',
        '拿掉小盲手上的 A 和 T，照 BTN 每手進到這一步的組數和行動比例，估算兩家攤牌的勝率。這個估算沒去推測前面棄掉哪些牌。加到 6bb 留住了像 A9s 這種一起中 A 時會跟注、讓你靠踢腳拿價值的牌，也讓 KQo 有機會看到翻牌反超。',
        '圖裡只比較大盲棄牌之後，面對不同回應的牌力。沒有把這些比例當成其他人都棄牌的機率。對方只跟 6bb 時，後面還有三條街，小盲得先行動，這份勝率也未必都拿得到。'
      ],chart:chart('扣掉 ATo 後，小盲對 BTN 各段範圍的估計勝率',()=>[
        ['加 6，對方跟',percent(group(back,'ATo','C').eq)],['加 6，對方推',percent(group(back,'ATo','R30').eq)],
        ['推 30，對方跟注',percent(group(jamBack,'ATo','C').eq)]],
        '第一列和第三列都寫著對方跟注，ATo 的攤牌權益卻差了 20% 以上。直接推能打掉更多還有勝率的牌，也會打掉原本願意跟到 6bb 的弱牌。',null,'%',2)},
      {title:'整體少跟，A9s 和 66 卻多跟了',paragraphs:[
        '回到第一個決定。A9o 在剩 250 人時全加到 6bb，A9s 卻有約 93% 平跟。兩手都能把 AA 從六組擋成三組。同花能多靠強聽牌留在底池，放棄便宜看翻牌的代價就不一樣。',
        '66 在 Chip EV 解裡約九成推，現在約七成平跟。這手加到 6bb、平跟、全部直接推的 EV 其實都很接近。如果你平常更常推，這一手就算沒照著調整，損失也很小。'
      ],chart:chart('剩 250 人，加到 6bb 的 EV 減去平跟 EV',()=>byHand(['ATo','A9o','A9s','66'],h=>gap(blind[1],h,'R6','C')),
        'A9o 比較捨得放棄平跟，A9s 保留平跟的理由充分。ATo 和 66 貼近零，頻率很不一樣，實戰選錯這兩個行動的代價卻小得多。',null,ev)},
      {title:'到了剩 152 人，還能沿用多少？',paragraphs:[
        '每個獎金階段都回頭對照同桌的純籌碼解。剩 152 人，已有十八種對抗比純籌碼更常跟。光是 30bb 對稱碼量桌，就占了十一種。',
        '越靠近錢圈，其他位置也在調整。對稱碼量桌的 BTN 開到 2bb，從剩 250 人時約 45% 回到剩 152 人時約 49%。小盲一樣只要補 1.5bb，有機會遇到更多較弱的牌。其他站位的非全下 3bet 還會改尺寸，整張圖不能都用同一個原因解釋。'
      ],chart:chart('每階段的 63 種對抗，平跟比 Chip EV 少的有幾種？',()=>{
        const all=responses();
        return labels.slice(1).map((label,i)=>[label,all.filter(x=>x.rates[i+1].call<x.rates[0].call).length]);
      },'每一列都和 Chip EV 比。就算仍低於純籌碼的平跟率，也可能已經比上一階段多跟了很多。','call',' 種')},
    ],
    rule:'剩四分之一，先找哪些平跟該放掉。要決定哪些能改成加注，還得看原本的全下少了多少，跟注本身又值多少。',
    transfer:'碼量相近那桌，36bb 的 SB 對 38bb 的 HJ，也能預期少跟就多做非全下 3bet 嗎？',
    resolution:'這是唯一連非全下加注率也下降的對抗。兩次都能加到 7.5bb，小盲整體較少平跟，頻率相差約 5%。單看 99，卻從每次都加注變成每次都平跟。'
  },
  {
    id:'approach-patterns-cover',title:'籌碼比開池的人多，就能在泡沫期多打幾手嗎？',
    tags:['翻前','ICM','泡沫','非對稱碼量','風險溢價','跨位置','CO','UTG','KQo'],
    focus:'KQo',approachStudy:'approach/near/CO-UTG/152/KQo/fold/250',
    pressurePreset:{track:'near',remaining:152,hero:4,villain:0},
    replayFrom:cutoff[4],nodeIds:[...new Set([...cutoff,...openers,...vsUTG.flat(),'od-9765-HJ-SB','od-11617-HJ-SB'])],
    holding:'KsQd',
    intro:'千人賽剩 152 人，22bb 的 UTG 開到 2bb，其他人棄牌，你在 CO 拿 K♠️Q🔷。你有 24bb，單挑打光，輸了還有 2bb。先看自己身後還有哪三家能再加注。BTN 有 32bb，小盲 36bb，大盲 34bb。',
    question:'單挑打光，開池的人輸了會出局，你輸了不會。為什麼解裡 KQo 還要棄牌九成？',
    feedback:'要靠籌碼優勢多打幾手，先分清楚你能淘汰開池方，還是連後面每一家都比你短。這手三家都能從後面推你。再回頭看 UTG，前面要過這麼多人，他現在還會拿哪些牌開池？',
    sections:[
      {title:'同樣面對 22bb 的 UTG，CO 拿 KQo 從每次都加注變成常常棄牌',paragraphs:[
        '同一桌只算籌碼，KQo 大多平跟。剩 250 人，直接加到 5bb。剩 152 人，又回到可以加 5bb 的價格，卻只加了約 9%。這兩次 UTG 開的金額也一樣。',
        '剩 250 人時，加到 5bb 比蓋牌多 0.05609 個獎金解 EV 單位。剩 152 人，這個選擇比蓋牌少 0.00177，兩邊很接近。若因為前位有點強就退一步改成跟注，卻比蓋牌少 0.05891。這個代價反而比較值得留意。'
      ],chart:chart('CO 有 24bb，面對 UTG 開 2bb 拿 KQo 棄牌',()=>timeline(cutoff,id=>rate(id,'F','KQo')),
        '中間兩次可加到 4bb、4.5bb，最後回到 5bb。比較剩 25% 和剩 15.2% 這兩列，可以先排除加注尺寸不同的影響。','fold')},
      {title:'你擋住的 AK、AQ 沒變，少了哪些想遇到的牌？',paragraphs:[
        'UTG 開池頻率從剩 250 人時的 17% 縮到剩 152 人時的 9.5%。你的 K 讓 AK 從十六組少到十二組，Q 讓 AQ 也少四組。兩次扣完，這兩手都還有二十四組。',
        '接著找兩家一起中 K 或 Q，你有機會靠踢腳拿價值的牌。先挑 KJ、KT、K9 和 QJ、QT、Q9，同花、不同花都算。按每手開到 2bb 的頻率加權，這一小段從三十六組縮到不到十組。',
        '整段開池扣掉 KQo 後，從約 192 組縮到 103 組。只算你跟 UTG 直接看到河牌，估計勝率從 45% 降到 38%。如果對手遇到再加注很少放棄，連靠阻擋大牌直接收池的好處也會打折。'
      ],chart:chart('拿掉 KQo，UTG 開池裡兩批高張各剩幾組？',()=>[
        ['較小踢腳',/^[KQ][9TJ]/],['AK、AQ',/^A[KQ]/],
      ].flatMap(([label,test])=>openers.map((id,i)=>{
        const {kept}=group(id,'KQo','R2');
        return [(i?'152 ':'250 ')+label,digits(kept.reduce((s,r)=>s+(test.test(r.name)?r.w:0),0))];
      })),'原本每碰到一組 AK 或 AQ，就有約一組半踢腳較小的 K 或 Q。剩 152 人，連半組都不到。這是開池的組成，遇到加注怎麼回應還要另外看。',null,' 組',2)},
      {title:'同一個 UTG，對你和對 HJ 是兩種壓力',paragraphs:[
        '改坐 38bb 的 HJ。你一樣可以讓 UTG 出局，但輸給他還剩 16bb。後面的 CO、BTN 和兩個盲位也全都比你短。這跟拿 24bb 只多對手兩個大盲，打輸以後的處境差很多。',
        '用獎金模型估計兩人等額對押，先不算盲注和前注，打平需要在五成以上多出的勝率，叫風險溢價。這裡一律從回應者看 UTG。剩 250 人到剩 152 人，CO 的溢價增加，HJ 的反而降低。',
        '剩 152 人，HJ 拿 KQo 約七成加到 4.5bb。比蓋牌只多 0.00085，差距也可能受求解精度影響。這次連價格都比 CO 便宜，光看兩家的溢價不能推回準確的加注率，更不能拿來直接加在底池賠率上。'
      ],chart:chart('和 22bb 的 UTG 打光，打平比只算籌碼多需要多少勝率？',()=>['CO','HJ'].flatMap(seat=>{
        const {points}=approachState(['approach','near',seat+'-UTG','152','KQo','fold','250']);
        return ['250','152'].map(step=>{
          const {table,node}=points.find(p=>p.step===step);
          return [seat+' 剩 '+step,percent(pair(table,node.positions.indexOf(seat),0).rp)];
        });
      }),'兩家跟 UTG 打光都有機會淘汰他。多問一句輸給 UTG 後還有幾個大盲，就能看出錢圈越來越近，兩家的壓力怎麼往相反方向走。',null,points,2)},
      {title:'把還能淘汰你的人都算進來',paragraphs:[
        '每桌選二十一種站位，都由一人開到 2bb，中間全部棄牌，大盲防守另算。先看兩桌非對稱碼量。你比開池方深的十九種裡，十一種連身後所有人都比你短，另外八種後面至少還有一個更大的籌碼。',
        '從剩 250 人到剩 152 人，前十一種全部少蓋牌，後八種只有三種。若再要求非全下加注和推牌金額都不變，兩邊各剩三種，前者三種都少棄牌，後者三種都多棄牌。',
        '相同價位的例子很少，兩組的位置也不同。還有二十一種對稱碼量對抗，明明大家都能讓你出局，卻也全都比剩 250 人少棄牌。這個分類能提醒你回頭看身後，不足以單獨預測哪一手要入池。'
      ],chart:chart('從剩 25% 到 15.2%，各組有幾種對抗減少棄牌？',coverage,
        '標籤斜線後是該組的對抗總數。前兩列才是你比開池方深的情況。每張桌的每種站位都只算一次，和比賽裡發生幾次無關。','fold',' 種',2)},
      {title:'後面還有大籌碼，BTN 仍然可以多打',paragraphs:[
        '回到 UTG 開池這一桌。BTN 有 32bb，後面的 36bb 和 34bb 都能淘汰他。照剛才的分類，BTN 跟 CO 同一組，實際上兩邊的棄牌率卻往不同方向走。',
        'BTN 若跟進去，後面只剩兩家。即使盲位也跟，看翻牌還是最後行動。如果改成加注，尺寸又從 6bb 降到 4.5bb。剩 152 人，BTN 的 KQo 約 97% 加到 4.5bb，跟注卻比蓋牌少 0.00433。能繼續打，不代表要挑跟注。',
        '還有一種值得留意的情況。在這 23 種對抗裡，有七種雖然開池者比自己深，防守方卻少棄牌。36bb 的 SB 面對 38bb 的 HJ，從剩 250 人到 152 人，HJ 開池從約 29% 增到 39%，SB 平跟也從約 11% 增到 19%。後面只剩 BB，而且他的 34bb 還比 SB 短。'
      ],chart:chart('同一桌面對 UTG，剩 152 人的棄牌率減去剩 250 人',()=>vsUTG.map(([p,q])=>
        [nodes[q].actor,percent(actionShares(nodes[q]).fold-actionShares(nodes[p]).fold)]),
        '只有 CO 更常蓋。BTN 是值得保留的反例，身後兩家都能淘汰他，他仍有位置、較便宜的加注和輸給開池方後還能留下的 10bb。','fold',points)},
    ],
    rule:'先數輸給開池方還剩多少，再看身後能淘汰你的有幾家。最後把對手實際開的牌和能用的加注尺寸放回來。',
    transfer:'如果連開池的人都比你多，從剩 250 人到 152 人，一定更常蓋嗎？',
    resolution:'那二十三種對抗裡有七種反而少蓋。像 36bb 的小盲對 38bb 的 HJ，身後只剩更短的大盲，HJ 開池從約 29% 擴到 39%，小盲平跟從約 11% 升到 19%。'
  },
  {
    id:'approach-patterns-shape',title:'加到 7bb 的比例還是 9%，怎麼從 TT 變成 A2s？',
    tags:['翻前','ICM','泡沫','非對稱碼量','3bet','極化','A2s','A5s','TT','SB','LJ'],
    focus:'A2s',approachStudy:'approach/near/SB-LJ/152/A2s/raise/chip',
    pressurePreset:{track:'near',remaining:152,hero:6,villain:2},
    replayFrom:small[4],nodeIds:[...small,'t11617-LJ','od-11617-UTG+1-LJ','od-11617-LJ-CO'],
    holding:'As2s',
    intro:'千人賽剩 152 人，28bb 的 LJ 開到 2bb，其他人棄牌，你在小盲拿 A♠️2♠️。你有 36bb，大盲 34bb。這一手幾乎都加到 7bb。只看整體加注率，你可能以為和純籌碼的打法差不多。',
    question:'兩邊都大約有 9% 加到 7bb。要是直接沿用原本那張範圍表，會把哪些牌放錯地方？',
    feedback:'下次遇到兩張看起來差不多的表，可以先掃兩個地方。對角線上的 99、TT、JJ 還有多少在加？靠近角落的 A2s 到 A5s 又多了幾組？這桌有些中對子改成平跟，空出來的位置剛好有小同花 A 進來。挑哪一張小牌，還得再拆開看。',
    sections:[
      {title:'先確認比的是同一個價格',paragraphs:[
        '五次都是 LJ 開到 2bb，小盲可以再補 1.5bb、加到 7bb，或直接推到 34bb。自己雖然有 36bb，但還沒棄牌的對手裡，碼量最多的是 34bb 的大盲。若大盲蓋牌、只剩 LJ 跟注，最多就打到 28bb。',
        '從純籌碼到剩 152 人，非全下加注率差不到 0.5%。換成 A2s 這手牌，卻從大約九成平跟變成幾乎全加。每次加注都是到 7bb，不能用變便宜了來解釋。'
      ],chart:chart('36bb 的小盲面對 LJ，整體加到 7bb 的比例',()=>timeline(small,id=>rate(id,'R7')),
        '從第一列到最後一列，整體多了大約六組加注。只要有些手牌進來、另一些手牌出去，就算總數接近，實際換掉的牌也可能遠超過六組。','raise')},
      {title:'把最容易混在一起的兩段拆開',paragraphs:[
        '99、TT、JJ 一共有十八組，A2s 到 A5s 共十六組。把每手到這裡的組數乘上加到 7bb 的頻率再加總。像 TT 在純籌碼解裡有約 97% 加到 7bb，六組就貢獻了約 5.84 組。',
        '剩 152 人，TT 只剩約 0.10 組加注。同時 A2s 幾乎四組全進來，A3s 再進來約三組。最上面還有 AA、KK、QQ 和 JJ。強端保留，另一端用一些不太想跟的牌加注，中間不少適合攤牌的牌留下來跟。這就是這裡說的極化。'
      ],chart:chart('兩批手牌裡，有幾組用來加到 7bb？',()=>[
        ['99 至 JJ',pairs],['小同花 A',aces],
      ].flatMap(([label,hands])=>[0,4].map(i=>[(i?'剩 152 ':'純籌碼 ')+label,digits(raised(nodes[small[i]],hands))])),
        '中對子少加了八組多，小同花 A 多加了約六組半。兩個數字不用相等，這段加注還有其他高張、同花牌一起進出。','raise',' 組')},
      {title:'加注率相近的八種對抗，也都有這個現象嗎？',paragraphs:[
        '三桌各二十一種面對 2bb 開池的站位，先排除大盲。比較純籌碼和剩 152 人，兩邊非全下加注率都至少有 1%，且相差不超過 0.5% 的才挑出來。六十三種裡有八種符合。門檻只為了挑出用得夠多、總量看起來又很像的範圍。',
        '把這八種從頭追一次。每一站都跟同桌純籌碼比，同時符合「99 到 JJ 少加超過一組、小同花 A 多加超過一組」才算。剩 250 人時只有兩種，剩 160 人和剩 152 人，八種全都看到了。',
        '這是看過兩端的比例才挑出的八種，不能拿來預測下一桌。若把其他五十五種也放回來，到剩 152 人，六十三種裡有三十八種符合。尤其在盲位短碼桌，二十一種只有一種同時出現這兩個變化。'
      ],chart:chart('固定這 8 種對抗，各階段有幾種同時符合兩個條件？',steadyRates,
        '這八種都來自對稱碼量桌和碼量相近的桌。只有三種在純籌碼和剩 152 人提供相同的加注價格，下面拿這三種檢查能不能連選牌也一起記。',null,' 種',2)},
      {title:'回到小盲，少加的口袋對還能不能打？',paragraphs:[
        '99 和 TT 現在幾乎都補 1.5bb。用 99 加到 7bb，比平跟少了約 0.163 個獎金解 EV 單位。換成 TT 只少 0.00029。兩手牌在跟注表裡看起來一樣，TT 卻接近兩邊都可以。',
        'LJ 拿 66、77、88 都會開池。先跟能讓較小的對子留下來，也留住一些像 KJo、QJs 隨時可能反超的牌。JJ 對這些帶 J 的高張就更放心，還能壓住 99、TT。解裡到了 JJ，整手回到 7bb 那邊。'
      ],chart:chart('剩 152 人，小盲面對 LJ 平跟的比例',()=>byHand(['99','TT','JJ','QQ'],h=>rate(small[4],'C',h)),
        '把 TT 換成 JJ，小盲補 1.5bb 平跟的比例從約 98% 降到零。拿到中對子想靠加注保護，先確認這手平跟原本有多賺。','call')},
      {title:'A5s 連加注的 EV 都比較高，怎麼還是選 A2s？',paragraphs:[
        'A2s 和 A5s 同樣擋住三組 AA、四組 AK。若只算對 LJ 整段開池的單挑攤牌勝率，A5s 約 43%，A2s 約 42%。單看加到 7bb 的 EV，A5s 有 0.03312，也比 A2s 的 0.02836 高。',
        '關鍵在另一條路。A5s 平跟有 0.04776，拿它去加注犧牲得更多。A2s 平跟只有 0.02028，換成加注反而提高。即使用同樣一張 A 去擋大牌，也得看手裡另一張牌原本能拿來做什麼。',
        '拿到 A3s 則介於兩者之間。約七成三加注，加注和平跟只差 0.00013。接近零的細微排序會受求解收斂影響，不需要把七成三當成精準分界。'
      ],chart:chart('四手同花 A，加到 7bb 的 EV 減去平跟 EV',()=>byHand(aces,h=>gap(small[4],h,'R7','C')),
        'A2s 比較值得加，A5s 比較值得跟。兩手都還有正的平跟價值，拿來當作極化範圍弱端的牌，原本也可能有別的獲利打法。',null,ev,2)},
      {title:'三種價格沒變的對抗，A5s 扮演完全不同的角色',paragraphs:[
        '把剛才那八種裡，兩端能用同樣尺寸的三種拿出來。LJ 對 UTG+1、CO 對 LJ，都是前後都能加到 5bb。小盲對 LJ，則是兩次都能加到 7bb。',
        'LJ 跟 CO 都要花 2bb 平跟，後面也還有好幾家。剩 152 人，CO 拿 A5s 跟注的 EV 比棄牌低 0.00243，加到 5bb 卻多 0.00246。小盲補 1.5bb、只剩大盲還沒行動，平跟這個選項就值得保留。',
        '換到 24bb 的 CO，面對同一個 LJ，A5s 約 94% 加到 5bb，A2s 卻每次棄牌。A2s 加到 5bb 仍比棄牌少約 0.007 GTOW EV。知道一手牌不適合平跟，還要再確認 3bet 有沒有比棄牌好。'
      ],chart:chart('剩 152 人，三種對抗拿 A5s 做非全下 3bet',()=>[
        ['LJ 對 UTG+1',rate('od-11617-UTG+1-LJ','R5','A5s')],['CO 對 LJ',rate('od-11617-LJ-CO','R5','A5s')],
        ['SB 對 LJ',rate(small[4],'R7','A5s')]],
        '三個例子都是小同花 A 合計加得更多，輪到 A5s 卻從幾乎全加到幾乎全部跟注。可以一起學的是怎麼挑牌，具體的踢腳得跟著位置換。','raise')},
    ],
    rule:'看到相近的 3bet 率，先拆口袋對和小同花 A，再把每手加注的 EV 和平跟比一次。想挑哪一手加，別只排加注 EV。',
    transfer:'如果這次在 CO，面對 28bb 的 LJ 開池，A5s 和 A2s 能一起加到 5bb 嗎？',
    resolution:'剩 152 人時，24bb 的 CO 幾乎都拿 A5s 加，A2s 卻幾乎都蓋。A2s 連加到 5bb 都比蓋牌少 0.00709。平跟不划算時，仍得確認加注有沒有贏過蓋牌。'
  },
  {
    id:'approach-patterns-jam',title:'全下率都在 5% 附近，怎麼 44 改推，88 卻留下來跟？',
    tags:['翻前','ICM','泡沫','非對稱碼量','全下','有效籌碼','CO','HJ','44','88','K9s','AKo'],
    focus:'44',approachStudy:'approach/far/CO-HJ/152/44/jam/chip',
    pressurePreset:{track:'far',remaining:152,hero:4,villain:3},
    replayFrom:vsHJ[4],nodeIds:[...vsHJ,'t11601-HJ',button[0],button[4]],
    holding:'4s4c',
    intro:'千人賽剩 152 人。HJ 有 25bb，開到 2bb。你在 CO 有 40bb，拿 4♠️4☘️，後面還有 20bb、10bb、15bb。先看還沒蓋牌的人。這一手只要推到 25bb，就能讓所有對手面對全下。',
    question:'如果推的比例跟只算籌碼時幾乎相同，可以照著原本那段範圍打嗎？',
    feedback:'先拿兩手牌試。Chip EV 解裡 44 大多跟，88 幾乎都推。現在 44 約 96% 推，88 約 97% 跟。要看兩段全下範圍像不像，得先查原本拿去推的手牌，究竟有幾組留下來。',
    sections:[
      {title:'挑全下率接近的例子，先排掉兩邊都不太推的',paragraphs:[
        '拿三桌各二十一種開到 2bb 的首輪對抗，排除大盲防守。純籌碼和剩 152 人，兩端全下比例都至少有 1% 的共十三種。再挑出兩端相差不超過 0.5% 的，只剩兩種。',
        '這手最方便比較。兩邊都是 HJ 開 2bb，CO 可以跟、加到 5bb 或推到 25bb。若只有 HJ 跟，輸了還有 15bb，HJ 輸了就出局。如果只有 BTN 跟注，超出的 5bb 還會退回來。',
        '中間三個階段照樣可以推到 25bb，但各自連 0.01% 都不到。剩 180 人和 160 人，非全下 3bet 可以加到 4.5bb。從第一列跳到最後一列，會錯過一整段很少全下的時期。'
      ],chart:chart('40bb 的 CO 對 25bb 的 HJ，推到 25bb 的整體比例',()=>timeline(vsHJ,id=>
        digits(100*nodes[id].actions.find(a=>a.jam).freq,4)),
        '中間三列出現推牌的機會都太少。要學 25bb 的範圍怎麼建構，先比較兩端都有足夠牌量、又能選同樣尺寸的情況。','jam')},
      {title:'兩段各六十幾組，重疊多少？',paragraphs:[
        '先把每手能拿到的組數乘上全下比例。純籌碼時 88 約 95% 推，差不多是 5.69 組。剩 152 人只剩 0.03% 推，連百分之一組都不到。兩邊取較小的數字當作保留，其他就算減少。',
        '44 則反過來。原本幾乎不推，現在六組裡有約 5.76 組推。每一手都這樣算完，就可以把原本的 64.76 組和現在的 65.86 組拆開。',
        '原本全下的牌量，兩邊都有的只占約 36%。這裡算的是同一手牌重疊了多少比例，沒有假設混打時一定挑同一組花色。'
      ],chart:chart('從 Chip EV 到剩 152 人，CO 推牌的組數怎麼變？',()=>turnover(vsHJ),
        '減少和新增都超過四十組，兩邊一抵銷，淨增加才一組左右。只背最後那個百分比，會把換掉的四十幾組一起漏掉。','jam',' 組',2)},
      {title:'44 比 88 弱，為什麼反而想先收池？',paragraphs:[
        '固定剩 152 人，HJ 開到 2bb 的比例約 29%。把自己的牌拿掉，按對方每手開池的比例加權，先估算雙方直接攤牌的結果。',
        '對方拿 QJo，翻牌只要出一張 Q 或 J，兩手小對子都可能被超車。換成他拿 66 或 77，44 早就落後，88 卻還壓著他。88 如果能便宜看翻牌，有機會繼續從較小的對子拿到價值。',
        '推能一次逼走一部分還有機會反超的高張。若推完讓一些更小的對子也跑了，88 同時失去了一批喜歡遇到的對手。要知道實際逼走了哪幾手，還需要 HJ 和後面三家的回應。',
        '從 44 往上找，66、77 這次都平跟。推到 25bb 分別比平跟少約 0.010 和 0.012 GTOW EV。中對更有機會在翻後領先對方的低對子，先讓所有人棄牌的好處就小一些。'
      ],chart:chart('剩 152 人，CO 對 HJ 整段開池的單挑估計勝率',()=>byHand(jamHands,h=>percent(group('t11601-HJ',h,'R2').eq)),
        '88 和 AKo 的攤牌勝率最高，卻很少推。用一手牌對整段開池的勝率排序，會把留下較弱手牌的價值看反。')},
      {title:'如果只剩 QQ 以上和 AK 願意跟注呢？',paragraphs:[
        '先把 BTN 和兩個盲位都設成棄牌，再假設 HJ 只拿 QQ、KK、AA、AK 跟注。這是刻意選來比較的窄範圍。拿 44 或 88 都沒擋到這四手，對方各有約三十四組可以跟注全下。',
        '44 跟 88 面對這批強牌的勝率就很接近了。碰到 AK，兩手都要躲 A 和 K。碰到更大的口袋對，兩手都常常得靠補到三條才翻得回來。',
        'K9s 又不一樣。拿走一張 K，少三組 KK、四組 AK，對方剩約二十七組。K9s 在原解裡全部直接推，被這批強牌跟注的估計勝率卻只有約四分之一。要是對手連比這裡更寬的牌都跟注全下，除了重算被跟勝率，也要重新估計還能直接收池幾次。'
      ],chart:chart('試算只由 HJ 拿 QQ 以上和 AK 跟注，CO 的估計勝率',()=>byHand(jamHands,tightEquity),
        '剛才對整段開池，88 的權益比 44 高約 7%。對手只拿這批強牌跟注時，兩手的權益差不到 1%。對方願意跟注的牌一變，兩手的相對優勢也會變。',null,'%',2)},
      {title:'哪一手不推，代價才真的大？',paragraphs:[
        '回到原解。全下 25bb，HJ 要再補 23bb。加到 5bb，HJ 若想看翻牌只要再補 3bb。拿 AKo 的時候，讓對手的 AJ、KQ 有機會繼續，兩人一起中頂對就能靠踢腳拿價值。這是拿 AKo 只加到 5bb 的好處之一。',
        '44 全下的 EV 比跟注高 0.00033 個獎金解 EV 單位。就算全下頻率高達九成六，這兩個動作仍非常接近，細微排序可能有收斂誤差。AKo 卻是加到 5bb 比推明顯好，十二組在這份解都選加到 5bb。'
      ],chart:chart('剩 152 人，推 25bb 的 EV 減去最好的其他選擇',()=>byHand(jamHands,h=>{
        const n=nodes[vsHJ[4]];
        const alternatives=n.actions.filter(a=>!a.jam);
        return Math.min(...alternatives.map(a=>gap(vsHJ[4],h,'R25',a.code)));
      }),'前三列用全下 EV 減去平跟 EV，AKo 則減去加到 5bb 的 EV。44 的兩條路接近打平，K9s 才是這幾手裡推牌優勢最明顯的。',null,ev)},
      {title:'另一個全下比例很像的例子，保留的牌多得多',paragraphs:[
        '還記得最開始的兩種對抗嗎？另一種也在這桌。50bb 的 UTG+1 開到 2bb，20bb 的 BTN 只算籌碼時約 6.58% 推，剩 152 人約 6.28% 推。',
        '原本約八十七組全下，保留約六十二組，接近七成。還是有變化，像 AJo 從約一組半增加到十二組，A4s 從接近四組降到零。這次非全下 3bet 也從 4.5bb 改成 5bb，別把所有調整都算到獎金壓力上。'
      ],chart:chart('同樣比較兩端，20bb 的 BTN 對 UTG+1 推牌組數',()=>turnover(button),
        '這次兩邊都有的組數，超過減少和新增的總和。先看保留比例，再決定要挑幾手邊緣牌調整，還是連整段推牌都得重新整理。','jam',' 組')},
    ],
    rule:'全下率接近，先看有效籌碼和替代尺寸，再把進出的手牌拆開。最後比較推牌和其他最佳選擇差多少 EV。',
    transfer:'如果實戰只記得 44 常推，能順便把 66、77 都推下去嗎？',
    resolution:'這桌剩 152 人，66、77 都是平跟。推到 25bb 分別比跟少 0.01025 和 0.01222。拿更大的口袋對多了一個理由留下來看牌，未必更想讓大家現在就蓋。'
  },
];
