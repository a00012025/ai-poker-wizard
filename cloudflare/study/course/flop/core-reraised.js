import {grid,exhibit,firstBets,comboEV} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import nodes from '../../data.js';

const ip='core-three-ip',oop='core-three-oop',fourbet='core-fourbet';
const ace='hj3-Ad6s2h-X',rainbow='hj3-Ks7d2h-X',spades='hj3-Ks7s2s-X';
const tiny=ace+'-vs-R1p5',raise=tiny+'-vs-R7p45',single='hj-Ad6s2h-X-vs-R1p35';
const connected='hj3-7d6c5c-X';
const colour='core-board-three-suits';

export const inPosition={
  id:ip,unit:ip,sources:['core-board-three-suits','equity-cold'],
  title:'有位置的 3bet 底池，為什麼十分之一池就夠了？',
  intro:'30bb，HJ 開到 2.1bb，BTN 3bet 到 6.3bb，兩盲棄牌，HJ 跟注。A🔷6♠️2❤️，HJ 過牌。底池 15.1bb，BTN 拿 A❤️K❤️，後手還有 23.7bb。這手牌最常只打 1.5bb。打這麼小，對手願意拿哪些牌跟注？碰到加注又怎麼辦？',
  nodeIds:[ace,tiny,raise,connected,single,spades,rainbow],focus:'AKs',holding:'AhKh',
  sections:[
    {title:'翻前多加一次，AK 就換邊了',paragraphs:[
      '先把 BTN 的動作改成平跟。HJ 開池的範圍還有 AK，BTN 拿 AK 卻不會平跟。兩家看到同樣的 A62，BTN 有位置，但頂對最大的踢腳都在 HJ 那邊。HJ 過牌之後，BTN 大約一半會下注。',
      '回到 3bet 底池。BTN 的 AKs 都會加到 6.3bb，HJ 拿 AK 則全部 4bet 全下。先只扣掉公共牌，BTN 還有三組 AKs，HJ 一組 AK 都沒有。雖然 HJ 會慢打 AA，還有約 2.57 組，比 BTN 的 1.26 組多了一倍，整個範圍卻只剩約 38% equity。',
      '現在固定 BTN 拿 A❤️K❤️。HJ 能拿到的 AA 只剩 A♠️A☘️。翻前 HJ 拿 AA 約 86% 跟注 3bet，所以翻到 A62 還有約 0.86 組，再扣掉少數領打的情況，過牌後只剩約 0.81 組。拿 AK 擔心碰到更強的牌時，記得自己也擋掉了兩組 AA。',
    ],chart:exhibit(ip,0,'兩次都是 HJ 過牌給 BTN。誰拿著最多強頂對，會影響另一家能拿哪些牌持續跟注。',1)},
    {title:'先把後面兩街的尺寸算出來',paragraphs:[
      '打 1.5bb 被跟，轉牌底池 18.1bb，後手 22.2bb。轉牌打 8bb 又被跟，河牌就能把剩下的 14.2bb 用四成多底池打完。拿 AK 想打光，翻牌打小也來得及。',
      '切到 KQo。拿 K❤️Q🔷，連後門同花都沒有，約九成也打 1.5bb。這注只要能讓一部分沒中的牌棄牌就很有吸引力。對面要顧慮的是，跟了這一注，下兩街還得經常面對 AK 這種轉牌、河牌都有機會再下注的牌。',
    ],range:grid('HJ 過牌後，BTN 用哪些牌打 1.5bb？','AKs',{'A62 彩虹':ace,'765 聽花':connected},1)},
    {title:'底池賠率更好，KQ 卻跟不下去',paragraphs:[
      '把 K❤️Q🔷 換到 HJ 手上。前面 BTN 平跟那手，HJ 面對 1.35bb，跟完底池 9.4bb，直接攤牌需要 14.4%。這次跟 1.5bb，打平只需要 8.3%，K❤️Q🔷 對下注範圍還有 30.3% equity。看完這兩個價格，很容易預期後者更常跟注。但整個 KQo 在單加注底池幾乎每次都跟，在 3bet 底池卻全部棄牌。',
      '扣掉這張 K 和 Q，BTN 下注範圍裡至少有一張 A 的比例從約 29% 增到 39%。轉牌補到 K 仍可能落後，更常發生的是轉牌什麼都沒中，再吃一注就得棄牌。能不能看到河牌，會讓直接攤牌的勝率和跟注的價值差很遠。',
      '同一張翻牌，K♠️Q♠️ 還有後門同花的機會。轉牌如果是 9♠️，就多了同花聽牌。這手牌跟注有明顯利潤。K☘️Q☘️ 雖然也是同花牌，翻牌卻沒有一張梅花，跟注和棄牌的 EV 幾乎一樣。',
    ],range:grid('A62，同樣拿 KQo 過牌，BTN 平跟或 3bet 之後，HJ 各能跟多少？','KQo',{'單加注底池':single,'3bet 底池':tiny}),
    chart:comboEV('HJ 跟注小注相對棄牌的 EV',[
      ['單加注 K❤️Q🔷',single,'KhQd','C','F'],['3bet K❤️Q🔷',tiny,'KhQd','C','F'],
      ['3bet K♠️Q♠️',tiny,'KsQs','C','F'],['3bet K☘️Q☘️',tiny,'KcQc','C','F'],
    ],'只比同一列的兩個行動。K☘️Q☘️ 的差距小到可能受求解收斂程度影響。',1)},
    {title:'面對小注，HJ 也有主動加注的理由',paragraphs:[
      'HJ 的 TT 幾乎都跟注，AJo 卻約有 88% 加到 7.45bb。拿 AJ 加注，能向 99 到 QQ 這些幾乎每次都跟注的口袋對拿價值。至於 AA、66，則分別有約 88%、97% 留在跟注裡，讓 BTN 下一街繼續打。',
      'BTN 面對這個加注，K❤️Q🔷 剩約 19% equity，直接棄牌。A❤️K❤️ 還有約 85%，卻選擇平跟，讓 HJ 保留詐唬。整體來看，HJ 約三成過牌加注，BTN 被加注後只棄約四分之一，連 Q♠️Q☘️ 都還跟得下去。',
    ],range:grid('BTN 打 1.5bb，HJ 加到 7.45bb。先看 HJ 的 AJo，再看 BTN 拿 QQ 如何回應','AJo',{'HJ 防守':tiny,'BTN 防守':raise})},
    {title:'想沿用小注，先看哪些牌撐得過加注',explains:['core-board-three-suits'],paragraphs:[
      '翻前不變，換到 K♠️7♠️2♠️。BTN 還是很常打 1.5bb。拿 Q♠️Q☘️ 只有約 12% 過牌，少一張黑桃換成 Q❤️Q☘️，過牌就增加到 44%。同樣是 K 以下最大的一對，遇到 HJ 加注，有黑桃的那組還有機會補成大同花。',
      '再換成 7🔷6☘️5☘️，HJ 的四組 98s 都能跟進來，BTN 的 98s 在翻前卻幾乎都拿去平跟，3bet 只剩約 0.03 組。這次 BTN 整體下注降到 57%，K❤️Q🔷 也改成約八成過牌。底池和後手一模一樣，願意承受加注的牌已經少了很多。',
    ],chart:exhibit(colour,3,'在三張黑桃的 K72，這兩手都先打 1.5bb。這裡只算對上加注的 equity，沒把跟注和棄牌算進來。')},
  ],
  rule:'先看 AK、AQ 翻前在哪一家會全下，哪一家還會帶到翻牌。翻牌如果這些牌集中在自己這邊，小注又足以讓後兩街打完，就能讓不少沒中的牌一起便宜地下注。換到對手更常成順、成花的牌面，再從最難承受加注的組合開始增加過牌。',
};

