import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,versus} from './defence-ranges.js';
import {byDepth,byHand,callEV,round} from './rfi-evidence.js';

const bigBlind={25:'c25-BB-SB',30:'c30-BB-SB',35:'br-c35-SB-R3.5',40:'br-c40-SB-R3.5',50:'c50-BB-SB'};
const smallBlind={35:'br-c35-SB-R3.5-R9',40:'br-c40-SB-R3.5-R9',50:'d50-SB-BB-3',
  60:'br-c60-SB-R4-R11',80:'d80-SB-BB-3',100:'br-c100-SB-R4-R12'};
const vsPush={25:'bc25-R3-RAI',30:'d30-SB-BB-3jam',35:'br-c35-SB-R3.5-RAI',40:'br-c40-SB-R3.5-RAI'};
const vsFour={50:'d50-SB-BB-4',60:smallBlind[60]+'-R20',80:'d80-SB-BB-4',100:smallBlind[100]+'-R27'};
const againstFifth={50:'bc50-R3.5-R9-R17-RAI',60:vsFour[60]+'-RAI',100:vsFour[100]+'-RAI'};
const backTo35=smallBlind[35];
const middle=[30,35,40,50];
const short=[25,30,35,40];
const deep=[50,60,80,100];
const deepAces=['AA','KK'];
const pocketPairs=['44','55'];

function remaining(id,hero,villain){
  const group=versus(id,hero,'RAI');
  const row=group.kept.find(r=>r.name===villain);
  if(!row)throw new Error('Missing shove '+[id,hero,villain].join(' '));
  return row;
}

// If the outstanding bet is matched in these equal-stack blind battles,
// both blinds have put in that amount. The table's antes contribute 1bb.
const spr=(depth,bet)=>round((depth-bet)/(2*bet+1));

