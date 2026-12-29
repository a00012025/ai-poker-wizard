import {percent,versus} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {moved,seat,compare,push,raise,extra,jamRate,raiseRate,duels} from './single-moved-evidence.js';

const twelve=[seat(8084,'UTG'),seat(8080,'UTG+1'),seat(8055,'LJ'),seat(7902,'BTN')];
const queenJack=moved('queen-jack','QhJs',[twelve[2],twelve[0],twelve[1],twelve[3]],['12bb','開池','T9s','KTo'],{
  title:'LJ 只剩 12bb，QJo 開到 2bb，T9s 怎麼直接推？',
  intro:'前兩家棄牌，你在 LJ 拿 Q❤️J♠️，剩 12bb。身後五家依序有 18、13、11、19、16bb。除了 BTN 少你 1bb，其他人都能跟滿。你常拿這手開到 2bb。要是有人問你，這樣開和棄牌差多少，你會猜多少？',
  question:'一手超過九成開到 2bb 的牌，完全不玩會不會很虧？',
  feedback:'少賺約 0.00023bb，連千分之一個大盲都不到。這次更該小心的是把 QJo 和 T9s 一起推，或一起棄掉。',
  sections:[
    step('從 LJ 往前找，QJo 是從哪裡開始能開的？',[
      '四桌都拿 12bb。先看 UTG 與 UTG+1，兩桌是同一批籌碼換位。第一桌你在 UTG，兩盲只有 4bb 和 6bb。第二桌先由 6bb 的 UTG 棄牌，兩盲卻有 8bb 和 16bb。',
      'QJo 從幾乎打平、直接棄牌，變成約 69% 開到 2bb，但兩桌開池的收益只差 0.00176bb。到 LJ，開到 2bb 的比例再提高到約 91%，EV 卻沒跟著提高。'
    ],'QJo 開到 2bb，比棄牌多賺多少',()=>compare(twelve,['QJo'],raise),
    'BTN 面對 18bb 和 53bb 的兩盲，開到 2bb 仍能多賺約 0.477bb。這桌的 QJo 一定值得參與。'),
    step('最想開到 2bb 的位置，反而不推',[
      'LJ 拿 QJo 推 12bb，會比棄牌少賺 0.019bb。把 J 換成 T、Q 換成 K，KTo 開到 2bb 也接近打平，推卻少賺約 0.107bb。',
      '到了 BTN，QJo 和 KTo 都改成每次推。盲位都能跟滿 12bb，風險沒有打折，卻只剩兩個人可以拿較好的牌反擊。而且你開到 2bb 還得考慮兩盲翻前再加注的可能。'
    ],'同一手 QJo，推 12bb 相對棄牌的 EV',()=>compare(twelve,['QJo'],push),
    'BTN 推比開到 2bb 再多賺約 0.049bb。先比較兩個可行的尺寸，別只看開池賺不賺。'),
    step('把 T9s 放到同一張桌',[
      'T9s 在 UTG+1 已經可以混合開到 2bb 和棄牌，推仍少賺約 0.005bb。到了 LJ，開到 2bb 多賺約 0.054bb，推卻多賺約 0.094bb。',
      '假設坐你左邊的 HJ 拿 AQo。他的 Q 擋掉你的三組 QJo，剩九組。九組乘上 90.89%，約有 8.18 組 QJo 會開到 2bb，沒有一組會推。你原本的四組 T9s 則全都能推。'
    ],'T9s 直接全下，比棄牌多賺多少',()=>compare(twelve,['T9s'],push),
    '站到 HJ 看，LJ 推 12bb，AQo 再也遇不到剛才那批 QJo。'),
    step('真遇到 AQo，少了那張 Q 反而好',[
      '假設 HJ 跟注全下，其他四家都棄牌。比較每對不同手牌 25 萬次單挑模擬的權益，平手各分一半，先忽略前後棄牌的資訊。',
      '對 AQo，QJo 中 Q 可能再輸一張踢腳，T9s 卻有兩個點數都沒跟對方重疊。對 AJo 也類似，T9s 都能保留四成左右。換成 A9o，這回輪到 T9s 被壓制。'
    ],'只看單挑攤牌，哪一手遇到對方的 A 比較吃虧？',()=>duels(['QJo','T9s'],['AQo','AJo','A9o']),
    '這是三個假設對手，沒有把 A9o 算成 HJ 一定願意跟的牌。','%'),
    step('再拿一手介於兩者之間的 Q9s',[
      '剩下那張 Q 與 AQo 重疊，但多了同花的機會。LJ 的 Q9s 約六成推、四成開到 2bb。這個比例要練到多準？',
      '這兩種打法只差 0.00009bb，和 UTG+1 一樣，兩個尺寸的收益非常接近。你該先修的是 UTG 的 Q9s 硬推、或 BTN 的 Q9s 白白棄牌。'
    ],'Q9s 推 12bb，比開到 2bb 多賺多少',()=>compare(twelve,['Q9s'],extra),
    'LJ 的兩個動作都比棄牌多賺約 0.04bb。這裡可以兩種尺寸都用。'),
  ],
  transfer:'回到 LJ，你把 QJo 和 T9s 全改成只開到 2bb。哪一手損失比較大？',
  resolution:'T9s 會少賺約 0.040bb。QJo 本來就主要這樣開。反過來，全改成推會讓 QJo 少賺約 0.019bb。',
  rule:'同花連張和 offsuit broadway 先看會被誰壓制，再看兩個尺寸差多少。別用開到 2bb 的頻率替全下排強弱。',
});

