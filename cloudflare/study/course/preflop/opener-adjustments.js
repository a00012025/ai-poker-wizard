import {unit,grid,figure} from './evidence.js';
import nodes from '../../data.js';
import {opposition} from '../../opposition.js';
import {comparison} from '../../lesson-comparison.js';

function buttonFacingFourBet(){
  const small=opposition(nodes['d50-CO-BTN-4'],'AKs');
  const shove=opposition(nodes['d50-CO-BTN-4jam'],'AKs');
  const actions=[small.find(a=>a.code==='C'),small.find(a=>a.code==='RAI'),shove.find(a=>a.code==='C')];
  return ['KQo','AJo','AQo','A7s–A5s'].map(label=>{
    const hands=label==='A7s–A5s'?['A7s','A6s','A5s']:[label];
    return [label,actions.map(({kept})=>+kept.reduce((sum,h)=>sum+(hands.includes(h.name)?h.w:0),0).toFixed(3))];
  });
}

export const openerAdjustments=unit('core-threebet',[
  {
    id:'core-defence-opener-six',sources:'core-defence-opener-kings',
    title:'大盲 3bet，從 K6s 到 KK，哪些牌值得留到翻後？',
    intro:'對稱碼量 17bb。你在 CO 拿 K♠️6♠️ 開到 2bb，棄牌到大盲，他加到 6bb。CO 的 K6s 這次棄牌。換到 BTN，還是開到 2bb、遇到 6bb，卻每次都跟。兩次都有位置，跟注價格也相同，先找出大盲多加了哪些牌。',
    focus:'K6s',holding:'Ks6s',
    sections:[
      {title:'多出來的牌裡，AA、KK、AK 居然也變多了',paragraphs:[
        '大盲把範圍分成平跟、加到 6bb 和直接全下。先看加到 6bb 的部分。對 CO，大盲拿 KK 和 AKs 都用這個尺寸，AA 用約 37%，AKo 則一次也沒用。',
        '你手上有一張 K，KK 剩三組，AKs 也剩三組，加上 AA 約 2.24 組，一共 8.24 組。換成 BTN 開池，大盲把更多 AA 和部分 AKo 也放進來，強牌增加到約 11.33 組。',
        '不過大盲的整個加注範圍也從約 23 組增加到 38 組。相除之後，遇到這些強牌的機會反而從約 36% 降到 30%。'
      ],range:grid('大盲面對 2bb 開池，先看 AA、AKo，再看 J5o','AA',{'CO 開池':'c17-BB-CO','BTN 開池':'c17-BB-BTN'}),
        chart:figure('core-defence-opener-six',3,'先扣掉手上的 K♠️6♠️，再乘上大盲加到 6bb 的頻率。增加得最多的是 AA、KK、AK 以外的牌。',1)},
      {title:'大盲用 A6o 和 J5o 加注，哪一手比較好應付？',paragraphs:[
        '對 CO，J5o 都平跟。對 BTN，十二組裡約 18% 會加到 6bb，單這一手就多了 2.16 組。把 Q3o、Q4o 一起算進來，這三手從約 1.13 組增到 5.16 組。',
        '想像翻牌 6❤️4🔷2☘️。你拿到頂對，對 J🔷5☘️ 約有 71% equity。換成對方拿 A🔷6☘️，你就只剩約 14%。同樣是大盲拿來加注的弱牌，遇到 A6o 時，中一張 6 反而容易讓你多跟注一兩次。',
        '再把 6❤️ 換成 K❤️，對手還是 A🔷6☘️。這次他連一對都沒有，你的 equity 回到約 87%。遇到喜歡拿弱牌加注的玩家，先分清楚他常拿哪些點數。'
      ],chart:figure('core-defence-opener-six',7,'兩種頂對都用 K♠️6♠️，翻牌只換最高的那張。圖中固定大盲拿 A🔷6☘️ 或 J🔷5☘️，發完所有轉河組合。',1)},
      {title:'跟注還有多少優勢？',paragraphs:[
        '再補 4bb，跟完底池 13.5bb。假設能免費攤牌，只要 29.6% equity 就能打平。K6s 對兩邊加到 6bb 的範圍都超過四成，問題是雙方還有 11bb，大盲能在翻後繼續施壓。',
        '實際平跟，CO 比棄牌少賺 0.008bb，BTN 多賺 0.044bb。兩邊都很接近邊界。如果大盲直接推 17bb，就要補 15bb 爭 35.5bb，門檻升到 42.3%。K6s 對兩個全下範圍都只有約四成，這次跟注都會少賺約 1bb。'
      ],range:grid('開池者拿 K6s，先比兩桌遇到 6bb，再看直接全下','K6s',{'CO 對 6bb':'br-c17-BB-CO-R6','BTN 對 6bb':'br-c17-BB-BTN-R6','CO 對 17bb':'br-c17-BB-CO-RAI','BTN 對 17bb':'br-c17-BB-BTN-RAI'}),
        chart:figure('core-defence-opener-six',1,'實戰優先把兩種價格分清楚。對 6bb 的選擇在邊界，對 17bb 就有明顯差距。',1)},
      {title:'拿到 KK，還要在意他拿 J5o 加注嗎？',paragraphs:[
        '加深到 25bb。UTG 開 2.1bb，大盲加到 7.5bb。換成 BTN 開一樣的尺寸，大盲加到 6.3bb。兩次都先扣掉自己的 KK，再估計推回去的結果。大盲約有 42% 和 43% 棄牌，被跟注時 KK 也都有約 64% equity。',
        '先找棄牌裡的 A。對 UTG，大盲會拿部分 A9o 加到 7.5bb，再棄給全下。對 BTN，A9o 一開始就推完了，改成 J5o、Q2o 這些牌用 6.3bb 加注再棄牌。',
        'A9o 只中一張 A 就有機會反超 KK。J5o 只中一張 J 卻可能再跟注你一次。即使能打掉一樣多的牌，KK 更想打掉的是 A9o，反而希望 J5o 留下來。'
      ],range:grid('25bb，換開池位置，觀察大盲的 A9o 和 J5o','A9o',{'UTG 開池':'c25-BB-UTG','BTN 開池':'c25-BB-BTN'},1)},
      {title:'同一個位置，把 KK 換成 AA',paragraphs:[
        'UTG 的 KK 推比平跟多賺 0.037bb，到了 BTN 卻是平跟多賺 0.572bb。除了對手會棄掉的牌不同，現在推能直接贏下的底池也從 11.1bb 減到 9.9bb。',
        '拿 AA 就不用怕 A9o 中 A。大盲中頂對，你還有暗三條。從 UTG 到 BTN，這六個位置的 AA 都選擇平跟，連 UTG 平跟都比全下多賺 1.216bb。'
      ],range:grid('開池者拿 KK，先看 UTG 的 4bet，再換到 BTN','KK',{'UTG 對 7.5bb':'br-c25-BB-UTG-R7.5','BTN 對 6.3bb':'br-c25-BB-BTN-R6.3'}),
        chart:figure('core-defence-opener-kings',7,'往右表示平跟較好。AA 和 KK 都領先很多，差別在讓弱 Ax 看翻牌需要承擔多少風險。',1)},
    ],
    rule:'遇到大盲 3bet，先按尺寸找出他會拿哪些弱牌加注。自己在跟注邊界時，檢查中對會不會輸踢腳。拿到大對子，再分辨哪些牌值得現在打掉，哪些牌留到翻後還能拿價值。'
  },
  {
    id:'core-field-return-jack',sources:'core-field-return-queen deep-reply-blind-six',
    title:'UTG 面對後位 3bet，對手加得更少，為什麼反而能跟更多？',
    intro:'30bb，UTG 拿 A♠️J🔷 開到 2.1bb。UTG+1 加到 6.3bb，後面都棄牌，AJo 跟注會虧。換成 BTN 加到一樣的 6.3bb，AJo 卻每次都跟。很容易猜是 BTN 會拿更多牌 3bet。打開兩個範圍就會發現，光看加到 6.3bb 的頻率，方向剛好相反。',
    focus:'AJo',holding:'AsJd',
    sections:[
      {title:'BTN 少加注的牌去了哪裡？',paragraphs:[
        'UTG+1 約 5.1% 加到 6.3bb，移到 LJ、HJ、CO 一路下降，到了 BTN 只剩 4.2%。另一邊，平跟卻從大約 4% 增加到將近 15%。',
        'UTG+1 平跟，身後還有六家可以一起跟，或再加注。BTN 平跟，只剩兩盲還沒行動，而且進了翻牌一定有位置。有些在前面想先加注的牌，移到 BTN 平跟就很賺。',
        '例如 AQo，UTG+1 約 73% 加注、其餘平跟。到了 BTN 剛好反過來，約 78% 平跟。在 6.3bb 的範圍裡，原本壓著 AJo 的 AQo 少了很多。'
      ],range:grid('UTG 開池，比較不同位置如何分配 AQo、ATo','AQo',{'UTG+1':'d30-UTG-UTG+1-2',LJ:'d30-UTG-LJ-2',HJ:'d30-UTG-HJ-2',CO:'d30-UTG-CO-2',BTN:'d30-UTG-BTN-2'})},
      {title:'AJo 最希望遇到哪一手不同花 A？',paragraphs:[
        '先看 ATo。UTG+1 每次棄牌，BTN 卻一半平跟、一半加到 6.3bb。拿掉手上的一張 A，還有九組 ATo，其中約 4.5 組會這樣加注。AQo 同樣剩九組，卻只有約兩組加注。',
        '翻牌 A❤️8☘️3🔷，你拿 AJ，對方可能拿 AT 下注拿價值。輪到 AQ 時，換你可能多跟注一兩次。對方把哪些 Ax 留在 3bet 範圍，會直接改變這一張 A 對你的價值。',
        '現在看 UTG 的回應。AJo 從每次棄牌，到對 CO 跟約 65%，對 BTN 每次都跟。真正值得先記的是不要對 UTG+1 跟太多，每次跟少賺 0.224bb。至於對 HJ、CO、BTN，平跟和棄牌最多只差 0.012bb。'
      ],chart:figure('core-field-return-jack',5,'同樣要再補 4.2bb。負值是跟注不如棄牌，後三個位置都接近零。',1,'UTG 的 AJo 面對 6.3bb，平跟比棄牌多賺多少？'),
        range:grid('輪回 UTG，換 AJo、ATo、AQo 看誰有理由繼續','AJo',{'對 UTG+1':'d30-UTG-UTG+1-3','對 HJ':'d30-UTG-HJ-3','對 CO':'d30-UTG-CO-3','對 BTN':'d30-UTG-BTN-3'},2)},
      {title:'深到 100bb，邊界往上移到 AQo',explains:['core-field-return-queen'],paragraphs:[
        'UTG 開 2.3bb，對手加到 8bb。面對 UTG+1，AQo 約 75% 棄牌。面對 BTN，棄牌只剩 19%，多出來的牌分到平跟和加到 21bb。',
        '再比較同花與踢腳。面對 UTG+1，AQs 平跟比棄牌多賺 1.593bb，KQo 卻少賺 0.812bb。到了 BTN，AQs 仍多賺約 1.79bb，KQo 仍少賺約 0.31bb。變動最大的是夾在中間、兩種打法原本就差不多的 AQo。'
      ],chart:figure('core-field-return-queen',0,'兩家跟完各剩 92bb，UTG 翻後得先行動。AQo 的棄牌率沿著位置下降，別把同一條規律套到每一手牌。')},
      {title:'AQo 面對 21bb，幾乎都跟的一家反而剩最少組',paragraphs:[
        '接著把視角轉到原本 3bet 的人。UTG 再加到 21bb，UTG+1 拿 AQo 平跟約 27%，BTN 卻跟約 97%。到底誰把更多 AQo 帶到翻牌？',
        'UTG+1 第一次加到 8bb 時有約 6.79 組 AQo，乘上 27%，還有約 1.84 組。BTN 原本只有 1.44 組，幾乎都跟也只剩約 1.39 組。要估翻牌 A 高時，對方會有多少頂對，兩次決定都要算。'
      ],chart:figure('core-field-return-queen',6,'未扣掉 UTG 的兩張手牌。LJ 平跟的比例還不到四成，最後留下的 AQo 反而最多。')},
      {title:'開池者有位置時，哪些牌更能實現 equity？',explains:['deep-reply-blind-six'],paragraphs:[
        '還是 100bb，這次 UTG 棄牌，UTG+1 開到 2.3bb，小盲加到 11bb，大盲棄牌。補 8.7bb，底池 24bb。K9s 對小盲的範圍有約 37% equity，65s 只有約 34%。實際值得跟的是 65s。',
        '拿 K9s，扣掉自己手上的 K，小盲還有約九組 AK、四組 KQ。翻牌中 K，有位置也得擔心踢腳。拿 65s，翻出 8♠️7🔷2☘️，可以靠雙頭順跟注，對方過牌也能自己決定要不要下注。兩手都要再打 89bb，能贏大底池的牌面長什麼樣子，比現在誰的高張大更有用。'
      ],chart:figure('deep-reply-blind-six',2,'「過牌到底」只用攤牌 equity 算底池分配。「原解跟注」還包含後續各街的下注決策。')},
    ],
    rule:'面對同樣的 3bet，先查對手把哪些較強的牌改成平跟，又拿哪些較弱的牌補進來。再用自己的踢腳找出受影響最大的那一段。判斷翻後還有幾組，記得乘回第一次加注的頻率。'
  },
  {
    id:'core-field-return-five',sources:'deep-five-king-nine deep-button-qj',
    title:'對手更常棄牌，為什麼 UTG 的 A5s 反而不推了？',
    intro:'UTG 拿 A🔷5🔷 開到 2.3bb，BTN 3bet，兩盲棄牌。40bb，BTN 加到 6.8bb，A5s 約 95% 直接推。50bb，BTN 只多加了 0.1bb，A5s 卻每次都跟。去看 BTN 遇到全下的回應，50bb 的棄牌率還比較高。哪一筆帳還沒算進去？',
    focus:'A5s',holding:'Ad5d',
    sections:[
      {title:'先找到直接推最想打掉的牌',paragraphs:[
        '從 25bb 看起。BTN 加到 6.1bb，UTG 推 25bb。BTN 拿 AQo 跟注比棄牌多賺 1.34bb。換到 30bb，AQo 已經接近打平。40bb 再跟，會少賺約 2.72bb。',
        'A5s 手上有一張 A，先把 AA 從六組減成三組，AK 從十六組減成十二組。剩下的 AQo 有九組。如果 BTN 先拿其中一些 3bet，再棄給全下，等於打掉原本跟你一起中 A 就會贏踢腳的牌。',
        '這也是為什麼 A5s 在 25、30、35、40bb 都很常直接推。值得留意的是，在這四桌全下比平跟多賺的 EV 其實都不到 0.03bb。'
      ],chart:figure('core-field-return-five',1,'同一手 AQo，從願意跟注變成明確應該棄牌。這裡比較的是 BTN 已經 3bet、再遇到 UTG 全下的決定。',1)},
      {title:'多冒 10bb 風險，可以多拿到多少底池？',paragraphs:[
        '40bb 這桌推，還要放 37.7bb。BTN 棄牌，直接贏下開池的 2.3bb、對方的 6.8bb 和盲注前注 2.5bb，合計 11.6bb。50bb 這桌要再放 47.7bb，直接能贏的卻只增加到 11.7bb。',
        'BTN 對整段全下範圍的棄牌率，從約 54% 增加到 57%。這還不是拿 A5s 時的精確數字。先扣掉手牌，有些原本會跟的強 Ax 變少，也有些會棄的 AQo 變少。',
        '回到完整的解。40bb 推比平跟多賺 0.014bb，50bb 卻少賺 0.338bb。這時多打掉幾手牌，已經不足以補償全下的風險和放棄平跟的代價。'
      ],chart:figure('core-field-return-five',2,'每桌都以平跟為基準。40bb 時直接推和平跟的 EV 還很接近，到了 50bb，直接推已經連棄牌都比不上。',1),
        range:grid('UTG 推回去，BTN 的 AQo 和 AKo 哪一手會棄？','AQo',{'25bb':'br-d25-UTG-BTN-2-R6.1-F-F-RAI','30bb':'d30-UTG-BTN-4jam','40bb':'br-d40-UTG-BTN-2-R6.8-F-F-RAI','50bb':'d50-UTG-BTN-4jam'},2)},
      {title:'50bb 多了一個 4bet 尺寸',paragraphs:[
        '40bb 面對 6.8bb，這組解只有棄牌、平跟或全下。換到 50bb，UTG 可以再加到 16bb。AA 約 96% 用這個尺寸，KK 約 90%。A5s 也能這樣打嗎？',
        '加到 16bb，BTN 拿 AQo 約 98% 跟注，剛才全下能打掉的牌現在留下來了。不過你只多放 13.7bb。被跟注，還有 34bb 後手。翻牌 8🔷4🔷3☘️，有最大同花聽牌還有卡順，即使沒位置也有機會繼續下注。',
        'UTG 的 A5s 加到 16bb 比棄牌多賺 0.206bb，平跟還多賺 0.025bb。再往後到 60、80、100bb，留下後手的 4bet 才開始增加，分別約 15%、29%、38%。'
      ],range:grid('UTG 面對 BTN 的 3bet，A5s 從哪裡開始改用非全下 4bet？','A5s',{'40bb':'br-d40-UTG-BTN-2-R6.8-F-F','50bb':'d50-UTG-BTN-3','60bb':'br-d60-UTG-BTN-2-R7.5-F-F','80bb':'d80-UTG-BTN-3','100bb':'br-d100-UTG-BTN-2-R8-F-F'},1)},
      {title:'換成 K9s，對方少推反而容易遇到強牌',paragraphs:[
        'UTG+1 開池，BTN 3bet。60bb，K9s 約三分之一再加到 16.9bb。100bb 面對 8bb，K9s 卻不再加到 21bb。把 BTN 的回應打開找 AKo。60bb 他拿 AKo 約 63% 直接推，100bb 卻有約 97% 平跟。',
        'KK 也一樣。60bb 面對 4bet 每次推，100bb 有六成以上平跟。你少遇到 5bet，卻更常在 4bet pot 中 K 以後遇到 AK 或 KK。這時對 K9s 而言，平跟 3bet 留在小一點的底池有它的好處。'
      ],range:grid('UTG+1 再加注，BTN 怎麼處理 AKo 和 KK？','AKo',{'60bb 對 16.9bb':'br-d60-UTG+1-BTN-2-R7.5-F-F-R16.9','100bb 對 21bb':'br-d100-UTG+1-BTN-2-R8-F-F-R21'})},
      {title:'有位置，值得拿來全下的反而可能是不同花牌',explains:['deep-button-qj'],paragraphs:[
        '80bb，BTN 開到 2.3bb，大盲加到 10.2bb。QJo 約四成全下，QJs 卻全都平跟。兩手推完，大盲估計都會跟約 32%。最大的差異出在平跟。',
        'QJo 平跟或推都比棄牌多賺 0.246bb。QJs 平跟能多賺約 2.32bb，推則少拿約 0.23bb。實戰若只記得 Q 和 J 能擋到強牌，就可能連這手適合打翻後的牌也拿去全下。'
      ],chart:figure('deep-button-qj',3,'同樣拿到兩張大牌，跟注後能實現的 equity 越多，放棄平跟的代價也越高。')},
    ],
    rule:'用弱牌 4bet 前，先算多冒多少風險，再查會打掉哪些較強的牌。對手少推時，別忘了找出哪些強牌改成平跟。最後把自己平跟 3bet 原本能賺的 EV 算進去。'
  },
  {
    id:'core-defence-four-ak',sources:'deep-button-aq deep-reply-button-aq',
    title:'CO 的 AK 該 4bet 多大？把 BTN 的 KQ 和 AQ 放回來看',
    intro:'50bb，CO 開到 2.3bb，BTN 加到 6.9bb，兩盲棄牌。你拿 A♠️K🔷，選擇推 50bb。換成 A♠️K♠️，解裡卻每次都加到 15bb。兩手都能擋到 AA、KK，也都希望遇到較弱的 A 或 K。為什麼只換一張花色，尺寸就不一樣了？',
    focus:'AKo',holding:'AsKd',nodeIds:['d50-CO-BTN-3','d50-CO-BTN-4','d50-CO-BTN-4jam','d80-CO-BTN-3'],
    sections:[
      {title:'從兩手都推，到 AA、KK 和 AKs 一起加到 15bb',paragraphs:[
        '先看 30bb 和 40bb，BTN 分別加到 6.3bb 和 6.9bb。在這兩桌，CO 要再加注就得全下。AKs、AKo 都推，兩者都明顯比平跟好。',
        '到了 50bb，CO 多了 15bb 這個選項。AA、KK、AKs 全部加到 15bb，JJ、TT 和 AKo 卻以全下為主。現在換到 BTN，拿原本願意加到 6.9bb 的牌，逐一試試能不能繼續。'
      ],range:grid('CO 開池，兩盲棄牌，面對 BTN 的 3bet','AKo',{'30bb':'d30-CO-BTN-3','40bb':'br-d40-CO-BTN-2-R6.9-F-F','50bb':'d50-CO-BTN-3','80bb':'d80-CO-BTN-3'},1)},
      {title:'拿 AK，最想留下的是哪一批牌？',paragraphs:[
        '先看 KQo。CO 加到 15bb，BTN 再補 8.1bb 就能看翻牌，每次都跟。CO 直接推 50bb，BTN 要再補 43.1bb，這次就全部棄牌。翻牌如果是 K❤️8🔷3☘️，CO 原本有機會向頂對拿價值。',
        'AJo 也每次跟到 15bb，面對全下卻還有約 46% 跟。扣掉 CO 手上的 A 和 K，加到 15bb 可以留下約 3.44 組 KQo 和 4.03 組 AJo。直接推，這兩手加起來只剩約 1.84 組 AJo 會跟。',
        '再看 BTN 會拿哪些較弱的 A 反推。AQo 面對 15bb 有一半會推，可是他第一次只有 1.2% 會拿 AQo 加到 6.9bb。扣掉一張 A，剩下九組 AQo，真正會反推的只有 9 × 1.2% × 50% ＝ 0.054 組。',
        '往下找到 A7s、A6s 和 A5s。CO 直接推，這三手都棄牌。改成加到 15bb，卻有約 2.4 組會推回來。拿 AK 選尺寸，先找能留下多少踢腳輸你的牌。除了翻後中同一對可以繼續拿價值，有些牌翻前就願意跟你打光。'
      ],range:grid('CO 用兩個尺寸 4bet，BTN 拿哪些牌繼續？','KQo',{'加到 15bb':'d50-CO-BTN-4','直接推 50bb':'d50-CO-BTN-4jam'}),
        comparison:comparison('CO 拿 AKs，BTN 先加到 6.9bb 以後還有幾組牌繼續？',
          ['BTN','跟到 15bb','對 15bb 反推','跟 50bb'],buttonFacingFourBet,
          '前兩欄是 CO 加到 15bb 後的兩種回應，最後一欄是 CO 直接推。表中四捨五入到小數第一位，每手都已扣掉 CO 的兩張底牌。',
          {after:2,unit:'組',columnColors:['call','jam','call']})},
      {title:'同花在哪一個選項增加的 EV 比較多？',paragraphs:[
        '拿 AKo，加到 15bb 和推 50bb 只差 0.029bb。換成 AKs，兩個選項都更賺，加到 15bb 增加約 1.19bb，全下增加約 1.01bb。原本略偏好全下，現在改成加到 15bb 更好。',
        '兩家各剩 35bb，底池 32.5bb。翻牌 Q♠️7♠️2🔷，BTN 拿 KQo 已經中頂對。A♠️K♠️ 還有最大同花聽牌，可以繼續施壓，也有機會跟注對方的全下。A♠️K🔷 想成花卻得連續兩張黑桃。',
        '加深到 80bb，BTN 加到 8bb，CO 可以加到 21bb。AKo 全下只剩約 38%，兩種加注的 EV 只差 0.001bb。AKs 加到 21bb 的優勢卻擴大到約半個大盲。'
      ],chart:figure('core-defence-four-ak',1,'50bb 比較 15bb 和全下，80bb 比較 21bb 和全下。正數代表保留翻後決策的尺寸比較賺。',1)},
      {title:'換你拿 AQo，對手只往前挪一個位置',explains:['deep-button-aq'],paragraphs:[
        '把有效籌碼固定在 60bb。你在 BTN 拿 AQo 加到 7.5bb，其他人棄牌，開池方推 60bb。要補 52.5bb 爭 122.5bb，需要約 42.9% equity。對 CO 跟注多賺約 3.12bb，對 HJ 卻少賺約 1.16bb。',
        '差別在開池方還會拿什麼推。先不扣 BTN 手上的牌，CO 有約 9.42 組 AKo 和 4.62 組 AQo 直接推，HJ 則有 6.82 組 AKo，沒有 AQo。遇到同樣的 AQ，至少常有平分的機會。只數會壓制自己的 AK，有可能連方向都判斷錯。',
        '再換成 AQs，對 HJ 也能跟了。從跟注的 EV 反推，這桌面對 HJ 的 AQo 約有 41.9% equity，AQs 約 44.9%，剛好分居門檻兩側。'
      ],chart:figure('deep-button-aq',2,'兩桌補的籌碼完全相同。看到 60bb 不能直接決定跟不跟，還要知道是誰推的。',1)},
      {title:'再換成 LJ，50bb 能跟的 AQs 到 60bb 也會棄牌',explains:['deep-reply-button-aq'],paragraphs:[
        'LJ 開到 2.3bb，BTN 拿 AQs 3bet，遇到全下。50bb 跟注還能多賺約 1.49bb，60bb 跟注卻比棄牌少賺約 6.27bb。兩邊打平門檻只差不到 1%，哪幾手牌變了？',
        '扣掉 AQs 的阻擋，LJ 拿 A4s、A5s 推的組數，從合計約 3.15 組縮到不到半組。TT 也從約兩組降到 0.24 組。AKo 則還有將近六組。被你壓制的同花 A 和能靠兩張高牌追的中對子都少了，能跟下去的理由也就少了。'
      ],chart:figure('deep-reply-button-aq',3,'比較的是每手牌先開池、再選擇全下的組數。AQs 在手，對手的 A4s、A5s 各最多剩三組。')},
    ],
    rule:'選 4bet 尺寸時，把較弱的同點數手牌分成只跟小尺寸、會主動再推、連全下都跟三類。換到跟注的一方，先算價格，再看能贏過的那一類還剩幾組。'
  },
  {
    id:'deep-five-tens',sources:'deep-five-seven-five deep-five-return-suited deep-five-return-low',
    title:'100bb 的 4bet 詐唬，擋到更多強牌就該更常加注嗎？',
    intro:'BTN 開到 2.3bb，小盲加到 10.5bb，大盲棄牌。你準備用一部分牌再加到 23.1bb。先拿 KTo 和 QTo 比。K 能擋到 KK 和 AK，Q 能擋到 QQ 和 AQ。哪一張對你更有幫助，得先看小盲遇到這次 4bet 之後會怎麼打。',
    focus:'KTo',holding:'KsTd',
    sections:[
      {title:'先看小盲會全下的牌，再決定想擋哪一張',explains:['deep-five-tens'],paragraphs:[
        '小盲拿 KK、AKo 每次都推 100bb。換成 QQ，約 63% 全下。再到 AQo、AQs，兩手卻每次都只跟到 23.1bb。所以擋到一組 AK 和擋到一組 AQ，少遇到的行動不同。',
        '把小盲先加到 10.5bb、再推 100bb 的頻率乘起來。BTN 拿 KTo，估計擋掉約 7.61 組全下。改成 QTo，只擋掉約 2.68 組。如果只想少遇到全下，這裡的 K 比 Q 好用。'
      ],range:grid('小盲面對 23.1bb，先比較 AKo 與 AQo','AKo',{'小盲的回應':'br-d100-BTN-SB-2-R10.5-F-R23.1'})},
      {title:'少遇到全下，多出來的是棄牌還是平跟？',paragraphs:[
        'BTN 拿 KTo，小盲大約 16% 直接推。換成 QTo，小盲約 19% 推。不過兩次的棄牌率都在 25% 左右，真正差得比較多的是平跟。',
        'KTo 和 QTo 都有約 14% 會加到 23.1bb，這個動作和棄牌的 EV 只差 0.001bb 左右。回到平跟 3bet，KTo 約 37% 會跟，QTo 只有 23%。K 的好處也反映在另一個選項。'
      ],chart:figure('deep-five-tens',2,'先移除 BTN 的底牌，再以小盲原來的組合和行動頻率估算。能擋到全下，不代表更常直接贏下底池。')},
      {title:'換成 A5o，為什麼反而選 75s？',paragraphs:[
        '一樣加到 23.1bb。拿 A5o，小盲估計棄約 28%。拿 75s，約 27%。只看小盲跟注後的攤牌 equity，A5o 也有約 43%，比 75s 的 35% 高。回頭看 BTN 的解，A5o 每次棄牌，75s 約 22% 會再加注。',
        '小盲跟注，底池 48.2bb，兩家還有 76.9bb。翻牌 8♠️6🔷2♠️，你拿 7♠️5♠️，有雙頭順和同花聽牌。換成 A♠️5❤️，還只剩 A 高和後門機會。翻牌如果是 A 高，對方的 AQ 都在平跟範圍，A5o 中頂對一樣會遇到壓力。',
        '這兩種牌面說明可玩性的差別。實際把所有後續結果算完，A5o 再加注比棄牌少賺 0.179bb。75s 再加注比棄牌多賺 0.003bb，平跟多賺 0.006bb。兩者都接近打平，實戰沒必要為了拿 75s 詐唬，放棄大部分原本的平跟。'
      ],range:grid('回到 BTN，先找 A5o，再看 75s 和 KTo','75s',{'面對 10.5bb':'br-d100-BTN-SB-2-R10.5-F'}),
        chart:figure('deep-five-seven-five',4,'用相同的棄牌基準比較。A5o 的 4bet 雖然比平跟好，兩個選擇卻都不如棄牌。',2)},
      {title:'已經 4bet，被加到 40bb 可以再跟嗎？',paragraphs:[
        '小盲有約 2.4% 再加到 40bb。BTN 補 16.9bb，跟完底池 82bb，各剩 60bb。光看價格，分到約 21% 就能收回這次跟注。問題是小盲翻牌一推，剩下的 60bb 還要不要跟？',
        'KTo、QTo 在這裡都棄牌。75s 約有兩成平跟，跟注的 EV 卻比棄牌低約 0.03bb。這種少見的行動，頻率和 EV 的落差可能受到收斂誤差影響。小盲如果改成直接推，這三手再跟就都要虧超過 13bb。'
      ],range:grid('小盲的兩種 5bet，哪些曾經值得 4bet 的牌不能再跟？','75s',{'加到 40bb':'deep5-d100-BTN-SB-R40','推 100bb':'deep5-d100-BTN-SB-RAI'})},
      {title:'兩手 AQ 都只剩 0.72 組，哪一手能跟注全下？',explains:['deep-five-return-suited'],paragraphs:[
        'BTN 的 AQo 十二組，約 6% 加到 23.1bb。AQs 四組，約 18% 加到同一個尺寸。兩手各有 0.72 組走到這一步。遇到小盲加到 40bb，兩手都會跟。',
        '換成面對全下，還要補 76.9bb 爭 202bb，需要約 38.1% equity。AQo 從跟注 EV 反推只有約 37.8%，AQs 則有約 41%。兩者扣掉的小盲全下組數幾乎相同，這一點花色差異卻足以讓 AQs 跟、AQo 棄。'
      ],chart:figure('deep-five-return-suited',1,'要投入的籌碼越多，equity 即使只差一點，EV 也可能差好幾個大盲。')},
    ],
    rule:'拿阻擋牌 4bet，先分清楚擋到的是對手的全下、跟注還是棄牌。少碰到全下，卻多碰到跟注時，就要比較這手牌打 4bet pot 的能力，以及原本平跟 3bet 能賺多少。'
  },
]);
