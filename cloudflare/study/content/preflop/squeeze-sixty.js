import nodes from '../../data.js';
import {squeezeOpening} from '../../coverage.js';
import {gap,handEV} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const early=['br-d50-UTG-UTG+1-2-C-F-F-F-F','br-d60-UTG-UTG+1-2-C-F-F-F-F'];
const big=early.map(id=>id+'-F');
const button=['br-d50-HJ-CO-2-C','br-d60-HJ-CO-2-C'];
const price=button[1]+'-F-F';
const openers=['LJ','HJ','CO'];
const kings=openers.map(s=>'br-d60-'+s+'-BTN-2-C');
const callers=openers.map(s=>'d60-'+s+'-BTN-2');
const last='br-d60-BTN-SB-2-C',last50='sq50-BTN-SB-BB';
const nines=['K9s','Q9s','J9s','T9s','98s'];
const premiums=['AA','KK','QQ','AKs','AKo'];

function directions(){
  const pairs=new Map();
  for(const n of Object.values(nodes)){
    if(n.depth!==50&&n.depth!==60)continue;
    const line=squeezeOpening(n);
    if(!line)continue;
    const key=line.seats+'-'+n.actor;
    if(!pairs.has(key))pairs.set(key,{});
    pairs.get(key)[n.depth]=n.actions.find(a=>a.jam).freq;
  }
  const changes=Array.from(pairs.values(),row=>row[60]-row[50]);
  if(changes.length!==56||changes.some(x=>!Number.isFinite(x)))throw Error('Incomplete 50 to 60bb squeeze comparison');
  return [['全下減少',changes.filter(x=>x<0).length],['全下增多',changes.filter(x=>x>0).length]];
}
const paired=(ids,label,read)=>ids.map((id,i)=>[label+' '+nodes[id].depth+'bb',read(id,i)]);
const kingRow=read=>kings.map((id,i)=>[openers[i]+' 開',read(id,i)]);
const changed=['KJs','QJs','TT','AKo'];
const against=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const groupNames=['AKo','AQo','JJ、TT','同花高牌'];
const jamGroup=[['AKo'],['AQo'],['JJ','TT'],['KJs','QJs','JTs','KTs','QTs']];

function parts(value){
  const {kept}=against(price,'AQo','RAI');
  return jamGroup.map((group,i)=>{
    const rows=kept.filter(row=>group.includes(row.name));
    const total=rows.reduce((t,row)=>t+row.w,0);
    const won=rows.reduce((t,row)=>t+row.w*row.eq,0);
    return [groupNames[i],value==='mass'?round(total):round(100*won/total,2)];
  });
}

// Model the caller closing the action. Hold every other hand's weight fixed
// and remove one available combination, then normalise the changed range.
function reduceJam(){
  const {weight,won,kept}=against(price,'AQo','RAI');
  return [['少一組 QJs','QJs'],['原分配',null],['少一組 AKo','AKo']].map(([label,h])=>{
    const lost=h&&kept.find(row=>row.name===h);
    if(h&&!(lost?.w>=1))throw Error('Missing shove combination '+h);
    const equity=(won-(lost?.eq??0))/(weight-Number(Boolean(h)));
    return [label,round(equity*123.8-57.7)];
  });
}

