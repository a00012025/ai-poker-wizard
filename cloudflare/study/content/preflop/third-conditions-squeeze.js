import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {ranks} from '../../hand-classes.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {price} from './third-conditions-price.js';

const push='sq20-CO-BTN-SB',early=push+'-jam',close=early+'-F';
const open='c20-CO',flat='d20-CO-BTN-2',alone='d20-CO-SB-3jam',headsUp='d20-CO-SB-2';
const tags=['翻前','Chip EV','20bb','CO','BTN','SB','BB','擠壓','跟注全下'];
const compare=hands=>hands.flatMap(h=>[early,close].map(id=>[nodes[id].actor+' '+h,gap(id,h,'C','F')]));

export const eight={
  id:'third-conditions-eight',focus:'A8s',holding:'As8s',
  nodeIds:[early,close,open,flat,push,headsUp,alone],tags:[...tags,'A8s','A9o'],
  title:'同樣拿 A8s 補 18bb，CO 要棄，怎麼 BTN 反而能跟？',
  intro:'每人 20bb。前面四家棄牌，你在 CO 拿 A♠️8♠️ 開到 2bb，BTN 跟。小盲把 20bb 推進來，大盲棄牌。底池有 26bb，你再補 18bb 就能看完五張牌。',
  question:'你決定棄牌。換個座位，再發一次。這次你是平跟的 BTN，拿的還是 A♠️8♠️。小盲推、大盲和 CO 都棄，底池還是 26bb。這次可以跟嗎？',
  feedback:'可以。先想像你把跟注的籌碼推出去，牌桌上還有誰可以多放 18bb。兩個位置的分別，就在那個人手上。',
  sections:[
    {title:'這張 8 是怎麼進到底池的？',paragraphs:[
      '你在 CO，原解拿到四種花色的 A8s 都開到 2bb。小盲推、大盲棄，輪到你時，這四組都得回答要不要跟。',
      '你在 BTN，第一次看到 2bb 的時候，就已經有兩個好選擇。直接推的 EV 是 0.491bb，先跟也是 0.491bb。原解約 41% 直接全下，另外 59% 平跟後，才有機會遇到小盲推。',
      '所以待會兒說 BTN 拿 A8s 每次都跟注全下，指的是剩下這 2.36 組。那批自己先推的 A8s，不會再遇到小盲擠壓。'
    ],chart:chart('小盲推了，輪到這家決定時，還有幾組 A8s？',
      ()=>[early,close].map(id=>[nodes[id].actor,nodes[id].hands.A8s.reach]),
      '兩列分開看。你只換一次座位，沒有把同一張 A♠️ 發給兩個人。',null,' 組')},
    {title:'CO 跟完，底池會停在 44bb 嗎？',paragraphs:[
      '小盲的 20bb、大盲的 1bb、前注共 1bb，另有 CO 和 BTN 各 2bb，加起來 26bb。假如你在 BTN，CO 已棄牌，這一注就是花 18bb 爭 44bb，需要約 40.91% 權益。',
      '換回 CO。你跟，BTN 棄，依然是 44bb。你跟，BTN 也跟，底池就變成 62bb。三人攤牌，你要分到約 29.03% 才打平。那得同時對付兩手牌，不能拿和小盲單挑的勝率來比。',
      '還有一個很好的對照。假設一開始 BTN 就棄牌。小盲推、大盲棄，CO 補 18bb 只能爭 42bb。這次要將近 43%，卻也是能跟的一桌。'
    ],chart:chart('同樣跟 18bb，各種結局需要分到多少底池才打平？',()=>[
      ['BTN 沒跟進來',price(alone)],['CO 跟，BTN 棄',price(early)],['兩家都跟',price(early,'BTN')],['CO 棄，BTN 跟',price(close)]
    ],'這裡先把結局拆開算。輪到 CO 時，還不知道 BTN 會跟還是棄。')},
    {title:'BTN 平跟過一次，還能拿到 AA 嗎？',paragraphs:[
      '你在 CO 拿 A♠️8♠️，先拿走 A♠️。BTN 只剩 A❤️A🔷、A❤️A☘️、A🔷A☘️ 三組 AA。他面對你開到 2bb，拿這三組都只跟。KK 六組也都只跟。',
      'QQ 卻只有 16% 留著平跟，六組乘上 16% 就是 0.96 組。JJ 在第一輪全部推了。只替 BTN 留下中小口袋對，剛好會漏掉他最強的牌。',
      '你棄牌，BTN 只要對付小盲。你跟注，BTN 再跟就有三家攤牌。不能把他單挑時的跟注率照搬過來。'
    ],chart:chart('CO 拿 A♠️8♠️，BTN 第一次平跟的口袋對有幾組？',
      ()=>['AA','KK','QQ','JJ'].map(h=>[h,round(combinations(flat,'C',[h],'A8s'))]),
      '只用 CO 的兩張牌排除衝突。這是小盲還沒動時的組數。','call',' 組')},
    {title:'小盲也看見 BTN 跟了',paragraphs:[
      'BTN 一開始就棄，小盲有約 17% 直接推。BTN 跟進來，小盲只推約 14%。少掉的牌裡，有兩手你拿 A8s 很想看見。',
      '例如不同花 KQ 和 KJ。小盲只面對 CO 時，KQo 十二組全推，KJo 也推約 8.88 組。有人平跟以後，這兩手一組都不推了。你對這兩手的單挑權益原本都接近六成。'
    ],chart:chart('假設只對小盲，A8s 碰到這兩種全下的權益',
      ()=>[['沒人平跟',headsUp],['BTN 已平跟',push]].map(([k,id])=>[k,percent(versus(id,'A8s','RAI').eq)]),
      '以小盲會推的牌估算單挑，扣掉你的底牌，忽略先前的棄牌及第三家。第二列不能直接拿來決定 CO 跟不跟。')},
    {title:'現在把 2bb 放回去，看誰多賺了',paragraphs:[
      'BTN 沒有入池，CO 拿 A8s 跟注比棄牌多賺 0.488bb。BTN 先平跟，眼前多了 2bb，CO 跟注反而少賺 0.088bb。這時小盲推的牌變了，BTN 也還能跟。',
      '如果 CO 棄牌，換你在 BTN 做最後一個決定，跟注就多賺 0.631bb。小盲推的時候還不知道 CO 會怎麼做。輪到你時，CO 已經棄牌，底池裡他的 2bb 卻還在。'
    ],chart:chart('三次都拿 A8s，跟小盲的全下比棄牌多賺幾 bb？',()=>[
      ['CO，BTN 沒入池',gap(alone,'A8s','C','F')],['CO，BTN 還在',gap(early,'A8s','C','F')],['BTN 最後決定',gap(close,'A8s','C','F')]
    ],'這三列回到各自位置的原解。後兩列相差 0.719bb，不能把差額全歸給某一手慢打的 AA。',null,'bb')},
    {title:'把 8 換成 9，還要看花色',paragraphs:[
      '回到 BTN 平跟、小盲推、大盲棄。你在 CO 拿 A♠️9♠️，現在跟注多賺 0.345bb。這一次就算還有人沒動，你也有理由先跟。',
      '換成 A♠️9🔷。兩張不同花，連在 BTN 看見 CO 已經棄牌，跟注都還會少賺 0.219bb。最後決定有好處，但不代表手上所有 A 都夠跟。'
    ],chart:chart('同花 A 從 7 到 9，再試不同花 A9。兩個位置的跟注比棄牌多賺多少？',
      ()=>compare(['A7s','A8s','A9s','A9o']),
      'BTN 的 A7s 只差 0.001bb，可能受收斂誤差影響。A8s 卻已經能看出兩個座位的差別。',null,'bb')}
  ],
  rule:'遇到擠壓，先算還要補幾個大盲，再逐家確認誰已棄牌、誰還能跟。平跟進來的人可能仍有 AA。輪到你最後決定，還得看前一家跟了沒，才知道要算單挑還是三人池的門檻。',
  transfer:'小盲還是推 20bb。你在 BTN 拿 A♠️8♠️，看見 CO 跟了。剛才的 0.631bb 還能用嗎？',
  resolution:'不能。你補 18bb 會形成 62bb 三人池，需要約 29.03%。CO 願意跟全下的牌也要算進去。這裡知道價格，手上的數字只回答 CO 棄牌以後的決定。'
};

