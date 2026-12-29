import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct as frequency} from '../../frequency.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {equity,faces,gain,mass,pct,range,rate,round} from './seated-evidence.js';
import {blindPrices,byCard,byDepth,checks,coPrices,raised,sevenPrices} from './king-bet-lines.js';

const [,shortAce,nine,ace]=raised;
const [smallNine,smallAce,checkedNine,checkedAce]=checks;
const twoPair=['7c2c','Ah2d'];
const deuce=dealLesson(ace,twoPair[0],[nine,shortAce,raised[0],...blindPrices],{
  id:'king-raised-deuce',title:'轉牌有兩對，72 比 A2 小，怎麼反而打得更大？',
  tags:['Chip EV','50bb','80bb','SRP','BB','CO','過牌加注','兩對','72s'],
  turnAgainst:nine,
  intro:'8 人桌 80bb，CO 開到 2.3bb，只有大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，CO 打 2bb，大盲加到 7.55bb，CO 跟。轉牌 A☘️，底池 21.2bb。',
  question:'拿 7☘️2☘️，桌上兩個最小的對子都在你手上。換成 A❤️2🔷，自己有了更大的兩對。哪一手更希望現在就打超過一池？',
  feedback:'先看 CO 會拿哪些牌把底池造大，再看給他一張免費河牌要付出什麼代價。這兩個問題都跟你手上有沒有那張 A 有關。',
  sections:[
    {title:'先確認這兩手怎麼到轉牌',paragraphs:[
      '翻牌 7☘️2☘️ 已經有兩對，A❤️2🔷 只有底對。大盲面對 2bb，前者約 15% 加到 7.55bb，後者只有 2.5%。也就是說，A2 偶爾走到這裡，不能把每一組 A2 都算成會這樣打。',
      '如果出 9☘️，這組 A2 對 CO 的攤牌權益只有 25%，卻也幾乎每次都繼續下注。轉牌發 A☘️，攤牌權益跳到 86%，反而有 36% 過牌，還有約 49% 只打 7bb。',
      '7☘️2☘️ 就很不一樣。9☘️ 時常打 17.6bb 或 26.5bb。發 A☘️，幾乎每次都打 26.5bb。現在要解釋的，就是這組兩對明明只剩約 77% 權益，怎麼還敢把尺寸拉大。'
    ],chart:chart('80bb，大盲轉牌先過的比例',()=>byCard(twoPair,[nine,ace],(id,h)=>rate(id,h,'X')),
      '拿 A❤️2🔷 的大盲，在 9☘️ 上只有一對，到了 A☘️ 才變成兩對。7☘️2☘️ 從翻牌就有兩對。','call')},
    {title:'把自己手上的 A 放回去，CO 多了什麼？',paragraphs:[
      '轉牌 A☘️。大盲拿 72 時，CO 有三張 A 可以搭配其他牌。大盲拿 A❤️2🔷，CO 連 A❤️Q❤️、A❤️J❤️ 這類翻牌有後門花的組合都拿不到。',
      '把 CO 開池、打 2bb、跟注到 7.55bb 的權重逐手加起來。大盲拿 72，對面約有 39.65 組帶 A 的牌。換成 A2，剩下約 26.72 組。其中 AQ 和 AJ 合計從 6.96 組掉到 4.30 組。',
      '要小心，留下更多 A 也會留下更多 AK。這一手就從 4.74 組增加到 7.15 組。72 能向頂對收費，也會遇到更多比自己大的兩對，不能直接把多出來的十三組全部當成價值。'
    ],chart:chart('A☘️，CO 走到轉牌的範圍有幾組帶 A？',()=>faces(twoPair,h=>round(mass(range(ace,h).filter(r=>r.key[0]==='A')))),
      '列名是大盲的手牌。數量已扣除撞牌，尚未篩選 CO 面對轉牌下注會怎麼做。',null,' 組')},
    {title:'先讓 CO 拿 AQ，免費看一張河牌',paragraphs:[
      '大盲拿 7☘️2☘️，CO 拿 A🔷Q🔷。河牌來 Q，對方做成更大的兩對。來 A，對方有三條。再發一張 K，兩家都可以用桌上的 K 做一對，對方另一對是 A，你只能用 7。三張 Q、兩張 A、三張 K 都會輸。',
      '換成 A❤️2🔷。河牌來 A，自己會做成 A 帶 2 的葫蘆。來 K 或 Q 還是輸，發 7 則兩家都用 A 和 7 兩對、K 踢腳平分。算完是 35 勝 3 平，攤牌權益相當於贏 36.5 張。',
      '對 AQ，兩手其實只差半張。換成 K❤️Q☘️，72 會輸八張，A2 只輸兩張 K。再換成 A♠️K🔷，兩手都落後，反而 72 還有四張能追，A2 只剩兩張 2。',
      'CO 換成 KQ，72 又要躲開兩張 K、三張 Q 和三張 A。河牌發 A 尤其容易漏算。兩家都能用桌上的一對 A，KQ 再配一對 K，72 最多只能配一對 7，原先的一對 2 已經用不上。'
    ],chart:chart('轉牌 A☘️，對 CO 整個範圍的攤牌權益',()=>faces(twoPair,h=>pct(equity(ace,h))),
      '用下面的河牌換三手對手底牌。對 AQ 很接近，對 KQ 的差距大得多，對 AK 又會反過來。'),
    riverStudy:{board:nodes[ace].board,seats:['BB','CO'],hands:[twoPair,['AdQd','KhQc','AsKd']],initial:'7h'}},
    {title:'為什麼最小的兩對反而想先下注？',paragraphs:[
      '72 保留更多 AQ、AJ，對 KQ 這種已經退到中對的牌又比較怕免費發牌。現在打，對手若拿頂對跟注，你能向較弱的牌收費。若 KQ 棄掉，他也放棄了原本還能反超的機會。',
      'A2 自己拿走一張 A，對手少了不少願意跟注大注的頂對。再給 KQ 一張牌也相對安全。打小一點留住比較弱的牌，或者過牌讓 CO 自己打，都有理由。',
      '用原解檢查這個想法。80bb，72 打 26.5bb 比過牌多約 0.96bb。A2 打同一筆，反而少約 0.32bb。這裡看到的是大盲各選項的 EV，剛才對 AQ 和 KQ 的跟棄是假設，用來拆解取捨。'
    ],chart:chart('80bb，A☘️ 上打 26.5bb 比過牌多賺幾 bb？',()=>faces(twoPair,h=>gain(ace,h,'R26.5','X',3)),
      '打 26.5bb 是底池的 1.25 倍。能向更多頂對收費，也能避免被反超，兩個效果要一起看。','raise','bb')},
    {title:'50bb 的 A2 看起來很乾脆，實際有幾組？',paragraphs:[
      '少了 30bb，兩家在轉牌各剩 40.15bb。72 幾乎每次都打 17.6bb。如果被跟，河牌還有 22.55bb 可以推進 56.4bb。80bb 打 26.5bb 被跟，河牌則有 43.65bb 可以推進 74.2bb。',
      'A❤️2🔷 在 50bb 約 99% 過牌，乍看比深碼時更乾脆。可是倒回翻牌，這組牌面對 2bb 只有 0.7% 加到 7.55bb。整整一組 A❤️2🔷 只帶了 0.007 組到轉牌。',
      '所以，桌上真的看到這條線，先注意那些經常加注的牌。輪到自己偶爾拿這組 A2 到這裡，再用它擋住頂對、也不太怕 KQ 反超的特性，理解為什麼能先過。'
    ],chart:chart('大盲翻牌面對 2bb，加到 7.55bb 的比例',()=>blindPrices.flatMap(id=>twoPair.map((h,i)=>
      [nodes[id].depth+'bb '+(i?'A❤️2🔷':'7☘️2☘️'),rate(id,h,'R7.55')])),
      '50bb 這組 A2 轉牌幾乎總是過牌，可是翻牌一百次也不到一次會先走到這條線。','raise')}
  ],
  transfer:'在 A☘️ 上拿大盲的 72，對方換成 KQ，為什麼河牌來 A 也輸？',
  resolution:'桌上兩張 A，對方有 A 和 K 兩對。你的 7 和 2 只剩下 7 能拿來搭配 A。兩張 K、三張 Q、三張 A 就是對方能贏的八張。',
  rule:'同樣是兩對，先扣掉自己擋住的頂對，再測一次河牌公對會讓誰的底對失去作用。最後回頭確認這手在翻牌有多常加注。'
});

