import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {boardText} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {jointDeal} from '../../deal-mass.js';
import {replyEquity} from '../../reply-equity.js';

const leads=['c20-BTN-7d6c5c-vs-R1p8','c30-BTN-7d6c5c-vs-R1p9','c50-BTN-7d6c5c-vs-R2'];
const jam='c20-BTN-7d6c5c-vs-RAI';
const small='c30-BTN-7d6c5c-XB',big='c30-BTN-7d6c5c-X-vs-R3p15';
const round=(x,n=2)=>+x.toFixed(n);
const pct=(x,n=1)=>round(x*100,n);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const depth=id=>nodes[id].depth+'bb';

function evidence(id,combo,...others){
  const nodeIds=[...new Set([id,...others].flatMap(k=>[nodes[k].parent,k]))];
  return {replyStudy:{id,combo},nodeIds,focus:handClass(combo),spectrum:nodes[id].parent};
}

// The named classes have no sub-threshold rows. These counts use one
// player's reach, before conditioning on any particular opposing cards.
function mass(id,key,move){
  const actions=nodes[id].actions;
  return suitDecisions(id,key).reduce((sum,{reach,freq})=>sum+reach*freq.reduce((v,p,i)=>
    v+(actions[i].code.startsWith(move)?p:0),0),0);
}
const raisedNuts=id=>mass(id,'98s','R')+mass(id,'98o','R');

// 4h3s blocks no 98. It can only split on a public nine-high straight
// (three remaining nines times three eights, in either order).
function removeNuts(id){
  const {raise,runouts}=replyEquity(id,'4h3s'),n=raisedNuts(id);
  const left=(raise.mass*raise.equity-n*9/(2*runouts))/(raise.mass-n);
  return [[depth(id)+' 原解',pct(raise.equity)],[depth(id)+' 去掉 98',pct(left)]];
}

function jamRange(){
  const {rows}=jointDeal(jam).find(p=>p.pos==='BB');
  // Pair + draw hands belong to the pair first. 98, 84 and 43 never shove.
  const groups=[['一對 7',/7/],['一對 6',/6/],['一對 5',/5/],['沒對，雙頭順',/[84]/],['沒對，卡順',/[93]/]];
  const counts=new Map(groups.map(([name])=>[name,0]));
  for(const {key,reach} of rows){
    const [name]=groups.find(([,ranks])=>ranks.test(key));
    counts.set(name,counts.get(name)+reach);
  }
  return Array.from(counts,([name,w])=>[name,round(w)]);
}

const btn=combo=>jointDeal(jam).find(p=>p.pos==='BTN').rows.find(r=>r.combo===combo);

// Each of these two K9o hands beats 9d8h on 45 double-club runouts.
// 129 runouts include an eight, nine of them already counted as wins.
function extraStraight(combo){
  const {equity,available}=btn(combo),hand=boardText(combo);
  const vs98=(45+(129-9)/2)/990;
  const changed=(equity*available+vs98)/(available+1);
  return [[hand+' 原解',round(equity*41.5-18,3)],[hand+' 加一組',round(changed*41.5-18,3)]];
}

function prices(combos,value){
  return combos.flatMap(c=>[small,big].map(id=>[boardText(c)+(id===small?' 1.9':' 3.15'),value(id,c)]));
}

