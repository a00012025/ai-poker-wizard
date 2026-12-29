import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';
import {mass,round} from '../turn/seated-evidence.js';
import {blindFlop,facingCheck,fraction,value} from './ring-four-spot.js';
import {duels,matchups,step} from './ring-single-study.js';

const ace=['f35-sb-bb-AhKhJd','f40-sb-bb-AhKhJd'];
const jack=['f35-sb-bb-JhTh8d','f40-sb-bb-JhTh8d'];
const tables=[...ace,...jack];
const quarterReply=[ace[0]+'-vs-R7p75',ace[1]+'-vs-R8p75'];
const shoves=jack.map(id=>id+'-vs-RAI');
const after=id=>id+'-X';
const small=id=>nodes[id].pot===31?'R3.1':'R3.5';
const quarter=id=>nodes[id].pot===31?'R7.75':'R8.75';
const label=id=>nodes[id].depth+'bb ';
const sb=id=>jointDeal(id).find(p=>p.pos==='SB').rows;
const six='6s6c',rag='As6d',aq='AsQs',kings='KsKc',queens='QsQc',aces='AsAc';
const lowAce=r=>['A2o','A3o','A4o','A6o'].includes(r.key);
const callAndRaise=['call','raise','call','raise'];
const callAndJam=['call','jam','call','jam'];
const moveEV=(id,combo,code)=>round(value(id,combo,code),3);

function aceMix(hero){
  return jack.flatMap(id=>[
    [label(id)+'四種 A 高',percent(fraction(id,hero,lowAce))],
    [label(id)+'AA',percent(fraction(id,hero,r=>r.key==='AA'))]]);
}

function throughChecks(ids,hero){
  return ids.flatMap(id=>{
    const {chance,through}=facingCheck(after(id),hero);
    return [[label(id)+'小盲過牌',chance],[label(id)+'兩家過牌',through]];
  });
}

function smallEV(ids,hero){
  return ids.flatMap(id=>[
    [label(id)+'過牌',moveEV(id,hero,'X')],[label(id)+'打 '+small(id).slice(1),moveEV(id,hero,small(id))]]);
}

// Before a BB holding is known the report weights only SB reach. Divide the
// child by the parent to retain even checks too small for the suit selector.
function sameCards([short,deep],name){
  const start=sb(short),total=mass(start);
  const dealt=new Map(sb(deep).map(r=>[r.combo,r.reach]));
  const checked=new Map(sb(after(deep)).map(r=>[r.combo,r.reach]));
  const mixed=start.reduce((sum,r)=>{
    const n=dealt.get(r.combo);
    if(!n)throw Error('No matching SB hand at 40bb '+r.combo);
    return sum+r.reach*(checked.get(r.combo)??0)/n;
  },0);
  return [[name+' 35bb',rate(short,'X')],[name+' 同一批牌',percent(mixed/total)],[name+' 40bb',rate(deep,'X')]];
}

