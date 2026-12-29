import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {familyBoards} from '../../family-compare.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';

const depths=[20,30,50],ends=[20,50];
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);

// A family selects one physical flop. Its report averages never enter a chart.
function street(family){
  const {board,label}=familyBoards.find(b=>b.id===family);
  const bb=d=>'c'+d+'-BTN-'+board;
  const btn=d=>bb(d)+'-X';
  return {family,label,bb,btn};
}

const wet=street('aceWet'),dry=street('aceDry');
const j88=street('pairLow'),qq6=street('pairHigh'),kkk=street('trips');
const spades=street('mono'),rainbow=street('king');
const j97=street('gap2'),t87=street('gap1'),kt5=street('broad');
const j53=street('jack'),nines=street('small'),run=street('run');
const facing=spades.btn(30)+'B';

function series(label,seat,read,levels=depths){
  return levels.map(d=>[label+' · '+d+'bb',read(seat(d))]);
}

function lesson(key,combo,boards,{tags,sections,...text},role='ip',extra=[]){
  const {family}=boards[0],focus=handClass(combo);
  const order=role==='ip'?['btn','bb']:['bb','btn'];
  const nodeIds=boards.flatMap(b=>order.flatMap(seat=>depths.map(b[seat]))).concat(extra);
  const flopStudy={axis:'board',spot:'c20-BTN',family,role,hand:focus,combo};
  return {...text,id:'flop-depth-'+key,tags:['Chip EV','SRP','BTN','BB','20bb','30bb','50bb',...boards.map(b=>b.label),...tags],
    nodeIds,spectrum:nodeIds[0],focus,flopStudy,
    sections:[{...sections[0],followCombo:combo},...sections.slice(1)]};
}

// Use the actual price relative to the pot. Include jams in total and larger bets.
const bet=(combo,band='all')=>id=>{
  const {actions,pot}=nodes[id];
  const hand=combo&&suitDecision(id,combo);
  return pct(actions.reduce((sum,a,i)=>{
    if(a.code==='X')return sum;
    const size=!a.jam&&Number(a.code.slice(1))<=.4*pot?'small':'large';
    if(band!=='all'&&size!==band)return sum;
    return sum+(combo?hand.freq[i]:a.freq);
  },0));
};
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const frequency=(combo,code)=>id=>pct(suitDecision(id,combo).freq[index(id,code)]);
const equity=combo=>id=>pct(suitDecision(id,combo).equity);
const small={20:'R1.1',30:'R1.15',50:'R1.2'};
const half={20:'R3',30:'R3.15',50:'R3.35'};
const large={20:'R4.55',30:'R4.75',50:'R5.05'};
const gain=(combo,move,base='X')=>id=>{
  const {ev}=suitDecision(id,combo);
  const value=choice=>ev[index(id,typeof choice==='string'?choice:choice[nodes[id].depth])];
  return round(value(move)-value(base),4);
};

// The visible suit table omits reach below 0.005. These are estimates of
// the opponent's checked combinations, after removing both known hole cards.
const checked=(hero,keep,share=false)=>id=>{
  const x=index(id,'X');
  let total=0,part=0;
  for(const {combo,reach,freq} of suitDecisions(id)){
    if(hero.includes(combo.slice(0,2))||hero.includes(combo.slice(2)))continue;
    const weight=reach*freq[x];
    total+=weight;
    if(keep(combo))part+=weight;
  }
  return share?pct(part/total):round(part);
};
const jackOnly=c=>c.includes('J')&&!c.includes('8');
const sixOnly=c=>c.includes('6')&&!c.includes('A')&&!c.includes('4')&&handClass(c)!=='66';
const twoRanks=(...keys)=>c=>keys.includes(handClass(c).slice(0,2));

