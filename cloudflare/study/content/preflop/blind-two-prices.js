import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

import sample from './blind-two-folds.json' with {type:'json'};

const blind=['br-c6-SB-R2','br-c8-SB-R2','bc9-R2'];
const starter=id=>nodes[id].parent;
const back=id=>id+'-RAI';
const depth=id=>nodes[id].depth;
const label=id=>depth(id)+'bb';
const hands=id=>nodes[back(id)].hands;
const pot=id=>nodes[back(id)].pot+depth(id)-2;
const round=x=>+x.toFixed(3);
const compare=f=>blind.map(id=>[label(id),f(id)]);
const all=blind.flatMap(id=>[id,back(id),starter(id)]);
const tags=['BvB','SB','BB','Chip EV','短碼','6bb','8bb','9bb'];
const replies=id=>versus(back(id),'22','C');
const loss=id=>depth(id)-1-pot(id)*replies(id).eq;
const estimate=id=>nodes[id].pot*(1-replies(id).share)-loss(id)*replies(id).share;

const deuces={
  id:'blind-two-deuces',title:'小盲開到 2bb，大盲的 22 為什麼在 6bb 棄牌，9bb 卻直接推？',
  focus:'22',holding:'2s2d',nodeIds:all,tags:[...tags,'22','反推'],
  intro:'八人桌，每人 6bb，棄牌到小盲。他沒有直接全下，開到 2bb。底池裡有 4bb，你在大盲拿 2♠️2🔷。',
  question:'剩這麼少，連口袋對都拿到了，為什麼不直接推？',
  feedback:'先看小盲究竟拿什麼開到 2bb。這個分支很少出現，但它剛好能示範一件事。你全下被跟注時的權益變低，反而可能更想推。',
  rule:'看到短碼開到 2bb，先看他原本有哪些牌能直接推，再看開到 2bb 的牌遇到全下還能棄掉幾組。對手幾乎不棄牌，原本靠對方棄牌才有利的反推就要重新估。',
  transfer:'假設小盲開到 2bb 的都是準備跟到底的牌。全桌 9bb，你還能照這份解推 22 嗎？',
  resolution:'要先看他會留下哪些牌。假設只留下這一桌原本會跟注的牌，22 的單挑權益估計只有約 26%。沒有棄牌可賺，就離推的打平門檻約 42% 很遠。平跟也要再評估。',
  sections:[
    {title:'先看這手牌有多常發生',paragraphs:[
      '只剩 6bb，輪到小盲率先行動，約四分之三會直接推。開到 2bb 呢？只有約 0.22%。如果有一千次棄牌到小盲，大約只會看到兩次。',
      '8bb 和 9bb 也很少開到 2bb，兩桌還能先 limp。這裡要練的是怎麼判斷對手願不願意棄牌。實戰遇到一位習慣開到 2bb 的小盲，得先調整對他的範圍假設。'
    ],chart:chart('棄到小盲，他有多常開到 2bb？',
      ()=>compare(id=>rate(starter(id),'R2')),
      '每列是小盲全部起手牌中的比例。6bb 的樹沒有 limp，8bb 和 9bb 有。','raise')},
    {title:'底池都是 4bb，先把大盲的選擇列出來',paragraphs:[
      '6bb，大盲補 1bb 跟注比棄牌少約 0.05bb，直接推少約 0.17bb。所以 22 每次都棄牌。',
      '全桌改成 8bb 和 9bb，平跟已經有利，反推還能多賺一些。三桌要跟注的價格都相同，推要冒的風險卻越來越大。是哪裡多了好處？'
    ],chart:chart('大盲 22，跟注和全下各比棄牌多賺多少？',
      ()=>blind.flatMap(id=>['C','RAI'].map((c,i)=>[label(id)+(i?' 推':' 跟'),gap(id,'22',c,'F')])),
      '只算現在還要放進去的籌碼。大盲已經放進去的 1bb，棄牌也拿不回來。',['call','jam','call','jam','call','jam'],'bb')},
    {title:'先看反推到底能不能打掉牌',paragraphs:[
      '6bb，小盲開到 2bb 以後，面對大盲全下，每次都跟。連 75s 都跟，因為只要補 4bb，就能爭 13bb 的底池。',
      '到了 8bb，他只跟約 55%。9bb 更降到約 45%。大盲推的時候，小盲開始願意把已經放進去的 2bb 留在底池。'
    ],chart:chart('小盲已經開到 2bb，遇到大盲反推有多常跟？',
      ()=>compare(id=>rate(back(id),'C')),
      '改用小盲開到 2bb 的牌作分母，還沒指定大盲拿 22。','call')},
    {title:'6bb 全部跟，分母有幾組？',paragraphs:[
      '6bb，小盲的起手牌有 1,326 組，真正用來開到 2bb 的只有約 2.9 組。其中 75s 占了 1.5 組，QQ、KK、AA 加起來約 1.14 組。剩下還有一點 JTs 和幾手小同花牌。',
      '9bb 的組成完全不同。75o、97o、J4o、T6o 合計 1.2 組，遇到全下全部棄牌。願意跟的只剩 AA、88 和 J8s，合計約 0.98 組。'
    ],chart:chart('小盲開到 2bb，面對反推時合計有幾組牌？',
      ()=>compare(id=>round(Object.values(hands(id)).reduce((s,h)=>s+h.reach,0))),
      '照原解到達這一步的組合數加總。拿一手牌只偶爾開到 2bb，按開池比例加權後，組數就可能有小數。',null,' 組')},
    {title:'9bb 的 22 被跟，其實更慘',paragraphs:[
      '6bb，被小盲跟注還有約 36% 權益。9bb 的小盲一旦跟注，22 卻只剩約 26%。因為 AA 和 88 這兩種比你大的口袋對，已經占跟注範圍的七成多。',
      '如果只用被跟注的權益來決定要不要推，反而會優先挑 6bb 的那一桌。'
    ],chart:chart('只和小盲願意跟到底的牌單挑，22 有多少權益？',
      ()=>compare(id=>percent(replies(id).eq)),
      '依每手跟注的組合數加權並扣掉兩張 2。每組對戰抽樣 25 萬次，沒有重建前六家棄掉哪些牌。')},
    {title:'假設小盲每次都跟，哪一桌的 22 推得動？',paragraphs:[
      '大盲已經放了 1bb。6bb 只要再推 5bb，攤牌總池是 13bb，打平需要 38.46%。9bb 要再推 8bb 爭 19bb，需要約 42.11%。',
      '比較上一張圖，三桌都不到門檻。只靠跟這些牌攤牌，三桌的 22 推了都會虧。'
    ],chart:chart('假設每次都被跟注，22 直接推要多少權益才打平？',
      ()=>compare(id=>percent((depth(id)-1)/pot(id))),
      '把 1bb 前注放進總池。這裡還沒有拿推和平跟的 EV 比。')},
    {title:'8bb 的 22，先擋掉小盲會棄牌的 J2o',paragraphs:[
      '8bb 小盲偶爾拿 J2o 開到 2bb，遇到反推再棄牌。你拿走兩張 2，十二組 J2o 只剩六組，所以不能直接沿用小盲整段範圍的棄牌率。',
      '扣掉 22 以後，8bb 的小盲從約 45% 棄牌，降到約 42%。9bb 那桌，小盲開到 2bb 的牌沒有一張 2，估計棄牌率仍有約 55%。'
    ],chart:chart('已經知道大盲拿 22，小盲遇到全下的估計棄牌率',
      ()=>compare(id=>percent(1-replies(id).share)),
      '只扣大盲這兩張底牌。6bb 的小盲不管怎麼扣牌，剩下的牌都跟。','fold')},
    {title:'需要對方棄幾次，才值得冒這個風險？',paragraphs:[
      '9bb 拿 22 推，被跟注時能分回約 19 × 26.07% ≈ 4.95bb。現在得再放 8bb，所以每次被跟平均虧約 3.05bb。小盲一棄，則是直接贏下原本的 4bb。',
      '用 3.05 除以 4 加 3.05，約 43% 棄牌就夠打平。小盲約有 55% 願意放掉，已經超過這個門檻。回到 6bb，就連約 6% 的門檻都過不了，因為小盲根本沒有棄牌。'
    ],chart:chart('用剛剛的單挑權益試算，推要多少棄牌率才能贏過棄牌？',
      ()=>compare(id=>percent(loss(id)/(loss(id)+nodes[id].pot))),
      '假設被跟時的手牌組成不變，棄牌率剛好等於門檻就跟棄牌打平。')},
    {title:'為什麼還要回去核對大盲原本的 EV？',paragraphs:[
      '8bb 的差距最大。照這個方式試算，22 推賺約 0.97bb，原解卻只有約 0.51bb，差了將近半個盲注。前面六個人已經棄牌，試算沒有考慮他們可能拿走哪些牌。加上這裡的組合數很少，少量取整也可能改變比例。',
      '目前無法把這個落差都歸給某一個原因。能確認的是，原解和試算裡，6bb 推都虧，8bb、9bb 推都賺。最後還要拿原解的平跟 EV 來比，才知道 22 真的選擇推。'
    ],chart:chart('大盲推 22 比棄牌多賺多少？先做兩家試算，再看原解',
      ()=>blind.flatMap(id=>[[label(id)+' 試算',round(estimate(id))],[label(id)+' 原解',gap(id,'22','RAI','F')]]),
      '小盲原本開到 2bb 的比例不到 0.3%。這些數字用來看打平門檻對什麼最敏感，不要直接套在常開到 2bb 的對手身上。',null,'bb')}
  ]
};