const low='c30-BB3-7d6c5c',vsLow=low+'-B',nine='c30-BB3-9h7h3d',ten='c30-BB3-Th8d7c';
const missed='core-board-missed-sets';
const lowBoards={'973 聽花':nine,'T87 彩虹':ten,'765 聽花':low};

export const outOfPosition={
  id:oop,unit:oop,sources:['core-board-missed-sets','postrange-draw','reply-pair','reply-in-position'],
  title:'BB 3bet 後先行，怎麼從對手會加注的牌決定下注尺寸？',
  intro:'30bb，BTN 開到 2.1bb，BB 3bet 到 8.2bb，BTN 跟注。翻牌 7🔷6☘️5☘️，底池 17.9bb，後手 21.8bb。BB 的 QQ 約九成打半池以上，AA 和 98s 卻幾乎從來不打這麼大。明明拿到最大順最希望兩邊打光，為什麼還要留給對手便宜看轉牌的機會？',
  nodeIds:[low,vsLow,nine,ten],focus:'QQ',holding:'QhQd',
  sections:[
    {title:'先判斷這張翻牌有多少牌能打',paragraphs:[
      'BB 在這個深度拿 TT、88、77，翻前全都直接 3bet 全下。翻到 T❤️8🔷7☘️，這個 3bet 範圍一組暗三條都沒有，BTN 跟進來的牌裡卻有約 4.7% 是暗三條。BB 整體只打約 38%，連 A♠️A🔷 也有六成多過牌。',
      '換到 9❤️7❤️3🔷，BB 還是沒有暗三條，下注卻回到 88%。這次 BTN 拿 T8 還在聽順，拿 J9 只是頂對。相較之下，T87 上 J9 已經成順，T8 已經兩對。光是看誰有暗三條，很難判斷一整排超對能不能拿價值。',
    ],chart:exhibit(missed,2,'在 973，BB 有接近一成的牌對對手整個範圍至少有八成勝率。換成 T87，這些牌全部消失。',1)},
    {title:'翻牌只打四分之一，轉牌還能打光嗎？',paragraphs:[
      '回到 765。BB 有約 85% 下注，從 1.8bb 一路用到全下。先看最大順 98s，約 59% 打 1.8bb、38% 過牌，只有約 3% 打 4.5bb。最常用的 1.8bb 被跟注，轉牌底池有 21.5bb，後手只剩 20bb。想打光，轉牌一注就夠了。',
      '再算 4.5bb。這個尺寸雖然用在 98s 上的機會少，卻能幫我們比較不同牌力的 BTN 會選擇跟注還是全下。如果 BTN 跟注，轉牌底池變成 26.9bb，身後剩 17.3bb，再打六成多底池就能打光。',
      '若改打 8.95bb 被跟，轉牌的底池有 35.8bb，後手只剩 12.85bb。從 1.8bb 到 8.95bb，哪一種尺寸都能在轉牌打光。現在要比較的是，哪些牌願意在翻牌就把籌碼放進來。',
    ],comparison:firstBets('同樣是 BB 3bet，三張中低牌面的第一個動作',lowBoards,
      '以 BB 尚未行動時的範圍計算。尺寸欄是相對底池的下注比例，超過四成包含全下。'),
    range:grid('BB 拿 QQ、AA 或 98s，分別喜歡多大的尺寸？','QQ',lowBoards,1)},
    {title:'拿 QQ 打 4.5bb，會希望 BTN 跟注還是全下？',explains:['postrange-draw'],paragraphs:[
      '先看 BTN 的一對。A7o 現在領先 AK，轉牌掉 A 還能中兩對，掉 K 卻會被反超。88 除了領先兩張高牌，還有雙頭順，碰到更大的超對也有機會反超。面對 4.5bb，這兩手都有九成以上直接推，99 更是每次都推。Q8s 雖然沒中對，卻有雙頭順和兩張高牌，Q☘️8☘️ 還能聽花。四組平均也有約 81% 全下。大盲拿 QQ，這些比自己弱的牌就願意打光。',
      '反過來看，BTN 拿 55 大多跟注，拿最大順 98s 每次都跟。扣掉大盲手上的 Q❤️Q🔷，這手 QQ 對 BTN 的全下範圍有 63.5% equity，對跟注範圍反而只有 52.8%。對手只跟，轉牌照樣要考慮他有順子。',
      '再看 KQo，面對 4.5bb 就棄了約 64%。大盲拿 QQ，讓 KQ 棄牌就不用擔心轉牌發出剩下三張 K 的其中一張。換成 AA，KQ 中了 K 反而可能再跟一次。拿 98s 還各擋掉一張 9 和 8，99、88 各從六組減到三組。少了這些會主動打光的牌，更值得留住有機會在轉牌中一對的高牌。',
    ],range:grid('7🔷6☘️5☘️，BTN 面對 BB 下注 4.5bb','A7o',{'BTN 回應':vsLow},1),
    comparison:comparison('BB 打 4.5bb，哪些比 QQ 弱的牌願意打光？',['BTN','棄牌','跟注','加到 13.4bb','全下'],
      ()=>['KQo','Q8s','A7o','88','99','55','98s'].map(hand=>[hand,nodes[vsLow].hands[hand].freq]),
      '每列看 BTN 拿到這手牌時的選擇，還沒指定大盲的底牌。BB 打 1.8bb、8.95bb 或更大的尺寸，這裡沒有對應的回應資料，不能套用這張表。',
      {columnColors:['fold','call','raise','jam']})},
    {title:'哪一手選錯尺寸比較嚴重？',paragraphs:[
      'QQ 雖然常打大，全下和打 4.5bb 卻只差 0.002bb。換成 98s，最常用的 1.8bb 比全下多賺約 0.51bb，4.5bb 也多賺約 0.47bb。AA 打 4.5bb 也比全下多賺約 0.22bb。實戰更值得注意的，是別讓最強的牌都自己先推。',
      '回到 4.5bb 這條線。BTN 全下，BB 拿 Q❤️Q🔷 當然願意跟注。換成沒中對的 AK，會不會還能跟？',
    ],chart:exhibit(oop,4,'每一列都是同一手牌的兩種下注。QQ 的微小差距可能受收斂誤差影響。')},
    {title:'一樣只有 A high，AK 剛好過得了門檻',paragraphs:[
      'BB 打 4.5bb，BTN 推 21.8bb，BB 要補 17.3bb，跟完底池共 61.5bb。這次能直接攤牌，打平需要 28.1%。A♠️K🔷 對整段全下範圍還有 29.9%，跟注大約多賺 1.1bb，換成 A♠️2🔷 就只剩 17.1%。',
      '差別可以從兩種對手理解。BTN 的 A8o 約有 45% 推，AK 目前靠踢腳領先，A2 卻已經落後。面對幾乎每次都推的 99，AK 還能補一張 K，A2 等到一張 2 也沒用。若對手拿 A high 加聽牌只願意跟注，最該重新評估的就是這種剛好夠跟的 AK。',
    ],chart:exhibit(oop,5,'全下以後沒有後續下注，這時才可以直接拿對全下範圍的 equity 和底池賠率比較。')},
    {title:'換大盲先過牌，哪些強牌留下來加注？',paragraphs:[
      '別忘了，大盲拿 98s 還有約 38% 先過牌。如果 BTN 這時打 4.5bb，輪回大盲，98s 約 91% 平跟，AA 約 79% 平跟。底池已經夠大，先跟注仍有機會在後面兩街打光。',
      '再點 QQ，圖上竟然是每次都加注。那麼，大盲過牌加注的牌裡，QQ 和 AA 哪一手比較多？',
      '翻回大盲還沒過牌的那張圖。六組 QQ 平均只有約 0.42% 過牌，合計約 0.025 組。到了這張回應圖，QQ 只看得到 Q🔷Q☘️ 這 0.008 組。圖上的 100% 只能說明這一組怎麼打，其餘花色的回應不能靠它推算。',
      '不過，就算把先前過牌的 0.025 組 QQ 全部拿來加注，仍然比 AA 少得多。AA 過牌留下約 1.28 組，其中約兩成加注，就有約 0.27 組。這裡先不扣 BTN 的底牌，光看大盲自己的範圍，AA 至少是 QQ 的十倍。',
    ],range:grid('大盲先過牌，BTN 下注 4.5bb，換大盲決定','AA',{'BB 回應':low+'-XB'},1)},
  ],
  rule:'沒位置又只剩一個多底池，先算小注被跟後還能不能打光。找出哪些較差的牌會主動全下，再看打掉對手的兩張高牌有多少價值。輪到自己過牌加注，還得把第一步的過牌頻率乘回去，才知道每手強牌實際能放進幾組。',
};

