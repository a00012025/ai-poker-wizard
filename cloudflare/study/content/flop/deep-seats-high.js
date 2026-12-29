import {showdownRates} from '../../runout.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {caller,count,equity,larger,portion,range,round,topPair} from './short-report-study.js';
import {showdown} from './deep-family.js';
import {boards} from './small-depth-study.js';
import {lesson,openers,spot} from './deep-seats-study.js';

const late=spot(40,'CO','broad','ip','matched');
const early=spot(35,'CO','broad','ip','matched');
const eights=['KhQh8d','AhQh8d'],jack='JsTc',aceKing='AsKd';

const singleAce=spot(60,'UTG','aceDry','ip','matched');
const forties=openers.map(s=>spot(40,s,'aceDry'));
const aceBoard='Ah8d7c',sets=['AsAc','8s8h'];
const hearts=spot(60,'UTG','mono','ip','matched');
const flush=r=>r.category===5;

// Per 100 preflop-weighted deals, isolate ONLY the two matched chips.
// Ignoring the original pot and every later decision keeps this separate
// from a bet EV. The call threshold compares two hands in that toy model.
function extraChip(m,board,hero){
  const rows=range(m,'BB',board,hero);
  const total=rows.reduce((sum,r)=>sum+r.weight,0);
  const calls=rows.filter(r=>r.category>=2||topPair(r,board));
  const eq=showdownRates(board,hero,calls.map(r=>r.combo));
  let strong=0,pair=0;
  for(const [i,r] of calls.entries()){
    const net=100*r.weight*(2*eq[i]-1)/total;
    if(r.category>=2)strong+=net;
    else pair+=net;
  }
  return {strong,pair};
}

function equalReturn(m,board){
  const [a,e]=sets.map(h=>extraChip(m,board,h));
  return round(100*(a.strong-e.strong)/(e.pair-a.pair));
}

