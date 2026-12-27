import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {bb,raise,jam,flat,tags,smallBack,behindJam,lastCall,byHand,value,
  btnPush,single,threeWay} from './squeeze-blinds.js';

const kings=['K7s','K8s','K9s','KTs'];

const kingEight={
  id:'squeeze-return-king-eight',title:'大盲 squeeze 到 6bb，BTN 的 K8s 很常跟，為什麼不能推？',
  focus:'K8s',holding:'Ks8s',tags:[...tags,'K8s','A5o','極化'],
  nodeIds:[raise,bb,jam,flat,behindJam,btnPush],focusByNode:{[bb]:'AA',[flat]:'AA',[behindJam]:'AA',[btnPush]:'QTs'},
  intro:'8 人桌，對稱碼量 20bb。前面棄到你在 BTN 拿 K♠️8♠️，開到 2bb。小盲平跟，大盲加到 6bb。你還有 18bb，底池已經有 11bb。',
  question:'跟注只要再補 4bb。那如果認為大盲會用不少弱牌 squeeze，乾脆把 18bb 全推進去呢？',
  feedback:'K8s 有 92% 跟注，推的 EV 卻比直接棄牌少 0.705bb。這手最值得研究的地方，是大盲手上有哪些牌寧可加到 6bb，也不想直接推。',
  sections:[
    {title:'先把大盲的兩個加注尺寸拆開',paragraphs:[
      '大盲已經下了 1bb。前面兩家各下 2bb，還有 1bb 的 ante。只要再補 1bb，就能打 7bb 的底池，難怪有六成的牌選擇跟注。',
      '再看大盲加注的部分。整體有將近四分之一會加注，可是每十次加注裡，大約只有一次加到 6bb。桌上看到的剛好是少數那一次。',
      '例如 99、AQo，大盲確實每次都加注，卻全部選擇直接推。現在聽到「加到 6bb」，反而可以先把這兩手拿掉。'
    ],chart:chart('輪到大盲時，全部起手牌有多少選擇這三個動作？',()=>[
      ['跟注',rate(bb,'C')],['加到 6bb',rate(bb,'R6')],['全下 20bb',rate(bb,'RAI')]
    ],'其餘約 15% 棄牌。把兩種加注合在一起看，會高估加到 6bb 的範圍有多寬。',['call','raise','jam'])},
    {title:'少了 99 和 AQo，還有哪些牌會加到 6bb？',paragraphs:[
      '換到大盲拿 AA，你希望 BTN 拿 K8s 跟注，最好還有牌願意再推回來。直接推反而讓 K8s 很容易棄牌。拿 AA 加到 6bb，比直接推多賺 0.23bb。',
      '稍微往下看，QQ 幾乎都推，AKo 也全推。換成 QTs，反而有超過一半加到 6bb，連 J5o 也有將近 9% 這樣打。這就是這個尺寸有極化傾向的地方。最強的牌留下來，中間有些很強的牌選了另一個尺寸，底下還有願意嘗試讓兩家棄牌的牌。',
      '不過 QTs 加到 6bb 和跟注的 EV 都是 1.323bb，J5o 跟注甚至還高了 0.007bb。這些混合可能受收斂誤差影響。實戰先記得最上面有 AA，再去找對手是否真的會拿這麼弱的牌來平衡。'
    ],chart:chart('大盲拿到這一手，有多常加到 6bb？',()=>byHand(
      ['AA','KK','QQ','AKs','AKo','QTs','J5o'],h=>rate(bb,'R6',h)
    ),'每列的分母都是該手牌。AKs 和 AKo 差了一個花色，走到這個尺寸的機會差很多。','raise')},
    {title:'手裡那張 K，究竟擋掉了什麼？',paragraphs:[
      '現在把 K♠️8♠️ 放回手上。大盲原本有六組 KK，少了一張 K，剩三組。其中 29% 加到 6bb，算起來是 0.87 組。AKs 剩三組，乘上 80.5%，約 2.42 組。',
      '可是六組 AA 還在。扣掉你的牌，再按大盲加到 6bb 的頻率加權，整個範圍約 26.28 組。光是 AA 就占了將近四分之一。',
      '遇到 AA，推回去等於拿 K 高和他打光 20bb。比較有意思的是 QTs 和 JTo。兩手現在都落後你的 K 高，如果你推，他們會棄牌嗎？'
    ],chart:chart('BTN 拿 K♠️8♠️，大盲加到 6bb 的範圍裡有幾組？',()=>byHand(
      ['AA','AKs','KK','QTs','JTo'],h=>round(combinations(bb,'R6',[h],'K8s'),2)
    ),'這裡只挑五手比較。你擋掉的強牌主要是 AKs 和 KK，最多的 AA 一組都沒擋到。',null,' 組')},
    {title:'想讓大盲棄牌，先看他還要補多少',paragraphs:[
      '假設你推回去，小盲棄牌。大盲已經放了 6bb，只要再跟 14bb 就能爭 43bb，約有 32.56% 的底池權益就能跟。大盲拿 QTs 和 JTo 都會跟，J5o 才會棄。實際上，整個加到 6bb 的範圍裡，約有八成會跟注。',
      '把兩家的牌翻開來看。K8s 對 QTs 約有 55.85% 的底池權益，對 JTo 約有 57.59%。你雖然領先，對手還能分到四成以上。推了以後，有機會向這兩手牌拿價值，卻沒辦法打掉它們。',
      '再把 AA、AKs 和其他跟注的牌放回去。最常見的 AA 每次都跟，你還可能遇到小盲先平跟再拿 AA 跟進來。這就是為什麼要看整體的跟注範圍。'
    ],chart:chart('假設 BTN 推、小盲棄，大盲哪些牌會跟到底？',()=>
      byHand(['AA','QTs','JTo','J5o'],h=>rate(btnPush,'C',h)),
      '大盲是對 BTN 原本的推牌範圍做決定。這裡假設你改拿 K8s 推，他仍照原策略回應。','call')},
    {title:'跟注有位置，也還是有底線',paragraphs:[
      '如果你跟，小盲棄牌，底池會有 15bb，兩家各剩 14bb。遇到 K 高牌面，大盲的 QTs 和 JTo 常常還沒成牌。你有機會在他過牌後也過牌，讓一對進入下一條街。',
      '可是一旦大盲拿 AKs，翻到 K 也會讓你更難棄牌。還有一件事更早發生，小盲看完你的跟注，還能再加注。拿 4 除以 15，只能描述小盲棄牌時的價格，不能直接當成 K8s 需要的攤牌勝率。',
      '把 8 換成 7，跟注已經和棄牌很接近。換成 9，跟注多拿 0.168bb。對手若很少拿底下那批牌來加注，原本只多賺 0.026bb 的 K8s 就值得先拿出來重新評估。'
    ],chart:chart('大盲加到 6bb，BTN 跟注比棄牌多賺多少？',()=>value(raise,kings),
      'K8s 很常跟，跟錯一次的代價仍取決於對手的範圍。靠近零的混合要留意解的精度。','call','bb')},
    {title:'哪張牌比 K 更適合拿來再推？',paragraphs:[
      '換成 A♠️5🔷。大盲的 AA 從六組變三組。再看小盲，他面對開池有 48% 的 AA 只跟。你拿 K8s 時，這裡有 2.88 組慢打的 AA。拿 A5o 時，剩 1.44 組。兩個數字是各自看一家的範圍，不能把兩家拿 AA 的機率直接相加。',
      'A5o 有 43% 再推、57% 跟注。兩個動作都比棄牌賺，推比跟少 0.03bb。把 5 換成 6，一樣擋 AA，直接推卻比棄牌少了 0.252bb。只靠一張 A 還選不出推牌。',
      '同花的 A5s 推起來又好很多。除了擋 AA，A5 能用兩張底牌和 2、3、4 組成順子，同花再多一種贏大底池的方式。這一步還得記得，有些 A5s 一開始就拿去 open jam，走到這裡只剩約 0.70 組。'
    ],chart:chart('大盲加到 6bb，BTN 推 20bb 比棄牌多賺多少？',()=>value(raise,['K8s','A5o','A6o','A5s'],'RAI'),
      '這張圖回答推和棄的比較。要決定是否推，還得像 A5o 一樣，再和跟注比一次。','jam','bb')},
    {title:'如果一開始就聽到大盲全下呢？',paragraphs:[
      '剛才好幾手會讓你頭痛的 AA、AKs，現在大部分都走了另一條線。可是你也失去跟 4bb 看翻牌的選擇。想繼續打，得把剩下的 18bb 全部放進去。',
      'K8s 每次棄牌，連原本可以跟 6bb 的 K9s 也跟著棄。到 KTs 才每次跟注全下。實戰先確認對方的尺寸，再想自己的踢腳剛好落在哪條線上。'
    ],chart:chart('這次大盲從 1bb 直接推到 20bb，BTN 跟注比棄牌多賺多少？',()=>value(jam,kings.slice(1)),
      '同桌、同一次開池。大盲換了尺寸，K9s 跟注從多賺 0.168bb 變成少賺 0.265bb。','call','bb')}
  ],
  transfer:'拿 K8s 時，大盲很少 squeeze 到 6bb，也從沒看他用弱牌這麼打。要先調整跟注，還是多推回去？',
  resolution:'先考慮少跟。若大盲少了 QTs、JTo，卻保留 AA，你跟到 6bb 會少遇到自己領先的牌。就算改推，也少了兩手原本落後你、又願意跟你打光的牌。至於 K8s 要不要直接棄，還要看他實際少加注了哪些牌。',
  rule:'先弄清楚對手把哪些牌分去全下，再看手上的牌擋掉誰。輪到自己時，把推的 EV 分別和跟注、棄牌比較，差距很小時就有混合的空間。'
};