const aces=[seat(8034,'UTG'),seat(8040,'LJ'),seat(8064,'CO')];
const nearby=[seat(8055,'UTG+1'),seat(7986,'UTG+1'),seat(7885,'LJ')];
const lowAce=moved('low-ace','Ad2d',[aces[1],aces[0],aces[2],...nearby],['13bb','14bb','A5s','AJs'],{
  title:'LJ 拿 A2s 只開 2bb，AJs 直接推。移到 CO 怎麼剛好相反？',
  intro:'你在 LJ 拿 A🔷2🔷，13bb，前面兩家已經棄牌。左邊三家都有 17bb 以上，兩盲卻只剩 7bb 和 9bb。這次開到 2bb，遇到有人再加注，還有 11bb 可以決定。拿同花 AJ 呢？',
  question:'同一桌，AJs 推 13bb 比開到 2bb 多賺約 0.047bb。若少兩家能跟，這個優勢會更大嗎？',
  feedback:'換到 CO 那桌，AJs 推的總收益確實提高，開到 2bb 卻增加得更多。原本不想推的 A2s，反而最值得改成全下。',
  sections:[
    step('先把 A2s 從棄牌堆裡找回來',[
      '先移到 UTG，還是 13bb。後面有 9bb 的 HJ、11bb 的 CO 和 7bb 的 BTN，兩盲則是 19bb、23bb。這麼多對手跟不滿，你會開到 2bb 嗎？',
      'UTG 拿 A2s 還是虧約 0.052bb。回 LJ，已經沒了前面兩家，兩盲也換成短碼，這手才勉強開得起。再移到 CO，後面三人分別有 11、30、14bb，開到 2bb 的收益高出一截。'
    ],'你有 13bb，A2s 開到 2bb 相對棄牌的 EV',()=>compare(aces,['A2s'],raise),
    '三桌都是拿到這手牌才做比較。從 LJ 到 CO，開到 2bb 多賺了約 0.334bb。'),
    step('同一手全下，也開始有利可圖',[
      '看 LJ。你推 13bb，只比棄牌多賺 0.00046bb，和開到 2bb 差不到 0.003bb。到了 CO，兩盲都能跟滿，反而直接推更好。',
      '你坐 CO，若只有 BTN 拿 A9o 跟，他的 11bb 和你的 11bb 加上兩盲與前注，底池有 24.5bb。你有 2bb 退回。若只有大盲拿 A9o 跟，他能跟滿，底池是 27.5bb。對方的牌沒換，你輸掉底池卻要再少 2bb。'
    ],'同一手 A2s 改成推 13bb，與棄牌比',()=>compare(aces,['A2s'],push),
    'CO 推比開到 2bb 多賺約 0.082bb。兩個 A9o 的例子只比較被跟的代價。'),
    step('AJs 多了一條開到 2bb 的好處',[
      '若讓 A9o 進來，AJs 中 A 有機會向同中頂對、踢腳較小的牌拿價值。A2s 碰到同一手，中了 A 還可能輸更多。對 A9o 單挑，AJs 約有 74% 權益，A2s 只有約 36%。',
      'LJ 拿 AJs 推比開多賺 0.047bb。換 CO，推從賺約 1.678bb 提升到 2.506bb，開到 2bb 卻從 1.631bb 提升到 2.514bb。現在留後手的打法領先約 0.008bb。'
    ],'AJs 推 13bb，比開到 2bb 多賺多少',()=>compare(aces,['AJs'],extra),
    '這是全桌的合計結果。A9o 的單挑例子說明留下弱 A 的價值，沒有指定對手在哪個尺寸跟。'),
    step('LJ 多 1bb，就能推 A2s 嗎？',[
      '另外三桌，你坐 UTG+1 有 14 或 13bb，或坐 LJ 有 14bb。最後一桌的兩盲都有 19bb 以上，身後五家全能跟滿。',
      '兩桌 UTG+1 都棄。LJ 有約 44% 開到 2bb，開池比棄牌多賺不到 0.001bb。推卻少賺約 0.068bb。和 13bb 的 LJ 一比，該小心的是全下的代價，兩個開到 2bb 的結果其實都在邊界。'
    ],'另外三桌，A2s 開到 2bb 比棄牌多賺多少',()=>compare(nearby,['A2s'],raise),
    '碼量和後面的人都變了。用同一座位比較有助辨認邊界，無法把差額全歸給多出的 1bb。'),
    step('先練 A5s，才知道 A2s 難在哪裡',[
      'A2s 和 A5s 都會擋一張 A，也都可能拿兩張底牌湊成 A 到 5 的順子。拿 A5s，桌上若來 2☘️3♠️4❤️8☘️J🔷，你能用兩張底牌做成順子。拿 A2s，桌上同一張 2 卻只湊到一對。',
      '三桌 A5s 開到 2bb 都有明顯正收益。如果你想從 A5s 往下練，先把 UTG+1 的 A4s、A3s 拿來比較，比把所有同花小 A 當成同一手更準。'
    ],'只改踢腳，同三桌 A5s 開到 2bb 的 EV',()=>compare(nearby,['A5s'],raise),
    '14bb 的 LJ，開到 2bb 多賺約 0.127bb，推也多賺約 0.115bb。A5s 的兩種尺寸都贏過棄牌。'),
  ],
  transfer:'UTG+1，14bb，A4s 降成 A3s，開到 2bb 的收益變多少？',
  resolution:'從賺約 0.008bb 變成虧約 0.013bb。13bb 的另一桌 UTG+1，A3s 又和棄牌幾乎打平。不要把前一桌的棄牌邊界搬到所有位置。',
  rule:'A2s 和 AJs 都能擋強 A。拿 AJs 要多問一句，值不值得讓較弱的 A 便宜進來？最後用開到 2bb 和推的差額驗證。',
});

