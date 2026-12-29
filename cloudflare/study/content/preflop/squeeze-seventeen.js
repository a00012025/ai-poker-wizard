import nodes from '../../data.js';
import {ranks,classSize,handClass,handFrequency} from '../../hand-classes.js';
import {deck} from '../../board.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {afterSetup,chart} from '../../lesson-chart.js';
import {byHand,equity} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {afterAction} from '../icm/paired-ranges.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';
import {eitherPlayerHas} from './joint-folds.js';

const short='x-MTTMRonlyGeneral-17.0-F-F-F-R2-F-C';
const middle='x-MTTMRonlyGeneral-20.0-F-F-F-R2-F-C';
const deep='sq30-HJ-BTN-SB',alone='d17-HJ-SB-2';
const button=nodes[short].parent,hijack=nodes[button].parent,nextButton=nodes[middle].parent;
const [flatBB,jamBB,jamHJ,jamBTN]=['C-BB','jam-BB','jam-HJ','jam-BTN'].map(tail=>'sq17-HJ-BTN-SB-'+tail);
const beforeBB='x-MTTMRonlyGeneral-17.0-F-F-F-R2-F-F-RAI',beforeHJ=beforeBB+'-F';
const base=['翻前','Chip EV','HJ','BTN','SB','17bb','20bb','擠壓','squeeze'];
const tags=(...hands)=>[...base,...hands];
const mass=(id,code,hand,hero)=>round(combinations(id,code,hand?[hand]:undefined,hero));
const edge=(id,h)=>gap(id,h,'RAI','C');
const against=(hero,h)=>percent(versus(button,hero,'C').kept.find(a=>a.name===h).eq);
const options=(id,hands,choices)=>hands.flatMap(h=>
  choices.map(([code,label])=>[h+' '+label,gap(id,h,code,'F')]));
const callOrJam=[['C','跟注'],['RAI','全下']];
const depths=(ids,read)=>ids.flatMap(id=>read(id,nodes[id].depth+'bb'));
function sizeEVs(h){
  return depths([middle,deep],(id,d)=>{
    const raise=id===middle?'R6':'R8';
    return [['C','平跟'],[raise,'加到 '+raise.slice(1)],['RAI','全下']]
      .map(([code,label])=>[d+' '+label,gap(id,h,code,'F')]);
  });
}
function step(title,paragraphs,label,build,insight,colors=null,unit='%'){
  return {title,paragraphs,chart:chart(label,build,insight,colors,unit,afterSetup(paragraphs))};
}

const kingQueen={
  id:'squeeze-seventeen-king-queen',focus:'KQs',holding:'KsQs',
  title:'17bb，小盲拿 KQs 多半跟，換成 AJo 怎麼每次都推？',
  tags:tags('KQs','AJo','慢打'),nodeIds:[short,alone,button,hijack,middle,nextButton,flatBB,jamBTN],
  focusByNode:{[button]:'KK',[nextButton]:'KK',[jamBTN]:'ATo'},
  intro:'8 人桌，每人 17bb。你在小盲拿 K♠️Q♠️。HJ 開到 2bb，CO 棄牌。你已經想好，棄牌到你就推。結果 BTN 把 2bb 放進底池，輪到你。',
  question:'多了 2bb 可以贏，還照原本的計畫推嗎？換成 A♠️J🔷，這個跟注會讓你更想推，還是更想跟著看翻牌？',
  feedback:'KQs 從每次都推變成約八成平跟。AJo 兩次都推，但這手牌更值得回頭查。多了 BTN 以後，把 AJo 打成平跟要少賺將近一個大盲。',
  sections:[
    step('補 1.5bb 跟進去，還有誰沒做決定？',[
      '兩家各放了 2bb，加上大小盲和 1bb 前注，底池有 6.5bb。你跟到 2bb，底池變成 8bb。如果大盲也跟，四個人爭 9bb，你還有 15bb，翻牌要先行動。',
      '你跟了，大盲整體還有約 13.27% 直接推。現在補 1.5bb 不保證能看翻牌。如果先全下，得再放 16.5bb，大盲、HJ 和 BTN 都棄牌，你才直接贏下眼前的 6.5bb。',
      '兩手跟注都能賺。KQs 跟與推只差 0.002bb，AJo 跟注比棄牌多賺 1.133bb，直接推還能再多賺 0.933bb。'
    ],'17bb，BTN 跟注後，小盲各種打法比棄牌多賺多少？',
    ()=>options(short,['KQs','AJo'],callOrJam),
    '同一手先比跟注和全下。KQs 選哪個都很接近，AJo 的差距大得多。',null,'bb'),
    step('讓 BTN 棄牌，再算一次',[
      '沒有 BTN 那 2bb，大盲還是一樣沒行動。你拿 KQs 全下比跟注多賺 0.075bb，拿 AJo 則多賺 0.629bb。',
      '把 BTN 放回來。KQs 跟注的 EV 從 1.193bb 降到 0.867bb，全下從 1.268bb 降到 0.865bb。兩個動作都少賺，全下少得更多。AJo 跟注也少賺，全下卻從 1.992bb 增到 2.066bb。',
      '只記「有人平跟，小盲少推」會漏掉 AJo。先看這個跟注把哪幾手牌帶進來。'
    ],'小盲從跟注改成直接推，EV 怎麼變？',
    ()=>['KQs','AJo'].flatMap(h=>[[h+' BTN 棄牌',edge(alone,h)],[h+' BTN 跟注',edge(short,h)]]),
    '小盲整體全下從約 16% 降到 12.3%。有些牌留在全下裡，改成跟注的代價反而增加。',null,'bb'),
    step('BTN 有多少 AA 沒有再加注？',[
      '這桌 BTN 面對 HJ 開到 2bb，只有約 5.22% 平跟。六組 AA 全部在裡面。六組 KK 則有七成直接推，平跟只剩 1.8 組。',
      '你拿 K♠️，把 KK 的六種配法減為三種，乘三成，少遇到 0.9 組。你拿 A♠️，AA 也是從六種減到三種，這次整整少了三組。',
      '這是看到 BTN 跟注以後才有的差別。要是他拿 KK 也每次都跟，少一張 K 的影響就會大得多。'
    ],'只扣掉小盲的兩張牌，BTN 平跟的 AA、KK 還有幾組？',
    ()=>['KQs','AJo'].flatMap(h=>['AA','KK'].map(pair=>[h+' 對 '+pair,mass(button,'C',pair,h)])),
    '這裡只數 BTN 的牌，還沒把 HJ 的底牌扣掉。','call',' 組'),
    step('兩手都壓住 KJo，碰到 ATo 呢？',[
      'BTN 拿來平跟的牌裡，以 KJo 的組數最多，約 8.04 組。你拿 K♠️ 或 J🔷，可配的不同花 KJ 都從十二種降到九種，乘 67% 還有 6.03 組。你拿 KQs 或 AJo，對這手 KJo 都有接近四分之三的權益。',
      'ATo 又不一樣。KQs 沒有擋到，留下 5.34 組，單挑發完只分到約 43%。AJo 擋掉四分之一，還有約四組，而且同樣中 A 時你的踢腳比較大。',
      '把 BTN 的平跟全放回去，KQs 對它約有 52% 權益，AJo 約 60%。再往下看。你推，大盲和 HJ 都棄牌，輪到 BTN，他拿 KJo 每次都棄牌，拿 ATo 每次都跟。留下來的這手 ATo，讓你拿 AJo 比拿 KQs 多了約 29% 的權益。'
    ],'單獨對上 BTN 的 KJo 或 ATo，小盲平均能分到多少底池？',
    ()=>['KQs','AJo'].flatMap(h=>['KJo','ATo'].map(v=>[h+' 對 '+v,against(h,v)])),
    '每種手牌對戰組合抽樣 25 萬次，平分算一半。BTN 棄掉 KJo 時，放棄的是單挑約四分之一的攤牌權益。'),
    step('來到 20bb，拿 A 還是拿 K 比較少撞到大對子？',[
      '先回到 17bb。你拿 K♠️Q♠️，HJ 拿 AA 或 KK 的機會約 3.24%，BTN 約 10.29%。兩家能同時有大對子，像 HJ 拿 AA，BTN 拿 KK。要把重疊的約 0.22% 扣掉，才得到至少一家有 AA 或 KK 的約 13.3%。',
      '改拿 A♠️J🔷，降到約 11%。換成 20bb，HJ 一樣開到 2bb，BTN 一樣跟。這時 BTN 的 KK 約 99.6% 都平跟，AA 仍然全部平跟。兩家合起來，拿 KQs 撞到 AA 或 KK 的機會反而略低。',
      '估算時把 HJ 開池的牌和 BTN 平跟的牌逐組配對，扣掉你的牌與兩家互相衝突的搭配。前面棄掉哪些牌、大盲手上是什麼，都先當作未知。'
    ],'看到 HJ 開、BTN 跟，至少一家拿 AA 或 KK 的機會',
    ()=>depths([button,nextButton],(id,d)=>[['KQs','KsQs'],['AJo','AsJd']].map(([h,cards])=>
      [d+' '+h,percent(eitherPlayerHas(id,cards,k=>k==='AA'||k==='KK'))])),
    '只問兩個已經入池的人。即使兩家都有這些牌，一次發牌也只算一次。'),
    step('到了 20bb，AJo 還需要推嗎？',[
      '還是經常推。現在多了加到 6bb 的選擇，AJo 約 8.8% 用這個尺寸，剩下全下。兩種再加注都比平跟多賺 1.044bb。光看前面有沒有 AA 或 KK，解釋不了整個決定。',
      '反過來看 KQs。全下從 18.5% 到 46.2%，看起來變很多，兩個深度的全下與平跟卻都只差 0.002bb 以內，還可能有收斂誤差。實戰中要先認出 AJo 值得再加，才去分 KQs 哪一次要推。'
    ],'小盲面對同樣的一開一跟，拿到這手時有多常全下？',
    ()=>['KQs','AJo'].flatMap(h=>depths([short,middle],(id,d)=>[[h+' '+d,rate(id,'RAI',h)]])),
    '20bb 的 KQs 沒有選 6bb，AJo 則把一部分全下改成加到 6bb。','jam'),
  ],
  transfer:'20bb 的 AJo，假如只看直接推的比例，少掉的 8.8% 可以拿去跟注嗎？',
  resolution:'跟注的 EV 是 1.143bb，加到 6bb 和全下都是 2.187bb。把這 8.8% 改成全下，在原解顯示的精度下幾乎沒有差別。每次把它改成平跟，卻要少賺約 1bb。',
  rule:'多一家平跟，先看哪些牌平跟少賺、全下卻多賺。要算一張 A 擋到的牌，記得先找出 BTN 有幾組 AA 真的會平跟。'
};

