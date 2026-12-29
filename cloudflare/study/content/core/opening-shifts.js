import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {byDepth,callEV,equity,example,ladder,open,openEV,openRate,round} from './rfi-evidence.js';

const shareDue=(id,due)=>round(100*due/(nodes[id].pot+due));
const reply=(id,hand,code)=>opposition(nodes[id],hand).find(g=>g.code===code);
const middle=[25,30];
const defenders=['HJ','CO','BTN','SB','BB'];
const facingLJ=(seat,d)=>seat==='BB'?'c'+d+'-BB-LJ':'d'+d+'-LJ-'+seat+'-2';
const vsPush=['br-d25-LJ-BTN-2-RAI-F-F','d30-LJ-BTN-3jam','br-c25-BB-LJ-RAI','d30-LJ-BB-3jam'];
const vsRaise=['br-d25-LJ-BTN-2-R6.1-F-F','d30-LJ-BTN-3','br-c25-BB-LJ-R7.6','d30-LJ-BB-3'];
const fours=ids=>ids.map(id=>[nodes[id].depth+'bb '+nodes[nodes[id].parent].actor,callEV(id,'44')]);

const lojack={
  id:'core-rfi-lojack-fours',topic:'rfi',
  title:'LJ 多了 5bb，44 和 JTo 都更常開，先練哪一手？',
  aim:'固定開池尺寸，沿著後面五家的反擊，找出多開一手小對子能多拿到的機會',
  tags:['翻前','Chip EV','RFI','LJ','25bb','30bb','44','JTo','3bet'],
  ...example('LJ',30,'44',['c25-LJ','c20-LJ','c35-LJ',
    ...defenders.flatMap(s=>middle.map(d=>facingLJ(s,d))),...vsPush,...vsRaise]),
  focusByNode:{'d25-LJ-BTN-2':'88','d30-LJ-BTN-2':'88','c25-BB-LJ':'55','c30-BB-LJ':'55'},
  holding:'4s4h',
  intro:'8 人桌對稱碼量，UTG 和 UTG+1 都蓋牌。輪到 LJ，先拿 4♠️4❤️，再換成 J🔷T☘️。全桌從 25bb 加深到 30bb，兩次都可以開到 2.1bb。這兩手牌在範圍表上都多了將近半格的紅色。',
  question:'如果到了 30bb 還是照 25bb 的範圍開，漏掉哪一手比較可惜？',
  feedback:'先補 44。它原本只開一半左右，現在每次都開，開池比棄牌多賺 0.067bb。JTo 多開的幅度還更大，可是開池和棄牌的 EV 仍然很接近。',
  sections:[
    {
      title:'JTo 多開的組合比較多，漏開 44 卻損失更多 EV',
      paragraphs:[
        '先把整個位置放進來看。LJ 從開 23.37% 變成 25.34%，拿 1,326 種手牌組合來換算，多了大約 26 組。哪一手貢獻得比較多？',
        '44 有六組，原本開 53%，現在全開，多了 2.82 組。JTo 有十二組，從 36.5% 變 90.4%，多了約 6.47 組。單看這兩手，多開的牌裡面有將近七成是 JTo。',
        '可是問到漏開的損失，如果在 30bb 拿到 44，仍有 47% 直接棄牌，平均每次拿到 44 會少賺約 0.031bb。換成 JTo，兩個深度開池和棄牌的 EV 差都小到顯示為 0.000bb。'
      ],
      chart:chart('拿到這手牌，開到 2.1bb 的比例',()=>['44','JTo'].flatMap(h=>
        middle.map(d=>[d+'bb '+h,openRate(open(d,'LJ'),h)])),
        '頻率乘上組合數可以還原範圍。要估少開的代價，還要知道每次選擇棄牌少賺多少。','raise')
    },
    {
      title:'多五個大盲，就多往下開一對嗎？',
      paragraphs:[
        '沿著口袋對往下找。25bb 的 55 每次都開池，44 有時開池，有時棄牌，33 開了還虧 0.075bb。30bb 維持一樣的開池價，44 進來了，33 開到一半左右，22 仍然虧 0.035bb。',
        '照這個順序猜，35bb 的 33 該全開了。實際上只剩 7.5%。這次開池要投入 2.2bb，連全開的 44，開池收益也從 0.067bb 降回 0.021bb。'
      ],
      chart:chart('LJ 拿 44，開池比棄牌多賺多少？',()=>byDepth([20,25,30,35],d=>openEV(open(d,'LJ'),'44')),
        '20bb 開到 2bb，35bb 要開到 2.2bb。先看中間同樣開到 2.1bb 的兩桌，再往後追誰改了打法。',null,'bb')
    },
    {
      title:'後面五家都少推，省下來的牌去哪裡了？',
      paragraphs:[
        '先假設棄牌到 BTN。他從直接推 5.26% 降到 1.98%，平跟卻從 13.34% 升到 16.97%，連不全下的 3bet 也變多。坐在 LJ，反而更常要跟有位置的對手打翻後。',
        '換成棄牌到 BB。大盲直接推也變少，平跟卻從 68.51% 降到 63.75%，有一部分改成加注，棄牌也變多了。兩家都少推，對開池方的好處一樣嗎？',
        '看大盲的 55 就知道不能整段一起記。整個大盲少推，55 卻從推 21% 升到 57.2%。只拿一手牌去倒推大盲整體的變化，連方向都可能猜反。'
      ],
      chart:chart('25bb 換到 30bb，各家直接推少了多少？',()=>defenders.map(s=>
        [s,round(rate(facingLJ(s,25),'RAI')-rate(facingLJ(s,30),'RAI'))]),
        '每一列都假設 LJ 開池後，中間的人已經棄牌。五個數字各有自己的分母，不能相加當成整桌少推的機率。','jam',' 個百分點')
    },
    {
      title:'能繼續看牌，對 44 有什麼用？',
      paragraphs:[
        '假設 BTN 拿 88。25bb 有約 82% 直接推。兩盲都棄牌，你拿 44，補 22.9bb 跟進去比棄牌少約 0.64bb。這個選擇是對 BTN 全部會推的牌做的，當下當然看不到那兩張 8。',
        '30bb 的 BTN 拿 88 卻幾乎不推，約 76% 平跟。假設兩盲都棄牌，翻牌來 T♠️4🔷2☘️，現在你有暗三條，88 還可能跟注。換成 T♠️8🔷2☘️，輪到 88 中暗三條，44 可以選擇少投入一些籌碼。',
        '平跟進來還是有較大的口袋對。真正改變的是，你有機會先看三張牌，才決定要再放多少錢。當然，對手有位置，也多了一次看你過牌再決定要不要下注的機會。'
      ],
      chart:chart('如果對手直接推，LJ 拿 44 跟注比棄牌多賺多少？',()=>fours(vsPush),
        '四個情境跟注都虧。30bb 應該多開 44，並沒有讓它變成一手能跟注全下的牌。','call','bb')
    },
    {
      title:'面對非全下 3bet，44 有位置反而更常棄牌？',
      paragraphs:[
        '回到 30bb，BTN 加到 6.3bb，兩盲棄牌。你要補 4.2bb，翻後先行動，44 全部跟注。改成棄牌到 BB，他加到 8.2bb。你翻後有位置，卻只跟約一成。',
        '先算跟注成本。對 BTN 跟完底池 15.1bb，補進去的 4.2bb 占 27.81%。對大盲是補 6.1bb，跟完底池 17.9bb，要負擔到 34.08%。對大盲雖然有位置，跟注成本也高了不少。'
      ],
      chart:chart('面對非全下 3bet，44 跟注相對棄牌的 EV',()=>fours(vsRaise),
        '對大盲，25bb 跟了真會少賺，30bb 差距縮到 0.001bb。這種小差距可能受求解精度影響，抓到接近打平就夠了。','call','bb')
    },
    {
      title:'有四成權益，為什麼還在跟注和棄牌的分界？',
      paragraphs:[
        '把兩張 4 拿掉，再按每組牌加到 6.3bb 或 8.2bb 的頻率加權。假設就這樣發完五張，44 對 BTN、BB 的加注範圍都分得到四成左右的底池。這個估計只看兩家，沒有推算前面幾家棄掉哪些牌。',
        '問題在於跟完兩家都還有後手。翻牌 Q♠️J❤️8☘️，大盲再下注，44 就算還贏著 AK，也很難每次都跟到攤牌。反過來，翻出一張 4，還有機會向超對拿價值。把後面能贏的籌碼和要再投入的籌碼都算進去，才回到上一張圖的跟注 EV。',
        '最後換回 JTo，對 BTN 跟注比棄牌虧 0.516bb，對 BB 虧 0.626bb。從 25bb 多開到 30bb 的這兩手，一手可以跟著 BTN 看翻牌，一手遇到加注就該先放掉。'
      ],
      chart:chart('30bb，跟注占翻牌底池的比例和 44 的估計攤牌權益',()=>[
        ['對 BTN 補注',shareDue(vsRaise[1],4.2)],['對 BTN 權益',equity('d30-LJ-BTN-2','44','R6.3')],
        ['對 BB 補注',shareDue(vsRaise[3],6.1)],['對 BB 權益',equity('c30-BB-LJ','44','R8.2')]
      ],'兩家加注的範圍和尺寸都不同。即使攤牌權益很接近，跟注能賺到的錢也不一定一樣。')
    }
  ],
  transfer:'實戰記到「30bb 的 44，開了遇到非全下 3bet 可以跟」。下次大盲加到 8.2bb，要照做嗎？',
  resolution:'先確認是誰出的價。對 BTN 的 6.3bb，跟注比棄牌多 0.357bb。對 BB 的 8.2bb 已經接近打平。如果大盲還會加得更大，就得重算價格和範圍。',
  rule:'在開池邊界，先看漏開會少賺多少。再把對手的平跟、非全下 3bet 和直接推拆開，分別決定哪些牌能跟著走下去。'
};

