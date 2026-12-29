import {firstBets,range,count,equity,sizes,sample} from './short-report-study.js';
import {spot,lesson,step,river,leadAndRespond,shovePrice} from './ring-single-study.js';

const smallPair=spot(40,'LJ','SB','pairLow','oop','matched');
const eights=['8h8d2h','Th8h8d'];
const suitedEight=['9s8s','8s7s'];
const eightName=i=>i?'T88 ':'882 ';
const bothHearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const leadEight=(b,h,extra=0)=>leadAndRespond(smallPair,'LJ',b,h,2,9,
  r=>r.category>=2||bothHearts(r),
  r=>r.category>=3||bothHearts(r)&&['AKs','AQs'].slice(0,extra).includes(r.hand));

export const twoTripEights=lesson('two-trip-eights',smallPair,'98s','22',['領打','三條','踢腳'],{
  lead:{board:eights[0]},holding:suitedEight[0],
  title:'882 拿 98 或 87 領打，都多賺 0.448bb，遇到加注怎麼選？',
  intro:'40bb，LJ 開到 2.3bb，其他人都棄到小盲，你拿 9♠️8♠️ 平跟。大盲棄牌，底池 6.6bb。翻出 8❤️8🔷2❤️，你先打 2bb，LJ 加到 9bb。',
  question:'如果他拿三條以上就加注，你要補 7bb 嗎？把手上的 9♠️ 換成 7♠️，會改變決定嗎？',
  feedback:'兩手都只留一張 8 給他。你可以直接在心裡排出他的七種三條。然後記得，還有一手不必拿 8 就能贏你的牌。',
  sections:[
    step('這一類翻牌，小盲平均一百次領打不到一次',[
      '公對是低牌時，小盲平均只打約 0.66%。8❤️8🔷2❤️ 卻能打到約 15%，全用小注。把 2❤️ 換成 T❤️，報表裡 T❤️8❤️8🔷 的領打率又降到 0%。',
      'LJ 拿到過牌，882 約 59% 下注，T88 約 73%。882 這一張還得先扣掉小盲自己動手的次數。'
    ],'從發出翻牌開始算，每一百次誰先打？',()=>firstBets(smallPair),
    '接下來在兩張翻牌都試著打 2bb。T88 這個動作是額外練習，報表裡小盲沒有領打。',' 次','raise'),
    step('TT 和 22，哪一家能把這三組帶進來？',[
      '小盲的 22 全跟，TT 卻約 42% 加到 8.6bb、約 58% 直接全下。LJ 恰好反過來。TT 全開，22 只開約 54%。',
      '所以換掉那一張紅心，小盲少了三組 22 做的葫蘆，卻沒多三組 TT。LJ 少了 1.62 組 22，換進三組 TT。兩家的 T8s 也都從三條變成葫蘆。'
    ],'先不看自己的底牌，兩家能有多少組三條以上？',
    ()=>eights.flatMap((b,i)=>['LJ','SB'].map(p=>[eightName(i)+p,
      count(range(smallPair,p,b),r=>r.category>=3)])),
    '你在小盲拿 98s 約 92% 平跟，87s 全跟。兩種都能走到這裡。',' 組'),
    step('拿起 8♠️，剩下的那張 8 一定是梅花',[
      '這桌 LJ 開池的 8x 都是同花。A、K、Q、J、T、9、7 各配 8☘️，剛好七手。882 上，你拿 98 能贏 87，還能跟 98 平分。你拿 87，當下就贏不了任何一手。',
      '假設 LJ 拿三條以上都加到 9bb，跟了就攤牌。882 還要算上 1.62 組 22。T88 則有三組 TT 加入，連 T☘️8☘️ 這一手也更難追。'
    ],'跟完底池 24.6bb，要約 28.46%。兩手牌各能分多少？',
    ()=>eights.flatMap((b,i)=>suitedEight.map((h,j)=>[
      eightName(i)+(j?'87':'98'),leadEight(b,h).equity
    ])),
    '882 拿 98 能跟，87 要棄。T88 兩手都不到門檻。'),
    step('能不能補七個大盲，只影響領打後的少數幾次',[
      '回到 882 剛發出來。假設領打後，LJ 拿兩對以上或雙紅心就繼續。圖裡先讓他只跟，再把三條以上改成加注。沒再加注就發到底。比較的起點是兩人直接過到攤牌。',
      '拿 98 時，扣完牌，LJ 約有 298 組。拿 87 時約有 303 組。兩次都只有 8.62 組加注，占不到 3%。'
    ],'882 領打 2bb 比直接攤牌多賺多少？遭遇加注後，98 跟、87 棄',
    ()=>suitedEight.flatMap((h,j)=>{
      const x=leadEight(eights[0],h),name=j?'87 ':'98 ';
      return [[name+'只跟',x.flat],[name+'會加注',x.gain]];
    }),
    '把所有回應按比例算進去，四捨五入到小數第三位，兩手都多賺 0.448bb。真遇到加注時，那不到 3% 的情況已經發生，你得單獨算。','bb'),
    step('對手多拿一手聽花加注，87 就能跟了嗎？',[
      '882 讓他把 A❤️K❤️ 從跟注改成加注。你拿 87 對這一手能分約 75%，它一加進來，對所有加注的權益就超過 31%。',
      '到了 T88，多這一手還不夠。再讓他拿 A❤️Q❤️ 加注，約 28.63%，才比跟注需要的約 28.46% 高一點。'
    ],'拿 8♠️7♠️，在三條以上之外多加零、一或兩手紅心，對加注還有多少權益？',
    ()=>eights.flatMap((b,i)=>[0,1,2].map(n=>[
      eightName(i)+['三條以上','加 AK','再加 AQ'][n],leadEight(b,suitedEight[1],n).equity
    ])),
    '約 28.63% 看起來夠了，換算成跟注的 EV 卻只多約 0.04bb。這兩手聽花只要偶爾選擇平跟，你就得重算。'),
    river(['SB','LJ'],'8h8d2hAh',suitedEight[0],['Ac8c','Kc8c','Tc8c','9c8c','8c7c','2c2d'],'Qs',
      '轉 A❤️，河牌發 Q，9 踢腳能不能用？',[
        '遇到 T☘️8☘️，河牌出 Q♠️，兩人都用三張 8 配 A 和 Q，平分。換成 K☘️8☘️，對手還能把 Q 換成 K，這次你輸。',
        '所以面對梅花 T8 或 K8，雖然都只有三張 9 能讓你獨贏，權益卻差了一倍。對 T8 有十八張平分，對 K8 只剩六張。'
      ],'能贏的牌一樣多，能平分的牌仍會隨對方的踢腳改變。')
  ],
  rule:'先決定要不要領打，再決定被加注要不要跟。加注很少出現時，兩手領打收益可能近乎相同。真要跟注，踢腳和對手拿來加注的每一手聽花都算數。',
  transfer:'882 轉 A❤️，對手拿 2☘️2🔷。除了三張 9，還有哪四張可以讓你的 9♠️8♠️ 贏？',
  resolution:'三張 A 和 8☘️。A 讓你用三條 8 配一對 A，8☘️ 讓你有四條。七張都能獨贏，沒有平分，權益約 15.91%。'
});

