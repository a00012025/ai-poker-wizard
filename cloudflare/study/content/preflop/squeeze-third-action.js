import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const [small,big,cutoff,button]=['SB','BB','CO','BTN'].map(s=>'cold-7979-sq-'+s);
const first=nodes[small].parent;
const vsBig='pair-'+big+'-CO-RAI',afterCall='pair-'+cutoff+'-BTN-C';
const vsCutoff='pair-'+cutoff+'-BTN-RAI',vsButton='pair-'+button+'-SB-RAI';
const tags=['30bb','Chip EV','CO','BTN','SB','BB','squeeze','擠壓'];
const mass=(id,code,hand,hero)=>combinations(id,code,hand?[hand]:Object.keys(nodes[id].hands),hero);
const jam=(id,h)=>versus(id,h,'RAI');
const matchup=(group,h)=>percent(group.kept.find(row=>row.name===h).eq);

// The two ranges are conditional on their own earlier actions. Restrict
// joint deals to hands with published detail, including the first call
// or open only once. Folded cards remain unknown.
function weights(id,code){
  const {hands,actions}=nodes[id],i=actions.findIndex(a=>a.code===code);
  return h=>hands[h]?comboWeight(h,hands[h],i):0;
}
function pairShares(cards,id,action,pairs){
  const sb=weights(small,'R7.5'),other=weights(id,action);
  const select=range=>h=>pairs.includes(h)?range(h):0;
  const total=pairedMass(cards,sb,other);
  const a=pairedMass(cards,select(sb),other),b=pairedMass(cards,sb,select(other));
  const both=pairedMass(cards,select(sb),select(other));
  return [a,b,both,a+b-both].map(w=>percent(w/total));
}

const nines={
  id:'squeeze-third-nines',title:'同樣拿 99 補 28bb，為什麼大盲推你跟，CO 推你卻常常棄？',
  focus:'99',holding:'9s9h',tags:[...tags,'99','88','跟注全下'],
  nodeIds:[vsBig,vsCutoff,big,cutoff,small,first],focusByNode:{[small]:'KK'},
  intro:'8 人桌，對稱碼量 30bb。你在 CO 拿 9♠️9❤️ 開到 2bb，BTN 跟，小盲加到 7.5bb。你正在想大盲棄牌以後要跟還是推，大盲卻先喊了全下。輪到你，後手 28bb。',
  question:'下一手換你坐 BTN。CO 開到 2bb，你拿同一手 99 平跟，小盲一樣加到 7.5bb。這回大盲棄牌，換 CO 推 30bb。兩次都還有小盲在後面。哪一次你比較想跟？',
  feedback:'CO 遇到大盲推，99 幾乎每次都跟。BTN 遇到 CO 推，99 卻只有約四分之一跟注。要是你猜 CO 一定推得比較緊，先看看兩家各用了幾組 ATo。',
  sections:[
    {title:'輪到你跟注全下，手裡還有幾組 99？',paragraphs:[
      '換你坐 BTN。CO 開到 2bb，你拿 99 平跟，小盲一樣加到 7.5bb。這次大盲棄牌，CO 推 30bb。比起坐 CO 時六組 99 都會開池，BTN 面對 CO 開池只有約 21% 的 99 會平跟。其餘大多加到 5.5bb 或直接推，早就離開眼前這條線。',
      '所以 BTN 的 27.38% 要從留下的 1.277 組開始算。最後約 0.35 組跟注全下。若從最初六組看，先平跟、再跟注全下的兩次選擇相乘只剩約 5.83%。',
      '這個乘積只算自己的打法。實戰要真的走到這裡，還要小盲加到 7.5bb、大盲棄牌、CO 全下，不能說拿到 99 每一百次就會看到將近六次這個場面。'
    ],chart:chart('已經用 99 放了 2bb，現在有多常再跟 28bb？',()=>[
      ['CO 對大盲',rate(vsBig,'C','99')],['BTN 對 CO',rate(vsCutoff,'C','99')]
    ],'每列只看已經面對這次全下的 99。','call')},
    {title:'同樣補 28bb，單挑的底池怎麼少了 1bb？',paragraphs:[
      '坐 CO，假設你跟了，BTN 和小盲都棄牌。兩家各放 30bb，另有 BTN 的 2bb、小盲的 7.5bb 和 1bb 前注，共 70.5bb。跟注打平要拿回約 39.72%。',
      '坐 BTN，換成大盲棄掉的 1bb 留在底池，少了整整 1bb。你跟了，小盲若棄牌，分母只有 69.5bb，打平要約 40.29%。',
      '假設小盲也跟到底，第一手的 BTN 棄牌，兩次底池都再多 22.5bb。你需要的份額各降到 30.11% 和 30.43%，卻得同時跟兩家比牌。第一手甚至可能連 BTN 也跟，四家打 121bb。'
    ],chart:chart('你跟了以後，最後一共爭多少籌碼？',()=>{
      const a=nodes[vsBig].pot+28,b=nodes[vsCutoff].pot+28;
      return [['CO 單挑',a],['BTN 單挑',b],['CO，小盲也跟',a+22.5],['BTN，小盲也跟',b+22.5]];
    },'前兩列假設後面都棄牌，後兩列只多小盲跟注。',null,'bb')},
    {title:'大盲推 8.47%，CO 推 23.97%，哪一家推的牌多？',paragraphs:[
      '大盲還沒自願投入，8.47% 從全部 1,326 組算。CO 已經開過池，23.97% 只從這一步還看得到的約 481.48 組算。把各手到達的組數乘上全下頻率再加總，兩家只差三組左右。',
      '組數接近，內容卻不一樣。大盲拿 AA 幾乎全推，CO 卻有過半跟到 7.5bb。換成 ATo，大盲直接棄牌，CO 約 84% 全下。',
      '如果你拿 99，遇到 AA 的單挑權益約 19%，遇到 ATo 卻有約 56%。光看這兩個差別，反而會期待對 CO 比較好跟。'
    ],chart:chart('大盲和 CO 各自推到 30bb 的組數',()=>[null,'AA','ATo'].flatMap(h=>
      [big,cutoff].map(id=>[nodes[id].actor+' '+(h??'全部'),round(mass(id,'RAI',h),2)])),
    '依各家自己的逐手明細加總，尚未扣掉你的 99，也還沒排除和別家撞牌的組合。','jam',' 組')},
    {title:'先試算只跟推的人比牌，會選錯哪一手？',paragraphs:[
      '拿掉你手上的兩張 9。舉例說，對手原本六種 99 的花色搭配只剩一種。大盲推的 99 就還有約一組，CO 推的 99 只剩約 0.53 組。',
      '再替每一手算單挑發完五張牌的權益，平分算一半，按留下的組數加權。99 對兩段範圍都有將近一半，對 CO 還稍微高一些。',
      '假如把其他人都當成必定棄牌，對 CO 那一次會算出 69.5bb 乘上約 50.75%，減掉 28bb，還多賺約 7.27bb。回放裡的跟注卻連棄牌都沒贏過。少算了什麼？'
    ],chart:chart('99 只和全下的那一家比牌，估計攤牌權益',()=>[
      ['對大盲',percent(jam(big,'99').eq)],['對 CO',percent(jam(cutoff,'99').eq)]
    ],'這是單獨挑出推牌範圍的試算。連小盲加注透露的底牌資訊也暫時忽略。')},
    {title:'把小盲放回來，先找最怕的兩手',paragraphs:[
      '你在 BTN 拿 99。若 CO 拿 A♠️T❤️ 推，小盲只剩三組 AA，KK 還有六組。若 CO 拿兩張 K 推，小盲的 KK 剩一組，AA 則六組都在。',
      '把小盲加到 7.5bb 的牌逐組配給推的人，撞牌就剔除，剩下的按兩家各自走到這一步的頻率相乘。只看這兩家和你的底牌，兩次小盲都有三成左右是 AA 或 KK。',
      '再算兩家至少一家有 AA 或 KK，兩次都超過三分之一。這是小盲還沒回應時的估計。若他拿強牌比較願意跟到底，真正三家攤牌時，你碰上大對子的機會還會增加。'
    ],chart:chart('已知 9♠️9❤️、小盲加注和另一家推，誰拿 AA 或 KK？',()=>{
      const a=pairShares('9s9h',big,'RAI',['AA','KK']),b=pairShares('9s9h',cutoff,'RAI',['AA','KK']);
      return [['大盲推，小盲有',a[0]],['CO 推，小盲有',b[0]],['大盲推，任一家有',a[3]],['CO 推，任一家有',b[3]]];
    },'至少一家有，兩家都有也只算一次。沒有指定其他座位的底牌或估計小盲跟注率。')},
    {title:'回到眼前這 28bb',paragraphs:[
      '這樣算完，兩次小盲有 AA 或 KK 的比例幾乎相同。它提醒你別把小盲當成送了 7.5bb 就會離開，卻沒辦法單獨解釋兩手跟注率為什麼差這麼多。',
      '回到原解，CO 的 99 跟注比棄牌多 0.676bb，BTN 卻少 0.167bb。底池的死錢、身後還有幾家、他們挑什麼牌跟，都一起影響結果。BTN 雖有 27% 跟注，兩個動作仍有差距，這個混合比例要留意收斂誤差。',
      '把對子往下移一格，CO 的 88 跟注只多 0.048bb，已經很接近打平。若你只因為後面還有兩家，就判定 CO 一定比 BTN 難跟，這兩手都會看反。'
    ],chart:chart('原解裡，跟注全下比棄牌多賺多少？',()=>['88','99'].flatMap(h=>[
      ['CO '+h,callEV(vsBig,h)],['BTN '+h,callEV(vsCutoff,h)]
    ]),'每列都站在已經放了 2bb 的那一家，從現在決定要不要再補 28bb。','call','bb')}
  ],
  transfer:'換成 AQs，BTN 也比 CO 更常棄牌嗎？',
  resolution:'CO 面對大盲推，AQs 約 95% 跟注。BTN 面對 CO 推，走到這裡的 AQs 每次都跟。下一手要回去找，第一次平跟到底留下多少 AQs。',
  rule:'跟注全下前，先把後面還能跟的人數清楚。單看自己對推牌範圍的權益，連兩個位置哪裡比較好跟，都可能排反。'
};