// On Kd7h2c, compare made hands only. Count weak kings once, excluding
// any deal where either entrant has at least the hero's pair and kicker.
function kingsOnFlop(cards){
  const aheadOrTied=h=>/^(AA|AK|KK|77|22|K7|K2|72|KQ)/.test(h)
    ||(cards[2]==='J'&&h.startsWith('KJ'));
  const any=match=>eitherPlayerHas(button,cards+'Kd7h2c',match);
  const weak=h=>h.startsWith('K')&&!aheadOrTied(h);
  const ahead=any(h=>weak(h)||aheadOrTied(h))-any(aheadOrTied);
  return [percent(any(weak)),percent(ahead)];
}

const kingJack={
  id:'squeeze-seventeen-king-jack',focus:'KJs',holding:'KsJs',
  title:'17bb，KQo 每次都跟，怎麼反而拿 KJs 推？',
  tags:tags('KJs','KQo','KQs','KTs','踢腳'),nodeIds:[short,button,hijack,middle,nextButton,jamBTN],
  focusByNode:{[button]:'KJo',[hijack]:'KQo'},
  intro:'你在小盲拿 K♠️J♠️，全桌各有 17bb。HJ 開到 2bb，CO 棄牌，BTN 跟注。你只要補 1.5bb，兩張黑桃也很適合一起看翻牌。這次你會拿它擠壓嗎？',
  question:'如果你願意拿 KJs 推，把 J♠️ 換成 Q♠️ 呢？再把 Q♠️ 換成 Q🔷 呢？',
  feedback:'原解拿 KJs 每次都推，KQs 只推 18.5%，KQo 則每次都跟。先把踢腳和花色分開換，才能看出是哪一個動作變得比較值得。',
  sections:[
    step('先排三手全下的順序',[
      '目前底池 6.5bb，大盲還沒行動。拿 K♠️J♠️ 直接推，剩下三家都得決定要不要打光。換成 K♠️Q♠️，多數時候卻選擇把大盲留在後面。',
      '只看頻率，這兩張黑桃似乎愈強就愈想跟。可是拿掉同花機會，K♠️Q🔷 的全下也消失了。同花和踢腳在這裡都有影響。'
    ],'小盲的三種 K 高牌，哪一手最常推？',
    ()=>byHand(['KQo','KQs','KJs'],h=>rate(short,'RAI',h)),
    '17bb，這三手都沒有棄牌。扣掉推的部分，剩下都是平跟。','jam'),
    step('KJs 平跟也能賺到 0.6bb',[
      '把 KJs 改成每次都跟，會少賺 0.026bb。把 KQo 改成每次都推，比原來的跟注少賺 0.221bb。兩手原本都只選一種打法，改錯的代價相差八倍多。',
      'KJs 的跟注和全下都比 KQo 賺得多。要比較的是同一手牌推和跟的差額。你若覺得 KQo 在這裡很適合跟進去，先找一手希望在 BTN 看到的牌。'
    ],'跟注或全下，小盲各比棄牌多賺多少？',
    ()=>options(short,['KQo','KJs'],callOrJam),
    'KQo 全下還比棄牌多 0.015bb。只用全下能不能賺來決定，會錯過更有利的平跟。',null,'bb'),
    step('BTN 的 KJo，比 KQo 多了幾組？',[
      'BTN 拿 KJo 有 67% 平跟，KQo 卻只有 24% 平跟。其餘 KQo 都已經在你前面推了。從十二種不同花的搭配算起，兩手各有 8.04 和 2.88 組平跟。',
      '你拿 K♠️Q🔷，對手的 KJo 少一張 K，剩九種，乘 67% 還有 6.03 組。對手的 KQo 同時少 K 和 Q。剩下的三張 K 能配三張 Q，九種裡還要扣掉兩種同花。七種乘 24%，剩 1.68 組。',
      '現在拿回 K♠️J♠️。KJo 的 K 和 J 都少了黑桃，剩下九種裡有三種同花。六種乘 67% 只剩 4.02 組。對手的 J 變少，能壓住你這張 J 的 Q 卻都還在。'
    ],'扣掉小盲的底牌，BTN 平跟的 KJo、KQo 各剩幾組？',
    ()=>['KQo','KJs'].flatMap(h=>['KJo','KQo'].map(v=>[h+' 對 '+v,mass(button,'C',v,h)])),
    '還沒扣掉 HJ 的牌。換成 KJs，BTN 的 KQo 只少一張 K，有九種合法搭配。','call',' 組'),
    step('同樣中 K，哪一家要擔心被壓制？',[
      '先從翻前一路發到河牌。你拿 KQo 對 BTN 的 KJo，單挑攤牌平均分到約 74%。換成 KJs 對 KJo，兩人的點數完全一樣。多了同花機會，KJs 也只分到約 52%。',
      '再看 BTN 比較少拿到的 KQo。你也拿 KQo，兩人權益各半。你拿 KJs，只剩約 30%。你若推，大盲和 HJ 都棄牌，BTN 的 KJo、KQo 都會棄。拿 KJs 能讓原本領先你的 KQo 棄牌，拿 KQo 也會趕走你本來很想遇到的 KJo。'
    ],'只看小盲和 BTN 這兩手牌，發到河牌的攤牌權益',
    ()=>['KQo','KJs'].flatMap(h=>['KJo','KQo'].map(v=>[h+' 對 '+v,against(h,v)])),
    '平分底池各算一半。這裡先把 HJ 和大盲拿開，量出兩手單挑的差距。'),
    step('翻出 K🔷7❤️2☘️，還有 HJ 要算',[
      '做個翻前範圍練習。保留 HJ 開到 2bb 和 BTN 跟注的牌，只把你的底牌與這三張公共牌拿走，再替前兩家配出不互撞的底牌。不猜大盲的動作，也不替任何人安排翻後下注。',
      '你拿 K♠️Q🔷，約 21% 的搭配裡至少有一家拿踢腳較小的頂對。但 BTN 有 KJo，HJ 也可能拿 AK，甚至同樣拿 KQ。要找你同時領先兩家的情況，還得扣掉另一家贏你或和你平手的搭配。',
      '扣完約 18.75%。換成 K♠️J♠️，對手拿 KJ 已經和你平手，KQ 則贏你。遇到至少一手較小的頂對、自己又單獨領先，約剩 9.22%。'
    ],'固定這張 K72，前兩家有較弱頂對，你就領先了嗎？',
    ()=>[['KQo','KsQd'],['KJs','KsJs']].flatMap(([h,cards])=>{
      const [any,lead]=kingsOnFlop(cards);
      return [[h+' 有較弱 K',any],[h+' 且你領先',lead]];
    }),
    '每手的兩列都用這手牌下所有合法的加權搭配作分母。只比較翻牌當下的牌力，沒有假定拿較弱的 K 就會跟注。'),
    step('把同一手 KQ 換成同花',[
      '把 K♠️Q🔷 改成 K♠️Q♠️，遇到同一張 K🔷7❤️2☘️，你仍然贏 KJ，輸 AK。翻牌一張黑桃都沒有，轉牌和河牌就算連來兩張黑桃也不夠成花。現在把這三張公共牌收回去，回到翻前的決定。',
      '17bb，換同花後，跟注的 EV 多了 0.631bb，全下卻多了 0.850bb。跟注和全下原本差 0.221bb，幾乎被這個差額補完。到了 20bb，全下也比平跟改善得更多。',
      '這個差額包含花色改變後的阻擋與對手反應。不能把它全部當作做成同花能多贏的籌碼。'
    ],'KQs 和 KQo 採取同一個動作，同花多賺多少？',
    ()=>depths([short,middle],(id,d)=>callOrJam.map(([c,label])=>
      [d+' '+label,round(gap(id,'KQs',c,'F')-gap(id,'KQo',c,'F'))])),
    '20bb 多了加到 6bb，這兩手都沒用到。圖裡只比同樣平跟，或同樣直接推。',null,'bb'),
    step('踢腳再小一級，KTs 也每次推嗎？',[
      '17bb 的 KTs 約 57% 推。全下的 EV 是 0.248bb，平跟 0.253bb，差距小到可能有收斂誤差。把 KJs 的全下頻率套到 KTs，就猜不到它還會留下一批牌跟注。',
      '到了 20bb，KTs 有約 28% 加到 6bb，剩下全下，兩者都是 0.291bb。你可以先看加注比平跟好多少，再決定值不值得花時間細分加注尺寸。'
    ],'不同踢腳的同花 K，全下比平跟多賺多少？',
    ()=>depths([short,middle],(id,d)=>['KQs','KJs','KTs'].map(h=>[d+' '+h,edge(id,h)])),
    '負值表示平跟較好。這六格的差距全都不到 0.04bb。',null,'bb'),
  ],
  transfer:'20bb，拿 K♠️Q🔷。剛才三種同花 K 的全下和平跟很接近，這一次也能任選嗎？',
  resolution:'KQo 平跟多賺 0.248bb，推反而比棄牌少 0.027bb。兩者差 0.275bb。連加到 6bb 也只多賺 0.023bb，仍以跟進去最好。',
  rule:'換踢腳時，先數平跟進來、又可能和你一起中頂對的牌。換花色時，跟注和全下的 EV 要各算一次。'
};


