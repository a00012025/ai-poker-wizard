import {rankDraws} from '../../postcombo.js';
import {madeCategory} from '../../runout.js';
import {sizes,shares,equity,range,count,firstBets} from './short-report-study.js';
import {spot,lesson,step,river,lastBet,holdings,duels,matchups} from './ring-single-study.js';
import {secondShot} from './ring-single-barrel.js';

const doubleHigh=spot(35,'UTG','HJ','broad','oop','matched');
const kingTen='KhTd4c';
const jackNines=['Js9s','Jc9c'];
const lead=r=>r.category>=1||rankDraws(kingTen,r.hand).next.length>0;
const again=r=>r.category===0||r.category>=2||r.hand.includes('K')||r.hand==='AA';
const twoStreets=()=>jackNines.map(h=>secondShot(doubleHigh,'UTG',kingTen,h,2,lead,7,again));

export const nineTurns=lesson('nine-turns',doubleHigh,'J9s','KTo',['後門花','卡順','第二槍'],{
  lead:{board:kingTen,hero:'HJ'},holding:'Jc9c',
  title:'KT4 跟 2bb，轉牌要再跟 7bb，J9 多了哪兩張牌敢繼續？',
  intro:'35bb，UTG 開到 2.2bb，前面兩家棄牌。你在 HJ 拿 J☘️9☘️ 平跟，其他人都棄牌。桌上 K❤️T🔷4☘️，底池 6.9bb，UTG 打 2bb。你有卡順和後門花。',
  question:'如果他到了轉牌還會打 7bb，翻牌這 2bb 跟得起嗎？換成 J♠️9♠️，跟完翻牌，還能指望哪幾張轉牌讓你面對第二槍繼續跟？',
  feedback:'先算打完這 2bb 直接攤牌需要多少權益。再試幾張轉牌，讓對手在你還沒等到 Q 前，先問你願不願意再跟。',
  sections:[
    step('UTG 願意用多大的範圍先打？',[
      '先確定翻前。HJ 拿 J9s 有 39.5% 平跟，也有 36.5% 棄牌。兩種選擇的 EV 都顯示零。這次選了平跟，才有下面跟注小注的問題。',
      '翻出兩張高牌，UTG 平均打約 52%。單看 KT4 卻打到 80%，光是小注就有 65% 左右。把 K❤️ 換成 Q❤️，變成 Q❤️T🔷4☘️，UTG 打約 44%，兩次大部分的差距來自小注。'
    ],'KT4 和 QT4，UTG 延續下注用多大？',
    ()=>sizes(doubleHigh,'KT4','QT4'),
    '如果 UTG 過牌，HJ 在兩張牌面都接近一半會打。你在 KT4 卻很少等到他先過牌。','%','raise'),
    step('UTG 在一張牌面有 KTo，在另一張卻沒有 QTo',[
      'UTG 拿 KTo 會開約 45.5%。桌上 K 和 T 不同花，剩下九種 KT 裡還有七種不同花，所以 KTo 能多給他約 3.19 組兩對。換成 QT4，QTo 全棄，只能靠兩組 QTs。',
      'HJ 兩種不同花的牌都不跟。現在看兩對以上，KT4 開池的 UTG 比 HJ 多，QT4 卻換成平跟的 HJ 占比高。'
    ],'KT4 和 QT4，哪一邊拿到兩對以上的比例較高？',
    ()=>shares(doubleHigh,r=>r.category>=2),
    '接下來只算 KT4。Q 出現在轉牌會讓 J9 做成順子，出現在翻牌取代 K，連兩家的強牌都跟著換了。'),
    step('如果跟這 2bb 就能看到河牌',[
      '先給對手一套容易重算的打法。凡是一對以上，或是卡順、雙頭順，翻牌都打 2bb。你拿這兩種 J9，對方能打的都有約 166.25 組，占他能拿到的牌約 86%。這是練習的假設，比報表上的整體下注還多。',
      '跟完底池 10.9bb，需要約 18.35% 權益。黑桃有約 23%，梅花有約 26%。算上中一對或跑出順子的機會，就算沒有後門花，能直接攤牌也都夠跟。'
    ],'面對一對以上或聽順的 2bb 下注，兩種 J9 的攤牌權益',
    ()=>jackNines.map((h,i)=>[i?'J☘️9☘️':'J♠️9♠️',equity(doubleHigh,'UTG',kingTen,h,lead)]),
    '黑桃 J9 跟注後平均能拿回約 2.50bb。扣掉這一注還多約 0.50bb，這點空間要留給轉牌。'),
    step('再給 UTG 一次下注的機會',[
      'UTG 把翻牌的頂對、超對、兩對以上，還有沒中對的聽順留下來，約 102.91 組。無論發什麼轉牌，這批都再打 7bb，剩下的過牌。沒人加注，過牌或跟注以後一路攤牌。',
      '你面對第二槍需要 7 除以 24.9，約 28.11%。轉牌 2☘️，梅花 J9 多了聽花，約 26% 還不夠。轉牌 8☘️ 就不同了。這時 7 或 Q 能補成順，還能等梅花，權益超過三成。',
      '試著換成 7☘️。這次一張 8 能讓你用 7 到 J，一張 Q 能讓你用 9 到 K。兩邊都是缺中間一張，也有約 33% 權益。'
    ],'第二槍需要約 28%，三張轉牌上兩種 J9 各有多少權益？',()=>{
      const hands=twoStreets();
      return ['7c','8c','2c'].flatMap(card=>hands.map(({cards},i)=>[
        card[0]+'☘️ '+(i?'梅花':'黑桃'),cards.find(x=>x.card===card).equity
      ]));
    },
    '轉牌 7☘️ 和 8☘️，黑桃 J9 也都多了四張可以成順的牌，卻只有約 19% 權益，跟不起第二槍。'),
    step('把每一張轉牌都放回翻牌的決定',[
      '黑桃 J9 只在四張 Q、三張 9 能跟第二槍。梅花 J9 多了 7☘️、8☘️。每發一張，都要先排除對方拿著這張牌的組合，然後才算對整批下注手牌跟 7bb 的 EV。',
      '他過牌，你直接拿底池 10.9bb 乘上攤牌權益。他再打，你在跟注和棄牌之間挑 EV 較高的決定。按各張牌和兩種行動出現的機會平均，最後再扣掉翻牌跟注的 2bb。'
    ],'翻牌跟 2bb 相對棄牌多賺多少？直接攤牌和可能面對第二槍各算一次',
    ()=>twoStreets().flatMap(({once,twice},i)=>{
      const label=i?'梅花 ':'黑桃 ';
      return [[label+'直接攤牌',once],[label+'有第二槍',twice]];
    }),
    '假設對手這樣打，黑桃從賺約半個大盲變成虧約 0.06bb，梅花仍賺約 0.12bb。梅花在其他轉牌也有好處，不能把全部差距都歸給新增的兩張。','bb'),
    river(['HJ','UTG'],kingTen+'8c','Jc9c',['AhKd','AdQd','AcQc','KcTc'],'7c',
      '轉牌 8☘️，河牌看似有十五張，其實對誰才有？',[
        '面對 A❤️K🔷，九張梅花加六張非梅花的 7 和 Q，正好十五張。換成 A☘️Q☘️，對方沒中對，卻能讓你整批梅花都輸掉。',
        '這時三張 9 也能讓你贏。加上非梅花的 7 和 Q，總共九張。但 J 讓你中對，對手卻有 A 高順。'
      ],'你在轉牌看不到對手的手牌。要用他可能再打的所有牌一起算，不能只挑遇到 A❤️K🔷 的時候跟。')
  ],
  rule:'KT4 面對小注，拿 J9 先想對方還會拿什麼再打。後門花的價值可以從幾張具體轉牌看見。7☘️、8☘️ 讓你聽花又多了成順的機會，2☘️ 卻還不足以讓你跟 7bb。',
  transfer:'保持 8☘️ 轉牌，對手換成 K☘️T☘️。你補成一對 9 還能贏嗎？河牌 7☘️ 又如何？',
  resolution:'他已經有兩對，9 也救不了你。7☘️ 讓你的順子和同花一起完成，卻輸給他更大的同花。只剩六張非梅花的 7 或 Q，四十四張裡約 13.64%。'
});

