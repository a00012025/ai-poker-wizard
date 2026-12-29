import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {boardText} from '../../notation.js';
import {showdown} from '../flop/deep-family.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';

const blinds=[
  {seat:'SB',raise:'d25-UTG-SB-2',code:'R7.1',price:7.1,open:'br-d25-UTG-SB-2-R7.1-F'},
  {seat:'BB',raise:'c25-BB-UTG',code:'R7.5',price:7.5,open:'br-c25-BB-UTG-R7.5'}
];
const pairs=(label,value)=>blinds.map(x=>[x.seat+' '+label,value(x)]);
const callIds=blinds.map(x=>x.open);
const parentIds=blinds.map(x=>x.raise);
const responseIds=blinds.map(x=>x.open+'-RAI');
const branch=(x,hand,action='C')=>versus(x.open+'-RAI',hand,action);
const suited=x=>branch(x,'AQs');
const tags=['25bb','UTG','SB','BB','Chip EV','3bet'];
const bigger=['99','TT','JJ','QQ','KK','AA'];

const queen={
  id:'three-utg-queen',title:'25bb，UTG 的 AQs 對小盲全部直接推，對大盲幾乎全部跟注。兩邊差很多嗎？',
  tags:[...tags,'4bet','同花 A','踢腳'],focus:'AQs',
  nodeIds:[...callIds,...parentIds,...responseIds],
  focusByNode:{
    [parentIds[0]]:'AJo',[parentIds[1]]:'AKo',[responseIds[0]]:'AJo',[responseIds[1]]:'AKo'
  },
  holding:'AsQs',
  intro:'8 人桌對稱碼量 25bb，UTG 拿 A♠️Q♠️ 開到 2.1bb。第一手，小盲加到 7.1bb，大盲棄牌。第二手，大家都棄到大盲，大盲加到 7.5bb。',
  question:'如果再推回去，哪一家會拿 AJ 跟注全下？哪一家多留了一批 AK？算完以後，還有一件事更值得看。把兩種打法記反，這手牌究竟少賺多少？',
  feedback:'先把動作比例和 EV 分開看。再比較兩個盲位各用哪些牌跟注全下，從 AQs 最怕碰到和最希望碰到的兩種大 A 開始數。',
  sections:[
    {title:'碰到比較大的加注，反而跟更多',paragraphs:[
      '面對小盲 7.1bb，要再補 5bb。跟完底池有 16.2bb，還剩 17.9bb。面對大盲 7.5bb，得補 5.4bb，跟完有 16.5bb，還剩 17.5bb。',
      '面對大盲的加注，跟注門檻比較高，UTG 平跟的部分卻從約 24% 增加到 37%。全下的部分則從約 26% 降到 18%。',
      '把 AQs 從裡面挑出來，差別就更明顯。碰到小盲，四組都推。碰到大盲，平跟 98.6%，只剩 1.4% 推。'
    ],chart:chart('UTG 開池遇到兩盲再加注，整體怎麼繼續？',()=>[
      ...pairs('平跟',x=>rate(x.open,'C')),...pairs('全下',x=>rate(x.open,'RAI'))
    ],'前兩列是 UTG 的跟注，後兩列是 UTG 推 25bb。兩種情境都已經沒有第三個人。',['call','call','jam','jam'])},
    {title:'如果這兩次都選擇跟注，代價有多大？',paragraphs:[
      '面對小盲，AQs 推比跟多賺 0.025bb。換成大盲，跟比推多賺 0.005bb。範圍圖上兩格幾乎是完全不同的顏色，實際上兩個選項一直都很接近。',
      '還有一個更大的差距。都是跟注，面對小盲比面對大盲多賺約 0.65bb。都是全下，也多賺約 0.68bb。',
      '所以想搞懂這個例子，值得先問，為什麼 AQ 對小盲這段牌，兩種打法都能賺比較多？先從直接推回去開始，這樣就不用猜三條街怎麼打。',
      '要確認 BB 會不會拿 AJo 跟注全下，得分兩步看。先看他有幾組 AJo 加到 7.5bb，再看這些組合裡有幾組願意跟到底。加完就棄的部分有助於 UTG 立刻贏下底池，願意跟的部分才是 AQs 靠踢腳拿價值的對象。'
    ],chart:chart('UTG 拿 AQs，跟或推各比棄牌多賺多少？',()=>blinds.flatMap(x=>[
      [x.seat+' 平跟',gap(x.open,'AQs','C','F')],[x.seat+' 全下',gap(x.open,'AQs','RAI','F')]
    ]),'都扣掉當下棄牌的 EV。非常接近的動作可能受收斂誤差影響。',['call','jam','call','jam'],'bb')},
    {title:'兩邊都有 AK，差在不同花那十二組',paragraphs:[
      'UTG 開池，兩個盲位拿 AKs 都用非全下的尺寸再加注。拿 AKo，小盲幾乎直接推，只有 1.2% 加到 7.1bb。大盲卻有 21.8% 加到 7.5bb。',
      '再往下看 AJo。這手如果拿來跟 AQ 攤牌，最怕的就是兩邊一起配到 A。小盲有 13% 加到 7.1bb，大盲拿 AJo 卻都只跟 2.1bb。',
      '這兩手有一個共同點。只要走到非全下再加注這一步，面對 UTG 推回來，它們就會跟注。AQ 能不能在跟注全下的範圍裡碰到它們，從前一次加注就有差了。'
    ],chart:chart('兩個盲位拿到這手牌，做非全下 3bet 的比例',()=>['AKo','AJo'].flatMap(h=>
      pairs(h,x=>rate(x.raise,x.code,h))),
      '小盲要先決定怎麼打，當時大盲還沒行動。大盲做這個決定時，其他人都已棄牌。','raise')},
    {title:'自己拿走一張 A，再數真正碰得到的組合',paragraphs:[
      '拿走 A♠️，AKs 剩三組，AKo 剩九組。小盲的 AK 加起來約 3.11 組，大盲卻有約 4.96 組。差的 1.85 組，全來自 AKo。',
      '換成 AJ。小盲除了不同花九組乘上 13%，還有同花三組乘上 10.8%，合計約 1.49 組。大盲的 AJo 和 AJs 前面都平跟，所以這裡一組也沒有。',
      'AQs 對 AKo 大約只有三成權益，碰上 AJo 卻有約 75%。兩個盲位跟注全下的牌，加權後都約二十八組。裡面只換一兩組，已經值得注意。'
    ],chart:chart('UTG 拿 AQs 推，兩盲跟注全下的 AK 和 AJ 各有幾組？',()=>['AK','AJ'].flatMap(h=>
      pairs(h,x=>+suited(x).kept.filter(k=>k.name.startsWith(h)).reduce((sum,k)=>sum+k.w,0).toFixed(2))),
      '同花和不同花放在一起。扣掉 A♠️、Q♠️，按先加注再跟注全下的比重算。','call',' 組')},
    {title:'大盲反而比較常棄牌，能補回來嗎？',paragraphs:[
      '拿 AQs 推回去，大盲估計有四成棄牌，小盲約 38%。所以光看能不能直接收下底池，大盲這一邊還稍微好一點。',
      '一旦被跟，AQs 對小盲約有 38.5% 權益，對大盲約 35.8%。兩個人都放完籌碼，最後的底池分別是 52bb 和 51.5bb。這個差距在五十幾個大盲的底池裡就會放大。',
      '為什麼底池還差半個大盲？跟小盲打，桌上有棄牌的大盲留的 1bb。跟大盲打，棄牌的小盲只留 0.5bb。'
    ],chart:chart('UTG 拿 AQs 推，估計對方棄牌率和自己被跟的權益',()=>[
      ...pairs('對手棄牌',x=>percent(branch(x,'AQs','F').share)),
      ...pairs('被跟權益',x=>percent(suited(x).eq))
    ],'用手牌權重扣除自己的兩張牌。沒有還原其他玩家棄掉的花色，實際推的收益仍以動作 EV 為準。')},
    {title:'現在只把 AK 和 AJ 拿掉',paragraphs:[
      '假設兩家的跟注全下的範圍暫時都沒有 AK 和 AJ，把其餘手牌原本的比重保留下來。小盲剩下那些牌，AQs 對它們約有 37.5% 權益。大盲那邊則約 37.3%。',
      '兩邊原本相差約 2.7%，現在只差約 0.3%。再看方向，小盲的 AJ 被一起移除了，AQs 的攤牌權益反而下降。大盲只有 AK 被移走，AQs 的權益就上升。',
      '這樣可以檢查為什麼被跟注時的勝率不同。至於 AQs 最後是跟還是推，仍要把直接收下底池的好處，跟平跟之後拿好位置打翻後的價值放在一起比。'
    ],chart:chart('AQs 只對願意跟注全下的牌，拿掉 AK、AJ 再算一次',()=>[
      ...pairs('全部',x=>percent(suited(x).eq)),
      ...pairs('去掉兩手',x=>equityWithout(suited(x),['AKs','AKo','AJs','AJo']))
    ],'後兩列只重算對剩下手牌的攤牌權益，沒有重新求解任何人的策略。')},
    {title:'換成 88，碰到 AJ 還有這種好處嗎？',paragraphs:[
      '88 碰到 AK 或 AJ，兩種都是小對子打兩張高牌。對 88 更重要的問題是，有多少手大對子，讓自己得靠剩下兩張 8 去追？',
      'UTG 拿 88 推回去，小盲跟注全下的範圍裡有約 63% 是 99 以上，大盲跟注全下約有 68%。光是 99，小盲只有約 1.4 組加到 7.1bb，大盲卻有約 3.23 組加到 7.5bb。',
      '這次 88 被跟的權益還是對小盲好一點，理由卻已經換了。把 AQs 最在意的踢腳拿來解釋 88，就會把重點放錯。'
    ],chart:chart('換成 UTG 拿 88 推，先看被跟權益，再看對方的大對子',()=>[
      ...pairs('被跟權益',x=>percent(branch(x,'88').eq)),
      ...pairs('99 以上',x=>shareOf(branch(x,'88'),bigger))
    ],'後兩列只在兩盲願意跟注全下的範圍裡，計算從 99 到 AA 的比例。')},
    {title:'真的想簡化，哪一手比較不能多推？',paragraphs:[
      '面對小盲，88 約一半跟，一半推，兩種打法的 EV 顯示到小數第三位一樣。面對大盲，88 全部平跟，推反而比跟少賺 0.285bb。',
      'AQs 看起來是一手全部直接推、一手幾乎全部跟注。兩邊都改成平跟，在這兩個決定上，碰到小盲只差 0.025bb，碰到大盲還是跟比較好。',
      '實戰複盤可以把最容易記錯的牌按選錯一次差多少錢排一遍。這兩手裡，更值得先檢查的是，面對大盲 7.5bb，有沒有把小盲那邊可以推的 88 也跟著推了。'
    ],chart:chart('UTG 直接推，比平跟多賺多少？',()=>['AQs','88'].flatMap(h=>
      pairs(h,x=>gap(x.open,h,'RAI','C'))),
      '只比較單次決定。若長期改動整段範圍，對手也可能調整，整體損益要另外評估。',null,'bb')}
  ],
  rule:'面對再加注，先找手上這一副牌最怕碰到和最喜歡碰到的對象。再看對方用哪些牌加注、哪些真的願意跟注全下，最後比較跟和推會差多少錢。',
  transfer:'如果大盲也常把 AJo 拿來加到 7.5bb，能直接把剛才的 1.49 組 AJ 算進跟注全下的範圍嗎？',
  resolution:'還要看大盲拿 AJo 會不會跟注全下。若加完就棄牌，改變的是推下去直接收池的機會。若願意跟，AQs 被跟注時才會多碰到被自己壓著打的 A。'
};