// Card removal and larger pocket pairs are both relative to the SB.
const pairs=['44','55','66'];
const fours={
  id:'squeeze-seventeen-fours',focus:'44',holding:'4s4h',
  title:'BTN 跟進來，17bb 的 44 改跟，55 卻每次都推？',
  tags:tags('30bb','22','44','55','66','口袋對'),
  nodeIds:[short,alone,hijack,button,middle,deep,nextButton,nodes[deep].parent,jamHJ,jamBTN],
  focusByNode:{[hijack]:'55',[button]:'55',[middle]:'55',[deep]:'55',[nextButton]:'55',[nodes[deep].parent]:'55',[jamHJ]:'55'},
  intro:'8 人桌，都是 17bb。HJ 開到 2bb，CO 棄牌，BTN 跟注。你在小盲拿 4♠️4❤️。現在推，原解比棄牌多賺 0.219bb。你會把剩下的 16.5bb 一次推進去嗎？',
  question:'換成 5♠️5❤️ 你就每次都推。這一級差在比較容易遇到更小的對子，還是比較不容易遇到更大的對子？',
  feedback:'兩件事都發生了。先看 22 就知道，光是加進一個平跟的人，就能讓本來值得推的小對子更想跟進去。',
  sections:[
    step('先拿 22，讓 BTN 選一次棄牌、一次平跟',[
      'BTN 棄牌時，小盲跟注要再放 1.5bb，底池從 4.5bb 變成 6bb。BTN 跟了，你一樣放 1.5bb，底池卻能到 8bb。兩次都還有大盲可以跟注或再加注。',
      '原本拿 22 推比跟多賺 0.073bb。多一家平跟以後，光是你跟注的 EV 就從 0.159bb 升到 0.485bb，推卻從賺 0.232bb 變成虧 0.19bb。',
      '推同樣要再放 16.5bb。原本只要大盲和 HJ 都棄牌就能贏，現在還得讓 BTN 一起棄牌。雖然他願意放棄時你又多贏了 2bb，他拿來跟進的牌裡卻有六組 AA。'
    ],'小盲拿 22，跟注和全下比棄牌多賺多少？',
    ()=>[[alone,'BTN 棄牌'],[short,'BTN 跟注']].flatMap(([id,title])=>callOrJam.map(([code,label])=>
      [title+' '+label,gap(id,'22',code,'F')])),
    '小盲平跟後，還可能碰到大盲加注。原解的跟注 EV 已把後續決定算進去。',null,'bb'),
    step('沿著 22 往上找，第一手全下能賺的是誰？',[
      '回到 BTN 已經跟注的這一手。22 和 33 推都虧，到了 44，推開始比棄牌好。先別停在這裡。你還能平跟，這次跟注比棄牌多賺 0.542bb。',
      '所以拿 44 推，跟自己能選的最好打法比，反而少賺 0.323bb。換成 55 推比平跟多 0.049bb。再換到 66，優勢已經是 0.471bb。',
      '三手的跟注都在變好，從 44 到 55 增加了 0.232bb。全下增加得更快，同一步多了 0.604bb。對手的哪一手牌，會讓你從落後變成有機會平分，再變成領先？'
    ],'17bb，前面兩家都已入池，小盲全下比跟注多賺多少？',
    ()=>byHand(['22','33',...pairs],h=>edge(short,h)),
    '22 到 44 都平跟，從 55 開始推。只檢查全下能不能賺，分界會找早一手。',null,'bb'),
    step('六組 55，前兩家分別有幾組會這樣打？',[
      'HJ 拿 55，約 55% 會直接推。看到他開到 2bb，六組只留 45%，一共 2.7 組。BTN 遇到 2bb 時，55 有 52.5% 平跟，留下 3.15 組。',
      '你拿 44，兩邊的 55 一組都沒擋到。改拿 5♠️5❤️，對手只剩 5🔷5☘️ 這一種，各乘上剛才的比例，分別剩 0.45 和 0.525 組。',
      '還有一個限制。這唯一的 5🔷5☘️ 不可能同時發給兩家。兩家拿它的打法也不同。你推、大盲棄牌，HJ 的 55 會棄牌。若 HJ 棄牌才輪到 BTN，BTN 的 55 就會跟。'
    ],'只扣小盲的兩張牌，HJ 開池與 BTN 跟注的 55 各剩幾組？',
    ()=>[[hijack,'R2','HJ'],[button,'C','BTN']].flatMap(([id,code,pos])=>['44','55'].map(h=>
      [pos+' 對 '+h,mass(id,code,'55',h)])),
    '這時 HJ 和 BTN 分開數。各自會用 55 走到這裡的頻率，與兩家至少有一人拿 55 的機率不同。',['raise','raise','call','call'],' 組'),
    step('拿 44，至少一家有更大對子的機會超過三成',[
      '兩家的牌先按開池和平跟的頻率加權。扣掉你拿的兩張 4，再把 HJ 和 BTN 互相撞牌的搭配也扣掉。在剩下的搭配裡，HJ 拿 55 以上約 20.32%，BTN 約 18.40%。',
      '兩家都比你大的約 3.83%。剛才各自算了一次，得減掉一次。兩家至少一家有更大的口袋對，約 34.89%。',
      '你改拿 55，只有 66 以上才比你大。這個比例就少了將近 5%。大盲手上還可能有更大的對子，已棄牌的人也可能拿走一些牌。這裡只利用前兩家入池的資訊。'
    ],'在 HJ 和 BTN 當中，至少一家拿更大的口袋對的機會',
    ()=>byHand(pairs,h=>percent(eitherPlayerHas(button,h[0]+'s'+h[0]+'h',
      k=>k.length===2&&ranks.indexOf(k[0])<ranks.indexOf(h[0])))),
    '分母是小盲拿著這一對、前兩家照原本方式入池的合法搭配。全下以後願意跟的牌還要另外算。'),
    step('對手剛好拿 55，差一級能多拿多少底池？',[
      '先只跟 BTN 單挑發完。你拿 44 對他的 55，約分到 18.47%。兩人都拿 55，權益各半。拿 66，換你有八成以上。',
      '換成 BTN 拿 KJo。你拿 44 對他約有 52% 權益，拿 66 約有 53%。對手兩張都比你的對子大，從 44 升到 66 的幫助小得多。',
      '換成 BTN 的全部平跟，權益每一級大約只差 3%。再試一次，你推，大盲和 HJ 都棄牌，BTN 拿 55 跟，拿 KJo 棄牌。只跟 BTN 最後願意跟注全下的牌比，44、55、66 的權益約是 35%、41%、48%，差距又拉開了。'
    ],'小盲對 BTN 一家，先只發給他 55，再放回平跟的全部手牌',
    ()=>[...pairs.map(h=>[h+' 對 55',against(h,'55')]),
      ...pairs.map(h=>[h+' 對全部平跟',equity(button,h,'C')])],
    '單挑攤牌權益用花色配對抽樣估算，不包含 HJ、大盲或後續下注。'),
    step('到了 30bb，55 又回到平跟',[
      '20bb，前面還是開 2bb、跟 2bb。小盲能加到 6bb，55 有約 7.4% 這樣打，其餘直接推。兩個加注的 EV 只差 0.001bb，平跟才是少賺約 0.18bb 的那個動作。',
      '30bb，HJ 改開到 2.1bb，BTN 也跟 2.1bb。小盲加到 8bb 跟平跟同樣只差 0.001bb，推卻比平跟少 0.189bb。兩次小差距都可能有收斂誤差，該先排除的動作卻對調了。',
      'BTN 拿來平跟的牌也增加了。20bb 約 109 組，30bb 約 260 組。你拿 55 對這兩段牌的單挑權益都是約 51%。光看這一個數字，看不出推和跟的優先順序已經改了。'
    ],'小盲拿 55，三個動作比棄牌多賺多少？',
    ()=>sizeEVs('55'),
    '換深度時，開池和非全下加注的尺寸也換了。每一桌先從最賺的動作往下比。',null,'bb'),
  ],
  transfer:'30bb 的 55 可以不推了。假如換成 66，看到 BTN 平跟時的權益更好，值得推回去嗎？',
  resolution:'小盲拿 66 平跟賺 0.879bb，加到 8bb 賺 0.878bb，推只有 0.702bb。它比 55 更適合全下，卻仍然比自己平跟少賺 0.177bb。',
  rule:'遇到小對子，先找全下比棄牌好的第一手，再跟平跟和其他加注比。17bb 的這桌，全下能獲利的門檻和全下最賺的門檻，剛好差了一級。'
};


