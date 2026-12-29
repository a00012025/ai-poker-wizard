import {reportExample} from './short-report-study.js';
import nodes from '../../data.js';
import {reportFor} from '../../links.js';
import {distribution} from '../../report-outliers.js';
import {chart} from '../../lesson-chart.js';
import {available,classSize} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';
import {priceToContinue} from '../../approach-returns.js';
import {opposition} from '../../opposition.js';
import {gap} from '../../frequency.js';

const setup=(opener,defender,role,family)=>({depth:20,pot:'3bet',opener,defender,role,family,spread:'matched'});
const broadway=setup('HJ','CO','ip','run');
const fours=setup('HJ','SB','oop','jack');
const bigBlind=setup('HJ','BB','oop','small');
const lowCards={...bigBlind,opener:'LJ'};
const button=setup('BTN','BB','oop','gap2');
const previous={...button,opener:'HJ'};
const coLines=['UTG+1','LJ','HJ'].map(opener=>({...broadway,opener}));
const caller=m=>'d20-'+m.opener+'-'+m.defender+'-3';
const raiser=m=>nodes[caller(m)].parent;
const ids=m=>[caller(m),raiser(m)];
const round=(n,d=2)=>+n.toFixed(d);
const boards=m=>distribution(reportFor(caller(m)),m.role,m.family,m.spread);
const larger=x=>round(x.bet-x.small);

// Use the unrounded share of each legal suit before adding the two KQ classes.
function flat(m,hand,live=classSize(hand)){
  const n=nodes[caller(m)];
  return comboWeight(hand,n.hands[hand],n.actions.findIndex(a=>a.code==='C'))*live/classSize(hand);
}
const kingsQueens=(m,s=4,o=12)=>round(flat(m,'KQs',s)+flat(m,'KQo',o),3);

const nonJam=a=>!a.jam&&a.code.startsWith('R');
function jacks(m){
  const n=nodes[raiser(m)];
  return comboWeight('JTs',n.hands.JTs,n.actions.findIndex(nonJam));
}
const blindRaise=(m,hand)=>opposition(nodes[raiser(m)],hand).find(nonJam);
function share(m,include){
  const {kept,weight}=blindRaise(m,'A2s');
  return round(100*kept.reduce((t,r)=>t+(include(r.name)?r.w:0),0)/weight);
}

function lesson(slug,matchup,focus,{tags,extra=[],...body}){
  return {id:'late-3bet-'+slug,matchup,focus,tags:['Chip EV','20bb','3bet',matchup.opener,matchup.defender,...tags],
    nodeIds:[...ids(matchup),...extra],...reportExample(matchup,body)};
}

