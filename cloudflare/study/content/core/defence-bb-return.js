import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handEV,gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {showdown} from '../flop/deep-family.js';
import {equityWithout,percent,shareOf,versus} from './defence-ranges.js';

const price={UTG:7.5,'UTG+1':7.8,LJ:7.6,HJ:7.6,CO:7.1,BTN:6.3};
const opening=p=>'br-c25-BB-'+p+'-R'+price[p];
const blind=p=>'c25-BB-'+p;
const reply=p=>opening(p)+'-RAI';
const extremes=['UTG','BTN'],middle=['UTG+1','LJ','HJ','CO'];
const across=(label,measure)=>extremes.map(p=>[p+' '+label,measure(p)]);
const againstKings=(p,action)=>versus(reply(p),'KK',action);
const projected=(group,name)=>percent(group.kept.find(k=>k.name===name).eq);
const connections=['JTs','T9s','98s','87s','76s'];

const kings={
  slug:'opener-kings',title:'25bb，大盲再加注，為什麼 UTG 拿 KK 推，BTN 卻全部跟？',
  aim:'先比較推回去會被哪些牌跟，再看同樣能讓對手棄掉四成，自己拿回多少權益',
  tags:['25bb','UTG','UTG+1','LJ','HJ','CO','BTN','BB','3bet','4bet','權益否定'],
  focus:'KK',
  nodeIds:[...extremes.map(opening),...extremes.map(blind),...extremes.map(reply),
    ...middle.map(opening),reply('HJ'),reply('CO')],
  focusByNode:{
    [blind('UTG')]:'A9o',[blind('BTN')]:'J5o',[reply('UTG')]:'A9o',
    [reply('BTN')]:'T9s',[reply('HJ')]:'T9s',[reply('CO')]:'JTs'
  },
  holding:'KsKc',
  intro:'8 人桌對稱碼量 25bb。UTG 拿 K♠️K☘️ 開到 2.1bb，其他人棄牌，大盲加到 7.5bb。換到 BTN，同一手牌開到 2.1bb，小盲棄牌，大盲加到 6.3bb。',
  question:'兩次都可以推 25bb。假如推回去以後，大盲願意跟的比例差不多，KK 被跟注時的勝率也差不多，那為什麼要換打法？',
  feedback:'先算直接收下底池值多少錢。接著把大盲會棄掉的牌攤開，挑一手 A9o 跟一手 J5o，想一下哪一手比較捨不得讓它走。',
  sections:[
    {title:'先分清楚大盲拿哪些牌推，哪些牌只加一點',paragraphs:[
      'UTG 開池，大盲直接推約 3%。換成 BTN 開池，大盲直接推到將近 15%。如果每次碰到大盲反擊都把這些牌算在一起，很容易覺得坐 BTN 拿 KK 正好可以多拿一點價值。',
      '但現在碰到的都是還有籌碼留在身後的 3bet。兩次出現這個動作的比例都在 5% 附近。那些大盲直接推的牌已經走掉了。',
      '舉一手 A9o。對 UTG，大盲約三分之一加到 7.5bb，其餘平跟。對 BTN，十二組 A9o 都直接推，這手就不會在 6.3bb 裡面了。'
    ],chart:chart('大盲面對兩個位置的開池，各用多少手牌反擊？',()=>[
      ...across('再加注',p=>rate(blind(p),'R'+price[p])),...across('全下',p=>rate(blind(p),'RAI'))
    ],'這裡以輪到大盲時的完整範圍為分母。前兩列分別加到 7.5bb 和 6.3bb。',['raise','raise','jam','jam'])},
    {title:'兩家都要再推 22.9bb，能直接拿到的底池不一樣',paragraphs:[
      '坐 UTG 推，大盲棄牌，現在的 11.1bb 全部收下。坐 BTN 推，眼前的底池只有 9.9bb。光是大盲先放多少錢，就差了 1.2bb。',
      '如果改成跟注，UTG 要補 5.4bb，底池變成 16.5bb，還剩 17.5bb。BTN 只要補 4.2bb，底池變成 14.1bb，還剩 18.7bb。這兩邊翻牌都可以在位置上打，剩下的籌碼只比一個底池多一點。',
      '再看兩個動作的 EV。UTG 推只多賺 0.037bb，已經非常接近。到了 BTN，跟注比推多賺約 0.57bb。從前位移到後位，兩個動作都少賺一些，但全下的 EV 降得更多。'
    ],chart:chart('拿 KK，從當下這個決定開始還能賺多少？',()=>extremes.flatMap(p=>[
      [p+' 跟注',handEV(opening(p),'KK','C')],[p+' 全下',handEV(opening(p),'KK','RAI')]
    ]),'在同一個位置內比較。開池已經投入的 2.1bb，不用再扣一次。',['call','jam','call','jam'],'bb')},
    {title:'推回去，會比較容易讓大盲棄牌嗎？',paragraphs:[
      '先把 K♠️ 跟 K☘️ 拿掉。對手只剩一組 KK，AKs 從四組剩兩組，不同花 AK 也只剩六組有可能出現。接著按大盲翻前的加注和跟注全下比例加權。',
      '結果很接近。面對 UTG，大盲約有 42% 棄牌，面對 BTN 約有 43%。把會跟的牌另拿出來，兩次 KK 的攤牌權益都在 64% 左右。',
      '算到這裡，可以先確定一件事。坐 BTN 有更多理由平跟，很難只靠「大盲不願意跟注全下」來解釋。還得問，沒跟的那些牌，原本有多少希望贏 KK？'
    ],chart:chart('開池方拿 KK 推，估計大盲棄牌率及 KK 被跟的權益',()=>[
      ...across('大盲棄牌',p=>percent(againstKings(p,'F').share)),
      ...across('被跟權益',p=>percent(againstKings(p,'C').eq))
    ],'用公開的加權組數扣掉兩張 K，按手牌估算。沒有還原其他人棄掉的牌，所以動作的 EV 仍然直接看上一張圖。')},
    {title:'想打掉 A9o，還是想留住 J5o？',paragraphs:[
      '對 UTG，大盲有些 A9o、ATo 加到 7.5bb，碰到推就棄牌。這種牌遇到 KK，光靠一張 A 就有機會反超。KK 全下能打掉這些 Ax，也就拿走了它們中 A 反超的機會。',
      '對 BTN，同一批棄牌裡多了 J5o、Q2o。只翻出一張 J 或 Q 都還輸 KK。這種牌如果願意在翻牌再投一點錢，開池方會很希望留著它。',
      '按組合數估算，UTG 推的時候，大盲棄掉的牌裡約六成帶 A。換成 BTN 推，大盲棄牌裡帶 A 的只剩三成左右。雖然大盲的棄牌率差不多，BTN 打掉的牌卻弱了許多。'
    ],chart:chart('KK 如果讓這幾手牌直接看到河牌，能分到多少？',()=>[
      ['UTG','A9o'],['UTG','ATo'],['BTN','J5o'],['BTN','Q2o']
    ].map(([p,h])=>[p+' 對 '+h,projected(againstKings(p,'F'),h)]),
      '大盲拿這四手加注後，遇到全下都會棄牌。牌名旁的位置指拿 KK 的開池方。')},
    {title:'把會棄牌的 A 先移開',paragraphs:[
      '拿 KK 跟大盲所有會棄掉的牌比，UTG 約有 78% 權益，BTN 約有 83%。換句話說，KK 全下讓大盲棄牌時，被打掉的牌面對 UTG 還有約 22% 權益，面對 BTN 則有約 17%。',
      '現在只從這批棄牌拿掉所有帶 A 的組合，其他牌的權重不動。兩邊重新算一次，KK 的權益都回到約 88%，原先的落差幾乎不見了。',
      '這個試算能看出，對手棄掉的牌原本有多少機會反超 KK。假如 KK 只平跟，後面還能向哪些牌拿價值，得看翻牌怎麼發、對手怎麼打。直接拿兩組權益的差乘上底池，算不出全下比平跟多賺多少。'
    ],chart:chart('KK 對大盲會棄掉的牌，拿掉帶 A 的組合再算一次',()=>[
      ...across('全部',p=>percent(againstKings(p,'F').eq)),
      ...across('去掉 A',p=>{
        const group=againstKings(p,'F');
        return equityWithout(group,group.kept.filter(k=>k.name.startsWith('A')).map(k=>k.name));
      })
    ],'只對會棄牌的那一段算攤牌權益，沒有把對手的其他行動重新求解。')},
    {title:'換個角度，自己推了還有哪些較弱的牌會跟注？',paragraphs:[
      '大盲拿 T9s，對 UTG 開池都平跟。換成 BTN 開池，約四分之三加到 6.3bb。光看牌力，可能會把這手跟 J5o 放在一起，覺得自己拿 KK 推就要把它趕走了。',
      '接著真的讓 BTN 推到 25bb。大盲跟注還要補 18.7bb，跟完底池有 51.5bb，需要約 36% 權益。這手 T9s 在大盲的解裡全部跟注。它要比的是 BTN 整個推的範圍，當然不會事先知道對手正好拿 KK。',
      '把 JTs、T9s、98s、87s、76s 放在一起，BTN 推的時候，這五手已經占大盲跟注全下的四分之一左右。換句話說，拿 KK 直接推，也能向這些同花連張拿價值。'
    ],chart:chart('固定開池方有 KK，大盲跟注全下的範圍裡這五手同花連張占多少？',()=>['UTG','HJ','CO','BTN'].map(p=>[
      p+' 開池',shareOf(againstKings(p,'C'),connections)
    ]),'只看大盲先做非全下 3bet，後來又跟注全下的牌。','call')},
    {title:'把中間四個位置補回來',paragraphs:[
      'UTG 拿 KK 全部直接推，BTN 拿 KK 全部跟注。沿路看過去，UTG+1 和 LJ 幾乎都推，HJ 開始留下約四成平跟，CO 則有八成多平跟。',
      '特別看 LJ 和 HJ。兩次都是開 2.1bb，遇到大盲加到 7.6bb。價格完全一樣，LJ 推多賺約 0.07bb，HJ 兩個動作只差約 0.001bb。',
      '這裡比較值得記的是，移到 HJ，KK 已經可以常常留在平跟。只差千分之一個大盲的地方，求解收斂誤差就可能影響排序，沒有必要把混合比例看得很精確。'
    ],chart:chart('面對大盲的非全下 3bet，開池方拿 KK 平跟的比例',()=>middle.map(p=>[
      p+' 對 '+price[p]+'bb',rate(opening(p),'C','KK')
    ]),'UTG+1 和 CO 遇到的尺寸也變了。只想固定價格比較位置，可以先看中間兩列。','call')},
    {title:'把 KK 換成 AA，哪些理由還成立？',paragraphs:[
      '拿 AA 的時候，自己先擋掉一半不同花 A。就算對手拿 A9o 看翻牌，來一張 A 也只是讓它拿到頂對，自己卻有暗三條。',
      '所以 AA 留住這些牌，承擔的風險比 KK 小很多。從 UTG 到 BTN，面對大盲這次加注，AA 六個位置都平跟。在 UTG，平跟甚至比推多賺約 1.22bb。',
      '遇到實際對手，拿 KK 先找兩個訊號。第一，他用哪些帶 A 的牌加注又棄牌？第二，他那些連一張高牌都不太有的組合，翻後還願不願意再下注？前者讓推更有保護的價值，後者會增加平跟的吸引力。'
    ],chart:chart('同一個位置，平跟比推多賺多少？',()=>['AA','KK'].flatMap(h=>across(h,p=>
      gap(opening(p),h,'C','RAI'))),'正數代表平跟賺得多，負數代表推賺得多。',null,'bb')}
  ],
  rule:'拿強牌面對再加注，先想推了哪些較弱牌會跟注。再把會棄掉的牌分成有機會反超、很難反超兩群，判斷哪些值得打掉，哪些更想留著。',
  transfer:'25bb，BTN 拿 KK，確定大盲常拿 T9s 加到 6.3bb。能因此斷定平跟比較好嗎？',
  resolution:'還要看 T9s 會不會跟注全下。在這個解裡，T9s 加到 6.3bb 以後會跟注全下。想知道平跟能額外留住哪些弱牌，就要找 J5o、Q2o 這類會 3bet、遇到全下卻棄牌的牌。'
};