const [small,big,cutoff,button]=['SB','BB','CO','BTN'].map(s=>'cold-7979-sq-'+s);
const original=nodes[small].parent;
const nextFlat='pair-'+cutoff+'-BTN-C',nextJam='pair-'+cutoff+'-BTN-RAI';
const field=['30bb','Chip EV','Single Size','CO','BTN','SB','BB','擠壓','squeeze'];
const seats=[big,cutoff,button];
const nines={
  id:'squeeze-return-nines',title:'小盲 squeeze 到 7.5bb，同一手 99，為什麼大盲推、CO 混合、BTN 跟？',
  focus:'99',holding:'9s9h',tags:[...field,'99','88','A9o'],
  nodeIds:[cutoff,button,big,small,original,nodes[original].parent,nextFlat,nextJam],
  focusByNode:{[small]:'A9o',[nextFlat]:'KQs',[nextJam]:'KQs'},
  intro:'這次換成對稱碼量 30bb 的 Single Size。CO 開到 2bb，BTN 跟，小盲加到 7.5bb。你在 CO 拿 9♠️9❤️。大盲棄牌，現在輪到你。',
  question:'如果把這手 99 換到大盲，或是換到一開始平跟的 BTN，前面的人都棄牌，還會想用同一種方式防守嗎？',
  feedback:'三次輪到你，底池都一樣是 13.5bb。先找出有哪一個位置連跟注都不能選，再比較另外兩家的 99 跟注和全下差了多少 EV。',
  sections:[
    {title:'把三個決策排在一起',paragraphs:[
      '第一手坐大盲，前面一開一跟，小盲加注。第二手坐 CO，大盲已經棄牌。第三手坐 BTN，大盲和 CO 都棄牌。這樣換座位，每次面對的都是同一個小盲、同一個尺寸。',
      '大盲拿 99 幾乎每次都推，CO 約一半推，到了 BTN 幾乎每次都跟注。很容易先記成越晚行動越少推。先別急著套到別的口袋對，這張圖把幾件事情混在一起了。'
    ],chart:chart('三個座位輪流拿到 99，各有多常推 30bb？',()=>
      seats.map(id=>[nodes[id].actor,rate(id,'RAI','99')]),
      '每一列都假設前面已經棄到你。BTN 那一列也要求你第一次面對開池先選平跟。','jam')},
    {title:'先認出小盲拿來擠到 7.5bb 的兩端',paragraphs:[
      '小盲直接推 30bb 的頻率有 11.17%，加到 7.5bb 只有 2.97%。AKo、JJ 和 TT 幾乎都直接推，AA 和 KK 卻每次只加到 7.5bb。',
      '另一端是 A9o 和 A7o。小盲拿這兩手，擋掉了 CO 的部分 AA 和 AK。就算被平跟，仍有機會翻到 A 贏過 99。直接打光卻很容易撞到踢腳更大的 A，兩手推的 EV 都比棄牌少了至少 0.66bb。',
      '這個尺寸有很明顯的極化。你拿 99 最怕的兩手都在，可是讓你很想留下來的 A9o、A7o 也在。待會兒比較推和跟，兩端要一起考慮。'
    ],chart:chart('拿到這手牌，小盲有多常選 7.5bb？',()=>byHand(
      ['AA','KK','QQ','AKs','A9o','A7o'],h=>rate(small,'R7.5',h)
    ),'順著牌力往下看，從 KK 到 QQ 幾乎消失，到了不同花的 A9 和 A7 又多了起來。','raise')},
    {title:'大盲先排除一個看不到的選項',paragraphs:[
      '底池裡有 1bb 前注、大盲的 1bb、前面兩家的 4bb 和小盲的 7.5bb。大盲推要再投入 29bb。這一推有機會打掉原本想跟小盲看翻牌的兩張高牌，也要承擔後面 CO 或 BTN 拿強牌跟注的風險。',
      '在這套翻前樹裡，大盲只有棄牌、加到 15bb、全下三個選項。99 在這裡推很合理，能比棄牌多拿 0.799bb，但這份解沒辦法告訴你推比平跟多賺多少。'
    ],chart:chart('大盲拿 99，各動作比棄牌多賺多少？',()=>[
      ['棄牌',gap(big,'99','F','F')],['加到 15bb',gap(big,'99','R15','F')],['推 30bb',gap(big,'99','RAI','F')]
    ],'全下比加到 15bb 多拿 0.284bb。跟注在這個位置沒有可供比較的 EV。',['fold','raise','jam'],'bb')},
    {title:'CO 已經開過池，現在可以補 5.5bb',paragraphs:[
      '換回 CO。你開池的 2bb 還在底池裡，補 5.5bb 就有機會看翻牌。若 BTN 棄牌，能用這 5.5bb 打一個 19bb 的底池，而且翻後對小盲有位置。',
      '但是只要你跟，BTN 也可以用 5.5bb 跟進來，還能再推。你如果先推，最直接的好處是讓 BTN 很難帶著兩張高牌便宜地看翻牌。',
      '原解的 99 有 46.56% 跟、52.74% 推，另外很少加到 15bb。看 EV，跟反而略高。兩個主要動作只差 0.023bb，這種混合可能受收斂誤差影響，不需要從誰超過五成去選唯一的打法。'
    ],chart:chart('CO 的 99，三個繼續動作各比棄牌多賺多少？',()=>[
      ['補 5.5bb',gap(cutoff,'99','C','F')],['加到 15bb',gap(cutoff,'99','R15','F')],['推 30bb',gap(cutoff,'99','RAI','F')]
    ],'CO 全下只要再投入 28bb，比大盲少投入 1bb。這裡也多了一個有競爭力的平跟選項。',['call','raise','jam'],'bb')},
    {title:'CO 推回去，打掉 BTN 的哪兩張高牌？',paragraphs:[
      '看一手 KQs。你在 CO 跟到 7.5bb，BTN 拿 KQs 約 56% 會跟進來，還有約 42% 直接推。也就是說，幾乎每次都得想辦法贏過他。',
      '如果你改成直接推，這次 KQs 每次都會棄牌。只把 99 和 KQs 拿來單挑，KQs 平均可以分到 47.32% 的底池。讓它棄牌，等於打掉一手幾乎和你各占一半權益的牌。',
      '不過，小盲還沒決定要不要跟。讓 KQs 棄牌的好處，還要和小盲拿 AA、KK 跟你打光的代價一起比較。這也是為什麼光看這一組對抗，不能斷定 CO 拿 99 一定要推。'
    ],chart:chart('CO 跟注或全下，BTN 拿 KQs 怎麼打？',()=>[
      ['CO 跟，BTN 跟',rate(nextFlat,'C','KQs')],['CO 跟，BTN 推',rate(nextFlat,'RAI','KQs')],
      ['CO 推，BTN 跟',rate(nextJam,'C','KQs')],['CO 推，BTN 棄',rate(nextJam,'F','KQs')]
    ],'CO 跟注那兩列另有約 2% 加到 15bb，極少棄牌。',['call','jam','call','fold'])},
    {title:'輪到 BTN 時，還剩幾組 99？',paragraphs:[
      'BTN 第一次看到 CO 開池，拿 99 有約 54% 加到 5.5bb、24% 直接推、21% 平跟。最初六組 99，走到現在只剩約 1.28 組。',
      '換成 55，第一次有 98.51% 平跟，到了這裡仍有將近六組。就算看到 99 每次都跟，也要先確定那個「每次」指的是哪一批牌。'
    ],chart:chart('BTN 先平跟，等前面兩家棄牌才面對 7.5bb，還剩幾組？',()=>byHand(
      ['55','88','99'],h=>round(nodes[button].hands[h].reach)
    ),'算的是 BTN 自己走這條線留下的組數。前面三家真的照這樣行動的機率另計。',null,' 組')},
    {title:'同樣補 5.5bb，這次能確定單挑',paragraphs:[
      '到了 BTN，只要你跟，大盲和 CO 留在底池裡的 3bb 就不會再增加。下一張牌一定是翻牌，你和小盲都還有 22.5bb。',
      '大盲和 CO 都已經棄牌。即使你推，也只能讓小盲棄牌。反過來看，平跟可以讓小盲那些還沒成對的牌繼續打。你拿 99，只看對小盲加到 7.5bb 的範圍，攤牌權益約 48%。',
      'BTN 跟注比全下多賺 0.281bb。拿旁邊的 77 比，跟和推只差不到 0.007bb。即使位置一樣，讓對手現在棄牌值多少，每手牌也不同。'
    ],chart:chart('BTN 拿中口袋對，推 30bb 減去跟注的 EV',()=>byHand(
      ['66','77','88','99'],h=>gap(button,h,'RAI','C')
    ),'數值越低，放棄平跟的代價越大。即使 77 有七成多選擇全下，EV 仍非常接近。',null,'bb')},
    {title:'那兩張 9，剛好擋掉了什麼？',paragraphs:[
      '用 88 做對照。小盲拿 A9o 約四成會加到 7.5bb。你拿 88，他有 12 組 A9o 可以這麼打，加權後是 4.90 組。你拿 99，兩張 9 讓它先少掉一半，剩 2.45 組。',
      '小盲的 AA 和 KK 卻各有六組。從 88 換到 99，這兩手合計占他加注範圍的比例，從約 31% 增到 33%。只看阻擋效應，99 其實不太適合指望對手手裡剛好是 A9o。',
      '可是只要真的碰上 A9o，88 要躲 A 和 9，99 大多只怕 A。從合法的花色組合裡抽樣，再發五張公牌，兩手對 A9o 的底池權益分別約為 57% 和 70%。把牌留到翻後打的價值、現在打掉兩張高牌的好處，以及自己擋掉哪些牌，會一起變。'
    ],chart:chart('小盲加到 7.5bb 的組數，換掉 BTN 的兩張底牌再數一次',()=>
      ['A9o','AA'].flatMap(h=>['88','99'].map(pair=>['拿 '+pair+'，看 '+h,round(combinations(small,'R7.5',[h],pair),2)])),
      '只扣掉 BTN 手上的牌。這項比較用來辨認阻擋牌，沒有替另外兩家的棄牌指定底牌。',null,' 組')}
  ],
  transfer:'BTN 跟注就能單挑，55 是否也比 CO 更常跟？',
  resolution:'剛好相反。CO 的 55 跟注約 47%，跟比棄多 0.029bb。BTN 只剩約 0.7% 跟注，跟比棄少 0.140bb。用行動順序可以說明兩家有哪些選擇，不能替每一手牌決定答案。',
  rule:'遇到 squeeze，先看自己能不能平跟、跟完還有誰能推。換手牌時，從最早那次開池或平跟重數組合，再比當下推、跟、棄的 EV。'
};

