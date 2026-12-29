import nodes from '../../data.js';
import {gap,handEV} from '../../frequency.js';
import {classes} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {openFolds} from '../../preflop-joint.js';
import showdown from '../../showdown.json' with {type:'json'};
import {rate} from '../../third-weights.js';
import {changesByHand} from './field-evidence.js';
import {combos,ev,opening,premium,versus} from './seat-evidence.js';
import {step} from './prize-open-evidence.js';
import {assumedCutoffCall} from './cutoff-forty-replies.js';

const prize=['f17214-CO','f17213-CO'],chip=['f7941-CO','f7949-CO'];
const facing=seat=>[7941,7949].map(t=>'ft-'+t+'-CO-'+seat+'-R2');
const btn=facing('BTN'),sb=facing('SB'),bb=facing('BB');
const prizeBtn=prize.map(id=>'pair-'+id+'-BTN-R2');
const prizeSB=prize.map(id=>'pair-'+id+'-SB-R2-F');
const prizeBB=prize.map(id=>'pair-'+id+'-BB-R2-F-F');
const tables=[17214,17213],tags=['非對稱碼量','40bb','100bb','30bb','25bb','45bb','風險溢價'];
const label=i=>'CO '+nodes[chip[i]].depth;
const pairs=read=>()=>tables.flatMap((t,i)=>read(i,t).map(([name,v])=>[label(i)+' · '+name,v]));
const rounded=(x,d=2)=>+x.toFixed(d);
const pct=x=>rounded(x*100);
const ranges=(i,hand)=>opposition(nodes[chip[i]],hand).find(a=>a.code==='R2');

