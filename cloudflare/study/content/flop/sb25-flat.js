import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {showdown} from './deep-family.js';
import {caller,count,equity,firstBets,portion,range,round,sample,shares,sizes,topPair,versus} from './short-report-study.js';
import {lesson,three} from './sb25-study.js';

const flat=(opener,family,depth=25)=>({depth,pot:'SRP',opener,defender:'SB',role:'oop',family,spread:'matched'});
const wheel={...flat('CO','gap1'),role:'ip'},connected=flat('HJ','run');
const levels=m=>[20,25,30,50].map(depth=>({...m,depth}));
const hijack=flat('HJ','gap1'),cutoff=flat('CO','run');
const fives=['5s5c','5d5s','5d5c'];
const low='5h4d2c',run='8h7d6c';
const sets=r=>r.category===3;
const strong=r=>r.category>=2;

const topSet=lesson('top-set',wheel,'55',{
  title:'翻到最大的暗三條，哪兩張 5 最怕小盲有大牌？',
  tags:['暗三條','順子','花色','移除效應','單缺口'],
  also:[hijack,...levels(wheel)],
  focusByNode:{[caller(wheel)]:'A3s',[caller(hijack)]:'22'},
  intro:'CO 開到 2.1bb，小盲平跟，大盲棄牌。兩家各有 25bb 起始籌碼，底池 6.2bb。翻牌 5❤️4🔷2☘️。你在 CO 拿 5♠️5☘️，翻到最大的暗三條。',
  question:'如果只想知道自己撞上小盲的兩對以上還能贏多少，把 5☘️ 換成 5🔷，會有差嗎？',
  feedback:'拿 5♠️5☘️ 約有 35% 權益。換成 5♠️5🔷，增加到約 43%。同一副暗三條，多出來的機會要從小盲有哪些 54 開始算。這裡先用雙方翻前的牌做攤牌試算，最後再對照單缺口翻牌的實際下注。',
  sections:[
    {title:'這一次，小盲連一組暗三條都沒有',paragraphs:[
      '先不看花色。25bb 面對 CO，小盲的 55 全推，44 和 22 在推跟小加注之間分配。也就是說，翻到 542 的時候，小盲整段平跟範圍都找不到暗三條。',
      '同樣有 25bb，換成 HJ 開池，小盲的 22 有 76% 會跟。三組沒撞到公牌的 22 乘上 76%，留下 2.28 組。再加上 0.66 組 44、0.54 組 55，合計約 3.48 組。'
    ],chart:chart('5❤️4🔷2☘️，小盲從翻前平跟帶進來的暗三條',()=>
      [hijack,...levels(wheel)].map(m=>[m.opener+' '+m.depth+'bb',count(range(m,'SB',low),sets)]),
      '各自扣掉三張公牌，還沒指定 CO 的底牌。單看 CO，從 25bb 到 30bb，這三手就多帶了將近五組進來。',null,' 組')},
    {title:'小盲有兩對，CO 反而沒有',paragraphs:[
      '小盲的 54s 有 43% 平跟。CO 拿 54s，這桌連開池都沒有。兩邊都沒用 52、42 走到這裡，也沒有 63 能湊出六高順。剩下能打贏暗三條的是 A3s。',
      'CO 把 A3s 四組全開，還有三組 55、三組 44，一共十組兩對以上。小盲只有 2.72 組 A3s，54s 再補 0.86 組。不過 CO 其餘的牌也多，扣完公牌還有約 434 組。小盲只剩約 106 組。'
    ],chart:chart('兩對以上占自己範圍的比例',()=>[hijack,wheel].flatMap(m=>[m.opener,'SB'].map(seat=>
      [seat===m.opener?seat+' 開池':'小盲跟 '+m.opener,portion(range(m,seat,low),strong)])),
      'CO 有十組，小盲只有 3.58 組。除以各自的總組數，小盲反而比較常拿到兩對以上。現在才把 CO 的兩張 5 固定下來。')},
    {title:'桌上的 4🔷，把 5🔷 的搭檔拿走了',paragraphs:[
      '先拿掉桌上的 5❤️ 和 4🔷。紅心的 54s 缺 5，方塊的缺 4，只剩 5♠️4♠️、5☘️4☘️。剛才那 0.86 組，就是這兩手各乘上 43%。',
      '你拿 5♠️5☘️，這兩手剛好都不可能發給小盲。把梅花換成方塊，現在你擋住的 5🔷 本來就湊不出 54s，5☘️4☘️ 卻能重新發回給對手。'
    ],chart:chart('固定 CO 的 55，還留給小盲多少組 54s？',()=>
      fives.map(h=>[boardText(h),count(range(wheel,'SB',low,h),r=>r.hand==='54s')]),
      '後兩種 55 都放回 0.43 組兩對。梅花和黑桃的兩對，能贏過暗三條的機會還有一點不同。',null,' 組')},
    {title:'都是同花 54，哪一手還能做出同花？',paragraphs:[
      '小盲拿 5♠️4♠️，翻牌一張黑桃也沒有。即使轉河連發黑桃，總共才四張。要獨贏就得連發剩下的兩張 4 做成四條。另外，轉河發 A 和 3，或是 6 和 3，公牌自己成順，兩家平分。',
      '換成 5☘️4☘️，翻牌已經有 2☘️。剩下十張梅花，任選兩張有 45 種，可以讓小盲做成同花。其中 A☘️3☘️、6☘️3☘️ 原本兩家要平分，現在也由小盲獨拿。'
    ],chart:chart('兩家亮牌，CO 的暗三條對小盲頂兩對有多少權益？',()=>
      [['5🔷5♠️ 對梅花',showdown(low,'5d5s','5c4c')],['5🔷5☘️ 對黑桃',showdown(low,'5d5c','5s4s')]],
      '剩 45 張牌，轉河有 990 種配法。對黑桃輸 1 種、平 32 種，對梅花輸 46 種、平 30 種。差了 44 份底池。')},
    {title:'把小盲會平跟的順子放回來',paragraphs:[
      '不管手上拿哪兩張 5，小盲的 A3s 都還有 2.72 組。拿 5♠️5☘️，只跟對手兩對以上的牌比，就要每次都追順子。只要公牌再配一對，你通常能湊出葫蘆。轉牌直接來 5🔷 還能湊四條。',
      '換 5🔷5♠️，算式就多了一項。原來 2.72 組順子各能分回約 35%，再加上 0.43 組兩對可以分回約 94%，最後除以 3.15 組。'
    ],chart:chart('25bb，CO 的暗三條只對小盲兩對以上',()=>
      fives.map(h=>[boardText(h),equity(wheel,'SB',low,h,strong)]),
      '5🔷5☘️ 留給對手的是黑桃兩對，權益最高。如果把小盲所有平跟牌放回來，三手都在 91.2% 附近。這八個百分點只有在對手範圍很強的時候才特別重要。')},
    {title:'換成 30bb，最不利的兩張 5 還能贏誰？',paragraphs:[
      '還是 CO 開到 2.1bb，小盲還是只跟。你一樣拿 5♠️5☘️。兩手 54s 都被擋住了，不過小盲現在可以有更小的暗三條。22 留下約 2.54 組，44 留下約 0.41 組。小盲自己的 55 剩一張 5 可以拿，湊不成一對。',
      '所以同一副暗三條，25bb 只遇得到 A3s，30bb 多了將近三組更小的暗三條。把開池位置換成 HJ，25bb 已經會遇到 2.94 組 44 和 22，這時也有約六成權益。'
    ],chart:chart('固定 CO 拿 5♠️5☘️，只對小盲兩對以上',()=>
      levels(wheel).map(m=>[m.depth+'bb',equity(m,'SB',low,'5s5c',strong)]),
      '這是把翻前平跟範圍中符合牌力條件的牌挑出來跑完轉河。實際有人領打或加注，還得看那個尺寸選了哪些牌。')},
    {title:'把 2☘️ 換成 7☘️，哪一邊還有順子？',paragraphs:[
      '回到 25bb，現在桌上是 7☘️5❤️4🔷。小盲原本 2.72 組順子 A3s 都變成聽牌。再往上找，能成順的 86s、63s，小盲翻前都蓋掉了。能湊出兩對以上的只剩 0.86 組 54s。',
      'CO 卻有四組 86s。剛才在 542，這手牌還要等一張 3 或 7 才有順子。這次翻牌就拿到最大順，連 77 都只能追。那 CO 拿其他牌，也一起變強了嗎？'
    ],chart:chart('CO 的兩手牌，對小盲整段平跟範圍的權益',()=>
      versus(wheel,'SB',[['A♠️K🔷','AsKd'],['8♠️6♠️','8s6s']]),
      'AK 往另一邊走了。小盲有 8♠️7♠️，原本連一對都沒有，現在是頂對。拿這手 87 去跟 CO 全部開池牌比，權益從約 32% 升到 68%。')},
    {title:'平均權益幾乎一樣，小注卻差了二十三個百分點',paragraphs:[
      '單缺口的意思是中間補一張，就能排成四張連號。把花色都算進去，這一類有 1,320 張翻牌。小盲過牌後，CO 平均約六成會下注。把這兩張單獨拿出來看，兩次小盲都過牌，CO 的平均權益都是 56% 多。',
      '542，CO 拿 AK 打小注，小盲的 76 聽兩頭順，87 聽中間一張 6。如果它們都跟，CO 現在還領先。換到 754，這兩手都中頂對，76 還能等 3 或 8。這次被它們跟住，輪到 AK 追對手。'
    ],chart:chart('小盲過牌後，CO 在兩張翻牌各用多少小注和較大注？',()=>
      sizes(wheel,'542','754'),
      '四成底池以下算小注。CO 總下注從接近 100% 降到約 84%，較大的注卻從約 32% 增加到 39%。小盲多了能跟的頂對，CO 又獨有最大順。兩件事可以同時發生。這裡看到的是整段策略，沒有指定 AK 或 86 一定用哪個尺寸。','raise')},
  ],
  transfer:'如果手上換成 A❤️A♠️，面對小盲的兩對以上，會比 6❤️6♠️ 好打嗎？',
  resolution:'25bb 這桌的 AA 對小盲全部平跟牌約有 90% 權益，66 約 73%。只留兩對以上，AA 剩 19.2%，66 卻有 22.3%。轉牌發一張 3，AA 能跟 A3 平分五高順，66 已經能用六高順反超。',
  rule:'先算對手有哪些牌能贏過一對，再把手上的兩張牌扣掉。拿最大的暗三條也要看自己擋掉多少更差的兩對。'
});

