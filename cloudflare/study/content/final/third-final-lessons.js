import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {comboWeight,rate} from '../../third-weights.js';

const ft=17657,bubble=11617,pko=17138;
const at=(table,slot)=>'cold-'+table+'-'+slot;
const tags=['翻前','決賽桌','ICM','8 人桌','SB','BB'];
const unit=' GTOW EV';
const round=x=>+x.toFixed(2);
const pct=x=>round(100*x);
const mass=rows=>rows.reduce((s,r)=>s+r.w,0);

function range(table,slot,hero,code){
  return opposition(nodes[at(table,slot)],hero).find(g=>g.code===code);
}

const nines=read=>['UTG','CO'].flatMap(pos=>['K9s','Q9s'].map(h=>[pos+' '+h,read(pos,h)]));
function removed(step,code){
  return nines((pos,h)=>round(mass(range(ft,pos+'-'+step,h,code(pos)).blocked)));
}

const nine={
  id:'third-final-near-nine',title:'小盲打 UTG 用 K9s，打 CO 怎麼換成 Q9s？',
  tags:[...tags,'UTG','CO','BTN','阻擋效應','K9s','Q9s'],focus:'K9s',
  thirdStudy:'third/17657/UTG-SB/K9s/opener/CO',
  nodeIds:[at(ft,'UTG-SB'),at(ft,'CO-SB'),at(ft,'BTN-SB'),
    't17657-UTG','t17657-CO','t17657-BTN',at(ft,'UTG-BB'),at(ft,'CO-BB'),
    at(ft,'UTG-back'),at(ft,'CO-back'),at(11623,'UTG-SB'),at(11623,'CO-SB')],
  intro:'千人一般賽進了八人決賽桌。你在小盲有 36bb，後面大盲有 34bb。UTG 剩 22bb，開到 2bb，其他人都棄牌，輪到你行動。拿 K9s 幾乎每次都再加到 5bb，換 Q9s 就全部棄牌。',
  question:'下次輪到 CO 拿 24bb 開一樣的 2bb。對方能開更多弱牌，原本打得動 UTG 的 K9s，應該更容易拿來加注吧？',
  feedback:'CO 開池時，小盲拿 K9s 反而有 73% 蓋牌，Q9s 卻幾乎每次都加到 5bb。兩手都帶一張 9，先把這張牌固定下來，看手上那張 K 換成 Q，會讓哪個對手更難反擊。',
  sections:[
    {title:'同樣加到 5bb，先看哪手牌靠近棄牌線',paragraphs:[
      '底池有 4.5bb。小盲已經放了半個大盲，跟注再補 1.5bb，加到 5bb 要再放 4.5bb，手上還留 31bb。UTG 只開約 14% 的牌，CO 開約 26%。小盲用這個尺寸加注的整體頻率也從 7.7% 升到 12.6%。',
      '兩邊都能直接推到 34bb，對 UTG 還有加到 20bb 這個選項。這四種情況都沒選那兩個大尺寸，先比加到 5bb 和蓋牌的 EV。單位沿用原解的獎金 EV。',
      '對 UTG，K9s 加到 5bb 比蓋牌多 0.00311，Q9s 少 0.01025。對 CO，Q9s 多 0.00377，K9s 只少 0.00021。',
      '最後這個差距很可能落在收斂誤差裡。實戰想把混合策略記簡單一點，值得追的是 為什麼拿 Q9s 加注原本明顯吃虧，現在卻比跟注或棄牌都好。',
    ],chart:chart('面對不同開池方，小盲拿這手牌加到 5bb 的頻率',()=>
      nines((pos,h)=>rate(at(ft,pos+'-SB'),'R5',h)),
      '分母是小盲已經拿到該手牌的次數。對 CO 加注的牌變多了，光把 UTG 那份範圍往下多添幾手，仍會選錯牌。','raise')},
    {title:'大盲還沒行動，拿一張 K 有什麼用？',paragraphs:[
      '小盲加到 5bb，底池變成 9bb。這份解讓大盲選蓋牌、加到 10bb 或推到 34bb，沒有提供平跟。大盲要是推了，還得先等開池方表態。就算他棄牌了，小盲單獨跟大盲打光，輸了也只剩 2bb。',
      'UTG 開的時候，大盲拿 AKo 約 78% 會推，KK 約 94%。你拿走一張 K，十二組 AKo 少三組，六組 KK 也少三組。乘上各自的全下頻率，光這兩手就少遇到約 5.15 組會推的牌。',
      '把大盲所有會推的牌都算進去，K9s 在兩種位置都比 Q9s 擋得多。可見只看後面的大盲，還解釋不了為什麼遇到 CO 會換牌。',
    ],chart:chart('小盲加到 5bb，底牌從大盲的全下範圍移除幾組？',()=>removed('BB',()=> 'R34'),
      '只數大盲會推的部分。大盲拿 AA 在這兩條線都加到 10bb，這些強牌並沒有出現在圖裡。',null,' 組',2)},
    {title:'大盲棄牌了，開池方拿 AQo 怎麼打？',paragraphs:[
      '現在看另一個人。UTG 會推到 22bb，CO 有 24bb 可以推。兩家拿 AKo、KK、QQ 都會開到 2bb，遇到這個 5bb 也都會推。光算這三手，K 能擋到六組，Q 只能擋到三組。',
      '差別出在 AQo。UTG 開進來以後，拿 AQo 約 57% 棄牌，只有 12% 推。CO 卻全部推。你有一張 Q，移除的三組 AQo 在 UTG 那邊只抵約 0.36 組全下，換成 CO 就是整整三組。',
      '所以算到 CO 的時候，Q9s 擋全下的效果已經快追上 K9s。圖裡每一手都先算原本有幾組能開進來，再乘這一步的全下頻率。大盲已經棄牌了，這裡不用再乘一次大盲的棄牌率。',
    ],chart:chart('大盲蓋牌後，從開池方的反推範圍移除幾組？',()=>
      removed('back',pos=>pos==='UTG'?'R22':'R24'),
      '換了開池位置，Q 擋到的 AQo 還是三組。關鍵在於這三組碰到 5bb，會直接反推，還是棄牌。',null,' 組',2)},
    {title:'想打掉的牌，自己擋掉了幾組？',paragraphs:[
      'CO 開 KTo 遇到 5bb 全部棄牌，KJo 也有約 88% 會棄牌。小盲拿 K9s，這兩手就少了約 5.64 組可以直接收池的對象。拿 Q9s 也會擋到全部棄牌的 QJo、QTo，得把整個棄牌範圍都數過一次。',
      '兩手擋到的 CO 全下組合已經很接近，Q9s 卻多留了約三組會棄牌的牌。但剩下的總組數也不同。把 CO 會棄牌的組數除以還開得進來的組數，拿 K9s 約 54.7%，拿 Q9s 約 55.0%。',
      '這是固定對手打法，分別扣掉跟自己撞牌的組合，沒有重建其他人棄牌後的牌堆。不到 0.5% 的差距值得看方向，還不足以單獨解釋小盲整手牌的 EV。',
    ],chart:chart('同一批開池牌裡，小盲的底牌又擋掉幾組棄牌？',()=>removed('back',()=> 'F'),
      '遇到 UTG，K9s 比 Q9s 多擋約三組反推，只多擋約一組棄牌。遇到 CO，前一項優勢縮小，後一項代價卻變大。',null,' 組')},
    {title:'輪到 BTN 開池，K9s 值得留下來看翻牌',paragraphs:[
      'BTN 有 32bb，開到 2bb 的範圍約 43%。K8o 全開，K7o 也開了七成多。小盲拿 K9s 跟注，有機會跟這些踢腳更差的 K 一起看到翻牌。剛才的 UTG 和 CO 連 K8o 都沒開。',
      '只看開池方，扣掉撞牌後一路發到攤牌，K9s 對 UTG 的開池範圍估計約 37% 勝率，對 CO 約 44%，對 BTN 已經有 50%。這裡還沒算大盲入池，翻後小盲也要先行動。',
      '回到原解，對 BTN 的非全下加注尺寸變成 7bb，K9s 用它比棄牌少 0.00516，跟注卻多 0.01254，最後全部跟注。Q9s 的跟注只跟蓋牌打平，約三成六跟注。這次影響選牌的，還有放棄平跟要付出的代價。',
      '同樣八個位置和碼量，千人賽還剩 160 人時，CO 開到 2bb，Q9s 仍有約 99% 加到 5bb，K9s 卻有 96% 平跟。連 UTG 開池，K9s 都有約 65% 平跟，平跟與加注的 EV 只差 0.00013。開池和再加注尺寸相同，換個獎金階段，要先重新比較平跟。',
    ],chart:chart('小盲平跟 2bb 相對蓋牌的 EV',()=>[
      ...['UTG','CO','BTN'].map(pos=>[pos+' K9s',gap(at(ft,pos+'-SB'),'K9s','C','F')]),
      ['BTN Q9s',gap(at(ft,'BTN-SB'),'Q9s','C','F')]],
      '前三列固定 K9s 換開池方，最後一列固定 BTN 換手牌。能用 1.5bb 留住弱 K 的機會，Q9s 就少了一截。',null,unit,2)},
  ],
  transfer:'同樣八個座位和籌碼，千人賽還剩 160 人，遇到 CO 開 2bb，Q9s 仍然常加到 5bb。K9s 也照決賽桌的打法多蓋嗎？',
  resolution:'這次 K9s 約 96% 平跟。對 UTG 也有約 65% 平跟，跟或加只差 0.00013 GTOW EV。對方開池的價格一樣，換個比賽階段，還是得重新估計跟注的價值。',
  rule:'拿兩手相近的牌挑 3bet，先分開數後面玩家和開池方各少了哪些反擊，再查哪一手能多留下棄牌，哪一手平跟就能賺。',
};