const aceQueen={
  id:'squeeze-third-ace-queen',title:'BTN 只跟 1% 的牌，怎麼一半都是 AQs？',
  focus:'AQs',holding:'AsQs',tags:[...tags,'AQs','AQo','AJs','跟注全下'],
  nodeIds:[vsCutoff,first,vsBig,big,cutoff,afterCall,small],focusByNode:{[cutoff]:'AQo',[afterCall]:'AJs'},
  intro:'對稱碼量 30bb，你在 BTN 拿 A♠️Q♠️。CO 開到 2bb，你平跟，小盲加到 7.5bb。大盲棄牌，CO 推 30bb。你看一眼小盲，他還有 22.5bb。你要為這手 A 高再放 28bb 嗎？',
  question:'假設你聽說，這裡 BTN 每一百次大概只跟一次。第一個想到的會是 AA、KK，還是你手上的 AQs？',
  feedback:'走到這裡的 AQs 每次都跟，按 BTN 自己的組數算，還占了已知跟注範圍的一半。回頭找第一次面對 2bb 的決定，就知道大對子跑去哪裡了。',
  sections:[
    {title:'那一百次，從哪裡開始數？',paragraphs:[
      '若小盲加注、大盲推，CO 開到 2bb 的牌裡有約 481.48 組能逐手核對。CO 會跟約 58.03 組，約占 12%。',
      '你在 BTN，第一次拿到牌，1,326 組裡只有約 187.77 組先平跟。現在小盲加注、大盲棄牌、CO 全下，跟注率 1.01% 就從這批平跟的牌算起。',
      '逐手加總，BTN 會跟約 1.89 組，比一手同花牌的四種花色還少。若直覺認為這裡隨便挑一手大對子，都有六組能跟，先回到第一次看到 CO 開池的那一刻。'
    ],chart:chart('面對 30bb 全下，輪到這家時的整體跟注率',()=>[
      ['CO 對大盲',rate(vsBig,'C')],['BTN 對 CO',rate(vsCutoff,'C')]
    ],'分母分別是 CO 已開池的牌，以及 BTN 已經平跟的牌。','call')},
    {title:'六組 KK，怎麼最後連四分之一組都沒有？',paragraphs:[
      '第一次面對開池，BTN 拿 KK 有 96.17% 加到 5.5bb。其餘 3.83% 才平跟，六組乘上去剩 0.2298 組。這些 KK 現在全部跟注，還是只有這麼多。',
      'AQs 則有 23.69% 先跟，四組乘上去是 0.9476 組。99 先跟的量比它還多，約 1.277 組，可是面對全下，只有 27.38% 願意跟，最後約 0.35 組。',
      'AA 呢？第一次只有約 0.01% 平跟，六組折算約 0.0006 組。這麼小的量在最後這一步沒有逐手明細。圖裡只算能核對的牌。'
    ],chart:chart('BTN 先平跟 2bb、再跟 CO 全下，各手還有幾組？',()=>byHand(
      ['AQs','QQ','KK','99','88'],h=>round(mass(vsCutoff,'C',h),4)),
    '用最後一步的到達組數乘上跟注率。到達組數已經算過第一次平跟。','call',' 組')},
    {title:'拿到 AQs 每次都跟，跟注時卻只有一半是 AQs',paragraphs:[
      '把上一張圖的五列加起來，未四捨五入前約 1.8881 組。拿 AQs 的 0.9476 組除以它，就是 50.19%。如果只問你手上已經是 AQs 怎麼辦，分母就只有那 0.9476 組。',
      '換到 CO 面對大盲推，AQs 也跟了 95.47%。四組先開池，約 3.82 組跟注全下，明明比 BTN 多，卻只占跟注範圍約 6.58%。這次光 AA、KK、QQ 三手，就已經有十八組跟注。',
      '這些數字都從自己可能拿的牌算。若你坐小盲拿著兩張 A，BTN 的 AQs 就只剩兩種花色，不能直接用 50.19% 去猜他手裡是什麼。'
    ],chart:chart('已知這家選擇跟注全下，跟注組合裡 AQs 占多少？',()=>[vsBig,vsCutoff].map(id=>
      [nodes[id].actor,percent(mass(id,'C','AQs')/mass(id,'C'))]),
    '各家只加總能查到決策的牌，未依你或其他座位的底牌重新加權。')},
    {title:'把 Q♠️ 換成 Q❤️，還跟不跟？',paragraphs:[
      '在 BTN 沒辦法照原路比較。第一次看到 2bb，AQo 約 38% 加到 5.5bb，約 62% 直接推，沒有留給這次平跟的組合。',
      '改坐 CO。你拿 A♠️Q❤️ 開池，BTN 跟，小盲加到 7.5bb，大盲推。現在 AQo 和 AQs 都確實走得到。AQo 跟注比棄牌少 1.325bb，AQs 卻多 1.281bb。',
      '同樣拿一張 A，兩手都把大盲原本六組 AA 擋掉一半。多出來的價值要到發完五張牌時看。'
    ],chart:chart('CO 開池後面對大盲全下，跟注相對棄牌的 EV',()=>byHand(
      ['AJs','AQo','AQs','AKo'],h=>callEV(vsBig,h)),
    '這四手都開到 2bb，遇到全下才開始分開打。','call','bb')},
    {title:'遇到更大的 A，同花能多拿回多少？',paragraphs:[
      '大盲拿 AKo 幾乎都推。你拿 AQ，剩下三張 A，每張可以配三張不同花色的 K，約有九組 AKo 能跟你碰上。',
      '遇到 AKo，AQs 的單挑權益高了約 4.3%。碰上 AA 雖然還是大幅落後，從約 7% 到約 13%，也多了 5% 左右。',
      '把大盲全下的所有牌算進來，AQo 單挑約 45.97%，AQs 約 48.69%。兩手都超過假設身後全部棄牌時的 39.72%，但 AQo 實際跟注仍然虧。身後還有 BTN 和小盲。'
    ],chart:chart('只挑大盲的這一手單挑，CO 的攤牌權益',()=>['AKo','AA'].flatMap(villain=>
      ['AQo','AQs'].map(h=>[h+' 對 '+villain,matchup(jam(big,h),villain)])),
    '每列按合法花色模擬到攤牌，平手分半。不能把兩手的權益差直接當成整桌的 EV 差。')},
    {title:'回到 BTN，踢腳從 Q 降到 J 呢？',paragraphs:[
      '拿 A♠️J♠️，這次 CO 推，ATo 約有 7.58 組。你對這手約有 74% 權益。可惜 CO 的 AQo 和 AKo 也幾乎每次都推，各約九組。遇到其中任何一手，你都只剩三成左右。',
      '若你拿 A♠️Q♠️，原本壓制你的 AQo 變成跟你同點數，AJo 則從同點數變成被你壓制。你還少擋了一張 J，AJo 從約六組回到約九組。',
      '只對 CO 的全下範圍，AJs 約有 44.42% 權益，AQs 約 51.36%。這回兩手都有同花機會，差別在有多少 Ax 願意推進來跟你比踢腳。'
    ],chart:chart('BTN 拿 A♠️J♠️，CO 全下的牌還有幾組？',()=>byHand(
      ['ATo','AQo','AJo','AKo'],h=>round(mass(cutoff,'RAI',h,'AJs'),2)),
    '每一列都從 CO 已經開池的牌算，扣掉 A♠️ 和 J♠️，再依全下頻率加權。','jam',' 組')},
    {title:'如果 CO 只跟到 7.5bb 呢？',paragraphs:[
      '你在 BTN 拿 AJs。CO 跟注，你還能把 28bb 推進去，原解有約 95% 這樣打。CO 若先推，你卻每次都棄牌。兩次打光要再放的籌碼一模一樣。',
      'CO 只跟時，剛才那批 AQo、AKo 幾乎都不在了。你推還能讓小盲或 CO 棄牌。等 CO 先推，這批強牌都在，你跟注也沒辦法讓 CO 棄牌。小盲還能自己挑牌跟進來。',
      '換成 AQs，CO 跟注時你多半推，CO 全下時你也跟。這手牌在兩種範圍面前都能打光。'
    ],chart:chart('BTN 再投入 28bb，相對直接棄牌的 EV',()=>['AJs','AQs'].flatMap(h=>[
      [h+'，CO 跟你推',gap(afterCall,h,'RAI','F')],[h+'，CO 推你跟',callEV(vsCutoff,h)]
    ]),'CO 跟注時看 BTN 推的 EV。CO 先推時看 BTN 跟的 EV。',['jam','call','jam','call'],'bb')}
  ],
  transfer:'BTN 拿 AJs 先平跟，等 CO 跟到 7.5bb 再推，有幾組？',
  resolution:'四組乘上第一次平跟的 82.91%，再乘這次推的 95.47%，約 3.17 組。只從 CO 已經跟注的這一步算，就用到達的約 3.32 組乘上 95.47%。',
  rule:'先問手上拿到這手牌時有多常跟，再問已經跟了的牌裡有多少是它。回到第一次選擇，才知道每手牌能留下多少組。'
};

