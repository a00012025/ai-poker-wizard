import {evidence} from './evidence.js';

const start='hj3-Ks7d2h-X-vs-R3p8-vs-R11p3-C-9c';
export const hijackRaised=[{
  id:'raised-turn-jack-ten',unit:'core-turn-xrc',sources:['raised-turn-aces','raised-turn-hijack'],
  title:'3bet pot 再過牌加注，K729 只剩三分之一池，雙卡順有八張就能跟嗎？',
  replayFrom:start,focus:'JTs',holding:'JdTd',
  intro:'30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 K♠️7🔷2❤️，HJ 過牌，BTN 打 3.8bb，HJ 加到 11.3bb，BTN 跟。轉 9☘️，底池 37.7bb，雙方都剩 12.4bb。拿 J🔷T🔷 先看自己繼續下注 3.75bb 會留下哪些牌，再看過牌遇到全下，怎麼補足八張 outs 還不夠的那一點勝率。',
  sections:[
    {title:'翻牌有後門同花，轉牌卻靠 Q 和 8 繼續',paragraphs:[
      'HJ 的 J🔷T🔷、J❤️T❤️、J♠️T♠️ 面對 3.8bb，各有約一半會加到 11.3bb。只有 J☘️T☘️ 不到 2%。前三手可以連出兩張同花，梅花在翻牌一張都沒有。這是第一個會改變轉牌詐唬組成的地方。',
      '轉牌 9☘️，三組後門同花全部落空。現在出 Q 可以用 9、T、J、Q、K 成順，出 8 可以用 7、8、9、T、J 成順。HJ 約一半過牌，另一半大多打 3.75bb。拿 J🔷T🔷 就有約 62% 打這個尺寸。',
      '如果打 3.75bb 被推，HJ 要補 8.65bb 爭 62.5bb，需要約 14% equity。JT 對推回來的範圍還有約 19%。換成 6🔷5🔷，只剩 8 能補順，對全下約 9%。同樣可以先打，遇到加注的準備不一樣。',
    ],chart:evidence('raised-turn-jack-ten',0,'HJ 在翻牌過牌後，四種 JTs 如何回應 3.8bb？','翻牌的三個花色，決定轉牌會碰到哪些 JT。只有梅花組合少走這條路。'),
    range:{label:'HJ 轉牌先行動，對照 JTs、65s 和一對 7',ids:[start],labels:['HJ 先行動'],hand:'JTs',after:1}},
    {title:'面對十分之一池，BTN 的 A6 還能跟哪一批牌？',paragraphs:[
      'BTN 拿 A🔷6🔷，翻牌還能靠兩張方塊做成同花，9☘️ 讓這個機會消失。HJ 打 3.75bb，跟完底池 45.2bb。先假設直接攤牌，需要約 8.3% equity。對 K☘️Q☘️，只剩三張 A 可以贏，連這個價格都不夠。',
      '對 J🔷T🔷，反而是 A high 領先。JT 可以出 Q、8、J、T 反超，合計十四張，A6 在四十四張裡還能贏三十張。碰到 6❤️5❤️，A6 更能贏三十七張。這就是為什麼判斷 A high 能不能抓詐，要先弄清楚對手在翻牌拿哪些後門花或後門順過牌加注。',
      'A🔷6🔷 約 96% 跟注，跟注比棄牌多賺 0.28bb。推回去反而比跟少賺約 1.24bb。讓 KQ 只要再補 8.65bb，很難打掉頂對。拿 A high 已經能贏一批牌，沒必要額外冒這個風險。',
    ],range:{label:'HJ 先打 3.75bb，BTN 的 A6s、JJ 和 QQ 怎麼繼續？',ids:[start+'-vs-R3p75'],labels:['BTN 防守'],hand:'A6s',after:1}},
    {title:'HJ 過牌，BTN 拿 AA 比拿 KK 更想直接推',paragraphs:[
      '先拿 K☘️Q☘️ 當作 HJ 願意跟注的一手頂對。A🔷A☘️ 對它在 44 張裡贏 39 張，A🔷K🔷 贏 41 張，K❤️K🔷 則每張都贏。真正的問題是 BTN 拿這三手牌，各有多大機會遇到 KQ？',
      '固定 BTN 拿 AA，HJ 過牌的 KQo 還有約 4 組。換成 AK 只剩 2.7 組，拿 KK 只剩 1.3 組。自己拿走的 K 越多，對手願意拿一對 K 跟注的機會越少。',
      '對照剛才的花色，A🔷A☘️ 約六成直接推，A🔷K🔷 約兩成，K❤️K🔷 幾乎不推。KK 對大部分落後的牌也不怕免費發河牌，但有個例外。遇到 J🔷T🔷，四張 Q 和四張 8 全都能反超暗三條。慢打仍然有代價。',
    ],chart:evidence('raised-turn-aces',1,'BTN 換一手，HJ 過牌的 KQo 還剩幾組？','加注過翻牌又選擇過牌的組合已經不多，手上再多拿一張 K，能跟注的頂對減少得很快。',1),
    range:{label:'HJ 轉牌過牌，BTN 拿 AA、AKs 和 KK 想打多大？',ids:[start+'-X'],labels:['BTN 選尺寸'],hand:'AA',after:0}},
    {title:'輪到 HJ 跟注全下，除了八張補順，還能靠什麼贏？',paragraphs:[
      'BTN 只打 3.75bb，HJ 拿 6🔷5🔷 有 76% 跟注，J🔷T🔷 有 98% 跟注。現在改成 BTN 推 12.4bb，HJ 跟完底池 62.5bb，需要 19.84%。拿 J🔷T🔷 對 AA 或 AK，四張 Q、四張 8 全部都能贏，但八除以四十四只有 18.18%。其實還差一點。對 Q❤️Q☘️，其中兩張 Q 都用掉，更只剩六張。',
      '扣掉 JT，BTN 的全下約 77% 是 AA 或 AK，卻也有 A❤️T☘️。對這手牌，JT 除了八張能補順，三張 J 也可以贏。其他尚未成對的詐唬，正好能讓原本差一點的跟注回到損益兩平附近。',
      'J🔷T🔷 約 68% 跟，跟注只多賺 0.001bb，可能受收斂誤差影響。6🔷5🔷 跟注少賺約 5.44bb。換 A☘️2☘️，拿走一張 A，讓 AA 和 AK 的占比降到 67%，自己又已經領先 AJ、AT，跟注反而多賺 2.46bb。',
    ],range:{label:'HJ 過牌後，兩手聽順面對小注和全下差多少？',ids:[start+'-X-vs-R3p75',start+'-X-vs-RAI'],labels:['打 3.75bb','推 12.4bb'],index:1,hand:'JTs',after:0},
    chart:evidence('raised-turn-jack-ten',3,'跟完這一注，相對棄牌能多拿多少？','同樣在翻牌加注，雙卡順、卡順、一對 7 和底對，碰到詐唬時的勝率很不一樣。',2)},
  ],
  rule:'剩三分之一池，看起來什麼聽牌都好跟。先把跟注門檻乘上 44，這裡約要拿到 8.7 張。八張補順還差一點，就得確認對手有沒有推一些讓你中一對也能贏的牌。若還要再打河牌，這套算法只能當起點。',
}];