function premiums(){
  return [bubble,ft].flatMap(k=>{
    const t=tables.find(t=>t.id==='t'+k);
    return [[5,6,'BTN'],[6,5,'小盲']].map(([h,v,seat])=>
      [(k===bubble?'152 人':'決賽桌')+seat,pct(pair(t,h,v).rp)]);
  });
}

// Hold the SB's 7bb strategy fixed. Selecting a subset tests the sensitivity
// of showdown equity, without assuming a response to BTN's 32bb shove.
function aceEquity(){
  const core=['AA','KK','QQ','AKs','AKo','AQs'];
  return [false,true].flatMap(narrow=>['AJo','A3s'].map(h=>{
    const g=range(ft,'BTN-SB',h,'R7');
    if(!narrow)return [h+' 全部',pct(g.eq)];
    const rows=g.kept.filter(r=>core.includes(r.name));
    return [h+' 強牌',pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/mass(rows))];
  }));
}

const ace={
  id:'third-final-near-ace',title:'BTN 面對 7bb，決賽桌怎麼拿 AJo 棄牌、拿 A3s 全下？',
  tags:[...tags,'BTN','泡沫期','風險溢價','AJo','A3s'],focus:'AJo',
  thirdStudy:'third/17657/BTN-back/AJo/model/11617',
  nodeIds:[at(ft,'BTN-back'),at(bubble,'BTN-back'),at(ft,'BTN-SB'),at(bubble,'BTN-SB'),
    at(ft,'BTN-BB'),at(bubble,'BTN-BB'),'t17657-BTN','t11617-BTN',at(11623,'BTN-SB'),at(8011,'BTN-SB'),
    at(ft,'BTN-catch'),at(bubble,'BTN-catch')],
  intro:'BTN 有 32bb，開到 2bb。小盲拿 36bb 加到 7bb，大盲 34bb 棄牌了。現在你拿 AJo，兩張高牌加上一張能擋 AA、AK 的 A。假如這手牌不值得推，把 J 換成同花的 3 呢？',
  question:'一般賽從剩 152 人打到八人決賽桌，這三個座位的籌碼和牌價都一樣。BTN 更怕出局，會少推哪些牌？',
  feedback:'先看整體，BTN 反而推得更多。兩張桌的 AJo、A3s 都會開到 2bb，差別出在遇到 7bb 以後。要拆這個決定，除了 BTN 有多怕出局，也要問小盲願意用哪些牌跟注全下。',
  sections:[
    {title:'先算跟注和全下各要再投入多少',paragraphs:[
      '小盲加到 7bb，大盲可以棄牌、再加到 14bb 或推到 34bb，這兩桌原解都沒有平跟選項。剩 152 人時大盲約 91% 棄牌，到了決賽桌約 93%。以下都假設大盲已經棄牌，輪回 BTN。',
      '底池有 11bb。BTN 補 5bb 跟注，兩家看 16bb 的翻牌，BTN 還有 25bb。付 5bb 去爭 16bb 算出 31.25%，前提是後面不用再下注、只算籌碼。這裡兩個條件都不成立。',
      '推到 32bb 要再放 30bb。輪到小盲，補 25bb 就能爭最後的 66bb，純籌碼打平需要約 37.9% 勝率。BTN 還能加到 14bb，圖中只挑跟注和全下來看，兩列加起來沒有包含所有繼續的打法。',
    ],chart:chart('大盲棄牌後，BTN 面對小盲加到 7bb 的回應',()=>['C','R32'].flatMap(c=>
      [bubble,ft].map(k=>[(k===bubble?'152 人':'決賽桌')+(c==='C'?'跟':'推'),rate(at(k,'BTN-back'),c)])),
      'BTN 平跟率降了近 12%，全下率只升約 5%。另外兩個選項也有變化，BTN 加到 14bb 的比例從約 4.31% 升到 5.65%，棄牌率從 61.52% 升到 66.97%。',['call','call','jam','jam'],'%',2)},
    {title:'誰更怕輸？把小盲也當成主角算一次',paragraphs:[
      'ICM 把籌碼換成預期獎金。兩人打光時，輸牌少掉的獎金 EV 除以贏牌增加的獎金 EV，叫泡泡係數（BF）。決賽桌 BTN 對小盲的 BF 約 1.80。贏能多拿一份，輸卻要少掉約 1.80 份。',
      '先假設兩家從起手籌碼等額對押，沒有死錢，忽略平手。BTN 贏率要到 1.80 ÷ 2.80，約 64.3%，才夠打平。比只算籌碼的五成多出約 14.3%，這是 BTN 對小盲的風險溢價（RP）。',
      '小盲能淘汰 BTN，反過來輸了還有 4bb。但桌上其餘六家都有至少 22bb。從第二大籌碼掉到墊底，小盲也很傷。小盲對 BTN 的 BF 約 1.69。和剩 152 人時相比，小盲的風險溢價從 7.24% 升到 12.82%，兩階段相差約 5.58%。',
    ],chart:chart('兩家打光 32bb，分別從誰的角度看風險溢價？',premiums,
      'BTN 對小盲的風險溢價也上升了，但兩階段只相差約 0.74%。兩張桌的差異更大的是小盲跟注全下的代價。前一節已經有人投入籌碼，不能直接把這張圖的數字加到 37.9% 上。',null,' 個百分點',2)},
    {title:'同樣有一張 A，兩手牌卻剛好對調',paragraphs:[
      '剩 152 人時，BTN 的 AJo 約 69% 推、31% 跟注。跟注和推相對蓋牌分別多 0.09007 和 0.08996 GTOW EV。這是解庫的獎金 EV 單位。兩個行動相差 0.00011，連收斂誤差都可能改變排名。',
      '決賽桌的 AJo 全下比棄牌少 0.03891，約 88% 蓋牌，偶爾加到 14bb 或跟注。小盲拿來加到 7bb 的牌也從約 17% 變成 12%。原本 AJo 願意繼續的對手範圍已經換了。',
      '換成 A3s，剩 152 人時幾乎都棄牌。決賽桌跟注比棄牌少 0.02524，推卻多 0.01089，幾乎每次都推。跟注不划算的牌，有時反而適合爭取讓對方現在就棄牌。',
    ],chart:chart('BTN 拿到這手牌，遇到 7bb 推到 32bb 的頻率',()=>['AJo','A3s'].flatMap(h=>
      [bubble,ft].map(k=>[h+(k===bubble?' 152 人':' 決賽桌'),rate(at(k,'BTN-back'),'R32',h)])),
      '兩手都擋掉三組 AA 和四組 AK。光靠這張 A，還分不出要用哪手牌推。','jam')},
    {title:'如果小盲只留最強的一段，誰比較有機會贏？',paragraphs:[
      '做個試算。先把決賽桌小盲所有加到 7bb 的組合攤開，扣掉跟 BTN 底牌衝突的組合，再按各自加注的頻率估兩家攤牌勝率。AJo 有約 58%，比 A3s 高 12%。',
      '接著只留 AA、KK、QQ、AK 和同花 AQ。兩手都從這批牌擋掉八組，還各剩約三十組。這次 A3s 反而領先。對上 AK、AQ，兩手的 A 都被壓制，A3s 還有同花跟 A 到 5 的順子可以追。',
      '再看被拿掉的那一段。AJo 會擋掉約 4.91 組用 KJo、QJo 加注的牌，A3s 把它們全留著。小盲遇到 32bb 時，這兩手確實全部棄牌。可是小盲的 A3o 也全部棄牌，BTN 拿 A3s 又會比拿 AJo 多擋約 2.3 組 A3o。不能只算對自己有利的那一面。',
    ],chart:chart('對小盲全部 7bb 加注牌，和只對其中強牌的估計勝率',aceEquity,
      '後兩列先指定一批強牌，找出勝率排序翻轉的條件。若小盲願意再跟注全下幾手比 J 小的口袋對，AJo 有兩張高牌，A3s 卻只剩一張，兩手的差距就會縮小。',null,'%',2)},
    {title:'把 AJo 換成 AJs，還需要用全下解決嗎？',paragraphs:[
      '同樣擋到對手一張 A 和一張 J。換成同花，對剛才那批強牌的估計勝率從 24.9% 回到約 29%。更有意思的是，現在平跟也很有價值。BTN 翻後有位置，能留下 KJo、QJo 這些中 J 會輸給自己的牌。',
      '決賽桌的 AJs 約七成加到 14bb，兩成跟注，一成推。加到 14bb 還留 18bb，可以讓對方再做一次決定。三個選項的 EV 都比棄牌高出約 0.14，在這種地方，記住有哪些選項能用，比精準分配比例重要。',
      '如果對手用很多弱 J 加到 7bb，卻很少拿它們跟注全下，直接推只拿得到眼前的底池。手上有能壓住這些 J 的 suited broadway，先看加到 14bb 或平跟，哪一種方式能多向這些弱 J 拿價值。',
    ],chart:chart('決賽桌 BTN 各行動相對蓋牌的 EV',()=>[
      ['AJo 跟','AJo','C'],['AJs 跟','AJs','C'],['AJs 加到 14','AJs','R14'],['AJs 推','AJs','R32'],
    ].map(([label,h,code])=>[label,gap(at(ft,'BTN-back'),h,code,'F')]),
      'AJs 多數時候會加到 14bb，改成跟或推只差約 0.0025。AJo 跟注卻已經略低於蓋牌，不能用同一套比例。',null,unit)},
    {title:'小盲真的跟注 32bb 全下，A3s 還領先嗎？',paragraphs:[
      '回到決賽桌，BTN 推，小盲跟注 25bb。除了前面指定的強牌，小盲還會拿 TT 和 JJ 跟注全下。這兩手走到這一步時每次都跟注，但 TT 只有約 3.53 組加到 7bb，JJ 也只帶來約 4.49 組。不能各放六組進去。',
      '假設 BTN 把原本不推的 AJo 也拿去推。小盲的 JJ 少了一半，等於多擋掉約 2.24 組跟注全下。碰到 TT，AJo 能靠中 A 或 J 反超。換成 AK，中 A 卻還是輸踢腳。把小盲實際跟注全下的牌逐一加權，AJo 約有 27% 勝率，仍然輸給 A3s 的 30%。',
      '換回剩 152 人，小盲連部分 99、88 都會加到 7bb 後再跟注全下。AJo 對這兩手都有兩張高牌，對整段跟注全下的範圍只落後 A3s 不到 1%。這次小盲還會拿 AQo 跟注全下，範圍裡同時有好幾處改變。',
    ],chart:chart('BTN 推到 32bb，對上小盲跟注全下的範圍的估計勝率',()=>['AJo','A3s'].flatMap(h=>
      [bubble,ft].map(k=>[h+(k===bubble?' 152 人':' 決賽桌'),pct(range(k,'BTN-catch',h,'C').eq)])),
      '每手用小盲加到 7bb 再跟的組數，扣掉與 BTN 撞牌的部分。這是已經被跟的單挑試算，沒重建其他人棄牌的暗牌，也沒算直接收池的收益。',null,'%',2)},
  ],
  transfer:'把同桌籌碼輸入 Chip EV，或改看千人賽剩 160 人，能拿那兩張桌的 AJo 推牌率接著排趨勢嗎？',
  resolution:'這兩份解的小盲分別加到 6.5bb 和 6bb。BTN 跟注要補的錢變少，小盲之後跟注全下的價格也不同。要單看同價時策略怎麼換，先用本文兩張都加到 7bb 的桌。',
  rule:'考慮反推前，分開估對方加注時的整段範圍，和可能跟注全下的那一段。再看雙方輸掉這一池的代價，以及自己放棄了多好的跟注機會。',
};

