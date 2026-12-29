import {unit,grid,figure} from './evidence.js';
import {chart} from '../../lesson-chart.js';

// src/study/button_three.cpp, 2M deals per entry, seed 2026122907 + 4*i + 2*j.
// Hold AsKd, AsKs or AsAd. Weight BB by its jam, LJ by reach × fold/call
// after UTG calls. Slot 1 is BB, slot 2 is LJ. Keep LJ's cards dead on a fold.
const threeWayShares=[['AKo',.41456275,.1314264167],['AKs',.443952,.1794815],['AA',.8352535,.65708575]];

export const coldResponses=unit('core-threebet',[
  {
    id:'cold-call-ace-king',sources:'cold-call-sixes cold-late-queen cold-forty-jacks cold-forty-sixes cold-forty-queen',
    title:'30 到 40bb 遇到冷 4b 全下，開池者要棄的 AK 和 JJ，3bet 的人可以跟嗎？',
    intro:'30bb，UTG 開到 2.1bb，LJ 加到 6.3bb，大盲推。UTG 拿 A♠️K🔷 跟注少賺約 1bb。UTG 一棄，輪到 LJ 拿同一手 AKo，跟注卻多賺約 3.3bb。先從兩個人的價格看起，再來看大盲推了哪些牌。',
    focus:'AKo',holding:'AsKd',
    sections:[
      {title:'同一個全下，UTG 有兩件事比 LJ 吃虧',paragraphs:[
        'UTG 要再放 27.9bb，LJ 棄牌的話，最後底池 67.8bb，打平需要約 41.2% equity。UTG 棄牌，換 LJ 跟，只要再放 23.7bb 爭 63.6bb，門檻降到約 37.3%。',
        '更容易漏掉的是，UTG 決定時還不知道能不能單挑。只看大盲的全下範圍，AKo 估計有 43% equity。拿 43% 乘上 67.8bb 再扣 27.9bb，看起來跟注還能賺 1.25bb。這筆帳卻是直接假設 LJ 一定棄牌。',
        '完整解裡 UTG 拿 AKo 每次都棄，換成 AKs 跟注卻多賺約 1.22bb。兩手都能擋掉一半 AA 和 KK，但碰上 QQ，AKs 有約 46% equity，AKo 只有約 43%。接近門檻時，這一點同花的優勢就很有用。'
      ],range:grid('大盲推 30bb，先看 UTG，再看 UTG 棄牌後的 LJ','AKo',{'UTG':'br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI','LJ':'br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI-F'},1),
        chart:figure('cold-call-ace-king',2,'UTG 的跟注 EV 已經把 LJ 還能跟進來算進去。單挑 equity 只能當作第一步估計。',2)},
      {title:'UTG 一跟，連 LJ 的 QQ 都要棄牌',paragraphs:[
        'LJ 拿 QQ，UTG 棄牌時，跟注多賺 9.73bb。UTG 跟了，LJ 只要再補 23.7bb 爭 91.5bb，價格好得多，跟注卻要虧 2.37bb。因為 UTG 的跟注範圍已經窄到只剩 QQ 以上、AKs 和少量 JJ。LJ 連 QQ 都棄牌，只跟 AA 和 KK。',
        '圖上 LJ 的整體跟注率是 14.5%。回到 UTG，假設你拿 A♠️K🔷 跟，其他人照原解打。你剛好讓 LJ 的 AA、KK 各少一半。再把大盲推的組合也算進去，LJ 約有 8.79% 會跟。看起來不常發生，但三家攤牌時，你分得到多少？',
        '把大盲和 LJ 的手牌一起抽，排除撞牌，分開模擬兩種結果。LJ 棄牌時，AKo 平均分到約 41.5%，跟注只賺約 0.2bb。LJ 跟進來時只剩約 13.1%，跟注平均虧近 16bb。偶爾一次三家打光，就足以讓這手跟注變成虧損。',
        '換成 AKs，單挑就多賺了將近 2bb，三家打光時也少虧約 4.4bb。拿 AA，三家打光反而比單挑多賺約 3.5bb。雖然勝率從約 84% 掉到 66%，LJ 多放的 23.7bb 足以補回差額，這次很希望他跟注。'
      ],range:grid('大盲全下，固定 LJ 拿 QQ，比較 UTG 棄牌和跟注後的決定','QQ',{'UTG 棄牌':'br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI-F','UTG 跟注':'course-cold30-utg-call-lj'}),
        chart:chart('UTG 補 27.9bb 跟注，LJ 棄牌或跟注後的平均淨收益',()=>threeWayShares.flatMap(([h,hu,three])=>[
          [h+' 單挑',+(67.8*hu-27.9).toFixed(2)],[h+' 三家',+(91.5*three-27.9).toFixed(2)]
        ]),'每種情況各模擬 200 萬次，未計另外五家的棄牌資訊。單挑和三家打光的機率不同，不能各算一半。',null,'bb',2)},
      {title:'第三家離大盲越近，跟注一定越便宜嗎？',explains:['cold-late-queen'],paragraphs:[
        '回到 30bb，UTG 開、LJ 加到 6.3bb。改成 HJ 全下，兩盲和 UTG 都棄。LJ 還是補 23.7bb，這次大盲留下的 1bb 也在底池，打平只要約 36.7%。可是真正比較便宜的這一桌，LJ 拿 TT 只跟約 5%。對大盲推才是每次跟。',
        '換到 LJ 開、CO 加到 6.3bb，其他人都棄到只剩 CO 和推的那一家。CO 拿 AQo 面對 BTN 推，估計只有約 34.5% equity。面對大盲推，估計有約 37.5%。大盲拿 AQo 自己也會推，扣掉你的牌還有約 5.4 組能和你平分。'
      ],chart:figure('cold-late-queen',4,'LJ 先決定，兩次都要棄 AQo。等 LJ 棄了，CO 對大盲推才剛好接近能跟，0.009bb 要留意收斂誤差。',1)},
      {title:'40bb 拿 JJ，先找誰會推更小的口袋對',paragraphs:[
        'LJ 開到 2.3bb，CO 加到 6.9bb。BTN 推 40bb，LJ 拿 JJ 跟注少賺約 0.05bb。換成小盲推，跟注多賺約 0.26bb。小盲除了推更多 AA，也會推約 1.89 組 66，TT 則從 BTN 的 3.12 組增到約 3.75 組。',
        '兩桌都在邊界附近，別把 LJ 的頻率差看得太重。真正相差好幾個大盲的是 CO。LJ 棄牌，CO 的 JJ 跟 BTN 多賺約 5.86bb，跟小盲多賺約 6.10bb。原本 3bet 的人在這桌已經放了 6.9bb，跟完確定單挑。'
      ],range:grid('面對同一個 6.9bb，誰會拿 66 和 TT 推？','66',{'BTN':'br-d40-LJ-CO-2-R6.9','小盲':'br-d40-LJ-CO-2-R6.9-F'}),
        chart:figure('cold-forty-jacks',3,'開池的 LJ 應該花時間想 JJ 能不能跟。換成 CO，就優先往下找更小的對子。',1)},
      {title:'口袋對的邊界很窄，先算有幾組會遇到這次全下',paragraphs:[
        'CO 的 66 對 BTN 推每次都跟，77 約一半跟，88 很少跟，99 都棄。看起來很反直覺。回到第一次做決定，CO 拿 66 只有 2% 加到 6.9bb，六組只留下 0.12 組。88 卻會留下約 1.86 組。',
        '再看 BTN 的全下範圍，口袋對從 TT 開始。66 和 99 遇到這些對子都落後，對上 AKo 又都有約 55% equity。估算兩手對整段全下的 equity 都接近 39%。完整解裡一手跟多賺 0.09bb，另一手跟少賺 0.09bb。實戰可以先從 TT 往上看，找出能穩定跟注全下的對子。'
      ],chart:figure('cold-forty-sixes',4,'換成小盲推，66 跟一次少賺超過 1bb。小盲和 BTN 的全下範圍不能混用。',1)},
      {title:'拿 AQs，改找 AJs 和 KQs',explains:['cold-forty-queen'],paragraphs:[
        'CO 拿 AQs，BTN 不推 AJs 和 KQs。小盲會推約 0.86 組 KQs。大盲把這兩手合起來，扣掉你的 A 和 Q，還有約 5.25 組。跟注門檻從約 39.0% 略升到 39.5%，但多出這些踢腳輸你的牌，跟注從少賺約 0.59bb 變成多賺 2.55bb。',
        '回到 LJ 先決定，對同一個大盲的全下，AQs 跟注卻要虧約 2.72bb。LJ 得補 37.7bb，還沒辦法確定單挑。先只扣掉你手上的 AQs，CO 仍有三組 AKs 會跟進來。',
        '那 AKo 呢？LJ 棄牌，CO 拿 AKo 每次都跟。LJ 跟注，CO 的 AKo 再跟就得多虧約 4.13bb，每次都棄牌。這也解釋了為什麼同一桌要把先後順序分清楚，輪到 CO 時他已經知道 LJ 的決定，LJ 卻還得考慮 CO 可能拿強牌跟進來。'
      ],chart:figure('cold-forty-queen',3,'固定 LJ 已經棄牌。輪到 CO，面對最貴的那次全下，AQs 反而最想跟。'),
        range:grid('大盲推 40bb，LJ 的決定如何影響 CO 的 AK？','AKo',{'LJ 棄牌':'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-RAI-F','LJ 跟注':'after40-LJ-BB-paid-CO'},1)},
    ],
    rule:'有人冷推，先把開池者和 3bet 的人分開。還要補多少，跟完能不能確定單挑？價格算完，再看推的人有沒有比你小的口袋對，或會被你主導的高牌。這兩件事經常比省下半個盲注更重要。'
  },
  {
    id:'cold-forty-deuces',sources:'cold-forty-kicker cold-queens-fifty cold-fifty-jacks cold-fifty-sixes',
    title:'BTN 冷跟或冷 4b，兩家都還有籌碼時，哪一對值得看翻牌？',
    intro:'40bb，LJ 開到 2.3bb，CO 加到 6.9bb，BTN 平跟，兩盲棄牌。LJ 拿 2♠️2🔷 補 4.6bb，跟注多賺約 1.36bb。換成 99 只多賺約 0.59bb。牌力明明差這麼多，為什麼 22 在這裡反而更值錢？',
    focus:'22',holding:'2s2d',
    sections:[
      {title:'補 4.6bb 看翻牌，哪一家的牌最容易用到你的點數？',paragraphs:[
        'LJ 跟完，底池 23.2bb，三家各剩 33.1bb。CO 的 3bet 和 BTN 的冷跟，兩邊都沒有帶 2 的牌。先只扣掉你們三家的六張牌，剩下 46 張裡還有兩張 2。翻牌至少一張 2 的機會約 12.75%。',
        '換成 99，兩家都可能拿到 9。把兩家的手牌配對，按加注和平跟的頻率算，大約 92% 的時候兩張 9 都還在，約 7% 只剩一張。翻牌至少一張 9 的機會降到約 12.18%。',
        '這是小對子的一個好處，但光靠這點還不夠。33 和 22 的估計中牌率相同，平跟 EV 仍差約 0.18bb。遇到 9❤️7🔷3☘️，TT 沒中暗三條也還是超對。要比較整體收益，沒中時能贏什麼也很重要。'
      ],range:grid('LJ 先看 CO 的 3bet，再看 BTN 的冷跟，誰會拿 99？','99',{'CO 對 2.3bb':'d40-LJ-CO-2','BTN 對 6.9bb':'br-d40-LJ-CO-2-R6.9'}),
        chart:figure('cold-forty-deuces',0,'只算已經開池、現在能補 4.6bb 的部分。LJ 的 22 約 54% 開池，不能把這次跟注的收益套到第一次決定。',1)},
      {title:'拿同花 A 留下來一起看翻牌，誰的踢腳最麻煩？',explains:['cold-forty-kicker'],paragraphs:[
        'BTN 有四組 AJs 全部冷跟，還有約 2.12 組 AQs。CO 則把 AJs 放在平跟，3bet 裡有約 6.36 組 AJo，AK 合計約十一組。兩個人的牌型分工不一樣。',
        'LJ 拿 ATs，對面至少一家拿更大踢腳 Ax 的機會估計約 48%。換成 AJs 降到 25%，AQs 只剩約 12%。這樣看就容易理解，AQs 平跟比棄牌多賺約 1.97bb，AJs 只多賺約 0.72bb。',
        '所以 AJs 推約 88%，AQs 只推約 31%。AQs 推的 EV 比 AJs 高，平跟卻比推還多賺 0.014bb。兩個選項非常接近，頻率可能受收斂誤差影響。'
      ],chart:figure('cold-forty-kicker',5,'AJs 推比平跟多賺 0.12bb，AQs 幾乎打平。這兩手都值得繼續。',1)},
      {title:'加深到 50bb，BTN 改成加到 15bb，先看看 AA',paragraphs:[
        'LJ 和 CO 還是開到 2.3bb、加到 6.9bb。BTN 拿 AA 約有 5.34 組加到 15bb，QQ 卻一組都不放進去。AA 推比加到 15bb 少賺約 1bb，平跟卻只差 0.007bb。',
        '為什麼 AA 願意加到 15bb？兩盲棄牌以後，扣掉你手上兩張 A，LJ 還有約 5.92 組 AKo 會直接推回來。就算 LJ 棄牌，CO 也有約 3.40 組 AKo 和 4.12 組 JJ 會推。AA 想讓這些牌主動把籌碼打進來。',
        '換成 QQ，遇到 AKo 還要讓對方拿到約 43% equity，打光的優勢就小很多。QQ 雖然有約 94% 直接全下，推比加到 15bb 也只多賺約 0.04bb。'
      ],range:grid('50bb 的 BTN 和兩盲，誰會拿 QQ 做較小的冷 4b？','QQ',{'BTN 加到 15bb':'br-d50-LJ-CO-2-R6.9','小盲加到 16bb':'br-d50-LJ-CO-2-R6.9-F','大盲加到 16bb':'br-d50-LJ-CO-2-R6.9-F-F'}),
        chart:figure('cold-queens-fifty',3,'固定 BTN，正數是加到 15bb 比直接推好。別把 AA 的差距套在 KK 和 QQ 上。',1)},
      {title:'BTN 改推 50bb，少了誰的 AKo？',paragraphs:[
        '兩盲棄牌，BTN 拿 AA。LJ 的 AKo 現在要補 47.7bb，後面還有 CO，六組只剩約 1.14 組跟注。對照剛才加到 15bb，有 5.92 組會主動推。AA 讓對手有機會再加注，反而更容易跟 AKo 打光。',
        'LJ 棄牌後，CO 只要補 43.1bb 就能單挑。原先用來 3bet 的 7.2 組 AKo 全跟，扣掉 BTN 的兩張 A 還有 3.6 組。只看 AKo，直接推會少拿到 LJ 的價值，對 CO 卻沒有這個問題。',
        '換成 BTN 拿 QQ，CO 的 ATo 遇到 15bb 就已經棄牌。99 卻願意跟到 15bb，對全下才棄牌。QQ 推能早點贏下底池，也少了向 99 拿價值的機會。'
      ],range:grid('兩盲都棄牌，換位置看 AKo 會不會跟注 BTN 的 50bb 全下','AKo',{'LJ':'course-cold50-btn-lj','LJ 棄牌後的 CO':'course-cold50-btn-co'},1)},
      {title:'輪回 LJ 和 CO，JJ 的價格差了多少？',explains:['cold-fifty-jacks'],paragraphs:[
        'LJ 要補 12.7bb，CO 還能推。這次跟注比棄牌少賺約 0.88bb，直接推更少賺約 1.34bb。換成 LJ 棄牌、CO 拿 JJ，補 8.1bb 就能確定單挑。跟注多賺約 2.12bb，推更能多賺約 3.18bb。',
        '拿 AQs 就別照抄 JJ 的做法。CO 已經加到 6.9bb 的 AQs，平跟多賺約 2.20bb，推卻只多賺約 0.28bb。面對同一個尺寸，值得繼續的牌也要再分配。'
      ],chart:figure('cold-fifty-jacks',2,'LJ 和 CO 都會在翻後先行動。最大的差別在平跟價格，以及跟完能不能確定看到翻牌。')},
      {title:'CO 的 66 靠翻出一張 6 就夠了嗎？',explains:['cold-fifty-sixes'],paragraphs:[
        '補 8.1bb，跟完底池 34.8bb，兩邊各剩 35bb。BTN 加到 15bb 的牌沒有 6，先不計已棄牌玩家的資訊，翻牌至少一張 6 的機會約 12.23%。就算每次中都再贏完 35bb，沒中就棄，平均也只有約 0.44bb，還不到完整解的 1.03bb。',
        '想像 5❤️4🔷3☘️。66 是超對加雙頭順。對手拿 AKo，轉牌來 2 他會成順，你卻能用 6 做更大的順子。這就是沒中暗三條，也能繼續拿價值的例子。'
      ],chart:figure('cold-fifty-sixes',1,'跟完只剩約一個底池。從 66 到 TT，每手跟注都有收益，不能只看中暗三條的機會。')},
    ],
    rule:'碰到冷跟或冷 4b，先找出最後再加注的人是誰。能確定看到翻牌，再估跟完的後手和沒中時的價值。口袋對看對手會不會用到你的點數，同花高牌則看兩家有多少更好的踢腳。'
  },
  {
    id:'cold-fifty-wheel',sources:'cold-fifty-tens cold-final-wheel cold-final-queen cold-final-tens',
    title:'50bb 冷 4b 到 15 或 16bb，A5s 和 TT 的全下邊界怎麼找？',
    intro:'LJ 開到 2.3bb，CO 加到 6.9bb。BTN 再加到 15bb，其他人棄牌，CO 拿 A♠️5♠️ 約八成推。換成小盲加到 16bb，CO 卻完全不推。只差一個大盲，為什麼這次連詐唬都選了不同的牌？',
    focus:'A5s',holding:'As5s',
    sections:[
      {title:'對 BTN 推，先算贏走底池和被跟注各差多少',paragraphs:[
        'CO 已經放了 6.9bb，推要再投入 43.1bb。BTN 棄牌，你直接贏走眼前 26.7bb。BTN 跟，最後底池 104.8bb，A5s 對他跟注的牌估計有 29.7% equity，平均拿回約 31.1bb。扣掉剛才投入的部分，約虧 12bb。',
        '現在只剩兩種結果。要靠贏 26.7bb 補回被跟時虧掉的 12bb，打平需要 BTN 棄牌約 12 ÷（26.7 ＋ 12），也就是 31%。',
        '扣掉你的 A 和 5，BTN 加到 15bb 的牌約 26.7 組，會棄約 8.57 組，棄牌率約 32%。只比門檻高了一點。'
      ],range:grid('CO 推到 50bb，從 BTN 和小盲的回應看哪些牌會棄','AQs',{'BTN 先加到 15bb':'br-d50-LJ-CO-2-R6.9-R15-F-F-F-RAI','小盲先加到 16bb':'br-d50-LJ-CO-2-R6.9-F-R16-F-F-RAI'},1),
        chart:figure('cold-final-wheel',2,'這次的門檻是自己推需要對手棄多少，和跟注全下需要的 equity 不同。',2)},
      {title:'小盲明明棄掉更多組，為什麼 A5s 推反而虧？',paragraphs:[
        '小盲會棄約 9.06 組，比 BTN 多約半組。可是他加到 16bb 的牌有約 31.06 組，棄牌率只剩 29.2%。A5s 被跟時一樣有約三成 equity，打平卻需要小盲棄約 30.4%。',
        '把完整解打開。CO 對 BTN，平跟和推各多賺約 0.56bb，兩者差 0.003bb，約八成推的頻率會受收斂誤差影響。對小盲，平跟多賺 0.14bb，推卻少賺約 0.39bb。這次平跟雖然多花 1bb，翻後卻有位置。',
        '換成 A4s，面對小盲 16bb，扣掉的牌和 A5s 相同，平跟卻多賺約 0.32bb，推少賺 0.59bb。擋到相同組合，不代表平跟和全下的收益相同。'
      ],chart:figure('cold-fifty-wheel',3,'每一列都拿全下和平跟比。估算只用來了解哪裡會打平，兩種行動的代價要看完整解。',1)},
      {title:'拿口袋對，先分清 99 和 JJ，TT 再看是哪一個盲位',paragraphs:[
        'LJ 棄牌，CO 面對兩盲的 16bb，都只要補 9.1bb 就確定單挑。99 推比平跟少賺超過 2bb，JJ 推卻比平跟多賺約 0.8 到 0.9bb。',
        'TT 靠近分界。對小盲，推比平跟少賺約 0.31bb。對大盲，兩者差不到 0.01bb。這兩個位置雖然都加到 16bb，選的牌有明顯差別。小盲有約 3.35 組 TT，大盲卻有約 5.74 組。'
      ],range:grid('CO 對兩盲的 16bb，從 99 到 JJ 看全下和跟注','TT',{'面對小盲':'br-d50-LJ-CO-2-R6.9-F-R16-F-F','面對大盲':'br-d50-LJ-CO-2-R6.9-F-F-R16-F'}),
        chart:figure('cold-fifty-tens',3,'這裡比較已經加到 6.9bb 的 CO。LJ 還要過 CO 這一關，不能照用這個邊界。',1)},
      {title:'大盲拿 TT 跟注全下，最大受益者是哪一手？',paragraphs:[
        '你拿兩張 T，大盲只剩一組 TT 的花色搭配。扣掉前面的行動頻率，最後約 0.96 組會跟。改拿 JJ，大盲約 5.74 組 TT 都能跟你打光。JJ 直接多出一批能主導的對局。',
        '對大盲跟注範圍，CO 的 TT 估計只有約 31% equity，JJ 卻有約 41%。兩手都要再放 43.1bb，跟到底的底池 103.8bb。JJ 被跟時平均拿回約 43bb，TT 卻只拿回約 32bb。TT 更需要靠大盲棄牌才有利。'
      ],chart:figure('cold-final-tens',3,'固定大盲跟注全下，分別扣掉 CO 的 99、TT、JJ，看大盲還有幾組 TT 能跟。')},
      {title:'轉回最後一家的視角，AQs 全跟和只跟四成，哪邊組數更多？',paragraphs:[
        '這次換你做了冷 4b，看到 CO 推。BTN 的 AQs 跟一次少賺約 0.33bb。小盲接近打平，約四成跟。大盲跟一次多賺約 0.48bb，每次都跟。',
        '小盲原本有約 2.26 組 AQs 加到 16bb，乘上約四成，還有約 0.89 組跟注。大盲只有約 0.58 組先加到這個尺寸，後面就算全跟，組數仍然比較少。從 CO 想推的角度，遇到多少 AQs，要把前後兩步連起來。'
      ],chart:figure('cold-final-queen',2,'固定起手四組 AQs，先看進到這個尺寸多少組，再看最後跟了幾組。',1)},
    ],
    rule:'手上還能平跟，先拿它和全下比較。拿 A5s 要算對方願意棄的比例，拿 JJ 要算還留了多少比自己小的對子能跟。這兩個判斷都得從對方第一次選 4bet 尺寸時算起。'
  },
  {
    id:'deep-reply-cold-tens',sources:'deep-reply-cold-wheel deep-reply-cold-king deep-reply-behind-blind deep-reply-behind-two-folds',
    title:'80 到 100bb，盲位冷 4b 的範圍怎麼組？從 TT、同花 A 一路看到 AK',
    intro:'HJ 開到 2.3bb，BTN 加到 8bb，小盲棄牌。你在大盲拿 T♠️T🔷。80bb 約六成加到 20.8bb，100bb 只剩約 36% 加到 21bb。換成 99，80bb 每次棄，100bb 卻開始偶爾加注。籌碼加深，這段對子到底該多加還是少加？',
    focus:'TT',holding:'TsTd',
    sections:[
      {title:'先確認大盲有哪些選擇，再看哪幾手接近打平',paragraphs:[
        '這組解的大盲可以棄牌、冷 4b 或全下，沒有冷跟。80bb 拿 TT 加到 20.8bb 比棄牌多 0.004bb。換成 99 少賺 0.36bb，88 少賺 0.55bb。到了 100bb，TT 和 99 加到 21bb 都只比棄牌差不到 0.01bb，88 還少賺約 0.06bb。',
        '這裡加深後比較值得記的變化，是 99 從明顯要棄變成接近打平。TT 一直在邊界，頻率很容易受收斂誤差影響。再看 BTN，原本用來 3bet 的 QQ 從六組減到約五組，JJ 從 4.38 組減到 2.4 組。對手會拿哪些牌加到 8bb 也在變。',
        '如果兩盲棄牌，換成開池的 HJ，拿 99 卻能只補 5.7bb 確定看翻牌。100bb 的 HJ 約八成平跟。看到同一手牌都很少 4bet，還要看剩下的頻率是跟還是棄。'
      ],range:grid('大盲面對 HJ 和 BTN，看 TT 到 88 的變化','TT',{'80bb':'contrast-80-HJ-BTN-BB','100bb':'contrast-100-HJ-BTN-BB'}),
        chart:figure('deep-reply-cold-tens',1,'只比大盲冷 4b 到約 21bb 和棄牌。100bb 的 99 和 TT 都已經在打平附近。',1)},
      {title:'拿一張 A，想讓兩家都棄牌，哪張踢腳適合留下？',paragraphs:[
        '100bb 的小盲拿 A5s 約 58% 加到 21bb，A4s 只有約 8%。換成 AJs 約 97% 加，AQo 反而只加約兩成。先看同花 A 的兩端，AJs 翻出一對 A 可以靠踢腳領先部分 Ax，A5s 則有最大同花和小順子的機會。',
        '但能做小順子不夠解釋全部。A5s、A4s 加注和棄牌接近打平，A3s 也能做小順子，這個動作卻比棄牌少賺約 0.10bb。A6s 更少賺約 0.13bb。實戰先從 A5s 和 A4s 考慮，別把所有同花小 A 都算進去。'
      ],range:grid('換到小盲，從 AJs 往右看哪些同花 A 會加到約 21bb','A5s',{'80bb':'contrast-80-HJ-BTN-SB','100bb':'contrast-100-HJ-BTN-SB'}),
        chart:figure('deep-reply-cold-wheel',4,'這四手都能擋到 AA 和 AK。剩下那張牌會影響翻後可打性，也會改變兩家的組合。',1)},
      {title:'讓 HJ 棄牌，還不算直接贏下底池',paragraphs:[
        '回到 100bb 的大盲。拿 TT 加到 21bb，估計 HJ 約九成會棄。再把 BTN 放進來，兩家都棄的機會只有約四成。另有約 36% 是 HJ 棄、BTN 平跟，底池 45.8bb，雙方還有 79bb。',
        '換成 AKo，同時擋到兩家的 AA 和 KK，估計兩家都棄的機會提高到約 46%。AQo 也有約 45%，但兩手面對後續加注或平跟的處境完全不同。AQo 碰到 AK 輸踢腳，AKo 卻常常有機會平分。'
      ],chart:figure('deep-reply-behind-two-folds',2,'以大盲加到 21bb 為準。把兩家的底牌逐組配對，排除撞牌後，再估兩家同時棄牌的機會。')},
      {title:'只看全下，為什麼 AKo 常推，AKs 卻不推？',paragraphs:[
        '80bb、100bb，兩盲拿 AKo 都有約四成到六成直接推，AKs 卻從不直接推。以 80bb 小盲為例，AKo 推和加到 20.9bb 都比棄牌多賺約 3.81bb。AKs 推已經多賺約 5.44bb，加到 20.9bb 還能再多賺約 0.13bb。',
        '如果只剩 BTN 跟，翻牌底池 46.1bb，各剩 59.1bb。拿 A♠️K♠️，遇到兩張黑桃就有最大同花聽牌，翻後還有機會主動下注讓對手棄牌。AKs 翻前推也能看完五張，只是少了翻後再選擇怎麼打的空間。',
        '別把這個全下尺寸沿用到 AQo。100bb 大盲拿 AQo 加到 21bb 接近打平，直接推卻少賺約 4.82bb。'
      ],chart:figure('deep-reply-cold-king',3,'固定 80bb 的小盲。AKs 即使拿去推也很賺，只是較小的加注更好。')},
      {title:'小盲先加了，輪到大盲又是另一個決定',paragraphs:[
        '100bb，小盲加到 21bb。大盲雖然能平跟，但 HJ 和 BTN 都還沒回應。整體約 97% 棄牌。拿 JJ 平跟比棄牌少賺約 0.33bb，直接推更少賺 6.61bb。',
        '同一桌大盲拿 AKo 推能多賺約 0.22bb，AKs 則多賺約 4.53bb。前面看到兩盲的 AKs 都不直接冷推，現在小盲已經做了冷 4b。底池更大，對手的範圍和大盲能選的尺寸也變了。'
      ],range:grid('這次小盲已經冷 4b，換大盲面對三家','AKo',{'80bb 對 20.9bb':'contrast-80-HJ-BTN-SB-R20p9','100bb 對 21bb':'contrast-100-HJ-BTN-SB-R21'}),
        chart:figure('deep-reply-behind-blind',4,'全下和直接棄牌比。AKs 兩桌都能推，換成 AQs 代價就很大。',1)},
    ],
    rule:'深碼考慮冷 4b，把三件事分開。兩家是否都會棄牌，被跟後哪一手能留住翻後的價值，還有人加注時能不能打光。TT 和同花小 A 常在第一個尺寸就到邊界，AK 則值得繼續比較兩個尺寸。'
  },
  {
    id:'deep-reply-behind-ace-king',sources:'deep-reply-behind-opener deep-reply-behind-sixes deep-reply-behind-queens deep-reply-behind-suited',
    title:'深碼遇到盲位冷 4b，為什麼 HJ 的 AKo 能推 100bb，卻不能跟注全下？',
    intro:'HJ 開到 2.3bb，BTN 加到 8bb，小盲棄牌。大盲再加到 21bb，HJ 拿 A♠️K🔷 約 97% 推 100bb。大盲直接全下，HJ 卻每次棄牌。這個差別如果只用「主動推可以讓對手棄牌」解釋，還會漏掉一件事。',
    focus:'AKo',holding:'AsKd',nodeIds:['contrast-100-HJ-BTN-BB-R21','contrast-100-HJ-BTN-BB-RAI','contrast-80-HJ-BTN-BB-RAI'],
    sections:[
      {title:'大盲先推，HJ 和 BTN 面對的是兩個價格',paragraphs:[
        '從 80bb 開始算。大盲推，HJ 還要補 77.7bb。就算 BTN 棄牌，最後底池 169.5bb，需要約 45.8% equity。換成 HJ 棄牌，BTN 只要補 72bb 爭 163.8bb，打平只需約 44%。',
        '先只拿大盲全下的牌和 AKo 比，估計有 47% equity，看起來兩個人都夠。可是 HJ 決定時，扣掉自己的一張 A 和一張 K，BTN 的 3bet 還有三組 AA 和三組 KK。BTN 有機會加入，就不能只算對大盲的單挑勝率。',
        '完整解裡 HJ 拿 AKo 跟注少賺約 0.62bb，BTN 在 HJ 棄牌後跟注卻多賺約 5.09bb。加深到 100bb，這兩個位置仍然是一家棄、另一家跟。換成 AKs，兩個深度的兩家都能跟。'
      ],range:grid('大盲推 80bb，先看 AKo，再沿著對角線找口袋對的邊界','AKo',{'HJ':'contrast-80-HJ-BTN-BB-RAI','HJ 棄牌後的 BTN':'contrast-80-HJ-BTN-BB-RAI-F'},1),
        chart:figure('deep-reply-behind-ace-king',4,'每一列都跟該位置現在棄牌的 EV 比。HJ 的價格比較差，還有 BTN 能跟進來。',2)},
      {title:'大盲加到 21bb，現在 HJ 面對的牌也變了',paragraphs:[
        '100bb，大盲直接推的範圍只占約 0.56%，約有 5.34 組 AKo 和 2.04 組 QQ。改成加到 21bb，除了 AA、KK，你還會看到 AQ、KQ 和 TT。這些在直接全下裡看不到的牌，正好給了你再加注的機會。',
        'HJ 拿 AKo 擋住兩家一半的 AA 和 KK。面對 21bb，平跟比棄牌多賺約 5.85bb，推則多賺 5.91bb。推是最常見的選擇，但平跟其實也有價值。最大的錯誤會是把遇到全下的棄牌直接套過來。'
      ],range:grid('切回大盲，沿著 AQ、KQ 和口袋對看兩種尺寸的差別','AQo',{'100bb 大盲面對 BTN 的 8bb':'contrast-100-HJ-BTN-BB'}),
        chart:figure('deep-reply-behind-ace-king',6,'換成 80bb 也一樣。「再推」是大盲先加到約 21bb，HJ 推回去。「跟注全下」則是大盲先推，HJ 跟注。',1)},
      {title:'看到 HJ 很少平跟，別忘記他身後還有 BTN',paragraphs:[
        '100bb 遇到大盲的 21bb，HJ 約九成棄牌，平跟不到 1%。QQ 約 86% 推，另外約 12% 平跟。跟、加到 37bb、推，三者都比棄牌多賺約 3.3bb，差距很小。',
        '往下看 KQs 和 A5s。HJ 偶爾會加到 37bb，和棄牌很接近。直接推就分別少賺約 6.44bb 和 2.54bb。看到範圍圖上有一些加注，還要看清楚是哪個尺寸。'
      ],range:grid('100bb，換到 HJ 看 QQ、KQs 和 A5s','KQs',{'HJ 面對大盲 21bb':'contrast-100-HJ-BTN-BB-R21'}),
        chart:figure('deep-reply-behind-opener',6,'KQs 偶爾加到 37bb，不代表它適合拿去推 100bb。',1)},
      {title:'HJ 棄牌，BTN 拿 JJ 還要推嗎？',paragraphs:[
        '80bb，BTN 對大盲 20.8bb 或小盲 20.9bb，拿 JJ 推和平跟的差距都在 0.02bb 以內。100bb，兩盲都加到 21bb。對大盲，BTN 的 JJ 推仍能多賺 2.83bb，但平跟多賺約 4.77bb。換成小盲，推比平跟少賺約 3.11bb。',
        '100bb，BTN 補 13bb 就能看翻牌，身後沒人能再加注，翻後又有位置。以 99 和 TT 為例，大盲加到 21bb 的範圍裡合計有三組，小盲也有 1.5 組。拿 JJ 平跟，翻牌都是低張時，還有機會向這些較弱的超對拿價值。',
        '換成 QQ，兩盲各自的 21bb 範圍都還有完整六組 JJ。多了一批能領先的大對子，推和平跟的差距就小多了。兩種深度、兩個對手，QQ 這兩個選項的差距都不到 0.03bb。'
      ],range:grid('HJ 棄牌後的 BTN，換兩個深度比較 JJ 和 QQ','JJ',{'80bb 對大盲':'contrast-80-HJ-BTN-BB-R20p8-F','100bb 對大盲':'contrast-100-HJ-BTN-BB-R21-F','100bb 對小盲':'contrast-100-HJ-BTN-SB-R21-F-F'}),
        chart:figure('deep-reply-behind-queens',2,'正數代表推較好。最明顯的變化是 100bb 的 JJ，QQ 的頻率雖有變化，EV 幾乎不變。',1)},
      {title:'BTN 再推 100bb，大盲真會拿 JJ 跟嗎？',paragraphs:[
        '大盲拿 99 都棄牌，TT 只跟約 0.67 組，JJ 卻六組都跟。BTN 拿 QQ，這六組都是價值來源。換成自己拿 JJ，對方只剩一組 JJ，打光平均各分一半。',
        'BTN 再推要多放 92bb。大盲跟注後底池 203.8bb，只看被跟注的情況，要分回約 45.1% 才能打平。用大盲加到 21bb 再跟注全下的頻率加權，扣掉自己的兩張牌，JJ 估計有 35.2% 勝率，QQ 卻有 46.4%。',
        '這也解釋了為什麼 JJ 推有利可圖，仍然比較想平跟。推能打掉 AQ、KQs，但一被跟注就很吃虧。QQ 還能向對方六組 JJ 拿價值。上面的勝率只算單挑，沒有計入 HJ 和其餘玩家棄掉的牌。'
      ],range:grid('HJ 棄牌，BTN 再推，從 99 往上找大盲會跟注的對子','JJ',{'大盲對 BTN 推 100bb':'course-cold100-btn-bb'},1)},
      {title:'同一個 BTN，A5s 和小對子怎麼取捨？',explains:['deep-reply-behind-sixes'],paragraphs:[
        '100bb，BTN 拿 A5s 面對兩盲的 21bb 都跟，分別多賺約 0.3bb。這裡能跟的是最初加到 8bb 的約 1.82 組。AQo 對小盲雖然約 85% 跟，跟和棄的 EV 卻顯示一樣。沒有位置壓力，仍然有踢腳被 AK 壓制的風險。',
        '如果大盲推的是 80bb 全下，BTN 拿 66 有約七成跟，但跟注 EV 比棄牌低約 0.13bb。66、77、88、99 這四手單挑估計 equity 都很接近 44% 的門檻，少量組合和收斂誤差都可能影響混合頻率。TT 跟注卻多賺約 1.42bb。先把值得跟的 TT 留下。'
      ],chart:figure('deep-reply-behind-sixes',2,'這次只看 80bb 大盲直接推、HJ 已棄牌的情況。先看跟注比棄牌多賺多少，再找出剛好打平的那幾手牌。',1)},
    ],
    rule:'深碼遇到冷 4b，先把直接推和仍留後手的範圍分開。決定跟注全下，確認自己能不能單挑。決定要不要推回去，除了看能打掉什麼，也要比較有位置平跟原本能賺多少。'
  },
]);