const deep=[40,50,60,80,100];
const blindRaises=['br-c40-BB-CO-R9.2','br-c100-BB-CO-R11.5'];
const blindCalls=blindRaises.map(id=>id+'-RAI');
const buttonRaise='br-d100-CO-BTN-2-R8-F-F';
const twoAces=['AQo','AJs'];
const coGain=(d,h,k)=>+(openEV(open(d,'CO'),h)-openEV(open(d,'CO'),k)).toFixed(3);

function jamResults(){
  const wins=[],calls=[];
  for(const id of blindCalls){
    const n=nodes[id],before=nodes[n.parent],due=n.pot-before.pot;
    // Both players have the same stack. The SB and table ante add another 1.5bb.
    const showdown=2*n.depth+1.5;
    const payout=reply(id,'AQo','C').eq*showdown;
    wins.push([n.depth+'bb 大盲棄牌',before.pot]);
    calls.push([n.depth+'bb 被跟',round(payout-due)]);
  }
  return [...wins,...calls];
}

const cutoff={
  id:'core-rfi-cutoff-ace',topic:'rfi',
  title:'CO 的 AQo 和 AJs 都是全開，多深才換 AJs 賺得比較多？',
  aim:'比較同樣全開的兩手牌，追到大盲再加注以後，看看逼大盲更常棄牌，要付出多少代價',
  tags:['翻前','Chip EV','RFI','CO','BB','BTN','40bb','50bb','60bb','80bb','100bb','AQo','AJs','4bet'],
  ...example('CO',40,'AQo',[...ladder('CO',deep),'c40-BB-CO',blindRaises[0],blindCalls[0],
    'c100-BB-CO',blindRaises[1],blindCalls[1],'d100-CO-BTN-2',buttonRaise]),
  focusByNode:{'c40-BB-CO':'AJs','c100-BB-CO':'AJs',[blindCalls[0]]:'AJs',[blindCalls[1]]:'AJs'},
  holding:'AsQd',
  intro:'8 人桌對稱碼量，棄牌到 CO。你拿 A♠️Q🔷，下一次換成 A♠️J♠️。兩手牌從 40bb 到 100bb 都開到 2.3bb，翻前範圍表看起來完全一樣。如果只能選一手，你想拿哪一手？',
  question:'少一張大踢腳，換成同花，這筆交換划算嗎？',
  feedback:'40bb 先選 AQo，開池比 AJs 多賺 0.196bb。到 50bb 已經很接近，60bb 開始換 AJs 領先。沿著這兩手牌繼續打，一直打到需要決定要不要推回去，差別就很明顯了。',
  sections:[
    {
      title:'是同花的那手開始賺更多嗎？',
      paragraphs:[
        '碼量越深，AJs 做成最大同花就有機會贏得越多。這代表 AJs 的開池 EV 也會跟著上升嗎？',
        '40bb 拿 AJs，開池比棄牌多賺 1.936bb。100bb 剩 1.782bb，反而少了一點。回頭查 AQo，從 2.132bb 掉到 1.325bb。原來兩手開池都少賺了，只是 AQo 掉得更多。',
        '這裡每次都從自己拿到牌、還沒放 2.3bb 開始算。假如有人再加注，之後跟進去能賺多少，是另一個決定。'
      ],
      chart:chart('同樣開到 2.3bb，AQo 的 EV 減掉 AJs 的 EV',()=>byDepth(deep,d=>coGain(d,'AQo','AJs')),
        '正值代表 AQo 領先。50bb 和 60bb 剛好在零的兩側，沒有 55bb 的同一套解，還不能把交會點定在 55bb。',null,'bb')
    },
    {
      title:'再拿一手 AJo，把踢腳和花色拆開',
      paragraphs:[
        '怎麼知道少賺的是 Q 踢腳的價值，還是同花變得更重要？先拿 A♠️J🔷。把 J🔷 換成 Q🔷，只改點數。回到 A♠️J🔷，再把 J🔷 換成 J♠️，這次只改花色。',
        '40bb 把 J 換成 Q，開池多賺 1.024bb，比改成同花還划算。到 100bb，升級踢腳只多 0.647bb，換成同花卻多 1.104bb。兩邊都有變化。',
        '假設翻牌 A❤️8♠️3♠️，對手拿 A☘️Q❤️。你拿 A♠️J🔷，兩家都是頂對，要追上對手還差一張 J 或其他能改變結果的公共牌。換成 A♠️J♠️，多了九張能直接做成最大同花的黑桃，面對大注有更多繼續的理由。'
      ],
      chart:chart('從 AJo 出發，每次只換一個條件，開池多賺多少？',()=>[40,100].flatMap(d=>
        twoAces.map(h=>[d+'bb '+h,coGain(d,h,'AJo')])),
        '兩次都拿同桌 AJo 當基準。這樣比較的是換牌前後整手的收益，不能把差額全部歸在某一張翻牌上。',null,'bb')
    },
    {
      title:'先走一條很常遇到的路，大盲再加注',
      paragraphs:[
        'BTN 和小盲棄牌。40bb 的大盲加到 9.2bb，輪回 CO，這套解可以跟、直接推或蓋牌。AQo 全部直接推，AJs 全部跟注。若只跟注，AQo 比全下少賺 0.191bb。AJs 則相反，全下比跟注少賺約 0.166bb。',
        '到 100bb，大盲改成加到 11.5bb，CO 多了一個加到 24bb 的選擇。先把它留到最後。只比推和跟，兩手牌拿去推，都會比跟少賺超過 2bb。',
        '回來看大盲。假設你在 40bb 拿 AQo 推，他加過注的 AJs 全部跟注全下，AJo 也有一半左右跟注全下。那些牌碰到你，翻出一張 A 還常常是你贏。你自己換成 AJs，對方的 AQ 又變成你不希望看到的牌。'
      ],
      chart:chart('CO 面對大盲的 3bet，直接推比跟多賺多少？',()=>blindRaises.flatMap(id=>
        twoAces.map(h=>[nodes[id].depth+'bb '+h,gap(id,h,'RAI','C')])),
        '只把兩個動作相比。40bb 的 AQo 可以直接推，100bb 的 AQo 也值得繼續玩，差在願意放多少籌碼。',null,'bb')
    },
    {
      title:'讓大盲棄牌更多，為什麼更不想推了？',
      paragraphs:[
        '固定你手上是 AQo。扣掉一張 A 和一張 Q，再按大盲原本加注的比例數組合。40bb 他約有 119 組加到 9.2bb，面對 CO 反推，仍有接近 60 組會跟注。其中約三組 AJs、三組 AJo。遇到 AJs，AQo 攤牌能分到約七成底池。',
        '換到 100bb，大盲面對全下連 AQs 都會棄牌，留下來的 A 主要剩 AA 和 AK。這次你更常直接拿下底池，一旦被跟注，估計權益卻從約 40% 降到 31%。從兩張大牌裡挑一張想打走的，你會想打走 AJs 還是 AK？偏偏離開的是前者。',
        '這裡有個限制。100bb 的 CO 面對這個加注，本來只有約 1.1% 會推，AQo 不在裡面。現在把 AQo 放進去試一次，沿用大盲原來的跟注全下策略。假如你一直推得更寬，他也可能跟著改。'
      ],
      chart:chart('CO 拿 AQo 推，大盲棄牌的比例與被跟注時的權益',()=>[
        ...blindCalls.map(id=>[nodes[id].depth+'bb 大盲棄牌',round(100*reply(id,'AQo','F').share)]),
        ...blindCalls.map(id=>[nodes[id].depth+'bb 權益',equity(id,'AQo','C')])
      ],'第一組的分母是大盲已經加注的牌。第二組只剩願意跟注全下的牌，按兩家底牌估計，沒有還原前面棄牌的資訊。')
    },
    {
      title:'多拿到一次棄牌，能補幾次被跟的損失？',
      paragraphs:[
        '從 CO 已經開了 2.3bb、正在考慮要不要推開始算。40bb 推下去，若大盲棄牌，你比自己棄牌多拿 13bb。若大盲跟注，你再投入的 37.7bb 能分回 81.5bb 底池的大約四成，平均少約 5bb。',
        '100bb 大盲棄牌，現在多拿 15.3bb，只比原來多 2.3bb。可是被跟注時，要再出 97.7bb，從 201.5bb 裡只分回約 62bb，平均少約 36bb。就算大盲棄牌兩次，被跟一次大約也還補不回來。',
        '這樣用兩家範圍估算，省略了前面幾家棄牌和組合的細微影響。直接查原解，100bb 的 AQo 推比棄牌少 1.11bb，平跟卻多 1.352bb。換回平跟，還留著大盲原本會棄牌的 KQo、AQo 和同花連張，翻後又是你最後行動。'
      ],
      chart:chart('比起當場蓋牌，推 AQo 遇到兩種結果各差多少？',jamResults,
        '前兩列是大盲棄牌時收下的底池，後兩列是被跟以後的平均損益。兩種結果還要按出現的比例加權，才能估整個全下的價值。',null,'bb')
    },
    {
      title:'只剩平跟一種打法嗎？',
      paragraphs:[
        '最後看 100bb 的非全下 4bet。面對大盲，AQo 約 19% 加到 24bb。改成 BTN 加到 8bb，兩盲棄牌，AQo 卻約 78% 加到 21bb。兩次跟注與再加注的 EV 差都只有 0.001bb 左右。',
        'AJs 則兩次都跟注。尤其對大盲，AJs 加到 24bb 比跟注少賺約 1.034bb。實戰如果習慣把兩手當成差不多大的 A，一律再加注，先把 AJs 留在跟注，會比調整 AQo 的加注比例更有用。',
        '再把 AQo 換成 AQs，保留同樣的踢腳。對大盲加到 11.5bb，CO 拿 AQs 每次平跟，比加到 24bb 多賺 1.125bb。AQo 適合混合 4bet 的結論，一換成同花就不適用。'
      ],
      chart:chart('100bb，小 4bet 的 EV 減掉平跟的 EV',()=>[[buttonRaise,'BTN','R21'],[blindRaises[1],'BB','R24']].flatMap(
        ([id,s,code])=>twoAces.map(h=>[s+' '+h,gap(id,h,code,'C')])),
        '位置、對手的牌和尺寸都跟著變了。這兩個例子能用來決定哪手牌先練，不能只靠位置預測所有 4bet 頻率。',null,'bb')
    }
  ],
  transfer:'同樣 100bb，CO 面對大盲加到 11.5bb，AQo 的 Q 如果也是黑桃，還會加到 24bb 嗎？',
  resolution:'換成 AQs，全部跟注。平跟比加到 24bb 多賺約 1.13bb，和 AJs 一樣很值得留下來打翻後。',
  rule:'遇到範圍表上同樣全開的牌，往後看一次對手再加注。想直接推，先數能讓哪些牌棄牌、剩下哪些牌會跟注全下，再算一次被跟注要冒多少風險。'
};

