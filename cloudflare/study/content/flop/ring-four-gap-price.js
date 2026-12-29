import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {answers,fixedReply} from '../turn/turn-responses.js';
import {equity,gain,pct,price,rate,round} from '../turn/seated-evidence.js';
import {against,blindFlop,fraction} from './ring-four-spot.js';
import {matchups,step} from './ring-single-study.js';

const quarter=['f35-sb-bb-AhKhJd-vs-R7p75','f40-sb-bb-AhKhJd-vs-R8p75'];
const small=['f35-sb-bb-JhTh8d-vs-R3p1','f40-sb-bb-JhTh8d-vs-R3p5'];
const jam=['f35-sb-bb-JhTh8d-vs-RAI','f40-sb-bb-JhTh8d-vs-RAI'];
const raised=small.map(id=>id+'-vs-RAI');
const parent=id=>nodes[id].parent;
const level=id=>nodes[id].depth+'bb ';
const heroView=(ids,hand)=>Object.fromEntries(ids.map(id=>[parent(id),hand]));
const both=(ids,hands,read)=>ids.flatMap(id=>hands.map(h=>[level(id)+boardText(h),read(id,h)]));
const share=(id,h)=>pct(equity(id,h));
const call=(id,h)=>rate(id,h,'C');
const profit=(id,h)=>gain(id,h,'C','F',3);
const six='6s6c',kings='KsKc',redKing='KhKc',queens='QsQc';
const kingsBoth=[kings,redKing];

// Hold the bettor's cards fixed. The reply rows contain the BB's reach
// before defending and include hands below the suit selector's cutoff.
function played(id,hero,keep,action){
  const i=nodes[id].actions.findIndex(a=>a.code===action);
  if(i<0)throw Error('Unknown response '+id+' '+action);
  const rows=answers(id,hero).filter(r=>keep(handClass(r.combo)));
  return round(rows.reduce((s,r)=>s+r.reach*r.freq[i],0),3);
}

// At a first bet, the responder owes the entire shove. After a raise,
// the BB moved a full stack but the SB owes only the uncalled difference.
function shoveProfit(id,h,label,seat){
  const {fold,call}=fixedReply(id,h),pot=nodes[parent(id)].pot;
  const risk=nodes[id].pot-pot;
  return [[label+seat+'棄牌',round(fold.share*pot)],
    [label+seat+'跟注',round(call.share*(price(id).final*call.equity-risk))]];
}

