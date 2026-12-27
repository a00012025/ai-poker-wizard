import {priceToContinue} from '../../approach-returns.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {callEV,size} from '../core/rfi-evidence.js';
import nodes from '../../data.js';
import {step} from '../preflop/jam-small-evidence.js';
import {near,points,prize} from './opening-stage-evidence.js';
import {field,fromBB,fromSB,headsUp,held,side,stage,timeline} from './blind-field-evidence.js';

const full=['response-12079-4bet-R34','response-12335-4bet-R34'];
const short=['response-12079-4bet-R16','response-12335-4bet-R14'];
const big=near.slice(-2).map(t=>t+'-BB-SB'),small=full.map(id=>nodes[id].parent);
const reraise=(id,h)=>handCombos(id,h,size(id));
const jamEV=(id,h)=>gap(id,h,'R34','C');
const call=(id,h)=>rate(id,'C',h);
const cutoff=['KQo','ATo'];
const boundary=(ids,read)=>ids.map((id,i)=>[stage(id)+' '+cutoff[i],read(id,cutoff[i])]);
const includeAces=(ids,read)=>[...boundary(ids,read),...timeline(ids,['AJo','AJs','A9o'],read)];
const price=id=>{
  const {cost,final}=priceToContinue(nodes[id]);
  return percent(cost/final);
};

