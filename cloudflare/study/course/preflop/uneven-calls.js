import {unit,grid,figure} from './evidence.js';
import {chart} from '../../lesson-chart.js';

// src/study/button_three.cpp. Each row fixes 5s5d, As8d or AsAd in that order.
// Slot 1 = f8003-HJ jam, slot 2 = course-8003-bb-vs-23 fold or call, weighted
// by reach × action frequency per legal combo. Retain BB's dead cards on a fold.
// Seed 2026123007 + 4*row + 2*call, 2M deals each. Divide ties per pot.
// Columns: heads-up main share, three-way main share, heads-up side share.
const isolateShares=[
  ['55',.51501525,.27417708333333335,.3691725],
  ['A8o',.49401075,.20872741666666667,.2963525],
  ['AA',.852125,.71891225,.83568925],
];

export const unevenCalls=unit('core-chip-open',[
  {
    id:'core-asym-isolate-eight',sources:'moved-field-ace-eight moved-field-sixes',
    focus:'A8o',holding:'As8d',replayFrom:'ft-8003-HJ-CO-RAI',
    title:'前面短碼推 8bb，哪些牌跟注，哪些牌再推隔離？',
    intro:'HJ 推 8bb，CO 有 17bb，BTN 有 23bb。拿 A8o 在 CO 要棄，到了 BTN 每次跟，卻不再推。換成 55，BTN 反而有九成多推。短碼已經不能棄牌了，跟和推的差別，主要在怎麼處理後面的人。',
    sections:[
      {title:'先只看能爭的主池',
        paragraphs:[
          'HJ 這桌約 31% 的牌直接推。CO 拿 A8o，跟 8bb 要虧 0.10bb，推 17bb 也要虧約 0.11bb。CO 棄牌後輪到 BTN，同一手跟注多賺約 0.14bb，推 23bb 也能多賺約 0.08bb。',
          '如果兩盲都棄，BTN 跟和推最後爭的都是 18.5bb。推到 23bb 多出來的 15bb 沒有人跟，會退回來。HJ 已經全下，BTN 多推的 15bb 只會影響 SB 11bb 和 BB 26bb 的決定。'
        ],range:grid('HJ 推 8bb，沿著 A8o 看 CO 和 BTN 的差別','A8o',{'HJ 先推':'f8003-HJ',CO:'ft-8003-HJ-CO-RAI',BTN:'ft-8003-HJ-BTN-RAI'})},
      {title:'大盲跟滿 23bb，邊池比主池還大',
        paragraphs:[
          'BTN 推 23bb，SB 棄，BB 跟滿。第一個 8bb 由三家各出一份，加小盲和前注，主池 25.5bb。剩下 BTN 和 BB 各放 15bb，兩家另爭 30bb。HJ 就算贏了主池，這 30bb 還是只由 BTN 和 BB 爭。',
          '如果 HJ 拿 KK、BTN 拿 55、大盲拿 AJo，公共牌是 9♠️7🔷4☘️3❤️2☘️，主池歸 HJ，邊池歸 BTN。BTN 輸了主池，仍然能拿回 30bb，比自己投入的 23bb 還多。'
        ],chart:figure('moved-field-ace-eight',2,'只有兩盲都棄時，BTN 超過 8bb 的部分才全部退回。大盲跟滿就多出一個 30bb 的邊池。')},
      {title:'BTN 拿 55 再推，真的能讓大盲多棄很多高牌嗎？',
        paragraphs:[
          '先固定小盲棄牌。BTN 平跟，大盲約 91.7% 棄牌。BTN 推，大盲仍然約 91.7% 棄牌。看到 KQo 最清楚，BTN 只跟到 8bb，大盲就已經棄牌。換成 AJo，BTN 跟 8bb，大盲會加到 23bb。BTN 先推 23bb，大盲也會跟。',
          '這裡兩張圖的 91.7% 都是整體頻率。固定 BTN 拿 55，排除重複底牌，再按 HJ 全下的頻率加權，估計大盲兩次棄牌率分別約 91.5% 和 91.6%。即使 55 有 95% 再推，推和跟的 EV 只差 0.00035bb，可能受收斂誤差影響。',
          '兩個動作最大的差別在於，BTN 只跟 8bb，遇到身後有人再推，還能決定要不要繼續。自己先推，遇到大盲跟就一定要拿 23bb 打光。'
        ],range:grid('小盲棄牌，對照大盲的 AJo 和 KQo','AJo',{'BTN 跟 8bb':'course-8003-bb-vs-call','BTN 推 23bb':'course-8003-bb-vs-23'},1)},
      {title:'大盲跟滿 23bb，誰最想跟他打邊池？',
        paragraphs:[
          '固定小盲棄牌，從 HJ 推 8bb 的範圍和大盲回應 23bb 的範圍一起抽牌，排除撞牌。每手牌分成大盲棄牌、跟注兩種情況，各模擬 200 萬次。先看大盲跟注時，BTN 在 30bb 邊池能分到多少。',
          '拿 A8o，大盲願意跟注的 AJo、AQo、AKo 各有九組。A8o 平均只分到邊池的 29.6%，主池也只分到約 20.9%。把兩筆加起來，拿回約 14.2bb，扣掉投入的 23bb，平均虧約 8.8bb。',
          '換 55，碰到 AJo 這些兩張高牌反而稍微領先。把大盲的 66 到 AA 也算進去，55 還能分回邊池的 36.9%。換成 AA，邊池平均能拿 83.6%，三家打光反而比單挑多賺約 12.6bb。這次最希望大盲跟注。',
          '回到完整解，A8o 平跟比直接推多賺約 0.055bb，保留選擇有價值。AA 雖然也大多先跟，但跟和推都能賺將近 9bb。拿 AA 不怕大盲再加注，也不需要靠全下先把他趕走。'
        ],chart:chart('BTN 推 23bb，小盲棄牌，分開看大盲棄牌或跟注時的平均淨收益',()=>isolateShares.flatMap(([h,hu,main,side])=>[
          [h+' 單挑',+(18.5*hu-8).toFixed(2)],[h+' 三家',+(25.5*main+30*side-23).toFixed(2)]
        ]),'只算小盲已棄牌，未計入其餘五家的底牌。單挑和三家打光的機率不同，不能把兩列平均當成全下的 EV。',null,'bb',2)},
      {title:'同樣有人推 8bb，開池位置往前移',
        paragraphs:[
          '另一桌是 UTG+1 推 8bb，範圍約 24%。BTN 有 14bb，A8o 跟注和再推都要虧約 0.25bb。跟第一桌比，連是否值得繼續都變了。',
          '拿 55 平跟，LJ 要虧 0.45bb，從 CO、BTN 到 SB 則約賺 0.09、0.37 和 0.92bb。位置後移時，身後可能再加注的人變少。到了 BTN，55 約 78% 再推，77 約 96% 再推，AA 卻只約六成再推。',
          '這桌只要推到 14bb，兩盲也換成 23bb 和 11bb。55 和 77 都比較常推，卻不能直接從頻率推論大盲會多棄哪些牌。就像前一桌，拿 55 時要特別注意，對手有哪些高牌本來就不會跟。'
        ],range:grid('UTG+1 推 8bb，固定 55，從 LJ 一路換到 BTN','55',{LJ:'ft-7992-UTG+1-LJ-RAI',HJ:'ft-7992-UTG+1-HJ-RAI',CO:'ft-7992-UTG+1-CO-RAI',BTN:'ft-7992-UTG+1-BTN-RAI'})},
      {title:'如果推的是 14bb，自己只有 8bb 呢？',explains:['moved-field-sixes'],
        paragraphs:[
          '回到第一桌，換 UTG+1 推 14bb。LJ 有 29bb，拿 66 跟注要虧約 0.30bb，還有五家可能再行動。輪到 HJ，自己只剩 8bb，跟注全下卻多賺 0.41bb。',
          '只有 HJ 跟時，UTG+1 多出的 6bb 會退回，HJ 只需投入 8bb 爭 18.5bb，也沒有再被隔離加注後要不要繼續的問題。CO 和 BTN 雖然要跟滿 14bb，但後面的人變少，兩家拿 66 跟也分別多賺約 0.09 和 0.19bb。'
        ],chart:figure('moved-field-sixes',1,'固定 UTG+1 推 14bb，HJ 只需跟 8bb，LJ、CO 和 BTN 則能跟滿。')}
    ],
    rule:'面對短碼全下，先算自己能爭的主池，再查身後誰能跟滿。若先跟和再推都會遇到同一批高牌，關鍵就變成被加注時想不想繼續，以及額外的邊池能拿多少價值。'
  },
  {
    id:'moved-field-five-call',sources:'moved-field-jack-ten moved-field-eight-jack moved-field-half-stack',
    title:'自己剩 4 到 8bb，什麼時候還可以平跟 2bb？',
    intro:'HJ 剩 8bb，UTG+1 有 14bb。拿 55，對方直接推可以跟，對方只開到 2bb 卻要棄。換 LJ 開到 2bb，HJ 的 JTs 願意平跟，推完 8bb 反而要虧。這幾個決定，要先看對手開池怎麼分尺寸，再看自己保留最後幾個大盲有沒有用。',
    sections:[
      {title:'UTG+1 的 2bb 和 14bb，裡面各有幾組大對子？',
        paragraphs:[
          '這桌 UTG+1 約 11.5% 開到 2bb，6.1% 直接推。TT 每次開到 2bb，99 約 87% 也只開到 2bb。88 每次推，66 卻有約 83% 開到 2bb。對 55 來說，這兩個尺寸都看得到比自己大的對子。',
          '扣掉自己手上的兩張 5，UTG+1 約有 149.25 組開到 2bb，其中 40.37 組是 66 到 AA，占約 27.0%。他直接推的 77.02 組裡，這些對子只占約 13.63 組，也就是 17.7%。',
          '面對 2bb，HJ 的 55 平跟虧 0.05bb，推虧 0.15bb。改成 UTG+1 直接推 14bb，HJ 最多也只要跟剩下的 8bb，碰到更大對子的機會又比較低，跟注反而約賺 0.03bb。',
          '同樣面對 UTG+1 全下，換成 66 跟注多賺 0.41bb，換成 44 跟注卻虧 0.27bb。記住 55 接近分界，比記成短碼一律要推或一律要棄更準確。'
        ],range:grid('UTG+1 如何分兩個尺寸，HJ 再拿 55 回應','55',{'開池範圍':'f8003-UTG+1','對 2bb':'ft-8003-UTG+1-HJ-R2','對 14bb':'ft-8003-UTG+1-HJ-RAI'})},
      {title:'JTs 跟 2bb，留下的 6bb 可以用在哪裡？',explains:['moved-field-jack-ten'],
        paragraphs:[
          '改成 LJ 開到 2bb，HJ 拿 JTs。跟注多賺約 0.02bb，推 8bb 要虧 0.64bb。只要後面都棄牌，翻牌底池 6.5bb，HJ 還有 6bb，也有位置。',
          '拿 JTs，有些翻牌會中一對、聽順或聽花，願意繼續投入。遇到完全沒中的高牌面，也可以面對下注就棄。推完則不論對手拿什麼牌跟，都要一次承擔完整的 8bb。',
          '平跟仍然很挑對象。換 UTG+1 開池，JTs 跟要虧約 0.16bb。面對 UTG+1 開到 2bb，HJ 的整體平跟頻率只有約 0.6%，對 LJ 也只跟約 2.4%。即使偶爾可以平跟，適合的牌仍然很少。'
        ],chart:figure('moved-field-jack-ten',2,'固定 HJ 8bb 和 JTs，只換開池者。對 UTG 接近打平，對 LJ 略有收益。')},
      {title:'坐到 UTG+1，AJo 和 KQo 就沒有那麼接近',explains:['moved-field-eight-jack'],
        paragraphs:[
          '另一桌 UTG 有 17bb，開到 2bb，UTG+1 剩 8bb。AJo 推多賺 0.72bb，KQo 推卻虧約 0.06bb。兩手都會撞到大對子和更好的 A，先找最能拉開差距的對手。',
          '碰到 AQo，AJo 和 KQo 都只有約四分之一勝率。碰到 ATs，AJo 約有 69%，KQo 卻約 38%。一旦 UTG 開池有能被 AJo 壓著踢腳的牌，這兩手就不能都當作兩張大牌一起處理。'
        ],chart:figure('moved-field-eight-jack',3,'面對 ATs，中一張 A 對 AJo 很有幫助，對 KQo 卻讓反超更困難。')},
      {title:'只剩 4bb，為什麼 98s 還想留 2bb 看翻牌？',
        paragraphs:[
          '這次 LJ 有 22bb，開到 2bb，CO 只有 4bb。98s 跟注多賺 0.09bb，推完卻要虧 0.11bb。QJs 也平跟，44 則直接推。CO 推 4bb，身後三家棄牌後，LJ 只需補 2bb 爭 10.5bb，約 19% 勝率就能跟。這個價格很難讓對手棄牌。',
          '如果 CO 先跟，翻牌 LJ 打 2bb，這次輪到 CO 用同樣的價格決定要不要跟。差別在於已經多看到三張公共牌。拿 9☘️8☘️，翻出 9❤️8🔷2♠️ 和 A❤️A🔷K♠️，最後兩個大盲的價值很不一樣。',
          '平跟也有代價。後面還有 BTN 和兩盲可以加注。換一桌 CO 有 16bb，98s 面對 LJ 開池就棄。即使都只要補 2bb，跟完還有 14bb 或只剩 2bb，翻後決定的代價完全不同。'
        ],range:grid('LJ 開到 2bb，同一手 98s 在兩個不同碼量的 CO','98s',{'CO 4bb':'ft-7965-LJ-CO-R2','CO 16bb':'ft-7972-LJ-CO-R2'})}
    ],
    rule:'短碼先查對方是否把強牌留在 2bb。推回去若只讓對方多補一點，棄牌率可能有限。拿同花連張還要比較先看翻牌、保留最後幾個大盲的價值，以及後面會不會有人再加注。'
  },
  {
    id:'moved-field-twelve-fours',sources:'moved-field-nines-open moved-field-nine-next moved-field-king-stack moved-field-low-ace moved-field-small-fives',
    title:'非對稱碼量，同樣要跟 12bb，為什麼一桌跟 44，另一桌要棄？',
    intro:'BTN 12bb，SB 14bb，HJ 加到 16bb，CO 棄牌。第一桌拿 44 跟要虧約 0.32bb，第二桌跟卻賺約 0.29bb。先看 HJ 為什麼只加到 16bb，再看 BTN 後面兩盲仍然能做哪些決定。',
    sections:[
      {title:'同樣加到 16bb，第一桌只用 2%，第二桌用到 10.7%',
        paragraphs:[
          '第一桌 HJ 有 24bb，後面四家是 16、12、14、4bb。第二桌 HJ 有 50bb，後面改成 4、12、14、16bb。兩桌只要加到 16bb，後面每個人都面對全下。',
          'HJ 整體約有四分之一的牌會開池。第一桌約 23.3% 開到 2bb，只有 2% 加到 16bb。第二桌開到 2bb 降到 14.7%，加到 16bb 卻增加到 10.7%。除了 BB 和 CO 互換碼量，UTG 和 HJ 也互換了。再看 16bb 裡多了哪些牌。',
          '33 在第一桌一組都不推，第二桌將近六組都推。第二桌也多了不少比 44 大的口袋對，但 ATo、AJo、KQo 都每次推，對 44 來說還是略占上風的對抗。把 HJ 整段範圍都算進去，44 單挑的勝率在第一桌約 47.4%，第二桌約 50.1%。'
        ],range:grid('大盲和 CO 交換碼量，HJ 從 24bb 變 50bb，哪些牌開始加到 16bb？','33',{'BB 4bb':'as20-HJ','CO 4bb':'f7965-HJ'})},
      {title:'只看 HJ 這一家，會把第一桌的 44 也算成跟注',
        paragraphs:[
          '如果最後只有 BTN 跟，兩家各放 12bb，HJ 其餘 4bb 退回。加上兩盲和前注共 26.5bb，跟注約需 45.3%。兩桌的單挑估算都高於這個數字。',
          '但輪到 BTN 時還有 SB 和 BB。第一桌若只多一位 4bb 的大盲跟注，三家得先爭 13.5bb 的主池，BTN 和 HJ 再各拿 8bb 爭邊池。第二桌的兩盲都能跟滿 BTN 的 12bb，三家一旦打光，BTN 就得贏過兩個人才能拿到主池。完整解裡，第一桌的 44 要棄，第二桌能跟。往上看 55 就穩定得多，兩桌跟注各多賺約 0.11 和 0.99bb。',
          '兩桌不只 HJ 的範圍改變，兩盲跟進來的金額也改變了。不能把 44 的收益差全算在大盲身上。'
        ],range:grid('換到 BTN，44 和 55 都只要補 12bb','44',{'BB 4bb':'ft-7972-HJ-BTN-R16','BB 16bb':'ft-7965-HJ-BTN-R16'})},
      {title:'同一桌只換一對牌，44 和 55 會遇到多少更小的對子？',
        paragraphs:[
          '換成 HJ 15bb、CO 30bb。HJ 拿 44 約 98% 直接推，拿 88 卻完全不推。CO 拿 55，單挑對 HJ 開到 2bb 的牌只有約 46.7% equity，對 15bb 全下反而有 55.4%。',
          '拿著 55，對手還有 5.87 組 44 可以推，跟注 15bb 多賺約 1bb。自己換成 44，對手只剩 0.98 組 44，遇到也只是同一對。另外還有 4.11 組 55 會壓過你，跟注就要虧約 0.41bb。找小對子的跟注邊界，要把對手常推的那一對找出來，再看自己剛好比它大，還是拿掉它大部分的組合。'
        ],range:grid('先看 HJ 推哪些對子，再看 CO 的 44 和 55','55',{'HJ 開池':'f7949-HJ','CO 對 2bb':'ft-7949-HJ-CO-R2','CO 對 15bb':'ft-7949-HJ-CO-RAI'},1)},
      {title:'拿 A9s，被更好 Ax 壓制的機會有多高？',explains:['moved-field-king-stack'],
        paragraphs:[
          '另一桌 BTN 有 26bb。LJ 推 16bb，A9s 跟注虧約 0.18bb。換 HJ 推 14bb，跟注多賺約 0.86bb。先找會讓你中 A 還落後的牌。兩家拿 AA 和 ATs 到 AKs 都只開到 2bb。直接推的大 A 全是不同花。',
          '扣掉 A9s，LJ 推的 AJo 和 AQo 合計約 12.5 組。HJ 除了這兩手，還推 ATo 和一部分 AKo，合計約 30 組。為什麼大 A 更多，A9s 反而比較好跟？',
          'LJ 總共只推約 42 組，大 A 占了將近三成。HJ 卻推了約 129 組，大 A 只占約 23%。光是 22 到 44，HJ 就比 LJ 多推了十一組以上。碰到這些牌，A9s 還有接近一半的勝率。',
          '換成 CO 推，KQo 跟 22bb 幾乎打平，另一桌跟 17bb 卻略虧 0.05bb。KQs 兩桌都多賺超過 1bb。對接近跟棄分界的牌，先用同點數的同花牌找一手更有把握的跟注。'
        ],range:grid('LJ 推 16bb 和 HJ 推 14bb，先看開池，再看 BTN 拿 A9s','A9s',{'LJ 開池':'f8012-LJ','HJ 開池':'f8012-HJ','對 LJ':'ft-8012-LJ-BTN-RAI','對 HJ':'ft-8012-HJ-BTN-RAI'})},
      {title:'對方只開到 2bb，99 和 A9s 還能不能平跟？',explains:['moved-field-nines-open','moved-field-low-ace'],
        paragraphs:[
          '前面大盲只有 4bb 的那桌，LJ 有 22bb。拿 99 面對 UTG 開到 2bb，幾乎都平跟，推比跟少約 0.10bb。對 UTG+1 開到 2bb，卻有約 96% 推。這家只有 18bb，單挑最多打 18bb，99 推和平跟其實只差 0.006bb。',
          '另一桌 UTG+1 有 14bb，開到 2bb，CO 有 17bb。A5s 約 85% 推，A9s 幾乎都跟。A5s 推比平跟只多賺 0.002bb，A9s 平跟卻比推多賺約 0.07bb。',
          '兩手都擋到一張 A。對手的 A6s、A7s、A8s 仍有九組會開到 2bb。只對這九組，A9s 約有 66.6% 勝率，A5s 卻只有 40.0%。想保留這些弱 A 一起看翻牌，先確認自己中 A 時誰贏踢腳。'
        ],chart:figure('moved-field-low-ace',4,'CO 和 BTN 兩個位置，A5s 推和平跟都很接近，A9s 則都更想平跟。')}
    ],
    rule:'對手推的金額相同，先看他在這個尺寸放進多少牌，再分開數會壓住自己的牌和有利的對抗。最後確認身後是否還有人能跟。只算單挑時夠跟的牌，算進身後玩家的回應可能就得棄牌。'
  }
]);
