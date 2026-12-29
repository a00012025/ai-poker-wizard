import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {replyMass} from './turn-responses.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {duels,step} from '../flop/ring-single-study.js';
import {tag,twoFlops,eights,afterEight} from './blind-jack-lines.js';
import {routes} from './blind-turn-evidence.js';
import {equity,faces,gain,mass,pct,range,rate,round} from './seated-evidence.js';

const [blind,opening]=afterEight;
const board=nodes[blind].board,held='Th8c';
const heartTens=['AcTh','KdTh',held],otherTens=['QhTd','KcTc'];
const opponents=(cards,hands)=>cards.flatMap(v=>hands.map(h=>[
  boardText(h)+' 對 '+v[0]+v[2],duels(board,h,v)[0][1]
]));
const half=blind+'-vs-R6',facingLead=eights[0]+'-vs-R6';
const combinations=(id,holdings,label,keep,code='C')=>holdings.map(h=>[
  boardText(h)+' '+label,round(replyMass(id,h,code,c=>keep(handClass(c).slice(0,2))),3)
]);
const modes=(label,read)=>routes(label,afterEight,read);

const heartTen=dealLesson(blind,held,[...twoFlops,...eights,opening,half],{
  id:'blind-jack-heart-ten',title:'一樣是 J 高順，AT 常打半池，T8 卻有 99% 過牌？',
  tags:[...tag,'T8o','ATo','KTo','順子','阻擋效應'],
  holding:'Th8c',
  intro:'30bb 盲戰。小盲 limp，你在大盲拿 T❤️8☘️ 加到 3.5bb，小盲跟。翻牌 J❤️9🔷7☘️，你已經有最大順。小盲過牌，你打 2bb，他跟注。轉牌發 8♠️，小盲再過牌。',
  question:'牌面現在有 7、8、9、J，手裡只要有一張 T 就是順子。把你的 8☘️ 換成 A☘️ 或 K🔷，三手都用同樣五張牌比大小，下注也會一樣嗎？',
  feedback:'先把 T❤️ 固定。第二張底牌現在用不到，卻會影響兩件事。小盲有多少比你弱的牌願意跟？河牌發 Q，誰可以把現在平分的底池全部贏走？',
  sections:[
    step('翻牌的最大順，轉牌只剩第二大',[
      '小盲如果拿 QT，現在已經是 Q 高順。你拿 T8、AT 和 KT 都還是 J 高順。兩家都沒有機會在河牌補成同花，想反超只能看點數。',
      '先用三手牌各自去對小盲整個過牌範圍。最低的 AT 有 85.84%，最高的 KT 也不到 87%。如果只用「八成以上就要下注拿價值」做決定，三手都會打。'
    ],'大盲手裡都有 T❤️，現在各有多少底池權益？',()=>
      faces(heartTens,h=>pct(equity(blind,h))),
      '先扣掉各自的兩張底牌，再按小盲一路打到這裡的組合加權。'),
    step('最常過牌的，偏偏是翻牌最強的那一手',[
      '底池 12bb。AT 有八成多打 6bb，KT 也有七成多。T8 這一組卻幾乎每次過牌。回到翻牌，對手跟了你那一注以後，轉牌的 8 幫了他哪些牌？',
      '他拿 98，原本只有一對 9，現在變成兩對。拿 87，原本只有一對 7，也變成兩對。你如果拿 AT 或 KT，不會擋到這兩手。你拿 T8，情況就不同了。'
    ],'同一張 T❤️，打 6bb 和過牌的頻率',()=>
      [['R6','打 6bb'],['X','過牌']].flatMap(([code,name])=>
        heartTens.map(h=>[boardText(h)+' '+name,rate(blind,h,code)])),
      '前面三列比較打半池，後面三列比較過牌。剩下的頻率還有其他尺寸。','%',
      ['raise','raise','raise','call','call','call']),
    step('如果小盲真的拿到 98，T8 反而更安全',[
      '先讓他拿 9☘️8🔷。你拿 AT 和 KT 時，剩下兩張 9、兩張 8 能讓小盲在河牌補成葫蘆。另外三張 T 會讓順子出現在公牌上，兩家平分。',
      '換成 T❤️8☘️，你又拿走一張 8，少輸一張河牌。只要能讓這組 98 跟注，你其實比另兩手更願意看到他。'
    ],'小盲固定拿 9☘️8🔷，發完 44 張河牌各能分到多少？',()=>
      opponents(['9c8d'],heartTens),
      '三張 T 都平分。T8 只有三張河牌會輸，AT 和 KT 各有四張。'),
    step('問題是，拿 8 的人不一定是小盲',[
      '如果你拿的是 AT，桌上已經有 8♠️，小盲還能拿到另外三張 8。換成 T❤️8☘️，小盲就只剩兩張 8 可以拿。',
      '把翻前的選擇、翻牌跟注和轉牌過牌都算進去，小盲的 98、87 從約 5.52 組剩 3.80 組。你少輸一張河牌，卻少碰到將近三分之一這種兩對。',
      '另外兩手也會擋到牌。例如 AT 擋掉部分 A8，KT 擋掉部分 K8。這兩手目前只有一對。判斷哪個阻擋比較重要，還要看對手面對這個尺寸，願意跟多少。'
    ],'大盲拿到這一組順子，小盲過牌範圍裡還有多少 98 和 87？',()=>
      faces(heartTens,h=>round(mass(range(blind,h).filter(r=>['98','87'].includes(r.key.slice(0,2)))),3)),
      '這裡只算到小盲過牌。兩對比較有機會繼續，不代表每一組都會跟到底。',' 組'),
    step('打半池，剩下的 98、87 會棄牌嗎？',[
      '現在真的打 6bb 看看。大盲拿 AT 或 KT，小盲的 98、87 約有 4.87 組平跟，另外 0.65 組過牌加注到 13.9bb。兩種加起來，剛才算的 5.52 組幾乎都還在。',
      '換成大盲拿 T8，平跟只剩約 3.35 組。這就是那張 8 比較吃虧的地方。如果你擋到的剛好都是準備棄掉的牌，打半池也不會少拿到什麼價值。但這次被你擋到的兩對，沒有一組想棄牌。',
      '再把小盲其他的牌也算進來。對 AT，小盲有約 42% 棄牌。改成對 T8，會增加到約 47%。你已經有很強的順子，多打掉一些比你弱的牌，未必是好事。'
    ],'假設三手順子都打 6bb，小盲拿 98、87 時各怎麼打？',()=>
      ['C','R13.9'].flatMap(code=>combinations(half,heartTens,code==='C'?'對上跟注':'對上加注',
        k=>['98','87'].includes(k),code)),
      'T8 實際上幾乎都過牌。這裡固定小盲對半池的策略，只換大盲的手牌，看看哪些兩對因此消失。',' 組',['call','call','call','raise','raise','raise']),
    {...step('小盲也有 T 時，才看得出 K 的另一個用途',[
      '固定小盲拿 Q❤️T🔷。你拿 AT 或 T8，轉牌的 J 高順輸給小盲的 Q 高順。河牌來 Q，你也有了 Q 高順，兩家平分。假設你拿的是 K🔷T❤️，河牌一樣發 Q，這次你可以用 9、T、J、Q、K 獨贏。',
      '小盲拿走一張 Q，兩次都只剩三張 Q。三張都能獨贏，equity 是 6.82%。三張都只能平分，equity 就只剩 3.41%。',
      '接著把對手換成 K☘️T☘️。大盲拿 KT，四十四張河牌都平分。拿 AT 或 T8，原本平分的底池遇到四張 Q 就要全部讓給對手。'
    ],'對上小盲的 QT 和 KT，三手順子各有多少底池權益？',()=>
      opponents(otherTens,heartTens),
      '可以在下方挑河牌 Q♠️。先換大盲的第二張牌，再把小盲從 QT 換成 KT。'),
      riverStudy:{board,seats:['BB','SB'],hands:[heartTens,otherTens],initial:'Qs'}},
    step('打 6bb 和過牌，差距真的有頻率看起來那麼大嗎？',[
      'AT 有八成多會打 6bb，可是只比過牌多約 0.024bb。KT 打半池的頻率比 AT 低，打半池相對過牌的好處卻大得多。',
      '其中一個原因是 KT 還有另一個好選擇。打 3bb 也比過牌多約 0.13bb，所以另外有約四分之一去打 3bb。T8 打 6bb 卻比過牌少賺約 0.26bb。',
      '拿 T8 過牌可以留下對手那些不願意跟注的牌，也讓自己的過牌範圍有順子。至於少遇到 98、87 和河牌來 Q 各值多少，這張圖看的是整體結果，還不能把 EV 差全部歸給其中一項。'
    ],'大盲打 6bb，和過牌相比多賺多少？',()=>
      faces(heartTens,h=>gain(blind,h,'R6','X',3)),
      '三手牌都用過牌當基準。最高頻的動作和最不想放棄的動作，要分開看。','bb','raise'),
    step('如果是小盲先開到 3.5bb 呢？',[
      '只換翻前。小盲開到 3.5bb，大盲跟。翻牌還是你打 2bb 被跟，轉牌同樣發 8♠️，小盲過牌。你手上依然是 T❤️8☘️。',
      '換這桌，過牌從 99% 降到 59%。多出來的大部分下注用 3bb，另外有 13% 左右打半池。小盲的 98、87 依然會被你擋到，光靠這一點，就不能解釋兩桌怎麼差了四成。'
    ],'同樣拿 T❤️8☘️，只換小盲翻前的行動',()=>[
      ...modes('過牌',id=>rate(id,held,'X')),...modes('打 6bb',id=>rate(id,held,'R6'))
    ],'小盲先開池的那桌，這一組還有約 25% 打 3bb。','%',['call','call','raise','raise']),
    step('兩桌拿同一手牌，打錯尺寸的代價差很多',[
      '小盲先開池的那一桌，T❤️8☘️ 打 6bb 只比過牌少約 0.03bb，打 3bb 更只差約 0.01bb。幾個選擇的 EV 距離很近，混合頻率容易受收斂誤差影響。',
      '所以先把兩桌分開。小盲 limp 再跟加注那桌，這組 T8 很適合放進過牌。小盲先開池那桌，過牌或打小都很接近。拿到 KT 再回頭問，對手有多少兩對能跟？河牌發 Q，剛才那些平分的牌又有幾組變成自己獨贏？'
    ],'T❤️8☘️ 打 6bb 減去過牌的 EV',()=>modes('大盲打 6bb',id=>gain(id,held,'R6','X',3)),
      '兩桌同樣 12bb 底池，沒有改變下注價格。兩邊的範圍都從翻前開始不同。','bb','raise')
  ],
  transfer:'你拿 T❤️8☘️，小盲是 9☘️8🔷。河牌來 T♠️，剛才擋到的那張 8 還有影響嗎？',
  resolution:'沒有。公牌已經是 7 到 J 的順子，這兩手都不能湊出更大的順，最後一樣平分。',
  rule:'順子只用一張底牌時，另一張還是很重要。先看它擋到多少能跟注的牌，再看哪些河牌會讓原本平分的結果改成獨贏或輸掉。'
});