const tenHigh=spot(40,'UTG','HJ','jack','oop','matched');
const dryTen='Th5d4c';
const underpairs=['6s6c','9s9c'];
const tenOrBetter=r=>r.category>=2||r.hand.includes('T')||['AA','KK','QQ','JJ'].includes(r.hand);
const withDraws=r=>tenOrBetter(r)||r.hand==='87s'||r.hand==='A3s';
const withAceKing=r=>withDraws(r)||r.hand.startsWith('AK');
const withOvercards=r=>withAceKing(r)||r.hand.startsWith('AQ');
const overcardsStop=(h,repeat)=>secondShot(tenHigh,'UTG',dryTen,h,5,withOvercards,12,repeat);

export const lostRunouts=lesson('lost-runouts',tenHigh,'66','87s',['口袋對','後門順','抓詐'],{
  lead:{board:dryTen,hero:'HJ'},holding:'6s6c',
  title:'T54 拿 66 比 99 多一條路，轉牌打多大會讓這個好處消失？',
  intro:'UTG 開到 2.3bb，你在 HJ 拿 6♠️6☘️ 平跟，其他人棄牌。兩家從 40bb 開始，底池 7.1bb。翻牌 T❤️5🔷4☘️，UTG 打了 5bb。若你跟注，兩人還有 32.7bb。',
  question:'換成 9♠️9☘️，遇到頂對一樣落後，遇到 AK 一樣領先。要挑一手抓詐，你會選哪一手？還是先問他通常會不會打第二槍？',
  feedback:'對方如果拿著 AA，66 可以靠最後兩張 6 反超。拿 99 也可以等兩張 9。再發一張 7❤️，看看你拿 66 還能多等幾張。',
  sections:[
    step('T54 上，UTG 幾乎每次出手都打超過四成底池',[
      'UTG 在 J 或 T 最大的這類翻牌，平均打約 45%。先把 5🔷 換成 9🔷。翻出 T❤️9🔷4☘️ 時，他會打約 56%，其中小注和大注各占一半左右。',
      '回到 T54，整體只打約 41%。小注剩 2.33%，超過四成底池的下注卻有 38.57%。想抓詐，從大注裡先找最容易半詐唬的聽順，你找得到幾手？'
    ],'UTG 在 T94 和 T54，哪一種下注變少了？',
    ()=>sizes(tenHigh,'T94','T54'),
    'HJ 拿 66 全部平跟，拿 99 約四分之三平跟。T94 拿 99 已經是暗三條，所以後面固定在 T54 比較。','%','raise'),
    step('同樣是兩張連在一起，T9 和 54 留下的聽牌差很多',[
      'T94 上，KQ、KJ 都有卡順，QJ 還聽雙頭順。UTG 拿 KQ 和 KJ，同花、不同花都開，已經三十二組。再把 QJ 和 87s 算進去，合計超過四十三組。',
      'T54 上，拿 76 聽雙頭順很自然，但 UTG 根本不開這手。只剩 A3s 和 87s。前者四組全開，後者只有 26.5% 開，合起來 5.06 組。HJ 平跟的牌更是一組聽順都沒有。'
    ],'兩家帶進翻牌的手牌，能用一張牌成順的各有幾組？',()=>
      ['Th9d4c',dryTen].flatMap((b,i)=>['UTG','HJ'].map(seat=>[
        seat+(i?' T54':' T94'),count(range(tenHigh,seat,b),r=>rankDraws(b,r.hand).next.length>0)
      ])),
    '87s 開池和棄牌的 EV 都顯示零。對手若這次不開，T54 上能用的卡順只剩四組。',' 組'),
    step('打 5bb 的牌只加進 AK 夠嗎？',[
      '假設 UTG 會用頂對以上和全部聽順打 5bb。跟注後底池 17.1bb，光看攤牌權益就要約 29.24%。兩手都差得遠。把全部 AK 也放進去，66 到約 28%，還是差一點。',
      '再把全部 AQ 放進去。先不扣你的底牌，這批牌約占 UTG 開池到 T54 的 43%，和報表的整體下注率接近，實際組成卻是我們給的假設。改拿 66，約有 35% 權益，拿 99 約 32%，都夠跟到攤牌。',
      '為什麼 66 反而領先？例如碰上 A♠️A🔷，拿 66 能等轉河 3 和 7、7 和 8，甚至 2 和 3 都能做順。拿 99 沒有這條路。對同一手 AA，攤牌權益分別約 13% 和 8%。'
    ],'HJ 拿 66 和 99，對 UTG 從頂對以上加聽順開始的三種下注範圍各有多少權益？',
    ()=>underpairs.flatMap((h,i)=>[withDraws,withAceKing,withOvercards].map((keep,j)=>[
      (i?'99 ':'66 ')+['原先','加 AK','再加 AQ'][j],equity(tenHigh,'UTG',dryTen,h,keep)
    ])),
    '這三次都沒有讓他拿 77、88 下注。若他願意拿這些牌打，99 才能靠點數較大多贏一批牌。'),
    step('下一張來 7，給不給你看河牌？',[
      '現在固定 UTG 連 AK、AQ 都打翻牌。轉牌他把這兩手全部過牌，翻牌的頂對以上、A3s 和 87s 照樣打 12bb。只要過牌或你跟了，河牌就不再下注。兩街都不加注。',
      '這一注要 12 除以 41.1，約 29.2%。轉牌 7❤️，拿 66 確實多出四張 3 和四張 8 可以成順。可是對手沒拿 AK、AQ 繼續打，你對第二槍仍只有約 25%，不夠跟。轉牌 3❤️ 也只到約 26%。'
    ],'轉牌 7❤️ 或 3❤️，面對 12bb 第二槍的攤牌權益',
    ()=>underpairs.flatMap((h,i)=>{
      const {cards}=overcardsStop(h,withDraws);
      return ['7h','3h'].map(c=>[(i?'99 ':'66 ')+c[0]+'❤️',cards.find(x=>x.card===c).equity]);
    }),
    '試著把 12bb 降到 8bb。這時只需 8 除以 33.1，約 24.17%。在 7❤️ 和 3❤️ 轉牌，66 都能跟。打到 10bb 就要約 26.95%，這兩張又跟不起了。'),
    step('對方願意放棄幾手牌，改變了翻牌的決定',[
      '從翻牌跟注前看。讓對手不再下注，66 比 99 多賺約 0.52bb。加回 12bb 的第二槍，兩手都只在補成暗三條的兩張轉牌能繼續。把轉牌過牌、跟注或棄牌的情形按機會加權，66 和 99 各虧約 0.22bb，原本的差距幾乎消失了。',
      '只改一件事。轉牌 A3s 和 87s 也都過牌，讓你免費看河牌。這兩手加起來只有 5.06 組，卻足以讓兩手口袋對的翻牌跟注都變成多賺約 0.34bb。'
    ],'面對 5bb，直接攤牌、只有翻牌頂對以上再打、連原先聽順也再打，跟注各比棄牌多多少？',
    ()=>underpairs.flatMap((h,i)=>{
      const x=overcardsStop(h,withDraws),y=overcardsStop(h,tenOrBetter),name=i?'99 ':'66 ';
      return [[name+'直接攤牌',x.once],[name+'頂對以上',y.twice],[name+'加聽順',x.twice]];
    }),
    '題目故意用翻牌的牌力決定誰再打。實戰中對手補到牌可能換打法，特別是 87s 在轉牌補順的時候。','bb'),
    river(['HJ','UTG'],dryTen+'7h','6s6c',['AsAd','As3s','8d7d','5c5s'],'6h',
      '轉牌 7❤️，河牌 6❤️ 一定值得高興嗎？',[
        '遇到 A♠️A🔷，八張牌能讓你成順，兩張 6 能讓你中暗三條，合計十張能贏。遇到 8🔷7🔷，這兩張 6 卻會讓他用 4 到 8 做成順子。',
        '再試河牌 8。對手補了兩對，你有 4 到 8 的順子。因為一張 8 在他手裡，剩下三張 8 和四張 3 可以贏他。'
      ],'同一張 7❤️，A♠️3♠️ 仍然只有高牌，8🔷7🔷 已經有一對。讓兩手都再打，對你拿 66 的影響很不一樣。')
  ],
  rule:'T54 想用 66 抓詐，先找對手拿哪些沒中對的高牌打 5bb，再看他願不願意讓你免費看河牌。若每次轉牌聽到雙頭順都被迫棄牌，翻牌把後門順算進去就太樂觀了。',
  transfer:'轉牌同樣 7❤️，碰上 A♠️A🔷，你若拿 9♠️9☘️，河牌 8 是否也能做成順子？',
  resolution:'不能。你有 7、8、9、T，還缺一張 6 或 J。對 AA 只剩兩張 9，約 4.55%。'
});

