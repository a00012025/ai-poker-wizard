import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {hijack as hj,cutoff as co} from '../preflop/sb25-branches.js';
import {boardText} from '../../notation.js';
import {showdown} from './deep-family.js';
import {count,equity,firstBets,range,round,shares,sizes,topPair,versus as flopEquity} from './short-report-study.js';
import {lesson,three} from './sb25-study.js';

const pair=['88','99'],lines=[hj,co];
const compare=read=>lines.flatMap(line=>pair.map(h=>[line.opener+' '+h,read(line,h)]));
const low=three('HJ','small'),late=three('CO','small');
const boards=['9h6d2c','8h6d2c'];
const eachLow=read=>[low,late].flatMap(m=>boards.map(b=>[m.opener+' '+b.replace(/[shdc]/g,''),read(m,b)]));

// Remove these holdings from both sides of the response to a shove.
// A9o folds against HJ but also calls against CO.
function withoutAces(line,h){
  const weight=code=>versus(line.four,h,code).kept
    .filter(k=>k.name!=='A8o'&&k.name!=='A9o').reduce((total,k)=>total+k.w,0);
  const fold=weight('F');
  return percent(fold/(fold+weight('C')));
}

export const eights=()=>lesson('eights',low,'88',{
  title:'HJ 面對小盲 3bet，為什麼 88 全部直接推，99 卻全部跟注？',
  tags:['口袋對','阻擋','4bet','小牌面'],
  replayFrom:hj.raise,also:[late],extra:[hj.four,co.four],
  focusByNode:{[hj.sb]:'A9o',[co.sb]:'A8o',[hj.four]:'A9o',[co.four]:'A9o'},
  holding:'8s8d',
  intro:'25bb，HJ 開到 2.1bb，小盲加到 6.6bb，大盲蓋牌。底池有 10.7bb，跟注還要 4.5bb。現在手上拿 8♠️8🔷，推。換成 9♠️9🔷，跟。',
  question:'小盲願意跟注全下的牌，99 打起來比較吃虧嗎？',
  feedback:'被跟注時，99 的攤牌權益還是比較高。有一批牌卻是 88 更想讓對手棄牌的。從小盲拿不同花 A9 加到 6.6bb 開始看。',
  sections:[
    {title:'先確認這兩手相差多少',paragraphs:[
      '小盲加到 6.6bb 的牌裡面有 AA、KK，還有 A9o、A8o。夾在中間的 AKo、AQo、TT、99 翻前一律全下。把強牌跟一些比較弱的牌放在一起加注，留下較少中間的牌，這一段就有極化的特徵。',
      '如果 HJ 推回去，強的那一端願意跟注，弱的那一端有些會棄牌。現在把開池方換成 CO，價格仍然是 6.6bb，看看同樣兩手牌會不會照原本的順序打。'
    ],chart:chart('大盲棄牌後，開池方拿 88、99 推到 25bb 的比例',()=>
      compare((line,h)=>rate(line.raise,'RAI',h)),
      '換到 CO，用 99 推的比例反而高過 88。先把頻率放在旁邊，分開算推跟只跟 6.6bb 相差多少。','jam')},
    {title:'HJ 拿 99 推也很好，平跟賺得更多',paragraphs:[
      '相對於當下棄牌，HJ 的 88 全下多賺 1.002bb，99 全下多賺 1.196bb。換成 99，推本身還多賺了約 0.19bb。',
      '再算平跟。88 跟到 6.6bb 只多賺 0.955bb，99 平跟卻多賺 1.405bb，差了 0.45bb。兩手牌都有進步，進步得比較多的是平跟。'
    ],chart:chart('開池方推到 25bb，比只跟到 6.6bb 多賺多少？',()=>
      compare((line,h)=>gap(line.raise,h,'RAI','C')),
      'CO 的兩手都差不到 0.01bb，可能受收斂誤差影響。比較值得往下拆的是 HJ 的 99，它平跟比推多賺約 0.21bb。','jam','bb')},
    {title:'拿 99，少打掉了哪幾組牌？',paragraphs:[
      '固定 HJ 開池。小盲拿 A9o 有 37.4% 加到 6.6bb，十二組裡平均有 4.488 組。遇到 HJ 推回來，這批 A9o 全部棄牌。',
      'HJ 拿 88，對手的 A9o 一組都沒被擋住。換成 99，每張 9 都可以配三張不同花的 A，拿走兩張就少了六種配法。原本能讓對手棄牌的 A9o，剩下 2.244 組。',
      '換成 88，確實也會擋掉一半的 A8o。只不過小盲拿去加到 6.6bb 的 A8o 本來就少得多。'
    ],chart:chart('HJ 全下，小盲手上最後會棄牌的不同花 A',()=>
      pair.flatMap(h=>['A9o','A8o'].map(name=>[h+' 擋過後的 '+name,
        round(versus(hj.four,h,'F').kept.find(k=>k.name===name).w,3)])),
      '同樣擋掉一半，擋到不同手牌，最後少掉的組合數可以差很多。','fold',' 組')},
    {title:'換到 CO，小盲願意拿 A9o 跟注全下了',paragraphs:[
      'CO 開池，小盲只有 18% 會把 A9o 加到 6.6bb。更關鍵的是，這一小批 A9o 遇到 CO 反推，約 68% 願意跟。跟注和棄牌的 EV 只差 0.003bb，可能受收斂誤差影響。',
      'A8o 走另一個方向。小盲拿去加到 6.6bb 的比例從約 14% 升到 27% 左右，碰到推還是會棄牌。CO 如果拿了 88，這時候擋到的棄牌就比 99 多。',
      '把 A9o 發給 CO。面對小盲的 6.6bb，CO 拿 A9o 全跟，推得多放 22.9bb，比棄牌少約 0.12bb。小盲自己先加到 6.6bb 再遇到 CO 全下，卻只差 18.4bb 就能跟。兩家都能拿 A9o 跟注，跟的卻是完全不同的價格和範圍。'
    ],chart:chart('先扣掉開池方的口袋對，試算小盲面對推的棄牌率',()=>
      compare((line,h)=>percent(versus(line.four,h,'F').share)),
      '按小盲已經加到 6.6bb 的組合加權，未推算其他位置的棄牌。坐 HJ，拿 88 比拿 99 更容易把小盲打掉。坐 CO，反過來是 99 比較容易收走底池。','fold')},
    {title:'就算被跟，99 還有機會碰到更小的對子',paragraphs:[
      '面對 HJ，小盲的 88 有 14.6% 加到 6.6bb，再遇到全下，每一組都跟注。HJ 如果拿 99，就能碰到 0.876 組 88，打這手牌約有 82% 權益。自己拿 88，只剩一種花色配法，雙方平均各分一半底池。',
      '再看看願意棄牌的 A9o。假設不加注，雙方都不再下注，一路發完五張公共牌，88 對 A9o 大約能分回 57%，99 卻有約 70%。同樣把 A9o 打掉，88 讓對手放棄的翻盤機會更多。'
    ],chart:chart('小盲真的跟了，88 和 99 對跟注全下的範圍的估計權益',()=>
      compare((line,h)=>percent(versus(line.four,h,'C').eq)),
      '這是被跟住以後的情況。99 贏得比較多，也更有本錢留下 A9o 一起看翻牌。兩個好處要分開算。')},
    {title:'先把 A8o、A9o 從兩個位置都拿掉',paragraphs:[
      '如果真的是這兩手牌造成的，先把小盲用來加到 6.6bb 的 A8o 和 A9o 都抽掉，88 和 99 造成的棄牌率差距應該會縮小。',
      '要把會跟注全下的那部分 A9o 一起拿掉，再用剩下的組合當分母。這樣也會改變小盲的整體牌力，所以只看同一個位置下，88 和 99 之間差多少。'
    ],chart:chart('小盲少了 A8o、A9o，面對全下還有多常棄牌？',()=>
      compare(withoutAces),
      '兩個位置原本都有明顯差距，現在都縮到 0.5% 以內。這個試算找得到棄牌率變化的來源，沒有替雙方重算最好的打法。','fold')},
    {title:'小盲拿 KK，在 962 和 862 各怕哪一手？',paragraphs:[
      '回到小盲。這次你拿 K♠️K❤️，加到 6.6bb，大盲棄牌，開池方跟。底池 15.2bb，兩人各剩 18.4bb。先手動挑兩張翻牌，9❤️6🔷2☘️ 和 8❤️6🔷2☘️。',
      '固定 HJ。兩次都有 0.93 組 66 能擊中暗三條，22 沒有開。962 上還要加三組 99，862 卻沒有 88。換成 CO，88 有 93.5% 會跟，99 只剩 56.5%，反而在 862 有更多暗三條。'
    ],chart:chart('跟進來的開池方，翻到多少組暗三條？',()=>
      eachLow((m,b)=>count(range(m,m.opener,b),r=>r.category===3)),
      '拿 KK 對 HJ 跟進來的牌跑完轉河，從 962 換成 862，權益約從 78.4% 升到 81.5%。對 CO 兩次都在 79.5% 附近。暗三條的組數會影響結果，其他牌也要算進去。',null,' 組')},
    {title:'把最大的牌換成 7，暗三條少了，兩對卻補進來',paragraphs:[
      '再看小盲對 HJ 的小牌面報表。挑 7❤️6❤️2🔷 和 9❤️6❤️2🔷，兩次都能聽紅心。762 這裡，HJ 平跟進來的 77 只剩 0.2 組左右，還有三組同花 76 能湊兩對，其中 97% 會跟到 6.6bb，約有 2.91 組。',
      '這樣一來，把兩對跟暗三條一起算，兩張翻牌 HJ 都占 3.5% 左右。小盲自己兩次都只有約 0.3%。比較有趣的變化發生在頂對。'
    ],chart:chart('各自的翻前範圍，現在有多少頂對？',()=>
      shares(low,topPair),
      '還記得小盲那 4.488 組 A9o 嗎？翻牌發一張 9，扣掉四分之一，還有 3.366 組。在 962，小盲全部的牌也才約 27 組，單靠 A9o 就占了八分之一。')},
    {title:'拿 KK 沒變好，為什麼小盲反而更常打大？',paragraphs:[
      '小盲拿 K♠️K❤️，從 762 換到 962，對 HJ 平跟範圍的權益從約 79% 降到 78%。現在換成剛才那手翻前會被 88 打掉的 A♠️9🔷。從兩張高牌變成頂對，權益從約 41% 升到 64%。',
      'HJ 有 76s、66，也能跟進來一整批 KQ、KJ。面對這些還有機會反超的高牌，小盲剛多出來的頂對有理由現在就收費。拿 KK，跟 KQ 打的顧慮就少很多。'
    ],chart:chart('小盲在 762 和 962 的下注分布',()=>
      sizes(low,'762','962'),
      '這類小牌面，小盲平均約 99% 下注。962 比 762 多了約 10% 打超過 40% 底池。整體策略的變化跟 KK 自己的權益可以走不同方向。要判斷這些較大注實際分給哪一手，還得看各手的下注頻率。','raise')},
  ],
  transfer:'剛才小盲拿 A9o 會跟注 CO 的全下。換成 CO 自己拿 A9o，面對 6.6bb，會想直接推嗎？',
  resolution:'CO 的 A9o 全跟到 6.6bb。推要再放 22.9bb，反而比現在就蓋牌少賺 0.123bb。小盲加到 6.6bb 再遇到推，只剩 18.4bb 要跟。兩個位置拿到同一手牌，對手和價格都變了。',
  rule:'想知道口袋對適不適合反推，先找對手加注後會放棄的牌，再數自己擋幾組。最後要比較的是全下和平跟的 EV。'
});

