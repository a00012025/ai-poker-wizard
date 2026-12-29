import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {combos,ev,versus} from './seat-evidence.js';

const open='k17138-BTN',blind='k17138-BB-BTN',back='k17138-BTN-BB3';
const small='k17138-BB-BTN4',direct=small+'-jam';
const facing='ft-17138-BTN-BB-R2-R8-R16-R32';
const regular='t17657-BTN-BB3';
const shared=['決賽桌','千人賽','PKO','BTN','BB','32bb','34bb','賞金','4bet','5bet jam'];
const byHand=(hands,read)=>hands.map(h=>[h,read(h)]);
const arrived=(id,h)=>+nodes[id].hands[h].reach.toFixed(3);
const versusAllIn=h=>versus(small,h,'R32','eq');
const bluffs=['54s','A5o','K5o'];

export const lastChip=[
  {
    id:'ft-last-chip',title:'BTN 已經放了 16bb，還能把 ATo 棄掉嗎？',
    tags:[...shared,'ATo','A9o','TT','QQ'],focus:'ATo',
    nodeIds:[facing,back,small,direct,blind,open],
    focusByNode:{[small]:'AQo',[direct]:'AQo',[blind]:'AQo'},
    holding:'AsTh',
    intro:'千人 PKO 決賽桌，還有八個人。你在 BTN 有 32bb，拿 A♠️T❤️ 開到 2bb。小盲棄牌，大盲有 34bb，加到 8bb。你 4bet 到 16bb，大盲推到有效籌碼 32bb。底池已經有 49.5bb，你手上剛好剩 16bb。',
    question:'再補 16bb 就能打 65.5bb 的底池。這裡如果有超過三成勝率，跟注划算嗎？',
    feedback:'這條線上的 ATo 全部棄牌。先算這次打光，哪一家有資格拿賞金。再往前退一步，看看 ATo 當初為什麼願意放這 16bb。',
    transfer:'改拿 AQo，遇到大盲全下，是不是就要再跟這 16bb？',
    resolution:'這桌的 AQo 根本不會遇到這個決定。大盲加到 8bb 時，AQo 每次都直接推。要評估這手全下打得好不好，該看的是大盲面對 32bb 用哪些牌跟注。',
    rule:'先分清誰能拿到賞金，再從上一步選擇這個尺寸的牌裡，找出願意打光和準備棄牌的兩群。',
    sections:[
      {title:'兩家只差 2bb，能拿到的賞金差多少？',paragraphs:[
        '你跟注打贏，會拿到 65.5bb。不過大盲還有 2bb，下一手照樣能拿牌。反過來，你輸了直接出局，大盲能拿到你的賞金。',
        '這桌從 UTG 開始依序是 22、26、28、38、24、32、36、34bb。你棄牌後雖然會變成最短碼，還有 16bb 可以繼續打。跟注打贏沒辦法淘汰大盲，輸了就只能領第八名的獎金。你要拿接下來還有機會多贏的那部分獎金去冒險。',
        '因此看到 PKO 先別把對手的賞金往底池裡加。先比誰的籌碼多，確認贏了會不會有人出局。圖中列的是賞金的 bb 折算值，實際能拿到的底池仍只包含各家投入的籌碼。'
      ],chart:chart('桌上的賞金，哪一筆有機會在這手牌被拿走？',()=>[
        ['BTN 的賞金',nodes[facing].bounties[5]],['BB 的賞金',nodes[facing].bounties[7]]],
        '大盲可以淘汰 BTN。BTN 即使贏了，這一手也拿不到大盲的賞金。',null,'bb',0)},
      {title:'大盲推回來的時候，BTN 有哪些牌走到這裡？',paragraphs:[
        '攤開 BTN 加到 16bb 的牌，先找 AA 和 JJ。AA 面對 8bb 每次都只跟，JJ 則有約 85% 直接推，幾乎不經過 16bb。你如果從開池範圍裡把所有大對子都抓進來，會把這次的跟注範圍估得太強。',
        'ATo 的方向剛好相反。十二組裡有 62.41% 加到 16bb，一共約 7.49 組，比 QQ 的 5.98 組還多。換成 TT，六組有 96.33% 直接推，只有約 0.22 組加到 16bb。',
        '所以就算你看到 TT 面對最後一次全下每次都跟注，也不代表拿到 TT 經常打成這樣。拿到 ATo，反而更常需要做最後這個決定。'
      ],chart:chart('BTN 先開池，再加到 16bb 的加權組合數',()=>byHand(['ATo','A9o','KQo','QQ','TT'],h=>arrived(facing,h)),
        '這裡看的是每手牌有幾組選了 16bb。A9o 和 KQo 也會走到這裡。',null,combos)},
      {title:'ATo 能抓到詐唬，問題是能抓到多少',paragraphs:[
        '大盲會拿 K5o、Q9o 和 54s 推回來，ATo 對這三種牌都領先。但你手上拿著一張 A，扣掉衝突的組合，大盲仍有約九組 AKo 和 8.6 組 AQo 會推。只看這兩手，已經遠比剛才那三種詐唬加起來多。',
        '對到 AK、AQ，即使公共牌發出 A，ATo 也經常得輸給更好的踢腳。換成 TT，對手配到 A 或另一張高牌以前，你的口袋對本來就領先。兩手都可能輸給 JJ 以上的對子，碰到強 Ax 時的處境卻差很多。',
        '用大盲每手先加到 8bb、再推到 32bb 的比重，扣除 BTN 的底牌後估算，ATo 約有 32% 勝率，TT 約有 46%。'
      ],chart:chart('已經加到 16bb，對大盲全下範圍的估計勝率',()=>byHand(['A9o','ATo','KQo','TT','AKo'],versusAllIn),
        '同樣是面對 32bb，這裡算的是大盲主動推回來的範圍。BTN 直接全下時，大盲拿來跟注的牌會不同。')},
      {title:'只看底池賠率，容易在哪裡跟太多？',paragraphs:[
        '現在要補 16bb，跟完底池是 65.5bb。只算籌碼，16 除以 65.5 約是 24.43%。照這條線畫下去，剛才那五手全都過關。',
        '回到決賽桌的獎金解，A9o、ATo 跟注都比棄牌差，KQo 也幾乎每次棄牌。大盲願意拿幾手更弱的牌推，不代表這三手就值得冒出局的風險。',
        '在這桌，BTN 加到 16bb 後大約有 34.5% 會在這一步放棄。扣掉極低頻的例外，主要就是上面這三種牌。真正會打光的有 QQ、KK、AK 和少量先選 16bb 的 TT。'
      ],chart:chart('BTN 再跟注 16bb，比現在棄牌多多少 EV？',()=>byHand(['A9o','ATo','KQo','TT'],h=>gap(facing,h,'C','F')),
        '這是同一桌的獎金解 EV 差。跟注門檻從這一步的獎金得失來決定，不能直接把 24.43% 當成決賽桌的跟注門檻。',null,ev)},
      {title:'既然要棄牌，前面為什麼還要加到 16bb？',paragraphs:[
        '回到大盲剛加到 8bb 的時候。ATo 拿著 A，能把大盲的 AA 從六組擋到三組，也減少了 AK 和 AQ。加到 16bb 後，估計能讓大盲約 62% 的範圍棄牌，包含不少原本有機會反超的 Q2o、J5o 和 K2o。如果讓大盲會棄的那整段範圍免費看到河牌，對 ATo 估計還有約 33% 勝率。',
        '直接推當然也能打掉這些牌。但大盲跟注 32bb 的時候，ATo 對他的跟注範圍只剩約 27% 勝率。加到 16bb 有機會當下贏走底池，對方推回來，你還保有棄牌留下 16bb 的選擇。',
        'ATo 加到 16bb、平跟和棄牌的 EV 很接近，細小差距可能受收斂誤差影響。實戰更值得先想清楚的是，如果對手推回來，你能不能照原定計畫放掉 ATo。前面已經放了多少，不能單獨拿來當跟注的理由。'
      ],chart:chart('回到 8bb，BTN 拿 ATo 的各種選擇',()=>[
        ['棄牌',rate(back,'F','ATo')],['跟注',rate(back,'C','ATo')],
        ['加到 16bb',rate(back,'R16','ATo')],['全下',rate(back,'R32','ATo')]],
        'ATo 用 16bb 爭取棄牌率，遇到全下仍可放棄。直接推 32bb 就沒有下一次決定了。',['fold','call','raise','jam'])},
    ],
  },
  {
    id:'ft-last-raise',title:'大盲敢拿 54s 推 32bb，為什麼 BTN 先推就跟不了？',
    tags:[...shared,'54s','A5o','K5o','阻擋效應','棄牌率'],focus:'54s',
    nodeIds:[small,direct,blind,facing,back,regular],
    focusByNode:{[facing]:'ATo',[back]:'ATo',[regular]:'ATo'},
    holding:'5s4s',
    intro:'換你坐大盲，手上有 34bb。這是千人 PKO 的八人決賽桌，BTN 有 32bb，開到 2bb。小盲棄牌，你拿 5♠️4♠️ 加到 8bb。BTN 再加到 16bb，你會怎麼打？',
    question:'假設 BTN 知道你願意推到 32bb，乾脆自己先全下。你手上還有 26bb，願意拿其中的 24bb 跟注嗎？',
    feedback:'54s 面對 16bb 每次都推，面對 32bb 每次都棄牌。兩種情況你都能淘汰 BTN，差別在於打光之前，你有沒有辦法讓他把領先你的牌棄掉。',
    transfer:'大盲換成 99，面對 BTN 直接推 32bb，是不是每次拿到 99 都會打光？',
    resolution:'已經加到 8bb 的 99 每次都會跟注全下。不過 BTN 剛開池時，大盲拿 99 約 64% 選擇平跟，只有約 35% 加到 8bb。大多數時候會先看到翻牌。',
    rule:'挑全下詐唬，先數能打掉哪些牌，再看被跟注後的勝率。輪到自己跟注全下時，對手已經沒有牌會棄了。',
    sections:[
      {title:'先把決定權放回 BTN 手上',paragraphs:[
        'BTN 加到 16bb，底池是 25.5bb。你再放 24bb 把他推到全下，BTN 還有 16bb 可以選擇跟注或棄牌。換成 BTN 直接推，你跟注就得看五張公共牌了。',
        '把 54s 換成 A5o 或 K5o，三手牌面對 16bb 都經常推回去。面對 32bb，這三手連偶爾跟注都沒有。這裡值得拆開看的就是，BTN 留了 16bb 的時候，究竟會拿哪些牌加注再棄牌？',
        '大盲面對開池，拿到 54s 約 77% 直接跟注，只有 22.56% 會加到 8bb。四組 54s 裡，平均約 0.9 組加到 8bb。這些牌還得等 BTN 再加注，才需要考慮要不要打光。'
      ],chart:chart('大盲已經加到 8bb，現在有多常願意打光？',()=>bluffs.flatMap(h=>[
        [h+' · 對 16bb',rate(small,'R32',h)],[h+' · 對 32bb',rate(direct,'C',h)]]),
        '對 16bb 是大盲主動全下，對 32bb 則是大盲跟注全下。兩者從這一步起都要再放 24bb。',['jam','call','jam','call','jam','call'])},
      {title:'打掉的牌，剛好是 54s 很想避開的對手',paragraphs:[
        '大盲拿著 54s，沒有擋到 BTN 的 ATo、A9o 和 KQo。這三種牌分別有約 7.49、2.7 和 1.52 組加到 16bb，遇到全下幾乎都會棄牌。',
        '如果要跟這些牌攤牌，54s 估計只有約 41% 勝率。全下能直接拿走底池的時候，等於讓對手放棄了接近六成的 equity。這也說明為什麼要具體列出打掉哪些牌。讓 ATo 棄牌，對 54s 特別有價值。',
        '假設 BTN 把原本加到 16bb 的 ATo 全改成平跟 8bb，其他牌維持原本打法。原先約 11.7 組會棄的牌，就只剩約 4.2 組。你再看到他加到 16bb，拿 54s 推回去的理由會弱很多。這是單獨調整 ATo 的例子，實際調整還要回頭看他會不會補進其他詐唬。'
      ],chart:chart('大盲拿 54s，BTN 加到 16bb 後怎麼分配？',()=>[
        ['加注再棄牌',versus(facing,'54s','F','weight')],['跟注全下',versus(facing,'54s','C','weight')]],
        '已扣掉大盲的底牌。光是 ATo 就占了棄牌組合的六成以上。',['fold','call'],combos)},
      {title:'拿到一張 A，怎麼反而比較難讓對手棄牌？',paragraphs:[
        '大盲換成 A5o，一張 A 擋掉部分 AK，照理說詐唬應該更容易成功。我們剛剛數過 BTN 會棄牌的組合，這張 A 也會同時擋到哪幾手？',
        'ATo 從約 7.49 組降到 5.62 組，A9o 也只剩約兩組。這兩手本來就是 BTN 最常拿來加注再棄牌的牌。把跟注和棄牌兩邊的變化一起算進去，BTN 的棄牌率反而從 34.56% 降到 32.61%。',
        'K5o 擋掉部分 AK 和 KK，雖然也擋到會棄牌的 KQo，但 ATo、A9o 都還在。結果三手牌裡，拿 K5o 推最容易讓 BTN 棄牌。'
      ],chart:chart('大盲拿不同底牌推回去，BTN 的估計棄牌率',()=>byHand(bluffs,h=>versus(facing,h,'F','share')),
        '把 BTN 的加注範圍固定，只扣掉與大盲底牌衝突的組合。K5o 和 A5o 相差將近 7%。')},
      {title:'既然 K5o 最容易讓對手棄牌，為什麼 54s 推得更頻繁？',paragraphs:[
        '接著只看 BTN 願意跟注的牌。最多的是 AK，另外還有 QQ、KK 和少量 TT。K5o 對上 AK，翻到一張 K 仍然輸，對上 KK 更麻煩。',
        '54s 的兩張底牌都比 AK 小，不過配到一對就有機會領先，也可以靠順子或同花贏。面對同一條加注再跟注的行動線，54s 約有 33% 勝率，K5o 只有 23.84%。',
        '所以選詐唬時兩件事都要算。K5o 主要靠打掉 ATo 和 A9o。54s 同樣能打掉這些牌，被跟注時還有約三成三的勝率。只要贏下整個底池，你就能淘汰對手、拿到賞金。'
      ],chart:chart('大盲推到 32bb，遭 BTN 跟注後的估計勝率',()=>byHand(bluffs,h=>versus(facing,h,'C','eq')),
        '這裡只看 BTN 先加到 16bb、再跟注全下的範圍。輪到大盲跟注時，要重新估一次。')},
      {title:'換成 BTN 先推，連勝率超過底池賠率的 A5o 也棄牌',paragraphs:[
        'BTN 直接推 32bb 的範圍裡多了不少 AQo、JJ、TT 和 KJs。大盲要補 24bb，跟完底池有 65.5bb。先只算籌碼，所需勝率大約是 36.64%。',
        '只看兩家，還沒計入其他人已經棄掉哪些牌，A5o 的估計勝率有 37.17%，還有機會拿賞金，實際上跟注的獎金 EV 仍低於棄牌。大盲棄牌還有 26bb，跟注輸了只剩 2bb。大盲雖然能淘汰 BTN，跟輸卻會變成全桌最短碼。',
        '最後比一桌碼量完全相同的普通賽。那桌大盲加到 9bb，BTN 沒有 16bb 可選，ATo 有約 62% 直接全下。兩桌連 4bet 尺寸都不一樣，不能把差異全歸給賞金。實戰遇到常拿 ATo 直接推的人，先回頭看他留在非全下 4bet 裡的詐唬還有哪些，再決定 54s 值不值得推。',
        '回到這桌 PKO 的 99。大盲看到 BTN 開到 2bb，有 64% 先平跟、約 35% 加到 8bb。只有這 2.10 組加到 8bb 的 99 會遇到 BTN 4bet 全下，遇到後每次都跟注。從最後這張圖往前推，很容易把沒有 3bet 的另外近四組也一起算進去。'
      ],chart:chart('BTN 從 2bb 直接推到 32bb，大盲對這批牌的估計勝率',()=>byHand(bluffs,h=>versus(back,h,'R32','eq')),
        '這次大盲沒有機會再讓 BTN 棄牌。拿 A5o 跟注即使有些微的籌碼優勢，仍得衡量輸掉後只剩 2bb 的代價。')},
    ],
  },
];