// The BB folds. Start with the posted small blind already in the pot.
// Each flat caller of the squeeze has also invested the original open.
function calledPot(id,callers){
  const n=nodes[id],price=Number(n.line[0].split('-')[3].slice(1));
  const raise=Number(n.actions.find(a=>a.code.startsWith('R')&&!a.jam).code.slice(1));
  return round(n.pot+raise-.5+callers*(raise-price));
}

function acesFromButton(){
  const opened=afterAction(nodes[nextButton].parent,'R2');
  return [['ATo','AdTc'],['KJo','KsJd'],['AA','AsAh']].flatMap(([h,cards])=>{
    const fraction=combinations(middle,'R6',['AA'],h)/combinations(middle,'R6',undefined,h);
    return [[h+' 只扣自己',percent(fraction)],[h+' 再算 HJ',opened(cards,middle,'R6',['AA'])]];
  });
}

const aces={
  id:'squeeze-seventeen-aces',focus:'AA',holding:'AsAh',
  title:'20bb，小盲只加到 6bb，裡面有三成是 AA？',
  tags:tags('30bb','AA','KK','AJo','ATo','A9o'),
  nodeIds:[middle,short,deep,nextButton,nodes[nextButton].parent,button,nodes[deep].parent],
  focusByNode:{[nextButton]:'ATo',[button]:'ATo',[nodes[deep].parent]:'ATo'},
  intro:'8 人桌，HJ 開到 2bb，CO 棄牌，BTN 平跟。你在小盲拿 A♠️A❤️，每人 17bb 時直接推，每人 20bb 時卻只加到 6bb。差了 3bb，為什麼 AA 就想讓對手跟注看翻牌？',
  question:'換你坐在 BTN。你預期小盲有 AA 時會加到 6bb，也預期他有 KK 時會這樣打嗎？',
  feedback:'小盲的六組 AA 都在這個尺寸，KK 卻一組都沒有。還沒扣掉你的兩張牌，光 AA 就占小盲這次再加注的三成多。',
  sections:[
    step('先看你拿 AA 的時候，這一手還有哪些選擇',[
      '17bb 的小盲可以棄牌、平跟或直接推，沒有非全下加注的選擇。這桌多了 3bb，原解也開放加到 6bb。現在能比較 AA 用兩種尺寸加注各賺多少。',
      '同樣遇到 HJ 開、BTN 跟，20bb 小盲整體只有 1.4% 加到 6bb。你拿 AA 每次用它，拿 KK 每次直接推。再看 AJo、ATo、A9o，每一手都有一部分願意加到 6bb。'
    ],'20bb，你已經拿到這手牌，會有幾成加到 6bb？',
    ()=>byHand(['AA','KK','AJo','ATo','A9o'],h=>rate(middle,'R6',h)),
    'AA 的 100% 回答拿到 AA 怎麼打。看到小盲加到 6bb，還得把其他會這樣打的牌加進來。','raise'),
    step('坐到 BTN，先把自己的牌蓋著',[
      '從小盲的全部手牌算，六組 AA 都加到 6bb。AJo 有十二組，乘 8.8%，約 1.06 組。ATo 也有十二組，乘 13.2%，約 1.58 組。兩種加起來還不到 AA 的一半。',
      '所有手牌走到 6bb 的部分合計約 18.62 組。六除以 18.62，約 32.22%。這時候只拿小盲自己的手牌和加注率來算，沒有利用前面兩家的底牌。',
      '如果你只記得拿到 AJo 會有 8.8% 加到 6bb，容易把這個 8.8% 當成看到這一注時遇到 AJo 的機率。此時要算的是 1.056 除以 18.62，約 5.7%。'
    ],'小盲加到 6bb，一共有幾組，這四手各占幾組？',
    ()=>[...byHand(['AA','AJo','ATo','A9o'],h=>mass(middle,'R6',h)),['全部手牌',mass(middle,'R6')]],
    '最後一列已包含前四列。A9o 用實際到達的約 11.98 組乘上 9.82%，剩約 1.18 組。','raise',' 組'),
    step('你在 BTN，手裡已經有一張 A',[
      '你拿 A🔷T☘️ 平跟，看到小盲加到 6bb。他的 AA 剩三組，AJo 也從十二種減到九種。整段加注範圍只剩約 13.30 組，所以 AA 占 22.56%。不能只把剛才的 32% 除以二。',
      '還有一個人開過池。HJ 拿 AK、AQ 都會開到 2bb。如果小盲手上剛好是 AA，那 HJ 能拿到的 AK 和 AQ 又變少了。把前面開池的牌和這一注逐組配對，扣掉互相衝突的搭配，AA 降到約 20.88%。',
      '假如你在 BTN 自己拿 AA 平跟呢？四張 A 還有兩張能發給小盲。先扣你的牌，再算入 HJ 開池，仍有約 8.61% 的機會遇上另一手 AA。'
    ],'坐在 BTN 看小盲加到 6bb，AA 占多少？',acesFromButton,
    '三手在這桌都會平跟。每手各算兩次，只用 HJ、BTN、小盲的資訊，忽略已棄牌的牌張，大盲還沒行動。'),
    step('如果可以先留 14bb，翻牌還有多少空間？',[
      '回到小盲。底池原有 6.5bb，你加到 6bb 只多放 5.5bb。假如大盲棄牌，HJ 和 BTN 都各放過 2bb，每人只需再補 4bb。只有一家跟，底池 16bb。兩家都跟，底池 20bb。',
      '兩種情況你都剩 14bb。只有一家跟，翻牌推就是八成多底池。兩家都跟，再推只需七成底池。加到 6bb 仍然讓你有機會分兩次打光。',
      '換成 30bb，HJ 開到 2.1bb，BTN 跟，小盲加到 8bb。假設一樣是大盲棄牌，只有一家跟時，22bb 後手已經超過底池。'
    ],'大盲棄牌，前面一家或兩家跟小盲的非全下加注，翻牌底池多大？',
    ()=>depths([middle,deep],(id,d)=>[[d+' 一家跟',calledPot(id,1)],[d+' 兩家跟',calledPot(id,2)]]),
    '這是按各家投入算的假設底池。計算沒有用到任何一家跟注的機率。',null,'bb'),
    step('換成 KK，直接推的理由有多強？',[
      '20bb 拿 AA，加到 6bb 多賺 12.272bb，直接推多賺 11.991bb。推少了 0.281bb。拿 KK，加到 6bb 多賺 8.198bb，推多賺 8.204bb，原來只隔了 0.006bb。',
      '所以你看到 AA、KK 各自只選一個尺寸，如果只記一手，要優先記 AA。KK 和 AKs 的兩個尺寸都很接近，差額還可能有收斂誤差。',
      '30bb 的 AA 和 KK 都加到 8bb，這一次連 KK 直接推也少賺了約 0.24bb。開池、平跟的牌和再加注尺寸都和 20bb 不同。要知道哪些牌願意跟 8bb、卻會棄給全下，還得看對手面對這兩種尺寸的決定。'
    ],'直接推比加到 6bb 或 8bb 多賺多少？',
    ()=>depths([middle,deep],(id,d)=>['AA','KK','AKs'].map(h=>
      [d+' '+h,gap(id,h,'RAI',id===middle?'R6':'R8')])),
    '20bb 的 KK 雖然全推，但在這兩桌裡，最不想把加注改成全下的都是 AA。',null,'bb'),
    step('A9o 也會加到 6bb，剩下的牌去哪裡了？',[
      '20bb 的 AJo 和 ATo 都把剩下的牌拿去推。兩種加注幾乎一樣賺。A9o 的 9.82% 看起來和 AJo 的 8.8% 很接近，卻沒有一次直接推。',
      'A9o 加到 6bb 比棄牌少 0.002bb，平跟少 0.001bb，三個動作都在打平附近。全下少賺 0.299bb，才是真正要小心的地方。'
    ],'小盲有一張 A，20bb 的兩種加注各比棄牌多賺多少？',
    ()=>options(middle,['AJo','ATo','A9o'],[['R6','加到 6'],['RAI','全下']]),
    'A9o 另外約 64% 棄牌，26% 跟注。這兩種選擇在 AJo、ATo 身上都沒用到。',null,'bb'),
    step('下一桌坐到 30bb，ATo 還能一起推嗎？',[
      '先看平跟。20bb 的 ATo 跟注能賺 0.566bb，換到 30bb 只剩 0.243bb。再看非全下加注，從 0.94bb 掉到 0.243bb，已經和平跟一樣。',
      '直接推的變化更大。原本比棄牌多 0.941bb，換桌後反而少了 0.067bb。現在你用平跟或加到 8bb 都可以，改成直接推就會少賺 0.31bb。',
      '同一桌再把 T 換成 J。AJo 加到 8bb 和推的 EV 還是只差 0.001bb。實戰想省掉一個加注尺寸，先把這兩手分開處理。'
    ],'ATo 先跟注、加到 6bb 或 8bb、直接推，各比棄牌多賺多少？',
    ()=>sizeEVs('ATo'),
    '30bb 的 ATo 有 46.6% 平跟，53.4% 加到 8bb。只盯著再加注總頻率，會看不出它已經不直接推了。',null,'bb'),
  ],
  transfer:'30bb，小盲把 AA、KK 都拿去加到 8bb。有人說這次看到這個尺寸，碰到兩種大對子的機會一定比 20bb 高，對嗎？',
  resolution:'先用同一種分母。30bb 加到 8bb 共約 54.05 組，AA、KK 合計十二組，約占 22.2%。20bb 的 6bb 只有六組 AA，卻占約 32.2%。大對子多了一倍，其他牌增加得更快。',
  rule:'看到一個很少出現的加注尺寸，先算大對子占幾組。若想自己省略這個尺寸，再逐手看改成全下和平跟會少賺多少。'
};

