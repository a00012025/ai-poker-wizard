import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handFrequency} from '../../hand-classes.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {versus,percent,shareOf} from '../core/defence-ranges.js';
import {premium,points,ev,combos} from '../final/seat-evidence.js';

const seven=[0,1,3],six=[2,4];
const tables=[8011,9765,10246,11623,11617],stage=['chip','250','180','160','152'];
const label=i=>i===0?'Chip EV':stage[i]+' 人';
const prefixes=['s17657','i25a','t10246','t11623','t11617'];
const size=i=>seven.includes(i)?7:6;
const blind=i=>prefixes[i]+'-BB-CO';
const cutoff=i=>'fu-'+tables[i]+'-CO-BB-R'+size(i);
const jam=i=>i===0?'RAI':'R24';
const allIn=i=>cutoff(i)+'-'+jam(i);
const half=i=>cutoff(i)+'-R12';
const last=i=>half(i)+'-R24';
const round=(x,digits=2)=>+x.toFixed(digits);
const byStage=(group,measure)=>()=>group.map(i=>[label(i),measure(i)]);
const holding=(i,hand,code=jam(i))=>versus(cutoff(i),hand,code);
const risk=group=>()=>group.flatMap(i=>[
  [label(i)+' BB',premium(tables[i],7,4)],[label(i)+' CO',premium(tables[i],4,7)]
]);

function total(id,code,digits=2){
  const n=nodes[id],j=n.actions.findIndex(a=>a.code===code);
  return round(Object.entries(n.hands).reduce((s,[h,d])=>s+comboWeight(h,d,j),0),digits);
}

function evidence(group,reply,focus,tags,metric='call'){
  const i=group.at(-1),price=reply===half?'12':'24-jam';
  const nodeIds=[reply(i),...group.slice(0,-1).map(reply),
    ...group.map(cutoff),...group.map(blind),...group.map(j=>prefixes[j]+'-CO')];
  if(reply===half)nodeIds.push(...group.map(last));
  return {nodeIds,focus,tags:['ICM','千人賽','泡沫期','翻前','CO','BB','24bb','34bb','非對稱碼量','4bet',focus,...tags],
    pressurePreset:{track:'near',remaining:+stage[i],hero:7,villain:4},
    approachStudy:['approach','near','BB-vs-CO-2-'+size(i)+'-'+price,stage[i],focus,metric,stage[group.at(-2)]].join('/')};
}

const under=['22','33','44','55','66','77','88','99'],over=['JJ','QQ','KK','AA'];
function countIn(group,subset){
  return round(group.kept.reduce((s,r)=>s+(subset.includes(r.name)?r.w:0),0));
}