const first=blindFlop('single-gap',ace[0],six,[...tables.slice(1),...tables.map(after),...quarterReply],{
  title:'盲戰 35bb 到 40bb，為什麼同一手 66 在 AKJ 少過牌，在 JT8 卻幾乎都過牌？',
  tags:['40bb','單缺口','66','A6o','SPR'],
  replyStudy:{id:quarterReply[0],combo:six},
  focusByNode:Object.fromEntries([...tables.map(after),...quarterReply].map(id=>[id,'A6o'])),
  intro:'35bb，你在小盲拿 6♠️6☘️。你開到 3.5bb，大盲加到 9bb，你再加到 15bb，他跟注。翻牌 A❤️K❤️J🔷，底池 31bb，兩家各剩 20bb。三張都比你的 6 大。把翻牌換成 J❤️T❤️8🔷，你還是只有一手小對子，兩次都該過牌嗎？',
  question:'如果起手多 5bb，這兩張翻牌哪一張會讓你更想過牌？',
  feedback:'JT8。這手 66 在 35bb 幾乎每次都打 3.1bb，40bb 卻幾乎都過牌。換成 AKJ，同一手牌反而從一半過牌變成幾乎都打四分之一池。',
  transfer:'你拿 6♠️6☘️，大盲拿 A♠️6🔷。先發 J❤️T❤️8🔷，再發 Q♠️。河牌 9 和 K 都能湊出順子，哪一張能讓你拿回半池？',
  resolution:'9 讓公共牌湊成 Q 高順子，兩家平分。K 讓大盲用手上的 A 做成 A 高順子，你還是只有一對 6。44 張河牌裡，四張 K 和三張 A 會輸，四張 9 平分，其餘 33 張都贏。',
  rule:'兩桌的 SPR 很接近，仍要分開核對大盲拿哪些牌跟到翻牌、小盲拿同一手牌怎麼打。特別留意對手翻前跟進來的弱 A，翻牌一換，它可能從頂對變成你最想遇到的 A 高。',
  sections:[
    step('兩桌都只剩約三分之二池，先固定兩張 6',[
      '40bb 時，前兩次加注都一樣。你再加到 17bb，大盲跟注，底池 35bb，後手 23bb。把剩餘籌碼除以底池，35bb 的 SPR 是 20 除以 31，約 0.65。40bb 是 23 除以 35，約 0.66。',
      '在 AKJ，你用這兩張 6 打四分之一池的頻率從 47.3% 升到 98.2%，金額從 7.75bb 換成 8.75bb。到了 JT8，變化最大的是十分之一池。你原本有 99% 打 3.1bb，只剩 1.4% 打 3.5bb。',
      '別急著套到所有 66。35bb 的 AKJ，黑桃和梅花這一組過牌 51.7%，六種花色搭配平均卻只有約 29%。要看小盲整體，得把每一組都算進去。'
    ],'小盲固定 6♠️6☘️，各有多常過牌',()=>tables.map((id,i)=>[
      label(id)+(i<2?'AKJ':'JT8'),rate(id,'X',six)]),
    '四列都是你先行動。兩張翻牌同樣有兩張紅心，這手 66 都沒有紅心。','%','call'),
    step('只留 35bb 那批牌，改用 40bb 的過牌率呢？',[
      '面對 9bb，小盲在 35bb 只有約 0.59% 加到 15bb，40bb 卻有 5.48% 加到 17bb。翻前用這個尺寸的 66 就從約 0.12 組變成 0.84 組。會不會只是多來一批愛過牌的手牌？',
      '先拿 35bb 的牌來試。在 AKJ，扣掉翻牌後，小盲還有 65 種實際花色組合。每一種在 40bb 都找得到。連 35bb 只占 0.004 組的 5♠️5☘️ 也算。保留它在 35bb 出現的次數，只換成 40bb 同一組底牌的過牌率。JT8 也用相同方法算完 67 種。',
      'AKJ 從 21.53% 降到 2.58%，JT8 從 1.51% 升到 59.10%。兩邊都已經很接近 40bb 的結果。可見光是原有手牌改變打法，就足以讓過牌率往兩個方向走。接著要查，坐在對面的大盲帶了哪些牌來。'
    ],'小盲整體過牌率，中間一列保留 35bb 的牌',()=>[
      ...sameCards(ace,'AKJ'),...sameCards(jack,'JT8')],
    '每三列比較一張翻牌。中間一列是換過牌率的算術練習，沒有重新求解。兩桌的翻前尺寸和大盲的牌也變了，不能只歸因於碼量。','%','call'),
    {...step('大盲也有一張 6，哪一次讓你最難追？',[
      '大盲拿 A♠️6🔷，在 AKJ 中了頂對，還拿走你一張能變成暗三條的 6。你算到河牌只剩約 5% 權益。換到 JT8，你立刻變成領先的一家，還能分到約八成底池。',
      '再把大盲換成 T♠️8☘️。在 AKJ，他還要一張 Q 才能成順。到了 JT8，他已經中了 T 和 8 兩對。兩手大盲的牌都會跟到這兩種 4bet 尺寸，但你希望遇到的那手完全相反。',
      '回到 AKJ，先發 Q♠️。對上 A♠️6🔷，你靠最後一張 6❤️ 獨贏，四張 T 平分。對上 T♠️8☘️，河牌來一張 6 也贏不了順子，只剩三張 T 能平分。回到翻牌，小盲打四分之一池時，大盲拿 T♠️8☘️ 兩桌都棄牌，拿 A♠️6🔷 則兩桌都繼續打。後面換成 T❤️8☘️，看看有紅心又差多少。',
      '同樣發 Q♠️，換到 J❤️T❤️8🔷 那桌。你拿 6♠️6☘️ 對 A♠️6🔷，河牌 9 會讓公共牌成順，兩家平分。河牌 K 卻讓對手用 A 做成最大順子，你自己還是只有一對 6。加上三張 A，總共輸七張、平分四張、贏 33 張。'
    ],'小盲固定 6♠️6☘️，從翻牌發完轉河能分到多少',()=>[ace[0],jack[0]].flatMap((id,i)=>
      duels(nodes[id].board,six,rag,'Ts8c').map(([h,n])=>[(i?'JT8 對 ':'AKJ 對 ')+h,n])),
    '圖上從翻牌開始，兩家都看到攤牌。下方固定 AKJ 的轉牌為 Q♠️，試著換一次大盲底牌，再發 6❤️。'),
    riverStudy:{board:'AhKhJdQs',seats:['SB','BB'],hands:[[six],[rag,'Ts8c']],initial:'6h'}},
    step('把大盲的底牌蓋回去，你多常遇到這些 A 高？',[
      '35bb，大盲拿 A6o 面對 15bb 約有 68% 跟注。40bb 面對 17bb，只剩約 21%。A2o 則從約 27% 跟注降到全部棄牌。把 A2o、A3o、A4o 和 A6o 放在一起看，就知道少了多少你原本能贏的牌。',
      '在 JT8，扣掉你的兩張 6，大盲第一桌有 14.436 組，其中這四種 A 高有 3.384 組。第二桌總共 23.218 組，這批牌卻只剩 0.816 組。你對它們一直都有約 79% 權益。另一邊，對上 AA 你只剩約 10%，而 AA 約從占七分之一變成占四分之一。',
      '到了 AKJ，這批 A 高全都中頂對，你原本只能分到約 8%。少碰到它們，影響就相反。把其他手牌一起算完，66 在 AKJ 的權益從 13.18% 增至 15.70%，在 JT8 卻從 36.21% 降到 25.63%。'
    ],'JT8，小盲拿走兩張 6，大盲跟到翻牌的牌裡各占多少',()=>aceMix(six),
    '只算大盲翻前跟注的牌，A9o 有雙頭順，沒有併入這四種 A 高。'),
    step('攤牌權益少了超過 10%，小注就會虧這麼多嗎？',[
      '先看 JT8。35bb 你過牌的 EV 約 5.87bb，打 3.1bb 約 6.07bb。40bb 過牌約 1.08bb，打 3.5bb 約 1.02bb。第二桌打小注的 EV 比過牌少約 0.06bb。',
      '兩桌用小注的次數差得很遠，實戰更該小心的是把 66 直接推進去。40bb 全下 23bb 的 EV 約為負 3.05bb，比過牌低約 4.14bb。拿對大盲所有牌的 25.63% 去估被跟注後的權益，就會漏掉對手挑牌跟注這一步。'
    ],'JT8，6♠️6☘️ 過牌和打十分之一池的 EV',()=>smallEV(jack,six),
    '在同一桌比較行動。這裡的 EV 已包含後續打法，跟兩家直接攤牌能分到的底池不同。','bb',callAndRaise),
    step('換到大盲拿 A♠️6🔷，誰讓你免費看轉牌？',[
      '這次只知道你在大盲的兩張牌，不能再指定小盲一定有 66。翻出 JT8，35bb 的小盲有約 1.43% 過牌。你有 99.3% 跟著過，從翻牌剛發出來算，只有約 1.42% 兩家都過。',
      '40bb，你遇到過牌的機會升到 53.80%。你只剩 83.1% 跟著過，合起來卻有約 44.70% 能免費看到轉牌。你的 A 高碰到小盲的過牌範圍，權益也從約 9% 升到 18%。',
      '練這個局面時，先問自己對手有多少機會把行動讓給你。只盯著大盲那個 99.3%，反而容易把時間花在很少碰到的決定上。'
    ],'JT8，大盲固定 A♠️6🔷，從翻牌開始算過牌的機會',()=>throughChecks(jack,rag),'兩列都以大盲拿到這手牌並看到 JT8 為起點。第二列再乘上你面對過牌時也過牌的頻率。','%','call'),
  ]
});