const replies=[[jamBB,'大盲'],[jamHJ,'HJ'],[jamBTN,'BTN']];
const responseTags=(...hands)=>['翻前','Chip EV','17bb','擠壓','squeeze','HJ','BTN','SB','BB',...hands];
const callEV=(id,h)=>gap(id,h,'C','F');
const bigBlind={
  id:'squeeze-seventeen-big-blind',focus:'KQs',holding:'KsQs',
  title:'大盲拿 KQs，為什麼敢推 17bb，卻跟不了 17bb？',
  tags:responseTags('KQs','KQo','AJo','44','55','A9o'),
  nodeIds:[flatBB,jamBB,short,beforeBB,alone],
  intro:'你在大盲拿 K♠️Q♠️。每人 17bb，HJ 開到 2bb，CO 棄牌，BTN 跟注。小盲數了數籌碼，補了 1.5bb。底池現在有 8bb。',
  question:'再放 1bb 就能看翻牌，你要跟嗎？如果小盲剛才推了全部的籌碼，輪到你又該怎麼做？',
  feedback:'小盲只跟，你直接推。小盲先推，你棄牌。這兩次打光都要再放 16bb，而且你都可能要和另外三家攤牌。',
  sections:[
    step('先看這 1bb 能買到什麼',[
      '你跟，底池從 8bb 變成 9bb。四家都放了 2bb，各剩 15bb。翻牌小盲先行動，你排第二，後面還有 HJ 和 BTN。這一次你能確定看得到翻牌。',
      '原解大盲整體有 35.62% 跟注。拿 1 除以 9，約 11.11%。這是四家都不再下注，直接發到河牌才適用的打平權益。實際上後面三條街還能下注，大盲仍有一半的牌選擇棄牌。'
    ],'小盲也跟到 2bb，輪到大盲有哪幾種打法？',
    ()=>[['F','棄牌'],['C','跟注'],['RAI','全下']].map(([c,t])=>[t,rate(flatBB,c)]),
    '大盲跟注就結束翻前行動。若推到 17bb，改由 HJ、BTN 和小盲依序決定。',['fold','call','jam']),
    step('你能用 KQs 推，KQo 也可以嗎？',[
      '拿 K♠️Q♠️，平跟能賺 1.357bb，推還能再多賺 0.27bb。要是三家都棄牌，你不用翻出一張 K 或 Q 就能贏眼前的 8bb。',
      '把 Q♠️ 換成 Q🔷，跟注少賺 0.579bb，全下少賺 0.981bb。現在推還能賺，卻不如補 1bb 跟進去。再換 J♠️T♠️，同花回來了，仍然以跟注比較好。'
    ],'大盲面對一人開池、兩人跟注，跟與推各比棄牌多賺多少？',
    ()=>options(flatBB,['KQs','KQo','JTs'],callOrJam),
    '只看兩張同花牌，還分不出 KQs 要推、JTs 要跟。',null,'bb'),
    step('小盲先推，哪些 K 消失了？',[
      '小盲平跟的約 94.88 組裡，有十二組 KQo、5.94 組 KJo，還有 3.26 組 KQs。這些都還沒扣你的底牌。換成他先推，前兩手都沒了，KQs 剩 0.74 組，六組 AA 卻全部出現。',
      '扣掉你的 K♠️Q♠️，假設只和小盲攤牌，你的權益從約 56% 降到約 43%。換成 AJo，原本小盲平跟的 9.12 組 A9o 也全都不推。對上他願意推的牌，你仍有約 47% 權益。夠跟嗎？'
    ],'只和小盲發到河牌，他跟注或全下時，大盲各有多少權益？',
    ()=>['KQs','AJo'].flatMap(h=>callOrJam.map(([c,t])=>[h+' 對小盲'+t,equity(short,h,c)])),
    '這張圖拿掉 HJ 和 BTN，也忽略其他棄牌。小盲跟到 2bb 時，實戰還要打翻後或面對你的加注。'),
    step('只算小盲，會把 KQs 和 AJo 都跟錯',[
      '現在小盲全下，底池 23bb。你補 16bb，如果 HJ 和 BTN 都棄牌，最後 39bb，打平要 41.03%。照剛才的單挑算法，兩手都夠。',
      '如果 HJ 也跟，他多補 15bb，底池就有 54bb。再多 BTN 跟注，底池變 69bb。打平所需的權益愈來愈低，你卻得多贏一兩個人，單挑時的 43% 或 47% 已經用不上了。',
      '連你真的和小盲單挑，也多了兩家棄牌這個條件。他們會拿走哪些牌，可能讓你對上小盲不同的手牌。現在看大盲實際跟注的 EV。'
    ],'大盲補 16bb，照最後幾家攤牌分開算打平權益',
    ()=>['單挑','三家攤牌','四家攤牌'].map((t,i)=>[t,percent(16/(nodes[jamBB].pot+16+i*15))]),
    '這三個分母各自是假設中的最終底池。這裡沒有推算 HJ 或 BTN 在你跟注後會多常跟。'),
    step('如果 BTN 一開始就棄牌呢？',[
      '這次 HJ 開到 2bb，棄到小盲直接推。底池只剩 21bb，你一樣補 16bb，HJ 棄牌時要有 43.24% 權益。跟注的價格變差，KQs、AJo 和 66 卻都變得值得跟。',
      '回到 BTN 先放 2bb 那手。先不扣你的牌，小盲從約 213 組全下縮到 163 組。原本拿來推的十二組 KQo、約 8.52 組 A9o 都不再推，後面還有 BTN 等著決定。結果大盲拿 KQs 跟注少賺 0.567bb，AJo 少賺 0.208bb。',
      '66 也差了 0.071bb。這桌大盲要跟小盲全下，口袋對從 77 開始，另外還有 AJs、AQs、AKs、AQo 和 AKo。'
    ],'小盲推 17bb，BTN 原本有沒有跟到 2bb，大盲跟注全下各比棄牌多賺多少？',
    ()=>['KQs','AJo','66'].flatMap(h=>[[h+' BTN 棄牌',callEV(beforeBB,h)],[h+' BTN 跟注',callEV(jamBB,h)]]),
    '每列相對於大盲棄牌計算。兩桌都是小盲先推，還沒輪到 HJ 回應。',null,'bb'),
    step('換回小盲只跟，44 和 55 都值得主動推嗎？',[
      '拿 44 你約四分之一推，剩下跟。兩個動作的 EV 只差 0.007bb，可能有收斂誤差。拿 55，推比跟整整多了 0.853bb。',
      '再試 A9o。你推的頻率已經到 99%，可是改成跟注，只少賺 0.037bb。要修正自己的平跟習慣，這桌會先找錯過全下的 55。'
    ],'小盲跟到 2bb，大盲推比跟多賺多少？',
    ()=>byHand(['44','55','A9o'],h=>edge(flatBB,h)),
    '小盲跟時，你能讓三家棄牌。小盲推時，你跟注就一定得攤牌。',null,'bb'),
  ],
  transfer:'大盲拿 55，小盲跟你就推。小盲先推，你會跟嗎？',
  resolution:'跟注比棄牌少 0.932bb。再換到 HJ 拿 55，前面已經放了 2bb，只要補 15bb。這時還剩 BTN 在後面，跟注也還差一點。',
  rule:'同樣要放完剩下的籌碼，先分清你能不能讓對手棄牌。算跟注價格時，再數一遍後面還有幾家能跟進來。'
};

