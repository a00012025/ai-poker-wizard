import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {ranks} from '../../hand-classes.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round,combinations} from './field-squeeze-evidence.js';
import {holdingShares} from './joint-folds.js';
import {price} from './third-conditions-price.js';
import {afterSmall,lineIds,jamEquity} from './third-conditions-blind.js';

const seats=[12,14,17].flatMap(d=>['CO','BTN'].map(s=>afterSmall(d,s)));
const [,short,,mid,,deep]=seats;
const button=[mid,deep];
const higher=Array.from(ranks.slice(0,ranks.indexOf('4')),c=>c+c);
const label=s=>s.depth+' '+s.opener;
const openJam=s=>'d12-'+s.opener+'-BB-2jam';

export const behindFours={
  id:'third-conditions-behind-fours',holding:'4s4d',focus:'44',
  nodeIds:[deep.big,...lineIds(seats).filter(id=>id!==deep.big),...seats.slice(0,2).map(openJam)],
  tags:['翻前','Chip EV','12bb','14bb','17bb','CO','BTN','SB','BB','44','KQo','跟注全下'],
  title:'BTN 開到 2bb、小盲推，44 要跟 16bb，怎麼比只跟 13bb 更賺？',
  intro:'17bb，前面都棄，BTN 開到 2bb，小盲推。你在大盲拿 4♠️4🔷。先別急著棄掉這手小對子。跟注比棄牌多賺 0.31bb。換到 14bb，原解卻不跟了。',
  question:'如果是因為你單挑小盲的權益變好，至少該看見這個數字往上升吧？',
  feedback:'算出來，兩個深度都在 49% 左右，較深那次還稍微低一點。先去看你跟了之後，坐在 BTN 那個人手上還有什麼牌。',
  sections:[
    {title:'先把只有一個對手的牌局分出來',paragraphs:[
      '先從 12bb 開始。BTN 直接推，小盲棄，輪到你。底池裡有 BTN 的 12bb、大盲 1bb、小盲 0.5bb 和前注 1bb。補 11bb 爭 25.5bb，44 跟注多賺 1.84bb。',
      'BTN 若只開到 2bb，改成小盲推，你還是補 11bb。這次卻少賺 0.089bb。換到 CO 第一家進底池，也是對方直接推能跟，對方先開 2bb、小盲再推就棄。'
    ],chart:chart('12bb，大盲拿 44，跟注比棄牌多賺幾 bb？',
      ()=>seats.slice(0,2).flatMap(s=>[[s.opener+' 直接推',gap(openJam(s),'44','C','F')],[s.opener+' 開，SB 推',gap(s.big,'44','C','F')]]),
      '每個座位的第一列，跟注就打完了。第二列開池者還有 10bb 能投入。',null,'bb')},
    {title:'固定 BTN 開 2bb，先假設他待會兒會棄',paragraphs:[
      '14bb 你再補 13bb，假設 BTN 棄牌，最終底池有 31bb。17bb 得再補 16bb，最終底池 37bb。兩次都只有你跟小盲攤牌，後者要的權益多約 1.3%。',
      '只拿小盲的全下，扣掉 4♠️ 和 4🔷，你有多少攤牌權益？14bb 約 49.44%，17bb 約 49.22%。假如只看一個對手，你大概兩次都想跟。'
    ],chart:chart('只看小盲，大盲拿 44 的單挑權益和單挑門檻',
      ()=>button.flatMap(s=>[[s.depth+'bb 單挑',jamEquity(s.small,'44')],[s.depth+'bb 門檻',price(s.big)]]),
      '計算先略過其他人的動作。BTN 已經開到 2bb，卻還沒棄。這是你用單挑判斷這手牌時，最需要再查的地方。')},
    {title:'BTN 開到 2bb，比 44 大的口袋對多了幾組？',paragraphs:[
      '先停在 BTN 開到 2bb。14bb 那桌，他有 42.24 組比 44 大的口袋對。17bb 留了約 53.19 組。看到多出來將近十一組，你可能覺得該更小心。',
      '但你要猜他現在拿到大對子的機會，還需要知道他總共用多少牌開到 2bb。14bb 約 186 組，17bb 卻有將近 332 組。除回去看，前一桌約 23%，後一桌約 16%。'
    ],chart:chart('扣掉大盲的兩張 4，BTN 開到 2bb 的大對子和所有手牌',
      ()=>button.flatMap(s=>[[s.depth+'bb 55 起',round(combinations(s.open,'R2',higher,'44'))],
        [s.depth+'bb 全部',round(versus(s.open,'44','R2').weight)]]),
      '大盲這手牌一組 55 都沒擋到。要比較 BTN 有多常壓著你，仍得把他拿來開 2bb 的其他牌算進分母。','raise',' 組')},
    {title:'小盲明明也可能有 AA',paragraphs:[
      '14bb 確實如此。小盲拿 AA 約 94.5% 全下，剩下 5.5% 跟注。可是全下比跟只多賺約 0.001bb。若碰到一位更常平跟 AA 的人，別把這個比例當成非照做不可。',
      '17bb 的小盲拿 AA 全都平跟，跟比推多賺 0.383bb。KK 也有約四分之一改跟。至於 BTN，兩次拿 AA 都會開到 2bb。你仍可能碰上 AA，只是比較值得擔心另一個座位。'
    ],chart:chart('看到 BTN 開 2bb，小盲拿 AA 或 KK 推的頻率',
      ()=>['AA','KK'].flatMap(h=>button.map(s=>[s.depth+'bb '+h,rate(s.small,'RAI',h)])),
      '小盲推得少，不一定就比較強。這桌 17bb 拿 33 和 22 卻都直接推。','jam')},
    {title:'兩家之中，至少一家拿到 55 以上的機會',paragraphs:[
      '你只知道有人開到 2bb、小盲推，還不知道開池者會不會跟。先把兩家符合各自動作的牌配起來，排除彼此重複，也排除你的 4♠️4🔷。只要其中一家拿到 55 或更大的口袋對，就算一次。',
      '在 BTN 開池的那桌，14bb 約有 35.50%，17bb 降到 31.04%。再看 17bb 由 CO 開池，這個數字卻回到約 37.77%。兩桌你一樣補 16bb，已經可以看出其中一項風險不同。'
    ],chart:chart('大盲拿 44，開池者或小盲至少一家拿到更大的口袋對的機會',
      ()=>seats.map(s=>[label(s),percent(holdingShares(s.small,'4s4d',h=>higher.includes(h),'RAI').either)]),
      '兩人都有更大的口袋對，只算一次。沒有模擬前面其他人的棄牌。這張圖也沒說開池的人一定會拿著 55 跟你打光。')},
    {title:'為什麼還要看原解的 EV？',paragraphs:[
      '17bb 換成 CO 開池，你跟注會少賺 0.464bb。換成 BTN 開池，跟注多賺 0.31bb。同樣補 16bb，面對 BTN 和小盲時，比較少遇到 55 以上的對子。',
      '再從 12bb 往上看 CO 那三桌。至少一家拿到比 44 更大的口袋對的機會一路降低，你跟注卻愈來愈虧。還有價格、沒有口袋對時各家能拿什麼牌，以及開池者會不會繼續跟，不能只看其中一項就決定是否跟注。'
    ],chart:chart('這六桌，大盲拿 44 跟小盲的全下，比棄牌多賺多少？',
      ()=>seats.map(s=>[label(s),gap(s.big,'44','C','F')]),
      '14bb 遇到 BTN 開池，跟比棄只少 0.033bb。那一次放掉小對子，和 17bb 遇到 CO 開池的差距不能相提並論。',null,'bb')},
    {title:'如果小盲也把 AA 推回去呢？',paragraphs:[
      '固定 17bb、BTN 開到 2bb。假設小盲六組 AA 都推，其他牌照舊。只算他和你單挑，44 從 49.22% 降到 48.63%。這不能直接回答跟注還有沒有賺，因為你跟注時 BTN 仍然可以加入。',
      '換成 KQo。碰上 AA，你拿 44 還有約 19%，拿 KQo 只約 13%。可是有另一種牌，KQo 倒不太在乎小盲少推幾組。試著把 33 的全下頻率降到零，比較這兩列。'
    ],jamShift:{id:deep.small,code:'RAI',hero:['44','KQo'],hands:['AA','33','22','KK','55']}}
  ],
  rule:'小盲推，先看開池的那一家還有多少大對子。總組數增加，若其他牌增加得更快，你遇到大對子的比例就會降低。最後回到你這個位置，看原解算進開池者後續行動後，跟注比棄牌多賺或少賺多少。',
  transfer:'小盲的 33 對 44 和 KQo 有什麼不同？拿掉這六組全下，哪手牌損失比較大？',
  resolution:'拿 44 的你。你對 33 有約 81% 權益，KQo 對 33 只有約 48%。少掉六組 33，44 少掉一批自己很想跟的牌，KQo 的變化就小得多。'
};
