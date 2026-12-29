import {chart} from '../../lesson-chart.js';
import {caller,count as combos,equity,firstBets,flow,group,larger,portion,range,round,sample,shares,sizes,versus} from './short-report-study.js';
import {count} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';

const three=(depth,family,role='oop')=>({
  depth,pot:'3bet',opener:'HJ',defender:'BTN',family,role,spread:'matched'
});

const broadway=three(40,'run','ip'),deepRun=three(100,'run','ip');
const overpairs=[['AA','AsAc'],['KK','KsKc']];
const low=three(40,'small','ip'),nines=[80,100].map(d=>three(d,'small','ip'));
const tens=[overpairs[0],['TT','TsTc']];
const wet=three(35,'aceWet'),dry=three(35,'aceDry');
const hearts=[['87','8h7h'],['98','9h8h']];
function aceFive(m,value){
  const {peer,item}=sample(m);
  return [['A65',value(peer)],['A95',value(item)]];
}
const [shallow,deep]=[40,100].map(d=>three(d,'run'));
const sevenHigh='7d6h5h',sixHigh='6h5h4d';
const overSix=[['77','7s7c'],['88','8s8c'],['99','9s9c'],['QQ','QsQc']];
function straightBoard(m,board){
  const {peer,item}=sample(m);
  return [peer,item].find(r=>r.board===board);
}
const beatsSix=r=>r.hand.length===2&&'AKQJT987'.includes(r.hand[0]);
function sixHighCount(keep,measure=combos){
  return [shallow,deep].flatMap(m=>['HJ','BTN'].map(seat=>
    [m.depth+'bb '+seat,measure(range(m,seat,sixHigh),keep)]));
}