const tens=['Th8c','Ts8h','Ts8c'];
const topHearts=tens.slice(0,2);
const nine=['As9h','As9d'];
const redTen=blindFlop('ten-heart',quarter[0],tens[0],[quarter[1],...quarter.map(parent)],{
  title:'盲戰 35bb，AKJ 面對四分之一池，T8 的紅心是哪一張有差嗎？',
  tags:['40bb','單缺口','T8o','TT','卡順','後門同花'],focusByNode:heroView(quarter,'A9o'),
  intro:'35bb，你在大盲拿 T❤️8☘️。小盲開到 3.5bb，你加到 9bb，再跟他的 15bb。翻牌 A❤️K❤️J🔷，底池 31bb，兩家各剩 20bb。小盲下注 7.75bb。你有卡順，再來兩張紅心也能成花，跟得下去嗎？',
  question:'如果把紅心從 T 換到 8，拿 T♠️8❤️，同樣的價格還能跟嗎？',
  feedback:'原解拿 T❤️8☘️ 有 71% 跟注，換成 T♠️8❤️ 只跟 0.5%。這兩手的跟注 EV 卻差不到 0.1bb。先看哪幾張紅心會讓兩家一起成花，再決定這個差距值不值得記。',
  transfer:'你拿 T♠️8❤️，翻牌 A❤️K❤️J🔷，轉牌 Q❤️，河牌 T❤️。公共牌已經有 A 高順子。小盲拿 A♠️9🔷，你能獨贏嗎？',
  resolution:'能。公共牌的 J 是方塊，桌面只有四張紅心。你用 8❤️ 做成同花，小盲只有順子。把他的 9 換成紅心，他也做成同花，兩家共用 A、K、Q、T，他的 9 贏你的 8。',
  rule:'兩手牌能聽同一條順子，還要比後門同花的大小、對手拿得到哪些更大的同花。跟完仍有籌碼時，直接攤牌能分到的份額和跟注 EV 要分開看。',
  sections:[
    step('先把卡順固定，只換紅心',[
      '拿 T❤️8☘️，四張 Q 都能讓你做成 A 高順子。換成 T♠️8❤️ 也是一樣。再試試完全沒有紅心的 T♠️8☘️。三手都是大盲會加到 9bb 再跟到 15bb 的牌，面對 7.75bb，最後這手每次都棄牌。',
      '換到 40bb，小盲再加到 17bb，你跟注，底池 35bb，各剩 23bb。他打 8.75bb，仍然是四分之一池。這次紅心 T 跟注約四成，紅心 8 只有不到一成。兩桌都沒用這三手牌全下。'
    ],'大盲拿三種 T8，面對小盲打四分之一池有多常跟注',()=>both(quarter,tens,call),
    '三手都不同花。紅心依序在 T、在 8，最後一手兩張都沒有紅心。','%','call'),
    step('三手都超過六分之一，為什麼還要棄牌？',[
      '35bb，你再放 7.75bb，跟完底池是 46.5bb。假設兩家接著都過牌到攤牌，你只需要拿回六分之一，約 16.67%。就連沒有紅心的 T8，對小盲打 7.75bb 的牌都還有約 18.72% 權益。',
      '照這個假設，你能多拿回約 0.95bb。可是兩家還各剩 12.25bb，小盲可以再打。原解中這手跟注的 EV 反而約為負 1.22bb。40bb 跟完也還有 14.25bb，並沒有買到兩張一定看得到的牌。'
    ],'面對小盲四分之一池，大盲三手 T8 直接攤牌的權益',()=>both(quarter,tens,share),
    '這六列都把轉牌和河牌發完。只要還有後續下注，就不能拿 16.67% 當成實際跟注的分界。'),
    {...step('轉牌 Q❤️，你已經有順子了',[
      '小盲拿 A♠️9❤️。這手牌在兩桌都每次打四分之一池。你拿 T❤️8☘️，河牌只要再來一張紅心，兩家都成花，你的 T 壓過他的 9。來 J❤️ 更好，你做成皇家同花順。剩下三張 T 會平分，其他 41 張全贏。',
      '改拿 T♠️8❤️，八張紅心全部變成他贏，包括 T❤️。桌上雖然有一條順子，你的同花輸給他的同花。現在你贏 34 張，只有 T🔷 和 T☘️ 平分。',
      '再把他的 9 換成方塊。這次拿紅心 8 反而多贏一張。你把 T❤️ 留在牌堆裡，河牌發出來就從公共牌的順子變成你獨贏的同花。'
    ],'轉牌 Q❤️，兩種 T8 對小盲兩種 A9 的權益',()=>matchups('AhKhJdQh',topHearts,...nine),
    '選 T♠️8❤️，河牌先發 T❤️，只換小盲的 9。上面的圖從轉牌開始算，已經確定你中了卡順。'),
    riverStudy:{board:'AhKhJdQh',seats:['BB','SB'],hands:[topHearts,nine],initial:'Jh'}},
    step('把 A9 放回小盲的下注範圍',[
      '35bb，你拿走 T❤️，小盲會打 7.75bb 的牌裡，沒有比這張 T 更大的紅心。A❤️、K❤️ 已經在桌上，翻前能走到這裡的手牌也沒有 Q❤️ 或 J❤️。',
      '你改拿 T♠️8❤️，光是小盲的 A9o 就有 0.084 組帶 9❤️。再加上能拿 T❤️ 的 AT 和 TT，合計約 0.154 組，占你遇到的下注約 13%。',
      '到 40bb，QQ 已經能加到 17bb 來看翻牌。小盲拿 Q❤️Q☘️ 約 91% 打 8.75bb。現在你拿 T❤️ 也有可能做成同花還會輸，後門的差別要看他能帶哪些牌來。'
    ],'面對四分之一池，小盲手上有更大紅心的比例',()=>both(quarter,topHearts,(id,h)=>
      pct(fraction(id,h,r=>(h==='Th8c'?/[QJ]h/ : /[QJT9]h/).test(r.combo)))),
    '先扣掉大盲的兩張底牌，只看小盲已下注的牌。這是比你大的紅心出現的比例，還沒要求轉河都是紅心。'),
    step('最後看多跟一次要付出多少',[
      '35bb，T❤️8☘️ 跟注比棄牌高約 0.013bb，T♠️8❤️ 低約 0.081bb。剛才看到的兩個跟注率相差超過 70%，EV 其實都很接近棄牌。',
      '40bb 的差距更小。一手多約 0.014bb，一手少約 0.010bb。兩桌面對小注，都應該先查自己有沒有把沒紅心的 T8 也跟進去。兩桌拿它跟注都少賺超過 1bb。'
    ],'AKJ，大盲拿 T8，跟注比棄牌多賺多少',()=>both(quarter,tens,profit),
    '棄牌的 EV 為零。兩手牌的跟注 EV 接近零，都在跟與棄之間。','bb','call'),
    step('把 8 換成另一張 T，現在呢？',[
      'T♠️T☘️ 也在等 Q，卻已經能贏小盲的 66、77。面對四分之一池，35bb 有約 87% 跟注，40bb 只有約 31%。看起來變化很大，跟注的 EV 卻只從約 0.024bb 變成負 0.004bb。',
      '換成 T❤️T☘️，兩桌都全部跟注。這次紅心的差別直接反映在 EV。35bb 跟注約多賺 2.38bb，40bb 約多賺 1.94bb。跟前面的 T8 相比，這裡漏看紅心更容易犯大錯。'
    ],'大盲拿 TT，換掉黑桃 T 以後多常跟注',()=>both(quarter,['TsTc','ThTc'],call),
    '兩桌都是面對小盲打四分之一池。35bb 沒紅心的這手 TT 另有約 0.7% 全下。','%','call'),
    step('坐回小盲拿 6♠️6☘️，這一注打掉哪些更好的牌？',[
      '35bb 你拿這兩張 6 有 47.3% 打 7.75bb，40bb 約 98% 打 8.75bb。大盲的 99 兩桌都棄牌，TT 卻從只棄約 0.14 組變成棄約 1.27 組。另一批棄牌的 T8 現在落後你，但本來還有機會靠一張 Q 反超。',
      '把其他牌放回來。大盲對這手 66 的棄牌率從 18.35% 升至 23.66%。他跟注時，你的權益只有約 10%，他全下時只剩約 9%。先拿下底池的那一部分，對這種小口袋對格外重要。',
      '如果你還坐在大盲拿 A♠️Q♠️，這次小盲打四分之一池，兩桌你都推。這手牌擋住部分 AK，還有頂對和卡順。碰到同一個下注，T8 跟不跟已經很接近，不能只憑兩手都差一張成順來決定怎麼打。'
    ],'小盲固定 6♠️6☘️，大盲拿 99、TT 和 T8o 各棄掉幾組',()=>quarter.flatMap(id=>
      ['99','TT','T8o'].map(k=>[level(id)+k,played(id,six,key=>key===k,'F')])),
    '每手牌先算翻前跟注 4bet 的組數，再乘上面對四分之一池的棄牌率。只列這三類，還有其他棄牌。',' 組','fold'),
  ]
});

