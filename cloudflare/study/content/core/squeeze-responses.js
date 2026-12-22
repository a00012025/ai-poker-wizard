import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from '../preflop/field-squeeze-evidence.js';
import {percent,versus} from './defence-ranges.js';

const byHand=(hands,read)=>hands.map(h=>[h,read(h)]);
const byDepth=(depths,read)=>depths.map(d=>[d+'bb',read(d)]);
const versusBlinds=(depth,read)=>['SB','BB'].map(seat=>[seat,read('sq'+depth+'-CO-BTN-'+seat)]);
const press=['raise','jam','raise','jam'];
const payOrJam=['call','jam','call','jam'];
const afterRaise=id=>id+'-raise-F';
const afterJam=id=>id+'-jam-F';
const lateSeat=d=>'sq'+d+'-LJ-HJ-BTN';
const smallSize={20:'R5',30:'R7.4',50:'R8.1'};

// A previous call or raise is already reflected in a player's reach at this decision.
function shareOf(group,hands){
  const part=group.kept.filter(a=>hands.includes(a.name)).reduce((sum,a)=>sum+a.w,0);
  return percent(part/group.weight);
}

const sixSpots=[
  'x-MTTMRonlyGeneral-12.0-F-F-F-F-R2-C-F',
  'x-MTTMRonlyGeneral-14.0-F-F-F-F-R2-C-F',
  'sq20-CO-BTN-BB',
  'x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-C-F',
  'sq30-CO-BTN-BB'
];
const sixSeats=['sq30-UTG+1-CO-BB','sq30-UTG+1-BTN-BB','sq30-CO-BTN-BB','sq30-CO-SB-BB'];
const cutoffJam=d=>'sq'+d+'-CO-BTN-BB-jam';

const sixes=withSqueezeStudy({
  slug:'sixes',focus:'66',tags:['12bb','14bb','20bb','25bb','30bb','CO','BTN','SB','BB','UTG+1','口袋對'],
  title:'大盲的 66，為什麼 12bb 跟、20bb 推、30bb 又跟？',
  aim:'固定開池者與平跟者，從兩家留下的大對子算到全下被接的代價',
  nodeIds:[...sixSpots,'c12-CO','d12-CO-BTN-2','c20-CO','d20-CO-BTN-2',
    cutoffJam(20),cutoffJam(30),cutoffJam(20)+'-F',cutoffJam(30)+'-F',
    sixSeats[0],sixSeats[1],sixSeats[3],'d30-CO-SB-2'],
  focusByNode:{'c12-CO':'TT','d12-CO-BTN-2':'AA','c20-CO':'TT','d20-CO-BTN-2':'AA',
    [cutoffJam(20)]:'ATo',[cutoffJam(30)]:'ATo',[cutoffJam(20)+'-F']:'55',[cutoffJam(30)+'-F']:'55',
    'd30-CO-SB-2':'77'},
  intro:'八人桌，大家都剩 12bb。CO 開到 2bb，BTN 跟，小盲蓋。大盲拿 6♠️6❤️，底池已經有 6.5bb。要是推完兩家都蓋，光這次收的籌碼就比原本碼量的一半多。',
  question:'為什麼大盲把六組 66 都留給平跟，等到 20bb 反而願意全部推進去？',
  feedback:'先算不推會怎樣。兩桌只要再補 1bb 就能去看翻牌，而且後面沒有人了。要說服自己推，得找出一個比這個跟注更賺的理由。',
  sections:[
    {
      title:'同一手牌，先看全下比跟注多賺多少',
      paragraphs:[
        '12bb 拿 66 跟注，從現在棄牌算起，平均可以多拿 0.75bb。推的期望值（EV）卻低於棄牌約 0.07bb。把兩個選項放在一起，推會少賺 0.82bb。',
        '到 20bb，平跟也更賺了，有 1.55bb。這次推進去卻有 2.10bb。平跟明明變好，最後一組都沒選到，因為全下的 EV 增加得更多。',
        '光從底池大小看不出來。12、14、20bb 三桌的開池都是 2bb，全桌前注合計 1bb，輪到大盲時每次都能搶同樣的 6.5bb。先回去看前兩家怎麼進來。'
      ],
      chart:chart('大盲拿 66，直接推減去平跟的 EV',()=>sixSpots.map(id=>[
        nodes[id].depth+'bb',gap(id,'66','RAI','C')]),
        '在零以上才是推比跟賺。25、30bb 的開池換成 2.1bb，大盲也多了一個非全下加注的選項。',null,'bb')
    },
    {
      title:'前兩家各有多少牌已經把 66 壓住了？',
      paragraphs:[
        '12bb 的 CO，約 24% 直接全下，開到 2bb 的只剩 7%。這一小段還保留全部 JJ 到 AA。大盲如果只看 CO 入池多寬，會把原本直接推掉的牌也算進來。',
        '先固定自己拿 66，扣掉兩張 6，再分別看 CO 開到 2bb 和 BTN 跟注的牌。12bb 兩家各有三成左右是 77 以上。BTN 光是 AA 就把六組都用來跟。到了 20bb，兩邊的大對子占比一起掉到約一成二。',
        '以 CO 為例，20bb 開到 2bb 的 77 以上反而有完整 48 組，比 12bb 還多。可是這次連 ATo、AJo、KQo 等牌都用這個尺寸，整段範圍大了四倍以上。'
      ],
      chart:chart('大盲拿 66，前兩家的牌各有多少是 77 或更大的口袋對？',()=>[12,20].flatMap(d=>
        [['CO','c'+d+'-CO','R2'],['BTN','d'+d+'-CO-BTN-2','C']].map(([seat,id,c])=>[
          d+'bb '+seat,shareOf(versus(id,'66',c),['77','88','99','TT','JJ','QQ','KK','AA'])])),
        '每一列的分母是該位置完成這個動作的牌。只扣手上的 66，沒有再猜另一家拿哪兩張。')
    },
    {
      title:'多出來的高牌真的會付錢嗎？',
      paragraphs:[
        '先看 20bb 大盲推完，輪到 CO。碰到 KQo，十二組都被推掉。雖然 66 現在領先，K、Q 翻後都能反超，讓它現在就放掉有價值。換成 ATo，這十二組 CO 卻都願意接。',
        '同樣是兩張比 6 大的牌，ATo 還有機會壓住大盲推進來的 A5o、A8s。KQo 碰到這些 A 高，攤牌前還得追。這也讓 66 有機會收到 ATo 的全下跟注。',
        '到了 30bb，連 ATo 也蓋了，KQs 卻從部分跟變成全跟。光看 CO 整體接得比較少，猜不到哪些牌會留下。'
      ],
      chart:chart('大盲直接全下，CO 用這手牌跟注的比例',()=>['ATo','KQs'].flatMap(h=>
        [20,30].map(d=>[d+'bb '+h,rate(cutoffJam(d),'C',h)])),
        '20bb 的 KQs 跟和蓋只差 0.002bb。30bb 的 ATo 跟注卻比棄牌少賺約 0.83bb。','call')
    },
    {
      title:'如果最後只有一家接，大盲要付多少代價？',
      paragraphs:[
        '試著讓 CO 接、BTN 蓋。用 66 對 CO 接全下的牌做單挑試算。20bb 約有 40% 權益，兩家打光，底池共 43.5bb。大盲還要放 19bb，這一次平均拿回約 17.5bb，淨少約 1.5bb。',
        '30bb 換成要再放 29bb。底池變成 63.6bb，權益卻只剩約 38%，這時被接一次約少 4.9bb。即使 CO 願意蓋更多，也得彌補這段差額。',
        '另一種情況是 CO 蓋、BTN 接。20bb 的 BTN 沒留下 77 到 TT，30bb 卻有十多組這些牌會接。換這一家來算，大盲被接的代價一樣增加。'
      ],
      chart:chart('大盲拿 66，假設只有指定的一家接，全下這次的淨收支',()=>['CO','BTN'].flatMap(seat=>
        [20,30].map(d=>{
          const id=cutoffJam(d)+(seat==='BTN'?'-F':''),price=d-(d===20?2:2.1);
          return [d+'bb '+seat,round(versus(id,'66','C').eq*(nodes[id].pot+price)-(d-1))];
        })),'這裡先忽略另一家棄牌帶走的牌及兩家都接的情況。完整 EV 還包括兩家都放棄時直接贏下的底池。',null,'bb')
    },
    {
      title:'25bb 的 66 幾乎全推，還能用別的尺寸嗎？',
      paragraphs:[
        '25bb，大盲還能擠到 7.6bb。66 約 99% 推，可是比較兩個加注的 EV，只差 0.004bb。練習時先看出這手想把池做大，就已經抓到大部分價值。',
        '30bb 的小尺寸換成 8.8bb。全下已經落後平跟，擠到 8.8bb 跟平跟卻只差 0.009bb。這也是為什麼只記「30bb 的 66 全跟」，在桌上會覺得很難套用。'
      ],
      chart:chart('兩種加注，各自比同桌的平跟多賺多少',()=>sixSpots.slice(3).flatMap((id,i)=>
        [[i?'加到 8.8':'加到 7.6',i?'R8.8':'R7.6'],['全下','RAI']].map(([label,c])=>[
          nodes[id].depth+'bb '+label,gap(id,'66',c,'C')])),
        '20bb 這條線只提供全下作為加注。多一個尺寸之後，要把兩個加注分開跟平跟比。',press,'bb')
    },
    {
      title:'還是 30bb，只換平跟的座位',
      paragraphs:[
        '先讓 UTG+1 開池。CO 跟和 BTN 跟，大盲的 66 推都比平跟少賺半個大盲以上。保留 BTN 平跟，改讓 CO 開，差距縮到 0.13bb。',
        '最後讓 BTN 蓋，改成小盲平跟。對 CO 開到 2.1bb，小盲的 77、88、99 在上一輪就推了，AA 也加到 7.5bb。原本對 BTN 的平跟還要擔心約 27 組 77 以上，換成小盲一組也沒有。',
        '小盲補齊開池，底池其實還少了半個大盲，因為這次沒有額外留在桌上的小盲注。但 66 全下反而比跟注多賺快 1.5bb。這也是練習看前兩家範圍時，特別值得回放的一桌。'
      ],
      chart:chart('30bb，大盲拿 66，全下減平跟的 EV',()=>sixSeats.map((id,i)=>[
        ['UTG+1、CO','UTG+1、BTN','CO、BTN','CO、SB'][i],gap(id,'66','RAI','C')]),
        '每一列依序寫開池者和平跟者。最後兩列只換平跟者，結果就跨過零。',null,'bb')
    }
  ],
  transfer:'同一桌 14bb，換大盲拿 77，還能比照 66 跟注嗎？',
  resolution:'77 推比跟多賺 0.19bb，66 推卻少賺 0.54bb。這次連 BTN 原本會平跟的 66 都變成自己領先的牌。遇到同類情境，拿相鄰的口袋對各比一次，看看分界在哪裡。',
  rule:'有人開、有人跟，先找兩人上一輪就會推掉哪些牌。輪到大盲，再拿便宜的跟注當基準，分開比較每個加注尺寸能多賺多少。'
});