const kingQuads=spot(60,'UTG','HJ','pairHigh','ip','matched');
const kingBoards=['AhKdKc','KdKc2h'];
const allKings='KhKs';
const hjBets=r=>r.category>=6||r.category===2&&r.hand.includes('A');
const bluffs=r=>['QJs','QTs','JTs'].includes(r.hand);
const bigPocket=r=>['TT','JJ','QQ'].includes(r.hand);
const allPocket=r=>r.category===2;

export const quadTrap=lesson('quad-trap',kingQuads,'22','KK',['慢打','四條','第一注'],{
  lead:{board:kingBoards[0],hero:'UTG'},holding:allKings,
  title:'AKK 翻到四條，等 HJ 下注的機會真的只有 0.48% 嗎？',
  intro:'60bb，你在 UTG 拿 K❤️K♠️ 開到 2.3bb，只有 HJ 平跟。翻出 A❤️K🔷K☘️，底池 7.1bb。你想打 2.3bb，讓他拿一張 A 跟。也想先過牌，看看他肯不肯自己打更大。',
  question:'報表算出每一百次發到 AKK，HJ 平均只打出 0.48 次第一注。你拿四條過牌，也幾乎不可能等到他下注嗎？把 A❤️ 換成 2❤️，變成 K🔷K☘️2❤️，會更想慢打嗎？',
  feedback:'先分開算兩件事。多少次輪到 HJ 決定，以及輪到他時有多少牌會打。最後才拿出你真正的兩張底牌，看看對手有哪些牌能下注，又有哪些只會跟。',
  sections:[
    step('一百次裡，UTG 留給 HJ 幾次機會？',[
      '在大對子面，UTG 過牌後，HJ 平均打約 45%。AKK 這張每次輪到 HJ，只有 0.25% 會打小注，連同大注一共打 19.72%。KK2 則打約 58%，幾乎都打小注。',
      'AKK 上，UTG 自己先打約 97.55%。剩下約 2.45 次才輪到 HJ，再乘上 19.72%，就是 0.48 次。KK2，UTG 只先打約 59%，HJ 打出第一注的機會升到每百次約 24 次。'
    ],'每發一百次 AKK 或 KK2，兩家各有幾次打出第一注？',
    ()=>firstBets(kingQuads),
    '你現在考慮自己先過牌，就不用再乘上 2.45%。手裡拿走了兩張 K，連 19.72% 也只能當作起點。',' 次','raise'),
    step('四張 K 都看到，拿什麼牌向你下注？',[
      '桌上兩張，手上兩張。HJ 沒有 K，也沒有 KQ 這種三條。AKK 如果他有 AA，會是你最想遇到的大葫蘆，可惜 AA 翻前全部加到 7.5bb。拿 AQs 卻是全跟，AQo 約一半跟。扣掉公牌，他還有約 25 組帶 A 的兩對。',
      '到了 KK2，HJ 拿 22 翻前全部平跟，留下三組葫蘆。其他口袋對也有 K 和手裡這對牌，翻牌面對小注，有理由留下來。你選擇過牌，這批口袋對卻未必都肯下注。'
    ],'假設 HJ 拿 A 和 K 兩對或葫蘆會打，另有只跟注的口袋對和可以詐唬的高牌',
    ()=>kingBoards.flatMap((b,i)=>{
      const label=i?'KK2 ':'AKK ';
      return holdings(kingQuads,'HJ',b,{
        [label+'價值下注']:hjBets,[label+'只跟注']:i?allPocket:bigPocket,[label+'詐唬']:bluffs
      },allKings);
    }),
    '這裡試 AKK 只有 QQ、JJ、TT 願意拿口袋對跟小注，KK2 則是 33 到 QQ 都跟。用來詐唬的高牌先挑 QJs、QTs 和 JTs。',' 組'),
    step('你打 2.3bb，或過牌讓對手打 5bb？',[
      '假設只剩翻牌一注，不加注。你先打，對方就用剛才的價值牌和只跟注的口袋對跟。你過牌，他會用價值牌和三種同花高牌下注，你一定跟。每次都跟直接攤牌相比。',
      'AKK 你自己打 2.3bb，多賺約 0.81bb。過牌等他打同樣大小，少賺一點，因為能詐唬的 8.90 組不如你能留住的 10.90 組口袋對多。若他願意打到 5bb，過牌跟注卻能多賺約 1.66bb。',
      'KK2 情況剛好不同。現在你自己下注能讓快五十組口袋對跟。即使 HJ 看到你過牌會打 5bb，按這批牌算，也只讓你多賺約 0.56bb。'
    ],'UTG 拿四條 K，比過到攤牌多賺多少？',()=>kingBoards.flatMap((b,i)=>{
      const label=i?'KK2 ':'AKK ',flat=i?allPocket:bigPocket;
      const trap=bet=>lastBet(kingQuads,'HJ',b,allKings,bet,r=>hjBets(r)||bluffs(r)).value;
      return [[label+'先打 2.3',lastBet(kingQuads,'HJ',b,allKings,2.3,r=>hjBets(r)||flat(r)).gain],
        [label+'跟 2.3',trap(2.3)],[label+'跟 5',trap(5)]];
    }),
    '你自己先打，對手棄牌會放棄他的權益。你慢打，他沒下注是一起過牌，那點權益還是他的。'),
    step('拿四條也可能輸給 HJ 的 QJ',[
      '回到 AKK，先讓他拿 Q♠️J♠️。翻牌沒有黑桃，即使轉河都來黑桃，也沒辦法做成同花順。換成 Q🔷J🔷，桌上卻有 K🔷。兩張牌剛好都來對的方塊，他還是有機會。',
      '再看 A☘️Q☘️。桌上的 A❤️ 和他手上的 A☘️，加上剩下兩張 A，能補四條 A。另一條路是 J☘️ 和 T☘️ 一起出現。兩種加起來，正好跟 Q🔷J🔷 一樣。'
    ],'AKK 上的 K❤️K♠️，面對 HJ 不同花色的 QJ 和 AQ 能分多少底池？',
    ()=>duels(kingBoards[0],allKings,'QdJd','QsJs','AcQc','AsQs'),
    'A♠️Q♠️ 只能靠四條 A。九百九十種轉河牌組合只中一次，你還有約 99.90% 權益。'),
    river(['UTG','HJ'],'AhKdKcTd',allKings,['QdJd','QsJs','AcQc','AsQs'],'9d',
      '轉牌 T🔷，Q🔷J🔷 真的等到了',[
        '先給他河牌 A🔷。他從 T 到 A 做成同花順，能贏四條。再試 9🔷，從 9 到 K 也能贏。',
        '換成 Q♠️J♠️。轉牌一樣有 A 高順，卻不能靠河牌升級到同花順。原本兩種有機會反超的轉河牌，現在都不行。'
      ],'你想慢打的理由是希望他多放幾個大盲。他拿 QJ 偶爾追過四條的風險，遠小於他拿了口袋對卻也 check back 的影響。')
  ],
  rule:'拿四條想過牌，先數有哪些口袋對願意跟你打的小注，卻不肯自己打。你多等到的詐唬有幾組、對手打多大，才能決定要不要讓他先動手。',
  transfer:'KK2 上，假設 HJ 連 98s、87s 等沒中對又沒有 A 的高牌都拿來打 5bb，價值牌仍只有 22。原本建議自己先打，還穩嗎？',
  resolution:'這批沒中對、沒有 A 的牌有約 21.77 組，連三組 22，合計約 24.77 組。對手約 23% 會打 5bb，過牌跟注多賺約 1.16bb，已經略高於自己先打的 1.12bb。'
});