const straight=lesson('bottom-straight',connected,'54s',{
  title:'876 拿到小順，開池的人換成 CO，為什麼少了十五個百分點？',
  tags:['三連張','最大順','小順','T9s','T9o','同花連張'],
  replayFrom:caller(connected),also:[...levels(cutoff),three('CO','run')],
  focusByNode:{'c25-HJ':'T9s','c25-CO':'T9o',[caller(cutoff)]:'T9s'},
  intro:'25bb，HJ 開到 2.1bb，小盲拿 5♠️4♠️ 平跟，大盲棄牌。翻牌 8❤️7🔷6☘️，手上已經有一條八高順。先把 HJ 能翻到兩對、暗三條和順子的牌都擺出來。',
  question:'如果只讓這些牌跟你跑完轉河，換成 CO 開池，有哪一手可以讓你從領先變成落後？',
  feedback:'T9o。HJ 一組都沒開，CO 卻平均開了 7.14 組。更有趣的是，小盲自己面對這兩家，會把 T9s 分去不同的地方。先分開看，哪一邊能翻到多少組最大順。',
  sections:[
    {title:'先看小盲把 T9s 拿去哪裡了',paragraphs:[
      '面對 HJ，小盲拿 T9s 約四分之三會平跟。換成 CO，97.5% 直接推，剩下 2.5% 加到 6.6bb。小盲若只跟到 2.1bb，四組 T9s 全都到不了這張翻牌。',
      '輪到開池者。兩家 T9s 都開滿，HJ 的 T9o 全棄，CO 則開了 59.5%。十二組不同花乘上這個比例就是 7.14 組。桌上的 8、7、6 一張 T 或 9 都沒拿走。'
    ],chart:chart('876 上，兩家各有多少組 T9？',()=>[connected,cutoff].flatMap(m=>[m.opener,'SB'].map(seat=>
      [seat===m.opener?seat+' 開池':'小盲跟 '+m.opener,count(range(m,seat,run),r=>r.hand.startsWith('T9'))])),
      '從 HJ 換到 CO，開池者的最大順從四組增加到十一組多。小盲自己卻從三組左右變成零。',null,' 組')},
    {title:'小盲只拿 54s，對上三種牌各能贏多少？',paragraphs:[
      '先拿 HJ 的牌來數。87s、86s、76s 各有兩組，都是兩對。88、77、66 每手三組，都是暗三條。再加四組 T9s，一共十九組。95、54 都沒開，所以沒有第二種順子。',
      '遇到兩對，對手通常要靠公牌配到他其中一張底牌才有機會反超。遇到暗三條，連第三張公牌配對都可能讓對手湊出葫蘆。最慘的是遇到 T9，你幾乎沒有機會分到這個底池。'
    ],chart:chart('5♠️4♠️ 對 HJ 翻到的各種成牌，發完轉河能分回多少？',()=>
      [['兩對',2],['暗三條',3],['最大順',4]].map(([name,c])=>
        [name,equity(connected,'HJ',run,'5s4s',r=>r.category===c)]),
      '遇到 T9，想平分要轉河剛好發一張 T 和一張 9，讓公牌自己成順。九種配法各拿半池，除以 990，權益只剩約 0.45%。')},
    {title:'移動一個位置，多出來的全是最大順',paragraphs:[
      'HJ 的十九組裡面，有十五組是你目前領先的。把六組兩對、九組暗三條、四組順子各自乘上剛才的權益，加起來除以十九，5♠️4♠️ 還有約 55%。',
      '換成 CO，前面這十九組都還在。另外 7.14 組 T9o，你對它們一樣只有平分的機會。這樣一來，就算翻牌當下仍然領先超過一半的組合，跑完兩張牌平均卻只能分回四成左右。'
    ],chart:chart('只對開池者的兩對以上，5♠️4♠️ 的權益',()=>[
      ['對 HJ',equity(connected,'HJ',run,'5s4s',strong)],
      ['對 CO',equity(cutoff,'CO',run,'5s4s',strong)],
      ['CO 拿掉 T9o',equity(cutoff,'CO',run,'5s4s',r=>strong(r)&&r.hand!=='T9o')]],
      '只把 CO 的 T9o 拿掉，兩邊剛好回到同一個數字。因為這次的差距可以拆到同一手牌，換了牌面也可以先去找那十二組不同花。')},
    {title:'小順只剩四成，還能不能打大？',paragraphs:[
      '剛才故意把超對和聽牌都拿掉。現在放回來。CO 拿 AA，或者 98s 翻到頂對加兩頭順，遇到一注都有可能願意付錢。小盲現在希望他們留下來。',
      '固定 CO 拿 9♠️8♠️。轉牌若發 5，CO 利用手上的 9 就能反超。若發 T，也能做成更大的順子。即使有這兩頭的機會，跑完轉河，98s 仍只拿到約 31%。'
    ],chart:chart('5♠️4♠️，對全部開池牌和只對兩對以上各算一次',()=>
      [undefined,strong].flatMap(keep=>[connected,cutoff].map(m=>
        [m.opener+(keep?' 兩對以上':' 全部'),equity(m,m.opener,run,'5s4s',keep)])),
      '兩個分母都刻意選過。真正決定下注能收多少的是該尺寸留下的牌。假如一次打太大，只剩更強的牌繼續，後兩列才比較接近你的處境。')},
    {title:'30bb，兩邊的 T9 都變多了',paragraphs:[
      'CO 開到 2.1bb，小盲拿 T9s，25bb 一組都不跟，30bb 卻四組全跟。小盲又可以在 876 翻到最大順了。這是不是也讓手上這副小順變得比較能打？',
      '固定自己拿 54s 以後，該看的就換成 CO。CO 開 T9o 的比例從 59.5% 升到 80%，多了 2.46 組最大順。到了 50bb，CO 開到 2.3bb，T9o 十二組全開，還開始有 54s 跟你平分順子。'
    ],chart:chart('固定 5♠️4♠️，只對 CO 翻到兩對以上的牌',()=>
      levels(cutoff).map(m=>[m.depth+'bb',equity(m,'CO',run,'5s4s',strong)]),
      '20bb 雖然 T9o 比 25bb 少，CO 的 86s、76s 也沒有開滿，連原本可以贏的兩對都少了一些。所以前兩格非常接近。')},
    {title:'三連張往上移，小盲的最大順從哪裡來？',paragraphs:[
      '換回 25bb，HJ 開池，小盲跟。這次看兩張都有兩顆紅心的翻牌，T❤️9❤️8🔷 和 9❤️8🔷7❤️。先試著找兩邊的最大順。第一張要 QJ，第二張要 JT。HJ 兩次都開滿，各有十六組。',
      '小盲拿 QJs 全推，JTs 約九成推，剩下的也全拿去加到 6.6bb。只看同花，兩次都沒有最大順。再看不同花。QJo 有 87.2% 平跟，JTo 卻只有 12.6%。換算下來就是 10.46 組跟 1.51 組。'
    ],chart:chart('這兩張三連張上，順子占各自翻前範圍多少？',()=>
      shares(connected,r=>r.category===4),
      '把小順一起算進來。T98 小盲還有四組 76s，總共約十四組半。HJ 光是最大順就有十六組。可是小盲整段平跟只有一百二十四組左右，算比例反而是小盲常有順子。')},
    {title:'小盲為什麼會想先下注？',paragraphs:[
      '輪到小盲先說話。如果一直過牌，HJ 拿兩張沒中的高牌，有機會也過牌，免費看下一張。小盲有很多頂對、兩對跟聽牌，希望現在就讓對手付錢。問題在於 HJ 加回來怎麼辦。',
      '在 T98，小盲能拿十組多的最大順跟 HJ 繼續打。換到 987，大部分的順子卻是 65s。拿這手再想想前面 54s 的例子，如果對方把籌碼全推回來，手上這條小順能贏哪些牌？'
    ],chart:chart('每一百次翻到這張牌，各有幾次是這個位置先下注？',()=>
      firstBets(connected),
      '這一類三連張，小盲平均只領打約 11%。單看 T98，小盲約 38 次先打。剩下 62 次過牌，HJ 約 49% 下注，乘起來是 30 次。換到 987，小盲很少先打，HJ 反而有 61 次先下注。這裡能確認誰先打，拿哪手去打還要另外看單手策略。','raise',' 次')},
  ],
  transfer:'25bb，如果 CO 開池以後小盲改加到 6.6bb，大盲蓋，CO 跟。現在翻出 876，小盲能拿到 54s 嗎？',
  resolution:'沒有。小盲拿 54s 只跟或蓋，剩下 2.5% 走小加注的 T9s 才能在這條線翻出順子。CO 的 T9o 也沒跟進來，但 T9s 四組都跟，兩家的最大順還是差很多。',
  rule:'想知道自己能不能代表最大順，看翻前自己怎麼分配 T9s。手上已經是小順，接著要數的是對手的 T9o。'
});