const slowPlay={
  slug:'open-aces',focus:'AA',tags:['25bb','30bb','35bb','40bb','50bb','60bb','80bb','100bb','AA','KK','QQ','SPR'],
  title:'大盲拿 AA，25bb 平跟、50bb 加到 9bb，為什麼 100bb 遇到 4bet 又平跟？',
  aim:'從小盲願意繼續的組合和翻牌後剩下的籌碼，看大對子要在哪一步把底池造大',
  nodeIds:[bigBlind[25],...middle.map(d=>bigBlind[d]),backTo35,...deep.map(d=>vsFour[d])],
  focusByNode:{[backTo35]:'A9o'},
  holding:'AsAh',
  intro:'兩人各 25bb，小盲開到 3bb，大盲拿 A♠️A❤️。加到 8bb，有機會讓小盲再補 5bb。只補 2bb 平跟，則能把小盲較弱的牌留到翻後。這份解拿 AA 每次都平跟。',
  question:'加深到多少，AA 才開始覺得平跟會來不及賺？',
  feedback:'先固定大盲第一次面對開池的情境。再往後走一步，會看到同樣拿 AA，有時值得主動加注，有時反而希望對手繼續拿著邊緣牌。',
  sections:[
    {
      title:'先找 AA 從平跟改成加注的位置',
      paragraphs:[
        '25bb 平跟以後，兩家各剩 22bb，底池有 7bb。即使翻前沒有再加注，翻牌後也只要打進三個多底池，就能把籌碼放完。',
        '從 30bb 到 50bb，小盲都開到 3.5bb，大盲再加注的尺寸都可以選 9bb。把這幾桌串起來看，AA 在哪裡開始離開平跟？',
        '35bb 還有約三分之二平跟，40bb 已經很少跟了，剩下的全部改成加到 9bb。這裡還有全下可選，但五個深度都沒有拿 AA 直接推。'
      ],
      chart:chart('小盲直接開池，大盲 AA 平跟比例',()=>byDepth([25,...middle],d=>rate(bigBlind[d],'C','AA')),
        '25bb 是開到 3bb，後四桌都是開到 3.5bb。35bb 到 40bb 的變化發生在同一個開池價。','call')
    },
    {
      title:'頻率一下跳了六成，兩個選項到底差多少？',
      paragraphs:[
        '用大盲加到 9bb 的 EV 減去平跟的 EV。差額是正的，代表先把底池造大更有利。',
        '35bb 和 40bb 的頻率看起來差很大，這兩個深度的 EV 差卻都在 0.01bb 以內。落在這個區間，混合比例可能受求解收斂影響。',
        '把兩端拉開看，30bb 先加注會少賺 0.146bb，到了 50bb 只平跟反而少賺 0.419bb。學這手牌，兩端的取捨比精確記住過渡區的比例有用。'
      ],
      chart:chart('大盲 AA 加到 9bb 的 EV 減去平跟',()=>byDepth(middle,d=>gap(bigBlind[d],'AA','R9','C')),
        '兩端的差距有實際代價，中間兩桌跟與加都很接近。',null,'bb')
    },
    {
      title:'35bb，QQ 和 KK 已經先走了',
      paragraphs:[
        '同樣是小盲開 3.5bb。大盲拿 QQ 或 KK，兩手都已經全部加到 9bb。AA 明明比較強，為什麼還有這麼多平跟？',
        '先看 QQ。讓小盲帶著 K 或 A 看翻牌，出現高過自己口袋對的牌，之後要向較弱的牌拿價值就比較難判斷。KK 只怕一種高牌，AA 連這個顧慮都沒有。',
        '所以 QQ 現在加注，還有機會讓一些能反超自己的牌棄牌。AA 比較有條件讓對手留著這些牌。另一個差別要從小盲手上剩下幾張 A 來看。'
      ],
      chart:chart('35bb 大盲加到 9bb，比平跟多賺多少',()=>byHand(['QQ','KK','AA'],h=>gap(bigBlind[35],h,'R9','C')),
        'QQ 平跟的機會成本最明顯。KK 只差 0.016bb，AA 幾乎打平。',null,'bb')
    },
    {
      title:'大盲拿走兩張 A，小盲少了哪些能反推的牌？',
      paragraphs:[
        '35bb 小盲開池被加到 9bb，AQs 會全部推，A9o 也有約四分之三會推。現在把大盲拿 KK 和拿 AA 的情況分開。',
        '拿 KK，四種花色的 AQs 都還有機會出現。拿 AA，直接去掉其中兩種。A9o 也少掉一半，只是它最開始就有一部分 limp，剩下開池的又沒有全部直接推，所以用加權組數表示。',
        '大盲拿 AA 當然很想收到 AQs 的全下，偏偏自己手上這兩張 A，讓對方比較難湊出這手牌。反過來拿 KK，也會移除一些 Kx。還要把其他手牌一起算進去，才看得出整體方向。'
      ],
      chart:chart('估算小盲還有幾組 AQs、A9o 能推回來',()=>['AQs','A9o'].flatMap(v=>
        deepAces.map(h=>[h+' 時剩 '+v,round(remaining(backTo35,h,v).w)])),
        '每列都從小盲已經開池的手牌出發，乘上全下頻率，再扣除大盲手上的兩張牌。',null,'組')
    },
    {
      title:'把小盲整個範圍加回來',
      paragraphs:[
        '這次把扣除大盲兩張底牌後，小盲所有能開到 3.5bb 的組合加起來當分母。面對大盲加到 9bb，小盲有多少會棄牌？又有多少會直接推？',
        '大盲從 KK 換成 AA，小盲更常棄牌，估計棄牌率相差約 2.3%。小盲也更少全下，估計全下率相差約 2.2%。',
        '拿弱牌想偷池時，小盲越常棄牌越好。拿 AA 時，反而希望小盲跟注或再加注。這裡依牌型和行動權重估算，沒有把前面六家的棄牌資訊算進去。要判斷這個差別值多少錢，仍然回頭看跟和加的 EV。'
      ],
      chart:chart('35bb 大盲加到 9bb，估算小盲的兩種回應',()=>['F','RAI'].flatMap(c=>
        deepAces.map(h=>[h+' 遇到'+(c==='F'?'蓋牌':'全下'),percent(versus(backTo35,h,c).share)])),
        '沒有列出的部分，還包括小盲跟 9bb 和再加到 15bb。',['fold','fold','jam','jam'])
    },
    {
      title:'這個阻擋一直都在，50bb 為什麼還是加？',
      paragraphs:[
        '把翻牌時剩下的有效籌碼除以底池，得到SPR。如果希望最後打光，這個數字可以幫忙估計接下來還要讓多少錢入池。',
        '小盲開到 3.5bb，大盲跟，兩家加上 1bb 前注，底池有 8bb。如果大盲先加到 9bb，小盲跟，底池就有 19bb。',
        '50bb 平跟以後，要在剩下三條街打進將近六個底池。小盲只要有一條街不願意放錢，就很難把價值收滿。翻前先加到 9bb，即使有些牌現在就會放棄，願意跟的那批只剩兩個多底池。這筆差別會隨深度放大。'
      ],
      chart:chart('小盲開 3.5bb，兩條路進翻牌時的 SPR',()=>[35,50].flatMap(d=>[
        [d+'bb 平跟',spr(d,3.5)],[d+'bb 加到 9bb',spr(d,9)]
      ]),'第二條路假設小盲跟到 9bb。這裡只算籌碼和底池，還沒有假設翻後怎麼打。',['call','raise','call','raise'],'倍')
    },
    {
      title:'底池已經夠大，AA 又可以放慢',
      paragraphs:[
        '再往後走一步。50bb 小盲開到 3.5bb，大盲 AA 加到 9bb，小盲又加到 17bb。大盲現在只要跟，底池就是 35bb，兩家各剩 33bb。翻牌還沒發，SPR 已經不到 1。',
        '加深到 100bb，小盲開 4bb，大盲加到 12bb，小盲再加到 27bb。大盲如果跟，底池 55bb，後手 73bb。只剩約 1.33 個底池，沒有一開始看起來那麼深。',
        '這四桌大盲拿 AA 遇到小盲的非全下 4bet，全部平跟。100bb 還有加到 43bb 的選項，也比平跟少賺 0.932bb。這一步再逼小盲棄牌的代價，看起來比急著把底池造大更值得擔心。'
      ],
      chart:chart('大盲 AA 已經 3bet，面對 4bet 跟比推多賺多少',()=>byDepth(deep,d=>gap(vsFour[d],'AA','C','RAI')),
        '由淺到深，小盲分別加到 17、20、26、27bb。這裡比較的是大盲收到再加注之後的選擇。',null,'bb')
    }
  ],
  transfer:'拿到大對子想慢打，先試算只跟以後的 SPR，再想對手有哪些現在會蓋、之後還可能多放錢的手牌。',
  resolution:'大盲第一次遇到開池，25bb 拿 AA 可以平跟，50bb 值得先把底池造大。到 100bb 遇到 27bb 的 4bet，底池又夠大了，平跟能讓對方留下更多牌。',
  rule:'同一手牌可以先加再跟。每次輪到自己，都重新看一眼還有幾個底池的錢要放。'
};