const leadTens=['Th6h','Th9c'],boats=['9s9h','Jc9s'];
const [lead]=eights;
const countFacing=keep=>faces(leadTens,h=>
  round(mass(range(lead,h).filter(r=>keep(r.key.slice(0,2)))),3));
const sixLead=dealLesson(lead,leadTens[0],[...twoFlops,...afterEight,eights[1],facingLead],{
  id:'blind-jack-six-lead',title:'T6 和 T9 都有 87% 勝率，為什麼只有 T6 幾乎每次都領打？',
  tags:[...tag,'T6s','T9o','領打','阻擋效應'],
  replyStudy:{id:facingLead,combo:leadTens[0]},
  focusByNode:{[twoFlops[1]]:'99',[afterEight[0]]:'99',[facingLead]:'99'},
  holding:'Th6h',
  intro:'30bb 盲戰。你在小盲拿 T❤️6❤️ limp，大盲加到 3.5bb，你跟注。翻牌 J❤️9🔷7☘️，你過牌跟注 2bb，轉牌發 8♠️。底池 12bb，兩家各剩 24.5bb。',
  question:'這張 8 讓你拿到 J 高順。現在換成 T❤️9☘️，你還是 J 高順。如果想向兩對和三條拿價值，哪一手比較適合自己先打？',
  feedback:'大盲拿到 T，除非另一張是 Q，否則目前跟你一樣大。打半池想讓比較弱的牌跟注，先看剩下那些沒拿 T 的牌。',
  sections:[
    step('兩手牌的勝率只差 0.04%',[
      '小盲整體有 87% 過牌，領打半池的頻率只有 13% 左右。拿到 T❤️6❤️ 卻幾乎每次都打 6bb。T❤️9☘️ 多數時候會跟著其他牌一起過牌。',
      '如果只看兩手牌對大盲整個範圍的勝率，幾乎看不出差別。接下來把大盲的牌分開來看。'
    ],'兩手順子對大盲整體的勝率，以及小盲領打半池的頻率',()=>[
      ...faces(leadTens,h=>pct(equity(lead,h))),...faces(leadTens,h=>rate(lead,h,'R6'))
    ].map(([name,v],i)=>[name+(i<2?' 勝率':' 打 6bb'),v]),
    '小盲的第二張底牌不同，大盲能拿到的牌也跟著變。','%',['call','call','raise','raise']),
    step('你拿著一張 9，大盲就少了哪些牌？',[
      '公牌已經有 9🔷。你再拿走 9☘️，大盲就少了拿 9☘️ 搭 J、7 湊成兩對的機會。牌面雖然也有 8，大盲的 98 在這條打法裡，到了轉牌已經一組都沒剩。原本 99 還有三種花色組合，現在只剩 9♠️9❤️。',
      '把大盲翻前會加注、翻牌會打 2bb 的頻率算進去。光是有一張 9 的兩對，加上 99，就從將近 3 組降到 1.7 組。這些牌落後你的順子，卻都有機會在河牌反超。'
    ],'換掉手上的 6，大盲各剩多少帶 9 的牌？',()=>[
      ...countFacing(k=>k.includes('9')&&!k.includes('T')),
      ...countFacing(k=>['J9','99','98','97'].includes(k))
    ].map(([name,v],i)=>[name+(i<2?' 對上 9x':' 對上兩對、三條'),v]),
    '前兩行排除同樣有順子的 T9。後兩行只取其中的 J9、98、97、99。',' 組'),
    {...step('少遇到三條，對你的勝率其實有利',[
      '固定大盲拿 9♠️9❤️。你拿 T❤️6❤️，河牌只要讓公牌成對，大盲就會拿到葫蘆或四條，一共有十張。你拿 T❤️9☘️，少了一張能讓對手湊成四條的 9。',
      '換成大盲拿 J☘️9♠️，情況有點不同。河牌發 7🔷，大盲的 J9 仍然只有兩對。現在只有 J 或 9 能讓他反超。你手上有 9，他能贏的河牌就從四張減到三張。',
      '所以這張 9 同時有兩個效果。大盲比較難拿到這些可能跟注的牌。即使拿到了，你被反超的機會也比較低。'
    ],'固定大盲一手牌，逐張河牌算小盲的底池權益',()=>
      opponents(boats,leadTens),
      '試著把河牌從 7🔷 換成 T♠️。這次四種組合都用公牌的順子平分。'),
      riverStudy:{board,seats:['SB','BB'],hands:[leadTens,boats],initial:'7d'}},
    step('那 6 呢？它也會擋到更小的順子',[
      '大盲的 65 會用 5、6、7、8、9 組成 9 高順。你拿走一張 6，大盲也少了一些很難棄牌的 65。這個效果反而比較有利於 T9 領打。',
      '再看目前最大的 QT。你兩手都拿著 T❤️，也都沒有 Q，所以大盲剩下的 QT 完全一樣多。這就排除了另一個很直覺的猜測。'
    ],'大盲最小和最大的順子，各剩幾組？',()=>[
      ...countFacing(k=>k==='65'),...countFacing(k=>k==='QT')
    ].map(([name,v],i)=>[name+(i<2?' 對上 65':' 對上 QT'),v]),
    '組合數只能告訴你有多少牌能走到這裡。要知道哪些牌真會跟，還得看大盲面對 6bb 的回應。',' 組'),
    step('真的打 6bb，大盲會少跟多少？',[
      '小盲拿 T6，大盲沒有 T 的 9x 裡，有 8.94 組跟注。換成 T9，跟注約剩 5.91 組。剛才少掉的那四組 9x，約有三組本來會跟注。',
      '再看其中的兩對和三條。小盲拿 T6，原本的 2.98 組有 2.97 組平跟。換成 T9，原本的 1.70 組有 1.69 組平跟。剩下那一點點會加注，沒有牌直接棄掉。',
      '回頭算 65，它們也都會跟。T6 的確少遇到 0.39 組會跟的小順子。可是光看 9x，T6 就多遇到三組會跟的牌。要比較這兩個阻擋效果，先算兩邊實際少掉幾組，才知道量差在哪裡。'
    ],'小盲領打半池，大盲各有多少組牌會跟注？',()=>[
      ...combinations(facingLead,leadTens,'對上 9x',k=>k.includes('9')&&!k.includes('T')),
      ...combinations(facingLead,leadTens,'兩對、三條',k=>['J9','99','98','97'].includes(k)),
      ...combinations(facingLead,leadTens,'對上 65',k=>k==='65')
    ],'第二組是第一組的一部分。這裡只算大盲當下的跟注，還沒有計入河牌的輸贏。',' 組','call'),
    step('換成小盲翻前開到 3.5bb，大盲還有多少 QT？',[
      '翻前改成你開池，大盲跟注。翻牌仍然是你過牌、大盲打 2bb、你跟。轉牌一樣發 8♠️，手上一樣是 T❤️6❤️。',
      '這次大盲有更多 QT 能跟注進翻牌。到轉牌，他拿到 QT 的比例已經是 65 的十幾倍。原本那桌反而是 65 比 QT 多。'
    ],'已知小盲拿 T❤️6❤️，大盲的順子各占他整個範圍多少？',()=>
      ['QT','65'].flatMap(k=>routes(k,eights,id=>{
        const rows=range(id,leadTens[0]);
        return pct(mass(rows.filter(r=>r.key.startsWith(k)))/mass(rows));
      })),
      '換桌後大盲整體的組合數也變了。這裡比較比例，兩桌才有相同的基準。'),
    step('只換翻前，T6 領打半池的頻率從 99.5% 降到 6.2%',[
      '翻前開池後，小盲整體只剩約 4% 會先打半池。T6 還是比 T9 常打，但這桌兩手都以過牌為主。',
      '面對更多 QT，你拿 J 高順打出去，大盲繼續的牌裡會有更多牌已經贏你。過牌也有好處。大盲如果拿比較弱的牌下注，你一樣有機會拿價值。'
    ],'同一手牌，兩種翻前打法，各有多常領打 6bb？',()=>
      leadTens.flatMap(h=>routes(boardText(h),eights,id=>rate(id,h,'R6'))),
      '兩桌底池和後手一樣。變的是雙方從翻前一路打到轉牌的範圍。','%','raise'),
    step('回到第一桌，T9 偶爾打半池會錯得很嚴重嗎？',[
      '先看小盲 limp 那桌。T6 打半池比過牌多賺約 0.1bb，T9 卻只少賺約 0.02bb。兩手下注頻率差了九成多，放棄過牌的代價卻沒有想像中大。',
      '再看翻前開池那桌。這次 T9 打半池比過牌少賺約 0.17bb。同樣是低頻下注，這次更值得留意。',
      '這裡算的是兩個動作最後的 EV 差。少遇到兩對、河牌比較不怕成對，以及過牌後大盲怎麼打，都會影響結果。接近零的差距也可能受 solver 收斂誤差影響。'
    ],'小盲領打 6bb，和過牌相比多賺多少？',()=>
      leadTens.flatMap(h=>routes(boardText(h),eights,id=>gain(id,h,'R6','X',3))),
      '正數代表領打賺得更多。負數代表過牌賺得更多。','bb','raise')
  ],
  transfer:'假設你只記得這張 8 很適合讓小盲拿 T6 領打，到了牌桌上，還少確認什麼？',
  resolution:'先回想翻前是誰加注。大盲隔離加注和大盲跟注，看起來一樣是兩家投入 3.5bb，能帶到轉牌的 QT、65 卻差很多。',
  rule:'有一張底牌沒用來湊順子，先看它擋到對手哪些能跟注的牌。再看拿著這張牌，哪些河牌讓對手少了反超的機會。這兩個效果可能剛好相反。'
});

export const eightActions=[heartTen,sixLead];