const high=flat('HJ','king'),lateHigh=flat('CO','king');
const matched=m=>{
  const {peer,item}=sample(m);
  return [peer,item];
};

function kickerDifferences(){
  const ranks=matched(high).map(({board})=>{
    const top=range(high,'SB',board).filter(row=>topPair(row,board));
    return kickers=>count(top,row=>kickers.includes(row.hand[1]));
  });
  return [['J','J'],['T','T'],['8','8'],['7、6、5','765']].map(([label,kickers])=>
    [label+' 踢腳',round(ranks[0](kickers)-ranks[1](kickers),3)]);
}

const kickerLead=lesson('kicker-lead',high,'K8s',{
  title:'K92 換成 Q92，小盲兩對變多了，為什麼反而很少領打？',
  tags:['領打','頂對','兩對','踢腳','卡順','K 高','Q 高'],
  replayFrom:caller(high),also:[lateHigh,...levels(high)],
  focusByNode:{'c25-HJ':'QJo','c25-CO':'JJ',[caller(lateHigh)]:'Q8s'},
  intro:'25bb，HJ 開到 2.1bb，小盲拿 K♠️8♠️ 跟，大盲蓋牌。底池 6.2bb，翻牌 K❤️9🔷2☘️。把手上的 K 跟桌上的 K 一起換成 Q，還是頂對，踢腳都是 8。',
  question:'剛才小盲拿 K9s，翻前一組都沒跟。現在換成 Q9s，四組都跟。小盲多了頂兩對可以加注，會更常自己先打嗎？',
  feedback:'小盲領打的比例從約 43% 降到 7%。兩次打的都是小注。這裡有兩件事值得分開看。第一件是翻到頂對的機會，第二件是拿到頂對以後，哪些牌還能跟你搶底池。',
  sections:[
    {title:'為什麼會少掉一整手 K9s？',paragraphs:[
      'HJ 開池，小盲拿 K9s 全推。全下比棄牌多賺 0.274bb，跟注也能多賺 0.263bb。換成 Q9s，全下還有 0.182bb，跟注有 0.196bb。原本是推多賺一點，現在換成平跟多賺一點。',
      '兩手的頻率一個是全推，一個是全跟。只要一個動作一直比另一個好一點點，解裡就可能差到這麼多。再往下一格，拿 K8s、Q8s 都是平跟，這時硬推就貴得多。'
    ],chart:chart('小盲全下比平跟多賺多少？',()=>
      ['K9s','Q9s','K8s','Q8s'].map(h=>[h,gap(caller(high),h,'RAI','C')]),
      '拿 K9s 偶爾只跟，在原解裡每次少賺約 0.01bb。但如果你一律只跟，後面 K92 的範圍就得多算你帶進來的頂兩對。','jam','bb')},
    {title:'先把兩對跟暗三條算出來',paragraphs:[
      '25bb，兩張翻牌小盲都有 2.28 組 22 能中暗三條。K92 還有約 0.07 組 KK，K9 卻一組都沒有。Q92 沒有 QQ，不過桌上的 Q❤️ 和 9🔷 拿走兩種花色，剛好還剩黑桃跟梅花兩組 Q9s。',
      'HJ 的方向相反。兩張翻牌都能有六組暗三條和兩組同花的頂兩對。不同花的 K9，HJ 還開了一部分，扣掉公牌有 1.89 組。不同花 Q9 就沒有了。'
    ],chart:chart('翻牌至少有兩對的比例',()=>shares(high,strong),
      'K92 小盲的兩對以上占比輸給 HJ，到了 Q92 反過來領先。如果只看這張圖，小盲會在哪一張牌更常先打，很容易猜反。')},
    {title:'如果只中一對，哪邊比較容易拿到頂對？',paragraphs:[
      '現在把前面的兩對跟暗三條先放一邊。小盲平跟進來的牌平均分到各種花色，扣掉公牌。K92，小盲剩約 123 組，裡面約 27 組是頂對。Q92，剩約 126 組，頂對只有 16 組多。',
      'HJ 兩次都還有 AK 或 AQ 這種頂對頂踢腳。小盲拿這兩手都沒跟。那小盲在 K92 上面，怎麼有辦法比 HJ 更常拿到頂對？'
    ],chart:chart('只數一對，頂對占各自全部牌的比例',()=>shares(high,topPair),
      '在 K92，小盲比 HJ 多了接近四個百分點。換到 Q92，輪到 HJ 多接近四個百分點。去翻前找那些只跟到 2.1bb 的小同花 K。')},
    {title:'多出來的將近十一組頂對，踢腳都多大？',paragraphs:[
      '先拿 KQ 當對照。K92 這手是頂對 Q 踢腳，Q92 則是頂對 K 踢腳。兩次都有三種同花、九種不同花的配法，乘上相同的平跟比例，都是 2.466 組。K8s、Q8s 也各有三組。',
      '真正拉開距離的是 K7s、K6s、K5s。小盲拿它們平跟的比例分別是 100%、92.4%、36%。翻牌拿走一張 K，每手剩三組。換成 Q7s、Q6s、Q5s，翻前就全蓋了。'
    ],chart:chart('同一種踢腳，K92 的頂對比 Q92 多幾組？',kickerDifferences,
      '小踢腳合計多了 6.852 組。全部差距是 27.21 減掉 16.374，光是這三手就占了六成多。拿 J 或 T 當踢腳也有差，像是 KTo 超過一半會跟，QTo 只有約三分之一。',null,' 組')},
    {title:'都是頂對 8 踢腳，都怕一張 T，還差在哪？',paragraphs:[
      'K❤️9🔷2☘️，你拿 K♠️8♠️，讓 HJ 亮 Q🔷J☘️。兩家都不可能湊成同花。只要來 T，HJ 就成順。如果都沒 T，HJ 得從剩下的六張 Q、J 裡面連拿兩張，湊成兩對或三條才能贏。',
      'Q❤️9🔷2☘️，換你拿 Q♠️8♠️，HJ 拿 K🔷J☘️。他一樣聽 T，但這次只要來一張 K，就有機會贏過你的 Q。'
    ],chart:chart('小盲拿頂對，對一手聽牌和對 HJ 全部開池牌各算一次',()=>{
      const [k,q]=matched(high);
      return [['K8 對 QJ',showdown(k.board,'Ks8s','QdJc')],['Q8 對 KJ',showdown(q.board,'Qs8s','KdJc')],
        ['K8 對全部',equity(high,'HJ',k.board,'Ks8s')],['Q8 對全部',equity(high,'HJ',q.board,'Qs8s')]];
    },'多出來的贏法可以數。發一張 K，配一張 A、9 或 7 到 2。三張 K 各能配三十張，990 種轉河多贏 90 種。另一張若是 8，你會反超。若是 T，原本也會輸。')},
    {title:'如果你是 HJ，手上的 JJ 是不是也受影響？',paragraphs:[
      '兩張牌面都有一張比 J 大的高牌。小盲打個小注，你拿 JJ 跟，可以向一對 9 或者還在聽順子的牌收錢。比較麻煩的是，對手連踢腳很小的 K 都能贏你。',
      '現在把小盲過牌和下注的牌都加進來。還沒看到動作，光是翻前留下來的牌，已經足以改變 JJ 跟 AJ 的處境。'
    ],chart:chart('HJ 的兩手牌，對小盲平跟範圍的權益',()=>
      versus(high,'SB',[['JJ','JsJd'],['AJ','AsJd']]),
      '拿 JJ 或 AJ，兩次都在 Q92 多贏約五、六個百分點。小盲拿 K8 面對這些牌，有機會從 JJ 收一注，也能讓 AJ 為了看轉牌付錢。這是找小注的對象，還沒指定哪一手一定下注。')},
    {title:'碼量加深，小同花 K 還有這麼多嗎？',paragraphs:[
      '固定剛才兩張翻牌，換不同深度的小盲平跟範圍。30bb，K9s 又有約 59% 只跟，Q7s 跟 Q6s 也能開始跟了。翻前怎麼分配，不會每個深度都一樣。',
      '50bb，小盲的 K7s、K6s、K5s 各四組都跟。扣掉那張 K，合計九組，比 25bb 還多。可是整段平跟範圍也從約 123 組增到 177 組，這三手的占比反而從 5.6% 降到 5.1%。'
    ],chart:chart('小盲的頂對占比，K92 比 Q92 高幾個百分點？',()=>
      levels(high).map(m=>{
        const [k,q]=matched(high).map(({board})=>portion(range(m,'SB',board),row=>topPair(row,board)));
        return [m.depth+'bb',round(k-q)];
      }),
      '20bb 開到 2bb，25 和 30bb 開到 2.1bb，50bb 開到 2.3bb。這張圖比較翻前範圍遇到同一張牌的結果，沒有把 25bb 的領打頻率搬到其他深度。',null,' 個百分點')},
    {title:'再挑一組牌，把 9 換成 5',paragraphs:[
      '回到 25bb。換 CO 開池，小盲跟，大盲蓋。這次比較 K❤️5🔷2☘️ 和 Q❤️5🔷2☘️。小盲在 K52 有約 23% 頂對，在 Q52 約 17%。兩次都比 CO 多，但在 Q52 只多了不到一個百分點。',
      '這次還有一個差別。CO 開池，小盲已經把 55 和 22 都拿去加注。K52 還有少量 K5s 和 KK，Q52 卻連一組兩對都沒有。'
    ],chart:chart('兩個開池位置，各挑一組只差 K 和 Q 的翻牌，看小盲領打率',()=>
      [high,lateHigh].flatMap(m=>matched(m).sort((a,b)=>a.board.localeCompare(b.board)).map(row=>
        [m.opener+' '+row.board.replace(/[shdc]/g,''),row.bet])),
      '四次都是打四成底池以內的小注。每一組裡都是 K 高面打比較多。要比較 HJ 和 CO 本身，還得把第二張牌也固定住。','raise')}
  ],
  transfer:'換成小盲拿 K♠️8♠️，翻牌卻是 Q❤️9🔷2☘️。HJ 手上的 JJ，現在還怕這一手嗎？',
  resolution:'這手 K8 在 K92 對 HJ 的全部開池牌有約 74% 權益。換到 Q92 只剩一張比 JJ 大的 K，對整段範圍只剩約 25%。小盲在 Q92 一樣能拿到 K8，這次 JJ 卻希望它拿來下注。',
  rule:'看小注能不能常打，除了最強的幾組，還要數普通頂對。再到對面試拿一手比頂對小一點的口袋對，看自己會付錢給誰。'
});

