import matches from './matchups.json' with {type:'json'};
import {lookup} from './matchups.js';
import {families} from './flops.js';

const blind={depth:30,pot:'SRP',opener:'SB',defender:'BB',role:'oop',family:'trips'};
const low={...blind,depth:80,opener:'UTG',role:'ip',family:'small'};
const stab={...low,depth:50,defender:'CO',family:'aceWet'};
const three={...blind,pot:'3bet',opener:'HJ',family:'small'};
const run={...three,depth:50,opener:'LJ',defender:'CO',family:'run'};
const four={...three,depth:80,opener:'UTG',pot:'4bet'};

function compare(base,field,values,label,metric='bet'){
  const rows=values.map(value=>{
    const m={...base,[field]:value};
    const g=lookup(matches,m.depth,m.pot,m.opener,m.defender)[m.role].groups[m.family];
    return [field==='family'?families[value]:value,metric==='large'?+(g.bet-g.small).toFixed(2):g[metric]];
  });
  return {label,rows,unit:'%'};
}

export const textureCourse=[
  {
    id:'bvb-trips',matchup:blind,tags:['ChipEV','30bb','SRP','SB','BB','三條'],
    title:'BB 連 AA 都慢打，SB 在公牌三條還敢打到 98%？',
    intro:'30bb 棄到小盲，我開到 3.5，大盲跟。把這條線跟我補盲、大盲過牌分開。兩個人一樣，這次底池有 8bb，我還剩 26.5bb。',
    question:'三張同點數，大盲有可能拿著第四張。這組小盲第一個動作下注幾成？',
    options:['四成','七成','超過九成半'],answer:2,
    feedback:'只有 13 類、52 種翻牌，SB 平均打 98.13%。有趣的是小注只佔整個範圍的 44.45%，另外 53.68% 打超過四成池。',
    sections:[
      {title:'先把四條跟葫蘆拆開來數',paragraphs:[
        '假設 K♥K♦K♣，只有一張 K♠ 還能做四條。AK 從 16 組縮成 4 組，AA 卻還是 6 組，QQ 也是 6 組。這邊拿 77 已經是葫蘆。比較範圍上端時，光找誰有更多 Kx，會漏掉一整排口袋對。',
        '我在 SB 拿 AA、KK、QQ 都開到 3.5。拿 87s、76s 卻全部補盲。反過來 BB 面對加注，AA 全跟，QQ 跟 29%，87s、76s 都全跟。BB 的確留了最強口袋對，也帶進很多兩張不成對的小牌。換到 KKK，這些小牌要怎麼接第二槍？'
      ],chart:compare(blind,'family',['trips','pairHigh','pairLow','run'],'30bb 小盲開池後的 c-bet')},
      {title:'如果拿 77，我在保護什麼？',paragraphs:[
        '在 KKK 上我拿 77、對方拿 QJ，轉出 Q 或 J，他的葫蘆就超過我。下注能收這六張牌的錢，也有機會直接讓他放棄。換成我拿 AA，同樣的 Q 或 J 只會讓他做出更差的葫蘆。我反而有理由想留他在底池裡。',
        '再看 5♥4♦3♥。BB 的 76s 有四組直接成順，SB 開到 3.5 這條線一組都沒有。現在 77 雖擋兩張 7、還能靠 6 做順，但對手繼續時能有順子、兩對、暗三條或強聽牌。平均 equity 從 55% 變 52.46%，下注卻從 98.13% 掉到 40.84%。這是兩個家族的平均，不能讀成 77 自己的頻率。'
      ],chart:compare(blind,'family',['trips','pairHigh','pairLow','run'],'同一決策的 SB 整體 equity','eq')}
    ],
    rule:'先重建補盲被分走哪些牌，再分清楚我的成牌希望對手付錢抽、直接蓋，還是抽到次佳牌。',
    transfer:'如果三張都變成 7，剛才靠 77 收 QJ 的例子可以原封不動搬過去嗎？',
    resolution:'牌堆只剩一張 7，口袋 77 已不可能。BB 用來跟注的 87s、76s 各可能剩下一組四條。家族平均再高，也要先做這步牌張移除。'
  },
  {
    id:'low-open',matchup:low,tags:['ChipEV','80bb','SRP','UTG','CO','BB','低張散面'],
    title:'CO 開得進更多 87s、76s，低張散面怎麼是 UTG 打更多？',
    intro:'80bb，UTG 或 CO 開到 2.3，只有 BB 跟。底池都是 6.1bb，BB 過牌。挑 9 高以下、沒有成對、三同花或兩張手牌已能成順的 112 類，共 1,680 種翻牌。',
    question:'兩家都看到 BB 過牌，哪個開池位置 c-bet 比較多？',
    options:['UTG','CO','差距不到兩個百分點'],answer:0,
    feedback:'UTG 打 75.70%，CO 打 66.01%。先把自己接得上低牌的組合列完，再數一次整個開池範圍。',
    sections:[
      {title:'把開池範圍當分母，一手 AA 佔多大？',paragraphs:[
        'CO 拿 87s、76s 都全開，UTG 只開 30.5%、13%。拿 8♥4♦3♥ 來想，87s 有頂對，76s 缺一張 5 就成順，7♥6♥ 還多同花聽牌。這些確實都是 CO 比較容易有的組合。',
        '兩邊 AA 都全開，但 UTG 整體開 16.63%，CO 開 36.45%。暫時不考慮公牌與其他玩家的牌張移除，用 6 ÷（1,326 × 開池率），AA 約佔 UTG 的 2.72%、CO 的 1.24%。把 TT 到 AA 整排一起看，差距就很可觀。這只是翻前估算，BB 跟注再過牌還會篩一次。'
      ],chart:compare(low,'opener',['UTG','CO'],'BB 過牌後，低張散面總下注')},
      {title:'多出來的九個多百分點，打在哪個尺寸？',paragraphs:[
        '我原本可能會猜 UTG 高對多，應該大注多很多。結果打超過四成池只差 3.63 個百分點。小注是 21.91% 對 15.85%，反而差 6.06 個百分點。這兩個尺寸都用整個範圍當分母。',
        '回到 8♥4♦3♥，A♥K♥ 被 8x 跟仍有機會靠紅心或高張反超。A♣K♦ 的同花路徑已經斷了，打大被跟之後，有更多轉牌只能靠第二次棄牌率。再換成 9♥7♦4♣，87s 變第二對，76s 也只是第二對加後門順。這些是挑選下注候選的思路，整組平均沒告訴我們哪一手補進小注。'
      ],chart:compare(low,'opener',['UTG','CO'],'打超過四成池的範圍','large')}
    ],
    rule:'先比較超對在整體範圍的密度，再按尺寸拆下注差額。別把更多低張連牌直接翻譯成更多大注。',
    transfer:'小注佔 UTG 範圍的 21.91%，是不是代表他下注時約五次才有一次小注？',
    resolution:'條件已經變成有下注，分母要改成 75.70%。21.91 ÷ 75.70 約 28.9%，接近每七次下注出現兩次小注。'
  },
  {
    id:'wet-stab',matchup:stab,tags:['ChipEV','50bb','SRP','CO','冷跟','單 A 兩同花'],
    title:'CO 留了更多 AK，看到 A 高過牌反而少打？',
    intro:'50bb，從 UTG 到 HJ 各開到 2.3，我坐 CO 平跟，後面全蓋。對手過牌。挑出單 A 兩同花的 66 類翻牌，共 792 種。',
    question:'從 UTG 換成 HJ 開池，CO 看到過牌後的下注怎麼變？',
    options:['約 32% 升到 49%','約 49% 降到 32%','兩邊都接近全打'],answer:0,
    feedback:'CO 對 UTG 下注 32.26%，對 HJ 有 48.66%。剛好 CO 的 AKo 對 UTG 平跟 58.4%，對 HJ 卻只跟 25%。',
    sections:[
      {title:'先問 AK 最喜歡收哪一手的錢',paragraphs:[
        '未扣公牌，CO 對 UTG 約有 12 × 58.4% = 7.01 組 AKo 跟進來，對 HJ 只有 3 組。假設翻 A♥9♦8♥，A♣K♦ 想收 AQ、AJ 的錢，但也會擋掉其中一部分。換成 Q♥J♥，自己沒有 A，還能靠 T 成順、靠紅心成花，對手跟注時也有不少反超路徑。',
        '再看另一端。這組 CO 面對 UTG 過牌時的 equity 只有 48.59%，面對 HJ 過牌時有 52.87%。把開池範圍、CO 平跟選牌、對方過牌選牌都改過了，最後只數 CO 留幾組 AK，當然可能猜反。'
      ],chart:compare(stab,'opener',['UTG','UTG+1','LJ','HJ'],'不同位置開池並過牌後，CO 的下注')},
      {title:'改變最大的其實是小注',paragraphs:[
        '對 UTG 我打小 7.25%，打超過四成池 25.01%。換 HJ，小注增加到 41.71%，大於四成只剩 6.95%。如果只背「對 HJ 多打」，結果把原本的大注頻率往上加，方向就完全反了。',
        '拿 A♣T♣ 想一次。面對不少單對 9、8 或口袋對，打小可能收得到一街，也讓沒對的高張少看一張牌。但如果對手過牌後常留下更好的 A 或能加注的組合，過牌保留攤牌價值就很有吸引力。驗證這個解釋需要對方過牌後的逐手反應。這份報表只驗證尺寸結構的轉換。'
      ],chart:compare(stab,'opener',['UTG','UTG+1','LJ','HJ'],'CO 打四成底池以下，含四成','small')}
    ],
    rule:'面對過牌，先想中等成牌能不能向足夠多的差牌收小注。再把能承受強範圍繼續的組合拉出來考慮大注。',
    transfer:'如果把兩同花改成彩虹，對這兩個位置的小注差異還看得到嗎？',
    resolution:'單 A 彩虹組，CO 對 UTG 小注 15.37%，對 HJ 48.11%。兩邊都上升，差距仍有 32.74 個百分點。換花色結構沒有消除位置差。'
  },
  {
    id:'blind-reraised',matchup:three,tags:['ChipEV','30bb','3bet','HJ','SB','BB','低張散面'],
    title:'兩個盲注都打到 99%，為什麼一換 J、T 高就分開？',
    intro:'30bb，HJ 開 2.1，我在 SB 3b 到 7.5，或在 BB 3b 到 8.2。只有 HJ 跟，翻牌我先講。先把兩組在低張散面的策略疊起來。',
    question:'哪一個位置會在低張散面保留超過一成過牌？',
    options:['SB','BB','兩個都不會'],answer:2,
    feedback:'BB 打 99.90%，SB 打 99.11%，整體 equity 分別是 57.02%、57%。看起來兩邊可以共用一個打法，換個牌面就要小心。',
    sections:[
      {title:'先看短碼打光的距離',paragraphs:[
        'BB 底池 17.9，後手 21.8。SB 底池 17，後手 22.5。假設我打三分之一池被跟，BB 轉牌剩約 15.83，底池 29.83，推約 53% 池。SB 轉牌剩約 16.83，底池 28.33，推約 59% 池。兩邊打一個小注就能讓下一街有足夠的全下壓力。',
        '這樣想就比較容易理解，為什麼 BB 小注佔 78.13%，SB 也有 75.38%。但 HJ 面對兩種 3b，AA 都全部跟注。假設 9♦7♥3♥，拿 KK 可以向 TT、JJ 收錢，同時得接受對面有 AA 的事實。高頻下注不等於每一手超對被加注都無條件打光。'
      ],chart:compare(three,'defender',['BB','SB'],'低張散面，3b 方先下注')},
      {title:'把 9 換成 T，看 HJ 多了什麼',paragraphs:[
        '改看單 J 或 T 高這一組，BB 掉到 76.94%，SB 還有 93.17%。用 T♥7♦5♥ 當例子，HJ 面對 BB 的 T9s 有 78.6% 跟進來，未扣公牌約 3.14 組。面對 SB 卻一組都沒跟。T♥ 一落下，T♥9♥ 要剔除，其餘三種花色都能做出頂對。',
        'HJ 的 JJ 對 BB 是全跟，對 SB 只跟 40.6%。在 T 高是超對，換 J 高又成暗三條。但也有反例，76s 對 BB 沒跟，對 SB 反而跟 52.2%，在這張面會有第二對。把整個家族攤開，BB 的 equity 52.15%，SB 有 55.42%。這個分岔還包含兩個盲注自己 3b 的差異，無法全歸因於 HJ 的 T9s。'
      ],chart:compare({...three,family:'jack'},'defender',['BB','SB'],'單 J 或 T 高，3b 方先下注')}
    ],
    rule:'短碼先算一個小注能不能把轉牌帶進舒服的全下尺寸。要跨盲位套用，再檢查對手哪些跟注牌剛好跨過頂對或超對的界線。',
    transfer:'把同一組 HJ 對盲注拉到 80bb，低張散面還可以把兩個盲注一起記嗎？',
    resolution:'兩家這次都 3b 到 10.3，BB 打 73.07%，SB 只打 53.27%。原本不到一個百分點的落差放大到 19.80 個百分點。碼深連同翻前選牌和後續街數一起變了。'
  },
  {
    id:'lj-connected',matchup:run,tags:['ChipEV','50bb','3bet','LJ','CO','三連','donk'],
    title:'LJ 跟 3b，為什麼 equity 較低的三連面反而會先打？',
    intro:'50bb，LJ 開 2.3，CO 3b 到 6.9，我在 LJ 跟。底池 16.3，後手 43.1。這次找的是翻前跟注者在加注者行動以前先下注，通常叫 donk。',
    question:'三連、單缺口、低張散面，LJ 的領打頻率怎麼排？',
    options:['低張散面最高','三連最高','三組都低於 1%'],answer:1,
    feedback:'三連 5.12%，單缺口 1.02%，低張散面只有 0.06%。但三組 equity 卻是 42.44%、42.59%、45.05%，順序剛好相反。',
    sections:[
      {title:'J♥T♦9♥，我可以用哪幾手做出順子？',paragraphs:[
        'KQ 做 K 高順，Q8 做 Q 高順，87 做 J 高順。回翻前，LJ 開池遇到 CO 3b，KQs、87s 只要走到這裡都跟。這張公牌一張 K、Q、8、7 都沒拿掉，光這兩種同花牌就各有四組。Q8 能成順只是牌型事實，不能據此把它塞進實際範圍。',
        '再數暗三條。LJ 跟注時 JJ、TT、99 各約 0.97、2.11、5.39 組。公牌各翻一張，六種口袋對組合只剩三種，若各花色等權就各砍半。這一算才會看到，三種暗三條的份量差很大。',
        '相反地，8♥6♥3♦ 雖然能讓 99、TT 保持超對，兩張手牌卻做不出順子。LJ 的 AA、KK、QQ 這條線又都沒有平跟。較高的平均 equity 未必代表能主動把池子打大的強牌也多。'
      ],chart:compare(run,'family',['run','gap1','small'],'LJ 面對 CO，先領打的比例')},
      {title:'已經做成順子，還要怕哪一張轉牌？',paragraphs:[
        '拿 8♣7♣，掉 Q 時，任何單張 K 都能靠 KQJT9 超過我。掉紅心，兩張紅心的聽牌成花。拿 K♥Q♥ 就不同，現在是最大順，又阻擋對方帶 K♥ 或 Q♥ 的同花聽牌，部分紅心還能讓自己升級。兩手現在都是順，讓對手免費看牌的代價完全不同。',
        '三連裡有 4.84% 範圍打小，總共才 5.12% 下注。用脆弱順子解釋「為什麼有人想先收錢」說得通，但沒辦法從這兩個數字反推出 8♣7♣ 領打多少。J♥T♦9♥ 這一張的全範圍下注是 5.16%，也只代表這一張。'
      ],chart:compare(run,'defender',['CO','HJ'],'同為三連，改由不同位置 3b')}
    ],
    rule:'領打屬於小分支時，先找誰能做出最強牌，再看哪些成牌等不起一張免費轉牌。別因為找到合理動機，就把五個百分點擴成一整類牌全打。',
    transfer:'3b 的人改坐 HJ，尺寸一樣，LJ 的三連面領打會消失嗎？',
    resolution:'仍有 6.68%。LJ 的 99 這次六組都跟，JJ 卻只剩約 0.24 組。兩條線的總頻率相近，逐手分配仍可能不同。'
  },
  {
    id:'four-lead',matchup:four,tags:['ChipEV','80bb','4bet','UTG','CO','BB','donk'],
    title:'BB 跟 UTG 的 4b，低張散面竟然先打將近一半？',
    intro:'80bb，UTG 開 2.3，BB 3b 到 10.3，UTG 4b 到 22，BB 跟。翻牌底池 45.5，後手 58。換 CO 開，BB 3b 到 10.2，CO 也回到 22。最後的底池與後手相同。',
    question:'如果我在 BB，低張散面面對哪個 4b 位置領打最多？',
    options:['UTG','HJ','CO'],answer:0,
    feedback:'對 UTG 打 46.05%，對 HJ 27.17%，對 CO 23.57%。最常領打的那一組，BB 平均 equity 只有 45.01%，比對 CO 的 45.92% 還低。',
    sections:[
      {title:'同樣是口袋對留下來，留下的是哪幾副？',paragraphs:[
        '先看 BB 跟 UTG 的 4b。TT 到了決策點 100% 跟，但之前只有 0.24 組走到這裡。KK 只跟 42.5%，卻有 6 × 42.5% = 2.55 組。換 CO，TT 跟 59.5%，有 3.57 組，KK 卻一組都沒跟。只記 TT 一邊全跟、一邊混合，就會把數量看反。',
        '拿 9♥7♦4♥ 當例子。KK、TT 都是超對，差別在於掉 Q，TT 可能被 AQ 反超，KK 還能收 Q 的錢。另一方面 KK 會擋掉 AK，TT 則沒有。若 AK 面對小注有時放棄，有時付錢看轉牌，兩手想從 AK 身上得到的結果就不盡相同。',
        '這裡還要回頭檢查 AK 有幾組真的進來。UTG 的 AKo 對 10.3 沒有用 22 做小 4b，AKs 則有 36% 走這條線。所以剛才拿 AK 推導時，不能預設十六組都在。'
      ],chart:compare(four,'opener',['UTG','HJ','CO'],'低張散面，BB 跟 4b 後先下注')},
      {title:'把 9 改成 A，領打直接接近零',paragraphs:[
        '在低張散面對 UTG，46.05% 裡有 45.45 個百分點打四成池以下。這條線後手只剩底池的 1.27 倍，打四分之一池被跟，轉牌再推只需約 68% 池。小注已足夠讓高張面對下一街的壓力。',
        '換 A♥7♦4♥，KK、QQ、JJ 一起降到頂對以下。UTG 的 AKs 若有走到這裡，已經是頂對好踢腳。這組單 A 兩同花，BB equity 掉到 30.90%，只打 0.11%。對 CO 卻還有 7.78%。位置排序翻了過來，不能從低張散面記一個對 UTG 積極的總原則。',
        '這些數字還有一個很小的分母。UTG 面對 BB 3b 只用 3.41% 的範圍加到 22，另有 2.87% 直接推。報表只看前者再被跟注，並按牌面組合數加權。46.05% 不能當成實戰遇見 UTG 4b 就能領打的機率。'
      ],chart:compare({...four,family:'aceWet'},'opener',['UTG','HJ','CO'],'單 A 兩同花，BB 跟 4b 後先下注')}
    ],
    rule:'4b pot 先把全下分支拿掉。用到達組合數乘跟注頻率，再問公牌讓哪一段口袋對從超對掉到頂對以下。',
    transfer:'A 高面領打消失，會不會只是因為有兩張同花？',
    resolution:'換成單 A 彩虹，對 UTG 也只打 0.18%，equity 29.65%。兩個 A 高組都很低，符合超對集體降級的推論。單一因果仍得靠固定範圍重算才能分辨。'
  }
];
