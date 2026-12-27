import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {firstBets,round,sample,topPair} from './short-report-study.js';
import {chips,has,mass,share,table} from './ring-four-table.js';

const early=table(60,'UTG','BB','mono');
const sameSuit={...early.matchup,spread:'matched'};
const {peer:low,item:ace}=sample(sameSuit);
const start=nodes[early.raise].parent;
const high='KhJh';
const red=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const turn=low.board+'3h';
const aces=['Ah8h','AhAd','AdAc'];

export const sharedFlush=early.lesson('shared-flush','KJs','A8s',{
  title:'60bb，桌上五張已經是同花順，為什麼只有一頭能平分？',
  tags:['同花面','同花順','平分','KJs'],spread:'matched',extra:[start],
  lead:{board:low.board},holding:high,
  intro:'60bb，UTG 開到 2.3bb，其他人都棄牌。你在大盲拿 K❤️J❤️ 加到 10.3bb。UTG 4bet 到 20.7bb，你跟注。底池 42.9bb，後手 39.3bb。翻牌 6❤️5❤️4❤️，你中了 K 高同花。假如對方有 A❤️8❤️，還有沒有辦法拿回一點底池？',
  question:'先讓轉牌發 3❤️。河牌發 2❤️ 或 7❤️，五張公共牌都是同花順。這兩種結果一樣嗎？',
  feedback:'只有 2❤️ 可以平分。7❤️ 發下來，你從 3❤️ 排到 7❤️，對方卻可以用 8❤️ 換掉桌上的 3❤️。他原本用來做 A 高同花的那張 A，最後已經用不到了。',
  transfer:'如果 UTG 的底牌是 A❤️A🔷，轉牌還是 3❤️，河牌 7❤️。你手上有 K❤️，能單獨贏嗎？',
  resolution:'兩家平分。這次對方手裡沒有 8❤️，桌上的 3❤️ 到 7❤️ 是兩家都能用的最佳五張。同花順已經用完五張，不會再比手上誰的紅心比較大。',
  rule:'看到五張公共牌就能排成順子或同花順，先往最高的那一張再數一級。對方只要有往上延伸的那張牌，看似平分的河牌還是能讓你輸。',
  sections:[
    {title:'你跟到 20.7bb 的 KJs 還有多少？',paragraphs:[
      '你在大盲拿 KJs 面對 UTG，91.2% 加到 10.3bb，約 3.65 組。輪回來遇到 20.7bb，兩成跟注、八成棄牌。留下約 0.73 組，四種花色各有約 0.18 組。',
      '這一步跟注的 EV 還比棄牌低約 0.06bb，頻率和 EV 可能受收斂程度影響。想研究這個翻牌，先把它當成少數已經跟注的牌。遇到 20.7bb，你不能只因為兩張紅心有機會中大同花就每次都跟。',
      '再看大盲另一手 87s。它先加到 10.3bb 的組數只有 KJs 的一半左右，遇到 20.7bb 卻有約 37% 跟注，留下 0.64 組。裡面的 8❤️7❤️，翻牌就做成了同花順。'
    ],chart:mass('大盲拿兩種同花牌，先加到 10.3bb 再跟 20.7bb',()=>['KJs','87s'].flatMap(h=>[
      [h+' 加注',handCombos(start,h,'R10.3')],[h+' 跟注',handCombos(early.flat,h,'C')]]),
      '第一步拿四組乘加注率。遇到 20.7bb 的報表裡，KJs 記了 3.64 組，和前一步估算差不到 0.01 組。跟注用這裡的 3.64 組乘兩成。',['raise','call','raise','call'])},
    {title:'這張大紅心 K 擋掉了誰？',paragraphs:[
      'UTG 面對你的 3bet，所有手牌裡只有約 1% 加到 20.7bb。他的 AKs 有 14.4% 用這個尺寸，A8s 有 4%。扣掉桌上的 6❤️5❤️4❤️，這是他僅有的兩種同花。',
      '你拿 K❤️J❤️，A❤️K❤️ 不可能出現。原本兩種合計 0.184 組同花，現在剩下 0.04 組 A❤️8❤️。想拿 K 高同花向小同花拿價值，根本找不到那一手小同花。',
      '換成你拿 A❤️8❤️，就同時擋掉對方兩種同花。要是拿 8❤️7❤️ 呢？你只擋到 A❤️8❤️，留下 A❤️K❤️。這一手大同花已經贏不了你的同花順。'
    ],chart:mass('翻出 6❤️5❤️4❤️，大盲的底牌讓 UTG 剩幾組同花',()=>[
      ['還沒看大盲',early.open.n(red,low.board)],...[high,'Ah8h','8h7h'].map((h,i)=>[
        ['大盲紅心 KJ','大盲紅心 A8','大盲紅心 87'][i],early.open.n(red,low.board,h)])],
      'UTG 拿 KJs 只跟你的 10.3bb。KQo 或 AQo 就算有一張紅心，也只是同花聽牌。')},
    {title:'轉牌先補到第四張連著的紅心',paragraphs:[
      '你拿 K❤️J❤️，對方拿 A❤️8❤️。轉牌是 3❤️。發出 2❤️，兩家都從 2❤️ 排到 6❤️。對方可以湊出 A 到 5，但那一手同花順只到 5，還是用桌上的六高同花順比較大。',
      '換成 7❤️，對方用 4❤️ 到 8❤️ 贏。你拿到兩張很大的紅心，卻連一張都接不上桌面的 7❤️。44 張河牌只有一張能平分，沒有能獨贏的牌，權益約 1.14%。',
      '退回翻牌。你要等 2❤️ 和 3❤️ 一起出現，990 種轉河裡只有這一種能平分。把對方改成 A❤️A🔷，轉牌發 3❤️ 後，7❤️ 就也放回了可以平分的河牌裡。'
    ],chart:chart('轉牌 3❤️，對方是紅心 A8 或兩種 AA，大盲各能分到多少',()=>aces.map((h,i)=>[
      ['對 A❤️8❤️','對 A❤️A🔷','對 A🔷A☘️'][i],share(turn,high,h)]),
      '先試 7❤️ 和 2❤️，再讓對手拿兩張都沒有紅心的 A。改成你領先以後，哪兩張會讓你少拿一半？'),
      riverStudy:{board:turn,seats:['BB','UTG'],hands:[[high],aces],initial:'7h'}},
    {title:'如果第一張紅心就發了 A',paragraphs:[
      '翻牌改成 A❤️5❤️4❤️。你還是拿 K❤️J❤️。UTG 的兩手紅心 A 都不見了，自己手上的 K❤️ 又剛好是沒發出來的最大紅心。這次沒有其他同花能贏你。',
      '可是 UTG 還有約 0.13 組 AA 已經是三條。你拿紅心 KJ，對這批 AA 的權益只有 65.51%。在原本的 654，面對 UTG 所有 AA，還能分到約 83%。',
      '把所有對手牌加回來，換掉的那張紅心 A 讓你的 KJ 從約 93% 增到 95%。大盲如果改拿紅心 87，這次只有一般的同花，權益反而從 100% 掉到 88% 左右。'
    ],chart:chart('換一張紅心，大盲兩手已經成花的牌對 UTG 全範圍',()=>[high,'8h7h'].flatMap((h,j)=>
      [low,ace].map(({board},i)=>[(j?'87':'KJ')+(i?' 在 A54':' 在 654'),early.open.vs(h,undefined,board)])),
      '比較的是發完兩張牌的結果。紅心 87 在 A54 有機會等到 6❤️ 連成同花順，卻不像在 654 已經穩贏。')},
    {title:'同花最怕的那手牌少了，大盲還領打嗎？',paragraphs:[
      '先把紅心 KJ 放回去，只看大盲整體。這一桌大盲在同花面平均領打 22.48%。接近平均的 K❤️Q❤️9❤️，領打 22.66%。前面的兩張翻牌離這個平均都很遠。',
      '到了 654，大盲有 76.01% 領打，用的都是四成底池以內的小注。雖然 UTG 翻出同花的比例還比大盲高，能拿 8❤️7❤️ 翻到同花順的只有大盲。這次如果過牌，UTG 約 57% 會打。',
      '換成 A54，UTG 沒有一組同花，大盲反倒整體過牌。即使你的 K❤️J❤️ 已經不怕遇到更大的同花，也很有理由等一下。因為 UTG 在大盲過牌之後，幾乎每次都會下注。'
    ],chart:chart('每一百次翻牌，大盲和 UTG 各先打幾次',()=>firstBets(sameSuit),
      '在 654，大盲過牌約 24 次，UTG 下第一注的機會只有約 14 次。在 A54，約 99 次是 UTG 先打。這裡用的都是整體策略。','raise')},
  ],
});

