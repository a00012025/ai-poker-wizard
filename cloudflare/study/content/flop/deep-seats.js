import {chart} from '../../lesson-chart.js';
import {showdownRates} from '../../runout.js';
import {count,equity,group,larger,portion,range,round,topPair} from './short-report-study.js';
import {boards} from './small-depth-study.js';
import {showdown} from './deep-family.js';
import {lesson,openers,spot} from './deep-seats-study.js';

const tens=openers.map(s=>spot(80,s,'jack'));
const board='Th7d3c',hero='Ts9d';
const over=({hand})=>['JJ','QQ','KK','AA'].includes(hand);
const betterTen=r=>topPair(r,board)&&/[AKQJ]/.test(r.hand);

const broad=spot(100,'CO','broad','ip','matched');
const jackQueen='QhJh',kingTen='KhTh2d';
const twoHearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const aceDraw=r=>twoHearts(r)&&r.hand[0]==='A';
const twoPairUp=r=>r.category>=2;

export const deepSeatTens=lesson('tens',tens[0],'T9o',{
    title:'UTG 少開近七成 ATo，大盲的 T9 怎麼一樣常撞到 AT？',
    compare:[...tens.slice(1),spot(80,'LJ','jack'),...[20,30,50].map(d=>spot(d,'UTG','jack'))],
    tags:['單 J / T','頂對','超對','下注尺寸'],
    lead:{board:'Th7d3c',hero:'BB'},holding:'Ts9d',
    intro:'80bb，UTG 開到 2.3bb，大盲拿 T♠️9🔷 跟注。翻牌 T❤️7🔷3☘️。看到 UTG 下注，最容易想到的幾手牌，大概就是 AT、KT、QT 和 JT。',
    question:'要是換成 CO 開到一樣的大小，這幾手牌的組數都變多了。T9 比較想跟誰打？',
    feedback:'先讓兩家都不下注，直接把牌發完。T9 對 CO 反而多拿了 3.5% 的底池。要找出差距從哪來，先從最容易數的 AT 開始。',
    sections:[
      {title:'先把最怕的四手 Tx 放回翻前',paragraphs:[
        '一手 ATo 有十二種組合。CO 十二組都會開，UTG 大約只開三成。換成 KTo、QTo、JTo，UTG 最多開到 5%，CO 仍然每一組都開。',
        '發出 T❤️，再亮出大盲的 T♠️，對手只能拿 T🔷 或 T☘️。每一張 T 搭配四張 A，總共八組。CO 八組全有，UTG 能留下兩組同花，加上六組不同花各乘 31%，合計 3.86 組。',
        '組數少了一半多，怎麼遇到的機會幾乎一樣？把所有開池的牌都扣掉這五張已知牌。UTG 還有約 187 組，CO 有 391 組。兩邊分別拿 3.86 和 8 去除，剛好都在 2% 左右。'
      ],chart:chart('對方開池進來，先看 ATo 占多少，再把 ATs 放回來',()=>[false,true].flatMap(both=>
        tens.slice(0,2).map(m=>[m.opener+(both?' 全部 AT':' ATo'),portion(range(m,m.opener,board,hero),
          r=>r.hand==='ATo'||both&&r.hand==='ATs')])),'兩家都帶著兩組 ATs。放進 UTG 比較窄的範圍，光這兩組就多占 1%。')},
      {title:'有一整排牌，兩個位置都剩二十四組',paragraphs:[
        '照剛才的算法，把 KT、QT、JT 放回來。踢腳比大盲好的頂對，CO 有三十二組，UTG 只剩十組多一點。這次對 CO 確實比較容易撞上，差約 2.6%。',
        '接下來看 JJ、QQ、KK、AA。四手牌兩邊都全開，一手六組。這二十四組放進 CO 的範圍，大約每十六次遇到一次。換成 UTG，差不多每八次就遇到一次。',
        '拿著 T9 確實讓對手少了很多更好的頂對，卻沒讓超對少掉任何一組。光是超對這一項，就把剛才好踢腳的差距蓋過去了。'
      ],chart:chart('大盲拿 T♠️9🔷，兩種領先它的一對各占多少',()=>[betterTen,over].flatMap((keep,i)=>
        tens.slice(0,2).map(m=>[m.opener+(i?' 超對':' 強 Tx'),portion(range(m,m.opener,board,hero),keep)])),
        '強 Tx 只算 AT、KT、QT、JT。每一列都從對方翻前開池的牌扣掉五張已知牌，尚未用翻牌的下注篩選。')},
      {title:'差距真的來自超對嗎？',paragraphs:[
        '還有暗三條、兩對和各種聽牌沒有比。可以做個簡單的測試，先把對手能有的每一組牌都發完轉牌、河牌，記下 T9 平均能拿走多少底池。',
        '接著兩家都先拿掉那二十四組超對，其餘牌各自的相對比例不變，再發一次。要是 T9 主要怕的是 UTG 那一整排超對，這樣處理完，兩個位置應該會靠得很近。',
        '原本差 3.58%，現在只差 0.14%。這個算法可以檢查剛才的猜想。真有人拿 JJ 以上全都換一個尺寸開池，連大盲翻前怎麼跟都可能改變，不能直接照搬第二次的結果。',
        '80bb，開池者從 UTG 換成 LJ，超對降到約 9.6%，ATo 卻已經全部開池。四種踢腳比 9 好的 Tx 合計從約 5.5% 增加到 10%。大盲的 T9 對 LJ 有 65.2% equity，反而略低於對 UTG 的 65.9%。開池更寬，手上這一對未必更好打。'
      ],chart:chart('大盲的 T9 對上兩種開池範圍，發到底有多少權益',()=>[false,true].flatMap(remove=>
        tens.slice(0,2).map(m=>[m.opener+(remove?' 去 JJ+':' 全部'),equity(m,m.opener,board,hero,remove?r=>!over(r):undefined)])),
        '每一組對手底牌都有 990 種轉河牌。平分各拿一半，最後按翻前組數與開池頻率加權。')},
      {title:'坐回 UTG，哪些落後的牌願意一起下注？',paragraphs:[
        '拿 A♠️K🔷 看這張翻牌，兩張都比 T 大。假如下了注，大盲拿 T9 跟，AK 還有將近四分之一的權益。要是能打掉一手口袋 5，連那六張 A 或 K 都不用等。',
        '把 AK、AQ、AJ、KQ、KJ、QJ 一起算。大盲拿 T9 時，這六手牌占了 UTG 開池範圍四成多，CO 約四分之一，BTN 只占六分之一。',
        '這就能看出 UTG 範圍的兩頭。強的一邊有密度很高的超對，另一邊有一大批現在輸給小對、被頂對跟了還有機會反超的高張。至於哪一組高張要下注，還要看花色和對手的回應。'
      ],chart:chart('T73 彩虹面，開池方有多少牌是兩張不同點數的高張',()=>tens.map(m=>
        [m.opener,portion(range(m,m.opener,board,hero),r=>r.category===0&&/^[AKQJ][AKQJ]/.test(r.hand))]),
        '只算兩張都比 T 大的牌。拿到同樣多的 AK，放進比較寬的開池範圍，遇到的機會就低很多。')},
      {title:'UTG 和 CO 都打八成多，下注尺寸差多少？',paragraphs:[
        '回到報表。把 J 或 T high、第二張在 9 以下的翻牌放在一起，先排除公共牌成對、同花面和已經能成順的情況。這一組共有 2,820 種翻牌。',
        '大盲過牌後，UTG 下注 86.51%，CO 下注 85.23%。如果到這裡就停，很容易以為兩家可以用同一套方式打。',
        '拆開尺寸，UTG 打超過 40% 底池的頻率高了 17%。到了 BTN，這一段又降到 33.29%。但如果因此認為越前位打大注越頻繁，就會漏掉中間的 LJ。'
      ],chart:chart('大盲過牌後，先看全部下注，再單看超過 40% 底池',()=>[
        ...tens.slice(0,2).map(m=>[m.opener+' 全部',group(m,m.depth).bet]),
        ...['UTG','CO','LJ'].map(s=>[s+' 超過四成',larger(group(spot(80,s,'jack'),80))])
      ],'分母都包含過牌。這裡是整組 J、T high 翻牌的平均，單獨這張 T73 的 T9 要另外評估。','raise')},
      {title:'把 UTG 的籌碼從 80bb 收到 20bb',paragraphs:[
        '還是同一組翻牌。20bb 的 UTG 下注將近 96%，看起來比深碼更積極。打超過 40% 底池卻只剩三分之一。光看總下注頻率，連調整的方向都可能看反。',
        '20bb 開到 2bb，大盲一跟，底池有 5.5bb，後手剩 18bb。假設這一街打 33% 底池被跟，轉牌還剩不到兩倍底池。80bb 開到 2.3bb，翻牌同樣打一個小注被跟，轉牌卻還有七倍多底池。',
        '短碼即使先下小注，超對仍有機會在後兩街把籌碼打完。深碼若想分幾街向頂對拿價值，第一筆下注的大小就很關鍵。'
      ],chart:chart('單 J、T high 面，UTG 打超過 40% 底池的頻率',()=>[20,30,50,80].map(d=>[d+'bb',larger(group(tens[0],d))]),
        '20bb 開到 2bb，30bb 開到 2.1bb，50 和 80bb 都開到 2.3bb。最大的變化在前兩組，後面兩組只差約 1%。','raise')},
      {title:'如果這一注打到 75% 底池，AK 要有幾手？',paragraphs:[
        '先做一道簡化的跟注題。假設 UTG 只會拿 J🔷J☘️ 和 A♠️K🔷 打這個大小，跟完就發到底。跟 75% 底池，打平需要三成權益。T9 對前一手只有 19.6%，對後一手卻有 76.26%。',
        '把兩手牌混在一起。假如每六次下注只有一次是 AK，T9 還不到三成。每四次有一次是 AK，就超過三成。這裡即使抓到 AK，對方還能反超，抓到 JJ 也還有機會贏。',
        '實戰如果對手只肯拿有後門花的 AK 下注呢？十六組只剩雙紅心、雙方塊、雙梅花三組。剛才的 A♠️K🔷 被拿掉了，T9 對留下的三組都只剩約 72%。連抓對一次能分回的底池都變少了。'
      ],chart:chart('假設只打這兩手，T9 在四種組合下的權益',()=>{
        const [jj,ak]=showdownRates(board,hero,['JdJc','AsKd']);
        return [['全是 JJ',jj],['AK 占 1/6',(jj*5+ak)/6],['AK 占 1/4',(jj*3+ak)/4],['全是 AK',ak]]
          .map(([label,value])=>[label,round(value*100)]);
      },'約每一百次下注有十九次是 AK，就能跨過三成。這是指定手牌的價格練習，沒有假設 solver 真用這兩手牌組成下注範圍。')}
    ],
    transfer:'回到 80bb。LJ 開得比 UTG 寬，大盲拿同一手 T9 就比較輕鬆嗎？',
    resolution:'LJ 的超對降到 9.6%，但 ATo 已經全開。把四種強 Tx 都算進來，光這一段就從 UTG 的 5.54% 升到 10%。T9 對 LJ 整個範圍的權益是 65.15%，還略低於對 UTG 的 65.85%。',
    rule:'拿到踢腳普通的頂對，先看它擋住了哪些更好的頂對，再找一張都沒擋到的超對。碰上大注才回頭數，對手願意拿多少現在還輸給你的牌開這個價。'
});

