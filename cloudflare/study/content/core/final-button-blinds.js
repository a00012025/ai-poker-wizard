import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {classes,handFrequency} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {ev,edges} from './final-figures.js';
import {versus,equityWithout,percent} from './defence-ranges.js';

function replies(table,shove){
  const id='ft-'+table+'-BTN-';
  const small={sb:id+'SB-R2',bb:id+'BB-R2'};
  return shove?{...small,sbCall:id+'SB-'+shove,bbCall:id+'BB-'+shove}:small;
}

const a=replies(17214,'R25'),b=replies(17213,'R25'),c=replies(1334);
const chip15=replies(7941,'RAI'),chip20=replies(7949,'RAI');
const first='f17214-BTN',second='f17213-BTN';
const tags=['千人賽','非對稱碼量','BTN','SB','BB','Chip EV','25bb','防守'];

// Weight the hands by their actual re-shove mass. The second decision only
// classifies each hand. Its reach and the opener's frequency do not enter.
function neverCallShare(id,againstJam){
  const open=nodes[id],jam=nodes[againstJam];
  const push=open.actions.findIndex(a=>a.jam),call=jam.actions.findIndex(a=>a.code==='C');
  let total=0,fold=0;
  for(const hand of classes){
    const mass=comboWeight(hand,open.hands[hand],push);
    total+=mass;
    if(handFrequency(hand,jam.hands[hand])[call]===0)fold+=mass;
  }
  return percent(fold/total);
}

