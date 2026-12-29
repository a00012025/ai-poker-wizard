import {reportExample} from './short-report-study.js';
import nodes from '../../data.js';
import {reportFor} from '../../links.js';
import {distribution} from '../../report-outliers.js';
import {chart} from '../../lesson-chart.js';
import {handCombos,gap} from '../../frequency.js';
import {classes,classSize} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';

const opener='LJ',earlier='UTG+1';
const setup=(defender,role,family)=>({depth:20,pot:'3bet',opener,defender,role,family,spread:'matched'});
const draws=setup('HJ','ip','jack'),top=setup('CO','oop','king'),trace=setup('BTN','ip','pairHigh');
const kicker=setup('SB','oop','broad'),nines=setup('BB','oop','aceDry');
const caller=m=>'d20-'+m.opener+'-'+m.defender+'-3';
const raiser=m=>nodes[caller(m)].parent;
const ids=m=>[caller(m),raiser(m)];
const round=(n,d=2)=>+n.toFixed(d);
const report=m=>reportFor(caller(m));
const boards=m=>distribution(report(m),m.role,m.family,m.spread);
const larger=x=>round(x.bet-x.small);
const earlierAt=m=>({...m,opener:earlier});

// The last flat and the last raise are different conditional samples.
// The optional live count removes only the public cards or the stated blocker.
function kept(m,hand,live=classSize(hand)){
  const n=nodes[caller(m)],i=n.actions.findIndex(a=>a.code==='C');
  return round(comboWeight(hand,n.hands[hand],i)*live/classSize(hand),3);
}
function raised(m,hand,live){
  const n=nodes[raiser(m)],i=n.actions.findIndex(a=>!a.jam&&a.code.startsWith('R'));
  if(!hand)return round(classes.reduce((t,h)=>t+comboWeight(h,n.hands[h],i),0),3);
  return round(comboWeight(hand,n.hands[hand],i)*(live??classSize(hand))/classSize(hand),3);
}

// These are the same boards but the two reports select opposite anchors.
function kings(m,card){
  const {item,peer}=boards(m);
  return [item,peer].find(x=>x.board==='KhKd'+card);
}

function compareChecks(family){
  const two=[earlierAt(nines),nines];
  const high=two.map(m=>boards({...m,role:'ip',family}).rows.high);
  return [...two.map((m,i)=>['BB 對 '+m.opener+' 先下',round(high[i].other)]),
    ...two.map((m,i)=>[m.opener+' 下注',high[i].bet])];
}

function lesson(slug,matchup,focus,{tags,extra=[],...body}){
  return {id:'lj-3bet-'+slug,matchup,focus,tags:['Chip EV','20bb','3bet',opener,matchup.defender,...tags],
    nodeIds:[...ids(matchup),...extra],...reportExample(matchup,body)};
}

