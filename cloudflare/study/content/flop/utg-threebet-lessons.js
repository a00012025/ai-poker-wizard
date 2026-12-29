import {reportExample} from './short-report-study.js';
import reports from '../../matchups.json' with {type:'json'};
import nodes from '../../data.js';
import {lookup} from '../../matchups.js';
import {distribution} from '../../report-outliers.js';
import {chart} from '../../lesson-chart.js';
import {classSize} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';

const setup=(defender,role,family)=>({depth:20,pot:'3bet',opener:'UTG',defender,role,family,spread:'matched'});
const plus=setup('UTG+1','oop','pairLow'),lj=setup('LJ','ip','gap2');
const hj=setup('HJ','oop','mono'),co=setup('CO','oop','gap1');
const btn=setup('BTN','oop','run'),sb=setup('SB','oop','jack'),bb=setup('BB','oop','pairHigh');
const caller=m=>'d20-UTG-'+m.defender+'-3';
const aggressor=m=>nodes[caller(m)].parent;
const report=m=>lookup(reports,m.depth,m.pot,m.opener,m.defender);
const pair=m=>distribution(report(m),m.role,m.family,m.spread);
const round=(n,d=2)=>+n.toFixed(d);
const raiseIndex=n=>n.actions.findIndex(a=>!a.jam&&a.code.startsWith('R'));

// Count the exact preflop class surviving the illustrated public cards.
// The opponent's private cards and any later check remain unspecified.
function remaining(id,hand,available=classSize(hand)){
  const n=nodes[id];
  const i=n.actor==='UTG'?n.actions.findIndex(a=>a.code==='C'):raiseIndex(n);
  return round(available*comboWeight(hand,n.hands[hand],i)/classSize(hand),3);
}
const flat=(m,...args)=>remaining(caller(m),...args);
const three=(m,...args)=>remaining(aggressor(m),...args);

// The published reraisers have all 169 classes. Normalize before rounding,
// especially on the button where the entire 5bb branch is under one combo.
function kingQueenShare(m){
  const n=nodes[aggressor(m)],hands=n.hands,i=raiseIndex(n);
  const total=Object.entries(hands).reduce((s,[h,d])=>s+comboWeight(h,d,i),0);
  return round(100*comboWeight('KQo',hands.KQo,i)/total);
}

function lesson(slug,matchup,focus,{tags,extra=[],...body}){
  return {
    id:'utg-threebet-'+slug,matchup,focus,
    tags:['Chip EV','20bb','3bet','UTG',matchup.defender,...tags],
    nodeIds:[caller(matchup),aggressor(matchup),...extra],...reportExample(matchup,body)
  };
}

