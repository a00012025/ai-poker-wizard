import nodes from '../../data.js';
import {deck} from '../../board.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {gap,handEV} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {conditionalReply,holdingShares,jointFolds} from './joint-folds.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const [overCutoff,overFirst,overHijack]=["x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C","x-MTTMRonlyGeneral-9.0-R2-F-F-F-F-F-C","x-MTTMRonlyGeneral-9.0-F-R2-F-C-F"];
const parent=id=>nodes[id].parent;
const alone='d9-UTG-BB-2';
const sb=parent(overFirst);
const prices=[alone,overFirst];
const seats=['小盲棄','小盲跟'];
const pocket=['55','66','77','88','99'];
const bothPrices=(hands,read)=>hands.flatMap(h=>prices.map((id,i)=>[h+' '+seats[i],read(id,h)]));
const pairs='23456789TJQKA';
const higher=h=>v=>v.length===2&&pairs.indexOf(v[0])>pairs.indexOf(h[0]);
const chance=(h,match=higher(h))=>holdingShares(sb,h[0]+'s'+h[0]+'d',match);
const tags=['Chip EV','squeeze','平跟','短碼','9bb','BB'];

const fives=withSqueezeStudy({
  id:'short-flat-fives',title:'9bb，大盲拿 55，小盲跟進來，怎麼反而不推了？',
  focus:'55',holding:'5s5d',tags:[...tags,'UTG','SB','55','88'],
  nodeIds:[overFirst,alone,sb,parent(sb)],
  intro:'八人桌，全桌 9bb，UTG 開到 2bb。你坐大盲，拿 5♠️5🔷。如果前面的人都棄牌，原解每次都直接推。現在小盲跟了，你會怎麼調整？',
  question:'底池多了 1.5bb。你手上是一對，會更想直接推，讓兩家都棄牌嗎？',
  feedback:'大盲 55 改成每次都跟。換成 88，卻從約 1% 全下變成每次都推。同樣多了一個小盲，影響怎麼會相反？',
  rule:'前面多一家平跟，先把平跟多賺或少賺多少算出來，再看推的價值。拿口袋對，特別留意對手哪些對子會先跟，自己的點數有沒有超過它們。',
  transfer:'如果換成 99，小盲就沒有更大的對子了。能說 99 推出去幾乎不會遇到大對子嗎？',
  resolution:'還有 UTG。小盲沒拿到大對子，不代表 UTG 也沒有。只扣掉這三家的底牌，估計 UTG 有約 38.5% 是比 99 大的對子。這手推的 EV 高，仍然要把遇到這些牌時的損失算進去。',
  sections:[
    {title:'先看價格，兩桌都只要補 1bb',paragraphs:[
      '把牌局倒回小盲。第一種情況，小盲棄牌，底池有 UTG 的 2bb、大小盲 1.5bb 和前注 1bb。你補 1bb，底池變成 5.5bb。',
      '第二種情況，小盲補到 2bb，底池有 6bb。你再補 1bb，就有 7bb 可以爭。要是之後一路過牌到底，現在只需要拿回約 14.3% 就夠了。'
    ],chart:chart('假設跟完不用再下注，大盲需要多少權益？',
      ()=>prices.map((id,i)=>[seats[i],percent(1/(nodes[id].pot+1))]),
      '便宜了近四個百分點，卻得多贏一個人。翻牌後還有 7bb，並不保證能免費看到河牌。')},
    {title:'固定開池的人，只讓小盲多跟一次',paragraphs:[
      '55、66 從全推變成每次都跟。77 維持全推，88 和 99 反而開始每次都推。只看大盲的整體全下率，從約 9.6% 變成 10.6%，完全看不出底下換了這麼多手牌。',
      '同一個變化，對小對子和中對子影響的方向不同。先把平跟和全下分開看。'
    ],chart:chart('UTG 開到 2bb，大盲拿到這手牌有多常全下？',
      ()=>bothPrices(pocket,(id,h)=>rate(id,'RAI',h)),
      '每手的第一列是小盲已棄牌，第二列是小盲已平跟。兩桌都沒有其他加注尺寸。','jam')},
    {title:'跟注變便宜，哪些牌真的多賺了？',paragraphs:[
      '拿 55，小盲跟進來，你平跟大概多賺 0.02bb。拿 22，增加的幅度更明顯。換成 88 反而少賺約 0.15bb。',
      '再挑一手 JTs。大盲同樣補 1bb，平跟卻少賺將近 0.4bb。小盲平跟裡有 KJs、QJs、KTs、QTs。翻到一張 J 或 T 就打大底池，很可能碰上同樣的對子和更好的踢腳。'
    ],chart:chart('大盲平跟比棄牌多賺多少？',
      ()=>bothPrices(['55','88','22','JTs'],(id,h)=>gap(id,h,'C','F')),
      '這次看原解的平跟 EV，包含翻牌之後的行動。價格改善，還要看多一個人進來，哪些牌的權益比較難實現。','call','bb')},
    {title:'55 的問題，出在平跟太賺，還是推變差了？',paragraphs:[
      '小盲棄牌，55 直接推比棄牌賺 0.632bb，平跟賺 0.558bb。推比跟多賺約 0.07bb。小盲跟進來，平跟賺 0.576bb，推只剩 0.408bb。推仍然比棄牌好，可是輸給平跟約 0.17bb。',
      '關鍵在於推少賺了約 0.22bb。只用「平跟變便宜」來解釋，少掉了影響更大的那一邊。對照 88，原本推、跟只差 0.001bb，現在推多賺 0.221bb，這次的差距就很明顯。'
    ],chart:chart('大盲全下比平跟多賺多少？',
      ()=>bothPrices(pocket,(id,h)=>gap(id,h,'RAI','C')),
      '負值代表平跟更好。原解只差 0.001bb 的地方可能有收斂誤差，實戰不需要重現那 1% 的全下。',null,'bb')},
    {title:'先把小盲會平跟的牌攤開',paragraphs:[
      '小盲只有約 1.37% 的牌先跟，約 18 組。QQ 以上沒有一組平跟，對子裡比較大的就剩 88 和 99，兩手加起來約 1.71 組。',
      '更多的是 QJs、KJs、KTs 這樣的同花高牌。55 可以在翻牌前領先它們，卻要面對兩張高牌。再遇到 88 或 99 就更麻煩。你拿 99 的時候，小盲這幾手牌當中已經沒有比你大的對子。'
    ],chart:chart('面對 UTG 開到 2bb，小盲各拿幾組平跟？',
      ()=>['88','99','AA','QJs','KJs','KTs'].map(h=>[h,round(combinations(sb,'C',[h]),2)]),
      '這裡先不指定大盲的手牌，只挑六手看。AA 沒有平跟，其他牌也可能改用全下。','call',' 組')},
    {title:'你拿 88，對手拿 88 的組數就先變了',paragraphs:[
      '你拿 55、66 或 77，對方的 88 和 99 都還能有六組。你拿 88，對方的 88 剩一組，而且打平的對子已經不比你大。99 仍然要擔心。',
      '把 UTG 的開池範圍也放進來，同時排除三家不能共用的底牌。你從 77 換成 88，小盲拿更大對子的機率從約 9.7% 掉到 5.3%。換成 99 就完全沒有了。'
    ],chart:chart('已知 UTG 開池、小盲跟，小盲有更大口袋對的機率',
      ()=>pocket.map(h=>[h,percent(chance(h).response)]),
      '計算兩家拿到不重複底牌的所有配法，依開池和平跟頻率加權。不把中間已棄牌的人算進來。')},
    {title:'但加上 UTG，55 到 77 幾乎一樣',paragraphs:[
      '拿 55、66、77，兩家當中至少一人有更大口袋對的機率都在 41% 左右。光靠這張圖，解釋不了為什麼 77 推，55、66 卻跟。',
      '回去看 EV。66 推只輸平跟 0.02bb，77 推贏約 0.06bb，正好在兩邊切換的地方。對方還有同花高牌、A8s、65s 這些牌。遇到 65s，55 要擔心再出一張 6。77 已經比這兩張都大。比較點數差一級的牌，不能只數對方口袋對。'
    ],chart:chart('UTG 和小盲至少一家有更大口袋對的機率',
      ()=>pocket.map(h=>[h,percent(chance(h).either)]),
      '如果兩家都有更大的口袋對，只計一次。這是全下前的持牌機率，還沒問他們會不會跟。')},
    {title:'看到小盲沒有 AA，別忘了 UTG',paragraphs:[
      'UTG 在 9bb 直接推約 16%，只開到 2bb 的牌占約 1.65%。AA 每次都開到 2bb。結果整段開池範圍裡，光是 AA 就占了四分之一以上。',
      '甚至你拿 99，比拿 55 還常遇到 UTG 的 AA。因為 UTG 的 A9o 有 35% 開到 2bb，拿兩張 9 會擋住六組 A9o，卻一組 AA 都沒擋到。知道大盲推 99 很賺，不能反過來推論 UTG 都是弱牌。'
    ],chart:chart('已知小盲平跟，UTG 開到 2bb 的牌有多少是 AA？',
      ()=>['55','88','99'].map(h=>[h,percent(chance(h,v=>v==='AA').opener)]),
      '分母是符合這條行動的兩家配牌。UTG 直接推的牌沒有算進來。')}
  ]
});