// Either unseen five can be removed before pairing the two ranges.
// A deal that leaves both fives available survives both single removals.
function fivesLeft(){
  const a=weights(small,'R7.5'),b=weights(cutoff,'C');
  const deals=extra=>pairedMass('5s5h'+extra,a,b);
  const total=deals(''),two=deals('5d5c')/total;
  const one=(deals('5d')+deals('5c'))/total-2*two;
  return [1-one-two,one,two];
}
function fiveOnFlop(unknown,left){
  return 1-(unknown-left)*(unknown-left-1)*(unknown-left-2)/(unknown*(unknown-1)*(unknown-2));
}
function flopRates(){
  const sb=versus(small,'55','R7.5');
  const headsUp=sb.kept.reduce((s,{name,w})=>{
    const left=2-Number(name[0]==='5')-Number(name[1]==='5');
    return s+w*fiveOnFlop(48,left);
  },0)/sb.weight;
  const threeWay=fivesLeft().reduce((s,p,i)=>s+p*fiveOnFlop(46,i),0);
  return [headsUp,threeWay];
}

const fives={
  id:'squeeze-third-fives',title:'你拿 55 正要棄牌，CO 跟了。這 5.5bb 現在值得補嗎？',
  focus:'55',holding:'5s5h',tags:[...tags,'55','66','暗三條','隱含賠率'],
  nodeIds:[afterCall,button,cutoff,small,first],
  intro:'30bb 對稱碼量。CO 開到 2bb，你在 BTN 拿 5♠️5❤️ 平跟，小盲加到 7.5bb，大盲棄牌。CO 如果棄牌，你拿 55 也幾乎每次都棄。現在 CO 補了 5.5bb，輪到你決定。多一家跟注，55 應該跟得更多嗎？',
  question:'現在多了一家要贏過。若你打算翻到 5 才繼續，CO 剛補進來的籌碼，夠不夠讓你改成跟？',
  feedback:'原解從不到 1% 跟注跳到約 86%。先算這 5.5bb 能打多大的底池，再用小盲和 CO 真的會拿的牌算一次，還有幾張 5 能翻出來。',
  sections:[
    {title:'先別把八成多的跟注，看成很大的優勢',paragraphs:[
      '你拿 55，第一次遇到開池有 98.51% 平跟，六組裡約 5.91 組留到這一步。CO 棄牌時，這批牌只有約 0.04 組再跟。CO 跟進來，就有約 5.10 組再跟。',
      '看跟注比棄牌多賺多少。單挑時少賺 0.140bb，三人池多賺 0.208bb。改變結果只需要約 0.35bb，跟注率卻相差超過 80%。',
      '還有一點兩邊都一樣。你最後行動，只要跟注，小盲就不能再加注。這次補的 5.5bb 一定看得到翻牌。'
    ],chart:chart('BTN 手上是先平跟的 55，現在有多常補到 7.5bb？',()=>[
      ['CO 棄牌',rate(button,'C','55')],['CO 跟注',rate(afterCall,'C','55')]
    ],'CO 的動作已經發生，不再乘上他做這個動作的機率。','call')},
    {title:'CO 多放 5.5bb，你跟注後的底池多大？',paragraphs:[
      'CO 棄牌，原先放的 2bb 留下來。你補完以後，兩家各放 7.5bb，另有 CO 的 2bb、大盲的 1bb 和前注 1bb，共 19bb。',
      'CO 跟注，三家各放 7.5bb，連大盲和前注共 24.5bb。你仍然只要補 5.5bb。假如能一路過牌到攤牌，打平要拿回的底池份額就從 28.95% 降到 22.45%。',
      '可是三家都還有 22.5bb。你會遇到沒翻中 5 卻還領先的牌面，也會遇到中了 5 還輸掉整副籌碼的牌面。先看哪種對手已經讓你落後。'
    ],chart:chart('假設翻後都不再下注，BTN 跟注打平需要多少權益？',()=>[
      ['單挑',percent(5.5/(nodes[button].pot+5.5))],['三人池',percent(5.5/(nodes[afterCall].pot+5.5))]
    ],'只比較價格。實際跟注的 EV 還要看翻後能拿回多少籌碼。')},
    {title:'最大的麻煩是有人手上的對子比你大',paragraphs:[
      '小盲拿 AA 和 KK 幾乎都加到 7.5bb。CO 拿 AA 還有約 3.41 組只跟注，99 也有約 2.79 組。你拿 55，這幾手一組都沒擋掉。',
      '把兩家能拿的底牌一組組配好。假設小盲拿 A♠️A❤️，CO 的 AA 只剩 A🔷A☘️。每種合法配法都按小盲加注的頻率，乘上 CO 開池後再跟注的權重。',
      '小盲有更大的口袋對約 35%，CO 約 31%。其中約 11% 兩家都有，算了兩次要扣掉一次。最後至少一家拿 66 以上的機率約 55%。'
    ],chart:chart('BTN 拿 5♠️5❤️ 跟成三人池，誰已經有更大的口袋對？',()=>{
      const shares=pairShares('5s5h',cutoff,'C',['66','77','88','99','TT','JJ','QQ','KK','AA']);
      return ['小盲有','CO 有','兩家都有','至少一家有'].map((label,i)=>[label,shares[i]]);
    },'估計已知小盲加注、CO 跟注後的底牌分布。前面棄掉的牌當作未知，沒有再利用棄牌資訊。')},
    {title:'剩下的兩張 5，還在牌堆裡嗎？',paragraphs:[
      '5🔷 和 5☘️ 若都在小盲手上，你翻中 5 的機會就是零。也可能 CO 拿 6🔷5🔷 跟注，5☘️ 還留在外面。小盲和 CO 都沒拿到 5，才有兩張能中。',
      '拿剛才加權的每一種配法，按兩家手裡有幾張 5 分成三堆。最少見的反而是剛好被拿走一張。因為小盲和 CO 各自的範圍都保留了 55，卻很少用只帶一張 5 的牌這樣打。',
      '剩一張時，從 46 張未知牌翻三張，中它的機率是 3 除以 46。剩兩張時，先算沒中的機率，44 除以 46、43 除以 45、42 除以 44 三項相乘，再從 100% 扣掉，約 12.75% 會中。'
    ],chart:chart('扣掉三家共六張底牌，還剩幾張 5 可以翻出來？',()=>
      fivesLeft().map((p,i)=>['剩 '+i+' 張',percent(p)]),
    '分母是兩家都照這條線行動、且六張底牌互不衝突的所有配法，按各自頻率加權。')},
    {title:'多一家跟注，翻中 5 的機會其實差不多',paragraphs:[
      '三人池拿約 95.82% 乘上 12.75%，再加上約 0.65% 乘上 3 除以 46，得到約 12.26%。這裡只要翻牌三張至少出現一張 5 就算，包含葫蘆和四條。',
      'CO 棄牌時只替小盲配底牌。扣掉自己的 55，小盲加注約 37.79 組，帶 5 的只剩約 0.31 組 55。其他時候，兩張 5 都在 48 張未知牌裡。同樣加權後，約 12.13% 翻中。',
      '兩次只差約 0.13%。要解釋為什麼值得跟進三人池，從中了以後能贏多少開始看，比期待多翻到幾次 5 更有用。'
    ],chart:chart('BTN 拿 55，翻牌至少出現一張 5 的估計機率',()=>{
      const [a,b]=flopRates();
      return [['CO 棄牌',percent(a)],['CO 跟注',percent(b)]];
    },'兩列都把棄牌當成未知牌。單挑只扣小盲底牌，三人池還要扣 CO 的底牌。')},
    {title:'如果沒翻中就放棄，翻中後要贏到多少？',paragraphs:[
      '做個實戰檢查。假設沒翻到 5 就放棄，翻到 5 每次都贏。單挑時，每次跟注投入 5.5bb，只有約 12.13% 拿回籌碼。打平需要每次翻中平均拿回約 45.33bb。',
      '跟完的底池有 19bb，小盲還得再給你約 26.33bb。看一眼他的後手，只有 22.5bb。就算每次都贏光他，照這個打法仍然不夠。',
      '換成三人池，5.5bb 除以約 12.26%，扣掉跟注後的 24.5bb，還差約 20.35bb。這次可以從兩家合計拿到，甚至一家就有這麼多。'
    ],chart:chart('假設只靠翻中 5 贏牌，翻中時對手平均還得投入多少才打平？',()=>
      flopRates().map((p,i)=>[i?'兩家合計':'小盲一家',round(5.5/p-nodes[i?afterCall:button].pot-5.5,2)]),
    '只算對手翻後新增的籌碼，自己再下注贏回來的部分不算獲利。',null,'bb')},
    {title:'值得跟，不代表每次都能贏到那 20.35bb',paragraphs:[
      '如果小盲拿 A♠️9❤️、CO 拿 K🔷J🔷，翻牌 8♠️4❤️2☘️，你沒中 5 卻仍領先。若小盲拿 AA、CO 拿 99，翻牌 A♠️9❤️5☘️，你翻中暗三條反而排最後。',
      '照剛才的假設，第一種直接放棄，第二種卻當成一定贏。這個算法能檢查後手夠不夠，不能預測對手翻後真的願意投入多少。原解的跟注 EV 已經把沒中也有機會贏、中牌也可能輸算進去。',
      '再看附近的 33 和 44。33 跟注約 91%，44 卻不到 1%。兩手的跟注和棄牌都只差不到 0.08bb。跟注頻率雖然相差很大，兩手都在跟注和棄牌的交界。'
    ],chart:chart('CO 已經跟注，BTN 再補 5.5bb 相對棄牌的 EV',()=>byHand(
      ['33','44','55','66'],h=>callEV(afterCall,h)),
    '55 跟注多賺約 0.21bb，換成 66 已經多賺約 0.72bb。','call','bb')}
  ],
  transfer:'如果 CO 跟了，你拿 55 改推 30bb，能不能省下翻後的麻煩？',
  resolution:'推比棄牌少賺約 4.26bb，跟卻多賺約 0.21bb。你能用 5.5bb 看三張牌，改推卻要再放 28bb，還得讓兩家都棄牌才能立刻贏走底池。',
  rule:'用小對子跟注，先確認有沒有人還能再加注。能確定看到翻牌，再拿命中後需要多贏的籌碼，對照桌上真正有多少後手。'
};