const high=blind.slice(1);
const nine=high[1];
const twoJ=['J8s','J4o'];
const againstJam=(id,h)=>versus(id,h,'RAI');
const jackRows=read=>high.flatMap(id=>twoJ.map(h=>[label(id)+' '+h,read(id,h)]));
const oneHand=(h,other)=>percent(againstJam(nine,h).kept.find(t=>t.name===other).eq);
const examples=['A4o','A8s','55'];

const jacks={
  id:'blind-two-jacks',title:'小盲 9bb，J8s 和 J4o 都能開到 2bb，大盲推回來呢？',
  focus:'J8s',holding:'Js8s',nodeIds:[back(nine),...all.filter(k=>k!==back(nine))],
  tags:[...tags,'J8s','J4o','開池','跟注全下'],
  intro:'棄牌到小盲，你拿 J♠️8♠️，和大盲各 9bb。這手你沒有 limp，選擇了開到 2bb。大盲直接推回來。',
  question:'如果 8♠️ 換成 4🔷，你會做一樣的決定嗎？',
  feedback:'大部分的時候這兩手牌都會先 limp。既然這次已經開到 2bb，就只看接下來要補的 7bb，還有對手挑了哪些牌推。',
  rule:'兩手牌都能用同一個尺寸開池，遇到反推時，仍要分開看它們和對手範圍裡各種牌的對戰。尤其要看有多少組 Ax 會壓制你的第二張牌，以及你有幾張高牌能超過他的口袋對。',
  transfer:'如果大盲從來不推 55，你能直接把 J8s 改成棄牌嗎？',
  resolution:'先看他原本拿 55 推了多少組。6 組的 18% 只有約 1.08 組，這還是大盲很少推的一手牌。光拿掉這一小部分，沒有足夠的理由把原本跟注比棄牌多賺約 0.88bb 的牌改成棄牌。',
  sections:[
    {title:'兩手 Jx 走到這裡，都不到一成',paragraphs:[
      '如果只看小盲怎麼入池，你可能會把這兩手牌記在一起。J8s 約 94% 先 limp，J4o 約 97% 先 limp，其餘才開到 2bb。',
      '這裡有兩個問題可以分開想。第一個是要不要開到 2bb。第二個是既然已經加注，遇到全下還要不要跟。'
    ],chart:chart('9bb，棄牌到小盲，拿到各自的牌有多常這樣打？',
      ()=>twoJ.flatMap(h=>[[h+' limp',rate(starter(nine),'C',h)],[h+' 開池',rate(starter(nine),'R2',h)]]),
      '兩手牌都沒有直接全下。已經選擇開池後，前面的頻率不會改變跟注的價格。',['call','raise','call','raise'])},
    {title:'再加 1bb，跟注要多多少權益？',paragraphs:[
      '先把全桌改成 8bb。小盲開到 2bb，面對全下要補 6bb。加上前注，最後總池 17bb，打平需要約 35.3%。',
      '9bb 要補 7bb，總池 19bb，門檻升到約 36.8%。如果一手牌本來就只比門檻多一點點，這個差距就值得看。'
    ],chart:chart('小盲面對反推，跟注要多少權益才打平？',
      ()=>high.map(id=>[label(id),percent((depth(id)-2)/pot(id))]),
      '小盲先前放進去的 2bb 已經在底池裡。大盲這裡的全下是加到 8bb 或 9bb。')},
    {title:'先用原解看結果，J4o 兩次都差一點嗎？',paragraphs:[
      '8bb，拿 J4o 跟注比棄牌少約 0.24bb。9bb 少約 0.52bb。J8s 就算在 9bb 仍然多賺約 0.88bb。',
      '兩手都拿一張 J。把第二張從小張不同花換成大一點的同花，為什麼能差到 1.4bb？'
    ],chart:chart('大盲反推，小盲跟注比棄牌多賺多少？',
      ()=>jackRows((id,h)=>gap(back(id),h,'C','F')),
      '同一桌先比兩手牌，權益差的來源比較好找。換桌時還會換到不同的大盲全下範圍。',null,'bb')},
    {title:'先攤三手牌。遇到 A8s，結果會反過來',paragraphs:[
      '對 A4o，J4o 翻出一張 4，兩人都是一對 4，對方還有一張 A。J8s 翻出一張 8 就有機會領先，還有兩張同花。對 55，J8s 有兩張高牌，J4o 只有一張。',
      '但大盲換成 A8s 呢？現在被壓制的是 J8s。J4o 反而有比較多權益。拿一手牌舉例很方便，多換幾手，才知道這個理由在哪些對戰成立。'
    ],chart:chart('固定大盲的牌，兩手 Jx 各有多少權益？',
      ()=>examples.flatMap(v=>twoJ.map(h=>[h+' 對 '+v,oneHand(h,v)])),
      '逐一比較兩家全下的權益。每組對戰抽樣 25 萬次，尚未考慮其他六家棄了哪些牌。')},
    {title:'大盲到底有多常推這三手？',paragraphs:[
      '9bb，大盲的 A4o 和 A8s 每次都推。可是 A4o 原本有 12 組，A8s 只有 4 組。你拿 J4o，擋掉三組 A4o，仍有九組。換成 J8s，十二組 A4o 都在，還擋掉一組 A8s。',
      '對 55 的差距也很大，不過大盲只有約 18% 會拿 55 推，六組剩約一組。要問哪個對戰更能影響跟注決定，得把組合數和行動頻率一起算。'
    ],chart:chart('9bb，拿到這手牌的大盲有多常直接推？',
      ()=>examples.map(h=>[h,rate(nine,'RAI',h)]),
      '拿到 55 才有 18% 全下。整個全下範圍裡，55 占的比例小得多。','jam')},
    {title:'把其餘會推的牌放回去，門檻還過得去嗎？',paragraphs:[
      '大盲會推的牌遠比剛剛那三手多。把每一手都照同樣的方法算進來，J8s 在兩桌都超過門檻約六到七個百分點。',
      '反倒是 J4o，8bb 估計有約 35.4% 權益，比 35.3% 的打平門檻高一點。只看到這裡，會以為跟注至少不虧。'
    ],chart:chart('只看兩家底牌，大盲推了以後，小盲有多少權益？',
      ()=>jackRows((id,h)=>percent(againstJam(id,h).eq)),
      '每一手都扣掉小盲已知的兩張牌，依大盲全下的組合數加權。這一步還沒重建前面六個人的棄牌。')},
    {title:'差了不到一個百分點，回去看原解',paragraphs:[
      '8bb 的 J4o，對照原解跟注少賺的 0.243bb，換成權益差就是 0.243 ÷ 17，低於打平門檻約 1.43 個百分點。兩家試算和原解連賺賠的方向都不同。',
      '這兩桌的 2bb 開池都很少見。前面六家的棄牌、原解在低頻分支的精度，都可能影響比較。沒有把這些因素分別算出來前，實戰上更值得記的是哪幾類對戰讓 J4o 容易吃虧。'
    ],chart:chart('原解的小盲面對反推，有多常跟注？',
      ()=>jackRows((id,h)=>rate(back(id),'C',h)),
      '兩桌都是 J8s 跟，J4o 棄。這個決定只適用於小盲已經開到 2bb 的情況。','call')},
    {title:'大盲反推，主要在打掉哪些牌？',paragraphs:[
      '把視角換到 9bb 的大盲。對方開到 2bb，AA、88 和 J8s 加起來只有約一組，但三手都願意跟到底。你想讓對手棄牌，主要能打掉的是 75o 和 J4o，兩手合起來就有 0.96 組。',
      '假設你在大盲拿 J4s，小盲的 J4o 從十二組少到六組，願意跟的 J8s 只從四組少到三組。拿走兩張小盲可能棄掉的牌，對反推就有代價。還要看自己被跟時有多少權益，才知道值不值得。'
    ],chart:chart('9bb，小盲開到 2bb 之後，哪些跟注、哪些棄牌？',
      ()=>['AA','88','J8s','75o','J4o','T6o','97o'].map(h=>[h+(rate(back(nine),'C',h)?' 跟':' 棄'),hands(nine)[h].reach]),
      '還沒指定大盲底牌。小盲開到 2bb 的整段範圍只有 2.18 組，其中 1.2 組遇到推會棄牌。',
      ['call','call','call','fold','fold','fold','fold'],' 組')},
    {title:'為什麼剛剛只看到 75o，沒有 75s？',paragraphs:[
      '9bb，小盲拿 75s 每次都直接推。75o 直接推比棄牌少賺約 0.08bb，大部分先 limp，另有約 4.5% 開到 2bb，遇到全下再棄牌。',
      '所以看到小盲開到 2bb，不能把所有比 75o 好的牌都放回去。有些牌直接推的價值夠高，早就走了另一條路。多想這一步，才比較能判斷自己在大盲全下，對方會剩什麼牌跟。'
    ],chart:chart('9bb，小盲拿 75s 和 75o，直接全下和開到 2bb 各有多少？',
      ()=>['75s','75o'].flatMap(h=>[[h+' 全下',rate(starter(nine),'RAI',h)],[h+' 開池',rate(starter(nine),'R2',h)]]),
      '75o 其他時候還能選擇 limp 或棄牌。75s 沒有走到開池後面對反推的決策。',['jam','raise','jam','raise'])}
  ]
};

