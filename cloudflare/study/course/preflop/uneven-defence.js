import {unit,grid,figure,distribution} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {classes} from '../../hand-classes.js';
import {combinations,round} from '../../content/preflop/field-squeeze-evidence.js';

const buttonReplies={'推 10bb':'course-8051-btn-vs-10','推 15bb':'course-7941-btn-vs-15','推 20bb':'course-7949-btn-vs-20'};

export const unevenDefence=unit('core-chip-open',[
  {
    id:'core-asym-small-blind-open',sources:'core-coverage-pairs',
    focus:'T9s',holding:'Ts9s',
    title:'小盲 10 到 20bb，T9s 和 A2o 為什麼往不同方向調整？',
    intro:'BTN 有 25bb，開到 2bb，BB 有 45bb。把 SB 從 10bb 加深到 15bb、20bb，小盲整體的全下頻率一直在 25% 到 26% 左右，平跟卻從 8% 減少到 3%。看手牌，T9s 從全部平跟變成每次推，A2o 卻從推得很賺變成推會虧。先算 BTN 被推時的價格。',
    sections:[
      {title:'SB 推 10bb 和推 20bb，對手需要的勝率差很多',
        paragraphs:[
          'SB 只有 10bb，推完 BB 棄牌。BTN 補 8bb 分 22bb，約需 36.4% 勝率。SB 改推 20bb，BTN 補 18bb 分 42bb，門檻升到約 42.9%。',
          '同時 BTN 的 2bb 開池範圍從約 35% 增到 42%。看 BTN 的 44。SB 只有 10bb 時，BTN 每次都 open jam。SB 有 15bb，BTN 才有約 43% 開到 2bb。SB 到了 20bb，已經有約九成開到 2bb。小盲面對同一個尺寸，對手留在裡面的牌也不同。'
        ],range:grid('先換到 BTN 看開池。三桌 BTN 都有 25bb，BB 都有 45bb','44',{'SB 10bb':'f8051-BTN','SB 15bb':'f7941-BTN','SB 20bb':'f7949-BTN'}),
          comparison:distribution('同樣是 BTN 拿 44，這六組牌會用哪個尺寸開池？',{'SB 10bb':['f8051-BTN','44'],'SB 15bb':['f7941-BTN','44'],'SB 20bb':['f7949-BTN','44']},{'開到 2bb':'raise','全下':'jam'},'只看 44。第一桌遇到 2bb 開池，小盲已經可以排除 44。第三桌卻還有約 5.4 組。',1)},
      {title:'T9s 很希望打掉 A 高和 K 高',
        paragraphs:[
          '拿 T9s 對 A 高或 K 高，公共牌沒幫忙時，對方只靠高牌就能贏。SB 推能讓更多這類牌棄掉時，T9s 就有理由多推。被 AK、AQ 跟注，兩張底牌都有機會配對反超，也還能做順或同花。',
          '10bb，T9s 平跟比棄牌多賺約 0.35bb，推只多賺 0.015bb。15bb，推約賺 0.27bb，略高於平跟的 0.24bb。20bb，推約賺 0.30bb，平跟只賺 0.23bb。真正從平跟改成全下的是 10bb 到 15bb 這一步。到了 20bb，推和平跟的差距又擴大到約 0.08bb。'
        ],range:grid('站回 SB，切換 T9s、A2o 和 A5s','T9s',{'10bb':'ft-8051-BTN-SB-R2','15bb':'ft-7941-BTN-SB-R2','20bb':'ft-7949-BTN-SB-R2'})},
      {title:'T9s 推完，大盲棄牌，BTN 真的會棄哪些高牌？',
        paragraphs:[
          '10bb 這桌，BTN 用 2bb 開池的 Ax 一組都不棄，連 K8s 也跟。推到 15bb 才能打掉 K8s、A2o 和 A3o。推到 20bb，連 KTo 和 A6o 都會棄牌，A7o 卻還是十二組全跟。',
          '扣掉小盲的 T 和 9，能打掉的 A 高和 K 高合計從約 20 組增加到 68 組，再到 116 組。T9s 被跟注時的勝率則從約 41.8% 降到 39.7%、39.2%。推得更深，被跟注的確比較吃虧，但有更多原本領先 T9s 的高牌會棄牌。',
          '這裡只看大盲已棄牌，按 BTN 開到 2bb 和跟注的頻率估算。三桌前五家的碼量也不同，小盲推之前還得考慮大盲會不會跟。整手牌推和跟的 EV，要回到上面的 SB 範圍圖比較。'
        ],range:grid('BTN 開到 2bb，小盲推，大盲棄牌。先看 K8s，再看 A6o 和 A7o','K8s',buttonReplies,1),
          comparison:comparison('小盲拿 T9s，BTN 原本開到 2bb 的牌裡有幾組會棄？',['小盲','A 高','K 高'],()=>
            Object.entries(buttonReplies).map(([label,id])=>[label,['A','K'].map(rank=>
              round(combinations(id,'F',classes.filter(h=>h.length===3&&h[0]===rank),'T9s'),2))]),
            'AK 算在 A 高。兩欄都已經扣掉小盲手上的 T 和 9，不計口袋對。',{unit:'組',after:2})},
      {title:'A2o 原本就贏一部分高牌，被跟時更怕大 A',
        paragraphs:[
          'A2o 讓 K 高棄牌，可以避免對手靠中一對反超，但自己原本就有 A 高領先。大盲棄牌後，扣掉小盲手上的 A 和 2，BTN 跟注的範圍裡，A3 到 AK 從 10bb 的 31.3% 增加到 15bb 的 46.8%。到了 20bb 仍占 46.4%，卻少了 A4o、A5o、A6o 這些踢腳較小的牌。',
          '換句話說，推到 20bb，雖然打掉更多 Ax，真的被跟注時，還是有接近一半會碰到更好的 A。A2o 對 BTN 整個跟注範圍的勝率，從約 44.8% 降到 39.0%，再降到 35.7%。這時連同花的差別也重要，20bb 拿 A5s 推，被 BTN 跟注仍有約 41.1% 勝率。',
          '10bb 的 A2o 推比棄牌多賺約 0.52bb，跟注其實也能賺 0.51bb。15bb 推剩 0.28bb，20bb 推要虧約 0.08bb，連平跟也虧約 0.03bb。換成 A5s，20bb 推還能多賺約 0.98bb。兩手都有 A 當阻擋牌，也都有機會做成 A 到 5 的順子。A5s 多了同花潛力，遇上 A2、A3、A4 時，中 A 還有踢腳優勢。',
          '固定 SB 20bb，換開池者。小盲對 BTN 約 25% 推，對 CO 約 18%，對 UTG 只剩約 7%。對 UTG 拿 T9s，平跟比推還多賺約 0.15bb。同樣的深度，這一手要換回平跟。'
        ],chart:figure('core-asym-small-blind-open',2,'先沿前三列看 A2o，再比較最後兩列 20bb 時的 A2o 和 A5s。')},
      {title:'再固定 SB 14bb，大盲從 4bb 換成 16bb',
        paragraphs:[
          '另一桌 LJ 有 22bb，開到 2bb，SB 拿 44。BB 只剩 4bb 時，SB 平跟約賺 0.32bb，推約賺 0.27bb。BB 有 16bb 那桌，SB 平跟約賺 0.43bb，推約賺 0.50bb。',
          'SB 推後，若 BB 跟且 LJ 最後棄牌，4bb 的大盲只要補 3bb 分 11bb。16bb 的大盲卻要補 13bb 分 31bb。前者只要約 27% 勝率，後者需要約 42%。拿 44 想打掉兩張高牌，面對極短的大盲會比較困難。',
          '大盲做決定時還不知道 LJ 會不會跟，這兩個價格只能用來比較其中一個結果。兩桌 LJ 的開池範圍也不同，不能把 44 的差距全部歸給大盲。'
        ],range:grid('同樣 SB 14bb，先看大盲 4bb 那桌的 44','44',{'BB 4bb':'ft-7972-LJ-SB-R2','BB 16bb':'ft-7965-LJ-SB-R2'})}
    ],
    rule:'小盲考慮推時，分開算開池者和大盲要補多少。拿 T9s 想打掉高牌，拿弱 A 要看被跟時會遇到哪些踢腳。若大盲只剩幾個大盲，中小對子靠全下打掉兩張高牌的效果也可能下降。'
  },
  {
    id:'moved-field-trap',sources:'moved-field-jack-kicker moved-field-ten-nine moved-field-king-flat',
    title:'非對稱碼量的平跟範圍，為什麼有 AA、AKs，也有 T9s？',
    intro:'UTG 有 23bb，開到 2bb，CO 只剩 15bb。AA 幾乎每次平跟，KK 卻直接推。後面 BTN、SB、BB 分別有 20、26、17bb，都有能力讓 CO 打光。哪些牌會希望別人再加注，哪些只是想花 2bb 看翻牌？',
    sections:[
      {title:'CO 的 AA 慢打，KK 卻想先拿價值',
        paragraphs:[
          'AA 平跟約賺 8.90bb，直接推約賺 8.84bb。KK 平跟約賺 6.54bb，推約賺 6.67bb。兩手都能賺很多，選擇尺寸的差別來自同一批高牌對它們有多少威脅。',
          '遇到 UTG 的 AQo，AA 有約 93% 勝率，KK 卻只有約 72%。讓 AQo 看翻牌，KK 得承擔一張 A 反超的風險。對 JTs，兩手則都在八成左右。保留對方的 Ax，對 AA 特別有價值。',
          '把開池位置換成 UTG+1、LJ 或 HJ，CO 的 AA 平跟從約 59%、52% 一路降到 5%。但三次推和平跟的 EV 差都不到 0.003bb。從頻率看像是大改，從收益看兩個選項都合理。'
        ],range:grid('固定 CO 15bb，看看 AA 和 KK 對四種開池怎麼分配','AA',{UTG:'ft-8014-UTG-CO-R2','UTG+1':'ft-8014-UTG+1-CO-R2',LJ:'ft-8014-LJ-CO-R2',HJ:'ft-8014-HJ-CO-R2'})},
      {title:'AKs 平跟，後面真有人會拿更弱的牌推嗎？',
        paragraphs:[
          '另一桌，UTG+1 有 26bb，開到 2bb。HJ 有 38bb，拿 AKs 約四分之三平跟，其餘加到 5.5bb。平跟和加到 5.5bb 都賺約 3.31 到 3.32bb，直接加到身後最大的 36bb 只能賺約 3.07bb。',
          '把決定交給 CO。這家剩 24bb，拿 AQo 約 92% 推，KQs 約 99% 推，AA 則每次只加到 5.5bb。扣掉 HJ 的 AKs，CO 推的 AQo 還有約 8.3 組，AA 和 KK 合計只剩約 0.03 組。',
          '所以 HJ 留下 AKs 平跟，確實能遇到有人拿被自己壓踢腳的牌推進來。不過 CO 若只加到 5.5bb，留下的 AA、KK 卻約六組。兩種再加注不能用同樣的牌去想。'
        ],range:grid('看 HJ 把多少 AKs 平跟，再看 CO 的 AQo 和 AA 會不會推','AKs',{'HJ 對開池':'od-8011-UTG+1-HJ','CO 對兩家':'pair-od-8011-UTG+1-HJ-CO-C'})},
      {title:'換到 BTN，AJs 跟注的另一個好處是保留翻後位置',explains:['moved-field-jack-kicker'],
        paragraphs:[
          '回到最初那桌，LJ 有 75bb，開到 2bb。BTN 有 20bb，AJo 約三分之二推，AJs 卻幾乎都平跟。AJo 平跟和推都賺約 0.79bb，AJs 平跟約賺 1.45bb，推約賺 1.40bb。',
          '拿 AJo，沿著 UTG、UTG+1、LJ、HJ 看過去，對方開到 2bb 的 ATo、A9o 和 A8o 從九組增加到 27 組。AJo 推的頻率也從零一路增加到每次推。對手能開的較弱 Ax 越多，AJo 在開池範圍裡領先的牌就越多。'
        ],chart:figure('moved-field-jack-kicker',3,'這裡先數開到 2bb 的底牌，不代表這些牌都會跟注全下。')},
      {title:'T9s 也平跟，遇到 CO 直接推就要棄',
        paragraphs:[
          '同一桌 CO 有 15bb，開到 2bb 約 18%，直接推約 12%。BTN 面對 2bb，JTs 推比跟多賺約 0.03bb，T9s 跟注還能賺約 0.04bb，98s 就要棄。',
          'CO 自己的 JTs、T9s 都已直接推，98s 卻開到 2bb。BTN 留著 T9s，碰到 CO 的 98s，中一對 9 有機會靠踢腳拿價值。換成 CO 一開始就推，JTs、T9s 和 98s 跟注都虧，三手一起棄。'
        ],range:grid('BTN 面對 CO 的兩個尺寸，同花連張從哪裡開始棄？','T9s',{'CO 開 2bb':'ft-8014-CO-BTN-R2','CO 推 15bb':'ft-8014-CO-BTN-RAI'})}
    ],
    rule:'看到平跟，先分開能跟再加注的強牌和只想看翻牌的邊緣牌。想拿 AA、AKs 慢打，要查後面哪一家、哪個尺寸會讓較弱的牌打光。拿 T9s 先跟，則要準備遇到全下就棄。'
  },
  {
    id:'moved-field-ace-king',sources:'moved-field-jacks moved-field-jacks-more moved-field-tens-behind moved-field-eight-size',
    title:'自己有 29bb，AKo 要推到 29bb 嗎？先算開池者和後面最大的碼量',
    intro:'LJ 拿 AKo，自己有 29bb，UTG 開到 2bb。第一桌每次推，第二桌卻幾乎都選平跟或加到 5bb。兩桌有相同的八種碼量，座位分布不同。把每一家能跟到多少分開，才知道這兩次全下承擔的風險差在哪。',
    sections:[
      {title:'UTG 只有 17bb，誰能讓 LJ 輸滿 29bb？',
        paragraphs:[
          '第一桌 UTG 有 17bb，LJ 後面的 CO 卻有 32bb。LJ 推到 29bb，單獨遇到 UTG 跟注，超過 17bb 的部分會退回。後面只有 CO 能跟滿 29bb。如果 UTG 和 CO 都跟，LJ 和 CO 除了爭主池，還要各拿 12bb 另外爭一個 24bb 的邊池。',
          '第二桌 UTG 自己就有 32bb，後面最多是 BB 的 26bb。LJ 推，單獨遇到開池者跟注，已經需要投入完整 29bb。換成 UTG 棄、UTG+1 拿 14bb 開池，桌上最多只能跟到 BB 的 26bb。'
        ],range:grid('LJ 固定 29bb，對照三個開池者的碼量','AKo',{'UTG 17':'ft-7992-UTG-LJ-R2','UTG 32':'ft-8003-UTG-LJ-R2','UTG+1 14':'ft-8003-UTG+1-LJ-R2'})},
      {title:'同樣看到 LJ 推，開池者要補的價格也不同',
        paragraphs:[
          '只看其他人都棄牌的情況。UTG 17bb 要補 15bb 分 36.5bb，需要約 41.1%。UTG 32bb 要跟滿 LJ 的 29bb，補 27bb 分 60.5bb，需要約 44.6%。UTG+1 14bb 只要補 12bb 分 30.5bb，門檻約 39.3%。',
          'AKo 對 17bb 的 UTG 推，比加到 5bb 多賺約 0.06bb。對 32bb 的 UTG 推，比加到 5bb 少賺約 0.03bb。對 14bb 的 UTG+1，加到 26bb 又比加到 5bb 多賺約 0.04bb。全下頻率從接近零變成每次都推，這兩個尺寸的 EV 卻都很接近。'
        ],chart:figure('moved-field-ace-king',1,'只有開池者跟注時才是這個價格。後面有人也跟，底池和跟注範圍都要重算。')},
      {title:'UTG 只有 23bb，LJ 有 75bb，為什麼只需要加到 35bb？',explains:['moved-field-tens-behind'],
        paragraphs:[
          '另一桌 UTG 開到 2bb，分別讓 UTG+1、LJ、HJ 拿 JJ。UTG+1 只有 29bb，後面的 LJ 和 HJ 都比他深。LJ 有 75bb，輪到他時後面最多是 HJ 的 35bb。等到 HJ 決定，LJ 已經棄牌，能跟最多的是 SB 26bb。',
          '三次最多能輸掉的籌碼依序是 29、35、26bb。如果只有 UTG 跟，三次都只打 23bb。JJ 在這三個位置直接推的頻率分別是 27%、39%、52%，但跟加到 5bb 或 5.5bb 的 EV 都差不到 0.005bb。',
          '同一個原則也適用在對手更深的牌局。UTG+1 有 58bb，LJ 只有 22bb，TT 約九成推。跟、加到 5bb 和推都能賺約 1.98bb。即使 UTG+1 比 LJ 多了 36bb，LJ 最多也只會輸 22bb。'
        ],range:grid('UTG 23bb 開池，分別看三個位置拿 JJ','JJ',{'UTG+1 29':'ft-8014-UTG-UTG+1-R2','LJ 75':'ft-8014-UTG-LJ-R2','HJ 35':'ft-8014-UTG-HJ-R2'})},
      {title:'UTG 只剩 15bb，LJ 拿 88 為什麼加到 6bb 就夠了？',
        paragraphs:[
          'LJ 有 50bb，UTG 有 100bb 時，88 約一成加到 6bb。換成 UTG 只有 15bb，開到 2bb 的牌裡反而幾乎沒有 55，88 對整段範圍的勝率從 52.2% 降到 50.4%。可是 88 加到 6bb 的頻率卻升到 99%。',
          '如果 UTG 再推，其他人都棄牌，第二桌只需要再補 9bb。但自己先推就要加到 45bb，因為大盲還能跟到這麼多。第二桌推比加到 6bb 少賺約 0.05bb。兩桌平跟和加到 6bb 卻都只差不到 0.003bb。拿 88 時，更值得記住的是後面還有人能打得很深，不能把 15bb 當成自己的全下金額。'
        ],range:grid('LJ 固定 50bb，對 UTG 的兩個深度比較 88','88',{'UTG 100bb':'ft-7949-UTG-LJ-R2','UTG 15bb':'ft-8051-UTG-LJ-R2'})},
      {title:'固定能推的金額，再看 TT 和 JJ 誰更願意留高牌',explains:['moved-field-jacks-more'],
        paragraphs:[
          '回到第一桌，LJ 有 29bb，開到 2bb，CO 32bb，後面最多 23bb。CO 拿 TT 約三分之一推到 29bb，拿 JJ 卻約 98% 加到 5.5bb。',
          'BTN 和兩盲棄牌，輪回 LJ。CO 推 29bb，LJ 的 AJo、KQo 和 JTs 都棄牌。只加到 5.5bb，CO 拿 TT，LJ 約有 7.28 組 AJo 平跟。換成 CO 拿 JJ，擋掉一半，還有約 3.64 組 AJo 會跟。JTs 剛好兩次都被擋掉一半，還有兩組願意跟注。',
          '對 LJ 的 AJo，TT 約有 57% 勝率，JJ 約有 69%。對 JTs，TT 約有 61%，JJ 卻有 82%。想像翻牌 J❤️7♠️2☘️，對方中頂對，TT 已經落後，JJ 卻中暗三條。JJ 願意讓這些牌進來，加到 5.5bb 比推多賺約 0.20bb，TT 三種入池方式則都只差約 0.004bb。'
        ],range:grid('其他人都棄牌，LJ 的 AJo 願意跟到多少？','AJo',{'CO 到 5.5bb':'course-7992-lj-vs-55','CO 到 29bb':'course-7992-lj-vs-29'},2),
          chart:figure('moved-field-jacks-more',2,'比較 AJo、KQo 和 JTs。兩張都是高牌的 KQo，對 TT 或 JJ 的勝率幾乎一樣。')}
    ],
    rule:'非對稱碼量遇到開池，先算自己跟開池者單挑能打多少，再掃一次後面誰能讓你投入更多。決定 3bet 尺寸時，再看對手願意拿哪些比自己弱的牌跟注。'
  },
  {
    id:'moved-field-queen-ten',sources:'moved-field-deuces moved-field-wheel-ace moved-field-king-ten moved-field-king-queen',
    title:'後面還有幾家能 3bet？拿 QTs、22 和 A2s 找平跟的分界',
    intro:'UTG 16bb，開到 2bb。HJ 有 28bb，拿 QTs 約七成棄牌。換 KTs，卻約七成加到 5bb。同一桌輪到 CO 或 BTN，兩手都能玩。先把開池位置和金額固定，再把後面的座位一個一個拿掉。',
    sections:[
      {title:'從 UTG+1 到 BTN，QTs 先增加平跟，再開始 3bet',
        paragraphs:[
          'UTG+1 有 58bb，QTs 約 96% 棄牌。LJ 有 22bb，約九成棄。換 HJ 剩約 71% 棄，其餘平跟。坐到 CO 和 BTN，已經都不棄牌，還各有五成左右會 3bet。',
          'UTG 自己只有 16bb。只跟他單挑，後面五個位置都能跟滿。差別在有幾家能再加注，還有跟進來的人是否掌握位置。HJ 平跟後，CO 和 BTN 都有超過 40bb，可以再加注讓 HJ 面對比原本 16bb 更大的風險。',
          'KTs 卻已經能拿來 3bet。固定 HJ，看 UTG 開池裡的 AA、KK 和 AK。拿 KTs 剩約 21 組，拿 QTs 剩約 28 組。但如果改看 QQ 和 AQ，反而是 QTs 擋得比較多。看阻擋牌一定要先說清楚想擋哪一批。'
        ],range:grid('UTG 固定 16bb，往後換座位看 QTs 和 KTs','QTs',{'UTG+1':'ft-8037-UTG-UTG+1-R2',LJ:'ft-8037-UTG-LJ-R2',HJ:'ft-8037-UTG-HJ-R2',CO:'ft-8037-UTG-CO-R2',BTN:'ft-8037-UTG-BTN-R2'})},
      {title:'同花 K 裡，反而是 KQs 更想平跟',explains:['moved-field-king-ten'],
        paragraphs:[
          '另一桌 UTG+1 有 29bb，開到 2bb，LJ 有 75bb。KQs 幾乎每次平跟，KJs 約三分之二加到 5.5bb，KTs 約 95% 加到 5.5bb。',
          '對開池者的 KJo，KQs 有約 75% 勝率，KTs 只有 31%。KQs 平跟能保留一批中 K 會輸給自己的牌，KTs 更希望對方棄掉。KQs 跟注約賺 0.38bb，加注只賺 0.33bb。KTs 兩種動作都約賺 0.16bb，不能只看 95% 就認為跟注代價很大。'
        ],chart:figure('moved-field-king-ten',2,'固定對手的 KJo 或 QJo。KTs 碰到 KJo 被壓踢腳，換 KQs 則能同時領先兩手。')},
      {title:'自己只剩 15bb，KQs 還想平跟嗎？',
        paragraphs:[
          'UTG+1 有 35bb，開到 2bb，LJ 棄牌。HJ 只有 15bb，後面四家都能跟滿。KQs 平跟約賺 0.49bb，直接推卻能賺 0.64bb。換成 KQo，雖然約 74% 會推，推、跟、棄三個選擇的 EV 卻相差不到 0.002bb。',
          '兩手都擋掉一張 K 和一張 Q，對手開池的 AK、AQ 都還有約 24 組。只算單挑遇到這些牌，KQo 有約 25.0% 勝率，KQs 卻有 29.4%。假設原開池者跟注、其他人都棄，底池有 32.5bb。光是對上 AK、AQ 時多出的同花機會，平均就能多分約 1.4bb。這是遇到這一段牌的差別，整手牌的收益還要算對方棄牌和後面四家參與的情況。'
        ],range:grid('HJ 15bb 面對 UTG+1 開池，比較 KQo 和 KQs','KQo',{'HJ 防守':'ft-7949-UTG+1-HJ-R2'})},
      {title:'拿 22 想拚暗三條，先確認能看到翻牌',
        paragraphs:[
          '回到第一桌，改成 22bb 的 LJ 開到 2bb。HJ、CO 拿 22 幾乎都棄，BTN 卻每次跟。扣掉自己的兩張 2 和 LJ 可能開池的底牌，翻牌至少中一張 2 的機會約 12.2%。',
          '先簡化成沒中 2 就放棄、中 2 必勝，而且一定能單挑看到翻牌。這次投入 2bb，除以 12.2%，中牌時平均要拿回約 16.4bb 才打平。跟完底池只有 6.5bb，等於中牌時還要從 LJ 身上多贏約 9.9bb，將近他剩餘 20bb 的一半。',
          '實戰不一定能花 2bb 看到翻牌。CO 跟完，BTN 還能再加注，就算他只跟也會搶走位置。反過來說，沒中暗三條還是有機會贏。有位置，更容易讓沒中的高牌 check back，拿 22 攤牌。原解 BTN 跟注賺約 0.06bb，CO 平跟卻虧約 0.015bb。'
        ],range:grid('LJ 有 22bb，後面三家拿 22，各自平跟多少？','22',{HJ:'ft-8037-LJ-HJ-R2',CO:'ft-8037-LJ-CO-R2',BTN:'ft-8037-LJ-BTN-R2'})},
      {title:'同樣 BTN 拿 A2s，三桌的 3bet 頻率差了 98%',explains:['moved-field-wheel-ace'],
        paragraphs:[
          'CO 開到 2.1bb。三桌 BTN 有 34、46、52bb，A2s 加注的比例分別約 0.08%、25% 和 98%。三桌提供的 3bet 尺寸也不同，依序是 6.3、6.82 和 7.35bb。',
          '直接比較每桌跟注和加注的收益，最大差距也不到 0.01bb。A2s 能靠同花和位置平跟，也能靠一張 A 加注。當兩種選項都很好，優先記它有資格用兩種打法。'
        ],chart:figure('moved-field-wheel-ace',1,'每兩列是一桌，先在相同條件下比較平跟和 3bet，再換桌。')}
    ],
    rule:'後面還有多家時，先縮小必須便宜看到翻牌的平跟。往後位移，先檢查 QTs、小對子，再看能保留較弱同類牌的 KQs。阻擋牌與平跟價值同時存在時，直接比較兩個動作的 EV。'
  }
]);
