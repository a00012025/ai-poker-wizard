import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';
import {chips,mass,share} from './ring-four-table.js';
import {blindFlop,facingCheck,fraction,left,value} from './ring-four-spot.js';

const short='f35-sb-bb-AhTh5d-X';
const kings=r=>r.key==='KK';
const low=r=>['66','77','88'].includes(r.key);
const black=['Jc7s','Jc8s'];
const turn='AhTh5d9d';
const name=i=>i?'J8':'J7';
const sb=nodes[short].parent;

// A pure bluff with no showdown value and no future betting. The only
// unknown response is the fraction of checked KK that folds as well.
function kingsNeeded(hero){
  const target=7.75/(nodes[short].pot+7.75);
  return percent((target-fraction(short,hero,low))/fraction(short,hero,kings));
}

export const unblockEights=blindFlop('unblock-eights',short,black[0],[sb,nodes[sb].parent],{
  title:'盲戰 35bb，大盲在 AT5 詐唬，為什麼想把 8 留給小盲？',
  tags:['後門順','詐唬','阻擋牌','J7o','過牌後下注'],focusByNode:{[sb]:'88'},
  intro:'35bb，你在大盲拿 J☘️7♠️。小盲開到 3.5bb，你加到 9bb，他再加到 15bb，你跟注。翻牌 A❤️T❤️5🔷，底池 31bb，後手 20bb，小盲過牌。你沒有一對，連一張紅心都沒有，這手卻有 91% 會打 7.75bb。',
  question:'把 7♠️ 換成 8♠️，多了一些靠轉河連發做成順子的機會。會更想打這一注嗎？',
  feedback:'大盲這手 J8 只有 4.9% 打 7.75bb。多了一種追順的機會，卻少遇到一批原本可能讓你詐唬成功的 88。',
  transfer:'假如你拿 J☘️8♠️，小盲拿 K❤️K☘️。翻牌 A❤️T❤️5🔷，轉牌來 9❤️，做成順子的八張牌裡，有幾張能贏？',
  resolution:'剩下六張。7❤️ 和 Q❤️ 都能讓你成順，卻也讓對方手裡的 K❤️ 和桌上四張紅心做成同花。其他三張 7 和三張 Q 仍然讓你贏。',
  rule:'挑兩手沒中的牌比較詐唬機會，除了數能反超的轉河，也把你希望對方棄牌的幾手列出來。看自己拿走的那張牌，會讓這幾手少掉多少。',
  sections:[
    {title:'這條線上本來就很難看到 J7',paragraphs:[
      '你拿 J7o 加到 9bb 以後，遇到 15bb 有約 95% 棄牌。3.48 組裡面只有約 0.17 組跟注。跟注的 EV 還比棄牌低約 0.07bb。先前已經跟了，才需要處理這手翻牌。',
      'J8o 一開始有 2.40 組加到 9bb，約 54% 跟 15bb，留下約 1.30 組。你在這裡看到 J8 的機會多得多，兩手的下注比例卻剛好反過來。',
      '小盲已經過牌。你拿 J☘️7♠️，若不再下注，能分到 6.62%。換成 J☘️8♠️，能分到 7.81%。兩手本來都很難贏，為什麼偏偏拿更難贏的那手下注？'
    ],chart:chart('35bb 的 AT5，小盲過牌後，大盲能分到多少、多常打 7.75bb',()=>[
      ...black.map((h,i)=>[name(i)+' 權益',percent(dealEquity(short,h))]),
      ...black.map((h,i)=>[name(i)+' 打四分之一池',rate(short,'R7.75',h)])],
      '這兩手都拿梅花 J，另一張都是黑桃。權益只對小盲實際過牌的那些牌計算。',[null,null,'raise','raise'])},
    {title:'先替小盲數一遍 88',paragraphs:[
      '小盲拿 88 到翻牌有 0.156 組，約 0.084 組選擇過牌。你拿 J☘️7♠️，這些 88 都還在。如果對方不想拿低於桌面 A 和 T 的一對跟注，你希望常常遇到他拿這手牌。',
      '你一換成 8♠️，六種 88 裡頭少了三種。三種花色的過牌率不完全一樣，剩下的加權組數約 0.042 組。',
      '反過來，你把 7♠️ 放回去，對手又能拿到更多 77。但他過牌的 77 本來就只有約 0.010 組，能夠補回來的還不到 0.004 組。'
    ],chart:mass('大盲的 7 或 8 拿掉哪些小盲過牌的口袋對',()=>['88','77'].flatMap(key=>
      black.map((h,i)=>[name(i)+' 對 '+key,left(short,h,r=>r.key===key)])),
      '先扣掉小盲拿去下注的部分，再扣掉你手上那張黑桃。這一次不把 55 算成小對，因為它已經是三條。')},
    {title:'想靠棄牌打平，還差多少 KK？',paragraphs:[
      '做個練習。你打 7.75bb 爭取 31bb，假設一被跟注就輸，對方也不會加注。成功一次賺 31bb，失敗一次虧 7.75bb，五次裡成功一次就夠，打平要 20% 棄牌。',
      '先假設小盲只棄 66、77、88。你拿 J7，對方約 0.748 組過牌裡，這三手占約 0.133 組，棄牌率 17.79%。換成 J8，約 0.701 組裡只剩約 0.094 組能棄，約 13.45%。',
      '假設這次再讓一部分 KK 棄牌。兩手都能遇到約 0.302 組 KK。J7 還差約 0.017 組就到 20%，只要這些 KK 裡約 5.5% 棄牌。J8 還差約 0.046 組，需要 KK 棄到約 15.2%。'
    ],chart:chart('只靠棄牌贏下底池，要再打掉多少過牌的 KK',()=>[
      ...black.map((h,i)=>[name(i)+' 對方棄小對',percent(fraction(short,h,low))]),
      ...black.map((h,i)=>[name(i)+' 還需 KK 棄',kingsNeeded(h)])],
      '前兩列以小盲全部過牌為分母。後兩列只以過牌的 KK 為分母。這是試算，沒有把小盲的實際回應猜成這兩種規則。','fold')},
    {title:'真的被 KK 跟注，J8 的好處才看得出來',paragraphs:[
      '假設對方是 K♠️K☘️。這種 KK 有 31.4% 先過牌。下面讓他跟注，轉牌發 9🔷，先不再下注。J7 需要一張 8 成順，四張都贏。',
      '換成 J8，7 和 Q 都能補成順子。Q 發出來時對方手上雖有 K，桌上缺 J，還是得輸給你。這一次有八張能贏。',
      '不過你在翻牌沒辦法指定 9🔷。把轉河全算進來，對小盲過牌的所有 KK，J7 只有 3.82%，J8 有 5.38%。多出來的機會沒有剛才那一張轉牌看起來那麼多。'
    ],chart:chart('大盲對黑桃和梅花的 KK，翻牌與轉牌的權益',()=>[nodes[short].board,turn].flatMap((b,j)=>
      black.map((h,i)=>[name(i)+(j?' 轉牌':' 翻牌'),share(b,h,'KsKc')])),
      '圖裡先固定小盲的花色。試著點河牌 Q♠️，再換大盲的黑桃 7 和黑桃 8。'),
      riverStudy:{board:turn,seats:['BB','SB'],hands:[black,['KsKc']],initial:'Qs'}},
    {title:'回到翻牌，漏掉這次詐唬差多少？',paragraphs:[
      '原解讓小盲自己決定哪些牌要棄、跟、加注，也保留後續兩街。你拿 J☘️7♠️ 打四分之一底池的 EV 是 1.790bb，過牌是 1.370bb，差約 0.42bb。',
      '拿 J☘️8♠️，過牌約 0.672bb，打 7.75bb 只有約 0.616bb。雖然這手約 87% 過牌，偶爾打 3.1bb 的 EV 反而到 0.707bb。小注和過牌的差別可能有收斂誤差。',
      '再換一次花色就知道為什麼不能記成 J8 都過牌。拿 J☘️8❤️ 多了後門花，過牌只剩 31.3%。先確認自己拿哪一張 8，再回去算它擋到的牌。'
    ],chart:chips('小盲過牌後，兩手大盲過牌和下注的 EV',()=>black.flatMap((h,i)=>
      ['X','R7.75'].map((a,j)=>[name(i)+(j?' 下注':' 過牌'),value(short,h,a)])),
      '翻前是不是值得跟注是前一個決定。這裡只比較已經跟到翻牌，小盲也過牌之後的行動。',['call','raise','call','raise'])},
  ],
});