const second=table(60,'UTG+1','BB','king');
const singleHigh={...second.matchup,spread:'matched'};
const {peer:king,item:queen}=sample(singleHigh);
const twoBoards=[king.board,queen.board];
const top=row=>topPair(row,king.board)||row.category>=2||row.hand==='AA';
const unders=has('QQ','JJ','88');
const ten='KsTs';
const bigAces=['AdKd','AdKc'];
const boardName=i=>i?'Q94':'K94';
const pickJack=i=>({
  board:twoBoards[i]+'Jd',seats:['BB','UTG+1'],hands:[[ten],bigAces],initial:'Td',
});

export const weakerKing=second.lesson('weaker-king','KTs','AKs',{
  title:'60bb，K94 上的 KT 贏不了任何頂對，還能向誰拿價值？',
  tags:['頂對','踢腳','領打','KTs','後門花'],spread:'matched',extra:[nodes[second.raise].parent],
  lead:{board:king.board},holding:ten,
  intro:'60bb，UTG 棄牌。UTG+1 開到 2.3bb，一路棄到你。你在大盲拿 K♠️T♠️ 加到 10.3bb，跟了他的 20.7bb。翻牌 K❤️9🔷4☘️，底池 42.9bb，後手 39.3bb。你中頂對，大盲這張翻牌約 56% 會先打。對方還能拿哪一手比較小的 K 跟你？',
  question:'如果你想的是 K9、K8 或 K7，先從哪一步檢查？',
  feedback:'先看翻前誰加到 20.7bb。K9 配上這張翻牌會有兩對，K8 和 K7 才是比你小的頂對。UTG+1 拿 K9s 有跟有棄，K8s 和 K7s 遇到 10.3bb 都棄牌。對方的頂對只有 AK、KQ 和 KJ，全都贏你。',
  transfer:'你拿 K♠️T♠️，對手拿 A🔷K☘️。K❤️9🔷4☘️ 轉牌發 J🔷，河牌再發 Q🔷。誰贏？如果把對手的 K 換成 K🔷 呢？',
  resolution:'第一次你用 T♠️ 連成 9 到 K 的順子，對方只有一對 K。雖然他有 A🔷，桌上只有三張方塊。換成 K🔷 才有五張，變成他用 A 高同花贏你。',
  rule:'頂對想拿價值，先問有沒有更差的頂對留到這裡。如果沒有，改數對方能拿多少較小的口袋對跟注，再看小注能讓高牌放棄多少反超機會。',
  sections:[
    {title:'大盲的 K 和 Q 差在哪一步？',paragraphs:[
      'KTs 四組全都加到 10.3bb，面對 20.7bb 有 45.5% 跟注，合計 1.82 組。這一步跟注和棄牌的 EV 相差不到 0.01bb，可能有收斂誤差。KJs 雖然跟注的比例比較高，先加注的只有 1.16 組，最後反而只留下約 0.94 組。',
      'K❤️ 用掉一種花色。加上 AKo，大盲在 K94 能有約 2.57 組頂對，占所有跟注牌約 19%。你現在拿的 KT 就占這批頂對的一半多。',
      '若翻牌改成 Q❤️9🔷4☘️，QTs 和 QJs 在哪裡？這兩手都能先加到 10.3bb，面對 20.7bb 卻全部棄牌。只剩少數 AQo 讓大盲有頂對，占整體約 1.5%。'
    ],chart:mass('扣掉紅心 K 或紅心 Q，大盲靠哪幾手拿到頂對',()=>[
      ...['KTs','KJs','AKo'].map(h=>['K94 '+h,second.call.n(has(h),king.board)]),
      ['Q94 AQo',second.call.n(has('AQo'),queen.board)]],
      '只看大盲。AKs 面對 20.7bb 都全下，所以這裡的 AK 全部是不同花。')},
    {title:'假如小注能讓 QQ 跟，夠了嗎？',paragraphs:[
      '回到 K94。先扣掉你的黑桃 KT，對方剩約 1.97 組牌。如果你先打，他只拿頂對以上的牌跟注，兩家再也不下注，你對這 0.675 組牌就只有 13.74% 權益。裡面除了更好的 K，還有 AA 和暗三條 KK。',
      '加上 0.42 組 QQ，仍然只分到 43.30%。接著再讓 JJ、88 都跟，才剛好過一半。假如你拿這手牌想打小注拿價值，對手少跟一手口袋對，結果就能差很多。',
      '但對方棄掉的牌也有價值。他拿 AQo 或 AJo，這一批牌有約 0.66 組，直接發到底還能分到約 13%。要算下注的 EV，還得把這些棄牌和他可能加注的部分一併算進去。'
    ],chart:chart('大盲拿黑桃 KT，假設 UTG+1 願意跟到哪一手',()=>[
      ['頂對以上',top],['再加 QQ',r=>top(r)||r.hand==='QQ'],
      ['再加 JJ、88',r=>top(r)||unders(r)],['全部跟',undefined],
    ].map(([name,keep])=>[name,second.open.vs(ten,keep,king.board)]),
      '每列都假設對手跟完不再下注，只比被跟注後分到多少。超過一半表示再放進去的這筆籌碼有利可圖，還沒和過牌比較。')},
    {title:'被 AK 跟注，發出一張 J🔷',paragraphs:[
      '現在是 K❤️9🔷4☘️J🔷。對方有 A🔷K☘️。你還有四張 Q 可以用手上的 T 連成順子，另外三張 T 也能做成兩對。這七張都讓你反超。',
      '把對手換成 A🔷K🔷。你如果在河牌看到 T🔷 或 Q🔷，還是能補到剛才的牌型。可是他能用兩張底牌和三張公共牌一起做成 A 高同花，兩張都要扣掉。',
      '這兩手 AK 在翻前留下的比例還差很多。UTG+1 拿 AKs 有 13.5% 加到 20.7bb，AKo 只有 0.5%。你拿著 K♠️，兩種能用的同花 AK 裡面，正好有一種在追方塊。'
    ],chart:chart('K94 轉牌 J🔷，大盲拿 KT 對兩種 AK 的權益',()=>bigAces.map((h,i)=>[
      i?'對 A🔷K☘️':'對 A🔷K🔷',share(pickJack(0).board,ten,h)]),
      '先在河牌選 T🔷，再把對方的 K 從方塊換成梅花。兩次你都有兩對。'),
      riverStudy:pickJack(0)},
    {title:'如果剛才翻的是 Q94',paragraphs:[
      '換成 Q❤️9🔷4☘️。你本來連一對都沒有，J🔷 卻一次把手上的 K♠️T♠️ 跟桌面的 Q、J、9 連起來。你已經有最大順，還是不能放心。',
      '再試一次 T🔷。這次不管對方是哪一手 AK，你都輸。拿不同花 AK 的那手能用桌上的 T、J、Q 和兩張底牌連成 A 高順。拿方塊 AK 的那手更大，已經有同花。',
      '對方拿 A🔷K☘️，三張 T 以外你全贏。換成 A🔷K🔷，九張方塊和另外兩張 T 都會讓你輸。從贏四十一張降到三十三張，差別在於他拿了兩張方塊，河牌 T 在這裡還是不能少算。'
    ],chart:chart('Q94 轉牌 J🔷，大盲已經成順，對手還能不能反超',()=>bigAces.map((h,i)=>[
      i?'對 A🔷K☘️':'對 A🔷K🔷',share(pickJack(1).board,ten,h)]),
      '試著選 T☘️，看看兩種 AK 都怎麼贏。再選 2🔷，看看這次還剩哪一種能贏。'),
      riverStudy:pickJack(1)},
    {title:'收回那張 J，換你拿 QQ 再算一次',paragraphs:[
      '看到這裡，你可能覺得 KT 在 Q94 上的卡順很好用。但是 J🔷 還沒發出來，你對 UTG+1 所有加到 20.7bb 的牌只有約 23% 權益。K94 有頂對，即使碰到所有其他頂對都落後，整體還是有約 63%。',
      '如果你手上的是 Q♠️Q☘️，卻剛好反過來。K94 上兩張 Q 沒有擋到對方的 AK 或 AA。翻牌一換成 Q94，你已經是最大的暗三條，對手也完全不可能拿到 QQ。',
      '大盲有約 1.32 組 QQ 在第二張翻牌拿到三條。可是大盲原來兩組多的 KTs 和 KJs 都沒中對。看整體權益，大盲在兩張翻牌都只有三成多。'
    ],chart:chart('回到翻牌，黑桃 KT 和兩張黑色 Q 遇到同一個對手',()=>[ten,'QsQc'].flatMap((h,j)=>
      twoBoards.map((b,i)=>[(j?'QQ 在 ':'KT 在 ')+boardName(i),second.open.vs(h,undefined,b)])),
      '這裡每一手都對 UTG+1 能帶到翻牌的完整範圍。前面兩張轉牌只是在對方有 AK 時各試一次。')},
    {title:'再換一張 4，兩張 K94 怎麼落差這麼大？',paragraphs:[
      '把這組 K 或 Q 領頭的翻牌放在一起看，大盲平均領打 5.63%。翻出 K❤️9🔷4❤️，領打 5.98%。同樣是 K94，光是把 4❤️ 換成 4☘️，變成彩虹面，就升到 55.92%。',
      '你拿黑桃 KT，在兩張紅心的 K94 能分到約 62%，換成彩虹面只多約 1.4 個百分點。再看對手，他唯一能拿到這裡的同花牌是 AKs，紅心 K 在桌上，沒辦法有兩張紅心。',
      '倒是大盲自己有約 1.18 組同花聽牌，像 A❤️9❤️、8❤️7❤️。即使這些聽牌都在你這一邊，原解還是彩虹面比較常領打。單看哪一邊比較多同花聽牌，解釋不了這個結果。'
    ],chart:chart('同一個 4bet 底池，大盲遇見一張 K 或 Q 會多常領打',()=>[
      ['這組平均',second.g().bet],['K94 兩張紅心',second.g().exampleBet],['K94 彩虹',king.bet],['Q94 彩虹',queen.bet]],
      '平均涵蓋這一類的 3,300 種實體翻牌。兩張 K94 只換 4 的花色，最後兩列只換最大一張的點數。','raise')},
    {title:'兩張彩虹面，你先過牌，對方多常下注？',paragraphs:[
      '換成 Q❤️9🔷4☘️，領打又回到零。兩張彩虹面的大盲整體權益分別是 35.19% 和 34.08%，光看這個差距，猜不出誰會常常先打。',
      '大盲一旦過牌，UTG+1 在兩張彩虹面都超過 99% 下注。在 K94，你打小注想讓 QQ 跟注，先別忘了剛才那些可能棄牌的 AQ、AJ。假如這些高牌看到你過牌就會下注，過牌也能向比你小的牌拿價值。要看 KT 自己怎麼選，還得查這一手的解。'
    ],chart:chart('兩張彩虹面，每一百次翻牌由哪一家先下第一注',()=>firstBets(singleHigh),
      '在 K94，UTG+1 先打約 44 次。在 Q94 幾乎每次都由他先打，因為大盲每次都先過牌。','raise')},
  ],
});

