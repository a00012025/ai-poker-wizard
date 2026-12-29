import {pct} from '../../frequency.js';
import {comparison} from '../../lesson-comparison.js';
import {versus} from '../../content/core/defence-ranges.js';
import {grid,gains} from './evidence.js';

const vsButton=['sq-middle-40-UTG-BTN-UTG','course-sq40-UTG-LJ-BTN-jam-flat'];
const squeezers=['br-d40-UTG-LJ-2-C','br-d40-UTG-LJ-2-C-F-F'];
const hjAfterFold=['mid-50-UTG-HJ-BTN-jam-F','course-sq50-UTG-HJ-SB-jam-flat'];

const smallJam=['UTG','UTG+1'].map(seat=>'br-d50-'+seat+'-HJ-2-C-F-F');
const hijackReply=[hjAfterFold[1],'course-sq50-UTG+1-HJ-SB-jam-flat'];

function calls(ids,hands){
  return hands.map(h=>[h,ids.map(id=>pct(id,a=>a.code==='C',h)/100),'call']);
}

export const lastCaller={
  id:'core-squeeze-last-call',additional:true,sources:'',
  focus:'TT',holding:'TsTd',nodeIds:[vsButton[1],'course-sq50-UTG-HJ-SB-jam-BB','course-sq50-UTG+1-HJ-SB-jam-BB'],
  tags:['翻前','Chip EV','squeeze','對稱碼量','40bb','50bb','UTG','LJ','HJ','CO','BTN','SB','TT','99','AQs','AKo'],
  title:'40、50bb，平跟後遇到 squeeze，最後一家能多跟哪些牌？',
  intro:'40bb，UTG 開到 2.3bb，你在 LJ 拿 TT 平跟。BTN 推，兩盲和 UTG 都棄牌。剩下 37.7bb，這裡每次都跟。換個位置，改成你在 UTG 拿 TT 開池，LJ 平跟。BTN 推，兩盲棄牌。一樣要補 37.7bb，這裡卻每次都棄。',
  sections:[
    {title:'UTG 棄牌後，LJ 跟注就能單挑',
      paragraphs:[
        '先比較兩個範圍。兩盲棄牌，UTG 跟注全下約 16%，只有 JJ 以上和 AK。等到 UTG 棄牌，LJ 跟注約 26%，連 99 和 AQs 都有跟。兩家原本入池的牌不同，所以還要挑同一手牌來比較。',
        'LJ 補 37.7bb，爭取 84.8bb 的底池，需要約 44.5% 勝率。UTG 在做決定時，還不知道 LJ 會不會跟。LJ 原本平跟的牌裡，還有約 2.1 組 QQ 和 0.66 組 KK。UTG 拿 TT 跟注，得把後面還可能遇到更大對子的風險一起算進去。',
        '回到 TT，UTG 跟注比棄牌少賺 0.409bb，LJ 跟注卻多賺 1.079bb。圖裡 LJ 的跟注範圍只適用於 UTG 已經棄牌的情況。',
        'UTG 也跟了呢？LJ 一樣補 37.7bb，這次爭的是 122.5bb，只需要約 30.8% 勝率。但 UTG 跟注的每一個口袋對都比 TT 大。就算遇到 AK，還得贏過 BTN。TT 跟注反而少賺將近 5bb。換成 HJ 推，UTG 也跟，LJ 一樣要有 JJ 才願意跟。'
      ],range:grid('40bb，UTG 開、LJ 跟。先看 BTN 推，再換成 HJ 推','TT',{
        'BTN 推，UTG':vsButton[0],'UTG 棄，LJ 對 BTN':vsButton[1],
        'HJ 推，UTG':'sq-middle-40-UTG-HJ-UTG','UTG 棄，LJ 對 HJ':'course-sq40-UTG-LJ-HJ-jam-flat'
      }),comparison:comparison('BTN 推 40bb，兩個位置拿同一手牌有多常跟？',['手牌','UTG','UTG 棄，LJ'],
        ()=>calls(vsButton,['99','TT','AQs']),'每一格只看這手牌已經走到這裡之後，有多少比例跟注全下。',{after:1}),
      chart:gains('LJ 拿 TT，UTG 先跟會讓跟注 40bb 的 EV 改變多少？',{
        'BTN 推，UTG 棄':[vsButton[1],'TT','C'],'BTN 推，UTG 跟':['course-sq40-UTG-LJ-BTN-jam-open-calls','TT','C'],
        'HJ 推，UTG 棄':['course-sq40-UTG-LJ-HJ-jam-flat','TT','C'],'HJ 推，UTG 跟':['course-sq40-UTG-LJ-HJ-jam-open-calls','TT','C']
      },'每列都是跟注比棄牌多賺的 bb。輪到你時，先看要單挑還是打三人底池。',3)},
    {title:'改成 HJ 推，先看 AQs 被誰壓制、又能壓制誰',
      paragraphs:[
        '固定 UTG 已經棄牌。LJ 拿 AQs，面對 BTN 推，跟注比棄牌多賺 0.028bb。換成 HJ 推，跟注卻少賺 5.217bb。底池一樣大，差別出在兩家各拿什麼牌全下。',
        '拿 A♠️Q♠️，對上 AKo 只有約 30% 勝率，對 KQs 卻有約 71%。HJ 和 BTN 推的 AKo 都有六組多，但四組 KQs 被你擋掉一組之後，HJ 只推其中約一組，BTN 剩下三組全推。',
        '把 JJ、QQ 等其他牌也算進來，AQs 對 HJ 的全下範圍約有 38.6% 勝率，對 BTN 約 44.3%，才接近能跟的門檻。這裡只依對手全下的組合加權，沒推算其他人棄掉了哪些牌，所以和原解會有些落差。',
        '再看 99。對 HJ 只有約 2% 跟，對 BTN 卻約 91% 跟。但這兩桌跟注和棄牌的 EV 差都不超過 0.03bb。99 對 AKo 和 KQs 都領先，人家多推 KQs，對 99 的幫助遠不及對 AQs 大。'
      ],range:grid('UTG 開、LJ 跟。先看 40bb 的 KQs，換到 50bb 還會推嗎？','KQs',{
        '40bb HJ':squeezers[0],'40bb BTN':squeezers[1],
        '50bb HJ':'br-d50-UTG-LJ-2-C','50bb BTN':'br-d50-UTG-LJ-2-C-F-F'
      }),
      comparison:comparison('40bb，LJ 拿 A♠️Q♠️，兩家各剩多少組全下？',['手牌','HJ','BTN'],
        ()=>['AKo','KQs'].map(h=>[h,squeezers.map(id=>versus(id,'AQs','RAI').kept.find(x=>x.name===h).w),'jam']),
        '扣掉一張 A 和一張 Q，再乘上對手這手牌的全下頻率。表裡只列出一手領先 AQs、一手落後 AQs 的牌。',{unit:'組',after:1})},
    {title:'BTN 加到 8bb，UTG 的決定會改變 LJ 怎麼打 AQo 嗎？',
      paragraphs:[
        '還是 40bb，改成 BTN 加到 8bb。兩盲棄牌後，UTG 拿 AQo 每次都棄，拿 AQs 卻約 57% 跟，另外 43% 直接推。換到 UTG 棄牌後的 LJ，這兩手都每次跟。',
        'LJ 再補 5.7bb 就能看到翻牌，底池有 20.8bb。兩家還有 32bb，LJ 翻後沒有位置，能實現多少勝率仍然重要。把 BTN 換成 HJ，一樣加到 8bb，AQo 就只剩約七成跟，跟注比棄牌多賺 0.007bb。',
        '從 BTN 拿 KQs 的角度再看一次。加到 8bb，UTG 棄牌後，LJ 的 AQo 每次都跟。直接推 40bb，這些壓制自己的 AQo 就全部棄牌。但 LJ 的 AQs 還有一半會跟。',
        '再把 UTG 放回來。他跟到 8bb，LJ 同樣補 5.7bb，底池增加到 26.5bb。價格變好，AQo 反而全部棄牌，AQs 和 66 卻每次都跟。',
        '拿 AQ 進三人底池，翻牌中 A 可能輸給 AK，中 Q 也可能遇到 KK。AQs 還有機會做成最大的同花，66 中暗三條也能向頂對拿價值。越需要靠一對贏下底池的牌，越要留意多進來的這家會拿什麼跟到翻牌。'
      ],range:grid('40bb，HJ 或 BTN 加到 8bb。先看 UTG 的決定，再看 UTG 棄牌後的 LJ','AQo',{
        'BTN 加注，UTG':'course-sq40-UTG-LJ-BTN-raise-open','UTG 棄，LJ 對 BTN':'course-sq40-UTG-LJ-BTN-raise-flat',
        'HJ 加注，UTG':'course-sq40-UTG-LJ-HJ-raise-open','UTG 棄，LJ 對 HJ':'course-sq40-UTG-LJ-HJ-raise-flat'
      }),comparison:comparison('LJ 跟到 8bb 的頻率，UTG 先跟後哪些牌還留下來？',['手牌','BTN，UTG 棄','BTN，UTG 跟','HJ，UTG 棄','HJ，UTG 跟'],
        ()=>calls(['course-sq40-UTG-LJ-BTN-raise-flat','course-sq40-UTG-LJ-BTN-raise-open-calls',
          'course-sq40-UTG-LJ-HJ-raise-flat','course-sq40-UTG-LJ-HJ-raise-open-calls'],['AQo','AQs','66']),
        '先看誰加到 8bb，再看 UTG 棄牌或跟注。66 雖然每次都跟著 UTG 入池，跟注比棄牌多賺不到 0.06bb。',{after:4})},
    {title:'50bb，面對 8.1bb 和 9.2bb，AQo 有多常跟？',
      paragraphs:[
        'UTG 仍然開到 2.3bb，LJ 平跟。BTN 加到 8.1bb，前面都棄牌，LJ 拿 AQo 幾乎每次跟，跟注多賺約 0.47bb。換 HJ 加到 9.2bb，AQo 只剩四成跟，跟注和棄牌又差不多了。',
        '對 BTN，LJ 補 5.8bb 打 21bb 的底池。對 HJ 要補 6.9bb，跟完底池 23.2bb。兩次要補的籌碼占跟注後底池的比例，從約 27.6% 增至 29.7%。這次位置和尺寸一起變了。回想 40bb，兩家都加到 8bb，LJ 本來就更願意跟 BTN。',
        '換回 UTG 拿 AQo，兩個尺寸都不跟。偶爾繼續，都是 4bet。實戰拿這手牌，先確認自己跟了還會不會被後面的人再加注。',
        'UTG 已經跟注，LJ 的 AQo 還能跟嗎？單看 UTG 跟注的範圍，AQo 兩桌的單挑勝率都約 47.5%。但對 BTN 還有約九成跟，對 HJ 卻全部棄牌。',
        '另外兩個差別也要一起看。對 BTN 是補 5.8bb 爭 26.8bb，對 HJ 卻要補 6.9bb 爭 30.1bb。再看加注範圍，扣掉手上的 A 和 Q，AK 和 QQ 以上占 BTN 的 32%，到 HJ 則有 38%。價格變差，又更容易撞到大牌。AQs 兩桌都能跟，AQo 和 KQs 就只跟較小的那個尺寸。'
      ],range:grid('50bb，UTG 開池、LJ 平跟後，兩家各自怎麼打 AQo？','AQo',{
        'BTN 8.1，UTG':'course-sq50-UTG-LJ-BTN-raise-open','UTG 棄，LJ 對 BTN':'course-sq50-UTG-LJ-BTN-raise-flat',
        'HJ 9.2，UTG':'course-sq50-UTG-LJ-HJ-raise-open','UTG 棄，LJ 對 HJ':'course-sq50-UTG-LJ-HJ-raise-flat'
      }),chart:gains('UTG 已跟，LJ 再跟注比棄牌多賺多少？',{
        'AQo 對 BTN':['course-sq50-UTG-LJ-BTN-raise-open-calls','AQo','C'],'AQo 對 HJ':['course-sq50-UTG-LJ-HJ-raise-open-calls','AQo','C'],
        'KQs 對 BTN':['course-sq50-UTG-LJ-BTN-raise-open-calls','KQs','C'],'KQs 對 HJ':['course-sq50-UTG-LJ-HJ-raise-open-calls','KQs','C'],
        'AQs 對 BTN':['course-sq50-UTG-LJ-BTN-raise-open-calls','AQs','C'],'AQs 對 HJ':['course-sq50-UTG-LJ-HJ-raise-open-calls','AQs','C']
      },'BTN 加到 8.1bb，HJ 加到 9.2bb。AQo 對 BTN 跟注只多賺 0.03bb，對 HJ 跟錯一次卻會少賺超過 1bb。',3)},
    {title:'面對 BTN 推 50bb，AQs 的勝率為什麼掉這麼多？',
      paragraphs:[
        'UTG 棄牌，輪到 LJ 時，底池有 57.1bb，還要補 47.7bb。所需勝率從 40bb 的 44.5% 升到 45.5%，只差一點。但拿 AQs 跟下去，卻從幾乎打平變成少賺約 14bb。',
        '差別還是在 KQs。UTG 開、LJ 跟，50bb 的 BTN 把 KQs 分去平跟和加到 8.1bb。直接推的只剩 AKo、JJ 和 QQ。對手沒了被 AQs 壓制的同花大牌，拿 AQs 對整段全下範圍只剩約 32% 勝率。',
        'TT 卻還是每次都跟。拿 TT，碰到 AKo 仍稍微領先。拿 AQs，碰到 AKo 常常連翻牌中 A 都還落後。',
        'UTG 先跟了，別說 TT，連 JJ 都很少繼續。這時 LJ 補 47.7bb 爭 152.5bb，需要約 31.3% 勝率。UTG 跟的主要是 JJ 以上和 AK。40bb 時，拿 JJ 還能碰到 BTN 推 KQs。50bb 時，BTN 推的範圍裡，KQs 消失了，QQ 卻多了。換成自己拿 QQ，既擋掉對手的 QQ，又能壓制兩家都願意打光的 JJ。'
      ],range:grid('50bb，跟注全下時比較 AQs 和 TT','AQs',{
        'BTN 推，UTG':'sq-middle-50-UTG-BTN-UTG','UTG 棄，LJ 對 BTN':'course-sq50-UTG-LJ-BTN-jam-flat',
        'HJ 推，UTG':'course-sq50-UTG-LJ-HJ-jam-open','UTG 棄，LJ 對 HJ':'course-sq50-UTG-LJ-HJ-jam-flat'
      }),chart:gains('UTG 棄牌後，LJ 的 AQs 跟注全下比棄牌多賺多少？',{
        '40bb 對 HJ':['course-sq40-UTG-LJ-HJ-jam-flat','AQs','C'],
        '40bb 對 BTN':[vsButton[1],'AQs','C'],
        '50bb 對 HJ':['course-sq50-UTG-LJ-HJ-jam-flat','AQs','C'],
        '50bb 對 BTN':['course-sq50-UTG-LJ-BTN-jam-flat','AQs','C']
      },'同樣是 BTN 推，碼量加深後，跟錯一次 AQs 的代價大幅增加。',1),
      comparison:comparison('UTG 也跟注全下，LJ 的口袋對跟多少？',['手牌','40bb BTN','40bb HJ','50bb BTN','50bb HJ'],
        ()=>calls(['course-sq40-UTG-LJ-BTN-jam-open-calls','course-sq40-UTG-LJ-HJ-jam-open-calls',
          'course-sq50-UTG-LJ-BTN-jam-open-calls','course-sq50-UTG-LJ-HJ-jam-open-calls'],['TT','JJ','QQ']),
        '表頭是碼量和全下的位置。50bb 面對 BTN 推，JJ 跟注只少賺約 0.11bb，換成 HJ 推卻少賺約 0.84bb。',{after:3})},
    {title:'改成 HJ 平跟，99 和 66 不一定一起調整',
      paragraphs:[
        '50bb，UTG 開到 2.3bb，改成 HJ 平跟。CO 和 BTN 棄牌，小盲推，大盲棄牌。UTG 拿 99 每次棄，換到 UTG 棄牌後的 HJ，原本平跟的約 4.51 組 99 全跟。',
        '把小盲推換成 BTN 推，兩盲和 UTG 都棄牌。HJ 的 99 只剩約 9% 跟，66 卻從約 16% 跟變成幾乎每次跟。66 這兩次跟注和棄牌只差約 0.04 到 0.06bb。實戰比較值得記的是 TT 兩邊都跟、99 跟小盲推多賺約 0.31bb。',
        '固定小盲推，改成 UTG+1 開池。等大盲和開池者都棄牌，HJ 的 99 還是每次都跟。再往範圍圖右上角看，變化最大的是 AQs。'
      ],range:grid('HJ 平跟、小盲推 50bb、大盲棄牌。分開查 99 和 AQs','99',{
        'UTG 開池':'course-sq50-UTG-HJ-SB-jam-open','UTG 棄，HJ':hjAfterFold[1],
        'UTG+1 開池':'course-sq50-UTG+1-HJ-SB-jam-open','UTG+1 棄，HJ':hijackReply[1]
      }),comparison:comparison('UTG 已經棄牌，HJ 的對子有多常跟注 50bb 全下？',['手牌','BTN 推','小盲推'],
        ()=>calls(hjAfterFold,['66','88','99','TT']),
        '固定 UTG 開到 2.3bb、HJ 平跟。66 的頻率差距很大，兩邊選錯行動的損失卻都不大。',{after:1})},
    {title:'AQs 從只跟 3% 變成每次都跟，選錯一次差多少？',
      paragraphs:[
        '50bb，前位開到 2.3bb，HJ 平跟。CO 和 BTN 棄牌，小盲推，大盲和開池者都棄牌。UTG 開池時，HJ 拿 AQs 只跟約 3%。換成 UTG+1 開池，HJ 卻每次都跟。兩次都要補 47.7bb 爭 104.3bb 的底池，跟注需要約 45.7% 勝率。',
        '拿 A♠️Q♠️，對上 KQs、QJs 都有約七成勝率，碰到 AKo 只剩三成。兩桌小盲都會推剩下的三組 KQs，拿 QJs 推的組數還從 0.45 組增加到約 0.77 組。第二桌確實多了一些被 AQs 壓制的牌。',
        '再看這些牌占全下範圍的幾成。扣掉 A♠️Q♠️ 後，小盲全下的範圍從約 12.4 組增加到 18.6 組。KQs 和 QJs 加起來從 27.7% 降到 20.3%，AKo 卻只從 42.7% 降到 40%。換到第二桌，碰到 AKo 的機會少了一點，碰到自己能壓制的 Qx 卻少得更多。對上整段全下範圍，AQs 的估計勝率反而下降。',
        '其他人棄掉的牌能解釋這個差異嗎？把六家各自的棄牌範圍都算進去，每桌模擬 450 萬次，AQs 的勝率仍從約 46.2% 降到 45.0%。照這個結果，第一桌跟注比棄牌多賺約 0.44bb，第二桌少賺約 0.78bb。原解卻是第一桌少賺 0.092bb，第二桌多賺 0.253bb。目前還無法解釋這個反轉。',
        '比較好掌握的是同花和不同花的差距。回到 UTG 開池這桌，把 HJ 的 A♠️Q♠️ 換成 A♠️Q❤️。小盲會推的五種牌裡，沒有一手同時有 A 和 Q。所以 HJ 無論拿 AQs 或 AQo，擋掉的組數都一樣。差別在於 AQo 比較難靠同花反超，對 AKo 的勝率從約 29.8% 降到 25.5%，對 JJ 也從約 46% 降到 43%。',
        '換成 UTG+1 開池，小盲還會推 AQs。這時 HJ 拿 A♠️Q♠️ 只擋掉一組 AQs，拿 A♠️Q❤️ 卻擋掉兩組。即使有這個差別，對上整段全下範圍，兩桌都是 AQo 比 AQs 少了約 3% 勝率。在 104.3bb 的底池，這 3% 就差了約 3.1bb。',
        '最後把 HJ 會平跟的牌都算一遍。UTG 開池時有 39 種，UTG+1 開池時有 38 種。只看小盲的全下範圍，逐手估算跟注和棄牌哪個 EV 較高。這 77 次比較裡，只有 6 次和原解的結論不同，都出在 77、88、99 或 AQs。這 6 次原解跟注和棄牌最多只差 0.305bb。',
        '實戰先記住兩桌都適用的分界。HJ 拿 AKo 棄牌會少賺 8bb 以上，拿 AQo 跟注會少賺 3bb 以上。換成 AQs，要比較 KQs、QJs 和 AKo 各占多少。估出來的勝率一旦接近跟注門檻，單靠這個算法就很難分出跟注和棄牌哪個比較好。'
      ],range:grid('HJ 平跟之後，小盲會拿哪些牌推 50bb？','KQs',{
        'UTG 開池':smallJam[0],'UTG+1 開池':smallJam[1]
      }),comparison:comparison('HJ 拿 AQs，估計勝率和原解的跟注頻率怎麼變？',['HJ','UTG 開池','UTG+1 開池'],()=>[
        ['估計勝率',smallJam.map(id=>versus(id,'AQs','RAI').eq),'call'],
        ['跟注頻率',hijackReply.map(id=>pct(id,a=>a.code==='C','AQs')/100),'call']
      ],'第一列按小盲全下的組合數加權，還沒考慮其他人棄掉的牌。第二列看原解中 HJ 有多常跟注全下。',{after:2}),
      chart:gains('UTG 或 UTG+1 開池，HJ 面對小盲全下，跟注比棄牌多賺多少？',{
        'AKo · UTG':[hijackReply[0],'AKo','C'],
        'AKo · UTG+1':[hijackReply[1],'AKo','C'],
        'AQs · UTG':[hijackReply[0],'AQs','C'],
        'AQs · UTG+1':[hijackReply[1],'AQs','C'],
        'AQo · UTG':[hijackReply[0],'AQo','C'],
        'AQo · UTG+1':[hijackReply[1],'AQo','C']
      },'兩桌拿 AQs 跟注和棄牌的 EV 都差不到 0.3bb。換成 AQo，原解的跟注 EV 分別少了 3.19bb 和 3.29bb。',5)},
    {title:'最後換 CO 平跟，拿 AQs 能不能跟到 50bb？',
      paragraphs:[
        '先固定 BTN 推、兩盲和開池者都棄牌。UTG 開池，CO 拿 AQs 跟注會少賺約 7.2bb。換成 LJ 開池，CO 拿同一手牌跟注卻多賺約 2.95bb。兩次所需勝率相同，推的人也相同。',
        '拿 A♠️Q♠️，對 UTG 開池，BTN 願意推的 KQs 不到一組，QJs 完全不推。對 LJ 開，這兩手都剩三組，而且每一組都推。AQs 多了能壓制的牌，對整段全下範圍的估計勝率就從約 39% 升到 48%。',
        '那固定 LJ 開，換成小盲推呢？CO 的 AQs 一樣全跟，連 AQo 都每次跟。但 AQo 跟注只比棄牌多賺 0.05bb。對手如果很少把 KQs、QJs 拿去推，先重新評估這手不同花的 AQ。'
      ],range:grid('開池者已棄牌，CO 要拿哪些牌跟注 50bb 全下？','AQs',{
        'UTG 開，對 BTN':'course-sq50-UTG-CO-BTN-jam-flat','UTG 開，對 SB':'course-sq50-UTG-CO-SB-jam-flat',
        'LJ 開，對 BTN':'course-sq50-LJ-CO-BTN-jam-flat','LJ 開，對 SB':'course-sq50-LJ-CO-SB-jam-flat'
      }),chart:gains('CO 拿 AQs，跟注全下比棄牌多賺多少？',{
        'UTG 開，BTN 推':['course-sq50-UTG-CO-BTN-jam-flat','AQs','C'],
        'UTG 開，SB 推':['course-sq50-UTG-CO-SB-jam-flat','AQs','C'],
        'LJ 開，BTN 推':['course-sq50-LJ-CO-BTN-jam-flat','AQs','C'],
        'LJ 開，SB 推':['course-sq50-LJ-CO-SB-jam-flat','AQs','C']
      },'小盲推的時候，BTN 已經棄牌。比較同一個全下位置，開池者換成 LJ，CO 都更常拿 AQs 跟。',1)},
    {title:'開池者也跟了 50bb，AKo 擋住 AA 和 KK 還不夠嗎？',
      paragraphs:[
        '回到 UTG 開池、HJ 平跟、小盲推、大盲棄牌。UTG 棄牌，HJ 拿 AKo 跟注多賺 8.12bb。UTG 先跟，HJ 只要補 47.7bb 爭 152bb，跟注卻會少賺 10.83bb。',
        '手上的 A 和 K 確實讓 UTG 的 AA、KK 各剩三組。可是 JJ、QQ 還有十二組，另外九組 AK 也都跟。碰上 UTG 拿 AK，兩家想中的 A 和 K 一樣，能反超小盲口袋對的牌又少了兩張。就算中了，還很可能平分底池。',
        '換 UTG+1 開池，或改成 BTN 推，這四桌只要開池者也跟，HJ 就只拿原本平跟的 JJ 和 QQ 繼續。',
        '把剛才 CO 平跟的四桌也放進來，結論一樣。不過小盲推、開池者跟，CO 拿 AKo 再跟，對 UTG 會少賺 9.33bb，對 LJ 只少賺 1.83bb。為什麼差這麼多？',
        '扣掉手上的 A 和 K，分開數兩家的 AQ。UTG 開池時，小盲只推約一組，UTG 幾乎都不跟。LJ 開池時，小盲推將近八組，LJ 也跟了約五組。AKo 終於有更多能壓制的牌，但同時要贏過兩家，這裡還是不夠。'
      ],range:grid('開池者已跟注全下，比較 HJ 的 AKo、TT 和 JJ','AKo',{
        'UTG 開，BTN 推':'course-sq50-UTG-HJ-BTN-jam-open-calls','UTG 開，SB 推':'course-sq50-UTG-HJ-SB-jam-open-calls',
        'UTG+1 開，BTN 推':'course-sq50-UTG+1-HJ-BTN-jam-open-calls','UTG+1 開，SB 推':'course-sq50-UTG+1-HJ-SB-jam-open-calls'
      },1),chart:gains('換成 CO 平跟，開池者也跟了全下，AKo 再跟比棄牌多賺多少？',{
        'UTG 開，BTN 推':['course-sq50-UTG-CO-BTN-jam-open-calls','AKo','C'],
        'UTG 開，SB 推':['course-sq50-UTG-CO-SB-jam-open-calls','AKo','C'],
        'LJ 開，BTN 推':['course-sq50-LJ-CO-BTN-jam-open-calls','AKo','C'],
        'LJ 開，SB 推':['course-sq50-LJ-CO-SB-jam-open-calls','AKo','C']
      },'四桌的 AKo 都該棄牌。文中兩家的 AQ 分別按各自的行動頻率加權，沒有假設兩人同時拿 AQ。',3)}
  ],
  rule:'平跟後遇到全下，先確認跟了能不能單挑。單挑拿中對，先看對方推的大對子占多少。拿 AQs，再看 KQs、QJs 能不能抵銷碰到 AK 的損失。已經有人跟注，就算價格變好，也要再看兩家有多少大對子、多少和你相同的 AK。這八桌 50bb 的 HJ、CO 都能跟 JJ，卻都得棄掉 AKo。'
};