const long='f40-sb-bb-AhTh5d-X';
const first=nodes[long].parent;
const bottom=['Kh5s','Ks5h'];
const fives=i=>i?'K♠️5❤️':'K❤️5♠️';
const jack='AhTh5dJh';
const nines=['Ac9h','Ac9s'];

export const heartFive=blindFlop('heart-five',long,bottom[0],[first,short,sb],{
  title:'盲戰 40bb，K5 只換兩張牌的花色，會少遇到多少過牌的 KK？',
  tags:['35bb','後門花','過牌後下注','底對','K5o'],
  focusByNode:{[first]:'KK',[sb]:'KK'},
  intro:'40bb，你在大盲拿 K❤️5♠️。小盲開到 3.5bb，你加到 9bb，跟了他的 17bb。翻牌 A❤️T❤️5🔷，底池 35bb，後手 23bb。小盲過牌。你拿底對，有一張紅心，打 8.75bb 的頻率接近 99%。',
  question:'把手上的兩張牌換成 K♠️5❤️，你還是有底對和一張紅心。小盲能拿到的 KK 也還是一樣多嗎？',
  feedback:'翻牌剛發出來的時候一樣多。等到他過牌，兩手 K5 碰到的 KK 卻剩下約 0.16 組和 0.27 組。小盲拿不同花色的 KK，過牌的次數本來就不一樣。',
  transfer:'你拿 K♠️5❤️，小盲拿 A☘️9❤️。轉牌發 J❤️，河牌是 Q❤️。你有一張 K，桌上又有 A、Q、J、T，為什麼還會輸？',
  resolution:'雖然你可以排成 A 高順子，兩家都有更大的同花。公共牌四張紅心都一樣，你用 5❤️，對手用 9❤️。要做成皇家同花順，你需要手上是 K❤️。',
  rule:'想用一張 K 擋掉對方的 KK，先看他哪些花色真的會過牌。比較兩種後門花時，還要把同樣會追到花、卻贏過你小紅心的牌找出來。',
  sections:[
    {title:'同樣是底對，兩手都能靠後門花反超',paragraphs:[
      '先看已經走到小盲過牌的局面。K❤️5♠️ 能分到 23.34%，K♠️5❤️ 有 21.65%。兩手都落後小盲多數的牌，權益只差約 1.7 個百分點。',
      '你拿紅心 K，98.7% 打 8.75bb，剩下都打 3.5bb。紅心在 5 上的時候，打 8.75bb 少到 32.5%，還有 27.5% 過牌。',
      '假如把 5 固定在黑桃，K 改用梅花。兩張牌都沒有紅心，打 8.75bb 剩 0.8%。但你拿紅心 K 和紅心 5，兩次都有後門花，又是什麼讓打法差這麼多？'
    ],chart:chart('小盲過牌後，兩手 K5 的權益和四分之一池下注率',()=>[
      ...bottom.map((h,i)=>[fives(i)+' 權益',percent(dealEquity(long,h))]),
      ...bottom.map((h,i)=>[fives(i)+' 下注',rate(long,'R8.75',h)])],
      '這張翻牌的大盲整體有約 25% 打四分之一池。先把紅心的位置固定，再看某一手的頻率。',[null,null,'raise','raise'])},
    {title:'小盲拿哪兩張 K，會比較常過牌？',paragraphs:[
      '40bb，小盲拿 KK 加到 17bb 後，有約 3.16 組來到翻牌。你拿走一張 K，不論花色，對手都只剩三種 KK，約 1.58 組。',
      '你拿 K❤️，對手只能剩黑桃、方塊和梅花的 K。這三種 KK 有兩種過牌 9.6%，另一種 10.8%。每種各有 0.526 組，乘完再相加，約 0.158 組過牌。',
      '拿走 K♠️ 就不同了。小盲還能有 K❤️K🔷 和 K❤️K☘️，分別過牌 24.2% 和 17.6%。再加上 K🔷K☘️ 的 9.6%，小盲總共留下約 0.270 組 KK。'
    ],chart:mass('指定大盲的一張 K，小盲在過牌前後的 KK 組數',()=>[first,long].flatMap((id,j)=>
      bottom.map((h,i)=>[fives(i)+(j?' 過牌後':' 過牌前'),left(id,h,kings,'SB')])),
      '發完翻牌先看三種配法，過牌後才依照各自的過牌頻率計算。四列都已扣掉大盲手上的牌。')},
    {title:'過牌的牌少了，你也比較少遇到過牌',paragraphs:[
      '小盲在這張翻牌整體過牌 10.31%，這是把小盲自己的所有底牌放在一起算。指定你拿 K❤️5♠️，要先排掉小盲沒辦法拿的牌。還有 15.14 組，裡面約 1.345 組過牌，除起來是 8.89%。',
      '換成 K♠️5❤️，他能有的牌剩 14.324 組。明明總數比較少，過牌卻留下約 1.473 組，過牌的比例反而增到 10.28%。剛才多出的 KK 就解釋了大半的組數差。',
      '還有一個反例。你拿紅心 K 時，小盲的 A9o 有約 0.392 組過牌。你改拿黑桃 K，組數沒變，可是占比從約 29% 降到 27%。因為這次過牌裡還有更多其他手牌。'
    ],chart:chart('從翻牌一開始算，小盲有幾次過牌讓大盲先打',()=>[
      ['小盲整體',rate(first,'X')],...bottom.map((h,i)=>[fives(i),facingCheck(long,h).chance])],
      '後兩列分別用能配上這手 K5 的小盲組合當分母。分子只取其中小盲過牌的部分。','call')},
    {title:'選一手真的會過牌的 A9 看看',paragraphs:[
      '小盲拿 A☘️9❤️，這張翻牌有 23.1% 過牌。假設接下來發 J❤️，你拿 K❤️5♠️。河牌還有八張紅心，都能靠你的 K❤️ 贏，當中 Q❤️ 還讓你有皇家同花順。',
      '額外能讓你贏的有三張非紅心的 K、三張非紅心的 Q，還有 5☘️。加起來是十五張。別把剩下的 5❤️ 多算一次，前面已經算在八張紅心裡。',
      '換成你拿 K♠️5❤️。那八張紅心都不能讓你獲勝，只剩兩張 K、三張 Q 和兩張 5 能贏。可是小盲要是拿 A☘️9♠️，你們就不必比紅心大小，兩種 K5 都能贏十六張。'
    ],chart:chart('轉牌 J❤️，小盲有沒有紅心 9，大盲的權益差多少',()=>nines.flatMap((h,j)=>
      bottom.map((v,i)=>[fives(i)+(j?' 對 9♠️':' 對 9❤️'),share(jack,v,h)])),
      '先固定小盲拿紅心 9，試發 Q❤️。再把他的 9 改成黑桃，看看你拿 K♠️5❤️ 能不能贏。'),
      riverStudy:{board:jack,seats:['BB','SB'],hands:[bottom,nines],initial:'Qh'}},
    {title:'值得為了這張紅心記下哪些差別？',paragraphs:[
      '回到翻牌。你拿 K❤️5♠️ 打 8.75bb 的 EV 比過牌多約 1.03bb。換成 K♠️5❤️，仍然是打 8.75bb 比過牌多約 0.50bb。看到這手用得最多的是 3.5bb，別忘了這次最大 EV 出現在另一個尺寸。',
      '原解還會讓你拿 K♠️5❤️ 過牌約 28%，幾個選項的 EV 卻有明顯差距，可能受收斂程度影響。能確認的是紅心在不同位置，會改變過牌後的對手和後門花的強弱。它們各自影響多少下注頻率，這組數字分不開。',
      '再拿同一手 K❤️5♠️ 退到 35bb。小盲這次加到 15bb，翻牌過牌後，你打四分之一池只有 39.3%，EV 和過牌差約 0.037bb。同樣是底對加紅心 K，不能把 40bb 這個打法直接搬過來。'
    ],chart:chips('40bb 大盲拿 K5，過牌與下注 8.75bb 的 EV',()=>bottom.flatMap((h,i)=>
      ['X','R8.75'].map((a,j)=>[fives(i)+(j?' 下注':' 過牌'),value(long,h,a)])),
      '兩組底牌各自在過牌和下注之間比較。紅心在 5 上時，打 3.5bb 的 EV 約 4.36bb。',['call','raise','call','raise'])},
  ],
});