const gapPairs=['55','66'];
const pairDecisions=read=>gapPairs.flatMap(h=>[cutoff,button].map(id=>[nodes[id].actor+' '+h,read(id,h)]));
const raisedAgainst=h=>versus(small,h,'R7.5');
function topPairs(id){
  const seen=Object.keys(nodes[id].hands);
  return percent(combinations(id,'C',seen.filter(h=>['AA','KK','QQ'].includes(h)))/
    combinations(id,'C',seen));
}

const fives={
  id:'squeeze-return-fives',title:'跟完就能單挑，為什麼 BTN 反而比 CO 更常棄 55？',
  focus:'55',holding:'5s5h',tags:[...field,'55','66','阻擋效應'],
  nodeIds:[button,cutoff,small,original,big],focusByNode:{[small]:'66',[big]:'66'},
  intro:'你在 BTN 拿 5♠️5❤️。對稱碼量 30bb，CO 開到 2bb，你跟注，小盲加到 7.5bb，大盲和 CO 都棄牌。底池裡已經有 13.5bb，再跟 5.5bb 就一定能和小盲單挑，而且翻後有位置。',
  question:'剛才 CO 也只要補 5.5bb。要是他跟，你還能從後面再推，讓 CO 再決定一次要不要打光。那麼同樣拿 55，誰更常跟？',
  feedback:'CO 接近一半跟注，輪到 BTN 卻幾乎每次都棄。先確認這兩個「跟」各自在和哪個動作競爭，再把一對 5 換成一對 6，你會看到另一件有趣的事。',
  sections:[
    {title:'先看 55，再往上移一格',paragraphs:[
      '先把小盲的尺寸固定在 7.5bb。第一輪你坐 CO，大盲已經棄牌，BTN 還在。第二輪你坐 BTN，前面兩家都已經棄牌。兩輪都是從你補 5.5bb 的那一步看。',
      '55 在 CO 跟了 47%，到 BTN 連 1% 都不到。換成 66，CO 的平跟也不到 1%，BTN 卻跟了六成左右。難道 CO 寧可拿 55 防守，碰到 66 反而覺得不夠強？',
      '回頭看 CO 的其他選項，答案就出來了。55 沒跟的部分拿去棄牌，66 沒跟的部分幾乎都拿去全下。所以要對照的兩格，是 CO 的 66 和 BTN 的 55。'
    ],chart:chart('小盲加到 7.5bb，輪到這家時有多常平跟？',()=>
      pairDecisions((id,h)=>rate(id,'C',h)),
      'CO 的 66 有約 99% 直接推。BTN 的 55 有約 99% 棄牌。只看跟注率會把這兩手放在一起。','call')},
    {title:'在門檻附近，先比跟和棄',paragraphs:[
      '分別坐 CO 和 BTN，各拿一次 55。先只比較跟和棄。CO 跟注多賺 0.029bb，BTN 跟注少賺 0.140bb。從接近一半跟注到幾乎全棄，兩個跟注的 EV 只隔了約 0.17bb。',
      '換成 66 以後，兩家的跟注 EV 也只差約 0.21bb。這次兩邊都比棄牌多賺至少 0.85bb。差距比上一組還大，卻不會改變兩家都願意繼續玩的結論。',
      '如果看到同一手牌在兩張範圍圖上的顏色差很多，可以先看跟和棄是不是剛好落在零的兩邊。頻率變很多，有時候是因為其中一個動作本來就在打平附近。'
    ],chart:chart('把各自棄牌的 EV 當成零，補 5.5bb 能多賺多少？',()=>
      pairDecisions((id,h)=>gap(id,h,'C','F')),
      '先確定 66 跟注有利可圖，下一步才比較跟注和全下。','call','bb')},
    {title:'同樣是跟 5.5bb，小盲會看到兩種不同的範圍',paragraphs:[
      'CO 原本拿到 AA 會先開池。面對小盲加注，還有約 57% 選擇跟注，光是 AA 就留了約 3.41 組。BTN 第一次遇到 CO 開池，卻已經把幾乎全部的 AA 拿去 3bet 了。',
      '把各自留下來跟注的牌攤開。CO 跟到 7.5bb 的牌，約六組裡有一組是 QQ 以上。換成 BTN，能逐手核對的範圍裡，只剩不到 1% 是這些牌。小盲面對的兩個跟注範圍，強牌比例差很多。',
      '這也是為什麼不能只算 5.5 除以 19 就說兩家一樣好跟。CO 跟了還可能被 BTN 加注，但他願意補 5.5bb 的牌也保留了比較多 QQ 以上的強牌。單看翻前解，還無法把差的 0.17bb 全歸給其中一項。'
    ],chart:chart('各自跟到 7.5bb 的牌，QQ、KK 和 AA 合計占多少？',()=>
      [cutoff,button].map(id=>[nodes[id].actor,topPairs(id)]),
      '每家都用自己的跟注組數作分母，按前一步留下的組數加權。只列有逐手明細的組合，極低頻的牌可能有尾差。')},
    {title:'再回頭找，55 跟 66 到底差在哪裡？',paragraphs:[
      '先不換座位。小盲拿 55，約 31% 加到 7.5bb。拿 66，約 20% 用這個尺寸。這兩手都比 77、88、99 更常出現在這條線上，因為後面三手幾乎都直接推。',
      '你拿一對 5，小盲原本六組 55 只剩一組，乘上加注頻率，剩約 0.31 組。可是能把你壓住的 66 還有 1.17 組。',
      '換你拿一對 6，現在小盲的 55 有完整六組可以選，加權後約 1.87 組。你拿 55 時，對手剩下的那一組 55 多半和你平分。你拿 66 時，卻能領先他全部的 55。'
    ],chart:chart('只換自己的口袋對，小盲加到 7.5bb 的範圍裡各剩幾組？',()=>
      gapPairs.flatMap(pair=>gapPairs.map(h=>[pair+' 對 '+h,round(combinations(small,'R7.5',[h],pair),2)])),
      '前面是自己的牌，後面是小盲的牌。對角線的兩種情況都只剩一組同點數口袋對可以被選進來。',null,' 組')},
    {title:'多出一組小對子，和多出一組高牌一樣嗎？',paragraphs:[
      '拿 55 對小盲的 66，攤牌權益只有 19% 左右。反過來拿 66 對 55，權益有八成。你希望對方繼續玩的這一小段，兩邊的位置完全對調。',
      '如果對方是 KJs，多一個點數的好處就小很多。5 和 6 都比他兩張底牌小，兩手打起來都接近五五波。這也是為什麼要先認出小盲到底拿哪些牌加注。'
    ],chart:chart('固定小盲一手牌，55 和 66 各有多少攤牌權益？',()=>
      [['55','66'],['66','55'],['55','KJs'],['66','KJs']].map(([h,v])=>
        [h+' 對 '+v,percent(raisedAgainst(h).kept.find(r=>r.name===v).eq)]),
      '這裡平均同牌型的合法花色組合，直接發完五張公共牌，平分也算在內。')},
    {title:'把小盲的 55、66 一起拿掉，再算一次',paragraphs:[
      '先把小盲加到 7.5bb 的牌全放回來。自己拿 55 和 66 的攤牌權益差約 3.08 個百分點。想知道剛才那幾組小對子能解釋多少，可以做個簡單的試算。',
      '暫時把小盲的 55 和 66 拿掉。其他牌保留原來的相對比例。現在兩手只差約 0.49 個百分點。仔細看變化的方向，55 少遇到壓住自己的牌，權益上升。66 少遇到自己壓得住的牌，權益反而下降。',
      '這個試算只回答小盲的範圍怎麼影響攤牌權益。它沒有讓兩家重新求解，也沒有計入剛才 CO 和 BTN 各自能實現多少權益。'
    ],chart:chart('遇到同一個 7.5bb，拿掉這兩手之前和之後',()=>
      [false,true].flatMap(remove=>gapPairs.map(h=>[(remove?'拿掉後 ':'原範圍 ')+h,
        remove?equityWithout(raisedAgainst(h),gapPairs):percent(raisedAgainst(h).eq)])),
      '只看自己和小盲單挑。這一步可以驗證這兩手口袋對的權益差距從哪裡來，還不能拿來選跟注或推。')},
    {title:'把全下放回來，哪一手該推？',paragraphs:[
      'CO 的 66 推比跟多賺 0.11bb。到了 BTN，兩個動作只差約 0.02bb。混合的動作只差這麼一點，還要考慮 solver 的收斂誤差。',
      '55 在兩個位置推都明顯不如跟。到了 BTN，連跟也輸給棄牌。CO 的 66 和 BTN 的 55，雖然跟注率都不到 1%，前者幾乎都推，後者幾乎都棄。'
    ],chart:chart('同樣面對 7.5bb，推 30bb 比跟注多賺多少？',()=>
      pairDecisions((id,h)=>gap(id,h,'RAI','C')),
      '先用跟注減棄牌，找出還能繼續的牌。再用全下減跟注，檢查有沒有更好的打法。',null,'bb')}
  ],
  transfer:'假設小盲把 55、66 都改拿去直接推，還能從這一手學到「66 明顯比 55 好很多」嗎？',
  resolution:'這個尺寸少掉了讓 66 特別有利的幾組牌。剩下的範圍會讓兩手攤牌權益很接近。至於跟注的 EV 是否也靠近，還得看新的後續策略。',
  rule:'看到相鄰的兩個口袋對突然換打法，先分辨少跟的部分是改推還是改棄。再數一次對手範圍裡比自己大一對和小一對的牌。'
};