const king=field('king-call','KsQd',[...full,...short],['4bet','ATo','AJo','AJs','A9o','KTs','AQo','KQs'],{
  other:big,focusByNode:{[full[1]]:'ATo',[short[1]]:'ATo',[big[1]]:'ATo'},
  title:'小盲推到 34bb，大盲拿 KQo 跟，為什麼權益更高的 ATo 卻棄牌？',
  intro:'千人賽剩 24 人，你在大盲有 34bb，拿 K♠️Q🔷。前面都棄，小盲有 36bb，開到 3.5bb。你這次加到 8bb，他推到 34bb。原解的 KQo 每次都跟。',
  question:'到剩 16 人那桌，你拿 ATo 加到 7bb 再碰上全下。算出來比剛才的 KQo 多一個百分點權益，能跟嗎？',
  feedback:'ATo 幾乎每次都棄。這兩手都很少先加注，正好能拿來檢查跟全下的界線。還要看你剩下多少得補，以及輸了會少掉什麼。',
  sections:[
    step('先看有幾組走到第二個決定',[
      '兩桌從 UTG 到大盲都有 22、26、28、38、24、32、36、34bb。小盲同樣開到 3.5bb，大盲拿 KQo，剩 24 人時約 96% 只跟，其餘加到 8bb。剩 16 人時全部只跟，這桌就不拿 KQo 來猜後面的決定。',
      '換 ATo，剩 16 人時約 2.39% 加到 7bb，十二組乘完只剩約 0.29 組。實戰更常碰上的是 AJo。兩桌加到 8bb 或 7bb 的 AJo 分別約有十二組和五組，等一下拿來一起對照。',
    ],'大盲面對 3.5bb，剩 24 人時加到 8bb、剩 16 人時加到 7bb 的組數',
    ()=>timeline(big,['KQo','ATo','AJo','AJs'],reraise),
    '只數這一種加注。第二桌直接推到 34bb 的 AJo 不會再面對小盲全下。',' 組','raise'),
    step('前一步少加 1bb，現在就多補 1bb',[
      '兩人最多各放 34bb，另有 1bb 前注。第一桌小盲推完底池 43bb，你再補 26bb，跟完共 69bb，只算籌碼需要 37.68% 權益。第二桌底池 42bb，得再補 27bb，門檻變成 39.13%。',
      '先扣自己的底牌，把小盲開到 3.5bb 再推的牌按組數加權。假設只看兩人攤牌，平手分半，KQo 約有 44.58% 權益，ATo 約有 45.61%。沒推算前面六家棄掉的牌。',
      '若籌碼都等值，兩手都划算。用跟完的底池乘權益，再扣這次要補的籌碼，KQo 約多 4.76bb，ATo 卻只有 4.47bb。ATo 多分到的還不夠抵掉多補的 1bb。',
    ],'跟注金額占最後底池的比例，和兩手各自的單挑權益',
    ()=>[...boundary(full,price).map(([k,v])=>[k+' 價格',v]),...boundary(full,headsUp).map(([k,v])=>[k+' 權益',v])],
    '這裡只算籌碼，還沒把出局的代價算進來。','%'),
    step('拿 ATo 的時候，對手少了多少 AJo？',[
      '第一桌你拿 KQo，小盲的 AJo 約有 7.02 組全下，你手上兩張都沒擋到。第二桌小盲本來有 5.33 組 AJo 會推。你拿走一張 A，十二種花色搭配剩九種，約剩四組會推。',
      '你手上的 T 也把小盲的 TT 從六種搭配減為三種。第二桌原本約有 2.55 組這樣推，現在只剩約 1.28 組。22 則是一組都沒擋到，還有約 4.27 組。',
    ],'固定第一桌大盲 KQo、第二桌大盲 ATo，小盲各有幾組推滿？',
    ()=>full.flatMap((id,i)=>['AQo','AJo','KTs','KQo','TT','22'].map(k=>[cutoff[i]+' 對 '+k,held(id,cutoff[i],k)])),
    '列出六手。完整的全下範圍扣牌後分別約有 27.80 組和 30.23 組。',' 組','jam'),
    step('少遇到 AJo 是好事，真遇上卻輸得更多',[
      '你拿 ATo 對 AJo，翻出 A 仍然輸踢腳，單挑權益只有約 27%。拿 KQo 雖然連 A 都沒有，翻到 K 或 Q 都有機會反超，對 AJo 約有 40% 權益。',
      '換成對手推 KTs，兩手都願意碰到他。KQo 贏了 K 的踢腳，ATo 贏了 T 的踢腳，權益都有七成左右。第一桌拿 KQo 擋掉一種 KTs，第二桌拿 ATo 也擋掉一種。',
    ],'只遇到圖中這一手，大盲有多少單挑權益？',
    ()=>full.flatMap((id,i)=>['AQo','AJo','KTs','KQo'].map(k=>[
      cutoff[i]+' 對 '+k,percent(side(id,cutoff[i]).kept.find(r=>r.name===k).eq),
    ])),
    'KQo 對 KQo 平均各分一半。這張圖按牌型算，沒有指定小盲手上是哪種花色。','%'),
    step('如果對手從來不拿 KTs 推呢？',[
      '先只拿掉小盲全下的 KTs，其他牌一組不變，重新算你占剩下這批牌多少權益。兩桌各少約 2.27、2.28 組，KQo 和 ATo 的權益都少了約兩個百分點。',
      '如果他照樣推 KTs，改成 AQo 都加到 16bb 或 14bb，這時你面對的全下少了五組多壓制你的牌。KQo 的權益會升到約 49%，ATo 也有將近五成。聽到對手推得比較少，還要知道少的是哪一批。',
    ],'各從原本的全下裡拿掉一手，大盲的單挑權益怎麼變？',
    ()=>full.flatMap((id,i)=>['','KTs','AQo'].map(k=>[
      cutoff[i]+(k?' 少了 '+k:' 原解'),k?equityWithout(side(id,cutoff[i]),[k]):headsUp(id,cutoff[i]),
    ])),
    '兩個假設分開算，沒有重算其他人的打法。這張圖也不預測改完後的獎金 EV。','%'),
    step('你輸了歸零，小盲輸了還有 2bb',[
      '你跟輸會直接出局。小盲雖然 cover 你，輸了也只剩 2bb。兩邊都承受名次獎金壓力。從剩 24 人改成剩 16 人，大盲對小盲的風險溢價從約 7.57 升到 9.19 個百分點。',
      '這個數字以起手碼量衡量，拿雙方打光時需要的勝率和五成比較。剛才的決定已有 8bb 或 7bb 投在裡面，棄牌留得住的也只有 26bb 或 27bb。直接把 7.57 加到 37.68，你會用 45.25% 去判 KQo，反而把原解願意跟的牌棄掉。',
    ],'同兩桌，分別從大盲和小盲看對方的風險溢價',
    ()=>[['大盲',fromBB],['小盲',fromSB]].flatMap(([label,read])=>full.map(id=>[stage(id)+' '+label,read(id)])),
    '大盲那兩列才是本題主角。這個指標可以比較壓力方向，不能代替此刻的跟注價格。',points),
    step('跟注和棄牌各能保住多少獎金期望值？',[
      '回到原解的全下範圍，KQo 跟比棄多 0.16814 個獎金 EV 單位。ATo 跟卻少 0.27736。比較每桌跟注與棄牌的差，兩桌的獎金 EV 不互減，也別把這些數字當成大盲數。',
      '拿 AJo 的時候就比較清楚，兩桌的單挑權益都在 48.5% 左右，跟注都贏過棄牌。換成 A9o，兩桌權益還有約 42%，也高過純籌碼門檻，跟注卻都輸給棄牌。',
    ],'大盲跟到 34bb 減棄牌的獎金 EV',
    ()=>includeAces(full,callEV),
    '兩桌大盲加注尺寸、小盲推的牌和名次獎金壓力同時改變，不能只把結果歸因於剩餘人數。',prize),
    step('兩桌大盲的整體跟注率為什麼會差近六個百分點？',[
      '大盲對這次全下，第一桌跟約 41.68%，第二桌約 35.87%。看這幾手 A，AJo 和 AJs 兩桌都是每次跟，A9o 都棄。ATo 那 0.01% 的跟注量也極小。',
      '回頭看第一張圖。光是 AJo，都是每次跟，兩桌能跟到最後的組數就差將近七組。AJs 反方向多約 2.67 組，補不滿這個差距。大盲整體跟得少，可能在做 3bet 時，能跟全下的牌就已經放得比較少了。',
    ],'大盲已經加到 8bb 或 7bb，遇到 34bb 推滿的跟注率',
    ()=>includeAces(full,call),
    '分母是這一手走到全下前的次數。只看全跟或全棄，會漏掉前一步的分配。','%','call'),
    step('小盲改成只加到 16bb 或 14bb，換誰主動推？',[
      '剩 24 人，小盲只加到 16bb，你拿 KQo 補 8bb 也能贏過棄牌，但推到 34bb 又比跟多 0.45865。對這段 4bet 的單挑權益只有約 35%，這次是你有機會讓對手棄牌。',
      '剩 16 人，小盲只加到 14bb，大盲的 ATo 補 7bb 爭 29bb，翻後還有位置。跟比棄多 0.42115，推反而比跟少 0.16253。原本不能跟全下的牌，這次可以每次平跟。',
    ],'大盲面對小盲加到 16bb 或 14bb，推滿相對平跟的獎金 EV',
    ()=>includeAces(short,jamEV),
    'A9o 兩桌也都偏好平跟。這裡的負值只代表推輸給平跟。',prize),
  ],
  transfer:'剩 16 人，拿 KQs 加到 7bb 再碰上 34bb。能把第一桌 KQo 全跟的經驗搬過來嗎？',
  resolution:'這桌 KQs 也跟約 99.98%，跟比棄多 0.37810。但 KQs 原先只有約 0.85% 加到 7bb，約 0.03 組走到這裡。大多數時候它已經跟了 3.5bb。',
  rule:'碰到全下，先數自己要再補多少，再看對手少了或多了哪幾組。用同桌跟和棄的獎金 EV 判斷臨界牌，再把前一輪加注的組數乘回去。',
});