// Only count hands that could have been dealt together. The first four
// players' folds are unobserved in this estimate.
const folds=(i,holding)=>openFolds(holding,[btn[i],sb[i],bb[i]]);
const jack={
  id:'ft-forty-jack',title:'CO 拿 J9o，從 100bb 換成 30bb，怎麼只算籌碼反而開得更多？',
  ...opening(17214,4,7,'J9o','raise',[...tags,'33','A4o','阻擋效應'],
    [prize[0],chip[0],prize[1],chip[1],...btn,...sb,...bb,...prizeBtn,...prizeSB,...prizeBB],
    Object.fromEntries([[btn,'AJo'],[sb,'K9o'],[bb,'88'],[prizeBtn,'AJo'],[prizeSB,'K9o'],[prizeBB,'88']]
      .flatMap(([ids,h])=>ids.map(id=>[id,h])))),
  holding:'Js9d',
  intro:'千人賽剩最後八人，平均 40bb。前四家棄牌，你在 CO 有 100bb，拿 J♠️9🔷，後面依序是 BTN 25bb、小盲 15bb、大盲 45bb。你是全桌最大碼，這手每次都開到 2bb。換座後你在 CO 有 30bb，這次 J9o 卻每次都棄牌。',
  question:'先把名次獎金拿掉，兩桌都只算籌碼。你會猜哪一桌的 J9o 更常開池？',
  feedback:'居然是你手上只有 30bb 的那桌。先看換了哪些人坐在盲位，再把十二組 J9o 和六組 33 放在一起看。',
  sections:[
    {title:'大盲兩桌都是第三大，哪一桌能讓你出局？',paragraphs:[
      '從 UTG 到大盲，第一桌依序有 20、50、35、30、100、25、15、45bb。第二桌是 100、35、50、15、30、25、20、45bb。八疊籌碼都還在，BTN 和大盲沒動，最短的 15bb 卻從小盲換到了已經棄牌的 HJ。',
      '只算 Chip EV，你有 100bb 時 J9o 約 8% 開到 2bb，剩 30bb 卻有約 67%。拿 3♠️3🔷 剛好相反，原先全開，現在只剩約 57%。',
      '兩桌 J9o 開池和棄牌的 EV 差距都不到 0.001bb。拿 33 就不同了。第一桌開池多賺約 0.14bb，到第二桌才接近打平。頻率跳得大，有時只是兩個動作很接近，還可能有收斂誤差。'
    ],chart:chart('只算籌碼，CO 拿兩手牌各有多常開到 2bb？',pairs(i=>
      ['J9o','33'].map(h=>[h,rate(chip[i],'R2',h)])),
      '每兩列換一桌，左側的 100 和 30 是 CO 的籌碼。直接推的比例在兩桌都不到 0.001%。','raise')},
    {title:'J9o、Q9o 和 K9o，三手加起來多開幾組？',paragraphs:[
      '整體開到 2bb 的比例從 32.32% 到 33.21%，只差不到 1%。但拿十二組去乘，J9o 從約 0.92 組增加到 8 組，Q9o 和 K9o 又各多了約 4.76 組和 3.74 組。',
      '先加總再四捨五入，光這三手就多了約 15.59 組，怎麼比整張表多出來的 11.78 組還多？換成 30bb 的 CO，原本全開的 33 少了 2.59 組，T9o、54s 和 65s 也各自少開了一些。'
    ],chart:chart('CO 從 100bb 換成 30bb，只算籌碼，哪些牌開到 2bb 的組數變了？',()=>
      changesByHand(...chip,'raise',['J9o','Q9o','K9o','A6o','33']),
      '把同一手牌前後兩桌的組數相減。圖裡只列五手，全部起手牌合計增加約 18.42 組、減少約 6.64 組。','raise',combos)},
    {title:'CO 開到 2bb，有多常能讓後面三家都棄牌？',paragraphs:[
      '你拿 J♠️9🔷 開到 2bb。小盲有 15bb 的那桌，估計每一百次有八十次看到 BTN 棄牌，其中約五十三次小盲也棄牌。小盲換成 20bb 的那桌，每一百次開池約有五十七次能讓兩家都棄牌。',
      '看看小盲的 K9o。扣掉你手上的 9🔷，他還有九組。BTN 棄牌後，15bb 的小盲約 34% 跟注，其餘棄牌。換成 20bb，那九組都棄牌了。',
      '兩桌的大盲都只要補 1bb，拿 88 也都會繼續。算到他也棄牌，兩桌都只剩約九次。假如只要有人繼續你就放棄，拿 2bb 去贏盲注和前注共 2.5bb，得有 44.44% 的機會直接贏才打平。J9o 還得靠有人跟進來以後拿回一部分底池。'
    ],chart:chart('CO 拿 J♠️9🔷 開到 2bb，BTN、小盲和大盲有多常一路棄牌？',pairs(i=>{
      const chances=folds(i,'Js9d');
      return ['BTN 棄牌','兩家都棄牌','三家都棄牌'].map((s,j)=>[s,pct(chances[j])]);
    }),'三列都以開池次數為分母。逐組扣掉三家互撞的底牌，乘上各家輪到時的棄牌比例，沒有推估前四家棄了什麼。','fold')},
    {title:'A4o 比 33 更容易偷到盲注，為什麼還是棄牌？',paragraphs:[
      '回到你有 100bb 的籌碼解。你拿 A♠️4🔷，BTN 的 AJo 會少三組，他原本這十二組都會推。換你拿 3♠️3🔷，他只剩一組 33，不過這手原本也只有約 56% 會推。',
      '算完三家，拿 A4o 立刻贏底池的機會約 9.5%，比拿 33 高。但 33 每次都開，A4o 卻約 94% 棄牌。對上 BTN 推的範圍，33 估計還有約 42% 權益，A4o 卻不到 38%。碰到 AJo，兩人同中一對 A，你的 4 還輸踢腳。光看多偷到幾次盲注，判斷不了哪手更值得開。'
    ],chart:chart('換成口袋對或不同花 A，還有多常讓三家全部棄牌？',pairs(i=>
      [['33','3s3d'],['A4o','As4d']].map(([h,c])=>[h,pct(folds(i,c)[2])])),
      '固定你這次開到 2bb，沒有再乘上你會開的比例。對 BTN 的權益另按他推牌的組合加權，忽略兩盲會不會跟，平手各半。','fold')},
    {title:'把獎金放回來，45bb 和 30bb 誰比較怕打光？',paragraphs:[
      '先看第一桌。你輸給大盲還有 55bb，他輸了卻直接拿第八名。先忽略底池裡多出來的錢，按名次獎金估算，兩人打光時他需要的勝率比五成多約 19%。多出來的部分叫風險溢價（RP）。你對他只需要多約 7%。',
      '第二桌你只剩 30bb，就算大盲只打到 30bb，也能讓你出局。反過來你贏了，他還有 15bb。這一桌反而是你承擔較大的出局風險。'
    ],chart:chart('決賽桌兩家單挑，換位前後各自的風險溢價',pairs((i,t)=>[
      ['CO 對大盲',premium(t,4,7)],['大盲對 CO',premium(t,7,4)]
    ]),'先比較誰更怕打光。這裡沒有把 RP 直接加到大盲補 1bb 的底池賠率上。')},
    {title:'決賽桌的 J9o，兩桌剛好分到兩端',paragraphs:[
      '你有 100bb，名次獎金讓開到 2bb 的比例從約 32% 增到 49%。你只有 30bb，卻從約 33% 縮到 29%。拿 J9o，第一桌全開，第二桌全部棄牌，和只算籌碼時的順序完全倒過來。',
      '再看 33。第一桌仍然全開，第二桌卻從開了一半多變成全部棄牌。現在輪到 BTN 和大盲，兩人面對的 CO 開池範圍都換了，不能把剛才算出的棄牌比例直接沿用到決賽桌。'
    ],chart:chart('每桌各自比較，CO 整體開到 2bb 的比例',pairs(i=>[
      ['籌碼',rate(chip[i],'R2')],['決賽桌',rate(prize[i],'R2')]
    ]),'同一組內的八份籌碼和座位都相同。兩組之間有六個位置的碼量改變，不能把差額全歸給小盲或大盲。','raise')},
    step('前兩家更常棄牌，怎麼最後反而更難偷到盲注？',[
      '決賽桌上，你有 100bb，拿 J♠️9🔷 開池，估計約 32.63% 能直接贏。只算籌碼時約 8.83%。換到 30bb 那桌，J9o 根本不開。改拿 K♠️9🔷 來比，第一桌全開，第二桌約 46% 開到 2bb。',
      '固定拿 K9o 開了池。你有 100bb，每一百次約六十八次能讓 BTN 和小盲都棄牌。你有 30bb，能過前兩家的機會反而更多，約七十六次。可是等到這兩家都棄牌，大盲對 100bb 的你約 49% 棄牌，對 30bb 的你只剩約 26%。',
      '把兩步乘回去，你有 100bb 時約三次就有一次直接贏，30bb 時約五次才有一次。只算籌碼時，同樣拿 K9o 開到 2bb，兩桌都只有約 9%。這次最大的分別，要等最後一家表態才看得出來。'
    ],'計入名次獎金，CO 拿 K♠️9🔷 開到 2bb，從 BTN 到大盲有多常一路棄牌？',pairs(i=>{
      const chances=openFolds('Ks9d',[prizeBtn[i],prizeSB[i],prizeBB[i]]);
      return ['BTN 棄牌','兩家都棄牌','三家都棄牌'].map((s,j)=>[s,pct(chances[j])]);
    }),'每列都從 CO 已經開池算起，逐組扣掉四家之間重複的牌。和前面的籌碼解一樣，先忽略 CO 之前四家棄了什麼。','%','fold'),
  ],
  transfer:'決賽桌你有 30bb，拿 A♠️4🔷 開池約有 19.43% 能直接贏，和 K9o 的 19.36% 很接近。兩手都約一半開到 2bb 嗎？',
  resolution:'A4o 只有約 2% 開池。兩手開池和棄牌的獎金 EV 都差不到 0.0002。有人繼續之後能拿回多少，足以影響這種邊緣決定，精確的混合比例也可能受收斂誤差影響。',
  rule:'最大碼換位，先找出身後還有誰能讓你出局。比較兩桌時，各自從籌碼解出發，別把高牌的阻擋效應直接當成開池的全部收益。',
};

function portion(rows,keep){
  let count=0,won=0;
  for(const {name,w,eq} of rows.kept)if(keep(name)){
    count+=w;
    won+=w*eq;
  }
  if(!count)throw Error('No combinations in this CO range');
  return {equity:won/count,share:count/rows.weight};
}

// A conditional showdown with SB alone. CO has folded the 2bb open,
// BB has folded the blind, and the excess of BTN's 25bb comes back.
function blindAlone(i,hand){
  const {stacks,pot}=nodes[btn[i]],risk=Math.min(stacks[5],stacks[6]);
  const final=pot-.5+2*risk;
  const equity=showdown.matrix[classes.indexOf(hand)][classes.indexOf('99')]/10000;
  return rounded(equity*final-risk,3);
}