const blinds={
  slug:'button-blinds',focus:'A8o',tags:[...tags,'A8o','A5s','KJs','44','T9s','3bet','反推'],
  nodeIds:[b.sb,b.bb,chip20.sb,chip20.bb,a.sb,a.bb,c.sb,c.bb,a.sbCall,b.sbCall,a.bbCall,b.bbCall],
  focusByNode:{[a.sb]:'44',[c.sb]:'44',[a.bb]:'T9s',[c.bb]:'T9s',
    [a.sbCall]:'44',[b.sbCall]:'44',[a.bbCall]:'44',[b.bbCall]:'44'},
  rotation:{id:'t17213',hero:6,villain:5,metric:'rp'},
  strategyStudy:'strategy/t17213/6/5/SB-BTN/A8o/raise',
  title:'BTN 開到 2bb，為什麼小盲的 A8o 不推了，44 卻全部直接推？',
  aim:'比較兩盲平跟的價值，再看小盲從 15bb 到 30bb，哪些牌改用小尺寸 3bet，哪些還是直接推',
  holding:'As8d',
  intro:'千人賽剩八人。BTN 有 25bb，前面五家棄牌到他，開到 2bb。你在小盲有 20bb，拿 A♠️8🔷，後面的大盲有 45bb。只看 Chip EV，這手牌幾乎每次都反推。換成決賽桌，居然一次都不推。',
  question:'同一副牌換到大盲，小盲已經棄牌，還得棄牌嗎？',
  feedback:'大盲每次都跟。小盲大約七成棄牌，剩下三成加到 5bb。同樣面對 2bb，兩個位置拿到的價格不同，還差了一個有機會反擊的人。',
  sections:[
    {
      title:'從小盲平跟，要先過哪一關？',
      paragraphs:[
        '輪到小盲，池裡有 4.5bb。你再補 1.5bb，假設大盲棄牌，底池有 6bb。先忽略翻後的下注和獎金，只看攤牌，得拿回四分之一。大盲則只需要再補 1bb，就能爭 5.5bb，門檻約 18%。',
        '小盲還有個問題。補完 1.5bb，大盲可以再加注。即使他只跟，小盲拿一手不同花的弱 A，翻後也得在三個人裡第一個行動。輪到大盲平跟，翻前就結束了。'
      ],
      chart:chart('BTN 開到 2bb，小盲和大盲各有多少牌選擇平跟？',()=>[
        ['SB・Chip EV',rate(chip20.sb,'C')],['SB・決賽桌',rate(b.sb,'C')],
        ['BB・Chip EV',rate(chip20.bb,'C')],['BB・決賽桌',rate(b.bb,'C')]
      ],'大盲的數字都限定小盲已棄牌。打到決賽桌，兩盲都減少平跟，但大盲還留著超過一半的手牌在這條路上。','call')
    },
    {
      title:'一張 A 可以拿來加注，值得推 20bb 嗎？',
      paragraphs:[
        '你拿 A8o，對方的 AA 從六組剩三組，AK 從 16 組剩 12 組。少碰到一些強牌，會讓加注比較有吸引力。可是你也擋到 A6o 這種 BTN 開得進來、未必願意打光的牌。',
        '先只看小盲。Chip EV 拿 A8o 反推約 99.8%。到了決賽桌，直接推的 EV 比棄牌低，平跟也一樣。加到 5bb 卻能跟棄牌打平。遇到大盲再推，還可以放掉這手，留下 15bb。'
      ],
      chart:chart('決賽桌小盲拿 A8o，三個打法各比棄牌多多少 EV？',()=>[
        ['補到 2bb',gap(b.sb,'A8o','C','F')],['加到 5bb',gap(b.sb,'A8o','R5','F')],
        ['推 20bb',gap(b.sb,'A8o','R20','F')]
      ],'加到 5bb 只多 0.00001，實戰優先避免拿這手直接全下。小尺寸裡也有 AA 和 KK，這兩手都全加到 5bb。',['call','raise','jam'],ev)
    },
    {
      title:'把小盲從最短碼換成能淘汰 BTN 的人',
      paragraphs:[
        '用同一批籌碼重新排座位，固定 BTN 25bb、BB 45bb。第一桌小盲是 15bb，第二桌是 20bb，第三桌是 30bb。三桌都面對 BTN 開到 2bb。',
        '小盲總共參與約 19%、18%、17%。光看這三個數字，很容易以為策略差不多。把 3bet 分開就看得出來。小盲 15bb 時，加到 4bb 的不到 2%。到 30bb，加到 5bb 的已經接近 13%。'
      ],
      chart:chart('小盲直接推的頻率',()=>[
        ['15bb',rate(a.sb,'R15')],['20bb',rate(b.sb,'R20')],['30bb',rate(c.sb,'RAI')]
      ],'30bb 小盲推下去，只有 BTN 跟注的話，會退回 5bb。可是後面還有籌碼 45bb 的大盲，只要跟注全下，小盲就得拿整疊籌碼冒險。','jam')
    },
    {
      title:'推得少了，原本拿來推的牌去哪裡？',
      paragraphs:[
        '有些改成非全下 3bet。小盲有 20bb，拿 AJo 每次都推，換成 30bb 卻有約九成加到 5bb。也有些幾乎直接棄牌。拿 44 推，最想看到兩家棄掉能在翻牌反超自己的高牌。現在為了爭同樣的 4.5bb，碰到大盲願意跟時，得再多冒 10bb 的風險。',
        'KJs 卻留在全下裡。它擋到 KK、AK 和 JJ，遇到 AQ 還有兩張不同點數的活牌，另有同花和順子的機會。兩張 4 則幾乎擋不到這些大牌，被更大的口袋對跟注全下時又特別吃虧。'
      ],
      chart:chart('從 20bb 到 30bb，兩手牌各有多常直接推？',()=>[
        ['44・20bb',rate(b.sb,'R20','44')],['44・30bb',rate(c.sb,'RAI','44')],
        ['KJs・20bb',rate(b.sb,'R20','KJs')],['KJs・30bb',rate(c.sb,'RAI','KJs')]
      ],'30bb 的 44 約 99.4% 棄牌。KJs 推比棄牌多約 0.069，平跟多約 0.055。這裡的選擇還得把平跟能賺的那一份算進去。','jam')
    },
    {
      title:'換到大盲，44 推，66 反而跟',
      paragraphs:[
        '回到小盲 20bb 這桌。小盲棄牌，輪到 45bb 的大盲。面對 BTN 的 2bb，最多加到 25bb 就夠了。44 全部直接推，55 大約四成推，66 一次都不推。',
        '拿 66，比 44 多壓住兩種口袋對。BTN 的 44 有 42% 開池，55 幾乎都開池。平跟看到低張翻牌時，還能繼續跟這些小對子打。先把底池推到最大，反而有機會把它們打掉。這個猜想可以先從兩手牌各自放棄平跟的代價來檢查。'
      ],
      chart:chart('大盲加到 25bb 的 EV，減掉平跟 EV',()=>edges(b.bb,'R25',['44','55','66','KQs'],'C'),
        '44 和 66 推出去都比棄牌好。拿全下和平跟比，44 推多約 0.007，66 推反而少約 0.009。55 兩個選項幾乎一樣。','jam',ev)
    },
    {
      title:'同一手 A5s，兩盲都能擋 AA，為什麼只有小盲推？',
      paragraphs:[
        '同樣面對 BTN 開到 2bb，換你拿 A☘️5☘️。坐在小盲，你每次都反推 20bb。坐在大盲，小盲已經棄牌，你每次都補 1bb 平跟。要是 BTN 第一步就推 25bb，這兩個位置拿 A5s 都棄牌。',
        '先在小盲比較全下和平跟，再到大盲做一次。每個位置都把自己當下棄牌的 EV 當成零，分開讀兩組數字。'
      ],
      chart:chart('小盲 20bb 這桌，A5s 平跟或全下各比棄牌多多少 EV？',()=>[
        ['SB 平跟',gap(b.sb,'A5s','C','F')],['SB 推',gap(b.sb,'A5s','R20','F')],
        ['BB 平跟',gap(b.bb,'A5s','C','F')],['BB 推',gap(b.bb,'A5s','R25','F')]
      ],'小盲選推，多約 0.006。大盲選跟，也多約 0.006。兩邊都有阻擋效應，兩邊也都有比棄牌更好的選擇。',['call','jam','call','jam'],ev)
    },
    {
      title:'小盲已經棄牌了，怎麼還會影響大盲？',
      paragraphs:[
        '三桌大盲面對 2bb，反推的比例從 6.18% 增加到 7.84%，最後是 8.47%。拿出 T9s 這一格看，從幾乎全部跟注變成幾乎全部直接推。大盲和 BTN 的碼量、兩人之間的風險溢價，三桌都一樣。',
        'BTN 決定哪些牌只開 2bb 的時候，還不知道小盲會棄牌。前兩桌有部分牌會 open jam，第三桌只要開池就開到 2bb。等輪到大盲，看到的範圍已經不同。其他座位也動過，不能只用小盲多了幾個大盲來解釋。'
      ],
      chart:chart('大盲拿 T9s 加到 25bb 的頻率',()=>[a,b,c].map((t,i)=>
        ['SB '+[15,20,30][i]+'bb',rate(t.bb,'R25','T9s')]),
        '大盲拿 T9s 反推和平跟的 EV 差，三桌都不到 0.004。如果你習慣在小盲 20bb 拿 A8o 每次都反推，先改這個錯誤比較有用。','jam')
    },
    {
      title:'反推裡面，多少牌願意反過來跟注全下？',
      paragraphs:[
        '只看前兩桌，因為只有這兩桌的 BTN 會直接推。先把面對 2bb 時反推的組合列出來。假設某手牌有 12 組、只反推四分之一，這裡就算三組。再查同一手牌碰到 BTN 直接推 25bb 時會不會跟。',
        '小盲 20bb 時，反推約 157 組。裡面約 97 組遇到 BTN 先推一律棄牌，例如 44 和 KJs。約 36 組一定會跟注全下，例如 AQo。其餘約 24 組有時跟注、有時棄牌，例如 88、99 和 AJo。'
      ],
      chart:chart('反推的組合裡，有多少面對 BTN 先推會全部棄牌？',()=>[
        ['SB・15bb',neverCallShare(a.sb,a.sbCall)],['SB・20bb',neverCallShare(b.sb,b.sbCall)],
        ['BB・SB 15bb',neverCallShare(a.bb,a.bbCall)],['BB・SB 20bb',neverCallShare(b.bb,b.bbCall)]
      ],'大盲約八成落在這一邊。不能把這八成都叫詐唬。對手開池跟直接推的範圍不同，44 還能逼掉有勝率的高牌，被跟也有機會贏。')
    }
  ],
  transfer:'如果對手開到 2bb 後，常常跟你的反推打到底，該先檢查哪幾手？',
  resolution:'先看 55、T9s 這類原本平跟也很賺的牌，再看對手多跟的是什麼。多跟兩張高牌，小對子還有得打。多跟的是大對子，情況就差很多。要判斷一個反推有多少價值、多少靠棄牌率，還需要 BTN 面對反推的跟注範圍。',
  rule:'面對開池，先替平跟估價。拿去反推之前，再說清楚想趕走哪些牌、被哪些牌跟注全下時還能打，以及身後有沒有人能讓你整疊都輸掉。'
};