const firstRaise=lateSeat(20)+'-raise';
const firstJam=lateSeat(20)+'-jam';
const five=withSqueezeStudy({
  slug:'five',focus:'AA',tags:['20bb','30bb','50bb','LJ','HJ','BTN','AA','KK','慢打'],
  title:'按鈕位只擠到 5bb，為什麼比推 20bb 還常有 AA？',
  aim:'從小尺寸需要留下哪些牌，推到開池者和平跟者各自能付多少錢',
  nodeIds:[lateSeat(20),firstRaise,firstRaise+'-F',firstJam,firstJam+'-F','d20-LJ-HJ-2',lateSeat(30),lateSeat(50),lateSeat(50)+'-jam',lateSeat(50)+'-raise'],
  focusByNode:{[firstRaise]:'KK',[firstRaise+'-F']:'AJo',[firstJam]:'KK',[firstJam+'-F']:'AJo',
    'd20-LJ-HJ-2':'AJo',[lateSeat(30)]:'KK',[lateSeat(50)]:'KK',[lateSeat(50)+'-jam']:'99',[lateSeat(50)+'-raise']:'99'},
  intro:'20bb，LJ 開 2bb，HJ 平跟，CO 棄牌。你在 BTN 拿 A♠️A❤️。底池 6.5bb，擠到 5bb，兩家各只要多付 3bb。假如不想讓兩個人都跟進來，能不能乾脆推？',
  question:'把 AA 換成 KK，再換成 QQ，誰最想讓對手便宜看翻牌？',
  feedback:'先比較小加注跟全下，再換座位看誰真的願意多出這 3bb。這樣才知道用 AA 把注碼壓小，到底多收了誰的錢。',
  sections:[
    {
      title:'用 KK 想做的事，拿 AA 再試一次',
      paragraphs:[
        '按鈕位拿 KK，約 44% 加到 5bb，56% 推進去。兩個動作的 EV 都是 7.57bb 左右。拿 QQ 幾乎整手都推，卻也只比小加注多賺 0.002bb。',
        '換成 AA，擠到 5bb 賺 12.22bb，推只剩 11.66bb。兩邊的差距超過半個大盲。即使平跟 2bb 想讓盲位再加，平均也只有 11.74bb。',
        '拿 KK 會在意 A 高用很少的籌碼看到翻牌。拿 AA 就很希望對手拿一手 A 高繼續付錢。先看這個小尺寸裡，還有什麼牌跟 AA 一起打。'
      ],
      chart:chart('BTN 加到 5bb，比全下多賺多少',()=>byHand(['AA','KK','QQ','AKo'],h=>
        gap(lateSeat(20),h,'R5','RAI')),
        'AA 是四手裡差距最大的一手。KK 和 QQ 用的頻率差很大，兩個動作的價值卻都很接近。',null,'bb')
    },
    {
      title:'整段加到 5bb 的牌，只有二十組左右',
      paragraphs:[
        '先不扣別人的牌。按鈕位有約 20.4 組會加到 5bb，光 AA 就有六組，接近三成。直接推的約 93.8 組裡，連一組 AA 都沒有。',
        '接著從 KK 往下看。QQ、JJ 都全推，反而留了約兩組 ATo 和一組多的 QJs。這個小尺寸分到了一些最強的牌，也留著一些原本很難平跟的牌，有明顯的極化傾向。',
        'ATo 要是平跟，比蓋牌少賺 0.09bb，推進去少賺 0.37bb，擠到 5bb 卻幾乎和蓋牌打平。這時加注能讓比自己好的牌蓋掉嗎？等一下剛好能看到 LJ 的 AJo。'
      ],
      chart:chart('挑四手看，BTN 各用幾組擠到 5bb',()=>byHand(['AA','KK','ATo','QJs'],h=>
        handCombos(lateSeat(20),h,'R5')),
        'ATo 的加注頻率只有約 17%，卻從十二組起算。只看頻率，會低估它在這裡出現的機會。','raise',' 組')
    },
    {
      title:'手上有兩張 K，還會讓這個小尺寸更強',
      paragraphs:[
        '現在換成你在 LJ 拿 KK，兩盲都蓋了。先看按鈕位擠到 5bb 的那段。你擋掉大部分 KK，卻沒拿走半張 A。對手原本約 20.4 組，現在只剩約 17.9 組，六組 AA 還在，已經超過三分之一。',
        '只讓 KK 跟按鈕位一路攤牌，對這個小尺寸約有 55% 權益。遇到全下，反而上升到約 75%。同一手牌，對手多放 15bb，你領先的幅度還變大了。',
        '到了 30bb，兩家改成開 2.1bb、跟 2.1bb，按鈕位的小尺寸是 7.4bb。六組 AA 仍然全用小尺寸，可是整段已經多到約 56 組。KK 受到的影響就小很多。'
      ],
      chart:chart('LJ 拿 KK，單獨對 BTN 這段擠壓牌的攤牌權益',()=>[20,30].flatMap(d=>
        [smallSize[d],'RAI'].map((c,i)=>[d+'bb '+(i?'遇推':'遇小注'),percent(versus(lateSeat(d),'KK',c).eq)])),
        '這裡拿掉與 KK 衝突的牌，先不管 HJ。實際決策還得留意那個平跟的人會不會再加。')
    },
    {
      title:'同樣只差 3bb，誰願意拿 AJo 再跟？',
      paragraphs:[
        '回到 20bb。LJ 拿 AJo 面對 5bb，底池已經有 11.5bb，再補 3bb 只占跟完底池的約 21%。可是 BTN 有位置，HJ 還可以再推。實際跟注比蓋牌少賺 0.12bb，十二組都棄掉。按鈕位的 ATo 就這樣打掉踢腳更好的 A。',
        '假設 LJ 先蓋，換成 HJ 拿 AJo。它原本就有一半左右會平跟進來，現在補一樣的 3bb 卻能確定看翻牌。這批 AJo 約 89% 再跟，還有約 8% 會推回去。',
        '若按鈕位直接推 20bb，兩家的 AJo 都不接。拿 AA 用小尺寸，光是 HJ 的這批 AJo，就多了一群願意再付錢的牌。'
      ],
      chart:chart('AJo 跟注比棄牌多賺多少',()=>[[firstRaise,'5bb'],[firstJam,'全下']].flatMap(([id,name])=>
        ['LJ','HJ'].map((seat,i)=>[seat+' 遇'+name,gap(id+(i?'-F':''),'AJo','C','F')])),
        'LJ 面對的是後面還有人。算 HJ 的每一列都以 LJ 已經蓋掉為前提。','call','bb')
    },
    {
      title:'如果 AA 在前面那一家呢？',
      paragraphs:[
        '按鈕位加到 5bb，換 LJ 拿 AA。LJ 只有約四分之一推回去，剩下的都只跟。換成 KK，這次每次都推。兩手都能加注拿價值，KK 還多一個理由，希望讓藏在 HJ 平跟範圍的 A 高現在就蓋掉。',
        '若 LJ 蓋了，換 HJ 拿 AA，約九成只是再跟。剩下 15bb，單挑底池有 14.5bb，後手跟底池差不多大。想在翻後收完對手的籌碼，未必需要現在就加。',
        'HJ 拿 KK 幾乎每次都推，推跟的 EV 卻在顯示精度內打平。反而是前面還得顧慮 HJ 的 LJ，拿 KK 推比跟多賺約 0.41bb。'
      ],
      chart:chart('遇到 5bb，平跟比再推多賺多少',()=>[firstRaise,firstRaise+'-F'].flatMap(id=>
        ['AA','KK'].map(h=>[nodes[id].actor+' '+h,gap(id,h,'C','RAI')])),
        '同樣是 AA 慢打、KK 想推。真正把 KK 的推跟差距拉開的是第一家。',null,'bb')
    },
    {
      title:'再把 KK 拿回按鈕位',
      paragraphs:[
        '還是 LJ 開、HJ 跟。30bb 拿 KK 擠到 7.4bb，比推多賺 0.25bb。50bb 開池換成 2.3bb，BTN 擠到 8.1bb，比推多賺 1.70bb。這兩桌 KK 都只用小尺寸。',
        '20bb 推，對手需要再補 18bb。50bb 推，需要再補 47.7bb。20bb 願意拿 88、99 跟到底的 LJ，遇到 50bb 全下兩手都蓋。換成 8.1bb，88 約 96% 跟，99 全跟。'
      ],
      chart:chart('BTN 拿 KK，非全下加注比推多賺多少',()=>byDepth([20,30,50],d=>
        gap(lateSeat(d),'KK',smallSize[d],'RAI')),
        '籌碼愈深，保留對手還願意跟的小尺寸愈有價值。這裡固定的是三個位置，實際加注額跟著深度變。',null,'bb')
    }
  ],
  transfer:'回到 20bb，既然加到 5bb 能打掉 LJ 的 AJo，拿 ATo 就每次都這樣擠嗎？',
  resolution:'LJ 有四分之一以上的牌會接按鈕位的全下，更不用說面對 5bb 還有約三分之一會繼續。LJ 蓋掉也得過 HJ 那一關。ATo 擠到 5bb 還比棄牌低約 0.003bb，兩者幾乎相同。先確認對手會把哪些牌留在平跟，才有辦法判斷這個尺寸好不好用。',
  rule:'先看最強的牌偏好哪個尺寸，接著找小尺寸能打掉誰、又讓誰願意多付一注。同一手牌在前面要顧慮身後，到最後一個人就有機會只跟。'
});