const fives={
  id:'squeeze-seventeen-fives',focus:'55',holding:'5s5h',
  title:'小盲推回來，同樣要補 15bb，HJ 的 55 棄，BTN 的 55 跟？',
  tags:responseTags('44','55','66','跟注全下'),
  nodeIds:[jamHJ,jamBTN,beforeHJ,short,alone,hijack,button],
  intro:'每人 17bb，你在 HJ 拿 5♠️5❤️ 開到 2bb。CO 棄牌，BTN 跟注，小盲全下，大盲棄牌。你數了一遍底池，連自己剛才放的 2bb，一共 23bb。',
  question:'你還有 15bb。假如再發一次同樣的牌，這次換你坐在 BTN，看到 HJ 也棄牌，這 15bb 要不要跟？',
  feedback:'HJ 跟注差 0.021bb，BTN 跟注多賺 0.78bb。要看見這 0.8bb 差在哪一步，先讓 BTN 在第一次輪到他時就棄牌。',
  sections:[
    step('拿同一對 5，坐在 HJ 看兩次全下',[
      'HJ 的六組 55，原解有 55% 直接全下，只有 45% 開到 2bb。現在挑開到 2bb 的約 2.7 組。第一次 BTN 棄牌，小盲推，大盲棄牌，你跟注比棄牌多賺 1.328bb。',
      '第二次 BTN 跟注，小盲一樣推，大盲一樣棄牌，你的跟注 EV 卻少了 1.349bb。底池多出 2bb，55 剛好從跟注變成棄牌。',
      '再到 BTN 坐一次。這次 HJ 也棄牌，你已經平跟過的 55 全都跟小盲的全下。'
    ],'拿 55 補到 17bb，跟注比棄牌多賺多少？',
    ()=>[['HJ，BTN 棄牌',beforeHJ],['HJ，BTN 跟注',jamHJ],['BTN，HJ 已棄牌',jamBTN]].map(([t,id])=>[t,callEV(id,'55')]),
    '前兩列是 HJ 看 BTN 最初有沒有跟到 2bb。最後一列要等大盲和 HJ 都棄給小盲，才輪到 BTN。',null,'bb'),
    step('都補 15bb，最終底池可以差 17bb',[
      '沒人跟你的開池，小盲推，大盲棄牌。你跟完是兩家各 17bb，外加大盲的 1bb 和前注 1bb，合計 36bb。你要拿到 15 除以 36，約 41.67%，才能打平。',
      '若 BTN 平跟過，但最後只剩你和小盲，還多了他放的 2bb。38bb 的底池只需要約 39.47%。你若坐在 BTN，最後留下來的是 HJ 那 2bb，你面對的也是這個價格。',
      '差別在於，輪到 HJ 時還不曉得 BTN 會不會跟。要是他也補 15bb，底池就有 53bb。此時要拿到三家攤牌的 28.30%，才夠你這一次投入。'
    ],'你跟了小盲全下，按 BTN 最後放進去多少來算底池',
    ()=>[['BTN 沒入池',nodes[beforeHJ].pot+15],['BTN 留下 2bb',nodes[jamHJ].pot+15],['BTN 跟到 17bb',nodes[jamHJ].pot+30]],
    '這三列都從 HJ 跟注來算。最後一列假設 BTN 也跟，不能拿 BTN 面對前面兩家棄牌的跟注率來代替。',null,'bb'),
    step('想拿 55 跟注全下，最希望小盲推哪幾手？',[
      '單挑對上 22、33、44，你的 55 各有約 82% 權益。BTN 沒跟進來時，小盲拿 22 和 33 每次都推，拿 44 約九成推，合起來有 17.49 組。',
      'BTN 跟了，這三種對子全部改成平跟。小盲推的口袋對從 55 開始，而你手上已經有兩張 5，留給小盲的 55 只有一組。從 66 到 AA 的 54 組全都比你大。',
      '還有個容易漏掉的變化。沒人跟注時，小盲會拿一部分 AA 平跟。多一家跟注，連 AA 也六組都推了。'
    ],'BTN 有沒有平跟，小盲推 17bb 的小對子與 AA 各有幾組？',
    ()=>[['22 到 44',['22','33','44']],['AA',['AA']]].flatMap(([t,hands])=>
      [[alone,'棄牌'],[short,'跟注']].map(([id,a])=>[t+'，BTN '+a,round(combinations(id,'RAI',hands,'55'))])),
    '只移除你的兩張 5。這兩組牌都沒有 5，所以移除前後組數一樣。','jam',' 組'),
    step('先假設 BTN 不再跟注，55 夠嗎？',[
      '把小盲所有全下的牌逐手放回來。你拿 55，扣掉 5♠️5❤️ 後，對上前後兩段全下，單挑權益從 47.14% 降到 41.46%。降了將近 6%，價格只改善約 2%。',
      '假如小盲只推後一段牌，你能單挑的話，夠不夠跟？粗算 38 乘 41.46% 再減 15，約能賺 0.75bb。這和坐在 BTN 最後跟注的 0.78bb 很接近。',
      '這個估算沒利用其他人棄牌的資訊，也沒讓 BTN 跟進來。坐在 HJ 直接照用，會把原解只差一點就能跟的 55 算成相當好賺的跟注。兩者的差額不能全算成 BTN 跟進來造成的損失。'
    ],'55 單獨對上小盲的全下範圍，平均能分到多少？',
    ()=>[['BTN 沒平跟',equity(alone,'55','RAI')],['BTN 已平跟',equity(short,'55','RAI')]],
    '用每組對戰抽樣 25 萬次的單挑權益，依小盲推的組數加權。實際坐在 HJ 還要看後面的人。'),
    step('BTN 拿 55，有多少組留到最後？',[
      '換你坐在 BTN。面對 HJ 開到 2bb，你拿 55 有 47.5% 直接推，52.5% 跟注。六乘 52.5%，約有 3.15 組跟到 2bb。',
      '大盲和 HJ 都棄給小盲，輪到你，原解在這一步列出 3.156 組 55。前後顯示精度略有差別。這些是已經跟到 2bb 的手牌，不能再乘一次 52.5%。',
      '對照 44 和 66。這兩手第一次分別只跟 29%、24%，大部分都先推了。現在留下的部分，跟 55 一樣，每一組都跟小盲的全下。'
    ],'大盲和 HJ 棄牌，BTN 的三種小對子各有幾組跟注全下？',
    ()=>byHand(pairs,h=>mass(jamBTN,'C',h)),
    '這是 BTN 各手自己的加權組數。沒有假設小盲手裡是哪兩張牌。','call',' 組'),
    step('同樣是跟，哪一手最怕小盲少推幾手？',[
      '44 跟注只多賺 0.148bb，66 卻多賺 1.875bb。再看一次小盲願意推的最小對子。你拿 44，對六組 55 只有約 18% 權益。你拿 66，這六組現在給你約 81%。',
      '假設你判斷對手拿一些高張會改跟，推的牌裡大對子占比變高，最值得重算的是 44。每少 1% 的單挑權益，在 38bb 的底池就少分 0.38bb，已經超過這手跟注本來能賺的額度。'
    ],'BTN 最後跟注，三種小對子各比棄牌多賺多少？',
    ()=>byHand(pairs,h=>callEV(jamBTN,h)),
    '這裡是原解 EV。對手是否真的改跟、改了幾手，要有其他證據才能替他調整。',null,'bb'),
  ],
  transfer:'如果換你在 HJ 拿 66，小盲推、大盲棄牌，還有 BTN 在後面，你也會棄牌嗎？',
  resolution:'這桌 66 跟注多賺 0.915bb，已經值得跟。換成 55 只差 0.021bb，實戰最該再確認的是哪些人還沒行動，以及小盲平常會不會拿 44 以下直接推。',
  rule:'同樣補 15bb，先確認跟完會不會立刻攤牌。拿小對子再找對方最小的全下對子，檢查自己還贏得到幾組。'
};