const firstBack='tiny-flat-UTG';
const firstFold=firstBack+'-F',firstCall=firstBack+'-C';
const lastReplies=[firstFold,firstCall];
const utgAction=['UTG 棄','UTG 跟'];
const flatExamples=['44','A8s','JTs','QJs','KJs','99'];
const atClose=read=>flatExamples.flatMap(h=>lastReplies.map((id,i)=>[h+' '+utgAction[i],read(id,h)]));
const pairsToShove=['77','88','99','JJ'];
const pairCards=h=>h[0]+'s'+h[0]+'d';
const lastPrice=id=>nodes[id].pot+7;
const backHands=Object.keys(nodes[firstBack].hands);
const overcall=withSqueezeStudy({
  id:'short-flat-overcall',title:'小盲拿 A8s，跟全下只要 25% 的權益，反而得棄牌？',
  focus:'A8s',holding:'As8s',tags:[...tags,'UTG','SB','跟注全下','A8s','QJs'],
  nodeIds:[firstCall,firstFold,firstBack,overFirst,sb,parent(sb)],
  intro:'八人桌，大家都剩 9bb。UTG 開到 2bb，小盲拿 A♠️8♠️ 平跟，大盲直接推。先等 UTG 決定。這次輪到你，最希望看到 UTG 做什麼？',
  question:'UTG 棄牌，你要補 7bb。UTG 跟注，你也只要補 7bb。哪一種情況下比較想跟？',
  feedback:'UTG 棄牌就跟，UTG 跟了反而棄。價格變好，要多贏的那一家卻常拿著 AA。把小盲每一手牌能拿回多少底池算出來，差別就很清楚。',
  rule:'已經平跟又遇到全下，看前面的人用哪些牌再跟。多一家願意打光，跟注所需的權益會下降，手上這副牌能分到的底池也會變少。兩邊要分開算。',
  transfer:'從小盲換到大盲，拿 99 推 9bb，常有機會直接拿走底池嗎？',
  resolution:'把三家拿到的底牌一起考慮，粗估 UTG 和小盲都棄牌的機率不到 1%。99 仍然每次都推，價值主要來自對手跟注之後。',
  sections:[
    {title:'先算小盲要贏幾成',paragraphs:[
      'UTG 棄牌，桌上有 14bb。加上自己補的 7bb，總共 21bb。單挑只要拿回三分之一的底池，就跟棄牌一樣。',
      'UTG 再跟 7bb，自己跟完變成 28bb，現在拿回四分之一就夠了。三個人都沒有籌碼了，這裡不必再猜翻牌之後能不能把權益實現出來。'
    ],chart:chart('小盲再補 7bb，需要多少權益？',
      ()=>lastReplies.map((id,i)=>[utgAction[i],percent(7/lastPrice(id))]),
      '兩條線都只算還要補的 7bb。最初跟進去的 2bb 已經在底池裡。')},
    {title:'價格變好，小盲反而少跟了一半以上',paragraphs:[
      'UTG 棄牌，小盲原先平跟的 13 種起手牌，只有 A9o 會棄牌。連 65s 都願意跟。',
      'UTG 一跟，剩下 88、99、KJs 和 QJs 跟到底。A8s、A7s、A4s 三手同花 A 全部棄牌。先把原本那 13 種牌固定，才看得出第二次決定改變了多少。'
    ],chart:chart('小盲先平跟，輪回來有多常再跟全下？',
      ()=>lastReplies.map((id,i)=>[utgAction[i],rate(id,'C')]),
      '分母是已經跟到 2bb 的小盲範圍。這裡先看原解列出的範圍頻率，最後再指定大盲的兩張牌。','call')},
    {title:'UTG 多放的 7bb，是哪些牌放進來的？',paragraphs:[
      '9bb 的 UTG 很多手牌會直接 open jam。特別挑出只開到 2bb 的，約有 22 組。其中 AA 就有六組。這六組面對大盲全下，沒有一組會棄牌。',
      'A8o、A7o、KJo 和 QJo 開到 2bb 後，遇到全下就棄牌。A9o 也棄掉接近一半。把這些牌扣掉，再看願意跟的範圍，光 AA 就占了約 38%。'
    ],chart:chart('UTG 從開到 2bb 到跟全下，還剩幾組？',
      ()=>[['原先開池',round(backHands.reduce((s,h)=>s+nodes[firstBack].hands[h].reach,0),2)],
        ['繼續跟注',round(combinations(firstBack,'C',backHands),2)],['其中 AA',combinations(firstBack,'C',['AA'])]],
      '先不看自己拿什麼牌。小盲拿 A8s，AA 只剩三組，會比拿 QJs 少遇到 AA。不能把 38% 直接套在每一手牌上。','call',' 組')},
    {title:'已經擋到 AA，為什麼 A8s 還是最吃虧？',paragraphs:[
      '拿 A8s，對上大盲的 KQ、KJ 經常還領先。遇到 99，翻出一張 A 也有機會反超。UTG 加入以後，要是他拿著 AA 或 ATo，那張 A 還能不能讓你贏？',
      '小盲從兩人變三人，門檻降了約 8.3 個百分點，A8s 的權益卻少了約 13.5 個百分點。拿 QJs 也會少掉不少權益，但起點比較高，還能勉強留在 25% 上方。'
    ],chart:chart('小盲跟到底，平均能分到多少底池？',
      ()=>atClose((id,h)=>percent((handEV(id,h,'C')+7)/lastPrice(id))),
      '用原解的跟注 EV 加回 7bb，再除以跟完的總底池，平分底池也計入。UTG 棄牌看 33.33%，跟注看 25%。')},
    {title:'低於 25% 一點點，跟錯一次差多少？',paragraphs:[
      'JTs 只拿回 24.83%，離門檻約 0.17 個百分點。底池有 28bb，跟一次大約少賺 0.05bb。QJs 剛好在另一側，跟注比棄牌多賺約 0.05bb。',
      'A8s 就差得多，跟一次少賺將近 1bb。實戰如果只記得「同花牌在多人底池比較好打」，最容易忽略的反而是這手。這裡只看攤牌，已經沒有翻後靠下注讓對手棄牌的機會。'
    ],chart:chart('小盲再跟 7bb，比棄牌多賺多少？',
      ()=>atClose((id,h)=>gap(id,h,'C','F')),
      '先分出差距大的決定。JTs 和 QJs 靠近邊界，只要對手跟全下的範圍改變一點，兩手牌都要重新評估。',null,'bb')},
    {title:'換到大盲，拿 JJ 會讓誰少跟？',paragraphs:[
      '剛才 UTG 跟注之後，小盲是用哪四手跟？88、99、KJs、QJs。拿 JJ 會同時擋到後面兩手。例如你拿 J♠️J🔷，小盲的 K♠️J♠️、K🔷J🔷、Q♠️J♠️、Q🔷J🔷 都不可能出現。',
      '拿 77 就沒有擋掉這四手。固定 UTG 已經跟注，大盲從 77 換成 JJ，小盲再跟的機率會從約 43% 降到 32%。'
    ],chart:chart('已知 UTG 跟了，小盲也跟的機率有多高？',
      ()=>pairsToShove.map(h=>[h,percent(conditionalReply(firstBack,'C',firstCall,'C',pairCards(h)))]),
      '指定大盲的兩張牌，按 UTG 開池後跟注、小盲原先平跟的權重配對，排除重複的底牌。其餘五家棄了什麼牌不在估算裡。','call')},
    {title:'UTG 棄牌，大盲就能直接贏嗎？',paragraphs:[
      'UTG 會棄掉約 28%。可是只要他一棄，小盲就只剩 A9o 會跟著棄。拿 99 甚至還擋掉一半的 A9o。',
      '大盲拿 99 全下，兩家都棄牌的機率只剩約 0.9%。如果錯把 UTG 的棄牌率當成直接拿走底池的機率，會把這手牌看成完全不同的打法。'
    ],chart:chart('大盲全下，兩家都棄牌的機率',
      ()=>pairsToShove.map(h=>[h,percent(jointFolds(firstBack,firstFold,pairCards(h)))]),
      '只在 UTG 棄牌的分支計算小盲棄牌。兩家的底牌不能重複，所以直接把兩個百分比相乘也會有誤差。','fold')},
    {title:'既然很難讓兩家都棄牌，99 為什麼還要推？',paragraphs:[
      '99 推完，比棄牌多賺約 1.27bb。平跟雖然也賺，卻只有約 0.73bb。UTG 一棄牌，小盲的 44、88、65s、A8s 都會把剩下的籌碼跟進來。拿 99 就有機會向這些牌拿價值。',
      '下次在大盲遇到一開一跟，先想兩件事。開池的人放棄以後，平跟的人還會用哪些牌跟到底？開池的人跟了，平跟的人又會留下哪些？分清楚這兩個範圍，才知道自己希望打掉哪些牌，又希望哪些牌留下來。'
    ],chart:chart('大盲直接推，比棄牌多賺多少？',
      ()=>pairsToShove.map(h=>[h,gap(overFirst,h,'RAI','F')]),
      '這些對子直接推都很少當場贏，推的 EV 卻差很多。大盲能向哪些較弱的對子拿價值，會跟著點數改變。','jam','bb')}
  ]
});

