import {chart} from '../../lesson-chart.js';
import {showdownRates} from '../../runout.js';
import {showdown} from './deep-family.js';
import {middleLesson,versusBlind} from './middle-short-study.js';
import {boards} from './small-depth-study.js';
import {caller,count,equity,larger,opening,range,round} from './short-report-study.js';

const high=(depth,opener)=>['pairHigh','broad'].map(f=>versusBlind(depth,opener,f,'ip'));
const twentyFive=high(25,'UTG+1'),thirtyFive=high(35,'UTG+1'),forty=high(40,'LJ');
const [paired]=thirtyFive,hero='9s9c';

// Use the individual A-high observation from each family, never its mean.
function aces(label,read,spots=thirtyFive){
  return spots.map(m=>{
    const r=boards(m)[0];
    return [label+' '+r.label,read(r,m)];
  });
}
const aTurn=board=>({board:board+'Ad',seats:['UTG+1','BB'],hands:[[hero],['Ks8c','Qs8c']],initial:'Kc'});

export const middleKicker=middleLesson('kicker',paired,'99',{
  series:'middle-deep',also:[twentyFive[0],forty[0]],replayFrom:opening(paired),
  tags:['踢腳','阻擋','高疊牌面','多高張','口袋對','下注尺寸'],
  focusByNode:Object.fromEntries([paired,twentyFive[0],forty[0]].map(m=>[caller(m),'Q8o'])),
  title:'AQQ 和 AK2 的權益、下注頻率都差不多，尺寸怎麼差這麼遠？',
  lead:{board:'AhQhQd',hero:'UTG+1',afterCheck:true},holding:'9s9c',
  intro:'35bb，你在 UTG+1 拿 9♠️9☘️ 開到 2.2bb，大盲跟。翻出 A❤️Q❤️Q🔷，大盲過牌。想像下一局又拿到同樣的 99，翻牌變成 A❤️K🔷2☘️。',
  question:'如果每次都知道開池方平均能分到多少底池，還知道他多久下注一次，能不能猜到他下多大？',
  feedback:'這兩張翻牌連 99 對大盲翻前跟注範圍的攤牌權益都很接近。把大盲的 K8 和 Q8 翻開來看，99 想留下的對手卻剛好交換了。',
  sections:[
    {title:'第一眼，兩張翻牌幾乎看不出差別',paragraphs:[
      '先把 99 收起來，看開池方所有的牌。兩張翻牌大盲幾乎都過牌。UTG+1 在 AQQ 的平均權益是 67.30%，AK2 是 67.53%。這個數字把打到攤牌會贏的底池加在一起，平分各算一半。',
      '接下來看延續下注。輪到 UTG+1 時，AQQ 約 59% 打，AK2 約 57% 打。連 check back 的機會都只差一點點。',
      '如果看到這裡就想用同一種方法打，還少問了一件事。願意下注的牌，想從大盲手上收到多大一注？'
    ],chart:chart('35bb，固定由 UTG+1 開池，大盲跟注再過牌',()=>[
      ...aces('範圍權益',r=>r.eq),...aces('下注頻率',r=>r.bet)
    ],'一個數字量攤牌能分多少，一個數字量有多少牌選擇下注。四列都看整段範圍。',[null,null,'raise','raise'])},
    {title:'十次下注，一邊八次小，另一邊只有一次',paragraphs:[
      '底池都是 5.9bb。以 40% 底池為界，打到 2.36bb 都先算小注。AQQ 的小注占整段範圍 49.04%，AK2 只有 5.15%。',
      '只看 UTG+1 有下注的時候。AQQ 上，49.04 ÷ 58.76 約為 83%，也就是十次下注有八次打小。AK2 上，5.15 ÷ 57.33 只剩約 9%。UTG+1 下注的頻率很接近，大盲面對的跟注價格卻差很多。',
      'AQQ 有兩張紅心，AK2 是彩虹面，兩張公共牌的點數也一起變了。現在還不能說只要公共牌成對，就會有這個差距。拿回 99，找一手在兩張翻牌上牌力差很多的大盲底牌。'
    ],chart:chart('還沒拿掉過牌，UTG+1 的兩段尺寸各有多常出現？',()=>[
      ...aces('小注',r=>r.small),...aces('超過四成',larger)
    ],'同一張翻牌的小注和大注加起來，才是第一張圖的總下注頻率。','raise')},
    {title:'拿回 99，這次大盲要拿什麼才能贏你？',paragraphs:[
      '先照大盲的翻前跟注頻率數組合，移掉你的 9♠️9☘️ 和三張公共牌。每組對手底牌有 990 種轉河牌。依照原來的加權組數，99 在 AQQ 能分到 59.50%，在 AK2 有 59.17%。',
      '現在讓大盲只拿 K♠️8☘️。AQQ 上你已經有 Q 和 9 兩對，對手只有公共牌的一對 Q。換到 AK2，他有一對 K，你卻只剩一對 9。',
      '把大盲的 K♠️ 換成 Q♠️。AQQ 上你遇到三條，AK2 上反而贏他沒中對的 Q8。兩手分開比較，權益差距都超過六成。'
    ],chart:chart('大盲從整段平跟範圍換成一手牌，99 還有多少權益？',()=>[
      ...aces('對全部',(r,m)=>equity(m,'BB',r.board,hero)),
      ...aces('對 K8',r=>showdown(r.board,hero,'Ks8c')),
      ...aces('對 Q8',r=>showdown(r.board,hero,'Qs8c'))
    ],'這裡只移除已知牌，沒有按翻牌的過牌、下注或跟注重新加權。',null,'%',2)},
    {title:'轉牌都來 A🔷，剛才贏的牌還能贏嗎？',paragraphs:[
      '在 AQQ 上，K8 原本落後。第二張 A 一來，公共牌自己就有 A 和 Q 兩對，手裡那對 9 只剩一張能當踢腳。大盲的 K 踢腳直接反超。你要看到河牌 9 才能獨贏。來 A 或 Q，兩家都用公共牌的葫蘆。',
      '而且 K8 在這裡還比 Q8 多一倍。翻前這兩種不同花的牌，大盲各平跟十二組。翻牌兩張 Q 把 Q8o 扣成六組，K8o 一組都沒少。',
      '所以遇到小注，像 K8 這種還沒中對的牌也有它能贏的轉牌。如果小注能讓這手牌棄牌，99 就能拿下它原本有機會分走的底池。要是對手只剩 Q8 願意跟，過牌就很值得比較。'
    ],chart:chart('大盲翻前平跟的不同花 K8 和 Q8，發完翻牌各剩幾組？',()=>['K8o','Q8o'].flatMap(h=>
      aces(h,(r,m)=>count(range(m,'BB',r.board,hero),x=>x.hand===h))),
    '下方先看 AQQ 再來 A🔷。切換 K8 和 Q8，再發一張 9 或 A，試試看兩家各用哪五張。',null,' 組'),riverStudy:aTurn('AhQhQd')},
    {title:'換到 AK2，哪些強牌有理由打大一點？',paragraphs:[
      '同樣轉牌 A🔷。AK2 上，99 已經有 A 和 9 兩對，對上 Q8 還能贏三十八張河牌。河牌 Q 讓對方湊成較大的兩對，K 則讓桌上出現 A 和 K 兩對，對手用 Q 踢腳贏。',
      '再回到翻牌，這次 UTG+1 拿 A♠️K☘️。AQQ 上你有 A 和 Q 兩對，K 踢腳，對手只要一張 Q 就贏你。大盲平跟範圍裡，三條以上還有約五十三組。',
      '換到 AK2，你拿頂兩對，對手的 AA、KK 在這組解都沒有平跟，領先你的只剩三組 22。對手拿 A8、K8 這些一對跟注時，下注尺寸越大，你這手牌能拿到的價值就越多。還得考慮尺寸漲到哪裡，他們才會開始棄牌。'
    ],chart:chart('你拿 A♠️K☘️，發完翻牌，大盲有多少組至少三條？',()=>
      aces('BB',(r,m)=>count(range(m,'BB',r.board,'AsKc'),x=>x.category>=3)),
    '圖裡假設開池方拿 AK。下方切回 99，看第二張 A 怎麼影響它和 K8、Q8 的勝負。',null,' 組'),riverStudy:aTurn('AhKd2c')},
    {title:'把 A❤️ 換成 6❤️，少了一張高牌，反而幾乎全打',paragraphs:[
      '固定兩張 Q，翻成 Q❤️Q🔷6❤️。UTG+1 的平均權益從 67.30% 掉到 63.14%，下注頻率卻接近 100%。而且光是小注就占 99% 以上。',
      '再看一次手裡的 99。AQQ 上，對手只要有 A 就領先。QQ6 上，這些還沒配到 6 或 Q 的 A high 也想追一張。你對大盲整段平跟範圍，能分到的底池從六成左右增加到七成半。',
      '所以範圍的平均權益掉了一些，夾在中間的口袋對反而有更多落後的牌願意跟注，能向它們拿價值，或是讓他們放棄追牌。後兩個理由對想用小注打很多手牌的策略都很重要。'
    ],chart:chart('固定兩張 Q，分開看整體下注頻率和 99 的攤牌權益',()=>[
      ...boards(paired).map(r=>['下注 '+r.label,r.bet]),
      ...boards(paired).map(r=>['99 對 '+r.label,equity(paired,'BB',r.board,hero)])
    ],'前兩列是翻牌報表，後兩列重算單手權益。報表沒有提供 99 實際下哪個尺寸或過牌的比例。',['raise','raise',null,null])},
    {title:'有沒有哪一點，換了深度和位置還能用？',paragraphs:[
      '先回到 25bb。UTG+1 在相同花色的 AQQ 只打 47%，AK2 卻打 72%。兩張翻牌的下注頻率不再接近，可是決定下注時，AQQ 仍然明顯比較常打小。',
      '再換成 40bb 的 LJ。這次從 A❤️K❤️K🔷 拿掉 K❤️，換進 2☘️。兩張翻牌的平均權益都在 65% 附近。已經選擇下注的牌裡，小注又從大約八成掉到一成。',
      '下次拿到這類牌面，先問公共牌有沒有讓對手只用一張底牌就能壓過你的強牌。再看中間那批牌，像 99，想用小注讓哪些高張棄牌。兩個問題想過，才有理由把整體下注頻率和尺寸分開調。'
    ],chart:chart('只算有下注的時候，打 40% 底池以內的比例',()=>[twentyFive,thirtyFive,forty].flatMap(spots=>
      aces(spots[0].depth+'bb',r=>round(100*r.small/r.bet),spots)),
    '前兩桌是 UTG+1 的 AQQ 和 AK2。40bb 是 LJ 的 AKK 和 AK2，位置和牌面也變了，只比較方向。','raise')}
  ],
  transfer:'AQQ 上面對大盲的 K8 和 Q8，拿 99 打大注能讓哪一手棄牌？',
  resolution:'先看大注相較小注多讓哪些牌棄牌。K8 如果本來就會棄牌，加碼沒有多保護到它。Q8 已經是三條，要讓它棄牌代價很高。大注還要找到其他會棄牌的牌，才能和小注、過牌比較。',
  rule:'先看對手用一張牌能組出多強的成牌，再找出自己現在領先而且需要保護的那段。兩張翻牌的平均權益很像，能向較弱牌拿價值的下注尺寸可以差很多。'
});

