import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {madeCategory} from '../../runout.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {fixedReply} from '../turn/turn-responses.js';
import {calling} from '../flop/priced-four-study.js';
import {against} from '../flop/ring-four-spot.js';
import {showdown} from '../flop/deep-family.js';
import {flat,lesson} from '../flop/sb25-study.js';
import {dealEquity,percent,rate,scene} from './board-measures.js';
import {gain} from '../turn/seated-evidence.js';
import {caller,count,equity,firstBets,group,opening,portion,range,shares,versus} from '../flop/short-report-study.js';

const series='core-sb-flat',topic='blinds_ip';
const ten=flat('CO','jack'),tens=[20,25,30,50,80].map(depth=>({...ten,depth}));
const boards=['Th5d2c','Th8d2c'];
const flops=boards.map(b=>'srp25-co-sb-'+b);
const suits=[['黑桃','8s7s'],['紅心','8h7h'],['梅花','8c7c']];
const bet='R2.05';
const strong=r=>r.category>=2;
const middle=(row,board)=>row.category===1&&row.hand.includes(board[2]);
const straightDraw=(row,board)=>row.category===0&&rankDraws(board,row.hand).next.length>0;

const eights=lesson('eights',ten,'87s',{
  series,topic,also:tens,replayFrom:caller(ten),holding:'8s7s',extra:flops,
  title:'小盲跟注，T52 換成 T82，怎麼突然想先打了？',
  aim:'從小盲平跟進來的手牌，找出一張 8 怎麼同時改變中對、聽牌和下注的對象',
  tags:['翻牌','領打','中對','單 J / T','聽順'],
  lead:{board:'Th5d2c',hero:'SB',afterCheck:true},
  intro:'25bb，CO 開到 2.1bb。你在小盲拿 8♠️7♠️ 平跟，大盲棄牌。底池有 6.2bb，兩家各剩 22.9bb。翻牌 T❤️5🔷2☘️，你過牌等 CO 決定要不要打。',
  question:'如果發牌員把中間那張 5🔷 換成 8🔷，輪到小盲，還是整段範圍都先過牌嗎？',
  feedback:'這張 8 讓你的 87 中了一對。比較有趣的是，連小盲那些沒有 8 的牌也有了新的機會。先看兩家誰比較常下第一注，再一手一手把原因找出來。',
  sections:[
    {title:'兩家都想下注，要先等誰過牌？',paragraphs:[
      '小盲翻前只跟，翻牌卻搶在開池的人之前下注，叫做領打。T52 上，小盲每一百次只有大約三次領打。換成 T82，多了四十次，而且幾乎都不超過四成底池。',
      'CO 能不能做延續下注，還得看小盲有沒有把行動讓過來。T82 上，輪到 CO 自己決定時，有一半會打。那為什麼圖裡只有二十九次？',
      '小盲已經先打四十三次，剩下五十七次過牌，CO 才有機會主動下注。取這五十七次的一半，就剩二十八、二十九次。兩邊都從發出翻牌的一百次開始算，才看得出原本由誰下第一注。'
    ],chart:chart('同一張翻牌發一百次，誰先放籌碼進去？',()=>firstBets(ten),
      'T52 多半是 CO 打。換到 T82，反而比較常是小盲打。每張牌面兩家加起來不到一百次，剩下的就是雙方都過牌。','raise',' 次')},
    {title:'8 能讓小盲多出幾組大牌？',paragraphs:[
      '25bb 面對 CO，小盲的 55、88、TT 翻前都已經全下，22 也沒有平跟。翻到 T52 或 T82，小盲都拿不到暗三條。CO 兩張翻牌卻各有六組暗三條。T52 是三組 TT、三組 55，T82 把 55 換成 88。CO 翻前沒有開 22。',
      '小盲多出來的是 T8s。T❤️ 在桌上，8🔷 也在桌上，只剩兩組同花的 T8。小盲拿它有 97% 平跟，兩組乘上 97%，就是 1.94 組。',
      'CO 也有這兩組 T8s。小盲拿到兩對以上的比例追上了 CO，這是個變化。不過就算小盲把這些兩對全部拿去打，加起來也只占自己範圍的 2%。還有哪一大群牌在這張 8 出現以後變得更好打？'
    ],chart:chart('兩對以上，兩家各帶幾組到翻牌？',()=>['SB','CO'].flatMap(seat=>boards.map((board,i)=>
      [seat+(i?' T82':' T52'),count(range(ten,seat,board),strong)])),
      '把翻前每一手的跟注或開池頻率算進來，平均分到各種花色，再拿掉撞到公共牌的組合。這裡還沒指定你手上的兩張牌。',null,' 組')},
    {title:'先把 87 放回小盲整段平跟範圍',paragraphs:[
      'T52 上，想拿一張 5 湊中對，小盲找得到的主要是 K5s、65s、54s。加上一點 A5o，總共只有 3.57 組。',
      'T82 呢？K8s、Q8s、J8s、98s、87s，還有 A8o，加起來有十七組。光是 87s，翻前小盲就跟了約八成，扣掉方塊那組還有約 2.45 組。',
      'CO 也有這些 8，可是 CO 還開了很多沒中對的牌。中對在兩家範圍裡的占比都變高了。小盲前後相差約 14%，CO 卻只差約 2%。再看小盲的頂對，反而從 19% 減到 17%。',
      '從 25bb 加深到 30bb，小盲在 T82 的第二對多了約一組半。可是整個平跟範圍從約 95 組增加到 146 組。多出來的第二對趕不上其他手牌增加的速度，占比反而下降。'
    ],chart:chart('拿到中對的機會，從誰比較高變成誰比較高？',()=>shares(ten,middle),
      '中對只算手裡有一張 5 或 8，和中間那張公共牌配成一對。口袋對、兩對和暗三條都另外算。')},
    {title:'沒有 8 的那一半故事，從 QJ 看最清楚',paragraphs:[
      '同樣是 QJ，25bb 小盲拿同花的全部直接推，不同花的卻有八成會平跟。十二組 QJo 留下 9.6 組，光這一手就比剛剛所有的中對 5 加起來還多。',
      '在 T52 上，QJ 兩張都比公共牌大，可是轉牌怎麼發都不能直接成順。在 T82 上只要來一張 9 就有順子。小盲還能平跟 Q9s、J9s、97s 和 76s。Q9s 等 J，J9s 等 Q 或 7。97s 等 J 或 6，76s 等 9。',
      '原本小盲過牌，CO 可以選擇把高張免費帶到轉牌。現在小盲有一批領先高張、又怕免費發牌的中對。旁邊還有一批自己沒中，打出去卻有機會靠下一張牌反超的聽牌。這兩群牌一起增加，才值得往小注的方向想。'
    ],chart:chart('還沒中對，轉牌卻有機會直接成順的牌占多少？',()=>shares(ten,straightDraw),
      '每手只算一次。J9 有兩個點數能補順，和只能等一個點數的 QJ 一樣都算一手。')},
    {title:'你拿的 8♠️7♠️，能不能讓較弱的牌跟注？',paragraphs:[
      '先把 8♠️7♠️ 拿回來。假設兩家不再下注，讓 CO 拿翻前開進來的牌，每一組都發完所有可能的轉牌和河牌，平手各分一半。',
      'T52 你只能分到兩成，T82 你已經能分到六成。既然大多時候領先，有沒有一個便宜的價格，可以讓輸你的牌也願意繼續？',
      '這桌小盲可以打 2.05bb，約三分之一底池。CO 補 2.05bb，跟完底池 10.3bb。假設後面兩街都不再下注，2.05 除以 10.3，能分到約 19.90% 就夠跟。'
    ],chart:chart('同一手 8♠️7♠️，對 CO 開池範圍的攤牌權益',()=>versus(ten,'CO',[['87s','8s7s']]),
      '固定你的兩張牌後，對手不可能拿到同一張 8♠️ 或 7♠️。這一步才扣掉它們。')},
    {title:'對手肯跟，是好事還是壞事？',paragraphs:[
      '先讓 CO 拿 A☘️K🔷。在 T82 上，就算你把手上的 87 翻開給他看，他也還有大約 24% 權益。換成 Q♠️J🔷，兩張高牌加上卡順，接近 39%。',
      'CO 拿這兩手牌跟注，你都還領先。他若棄牌，就放棄了在轉牌和河牌反超的機會。換成 K☘️8☘️ 就麻煩了。你們都拿到一對 8，他的 K 踢腳卻比你的 7 大。',
      '分析領打得分兩層看。兩家的範圍決定有沒有條件先打。輪到一手特定的牌，還要分清楚打出去會留下哪些高張、哪些更好的 8，以及被加注怎麼辦。現在回到你拿的兩張黑桃。'
    ],chart:chart('T82 上，8♠️7♠️ 單獨碰到這三手有多少權益？',()=>[
      ['對 AK','AcKd'],['對 QJo','QsJd'],['對 K8s','Kc8c']
    ].map(([name,hand])=>[name,showdown(boards[1],'8s7s',hand)]),
      '圖裡看的是小盲。用一百減掉這個數字才是 CO 的單挑權益。CO 不知道你剛好拿 87，做決定時還要考慮你打 2.05bb 的其他牌和後續下注。')},
    {title:'小盲有四成多領打，你拿 8♠️7♠️ 卻只打兩成多',paragraphs:[
      'T52 上，87s 四種花色合計只有 2.25% 打 2.05bb。單看手上的 8♠️7♠️，只剩 0.4%，幾乎每次都過牌。到了 T82，小盲整段範圍有 43.46% 領打，87s 平均有 33.40%，黑桃這組卻只有 22.40%。',
      '差別藏在公共牌上。T❤️8🔷2☘️ 已經用掉 8🔷，所以這次只有三組 87s。兩張紅心能配 T❤️，兩張梅花能配 2☘️，都還有後門同花。你的兩張黑桃就算再來兩張黑桃，也湊不到五張。',
      '試著把你換成 8❤️7❤️，對手還是 A☘️K🔷。轉牌 A❤️，河牌 K❤️，CO 連中兩對，卻被你的同花反超。換回 8♠️7♠️，這兩張牌發完你只有一對 8。'
    ],chart:chart('小盲打 2.05bb 的比例，從全部 87s 拆到各組花色',()=>[
      ['T52 全部 87s',rate(flops[0],bet,'87s')],['T52 黑桃',rate(flops[0],bet,'8s7s')],
      ['T82 全部 87s',rate(flops[1],bet,'87s')],...suits.map(([label,h])=>['T82 '+label,rate(flops[1],bet,h)])
    ],'T82 的三組 87s 都有中對。紅心和梅花各有接近四成領打，黑桃這組過牌的比例則有 77.6%。','raise')},
    {title:'最不該把過牌改成下注的，是哪一組？',paragraphs:[
      '在 T82 上，8♠️7♠️ 打 2.05bb 比過牌少賺約 0.006bb。紅心、梅花的差距更小。三組領打的比例不同，這一次選過牌還是下注的 EV 卻很接近，別過度解讀小數點後的差距。',
      '把 8🔷 換回 5🔷 就清楚了。你拿 8♠️7♠️ 沒有一對，也沒有後門花。這時改打 2.05bb，比過牌少賺約 0.153bb。兩張紅心或梅花少賺的都不到 0.01bb。'
    ],chart:chart('同一手 87s 打 2.05bb，減去過牌的 EV',()=>flops.flatMap((id,i)=>
      suits.map(([label,h])=>[(i?'T82 ':'T52 ')+label,gain(id,h,bet,'X',5)])),
      '只比較兩張牌面都能拿到的三種花色。圖上是同一組牌改變動作的代價，沒有把中對本身多賺的籌碼算成下注的好處。',null,'bb')},
    {title:'加深到 80bb，小盲反而有暗三條了',paragraphs:[
      '把牌面留在 T82。25bb 平跟進來的小盲，一組暗三條都沒有。到了 50bb，88 有約一半平跟，80bb 還有四成。和其他口袋對加起來，兩桌都超過四組暗三條。',
      '但是小盲也跟了更多其他牌。25bb 那十七組中對占了將近兩成，30bb 的中對多到十八組半，占比卻已經掉到 13%。80bb 只剩 7% 多。',
      '如果只盯著暗三條看，很容易預測小盲籌碼越深越想先打。現在把中對也放進來，你會怎麼猜？'
    ],chart:chart('維持 T❤️8🔷2☘️，小盲的中對占了多少？',()=>tens.map(m=>
      [m.depth+'bb',portion(range(m,'SB',boards[1]),r=>middle(r,boards[1]))]),
      '30bb 是最容易看錯的一格。比較兩手牌在範圍裡的重要性，要一起看組數和整段範圍的大小。')},
    {title:'把這個觀察帶回整組單 J、單 T 的翻牌',paragraphs:[
      '這次把報表裡同一類翻牌都放進來。25bb 時，小盲平均有約 48% 權益，領打超過四分之一。80bb 時，權益還多了一點，領打卻只剩 2%。',
      '25bb 翻牌後各剩 22.9bb，大約是底池的 3.7 倍。80bb 開到 2.3bb，跟完還有 77.7bb，是底池的近十二倍。如果你拿中對先打，CO 加注以後還有很多籌碼可以繼續施壓，能不能把牌帶到攤牌就很重要。',
      '下次拿中對，可以先找對手那些不想放棄的高張。再看自己有沒有足夠的好牌跟聽牌陪著打，以及被反擊以後還要處理多大的底池。即使牌面相同，換個深度，這三個條件也可能跟著改變。'
    ],chart:chart('單 J、單 T 這一組翻牌，小盲平均多常先打？',()=>tens.map(m=>[m.depth+'bb',group(m).bet]),
      '25bb 整組翻牌平均領打 26.53%。固定 T82 這一面是 43.46%，再固定你拿 8♠️7♠️ 才是 22.40%。','raise','%',2)}
  ],
  transfer:'在 30bb 看到小盲拿更多 8 平跟，能直接推論他比 25bb 更常翻到中對嗎？',
  resolution:'先看兩個平跟範圍各有多大。T82 上，30bb 約有 146 組，25bb 只有約 95 組。多出的一組半中對，趕不上其他手牌一起增加的速度。',
  rule:'從翻前的跟注範圍找出哪一群牌突然能拿價值，再看對面哪些牌願意跟注。把這兩群放在同一張翻牌上，才容易理解為什麼會出現領打。'
});