const pockets=['3h3d','4h4d','5h5d','6h6d'];
const endpoints=[pockets[0],pockets[3]];
const pair=dealLesson(checkedAce,pockets[0],[checkedNine,smallNine,smallAce,...coPrices],{
  id:'king-raised-pair',title:'大盲過牌，33 怎麼會比 66 更常贏？',
  tags:['Chip EV','50bb','80bb','SRP','CO','BB','口袋對','阻擋效應'],
  turnAgainst:checkedNine,
  intro:'8 人桌 80bb，CO 開到 2.3bb，只有大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，CO 打 2bb，大盲加到 7.55bb，CO 跟。轉牌 A☘️，底池 21.2bb，大盲過牌。',
  question:'拿 3❤️3🔷 和 6❤️6🔷，哪一手比較適合過牌？如果答案是 66，理由真的是它攤牌比較常贏嗎？',
  feedback:'這裡有個很容易猜反的地方。面對同一個過牌，33 對大盲整體的攤牌權益比 66 高，卻又更常下注。把大盲可能拿的牌一手一手攤開來，才看得出兩個數字可以同時成立。',
  sections:[
    {title:'先看轉牌還沒發 A 的情況',paragraphs:[
      '翻牌面對過牌加注，80bb 這組 33 約 98% 跟，66 約 99% 跟。轉牌如果是 9☘️，大盲過牌，33 有八成過牌，44 到 66 更是幾乎都過。',
      '轉牌只換一張 A☘️，33 的過牌剩不到一成，66 卻還是幾乎每次都過。沿著 33、44、55、66 看下去，會發現變化最大的地方剛好在 44 和 55 中間。',
      '直覺會把它解釋成 66 有攤牌價值，33 很難贏才要打。先固定對手有哪兩張牌，看看這個想法在哪裡成立，再看看把整個範圍放回來會發生什麼事。'
    ],chart:chart('80bb，A☘️ 上 CO 過牌的比例',()=>faces(pockets,h=>rate(checkedAce,h,'X')),
      '四組都選紅心和方塊。差一個點數，從 44 到 55，過牌多了將近 50%。','call')},
    {title:'固定對手的牌，66 確實比較好',paragraphs:[
      '假設大盲拿 8♠️6♠️。33 最怕河牌來 8 或 6，兩種各三張，剩 38 張會贏。換成 66，河牌出 6 自己就有三條，對方只能靠三張 8，變成 41 張會贏。',
      '換成對方拿 A♠️3♠️。33 已經落後，自己兩張 3，對方又拿走一張，河牌只剩一張 3 能救。拿 66 就還有兩張 6 能反超。再換成 9♠️6♠️，兩手贏的張數一樣是 38 和 41。',
      '現在看整個大盲過牌範圍。33 的攤牌權益約 40.4%，66 卻只剩 37.9%。剛剛逐手比較明明都是 66 較好，怎麼加起來反而輸了？'
    ],chart:chart('80bb，A☘️ 上 CO 對大盲過牌範圍的攤牌權益',()=>faces(pockets,h=>pct(equity(checkedAce,h))),
      '每一列都扣掉 CO 手上的兩張牌。下面先試三手不會撞牌的組合，再看換底牌以後從對面消失的牌。'),
    riverStudy:{board:nodes[ace].board,seats:['CO','BB'],hands:[endpoints,['8s6s','As3s','9s6s']],initial:'6c'}},
    {title:'把自己的 6 還給大盲',paragraphs:[
      'CO 拿 6❤️6🔷，大盲就不會有 8❤️6❤️ 或 9🔷6🔷。這些牌翻牌還有後門，到了 A☘️ 既沒中對，河牌也來不及湊出順子。對 CO 來說，原本很希望它們出現在過牌範圍裡。',
      '只算 86s、96s、65s，大盲過牌之後，自己拿 33 還有約 0.634 組，拿 66 剩 0.226 組。數字看起來很小，整個過牌範圍也才六組左右。這一段占比從約一成縮到不到 4%。',
      '再看 A3 和 K3。手上拿 33，把對手能贏自己的這批牌從約 0.236 組壓到 0.093 組。兩個方向加起來，就能理解固定對手時比較小的一對，怎麼可能對整體反而有更多權益。'
    ],chart:chart('A☘️，過牌的大盲剩幾組 86s、96s、65s？',()=>faces(endpoints,h=>
      round(mass(range(checkedAce,h).filter(r=>['86s','96s','65s'].includes(r.key))),3)),
      '每一組的權重已包含翻牌加到 7.55bb 和轉牌過牌的機會。這三類只是其中一段，其他手牌也會受阻擋影響。',null,' 組')},
    {title:'攤牌權益比較高，為什麼還要下注？',paragraphs:[
      '大盲拿 86，CO 拿 33，讓他免費看有六張河牌會輸。換成 66，只剩三張。假如下注能讓 86 棄掉，33 靠這一次棄牌保住的權益就比較多，何況它還留下更多這類組合。',
      '另一邊，33 擋到 A3 和 K3，能跟大注的候選牌也少了一些。這只是拆解下注誘因的方式，大盲面對 17.6bb 真正跟哪幾手，還要另外看回應。',
      '回到原解，打 17.6bb 比過牌，33、44 多約 0.06bb，55 少約 0.04bb，66 則少約 0.32bb。中間兩手分界的頻率很醒目，EV 差其實很小。'
    ],chart:chart('80bb，A☘️ 上打 17.6bb 比過牌多賺幾 bb？',()=>faces(pockets,h=>gain(checkedAce,h,'R17.6','X',3)),
      '接近零的差距可能受求解精度影響。這四手裡，66 過牌的優勢比較明顯。','raise','bb')},
    {title:'換成 50bb，這個例外還在嗎？',paragraphs:[
      '50bb，大盲過牌以後，33 對整體約 36.2%，66 約 34.1%。高低順序還是相同。33 約 10% 過牌，66 仍有 99% 過牌。',
      '變化比較大的是尺寸。33 在 50bb 常打 11.65bb，換成 80bb，有約 69% 打 17.6bb。兩桌底池相同，打 11.65bb 被跟，50bb 還有 28.5bb，80bb 卻還有 58.5bb。',
      '如果實戰對手拿 86、96 幾乎從不過牌加注，就先把這些沒中的牌從他的範圍拿掉。剛才 33 留下比較多弱牌的理由也會減弱，權益高低也需要重新估。'
    ],chart:chart('A☘️，拿 3❤️3🔷 各打多少？',()=>[smallAce,checkedAce].flatMap(id=>['11.65','17.6'].map(size=>
      [nodes[id].depth+'bb 打 '+size,rate(id,pockets[0],'R'+size)])),
      '兩桌的 33 都很少過牌。剩餘碼量增加，常用的尺寸往上移。','raise')}
  ],
  transfer:'把轉牌換回 9☘️。剛才拿來解釋 33 的 86s 和 96s，現在各變成什麼？',
  resolution:'86 有 5 和 T 兩頭可以成順，96 已經中一對 9。就算對手翻牌用同樣範圍加注，這兩手在 9☘️ 上也不再是原來那批沒中的散牌。',
  rule:'比較兩手時先讓對手拿同一組牌算 outs，再把被自己擋掉的組合算回去。前者回答單挑誰強，後者才決定對整個範圍能分到多少。'
});