const premium=['AA','KK','QQ','JJ','TT'];
const seen=['QQ','KK','A3o','AA'];
const aces=field('queens-under','AhAs',[...short].reverse(),['4bet','KK','QQ','JJ','TT','A3o','A9o','AQs'],{
  other:big,
  title:'大盲拿 AA 跟得更多，小盲拿 QQ 看到他跟注，反而更少撞上 AA？',
  intro:'千人賽剩 16 人，小盲 36bb 開到 3.5bb。你在大盲有 34bb，拿 A❤️A♠️ 加到 7bb，他再加到 14bb。你約 38% 只跟，其他推滿。',
  question:'剩 24 人，大盲加到 8bb 遇到 16bb，AA 只跟約 3%。換你坐在小盲拿 QQ，在哪一桌看到大盲只跟，要更擔心他拿著 AA？',
  feedback:'反而是剩 24 人那桌。那裡的大盲極少平跟，你拿 QQ 見他跟，十次裡有接近五次遇到 AA。先試著從大盲的角度決定要不要推，再換邊數組合。',
  sections:[
    step('第一次加注，兩桌都還有六組 AA',[
      '兩桌八家的碼量相同，小盲都開到 3.5bb。從剩 24 人那桌開始看，大盲的 JJ 以上全部加到 8bb，TT 約有 78% 也這樣加。到了剩 16 人，JJ 以上都加到 7bb，TT 約 98% 一起加。',
      '剩 24 人，大盲遇到小盲加到 16bb，跟注要再補 8bb，跟完底池 33bb，翻後還能打 18bb。剩 16 人，遇到小盲加到 14bb，補 7bb 看 29bb，翻後還能打 20bb。大盲都有位置。',
    ],'小盲開到 3.5bb，大盲拿五手大對子加到 8bb 或 7bb 的組數',
    ()=>timeline(big,premium,reraise),
    'AA 和 KK 都從六組開始。TT 另有一部分只跟開池，走不到下一步。',' 組','raise'),
    step('小盲手上的 AA，上一桌先拿了一半去跟注',[
      '小盲先拿 AA 開到 3.5bb，剩 24 人，看到 8bb 約有一半平跟，另一半加到 16bb。剩 16 人，看到 7bb，幾乎每次加到 14bb。還沒扣掉大盲的牌，兩桌這樣加回來的 AA 分別約有 2.30 和 4.47 組。',
      'KK、QQ、JJ 則是兩桌都把開池的部分全部加回來。這四手沒有直接推到 34bb。TT 不同，剩 16 人時約 98% 推滿，加到 14bb 只有約 0.0005 組。',
    ],'小盲先開到 3.5bb，再加到 16bb 或 14bb 的組數',
    ()=>timeline(small,premium,reraise),
    '這裡已經乘過開池比例。剩 16 人的 TT 四捨五入顯示零組。',' 組','raise'),
    step('拿 AA 和 KK 都擋了一半 AKo，差在另外幾手',[
      '剩 16 人，你在大盲拿 AA，對手想拿 AA 就只剩下另外兩張 A 一種組合。剛才那 4.47 組要除以六，約剩 0.75 組。換成你拿 KK，對手約 4.47 組 AA 全部都還在。',
      '小盲的 AKo 呢？拿 AA 或 KK 都把十二種花色搭配擋掉一半，約剩 4.34 組。換成 A3o 和 A9o，你拿 AA 也擋掉一半，拿 KK 卻一組也沒擋到。後兩手加起來，從約 3.80 組變成約 7.60 組。',
    ],'剩 16 人，固定大盲的口袋對，小盲加到 14bb 的幾手 A 還有幾組？',
    ()=>['AA','KK'].flatMap(h=>['AA','AKo','A3o','A9o'].map(k=>[h+' 對 '+k,held(short[1],h,k)])),
    '每列左邊是大盲的底牌，右邊是小盲的牌。',' 組','raise'),
    step('讓小盲帶著一張 A 看翻牌，兩對差多少？',[
      '你拿 AA 放小盲的 A9o 進來，假設直接發到河牌，約有 94% 權益。拿 KK 只剩約 72%。例如小盲拿 A☘️9🔷，翻牌 A🔷8♠️4☘️。你拿 A❤️A♠️ 是頂暗三條，拿 KK 已經落後。',
      '把小盲所有 4bet 到 14bb 的牌放回來。你拿 AA 約有 87% 權益，拿 KK 約有 68%。大盲拿 KK 平跟，就要帶著翻出 A 可能落後的風險，再打後面的 20bb。',
    ],'扣掉大盲手牌，對小盲 16bb 或 14bb 這段的單挑權益',
    ()=>timeline(short,premium,headsUp),
    '平手分半，沒有推算前面棄掉的牌。這裡還沒篩出會跟大盲全下的對手。','%'),
    step('推比跟多多少，從 KK 往兩側看',[
      '剩 16 人，你拿 KK 推滿比跟注多 0.49063 個獎金 EV 單位。換 QQ、JJ，差距一路縮小。TT 推比跟只多 0.00108。拿更大的 AA，兩個選項也只差 0.00482。',
      '另一桌一樣是 KK 推比跟的優勢最大。實戰想簡化，先把 KK、QQ 和 JJ 的推做好。AA 偶爾留下來看翻牌，和把 KK 也一起留下，原解估計的代價差很多。',
    ],'大盲推到 34bb 減平跟的獎金 EV',
    ()=>timeline(short,premium,jamEV),
    '若小盲棄牌，大盲會立刻贏池。若被跟，兩家共爭 69bb。不能只看剛才的攤牌權益來排順序。',prize),
    step('輪到大盲選擇慢玩，AA 和 TT 的比例差了十倍',[
      '剩 16 人，AA 約 38% 平跟，TT 只約 3.8%。上圖兩手都是推稍好，卻是 TT 的兩個選擇更接近。頻率大小不會直接告訴你選錯一次差多少，這種小差距也可能受收斂影響。',
      '回到剩 24 人那桌，AA 約 2.94% 平跟。前面六組乘這個比例，只剩約 0.18 組。第二桌同樣從六組開始，這回有約 2.28 組平跟。',
    ],'大盲面對 16bb 或 14bb，五手口袋對的平跟率',
    ()=>timeline(short,premium,call),
    '兩桌的 KK、QQ 和 JJ 全都推到 34bb。','%','call'),
    step('多了兩組 AA，其他跟注卻多得更快',[
      '大盲的平跟不只有口袋對。剩 24 人，A9o 會平跟的只有約 0.07 組，到了剩 16 人有約 1.06 組。AJo、AQs 也多跟了一些。這裡還沒指定小盲拿什麼。',
      '把所有平跟都算進去，兩桌分別約 0.37 和 6.98 組。用還沒四捨五入的 AA 跟注組數除以各自的全部平跟，第一桌約 47%，第二桌卻只有約 33%。',
    ],'大盲先加到 8bb 或 7bb，這回選擇平跟的部分',
    ()=>timeline(short,['AA','TT','A9o','AJo','AQs'],(id,h)=>handCombos(id,h,'C')),
    '圖中只列五手。第一桌 AQs 不平跟，第二桌的平跟還包括 ATo 和一部分 Q2s。',' 組','call'),
    step('換你坐小盲，現在才知道自己是 QQ',[
      '你拿 QQ 沒擋到 AA，兩桌的 AA 仍是約 0.18 和 2.28 組。但你會擋掉其他平跟。剩 16 人，對手原本約 0.22 組 AQs 會跟，被你擋掉一半。全部平跟也從約 6.98 組剩 6.52 組。',
      '所以拿 QQ，看到大盲平跟，你遇到 AA 的機會第一桌約 47.51%，第二桌約 35%。換成手上有一張 A 的 A3o，兩桌大盲的 AA 各減半，其他跟注裡也有帶 A 的，最後的比例不會剛好減半。',
    ],'小盲知道自己的底牌後，大盲的平跟裡有多少比例是 AA？',
    ()=>timeline(short,seen,(id,h)=>shareOf(versus(id,h,'C'),['AA'])),
    '用扣牌後的 AA 平跟組數除以扣牌後所有平跟。這是小盲的判斷，和大盲拿 AA 時要不要跟，是兩個問題。','%'),
    step('QQ 看到大盲只跟，到底還有多少權益？',[
      '剩 24 人，小盲的 QQ 對這段平跟約有 48% 權益。拿 KK 也只有約 48%。兩手都落後對方的 AA，對手又不把 JJ、QQ、KK 放在平跟裡。',
      '剩 16 人，大盲平跟多了不少不同花 A 和其他手牌。小盲拿 QQ 約有 55% 權益，拿 KK 約有 56%。翻牌後你要先行動，不能因為對手只跟，就把所有大對子從他的牌裡刪掉。',
    ],'小盲已加到 16bb 或 14bb，對大盲平跟範圍的單挑權益',
    ()=>timeline(short,seen,(id,h)=>percent(versus(id,h,'C').eq)),
    '這次換小盲當主角。還有翻後決策，這些數字不代表能直接拿走多少底池。','%'),
  ],
  transfer:'剩 16 人，如果你在小盲拿 AA，看到大盲跟到 14bb，還有可能遇到同一對 AA 嗎？',
  resolution:'有。大盲剩另外兩張 A 能配成一組，乘上 38.03% 的平跟率約有 0.38 組。其他平跟也被你擋掉不少。扣牌後約 3.57 組平跟裡，AA 占約一成。',
  rule:'看見對手只跟，先列出這次所有平跟的牌。扣掉自己的兩張，再拿想防的那一手去除以全部。對方拿 AA 愛不愛跟，只決定了其中一部分。',
});

export const coverLast=[king,aces];
