import {unit,grid,figure} from './evidence.js';

export const facingFourbets=unit('core-threebet',[
  {
    id:'core-field-four',sources:'deep-reply-sixes deep-early-tens deep-reply-blind-pairs deep-five-return-queens',
    replayFrom:'br-d100-UTG-UTG+1-2-R8-F-F-F-F-F-F-RAI',
    title:'遇到 4bet 全下，為什麼 TT 每次都跟，QQ 卻會棄牌？',
    intro:'100bb，UTG 開到 2.3bb，UTG+1 加到 8bb，其他人都棄牌。UTG 再推 100bb。輪回 UTG+1，TT 每次都跟，QQ 卻只跟約三分之一。要理解這個結果，先回到 50bb，看看通常是哪些對局，讓大一點的口袋對更值得跟。',
    focus:'TT',holding:'TsTd',
    sections:[
      {title:'50bb，拿 QQ 可以遇到 JJ 推',paragraphs:[
        'UTG+1 加到 6.9bb，UTG 有約 14% 再加到 15.4bb，另外約 5% 直接推。找這兩批牌時，從對角線開始。AA 沒有直接推，KK 不到 3% 推，JJ 卻有 56% 全下。',
        '如果 UTG 拿 JJ 推，你拿 TT，只有約兩成 equity。換成 QQ 就反過來，約有八成。只要 JJ 會出現在全下範圍裡，這兩對就有機會打到差很多的結果。',
        '跟注 50bb 相對棄牌，TT 多賺約 0.95bb，JJ 多約 9.98bb，QQ 多約 21.26bb。這時真正的邊界在 88 和 99，兩手跟注和棄牌都只差約 0.03bb。'
      ],range:grid('先看 UTG 哪些口袋對直接推，哪些加到 15.4bb','JJ',{'UTG 面對 6.9bb':'d50-UTG-UTG+1-3'})},
      {title:'100bb，先把不會推的那批牌拿掉',paragraphs:[
        '尺寸換成 8bb。UTG 的 AA 六組都加到 21bb，JJ 分配給平跟和加到 21bb。再找 QQ，直接推的只有約 0.06 組。這三手幾乎都不在全下範圍了。',
        '還沒扣 UTG+1 的底牌之前，UTG 推的牌裡有約 7.12 組 AK 和 2.55 組 KK。現在你拿 TT、JJ 或 QQ，都沒擋到這兩種牌。三個對子都領先 AK，都落後 KK。',
        '要補 92bb 爭 202.5bb，打平需要約 45.4% equity。TT 跟比棄多賺 0.262bb，換算成 equity，超過門檻約 0.13% 而已。JJ 和 QQ 的跟注 EV 跟棄牌都差不到 0.01bb，收斂誤差就可能影響排序。'
      ],range:grid('同一個位置，UTG 面對 3bet 後的全下範圍','QQ',{'50bb 對 6.9bb':'d50-UTG-UTG+1-3','100bb 對 8bb':'br-d100-UTG-UTG+1-2-R8-F-F-F-F-F-F'}),
        chart:figure('deep-early-tens',1,'100bb 跨過明顯分界的是 99 和 TT。QQ 頻率雖然低，棄牌和跟注的差距卻很小。',2)},
      {title:'99 和 TT 都領先 AK，勝率相差的 1% 從哪裡來？',paragraphs:[
        '假設 UTG 拿 A♠️K🔷，最後公共牌是 Q❤️J☘️T🔷6♠️2❤️。AK 湊出最大順子。你拿 99，四張 T 都有機會發出來。拿 TT，只剩兩張 T 能補上這個順子。',
        '這只是其中一種發牌方式。模擬所有花色和各種公共牌後，TT 對 AKo 約有 56.9% equity，99 約 55.2%。對 AKs，TT 也多了 1% 以上。當對方超過七成是 AK，這點差異就很有影響。'
      ],chart:figure('deep-early-tens',2,'這裡只比較指定兩手牌的單挑。要決定跟不跟，還得把 KK 等其他組合放回來。')},
      {title:'換到小盲，對子大小什麼時候又重要了？',explains:['deep-reply-blind-pairs'],paragraphs:[
        'UTG+1 開池，你在小盲 3bet，大盲棄牌。100bb 小盲加到 11bb，UTG+1 直接推的牌只有 AKo、KK 和 AA。TT、JJ 全跟，QQ 約 62% 跟。三手跟注和棄牌最多也只差 0.161bb。',
        '回到 60bb，小盲加到 9.7bb。UTG+1 約有 1.35 組 JJ 和 4.77 組 QQ 會直接推。拿 QQ 可以遇到較小的對子，也可能遇到另一手 QQ，跟注比棄牌多賺約 19bb。'
      ],chart:figure('deep-reply-blind-pairs',2,'先不扣小盲的底牌。60bb 和 100bb 不只價格不同，夾在 TT 和 KK 中間的對子也從全下範圍消失了。')},
      {title:'已經加過兩次，再遇到 5bet 也能這樣看',paragraphs:[
        '100bb，UTG 開池，小盲加到 11bb。UTG 拿 TT 六組裡只有約 0.39 組加到 23bb，QQ 也只有 0.24 組。走到這裡，小盲推 100bb，UTG 的 TT 每次跟，QQ 卻只跟約 35%。',
        '打開小盲的回應，對 UTG 只會拿 AA、KK、AK 全下。這次連 TT 跟注的優勢也只有約 0.21bb。',
        '換成 HJ 開池，一樣先加到 23bb，拿 QQ 遇到小盲推，跟注比棄牌多賺約 21bb。差別在哪？小盲這次會推約 2.69 組 JJ，可以讓 QQ 拿到八成勝率。再看 AA，對 UTG 約有 1.05 組會推，對 HJ 卻一組都沒有。把小盲所有推的牌算進去，QQ 估計能分回的底池從 38.7% 升到 49.9%。'
      ],range:grid('開池方加到 23bb，小盲有哪些對子會推 100bb？','JJ',{'對 UTG':'br-d100-UTG-SB-2-R11-F-R23','對 HJ':'br-d100-HJ-SB-2-R11-F-R23'})},
      {title:'再小的對子也會遇到同一件事',explains:['deep-reply-sixes'],paragraphs:[
        'HJ 開池，BTN 3bet 到 8bb，HJ 全下。BTN 的 66 在 80bb 全棄，100bb 反而每次跟。扣掉手上的 66，對面全下範圍裡更大的口袋對從約 26% 降到 17%。原先有約 1.32 組 JJ 推，現在一組也沒有。',
        '80bb 跟注比棄牌少賺 0.067bb，100bb 卻多賺約 3.70bb。不過 BTN 一開始拿 66 加到 8bb 的也只有約 0.81 組。大部分 66 根本不會遇到這個決定。'
      ],chart:figure('deep-reply-sixes',5,'同時看 66、77。先分辨幾乎打平的混合，和少跟一次就差好幾個大盲的情況。')},
    ],
    rule:'比較兩個口袋對，先找對手全下範圍裡有沒有夾在兩者中間的對子。沒有的話，再看兩手對 AK 的 equity 和跟注門檻差多少。頻率差很多、EV 卻接近時，不要把哪一手全跟當成固定規則。'
  },
  {
    id:'deep-reply-ace-king',sources:'deep-reply-next-seat deep-five-return-nines deep-five-jacks deep-five-ace-king deep-five-suited deep-five-return-observed deep-reply-jacks',
    title:'100bb 遇到 4bet，JJ 和 AKo 都很少推，漏掉一次各差多少？',
    intro:'UTG+1 開到 2.3bb，你在 CO 加到 8bb，其他人都棄牌。他再加到 21bb。拿 J♠️J🔷，幾乎每次都跟。換成 A♠️K🔷，也有約 96% 平跟。實戰如果兩手都直接推，JJ 一次就少賺約 2.45bb，AKo 卻幾乎沒差。先看看 60bb 的同一個位置。',
    focus:'AKo',holding:'AsKd',nodeIds:['br-d100-UTG+1-CO-2-R8-F-F-F-R21','deep5-d100-UTG+1-CO-RAI','br-d60-UTG+1-CO-2-R7.5-F-F-F-R16.9'],
    sections:[
      {title:'加深以後，平跟讓 JJ 多留多少籌碼？',explains:['deep-reply-jacks'],paragraphs:[
        '60bb，CO 加到 7.5bb，UTG+1 再加到 16.9bb。你補 9.4bb，底池 36.3bb，各剩 43.1bb。拿 JJ 約 54% 直接推，和跟注的 EV 差不到 0.01bb。',
        '100bb，跟到 21bb 以後，底池 44.5bb，各剩 79bb。你有位置，翻牌低張時能向較弱的對子收費。遇到 A 或 K，也可以先看對方打多大，再決定要投入多少。平跟的好處是不用現在就把後面將近兩倍底池一起放進去。',
        '把 JJ 換成 TT，直接推比平跟少賺約 6bb。換成 QQ 仍少賺約 2.83bb。這個深度要一起調整的是中間這段口袋對。'
      ],range:grid('CO 面對 UTG+1 的 4bet，先看對角線，再看 AK','JJ',{'60bb 對 16.9bb':'br-d60-UTG+1-CO-2-R7.5-F-F-F-R16.9','100bb 對 21bb':'br-d100-UTG+1-CO-2-R8-F-F-F-R21'}),
        chart:figure('deep-five-jacks',4,'正數代表全下較好。60bb 仍能考慮推的 JJ、QQ，到了 100bb 就有明顯代價。',2)},
      {title:'AKo 沒有成對，為什麼全下反而沒那麼虧？',explains:['deep-five-ace-king','deep-five-return-observed'],paragraphs:[
        '回去看 UTG+1 加到 21bb 的範圍。你拿 JJ，他約有 5.97 組 AA、4.11 組 KK、四組 AKs。換成 AKo，這三種牌都只剩一半。少掉的剛好是對推 100bb 最有理由跟注的牌。',
        '再往下看真的遇到全下時，UTG+1 拿 TT、JJ 每次跟，QQ 約 56% 跟，AKo 約 31% 跟。別把他的跟注範圍簡化成只有 QQ 以上和 AKs。',
        '按兩次加注和跟注頻率估計，CO 拿 JJ 推，UTG+1 還有約 17 組跟注。拿 AKo 推，剩約 11 組。兩手被跟注時，估計都只有三成多 equity，AKo 卻更常直接拿到底池。'
      ],range:grid('UTG+1 加到 21bb，又遇到 CO 推 100bb','QQ',{'UTG+1 的回應':'deep5-d100-UTG+1-CO-RAI'},1),
        chart:figure('deep-five-return-observed',2,'只扣 CO 的兩張手牌估算。AKs 擋到的 AKs 比 AKo 少一組，這裡反而是 AKo 讓對方棄牌的機會最高。',2,'CO 直接推，UTG+1 估計有多常棄牌？')},
      {title:'加上同花，哪一手最值得把籌碼推進去？',explains:['deep-five-suited'],paragraphs:[
        'CO 拿 AKs 全下，被跟時估計有約 36.6% equity，AKo 只有約 31.8%。同花增加的勝率，能補回對手少棄牌的差距。回到完整解，AKs 推比平跟多賺 0.111bb，AKo 卻少賺 0.002bb。',
        '換成 AQs，平跟比棄牌多賺約 2.92bb，推卻比平跟少賺約 3.70bb。它沒擋到 KK，被 AK 跟注時又輸踢腳。它更適合保留在有位置、能追最大同花的平跟範圍。',
        '注意這手牌走到這裡的次數。60bb、100bb 的 AQs 都會平跟 4bet，CO 最初拿它 3bet 的卻只有約 0.42 組和 3.04 組。100bb 帶進翻牌的 AQs 約是 60bb 的七倍。'
      ],chart:figure('deep-five-return-observed',5,'這次看完整決策的 EV。跟注和全下的差距，還包含有位置平跟後能賺多少。')},
      {title:'開池方拿 99 再加注，現在要跟嗎？',explains:['deep-five-return-nines'],paragraphs:[
        '剛才 UTG+1 拿 TT 會跟注 CO 的全下。往下一格到 99，60bb 跟注比棄牌多賺約 0.19bb，100bb 跟注卻少賺約 1.53bb。',
        '一個很實用的算法是直接看還差多少。60bb 已放 16.9bb，補 43.1bb 爭 122.5bb，只需要 35.2% equity。100bb 已放 21bb，卻還要補 79bb 爭 202.5bb，門檻提高到 39%。'
      ],chart:figure('deep-five-return-nines',2,'把 CO 換成 BTN 也有同樣變化。這裡只比較已經拿 99 做了 4bet 之後的決定。')},
      {title:'如果對手一開始就全下，AKo 靠什麼跟？',explains:['deep-reply-ace-king','deep-reply-next-seat'],paragraphs:[
        'UTG 開池，LJ 加到 8bb，UTG 直接推。80bb 拿 AKo 跟有約 44.7% equity，夠跨過 44.3% 的門檻。加深到 100bb，AKo 約 44.9%，反而低於需要的 45.4%。兩次的 equity 很接近，價格卻剛好跨過去。',
        '100bb 改由 UTG+1 開池再推。HJ 的 AKo 每次棄，CO 約 93% 跟，BTN 約 78% 跟。其實三家的跟注 EV 都在棄牌附近，CO 和 BTN 的差距還不到 0.01bb。直接用頻率判斷哪一桌打錯比較嚴重，會看錯重點。',
        '再對照另一個例子。HJ 開池，BTN 加到 8bb，HJ 只加到約 21bb。BTN 的 JJ 在 80bb 約 71% 推，100bb 只剩約一成。兩次推和平跟卻都差不到 0.01bb。把開池者從 UTG+1 換成 HJ，剛才 JJ 不該推的理由就得重新檢查。'
      ],chart:figure('deep-reply-next-seat',5,'位置標示依序是開池方和 3bet 的人。固定有效 100bb、都須再補 92bb，觀察 AKo 對不同全下範圍的結果。',1)},
    ],
    rule:'自己考慮推，用阻擋效應估對手會剩幾組跟注，再比較平跟的收益。換成對方已經推完，阻擋效應只會改變你遇到的牌，這時直接把自己的 equity 和跟注門檻比。'
  },
  {
    id:'deep-reply-small-aq',sources:'deep-reply-big-aq deep-reply-nines deep-reply-queens',
    title:'LJ 推回來，為什麼大盲拿 AQo 更難跟，拿 99 卻更好跟？',
    intro:'全桌 40bb，LJ 開到 2.3bb，你拿 A♠️Q🔷。在小盲加到 8.6bb，大盲棄牌，LJ 推回來。在大盲加到 9.2bb，LJ 也推回來。大盲已經多放 0.6bb，跟注還能便宜一點，怎麼反而是小盲每次跟，大盲會棄掉一半以上？',
    focus:'AQo',holding:'AsQd',
    sections:[
      {title:'先算跟注門檻，再看你多拿到多少 equity',paragraphs:[
        '小盲還要補 31.4bb，跟完底池 82bb，打平需要 38.3%。大盲只要補 30.8bb，跟完底池 81.5bb，打平需要 37.8%。兩邊的打平門檻只差 0.5%。',
        '小盲的 AQo 有 40.8% equity，超過門檻約 2.5%。乘上 82bb，跟注比現在棄牌多賺約 2.05bb。大盲卻只剩 37.8% equity，跟和棄幾乎打平，所以才會混合。',
        '注意這是已經 3bet 的 AQo。回到 LJ 剛開池的時候，大盲約六成平跟，小盲只平跟約 17%，還有約 45% 會自己先推。'
      ],range:grid('兩盲遇到 LJ 推 40bb，對照 AQo 和 AQs','AQo',{'小盲':'br-d40-LJ-SB-2-R8.6-F-RAI','大盲':'br-c40-BB-LJ-R9.2-RAI'},1),
        chart:figure('deep-reply-big-aq',1,'大盲的跟注門檻低了一點，AQo 對全下範圍的 equity 卻少了 3%。')},
      {title:'LJ 少推的 TT 和 99，對 AQo 是好消息嗎？',paragraphs:[
        'AQo 對 TT 大約只有 43% equity，攤牌比較常輸。但在這裡能分到 43% 已經很賺了。想知道少遇到 TT 會不會比較好，就要看剩下的牌讓 AQo 拿到多少 equity。',
        '扣掉你手上的 AQo，再按開池和全下頻率算。面對小盲，LJ 的 TT、99 合計約 5.7 組，A5s 還有 2.28 組。換成大盲，TT、99 合計剩 0.57 組，A5s 幾乎消失。雖然多了約 1.64 組被你主導的 KQs，最難打的 QQ 以上和 AK 占比仍從 45% 升到 58%。'
      ],range:grid('換到 LJ，看他拿哪些牌 4bet 全下','TT',{'對小盲 8.6bb':'br-d40-LJ-SB-2-R8.6-F','對大盲 9.2bb':'br-c40-BB-LJ-R9.2'}),
        chart:figure('deep-reply-big-aq',2,'兩次都固定你拿 AQo。單看多出來的 KQs，會低估其他牌減少的影響。',1)},
      {title:'35bb 到 50bb，AQo 從哪裡開始要棄？',paragraphs:[
        '35bb，AQo 跟注在小盲多賺 3.8bb，大盲只多賺約 0.4bb。40bb 大盲剛好在邊界。到 50bb，兩個位置都要棄，小盲跟一次少賺約 2.1bb，大盲少賺約 5.7bb。',
        '看 50bb 的小盲就知道碼量怎麼影響兩邊。LJ 不再拿 AQo 推，強牌占比也提高了。小盲面對全下需要的 equity 升到 40%，AQo 卻只剩 38%。換成 AQs 還有 41.2%，跟注就多賺約 1.24bb。這三種碼量兩盲的加注尺寸也不同，不能把差距全部歸給位置。'
      ],chart:figure('deep-reply-big-aq',4,'每一根都和當下棄牌相比。同一手 AQo，在大盲更早開始不值得跟。')},
      {title:'加深到 60bb，改拿 99 再看一次',explains:['deep-reply-nines'],paragraphs:[
        '小盲加到 9.8bb 或大盲加到 10.3bb，LJ 推 60bb。你拿 99 時，LJ 對兩邊都會推滿十二組 AKo。但 JJ 從對小盲的約五組，到對大盲只剩約 0.09 組。AKo 在全下範圍裡的占比就從 45% 升到 72%。',
        '這對 99 很有利，對 AKo 還小幅領先，對 JJ 卻只剩兩成不到。AQo 剛好倒過來，對 AKo 只有約 26%，還比遇到 JJ 差得多。兩手面對的是同一套策略，喜歡遇到的牌卻完全不同。',
        '所以大盲的 99 跟注多賺約 2.77bb，小盲只多賺 0.10bb。回頭看第一次 3bet，大盲卻只拿約 0.64 組 99 加到 10.3bb。少走到這一步，跟走到這一步該怎麼打，要分開看。'
      ],chart:figure('deep-reply-nines',3,'分別把 99 和 AQo 對上這兩手。對方少推了一手口袋對，哪一邊從中受益？',1)},
      {title:'LJ 只加到 20bb 左右，99 還需要推回去嗎？',explains:['deep-reply-queens'],paragraphs:[
        '這次小盲面對 20bb，大盲面對 20.1bb。99 兩邊都能平跟，改成推反而少賺約 0.85bb 和 0.57bb。LJ 還能棄牌，卻也能只拿更強的一部分跟你打光。',
        '再往上兩格看 QQ。小盲只推 6%，大盲推 81%，兩邊推和平跟的 EV 卻都差不到 0.02bb，可能受收斂誤差影響。真正值得優先分清楚的是 KK 和 99。KK 兩邊推都比平跟多賺超過 2bb。'
      ],chart:figure('deep-reply-queens',3,'正數代表自己全下比較好。這次比較的是全下和平跟，跟前面決定要不要跟注全下不同。',1)},
    ],
    rule:'遇到全下，先算門檻，再找出你希望對手多推的牌。AQo 喜歡遇到 TT，99 卻希望多看到 AKo。記住這個方向，換個位置或碼量，就知道該檢查對手範圍的哪一段。'
  },
  {
    id:'deep-reply-blind-queen',sources:'deep-reply-blind-ten deep-five-king-queen deep-five-ace-queen',
    title:'小盲 3bet 後遇到 4bet，哪些高牌最捨不得拿去推？',
    intro:'100bb，UTG+1 開到 2.3bb。你在小盲拿 A♠️Q♠️，加到 11bb，大盲棄牌。UTG+1 如果平跟，兩家都中頂對時，你有機會向較弱的 Ax 或 Qx 拿價值。但他現在加到 23bb。那些你原本想拿價值的牌還有幾組？',
    focus:'AQs',holding:'AsQs',
    sections:[
      {title:'先看 3bet 能得到哪些較弱的跟注',paragraphs:[
        '扣掉你的 A 和 Q，UTG+1 用 AJ 到 A2 跟到 11bb 的大約有 14.4 組。KQ 和 QJ 以下的 Qx 合計另有約 8.3 組。這就是 AQs 在小盲常想加注的一個好處。你中頂對，有機會向一樣中頂對的牌收費。',
        'UTG+1 加到 23bb，這兩群只剩約 0.95 組和 0.12 組。但他的整個範圍也從平跟的約 108 組縮到加注的 5.54 組。放回各自的範圍，較弱的 Ax 占比反而從 13.4% 升到 17.1%，較弱的 Qx 才是從 7.7% 降到 2.2%。換句話說，兩家都中頂對時，翻牌是 A 高還是 Q 高，收費的對象差很多。',
        '改成 UTG+1 直接推 100bb，剛才那兩群牌連一組都沒有。這次你要補 89bb，跟注需要 44.1% equity，AQs 卻只有 30.4%。',
        '回到只加到 23bb 的情況，補 12bb 就能看翻牌，還有 77bb 可以打。AQs 平跟比棄牌多賺 2.72bb，加到 40bb 多賺 1.67bb，直接推卻少賺 1.46bb。'
      ],range:grid('UTG+1 面對小盲 3bet，點 AJs 和 KQs 看多少平跟、多少加到 23bb','AJs',{'100bb 對 11bb':'br-d100-UTG+1-SB-2-R11-F'}),
        chart:figure('deep-reply-blind-queen',6,'固定小盲拿 AQs。平跟、加到 23bb、直接全下，會留下完全不同的 Ax 和 Qx。',1)},
      {title:'同樣有一張 A，為什麼 ATs 更常推？',paragraphs:[
        '改成 60bb，小盲加到 9.7bb，UTG+1 再加到 19.4bb。這次 ATs 有 65.5% 全下，AJs、AQs 卻全部平跟。三手同樣擋住一張 A，只用擋到 AA 和 AK，很難解釋為什麼 ATs 特別想推。',
        '看看對手的 AJo。他拿 AJo 加到這個尺寸，對著 ATs 和 AQs 都約 0.32 組。翻出 A❤️8🔷2☘️，ATs 的踢腳輸給他，AQs 卻能向他拿價值。把全範圍算進去，ATs 平跟和棄牌打平，AJs 平跟多賺約 0.37bb，AQs 則多賺約 2.48bb。',
        'ATs 就算推，也只比平跟多 0.015bb，可能有收斂誤差。真正明顯的是拿 AQs 推會放棄多少平跟的收益。'
      ],range:grid('小盲遇到 UTG+1 的 4bet，沿著 AQs、AJs、ATs 看','ATs',{'60bb 對 19.4bb':'br-d60-UTG+1-SB-2-R9.7-F-R19.4','80bb 對 21.2bb':'d80-UTG+1-SB-4','100bb 對 23bb':'br-d100-UTG+1-SB-2-R11-F-R23'}),
        chart:figure('deep-reply-blind-ten',1,'兩個選項都以棄牌為基準。即使全下的 EV 接近，值得保留在平跟裡的牌也會不同。',1)},
      {title:'到了 100bb，留給翻後的籌碼能怎麼用？',explains:['deep-five-king-queen'],paragraphs:[
        '剛才的 ATs 到了 100bb，平跟只比棄牌多 0.007bb，全下卻比平跟少賺約 1.2bb。即使是邊緣牌，籌碼越深，拿來推的代價也可能變大。',
        '換成 UTG 開池再加到 23bb。對這段範圍，AQo 一路攤牌的估計 equity 約 39%，KQs 和 76s 只有約 32%。但小盲實際平跟，AQo 比棄牌少賺 0.74bb，後兩手都接近打平。',
        '想像拿 AQo 遇到 A 高的乾燥牌面，你能贏的 KJs 可能很快就棄牌，輸給 AK 卻可能再跟注一兩次。這就是反向隱含賠率。換成 7♠️6♠️，遇到 8♠️5🔷2♠️，雙頭順加同花聽牌，有機會主動把底池打大。這兩個例子能看出後手怎麼影響決定，實際差距仍要看所有翻牌。'
      ],chart:figure('deep-five-king-queen',2,'這三手都是小盲先加到 11bb。把翻後下注算進來，跟注 EV 的排序就變了。',1)},
      {title:'對手移到後位，先找同樣中頂對時你贏得了誰',paragraphs:[
        '100bb，小盲加到 10.5bb，CO 或 BTN 加到 23.1bb。你拿 AQo，對 CO 平跟只多賺約 0.12bb，對 BTN 卻多賺 1.82bb。先別急著說 BTN 的弱 A 一定更多。AJo 從 CO 約 2.25 組，到 BTN 只剩約 0.45 組。',
        '這次差得多的是 QJo。扣掉你手上的 Q，CO 約 0.23 組，BTN 約 2.30 組。把踢腳比 A 差的 Qx 一起算，再除以各自加到 23.1bb 的總組數，CO 約 8.3%，BTN 約 11.8%。換成 Q 高牌面，能同時中頂對又輸給你的牌多了。',
        '這只能解釋一部分。拿 KQs 面對 LJ 和 HJ 的 23bb，HJ 帶進來較弱的 Kx 組數更多，占比卻略低，平跟仍從接近打平變成多賺 0.39bb。要判斷能不能跟，還要把其他牌面和沒位置時能實現多少 equity 一起算進去。'
      ],range:grid('兩個後位面對小盲 10.5bb，對照 AJo 和 QJo','QJo',{'CO':'br-d100-CO-SB-2-R10.5-F','BTN':'br-d100-BTN-SB-2-R10.5-F'}),
        chart:figure('deep-five-ace-queen',0,'BTN 的 4bet 讓小盲推 AQo 也能賺，但平跟比全下多賺約 1.19bb。',1)},
    ],
    rule:'深碼拿高牌遇到 4bet，先把對手平跟 3bet 的牌扣掉。再把兩張牌分開想，中 A 的時候誰會跟，中 Q 的時候又能向誰拿價值。平跟原本就很賺的牌，要有充分理由才值得拿去推。'
  },
  {
    id:'deep-five-aces',sources:'deep-blind-forty deep-opener-returns core-defence-five-aq deep-five-return-forty',
    title:'100bb 的 5bet，AA 加到 40bb 想留誰？KTs 加到 40bb 又圖什麼？',
    intro:'HJ 開到 2.3bb。你在小盲拿 A♠️A🔷，加到 11bb，大盲棄牌，HJ 再加到 23bb。你還有 89bb。直接推，對手願意拿 KK 跟，當然很好。但只加到 40bb，除了 KK，還能多得到哪幾種回應？',
    focus:'AA',holding:'AsAd',
    sections:[
      {title:'同一手 J9s，兩個尺寸會讓它怎麼打？',paragraphs:[
        'HJ 要補 17bb 跟到 40bb，跟完底池 82bb，各剩 60bb。這個價格，連他拿來 4bet 的 J9s 都每次跟。如果直接推，HJ 要再補 77bb，J9s 就每次都棄掉了。',
        '你手上有兩張 A，HJ 的 KK 還有約 3.06 組加到 23bb，遇到 40bb 全部再推。較小的加注一邊讓 J9s 願意多跟 17bb，一邊還能讓 KK 主動推回來。',
        '把其他牌也加進來。你加到 40bb，他約有 5.02 組平跟、6.76 組再推。你直接推，他約有九組跟注。多留住的約 2.78 組也有機會翻後贏你，所以對手再補的 17bb 不能全部算成利潤。'
      ],range:grid('換到 HJ，先看 J9s，再點 KK 和 AKs','J9s',{'小盲加到 40bb':'deep5-d100-HJ-SB-R40','小盲推 100bb':'deep5-d100-HJ-SB-RAI'}),
        chart:figure('deep-five-return-forty',3,'按 HJ 開池、4bet 和回應的頻率估算，已扣掉小盲的兩張 A。',2)},
      {title:'為什麼 KK 反而常直接推？',paragraphs:[
        '小盲拿 AA，推比加到 40bb 少賺約 0.82bb，直接跟到 23bb 卻只差 0.003bb。拿 KK 則約 94% 推，推也只比加到 40bb 多賺 0.008bb。很高的頻率不代表另一個尺寸損失很大。',
        '兩手希望留下的牌有差別。AA 遇到 Ax，對方中一張 A 你還多了三條。KK 留住 Ax，翻牌出 A 就可能落後。再看 HJ 的超強牌，你拿 AA，他加到 23bb 的 AA 約剩 0.86 組，KK 約 3.06 組。你拿 KK，他的 AA 就有約 5.16 組。',
        '也別把 AA 一律改成加到 40bb。對 UTG 或 LJ，這個尺寸比全下多賺不到 0.02bb。換成 HJ、CO 或 BTN，多賺約 0.49 到 0.89bb。'
      ],chart:figure('deep-five-aces',0,'AA 有兩種能留下較弱牌的打法。KK 在兩種加注之間幾乎打平。')},
      {title:'大盲拿 KTs，為什麼也有理由加到 40bb？',paragraphs:[
        '同樣是 HJ 開池，這次小盲棄牌，大盲 3bet 到 11.5bb，HJ 再加到 24bb。大盲拿 KTs，加到 40bb 多賺約 0.58bb，推卻比棄牌少賺約 3.73bb。加到 40bb 只要再投入 28.5bb，直接推要多放 88.5bb。',
        '便宜還不夠。開池者換成 UTG，同樣加到 40bb 反而少賺 0.88bb。扣掉 KTs，兩家棄牌都約三成。差別之一在被跟注以後，KTs 對 HJ 平跟的牌估計有 35% equity，對 UTG 卻只有約 28%。例如 HJ 留了一些 AQo，翻出 K 高乾燥牌面，大盲還能領先。',
        'KTs 面對 HJ 的 24bb 其實也能平跟，只比加到 40bb 少賺 0.019bb。更值得練的是下一步。'
      ],range:grid('大盲加到 40bb，開池方拿哪些牌繼續？','AQo',{'UTG':'br-c100-BB-UTG-R11.5-R24-R40','HJ':'br-c100-BB-HJ-R11.5-R24-R40'}),
        chart:figure('deep-blind-forty',3,'雖然都叫 5bet，兩個尺寸承擔的風險相差 60bb。',1)},
      {title:'已經放了四成籌碼，遇到全下還能棄嗎？',paragraphs:[
        'HJ 推 100bb，大盲補 60bb 爭 201.5bb，需要約 29.8% equity。KTs 對他的全下範圍遠遠不夠，跟注一次比棄牌少賺約 14.32bb。願意加到 40bb，和願意再付 60bb，是兩個不同的決定。',
        '同樣打算加注後棄牌的 A5s，跟注只差約 0.56bb。這手有 A，擋到一半的 AA，遇到 KK 至少還有一張高牌。換成 TT，碰上更大的口袋對很難贏，卻能小幅領先 AK，所以跟注還多賺 3.64bb。'
      ],chart:figure('deep-blind-forty',5,'此刻能省下的是後面 60bb。前面放進去的籌碼已經在底池裡。')},
      {title:'換成 HJ 拿 AQo，也要分開看這兩個價格',paragraphs:[
        '大盲對 HJ，拿 AA 約八成加到 40bb，完全不推。AKo 則約 72% 推，不加到 40bb。看到 40bb，你可能碰到 AA，但只要補 16bb。AQo 平跟和棄牌的 EV 很接近，你自己推卻比平跟少賺約 3.1bb。',
        '換成大盲直接推，AQo 跟注少賺約 14.92bb。你要的 equity 提高到約 37.7%，手上的 A 還可能遇到更大的踢腳。換成 AKo 有約 44.9%，就能放心跟。'
      ],chart:figure('core-defence-five-aq',2,'從 UTG 移到 HJ，AQo 只在較便宜的 5bet 面前接近能跟。')},
    ],
    rule:'面對深碼的 4bet，先想清楚加到 40bb 能多留下誰，對手再推又拿什麼跟。AA 可以從平跟和再推兩邊拿價值，KTs 要仰賴對手棄牌和跟完後還能贏的部分。兩手都能加到 40bb，遇到全下的計畫卻完全不同。'
  },
]);