const tens={
  id:'cutoff-cover-seven',title:'大盲加到 7bb，TT 每次都跟注全下，怎麼有時只剩零點一組？',
  ...evidence(seven,allIn,'TT',['Chip EV','AQo','A8o','跟注全下']),holding:'TsTd',
  intro:'千人賽剩 160 人。你在大盲有 34bb，拿 T♠️T🔷。CO 有 24bb，開到 2bb，BTN 和小盲棄牌。你加到 7bb，CO 推回 24bb。把這一手放到剩 250 人時，八家的籌碼分布和行動都保持不變。',
  question:'兩次遇到全下，TT 都跟。為什麼剩 160 人時，CO 卻比較少碰上你拿 TT 跟到底？',
  feedback:'回到你還沒加注的那一刻。剩 250 人，六組 TT 都加到 7bb。剩 160 人，有三組多先選了平跟。只算籌碼時，TT 幾乎都選擇直接推，最後留下來跟注全下的組數反而最少。',
  sections:[
    {title:'已經放了 7bb，還要冒多大的風險？',paragraphs:[
      '從 UTG 到大盲，三份解的籌碼都是 22、26、28、38、24、32、36、34bb。CO 把 24bb 推進來，連同你的 7bb、小盲的 0.5bb 和前注 1bb，底池已經有 32.5bb。',
      '棄牌還剩 27bb。跟注要補 17bb，爭取最後的 49.5bb。只算籌碼，打平需要分到約 34.34%。跟輸還有 10bb，跟贏則能淘汰 CO。',
      '從只算籌碼到剩 160 人，大盲的跟注全下率從六成多降到三成多。這個百分比要從你已經加到 7bb、看到 CO 全下才開始算。'
    ],chart:chart('CO 推回 24bb，大盲有多常補 17bb？',byStage(seven,i=>rate(allIn(i),'C')),
      '固定已經走到這一步，三次拿 TT 都是 100% 跟注。圖上把大盲的其他底牌也一起算進來。','call')},
    {title:'拿到六組 TT，第一步就分成三路',paragraphs:[
      '先算剩 160 人這桌。約 58% 平跟開池，約 28% 加到 7bb，另外約 14% 直接推到有效的 24bb。六組乘上 27.62%，只有約 1.66 組能再看到 CO 全下。',
      '剩 250 人時六組都會走這條線。只算籌碼剛好是另一個極端，98.21% 直接推，只留 1.79% 加到 7bb。這是六組乘上 1.79%，得到 0.1074 組。',
      '所以坐在 CO 拿 99，面對大盲加到 7bb，先前消失的 TT 可能已經推了，也可能是只跟。要分清楚這兩種情況，不能只查最後的跟注表。'
    ],chart:chart('拿 TT 加到 7bb，遇到 CO 推也會跟的組數',byStage(seven,i=>nodes[allIn(i)].hands.TT.reach),
      '每手 TT 都有自己的花色，零點一組代表加權後的份量。這裡只看大盲自己的動作，沒有乘上 CO 拿到手牌和推回來的機率。','call',combos)},
    {title:'從 250 人到 160 人，少跟的八組牌在哪裡？',paragraphs:[
      '打開兩桌的跟注明細。JJ 到 AA、AKs、AKo 和 AQs 都會加到 7bb 再跟到底，加起來剛好 44 組。跟注的組數差在剩下幾手。',
      'TT 從六組變成 1.66 組。AQo 從 5.18 組變成 2.11 組。兩手只要曾加到 7bb，遇到全下都跟。最後少的約 0.70 組是 AJs，剩 160 人時已經不加到 7bb。',
      '大盲拿來加到 7bb 的總量反而從約 121 組增加到 133 組。光是 A4o，剩 250 人時沒有用它加到 7bb，剩 160 人多放進約 8.70 組，碰到全下都棄。'
    ],chart:chart('大盲加到 7bb 後會跟注全下的組數',byStage(seven,i=>total(allIn(i),'C')),
      '逐手用到達組數乘跟注率再相加。三桌各有不到 0.06 組極少加注的牌沒有最後一步明細。圖中不替這些牌指定動作。','call',combos)},
    {title:'換你拿 TT，還能遇到幾組更小的口袋對？',paragraphs:[
      'CO 開到 2bb 遇上大盲加注，剩 250、160 人時都約有 31% 推。但原本拿來開到 2bb 的牌少了，最後用來推的約 128 組也縮到 92 組。',
      '例如 55，剩 250 人有將近六組推，剩 160 人只有約千分之一組。換成 88，兩次卻都還有四組以上。你拿兩張 T，這兩手都沒擋到。',
      '把 J 以上的口袋對也算進來。你原本碰上較小的對子還比大對子多一點，現在變成碰上大對子的機會幾乎是小對子的兩倍。'
    ],chart:chart('大盲拿 TT，CO 全下的口袋對還剩幾組？',()=>seven.flatMap(i=>[
      [label(i)+' 較小',countIn(holding(i,'TT'),under)],[label(i)+' 較大',countIn(holding(i,'TT'),over)]]),
      '從 CO 每手能開到 2bb 的組數出發，再乘推到 24bb 的比例。圖裡略過與你同點數的 TT，算整段權益時要加回去。','jam',combos)},
    {title:'小對子少了一半，TT 還能領先哪些牌？',paragraphs:[
      '剩 160 人，扣掉你的兩張 T，對方推的約 84.20 組裡，還有整整十六組 AK。這兩張高牌都有機會成對反超，你卻不用像對上 JJ 那樣，常常得再找到一張 T。',
      '先估計 TT 單挑對手每一手牌的攤牌權益，再按扣牌後的組數加權平均。TT 對這批全下還能拿到約 52.35% 的底池。這裡沒有推算前面的人棄掉了哪些牌，也沒把名次獎金換成籌碼。'
    ],chart:chart('扣掉大盲的 TT，對 CO 整段全下範圍的估計權益',byStage(seven,i=>percent(holding(i,'TT').eq)),
      '剩 250 人時約 56.76%。即使遇到同樣的 17bb 價格，面對的牌也變了。',null)},
    {title:'整體跟得少，代表你更怕輸嗎？',paragraphs:[
      '先想像兩人各拿 24bb 打光，不算死錢也沒有平手。輸掉這份籌碼少掉的獎金期望，除以贏到同額籌碼多出的獎金期望，叫泡泡係數（BF）。剩 160 人時，大盲對 CO 是 1.251，反過來是 1.850。',
      '從大盲看，假設贏一次多拿一份，輸一次就少 1.251 份。要贏 1.251 ÷ 2.251，約 55.57% 才打平。比五成多出的約 5.57 個百分點，就是這次等額對押的風險溢價（RP）。',
      '大盲承擔的這項風險還比剩 250 人時低。實際上你已經加到 7bb，現在只決定剩下的 17bb，不能拿 55.57% 去否決剛才的 52.35%。回到同一手 TT 的決策，跟注比棄牌多約 1.21 個 GTOW EV 單位。'
    ],chart:chart('兩家等額打光，從各自座位看風險溢價',risk([1,3]),
      '每一列以標示的玩家為主角。CO 輸了就出局。大盲輸了還有 10bb，這兩個方向的變化並不相同。',null,points)},
    {title:'只算籌碼，哪幾手才真的在跟注邊緣？',paragraphs:[
      '回到 Chip EV。A7o 和 A8o 都有不到一組加到 7bb。面對全下，A7o 每次都棄，A8o 卻有 27.51% 跟注。把 A8o 全跟和全棄，照這份解列出的 EV 只差約 0.003bb，可能受收斂精度影響。',
      '反而是 JTs，約 3.82 組加到 7bb，遇推全跟。單挑模擬估計有 38.80% 權益，用 49.5bb 乘這個比例再減 17bb，約多拿 2.2bb。回頭看原解也很接近。',
      '所以先把 JTs 的跟注認出來，比把 A8o 的混合頻率背到個位數更實用。換到剩 160 人，JTs 在大盲第一步已經全都平跟開池，連這道選擇題都不會遇到。'
    ],chart:chart('Chip EV，大盲跟注全下比棄牌多幾個大盲？',()=>['A2o','A7o','A8o','JTs'].map(h=>[h,gap(allIn(0),h,'C','F')]),
      '這裡讀的是原解的籌碼 EV。前面的攤牌模擬只作估計，無法替極靠近零的手牌決定跟注比例。',null,'bb')},
  ],
  rule:'先從第一步加注的組數找起。遇到全下都跟的牌，仍可能因為先前改成平跟或直接推，最後少掉好幾組。',
  transfer:'剩 160 人，CO 拿 99 考慮全下。你發現大盲只有約 1.66 組 TT 會加到 7bb。能把 JJ 也打同樣折扣嗎？',
  resolution:'不能。六組 JJ 都會加到 7bb 並跟注全下。TT 先分給平跟和直接推，JJ 卻把全部組數留在這條路上。',
};