const weakAce={
  slug:'open-deuce',focus:'A2o',tags:['25bb','30bb','35bb','40bb','50bb','A2o','KQo','KQs','55','Q5o','3bet jam'],
  title:'小盲開 3.5bb，大盲 A2o 和 55 都少推了，哪些改成 3bet，哪些平跟？',
  aim:'用小盲 KQo 能不能跟注全下，理解大盲直接推、非全下 3bet 和平跟各自想留下誰',
  nodeIds:[...middle.map(d=>bigBlind[d]),...short.map(d=>vsPush[d]),backTo35,smallBlind[50],vsFour[50]],
  focusByNode:{...Object.fromEntries(short.map(d=>[vsPush[d],'KQo'])),[backTo35]:'KQo',[smallBlind[50]]:'ATo'},
  holding:'Ac2h',
  intro:'雙方各有 30bb，小盲直接開到 3.5bb。大盲拿 A☘️2❤️，約 98% 直接推。換成 55，約 87% 也會推。把籌碼加深到 50bb，兩手都不推了。',
  question:'既然都能推 30bb，深一點的時候要一起改成加到 9bb 嗎？',
  feedback:'先追 A2o。把小盲手上的 KQo 翻開，分別讓大盲推到底和加到 9bb，會更容易看出兩種加注在爭取什麼。',
  sections:[
    {
      title:'先固定開池價，看 A2o 怎麼收掉全下',
      paragraphs:[
        '30bb 到 50bb，小盲都開到 3.5bb，大盲平跟的價格都是 2.5bb。如果直接推，小盲棄牌，大盲能拿下的底池也都是 5.5bb。',
        '但小盲真的跟注全下，30bb 的大盲要再放 29bb，50bb 要再放 49bb。看一下每多帶一些籌碼進來，A2o 的全下怎麼變。',
        '30bb 推比跟多賺 0.025bb，35bb 差距縮到 0.004bb。到 40bb，跟、加到 9bb、全下三個選項的 EV 都顯示 0.749bb。50bb 才明確看得出來，推比跟少賺 0.114bb。'
      ],
      chart:chart('大盲拿 A2o 面對小盲開 3.5bb，直接推多少',()=>byDepth(middle,d=>rate(bigBlind[d],'RAI','A2o')),
        '中間兩個深度還能混用。幾個 EV 很接近時，混合比例也可能隨求解收斂而變。','jam')
    },
    {
      title:'小盲拿 KQo，什麼時候不能跟注全下？',
      paragraphs:[
        '大盲的全下會讓小盲哪些牌難決定？先挑 KQo。這手牌沒有 A，遇到小對子有兩張高牌可以追。碰到比較弱的 A，也有兩張牌可以反超。',
        '25bb 小盲開到 3bb，被推要補 22bb 打 51bb。30bb 開到 3.5bb，要補 26.5bb 打 61bb。兩次的門檻都在 43% 左右。',
        '25bb 還能跟注全下，30bb 跟注和棄牌的 EV 都是零。到 35bb，門檻只升到 44.37%，跟下去卻會少賺 1.079bb。用 31.5bb 的成本加回跟注 EV，再除以 71bb，反推 KQo 只分得到約 42.85%。門檻變高，對手拿來推的牌也換了。'
      ],
      chart:chart('小盲 KQo 開池後跟注大盲全下，比棄牌多賺多少',()=>byDepth(short,d=>callEV(vsPush[d],'KQo')),
        '25bb 小盲開 3bb，後三桌開 3.5bb。50bb 大盲面對這個開池從不直接推，小盲就不會在這一步碰到全下。','call','bb')
    },
    {
      title:'把 35bb 的全下換成 9bb',
      paragraphs:[
        '小盲只要再補 5.5bb，兩家就能打 19bb 的底池。KQo 遇到全下得棄牌，碰到 9bb 卻有九成多會跟，其餘會自己推回去。',
        '大盲拿 A2o 如果成功讓 KQo 棄牌，等於不再讓這兩張牌有機會反超。兩手直接攤牌，KQo 還有 42.28%。讓一手現在落後、卻可能在後面追過去的牌放棄，這就是拒絕權益。',
        '把小盲的 KQo 換成 KQs，加到 9bb 和推到底都留得住這手牌。大盲推的時候，能拿到的棄牌率要分清楚來自哪些牌。看到 KQo 會走，還不能把同花那四組一起算進去。'
      ],
      chart:chart('35bb 小盲跟到 9bb 或跟注全下，相對於棄牌的 EV',()=>['KQo','KQs'].flatMap(h=>[
        [h+' 跟到 9bb',callEV(backTo35,h)],[h+' 跟注全下',callEV(vsPush[35],h)]
      ]),'兩種跟注分別面對大盲的兩個範圍。跟到 9bb 的數字也含翻後的價值。','call','bb')
    },
    {
      title:'跟進來的牌換成 ATo，55 和 A2o 差很多',
      paragraphs:[
        '35bb、40bb 小盲拿 ATo 開池，遇到大盲全下都會跟注全下。單獨對上 ATo，大盲拿 A2o 只有 28.85% 權益，拿 55 卻有 53.52%。',
        '55 不會被更好的 A 壓住踢腳，也願意平跟 2.5bb，讓小盲帶著還沒成對的牌進翻牌。A2o 如果想用比較小的代價爭取棄牌，還有加到 9bb 這條路。',
        '40bb 的 55 有 57.5% 推，剩下全部跟。50bb 全部平跟。A2o 到 50bb 還有將近四分之三加到 9bb。原本一起推的兩手，最後只有一手經常拿去加到 9bb。'
      ],
      chart:chart('大盲加到 9bb，A2o 和 55 各用了多少',()=>[40,50].flatMap(d=>
        ['A2o','55'].map(h=>[d+'bb '+h,rate(bigBlind[d],'R9',h)])),
        '兩手都減少全下，但 55 省下來的全下都回到平跟。','raise')
    },
    {
      title:'55 沒有加注，代表加注代價很大嗎？',
      paragraphs:[
        '50bb 大盲拿走一張 A，小盲能用來再加注的強 A 會少一些。依小盲各手牌的權重扣掉大盲兩張牌，估算大盲拿 A2o 加到 9bb，約有 39.6% 能收到棄牌。',
        '假設把同一套小盲應對拿來算 55，估計只拿到 37.1% 棄牌。這裡只是做移牌比較，沒有重新求解，也沒計入前面六家棄牌。回到 solver 的 EV，兩手加到 9bb 和平跟分別差多少？',
        '原來 55 加到 9bb 只比平跟少 0.002bb。A2o 的跟和加則剛好打平。這兩手值得比較的是靠什麼讓加注有價值，看到一手 73.5% 加注、另一手完全不加，還不用急著畫出一條絕對的分界。'
      ],
      chart:chart('50bb 大盲加到 9bb 的 EV 減去平跟',()=>byHand(['A2o','55','Q5o'],h=>gap(bigBlind[50],h,'R9','C')),
        '第三手 Q5o 加注比跟多賺 0.017bb。接著把棄牌的 EV 也放進來。',null,'bb')
    },
    {
      title:'Q5o 加注比平跟划算，為什麼有時還會棄牌？',
      paragraphs:[
        '50bb 大盲拿 Q5o，平跟會虧 0.017bb，加到 9bb 剛好回到零，棄牌也是零。所以 Q5o 有一半多加注，其餘棄牌。拿 A2o，平跟和加注卻都能賺 0.566bb。',
        '往前看 30、35、40bb，Q5o 也會拿去加到 9bb。這四桌加注相對於棄牌的 EV 都只有 0 到 0.002bb。',
        '大盲用 9bb 的範圍有很強的價值牌，也有這種接近平跟下緣的牌。這是常說的極化，強牌希望對手繼續，弱端更希望現在拿下底池。中間還會混進 A2o 這種跟也有價值的牌。'
      ],
      chart:chart('小盲開 3.5bb，大盲 Q5o 加到 9bb 的比例',()=>byDepth(middle,d=>rate(bigBlind[d],'R9','Q5o')),
        '加注用得多，可能只是因為其他選項也賺不到錢。','raise')
    },
    {
      title:'真的碰到小盲加回來，哪裡該停？',
      paragraphs:[
        '50bb 大盲加到 9bb，小盲再加到 17bb。大盲只要跟 8bb，底池就有 35bb。現在價格看起來更便宜，卻要面對小盲從開池範圍再挑過一輪的牌。',
        '把 A2o 和 Q5o 都試一次。先看平跟，兩手都會虧。再試著推 50bb，兩手的損失都變大。',
        '所以大盲兩手都會棄牌。這也解釋了為什麼小盲收到 9bb 之後，有空間用一部分牌再加一次。只要能趕走大盲這些 3bet 的弱端，就有機會在翻前拿下底池。下一步就是找小盲想拿哪些牌來做。'
      ],
      chart:chart('50bb 大盲遇到 17bb，跟或推相對於棄牌的 EV',()=>['A2o','Q5o'].flatMap(h=>[
        [h+' 跟',callEV(vsFour[50],h)],[h+' 推',gap(vsFour[50],h,'RAI','F')]
      ]),'即使跟注只要補 8bb，這兩手都已經沒有值得繼續的選項。',['call','jam','call','jam'],'bb')
    }
  ],
  transfer:'看到小盲用 KQo 跟你的 9bb，卻會對大盲全下蓋牌，先檢查這個深度的 KQs 和 ATo 是否仍會跟注全下，再決定要不要擴大全下。',
  resolution:'30bb 大盲 A2o 和 55 都常推。50bb A2o 改以加到 9bb 為主，55 平跟。A2o 和 55 的跟與加都很接近，換成 Q5o，問題就變成該加到 9bb 還是棄牌。',
  rule:'拆出全下能趕走誰，再比較非全下加注和平跟。最後別忘了把棄牌放回來，才能分清楚一手牌是想加注，還是跟了更差。'
};

