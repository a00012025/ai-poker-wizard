import matches from './matchups.json' with {type:'json'};
import {lookup} from './matchups.js';
import {families} from './flops.js';
import {handCombos} from './frequency.js';

const blind={depth:30,pot:'SRP',opener:'SB',defender:'BB',role:'oop',family:'trips'};
const low={...blind,depth:80,opener:'UTG',role:'ip',family:'small'};
const stab={...low,depth:50,defender:'CO',family:'aceWet'};
const three={...blind,pot:'3bet',opener:'HJ',family:'small'};
const run={...three,depth:50,opener:'LJ',defender:'CO',family:'run'};
const four={...three,depth:80,opener:'UTG',pot:'4bet'};

const lowCalls=['c80-BB-UTG','c80-BB-CO'];
const runCalls=['d50-LJ-CO-3','d50-LJ-HJ-3'];
const fourCalls=['d80-UTG-BB-4','d80-CO-BB-4'];

function calls(label,ids,seats,hands,insight){
  return {label,unit:' 組',colors:'call',insight,
    rows:hands.flatMap(hand=>ids.map((id,i)=>[hand+' 對 '+seats[i],handCombos(id,hand,'C')]))};
}

function measure(m,metric){
  const g=lookup(matches,m.depth,m.pot,m.opener,m.defender)[m.role].groups[m.family];
  return metric==='large'?+(g.bet-g.small).toFixed(2):g[metric];
}

function compare(base,field,values,label,metric='bet'){
  const rows=values.map(value=>[field==='family'?families[value]:value,measure({...base,[field]:value},metric)]);
  return {label,rows,unit:'%'};
}

