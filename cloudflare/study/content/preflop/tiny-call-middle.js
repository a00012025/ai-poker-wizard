import {rate} from '../../third-weights.js';
import {equityWithout} from '../core/defence-ranges.js';
import {compare,duel,jamWeight,range,step} from './jam-small-evidence.js';
import {estimate,second,tiny,utg} from './tiny-call-evidence.js';

const firstSix=utg(6),nextSix=second(6),cutoff=nextSix[2];
const tens=['QTs','JTs'];
const queenTen=tiny('queen-ten','QsTs',[cutoff,...nextSix,...firstSix],['JTs','KJo','A5s','A6s'],{
  pushed:'K7s',
  title:'6bb，QTs 和 JTs 都擋掉一張 T，CO 能跟哪一手？',
  intro:'UTG 棄牌，UTG+1 把 6bb 全推進去。LJ、HJ 棄牌，輪到你在 CO 拿 Q♠️T♠️。身後三家都還沒行動。你跟了。如果把 Q♠️ 換成 J♠️，現在連張又同花，卻得棄牌。',
  question:'你把 Q 換成 J，會讓對手多出幾組全下？',
  feedback:'兩次扣完手上的牌，UTG+1 推的組合一樣多。要看哪些對局換了，得把 AJ 和 AQ、KJ 和 KQ 各自攤開。',
  sections:[
    step('JTs 要再多看一家棄牌',[
      '全桌各有 6bb。UTG+1 也能開到 2bb，這手他選擇直接全下。你跟 6bb，假設 BTN 和兩個盲位全棄，底池 14.5bb，打平要分到約 41.38%。',
      '從 LJ 往後看，前兩席拿 QTs 和 JTs 都棄牌。到了 CO，QTs 跟注多賺 0.025bb，JTs 少賺 0.011bb。再看到 CO 棄牌，輪到 BTN，JTs 跟注才多賺 0.005bb。',
      '這一桌跟錯 JTs 的代價不高。但你如果覺得只要同花連張就能跟，回到 LJ 跟一次，就少賺 0.065bb。',
    ],'面對 UTG+1 的 6bb，兩手同花 T 跟注相對棄牌的 EV',()=>compare(nextSix,tens),
    '兩手都還差一點才能在 HJ 跟。到了 CO，只有 QTs 改成跟注。'),
    step('扣掉 Q 或 J，為什麼最後一樣多？',[
      'UTG+1 拿 AJo 和 AQo，十二組都推。你拿 Q♠️T♠️，先擋掉三組 AQo，留下十二組 AJo、九組 AQo。換成 J♠️T♠️，兩者對調，仍然是二十一組。',
      'KJo 和 KQo 也一樣。你把 Q 換成 J，對手少三組 KJo，又多出三組 KQo。還有一手 QJo，擋掉一張 Q 或一張 J 都剩九組，乘上 99% 的推牌頻率，兩次都是 8.91 組。',
      '把所有手牌加起來，兩手都剩 314.89 組全下。換成 KJo 就只剩 306.89 組。擋掉更多全下，到底幫了哪一手？',
    ],'拿著這三手牌，UTG+1 各剩多少組直接全下？',()=>compare([cutoff],[...tens,'KJo'],(s,h)=>+range(s,h).weight.toFixed(2)),
    '先扣掉你手上的兩張牌，再按 UTG+1 各手直接推的頻率加權。沒有扣其他人的牌。',' 組','jam'),
    step('被大 A 壓到的是哪一張？',[
      '你拿 JTs 擋掉三組 AJo，碰到剩下的九組，配到 J 也可能輸給對手的 A 踢腳，單挑約有 32.64%。你拿 QTs 反而沒擋掉 AJo，卻有約 41.88%，Q 或 T 都有機會反超。',
      '遇到 AQo 情況倒過來，JTs 有約 40.24%，QTs 只剩 31.38%。改看 KJo，JTs 又是被壓制的一手。各自加權算完，QTs 對整段全下約有 42.32%，JTs 約 42.13%。',
      '兩手只差約 0.19%，還都高過單挑門檻。這點差距不適合拿來替 CO 做最後決定，尤其還有三家可以跟。',
    ],'UTG+1 拿這三手全下，QTs 和 JTs 的單挑權益',()=>['AJo','AQo','KJo'].flatMap(v=>
      tens.map(h=>[h+' 對 '+v,duel(cutoff,h,v)])),
    '假設只遇到這一手牌，每種對戰組合抽樣 25 萬次，平手算一半。','%'),
    step('擋掉更多組合的 KJo，能提早一席跟嗎？',[
      '換 K♠️J🔷。對 UTG+1 的 KTo，你拿 JTs 配到 T，踢腳輸給對手。你拿 KJo 配到 K，反而換成對手輸踢腳。你拿哪一手，對手都剩九組 KTo，單挑權益卻從 31.89% 到 72.94%。',
      '拿 KJo 對 UTG+1 全部推牌，單挑估計約有 43.91%。回到 CO，跟注多賺 0.044bb。移到 HJ 卻少賺 0.003bb，還是和 QTs 一樣棄牌。',
      '這個差距接近打平。實戰若想知道能不能多跟這十二組 KJo，先去看對方肯不肯推比你小的 Kx。',
    ],'UTG+1 推 6bb，四個位置拿 KJo 跟注相對棄牌的 EV',()=>compare(nextSix,['KJo']),
    '固定 KJo，LJ 到 HJ 改善 0.05bb，還沒超過棄牌。'),
    step('拿掉六組同花 K，和拿掉三十六組不同花 A',[
      'K♠️ 在你手上。UTG+1 的 K7s、K8s 各剩三組。你對這兩手都有約 69% 權益。假設他一組都不推，其他牌照舊，你的單挑估計從 43.91% 降到 43.42%。',
      '把這六組放回去，改拿掉 A4o、A5o 和 A6o 各十二組。原本和這三手單挑，你只有約 42% 到 43%，少了它們反而略有好處。',
      '換回 QTs 或 JTs，兩手都更想看到這三十六組 Ax。尤其是 JTs，拿掉它們，估計權益就從 42.13% 降到 41.3%，已經低過單挑門檻。',
    ],'UTG+1 少推一批牌，三手各自的單挑估計怎麼變？',()=>['KJo',...tens].flatMap(h=>{
      const pool=range(cutoff,h);
      return [[h+' 原範圍',estimate(cutoff,h)],[h+' 去掉 K7s、K8s',equityWithout(pool,['K7s','K8s'])],
        [h+' 去掉 A4o 到 A6o',equityWithout(pool,['A4o','A5o','A6o'])]];
    }),'拿 QTs 或 JTs 沒擋住 K，這次拿掉的 K7s、K8s 共八組。每次各自拿掉一批牌，沒有重算整桌。','%'),
    step('UTG 剛好不推這兩手同花 K',[
      '全桌還是各有 6bb，這次由 UTG 推。他不推 K7s、K8s，也不推 A4o 和 A6o。A5o 還會推約 7.02 組。兩批牌同時減少，別只拿上一張圖的其中一個結果套用。',
      '這次 CO 拿 KJo 跟注少賺 0.016bb，等到 BTN 才改跟。QTs 和 JTs 則連坐在 BTN 都棄牌，跟注分別少賺 0.078bb 和 0.148bb。',
    ],'改成 UTG 推 6bb，KJo 跟注相對棄牌的 EV',()=>compare(firstSix,['KJo']),
    'UTG 約有 23% 直接推，UTG+1 約有 26.01%。兩桌的單挑價格一樣。'),
    step('對手還願意推 A5o，你拿同花 A 怎麼跟？',[
      '仍在 CO 面對 UTG。拿 A6s，對手推的 A5o 約剩 5.265 組。換成 A5s，自己也拿走一張 5，對手的 A5o 只剩六組可能，乘上 58.5% 只剩 3.51 組。',
      'A6s 碰到 A5o 有踢腳優勢，跟注卻少賺 0.008bb。A5s 跟注反而多賺 0.059bb。移到 BTN，兩手都值得跟。比較對手一手牌能看懂阻擋，最後還得回到整個決定。',
    ],'UTG 推 6bb，CO 和 BTN 拿 A5s、A6s 跟注相對棄牌的 EV',()=>compare(firstSix.slice(3),['A5s','A6s']),
    '在 CO 只有 A5s 跟，在 BTN 兩手都跟。'),
  ],
  rule:'兩手牌擋掉一樣多的全下，先找出被換掉的是哪些組合，看看哪一方贏踢腳，再回到身後還有人能跟的實際位置。',
  transfer:'UTG+1 直接推 6bb，你拿 A6s，還得等到 BTN 嗎？',
  resolution:'不用，HJ、CO 和 BTN 跟注分別多賺 0.021bb、0.112bb 和 0.224bb。坐到 LJ，還有五家沒行動，跟注就少賺 0.076bb。',
});