export const openPrices=[slowPlay,weakAce];

const fourBet={35:'R15',40:'R17',50:'R17',60:'R20'};
const lateJam={50:'d50-SB-BB-4jam',100:smallBlind[100]+'-RAI'};

const fives={
  slug:'open-fives',focus:'55',tags:['35bb','40bb','50bb','60bb','44','55','66','A5o','4bet','5bet'],
  title:'50bb 小盲開池遇到 9bb，44 全部直接推，55 怎麼願意讓大盲再推一次？',
  aim:'比較小盲直接推和加到 17bb 之後，哪些大盲的牌會從蓋牌改成反推',
  nodeIds:[smallBlind[50],'c40-SB','c50-SB',backTo35,smallBlind[40],smallBlind[60],
    bigBlind[50],lateJam[50],vsFour[50],againstFifth[50],againstFifth[60]],
  focusByNode:{[bigBlind[50]]:'A5o',[lateJam[50]]:'A5o',[vsFour[50]]:'A5o'},
  holding:'5s5d',
  intro:'小盲 5♠️5🔷 開到 3.5bb，大盲加到 9bb。兩人各有 50bb。小盲有九成多只加到 17bb，留著 33bb 等大盲決定。把兩張 5 都換成 4，卻變成全部推到底。',
  question:'這一級口袋對，打到哪一手牌才真的有差？',
  feedback:'先跟著 55 走到 17bb，看看大盲手上哪些牌有機會自己推進來。等找到那手牌，再把 55 換回 44 比較。',
  sections:[
    {
      title:'拿到 55，有多少會先開到 3.5bb？',
      paragraphs:[
        '先往前倒一步。小盲手上的 55 有六組。這六組裡面，50bb 只有 7% 會開到 3.5bb，其餘都先 limp。',
        '也就是說，在還沒指定大盲手牌之前，這一條線裡只有約 0.42 組 55。換成 44，六組裡有兩成會主動開，約 1.2 組。',
        '兩個深度的開池價格相同。加深之後，這兩手都更常先 limp。接下來看到的九成加到 17bb、全部推，分母都是已經開池又碰到大盲 3bet 的那一小部分。'
      ],
      chart:chart('小盲第一次行動，這手牌直接開到 3.5bb 的比例',()=>[40,50].flatMap(d=>
        pocketPairs.map(h=>[d+'bb '+h,rate('c'+d+'-SB','R3.5',h)])),
        '50bb 小盲拿 55，最常見的第一步仍是 limp。','raise')
    },
    {
      title:'到了 50bb，小盲再加注更常留後手',
      paragraphs:[
        '35bb 小盲開到 3.5bb，大盲加到 9bb。小盲可以加到 15bb，但整個範圍用不到 1%，直接推卻有 15.41%。',
        '40bb 和 50bb 一樣先開 3.5bb、被加到 9bb，現在都可以用 17bb 做非全下 4bet。到了 60bb，開池變成 4bb，大盲加到 11bb，小盲可以加到 20bb。',
        '看整個小盲的範圍，到了 50bb，加到 17bb 已經超過直接推。小盲投入較少的籌碼，就能打掉大盲的一部分牌。大盲若想繼續，還能自己選擇跟或推。'
      ],
      chart:chart('小盲遇到非全下 3bet，再加注但保留後手的比例',()=>byDepth([35,40,50,60],d=>rate(smallBlind[d],fourBet[d])),
        '35bb 加到 15bb，40、50bb 加到 17bb，60bb 加到 20bb。這是整個開池範圍收到 3bet 後的比例。','raise')
    },
    {
      title:'把 44 和 55 放回這個尺寸',
      paragraphs:[
        '40bb 的兩手小對子，碰到 9bb 都只有兩個選擇真的在用，推到底或加到 17bb。沒有平跟，也沒有棄牌。',
        '把兩人籌碼加到 50bb，小盲和大盲前兩次下注的價格都維持原樣。看哪手牌先大量挪到 17bb。',
        '55 從四成多變成九成多，44 原本就很少加到 17bb，現在連那一點也不見了。為什麼同樣是小對子，只有一手跟著整體方向走？'
      ],
      chart:chart('已經遇到 9bb，小盲加到 17bb 的比例',()=>[40,50].flatMap(d=>
        pocketPairs.map(h=>[d+'bb '+h,rate(smallBlind[d],'R17',h)])),
        '這四列剩下的部分，都是小盲直接推到底。','raise')
    },
    {
      title:'最值得追的是 44 堅持要推的原因',
      paragraphs:[
        '40bb 的 44 推比加到 17bb 多 0.002bb，55 則少 0.003bb。兩手在兩個尺寸間都接近打平，不能從混合比例斷定哪個尺寸好很多。',
        '到 50bb 和 60bb，55 仍然差得不多。反而是 44，兩桌如果都跟著 55 用小尺寸，會少賺超過 0.1bb。',
        '想了解差在哪裡，可以先問直接推到底時，大盲有哪些牌被迫放棄？如果加到 17bb，這批牌還有沒有機會跟進來，甚至反過來給小盲一個全下？'
      ],
      chart:chart('小盲直接推的 EV 減去非全下 4bet',()=>[50,60].flatMap(d=>
        pocketPairs.map(h=>[d+'bb '+h,gap(smallBlind[d],h,'RAI',fourBet[d])])),
        '50bb 比的是加到 17bb，60bb 比的是加到 20bb。55 在 50bb 的差異仍可能受收斂影響。',null,'bb')
    },
    {
      title:'換到大盲，拿 A5o 走一次',
      paragraphs:[
        '50bb 小盲開到 3.5bb，大盲拿 A5o，有 32% 會加到 9bb。如果小盲推到底，大盲要跟 41bb，跟注比棄牌少賺 5.555bb。這批 A5o 一張都不留。',
        '小盲如果只加到 17bb，大盲 A5o 可以補 8bb 看翻牌，也可以利用手上的 A，擋掉一些會跟到底的 AA 和 AK，推回去逼小盲放棄。',
        '這份解選了全部反推。再把大盲的 5 換成 4，這手 A4o 本來就只有 2% 先加到 9bb。到了 17bb 這一步，跟和推都虧，全部棄牌。只用有沒有 A 來選反推的牌，還少比較了另一張。'
      ],
      chart:chart('50bb 大盲已放 9bb，現在繼續比棄牌多賺多少',()=>[
        ['A5o 跟注全下',callEV(lateJam[50],'A5o')],['A5o 跟到 17bb',callEV(vsFour[50],'A5o')],
        ['A5o 再推',gap(vsFour[50],'A5o','RAI','F')],['A4o 再推',gap(vsFour[50],'A4o','RAI','F')]
      ],'後兩列都是大盲先碰到 17bb，再選擇推 50bb。',['call','call','jam','jam'],'bb')
    },
    {
      title:'A5o 推回來，口袋對的那一級就有差了',
      paragraphs:[
        '把 A5o 的兩張牌翻開。碰到 44，A 和 5 都有機會讓大盲反超。碰到 55，光來一張 5，大盲只中一對，小盲卻已經是三條。',
        '假設兩手小對子都遇到這手 A5o，單獨看攤牌權益，再換成大盲拿 AKo 當對照。',
        '碰到 AKo，兩手差不到 1%。碰到 A5o，差了將近 13%。所以小盲如果想留給大盲用 A5o 反推的機會，55 比 44 更樂見這件事。',
        '還有一個相反方向的效果。55 自己拿走兩張 5，大盲可用的 A5o 也少掉一半。44 實際上沒有加到 17bb，這裡只用單手對戰幫忙理解取捨，不能把 44 少賺的 0.141bb 都歸給 A5o。'
      ],
      chart:chart('指定大盲的全下牌，兩手小對子的單挑權益',()=>['A5o','AKo'].flatMap(v=>
        pocketPairs.map(h=>[h+' 對 '+v,percent(remaining(vsFour[50],h,v).eq)])),
        'A5o 和 AKo 都能從大盲加到 9bb，再對 17bb 反推。這張圖只算指定的兩手牌，下一步再看整體跟注全下的價值。')
    },
    {
      title:'真要跟注全下，還得把大盲整個範圍放回來',
      paragraphs:[
        '小盲看不到大盲是 A5o 還是 AKo。50bb 已經放了 17bb，跟注全下要跟 33bb 打 101bb，門檻 32.67%。60bb 已經放了 20bb，跟 40bb 打 121bb，門檻 33.06%。',
        '把大盲其他會推的牌都算回來，55 和 66 在這兩個深度都跟得很舒服。50bb 小盲如果拿 A4o 加到 17bb，被推卻要放掉，跟注會少賺 3.822bb。',
        '同一個 17bb 裡面，有 55 這種希望大盲反推的牌，也有 A4o 這種希望靠大盲棄牌直接拿下底池的牌。大盲知道小盲有可能會棄牌，才有理由把一些 A5o 放進全下。'
      ],
      chart:chart('小盲做了非全下 4bet，跟注大盲全下相對於棄牌',()=>[50,60].flatMap(d=>
        ['55','66'].map(h=>[d+'bb '+h,callEV(againstFifth[d],h)])),
        '這次對手是各自走到這一步的大盲全下範圍。55 和 66 在兩桌每次都會跟注全下。','call','bb')
    }
  ],
  transfer:'大盲拿 A5o 對小 4bet 反推之前，先看小盲用哪些牌加到 17bb，遇到全下又會棄牌。如果對手面對 3bet 連這些弱 A 都直接棄牌，下一輪想靠全下拿到棄牌就更難了。',
  resolution:'50bb 小盲 44 主動推，能讓大盲 A5o 現在就放棄。55 加到 17bb，反而歡迎 A5o 自己推進來。55 直接推也只少賺 0.004bb，真正要小心的是把 44 照著 55 打。',
  rule:'想給對手反推的空間之前，先想他會多拿什麼牌推，自己的兩張牌對這一批還剩多少權益。'
};