const deepRaise=lateSeat(50)+'-raise';
const aceTen={
  slug:'ace-ten',focus:'ATs',tags:['20bb','30bb','50bb','LJ','HJ','BTN','4bet','ATs','AJs','阻擋'],
  title:'被擠到 8.1bb，為什麼 AJs 不推，ATs 卻推了近六成？',
  aim:'站在開池者的位置，把平跟、4bet 到 17bb 和直接推 50bb 放在一起比較',
  nodeIds:[deepRaise,lateSeat(50),'d50-LJ-HJ-2',firstRaise,lateSeat(30)+'-raise',lateSeat(30)],
  focusByNode:{[lateSeat(50)]:'TT','d50-LJ-HJ-2':'AJo',[lateSeat(30)]:'TT'},
  intro:'50bb，LJ 拿 A♠️T♠️ 開到 2.3bb，HJ 平跟，BTN 擠到 8.1bb，兩盲蓋。現在輪到你。桌上有 15.2bb，要補 5.8bb，也可以加到 17bb，或是直接推進去。',
  question:'ATs 約 59% 全下。要是把 T 換成 J，這個全下會更賺嗎？',
  feedback:'會。AJs 推比 ATs 推還多賺約 0.23bb。可是整段 AJs 最後都選了別的動作。我們一個一個看，什麼牌讓這張 J 特別值錢。',
  sections:[
    {
      title:'先讓兩手牌都跟一次',
      paragraphs:[
        'ATs 平跟比棄牌多賺 0.192bb，推多賺 0.194bb。換成 AJs，平跟可以多拿 0.609bb，推只有 0.423bb。',
        '拿到 J，推進去多賺約 0.23bb，平跟卻多賺約 0.42bb。前面那個看起來很積極的 ATs，其實是在一個推跟幾乎打平的位置。換到 AJs 才有明確的理由放棄推。',
        '如果現在只看 BTN 的擠壓範圍，AJs 的單挑攤牌權益約 45%，ATs 約 42%。這三個百分點是從哪裡來的？'
      ],
      chart:chart('LJ 平跟或全下，相對棄牌的 EV',()=>['AJs','ATs'].flatMap(h=>[
        [h+' 跟',gap(deepRaise,h,'C','F')],[h+' 推',gap(deepRaise,h,'RAI','F')]]),
        '在同一手牌裡比較兩根柱子。AJs 推也能賺，只是會放掉一個更好的選擇。',payOrJam,'bb')
    },
    {
      title:'BTN 的 AJo，剛好會把兩手牌分開',
      paragraphs:[
        '面對 LJ 開、HJ 跟，BTN 拿 AJo 約三分之二加到 8.1bb。假設你拿 A♠️T♠️，對方十二組 AJo 還剩九組可以拿。乘上加注比例，約有六組真的出現在這個尺寸裡。',
        '翻牌如果是 A🔷7❤️3☘️，兩家都中頂對，T 踢腳卻落後。換成你拿 A♠️J♠️，對手剩六種 AJo 可以拿，實際加進來約四組。連踢腳落後的問題都一起消失了。',
        '同一個 A 高翻牌，對手也有 ATs 會加到 8.1bb。這次自己拿 AJ，有機會從踢腳小一點的 A 再收一注。HJ 也還沒行動，他最初約四成的 AJo 和全部 ATs 會平跟進來。'
      ],
      chart:chart('換掉 LJ 的踢腳，BTN 擠壓裡還有幾組 AJo？',()=>byHand(['AJs','ATs'],h=>
        round(combinations(lateSeat(50),'R8.1',['AJo'],h),2)),
        '先移除與自己衝突的牌，再計入 BTN 會加注的比例。假設相同牌型各花色的加注比例一樣。','raise',' 組')
    },
    {
      title:'那麼全下的時候，T 能擋到什麼？',
      paragraphs:[
        '一般說 AJs 能擋 AA、AJ、JJ，ATs 能擋 AA、AT、TT。要先看這些牌有幾組會走到 8.1bb，才能知道擋住一張有多大作用。',
        '這裡 BTN 的 TT 約 83% 擠到 8.1bb，JJ 只有 21%，大部分 JJ 已經推了。拿 T，原本約五組 TT 減到兩組半。拿 J，約 1.28 組 JJ 減到 0.64 組。兩手都能擋掉對應口袋對的一半，實際少掉的數量差了快四倍。',
        '擋掉 TT 到底重不重要，還取決於 TT 被推了會不會接。假如對方原本就會蓋，拿走他的 TT 也少了一次直接收池的機會。'
      ],
      chart:chart('BTN 擠到 8.1bb 的口袋對，扣掉 LJ 手牌後還有幾組？',()=>['AJs','ATs'].flatMap(h=>
        ['TT','JJ'].map(pair=>[h+' 對 '+pair,round(combinations(lateSeat(50),'R8.1',[pair],h),2)])),
        '拿 T 對 TT 的影響比較大，但這裡只算對手走到這一步的牌，還沒有假設他會跟全下。','raise',' 組')
    },
    {
      title:'再看一個容易漏掉的尺寸，LJ 加到 17bb',
      paragraphs:[
        'LJ 拿 AJs 約 85% 跟注，其餘都加到 17bb。這一條比棄牌多賺約 0.61bb，和平跟幾乎一樣。ATs 約 6% 走這一條，多賺約 0.18bb。',
        '站到 BTN 的位置想。LJ 只有約 3% 會加到 17bb，可是裡面有將近三組 AA，占了快三成。反過來看，LJ 的全下裡只有約 3% 是 AA。',
        'LJ 的 AKo 全推，KK 也超過九成推。加到 17bb 則讓一部分 AA 和 AJs、KJs、KTs 一起出現。假設 HJ 棄牌，BTN 拿中間的對子，不能把這個小 4bet 當成單純想買便宜翻牌。'
      ],
      chart:chart('LJ 用這個動作的牌裡，有多少是 AA？',()=>[['平跟','C'],['加到 17','R17'],['全下','RAI']].map(([name,c])=>[
        name,percent(combinations(deepRaise,c,['AA'])/combinations(deepRaise,c,Object.keys(nodes[deepRaise].hands)))]),
        '只看 LJ 走到這裡的牌，還沒扣 HJ 或 BTN 的手牌。這跟「拿到 AA 有多少次這樣打」是兩個問題。',['call','raise','jam'])
    },
    {
      title:'換 BTN 拿 99，試算跟全下的價格',
      paragraphs:[
        '讓 LJ 推到 50bb，先假設 HJ 蓋牌。BTN 已經放 8.1bb，還差 41.9bb。兩人打光加上 HJ 的 2.3bb、兩盲和前注，底池共 104.8bb。要拿回 41.9bb，約需 40% 權益。',
        '固定 LJ 這一段全下，分別扣掉按鈕位的 99 和 TT。單挑估算，99 剛好在 40% 附近，TT 已經有 42% 左右。所以 99 剛好卡在跟棄之間，TT 的餘裕就比較多。',
        '回到 LJ 的 ATs。假如你認為按鈕位的 TT 願意接，手上的 T 的確會減少撞到它的機會。這個解釋只涵蓋其中一部分。HJ 還在後面，LJ 自己跟注的價值也不能省略。'
      ],
      chart:chart('假設 HJ 棄牌，BTN 單獨對 LJ 全下範圍的權益',()=>byHand(['99','TT'],h=>
        percent(versus(deepRaise,h,'RAI').eq)),
        '這是兩家試算，沒重建 HJ 棄掉哪兩張。99 和門檻相差不到 0.1 個百分點，不能據此斷定該純跟或純蓋。')
    },
    {
      title:'把 50bb 直接改成 30bb 呢？',
      paragraphs:[
        '同樣 LJ 開、HJ 跟、BTN 擠壓。20bb 從 2bb 加到 5bb，LJ 的 ATs 還有約 28% 推。30bb 從 2.1bb 加到 7.4bb，ATs 推比蓋少賺 0.068bb，平跟也少 0.022bb。最後整手棄掉。',
        '這也解釋了為什麼不適合把「T 擋住 TT」一路背到 30bb。這一次 BTN 的 TT 根本沒用 7.4bb，六組全都直接推了。'
      ],
      chart:chart('LJ 拿 ATs 遇到非全下擠壓，反推相對棄牌的 EV',()=>byDepth([20,30,50],d=>
        gap(lateSeat(d)+'-raise','ATs','RAI','F')),
        '三個深度各有自己的擠壓範圍與尺寸。30bb 連 TT 在哪一段都變了。','jam','bb')
    }
  ],
  transfer:'把 AJs 的兩張牌改成不同花，AJo 還能靠那張 J 留在這手牌裡嗎？',
  resolution:'50bb 拿 AJo，跟注比蓋少賺約 0.78bb，推少約 1.49bb。加到 17bb 也少 0.46bb，三個動作都輸給棄牌。雖然同樣可以擋掉一半 JJ，少了同花潛力，對強 A 也更難追上。',
  rule:'比較兩個踢腳，先看平跟能留下哪些被你壓住的牌。想用另一手反推，再回去確認你擋到的牌有沒有走這個尺寸。'
};