const checked=flops.map(id=>id+'-X');
const spades='8s7s',fourSuits=[...suits,['方塊','8d7d']];
const onBoth=read=>flops.flatMap((id,i)=>read(i?'T82':'T52',id,checked[i]));
const checkBets=checked.map(id=>id+'-vs-R2p05');
const replyColors=['fold','call','raise','jam','fold','call','raise','jam'];
function checkResponses(id,i,single){
  const prefix=i?'T82 ':'T52 ';
  if(single){
    const freq=code=>rate(id,code,'QsJd');
    return [[prefix+'棄',freq('F')],[prefix+'跟',freq('C')],
      [prefix+'加注',+(freq('bet')-freq('RAI')).toFixed(2)],[prefix+'推',freq('RAI')]];
  }
  const {fold,call,raise,actions}=replyEquity(id,spades);
  const jam=actions.find(a=>a.code==='RAI').share;
  return [[prefix+'棄',replyPercent(fold.share)],[prefix+'跟',replyPercent(call.share)],
    [prefix+'加注',replyPercent(raise.share-jam)],[prefix+'推',replyPercent(jam)]];
}
const sameEight=scene('ip_blinds','same-eight',checked[0],spades,[checked[1],...flops,...checkBets],{
  id:series+'-same-eight',holding:spades,
  title:'8♠️7♠️ 換到 CO，為什麼 T52 常打，中對的 T82 反而常過牌？',
  replyStudy:{id:checkBets[0],combo:spades},focusByNode:Object.fromEntries(checkBets.map(id=>[id,'QJo'])),
  tags:['25bb','SRP','CO','SB','87s','延續下注','後門同花'],
  aim:'同樣拿兩張黑桃，比較小盲先行動和 CO 面對過牌的策略',
  intro:'25bb，你坐 CO 拿 8♠️7♠️，開到 2.1bb。BTN 棄牌，小盲平跟，大盲棄牌。翻牌 T❤️5🔷2☘️，底池 6.2bb，兩人各剩 22.9bb。小盲過牌，輪到你。',
  question:'你手上最大只有 8，連後門花也沒有。既然能免費看轉牌，何必現在打 2.05bb？',
  feedback:'假如這手牌在小盲，確實幾乎每次都過牌。換到 CO，你反而有超過一半會打 2.05bb。要看懂這個差異，先把兩個位置拿到的牌和面對的動作分開。',
  sections:[
    {title:'把 8♠️7♠️ 換個位置，攤牌權益幾乎沒變',paragraphs:[
      '先看兩場不同的牌局。第一場 8♠️7♠️ 在小盲，翻牌剛發出來，CO 還沒行動。第二場就是你坐 CO，小盲已經過牌。兩次都拿掉對手會跟你撞牌的組合，然後假設免費發到河牌。',
      '在 T52 上，兩個位置都只分到兩成左右。把中間那張換成 8🔷，兩個位置都有中對，權益都接近六成。現在想一想，打 2.05bb 的頻率是不是也會一起提高？'
    ],chart:chart('固定兩張黑桃，小盲先行和 CO 面對過牌的單挑權益',()=>
      onBoth((label,id,x)=>[[label+' 小盲',percent(dealEquity(id,spades))],[label+' CO',percent(dealEquity(x,spades))]]),
      '小盲面對 CO 開池到翻牌的全部牌。CO 面對的是小盲平跟後再過牌的部分。兩個位置看到的對手範圍不同。')},
    {title:'中對以後，小盲更常打，CO 卻少打了 40%',paragraphs:[
      '拿 8♠️7♠️，在小盲打 2.05bb 的頻率從 0.4% 增到 22.4%。坐 CO 面對過牌，打同一個尺寸卻從 55% 降到 14.7%。',
      '要是你在小盲，過牌只表示把決定交給 CO，他還能下注。在 CO 過牌就真的能看下一張牌。這在你拿一對 8、有機會靠攤牌贏的時候特別有用。'
    ],chart:chart('8♠️7♠️ 打 2.05bb 的比例，哪一側的方向反過來？',()=>
      onBoth((label,id,x)=>[[label+' 小盲',rate(id,bet,spades)],[label+' CO',rate(x,bet,spades)]]),
      '每列都只算輪到這個人時的選擇。CO 那列已經知道小盲過牌，沒有計入對方先打的牌局。','raise')},
    {title:'CO 這次是換了尺寸，還是真的多過牌？',paragraphs:[
      '小盲主動下注時，兩張翻牌都用 2.05bb。CO 這邊還能打 1.25bb、3.4bb，甚至更大。只看一個尺寸，確實可能把換尺寸誤認為少下注。',
      '回到 CO，拿 8♠️7♠️ 在 T52 上把各種下注都算進去，總共打 69.8%。到了 T82，加上那 16.8% 打 1.25bb 的部分，下注也只有 31.5%。這一次真的少打了。'
    ],chart:chart('小盲過牌以後，CO 拿兩張黑桃的完整選擇',()=>
      onBoth((label,_,x)=>[[label+' 過牌',rate(x,'X',spades)],[label+' 下注',rate(x,'bet',spades)]]),
      '兩張翻牌分開計算，各自加到 100%。同一個 CO，T52 最常下注，T82 最常過牌。',['call','raise','call','raise'])},
    {title:'沒後門花的那組，反而最常打 2.05bb',paragraphs:[
      '把翻牌留在 T❤️5🔷2☘️。你拿 8❤️7❤️，轉牌和河牌都來紅心就能做同花。拿兩張梅花或兩張方塊，也都各有一條成花的路。',
      '這三組牌比較能靠免費的轉牌改善。真的要下注，原解也更常選 1.25bb。只有 8♠️7♠️ 這一組，打 2.05bb 的比例高於打 1.25bb，兩者相差超過 40%。'
    ],chart:chart('CO 在 T52 上，四組 87s 各有多常打兩種小注？',()=>
      fourSuits.flatMap(([label,h])=>[[label+' 1.25bb',rate(checked[0],'R1.25',h)],[label+' 2.05bb',rate(checked[0],bet,h)]]),
      '每一對都先放較小的 1.25bb。兩列加起來未必等於全部下注，CO 還偶爾用更大尺寸。','raise')},
    {title:'如果不小心把四組牌都打成 2.05bb 呢？',paragraphs:[
      '看一次出手的 EV。8♠️7♠️ 打 2.05bb，比過牌多約 0.014bb。其他三組很少打這個尺寸，真打了也只比過牌少賺約 0.005 到 0.008bb。',
      '同一手 8♠️7♠️ 在小盲先打，反而比過牌少賺約 0.153bb。你若只記住「沒後門花的 87s 打三分之一底池」，換到小盲繼續這麼打，損失就很不一樣。'
    ],chart:chart('T52 上 CO 打 2.05bb 的 EV 減去過牌 EV',()=>
      fourSuits.map(([label,h])=>[label,gain(checked[0],h,bet,'X',5)]),
      '每列都固定小盲原本的回應。若你長期改變打法，對方也可能調整。不到 0.01bb 的差異還可能受收斂精度影響。',null,'bb')},
    {title:'拿沒中對的 87 打掉一手 Q 高，跟拿中對打掉它，差在哪？',paragraphs:[
      '假設小盲拿 Q♠️J🔷，在 T52 上過牌。你拿 87 沒中對，發到攤牌只能分到約四分之一。這一次要是打掉他的 Q 高，就是讓一手目前贏你的牌棄牌。',
      '換成 T82，你已經領先，對手還能靠一張 9 成順，或靠 Q、J 反超。再把小盲換成 K☘️5☘️，兩張翻牌上的差別更大。在 T52 你輸一對 5，在 T82 卻能靠中對拿到約 84% 權益。當他願意留下來，你也有機會向他拿價值。'
    ],chart:chart('CO 的 8♠️7♠️ 對兩手小盲會過牌的牌，各有多少攤牌權益？',()=>
      [['QJo','QsJd'],['K5s','Kc5c']].flatMap(([label,h])=>boards.map((b,i)=>[label+(i?' T82':' T52'),showdown(b,spades,h)])),
      '這兩手是小盲在兩張翻牌上都會過牌的例子。圖裡先把對方的牌攤開，不代表他一定會跟注或棄牌。')},
    {title:'小盲拿 Q♠️J🔷，真的會被打掉嗎？',paragraphs:[
      '回到原解。小盲只知道你在 CO 面對過牌打 2.05bb，看不到你的 8♠️7♠️。在 T52 上，他拿 Q♠️J🔷 有 49.1% 棄牌，約三成加到 5.45bb 或 7.7bb，剩下的只跟。',
      '換到 T82，現在多了等 9 的卡順，Q♠️J🔷 一次也不棄，甚至有 10.6% 過牌全下。反倒是剛才的 K☘️5☘️，少了一對 5，原本在 T52 每次都繼續，現在有 98.5% 棄牌。'
    ],chart:chart('小盲過牌，CO 打 2.05bb，Q♠️J🔷 怎麼回應？',()=>
      checkBets.flatMap((id,i)=>checkResponses(id,i,true)),
      '兩張翻牌都先等到小盲過牌。加注那列不含全下，最後一列另算過牌推 22.9bb 的部分。',replyColors)},
    {title:'拿 87 沒中對時，多常會碰到過牌加注？',paragraphs:[
      '現在換你坐回 CO。固定自己拿 8♠️7♠️，把小盲過牌後能拿的組合按頻率加權，先扣掉會和你撞牌的組合。在 T52 上，打 2.05bb 有約 34% 讓小盲棄牌，卻有約 38% 遇到加注，大部分加到 5.45bb。',
      '換 T82，你拿了中對。每下注一百次，約有十五次遇到小盲加注但還留著籌碼，另有三次遇到全下，合計約十八次。既然比較少被加注，怎麼你反而較少下注？'
    ],chart:chart('固定 CO 的 8♠️7♠️ 打 2.05bb，小盲全部過牌組合的回應',()=>
      checkBets.flatMap((id,i)=>checkResponses(id,i,false)),
      '小盲有兩種方式打回來，先列加注但保留籌碼，再列直接推。上一張圖只看 Q♠️J🔷，這張換成小盲整段過牌範圍。',replyColors)},
    {title:'讓他棄牌一次，省下的風險大不一樣',paragraphs:[
      '把小盲棄掉的牌單獨拿出來。如果大家免費發到攤牌，T52 上這批牌對你的 87 原本能分到約 74%。在 T82 上會棄掉的牌，對你的中對卻只能分到約 17%。這就是打掉 Q 高和打掉一批比中對弱的牌，價值差在哪裡。',
      '被跟也有另一面。T52 上你被跟只剩約 21% 權益，T82 還能分到約 52%。中對照樣能向較弱的牌拿價值。只是現在過牌也常常能贏，你不再那麼需要靠這一注打掉更好的牌。'
    ],chart:chart('CO 打 2.05bb，把小盲棄掉和只跟的牌分開看',()=>[
      ...checkBets.map((id,i)=>[(i?'T82':'T52')+' 小盲棄牌',replyPercent(1-replyEquity(id,spades).fold.equity)]),
      ...checkBets.map((id,i)=>[(i?'T82':'T52')+' CO 被跟',replyPercent(replyEquity(id,spades).call.equity)])
    ],'前兩列看小盲棄掉的牌原有多少權益。後兩列改看 CO 被跟注後的權益。加注的牌不在這兩組裡。')}
  ],
  transfer:'同一手 8♠️7♠️，T82 上 CO 只打 14.7%，小盲卻打 22.4%，所以 CO 反而比較少下注，對嗎？',
  resolution:'先確認比的是哪個尺寸。只比 2.05bb，CO 確實用得比較少。加上 16.8% 的 1.25bb，CO 面對過牌一共打 31.5%，比小盲先打的 22.4% 高。',
  rule:'對照兩個位置，先弄清楚過牌會結束這一輪，還是讓對方有機會下注。再把不同尺寸分開，確認改變的是下注次數還是下注尺寸。'
});