const firstSeven=utg(7),nextSeven=second(7),cutoffPair=firstSeven[3];
const twos=['44','A9o'];
const fours=tiny('fours','4c4h',[cutoffPair,...firstSeven,...nextSeven],['A9o','KQo','A8o','55'],{
  pushed:'A7o',
  title:'UTG 推 7bb，CO 能跟 44，卻要棄掉 A9o',
  intro:'全桌各有 7bb。UTG 直接推，UTG+1、LJ、HJ 依序棄牌。你坐 CO 拿 4☘️4❤️，這六組都跟。換成 A☘️9❤️，十二組都棄。假如換到 BTN，兩手都跟，平均賺到的籌碼只差 0.008bb。',
  question:'只把直接推的人換成 UTG+1，你覺得 44 和 A9o 哪一手進步比較多？',
  feedback:'先記住 A9o 能贏過哪些小 Ax 的踢腳。這次換人推，正好多出兩批你很願意遇到的牌。',
  sections:[
    step('坐 CO 還有三家能跟，坐 BTN 只剩兩家',[
      '先看 UTG 的 7bb 全下。你還沒下盲注，如果最後只有你跟，花 7bb 爭 16.5bb，打平要分到約 42.42%。輪到 CO，兩手確實都有機會單挑，卻都還有 BTN、SB 和 BB 要等。',
      '拿 44 跟注多賺 0.009bb，A9o 則少賺 0.025bb。坐到 BTN，兩手跟注都比棄牌好，分別多賺 0.093bb 和 0.085bb。兩手真正接近的是 BTN，決定不同的卻是 CO。',
      '再往前看，UTG+1 拿 A9o 跟注少賺 0.354bb。跟注範圍若從 BTN 直接照搬到第一個做決定的位置，這十二組會讓你多跟不少。',
    ],'UTG 推 7bb，五個位置的 44 和 A9o 跟注相對棄牌的 EV',()=>compare(firstSeven,twos),
    '每一列都先排除全下後已經有人跟進來的情況。'),
    step('換 UTG+1 推，到了 HJ 就都能跟',[
      'LJ 棄牌後，HJ 拿 44 跟注只多賺 0.002bb，非常接近打平。A9o 卻多賺 0.069bb。到 CO，44 跟注多賺 0.091bb，A9o 已經多賺 0.248bb。',
      '兩次坐 CO，唯一主動把籌碼推進去的人從 UTG 換到 UTG+1。44 的跟注 EV 改善 0.082bb，A9o 改善 0.273bb。固定坐到 BTN 再比一次，A9o 的改善還更多，從多賺 0.085bb 到多賺 0.422bb。',
    ],'UTG+1 推 7bb，從 LJ 到 BTN 拿 44 和 A9o 跟注相對棄牌的 EV',()=>compare(nextSeven,twos),
    '先看兩手在哪裡開始跟，再回去跟 UTG 推的同一席比較。'),
    step('多出來的 A7o、A5o 和 KTo，哪幾手讓你贏踢腳？',[
      'UTG 不直接推 A7o、A5o 和 KTo。換成 UTG+1，這三手一共三十六組全推。你拿 44，一組都沒擋到。你雖然暫時領先，它們卻都有兩張高過 4 的牌，任一張配成對子都有機會反超。',
      '再看 A9o。你擋掉三組 A7o 和三組 A5o。即使只剩各九組，遇上這兩手，你單挑各有約 69% 和 67% 權益。對手配到一對 A，還是你贏踢腳。換成 44 遇到它們，只剩約 54% 到 55%。',
      '有一手要特別留心。UTG+1 推 A7o 和 A5o，卻沒有推 A6o。不能直接從 7 往下數，把 A6o 也算成九組。',
    ],'只遇到 UTG+1 的其中一手，44 和 A9o 各有多少權益？',()=>['A7o','A5o','KTo'].flatMap(v=>
      twos.map(h=>[h+' 對 '+v,duel(nextSeven[0],h,v)])),
    '單挑每種對戰組合抽樣 25 萬次，平手各算一半。指定對局後，還沒有乘上組數。','%'),
    step('改拿 KQo，最不想被拿掉的牌就變了',[
      '拿著 A9o，假使 UTG+1 不推 A7o 和 A5o，其他牌照舊，單挑估計會從 47.99% 降到 46.52%。換成 44，少了二十四組，影響卻比較小，從 47.14% 降到 46.51%。',
      '換你拿 K♠️Q🔷。對手手上這些小 Ax 在攤牌前仍領先你。拿掉它們，估計權益反而從 46.13% 升到 46.5%。真正讓你想多遇到的是 KTo。這手你有約 73.59%，就算你擋掉三組也還剩九組。',
      '把兩手小 Ax 放回去，單獨拿掉 KTo。KQo 的單挑估計降到 45.21%。同一個對手變緊，這兩種情況下對你的影響完全相反。',
    ],'三手牌對 UTG+1 的單挑權益，分別拿掉小 Ax 或 KTo',()=>[...twos,'KQo'].flatMap(h=>{
      const pool=range(nextSeven[0],h);
      return [[h+' 原範圍',estimate(nextSeven[0],h)],[h+' 去掉 A7o、A5o',equityWithout(pool,['A7o','A5o'])],
        [h+' 去掉 KTo',equityWithout(pool,['KTo'])]];
    }),'試算只改全下範圍，沒有用其他人的棄牌資訊，也沒算後面的人跟注。','%'),
    step('UTG 沒有 KTo，你拿 KQo 仍可以比 44 更早跟',[
      '實際回到 UTG 推的那桌。LJ 拿 KQo 跟注多賺 0.007bb。這位置的 44 跟注少賺 0.101bb，A9o 少賺 0.26bb。KQo 明明等不到 KTo，這裡還是它最值得跟。',
      'UTG 還會推 KJo、QJo。扣掉你手上的 K 和 Q，分別約有九組和 5.715 組。你單挑分別約有 73.88% 和 74.19% 權益。但別忘了還有九組 AKo，真的碰上只剩約 25.14%。',
    ],'面對 UTG 的 7bb，KQo 跟注相對棄牌的 EV',()=>compare(firstSeven,['KQo']),
    'UTG+1 棄牌，LJ 剛好能跟。這裡沒有任何一組 KTo。'),
    step('整段推牌範圍換過去，LJ 終於跟得比較安心',[
      '換成 UTG+1 推，KQo 在 LJ 跟注多賺 0.161bb。KTo 九組全進來，QJo 也從約 5.715 組補到九組。前面拿掉 KTo 的試算，並沒有把這些變動或後面幾家的選擇一起算進去。',
      '固定在 BTN，KQo 從對 UTG 多賺 0.209bb 進步到對 UTG+1 多賺 0.383bb。改善 0.174bb，只有 A9o 改善幅度的一半左右。兩手最想遇到的推牌不同，變寬多少也會不同。',
    ],'改成 UTG+1 推 7bb，KQo 跟注相對棄牌的 EV',()=>compare(nextSeven,['KQo']),
    'KQo 在四席都跟。A9o 和 44 還要等到 HJ。'),
  ],
  rule:'換個人推，先找出新出現的弱踢腳對局。自己拿小對子，對手多推的兩張高牌仍有機會反超。如果你拿的是踢腳更大的 Ax，他配到一對 A 也未必能贏。',
  transfer:'UTG+1 推 7bb，在 BTN 拿 A9o 多賺 0.422bb。把 9 換成 8，還能跟嗎？',
  resolution:'A8o 跟注少賺 0.01bb，棄牌。原本能贏九組 A8o 的踢腳，現在碰到另一手 A8o 通常只能平分，還可能被對手的 A9o 壓制。',
});