function pocketGroups(hero){
  const rows=versus(push,hero,'RAI').kept.filter(r=>r.name.length===2);
  return ['比你大','一樣大','比你小'].map((label,i)=>{
    const matching=rows.filter(r=>Math.sign(ranks.indexOf(r.name[0])-ranks.indexOf(hero[0]))===i-1);
    return [hero+' '+label,round(matching.reduce((s,r)=>s+r.w,0))];
  });
}

export const fours={
  id:'third-conditions-fours',focus:'44',holding:'4s4c',
  nodeIds:[close,flat,push,early,open],tags:[...tags,'44','55','A8s','阻擋效應'],
  title:'BTN 拿 44 跟小盲的全下，竟然希望他多推 AKo？',
  intro:'20bb，CO 開到 2bb，你在 BTN 拿 4♠️4☘️ 跟注。小盲推 20bb，大盲和 CO 都棄。輪到你，底池 26bb，再補 18bb 就能和小盲單挑。對方拿一手比你大的口袋對，你通常連兩成權益都沒有。',
  question:'那要靠他推多少手 33 或 22，才能讓你的 44 跟得起？',
  feedback:'原解裡一組都不用。小盲碰到這兩手全都只跟。你還是能跟他的全下。看看他手上，除了大口袋對，還有哪些牌願意一次推完。',
  sections:[
    {title:'先確認你還有沒有這手牌',paragraphs:[
      '把小盲的全下先收回來。CO 一開到 2bb，你拿 44 約有 87% 直接推，這手只跟的機會約 13%。六組 44 留下 0.78 組。推和跟只差 0.002bb，這裡即使偶爾跟，也很合理。',
      '換成 55，平跟增加到 22%，留下 1.32 組。再往上換 66，六組全部自己先推了。你要是在後面的決定裡找不到 66，原因就在這裡。'
    ],chart:chart('BTN 第一次面對 CO 開到 2bb，平跟和全下各占多少？',
      ()=>['44','55','66'].flatMap(h=>[[h+' 跟',rate(flat,'C',h)],[h+' 推',rate(flat,'RAI',h)]]),
      '面對同一筆開池，這三手都進底池。只有前兩手會讓小盲有機會擠壓。',
      ['call','jam','call','jam','call','jam'])},
    {title:'44 只剩 0.78 組，碰到小盲推要跟嗎？',paragraphs:[
      '小盲推，大盲棄，先輪到 CO。他自己拿 44，跟注比棄牌少賺 0.694bb，全部棄牌。換成 55 則多賺 0.083bb，約有 99% 會跟。',
      'CO 已棄牌，現在換你。原先 0.78 組 44 和 1.32 組 55，兩手面對小盲的全下都跟。你要花 18bb 爭 44bb，打平要 40.91%。'
    ],chart:chart('同一筆 20bb 擠壓，開池的 CO 和最後決定的 BTN 跟注各比棄牌多賺多少？',
      ()=>compare(['44','55']),
      'BTN 拿 44 的跟注只多賺 0.22bb。對方一換打法，很容易走回打平附近。',null,'bb')},
    {title:'小盲願意推的口袋對，最小是哪一手？',paragraphs:[
      '假設你現在坐小盲。CO 開、BTN 平跟，桌上已經有 6.5bb。你拿 33，原解每次都補 1.5bb 跟注，接著才輪到大盲。換成 44 才有約兩成會推。',
      '拿 55 直接全推，比跟注多賺 0.161bb。拿 66 也全推。你的 44 在 BTN 想跟全下，得先接受一件事，對方會推的最小口袋對也是 44，你碰不到比自己更小的對子。'
    ],chart:chart('小盲面對兩家都已投入 2bb，這四手有多常推？',
      ()=>['33','44','55','66'].map(h=>[h,rate(push,'RAI',h)]),
      '小盲拿 44 推和跟只差 0.001bb。看到他推了，仍要按這手實際推的比例去算組數。','jam')},
    {title:'你手裡兩張 4，還給他留了幾組？',paragraphs:[
      '回到你拿 4♠️4☘️。小盲只能拿 4❤️4🔷，這一組乘上推的比例，只剩 0.205 組。比你大的口袋對呢？從 55 到 AA 有十種，六組一種，六十組全推。',
      '換成你拿 55。對方現在有六組 44 可以拿，乘上 20.5% 得到 1.23 組。比你大的牌從 66 算起，少了六組。這就是 55 比較好跟的一個理由。'
    ],chart:chart('扣掉 BTN 的口袋對，小盲推的口袋對分別剩下幾組？',
      ()=>['44','55'].flatMap(pocketGroups),
      '兩張牌只大了一點，卻同時多了你能壓住的小對子，也少了能壓住你的大對子。','jam',' 組')},
    {title:'另外一百二十五組才讓你有機會',paragraphs:[
      '你拿 44，小盲推的牌合計約 185.33 組。扣掉口袋對，還有 125.12 組，你對這批牌有約 52.73% 權益。把所有口袋對放回去，一起算還有約 41.74%。',
      '多留一位小數，用 41.736% 試算。乘 44bb 再扣 18bb，約多賺 0.36bb，和原解的 0.22bb 還有一段差距。我們只扣掉你手上的牌，沒有把 CO 先開池又棄牌、大盲和前面幾家的棄牌拿來推算剩下哪些牌。'
    ],chart:chart('BTN 拿 44 或 A8s，只排除你的底牌，小盲推的牌一共剩幾組？',
      ()=>['44','A8s'].map(h=>[h,round(versus(push,h,'RAI').weight)]),
      '換回 A8s，像 AKo 這樣的牌會少三組。如果小盲把 AKo 全都改成只跟，44 和 A8s 哪一手會受益？',null,' 組')},
    {title:'讓小盲把所有 AKo 改成只跟',paragraphs:[
      '小盲原本拿 AKo 全推。你拿 44 時，這十二組都在，你對它們有約 54%。換成 A8s，擋掉三組，對剩下九組只約三成。',
      '先試小盲把 AKo 全部拿去跟注，其他手牌照舊。只看小盲還會推的牌，你的 44 從 41.74% 降到約 40.90%，幾乎正好落在門檻。A8s 則從 42.10% 升到 42.82%。',
      '這個實驗只問哪一手最想見到 AKo。先用未四捨五入的數值相減，44 的試算權益比跟注門檻低約 0.012 個百分點。這點差距比剛才簡算和原解的落差還小。要決定真遇到這種人該不該跟，還得看他連 AJo 和 ATo 也一起拿走了沒有。'
    ],jamShift:{id:push,code:'RAI',hero:['44','A8s'],hands:['AKo','AJo','ATo','55','33']}}
  ],
  rule:'想用小口袋對跟全下，先數有多少比你大的對子，再數有多少兩張高牌。對方少推一手你有五成多機會贏的牌，你反而可能更難跟。',
  transfer:'小盲若保留所有 AKo，卻把 55 全部改成跟注，會更想拿 44 跟他，還是更不想？',
  resolution:'更想跟。對 55 你只有約 18.47%，少掉六組這樣的牌，對其餘全下的單挑權益升到約 42.51%。把 55 還原，再試著讓小盲多推一些 33。對你手上的 44 來說，這次多出來的對局是好是壞？'
};