const thirty=['sq30-CO-BTN-SB','sq30-CO-BTN-BB'];
const fifty=['sq50-CO-BTN-SB','sq50-CO-BTN-BB'];
const nineVs=id=>versus(id,'K9s',id===thirty[0]?'R8.1':'R8.8');
const kingNine={
  slug:'king-nine',focus:'K9s',tags:['30bb','50bb','CO','BTN','SB','BB','K9s','A3s','88'],
  title:'K9s 已經跟了一次，怎麼遇到比較大的擠壓才跟第二次？',
  aim:'從平跟者的角度，把價格、對手的小尺寸和自己能壓住的踢腳分開看',
  nodeIds:[...thirty.map(afterRaise),...thirty,'d30-CO-BTN-2',...fifty.map(afterRaise),...fifty],
  focusByNode:{[thirty[0]]:'55',[thirty[1]]:'J9o',[fifty[0]]:'KQo',[fifty[1]]:'A8o'},
  intro:'30bb，CO 開到 2.1bb，你在 BTN 拿 K❤️9❤️ 平跟。先讓小盲擠到 8.1bb，大盲跟 CO 都蓋。再來一次，小盲蓋，換大盲擠到 8.8bb，CO 一樣蓋掉。',
  question:'兩次都能確定有位置單挑，為什麼只要補 6bb 的那次反而幾乎都蓋？',
  feedback:'先查 BTN 原本怎麼打 K9s。四組都平跟，所以這個決定常常要做兩次。第一次的對手是 CO，第二次則要重新看是哪一個盲位拿什麼牌加注。',
  sections:[
    {
      title:'差的不只 0.7bb，桌上留下的盲注也不同',
      paragraphs:[
        '小盲擠，大盲棄牌，這次桌上多留了 1bb。加上全桌前注 1bb、CO 和 BTN 各 2.1bb、小盲的 8.1bb，底池有 14.3bb。你再補 6bb，占跟完底池約 29.6%。',
        '換大盲擠，桌上多留的是小盲的 0.5bb。輪到你時底池 14.5bb，現在要再付 6.7bb，占跟完底池約 31.6%。大盲這桌的確比較貴。',
        '這兩個比例先用來比價格。跟完還有超過 20bb 可以打，會不會在後面幾條街又多付錢，要另外看。'
      ],
      chart:chart('BTN 還要付多少，占跟完底池的比例',()=>versusBlinds(30,id=>{
        const cost=id===thirty[0]?6:6.7;
        return percent(cost/(nodes[afterRaise(id)].pot+cost));
      }),'列名是擠壓者。兩手都已經平跟過，算成本時要扣掉前面那 2.1bb。','call')
    },
    {
      title:'最強的三手牌一組都沒少，為什麼沒那麼常碰到？',
      paragraphs:[
        '小盲約 3.5% 擠到 8.1bb，大盲約 5.1% 擠到 8.8bb。兩家都把 AA、KK、QQ 六組各自全部留在這個尺寸。',
        '你拿 K❤️9❤️，六組 KK 剩三組。加上 AA 和 QQ，兩家都還有十五組。可是小盲整段只剩約 40 組，大盲約 60 組。這十五組放在兩個範圍裡，碰到的機會差很多。'
      ],
      chart:chart('BTN 拿 K9s，對手非全下加注裡的 QQ、KK、AA 占比',()=>versusBlinds(30,id=>
        shareOf(nineVs(id),['QQ','KK','AA'])),
        '固定自己拿走一張 K 和一張 9，再把兩邊擠壓的牌分別加總。只換分母，比例已經差十二個百分點以上。')
    },
    {
      title:'把大盲多出來的 9 找出來',
      paragraphs:[
        '大盲有 J9o、Q9s、T9s 會擠到 8.8bb。扣掉你手上的 9，三種牌合計還有約 6.25 組。小盲加到 8.1bb 的牌裡，這三種加起來是零。',
        '假設翻牌 9🔷6♠️2❤️。面對這些牌，你和對手都中頂對，有機會靠 K 踢腳收錢。發同一張翻牌給 A9o 就完全反過來。大盲也有約 3.69 組 A9o 會這樣加，看到 9 不能當成每次都領先。',
        '把其他牌一起算進去，K9s 單挑小盲擠壓的牌約有 34% 權益，換大盲約 38%。這個差距已經超過跟注價格增加的兩個百分點。'
      ],
      chart:chart('K9s 單挑兩個盲位的非全下擠壓，直接攤牌的權益',()=>versusBlinds(30,id=>
        percent(nineVs(id).eq)),
        '計算的是所有可能公牌，9 高翻牌只是其中一種。沒有把翻後雙方如何下注算進這兩個百分比。')
    },
    {
      title:'如果只比攤牌權益，會把哪一手跟錯？',
      paragraphs:[
        'K9s 面對小盲，只再跟約 1.5%，跟比蓋少 0.009bb。換成大盲，跟比蓋多 0.158bb，四組都再跟一次。',
        '改拿 A3s。單挑大盲的擠壓約有 38.4% 權益，甚至比 K9s 稍高，跟注卻比蓋少賺 0.071bb。翻牌發 A，可能正好付錢給對手的 A5o、A7o、A8o、A9o。拿 A3s 扣掉一張 A，光這四手就還有約十七組。',
        '反過來看小盲，剛才這四種 A 都沒用 8.1bb。A3s 對小盲跟、蓋就非常接近，約四分之三會繼續跟。'
      ],
      chart:chart('BTN 第二次平跟，相對棄牌的 EV',()=>['K9s','A3s'].flatMap(h=>
        thirty.map(id=>[h+' 對 '+nodes[id].actor,gap(afterRaise(id),h,'C','F')])),
        '同樣比較兩家擠壓，K9s 和 A3s 一手往上，一手往下。可用踢腳解釋其中一些翻牌，完整價值仍以翻後也能下注的原解為準。','call','bb')
    },
    {
      title:'大盲加了比較多弱牌，拿 88 乾脆推回去呢？',
      paragraphs:[
        '拿 88 也能看到小盲和大盲的差別。小盲會拿約六組 55、兩組不到的 66 加到 8.1bb。大盲則有 A7o、A8o 這些只剩一張高牌能直接配到更大一對的牌。',
        '面對大盲，88 推比蓋多賺 1.86bb，確實比面對小盲推賺得更多。可是你跟注也能把那些只剩一張高牌的 A 留在裡面，跟比蓋多賺 1.97bb。現在平跟反而更好。',
        '原解剛好一桌全推，一桌全跟。只看顏色會以為打法差很多，其實面對小盲推跟只差 0.02bb，面對大盲也只差 0.11bb 左右。'
      ],
      chart:chart('BTN 拿 88 被擠壓，跟、推各比棄牌多賺多少',()=>thirty.flatMap(id=>
        [['跟','C'],['推','RAI']].map(([name,c])=>[nodes[id].actor+' '+name,gap(afterRaise(id),'88',c,'F')])),
        '只看紫色會以為遇到大盲更該推。把同桌的平跟一起放進來，才看得出一組都沒推的原因。',payOrJam,'bb')
    },
    {
      title:'50bb，K9s 還需要分兩桌記嗎？',
      paragraphs:[
        'CO 開 2.3bb，BTN 平跟。兩盲的非全下擠壓分別改成 9.8bb 和 10.4bb。這次兩家都用了約 7.6% 的牌，扣掉 K9s，各剩九十組左右。那十五組 QQ 到 AA 都只占六分之一左右。',
        '再看 K9s。現在面對兩家都可以跟，遇到大盲還是多賺一點。原本「一邊跟、一邊蓋」的分界，換個碼量已經不在了。'
      ],
      chart:chart('BTN 拿 K9s，第二次跟注比蓋牌多賺多少',()=>[30,50].flatMap(d=>
        versusBlinds(d,id=>gap(afterRaise(id),'K9s','C','F')).map(([seat,value])=>[d+'bb '+seat,value])),
        '30bb 面對小盲的這一格本來就很接近零。50bb 遇到小盲，同樣的跟注有了較明確的價值。','call','bb')
    }
  ],
  transfer:'回到 30bb，踢腳從 9 降成 8，面對大盲還願意再跟嗎？',
  resolution:'K8s 仍然全部跟，卻只比蓋多賺 0.018bb。原先 J9o、Q9s、T9s 一起中對就付錢的例子已經用不上了。碰到把這些弱牌留給平跟、只拿更強的牌擠壓的玩家，K8s 是很值得重看的邊界。',
  rule:'平跟後再遇到加注，先看誰在加、你還要補多少。找到會和你一起中對的牌，再問那個踢腳是幫你收錢，還是讓你多付一注。'
};