const sixes={
  id:'cutoff-cover-six',title:'大盲加到 6bb，怎麼跟注全下的頻率降低，跟的牌卻多了？',
  ...evidence(six,allIn,'AQs',['A4o','A7o','跟注全下','風險溢價']),holding:'AsQs',
  intro:'千人賽剩 152 人。CO 有 24bb，開到 2bb。BTN 和小盲棄牌，你在大盲有 34bb，拿 A♠️Q♠️ 加到 6bb，CO 推回 24bb。把這一手和剩 180 人時放在一起看，八家的位置、籌碼和加注尺寸都相同。',
  question:'兩次你都拿 AQs 跟注全下。從剩 180 人到 152 人，大盲的整體跟注率降低，是哪些牌不願意跟了？',
  feedback:'先別急著找棄牌。把兩份跟注範圍換算成組數，你會發現這次大盲多跟了三組以上。問題出在他先前用更多牌加到 6bb。',
  sections:[
    {title:'少加了 1bb，現在要多補 1bb',paragraphs:[
      '先確定自己上一步加了多少。CO 推到 24bb，你放了 6bb，小盲和前注合計 1.5bb。眼前有 31.5bb，再補 18bb 爭取 49.5bb。只算籌碼，打平需要約 36.36% 的攤牌權益。',
      '如果先前加到 7bb，現在只要補 17bb。雖然跟完的底池同樣大，決定跟不跟的那一刻卻差了 1bb。這裡只比較加到 6bb 的兩桌。兩次棄牌都還有 28bb，跟輸剩 10bb，跟贏有 59.5bb。'
    ],chart:chart('大盲已加到 6bb，遇到 CO 推 24bb 的跟注率',byStage(six,i=>rate(allIn(i),'C')),
      '每一桌都從大盲加到 6bb 的牌開始算。剩 152 人時，大約每三次跟一次。','call')},
    {title:'以前直接推的 AKo，現在先加到 6bb',paragraphs:[
      'AKo 有十二組。剩 180 人時，兩組多直接推到有效的 24bb，約 9.66 組加到 6bb。剩 152 人，直接推的只剩 0.18 組，另外 11.82 組全部加到 6bb。CO 再推，兩桌留下的 AKo 全都跟。',
      'JJ 也有約 0.69 組從直接推改成加到 6bb 再跟注全下。光是 AKo 和 JJ，就替你多找到了約 2.85 組。再看 TT，剩 152 人時有 0.612 組加到 6bb 再跟，剩 180 人時只有 0.0012 組加到 6bb，後一步沒有這手的明細。',
      '兩桌有明細的跟注相差約 3.35 組。即使剩 180 人那桌所有沒列在最後一步的牌都會跟注，也只多約 0.13 組。跟注率會下降，是因為最初加到 6bb 的牌多了約 27 組。'
    ],chart:chart('大盲加到 6bb 的組數，其中幾組還會跟注全下？',()=>six.flatMap(i=>[
      [label(i)+' 加到 6',total(blind(i),'R6')],[label(i)+' 再跟',total(allIn(i),'C')]]),
      '加注組數按第一步逐手加總。再跟只計有最後一步明細的牌，兩桌分別缺約 0.13 和 0.02 組。',['raise','call','raise','call'],combos)},
    {title:'大盲拿 A4o 加注，遇到全下怎麼辦？',paragraphs:[
      '剩 180 人，大盲拿 A4o 有約 47% 直接推，約 38% 平跟，只有約 15% 加到 6bb。剩 152 人，光是加到 6bb 就占了 96.45%。這批牌看到 CO 推回 24bb，兩次都全部棄牌。',
      '現在換到 CO。如果你拿 A♠️5♠️ 考慮全下，A♠️ 已經在手上，大盲只剩九組不同花的 A4。九乘上 96.45%，約有 8.68 組會先加注再棄牌。換成 A♠️4♠️，連 4♠️ 也拿走，只剩六組可用，能打掉的約有 5.79 組。',
      'A5s 比 A4s 多留下將近三組願意棄的 A4o。這只算了大盲的一手牌，決定要不要推，還得把其他棄牌和跟注的牌也算進去。'
    ],chart:chart('還不知道 CO 的底牌，大盲有幾組 A4o 加到 6bb？',byStage(six,i=>handCombos(blind(i),'A4o','R6')),
      '兩桌都從十二組不同花的 A4 開始算。加得更勤，不代表遇到全下時也得跟得更勤。','raise',combos)},
    {title:'多打掉三組 A4o，棄牌率有差到三個百分點嗎？',paragraphs:[
      '固定剩 152 人。把大盲加到 6bb 的每一手牌都拿回來，扣掉與 CO 撞牌的組合，再逐手乘上遇到 24bb 的棄牌率或跟注率。CO 從 A4s 換成 A5s，多留了約 2.89 組大盲會加注再棄牌的 A4o，卻也擋掉一些會棄牌的 A5o。',
      '全部加起來，能打掉的只多了約 1.83 組。願意跟的有約 36.48 組，兩次一樣多。各自把棄牌組數除以全部加注組數，大盲的棄牌率從約 69% 到 69.5%，差不到半個百分點。',
      '所以就算你確認大盲拿 A4o 都棄，也還不能光靠這一手替 CO 選牌。要看整段範圍的變化，再看被跟注時自己還能分回多少底池。'
    ],chart:chart('剩 152 人，CO 拿 A4s 或 A5s 推，大盲各有幾組牌會棄、幾組會跟？',()=>['A4s','A5s'].flatMap(h=>{
      const a=afterShove(versus(blind(4),h,'R6'),nodes[allIn(4)]);
      return [[h+' 大盲棄',a.folds],[h+' 大盲跟',a.calls]];
    }),'只列大盲有最後一步明細的組數。各有 0.021 組缺明細，即使把缺的牌一邊全算跟、一邊全算棄，棄牌率仍差不到半個百分點。',['fold','call','fold','call'],combos)},
    {title:'拿回 A♠️Q♠️，你最希望看到哪一張踢腳？',paragraphs:[
      'CO 拿 A5s 推，你們都中一張 A 時，通常是你的 Q 踢腳領先。碰到 AK，這份優勢就交給對手。先扣掉自己的牌，再數 CO 從開池一路推到 24bb 的組數。',
      '剩 180 人，CO 推的約 62.16 組裡，A2s 到 A5s 占約 10.12 組，AK 約 10.66 組。剩 152 人，總共只剩約 39.33 組。前面那四手同花小 A 加起來剩 3.10 組，AK 卻還有 11.77 組。',
      'AK 最多只剩十二組，因為你拿走一張 A。剩 152 人時，對手幾乎把能拿到的 AK 都放在全下，卻很少再拿 A2s 或 A3s 這樣打。'
    ],chart:chart('大盲拿 AQs，兩群牌各占 CO 全下的多少？',()=>six.flatMap(i=>[
      [label(i)+' 小 A',shareOf(holding(i,'AQs'),['A2s','A3s','A4s','A5s'])],
      [label(i)+' AK',shareOf(holding(i,'AQs'),['AKs','AKo'])]]),
      '小 A 只取 A2s 到 A5s。AK 同時算同花與不同花。分母是這桌扣牌後 CO 推到 24bb 的總組數。','jam')},
    {title:'把踢腳換成 4，還能靠一張 A 跟嗎？',paragraphs:[
      '拿 AQs 對 A5s，單挑模擬約有 69% 權益。換成 A4o，對上同一手 A5s 只剩約 42%。即使看到對手推一手看似很弱的 A，你還得先看清楚自己能贏哪幾手。',
      '分別扣掉大盲的兩張底牌，用 CO 每手剩下的全下組數替攤牌權益加權，平手各分一半。兩桌的 AQs 都高過只算籌碼的 36.36%，A4o 兩次都沒到。試算沒有重建前面六家可能棄掉的牌，也不計名次獎金。'
    ],chart:chart('大盲拿 AQs 或 A4o，對 CO 全下範圍的估計權益',()=>six.flatMap(i=>
      ['AQs','A4o'].map(h=>[label(i)+' '+h,percent(holding(i,h).eq)])),
      '剩 152 人，AQs 仍能拿回約 45% 的底池。這個比例把平手算進來，不能當成淘汰 CO 的機率。')},
    {title:'同一場對押，誰更怕輸？',paragraphs:[
      '假設兩人各押 24bb，不計死錢和平手。輸掉的獎金期望除以贏到的獎金期望，就是泡泡係數（BF）。剩 180 人，大盲對 CO 約 1.364，剩 152 人反而降到約 1.183。大盲輸一次的損失，相對於贏一次的好處，變小了。',
      '換到 CO 那邊，輸了直接出局，BF 從約 1.684 升到 1.851。把兩邊各自打平的勝率減去五成，就是各自的風險溢價（RP）。愈靠近錢圈，兩人面對彼此，這項風險往相反方向走。',
      '你在大盲確實能承受比較大的風險，卻也得應付 CO 全下時更多的 AK。不能只看到自己的 RP 降低，就把所有勉強能跟的牌都留下來。'
    ],chart:chart('兩人各押 24bb，從大盲或 CO 看風險溢價',risk(six),
      '從各列標示的座位出發，對手固定為另一家。實戰只要再補 18bb，不能把圖上的差距直接加到 36.36%。',null,points)},
    {title:'回到要補 18bb 的決定',paragraphs:[
      '各自在同一桌，用跟注的獎金 EV 減去棄牌的獎金 EV。兩次 AQs 都是正值，A4o 都是負值。這些數字用解庫的獎金單位表示，不能換算成你能多贏幾個大盲。',
      '看同價比較的範圍圖時，可以先點 AQs 和 A4o，再試 A7o。剩 180 人，A7o 的估計權益約 37.95%，比純籌碼門檻高。但這桌跟注比棄牌低約 0.85 個 GTOW EV 單位，大盲每次都棄牌。'
    ],chart:chart('大盲跟注 CO 全下，獎金 EV 比棄牌多多少？',()=>six.flatMap(i=>
      ['AQs','A4o'].map(h=>[label(i)+' '+h,gap(allIn(i),h,'C','F')])),
      '各自在同一決策看正負。跨桌先比較哪些牌跟注，不拿兩份解的獎金數字直接相減。',null,ev)},
  ],
  rule:'看到跟注率變低，先數有多少牌加注到這一步，再看對手全下的牌和自己的跟注價值。',
  transfer:'剩 152 人，CO 拿 A♠️5♠️。你知道大盲有約 8.68 組 A4o 會加注後放棄，能把 11.82 組 AKo 都算進跟注嗎？',
  resolution:'不能。A♠️ 也擋了三組不同花的 AK。剩九組乘上 98.50%，共 8.865 組會先加到 6bb 再跟注全下。想算 CO 的全下，兩邊都得扣掉同一張 A。',
};

