import {grid,exhibit,defence,comboEV} from './evidence.js';

const lj='srp80-lj-bb-Ah6d3c-X-vs-R2',btn='srp80-btn-bb-Ah6d3c-X-vs-R2';
const ljBig=lj+'-vs-R10p4',btnBig=btn+'-vs-R10p4',btnSmall=btn+'-vs-R7p55';
const reaction={LJ:ljBig,BTN:btnBig};
const checked973='f80-co-btn-9h7h3d-X',halfPot=checked973+'-vs-R22p25';

export const xr={
  id:'ace-branches',unit:'core-blinds-ip',sources:[
    'after-check-two-overs','after-check-last-bet','ace-mixture','ace-dirty-outs','ace-reprice-arrival',
    'ace-reprice-removal','ace-reprice-middle','ace-reprice-two','ace-reprice-draw',
  ],
  title:'80bb 被過牌加注，單次加注底池的 K high 和 4bet 底池的 A high 能跟到多大？',
  intro:'80bb，LJ 開到 2.3bb，BB 跟注。A❤️6🔷3☘️，BB 過牌，LJ 拿 K♠️7♠️ 往 6.1bb 打 2bb。被大盲跟注，K7 對跟注範圍只剩約 21% equity。被加注，對加注範圍卻有約 34%。這時最容易犯的錯，就是看到加注裡有很多沒中的牌，就以為自己可以多跟。',
  nodeIds:[lj+'-vs-R7p55',btnSmall,lj,btn,ljBig,btnBig],focus:'K7s',holding:'Ks7s',
  sections:[
    {title:'大盲哪一段手牌會選擇加注？',paragraphs:[
      '固定 LJ 拿 K♠️7♠️。BB 的跟注裡約四分之三是一對，兩對以上不到 2%。看加注範圍，兩對以上增加到約 32%，沒中的高牌也占約 45%。只有一對的牌反而只占兩成多。',
      '這就是比較極化的過牌加注。拿價值有 A6o、A3o，詐唬有 54o、75s 這類還能補順的牌。K7 對 A6 幾乎沒有機會，碰到 5🔷4☘️ 卻還有約 52% 勝率。被加注反而有較高的 equity，主要是因為對手把不少普通的一對放在跟注。',
    ],range:grid('A63 面對 2bb，從 A6o、A3o 看到 54o、75s','54o',{'對 LJ':lj,'對 BTN':btn}),
    chart:exhibit('ace-branches',1,'先固定 LJ 拿 K♠️7♠️。高牌包含還沒中對、卻能靠轉牌補順的組合。',1)},
    {title:'換成 BTN 開池，哪三組 K7s 真的會跟？',paragraphs:[
      '同樣開 2.3bb、翻牌打 2bb。BB 加到 7.55bb，BTN 的 K7s 約 86% 跟注。K♠️7♠️ 卻幾乎全棄，K🔷7🔷、K❤️7❤️ 和 K☘️7☘️ 幾乎都跟。三組有後門同花，為什麼合起來不是 75%？',
      '黑桃這組一開始只有約 26% 打 2bb，另外三組都超過一半。把四組的下注頻率加起來，合計約 1.95 組，黑桃實際只占 13%。平常在翻牌看到的四種花色，走到面對加注這一步，已經不是各占四分之一。',
    ],chart:exhibit('ace-mixture',0,'先用拿到每組底牌後打出 2bb 的頻率，估計遇到加注以前各自還剩多少。',1)},
    {title:'有沒有後門，為什麼能差快一個大盲？',paragraphs:[
      '補 5.55bb，跟完底池 21.2bb，直接攤牌只需要約 26%。黑桃和方塊的 equity 都在四成左右。真正的問題是跟完這筆，兩邊都還有七十幾個大盲。轉牌什麼都沒補，再遇到大注，很難靠 K high 把勝率實現完。',
      'K🔷7🔷 約有兩成轉牌能繼續聽花，K♠️7♠️ 完全沒有這個機會。方塊跟注比棄牌多約 0.42bb，黑桃卻少約 0.53bb。這兩組底牌還會擋掉不同的過牌加注，不能把全部差距都歸給後門花。',
    ],chart:comboEV('BTN 面對 7.55bb，跟注比棄牌多賺多少？',[
      ['K♠️7♠️',btnSmall,'Ks7s','C','F'],['K🔷7🔷',btnSmall,'Kd7d','C','F'],
    ],'直接攤牌只差約 2%，有方塊能跟，只有黑桃就得棄牌。',1)},
    {title:'同一個 7.55bb，對 LJ 的加注範圍又不一樣',paragraphs:[
      '若開池者是 LJ，手上同樣拿 K♠️7♠️，BB 加到 7.55bb 的牌裡約四成沒中對，對 BTN 卻約占 55%。把 K7s 各種花色加總，LJ 面對這個尺寸只有約 7% 跟注，和 BTN 的 86% 差得很遠。',
      'BB 再加大到 10.4bb，連 BTN 的 K7s 都只剩約 17% 跟注。這個尺寸對 LJ 約占大盲防守決定的 9%，對 BTN 卻只有約 1%。比較打法時要把實際遇到的機會一起記，別花最多時間背最少碰到的組合。',
    ],chart:exhibit('ace-mixture',5,'左半和右半分別是 BTN 與 LJ。加注變大，除了價格，對面的牌也一起改變。'),
    range:grid('開池方被加注，先固定位置換尺寸','K7s',{'BTN 對 7.55':btnSmall,'BTN 對 10.4':btnBig,'LJ 對 7.55':lj+'-vs-R7p55'},1)},
    {title:'價值端換成 AK，也要看大盲會拿什麼再推',paragraphs:[
      'BB 加到 10.4bb，LJ 拿 A♠️K♠️ 約 45% 再加到 25.2bb，和跟注只差約 0.01bb。A🔷K🔷 約六成加到 19.3bb，卻完全不用 25.2bb，因為加到 25.2bb 比跟注少賺約 0.27bb。到了 BTN，兩組都更多跟注，尤其方塊那組幾乎每次都跟。',
      '再從 BB 看。遇到 BTN 少見的 25.2bb，5☘️4☘️ 已有雙頭順，約八成直接推。7☘️5☘️ 只差 4，卻幾乎都跟。拿 7☘️5☘️，轉 9☘️ 能同時聽 4、8 和同花，轉 8☘️ 也能聽 4、9 和同花。只轉 K❤️ 就只剩四張 4 可以補順。保留看轉牌再決定的機會很有價值，直接推比跟注少賺約 3.2bb。',
    ],range:grid('LJ 與 BTN 都面對 10.4bb，再加注的範圍有多寬？','AKs',reaction),
    chart:exhibit('ace-reprice-draw',2,'最後站在大盲，只看面對 BTN 再加到 25.2bb。兩手的後門相似，現有的順子聽牌卻差一倍。',1)},
    {title:'兩家都有 80bb，怎麼換成有人拿 AK 過牌全下？',explains:['after-check-two-overs'],paragraphs:[
      '換成 CO 開到 2.3bb，BTN 加到 8bb，CO 4bet 到 21bb，BTN 跟。9❤️7❤️3🔷，底池已經有 44.5bb，兩家只剩 59bb。CO 過牌，拿 A♠️K☘️ 遇到 BTN 打 11.1bb，約 94% 跟注。換成 BTN 打 22.25bb，這次卻約 41.5% 棄牌、46.6% 全下，只剩 11.9% 跟注。',
      '先看全下有什麼好處。固定 CO 拿 A♠️K☘️，BTN 原本打半池的牌約 17% 會棄掉，裡面有 K❤️Q🔷。就算本來領先這組 KQ，也很樂意讓它放棄補到 Q 的機會。這些牌棄牌時，你直接贏 66.75bb。把棄牌率算進來，平均貢獻約 11.1bb。',
      '被跟注還有約 28.3% equity，平均能拿回 162.5bb 的 28.3%，大約 46bb。扣掉自己推的 59bb，每次被跟約虧 13bb。乘上八成多的跟注率，幾乎剛好抵掉對手棄牌的收益。全下最後賺 0.18bb，只跟也賺 0.11bb。這裡不需要記 AK 推幾成。值得記的是，底池已經夠大、被跟注還能贏，對手不用常常棄牌，你就能考慮半詐唬。',
    ],range:grid('CO 拿 AK，面對四分之一池和半池','AKo',{'對 11.1':checked973+'-vs-R11p1','對 22.25':halfPot},1),
    chart:exhibit('after-check-two-overs',0,'CO 過牌後才比較兩個尺寸，手上固定是沒有紅心的 A♠️K☘️。',1)},
    {title:'換到 BTN，哪幾組 AJ 能跟注全下？',explains:['after-check-last-bet'],paragraphs:[
      'BTN 打了 22.25bb，被 CO 推到 59bb。再補 36.75bb，最後能爭 162.5bb，需要約 22.6% equity。T♠️T🔷 有 45.3%，跟注比棄牌多賺約 36.9bb。要是只想到 CO 會拿 JJ 到 AA 過牌全下，很容易低估這手超對。',
      '拿 AJ 就接近門檻了。A♠️J🔷 只有 20.6%，跟注虧約 3.32bb。把黑桃 A 換成 A❤️，擋掉 CO 會推的 A❤️K❤️、A❤️Q❤️ 等同花聽牌，還多了後門花。這手約 22.8%，跟注多賺約 0.26bb。拿 A🔷J🔷 也有後門花，雖然很少走到這裡，一旦碰到全下，還有約 25.7%，跟注能多賺約 5bb。',
      '回頭看 A63 上的 K7。跟注以後還有轉牌和河牌，你得想對手會拿什麼繼續下注。這裡面對的是全下，算到攤牌的 equity 可以直接和門檻比較。兩桌都是 80bb，差別在你還有幾次決定要做。',
    ],range:grid('CO 面對半池，換到 BTN 看哪些 AJ 能跟注全下','AJo',{'CO 對半池':halfPot,'BTN 對推':halfPot+'-vs-RAI'},1),
    chart:exhibit('after-check-last-bet',2,'門檻是 22.62%。A❤️J🔷 剛好超過這個價格，TT 則有兩倍左右的 equity。',1)},
  ],
  rule:'遇到極化的過牌加注，先分開對手留在跟注的一對和拿去加注的高牌，再核對這個尺寸本身代表哪一段。拿高牌想跟，先列出能承受下一注的轉牌。拿強牌想再加注，先看對手推回來的聽牌有多強。',
};