const beforeFlop=(x,h)=>versus(x.raise,h,x.code);
// Group only the hands specified in the lesson. The removal compares
// two weighted showdowns and makes no claim about a new action frequency.
const lowKickers=group=>group.kept.filter(k=>/^[AKQJT][2-8][so]$|^A9[so]$/.test(k.name)).map(k=>k.name);
const aceTen='AsTc',sameSuit='AsTs',kingTen='KsTs';
const twoSpades='Th7s4s',rainbow='Th7d4c';
const queens='QhQd',aces='AcAh';
const vsPair=(board,hands,opponent)=>hands.map(h=>[boardText(h)+' 對 '+opponent[0]+opponent[2],showdown(board,h,opponent)]);

const ten={
  id:'three-utg-ten',title:'ATo 的攤牌權益比 KTs 高，UTG 卻更願意跟 KTs？',
  tags:[...tags,'權益實現','同花聽牌','頂對','超對'],focus:'ATo',
  nodeIds:[...callIds,...parentIds],
  focusByNode:{[parentIds[0]]:'A9o',[parentIds[1]]:'K4o'},
  replayFrom:blinds[1].open,holding:'AsTc',
  intro:'25bb，UTG 拿 A♠️T☘️ 開到 2.1bb，其他人都棄牌到大盲。大盲加到 7.5bb，面前是 11.1bb。改成小盲加到 7.1bb、大盲棄牌，面前反而多了 0.1bb。',
  question:'哪一邊比較能跟？如果直接算攤牌權益，兩次 ATo 都比 KTs 高。把 A♠️T☘️ 換成 K♠️T♠️，怎麼反而兩邊都能跟了？',
  feedback:'先看哪些弱牌提高了 ATo 的平均權益，再固定對手拿 QQ，只換兩張小牌的花色。當兩手牌都翻到頂對卻還落後，哪一手更有理由跟對手的下一注？',
  sections:[
    {title:'先把跟注的價格算完',paragraphs:[
      '大盲加到 7.5bb，要補 5.4bb，跟完有 16.5bb。如果現在就不再下注，分到 5.4 除以 16.5，約 32.7% 的底池，可以打平這一次跟注。',
      '如果改成小盲加到 7.1bb，還有大盲棄牌留下的 1bb。眼前 11.2bb，補 5bb 就能看翻牌。跟完有 16.2bb，同樣算下來約 30.9%。',
      '但跟完兩邊還剩十七個多大盲，差不多還有一個底池可以下注。這時拿到三成多攤牌權益，只算完了第一步。'
    ],chart:chart('如果跟注後可以直接攤牌，至少要拿回多少底池？',()=>pairs('加注',x=>{
      const extra=x.price-2.1;
      return percent(extra/(nodes[x.open].pot+extra));
    }),'這是假設後面三條街都過牌的價格。')},
    {title:'把兩手都發到河牌，ATo 看起來更好',paragraphs:[
      '先把 ATo 放進去跟小盲整個加到 7.1bb 的範圍比。扣掉自己手上的 A 和 T，估計有約 41% 攤牌權益。大盲加到 7.5bb，ATo 約有 43%。',
      '換成 KTs，碰到小盲約 37%，碰到大盲約 40%。兩次都比 ATo 低，卻也都超過剛才算的門檻。',
      '倘若是最後一筆錢，誰攤牌權益高，誰就能從同一個底池裡分得多。現在還有下一筆錢，兩手牌看完翻牌以後，能做的決定就不太一樣了。'
    ],chart:chart('UTG 直接對兩盲的非全下 3bet 範圍比攤牌權益',()=>['ATo','KTs'].flatMap(h=>
      pairs(h,x=>percent(beforeFlop(x,h).eq))),
      '扣除 UTG 底牌，按兩個盲位再加注的組合估算。小盲這一邊沒有另外推測大盲棄掉的是什麼牌。')},
    {title:'把後面的下注加回來，順序反過來了',paragraphs:[
      'UTG 拿 ATo 遇到小盲，跟注比棄牌少賺約 0.20bb，所以每次都棄牌。碰到大盲，跟注和棄牌的 EV 只差 0.001bb，才開始有約 15% 的跟注。',
      '換成 KTs，遇到小盲跟注多賺約 0.31bb，遇到大盲多賺約 0.61bb。兩邊四組全部跟。',
      '這裡就碰到權益實現的問題了。手牌攤開算出來能分多少是一件事，後面有下注、有棄牌，最後真正能拿回多少又是另一件事。可以先從 ATo 最佔便宜的那一群牌看起。'
    ],chart:chart('同樣的兩手牌，UTG 跟注比棄牌多賺多少？',()=>['ATo','KTs'].flatMap(h=>
      pairs(h,x=>gap(x.open,h,'C','F'))),
      '都先扣掉這個決定裡棄牌的 EV。ATo 面對大盲只差 0.001bb，排序可能受收斂誤差影響。',null,'bb')},
    {title:'面對大盲的加注，ATo 怎麼多出 2%？',paragraphs:[
      '先挑兩群牌。第一群是 A2 到 A9，配到 A 時踢腳都輸給 T。第二群是 K、Q、J、T 帶一張 8 以下的小牌。像 K4o、Q5o，如果都沒配到對，UTG 只靠 A high 就可以贏。',
      '大盲拿 A2o 和 K4o，都會用一部分加到 7.5bb。小盲這兩手直接棄牌。兩群加起來，估計占小盲加注範圍的約 19%，大盲則有 26%。',
      '先把這兩群移開，ATo 對剩下的牌都只有三成半左右。碰到大盲多出來的那一點權益，跟這批小踢腳有很大的關係。但翻後只拿 A high 下注，這些牌裡還有哪些更弱的牌會跟注？'
    ],chart:chart('前兩列看這兩群占比，後兩列看拿掉以後 ATo 的權益',()=>[
      ...pairs('兩群占比',x=>{
        const g=beforeFlop(x,'ATo');
        return shareOf(g,lowKickers(g));
      }),
      ...pairs('移除後',x=>{
        const g=beforeFlop(x,'ATo');
        return equityWithout(g,lowKickers(g));
      })
    ],'每一手都扣過自己的 A 和 T。後兩列只重算攤牌權益，沒有改動原來的跟注策略。')},
    {title:'同樣翻到頂對，只改兩張小牌的花色',paragraphs:[
      '假設大盲拿 Q❤️Q🔷 加到 7.5bb，UTG 跟進來。先發 T❤️7🔷4☘️。A♠️T☘️ 和 K♠️T♠️ 都是頂對，兩手都可以靠另外一張 T 做三條，或靠自己的大踢腳配到兩對。',
      '兩手對 QQ 都有約 20% 權益。現在把 7 和 4 改成黑桃，變成 T❤️7♠️4♠️。A♠️T☘️ 多了一個後門花，得轉河連續發兩張黑桃才做得出來。',
      'K♠️T♠️ 卻只差一張黑桃。現在直接攤牌，碰到這手超對已經有過半的權益。後面還要投入一筆籌碼才能看完時，這個差別就很實際。'
    ],chart:chart('固定大盲拿 Q❤️Q🔷，兩手頂對的攤牌權益',()=>[rainbow,twoSpades].flatMap(b=>
      [aceTen,kingTen].map(h=>[(b===rainbow?'彩虹 ':'雙黑桃 ')+boardText(h),showdown(b,h,queens)])),
      '這是指定底牌和翻牌的比較，各發完 990 種轉河牌。沒有假設大盲翻牌會下多大的注。')},
    {title:'剛才連踢腳都換了，現在只改 T 的花色',paragraphs:[
      '把桌上的 T❤️7♠️4♠️ 固定，UTG 先拿 A♠️T☘️，再把 T☘️ 換成 T♠️。對 QQ，原本約 24% 權益，現在變成約 52%。',
      '對手如果改成 A☘️A❤️，UTG 手上的 A 反而幫不上忙了。來 A 雖然自己變成兩對，對手卻是暗三條。這時不同花 AT 只剩約 12%。',
      '換回同花 AT，還能追最大的黑桃同花，對這手 AA 仍有約 43%。兩種牌在翻前只差是不是同花，碰到最不想遇到的超對時，能繼續打的機會已經很不一樣。'
    ],chart:chart('同一張翻牌，UTG 拿兩種 AT，對上 QQ 或 AA',()=>[queens,aces].flatMap(h=>
      vsPair(twoSpades,[aceTen,sameSuit],h)),
      '兩張 A 和兩張 Q 都刻意選沒有黑桃的組合。')},
    {title:'有沒有連 A 踢腳都輸給 K 踢腳的情況？',paragraphs:[
      '還是 T❤️7♠️4♠️，對手拿 A☘️A❤️。如果 UTG 改拿 K♠️T♠️，現在三張 K 都有機會在轉牌讓自己領先，攤牌權益回到約 50%。',
      '同花 AT 雖然有更大的同花聽牌，但對手沒有黑桃，兩邊只要做成同花都很有機會贏。這時能不能用踢腳多追一種兩對，反而更重要。',
      '換掉對手的兩張 A，這個好處很快就會消失。回頭看剛才的 QQ，兩手同花頂對的權益就一樣。用一張翻牌說明機制以後，還是要回到對手所有的牌。',
      '把大盲的一張 A 換成黑桃，變成 A♠️A❤️。UTG 就不可能同時拿到 A♠️T♠️。換成 K♠️T♠️，轉牌來一張黑桃能做成同花，河牌再來黑桃，大盲卻能用 A♠️ 做出更大的同花。分析聽花時要先核對兩家各拿走哪一張。'
    ],chart:chart('兩手都有黑桃聽牌，對手固定是 A☘️A❤️',()=>vsPair(twoSpades,[sameSuit,kingTen],aces),
      '這是對指定 AA 的例外，不能推成所有翻牌都比較想拿 KTs。')},
    {title:'回到翻前，拿 ATs 可以多跟多少？',paragraphs:[
      'UTG 拿 ATs，遇到小盲 7.1bb，跟注比棄牌多賺約 0.71bb。遇到大盲 7.5bb，跟注多賺約 0.94bb。這次兩邊都能全部跟注。',
      '這個差距包含所有翻牌，也包含自己可以在位置上過牌、下注或繼續跟的價值。剛才的 T74 只挑出其中一種特別好看懂的情況。',
      '下次遇到還有籌碼留下的再加注，如果想把一手 offsuit broadway 放進平跟，除了先算價格，再問自己一件事。碰到對方最強的那群牌，除了直接配到兩對或三條，還有多少翻牌能讓自己繼續看下一張？'
    ],chart:chart('UTG 拿 AT，翻前跟注比棄牌多賺多少？',()=>['ATs','ATo'].flatMap(h=>
      pairs(h,x=>gap(x.open,h,'C','F'))),
      '兩邊都是 ATs 平跟賺得比較多。前面用過的幾個攤牌權益試算，不能拿來相加還原這些 EV。',null,'bb')}
  ],
  rule:'跟注以後還有錢能下注，就要看哪些牌有機會把權益打出來。除了看能配到多大的頂對，也看落後時有沒有足夠的 outs 繼續。',
  transfer:'這手大盲如果改拿 A♠️A❤️，還能直接沿用 K♠️T♠️ 對 A☘️A❤️ 的數字嗎？',
  resolution:'要重新算。大盲手裡先拿掉一張黑桃，還有機會在轉河再來兩張黑桃時做成更大的同花。至於 UTG 原先那手 A♠️T♠️，現在根本不可能同時出現。'
};

export const utgBlindDecisions=[queen,ten];