export const textureCourse=[
  {
    id:'bvb-trips',matchup:blind,nodeIds:['c30-SB','c30-BB-SB'],focus:'QQ',tags:['ChipEV','30bb','SRP','SB','BB','三條'],
    title:'BB 連 AA 都慢打，SB 在公牌三條還敢打到 98%？',
    intro:'30bb，前面全蓋，小盲開到 3.5bb，大盲跟。翻牌底池 8bb，後手 26.5bb。同樣是盲位對盲位，如果小盲只補盲、大盲過牌，兩家帶進翻牌的牌會很不一樣。',
    question:'翻牌三張同點數，大盲有可能拿著第四張。小盲在這組牌面平均會下注幾成？',
    feedback:'公牌三條共有 13 類、52 種翻牌，SB 平均打 98.13%。有趣的是小注只佔整個範圍的 44.45%，另外 53.68% 打超過四成池。',
    sections:[
      {title:'先把四條跟葫蘆拆開來數',paragraphs:[
        '假設 K❤️K🔷K☘️，只有一張 K♠️ 還能做四條。AK 從 16 組縮成 4 組，AA 卻還是 6 組，QQ 也是 6 組。這邊拿 77 已經是葫蘆。比較範圍上端時，光找誰有更多 Kx，會漏掉一整排口袋對。',
        '翻前，SB 拿 AA、KK、QQ 都開到 3.5bb，87s、76s 卻全部補盲。BB 面對加注，AA 全跟，QQ 跟 29%，87s、76s 都全跟。也就是說，BB 雖然能慢打 AA，卻比 SB 多帶了不少小連張。翻牌開 KKK，這些小連張拿什麼踢腳接第二槍？'
      ],chart:compare(blind,'family',['trips','pairHigh','pairLow','run'],'30bb 小盲開池後的 c-bet')},
      {title:'同樣是葫蘆，77 和 AA 想讓 QJ 跟嗎？',paragraphs:[
        'KKK 上，SB 拿 77 對上 QJ，轉牌只要掉 Q 或 J，QJ 就會做出更大的葫蘆。77 下注可以讓對手付錢追這六張牌，或直接放棄。換成 AA，同樣的 Q 或 J 只會讓對方做出更差的葫蘆。這時反而希望把 QJ 留在底池裡，等對方中了再收錢。',
        '再看 5❤️4🔷3❤️。先不扣手牌，BB 有四組 76s 直接成順，SB 開到 3.5bb 的範圍一組都沒有。若 SB 拿 77，雖然擋掉其中兩組，也能靠 6 補順，但 BB 繼續時仍可能有順子、兩對、暗三條或強聽牌。從公牌三條換成三連面，SB 整體平均 equity 從 55% 變成 52.46%，下注率卻從 98.13% 掉到 40.84%。這兩組數字都涵蓋整個範圍，77 本身要另外查。'
      ],chart:compare(blind,'family',['trips','pairHigh','pairLow','run'],'同一決策的 SB 整體 equity','eq')},
      {title:'大盲有六組 AA，小盲的 QQ 還能收哪一段的錢？',paragraphs:[
        '先把兩邊的位置換一次。拿 BB 的 AA 跟注，翻牌 KKK，確實很希望小盲拿 QQ、JJ 主動打。但你還有一整段拿 87s、76s 進來的牌。同一副牌，SB 拿 QQ 想收的錢，主要來自願意跟的較小口袋對，以及拿著 A 高想先看一張的牌。',
        '把兩邊翻前的行動攤開來看。AA 都有六組，輪到 QQ 就差很多。小盲的 QQ 全部開池，大盲的 QQ 卻有七成多在翻前就加回去了。若只盯著大盲還有 AA，就會低估小盲用第二、第三大的葫蘆下注的理由。',
        '再固定小盲拿 Q❤️Q☘️，對手拿 A🔷9♠️。這手 A9o 約七成會跟。下一張只要是 A，對手就反超。若是 9，大盲反而做成能付錢的較小葫蘆。現在換成大盲拿 8❤️7❤️，轉牌無論中哪一張，都還是我們贏。這兩手都落後 QQ，讓它們免費看一張的代價卻不同。',
        '實戰拿 QQ 打出去被加注，先把大盲翻前會慢打的 AA 和拿到最後一張 K 的組合補回來。這時再拿整組接近全打的頻率說服自己跟到底，就用錯了對手範圍。'
      ],chart:{label:'翻牌前，小盲開到 3.5bb 與大盲跟注的組數',unit:' 組',
        colors:['raise','call','raise','call','raise','call'],after:1,
        rows:['AA','QQ','87s'].flatMap(hand=>[
          ['SB · '+hand,handCombos('c30-SB',hand,'R3.5')],['BB · '+hand,handCombos('c30-BB-SB',hand,'C')]]),
        insight:'最強的口袋對兩邊都有，往下數一級，優勢就往小盲移。換成同花連張又反過來。公牌三條和三連面，各自放大了其中一邊的優勢。'
      }}
    ],
    rule:'盲位互打，先扣掉 SB 只會補盲的牌。拿到成牌再想，對方下一張中對是反超，還是剛好能拿更差的牌付錢？',
    transfer:'公牌換成 777，剛才 77 對 QJ 的例子還能用嗎？',
    resolution:'牌堆只剩一張 7，口袋 77 已不可能。BB 用來跟注的 87s、76s 各可能剩下一組四條。要把整組的平均套到單一牌面，先扣掉被公牌擋住的組合。'
  },
  {
    id:'low-open',matchup:low,nodeIds:lowCalls,focus:'JJ',tags:['ChipEV','80bb','SRP','UTG','CO','BB','低張散面'],
    title:'CO 更常開 87s、76s，低張散面為什麼是 UTG 打得多？',
    intro:'80bb，UTG 或 CO 開到 2.3bb，只有 BB 跟。翻牌底池都是 6.1bb，BB 過牌。只看 9 高以下，排除疊對、三同花和已能成順的牌面，剩下 112 類，共 1,680 種翻牌。',
    question:'兩家都看到 BB 過牌，哪個開池位置 c-bet 比較多？',
    feedback:'UTG 打 75.70%，CO 打 66.01%。除了看哪些低張能中對或聽順，也要算超對佔開池範圍的比例。',
    sections:[
      {title:'一樣有六組 AA，佔開池範圍的比例差多少？',paragraphs:[
        'CO 拿 87s、76s 都全開，UTG 只開 30.5%、13%。拿 8❤️4🔷3❤️ 來想，87s 有頂對，76s 缺一張 5 就成順，7❤️6❤️ 還多同花聽牌。這些確實都是 CO 比較容易有的組合。',
        '兩邊 AA 都全開，但 UTG 整體開 16.63%，CO 開 36.45%。暫時不考慮公牌與其他玩家的牌張移除，用 6 ÷（1,326 × 開池率），AA 約佔 UTG 的 2.72%、CO 的 1.24%。把 TT 到 AA 整排一起看，差距就很可觀。這只是翻前估算。到了翻牌，還得考慮 BB 用哪些牌跟注，又用哪些牌過牌。'
      ],chart:compare(low,'opener',['UTG','CO'],'BB 過牌後，低張散面總下注')},
      {title:'多出來的 9.69 個百分點，主要用在哪個尺寸？',paragraphs:[
        'UTG 超對比例較高，多出來的下注卻主要是小注。UTG 打超過四成池的頻率只比 CO 高 3.63 個百分點。四成池以內的小注是 21.91% 對 15.85%，反而差 6.06 個百分點。這兩種尺寸都用整個範圍當分母。',
        '回到 8❤️4🔷3❤️，A❤️K❤️ 被 8x 跟仍有機會靠紅心或高張反超。A☘️K🔷 已經不可能成花，打大被跟之後，遇到沒改善的轉牌再開第二槍，就更需要對手棄牌。換成 9❤️7🔷4☘️，87s 變成第二對，76s 也只剩第二對加後門順。要查哪些牌適合打小，可以從這幾手比較，報表本身只列整組的平均。'
      ],chart:compare(low,'opener',['UTG','CO'],'打超過四成池的範圍','large')},
      {title:'如果自己拿 TT，最想跟哪個大盲對打？',paragraphs:[
        '還是 8❤️4🔷3❤️。兩個位置拿 TT 都是超對，卻有一個常被忽略的差別。UTG 開池，大盲拿 JJ 有約四分之三的時間平跟，QQ 也會留下一小部分。CO 開池，大盲拿這兩手都在翻前加注。',
        '假設 UTG 拿 TT，下注後碰到大盲拿 JJ 過牌加注。桌上最大的牌只有 8，對手照樣能用一對打贏我們。換成 CO 拿 TT，同一個大盲平跟後已經沒有 JJ。這一手要擔心的，會偏向暗三條、兩對，以及帶兩張高牌的同花聽牌。',
        '拿 AA 看同樣的差別，結論又翻過來。大盲多了 JJ、QQ 可以平跟，UTG 就多了一段有機會付大注的牌。少掉這幾組，CO 雖然拿著一樣的 AA，能不能收足三街卻要再看較小口袋對和 8x 願意付多少。',
        '這也解釋了為什麼要把範圍拆到單手。小盲已經蓋牌，兩個大盲在低張散面先領打的頻率都不到 0.1%，翻牌過牌幾乎沒再篩掉什麼。要找 JJ 的差別，往翻前看更快。'
      ],chart:calls('大盲平跟 2.3bb，未扣公牌的口袋對',lowCalls,['UTG','CO'],['TT','JJ','QQ'],
        '大盲對 UTG 多留下的 JJ、QQ，遇到 TT 是威脅，遇到 AA 卻是價值來源。先列出會接注的牌，再看自己在這些牌中排在哪裡。')}
    ],
    rule:'看到開池者有較多低張連牌，別急著推論他會打更多大注。先比較超對佔整個範圍的比例，再按尺寸拆開看。',
    transfer:'小注佔 UTG 範圍的 21.91%，代表每五次下注約有一次小注嗎？',
    resolution:'只看有下注的牌，分母要換成總下注率 75.70%。21.91 ÷ 75.70 約 28.9%，接近每七次下注出現兩次小注。'
  },
  {
    id:'wet-stab',matchup:stab,nodeIds:['d50-UTG-CO-2','d50-HJ-CO-2'],focus:'AKo',tags:['ChipEV','50bb','SRP','CO','冷跟','單 A 兩同花'],
    title:'CO 留了更多 AK，在 A 高面遇到過牌反而打得少？',
    intro:'50bb，開池位置從 UTG 換到 HJ，都開到 2.3bb。CO 平跟，後面全蓋，翻牌開池者過牌。只看單 A 兩同花這 66 類，共 792 種翻牌。',
    question:'從 UTG 換成 HJ 開池，CO 看到過牌後的下注怎麼變？',
    feedback:'CO 對 UTG 下注 32.26%，對 HJ 有 48.66%。剛好 CO 的 AKo 對 UTG 平跟 58.4%，對 HJ 卻只跟 25%。',
    sections:[
      {title:'先問 AK 最喜歡收哪一手的錢',paragraphs:[
        '先不扣公牌，CO 對 UTG 約有 12 × 58.4% = 7.01 組 AKo 跟進來，對 HJ 只有 3 組。翻牌開 A❤️9🔷8❤️，A☘️K🔷 能向 AQ、AJ 拿價值，卻也擋掉一部分會跟注的 Ax。換成 Q❤️J❤️，手上沒有 A，下注被 Ax 跟，還能靠 T 補順或紅心成花。',
        '回到整組，CO 面對 UTG 過牌時的 equity 只有 48.59%，面對 HJ 過牌卻有 52.87%。換了開池位置，開池範圍、CO 的跟注範圍、開池者留下哪些牌過牌，全都可能改變。只數 CO 有幾組 AK，就漏掉另一半的對抗。'
      ],chart:compare(stab,'opener',['UTG','UTG+1','LJ','HJ'],'不同位置開池並過牌後，CO 的下注')},
      {title:'改變最大的其實是小注',paragraphs:[
        'CO 對 UTG 打小注 7.25%，打超過四成池 25.01%。換成對 HJ，小注增加到 41.71%，超過四成池的下注只剩 6.95%。如果只背「對 HJ 多打」，結果把原本的大注頻率往上加，方向就完全反了。',
        '拿 A☘️T☘️ 來想。若對手會拿一對 9、一對 8 或口袋對過牌跟注，打小可能收得到一街。若過牌範圍裡有很多踢腳更好的 Ax，或是準備過牌加注的牌，AT 就有理由跟著過牌，保留攤牌價值。報表能確認的是尺寸分配變了。要解釋 AT 怎麼打，得再查對手面對小注的逐手反應。'
      ],chart:compare(stab,'opener',['UTG','UTG+1','LJ','HJ'],'CO 打四成底池以下，含四成','small')},
      {title:'CO 有多少次真的輪得到自己先下注？',paragraphs:[
        '翻牌還沒有人動作時，先把自己放在 UTG 的位置。單 A 兩同花，UTG 有將近四成會自己下注。換成 HJ，只剩不到兩成。這兩種情況中，CO 即使拿到完全一樣的牌，也有不同的機會去選擇那個小注。',
        '假設開池者習慣把較弱的 Ax 都拿去打小，剩下的過牌範圍裡，AT 能收錢的頂對就少了。若他習慣把弱 Ax 跟口袋對一起過牌，偶爾再放幾組強牌保護，AT 就比較有機會從這些牌收到一街。這是兩種值得檢查的分配方式，哪一種接近對手，還得看過牌之後的實際行動。',
        '能不能拿一減掉開池者的下注率，再直接乘上 CO 的下注率？以某一個固定翻牌來說，可以先算過牌機率，再乘過牌後 CO 下注的機率。若要算整組，就要每個牌面分開乘完再加權。特別常被過牌的那些面，CO 未必剛好也用平均頻率下注。',
        '對照前兩張圖，這裡看到兩件同時發生的事。面對 HJ，CO 比較有機會看到過牌，輪到自己時又更願意打小。實戰回顧錯過薄價值的牌局，從這一段開始看會更有效率。'
      ],chart:{...compare({...stab,role:'oop'},'opener',['UTG','UTG+1','LJ','HJ'],'單 A 兩同花，開池者先下注的頻率'),
        colors:'raise',insight:'前兩張圖都已經假設開池者過牌。這裡往前退一步，看到 UTG 較常自己先打。面對下注要做的防守，不能放進 CO 主動出手的那一組。'
      }}
    ],
    rule:'面對過牌，先找出哪些較差的牌願意付小注。若改打大注，對手還會用哪些牌跟？哪些成牌對上這個較強的範圍仍然領先？',
    transfer:'如果把兩同花改成彩虹，對這兩個位置的小注差異還看得到嗎？',
    resolution:'單 A 彩虹組，CO 對 UTG 小注 15.37%，對 HJ 48.11%。兩邊都上升，差距仍有 32.74 個百分點。換花色結構沒有消除位置差。'
  },
  {
    id:'blind-reraised',matchup:three,nodeIds:['d30-HJ-BB-3','d30-HJ-SB-3','d80-HJ-BB-3','d80-HJ-SB-3'],focus:'T9s',tags:['ChipEV','30bb','3bet','HJ','SB','BB','低張散面'],
    title:'低張散面兩個盲位都打到 99%，換成 J、T 高呢？',
    intro:'30bb，HJ 開到 2.1bb，SB 3bet 到 7.5bb，或 BB 3bet 到 8.2bb。只有 HJ 跟，翻牌由 3bet 的盲位先行。從低張散面開始比較。',
    question:'面對 HJ，兩個盲位在低張散面有必要分開記下注頻率嗎？',
    feedback:'BB 打 99.90%，SB 打 99.11%，整體 equity 分別是 57.02%、57%。這一組的下注率只差 0.79 個百分點，換到 J 或 T 高，差距就超過 16 個百分點。',
    sections:[
      {title:'翻牌打三分之一池，轉牌全下要推多少？',paragraphs:[
        'BB 3bet 的底池有 17.9bb，後手 21.8bb。SB 3bet 的底池有 17bb，後手 22.5bb。假設翻牌打三分之一池被跟，BB 轉牌剩約 15.83bb，底池 29.83bb，全下約 53% 池。SB 轉牌剩約 16.83bb，底池 28.33bb，全下約 59% 池。兩條線翻牌只要打一個小注，轉牌就能用不到六成池打光。',
        '這組牌面上，BB 有 78.13% 的範圍打小注，SB 也有 75.38%。但 HJ 面對兩種 3bet，AA 都全部跟注。假設翻牌 9🔷7❤️3❤️，KK 有理由向 TT、JJ 收錢。一旦遭到加注，就得重新看 HJ 有多少 AA、暗三條和半詐唬。開頭幾乎全範圍下注，仍然不保證每手超對都值得打光。'
      ],chart:compare(three,'defender',['BB','SB'],'低張散面，3b 方先下注')},
      {title:'換到 T 高，HJ 的跟注範圍多了哪些頂對？',paragraphs:[
        '改看單 J 或 T 高這一組，BB 掉到 76.94%，SB 還有 93.17%。以 T❤️7🔷5❤️ 為例。HJ 拿 T9s 面對 BB 的 3bet 有 78.6% 會跟，未扣公牌約 3.14 組。面對 SB 的 3bet 卻一組都沒跟。翻出 T❤️ 後要扣掉 T❤️9❤️，其餘三種花色都能做出頂對。',
        'HJ 的 JJ 對 BB 是全跟，對 SB 只跟 40.6%。在 T 高是超對，換 J 高又成暗三條。也有反過來的例子。HJ 拿 76s 對 BB 不跟，對 SB 卻跟 52.2%，在 T❤️7🔷5❤️ 能中第二對。看整組單 J 或 T 高面，BB 平均 equity 是 52.15%，SB 有 55.42%。除了 HJ 的跟注範圍，兩個盲位各自拿哪些牌 3bet 也會影響結果。'
      ],chart:compare({...three,family:'jack'},'defender',['BB','SB'],'單 J 或 T 高，3b 方先下注')},
      {title:'少打的十六個百分點，原本是哪種下注？',paragraphs:[
        '把 30bb 單 J 或 T 高的小注單獨列出來，BB 打 67.07%，SB 打 68.60%，幾乎一樣。扣掉這一段才看得出來，兩家主要差在願不願意打超過四成池。',
        '拿 T❤️7🔷5❤️ 的 JJ 想一次。打小，能向 7x、兩張高牌和弱聽牌收錢。加大以後，如果這些牌先離開，留下的是 Tx、慢打的大對子和強聽牌，現在就得重新數，能打贏的 Tx 還有多少，會反過來推的又是哪一段。T9s 變多，既會讓 AK 較難打掉對手，也能讓 JJ 多一個收錢對象。',
        '拉到 80bb，HJ 開 2.3bb，兩個盲位都加到 10.3bb。這次 HJ 拿 T9s 對兩家都跟超過 97%。原本的差異幾乎消失，打超過四成池的比例卻仍是小盲比較高。由此可見，光靠 T9s 解釋不了全部落差。'
      ],chart:{label:'單 J 或 T 高，盲位用超過四成池的下注',unit:'%',colors:'raise',
        rows:[30,80].flatMap(depth=>['BB','SB'].map(defender=>
          [depth+'bb · '+defender,measure({...three,depth,defender,family:'jack'},'large')])),
        insight:'兩種深度都是小盲用較大尺寸的頻率更高。30bb 加深到 80bb，兩個盲位在這組牌面也都更常打大。只改下注總量，容易漏掉主要的變化。'
      }}
    ],
    rule:'短碼先算翻牌小注被跟，轉牌還要推幾成池。從一個盲位換到另一個盲位，再查對手跟進來的牌裡，哪些能在這個面中頂對或保有超對。',
    transfer:'把同一組 HJ 對盲注拉到 80bb，低張散面還可以把兩個盲注一起記嗎？',
    resolution:'兩家這次都 3b 到 10.3，BB 打 73.07%，SB 只打 53.27%。原本不到一個百分點的落差放大到 19.80 個百分點。碼量增加，翻前選牌會變，翻牌下注後也可能還要打兩條街。'
  },
  {
    id:'lj-connected',matchup:run,nodeIds:runCalls,focus:'99',tags:['ChipEV','50bb','3bet','LJ','CO','三連','donk'],
    title:'LJ 跟 3b，為什麼 equity 較低的三連面反而會先打？',
    intro:'50bb，LJ 開到 2.3bb，CO 3bet 到 6.9bb，LJ 跟。底池 16.3bb，後手 43.1bb。翻牌如果 LJ 不等翻前最後加注的 CO 行動就先下注，這個動作叫領打（donk）。',
    question:'三連、單缺口、低張散面，LJ 的領打頻率怎麼排？',
    feedback:'三連 5.12%，單缺口 1.02%，低張散面只有 0.06%。但三組 equity 卻是 42.44%、42.59%、45.05%，順序剛好相反。',
    sections:[
      {title:'J❤️T🔷9❤️，LJ 有哪些底牌能成順？',paragraphs:[
        'KQ 做 K 高順，Q8 做 Q 高順，87 做 J 高順。回頭查翻前，LJ 開池遇到 CO 3bet，KQs、87s 都會跟。公牌沒有 K、Q、8、7，這兩種同花起手牌各有四種花色可用。至於 Q8s，LJ 翻前會開到 2.3bb，但這份逐手資料沒列出它面對 3bet 的決策，這裡先不估跟進幾組。',
        '再數暗三條。LJ 跟注時 JJ、TT、99 各約 0.97、2.11、5.39 組。公牌各翻一張，六種口袋對組合只剩三種，假設各花色的跟注頻率相同，剛才的組合數各減半。雖然三種牌都能中暗三條，99 實際出現的機會卻比 JJ 高出好幾倍。',
        '相反地，8❤️6❤️3🔷 雖然能讓 99、TT 保持超對，兩張手牌卻做不出順子。LJ 拿 AA、KK、QQ 又都不會只跟這個 3bet。較高的平均 equity 未必代表能主動把池子打大的強牌也多。'
      ],chart:compare(run,'family',['run','gap1','small'],'LJ 面對 CO，先領打的比例')},
      {title:'已經做成順子，還要怕哪一張轉牌？',paragraphs:[
        '拿 8☘️7☘️，轉牌開 Q，對手只要一張 K 就能湊出 KQJT9，超過原本的 J 高順。轉牌開紅心，對手的兩張紅心也成花了。換成 K❤️Q❤️，現在已經是最大順，還擋住帶 K❤️ 或 Q❤️ 的同花聽牌。再來一張紅心，自己也會成花。兩手現在都是順，讓對手免費看牌的代價卻差很多。',
        '三連面平均有 4.84% 的範圍打小注，總共才 5.12% 領打。容易被反超的順子確實有理由先收錢，但即使把報表縮到 J❤️T🔷9❤️ 這一面，看到的 5.16% 仍是整個範圍的下注率。要確認 8☘️7☘️ 會不會領打，還得查這個組合本身。'
      ],chart:compare(run,'defender',['CO','HJ'],'同為三連，改由不同位置 3b')},
      {title:'對手換到 HJ，領打增加，最大順也變多了嗎？',paragraphs:[
        '同樣是 J❤️T🔷9❤️。LJ 拿 KQs 遇到 HJ 或 CO 的 3bet 都全跟，但 KQo 差很多。對 CO 跟 90.4%，約 10.85 組。對 HJ 只跟 67.8%，約 8.14 組。這張翻牌不擋任何一張 K 或 Q，所以最大順的組合差距也完整保留下來。',
        '若只數做成最大順的次數，LJ 對 CO 反而比較多。再換成暗三條，對 CO 留的 JJ、TT 也都更多。可是換到最低的那一組 99，留下更多的反而是對 HJ。三種暗三條都能在公牌成對時補葫蘆，遇到對手也中暗三條時，彼此的處境又不一樣。',
        '整組三連面還有 9、8、7 這樣的牌面。這時 KQ 連一對都沒有，99 卻成了最大的暗三條。比較兩份報表時，先指定一個翻牌，把能領打的理由說清楚，再換一個會讓理由失效的翻牌。只用 JT9 解釋全組，會漏掉這類反轉。'
      ],chart:calls('LJ 面對兩個 6.9bb 的 3bet，平跟留幾組？',runCalls,['CO','HJ'],['JJ','TT','99'],
        'J、T、9 各翻一張時，三種口袋對都少一半組合。換到 987，只有 99 被扣，JJ 和 TT 都變成超對。把同一份翻前範圍套到不同翻牌，就能看出差別。')}
    ],
    rule:'遇到低頻領打，先找哪些強牌容易被反超，值得搶先收錢。接著查實際領打的組合，別把約 5% 的整體頻率套成所有順子都打。',
    transfer:'3b 的人改坐 HJ，尺寸一樣，LJ 的三連面領打會消失嗎？',
    resolution:'仍有 6.68%。LJ 的 99 這次六組都跟，JJ 卻只剩約 0.24 組。兩條線的總頻率相近，逐手分配仍可能不同。'
  },
  {
    id:'four-lead',matchup:four,nodeIds:fourCalls,focus:'TT',tags:['ChipEV','80bb','4bet','UTG','CO','BB','donk'],
    title:'BB 跟 UTG 的 4b，低張散面竟然先打將近一半？',
    intro:'80bb，UTG 開 2.3bb，BB 加到 10.3bb，UTG 再加到 22bb，BB 跟。換成 CO 開池，BB 加到 10.2bb，CO 一樣回到 22bb。兩桌翻牌底池 45.5bb，後手 58bb。',
    question:'低張散面上，BB 對哪個位置的 4bet 領打最多？',
    feedback:'對 UTG 打 46.05%，對 HJ 的 21.9bb 4bet 打 27.17%，對 CO 打 23.57%。BB 對 UTG 的權益 45.01%，比對 CO 的 45.92% 還低。',
    sections:[
      {title:'TT 全跟，為什麼翻牌反而看不到幾組？',paragraphs:[
        '先看 BB 跟 UTG 的 4b。BB 拿 TT 面對 4bet 時 100% 跟，但翻前只用很少的 TT 做 3bet，輪到跟這個 4bet 時只剩 0.24 組。KK 只跟 42.5%，卻有 6 × 42.5% = 2.55 組。換 CO，TT 跟 59.5%，有 3.57 組，KK 卻一組都沒跟。只記 TT 一邊全跟、一邊混合，就會把數量看反。',
        '拿 9❤️7🔷4❤️ 當例子。KK、TT 都是超對，差別在於掉 Q，TT 可能被 AQ 反超，KK 還能收 Q 的錢。另一方面 KK 會擋掉 AK，TT 則沒有。若 AK 面對小注有時放棄，有時付錢看轉牌，兩手想從 AK 身上得到的結果就不盡相同。',
        '不過，UTG 有幾組 AK 真的會這樣打？面對 10.3bb，UTG 拿 AKo 從不加到 22bb，AKs 則有 36% 走這條線。還沒扣掉 BB 手上的 K，這裡就只剩 4 × 36% = 1.44 組 AKs，離十六組差得很遠。'
      ],chart:compare(four,'opener',['UTG','HJ','CO'],'低張散面，BB 跟 4b 後先下注')},
      {title:'把 9 改成 A，領打直接接近零',paragraphs:[
        '在低張散面對 UTG，46.05% 裡有 45.45 個百分點打四成池以下。這條線後手只剩底池的 1.27 倍，打四分之一池被跟，轉牌再推只需約 68% 池。小注已足夠讓高張面對下一街的壓力。',
        '換 A❤️7🔷4❤️，KK、QQ、JJ 一起降到頂對以下。UTG 的 AKs 若有走到這裡，已經是頂對好踢腳。這組單 A 兩同花，BB equity 掉到 30.90%，只打 0.11%。對 CO 卻還有 7.78%。同樣面對 UTG 的 4bet，從低張換到 A 高面就幾乎不領打了。',
        'UTG 面對 BB 3b 只用 3.41% 的範圍加到 22bb，另有 2.87% 直接推。報表只看前者再被跟注。46.05% 也只適用於低張散面。'
      ],chart:compare({...four,family:'aceWet'},'opener',['UTG','HJ','CO'],'單 A 兩同花，BB 跟 4b 後先下注')},
      {title:'把雙方的 QQ 都找回來',paragraphs:[
        '9❤️7🔷4❤️ 上，大盲拿 QQ 想打小，最怕的是被同樣當成超對的 AA、KK 反過來加注。UTG 拿 KK 面對 3bet 只有 6.6% 加到 22bb，約 0.4 組。CO 拿 KK 則有 42% 走這條線，約 2.52 組。兩桌大盲拿 QQ，碰上更大口袋對的機會不能只看對方開池位置早晚。',
        '回到 QQ 本身。UTG 這手面對大盲的 3bet 全跟，沒有加到 22bb。反倒是大盲拿 QQ 跟進了約 4.78 組。若轉牌掉 J，QQ 仍是超對。換成 CO 那桌，大盲留下了更多的 TT。發同一張 J，這批牌就得重新評估第二槍值不值得打。'
      ],chart:calls('大盲跟完 4bet，低張散面還有幾組超對？',fourCalls,['UTG','CO'],['KK','QQ','TT'],
        '對 UTG 的大盲有更多 KK、QQ，對 CO 則多出不少 TT。都叫超對，能放心再收一街的轉牌卻不同。拿到一對先問，哪幾張高牌會讓對手反超？')}
    ],
    rule:'研究 4bet pot，先排除翻前已經全下的牌。把實際拿來 3bet 的組合數乘上面對 4bet 的跟注率，再看哪些口袋對在這個翻牌面還是超對。',
    transfer:'A 高面領打消失，會不會只是因為有兩張同花？',
    resolution:'換成單 A 彩虹，對 UTG 也只打 0.18%，equity 29.65%。兩個 A 高組都很低，符合超對集體降級的推論。要單獨測量花色的影響，還得固定雙方範圍和三張公牌的點數再比較。'
  }
];