const commonTags=['決賽桌','ICM','Chip EV','千人賽','CO','BTN','BB','3bet jam',...tags];
const wheel={
  id:'ft-forty-wheel',title:'BTN 兩桌都推 6.8%，A5s 怎麼從八成跟注換成幾乎每次推？',
  tags:[...commonTags,'A5s','A5o','KQo','KQs','阻擋效應'],
  focus:'A5s',holding:'As5s',nodeIds:[...btn,...chip,...prize],
  focusByNode:Object.fromEntries([...chip,...prize].map(id=>[id,'J9o'])),
  pressurePreset:{id:'t17214',hero:5,villain:4,pressureMetric:'rp'},
  intro:'前面四家棄牌，100bb 的 CO 開到 2bb。你在 BTN 拿 A♠️5♠️，手上有 25bb，兩盲各有 15bb 和 45bb。先只算籌碼，這手約八成跟注。把 CO 換成 30bb，那桌卻有將近 99% 直接推。',
  question:'CO 兩次都能讓你出局，你也都只能推 25bb。你會先檢查哪個位置的籌碼？',
  feedback:'你左手邊的小盲從 15bb 變成 20bb。你推了，假如只有小盲跟注，你輸了會剩多少籌碼？先把兩桌會推的牌各自攤開來看。',
  sections:[
    {title:'你推 25bb，這一注可能讓誰打光？',paragraphs:[
      '只算籌碼。第一桌從 CO 到大盲依序是 100、25、15、45bb，第二桌是 30、25、20、45bb。前四個位置也換過，依序從 20、50、35、30bb 變成 100、35、50、15bb。',
      '你跟到 2bb，兩盲還沒表態。只要兩盲都棄牌，你跟 CO 就能用 23bb 的有效後手，打 6.5bb 的底池。你若改推，兩盲都棄牌了，CO 兩次都要再補 23bb，跟完是 52.5bb。',
      '兩桌 BTN 直接推約 6.8%，加到 5bb 和只跟也都差得不多。問題是，拿 A5s 推的次數差了這麼多，哪幾手補回去了？'
    ],chart:chart('CO 開到 2bb，BTN 三種繼續方式各用多少？',pairs(i=>[
      ['跟注',rate(btn[i],'C')],['加到 5',rate(btn[i],'R5')],['推 25',rate(btn[i],'RAI')]
    ]),'六列都是 Chip EV 的選擇，分母是輪到 BTN 的全部手牌。兩桌各有接近八成棄牌。',
    ['call','raise','jam','call','raise','jam'])},
    {title:'A5s 多推三組，光一手 KQo 就補得回來',paragraphs:[
      'A5s 有四組，從 19.73% 推增加到 98.69%，約多推 3.16 組。KQo 的推率只從約 75% 降到 46%，可是不同花有十二組，這一手就少推 3.50 組。',
      '只換花色，KQs 又從幾乎不推增加到約 55%。把所有 169 類起手牌逐一比較，兩桌同樣用來反推的約 82.86 組，少掉 7.34 組，又加進 7.59 組。原本約九十組，換完還是約九十組。'
    ],chart:chart('CO 從 100bb 換成 30bb，BTN 推 25bb 的牌多了或少了幾組？',()=>
      changesByHand(...btn,'jam',['A5s','KQs','KQo','A2s']),
      '同一手牌拿來推的比例，先乘上四組或十二組再相減。這裡列出四手，沒有把沒推的牌都算成平跟。','jam',combos)},
    {title:'每次拿 A5s 都選跟注，會錯多少？',paragraphs:[
      'CO 有 100bb，A5s 平跟的 EV 約 0.219bb，推約 0.216bb。換成他有 30bb，平跟約 0.251bb，推約 0.255bb。兩桌推和跟的差距都不到 0.004bb。',
      '第二桌的 KQs 甚至有 55% 推，推的 EV 還比跟注低約 0.001bb。遇到這種接近打平的混合打法，頻率和 EV 都可能受收斂誤差影響。',
      '真正容易少賺的是只記得這手有一張 A，拿到不同花的 A5 也照著推。第二桌拿 A5o 推，比直接棄牌少賺約 0.50bb。'
    ],chart:chart('拿這三手在 BTN 推 25bb，比跟注多賺多少？',pairs(i=>
      ['A5s','KQo','KQs'].map(h=>[h,gap(btn[i],h,'RAI','C')])),
      '每一列都是同一桌同一手，負數表示平跟較好。A5o 連平跟都虧，兩桌的原解都棄牌。',null,'bb')},
    {title:'擋到的 AA 和 AK 一樣多，A5o 輸在哪裡？',paragraphs:[
      '固定 CO 有 30bb。把手上的 5♠️ 換成 5🔷，你擋掉的都是三組 AA 和四組 AK。假設只看 CO 開到 2bb 的 QQ、KK、AA 和 AK，原本約三十四組，扣完都剩約二十七組。',
      '如果對手拿 AKo，你拿 A5s 約有 32% 權益，A5o 只剩約 27%。例如對方是 A❤️K☘️，翻出 Q♠️8♠️2❤️。兩張黑桃可以聽花，只有 A♠️ 就得轉河連發兩張黑桃才行。',
      '換成 KQo，少掉三組 KK、三組 QQ、四組 AK，留下的更少。但對方拿 AK，兩人都只中一對 K 時，你的 Q 踢腳仍然輸給他的 A。'
    ],chart:chart('只看 CO 開到 2bb 的 QQ 以上和 AK，BTN 各有多少攤牌權益？',()=>
      ['A5s','A5o','KQo','KQs'].map(h=>[h,pct(portion(ranges(1,h),x=>['QQ','KK','AA','AKs','AKo'].includes(x)).equity)]),
      '這是假設只遇到這幾手。按 CO 的開池比例加權，抽樣合法花色和公共牌，平手算一半，沒有把它當成實際跟注全下的範圍。')},
    {title:'如果跟你的是 99，誰坐小盲有什麼差別？',paragraphs:[
      '你推了 25bb，假設只有小盲拿 99 跟注全下，大盲和 CO 都棄牌。小盲有 15bb 時，沒人跟的 10bb 退給你。兩份 15bb，加上 CO 留的 2bb、大盲和前注各 1bb，一共 34bb。',
      '拿 A5s 對 99 約有 34.11% 權益。平均拿回約 11.60bb，扣掉你真正要出的 15bb，約虧 3.40bb。小盲換成 20bb，這次底池 44bb，輸了只剩 5bb。牌力沒變，這一種結果卻要多虧約 1.59bb。',
      '所以小盲變深，不能單看這個例子就說 A5s 應該多推。對方多常跟、CO 會不會也跟，以及你只跟 2bb 以後會遇到什麼，都還沒算。'
    ],chart:chart('試算只被小盲的 99 跟注全下，BTN 推 25bb 的籌碼盈虧',pairs(i=>
      ['A5s','A5o'].map(h=>[h,blindAlone(i,h)])),
      'CO 100bb 那桌，小盲有 15bb。CO 30bb 那桌，小盲有 20bb。這裡指定一手 99，沒有套用小盲面對 CO 開池的打法。',null,'bb')},
    {title:'換回決賽桌，哪一個對手的壓力沒有變？',paragraphs:[
      '把名次獎金算回來。你對 CO 打光，兩次輸了都會出局。可是對 100bb 的 CO，風險溢價約 14.39%，對 30bb 的 CO 已經降到約 11.41%。第二桌你贏了他只剩 5bb，第一桌他還有 75bb。',
      '對小盲的風險溢價卻增加。只剩你和 45bb 的大盲這一對，手上兩疊籌碼都沒動，其他六疊只是換位，風險溢價仍然是 12.5%。'
    ],chart:chart('決賽桌 BTN 對三家各自打光的風險溢價',pairs((i,t)=>
      ['CO','小盲','大盲'].map((s,j)=>[s,premium(t,5,[4,6,7][j])])),
      '每列只算兩人打光。前面兩桌的 6.8% 都只算籌碼。後面換 BTN 拿 QJs 時，再看名次獎金怎麼改變整段反推範圍。')},
  ],
  transfer:'回到只算籌碼，CO 有 30bb。A5s 幾乎每次推，A4s 一樣擋一張 A，也跟著推嗎？',
  resolution:'A4s 約 90% 跟注，約 10% 加到 5bb，只有 0.1% 推。推比跟注少約 0.008bb，兩手的差距仍比頻率看起來小。',
  rule:'換座後兩桌都推一樣多，先把同花四組和不同花十二組乘回去。再從每一個可能跟注的人看，你真正要出的籌碼有多少。',
};