const aces=['As6d','As6h','Ah6d'];
const lowA=k=>['A2o','A3o','A4o','A6o'].includes(k);
const pocketSix=blindFlop('small-six',small[1],aces[2],[small[0],...small.map(parent),...raised],{
  title:'盲戰 40bb，JT8 面對十分之一池，A6 一定要有紅心 A 才能跟嗎？',
  tags:['35bb','單缺口','A6o','後門同花','66'],focusByNode:{...heroView(small,'66'),[raised[0]]:'66',[raised[1]]:'66'},
  intro:'40bb，你在大盲拿 A❤️6🔷。小盲開到 3.5bb，你加到 9bb，他再加到 17bb，你跟注。翻牌 J❤️T❤️8🔷，底池 35bb，兩家各剩 23bb。小盲打 3.5bb。你只有 A 高。桌上兩張紅心，加上手裡一張，還要再來兩張才能成花。',
  question:'把紅心 A 換成黑桃 A，就算小盲只打十分之一池，這手還想跟嗎？',
  feedback:'紅心 A 每次都跟。換成黑桃 A 配方塊 6，原解還有約 27% 跟注，但跟注 EV 已經低於棄牌。換到 35bb，連紅心 A 都全部棄牌。對手同樣打十分之一池，押進來的牌卻不同。',
  transfer:'你在大盲拿 A♠️6❤️，翻牌 J❤️T❤️8🔷，轉牌 2❤️，河牌 A❤️。小盲拿 K♠️K☘️ 或 K❤️K☘️，你中了頂對還是同花？兩次都能贏嗎？',
  resolution:'你能用 6❤️ 做成同花。第一手小盲只有一對 K，你贏。第二手他能用 K❤️ 做成更大的同花。A❤️ 看起來既能配上你的 A 又能成花，遇到這一組 KK 卻讓你輸掉底池。',
  rule:'一張紅心可能同時改變你的後門和對手的聽牌。再看下注範圍裡的暗三條有多少，別只拿跟注價格判斷一手 A 高。',
  sections:[
    step('先看你手上的紅心放在哪裡',[
      '40bb，A♠️6🔷 跟注約 27%。把 6 換成紅心，約有七成會跟。改成 A❤️6🔷，這次每次都跟。三手分別是沒有紅心、有一張小紅心和有最大的紅心。',
      '回到 35bb，小盲改加到 15bb，你跟注。底池 31bb，他從 20bb 後手裡打出 3.1bb，這三手全部棄牌。兩桌你都只要再放一份，跟注後就有十二份底池。為什麼同樣的價格，連最好的花色也守不住？'
    ],'大盲面對十分之一池，三種 A6 的跟注率',()=>both(small,aces,call),
    '這三手碰到小注都沒有加注全下。每桌從沒有紅心、紅心 6 排到紅心 A。','%','call'),
    step('有超過十二分之一的權益，還缺哪一步？',[
      '35bb，紅心 A 配方塊 6 對小盲的下注有約 13.49% 權益，已經超過 8.33%。如果你花 3.1bb 能直接攤牌，能分到 37.2bb 的 13.49%，扣掉 3.1bb 還多約 1.92bb。',
      '但在原解，跟注比棄牌少約 0.49bb。跟完還剩 16.9bb。你很多時候需要連續兩張紅心才會贏，即使第一張順利來了，對手也能再下注。',
      '40bb 跟完還剩 19.5bb，這手有約 19.38% 權益，跟注 EV 約 1.22bb。另兩手雖然都有跟注，跟注 EV 卻各比棄牌低約 0.19bb、0.05bb。頻率和 EV 沒有完全對齊，可能有收斂誤差。'
    ],'JT8，大盲拿 A6 跟小注，比棄牌多賺多少',()=>both(small,aces,profit),
    '以大盲現在棄牌為零，跟注的 EV 已經算進雙方在轉牌和河牌的行動。','bb','call'),
    {...step('轉牌發 2❤️，三種 A6 各自想看到什麼？',[
      '先假設小盲是 K♠️K☘️。你拿 A♠️6🔷 只剩三張 A 能贏。把 6 換成紅心，九張紅心也能贏，不過 A❤️ 已經算在那三張 A 裡，合計十一張。',
      '小盲換成 K❤️K☘️。你拿 A♠️6❤️ 立刻只剩兩張能贏。剛才的紅心都幫了他，連 A❤️ 也一樣。只有 A🔷 和 A☘️ 給你更大的一對，又不讓他成花。',
      '這才換你拿 A❤️6🔷。三張 A 都能贏，桌上三張紅心，你和他各拿一張，牌堆裡還有八張。這十一張現在都能讓你獨贏。'
    ],'轉牌 2❤️，對上兩種 KK，大盲能分到多少',()=>matchups('JhTh8d2h',aces,...kingsBoth),
    '兩種 KK 在兩桌都會打十分之一池。固定雙方底牌發完 44 張河牌，這六種配對沒有平手。'),
    riverStudy:{board:'JhTh8d2h',seats:['BB','SB'],hands:[aces,kingsBoth],initial:'Ah'}},
    step('翻牌那一注，真的有這麼多 KK 嗎？',[
      '拿回 A❤️6🔷。35bb，小盲打 3.1bb 的牌裡，KK 約占 22%，暗三條約占 20%。40bb，KK 約占 45%，暗三條卻一組也沒有。這桌小盲拿 JJ、TT、88 都先過牌。',
      '轉牌就算沒紅心，對 KK 你也還有機會靠 A 反超。碰到三條，光來一張 A 通常還差得遠。你對 35bb 那批 KK 約有 17% 權益，對 TT、88 卻只剩約 7%。',
      '手上的 A❤️ 另外還擋掉小盲的 A❤️K❤️。40bb 這手原本有 0.836 組，其中 13.7% 打 3.5bb，約 0.115 組。拿 A♠️6❤️ 擋掉的是 A♠️K♠️，還留著對方的最大同花聽牌。'
    ],'大盲固定 A❤️6🔷，小盲打十分之一池的牌裡有多少 KK 和暗三條',()=>small.flatMap(id=>[
      [level(id)+'KK',pct(fraction(id,aces[2],r=>r.key==='KK'))],
      [level(id)+'暗三條',pct(fraction(id,aces[2],r=>['88','TT','JJ'].includes(r.key)))]]),
    '已扣掉你的兩張牌。這兩桌都只看小盲選了這個尺寸的手牌，不能套到他全下的時候。'),
    step('現在你坐小盲拿 6♠️6☘️，最想打掉哪些牌？',[
      '不再指定大盲有 A6。35bb，你用這手 66 有 99% 打 3.1bb。大盲的 A6o 原本有 1.68 組，你拿走兩張 6，剩 0.84 組，全部棄牌。加上 A2o、A3o、A4o，四種 A 高共有 3.384 組，其中約 2.99 組棄牌。',
      '40bb，同一手 66 只有 1.4% 打 3.5bb。這四種 A 高合計只剩 0.816 組。裡面的 A6o 本來只剩 0.216 組，這次約有 0.134 組跟注。四種加起來棄牌的只剩約 0.33 組。',
      '這些 A 高原本多半落後你。把它們打掉的好處是少給對方機會反超。現在不只這批牌變少了，真的遇到時，它們也比較常跟。'
    ],'小盲拿 6♠️6☘️，大盲四種 A 高面對小注的棄牌和跟注組數',()=>small.flatMap(id=>
      [['棄牌','F'],['跟注','C']].map(([label,code])=>[level(id)+label,played(id,six,lowA,code)])),
    '小盲先下注，分別加總大盲 A2o、A3o、A4o 和 A6o 的回應。大盲拿這四手都沒有全下。',' 組',['fold','call','fold','call']),
    step('把大盲其他的牌也放回來',[
      '35bb，你拿 66 下注，大盲有約 24% 棄牌。40bb 連 6% 都不到。他棄掉的牌如果能看到河牌，兩桌都還能拿到約兩成底池。這就是小注可以保護你這手牌的部分。',
      '剩下的牌怎麼打？兩桌大盲拿三條 T 都每次只跟注。拿 A♠️A☘️ 則每次推。被跟注時你只剩約 26% 和 23% 權益，被推回來時更只剩約 20% 和 21%。',
      '40bb，小盲這種花色的 66 翻牌有 0.14 組，乘上 1.4% 的小注，只剩 0.00196 組。這次算的是你真的選了小注，大盲按原來的策略回應。別把他棄牌不到 6% 當成所有手牌下注都會得到的結果。'
    ],'小盲固定 6♠️6☘️，打十分之一池後大盲怎麼回應',()=>small.flatMap(id=>{
      const {fold,call,raise}=fixedReply(id,six);
      return [[level(id)+'棄牌',pct(fold.share)],[level(id)+'跟注',pct(call.share)],[level(id)+'全下',pct(raise.share)]];
    }),'每桌三列加起來為 100%。40bb 這手牌很少下注，所以保留大盲每一組能跟它同時出現的牌，照各自的跟棄和加注比例重算。','%',['fold','call','jam','fold','call','jam']),
    step('真的被大盲推回來，還能靠紅心 6 跟嗎？',[
      '現在你還在小盲，已經打了十分之一池。35bb，大盲推到 20bb。你打出去的 3.1bb 已經在底池，只要再補 16.9bb，跟完一共 71bb，需要約 23.80% 權益。',
      '你拿 6♠️6☘️ 有約 20.11%，補這筆會少賺約 2.63bb。換成 6❤️6🔷 能多贏一些轉河都是紅心的對局，約有 22.96% 權益，仍差一點。',
      '40bb，你已經打了 3.5bb，被推回來再跟 19.5bb，最後底池 81bb，需要約 24.07%。兩手各有約 20.62% 和 23.56%，還是都棄牌。下一手把 6❤️6🔷 拿到大盲，改成小盲直接推，你面對的全下範圍又不一樣。'
    ],'小盲打了十分之一池再遇到全下，拿 66 跟注比棄牌多賺多少',()=>both(raised,[six,'6h6d'],(id,h)=>{
      const {due,final}=price(id);
      return round(equity(id,h)*final-due,3);
    }),'四列都用小盲已經下注、看到大盲全下時的權益。只扣還要補的籌碼，前一筆小注不用再扣一次。','bb','call'),
  ]
});