const heartAce=spot(100,'UTG','HJ','jack','ip','matched');
const jackFlops=['Jh9h6d','Jh7h6d'];
const aces=['AcAd','AhAd'];
const redDraw=r=>r.combo[1]==='h'&&r.combo[3]==='h';
function aceCall(board,hero,addAJ=false){
  const first=r=>r.category>=2||r.hand.includes('J')||['KK','QQ'].includes(r.hand)||
    redDraw(r)||rankDraws(board,r.hand).next.length>=2;
  const repeat=(r,turn)=>r.category>=2||redDraw(r)||madeCategory(turn,r.combo)>=3||(addAJ&&r.hand==='AJs');
  return secondShot(heartAce,'HJ',board,hero,5,first,14,repeat);
}

export const aceCatch=lesson('ace-catch',heartAce,'J9s','AA',['超對','第二槍','阻擋牌'],{
  lead:{board:jackFlops[0],hero:'UTG'},holding:aces[1],
  title:'J96 拿 AA，紅心 A 讓對方少一張成花的牌，卻讓你少跟一注？',
  intro:'100bb，你在 UTG 拿 A❤️A🔷 開到 2.3bb，HJ 平跟，其他人棄牌。翻出 J❤️9❤️6🔷，底池 7.1bb。你過牌，HJ 打 5bb，你跟注。轉牌 2☘️，你再過，對手又打 14bb。',
  question:'拿 A❤️ 少讓對方追到一張紅心，改拿 A☘️A🔷，他補成同花的機會更大。面對 14bb，哪一手 AA 更適合抓詐？',
  feedback:'對手拿 K❤️Q❤️ 的時候，你當然希望 A❤️ 在自己手裡。可是你拿著這張 A，代表他不可能用 A❤️Q❤️、A❤️8❤️ 這些聽牌再打。要先把它們拿掉再算。',
  sections:[
    step('翻牌過到 HJ，打 5bb 常不常見？',[
      '先把 9❤️ 換成 7❤️，翻成 J❤️7❤️6🔷。UTG 在兩張翻牌都約四成會打。輪到 HJ，J76 約 52% 會打，和 J 或 T 最大的翻牌平均約 53% 很接近。J96 只剩約 35%。',
      '但你面對的是超過四成底池的大注。J96 上的 HJ 雖然打得少，超過四成底池卻有約 30%。J76 只有約 13%。這次先固定兩張翻牌都打 5bb，看看對手能用哪些手牌打到轉牌。'
    ],'UTG 過牌，HJ 在 J96 和 J76 的下注尺寸',
    ()=>sizes(heartAce,'J96','J76'),
    '這裡只看到 HJ 整體用大注的比例。下面給他一套具體打法，練習如何把聽牌和已經領先你的強牌放在一起算。','%','raise'),
    step('先點清楚有哪些牌會再打 14bb',[
      '假設 HJ 在翻牌拿頂對以上、兩張紅心，或能等兩種點數成順的牌都打 5bb。轉牌只讓翻牌的兩對以上、雙紅心，和現在已經有三條以上的牌打第二槍。你兩次都先過牌，只考慮跟或棄。轉牌過完或跟完就攤牌。',
      '2☘️ 沒讓新的順子或三條出現。J96 上，對手有約六組暗三條，還有 J9s 約 2.24 組。J76 卻沒有 J7s，兩對只剩 76s，而 HJ 拿 76s 也只有約 32% 平跟。',
      '兩手 AA 對這些成牌的影響一樣。輪到紅心聽牌，你在 J96 拿走 A❤️，會一起拿走約 4.23 組原本可以半詐唬的牌。'
    ],'HJ 能打 2☘️ 轉牌的強牌幾組？你有沒有 A❤️，各留下幾組聽花？',()=>
      jackFlops.flatMap((b,i)=>{
        const label=i?'J76 ':'J96 ';
        return [[label+'兩對以上',count(range(heartAce,'HJ',b),r=>r.category>=2)],
          ...aces.map((h,j)=>[label+(j?'有 A❤️':'無 A❤️'),count(range(heartAce,'HJ',b,h),redDraw)])];
      }),
    '兩張翻牌都沒有拿雙紅心又已經兩對的牌，這裡的兩批組合能直接相加。',' 組'),
    step('先把他手上的牌翻開，A❤️ 確實有幫助',[
      '假設你能看到對手拿 K❤️Q❤️。他有卡順，補 T 會成順。你沒拿 A❤️ 時，對方能靠九張紅心和三張非紅心的 T 反超。拿走 A❤️，變成十一張。',
      '對 Q❤️T❤️，他多一個方向聽順，仍是少一張紅心就讓你多贏一次。對 J♠️9♠️，兩手 AA 卻都只剩約 18%。你得等兩張 A 來補暗三條，或等公牌 6、2 配對，用手上的 AA 做出更大兩對。'
    ],'J❤️9❤️6🔷2☘️，兩手 AA 分別對三手會再打的牌',
    ()=>matchups(jackFlops[0]+'2c',aces,'QhTh','KhQh','Js9s'),
    '你已經看過四張公牌和兩家底牌。四十四張裡多贏一次，權益約多 2.27%。'),
    step('把牌蓋回去，A❤️ 反而讓你不夠跟',[
      '轉牌再跟 14bb，最後底池是 17.1 加上兩份 14，約要 31.04% 權益。J96 上，你沒拿 A❤️ 時，對手約一半是聽牌，你有約 42%。拿著 A❤️，對手的 12.585 組只剩 4.32 組聽牌，你只分到約 30%。',
      'J76 的兩對比 J96 少，原本被 9❤️ 擋掉的 K❤️9❤️、T❤️9❤️ 和 9❤️8❤️ 現在都可能再打。即使你拿了 A❤️，仍有約 37%，足夠跟注。'
    ],'轉牌 2☘️，兩手 AA 對 HJ 整批 14bb 下注的權益',
    ()=>[...jackFlops.flatMap((b,i)=>aces.map((h,j)=>[
      (i?'J76 ':'J96 ')+(j?'有 A❤️':'無 A❤️'),aceCall(b,h).cards.find(x=>x.card==='2c').equity
    ])),['J96 有 A❤️ 加 AJs',aceCall(jackFlops[0],aces[1],true).cards.find(x=>x.card==='2c').equity]],
    '最後一列只改一個條件。你拿 A❤️A🔷，HJ 願意再打同花 AJ 這手頂對，你在 J96 也能跟了。'),
    step('翻牌那一注，仍然想跟嗎？',[
      '回到 5bb。每張轉牌都按剛才的條件算一次，他再打時有足夠權益就跟，否則棄牌。他沒打就免費攤牌。這樣把每一張轉牌按出現機會加回去，兩手 AA 在兩張翻牌都值得先跟。',
      'J96 上，拿 A❤️ 面對第二槍只跟約 12%，沒拿卻會跟約 72%。但是你拿了 A❤️，第二槍也從約 54% 減少到 47%。把對手沒打的那些底池一起算，兩手跟注都比棄牌多賺 3bb 以上，拿 A❤️ 又比沒拿多賺約 0.22bb。'
    ],'翻牌跟 5bb 比棄牌多賺多少？直接攤牌，或依題目在轉牌再決定',
    ()=>jackFlops.flatMap((b,i)=>aces.flatMap((h,j)=>{
      const label=(i?'J76 ':'J96 ')+(j?'有 A❤️ ':'無 A❤️ ');
      const {once,twice}=aceCall(b,h);
      return [[label+'攤牌',once],[label+'兩街',twice]];
    })),
    '換成 J76，考慮了第二槍，反而是沒有 A❤️ 的翻牌跟注多賺約 0.33bb。','bb'),
    river(['UTG','HJ'],'Jh9h6d2c',aces[1],['QhTh','9s9c','6h5h'],'6s',
      '6❤️5❤️ 多一對，跟 Q❤️T❤️ 比，哪手反超機會多？',[
        '轉牌 2☘️。你在 UTG 拿 A❤️A🔷，HJ 拿 6❤️5❤️。他有八張紅心能補同花，還有兩張 6 能做三條、三張 5 能做兩對，一共 13 張能反超。試發 6♠️，這一張就讓他贏。',
        '換成 HJ 拿 Q❤️T❤️，河牌發 6♠️ 這次你贏。不過他也有八張紅心能補同花，還能靠三張非紅心的 K 和三張非紅心的 8 成順，合計 14 張能反超。試發 K❤️，對方補到同花順，這一張已經算在八張紅心裡。'
      ],'兩手都在聽同花，Q❤️T❤️ 多了雙頭順，6❤️5❤️ 多了一對。前者比後者多一張能反超 AA 的河牌。')
  ],
  rule:'AA 面對第二槍，先估不拿 A❤️ 時對手會用哪些較弱的牌下注，再把有 A❤️ 的組合扣掉。J96 轉 2☘️，扣掉的半詐唬夠多，反而讓你手上沒有 A❤️ 才跟得下去。',
  transfer:'回到 J❤️9❤️6🔷2☘️。你拿 A❤️A🔷，HJ 把同花 AJ 也加進 14bb 的下注裡，實際多了幾組？河牌 A 算他的 outs 嗎？',
  resolution:'只剩 A♠️J♠️ 和 A☘️J☘️。HJ 拿 AJs 翻前平跟 58%，合計多 1.16 組。河牌 A 讓他做兩對，你卻有暗三條。他只剩兩張 J 能反超，這一點額外的頂對就足以把你對整批下注的權益拉到約 35%。'
});
