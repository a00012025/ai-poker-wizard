import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {combos,ev,versus} from '../final/seat-evidence.js';

const open='t11618-BTN',big='bub-11618-BTN-BB-R2';
const small='br-t11618-BTN-R2-F-R4p5',close=small+'-R12';
const push='br-t11618-BTN-R2-F-R12';
const tags=['ICM','泡沫前','15.2%','BTN','BB','非對稱碼量','12bb','3bet'];
const pressurePreset={id:'t11618',hero:5,villain:7,pressureMetric:'rp'};
const rows=(hands,read)=>hands.map(h=>[h,read(h)]);
const versusSmall=['A9o','KQo'];
const hero=['AA','KK','AKo'];
const facingJam=['KQo','A8o','A9o','A8s'];

const fourBet={
  id:'bubble-button-four-bet',title:'大盲加到 4.5bb，為什麼 A9o 會推，KQo 卻跟注？',
  tags:[...tags,'A9o','KQo','4bet jam','阻擋效應'],pressurePreset,
  focus:'A9o',holding:'As9d',nodeIds:[small,open,big,close],
  focusByNode:{[big]:'Q5o',[close]:'AJo'},
  intro:'千人賽剩 152 人。CO 只剩 4bb，這手他已經棄牌。你在 BTN 有 12bb，拿 A♠️9🔷 開到 2bb。小盲棄牌，16bb 的大盲加到 4.5bb。底池有 8bb。',
  question:'你可以再跟 2.5bb，也能直接推 12bb。假如把你的牌換成 K♠️Q🔷，哪一手比較適合推？',
  feedback:'只看被跟注以後的勝率，很容易選 KQo。但拿 KQo 跟注，能把哪些牌留在底池裡？對照 A9o，還會發現這兩手其實都很少走到這一步。',
  transfer:'大盲如果拿 Q5o、K3o 都平跟或棄牌，只有很強的牌才加到 4.5bb，拿著 A9o 還會想推嗎？',
  resolution:'先看看大盲拿哪些牌 3bet，面對全下又會棄牌。少了 Q5o 和 K3o，又沒有其他牌補進來，就算 A9o 仍然擋到 AA 和 AK，你也更難讓他棄牌。這時候值得先調低 A9o 這類牌的全下頻率。',
  rule:'選 4bet jam 的牌，先看對方會拿什麼跟，再回頭看平跟能保留多少 EV。尤其碰到大盲把很弱的 Kx 和 Qx 拿來 3bet 的時候，KQo 不一定要急著把這些牌打掉。',
  sections:[
    {title:'先確認自己有多少 A9o 開到 2bb',paragraphs:[
      '假設拿到 A9o 一百次。這桌大概有四十次加到 11.9bb，五十四次直接全下。真正留給大盲加到 4.5bb 的，只有開到 2bb 的那六次。',
      'KQo 也差不多，一百次裡只有八次左右會開到 2bb。兩手都是不同花，各有十二組。乘上開到 2bb 的頻率，A9o 剩約 0.70 組，KQo 約 0.93 組。這還沒考慮小盲會不會先進池。',
      '前面都棄牌時，BTN 拿 A9o 或 KQo 直接推 12bb 也很合理。接下來我們只討論你已經開到 2bb 的情況。'
    ],chart:chart('BTN 拿到這手牌，有多常開到 2bb？',()=>rows(versusSmall,h=>rate(open,'R2',h)),
      '分母是各自全部十二組。兩手剩下的部分都用在 11.9bb 或全下。','raise')},
    {title:'再補 2.5bb 就能看翻牌，還要推回去嗎？',paragraphs:[
      '大盲加到 4.5bb。你如果跟注，底池會變成 10.5bb，後面還有 7.5bb。你有位置，翻牌後大盲得先行動。',
      '這時候 KQo 每次都跟，A9o 卻有七成會推。兩手都很少棄牌。要解釋這個差別，先看大盲看到你全下後，哪些牌會留下來。',
      '大盲再補 7.5bb 就能爭 25.5bb，輸了還有 4bb。他拿 AJo、AQo 會跟，拿 K3o、Q5o 卻都棄牌。這四手在他最初加到 4.5bb 的範圍裡都有。'
    ],chart:chart('已經開到 2bb，再遇到大盲 3bet 到 4.5bb',()=>versusSmall.flatMap(h=>
      [['F','棄牌'],['C','跟注'],['R12','推 12bb']].map(([a,label])=>[h+' · '+label,rate(small,a,h)])),
      '每手牌的三列合計 100%。這張圖只看已經輪回 BTN 的情況。',['fold','call','jam','fold','call','jam'])},
    {title:'拿 A9o 推，被跟注以後只剩大約四分之一的勝率',paragraphs:[
      '先不管大盲會不會跟你打光。對他加到 4.5bb 的整段範圍，A9o 和 KQo 的勝率都超過五成。可是你推回去以後，大盲可以再挑一次牌。',
      '碰到 AJo，你拿 A9o，兩家都中 A 通常還是你輸。換成 KQo，至少還有 K 和 Q 兩個不同的點數能讓你反超。把大盲願意跟注的範圍全部算進來，KQo 也確實比 A9o 多四個百分點左右的勝率。',
      '光看這一項，A9o 反而更不適合全下。那它的 EV 從哪裡來？'
    ],chart:chart('同一手牌，換成只對願意跟注全下的牌',()=>[
      ...versusSmall.map(h=>[h+' · 對 3bet',versus(big,h,'R4.5','eq')]),
      ...versusSmall.map(h=>[h+' · 被跟注',versus(close,h,'C','eq')])],
      '先扣你的底牌，按對手各組牌採用該行動的頻率估計攤牌勝率。沒有把前面幾家可能棄掉的牌算進來。')},
    {title:'你擋到的牌，大盲原本會跟還是會棄？',paragraphs:[
      '你拿 A♠️9🔷，大盲的 AA 從六組剩三組。AKo、AQo 各少了三組，AJo 也少了將近三組會跟注的牌。這些都是拿 A9o 推的好處。',
      'KQo 也擋到不少好牌。問題是那張 Q 同時擋掉 Q5o 和 Q2o，那張 K 也擋掉 K3o 和 K4o。這些牌原本會加到 4.5bb，然後在你全下時棄牌。',
      '把兩段都算進去，你拿 A9o 推，大盲約有 63% 會棄牌。換成 KQo 推，大約 60%。A9o 被跟的勝率比較差，卻比較有機會直接拿下那 8bb。'
    ],chart:chart('扣掉自己的牌，大盲還有多少組會跟或棄牌？',()=>[
      ...versusSmall.map(h=>[h+' · 對手跟',versus(close,h,'C','weight')]),
      ...versusSmall.map(h=>[h+' · 對手棄',versus(close,h,'F','weight')])],
      '用大盲先 3bet 再面對全下的組數估算。極少走到這裡的手牌可能沒有明細，和整體頻率會有一點誤差。',['call','call','fold','fold'],combos)},
    {title:'KQo 如果只跟注，反而能把較弱的牌留下來',paragraphs:[
      '大盲拿 K3o 遇到你推就棄牌。你如果跟注，翻牌 K❤️8♠️2☘️，兩個人都中頂對。你還能利用位置向較弱的 Kx 拿價值。換成 Q5o，翻牌 Q❤️8♠️2☘️ 也有一樣的機會。',
      '這兩個翻牌只是幫助你想像。回到翻前的獎金 EV，KQo 跟注比全下多約 0.064。A9o 跟注和全下卻只差約 0.004，而且跟注略高。',
      '所以看到 A9o 推七成，不需要把它解讀成推一定比較好。這手只有約 0.7 組走到這一段，兩個行動又很接近，可能有收斂誤差。更值得記的是 KQo 被跟注時的勝率雖然比較高，拿來跟注的好處也大得多。'
    ],chart:chart('以棄牌為準，BTN 跟注和推各多多少獎金 EV？',()=>versusSmall.flatMap(h=>[
      [h+' · 跟注',gap(small,h,'C','F')],[h+' · 全下',gap(small,h,'R12','F')]]),
      '同一手牌的兩列相減，就能看出放棄平跟的代價。只靠被跟注的勝率或棄牌率其中一項，推不出這個差值。',['call','jam','call','jam'],ev)},
  ],
};