const king='f80-co-btn-Ks7d2h',price=king+'-vs-R11p1';
const lead='core-board-four-lead',sbTen='f80-lj-sb-Th8d7c',sbKing='f80-lj-sb-Ks7d2h';

export const four={
  id:fourbet,unit:fourbet,sources:[lead],
  title:'4bet 之後還剩一個多底池，誰有理由先打？',
  intro:'80bb，CO 開到 2.3bb，BTN 3bet 到 8bb，兩盲棄牌。CO 拿 99 約一半跟注，一半 4bet 到 21bb。兩條路都可能看到 K♠️7🔷2❤️，也都得先行動。先想想拿 AA、KK、AK 會怎麼打，就能知道為什麼換個翻前動作，連 99 的下注機會也跟著改變。',
  nodeIds:[king,price,'d80-CO-BTN-3','d80-CO-BTN-4',sbTen,sbKing],focus:'99',holding:'9s9c',
  sections:[
    {title:'底池一路變大，先行下注的機會卻先降再升',paragraphs:[
      'CO 開池，BTN 如果只是平跟，兩邊還能打將近十一個底池。CO 拿著所有的 AA，BTN 拿 AA 都會 3bet。這時 CO 平均約四分之一會 c-bet。',
      'BTN 加到 8bb，CO 拿 AA、KK、QQ 都會再加到 21bb。一旦選擇跟注，CO 失去這三種口袋對，看到翻牌只剩 3% 左右會先打。可是一旦 CO 加到 21bb，被 BTN 跟注，CO 平均又能打到九成以上。',
      '從 BTN 平跟到 BTN 做 3bet，翻牌的 SPR 從接近 11 降到不到 4。CO 的下注率也跟著下降，因為他拿最大的三種對子都會 4bet，跟注 3bet 的範圍裡一組都沒留下。',
    ],chart:exhibit(fourbet,1,'三種情況都是 CO 先行。中間那欄是跟了 BTN 的 3bet 後，CO 選擇領打的比例。',1)},
    {title:'BTN 平跟 4bet，居然還有全部的 AA',paragraphs:[
      'CO 4bet 到 21bb。BTN 拿 AA 全部跟注，KK 約七成全下，QQ 約九成全下，AKo 也都全下。到了 K72，BTN 有慢打的 AA，也能有 KQ，卻少了不少 KK 和 AK。CO 自己拿 AKo，翻前有約六成會選 21bb，這裡仍有許多頂對頂踢腳。',
      '翻牌底池 44.5bb，後手 59bb。CO 打 11.1bb 被跟，轉牌底池 66.7bb，後手 47.9bb。拿到 AK 可以分兩街打，也能在適合的轉牌直接全下。CO 整體約 77% 選 11.1bb，連 9♠️9☘️ 也有約 82% 會這樣打。',
    ],range:grid('K♠️7🔷2❤️，CO 4bet 被跟之後的下注','99',{'CO 先行':king},1)},
    {title:'拿 99 下注，能跟注的較差口袋對其實不多',paragraphs:[
      'BTN 面對這一注，88 只有約四分之一跟注。從 99 開始，TT、JJ 幾乎都跟。想靠這一注向小對子拿價值，得先看對方從哪一對才願意跟。',
      '再看高牌。AJo 幾乎全部棄牌，CO 拿 99 打掉 AJo，就少了六張會被反超的轉牌。AQo 卻還有約一半跟注，CO 又能向目前落後的牌拿價值。同樣是小注，對兩手牌產生的效果不同。',
      '換成 BTN 拿 99，要看的是自己能贏過多少 CO 下注的 A high。這裡 99 跟注比棄牌多約 0.82bb，88 卻只多約 0.04bb。遇到很少拿沒中對的高牌下注的對手，先重新檢查 88。',
    ],range:grid('面對 11.1bb，BTN 的跟注下限在哪裡？','88',{'BTN 回應':price}),
    chart:exhibit(fourbet,4,'先找出 88 和 99 的差別，再切到上方的 AJo、AQo 看哪些高牌能留下來。',1)},
    {title:'改成 50bb，先確認這手牌還來不來得到翻牌',paragraphs:[
      '50bb，CO 還是開 2.3bb，BTN 改加到 6.9bb。CO 拿 99 約九成直接推，只有約一成會加到 15bb。這次全下能讓 BTN 所有 KQo 都棄牌，AJo 也只跟約 46%。',
      '80bb 時，直接全下多冒了將近 30bb 的風險，能當場贏到的底池只從 11.7bb 增到 12.8bb。CO 改成 4bet 到 21bb，BTN 的 KQo 又全都跟注。這也解釋了為什麼回到 K72，CO 拿 99 必須把 BTN 的 KQ 算進來。',
    ],chart:exhibit(fourbet,3,'只比較兩種 4bet，沒有列出跟注。兩次的 3bet 尺寸也跟著碼量改變。')},
    {title:'換成小盲跟了 4bet，T87 竟然先打八成',paragraphs:[
      '回到 80bb，這次換到沒位置的 4bet 跟注方。LJ 開到 2.3bb，SB 加到 10.3bb，LJ 再加到 22bb，SB 跟注。底池 46bb，後手 58bb。在 K♠️7🔷2❤️ 上，SB 領打不到 2%。換成 T❤️8🔷7☘️，領打卻增加到約 84%。',
      '翻前 LJ 拿 TT 只有約 3% 加到 22bb，88 完全不這樣打。到了 T87，兩家都沒有 J9 和 96 的順子，SB 卻有約 9% 是暗三條，LJ 只有 1%。SB 拿到暗三條，可以先向超對拿價值。拿 99 則是一對加雙頭順，遇到超對也有機會反超。這手牌在 SB 翻前跟注的範圍裡有約 2.5 組，到了翻牌約 95% 打 11.5bb。LJ 卻一組 99 都沒有。',
    ],range:grid('SB 跟 4bet 之後，哪些牌帶頭下注？','99',{'T87 彩虹':sbTen,'K72 彩虹':sbKing}),
    chart:exhibit(lead,1,'同樣剩約 1.3 個底池，兩家最常拿到的強牌變了，下注的順序也跟著換。',1)},
    {title:'小盲先打四分之一池，LJ 拿超對怎麼回應？',paragraphs:[
      '在 T87，小盲先打 11.5bb 的頻率約 73%。LJ 拿 AA 全部跟注，KK 約一半全下，QQ 卻有約 87% 全下。這些比例是在 LJ 用這手牌做了 4bet 之後才算。即使 QQ 選擇全下的頻率很高，翻前只有約 0.64 組 QQ 會加到 22bb。',
      '把兩張黑色的 A 換成兩張黑色的 K。拿 AA 跟注，轉牌發 K 或 Q，對方的 AK、AQ 中對也追不上。手上是 KK 時，讓這批牌有機會在轉牌補到 A 的代價大得多。從 EV 也看得出來，黑色 AA 跟注比全下多約 0.88bb，黑色 KK 兩者只差約 0.01bb。黑色 QQ 雖然常推，跟注的 EV 反而高約 0.02bb，可能是收斂誤差。實戰先記住這手 AA 很值得慢打。',
    ],range:grid('T87，LJ 的 AA、KK、QQ 怎麼回應 11.5bb？','AA',{'LJ 回應':sbTen+'-vs-R11p5'})},
  ],
  rule:'4bet 底池先還原兩家拿哪些牌全下、哪些牌慢打。高牌面比較兩家的強頂對和超對，中低連張再找兩邊有沒有順子、暗三條和帶聽牌的一對。底池已經夠大時，打小也能兼顧打光和讓較差的牌繼續。',
};