export const flopDepthLessons=[

  lesson('tens','ThTd',[wet,dry],{
    title:'A64 拿 TT，短碼常打半池，深碼怎麼改打小了？',
    tags:['下注尺寸','薄價值'],
    holding:'ThTd',
    intro:'8 人桌對稱碼量，BTN 拿 T❤️T🔷 開池，只有 BB 跟注。翻牌 A❤️6🔷4❤️，BB 過牌。20bb 這手有 97% 打 3bb，超過半池。到了 50bb，光是 1.2bb 和 2bb 這兩種小注就占了九成五以上。',
    question:'同樣怕 QJ 免費看到轉牌，為什麼後手越多，反而打得越小？',
    feedback:'先把對手的牌分成三段。拿到 A，現在贏 TT。只有一對 6，想再補一張。拿著 QJ，雖然連一對都沒有，卻有機會趕上來。調整下注尺寸時，這三段受到的影響不同。',
    sections:[
      {title:'先把打不打和打多少分開',paragraphs:[
        '三桌分別開到 2、2.1、2.3bb，翻牌底池是 5.5、5.7、6.1bb。把所有尺寸加起來，T❤️T🔷 在這三桌都至少有 99.8% 下注。真正要調整的是對手跟注後要投入多少籌碼才能看轉牌。',
        '圖裡把超過 40% 底池的尺寸加起來，分母仍是拿到這組 TT 的所有決策。再放進 A🔷6♠️2❤️ 對照。換成彩虹面，20bb 還是常打大，50bb 則改用更多小注。',
        '這裡各取一張代表翻牌。兩張牌面同時改了花色和最低的點數。A64 讓 75 可以等 3 或 8 成順，A62 上的 75 卻只靠一張轉牌做不出順子。兩張翻牌有相近的深度變化，選尺寸的理由仍要各自檢查。',
      ],chart:chart('T❤️T🔷 打超過 40% 底池的頻率',()=>[
        ...series('A62',dry.btn,bet('ThTd','large')),...series('A64',wet.btn,bet('ThTd','large'))],
        '20bb 在兩張翻牌都超過九成。50bb 的聽花面只剩約 4%，連有同花聽牌可以拿價值，也沒有讓大注變成首選。','raise')},
      {title:'打出去之前，BB 手上哪一對比較多？',paragraphs:[
        '回到 A❤️6🔷4❤️。扣掉 T❤️ 和 T🔷，把逐花色表裡每一組大盲底牌的到達權重乘上過牌率，最後除以所有過牌的權重。這張表只列權重至少 0.005 組的底牌，圖中的比例是估計值。',
        '把所有帶 A 的牌放一邊，再挑出只有一對 6 的牌，排除 A6、64 和 66。20bb，後者的占比是前者的兩倍多。到 50bb，兩段已經快一樣大。這是 BB 過牌時的組成，尚未面對 TT 的下注。',
        '例如 BB 拿 7☘️6☘️，若小注願意跟注、大注就棄牌，打大注就會錯過向它拿價值的機會。換成 A🔷8♠️，即使兩個尺寸都願意跟注，TT 打大注卻只會讓自己在落後時多輸一些。深碼一開始碰到 A 的機會就高了，尺寸更值得仔細挑。',
      ],chart:chart('指定 TT，BB 過牌範圍內各占多少',()=>[
        ...series('帶 A',wet.bb,checked('ThTd',c=>c.includes('A'),true)),...series('一對 6',wet.bb,checked('ThTd',sixOnly,true))],
        '一對 6 的占比只差約 1%。帶 A 的牌卻接近翻倍，深碼多打一筆錢時要重新估計自己還領先多少跟注。')},
      {title:'打大注時，AK、KK 和 QJ 各在賺什麼？',paragraphs:[
        '假設大盲拿 A8。A♠️K🔷 希望他跟注，T❤️T🔷 卻很怕碰上這一段。大盲換成 QJ，TT 若能讓他棄牌就少躲六張高牌，K🔷K☘️ 卻連對手下一張配到 Q 或 J 都還領先。',
        '再站到 BTN 拿 Q🔷J🔷 的位置。大盲若棄牌 K high，你直接贏到一個原本落後的池。被一對 6 跟，還可以追高張，轉牌是方塊又能多聽一門花。20bb 它很常和 AK 用相近的大尺寸。',
        '50bb 的 AK 仍然比 QJ 常打大。把所有高張都跟著頂對放大，容易讓自己拿著沒中的牌，被對手挑出一批 Ax 和好聽牌跟到轉牌。',
      ],chart:chart('A64，三手牌打超過 40% 底池的頻率',()=>[
        ...series('AK',wet.btn,bet('AsKd','large'),ends),...series('KK',wet.btn,bet('KdKc','large'),ends),
        ...series('QJ',wet.btn,bet('QdJd','large'),ends)],
        '20bb 最少打大的反而是 KK。它既沒有 AK 那麼多可以價值下注的對象，也沒有 QJ 那麼需要對手棄掉一手更大的牌。','raise')},
      {title:'漏掉第一槍，跟打錯大小，哪個代價比較高？',paragraphs:[
        '20bb 打 3bb 被跟，轉牌底池 11.5bb，後手 15bb。有效後手除以底池，叫做 SPR，現在約 1.30。50bb 若打相近比例的 3.35bb 被跟，底池 12.8bb，後手 44.35bb，SPR 還有 3.46。',
        '碰到這麼多後手，TT 想先下注拿價值，還得考慮轉牌遇到加注、紅心或高張時願意再跟注多少。圖中改看各打法相對過牌多賺幾個大盲，小注約 20% 底池，另一個尺寸約五成半池。',
        '20bb 兩個尺寸都比過牌多賺兩成多個大盲，彼此差約 0.01bb。50bb 三個選擇差距很薄，排序也可能受收斂誤差影響。短碼先把這一槍找回來，比硬記兩個尺寸各用幾成更重要。',
      ],chart:chart('A64，TT 下注的 EV 減掉過牌 EV',()=>[
        ...series('兩成',wet.btn,gain('ThTd',small)),...series('五成半',wet.btn,gain('ThTd',half))],
        '50bb 即使仍幾乎全打，最小注只比過牌多約 0.004bb。頻率接近全打，也可能只是兩個選擇的估值很接近。','raise','bb')},
    ],
    rule:'拿中間的一對選尺寸，先把會跟注的弱對、能反超的高張和已經領先自己的頂對分開。再算被跟後還要打多大的池。',
    transfer:'如果 BB 連普通的 6x 都願意跟半池呢？',
    resolution:'TT 可以多向一批弱對價值下注。但還得看他會不會用強聽牌加注、到轉牌又怎麼打。這三桌連開池尺寸和翻前範圍都不同，不能只改 SPR 就直接搬一整套下注頻率。',
  }),

  lesson('house','JdJc',[j88,qq6,kkk],{
    title:'J88 翻到最大的葫蘆，慢打一街會少賺多少？',
    tags:['葫蘆','慢打'],
    holding:'JdJc',
    intro:'BTN 拿 J🔷J☘️，翻牌 J❤️8❤️8🔷。BB 過牌，這時候最想看到他拿什麼？如果是 A♠️8♠️，當然想馬上開始價值下注。來的是 Q❤️T❤️，或許可以等他補到紅心或 9 再打。',
    question:'同樣有機會等到對手補成第二大的牌，為什麼 20bb 幾乎全過，50bb 卻很少過？',
    feedback:'慢打有兩筆帳。多給對手一張牌，可能換到一筆現在收不到的跟注。少一次自己開價的機會，也可能讓原本願意跟大注的牌，最後只跟了兩次小注。',
    sections:[
      {title:'先把被反超的風險固定住',paragraphs:[
        '把雙方現在的牌發到河牌，不考慮途中棄牌，J🔷J☘️ 分到的底池在三個深度都約 99.3%。BB 拿 Q❤️T❤️ 補到普通同花還是落後。偏偏有一張 9❤️，讓他湊成 8 到 Q 的同花順，直接反超。另一個例外是 A♠️8♠️ 再中一張 8，變成四條。',
        '圖裡上半段是 BTN 在 BB 過牌後的整體下注頻率，下半段只看這一組 JJ。20bb 全範圍還有六成多會下注，JJ 卻幾乎完全留在過牌。光看整體策略，很容易把這一手放錯邊。',
        '同一桌拿 A♠️8♠️ 幾乎次次下注。它還能向對手的 J 拿價值。若轉牌再掉 J，原本落後的 J7 反而用 J 滿 8 贏過自己的 8 滿 J。過牌這邊則有能夠放心等的 JJ，還有想控制底池的 TT。',
      ],chart:chart('J88，BB 過牌後的 BTN 下注頻率',()=>[
        ...series('全範圍',j88.btn,bet()),...series('JJ',j88.btn,bet('JdJc'))],
        '深碼 JJ 逐漸跟上整體的下注節奏。三桌的攤牌權益都一樣高，這裡要找的差別是如果少下一街，後面還要打多大。','raise')},
      {title:'拿走兩張 J，還有多少頂對能跟注？',paragraphs:[
        '先拿 9🔷9☘️ 當對照。公共牌一張 J，另外三張都可能在 BB 手裡。換成 J🔷J☘️，對手只能拿 J♠️。像 J♠️7🔷 還在，J☘️7🔷、J🔷7🔷 都消失了。',
        '用逐花色表裡到達權重至少 0.005 組的牌，排除撞牌後，將每組權重乘上過牌率。只算帶 J 又沒帶 8 的牌，排除已經有葫蘆的 J8。結果能估計還有多少 J，不能當成跟注數。',
        '50bb 拿 JJ，這一段甚至比短碼更少。深碼卻更願意打，表示「擋住可能跟注的頂對」只能解釋慢打的好處，還得把少打一街的成本算進來。',
      ],chart:chart('BB 過牌後還有幾組帶 J、不帶 8 的牌',()=>[
        ...series('拿 99',j88.bb,checked('9d9c',jackOnly)),...series('拿 JJ',j88.bb,checked('JdJc',jackOnly))],
        '同一深度，JJ 都會移走約三分之二的這類牌。阻擋效應一直都在，沒有隨著深度反轉。',null,' 組')},
      {title:'換一種葫蘆，還敢等嗎？',paragraphs:[
        '翻牌換成 K❤️K🔷K☘️。手上同樣是 JJ，又是葫蘆。大盲拿 A♠️8❤️，轉牌只要來 A 就會變成 K 滿 A，贏過你的 K 滿 J。Q♠️9♠️ 也可以靠一張 Q 反超。',
        '再換成 Q❤️Q🔷6❤️。JJ 只剩兩對，遇到 Q♠️9♠️ 已經落後，卻還能向 A🔷6♠️ 拿價值。假如 BB 棄掉帶 K 的高牌，也省去轉牌掉 K 才開始猜的麻煩。',
        '兩張翻牌的 JJ 都常下注。三條面上，高張只用一張牌就可能反超。回到 J88，沒對子的高張就算轉牌中 A 或 K，往往只是更願意跟注。',
      ],chart:chart('固定 J🔷J☘️，換成 QQ6 和 KKK 的下注頻率',()=>[
        ...series('QQ6',qq6.btn,bet('JdJc')),...series('KKK',kkk.btn,bet('JdJc'))],
        '20bb 的兩種葫蘆幾乎做出相反決定。想慢打時，可以先找一張能讓對手改善、自己仍大幅領先的轉牌。','raise')},
      {title:'把少掉的一街換算成下注尺寸',paragraphs:[
        '假設翻牌雙方過牌，轉河各打一樣比例，BB 兩次都只跟。轉牌打滿池被跟，底池變三倍，河牌再打滿池，兩次合計投入原底池的四倍。',
        '20bb 翻牌後手 18bb，底池 5.5bb，兩街都不用打到滿池就能打完。50bb 後手 47.7bb，底池 6.1bb，兩次滿池也只能放進 24.4bb。若兩街要打完，每街大約得打 1.54 倍池。',
        '這只是算出還需開多高的價，BB 未必照跟。再看原解，J88 先打 20% 底池的 EV 差由負轉正，符合深碼需要多一街的解釋。KKK 在短碼就已經有明顯的下注收益。',
      ],chart:chart('JJ 打 20% 底池的 EV 減掉過牌 EV',()=>[
        ...series('J88',j88.btn,gain('JdJc',small),ends),...series('QQ6',qq6.btn,gain('JdJc',small),ends),
        ...series('KKK',kkk.btn,gain('JdJc',small),ends)],
        'J88 下注頻率差了近 90%，但 20% 底池和過牌的差距兩桌都在 0.05bb 內。KKK 少打一槍更值得優先檢查。','raise','bb')},
    ],
    rule:'慢打前先想對手能補成哪種第二大牌，再看剩下兩街要打多大才能打光，對手拿這些牌還願不願意跟。',
    transfer:'如果對手碰到過牌很常自己下注呢？',
    resolution:'讓他拿弱牌主動下注，等待就多了一層好處。還得分清楚他願意自己打小注，或是也能跟得住你的加注。這兩件事對深碼能從對手身上拿多少價值差很多。',
  }),
  lesson('spade','QdQc',[spades,rainbow],{
    title:'K72 上拿 QQ，帶 Q♠️ 時能多向哪些牌拿價值？',
    tags:['同花阻擋','被跟後權益'],
    holding:'QdQc',
    intro:'BTN 拿 Q🔷Q☘️，BB 跟注後在 K♠️7🔷2❤️ 過牌。如果他只有一對 7，現在先收一點錢很合理。把 7 和 2 都換成黑桃，點數一張沒變，同樣的打算就難多了。',
    question:'對手拿一對 7 願意跟，為什麼還要在意他手上另一張的花色？',
    feedback:'在 K♠️7♠️2♠️ 上，BB 拿 8☘️7🔷，要再補一張 7 或 8 才能靠對子超車。換成 A♠️7🔷，能贏的轉牌一下多了整門黑桃。兩手都是中對，但能向較弱的牌拿幾街價值，差別很大。',
    sections:[
      {title:'深碼時，兩張 K72 往不同方向走',paragraphs:[
        '先把手裡兩張 Q 的花色固定住。圖裡是 BB 過牌後，這一組 QQ 使用所有下注尺寸的總和。彩虹面到了 50bb 常常打，同花面到了 50bb 卻有九成以上過牌。',
        '在彩虹面上，拿 Q🔷Q☘️ 面對 BB 的過牌範圍，三桌攤牌權益都在 78% 左右。K 以下的口袋對、只有一對 7 的牌，通常要補到少數幾張牌才能反超。',
        '換回同花面。20bb 打 1.8bb，約 33% 底池，被跟後轉牌後手 16.2bb，底池 9.1bb。50bb 打 2bb 被跟，後手還有 45.7bb，底池 10.1bb。碰上第四張黑桃，再被對手打大，沒有黑桃的 QQ 要承受的壓力差很多。',
      ],chart:chart('Q🔷Q☘️ 在兩張 K72 的下注頻率',()=>[
        ...series('彩虹',rainbow.btn,bet('QdQc')),...series('同花面',spades.btn,bet('QdQc'))],
        '同樣從 20bb 加深到 50bb，彩虹面多打約 20%，同花面卻少打四十多個。先確認有哪些弱牌能繼續，才看深度。','raise')},
      {title:'Q♠️ 同時改變兩邊的牌',paragraphs:[
        '先改變 BTN 的 outs。大盲拿 J♠️T❤️，轉牌 4♠️ 讓他成花，Q🔷Q☘️ 已經落後。自己改拿 Q♠️Q☘️，這張 4♠️ 反而讓你成為較大的同花。可惜大盲若是 A♠️8❤️，還是他贏。',
        '再看 BB 能有什麼。自己拿走 Q♠️，他就少了 Q♠️J♠️ 這種現成的同花，也少了 Q♠️J❤️ 這種一張黑桃的聽牌。圖中已經扣掉對撞的牌，再把剩餘對手依照權重算進來。',
        '這兩個效果同時出現。三桌多一張 Q♠️，攤牌權益都多了將近 20%。能放心向較弱的黑桃拿價值，和只能盼望轉牌別掉黑桃，差別就在這裡。',
      ],chart:chart('同花面，兩組 QQ 對 BB 過牌範圍的權益',()=>[
        ...series('沒黑桃',spades.btn,equity('QdQc')),...series('有 Q♠️',spades.btn,equity('QsQc'))],
        '把底牌換一張花色，權益的改變遠大於把籌碼從 20bb 加深到 50bb。用六組 QQ 的平均來學，會把兩種處境混在一起。')},
      {title:'下注以後，原本的領先還剩多少？',paragraphs:[
        '這裡只取 30bb，BTN 打 1.9bb 的實際回應。BB 拿 J🔷9☘️ 會棄牌，拿 A♠️8❤️ 會跟。拿 J♠️8♠️ 已經成花，大約七成二仍然只跟。跟注裡同時有想再看一張的牌和很強的成牌。',
        'BB 用來跟注、加注的牌分兩批算。對每一組合法對手，把剩下 990 種轉河都發完，平手各拿一半，再按對手到這個動作的權重平均。顯示的是 BTN 的勝算，沒有算之後還要放多少錢。',
        '沒黑桃時，對整批過牌有 64% 左右，被跟卻只剩約 49%。這組 QQ 本來就只有 1.2% 打這個尺寸。有 Q♠️ 時約四分之一會打，被跟還接近 75%。這些回應只適用這一桌的這個下注尺寸。',
      ],chart:chart('30bb 打 1.9bb，QQ 對各回應的權益',()=>[
        ...['QdQc','QsQc'].flatMap((combo,i)=>{
          const r=replyEquity(facing,combo),label=i?'有 Q♠️':'沒黑桃';
          return [[label+' · 跟',pct(r.call.equity)],[label+' · 加',pct(r.raise.equity)]];
        })],
        '有 Q♠️ 即使遇到加注，也比沒黑桃被跟還有更多權益。這足以解釋為何兩手承受壓力的能力不同，還不能決定該怎麼回加注。')},
      {title:'有大黑桃，可以直接把尺寸放大嗎？',paragraphs:[
        '50bb 的同花面，A♠️K🔷 有頂對和最大同花聽牌，接近九成會打。9❤️8❤️ 沒中又沒黑桃，也有約九成一會打，能讓一些更大的高張棄牌就很有價值。Q🔷Q☘️ 留著過牌，反而能贏這些高張。',
        '多了 Q♠️，50bb 的 QQ 有七成七會打，主要集中在 20% 底池。現在把 20% 底池換成 80% 以上底池，看看多打這筆錢會不會更賺。',
        '兩組 QQ 放大都比小注少賺。就算夠強能向小黑桃拿價值，也要考慮價格提高後還會留下幾個 7、幾張較小的黑桃。這裡沒有 80% 底池的回應解，不能把小注的跟注組成直接搬過去。',
      ],chart:chart('同一組 QQ，80% 以上底池的 EV 減掉 20% 底池',()=>[
        ...series('沒黑桃',spades.btn,gain('QdQc',large,small)),...series('有 Q♠️',spades.btn,gain('QsQc',large,small))],
        '三個深度裡，沒黑桃放大都損失更多。有 Q♠️ 能多打小注，並沒有讓大注贏過小注。','raise','bb')},
    ],
    rule:'同花面要先查兩件事。第四張同花落地，原本願意跟注的弱牌還落後你嗎？你的同花牌會移走哪些強牌和聽牌？',
    transfer:'遇到喜歡拿小黑桃一直跟的對手呢？',
    resolution:'有 Q♠️ 的 QQ 更有理由先下注拿價值。手裡沒有黑桃，碰到的又多是 A♠️、J♠️ 之類的高張時，先估被跟以後還有幾張安全轉牌，再決定願意打多少。',
  },'ip',[facing]),
  lesson('gaps','QcTc',[j97,t87,kt5],{
    focusByNode:{'c30-BTN-Jh9d7c-X-vs-R1p15':'Q9o'},
    title:'J97 的 QT 雙頭順，何時值得放棄免費的轉牌？',
    tags:['雙頭順','拿價值'],
    holding:'QcTc',
    intro:'翻牌 J❤️9🔷7☘️，BTN 拿 Q☘️T☘️，BB 過牌。手上有八張牌能補到最大的順子，還有機會連中兩張梅花。主動打一槍，被跟也有不少好牌能繼續。',
    question:'如果這就是拿強聽牌下注的理由，為什麼 20bb 的 QT 接近九成會過牌？',
    feedback:'有位置，對手又過了，已經可以免費看轉牌。下注得多賺到一些東西，才值得冒著被加注的風險。先拿兩張都可能撞上順子的翻牌，比較這手 QT 現在想收誰的錢。',
    sections:[
      {title:'把一手雙頭順換成頂對',paragraphs:[
        '在 J97，大盲拿 J🔷6🔷，我們只是一手 Q high。轉牌來 K，能用 9、T、J、Q、K 成順。掉 8，則是 8 到 Q 的順子，連大盲原本拿 T♠️8🔷 的順子都反超。',
        '翻牌改成 T❤️8🔷7☘️。我們現在有頂對，BB 拿 9♠️8☘️ 還落後，卻有一對加雙頭順。轉牌來 J 或 6 都讓他成順，來 9 或 8 也能超車。如果他願意跟，現在就有一批值得讓對手跟注的牌。',
        '20bb 在 J97 拿 QT 過牌，還能讓對手的弱 J 陪自己看轉牌。T87 的 QT 已經領先很多想繼續的牌，三個深度都幾乎全打。先分出是在追趕，還是怕對手追上來。',
      ],chart:chart('同一組 Q☘️T☘️，BB 過牌後的下注頻率',()=>[
        ...series('J97',j97.btn,bet('QcTc')),...series('T87',t87.btn,bet('QcTc'))],
        '20bb 兩張翻牌相差近 90%。50bb 兩邊都常打，還是得分清楚哪邊想讓一對棄牌，哪邊希望一對跟注。','raise')},
      {title:'對手明明有更多順子，怎麼反而常打？',paragraphs:[
        'J97 只怕 T8 這一種現成順子。手裡的 T☘️ 擋掉四組 T8，30bb 的十六組降成十二組。20bb 大盲的逐花色表只見不同花 T8，先從十二組起算，被 T☘️ 擋掉三組，剩九組。',
        'T87 則有 J9 和 96 兩種。Q☘️T☘️ 一張都沒擋到。圖中只保留大盲翻牌到達權重至少 0.005 組的底牌，再扣撞牌、乘過牌率，算出過牌後大約還有幾組順子。',
        '在 T87，對手還有 8♠️7♠️ 這樣的兩對能贏 QT。不過，面對整個過牌範圍，QT 在這裡仍有約 73% 權益，J97 只有約 58%。碰上最上面那一段有多慘，跟能向中間多少牌拿價值，要分開估。',
      ],chart:chart('扣掉 QT，BB 過牌後還有幾組現成順子',()=>[
        ...series('J97',j97.bb,checked('QcTc',twoRanks('T8'))),...series('T87',t87.bb,checked('QcTc',twoRanks('J9','96')))],
        'T87 三桌都有較多順子，頂對照樣常下注。這是現有順子的組數，若要估計遇到加注的機率，還得知道總範圍和每組牌的回應。',null,' 組')},
      {title:'拿中對也能常打，但打多少？',paragraphs:[
        '換到 K❤️T🔷5❤️，Q☘️T☘️ 已經輸 K☘️8🔷，還能向 T♠️8🔷 拿價值。對手若是 Q❤️J❤️，有雙頭順加同花聽牌，雖然還沒成對，最不怕的可能就是你把池子做大。',
        '這時先看小注。把不超過 40% 底池的下注次數相加，除以拿到這組 QT 的全部決策。20bb 在 KT5 常常打小，J97 則幾乎不用小注。到了 50bb，J97 新增加的下注大多落在小注。',
        '回到 20bb 的 J97，T♠️8♠️ 成順幾乎全打，6❤️5❤️ 只有掉 8 才能立刻成順，卻也有八成多會打。後者過牌只有 6 高，迫使對方棄牌一手較大的高張，本身就值得爭取。QT 還有 Q high 可以贏。',
      ],chart:chart('Q☘️T☘️ 使用 40% 底池以內小注的頻率',()=>[
        ...series('J97',j97.btn,bet('QcTc','small')),...series('KT5',kt5.btn,bet('QcTc','small'))],
        '看到 50bb 的小注很像，回頭看短碼才分得出差別。KT5 中對早就想向更弱的牌拿價值，J97 短碼還很願意等。','raise')},
      {title:'加深後，小注比過牌好多少？',paragraphs:[
        'J97 如果打 20% 底池被跟，20bb 轉牌後手 16.9bb，底池 7.7bb，還有約 2.2 倍池。50bb 後手 46.5bb，底池 8.5bb，還能打約 5.5 倍池。若轉牌中 K，深碼更有空間繼續向兩對價值下注。',
        '剛才先假設兩桌都有人跟。回到能查到大盲怎麼回應這筆小注的 30bb。你拿 Q☘️T☘️ 打 1.15bb，扣掉這兩張牌，大盲約 31.15% 棄牌。大盲若拿 Q♠️9☘️，中對還有 98.5% 跟，這一注很難逼走他。',
        '20bb 的 1.1bb 和 50bb 的 1.2bb 沒有同樣的回應明細，不能斷定深碼對手比較常棄牌。直接看 BTN 的 EV，打兩成底池和過牌在 30bb 已經非常接近，到了 50bb 才稍微領先。',
        '深碼 QT 的下注頻率增加很多，改打 80% 底池以上，EV 卻從未高於過牌。被跟注時想留著成順後的收益，也能用一筆很小的價格先爭取棄牌率。',
      ],chart:chart('J97，QT 各尺寸相對過牌的 EV 差',()=>[
        ...series('兩成',j97.btn,gain('QcTc',small)),...series('八成多',j97.btn,gain('QcTc',large))],
        '50bb 兩個尺寸跟過牌都只差約 0.004bb，細微排序可能受收斂影響。20bb 打大損失更明顯，先記住這個代價。','raise','bb')},
    ],
    rule:'有位置拿強聽牌，先找出會棄的較好牌、會跟的較差牌，再把這一槍的收益跟免費看轉牌比較。',
    transfer:'如果 BB 在 J97 翻牌就用一對加注呢？',
    resolution:'要重算下注後還能投入多少看轉牌、哪些成順張能贏他的加注範圍。免費看一張牌的選項變得更珍貴，也別照搬 T87 頂對的打法。',
  },'ip',['c30-BTN-Jh9d7c-X-vs-R1p15']),
  lesson('seven','7d6d',[j53,nines],{
    title:'拿 76 看後門花，哪張轉牌值得再打一槍？',
    tags:['後門花','轉牌計畫'],
    holding:'7d6d',
    intro:'BTN 的 7🔷6🔷 遇到 J🔷5❤️3❤️，手裡有個卡順，差一張 4。翻牌換成 9❤️7❤️3🔷，中了一對 7。大盲都過牌。終於有一手可以拿去攤牌的牌，應該比較敢下注了吧？',
    question:'同樣的深度，為什麼這一對 7 反而比 7 高更常過牌？',
    feedback:'先讓大盲拿 A♠️8☘️。J53 上讓他棄牌，7 高可以直接拿走一個原本落後的池。973 上他也棄牌，雖然省去被反超的機會，我們過牌本來就有機會贏他。少的那一筆，正是中對願意等的理由。',
    sections:[
      {title:'比較下注之前，先算過牌留住了什麼',paragraphs:[
        'J53 上，7🔷6🔷 對大盲整段過牌範圍的攤牌權益大約 35%。973 上則有 66% 左右。兩張牌面從 20bb 到 50bb，這些數字各自幾乎沒變。',
        '在 973 遇到 J🔷9☘️，現在落後。碰到 A high，現在領先。如果下注讓 A high 都棄牌，留下來的多是 9 和好聽牌，那這一對還有多少價值下注空間？這是判斷下注能否多賺的一種假設，還得有對手的回應才能驗證。',
        '同樣在 20bb，J53 拿 A♠️A🔷 超過九成會打，拿 T♠️8♠️ 也超過九成。前者想讓一對跟注，後者連一張紅心都沒有，趕走比 T 大的高張就有收穫。中間拿 8♠️8❤️ 反而有四成多過牌。',
      ],chart:chart('7🔷6🔷 在 J53 和 973 的總下注頻率',()=>[
        ...series('J53',j53.btn,bet('7d6d')),...series('973',nines.btn,bet('7d6d'))],
        '兩張翻牌加深後都更常下注，每個深度卻都是 7 高更常打。知道自己攤牌有利，還要看這份優勢能不能撐過對手的篩選。','raise')},
      {title:'同花連張，先數接下來還缺幾張',paragraphs:[
        '回到 J🔷5❤️3❤️。7☘️6☘️ 翻牌找不到梅花，就算轉河兩張都是梅花也湊不到五張。7🔷6🔷 已經能用到公共牌上的 J🔷，連來兩張方塊就能成花，這叫後門花。',
        '7❤️6❤️ 則只缺一張紅心。反過來，拿方塊等 4，4❤️ 能讓自己成順，也會讓對手的 8❤️6❤️ 成花。四張 4 的價值未必一樣。',
        '從梅花換成方塊，權益只多約 3%。到了 50bb，兩者的下注頻率卻從約 79% 拉到 95%。轉牌多出一批既能繼續順子聽牌、又能同花聽牌的牌，值得回頭看那些牌來了能做什麼。',
      ],chart:chart('J53，不同花色的 76 對 BB 過牌範圍的權益',()=>[
        ...series('梅花',j53.btn,equity('7c6c'),ends),...series('方塊',j53.btn,equity('7d6d'),ends),
        ...series('紅心',j53.btn,equity('7h6h'),ends)],
        '同一門花色從短到深幾乎沒變。真正的分界是這一張轉牌能不能直接補成同花，以及沒補成時還能追什麼。')},
      {title:'把 5🔷 放到 973 上試試看',paragraphs:[
        '翻牌 9❤️7❤️3🔷，自己拿 7🔷6🔷。假設下注被跟，轉牌是 5🔷。一對還在，河牌掉 4 或 8 都有順，方塊還能成花。對手如果拿 8❤️6❤️，這張 5🔷 卻已經讓他成順。',
        '換我們拿 8♠️8❤️，對手少了 8❤️6❤️ 和 T❤️8❤️ 這兩手強聽牌。自己有更大的一對，但轉牌 5🔷 既沒多出方塊聽牌，也無法靠一張 4 成順。拿走對手的聽牌，有時也少了可以跟注的牌。',
        '圖裡只看超過 40% 底池的下注，分母包含過牌。20bb 的 88 比 76 常打大，到了 50bb 順序反過來。深碼時可以多留意有機會在轉牌繼續施壓的中對。',
        '同樣的 973，轉牌把 5🔷 換成 5☘️，7🔷6🔷 仍能靠 4 或 8 補順，卻失去了補同花的機會。對手的 86 照樣成順。這時想再打，得更有把握能打掉較好的牌，或讓較弱的牌跟注。',
      ],chart:chart('973，76 和 88 打超過 40% 底池的頻率',()=>[
        ...series('7🔷6🔷',nines.btn,bet('7d6d','large')),...series('8♠️8❤️',nines.btn,bet('8s8h','large'))],
        '加深後 76 多打大，88 卻少打大。兩組牌的點數和花色都不同，這個對照提醒我們要查 outs，無法單獨量出後門花值多少。','raise')},
      {title:'多了可以接著打的牌，翻牌要先打多大？',paragraphs:[
        '假設直接打 80% 以上底池，只有 BB 跟。20bb 打 4.55bb，轉牌底池 14.6bb，後手 13.45bb，剩不到一個池。50bb 打 5.05bb，轉牌底池 16.2bb，後手 42.65bb，還有約 2.6 倍池。',
        '短碼在翻牌先打大注，對手繼續的範圍可能更強。自己原本想等一張好轉牌再打，這時卻得先想好，轉牌要不要把剩下的籌碼都推進去。回頭看 J53，20bb 用方塊 76 的下注全部都在小注。',
        '深碼打大和過牌的估值已經很近，微小正負可能受收斂影響。前面用 5🔷 演練的是 outs 和風險，沒有引用該轉牌的下注頻率。',
      ],chart:chart('7🔷6🔷 打 80% 以上底池的 EV 減掉過牌 EV',()=>[
        ...series('J53',j53.btn,gain('7d6d',large)),...series('973',nines.btn,gain('7d6d',large))],
        '20bb 在 J53 常比 973 更想下注，偏偏選太大又損失更多。決定哪些牌要下注後，還要算一算被跟注後，轉牌能打多大。','raise','bb')},
    ],
    rule:'看後門花時先指定一張轉牌。自己能多聽什麼，對方又會有哪幾手先補到？最後才決定翻牌值得先放多少錢。',
    transfer:'973 上改成轉牌 5☘️，還有一樣多理由繼續嗎？',
    resolution:'4 和 8 都還能讓你成順，方塊同花的機會已經消失，對手的 86 照樣成順。要再打，需要更多來自較好牌棄牌或較弱牌跟注的收益。',
  }),
  lesson('shove','Kd8h',[run],{
    focusByNode:{'c20-BTN-7d6c5c-vs-RAI':'AKo'},
    title:'765 大盲先動，為什麼 K8 敢推，最大的順子卻不推？',
    tags:['大盲先下注','全下','雙頭順'],
    holding:'Kd8h',
    intro:'BTN 開池，BB 拿 K🔷8❤️ 跟注。翻牌 7🔷6☘️5☘️，手上只有 K high 和雙頭順。20bb 的解在這裡有個很特別的動作，大盲把後手 18bb 直接推進 5.5bb 的底池。',
    question:'如果多了一門同花聽牌，甚至翻牌就是最大的順子，還要不要用同一個尺寸？',
    feedback:'先把位置換過來。前幾手是有位置的一方，對手一過牌就能自己決定要不要看轉牌。這次由大盲先動，過牌之後還可能面對下注。自己先開價，有時是想讓對手連這一槍都沒機會打。',
    sections:[
      {title:'先看哪一家主動下注',paragraphs:[
        '圖裡兩組數字都算下注，分母卻不同。BB 是拿到這張翻牌就先下注的頻率。BTN 那一排只看大盲過牌後，輪到 BTN 決定要不要打的局面。',
        '20bb 大盲有五成多先打，其中直接全下就占所有決策約 18%。50bb 卻有近 98% 先過。後面 BTN 差不多都打一半，碰到的過牌範圍早已換過一輪。',
        '拿 20bb 的 BB 來看，Q❤️J🔷 沒對也沒直接聽牌，會過牌。9♠️8🔷 已經是順子，也有六成多過牌。換到 BTN 拿 A♠️A🔷，看到過牌仍然選擇 check back。別把沒人先打當成沒人有牌。',
      ],chart:chart('765，BB 先下注與 BTN 面對過牌的下注頻率',()=>[
        ...series('BB 先打',run.bb,bet()),...series('BTN 打',run.btn,bet())],
        '20bb 大盲過牌不到一半，BTN 的約 49% 只適用那一半。若把兩排直接相加，就把原本輪不到 BTN 的局面也算進去了。','raise')},
      {title:'同一手 K high，30bb 全下的牌去了哪？',paragraphs:[
        'K🔷8❤️ 遇到 4 或 9 就成順。要小心 4☘️ 和 9☘️，BTN 的 A☘️Q☘️ 同時成花。要是轉牌掉 9，對方拿 T8，還能用 T high 順贏你的 9 高順。',
        '在 BB 還沒行動前，這手牌對 BTN 的攤牌權益三桌都在 49% 到 50% 附近。圖中只放過牌和約 33% 底池的小注，兩者加起來離 100% 有多遠，剩下的就是全下。',
        '30bb 大約一半過牌、一半打 1.9bb。假設被跟，後手 26bb，底池 9.5bb，還能根據轉牌決定要不要繼續打。50bb 的小注只剩 2.5%，幾乎都先看 BTN 的反應。',
      ],chart:chart('K🔷8❤️，BB 先過牌或打約 33% 底池',()=>[
        ...series('過牌',run.bb,frequency('Kd8h','X')),...series('小注',run.bb,bet('Kd8h','small'))],
        '20bb 兩排只加到 2.8%，另外 97.2% 全部直接推。到 30bb 這手已經不推，卻還有將近一半打小，繼續主動爭底池。',['call','call','call','raise','raise','raise'])},
      {title:'什麼牌最想現在就結束？',paragraphs:[
        '回到 20bb。A♠️7❤️ 有頂對，若能讓兩張高牌棄牌，可以少躲好幾張轉牌。K🔷8❤️ 若能趕走 A high，還能直接拿走原本落後的池。手裡的 8 也移走部分 98、84 和 88，這些都很難對付。',
        '只把 8❤️ 換成 8🔷，就多了後門方塊。這組 K8 有七成多過牌，剩下打小注。K☘️8☘️ 有雙頭順加同花聽牌，對整個 BTN 範圍約有 68% 權益，反而有七成多打小。',
        '拿 K🔷8❤️ 推 18bb，扣掉你手裡兩張牌，BTN 約 63.06% 棄牌。AKo 每次都棄，99 卻每次都跟。前者現在贏你的 K high，後者有超對，手上的 9 還擋掉兩張能幫你成順的牌。',
        '換大盲拿 9♠️8🔷。最大順子希望手下敗將再放錢，讓 AKo 這些高張直接棄牌很可惜。過牌或打小，對手才有機會用它們繼續。',
      ],chart:chart('20bb，BB 拿到這五手牌直接全下的頻率',()=>[
        ['A♠️7❤️',frequency('As7h','RAI')(run.bb(20))],['K🔷8❤️',frequency('Kd8h','RAI')(run.bb(20))],
        ['K🔷8🔷',frequency('Kd8d','RAI')(run.bb(20))],['K☘️8☘️',frequency('Kc8c','RAI')(run.bb(20))],
        ['9♠️8🔷',frequency('9s8d','RAI')(run.bb(20))]],
        '同樣堵住一張 8，三組 K8 的全下率從接近全推到零。單靠阻擋解釋不了這個差異，還得看打小或過牌能保留多少收益。','jam')},
      {title:'改成過牌，到底會少賺多少？',paragraphs:[
        '翻牌後手除以底池，20bb 約 3.27 倍，50bb 已經有 7.82 倍。假想一手被跟完全贏不了的牌，推 18bb 搶 5.5bb，對手棄牌率得超過約 76.6% 才有正收益。推 47.7bb 搶 6.1bb，門檻提高到約 88.7%。',
        '20bb 的 K🔷8❤️ 被跟還有 36.33% 攤牌權益。只有約六成三棄牌，仍然可能值得推。上面的門檻只用來看完全沒機會贏時的風險。再看原解，20bb 的 K🔷8❤️ 全下估值其實比過牌少 0.0037bb，這麼小的差距可能來自求解收斂。',
        '更需要避免的是看到 K8 能推，就把 K☘️8☘️ 一起推，或把這個選項帶到 50bb。前者在短碼已經少賺約 0.70bb，後者拿原本那組 K🔷8❤️ 也會損失超過 1bb。',
      ],chart:chart('大盲直接全下的 EV 減掉過牌 EV',()=>[
        ...series('K🔷8❤️',run.bb,gain('Kd8h','RAI')),...series('K☘️8☘️',run.bb,gain('Kc8c','RAI'))],
        'K🔷8❤️ 的短碼全下率很高，選過牌的估值卻幾乎相同。真正拉開代價的是換花色和加深後手。','jam','bb')},
    ],
    rule:'看到先手全下，先算要冒幾倍底池的風險，再分清楚哪些牌急著收池，哪些更希望留住對手下一筆錢。',
    transfer:'如果對手特別常跟注全下，應該先重新檢查哪一段？',
    resolution:'先看靠更大高張棄牌來獲利的 K high 聽牌。他若拿更多 A high 跟，你少了直接收池的機會。至於頂對能不能因此多價值下注，還要看多跟的究竟是高張、強聽牌，還是更好的成牌。',
  },'oop',['c20-BTN-7d6c5c-vs-RAI']),
];