// BTN called 2.3 before the shove. CO has folded, so BTN closes the action.
function catchPrice(id){
  const reply=nodes[afterJam(id)],cost=reply.depth-2.3;
  return {cost,total:reply.pot+cost};
}

function catchEV(omit){
  const {cost,total}=catchPrice(fifty[1]);
  const rest=versus(fifty[1],'KTs','RAI').kept.filter(a=>a.name!==omit);
  const equity=rest.reduce((sum,a)=>sum+a.w*a.eq,0)/rest.reduce((sum,a)=>sum+a.w,0);
  return round(equity*total-cost);
}

const kingTen={
  slug:'king-ten',focus:'KTs',tags:['50bb','CO','BTN','SB','BB','KTs','ATs','T9s','跟全下'],
  title:'兩盲都推 50bb，BTN 的 KTs 怎麼只有一邊能接？',
  aim:'先算跟推的門檻，再從兩個全下範圍找出足以改變決策的幾組牌',
  nodeIds:[...fifty.map(afterJam),...fifty,'d50-CO-BTN-2',...fifty.map(id=>id+'-jam')],
  focusByNode:{[fifty[0]]:'KJs',[fifty[1]]:'T9s',[fifty[0]+'-jam']:'AJo',[fifty[1]+'-jam']:'AJo'},
  intro:'50bb，CO 開到 2.3bb，BTN 拿 K♠️T♠️ 平跟。前一篇兩盲擠到十個大盲左右，這次讓他們各推一次。其他人都蓋掉，最後輪到 BTN。',
  question:'小盲推進來，KTs 跟了比蓋少賺約 2bb。換成大盲推，KTs 卻會接近四分之一。兩邊差在哪裡？',
  feedback:'小盲推約 4.7%，大盲約 5%。光看總數很接近。先把兩桌的價格算清楚，再來看這兩段全下裡，各有哪些牌是 KTs 想碰到的。',
  sections:[
    {
      title:'跟全下時，還要再拿出多少？',
      paragraphs:[
        'CO 開池時，BTN 拿到 KTs 全部平跟。現在被推，要從剩下的 47.7bb 裡做選擇。蓋掉可以全部留下，跟注就要看最後分得到多少籌碼。',
        '小盲推，桌上留著大盲棄掉的 1bb，還有 CO 的 2.3bb 和全桌前注 1bb。跟完底池 104.3bb。大盲推，桌上留下的是小盲的 0.5bb，跟完只有 103.8bb。'
      ],
      chart:chart('BTN 跟進去要回本，至少得分到多少底池？',()=>versusBlinds(50,id=>{
        const {cost,total}=catchPrice(id);
        return percent(cost/total);
      }),'兩桌都要補 47.7bb。大盲推的門檻高約 0.22 個百分點，反而是 KTs 會接的那桌。','call')
    },
    {
      title:'把 K 換成 A，剛好往另一個方向走',
      paragraphs:[
        '拿 KTs 面對小盲，全部棄牌。對大盲，跟注的 EV 比棄牌低 0.004bb，幾乎一樣，約 25% 跟。拿 ATs 面對小盲，跟蓋幾乎相同，約 37% 跟。換成大盲，跟就少賺約 0.26bb，全部蓋掉。',
        '這裡的 25% 和 37% 都不用硬背。兩個混合決策的 EV 差距很小，還可能受收斂誤差影響。比較有用的線索是 KTs 對小盲差了將近 2bb，換一個人推，這個差額幾乎全部消失。'
      ],
      chart:chart('BTN 原本平跟的 KTs、ATs，現在接全下比棄牌多賺多少',()=>['KTs','ATs'].flatMap(h=>
        fifty.map(id=>[h+' 對 '+nodes[id].actor,gap(afterJam(id),h,'C','F')])),
        '兩手原本都是四組平跟進來。換成大盲推，KTs 跟注價值增加，ATs 反而下降。','call','bb')
    },
    {
      title:'兩家一起中對，誰輸踢腳？',
      paragraphs:[
        '最直接的例子是 KJs。小盲四組都推。你拿 K♠️T♠️ 擋掉一組，還剩三組。假如翻牌是 K🔷7❤️2☘️，你中頂對，卻還在後面。用單挑模擬估算，KTs 對 KJs 也只有約 30% 權益。',
        '大盲卻把約 85% 的 KJs 留給平跟。扣掉你手上的 K，推進來只剩約 0.46 組。另一頭的 T9s 則從小盲完全不推，換到大盲全部推。這次扣掉手上的 T，還有三組。',
        '翻牌如果是 T🔷7❤️2☘️，現在兩家一起中頂對，就是你的踢腳領先。KTs 對 T9s 約有 69% 權益。拿 ATs 卻不一樣，它對 KJs 本來就有約 59%，大盲少推 KJs，對 ATs 反而少了一批自己領先的牌。'
      ],
      chart:chart('已知 BTN 有 KTs，對方全下裡還剩幾組？',()=>['KJs','T9s'].flatMap(h=>
        fifty.map(id=>[nodes[id].actor+' 的 '+h,round(combinations(id,'RAI',[h],'KTs'),2)])),
        '這兩手都是同花牌。擋掉一個花色，先剩三組，再乘上盲位選全下的比例。','jam',' 組')
    },
    {
      title:'大盲還多推了 AJo，對兩手牌有什麼差？',
      paragraphs:[
        '先不扣自己的牌。小盲拿 AJo 約六成四推，大盲約九成八推。拿 KTs 碰到 AJo 約有 41% 權益。換成 ATs，跟對方都有 A，踢腳落後，只剩約 31%。',
        '拿 ATs 的好處是還能把 AJo 從十二組擋成九組。可惜大盲推得很勤，乘完仍約有 8.82 組。拿 KTs 就幾乎要碰到全部十二組，但每次碰到這手全下，還有兩張不同點數可以配對反超 A 高。',
        '把整段全下照組合數加權，KTs 對大盲多了約兩個百分點，ATs 卻只增加不到 0.1 個百分點，連跟注門檻多出來的部分都補不回來。'
      ],
      chart:chart('固定 BTN 手牌，對兩個全下範圍的單挑權益估算',()=>['KTs','ATs'].flatMap(h=>
        fifty.map(id=>[h+' 對 '+nodes[id].actor,percent(versus(id,h,'RAI').eq)])),
        '只估算 BTN 和推進來的盲位，沒還原其他人的棄牌。拿 46.03% 對 45.95% 這種差距判斷純跟或純蓋，精度還不夠。')
    },
    {
      title:'大盲如果不拿 T9s 推呢？',
      paragraphs:[
        '把大盲原本推的牌攤開。扣掉 KTs，合計約 57.75 組。假設其他牌照舊，先單獨把三組 T9s 拿掉。KTs 對剩下約 54.75 組的權益，從約 46% 掉到 44.8%。',
        '照剛才的價格，底池 103.8bb 乘上 44.8%，再扣要付的 47.7bb，跟一次大約少 1.2bb。原本只差一點點的跟注，少碰到三組自己壓住的牌，就已經不划算了。',
        '把 T9s 放回去，這次只拿掉 AJo，權益反而升到約 47.4%。兩種假設都讓大盲推得更少，拿 KTs 卻要往兩個方向調。'
      ],
      chart:chart('只改大盲的全下範圍，試算 BTN 的 KTs 跟注比蓋牌多賺多少',()=>[
        ['原本',catchEV()],['少 T9s',catchEV('T9s')],['少 AJo',catchEV('AJo')]],
        '用單挑權益乘上 103.8bb，再扣 47.7bb。第一列約賺 0.08bb，和原解接近打平仍有落差。改動後只調整剩餘組合的比重，沒有重新求解。',null,'bb')
    }
  ],
  transfer:'大盲推，踢腳從 T 升成 J，跟注一定比較好嗎？',
  resolution:'BTN 的 KJs 也是全跟進來，這次接 50bb 卻比棄牌少賺約 0.09bb。對大盲推的 AJo，KJs 和對方共用一張 J，單挑約有 30% 權益，少了 KTs 原本兩張都能配對反超的機會。同時也會擋到 AJo，最後還是要整段加總。',
  rule:'接全下先算要贏幾成。遇到接近打平的手，試著拿掉對手可能少推的幾組牌，再決定該把跟注範圍往哪裡移。'
};