export const leadResponseLessons=[
  {
    id:'lead-straight',title:'大盲拿小順，為什麼被加注的勝率比被跟還高？',
    tags:['Chip EV','20bb','30bb','50bb','BTN','BB','SRP','主動下注','43o','98s','99'],
    ...evidence(leads[0],'4h3s',...leads.slice(1)),
    holding:'4h3s',
    intro:'20bb，BTN 開到 2bb，你在大盲拿 4❤️3♠️ 跟。翻牌 7🔷6☘️5☘️，底池 5.5bb。你有順子，輸給 84 和 98。你先打 1.8bb，BTN 加注。',
    question:'把 BTN 跟注和加注的牌分開，假設都能直接攤牌，哪一群更常贏過你？',
    feedback:'先想像 BTN 拿 99。轉牌發一張 K，很多原本打得贏的 K high 就反超了。換成 98，K 反而可能讓那些 K high 開始跟注。同一張轉牌對這兩手牌的影響，會反映在現在誰想加注。',
    sections:[
      {title:'把六組 99 和四組 98s 分開看',paragraphs:[
        '在這桌，BTN 翻前開到 2bb 的牌裡有四組同花 98，不同花的沒走這條線。84、43 也都不在裡面。翻牌面對小注，這四組最大的順子全部只跟，連三條 7 和三條 6 也都只跟。',
        '換成 99、TT，各有六組，全部加注。加注裡還找得到 A9o，甚至 A❤️9☘️ 有九成九直接推。它現在贏大盲會打出來的 K🔷9❤️，碰到一對有時還能靠 A 反超，來 8 又有機會做成大順。',
        '圖裡算的是走到這一步的組數。A9o 原本有十二種花色，每組只有 65% 走這條翻前線，合計 7.8 組。再分別乘上每種花色的加注率，才得到約五組。',
      ],chart:chart('20bb 面對 1.8bb，BTN 拿幾組牌加注？',()=>[
        ['98s',mass(leads[0],'98s','R')],['三條',round(['77','66','55'].reduce((s,k)=>s+mass(leads[0],k,'R'),0))],
        ...['99','TT','A9o'].map(k=>[k,round(mass(leads[0],k,'R'))]),
      ],'加注包含全下。九組三條只有約 0.15 組加注。若把順子、三條全算在加注裡，會同時高估加注的牌力、低估跟注的牌力。','raise',' 組')},
      {title:'拿 99 加注，擋掉了哪些順子？',followCombo:'4h3s',paragraphs:[
        '把自己換到 BTN。大盲會用約 5.86 組 98 打 1.8bb，拿著 9♠️9❤️，扣完撞牌只剩 2.85 組。但 84 和 43 一組都沒少。真碰到 43，轉牌發一張 8，99 還能反超成九高順。',
        '9♠️9❤️ 加到 4.8bb，比跟注多約 0.375bb。9♠️8♠️ 用同樣大小卻比跟注少約 0.313bb。後者現在已經最大，保留大盲下一街會繼續打的弱牌有價值。至於加注後能趕走哪些牌，還要看大盲的下一步，這裡沒有直接算它的棄牌率。',
        '再坐回大盲，固定拿 4❤️3♠️，扣掉 BTN 用到這兩張牌的組合，把跟注和加注兩群分別發到河牌。20bb 甚至只看 BTN 直接推的那一群，小順還有 87.1% 權益。',
      ],chart:chart('大盲拿 4❤️3♠️ 先打，對 BTN 各種回應的攤牌權益',()=>leads.slice(0,2).flatMap(id=>{
        const {call,raise}=replyEquity(id,'4h3s');
        return [[depth(id)+' 被跟',pct(call.equity)],[depth(id)+' 被加',pct(raise.equity)]];
      }),'換到 30bb，被跟的權益還在八成上下，變的是加注那一群。兩桌的跟注都會再打兩街，圖上先假設雙方免費看到攤牌。')},
      {title:'加深十個盲，先從翻前找多出來的牌',paragraphs:[
        '30bb 時 BTN 開到 2.1bb，大盲在 5.7bb 打 1.9bb。這次 BTN 有十二組 98o，光是它們就有 7.31 組加注。四組 98s 也開始分流。9♠️8♠️ 約有 47% 加到 5.05bb，9☘️8☘️ 卻還是全部跟。',
        '20bb 跟完，身後 16.2bb，底池 9.1bb。30bb 跟完，身後 26bb，底池 9.5bb。想在河牌以前把籌碼打完，後者得下更大的注，拿最強的牌早點把底池造大就多了一個理由。',
        '9☘️8☘️ 擋掉一部分能跟注的同花聽牌，自己也比較不怕再來一張梅花。這能解釋為什麼有理由慢打。兩個條件一起改變，單靠這組比較，分不出各自影響多大。',
        '50bb，BTN 拿 7♠️7❤️ 卻有約 82% 跟注。最大的暗三條擋掉不少能繼續的頂對，卻一組 98 都沒擋到。即使牌力很強，把底池造大能碰到的較弱手牌也和自己拿 98 時不同。',
      ],chart:chart('面對約 33% 底池，BTN 用多少組 98 加注？',()=>leads.map(id=>[depth(id),round(raisedNuts(id))]),
        '50bb 開到 2.3bb，大盲在 6.1bb 打 2bb 的比例只有 2.2%。表裡已經假設他打了。不能因為看到 12.72 組，就以為深碼常常會走到這裡。','raise',' 組')},
      {title:'拿掉加注裡的 98，還差多少？',paragraphs:[
        '固定 30bb，大盲的 4❤️3♠️ 不會擋到任何 98。BTN 加注約有 104 組，其中 8.55 組是 98。小順碰到這些牌，唯一有份的情況是轉河各來一張 9 和 8，讓桌面自己成九高順。',
        '兩家底牌翻開，剩三張 9、三張 8。990 種轉河組合裡，只有九種能平分，權益不到 0.5%。從加注那群扣掉這些組合的分量和它們分給小順的權益，再除以剩下的組數。',
        '兩桌都回到約 79%，還是低於 20bb 的 83%。所以 98 可以解釋一大段落差，其他加注的牌也有變。這個試算固定了其他每手牌的打法，沒有重新求解。',
      ],chart:chart('4❤️3♠️ 被加注的權益，試算只拿掉對方的 98',()=>leads.slice(1).flatMap(removeNuts),
        '50bb 雖然加注的 98 比 30bb 多了四組，加注總數也從約 104 組變成 167 組。兩桌裡 98 都只占約 8%，對小順的影響接近。')},
    ],
    rule:'拿到小順被加注，先找對方翻前帶進來哪些更高的順子，再問其中多少會急著加注。遇到喜歡用大順慢打、會用超對搶保護的對手，也得重新評估他的平跟有多強。',
    transfer:'50bb 看到 98 常加注，可以順便把最大的三條也放進加注嗎？',
    resolution:'7♠️7❤️ 仍有約 82% 跟注。它自己擋了很多能跟注的頂對，卻沒擋到 98。同樣是強牌，願不願意立刻加注，還要看自己擋掉了哪些跟注。',
  },
  {
    id:'lead-jam',title:'底池 5.5bb，大盲推 18bb，BTN 拿 K high 也能跟注？',
    tags:['Chip EV','20bb','BTN','BB','SRP','主動全下','53o','K9o','跟注門檻'],
    ...evidence(jam,'5d3h',leads[0]),
    replayFrom:jam,holding:'Ks9c',focusByNode:{[jam]:'K9o'},
    intro:'20bb，BTN 開到 2bb，大盲跟。翻牌 7🔷6☘️5☘️，大盲把剩下的 18bb 一次推進 5.5bb 的底池。你坐 BTN，拿 K♠️9☘️，只有 K high 和一個等 8 的卡順。',
    question:'這手牌最需要擔心的，是對方手上有幾組順子，還是有幾組跟你一樣連一對都沒有的牌？',
    feedback:'兩個都得數。大盲能拿 98、84、43 看到這張翻牌，但要找到他實際推進來的牌，會先看到 7❤️4🔷、5🔷3❤️，甚至 K☘️9♠️。順子在這個尺寸裡一組都沒有。',
    sections:[
      {title:'能打光的牌，為什麼先留在小注和過牌？',paragraphs:[
        '大盲在這張翻牌約 18% 直接推。先拿 9🔷8❤️ 來看。它現在最大，約 64% 過牌，剩下打 1.8bb。這兩個選擇的 EV 都在 11.5bb 左右。直接全下只剩 9.67bb。',
        '拿最大順子，對方用一對跟小注，自己通常很高興。換成頂對帶雙頭順的 7❤️4🔷，看到一手兩張高牌棄牌，也少了被反超的機會。它有 65.3% 攤牌權益，實際全部直接推。把所有走到全下的牌攤開，先依有沒有對子分組。',
        '大盲推進來的約 132 組裡，沒有兩對、順子，也沒有拿兩張梅花的直接同花聽牌。圖裡有對子就先算進對子，所以 74 歸在一對 7，5🔷3❤️ 歸在一對 5。剩下沒中的牌，全都還能靠一張轉牌補成順子。',
      ],chart:chart('大盲直接推 18bb 的組成，尚未扣 BTN 底牌',jamRange,
        '沒對的牌合起來約 47 組。只要對手把這些牌留在小注或過牌，看到他推就得重算，不能直接照搬這桌的跟注範圍。','jam',' 組')},
      {title:'被跟會虧損，為什麼還願意推？',followCombo:'5d3h',paragraphs:[
        '固定大盲拿 5🔷3❤️。底對，來一張 4 能做成七高順。扣掉 BTN 所有用到 5🔷 或 3❤️ 的牌，剩下約 436 組，其中 62% 會棄牌。光是這一邊，平均每次推就拿回 0.62 × 5.5，約 3.41bb。',
        '有人跟就得攤牌，最後底池是 41.5bb。大盲對跟注這群只剩約 35.4% 權益。分得的底池扣掉推進去的 18bb，平均虧 3.31bb。乘上約 38% 被跟的機會，這邊平均要扣掉 1.26bb。',
        '兩邊合起來，全下的 EV 約 2.15bb，過牌是 2.12bb。另一個看法是只看棄牌的牌。這群原本還能分走約三分之一底池，乘上棄牌率，大盲讓對方放棄了整個範圍約 20.8% 的攤牌權益。這筆好處已經算進直接贏底池的部分。',
      ],chart:chart('大盲 5🔷3❤️ 對 BTN 不同手牌的攤牌權益',()=>{
        const r=replyEquity(jam,'5d3h');
        return [['所有牌',pct(r.total.equity)],['棄牌那群',pct(r.fold.equity)],['跟注那群',pct(r.call.equity)]];
      },'BTN 棄牌的牌也有目前領先的。像 A♠️5♠️，對這手底對贏踢腳，但對整個全下範圍只剩約 39.6%，最後棄牌。')},
      {title:'坐回 BTN，哪一張梅花讓 K9 站得住？',paragraphs:[
        '現在輪到你補 18bb，攤牌要拿到 18 ÷ 41.5，約 43.37% 才打平。若眼前的對手真的亮出 5🔷3❤️，K♠️9☘️ 對它只有約 38.3%。還要算進大盲會推的其他牌，才能看出差別。',
        '先固定 K♠️，把 9❤️ 換成 9☘️。若轉河都來梅花，後者就多了一種贏法。這裡可以把擋牌的影響拆開來看。暫時只留兩手 K9 都能遇到的大盲組合，逐手發完，兩者權益約 40.82% 和 43.83%。',
        '再各自放回實際能碰到的牌，還是差約 3%。大盲推進來的牌沒有兩張梅花，所以只說「9☘️ 擋到對方同花聽牌」解釋不了這個差距。換成 K☘️9♠️，跑出四張公共牌梅花時，自己還有更高的同花。',
        '把 K♠️9❤️ 換成 A♠️9❤️，還是沒有梅花，對大盲的全下卻有約 44.25% equity，跟注比棄牌多約 0.36bb。碰到對方拿 K9 推，兩手都沒補到，A high 仍然能贏。算完順子和同花，別漏掉這些靠踢腳贏的底池。',
      ],chart:chart('對大盲原本的全下範圍，BTN 還有多少權益？',()=>[
        ['打平門檻',pct(18/41.5,2)],...['Ks9h','Ks9c','Kc9s'].map(c=>[boardText(c),pct(btn(c).equity,2)]),
      ],'K♠️9☘️ 只比門檻高約 0.04%，原解約 21% 跟。這麼接近，求解精度也可能影響混合比例。要記得的是它多容易因對手的打法改變。')},
      {title:'把最開始那一組大順放回去',paragraphs:[
        '假設這個對手會拿 9🔷8❤️ 全部直接推。其他牌照舊，只有這一組從過牌、小注改到全下。你拿 K♠️9☘️ 時，扣掉撞牌，大盲原先約有 117.65 組。多算這一組會怎樣？',
        '對上 9🔷8❤️，要連來兩張梅花才能贏。剩十張梅花，湊成 45 種。其餘轉河裡，有 120 種會發出 8 讓兩人平分。權益只有約 10.6%。把它加進原本的加權平均，再乘上 41.5bb、扣掉 18bb。',
        '兩手 K9 對新增的這一組都是 10.6%，受的影響很接近。但 K☘️9♠️ 原本還能多賺約 0.18bb，足以負擔這一點改變。K♠️9☘️ 就不夠了。',
      ],chart:chart('跟注比棄牌多賺多少？試算大盲多推一組 9🔷8❤️',()=>['Ks9c','Kc9s'].flatMap(extraStraight),
        '這裡只動了大盲的一組牌，沒有請雙方重新調整。實戰若對手也少推幾組沒對的聽牌，還要再檢查一次。',null,'bb')},
    ],
    rule:'面對翻牌直接全下，先算跟注門檻，再找對方願意推的最弱一對和沒對的聽牌。當一手牌只多賺一點點，試著加回一組強牌，比背下混合比例更有用。',
    transfer:'K♠️9❤️ 沒有梅花直接棄牌。換成 A♠️9❤️，也沒梅花，還是棄牌嗎？',
    resolution:'對原本的全下範圍，A♠️9❤️ 有 44.25%，跟注多賺約 0.365bb。對方拿 K9 推，兩手都沒補到時 A high 還是贏。先把沒對的牌數進來，才看得出高牌的差別。',
  },
  {
    id:'lead-price',title:'BTN 多打 1.25bb，大盲的 Q9、Q5 和小順怎麼調整？',
    tags:['Chip EV','30bb','BTN','BB','SRP','過牌加注','下注尺寸','Q8s','Q9o','43o'],
    ...evidence(big,'Qc8c',small),
    intro:'30bb，BTN 開到 2.1bb，大盲跟。翻牌 7🔷6☘️5☘️，大盲過牌，底池 5.7bb。BTN 有兩個常用的尺寸，1.9bb 跟 3.15bb。面對前者，大盲約 29% 棄牌，面對後者約 41%。',
    question:'多打這 1.25bb，想趕走的是兩張高牌，還是已經中對的牌？',
    feedback:'先看大盲拿 Q🔷5❤️。面對 1.9bb，幾乎每次都跟。面對 3.15bb，卻有 99% 棄牌。這是底對，還有比它更能解釋棄牌差距的一手牌，連一對都沒有。',
    sections:[
      {title:'增加最多的棄牌是 Q9o',paragraphs:[
        '大盲拿 Q🔷9❤️，約 67% 走到過牌這一步，其餘主動下注。面對 1.9bb，它從不棄牌。面對 3.15bb，幾乎全部棄牌。這手牌大約多貢獻 0.67 組棄牌。其他花色也一樣，先乘上走到過牌的分量再相加。',
        '把這個算法用在每一類手牌，就能找到對總量影響最大的那幾類。Q9o 有約 7.51 組過牌，兩個價格分別棄牌 0.31 和 4.58 組。Q5o 雖然有一對，增加的棄牌只比它少一點。',
        '這裡大盲都是拿同一批牌過牌，BTN 打兩個尺寸的組成卻不同。以 88 到 AA 為例，打 1.9bb 的牌裡約有 6% 是超對，打 3.15bb 的約有 14%。所以大盲同時換了價格和要對抗的範圍。',
      ],chart:chart('面對 3.15bb，比面對 1.9bb 多幾組棄牌？',()=>['Q9o','Q5o','J9o','K5o','J5o'].map(k=>[
        k,round(mass(big,k,'F')-mass(small,k,'F')),
      ]),'這是還沒指定 BTN 底牌時的組數差。一手極少過牌的牌，就算從全部跟注變成全部棄牌，也不一定會出現在前面。','fold',' 組')},
      {title:'Q high 有三成五權益，跟注怎麼還虧？',paragraphs:[
        '面對 3.15bb，大盲補進去以後，底池會有 12bb。假如跟注後就攤牌，拿回 26.25% 就打平。Q🔷9❤️ 對這一注有約 35.1% 權益，實際跟注卻比棄牌少賺 0.216bb。',
        '要是轉牌發 2♠️，手上還是 Q high，對手可以繼續下注。即使補到 Q，也還是輸 AQ、KK 和翻牌就有的順子。原本算進去的河牌，有些必須再跟注一次才能看到。',
        '保持 Q🔷，把 9❤️ 換成 9☘️。轉牌再來梅花就多了同花聽牌。對方打 3.15bb 的兩張梅花組合也從約 12.18 組減到 9.15 組。這兩個好處一起出現，跟注又回到略高於棄牌。',
      ],chart:chart('大盲拿 Q9 跟注，比棄牌多賺多少？',()=>prices(['Qd9h','Qd9c'],(id,c)=>{
        const {ev}=suitDecision(id,c);
        return round(ev[index(id,'C')]-ev[index(id,'F')],3);
      }),'不能只說梅花 9 擋到大順。扣完底牌後，對手打 3.15bb 的 98 反而從約 5.07 組變成 6.09 組。相同的點數，分到這個尺寸的花色也不平均。',null,'bb')},
      {title:'小順比較常推，大順卻還是跟',paragraphs:[
        '再看另一端。大盲拿 43o 過牌的約 6.68 組裡，面對 1.9bb 只有約 0.48 組全下，面對 3.15bb 變成 5.82 組。增加最多全下的就是它。',
        '若拿 4❤️3♠️，轉牌發 8，對手手上的一張 9 就夠反超了。BTN 用大注的超對裡，88 和 99 本身又帶順子聽牌。大盲加注既有機會讓這些牌多跟注，也可能讓還追得上的牌棄牌。這裡只看到大盲怎麼加，還不能斷定每種超對會怎麼防守。',
        '把 4❤️ 換成 4☘️，對方打 3.15bb 的兩張梅花少了約 1.83 組。大盲自己也多了後門花。這時加到 7.1bb 和推只差約 0.009bb，打小一點的比例卻高很多。接近的選擇要容許收斂誤差。',
      ],chart:chart('同樣是小順，大盲過牌後直接全下的頻率',()=>prices(['4h3s','4c3s'],(id,c)=>
        pct(suitDecision(id,c).freq[index(id,'RAI')])),'面對 3.15bb，大盲的 9♠️8❤️ 約 99% 只跟。這手最大的順子不怕一張 8 讓對方拿單張 9 反超，反而還有機會在下一街繼續下注拿價值。','jam')},
      {title:'回到 BTN，這一筆多花的錢值得嗎？',followCombo:'Qc8c',paragraphs:[
        '固定 BTN 拿 Q☘️8☘️，雙頭順加同花聽牌。大盲的 Q☘️5❤️ 面對 3.15bb 有 99% 跟，現在卻一組都碰不到。同樣會中底對的 Q🔷5❤️ 還在，大注可以直接逼走它。',
        '扣完兩張底牌，大盲的棄牌率從 30.4% 增到 42.7%。再乘上棄牌那群原本能分走的攤牌權益，換算到整個大盲範圍，放棄的權益從 7.0 增到 10.7%。',
        '但這一次被跟的權益略降，遭到全下的機會也從 4.4% 增到 8.4%。讓更多牌放棄權益，還要承擔這些代價。Q☘️8☘️ 約 68% 選 3.15bb，28% 選 1.9bb，兩個尺寸的 EV 卻只差約 0.004bb。',
        '被推時要補 24.75bb 爭 61.5bb，打平需要約 40.2%。Q☘️8☘️ 對大盲的全下範圍有 56.1%，Q❤️8❤️ 卻只有 34.1%。兩手都有雙頭順，前者還能補花。決定翻牌要不要打 3.15bb 以前，可以先把這兩種面對全下的打算分開。',
      ],chart:chart('BTN 拿 Q☘️8☘️，對跟注和全下各有多少權益？',()=>[small,big].flatMap((id,i)=>{
        const r=replyEquity(id,'Qc8c'),label=i?'3.15':'1.9';
        return [[label+' 被跟',pct(r.call.equity)],[label+' 被推',pct(r.actions.find(a=>a.code==='RAI').equity)]];
      }),'最後兩列是同一個價格。對跟注還得打兩街，對全下則可以直接算跟注門檻。這兩種權益要分開用。')},
    ],
    rule:'比較兩個尺寸，先找會從跟注改成棄牌的具體組合，再看哪些牌面對 1.9bb 會跟注或加注，面對 3.15bb 卻直接全下。最後把自己的底牌扣掉，兩邊的變化都可能跟整體頻率不同。',
    transfer:'若拿的是 Q❤️8❤️，同樣打 3.15bb 面對大盲全下，還能跟注嗎？',
    resolution:'要補 24.75bb 分 61.5bb，門檻約 40.2%。Q❤️8❤️ 對這群全下只有約 34.1%，補不起。換成 Q☘️8☘️ 還有 56.1%。兩手都有雙頭順，遇到反擊能不能把底池打完就差在這裡。',
  },
];