const sixes=['6h6d','6s6d'];
const overpairs=[kings,queens];
const deepJam=jam[1];
const pocketCall=blindFlop('six-heart',deepJam,sixes[0],[jam[0],...jam.map(parent)],{
  title:'盲戰 40bb，JT8 拿 66 面對全下，跟注 97% 怎麼還在虧？',
  tags:['35bb','單缺口','66','全下','KK','QQ','後門同花'],focusByNode:heroView(jam,'KK'),
  intro:'40bb，你在大盲拿 6❤️6🔷。小盲開到 3.5bb，你加到 9bb，他加到 17bb，你跟注。翻牌 J❤️T❤️8🔷，底池 35bb。小盲直接推 23bb。你只有一對 6，桌上三張都比它大。要再放 23bb，打光所有籌碼嗎？',
  question:'這手跟注約 97%。把 6❤️ 換成 6♠️ 就每次都棄牌。這兩手選擇跟注或棄牌，EV 各差多少？',
  feedback:'帶紅心的這手跟注比棄牌低約 0.04bb，跟或棄非常接近。沒有紅心卻差了約 2bb。前者的頻率再高，也不能當成一手明顯能靠跟注賺錢的牌。',
  transfer:'你拿 6♠️6🔷，小盲拿 K❤️K☘️。翻牌 J❤️T❤️8🔷，轉牌 2❤️。剩下兩張 6 都能讓你反超嗎？',
  resolution:'只有 6☘️ 會贏。6❤️ 雖然也讓你做成三條，卻讓小盲做成同花。44 張河牌中只有一張贏，沒有平分。',
  rule:'面對全下，先算跟注後的底池，再把手牌對全下範圍的攤牌權益換成 EV。行動頻率很高，仍有可能只是一手跟或棄都差不多的牌。',
  sections:[
    step('換掉一張 6，先看跟注差多少',[
      '40bb，紅心和方塊這組 66 有 97.3% 跟注。換成黑桃和方塊，一次都不跟。兩手都沒有擋到小盲全下的牌，因為他拿來推的牌裡沒有任何一張 6。',
      '再回到 35bb。小盲同樣開到 3.5bb，面對 9bb 改加到 15bb，你跟注。底池 31bb，他推 20bb。這次兩手都棄牌。第二桌要拿回更高的底池比例才能打平嗎？'
    ],'小盲直接全下，大盲拿兩種 66 的跟注率',()=>both(jam,sixes,call),
    '這兩種 66 都會跟注翻前的 4bet。現在是小盲在翻牌第一個動作就推，沒有先打小注。','%','call'),
    step('用最後底池算一次，價格其實稍微變貴了',[
      '35bb，跟 20bb 爭 71bb，需要約 28.17% 權益。40bb，跟 23bb 爭 81bb，需要約 28.40%。原本會棄牌的那桌，價格還便宜一點。',
      '35bb，6❤️6🔷 對全下範圍有約 27.48% 權益，乘以 71bb 再扣 20bb，跟注少賺約 0.49bb。40bb 上升到約 28.35%，算完只差約 0.037bb。兩邊都已經沒有後續下注，這次可以直接這樣算。',
      '40bb，跟注的 EV 略低，頻率卻接近每次都跟，可能有收斂誤差。沒有紅心的 6♠️6🔷 只有 25.89% 權益。硬跟這手一次，比前面那一點誤差大得多。'
    ],'面對小盲全下，兩手 66 跟注比棄牌多賺多少',()=>both(jam,sixes,profit),
    '從大盲看到全下才開始算，先前跟到 15bb 或 17bb 的籌碼已在底池裡。','bb','call'),
    step('四分之一的權益從哪裡來？',[
      '35bb，小盲推進來的約 1.05 組裡，超過一半是 KK，剩下的是 A9o、AJs 和 AKs。40bb 的 7.15 組裡，換成 QQ 約占 42%，KK 約占 12%。QQ 還多一個卡順。你拿紅心 6 對這兩種超對平均只有約 10% 權益。',
      '不過小盲也推一些當下輸給你的牌。40bb 的 A9o 約占四分之一，AK 約占六分之一。對 A9o 你能拿回約 48%，對 AK 約 59%。雙頭順的 A9 雖然現在只有 A 高，卻比兩張高牌的 AK 更容易追上你。',
      '另一個差別藏在 AK 的花色。35bb，A❤️K❤️ 有約 53% 推，40bb 只有 0.5% 推。40bb 的 A♠️K♠️ 卻仍有約 47% 推。所以即使兩桌的 AK 比例很接近，你面對的同花聽牌也可能少很多。'
    ],'大盲 6❤️6🔷 對小盲三批全下手牌的攤牌權益',()=>jam.flatMap(id=>[
      [level(id)+'對超對',against(id,sixes[0],r=>['QQ','KK'].includes(r.key))],
      [level(id)+'對 A9o',against(id,sixes[0],r=>r.key==='A9o')],
      [level(id)+'對 AK',against(id,sixes[0],r=>r.key.startsWith('AK'))]]),
    '每列只跟小盲拿那類牌全下的組合比較。圖上省略了頂對 AJ，還有 40bb 極少推的中對 AT。'),
    {...step('轉牌 2❤️，一張紅心可以多贏九張河牌',[
      '小盲拿 K♠️K☘️，你拿 6❤️6🔷。兩張 6 能反超，九張紅心也都能贏，加起來十一張。就連 K❤️ 讓他中三條，你還是靠同花贏。把手上的紅心 6 換成黑桃，就只剩兩張 6。',
      '現在小盲換成 K❤️K☘️。你拿著紅心 6，剩下的紅心都會讓他做成更大的同花。你靠 6♠️ 和 6☘️ 可以贏，換成不帶紅心的那手卻只剩一張能贏。'
    ],'轉牌 2❤️，大盲兩種 66 對兩種 KK 的權益',()=>matchups('JhTh8d2h',sixes,...kingsBoth),
    '四種對局都從小盲會直接全下的 KK 裡選。兩家已經打光，這裡只換河牌，不再選動作。'),
    riverStudy:{board:'JhTh8d2h',seats:['BB','SB'],hands:[sixes,kingsBoth],initial:'6c'}},
    step('大盲的哪些棄牌，偏偏會被小盲的 KK 擋住？',[
      '換到 40bb 的小盲，先拿 K♠️K☘️。這次你不知道大盲底牌，只知道他跟了 17bb。你推 23bb，大盲的 K4o、K5o、K6o 會全部棄牌。可是你自己拿走兩張 K，這三種牌加起來只剩 1.56 組。',
      '換成 Q♠️Q☘️，你把兩張 K 還給他，這批棄牌剛好增為 3.12 組。另外，你拿走兩張 Q，願意跟注的 Q8o 從 0.99 組降到 0.55 組。Q🔷8♠️ 能跟這兩手牌同時出現，遇到全下也每次都跟。',
      '剛才研究的 66 呢？兩手都沒有擋到任何一張 6。大盲有 0.864 組，約 0.375 組跟注，兩次都一樣。這手很適合練跟注的分界，卻解釋不了 KK 和 QQ 讓對手棄牌的差別。'
    ],'40bb，小盲拿兩種超對全下，大盲有幾組棄牌或跟注',()=>overpairs.flatMap((h,i)=>{
      const name=i?'QQ':'KK';
      return [[name+'，小 K 棄牌',played(deepJam,h,k=>/^K[456]o$/.test(k),'F')],
        [name+'，Q8o 跟注',played(deepJam,h,k=>k==='Q8o','C')],
        [name+'，66 跟注',played(deepJam,h,k=>k==='66','C')]];
    }),'小 K 只算 K4o、K5o 和 K6o。每一列先拿走小盲底牌，再按大盲各種花色的回應加總。',' 組',['fold','call','call','fold','call','call']),
    step('這次真的被跟，兩手超對還有多少權益？',[
      '大盲用 5.796 組 AA 和 4.2 組 A9o 全部跟注，也拿全部 TT、JJ 跟注。你推 KK，大盲跟注的合計約 19.81 組。推 QQ，他跟注的約 19.53 組。兩手都會碰到同樣多的 AA 和暗三條。',
      '你拿 KK，對大盲整個翻前跟注範圍有約 50% 權益，碰到跟注只剩約 43%。改成 QQ，從約 59% 降到約 52%。它有卡順能追上 AA 和暗三條，那個優勢在被跟以後仍然看得到。'
    ],'小盲推 23bb，大盲有多常棄牌？跟注時小盲還有多少權益？',()=>overpairs.flatMap((h,i)=>{
      const {fold,call}=replyEquity(deepJam,h),name=i?'QQ':'KK';
      return [[name+'，大盲棄牌',pct(fold.share)],[name+'，被跟時的權益',replyPercent(call.equity)]];
    }),'棄牌率的分母是能遇到小盲全下的全部大盲組合。權益只對願意跟注的那批牌計算。','%',['fold',null,'fold',null]),
    step('最後，把兩種結果放回同一手全下',[
      '拿 KK 推，大盲有 13.46% 棄牌，你直接贏 35bb，平均貢獻約 4.71bb。被跟時，最後底池 81bb，你平均拿 43.16%，扣掉這次推的 23bb，還有約 11.96bb。再乘約 86.54% 的跟注率，平均貢獻約 10.35bb。',
      '兩筆加起來約 15.06bb。換成 QQ，直接拿下底池的部分約 6.72bb，被跟注的部分約 15.74bb，合起來約 22.46bb。',
      '這樣能還原兩手牌全下的 EV。要決定拿 QQ 該不該推，還要跟它自己過牌的約 22.47bb 比。這次即使你知道了大盲怎麼跟，兩個選項仍然接近。'
    ],'40bb，小盲全下的 EV，分成大盲棄牌與跟注兩部分',()=>overpairs.flatMap((h,i)=>
      shoveProfit(deepJam,h,i?'QQ，':'KK，','大盲')),'每一列都已乘上大盲採取該行動的機率。同一手牌兩列相加就是全下的 EV。','bb',['fold','call','fold','call']),
  ]
});