const aceTen={
  id:'squeeze-seventeen-ace-ten',focus:'ATo',holding:'AsTd',
  title:'BTN 平跟的 ATo，看到小盲全下，怎麼比 KQo 更願意跟？',
  tags:responseTags('ATo','A9s','A8s','KQo','KJs','KTs'),
  nodeIds:[jamBTN,button,short,jamHJ,jamBB],
  intro:'你坐在 BTN，拿 A♠️T🔷 跟了 HJ 的 2bb。小盲推到 17bb，大盲和 HJ 都棄牌。這時拿 ATo，最擔心的是小盲拿 AJ、AQ 或 AK 之類會壓制你的牌。',
  question:'小盲所有的 AJo 都會全下。即使如此，你還要跟完剩下的 15bb 嗎？',
  feedback:'要。拿 ATo 或 A9s，每次都跟。換成 KQo，在這裡卻要棄牌。把小盲會推的 A 和 T 各列幾手，就能看見這張 T 還幫你贏到哪些牌。',
  sections:[
    step('同樣拿 ATo 面對全下，BB、HJ 和 BTN 的跟注 EV 差多少？',[
      '先假設你在大盲。小盲推，你補 16bb，HJ 和 BTN 還能跟，原解比棄牌少 1.785bb。你坐 HJ，大盲先棄牌，你補 15bb，後面還有 BTN，跟注只比棄牌多 0.054bb。',
      '現在你坐在 BTN，前兩家都棄給小盲。單挑的底池已經確定，補 15bb 爭 38bb，打平約需 39.47% 權益。ATo 每次都跟，原解比棄牌多賺 0.762bb。',
      '三個位置的跟注 EV 有差，也跟前面已知的棄牌有關。不能只算哪一家少補 1bb，或哪一家跟注就能結束行動。'
    ],'輪到大盲、HJ、BTN 各自面對小盲全下，ATo 跟注的 EV',
    ()=>replies.map(([id,t])=>[t,callEV(id,'ATo')]),
    '每列都假設小盲推之後，排在你前面的人已經棄牌。三列各用自己的棄牌當基準。',null,'bb'),
    step('小盲手上也有 A，你能贏他哪些踢腳？',[
      '你握著 A♠️。小盲的 AJo、AQo、AKo 各從十二種減到九種，合計仍有 27 組。單挑發完，你對每一手只分到約 26% 到 27%。',
      '可是小盲的 A9s、A7s、A6s、A5s 也每次都推。扣掉黑桃，每手三組，這十二組你都占六成多。碰到他的 ATo 呢？三張 A 配三張 T，扣掉兩種同花，有七種不同花搭配，兩邊權益各半。',
      '再看你那一張 T。遇到 KTs，兩人都中 T 時你有 A 踢腳。小盲本來有 2.28 組 KTs 全下，扣掉 T🔷 還有 1.71 組。你也很樂意遇到他的 JTs 和 T9s。'
    ],'只挑四手小盲會推的牌，BTN 的 ATo 對它有多少權益？',
    ()=>byHand(['AJo','ATo','A9s','KTs'],h=>percent(versus(short,'ATo','RAI').kept.find(a=>a.name===h).eq)),
    '圖裡是對上指定手牌的單挑權益。要算對整段全下的權益，還得按每手剩下幾組加權。'),
    step('把對子和其他高張放回來',[
      '你拿 ATo，小盲約有 130.23 組會推。把每一手對戰平均能分到的底池乘上組數，加總後除以 130.23。粗估權益 41.5%，換成籌碼大約是 38 乘 41.5% 減 15，賺 0.77bb。',
      '把你的 T🔷 改成 9♠️。多了同花機會，但小盲的 ATo 突然從兩邊各半變成你只有約 32%，而且你不再擋住他的 T，從七組變成九組。對整段全下，你的 A9s 仍然超過 39.47%。',
      '把 9♠️ 再降到 8♠️。這次小盲的 A9s 從平手變成壓住你，A8s 的粗估權益剛好落在門檻附近。'
    ],'對小盲的全下，BTN 幾手 A 高牌的單挑權益估算',
    ()=>byHand(['ATo','A9s','A8s','A7s'],h=>equity(short,h,'RAI')),
    '逐手扣掉 BTN 的兩張牌。暫時忽略其他人拿哪些牌棄掉，平分底池算一半。'),
    step('差 0.25%，就一定要棄嗎？',[
      '單挑粗算 A8s 的 39.22%，比 39.47% 少約 0.25%，折合約 0.1bb。原解的跟注卻只比棄牌少 0.009bb，還有 17.5% 跟注。',
      '兩種算法用的資訊不同，單挑表也有抽樣誤差。遇到這種小差距，原解本身還可能有收斂誤差。你可以先把 A8s 放在邊界，再把兩旁的牌找出來。',
      '往上 A9s，跟注多賺 0.528bb。往下 A7s，跟注少賺 0.433bb。這個差距比較值得花時間記。'
    ],'回到原解，BTN 跟注全下比棄牌多賺多少？',
    ()=>byHand(['ATo','A9s','A8s','A7s'],h=>callEV(jamBTN,h)),
    '拿上一張圖的單挑估算找出邊界，再用這張圖的原解 EV 檢查錯一次的代價。',null,'bb'),
    step('KJs 每次都跟，怎麼還比 KTs 少？',[
      '換一手。你看到小盲推，已經跟到 2bb 的 KJs 每次都跟，KTs 約跟 46.5%。如果你坐在小盲，最後比較常看到哪一手？',
      '先不扣小盲的牌。BTN 最初拿 KJs 約 93.5% 直接推，很少留到現在。最後約 0.264 組 KJs 可以跟。KTs 最初約 98.5% 平跟。即使最後只有不到一半跟注全下，還有約 1.832 組。',
      'KQo 最初有 24% 跟注，留了 2.88 組。小盲一推，大盲和 HJ 都棄牌，這 2.88 組一組都不跟。'
    ],'BTN 已經平跟的組數，和最後跟小盲全下的組數',
    ()=>['KQo','KJs','KTs'].flatMap(h=>[[h+' 已平跟',nodes[jamBTN].hands[h].reach],[h+' 跟注全下',mass(jamBTN,'C',h)]]),
    '兩列都用最後一次決定列出的到達組數。KJs、KTs 第一次平跟的顯示比例精度較低，反推時會有小差異。','call',' 組'),
    step('KQo 和 KTs，誰更接近打平？',[
      'KQo 對小盲全下的粗估權益約 39.43%，只看價格幾乎打平。KTs 粗估約 39.74%，也離門檻很近。回頭看原解，兩手跟注卻差了 0.114bb。',
      'KTs 跟與棄只差 0.005bb，和 A8s 同樣要留意收斂誤差。KQo 跟卻差了 0.119bb。這次把同花的 T 換為同花的 J，跟注能賺 0.567bb，才真的離開邊界。'
    ],'BTN 剩 15bb，三手 K 高牌跟注全下的 EV',
    ()=>byHand(['KQo','KJs','KTs'],h=>callEV(jamBTN,h)),
    '用每手的跟注和棄牌相比。跟注出現幾次，還要看這手以前有沒有直接推。',null,'bb'),
  ],
  transfer:'在 BTN 收到 ATo 時，要不要先平跟，等小盲全下再跟？',
  resolution:'還沒看到小盲行動，ATo 跟與推都比棄牌多賺 0.494bb。原解約 44.5% 跟，55.5% 推。後面碰到小盲推、前兩家都棄牌時能再賺 0.762bb，不能把這個數字加回最初跟注的 EV。',
  rule:'最後一個跟注的人能直接算價格。要找最常出現的跟注手牌，再往前追一次，看多少組已經搶先推了。'
};

// Enumerate exact HJ/BTN cards. BB has a uniform starting range, so its
// calling mass on the remaining deck can be updated by inclusion-exclusion.
// Only the first caller is observed; no strategy after that call is inferred.
function firstReply(hero){
  const cards=deck.filter(c=>!hero.includes(c));
  const [[bb,b],[hj,h],[btn,t]]=replies.map(([id])=>{
    const n=nodes[id];
    return [n.hands,n.actions.findIndex(a=>a.code==='C')];
  });
  const perCard=new Float64Array(cards.length);
  const calls=cards.map(()=>new Float64Array(cards.length));
  const opens=[],flats=[];
  let whole=0;
  for(let i=1;i<cards.length;i++)for(let j=0;j<i;j++){
    const k=handClass(cards[i]+cards[j]);
    const w=handFrequency(k,bb[k])[b];
    whole+=w;
    perCard[i]+=w;
    perCard[j]+=w;
    calls[i][j]=calls[j][i]=w;
    if(hj[k])opens.push({i,j,reach:hj[k].reach/classSize(k),call:handFrequency(k,hj[k])[h]});
    if(btn[k])flats.push({i,j,reach:btn[k].reach/classSize(k),call:handFrequency(k,btn[k])[t]});
  }
  const choices=(cards.length-4)*(cards.length-5)/2;
  const outcomes=[0,0,0,0];
  let total=0;
  for(const open of opens)for(const flat of flats){
    const {i,j}=open,{i:x,j:y}=flat;
    if(i===x||i===y||j===x||j===y)continue;
    // Each of the six BB hands containing two dead cards was removed twice.
    const left=whole-perCard[i]-perCard[j]-perCard[x]-perCard[y]
      +calls[i][j]+calls[i][x]+calls[i][y]+calls[j][x]+calls[j][y]+calls[x][y];
    const w=open.reach*flat.reach,afterBB=w*(choices-left),afterHJ=afterBB*(1-open.call);
    total+=w*choices;
    outcomes[0]+=w*left;
    outcomes[1]+=afterBB*open.call;
    outcomes[2]+=afterHJ*flat.call;
    outcomes[3]+=afterHJ*(1-flat.call);
  }
  return outcomes.map(n=>percent(n/total));
}
function firstCallRows(cards){
  const weights=firstReply(cards);
  return ['大盲先跟','HJ 先跟','BTN 最後跟','三家都棄牌'].map((label,i)=>[label,weights[i]]);
}
const outcomesColors=['call','call','call','fold'];