const run=spot(60,'LJ','SB','run','ip','matched');
const straightBoards=['QhJdTc','JdTc9h'];
const low=['9s8s','8s7s'];
const highRun=i=>i?'JT9 ':'QJT ';
const lowAgainstJam=(i,h,extra=false)=>equity(run,'LJ',straightBoards[i],h,
  r=>r.category>=2||extra&&r.hand==='QJs'&&bothHearts(r));

export const nineteenStraights=lesson('nineteen-straights',run,'87s','QJs',['順子','跟注全下','後門同花'],{
  lead:{board:straightBoards[1],hero:'SB'},holding:low[1],
  title:'對方都有十九組更大的順子，為什麼 JT9 拿 87 只有黑桃不能跟？',
  intro:'60bb，LJ 開到 2.3bb，其餘棄到小盲。你拿 8♠️7♠️ 平跟，大盲棄。底池 6.6bb，翻出 J🔷T☘️9❤️。你過牌，他打 5bb，你加到 10bb，他直接推完 57.7bb。',
  question:'如果他只拿兩對以上推，你的順子夠跟嗎？把三張公牌和手牌都往上移一點，換成 Q❤️J🔷T☘️ 拿 9♠️8♠️，會有差嗎？',
  feedback:'你兩次都拿最小的順子。比你大的順子一樣多，暗三條也一樣多。先看兩對，再看你的花色。',
  sections:[
    step('你過牌後，哪一次更常遇到大注？',[
      '連著三張的翻牌，過到 LJ 平均約 61% 下注。Q❤️J🔷T☘️ 幾乎每手都打，約 71% 打超過四成底池。J🔷T☘️9❤️ 則只有約 2% 打這麼大。',
      '開頭這手 5bb 約占底池 76%。在 JT9 上，光是遇到這類大注已經很少見。至於過牌加注後再推什麼，得另外設條件練習。'
    ],'以小盲過牌為前提，LJ 各有多少打小注或打超過四成底池？',()=>sizes(run,'QJT','JT9'),
    '你可以先換到 LJ 的角度。他自己都能開齊最大的順子，問題是小盲有沒有。','%','raise'),
    step('小盲平跟以後，還有多少最大順？',[
      'QJT 要拿 AK。小盲拿 AK 翻前不分花色，一律加到 9.8bb。JT9 要拿 KQ，這次 KQs 約 62% 平跟，KQo 約 66% 平跟。四種同花留下 2.46 組，十二種不同花留下 7.92 組。',
      '至於你手上拿的兩種小順子，98s 約 65% 平跟，87s 約 68% 平跟，都能走到這裡。'
    ],'只扣公牌，小盲從翻前跟進來的最大順和所有順子各有幾組？',
    ()=>[true,false].flatMap(top=>straightBoards.map((b,i)=>[
      highRun(i)+(top?'最大順':'全部順子'),count(range(run,'SB',b),r=>r.category===4&&(!top||r.hand.startsWith(i?'KQ':'AK')))
    ])),
    '這裡先數小盲能拿到的牌。下一步固定你拿黑桃 98 或黑桃 87，再算 LJ 會拿來全下的牌被你擋掉幾組。',' 組'),
    step('數完比你大的十九組，還少看了哪幾手？',[
      'QJT 你拿黑桃 98。LJ 有十六組 AK，四組 K9s 被你擋掉一組。JT9 你拿黑桃 87，他有十六組 KQ，四組 Q8s 也被擋掉一組。',
      '差別最大的是 QJ 和 QT 這兩手在 QJT 都有兩對。移到 JT9，變成 J9 和 T9。LJ 會開不同花的 QJ 和部分 QT，不會開不同花的 J9 或 T9。剛好少掉七組 QJo 和折算後的 2.1 組 QTo。'
    ],'兩次各有九組暗三條。其餘會推的牌裡，有多少更大順子、同樣的順子和兩對？',
    ()=>straightBoards.flatMap((b,i)=>{
      const rows=range(run,'LJ',b,low[i]),other=i?'87s':'98s';
      return [r=>r.category===4&&r.hand!==other,r=>r.hand===other,r=>r.category===2].map((f,j)=>[
        highRun(i)+['更大順子','同樣順子','兩對'][j],count(rows,f)
      ]);
    }),
    '你對兩對還能分到約八成。全下裡少了 9.1 組這麼好打的牌，跟注就變得勉強。',' 組'),
    step('把黑桃換成另外三種花色，數量都不變',[
      '已經加到 10bb，再補 47.7bb，最後一共 122bb，約需 39.10%。QJT 拿黑桃 98 約有 46%。JT9 拿黑桃 87 只有約 38.66%，跟了約少賺 0.53bb。',
      '試著只換 87 的花色。桌上有方塊 J、梅花 T、紅心 9，各能給你一種後門花，偏偏缺了黑桃。能不能從大順手中多贏幾次，就看這點差別。'
    ],'對上 LJ 拿兩對以上全下，小盲的最小順子各有多少權益？',
    ()=>[['QJT 黑桃 98',lowAgainstJam(0,low[0])],...['8s7s','8h7h','8d7d','8c7c'].map((h,j)=>[
      'JT9 '+['黑桃','紅心','方塊','梅花'][j]+' 87',lowAgainstJam(1,h)
    ])],
    '對十六組 KQ，黑桃 87 只剩約 0.45% 權益。改成紅心 87，這一批就能拿到約 4.36%。'),
    step('黑桃 87 還差不到 0.5%',[
      'LJ 翻前會開 Q❤️J❤️，JT9 這手是頂對加雙頭順。如果他敢拿這一手也推，你對它約有 66% 權益。',
      '把這一組加進去，黑桃 87 的權益就超過門檻。這次輪到你問，他到底會不會拿一對兼聽順的牌打到全下。'
    ],'JT9 拿黑桃 87，LJ 額外推一組 Q❤️J❤️ 會差多少？',
    ()=>[['兩對以上',lowAgainstJam(1,low[1])],['再加紅心 QJ',lowAgainstJam(1,low[1],true)],['跟注門檻',shovePrice(run,10)]],
    '這是加到 10bb 以後的決定。要不要先加，還得知道他拿哪些牌打 5bb，又有多少較差的牌肯跟。'),
    river(['SB','LJ'],'JdTc9hQh','8h7h',['KsQc','KhQd','Qd8d','JhJc','JcTs'],'Kh',
      '改拿紅心 87，轉出 Q❤️，對方手裡那張 K 是什麼花色？',[
        '對 K♠️Q☘️，九張紅心讓你獨贏。發 K❤️，公牌雖然自己有 K 高順，你仍用同花贏他。還有 K🔷、K☘️ 會平分。',
        '對 K❤️Q🔷，能贏的紅心少了一張，能平分的 K 卻多了一張。多一張平分只補得回半張獨贏。'
      ],'兩手 KQ 都拿著最大順，卻給你不同的河牌機會。')
  ],
  rule:'用成順的牌跟注全下，先把對方推的兩對和更大順子分開。接近門檻，再問自己能不能靠後門花追回來，以及對手有沒有一對兼聽牌也願意推。',
  transfer:'JT9 上你原本拿的是黑桃 87。遇到 K♠️Q☘️，沒有後門花，約 0.45% 權益從哪裡來？',
  resolution:'轉河剛好來一張 K 和一張 Q，公牌自己湊出 K 高順。剩三張 K 配三張 Q，九百九十種轉河有九種平分。九除以九百九十再除以二，就是約 0.45%。'
});

