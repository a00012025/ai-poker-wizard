import {unit,grid,figure} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {versus} from '../../content/core/defence-ranges.js';

const callJam={'20bb':'d20-HJ-CO-3jam','25bb':'br-d25-HJ-CO-2-RAI-F-F-F'};

export const hijackOpen=unit('core-open',[
  {
    id:'hj-co-tens',sources:'hj-co-jacks hj-co-call',
    focus:'TT',holding:'TsTd',
    title:'HJ 開池，CO 從 20 到 30bb 怎麼挑 3bet 全下的牌？',
    intro:'20bb，HJ 開到 2bb，CO 的 QQ 有將近九成推。25bb，HJ 開到 2.1bb，CO 的 QQ 一次也不推，TT 卻還是每次全下。30bb 再看 suited broadway，CO 會拿 KJs、QJs 推，KQs 和 JTs 卻都平跟。先看 HJ 會拿哪些更弱的牌跟注全下，再看如果改成平跟或 3bet 到 6.1bb，TT 和 QQ 各自還能賺多少。',
    sections:[
      {title:'25bb 拿 TT 全下，哪些更小的對子會跟？',
        paragraphs:[
          'HJ 開到 2.1bb，CO 全下，後面三家都棄牌。從 HJ 的 99 開始往下看，99、88、77 每次都跟，連 66 都跟了約 86%。所以 CO 拿 TT 推，光是這四種比自己小的口袋對，就有約 23 組願意跟注。',
          '把 CO 手上的兩張 T 扣掉，HJ 的跟注範圍約有 98 組。將近四分之一是這些小對子，TT 對它們有八成左右的勝率。再把 JJ 以上和各種高牌一起算進去，TT 被跟注時仍然有約 53% equity。',
          '換成 QQ，連 TT、JJ 都成了能拿價值的對象。20bb 和 25bb 的 QQ 被跟時都有約 65% equity，為什麼 25bb 卻不直接推？還得看其他打法能多留住哪些牌。',
        ],range:grid('CO 全下，輪回 HJ。從 99 往下找願意跟注的口袋對','77',callJam),
        comparison:comparison('只剩 HJ 跟注時，CO 的單挑勝率',['CO 手牌',...Object.keys(callJam)],()=>
          ['TT','QQ'].map(h=>[h,Object.values(callJam).map(id=>versus(id,h,'C').eq),'call']),
          '依 HJ 各手牌走到這裡的組數和跟注頻率加權，扣掉 CO 的兩張牌。這裡只估計被 HJ 跟注時的勝率，還沒算其他玩家跟注或大家都棄牌的情況。',{after:1})},
      {title:'TT 和 QQ 都能向小對子拿價值，為什麼 QQ 比較想讓高牌留下來？',
        paragraphs:[
          '回到 25bb。CO 推，HJ 的 KQo 會棄，QJs 也會棄。KQo 和 QJs 各有兩張比 T 大的牌，發到河牌，對 TT 分別還有約 43% 和 47% 勝率。拿 TT 推，最想打掉的就是這類有機會靠一對反超的牌。',
          '現在 CO 換成 QQ。KQo 只剩一張 K 比自己大，QJs 中 Q 甚至會讓 QQ 變成暗三條。QQ 對這兩手分別約有 69% 和 84% 勝率，保留較弱的牌進翻後更有價值。',
          'TT 推比平跟多賺約 0.09bb，跟 3bet 到 6.1bb 卻只差 0.004bb，這麼小的 EV 差可能來自收斂誤差。QQ 平跟和加到 6.1bb 都比推多賺約 0.24bb。從 20 加深到 25bb，先把 QQ 從直接推移回平跟和 3bet 到 6.1bb，再看 JJ 只有約 28% 推，TT、99 還大多推。'
        ],range:grid('同樣 HJ 開池，從 QQ 往下看哪一對開始全下','QQ',{'20bb':'d20-HJ-CO-2','25bb':'d25-HJ-CO-2','30bb':'d30-HJ-CO-2'}),chart:figure('hj-co-tens',3,'圖中顯示 CO 的勝率。同樣讓 QJs 棄牌，TT 打掉了約 47% 的勝率，QQ 只打掉約 16%。',1)},
      {title:'30bb，KJs 希望 HJ 棄掉哪些牌？',explains:['hj-co-jacks'],
        paragraphs:[
          'KJs 對 AJo、KQo 都只有約 30% 勝率。一手壓著自己的 J，另一手壓著自己的 K。CO 推，HJ 這兩手都棄。代價是 QJo 也會棄牌。這一手跟 KJs 都中 J 的時候，我們原本有機會靠踢腳拿價值。',
          '換 KQs，碰到 KQo 常能分池，自己還多了同花機會。KQs 平跟比推多賺約 0.04bb。往下換成 JTs，扣牌後 HJ 約還有 88.7 組願意跟注全下，比拿 KJs 多五組。JTs 平跟也比推多賺約 0.05bb。',
          'KJs 和 QJs 都有九成左右會推，但兩手的全下 EV 都和平跟打平。實戰更值得記的是 AJo、KQo 面對全下都棄牌，KQs 卻有能力跟。'
        ],range:grid('HJ 面對 CO 推 30bb，看 KQo、KQs、AJo 和 AQo','AJo',{'HJ 面對全下':'d30-HJ-CO-3jam'})},
      {title:'這次換 HJ，為什麼拿 KQs 跟，拿 AJo 卻棄？',explains:['hj-co-call'],
        paragraphs:[
          'CO 推的牌有 AKo、AQo、KJs、QJs 和 88 到 TT。拿 K♠️Q♠️，分別擋住三組 AKo 和 AQo，也擋掉各一組 KJs 和 QJs。換 A♠️J🔷，一張 A 同時擋掉各三組 AKo、AQo，一張 J 又各擋掉一組 KJs、QJs。',
          '所以這兩手牌面對的牌型與組數幾乎完全一樣。以 AKo 為例，剩下九組乘上 CO 約 67% 的全下頻率，約有六組會推。同樣算下去，還有約 1.44 組 AQo、5.5 組 KJs 和 QJs，以及約 4.6 組對子。光數阻擋牌，到這一步還分不出誰該跟。'
        ],chart:figure('hj-co-call',1,'這四群牌，拿 KQs 或 AJo 的組數相同，接下來逐群比較勝率。')},
      {title:'HJ 需要 44.6% 勝率，同花和踢腳各差多少？',
        paragraphs:[
          '碰到 AKo，KQs 估計有 29.8% 勝率，AJo 只有 25.9%。碰到 99，KQs 約 47.3%，AJo 約 44.5%。再看 KJs、QJs，KQs 對兩手都有同一張大牌和更好的踢腳。',
          'HJ 補 27.9bb 分 62.5bb，需要約 44.64%。原解 KQs 跟注多賺約 1.51bb，AJo 跟注虧約 0.23bb。把 KQs 換成 KQo，跟注也要虧約 0.26bb。這次連同花的差別都足以讓決定反過來。'
        ],chart:figure('hj-co-call',0,'AJo 和 KQo 都在棄牌這一側。AQo 已能跟，KQs 的收益更高。')}
    ],
    rule:'選 3bet 尺寸，先看哪些更弱的牌願意跟到全下。TT 能向小對子拿價值，也希望兩張高牌棄牌。QQ 同樣能向小對子拿價值，卻更有理由留住 KQo、QJs。換邊跟注時，若兩手牌擋到的組數一樣，直接比較對大 A、對子和 suited broadway 的勝率，通常更容易找到分界。'
  },
  {
    id:'hj-co-ace',sources:'hj-co-nines hj-co-sevens four-small',
    focus:'AJo',holding:'AsJd',replayFrom:'d25-HJ-CO-2',
    title:'加深到 40、50 和 60bb，CO 的 3bet 範圍怎麼準備面對 HJ 的 4bet？',
    intro:'25bb，HJ 開池，CO 的 AJo 只有約 2% 加到 6.1bb。到 40bb，這手牌卻有六成多加到 6.3bb。AJo 更常 3bet，遇到 HJ 全下卻更少跟注。先看 HJ 願意跟注的弱 Ax，再看他的強牌怎麼分配到兩個 4bet 尺寸。',
    sections:[
      {title:'AJo 先加注，能讓哪些牌繼續？',
        paragraphs:[
          '從 25、30、35 到 40bb，CO 拿 AJo 選非全下 3bet 的頻率，依序約 2%、31%、45%、64%。其中 30bb 的 HJ 面對 6.3bb，ATo 約有 36% 跟，AJo 每次跟。CO 有機會讓較弱的 Ax 跟著看翻牌。',
          '再看 HJ 直接推。25bb 時，CO 的 AJo 跟注多賺 0.34bb。30 和 35bb 都接近打平。40bb 時，CO 跟注卻要虧 1bb。隨著碼量加深，即使拿 AJo 更常 3bet，面對全下卻得更常棄牌。'
        ],range:grid('HJ 開池，CO 的 AJo 在平跟、3bet 和推之間怎麼分？','AJo',{'25bb':'d25-HJ-CO-2','30bb':'d30-HJ-CO-2','35bb':'d35-HJ-CO-2','40bb':'d40-HJ-CO-2'}),chart:figure('hj-co-ace',3,'只看原本先 3bet、現在面對 HJ 全下的 AJo。跟注的收益在 30 和 35bb 接近打平，到了 40bb 已經明顯不夠。')},
      {title:'HJ 只加到 13bb，99 和 AA 面對的問題不同',explains:['hj-co-nines'],
        paragraphs:[
          '40bb，HJ 開到 2.3bb，CO 加到 6.3bb，後面棄牌，HJ 再加到 13bb。用 HJ 的 4bet 頻率換算，這個尺寸裡有約 5.43 組 AA、3.27 組 KK，也有約 2.82 組 ATo。',
          'CO 拿 99 推，HJ 願意跟注的牌裡有約 1.81 組 55、66、77。就算常會遇到 AA、KK，99 還是能向這幾手小對子拿價值。另一個好處是能打掉 ATo 和 KQo，兩手都還有兩張高牌可以反超 99。',
          '換成 AA，ATo 的組數先少一半，即使把五張牌發完，對 AA 也只有約 8% 勝率，遠低於對 99 的 44%。CO 平跟能把這些牌留到翻後，後手 27bb，底池 28.5bb。對手中一對時，AA 還有機會再拿價值。原解 99 推比跟多賺 0.072bb，AA 平跟卻比推多賺 1.208bb。',
          '再往下看 88。HJ 願意拿 99 跟注全下。你拿 88，對方這約 1.1 組更大的對子都還在。換成自己拿 99，六種配法剩下一種，就算遇到也是同一手牌。88 一樣能打掉 ATo，卻更怕被跟注，推比跟少賺 0.233bb。'
        ],range:grid('HJ 加到 13bb，CO 推 40bb 後，HJ 會拿什麼跟？','99',{'HJ 對 6.3bb':'x-MTTGeneral-40.0-F-F-F-R2.3-R6.3-F-F-F','CO 對 13bb':'br-x-MTTGeneral-40.0-F-F-F-R2.3-R6.3-F-F-F-R13','HJ 對全下':'course-hj40-co-5jam'})},
      {title:'50bb，換 BTN 加到 6.9bb，面對 16bb 哪些牌還能跟？',explains:['four-small'],
        paragraphs:[
          'HJ 加到 16bb 的牌裡有完整六組 AA、六組 KK，但 BTN 拿 AQo、ATs、JTs 跟注仍分別多賺約 1.62、1.64 和 0.24bb。只要補到 16bb，還能靠翻牌和位置決定後面 34bb 怎麼打。',
          '換 HJ 直接全下，三手跟注都虧，JTs 更要虧約 4.87bb。再把底牌換成 AA，對 16bb 平跟比推多賺約 1.27bb。跟 40bb 的例子一樣，最強的牌有很好的理由讓對方繼續打下去。'
        ],chart:figure('four-small',3,'同樣的 BTN 3bet，HJ 用一般 4bet 或全下時，三手牌從可以跟變成全部棄。')},
      {title:'50 到 60bb，77 的跟注率突然增加，該改多少？',
        paragraphs:[
          '回到 CO 對 HJ，先 3bet 再被推。50bb 的 77 約 1% 跟，到 60bb 卻有 82% 跟。50bb 的 HJ 推約 13.4 組 TT 到 QQ 和十二組 AKo。60bb 的 QQ 全改加到 18bb，只剩約 7.1 組 TT、JJ 和 7.6 組 AKo 直接推。對 77 來說，比自己大的口袋對減少得更快，遇到兩張高牌的機會相對提高。',
          '換個角度看。50bb 跟注比棄牌少賺 0.032bb，60bb 也只多賺 0.015bb。除以各自的最終底池 102.5bb 和 122.5bb，兩桌的勝率和打平門檻只差約 0.01% 到 0.03%，差距可能受收斂精度影響。到 80bb，跟注約虧 0.18bb。實戰要記住 77 這一帶很接近打平，不適合從一張跟注頻率表推論深碼更能跟。'
        ],range:grid('HJ 面對 CO 的 3bet，追蹤 QQ、JJ、AKo 選哪個 4bet 尺寸','QQ',{'50bb':'d50-HJ-CO-3','60bb':'br-d60-HJ-CO-2-R7.5-F-F-F'}),
          chart:figure('hj-co-sevens',1,'相鄰深度的頻率變化很大，先換成跟注和棄牌的收益差來比較。')}
    ],
    rule:'深碼想 3bet，先想清楚對手跟注、非全下 4bet 和直接推時，自己分別要跟哪些牌打。AJo 可以更常加注卻更少打光，AA 可以更常平跟 4bet，接近打平的 77 則要先核對對方推的 AKo 占多少。'
  }
]);