function jamsAgainst(hand,villain){
  const jam=opposition(nodes[big],hand).find(g=>g.code==='R12');
  const row=jam.kept.find(x=>x.name===villain);
  return +row.w.toFixed(2);
}

const nine={
  id:'bubble-button-nine',title:'大盲推回來，A8o 有 53% 的勝率，怎麼還是要棄牌？',
  tags:[...tags,'A8o','A9o','A8s','3bet jam','風險溢價','跟注全下'],pressurePreset,
  focus:'A8o',holding:'As8d',nodeIds:[push,open,big,small],
  focusByNode:{[big]:'A9o',[small]:'A9o'},
  intro:'千人賽剩 152 人。你在 BTN 拿 A♠️8🔷，12bb 開到 2bb。小盲棄牌，大盲有 16bb，直接全下。CO 還有 4bb，剛才已經棄牌了。',
  question:'假如你知道自己對大盲有超過五成的勝率，會再跟剩下的 10bb 嗎？',
  feedback:'這桌 A8o 每次都棄，A9o 卻每次都跟。先算你跟注要付多少，再把大盲推回來的牌分成幾組。這次連大盲自己拿到 A9o 會不會推，都會影響你用哪一手 A 跟注。',
  transfer:'同樣是大盲推回來，如果對方拿 A2o 到 A4o 都只會跟注，A9o 還能照原解跟嗎？',
  resolution:'這三手都被 A9o 壓制。扣掉你手上的 A，按大盲原本全下的頻率算，合計約 26 組。假設其他牌的打法不變，光是把這三手都改成平跟，A9o 對全下的勝率會從 55.4% 降到 52.2%，連 A8o 對原本全下範圍的 53.1% 都不到。這裡沒算前面幾家棄掉的牌，也沒重算獎金 EV。遇到這種對手，A9o 就值得重新評估。',
  rule:'找跟注全下的邊界時，把對手也會推的不同花 Ax 逐手列出來。自己的踢腳從比對方小，換成跟他一樣大，有時候光這個變化就會影響好幾組牌。',
  sections:[
    {title:'補 10bb，最後能爭多少？',paragraphs:[
      '你只有 12bb，大盲多的 4bb 會退回去。兩家各打 12bb，加上小盲 0.5bb 和全桌合計 1bb 的 ante，一共 25.5bb。拿 10 除以 25.5，打平籌碼只需要約 39.2% 的勝率。',
      '先挑三手大盲幾乎每次都會推的牌，22、A3o 和 K5s。你拿 KQo 對 22 有兩張高牌，對 A3o 還是 K 高落後 A 高，碰到 K5s 則有踢腳優勢。換成 A8o，對 A3o 就變成你壓制他。',
      '把大盲整段全下範圍算進來，圖上四手牌都超過 39.2%，A8o 甚至有約 53.1%。只看底池賠率，四手都會想跟。'
    ],chart:chart('大盲全下，BTN 對這段範圍有多少勝率？',()=>rows(facingJam,h=>versus(big,h,'R12','eq')),
      '固定 BTN 的牌，移除大盲拿不到的組合。勝率按全下頻率加權，暫時沒考慮其他六家棄牌的資訊。')},
    {title:'現在如果棄牌，你還有 10bb',paragraphs:[
      '直接棄牌，你手上還有 CO 的兩倍半。跟注贏了變成 25.5bb，輸了卻可能比 4bb 的 CO 更早出局。這時候輸掉最後 10bb 對獎金的影響，比只看籌碼大得多。',
      '這桌 BTN 對大盲的風險溢價是 16.42 個百分點。暫時把它加到剛才的 39.2%，會得到約 55.6%。這個數字可以用來找邊界，但拿來決定每一手牌就不夠準。',
      '比如 A9o 估計有 55.41% 勝率，比剛才算的還低一點，原解卻每次跟。那張表沒有逐手重算前面棄掉的牌，也沒有取代這個底池裡跟注和棄牌各自的獎金 EV。'
    ],chart:chart('已經開到 2bb，BTN 會有多常跟注全下？',()=>rows(facingJam,h=>rate(push,'C',h)),
      'A8o 和 A9o 的跟注頻率分別是 0% 和 100%。A9o 很少走這條線，原本開到 2bb 的部分只有約 0.70 組。','call')},
    {title:'把 A♠️8🔷 的 8 換成 9，你擋到了哪些組合？',paragraphs:[
      '先看大盲自己的 A9o。這桌他拿到 A9o 約有七成會推。你拿 A♠️8🔷，剩下三張 A，各有三張不同花的 9 能搭，一共九組。乘上七成左右的全下頻率，大約會遇到 6.32 組。',
      '你改拿 A♠️9🔷。9🔷 搭配 A❤️ 和 A☘️ 的兩組不能再發給大盲。其餘七組按原來的比例推，就只剩 4.92 組左右。',
      '但並非每一種牌都變少。你把 8🔷 放回牌堆，大盲的 88 從三組變六組。你拿 A8o 對 88，只有 A 比 8 大。拿 A9o 對 88，兩張都是高牌。光數組合還不夠。'
    ],chart:chart('大盲的 A9o 和 88，分別有幾組會推？',()=>['A9o','88'].flatMap(v=>['A8o','A9o'].map(h=>
      [h+' 遇到 '+v,jamsAgainst(h,v)])),
      '左邊是 BTN 的手牌，右邊是大盲會推的組合。大盲拿 88 約有 83% 會推。','jam',combos)},
    {title:'如果大盲拿 A9o 全部改成平跟呢？',paragraphs:[
      '你拿 A8o，遇到對方的 A9o，平均只有約 30.6% 勝率。你也拿 A9o，雙方點數相同，各有一半。對方少推這手牌，哪一手受益更多？',
      '下面先讓大盲不再拿 A9o 推，其他手牌的全下頻率都維持原樣。A8o 對新範圍的勝率從約 53.13% 提高到 54.27%，A9o 卻只從約 55.41% 提高到 55.62%。兩手原本差約 2.28 個百分點，現在只差約 1.35 個百分點。',
      '再換成 A3o 試試看。大盲拿 A3o 推，兩手都能用較好的踢腳跟他打。這次他少推，反而是兩手的勝率一起下降。這裡只改大盲的全下範圍，沒有重新求解。'
    ],jamShift:{id:big,code:'R12',hero:['A8o','A9o'],hands:['A9o','88','99','A3o','K8s']}},
    {title:'那為什麼同花的 A8s 就能跟？',paragraphs:[
      '維持大盲原本的打法。A8s 和 A8o 都有一張 A、一張 8，擋到一樣多的 88 和 AKo。不過拿同花，自己有兩張底牌可以一起做成同花，勝率從約 53.1% 提高到 55.6%。',
      '剛才 A8o 跟注，比棄牌少約 0.042 的獎金 EV。換成 A8s，多約 0.28。再看 KQo，跟注少了約 1.16。三手牌如果都照底池賠率跟，最嚴重的錯誤會出在 KQo。',
      '回到牌桌，這個位置可以先記住 A9o 和 A8s 開到 2bb 以後都能跟，A8o 則接近邊界。要是大盲不太會拿弱 Ax 推，可以試著把上面 A3o 的全下頻率調到零，再看兩手牌各剩多少勝率。'
    ],chart:chart('原解跟注全下，比棄牌多多少獎金 EV？',()=>rows(facingJam,h=>gap(push,h,'C','F')),
      '最後這張圖回到原解，不隨上面的假設改變。跟注後能否活下來、贏到多少籌碼，都會影響結果。',null,ev)},
  ],
};