// g is the opponent's previous raise after card removal. Multiplying by
// reach again would count that decision twice. Missing terminal rows
// may be either calls or folds, not a reason to shrink the denominator.
function afterShove(g,end){
  const c=end.actions.findIndex(a=>a.code==='C'),f=end.actions.findIndex(a=>a.code==='F');
  let folded=0,unknown=0,called=0,won=0;
  for(const {name,w,eq} of g.kept){
    const d=end.hands[name];
    if(!d){unknown+=w;continue;}
    const freq=handFrequency(name,d);
    folded+=w*freq[f];
    called+=w*freq[c];
    won+=w*freq[c]*eq;
  }
  return {before:percent(g.eq),equity:percent(won/called),folds:round(folded,4),calls:round(called,4),
    low:percent(folded/g.weight),high:percent((folded+unknown)/g.weight)};
}
const sequence=['call','jam','call','jam'];
function replies(hand){
  return ()=>six.flatMap(i=>[
    [label(i)+' 跟',rate(half(i),'C',hand)],[label(i)+' 推',rate(half(i),'R24',hand)]
  ]);
}

const twelve={
  id:'cutoff-cover-twelve',title:'CO 只加到 12bb，大盲拿 AQs 何時跟注，何時推回 24bb？',
  ...evidence(six,half,'AQs',['5bet','KK','AA','JJ']),holding:'AsQs',
  focusByNode:{[last(4)]:'AJs'},
  intro:'千人賽剩 152 人。CO 有 24bb，開到 2bb，BTN 和小盲棄牌。你在大盲有 34bb，拿 A♠️Q♠️ 加到 6bb。CO 沒有全下，只加到 12bb。你知道他要是直接推 24bb，你會跟。',
  question:'既然你本來就願意跟到底，現在也該主動推到 24bb 嗎？',
  feedback:'CO 加到 12bb 的牌跟直接全下的牌不一樣。你推回去，他還能再選一次。先回到剩 180 人，看看什麼情況下大盲拿 AQs 很願意推。',
  sections:[
    {title:'CO 用幾組牌押上半數籌碼？',paragraphs:[
      '兩桌的籌碼分布和翻前價格都相同。剩 180 人，CO 約有 26.79% 開到 2bb，這些牌碰到大盲加到 6bb，約 22.51% 直接推，只有約 2.14% 加到 12bb。',
      '剩 152 人，約 19.92% 開到 2bb，面對 6bb 約 19.76% 直接推，只有約 0.43% 加到 12bb。開池的牌少了，又更少選這個尺寸。最後只剩一組多，連一手同花牌的四種花色都湊不滿。'
    ],chart:chart('CO 從開到 2bb 再加到 12bb 的組數',byStage(six,i=>total(cutoff(i),'R12',3)),
      '先不指定大盲的底牌。每手從能開到 2bb 的組數出發，再乘遇到大盲加到 6bb 時選擇 12bb 的比例。','raise',combos)},
    {title:'大盲多了平跟，少了哪一種動作？',paragraphs:[
      '現在底池有 19.5bb，平跟補 6bb，翻牌底池 25.5bb。你還有 22bb，CO 剩 12bb，兩人後面最多還能各放 12bb。你得在翻牌先行動，補 6bb 不保證能看到河牌。',
      '如果直接推到有效的 24bb，你現在得再放 18bb，讓 CO 決定要不要補最後的 12bb。剩 180 人，大盲面對 12bb 幾乎只推或棄。剩 152 人，棄牌率從約 57% 到 58%，差別很小，原本常推的一批牌卻改成平跟。'
    ],chart:chart('面對 CO 加到 12bb，大盲平跟和推到 24bb 各有多常見？',replies(),
      '每桌兩列以同一批大盲牌為分母。剩 152 人，約六分之一平跟，四分之一推，其餘棄牌。',sequence)},
    {title:'拿走一張 A，對手還有多少 KK 和 AKs？',paragraphs:[
      '你拿 A♠️Q♠️，對手拿不到 A♠️K♠️，還有三組 AKs。KK 的六組都在。剩 180 人時，CO 拿 AKs 有 44.42% 加到 12bb，KK 則有 4.29%。三乘上 44.42%，加上六乘上 4.29%，合計 1.59 組。',
      '剩 152 人，同樣兩手加起來只剩約 0.57 組。可是在你拿 AQs 後，CO 加到 12bb 的所有牌也從約 5.86 組降到不到一組。KK 和 AKs 的組數變少，在這個尺寸裡卻已經過半。',
      '例如對方自己也拿 AQs，先前有約 1.55 組會加到 12bb，現在只剩約 0.009 組。他拿這手大多改成平跟你的 6bb。遇到同一個加注，能和你平分權益的 AQs 幾乎消失了。'
    ],chart:chart('大盲拿 AQs，KK 和 AKs 占 CO 加到 12bb 的多少？',byStage(six,i=>shareOf(holding(i,'AQs','R12'),['KK','AKs'])),
      '兩桌各自扣掉大盲的底牌，再用 KK 和 AKs 的組數除以 CO 在這個尺寸的全部組數。','raise')},
    {title:'AQs 原本會推，這次的四組幾乎全跟',paragraphs:[
      '兩桌大盲的四組 AQs 都會先加到 6bb。看到 CO 加到 12bb，剩 180 人時有約 3.87 組繼續推。剩 152 人，約 3.98 組只跟。這次改變的是看到 4bet 以後的選擇。',
      '先看對手可能放棄的牌。剩 180 人，CO 有 1.044 組 KJo 會加到 12bb，遇到你推全部棄牌。AQs 對它有約 65% 的攤牌權益，推走它可以讓它放棄剩下約 35% 的底池份額。剩 152 人，CO 的 KJo 只有約 0.008 組會先加到 12bb，最後一步也沒有它的明細。'
    ],chart:chart('只看大盲的 AQs，遇到 12bb 怎麼繼續？',replies('AQs'),
      '大盲兩次都沒有棄掉 AQs。推可以當場贏下 19.5bb，跟則保留對手本來可能棄掉的牌。',sequence)},
    {title:'連 AA 都常只跟，KK 也該照做嗎？',paragraphs:[
      '剩 152 人，六組 AA 約有 4.13 組平跟，JJ 約有 4.69 組平跟。坐在 CO 看到大盲只跟，不能假設他最多只有一對 J。反過來，KK 每次都推。',
      '拿 KK，CO 的六組 KK 只剩一組，TT 還有六組可用。對方拿 TT 約有 0.14 組會加到 12bb，遇到大盲再推也跟。換成 JJ，對手六組 KK 一組都沒少，你推到 24bb 時還是會碰上這批更大的口袋對。'
    ],chart:chart('大盲拿 AA、KK、JJ，看到 12bb 有多常平跟？',()=>six.flatMap(i=>
      ['AA','KK','JJ'].map(h=>[label(i)+' '+h,rate(half(i),'C',h)])),
      '圖上是這手牌走到這一步後的平跟率。剩 180 人，JJ 約有 5.31 組先加到 6bb。剩 152 人才是六組都到。','call')},
    {title:'想把打法簡化，先看哪一手改錯損失大',paragraphs:[
      '只看剩 152 人這桌。每手用推的獎金 EV 減去平跟的獎金 EV。拿 KK 只跟，少約 0.50 個 GTOW EV 單位。拿 AQs 也跟著 KK 推，少約 0.42 個單位。兩手該往不同方向調整。',
      'AA 是提醒你別照抄百分比的例子。它約 69% 平跟，原解列出的推牌 EV 卻比跟注高約 0.065。這條 4bet 很少出現，頻率與 EV 的落差可能受收斂精度影響。不能據此斷言 AA 慢玩一定比較好。'
    ],chart:chart('剩 152 人，大盲推到 24bb 的 EV 減掉平跟的 EV',()=>
      ['AA','KK','JJ','AQs'].map(h=>[h,gap(half(4),h,'R24','C')]),
      '正值是推較高，負值是平跟較高。較大的兩個差距在 KK 和 AQs。',null,ev)},
    {title:'大盲拿 AQs 推，被跟時對上誰？',paragraphs:[
      '剩 180 人時，CO 拿 AQs 加到 12bb 再遇到全下，原解每次都跟。剩 152 人，KK、AKs 會跟，較弱的 AJs 也會跟。你對 AJs 還有約 71% 權益，能向它拿價值，但扣牌後只有約 0.075 組 AJs，遠少於 KK 和 AKs。',
      '先假設 CO 加到 12bb 的每手牌都直接攤牌，再改成只取有最後一步明細的牌，逐手乘 CO 的跟注率。大盲拿 AQs 被跟時，兩次估計都能分到約四成底池。兩桌能當場讓對手棄掉多少牌，差別卻很大。',
      '這兩個試算都沒有模擬翻後下注。尤其第一個數字，不能拿來算平跟 6bb 的 EV。要選推或跟，仍要回到原解，看兩種打法把對手的後續行動都算進去以後，誰的預期獎金較高。'
    ],chart:chart('大盲的 AQs 對上 CO 加到 12bb 的牌，與推後被跟的牌',()=>six.flatMap(i=>{
      const a=afterShove(holding(i,'AQs','R12'),nodes[last(i)]);
      return [[label(i)+' 加到 12',a.before],[label(i)+' 跟全下',a.equity]];
    }),'單挑模擬的估計權益。每桌第二列只計 CO 有跟注明細的組合，未列出的牌留到下一題估計影響。')},
  ],
  rule:'願意跟注對方全下，不等於要主動再推。先分清他一開始拿什麼牌加注，再看你推回去以後誰願意跟。',
  transfer:'剩 152 人，CO 拿 TT 加到 12bb。你在大盲拿 KK，擔心他會棄掉較小的口袋對，想留他看翻牌。這個理由適用嗎？',
  resolution:'原解裡 CO 拿 TT 加到 12bb 的那一小部分，已經願意跟注全下。你推回去，仍然能向這手較弱的牌拿價值。',
};