const raiseCode=['R8.5','R7.5'],jamCode=['RAI','R30'];
const twoOvercards=h=>/^[AKQJT9][AKQJT9][so]$/.test(h);

// Hypothesis for both CO openers. Never use this calling rule to compute
// the original EV or infer how the other player actually calls a shove.
function assumedCall(i){
  const {stacks,pot}=nodes[bb[i]];
  const cap=Math.min(stacks[4],stacks[7]);
  const risk=cap-1,extra=cap-2;
  const calls=portion(ranges(i,'88'),assumedCutoffCall);
  const called=(pot+risk+extra)*calls.equity-risk;
  return {called,total:pot*(1-calls.share)+called*calls.share};
}

const eights={
  id:'ft-forty-eights',title:'大盲都是 45bb，拿 88 怎麼一桌常補 1bb，另一桌幾乎每次推到 30bb？',
  tags:[...commonTags,'88','33','66','TT','有效籌碼'],
  focus:'88',holding:'8s8d',nodeIds:[...bb,...chip,...prize],
  focusByNode:Object.fromEntries([...chip,...prize].map(id=>[id,'J9o'])),
  pressurePreset:{id:'t17214',hero:7,villain:4,pressureMetric:'rp'},
  intro:'前四家都棄牌，100bb 的 CO 開到 2bb，BTN 25bb、小盲 15bb 也棄牌。你在大盲有 45bb，拿 8♠️8🔷。只算籌碼，這手約 78% 跟注。換到 CO 只有 30bb 的那桌，你幾乎每次都推到 30bb。',
  question:'對上兩桌的開池範圍，你的 88 都有約 57% 到 58% 攤牌權益。為什麼推回去的收益能差這麼多？',
  feedback:'先假設兩個 CO 都只拿 99 以上、AK 和 AQ 跟注全下。手牌都一樣，你被跟到的那一次會虧多少？',
  sections:[
    {title:'補 1bb，兩桌都能看到翻牌',paragraphs:[
      '底池已經有 4.5bb。你跟到 2bb，翻牌底池 5.5bb，你先行動。假如能直接看到攤牌，拿到 18.18% 的底池就打平。實際上還有三條街，你常會看到公牌上有比 8 大的牌，未必每次都能看到河牌。',
      '換成直接推，CO 有 100bb 時，你得再放 44bb。CO 只有 30bb 時，你最多再放 29bb，輸了還有 15bb。這次小盲也換成 20bb，前面四家的籌碼從 20、50、35、30bb 換成 100、35、50、15bb，但這幾家都已經棄牌。'
    ],chart:chart('只算籌碼，45bb 大盲的 88 怎麼回應 CO 開到 2bb？',pairs(i=>[
      ['跟注',rate(bb[i],'C','88')],['加到 '+raiseCode[i].slice(1),rate(bb[i],raiseCode[i],'88')],
      [i?'推到 30':'推 45',rate(bb[i],jamCode[i],'88')]
    ]),'圖裡只看 88。換成大盲的全部手牌，推 45bb 不到 0.001%，推到 30bb 的那桌也只有約 3.21%。',
    ['call','raise','jam','call','raise','jam'])},
    {title:'你手上的兩張 8，擋不掉對手的 J9o',paragraphs:[
      '兩桌 CO 開到 2bb 的牌約有 429 組和 440 組。你拿走兩張 8，對手的 88 從六組變成一組，A8 之類的牌也少了一半。扣完各剩約 402 組和 413 組。',
      '兩張都比 8 大、點數又不同的牌，兩桌分別占約 51% 和 53%。例如 J9o，從第一桌開不到一組變成第二桌約八組。你對它有約 54.57% 權益。如果你推到 30bb 能讓它棄牌，對手就放棄了原本約 45% 的攤牌權益。'
    ],chart:chart('假設一路攤牌，88 對 CO 開到 2bb 的牌有多少權益？',pairs(i=>{
      const g=ranges(i,'88');
      return [['全部開池',pct(g.eq)],['兩張高牌',pct(portion(g,twoOvercards).equity)]];
    }),'兩張高牌只算兩張都比 8 大的非口袋對。按開池組數加權，每種對局抽樣 25 萬次合法花色和公牌，平手分半，未推估其他人棄了哪些牌。')},
    {title:'假如 CO 只拿 99 以上、AK 和 AQ 跟注全下',paragraphs:[
      '六種口袋對共三十六組，AK 和 AQ 各十六組，合計約六十八組。兩桌的 88 對這批牌都只有約 35.64% 權益。剛才的 J9o 能讓你領先，這個假設卻把它全放進棄牌了。',
      '打到 45bb，兩份 45bb 加上小盲和前注，底池有 91.5bb。你平均分到約 32.61bb，扣掉此刻還得放的 44bb，約虧 11.39bb。換成打到 30bb，底池是 61.5bb，扣掉 29bb，約虧 7.08bb。'
    ],chart:chart('假設只被這六十八組跟注，88 在被跟到時平均賺賠多少？',()=>
      tables.map((_,i)=>[i?'打到 30bb':'打到 45bb',rounded(assumedCall(i).called,3)]),
      '從大盲面對 2bb 的決定開始算，已放的 1bb 不重扣。這裡還沒算 CO 棄牌時你贏的底池。',null,'bb')},
    {title:'把 CO 棄牌的那些次數加回來',paragraphs:[
      '用剛才的六十八組，除以扣完你兩張 8 的開池組數。兩桌估計有 16.93% 和 16.45% 會跟。剩下那些次數，你都能贏下眼前的 4.5bb。第一桌算出來約賺 1.81bb，第二桌約賺 2.60bb。',
      '兩桌的試算都比原解高了一點。能不能就說 CO 其實跟得比較多？如果他多跟的是 77，你對它有約 82% 權益，反而希望它跟。後面回到 30bb 那桌，會把 CO 真正會跟的每一手都加回來，再檢查六家棄牌的影響。'
    ],chart:chart('88 直接推的籌碼 EV，試算和原解各是多少？',pairs(i=>[
      ['試算',rounded(assumedCall(i).total,3)],['原解',rounded(handEV(bb[i],'88',jamCode[i]),3)]
    ]),'試算把跟注和棄牌的收益按比例相加。原解直接看大盲拿 88 推的 EV，沒有替 CO 指定跟注範圍。',null,'bb')},
    {title:'直接推比跟注多賺半個大盲，還要跟哪個動作比？',paragraphs:[
      '回到原解。CO 有 100bb，你補 1bb 或加到 8.5bb，都能賺約 2.11bb，推卻只賺約 1.69bb。這一桌最值得避免的是直接打到 45bb。',
      'CO 只有 30bb，你推比跟注多賺約 0.50bb。可是加到 7.5bb 也能賺約 2.46bb，離推只差約 0.011bb。CO 如果只跟，底池就有 16.5bb，兩人還有 22.5bb 的有效後手，翻後仍然是你先行動。',
      '拿 99 也是一樣。大盲約有 84% 全下，其餘加到 7.5bb。全下比加到 7.5bb 只多約 0.003bb，卻比平跟多約 0.57bb。想把這手打得簡單一點，先記住要加注。'
    ],chart:chart('88 直接推，比另外兩種打法多賺多少？',pairs(i=>[
      ['推減跟',gap(bb[i],'88',jamCode[i],'C')],['推減加注',gap(bb[i],'88',jamCode[i],raiseCode[i])]
    ]),'兩桌的非全下加注分別是加到 8.5bb 和 7.5bb。負數表示直接推比較差。',null,'bb')},
    {title:'既然 88 推，小一點的對子都跟著推嗎？',paragraphs:[
      '固定 CO 有 30bb。33 約七成推，其餘跟注。推比加到 7.5bb 多賺約 0.28bb，但推和跟的差距還不到 0.001bb。拿 66 卻約 69% 加到 7.5bb，其餘跟注，完全不推。',
      '再看 TT。推比跟注多賺約 0.73bb，比 88 的差距還大。結果 TT 幾乎每次都加到 7.5bb，這個動作又比推多賺約 0.005bb。這麼小的差距可能受收斂誤差影響，不需要硬背哪一對用哪個尺寸。'
    ],chart:chart('CO 有 30bb，換三手口袋對推回去，跟注和加到 7.5bb 哪個更接近？',()=>
      ['33','66','TT'].flatMap(h=>[[h+' 推減跟',gap(bb[1],h,'R30','C')],[h+' 推減加注',gap(bb[1],h,'R30','R7.5')]]),
      '每一手都把推到 30bb 和另兩個動作各比一次。33 要小心加到 7.5bb，TT 要小心只跟。',null,'bb')},
    {title:'把名次獎金放回來，還能用同一批開池牌算嗎？',paragraphs:[
      '決賽桌上，100bb 的 CO 開到 2bb 的比例升到約 49%，30bb 的 CO 卻縮到約 29%。你拿 88 對前者約有 61% 權益，對後者只剩約 56%。',
      '可是你和 100bb 的 CO 打光，輸了就出局。先忽略盲注和前注，兩人打光時，你的打平勝率比五成高約 18.95%。對上 30bb 的 CO，你的風險溢價降到約 8.92%。就算對手開得更寬，你也可能承擔更高的出局風險。'
    ],chart:chart('大盲拿 88，只換 CO 開到 2bb 的範圍，攤牌權益怎麼變？',pairs(i=>[
      ['籌碼',versus(chip[i],'88','R2','eq')],['決賽桌',versus(prize[i],'88','R2','eq')]
    ]),'這裡看 CO 的全部開池牌。後面從大盲的 Q5o 看回來，會發現 88 在這兩桌計入名次獎金後都只跟注。')},
  ],
  transfer:'只算籌碼，30bb 的 CO 開到 2bb。你在大盲改拿 99，應該先拿直接推跟哪一個選項比？',
  resolution:'先比加到 7.5bb。99 約 84% 推，其餘加到 7.5bb。兩者只差約 0.003bb，光跟注卻比推少賺約 0.57bb。',
  rule:'補 1bb 的價格相同，推回去的成本卻可能差很多。先算打光時誰真正要出多少，再找出最接近直接推的另一個動作。',
};