const eight=r=>r.key==='88';
const second=blindFlop('queen-turns',after(ace[0]),aq,[ace[0],ace[1],after(ace[1]),...quarterReply],{
  title:'盲戰 35bb，AKJ 上拿黑桃 AQ，小盲過牌後為什麼更常遇到 88？',
  tags:['40bb','單缺口','AQs','88','卡順','阻擋牌'],
  focusByNode:{[ace[0]]:'88',[ace[1]]:'88'},
  intro:'35bb，你在大盲拿 A♠️Q♠️。小盲開到 3.5bb，你加到 9bb，他再加到 15bb。你拿 AQs 在這裡只有約 14% 會跟注，這次跟了。翻牌 A❤️K❤️J🔷，底池 31bb，後手 20bb。小盲過牌。你有頂對，來一張 T 還能做成最大順子。',
  question:'小盲能拿著三條 K 過牌。既然他的強牌還在，你拿 AQ 的權益為什麼從約 57% 升到約 73%？',
  feedback:'三條 K 還在，出現的比例卻跟翻牌剛發出來時不同。再看你能贏的 88，原本只占約一成，等到小盲過牌已經超過四成。',
  transfer:'40bb，你仍在大盲拿 A♠️Q♠️，這次跟到 17bb。翻出 A❤️K❤️J🔷，小盲過牌。假設他把所有 88 都改成下注，其他牌照舊，你還有七成攤牌權益嗎？',
  resolution:'有，約 71.88%。輪到你時，小盲還有不少你領先的 TT、QQ。35bb 做同一個練習，拿走 88 卻只剩約 59.48%。這裡只換掉一手牌的過牌頻率，沒有重算兩家的後續策略。',
  rule:'看到對手過牌，先把你能拿到的兩張底牌扣掉，再看他原先有多少組、其中多少組會過牌。尤其當他很少過牌，一兩種弱牌就足以改變你對整個範圍的判斷。',
  sections:[
    step('同一手 AQ，一張牌都沒發，怎麼多出這麼多權益？',[
      '先回到小盲還沒行動的時候。你的 A♠️ 擋掉他的 A♠️K♠️，沒擋住任何 KK。在能配上你的 1.408 組牌中，KK 還有 0.378 組，約占 27%。',
      '他過牌以後，只剩約 0.332 組，其中 KK 剩約 0.046 組，比例少了一半。你對這批 KK 只有約 15% 權益，少遇到它們，手上的頂對當然就強了一些。',
      '再試一次 40bb。小盲加到 17bb，你跟注，翻牌底池 35bb，後手 23bb。他過牌，你的權益也上升了。可是第二桌有多常輪到你？'
    ],'固定大盲 A♠️Q♠️，對小盲行動前和過牌後的攤牌權益',()=>ace.flatMap(id=>[
      [label(id)+'行動前',percent(facingCheck(after(id),aq).before)],
      [label(id)+'過牌後',percent(dealEquity(after(id),aq))]]),
    '四列都假設兩家看到河牌，平分各拿一半。小盲過牌後，才只對他選了過牌的牌計算。'),
    step('40bb 的小盲拿什麼牌打四分之一池？',[
      '先不指定你有 AQ。在 AKJ，能用兩張底牌直接做成順子的只有 QT。翻前走完這條線，兩個深度的兩家都沒有 QT。小盲拿 AKs 翻出頂兩對，35bb 有約 85% 打 7.75bb，40bb 每次都打 8.75bb。',
      '再看 A8o。這次小盲只有頂對和小踢腳，35bb 有約 55% 過牌，40bb 卻有約 91% 打四分之一池。連一對 Q 加卡順也在第二桌出現。35bb 小盲拿 QQ 面對 9bb 都直接全下，40bb 能加到 17bb 來看翻牌的約有 3.64 組，其中約 94% 打 8.75bb。',
      '小盲打得更勤，是因為他更常中兩對以上嗎？把 AK、AJ、KJ 和暗三條加起來，35bb 約占他的 41%，40bb 只有約 29%。要找過牌去了哪裡，還得看看較弱的那一端。'
    ],'AKJ，小盲整體過牌和打四分之一池的比例',()=>ace.flatMap((id,i)=>[
      [label(id)+'過牌',rate(id,'X')],[label(id)+(i?'打 8.75':'打 7.75'),rate(id,quarter(id))]]),
    '小盲整體過牌從 21.53% 降到 0.74%。其餘大多打十分之一池，兩桌直接全下都不到 0.01%。','%',callAndRaise),
    step('AKJ 上的 88，怎麼改變小盲整體的過牌率？',[
      '35bb，小盲翻前加到 15bb、翻出 AKJ，總共有 1.684 組。其中 88 有 0.156 組，過牌約 93.5%。兩數相乘，約 0.146 組用來過牌。除以原本的 1.684 組，光是拿 88 過牌就占所有行動的 8.66%。',
      '40bb，他有 16.576 組能走到翻牌，88 卻只剩 0.108 組，當中約 20.5% 過牌。算完剩約 0.022 組，分母還大了將近十倍。光是這手牌，對整體過牌率的影響就從 8.66% 降到約 0.13%。',
      '所以這次兩件事都發生了。小盲拿到 88 的比例縮小，真拿到時也比較少過牌。回到你的座位，把 A♠️Q♠️ 加回來，這兩張都擋不到 88。'
    ],'翻出 AKJ 的小盲每一百手裡，有多少手是 88',()=>ace.flatMap(id=>{
      const all=sb(id),n=mass(all);
      return [[label(id)+'拿到 88',percent(mass(all.filter(eight))/n)],
        [label(id)+'拿 88 過牌',percent(mass(sb(after(id)).filter(eight))/n)]];
    }),'同一桌兩列都除以小盲翻牌一開始的全部組數。第二列還沒除以小盲過牌的組數。','%',[null,'call',null,'call']),
    step('你拿黑桃 AQ，過牌的牌裡有多少 88？',[
      '35bb，約 0.146 組 88 全部都能配上你的底牌，放進約 0.332 組過牌裡，這次算出 43.93%。你對這些 88 能拿回約 89% 的底池。這才看得出為什麼你拿著 AQ，會因為他的一個動作多出那麼多權益。',
      '40bb，你的 Q♠️ 擋掉 QQ 六種花色搭配中的三種，還有 1.818 組。小盲拿它過牌的只剩約 0.0176 組，聽起來很少。但能配上你的小盲過牌合計只剩 0.104 組，這幾種 QQ 已經占了約 17%。',
      '再加上約 23% 的 TT、約 21% 的 88。即使 88 比例減半，你手上還是有一手能贏過許多口袋對的頂對。'
    ],'小盲過牌後，大盲拿 A♠️Q♠️ 遇到 88 和 KK 的比例',()=>ace.flatMap(id=>[
      [label(id)+'88',percent(fraction(after(id),aq,eight))],
      [label(id)+'KK',percent(fraction(after(id),aq,r=>r.key==='KK'))]]),
    '這次每一桌都只算小盲已經過牌、又能和你的兩張牌同時出現的組合。'),
    {...step('轉牌 T🔷 讓你做成最大順子，河牌來什麼能讓 88 平分？',[
      '讓小盲亮出 8♠️8☘️。你已經有 A 高順子。河牌若是 8，他雖然變成三條，仍然輸給你。剩下三張 Q 可以讓公共牌成順，其他 41 張都是你贏。',
      '換成 K♠️K☘️。他有三條 K，現在只要公共牌成對就能贏。你拿了一張 A，所以剩兩張 A，外加三張 J、三張 T 和最後一張 K，總共九張。還是三張 Q 平分，這次你只贏 32 張。',
      '小盲若有 T♠️T☘️，轉牌才剛中三條。把最後一張 K 換成三張 K，再把三張 T 換成最後一張 T，能反超你的牌一樣多。'
    ],'轉牌 T🔷，大盲 A♠️Q♠️ 對三種口袋對能分到多少',()=>
      duels('AhKhJdTd',aq,'8s8c',kings,'TsTc'),
    '這三手小盲都可能在翻牌過牌。固定轉牌比較最後 44 張，沒有指定翻牌過牌後大盲的行動。'),
    riverStudy:{board:'AhKhJdTd',seats:['BB','SB'],hands:[[aq],['8s8c',kings,'TsTc']],initial:'Qd'}},
    step('還沒看到 T，你現在要打多少？',[
      '回到翻牌小盲剛過牌。35bb，這手黑桃 AQ 每次都打 3.1bb。比 check back 多約 0.39bb。直接推 20bb 的 EV 約 24.24bb，打 7.75bb 約 24.27bb，兩個都比打 3.1bb 低。',
      '40bb 卻有個值得停下來看的地方。你約有 75% 打 3.5bb、23.2% 打 8.75bb，過牌只有 1.4%。但過牌的 EV 反而比打 3.5bb 高約 0.27bb。',
      '這個差距在提醒你檢查這一步有多常出現。尤其第二桌，小盲很少過牌，行動頻率和 EV 排名不一致，可能有收斂誤差。直接把 75% 記成必須照打的比例，證據並不夠。'
    ],'小盲過牌後，黑桃 AQ 過牌和打十分之一池的 EV',()=>smallEV(ace.map(after),aq),
    '同一桌的兩列才是你這手牌可選的兩種行動。尚未發轉牌，數字也沒有用前一節的 T🔷 當條件。','bb',callAndRaise),
    step('從翻出 AKJ 開始，這個決定有多常輪到你？',[
      '35bb，把約 0.332 組除以 1.408 組，你拿著黑桃 AQ 約有 23.59% 遇到過牌。40bb，約 0.104 組除以 12.144 組，只剩約 0.86%。就算翻牌和你的底牌都固定，第二桌每一千次也只有約九次能選擇免費看轉牌。',
      '你真的 check back 的機會更低。35bb 是零，40bb 把 0.86% 再乘 1.4%，一萬次大概一次。第二桌更常碰到的是小盲打 8.75bb。這手黑桃 AQ 對那批下注的牌有 63.65% 權益，原解每次都推 23bb。跟注的 EV 只少約 0.09bb。'
    ],'固定大盲 A♠️Q♠️，從翻牌剛發出來算到雙方過牌',()=>throughChecks(ace,aq),'這裡只比較黑桃 AQ 已經跟到翻牌的情況。35bb 和 40bb 翻前跟注的頻率也不同。','%','call'),
  ]
});