const rainbow=['UTG+1','LJ','HJ'].map(seat=>versusBlind(40,seat,'aceDry','ip'));
const [utgWet,ljWet]=rainbow.slice(0,2).map(m=>({...m,family:'aceWet'}));
const draws=[['KQ','KhQh'],['T9','Th9h']];
const ahead=['Ad5c','Jh6h'];
const a87=m=>boards(m)[0];
const bothSuits=[rainbow[1],ljWet];
const drawTurn=card=>({
  board:'Ah8h7d'+card,seats:['LJ','BB'],hands:[draws.map(([,c])=>c),ahead],initial:'7h'
});

function mixture(){
  const scores=draws.map(([label,h])=>[label,showdownRates(a87(ljWet).board,h,ahead)]);
  return [.1,.3,.5].flatMap(q=>scores.map(([label,[top,jack]])=>[
    label+' 對 '+100*q+'% J6',round(100*((1-q)*top+q*jack))
  ]));
}

export const middleHearts=middleLesson('hearts',ljWet,'T9s',{
  series:'middle-deep',also:rainbow,replayFrom:opening(ljWet),
  tags:['單 A','同花聽牌','雙頭順','支配','下注尺寸'],
  focusByNode:Object.fromEntries(rainbow.map(m=>[caller(m),'J6s'])),
  title:'同樣有六成五權益，K❤️Q❤️ 和 T❤️9❤️ 想遇到誰？',
  lead:{board:'Ah8h7d',hero:'LJ',afterCheck:true},holding:'KhQh',
  intro:'40bb，LJ 開到 2.3bb，大盲跟。翻出 A❤️8❤️7🔷，大盲過牌。你拿 K❤️Q❤️，有最大的同花聽牌。換成 T❤️9❤️，花比較小，但來一張 J 或 6 還能成順。',
  question:'如果兩手對大盲的平跟範圍差不到 1%，打大注以後，遇到的對手也一樣好處理嗎？',
  feedback:'先找一手會拿頂對繼續的牌，再找一手跟你一起同花聽牌的牌。光是這兩種對手所占的比例改變，兩手聽牌的順位就可以換過來。',
  sections:[
    {title:'兩張紅心，A87 和 A72 差在哪裡？',paragraphs:[
      '先把兩手聽牌放回 LJ 的範圍。翻牌如果是 A❤️7🔷2❤️，幾乎每次都會下注。底池 6.1bb，光是打 40% 底池以內的小注，就占了快 97%。',
      '現在留著 A❤️ 和 7🔷，把 2❤️ 換成 8❤️。一樣有兩張紅心，下注少了 30%。更明顯的是小注，一百次裡面只剩十二次。',
      '先固定 8 和 7，改變花色，再看小注的比例降了多少，過牌和大注各增加多少。'
    ],chart:chart('大盲過牌後，LJ 會下幾成的牌？',()=>[
      ...boards(ljWet).map(r=>['總下注 '+r.label,r.bet]),
      ...boards(ljWet).map(r=>['小注 '+r.label,r.small])
    ],'後兩列的小注以全部行動為分母。982 一類的低張面也會有雙頭順，這裡還要多看一層頂對 A。','raise')},
    {title:'固定 A87，翻牌從彩虹換成兩張紅心',paragraphs:[
      '先發 A❤️8🔷7☘️。大盲跟進來的 T9、96、65 都有雙頭順，LJ 約 87% 下注。換回 A❤️8❤️7🔷，雙頭順還在，卻多了一批現在就能追同花的牌，下注降到約 70%。',
      '但看大注就反過來了。超過 40% 底池的下注從全部行動的 42% 增加到 58%。如果對手拿 T9，下注大一點未必能讓他棄牌。你有更強的牌時，就有理由試著向 T9 拿更多價值。',
      '再換到 UTG+1，下注頻率從 81% 降到 65%，大注卻從 44% 增到 50%。現在要找的是，除了成牌以外，還有什麼牌被跟了也能繼續打？'
    ],chart:chart('固定 A87，開池方打超過 40% 底池的比例',()=>[utgWet,ljWet].flatMap((wet,i)=>[
      [wet.opener+' 彩虹',larger(a87(rainbow[i]))],[wet.opener+' 兩紅心',larger(a87(wet))]
    ]),'彩虹變兩紅心，兩個位置都少打了一些牌。打大注的比例卻都往上。','raise')},
    {title:'多了雙頭順，T9 怎麼只贏 KQ 一點點？',paragraphs:[
      '固定大盲翻前平跟的牌，把 LJ 的兩張底牌和三張公共牌扣掉，剩下每一組大盲手牌都發完 990 種轉河牌。先看兩家都沒有再下注時，LJ 平均可以分多少。',
      '在彩虹面，K❤️Q❤️ 和 T❤️9❤️ 都得連來兩張紅心才能成花。T9 的雙頭順已經在，權益比 KQ 多了 4% 左右。',
      '換成兩張紅心，兩手都只差一張成花。T9 額外有雙頭順，平均卻只比 KQ 多了不到 1%。既然 outs 多這麼多，差距到哪裡去了？'
    ],chart:chart('對上大盲整段平跟，兩種同花聽牌的攤牌權益',()=>draws.flatMap(([label,c])=>
      bothSuits.map((m,i)=>[label+(i?' 兩紅心':' 彩虹'),equity(m,'BB',a87(m).board,c)])),
    '兩張紅心的 A87 上，KQ 約 65%，T9 約 66%。這裡還不知道大盲面對下注會怎麼選。',null,'%',2)},
    {title:'先讓大盲拿頂對，再換成 J high 同花聽牌',paragraphs:[
      '在 A❤️8❤️7🔷，大盲拿 A🔷5☘️。KQ 單中一張 K 或 Q 仍然輸。T9 除了九張紅心，還有六張不是紅心的 J 和 6 可以直接反超，所以反而是 T9 領先這手頂對。',
      '大盲改拿 J❤️6❤️。現在想一想，如果下一張是 2❤️，哪一手會希望對手也中花？',
      'K❤️Q❤️ 很歡迎。T❤️9❤️ 反而希望不要再發紅心。這一局連對手手上的 J❤️ 和 6❤️ 都是你原本想拿來補順的牌。'
    ],chart:chart('只換大盲的兩張底牌，LJ 各有多少權益？',()=>ahead.flatMap((v,i)=>
      draws.map(([label,c])=>[label+(i?' 對 J6':' 對 A5'),showdown(a87(ljWet).board,c,v)])),
    '下方固定 2❤️。兩手都成花了，把大盲從 A5 切成 J6，再看 T9 還有幾張河牌能贏。'),riverStudy:drawTurn('2h')},
    {title:'轉牌改發 6♠️，剛才好用的紅心成了麻煩',paragraphs:[
      '大盲還是拿 J❤️6❤️。6♠️ 讓對手中一對，卻也幫 T❤️9❤️ 接出 T high 順。河牌還有七張紅心，都會讓大盲反超。尤其是 7❤️，看起來手上有 6 到 T 的順子，也有同花，但 6♠️ 不是紅心。大盲的同花有 A 和 J，你的只有 A 和 T。',
      '換成 K❤️Q❤️，現在輪到你落後一對 6。七張紅心，加上三張 K 和三張 Q，一共十三張能讓你贏。光是同一張 6♠️，就讓兩手牌想等的河牌完全不同。',
      '最後，把大盲所有平跟進來、現在手上正好有兩張紅心的牌放回來。原本平均權益幾乎一樣的兩手，面對這一群，KQ 比 T9 多了 17%。'
    ],chart:chart('退回翻牌，只留下大盲有兩張紅心的對手',()=>draws.map(([label,c])=>[
      label,equity(ljWet,'BB',a87(ljWet).board,c,x=>x.combo[1]==='h'&&x.combo[3]==='h')
    ]),'圖裡算的是翻牌權益。下方再發 6♠️，選 J❤️6❤️，拿 7❤️ 當河牌試一次。',null,'%',2),riverStudy:drawTurn('6s')},
    {title:'跟注的人裡面要有多少 J6，兩手才差不多？',paragraphs:[
      '做一個小練習。假設大盲跟注只拿剛才的 A🔷5☘️ 和 J❤️6❤️。兩手牌輪流當對手，先不管後面兩街怎麼打。',
      '十次有九次跟你打的是頂對，雙頭順很有用，T9 的權益多了 12% 左右。如果十次裡面有三次是 J high 同花聽牌，兩手就剛好都在 51% 附近。兩種對手各半的時候，就換成 KQ 多了 12%。',
      '實戰當然不會只有這兩手。用這個練習想一想，當對方很愛跟同花聽牌、很少用弱頂對跟大注時，對你手裡的 KQ 和 T9 各有什麼影響。'
    ],chart:chart('假設對方只拿兩手跟，J❤️6❤️ 的占比從一成改到五成',mixture,
    '這裡刻意指定跟注的組成，沒有用報表推測大盲真的拿哪兩手跟。也還沒計入他直接棄牌或加注的時候。')},
    {title:'換到 HJ，先找一手從翻前就多出來的牌',paragraphs:[
      '回到 A❤️8🔷7☘️ 彩虹面，開池從 UTG+1 移到 LJ 再到 HJ，範圍權益都在 59% 到 60% 之間。可是 HJ 下注卻接近 96%。',
      '先看一個容易少算的地方。UTG+1 和 LJ 都開 A8s，沒有開 A8o，公共牌移除後各剩兩組 A8。HJ 卻有開滿 A8o，扣掉公共牌還有七組，加上原本那兩組，光是頂兩對就變成九組。',
      '這只是變化之一。同一張翻牌，兩個位置的 T9、65 也未必開得一樣多。比較兩手聽牌，先看翻前允許哪幾手牌進來，再找出面對哪幾種跟注，兩手的順位會交換。'
    ],chart:chart('同一張 A❤️8🔷7☘️，三個位置的延續下注頻率',()=>rainbow.map(m=>[m.opener,a87(m).bet]),
    '固定 40bb 和 2.3bb 的開池。這一張只比相同花色的彩虹面。','raise')}
  ],
  transfer:'對手拿一手較小的同花聽牌跟進來，K❤️Q❤️ 一定希望他中一對以後再跟一注嗎？',
  resolution:'先看轉牌。如果他拿 J❤️6❤️ 中一對 6，KQ 只剩十三張能贏。KQ 擔心他中對，T9 反而樂見他中了這一張 6。先看自己是否也因此變強。',
  rule:'兩手聽牌平均差不多，挑一手頂對和一手同花聽牌分別試算。跟注範圍多了哪一群，才知道哪種 outs 真正值錢。'
});