const hundred=smallBlind[100];
const jam80='d80-SB-BB-4jam';
const fortyThree=vsFour[100]+'-R43';
const wheelAces=['A4s','A5s'];

const wheel={
  slug:'open-wheel',focus:'A4s',tags:['60bb','80bb','100bb','A4s','A5s','AKo','T9s','4bet jam','5bet'],
  title:'小盲開到 4bb，80bb 幾乎不再推，100bb 怎麼又多了 A4s 和 A5s？',
  aim:'從很少走到的全下裡，分清楚哪手牌在爭取棄牌，哪手牌願意跟注全下',
  nodeIds:[hundred,'c100-SB',smallBlind[60],smallBlind[80],jam80,lateJam[100],
    'br-c100-SB-R4',vsFour[100],againstFifth[100],fortyThree],
  focusByNode:{[jam80]:'T9s',[lateJam[100]]:'T9s',[againstFifth[100]]:'AJo',[fortyThree]:'AQo'},
  holding:'As4s',
  intro:'小盲 A♠️4♠️ 開到 4bb，大盲加到 12bb。兩人各有 100bb，小盲會平跟，也會直接推。把雙方籌碼都減到 80bb，前面兩次加注價格完全一樣，這手牌反而都跟。',
  question:'越深，A4s 越適合拿來推嗎？',
  feedback:'先看全部開池牌裡有多少會推，再找出推進去的這幾組。這個例子有兩個容易看反的地方，一個是比例的分母，另一個是主動推和跟注全下的差別。',
  sections:[
    {
      title:'先把 100bb 這一小段推找出來',
      paragraphs:[
        '小盲開到 4bb，大盲在 60bb 加到 11bb，在 80bb 和 100bb 都加到 12bb。小盲這時推到底，叫做 4bet jam。',
        '從 60bb 到 80bb，這個選項幾乎消失，100bb 又多了一點。先看清楚刻度，這三列都是小盲已經開池、收到大盲非全下 3bet 之後的比例。',
        '100bb 更常遇到的決定，還是哪些牌跟 12bb，哪些牌加到 27bb，兩者各占約 34% 和 15%。全下只有 0.85%。這一小段適合拿來理解範圍怎麼組合。'
      ],
      chart:chart('小盲開 4bb 遇到 3bet，整個範圍直接推多少',()=>byDepth([60,80,100],d=>rate(smallBlind[d],'RAI')),
        '60bb 的 3bet 是 11bb。最後兩桌才是同樣開 4bb、加到 12bb。','jam')
    },
    {
      title:'A4s 有三成會推，整體怎麼不到 1%？',
      paragraphs:[
        '100bb 拿 A4s，小盲第一次行動只有 14% 會開到 4bb。四組同花牌乘上 14%，只剩 0.56 組。這一小部分遇到 12bb，再乘上約 32.86% 的全下頻率，只剩 0.184 組。',
        'A5s 有 35% 先開，碰到 12bb 只推 12%。一開始比較常開，最後推進去的量卻比 A4s 還少一點。把剩下的 AKo 也算進來。',
        '三手合計約 1.12 組。按這個算法，將近七成來自 AKo。A4s 和 A5s 加起來才約三成。實戰遇到這種推，光看其中有幾種弱 A，很容易把它想得太鬆。'
      ],
      chart:chart('100bb 小盲直接推的加權組數',()=>byHand(['AKo',...wheelAces],h=>{
        const n=nodes[hundred];
        return +comboWeight(h,n.hands[h],n.actions.findIndex(a=>a.jam)).toFixed(3);
      }),'每手用到達這一步的組數乘上推的比例，尚未指定大盲的兩張牌。','jam','組')
    },
    {
      title:'100bb 能推，真的比跟賺得多嗎？',
      paragraphs:[
        '80bb 的 A4s 幾乎都走 limp，只有約 1% 先開。這部分碰到 12bb，跟有 1.583bb，推只有 1.183bb。A5s 比較常先開，遇到 12bb 也有明顯的平跟優勢。',
        '100bb 的 A4s 和 A5s，兩手都還是平跟的 EV 略高。差距縮到 0.01bb 以內，解裡才開始出現混合。',
        'AKo 的情況又不一樣。100bb 的 AKo 可以加到 27bb，也可以推到底，兩者的 EV 只差 0.001bb。三手的替代選項都很好。這幾個小差值可能受收斂影響，平常打牌不需要看到 100bb 就主動多找弱 A 推。'
      ],
      chart:chart('小盲拿同花小 A，全下的 EV 減去跟 12bb',()=>[80,100].flatMap(d=>
        wheelAces.map(h=>[d+'bb '+h,gap(smallBlind[d],h,'RAI','C')])),
        '80bb 改推會明顯少賺，100bb 則接近打平。',null,'bb')
    },
    {
      title:'大盲哪幾手牌真的被推走了？',
      paragraphs:[
        '80bb 大盲加到 12bb 又遇到全下，要跟 68bb 打 161bb，門檻是 42.24%。100bb 要跟 88bb 打 201bb，門檻提高到 43.78%。',
        '先找兩手大盲真的會加到 12bb 的同花連張。拿 T9s 和 JTs，在兩桌分別試一次跟注全下。',
        '大盲 T9s 和 JTs 兩手在 80bb 都能跟注全下，100bb 卻都會棄牌。把整個大盲範圍放回來，棄牌率也從 66.20% 上升到 71.23%。小盲多冒了 20bb 風險，同時也能多拿到一些棄牌。',
        '80bb 小盲全下的總量只有 0.01%，這裡的大盲回應只適合用來看這份解的邊界。兩桌連小盲推的牌都不同，不能說跟注成本多了這一點，就能單獨造成這麼大的 EV 差。'
      ],
      chart:chart('大盲先加到 12bb，跟注小盲全下相對於棄牌',()=>['T9s','JTs'].flatMap(h=>
        [jam80,lateJam[100]].map(id=>[nodes[id].depth+'bb '+h,callEV(id,h)])),
        '這裡是大盲拿同花連張跟注全下，對手是小盲所有推進來的牌。','call','bb')
    },
    {
      title:'100bb 壓力也落到大盲的 AQ',
      paragraphs:[
        '大盲面對小盲直接推，拿 AKo 很適合跟注全下，AQo 跟注全下卻會虧接近 6bb。同樣是 AQ，換成同花的 AQs，跟注只比棄牌多 0.018bb。',
        '現在回頭看小盲的三手牌。拿 A4s 和 A5s，可以逼走壓住自己踢腳的 AQo、AJo，自己手上還拿走一張 A，減少大盲有 AA、AK 的機會。',
        '但這張 A 也擋到一部分原本會棄牌的 AQo 和 AJo。不能只數自己少碰到幾組 AA，就斷定推一定比平跟划算。這和剛才看到的兩手都還保留多數平跟，並不衝突。'
      ],
      chart:chart('100bb 大盲拿強 A 跟注全下，跟注比棄牌多賺多少',()=>byHand(['AKo','AQo','AQs','AJo'],h=>callEV(lateJam[100],h)),
        'AQs 還能跟注全下，AQo 已經明顯不夠。這裡比較的是小盲直接推到 100bb。','call','bb')
    },
    {
      title:'把 A4s 和 A5s 換到大盲手上',
      paragraphs:[
        '100bb 小盲開到 4bb。現在大盲拿 A4s，有 40.5% 加到 12bb，A5s 則有 67.5%。碰到小盲直接推，兩手跟下去分別虧 18.811bb 和 14.846bb，全部棄牌。',
        '小盲改加到 27bb，大盲有另一個選擇。底池已經有 40bb，自己推到底，小盲還要再補 73bb。這時同樣兩手牌，有多少會反過來推？',
        'A5s 有將近九成會推，A4s 約一半。看起來差很多，但兩手拿全下跟平跟比，都只多賺 0.003bb 以內。對大盲而言，現在有機會讓小盲放棄一部分已經加到 27bb 的牌，這才是跟上一個決定最大的差別。'
      ],
      chart:chart('大盲已加到 12bb，遇到小盲 27bb 時直接推多少',()=>byHand(wheelAces,h=>rate(vsFour[100],'RAI',h)),
        '兩手剩下的部分都跟 27bb。這裡是大盲做 5bet jam。','jam')
    },
    {
      title:'小盲真的會把哪些更好的 A 棄牌？',
      paragraphs:[
        '小盲開到 4bb 再碰到 12bb，AJo 有九成多會加到 27bb，ATo 幾乎都加到 27bb。這兩手剛好都比大盲的 A5s 踢腳更好。',
        '收到大盲全下，小盲要跟 73bb 打 201bb，門檻 36.32%。把大盲用來推的 AKo、QQ、KK 等等一起放回去，AJo 和 ATo 都無法跟注全下。',
        '大盲 A5s 推的時候，不需要單獨打贏 AJo。只要大盲整個全下範圍讓 AJo 很難賺回這 73bb，就有機會逼它放棄。反過來，小盲拿 AQs 或 AKo 還可以跟注全下，限制大盲能拿多少弱 A 來做這件事。'
      ],
      chart:chart('小盲已經加到 27bb，跟注大盲全下相對於棄牌',()=>byHand(['AJo','ATo','AQs','AKo'],h=>callEV(againstFifth[100],h)),
        '主動加到 27bb 的 AJo 和 ATo，現在都是大盲想逼走的牌。','call','bb')
    },
    {
      title:'大盲只加到 43bb，原本面對全下會棄的牌能跟嗎？',
      paragraphs:[
        '有一個很少走到的例外。100bb 大盲遇到 27bb，約 18.34% 會全下，只有 0.04% 會加到 43bb。之所以值得看，是因為小盲的價格變得非常不一樣。',
        '這次小盲補 16bb 就能看翻牌，底池會有 87bb。拿 AQo 開池又加到 27bb 的那一部分，遇到全下該棄牌，碰到 43bb 卻能跟。TT 則兩次都能跟。',
        '這個尺寸出現得太少，回應也容易受求解精度影響。實戰最值得帶走的是，先確認這次加注有沒有把人推到底。只要還有後手，便宜看翻牌的價值也得算進去。'
      ],
      chart:chart('小盲已放 27bb，跟 43bb 或跟注全下的 EV',()=>['AQo','TT'].flatMap(h=>[
        [h+' 跟到 43bb',callEV(fortyThree,h)],[h+' 跟注全下',callEV(againstFifth[100],h)]
      ]),'分別相對於棄牌。大盲兩個尺寸也用了不同的牌，不能把差額全歸給價格。','call','bb')
    }
  ],
  transfer:'遇到少見的大額再加注，先找出對手有幾種牌會用、每一種上一輪走到這裡有幾組。再看自己手上有哪些牌，前一步願意加，這一步卻必須放掉。',
  resolution:'100bb 小盲直接推的 0.85% 裡，最多的是 AKo。A4s 和 A5s 也能混推，但平跟的 EV 很接近。兩手換到大盲，跟注全下都虧，碰到 27bb 卻能主動推走 AJo 和 ATo。',
  rule:'看到弱 A 出現在全下範圍，先問是哪一方推，誰還能棄牌，最後才決定這個頻率值不值得學。'
};

export const fourPrices=[fives,wheel];