export const reraiseThree=[
  reraiseLesson('broadway',broadway,'AA',{
    seat:'BTN',also:[deepRun],tags:['三連','超對','卡順','阻擋','KQ'],
    title:'JT9 上，KK 比 AA 多 8% 權益，都因為擋住 KQ 嗎？',
    lead:{board:'QhJdTc',hero:'BTN',afterCheck:true},holding:'AsAc',
    intro:'40bb，HJ 開到 2.3bb，BTN 拿 A♠️A☘️ 加到 6.8bb，兩盲都棄牌，HJ 跟。底池 16.1bb，後手 33.2bb。翻牌 Q❤️J🔷T☘️ 對手過牌，BTN 幾乎全打。把 Q❤️ 換成 9❤️，一樣三連張，BTN 卻 check back 四成多。',
    question:'兩次都是超對。如果能把手上的 A♠️A☘️ 換成 K♠️K☘️，第二張翻牌換不換？',
    feedback:'先找出兩次最大的順子。第一次要 AK，第二次是 KQ。從翻前開始走，會發現 K 跟 A 原本都在 BTN 這邊，K 跟 Q 卻大多留在對面。',
    sections:[
      {title:'HJ 拿到 KQ，值得跟注這 4.5bb 嗎？',paragraphs:[
        'HJ 開了 2.3bb，再補 4.5bb 就能看翻牌。KQo 全部跟注。跟注比棄牌多約 0.41bb，比加到 14bb 也多約 0.11bb。同花的 KQs 一樣全部跟注。這才有四組同花、十二組不同花，十六組完整的 KQ。',
        '換成 AK，兩張高牌都能壓住 KQ，HJ 卻一組也沒跟進來。AKo 全部直接推，AKs 分在加到 14bb 和直接推。拿 AK 推可以讓一些有機會跑贏自己的牌現在就棄牌，遇到 QQ、JJ 至少有兩張高牌可以追。',
        '坐到 BTN 看一次。面對開池，AKo 全部加到 6.8bb，AKs 有 82.5% 加。KQs 都選擇跟著看翻牌，KQo 只有 18% 加。進到這個 3bet 底池，兩家最常出現的 K 已經配上不同的第二張牌。'
      ],chart:chart('翻牌發出以前，兩家的 AK 和 KQ 各剩多少',()=>['AK','KQ'].flatMap(rank=>[
        ['HJ '+rank,count(caller(broadway),'C',rank+'s',rank+'o')],
        ['BTN '+rank,count('d40-HJ-BTN-2','R6.8',rank+'s',rank+'o')]]),
        'QJT 沒拿走 A 或 K，JT9 沒拿走 K 或 Q。各自把這兩組帶到能做出最大順子的翻牌，組數都不必再扣。',null,' 組')},
      {title:'有了最大順，再把第二大和第三大加回來',paragraphs:[
        'QJT 上，HJ 雖然沒有 AK，仍有 K9s 和 98s。這兩手翻前幾乎都走跟注，一共 7.96 組順子。問題是，當兩家都想打光，對方有超過十五組 AK 可以拿更大的順子跟注。',
        '換成 JT9，HJ 除了十六組 KQ，還有四組 Q8s 和四組 87s。BTN 卻只有 2.16 組 KQ 和 2.2 組 Q8s。分別除以扣完公共牌後能到翻牌的範圍，兩家做成順子的密度也跟著翻過來。'
      ],chart:chart('各自的翻前範圍，有多少在這張翻牌就成順？',()=>shares(broadway,r=>r.category===4),
        '這一步只扣公共牌，還沒指定對手的兩張底牌。HJ 還沒行動，過牌或領打的牌都算在內。')},
      {title:'拿 AA 和 KK 各看一次',paragraphs:[
        'QJT 上拿 K♠️K☘️，下一張來 A 或 9 都能成順。拿 A♠️A☘️ 得等 K，只有一個點數。兩手雖然都領先 KQ 的頂對，遇到兩對、暗三條或 98 時，能反超的牌不同。',
        'JT9 上，KK 還有一張 Q 就能做成 K high 順子。AA 要靠兩張公共牌一起幫忙，才有機會自己做順。再看對手原本的十六組 KQ，兩張 K 正好砍掉一半，AA 則一組也沒擋。'
      ],chart:chart('BTN 拿這兩種超對，對 HJ 翻前跟注牌的攤牌權益',
        ()=>versus(broadway,'HJ',overpairs),
        '每一手先扣掉撞牌的組合，再發完 990 種轉河。KK 在兩次都領先 AA。要知道當中有多少和 KQ 相關，再把它拿掉算一次。')},
      {title:'讓 HJ 暫時沒有 KQ',paragraphs:[
        '固定 J🔷T☘️9❤️，先看 AA。碰到 KQ，發完轉河只剩約 3.73% 的權益。假設對手把所有 KQ 都拿去做別的事，其他牌照原來的比例跟注，AA 的權益從 61.54% 上升到 68.40%。',
        'KK 本來就擋掉一半 KQ。再把剩下八組也拿掉，權益只增加約 3.3%。兩手原本差 8.33，現在還差 4.79。只用「少碰到最大順」來解釋，還有將近 5% 沒有說到。',
        '這裡只改了對手的牌，沒有重新求解。A♠️A☘️ 會擋掉 A♠️J♠️ 和 A☘️J☘️ 這兩組頂對，K♠️K☘️ 擋掉的卻是 K♠️J♠️ 和 K☘️J☘️ 這兩組頂對加卡順。會碰到的牌也在變，剩下的差距不適合全部歸給那四張 Q。'
      ],chart:chart('JT9，保留和拿掉 KQ 各算一次',()=>{
        const {board}=sample(broadway).item;
        return overpairs.flatMap(([label,hand])=>[
          [label+' 原範圍',equity(broadway,'HJ',board,hand)],
          [label+' 去掉 KQ',equity(broadway,'HJ',board,hand,x=>!x.hand.startsWith('KQ'))]]);
      },'試算只改同一批跟注牌的組成。實戰若對手連 KQo 都不跟，AA 比 KK 更受惠，幅度仍要看他改用哪些牌補回來。')},
      {title:'最後回到 BTN 還能打多大',paragraphs:[
        '原本 QJT 的 KQ 可以拿頂對加雙頭順跟注，BTN 拿 AK 能向它拿價值。到了 JT9，同一批 KQ 已經是最大順子。你拿 AA，還希望對手拿這些牌跟大注嗎？',
        '看 HJ 過牌後的報表。BTN 打超過 40% 底池的比例從快 32% 掉到 1.43%。小注從約 68% 變成 57%，還保留了大部分。這比只記得「三連張少打」更具體。',
        '40bb 再換成 BTN 的 A♠️K☘️。一張 K 能把十六種 KQ 減到十二種，但自己在 JT9 連一對都沒中，對 HJ 的跟注範圍約有 42% equity。想拿 AK 詐唬，還要找得到願意棄牌的小對子，不能只看自己少撞上四組最大順。'
      ],chart:chart('40bb，HJ 過牌後，BTN 怎麼分配尺寸',()=>sizes(broadway,'QJT','JT9'),
        '每根都以過到 BTN 的整段範圍當分母。這張圖只能核對整段的尺寸，不能讀成 AA 或 KK 本身的下注頻率。','raise')},
      {title:'深到 100bb，過到 BTN 以後反而打得更多？',paragraphs:[
        '100bb，HJ 仍開 2.3bb，BTN 加到 8bb。翻牌 J🔷T❤️9❤️，對手過牌後，BTN 打約 63%。剛才 40bb 的 J🔷T☘️9❤️ 只打約 58%。這次還多一個同花聽牌，兩桌要分開看。',
        '40bb，HJ 先打的比例只有 2.31%。100bb，已經有 16.62% 的時候先打。把一百次發出各自翻牌的機會放在一起，100bb 反而更少看到 BTN 打出第一注。'
      ],chart:chart('JT9，BTN 面對過牌的下注頻率，和從發牌就算的首次下注頻率',()=>
        [broadway,deepRun].flatMap(m=>{
          const row=sample(m).item;
          return [[m.depth+'bb 過到 BTN',row.bet],[m.depth+'bb 從翻牌算',flow(m,row).second]];
        }),'這是兩張指定翻牌各自的行動順序。深度、翻前尺寸與花色一起變了，不能只用碼量解釋差別。','raise')}
    ],
    transfer:'如果 40bb 在 JT9 拿到 A♠️K☘️，擋掉幾組 KQ？會比 AA 更適合把底池造大嗎？',
    resolution:'拿走一張 K，十六組變十二組。可是自己還沒配對，對 HJ 原本的跟注範圍只有約 42% 權益。要找詐唬的理由，還得問能讓哪些領先自己的小對子放棄，不能拿擋掉的四組順子當成已經贏到的錢。',
    rule:'碰到三連張，先沿翻前行動找兩家各留了哪一段順子，再比自己擋到的牌和落後時還追得上的牌。'
  }),
  reraiseLesson('tens',low,'TT',{
    seat:'BTN',also:nines,tags:['低張散面','超對','雙頭順','聽牌','下注尺寸','50bb','60bb'],
    title:'把 852 換成 982，怎麼 AA 變差，TT 卻變好？',
    lead:{board:'8h5d2c',hero:'BTN',afterCheck:true},holding:'TsTc',
    intro:'40bb，HJ 加到 2.3bb，BTN 拿 T♠️T☘️ 再加到 6.8bb。兩個盲位棄牌，HJ 跟。翻牌 8❤️5🔷2☘️ 過到 BTN。想像一下對手可以拿什麼跟一個小注。八、口袋對，還有 76 這種雙頭順。',
    question:'把 5🔷 換成 9🔷。現在 98s 變頂兩對，又多了一手 JT 可以順子聽牌。TT 還會想看到這張 9 嗎？',
    feedback:'小心漏算 76。它兩次都在聽雙頭順，第一次等 4 或 9，第二次等 5 或 T。看看自己手上的兩張牌，在哪一次能幫上忙。',
    sections:[
      {title:'先把多出來的兩對算清楚',paragraphs:[
        '8❤️5🔷2☘️ 換成 9🔷8❤️2☘️，HJ 的 98s 能配出兩組頂兩對。為什麼只有兩組？紅心的 8 在桌上，方塊的 9 也在桌上，只剩黑桃跟梅花。這兩組翻前都會跟進來。',
        '還要把少掉的暗三條扣回去。HJ 面對 3bet，55 有 71% 跟，99 只剩 24% 跟，其他 99 大多全下。翻出一張 5，剩下三組 55 乘上 71%，暗三條還有 2.13 組。翻出一張 9，三組 99 只剩 0.72 組。',
        '88 和 22 兩邊都有機會中暗三條。固定這兩手，HJ 前後其實只多出 0.59 組強牌。BTN 翻前把 55 和 98s 都拿來平跟，兩手都到不了這裡，倒是有三成多的 99 再加注，現在也能中暗三條。'
      ],chart:chart('各自走到翻牌的範圍中，兩對以上占多少',()=>shares(low,r=>r.category>=2),
        '翻前每組牌先按到達和跟注或加注的比例計算，再扣掉撞到公共牌的組合。兩家都增加，連 HJ 原本領先的幅度都變小了。')},
      {title:'HJ 的 76s 兩次都有雙頭順，BTN 拿 TT 會擋掉幾張？',paragraphs:[
        '假設 HJ 跟進來的是 76s。852 上，4 和 9 各四張，BTN 拿 AA 或 TT 都沒擋到。如果轉牌開了 9，TT 仍是超對，但自己已經落後，河牌只來一張 T 也救不回來。',
        '982 上，76s 等的是 5 或 T。BTN 拿 AA 時八張都還在，換成 TT 才會拿走兩張。轉牌如果剛好出一張 T，對手做成順子，自己也變成暗三條。河牌只要公共牌配對，或再來最後一張 T，還有機會反超。',
        '把 TT 再往上換成 JJ。兩手都能把四組 JTs 擋到剩兩組，JJ 卻擋不到 76s 要等的任何一張 T。轉牌來 T，對手一樣成順，JJ 也少了先補成暗三條、再靠河牌成對反超的機會。'
      ],chart:chart('只對上 76s，兩手超對各能分到多少底池',()=>tens.flatMap(([label,hand])=>
        [sample(low).peer,sample(low).item].map(({board},i)=>
          [label+' · '+['852','982'][i],equity(low,'HJ',board,hand,r=>r.hand==='76s')])),
        '兩次都用 A♠️A☘️ 和 T♠️T☘️，對四組 76s 分別發完轉河，平分時各算一半。TT 碰到這一手，多出約 10% 的權益。')},
      {title:'對上一手贏了 10%，放回全部呢？',paragraphs:[
        '還有 JTs。852 上它只是一手兩高張，到了 982，7 或 Q 都能讓它成順。BTN 拿 AA 時有四組 JTs 可以對上，拿 TT 就只剩兩組。加上原本四組 76s，AA 現在要面對八組雙頭順，TT 只要面對六組。',
        '可是 HJ 還有一百多組別的牌。把兩手聽牌都從他的跟注範圍拿掉，再跑一次，TT 的權益仍從約 75.81% 增加到 77.14%。說 TT 擋到對方聽牌的好處很具體，說整段範圍的差距全靠它，就解釋不通了。'
      ],chart:chart('對上 HJ 原本全部的翻前跟注牌',()=>versus(low,'HJ',tens),
        '兩手超對往不同方向走，彼此的差距從超過 11%，縮到不到 7%。AA 仍然是領先比較多的那一手。')},
      {title:'多出來的下注，哪些較弱的牌會跟？',paragraphs:[
        '982 上的 A9s、K9s 現在有頂對，原本的 8x 還有中對。TT 希望這些牌現在就跟注，等到轉牌開 J、Q、K 或 A，對手有機會反超，沒反超的 8 也未必還願意跟同樣大小的注。',
        '過到 BTN，852 打約 76%，982 打將近 97%。增加的部分全落在 40% 底池以內，超過 40% 底池的下注反而減少。多了雙頭順，不代表就要用更大的尺寸讓較弱牌跟注、拿價值。'
      ],chart:chart('40bb，BTN 每一百次面對過牌，分別打多大',()=>sizes(low,'852','982'),
        '這兩張翻牌，HJ 都過牌。這裡能核對 BTN 整段的取捨，不能直接讀出 TT 的個別下注頻率。','raise')},
      {title:'深到什麼時候，小注開始不夠用？',paragraphs:[
        '40bb，底池 16.1bb，後手 33.2bb。假設先打 30% 底池被跟，轉牌打半池也被跟，河牌只需要推約 40% 底池。即使第一注很小，超對還有足夠的機會向一對收滿。',
        '100bb，翻前加到 8bb，底池 18.5bb，後手 92bb。沿用剛才兩個尺寸，河牌剩下約 72bb，底池才 59.2bb。想收完，現在得讓對手跟超過一個底池。把第一注加大，就不用等到河牌一次收這麼多。'
      ],chart:chart('低張散面，過到 BTN 後打超過 40% 底池的比例',()=>[40,50,60,80,100].map(d=>
        [d+'bb',larger(group(low,d))]),
        '看整組 112 類低張散面，總下注頻率從約 86% 降到 63%，大注卻一路增加。各類按實體組合數加權，沒有再乘上每張翻牌實際過到 BTN 的機率。','raise')},
      {title:'最後把翻前尺寸和花色都固定',paragraphs:[
        '80bb 和 100bb 都是 HJ 開到 2.3bb，BTN 加到 8bb。翻牌同樣是 9❤️8🔷2☘️。過到 BTN 後，總下注頻率從大約 90% 降到 84%。如果你只打算少下注，最先放掉哪一種？',
        '小注少了 8%，大注還多了 2%。要留在過牌裡的，先從那些打小還有更差的牌肯跟，一打大就容易只剩更強的牌願意繼續的組合想起。深碼時，還有位置可以看完下一張再決定。'
      ],chart:chart('同一張 982，分開比較兩種尺寸',()=>[false,true].flatMap(big=>nines.map(m=>{
        const row=sample(m).peer;
        return [m.depth+'bb '+(big?'大於四成':'小注'),big?larger(row):row.small];
      })),'翻前用一樣的尺寸，兩家選擇加注和跟注的牌仍會改變。這個對照能固定價格，不能固定範圍。','raise')}
    ],
    transfer:'982 上換成 JJ，還會像 TT 一樣擋到兩種雙頭順嗎？',
    resolution:'JJ 一樣把四組 JTs 減成兩組，卻沒有擋到 76s 的任何一張 T。轉牌來 T，JJ 也不會同時做成暗三條。算完有幾組聽牌，再看每一組還剩幾張牌能追過自己。',
    rule:'換公共牌時，先扣掉消失的強牌，再看新增的聽牌有沒有被自己擋到。換深度時，從河牌想收多少回頭算第一注。'
  }),
  reraiseLesson('sevens',deep,'77',{
    seat:'HJ',also:[shallow],tags:['三連','領打','超對','雙頭順','87s'],
    title:'654 上，HJ 為什麼從幾乎都過牌，變成八成多先打？',
    lead:{board:'6h5h4d',hero:'HJ'},holding:'7s7c',
    intro:'100bb，HJ 開到 2.3bb，BTN 加到 8bb。兩盲棄牌，HJ 拿 7♠️7☘️ 補了 5.7bb。翻牌 6❤️5❤️4🔷，底池 18.5bb，兩邊還有 92bb。輪到翻前跟注的 HJ，這裡有八成多的時候會直接下注。',
    question:'是不是因為 BTN 翻前沒有拿 87s 加注，現在做不出最大的順子？',
    feedback:'回頭看 40bb 會發現很有趣的事。BTN 在那一桌才真的沒有 87s，但 HJ 先打的機會卻少得多。兩家有多少順子要算，順子下面還剩下什麼也要一起算。',
    sections:[
      {title:'先固定花色，把兩張翻牌放在一起',paragraphs:[
        '同樣 HJ 開到 2.3bb，40bb 時 BTN 加到 6.8bb，100bb 加到 8bb。兩次 HJ 都跟。這裡先看領打，也就是翻前跟注的一方在翻牌主動打出第一注。',
        '40bb，7🔷6❤️5❤️ 領打比 6❤️5❤️4🔷 多。100bb 兩張都很常先打，順序卻倒過來。再拆開尺寸，100bb 的 654 光是打 40% 底池以內就占了約 83%，到了 765，這一段只剩約 55%。',
        '所以要解釋的是，654 上到底多了什麼牌，可以拿來下一個這麼頻繁的小注？'
      ],chart:chart('HJ 每次看到這張翻牌，有多少會先打',()=>[shallow,deep].flatMap(m=>
        [sevenHigh,sixHigh].map((board,i)=>[m.depth+'bb '+['765','654'][i],straightBoard(m,board).bet])),
        '三連張放在一起平均，100bb 領打約 29%。看到哪三張連在一起，對這個決定的影響很大。','raise')},
      {title:'BTN 多拿了一點 87s 來加注',paragraphs:[
        '40bb，BTN 的 87s 面對開池全部平跟。加深到 100bb，有 31.5% 會加到 8bb。這時平跟和再加注的 EV 只差約千分之一個大盲，實戰不需要想辦法把兩個動作切得很準。',
        '反過來看 HJ，40bb 拿 87s 會全部跟。100bb 留一小部分再加到 21bb，剩下 93% 跟。兩邊各有四組，翻前這樣分配完，發 654 正好一組都不用扣。'
      ],chart:chart('翻出 654，兩家各有幾組最大順 87s',()=>sixHighCount(r=>r.hand==='87s'),
        '到 100bb，HJ 自己少了一點順子，對手還多出一組多。只看最大順，實在很難猜到 HJ 現在會打得這麼勤。',null,' 組')},
      {title:'換一副手牌，拿 JJ 跟一次看看',paragraphs:[
        '40bb，HJ 面對 3bet 的 JJ 有 95% 推，剩下也加到 14bb，一組都沒跟。TT 和 QQ 同樣沒有跟注。這些在 654 上可以壓過 99、88 的牌，早在翻前就打走了。',
        '到 100bb，JJ 有 59% 跟，TT 有 58% 跟，QQ 也有 21% 跟。三手加起來多了 8.28 組。再加上更常跟注的 88、99，即使這次 AA 都拿去加到 21bb，HJ 還是多出一大段超對。',
        '如果換成 765，原本 5.64 組的 77 只留下 2.82 組暗三條。暗三條當然想下注拿價值，問題是少了五組多能讓較弱牌跟注、又能防對手免費看轉牌的超對。'
      ],chart:chart('654 上，把 77 到 AA 所有超對加起來',()=>sixHighCount(beatsSix),
        '各算自己翻前到這裡的組數。40bb BTN 是 HJ 的兩倍多，100bb 已經很接近。兩邊整個範圍大小不同，組數相近也不等於占比相同。',null,' 組')},
      {title:'如果對手隨機翻開兩張，你有多常看到超對？',paragraphs:[
        '40bb 的 654，HJ 每十四次差不多有一次超對，BTN 三、四次就能拿到一次。這時候拿中間的一對想讓較弱牌跟注、拿價值，先得考慮 BTN 也可能已經有更大的口袋對。',
        '100bb，HJ 的超對增加到每六次大約一次。BTN 卻降到五次左右才有一次。兩邊原本差 22%，現在剩四個多。再把暗三條和順子放進來，HJ 有約 9%，BTN 只有 1.4%。'
      ],chart:chart('654 的超對，改除以兩家各自能到翻牌的組數',()=>sixHighCount(beatsSix,portion),
        'BTN 仍然比較常有超對。HJ 用小注讓較弱牌跟注、拿價值的條件變好，還要靠上面那批能把底池造大的暗三條和順子，讓 BTN 拿超對也需要考慮加注的風險。')},
      {title:'超對裡面，哪一手最想讓 AK 放棄？',paragraphs:[
        '對上 BTN 的 AKo，HJ 拿 7♠️7☘️ 約有 78% 權益。換成 9♠️9☘️ 只剩不到 73%。兩張高牌都還沒中，假設能讓對方現在就棄牌，99 可以少讓出更多的機會。',
        '再把 BTN 翻前拿來加注的牌全部放回來，77 不只領先 99，甚至只落後 QQ 不到 0.5%。這四手都用黑桃和梅花，先排除手上有紅心帶來的差別。',
        '100bb 的 765 上，HJ 的 8♠️8☘️ 也有超對和雙頭順，4 或 9 都能成順，兩張 8 還擋掉一半 98s。對 BTN 的 3bet 範圍有約 66% equity，和 654 上的 77 很接近。兩張翻牌的整體領打率卻相差約 17%。這組類比適合用來挑手牌，還不足以決定整個範圍要打多常。'
      ],chart:chart('100bb，654 上對 BTN 整段 3bet 範圍的攤牌權益',()=>overSix.map(([label,h])=>
        [label,equity(deep,'BTN',sixHigh,h)]),
        '發完轉牌和河牌，沒有再下注。兩手攤牌權益接近，現在希望誰跟注、遇到加注可以怎麼辦，還是可能差很多。')},
      {title:'再假設 BTN 把 AA 翻給你看',paragraphs:[
        '77 有 3 和 8 兩邊能追順。88 得靠 7 補中間。到了 99，哪怕轉牌來一張 7，手上也沒有 8，還需要河牌幫忙。這是 77 遇到大超對還保有不少權益的原因。',
        '再看 87s，BTN 原本有 1.26 組。手上兩張 7 正好擋掉一半。換成 QQ，四種花色的 87s 都還在。但碰到 BTN 的 TT 和 JJ，QQ 已經領先，77 還得追。兩手希望對方留下的牌就不一樣。'
      ],chart:chart('同樣四手，只對上 BTN 的 AA',()=>overSix.map(([label,h])=>
        [label,equity(deep,'BTN',sixHigh,h,r=>r.hand==='AA')]),
        '這裡把對手固定成 AA，六種花色搭配都算。實戰遇到加注還要放回順子、暗三條和半詐唬，不能拿這個數字直接決定要不要跟。')},
      {title:'如果習慣過牌等對手打，會等到幾次？',paragraphs:[
        '100bb，654 過到 BTN，還有將近 45% 會打。不過 HJ 自己就先打了約 86 次。每一百次發到 654，能過到 BTN 的只剩約十四次，真正由 BTN 打出第一注的只有六、七次。',
        '拿 99 對上 AKo 來看。如果現在兩家都過，對方有六張 A 或 K 可以在轉牌超過你。轉牌來一張 Q，雖然這局還領先，輪到你也得重新評估，因為他的 AQ 和 KQ 同時多了一對。過牌的代價還包括這些比較難做決定的轉牌。',
        '拿到一手超對，先想如果過牌，對手哪些高牌樂於免費看轉牌。再想如果小注，哪些牌會放棄，哪些更差的牌願意跟注。兩個問題合起來，才能評估讓對方先打的代價。'
      ],chart:chart('654，BTN 面對過牌的下注頻率，和由 BTN 打出第一注的機率',()=>[shallow,deep].flatMap(m=>{
        const row=straightBoard(m,sixHigh);
        return [[m.depth+'bb 過到 BTN',round(row.other)],[m.depth+'bb 從翻牌算',flow(m,row).second]];
      }),'兩桌都用各自原本的過牌範圍。若把所有超對都改成過牌，BTN 看到的牌也會改變，不能直接沿用 45%。','raise')}
    ],
    transfer:'同樣 100bb，765 上有沒有一手超對，跟剛才 654 的 77 很像？',
    resolution:'8♠️8☘️。轉牌來 4 或 9 都能成順，還擋掉一半 98s。對 BTN 翻前加注的牌有約 66% 權益，和剛才的 77 很接近。整段範圍的領打率卻差了 17%。',
    rule:'看到一整段範圍常打小注，除了最大順，再往下找能讓高牌跟注、遇到更強的牌也有機會反超的那一批。'
  }),
  reraiseLesson('nine',wet,'AQs',{
    seat:'HJ',tags:['單 A','彩虹','聽花面','雙頭順','A9o','領打'],
    title:'A65 換成 A95，先找 BTN 那幾組不同花的 A9',
    lead:{board:'Ah6d5h',hero:'HJ'},holding:'AsQs',
    intro:'35bb，HJ 加到 2.2bb，BTN 再加到 6.6bb。兩盲都棄牌，HJ 拿 A♠️Q♠️ 補了 4.4bb。翻牌 A❤️6🔷5❤️，底池 15.7bb，後手 28.4bb。頂對 Q 踢腳，可以開始想哪些比較小的 A 願意跟注。',
    question:'如果把 6🔷 換成 9🔷，會少掉哪一手願意跟注的牌？它現在又會希望你做什麼？',
    feedback:'先猜 A9 的話，再往前一步。BTN 有四組 A9s、十二組 A9o，這兩手哪一手會加到 6.6bb？這個決定直接影響 HJ 的頂對在怕什麼。',
    sections:[
      {title:'先確認有沒有這個差別',paragraphs:[
        'A❤️6🔷5❤️，HJ 大約四次有一次領打。換成 A❤️9🔷5❤️，降到二十次才打一次。如果只是因為 6 跟 5 靠得近，應該在彩虹面也看得到類似的差別。',
        '把兩張翻牌的 5❤️ 一起換成 5☘️。確實還是 A65 比較常先打，差距卻從 19% 縮到六個多。可以分兩步來看。先換點數，看看兩對和暗三條的位置，再換花色，看看哪些沒成牌的組合也有機會把底池造大。'
      ],chart:chart('35bb，HJ 在四張單 A 翻牌的領打率',()=>[wet,dry].flatMap((m,i)=>
        aceFive(m,row=>row.bet).map(([label,x])=>[label+(i?' 彩虹':' 聽花面'),x])),
        '都是同一筆翻前價格。聽花面和彩虹分開比，才看得到同樣換一張 9，影響會有多大。','raise')},
      {title:'A9s 跟進去看翻牌，A9o 卻有一半再加注',paragraphs:[
        'BTN 面對開池，A9s 全部平跟。拿 A9o，約一半加到 6.6bb，其餘三成左右跟注，將近兩成棄牌。兩手都拿著一張 A，能減少 HJ 拿到 AA 和 AK 的機會。有同花潛力的那一手，卻有更好的理由把平跟的機會留下來。',
        '翻出 A❤️6🔷5❤️，先扣掉所有用到 A❤️ 的 A9o，剩九組。換成 A❤️9🔷5❤️，再扣掉兩組用到 9🔷 的牌。為什麼只扣兩組？A❤️9🔷 已經扣過，A🔷9🔷 本來就是同花。'
      ],chart:chart('BTN 翻前加注的 A9o，看到公共牌和看到自己手牌後各剩幾組',()=>['','AsQs'].flatMap(h=>
        aceFive(wet,({board})=>combos(range(wet,'BTN',board,h),r=>r.hand==='A9o'))
          .map(([label,x])=>[label+(h?' 拿 AQ':' 只扣公共牌'),x])),
        '實際拿著 A♠️Q♠️，還要再扣掉用到 A♠️ 的組合。按翻前加注的比例算完，原本會被 AQ 壓著打的那幾組頂對，現在都領先了。',null,' 組')},
      {title:'頂對想拿價值，卻碰到頂兩對',paragraphs:[
        '拿 A♠️Q♠️ 在 A65 對上 A9o，如果轉牌出一張 9，自己大多得追。到了 A95，對手已經有兩對，就算轉牌再來一張 A，自己變三條，他還是會用 A 和 9 做出葫蘆。',
        '一手牌從最想碰到的跟注，變成很不想碰到的加注。只看 A9o，兩次權益差了快 70%。實戰卻不會每次都碰到這一手，還要看它在整段範圍裡有多常出現。'
      ],chart:chart('A♠️Q♠️ 對上 A9o，和對上 BTN 整段 3bet 範圍',()=>[true,false].flatMap(only=>
        aceFive(wet,({board})=>equity(wet,'BTN',board,'AsQs',only?r=>r.hand==='A9o':undefined))
          .map(([label,x])=>[label+(only?' 對 A9o':' 對全部'),x])),
        '每手都把能發的轉河跑完。放回整段範圍，AQ 的權益只從約 76% 降到 73%，值得另外算一次少掉 A9o 會怎樣。')},
      {title:'如果這位對手翻前根本不會拿 A9o 加注呢？',paragraphs:[
        '先假設他把所有 A9o 棄牌，其他牌的加注比例都維持原樣。AQ 在 A65 少掉一批自己壓得很好的頂對，權益小降。在 A95 卻少掉兩組半頂兩對，權益往上回了 2% 以上。',
        '還有 66 和 99。BTN 翻前只有約 5% 的 66 加注，99 卻有三成。換成一張 9，暗三條也跟著增加。反過來看 HJ，66 幾乎全部跟注，99 只跟約四分之一，這一段的變化對兩家正好相反。'
      ],chart:chart('只拿掉 BTN 的 A9o，再看 A♠️Q♠️',()=>
        aceFive(wet,({board})=>equity(wet,'BTN',board,'AsQs',r=>r.hand!=='A9o')),
        '兩張翻牌只差約 0.9%。這是抽掉一手牌的試算，沒有讓兩邊重新求解，不能把多出的權益當成應該多打的頻率。')},
      {title:'先蓋回 AQ，改看兩家的強牌',paragraphs:[
        '走到 A65，HJ 還有約兩組 65s 和兩組 A6s 做成兩對。換成 A95，這四組不見了，A9s 只補回來兩組。那十二組不同花的 A9 呢？HJ 面對 3bet 全部棄牌了，正好跟 BTN 形成對照。',
        '把暗三條也算進去。A65 上，兩對以上占 HJ 的比例比較高。A95 上就換 BTN 領先。這是頂對想先打，除了更差的牌肯不肯跟注，還得多考慮的事。打完遇到加注，自己這邊剩多少強牌能跟注？'
      ],chart:chart('發完翻牌，兩對以上在各自範圍裡的比例',()=>shares(wet,r=>r.category>=2),
        '這裡只扣公共牌。A95 的 HJ 雖然還有約九組兩對以上，BTN 只有約七組，但 BTN 翻前走進來的牌少得多，除完反而比 HJ 高。')},
      {title:'剛才換掉的那張 6，誰最需要？',paragraphs:[
        '換成 HJ 拿 8❤️7❤️。A65 上，4 或 9 都能成順，再來一張紅心還有同花。到 A95 只剩 6 這個點數能補中間。少了一邊順子的機會，對上 BTN 整段範圍，權益從約 57% 掉到 49%。',
        '再換成 9❤️8❤️。A65 上得等 7 來補順子，到了 A95 卻已經有中對，下一張來 8 或 9 就有機會靠兩對或三條超過 KK、QQ。拿著 9❤️，還能把 BTN 那 3.57 組 A9o 減到 2.04 組。'
      ],chart:chart('兩手紅心連張，對 BTN 翻前加注範圍的權益',()=>versus(wet,'BTN',hearts),
        '兩手都有同花聽牌，配到哪張公共牌卻讓它們往不同方向走。A95 上的中對如果碰到 A9，來一張 9 自己做三條，對手直接做出葫蘆。')},
      {title:'那彩虹面還會在意這兩手嗎？',paragraphs:[
        '把 5❤️ 換成 5☘️，現在得連來兩張紅心才有同花。A❤️6🔷5☘️ 上的 8❤️7❤️ 仍然是雙頭順，對整段範圍卻只剩四成權益。A❤️9🔷5☘️ 上的 9❤️8❤️ 也是從六成掉到四成左右。',
        '這兩手拿來下注，都有機會讓比自己大的牌放棄。真正碰到頂對願意跟，原來只要一張紅心就能贏的那些轉牌，現在多半得再等河牌。考慮半詐唬時，這是花色帶來的差別。'
      ],chart:chart('翻成彩虹，仍拿同樣兩手紅心連張',()=>versus(dry,'BTN',hearts),
        '點數的比較方向仍在，兩手被跟以後能繼續改善的機會卻一起減少。這裡用的是翻前範圍，對手願意跟翻牌以後還得重算。')},
      {title:'第一注換人打了多少次？',paragraphs:[
        '回到前兩張聽花面。A65 上 HJ 先打約 24 次，過到 BTN 再由他下注約 46 次。A95 上，前者只剩約 5 次，後者卻升到約 61 次。',
        '合起來看，兩次都沒人下注的差別只有三次多。想從這裡整理一條實戰用的規律，先分清楚這張翻牌適不適合有人下注，和由誰先打更有利。'
      ],chart:chart('各發一百次這張翻牌，誰先打',()=>firstBets(wet),
        'BTN 要等 HJ 過牌才能下注。這裡已經把能等到過牌的機率乘回去，不能再乘一次。','raise')}
    ],
    transfer:'對手把 A9s 留在加注，A9o 全部跟注。A❤️9🔷5❤️ 拿 A♠️Q♠️，會對上幾組 A9？',
    resolution:'假設每組 A9s 都加，扣掉紅心 A、方塊 9 和手上的黑桃 A，只剩 A☘️9☘️ 一組。看到對手也會加 A9 時，把同花跟不同花分開問，差別就在這裡。',
    rule:'想知道一張 9 讓哪一邊多出兩對，先查這副牌的同花和不同花各走哪條路，再扣掉公共牌跟自己手上的牌。'
  })
];