const king='KcJc';
const price=dealLesson(smallNine,king,[smallAce,checkedNine,checkedAce,...coPrices,...sevenPrices],{
  id:'king-raised-price',title:'大盲一樣棄掉一半，KJ 被跟後怎麼從 78% 掉到 43%？',
  tags:['Chip EV','50bb','80bb','SRP','CO','BB','小注','KJs'],
  turnAgainst:smallAce,replyStudy:{id:sevenPrices[0],combo:king},
  holding:'KcJc',
  intro:'8 人桌 50bb，CO 拿 K☘️J☘️ 開到 2.3bb，只有大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，CO 打 2bb，被加到 7.55bb，CO 跟。轉牌 9☘️，底池 21.2bb，大盲過牌。',
  question:'假設打 7bb 能讓大盲棄掉一半的牌。轉牌換成 A☘️，他也棄掉一半，對這手 KJ 的意義會一樣嗎？',
  feedback:'先固定同一個尺寸，比較棄牌、跟注和加注各占多少。然後進到跟注那一欄，找出原本的中對和新出現的頂對。兩次下注的差異就藏在這裡。',
  sections:[
    {title:'先交代這 7bb 在整個策略裡的位置',paragraphs:[
      '翻牌面對大盲加注，這組 KJ 約有 87% 會跟注。轉牌 9☘️ 仍然有頂對，輪到 CO，可以免費看河牌，也可以下注，向較弱的 K、9 或一對 7 收費。',
      '這裡挑 7bb，因為兩張轉牌都有大盲面對這個尺寸的實際回應。先看它有多常用。9☘️，CO 拿 K☘️J☘️ 只有約 6% 打這筆，直接過牌約 35%。換成 A☘️，打 7bb 只剩 2.6%，過牌升到 73%。',
      '如果看整個 CO，A☘️ 上更只有約 0.5% 打 7bb。所以下面做的是固定一個低頻尺寸比較兩張牌，實戰要不要用它，最後還得和過牌及其他尺寸比較。'
    ],chart:chart('50bb，大盲過牌後 CO 打 7bb 的比例',()=>[smallNine,smallAce].flatMap((id,i)=>[
      [(i?'A☘️':'9☘️')+' 全範圍',frequency(id,a=>a.code==='R7')],[(i?'A☘️':'9☘️')+' K☘️J☘️',rate(id,king,'R7')]
    ]),'兩張轉牌都很少用這個尺寸。在 A☘️ 上，KJ 自己的使用率還比全範圍高。','raise')},
    {title:'先把對手的牌分成三堆',paragraphs:[
      '已知 CO 拿 K☘️J☘️，先把大盲不可能拿到的組合扣掉。9☘️ 上，面對 7bb，大盲棄約 50%、跟約 39%、加注約 11%。換成 A☘️，棄約 50%、跟約 46%、加注約 4%。',
      '直接收下底池的機會幾乎沒變，變的是加注少了，跟注多了。對手願意跟注 7bb 的時候，KJ 平均還能分回多少底池？',
      '對手跟注後假設直接攤牌，9☘️ 上 KJ 有約 78% 權益，A☘️ 卻只剩 43%。轉牌改變了你手上這一對的強度，也同時改變對方願意繼續的牌。'
    ],chart:chart('50bb，K☘️J☘️ 打 7bb 被跟後的攤牌權益',()=>byDepth(sevenPrices,id=>pct(replyEquity(id,king).call.equity)),
      '這裡只保留實際跟注的組合。加注另算，河牌也先不考慮再下注。')},
    {title:'把跟注的名單一手一手換過去',paragraphs:[
      '大盲拿 9🔷8🔷。轉牌 9☘️ 中一對，約有 74% 會跟注。你拿 KJ，河牌怕兩張 9 和三張 8，其他 39 張都贏。改發 A☘️，這手 98 連一對也沒有，跟注剩約 0.1%。',
      '再看 A❤️3🔷。9☘️ 面對這筆下注幾乎都棄，換成 A☘️，手上已經有頂對，約有 89% 會跟注。這次輪到 KJ 只能追兩張 K 和三張 J。原本能領先的跟注走了，又補進一批能贏你的牌。',
      '還有 K🔷7❤️ 這種兩張轉牌都願意跟的牌。試著在下面發 9♠️。桌上兩張 9 讓 KJ 用 K 和 9 兩對、J 踢腳反超 K7。這就是除了三張 J，還能再多算三張 9 的原因。',
      '固定大盲拿 9🔷8🔷 跟注，CO 的 K☘️J☘️ 在 44 張河牌裡能贏 39 張，只怕三張 8 和兩張 9。換成 A♠️2♠️ 卻只剩三張 A、兩張 2 能贏。大盲願意多跟一些 9x，KJ 就有機會多拿價值，拿 A2 詐唬卻更難成功。'
    ],chart:chart('大盲面對 7bb，這三手各有多常跟？',()=>byCard(['9d8d','Ah3d','Kd7h'],sevenPrices,(id,h)=>rate(id,h,'C')),
      '每一列只看該組牌本身。兩手的跟注比例互換，並不代表它們到達轉牌的組合數相同。','call'),
    riverStudy:{board:nodes[smallNine].board,seats:['CO','BB'],hands:[[king,'As2s'],['9d8d','Kd7h','Ah3d']],initial:'9s'}},
    {title:'那些很少出現的加注牌，要不要算進來？',paragraphs:[
      '翻牌先加到 7.55bb，轉牌再過牌，連續兩次都可能只用某手的一小部分。假設一手有 5% 走第一步，當中又只有 5% 走第二步，算下來一整組只剩 0.0025 組。',
      '如果為了讓逐手圖表容易讀，只看至少 0.005 組的手牌，兩張轉牌各只能保留約 76% 的權重。單獨看每一手很少，合在一起卻占到大盲這批牌的四分之一左右。',
      '把這些牌補回來，A☘️ 上 KJ 對大盲全部過牌的權益從約 67.8% 回到 69.8%。接著才依照各手面對 7bb 的棄、跟、加注比例重新分組，算出前面的 43%。'
    ],chart:chart('大盲剛過牌，KJ 對所有過牌的攤牌權益',()=>sevenPrices.flatMap((id,i)=>{
      const r=replyEquity(id,king),label=i?'A☘️':'9☘️';
      return [[label+' 只看常見組合',pct(r.keptEquity)],[label+' 全部算入',pct(r.total.equity)]];
    }),'常見組合在這裡指權重至少 0.005 組。這張圖還沒篩跟注，前面的跟注權益已包含全部低頻組合。')},
    {title:'如果河牌都不再下注，這筆錢怎麼算？',paragraphs:[
      '先做一個假設。大盲的回應維持原樣，遇到加注，CO 每次都棄。只要能看到河牌，兩家都直接攤牌。這時 CO 過牌，能分到的錢就是 21.2bb 乘上剛才的整體權益。',
      '改成打 7bb。大盲棄，你贏 21.2bb。大盲加注，你損失 7bb。大盲跟，底池 35.2bb 乘上被跟後的權益，再扣掉自己投入的 7bb。三種結果各乘上發生的機會，加起來就能和過牌比。',
      '9☘️ 上，打比過多約 0.22bb。A☘️ 上，打卻少約 0.81bb。對方棄掉的那一半，自己原本就有約 98% 權益，能多保住的底池很少。被跟的那一批，卻換成更多頂對。'
    ],chart:chart('50bb，假設河牌直接攤牌，兩種打法各能拿回幾 bb？',()=>sevenPrices.flatMap((id,i)=>{
      const {fold,call,raise,total}=replyEquity(id,king),label=i?'A☘️':'9☘️';
      const pot=nodes[nodes[id].parent].pot,bet=nodes[id].pot-pot;
      const paid=(pot+2*bet)*call.equity-bet;
      return [[label+' 過牌',round(pot*total.equity)],[label+' 打 7bb',round(pot*fold.share+paid*call.share-bet*raise.share)]];
    }),'只在這張圖假設遇到加注必棄，河牌不再下注。計算採用原始回應比例。',null,'bb',2)},
    {title:'回到原解，A☘️ 上真的會少賺這麼多嗎？',paragraphs:[
      '只要把大盲加注後 CO 的選擇、河牌還能再下注放回來，剛才的差距就縮小了。50bb 拿 KJ 打 7bb，在兩張牌上都只比過牌少不到 0.1bb。',
      '單看 A☘️，原解過牌的 EV 約 14.25bb，低於免費攤牌的 14.79bb。打 7bb 的 EV 約 14.21bb，卻比剛才假設的 13.98bb 高。兩個選項一起變動，光看被跟的 43% 很難猜到結果。',
      '加深到 80bb，A☘️ 上 KJ 有約 97% 過牌，打 17.6bb 比過牌少約 0.21bb。這一桌沒有同樣 7bb 的逐手回應，不能把剛才 50bb 的 43% 搬過來。'
    ],chart:chart('轉牌 A☘️，K☘️J☘️ 下注比過牌多賺幾 bb？',()=>[smallAce,checkedAce].flatMap(id=>['7','17.6'].map(size=>
      [nodes[id].depth+'bb 打 '+size,gain(id,king,'R'+size,'X',3)])),
      '兩種碼量各自和自己的過牌比較。很小的差距可能包含收斂誤差，仍要留意深碼打大所付的成本。','raise','bb')}
  ],
  transfer:'在 9☘️ 上，大盲拿 9🔷8🔷。手上從 K☘️J☘️ 換成 A♠️2♠️，對方的同一次跟注現在對誰有利？',
  resolution:'KJ 有 39 張河牌贏。換成底對 A2，只剩三張 A、兩張 2 能反超。同一個對手願意跟得寬，有時能讓較弱的牌跟注，幫你拿到價值，有時反而讓詐唬更難成功。',
  rule:'看到兩個情境的棄牌率很接近，先拆開跟注和加注。再問對手跟進來的哪一批牌，會從落後自己變成領先自己。'
});

export const kingRaised=[deuce,pair,price];