const smallEight=parent(overCutoff);
const coFirst=[6,7,8,9,10,12].map(d=>'c'+d+'-CO');
const smallCompare=[7,8,9,12].map(d=>'d'+d+'-CO-SB-2');
const coAgain='tiny-flat-CO',smallAgain=coAgain+'-C';
const suitedFlats=['K9s','K6s','QTs','Q8s','JTs'];
const stack=id=>nodes[id].depth+'bb';
const suited=withSqueezeStudy({
  id:'short-flat-suited',title:'CO 開到 2bb，小盲拿 JTs 在 8bb 每次都跟，9bb 為什麼就要棄牌？',
  focus:'JTs',holding:'JsTs',tags:['Chip EV','CO','SB','BB','平跟','JTs','8bb','9bb','12bb'],
  nodeIds:[smallEight,overCutoff,coAgain,smallAgain,...coFirst,...smallCompare.filter(id=>id!==smallEight)],
  intro:'八人桌，對稱碼量 8bb。CO 開到 2bb，BTN 棄牌，你在小盲拿 J♠️T♠️。這手原解每次都平跟。多給全桌 1bb，其他行動都一樣，小盲居然每次都棄牌。',
  question:'這 1bb 讓小盲的價格變差了嗎？',
  feedback:'兩桌都補 1.5bb，前面也都是 4.5bb。真正要回頭看的是 CO。在 8bb 只剩 A3o 偶爾開到 2bb，換成 9bb，只剩 AA 偶爾這樣開。',
  rule:'相鄰碼量的策略突然相反，先看前一個行動有多常發生、哪些牌會這樣打。只剩一種起手牌偶爾採用的打法，很難拿來推論實戰對手的範圍。',
  transfer:'在牌桌上看到 CO 剩 9bb 開到 2bb，就可以認定他有 AA 嗎？',
  resolution:'不能。這桌原解拿 AA 也只有 2% 會開到 2bb。實戰只要 CO 還會這樣開幾組別的牌，AA 占的比例就可能完全不同。先判斷他把哪些牌留給 open jam。',
  sections:[
    {title:'先把 JTs 放在四個碼量一起看',paragraphs:[
      '7bb 和 8bb 拿 JTs 都平跟。9bb 棄牌，到了 12bb 又幾乎每次都推。這幾桌開池同樣是 2bb，小盲後面都還有一個大盲。',
      '如果只看這張圖，很容易以為 9bb 是 JTs 特別難打的深度。先往前看一個動作，CO 到底有多少牌會開到 2bb？'
    ],chart:chart('面對 CO 開到 2bb，小盲 JTs 有多常平跟？',
      ()=>smallCompare.map(id=>[stack(id),rate(id,'C','JTs')]),
      '9bb 和 12bb 都很少跟，但一桌是棄牌，另一桌有 91.5% 直接全下。','call')},
    {title:'有的桌子，連一整組牌都湊不出來',paragraphs:[
      'CO 剩 8bb，約三分之一的牌會直接 open jam。至於開到 2bb 的，只有 A3o 拿出 0.5%。A3o 有 12 組，乘完只剩 0.06 組。9bb 換成 AA 的 2%，六組乘完也只有 0.12 組。',
      '6bb 和 10bb 則連一組都沒有。沒有發生的行動，就沒有一段能拿來學的回應範圍。等到 12bb，才看到 96 組以上的牌開到 2bb。'
    ],chart:chart('輪到 CO 開池，有幾組牌會開到 2bb？',
      ()=>coFirst.map(id=>[stack(id),round(combinations(id,'R2'),2)]),
      '7bb 只有 J9s 的 7%，共 0.28 組。8bb 是 A3o 的 0.06 組，9bb 是 AA 的 0.12 組。','raise',' 組')},
    {title:'為什麼偏偏是 A3o？先看兩個打法差多少',paragraphs:[
      'CO 拿 A3o，7、8、9bb 這三桌都幾乎每次 open jam。只看 8bb，直接推賺 0.446bb，開到 2bb 賺 0.444bb。兩者只差 0.002bb。',
      '這個差距小到可能受收斂誤差影響。只靠這份解，沒有理由認定 8bb 一定得保留那一點 A3o，更不能推論 9bb 對手就只會拿 AA 開到 2bb。'
    ],chart:chart('CO 拿 A3o，open jam 比開到 2bb 多賺多少？',
      ()=>smallCompare.map(id=>[stack(id),gap(parent(id),'A3o','RAI','R2')]),
      '12bb 的 A3o 有 35.5% 開到 2bb，64.5% 全下，原解顯示的 EV 相同。','jam','bb')},
    {title:'回到 8bb，小盲願意平跟的只有五手',paragraphs:[
      '把 CO 只拿 A3o 這個條件固定下來。小盲的 JTs 四組都跟，Q8s 也有 3.66 組平跟。換成 QTs，反而只留 0.02 組。',
      'QTs 去哪裡了？有 99.5% 直接全下。把平跟的牌單獨排出來，很容易誤會 Q8s 比 QTs 更適合進底池。還要看每手牌放棄了哪個選擇。'
    ],chart:chart('CO 開到 2bb，小盲各留幾組平跟？',
      ()=>suitedFlats.map(h=>[h,round(combinations(smallEight,'C',[h]),2)]),
      '五手合計 10.38 組。這是已經看到 CO 開到 2bb 之後的小盲決定。','call',' 組')},
    {title:'贏過全下，還得贏過棄牌',paragraphs:[
      '小盲的 JTs 平跟賺 0.199bb，直接推卻虧 0.038bb。跟比推多賺 0.237bb，而且還贏過棄牌。QTs 則是跟和推都賺，推多賺約 0.07bb。',
      'K6s 最值得停下來看。跟比推好 0.26bb，可是跟本身還虧 0.051bb。原解仍然列出 39% 平跟。這麼少走到的情況，行動頻率和 EV 未必吻合，不適合再硬替這 39% 找戰術理由。'
    ],chart:chart('小盲平跟比直接推多賺多少？',
      ()=>['JTs','K9s','K6s','QTs','Q8s'].map(h=>[h,gap(smallEight,h,'C','RAI')]),
      '正值只代表跟比推好。K6s 的例子說明，還要單獨比一次棄牌。',null,'bb')},
    {title:'小盲跟了，大盲拿同一手又怎麼打？',paragraphs:[
      '大盲只要再補 1bb 就能看翻牌。JTs 和 QTs 都選擇跟注。QTs 即使直接推也賺約 0.30bb，跟注卻賺約 1.22bb。',
      '小盲平跟時還怕大盲推回來，大盲平跟就能確定看翻牌。況且小盲平跟的牌裡，Q8s 和 JTs 加起來超過七組。拿 QTs 遇到這兩手，雙方一起翻到一對 Q 或一對 T，你都贏踢腳。'
    ],chart:chart('小盲平跟之後，大盲跟或推各比棄牌多賺多少？',
      ()=>['JTs','QTs','K9s'].flatMap(h=>[['C','跟'],['RAI','推']].map(([a,label])=>[h+' '+label,gap(overCutoff,h,a,'F')])),
      'K9s 推的 EV 較高，原解卻仍有四成多平跟。這裡的數字只描述這條少見的行動線。',null,'bb')},
    {title:'大盲如果推，能打掉誰？',paragraphs:[
      '先看 CO。大盲推到 8bb，底池有 13bb，CO 補 6bb。原解那一點 A3o 每次都跟。現在輪到小盲，桌上已經有 19bb。',
      '小盲補 6bb 就能爭 25bb，只需要 24% 的權益。原先平跟的五手，這次連 Q8s 和 K6s 都會跟。大盲想直接拿走底池，這兩家沒有一家肯棄牌。'
    ],chart:chart('大盲全下，CO 先決定，小盲看到 CO 跟注後再決定',
      ()=>[['CO A3o',rate(coAgain,'C','A3o')],...suitedFlats.map(h=>['SB '+h,rate(smallAgain,'C',h)])],
      '這裡依序查了兩家的回應。CO 先跟了 6bb，小盲才拿得到這麼好的價格。','call')},
    {title:'現在跟得很賺，當初就該跟到 2bb 嗎？',paragraphs:[
      '大盲推完、CO 跟完，K6s 再跟 6bb 比棄牌多賺約 0.83bb。前面卻看到，小盲第一次跟到 2bb 的 EV 是負的。兩次決定的起點不同。',
      '第一次跟之前，不知道大盲會推、跟還是棄。第二次輪到你，原先的 2bb 已經拿不回來，CO 又多放了 6bb。回頭檢討這手牌，先檢查第一次平跟，再獨立判斷第二次跟全下。'
    ],chart:chart('已經平跟，又看到大盲推、CO 跟，小盲再跟的 EV',
      ()=>['K6s','Q8s','JTs','K9s','QTs'].map(h=>[h,gap(smallAgain,h,'C','F')]),
      '這是原解顯示的 EV。把三家的牌重新配在一起算，有些數字會對不上。這麼少見的打法，要特別留意原解有哪些資料足夠支持實戰判斷。','call','bb')}
  ]
});