const early=['UTG','UTG+1','LJ'];
const btnVs=(seat,d=10)=>'d'+d+'-'+seat+'-BTN-2';
const openerCalls=(seat,d=10)=>'br-'+btnVs(seat,d)+'-RAI-F-F';
const lastCall='br-d10-LJ-BB-2-RAI';
const buttonJam=seat=>reply(btnVs(seat),'A9o','RAI').kept;

function aceMass(seat,kickers){
  const rows=buttonJam(seat).filter(r=>r.name[0]==='A'&&kickers.includes(r.name[1]));
  return round(rows.reduce((sum,r)=>sum+r.w,0));
}

function narrowedEquity(kickers){
  const rows=buttonJam('LJ').filter(r=>!(r.name[0]==='A'&&r.name[2]==='s'&&kickers.includes(r.name[1])));
  return round(100*rows.reduce((sum,r)=>sum+r.eq*r.w,0)/rows.reduce((sum,r)=>sum+r.w,0));
}

const aceNine={
  id:'core-short-rfi-ace-nine',topic:'short_rfi',
  title:'10bb 的 A9o，開池遇到 BTN 推，從哪個位置開始跟注全下？',
  aim:'把第一個入池和開了遇到反推分開，再試算對手少推幾手小 A 會怎麼改變跟注全下的邊界',
  tags:['翻前','Chip EV','短碼 RFI','UTG','UTG+1','LJ','BTN','BB','10bb','12bb','A9o','3bet jam'],
  ...example('LJ',10,'A9o',[...early.flatMap(s=>[open(10,s),btnVs(s),openerCalls(s)]),
    'd10-LJ-BTN-2jam','d10-LJ-BB-2',lastCall,'c12-LJ',btnVs('LJ',12),openerCalls('LJ',12)]),
  focusByNode:{[btnVs('UTG')]:'A3s',[btnVs('UTG+1')]:'A3s',[btnVs('LJ')]:'A3s',
    'd10-LJ-BTN-2jam':'A3s','d10-LJ-BB-2':'A4o',[btnVs('LJ',12)]:'A9o'},
  replayFrom:openerCalls('LJ'),holding:'As9d',
  intro:'8 人桌，每人 10bb。UTG 和 UTG+1 棄牌，你在 LJ 拿 A♠️9🔷 開到 2bb。HJ、CO 都棄牌，BTN 推 10bb，兩盲也棄牌，現在還要補 8bb。先別急著跟，把這手牌往前移一個位置，再移一個位置看看。',
  question:'UTG、UTG+1 和 LJ 都有可能拿 A9o 開到 2bb。開完碰上同一個 BTN 推，為什麼有一家全部棄牌，另一家每次都跟注全下？',
  feedback:'UTG 棄牌，LJ 跟注全下，中間的 UTG+1 剛好接近打平。三家都是出 8bb 爭 22.5bb。要找這個差異，得先知道坐在 BTN 的人，看到誰開池以後，會把哪些牌推進來。',
  sections:[
    {
      title:'先走一次還沒人入池的決定',
      paragraphs:[
        '10bb，UTG 拿 A9o 約有 59% 開到 2bb，其餘棄牌。開池和棄牌的 EV 很接近，直接推卻比棄牌少賺 0.117bb。現在把位置往後挪一位，身後少一個人，A9o 會更常開池嗎？',
        '到了 UTG+1，A9o 每次都入池。開到 2bb 和直接推各占一半。再往後到 LJ，直接推約 78%，剩下開池。在這兩個位置，開池和直接推的 EV 都很接近，而且都比棄牌好。',
        'LJ 直接推和開池後跟注全下，最後都可能放進 10bb。換到 BTN 拿 A3s 看，LJ 直接推，跟注比棄牌少賺 0.642bb。LJ 只開到 2bb，BTN 卻全部直接推，推比棄牌多賺 0.135bb。所以你拿 A9o 直接推，BTN 的 A3s 每次都棄牌。開到 2bb，反而能等到這手較弱的 A 主動全下。'
      ],
      chart:chart('10bb 拿 A9o，直接推比棄牌多賺多少？',()=>early.map(s=>[s,gap(open(10,s),'A9o','RAI','F')]),
        '開池以前，自己推有機會直接收下兩盲和前注。現在是對方推，你只能選擇跟注全下或棄牌。','jam','bb')
    },
    {
      title:'開池以後，跟注的價格三家都一樣',
      paragraphs:[
        '你放了 2bb，BTN 放 10bb，兩盲加前注還有 2.5bb，一共 14.5bb。再補 8bb 就攤牌。把平分底池也算進去，你需要拿回 8 ÷ 22.5，約 35.56%。',
        '先查原解。UTG 補這 8bb 會比棄牌少賺 0.128bb。UTG+1 約有一半跟注，跟注和棄牌的 EV 只差 0.001bb，可能受求解精度影響。LJ 跟注比棄牌多 0.579bb。',
        '開池的尺寸一樣，不代表給 BTN 看到的牌一樣。例如 UTG 拿 KK 全部開池，LJ 拿 KK 卻只剩 36% 開池。即使兩邊都可能有 AA，反推時需要擔心的其他強牌已經在變。'
      ],
      chart:chart('開池後 BTN 推 10bb、兩盲棄牌，A9o 跟注相對棄牌的 EV',()=>early.map(s=>
        [s,callEV(openerCalls(s),'A9o')]),
        '相對於一開始蓋牌，LJ 直接推多賺 0.372bb。相對於現在放棄，跟注全下多賺 0.579bb。兩筆錢從不同地方開始算，不能拿來選開池尺寸。','call','bb')
    },
    {
      title:'把 BTN 會推的 A 按踢腳分成兩堆',
      paragraphs:[
        'BTN 面對 UTG 開池，有 9.79% 推。面對 LJ 變成 12.14%。假如多出來的都是 AT、AJ，拿 A9 反而更麻煩。先從大踢腳數起。',
        '你手上有 A♠️，對面 AKo 從十二組剩九組，AKs 從四組剩三組。每組乘上他會推的比例。從 AT 算到 AK，同花和不同花都算進來，對 UTG 約有 47 組，對 LJ 約有 48 組，幾乎沒變。',
        '輪到 A2 到 A8，就從約 12 組增加到 19 組。拿 A♠️9🔷 碰上 A❤️3❤️，翻牌 A☘️Q🔷7♠️，兩人都頂對，9 比 3 大。這幾組小 A 多出現，對你的 9 很有幫助。',
        '固定 10bb，UTG 面對 BTN 全下，把 A9o 換成 ATo。原本會輸給 BTN 的 ATo，現在變成相同點數。跟注比棄牌多賺約 0.71bb，UTG 每次都跟。'
      ],
      chart:chart('扣掉 A9o，BTN 推牌裡有幾組 A 的踢腳比你大或小？',()=>[
        ['對 UTG 大',aceMass('UTG','KQJT')],['對 LJ 大',aceMass('LJ','KQJT')],
        ['對 UTG 小',aceMass('UTG','8765432')],['對 LJ 小',aceMass('LJ','8765432')]
      ],'A9 和 AA 都沒算在這兩堆。從 A2s 到 A6s，BTN 面對 LJ 直接推會全部棄牌，遇到開池卻全部反推。','jam',' 組')
    },
    {
      title:'如果你這桌的 BTN 不會推 A2s、A3s 呢？',
      paragraphs:[
        '先用原來的 BTN 全下範圍，按可用組合數和推牌比例加權。A9o 對這一整群的估計攤牌權益有 37.89%。現在只移除 A2s 和 A3s。兩手各拿走三組，其他牌不動，用剩下的組合重新算平均。',
        '這樣還有 36.60%，比 35.56% 高。再把 A4s、A5s 一起拿走，剩 35.18%，跟打平線已經很近。要是連 A6s 到 A8s 都不推，就只剩 33.17%。',
        '這個試算固定了其他牌，只看兩家，沒有模擬前面的人棄掉哪些牌，也沒有讓整桌重新調整策略。差不到 1% 時，先把它當成邊緣牌，別急著認定是其中一手決定了你該跟注還是棄牌。'
      ],
      chart:chart('LJ 拿 A9o，逐步拿掉 BTN 會推的同花小 A',()=>[
        ['原來的牌',narrowedEquity('')],['拿掉 2、3',narrowedEquity('23')],
        ['拿掉 2 到 5',narrowedEquity('2345')],['拿掉 2 到 8',narrowedEquity('2345678')]
      ],'每一列都從原來的全下範圍開始刪。對手少推的若是大對子，影響方向就可能相反。')
    },
    {
      title:'換成大盲推，補一樣多，價格卻變差了',
      paragraphs:[
        '這次 BTN 和小盲都棄牌，BB 推到 10bb。大盲放的 1bb 已經包含在這 10bb 裡，不能多加一次。你還是補 8bb，最後底池卻從 22.5bb 變成 21.5bb，打平要 37.21%。',
        '大盲反推的比例有 12.02%，和 BTN 的 12.14% 很接近。翻開 A4o，BTN 全部棄牌，大盲卻全部直接推，光這一手扣完你的 A 還有九組。換成 KJs 則是 BTN 全部直接推，大盲幾乎都跟。',
        '算完全部的牌，A9o 對大盲推牌的估計權益超過四成。即使變貴了，跟注仍然比棄牌多賺 0.76bb。'
      ],
      chart:chart('LJ 補 8bb，需要的底池份額和估計能拿到的份額',()=>[
        ['對 BTN 需要',shareDue(openerCalls('LJ'),8)],['對 BTN 估計',equity(btnVs('LJ'),'A9o','RAI')],
        ['對 BB 需要',shareDue(lastCall,8)],['對 BB 估計',equity('d10-LJ-BB-2','A9o','RAI')]
      ],'看起來都是推約一成二。要決定哪一家的全下更適合跟注，得把價格跟踢腳放在一起看。')
    },
    {
      title:'再多兩個盲，這次要補 10bb',
      paragraphs:[
        '全桌換成 12bb，LJ 還是開到 2bb，BTN 推，兩盲棄牌。現在要補 10bb 爭 26.5bb，門檻升到 37.74%。A9o 估計有 37.44%，原解裡跟注和棄牌的 EV 也只差 0.001bb。',
        '碰到這麼接近的決定，再往兩邊各看一手。踢腳往下換成 A8o，跟就少賺約 0.31bb。把 9 換成跟 A 同花，跟注全下反而多賺約 0.89bb。複盤時，除了記得拿到 A9，還得分清楚有沒有同花。'
      ],
      chart:chart('LJ 開池後碰到 BTN 全下，跟注相對棄牌的 EV',()=>[
        ['10bb A9o',callEV(openerCalls('LJ'),'A9o')],
        ...['A9o','A8o','A9s'].map(h=>['12bb '+h,callEV(openerCalls('LJ',12),h)])
      ],'少跟幾次 12bb 的 A9o，損失很小。把 A9s 一起棄牌就很可惜了。','call','bb')
    }
  ],
  transfer:'回到 10bb，你是 UTG，還是開到 2bb 遇到 BTN 推。把 A9o 換成 ATo，還要棄牌嗎？',
  resolution:'ATo 每次都跟注全下，比棄牌多賺 0.71bb。原本碰上對手的 ATo 被踢腳壓住，現在兩邊都拿 AT。只改一張踢腳，這次就值得跟注全下。',
  rule:'開池之前先想好哪幾家全下時值得跟注。對手推得比預期少，試著先拿掉你認為他最少推的那幾手，再判斷該不該縮小跟注範圍。'
};

export const openingShifts=[lojack,cutoff,aceNine];