const btnChoices=(hands,read)=>hands.flatMap(h=>[
  [(h??'全部')+'，CO 棄',read(button,h)],[(h??'全部')+'，CO 跟',read(afterCall,h)]
]);
const broadways=['ATo','AJo','ATs'];
const aceTen={
  id:'squeeze-third-ace-ten',title:'CO 只多跟 5.5bb，BTN 的 ATo 從常常推變成直接棄牌',
  focus:'ATo',holding:'AsTh',tags:[...tags,'ATo','ATs','AJo','99'],
  nodeIds:[afterCall,button,first,cutoff,small,vsButton],focusByNode:{[cutoff]:'KJs',[vsButton]:'A9o'},
  intro:'30bb 對稱碼量。CO 開到 2bb，你在 BTN 拿 A♠️T❤️ 平跟。小盲加到 7.5bb，大盲棄牌。CO 要是棄牌，ATo 可以直接推回去。假如 CO 跟到 7.5bb 呢？',
  question:'底池從 13.5bb 增到 19bb，你還是剩 28bb。若你推，能不能把多出來的 5.5bb 當成死錢？',
  feedback:'CO 跟了還能再跟你的全下。只剩小盲時 ATo 常推，CO 跟注以後卻直接棄牌。把紅心 T 換成黑桃 T，兩次反而都以平跟為主。',
  sections:[
    {title:'先把 AT 拆成同花跟不同花',paragraphs:[
      '大盲和 CO 都棄牌，BTN 拿 ATo 大約八成推，ATs 只有四分之一推。其餘的 ATs 多半跟到 7.5bb，翻後還有 22.5bb 可以打。',
      'CO 跟注以後，ATo 從八成推降到零，也沒有改成平跟。換成 ATs，推的頻率卻從約 25% 升到 44%，還有約 55% 跟注。',
      '若只記住多一個對手就少推，會漏掉 ATs。若把兩手 AT 合在一起看，又會漏掉 ATo 這十組牌幾乎都離開底池。'
    ],chart:chart('BTN 已經平跟開池，現在有多常推 30bb？',()=>
      btnChoices(broadways,(id,h)=>rate(id,'RAI',h)),
    '每一對橫條只換 CO 面對 7.5bb 時的動作。','jam')},
    {title:'CO 棄牌時，ATo 直接推比跟注多賺多少？',paragraphs:[
      'CO 棄牌時，ATo 跟注比棄牌多賺 0.419bb，直接推多賺 0.427bb。兩個動作只差約 0.008bb，改成每次都跟注，損失也很小。',
      'CO 一跟注，ATo 補 5.5bb 就比棄牌少賺 0.334bb。把剩下的 28bb 直接推進去，更要少賺約 1.232bb。這裡最重要的調整，是看到 CO 跟注就把 ATo 從全下範圍裡拿掉。',
      'ATs 呢？同樣是 CO 跟注，ATs 平跟和推各比棄牌多賺約 1.49bb、1.45bb。兩種打法都還能用。'
    ],chart:chart('BTN 的 ATo，跟注和全下各比棄牌多賺多少？',()=>[button,afterCall].flatMap(id=>
      ['C','RAI'].map(code=>[(id===button?'CO 棄':'CO 跟')+(code==='C'?'，你跟':'，你推'),gap(id,'ATo',code,'F')])),
    '兩種顏色都是 BTN 的選擇。跟注補 5.5bb，全下再放 28bb。',['call','jam','call','jam'],'bb')},
    {title:'少掉的二十三組全下，都是哪些牌？',paragraphs:[
      'BTN 第一次面對 CO 開池，ATo 的十二組有 83.35% 先跟，留下約十組。大盲和 CO 都棄牌，這十組裡又有 79.5% 推回去，約 7.95 組。',
      'AJo 原本約 11.83 組先跟，CO 棄牌以後全部推。CO 跟注以後只推約 4.18 組，另外有約 6.69 組跟注，約 0.91 組加到 15bb。',
      '只看 ATo 和 AJo，就少掉約 15.6 組全下。也有些手牌從相反方向補回來。看看 99，CO 棄牌時幾乎都跟，這次反而有 0.94 組推進去。'
    ],chart:chart('先跟過 2bb 的 BTN，後來有幾組推回去？',()=>
      btnChoices([null,'ATo','AJo','99'],(id,h)=>round(mass(id,'RAI',h),2)),
    '兩次分母都是約 187.77 組先平跟的牌。只算 BTN 的行動，還沒扣其他人的底牌。','jam',' 組')},
    {title:'多一張 J，遇到 KJs 有什麼差別？',paragraphs:[
      'CO 跟到 7.5bb 的牌裡，先挑出 KJs。你拿 A♠️T❤️，他四種花色都在，加權後約有 3.48 組。你拿 A♠️J❤️，他不能再拿 K❤️J❤️，剩約 2.61 組。',
      '你拿 AJo 雖然擋掉一部分 KJs，真碰上時卻舒服多了。對手中一張 J，你也會中，還有最大的踢腳。單挑權益從 ATo 的約 56% 提高到約 70%。',
      '再找小盲加到 7.5bb 的 AJo。你拿 ATo 碰到他，被壓制的是你。換你拿 AJo，對上 CO 跟到 7.5bb 的 ATo，兩個人的處境就對調了。'
    ],chart:chart('分別挑出一手對手的牌，BTN 單挑的攤牌權益',()=>[
      ...['ATo','AJo'].map(h=>[h+' 對 CO 的 KJs',matchup(versus(cutoff,h,'C'),'KJs')]),
      ['ATo 對小盲 AJo',matchup(versus(small,'ATo','R7.5'),'AJo')],
      ['AJo 對 CO 的 ATo',matchup(versus(cutoff,'AJo','C'),'ATo')]
    ],'後兩列交換同一組對局的兩邊，平手各分一半。')},
    {title:'把對方的其他手牌也放回來',paragraphs:[
      '小盲的 7.5bb 包含 A9o 和 A7o。你拿 ATo，這兩手還有約 3.68 組和 3.24 組。可是有六組 KK，另外還有三組 AA。只和小盲這整段牌比，ATo 約有 46% 權益。',
      '只看 CO 跟注的牌，ATo 倒有約 51% 權益。這也提醒你，不能把棄牌全歸給 CO 只有大對子。兩家都還有籌碼，跟注要和兩家爭，推則要兩家都棄才能立刻贏。',
      '換成 AJo 或 ATs，對兩家的單挑權益都提高。原解碰到 CO 跟注，AJo 推比跟少約 0.021bb，ATs 推比跟少約 0.047bb。這兩手都不像 ATo 連跟注也虧。'
    ],chart:chart('只挑一家，假設直接發到河牌，BTN 各有多少權益？',()=>[
      ...broadways.map(h=>[h+' 對小盲',percent(versus(small,h,'R7.5').eq)]),
      ...broadways.map(h=>[h+' 對 CO',percent(versus(cutoff,h,'C').eq)])
    ],'每列只扣 BTN 手牌。不能把上下兩列的權益相乘來估三家攤牌。')},
    {title:'回頭看那 0.94 組 99',paragraphs:[
      'CO 跟到 7.5bb，99 原本有約 2.79 組。你拿 77，這些 99 都在。你拿 99，CO 只剩一種花色搭配，加權後約 0.47 組。',
      '同一批 CO 跟注的牌還有 KJs。你拿 99，若能讓他把 KJs 棄掉，等於讓他放棄單挑約 47% 的攤牌權益。你也得考慮 CO 有 AA 願意留下來的風險。這裡沒有假設他拿 KJs 一定會棄。',
      '原解的 77 在 CO 跟注後改成幾乎每次都平跟，推比跟少了約 1.52bb。99 反而約 74% 推，可是推比跟只多 0.073bb，另外約 19% 跟、8% 加到 15bb。'
    ],chart:chart('BTN 拿對子，推 30bb 比平跟多賺多少？',()=>
      btnChoices(['77','99'],(id,h)=>gap(id,h,'RAI','C')),
    '同樣有位置、同樣補 5.5bb，兩手在 CO 跟進來以後往不同的方向走。',null,'bb')},
    {title:'最後算一次，原來 ATo 推回去靠什麼賺？',paragraphs:[
      '先回到 CO 棄牌那一手。你推，剩小盲一家回應。扣掉 A♠️T❤️，按小盲已經加到 7.5bb 的逐手明細重算，約 22.68% 會棄。主要是 A9o、A7o，這些棄掉的牌對你合計還有約 28% 權益。',
      '小盲棄牌，你立刻贏 13.5bb。小盲跟注，兩家打 64bb。你對他跟注的牌約有 38.35% 權益，乘上 64bb，扣掉再投入的 28bb，平均少約 3.46bb。',
      '把 13.5bb 乘上約 22.68%，再扣掉 3.46bb 乘上約 77.32%，平均多賺約 0.39bb。與原解的 0.427bb 接近。若 CO 已跟進來，小盲和 CO 兩家都還能回應，剛才這筆帳就不能照搬。'
    ],chart:chart('只剩小盲回應 BTN 的 ATo 全下，分開看三個比例',()=>{
      const f=versus(vsButton,'ATo','F'),c=versus(vsButton,'ATo','C');
      return [['小盲棄牌率',percent(f.share)],['棄掉的牌對你',percent(1-f.eq)],['你對跟注的牌',percent(c.eq)]];
    },'第一列算行動，後兩列算單挑權益。估算忽略其他座位的棄牌資訊與未列明細的小量組合。',['fold',null,null])}
  ],
  transfer:'你拿 ATo，若小盲從來不棄牌，卻仍給你剛才的 38.35% 攤牌權益，推還值得嗎？',
  resolution:'照這個假設，每次都少賺約 3.46bb。若再把他原本會棄掉的 A9o 和 A7o 加回跟注範圍，你的攤牌權益也得重算。',
  rule:'多一個人跟注，先找哪些原本願意推的牌改成棄牌、哪些改成平跟。計算推回去能賺多少時，要用真的還在場上的人和他們此時的回應。'
};