const routesForSmall=[flat,bb,raise,jam,smallBack,behindJam,lastCall];
const jackHand='QJs';
const queensAndKings=['QJs','KTs','AA'];
const bySqueeze=(hands,read)=>hands.flatMap(h=>[
  ['先加到 6bb '+h,read(behindJam,h)],['直接推 '+h,read(lastCall,h)]
]);
const queenJack={
  id:'squeeze-return-queen-jack',title:'小盲平跟 QJs，前面兩家都全下反而能跟？',
  focus:jackHand,holding:'QsJs',tags:[...tags,'QJs','QJo','KTs','多人全下'],
  nodeIds:[lastCall,...routesForSmall.slice(0,-1)],focusByNode:{[bb]:'AA',[raise]:'AA',[jam]:'KTs'},
  intro:'8 人桌，對稱碼量 20bb。BTN 開到 2bb，你在小盲拿 Q♠️J♠️ 跟注。大盲直接全下 20bb，BTN 也跟了。現在底池有 43bb，你還有 18bb。',
  question:'如果大盲只加到 6bb，換成 BTN 推 20bb，你一樣要補 18bb。哪一桌比較想跟？',
  feedback:'兩家都已經全下那桌，QJs 每次都跟。大盲加到 6bb、BTN 再推，你反而每次都棄牌。兩桌都要補 18bb，差在已經有多少籌碼進到底池，還有誰願意拿什麼牌把剩下的籌碼放進去。',
  sections:[
    {title:'第一步，小盲原本有哪些牌可以平跟？',paragraphs:[
      '20bb，BTN 開池後，小盲只拿不到 5% 的起手牌平跟。你會在裡面看到 K9s、QJs，也會看到 AA。KK 在這裡每次都推，反而沒跟進來。',
      '尤其要注意 KTs。翻前拿到四組 KTs，只有 6% 平跟，換算後剩 0.24 組。待會如果看到這手牌每次都跟注全下，記得它一開始就很少走到這一步。',
      'QJs 不一樣。它一半平跟，一半直接推。跟進來的兩組如果都棄掉，對整個範圍的影響比 0.24 組大得多。'
    ],chart:chart('BTN 開到 2bb，小盲拿這四手牌有多常平跟？',
      ()=>byHand(['QJs','QJo','KTs','AA'],h=>rate(flat,'C',h)),
      '這時還不知道大盲會怎麼做。每列只看該手牌的平跟頻率。','call')},
    {title:'多一個人跟注，為什麼反而便宜？',paragraphs:[
      '先看大盲直接推，BTN 已經跟注的情況。你再放 18bb，最後底池是 61bb。18 除以 61，大約 29.5%。輪到小盲就結束了，跟注一定是三家攤牌。',
      '如果大盲只加到 6bb，BTN 再推，現在底池只有 29bb。你跟了，大盲要是棄牌，最後是兩家爭 47bb，要有約 38.3% 的勝率才夠。大盲如果也跟，底池才回到 61bb。這兩種結果，還會遇到不同強度的牌。',
      '所以你不能先假設大盲一定會棄牌，把他已經放進去的 6bb 全當成額外的獎勵。尤其是大盲有機會拿什麼牌跟到最後？'
    ],chart:chart('BTN 已經打光，小盲拿這三手牌有多常跟？',
      ()=>bySqueeze(queensAndKings,(id,h)=>rate(id,'C',h)),
      '每兩列固定小盲的牌。第一列大盲先加到 6bb、BTN 推，第二列大盲先推、BTN 跟。','call')},
    {title:'大盲把最好的牌放在哪一個尺寸？',paragraphs:[
      '把自己固定在 QJs。大盲用來加到 6bb 的範圍，扣掉你手上的牌後約有 26 組。六組 AA 全都在裡面。還有約 3.2 組 AKs 和 1.7 組 KK。這些牌很有理由讓 BTN 或小盲再推一次。',
      '換成大盲直接全下，六組 AA 一組都不剩。AKs 也只剩 0.78 組。可是十二組 AKo 還在，QQ、JJ 也很常直接推。直接推的範圍裡依然有很多好牌，只是大盲拿來推的牌多得多，扣掉 QJs 後有約 276 組。',
      '這兩個範圍的頂端差很多，卻不代表你對大盲直接推的範圍一定有更高的單挑勝率。因為加到 6bb 也會有 JTo 這些你很想遇到的牌。重點是面對兩家打光，這些較弱的牌能不能繼續。'
    ],chart:chart('大盲分別有多少組 AA、AKs、AKo 放進兩個尺寸？',
      ()=>['AA','AKs','AKo'].flatMap(h=>['R6','RAI'].map(c=>[h+(c==='R6'?' 加到 6bb':' 直接推'),round(combinations(bb,c,[h],jackHand),2)])),
      '先只扣小盲的 QJs。這一張表停在大盲第一次加注，還沒算進 BTN 怎麼回應。',['raise','jam','raise','jam','raise','jam'],' 組')},
    {title:'那 BTN 推和跟，對 QJs 有多大差別？',paragraphs:[
      '大盲加到 6bb，BTN 會拿約 27% 的開池範圍推回去。大盲直接推，BTN 則拿開池範圍的 37% 跟。再扣掉你手上的 QJs，兩個範圍分別約有 117 組和 160 組。',
      '先暫時把大盲的牌拿掉，分別只對上 BTN 這兩段範圍，QJs 的勝率都在 39% 到 40%。所以不適合把兩個決定的差距全歸因於 BTN 推回去的牌特別強。',
      '光看第一個 39%，會以為已經高過剛才的 38.3%，可以跟了。可是 38.3% 有個前提，大盲得先棄牌。你現在還不知道大盲會怎麼選。即使他棄牌，手裡那兩張牌也不會回到牌堆，前面的單挑試算沒有算到這一點。因此不能拿這個簡化的勝率直接做決定。'
    ],chart:chart('假設只跟 BTN 單挑，QJs 對這兩段範圍的 equity 是多少？',()=>[
      ['BTN 再推',percent(versus(raise,jackHand,'RAI').eq)],
      ['BTN 跟全下',percent(versus(jam,jackHand,'C').eq)]
    ],'逐手扣掉小盲的 QJs，再按 BTN 走到這個行動的頻率加權。未加入大盲底牌，不能當成三家勝率。')},
    {title:'都已經全下，把 QJs 的花色拆開試一次',paragraphs:[
      '回到跟完就是 61bb 的那一桌。QJs 跟注比棄牌多約 1.53bb。假設這 18bb 是你唯一還要付出的成本，平均分回來的就有 19.53bb。19.53 除以 61，約是 32%。',
      '換 QJo，跟注反而少了約 0.42bb。同樣換算，平均分到約 28.8% 的底池，剛好低於 29.5% 的門檻。點數一樣，兩個花色牽涉到對方還能拿哪些組合，以及自己能不能用兩張底牌做成同花。',
      '再看 KTs 和 K9s。KTs 每次都跟，K9s 約 9% 跟注，跟注和棄牌只差 0.04bb 左右。別忘了第一張圖，KTs 只留下 0.24 組，K9s 卻留了約 3.4 組。兩手最後跟進去的組合數反而很接近。'
    ],chart:chart('大盲全下、BTN 跟注。小盲再跟 18bb，比棄牌多多少 EV？',
      ()=>value(lastCall,['QJs','QJo','KTs','K9s']),
      '這裡用三家原解。文中的底池份額由跟注 EV 反推，是近似值，沒有把兩個單挑勝率相乘。','call','bb')},
    {title:'回頭檢查跟注以後還有誰能選',paragraphs:[
      '現在才把兩桌放在一起。你拿 QJs，對大盲直接推、BTN 跟的情況，跟注還能多贏 1.53bb。大盲加到 6bb、BTN 推，跟注卻比棄牌少約 1.23bb。KTs 也有同樣的變化。',
      '兩家都打光那桌，你可以確定自己有機會贏到兩份 20bb。另一桌，大盲有權拿弱牌棄掉、拿強牌繼續。那 14bb 只有在他自己願意跟的時候，才會進到底池。'
    ],chart:chart('大盲先加到 6bb 或直接推，小盲跟 18bb 比棄牌多多少 EV？',
      ()=>bySqueeze(['QJs','KTs'],(id,h)=>gap(id,h,'C','F')),
      '每手牌的第一列，大盲還可以決定要不要跟。第二列則是跟了就三家攤牌。','call','bb')}
  ],
  transfer:'如果聽到前面兩家都打光就想把 QJs 棄掉，第一個要重算的數字是什麼？',
  resolution:'先算自己還缺多少，除以跟注後能爭取的底池。這桌是 18 除以 61。第二步才是看兩家有多少 AA、AK、AQ，還有多少中小口袋對和你能競爭的高張。',
  rule:'多一家願意跟注，通常會讓你分到的比例下降，也會讓底池變大。先分清楚已經放進去的籌碼，和還要看對手底牌才可能進來的籌碼。'
};