const hijack=parent(overHijack),early=parent(hijack);
const btnReplies=['tiny-flat-early-SB','tiny-flat-early-BB','tiny-flat-early','tiny-flat-early-C'];
const againstAces=['KK','QQ','88','AKs'];
const possibleHands=['AA','AKs','AKo','KK','88'];
function leftForButton(){
  const rest=deck.filter(c=>!['As','Ad','Ah','8h'].includes(c));
  const ways=new Map(possibleHands.map(h=>[h,0]));
  for(let i=0;i<rest.length;i++)for(const second of rest.slice(i+1)){
    const h=handClass(rest[i]+second);
    if(ways.has(h))ways.set(h,ways.get(h)+1);
  }
  return [...ways];
}

const aces=withSqueezeStudy({
  id:'short-flat-aces',title:'牌表說 BTN 拿 AA 每次都推。這手牌發得出來嗎？',
  focus:'KK',holding:'KsKd',tags:['Chip EV','9bb','UTG+1','HJ','BTN','AA','A8s','KK','阻擋效應'],
  nodeIds:[overHijack,hijack,early,...btnReplies],
  intro:'八人桌，對稱碼量 9bb。UTG+1 開到 2bb，HJ 跟注，CO 棄牌。你坐 BTN 拿 K♠️K🔷。先別急著推，試著幫前面兩個人各發一手符合這個打法的牌。',
  question:'如果只照這份解裡有開池、平跟的牌來發，BTN 還有幾組 AA？',
  feedback:'一組也沒有。UTG+1 只拿 AA 開到 2bb，HJ 只拿 A8s 平跟，一共用了三張 A。牌表上的 AA 雖然寫著每次都推，打到這裡卻已經拿不到。',
  rule:'用牌表學習時，先確認前面兩個人各有哪些牌能走到這裡，再排除不可能同時拿到的組合。剩下的牌如果太少，先驗算價格和權益，再決定數字能不能用。',
  transfer:'BTN 拿 KK，兩張 K 都還在，總可以照牌表全下了嗎？',
  resolution:'KK 可以發出來，卻沒辦法用前面可見的範圍解釋它為什麼推了能賺 4bb 以上。碰到這種落差，實戰要先判斷對手還會不會用其他牌開到 2bb。',
  sections:[
    {title:'先看看開池和平跟各有幾組',paragraphs:[
      'UTG+1 約有 20.9% 的牌直接 open jam，開到 2bb 的卻只有 AA，而且 AA 也只有 8.5% 會這樣打。六組乘完，剩下 0.51 組。',
      'HJ 看到這個開池，約 10.5% 直接全下，只有 A8s 偶爾平跟。四組同花的 A8，拿 1.5% 來跟，只剩 0.06 組。'
    ],chart:chart('各自輪到行動時，原解留下幾組？',
      ()=>[['UTG+1 開池',round(combinations(early,'R2'),2)],['HJ 平跟',round(combinations(hijack,'C'),2)]],
      '這是兩個人各自的組數。還要確認他們能不能同時拿到這些牌，不能把兩個數字直接相乘。',null,' 組')},
    {title:'攤開四張牌，再發兩張給 BTN',paragraphs:[
      '假設 UTG+1 拿 A♠️A🔷，HJ 跟進來的是 A❤️8❤️。整副牌只剩 A☘️。BTN 要拿 AKs，只能拿 A☘️K☘️。拿 AKo 則還有另外三張 K 可以配。',
      '四張 K 一張都沒用掉，KK 還有六組。8 被 HJ 拿走一張，88 從六組剩下三組。至於 AA，現在連一組都發不出來。'
    ],chart:chart('只扣掉前面亮出的四張牌，BTN 還拿得到幾組？',
      leftForButton,
      '這是指定兩家手牌之後的實際組數，還沒有乘上 BTN 的行動頻率。換成其他合法花色，這五手的組數也一樣。',null,' 組')},
    {title:'牌表裡的 100%，到底在回答什麼？',paragraphs:[
      '如果直接點開 BTN 的 AA，表上會看到 100% 全下。這一格在回答「假設輪到 BTN 拿 AA，會怎麼選」。前面兩個人的牌一起放進來，這個假設就不成立了。',
      'AKs 也顯示 100%，卻還有一組能走到這裡。兩格看起來一樣，一格能遇到，另一格用目前看得到的範圍根本遇不到。'
    ],chart:chart('先不管能不能同時拿到，BTN 牌表顯示多常推？',
      ()=>possibleHands.map(h=>[h,rate(overHijack,'RAI',h)]),
      '只看選到某個起手牌之後的行動頻率，讀不出這手牌有沒有機會出現。','jam')},
    {title:'換成發得出來的 KK，把推完的牌局走一次',paragraphs:[
      'BTN 推 9bb，先輪到小盲。小盲棄牌才看大盲的這一欄。假設兩盲都棄牌，接下來輪到原本開池的 UTG+1。UTG+1 拿 AA 每次都跟。輪到 HJ，A8s 看到他跟就每次都棄牌。',
      '現在 KK 要贏的是 UTG+1 的 AA。HJ 平跟的 2bb 留在底池。大小盲、前注、HJ 的 2bb，加上你們兩家各 9bb，一共 22.5bb。'
    ],chart:chart('BTN 推出後，照這條行動線各家有多常跟？',
      ()=>btnReplies.map((id,i)=>[['小盲','大盲','UTG+1','HJ'][i],rate(id,'C')]),
      '小盲棄、大盲棄、UTG+1 跟，才輪到 HJ 做最後這個決定。這四個數字的分母不同。','call')},
    {title:'把 9bb 和最後的底池放在一起',paragraphs:[
      '既然兩盲都棄了，UTG+1 又一定跟，BTN 得從 22.5bb 裡拿回 9bb，也就是 40%。先暫時不看 HJ 和棄牌玩家拿走的牌，KK 單挑 AA 的權益只有約 18%。',
      '就算換成 QQ、88 或 AKs，也離 40% 很遠。這裡故意先用一般的單挑權益做粗估。真正的攤牌還要扣掉 HJ 那張 A 和那張 8，還有其他玩家棄掉的牌。'
    ],chart:chart('兩盲棄牌、HJ 最後也棄牌，BTN 的價格和單挑參考權益',
      ()=>[['需要的權益',percent(9/nodes[btnReplies[3]].pot)],...againstAces.map(h=>[h,percent(versus(early,h,'R2').eq)])],
      '先拿完全沒有其他已知底牌時的單挑結果比較。這個算法只做檢查，沒有重建整條線的 EV。')},
    {title:'問題在於，牌表裡 KK 直接推居然賺了 4bb 以上',paragraphs:[
      '最簡單的估算，拿回 22.5bb 的 18%，大約 4bb。你要放進去 9bb，粗估會虧將近 5bb。可是 BTN 的原解顯示全下比棄牌多賺約 4.2bb，連方向都不一樣。',
      '一邊是指定兩盲棄牌的估算，另一邊是原解把後續行動都算進去的 EV。兩邊條件不同，不能把差額當成 solver 算錯多少。但只靠目前看得到的 AA 和 A8s，確實解釋不了這個數字。'
    ],chart:chart('BTN 全下比棄牌多賺多少？原解顯示的 EV',
      ()=>againstAces.map(h=>[h,gap(overHijack,h,'RAI','F')]),
      '前面兩個行動都非常少見。輸出的精度、求解收斂程度，以及沒有保留下來的組合，都可能影響解讀。現有資料不足以區分原因。','jam','bb')},
    {title:'回到前面那兩個決定，哪些東西還值得記？',paragraphs:[
      '把牌局退回到 UTG+1。AA 開到 2bb 和直接全下，顯示的 EV 都是 5.471bb。再往下一家看，HJ 拿 A8s 平跟只比棄牌少 0.005bb，直接推卻要少 0.087bb。',
      '這幾手可以提醒我們，一點點混合就足以讓後面的範圍看起來完全不同。下次遇到短碼開到 2bb，先觀察對手之前用什麼牌直接推、哪些牌會開完再棄。對手只要把幾組別的牌放進來，就已經和這桌差很多。'
    ],chart:chart('UTG+1 的 AA 和 HJ 的 A8s，每個打法各比棄牌多賺多少？',
      ()=>[['AA 開池',gap(early,'AA','R2','F')],['AA 推',gap(early,'AA','RAI','F')],
        ['A8s 跟',gap(hijack,'A8s','C','F')],['A8s 推',gap(hijack,'A8s','RAI','F')]],
      '每手牌和自己當下的棄牌比較。差距極小的地方，可能落在收斂誤差內。',null,'bb')}
  ]
});

export const shortFlat=[fives,overcall,suited,aces];