const draws=['AsQs','AhQh'];
const fixed=['KsKc','TsTc'];
const highDraw=blindFlop('high-draw',small[0],draws[0],[small[1],...small.map(parent),...raised],{
  title:'盲戰 35bb，JT8 面對小注，黑桃 AQ 比紅心 AQ 更想推？',
  tags:['40bb','單缺口','AQs','同花聽牌','卡順','加注全下'],replyStudy:{id:raised[0],combo:draws[0]},
  focusByNode:{...heroView(small,'KK'),[raised[0]]:'66',[raised[1]]:'KK'},
  intro:'35bb，你在大盲拿 A♠️Q♠️。小盲開到 3.5bb，你加到 9bb，他再加到 15bb，你跟注。翻牌 J❤️T❤️8🔷，底池 31bb。兩家各剩 20bb，小盲打 3.1bb。你有兩張高牌和卡順，要跟注還是推 20bb？',
  question:'如果把黑桃換成紅心，你有了最大的同花聽牌。這手牌全下的次數也會變多嗎？',
  feedback:'35bb，黑桃 AQ 有 96% 全下，紅心 AQ 卻全部跟注。紅心 AQ 當然能推，只是跟注的 EV 還高一些。到了 40bb，連黑桃 AQ 都改成幾乎只跟。先看看小盲用哪些牌打小注。',
  transfer:'35bb 你跟注，轉牌 9❤️，河牌 8❤️。你拿 A❤️Q❤️，小盲拿 T♠️T☘️。現在誰贏？',
  resolution:'你贏。公共牌有一對 8，小盲用三張 T 配一對 8 做成葫蘆。你能用 Q❤️ 和桌上的 J❤️、T❤️、9❤️、8❤️ 湊成 Q 高同花順。手上的 A❤️ 不用放進最後五張。',
  rule:'有更強的聽牌，全下未必更常用。先看跟注能留下哪些你領先的牌，再和加注打掉的牌、對手跟注後的權益一起比較。',
  sections:[
    step('兩桌都是十分之一池，你願意推多少？',[
      '35bb，你拿黑桃 AQ，約 4% 跟 3.1bb，96% 推 20bb。換成 40bb，翻前小盲改加到 17bb，你跟注。底池 35bb，他打 3.5bb，你卻只剩 0.1% 推 23bb。',
      '紅心 AQ 就簡單多了。兩桌都每次跟注。別忘了跟注後還有位置，35bb 留下 16.9bb，40bb 留下 19.5bb。下一張牌如果是紅心，這兩手會走到很不同的局面。'
    ],'小盲打十分之一池，大盲拿兩種 AQ 加注全下的比例',()=>both(small,draws,(id,h)=>rate(id,h,'RAI')),
    '另外的選項都是跟注，兩桌都沒有拿這兩手 AQ 棄牌。','%','jam'),
    step('你推得少，是因為黑桃 AQ 變弱了嗎？',[
      '35bb，你拿黑桃 AQ 對小盲下注的牌有 39.44% 攤牌權益。40bb 反而升到 41.11%。紅心 AQ 也從約 59% 升到約 62%。光看能拿回幾成底池，解釋不了全下為什麼變少。',
      '這張翻牌沒有黑桃，即使連發兩張黑桃，你也做不成同花。紅心 AQ 有九張紅心可等，加上四張 9，但 9❤️ 同時幫你成順和成花，合計只有十二張不同的牌。它們又有幾張能讓你一直領先到河牌？'
    ],'只算小盲已經打了小注的牌，大盲兩種 AQ 的權益',()=>both(small,draws,share),
    '看到小注後，先假設雙方都會攤牌。這個數字還沒有排除面對全下會棄牌的小盲底牌。'),
    step('把小盲的 KK 和兩種暗三條分開',[
      '35bb，你拿 A♠️Q♠️，小盲打 3.1bb 的牌剩 0.880 組。KK 約 0.178 組，TT 和 88 加起來約 0.166 組。遇到 KK，你有約 32% 權益，遇到這兩種暗三條卻只有約 25%。',
      '40bb，你能配到的 1.768 組裡，KK 約有 0.762 組，TT 和 88 卻都不打這個尺寸。像 T♠️T☘️，35bb 有 98.2% 打 3.1bb，40bb 每次先過牌。',
      '拿 KK 做比較時也要注意自己的花色。你改拿紅心 AQ，雖然沒有擋住任何一手 KK，對這批超對的權益卻升到約 56%。你願意把它留到下一張牌，還是想現在就打光？'
    ],'大盲固定黑桃 AQ，小盲的小注裡有多少 KK、TT 和 88',()=>small.flatMap(id=>[
      [level(id)+'KK',pct(fraction(id,draws[0],r=>r.key==='KK'))],
      [level(id)+'TT 和 88',pct(fraction(id,draws[0],r=>['TT','88'].includes(r.key)))]]),
    '兩桌都先移走 A♠️Q♠️，再按小盲拿每一手牌打十分之一池的頻率加權。'),
    {...step('35bb，先發一張兩手都想要的 9❤️',[
      '小盲拿 K♠️K☘️。你手上若是黑桃 AQ，已經有 Q 高順子。河牌只怕剩下三張 Q，因為他能用 K 做成更大的順子。換成紅心 AQ，你已經有同花，44 張河牌全部都贏。',
      '小盲換成 T♠️T☘️。你拿黑桃 AQ，河牌發 Q 改成平分，但三張 J、最後一張 T、三張 9 和三張 8 都讓他反超。你贏 31 張，平分三張。',
      '換回紅心 AQ。這回三張 Q 你全贏，連一張原本讓對方做成葫蘆的 8 也能贏。是哪一張？'
    ],'35bb，9❤️ 發出後，大盲 AQ 對 KK 和 TT 的權益',()=>matchups('JhTh8d9h',draws,...fixed),
    '這兩手小盲都會在 35bb 打 3.1bb。選 T♠️T☘️，試著發出 8❤️，再換大盲的花色。'),
    riverStudy:{board:'JhTh8d9h',seats:['BB','SB'],hands:[draws,fixed],initial:'8h'}},
    step('回到翻牌，比較跟注和加注全下',[
      '35bb 的黑桃 AQ，跟注 EV 約 10.631bb，推 20bb 約 10.622bb。原解雖然有 96% 推，兩者卻差不到 0.01bb，用得多的全下還稍低，可能有收斂誤差。40bb 跟注約 11.115bb，推 23bb 約 10.835bb，才有比較清楚的差距。',
      '紅心 AQ 呢？35bb 跟注約 22.80bb，推約 22.61bb。40bb 跟注約 27.30bb，推約 26.79bb。這手即使推了也很有競爭力。跟注能留下對手原先的小注範圍，包含你有機會在轉牌直接打敗的超對。'
    ],'大盲拿 A♠️Q♠️，跟注和加注全下的 EV',()=>small.flatMap(id=>
      [['跟注','C'],['全下','RAI']].map(([name,code])=>[level(id)+name,gain(id,draws[0],code,'F',3)])),
    '兩桌都從小盲已經打小注開始算。現在推的是大盲，小盲已經下注的 3.1bb 或 3.5bb 算在底池裡。','bb',['call','jam','call','jam']),
    step('真的推回去，小盲會拿什麼牌棄牌？',[
      '35bb，你拿黑桃 AQ 推到 20bb。小盲的 55 約 0.0235 組、66 約 0.1137 組，這兩手全部棄牌。拿 77 多了一個卡順，就會跟注。A9o 有雙頭順也跟注，KK 和兩種暗三條更是都跟。小盲合計棄牌約 15.59%。',
      '40bb，棄牌多了 44、A2o、A3o 和 A7o。可是一開始打小注的 66 只剩約 0.031 組。全部棄牌約 0.178 組，雖然比 35bb 多，放在約 1.768 組的小注裡卻只有約 10%。',
      '你被跟時的權益只從約 37% 升到 38%。原本你領先的 A9o 兩桌都還會跟，領先你的 AKs 也都跟。40bb 就連 KQo 都願意再補 19.5bb，它還有 9 和 A 兩頭可以成順。'
    ],'大盲固定黑桃 AQ 推回去，小盲多常棄牌？被跟時大盲還有多少權益？',()=>raised.flatMap(id=>{
      const {fold,call}=fixedReply(id,draws[0]);
      return [[level(id)+'小盲棄牌',pct(fold.share)],[level(id)+'被跟時的權益',replyPercent(call.equity)]];
    }),'40bb 這組黑桃 AQ 跟到翻牌約 0.072 組，再乘 0.1% 的加注率，只剩 0.000072 組。這裡把小盲面對全下的牌逐一配回你的黑桃 AQ。','%',['fold',null,'fold',null]),
    step('大盲拿黑桃 AQ 推的 20bb，能拿回多少？',[
      '35bb，對手棄牌，你直接拿到 31bb 加上他的 3.1bb。乘以約 15.59% 的棄牌率，平均貢獻約 5.32bb。被跟注時，你平均分到 71bb 的 37.02%，扣掉這次推的 20bb，再乘 84.41% 的跟注率，另外貢獻約 5.31bb。',
      '兩筆用原來的精度相加，得到約 10.62bb。換到 40bb，靠小盲棄牌拿到的部分降到約 3.87bb，被跟注的部分升到約 6.97bb，全下合計約 10.84bb。這一桌跟 3.5bb 的 EV 升到約 11.12bb，才讓跟注拉開一點距離。',
      '注意你推的是完整的 20bb 或 23bb。少付前一筆小注的那個人是小盲，他只要補 16.9bb 或 19.5bb。把你自己這次推進去的金額也減掉一筆小注，就會把全下估得太好。'
    ],'黑桃 AQ 全下的 EV，拆成小盲棄牌和跟注兩部分',()=>raised.flatMap(id=>
      shoveProfit(id,draws[0],level(id),'小盲')),
    '同一桌兩列相加就是大盲這次全下的 EV。圖上各自四捨五入，合計可能差 0.01bb。','bb',['fold','call','fold','call']),
    step('換成紅心 AQ，你還希望對手把 66 棄掉嗎？',[
      '這次做個假設。原解紅心 AQ 兩桌都只跟注。假如你也拿它全下，小盲照原來的方式回應，35bb 的 55 和 66 還是全部棄牌。兩手都沒擋到這些口袋對。',
      '黑桃 AQ 對這批棄牌有約 53% 權益，換成紅心 AQ 已經有約 71%。同樣能讓小盲現在就棄牌，黑桃 AQ 打掉的是原本比較有機會贏你的牌。反過來說，拿紅心 AQ 跟注，你還能留下這些對局。',
      '40bb，這個差別仍在。紅心 AQ 對會棄牌的牌約有 82% 權益。這些數字能說明你放棄了哪些對局。要知道留到轉牌實際能多拿多少價值，還得看雙方之後怎麼下注，不能直接把那 82% 當成跟注的收益。'
    ],'假設大盲推回去，小盲會棄掉的牌若能攤牌，兩種 AQ 各能分多少',()=>both(raised,draws,(id,h)=>
      replyPercent(fixedReply(id,h).fold.equity)),
    '只用小盲會棄掉的組合計算權益。紅心 AQ 的全下是比較用的假設，原解沒有拿它推。'),
  ]
});

export const gapReplies=[redTen,pocketSix,pocketCall,highDraw];