const candidates=[['AK','AcKd'],['QJ','QsJd'],['K8','Kc8c']];
const leads=flops.map(id=>id+'-vs-R2p05');
const highCard=r=>madeCategory(boards[1],r.combo)===0;
const pairPlus=r=>!highCard(r);
const betEight=scene('blinds_ip','bet-eight',flops[1],spades,[leads[1],flops[0],leads[0]],{
  id:series+'-bet-eight',holding:spades,
  title:'小盲拿 87 在 T82 領打 2.05bb，CO 的 AK 高牌為什麼願意跟？',
  tags:['25bb','SRP','CO','SB','87s','領打','中對','跟注門檻'],
  replyStudy:{id:leads[1],combo:spades},focusByNode:Object.fromEntries(leads.map(id=>[id,'AKo'])),
  aim:'固定小盲打出 2.05bb，分清楚對上一組中對和對上全部下注範圍的差別',
  intro:'25bb，CO 開到 2.1bb，BTN 棄牌。你在小盲拿 8♠️7♠️ 平跟，大盲棄牌。翻牌 T❤️8🔷2☘️，底池 6.2bb，兩人各剩 22.9bb。這次你選了打 2.05bb，這手的領打頻率是 22.4%。',
  question:'假設 CO 拿兩張高牌 A☘️K🔷。你希望他跟注，還是希望他棄牌，免得轉牌翻出 A 或 K？',
  feedback:'先從對方的角度看一次。他看不到你手上有 8，還得把你沒中對也會打出來的牌一起算。這幾手牌，會讓他的跟注理由完全不一樣。',
  sections:[
    {title:'先把 8♠️7♠️ 翻開，再把它蓋起來',paragraphs:[
      '要是你只拿這一組中對打，A☘️K🔷 的單挑權益約 24%。換 Q♠️J🔷 有兩張高牌和卡順，還能等 9，約有 38%。換 K☘️8☘️，對手是同一對 8 卻贏踢腳，權益接近 85%。',
      '現在把你的牌蓋回去。每次固定 CO 的兩張牌，把你能跟著來到翻牌、又真的打了 2.05bb 的牌按頻率放回去。這次 AK 的權益比原先高出超過 20%，連 QJ 都超過了。K8 反而只剩約 56%。'
    ],chart:chart('T82 上從 CO 看，對 8♠️7♠️ 或對小盲全部領打牌的權益',()=>
      candidates.flatMap(([label,h])=>[[label+' 對 87',showdown(boards[1],h,spades)],[label+' 對全部',percent(dealEquity(leads[1],h))]]),
      '每兩列固定 CO 的一組花色。第一列只對開頭那手中對，第二列扣掉和 CO 撞到的牌，再看小盲整段下注範圍。')},
    {title:'你還會拿沒有一對的牌打這一注',paragraphs:[
      'CO 仍拿 A☘️K🔷，你從 8♠️7♠️ 換成 Q♠️J🔷，小盲在 T82 上約 55% 領打。CO 遇到這手牌，現在只靠 A 高就能領先。你若拿 T♠️8♠️，他卻要想辦法贏兩對，轉牌只中一張 A 還是落後。',
      '分成有對和沒對兩群，CO 面對小盲的高張約有 71% 權益，面對一對以上卻只有約 18%。兩群各約十八組，所以他有辦法靠贏那些高張，補回輸給一對以上的部分。'
    ],chart:chart('小盲在 T82 領打，CO 的 A☘️K🔷 對哪一批牌能領先？',()=>
      [['沒中對',highCard],['一對以上',pairPlus]].map(([label,take])=>[label,against(leads[1],'AcKd',take)]),
      '分組只看小盲在翻牌上有沒有一對。沒中對的牌還包括聽順，例如 QJ。兩列都假設直接發到攤牌。')},
    {title:'先跟一注就能攤牌，跟真的打下去差多少？',paragraphs:[
      'CO 跟 2.05bb，底池變成 10.3bb。如果後面都不再下注，至少要分到約 19.90% 才打平。拿 A☘️K🔷，把剛才的 44.43% 乘上 10.3bb，扣掉這一跟，還有約 2.526bb。',
      '改看原解，A☘️K🔷 跟注只比棄牌多賺約 0.835bb。跟完雙方都還有 20.85bb，轉牌你能再打，他有時候會放棄一手原本還能贏的 A 高。這只是其中一種可能，差額把之後每一條路都算在內。',
      '換 Q♠️J🔷 就有趣了。只看免費攤牌的試算，他比 AK 少賺。真正能繼續下注時，反而是跟注 QJ 賺得多。別忘了一張 9 就能讓他做成最大順，還有機會向你的兩對和中對多贏籌碼。'
    ],chart:chart('CO 跟 2.05bb，之後都過牌的試算和原解的跟注 EV',()=>
      candidates.flatMap(([label,h])=>[[label+' 都過牌',calling(leads[1],h).checkdown],[label+' 原解',gain(leads[1],h,'C','F',5)]]),
      '同一手牌各算兩次，跟注前棄牌為零。第一列假設跟完免費攤牌，第二列保留轉牌和河牌的決定。','call','bb')},
    {title:'CO 拿三手牌都願意跟，換成 T52 呢？',paragraphs:[
      '在 T82 上，你打出這一注，A☘️K🔷 和 K☘️8☘️ 都每次跟。Q♠️J🔷 也跟了 94.4%，另有 5.5% 加注，其中多數加到 7.7bb。',
      '把中間的 8🔷 換回 5🔷，價格完全相同。K☘️8☘️ 從中對變成 K 高，有 23.8% 棄牌。Q♠️J🔷 雖然少了卡順，平跟反而變多，因為加注縮到 2.5%，棄牌只有 0.2%。',
      'T52 上整個小盲範圍只有約 2.73% 領打。這些回應只適用於難得真的有人打了 2.05bb 的時候，別把它當成 CO 等到過牌時自己的打法。'
    ],chart:chart('兩張翻牌都由小盲先打 2.05bb，CO 三手牌只跟的比例',()=>
      candidates.flatMap(([label,h])=>leads.map((id,i)=>[label+(i?' T82':' T52'),rate(id,'C',h)])),
      '每兩列固定 CO 的兩張牌和小盲下注的金額。沒跟的部分還有加注，不能全當成棄牌。','call')},
    {title:'你拿 8♠️7♠️，CO 平跟的牌裡有哪些會贏你？',paragraphs:[
      '回到 T82，你手裡拿回兩張黑桃。CO 先前舉例的三手牌都還在。假如他跟注，裡面既有你暫時領先的 A☘️K🔷，也有會用踢腳贏你的 K☘️8☘️。',
      '到底多常能讓對方跟注？先把前面舉的三手換成 CO 全部開池的牌，扣掉和你、公共牌有衝突的組合，再照每一組的回應比例加總。你這一注打出去，CO 大約七成只跟，約六次裡有一次棄牌。'
    ],chart:chart('小盲在 T82 拿 8♠️7♠️ 領打，CO 的完整回應',()=>{
      const {fold,call,raise}=replyEquity(leads[1],spades);
      return [['棄牌',replyPercent(fold.share)],['跟注',replyPercent(call.share)],['各種加注',replyPercent(raise.share)]];
    },'加注合計約 11.85%。光是加到 7.7bb 就占全部回應約 10%，直接推不到 0.01%。',['fold','call','raise'])},
    {title:'被跟還有 57%，被加注卻只剩 43%',paragraphs:[
      '假如 CO 跟完就免費攤牌，你能分到約 57%。這部分下注的好處，可以先算你們兩人新放進去的籌碼。你拿出 2.05bb，兩人一共多放了 4.1bb。你分到 57.33% 約是 2.35bb，扣掉自己那一份，多了約 0.30bb。',
      '這只算被跟的那些次數，還假設雙方之後都不下注。CO 加注的牌讓你只剩約 43% 權益。就算是他會棄掉的牌，原本也只能分走約 15%。被跟那筆試算，不能單獨用來決定該不該打。'
    ],chart:chart('小盲拿 8♠️7♠️，分開對 CO 三種回應的攤牌權益',()=>{
      const {fold,call,raise}=replyEquity(leads[1],spades);
      return [['對棄牌',replyPercent(fold.equity)],['對跟注',replyPercent(call.equity)],['對加注',replyPercent(raise.equity)]];
    },'三列都從小盲的角度看。最後一列包含所有加注尺寸，不是只拿來跟 CO 加到 7.7bb 的價格比較。')},
    {title:'換回 T52，這一注能逼走更多高張嗎？',paragraphs:[
      '想把剛才的打法用在 T52，先問一句，對面會不會更願意棄牌？你還是拿 8♠️7♠️，打 2.05bb 時只能讓約 12.6% 的牌棄掉，反而比 T82 的 16.5% 少。',
      '這次小盲拿兩張黑桃只打 0.4%，所以要特別小心。這個 12.6% 是固定 CO 面對該注的回應，排除撞牌再加權的結果。若你突然改成常常下注，對方有機會調整，棄牌率也會跟著變。'
    ],chart:chart('同樣打 2.05bb，分開看小盲領打和 CO 棄牌的比例',()=>
      flops.flatMap((id,i)=>{
        const name=i?'T82':'T52';
        return [[name+' 小盲全範圍',rate(id,bet)],[name+' 小盲 87',rate(id,bet,spades)],
          [name+' CO 棄牌',replyPercent(fixedReply(leads[i],spades).fold.share)]];
      }),'每三列先看小盲所有牌，再固定兩張黑桃。只有第三列假設已經打出那一注，改算 CO 會棄掉多少牌。',['raise','raise','fold','raise','raise','fold'])}
  ],
  transfer:'回到 T82。假如你只留下一對以上的領打牌，組內各手牌比例不變，CO 拿 A☘️K🔷，能只靠跟完免費攤牌回本嗎？',
  resolution:'不能。對這批牌只分到約 17.67%，低於 19.90% 的門檻。乘上 10.3bb 再減 2.05bb，約虧 0.23bb。實際範圍還有那一大群高張，CO 原解才有跟注的空間。',
  rule:'想知道小注能不能留下高張，先站到對手那邊算一次。把你拿來下注的高張和成牌都放回去，再比較直接攤牌與後面還能下注的差別。'
});