const paired=three('HJ','pairHigh');
const highPairs=['AhAd9c','KhKd9c','QhQd9c'];
const nines='9h9d';
const byPair=read=>highPairs.map(b=>[b.replace(/[shdc]/g,''),read(b)]);

export const boats=()=>lesson('boats',paired,'99',{
  title:'99 翻到葫蘆，AA9 跟 KK9 上各想碰到誰？',
  tags:['公對','葫蘆','四條','踢腳','阻擋效應'],
  replayFrom:hj.raise,also:[three('CO','pairHigh')],
  focusByNode:{[hj.sb]:'KK',[co.sb]:'A9o'},
  lead:{board:'AhAd9c',hero:'HJ'},holding:'9h9d',
  intro:'25bb，HJ 拿 9❤️9🔷 開到 2.1bb，小盲加到 6.6bb，大盲棄牌，HJ 跟。翻出 A❤️A🔷9☘️，手上是三張 9 帶兩張 A。把公對換成兩張 K，再換成兩張 Q，三次都是葫蘆。',
  question:'先把小盲的範圍縮到三條以上。公對是哪一種的時候，你最不希望底池變大？',
  feedback:'AA9 上會撞到 A9，KK9 上卻沒有 K9。看起來 KK9 應該安全一點，但拿 99 去跟這兩批三條以上的牌跑完轉河，權益從約 61% 掉到 42%。問題出在四條占了多少。',
  sections:[
    {title:'小盲拿 AA、KK、QQ 各怎麼進這個底池？',paragraphs:[
      '要在 AA9 拿到四條，小盲得先拿 AA 加到 6.6bb。小盲有一半左右的 AA 只跟到 2.1bb，這批牌已經不在這裡。KK 幾乎全加到 6.6bb，QQ 則有 93.6% 直接推。',
      '另一邊也要查。HJ 拿 AA、QQ 只跟到 6.6bb，KK 卻全部反推。KK9 是三張翻牌裡，唯一小盲能有四條、HJ 連一組都拿不到的牌面。'
    ],chart:chart('面對 HJ，小盲選擇 3bet 到 6.6bb 的比例',()=>
      ['AA','KK','QQ'].map(h=>[h,rate(hj.sb,'R6.6',h)]),
      '小盲三手都能加到 6.6bb，帶進來的數量卻差了十幾倍。','raise')},
    {title:'翻牌已經成對，四條最多只有一組',paragraphs:[
      'K❤️K🔷9☘️。桌上拿走兩張 K，剩 K♠️K☘️ 這一組。小盲翻前用 KK 加到 6.6bb 的比例是 97.6%，所以加權以後有 0.976 組四條。',
      '同樣的算法搬到另外兩張牌面。AA9 上，四條約剩半組。QQ9 上，只剩 0.064 組。'
    ],chart:chart('固定 HJ 拿 9❤️9🔷，小盲的四條有幾組？',()=>
      byPair(b=>count(range(paired,'SB',b,nines),r=>r.category===7)),
      '同樣是範圍圖裡的一格，扣掉公共牌之後，各自再乘上翻前加注的比例。',null,' 組')},
    {title:'四條多一點，還要看能贏的牌有多少',paragraphs:[
      'AA9 上，小盲拿 AKo、AQo 都在翻前推走了。不過 ATo、A8o、A7o 和一批同花 A 也能加到 6.6bb。現在有一張 A 就是三條，通常會輸給手上的 99。',
      '換到 KK9，小盲的 KQo、KQs 都沒走到這裡。能有的 AKs、KJs、KTs，很多也在翻前直接推了。加起其他少量的 K，只有約 1.16 組三條，跟四條的數量差不多。'
    ],chart:chart('小盲只有三條的組數，先拿掉葫蘆跟四條',()=>
      byPair(b=>count(range(paired,'SB',b,nines),r=>r.category===3)),
      'QQ9 的三條最少，可是四條也特別少。只看圖裡哪一列最短，還判斷不出 99 的處境。',null,' 組')},
    {title:'AA9 上，哪兩張 9 擋掉的 A9o 比較多？',paragraphs:[
      '小盲還有一種已經贏我們的牌。A9s 翻前只跟，A9o 卻有 37.4% 加到 6.6bb。現在 A❤️A🔷9☘️ 在桌上，手裡是 9❤️9🔷。剩 9♠️ 只能跟 A☘️ 湊成不同花，跟 A♠️ 在一起就不是 A9o 了。',
      '如果改拿 9♠️9❤️，剩下的 9🔷 可以配 A♠️，也可以配 A☘️。剛才只有一組的牌，現在有兩組。'
    ],chart:chart('固定 A❤️A🔷9☘️，小盲還有多少組 A9o 能做成更大的葫蘆？',()=>
      [nines,'9s9h','9s9d'].map(h=>[boardText(h),count(range(paired,'SB',highPairs[0],h),r=>r.hand==='A9o')]),
      '固定小盲只有三條以上。換掉手上一張 9，多留一組 A9o，99 的權益從約 61.5% 降到 56.5%。',null,' 組')},
    {title:'翻到葫蘆，遇到三條還會怎麼輸？',paragraphs:[
      '先讓小盲亮 A♠️8☘️。轉河只要來 A☘️，對手四條。有 44 種配法包含這張 A。剩下的牌裡，若發最後那張 9♠️，輪到你四條，所以把這兩張都先拿開。',
      '剩 43 張，裡面還有三張 8。轉河至少來一張 8，有 123 種，小盲湊出三張 A 帶兩張 8。假如兩張都不是 8，只要它們自己成對，小盲也有比較大的葫蘆。十種點數各六組，還要多算 60 種。'
    ],chart:chart('A❤️A🔷9☘️，HJ 拿 9❤️9🔷 對三組明牌的權益',()=>
      ['AsAc','Ac9s','As8c'].map(v=>[boardText(v),showdown(highPairs[0],nines,v)]),
      '對 A8，990 種轉河輸了 44 加 123 加 60，還有約 77% 權益。對 A9 就連最後一張 9 都沒了，對 AA 也沒有勝張。')},
    {title:'把三條、葫蘆和四條合在一起',paragraphs:[
      '回到 KK9。小盲沒有 K9，只有約 1.16 組三條和 0.98 組四條。拿 99 遇到三條能分回約 77%，遇到四條則完全沒有勝算。把 77% 乘上三條所占的比例，整體只剩約 42%。',
      'AA9 上另外有 0.374 組 A9o 能贏你，可是有超過三組三條可以收費。換到 QQ9，對手約九成三是三條，只剩少量四條。',
      '改成 CO 開池，再跟小盲的 3bet。A❤️A🔷9☘️ 上 CO 仍拿 9❤️9🔷，小盲能有的 A9o 還是只有 A☘️9♠️。可是小盲對 CO 只有約 18% 用 A9o 加到 6.6bb，這手葫蘆從對 HJ 的約 0.37 組降到 0.18 組。CO 拿 99 對小盲三條以上還有約 68% equity。'
    ],chart:chart('9❤️9🔷 對小盲翻到的三條以上',()=>
      byPair(b=>equity(paired,'SB',b,nines,r=>r.category>=3)),
      '三個結果都是從翻前加注的牌挑出來算。沒有假設小盲只用三條以上下注。')},
    {title:'把翻前所有加注的牌放回來，AA9 和 KK9 又換了順序',paragraphs:[
      '小盲的 A8o 在 AA9 是三條，還有不少機會反超 99。搬到 KK9，只有公對加一張 A。這一大批跨牌面改變牌力的 A，現在都要放回來算。',
      '面對整段加注範圍，99 在 KK9 反而比 AA9 多了將近 5%。剛才只挑三條以上，適合幫你想像跟很強的牌打光時會怎樣。拿來回答對手過牌、一個小注或直接推，還各缺了那個動作實際挑出的牌。'
    ],chart:chart('同一手 9❤️9🔷，改對小盲翻前全部 3bet 到 6.6bb 的牌',()=>
      byPair(b=>equity(paired,'SB',b,nines)),
      'AA9 從六成多升到八成多，KK9 從四成多升到將近九成。看勝率以前，先確認分母到底是哪一群牌。')},
    {title:'桌上的 9 消失，換成一張 6 或一張 A',paragraphs:[
      '最後從高疊牌面報表挑兩張牌，K❤️K🔷6❤️ 和 A❤️K❤️K🔷。兩次小盲都有 0.976 組四條，HJ 都沒有。小盲會不會兩次都很想下注？',
      '先坐回 HJ。手上拿 9❤️9🔷，兩次都是 K 和 9 兩對。小盲的 A9o 在 KK6 拿一對 K 輸給你，到了 AKK 卻變成 A 和 K 兩對，輪到你追。把 99 換成 QQ，連對手手上的 9 都不擋了。'
    ],chart:chart('HJ 的口袋對，對小盲整段 3bet 範圍的權益',()=>
      flopEquity(paired,'SB',[['99','9h9d'],['QQ','QhQs']]),
      '兩手都掉到三成多。小盲在 AKK 也多了 AA、AKs 能湊葫蘆，連四條一起算，約占 16%。HJ 只剩 AA 能湊葫蘆，三組除以約 97 組，只有 3% 左右。')},
    {title:'小盲都有四條，先下第一注的卻換人了',paragraphs:[
      'KK6 上，HJ 還有接近五組 KQo，加上 KJo、KJs、KTs 等等，三條就有將近十一組。小盲只有約一組三條。那葫蘆跟四條有多少？把 K6s、66、KK 全算進去，也只有 1.16 組。',
      '換到 AKK，HJ 那五組 KQo 都還在。不過小盲拿 A8o、A9o 就能壓過 HJ 的 99 到 QQ，後面又有 AA、AKs 和 KK。在 KK6 拿 QQ 跟注，還有機會贏小盲那些只有一張 A 的牌。到了 AKK，要找到小盲願意拿去詐唬的牌，得往更弱的地方找了。'
    ],chart:chart('每一百次翻到這張牌，誰先下注？',()=>
      firstBets(paired),
      'KK6 小盲有 88 次過牌，HJ 遇到過牌有約 95% 下注，所以整體有約 84 次由 HJ 先打。AKK 小盲已經打了 98 次，留給 HJ 的機會很少。四條這一格從頭到尾都沒變。','raise',' 次')},
  ],
  transfer:'同樣是 A❤️A🔷9☘️，換成 CO 開池、跟小盲的 3bet，手上還是 9❤️9🔷。小盲的 A9o 還有幾組？',
  resolution:'A☘️9♠️ 這一組依然可以發出來，但小盲面對 CO 只用 18% 的 A9o 加到 6.6bb。所以剩 0.18 組，對 HJ 時還有 0.374 組。這次 99 對小盲三條以上約有 68% 權益。',
  rule:'翻到葫蘆時，先找對手能留下來的三條，再數打贏你的葫蘆和四條。最強的牌多一點，願意跟注的牌也可能多出好幾倍。'
});