export const ljThreebetLessons=[
  lesson('draws',draws,'KK',{
    title:'HJ 拿 KK，翻出 T95，哪些牌願意跟更大的注？',
    tags:[earlier,'雙頭順','超對','下注尺寸'],extra:[...ids(earlierAt(draws)),'c20-UTG+1','c20-LJ'],replayFrom:raiser(draws),
    lead:{board:'Th9h5d',hero:'HJ',afterCheck:true},holding:'KsKc',
    intro:'20bb，LJ 開到 2bb，HJ 拿 K♠️K☘️ 加到 5bb，後面都棄牌，LJ 跟注。翻牌 T❤️9❤️5🔷，LJ 過牌。KK 能向一對 T 拿價值，也想讓兩張紅心跟注。還有哪些牌，讓你不太想只下小注？',
    question:'如果把 9❤️ 換成 2❤️，一樣有兩張紅心，打大的理由還剩多少？',
    feedback:'先挑兩手還沒中對的牌，Q♠️J♠️ 和 8♠️7♠️。翻成 T95，兩手都差一張就有機會成順。換成 T52，連一張就能完成的順子聽牌都沒了。更重要的是，兩手到底會不會出現在這個底池？',
    sections:[
      {title:'同樣是 HJ 加到 5bb，換了開池方差多少？',paragraphs:[
        'UTG+1 開池那一桌，87s 翻前直接棄牌，QJs 雖然有開，面對 HJ 加到 5bb 卻只跟 8%。如果沿用前位的範圍來想，這兩手加起來連半組都沒有。',
        '現在往後移一席，LJ 兩手都開，面對同一個 HJ 也全部跟注。87s 已經放了 2bb，補 3bb 的 EV 比棄牌多 0.208bb。QJs 則多 0.062bb。兩手明明都會跟，少跟一手 87s 的代價卻高出不少。',
        'HJ 自己不會拿這兩手加到 5bb，87s 全部棄牌，QJs 則直接推。於是這八組可以在 T95 聽雙頭順的同花牌，都集中在跟進來的那一邊。'
      ],chart:chart('只算 87s 和 QJs，跟完 HJ 的組數',()=>[
        [earlier+' 87s',handCombos('c20-UTG+1','87s','R2')],[opener+' 87s',kept(draws,'87s')],
        [earlier+' QJs',kept(earlierAt(draws),'QJs')],[opener+' QJs',kept(draws,'QJs')]],
        'UTG+1 的 87s 連開池都沒有。LJ 的八組還沒扣翻牌，但 T、9、5 都不會擋住這兩手。','call',' 組')},
      {title:'KK 能擋住哪些勝張？',paragraphs:[
        '在 T❤️9❤️5🔷，Q♠️J♠️ 補 8 或 K 就能成順。若知道 HJ 拿 K♠️K☘️，可以補的 K 就從四張變兩張。8♠️7♠️ 要等的卻是 6 或 J，四張 6、四張 J 都還在。兩手都叫雙頭順，碰到 KK 剩下的機會不一樣。',
        '另一邊，現在已經領先 KK 的牌也要算。LJ 拿 99 在翻前每次全下，TT 剩下 53.5% 跟注，55 則全部跟注。翻牌每個點數各出現一張，所以 55 有三組暗三條，TT 只有約一組半。',
        '再看 T9s。兩張紅心剛好擋住同一種搭配，其餘三種花色都能中兩對。KK 打大，可以向部分願意跟注的聽牌拿更多價值。遇到這幾組兩對時，自己也在落後的情況下多投入了籌碼。'
      ],chart:chart('T95 先找這四手能贏 KK 的牌',()=>['TT','99','55','T9s'].map(h=>[h,kept(draws,h,3)]),
        '圖裡還沒把 LJ 翻前慢打的 AA 算進來。六組 AA 也都跟注到翻牌，KK 絕對有可能是在幫對方把底池造大。',null,' 組')},
      {title:'換掉 9❤️，消失的是哪一種下注？',paragraphs:[
        '換成 T❤️5🔷2❤️。現在 T9s 只中一對 T，KK 想向這手較弱的牌拿價值。Q♠️J♠️、8♠️7♠️ 若要成順，都得連補兩張。至於 Q❤️J❤️、8❤️7❤️，雖然也沒了雙頭順，仍然有紅心可以追。',
        '這時看過牌給 HJ 之後的報表。T95 的總下注頻率約 82%，T52 卻超過 98%。如果只看到這裡，可能會覺得 HJ 在 T52 給了更多壓力。把下注尺寸分開，T95 打超過 40% 底池的頻率超過一半，T52 只剩約 6%。'
      ],chart:chart('LJ 過牌後，HJ 下注的大小',()=>{
        const {peer:t,item:l}=boards(draws);
        return [['T95 小注',t.small],['T52 小注',l.small],['T95 大注',larger(t)],['T52 大注',larger(l)]];
      },'不超過 40% 底池算小注。四列的分母都包含過牌，所以 T95 的 52% 是每次輪到 HJ 有多常打大。','raise')},
      {title:'同樣準備打光，早一街下注有什麼差？',paragraphs:[
        '底池 12.5bb，雙方各剩 15bb。假設第一筆打 25% 底池，LJ 要跟 3.125bb。跟完後底池 18.75bb，還有 11.875bb。若改打 60% 底池，LJ 跟注要補 7.5bb，到了轉牌只剩 7.5bb 可以推。',
        '拿 8♠️7♠️，最想要的是便宜看下一張。轉牌補 6 願意繼續，補 2 卻可以選擇放棄。兩條線如果都跟注全下，總共都要投入 15bb。翻牌多出的 4.375bb，是在還不知道下一張好不好的時候就得投入的。',
        '下面把每一次跟注金額除以跟完的底池。轉牌面對全下，可以直接拿攤牌勝率比較。翻牌後面還有錢，這個比值只能先拿來比較價格，不能用八張勝張的機率直接判斷跟棄。'
      ],chart:chart('假設轉牌全下，兩街各付跟完底池的幾成？',()=>{
        const pot=report(draws).potBb,left=nodes[caller(draws)].depth-5;
        const sizes=[.25,.6];
        return [...sizes.map(f=>['翻牌 '+f*100+'%',round(100*f/(1+2*f))]),
          ...sizes.map(f=>['先打 '+f*100+'% 後',round(100*(left-f*pot)/(pot+2*left))])];
      },'圖裡用兩個假設尺寸試算。翻牌先下注較多，轉牌跟注全下所需的底池賠率反而較低。對手如果早早就能決定是否跟注全下，兩種下注方式的差別也會變小。',null,'%',2)},
      {title:'換一張看似很普通的 J high 面再試一次',paragraphs:[
        '同一份報表裡，單 J 或 T high 這一家族有 2,820 種實體翻牌。按組合數加權，HJ 平均下注 97.8%。其中 J❤️9❤️6🔷 就很接近這個數字，整體打 97.75%。',
        '可是拿 8♠️7♠️，現在等 5 或 T 都能成順。Q♠️J♠️ 則從聽雙頭順變成頂對。對手有些牌雖然還沒中對，卻有理由跟注追順。另一些已經中對，面對 HJ 連打兩街也很難放心跟到底。報表裡這次甚至有近七成打大。'
      ],chart:chart('同一家族，HJ 超過 40% 底池的頻率',()=>{
        const {peer,item,rows}=boards(draws);
        return [['T95',larger(peer)],['J96',larger(rows.mean)],['T52',larger(item)]];
      },'J96 和 T52 一樣幾乎全打，打大的頻率卻差 60% 以上。這是整體範圍的差異，不能據此指定每一組 KK 的尺寸。','raise')}
    ],
    transfer:'拿 K♠️K☘️ 和 Q♠️Q☘️，對手的 QJs 都有四組嗎？',
    resolution:'KK 沒擋住 QJs 本身，卻擋到它要追的兩張 K。QQ 讓 QJs 只剩兩組，留下的兩組反而還有四張 K 能成順。數對方有幾手聽牌，和一手能追幾張，是兩個不同問題。',
    rule:'拿超對選尺寸，先找願意跟注的一對，再找想便宜看轉牌的聽牌。換一張公共牌後，兩群人的需求可能往不同方向變。'
  }),
  lesson('top',top,'KQo',{
    title:'LJ 拿 KQ，都是頂對，怎麼只有 K high 常領打？',
    tags:['HJ','兩對','頂對','阻擋效應'],extra:ids(draws),
    lead:{board:'Kh6d5c',hero:'LJ'},holding:'KsQc',
    intro:'20bb，LJ 拿 K♠️Q☘️ 開到 2bb，CO 加到 5bb，BTN 和兩盲棄牌，LJ 跟注。翻出 K❤️6🔷5☘️，和翻出 Q❤️6🔷5☘️，手上都是頂對。如果擔心自己過牌後，對方也過牌，想先下小注拿價值，會選哪一面？',
    question:'換成 Q high，LJ 自己還多了 QQ 可以中頂暗三條，先下注的理由會更多嗎？',
    feedback:'先算 CO 用 KK 加到 5bb 以後，有多少組合能在翻牌贏過自己。兩次手上都有一張 K，可是桌面有沒有再拿走一張 K，差別非常大。',
    sections:[
      {title:'同樣加到 5bb，CO 跟 HJ 的分母差多遠？',paragraphs:[
        '先把 HJ 放回來比較。LJ 開到 2bb，HJ 加到 5bb 約 1%，CO 則只有約 0.2%。改看直接推，反而是 CO 稍微多一些。看到 CO 出手時，要先分辨他加到多少。',
        '回到 LJ 手裡的 KQo。碰到 CO 加到 5bb，LJ 有約四成會跟，跟注的 EV 比棄牌少 0.001bb，可能只是收斂誤差。CO 直接全下的範圍比 HJ 寬，但面對 CO 加到 5bb，拿 KQo 反推卻比棄牌少賺 0.539bb。'
      ],chart:chart('LJ 開到 2bb，兩個後位怎麼 3bet',()=>['R5','RAI'].flatMap(code=>[draws,top].map(m=>[
        m.defender+(code==='R5'?' 到 5bb':' 全下'),rate(raiser(m),code)])),
        '兩列全下都比加到 5bb 常見。已經看到 5bb，就得回到這條較少出現的分支，重新找對手會拿哪些牌。',['raise','raise','jam','jam'])},
      {title:'不到一組 KK，怎麼會占三成？',paragraphs:[
        'CO 拿到 KK，86% 只跟 2bb，14% 加到 5bb。六種花色搭配乘上 14%，這筆加注裡只有 0.84 組 KK。換成 HJ，KK 加到 5bb 的有 3.54 組，超過 CO 的四倍。',
        '但現在 LJ 看到的是對手已經加到 5bb。用每手牌到達的組數乘上這個動作的頻率，169 手全部加起來，HJ 約 13.89 組，CO 只有 2.72 組。換算一下，KK 在 HJ 的加注裡約占四分之一，在 CO 反而接近三分之一。',
        '這是還沒發公共牌，也還沒指定 LJ 底牌時，各自範圍裡的占比。拿著 K♠️Q☘️ 的時候，兩家會有的 KK 都還要再打折。'
      ],chart:chart('加到 5bb 的總組數和其中的 KK',()=>[null,'KK'].flatMap(h=>[draws,top].map(m=>[
        m.defender+' '+(h||'全部'),raised(m,h)])),
        '拿到 KK 時經常加到 5bb，不代表看到 5bb 時也經常會遇到 KK。因為算第二個問題時，其他牌有多常選這個尺寸也會影響結果。','raise',' 組')},
      {title:'把自己的 K♠️Q☘️ 和桌面一起扣掉',paragraphs:[
        'K❤️6🔷5☘️ 上，對方只剩 K🔷K☘️ 能拿 KK。這一組乘上剛才的 14%，就是 0.14 組頂暗三條。換到 Q❤️6🔷5☘️，K❤️ 回到牌堆，CO 的 KK 有三種花色搭配，加權以後變成 0.42 組超對。兩種牌都贏我們。',
        '再看 QQ。CO 只有 2.5% 加到 5bb。Q high 時剩下一種花色搭配能做暗三條，K high 時則剩三種。這三種 QQ 是現在落後 KQ，卻可能願意跟小注的牌。',
        '如果只看 LJ 這邊，QQ 跟 53%，KK 全部直接推，Q high 確實多了頂暗三條。但把 CO 的牌一起放回來，換到 Q high，他拿來贏 KQ 的 KK 也多出來了。'
      ],chart:chart('LJ 固定 K♠️Q☘️，CO 的大對還有幾組？',()=>[
        ['K65 的 KK',raised(top,'KK',1)],['K65 的 QQ',raised(top,'QQ',3)],
        ['Q65 的 KK',raised(top,'KK',3)],['Q65 的 QQ',raised(top,'QQ',1)]],
        '這四列只數 KK、QQ，沒有除以 CO 的全部組數。K high 讓能贏 KQ 的 KK 少了兩種組合，Q high 卻讓剩下的 QQ 也贏過 KQ。',null,' 組')},
      {title:'頂對以外，底下兩張小牌可以幫到誰？',paragraphs:[
        'LJ 拿 55 和 66 全部跟注，翻出 65，兩手各有三組暗三條。87s 也都跟，補 4 或 9 就成順。這十組牌不論最高張是 K 或 Q 都在。LJ 還有一部分 K6s 跟進來，到了 K high 能變兩對。',
        '翻牌報表裡，LJ 在 K65 領打約三分之一，在 Q65 卻不到 1%。再把對手換成 HJ，改看 K🔷7❤️6❤️ 和 Q🔷7❤️6❤️，仍然是一張 K 讓 LJ 更常先下。這一組連小牌和花色都改了，只拿來檢查方向。'
      ],chart:chart('同一個對手，先換掉最高張再比領打率',()=>[top,setup('HJ','oop','king')].flatMap(m=>{
        const {peer:k,item:q}=boards(m);
        return [[m.defender+' K high',k.bet],[m.defender+' Q high',q.bet]];
      }),'四個例子都是 LJ 先行，打的幾乎全是 40% 底池以內。這不表示每手 KQ 都要打，也不能單靠一種口袋對算出整體頻率。','raise')},
      {title:'如果 LJ 過牌，後面那一家呢？',paragraphs:[
        '換回 CO，把下面兩張換成 8🔷7❤️。K❤️8🔷7❤️ 上 LJ 約三成先下，Q❤️8🔷7❤️ 卻幾乎每次都過。到 CO 真正有機會動作時，在 K high 打約三分之二，Q high 則幾乎全打。',
        '想像 CO 拿 A♠️T☘️。這手牌確實會拿一小部分加到 5bb。LJ 在 K high 先下時，AT 要考慮自己拿什麼去跟。換到 Q high，常常是接到一個過牌，輪到 AT 決定有沒有理由讓 66、55 這類沒中暗三條的小對子棄牌。誰先下注，會改變同一手牌需要回答的問題。'
      ],chart:chart('K87 和 Q87，LJ 先下注、LJ 過牌後 CO 下注，各有多常？',()=>{
        const {peer:k,item:q}=boards({...top,role:'ip'});
        return [['K87 LJ 先下',round(k.other)],['Q87 LJ 先下',round(q.other)],
          ['K87 CO 下注',k.bet],['Q87 CO 下注',q.bet]];
      },'前兩列看 LJ 還沒行動的時候，後兩列只看 LJ 過牌之後。沒有 CO 面對領打的逐手回應，不能用後兩列判斷 AT 會不會跟。','raise')}
    ],
    transfer:'如果對手把所有 KK 都拿去直接推，Q high 還能照這份報表少打嗎？',
    resolution:'在這個假設下，Q high 原本壓著 KQ 的 0.42 組 KK 全部離開。下一步要看替補進來的是 AQ、QQ，還是更多沒中對的 AT。知道 KK 不在，還不能斷定新的 5bb 範圍更容易對付。',
    rule:'拿同一手頂對換兩張牌面，分開數會贏自己的大對和可能跟注的次一級口袋對。再問手上的高張和桌面的高張，分別把哪一群擋掉了。'
  }),
  lesson('trace',trace,'A9s',{
    title:'BTN 在 KK9 全打，這條線值得學嗎？',
    tags:[earlier,'高疊牌面','低頻加注','牌面比較'],extra:ids(earlierAt(trace)),replayFrom:raiser(trace),
    lead:{board:'KhKd9h',hero:'BTN',afterCheck:true},
    intro:'20bb，LJ 開到 2bb，BTN 加到 5bb，兩盲棄牌，LJ 跟。翻出 K❤️K🔷9❤️，LJ 過牌，報表裡 BTN 全部下注。把 9❤️ 換成 T❤️，BTN 卻只打兩成左右。同樣有一對 K，下面那張牌真的有這麼重要嗎？',
    question:'複盤時間有限，看到差了將近 80% 的兩張牌面，要先花時間研究哪一張？',
    feedback:'兩張可以先一起放旁邊。最值得查的地方，在翻牌發出來之前。回到 BTN 面對 LJ 的 2bb，看看究竟有幾手牌會加到 5bb。',
    sections:[
      {title:'把小數點留到看得出這筆加注有多罕見',paragraphs:[
        'BTN 面對 LJ，約 10% 只跟 2bb，約 7.88% 直接推。還有一種比較小的加注，頻率約 0.0018%。如果畫面只留小數兩位，看起來就像從來不會做。',
        '換個單位比較好理解。假設前面開池和棄牌的順序都固定，讓 BTN 各自遇到十萬次決定。對 UTG+1，大概有 76 次加到 5bb。對 LJ，連兩次都不到。這還沒要求兩盲棄牌、LJ 跟注，更沒要求翻出 KK9。'
      ],chart:chart('每十萬次輪到 BTN，預計幾次加到 5bb',()=>[earlierAt(trace),trace].map(m=>[
        '對 '+m.opener,round(100000*nodes[raiser(m)].actions.find(a=>a.code==='R5').freq,1)]),
        '分母是開池後輪到 BTN 的機會。實戰十萬手裡，只有一部分會走到這個決定，真正能看到翻牌的次數還要再打折。','raise',' 次')},
      {title:'同樣留著一點 A9s，旁邊還剩哪些牌？',paragraphs:[
        '展開 BTN 的 169 種牌。面對兩個位置，A9s 都有 99.5% 跟、0.5% 加到 5bb。把四種花色乘進去，兩條線都只有 0.02 組會加小。單看 A9s，還找不到差別。',
        '再看 KK。對 UTG+1 還有 0.27 組加小，另外有一部分 ATo、KQo、AA。換成 LJ 開池，這些牌都離開。逐手表裡，只有 A9s 這一格還看得到加到 5bb 的正頻率。',
        '總行動率和每手牌的頻率各有自己的顯示精度。這麼薄的範圍，連一點點取整或收斂誤差都可能改變占比。能確定的是只看得到這一格，無法據此宣稱底層計算的每一手都一定是 A9s。'
      ],chart:chart('在 BTN 的 5bb 分支裡找兩手牌',()=>['A9s','KK'].flatMap(h=>[earlierAt(trace),trace].map(m=>[
        m.opener+' '+h,raised(m,h)])),
        '對 UTG+1，光是 KK 就有 A9s 的十三倍多。對 LJ，拿掉旁邊這批大對以後，同樣一點點 A9s 的影響會放大。',null,' 組')},
      {title:'同樣收到過牌，前面先走掉了多少牌？',paragraphs:[
        '現在把開池方換回 LJ。K❤️K🔷T❤️ 上，LJ 先下的頻率約 65%，只剩三成多過牌。K❤️K🔷9❤️ 上，卻有將近九成過牌。BTN 收到的兩個過牌，來自篩選程度很不同的範圍。',
        '改成 UTG+1 跟注，KKT 上反而極少先下，KK9 比較常。這個反轉在 BTN 還沒決定要不要下注之前就已經出現。',
        '拿一手 J♠️T♠️ 想，LJ 翻前會跟注到 5bb。到了 KKT，這手有 K、T 兩對，領先 A9。到了 KK9，換成 A9 有兩對，反過來領先 JT。還不知道哪一手會先下注，已經能看出有些原本想讓對手跟注的牌，換一張就變成要考慮跟注。'
      ],chart:chart('固定兩張 K，先看開池方的領打率',()=>['Th','9h'].flatMap(card=>[earlierAt(trace),trace].map(m=>[
        m.opener+' KK'+card[0],round(kings(m,card).other)])),
        '同樣是 2bb 被加到 5bb，從 UTG+1 換成 LJ，領打較多的翻牌從 KK9 換成 KKT。','raise')},
      {title:'對照報表時，先把同一張牌排在一起',paragraphs:[
        '回到 BTN。如果手上是 A♠️9♠️，KKT 上只有公共牌一對，加上 A 踢腳。KK9 則有兩對，目前領先 LJ 跟進來的 AJ 和 QJ。要是換成 A❤️9❤️，前一面還能聽最大同花，後一面因為 9❤️ 已經發出來，這個搭配根本不可能。',
        '這兩張翻牌，LJ 過牌後 BTN 打得比較多的是 KK9，UTG+1 過牌後卻是 KKT。連哪張打得多都也開池方對調，不能把這個極少見的 100% 拿去套在一般 BTN 加注底池。',
        '尤其對手如果習慣拿 KK 加小，這兩面都可能有四條。拿 A9s 去想像對方每一手牌，就會嚴重低估被反加時有多難處理。'
      ],chart:chart('開池方過牌後，BTN 的下注頻率',()=>['Th','9h'].flatMap(card=>[earlierAt(trace),trace].map(m=>[
        m.opener+' KK'+card[0],kings(m,card).bet])),
        '兩張都是高疊牌面、兩張紅心。分類一樣，走進來的範圍和先行者的篩選不同。圖中全打的是整段範圍，並沒有逐手下注表。','raise')},
      {title:'如果不準備這筆 5bb，哪裡值得多花時間？',paragraphs:[
        '先查 BTN 面對 LJ 時 A9s 走另一條路的代價。直接跟 2bb 的 EV 是 0.263bb，加到 5bb 是 0.260bb。換成 KK，兩種打法只差 0.001bb。都很接近，不能把這麼小的差距當成穩定排序。',
        '假如打牌時把這兩手的 5bb 全部改成平跟，原解的 A9s 只有千分之五需要移動，KK 本來就全部跟注。這和看到別人常加到 5bb，自己拿著 LJ 的牌要怎麼回應，是兩個不同的問題。對方真的常打，就得回頭查有哪些大對與高張也加進來。'
      ],chart:chart('BTN 對 LJ，平跟 EV 減掉加到 5bb 的 EV',()=>['A9s','KK'].map(h=>[
        h,gap(raiser(trace),h,'C','R5')]),
        '這裡比較的是翻前同一個決定。如果重新安排整批牌，對手也會改策略，這兩個 EV 差不能拿來當整套調整的收益。',null,'bb')}
    ],
    transfer:'看到 KKT 上 BTN 只打兩成，可以推斷遇到他下注就要多棄牌嗎？',
    resolution:'還不行。先看這次加到 5bb 的對手和表中選牌像不像，再看他用哪個尺寸下注。要判斷手上的 JT 能不能跟注，需要那筆下注的組成和跟注和棄牌的 EV，光看整體下注頻率推不出來。',
    rule:'翻牌數字越極端，越值得先查翻前有多少手走得進來。若只靠一小格混合撐著，優先學常走的平跟或直接推，保留這條線當作檢查範圍的反例。'
  }),
  lesson('kicker',kicker,'ATo',{
    title:'LJ 的 AJo 多半推了，留下來的 ATo 會碰到哪些 A？',
    tags:[earlier,'不同花 A','兩對','過牌'],extra:ids(earlierAt(kicker)),
    lead:{board:'AhTh7d',hero:'SB'},focusByNode:{[raiser(kicker)]:'A9o'},
    intro:'20bb，LJ 開到 2bb，SB 加到 5.5bb，BB 棄牌。LJ 拿 AJo 約七成直接推，ATo 卻全部跟。假設你坐在 SB，看到 LJ 跟注，翻出 A❤️T❤️7🔷。拿 A9o 中了頂對，現在想讓誰跟注？',
    question:'如果比較好的 AJ 已經走了很多，A9 應該比較好打了吧？',
    feedback:'還得看留下來的 AT 變成什麼。這裡連不同花的 AT 都能中頂兩對。換到 K❤️T❤️7🔷，AT 雖然只剩中對，A9 卻也連頂對都沒有了。',
    sections:[
      {title:'較少跟注的那手，錢去了哪裡？',paragraphs:[
        '先固定 SB 加到 5.5bb。UTG+1 開池的時候，AJo 比 ATo 更常跟。換成 LJ 開池，跟進來的 AJo 只剩 3.42 組，ATo 則十二組都在。兩手的起點一樣，都是先開到 2bb。',
        'LJ 的 AJo 沒有任何一組會棄牌。把全部 20bb 推進去，和只補 3.5bb，EV 分別是 1.510bb 和 1.508bb，差距很小。改成 ATo，跟注比全下多 0.049bb，直接棄牌則比跟注少 0.303bb。',
        '從前位往後移，不能只看開池範圍多了哪些弱牌。這兩手本來就都會開，範圍的變化出現在遇到 3bet 的第二輪。'
      ],chart:chart('同樣對 SB 的 5.5bb，開池方跟進來幾組？',()=>['AJo','ATo'].flatMap(h=>[earlierAt(kicker),kicker].map(m=>[
        m.opener+' '+h,kept(m,h)])),
        'AJo 少跟的部分移到全下。ATo 原本有一半多直接棄牌，到了 LJ 則全部跟。要判斷頂對踢腳，這兩個出口都要看。','call',' 組')},
      {title:'SB 有哪些踢腳比 T 小的 A？',paragraphs:[
        'SB 面對 LJ 開池，直接推約 11.23%，加到 5.5bb 只有 0.81% 左右。AJo 全部直接推，AJs 還有 13% 加小。再往下看，A9o、A8o、A7o 各有一些會加到 5.5bb。',
        '把這三手合計，還有 2.4 組。LJ 拿 AT 跟，兩家如果一起中 A，原本可能因為自己全下而離開的小踢腳，現在有機會帶著頂對繼續跟注。代價是讓對手看到下一張，碰到他的踢腳也中對，就可能反過來落後。',
        '例如翻出 A、9、7，A9 和 A7 都超過 AT。這是拿一手牌試想哪些翻牌對自己有利，並沒有假設 SB 拿著這三手面對全下都一定會棄。'
      ],chart:chart('面對 LJ，SB 加到 5.5bb 的幾手 A',()=>['AJs','ATo','A9o','A8o','A7o'].map(h=>[h,raised(kicker,h)]),
        '三種較小踢腳加起來比圖中的 AJ、AT 還多。別忘了另一端，SB 還有約 2.49 組 AA，也會用這個尺寸。','raise',' 組')},
      {title:'A 和 T 都是紅心，還有幾種花色能中兩對？',paragraphs:[
        'A❤️T❤️7🔷 上，A 和 T 各剩三張，兩兩配起來有九種。其中三種同花，另外六種不同花。LJ 拿 ATs 只有 58% 跟 5.5bb，ATo 卻全部跟注，於是這裡光是頂兩對就有 1.74 加六，合計 7.74 組。',
        '換成 K❤️T❤️7🔷，四張 A 都還在，T 剩三張。扣掉三種同花，ATo 有九組，ATs 還有 1.74 組。這時超過十組 AT 都只中一對，面對 SB 的 AA、KK 完全落後。',
        '實戰拿 A♠️9☘️ 回去看，A high 那一面，自己再拿走一張 A，ATo 剩四組，ATs 剩下兩種花色各乘 58%。即使已經擋到一些 AT，還是有五組多頂兩對能贏自己。',
        '還沒指定小盲底牌時，光是 A 和 T 的花色就能改變組數。把 T❤️ 換成 T🔷，九種搭配裡同花只剩兩種，不同花多到七種。LJ 會跟的頂兩對變成 7 ＋ 2 × 58%，共 8.16 組，比原來多了 0.42 組。'
      ],chart:chart('還沒指定 SB 底牌，LJ 這一群 AT 的組數',()=>[
        ['AT7 不同花',kept(kicker,'ATo',6)],['AT7 同花',kept(kicker,'ATs',3)],
        ['KT7 不同花',kept(kicker,'ATo',9)],['KT7 同花',kept(kicker,'ATs',3)]],
        'AT7 的 AT 比 KT7 少三組，牌力卻高得多。比較範圍時，除了看一手牌出現幾次，也得看它是要跟注的一對，還是有機會加注的兩對。',null,' 組')},
      {title:'LJ 有七組多頂兩對，SB 還是幾乎全打',paragraphs:[
        '回到 13bb 的底池，兩家剩 14.5bb。KT7 上，SB 大概打 56%。AT7 上，即使 LJ 拿得到這麼多兩對，SB 卻幾乎全打，其中九成多是不超過 40% 底池的小注。',
        '站在 SB 這一邊，AA 從超對升到頂暗三條，A9、A8 有了頂對，A7 甚至中兩對。拿 A9 要找比較差的牌跟，還可以往 LJ 的 JJ、QQ 或 Q❤️J❤️ 這種同花聽牌又能補 K 成順的牌看。換成 KT7，A9 面對同樣的 JJ、QQ 連目前領先都談不上。',
        '如果自己拿 A9，會不會每次都打小？報表沒有逐手尺寸。可以確定的是，即使對手有很明顯的一批強牌，仍然要把自己從高牌變成一對的部分放回來一起算。'
      ],chart:chart('SB 先行，最高張從 K 換成 A',()=>{
        const {peer:k,item:a}=boards(kicker);
        return [['KT7 勝率',k.eq],['AT7 勝率',a.eq],['KT7 下注',k.bet],['AT7 下注',a.bet]];
      },'SB 兩面平均勝率都接近五成，下注頻率卻差了快 44%。不能把對手有幾組兩對當成自己的過牌率。',[null,null,'raise','raise'])},
      {title:'看到 SB 過牌時，要不要主動拿一街？',paragraphs:[
        '再換一張低牌。K❤️T❤️4🔷 上 SB 約四成過牌，輪到 LJ，下注約 78%。拿 KT 可以從較弱的 K 或紅心聽牌找價值，拿 AT 就還要想，對方過牌的 K 有多少、自己 check back 能不能贏。',
        'A❤️T❤️4🔷 上，報表也列出 SB 過牌後，LJ 的下注頻率。可是往前一格，SB 自己就打了約 99.99%。這個過牌幾乎等不到。實戰要準備 AT 怎麼回應前面這一筆小注，往往比細分對手過牌後哪些花色要打更有用。'
      ],chart:chart('SB 先過牌的機會，和過給 LJ 後的下注頻率',()=>{
        const {peer:k,item:a}=boards({...kicker,role:'ip'});
        return [['KT4 SB 過牌',round(100-k.other)],['AT4 SB 過牌',round(100-a.other)],
          ['KT4 LJ 下注',k.bet],['AT4 LJ 下注',a.bet]];
      },'後兩列是有機會行動時才算。AT4 的 29.91% 是在前面約萬分之一的過牌裡看到的數字，不適合拿來安排常用打法。',['call','call','raise','raise'])}
    ],
    transfer:'若 A❤️ 和 T🔷 不同花，LJ 的 ATs 能中幾組頂兩對？',
    resolution:'紅心與方塊各擋掉一種，只剩兩種花色。各乘 58% 後是 1.16 組。ATo 反而多一組，因為九種合法搭配裡，不同花有七種。',
    rule:'只跟沒推的 A，踢腳未必最差。先看強一級的 A 有多少已經推了，再把另外兩張公共牌放進來，分清楚哪些小踢腳已經升成兩對。'
  }),
  lesson('nines',nines,'98s',{
    title:'BB 加得比較大，LJ 的 98s 怎麼反而跟得更多？',
    tags:[earlier,'SB','單 A 彩虹','單 A 聽花面','兩對'],extra:[...ids(kicker),...ids(earlierAt(nines)),'c20-LJ','c20-UTG+1'],
    lead:{board:'Ah9d8c',hero:'LJ'},holding:'9s8s',
    intro:'20bb，LJ 開到 2bb，其他人都棄牌，BB 加到 6bb。LJ 拿 9♠️8♠️ 補了 4bb，翻牌 A❤️9🔷8☘️。這時兩對要怎麼拿價值，得先看一件事：BB 拿到翻前主動權，會不會自己下注？',
    question:'如果把 9🔷 換成 5🔷，同樣是 A high 彩虹，BB 先打的頻率差多少？',
    feedback:'從一半左右變成幾乎全打。有趣的是，LJ 在這裡留下的 98s，比碰到 SB 加得比較便宜的時候還多。這手牌值不值得跟，跟它真的能出現在翻牌上幾次，得分兩步看。',
    sections:[
      {title:'兩個盲位加完注，眼前都是 9.5bb',paragraphs:[
        '先看 SB 加到 5.5bb，BB 棄牌。LJ 放了 2bb，加上 SB 的 5.5bb、BB 留下的 1bb 和全桌前注 1bb，底池有 9.5bb。LJ 再補 3.5bb，跟完是 13bb。',
        '換成 SB 棄牌，BB 加到 6bb，底池還是 9.5bb。大盲多放半個盲注，另一個人棄牌留下的錢卻少了半個。這次 LJ 得補 4bb，跟完 13.5bb，兩人各剩 14bb。兩桌翻後 LJ 都有位置。',
        '價格變貴，98s 卻從跟 62% 變成跟 95%。兩桌跟注比棄牌的 EV 分別只多 0.002bb 和 0.008bb。對手選牌、後手都在變，拿這兩個接近分界的混合頻率去推斷多跟半個盲注反而更賺，容易誤會。'
      ],chart:chart('補的錢占跟完底池多少，98s 又跟多少？',()=>{
        const spots=[kicker,nines];
        return [...spots.map(m=>[m.defender+' 補款占比',round(100*(1-nodes[caller(m)].pot/report(m).potBb))]),
          ...spots.map(m=>[m.defender+' 98s 跟',rate(caller(m),'C','98s')])];
      },'前兩列是底池給的價格，後兩列是拿到 98s 才看的行動頻率。還有後手要打，翻前的價格也不能直接當成需要的攤牌勝率。',[null,null,'call','call'])},
      {title:'固定 BB 加到 6bb，換成 UTG+1 先開',paragraphs:[
        'UTG+1 和 LJ 都會把四組 98s 開到 2bb，遇到 BB 的 6bb，UTG+1 卻只跟 4%。同樣補 4bb，第一家剩 0.16 組，第二家有 3.8 組。在翻牌發出來之前就差了二十幾倍。',
        'A❤️9🔷8☘️ 把方塊和梅花各擋掉一種，兩家都只剩紅心、黑桃能拿 98s。依照翻前權重，UTG+1 只有 0.08 組這種兩對，LJ 卻還有 1.9 組。兩家的 98o 都沒開，不用再加不同花。',
        '順便把 99 和 88 一起算。LJ 的 99 全部跟注，88 有 62.5% 跟，所以兩手能中暗三條的共有 4.875 組。這些手牌沒有一張 A，BB 拿著 AJ 也擋不住它們。'
      ],chart:chart('A❤️9🔷8☘️，跟完 BB 後用兩張小牌成手',()=>[
        ...[earlierAt(nines),nines].map(m=>[m.opener+' 98s',kept(m,'98s',2)]),
        ...[earlierAt(nines),nines].map(m=>[m.opener+' 99、88',round(kept(m,'99',3)+kept(m,'88',3),3)])],
        '只看這兩群，UTG+1 約 3.2 組，LJ 約 6.78 組。這裡沒有算 AA、A9 和 A8，也還沒有用 BB 的底牌排除衝突。',null,' 組')},
      {title:'把 9🔷 換成 5🔷，BB 還要不要過牌？',paragraphs:[
        'A❤️8☘️5🔷 上，98s 剩一對，99 也只是一個低於 A 的口袋對。LJ 沒開 85s，拿 55 又面對這個 3bet 的跟注率只有 27.5%。桌面發出一張 5，55 只能補回約 0.83 組暗三條。',
        'BB 這邊，99 和 88 都沒有加到 6bb，55 反而有 19.5% 會加，扣掉公共牌後有約 0.59 組暗三條。同一張牌換掉，原本只有 LJ 才能拿到的兩種小暗三條，現在其中一種連 BB 都有。',
        '固定這兩面，BB 在 A98 大約一半先打，A85 幾乎每次都打。再把 8☘️ 換成 8❤️，A98 打得更少，A85 仍然很少過牌。多一門同花聽牌沒有把差距抹平。'
      ],chart:chart('BB 先行，兩個點數組合各看兩種花色',()=>['aceDry','aceWet'].flatMap(family=>{
        const {peer:n,item:f}=boards({...nines,family}),kind=family==='aceDry'?' 彩虹':' 兩紅心';
        return [['A98'+kind,n.bet],['A85'+kind,f.bet]];
      }),'A98 上 98s 還是兩種花色能成兩對，換成兩紅心，其他牌卻多了同花聽牌的機會。不能把整個差距只歸給 98s。','raise')},
      {title:'BB 如果過牌，拿兩對想找什麼牌？',paragraphs:[
        '回到手上的 9♠️8♠️。BB 會拿一些 AJo、A7o、A2o 加到 6bb。面對前面這批頂對，兩對目前領先。若轉牌又來一張 A，對方可以升成三條。若來一張 J，AJ 直接變成更大的兩對。',
        '要不要主動下注拿價值，會看 BB 會不會把那些 A 放進過牌裡。如果只把最弱的高牌留下，打大也找不到多少跟注。報表沒有把他的過牌逐手攤開，但可以先看 LJ 在收到過牌後整體怎麼打。',
        '有意思的是，BB 對 UTG+1 較常先下，過到開池方時，兩個位置卻都打約 64%。這不是說 UTG+1 拿到兩對的機會追上了 LJ，而是每次有機會動作時，兩家用各自的範圍下注的比例很接近。',
        '把牌面從 A98 換成 A85，即使等到 BB 過牌，LJ 也只打約 31%。更重要的是 BB 本身只有約 0.02% 過牌。實戰如果大盲經常過牌，拿 98 這手中對決定要不要下注以前，先看他有沒有把更多 Ax 留在過牌範圍裡。'
      ],chart:chart('A❤️9🔷8☘️，大盲先下注、過牌後開池方下注，各有多常？',()=>compareChecks('aceDry'),
        '對 LJ 時，BB 每百次多過牌約十八次。即使兩個位置等到過牌後都常下注，LJ 真正有機會主動拿價值的次數還是更多。','raise')},
      {title:'把 A 換成 T，這個差別還在嗎？',paragraphs:[
        '固定 9🔷8☘️，改發 T❤️。這次 98s 還是兩對，桌上卻可以有 QJ 成順了。需要擔心這一手的是 BB，因為 LJ 的 QJs 全部跟注，BB 自己的 QJs 和 QJo 卻都沒加到 6bb。BB 拿 AJ 則從頂對變成兩張高牌加雙頭順。願意往底池放錢的理由換了。',
        'BB 對 LJ 先打的頻率仍然比對 UTG+1 少 20% 以上。兩家等到過牌後，這次都提高到八成多。想從 A98 的經驗往外推，能帶走的是先看誰會讓自己有機會下注。要打多少，還得重新算拿一對和聽牌的對手有哪些。'
      ],chart:chart('T❤️9🔷8☘️，大盲先下注、過牌後開池方下注，各有多常？',()=>compareChecks('run'),
        '輪到開池方時只差 0.04%，不值得細分。反而是 BB 原本打六成多，換對手後只打四成多，會改變你常碰到的決定。','raise')}
    ],
    transfer:'看到 A85 上 BB 過牌，能把 A98 的 64% 直接搬過來嗎？',
    resolution:'LJ 在這個 A85 等到過牌後約打 31%，而且 BB 的過牌本身只有約 0.02%。如果實戰對手常常過，先弄清楚他是不是多留了很多 A，再決定拿 98 的一對 8 要不要下注。',
    rule:'比較兩個看起來差不多的 A high 牌面，先找下面兩張能不能被跟注方一起打中，再分開看 BB 先下注的頻率，和自己收到過牌以後怎麼打。'
  }),
];