export const deepSeatHighs=[
  lesson('double-gutshot',late,'JTo',{
    title:'KQ8 換成 AQ8，JT 的雙頭順少了一頭嗎？',
    compare:[spot(40,'UTG','broad'),spot(40,'BTN','broad'),early],
    tags:['多高張','雙頭順','雙卡順','兩對'],
    lead:{board:'KhQh8d',hero:'BB'},holding:'JsTc',
    intro:'40bb，CO 開到 2.3bb，大盲拿 J♠️T☘️ 跟注。翻牌 K❤️Q❤️8🔷，等 9 或 A 都可以成順。現在把最大的那張 K❤️ 換成 A❤️，翻牌變成 A❤️Q❤️8🔷。',
    question:'高張多了一張 A，還能等兩個點數嗎？',
    feedback:'排一次從 T 到 A 的順子，再排一次從 8 到 Q 的順子。第一條缺 K，第二條缺 9。這手牌從雙頭順變成雙卡順。最容易漏看的，正是桌上那張最小的 8。',
    sections:[
      {title:'先讓 CO 亮出 A♠️K🔷',paragraphs:[
        '對手有 A 也有 K。KQ8 原本能等四張 9、四張 A，現在 A 少一張。AQ8 原本能等四張 9、四張 K，現在 K 也少一張。兩手牌都還有七張轉牌能成順。',
        '把兩張翻牌各發完 990 種轉河牌，JT 剛好都能拿下 284 個底池。如果想知道那張 8 有多重要，可以把兩張翻牌的 8🔷 都換成 7🔷，再發一次。',
        'KQ7 還能順著 T、J、Q、K 往兩頭接。AQ7 就不同了，轉牌補 9 還差一張 8。只剩三張 K 能馬上成順，發完兩條街，JT 剛好少贏一半。'
      ],chart:chart('固定 J♠️T☘️ 對 A♠️K🔷，只動最大的牌和最小的牌',()=>[...eights,'KhQh7d','AhQh7d'].map(b=>
        [b.replace(/[shdc]/g,''),showdown(b,jack,aceKing)]),
        '在 AQ7 上，先後補到 8 和 9 一樣能成順。這種兩張都要中的機會，已經算進最後的 14.34%。')},
      {title:'明明還有七張，怎麼算出 284 次？',paragraphs:[
        '兩家底牌都攤開，剩 45 張牌。990 種轉河牌裡，避開那七張，還有 38 張能選兩張，共 703 種。也就是至少補到一次順子的有 287 種。',
        '以 KQ8 為例，轉河再來兩張 A，對手是三張 A 配一對 K，有三種。來一張 A 加一張 K，對手也有葫蘆，共六種。這九次雖然補成順子，底池還是輸了。',
        '另外各有三種跑出兩張 J 或兩張 T。JT 做成三條贏 AK，補回六次。287 減 9 再加 6，剛好 284。要是換成 J❤️T❤️，還能補同花，原本落後頂對的一手牌已經有超過一半的權益。'
      ],chart:chart('同樣拿 JT 對 AK，兩張紅心能多拿多少底池',()=>[jack,'JhTh'].flatMap((h,i)=>
        eights.map(b=>[b.replace(/[shdc]/g,'')+(i?' 雙紅心':' 沒紅心'),showdown(b,h,aceKing)])),
        '兩張牌面各有兩張紅心。發到同時補中順子和同花，也只算同一個底池。')},
      {title:'大盲的 JT 沒差多少，哪一手變最多？',paragraphs:[
        '先不看對手的 AK，只比較兩張翻牌。KQ8 有頂底兩對 K8，AQ8 有頂底兩對 A8。兩張翻牌都是最大那張紅心和 8🔷 各擋一張，兩次都剩九組，其中七組不同花。',
        'CO 有 A8o 就開，K8o 只開 14.5%。大盲拿到這兩手牌，方向剛好相反。K8o 有四分之三會跟，A8o 只跟 24.5%，其餘都 3bet 到 9.2bb。',
        '把七組乘上各自的比例。同一張牌從 K 換成 A，CO 的不同花頂底兩對從一組左右加到七組，大盲卻從五組多掉到不到兩組。兩邊的同花版本都還有兩組，剛才的組數差距仍然存在。'
      ],chart:chart('40bb，兩家各有幾組不同花的頂底兩對',()=>['CO','BB'].flatMap(s=>
        eights.map((b,i)=>[s+(i?' A8o':' K8o'),count(range(late,s,b),r=>r.hand===(i?'A8o':'K8o'))])),
        '兩家分開按翻前頻率計算，還沒指定底牌。大盲這兩手的跟注和 3bet 都只差 0.001bb，細微差距可能來自求解精度。',null,' 組')},
      {title:'固定一手 JT，換開池位置和換一張公共牌哪個影響大？',paragraphs:[
        '現在回到大盲手上那組沒有紅心的 JT。CO 如果真的有兩對，JT 補成順子還是能反超。多出幾組兩對，比起原本能成順的 9 完全不在牌面，增加幾組兩對對這手牌的影響很不一樣。',
        '對 CO 整個開池範圍，兩張翻牌的權益只差 1% 以上。改由 UTG 開，牌面不動，兩次都掉了 5% 以上。拿 AQ8 來看，扣掉公共牌和 JT，UTG 開池範圍有 81% 已經中對或更好，CO 約 65%。',
        '再找完全沒中對、連 J high 都不到的牌。AQ8 上這一段只占 UTG 的 1.68%，到了 CO 有 10.67%。拿同一手 JT 去跟 CO 打，原來還有一成多的牌是現在就領先的。'
      ],chart:chart('大盲 J♠️T☘️ 對完整開池範圍的攤牌權益',()=>['UTG','CO'].flatMap(s=>
        eights.map(b=>[s+' '+b.replace(/[shdc]/g,''),equity({...late,opener:s},s,b,jack)])),
        '先扣掉公共牌與大盲的兩張牌，再按每組開池頻率加權。對 BTN 的兩列分別是 44.22% 和 43.23%。')},
      {title:'一起看兩邊的頂對，能解釋多少下注差距？',paragraphs:[
        '回到 CO 對大盲。不指定兩家底牌時，兩對以上的牌在 CO 從 5.5% 漲到 7.09%，在大盲反而從 3.14% 掉到 1.7%。再往下看一對，CO 光是頂對就從約 16% 增加到 22%。',
        '這次換大盲拿 Q♠️9☘️。兩張牌面都是中對，對上 CO 的開池範圍卻從 59.94% 剩下 54.2%。剛才 JT 只差 1% 以上，現在這手差了 5% 以上。',
        '看報表，CO 在 KQ8 打 57.29%，到 AQ8 升到 80.5%。這個變化裡，小注多了將近十次，超過 40% 底池的下注多了十三次左右。當頂對和兩對都往自己這一邊集中，兩個尺寸都有空間增加。'
      ],chart:chart('40bb，大盲過牌後 CO 的全部下注和超過 40% 底池的下注',()=>[false,true].flatMap(big=>
        boards(late).map(x=>[x.label+(big?' 超過四成':' 全部'),big?larger(x):x.bet])),
        '只看這兩張聽花面的翻牌。兩對和頂對占比是按翻前範圍估算，報表則是大盲過牌後 CO 的行動。','raise')},
      {title:'少五個大盲，哪一張翻牌先變？',paragraphs:[
        '縮到 35bb。CO 改開 2.2bb，大盲拿 A8o 的跟注率從 24.5% 回到 41%。牌面換成 AQ8，大盲的不同花頂底兩對從 1.715 組回到 2.87 組。',
        '如果只看對方多了兩對，也許會猜 CO 該小心一點。這張牌卻從八成下注升到將近九成。反而 KQ8 兩次都打了五成七左右。兩個深度，KQ8 剛好都落在這組 4,200 種多高張翻牌的最低點。',
        '這時該保留哪個觀察？只要底下那張還是 8，就不能把 JT 當成只聽一個點數。兩對的方向也可以從翻前一路推過來。至於多一組兩對會讓下注頻率下降多少，還要把對手的其他牌、剩下的籌碼和下注尺寸都一起考慮。'
      ],chart:chart('保留三張公共牌，大盲過牌後 CO 打多少',()=>[0,1].flatMap(i=>
        [early,late].map(m=>[m.depth+'bb '+boards(m)[i].label,boards(m)[i].bet])),
        '把同一張翻牌放在一起比。35bb 和 40bb 的整組平均只差約 1%，AQ8 單獨就差了 9% 以上。','raise')}
    ],
    transfer:'AQ8 上，對方拿 K❤️9❤️。大盲還可以把四張 9 和四張 K 都當成 outs 嗎？',
    resolution:'少了桌下那張 9❤️ 和 K❤️，還有三張 9、三張 K 能在轉牌成順。不過對方還能再靠一張紅心反超。補到順子的機率和最後贏下底池的機率要分開算。',
    rule:'看到兩張高牌先排一次最大順，再往下看第三張能不能接出另一條。數完聽牌，回頭看開池方和大盲各自能用哪些不同花的牌湊出兩對，才知道最上面那張牌到底幫到了誰。'
  }),

  lesson('sets',singleAce,'A6s',{
    title:'A87 拿 88，比拿 AA 多留多少頂對給大盲？',
    compare:forties,
    tags:['單 A 彩虹','暗三條','阻擋效應','價值下注'],
    lead:{board:'Ah8d7c',hero:'BB'},holding:'Ad6d',
    intro:'60bb，UTG 開到 2.3bb，大盲拿 A🔷6🔷 跟。翻出 A❤️8🔷7☘️。假如 UTG 只打個小注，這手牌有一對 A，還能靠兩張方塊做成 A high 同花。',
    question:'現在把大盲的兩張牌洗回去。坐到 UTG 那邊，拿哪一手暗三條，最容易遇到像 A6 這樣的頂對？',
    feedback:'拿 88 時，大盲能有的頂對剛好是拿 AA 時的三倍。這個三倍不需要知道大盲跟了多少 A6s 就能算出來。要算多出這些牌值多少錢，才需要把範圍一手一手放回去。',
    sections:[
      {title:'先不下注，兩手牌各能拿走多少底池？',paragraphs:[
        '先發給 UTG 一手 A♠️A☘️。假設大盲已經跟進來，現在兩家都一路過牌，按大盲翻前跟注頻率把每一組牌發到底，這手最大的暗三條可以分走約 93% 的底池。',
        '把 AA 換成 8♠️8❤️，結果只差了 0.58%。大盲翻前遇到 UTG，拿 AA 已經全都 3bet，現在這手 88 跟剛才的 AA 一樣，翻牌還找不到能贏它的牌。',
        '把 7☘️ 換成 2☘️，翻牌變成 A❤️8🔷2☘️。兩手牌的權益都稍微提高，彼此差距還是很小。如果現在下注，哪一手比較容易讓大盲用較差的牌跟注？'
      ],chart:chart('60bb，兩手暗三條對大盲整個跟注範圍的權益',()=>boards(singleAce).flatMap(x=>
        sets.map(h=>[x.label+' '+h[0]+h[2],equity(singleAce,'BB',x.board,h)])),
        '固定 UTG 開池，大盲還沒做任何翻牌動作。每一組合法手牌各發完 990 種轉河牌。')},
      {title:'把每一張 A 能搭配的牌寫在旁邊',paragraphs:[
        '公共牌拿走 A❤️。UTG 拿 A♠️A☘️，大盲只剩 A🔷 能配頂對。把它跟四張 6 配一次，有一組同花、三組不同花，再各自乘上翻前的跟注率。',
        '換成 UTG 拿 88，大盲除了 A🔷，又多了 A♠️ 和 A☘️。每張 A 都能配到一組同花 6 和三組不同花 6。就算 A6s 和 A6o 跟注比例差很多，剛才那份組數照樣可以乘三。',
        'A 配其他踢腳也一樣。有人可能會想到，手裡兩張 8 不也擋到 A8 嗎？確實擋到了，但 A8 已經是兩對，這次只算恰好一對 A 的牌。這就是為什麼能算得這麼整齊。',
        '手上另一張牌也可能擋到頂對。60bb 拿 88，大盲有 67.866 組頂對。換成 A♠️K♠️，先扣掉三分之一，剩 45.244 組。K♠️ 還會擋到兩組 AKo，大盲翻前各跟 22%，得再扣 0.44 組，最後是 44.804 組。'
      ],chart:chart('扣掉開池方的兩張牌，大盲有幾組一對 A',()=>boards(singleAce).flatMap(x=>
        sets.map(h=>[x.label+' '+h[0]+h[2],count(range(singleAce,'BB',x.board,h),r=>topPair(r,x.board))])),
        '三倍指的是組數。大盲剩下的全部組數也會變，A87 上頂對占比從 4.79% 變成 14.08%，接近三倍。',null,' 組')},
      {title:'先只算兩家新放進去的那一個大盲',paragraphs:[
        '回到 A87，假設大盲都過牌，UTG 每次都下 1bb，大盲只跟注或棄牌，跟完就發到底。先不計原本 6.1bb 的底池，單獨看新放進去的籌碼。對手棄牌就沒多賭；對手跟注後直接攤牌，贏下 1bb、輸掉 1bb，平分則不賺不賠。',
        '假如對手只拿兩對以上跟，每發一百次，AA 在這筆新下注能淨贏約 4bb，88 約 3bb。AA 沒拿走任何一張 8，大盲三組 88 都會跟注。',
        '讓剛才那批頂對也全部跟注，結果就反過來。AA 每百次向跟注方拿到約 4.45bb，88 卻能拿到 12.76bb。這時兩手牌的差距，主要來自對手有多少機會拿到能跟注的一對。'
      ],chart:chart('UTG 每下一百次 1bb，單看新下注能淨贏幾個大盲',()=>{
        const data=sets.map(h=>extraChip(singleAce,aceBoard,h));
        return [false,true].flatMap(all=>data.map(({strong,pair},i)=>[
          (i?'88':'AA')+(all?' 加頂對':' 兩對以上'),round(strong+(all?pair:0))]));
      },'每次跟注的平均淨收益是兩倍權益減一，再乘上遇到這些牌的機會。原底池、棄牌帶來的好處、加注和後兩街都沒算，這裡還算不出下注 EV。',null,'bb')},
      {title:'需要每個頂對都跟，結果才會反過來嗎？',paragraphs:[
        '兩對以上都跟的時候，AA 原本多拿約 0.95bb。所有頂對都加進來，光是頂對這部分，88 就能比 AA 多贏 8.31bb。拿前一個數字除以後一個，就知道需要多少頂對願意跟注。',
        '假設每一組頂對都用同一個頻率跟，十二次裡有一次還不夠，八次裡有一次就夠了。換成 A82，兩手暗三條光靠兩對以上拿到的價值更接近，打平需要的頂對更少。',
        '真實對手會挑踢腳、會加注，轉牌同花聽牌出現也會改變價格。這道算式的用途，是找出哪一批牌最值得查。要判斷慢打 AA 的代價，先去看對方拿一對 A 願意跟注多大的下注。'
      ],chart:chart('只看新押的籌碼，88 追上 AA 需要多少頂對跟注',()=>boards(singleAce).map(x=>
        [x.label,equalReturn(singleAce,x.board)]),'沿用前面的簡化條件，兩對以上全部跟注。這是兩手暗三條的比較，不能拿來當大盲應該防守多少的建議。')},
      {title:'換開池位置，三倍的關係還在，打平點呢？',paragraphs:[
        '把籌碼縮到 40bb，還是 A87，開池方拿 88。大盲跟 UTG 進來，光頂對就有 75.15 組，對 CO 有 76.305 組，對 BTN 則只有 56.7 組。每次把 88 換成 AA，都剛好除以三。',
        '翻前再找一手 88。大盲面對 UTG，拿 88 還有 96% 會跟，對 CO 和 BTN 卻全都加回去。這會影響開池方拿 AA 時，有幾次能遇到更小的暗三條。',
        '因此換成 CO 開池，原本 AA 靠大盲強牌賺到的優勢就小多了。換到 BTN，大盲又少了一批能拿來跟的頂對。圖上三個位置的門檻先降再升，光看開池範圍多寬解釋不了這個變化。'
      ],chart:chart('固定 40bb 的 A87，88 追上 AA 需要多少頂對跟注',()=>forties.map(m=>
        [m.opener+' 開池',equalReturn(m,aceBoard)]),'三個位置都開到 2.3bb。數字依兩家的手牌組成推算，保留兩對以上必跟、後面不再下注的假設。')},
      {title:'回到真正的報表，哪些牌面比較常用小注？',paragraphs:[
        '60bb，UTG 在 A87 看到大盲過牌，約四分之三會下注。換成 A82 卻接近每手都打。拆開來，40% 底池以內的小注就從三成四漲到八成。',
        '想像 UTG 還拿著剛才的 A♠️A☘️。大盲跟進來的 87 有接近八組，換成 82 只剩 0.42 組。碰到 AA，這批願意把底池造大的牌當然越多越好。現在把手牌往下換成 AK，同一批底兩對卻都領先你。',
        '牌面讓某一手牌能多拿價值，整個範圍卻未必能更常下注。遇到 A87，要先把 87 這批連張放回去。換到 A82，這批牌少了，就更值得想一想有多少手一對能下注拿價值。'
      ],chart:chart('60bb，大盲過牌後 UTG 的總下注和小注頻率',()=>[false,true].flatMap(small=>
        boards(singleAce).map(x=>[x.label+(small?' 小注':' 全部'),small?x.small:x.bet])),
        '四列都用 UTG 的整個行動範圍當分母。報表能看到兩張牌面的整體變化，無法單靠它判斷 AA、88 哪一手真的慢打比較多。','raise')}
    ],
    transfer:'如果把 88 換成 A♠️K♠️，既然還有兩張 A，大盲的頂對就會剩下原來的三分之二嗎？',
    resolution:'在 60bb 的 A87，拿 88 時有 67.866 組頂對。只扣一張 A 應該剩 45.244 組，實際還要扣掉 K♠️ 擋住的兩組不同花 AK。大盲翻前各跟 22%，最後剩 44.804 組。',
    rule:'想下注拿價值，先找對方願意跟注的牌。最大的暗三條可以牢牢領先第二大的暗三條，卻可能擋掉大半組最常跟注的頂對。'
  }),

  lesson('wheel',hearts,'54s',{
    title:'多一張 A，UTG 權益更高，下注卻少了一半？',
    compare:[...forties,...[50,80,100].map(d=>spot(d,'UTG','mono'))],
    tags:['同花面','同花順','阻擋效應'],
    lead:{board:'7h3h2h',hero:'BB'},holding:'5h4h',
    intro:'60bb，UTG 開到 2.3bb，大盲拿 5❤️4❤️ 跟。翻牌 7❤️3❤️2❤️。先別急著算自己翻到多大的同花。看看桌上缺哪一張紅心，對手還能拿到哪幾種最大的同花？',
    question:'把 7❤️ 換成 A❤️，翻牌變成 A❤️3❤️2❤️。這張 A 幫 UTG 多做了很多頂對，他還能常常打小注嗎？',
    feedback:'在 732 上，UTG 幾乎每手都打。換成 A32，反而有一半以上 check back。要找出這個差距，先看看那張 A❤️ 在手上和在桌上，兩家的強牌各少了幾組。',
    sections:[
      {title:'先看沒拿到紅心的那一大群牌',paragraphs:[
        '拿 A♠️K🔷 來想。732 上，這手連一對都沒有，想打大又怕沒辦法讓更好的牌棄牌。換成 A32 至少已經有頂對，輸給同花的時候，轉河還有機會做成葫蘆。',
        '把手牌放回整個 UTG 開池範圍，只有一對而且是頂對的牌從不到 2% 變成超過 30%。大盲過牌後，報表給 UTG 的權益也確實從 58% 升到接近 61%。',
        '可是下注方向整個倒過來。打 40% 底池以內的小注，732 有 73.96%，換到 A32 只剩 46.79%。原來那些打得更大的牌，更是從將近四分之一掉到不到 2%。'
      ],chart:chart('大盲過牌後，UTG 的範圍權益和下注頻率',()=>{
        const pair=boards(hearts);
        return [...pair.map(x=>[x.label+' 權益',x.eq]),...pair.map(x=>[x.label+' 下注',x.bet])];
      },'先用兩張指定翻牌比較。這組同花面共有 1,144 種翻牌，732 和 A32 的差距大到不能只記整組平均。',[null,null,'raise','raise'])},
      {title:'把兩張都是紅心的牌挑出來',paragraphs:[
        '先不指定大盲手牌。看 732，UTG 每十手左右就有一手同花，大盲大約十五手才有一手。換到 A32，這個順序反過來了。',
        '同一張 A，讓原本的 A♠️K🔷 從高牌變成頂對，卻直接讓 A❤️K❤️、A❤️Q❤️、A❤️J❤️ 這些牌一組都不剩。坐在 UTG 時，連紅心 A4、A5 也會開進來，少掉的遠超過三組。',
        '大盲也被拿走同一張 A。不過他翻前用 A❤️K❤️ 一定會加回去，用 A❤️5❤️ 也只跟三成左右。這兩手對大盲原本能拿到幾組同花的影響，就比對 UTG 小。'
      ],chart:chart('兩家各自翻到普通同花的比例',()=>['UTG','BB'].flatMap(s=>
        boards(hearts).map(x=>[s+' '+x.label,portion(range(hearts,s,x.board),flush)])),
        '兩家按翻前組數各自估算。先把同花順另放一邊，避免把大盲的 5❤️4❤️ 在 A32 上算進來。')},
      {title:'大同花少了九組，靠 K❤️ 能補回來嗎？',paragraphs:[
        '在 732 上，UTG 能拿到九組 A high 同花。從 A❤️K❤️ 一路往下，扣掉已經在桌上的 7、3、2，剩下每一手他翻前都會開。',
        '在 A32 上，換成數手上有 K❤️ 的普通同花。這次紅心 7 回來了，可是 UTG 的 K7s 只開 18.6%，K6s 只開 7.4%，再往下的 K5s、K4s 都放了。九張能配 K❤️ 的紅心，最後只湊出 5.26 組。',
        '大盲卻可以拿 K5s、K4s 跟。這時如果 UTG 還想用沒有紅心的一對頻繁打大，要考慮對方能用多少大同花跟這一注，以及被加注後能不能繼續。'
      ],chart:chart('732 數 A high 同花，A32 數持有 K❤️ 的普通同花',()=>['UTG','BB'].flatMap(s=>
        boards(hearts).map((x,i)=>[s+(i?' 有 K❤️':' 有 A❤️'),count(range(hearts,s,x.board),
          r=>flush(r)&&r.hand.includes(i?'K':'A'))])),
        '比較的是每家手上的實際組數。大盲翻前跟得寬，組數較多仍可能只占自己範圍的一小部分。',null,' 組')},
      {title:'回到 732，大盲的紅心 54 想看到誰跟？',paragraphs:[
        '對 UTG 開池的所有牌，這手 7 高同花有八成四的權益。假設你加注，對手只會拿同花繼續呢？把範圍縮到已經成花的牌，權益剩下不到 7%。',
        '對方拿 K❤️Q❤️，轉牌或河牌來 A❤️ 或 6❤️，自己就能做成同花順。要是他拿 A❤️K❤️，就只剩一張 6❤️。那張平常最想看到的 A❤️，這時已經在對手手裡。',
        '因此在 732 翻到小同花，要先想哪些只有一張紅心的牌能跟注。對手拿 A❤️K🔷，大盲還有 75.45% 的權益。要是加注太大，連這些牌都只好放掉，等到被跟注時，這手牌的權益就沒有一開始看起來那麼高。'
      ],chart:chart('固定 7❤️3❤️2❤️，5❤️4❤️ 對上哪一批牌',()=>{
        const b=boards(hearts)[0].board;
        return [['全部開池',equity(hearts,'UTG',b,'5h4h')],['所有同花',equity(hearts,'UTG',b,'5h4h',flush)],
          ['對 K❤️Q❤️',showdown(b,'5h4h','KhQh')],['對 A❤️K❤️',showdown(b,'5h4h','AhKh')]];
      },'前兩列用翻前開池的比例加權。只拿同花繼續是假設，用來檢查小同花還能向哪些較弱牌拿價值。')},
      {title:'換成 A32，這手同花順還能輸嗎？',paragraphs:[
        '把紅心 7 換成紅心 A，大盲的 54 已經排出 A 到 5 的同花順。對手如果是 K❤️Q❤️，現在有一種轉河牌能反超。剛好來 J❤️ 和 T❤️，對手排出最大的同花順。',
        '再把對手換成 K❤️9❤️，這次就真的追不到了。低張這一頭，4❤️、5❤️ 都在大盲手上。高張這一頭，要用桌上的 A❤️ 接出皇家同花順，還缺 Q❤️、J❤️ 和 T❤️，卻只剩兩張牌可以發。',
        'UTG 開進來的牌裡，只有從紅心 K、Q、J、T 選兩張的六組，各保有一種能反超的轉河牌。按翻前比例算，發到底約三萬兩千多次才會輸一次。小數點後兩位顯示 100%，也可能藏著這種例外。',
        '40bb 的 A❤️3❤️2❤️，UTG 不開 54s，CO 約 57% 開池，BTN 則全部開池。大盲對這三家都會跟注 54s。面對 UTG，5❤️4❤️ 做的同花順只有大盲能拿到，對手換成後位，這個優勢就不再是大盲獨有的。'
      ],chart:chart('兩家手牌都亮出來，990 種轉河牌裡大盲輸幾次',()=>{
        const [a,b]=boards(hearts);
        return [[a,'KhQh'],[b,'KhQh'],[b,'Kh9h']].map(([x,h])=>[
          x.label+' 對 '+h[0]+h[2],Math.round(990*(1-showdownRates(x.board,'5h4h',[h])[0]))]);
      },'圖中大盲都拿紅心 54，對手也都是雙紅心。這三組對局沒有平分，轉河的兩張牌不分順序。',null,' 次')},
      {title:'加深到 100bb，真能拿到這手同花順的機會呢？',paragraphs:[
        '回到翻前。UTG 開到 2.3bb，40 和 50bb 的大盲拿 54s 都跟。到了 60bb，原本每次都能跟進來的 5❤️4❤️，有四分之一左右會先 3bet。',
        '100bb，大盲加到 11.5bb 的比例已經接近四成。值得注意的是，跟注和加注的 EV 都是 0.44bb。光看頻率，會以為 54s 明顯偏好跟注。看完 EV，只能說這兩種打法都很有競爭力。',
        '另一邊也有一點變化。UTG 在 40 到 80bb 這幾個深度都不開 54s，到了 100bb 卻開了 1%。真碰上紅心 A32，還是以大盲比較容易拿到這手牌，但不能排除對手剛好拿著它。'
      ],chart:chart('大盲面對 UTG 開到 2.3bb，拿 54s 有多少會跟注',()=>[40,50,60,80,100].map(d=>
        [d+'bb',rate(caller({...hearts,depth:d}),'C','54s')]),
        '先固定大盲已經拿到 54s。這是翻前的跟注率，沒有乘上發出指定三張紅心的機會。混合時的微小 EV 差可能受求解精度影響。','call')},
    ],
    transfer:'40bb，改成 BTN 開池。看到 A❤️3❤️2❤️，還能認為這手同花順只有大盲有嗎？',
    resolution:'40bb 的 UTG 一組 54s 都不開，CO 開 56.5%，BTN 卻全開。大盲在三種情況都會跟注 54s。兩家各自有機會拿到 5❤️4❤️，誰真的拿到，另一家就一組也沒有了。',
    rule:'看到同花面，先找最大那張花色牌在哪裡。它出現在公共牌，可能幫開池方增加大量頂對，也可能一次拿掉他最常用來收大注的整排同花。'
  }),
];