const late=['CO','BTN'],premiums=['AA','KK','AKs','AKo'],light=['J5o','Q3o','Q4o'];
const second=(p,price='R6')=>'br-c17-BB-'+p+'-'+price;
const face=(p,action='R6')=>versus('c17-BB-'+p,'K6s',action);
const compare=(label,measure)=>late.map(p=>[p+' '+label,measure(p)]);
const cost=code=>{
  const n=nodes[second('CO',code)];
  const call=(code==='RAI'?n.depth:6)-2;
  return percent(call/(n.pot+call));
};

const six={
  slug:'opener-six',title:'17bb 都是補 4bb，K6s 為什麼在 CO 棄牌，到了 BTN 卻能跟？',
  aim:'固定 3bet 價格，從大盲多加的幾手弱牌看懂一手邊緣牌怎麼改變打法',
  tags:['17bb','CO','BTN','BB','3bet','跟注','底池賠率','權益實現'],
  focus:'K6s',
  nodeIds:[...late.map(p=>second(p)),...late.map(p=>second(p,'RAI')),
    'c17-BB-CO','c17-BB-BTN','c17-CO','c17-BTN'],
  focusByNode:{'c17-BB-CO':'A6o','c17-BB-BTN':'J5o'},
  holding:'Ks6s',
  intro:'8 人桌對稱碼量 17bb。CO 拿 K♠️6♠️ 開到 2bb，大盲加到 6bb，中間都棄牌。下一次換到 BTN 拿同一手牌，也開到 2bb，小盲棄牌，大盲又加到 6bb。',
  question:'底池一樣大，跟完都在位置上，對手也都剩 11bb。兩次如果都打算跟，在哪個位置容易跟得太多？',
  feedback:'CO 這一次很接近棄牌的邊界。先用兩種價格算一次，再把大盲拿來加注的 J5o、Q3o 和 Q4o 挑出來看。',
  sections:[
    {title:'第一個決定一樣，第二個卻分開了',paragraphs:[
      '先確認這兩個位置真的都會用 K6s 開到 2bb。CO 有四組都開，BTN 也是四組都開。兩個位置都很少需要考慮直接把這手牌推進去。',
      '看 EV，CO 開池比棄牌只多賺 0.026bb。再往下到 K5s，CO 就只剩一半左右會開。BTN 拿 K6s 開池卻還有約 0.11bb 的價值。',
      '現在讓大盲再加注。剛才放進去的 2bb 已經在底池裡，當下要重新比較跟、推或棄牌。翻前開了能獲利，並不保證遇到反擊還能繼續跟。'
    ],chart:chart('棄牌到 CO 或 BTN，K6s 開到 2bb 和直接推各比棄牌多賺多少？',()=>[
      ...compare('開 2bb',p=>gap('c17-'+p,'K6s','R2','F')),
      ...compare('開全下',p=>gap('c17-'+p,'K6s','RAI','F'))
    ],'兩邊最後都是用 2bb 開池。',['raise','raise','jam','jam'],'bb')},
    {title:'把加到 6bb 和直接推 17bb 分開',paragraphs:[
      '大盲加到 6bb，CO 拿 K6s 全部棄牌，BTN 卻全部平跟。只看範圍圖，這一格顏色完全不同，很容易以為差距很大。',
      '實際上，CO 跟注比棄牌少賺 0.008bb，BTN 跟注多賺 0.044bb。兩邊都很接近邊界，尤其前者還要留意求解收斂的誤差。',
      '如果大盲改成直接推 17bb，兩邊跟注全下都比棄牌少賺一個大盲左右。比起記清楚 K6s 面對加到 6bb 到底跟不跟，實戰中更重要的是別把兩個價格當成同一題。'
    ],chart:chart('大盲做出兩種 3bet，K6s 跟注比棄牌多賺多少？',()=>[
      ...compare('跟 6bb',p=>gap(second(p),'K6s','C','F')),
      ...compare('跟注全下',p=>gap(second(p,'RAI'),'K6s','C','F'))
    ],'都以當下棄牌為基準，前面兩列還有翻後決策，後面兩列直接攤牌。',null,'bb')},
    {title:'補 4bb 和補 15bb，差別還在跟完以後',paragraphs:[
      '大盲直接推，自己要補 15bb。跟完底池 35.5bb，需要約 42.25% 的攤牌權益。拿 K6s 去對兩個全下範圍估算，都只有約 40%。',
      '如果只加到 6bb，面前是 9.5bb，再補 4bb，底池變成 13.5bb。假如一路過牌到底，需要的權益約 29.63%。但兩個人都還有 11bb，對手可以在後面繼續下注。',
      '這會讓 K6s 有些牌明明還有機會追上去，卻得在河牌以前先放棄。想比較兩次再跟 4bb 划不划算，就得看跟注後哪些牌還有機會打到攤牌。'
    ],chart:chart('先算兩個價格，再看 K6s 碰到全下的攤牌權益',()=>[
      ['跟 6bb 門檻',cost('R6')],['跟注全下門檻',cost('RAI')],
      ...compare('對全下',p=>percent(face(p,'RAI').eq))
    ],'第一列假設後面不必再跟注。後兩列只用大盲直接推的組合估算，沒有把加到 6bb 的牌也放進去。')},
    {title:'大盲換成對 BTN，連 AA、KK、AK 加起來都更多',paragraphs:[
      '只留大盲加到 6bb 的牌，先找出 AA、KK 和 AK。遇到 CO，大盲拿 KK 和 AKs 都加到 6bb，AA 只加約 37%，AKo 一組都不加到這個尺寸。',
      '扣掉開池方的 K♠️，KK 剩三組，AKs 也剩三組，加上 AA 約 2.24 組，合計約 8.24 組。',
      '換成 BTN 開池，大盲拿 AA 約六成會加到 6bb，還有部分 AKo 也進來了。這三種強牌加起來約 11.33 組。光看多了幾組強牌，會以為 BTN 應該更常棄牌。'
    ],chart:chart('拿掉 K♠️ 和 6♠️，大盲加到 6bb 的範圍還有多少？',()=>[
      ...compare('全部',p=>+face(p).weight.toFixed(2)),
      ...compare('AA KK AK',p=>+face(p).kept.filter(k=>premiums.includes(k.name)).reduce((s,k)=>s+k.w,0).toFixed(2))
    ],'按加注頻率加權。後兩列已經包含在前兩列。',null,' 組')},
    {title:'再往下看，有三手不同花特別明顯',paragraphs:[
      'CO 開池，大盲拿 J5o 都平跟。換到 BTN，大盲有 18% 加到 6bb。就這一手不同花，十二組乘上 18%，已經多出 2.16 組。',
      '再加上 Q3o、Q4o。這三手加起來，大盲對 CO 只拿約 1.13 組來加，對 BTN 卻有 5.16 組。K♠️ 和 6♠️ 剛好一張都沒有擋掉。',
      '現在把這兩頭都除以大盲整個加注範圍。剛才 AA、KK、AK 雖然多出三組左右，占比反而變小。這三手弱牌從約 5% 增加到將近 14%。'
    ],chart:chart('開池方拿 K6s，大盲加到 6bb 的組合裡兩群牌各占多少？',()=>[
      ...compare('AA KK AK',p=>shareOf(face(p),premiums)),
      ...compare('三手弱牌',p=>shareOf(face(p),light))
    ],'後兩列只加總 J5o、Q3o、Q4o。中間其他的牌仍然留在分母。')},
    {title:'對手多加一些弱牌，也要看弱在哪裡',paragraphs:[
      'K6s 碰到 AKs，來 K 可能輸踢腳。這點很直覺。但是對手拿 A6o 呢？看起來也像一手想便宜偷到的牌，卻剛好壓著自己的 6。',
      '直接發到河牌，K6s 對 A6o 只有約 29% 權益，跟遇到 AKs 差不了多少。碰到 J5o 或 Q3o，K high 目前領先，兩張底牌也都有機會配到比較大的一對。',
      '這也是為什麼看對手拿弱牌加注，還可以再問一句。這些牌有沒有跟自己共用一張點數？真的配到對，誰的踢腳比較大？'
    ],chart:chart('K6s 對大盲這四手牌，直接攤牌的權益',()=>['AKs','A6o','J5o','Q3o'].map(h=>[
      '對 '+h,projected(face('BTN'),h)
    ]),'四手都出現在大盲對 BTN 加到 6bb 的範圍裡。')},
    {title:'如果大盲少用這三手牌加注呢？',paragraphs:[
      'K6s 對大盲加到 6bb 的整段範圍，坐 CO 估計有 40.8% 攤牌權益，坐 BTN 約 41.9%。兩個都高過剛才的 29.63%。記得，這個門檻假設後面不必再跟注。',
      '現在先拿掉 J5o。大盲對 CO 本來就不這樣加，CO 的權益不動。BTN 的權益卻降到約 40.5%，已經略低於 CO。',
      '把 Q3o 和 Q4o 也拿掉，差距再拉開一點。這個測試只告訴我們 K6s 在哪一邊更依賴這幾手牌。對手真的改了策略，跟注的 EV 還得連翻後一起重算。'
    ],chart:chart('K6s 對大盲加到 6bb 的範圍，拿掉三手牌再算一次',()=>[
      ...compare('原範圍',p=>percent(face(p).eq)),...compare('去掉三手',p=>equityWithout(face(p),light))
    ],'留下的牌沿用原本的頻率。這裡比較的是攤牌權益，前面跟注只差幾百分之一個大盲的是 EV。')},
    {title:'最後真的發一張有 6 的翻牌',paragraphs:[
      'BTN 拿 K♠️6♠️ 跟到 6bb，翻出 6❤️4🔷2☘️。這已經是頂對。面對 A🔷6☘️，踢腳落後，攤牌權益只剩約 14%。如果大盲換成 J🔷5☘️，他還能靠 J 中更大的對子，或靠 3 做成順子。不過 K6 仍有約 71% 權益。',
      '把 6❤️ 換成 K❤️。對手還是那手 A🔷6☘️，現在連一對都沒有。K♠️6♠️ 對它的權益就回到約 87%。同一手牌翻到兩種頂對，能安心繼續打的程度差很多。',
      '實戰遇到很少拿 J5o、Q3o 這類牌再加注的大盲，K6s 這種剛好站在跟注邊緣的牌，就值得優先重新檢查。尤其別把對手曾經拿 A6o 加注，直接解讀成拿 K6s 就能放寬跟注。'
    ],chart:chart('固定 BTN 拿 K♠️6♠️，比較兩種頂對的攤牌權益',()=>['6h4d2c','Kh4d2c'].flatMap(b=>
      ['Ad6c','Jd5c'].map(h=>[b[0]+'42 對 '+h[0]+h[2],showdown(b,'Ks6s',h)])),
      '只固定雙方的兩張底牌和翻牌，算完 990 種轉河牌。沒有假設大盲會拿這兩手牌下注。')}
  ],
  rule:'碰到同一個再加注尺寸，先算跟注成本，再看對手的強牌占比和最弱那批牌的點數。碰到跟注和棄牌 EV 很接近的牌，翻後哪一張頂對比較穩，也值得一起考慮。',
  transfer:'17bb，BTN 開 2bb。大盲拿 J5o 加到 6bb，代表他直接推 17bb 的範圍裡也有 J5o 嗎？',
  resolution:'這裡 J5o 約 82% 平跟，18% 加到 6bb，沒有直接推。面對全下要重新看那一條線的範圍，K6s 仍然棄牌。'
};

export const bigBlindReturns=[kings,six];