const firstCall={
  id:'squeeze-seventeen-first-call',focus:'AJo',holding:'AsJd',
  title:'小盲拿 AJo 推，三家都棄牌的機會真有四成嗎？',
  tags:responseTags('AJo','KQs','44','55','66','阻擋'),
  nodeIds:[short,jamBB,jamHJ,jamBTN,hijack,button],
  focusByNode:{[jamBTN]:'ATo',[button]:'ATo'},
  intro:'回到小盲，你拿 A♠️J🔷，每人 17bb。HJ 開到 2bb，CO 棄牌，BTN 跟注。你打算推一次，贏眼前的 6.5bb。大盲得先棄牌，再輪到 HJ 和 BTN。',
  question:'你查到三家的棄牌率約是 94%、62%、63%。直接相乘，可以知道 AJo 有幾次能當場贏嗎？',
  feedback:'直接乘約 36.5%。把自己的 A 和 J 拿走，連同三家不能互相撞牌一起算，估計約 39.05%。拿 KQs 同樣推到 17bb，約 35.71%。',
  sections:[
    step('三次棄牌，分母一樣嗎？',[
      '先把你手上的牌蓋著。大盲還沒行動過，1,326 組裡有 84 組跟。大盲棄牌才輪到 HJ，他開到 2bb 的約 287 組裡，有約 109 組跟。',
      '再等 HJ 棄牌，輪到 BTN。約 69 組平跟裡，有約 26 組跟注全下。所以 HJ 和 BTN 看起來都有約 38% 會跟，手裡能拿來跟的牌卻很不同。',
      '連乘本身沒問題，前提是每一步都用這一手在前面的人棄牌後，下一家還會多常棄牌。各自用手上的牌去算，還沒扣到你這張 A 和其他人已經拿走的牌。'
    ],'三家依序面對小盲全下，原本有幾組，會跟幾組？',
    ()=>replies.flatMap(([id,t])=>{
      const hands=nodes[id].hands;
      return [[t+' 原有',round(Object.values(hands).reduce((sum,h)=>sum+h.reach,0))],
        [t+' 跟注',round(combinations(id,'C',Object.keys(hands)))]];
    }),
    '每人先看自己的兩列。後兩家原有的組數已經考慮開到 2bb 或平跟的比例。',null,' 組'),
    step('你手上有 A，最先想到的是 AA',[
      '假設大盲和 HJ 都棄牌，先單獨看 BTN 的跟注。你拿 K♠️Q♠️，BTN 可以有六組 AA。換你拿 A♠️J🔷，他只剩三組。',
      '你還擋到一些本來很想遇到的牌。BTN 的 ATo 從約 5.35 組剩 4.01 組，A9s 剩約 2.54 組。只要前面兩家棄牌，這兩手他都會跟。拿 AJo，你很希望看見比 J 小的踢腳。',
      '再看棄牌。拿 KQs 或 AJo，兩次都讓 BTN 的 KJo 剩約 6.03 組，兩次他都棄。其他會棄的手牌未必留下一樣多，分母也要重算。'
    ],'只扣掉小盲的兩張牌，BTN 會跟注全下的 AA、ATo 和 A9s',
    ()=>['AA','ATo','A9s'].flatMap(h=>['KQs','AJo'].map(k=>[h+' 對 '+k,mass(jamBTN,'C',h,k)])),
    '這裡先不扣 HJ 和大盲的牌。AJo 少遇到 AA，也少遇到你能壓制的 ATo 和 A9s。','call',' 組'),
    step('大盲先跟，後面再有人跟也只算一次',[
      '先拿 K♠️Q♠️。把 HJ 開到 2bb 的每一組，配上 BTN 平跟的每一組。兩家都能拿 AA，卻不能同時拿到 A♠️。把這些衝突去掉，每個搭配再乘兩家各自走到這裡的比例。',
      '發完小盲、HJ 和 BTN 的六張牌，大盲有 46 張挑兩張，一共 1,035 種拿法。逐組找出他願意跟的牌。大盲只要跟，這一次就記在第一列。哪怕後面還有兩家跟，也不用猜他們的牌會怎麼打。',
      '大盲棄牌，才看 HJ 會不會跟。最後輪到 BTN 的搭配裡，再分他跟和不跟。四列加起來是一次完整的發牌，三家都棄的約占 35.71%。'
    ],'小盲拿 KQs 推，估計誰第一個跟注？',
    ()=>firstCallRows('KsQs'),
    '每列都以看到 HJ 開、BTN 跟，自己拿 KQs 的全部合法搭配為分母。暫時忽略 UTG、UTG+1、LJ 和 CO 棄牌透露的資訊。',outcomesColors),
    step('拿回 A♠️J🔷，最後一家的數字怎麼讀？',[
      '用同樣的方法，三家都棄牌的估計升到 39.05%。大盲第一個跟的機會只少約 0.12%，較大的差距出現在後面兩家。',
      '有約 21.74% 是大盲和 HJ 都棄牌，最後 BTN 跟。你想知道輪到 BTN 時他多常跟，先把 21.74% 和三家都棄的 39.05% 加起來。這才是能輪到 BTN 第一個跟的機會。',
      '21.74 除以 60.79，約 35.8%。假如你在小盲推一百次，只看大盲和 HJ 都棄牌的那六十來次，約二十二次 BTN 跟，另三十九次直接收下底池。'
    ],'小盲拿 AJo 推，同一手牌只按第一個跟注的人歸類',
    ()=>firstCallRows('AsJd'),
    '依原解逐手頻率配出合法底牌的估計。就算大盲跟完後 HJ 也跟，仍只記在大盲那一列。',outcomesColors),
    step('多贏幾次 6.5bb，夠解釋全部差距嗎？',[
      'AJo 比 KQs 多約 3.34% 不用攤牌就贏。光算三家都棄的部分，6.5bb 乘 3.34%，對每次推的平均收益多貢獻約 0.22bb。原解兩手全下的 EV 卻差了 1.201bb。',
      '問另一個問題。如果單獨拿其中一家的跟注範圍，跟你發到河牌，哪一家的牌對 AJo 最有利？大盲要拿 77 以上或 AJs、AQ、AK 才跟，對上這批牌，AJo 甚至比 KQs 還吃虧。',
      '換到 BTN，AA 少了一半，還有約四組 ATo 和兩組多 A9s 會跟。AJo 比 KQs 多了約 10% 的單挑權益。這是三家裡差距最大的一組。'
    ],'把三家拆開，單獨對上該家會跟的手牌，小盲的攤牌權益估算',
    ()=>replies.flatMap(([id,t])=>['KQs','AJo'].map(h=>[t+' 對 '+h,equity(id,h,'C')])),
    '只扣小盲的底牌和指定對手的衝突。這些單挑權益沒計算其他人棄牌和多人攤牌，不能直接乘前兩圖還原 EV。'),
    step('再換三手對子，最常讓三家都棄牌的是誰？',[
      '你拿 44，沒擋住 BTN 跟注全下的 3.156 組 55。拿 55，他的 55 只剩一種花色搭配，按原本平跟的比例只剩約 0.526 組。拿 66，他的 55 又回來了。',
      '三家都棄牌的估計在 55 這手最高。可是從 55 換到 66，原解推的 EV 仍然從 0.823bb 升到 1.464bb。拿 66 對 BTN 願意跟的牌，單挑權益也從約 41% 升到 48%。',
      '你如果只想讓 BTN 少跟一點，會喜歡手上拿著兩張 5。你想被他的 55 跟注時自己也占優勢，手上就更想拿著兩張 6。'
    ],'小盲換一手對子直接推，估計有多少次三家都棄牌？',
    ()=>byHand(pairs,h=>firstReply(h[0]+'s'+h[0]+'h')[3]),
    '44 在原解選平跟。這一列是假設你改推、對手仍沿用原來的跟注策略。','fold'),
  ],
  transfer:'你推，前面兩家都棄，BTN 最後跟。可以說「拿 AJo 被跟注時有 49% 權益」嗎？',
  resolution:'這個 49% 只拿 BTN 願意跟的牌單獨估算，還沒利用前兩家的棄牌資訊。若只知道有人跟，可能是大盲、HJ，甚至不只一個人，這時更不能套用 49%。',
  rule:'先問這一手會不會有人跟，再問跟的人可能是誰。計算有人跟的機率，只要記第一個跟注的人，就不會把多人攤牌重複算進去。'
};

export const squeezeSeventeen=[
  ...[kingQueen,kingJack,fours,aces].map(withSqueezeStudy),
  bigBlind,fives,aceTen,withSqueezeStudy(firstCall)
];