export const squeezeSixty=[

  {
    id:'deep-squeeze-exceptions',title:'50bb 加深到 60bb，哪兩桌 squeeze jam 反而變多了？',
    tags:['Chip EV','對稱碼量','50bb','60bb','UTG','UTG+1','SB','BB','擠壓','AKo','QQ'],
    focus:'AKo',nodeIds:[big[1],big[0],early[1],early[0],'c60-UTG','d60-UTG-UTG+1-2'],
    holding:'AsKd',
    intro:'每個人 60bb，UTG 開到 2.3bb，UTG+1 平跟。現在輪到大盲，手裡 A♠️K🔷。只要再補 1.3bb 就能看翻牌，原解卻有將近八成直接把 60bb 都推進去。換回 50bb，同樣一手牌、同樣兩個對手，推的比例只剩五成六。',
    question:'底池還是 7.1bb，為什麼多了十個大盲，反而更常把籌碼一次放完？',
    feedback:'先算多了多少手全下，再去找多出來的是哪幾手。最後把這些牌放回另一個加注尺寸，比較如果不推，真的會少賺多少。',
    sections:[
      {title:'先各換一次位置，把 56 組桌況排好',paragraphs:[
        '八個人坐滿，在沒有前面其他人入池的情況下，挑三個位置出來。第一個人開，第二個人跟，第三個人決定要不要擠壓。剩下後面還沒講話的人，要等第三家決定完才能行動。這樣一共可以挑出 56 組。',
        '每一組都找一桌 50bb、一桌 60bb，把開池方、跟注方和輪到決定的人對齊。先不指定你拿什麼，問整段範圍有幾成全下。結果 56 組裡有 54 組都變少。',
        '還有兩個例外，偏偏都出現在 UTG 開、UTG+1 跟的桌上。一次輪到小盲，另一次連小盲也棄牌了，輪到大盲。'
      ],chart:chart('50bb 到 60bb，逐組比較全下頻率',directions,
        '每一組位置算一次，沒有再乘上這個情境真的發生幾次。這張圖要找的是例外，不能解讀成實戰有 54/56 的牌都該少推。',null,' 桌')},
      {title:'小盲跟大盲多推的部分有多大？',paragraphs:[
        '小盲從 0.56% 增加到 0.84%。大盲從 0.70% 增加到 0.96%。聽起來好像都可以忽略，因為兩次都不到整段範圍的百分之一。',
        '先把大盲的兩個百分比各乘回 1,326 組。原本大概是 9 組全下，現在接近 13 組。多這三、四組，可以是某一手同花牌幾乎全部換打法，也可以是十二組不同花牌裡面多挑了三成。',
        '再看大盲非全下 3bet 的頻率，從約 4.79% 降到 4.39%。把兩種尺寸加起來，大盲 squeeze 的總頻率從 5.49% 降到 5.35%。碼量加深後，大盲全下得更頻繁，總共加注的次數卻更少。'
      ],chart:chart('固定前兩家，輪到兩個盲位時各自有多少牌全下？',()=>[
        ...paired(early,'SB',id=>rate(id,'RAI')),...paired(big,'BB',id=>rate(id,'RAI'))
      ],'小盲這兩桌沒有平跟選項，大盲有。比較碼量要在同一個位置內做，不能把兩個人的頻率相加。','jam')},
      {title:'把多出來的三、四組找回來',paragraphs:[
        '大盲在 50bb 直接推的牌，全部來自 AKo、QQ 和 JJ。AKo 大約 6.74 組，QQ 約兩組，JJ 剩下不到一組。',
        '改成 60bb，JJ 整手從全下裡消失，六組都加到 10.9bb。QQ 反而多了約 1.2 組全下，AKo 多了將近 2.8 組。扣掉 JJ 少推的部分，剛好多約 3.4 組。',
        '再坐回小盲，50bb 推 AKo 四成四，60bb 變成六成七。QQ 從完全不推到四成多。這兩手往同一個方向移，才會在只換最後一個位置時又看到同樣的例外。'
      ],chart:chart('大盲直接推的組數，分成三手牌看',()=>['AKo','QQ','JJ'].flatMap(h=>
        paired(big,h,id=>round(combinations(id,'RAI',[h])))),
        '次數要乘上手牌本身的組數。AKo 有十二組，口袋對只有六組。同樣多推兩成，前者多放進去的牌是後者的兩倍。','jam',' 組')},
      {title:'前面有兩家，先算自己擋掉了誰',paragraphs:[
        '假設只關心 AA、KK、QQ 和 AK。UTG 原本可以有 34 組這些牌，而且全部開池。你拿 AKo，AA 和 KK 各剩三組，AK 從十六組剩九組，QQ 六組都還在。合計剩 21 組。',
        '如果你拿的是 QQ，只能把對手的 QQ 從六組變成一組，總共還有 29 組。拿 JJ 則連一組都沒拿走。',
        '再用同一個方式數 UTG+1。這一次先乘上他平跟的比例。60bb 的 AKs 沒有一組平跟，AKo 卻有接近九組。你手上有 A 跟 K，對這一家的 AKo 也有影響。'
      ],chart:chart('60bb，扣掉大盲底牌後，前兩家還有幾組 QQ 以上和 AK？',()=>['AKo','QQ','JJ'].flatMap(h=>[
        [h+' 對 UTG',round(combinations('c60-UTG','R2.3',premiums,h))],
        [h+' 對 UTG+1',round(combinations('d60-UTG-UTG+1-2','C',premiums,h))]
      ]),'各自檢查已開池或平跟的牌。兩個人不能拿到同一張牌，這裡沒有把兩個組數相加當成跟注全下率。',null,' 組')},
      {title:'AKs 也擋掉這麼多強牌，為什麼每次都加到 10.9bb？',paragraphs:[
        '如果只看 UTG 那 34 組，拿 AKs 也能把它們減到 21 組。對 UTG+1，AKs 甚至比 AKo 多擋掉一點。大盲拿 AKs 卻四組都加到 10.9bb。',
        '想像有人跟進來。你拿 A♠️K♠️，翻牌 Q♠️7♠️2🔷，雖然還沒中對，自己有兩張高牌和最大的同花聽牌。把 K♠️ 換成 K🔷，這張翻牌還得連來兩張黑桃才能成花。',
        '全下會把接下來這些決定全部拿掉。AKs 能多利用的這一部分要一起算，不能只比誰能讓 AA 和 KK 比較少出現。'
      ],chart:chart('大盲拿這五種牌，60bb 有多常直接推？',()=>['AKo','QQ','JJ','AKs','AA'].map(h=>[h,rate(big[1],'RAI',h)]),
        '這五手在這一桌都選擇加注。沒有推的部分，都加到 10.9bb。','jam')},
      {title:'實戰要花多少力氣記住這個例外？',paragraphs:[
        '60bb，大盲拿 AKo 可以每次都加到 10.9bb 嗎？先比較這兩種尺寸，加到 10.9bb 和全下的 EV 只差 0.002bb。換成 QQ，兩種加注也是這個差距。這麼小的差異可能來自求解收斂或四捨五入。',
        '再看 AA。你手上拿走兩張 A，對手比較難拿到願意跟注大額下注的 AK。若直接推，和加到 10.9bb 相比，少了約 0.83bb。只因為 AKo 能推，拿所有更強的牌也跟著推，代價大得多。',
        '所以這手真正值得帶走的是，兩家前位入池，60bb 仍然有一段很窄的全下。追到逐手的 EV，才知道哪些混合可以簡化，哪些強牌有理由先留在小尺寸。'
      ],chart:chart('同一桌，大盲直接推比加到 10.9bb 多賺多少？',()=>['AKo','QQ','JJ','AKs','AA'].map(h=>[h,gap(big[1],h,'RAI','R10.9')]),
        '每手牌都和自己的另一個選項比較。AKo 和 QQ 靠近零，AA 雖然本身很賺，換打法的損失卻最大。','jam','bb')},
      {title:'如果換你坐在 UTG+1，最難跟注全下的是哪幾手？',paragraphs:[
        '想像同一桌 60bb。你拿 TT 跟了 2.3bb，大盲推，UTG 棄牌了。前面算過，大盲只推 AKo 和 QQ。假如現在真的看得到對方是 AKo，這手 TT 當然會想跟注全下。問題是裡面還混了幾組 QQ？',
        '你手上的兩張 T 沒有拿走任何一組全下牌。大盲的 AKo 有約 9.5 組，QQ 有約 3.2 組。也就是說，四次大概就有一次，要拿 TT 去追比你大的口袋對。',
        '原來的 7.1bb 加上大盲多放的 59bb，你得再補 57.7bb。跟完一共 123.8bb，需要拿回 46.61% 才打平。照兩手牌的組數加權，TT 估計有 47.24%，降成 99 就剩 46.12%。兩手都很靠近這條線。',
        '再換成 AQo。雖然 A 跟 Q 各擋掉對方一部分全下，真的跟注全下時，對著 AKo 踢腳輸，對著 QQ 只有 A 比較大，合起來剩約 26%。這一桌真正需要傷腦筋的，反而是幾手完全沒擋到對手的口袋對。'
      ],chart:chart('UTG 棄牌後，UTG+1 只對大盲的全下攤牌，估計能分到多少？',()=>['99','TT','JJ','AKo','AQo'].map(h=>
        [h,round(100*against(big[1],h,'RAI').eq,2)]),
        '這五手在 UTG+1 都有平跟。估算只扣自己兩張牌，沒有再推算 UTG 會棄掉哪些牌。勝率靠近打平線的幾手，不能拿這裡的模擬值代替原解的跟注全下策略。',null,'%',2)}
    ],
    transfer:'拿到 AKo 只想簡化，直接改成平跟，和改成加到 10.9bb 一樣嗎？',
    resolution:'60bb 平跟值 1.626bb，加到 10.9bb 值 2.822bb。兩種加注只差約千分之二個大盲，平跟卻少了將近 1.2bb。',
    rule:'看到全下頻率有例外，先把百分比換成實際組數，再比較最可能混用的兩個選項。最後檢查把整手牌改去第三個選項的代價。'
  },

  {
    id:'deep-squeeze-button',title:'BTN 入池率都約 17%，KJs 為什麼從每次都推變成完全不推？',
    tags:['Chip EV','50bb','60bb','擠壓','HJ','CO','BTN','KJs','QJs','TT'],
    focus:'KJs',nodeIds:[button[1],button[0],'d60-HJ-CO-2','d50-HJ-CO-2','c60-HJ'],
    holding:'KsJs',
    intro:'HJ 開到 2.3bb，CO 跟，你在 BTN 拿 K♠️J♠️，兩個盲位還沒行動。全桌 50bb，這四組 KJs 每次都直接推。改成 60bb，KJs 還是每次都入池，卻一組都不推。',
    question:'如果只看 BTN 有多常入池、有多常擠壓，能看出是哪一批牌改了打法嗎？',
    feedback:'50bb 時，BTN 入池率約 17.2%，60bb 時約 17.4%。把兩種加注加起來看，頻率從 8.704% 到 8.618%，也只差約 0.09%。要找出 KJs 移到哪裡，得把兩種尺寸拆開來看。',
    sections:[
      {title:'先看兩桌有多常全下，再看另一個尺寸',paragraphs:[
        '50bb 的擠壓有兩種。一種加到 8bb，還能留下 42bb，另一種直接推。第一種有 5.88%，第二種有 2.82%。所以你看到 BTN 做了一次擠壓，大概每三次有一次是推。',
        '60bb 的非全下尺寸改成 8.6bb，占 8.41%，全下只剩 0.21%。現在要看到約四十次 BTN 擠壓，才會碰到一次全下。',
        '先把平跟也放回去。這一欄只從 8.51% 變成約 8.77%。兩桌的大方向很接近，可是遇到擠壓，輪回 HJ 和 CO 時要做的功課已經不同了。'
      ],chart:chart('HJ 開、CO 跟，BTN 三個入池選項各占整段多少？',()=>[
        ...button.map(id=>[nodes[id].depth+'bb 時跟',rate(id,'C')]),
        ...button.map((id,i)=>[nodes[id].depth+'bb 加到 '+(i?'8.6':'8')+'bb',rate(id,i?'R8.6':'R8')]),
        ...button.map(id=>[nodes[id].depth+'bb 時推',rate(id,'RAI')])
      ],'只問擠壓裡有多少全下，要再用全下率除以兩種加注的合計。兩個分母不要混在一起。',['call','call','raise','raise','jam','jam'])},
      {title:'哪幾手牌讓 BTN 少推了三十幾組？',paragraphs:[
        '回到 50bb。KJs 和 QJs 各四組全部直接推，六組 TT 幾乎全部直接推，十二組 AKo 也推了約 10.6 組。這四手就占了約 24.6 組。還有 AQo、JJ 和 KQs，合計大概 37.4 組全下。',
        '60bb 把全下攤開來看，AKo、TT、KQs、QJs 加起來只有約 2.8 組。原本一起推的 KJs 去了哪裡？每九次裡大約有八次改加到 8.6bb，偶爾只跟。',
        'QJs 雖然還有一點推，卻也變成加到 8.6bb 的次數最多，另外將近四成願意跟。這就是看兩個加注尺寸的總和時很容易漏掉的事。平跟率只動一點，不表示每一手牌都留在原地。'
      ],chart:chart('固定四手牌，直接推的比例各降多少？',()=>changed.flatMap(h=>paired(button,h,id=>rate(id,'RAI',h))),
        '每一列只看拿到這手牌的時候。50bb 兩手同花高牌加起來有八組，還少於當時推進去的 AKo。','jam')},
      {title:'少推這麼多，改回去的代價一樣嗎？',paragraphs:[
        '先拿出 TT。50bb 全下比加到 8bb 多賺 0.016bb。60bb 直接推，和加到 8.6bb 的 EV 差只剩 0.002bb。兩次的打法差很多，換個尺寸的代價都很小。',
        '再看 KJs。50bb 推比加到 8bb 多約 0.15bb。加深以後，推反而比加到 8.6bb 少約 0.23bb。QJs 在前一桌也有類似的優勢，到後一桌卻只剩兩個幾乎一樣好的選項，連平跟也只差 0.003bb 以內。',
        '假如原本習慣 KJs 跟 QJs 一起推，今天全桌換成 60bb，先改哪一手比較有幫助？單看全下率，兩手都少推了九成左右。看 EV，這時候 KJs 才是比較需要調整的那一手。'
      ],chart:chart('全下比非全下 3bet 多賺多少？',()=>changed.flatMap(h=>
        paired(button,h,(id,i)=>gap(id,h,'RAI',i?'R8.6':'R8'))),
        '50bb 那桌可以加到 8bb，60bb 那桌可以加到 8.6bb。接近零的幾個差距可能落在求解收斂或四捨五入誤差裡。','jam','bb')},
      {title:'這多出來的 10bb，放在哪個選項裡？',paragraphs:[
        '假設你分別加到 8bb 和 8.6bb，兩盲棄牌，HJ 跟注，CO 棄牌。第一桌底池變成 20.8bb，兩家剩 42bb。第二桌底池變成 22bb，兩家剩 51.4bb。翻牌後都還有兩個底池上下的籌碼，BTN 又能最後行動。',
        '若改成全下，前面那 7.1bb 沒變，所有人都棄牌，兩桌贏的一樣。有人能拿更好的牌跟住，你卻多放了十個大盲。這是全下先面對的一個不利條件，還要看對手願意少跟注全下多少牌才能補回來。',
        '拿 KJs，50bb 加到 8bb 約賺 0.78bb，60bb 加到 8.6bb 約賺 0.81bb。反過來看全下的 EV，從約 0.92bb 掉到約 0.58bb。這兩桌同時換了各家的範圍和擠壓尺寸，不能把整個差額都算在多出的 10bb 上。'
      ],chart:chart('60bb，BTN 拿 KJs 的三個入池選項各賺多少？',()=>[
        ['跟',handEV(button[1],'KJs','C')],['加到 8.6bb',handEV(button[1],'KJs','R8.6')],['全下',handEV(button[1],'KJs','RAI')]
      ],'假設 HJ 跟、CO 棄牌，是為了先算清楚後手。圖裡的 EV 則把原解裡每一家可能的回應都算進去。',['call','raise','jam'],'bb')},
      {title:'把黑桃 J 換成紅心 J 再試一次',paragraphs:[
        'K♠️J♠️ 和 K♠️J❤️ 同樣先擋掉三組 KK 和三組 JJ。假設 CO 有 KQ，你拿哪一副都得擔心翻出 K，對方跟著中一對，踢腳比你大。把 CO 翻前平跟的 KQo 扣掉你那張 K，60bb 還有約五組。',
        '現在發 K☘️8♠️3♠️。拿 K♠️J♠️，你除了有頂對，下一張黑桃就能成花。拿 K♠️J❤️，同樣是 J 踢腳，想靠黑桃贏回來，就得兩張都來。這只是其中一種能把頂對價值拉開的翻牌。',
        '把各種牌面和前面還可能有人再加注的情況都放回去，KJo 跟 2.3bb 的 EV 接近零。QJo 平跟比棄牌少賺約 0.1bb，這桌直接棄牌。同樣是兩張大牌，KJs 平跟或加到 8.6bb 都有利可圖，換成不同花就差很多。'
      ],chart:chart('60bb，兩手高牌只換花色，平跟 EV 差多少？',()=>['KJs','KJo','QJs','QJo'].map(h=>[h,handEV(button[1],h,'C')]),
        '同一個位置、同樣兩個人先入池，BTN 的同花牌多出一批可以拿價值或繼續聽的翻牌。','call','bb')},
      {title:'全下多投入這 10bb，要讓多少牌棄牌才划算？',paragraphs:[
        '先把問題簡化。假設只有 HJ 可能跟注全下，其他三家都會棄牌。再假設兩桌拿 KJs 被跟注時，平均都能分到最後底池的 35%。第一步，先算推的 EV 要在什麼條件下才比棄牌高。',
        '50bb 推下去，如果被跟注，最後的底池有兩份 50bb，還有 CO 放的 2.3bb、盲注和前注，總共 104.8bb。平均拿回 35%，是 36.68bb。和推進去的 50bb 比，這一次就少了 13.32bb。',
        '大家都棄牌，贏 7.1bb。要把這兩種結果平均成零，所有人都棄牌的機率得有 13.32 除以 20.42，大約 65%。換成 60bb，被跟注時平均少 16.32bb，得有接近七成的機會讓所有人都棄牌，才能打平。',
        '現在假設兩桌都是三次裡有兩次收下底池。贏兩次都是 14.2bb，另一次被跟注。50bb 算完三次還多 0.88bb，60bb 卻倒虧 2.12bb。由這兩個結果就看得出來，原本只是勉強能推的牌，加深以後為什麼要重新算一次。',
        '但打平就夠了嗎？60bb 的 KJs，加到 8.6bb 原本能賺 0.807bb。沿用剛才假設的 35% 權益，想靠全下賺到同樣多，得把原本只想補回的 16.32bb 再加上這筆錢。拿 17.127 除以 23.42，約要 73.13% 的時候所有人都棄牌。如果大家都棄牌的機率落在 70% 到 73% 之間，推有賺，加到 8.6bb 卻能賺更多。'
      ],chart:chart('給定被跟注時的權益，所有人棄牌的機率要多高才打平？',()=>[.30,.35,.40].flatMap(e=>
        paired(button,e*100+'%',id=>{
          const depth=nodes[id].depth,loss=depth-(2*depth+4.8)*e;
          return round(100*loss/(loss+7.1),2);
        })),
        '左邊的 30%、35%、40% 都是假設的攤牌權益。原解還允許多人跟注全下，而且對手跟注全下的頻率越低，留下的牌通常越強。這裡只分開看多冒的風險。',null,'%',2)}
    ],
    transfer:'若只想先把這桌很少出現的全下省掉，能把 AKo 一起改成跟嗎？',
    resolution:'60bb，AKo 加到 8.6bb 有 3.893bb，推有 3.887bb，跟只有 3.154bb。全下很少用，仍然要保留 AKo 想把底池造大的部分。',
    rule:'比較兩個深度時先看總入池，再看加注裡的尺寸分配。用同一手牌比較 EV 差，才知道哪些牌能一起簡化。'
  },

  {
    id:'deep-squeeze-price',title:'大盲推 60bb，CO 的 AQo 只差哪一組牌？',
    tags:['Chip EV','60bb','擠壓','HJ','CO','BB','AQo','QJs','阻擋牌','攤牌權益'],
    focus:'QJs',nodeIds:[price,'d60-HJ-CO-2','c60-HJ',button[1]],focusByNode:{'d60-HJ-CO-2':'AQo'},
    holding:'QsJs',
    intro:'全桌 60bb，HJ 開到 2.3bb，CO 跟，BTN 和小盲都棄牌。這次輪到大盲拿 Q♠️J♠️。剛才坐 BTN，QJs 只有約一成推。往後坐兩格，大盲的 QJs 卻每次都推。',
    question:'這批 QJs 推進去，會讓誰手上的哪一手牌特別難決定？',
    feedback:'換位子試一次。如果 HJ 棄牌，CO 正好拿 AQo，這手 AQo 面對 QJs 是很想跟注全下的。等一下把其他一起推進來的牌加回去，結果會落在打平線附近。',
    sections:[
      {title:'先把大盲的全下範圍找出來',paragraphs:[
        '大盲要補 1.3bb 就能看翻牌，也能加到 10.9bb 或全下。QJs 平跟約賺 0.95bb，加到 10.9bb 約賺 1.07bb，推有 1.30bb。推比加到 10.9bb 多賺 0.23bb。再看看大盲還會拿哪些牌一起推。',
        '單看口袋對，只有 JJ 跟 TT 進到全下。你以為更想拿價值的 QQ、KK 和 AA 呢？這三手都加到 10.9bb。把兩張高牌攤開來，有九成左右的 AKo、八成左右的 AQo，還有幾手同花牌。',
        '其中 KJs 和 QJs 全部直接推，JTs 大概推七成，KTs 也有接近一半。這些牌如果碰到有人願意跟注全下，有些會遇到被壓制的踢腳。但在對方看到底牌以前，還得把它們和 AKo 放在一起評估。'
      ],chart:chart('HJ 開、CO 跟，輪到大盲，這幾手各推多少？',()=>['KJs','QJs','AKo','AQo','QQ','AA'].map(h=>[h,rate(price,'RAI',h)]),
        '大盲整段只推約 3.11%。某手牌全部直接推和對方看到全下時，這手牌占了多少，是兩個不同的問題。','jam')},
      {title:'把擠壓拆成兩種尺寸，範圍長得一樣嗎？',paragraphs:[
        '沿著口袋對往下看。QQ、JJ、TT、99 每一手都會擠壓。只看加不加注，這一段很線性，強牌一路往下排，沒有跳過任何一手。',
        '分開看尺寸，全下卻只挑中間的 JJ 和 TT。再看同花牌，QJs 全部直接推，換成踢腳小一點的 QTs 又幾乎都加到 10.9bb。這次全下的範圍就不適合用極化來理解。最強的牌和最弱的詐唬，都有其他加注尺寸可選。'
      ],chart:chart('這六手都擠壓，其中多少加到 10.9bb？',()=>['QQ','JJ','TT','99','QJs','QTs'].map(h=>[h,rate(price,'R10.9',h)]),
        '這六手剩下的部分都推。要看 QJs 推下去在攻擊誰，得把和它一起推的牌重新放回來。','raise')},
      {title:'坐回 CO，先把自己的 A 和 Q 拿走',paragraphs:[
        '假設你現在是 CO，拿 A♠️Q🔷。面對 HJ 的 2.3bb，原解這手有 54% 平跟，確實會走到這裡。假設大盲推，HJ 棄牌，輪到你收尾。',
        '原本大盲有十二組 AKo。你拿走一張 A，少了三組，剩九組。再乘上他會推的 90.2%，還有 8.118 組。QJs 則從四組剩三組，那三組全部都會推。',
        '再看同樣叫 AQo 的那一手。自己拿走一張 A 和一張不同花色的 Q，對面有三張 A 可以配三張 Q，其中兩組是同花，剩七組不同花。再乘上八成一，剛好是 5.67 組。'
      ],chart:chart('CO 拿 AQo，大盲剩下的全下範圍',()=>parts('mass'),
        '同花高牌合計 KJs、QJs、JTs、KTs 和少量 QTs。四列加起來約 33.51 組，已扣除和 CO 底牌重疊的組合。','jam',' 組')},
      {title:'這 33 組裡，哪一段在幫你？',paragraphs:[
        '只把大盲的 AKo 翻開來，AQo 的攤牌權益估計有 25.5%。換成全下裡僅有的兩手口袋對 JJ 和 TT，AQo 兩張都比對方大，平均能拿回約 43%。碰到另一副 AQo，平均各拿一半。',
        '剩下那批同花高牌裡，對你最有幫助的就包括一開始那手 QJs。大盲手裡那張 Q 如果配到公共牌，你跟著中一對，踢腳還贏。AQo 對上 QJs 估計有 68.8%，對上 JTs 則掉到 59.8% 左右。',
        '同一副 AQo，一邊碰到 AKo 是自己被壓著打，一邊遇到 QJs 剛好換成自己壓住別人。要看能不能跟注全下，得把每一種對手的勝率乘回剛才的組數。'
      ],chart:chart('CO 拿 AQo，若只碰到其中一組牌，平均能拿回多少？',()=>parts('equity'),
        '同一列裡按實際可用組數加權，平手分一半。用單挑攤牌模擬表估計，不把前面棄掉的人當成另一個會贏走底池的對手。')},
      {title:'到底要多少勝率才夠？',paragraphs:[
        '大盲原本就放了 1bb，所以他全下只多推進來 59bb。加上原本 7.1bb，桌上有 66.1bb。CO 已經投入 2.3bb，還要補 57.7bb。跟完總共 123.8bb，打平需要約 46.61%。',
        '把剛才四段合起來，AQo 大概有 46.55%。相乘之後扣掉 57.7bb，跟注比棄牌少了約 0.07bb，幾乎貼在一起。',
        '這裡有個限制。前面只按自己手上的 AQo 扣牌，也沒把 HJ、BTN 和小盲棄掉哪些牌再算進去。數字是把大盲的全下範圍拿來估一次單挑，不能直接用這一點點差距宣告 CO 的原解一定要棄牌。'
      ],chart:chart('只剩 CO 和大盲，AQo 估計的權益和打平線',()=>[
        ['攤牌估計',round(100*against(price,'AQo','RAI').eq,2)],['打平需要',round(100*57.7/123.8,2)]
      ],'估計權益只比打平所需的權益低約 0.06%。光是原始頻率的四捨五入或模擬誤差，就可能影響高低。')},
      {title:'少一組 QJs，跟少一組 AKo，誰比較希望看到？',paragraphs:[
        '先做個假設。大盲把一組原本會推的 QJs 改加到 10.9bb，其餘全下牌都不動。CO 看到全下，現在面對的組數少了一組，還少掉一個讓 AQo 有六成多權益的對手。',
        '把剩下的牌重新算一次，AQo 跟注比棄牌少約 0.92bb。反過來，如果少掉的是一組 AKo，同樣只拿走一組牌，這次跟反而多約 0.73bb。',
        '光說「這個人推得比平常少」還不夠。有人不想用同花連張全下，也有人習慣把 AK 留在小尺寸。兩個人都推少了，對面拿 AQo 卻想往不同方向調整。'
      ],chart:chart('大盲可用的全下牌少一組，AQo 跟注比棄牌多賺多少？',reduceJam,
        '每次只從扣牌後的範圍拿走一組，再除以剩餘總組數。這是固定其他牌的試算，沒有讓全桌跟著重調。','call','bb')},
      {title:'換成 AJo 也這麼接近嗎？',paragraphs:[
        '把 CO 的 AQo 降一級成 AJo。這次大盲拿 AQo，也和 AKo 一樣壓住你的踢腳。你手裡那張 J 還拿走一部分 KJs、QJs 和 JTs。估計攤牌權益掉到 41.8%，離打平需要的 46.6% 已經有一段距離。',
        '反過來保留 AQ，兩張都換成同花。自己多了同花的贏法，也改變了對手剩下的 AQo 組數。這時估計有 49.35%，離剛才的邊界遠一些。'
      ],chart:chart('CO 平跟後換一手牌，再估一次對大盲全下的權益',()=>['AJo','KQs','AQo','AQs'].map(h=>[h,round(100*against(price,h,'RAI').eq,2)]),
        '四手牌在 CO 的第一輪都有平跟。每換一手就重扣一次底牌，沒有直接沿用 AQo 的 33.51 組。')},
      {title:'換成 BTN 推 60bb，AQo 還值得跟嗎？',paragraphs:[
        '回到開頭，這次換成 BTN 推，兩個盲位和 HJ 都棄牌，你還是 CO。先別換底牌，還是 A♠️Q🔷。需要補的金額一樣是 57.7bb，打平的勝率卻變了。',
        '大盲推的時候，他的 1bb 早就在那 7.1bb 裡。換成 BTN 推，整份 60bb 都是新放進來的，大盲先前那 1bb 也留在底池。所以你跟完會有 124.8bb，比剛才多一個大盲，打平只要約 46.23%。',
        '底池賠率更好一點，對手的全下範圍卻也變了。BTN 那不到三組全下，由 AKo、TT、KQs 和 QJs 構成。再扣掉你的 A 和 Q，剩下約 2.24 組，AQo 估計只有 44.15%。這次多出來的底池補不回去。',
        '再試試 99。兩家的 AKo 都讓你有機會拿一對領先，對著 BTN 和大盲估計分別有 46.77% 和 47.20%。兩桌都只比打平多 0.5% 左右。推得特別少的那一家，讓 AQo 比較為難，99 卻還在原來那條線旁邊。'
      ],chart:chart('CO 收尾，估計 AQo 和 99 分別對上兩個位置的攤牌權益',()=>['AQo','99'].flatMap(h=>
        [button[1],price].map(id=>[h+' 對 '+nodes[id].actor,round(100*against(id,h,'RAI').eq,2)])),
        '對 BTN 需要約 46.23%，對大盲需要約 46.61%。BTN 整段全下只有 0.21%，混合比例稍微變動，估算就可能跟著改變。',null,'%',2)}
    ],
    transfer:'如果這一手是 HJ 先面對全下，拿 AQo 也只要看剛才這條打平線嗎？',
    resolution:'HJ 後面還坐著 CO，補完 57.7bb 也可能變成三家攤牌。剛才在 CO 的算法能成立，是因為假設 HJ 已經棄牌了。',
    rule:'回頭檢查一批全下在攻擊誰，找一手接近打平的跟注。各拿走一組對它最有利和最不利的牌，就能看出場上值得觀察哪種傾向。'
  },

  {
    id:'deep-squeeze-king',title:'BTN 都跟 17% 左右，小盲的 KQs 怎麼從全部直接推變全不推？',
    tags:['Chip EV','60bb','擠壓','LJ','HJ','CO','BTN','SB','KQs','KJs','踢腳'],
    focus:'KQs',nodeIds:[kings[1],kings[0],kings[2],...callers,'c60-LJ','c60-HJ','c60-CO'],
    replayFrom:kings[0],holding:'KsQs',
    intro:'全桌 60bb，LJ 開到 2.3bb，BTN 跟。你在小盲拿 K♠️Q♠️，原解四組 KQs 都推。把開池方換成 HJ，同樣開到 2.3bb，還是 BTN 跟，現在 KQs 完全不推。再換成 CO 開，推的部分又回來了。',
    question:'開池的人愈往後，範圍愈寬，為什麼 KQs 沒有跟著愈推愈多？',
    feedback:'關鍵的兩桌，KQs 全下的 EV 一桌 1.130bb，另一桌 1.129bb。數字其實沒有掉下來。先看 BTN 跟進來的是什麼牌，再看看另外兩個選項值多少。',
    sections:[
      {title:'先讓三個位置各開一次',paragraphs:[
        '三桌都先棄牌到開池方。60bb，LJ 會拿約 24% 開到 2.3bb，HJ 約 29%，CO 已經到 37%。這裡就照平常的理解，後面少一個人可能再加注，開得寬一點。',
        '接著都讓 BTN 平跟。BTN 面對前面三個人的平跟比例，最高 17.56%，最低 17.32%。就算乘回全部 1,326 組，兩個範圍的總數也只差三組多。',
        '三次平跟的組合數接近，裡面的 Kx 卻可能很不一樣。拿 KQ 翻出一對 K，哪一桌最常遇到踢腳較小的 Kx？'
      ],chart:chart('開池方換位，BTN 第一輪平跟的比例',()=>callers.map((id,i)=>[openers[i]+' 開',rate(id,'C')]),
        '分母是行動到 BTN 時的所有手牌。這裡只取平跟，BTN 面對三家另有約 7.5%、9.0%、11.7% 加到 7.5bb。','call')},
      {title:'把 Q 換成 J，方向剛好反過來',paragraphs:[
        '先看你在小盲的決定。手裡拿 KQs，對 LJ 全部直接推。對 HJ 一次都不推。對 CO 又有差不多四成會推。如果把這個順序背下來，手裡這張 Q 換成 J 以後，很快就要再背一次。',
        'KJs 面對 LJ，只有約 22% 推，剩下都加到 10.3bb。對 HJ 和 CO，反而每次都推。兩個選擇之間只換了一張踢腳，在哪一桌願意全下卻整個換過來。',
        '先想像這樣一個翻牌。小盲沒推，翻出 K❤️7☘️2🔷。BTN 如果有 KQo，你拿 KJs 就得往後追，轉牌來 J 才能靠兩對反超。若你自己拿 KQs，這次擔心被更大踢腳壓住，得先去數對方有多少 AK。'
      ],chart:chart('小盲拿 KQs 和 KJs，面對同一批開池方直接推的比例',()=>['KQs','KJs'].flatMap(h=>
        kings.map((id,i)=>[h+' 對 '+openers[i],rate(id,'RAI',h)])),
        '三桌都是 BTN 平跟，輪到小盲時大盲還沒做決定。先看兩家都入池時你要怎麼選，再拆開兩家的牌。','jam')},
      {title:'再回去看那三份大小差不多的平跟範圍',paragraphs:[
        '先固定自己拿 K♠️Q♠️。BTN 面對 LJ 開池，原本平跟的 AKo 約有 3.96 組，AKs 則沒有平跟。你拿著一張 K，AKo 十二組剩九組。乘回跟注頻率，對方還有約 2.97 組 AK。',
        '換成 HJ 開，BTN 剩約 1.76 組 AK。CO 開的那一桌，BTN 所有 AK 都走加注，沒有一組留在平跟。',
        '現在往下找。KJ、KT 加上 K9s，這幾手中一對 K 時會輸給 KQ。扣掉你的 K♠️，三桌分別約有 14.75、17.60、19.55 組。新進來的這幾組牌，讓你有理由重新評估留在底池裡的好處。'
      ],chart:chart('拿著 KQs，BTN 平跟裡還有幾組這些 K？',()=>[
        ...callers.map((id,i)=>[openers[i]+' · AK',round(combinations(id,'C',['AKs','AKo'],'KQs'))]),
        ...callers.map((id,i)=>[openers[i]+' · 較小 K',round(combinations(id,'C',['KJs','KJo','KTs','KTo','K9s'],'KQs'))])
      ],'先按翻前平跟留下的份量算。真正加到 10.3bb 或 10.4bb 之後，還得再篩一次。這裡不能把每一組較小的 K 都算成一定會跟注。',null,' 組')},
      {title:'到底是哪一個選項把全下擠掉了？',paragraphs:[
        '剛才 LJ 開的那一桌，小盲推 KQs 值 1.130bb，加到 10.3bb 值 1.078bb，相差約 0.05bb。遇到 HJ 開，全下還有 1.129bb，可是加到 10.4bb 已經有 1.168bb，連跟注都有 1.164bb。',
        '所以從全推到一次都不推，變化比較大的是另外兩個讓對手還能跟著看翻牌的選擇。小盲沒位置，但握著 KQs，仍然有很多地方可以把踢腳和同花的價值拿回來。',
        '再換成 CO 開，這時推和加到 10.3bb 都顯示 1.435bb。兩個選項在目前精度下相同。不需要把這裡推的四成解讀成某一個剛剛好的比例。'
      ],chart:chart('同一手 KQs，全下和非全下 3bet 的 EV',()=>[
        ...kingRow(id=>handEV(id,'KQs','RAI')).map(([label,v])=>[label+' 推',v]),
        ...kingRow((id,i)=>handEV(id,'KQs',i===1?'R10.4':'R10.3')).map(([label,v])=>[label+' 加',v])
      ],'開池方的範圍和 BTN 的牌同時變，非全下加注也差了 0.1bb。踢腳能解釋一部分差距，無法獨立拆出它值幾個大盲。',['jam','jam','jam','raise','raise','raise'],'bb')},
      {title:'少了這張 Q，哪幾手牌會讓你難受？',paragraphs:[
        '回到 HJ 開、BTN 跟。手裡改拿 K♠️J♠️，BTN 的 KQo 和 KQs 加起來還有約 9.1 組。這些牌剛才和你中同一對 K 時還能平分，現在你就得往後追。原本能靠踢腳贏 KJ 的場合，現在也少了。',
        '比較三個選項。KJs 推值 1.119bb，和 KQs 只差 0.01bb。可是加到 10.4bb 只剩 0.851bb，跟注掉到 0.678bb。兩手推進去賺得差不多，留下來看翻牌的價值卻差了一大截。',
        'KQs 和 KJs 都能靠全下獲利。這時要比較的是，改成加到 10.4bb 或平跟，哪一手更能從對手的範圍拿到價值？在這個例子裡，KQs 更希望留下會被它踢腳壓制的牌。'
      ],chart:chart('HJ 開、BTN 跟，小盲兩手牌各自三個選項的 EV',()=>['KQs','KJs'].flatMap(h=>
        [['跟','C'],['加','R10.4'],['推','RAI']].map(([label,code])=>[h+' '+label,handEV(kings[1],h,code)])),
        '只看最右邊那個全下金額，兩手幾乎無從區分。把三種打法都列出來，才看得到哪一手希望把籌碼留在身後。',['call','raise','jam','call','raise','jam'],'bb')},
      {title:'小盲全下，真的能打掉 BTN 的 KQs 嗎？',paragraphs:[
        '換個角度。原本你在小盲拿 KJs，希望讓對手的 KQ 不好決定。現在自己坐回 BTN 拿 KQs，大盲和開池方都對小盲的全下棄牌。輪到你，只剩兩個人。補 57.7bb，跟完有 124.3bb，打平需要約 46.42%。',
        '同樣是小盲推，LJ 開的那桌，你的 KQs 對著全部推牌估計有 44.25%。換成 CO 開，有 46.32%，已經很靠近打平。再把手裡的牌升到 AQo，兩桌從 45.82% 變成 48.23%，中間那桌就落在線旁邊。',
        '再回到小盲。若對方把 KQs 棄牌，你拿 KJs 就讓一手踢腳壓住自己的牌棄牌。你自己若拿的是 KQs，全下讓另一副 KQ 棄牌，就少了這個好處。'
      ],chart:chart('BTN 最後決定，兩手牌對小盲全下的攤牌權益估計',()=>['AQo','KQs'].flatMap(h=>
        kings.map((id,i)=>[h+' 對 '+openers[i]+' 開',round(100*against(id,h,'RAI').eq,2)])),
        '每次只扣 BTN 的兩張底牌，沒有估計前兩家棄掉了哪些牌，也沒有假設 BTN 真的按這些數字跟注。')},
      {title:'真的翻出一張 K，還有多少組會一起中頂對？',paragraphs:[
        '現在換回 HJ 開池、小盲不推，發出 K❤️7☘️2🔷。先只問翻前 BTN 跟進來的那批牌，哪些還有可能出現在這個牌面。假設小盲拿 K♠️Q♠️，BTN 就只剩方塊 K 和梅花 K 可以用。',
        '拿方塊 K 來配不同花的 J，還有三張 J 可以選。換梅花 K 一樣有三張。所以 KJo 有六組，再乘上 BTN 原本平跟的 78.2%，剩下約 4.69 組。這幾組如果都只中了一對 K，你的 Q 踢腳領先。',
        '改數 KQo。你自己手上那張黑桃 Q，原本不管配方塊 K 或梅花 K，都能湊成一組不同花。這兩組都得扣掉，所以只剩四組。乘上 BTN 跟注的 76.6%，還有約 3.06 組跟你踢腳相同。',
        '接下來只要把你的 Q 換成 J 就好。這一次，原本輸給你的 KJo 只能和你平手，原本跟你一樣大的 KQo 卻有將近 4.6 組能贏你。這就是只換一張踢腳，光在同一張翻牌上就會遇到的兩個變化。'
      ],chart:chart('HJ 開、BTN 跟，翻出一張紅心 K 後，BTN 還有幾組 KJo 和 KQo？',()=>[
        ['KQs','KJo',6],['KQs','KQo',4],['KJs','KJo',4],['KJs','KQo',6]
      ].map(([hero,h,n])=>[hero+' 對 '+h,round(n*combinations(callers[1],'C',[h])/12)]),
      '只從第一輪平跟扣掉小盲的兩張黑桃和三張公共牌。這個練習沒有假設 BTN 遇到擠壓還會跟，也沒有估算這個翻牌會出現幾次。',null,' 組',2)}
    ],
    transfer:'前面的人很少平跟 AK，你拿 KJs，也能把它當成最大的 K 來打嗎？',
    resolution:'先找 KQ。BTN 面對 CO 雖然沒有用 AK 平跟，扣掉你手上的 KJs，KQ 還有約 8.4 組。開池方和還沒行動的大盲也都還可能拿 AK。',
    rule:'兩家平跟率相近時，先挑一張你想翻到的高牌，數清楚能贏你的踢腳和你能拿價值的踢腳，再比較留在底池裡的 EV。'
  },

  {
    id:'deep-squeeze-nine',title:'大盲拿 T9s 推 60bb，換成 K9s 怎麼每次都跟？',
    tags:['Chip EV','50bb','60bb','擠壓','BTN','SB','BB','T9s','Q9s','K9s','阻擋牌'],
    focus:'T9s',nodeIds:[last,last50,last50+'-jam',last50+'-jam-F','br-d60-CO-SB-2-C','c60-BTN','d60-BTN-SB-2'],
    focusByNode:{[last50+'-jam']:'AKo',[last50+'-jam-F']:'AJo'},
    holding:'Ts9s',
    intro:'60bb，BTN 開到 2.3bb，小盲平跟。你在大盲看到 T♠️9♠️，底池已經有 6.6bb。補 1.3bb 就可以看翻牌，原解這一手卻有 94% 直接推。換成 K♠️9♠️，反而每次都只補 1.3bb。',
    question:'如果拿著 K 能擋掉更多會跟注的好牌，為什麼 K9s 沒有跟著一起推？',
    feedback:'先把 9 固定，從 K、Q、J、T 一路換下去。等一下會遇到另一手同花牌，推比加到 10.9bb 好，最後卻全部平跟。',
    sections:[
      {title:'先看大盲有多少機會只跟進去',paragraphs:[
        '這桌 BTN 開了約 55%，小盲拿約 16% 的牌平跟。小盲已經放了半個大盲，這次跟到 2.3bb，底池裡剩下兩家各 2.3bb，加上你的 1bb 和全桌前注 1bb。',
        '若你也跟到 2.3bb，底池變成 7.9bb，後面沒有人能再加注。翻牌以後雖然還得先於 BTN 行動，至少可以先看到小盲怎麼做。大盲約有 65% 的牌會補這 1.3bb。',
        '現在固定一張同花的 9。K9s 和 J9s 全部跟注。Q9s 有三分之二推，T9s 幾乎都推，旁邊的 98s 卻有將近百分之百加到 10.9bb。連著五格，最大的牌、最小的牌都沒有直接全下。'
      ],chart:chart('BTN 開、小盲跟，大盲這五種牌各推多少？',()=>nines.map(h=>[h,rate(last,'RAI',h)]),
        '五手牌第一輪都入池。全下的部分先標出來，再回頭看沒推的組合在哪裡。','jam')},
      {title:'推下去有賺，仍然可能是在放棄更好的平跟',paragraphs:[
        '先拿出 K9s。全下的 EV 有 1.324bb，跟注卻有 1.521bb。K9s 即使能讓許多牌離開，這次直接把底池收下或被跟攤牌，加總起來還是少了將近 0.2bb。',
        '換成 T9s，平跟約 1.32bb，全下約 1.37bb。這手推的價值只比 K9s 多不到 0.05bb，可是跟的價值卻比 K9s 少了約 0.2bb。',
        '想像翻牌 K❤️9☘️2🔷。同樣一張 9，K9s 多了兩對的贏法，T9s 只有中對。再把翻牌換成 K❤️8☘️2🔷，同花 K 還能直接拿到頂對。這兩張只是舉例。每手牌的平跟 EV 還要把沒中和碰到更好踢腳的情況都算進去。'
      ],chart:chart('大盲推 60bb 和平跟相比，EV 差多少？',()=>nines.map(h=>[h,gap(last,h,'RAI','C')]),
        'K9s 和 J9s 在零線左邊。T9s 在右邊。那麼，推比加到 10.9bb 好多少？','jam','bb')},
      {title:'J9s 多贏了 0.013bb，為什麼一次也不推？',paragraphs:[
        '只比較兩種加注，J9s 全下值 1.223bb，加到 10.9bb 只有 1.210bb。這時跟注的 1.266bb 才是它最想選的。只從兩個加注裡面選一個，容易替這手牌做了多餘的決定。',
        'T9s 全下比加到 10.9bb 只多 0.003bb。Q9s 更接近，只差 0.002bb。這兩手的兩個尺寸都比平跟好一點，至於究竟推幾成，這麼小的 EV 差可能落在收斂或四捨五入誤差裡。',
        '98s 卻正好是另一種情況。推比跟少 0.07bb，推比加到 10.9bb 又少了 0.086bb。和 T9s 都是同花連張，能平跟、能加注，最想投入的籌碼卻不一樣。'
      ],chart:chart('全下改和加到 10.9bb 比，大盲多賺多少？',()=>nines.map(h=>[h,gap(last,h,'RAI','R10.9')]),
        '這張圖不能單獨拿來決定推不推。和上一張合起來，才看得出哪些牌有更好的跟注。','jam','bb')},
      {title:'比 T9s 高一級和低一級，都更常加到 10.9bb',paragraphs:[
        '同花連張往上走一格，JTs 全部加到 10.9bb。往下走一格，98s 也幾乎每次都加到 10.9bb。再看口袋對，99 以上全都加到 10.9bb，到了 88 才有約四成會推。',
        '這桌看到大盲全下範圍裡連 AKo 都沒有。面對大盲加到 10.9bb，卻得同時考慮怎麼對付 AA 和 98s。最強的牌留在哪個尺寸，會影響你敢拿什麼牌再加回去。'
      ],chart:chart('BTN 開、小盲跟，大盲拿這六手加到 10.9bb 的比例',()=>['AKo','TT','99','88','JTs','98s'].map(h=>[h,rate(last,'R10.9',h)]),
        '只看推少了幾組，很容易漏掉原本就願意把底池造大的強牌。','raise')},
      {title:'真的有擋住會跟注全下的牌嗎？先退回 50bb 看一遍',paragraphs:[
        '60bb 的資料只看到大盲怎麼擠壓。想知道 BTN 願意拿什麼跟注全下，先看同樣開到 2.3bb、小盲平跟的 50bb。大盲推 50bb，BTN 約有 19.5% 會跟注。接下來兩張圖都在這個碼量，不能把跟注範圍直接搬回 60bb。',
        'BTN 的 AKo 十二組每次都跟注全下。你拿 K9s，會少掉三組 AKo。換成 T9s，十二組 AKo 都還在，卻會擋掉三組 TT 和三組 ATo。兩家各自有幾組同花或不同花，扣完再把跟注全下比例乘回去。',
        '扣掉 K9s，BTN 約有 124.39 組跟注全下。拿 T9s，約有 128.43 組跟注全下。就連原本可用的開池牌也跟著變了，兩個跟注全下比例大約是 19.26% 和 19.67%，相差不到 0.5%。'
      ],chart:chart('50bb，扣掉大盲這兩張牌，BTN 還有幾組跟注全下？',()=>nines.map(h=>[h,round(against(last50+'-jam',h,'C').weight)]),
        '扣掉大盲底牌，保留 BTN 原本的各手行動。小盲還沒回應，BTN 棄牌也不等於大盲直接贏。','call',' 組')},
      {title:'多碰到三組 AK，對 T9s 是什麼意思？',paragraphs:[
        '把 AKo 單獨翻開，K9s 想靠一對 K 贏很困難。T9s 不管中 T 或中 9，都有可能先跑到 AK 前面。只和 AKo 發完五張公共牌，前者大約有 28% 權益，後者約有 40%。',
        '再把對手換成 TT，這次 T9s 只剩約 18%，反而是 K9s 有約 32%。所以除了數自己少遇到幾組大牌，還要知道拿走的是哪幾組，對這些對手原本有多難打。',
        '把 BTN 所有願意跟注 50bb 全下的牌放回來，兩手權益都在 35% 左右。剛才兩個差很遠的例子，到了整段範圍裡，已經很難把這兩手分開。'
      ],chart:chart('50bb，只和 BTN 的跟注全下的範圍單挑，估計能分到多少？',()=>nines.map(h=>[h,round(100*against(last50+'-jam',h,'C').eq,2)]),
        '這裡只取 BTN 願意跟注全下的牌，按扣牌後的組數加權。若 BTN 棄牌、換成小盲跟注全下，T9s 對小盲那一批牌的權益就有約 41%。')},
      {title:'把 50bb 的打法帶回 60bb，會先在哪一格出錯？',paragraphs:[
        'K9s 在兩桌都只跟，T9s 兩桌都常推。換成 J9s，50bb 約有 88% 推，到了 60bb 卻全部跟注。98s 在 50bb 平跟、加到 10.3bb 和全下的 EV 都顯示 0.930bb，到了 60bb 推已經明顯落後另外兩個選擇。',
        '只記「同花連張可以推」，換成 98s 就很容易推錯。先看平跟只要補多少，再看直接推能打掉哪些牌。讓這些牌棄牌的好處，能不能抵過放棄平跟或加到 10.9bb 的代價？'
      ],chart:chart('同一批牌，50bb 的大盲有多常推？',()=>nines.map(h=>[h,rate(last50,'RAI',h)]),
        '兩桌開池價相同，BTN 開池和小盲平跟的組成、剩餘籌碼、非全下加注尺寸都會變。50bb 的跟注全下的範圍不直接套進 60bb。','jam')},
      {title:'BTN 棄牌，小盲還會跟注什麼？',paragraphs:[
        '最後回到剛才看得到兩家回應的 50bb。這次 BTN 真的棄牌了。小盲能看完兩個人的動作才決定，在他一開始平跟到 2.3bb 的那批牌裡，還有約 12.35% 會跟注。',
        '先找一手 AJo。看到小盲跟進來的時候，這十二組裡已經有一部分去做別的動作了。能走到這一步的約 7.08 組，面對大盲全下每一組都跟。88 也全部都跟注全下，卻只有約 1.36 組走到這裡。',
        '這時大盲拿 T9s，扣完兩張牌，小盲還能跟注全下約 23.73 組。其中將近三成就是剛才的 AJo。拿兩張都還沒成對的高牌來跟注全下，T9s 中 T 或中 9 都有機會贏。把所有會跟注的牌算回去，T9s 估計有 41.25%，比只對著 BTN 那批牌多 5% 以上。',
        '換成 98s，碰到小盲時還多一點權益。你手上的 8 擋掉一半的 88，卻把一組 ATs 還了回去。這些變化只在 BTN 先棄牌時適用。要算一次全下賺多少，還得另外處理 BTN 先跟注全下、小盲再決定的那條路。'
      ],chart:chart('50bb，BTN 棄牌，只和小盲的跟注全下的範圍攤牌',()=>nines.map(h=>[h,round(100*against(last50+'-jam-F',h,'C').eq,2)]),
        '先按小盲跟到 2.3bb 的比例加權，再取留下來跟注全下的部分。沒有把兩家各自的跟注全下率相乘，也沒有把這次的跟注牌算進 60bb。',null,'%',2)}
    ],
    transfer:'今天只記得 T9s 會推。如果換成 CO 開到 2.3bb，還是小盲跟、大盲最後一個人行動，也可以照推嗎？',
    resolution:'60bb，CO 開的那一桌，T9s 推約賺 0.72bb，平跟就有約 0.98bb，加到 10.9bb 也接近 0.98bb。價格沒有變，光把開池位置往前挪，就值得重看一次。',
    rule:'一手牌擋到很多強牌，先查那些強牌有多常跟注全下。再看自己被跟注時還有多少權益，最後把推的 EV 和平跟、非全下 3bet 比一遍。'
  }
].map(withSqueezeStudy);