const squeezed=d=>d===20?'sq20-BTN-SB-BB':'x-MTTMRonlyGeneral-'+d+'.0-F-F-F-F-F-R2-C';
const shortFlat=d=>'d'+d+'-BTN-SB-2';
const traces=withSqueezeStudy({
  slug:'traces',focus:'88',tags:['9bb','14bb','20bb','BTN','SB','BB','77','88','K8s','收斂'],
  title:'9bb，大盲的 77 全推、88 全蓋，這個例外值得記嗎？',
  aim:'把前面兩次行動的組合數算出來，分辨值得練的邊界和幾乎走不到的分支',
  nodeIds:[squeezed(9),'c9-BTN',shortFlat(9),squeezed(14),shortFlat(14),squeezed(20),shortFlat(20),
    'd9-BTN-BB-2','c9-BB-BTN'],
  focusByNode:{'c9-BTN':'AA',[shortFlat(9)]:'K8s',[shortFlat(14)]:'K8s',[shortFlat(20)]:'K8s'},
  intro:'八人桌，每家 9bb。前面都蓋到 BTN，BTN 開到 2bb，小盲補到 2bb。大盲拿 7♠️7❤️ 全部推，換成 8♠️8❤️，連 1bb 都不補，六組全部蓋掉。',
  question:'兩手只差一個點數，值得特別設一條規則嗎？',
  feedback:'先確認推和蓋差多少，再倒回去看按鈕位拿什麼開到 2bb、小盲又拿什麼平跟。看到這裡，就會知道這個例子該怎麼用。',
  sections:[
    {
      title:'這次連 EV 都反過來了',
      paragraphs:[
        '站在大盲，底池 6bb。拿 77，推比蓋多賺 0.453bb。拿 88，推比蓋少賺 0.642bb，跟注還少賺 1.24bb。從 77 到 88，推的價值突然少了超過一個大盲。',
        '一般看到相鄰兩格一個全推、一個全蓋，可以先猜是不是兩個動作本來就差不多。這一次差距這麼大，就得往上一輪看。'
      ],
      chart:chart('9bb，BTN 小開、SB 平跟，BB 全下相對棄牌的 EV',()=>byHand(['77','88'],h=>
        gap(squeezed(9),h,'RAI','F')),
        '這兩個數字只回答前面兩個人已經這樣打以後，大盲在這一步能怎麼做。','jam','bb')
    },
    {
      title:'第一個問題，BTN 真的會小開嗎？',
      paragraphs:[
        '9bb 蓋到 BTN，約 39.8% 的手牌直接推。開到 2bb 的呢？約 0.034%。把所有會小開的牌加起來，只有 0.45 組。',
        '一手 AA 有六種花色組合，只有 1% 會開到 2bb，換算 0.06 組。KK 也是 0.06 組，QQ 剩 0.03 組。三手合起來是 0.15 組，已經占小開的三分之一。',
        '拿 AA 的時候，開到 2bb 和推只差約 0.001bb。假如兩個動作幾乎打平，哪怕只把 AA 的小開比例從 1% 換成 2%，整段小開裡就憑空多出 0.06 組，跟原本 0.45 組比起來差很多。'
      ],
      chart:chart('BTN 開到 2bb 的牌，實際各占幾組',()=>[
        ['QQ 以上',round(combinations('c9-BTN','R2',['QQ','KK','AA']),2)],
        ...byHand(['A2o','K7o','T9o'],h=>handCombos('c9-BTN',h,'R2'))],
        '分母是 BTN 自己的起手牌。每手牌用組合數乘上選這個尺寸的比例，結果可以小於一組。','raise',' 組')
    },
    {
      title:'小盲補齊的牌，原來只剩一手',
      paragraphs:[
        'BTN 已經開到 2bb，輪到 SB。四組 K8s 各有約 1.5% 平跟，算起來共 0.06 組。其他牌在這份解裡都沒有平跟。換成小盲整段牌來看，平跟的比例約 0.0045%。',
        '這個 0.06 組要和前面 BTN 的 0.45 組分開看。一個是小盲自己有哪些牌會跟，一個是按鈕位用哪些牌開到 2bb。兩個位置拿的牌還不能重複。',
        '稍微把碼量拉到 14bb，小盲的平跟已經有六組多，裡面有少量 AA，還有 Q9s、J9s 和幾手同花 K。20bb 則有六十多組。這才比較像平常需要練習拆解的範圍。'
      ],
      chart:chart('同樣 BTN 開到 2bb，小盲會拿幾組平跟？',()=>byDepth([9,14,20],d=>
        round(combinations(shortFlat(d),'C'),2)),
        '每一列都從小盲輪到行動時開始算。最短那一列雖然幾乎看不見，實際仍有 0.06 組。','call',' 組')
    },
    {
      title:'88 擋掉一半 K8s，就能解釋為什麼要蓋嗎？',
      paragraphs:[
        '假設大盲拿 8♠️8❤️。小盲拿不到 K♠️8♠️ 和 K❤️8❤️，只剩方塊、梅花兩組。照剛才的 1.5% 平跟，剩 0.03 組。換成 77，四種花色都還能拿。',
        '這個阻擋確實存在。可是如果我們已經看到小盲跟了，解裡他能跟的還是 K8s。從四組剩兩組，影響的是哪些花色可能出現、前面誰還能拿哪些牌。不能因為組合減半，就說推完小盲會多蓋一半。',
        '再看一次小盲自己的選擇。K8s 跟注比棄牌少賺 0.031bb，原解仍然留了一點跟注。這麼少的權重，加上行動頻率與 EV 沒有完全對齊，要保留求解收斂與數值精度的疑慮。只憑這幾格，很難把反常歸因給某一張阻擋牌。'
      ],
      chart:chart('大盲拿走兩張牌後，小盲還能用多少組 K8s 平跟',()=>byHand(['77','88'],h=>
        round(combinations(shortFlat(9),'C',['K8s'],h),2)),
        '假設四種花色採用同一個平跟比例。這裡只能估計還剩幾組，沒有推算小盲下一步會不會接全下。','call',' 組')
    },
    {
      title:'先把 9bb 換成 14bb，看看例外還在不在',
      paragraphs:[
        '保留 BTN 開到 2bb、小盲跟。14bb 的 77 和 88 都會全下，88 推比 77 推多賺約 0.62bb。到 20bb 兩手也都推，差距變成約 0.46bb。',
        '再把碼量換回 9bb，只讓小盲這次直接蓋掉。大盲面對同樣的 2bb 開池，77 和 88 一樣都推。把那 0.06 組平跟拿掉，剛才看到的順序也消失了。這一桌連底池和對手人數都變了，所以只適合用來檢查例外還在不在。'
      ],
      chart:chart('BTN 開到 2bb、小盲跟，大盲全下比棄牌多賺多少',()=>[14,20].flatMap(d=>
        ['77','88'].map(h=>[d+'bb '+h,gap(squeezed(d),h,'RAI','F')])),
        '固定兩個位置和開池金額。換到這兩個深度，兩手都能推，88 也都比 77 多賺。','jam','bb')
    },
    {
      title:'真正應該先練的是哪一手？',
      paragraphs:[
        '同樣都只剩 9bb。按鈕位最常拿來進池的是全下。讓小盲蓋，大盲拿到 77，跟注比棄牌多賺約 2.44bb，88 約 2.94bb。這次行動和順序都很清楚。',
        '如果實戰真的遇到一開一跟，先回想對手平常拿什麼牌這樣打。假設小盲連 55 到 99 都會平跟，光這五手就有三十組可選，已經和只剩 0.06 組 K8s 的前提差很遠。這時應該重看兩家範圍。'
      ],
      chart:chart('9bb，BTN 直接推、小盲蓋，大盲跟注相對棄牌的 EV',()=>byHand(['77','88'],h=>
        gap('c9-BB-BTN',h,'C','F')),
        '按鈕位已經全下，輪到大盲只能跟或蓋。這才是 9bb 常走到、選錯代價也大的決定。','call','bb')
    }
  ],
  transfer:'回頭看一張全綠或全紫的範圍圖，第一個該確認什麼？',
  resolution:'先問誰的牌在這一步還剩多少。某一手牌有四組，前面只拿 1.5% 走到這裡，就算現在全部推，對上游來說也只有 0.06 組。再把對手也照這個方式往前看一次。',
  rule:'看到離群值，先比同一手牌的 EV，再回到上游算各自留下的組合。把位置或碼量改一項，確認方向還在，再決定是否值得帶上桌。'
});

export const squeezeResponses=[sixes,five,aceTen,kingNine,kingTen,traces].map(({slug,tags,...lesson})=>({
  id:'core-squeeze-'+slug,topic:'squeeze',tags:['翻前','ChipEV','擠壓','squeeze',...tags],...lesson
}));