const lowHearts=spot(100,'LJ','SB','aceWet','oop','matched');
const lowRainbow={...lowHearts,family:'aceDry'};
const heartWheel='5h4h';
const redAce=['Ah7d3h','Ah9d3h'];
const fourAces=redAce.flatMap(b=>[b,b.slice(0,5)+'c']);
const redName=i=>i?'A93 ':'A73 ';
const aceName=i=>redName(i>1)+(i%2?'梅花 3':'紅心 3');
const strongHands=r=>r.category>=2;

export const heartOrClub=lesson('heart-or-club',lowHearts,'54s','Q9s',['領打','雙卡順','同花聽牌'],{
  lead:{board:redAce[0]},holding:heartWheel,
  title:'A73 領打只差 0.01%，換掉 3 的花色，紅心 54 卻從跟注變棄牌',
  intro:'100bb，LJ 開到 2.3bb，其他人棄到你。你在小盲拿 5❤️4❤️ 平跟，大盲棄牌。底池 6.6bb，A❤️7🔷3❤️。你打 2bb，對手加到 12bb。',
  question:'如果公牌的 3❤️ 換成 3☘️，是不是照樣能跟？再把中間那張換成 9🔷，紅心 54 最怕他拿什麼加注？',
  feedback:'先找自己能成順的兩種點數，再看看他有哪些更大的紅心聽牌。不少還順便中了一對。',
  sections:[
    step('紅心少了一張，小盲還是約 11.5% 領打',[
      'A 最高、有兩張同花色的這一類翻牌，小盲平均約 3% 領打。A❤️7🔷3❤️ 卻約 11.50%。拿另一份三種花色的報表來比，A❤️7🔷3☘️ 約 11.49%。',
      '兩次都改成中間一張 9，A❤️9🔷3❤️ 和 A❤️9🔷3☘️ 的領打都掉到 2% 以下。'
    ],'小盲在四張翻牌的領打比例',
    ()=>{
      const red=sample(lowHearts),black=sample(lowRainbow);
      return [red.peer,black.peer,red.item,black.item].map((x,i)=>[aceName(i),x.bet]);
    },
    '這只說整段範圍打得多常。小盲翻前拿 54s 約 78% 平跟，輪到這手牌，你得自己算它對加注還有多少辦法。','%','raise'),
    step('3❤️ 換成 3☘️，LJ 也少了一組兩對',[
      '先假設四次都是你打 2bb，LJ 拿兩對以上加到 12bb，跟了就發完轉河。看看他能拿來加注的 A3s。',
      'A❤️ 和 3❤️ 在桌上，還剩三種同花 A3。改成 A❤️ 和 3☘️，就只剩黑桃和方塊。其餘暗三條和頂兩對的組數沒變。'
    ],'扣掉你的紅心 54，LJ 能拿幾組兩對以上加注？',
    ()=>fourAces.map((b,i)=>[aceName(i),count(range(lowHearts,'LJ',b,heartWheel),strongHands)]),
    '7 換成 9 時，他兩次都能開齊 77 或 99，也都開齊 A7s 或 A9s。差別要從你的聽牌找。',' 組'),
    step('要再補 10bb，你有沒有 32.68%？',[
      'A73 上，2 能補 A 到 5，6 能補 3 到 7。你有雙卡順。A93 上，發 6 還差一張 7，只剩 2 可以立即成順。',
      '跟完底池共 30.6bb。面對兩對以上，兩張紅心的 A93 還有約 37%，夠跟。只有一張紅心的 A73 卻連 29% 都不到，雙卡順也不夠。'
    ],'紅心 54 對兩對以上的權益',
    ()=>fourAces.map((b,i)=>[aceName(i),equity(lowHearts,'LJ',b,heartWheel,strongHands)]),
    '那麼，LJ 加注範圍裡多幾手還沒做成同花的牌，會不會更好跟？'),
    step('兩次同樣有約十七組雙紅心，已經中對的差了一倍多',[
      '回到 A❤️7🔷3❤️ 和 A❤️9🔷3❤️。你擋掉 6❤️5❤️，LJ 還有 17.095 組雙紅心。他手裡的紅心都能做出比你大的普通同花。',
      'Q❤️9❤️ 就是一個例子。這桌 LJ 的 Q9s 全開，Q7s 全棄。7 換成 9，這手多了一對。J❤️9❤️、T❤️9❤️ 也一樣。'
    ],'LJ 原有的雙紅心，按有沒有中對分開',
    ()=>redAce.flatMap((b,i)=>[1,0].map(k=>[
      redName(i)+(k?'中對':'沒中對'),count(range(lowHearts,'LJ',b,heartWheel),r=>bothHearts(r)&&r.category===k)
    ])),
    'A93 對沒中對的聽花，你約有 32% 權益，有時候中 5 或 4 也能贏。對一對兼聽花只剩約 18%。'),
    step('多一些半詐唬，反而要棄牌',[
      '保留剛才所有兩對以上，再分三次加入不同的聽花。A73 上三種都能跟。A93 就有意思了。只加沒中對的雙紅心，仍約有 35%，還能跟。',
      '如果對手專挑中對又聽花的牌加注，你的權益會掉到約 31.65%。就算他願意把所有聽花都加進來，也只回到約 31.84%。'
    ],'兩對以上都加注，再加入指定的雙紅心，紅心 54 的跟注權益',
    ()=>redAce.flatMap((b,i)=>[1,0,null].map((k,j)=>[
      redName(i)+['加中對','加沒中對','全加'][j],equity(lowHearts,'LJ',b,heartWheel,r=>
        strongHands(r)||bothHearts(r)&&(k===null||r.category===k))
    ])),
    '你原本期待補成同花追回兩對。對手自己聽更大的同花，這些紅心反而要避開，只有一張例外。'),
    river(['SB','LJ'],'Ah9d3h2c',heartWheel,['KhQh','Kh9h','As9s','9s9c'],'2h',
      '轉 2☘️ 先成順，河牌還想看到哪張紅心？',[
        '對手拿 K❤️Q❤️ 時，桌上兩張紅心，兩人手裡各兩張，還能發出七張紅心。其中六張他贏。2❤️ 卻讓你湊齊 A 到 5 的同花順。',
        '再試 9♠️9☘️。原本十張能配對公牌的河牌，碰上 2❤️ 也沒用。對手補成葫蘆，仍輸給你。'
      ],'同一張 2❤️，能贏比你大的同花，也能贏葫蘆。翻牌計算權益時，只能把它算一次。')
  ],
  rule:'聽小同花遇到加注，先問對手多出來的半詐唬，有幾手跟你同時在等這個花色。再分有沒有中對，才能判斷你的 5 和 4 還算不算贏牌機會。',
  transfer:'A93 改轉 9❤️，對方可能拿 K❤️Q❤️、A♠️9♠️ 或 9♠️9☘️。三次各剩幾張能贏？',
  resolution:'每次都只剩 2❤️。你雖然成花，三個對手分別有更大的同花、葫蘆、四條。還有一張同花順能反超，所以三次都是四十四分之一。'
});