const fours={
  id:'cutoff-cover-four',title:'大盲拿 A4o 推回 24bb，能讓 CO 棄掉比較好的牌嗎？',
  ...evidence(six,half,'A4o',['AJo','5bet','阻擋效應','棄牌率'],'jam'),holding:'As4d',
  focusByNode:Object.fromEntries(six.flatMap(i=>
    [prefixes[i]+'-CO',cutoff(i),last(i)].map(id=>[id,'AJo']))),
  intro:'千人賽剩 152 人。你在大盲有 34bb，拿 A♠️4🔷。CO 有 24bb，開到 2bb，BTN 和小盲棄牌。你加到 6bb，CO 再加到 12bb，還留 12bb。你有一張 A，對手輸了就出局。',
  question:'剩 180 人時，大盲拿這手牌約四次有三次推回去。這次更靠近錢圈，可以照樣施壓嗎？',
  feedback:'先找你想逼走的牌。對手可能早在上一步就沒拿它加到 12bb，也可能已經願意跟到底。看看這兩桌，哪一桌還有 KJo 和 KQo 可以打掉。',
  sections:[
    {title:'遇到 12bb，A4o 改成以棄牌為主',paragraphs:[
      '兩桌八家的籌碼和行動線都相同。你若棄牌，還有 28bb。平跟要補 6bb，翻牌底池有 25.5bb。直接推則要再放 18bb，輸了剩 10bb。如果 CO 看到你推就棄牌，你可以當場拿下眼前的 19.5bb。',
      '剩 180 人，A4o 有約 75% 推回去。剩 152 人，約 64% 直接棄牌，推只剩約 25%。同一個價格，最常選的動作從 5bet 全下變成棄牌。'
    ],chart:chart('大盲拿 A4o 先加到 6bb，遇到 12bb 怎麼打？',()=>six.flatMap(i=>[
      [label(i)+' 棄',rate(half(i),'F','A4o')],[label(i)+' 跟',rate(half(i),'C','A4o')],
      [label(i)+' 推',rate(half(i),'R24','A4o')]]),
      '每桌三列只看拿 A4o 已經加到 6bb 的情況。先前平跟開池和直接推的牌，都不會遇到這個決定。',['fold','call','jam','fold','call','jam'])},
    {title:'先不扣底牌，大盲推回去的 A4o 反而多了',paragraphs:[
      '從大盲原本的十二組 A4o 出發，有幾組會先加到 6bb 再推？剩 180 人，先乘 15.08%，再乘 75.14%，約有 1.36 組。',
      '剩 152 人，先乘 96.45%，再乘 24.64%，約有 2.85 組。雖然看到 12bb 以後推得少，大盲一開始加到 6bb 的 A4o 卻是前一桌的六倍多，最後仍留下更多組推回來。'
    ],chart:chart('不指定 CO 的手牌，大盲先加到 6bb 再推的 A4o 組數',byStage(six,i=>handCombos(half(i),'A4o','R24')),
      '這裡只乘大盲自己的兩次行動頻率。想知道 A4o 占所有 5bet 的比例，還得把其他會推的手牌加起來。','jam',combos)},
    {title:'CO 押了一半籌碼，最後十二個大盲還能省嗎？',paragraphs:[
      '大盲推到 24bb，加上 CO 的 12bb、小盲和前注的 1.5bb，底池現在有 37.5bb。CO 再補 12bb，打到攤牌的底池是 49.5bb。只算籌碼，約有 24.24% 的攤牌權益就能打平。',
      'CO 棄牌能保留 12bb，跟輸就出局，還要考慮名次獎金。剩 180 人，他大約三次有一次棄牌。剩 152 人，反而只剩約七次有一次。雖然他更怕出局，願意先押 12bb 的那批牌卻更常跟到底。'
    ],chart:chart('CO 加到 12bb 又遇到大盲推 24bb，整體棄牌率',byStage(six,i=>rate(last(i),'F')),
      '直接讀 CO 在這一步的原解。還沒指定大盲手上是哪兩張牌。','fold')},
    {title:'先把缺明細的牌找回來',paragraphs:[
      '剩 180 人，有十三種起手牌會開到 2bb 再加到 12bb。最後一步只列九種。回頭逐手相乘，少掉的 AJs、TT、AKo 和 A7o 合計約 0.026 組。',
      '剩 152 人，原本九種牌只列出五種，少了 AQs、KJo、A4s 和 AA。四手合計約 0.027 組。這次本來也只有一組多，不能因為缺的組數小就當作它們全部棄牌。'
    ],chart:chart('CO 加到 12bb 的全部組數，以及遇到全下有明細的組數',()=>six.flatMap(i=>[
      [label(i)+' 全部',total(cutoff(i),'R12',5)],
      [label(i)+' 有明細',round(Object.values(nodes[last(i)].hands).reduce((s,h)=>s+h.reach,0),5)]]),
      '兩列都是 CO 先前選擇 12bb 的牌。第二列只加總最後一步有列出個別打法的牌，還沒有乘上跟注率。','raise',combos)},
    {title:'扣掉 A♠️4🔷，CO 的棄牌率最多有多高？',paragraphs:[
      '拿剩 152 人這桌試算。扣掉你的牌，CO 加到 12bb 約剩 0.982 組。有明細的五手裡，KK、AKs、TT、AJs 都跟，只有 AJo 會棄掉一部分。AJo 本來有 0.228 組，你拿走一張 A，還有四分之三，也就是 0.171 組。',
      '這 0.171 組乘上 62.54% 的棄牌率，約有 0.107 組棄牌。假設缺明細的約 0.021 組全跟，用 0.107 除以約 0.982，棄牌率約 11%。改成它們全棄，把 0.021 加到分子，棄牌率也只到約 13%。',
      '剩 180 人做同樣的試算，即使缺的牌全跟，棄牌率也超過三成。只要保留已知的打法，怎麼分配缺漏的四種牌，都不會改變是哪一桌比較容易讓 CO 棄牌。'
    ],chart:chart('大盲拿 A4o 推，估計 CO 會有多常棄牌？',()=>six.flatMap(i=>{
      const a=afterShove(holding(i,'A4o','R12'),nodes[last(i)]);
      return [[label(i)+' 下限',a.low],[label(i)+' 上限',a.high]];
    }),'下限假設缺明細的牌全跟，上限假設它們全棄。只移除大盲的兩張牌，假設同一牌型各種花色打法相同，沒有重建其他人的棄牌。','fold')},
    {title:'推走 KJo 和推走 AJo，哪一手更有價值？',paragraphs:[
      '剩 180 人，扣掉 A♠️4🔷，CO 還有 1.044 組 KJo 和約 0.443 組 KQo 加到 12bb，看到你推都棄。你拿 A4o 對這兩手原本都稍微領先，但它們仍有約 42% 權益。能讓它們放棄反超的機會，也有好處。',
      'AJo 就不同了。你的 4 踢腳落後，對上它只分得到約 28% 的底池。你更想讓這手牌放棄，手上的 A 卻也擋掉四分之一的 AJo。至於 AQs，這桌 CO 只要加到 12bb，看到全下都會跟。你的 A♠️ 擋掉 A♠️Q♠️，讓這批牌從約 2.07 組減到 1.55 組。'
    ],chart:chart('大盲拿 A4o，單挑這四手牌的估計攤牌權益',()=>{
      const g=holding(2,'A4o','R12');
      return ['KJo','KQo','AJo','AQs'].map(h=>[h,percent(g.kept.find(a=>a.name===h).eq)]);
    },'每一列假設 CO 只拿這一手。這張圖描述兩家一路攤牌的結果，沒有計入對手棄牌時你直接拿下底池的好處。')},
    {title:'AJo 跟了三成多，就該跟三成多嗎？',paragraphs:[
      'CO 拿 AJo 走到最後一步，跟注率從 2.68% 升到 37.46%。這是他對大盲整段 5bet 範圍的打法。假如他知道你一定拿 A4o，面對的就會是完全不同的問題。',
      '各自在同一桌看獎金 EV，CO 拿 AJo 跟注比棄牌分別少 0.03352 和 0.12999 個 GTOW EV 單位。尤其剩 152 人，原解有相當比例跟注，列出的 EV 卻明顯偏向棄牌。這條線很少出現，結果可能受收斂精度影響，不能從這兩欄確定落差的原因。',
      '剛才的上下限固定了這手 AJo 的打法。若實戰對手拿它一律棄牌，原本會跟的約 0.064 組也改棄。放回剩 152 人的約 0.982 組裡，光改這手就能讓棄牌率多約 6.5 個百分點。'
    ],chart:chart('CO 拿 AJo 加到 12bb，遇到大盲推回來的跟注率',byStage(six,i=>rate(last(i),'C','AJo')),
      '這裡照列原解的頻率。改成全棄是另外的實戰假設，不能反過來把 37.46% 當作必須照做的目標。','call')},
    {title:'最後再決定大盲的 A4o 要不要推',paragraphs:[
      '剩 180 人，推回去的獎金 EV 比棄牌高約 0.015，平跟也高約 0.012。兩個繼續玩的選項相差不到 0.003 個 GTOW EV 單位。就算推的頻率很高，也不用把平跟當成大錯。',
      '剩 152 人，A4o 推回去的 EV 比棄牌低約 0.38 個單位，平跟也低約 0.07。原解還有約四分之一推，頻率和 EV 同樣要分開讀。面對這種先加到 12bb 的牌很少、遇到全下又常跟的對手，想簡化就先把 A4o 棄掉。'
    ],chart:chart('大盲拿 A4o，平跟或推回去各自減掉棄牌的 EV',()=>six.flatMap(i=>[
      [label(i)+' 跟',gap(half(i),'A4o','C','F')],[label(i)+' 推',gap(half(i),'A4o','R24','F')]]),
      '同桌先和棄牌比，再比兩種繼續的方式。跨桌只看結論是否改變，獎金單位不能當成 bb。',null,ev)},
  ],
  rule:'想用一張 A 推回去，先確認 CO 有哪些更好的牌真的會加注再棄牌。你擋得住會跟的 AQs，也可能擋住想打掉的 AJo。',
  transfer:'剩 152 人，如果 CO 拿 AJo 全部棄牌，連缺明細的牌也全棄，棄牌率會回到剩 180 人那桌的三成多嗎？',
  resolution:'還差得遠。原本的上限約 13%，再加約 6.5 個百分點，也只有約 19.5%。只改 AJo，找不回原本會加到 12bb 後棄牌的那一大批 KJo 和 KQo。',
};

export const cutoffCoverReply=[tens,sixes,twelve,fours];