const first='c30-LJ-9h7h3d-X',bb=first+'-vs-R4p75',raised=bb+'-vs-R9p75';
const push=raised+'-vs-RAI',smaller=raised+'-vs-R18p05';

const acePrice='f80-lj-sb-Ad6s2h-B',aceRaise=acePrice+'-vs-R22p8';
const runRaise='f80-lj-sb-7d6c5c-B-vs-R22p8';
const hjBet='hj3-7d6c5c-X-vs-R3p8',hjRaise=hjBet+'-vs-R16p3';

export const reopen={
  id:'lj-reopened-aces',unit:'core-blinds-ip',sources:['@lj-reopened-aces','@raise-last-six','core-middle-deep-trap'],
  title:'過牌加注後還要打光嗎？從 973 的頂對，到連 A high 都能跟注全下的 765',
  intro:'30bb，LJ 開到 2.1bb，BB 跟注。9❤️7❤️3🔷，大盲過牌，LJ 往 5.7bb 打 4.75bb，BB 加到 9.75bb。LJ 拿 A❤️A🔷，每次都再加注。換成 A♠️A🔷 卻每次都跟注。拿 A❤️K❤️ 聽最大同花反而跟注，K❤️Q❤️ 卻常常推。先看大盲願意加注的牌，最後再換位置看他能跟到哪裡。',
  nodeIds:[raised,bb,push,smaller],focus:'AA',holding:'AhAd',
  sections:[
    {title:'先把大盲的不同加注尺寸分開',paragraphs:[
      'BB 面對 4.75bb，約一半棄牌、42% 跟注，加到 9.75bb 約占整個範圍的 5.5%，還有其他更大尺寸和直接全下。只看 9.75bb，扣掉 LJ 的 A❤️A🔷，大盲約有 35 組加注，光是頂對就有約 23 組。',
      '這個尺寸裡幾乎找不到兩對以上。比較常見的除了頂對，還有帶一張紅心的中對、同花聽牌和一些 A high。所以有位置的 LJ 碰到加注，超對仍可能有很好的機會再加注拿價值。',
    ],range:grid('BB 面對 4.75bb，先找出加到 9.75bb 的牌','76o',{'BB 防守':bb}),
    chart:exhibit('lj-reopened-aces',1,'兩列加注總量都只算 9.75bb。換了 AA 的花色，對手能用的 A9 和 A 高聽牌也會跟著變。',1)},
    {title:'AA 帶一張紅心，對手反而更少棄牌',paragraphs:[
      'LJ 的 A♠️A🔷 碰到 9.75bb 幾乎全跟，A❤️A🔷 約一半加到 18.05bb，另一半直接推到 27.9bb。拿走 A❤️，BB 少了 A❤️ 搭一張小牌的加注，也少了 A❤️ 搭另一張紅心的強聽牌。',
      '如果 LJ 推，拿 A❤️A🔷 遇到棄牌約 13%，沒有紅心則約 18%。但是，帶 A❤️ 被跟時還有約 77% equity，沒紅心約 73%。對手拿 K❤️6❤️，自己多一張 A❤️ 既少給對手一張補花的牌，還有機會在連發兩張紅心時做出更大的同花。',
    ],range:grid('LJ 面對大盲過牌加注，對照 AA、AKs、KQs','AA',{'LJ 回應':raised}),
    chart:exhibit('lj-reopened-aces',7,'有紅心時再加注的理由變多，但同樣帶 A❤️ 的兩組 AA，全下相對跟注的 EV 也不完全相同。',1)},
    {title:'換成自己聽花，最好的聽牌反而跟注',paragraphs:[
      '拿 A❤️K❤️，對大盲這段加注約有 56% equity，K❤️Q❤️ 約 53%。碰到 A♠️9♠️ 時方向卻相反。AK 補到 A 會讓對手做成兩對，KQ 的兩張高牌都能反超。只對大盲的同花聽牌，AK 又有約 79% equity，KQ 約 54%。',
      '先想平跟的好處。A❤️K❤️ 補花通常能向小同花拿價值，而且目前就贏過很多沒中對的紅心。直接推要讓大盲棄掉約 16% 才追得上跟注，實際只有約 15%。K❤️Q❤️ 要約 18%，實際卻有約兩成。結果 AK 平跟多賺約 0.15bb，KQ 全下多賺約 0.19bb。',
    ],chart:exhibit('lj-reopened-hearts',6,'門檻是讓全下跟平跟一樣有利所需的棄牌率，已算進被跟時的勝率。',1)},
    {title:'輪到 BB，頂對比中對更接近棄牌',paragraphs:[
      'LJ 推到 27.9bb，BB 已經放了 9.75bb，再補 18.15bb 能爭取 61.5bb，需要約 29.5%。9♠️4♠️ 有頂對，卻只有約 28.3%。7♠️6❤️ 是中對，反而有約 32.2%。',
      '對上 A☘️9☘️，94 配到 9 仍輸踢腳，76 卻還能補一張 7 或 6 反超，兩手分別只有約 13% 和 27% 勝率。若轉牌來 T❤️，76 還能聽順、聽花，遇到某些手牌甚至能靠 8❤️ 做出同花順。',
    ],range:grid('LJ 再加到 18.05bb 或直接推，大盲怎麼回應？','76o',{'面對 18.05':smaller,'面對全下':push}),
    chart:exhibit('lj-reopened-seven',1,'跟注後直接攤牌。頂對擋到更多對手的 9x，但碰到剩下那些更強的 9，也比較難追。',1)},
    {title:'換到 4bet 底池，哪兩組 76s 還能跟注全下？',explains:['raise-last-six'],paragraphs:[
      '80bb，LJ 開到 2.3bb，SB 加到 10.3bb，LJ 再加到 22bb，SB 跟。A🔷6♠️2❤️，LJ 打 4.6bb，SB 過牌加到 22.8bb，LJ 推 58bb。SB 要補 35.2bb，最終底池 162bb，門檻約 21.7%。',
      '9♠️9❤️ 對全下只有約 9% equity，7🔷6🔷 卻有約 23%。對方有大量 AQ、AK，76 補兩對、三條和後門花都可能贏。若手上改成 7☘️6☘️，公共牌沒有梅花，就只剩 18% 左右，跟注要少賺約 5.45bb。',
    ],range:grid('小盲過牌後，先拿 76s，再換 AQs 看兩次的決定','76s',{'SB 對 4.6':acePrice,'SB 對推':aceRaise+'-vs-RAI'},1),
    chart:exhibit('raise-last-six',4,'同一格 76s，先對照有沒有後門花。這次差距已經大到會直接改變跟注決定。')},
    {title:'76s 喜歡拿後門花，AQs 卻是沒後門花的那組賺最多',explains:['raise-last-ace'],paragraphs:[
      '同樣這張 A🔷6♠️2❤️。小盲拿 A❤️Q❤️、A♠️Q♠️ 或 A☘️Q☘️，面對 4.6bb 超過 95% 加到 22.8bb，被推都會跟。但只看最後跟注的 EV，有後門花的兩組各賺約 22bb，沒後門花的 A☘️Q☘️ 竟然能賺約 43bb。',
      '換到 LJ 看 AKs。拿 A❤️K❤️ 和 A♠️K♠️，面對 22.8bb 都只有約 2% 推。拿 A☘️K☘️ 卻有約 78% 推。小盲手上有 A☘️，正好擋到最常推的那一組。按翻前到翻牌每個動作的頻率加權，LJ 全下的 AKs 就從約 0.35 組減到 0.02 組。',
      '注意這裡比的是碰到全下以後，跟注和棄牌的差距。退回小盲剛面對 4.6bb 時，A❤️Q❤️ 加到 22.8bb 還賺得比較多，約 36.5bb，A☘️Q☘️ 則是 33.8bb。拿同一手牌，每次輪到你決定以前，都要先看對手又做了什麼選擇。',
    ],range:grid('A62，先看 LJ 哪些 AKs 全下，再回上圖看小盲的 AQs 會不會跟','AKs',{'LJ 對 22.8':aceRaise}),
    chart:exhibit('raise-last-ace',3,'小盲拿不同花色的 AQs，LJ 全下的 AQo 組數變化不大，AKs 卻少了一大半。',1)},
    {title:'把翻牌換成 765，還能跟注全下的底對有哪些',explains:['raise-last-five'],paragraphs:[
      'LJ 還是打 4.6bb，小盲過牌加到 22.8bb。翻牌換成 7🔷6☘️5☘️，LJ 推的頻率從約 13% 增到 37%。A62 上 QQ 約九成只跟，765 上的 QQ 每次都推。同一手 QQ，從落後每一手 Ax 變成能向頂對和聽牌收費，才有理由把底池造大。',
      '小盲拿 T♠️T☘️，面對全下有約 24% equity，跟注賺 4.3bb。拿 A♠️5♠️ 卻有約 30%，跟注多賺 13.2bb。碰到 K❤️K🔷，A5 還有三張 A 和兩張 5 能馬上反超，TT 則只有兩張 T。碰到 AA，A 不再是補牌，不過自己手上拿走了一張 A，也少碰到一部分 AA。',
      '再看 LJ 拿 A❤️K❤️。翻牌沒有紅心，遇到小盲的加注，自己再推還得多放 53.4bb。被跟時約有 27.9% equity，再算進小盲約一成的棄牌率，全下幾乎剛好打平。小盲看見 LJ 推，不能只把超對算進去。',
    ],range:grid('765，比較 LJ 拿 QQ 和小盲拿 TT、A5s','TT',{'LJ 對 22.8':runRaise,'SB 對推':runRaise+'-vs-RAI'},1),
    chart:exhibit('raise-last-five',1,'只挑 LJ 的 K❤️K🔷，對照小盲三種牌能贏多少。99 還能等到 8 補順。',1)},
    {title:'對手根本不棄牌，拿 AK 推還有機會賺嗎？',explains:['raise-last-jack','raise-last-king'],paragraphs:[
      '翻牌還是 765，這次兩家只有 30bb。HJ 開到 2.1bb，BTN 3bet 到 6.3bb，HJ 跟。翻牌 HJ 過牌，BTN 打 3.8bb，HJ 加到 16.3bb。BTN 全下到 23.7bb，HJ 只要再跟 7.4bb，最後底池是 62.5bb。只需約 11.8% equity，連 A🔷J☘️ 都有約 21.5%，原解在這裡全部跟注。',
      '站到 BTN 這邊。拿 A❤️K❤️ 全下還要多放 19.9bb。既然 HJ 每次都跟，你得拿到最後底池的 31.84%。對上 HJ 真的會加到 16.3bb 的牌，A❤️K❤️ 約有 31.84% equity，全下和棄牌的 EV 差不到 0.01bb。這手很接近打平，換成有同花聽牌的 A☘️K☘️，全下賺 13.97bb，跟注也賺 13.96bb。',
      '最後分開算兩次。加注的當下，能打掉哪些牌？被推回來以後，最後跟注還差多少？HJ 拿 A🔷J☘️ 補 7.4bb 比棄牌多賺約 6bb，但從加到 16.3bb 以前算起，碰上 BTN 全下，這一手仍然要虧約 10.3bb。不能只看最後一次跟注很賺，就說一開始應該加注。',
    ],range:grid('從 HJ 的過牌加注，一路看 BTN 推回來和 HJ 的最後跟注','88',{'HJ 對 3.8':hjBet,'BTN 對 16.3':hjRaise,'HJ 對推':hjRaise+'-vs-RAI'},1),
    chart:exhibit('raise-last-jack',3,'兩組 AJ 都超過 11.84% 的門檻。這次跟注可以少虧一些，無法讓前面放進去的籌碼全部回來。',1)},
  ],
  rule:'面對過牌加注，先辨認這個尺寸裡的頂對、兩對和聽牌，再比較推和跟的 EV。換自己面對全下，重新算還得補多少。如果對手有很多 AQ 和 AK，中對加後門花的 76s 比 99 多了中兩對和後門成花的機會，有時反而更適合跟注。',
};