const lowAces=['A9o','ATo'];
const aceNine={
  id:'squeeze-third-ace-nine',title:'小盲加到 7.5bb，BTN 推回來。A9o 要棄，ATo 卻每次都跟？',
  focus:'A9o',holding:'As9h',tags:[...tags,'A9o','ATo','A7s','55','跟注全下'],
  nodeIds:[vsButton,button,small,first,afterCall],focusByNode:{[button]:'ATo',[first]:'ATo',[afterCall]:'ATo'},
  intro:'這次你坐小盲，對稱碼量 30bb。CO 開到 2bb，BTN 跟注，你拿 A♠️9❤️ 加到 7.5bb。大盲和 CO 都棄了。剛剛只跟 2bb 的 BTN 把剩下的 28bb 全推進來。桌上 41.5bb，輪到你。',
  question:'現在換你最後行動。把紅心 9 換成紅心 T，兩手都擋住一張 A。究竟有哪手牌會讓你改變決定？',
  feedback:'先找 BTN 自己的 ATo。小盲拿 A9o 時，這批牌讓你很頭痛。換成自己拿 ATo，不只少遇到一些，真遇上也能分到更多底池。',
  sections:[
    {title:'你第一次加到 7.5bb，有沒有打算把 30bb 放完？',paragraphs:[
      '你拿 A9o，原解約四成加到 7.5bb。這些牌碰到眼前這次全下，每次都棄。若一開始就推 30bb，EV 比棄牌少 0.664bb。',
      'ATo 一開始就有約 76% 直接推。少數加到 7.5bb 的部分，遇到 BTN 推每次都跟。加到同一個尺寸，面對 BTN 全下時兩手牌卻有完全不同的打算。',
      '再看 55，最初約 31% 加到 7.5bb，現在也是每次都跟。連第一次只有約 1.39% 加到 7.5bb 的 87s，真走到這裡也會跟注。'
    ],chart:chart('CO 開、BTN 平跟，小盲拿到這手牌有多常加到 7.5bb？',()=>byHand(
      ['A9o','ATo','55','87s'],h=>rate(small,'R7.5',h)),
    '第一輪的加注率。87s 到下一輪只剩約 0.056 組，別因為後來會跟，就拿它經常加注。','raise')},
    {title:'這一次，算完價格就可以直接比較權益',paragraphs:[
      '你已經放了 7.5bb。要跟到 30bb，只需再補 22.5bb。底池變成兩家各 30bb、CO 留下 2bb、大盲和前注各 1bb，共 64bb。',
      '沒有人還能加注，也沒有邊池。拿 22.5bb 除以 64bb，打平需要 35.16% 權益。就算你判斷自己大部分時候會輸，仍有可能值得跟。',
      '把 BTN 先平跟、現在改推的每手牌依組數加權，扣掉跟你撞牌的花色，估計單挑權益。A9o 約 34.84%，差一點才夠。ATo 約 40.14%，已經超過門檻將近 5%。'
    ],chart:chart('小盲跟 BTN 全下，打平門檻和實際對這段範圍的權益估計',()=>[
      ['打平需要',percent(22.5/(nodes[vsButton].pot+22.5))],
      ...byHand([...lowAces,'55'],h=>percent(jam(button,h).eq))
    ],'平手各分一半。只用 BTN 全下的逐手明細，暫時不利用其他人的棄牌資訊。')},
    {title:'面對同一個 BTN，為什麼少遇到 1.32 組 ATo？',paragraphs:[
      'BTN 的 ATo 第一次約 83.35% 平跟，等大盲和 CO 都棄牌，約 79.5% 推。十二種花色搭配，這樣走到最後有約 7.95 組。',
      '你拿 A♠️9❤️，對手剩三張 A，每張各配三張不同花色的 T，還有九種搭配。把 7.95 組乘上十二分之九，約 5.96 組。',
      '你改拿 A♠️T❤️，除了擋掉黑桃 A，也擋掉紅心 T。A🔷T❤️、A☘️T❤️ 兩種都不能用了。A♠️T❤️ 已經扣過，不能扣第二次。九種剩七種，加權後約 4.64 組。'
    ],chart:chart('扣掉小盲的底牌，BTN 全下還有幾組 ATo 和 AJo？',()=>['ATo','AJo'].flatMap(h=>
      lowAces.map(hero=>['你拿 '+hero+'，看 '+h,round(mass(button,'RAI',h,hero),2)])),
    '拿 9 或 T 都不會擋到 J，所以兩次看到 AJo 的組數相同。','jam',' 組')},
    {title:'真碰上 ATo，又能拿回多少？',paragraphs:[
      '你拿 A9o 對 ATo，攤牌權益約 27.83%。換成兩邊都拿 ATo，兩邊平均各拿一半。大多數時候平分，偶爾有一方靠花色獨贏。',
      '要看這批 AT 影響多大，可以做個假設。把 BTN 推的 ATo、ATs 都暫時拿掉，其他牌照原來的比例留下，分母也拿掉同一批組合。',
      '這樣一算，A9o 的權益從 34.84% 升到 36.92%，ATo 卻從 40.14% 降到 38%。兩手原本差了 5.30%，現在只差 1.08%。'
    ],chart:chart('若 BTN 改成完全不用 AT 推，小盲的估計權益怎麼變？',()=>[
      ...lowAces.map(h=>[h+'，原本',percent(jam(button,h).eq)]),
      ...lowAces.map(h=>[h+'，拿掉 AT',equityWithout(jam(button,h),['ATo','ATs'])])
    ],'這是固定其餘手牌的試算。實戰只看到一次對手平跟 AT，還不能推定他從不會再推。')},
    {title:'如果踢腳只有 7，同花還有用嗎？',paragraphs:[
      '小盲拿 A7o 和 A7s 都擋一張 7，BTN 的 77 都從六種花色搭配剩三種，加權後約 2.27 組。對手的 ATo 也同樣剩約 5.96 組。',
      '遇到 AJo，A7o 只有約 27% 權益。A7s 還能靠兩張同花底牌做成同花，權益約 32%。算進所有推的牌，A7s 能到約 36.49%，比需要的 35.16% 高一點。',
      '再看 87s。BTN 推的 AJo 和 ATo 很多，你拿 87s，至少兩張底牌都跟這兩手不同點數。單挑這兩手，87s 各有約 41% 權益，反而高過 A9o。'
    ],chart:chart('同樣面對 BTN 推回來，小盲對整段牌的估計權益',()=>byHand(
      ['A7o','A7s','87s'],h=>percent(jam(button,h).eq)),
    'A7s 和 87s 的數字都只適用於已經加到 7.5bb、現在遇到全下的決定。')},
    {title:'那 55 為什麼能多賺六個大盲以上？',paragraphs:[
      '你拿 55，遇到 BTN 的 66、77 都只有約 19% 權益。兩手加起來約 6.72 組。再看 BTN 的 AJo 和 ATo，兩手相加接近二十組，你卻各有約 54% 權益。',
      '只看最怕的兩手，會覺得 55 被壓得很慘。把每一手都乘回推進來的組數，55 對整段約有 46.23%。即使沒有五成，也比跟注需要的權益高了 11% 左右。',
      '現在換你坐 BTN 拿這手 55。大盲棄牌、CO 跟到 7.5bb，你推 30bb 比棄牌少賺約 4.26bb。換回小盲跟眼前的全下，反而多賺約 6.70bb。誰放了多少、還剩幾家、強牌從哪一輪進來，都換了。'
    ],chart:chart('小盲拿 55 時，BTN 這四手推進來的組數',()=>byHand(
      ['AJo','ATo','66','77'],h=>round(mass(button,'RAI',h,'55'),2)),
    '這四手都不帶 5。每手要先平跟開池、再對小盲全下，才計入圖裡。','jam',' 組')},
    {title:'只差一點點的 A9o，最後看哪個數字？',paragraphs:[
      '直接拿 34.84% 乘上 64bb，扣掉 22.5bb，約少賺 0.20bb。原解跟注比棄牌少 0.399bb，方向一樣，金額沒有完全對上。',
      '剛才只替 BTN 配牌，沒有把 CO 開到 2bb 又棄牌、其他人也都棄牌透露的資訊放回去。逐手資料還有四捨五入，權益也來自另外的單挑模擬。不能把約 0.20bb 的落差全算成某一家棄牌的效果。',
      '原解小盲約 23.63% 棄牌。能逐手核對的約 9.30 組棄牌裡，A9o 就有約 4.90 組，A7o 約 4.32 組。單是這兩手，幾乎就占滿了小盲願意棄掉的牌。'
    ],chart:chart('回到原解，小盲補 22.5bb 比棄牌多賺多少？',()=>byHand(
      [...lowAces,'A7o','A7s','87s','55'],h=>callEV(vsButton,h)),
    '正數代表跟注較好。A9o 和 A7o 都棄，ATo 和 55 都跟，A7s 也幾乎每次跟。','call','bb')}
  ],
  transfer:'若你在小盲拿 A9o，CO 只跟到 7.5bb，BTN 再全下，還能拿剛才的 34.84% 比價格嗎？',
  resolution:'不能。CO 還能再跟，BTN 推的牌也變了。光是 ATo，從原先約 7.95 組變成零。得先換成這次的推牌範圍，再考慮 CO 可能加入。',
  rule:'最後一家跟注全下，先算還要補多少，再找對手哪幾手最常推。換一張踢腳時，把少遇到的組數、真遇到時的攤牌權益分開檢查。'
};

export const squeezeThirdAction=[nines,aceQueen,fives,aceTen,aceNine];