export const lateThreebetLessons=[
  lesson('broadway',broadway,'KQo',{
    title:'HJ 拿 KQ，從最大順變頂對，CO 多打了哪一筆？',
    tags:['UTG+1','LJ','BTN','雙頭順','阻擋效應'],extra:[...coLines.slice(0,2).flatMap(ids),raiser({...broadway,defender:'BTN'})],
    lead:{board:'JhTh9d',hero:'HJ'},holding:'KsQc',
    intro:'20bb，HJ 拿 K♠️Q☘️ 開到 2bb，CO 加到 5bb，後面三家棄牌，HJ 補 3bb。翻出 J❤️T❤️9🔷，現在是最大的順子。如果把 9🔷 換成 Q🔷，手上變頂對，還有雙頭順可以追。',
    question:'兩次都過牌給 CO，哪一次會更常面對大注？',
    feedback:'直覺上，KQ 變弱，CO 的超對能贏更多牌，應該更常下注。先看這條線會留下多少 KQ，接著把小注和大注分開，看看 CO 到底挑了哪些機會出手。',
    sections:[
      {title:'這個 5bb，真的常碰到嗎？',paragraphs:[
        '拿 CO 面對 UTG+1、LJ、HJ 做比較。三家都開到 2bb，輪到 CO 都可以平跟、加到 5bb 或直接推 20bb。把三個位置各算十萬次輪到 CO 的機會，看看會碰到幾次 5bb。',
        'HJ 開池時只剩約 26 次。同一個位置直接推的頻率卻有 9.54%。如果對手習慣把大部分本來要推的牌改加到 5bb，這局的前提就變了。下面可以帶走的是檢查範圍的方法，實戰要先重估對手拿哪些牌加到這個尺寸。',
        '假如 CO 棄牌，換成 BTN 加到 5bb，十萬次機會裡平均只有 1.8 次。這條線有翻前資料，兩邊的翻牌報表都沒取得。不能把沒資料讀成全過牌，也不能把下面 CO 的打法直接搬過去。'
      ],chart:chart('十萬次輪到 CO，加到 5bb 的次數',()=>coLines.map(m=>[
        m.opener+' 開',round(1e5*nodes[raiser(m)].actions.find(nonJam).freq,1)]),
        '把加到 5bb 的頻率乘上十萬，得到圖中的預期次數。這麼少遇到的情況，別從細小的 EV 差推論哪種打法一定比較好。','raise',' 次')},
      {title:'同樣補 3bb，KQo 和 KQs 怎麼分？',paragraphs:[
        '輪回 HJ，底池有 9.5bb，補 3bb 跟完是 12.5bb。這筆錢占跟完底池的 24%。兩邊都還有 15bb，後面仍可能跟注或被迫棄牌，光看攤牌勝率有沒有超過 24% 還不知道值不值得跟。',
        '直接看 KQo 的 EV。跟注比棄牌多 0.029bb，反推卻少 0.234bb，所以想繼續，主要靠跟注。換成 KQs，跟注多 0.725bb，反推多 0.765bb。推的數值稍好，原解卻只推 24%，這種落差不適合再往下推論精確的混合理由。',
        '回頭算 HJ 會留下幾組。不同花有十二組，跟 96.4%，同花四組跟 76%，一共約 14.6 組。比 UTG+1 多出一倍，增加的其實全來自不同花。UTG+1 的 KQs 還是四組全部跟注。'
      ],chart:chart('各位置跟完 CO，留下的 KQ',()=>coLines.map(m=>[m.opener,kingsQueens(m)]),
        '三家 KQo 都有十二組開池。UTG+1 只跟 26%，LJ 跟 40.5%，HJ 則幾乎全部跟注。換開池方時，連同一手牌走到翻牌的比例都會改變。','call',' 組')},
      {title:'換坐 CO，手裡的兩張 K 擋掉什麼？',paragraphs:[
        '現在換你拿 K♠️K☘️。CO 拿到 KK 只有 1.6% 加到 5bb，這裡特別挑這兩張牌，方便看清楚阻擋效應。J❤️T❤️9🔷 沒擋住任何 KQ，兩張底牌卻讓 HJ 的最大順從 14.6 組減半。',
        '換成 Q🔷J❤️T❤️，先扣掉桌上一張 Q，HJ 原有的 KQ 還有三組同花、九組不同花。再扣掉自己兩張 K，對方剩兩張 K 配三張 Q。六種搭配裡只有 K❤️Q❤️ 是同花，其餘五種用 KQo 的跟注率去算。',
        '若自己改拿 K♠️K🔷，同樣剩六種搭配，這次卻有兩種同花。KQs 比 KQo 更常在翻前全下，所以六種搭配裡，同花越多，真的跟到翻牌的 KQ 反而越少。'
      ],chart:chart('HJ 的 KQ，逐步扣掉看得見的牌',()=>[
        ['JT9',kingsQueens(broadway)],['QJT',kingsQueens(broadway,3,9)],
        ['JT9 扣 K♠️K☘️',kingsQueens(broadway,2,6)],['QJT 扣 K♠️K☘️',kingsQueens(broadway,1,5)],
        ['QJT 扣 K♠️K🔷',kingsQueens(broadway,2,4)]],
        '前三張公共牌和自己的底牌都會排除組合。這些是依翻前跟注率折算的牌量，還沒扣掉 HJ 領打的部分。',null,' 組')},
      {title:'同樣怕順子，換一張 Q 真的比較安全嗎？',paragraphs:[
        '在 JT9，KK 碰到 KQ 已經落後。到了 QJT，這些 KQ 全部變成 KK 能贏、又有理由繼續跟注的頂對。兩手都有 K，轉牌補 A 或 9，光比順子就會打平。拿 K❤️Q❤️ 的那一方還可以多追一門同花。',
        '要是擔心 QJT 上有 AK，翻回 HJ 的決定就會發現，AKs 和 AKo 全部直接推了。CO 也直接用 AK 推，兩邊都沒有這手最大順。',
        'HJ 還有四組 98s，能做成 Q 高順。要做成更大的 K 高順，可以拿 K9s。面對 CO 的 5bb，這手有 80.4% 跟，四組乘上跟注率，合計 3.216 組。'
      ],chart:chart('QJT 上，HJ 這幾手已經成順了嗎？',()=>[
        ...['AKs','AKo','98s','K9s'].map(h=>[h+' 順子',flat(broadway,h)]),['KQ 頂對',kingsQueens(broadway,3,9)]],
        '先不指定 CO 底牌，按 HJ 翻前跟注率算。再拿回 K♠️K☘️，K9s 只剩紅心和方塊兩組，折算成 1.608 組。98s 四組都還在。',null,' 組')},
      {title:'多出 40% 以上的下注，幾乎都打小',paragraphs:[
        '先看 HJ。JT9 主動打了約 14%，QJT 則幾乎全過。下面分別只看 HJ 過牌後的 CO，兩次輪到 CO 時，HJ 的範圍已經被不同程度地篩過一次。',
        'CO 在 JT9 整體打約一半，QJT 打到 93%。把 40% 底池以下和剛好 40% 底池算在小注裡，全部拆開看。原本以為 KK 多了願意跟注的牌，可能更常打大，結果整個範圍打大的頻率幾乎沒動。'
      ],chart:chart('HJ 過牌後，CO 每次輪到時的選擇',()=>{
        const {peer:a,item:b}=boards(broadway);
        return [['JT9 小注',a.small],['QJT 小注',b.small],['JT9 大注',larger(a)],['QJT 大注',larger(b)]];
      },'大注都在 16% 左右。這張圖能回答 CO 整體多打了什麼，無法回答 K♠️K☘️ 自己改打哪個尺寸。','raise')}
    ],
    transfer:'如果實戰對手常拿 AK 加到 5bb，翻出 QJT，HJ 還能放心把 K9s 當成手裡最大的順子嗎？',
    resolution:'K9 仍是 K high 順，卻開始會撞上 A high 順。K9 手裡的一張 K 能擋掉部分 AK，98 則完全擋不到。對方只改一個翻前習慣，兩手順子遇上大動作時的風險就拉開了。',
    rule:'換一張牌，先追原來最強的那群牌現在變成什麼，再找新冒出來的強牌。下注變多時，把尺寸攤開，才知道實戰需要多練哪一種價格。'
  }),
  lesson('fours',fours,'44',{
    title:'20bb 拿 44，靠翻牌中三條能回本嗎？',
    tags:['BB','小對子','隱含賠率'],extra:['c20-HJ',...ids(bigBlind)],
    holding:'4s4c',
    intro:'HJ 拿 4♠️4☘️ 開到 2bb，SB 加到 5.5bb，BB 棄牌。兩邊都只有 20bb，如果你跟進去，準備好翻牌沒看到 4 要怎麼打了嗎？',
    question:'假設對手每次都願意在你中三條的時候跟注到底剩下的錢，沒中就放棄，光靠這樣夠不夠？',
    feedback:'先看原解。SB 加到 5.5bb，44 全部跟注，跟注比棄牌多 0.217bb。這個數字看起來很舒服，但它把翻牌沒中 4 的各種打法，也一起算進去了。',
    sections:[
      {title:'開池時常棄牌，開了為什麼又全部跟注？',paragraphs:[
        '拿到 44，HJ 開池的 EV 跟棄牌都顯示 0bb，只有 37.4% 開到 2bb。這一刻要考慮後面四家還可以跟、加注或直接推。後來三家棄牌，只有 SB 加到 5.5bb，問題就簡單多了。',
        '現在 2bb 已經放進底池，棄牌拿不回來。眼前是再投入 3.5bb、保有位置，還是乾脆再推？原解推比棄牌少 0.848bb，跟注比棄牌多 0.217bb。這筆 0.217bb 只跟此刻放棄比較，不能回頭當成最初開池就能多賺的錢。'
      ],chart:chart('每次真的輪到 HJ 拿 44，走哪條線？',()=>[
        ['沒人入池時開',rate('c20-HJ','R2','44')],['對 SB 跟',rate(caller(fours),'C','44')],
        ['對 BB 跟',rate(caller(bigBlind),'C','44')]],
        '第一列從還沒開池算，後兩列都先經過開池。對 SB 全部跟注也只能把原來有開池的那部分帶到翻牌。',['raise','call','call'])},
      {title:'換 BB 加到 6bb，少帶了哪一對？',paragraphs:[
        '換成 SB 棄牌、BB 加到 6bb。現在一樣看著 9.5bb 的底池，卻得補 4bb。44 跟注的 EV 比棄牌少 0.005bb，這點差距可能落在收斂誤差內。真正值得注意的是，實際跟進去的組數從 2.244 組縮到不到 0.2 組。',
        '兩邊都先乘上開池頻率，再乘上面對這筆加注的跟注率。換成 55 就沒掉那麼多。這個差距不能只用跟注得多補 0.5bb 來解釋。SB 出手時後面還有 BB，兩邊拿來加注的牌也不一樣。'
      ],chart:chart('HJ 跟進 3bet 底池的組數',()=>['44','55'].flatMap(h=>[fours,bigBlind].map(m=>[
        h+' 對 '+m.defender,round(flat(m,h),3)])),
        '如果翻牌有一張 4，三種花色搭配還能中暗三條。對 SB 可留下 1.122 組，對 BB 約 0.096 組，差距在翻前就決定了。','call',' 組')},
      {title:'把中三條的好處算到最滿，還差多少？',paragraphs:[
        '假設沒翻到 4 就認賠 3.5bb。翻到 4 一定贏，還能收走 SB 剩下的 14.5bb，連同眼前底池一共淨贏 24bb。贏跟輸相差 27.5bb，至少要有 3.5 除以 27.5，也就是 12.73% 的機會翻到 4，才能打平。',
        '暫時把其他棄牌者的底牌當作隨機。只看自己的兩張牌，五十張裡還有兩張 4，連抽三張都沒中的機率是 48/50 × 47/49 × 46/48。從一扣掉，翻到至少一張 4 約 11.76%。',
        '再給自己一個好處，假設已知 SB 沒拿走任何 4。四十八張裡還有兩張，翻到 4 的機率升到 12.23%。即使一中就拿光、從不被反超，照這個模型跟一次還是虧約 0.14bb。'
      ],chart:chart('翻到 4 的機率和打平點',()=>{
        const hit=n=>round(100*(1-(n-3)*(n-4)/(n*(n-1))));
        return [['只看自己',hit(50)],['對手沒 4',hit(48)],
          ...[fours,bigBlind].map(m=>{
            const n=nodes[caller(m)],price=priceToContinue(n).cost;
            return ['對 '+m.defender+' 打平',round(100*price/(n.pot+n.depth-2))];
          })];
      },'這是刻意高估中三條收益的試算。跟注有價值，得有辦法在沒中 4 時也拿回一些底池。')},
      {title:'44 終於中三條了，HJ 的暗三條卻變少',paragraphs:[
        '來看兩張翻牌。T❤️9🔷5❤️ 沒有 4，手上只是最小的一對。換成 T❤️5❤️4🔷，4♠️4☘️ 中了暗三條。從自己這手看，當然喜歡第二張。換成 SB 在做決定，他看不到我們的牌，擔心的是整個 HJ 跟注範圍。',
        'TT 和 55 在兩面都能中暗三條，先擱著。第一面 HJ 有 99，六組全部跟注，翻出 9 剩三組。第二面換成 44，雖然面對加注也是全部跟注，卻只有部分開池。結果 HJ 這邊能中暗三條的牌少了將近兩組。',
        '聽牌也會換人。原來四組 QJs 都能補 K 或 8 成順，現在要連補兩張才行。76s 倒是從只等 8 變成等 8 或 3，但翻前只跟了 59%。一邊少掉四組，另一邊補回約兩組半。'
      ],chart:chart('只看 HJ 在兩面能中的暗三條',()=>['TT','55','99','44'].map(h=>[
        (h==='99'?'T95':h==='44'?'T54':'兩面')+' '+h,round(flat(fours,h,3),3)]),
        'TT 和 55 在兩面各算一次。HJ 的 99 兩面都能贏 A5。碰到 AA 就不同了，T95 領先，換成 T54 卻落後。',null,' 組')},
      {title:'實戰拿 44，沒中時能靠什麼贏？',paragraphs:[
        '先看 T95。SB 翻前留了一點 A7o 在這個尺寸裡，拿 A♠️7☘️ 還落後 44。換成 Q♠️J♠️，雖然牌面上也是 44 領先，但對手除了雙頭順，還可以補成更大的一對。兩手都叫沒中，願意花多少錢繼續打卻差很多。',
        '在這張翻牌，SB 約有三成會過牌。這時 44 有位置，可以考慮過牌，讓還領先的那些高牌有機會走到攤牌。代價是對方也能免費追。若選擇下注，就得先找出哪些有勝率的牌會棄牌。這些是拿 44 評估兩種打法的理由，報表只告訴我們 SB 的整體選擇。',
        '再看 T54。雖然這一手 44 正想向較弱牌拿價值，SB 卻很少下大注，最常見的是下小注。這時才輪到你想，對方還有多少超對願意跟這個加注，又有多少沒中的高牌得靠跟注才能留到下一街。'
      ],chart:chart('SB 先行，哪些價格真的會碰到？',()=>{
        const {peer:a,item:b}=boards(fours);
        return [['T95 小注',a.small],['T54 小注',b.small],['T95 大注',larger(a)],['T54 大注',larger(b)]];
      },'以 40% 底池為界，超過才算大注。兩個尺寸加起來沒到 100% 的部分，是 SB 過牌。這裡沒有按 HJ 拿到 44 的條件再排卡。','raise')}
    ],
    transfer:'換一個對手，中了暗三條就肯跟注，卻也很常拿大牌持續開火。跟 3.5bb 的理由會更充分嗎？',
    resolution:'光靠中了就收完，前面已經把這筆好處算進去了。如果他還讓你在沒中時更難攤牌，反而要重新評估原本的跟注。關鍵是他會拿哪些比 44 差的牌打幾街，以及你能否承受那些價格。',
    rule:'小對子遇到 3bet，先把中三條的收益算到最滿。若還不夠，翻前決定跟注時，就要想得到一條沒中也能贏錢的路。'
  }),
  lesson('wheel',bigBlind,'A2s',{
    title:'HJ 的 A2s，為什麼反而願意多跟注半個大盲？',
    tags:['SB','LJ','底池賠率','權益實現'],extra:[...ids(fours),...ids(lowCards),'c20-LJ','c20-HJ'],
    holding:'As2s',
    intro:'20bb，HJ 拿 A♠️2♠️ 開到 2bb，只有一個盲位加注。對 SB 的 5.5bb 幾乎全部棄牌，對 BB 的 6bb 卻幾乎全部跟注。剛才拿 44，要多補 0.5bb 就更常棄牌。怎麼換成 A2s，反而更常跟？',
    question:'兩邊都是翻後有位置、又有機會中最大同花。多跟注半個大盲，換來的究竟是什麼？',
    feedback:'這兩局換了加注的人。他拿哪些牌加注，會改變 A2 碰到一張 A 時能不能放心向較弱牌拿價值，也會改變兩邊都沒中時，A high 有沒有機會贏。',
    sections:[
      {title:'先確認，兩手起跑的位置一樣嗎？',paragraphs:[
        'SB 和 BB 加注後，面前都是 9.5bb。對 SB 補 3.5bb，跟完底池 13bb。對 BB 補 4bb，跟完是 13.5bb。第二筆錢占跟完底池的比例也比較高。',
        '兩局的 A2s 都有完整四組開到 2bb。原解跟 SB 比棄牌少 0.033bb，跟 BB 比棄牌多 0.036bb。兩個數字都小，卻剛好跨過零，所以用跟注頻率來看，會覺得這手牌的打法完全翻面了。',
        '面對大盲加到 6bb，換成 A5s 卻有約 85% 直接推。手上一張 5 能擋到 Q5o、K5o 和 55，被跟注的勝率也會改變。不過全下和跟注只差約 0.003bb，可能在收斂誤差內。這裡兩手都能繼續，A5s 也有很好的跟注選擇。'
      ],chart:chart('HJ 的跟注成本與 A2s 跟注率',()=>[
        ...[fours,bigBlind].map(m=>{
          const p=priceToContinue(nodes[caller(m)]);
          return ['對 '+m.defender+' 成本',round(100*p.cost/p.final)];
        }),
        ...[fours,bigBlind].map(m=>['對 '+m.defender+' 跟',rate(caller(m),'C','A2s')])],
        '前兩列用跟完的底池當分母，後兩列用手裡拿到 A2s 又面對這個價格的次數當分母。跟注率幾乎差了一整條，EV 差只有 0.069bb。',[null,null,'call','call'])},
      {title:'自己拿掉一張 A，對手還有多少大踢腳？',paragraphs:[
        '把兩個盲位各自的 169 種手牌攤開。先乘上到達的組數和加到這個價格的頻率，再把會撞到 A♠️2♠️ 的花色排掉。譬如 AA 只剩三種搭配，A9o 剩九種。這樣加起來，SB 約 1.29 組，BB 約 3.05 組。',
        '只看 AA，SB 約 0.25 組，BB 約 0.33 組。明明是 BB 的 AA 較多，可是把 AA 和所有踢腳比 2 大的 A 一起除以各自的總量，反倒是 SB 比例高。對 SB，中頂對很常還得擔心對方拿著更好的 A。',
        '另一邊，BB 加到 6bb 還看得到 Q5o、K4o、J5o。這些牌沒中時，有時連我們手裡最小的 A high 也贏不了。SB 不會拿這三手加到 5.5bb。'
      ],chart:chart('移除 A♠️2♠️ 後，各占加注的幾成？',()=>[
        ...[fours,bigBlind].map(m=>[m.defender+' 更強 A',share(m,h=>h[0]==='A'&&h[1]!=='2')]),
        ...[fours,bigBlind].map(m=>[m.defender+' 非 A 散牌',share(m,h=>h[0]!=='A'&&h.length===3)])],
        '更強 A 包含 AA，另一群是沒 A、沒口袋對的兩張牌。餘下的是其他口袋對和 A2。翻牌還沒發，這裡的占比不能直接當成翻出 A 時的機率。')},
      {title:'攤牌勝率明明比 44 低，為什麼還能跟？',paragraphs:[
        '先假設兩家從這裡開始一路過牌到攤牌，其他棄牌者的底牌當作隨機。對手每一手牌各算一次勝率，平分算一半，再用剛才的組數加權。這個估計裡，A2s 面對 BB 贏得的底池比例約 39%，44 還要再高一點。',
        '如果照這個數字挑，44 面對 BB 應該更有理由跟。但在原解，44 的跟注 EV 略低於棄牌，A2s 卻略高。從翻牌到河牌，兩手能把眼前這些勝率換成多少籌碼，才是關鍵。'
      ],chart:chart('假設一路過牌，兩家攤牌的權益',()=>['A2s','44'].flatMap(h=>[fours,bigBlind].map(m=>[
        h+' 對 '+m.defender,round(100*blindRaise(m,h).eq)])),
        '這是用翻前範圍重建的兩家攤牌估值。SB 加注時 BB 還沒行動，這裡也沒有額外用 BB 最後棄牌的機率重加權。')},
      {title:'拿底對加最大同花聽牌，前一席有這手嗎？',paragraphs:[
        '翻出 9❤️8❤️2🔷。先把手裡的 A♠️2♠️ 換成 A❤️2❤️。兩手都是底對，前一手已經不可能做出黑桃同花，後一手卻有機會在轉牌直接補成最大同花。面對 AA，只有兩張 2 能在轉牌幫前一手超車，後一手還能靠紅心。',
        '假設 LJ 開到 2bb、BB 一樣加到 6bb，LJ 根本沒有這手 A2s，開池就先棄牌了。換 HJ 進來，除了多出 A2s，87s 也從全部棄牌變全部跟注。翻牌一張 8❤️ 擋掉一組，留下三組中對。',
        '那 HJ 是不是也多了很多 98s 可以中頂兩對？把兩張紅心扣掉，98s 還有三種搭配，分別乘上 LJ 跟 95% 和 HJ 跟 94.8%，兩者幾乎相同。'
      ],chart:chart('9❤️8❤️2🔷 上，跟進來的 98s 和 87s',()=>['98s','87s'].flatMap(h=>[lowCards,bigBlind].map(m=>[
        m.opener+' '+h,round(flat(m,h,3),3)])),
        '兩張紅心只擋到同一組 98s。換到 HJ，多出來的是一群可以中一對、聽牌或兩者兼具的牌。',null,' 組')},
      {title:'把 9❤️ 換成 5❤️，先下注的人怎麼調整？',paragraphs:[
        '在 9❤️8❤️2🔷，對 LJ 時 BB 幾乎全打，對 HJ 只打約一半。到了 8❤️5❤️2🔷，A❤️2❤️ 看起來還是底對加最大同花聽牌，但 HJ 的 98s 從兩對降成頂對，85s 沒開池，沒辦法接手頂兩對的位置。',
        '換看 BB。原本拿 Q♠️5☘️ 在 982 還輸給底對，現在 852 反而領先。這次 BB 又幾乎全打。想像自己拿 A❤️2❤️ 面對一筆小注，這類中對就是加注時希望讓他為難的牌。即使他選擇繼續，手裡也有紅心、A 或 2 能追。',
        '反過來，若他拿的是落後我們的散牌，加注也可能讓他把接下來會繼續詐唬的牌棄牌。這些考量能幫忙決定要往跟注還是加注想。這份資料只有整體先手，還看不到 Q5o 面對加注的回答。'
      ],chart:chart('BB 先行，固定 6bb 的 3bet',()=>{
        const {peer,item}=boards(bigBlind),g=reportFor(caller(bigBlind)).oop.groups.small;
        return [['對 LJ 982',boards(lowCards).rows.mean.bet],['對 HJ 982',peer.bet],
          ['對 HJ 小牌面',g.bet],['對 HJ 852',item.bet]];
      },'對 HJ 的小牌面平均按 1,680 種實體翻牌加權。982 是特別低的一端，不能把 BB 過近一半套到所有小牌面。','raise')}
    ],
    transfer:'同樣是 A high 散牌，A5s 對 BB 也該和 A2s 一起平跟嗎？',
    resolution:'A5s 確實可以跟，原解卻有 84.8% 反推。兩個選項只差 0.003bb，可能落在收斂誤差裡。A2s 則幾乎全部跟注。多一張 5，能擋到 Q5o、K5o 和 55，同時也會改變被跟注時的勝率，光靠一個阻擋牌還不能解釋整組分配。',
    rule:'便宜多少只是第一步。接著問，對方的加注裡有多少牌會讓我中牌還輸？沒中時能不能靠攤牌贏？最後再換一個花色，看看面對下注時多出哪些選擇。'
  }),
  lesson('jack-ten',button,'JTs',{
    title:'BB 拿 JTs 加到 6bb，BTN 推和跟，哪一邊有 AA？',
    tags:['HJ','同花連張','4bet jam'],extra:['c20-BTN',...ids(bigBlind),'d20-BTN-BB-4jam'],replayFrom:raiser(button),
    holding:'JsTs',
    intro:'20bb，BTN 開到 2bb，SB 棄牌。BB 拿 J♠️T♠️ 加到 6bb，看起來像拿一手有機會中順、中花的牌當詐唬。假如 BTN 推回來，你打算把它棄牌嗎？',
    question:'如果 BB 可以用 JTs 跟注全下，碰到 BTN 只跟 6bb，是不是就能少擔心 AA、KK？',
    feedback:'先把兩條線分開。推回來時，BB 有明確的價格可以計算。平跟時，留下來的是另一群牌，其中有些恰好是 JTs 最不想碰到的。',
    sections:[
      {title:'同樣加到 6bb，JTs 怎麼換到另一邊？',paragraphs:[
        'HJ 開到 2bb，碰到 BB 加到 6bb，四組 JTs 都跟。BB 自己卻只有 6.2% 會拿 JTs 加到 6bb，加權約四分之一組。翻牌如果能讓 JTs 做成順子或拿到順子聽牌，這手牌大多出現在 HJ 的跟注範圍裡。',
        '換成 BTN，JTs 一開始就有 68% 直接推 20bb。剩下 32% 開到 2bb，碰到 6bb 也全部跟注，只留下 1.28 組。BB 的 JTs 卻有 74% 加到 6bb，另外 26% 直接推。兩邊的組數反過來了。'
      ],chart:chart('翻牌還沒發，兩家各帶進幾組 JTs？',()=>[bigBlind,button].flatMap(m=>[
        [m.opener+' 跟',flat(m,'JTs')],['BB 對 '+m.opener,jacks(m)]]),
        '兩個位置拿 JTs 面對 6bb 都每次跟注。但 BTN 拿到 JTs 時，有超過一半的機會直接全下，根本走不到這裡。',['call','raise','call','raise'],' 組')},
      {title:'BB 加到 6bb，還有十四個大盲要投入',paragraphs:[
        '在 BB 剛拿到 JTs 時，平跟 2bb 的 EV 是 1.510bb，加到 6bb 和直接推都是 1.513bb。這幾個選擇接近到有可能落在收斂誤差裡，沒有必要硬切出一個唯一打法。',
        '但選了 6bb，BTN 推回來，現在看著 27.5bb 的底池，補 14bb 就能攤牌。平分算一半，拿回最終 41.5bb 的 33.73% 就能打平。這個決定比第一輪清楚得多，JTs 跟注比棄牌多 1.954bb，原解全部跟注。',
        '換成 T9s、98s，甚至 87s，走到這裡也全部跟注。BB 還有 15% 拿 J5o 加到 6bb，碰到推的範圍格卻落在棄牌。J5o 這一步只有概略頻率，圖裡只比較有逐手 EV 的同花連張。'
      ],chart:chart('面對 BTN 推，BB 跟注比棄牌多多少？',()=>['JTs','T9s','98s','87s'].map(h=>[
        h,gap('d20-BTN-BB-4jam',h,'C','F')]),
        '87s 甚至比 98s 多一點。手牌兩張都小一級，面對同一批推回來的牌，跟注的價值也不一定照點數排。','call','bb')},
      {title:'拿到 J♠️T♠️，擋住的是推還是跟？',paragraphs:[
        'BTN 的 AJo、ATo 有十二組不同花，各拿掉三組會用到 J♠️ 或 T♠️ 的搭配。剩下九加九共十八組，全部反推。這兩手都有一張牌跟 JTs 重疊，另一張是 A，很容易讓 BB 中一對還輸。',
        '再拿 QQ、KK、AA 比較。三手也一共十八組，BB 的底牌一組都沒擋到。BTN 卻全部跟 6bb。拿 AA 平跟的 EV 甚至比推多 0.866bb。只跟能留住 J5o 之類原本碰到全下很可能先棄牌的牌，代價是讓對方看到有機會反超的翻牌。'
      ],chart:chart('固定 BB 拿 J♠️T♠️，BTN 留在哪裡？',()=>[
        ['QQ 以上跟',['QQ','KK','AA'],'C'],['QQ 以上推',['QQ','KK','AA'],'RAI'],
        ['AJo、ATo 跟',['AJo','ATo'],'C'],['AJo、ATo 推',['AJo','ATo'],'RAI']
      ].map(([label,group,code])=>{
        const n=nodes[caller(button)],i=n.actions.findIndex(a=>a.code===code);
        return [label,group.reduce((t,h)=>t+comboWeight(h,n.hands[h],i)*available('JTs',h)/classSize(h),0)];
      }),'這五手只占 BTN 範圍的一部分。BB 確實擋到六組推，但不能從這幾手直接算出 BTN 推的總機率。',['call','jam','call','jam'],' 組')},
      {title:'翻出 AKT，BB 自己有多少最大順？',paragraphs:[
        '現在走 BTN 跟注這條線。底池 13.5bb，各剩 14bb。翻出 A❤️K🔷T❤️，BB 拿 J♠️T♠️，底對加一個卡順。轉牌補 Q 就是最大順，但如果對方已經有 QJ，這張 Q 也只是讓兩家暫時平手。',
        '先數對方的 QJ。換回 HJ，QJs 全部跟注，QJo 全部棄牌，一共四組。BTN 卻多跟了 40.5% 的 QJo，加起來有 8.86 組。BB 手裡的一張 J 各能擋掉四分之一。扣完以後，BTN 的順子還是超過 HJ 的兩倍。',
        'BB 自己呢？面對 BTN，QJs 和 QJo 都沒有加到 6bb。BB 雖然能有三組 AA 和三組 KK 中暗三條，BTN 一組也沒少，還多了這批最大順。BB 是翻前最後加注的人，到了翻牌，最強的那批牌卻在對方手上。'
      ],chart:chart('AKT 上，兩位開池方能留下幾組 QJ？',()=>[false,true].flatMap(blocked=>[bigBlind,button].map(m=>[
        m.opener+(blocked?' 扣 J♠️':' 全部'),round(['QJs','QJo'].reduce((t,h)=>t+
          flat(m,h,blocked?available('JTs',h):classSize(h)),0),3)])),
        '手上另一張 T 不擋 QJ，卻讓對方的 TT 只剩一種花色搭配。要評估一手牌擋到多少強牌，兩張底牌要分開算。',null,' 組')},
      {title:'同樣被 QJ 壓住，為什麼可以打回八成？',paragraphs:[
        '把 A❤️ 換成 9❤️，翻成 K🔷T❤️9❤️。兩邊的 QJ 一組都沒變，仍是最大順。可是 BB 打進來的 T9s 現在中兩對，98s 有一對，87s 等 6 或 J 就能成順。剛才那張 A high 牌面，87s 想成順還得連補兩張。',
        '這次 J♠️T♠️ 也從底對變成中對。拿這手考慮小注，可以先找 BTN 的 98s，看看是否有更差的一對願意跟注。如果決定過牌，還要想到對方的 87s。BTN 面對 6bb 只跟了 5.5% 的 87s，反而是自己這邊比較常帶著這手雙頭順。',
        '回頭驗證整體策略。AKT 對 HJ 時，BB 先打約八成，對 BTN 只剩一成多。換成 KT9，對手一樣是 BTN，BB 又打回八成多，而且幾乎全是小注。只看哪一邊擁有最大順，解釋不了後兩張牌面的落差。',
        'KT9 上大盲拿 J♠️T♠️，轉牌 Q 的價值也得看對手。碰到 QJ，自己追上了也只能平分。碰到 AJ，對手還會用 A 做成更大的順子。好在 BTN 的 AJo 面對 6bb 都直接推，AJs 也只有 6% 跟注，撞到後者的機會很低。'
      ],chart:chart('BB 先下注，先換對手再換一張牌',()=>{
        const {peer,item}=boards(button);
        return [['對 HJ AKT',boards(previous).rows.mean.bet],['對 BTN AKT',peer.bet],['對 BTN KT9',item.bet]];
      },'最後兩列，BB 打不超過 40% 底池的頻率分別是 16.61% 和 82.81%。這是全範圍的調整，無法從這張圖讀出 J♠️T♠️ 自己有多常下。','raise')}
    ],
    transfer:'BTN 只跟 6bb，BB 拿 J♠️T♠️，KT9 上想靠轉牌一張 Q 反超。有哪兩手很容易讓你高估這張牌？',
    resolution:'碰到 QJ，只會追到同一條順子。碰到 AJ，對方會做出 A high 順。再看翻前，BTN 的 AJo 全部直接推，AJs 也只有 6% 跟，碰到後者的機會其實少得多。',
    rule:'先分清楚對手推回來和跟進來各留下什麼。翻牌再找最大牌和中間那群能跟注的牌。前者不變，後者換了一批，小注的價值就可能差很多。'
  }),
];
