import {unit,grid,figure} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {jointFolds} from '../../content/preflop/joint-folds.js';
import {versus} from '../../content/core/defence-ranges.js';

const versusButton='x-MTTMRonlyGeneral-17.0-F-F-F-R2-F-C';

export const shortSqueeze=unit('core-squeeze',[
  {
    id:'short-flat-fives',sources:'core-squeeze-traces @short-flat-fives @short-showdown-over',
    title:'8 到 9bb 還有一開一跟，先檢查兩家各剩多少組牌',
    intro:'對稱碼量 9bb，UTG 開到 2bb，小盲平跟。大盲拿 55 原本準備反推，看到多一家平跟卻只補 1bb。把開池方換成 BTN，甚至出現 77 全推、88 全棄。兩個局面看起來都值得研究，但它們提供的判斷有多可靠？',
    nodeIds:['x-MTTMRonlyGeneral-9.0-R2-F-F-F-F-F-C','d9-UTG-BB-2','d9-UTG-SB-2','c9-UTG'],
    sections:[
      {title:'先看比較常發生的 UTG 開池',
        paragraphs:[
          '9bb 的 UTG 約 16% 直接推，另外約 1.6% 開到 2bb。棄牌到小盲，他只有約 1.4% 平跟，大約 18 組牌。這已經是開池和跟注都很少的情況。',
          '小盲這一段沒有 QQ 以上，88 和 99 合計約 1.7 組，另外有 QJs、KJs、KTs 等同花高牌。若大盲拿 55，這些高牌還有很多機會反超，遇到 88、99 更是大幅落後。',
          '再看大盲拿 99。小盲現在連比你大的口袋對都沒有。只考慮這三家的底牌，估計 UTG 仍有約 38.5% 的機會拿到 TT 以上。小盲沒留下大對子，跟整桌都沒有大對子，是兩回事。'
        ],range:grid('9bb，UTG 開到 2bb，小盲平跟什麼？','88',{'UTG 開池':'c9-UTG','小盲回應':'d9-UTG-SB-2'})},
      {title:'小盲跟注之後，55 是平跟多賺，還是推少賺？',
        paragraphs:[
          '大盲補 1bb，打平所需的 equity 從小盲棄牌時約 18%，降到小盲跟注時約 14%。拿 55 平跟，實際只從賺 0.558bb 增加到 0.576bb。',
          '全下的變化比較大。小盲棄牌，推比跟多賺 0.074bb。小盲平跟，推反而少賺 0.168bb。算回去，推本身的 EV 掉了約 0.22bb。只用價格變便宜解釋，會漏掉主要的變化。',
          '移到 88，小盲棄牌時跟和推打平，小盲跟注反而是推多賺約 0.22bb。到 99，推已經多賺超過 0.5bb。多一家跟注，並沒有讓每一對都更想跟。',
          '大盲拿 99 推，估計兩家都棄牌的機會不到 1%。就算 UTG 棄牌，小盲拿 44、88、65s、A8s 都會跟到底。99 主要靠這些跟注拿價值。',
          'UTG 也跟的話，小盲要補 7bb，最後底池 28bb。考慮其他五家可能棄掉哪些牌，模擬估計 JTs 跟注少賺 0.020bb、QJs 多賺 0.036bb。兩手分到的底池比例取整數都是 25%。差距這麼小，只要稍微改變對手的範圍，跟棄就可能不同。'
        ],range:grid('大盲面對 UTG 開池，小盲是否跟進？','55',{'小盲棄牌':'d9-UTG-BB-2','小盲平跟':'x-MTTMRonlyGeneral-9.0-R2-F-F-F-F-F-C'})},
      {title:'BTN 也開到 2bb，先別急著學 77 和 88 的順序',explains:['core-squeeze-traces'],
        paragraphs:[
          '9bb 的 BTN 將近 40% 直接推，開到 2bb 卻只占全部手牌約 0.03%。把這些牌按頻率加總，連一組完整的牌都不到。小盲遇到這個加注選擇平跟，原解只留下約 0.06 組 K8s。',
          '大盲拿 77，不會擋到小盲的 K8s。換成 88，一下就擋掉一半。這代表幾個很小的混合頻率，足以讓後面兩家剩下的牌很不一樣。',
          '因此，77 推多賺約 0.45bb、88 推少賺約 0.64bb，只能描述這一段很少走到的行動。沒有證據支持在一般 9bb 的 BTN 開池底池裡，也要把 88 排在 77 後面。'
        ],chart:figure('core-squeeze-traces',2,'小盲先平跟的加權組合數。9bb 只有極少量，14bb 和 20bb 才出現足夠多種類的牌。',0,'BTN 開到 2bb，小盲平跟留下多少組牌？')},
      {title:'2 到 9bb，先找 CO 最小加注的牌再看小盲',
        paragraphs:[
          '換到 CO。在這組對稱碼量的解裡，2 到 5bb 只提供棄牌和全下。6bb 有最小加注的選項，卻沒有一手牌使用。前面沒人會加到 2bb，後面自然也不會出現先平跟再擠壓的情形。',
          '7bb 有 7% 的 J9s 會開到 2bb，加權後只有 0.28 組。8bb 換成 A3o 的 0.5%，約 0.06 組。9bb 則是 AA 的 2%，約 0.12 組。先把前面這些牌列出來，再看小盲的 JTs 從 8bb 每次平跟變成 9bb 每次棄牌，就知道兩桌面對的手牌完全不同。',
          '實戰更值得記的是，8bb 的 A3o 直接推賺 0.446bb，開到 2bb 賺 0.444bb。這麼小的差異可能來自收斂誤差。不能看到某個人剩 9bb 開到 2bb，就直接認定他只有 AA。'
        ],range:grid('CO 開到 2bb，BTN 棄牌，小盲拿 JTs','JTs',{'8bb':'d8-CO-SB-2','9bb':'d9-CO-SB-2'},1)},
      {title:'同樣是 JTs，大盲不推，小盲為什麼跟到底？',explains:['short-showdown-over','short-showdown-last'],
        paragraphs:[
          '回到 8bb。CO 開到 2bb，小盲平跟。大盲如果推，CO 的 A3o 會跟，原本平跟的小盲也沒有一手會棄。最後三人各放 8bb，加上前注，底池共 25bb。',
          '先坐大盲。你已經放了 1bb，還要投入 7bb，至少要分到 28% 的底池才打平。JTs 推比棄牌少賺 0.042bb，補 1bb 看翻牌卻多賺 0.54bb。',
          '再換到小盲，大盲推、CO 跟。你先前已跟到 2bb，只要再補 6bb，打平需要 24%。大盲這次會拿部分 K9s 推，卻不會拿 JTs 推。你要對付的是這段全下範圍和 CO 的 A3o。原解裡，小盲拿 JTs 跟注能多賺 1.075bb，QTs 多賺 1.707bb。',
          '同一組公開範圍各模擬 400 萬次，連另外五家的棄牌也算進去，JTs 跟注多賺約 3.428bb，QTs 約 3.235bb。兩種算法都支持跟注，卻連哪手比較賺都不一致。CO 只拿約 0.06 組開池，小盲的 QTs 也只有約 0.02 組會先平跟。這種少見的情況，記住兩個位置的跟注成本和對手範圍，比記 QTs 和 JTs 的先後順序實用。'
        ],range:grid('CO 開到 2bb，小盲平跟。換位置看 JTs。','JTs',{'大盲決定':'x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C','大盲推，CO 跟後的小盲':'tiny-flat-CO-C'},1),
        chart:figure('short-showdown-last',2,'模擬比較的是小盲最後再跟 6bb 的 EV，已扣除其他位置可能棄掉的牌。',3)},
      {title:'先練最可能遇到的決策',explains:['short-flat-aces'],
        paragraphs:[
          '回到 9bb，BTN 直接推、小盲棄牌，這才是常見的對抗。大盲拿 77 跟注比棄牌多賺 2.44bb，88 約多賺 2.94bb。兩手都能穩定跟注全下。',
          '短碼遇到少見的一開一跟，先找出誰有拿強牌慢打的習慣、誰願意用較多同花高牌跟進。若原本小盲只有不到一組，跟眼前對手可能出現的範圍差太遠，後面的特殊排序就不適合直接套用。',
          '還要排除根本發不出來的牌。9bb，UTG+1 只拿 AA 開到 2bb，HJ 只拿少量 A8s 平跟。三張 A 已經在前兩家手裡，BTN 不可能再拿 AA。這時看到 BTN 的 AA 全下 100%，實際組數仍然是零。'
        ],chart:figure('core-squeeze-traces',5,'同樣 9bb 的 77 和 88，回到 BTN 直接推、小盲棄牌的常見決定。',0,'BTN 推 9bb，小盲棄牌後大盲跟注的 EV')}
    ],
    rule:'分析短碼的罕見行動，先看前面每一步用了多少組牌。到達的組合越少，單一花色或一個混合頻率越容易影響後面的結果。先掌握常見全下的跟注，再看罕見擠壓。'
  },
  {
    id:'core-squeeze-sixes',sources:'squeeze-origin field-squeeze-eights squeeze-big-tens squeeze-big-small-sevens squeeze-thirty-five-treys',
    title:'12 到 40bb，大盲的中對為什麼先跟、再推、最後又跟？',
    intro:'CO 開池、BTN 平跟、小盲棄牌。大盲拿 66，12bb 跟、20bb 推、30bb 又跟。把三桌放在一起，先比較兩家原本會把哪些對子留在這條行動線，再看全下被跟注的代價。',
    sections:[
      {title:'一樣多一家平跟，短碼的範圍濃縮了哪些牌？',
        paragraphs:[
          '12bb 和 20bb，CO 都開到 2bb。12bb 的 CO、BTN 已經用很多牌直接推。當 CO 只開 2bb、BTN 也只跟時，兩段範圍都留下相當多較大的口袋對。',
          '扣掉大盲自己的 66，12bb 時 77 以上在 CO 的最小加注裡約占 30%，在 BTN 平跟裡約占 32%。到了 20bb，兩家都只占約 12%。',
          '這裡不能把兩個比例直接相加當作遇到大對子的機率。但你能看出，自己打算推進去的兩段範圍，在 12bb 都有更多已經領先 66 的牌。'
        ],chart:figure('core-squeeze-sixes',1,'固定 CO 開、BTN 跟，分別計算兩人各自的範圍中有多少對子大過 66。')},
      {title:'12bb 和 14bb，同樣只需要補 1bb',
        paragraphs:[
          '大盲跟完底池 7.5bb，12bb 這桌翻後只剩 10bb。這個價格讓 66 有機會先看翻牌，中暗三條容易打光，翻出很多高牌還能過牌後再決定。',
          '12bb 直接推比跟注少賺 0.821bb，14bb 仍少賺 0.541bb。到 20bb 方向才改變，推比跟注多賺 0.546bb。再加到 25bb，雖然開池改到 2.1bb，推還是多賺 0.421bb。',
          '固定 14bb，從 66 往上看一對。BTN 的 66 約有 62% 平跟 CO 的開池，自己拿 77 能領先這批 66，推比跟多賺 0.19bb。記住平跟方有哪些對子留下來，會比只記一個可以開始推的碼量有用。'
        ],range:grid('同樣一開一跟，大盲的口袋對如何分配？','66',{'12bb':'x-MTTMRonlyGeneral-12.0-F-F-F-F-R2-C-F','14bb':'x-MTTMRonlyGeneral-14.0-F-F-F-F-R2-C-F','20bb':'sq20-CO-BTN-BB','25bb':'x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-C-F','30bb':'sq30-CO-BTN-BB'})},
      {title:'30bb 反而不想推，先看兩家會用什麼跟',
        paragraphs:[
          '20bb 的 CO 願意用 ATo 跟大盲全下，30bb 時棄掉。再看 BTN。20bb 的 BTN 沒把 77 到 TT 留在平跟範圍。到 30bb，CO 棄牌後，BTN 卻有十多組這樣的對子會跟注全下。',
          '固定只遇到 CO 一家跟，大盲的 66 推 20bb 平均約輸 1.45bb，推 30bb 約輸 4.86bb。只有 BTN 跟，約從輸 1.07bb 增加到輸 3.14bb。全下被跟注的代價變高，最後 30bb 推比跟注少賺約 0.13bb。'
        ],chart:figure('core-squeeze-sixes',3,'這裡只比較被其中一家跟注的單挑，未計入兩家都棄牌或兩家都跟。'),
        range:grid('大盲全下，CO 先決定要不要跟。切到 BTN 時，CO 已棄牌。','ATo',{'CO 20bb':'sq20-CO-BTN-BB-jam','CO 30bb':'sq30-CO-BTN-BB-jam','BTN 20bb':'sq20-CO-BTN-BB-jam-F','BTN 30bb':'sq30-CO-BTN-BB-jam-F'},1)},
      {title:'換小盲平跟，大盲的 66 又值得全下了',
        paragraphs:[
          '固定 30bb，CO 開到 2.1bb。BTN 棄牌，改成小盲平跟。大盲的 66 推比跟注多賺約 1.5bb，比剛才多出超過 1.6bb。',
          '小盲原本放的 0.5bb 已經算在那筆 2.1bb 裡，底池反而少了 0.5bb。再看 77 到 TT，BTN 平跟時有 11.91 組，換成小盲平跟卻一組都沒有。小盲拿 77 到 99 都會自己推，TT 則會加到 7.5bb 或全下。',
          '大盲拿 66 還是可能遇到 CO 的大對子。但只要看到小盲平跟，就能先排除小盲拿這四對跟注全下的可能。實戰碰到常用中對平跟的小盲，就不能照這一桌把 66 推得這麼多。'
        ],range:grid('CO 開到 2.1bb，77 到 TT 會先平跟嗎？','99',{BTN:'d30-CO-BTN-2',SB:'d30-CO-SB-2'},1),
        chart:figure('core-squeeze-sixes',5,'每一列依序列出開池者和平跟者。最後兩列固定 CO，只換跟注方。')},
      {title:'小盲平跟，最小的口袋對也值得推嗎？',
        paragraphs:[
          '把開池方移到 UTG+1。30bb 小盲平跟，大盲的 77 推比平跟多賺約 0.11bb。到了 35bb，77 平跟和加到 8.9bb 都能賺 1.70bb 左右，推卻只賺 1.09bb。',
          '同樣 35bb，再讓 CO 和 BTN 分別開到 2.2bb。小盲平跟，大盲拿 33 面對 CO 時，直接推比平跟少賺 0.05bb。換成 BTN 開，推比平跟多賺約 0.24bb，跟加到 8.9bb 卻只差 0.004bb。',
          '這次值得記住的是 BTN 開池後可以多加注。連 33 都值得加注，和拿到 33 一定要打光，是兩件不同的事。'
        ],range:grid('小盲平跟之後，先用 77 比較前兩桌，再用 33 比較後兩桌。','77',{'30bb UTG+1 開':'sq30-UTG+1-SB-BB','35bb UTG+1 開':'br-d35-UTG+1-SB-2-C','35bb CO 開':'br-d35-CO-SB-2-C','35bb BTN 開':'br-d35-BTN-SB-2-C'},1)},
      {title:'到 40bb，除了推和平跟，還要算另一種加注',
        paragraphs:[
          'HJ 開到 2.3bb，CO、BTN、小盲之中只有一家平跟。先拿 88，比較平跟方留下幾組 99 以上的口袋對。CO 有 9.45 組，BTN 有 9.30 組，小盲一組也沒有。',
          '看起來 CO 跟 BTN 差不多，但扣掉大盲的兩張 8，CO 平跟範圍約 146 組，BTN 卻有 219 組。這些對子在 CO 的平跟裡占 6.5%，在 BTN 只有 4.2%。小盲已經把這些牌全拿去加注，大盲面對小盲平跟，88 每次都推。',
          '換成 BTN 平跟，88 只推約三分之一，另外三分之二加到 9.3bb。兩種加注都賺 3.017bb，平跟只賺 2.332bb。實戰先記這裡要加注。少推了三分之二，完全沒有多出平跟。'
        ],range:grid('40bb，HJ 開池後只有一家平跟，大盲拿 88','88',{'CO 跟':'br-d40-HJ-CO-2-C-F-F','BTN 跟':'br-d40-HJ-BTN-2-C-F','小盲跟':'br-d40-HJ-SB-2-C'},1)},
      {title:'大盲的 88 推 40bb，誰會拿 77 跟注？',explains:['field-squeeze-eights'],
        paragraphs:[
          '先看 HJ 棄牌後的回應。CO 一開始平跟的 4.2 組 77 現在全棄，BTN 平跟的 5.44 組 77 卻有約 81% 願意跟，約 4.43 組。換成 BTN 平跟，88 多了一批能拿價值的對象，對上這家跟注範圍的單挑勝率從約 44% 升到 49%。不過 BTN 的 77 跟注只比棄牌多賺 0.005bb，對手不一定會跟得這麼多。',
          '再把平跟的人換成小盲。這次連開池的 HJ 也拿 77 跟，跟注比棄牌多賺約 0.63bb。若 HJ 棄牌，小盲原來跟進來的 4.14 組 77 也都跟，而且他的範圍裡已經沒有比 88 大的對子。',
          'BTN 跟和小盲跟的兩桌，估計大盲拿 88 推，兩家都棄牌的機會都是約 64%。差別在被跟注以後。只看原先平跟那一家，88 對 BTN 約有 49% 勝率，對小盲卻有 61%。小盲平跟時，大盲更願意推，原因之一就是能向較弱的牌拿價值。'
        ],range:grid('40bb 大盲推，先看 HJ，再看 HJ 棄牌後的平跟者。比較 77、88 和 99。','77',{
          'CO 跟，輪 HJ':'course-sq40-CO-open','BTN 跟，輪 HJ':'course-sq40-BTN-open','HJ 對小盲跟':'course-sq40-SB-open',
          '輪 CO':'course-sq40-CO-flat','輪 BTN':'course-sq40-BTN-flat','輪小盲':'course-sq40-SB-flat'
        }),comparison:comparison('大盲拿 88，換一家平跟，推 40bb 後，棄牌率和勝率怎麼變？',['平跟者','兩家都棄','對平跟者勝率'],
          ()=>['CO','BTN','SB'].map(seat=>{
            const branch='course-sq40-'+seat;
            return [seat,[jointFolds(branch+'-open',branch+'-flat','8s8d'),versus(branch+'-flat','88','C').eq]];
          }),'左欄按兩家行動加權，扣除共用的底牌。右欄假設 HJ 已棄牌，只算 88 對平跟者跟注全下範圍的單挑勝率。兩欄都沒推算其他人棄掉哪些牌。',{after:1,columnColors:['fold','call']})},
      {title:'都能加到 10.9bb，TT 要跟哪些人看翻牌？',
        paragraphs:[
          '還是 40bb，UTG 開到 2.3bb，UTG+1 平跟，大盲拿 TT 只跟約賺 2.32bb，加到 10.9bb 幾乎一樣。兩家都往後移一個位置，UTG+1 開、LJ 跟，加到 10.9bb 就比跟多賺 0.63bb。',
          '後一桌直接推也只比加到 10.9bb 多賺 0.003bb。遇到兩種加注打平，實戰可以簡化尺寸。但如果沿用第一桌的平跟，少賺的就遠超過選錯加注尺寸的差距。'
        ],range:grid('40bb，大盲拿 TT，前兩家一起往後移一個位置。','TT',{'UTG 開，UTG+1 跟':'br-d40-UTG-UTG+1-2-C-F-F-F-F-F','UTG+1 開，LJ 跟':'br-d40-UTG+1-LJ-2-C-F-F-F-F'})}
    ],
    rule:'大盲拿中對，先看平跟方留下多少更大的對子，再看小一級的對子有沒有機會跟你打光。就算兩桌直接拿走底池的機會差不多，對手願意拿 77 跟，88 全下的價值也會提高。'
  },
  {
    id:'squeeze-seventeen-king-queen',sources:'@squeeze-seventeen-king-queen',
    title:'17bb 小盲擠壓，AJo 和 KQs 誰更想讓三家棄牌？',
    intro:'HJ 開到 2bb，CO 棄牌，BTN 平跟，輪到小盲。KQs 和 AJo 都適合對付後位較寬的範圍，這次 KQs 卻大多平跟，AJo 每次直接推 17bb。先看 BTN 的平跟留下多少 AA，再看三個對手各自拿什麼跟注全下。',
    sections:[
      {title:'多了 BTN 平跟，這兩手都更想推嗎？',
        paragraphs:[
          'BTN 棄牌，KQs 推比平跟多賺 0.075bb。BTN 平跟，KQs 推反而少賺 0.002bb。兩者接近打平，並沒有因為底池多了 2bb，就出現更明顯的全下優勢。',
          'AJo 原本推就比平跟多賺約 0.63bb。多了 BTN，差距反而擴大到約 0.93bb。小盲要先行動，拿不同花 AJ 打多人池，只有 A 高時不容易贏，中 A 遇到更好踢腳也很難處理。',
          'KQs 跟進去有更多翻牌能靠順子或同花聽牌繼續。這裡先不要記 KQs 推到幾成，能正確判斷哪一手不想只平跟更重要。'
        ],range:grid('小盲面對 HJ 開池，BTN 多跟一次改變了什麼？','KQs',{'BTN 棄牌':'d17-HJ-SB-2','BTN 平跟':versusButton})},
      {title:'AJo 擋掉 AA，也擋掉自己想遇到的弱 Ax',
        paragraphs:[
          'BTN 的 AA 在這裡全部平跟。小盲拿 KQs，對手還有六組 AA，拿 AJo 就剩三組。反過來看 KK，KQs 讓 BTN 平跟的 KK 剩約 0.9 組，AJo 則留下約 1.8 組。',
          '再往下看。小盲推，大盲和 HJ 都棄牌，BTN 拿 ATo、A9s 還會跟。AJo 手牌裡的 A 會把這兩群可能被自己壓制的牌各減掉四分之一。阻擋牌同時有利有弊，需要放在整段對手範圍裡比較。',
          '以 BTN 的 ATo 為例。第一次面對 HJ 開池，約 44.5% 平跟、55.5% 推，兩者都賺 0.494bb。走到小盲推、大盲和 HJ 都棄牌，BTN 再跟能多賺 0.762bb。這筆收益已經算在最初平跟的 EV 裡，不能再加一次。'
        ],range:grid('BTN 先平跟 HJ，最後有機會跟小盲的全下','AA',{'面對開池':'d17-HJ-BTN-2','面對全下':'sq17-HJ-BTN-SB-jam-BTN'})},
      {title:'到底有多常三家都棄牌？',
        paragraphs:[
          '固定小盲拿 A♠️J🔷，把對手拿各手牌走到這裡的頻率加權，排除兩家用到同一張牌的情形。估計大盲第一個跟約 5%，大盲棄牌、HJ 先跟約 34%，兩家都棄牌、BTN 才跟約 22%，三家都棄牌約 39%。',
          '最後那個 22% 是從小盲推的全部情況算。若已經知道大盲和 HJ 都棄牌，只看剩下約 61% 的牌，BTN 會有約 36% 跟。把這兩個比例混用，會低估最後一家的抵抗。',
          '換 KQs，三家都棄牌約 36%。光看這個結果，AJo 每次推平均多賺約 0.22bb 的直接收益。它還有機會被 ATo 這樣的牌跟，平跟又比較吃虧，三個理由同時支持全下。'
        ],chart:figure('squeeze-seventeen-first-call',3,'每次只記錄第一個跟注的人。大盲先跟也可能還有其他人跟，不代表只剩兩人。')},
      {title:'拿口袋對，再多問一次被誰跟',explains:['squeeze-seventeen-fours'],
        paragraphs:[
          '同一桌的小盲，44 推比跟少賺 0.32bb，55 多賺 0.05bb，66 多賺 0.47bb。三手讓所有人棄牌的機會都在 37% 到 39% 左右。',
          '關鍵之一在 BTN 的 55。BTN 大約一半會先平跟，只剩他面對小盲全下時，每次都跟。小盲拿 44，會被這 3.16 組 55 壓制。自己拿 55，對手最多剩一組，算入先平跟的頻率只剩約 0.53 組。拿 66 則能向這 3.16 組 55 拿價值，單挑約有 81% 的勝率。',
          '同樣 HJ 開池、BTN 平跟，到了 20bb，小盲拿 AJo 約 91% 推，另外約 9% 加到 6bb。兩種加注都賺 2.187bb，平跟只有 1.143bb。換成 KQo，推比棄牌少賺 0.027bb，平跟卻多賺 0.248bb。',
          '先從兩手牌在翻牌中頂對時會遇到的踢腳比較。拿 AJo，BTN 平跟的範圍還有約 7.61 組 ATo。拿 KQo，BTN 平跟的 KJs 和 KTs 加起來卻只剩約一組。這能幫你評估平跟後的牌力，不能直接當成對方願意跟 20bb 的組數。'
        ],chart:figure('squeeze-seventeen-fours',1,'固定 HJ 開、BTN 跟，用小盲平跟作為基準比較 22 到 66。')}
    ],
    rule:'拿 A 擋住對手的大牌之後，也要數還剩多少較弱的 Ax 會跟。小對子則去找跟注方最小的那幾對，先分出哪些能壓制它、哪些會被它壓制。'
  },
  {
    id:'core-squeeze-five',sources:'squeeze-depth',
    title:'20bb 只擠到 5bb，哪些牌希望對手跟進來？',
    intro:'LJ 開到 2bb，HJ 平跟，CO 棄牌。BTN 拿 AA，只擠到 5bb，前兩家都只要多跟 3bb。看起來讓對手便宜看牌，卻比推 20bb 多賺約 0.56bb。先把這群願意補 3bb 的牌找出來，再看 30、50bb 是否還值得這樣做。',
    sections:[
      {title:'先看 BTN 怎麼分配強牌',
        paragraphs:[
          '20bb，BTN 約 7% 直接推，只有約 1.5% 加到 5bb。這個較少使用的尺寸保留了所有六組 AA，另外還有約 2.64 組 KK、1.98 組 ATo、1.38 組 QJs。',
          '加到 5bb，AA 比直接推多賺約 0.56bb，KK 的兩個選項打平，QQ 也只差約 0.002bb。大對子越往下，讓兩個人一起看到高牌翻牌的代價就越需要考慮。',
          '換成 ATo，可以打掉 LJ 剩下的九組 AJo。QJs 可以打掉 LJ 的九組 KQo，還會擋掉一半原本會推回來的 QQ 和 JJ。不過打掉 LJ 的牌，後面還有 HJ。ATo 擠到 5bb 相對棄牌是 −0.003bb，QJs 是 +0.002bb，兩手都接近打平。'
        ],range:grid('LJ 開池、HJ 平跟，BTN 的擠壓範圍','AA',{'20bb':'sq20-LJ-HJ-BTN','30bb':'sq30-LJ-HJ-BTN','50bb':'sq50-LJ-HJ-BTN'})},
      {title:'都是補 3bb，為什麼 HJ 比 LJ 更常跟？',
        paragraphs:[
          '兩盲都棄牌。LJ 面對 5bb，大約三分之二棄牌，只有約 16% 跟注，另外約 18% 直接推。LJ 棄牌之後，HJ 卻有約 71% 跟注，另外約 11% 反推。',
          'HJ 原先平跟，手牌已經篩選過一次。LJ 棄牌留下 2bb，HJ 補 3bb 就能確定單挑看翻牌。LJ 補 3bb 的時候，還得考慮 HJ 會不會再推。',
          '拿 AJo，LJ 跟比棄少賺 0.123bb，HJ 跟卻多賺 0.014bb。扣掉 BTN 手上的兩張 A，再算進 HJ 先平跟的頻率，LJ 棄牌後，HJ 還有約 2.81 組 AJo 願意再跟 3bb。BTN 若直接推，LJ 和 HJ 都不會拿 AJo 跟注全下。這就是 BTN 拿 AA 希望對手留下的牌。',
          '也可以反過來看 BTN 直接推的價格。兩盲棄牌，只有 LJ 跟，BTN 得用 20bb 爭 44.5bb，要有 44.9% equity。若 HJ 也跟，最後是 62.5bb，門檻降到 32%，但得重算面對兩家跟注的 equity。'
        ],range:grid('BTN 擠到 5bb，先看 LJ，再看 LJ 已棄牌的 HJ','AJo',{LJ:'sq20-LJ-HJ-BTN-raise',HJ:'sq20-LJ-HJ-BTN-raise-F'})},
      {title:'看到小尺寸，對手的 KK 應該比較放心嗎？',
        paragraphs:[
          '把自己換成 LJ 拿 KK。單獨對 BTN 加到 5bb 的範圍，KK 估計只有約 55% equity。改成對 BTN 直接推的範圍，反而有約 75%。原因是六組 AA 全部留在 5bb，已經占了這個尺寸非常大的比例。',
          '30bb 的同一組位置，KK 對較小的擠壓約有 68% equity，對全下約有 77%。同樣是非全下尺寸，強牌占這個加注範圍的比例也會隨碼量改變。'
        ],chart:figure('core-squeeze-five',2,'固定 LJ 拿 KK，單獨和 BTN 比攤牌。HJ 還沒做決定，這些數字不能直接當作最後跟注的 EV。',0,'LJ 的 KK 對 BTN 兩種擠壓尺寸的 equity')},
      {title:'到 50bb，KK 和 AQo 為什麼都放棄直接推？',explains:['squeeze-depth'],
        paragraphs:[
          'BTN 拿 KK，加注後留下籌碼和直接推相比，20bb 打平、30bb 多賺約 0.25bb，50bb 多賺約 1.70bb。LJ 在 20bb 還願意用 88、99 跟注全下，50bb 已經都棄牌。但面對 8.1bb，仍有 5.74 組 88 和六組 99 會跟注。拿 KK 想向這些牌拿價值，得留一個對手願意跟的尺寸。',
          '50bb 的 AQo 平跟和加到 8.1bb 都賺約 0.69bb，推卻只賺約 0.56bb。換成 AKo，還有約 84% 推 50bb。兩手都擋到 A，被跟注時的差別在哪裡？',
          '只看 LJ 的 AQ。面對 50bb 全下，LJ 會棄 AQo、跟 AQs。自己拿 AQo，對方還有兩組 AQs，多半平分底池。換成 AKo，對手有三組 AQs 能跟，自己約有七成勝率。不過 AKo 加到 8.1bb 和直接推只差 0.001bb，實戰先掌握這手牌值得加注。'
        ],range:grid('50bb，LJ 會用哪些牌回應 BTN 的擠壓？','99',{'加到 8.1bb':'sq50-LJ-HJ-BTN-raise','直接全下':'sq50-LJ-HJ-BTN-jam'},1),
        chart:figure('core-squeeze-five',5,'同一組位置，加深後輪到 BTN 拿 KK，讓對手有跟注空間的收益逐步增加。')}
    ],
    rule:'遇到很少使用的擠壓尺寸，先把有多少 AA、KK 留在裡面算出來。自己拿強牌想選尺寸時，則去找對手有哪些中對和大牌會補一點，卻不願意直接跟到全下。'
  }
]);
