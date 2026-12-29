import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {showdown} from './deep-family.js';
import {boards,flat,lesson,spot} from './opener-btn-study.js';
import {count,equity,flow,portion,range,round,shares,sizes,versus} from './short-report-study.js';

const lj=(depth,family='broad')=>spot(depth,'LJ',family);
const short=lj(20),middleDepths=[40,60,100];
const jack='KsJs',aceTen='AcTd';
const noAceHigh=r=>!r.hand.includes('A')||r.hand==='AA'||r.hand==='A7s';
const remove=(tag,keep)=>boards(short).map(({board,label})=>[
  label+' '+tag,equity(short,'BTN',board,jack,keep)
]);

const middleKing=lesson('middle-king',[[short,'ATo','KJs'],...middleDepths.map(d=>[lj(d),'ATo','KJs'])],{
  title:'從 KQ7 換成 AK7，LJ 有九組 AK 做成頂兩對，為什麼小注幾乎都不見了？',
  tags:['多高張','高牌','頂對','轉牌','踢腳'],
  lead:{board:'KhQd7c',hero:'LJ'},holding:'KsJs',
  intro:'20bb，LJ 拿 K♠️J♠️ 開到 2bb，BTN 拿 A☘️T🔷 平跟，兩盲棄牌。底池 6.5bb，雙方各剩 18bb。翻出 K❤️Q🔷7☘️。再把 Q🔷 換成 A🔷，變成 A🔷K❤️7☘️。',
  question:'碰到 AT，同一手 KJ 當然比較喜歡第一張翻牌。可是 LJ 有完整的 AK，BTN 卻一組都沒平跟。哪張翻牌能讓 LJ 整體多下注？',
  feedback:'先算兩對以上，的確是 AK7 比較有利。接著把還沒有一對的牌算出來，就會看到小注的對象去了哪裡。',
  sections:[
    {title:'先把大小注分開，會發現它們往兩個方向走',paragraphs:[
      'KQ7 上 LJ 先下注約 87%，換成 AK7 只剩約 24%。如果只看後面這個數字，可能會以為整個範圍在 AK7 都不太想放錢。',
      '把超過 40% 底池的部分挑出來，KQ7 不到 4%，AK7 卻接近兩成。真正少掉的是整批小注，從約 83% 降到不到 5%。',
      '如果想把 AA、KK、AK 的價值打出來，AK7 還是很好的翻牌。現在要解釋的是，其他那些原本願意放一小筆錢進去的牌，為什麼少了這麼多？'
    ],chart:chart('20bb，LJ 先行，兩種尺寸各占開池範圍多少？',()=>sizes(short,'KQ7','AK7'),
      '兩張都是彩虹面，兩家都還沒有現成順子。')},
    {title:'AK 變頂兩對，別忘了原來的 KQ',paragraphs:[
      'KQ7 上，LJ 有九組 KQ。BTN 拿 KQs 翻前直接推，但 KQo 全部跟注。扣掉公共牌的 K❤️ 和 Q🔷，BTN 還有七組頂兩對。加上三組 KK，兩對以上總共十組。',
      '換成 AK7，LJ 的九組 KQ 退回一對，換九組 AK 做成頂兩對。BTN 的 AK 翻前都推了，只剩下兩組 A7s、三組 AA 和三組 KK 能有兩對以上。',
      '看比例就更明顯。KQ7 上 BTN 的強牌甚至稍微多一點，AK7 換成 LJ 多出 2% 左右。這樣看得出 AK7 為什麼有本錢打大，卻還看不出 KQ7 怎麼能打那麼多小注。'
    ],chart:chart('兩對以上占各自範圍多少？',()=>shares(short,r=>r.category>=2),
      '每一組都照翻前開池或跟注的比重算。LJ 兩對以上從二十組增到二十二組。')},
    {title:'BTN 那些沒配到對的牌，從哪裡來？',paragraphs:[
      '從 AKo 往下看。BTN 拿 AKo、AQo 都推，到了 AJo，約四分之一改成平跟。輪到 ATo，十二組都跟。',
      'ATo 推出去，遇到 AJ、AQ、AK 都可能只剩一張小踢腳可以追。留在位置上看翻牌，對手那些比較弱的 A 還在。這裡 ATo 平跟的 EV 約 0.12bb，直接推只剩約 0.008bb。',
      '同花 A 也有不少留下來。AJs、ATs、A8s、A7s、A6s、A5s 都會平跟。除了 A7s，這幾手在 KQ7 上連一對都還沒有。有些有卡順，有些沒有直接的順子聽牌。'
    ],chart:chart('20bb，面對 LJ 開池，BTN 不同花大 A 的平跟率',()=>['AKo','AQo','AJo','ATo'].map(h=>[h,flat(short,h)]),
      'AJo 的平跟和全下 EV 只差約 0.001bb，混合比例可能受收斂誤差影響。','call')},
    {title:'一張 A 讓將近一半的高牌消失',paragraphs:[
      'KQ7 上，BTN 還沒配對的牌約占 49%。換成 AK7，這個比例只剩約 24%。LJ 自己沒中的牌也變少了，但減少的幅度小很多。',
      '想像 LJ 拿 88，在 KQ7 打一個小注。對方 A9s、A6s 這類牌若棄，88 可以避免一部分轉河牌被反超的機會。若對方跟進來，88 現在也還領先。',
      '到了 AK7，剛才的 A high 都變成頂對了。用 88 再打同一個小注，原本還可能拿到好處的那批對象，現在大多已經贏過自己。'
    ],chart:chart('兩家都只數目前連一對都沒有的組合',()=>shares(short,r=>r.category===0),
      '高牌包含卡順和雙頭順。這裡沒有假設所有高牌面對小注都會棄。')},
    {title:'固定 LJ 這手 K♠️J♠️，再換成 AK',paragraphs:[
      'K♠️J♠️ 從頂對變中對，對 BTN 的平跟範圍，攤牌權益從約 73% 降到 54%。反過來拿 A♠️K🔷，從頂對頂踢腳變成頂兩對，權益就升到九成以上。',
      'KJ 想用小注向較弱的口袋對拿價值，也想讓一些還有勝率的高牌決定要不要跟。AK 在第二張翻牌卻希望對手手裡剛好有 A，才有機會向較弱的 Ax 多拿幾街價值。',
      '這兩手遇到的對象不同。下面先把慢打的 AA 拿掉，再看 KJ 的落差還剩多少。'
    ],chart:chart('假設轉河牌都發完，LJ 的手牌各能分多少？',()=>versus(short,'BTN',[['KJ',jack],['AK','AsKd']]),
      '先扣掉 LJ 拿在手裡的兩張牌，再照 BTN 各種平跟的比例算平均。')},
    {title:'是慢打的 AA 太強，還是小 A 變成頂對？',paragraphs:[
      '先只拿掉 BTN 平跟的 AA。KJ 的權益在 KQ7 上到約 76%，AK7 上只有約 55%。兩張牌還是差了 20% 左右。',
      '現在把 AA 放回來，連 A7s 也留著。只拿掉在 KQ7 上還沒有一對的 Ax，也就是剛才整批從 A high 變成頂對的牌。',
      '這一次 KJ 在 AK7 反而稍微領先。光靠翻前慢打 AA 解釋不了 KJ 的落差，這批原先沒中的 A 才是真正值得留意的對手。'
    ],chart:chart('LJ 固定 K♠️J♠️，兩次分別從原本的 BTN 範圍拿掉一組牌',()=>[
      ...remove('只去 AA',r=>r.hand!=='AA'),...remove('去原本 A high',noAceHigh)
    ],'每一次都只重算剩餘組合的攤牌權益。沒有重算新的下注策略。')},
    {title:'來一張 J☘️，KJ 兩邊都變成兩對了',paragraphs:[
      '把 BTN 也固定成開頭的 A☘️T🔷。KQ7 上，KJ 原本有約 77% 權益。現在發一張 J☘️，KJ 雖然有兩對，對手卻有 A high 順。河牌剩兩張 K 和兩張 J 可以追成葫蘆。',
      'AK7 上，KJ 在翻牌只剩約 18%。同樣發 J☘️，這一次真的超過對手了。河牌要躲四張 Q、兩張 A、三張 T，還要躲掉三張 7。',
      '為什麼連 7 都要躲？桌上變成一對 7，KJ 仍然用 K 和 J 兩對，AT 卻可以改用 A 和 7 兩對。兩邊各有兩對，就比最大那一對。'
    ],chart:chart('LJ 拿 K♠️J♠️ 對 BTN 的 A☘️T🔷，轉牌前後各有多少權益？',()=>['','Jc'].flatMap(t=>
      boards(short).map(r=>[r.label+(t?' 轉 J☘️':' 翻牌'),showdown(r.board+t,jack,aceTen)])),
      '翻牌時算完 990 種轉河牌組合。固定 J☘️ 以後，河牌只剩 44 張。')},
    {title:'把碼量加深，牌面和 KJ 都先不換',paragraphs:[
      '剛才 BTN 拿 AQo 一組都不平跟。到了 40bb，面對 LJ 開 2.3bb，AQo 有 87% 會平跟，AA 則已經沒有平跟。AQ 在 KQ7 原本可以配到 Q，到了 AK7 還能改配到 A。',
      '這次還是用 K♠️J♠️，仍然只看兩家翻前走進來的組合。40bb 在 AK7 有約 63% 權益，100bb 已經有約 66%。差在哪裡？把公共牌跟手裡的 KJ 扣掉，BTN 拿著 A 的比例從 20bb 的約 38% 變成 100bb 的約 23%。只對這些有 A 的牌，兩個深度 KJ 都只有約 16% 權益。',
      '實戰如果發現對手很愛平跟各種不同花 A，先想想有一張 A 發出來時，對方有多少高牌會一起升級。只數自己的 AK 和對手慢打的 AA，很容易漏掉這一大批頂對。'
    ],chart:chart('固定 A🔷K❤️7☘️ 和 K♠️J♠️，對方換成各深度 BTN 的平跟牌',()=>[20,...middleDepths].map(d=>
      [d+'bb',equity(lj(d),'BTN',boards(short)[1].board,jack)]),
      '這張圖按不同深度的翻前權重重算攤牌，沒有假設每個深度都有這張 AK7 的逐手下注解。')}
  ],
  rule:'從 K high 換到 A high，先數開池方多了哪些強牌。接著找出跟注方原本沒配到的 A，現在有多少變成頂對，小注還能向哪些較弱牌拿價值？',
  transfer:'如果 BTN 拿 ATo 在翻前一律全下，KQ7 和 AK7 的 KJ 都會更舒服嗎？',
  resolution:'在 AK7 少面對九組頂對，KJ 的權益從 53.65% 升到 57.5%。在 KQ7，少掉的卻是十二組目前落後的 A high，KJ 的權益從 72.81% 降到 72.25%。拿掉同一手牌，對 KJ 的影響可以完全相反。'
});