const btnSize=['R5','R4.5'],bbSize=['R11','R7'],bbJam=['R45','R30'];
const btnColors=['call','raise','jam','call','raise','jam'];
const buttonChoices=read=>pairs(i=>[
  ['平跟',read(i,'C')],['加到 '+btnSize[i].slice(1),read(i,btnSize[i])],['推 25',read(i,'R25')],
]);

const buttonQueen={
  id:'ft-forty-button-queen',title:'BTN 拿 QJs，對 100bb 的 CO 幾乎全推，換成 30bb 怎麼常常棄牌？',
  tags:[...commonTags,'QJs','JTs','A5s','AJs','AQo','阻擋效應'],
  focus:'QJs',holding:'QsJs',nodeIds:[...prizeBtn,...btn,...prize,...chip],
  pressurePreset:{id:'t17214',hero:5,villain:4,pressureMetric:'rp'},
  intro:'決賽桌剩八人，均碼 40bb。前四家都棄牌，100bb 的 CO 開到 2bb。你在 BTN 有 25bb，拿 Q♠️J♠️。小盲 15bb、大盲 45bb 都還沒行動。要是打光，你對 CO 的風險溢價約 14.39%。',
  question:'換到另一桌，CO 有 30bb，小盲有 20bb，你對 CO 的風險溢價降到 11.41%。風險溢價比較低，QJs 會更常全下嗎？',
  feedback:'剛好相反。面對 100bb 的 CO，QJs 約 99% 推。換成 30bb，約 58% 棄牌，幾乎不推。先把兩個 CO 都會開的牌和只有第一家才開的牌分開看。',
  sections:[
    step('你留在牌局裡的次數其實很接近',[
      '兩桌都是同樣八疊籌碼，BTN 和大盲沒換，其他六個位置都換了。100bb 從 CO 換到已棄牌的 UTG，最短的 15bb 從小盲換到 HJ。你若推 25bb，兩盲都棄牌，CO 都要再補 23bb。你贏了，第一桌的 CO 還有 75bb，第二桌只剩 5bb。',
      '只算籌碼時，兩桌的 BTN 都會推約 6.8%。放回名次獎金，面對 100bb 的 CO 約推 4.14%，對 30bb 的只剩 1.34%。這一次你還會拿約 1.88% 的牌平跟，兩桌最後都棄了約 88%。',
    ],'決賽桌，CO 開到 2bb 後 BTN 的三種繼續方式',
    buttonChoices((i,k)=>rate(prizeBtn[i],k)),
    '第一桌平跟約 0.03%，換算只有約 0.38 組。兩桌都可以平跟，小尺寸的 3bet 則分別加到 5bb、4.5bb。','%',btnColors),
    step('把 Q 換成 T，原來會推的四組還在嗎？',[
      '先只算籌碼。你拿 QJs，第一桌約 83% 推，第二桌更常推。JTs 更乾脆，兩桌幾乎每次都推。換到決賽桌，只有第一桌的 QJs 還常推，JTs 連在第一桌都約 99.58% 棄牌。',
      '再看 Q♠️J🔷。你換掉一張牌的花色，擋掉的 QQ、JJ 各三組都沒變，面對 100bb 的 CO，QJo 卻約一半棄牌、一半加到 5bb，完全不推。光靠 Q 和 J 能少遇到幾組大對子，還解釋不了這四組同花牌。',
    ],'BTN 推到 25bb 的頻率，先只算籌碼，再計入名次獎金',
    pairs(i=>['QJs','JTs'].flatMap(h=>[[h+' 籌碼',rate(btn[i],'RAI',h)],[h+' 決賽桌',rate(prizeBtn[i],'R25',h)]])),
    '每列的分母都限於拿到該手牌的次數。第二桌決賽桌的 QJs 只有 0.11% 推，其餘分成平跟、加到 4.5bb 和棄牌。','%','jam'),
    step('你在第二桌少遇到三十六組踢腳輸你的牌',[
      '只看決賽桌。第一桌的 CO 開到 2bb 約有 651 組。扣掉你手上的 Q♠️J♠️，剩約 587 組。你還能碰到九組 Q9o、九組 J9o。把 9 換成 8，又有十八組。假如對手拿 J❤️9🔷，翻出 J☘️6🔷2❤️，兩家都是頂對，你靠 Q 踢腳領先。',
      '第二桌的 CO 只開約 380 組，扣掉你的牌後約剩 336 組。剛才那三十六組全都沒開。反過來，讓你配到頂對還可能輸踢腳的 AQo、KQo、AJo、KJo，兩桌各有三十六組，占比卻從約 6% 提高到 11%。',
    ],'固定 BTN 拿 QJs，CO 開到 2bb 的兩批牌各有幾組？',
    pairs(i=>{
      const {kept}=opposition(nodes[prize[i]],'QJs').find(a=>a.code==='R2');
      return [['小踢腳',['Q9o','Q8o','J9o','J8o']],['大踢腳',['AQo','KQo','AJo','KJo']]].map(([name,list])=>
        [name,rounded(kept.reduce((s,t)=>s+(list.includes(t.name)?t.w:0),0))]);
    }),
    '只數這八種不同花的牌。CO 拿到它們會開池，並不表示 BTN 全下時他會跟注。',combos,'raise'),
    step('整段開池牌一起算，怎麼 A5s 排在 QJs 前面？',[
      '假設只剩你跟 CO，把剛才兩批牌分別發完五張公牌。QJs 對小踢腳那批約有 74% 權益，對大踢腳那批約 31%。把兩桌各自所有開池牌加回來，QJs 估計從 51.90% 降到 46.56%。',
      '改拿 A♠️5♠️，兩桌對整段開池牌的權益都比 QJs 高。光看這張圖，會以為第一桌更該拿 A5s 推。問題是你推完，CO 可以選哪些牌留下來，兩盲也還能跟注。若選擇小一點的 3bet，你還能在有人推回來時棄牌。',
    ],'假設對 CO 的全部開池牌攤牌，BTN 平均能分到多少底池？',
    pairs(i=>['QJs','JTs','A5s'].map(h=>[h,versus(prize[i],h,'R2','eq')])),
    '扣除 BTN 的底牌，按每手開池牌的組數加權。各種對戰抽樣 25 萬次合法花色和公牌，平手分半。未計其他人的牌。'),
    step('在第一桌推，比有位置平跟多賺多少？',[
      '拿 QJs 對 100bb 的 CO，平跟比直接棄牌多約 0.01980 個 GTOW EV 單位。推多 0.02598，所以如果原本就願意跟，推其實只再多賺 0.00618。加到 5bb 卻連平跟都不如。',
      '換到第二桌，平跟和棄牌幾乎打平。原解約 36% 跟注、58% 棄牌，還有約 6% 加到 4.5bb。三種行動的獎金 EV 很接近，可能受收斂誤差影響。真正要避開的是照第一桌的習慣推 25bb，這次比棄牌少 0.02742。',
    ],'BTN 拿 QJs，三個動作各自比棄牌多多少獎金 EV？',
    buttonChoices((i,k)=>gap(prizeBtn[i],'QJs',k,'F')),
    '兩桌都用該桌棄牌的獎金 EV 當基準。開池範圍、兩盲的壓力和可以加注的尺寸一起變了，無法只靠 RP 解釋差額。',ev,btnColors),
    step('換成同花 A，你會用 5bb 還是平跟？',[
      '回到 A5s。只算籌碼，對 30bb 的 CO 約 99% 會推。計入名次獎金後，這桌有 78.75% 加到 4.5bb，13.61% 平跟，推只剩 7.63%。平跟的獎金 EV 甚至比加到 4.5bb 多 0.00059，推卻比平跟少 0.01404。',
      '假如改拿 AJs，你還是擋住三組 AA 和四組 AK。對 100bb 的 CO，AJs 和 A5s 都很常加到 5bb。對 30bb 的 CO，AJs 卻幾乎每次都平跟。這樣一來，像 JTo 和 QJo 這些你配到一對 J 能贏踢腳的開池牌，就還有機會跟你看翻牌。',
    ],'決賽桌兩手同花 A，各有多少拿去平跟或小尺寸 3bet？',
    pairs(i=>['A5s','AJs'].flatMap(h=>[[h+' 平跟',rate(prizeBtn[i],'C',h)],[h+' 加到 '+btnSize[i].slice(1),rate(prizeBtn[i],btnSize[i],h)]])),
    '這裡只列兩種打法，沒有把棄牌和推的頻率加在裡面。第一桌的 A5s 也有約 3.21% 推。','%',Array(4).fill(['call','raise']).flat()),
    step('你在第二桌看到 BTN 推，最常碰到哪一手？',[
      '換到旁觀者的角度，先不指定其他家的底牌。第二桌的 BTN 拿 AQo 約 92% 推，十二組乘完約 11.04 組。這桌一共約 17.76 組會推，光 AQo 就占約 62%。第一桌拿 AQo 推的比例還高一點，卻只占全部反推約 22%。',
      '把 Q 換成 J。第一桌 AJo 約 68% 推，推的獎金 EV 卻比加到 5bb 少 0.00008，兩者幾乎打平。第二桌不推，改成幾乎每次加到 4.5bb。假如你要跟 BTN 的全下，不該只看他這次有多常推，再假設他拿 AJo 和 AQo 的機會一樣大。',
    ],'決賽桌，拿到 AJo 或 AQo 時，BTN 自己有多常推？',
    pairs(i=>['AJo','AQo'].map(h=>[h,rate(prizeBtn[i],'R25',h)])),
    '拿到 AQo 時多常推，分母是十二組 AQo。已經看到推，問其中幾成是 AQo，分母則是整段全下範圍。','%','jam'),
  ],
  transfer:'第二桌，CO 有 30bb。你在 BTN 把 Q♠️J♠️ 換成 K♠️J♠️，還會棄掉一半以上嗎？',
  resolution:'KJs 不棄牌，約一半推、一半跟。平跟和全下的獎金 EV 只差 0.00010。你仍然擋到一張 J，這次卻能在 J 高的翻牌贏過對手的 QJ。',
  rule:'看到整體反推率變了，分別查哪幾手還會推、哪幾手改用小一點的 3bet，最後再看對手的開池牌裡，你原本能贏的組合還在不在。',
};

