import {unit,grid,figure,distribution,gains} from './evidence.js';

const against={CO:'d30-CO-SB-2',UTG:'d30-UTG-SB-2'};
const calls={CO:'d30-CO-SB-3jam',UTG:'d30-UTG-SB-3jam'};
const reraised={CO:'d30-CO-SB-3',UTG:'d30-UTG-SB-3'};
const defended={平跟:'call','3bet':'raise',全下:'jam'};

export const smallDefence=unit('core-open',[
  {
    id:'core-open',sources:'sb-six sb-queen core-defence-sb-jacks small-blind-reraise sb-ten',
    title:'30bb 小盲面對開池，哪些牌平跟、加到 7.5bb 或直接推？',
    intro:'CO 開到 2.1bb，BTN 棄牌。小盲拿 66 每次推 30bb，拿 AJs 每次加到 7.5bb，KJs 卻每次平跟。只把開池方換成 UTG，這三手變成 66 平跟、AJs 平跟、KJs 直接推。先把小盲的整段範圍拆開，再回來看哪些差異真的值得記。',
    nodeIds:['d30-CO-SB-2','d30-UTG-SB-2','d30-CO-SB-3','d30-CO-SB-4jam','d20-CO-SB-2','d50-CO-SB-2'],
    focus:'66',holding:'6s6d',
    sections:[
      {title:'對手從 UTG 換成 CO，多出來的防守用在哪裡？',explains:['small-blind-reraise'],
        paragraphs:[
          '對 UTG，小盲約 22% 入池，其中 14% 平跟、6% 加到 7.5bb、2% 直接推。三個數字的分母都是輪到小盲時的所有手牌。換成 CO，入池增加到 27%，平跟卻降到約 13%，兩種再加注一起增加。',
          '看 CO 那一張的對角線。JJ 以上全加到 7.5bb，66 到 99 全部直接推。再看左下半的不同花牌，AQo、AJo 也是直接推。右上半有些 suited broadway 會推，87s 等較小的連張仍然平跟。',
          '小盲加到 7.5bb 的範圍裡有 AA、KK，卻沒有 99，往下又找得到 A8o。相比之下，全下集中在中對子和兩張大牌，範圍比較去極化。這些牌被跟注時未必落後，直接打掉對手的兩張高牌或更好的 A 高也很有價值。',
          '比較位置時，可以先固定 LJ 開到 2.1bb。BTN 拿 AQo 平跟、3bet 到 6.3bb 或全下，三個選擇只差約 0.001bb。換到 SB，平跟雖然少補半個大盲，翻後卻沒位置，平跟的 EV 比加到 7.5bb 或全下低了 0.462bb。'
        ],range:grid('30bb，小盲面對 2.1bb 開池，對照兩種 3bet','66',against)},
      {title:'面對全下，兩個開池位置都棄了七成',
        paragraphs:[
          '先固定小盲推、大盲棄牌。UTG 只跟原來開池範圍的約 29%，CO 約 30%。看起來差不多，但一個原本開 19%，另一個開 37%。把兩個人的跟注範圍打開，才看得出小盲在攻擊誰。',
          'UTG 拿 AJo、ATo、KQo 和 77 都棄牌。CO 這四手都跟，連 55 也會跟。小盲現在用 AQo 推，有機會被 AJo、ATo、KQo 跟注。被 CO 跟注時，AQo 還有約 50% equity，對 UTG 只剩 37%。',
          '這兩個跟注範圍各自面對不同的小盲全下範圍。像 AJo 在 CO 會跟，除了開池位置不同，也和小盲有更多 KTs、QTs、JTs 直接推有關。'
        ],range:grid('小盲推 30bb，大盲棄牌，開池方會拿什麼跟？','AJo',calls)},
      {title:'66 打掉兩張高牌，還希望誰跟？',explains:['sb-six'],
        paragraphs:[
          '拿 66 推，能打掉 QJo、JTo 這種還有兩張高牌的手牌。遇到 CO 用 KQo 跟，66 也還有約 54% equity。碰上 55 更有約 81%。對 UTG，容易遇到的卻是像 88 這種只剩約兩成 equity 的對局。',
          '結果 66 對 CO 的跟注全下範圍還有約 43% equity，對 UTG 約 34%。這只算大盲已棄牌的單挑。小盲自己做決定時，大盲也可能拿強牌跟注全下，下面用原解的 EV 比較完整結果。',
          '面對 UTG，把 66 從平跟改成全下，一次少賺 0.383bb。面對 CO，平跟、加到 7.5bb、直接推三者卻只差 0.002bb，小到可能只是收斂誤差。值得記的是不要把對 CO 的全下範圍原封不動拿去對 UTG。'
        ],chart:figure('sb-six',2,'對 CO 三種打法都能賺約 1bb。對 UTG 還是能獲利全下，但平跟賺得更多。',1)},
      {title:'能跟注反推的 AJs，為什麼不自己推？',
        paragraphs:[
          '小盲加到 7.5bb，大盲棄牌。CO 拿 KJs、JTs、ATs 每次都跟，ATo 約三分之二跟。AJs 既能壓制這些牌，也能在 CO 推回 30bb 時跟注。CO 有機會拿更弱的牌繼續，留後手就有價值。',
          '改成 AJo，沒有同花聽牌的優勢，翻後又得先行動。對 CO 直接推與加到 7.5bb 的 EV 只差 0.002bb，AJs 留後手卻能多賺 0.085bb。面對 UTG，連 AJs 都選擇平跟，保留他的弱 Ax。'
        ],range:grid('從小盲的 AJs 看 3bet、CO 回應和小盲跟注。','AJs',{'小盲面對開池':'d30-CO-SB-2','CO 面對 7.5bb':'d30-CO-SB-3','小盲面對全下':'d30-CO-SB-4jam'},1),
        chart:figure('core-defence-sb-jacks',2,'大盲已棄牌。這是 CO 面對 7.5bb 時的平跟頻率，剩下的牌也可能再加注。')},
      {title:'小盲的 ATo 很常加到 7.5bb，遇到全下呢？',
        paragraphs:[
          '面對 UTG 開池，小盲拿 ATo 約 64% 加到 7.5bb。換成 CO 開池反而只有 53%。但接下來大盲棄牌，開池者推回 30bb，小盲只跟 CO。',
          '兩次都是補 22.5bb 爭 62bb，打平需要 36.3% equity。對 UTG，跟注比棄牌少賺 2.69bb。也就是說，補了 22.5bb，平均只拿回 19.81bb，占底池約 31.9%。換成 CO，跟注比棄牌多賺 1.66bb，平均拿回 24.16bb，占底池約 39.0%。兩次剛好落在門檻兩側。'
        ],range:grid('先看小盲怎麼打 ATo，再比較加到 7.5bb 被推後怎麼回應','ATo',{'UTG 開池':'d30-UTG-SB-2','CO 開池':'d30-CO-SB-2','UTG 反推':'d30-UTG-SB-4jam','CO 反推':'d30-CO-SB-4jam'}),
        chart:gains('小盲拿 ATo，跟注 4bet 全下比棄牌多賺多少？',{
          '對 UTG':['d30-UTG-SB-4jam','ATo','C'],'對 CO':['d30-CO-SB-4jam','ATo','C'],
        },'兩次都已投入 7.5bb，只算再補 22.5bb 的價值。',1)},
      {title:'讓 ATo 從棄牌變成跟注的，還有哪些牌？',
        paragraphs:[
          '換到開池方，找出面對小盲 7.5bb 時會直接推 30bb 的牌。CO 拿 KQs 每次推，KQo 約六成推，加起來是 4＋12 × 61%，約 11.32 組。再加上 55、66、77，另外還有約 15.33 組。換成 UTG，這兩群牌一組都沒推。',
          '小盲拿 ATo，對 KQ 已經領先，對 55 到 77 還有兩張高牌。CO 的全下範圍多了這些對手，ATo 被推後才有足夠的勝率跟注。',
          '那為什麼對 UTG 還常拿 ATo 加到 7.5bb？UTG 面對這個尺寸約 44% 棄牌。就算遇到全下得放棄，這次 3bet 和一開始平跟都能賺約 0.21bb。決定要不要加注，還要算進對手棄牌或跟注的結果。'
        ],range:grid('小盲加到 7.5bb，大盲棄牌。先比較開池方的 KQo，再看 55 到 77','KQo',{'UTG 回應':'d30-UTG-SB-3','CO 回應':'d30-CO-SB-3'})},
      {title:'再看一次例外的 KJs',
        paragraphs:[
          '小盲對 UTG 推，能打掉 AJo、KQo 這些壓制 KJs 的牌。換成 CO，這兩手都會跟注全下。CO 原先還會開不少較弱的 Kx 和 Jx，KJs 平跟有機會在兩家都中對時拿價值。像 CO 的 K9o、JTo，遇到全下都會棄牌。',
          '面對 UTG 開池，小盲拿 KJs 直接推比平跟多賺 0.039bb。換成 CO 開池，兩者只差 0.002bb。往下換 KTs，對 CO 推比平跟多賺 0.046bb。全下的整體比例增加，並不保證每一種 suited broadway 都跟著增加。'
        ],chart:figure('core-defence-sb-kings',4,'用平跟作為比較基準，才能看出哪一手更想放棄翻後的機會。')},
      {title:'碼量再換一次，先調整哪一段？',
        paragraphs:[
          '同樣是 CO 開池，小盲直接推的比例在 20bb 約 17%，30bb 剩 6.7%，50bb 幾乎沒有。三桌開池尺寸也分別是 2bb、2.1bb 和 2.3bb。',
          '不要把 30bb 的 66 到 99 全部推到 50bb。先把能讓較弱牌繼續的強牌留給非全下 3bet，再看小對子能不能用平跟實現 equity。後面的課會把這兩群分開檢查。'
        ],comparison:distribution('面對 CO 開池，小盲的防守分配',{'20bb':'d20-CO-SB-2','30bb':'d30-CO-SB-2','50bb':'d50-CO-SB-2'},defended,'每列加總是小盲的入池率。50bb 少了全下，平跟與非全下 3bet 都比 30bb 多。')}
    ],
    rule:'先比較對手會拿什麼跟注全下，再找出值得留在平跟與非全下 3bet 的牌。能打掉壓制自己的牌、被跟注仍有足夠 equity，而且平跟的收益不高，才是值得優先考慮的 3bet jam。'
  },
  {
    id:'core-defence-sb-kings',sources:'sb-ace-five sb-jack core-defence-sb-connectors core-defence-sb-jt',
    title:'小盲選 3bet jam，擋掉跟注和打掉有 equity 的牌要怎麼比？',
    intro:'30bb，CO 開到 2.1bb，BTN 棄牌。小盲拿 A5s 和 ATo，各自都有一張 A 能擋掉 AA、AK。多一張 T 還能擋 TT，照理說 ATo 應該更容易讓對手棄牌。但扣掉你的手牌，大盲棄牌之後，CO 反而略微更常跟注 ATo 的全下。',
    focus:'A5s',holding:'As5s',nodeIds:['d30-CO-SB-2','d30-CO-SB-3jam','br-d30-CO-SB-2-RAI','d25-CO-SB-2','d40-CO-SB-2'],
    sections:[
      {title:'ATo 同時擋掉跟注和棄牌',explains:['sb-ace-five'],
        paragraphs:[
          '小盲拿 ATo，CO 跟注全下的牌少約 26 組。換成 A5s，少約 23 組。單看這一步，ATo 的確擋得更多。可是 CO 開池後會棄給全下的牌裡，也有 T9s、JTo、QTo 等等。',
          '算進去以後，ATo 同時擋掉約 40 組棄牌，A5s 約 30 組。能跟注的牌要除以所有還可能開池的牌，結果大盲棄牌後，CO 對 ATo 約 28.4% 跟注，對 A5s 約 28.2%。不能只看分子。'
        ],range:grid('CO 開池以及面對小盲全下，檢查帶 T 的牌去了哪裡','JTo',{'CO 開池':'c30-CO','CO 面對全下':'d30-CO-SB-3jam'}),
          chart:figure('sb-ace-five',0,'擋掉跟注有利於直接收池。擋掉棄牌會讓這個好處變小。',1,'小盲手上的 A5s、ATo 各擋掉 CO 多少組跟注與棄牌？')},
      {title:'能讓對手棄牌，還要看打掉哪些牌',
        paragraphs:[
          '回到 KJs。大盲棄牌後，UTG 會放棄 AJo、KQo 這些領先你的牌。把 UTG 棄牌的範圍整段算進來，它們對 KJs 仍有約 49% 攤牌權益。換成 CO 的棄牌，只剩 40% 左右。',
          '同樣贏走這個底池，打掉的牌原先越有機會贏，拒絕權益的價值就越值得考慮。不過這是拿棄牌的範圍直接算攤牌權益，不能把它當成平跟之後對手一定能實現的 EV。'
        ],chart:figure('core-defence-sb-kings',2,'只比較各家會棄給 30bb 全下的那一段牌。')},
      {title:'沒有 A 的同花連張，為什麼也能推？',
        paragraphs:[
          '25bb，CO 開到 2.1bb，小盲 T9s 幾乎都推，98s 卻大多平跟。估計兩家都棄牌的機會，兩手都接近 59%。再看兩手牌被誰跟注。',
          '碰上 99，T9s 中一張 T 就可能超前，98s 中一張 8 卻還是落後。T9s 又擋掉三組 TT，留下六組 88。換成 98s，剛好相反。放回 CO 的整段跟注範圍，T9s 有約 37.2% equity，98s 約 36.4%。對小盲來說，T9s 推比平跟多賺 0.011bb，98s 推卻少賺 0.056bb。',
          '30bb 換成 JTs 和 87s 也有類似現象。CO 拿 99 跟注時，前者有約 49% equity，後者約 18%。這不代表越大的連張一定越好。對 AJo，JTs 反而因為 J 被壓制，只剩約 33%，低於 87s 的 41%。'
        ],range:grid('小盲面對 CO，沿著同花連張看全下的下界','T9s',{'25bb':'d25-CO-SB-2','30bb':'d30-CO-SB-2','40bb':'d40-CO-SB-2'}),
          chart:figure('core-defence-sb-connectors',2,'固定一手對子的結果是理解差異的起點。判斷是否全下仍要看整段範圍。',1)},
      {title:'小盲推完，還有一個人沒決定',explains:['core-defence-sb-jt'],
        paragraphs:[
          '40bb，CO 開到 2.3bb。小盲拿 JTs 跟 JTo，估計兩家一起棄牌的機率同樣約 73%。只看大盲已經棄牌的分支，CO 對兩手牌也都約 78% 棄牌。',
          '輪到小盲時，不能先當作大盲已經棄牌。碰上 CO 跟注，JTs 有約 36% equity，JTo 只有約 33%。大盲拿到強牌也能跟，兩手在原解裡全下相對棄牌的收益，最後分別是 +0.524bb 跟 −0.29bb。'
        ],chart:figure('core-defence-sb-jt',7,'遇到 HJ 開池也是同樣方向。換成不同花，全下由正 EV 變成負 EV。')},
      {title:'有正 EV，還是得和平跟比較',
        paragraphs:[
          '30bb 的小盲面對 CO，A5s 跟注和全下比棄牌都多賺約 0.475bb。ATo 的兩個選項也都在 0.93bb 附近。換成 87s，平跟比棄牌多賺 0.049bb，全下卻比棄牌少賺 0.387bb。',
          '這三手都可能靠翻後拿價值，但遇到全下被跟注，各自能贏的方式和打掉的牌都不同。先排除明顯有損失的選擇，再處理混合頻率，會比逐格背哪手全下幾成有效。'
        ],chart:figure('sb-ace-five',2,'A5s 對 CO 可以跟或推。對 UTG 仍然偏好平跟。')}
    ],
    rule:'阻擋效應要同時扣掉會跟與會棄的組合。再看打掉了哪些仍有 equity 的牌、被跟時靠什麼贏。最後算進身後玩家跟注的風險，再比較全下、平跟和非全下 3bet 的 EV。'
  },

  {
    id:'core-defence-sb-depth',sources:'core-defence-sb-pairs core-structure-small-pairs sb-aces sb-trap',
    title:'14bb 到 50bb，小盲的哪一段口袋對最先停止全下？',
    intro:'CO 開池，小盲的 3bet jam 從 14bb 時的約 22%，一路降到 50bb 幾乎沒有。這群手牌會先從哪裡減少？把對角線分成 JJ 以上、TT 到 77、66 以下三段。會發現大對子和小對子離開全下範圍以後，去的地方很不一樣。',
    focus:'88',holding:'8s8d',nodeIds:['d14-CO-SB-2','d25-CO-SB-2','d30-CO-SB-2','d35-CO-SB-2','d40-CO-SB-2','d50-CO-SB-2'],
    sections:[
      {title:'先分清楚各深度有哪些選擇',explains:['sb-trap'],
        paragraphs:[
          '14bb，CO 開到 2bb。這組解裡小盲只能棄牌、平跟或全下，沒有非全下 3bet。到了 25bb，CO 開到 2.1bb，小盲可以加到 6.6bb。30bb 開池尺寸一樣，小盲則能加到 7.5bb。',
          '在 25bb 和 30bb 這兩張圖上，先比較 JJ 以上。25bb 約十一組選擇非全下 3bet，30bb 二十四組都改成非全下 3bet。相反地，TT 到 77 在 25bb 有二十三組直接推，30bb 還有二十一組左右。',
          '開池方換成 BTN，SB 拿 AA 還有一個例外。12bb 和 17bb 都平跟，14bb 卻有約 95% 直接推。這一桌跟和推只差 0.001bb，光看頻率容易把兩種打法的差距想得太大。'
        ],range:grid('小盲面對 CO 開池，沿著口袋對看全下的範圍','88',{'14bb':'d14-CO-SB-2','25bb':'d25-CO-SB-2','30bb':'d30-CO-SB-2','40bb':'d40-CO-SB-2','50bb':'d50-CO-SB-2'})},
      {title:'QQ 希望 QJs 別太早棄牌',
        paragraphs:[
          '固定 30bb，大盲棄牌。小盲加到 7.5bb，CO 拿 QJs、QTs 都能獲利跟注。小盲直接推，這兩手跟注反而都比棄牌少賺超過 1bb。拿 QQ 的時候，當然希望它們能用較小的代價進到翻牌。',
          '換成 99，QJs 和 QTs 都有兩張高牌。直接讓它們棄牌就有更多保護牌力的價值。對上 CO 願意跟 7.5bb 的整段範圍，QQ 約有 68% equity，99 只有約 55%。同一桌，願意留給對手看翻牌的機會也不同。'
        ],range:grid('CO 面對小盲兩種 3bet，跟注範圍差在哪裡？','QJs',{'加到 7.5bb':'d30-CO-SB-3','全下 30bb':'d30-CO-SB-3jam'}),
          chart:figure('core-structure-small-pairs',3,'QQ 留後手比全下多賺約 0.3bb。走到 TT、99，兩種加注已經接近打平。',1)},
      {title:'小對子留下來，還得面對大盲',
        paragraphs:[
          '25bb 時，55 每次全下，AA 卻有約 38% 平跟。如果小盲跟，大盲只要補 1.1bb，跟進來底池就有 7.3bb。大盲約 60% 跟注、18% 直接推，剩下約 21% 棄牌。小盲選擇平跟後，只有約五分之一的機會能單挑 CO 看翻牌。',
          '看大盲的 T9s。小盲跟注，他每次都推。小盲先推，他就每次都棄牌。拿 AA，當然希望誘使大盲用 T9s 全下。換成 55，即使 CO 棄牌，單挑 T9s 也只有約 48% equity。自己先推，還有接近六成的機會讓兩家都棄牌。',
          '30bb，55 平跟已經追上全下的收益。到了 50bb，平跟比推多賺約 0.32bb。現在可以花比較小的成本進去看翻牌，也有足夠後手在中暗三條時拿價值。'
        ],range:grid('25bb，CO 開到 2.1bb，小盲的選擇如何改變大盲的 T9s？','T9s',{'小盲平跟':'x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-F-C','小盲全下':'x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-F-RAI'}),
          chart:figure('core-defence-sb-pairs',6,'55 從全下逐漸變成平跟。這幾桌的開池與 3bet 尺寸也會跟著深度改變。',1)},
      {title:'88 推到 40bb，77 和 99 卻不推',
        paragraphs:[
          '40bb 小盲遇到 CO 開到 2.3bb。77 多數平跟，99 每次加到 8.6bb，中間的 88 卻有約 56% 直接全下。單看頻率，像是一定要為 88 記一個例外。',
          '把 88 推和平跟的 EV 相減，差距只有 0.003bb。相反地，在 25bb，拿同一手平跟比推少賺約 0.65bb。練習時優先修正 25bb 的 88 過度平跟，遠比把 40bb 的全下頻率背準重要。'
        ],chart:figure('core-defence-sb-depth',1,'正數越大，全下相對平跟的好處越明顯。40bb 接近零。')},
      {title:'不再全下之後還要往哪裡走？',
        paragraphs:[
          '到了 50bb，面對相同的 2.3bb 開池，55 每次平跟，99 每次 3bet 到 9.2bb。99 用較小的尺寸再加注，既能向弱牌拿價值，又有機會打掉兩張高牌，不必為此推到 50bb。',
          '實戰由短往深調整時，可以試著照順序找兩條界線。一條是強到希望留下對手平跟的對子，一條是太難被弱牌跟注全下、寧可自己先平跟的對子。全下會比較集中在中間，兩端都會慢慢改變打法。'
        ],chart:figure('core-defence-sb-depth',6,'50bb 之後，88 用非全下 3bet 的 EV 已明顯高過全下。這張圖還沒比較平跟。')}
    ],
    rule:'碼量加深，先讓大對子用非全下 3bet 保留較弱的對手，再把小對子拿回平跟。中對子何時也該停止全下，要比較各家願意跟注的牌以及改用非全下 3bet 的 EV。'
  },
  {
    id:'core-structure-small-depth',sources:'',
    title:'小盲 3bet 的頻率差不多，深碼為什麼要把弱 Axo 換成同花連張？',
    intro:'CO 開到 2.3bb，BTN 棄牌。40bb，小盲約 11% 選擇非全下 3bet。60bb 和 100bb 也都接近 12%。如果只照著這個比例練習，很容易把 40bb 的手牌沿用到 100bb。先來看最容易拿錯的兩群牌。',
    focus:'A8o',holding:'As8d',nodeIds:['d40-CO-SB-2','d100-CO-SB-2','br-d100-CO-SB-2-R10.5-F-R23.1'],
    sections:[
      {title:'先把不同花和同花分開數',
        paragraphs:[
          '40bb 的小盲加到 8.6bb，扣掉口袋對，約 79 組不同花、28 組同花。100bb 加到 10.5bb，剩 42 組不同花，卻有 76 組同花。多了 48 組同花牌，等於範圍圖上整整十二格。',
          '看第一欄的 A9o 到 A2o，40bb 約二十一組會加注，60bb 只剩不到一組，100bb 全部消失。沿著對角線上方，T9s 到 54s 卻從約兩組增加到十二組。這次換牌的方向很清楚。'
        ],range:grid('CO 開到 2.3bb，小盲非全下 3bet 的範圍','A8o',{'40bb':'d40-CO-SB-2','60bb':'d60-CO-SB-2','100bb':'d100-CO-SB-2'})},
      {title:'擋掉的是對手哪一種回應？',
        paragraphs:[
          '40bb 大盲棄牌，CO 面對 8.6bb 約 37% 平跟，另有約 15% 推回來。手上有 A 能減少對手的 AA、AK。A8o 在這裡加注還能勉強打平。',
          '100bb 面對 10.5bb，CO 的平跟提高到 46% 左右。4bet 主要加到 23.1bb，直接全下只占很小一部分。現在小盲更常在沒位置的情況下打 3bet pot，而且翻牌後每家還有 89.5bb。',
          '看 CO 拿哪些 Ax 跟注。ATs 全跟，AJo 跟約四分之三，連 AKo 也跟了約三分之二。小盲拿 A8o 雖然能擋掉部分強 Ax，但翻出 A，對手還有不少頂對能一路向你拿價值。碼量越深，這種反向隱含賠率就越值得留意。'
        ],range:grid('BB 棄牌後，CO 面對小盲非全下 3bet','55',{'40bb':'br-d40-CO-SB-2-R8.6-F','60bb':'br-d60-CO-SB-2-R9.8-F','100bb':'br-d100-CO-SB-2-R10.5-F'})},
      {title:'54s 留後手，除了能看翻牌，還能跟 4bet',
        paragraphs:[
          '40bb 拿 54s 加到 8.6bb，比棄牌少賺約 0.15bb。100bb 加到 10.5bb 卻比棄牌多賺約 0.05bb。換成 A8o，兩個深度的順序剛好相反。',
          '在 100bb 被 CO 加到 23.1bb，小盲已經放進 10.5bb，還要補 12.6bb。兩家還有 76.9bb 可以打。54s 能在低張牌面做成順子、兩對或強聽牌，跟注比棄牌多賺約 0.38bb。遇到這個尺寸，A8o 原本就沒有進入小盲的 3bet 範圍。'
        ],chart:figure('core-structure-small-depth',5,'兩手牌都對照棄牌。能靠阻擋效應勉強打平的牌，未必適合把風險拉到 100bb。')},
      {title:'同花連張也不能全部改成加注',
        paragraphs:[
          '100bb 的 54s，平跟和 3bet 各比棄牌多賺約 0.05bb，原解仍有接近四分之三選擇平跟。能在 4bet pot 獲利跟注，只能證明走到那裡還能繼續，不能保證一開始就要搶著加注。',
          '100bb 繼續用 A8o 3bet，每次比棄牌少賺 0.23bb。換成 54s，平跟和 3bet 都賺，重點是別沿用 40bb 的打法直接棄牌。'
        ],chart:figure('core-structure-small-depth',6,'已經 3bet 到 10.5bb，再面對 23.1bb。JTs 近乎打平，87s 和 54s 跟注的好處反而更明顯。')}
    ],
    rule:'碼量加深時，別只記 3bet 的百分比。對手平跟變多、被 4bet 後又有足夠後手，就把焦點移到沒位置時能不能繼續。弱 Axo 先減少，同花連張再逐手比較加注和平跟。'
  }
]);