const aceKing=lj(60),medium=lj(40),draw='QhJh',heartCards=['Kh8h','9h8h'];
const red=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const twoPlus=r=>r.category>=2;
const first=m=>boards(m).map(r=>[r.label+' 下注',r.bet]);
const drawEquity=(label,keep,m=aceKing)=>boards(m).map(r=>[
  r.label+' '+label,equity(m,'BTN',r.board,draw,keep)
]);

const lowerHearts=lesson('lower-hearts',[[aceKing,'98s','QJs'],[medium,'K8s','QJs']],{
  title:'AK2 變 AK8，對手的同花聽牌少了，Q❤️J❤️ 怎麼也變弱了？',
  tags:['多高張','聽花面','同花聽牌','阻擋效應'],
  lead:{board:'AhKd2h',hero:'LJ'},holding:'QhJh',
  intro:'60bb，LJ 拿 Q❤️J❤️ 開到 2.3bb，BTN 跟，兩盲棄牌。翻牌 A❤️K🔷2❤️。除了聽紅心，還差一張 T 做成最大順。如果只把 2❤️ 換成 8❤️，這手看起來還是一樣強。',
  question:'8❤️ 發在桌上，BTN 就不可能拿 K❤️8❤️，還有好幾種同花 8 也被擋掉了。這個改變對手裡的 Q❤️J❤️ 有利嗎？',
  feedback:'要把拿 K❤️ 的聽牌和更小的紅心分開看。擋掉前者值得高興，擋掉後者卻少了一批成花時可以拿到價值的對手。還有一些沒拿紅心的 8，現在也配到了一對。',
  sections:[
    {title:'先看 LJ 整個範圍，多出來的下注是哪一種？',paragraphs:[
      '兩張翻牌的底池都是 7.1bb。AK2 上 LJ 打約 27%，AK8 則超過一半。全範圍權益卻只從 55.24% 升到 55.75%。',
      '把尺寸拆開，大一點的下注只多約 4%。原本幾乎沒在用的小注，到了 AK8 卻占整個範圍約兩成二。',
      '同樣都是 A、K 加上一張小牌，兩家在翻前就有的 AA、KK、AK 都沒被這個改動碰到。先往下找，哪一邊的兩對和暗三條會因為這個 8 增加？'
    ],chart:chart('60bb，LJ 在兩張翻牌的下注尺寸',()=>sizes(aceKing,'AK2','AK8'),
      '小注包含所有不超過 40% 底池的下注。兩種相加是 LJ 的總下注頻率。')},
    {title:'K8s 會開，K2s 卻不開',paragraphs:[
      'AK2 上 LJ 有三組 A2s，沒有 K2s。AK8 一樣有三組 A8s，還能再多兩組 K8s。為什麼只有兩組？K🔷 和 8❤️ 的花色不同，只剩黑桃和梅花能湊在一起。',
      '再看口袋對，LJ 開全部 88，22 卻只開 65%。換成 8，多出約一組暗三條。這樣加起來，兩對以上從約二十組增加到二十三組。',
      'BTN 也有 K8s，但 A8s 只有約一半平跟，88 約八成平跟。換成 A2s 和 22，兩手全部跟注。這幾個增減合在一起，BTN 兩對以上的比例反而都停在 4% 出頭。'
    ],chart:chart('各自扣掉公共牌，兩對以上占翻牌範圍多少？',()=>shares(aceKing,twoPlus),
      '這幾手能解釋 LJ 在強牌上多出什麼。還要另外看哪些較弱牌也有理由下注。')},
    {title:'假設你剛好拿到 Q❤️J❤️',paragraphs:[
      '現在先不管下注，讓 BTN 拿翻前平跟進來的牌，把轉河牌全部發完。Q❤️J❤️ 在 AK2 有約 61% 權益，到了 AK8 剩不到 59%。',
      '換一手沒有紅心的 Q♠️J♠️，兩邊都還是差一張 T 做最大順。結果也一樣，AK8 比 AK2 少約 3.5%。',
      '先保留這個線索。如果差別全部來自對方那些紅心聽牌，為什麼自己改拿黑桃，差距還是一樣明顯？'
    ],chart:chart('LJ 固定兩種花色的 QJ，對 BTN 平跟範圍的攤牌權益',()=>versus(aceKing,'BTN',[
      [boardText(draw),draw],[boardText('QsJs'),'QsJs']
    ]),'翻牌報表只有整體行動。這裡的權益是從翻前組合重算，沒有指定 QJ 的下注頻率。')},
    {title:'把對方聽的花分成兩堆',paragraphs:[
      '回到 Q❤️J❤️。公共牌的 A❤️ 和手裡的 Q❤️、J❤️ 已經拿走，只剩 K❤️ 能在大家都湊一般同花時贏你。先把有 K❤️ 的紅心聽牌排一邊。',
      '2❤️ 換成 8❤️，這一堆少了 K❤️8❤️。另一堆卻一次少掉 T❤️8❤️、9❤️8❤️、8❤️7❤️、8❤️6❤️。原本的 2❤️ 回到牌堆，也沒有多出一批會平跟的同花 2。',
      '所以 BTN 同花聽牌總共從約十四組減到九組多。裡面有 K❤️ 的比例，卻從約 35% 升到 43%。'
    ],chart:chart('LJ 拿 Q❤️J❤️，BTN 還能有多少組同花聽牌？',()=>[true,false].flatMap(king=>
      boards(aceKing).map(r=>[r.label+(king?' 有 K❤️':' 小紅心'),
        count(range(aceKing,'BTN',r.board,draw),t=>red(t)&&t.combo.includes('Kh')===king)])),
      '每一組都乘上 BTN 翻前平跟的比重。例如 K❤️8❤️ 約算 0.91 組。','call',' 組')},
    {title:'把同一張 6❤️ 發給兩個不同的對手',paragraphs:[
      '固定 A❤️K🔷2❤️。對手拿 K❤️8❤️，現在已經一對 K，聽到的同花還比你大。Q❤️J❤️ 只有約 12% 權益。換成 9❤️8❤️，兩家都沒配對，自己卻有超過八成。',
      '轉牌發 6❤️。對 K❤️8❤️，Q❤️J❤️ 一張能救回來的河牌都沒有。對 9❤️8❤️ 卻是百分之百的贏家。同一張紅心，結果剛好相反。',
      '如果覺得擋掉對方聽牌是好事，先想自己聽到那張牌時，最希望對方手裡是哪兩張。這裡很多較小的紅心，都有機會在自己成花時也剛好成花。'
    ],chart:chart('A❤️K🔷2❤️ 上，Q❤️J❤️ 對兩種同花 8 的權益',()=>['','6h'].flatMap(t=>
      heartCards.map(h=>[(t?'轉 6❤️':'翻牌')+' 對 '+boardText(h),showdown(boards(aceKing)[0].board+t,draw,h)])),
      '轉牌後只剩一張河牌。這兩組特定的手牌都沒有機會再補成同花順。')},
    {title:'那就把紅心聽牌全部拿掉',paragraphs:[
      '只對上 BTN 那批兩張紅心的牌，Q❤️J❤️ 的權益從約 59% 降到 53%。跟剛才算出來的一樣，留下的同花聽牌變得比較難對付。',
      '可是把這批牌全部拿掉，重新計算，反而看到了更值得注意的結果。AK2 還有約 61% 權益，AK8 還是只有 59% 左右。',
      '一開始 Q❤️J❤️ 的權益落差，拿掉這些聽牌後幾乎都還在。原本的十四組紅心，放回對手一百八十組左右的平跟範圍，畢竟只是其中一小部分。'
    ],chart:chart('Q❤️J❤️ 分別對上有同花聽牌和沒有同花聽牌的兩批牌',()=>[
      ...drawEquity('對同花聽牌',red),...drawEquity('移除同花聽牌',r=>!red(r))
    ],'各批分別計算平均。這兩種權益不能直接相加。')},
    {title:'一手 8♠️7♠️，原本連 Q high 都贏不了',paragraphs:[
      '想像 BTN 拿 8♠️7♠️。在 AK2 上，自己只要拿 QJ，什麼都沒配到也還是領先。到了 AK8，變成對方領先一對，自己要追。',
      '把 BTN 所有帶 8 的牌挑出來，Q❤️J❤️ 面對這一群的權益從約 76% 掉到 53%。而且原本能在 AK2 配到 2 的牌就少，沒有那麼多組合可以反過來補回去。',
      '最後把兩邊所有帶 8 或 2 的組合都拿掉，保留其他牌。這次 Q❤️J❤️ 的權益幾乎相同。要拆這個例子，不能只盯著同花聽牌，還要把沒拿紅心的 8 算進去。'
    ],chart:chart('同樣兩張翻牌，改從點數檢查 Q❤️J❤️ 的權益',()=>[
      ...drawEquity('只對 8x',r=>r.hand.includes('8')),...drawEquity('去掉 8、2',r=>!/[82]/.test(r.hand))
    ],'前兩列只看有 8 的對手。後兩列連 8 和 2 都不留，兩邊拿相同的對手組合來比。')},
    {title:'少二十個大盲，這個方向還在嗎？',paragraphs:[
      '40bb，LJ 同樣開 2.3bb，BTN 平跟。A❤️K🔷2❤️ 上打約 27%，A❤️K🔷8❤️ 卻打約 45%。多出來的大部分仍然是小注。',
      '換回 Q❤️J❤️，對方 40bb 的平跟牌讓這手在 AK2 有約 59% 權益，AK8 約 57%。整體更常下注、手裡的聽牌略為變弱，兩件事仍然可以同時發生。',
      '實戰看到兩張紅心，先看自己聽第幾大的花。再問對方哪些較小的同花聽牌願意跟注看到轉牌。最後記得看那張小紅心的點數，對手原本有幾手連 Q high 都贏不了的牌，現在配到一對了？'
    ],chart:chart('40bb，上面看 LJ 下注，下面看 Q❤️J❤️ 的攤牌權益',()=>[
      ...first(medium),...drawEquity('Q❤️J❤️',null,medium)
    ],'兩個深度都固定同一對翻牌。換碼量以後，平跟進來的手牌組合也隨之改變。')}
  ],
  rule:'看同花聽牌的阻擋效應，先分開能壓過自己和會被自己壓過的花。再拿掉所有同花聽牌組合，比一次點數本身造成的差距。',
  transfer:'如果 LJ 拿 K❤️Q❤️，還會擔心 BTN 剩下的紅心裡有更大的同花嗎？',
  resolution:'公共牌已經有 A❤️，K❤️ 又在自己手上，對方沒辦法在一般同花上贏你。不過仍然要看對手已經有的兩對、暗三條和未來能不能做成葫蘆。'
});