const opponents=[aces,'TsTc','Qd8s'];
const sets=r=>['JJ','TT','88'].includes(r.key);
const third=blindFlop('kings-or-queens',jack[1],kings,[jack[0],...jack.map(after),...shoves],{
  title:'盲戰 40bb，JT8 有兩張紅心，為什麼 QQ 比 KK 更常推？',
  tags:['35bb','單缺口','超對','卡順','KK','QQ','AA'],
  replyStudy:{id:shoves[1],combo:kings},
  focusByNode:{[after(jack[0])]:'AA',[after(jack[1])]:'AA',[shoves[0]]:'66',[shoves[1]]:'66'},
  intro:'40bb，你在小盲拿 K♠️K☘️，開到 3.5bb。大盲加到 9bb，你再加到 17bb，他跟注。翻牌 J❤️T❤️8🔷，底池 35bb，後手 23bb。你有一手沒紅心的超對。大盲如果中了暗三條，還有兩張 K 能讓你反超。把兩張 K 換成黑桃 Q 和梅花 Q，還多了什麼？',
  question:'你拿 K♠️K☘️ 約有一成直接推。換成 Q♠️Q☘️，在這張翻牌上會更常先過牌嗎？',
  feedback:'QQ 反而有約 95% 直接推。四張 9 都能讓你做成順子。大盲的超對只有 AA。你拿 KK 和 QQ 都落後，能反超的機會卻差得很遠。',
  transfer:'轉牌 9🔷，你拿 Q♠️Q☘️。大盲的底牌從 A♠️A☘️ 換成 T♠️T☘️，哪幾張原本你能贏的河牌會改成輸？',
  resolution:'三張 J、最後一張 T、三張 9 和三張 8。只要公共牌成對，大盲就會有葫蘆或四條。對 AA 你能贏 42 張，換成三條 T 只贏 32 張，另外兩張 Q 仍然平分。',
  rule:'比較兩手超對，先找出對手拿得最多、又比你大的牌，再數你反超的辦法。若兩個行動的 EV 很接近，學會找出哪些轉牌會讓領先者換人，比照背全下比例更有用。',
  sections:[
    step('先保留 KK，回到少 5bb 的那一桌',[
      '35bb 也是小盲開到 3.5bb、大盲加到 9bb。你拿同一手 KK 再加到 15bb，他跟注，底池 31bb，後手 20bb。現在你有 71.6% 直接推，28.2% 打 3.1bb，幾乎從不過牌。',
      '40bb，你只剩 9.9% 推 23bb，過牌和打 3.5bb 各約 45%。兩桌的 SPR 分別約 0.65 和 0.66。看起來你只需要多推三個大盲，為什麼連先下注的次數都少了這麼多？'
    ],'JT8，小盲固定 K♠️K☘️，過牌和直接推的比例',()=>jack.flatMap(id=>[
      [label(id)+'過牌',rate(id,'X',kings)],[label(id)+'全下',rate(id,'RAI',kings)]]),
    '兩列之外的行動有十分之一池和四分之一池。這手 KK 在兩桌打四分之一池都不到 1%。','%',callAndJam),
    step('先找出一起改成過牌的手牌',[
      '35bb，KK 有 0.756 組，占小盲看到 JT8 的 2.092 組裡超過三分之一。六種 KK 平均只過牌 0.3%。40bb 有 3.156 組 KK，比例反而降到約 16%，但這次約有 48% 會過牌。',
      '40bb 的 KK 留下約 1.523 組過牌。另外有 3.344 組 AKs，過牌約 56%，又留下 1.86 組。用這兩批過牌除以起手的 19.97 組，已經占小盲所有行動的約 17%。35bb 的這兩手合起來，連 0.2% 都不到。',
      '再看一眼 55 和 66。40bb 兩手都超過 96% 過牌。加上三種暗三條也都過牌，才形成這個從弱對到強牌都有的過牌範圍。'
    ],'JT8，小盲整體過牌、打十分之一池和全下的頻率',()=>jack.flatMap((id,i)=>[
      [label(id)+'過牌',rate(id,'X')],[label(id)+(i?'打 3.5':'打 3.1'),rate(id,small(id))],
      [label(id)+'全下',rate(id,'RAI')]]),
    '小盲過牌從 1.51% 增至 53.78%。未列出的四分之一池在兩桌都不到 0.5%。','%',['call','raise','jam','call','raise','jam']),
    step('回到你拿 KK 的座位，誰會跟你看到翻牌？',[
      '大盲能加到 9bb 的 AA，35bb 有 1.956 組，40bb 有 5.796 組。兩桌碰到你再加注，這些 AA 都選擇跟注。翻牌也沒用到 A，所以整批都能出現在對面。',
      '你拿 K♠️K☘️，把會撞到這兩張 K 的牌扣掉。35bb，大盲還有 14.818 組，AA 約占 13%。40bb，分母雖然多到 22.886 組，AA 卻已經占四分之一。',
      '大盲拿 A2o、A3o、A4o 或 A6o 跟到翻牌的比例也降了。你對這四種 A 高有約 85% 權益，對 AA 卻只有約 10%。把大盲其餘手牌也放回去，你的權益從 56.07% 掉到 49.54%。'
    ],'小盲拿 K♠️K☘️，大盲跟到 JT8 的牌裡有多少 A 高和 AA',()=>aceMix(kings),
    '這裡的大盲已經跟注翻前的 4bet，還沒面對你的翻牌下注。每桌都用所有能配上你兩張 K 的牌當分母。'),
    step('把兩張 K 換成兩張 Q，先問這手牌能不能來',[
      '35bb，小盲拿 QQ 面對 9bb，六組都全下。到了 40bb，能開到 3.5bb 並面對大盲加注的 QQ 約有 5.16 組，其中約 70% 加到 17bb。現在約 3.64 組能看到這張翻牌。',
      '固定 40bb，先讓大盲亮出 A♠️A☘️，再換成 T♠️T☘️。這兩次你都落後。拿 KK 要一張 K 才能直接反超，拿 QQ 除了兩張 Q，還能靠 9 做成 Q 高順子。兩桌都沒有任何一方帶著 Q9 或 97 翻出順子。',
      '大盲若改拿 Q🔷8♠️，又是另一種差別。他現在有一對 8 加卡順。對上你的 KK，河牌前發一張 9 就有機會贏。對上你的 QQ，他補到的這條順子你也有。'
    ],'40bb，翻牌 JT8，兩手超對對上同三手大盲底牌的攤牌權益',()=>
      matchups('JhTh8d',[kings,queens],...opponents),
    '兩手超對都沒紅心。對手分別是更大的超對、暗三條和底對加卡順。'),
    {...step('轉牌就發 9🔷，大盲手上的那張 Q 值多少？',[
      '大盲有 A♠️A☘️，你拿 KK 還是落後。剩下兩張 K 讓你中三條，四張 Q 可以讓你用 K 做成更大的順子，四張 7 讓公共牌成順，雙方平分。共贏六張、平分四張。',
      '你換成 QQ，轉牌就已經成順。大盲就算河牌中三條 A 也贏不了你。只剩兩張 Q 能讓他靠公共牌平分。從這 44 張河牌算，你能拿走 43 份底池。',
      '現在讓大盲換成 Q🔷8♠️。你拿 KK，他已經做成 Q 高順子。只剩三張 Q 能讓你用 K 湊成更大的順子。拿 QQ 則不管河牌發什麼，都跟他平分。對著這一手，他拿走一張 Q，也拿走了你用 QQ 獨贏的機會。',
      '大盲換成 T♠️T☘️，轉牌 9🔷 上的 QQ 還是領先，卻得躲開三張 J、最後一張 T、三張 9 和三張 8。這十張都會讓大盲做成葫蘆或四條。對 AA 能獨贏的 42 張河牌，對三條 T 只剩 32 張。'
    ],'轉牌 9🔷，小盲平均能分到多少底池',()=>
      matchups('JhTh8d9d',[kings,queens],...opponents),
    '試著把大盲換成三條 T，再發一張 8。這時小盲的順子也贏不了大盲的葫蘆。'),
    riverStudy:{board:'JhTh8d9d',seats:['SB','BB'],hands:[[kings,queens],opponents],initial:'8c'}},
    step('能多追幾張，代表拿 QQ 過牌會少賺很多嗎？',[
      '回到翻牌 JT8，還沒看到轉牌。40bb，KK 對大盲整個跟注範圍有約 50% 權益，QQ 卻有約 59%。兩手直接推的比例分別是 9.9% 和 94.7%。',
      '先別把這個差距拿來估算打錯會少賺多少。KK 過牌和推 23bb 只差約 0.04bb，QQ 的差距連 0.01bb 都不到。QQ 用得多的全下，EV 還稍低，可能有收斂誤差。',
      '這手牌值得學的地方，是為什麼更小的超對也有本錢把籌碼推進去。它對 AA 和暗三條都有機會成順。真的被跟時，這手 KK 的權益降到 43.16%，QQ 還有 52.44%。後面坐到大盲拿 6❤️6🔷 面對全下，再看哪些牌願意跟，怎麼算回小盲推 23bb 的 EV。'
    ],'40bb，JT8 上兩手超對過牌和全下的 EV',()=>[kings,queens].flatMap((h,i)=>[
      [(i?'QQ':'KK')+' 過牌',moveEV(jack[1],h,'X')],[(i?'QQ':'KK')+' 全下',moveEV(jack[1],h,'RAI')]]),
    '每手牌只跟自己的另一個選項比較。打 3.5bb 和 8.75bb 的 EV 也很接近，KK 都在 15.04bb 左右，QQ 都在 22.43bb 左右。','bb',callAndJam),
    step('改坐大盲拿 AA，小盲過牌後還有幾組暗三條？',[
      '這次你在大盲拿 A♠️A☘️，小盲的牌未知。35bb，翻出 JT8，他能配上你底牌的 1.588 組中，只有約 0.0235 組會過牌。裡面有約 0.0058 組 88 和 0.0017 組 TT，光是這兩手就占了約 32%。',
      '40bb，小盲這次有 0.054 組 88、0.516 組 TT，還有 0.036 組 JJ，三種都過牌。明明暗三條有 0.606 組，你卻反而比較少撞上。因為這次小盲能過牌的有 8.524 組，暗三條只占約 7%。',
      '對這些暗三條，兩桌你都只剩約 12% 權益。把剩下的過牌也放回來，35bb 有約六成，40bb 卻接近四分之三。'
    ],'大盲固定 A♠️A☘️，遇到過牌後有多少暗三條、AA 有多少權益',()=>jack.flatMap(id=>[
      [label(id)+'對手有暗三條',percent(fraction(after(id),aces,sets))],
      [label(id)+'你的權益',percent(dealEquity(after(id),aces))]]),
    '暗三條的比例只算小盲已過牌的組合。權益則讓你對這批過牌全部看到攤牌。'),
    step('拿 AA 面對過牌，你有多常直接推？',[
      '35bb，小盲拿 K♠️K☘️ 有七成多直接推。只有他先過牌，才輪得到大盲決定要不要先下注。你拿 A♠️A☘️，約有 1.48% 遇到過牌，其中只有 9% 推 20bb。',
      '40bb，你有約 56.21% 遇到過牌，這次有 88.2% 推 23bb。兩者相乘，從翻牌發出時算，有接近一半會走到小盲過牌、你拿這手 AA 全下。',
      '大盲這時推 23bb、打 3.5bb 和打 8.75bb 的 EV 都在 33.76bb 到 33.79bb 之間。看到 88.2%，先記住這手 AA 有多常能主動下注，再看有哪些大小可以選。'
    ],'固定大盲 A♠️A☘️，面對小盲過牌才開始算',()=>jack.flatMap(id=>[
      [label(id)+'check back',rate(after(id),'X',aces)],[label(id)+'全下',rate(after(id),'RAI',aces)]]),
    '35bb 只剩很少組合會過牌。大盲這次可以自己決定要不要先打。小盲先推時，大盲面對的是跟注或棄牌的決定。','%',callAndJam),
  ]
});

export const oneGap=[first,second,third];