export const deepSeatHearts=lesson('hearts',broad,'QJs',{
    title:'CO 都有六成權益，為什麼 AK2 打四成，KT2 卻打八成？',
    compare:[spot(100,'UTG','broad'),spot(100,'BTN','broad'),...[40,50,80].map(d=>spot(d,'CO','broad'))],
    tags:['多高張','同花聽牌','雙頭順','頂兩對','下注尺寸'],
    lead:{board:'AhKh2d',hero:'BB'},holding:'QhJh',
    intro:'100bb，CO 開到 2.3bb，大盲拿 Q❤️J❤️ 跟注。翻牌 A❤️K❤️2🔷。現在補一張 T 就有最大順，補一張紅心也有最大的同花。要是剛好來 T❤️，連皇家同花順都有了。',
    question:'把 A❤️ 換成 T❤️，牌面變成 K❤️T❤️2🔷。這次多聽了一頭順，大盲更想把底池造大嗎？',
    feedback:'要看 CO 願意拿什麼牌一起打大。碰到兩對以上，確實多了不少機會。碰到另一手同花聽牌的牌，結果卻可能差到連一半的底池都分不到。',
    sections:[
      {title:'先不指定兩手牌，從 CO 的下注看起',paragraphs:[
        '大盲過牌。CO 在 AK2 上有 60.07% 的權益，在 KT2 上有 60.32%。兩邊平均能拿走的底池幾乎一樣。下注呢？前者打 43.97%，後者打 85.33%。',
        '先挑 40% 底池以內的下注。每一百次輪到 CO，AK2 只有三次會看到小注，KT2 卻有六十次左右。換成更大的尺寸，這次反而是 AK2 多了十五次。',
        '如果只記得哪一張打得勤，實戰坐在大盲，可能會漏掉一件重要的事。在 AK2 上，大盲雖然常常能免費看轉牌，但一旦對手下注，多半就要跟比較大的尺寸。'
      ],chart:chart('100bb，大盲過牌後 CO 每種尺寸用了多少',()=>[false,true].flatMap(big=>
        boards(broad).map(x=>[x.label+(big?' 超過四成':' 小注'),big?larger(x):x.small])),
        '每一列都包含過牌在分母裡。AK2 每一百次下注裡約有九十三次超過 40% 底池，KT2 約三十次。','raise')},
      {title:'要是連打三街，大盲能拿什麼跟？',paragraphs:[
        '翻牌底池 6.1bb，後手還有 97.7bb。假設打滿池被跟，轉牌底池 18.3bb，後面還有五倍底池。現在拿到頂兩對，跟拿到最小的兩對，能放心打大的街數可能差很多。',
        'AK2 上，CO 有三組 AA、三組 KK 和九組 AK。大盲呢？這三手翻前全部都 3bet 了。大盲當然還有三組 22 能贏 AK，可是拿 A2 的時候，光是剛才那十五組就都打不過。',
        '換成 KT2，CO 同樣有十五組。大盲這次拿 KTo 會跟 81%，KTs 跟 86.5%，連 TT 都有三成留下來。面對一筆大注，他多了一批能贏過 K2、甚至跟 KT 平分的牌。'
      ],chart:chart('先不指定底牌，找最大的兩種暗三條和頂兩對',()=>['CO','BB'].flatMap(s=>
        boards(broad).map((x,i)=>[s+' '+x.label,count(range(broad,s,x.board),
          r=>(i?['KK','TT','KTs','KTo']:['AA','KK','AKs','AKo']).includes(r.hand))])),
        '兩張紅心都在桌上，頂兩對各剩三組同花、六組不同花。大盲的 KT 共 7.455 組，再加上 0.9 組 TT。',null,' 組')},
      {title:'回到大盲的 Q❤️J❤️，哪一種對手最想碰到？',paragraphs:[
        '先讓 CO 拿兩對或暗三條。他的 AK 在第一張牌面是頂兩對，KT 在第二張也是。QJ 從只等 T 成順，變成等 A 或 9 都行。把 CO 所有兩對以上的牌發到底，大盲的權益多了 8% 以上。',
        '現在把 CO 的牌換成兩張紅心。AK2 上大盲可以分到將近 85% 的底池。換到 KT2，一樣多聽一頭順，權益卻少了 18% 以上。',
        '先別管 CO 會用哪一手下注。只看翻前開進來的牌，當 A❤️ 從桌上消失，有哪幾手同花聽牌是剛才絕對不會遇到的？'
      ],chart:chart('大盲 Q❤️J❤️ 對上兩批開池手牌，發到底有多少權益',()=>[twoPairUp,twoHearts].flatMap((keep,i)=>
        boards(broad).map(x=>[x.label+(i?' 雙紅心':' 兩對以上'),equity(broad,'CO',x.board,jackQueen,keep)])),
        '扣掉五張已知牌，再按每組牌的開池頻率加權。這兩張翻牌上，兩張紅心的底牌最多只有一對，兩批牌沒有重複。')},
      {title:'把八手特別麻煩的牌挑出來',paragraphs:[
        'KT2 上，紅心 K、T 在桌上，Q、J 在大盲手上。CO 想拿 A❤️ 再配一張紅心，從 9❤️ 到 2❤️ 剛好還有八張，每一手翻前都開。',
        '假如 CO 拿的是其餘兩張紅心，現在大盲的 Q high 已經領先。再來一張紅心，通常還能繼續向對手拿價值。把這批牌單獨拿出來，大盲對它們的權益有 87%，比在 AK2 對所有雙紅心還高。',
        '再把八手帶 A❤️ 的牌加回去。這八組占 CO 雙紅心的 44.61%，大盲碰上它們只能分走四成左右。剛才消失的那 18%，光靠這八組就能解釋。'
      ],chart:chart('固定 K❤️T❤️2🔷，CO 兩張紅心裡有沒有 A❤️',()=>[
        ['帶 A❤️',aceDraw],['沒有 A❤️',r=>twoHearts(r)&&!aceDraw(r)],['全部雙紅心',twoHearts]
      ].map(([label,keep])=>[label,equity(broad,'CO',kingTen,jackQueen,keep)]),
        '另外 9.935 組來自 98s、87s、54s 這些牌。85s 和 64s 翻前只有部分會開，所以加起來有小數。')},
      {title:'同樣被大同花壓住，為什麼還要看第二張紅心？',paragraphs:[
        'CO 拿 A❤️8❤️，下一張來 9❤️ 會怎樣？對手做成 A high 同花，大盲卻剛好湊出 9、T、J、Q、K 五張連在一起的紅心。這張 9❤️ 讓大盲繼續領先，還能向對手的 A high 同花拿價值。',
        '如果對手把 8❤️ 換成 9❤️，現在兩頭能做成同花順的牌都已經在他手裡。大盲還有三張非紅心的 A、三張非紅心的 9 能在轉牌成順。就算先補到，河牌再發一張紅心，還是會輸。',
        '再讓對手拿 9❤️8❤️。這次 9❤️ 依然被擋住，大盲卻已經用 Q high 領先，又是兩家裡同花聽牌比較大的那一家。同樣少一張做成同花順的牌，面對加注的顧慮完全不一樣。'
      ],chart:chart('KT2 上固定 Q❤️J❤️，只換 CO 的兩張底牌',()=>[
        ['A♠️9♠️','As9s'],['A❤️8❤️','Ah8h'],['A❤️9❤️','Ah9h'],['9❤️8❤️','9h8h']
      ].map(([label,h])=>[label,showdown(kingTen,jackQueen,h)]),
        '第一列和第三列都是 A9。把兩張牌從黑桃換成紅心，大盲少了將近 30% 底池。每一列都發完 990 種轉河牌。')},
      {title:'如果是 UTG 開池，還能期待他拿小紅心來打嗎？',paragraphs:[
        '保留同一手 Q❤️J❤️ 和同一張 KT2。UTG 翻前拿 A2s 不開，A3s 開約四成。剛才 CO 的八組 A high 同花聽牌，在 UTG 只剩 6.405 組。',
        '乍看之下，比較不怕被大紅心壓住了。可是其餘兩張紅心的牌，UTG 只剩下 1.3 組。兩家都在同花聽牌的時候，遇到 A❤️ 的機會反而從四成多升到八成多。',
        'BTN 跟 CO 一樣有八組 A high 同花聽牌。放進 BTN 的範圍，另外還有十六組多的雙紅心。這時遇到 A❤️ 的機會差不多只剩三分之一。',
        '回到 100bb 的 A❤️K❤️2🔷。大盲對 UTG 願意平跟約 54% 的 AKo，扣掉兩張紅心後，六種不同花 AK 還有約 3.24 組可以中頂兩對。面對 CO 或 BTN，同一批牌翻前就全都加注了。'
      ],chart:chart('對方開池而且剛好拿兩張紅心，Q❤️J❤️ 的攤牌權益',()=>openers.map(s=>
        [s,equity({...broad,opener:s},s,kingTen,jackQueen,twoHearts)]),
        '這裡固定對手已經拿到兩張紅心。假如他只用 A high 同花聽牌打大，就不能拿整批同花聽牌的平均來估。')},
      {title:'對手會拿哪些聽牌跟你打大？',paragraphs:[
        '回到 CO，做一個實戰常遇到的判斷。假設大盲過牌加注，CO 只拿兩對以上和所有雙紅心繼續，其餘都棄牌。雙方把後兩條街發完，Q❤️J❤️ 在兩張翻牌都能分到約 56%。',
        '如果這個人很少拿小同花聽牌打大，只留下帶 A❤️ 的雙紅心呢？在 AK2 上，這批聽牌一組也沒有，剩下兩對和暗三條。KT2 還能留下八組。原本差不到 0.5%，現在差了 6% 以上。',
        '所以看到對方在 KT2 願意拿 A❤️9❤️ 打很大，還可以再追一個問題。他換成 9❤️8❤️ 願不願意打到一樣大？一手是大盲只能分走約 37%，另一手卻接近九成。'
      ],chart:chart('假設兩對以上都繼續，改變對手願意留下的同花聽牌',()=>[twoHearts,aceDraw].flatMap((keep,i)=>
        boards(broad).map(x=>[x.label+(i?' 只留 A❤️':' 留全部'),equity(broad,'CO',x.board,jackQueen,r=>twoPairUp(r)||keep(r))])),
        '假設對手跟注後就發到底，按翻前開池頻率加權。還沒計入先前的下注、對手棄牌和後兩街的決策，不能直接拿來判斷過牌加注的 EV。')},
      {title:'縮回 40bb，最該先改掉哪個印象？',paragraphs:[
        '剛才的 AK2 和 KT2 都在多高張這一組。把同組 4,200 種翻牌一起看，100bb 的 CO 下注約 78%，40bb 卻有 87%。如果因此覺得短碼更常遇到大注，就猜反了。',
        '兩個深度都開到 2.3bb。縮到 40bb，翻牌身後只剩 37.7bb。還是先打滿池被跟，轉牌就只剩不到兩倍底池。原本可能分幾街拿到的價值，現在可以先下小一點，後面仍有機會把籌碼打完。',
        '40、50bb 這兩組接近，80、100bb 也接近。實戰先看這一注是在什麼深度打出來的，再看對手能拿哪幾手成牌打到最後，最後才輪到數那些願意跟著一起打的聽牌。'
      ],chart:chart('多高張翻牌，大盲過牌後 CO 打超過 40% 底池的頻率',()=>[40,50,80,100].map(d=>
        [d+'bb',larger(group(broad,d))]),'整組平均只用來看深度。碰到指定的 AK2 和 KT2，仍要拆開看，兩張牌在 100bb 就差了 15%。','raise')}
    ],
    transfer:'回到 AK2。100bb 改成 UTG 開池，大盲還是一組頂兩對都沒有嗎？',
    resolution:'面對 UTG，大盲的 AKo 有 54% 只跟。A❤️ 和 K❤️ 在桌上，剩六組不同花 AK，乘完還有 3.24 組。面對 CO、BTN，這六組翻前就全加回去了。',
    rule:'同花加雙頭順看起來有很多 outs。真要打大，先把對手願意繼續的成牌列出來，接著把同花聽牌分成壓住你的和被你壓住的。少算其中一邊，連換哪張翻牌比較好都可能看反。'
});