const slow={
  id:'bubble-button-slow',title:'只剩 12bb，AA 為什麼還會跟注 3bet？',
  tags:[...tags,'AA','KK','AKo','慢玩','權益拒絕'],pressurePreset,
  focus:'AA',holding:'AsAd',nodeIds:[open,big,small,close,push],
  focusByNode:{[big]:'AJo',[close]:'AJo'},
  intro:'千人賽剩 152 人。你在 BTN 拿到 A♠️A🔷，手上有 12bb。前面都棄牌，你開到 2bb。小盲棄牌，16bb 的大盲加到 4.5bb。翻前只剩你們兩家。',
  question:'前面已經有 8bb，直接推完就好，還是讓大盲用整段 3bet 範圍看翻牌？',
  feedback:'這桌 AA 有一半左右只跟注，KK 剩一成多，AKo 則每次推。要從這三手牌看出慢玩的代價，可以先問一個問題。如果現在推回去，會打掉哪些牌？',
  transfer:'你發現大盲 3bet 到 4.5bb 的牌幾乎都會跟注全下，還要常常拿 AA 跟注嗎？',
  resolution:'如果他原本就願意拿 AJo、AQo 跟你打光，卻很少拿 Q5o 這類牌 3bet，慢玩能多留下的弱牌就少了。這時候更值得考慮翻前直接推，趁對手願意跟注，把價值拿到。',
  rule:'想用大口袋對慢玩，先看你能留下哪些原本會棄牌的手牌，再想想如果讓對手看到翻牌，有多少機會被反超。最後還要確認直接推能不能得到足夠多較弱的牌跟注。',
  sections:[
    {title:'直接推會把哪些牌打掉？',paragraphs:[
      '這桌大盲拿 AA、KK、AKo、AQo，幾乎都加到 4.5bb。另一邊，你也會看到他拿 Q5o、K3o、54o 加到一樣的尺寸。Q5o、K3o、54o 這三手遇到你推回去都會棄牌。',
      '你只跟 2.5bb，後面沒有人能再加注。原本要棄牌的 Q5o 現在也會和你一起看翻牌。你有位置，底池 10.5bb，自己剩 7.5bb。假設大盲中了 Q，即使翻前沒打光，翻後一條街就有機會把剩下的籌碼打完。',
      '這一點對 AA、KK 都可能有好處。可是同樣能把 Q5o 留下來，AA 怎麼比 KK 多跟了將近四十個百分點？'
    ],chart:chart('BTN 已經開到 2bb，面對 4.5bb 會有多常跟注？',()=>rows(hero,h=>rate(small,'C',h)),
      '這三手走到這裡都不棄牌。只比較跟注，剩下的部分全都推到 12bb。','call')},
    {title:'拿 AA 推，大盲還有幾組 AK 和 AQ 能跟？',paragraphs:[
      '先算 AKo。原本四張 A 各能配三張不同花的 K，一共十二組。你拿走兩張 A，只剩六組。AQo 也從十二組剩六組。AJo 在大盲的 3bet 範圍裡本來接近十二組，現在也只剩大約一半。',
      '你拿 KK，同樣會把 AKo 擋掉一半，但 AQo、AJo 都還在。另一邊，大盲原本會加到 4.5bb 再棄牌的 K3o、K4o，現在反而各少了一半。',
      '所以你推 AA，大盲約三成會跟。換成 KK，增加到約四成。兩手都想被較弱的牌跟注，偏偏拿到最強的 AA，更難讓大盲跟你打光。'
    ],chart:chart('BTN 推回去，大盲估計有多常跟注？',()=>rows(hero,h=>versus(close,h,'C','share')),
      '限定大盲已經加到 4.5bb。移除你手上的牌，按大盲各手牌加到 4.5bb 的組數和之後的跟注頻率估算。','call')},
    {title:'把 Q5o 留下來，哪一手最怕被反超？',paragraphs:[
      '假設大盲拿 Q❤️5☘️，翻牌 Q♠️8🔷2☘️。你拿 AA 或 KK，現在還是領先，有機會向一對 Q 拿價值。如果是 A♠️K🔷，同樣的翻牌就變成你要想怎麼追。',
      '把大盲會 3bet 再棄牌的所有組合都算進來。AA 對這些牌有約 86% 勝率，KK 約 85%。AKo 只有約 68%，也就是說，假設一路看到河牌，大盲平均還拿得到約三成二的底池。',
      '推 AKo 能讓這些牌直接棄牌。像 Q5o，翻牌原本有機會中 Q 或 5 反超，現在連翻牌都看不到。這也是 AKo 比兩手大口袋對更需要保護的原因。'
    ],chart:chart('只對大盲會棄給全下的牌，BTN 有多少攤牌勝率？',()=>rows(hero,h=>versus(close,h,'F','eq')),
      '用大盲已經 3bet、面對全下會棄牌的組合估算。這個試算假設直接發完五張公共牌，沒有假設雙方翻後會怎麼下注。')},
    {title:'如果大盲不棄牌，AKo 還能贏什麼？',paragraphs:[
      '大盲跟注全下的範圍裡，除了 JJ 以上的口袋對，還有 AQ、AJ 和 AT。大盲拿 ATo 約三成半、ATs 約九成會加到 4.5bb。這些加到 4.5bb 的 AT，面對全下都會跟。你的 AKo 被 AA 和 KK 壓制，碰到 AQ、AJ，則換成你有踢腳優勢。',
      '原本大盲棄掉的那一段，AKo 的勝率是三手裡最低的。不過被跟注時，對大盲這整段跟注範圍仍然有約 58%。所以 AKo 推出去，除了能打掉還有不少勝率的牌，也能向比較弱的 Ax 拿價值。',
      '回頭看 AA。大盲拿來棄牌的那段、願意跟注的那段，AA 對兩邊都是 86% 左右。通常我們會覺得被跟的時候勝率應該低很多，可是大盲跟注範圍裡那麼多 Ax，對 AA 都很難追上。'
    ],chart:chart('改成只算大盲會跟注全下的牌',()=>rows(hero,h=>versus(close,h,'C','eq')),
      '和上一張圖用同一個決策，把對手從會棄牌的部分換成會跟注的部分。兩張圖都不計其他六家的棄牌資訊。')},
    {title:'真的要記 AA 跟一半、KK 跟一成嗎？',paragraphs:[
      '看 AA 的獎金 EV，跟注比棄牌多約 3.828，直接推多約 3.831。兩種打法只差不到 0.003。換成 KK，推比跟多約 0.010。這兩手的混合頻率都可能受到收斂誤差影響。',
      '到了 AKo，差距突然拉到約 0.792。假如你習慣在 BTN 有位置就把這三手都跟進去，最值得先改的會是 AKo。',
      '最後回到最前面。BTN 拿 AKo 只有約 34% 開到 2bb，剩下的都已經加到 11.9bb 或直接全下。這一篇學到的是拿 AKo 開到 2bb 之後，遇到大盲加到 4.5bb 的做法。'
    ],chart:chart('面對 4.5bb，推比跟多多少獎金 EV？',()=>rows(hero,h=>gap(small,h,'R12','C')),
      '每一手都在同一個決策比較。這裡沒有試算把 AA 全部改成推之後，對手會不會跟著調整。',null,ev)},
  ],
};

export const bubbleButtonReplies=[fourBet,nine,slow];
