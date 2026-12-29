import {unit,grid,figure} from './evidence.js';

export const shortReturns=unit('core-threebet',[
  {
    id:'core-short-rfi-ace-nine',sources:'@short-return-deuces @short-return-fourteen-ten jam-early-sixes',
    focus:'A9o',holding:'As9d',replayFrom:'br-d10-LJ-BTN-2-RAI-F-F',
    title:'10 到 14bb，開到 2bb 再被推，弱 A 從哪個位置開始能跟？',
    intro:'10bb，LJ 拿 A9o 開到 2bb，BTN 推，兩盲棄牌。補 8bb 爭 22.5bb，需要約 35.6% 勝率。把自己的位置從 LJ 移到 UTG+1，再到 UTG，跟注價格完全一樣，A9o 卻從每次跟變成每次棄。',
    sections:[
      {title:'先只動開池位置，BTN 的弱 A 會跟著變',
        paragraphs:[
          'A9o 在 LJ 跟注全下能多賺 0.58bb，換 UTG+1 已經打平，換 UTG 跟注虧 0.13bb。問題在 BTN 看到不同位置開池，會選什麼牌直接推。',
          '扣掉自己的 A9o，BTN 對 UTG 約有 47 組比你大的 Ax 會推，對 LJ 約 48 組。兩桌差得很少。換看踢腳更小的 Ax，對 UTG 約十二組，對 LJ 卻有十九組。',
          '關鍵是 BTN 整個全下範圍也從約 106 組增加到 127 組。比 A9o 大的 Ax 雖然多了一組，占比卻從 43.9% 降到 37.5%。踢腳比 9 小的 Ax 從 11.7% 增加到 15.2%。所以換成 LJ 開池，A9o 跟注以後，遇到 AJs 這類壓制自己的牌變少，遇到 A5s 這類被自己壓制的牌反而變多。'
        ],range:grid('10bb，開池者都開到 2bb，BTN 推，兩盲棄牌','A9o',{UTG:'br-d10-UTG-BTN-2-RAI-F-F','UTG+1':'br-d10-UTG+1-BTN-2-RAI-F-F',LJ:'br-d10-LJ-BTN-2-RAI-F-F'})},
      {title:'換成 22，最想看到的是高張取代更大的口袋對',
        paragraphs:[
          '同桌換成 HJ，22 約 84.5% 直接全下，只有約 0.94 組會開到 2bb。若 CO 推，跟注約賺 1.04bb。換 BTN 推，跟注約賺 1.32bb。',
          'CO 還有約 5.7 組 55 推，一組 A5o 都沒有。BTN 只有約 0.24 組 55，A5o 卻有將近十二組。扣掉自己的 22，對手的口袋對占比從約 31% 降到約 26%。',
          '對 22 而言，遇到 A5o 仍要面對兩張高牌，但不用再追一手比自己大的口袋對。同樣是對手增加弱 A，兩手牌受益的方式並不相同。'
        ],range:grid('HJ 開到 2bb，對照 CO 和 BTN 的 55、A5o','55',{CO:'d10-HJ-CO-2',BTN:'d10-HJ-BTN-2'})},
      {title:'對手推得更多，66 卻從跟注變成棄牌',
        paragraphs:[
          'UTG 開到 2bb，LJ 推。12bb 時，UTG 的 66 補 10bb，打平需要 37.7% equity，跟注多賺 0.68bb。14bb 要補 12bb，門檻提高到 39.3%，跟注反而少賺 0.31bb。',
          'LJ 的全下率從 7.9% 升到 8.5%，為什麼 66 分到的底池反而變少？打開 12bb 的表，AA 有七成先平跟，直接推只剩約 1.74 組。14bb 這組解在 LJ 只提供推和棄牌，六組 AA 都直接推，99 也從約四組增加到六組。',
          '遇到別人推得更多，先分清楚他多推的是兩張高牌，還是原本平跟的大對子。這手除了碼量，平跟選項也變了。實戰對手若仍會平跟 AA，就不能只看他有 14bb 決定要不要跟。'
        ],range:grid('UTG 拿 66 已開到 2bb，對照 LJ 的全下範圍與自己的回應。','66',{'UTG 對 12bb':'br-d12-UTG-LJ-2-RAI-F-F-F-F-F','UTG 對 14bb':'br-d14-UTG-LJ-2-RAI-F-F-F-F-F','LJ 12bb':'d12-UTG-LJ-2','LJ 14bb':'d14-UTG-LJ-2'},1)},
      {title:'到 12bb 和 14bb，把 A9o 換成同花 A',explains:['short-return-twelve-ten','short-return-fourteen-ten'],
        paragraphs:[
          '12bb 拿 ATs，UTG 面對 UTG+1 推，跟注多賺 0.53bb。換 LJ 面對 CO 推，跟注已經多賺約 1.85bb。兩桌都可能碰到 AK 和 AQ，但後一桌還有更多能領先的牌。',
          '到 14bb，UTG 的 ATs 對 UTG+1 推剛好打平。固定 BTN 推，開池位置從 UTG+1、LJ 移到 HJ，ATs 跟注的收益從約 0.96bb、1.62bb 增加到 2.28bb。扣掉 ATs，BTN 推的 AJ、AQ、AK 占比則從約 34% 降到 28%。',
          '沿著這個變化再往下找一手 A9s。UTG+1 跟要虧 0.12bb，LJ 跟多賺約 0.50bb，HJ 約 0.99bb。這次用一手更靠近邊界的牌，就能直接看見範圍從哪裡改變。'
        ],range:grid('14bb，固定 BTN 推，開池者從 UTG+1 換到 HJ','A9s',{'UTG+1':'br-d14-UTG+1-BTN-2-RAI-F-F',LJ:'br-d14-LJ-BTN-2-RAI-F-F',HJ:'br-d14-HJ-BTN-2-RAI-F-F'})},
      {title:'如果推的是盲位，底池也要重新算一次',explains:['short-return-twelve-jack','short-return-fourteen-blinds','short-return-fives'],
        paragraphs:[
          '12bb 的 HJ 拿 AJs，對 BTN 推約有 52.7% 勝率，對 BB 推約有 54.2%。看起來應該更想遇到 BB，但跟 BTN 能賺 3.98bb，跟 BB 只賺 3.82bb。',
          'BTN 推時，大盲原本放的 1bb 還在底池裡。BB 推時，這 1bb 已算進他的 12bb。自己都是補 10bb，最後能爭的底池卻從 26.5bb 減成 25.5bb。多出來的勝率剛好補不回這個差距。',
          '再換成 14bb，CO 拿 ATs 開到 2bb。面對 SB 推，跟注能多賺 4.313bb，面對 BB 推卻只多賺 3.299bb。這次底池少了半個大盲，跟注的收益卻少了整整一個大盲。差額還要回頭看兩家的全下範圍。',
          '同樣的差距也會出現在 10bb。UTG 拿 55 開到 2bb，跟 UTG+1 的全下要補 8bb 爭 22.5bb，跟 SB 推則是補 8bb 爭 22bb。即使後者門檻較高，跟注的收益卻從 0.927bb 升到 1.065bb。'
        ],chart:figure('short-return-twelve-jack',0,'只看 HJ 開池的前三組，跟 BTN 全下賺最多。最後一組則連開池位置都移到 CO。')}
    ],
    rule:'10bb 的 LJ 拿 A9o 也有約 77.5% 直接全下，前面算的是剩下約 22.5% 開到 2bb 以後的決定。開池再被推，拿 Ax 先看對方多推的弱 A，拿小對子則看更大對子被哪些高張取代。換成盲位推，確認最後的底池有沒有少算或多算一個盲注。'
  },
  {
    id:'short-return-sevens-front',sources:'@short-return-sevens-front @short-return-seven-folds jam-early-fives jam-early-sevens',
    title:'17bb，拿 77 開池遇到全下，從 UTG 到 BTN 怎麼調整跟注範圍？',
    intro:'17bb，UTG 開到 2bb，UTG+1 推，77 要棄。換成 CO 推，有八成多跟。再換成 BB 推，幾乎每次都跟。把三個位置的收益算出來，會發現最後兩桌都很接近打平，真正拉開差距的是自己換到 LJ 以後。',
    sections:[
      {title:'第一桌先找 77 能領先的小對子',
        paragraphs:[
          '扣掉自己的 77，UTG+1 約有 0.63 組更小的對子推，CO 約 1.17 組，BTN 約 3.3 組，BB 約 8.9 組。跟 UTG+1 推要虧 0.62bb，CO 和 BB 則都在打平附近。',
          '為什麼 BB 多推這麼多小對子，跟他卻沒有比跟 CO 更賺？一方面 BB 原本已經投入一個大盲，推完的底池少了 1bb。另一方面還得看對手其他口袋對和高張的比例。',
          '換成 88，UTG 面對 UTG+1 推才接近打平，面對 BB 推就能多賺約 1.51bb。固定 UTG 對 BB，77 和 88 雖然都很常跟，只有 88 跟注的優勢夠明顯。'
        ],range:grid('固定 UTG 開池，比較 66、77 和 88 面對誰的全下','77',{'UTG+1':'br-d17-UTG-UTG+1-2-RAI-F-F-F-F-F-F',CO:'br-d17-UTG-CO-2-RAI-F-F-F',BTN:'br-d17-UTG-BTN-2-RAI-F-F',BB:'br-c17-BB-UTG-RAI'})},
      {title:'LJ 開池，CO、BB 都推約 9.4%，內容卻差很多',explains:['jam-early-fives','jam-early-sevens'],
        paragraphs:[
          '扣掉 77，CO 約有 36 組 88 以上全下，BB 也有 36 組。再往下看 22 到 66，CO 約 8.4 組，BB 卻接近三十組。',
          '77 對 88 以上需要反超，對兩張高牌大致能爭一半，對 22 到 66 卻有八成左右的勝率。BB 把二十多組小對子推進來，這次收益的增加就足以抵過價格上的劣勢。',
          'LJ 跟 CO 推能多賺 1.04bb，跟 BB 能多賺 2.15bb。把 77 換成 55，面對 CO 推已經要虧 0.61bb，面對 BB 則回到打平。',
          '固定 HJ 推，LJ 拿 55 要棄牌，卻有將近五組 55 先開到 2bb。開池要算後面所有人的回應，不能單憑被 HJ 推就棄牌來決定。換 UTG+1 拿 77 開池，跟 HJ 推只賺 0.002bb，跟 CO 推卻能賺 0.562bb。'
        ],range:grid('LJ 開到 2bb，CO 和 BB 的全下各保留多少小對子？','55',{CO:'d17-LJ-CO-2',BB:'c17-BB-LJ'})},
      {title:'自己移到 BTN，較小對子的占比少了，77 反而跟得更賺',explains:['short-return-sevens-blind'],
        paragraphs:[
          '固定 SB 推。CO 的 77 跟注多賺 2.84bb，BTN 卻多賺 4.22bb。這次 22 到 66 占 SB 全下的比例從約 12% 降到 10%，只看這些比 77 小的對子，會以為 77 更不值得跟。',
          '再看另一端。88 到 AA 的比例從約 16% 降到 11%。少碰到更大對子的好處，加上 SB 多推的高張和弱牌，遠超過少碰到一點小對子的影響。'
        ],chart:figure('short-return-sevens-blind',1,'已知自己拿 77，兩邊各數一次，先比較較小的對子，再比較較大的對子。')},
      {title:'回到 UTG 那桌，自己算出來略賺，為什麼原解只有打平？',explains:['short-return-ace-folds'],
        paragraphs:[
          '17bb，UTG 補 15bb 跟 BB 全下，爭 35.5bb，要約 42.25% 勝率。只拿 77 跟 BB 的全下範圍算，估計有 43.16%。',
          '把其他六家棄牌的資訊放回來，對手底牌比例的變化只多約 0.1%，公共牌的分布卻讓 77 少約 1%。合計約 42.25%，跟原解倒推的 42.26% 相當接近。',
          '換 ATs，六次棄牌反而讓勝率從 41.85% 提高到約 42.25%。這種差異剛好會出現在最難決定的那幾手。兩手都接近打平，即使跟注頻率差很多，也不需要把兩手分別背成一定跟或一定棄。'
        ],chart:figure('short-return-seven-folds',3,'計入六次棄牌後，77 只有在 UTG 這一桌緊貼 42.25% 的門檻。')}
    ],
    rule:'中對子開池遇到全下，把對手的範圍分成比自己大的對子、比自己小的對子和其他牌。推的總量相近，對手多拿二十組小對子推就很有影響。自己越後位，再看大對子占比降了多少。'
  },
  {
    id:'short-return-twenty',sources:'@short-return-twenty jam-early-ten jam-early-queen jam-early-jack jam-early-edge',
    focus:'ATs',holding:'AsTs',replayFrom:'br-d17-UTG-HJ-2-RAI-F-F-F-F',
    title:'17 到 25bb，ATs、AJs 和 KQs 開池後能跟哪些 3bet jam？',
    intro:'UTG 拿 ATs 開到 2bb，HJ 推 17bb，跟注打平。再多幾個大盲，對手推的牌裡就算沒有 AA、KK，跟注也可能虧兩個大盲以上。要把這幾手 suited broadway 的跟注邊界記清楚，先看對方有幾組更好的 Ax 和更弱的 Tx。',
    sections:[
      {title:'17bb，LJ 推要棄，HJ 推就回到打平',
        paragraphs:[
          '17bb，UTG 的 ATs 跟 LJ 推少賺 0.29bb，跟 HJ 則剛好打平。先看 HJ 從 14bb 到 17bb 哪些牌離開全下。扣掉 ATs，AJo 原本約有六組，現在一組都沒了。ATs 能壓制的 KTs 和 QTs 卻從合計約三組增加到四組。',
          '所以牌局稍微加深，雖然要補的成本提高，ATs 碰到高踢腳的機會也跟著變。知道對手有沒有把 AJo 放進來，比只看他的全下頻率更有用。'
        ],range:grid('17bb，UTG 開池，LJ 和 HJ 的 AJo、KTs 怎麼回應？','AJo',{LJ:'d17-UTG-LJ-2',HJ:'d17-UTG-HJ-2'})},
      {title:'20bb，SB 還有一批較差的同花 T 會推',explains:['short-return-twenty'],
        paragraphs:[
          '換 UTG+1 開到 2bb，LJ 推，ATs 跟注虧 0.72bb。SB 推要補同樣的 18bb，底池少 0.5bb，跟注卻能多賺約 0.06bb。',
          '扣掉 ATs，LJ 的全下有約 43% 是 AJ、AQ、AK，SB 只有約 33%。再看 KTs、QTs 和 JTs，LJ 一組都沒推，SB 卻有接近八組。碰到這些牌，兩家中 T 就換自己贏踢腳。',
          '最後再換成 BTN 開池、BB 推。這桌較差的同花 T 也不多，但更好的 Ax 占比已經降到不到 18%，ATs 跟注能多賺約 4.64bb。'
        ],chart:figure('short-return-twenty',2,'同樣拿 ATs，換開池者和推的人，最怕遇到的三類 Ax 占比會差一倍以上。')},
      {title:'25bb，UTG+1 直接推只有六種手牌',explains:['short-return-quarter-front'],
        paragraphs:[
          'UTG 開到 2.1bb，UTG+1 推 25bb。扣掉自己的 ATs，他有約 3.6 組 AKo、3 組 AQs、2.9 組 KQs，剩下是 TT、99、JJ。AA 和 KK 一組都沒有。',
          '但光 AKo 和 AQs 就占了超過一半。碰到 TT 或 JJ，通常也只有一張 A 高過對手的對子。ATs 要補 22.9bb 爭 52.5bb，需要約 43.6% 勝率，實際跟注卻少賺約 2.69bb。',
          '即使換 UTG+1 自己開，面對 BTN 推也還差約 0.24bb。遇到 BB 推就接近打平。兩段全下都約 39.4 組，BB 卻少了約三組大 A、多了約三組較差的同花 T。'
        ],range:grid('25bb，UTG+1 先開池，BTN 和 BB 多推了哪些 Tx？','KTs',{BTN:'d25-UTG+1-BTN-2',BB:'c25-BB-UTG+1'})},
      {title:'最後把踢腳提高一點，或換成 KQs',explains:['jam-early-queen','jam-early-jack','jam-early-edge'],
        paragraphs:[
          '20bb 的 UTG 面對 HJ 推，AJs 和 KQs 跟注都賺。到了 25bb，AJs 反而虧 0.16bb，KQs 虧 0.36bb。KQs 的勝率只有從 43.3% 降到 42.9%，但需要的勝率從 42.4% 增加到 43.6%。',
          '固定 HJ 推 25bb，開池者換成 LJ，AJs 跟注又能多賺約 0.38bb，KQs 也能多賺約 0.09bb。翻牌兩家都中一對 J 時，LJ 的 AJs 能靠踢腳領先 HJ 的 KJs。',
          '回頭看 77，UTG 對 HJ 推約四成跟，收益卻只差 0.002bb。這些牌都在接近打平的地方，先看兩個選擇的 EV 差，才知道選錯的代價有多大。'
        ],chart:figure('jam-early-jack',0,'同樣是跟注 25bb 全下，從 UTG、UTG+1 到 LJ，AJs 和 KQs 逐步進入跟注範圍。')}
    ],
    rule:'拿 suited broadway 跟注全下，先算對手有多少牌會讓自己中一對仍落後，再找自己能壓制的同花牌。從 20bb 加深到 25bb，靠近打平的手牌還得重新算一次價格。'
  },
  {
    id:'short-return-five-queen',sources:'@short-return-five-queen',
    title:'17bb，對手只 3bet 到 5bb，KQs 該跟還是直接推？',
    intro:'UTG 開到 2bb，UTG+1 加到 5bb。KQs 補 3bb 看翻牌大致打平，推回去卻比跟注少賺 0.86bb。同樣 5bb，換成 HJ 加注，推和跟就非常接近。差別在這個不常見的尺寸，究竟留下了多少強牌和還能棄的牌。',
    sections:[
      {title:'先看這個 5bb 裡有多少 AA',
        paragraphs:[
          'UTG 拿 KQs，扣掉自己的 K 和 Q。UTG+1 加到 5bb 的牌當中，AA 估計就占約 31%。LJ 和 HJ 用這個尺寸，AA 的比例也接近三成。',
          'KQs 能擋掉一部分 KK、QQ、AK、AQ，但 AA 完全沒受影響。當對手把 AA 集中在小尺寸，手上兩張高牌的阻擋效應就沒想像中好。',
          'UTG+1 加到 5bb 以後面對全下，只會棄約 17%。所以拿 KQs 推，能立刻贏下底池的機會很少。'
        ],range:grid('UTG 開到 2bb，後面三家拿 AA 會加到哪裡？','AA',{'UTG+1':'d17-UTG-UTG+1-2',LJ:'d17-UTG-LJ-2',HJ:'d17-UTG-HJ-2'})},
      {title:'跟注 3bb，翻牌後還有 12bb 能做決定',
        paragraphs:[
          '沒有其他人跟，KQs 補完 3bb，底池 12.5bb，身後還有 12bb。翻牌中一對或有順子、同花聽牌，就有機會繼續。沒中又遇到對方下注，還可以棄牌。',
          'UTG+1 加到 5bb，KQs 跟注約賺 0.012bb。LJ 同樣加到 5bb，跟注能多賺 0.20bb。若是 HJ，則約 0.29bb。',
          '但推相對跟注的差距變化更大。對 UTG+1 少賺 0.86bb，到 LJ 和 HJ 只剩 0.02bb 以內。固定拿 KQs，面對 UTG+1、LJ、HJ，估計全下能讓對方棄牌的機會分別約 17%、22%、22%。被跟時的勝率也從約 32.8% 提高到 34.6%。AA 的比例接近，另外七成的牌怎麼打，仍足以影響全下收益。'
        ],chart:figure('short-return-five-queen',1,'從 UTG 面對 5bb 的決定開始，直接推和補 3bb 哪個收益高？')},
      {title:'如果你是 UTG+1，加到 5bb 再遇到全下，哪些牌能跟？',
        paragraphs:[
          'UTG+1 已經投入 5bb，補 12bb 爭 36.5bb，需要約 32.9% 勝率。AJo 跟要虧 0.38bb，KTs 卻能多賺 0.44bb。',
          '對手拿 AQo，AJo 只有約 26% 勝率，KTs 還有約 41%。遇到 AKo 兩手都不夠，但 KTs 仍有同花機會。碰到 TT，才換成 AJo 有兩張高牌，比 KTs 有利。',
          '回到 UTG+1 面對開池的決定。AK 和 QQ 都直接推 17bb，不會先加到 5bb 再跟注全下。KTs 加到 5bb 的頻率只有 37%，扣掉 UTG 手上的一張 K，剩下三組乘以 37%，約有 1.11 組會這樣打。這些 KTs 遇到 UTG 推都會跟注。',
          'UTG 拿 KQs 推，確實可以向 KTs 拿價值，攤牌勝率約 71%。但六組 AA 也全部走這條線，KQs 遇到 AA 只剩約 17% 勝率。放回 UTG+1 約 15.86 組跟注範圍，KQs 的勝率估計只有 32.8%。這就是為什麼找得到較弱的 Kx 願意跟，推的收益還是比平跟低。'
        ],range:grid('已經加到 5bb，面對 UTG 推 17bb，AJo 和 KTs 哪一手能跟？','AJo',{'UTG+1':'br-d17-UTG-UTG+1-2-R5-F-F-F-F-F-F-RAI',LJ:'br-d17-UTG-LJ-2-R5-F-F-F-F-F-RAI'})},
      {title:'更後位也能加到 5bb，但出現的機會完全不同',explains:['short-return-five-rare'],
        paragraphs:[
          '17bb，CO 和 BTN 面對這個 UTG 開池，每一百萬次只有約 63 次和 27 次加到 5bb。BTN 的明細裡，能看見的 KK 也只剩約 0.036 組。',
          'UTG 拿 KQs 對 BTN 推回去，比棄牌多賺 0.382bb。但如果 BTN 只拿 KK 加注又從不棄牌，KQs 的勝率不到 14%，推回去要虧將近 10bb。兩邊對不起來，就知道不能用這 0.036 組 KK 還原對手的範圍。實戰有人經常拿 5bb 做 3bet，先重新辨認他留了哪些強牌，哪些會加完棄牌。'
        ],chart:figure('short-return-five-rare',0,'頻率換成每一百萬次的次數，才能看出這幾組後位的 5bb 有多罕見。')}
    ],
    rule:'短碼遇到留後手的 3bet，先看對方有多少大對子集中在這個尺寸、又有多少會棄給全下。拿 suited broadway 能便宜看翻牌時，把跟注和推分開比較。'
  },
  {
    id:'short-return-queen-hijack',sources:'@short-return-queen-hijack @short-return-ten-early',
    focus:'ATs',holding:'AsTs',replayFrom:'br-d25-UTG-UTG+1-2-RAI-F-F-F-F-F-F',
    title:'25bb，開池遇到 3bet，哪些 suited broadway 適合自己推？',
    intro:'UTG 開到 2.1bb，UTG+1 推 25bb，ATs 跟要虧約 2.69bb。對方只加到 6.1bb，UTG 卻常常自己推回去。前一種情況只能決定自己要不要跟。後一種情況，你還能讓 UTG+1 棄牌，而且他拿來加到 6.1bb 和直接全下的牌也不同。',
    sections:[
      {title:'先把 6.1bb 和直接全下放在同一張範圍圖',
        paragraphs:[
          '扣掉 ATs，UTG+1 直接推的 99 只有約 0.52 組，加到 6.1bb 的 99 卻有約 5.48 組。對著這手口袋對，ATs 有兩張高牌和同花機會。碰到對方直接推的 AKo、AQs，則連中 A 都還落後。',
          'UTG 拿 ATs 面對 6.1bb，補 4bb 跟注比棄牌多賺 0.293bb，直接推多賺 0.294bb。兩種幾乎一樣。對手若是 99，被推以後跟注也只在打平附近。',
          '再看 AJo，同樣面對 6.1bb，平跟要虧 0.33bb。多一點踢腳沒有換到 ATs 能靠同花和順子發展的空間。'
        ],range:grid('UTG 開到 2.1bb，UTG+1 會拿什麼加到 6.1bb 或全下？','99',{'UTG+1 回應':'d25-UTG-UTG+1-2'})},
      {title:'開池位置往後移，KQs 從每次跟變成每次推',
        paragraphs:[
          '固定 HJ 加到 6.1bb，其他人都棄。UTG 拿 KQs 平跟賺約 0.89bb，推約 0.83bb。換成 LJ 開，平跟賺約 0.95bb，推能賺 1bb。',
          '兩桌 HJ 使用這個 3bet 尺寸的比例都約 3.2%。KQs 卻從每次都平跟變成每次都全下。再拿 UTG+1 開池來對照。這次 HJ 的尺寸改成 6.3bb，UTG+1 拿 KQs 約一半推，兩種打法剛好打平。',
          '整個頻率從零到一百，兩端的收益差都只有約 0.05bb。要記得的是換位置以後，對手願意用哪些牌跟到底。'
        ],range:grid('HJ 都加到 6.1bb，換兩個開池者拿 KQs','KQs',{UTG:'br-d25-UTG-HJ-2-R6.1-F-F-F-F',LJ:'x-MTTMRonlyGeneral-25.0-F-F-R2.1-R6.1-F-F-F-F'})},
      {title:'LJ 推得更好，靠的是被跟時少碰到 AK 和 AQ',
        paragraphs:[
          '扣掉自己的 KQs，UTG 推，估計 HJ 約 41% 棄牌。換 LJ 推，只剩約 38% 棄牌。照理說立即贏下底池的機會還變少了。',
          '再看願意跟注全下的部分。UTG 推時，AK 和 AQ 約占 35%。LJ 推，只占約 26%。這兩類牌正好讓 KQs 中一對還有踢腳問題。被跟的勝率從約 32% 提高到 34%，放進超過 50bb 的底池，這 2% 的差距就相當於約一個大盲。',
          '這個估算用來比較方向。再把六家棄牌資訊放進去，KQs 推的估計收益分別約 0.86bb 和 1.00bb，和原解相近。'
        ],chart:figure('short-return-queen-price',1,'先確定 HJ 已經跟注全下，再算 AK 和 AQ 占了多少。')},
      {title:'回到 ATs，遇到後位的 3bet 不一定要推更多',explains:['short-return-ten-six','short-return-ten-late'],
        paragraphs:[
          'UTG+1 開到 2.1bb，LJ、CO、BTN 分別加到 6.3bb。ATs 跟注的收益從 0.25bb 提高到 0.43bb、0.65bb。直接推卻分別比平跟少賺 0.24bb、0.41bb 和 0.30bb。',
          '扣掉 ATs，對方這段 3bet 裡的 AJ、AQ、AK 合計占比，從 LJ 約 32% 降到 BTN 約 23%。中 A 以後比較不容易輸踢腳，平跟的價值也跟著提高。',
          'ATs 推可以打掉 AJo，這很有吸引力。但扣掉自己那張 A，再乘上各自加到 6.3bb 的頻率，LJ 有約 3.83 組 AJo 會棄，CO 只剩 1.17 組，BTN 更只有 0.72 組。反過來，BTN 還會棄掉約 0.77 組 A9o。ATs 平跟就能把這些 A9o 留下來，兩家都中 A 時還能拿價值。',
          '換成 CO 開池、BTN 再加到 5.6bb，ATs 推能賺約 1.61bb，跟卻能賺約 1.68bb。要看的是用這次加注取代平跟，到底多賺了多少。'
        ],chart:figure('short-return-ten-six',3,'UTG+1 拿 ATs，三次都可以獲利跟注。直接推在三桌都比平跟少賺。'),
        range:grid('加到 6.3bb 以後，面對 UTG+1 推 25bb，AJo 和 A9o 怎麼選？','AJo',{LJ:'br-d25-UTG+1-LJ-2-R6.3-F-F-F-F-F-RAI',CO:'br-d25-UTG+1-CO-2-R6.3-F-F-F-RAI',BTN:'br-d25-UTG+1-BTN-2-R6.3-F-F-RAI'},2)}
    ],
    rule:'能主動推的牌未必能跟注全下。先分清楚對手把哪些牌放在小尺寸，再看自己推完有多少機會直接收下底池，被跟時有多少牌壓制自己。最後再比一次平跟的收益。'
  }
]);