const middle=table(60,'LJ','BB','aceDry');
const dryAce={...middle.matchup,spread:'matched'};
const {peer:four,item:seven}=sample(dryAce);
const weakAce='As7s';
const sevens='7d7h',diamonds='AdKd',pairAces='AdAc';
const twoOrBetter=r=>r.category>=2;
function extraFromCall(hand,rate){
  const keep=has(hand);
  const seen=middle.open.pct(keep,seven.board,weakAce)/100;
  const equity=middle.open.vs(weakAce,keep,seven.board)/100;
  return round(seen*rate*(20*equity-10));
}

export const sevenKicker=middle.lesson('seven-kicker','A7s','77',{
  title:'60bb，A97 轉牌又來 9，拿 A7 寧願對手有葫蘆？',
  tags:['兩對','葫蘆','踢腳','A7s','領打'],spread:'matched',extra:[nodes[middle.raise].parent],
  lead:{board:seven.board},holding:weakAce,
  intro:'60bb，LJ 開到 2.3bb，棄牌到你。你在大盲拿 A♠️7♠️ 加到 10.3bb，跟了他的 20.1bb。翻牌 A❤️9🔷7☘️，底池 41.7bb，後手 39.9bb。你中兩對。先不下注，假設轉牌發出 9♠️。',
  question:'有人把 LJ 的底牌翻開給你看。第一手是 A🔷K🔷，第二手是 7🔷7❤️。桌上還有一張河牌要發，你比較想看到哪一手？',
  feedback:'想看到 77。雖然對方已經有葫蘆，剩下兩張 A 和兩張 9 都能讓你贏。對上 AK，兩張 7 能贏，另外三張只能平分。把平分算半張，四張還是比三張半多。',
  transfer:'河牌真的發了 9☘️。你現在是三張 9 帶一對 A。LJ 拿 7🔷7❤️，能不能也用到桌上的三張 9？',
  resolution:'能。不過他只能拿手上的一對 7 配三張 9，桌上那張 A 找不到第二張 A。換成他拿 A🔷K🔷，這才有一對 A 跟你平分。',
  rule:'轉牌把你較小的一對換成公對，先看誰的踢腳大。再看哪些河牌可以把踢腳換掉。兩家都有同一對的時候，變成葫蘆也經常只能平分。',
  sections:[
    {title:'LJ 拿 77 怎麼會加到 20.1bb？',paragraphs:[
      '你面對 2.3bb，拿 A7s 約 26% 加到 10.3bb。四組剩 1.04 組。遇到 20.1bb，每次都跟。同樣是先加 26% 的 A9s，後來卻有九成多直接全下，跟到翻牌只剩 0.08 組。',
      'LJ 拿 77 面對 10.3bb，六組裡面有 2.5% 會加到 20.1bb，合計 0.15 組。加注和跟注的 EV 只差 0.004bb，可能有收斂誤差。換你在大盲拿 77，第一步就只會跟 2.3bb。',
      '再扣掉 7☘️ 和你手上的 7♠️。原來六種花色搭配只剩 7🔷7❤️，對方的 77 就只剩 0.025 組。這手牌雖然少，卻很適合拿來練習數河牌。'
    ],chart:mass('翻牌還沒發，大盲拿哪些同花 A 跟了 20.1bb',()=>['A7s','A4s','A9s'].map(h=>
      [h,handCombos(middle.flat,h,'C')]),
      'A4s 只有 7% 先加到 10.3bb。和 A7s 一樣，面對 20.1bb 都跟注。','call')},
    {title:'把桌上的 7 換成 4，誰少了幾手兩對？',paragraphs:[
      '先把你的兩張牌放回去。翻出 A❤️9🔷4☘️，大盲能用 A4s、A9s 做成兩對。紅心 A 和梅花 4 各擋一種 A4s，剩一半，也就是 0.14 組。A9s 同樣剩一半，有 0.04 組。',
      '換回 A❤️9🔷7☘️。A9s 不變，A7s 剩一半卻還有 0.52 組。再加兩張翻牌都會有的 AA 和 99，大盲有兩對以上的比例從 6.59% 增到 8.36%。',
      'LJ 拿 A4s 和 A9s 都只跟 10.3bb，拿 A7s 幾乎都棄牌，少數跟注。這兩張翻牌他都沒有兩對。A94 只有 AA 做成三條，A97 還能多出剛才那手 77。'
    ],chart:chart('A94 換成 A97，兩對以上各占兩家多少',()=>[[middle.call,'大盲'],[middle.open,'LJ']].flatMap(([seat,label])=>
      [four,seven].map(({board},i)=>[label+(i?' A97':' A94'),seat.pct(twoOrBetter,board)])),
      '這裡只扣三張公共牌。還沒指定你拿 A♠️7♠️，LJ 的 77 在 A97 還有 0.075 組。')},
    {title:'A7 想向哪一手牌拿價值？',paragraphs:[
      '回到 A97，拿回黑桃 A7。你對 LJ 的整個範圍有 85.62% 權益。如果他願意拿 AK 跟注，你對這手頂對還有七成。少數已經領先你的牌，除了 0.025 組 77，還有 0.03 組 AA。',
      '對方拿 KK 有 3.03 組，拿 KJo 有約 1.03 組。KK 還有兩張 K 能反超，KJo 連一對都沒有。即使讓 KJo 看到河牌，他的權益也不到 4%。把 KJo 打掉，你因此多拿到的權益很有限。',
      '倒是 KK 占對方全部 7.597 組牌將近四成。它不需要太常跟注，你從這一手牌拿到的價值就有機會超過那 1.31 組 AK。先看看你對這兩手牌還能輸在哪裡。'
    ],chart:chart('大盲拿黑桃 A7，對上 LJ 各手牌能分到多少',()=>['AKs','77','KK','KJo',null].map(h=>
      [h||'全部',middle.open.vs(weakAce,h&&has(h),seven.board)]),
      'AKo 遇到 10.3bb 都全下，LJ 只剩同花 AK。這張圖假設直接攤牌，沒有指定 LJ 會拿哪幾手跟注。')},
    {title:'轉牌 9♠️，原本落後的 AK 怎麼贏了？',paragraphs:[
      '桌上 A❤️9🔷7☘️9♠️。你的最佳五張是 AA997，原來的一對 7 只用得到一張。對手拿 A🔷K🔷，現在是 AA99K。只要這個 K 還用得上，你就輸。',
      '河牌 7🔷 或 7❤️，只有你能用三張 7 配一對 A。河牌 A☘️，兩家都用三張 A 配一對 9。另兩張 9 也只能平分。合計兩張贏、三張平分，你能拿回 7.95%。',
      '換成他拿 7🔷7❤️，已經是三張 7 帶一對 9。你沒了剛才兩張能贏的 7，卻多一張 A🔷。兩張 A 和兩張 9 全部變成獨贏，四張除以四十四張，權益是 9.09%。'
    ],chart:chart('A979 上的 A7，碰到兩對和葫蘆各能分多少',()=>[diamonds,sevens].map((v,i)=>
      [i?'對 77':'對方塊 AK',share(seven.board+'9s',weakAce,v)]),
      '先讓河牌停在 9☘️，切換對手的兩張牌，再換到 A☘️。兩次同樣是你做成葫蘆，哪一次要分給對方？'),
      riverStudy:{board:seven.board+'9s',seats:['BB','LJ'],hands:[[weakAce],[diamonds,sevens]],initial:'9c'}},
    {title:'如果對手是 AA，你反而希望自己沒中兩對',paragraphs:[
      '現在讓 LJ 拿 A🔷A☘️，把轉牌收回去。你拿 A♠️7♠️，在 A94 沒有任何辦法反超。換成 A97，你有兩對，也只能等 7🔷、7❤️ 連著發，990 種轉河組合就這一種能贏。',
      '把翻牌改成 A❤️6🔷4☘️。這次你只有頂對，卻能靠 3 和 5 做成七高順，或者靠 5 和 8 做成八高順。兩條路各有四乘四種花色，總共三十二種。對方還是暗三條 A，你的權益卻升到 3.23%。',
      '轉牌如果先來 5🔷，對 AA 還有八張能贏。換成對方塊 AK，3🔷 和 8🔷 變成對方的同花，卻多了 7❤️、7☘️ 可以做成兩對反超。算起來一樣有八張。'
    ],chart:chart('拿黑桃 A7 對上暗三條 A，從翻牌算到河牌',()=>[four.board,seven.board,middle.board].map((b,i)=>
      [['A94','A97','A64'][i],share(b,weakAce,pairAces)]),
      '下圖已經發了 5🔷。先試 8🔷，再試 7❤️。兩手牌都有八張能贏，卻只有六張相同。'),
      riverStudy:{board:middle.board+'5d',seats:['BB','LJ'],hands:[[weakAce],[pairAces,diamonds]],initial:'8d'}},
    {title:'大盲能拿到更多兩對，怎麼反倒很少先打？',paragraphs:[
      '這類單 A 彩虹面有 528 種。大盲平均領打 24.83%，剛才的 A64 領打 25%。再看同樣都有 A 和 9 的兩張翻牌，落差就大了。',
      'A94 的大盲整體權益有 38.28%，領打 43.56%。換成 A97，兩對以上的比例變高，整體權益也升到 41.27%，領打卻只剩 1.21%。兩張翻牌幾乎所有的領打都在四成底池以內。',
      '如果你只看自己這手 A7，從頂對變成兩對，權益從 68.63% 升到 85.62%。你有更多機會向 AK 拿價值，卻不一定要由你先下注。'
    ],chart:chart('LJ 加到 20.1bb，大盲跟注後多常在翻牌先打',()=>[
      ['這組平均',middle.g().bet],['A64',middle.g().exampleBet],['A94',four.bet],['A97',seven.bet]],
      '這裡用的是所有大盲手牌一起做出的選擇。你手上的 A7 會用哪個尺寸、過牌多少，還要看這一手的解。','raise')},
    {title:'有多少 KK 跟注，能比所有 AK 跟注更賺？',paragraphs:[
      '回到 A97，你拿 A7。假設你打 10bb，對方跟注後兩家都不再下注。只算新放進去的 20bb。每次被 AK 跟，你能分到約 70.2%，扣掉自己出的 10bb，淨賺 4.04bb。被 KK 跟，淨賺約 8.32bb。',
      'LJ 拿 AK 的機會是 1.31 除以 7.597。假如全部跟注，平均每手給你約 0.70bb。KK 有 3.03 組，只要其中四分之一跟注，你就能從 KK 賺到約 0.83bb。',
      '這還沒和過牌比。大盲過牌以後，LJ 有 99.53% 會下注，兩家都過牌的機會不到 0.5%。如果對方拿 KK 就會主動下注，過牌也能向它拿價值。'
    ],chart:chips('假設大盲打 10bb，光從這一手的跟注平均能賺多少',()=>[
      ['AK 全跟',extraFromCall('AKs',1)],['KK 跟兩成',extraFromCall('KK',.2)],['KK 跟四分之一',extraFromCall('KK',.25)]],
      '每列先乘遇到這一手牌的機會，再乘跟注率。只算被跟注後新投入的籌碼，沒加上原本的 41.7bb 底池或對方棄牌的好處。')},
  ],
});