const six=sample.jam;
const raises=['75s','92s','QQ'];
const mass=h=>sample.hands[h];
const last=x=>x.steps.at(-1);
const sbResult=h=>gap(back(six),h,'C','F');
const detail=read=>raises.map(h=>[h,read(mass(h),h)]);
const sbEquity=h=>sample.pot*last(mass(h)).equity-sample.call;
const deucesGap=eq=>round(sample.pot*eq-depth(six)+1);
const pairShare=sample.deuces.groups.pairs;
const fixedHands=['75s','QQ'];

const seven={
  id:'blind-two-seven',title:'只剩 6bb，小盲拿 75s 開到 2bb，被推為什麼還能跟？',
  focus:'75s',holding:'7s5s',
  nodeIds:[sample.decision,...all.filter(k=>k!==sample.decision),...sample.folds],
  tags:[...tags,'75s','92s','QQ','22','棄牌效應'],
  intro:'八人桌，前六家都棄牌。你在小盲拿 7♠️5♠️，全桌都是 6bb。你開到 2bb，大盲推回 6bb。現在底池有 9bb。',
  question:'補 4bb 就有機會贏 13bb。手上沒有一張高牌，靠什麼跟？',
  feedback:'先把開池和跟注拆開。75s 直接推和開到 2bb 的 EV 只差 0.001bb，但加注以後再棄牌，會少賺將近 0.6bb。兩次決定的差距很不一樣。',
  rule:'決定要不要加注前，先想遇到全下要補多少。再拿同一手牌去對照大盲會推的範圍。遇到接近打平的牌，記得前面棄牌的人也會影響最後的權益。',
  transfer:'小盲每次都跟，大盲推 22 的 EV 一定能靠兩家攤牌的權益算準嗎？',
  resolution:'如果知道真正的條件權益，當然能算。難的是從這麼少的組合還原實際分布。這個例子裡，大盲拿 22 推在幾種算法下都虧，但虧多少差很多。',
  sections:[
    {title:'先回到小盲，能直接推，為什麼還留 4bb？',paragraphs:[
      '這桌小盲沒有 limp 可以選。拿 75s 約六成直接推，其餘開到 2bb。92s 很少開到 2bb，QQ 偶爾也會這樣打。',
      '單看這三手，會覺得小盲常開到 2bb。實際上把全部起手牌加起來，小盲開到 2bb 的比例只有約 0.22%。這裡挑的是少數會分配到兩個尺寸的牌。'
    ],chart:chart('棄牌到小盲，每一手有多常開到 2bb 或直接推？',
      ()=>raises.flatMap(h=>[[h+' 開池',rate(starter(six),'R2',h)],[h+' 全下',rate(starter(six),'RAI',h)]]),
      '三手的頻率各自加到 100%。小盲的 75s 一共四組，開池占了一組半。',['raise','jam','raise','jam','raise','jam'])},
    {title:'選兩個尺寸，差別真的有這麼大嗎？',paragraphs:[
      '75s 開到 2bb 比棄牌多賺 0.241bb，直接推多賺 0.242bb。QQ 兩個尺寸一樣賺。92s 直接推的比例比 QQ 高，卻是三手裡推了賺最少的。',
      '同一手牌的兩個選項，差距只有零到 0.002bb，可能在求解的收斂誤差內。用這種差距去解釋為什麼 75s 一定要開 37.5%，實戰幫助很有限。'
    ],chart:chart('小盲第一次行動，兩個尺寸各比棄牌多賺多少？',
      ()=>raises.flatMap(h=>['R2','RAI'].map((c,i)=>[h+(i?' 全下':' 開池'),gap(starter(six),h,c,'F')])),
      '這一步也包含大盲棄牌、平跟和反推的結果。',['raise','jam','raise','jam','raise','jam'],'bb')},
    {title:'大盲真的推回來，現在才看跟注',paragraphs:[
      '你已經放了 2bb。棄牌拿不回來，跟注只要再放 4bb，總池 13bb，打平需要 4 ÷ 13，約 30.77% 權益。',
      '75s 跟注比棄牌多賺約 0.60bb。拿原解的跟注 EV 倒推，平均能分回約 4.60bb，相當於約 35.38% 權益。連 92s 也有約 33%，已經夠跟。'
    ],chart:chart('開到 2bb 後被推，小盲跟注比棄牌多賺多少？',
      ()=>detail((_,h)=>sbResult(h)),
      '這裡開始，棄牌指的是面對全下才棄牌。已經開池的 2bb 不會再扣一次。','call','bb')},
    {title:'拿出大盲的全下範圍，怎麼算出來更高？',paragraphs:[
      '大盲約 58% 推回來，裡面有 AKo、K6o、QJo，也有很多其他沒有成對的牌。逐手算 75s 對這些牌的權益，再照對方會推的組合數加權。',
      '結果是約 38.49%。這麼算，補 4bb 跟注應該賺約 1bb。原解只有約 0.6bb。差的三個多百分點跑去哪裡了？'
    ],chart:chart('先忽略前六家的棄牌，小盲對大盲全下範圍的權益',
      ()=>detail(x=>percent(x.base)),
      '已經扣掉雙方底牌。針對每一種實際花色組合，列舉剩下 48 張牌能發出的 1,712,304 種五張公共牌。')},
    {title:'前面的人更常把哪些牌丟掉？',paragraphs:[
      '有一手很強的 Ax，前位可能自己就先推了。拿到兩張小牌，通常更容易一路棄到盲位。現在已經知道六家都棄牌，就不宜再把剩下的高牌和小牌想成跟原來一樣多。',
      '先只考慮 UTG 到 HJ 四家的棄牌，再加入 CO 和 BTN。75s 從 38.49% 降到 36.86%，最後只剩約 35.43%。這才接近上面用跟注 EV 倒推的 35.38%。'
    ],chart:chart('面對同一套大盲策略，逐步加入棄牌資訊，75s 的權益怎麼變？',
      ()=>[['只看兩家',percent(mass('75s').base)],...mass('75s').steps.map(s=>['前 '+s.folds+' 家棄牌',percent(s.equity)])],
      '每手抽樣 1,280 萬次，根據前面每個位置拿到各手牌的棄牌率加權。中間一步刻意忽略 CO 和 BTN，沒有另求一桌六人桌的解。')},
    {title:'是大盲更常拿好牌，還是後面不容易發出想要的牌？',paragraphs:[
      '這兩件事可以分開算。先讓大盲各種底牌出現的機率跟著改，每次攤牌仍然從 48 張未知牌平均發出五張。再把前面六家實際可能拿走的牌也考慮進來，重算同一組對戰。',
      '拿 75s，大盲底牌組成變了，自己的權益只少 0.03 個百分點。真正拉開差距的是後面五張公共牌，這一步就少約三個百分點。QQ 則兩邊都有影響。'
    ],chart:chart('從只看兩家到考慮六家棄牌，兩個因素各讓權益改變多少？',
      ()=>raises.flatMap(h=>[[h+' 底牌',round(100*last(mass(h)).composition)],[h+' 公共牌',round(100*last(mass(h)).runout)]]),
      '兩列相加才是同一手牌的總變化。75s 的總差約為負 3.05 個百分點。',null,' 個百分點')},
    {title:'回到牌桌上，補 4bb 究竟能賺多少？',paragraphs:[
      '用剛剛的 35.43% 乘上 13bb，約能拿回 4.61bb。扣掉要補的 4bb，跟注平均多賺約 0.61bb。跟原解只差不到 0.01bb。',
      '92s 也對得很接近。QQ 對大盲整段範圍還有約 73.25% 權益，賺得最多。這三手都支持同一個判斷，開到 2bb 以後要繼續跟。'
    ],chart:chart('小盲跟注多賺多少？重算之後和原解放在一起看',
      ()=>raises.flatMap(h=>[[h+' 重算',round(sbEquity(h))],[h+' 原解',sbResult(h)]]),
      '沿用同一套策略，只重算攤牌結果。樣本誤差沒有包含原解頻率的取整或收斂誤差。',null,'bb')},
    {title:'換成大盲拿 22，哪個因素比較重要？',paragraphs:[
      '現在大盲知道自己拿 22。小盲開到 2bb 的牌扣掉被擋住的 92s，剩下 2.85 組。裡面的 QQ、KK 和 AA 共 1.14 組，剛好四成。小盲全部會跟，所以大盲沒有機會靠對方棄牌直接拿走底池。',
      '考慮前六家的棄牌，這三手大口袋對占比升到約 47.6%。原本大盲想跟 75s 攤牌，現在更常遇到大口袋對。這次影響比較大的是對方拿什麼。'
    ],chart:chart('已知大盲拿 22，小盲開到 2bb 的牌裡有多少是大口袋對？',
      ()=>[['只看兩家',percent(pairShare.baseShare)],['六家棄牌',percent(pairShare.share)]],
      '大盲的 22 對小盲這一段大口袋對，考慮前面棄牌以後只剩約 16.2% 權益。')},
    {title:'這一手連虧多少都對不起來，還能學到什麼？',paragraphs:[
      '大盲還要放 5bb 才能爭 13bb，打平要約 38.46%。不考慮棄牌，22 約 36.26%。考慮前面六家的棄牌，更只剩約 33.92%。兩種算法都推不動。',
      '但這次從虧約 0.29bb 改成虧約 0.59bb，跟原解虧約 0.17bb 差得更遠。小盲開到 2bb 的組合數極少，大盲的 22 也根本沒推。這份資料無法判斷差距有多少來自原解的收斂、頻率精度或其他因素。',
      '所以針對大盲的 22，只能說這幾種估法都不支持推。不能用前面六家的棄牌去解釋那 0.43bb 落差。'
    ],chart:chart('大盲推 22 比棄牌多賺多少？',
      ()=>[['只看兩家',deucesGap(sample.deuces.base)],['六家棄牌',deucesGap(last(sample.deuces).equity)],['原解',gap(six,'22','RAI','F')]],
      '這裡的兩家試算列舉了每組底牌的所有公共牌。前一篇用的是每組抽樣 25 萬次的單挑對戰表，兩家試算會有小幅差異。',null,'bb')},
    {title:'回到 75s，先固定大盲就拿 AKo',paragraphs:[
      '想把公共牌的影響看清楚，最簡單的方式是把兩家的牌都翻開。大盲拿 AKo 每次都會推。小盲拿 75s 或 QQ，還有六家已經棄牌。',
      '拿 75s，五張公共牌至少出一張 7 或 5 的機率下降。換成 QQ，至少出一張 Q 的機率居然高了一點。那 QQ 對 AKo 的權益，是不是也會跟著升高？'
    ],chart:chart('固定對手是 AKo，公共牌發到 7 或 5，以及發到 Q 的機率',
      ()=>fixedHands.flatMap(h=>[[h+' 只看兩家',percent(sample.duel[h].hits.base)],[h+' 六家棄牌',percent(sample.duel[h].hits.rate)]]),
      '手上有兩張 Q，剩兩張 Q 能發。75s 有三張 7 和三張 5。這裡只計至少發到一張，沒有要求最後贏得底池。')},
    {title:'也要替 AKo 算一次',paragraphs:[
      '先不考慮棄牌，AKo 還有三張 A 和三張 K，五張公共牌至少出現一張的機率約 50.3%。現在加上前六家的棄牌，這個數字接近 58%。',
      '所以就算拿 QQ 比較容易再中一張 Q，對方也更容易中 A 或 K。只算自己改善的機會，少算了對方那一邊。'
    ],chart:chart('前六家已經棄牌，五張公共牌至少出一張 A 或 K 的機率',
      ()=>fixedHands.map(h=>['AKo 對 '+h,percent(sample.overcards[h].hits.rate)]),
      '兩列分別固定小盲的牌，改從大盲拿 AKo 的角度重算。兩家有可能同時中牌。')},
    {title:'QQ 更容易中暗三條，權益卻少了五個百分點',paragraphs:[
      '把所有會贏、會輸和平分的牌面算進來，QQ 對 AKo 從約 56.8% 降到 51.4%。75s 從約 40.3% 降到 35.5%。兩手都少了將近五個百分點，單看自己中牌的機會卻是一升一降。',
      '回到最初的決定，75s 要跟的是大盲整段全下範圍。剛好這一手對 AKo 的權益和對整段範圍都接近 35%。換成 QQ，對 AKo 只有約 51%，對整段範圍卻有約 73%。拿一手常遇到的牌代替整個範圍，可能差到二十多個百分點。'
    ],chart:chart('只對 AKo，小盲的權益怎麼變？',
      ()=>fixedHands.flatMap(h=>[[h+' 只看兩家',percent(sample.duel[h].base)],[h+' 六家棄牌',percent(last(sample.duel[h]).equity)]]),
      '這兩組對戰都固定了底牌牌型，前六家棄牌影響的是剩餘牌的分布。要決定跟不跟，最後仍然要把其他會推的牌放回去。')}
  ]
};

export const blindTwo=[deuces,jacks,seven];