const front=[
  seat(8055,'UTG','UTG 對 BB 16'),seat(7962,'UTG','UTG 對 BB 34'),
  seat(8034,'UTG+1','UTG+1 對 BB 23'),seat(7928,'UTG+1','UTG+1 對 BB 44'),
];
const jacks=[
  seat(7938,'LJ','16 對 BB 12'),seat(7928,'LJ','16 對 BB 44'),seat(8064,'LJ','17 對 BB 14'),
  seat(7815,'LJ','15 對 BB 20'),seat(8084,'LJ','18 對 BB 6'),
];
const kingJack=moved('king-jack','KsJs',[front[2],front[3],front[0],front[1],...jacks],['17bb','開池','QJs','JTs'],{
  title:'同樣 UTG+1 拿 KJs，一桌四次推三次，一桌幾乎不推，哪裡比較容易打錯？',
  intro:'UTG 棄牌，你拿 K♠️J♠️，17bb。LJ 有 21bb，HJ、CO、BTN 是 9、11、7bb，兩盲各有 19bb 和 23bb。這桌 KJs 約 76% 推。你如果每次都只開到 2bb，會損失多少？',
  question:'另一桌你也有 17bb，身後最短的變成 9bb 的 BTN，兩盲有 21bb 和 44bb。這桌照第一桌的比例推，會損失一樣多嗎？',
  feedback:'第一桌兩種動作只差 0.00007bb。第二桌拿 KJs 每次錯推，會少賺約 0.043bb。練習時先分清楚哪一桌不該推，會比硬背第一桌要推幾次更有用。',
  sections:[
    step('先從整個前位看 KJs',[
      '換一桌，你在 UTG+1 仍有 17bb，後面最短的是 BTN 的 9bb，兩盲變成 21bb 和 44bb。再找兩桌同樣有 17bb 的 UTG 來比較。四桌都能棄牌、開到 2bb 或推 17bb，圖裡用大盲的碼量區分各桌。',
      'UTG 面對 16bb 大盲，你手上的 KJs 約 36% 推，可是這個位置所有牌合計只推 0.33%。同花 KJ 四種花色搭配乘上約 36%，已經占了約 1.44 組。'
    ],'你有 17bb，拿到 KJs 直接推的頻率',()=>compare(front,['KJs'],jamRate),
    '同一桌的 36% 以 KJs 為分母，0.33% 則以 UTG 整個位置為分母。','%','jam'),
    step('用一個簡化打法，算自己損失多少',[
      '若你堅持 KJs 每次都開到 2bb，第一桌和第三桌分別只少賺 0.00015bb 和 0.00007bb。另兩桌開到 2bb 已經領先，尤其是 UTG 面對 34bb 大盲那桌。',
      '反過來，每桌都照開場的比例推四次裡的三次。UTG 那桌三次各少賺 0.09328bb，平均每次拿到 KJs 就少賺約 0.070bb。這裡固定其他人照原解打，沒有算對手察覺你改變策略之後的調整。'
    ],'KJs 推 17bb 比開到 2bb 多賺多少',()=>compare(front,['KJs'],extra),
    '別把接近零的正數讀成必推。另一桌的負數比較值得先處理。'),
    step('再往後挪到 LJ，簡化打法開始有代價',[
      '每次前面兩家都棄牌。先比兩桌 16bb，一桌 BB 12bb，另一桌 BB 44bb。兩桌 KJs 開到 2bb 都略勝。自己換成 17bb，後面卻有 7bb 的 HJ，11bb 的 BTN，30bb 的小盲，這次推才領先。',
      '差距最大的是你有 18bb 的最後一桌。兩盲只有 4bb 和 6bb，後面最多是 16bb 的 BTN，實際只能推到 16bb。對照另外兩桌 16bb，這次你仍可能輸掉 16bb，開到 2bb 卻少賺約 0.083bb。'
    ],'LJ 拿 KJs，推比開到 2bb 多賺多少',()=>compare(jacks,['KJs'],extra),
    '每列先寫你的碼量，再寫大盲的碼量。兩邊的單位都是 bb。自己最短的 15bb 那桌，反而開到 2bb 最有優勢。'),
    step('把 K 換成 Q，能沿用嗎？',[
      '15bb 的 LJ，身後五家至少都有 20bb，兩種 suited broadway 都留在 2bb。到了你有 18bb 的那桌，五家只剩 14、2、16、4、6bb，兩種牌都推到 16bb。',
      '試著再降成 JTs。這次在 18bb 那桌，全下反而少賺約 0.004bb，只有約 5.5% 推。15bb 那桌卻推到約 71%，只是兩種尺寸僅差 0.00002bb。前兩手的規律到了第三手就不穩。'
    ],'LJ 拿 QJs 推，比開到 2bb 多賺多少',()=>compare(jacks,['QJs'],extra),
    'KJs 和 QJs 在五桌的差額方向都相同。JTs 則要重看。'),
    step('對手拿 AQo，最想碰到哪批全下？',[
      '假設 HJ 拿 AQo 看見你推。先扣掉 AQo 會擋掉的組合，將你每種牌的剩餘組數乘上全下頻率。15bb 那桌大約只剩 22.31 組，另外兩桌都有約 92 組。',
      '少到 22 組，對方反而比較喜歡。像 AQo 較怕的 AKo，在 18bb 那桌約有五組會推，15bb 那桌連一組也不到。再加上 HJ 在 15bb 那桌能跟滿，在你有 18bb 那桌只剩 14bb 也不能跟滿。權益和跟注的價格得分開算。',
      '以 LJ 有 18bb 那桌來算。LJ 加到 16bb，HJ 只有 14bb。假設只有 HJ 跟注，沒被跟到的 2bb 退回。兩家各放 14bb，加兩盲和前注共 30.5bb，HJ 需要約 45.9% equity。坐在 HJ 做決定時，身後還有四家，這個數字只適用於最後形成單挑的情況。'
    ],'假設只有 HJ 拿 AQo 跟注，他對 LJ 全下範圍的單挑權益',()=>compare(jacks.slice(2),[],s=>percent(versus(s.id,'AQo',s.jam).eq)),
    '每對不同手牌模擬 25 萬次，平手均分。只看兩家底牌，未計前兩家和後面各家棄牌的資訊，沒有推定 HJ 一定會跟。','%'),
  ],
  transfer:'最後一桌你推到 16bb，若只有 14bb 的 HJ 跟，他的單挑價格是多少？',
  resolution:'你有 2bb 退回，雙方各放 14bb，另有兩盲與前注 2.5bb。HJ 用 14bb 爭 30.5bb，約需 45.9% 權益。做決定時後面還有四家，這只是單挑試算。',
  rule:'先算簡化打法的代價，再練混合。想把同一套打法帶到另一桌，至少先確認誰能跟滿、誰只能跟一小部分。',
});

export const middleOpeners=[queenJack,lowAce,kingJack];