const calls={
  slug:'button-calls',focus:'KQs',tags:[...tags,'跟注全下','KQs','ATo','AJo','88','阻擋','攤牌勝率'],
  nodeIds:[a.bbCall,b.bbCall,a.sbCall,b.sbCall,chip15.bbCall,chip20.bbCall,chip15.sbCall,chip20.sbCall,first,second],
  focusByNode:{[a.sbCall]:'88',[b.sbCall]:'88',[chip15.sbCall]:'88',[chip20.sbCall]:'88',
    [first]:'AJo',[second]:'AJo'},
  rotation:{id:'t17214',hero:7,villain:5,metric:'rp'},
  strategyStudy:'strategy/t17214/7/5/BB-BTN-jam/KQs/call',
  title:'同樣補 24bb，KQs 怎麼從七成跟注全下變成全部棄牌？',
  aim:'從 BTN 推出去的牌重算大盲的攤牌勝率，換到小盲再看為什麼勝率提高，88 反而更少跟注全下',
  holding:'KsQs',
  intro:'千人賽打到最後八人。前面五家都棄牌，BTN 推 25bb，小盲棄牌。你在大盲有 45bb，拿 K♠️Q♠️。第一桌小盲只有 15bb，這手牌約七成會跟注全下。換到小盲 20bb 的那桌，KQs 每次都棄牌。',
  question:'兩桌小盲都已經不在底池裡了。你跟 BTN 都沒換碼量，還有什麼會變？',
  feedback:'BTN 決定要不要推的時候，還得先過小盲。等你看到他把 25bb 放進來，兩桌走到這裡的牌已經不同。可以把他的牌一組一組留下來，看看 KQs 到底少贏了誰。',
  sections:[
    {
      title:'先把兩個人各自面對的價格算清楚',
      paragraphs:[
        '輪到大盲，底池有 27.5bb。已經放進去的 1bb 不必重算，補 24bb 打 51.5bb。只算籌碼，約要 46.6% 勝率。這兩桌的八疊籌碼也完全相同，只是座位重排，所以大盲對 BTN 的風險溢價（RP）都約 7.04%。',
        '小盲的價格要另外算。假設大盲棄牌，小盲 15bb 時補 14.5bb，打 32bb。小盲 20bb 時補 19.5bb，打 42bb。BTN 多推的錢會退回。小盲跟注時，大盲還有機會一起跟。'
      ],
      chart:chart('BTN 推 25bb，輪到兩盲時各有多少牌會跟注全下？',()=>[
        ['15bb・小盲',rate(a.sbCall,'C')],['15bb・大盲',rate(a.bbCall,'C')],
        ['20bb・小盲',rate(b.sbCall,'C')],['20bb・大盲',rate(b.bbCall,'C')]
      ],'左邊是小盲的碼量。第二桌換成 Chip EV，小盲會跟注全下約 17%，大盲約 21%。決賽桌兩家跟注全下的比例都降低了，連 BTN 先推哪些牌也變了。','call')
    },
    {
      title:'哪幾手牌讓大盲難決定？',
      paragraphs:[
        '把 ATo 跟 KQs 放在一起。第一桌大盲拿 ATo 大約一半會跟注全下，KQs 跟注全下的頻率再高一點。換到第二桌，兩手一起退出。只算 Chip EV，這兩手在兩桌都會跟注全下。',
        '在第一桌，KQs 跟注比棄牌多約 0.008，ATo 多約 0.023。到第二桌，跟注全下各比棄牌少約 0.43 和 0.50。前面是跟注和棄牌都會出現的牌，後面已經有明顯的理由放掉。'
      ],
      chart:chart('小盲已棄牌，45bb 大盲面對 25bb 全下的跟注率',()=>[
        ['KQs・15bb',rate(a.bbCall,'C','KQs')],['KQs・20bb',rate(b.bbCall,'C','KQs')],
        ['ATo・15bb',rate(a.bbCall,'C','ATo')],['ATo・20bb',rate(b.bbCall,'C','ATo')]
      ],'BTN 第一桌推約 1.84%，第二桌推約 1.19%。要知道範圍縮小對哪一手影響最大，還得把自己的底牌拿掉。','call')
    },
    {
      title:'KQs 擋得到 AQ，擋不到 AJ',
      paragraphs:[
        '你手上有一張 Q，對方 AQo 從 12 組變成九組。第一桌 AQo 約 38% 會推，九組乘上這個頻率，剩約 3.43 組。第二桌只剩約 0.91 組。對 KQs 來說，少遇到會壓住自己 Q 的手牌，這部分很有利。',
        '再算 AJo。你手上的 K 和 Q 都擋不到它，兩桌都能從 12 組開始算。第一桌只推約一成，第二桌卻接近一半。這次多出來的 AJo，KQs 對上它只有約 44% 勝率。'
      ],
      chart:chart('大盲持有 KQs，BTN 的全下範圍還有幾組 AQo 和 AJo？',()=>[
        ['AQo・15bb',kept(first,'AQo')],['AQo・20bb',kept(second,'AQo')],
        ['AJo・15bb',kept(first,'AJo')],['AJo・20bb',kept(second,'AJo')]
      ],'第一桌遇到 AQo 比 AJo 常見。第二桌每遇到一組 AQo，旁邊大約有六組 AJo。這時換你拿 ATo，跟 AJo 打只剩約 27% 勝率。','jam',' 組')
    },
    {
      title:'KQs 最想遇到的牌，還剩幾組？',
      paragraphs:[
        'KQs 很喜歡對上 KJs、KTs、QJs 和 QTs。跟其中任何一手單挑，都有約七成勝率。這些同花牌原本各有四組。手上的 K♠️ 或 Q♠️ 會擋到同花色的那一組，所以每手剩三組。',
        '各乘上 BTN 的全下頻率，第一桌這四手合計約 7.43 組，第二桌只剩 2.84 組。把其他手牌也照樣算完，剩下的全下範圍從約 20.71 組變成 14.57 組。再用每手留下的組合數，加權平均對它的攤牌勝率。'
      ],
      chart:chart('分別移除大盲底牌，估計跟注後的單挑勝率',()=>[
        ['KQs・15bb',percent(push(first,'KQs').eq)],['KQs・20bb',percent(push(second,'KQs').eq)],
        ['ATo・15bb',percent(push(first,'ATo').eq)],['ATo・20bb',percent(push(second,'ATo').eq)]
      ],'只算自己手上這兩張的阻擋，還沒估前五家和小盲各自棄牌透露的資訊。這個勝率用來看範圍怎麼變，跟注 EV 直接回原解查。')
    },
    {
      title:'如果把第二桌的 AJo 拿掉呢？',
      paragraphs:[
        '先把第二桌其他牌的頻率全部固定，只拿掉 AJo。剩下的牌重新分配權重，看看誰的勝率回升最多。這一步沒有讓任何人重新調整策略。',
        'ATo 明明能擋到 AJo。手上有一張 A，對方的 AJo 只剩九組。可是九組乘上約 49% 的推牌率，還有約 4.38 組。兩人同時中一對 A 的時候，T 踢腳往往就輸給了 J。'
      ],
      chart:chart('小盲 20bb 的那桌，從 BTN 推牌裡單獨抽掉 AJo',()=>['KQs','ATo'].flatMap(h=>{
        const group=push(second,h);
        return [[h+' 原本',percent(group.eq)],[h+' 拿掉後',equityWithout(group,['AJo'])]];
      }),'拿掉 AJo，KQs 的估計勝率回升約 3%，ATo 則回升超過 11%。擋掉三組固然有用，剩下的四組多對你有多不利，還是得算進去。')
    },
    {
      title:'換去小盲，拿 88 遇到的牌反而更好打',
      paragraphs:[
        '把手上的牌換成 8❤️8☘️。對第一桌的推牌估計約有 58% 勝率，第二桌還多一點，接近 60%。88 對 AJo 約有 55% 勝率。換成第一桌會推的 JTs，勝率就只剩五成左右。',
        '照剛才的算法，應該有理由增加跟注全下的頻率。結果小盲從 15bb 換成 20bb，88 從幾乎每次都跟注全下變成幾乎全部棄牌。再往下一家看，大盲拿 88，兩桌的跟注全下頻率都接近 100%。'
      ],
      chart:chart('同樣是 88，輪到誰跟這個全下？',()=>[
        ['SB・15bb',rate(a.sbCall,'C','88')],['SB・20bb',rate(b.sbCall,'C','88')],
        ['BB・15bb',rate(a.bbCall,'C','88')],['BB・20bb',rate(b.bbCall,'C','88')]
      ],'大盲跟輸了還有 20bb。小盲輸了直接拿第八名，而且他還沒有看到大盲會不會也想跟。','call')
    },
    {
      title:'20bb 的小盲，多冒的風險在哪裡？',
      paragraphs:[
        '先假設只有兩家。小盲補 14.5bb 打 32bb，籌碼門檻約 45.3%。換成補 19.5bb 打 42bb，門檻約 46.4%。再看整桌排名，第一桌小盲已經是最後一名，第二桌還有一家 15bb 比他短。小盲對 BTN 的 RP 從約 7.67 升到 9.51%。',
        '還有第三個人。大盲如果也跟，小盲只能爭自己有份的主池，BTN 和 BB 多出的籌碼另外算邊池。這時要同時贏兩家才拿得到整個主池。把單挑的 RP 直接加在籌碼門檻上，算不到這一段。'
      ],
      chart:chart('小盲 20bb，跟注全下的 EV 減掉棄牌 EV',()=>edges(b.sbCall,'C',['88','99','TT']),
        '88 只有約 1% 跟注全下，99 約四成，TT 每次都跟注全下。99 在原解裡有混合，顯示的 EV 卻略偏向棄牌，可能有收斂誤差。先抓住兩邊的 88 和 TT，再看中間怎麼調整。','call',ev)
    },
    {
      title:'最後回大盲，有沒有不照這個方向走的牌？',
      paragraphs:[
        '大盲的 66，兩桌對 BTN 全下範圍的估計勝率都在 57% 到 58% 之間，跟注率卻從約七成降到一成半。往上看一格，兩桌的 77 都幾乎每次都跟注。',
        '66 在兩桌顯示的跟注 EV 都略高於棄牌，第二桌卻多半會棄牌。遇到這種邊界，不需要硬替每一個百分比找理由。上面的勝率估計漏了棄牌資訊，原解也可能有收斂誤差。'
      ],
      chart:chart('大盲的口袋對，哪一格開始兩桌都很常跟？',()=>[
        ['66・15bb',rate(a.bbCall,'C','66')],['66・20bb',rate(b.bbCall,'C','66')],
        ['77・15bb',rate(a.bbCall,'C','77')],['77・20bb',rate(b.bbCall,'C','77')]
      ],'這兩桌可以先記 77 已經很穩，66 要回頭看對手怎麼推。換一個獎金結構或碼量分布，記得重新找這個位置。','call')
    }
  ],
  transfer:'如果觀察到對手很少推 AJo，能把 KQs 和 ATo 全部加進來嗎？',
  resolution:'先看空出來的組合去了哪裡。如果少推 AJo，改推更多 KTs 和 QTs，KQs 和 ATo 有機會跟得更寬，還得重算新的跟注 EV。改成只推 AQ 和大對子，又是另一回事。第三桌小盲 30bb 的例子，BTN 連一手 25bb 都沒推，這時候先回去研究面對 2bb 的防守。',
  rule:'先算要補多少、誰還能進來。再挑出對自己最有利和最不利的幾手，扣掉被擋的組合，乘上真正在推的頻率。範圍裡換掉的牌，才會告訴你是哪一手開始難跟注全下。'
};

const push=(id,hand)=>versus(id,hand,'R25');
function kept(id,hand){
  return +push(id,'KQs').kept.find(r=>r.name===hand).w.toFixed(2);
}

export const buttonBlindLessons=[blinds,calls];
