import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {holdingShares} from './joint-folds.js';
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

export const shortFlat=[fives];