function lowPairs(){
  const n=nodes[at(pko,'CO-back')],i=n.actions.findIndex(a=>a.code==='R24');
  return ['44','55'].flatMap(h=>{
    const count=comboWeight(h,n.hands[h],i);
    return [[h+' 原有',round(count)],[h+' 少一張',round(count/2)]];
  });
}

const prize={
  id:'third-final-near-prize',title:'兩家都比小盲短，為什麼賞金賽拿 A4s 反而不推？',
  tags:[...tags,'PKO','CO','A4s','A5s','QJs'],focus:'A4s',
  thirdStudy:'third/17138/CO-SB/A4s/model/17657',
  nodeIds:[at(pko,'CO-SB'),at(ft,'CO-SB'),at(pko,'CO-BB'),at(ft,'CO-BB'),
    at(pko,'CO-back'),at(ft,'CO-back'),'k17138-CO','t17657-CO',
    ...[ft,pko].flatMap(k=>['CO-catch','CO-jam-BB','CO-jam-back'].map(s=>at(k,s)))],
  intro:'八人決賽桌，CO 拿 24bb 開到 2bb，BTN 蓋牌。你在小盲有 36bb，拿 A4s，後面是 34bb 的大盲。一般賽有八成直接推。換成累進賞金賽（PKO），兩家都有機會被你淘汰，這手牌卻一次也沒推。',
  question:'如果想打光拿賞金，為什麼小盲加到 5bb 就停了？拿到這個價格的兩家，會留下哪些牌？',
  feedback:'先跟著 5bb 這條線走。大盲還能加注，等他棄牌，CO 才有機會補 3bb 看翻牌，或推到 24bb。兩人能投入的籌碼不同，能拿的賞金也不一樣。',
  sections:[
    {title:'小盲有 36bb，推到 34bb 就夠了',paragraphs:[
      '兩場千人賽都只剩這八個人，每個位置的籌碼都相同。大盲最多能跟到 34bb，如果他棄牌了，CO 只能跟注全下到 24bb，多推的部分會退回。如果單獨輸給 CO，小盲也會從全桌第二大籌碼掉到只剩 12bb。',
      '獎金賽制一換，小盲的 A4s 從大多推變成幾乎每次只加到 5bb。一般賽裡，直接推比加到 5bb 多 0.00188 GTOW EV。到了 PKO，直接推比加到 5bb 少 0.01619，連平跟都比直接推好。',
      '這些數字各自在同一份解裡比較。CO 開什麼牌、兩個盲位怎麼回應、獎金怎麼分配，都會跟著賽制改變。兩桌的 EV 不能直接相減來估一筆賞金的價值。',
    ],chart:chart('面對 CO 開到 2bb，小盲拿 A4s 怎麼加注？',()=>['R5','R34'].flatMap(c=>
      [ft,pko].map(k=>[(k===ft?'一般':'賞金')+(c==='R5'?'加到 5':'推到 34'),rate(at(k,'CO-SB'),c,'A4s')])),
      '對手都棄牌了，小盲拿走原本的 4.5bb，沒有人出局。讓別人願意繼續，才有機會把淘汰對手的價值算進來。',['raise','raise','jam','jam'])},
    {title:'大盲能爭誰的賞金？',paragraphs:[
      '小盲加到 5bb，底池 9bb。大盲贏過小盲，對方還剩 2bb，領不到他的賞金。大盲有機會淘汰的是 CO。但只要大盲現在加注，還要等 CO 和小盲兩家決定要不要打。',
      '小盲則有機會領到大盲這筆折算約 5.07bb 的賞金。假設大盲推了，CO 棄牌，小盲再跟 29bb，就能爭兩個盲位各放的 34bb，加上 CO 的 2bb 和 1bb 前注，總共 71bb。賞金要等贏下這一池才能領。',
      '這條線上大盲只能棄牌、加到 10bb 或推。一般賽大盲拿 KK 幾乎全部直接推，PKO 卻約 89% 加到 10bb。AA 兩桌都加到 10bb。看到大盲少推，先確認 KK 這類強牌有多少改加到 10bb，才不會低估這段範圍。',
    ],chart:chart('小盲加到 5bb，大盲用整個範圍再加注的頻率',()=>['R10','R34'].flatMap(c=>
      [ft,pko].map(k=>[(k===ft?'一般':'賞金')+(c==='R10'?'加到 10':'推到 34'),rate(at(k,'CO-BB'),c)])),
      '大盲推的牌變少，加到 10bb 的牌卻變多。解裡沒有提供平跟，不能推論實戰裡補 4bb 看翻牌一定會虧。',['raise','raise','jam','jam'],'%',2)},
    {title:'大盲棄牌了，CO 補 3bb 能留下什麼？',paragraphs:[
      '現在只剩 CO 跟小盲。CO 贏了也淘汰不了小盲。他可以補 3bb，把 9bb 變成 12bb，自己留 19bb，在有位置的情況下打翻後。一般賽開進來的牌只有約 7% 平跟，PKO 變成約 24%。',
      '看 QJs。一般賽有約 79% 推到 24bb，但推比跟只多 0.00185 GTOW EV。PKO 全部跟，跟比推多 0.02845。跟注能留下小盲那些面對全下可能棄牌的弱牌，翻牌沒中時也有機會只輸 5bb。',
      '更值得留意的是 AA。一般賽大多加到 10bb，PKO 只要先開到 2bb 走到這裡，全部跟。假設翻牌是 9、4、2 彩虹面，小盲的 A4s 暫時領先剛才留下來的 QJs，卻不能因為對方翻前只跟注，就把 AA 排除。',
    ],chart:chart('大盲棄牌後，CO 拿這手牌平跟到 5bb 的頻率',()=>
      ['AA','QJs'].flatMap(h=>[ft,pko].map(k=>[h+(k===ft?' 一般':' 賞金'),rate(at(k,'CO-back'),'C',h)])),
      '分母是拿這手牌先開到 2bb、現在又輪到 CO 的次數。看見 QJs 進了跟注範圍，也要查哪些原本會再加的強牌一起留下來。','call')},
    {title:'44 幾乎全部直接推，為什麼跟 55 一樣多？',paragraphs:[
      '看 PKO 的另一邊。CO 拿 44 遇到 5bb，有約 99% 反推，拿 55 只有約 57%。如果小盲要從 A4s 和 A5s 裡挑一手加到 5bb，光看這兩個頻率，會覺得拿走一張 4 更有用。',
      '但 44 從一開始就只有約 58% 會開到 2bb。六組乘上開池頻率，再乘上反推率，剩約 3.44 組。55 六組全開，乘上反推率也有約 3.43 組。一手早在開池時就篩掉四成，另一手到了這裡才改用跟注。',
      '手上拿走一張 4，對手只剩三張 4 可以湊口袋對，六組變三組。套回剛才的權重，A4s 跟 A5s 各擋掉約 1.72 組對應的小對子反推。兩手有差別的地方，得往其他組合找。',
      '兩手都不直接推。A4s 幾乎每次加到 5bb，A5s 卻約 52% 平跟、48% 加到 5bb。後者的兩個動作只差約 0.00003，混合比例可能受求解精度影響。這裡先記兩手都能 3bet，不需要把 A5s 限定成只加注或只平跟。',
    ],chart:chart('PKO 的 CO 會推到 24bb 的小對子還有幾組？',lowPairs,
      '只看最後一次行動，44 推得比 55 多 40% 以上。從開池一路算進來，小盲實際能擋到的量幾乎相同。',null,' 組',2)},
    {title:'A4s 想遇到跟注，碰到全下又該怎麼估？',paragraphs:[
      '把 CO 每手牌開池和回應的頻率都乘回去，再扣掉跟 A4s 撞牌的組合。假設剩下兩家一路攤牌，PKO 的 A4s 對平跟範圍估計有 44% 勝率，對反推範圍只剩 37%。',
      'QJs 就是會拉開差距的一手。A4s 對它有約 56% 勝率。當 QJs 從多推變成全部跟注，A4s 仍然能遇到它，卻更常是在 12bb 的底池先打翻牌。小盲要先行動，四成四的攤牌勝率也未必能全部實現。',
      '遇到 CO 推，原本的 9bb 加上 CO 補進來的 22bb，底池有 31bb。小盲再跟 19bb 爭 50bb。純籌碼要 38%，但贏了能拿 CO 折算約 3.64bb 的賞金，輸了剩 12bb。不能把 38% 當成 PKO 的跟注線。',
      '現在看小盲的決定。A4s 全部棄牌，跟注比棄牌少 0.46516 GTOW EV。換成 AJo，同樣只補 19bb，約 38% 會跟注全下，跟注和棄牌的 EV 差不到 0.0002。這兩手都是加到 5bb 才碰到反推，只有後一手在跟注與棄牌的分界。',
    ],chart:chart('小盲的 A4s 對 CO 各段範圍的估計攤牌勝率',()=>['C','R24'].flatMap(c=>
      [ft,pko].map(k=>[(k===ft?'一般':'賞金')+(c==='C'?'對跟注':'對反推'),pct(range(k,'CO-back','A4s',c).eq)])),
      '兩桌小盲的 A4s 加到 5bb 遇到 24bb 全部棄牌。一般賽估計有四成勝率，超過純籌碼門檻，仍不夠補償落敗時損失的獎金 EV。',null,'%',2)},
    {title:'如果小盲直接推，哪些牌還願意跟注全下？',paragraphs:[
      '把剛才的 5bb 拿掉，改成小盲推到 34bb。先輪到大盲，他得補 33bb，CO 還能跟注全下。一般賽拿 AQs 全部棄牌，PKO 卻有將近 99% 跟注全下。即使贏了不能淘汰小盲，大盲也有機會在 CO 跟進來時拿到他的賞金。',
      '沿著大盲棄牌的路往下走。CO 只能跟注全下到 24bb，小盲多出的 10bb 退回。最後一樣是 50bb，這次要補 22bb 的卻是 CO。他的 KQs 從一般賽全部棄牌變成 PKO 約 99% 跟注全下，贏了仍然拿不到小盲的賞金。',
      '回頭看剛才的 QJs 和 44。PKO 的 CO 看到 5bb，前者每次都平跟，後者幾乎全部直接推。看到小盲直接推，兩手卻全部棄牌。小盲拿 A4s 加到 5bb，能留下 QJs，也給了 44 反推的機會。這兩種結果要分開衡量。',
    ],chart:chart('小盲推 34bb，大盲先決定，再看大盲棄牌後 CO 的跟注全下率',()=>[
      ['大盲','CO-jam-BB'],['CO','CO-jam-back'],
    ].flatMap(([label,slot])=>[ft,pko].map(k=>[label+(k===ft?' 一般':' 賞金'),rate(at(k,slot),'C')])),
      '各列看當下輪到的整段範圍，沒有指定小盲拿 A4s。CO 這兩列只在大盲已棄牌時成立，大盲跟注全下以後的多人對抗要另外查。','call','%',2)},
  ],
  transfer:'同一張 PKO 決賽桌，A5s 和 A4s 擋掉的小對子差不多，也跟著每次加到 5bb 嗎？',
  resolution:'A5s 約 52% 平跟、48% 加到 5bb，兩者只差 0.00003 GTOW EV，可能只是收斂誤差。兩手都放棄了直接推，保留看翻牌的方式卻不同。',
  rule:'考慮賞金前先確認自己能淘汰誰。對方有機會小額跟進時，先把每手牌沿路的頻率乘回去，再分開估他平跟和推回來的兩段牌。',
};

export const thirdFinalLessons=[nine,ace,prize];