const earlyEight=utg(8),nextEight=second(8);
const kings=['KJs','KQo'];
const kingJack=tiny('king-jack','KhJh',[earlyEight[3],...earlyEight,...nextEight,firstSeven[3]],
  ['KQo','A9o','A8s','QJo'],{
  pushed:'QJo',
  title:'UTG 推 8bb，你在 CO 會先跟 KJs 還是 KQo？',
  intro:'UTG 推 8bb，連續三家棄牌。你在 CO 拿 K❤️J❤️。每人 7bb 時，CO 連 KQo 都會跟。多出 1bb，KJs 和 KQo 各能跟多少？',
  question:'只跟 UTG 單挑，KJs 和 KQo 都能分到約 44%。為什麼回到 CO 卻分開打？',
  feedback:'先找兩手各在什麼位置開始跟，再拿牌數一次。你手上的 K 沒變，另一張的點數和花色卻一起換了，連對手有哪些不同花組合都會變。',
  sections:[
    step('移到 BTN 以前，只有 CO 會跟 KJs',[
      '每人 7bb，UTG 推，CO 拿 KQo 跟注多賺 0.151bb。這桌各有 8bb，CO 拿 KQo 跟注少賺 0.052bb，KJs 卻多賺 0.022bb。',
      '往前一席到 HJ，兩手都棄。往後到 BTN，兩手都跟。差距最大的是緊接著 UTG 的那一席。UTG+1 跟 KJs 少賺 0.081bb，跟 KQo 卻少賺 0.249bb。',
      '兩桌的原解設定有別。8bb 這桌非盲位如果不直接推，開池尺寸限於最小加注。實際看 UTG，7bb 幾乎不開到 2bb，8bb 也沒選這個尺寸。這裡都只看他已經全下的情況。',
    ],'UTG 推 8bb，兩手 K 在五個位置跟注相對棄牌的 EV',()=>compare(earlyEight,kings),
    '每一席都比前一席更想跟。兩手開始跟注的位置差了一席。'),
    step('這個底池的 0.1% 值多少？',[
      '全桌都只剩 8bb。兩個人各出 8bb，加上大小盲和前注共 18.5bb。假設最後只有你跟，平均分到 43.24% 就打平。先不管其他位置的牌，你拿哪一手 K，UTG 都剩 224 組全下。',
      'KJs 單挑估計約 44.39%，KQo 約 44.49%。顯示值只差 0.1%，乘 18.5bb，不到 0.02bb，這麼小的差還可能受抽樣影響。拿這個數字硬選一手跟，會選到 CO 實際該棄的 KQo。',
      '在 CO，你跟了還有 BTN、小盲和大盲。結果也不只單挑和三人池兩種，後面可能同時有兩家以上跟注。把單挑底池乘上權益，只能當作第一步。',
    ],'假設只有你跟注，兩手牌對 UTG 和 UTG+1 全下範圍的估計權益',
    ()=>compare([earlyEight[3],nextEight[2]],kings,estimate),
    '每種對戰組合抽樣 25 萬次，平手各算一半。沒有利用其他位置的棄牌或跟注資訊。','%'),
    step('九種花色搭配，為什麼有時剩六組，有時剩七組？',[
      '你拿 K❤️J❤️，對手剩三張 K、三張 J。三乘三有九種搭配。扣掉 K♠️J♠️、K🔷J🔷、K☘️J☘️，剩六組 KJo。UTG 這六組全推。',
      '換你拿 K❤️Q♠️，對手也剩三張 K、三張 Q。這次只有方塊和梅花湊得出 KQs，所以九種裡有七組 KQo。這七組他也都推。',
      '另外兩手常讓你輸踢腳的牌是 AJo 和 AQo。拿 KJs，AJo 剩九組，AQo 十二組。拿 KQo 剛好對調。你擋掉的三組，正好都是自己撞上時很不舒服的對局。',
    ],'扣掉指定底牌，UTG 推 8bb 的四手不同花牌各剩幾組？',
    ()=>kings.flatMap(h=>['AJo','AQo','KJo','KQo'].map(v=>[h+' 對 '+v,jamWeight(earlyEight[3],h,v)])),
    '前四列你拿 KJs，後四列換成 KQo。兩組都只挑 UTG 全下範圍的一部分來看。',' 組','jam'),
    step('換成 UTG+1 推，第一個要決定的是 LJ',[
      'UTG+1 推約 21.28%，UTG 推約 19.16%。這次扣掉你的 KJs 或 KQo，UTG+1 都剩約 249.2 組直接推。LJ 拿 KJs 跟注多賺 0.127bb，拿 KQo 則少賺 0.059bb。',
      '你如果剛好坐 HJ，看過 LJ 棄牌，KQo 也能跟，只多賺 0.005bb。到了 CO，拿 KQo 跟注已經多賺 0.087bb。你還是要等 BTN 和兩個盲位，單是換了全下的人，決定就跟第一桌不同。',
    ],'UTG+1 推 8bb，從 LJ 到 BTN 拿兩手 K 跟注相對棄牌的 EV',()=>compare(nextEight,kings),
    '這桌兩手開始跟的位置仍差一席，只是各自都能比面對 UTG 更早跟。'),
    step('兩手 K 都多了九組會被壓制的 QJo',[
      'UTG 不推 QJo。UTG+1 卻全推。你拿 KJs 或 KQo，各擋掉三組，對剩下九組都有約 74% 到 75% 權益。假使他不推 QJo，你的單挑估計會分別降約 1.09% 和 1.08%。',
      '還有一批 UTG 不推的牌。UTG+1 會推十二組 A8o 和約 4.2 組 A7o。拿 KQo，假使他唯獨不推這兩手，你的單挑估計會稍微提高，從 45.43% 到 45.64%。',
      '如果你拿 A9o，這兩手正好被你壓制。即使你擋掉一張 A，還剩九組 A8o 和約 3.15 組 A7o。少了它們，權益會從 46.21% 降到 44.97%。',
    ],'對 UTG+1 的推牌，少了 QJo 或少了 A8o、A7o 會差多少？',()=>[...kings,'A9o'].flatMap(h=>{
      const pool=range(nextEight[0],h);
      return [[h+' 原範圍',estimate(nextEight[0],h)],[h+' 去掉 QJo',equityWithout(pool,['QJo'])],
        [h+' 去掉 A8o、A7o',equityWithout(pool,['A8o','A7o'])]];
    }),'兩次各從原範圍拿掉一批，保留其他牌的推牌頻率，重算單挑權益。','%'),
    step('A9o 的踢腳有優勢，還是要等到 CO',[
      'UTG+1 推，LJ 拿 A9o 跟注少賺 0.247bb。到了 CO 才多賺 0.005bb。前面找到十二組左右受你壓制的牌，仍不夠讓你在 LJ 跟。',
      '換 A8s，LJ 就有約 22.5% 跟注，約 0.9 組，跟注卻比棄牌少 0.008bb。這點落差可能有收斂誤差。到了 HJ 就清楚多了，A8s 跟注多賺 0.08bb，A9o 少賺 0.126bb。',
    ],'UTG+1 推 8bb，A8s 和 A9o 跟注相對棄牌的 EV',()=>compare(nextEight,['A8s','A9o']),
    '兩手早在 LJ 就差了 0.239bb。到了 BTN 兩手都能跟。'),
  ],
  rule:'兩手的單挑估計只差一點，先看從哪一席開始分開打。自己改拿不同花，記得重數兩張底牌都跟對手同點數的組合。',
  transfer:'如果是 UTG 推 8bb，你坐 CO，A8s 也和 KJs 一樣能跟嗎？',
  resolution:'能，A8s 跟注只多賺 0.004bb，接近打平。換成 A9o，在 CO 跟注少賺 0.294bb，到了 BTN 也少賺 0.151bb。',
});