const threes=lj(100,'pairLow');
const atLeastTrips=r=>r.category>=3;
const sideFives=r=>['A5s','K5s','75s','65s','54s'].includes(r.hand);
const buttonFull='5s3s';
const leftAfter=(tag,omit)=>boards(threes).map(r=>[
  r.label+' '+tag,portion(range(threes,'BTN',r.board).filter(t=>!omit(t)),atLeastTrips)
]);
const filtered=(label,seat,hero,keep)=>boards(threes).map(r=>[
  r.label+' '+label,equity(threes,seat,r.board,hero,keep)
]);

const smallFull=lesson('threes',[[threes,'53s','AA']],{
  title:'一樣拿 53 做成葫蘆，轉河牌還剩幾張能救？',
  tags:['低疊牌面','三條','葫蘆','四條','牌張移除'],
  lead:{board:'5h5d3h',hero:'BTN'},holding:'5s3s',
  intro:'100bb，LJ 開到 2.3bb，BTN 拿 5♠️3♠️ 平跟，兩盲棄牌。底池 7.1bb。翻牌 5❤️5🔷3❤️，恭喜你，葫蘆。現在只把 5🔷 換成 3🔷，還是葫蘆。',
  question:'紅心都是 5 和 3，兩家都可能有葫蘆，為什麼 LJ 在 553 上幾乎都過牌，到了 533 卻會打四成多？',
  feedback:'先不要只盯著 53。兩張翻牌都能留住這手，真正大批改變的是那些只拿一張 5、另一張卻沒有配到的組合。',
  sections:[
    {title:'一張方塊，讓小注多了 30%',paragraphs:[
      '5❤️5🔷3❤️，LJ 只打約 9%。5❤️3🔷3❤️，換 LJ 打到 43%。不超過 40% 底池的部分，從約 9% 增加到 39%。',
      '兩張翻牌，LJ 整體權益都在 52% 左右。兩邊不但一樣可以有同花聽牌，還有一樣的點數能順子聽牌。拿 64，轉牌發 2 或 7 都能成順。',
      '不過兩張牌面的三條需要不同的底牌。看到 553，要找拿著 5 的人。換到 533，這次要找的是 3。'
    ],chart:chart('100bb，LJ 先下注的頻率和整體權益',()=>[
      ...first(threes),...boards(threes).map(r=>[r.label+' 權益',r.eq])
    ],'兩種情況翻牌後面都還有約 98bb。拿一手超對考慮先下注，對方能拿出多少三條很重要。')},
    {title:'把能拿到三條以上的牌一手一手數出來',paragraphs:[
      '553 上，LJ 翻前會開 A5s，也開約 35% 的 65s。桌面用掉兩張 5，兩種加起來約有 2.7 組三條。再加上 33 的葫蘆、55 的四條，一共約 5.92 組。',
      '533 上，LJ 三條只剩兩組 A3s。可是 55 做成的葫蘆有三組，33 也還有機會拿到四條。合起來約 5.74 組，跟剛才差不到一組。',
      '最大的變動出在 BTN。553 上，他有近十一組三條以上。533 卻只剩六組多。別忘了除以各自的範圍，兩張牌面 BTN 都比 LJ 更容易拿到這些強牌。'
    ],chart:chart('各自按翻前比重算，三條、葫蘆和四條合計占多少？',()=>shares(threes,atLeastTrips),
      'LJ 自己的比例很接近，跟 BTN 的差距卻縮小了約 2%。')},
    {title:'BTN 會跟進來的同花 5，比同花 3 多了哪些？',paragraphs:[
      '最容易想到的是 A5s 和 A3s。偏偏 BTN 的 A3s 有 76.5% 會平跟，A5s 卻只跟約一半。只看這兩手，反而會以為 BTN 在 533 有比較多三條。',
      '接著往下找。K5s、75s、65s、54s 在 BTN 都有平跟。換成 K3s、73s、63s、43s，這條路都沒有。光是 K5s，剩下黑桃跟梅花，各乘上 85%，已經有 1.7 組。',
      '最特別的是開頭的 53s。兩邊留下的都是 5♠️3♠️ 和 5☘️3☘️，乘上翻前 54% 的平跟率，都是 1.08 組。兩邊都做成了葫蘆。'
    ],chart:chart('只看 BTN，先數剛好三條，再算由同花 53 做成的葫蘆',()=>[
      ...boards(threes).map(r=>[r.label+' 三條',count(range(threes,'BTN',r.board),t=>t.category===3)]),
      ...boards(threes).map(r=>[r.label+' · 53s',count(range(threes,'BTN',r.board),t=>t.hand==='53s')])
    ],'前兩列排除了所有葫蘆和四條。後兩列只計 53s，沒有把口袋對的葫蘆放進去。','call',' 組')},
    {title:'如果 BTN 平常根本不跟 53s 呢？',paragraphs:[
      '把 53s 全拿掉，其餘組合按原來的比重留下。553 上 BTN 還有約 4.9% 的三條以上，533 只剩約 2.6%。差距幾乎沒變。',
      '再把 53s 放回去，這次拿掉 A5s、K5s、75s、65s 和 54s。這批牌在 553 全是三條，到了 533 卻都只是兩對。',
      '這次反而變成 533 的三條以上占比較高。在 533 拿掉那批兩對，葫蘆和三條一組也沒少，分母卻變小了。'
    ],chart:chart('每次從 BTN 原本的平跟範圍只拿掉一批牌，重算三條以上的比例',()=>[
      ...leftAfter('去 53s',r=>r.hand==='53s'),...leftAfter('去其他 5x',sideFives)
    ],'後兩列仍保留 55 和 53s。這是檢查組成的假設，沒有重算對手跟少了以後的新策略。')},
    {title:'LJ 拿 A♠️A☘️，會感覺到這個差別嗎？',paragraphs:[
      '兩張 A 都沒擋到紅心。可是在 553 上，能做成三條的 A♠️5♠️、A☘️5☘️ 都被擋掉了。在 533 上，這兩張 A 也擋掉全部能做成三條的 A3s。對 BTN 原本平跟的所有牌，AA 在 553 上約 86% 權益，在 533 上約 88%。',
      '同樣拿掉上一段那五種帶 5 的同花牌。現在兩張翻牌，AA 都能分到約 88%。這幾手牌確實足以解釋手裡 AA 的權益差。',
      '但不能把一手 AA 多拿 2%，直接換成整個範圍多打三成。實戰先想打出去有多少較差的牌會跟，對方加注時又能有多少三條和葫蘆。'
    ],chart:chart('固定 LJ 的 A♠️A☘️，對方少跟五種同花 5 會怎樣？',()=>[
      ...filtered('全部','BTN','AsAc'),...filtered('去其他 5x','BTN','AsAc',r=>!sideFives(r))
    ],'這裡先扣掉兩張 A，才統計仍然能拿到的同花 5。')},
    {title:'現在回到 BTN，翻開 5♠️3♠️',paragraphs:[
      '先對上 LJ 的全部開池組合。兩張牌面的葫蘆都能分到約 97%。可是如果兩家真的要放進將近一百個大盲，對手還有多少機會拿著原本那些高牌？',
      '先看一個極端的情況，只留下 LJ 的三條以上。553 上，BTN 的葫蘆還有約 87% 權益。到 533，卻只剩約 45%。',
      '為什麼會差這麼多？自己拿掉一張 5、一張 3，兩邊都已經不可能有人拿四條。LJ 翻前又不開 53s。如果對手也有葫蘆，只剩一種手牌可以拿。'
    ],chart:chart('BTN 固定 5♠️3♠️，分別對上 LJ 全部開池和三條以上',()=>[
      ...filtered('全部','LJ',buttonFull),...filtered('三條以上','LJ',buttonFull,atLeastTrips)
    ],'這裡只假設對方有強牌。沒有把三條以上直接當成對手面對某個尺寸的加注範圍。')},
    {title:'同樣葫蘆撞葫蘆，一邊已經沒有懸念',paragraphs:[
      '5❤️5🔷3❤️ 上，LJ 只能拿 3🔷3☘️ 做成葫蘆。BTN 用三張 5 配兩張 3，贏過三張 3 配兩張 5。四張 3 都已經看到了，對方連一張能補四條的牌都沒有。',
      '5❤️3🔷3❤️ 上，LJ 只能拿 5🔷5☘️ 做成葫蘆，領先的換成 LJ。可是 BTN 還握著一張 3，牌堆裡還有最後一張 3☘️。它能把本來輸的葫蘆變成四條。',
      '兩手牌和三張公共牌都已經知道，剩下四十五張。3☘️ 配任何另外一張都可以贏，一共四十四種。除以所有九百九十種轉河牌，約 4.44%。'
    ],chart:chart('兩家翻牌都拿到葫蘆，BTN 的 5♠️3♠️ 還有多少權益？',()=>boards(threes).map((r,i)=>{
      const opponent=i?'5d5c':'3d3c';
      return [r.label+' 對 '+boardText(opponent),showdown(r.board,buttonFull,opponent)];
    }),'分開看哪三張、哪兩張，再數剩下的牌。光知道兩邊都有葫蘆還不夠。')},
    {title:'如果 LJ 過牌，BTN 會不會比較常打？',paragraphs:[
      '最後回到整個範圍。只看 LJ 過牌以後的局，BTN 在這兩張翻牌都差不多一半會打。',
      '可是 553 上 LJ 一百次約過九十一次，BTN 大約能先打四十六次。到了 533，LJ 只過五十七次左右，BTN 就只剩約二十九次先打。',
      '所以對手本身拿到機會時打得差不多，整手牌卻會經常走到完全不同的行動。選擇用強牌過牌之前，記得先分清楚自己想估計的是哪一個機率。'
    ],chart:chart('看完 LJ 的過牌率，再看每一百次翻牌有幾次輪到 BTN 先下注',()=>[
      ...boards(threes).map(r=>[r.label+' 過牌後',round(r.other)]),
      ...boards(threes).map(r=>[r.label+' 每百局',flow(threes,r).second])
    ],'如果是 LJ 已經決定過牌，該看的是前兩列。想知道整體有多少局走到這一步，才用後兩列。')}
  ],
  rule:'疊牌面先找成三條用的點數，再看跟注方能帶進哪些同花牌。手裡已經有葫蘆，就扣掉自己的兩張牌，找出對手還可能有的更大葫蘆。',
  transfer:'如果 BTN 拿 5♠️3♠️，看到 5❤️3🔷3❤️，對方能不能有 33？',
  resolution:'公共牌兩張 3，自己又拿一張，剩下一張 3☘️。對手不可能拿到 33，卻還能有 5🔷5☘️。那張 3☘️ 剛好是 BTN 唯一能反超的牌。'
});

export const openerButtonLojack=[middleKing,lowerHearts,smallFull];