const blindFive={
  id:'ft-forty-queen-five',title:'CO 開得更緊，大盲拿 Q5o 怎麼從全部棄牌變成幾乎每次都打？',
  tags:[...commonTags,'Q5o','K2o','43o','88','QQ','AKo','A2o','3bet'],
  focus:'Q5o',holding:'Qs5d',nodeIds:[...prizeBB,...bb,...prize,...chip],
  focusByNode:Object.fromEntries([...prize,...chip].map(id=>[id,'J9o'])),
  pressurePreset:{id:'t17214',hero:7,villain:4,pressureMetric:'rp'},
  intro:'決賽桌剩八人，均碼 40bb。前四家棄牌，100bb 的 CO 開到 2bb，BTN 25bb 和小盲 15bb 都棄牌。你在大盲有 45bb，拿 Q♠️5🔷，補 1bb 就能爭 5.5bb。這桌的 CO 連 J9o 都開，你要跟嗎？',
  question:'另一桌的 CO 有 30bb，J9o 棄牌，整體只開約 29%。BTN 仍是 25bb，小盲有 20bb。碰到這家比較挑牌的 CO，Q5o 哪來那麼多繼續打的理由？',
  feedback:'第二桌的 Q5o 約 53% 跟注，46% 加到 7bb。你對開池牌的攤牌權益明明降低，卻能用更便宜的尺寸加注。再想想，這桌誰有辦法淘汰誰？',
  sections:[
    step('同樣能補 1bb，多出來的棄牌在哪一桌？',[
      '只算籌碼，兩桌都棄不到兩成，Q5o 都留下來。換到決賽桌，CO 有 100bb 時你卻棄了將近一半的牌。你若輸給他會出局，他輸了還有 55bb，仍然領先另外六家。最短的 15bb 已經棄牌。',
      '第二桌還是同樣八疊籌碼。100bb 在 UTG，15bb 在 HJ，都已經棄牌。現在你最多輸掉 30bb，還能剩 15bb。你對 CO 的風險溢價從約 18.95% 降到 8.92%，CO 對你的則從約 7.06% 升到 13.72%。',
    ],'BTN 和小盲都棄牌後，大盲有多少牌直接放棄？',
    pairs(i=>[['只算籌碼',rate(bb[i],'F')],['決賽桌',rate(prizeBB[i],'F')]]),
    '分母是已經輪到大盲時的所有手牌。風險溢價量的是兩人打光時的壓力，不能把這個數字直接加到補 1bb 的底池賠率上。','%','fold'),
    step('這次加注，得多放 6bb 還是 10bb？',[
      '拿 Q♠️5🔷，你在第一桌可以加到 11bb。大盲已放 1bb，還要拿出 10bb 去爭桌上的 4.5bb。假設一有人繼續就全部放棄，得有約 69% 直接收池才打平。這次原解連補 1bb 都不願意，Q5o 全部棄牌。',
      '第二桌加到 7bb，只需要再放 6bb。同樣做一次只算籌碼的假設，6 除以 10.5，約要 57% 直接收池。價格差了不少。真的被跟，翻牌底池 15.5bb，還有 23bb 的有效後手，你先行動，仍有機會在翻後贏下這池。',
      '兩桌都沒有只改尺寸。開池牌、有效籌碼和誰會出局也都變了。上面兩個數字只是方便比價，並沒有說 CO 真的棄了這麼多。',
    ],'決賽桌的大盲拿 Q5o，面對 2bb 開池怎麼選？',
    pairs(i=>[['棄牌','F'],['平跟','C'],['加到 '+bbSize[i].slice(1),bbSize[i]],['推到 '+bbJam[i].slice(1),bbJam[i]]]
      .map(([s,k])=>[s,rate(prizeBB[i],k,'Q5o')])),
    '大盲有 45bb。第二桌的「推到 30」只讓 CO 打光，沒人能跟的 15bb 留在大盲手上。','%',Array(2).fill(['fold','call','raise','jam']).flat()),
    step('如果保證能看到河牌，哪一桌反而比較好打？',[
      '你拿 Q5o，假設一路過牌，對 100bb 的 CO 約有 39% 權益，對 30bb 的 CO 卻只有約 34%。前者有十二組 J9o 和十二組 J8o 都會開，後者一組都沒有。你的 Q 沒擋到這二十四組牌，對這兩手都有約 56% 到 58% 權益。',
      '看另一邊，你手上的 Q♠️ 把對方 QQ 從六組減到三組，AQo 和 KQo 各從十二組減到九組。真碰上這些不同花的 AQ 或 KQ，即使翻牌是 Q❤️7🔷2☘️，你也可能中頂對還輸踢腳。翻牌以後的決定會影響你能拿回多少。',
    ],'各自對上 CO 開到 2bb 的整段範圍，大盲的估計攤牌權益',
    pairs(i=>['Q5o','K2o','43o'].map(h=>[h,versus(prize[i],h,'R2','eq')])),
    '只看兩家，按扣掉大盲底牌後的開池組數加權。每一種對戰抽樣 25 萬次合法花色與公牌，平分各半。'),
    step('沒有擋住任何一張大牌的 43o 呢？',[
      '在第二桌，Q5o 有約 46% 加到 7bb，K2o 有約 65%。兩手都有一張大牌，能擋掉對應的三組 QQ 或 KK。可是你換成 4♠️3🔷，一張大牌都沒有，照樣有約 26% 加到 7bb。',
      '43o 加到 7bb 比平跟只多 0.00003 個 GTOW EV 單位，連棄牌也只少賺 0.00004。K2o 加注的次數更多，獎金 EV 反而比平跟低 0.00005。這些差距可能受收斂誤差影響。更要小心的錯誤是看這桌可以加注，就直接推到 30bb，Q5o 這樣打比平跟少 0.08322。',
    ],'CO 有 30bb，大盲加到 7bb 的獎金 EV 減去平跟',
    ()=>['Q5o','K2o','43o','J9o'].map(h=>[h,gap(prizeBB[1],h,'R7','C')]),
    '最後一列是大盲自己的 J9o。大盲這手有約一成加到 7bb，不能拿 CO 在第一輪棄掉 J9o 的決定套過來。',ev,'raise'),
    step('拿 88 兩桌都只跟，QQ 還一樣嗎？',[
      '回想只算籌碼那題。面對 30bb 的 CO，88 推到 30bb 約有 99.79%。放回名次獎金，這手卻兩桌都平跟。對方有 100bb 時，你推比平跟少 0.18051 個 GTOW EV 單位。對方有 30bb 時，推的獎金 EV 仍然高於棄牌，卻比平跟少 0.07055。',
      '那 QQ 呢？對 100bb 那家幾乎都跟注，換 30bb 那家每次都加到 7bb。小一點的 JJ 則分成約 47% 跟注、49% 加到 7bb 和約 3% 推。拿 QQ 加到 7bb 比只跟多 0.05230 個 GTOW EV 單位，換 JJ 兩者又很接近。',
    ],'計入名次獎金，大盲拿這三手對子時的平跟率',
    pairs(i=>['88','JJ','QQ'].map(h=>[h,rate(prizeBB[i],'C',h)])),
    '這裡問的是只補 1bb 有多常見。QQ 在第二桌沒有平跟，六組全都加到 7bb，沒有直接推。','%','call'),
    step('會推的牌裡，誰真的願意冒出局風險？',[
      '大盲面對 100bb 的 CO，整段範圍只有約 0.58% 推。約 7.72 組裡，光 AKo 就有約 6.23 組，A2o 又有約 1.48 組。別把拿到 AKo 時約一半會推，聽成大盲推的牌裡只有一半是 AKo。',
      '換成 30bb 的 CO，大盲不怕這手出局，推的比例反而更低，只有約 0.31%。AKo 約九成加到 7bb，推比這個動作少 0.00037。A2o 和 A3o 也有少數直接推，推的獎金 EV 卻各比加到 7bb 少約 0.03。碰到這麼少用的尺寸，先學常用的加注就好。',
    ],'指定大盲拿到哪一手，再比較兩桌打光有效籌碼的頻率',
    pairs(i=>['AKo','A2o','JJ'].map(h=>[h,rate(prizeBB[i],bbJam[i],h)])),
    '兩桌的有效籌碼分別是 45bb 和 30bb。固定第二桌的碼量，改算 Chip EV，大盲約 3.21% 會直接推。考慮決賽桌的名次獎金後，只剩約 0.31%。','%','jam'),
  ],
  transfer:'第二桌，對 30bb 的 CO，你把 Q♠️5🔷 換成 A♠️5♠️。既然多擋了三組 AA，會比 Q5o 更常加到 7bb 嗎？',
  resolution:'A5s 每次都只補 1bb。加到 7bb 比平跟少 0.02605 個 GTOW EV 單位。你手上有一張 A，還有同花的可能，先看看平跟本來就能賺多少。',
  rule:'拿到邊緣牌，把補 1bb、用較小的尺寸加注和直接打光分開看。能淘汰對手的一桌可能更常加注，卻更少推。',
};

export const cutoffForty=[jack,wheel,eights,buttonQueen,blindFive];