const firstNine=utg(9),nextNine=second(9),seats=[firstNine[1],nextNine[0]];
const twoAces=['ATo','A9s'];
const aceTen=tiny('ace-ten','AcTd',[...seats,...firstNine,...nextNine],['AA','A9s','KQo','A8s'],{
  pushed:'AA',
  title:'UTG 推 9bb 時沒有 AA，LJ 拿 ATo 就能放心跟嗎？',
  intro:'每人 9bb，UTG 直接推，UTG+1 棄牌。你在 LJ 拿 A☘️T🔷。看過這桌的開池打法，你知道 UTG 拿 AA 總是開到 2bb。現在他直接推，你不用擔心那三組 AA，跟注應該很賺吧？',
  question:'換成 UTG+1 推，AA 大部分都會在裡面。哪一桌的 ATo 才真的賺得多？',
  feedback:'LJ 對 UTG 跟注只多賺 0.001bb。換成必須擔心 AA 的那一桌，跟注卻多賺 0.341bb。先看看兩人的 A9o 和 A8o 去哪裡了。',
  sections:[
    step('約九組 ATo 會跟，跟一次卻近乎打平',[
      'UTG 全下，輪到 LJ，你前面只看到 UTG+1 棄牌，後面還有五家。你拿 ATo 約跟 75.5%，十二組相當於約 9.06 組。換成 A9s，四組全部棄牌。兩手跟注相對棄牌只差 0.006bb。',
      '先算最簡單的情形。兩盲和其他人都棄牌，你花 9bb 爭 20.5bb，打平需要約 43.9%。先扣你手上的牌，忽略其他人，ATo 對 UTG 的全下估計約有 47.39%，A9s 有 46.66%。',
      '兩手在 UTG+1 都棄，到了 HJ 卻都跟。在 LJ，ATo 多賺 0.001bb、A9s 少賺 0.005bb，這點差距還可能受收斂誤差影響。',
    ],'UTG 推 9bb，ATo 和 A9s 在五個位置跟注相對棄牌的 EV',()=>compare(firstNine,twoAces),
    '前兩列是 UTG+1 的決定，再來才是 LJ。平均能分到的單挑底池比例不能代替這些 EV。'),
    step('直接推和開到 2bb，AA 分到哪一邊？',[
      'UTG 拿 AA，全開到 2bb。這裡看的是直接推，六組 AA 都不在裡面。可是扣掉你手上的 A 和 T，還有約 5.7 組 KK、5.37 組 QQ 和三組 TT 會推。',
      '換成 UTG+1，AA 約 91.5% 直接推、8.5% 開到 2bb。拿 AA 這兩種打法的 EV 都顯示 5.471bb，頻率相差很大，顯示值卻分不出哪個更賺。',
      '你拿 A☘️，對手的 AA 實際剩三組。乘上 91.5%，約 2.745 組會推。若改拿 KQo，你一張 A 都沒擋到，這筆就變成 5.49 組。',
    ],'兩個位置各自拿 AA，開到 2bb 和直接推的頻率',
    ()=>seats.flatMap(s=>[[s.pusher+' 開到 2bb',rate(s.jam,'R2','AA')],[s.pusher+' 直接推',rate(s.jam,'RAI','AA')]]),
    '每個位置只在拿到 AA 時比較兩個開池動作，沒有算其他手牌。','%',['raise','jam','raise','jam']),
    step('拿 ATo，你更常看到的是哪一批牌？',[
      '拿著 A☘️T🔷，UTG 的 A9o 只會直接推約 0.765 組，A8o 完全不推。換成 UTG+1，兩手各九組都推。你對這兩手都有約 72% 權益，最怕的大踢腳問題換成對手要擔心。',
      '還有十二組 QJo，你一張也沒擋。UTG 不推，UTG+1 全推。你拿 ATo 對 QJo 約有 58.77%，雖然不像對小 Ax 那麼有利，還是高過對他全部推牌的平均。',
      '兩個人全下的範圍差很多。UTG 約 16.06% 直接推，UTG+1 約 20.93%。要比較誰的 AA 影響大，得先把分母分清楚。',
    ],'扣掉 ATo，直接推 9bb 的 AA 和三手不同花牌各有幾組？',
    ()=>compare(seats,['AA','A9o','A8o','QJo'],(s,h)=>jamWeight(s,'ATo',h)),
    '每一組都已按推牌頻率加權。UTG+1 的 AA 還不到三組，A9o 和 A8o 卻合計有十八組。',' 組','jam'),
    step('拿掉 AA，和拿掉十八組小 Ax',[
      '只對 UTG+1，忽略其他人的牌。扣掉 ATo，約有 234.745 組直接推，AA 約占 1.17%。拿掉這些 AA，單挑估計從 49.99% 到 50.48%。把 AA 放回去，改拿掉十八組 A9o、A8o，只剩 48.17%。',
      '改拿 KQo，AA 在約 244.49 組全下中占約 2.25%。拿掉 AA，權益從 45.55% 升到 46.3%。拿掉二十四組 A9o、A8o，權益也會上升。對這兩手，原本是 KQo 要想辦法反超。',
      '少了 AA 當然好，但如果同時少了能被你壓制的小 Ax，你拿 ATo 的時候，後面這筆影響可能更大。',
    ],'UTG+1 推 9bb，拿掉一批牌後兩手的單挑估計權益',()=>['ATo','KQo'].flatMap(h=>{
      const pool=range(seats[1],h);
      return [[h+' 原範圍',estimate(seats[1],h)],[h+' 去掉 AA',equityWithout(pool,['AA'])],
        [h+' 去掉 A9o、A8o',equityWithout(pool,['A9o','A8o'])]];
    }),'每種對戰組合抽樣 25 萬次，平手算一半。兩次各自刪牌，沒有重算其他人的策略。','%'),
    step('回到全桌，兩手在 LJ 就很想跟',[
      '這次 UTG 棄牌，UTG+1 直接推，LJ 第一個做決定。身後還是五家。ATo 跟注多賺 0.341bb，A9s 多賺 0.25bb。哪怕你知道這一次有 AA，兩手還是每次跟。',
      '到了 BTN，ATo 從對 UTG 多賺 0.409bb，進步到對 UTG+1 多賺 0.836bb。前面拿掉兩種牌的單挑試算能幫你判斷方向。實際多賺 0.427bb，還包括其他推牌、棄牌和後面跟注的變化。',
    ],'改成 UTG+1 推 9bb，ATo 和 A9s 跟注相對棄牌的 EV',()=>compare(nextNine,twoAces),
    '這次從 LJ 到 BTN，兩手都全跟。'),
    step('換成 KQo 和 A8s，哪一手先跟？',[
      '你拿 KQo，面對 UTG+1 的小 Ax 得想辦法反超，卻可以壓制九組 QJo。到了 CO，KQo 跟注多賺 0.012bb，A8s 少賺 0.004bb。這一席兩手都接近打平。',
      '到了 BTN，KQo 跟注多賺 0.108bb，A8s 多賺 0.107bb。兩手最後幾乎一樣賺。你如果拿這個結果往前推，回到 LJ，兩手卻會分別少賺 0.157bb 和 0.223bb。',
    ],'UTG+1 推 9bb，KQo 和 A8s 從 LJ 到 BTN 跟注相對棄牌的 EV',()=>compare(nextNine,['KQo','A8s']),
    '拿 KQo 到 CO 才開始跟，A8s 要再看到 CO 棄牌。'),
    step('同樣在 BTN，回去找那個沒有 AA 的對手',[
      'UTG 推，KQo 和 A8s 的跟注都比棄牌少 0.001bb。原解分別留約 12% 和 35% 跟注。這點差距可能有收斂誤差，別解讀成 A8s 跟注就比 KQo 賺得多。',
      '另外三手更值得記。55 多賺 0.132bb，該跟。KJs 少賺 0.046bb，棄牌。A8s 換成 A8o，跟一次要少賺 0.705bb。就算 UTG+1 到 CO 都棄牌，UTG 也不會拿 A7o、A8o 直接推。你拿 A8o 跟注全下還是虧不少。',
    ],'UTG 推 9bb，BTN 拿五手牌跟注相對棄牌的 EV',()=>compare([firstNine[4]],['KQo','A8s','KJs','55','A8o']),
    '前兩手混合，EV 都接近打平。A8o 十二組都該棄牌。'),
  ],
  rule:'假設對手拿 AA 每次都開到 2bb，看到他直接推，就能先排除 AA。但手上的 A 原本就擋掉一半的 AA。更值得查的是，他還會不會拿被你壓制的 A9o、A8o 推，以及你跟了以後身後還有幾家。',
  transfer:'UTG 推 9bb，你拿 55。BTN 能跟，移到 HJ 還跟嗎？',
  resolution:'HJ 跟注少賺 0.043bb，棄牌。CO 才開始跟，多賺 0.041bb。換成 UTG+1 直接推，55 在 LJ 就多賺 0.048bb，四個位置都能跟。',
});

export const tinyMiddle=[queenTen,fours,kingJack,aceTen];