const lowPair=flat('CO','pairLow'),middlePair=flat('HJ','pairLow');
const eights=(seat,holding,keep)=>matched(lowPair).map(({board})=>
  [board.replace(/[shdc]/g,''),equity(lowPair,seat,board,holding,keep)]);
const madeEight=k=>k.hand.includes('8');
const jackOnly=k=>k.hand.includes('J')&&!madeEight(k);
const middlePairs=[['TT','TsTd'],['99','9s9d']];
const jackLead=lesson('jack-lead',lowPair,'TT',{
  title:'J88 和 883，CO 拿 TT 的權益為什麼差了十三個百分點？',
  tags:['領打','低疊對','三條','兩對','TT','QJo','移除效應'],
  also:[middlePair,...levels(lowPair)],
  focusByNode:{[caller(lowPair)]:'QJo',[caller(middlePair)]:'KJo'},
  intro:'25bb，你在 CO 拿 T♠️T🔷 開到 2.1bb，小盲平跟，大盲蓋牌。底池 6.2bb，翻牌 J❤️8🔷8☘️。小盲一拿到 8 就是三條。現在把 J❤️ 換成 3❤️，剩下的兩張 8 還是一樣。',
  question:'如果小盲拿到三條以上的機會也一樣多，手上的 TT 要怎麼評估？',
  feedback:'在 J88，小盲有 86% 會先打。在 883，剩不到 10%。兩張翻牌小盲的三條以上都占約 14%。先算出這些 8 從哪裡來，再試著把小盲手上的 J 拿掉。',
  sections:[
    {title:'同花的 A8 全推，三條最大的踢腳還在嗎？',paragraphs:[
      '面對 CO，小盲的 A8s 全推。推比平跟多賺 0.061bb。換成 A8o，跟、加到 6.6bb 跟推都是賺 0.034bb。結果十二組不同花有四成左右留在平跟。',
      '翻牌拿走 8🔷 和 8☘️，還有 8♠️ 和 8❤️。每張都能配三張不同花的 A。六種配法乘上約四成，剩下 2.4 組 A8。這些三條的踢腳都很大。'
    ],chart:chart('25bb，小盲面對 CO，拿到一張 8 有多常平跟？',()=>
      ['A8o','A8s','J8s','87s'].map(h=>[h,rate(caller(lowPair),'C',h)]),
      '小盲還有 K8s、Q8s、J8s、T8s、98s 和 87s。這裡要特別注意 J8s，因為桌上的紅心要換一張牌。','call')},
    {title:'少了一組 8，怎麼占比還是差不多？',paragraphs:[
      '8🔷8☘️3❤️，J8s 剩兩組，黑桃跟紅心。小盲翻前拿 J8s 有 94% 平跟，兩組合計 1.88 組三條。換 J❤️8🔷8☘️，J❤️ 在公牌，紅心那一組拿掉。剩下 0.94 組黑桃已經是葫蘆。',
      '所以小盲在 883 有 13.28 組三條以上，J88 只剩 12.34 組。但翻牌來 J，KJ、QJ、JT 也各少了幾組。分母原本約 95 組，現在降到約 89 組。'
    ],chart:chart('兩家的三條、葫蘆和四條，合起來占各自範圍多少？',()=>
      shares(lowPair,r=>r.category>=3),
      '兩張牌面都是小盲更常拿到三條以上。CO 自己還有 88 可以做四條，J88 上也有三組 JJ 能做葫蘆。比較整段範圍，跟單看誰拿得到最大牌，答案可以不同。')},
    {title:'現在把 CO 手上的兩張 T 拿出來',paragraphs:[
      '先把小盲所有平跟牌放回來，扣掉你手上的兩張 T。假設雙方都不再下注，把轉河發完。J88，小盲拿 QJo、KJo，現在都贏 TT。到了 883，這些牌才剛好是你希望對手拿到的牌。',
      '把 TT 換成 99。少了一點牌力，這個差距還在嗎？'
    ],chart:chart('CO 的口袋對，對小盲全部平跟牌的權益',()=>
      versus(lowPair,'SB',middlePairs),
      '兩手都差了十三個百分點左右。看起來像是任何超過口袋對的高牌都這麼麻煩。要知道是不是這張 J 特別有影響，先把小盲的牌分開。')},
    {title:'把 J8 歸給哪一邊？',paragraphs:[
      '如果小盲拿 8，不管另一張是不是 J，都放在一起。翻牌怎麼換，手上的 TT 都得追。第二批只放有 J 卻沒 8 的牌。像 QJo，放這裡。J8s 已經在第一批，不能再算一次。',
      '固定自己拿 T♠️T🔷。J88 小盲有 11.37 組 8，另外還有 15.92 組左右的 J。這第二批甚至比三條以上還多。'
    ],chart:chart('T♠️T🔷 分開對小盲的兩批牌，各能分回多少？',()=>
      [['有 8',madeEight],['有 J 沒 8',jackOnly]].flatMap(([name,keep])=>
        eights('SB','TsTd',keep).map(([label,value])=>[name+' · '+label,value])),
      'J88，只對有 J 沒 8 的牌，TT 的權益約 11%，跟對上三條以上差不多。換到 883，同一類手牌現在能讓 TT 贏回約 77%。')},
    {title:'只拿掉有 J 沒 8 的牌，十三個百分點還剩多少？',paragraphs:[
      '在兩張翻牌都做同一件事。保留小盲所有的 8，只拿掉 KJ、QJ、JT、J9。然後用剩下的手牌當分母，再跑一次轉河。',
      '如果差距主要來自小盲手上的 J，拿掉以後應該會很接近。倘若還差很多，就要回去找還有哪些牌在兩張翻牌上的強弱改變了。'
    ],chart:chart('三條都留著，只拿掉第二批牌後，CO 口袋對的權益',()=>
      middlePairs.flatMap(([name,h])=>eights('SB',h,k=>!jackOnly(k)).map(([label,value])=>[name+' · '+label,value])),
      '現在 TT 在兩張牌面只差不到一個百分點，還是 J88 略高。這個試算只換了攤牌對象。它能幫你找到權益差距的來源，對手拿哪些牌去下注，還得另外看。')},
    {title:'如果你坐小盲，拿 QJo 打小注想打誰？',paragraphs:[
      'J❤️8🔷8☘️。把自己換到小盲，拿 Q♠️J🔷。CO 如果拿 TT、99，跟一個小注，你很樂意。CO 如果拿 AK，翻牌兩張高牌都沒中，但轉牌還有三張 A 跟三張 K 有機會超過你。',
      '如果過牌，AK 也過牌，這六張就能免費看。打小注，對手蓋牌會放棄這些機會，跟注就得先付錢。當然，對手也能拿 AJ、KJ 跟你繼續，那才是 QJ 比較麻煩的地方。'
    ],chart:chart('小盲拿 Q♠️J🔷，分別對 CO 的兩種牌',()=>
      [['99、TT',['99','TT']],['AK',['AKo','AKs']]].flatMap(([name,hands])=>
        eights('CO','QsJd',k=>hands.includes(k.hand)).map(([label,value])=>[name+' · '+label,value])),
      '883，TT 和 AK 原本就贏你。想拿 QJ 去打，得重新問這兩手有多少會蓋。兩張翻牌都能用一樣多的 8 做後盾，能從更差的牌收錢的 J 卻差很多。')},
    {title:'真正輪到 CO 先打的有幾次？',paragraphs:[
      '這組低疊對，把花色一起算有 2,304 張翻牌，小盲平均約 12% 領打。J88 這一張是很明顯的例外，小盲約 86% 先打，而且都沒超過四成底池。',
      '小盲如果過牌，CO 還有約 53% 會打。但一百次 J88 裡面，小盲只有十四次左右先過牌，CO 真正先下注的次數其實很少。'
    ],chart:chart('每一百次翻到這張牌，先下注的各是誰？',()=>firstBets(lowPair),
      '換到 883，小盲有九十次左右過牌，CO 約六成會下注，乘起來有五十四次輪到 CO 先打。這裡是整體下注比例，不能把 86% 當成小盲手上 QJo 的下注頻率。','raise',' 次')},
    {title:'多五個大盲，TT 在 J88 怎麼又比較好打？',paragraphs:[
      '30bb，CO 一樣開到 2.1bb，小盲平跟。固定自己拿 T♠️T🔷。小盲有 8 的牌從 11.37 組增加到 12.34 組，有 J 沒 8 也從不到十六組增加到快二十組。照這樣算，TT 好像應該更難打。',
      '再看小盲全部的牌。25bb 只有約 78 組，30bb 接近 126 組。多出來的牌裡，22 到 77 就有 12.36 組，這些都是 TT 可以贏的牌。結果小盲拿到 J 或 8 的比例從約 35% 降到 25%。'
    ],chart:chart('固定 J❤️8🔷8☘️，CO 拿 T♠️T🔷 對小盲全部平跟牌',()=>
      levels(lowPair).map(m=>[m.depth+'bb',equity(m,'SB','Jh8d8c','TsTd')]),
      '20bb 開到 2bb，50bb 開到 2.3bb。要單看籌碼加深又維持同一個開池尺寸，可以先比 25 和 30bb。TT 在 30bb 多了將近十個百分點的權益。')}
  ],
  transfer:'換成 25bb 的 HJ 拿 T♠️T🔷，小盲跟。K❤️9🔷9☘️ 跟 9🔷9☘️3❤️，哪一張比較像剛才的 J88？',
  resolution:'K99。小盲的三條以上占比約 11%，993 也有約 11%。可是 HJ 的 TT 對平跟範圍，從 K99 的 57% 到 993 的 73%。小盲在 K99 約 61% 領打，993 幾乎全過。可以再從小盲的 KJo 開始數。',
  rule:'看到公牌成對，先數三條，再看旁邊那一張能幫多少牌贏過你的口袋對。復盤時把那批牌拿掉，看看權益差距還在不在。'
});

export const sb25Flats=[topSet,straight,kickerLead,jackLead];