const wheel='Ad3h2h',smallRun=flat('HJ','run',80,null);
const depths=[30,50,80],hijacks=depths.map(d=>flat('HJ','run',d,null));
const cutoffs=depths.map(d=>flat('CO','run',d,null));
const deep=[smallRun,cutoffs[2]];
const fives=[['5❤️4❤️','5h4h'],['5♠️4♠️','5s4s']];
const bothSeats=metric=>deep.flatMap(m=>[m.opener,'SB'].map(seat=>
  [seat==='SB'?'小盲對 '+m.opener:m.opener,metric(range(m,seat,wheel),strong)]));

const straight=lesson('wheel',smallRun,'54s',{
  series,topic,also:[...hijacks,...cutoffs],replayFrom:caller(smallRun),
  focusByNode:Object.fromEntries([...hijacks,...cutoffs].map(m=>[opening(m),'AA'])),
  title:'翻牌 A32，誰有最大的順子，誰只有最大的暗三條？',
  aim:'用小盲的 54s 練習從開池位置、花色和籌碼深度，判斷雙方各自能有多大的牌',
  tags:['翻牌','三連','順子','同花順','領打','暗三條'],
  lead:{board:'Ad3h2h',hero:'SB'},holding:'5h4h',
  intro:'80bb，HJ 開到 2.3bb。你在小盲拿 5❤️4❤️ 平跟，大盲棄牌。底池 6.6bb，兩家各剩 77.7bb。翻牌 A🔷3❤️2❤️，輪到你。',
  question:'你有現在最大的順子。HJ 能不能也拿到一樣的順子？如果他只有 AA，要多怕你這兩張紅心？',
  feedback:'在這桌，HJ 翻前把 54s 全部棄牌了。小盲拿它卻有六成多會跟。先從這個差別出發，再把開池位置往後移一格，看看哪個結論會先改變。',
  sections:[
    {title:'平常一百次才打三次，哪些翻牌值得特別看？',paragraphs:[
      '翻前 HJ 開池、小盲跟注，80bb 翻牌輪到小盲，平均只有約 3% 先打。如果把這張 A32 和 765、T98 這些能用兩張底牌直接湊出順子的三連張放在一起看，會怎樣？',
      '小盲有接近兩成會先打，幾乎都打小注。單看 A🔷3❤️2❤️ 也是約 19%。而且籌碼從 30bb 加深到 80bb，三連張上領打越來越多。看全部翻牌，根本看不出這個變化。',
      '如果用一句「A high 牌面有利開池的人」帶過去，很容易漏掉這一群牌。這裡的 A 可以當最小的一張，和 2、3 排在一起。拿到 54 就有五高順。'
    ],chart:chart('小盲面對 HJ，從全部翻牌挑出三連張，領打率怎麼變？',()=>['all','run'].flatMap(family=>
      hijacks.map(m=>[(family==='all'?'全部 ':'三連 ')+m.depth+'bb',group({...m,family}).bet])),
      '先比相同碼量的兩列，再看加深碼量的方向。這份分類先把同花面另外分出去，所以這裡只看彩虹和聽花面的三連張。','raise')},
    {title:'先翻回上一街，把四組 54s 找出來',paragraphs:[
      '想知道 HJ 有沒有順子，先回到翻前看他會不會開 54。54o 三桌都棄牌，54s 卻有個轉折。30bb 全部棄牌，50bb 開了 27%，80bb 又全部棄牌。',
      '小盲呢？30bb 約有 36% 平跟，50bb 變成 49%，80bb 有六成多。翻牌沒有 5 或 4，四種花色都在。把每種花色照翻前的比重加起來，就知道誰有多少組。',
      '所以這三桌裡，只有 50bb 的 HJ 會拿到順子。手裡多幾十個大盲，低同花連張就一定開得更多嗎？光看這三桌，這個猜法就已經遇到反例。'
    ],chart:chart('A32 上，HJ 和小盲分別有幾組 54s？',()=>hijacks.flatMap(m=>['HJ','SB'].map(seat=>
      [m.depth+'bb '+seat,count(range(m,seat,wheel),r=>r.hand==='54s')])),
      '這裡先不指定你的花色。小數代表照翻前進入底池的比重計算，等到指定手牌還會再扣掉被你拿走的組合。',null,' 組')},
    {title:'最大的一手只有小盲有，那兩對以上也是小盲比較多嗎？',paragraphs:[
      '回到 80bb。HJ 有三組 AA、三組 33、將近三組 22。A3s 和 A2s 因為桌上有方塊 A、紅心 3 跟 2，各剩兩組。加起來接近十三組。',
      '小盲有 33、22，也有 A3s 和 A2s。少了三組 AA，補回大約兩組半的 54s。最大的牌不一樣，把兩對以上全部加在一起，兩家組數其實差不多。',
      '往後一個位置，CO 同樣開到 2.3bb，現在 54s 四組全開了。小盲還是能跟進來拿到順子，不過這個時候，就要把對手也有 54 的情況算進來。'
    ],chart:chart('80bb，開池方和小盲各有幾組兩對以上？',()=>bothSeats(count),
      '看 CO 那桌。CO 連 22 也全開，配上四組 54s，兩對以上加起來整整十七組。',null,' 組')},
    {title:'隨便拿一手，哪一邊比較容易拿到大牌？',paragraphs:[
      'HJ 有將近十三組兩對以上，扣完公共牌還有約 320 組開池的牌。也就是隨便拿一手，平均大約二十五次有一次。小盲平跟的範圍小很多，扣完公共牌只剩約 164 組，平均十三次就有一次。',
      '換到 CO 那桌更有意思。開池的人有十七組，小盲還不到十三組。但算成各自範圍的占比，仍然是小盲較常拿到兩對以上。',
      '小盲想開一段領打範圍，需要考慮對手加注時，自己有多少牌還能繼續。現在已經知道自己有大牌可以打。至於拿到最大的牌以後，願不願意把底池越打越大，還有一個細節。'
    ],chart:chart('同樣這些兩對以上，改成除以自己整段範圍',()=>bothSeats(portion),
      '強牌組數多、在自己範圍裡占得多、拿得到最大的牌，是三件可以分開看的事。CO 和小盲剛好能用來分辨。')},
    {title:'HJ 拿 A♠️A☘️，等到最後一張 A，怎麼還是輸？',paragraphs:[
      '如果你是 5♠️4♠️，對面 A♠️A☘️ 等公共牌成對可以做成葫蘆，等到最後一張 A 還能做成四條。把所有轉牌跟河牌都發一次，對面能分到將近 35%。',
      '再看開頭的 5❤️4❤️。想像轉牌發了 A❤️。對面四條，你拿到的卻是 A❤️2❤️3❤️4❤️5❤️ 同花順。就連河牌配對，也救不了他的四條。',
      '固定兩家的牌，還有四十五張沒看見的牌，轉河兩張不分先後共有 990 種組合。只要有 A❤️，搭配另外四十四張裡的任一張，原本對面會贏的情況全都翻過來了。',
      '還有 6❤️。搭配剩下的三張 2、三張 3、三張 6，對面有葫蘆，你卻有六高同花順。再多九次，合計五十三次。五十三除以 990，正好是圖上前兩列相差的 5.35%。'
    ],chart:chart('把 HJ 的 AA 和小盲的 54s 各換一種花色，看 AA 的攤牌權益',()=>[
      ['AA 無紅心 · 對黑桃','AsAc','5s4s'],['AA 無紅心 · 對紅心','AsAc','5h4h'],
      ['AA 有紅心 · 對黑桃','AhAs','5s4s'],['AA 有紅心 · 對紅心','AhAs','5h4h']
    ].map(([label,aces,hand])=>[label,showdown(wheel,aces,hand)]),
      '後兩列改成 HJ 拿 A❤️A♠️。這時小盲等不到 A❤️，HJ 自己還能靠轉河連兩張紅心湊同花。',null,'%',2)},
    {title:'如果 HJ 願意打很大，還能期待贏九成嗎？',paragraphs:[
      '先假設 HJ 拿翻前開進來的每一手都陪你攤牌。5❤️4❤️ 能分到約 94%。聽起來非常好，可是 HJ 翻牌完全沒中的那些牌，真的會陪你把 77.7bb 打完嗎？',
      '換個假設。先只留 HJ 的兩對以上，把每一手都發完轉牌和河牌。你的 5❤️4❤️ 還有約 75%，換成 5♠️4♠️ 剩約 70%。對手越常拿到暗三條，剛才那五十三次的差距就越值得留意。',
      '用這兩個假設，可以看出對手留下哪些牌有多重要。實戰他當然也可能拿聽花、聽順或一對加聽牌來加注，實際碰到的範圍要照當時的行動重新估。'
    ],chart:chart('這次看小盲的順子，對 HJ 哪一段牌攤牌？',()=>[false,true].flatMap(onlyStrong=>
      fives.map(([label,h])=>[(onlyStrong?'兩對以上 ':'全部 ')+label,equity(smallRun,'HJ',wheel,h,onlyStrong?strong:null)])),
      '後兩列先做一次假設，把只有一對或還沒成牌的都拿掉。這個篩選沒有指定 HJ 真正拿什麼牌加注。')},
    {title:'把 HJ 換成 CO，同花色的順子也能分出輸贏',paragraphs:[
      '現在讓 CO 也能拿 54s。你拿黑桃那組，CO 剩下的三組裡面有 5❤️4❤️。看起來都一樣大，轉牌再來一張紅心，對方就有同花。自己改拿 5❤️4❤️，就能靠紅心轉牌贏過其他花色的 54s。',
      '你拿黑桃，和 HJ 的兩對以上比能分到約 70%，換成 CO 剩約 65%。你拿紅心，對兩個位置卻只差 1% 以上。同樣多了一批能跟你平分底池的牌，花色決定誰更容易把平分變成獨贏。'
    ],chart:chart('固定你手裡的 54s，對方只留兩對以上',()=>fives.flatMap(([label,h])=>deep.map(m=>
      [label+' 對 '+m.opener,equity(m,m.opener,wheel,h,strong)])),
      '你手裡已經拿了一組 54s，CO 最多就只剩三組。每一列都先扣掉你手上的牌，再把對手的組合重新加權。')},
    {title:'這套看法能帶到別的三連張嗎？',paragraphs:[
      '回頭看整組三連張。30bb 時小盲對 CO 比對 HJ 更常領打。到 80bb，順序倒過來了。要是只記「前位開得緊，小盲可以在連張上多打」，第一桌就會記反。',
      '遇到 765 可以照剛才的方法，把 54 換成 98、84 和 43，分別問兩家能不能帶到翻牌。接著區分哪一手是最大的順子，哪一手會撞上已經比自己更大的牌。最後才看有沒有聽花，以及兩家各剩幾個底池可以打。',
      'A32 告訴我們怎麼拆解一張牌。整組三連張還有其他高度、花色和翻前範圍的變化。要解釋整組的方向，就得把這些牌面也一張張拿出來比較。'
    ],chart:chart('三連張上，同樣深度換一個開池方，小盲多常領打？',()=>hijacks.flatMap((m,i)=>
      [m,cutoffs[i]].map(x=>[x.depth+'bb 對 '+x.opener,group(x).bet])),
      '30bb 先看 CO 較高，50bb 換成 HJ 較高，80bb 差距進一步拉開。','raise','%',2)}
  ],
  transfer:'50bb，HJ 在 A32 上也有 54s。能拿 80bb 那桌的推論直接套用嗎？',
  resolution:'50bb 的 HJ 有約一組 54s，雖然比小盲的兩組少，卻已經能拿到同樣大的牌。若你還拿黑桃，就連對方會不會有紅心那一組也得重新考慮。',
  rule:'先找翻前哪一步拿掉了最大的牌。再分開看強牌的組數、占比，以及真碰到另一手強牌時，誰還有額外的 outs。'
});

export const smallBlindFlops=[eights,sameEight,betEight,straight];