const backJam={
  id:'squeeze-return-ace-eight',title:'大盲加到 6bb，BTN 跟了。小盲怎麼拿 A8o 再推，K9s 卻先放掉？',
  focus:'A8o',holding:'As8d',tags:[...tags,'A8o','K9s','回推','阻擋效應'],
  nodeIds:[smallBack,flat,bb,raise,behindJam,single,threeWay],focusByNode:{
    [bb]:'AA',[raise]:'AA',[single]:'KQo',[threeWay]:'KQo'
  },
  intro:'8 人桌，對稱碼量 20bb。BTN 開到 2bb，你在小盲拿 A♠️8🔷 跟注。大盲加到 6bb，BTN 又跟注。底池已經有 15bb，你只要再補 4bb 就能看翻牌。',
  question:'同一手 A8o，第一次面對 BTN 開池已經選擇跟注。現在為什麼反而願意把剩下 18bb 全推進去？',
  feedback:'關鍵在 BTN 的第二次選擇。他有些好牌直接推了，有些比較弱的牌剛剛多放了 4bb。可是不能看到他只跟就認為他沒有 AA。這一桌大盲和 BTN 兩家，都可能在等你再推一次。',
  sections:[
    {title:'小盲花 4bb 就能看翻牌，跟注卻很少',paragraphs:[
      '先把 A8o 蓋起來看整個範圍。小盲遇到這個 6bb，約 85% 棄牌。剩下願意繼續的牌裡，直接推比跟注還多。',
      '假設你跟注，底池 19bb，三家各有 14bb。以後還能下注的籌碼，已經比底池少。翻牌輪到你第一個行動，如果先過牌，還要看大盲跟 BTN 兩個人怎麼做。',
      '現在推，兩個人都棄牌，你直接贏 15bb。這個數字值得注意。第一輪 BTN 開到 2bb，輪到小盲時底池只有 4.5bb。現在兩家都棄牌能贏到的籌碼，是第一輪的三倍多。'
    ],chart:chart('小盲第一次已經平跟。大盲加到 6bb、BTN 跟注後，小盲怎麼選？',
      ()=>[['棄牌',rate(smallBack,'F')],['再跟 4bb',rate(smallBack,'C')],['全下 20bb',rate(smallBack,'RAI')]],
      '分母只算小盲一開始平跟的範圍。',['fold','call','jam'])},
    {title:'先把原本就會慢打的 AA 放進去',paragraphs:[
      '小盲面對 BTN 開池，六組 AA 有 48% 先跟。到了這一步，那 2.88 組全部推。找出這幾組以後，再來看誰能跟它一起推。',
      '你會看到兩類很不同的牌。一組是 QJs、KTs，跟注很賺，也會推。另一手是 A8o，在這個決定有約 95% 全下。反而是原本每四組有 3.4 組會平跟進來的 K9s，沒有拿來推。',
      '碰到這種分配，光靠「同花牌比較好打翻後」，很難把這幾手分清楚。QJs、KTs 也都有同花的好處。先找出 A8o 能打掉哪些牌，以及它被跟注的時候，少遇到哪些最難打的組合。'
    ],chart:chart('大盲加注、BTN 跟注。小盲留下的這五手有多常推？',
      ()=>byHand(['AA','A8o','QJs','KTs','K9s'],h=>rate(smallBack,'RAI',h)),
      'A8o 面對最早的開池只有約兩成先跟，圖中約 95% 是走到第二次決定才算。','jam')},
    {title:'同一張 A，兩家的 AA 都從六組變成三組',paragraphs:[
      '先看大盲。他每次拿 AA 都加到 6bb，沒有直接推。再看 BTN。他拿 AA 被大盲加注，每次都只跟。這兩家的 AA 不但沒走，在各自範圍裡還保留得很完整。',
      '你拿 K9s，從你的角度，大盲可能拿到六組 AA，BTN 也有六組可以拿。你拿 A♠️8🔷，他們各自只剩三組。這是把同一張牌放進兩個範圍各檢查一次，不能把兩個三組相加就當成遇到 AA 的機會。',
      '把這個效果和 KK 分開看。K9s 的確擋到 KK，可是大盲的 KK 只有 29% 加到 6bb，BTN 的 KK 只有約三分之一會跟這一注。拿一張 K 能擋到的 KK，早在前面兩個決定就少了一大半。'
    ],chart:chart('小盲從 K9s 換成 A8o，兩家走到這一步的 AA 各剩幾組？',
      ()=>[[bb,'R6','大盲'],[raise,'C','BTN']].flatMap(([id,c,pos])=>
        ['K9s','A8o'].map(h=>[pos+' 遇到 '+h,round(combinations(id,c,['AA'],h))])),
      '固定小盲一手牌，分別數另外兩家有幾種 AA。還沒指定另一位對手的牌。',null,' 組')},
    {title:'BTN 多跟這 4bb，哪些牌留了下來？',paragraphs:[
      'BTN 拿 AK、QQ 和 JJ，面對 6bb 都直接推。這些牌已經不在他的跟注範圍裡。換成 K9s，他每次都跟。扣掉你手上的 A8o，跟注範圍裡還有約五組 KQo、將近七組 QJo 和五組 A5o。',
      '先把大盲移開，單獨拿 A8o 去對 BTN 這些跟注的牌，還有約 52% 的 equity。換成 BTN 直接推的範圍，A8o 只剩約 34%。一方面你有機會讓兩張高牌放棄反超，另一方面你也擋住會跟你打光的 AA。',
      '這個比較只說明 BTN 面對大盲加注，選擇跟注或推牌，會留下哪些牌。兩家都還能再決定，不能把 52% 當成小盲推了以後被跟注的勝率。'
    ],chart:chart('只對上 BTN 一家，A8o 面對他跟到 6bb 與再推的範圍各有多少 equity？',()=>[
      ['BTN 跟到 6bb',percent(versus(raise,'A8o','C').eq)],['BTN 全下',percent(versus(raise,'A8o','RAI').eq)]
    ],'固定小盲拿 A8o，再看 BTN。這不是三家攤牌的計算。')},
    {title:'拿 A8o 推，真的打得掉兩張高牌嗎？',paragraphs:[
      '先看大盲棄牌的情況。BTN 拿 QJo 會棄，KQo 卻幾乎都跟。對上你的 A8o，QJo 如果能攤牌，單挑還有約 43% 的權益。讓這手牌棄牌，等於不給它靠 Q、J 反超的機會。',
      '可是推也打不掉所有高牌。除了 KQo，QTs 也幾乎都跟。只有當大盲決定也跟到底，BTN 看到兩家都願意打光，才會把這兩手都棄掉。這時你還得贏過大盲。',
      '所以看見一手牌能讓 BTN 棄牌，別忘了回頭看是誰先讓他改變主意。要直接贏那 15bb，得大盲和 BTN 都棄牌。'
    ],chart:chart('小盲全下，BTN 已經跟到 6bb 的牌有多常再跟？',()=>
      [single,threeWay].flatMap(id=>['QJo','KQo','QTs'].map(h=>[
        (id===single?'大盲棄 ':'大盲跟 ')+h,rate(id,'C',h)
      ])),'上三列剩下 BTN 和小盲。下三列大盲先跟了，BTN 要決定是否打三家。','call')},
    {title:'從跟注換成全下，這 14bb 值得多放嗎？',paragraphs:[
      '跟注只要補 4bb，直接推則是把剩下 18bb 都放進去。差了 14bb。原解把後面兩家可能的回應都算進去，A8o 跟注比棄牌多 0.224bb，推比棄牌多 0.304bb。',
      'K9s 跟注和棄牌非常接近，推卻比棄牌少了 0.417bb。這手還是有約四分之一會跟。遇到現場這個決定，可以先把 K9s 和 A8o 分成兩類。一手偶爾跟著看翻牌，另一手比較想讓兩家現在就決定要不要打光。'
    ],chart:chart('小盲拿 A8o、K9s，再跟和直接推分別比棄牌多多少？',()=>
      ['A8o','K9s'].flatMap(h=>[[h+' 跟注',gap(smallBack,h,'C','F')],[h+' 全下',gap(smallBack,h,'RAI','F')]]),
      '比較的是原解的平均結果，跟注還有翻後決定。',['call','jam','call','jam'],'bb')},
    {title:'哪一種牌不用花太多時間分跟注和推？',paragraphs:[
      '你拿 QJs 或 KTs，兩種打法都比棄牌多賺不少。雖然 KTs 這裡有將近八成推，跟注 EV 反而高出約 0.013bb。QJs 也有類似的現象。混合策略的微小差距可能受收斂誤差影響。',
      '如果只打算先記兩個調整，拿 K9s 別把偶爾跟注變成直接推。拿 QJs 和 KTs，則要留意前面的 BTN 到底只是跟注，還是已經推了。BTN 如果再推，小盲這兩手都棄。硬跟下去，QJs 比棄牌少賺 1.228bb，KTs 少賺 1.69bb。'
    ],chart:chart('固定 BTN 只跟注。小盲的兩手同花大牌各有多少 EV？',()=>
      ['QJs','KTs'].flatMap(h=>[[h+' 跟注',gap(smallBack,h,'C','F')],[h+' 全下',gap(smallBack,h,'RAI','F')]]),
      '兩個行動都以當下棄牌為基準。',['call','jam','call','jam'],'bb')}
  ],
  transfer:'如果 BTN 看到大盲加到 6bb，直接推 20bb，還會想拿 A8o 跟嗎？',
  resolution:'A8o 直接棄牌。跟注比棄牌少約 3.26bb。你已經沒有機會讓 BTN 棄牌，還得面對一個可以挑牌跟進來的大盲。',
  rule:'先找開池者跟注後還有多少原本就打算跟到底的牌，再看自己的阻擋效果。最後記得問，自己推了，前面兩家都還有機會棄牌嗎？'
};

export const squeezeReturns=[kingEight,nines,fives,queenJack,backJam];