export const utgThreebetLessons=[
  lesson('nines',plus,'A9s',{
    title:'UTG 跟完 3bet，翻出一對 9 要不要領打？',
    tags:['低疊牌面','領打','葫蘆'],extra:[caller(hj),aggressor(hj)],
    lead:{board:'Ah9h9d',hero:'UTG'},
    intro:'20bb，UTG 開到 2bb，UTG+1 加到 5bb，後面六家都棄牌，UTG 跟。翻牌 A❤️9❤️9🔷，UTG 超過一半的時候會先下注。只把 A❤️ 換成 J❤️，幾乎每次都過牌。兩次都是 UTG 拿得到比較多的 9，為什麼差這麼多？',
    question:'除了 9x，UTG 還能拿哪些牌領打，向 UTG+1 拿價值？',
    feedback:'先挑一手 A♠️5♠️。面對 KK，翻出 A 的時候領先，換成 J 的時候只能拿 A 當踢腳。換成 T♠️9♠️，兩次都能打贏 KK。只比較哪家有三條，會漏掉第一手牌的差別。',
    sections:[
      {title:'有些大對子根本不會看到翻牌',paragraphs:[
        'UTG 已經放了 2bb，補 3bb 後底池 12.5bb，兩家各剩 15bb。在這麼淺的底池，拿 AA 就算翻前只跟，翻牌以後還是有機會打光。要是現在就推，對手連拿 KQo 在翻牌中一對的機會都沒有。',
        '不過，慢打 AA 不代表接下來幾手大對子也照跟。這份解裡 UTG 的 KK、QQ、99 都在翻前全下。拿 99 改成跟，單次 EV 只少 0.048bb，換成 KK 則少 0.655bb。兩手牌看起來全部直接推，簡化錯的代價差很多。',
        '輪到 UTG+1 這邊，KK、QQ 卻各有六組會加到 5bb。等一下要找願意跟注的牌，這十二組都值得算進去。'
      ],chart:chart('UTG 面對 5bb，跟入池的組數',()=>['AA','KK','QQ','99','A9s'].map(h=>[h,flat(plus,h)]),
        '在 A99 上，UTG 用 AA 和 A9s 都能拿到葫蘆，卻不會有四條。因為前一步 99 已經全下了。','call',' 組')},
      {title:'把已經翻出來的 9 扣掉',paragraphs:[
        '9❤️ 和 9🔷 都在桌上，同花 A9 只剩黑桃和梅花兩種。UTG 拿到 A9s 有 89% 會跟這筆 3bet，兩種花色合計 1.78 組。UTG+1 只有 46% 拿 A9s 加到 5bb，同樣兩種花色，剩下 0.92 組。',
        '再看 T9s 和 98s。UTG 兩手都可能有，UTG+1 兩手都不會加到這裡。反過來，UTG+1 有 15% 拿 99 做非全下 3bet，所以牌堆裡最後那一組 9♠️9☘️ 還要乘上 0.15。圖中的組數分別從各家翻前算起，尚未指定另一家的底牌。',
        'A❤️ 換成 J❤️，這幾手牌的組數都不變。改變的是 A9 由葫蘆退回三條，還有原本拿 A5、AT、AQ 的人，現在連中對都沒有。'
      ],chart:chart('翻出兩張 9，雙方各還有哪些牌',()=>[
        ['UTG A9s',flat(plus,'A9s',2)],['對手 A9s',three(plus,'A9s',2)],
        ['UTG T9s',flat(plus,'T9s',2)],['UTG 98s',flat(plus,'98s',2)],['對手 99',three(plus,'99',1)]],
        '即使不算其他帶 9 的牌，UTG 光靠 T9s 和 98s 就有三組半以上。這件事同時適用兩個翻牌，解釋不了領打率的落差。',null,' 組')},
      {title:'小注問的是 KK 和 QQ 願不願意跟',paragraphs:[
        'A❤️9❤️9🔷 上，UTG 的 A♠️5♠️ 約 71.5% 打 3.4bb。對面的 KK 和 QQ 全跟。這十二組牌裡，KK 尤其值得先收費。UTG 若選擇過牌，KK 約 73% 也過牌，QQ 卻只有約 25%。要留意的是，AKs 和 AJo 也都跟，自己就得帶著較小的踢腳繼續打。',
        '換到 J❤️9❤️9🔷，UTG 就算拿到 K♠️J♠️，KK 和 QQ 仍然領先。要從更弱的牌收費，得往沒中的高張找。UTG+1 翻前加到 5bb 的 KQo 有 4.38 組，手裡那張 K♠️ 還會先擋掉四分之一。',
        '翻牌報表裡，兩個翻牌的平均攤牌勝率只差 0.4%，A high 這邊領打卻多了將近 57%。單看 A99，打 3.4bb 的頻率是 55.8%。換成 J99，用同樣的邏輯找 KK、QQ 收費就已經行不通了。'
      ],chart:chart('UTG 先行，兩個翻牌的勝率和領打率',()=>{
        const {peer:a,item:j}=pair(plus);
        return [['A99 勝率',a.eq],['J99 勝率',j.eq],['A99 領打',a.bet],['J99 領打',j.bet]];
      },'J99 的平均勝率還高一點。先別急著把勝率換成下注頻率，兩邊領先的那批牌，能找到的跟注對象不一樣。',[null,null,'raise','raise'])},
      {title:'記住這個例外，會不會反而打太多？',paragraphs:[
        '這裡的低疊牌面是指 22 到 99 配一張不同點數的牌。把 1,755 類翻牌按實際組合數攤開，有 2,304 種落在這一家族。這一步只算翻牌本身，沒有再依兩家的手牌調整出現機率。',
        '其中 1,956 種，UTG 領打不到一成。剛剛看到的 A❤️9❤️9🔷 剛好站在最高點。假設把它當成一般有三條優勢的打法，連 J high、T high 都照打，會把很少數的例外用到一大堆不同的局面。',
        '再換 HJ 用同樣的尺寸 3bet。翻出相同的 A99 和 J99，UTG 分別領打 54.72% 和 0.1%。這個差異值得帶到別的位置檢查。最先核對的還是那一批能被頂對收費的大對子，翻前剩下多少。'
      ],chart:chart('低疊牌面按 UTG 領打率分組',()=>{
        const {bins:b}=pair(plus);
        return [['低於 10%',b[0]],['10 至未滿 30%',b[1]+b[2]],['30 至未滿 50%',b[3]+b[4]],['50% 以上',b.slice(5).reduce((s,n)=>s+n,0)]];
      },'領打一半以上的翻牌只占約 1%。碰到兩張 9，旁邊那一張高牌才是決定要不要多花時間分析的線索。',null,' 種')}
    ],
    transfer:'如果對手很常拿 KK、QQ 直接推呢？',
    resolution:'兩手牌先在翻前離開，非全下 3bet 裡願意跟注、又輸給 A5的口袋對就變少。再查替代它們的是較差的 A、較好的 A，還是沒中的高張，這三種改動對薄價值下注的影響都不同。',
    rule:'疊牌面先數三條，再問一對能從哪裡收費。光看三條的組合數，還不足以決定要不要領打。'
  }),
  lesson('tens',lj,'88',{
    title:'LJ 兩次都有 56% 勝率，為什麼一次打小、一次分兩種尺寸？',
    tags:['雙缺口','延續下注','口袋對','兩對'],extra:['c20-UTG'],
    lead:{board:'Td9h6h',hero:'LJ',afterCheck:true},holding:'8s8c',
    intro:'20bb，UTG 開到 2bb，LJ 3bet 到 5bb，只有 UTG 跟。翻牌 T🔷9❤️6❤️，UTG 過牌。LJ 拿 8♠️8☘️，有一對，補一張 7 還能成順。把 9❤️ 換成 8❤️，現在是暗三條。這一張牌對整個範圍有多大影響？',
    question:'如果兩次輪到 LJ 時，平均勝率都在 56% 左右，要用同一套打法嗎？',
    feedback:'只看自己多了幾組暗三條，很容易猜第二次會打更大。實際上，第二次多出來的下注幾乎全在小注，而且原本打大的那一部分也大幅減少。',
    sections:[
      {title:'先固定 UTG 已經過牌',paragraphs:[
        '兩個翻牌都有兩張紅心。T96 拿 87 能成順，T86 則要拿 97，所以報表都歸在雙缺口。不過，能排出五張順子是一回事，翻前有沒有人會拿那兩張牌走到這裡，還得另外查。',
        '回到牌局，UTG 在 T96 有約 8.5% 會先下注，T86 只約 2.3%。現在只看 UTG 過牌後，LJ 面對那一段範圍的勝率與下注頻率。這兩個勝率不能直接拿去跟 UTG 還沒行動時的勝率相加。',
        '結果相差不到 0.2%，輪到 LJ 時的下注頻率卻從三分之二變成近乎全打。先看改變的是哪些尺寸，才能判斷該往哪種牌找原因。'
      ],chart:chart('UTG 過牌後，LJ 的平均勝率與下注頻率',()=>{
        const {peer:n,item:e}=pair(lj);
        return [['T96 勝率',n.eq],['T86 勝率',e.eq],['T96 下注',n.bet],['T86 下注',e.bet]];
      },'在 T86 上，LJ 平均勝率略低卻多打約 29%。若只靠勝率決定有多少手牌下注，反而會把兩邊的下注頻率排反。',[null,null,'raise','raise'])},
      {title:'消失的除了過牌，還有超過 40% 底池的下注',paragraphs:[
        '把每個翻牌各自想成一百次輪到 LJ。T96 大約三十三次過牌，三十六次打小，另外三十次超過 40% 底池。分母包含過牌，所以三十六次小注已經占所有下注的一半以上。',
        'T86 的小注卻有九十二次。即使把 T96 的三十三次過牌全部挪過來，還差二十幾次。只看總下注頻率，很容易錯過這麼大一段從大注移到小注的變化。',
        '算一下後手。底池 12.5bb，兩家還有 15bb。假設下注 25% 底池被跟，轉牌用剩下的 11.875bb 全下，也才約六成三池。用小注，照樣保留下一街打光的空間。這是尺寸試算，報表只把 40% 底池以內合計成一類。'
      ],chart:chart('LJ 打小、打大的頻率',()=>{
        const {peer:n,item:e}=pair(lj);
        return [['T96 小注',n.small],['T86 小注',e.small],['T96 大於四成',round(n.bet-n.small)],['T86 大於四成',round(e.bet-e.small)]];
      },'T86 上約 96% 的下注都不超過 40% 底池。這個比例用 91.82 除以 95.78，回答的是已經要下注時怎麼選尺寸。','raise')},
      {title:'9 和 8 看起來只差一點，翻前已經分開了',paragraphs:[
        'UTG 的 99 面對 5bb 全部推，88 全部跟。LJ 那邊也有同樣的分界。99 遇到開池直接推，88 則有 64% 加到 5bb，其餘推。兩家都不會帶著 99 到這個翻牌。',
        '所以把 9 換成 8，兩邊都多了暗三條，卻沒有人少掉一組 99 的暗三條。LJ 還有 TT 的一部分會先加到 5bb，UTG 的 TT 也有一小部分平跟。要說「這張牌只幫到 LJ」，第一步就過不了。',
        '這個分界可以直接用在複盤。假設坐在 LJ，遇到一個拿 99 比較常平跟、88 反而會推的 UTG，對手的暗三條就從 T86 搬到 T96。先用自己這場比賽的有效籌碼重畫一次，再搬用翻牌的尺寸。'
      ],chart:chart('從兩家翻前的選擇算到翻牌前',()=>[
        ['UTG 88',flat(lj,'88')],['UTG 99',flat(lj,'99')],['LJ 88',three(lj,'88')],['LJ 99',three(lj,'99')]],
        '兩家的 99 都先推了。LJ 少走 5bb 那條路，UTG 則在面對 5bb 時離開。兩次篩選發生在不同的決策。',['call','call','raise','raise'],' 組')},
      {title:'同樣拿超對，對面可以拿哪些牌繼續？',paragraphs:[
        '假設 LJ 拿 K♠️K☘️。T🔷9❤️6❤️ 上，UTG 會拿全部 T9s 跟這筆 3bet，剩下黑桃和梅花兩組頂兩對。8♠️8☘️ 雖然落後，還可以補到 7 成順。這些牌面對大注的考量，跟只有兩張高牌的 AQ 很不一樣。',
        '換成 T🔷8❤️6❤️，T9s 只剩一對，補到 7 一樣能成順。現在 KK 有機會向 T9s 拿價值，但也會撞上三組 88。如果自己改拿 8♠️8☘️，另一家不可能同時有 88，反而該找頂對、同花聽牌或更小的暗三條來跟注。',
        '圖把兩家分開算到發牌為止，還沒扣自己拿的底牌或 UTG 的領打。這些例子說明為什麼需要拆開看頂對以上的牌，單靠幾組暗三條，推不出 KK 在原解裡每個尺寸打多少。'
      ],chart:chart('只扣公共牌，哪些牌已經打贏超對',()=>[
        ['T96 UTG T9s',flat(lj,'T9s',2)],['T86 UTG 88',flat(lj,'88',3)],
        ['T86 LJ 88',three(lj,'88',3)],['兩面 LJ TT',three(lj,'TT',3)]],
        'LJ 在 T86 補進約兩組 88，UTG 同時多三組。翻牌後能打大，還得看拿到大對時會遇上多少願意跟的較差牌。',null,' 組')}
    ],
    transfer:'T96 上該不該先怕 87s？',
    resolution:'UTG 在 20bb 這桌沒有開 87s，LJ 也沒有用它加到 5bb。若換成較深、兩家都會留同花連張的牌局，才需要把這批成順組合放回來。',
    rule:'比較兩個很像的翻牌，把過牌、小注和大注拆開。再查雙方有哪些包含那張牌的組合，翻前就會全下。'
  }),
  lesson('hearts',hj,'KQs',{
    title:'三張紅心，K❤️ 在手上和在桌上差多少？',
    tags:['同花面','阻擋牌','暗三條','領打'],extra:[caller(lj),aggressor(lj)],
    lead:{board:'Ah7h6h',hero:'UTG'},holding:'KhQh',
    intro:'20bb，UTG 開到 2bb，HJ 加到 5bb，後面四家都蓋牌，UTG 跟。翻出 A❤️7❤️6❤️，UTG 拿 K❤️Q❤️ 是目前最大的同花。假如把 7❤️ 改成 K❤️，HJ 加到 5bb 的牌裡，能成花的組合全被擋掉。這樣 UTG 還能繼續主動下注嗎？',
    question:'對方愈難有同花，自己就愈可以領打？',
    feedback:'在這兩個翻牌上恰好相反。先把 K❤️ 分別放到兩家的手裡，再把它發到桌上。這麼做會發現，跟著消失的除了同花，還有一整批可以拿來打小注的牌。',
    sections:[
      {title:'先縮小到同一組同花面',paragraphs:[
        '打開這場的報表，同花面平均約有 16% 的時候 UTG 會領打，幾乎全是 40% 底池以內。把 A❤️ 和 6❤️ 留下來，只換中間那一張，結果剛好落在差很遠的兩端。',
        'A❤️7❤️6❤️ 上，UTG 約六成二先下。換成 A❤️K❤️6❤️，剩下約百分之一。這是整個 UTG 跟注範圍在行動前的策略，還沒有把任何一手牌單獨挑出來。',
        '同花面共有 1,144 種實際組合，領打率達六成的只有四種。也就是把 A76 的三張牌一起換成黑桃、方塊或梅花。這種刻意挑出來的極端例子，最適合用來檢查哪個條件一拿掉，原本的判斷就不適用。'
      ],chart:chart('UTG 的領打率，固定三張同花',()=>{
        const d=pair(hj);
        return [['全部同花面',d.average],['A76',d.peer.bet],['AK6',d.item.bet]];
      },'A76 是這個家族裡領打最多的例子。要找出它的特殊性，可以從誰拿得到 K 高的兩張紅心開始。','raise')},
      {title:'翻前會跟 KQs，到了這裡才有 K❤️Q❤️',paragraphs:[
        'UTG 的 KQs、KJs、KTs 都會跟到 5bb。A❤️7❤️6❤️ 上，各有一組兩張紅心的同花。三手當中，K❤️Q❤️ 最大。換成 K❤️J❤️ 和 K❤️T❤️，雖然不能把它們跟最大同花畫上等號，卻都擋掉了 K❤️Q❤️。',
        'HJ 拿 KQs 和 KJs 都沒有用 5bb 這個尺寸，KTs 有 36%。再往下找，所有不含 A 的同花牌，只有 KTs 會加到這裡。至於 HJ 加進來的 AKs、AJs、ATs、A9s，紅心那一組都被桌上的 A❤️ 擋掉了。',
        '所以 UTG 真拿到 K❤️Q❤️ 時，HJ 連那 0.36 組 K❤️T❤️ 也沒有。現在小注想找的跟注方就得往一張紅心的牌或暗三條找。這也是為什麼從自己有多強，還要再多想一步到自己擋掉了誰。',
        'UTG 的 KQo 有約 27% 會跟 HJ 的 3bet。翻出 A❤️7❤️6❤️，拿 K❤️Q♠️ 也能擋住對手所有帶 K❤️ 的同花，自己卻要再補一張紅心才能成花。和 K❤️Q❤️ 相比，現在下注被推，能不能跟得起就完全不同。'
      ],chart:chart('A❤️7❤️6❤️，帶 K❤️ 的同花',()=>[
        ['UTG KQs',flat(hj,'KQs',1)],['UTG KJs',flat(hj,'KJs',1)],
        ['UTG KTs',flat(hj,'KTs',1)],['HJ KTs',three(hj,'KTs',1)]],
        '這裡只算兩張紅心。一旦 UTG 確定持有 K❤️，HJ 就不可能同時拿到圖中最後一手，也不能再把帶 K❤️ 的同花聽牌算成跟注對象。',null,' 組')},
      {title:'同花消失，暗三條卻換邊',paragraphs:[
        '把 7❤️ 換成 K❤️，HJ 確實一組成花都沒有了。可是 UTG 也同時失去剛才那三組帶 K❤️ 的同花，手上若是 77，還會從暗三條退回一個小對子。',
        '這裡有個很容易忘記的翻前分配。UTG 的 77 都跟，KK 都推。HJ 的 KK 卻都加到 5bb。換完那一張，UTG 少了三組 77 的暗三條，HJ 則多了三組 KK 的暗三條。UTG 在兩面都還有機會用 66 和 AA 中暗三條。',
        '而且 HJ 還有 AKs 的兩對。UTG 的 AKs 和 AKo 卻都在翻前全下。拿 A♠️J♠️ 想下小注，現在多了一批很難棄牌又領先自己的牌。就算自己有同花優勢，也得問其餘的牌拿什麼去下注。'
      ],chart:chart('換一張牌，誰能拿到新增的暗三條',()=>[
        ['A76 UTG 77',flat(hj,'77',3)],['A76 HJ AA',three(hj,'AA',3)],
        ['AK6 HJ KK',three(hj,'KK',3)],['AK6 UTG KK',flat(hj,'KK',3)]],
        'HJ 的 AA 在兩面都能成暗三條。翻出 K 以後又多了 KK，UTG 少的那三組 77 卻沒有 KK 能補回來。',null,' 組')},
      {title:'改成 LJ 加注，保留一張小牌再試一次',paragraphs:[
        '換到 LJ 也加到 5bb，UTG 一樣跟。在 A❤️7❤️6❤️ 上，UTG 有七成先下。這次留下 7❤️，換掉 6❤️。翻成 A❤️K❤️7❤️ 以後，UTG 還是只打不到百分之二。',
        'A❤️K❤️6❤️ 上，77 只有一對，66 卻能中暗三條。換成 A❤️K❤️7❤️，就換 77 中暗三條。兩桌共同的變化是 K❤️ 從牌堆移到桌面，UTG 沒辦法再拿 K❤️ 做成同花，KK 則都只在 3bet 的那家。',
        '這還不能把頻率差全部算在 K❤️ 身上。兩家的範圍都變了，A76 上還可能有人拿到同花順聽牌。比較能帶回牌桌的判斷，是把最大同花、暗三條和有一張高紅心的牌分開看，確認哪一群願意讓底池繼續變大。'
      ],chart:chart('對手都加到 5bb，UTG 在同花面上先下',()=>{
        const a=pair(hj),b=pair({...lj,role:'oop',family:'mono'});
        return [['對 HJ A76',a.peer.bet],['對 HJ AK6',a.item.bet],['對 LJ A76',b.peer.bet],['對 LJ AK7',b.item.bet]];
      },'換成 LJ，少的是另一組小暗三條。兩次只要桌上多一張 K❤️，UTG 都幾乎停止領打。','raise')}
    ],
    transfer:'如果只拿到 K❤️，另一張是 Q♠️ 呢？',
    resolution:'UTG 的 KQo 有 27% 會跟 HJ 這筆 3bet。A❤️7❤️6❤️ 上，這組牌跟成花一樣排除對手的 K❤️，自己卻還需要第四張紅心。過牌要考慮對手下大之後怎麼辦，先下也要考慮被推。光憑阻擋牌不能指定它的行動。',
    rule:'同花面上，把自己擋到的強牌和原本想找來跟注的同花聽牌一起扣掉。再看拿不到那張關鍵花色時，還有幾組暗三條、兩對願意打大。'
  }),
  lesson('straight',co,'JTs',{
    title:'CO 加到 5bb，UTG 為什麼在 J98 反而先打大？',
    tags:['單缺口','順子','聽牌','罕見路線'],extra:['c20-UTG',aggressor(hj),'d20-UTG-BTN-2'],
    lead:{board:'Jh9d8c',hero:'UTG'},holding:'JsTs',
    intro:'20bb，UTG 開到 2bb，CO 加到 5bb，BTN 和兩盲都蓋牌，UTG 跟。翻牌 J❤️9🔷8☘️，UTG 拿 J♠️T♠️。頂對加雙頭順，想先下注收費，也想留給 CO 延續下注。先從哪一邊的範圍想起？',
    question:'看到 CO 只加到 5bb，能直接套用前一個位置的 3bet 範圍嗎？',
    feedback:'這個位置差一席就多了一條很常走的路。CO 有八成以上的 AA 和 KK 只跟 2bb，反而讓原本很普通的 5bb 加注，成了要特別小心解讀的罕見分支。',
    sections:[
      {title:'先確認大部分的牌走去哪裡',paragraphs:[
        'HJ 面對 UTG，這套解只給棄牌、加到 5bb 和全下。到了 CO，開始可以平跟。CO 拿 AA 有 98% 跟注，KK 有 91% 跟注，AKo 則直接推。前面那套用六組 AA 和六組 KK 加到 5bb 的打法，在這裡完全不一樣。',
        '看全範圍，CO 平跟 8.32%，直接推 5.2%，加到 5bb 只剩 0.17%。再往後一席，BTN 的 5bb 更少。三條線只要看錯一條，算進翻牌的組合就會差很多。',
        'CO 用 KK 平跟與加到 5bb 的 EV 在原表只差 0.001bb，這種差距可能受收斂精度影響。以下研究的是已經發生這次非全下 3bet 以後，哪張翻牌值得換思路。遇到習慣拿所有大對加注的對手，還要先把這一段改回去。'
      ],chart:chart('UTG 開到 2bb，各家加到 5bb 的比例',()=>[hj,co,btn].map(m=>[m.defender,rate(aggressor(m),'R5')]),
        '同樣面對 UTG 開到 2bb，從 HJ 到 CO，加到 5bb 的頻率縮到原先約二十分之一。HJ 沒有平跟選項，CO 卻連 AA 都大多平跟。','raise')},
      {title:'把 J 換成 6，先看誰湊得出五張順子',paragraphs:[
        'J❤️9🔷8☘️ 上，QT 和 T7 都能成順。UTG 不開 T7，QTs 卻全開。面對 CO 加到 5bb，UTG 拿 QTs 跟注的 EV 是 0.025bb，推卻是負 1.074bb。四種花色都能拿到，乘上翻前 69% 的跟注率，這張翻牌就有 2.76 組最大順。要是把這手邊緣跟注全棄了，翻到 J98 時就會少掉這一整段強牌。',
        'CO 這條路裡沒有 QT 或 T7。把 J❤️ 換成 6❤️，現在能成順的兩手是 T7 和 75。這兩手 UTG 都不開，CO 也沒有拿來加到 5bb。兩個翻牌都只差一個缺口，實際能成順的範圍卻從只有一家有，變成兩家都沒有。',
        '那 986 就沒有強牌嗎？UTG 拿 66 會跟到翻牌，補進三組暗三條。J98 上 UTG 的 JJ 則只剩約 1.68 組。光看這一張換牌對暗三條的影響，反而會以為 986 更適合打大。'
      ],chart:chart('UTG 只扣公共牌，兩張翻牌上的順子與暗三條',()=>[
        ['J98 的 QTs',flat(co,'QTs')],
        ['J98 的 JJ',flat(co,'JJ',3)],['兩面 88',flat(co,'88',3)],
        ['兩面 99',flat(co,'99',3)],['986 的 66',flat(co,'66',3)]],
        '翻牌前 99 幾乎都推了，88 卻留下不少。J 換成 6 以後，暗三條增加，能打贏所有暗三條的順子反而消失。',null,' 組')},
      {title:'中一對的牌，有沒有機會跟著打大？',paragraphs:[
        '拿回 J♠️T♠️。在 J❤️9🔷8☘️ 上，碰到 KK，現在還落後，但再一張 J 能成三條、T 能成兩對、Q 或 7 還可能成順。對手若拿 AJo，原本想補的 J 就不夠了。算能靠哪些牌反超，得先說對手拿什麼。',
        '同樣拿 J♠️T♠️，換到 9🔷8☘️6❤️，雙頭順還在，頂對卻沒了。面對 CO 的 AQ 或 AK，前一個翻牌可以先收費，這裡卻是自己需要追。圖裡另外兩手也受影響。AJ 少了一對，T9s 則從一對加雙頭順，變成一對加卡順。',
        '因此在 J98 上，想和順子一起組成下注範圍的牌，至少找得到幾手現在就能打贏高張、被大對跟還有機會改善的組合。照搬到 986，就得重新回答這些牌被跟注時還剩什麼。'
      ],chart:chart('J❤️9🔷8☘️，UTG 翻前跟進的部分成對牌',()=>[
        ['AJo',flat(co,'AJo',9)],['JTs',flat(co,'JTs',3)],['T9s',flat(co,'T9s',3)]],
        'AJ 的組數很多，遇到大對時卻少了 JT 的順子機會。這三列都是發完翻牌後能拿到的組數，還沒乘上任何領打頻率。','call',' 組')},
      {title:'領打增加的部分，幾乎全在 40% 底池以上',paragraphs:[
        '報表裡，UTG 在單缺口家族平均只領打約 9%。J98 卻打到 38.06%，其中只有 0.58% 是小注。986 的平均勝率少不到 1%，領打率卻只剩 0.03%。',
        '站在 CO 的角度，假設拿 K♠️K☘️，底池 12.5bb，UTG 先下半池。跟了以後，轉牌底池 25bb，後手只剩 8.75bb。現在就要想，哪些牌願意在沒有改變順子結構的轉牌繼續打，哪幾張 T 或 Q 會讓剛才的頂對加聽牌反超。',
        '半池在這裡只用來算後手。原報表把所有超過 40% 底池的下注合計，無法從這個數字指定 JTs 的尺寸，也沒有給出 CO 拿 KK 的跟注率。'
      ],chart:chart('UTG 先行，兩個單缺口翻牌的差別',()=>{
        const {peer:j,item:s}=pair(co);
        return [['J98 勝率',j.eq],['986 勝率',s.eq],['J98 領打',j.bet],['986 領打',s.bet]];
      },'在這個少見的翻前分支上，J98 剛好是同家族領打最多的一面。把它和只換一張的 986 並排，才看得出順子和頂對一起改變的份量。',[null,null,'raise','raise'])}
    ],
    transfer:'如果 CO 這次只是平跟 2bb 呢？',
    resolution:'先把 CO 那批只跟的 AA、KK 加回去，接著問後面三家有沒有再加注。就算最後還是兩人看翻牌，底池和後手也都不同，已經不能用這裡的 38% 估算。',
    rule:'遇到可能成順的翻牌，先確認兩邊翻前到底有沒有那手順子。再看哪一家的頂對同時帶聽牌，被大對跟也有機會改善。'
  }),
  lesson('nut-share',btn,'KQo',{
    title:'BTN 的 KQo 只剩 0.06 組，翻出 JT9 還要怕嗎？',
    tags:['三連','最大順子','範圍占比','罕見路線'],extra:[aggressor(plus),aggressor(co)],
    lead:{board:'Th9d8c',hero:'UTG'},holding:'QsJs',
    intro:'20bb，UTG 開到 2bb，BTN 加到 5bb，兩盲棄牌，UTG 跟。翻牌 T❤️9🔷8☘️，UTG 拿 Q♠️J♠️ 就是最大順子。只把 8☘️ 換成 J☘️，UTG 連不同花 KQ 都能湊出最大順子，怎麼反而整段範圍都過牌？',
    question:'看到 BTN 只有零點零幾組 KQo，可以直接把它劃掉嗎？',
    feedback:'如果其他牌也只剩零點零幾組，就很難這樣做。這兩個翻牌看起來都有很多順子可打，最值得追的卻是對手拿到最大順子的機會，跟著換牌變了多少。',
    sections:[
      {title:'有多少組 KQo 真的加到 5bb？',paragraphs:[
        '面對這筆開池，BTN 拿 KQo 幾乎都平跟，只有 0.5% 加到 5bb。先不看公共牌和對手底牌，十二種花色搭配各取 0.5%，合計 0.06 組。這個數字很小，但還有另一個很像的數字。',
        '把 BTN 面對開池的牌全部放回來看，整體加到 5bb 的比例也是約 0.06%，平跟約 12%，直接推約 5.6%。前一個 0.06 是組數，這一個才是整條路出現的頻率。',
        '拿 UTG+1 和 CO 做對照。UTG+1 會拿超過四組 KQo 加到 5bb，CO 和 BTN 加起來還不到四分之一組。如果問題是平常要花多少時間練這個分支，稀有程度當然有差。'
      ],chart:chart('各位置拿 KQo 加到 5bb 的組數',()=>[plus,co,btn].map(m=>[m.defender,three(m,'KQo')]),
        'UTG+1 拿 KQo 加到這裡的組數是 BTN 的 73 倍。要問已經看到 5bb 以後該怕誰，計算還少一個分母。','raise',' 組')},
      {title:'只看已經加到 5bb 的人',paragraphs:[
        '把每一家的 169 類手牌各自乘上走到 5bb 的頻率，再把組數加起來。UTG+1 有 49.02 組，CO 有 2.28 組，BTN 約 0.71 組。連 AA、KK 算在內，BTN 也湊不滿一組。',
        '於是同樣只看 BTN，0.06 除以 0.71，KQo 就占了約 8.45%。UTG+1 那邊用 4.38 除以 49.02，結果約 8.94%。原本七十多倍的差距，換成各自範圍內的占比，竟然連 1% 都不到。',
        '這是各家自己的翻前權重，還沒扣 UTG 的底牌或公共牌，也沒有用其他家蓋牌再加權。尤其 BTN 的分母這麼小，幾個組合稍微調整混合比例，占比就會動很多。假設其餘的牌都不變，對手光是多拿一組 AA 加到 5bb，KQo 的占比就會掉到約 3.5%。'
      ],chart:chart('加到 5bb 的牌裡，KQo 占多少',()=>[plus,co,btn].map(m=>[m.defender,kingQueenShare(m)]),
        '三個位置都在八、9% 附近。這裡只比較 KQo，不能因此推論整個範圍都長得一樣。')},
      {title:'發完三張牌，最大順子有沒有換人？',paragraphs:[
        'T❤️9🔷8☘️ 上要拿 QJ 才是最大順子。UTG 四組 QJs 都會跟到這裡，QJo 則沒有留下。BTN 連一組 QJ 都沒用來加到 5bb，較小的 J7 和 76 也沒有。這個翻牌只有 UTG 能拿到順子。',
        '換成 J☘️T❤️9🔷，UTG 有四組 KQs 和 3.3 組 KQo。BTN 沒有 KQs，剛才的 0.06 組 KQo 卻全部成了最大順子。UTG 自己的最大順子從四組增到七組多，同時也失去了只有自己拿得到的優勢。',
        '若 UTG 正好拿 K♠️Q♠️，十二種 KQo 裡有三種用到 K♠️、三種用到 Q♠️，彼此沒有重疊。扣完只剩六種，BTN 的 0.06 組又縮成 0.03 組。若 UTG 拿的是 JJ，則一種都沒擋到。',
        '別因為這張 JT9，就多拿 KQo 跟到 5bb。UTG 的 KQo 只約 27.5% 跟注，跟注 EV 還略為負值，約 −0.027bb，這一點差距可能來自收斂誤差。翻前決定要付的價格，得把其他沒中最大順的翻牌也算進去。'
      ],chart:chart('翻牌最大順子，先不扣另一家的手牌',()=>[
        ['T98 UTG QJs',flat(btn,'QJs')],['T98 BTN QJs',three(btn,'QJs')],
        ['JT9 UTG KQs',flat(btn,'KQs')],['JT9 UTG KQo',flat(btn,'KQo')],['JT9 BTN KQo',three(btn,'KQo')]],
        '兩面都沒發出該順子要用的兩張牌。整體翻前組數可以直接帶進來，卻還不能拿兩個人的組數相除當成勝率。',null,' 組')},
      {title:'現在拿 JJ，先下注想讓誰跟注？',paragraphs:[
        'T98 上，JJ 是超對加雙頭順。BTN 的 AT 或 A9 中了一對，KK、QQ 還在前面。被超對跟也有機會反超。但如果對方拿 KQ，一張 J 看起來讓自己補成暗三條，其實已經讓對方成順。',
        'JT9 上，JJ 已經是最大的暗三條，卻一張 K 或 Q 都沒擋。BTN 如果拿 KQ，UTG 要等桌面成對才有機會超車。先過牌也讓 BTN 有機會拿一對或聽牌下注。這兩手 JJ 分別有哪些下注誘因，可以推演，報表能核對的是整個範圍。',
        '兩個翻牌都屬於三連。T98 的領打率達 51.82%，當中只有 1.81% 打小。JT9 的領打率在報表精度內是零。不能只靠最大順子的組數解釋這個落差，但至少能排除「自己有更多最大順子，所以一定打更多」這個猜法。'
      ],chart:chart('UTG 行動前，彩虹三連面的勝率和領打率',()=>{
        const {peer:t,item:j}=pair(btn);
        return [['T98 勝率',t.eq],['JT9 勝率',j.eq],['T98 領打',t.bet],['JT9 領打',j.bet]];
      },'整個三連家族平均只領打約一成。這對例子剛好跨過兩端，別把 T98 的大注頻率直接帶到旁邊一張。',[null,null,'raise','raise'])}
    ],
    transfer:'那 UTG 為了有機會中最大順子，KQo 可以多跟嗎？',
    resolution:'這份解裡 KQo 只跟 27.5%，跟注 EV 為負 0.027bb，混合頻率和 EV 排序的小落差可能受收斂影響。單看最喜歡的 JT9，沒算到其餘翻牌的代價，無法替多跟找到理由。',
    rule:'碰到很少發生的尺寸，先分清楚「平常多常遇到」和「遇到了可能是哪幾手」。再把自己的阻擋牌扣進去。'
  }),
  lesson('top-pair',sb,'AJo',{
    title:'小盲 3bet，為什麼 J43 每百次比 T43 少打四十次？',
    tags:['單 J 或 T','頂對','阻擋牌','底池賠率'],extra:[caller(btn),caller(bb)],
    lead:{board:'Jh4d3c',hero:'SB'},holding:'AsAc',
    intro:'20bb，UTG 開到 2bb，小盲加到 5.5bb，大盲蓋牌，UTG 跟。換成小盲先行。翻牌 J❤️4🔷3☘️，手上拿 A♠️A☘️，想找一手願意跟兩次的頂對。如果換成 T❤️4🔷3☘️，對方的 AT 會跟 AJ 一樣多嗎？',
    question:'先把還沒發出來的 J 和 T 都當成三張，答案還差在哪？',
    feedback:'兩張 A 擋到一樣多的 AJ 和 AT，翻前留下的比例卻完全不同。更有意思的是，UTG 留下更多頂對的那一面，整個小盲反而比較常過牌。',
    sections:[
      {title:'同樣是底池 9.5bb，UTG 這次要補多少？',paragraphs:[
        'UTG 開到 2bb，若是 BTN 加到 5bb，兩個盲注都留在桌上。換小盲加到 5.5bb，只有大盲的 1bb 另計。換大盲加到 6bb，另計的只剩小盲的 0.5bb。把 1bb 前注算進去，三次輪到 UTG 都看到 9.5bb。',
        'UTG 卻分別要補 3、3.5、4bb。把跟注金額除以跟完的底池，對小盲這次是 3.5 除以 13。若能不再投入直接攤牌，需要約 27% 勝率才打平。實際上兩邊還有 14.5bb，能不能便宜看到河牌也會影響跟注。',
        '還有一個差別。BTN 加注被跟，翻牌由 UTG 先行。小盲或大盲加注被跟，翻牌才輪到 UTG 後手行動。以下先看小盲還沒過牌時，怎麼決定要不要延續下注。'
      ],chart:chart('UTG 的跟注成本占跟注後底池的比例',()=>[btn,sb,bb].map(m=>{
        const pot=report(m).potBb;
        return ['對 '+m.defender,round(100*(pot-nodes[caller(m)].pot)/pot)];
      }),'三桌當下底池相同，能用的跟注成本不同。即使補得較多，有位置時也可能比較容易實現勝率。','call')},
      {title:'小盲拿到的超對沒變，怎麼突然多打四十次？',paragraphs:[
        '兩面都是彩虹，4 和 3 都留著。小盲用 5.5bb 帶進來的 AA 有 5.28 組，KK 只有 0.84 組，QQ 只有 0.69 組。J 換成 T，這三手都還是超對，一張也沒有被公共牌擋掉。',
        '但小盲在 J43 先下約 57%，T43 卻打到約 98%。兩面使用的幾乎都是不超過 40% 底池的小注。每一百次多出的四十幾次，得從原本會過牌的那一大段找。',
        '小盲拿 AA 會想對方有頂對，沒中的 KQ 卻可能希望對方少一點頂對。這兩個願望在同一個範圍裡都存在。要推測多出哪些下注機會，得先看兩家各多了多少對。'
      ],chart:chart('小盲先行，單換最高那張牌',()=>{
        const {peer:j,item:t}=pair(sb);
        return [['J43 下注',j.bet],['T43 下注',t.bet],['J43 勝率',j.eq],['T43 勝率',t.eq]];
      },'小盲的勝率只提高 3.66%，小注率卻從約 57% 升到 98%。只追著 AA 怎麼打，會漏掉其餘大部分的牌。',['raise','raise',null,null])},
      {title:'不同花 AJ 跟 AT，兩家剛好往相反方向選',paragraphs:[
        'UTG 拿 AJo，94.5% 會跟 5.5bb。拿 ATo，只有 12% 跟，其餘棄牌。翻一張 J 或 T 以後，不同花搭配都從十二種剩九種。把九乘上各自的跟注率，UTG 約有八組半 AJo 中頂對，ATo 只有一組出頭。',
        '小盲自己正好反過來。AJo 有不少直接推，只有約 0.66 組加到 5.5bb。ATo 雖然大多平跟開池，還有約 1.74 組加到這裡。扣掉最高的那張公共牌，能拿來打頂對的 ATo 仍比 AJo 多。',
        '拿小盲的 K♠️Q♠️ 想像一下。J43 和 T43 都有兩張高牌，卻都沒擋到 AJ、AT。假設小注能讓 UTG 一部分沒中的 A high 棄牌，T43 上那些沒中的 AJo，就是值得先找出來的對象。'
      ],chart:chart('不同花 AJ 和 AT 各中幾組頂對',()=>[
        ['UTG AJo',flat(sb,'AJo',9)],['UTG ATo',flat(sb,'ATo',9)],
        ['小盲 AJo',three(sb,'AJo',9)],['小盲 ATo',three(sb,'ATo',9)]],
        '小盲在 T43 多了些能自己收費的頂對，同時 UTG 少了很多 AJo 的頂對。能不能讓沒中的 AJo 棄牌，還得另外查它面對小注的決策。',['call','call','raise','raise'],' 組')},
      {title:'真的拿到兩張 A，再把花色扣一次',paragraphs:[
        '小盲拿 A♠️A☘️，A 只剩紅心和方塊。J❤️ 已經翻出，A❤️ 可以配三張不同花的 J，A🔷 可以配兩張不同花的 J 和一張同花 J。合計五組 AJo 和一組 AJs。換成 T❤️，五加一的算法完全一樣。',
        'UTG 的 AJs 只有兩成留下來，ATs 卻全部跟。加回同花那一組，J43 上的 AJ 約 4.93 組，T43 上的 AT 有 1.6 組。差距還在，卻沒有只比較不同花時那麼誇張。',
        '所以小盲整體在 J43 常常過牌，不等於拿 AA 就沒有願意跟注的牌。反過來，若拿到的是 KQ，兩張 A 都還給了對方，剛剛算出的 4.93 組就得重算。'
      ],chart:chart('小盲持 A♠️A☘️，UTG 還能有的頂對',()=>[
        ['J43 AJo',flat(sb,'AJo',5)],['J43 AJs',flat(sb,'AJs',1)],
        ['T43 ATo',flat(sb,'ATo',5)],['T43 ATs',flat(sb,'ATs',1)]],
        'AJo 和 ATo 都剩五種花色搭配，差在翻前各留下多少。只把十二組一律砍半，還會忘了公共牌跟手牌一起擋到誰。','call',' 組')},
      {title:'還有一個反例，T high 有更多暗三條',paragraphs:[
        'UTG 用 TT 比 JJ 更常跟，翻一張 T 能中暗三條的組數反而比較多。小盲的 TT、JJ 則都拿去全下，不會經過 5.5bb。看到這裡，不能把 UTG 在 T43 可繼續的牌全部想成比較弱。',
        '如果小盲拿 ATo 在 T43 收費，KTs 可以是較差的頂對，TT 卻是已經領先很多的暗三條。這時手裡和桌上各有一張 T，對手最多只剩一組 TT，再乘上他翻前跟的比例。自己能打得很勤，和被加注以後能不能把剩下的 14.5bb 都放進去，還要分開判斷。'
      ],chart:chart('公共牌最高點數的暗三條',()=>[
        ['UTG JJ',flat(sb,'JJ',3)],['UTG TT',flat(sb,'TT',3)],
        ['小盲 JJ',three(sb,'JJ',3)],['小盲 TT',three(sb,'TT',3)]],
        'T43 上小盲接近全範圍下注，UTG 的最大暗三條卻多了一組。最強的幾手和整批能跟小注的一對，影響的決定不同。',null,' 組')}
    ],
    transfer:'如果對手連 ATo 都會跟到 5.5bb？',
    resolution:'只改這個假設，先不看自己的牌，T43 上的 ATo 就從約一組變成九組。用沒中的高張打小要特別小心。拿超對想拿價值時，反而多了一批可以考慮的對象。',
    rule:'翻一張高牌，先問最常見的 offsuit broadway 有沒有跟進來。再把自己的阻擋牌扣掉，才知道希望對手拿來跟或棄的牌到底剩多少。'
  }),
  lesson('ten-pair',bb,'ATo',{
    title:'大盲面對 UTG，桌上兩張 T，旁邊是 A 還是 5？',
    tags:['高疊牌面','葫蘆','花色移除','延續下注'],extra:['c20-UTG',caller(sb)],
    lead:{board:'AhThTd',hero:'BB'},focusByNode:{[aggressor(bb)]:'AA'},
    intro:'20bb，UTG 開 2bb，其他人都棄牌到大盲。大盲加到 6bb，UTG 跟。翻牌 A❤️T❤️T🔷，大盲有 AA 的葫蘆，卻只拿整個範圍的三成下注。把 A❤️ 換成 5❤️，AA 退回一手超對，大盲反而幾乎全打。',
    question:'再看一遍翻前，哪一家有機會拿到剩下的兩張 T？',
    feedback:'UTG 的 TT 全部跟注，大盲的 TT 全部直接推。所以兩個翻牌都只有 UTG 可以有四條。真正隨著旁邊那張牌移動的，是 UTG 原本拿一張 T 跟進來的那一批牌。',
    sections:[
      {title:'面對大盲的 3bet 要補更多籌碼，ATo 怎麼反而更常跟注？',paragraphs:[
        '面對小盲加到 5.5bb，UTG 拿 ATo 只有 12% 跟。面對大盲加到 6bb，要再補 4bb，跟完底池 13.5bb，UTG 卻跟到 46%。兩次翻後都有位置，底池賠率較差時，跟注頻率竟然更高。',
        '看兩家的非全下 3bet。小盲的 AA 約 5.28 組，大盲有六組，可是大盲還會拿 A8o、A7o、K7o 這些牌加到 6bb。UTG 的 AT 若跟到翻牌中一張 A，有機會從較差的踢腳收費。比較對手的選牌，不能只有 AA 那一行。',
        '當然，ATo 在這裡還是邊緣牌。面對 6bb，跟注 EV 比棄牌多 0.002bb，直接推反而少 0.225bb。前面那個小差距可能受收斂影響，後面這個錯誤比較值得避免。'
      ],chart:chart('兩家走到 6bb 的 TT 和 ATo，還沒發牌',()=>[
        ['UTG TT',flat(bb,'TT')],['大盲 TT',three(bb,'TT')],
        ['UTG ATo',flat(bb,'ATo')],['大盲 ATo',three(bb,'ATo')]],
        '大盲用 TT 直接推，用 ATo 偶爾加到 6bb。UTG 則留下六組 TT 和五組半 ATo。只看誰翻前加注，猜不到誰的 T 多。',['call','raise','call','raise'],' 組')},
      {title:'A❤️T❤️T🔷 上，先把葫蘆分成兩種',paragraphs:[
        'AA 是三張 A 帶兩張 T，AT 是三張 T 帶兩張 A。前者比較大。UTG 和大盲翻前都把六組 AA 帶進來，桌上放一張 A，兩家各自還有三組。這是分開算每家的可能性，實際一副牌不夠兩家同時拿 AA。',
        '再算 AT。A 剩黑桃、方塊、梅花，T 只剩黑桃和梅花。三乘二有六種搭配，兩種同花，四種不同花。UTG 的 ATs 全部留下，ATo 留 46%，合計 3.84 組葫蘆。大盲拿 ATs 只平跟開池，加到 6bb 的只有 ATo 那一小部分。',
        '大盲如果拿 KK，這幾類牌一組都沒有擋掉。連 UTG 沒有拿到 T 的 AJ、AQ，現在也都打贏 KK。先想一輪還有哪些更差的牌可以跟，才知道拿 KK 主動下注有多薄。'
      ],chart:chart('A❤️T❤️T🔷，還沒指定任何一家的底牌',()=>[
        ['UTG AA',flat(bb,'AA',3)],['大盲 AA',three(bb,'AA',3)],
        ['UTG ATs',flat(bb,'ATs',2)],['UTG ATo',flat(bb,'ATo',4)],['大盲 ATo',three(bb,'ATo',4)]],
        '兩家的 AA 一樣多，差別藏在第二種葫蘆。大盲只有 0.48 組 AT，UTG 卻有八倍。這裡比的是組數，兩家範圍的分母不同。',null,' 組')},
      {title:'同樣拿 AKs，哪一組擋掉比較多 AT？',paragraphs:[
        '大盲的 AKs 有 24% 會加到 6bb。先拿 A♠️K♠️ 看，桌上是 A❤️T❤️T🔷。UTG 能拿的 A 只剩方塊和梅花，兩張 T 都還在。四種 AT 裡只有 A☘️T☘️ 同花，其餘三種都要乘上 46%。',
        '再換 A🔷K🔷。T🔷 已經在桌上，所以手裡的 A🔷 原本就不可能跟那張 T 湊成對手的 ATs。這次留下兩種同花、兩種不同花。兩種 AKs 都排除兩組實體 AT，拿黑桃那手卻多擋掉 0.54 組加權後的葫蘆。',
        '兩手 AK 都沒有紅心，翻牌當下都是兩對、K 踢腳。方塊那手另外還有後門花的機會。即使先不算轉牌和河牌，光是翻前 UTG 把同花和不同花 AT 分開處理，兩手 AK 現在對上的範圍就有差別。'
      ],chart:chart('大盲換牌，UTG 的 AT 剩幾組',()=>[
        ['沒擋到 A、T',round(flat(bb,'ATs',2)+flat(bb,'ATo',4))],
        ['A♠️K♠️',round(flat(bb,'ATs',1)+flat(bb,'ATo',3))],
        ['A🔷K🔷',round(flat(bb,'ATs',2)+flat(bb,'ATo',2))]],
        '黑桃 A 擋到的是 UTG 全部會跟的 A♠️T♠️。若 UTG 連 ATo 每次都跟注，兩個結果就會變成一樣。',null,' 組')},
      {title:'把 A❤️ 換成 5❤️，原本怕的牌還剩幾種？',paragraphs:[
        'T❤️T🔷5❤️ 上，UTG 的 AT 仍有三條，TT 仍有四條。但 AA 變成兩對，沒有 T 的 AJ、AQ 都落後 KK。UTG 又沒有開 55 或 T5，想找一手葫蘆反而得往大盲的 55 找。大盲拿 55 加到 6bb 有 1.29 組，扣掉桌上的 5，還有約 0.65 組。',
        '現在拿 KK 先下小注，UTG 的 JJ 和 99 都是有機會跟注的較差牌。UTG 的 A high 如果棄牌，還能收掉它在轉牌補到 A 的機會。同樣一手 KK，想要被誰跟、希望誰現在棄牌，跟 A high 牌面都不同。',
        '大盲的整體下注頻率從 30.01% 變成 99.89%，後者有 99.88% 是小注。這裡還有個閱讀陷阱。若切到大盲過牌之後，UTG 在 TT5 只剩約千分之一的機會輪到他，這條罕見路線的策略不宜拿來代表 UTG 平常會怎麼打。'
      ],chart:chart('大盲先行，同一對 T 配不同的第三張牌',()=>{
        const {peer:a,item:f}=pair(bb);
        return [['ATT 勝率',a.eq],['TT5 勝率',f.eq],['ATT 下注',a.bet],['TT5 下注',f.bet]];
      },'TT5 上大盲連四條都沒有，仍然幾乎全範圍打小。只找最強的一手在哪家，容易漏掉下面有多少兩對已經換了輸贏。',[null,null,'raise','raise'])}
    ],
    transfer:'換到 A high 牌面，拿 A♠️K♠️ 就一定比 A🔷K🔷 更常打嗎？',
    resolution:'前面只算到 UTG 的 AT。拿 A 也擋到自己希望留下的較差踢腳，還沒看對方會拿哪些牌加注。要判斷這兩手實際怎麼分，仍得查各花色的下注與過牌 EV。',
    rule:'疊牌面先數四條，再分清楚哪一種葫蘆真的走得到。最後回到普通的口袋對，問第三張公共牌讓它多贏或多輸哪些牌。'
  }),
];
