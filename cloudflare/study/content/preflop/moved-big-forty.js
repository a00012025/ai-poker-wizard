import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {againstCall,arrival,bySeat,call,deal,labelled,paired,perMillion,raise,range,seats,shove,subset} from './moved-big-evidence.js';

const [fifteen,twenty,lj50,hj35,co40,btn10]=seats(8051,'UTG UTG+1 LJ HJ CO BTN');
const [utg20,utg50,lj35,hj30,co100,btn15]=seats(7941,'UTG UTG+1 LJ HJ CO BTN');
const [hundred,second35,ljDeep,hj15,co30,btn20]=seats(7949,'UTG UTG+1 LJ HJ CO BTN');
const first=[fifteen,utg20,hundred],opener=['UTG 15','UTG 20','UTG 100'];
const eights={
  id:'moved-big-utg-eights',title:'大盲有 45bb，面對 UTG 開池，88 推回去，AA 反而只跟？',
  ...deal('8s8d',first,['UTG','45bb','88','QQ','KK','AA','3bet jam'],
    {'f8051-UTG':'55','f7941-UTG':'55','f7949-UTG':'55'}),
  focus:'88',
  intro:'八人桌，均碼 40bb。UTG 剩 15bb，開到 2bb，六家都棄。你在大盲有 45bb，拿 8♠️8🔷，底池 4.5bb。',
  question:'你可以跟、加到 5bb 或推到 15bb。拿 88 原解每次推，換成 AA 你會加到多少？',
  feedback:'拿 AA，原解約 99% 只跟。這手加到 5bb 和平跟只差約 0.003bb，直接推卻少贏約 0.22bb。把兩家能打的籌碼加深，就能看到三個選項怎麼互換。',
  sections:[
    {title:'同樣拿 45bb，先算這次到底能推多大',paragraphs:[
      '三桌均碼 40bb，大盲都有 45bb。UTG 分別有 15、20、100bb。三次都是 UTG 開到 2bb，其他人全棄。其餘六家的籌碼也各有不同，這裡先比較你真正能投入多少。',
      '第一桌大盲再放 14bb，就能讓 UTG 決定要不要打光。第二桌要再放 19bb。第三桌 UTG 有 100bb，能把你淘汰。這次要再放 44bb，對手棄牌時能贏的底池卻仍然只有 4.5bb。',
      '三家開到 2bb 的比例只差約 1.5%。就算開池範圍相近，不能用一樣的方式回應。',
    ],chart:chart('三位 UTG 各有多少起手牌開到 2bb？',labelled(first,opener,arrival),
    '標籤列的是 UTG 起手籌碼。每列都從他全部起手牌算起。',Array(3).fill('raise'))},
    {title:'拿 88，對最深的 UTG 其實更有機會贏',paragraphs:[
      '三家都有六組 77 會開到 2bb。再往下看 55，第一桌幾乎沒開，第二桌約 2.91 組，第三桌六組全開，還加了約一組 44。你拿 88，希望這些牌跟進來。',
      '只拿兩家底牌估算，88 對三家開池牌都略高於五成，第三桌還最高。不過開池的人一看到你推，他可以棄掉小對子和兩張高牌。願意跟足 45bb 的那批牌，得另外看待。',
    ],chart:chart('大盲拿 88，對著三位 UTG 開到 2bb 的全部底牌，攤牌權益有多少？',labelled(first,opener,id=>percent(range(id,'88').eq)),
    '只扣你手上的 88，沒有估其他人棄的牌。這裡還沒讓 UTG 回應你的 3bet。')},
    {title:'少贏兩個大盲的那一次',paragraphs:[
      '對 15bb 的 UTG，推比平跟多贏約 0.79bb，比加到 5bb 多約 0.27bb。換到 20bb 那一桌，推比平跟多約 0.31bb，對加到 6bb 的優勢卻只剩約 0.05bb。',
      '遇到 100bb 的 UTG，原解拿 88 約 97% 平跟，少量加到 8.5bb。假設你還是推回去，這次推比棄牌少約 0.29bb。原本能靠平跟多贏約 1.73bb，一來一回少了兩個大盲。',
      '例如 UTG 拿 AKo，你讓他棄牌，就能打掉一手對你約有 45% 攤牌權益的牌。但碰上比你大的對子跟注，能輸的籌碼也隨著有效深度增加。光知道能打掉兩張高牌，還不夠支持推到 45bb。',
      '換成 99，面對 100bb 的 UTG 推到 45bb，比棄牌多賺約 0.33bb。平跟卻能多賺約 1.98bb。只拿棄牌當基準，會漏看改成推要放棄的 1.65bb。',
    ],chart:chart('大盲拿 88，推比只跟到 2bb 多贏多少？',labelled(first,opener,id=>againstCall(id,'88')),
    '大盲依序加到 15bb、20bb、45bb。負數表示少贏，第三桌連棄牌都比推好。',null,'bb')},
    {title:'QQ 先換成另一個尺寸',paragraphs:[
      '同樣三桌，手上換成 QQ。你被跟注時，還有機會領先 99、TT、JJ。反過來，這些牌也可能只願意跟你打比較小的底池。你希望他用哪個尺寸繼續？',
      '原解對 15bb 的 UTG 幾乎每次推。對 20bb 的 UTG，88 還在推，QQ 卻每次加到 6bb。對 100bb 的 UTG，QQ 分成平跟和加到 8.5bb，幾乎不推。對手的深度一變，不只推的牌少了，留下來打翻牌的強牌也不同。',
    ],chart:chart('大盲拿 QQ，推比另一個 3bet 尺寸多贏多少？',labelled(first,opener,id=>gap(id,'QQ',shove(id),raise(id))),
    '三桌可用的非全下尺寸依序為 5、6、8.5bb。第三桌平跟和加到 8.5bb 也差不到 0.001bb。',null,'bb')},
    {title:'最不怕兩張高牌的 AA，反而最常留下翻牌',paragraphs:[
      '第一桌 AA 約 99% 只跟，KK 卻約 99.64% 推。假設 UTG 拿 A❤️Q🔷，翻牌 A☘️9♠️3🔷。你拿 K♠️K🔷 就被反超，拿 A♠️A🔷 卻能用三條向他的頂對拿價值。',
      '拿 AA 也把對手的 AK 從十六組擋到八組。你推到 15bb，他就得現在決定願不願意打光。只跟 1bb 讓他保留所有開池牌，還有機會看他用較弱的牌繼續下注。',
    ],chart:chart('大盲拿 AA，有多常只跟到 2bb？',labelled(first,opener,id=>rate(id,'C','AA')),
    '其他次數都用非全下尺寸加注。拿 KK 在第一桌直接推的比例很高，但和加到 5bb 只差約 0.002bb。',Array(3).fill('call'))},
    {title:'把最大的頻率差和最大的 EV 差分開',paragraphs:[
      '拿 AA 面對 15bb 和 20bb，平跟從約 99% 降到約 40%。然而這兩桌，加注和跟注的 EV 差都小到求解精度就可能影響比例。',
      '再看 100bb 那桌。大盲加到 8.5bb，比平跟多贏約 0.59bb。兩家都還有幾十個大盲，現在只用 1bb 跟進去，底池只有 5.5bb。你先加到 8.5bb 被跟，翻牌底池就有 18.5bb，更容易再向較弱的牌拿價值。',
    ],chart:chart('大盲拿 AA，非全下 3bet 比平跟多贏多少？',labelled(first,opener,id=>againstCall(id,'AA',raise(id))),
    '這張圖沒有拿推當基準。前兩桌差距極小，第三桌原解每次加到 8.5bb。',null,'bb')},
  ],
  rule:'短碼開池，有些中對子想推，有些大對子想留他打翻牌。換到能打幾十個大盲的對手，別忘了重新比較非全下 3bet。',
  transfer:'面對 100bb 的 UTG，拿 99 直接推還能贏過棄牌。這樣推算不算好選擇？',
  resolution:'拿 99 推比棄牌多約 0.33bb，平跟卻多約 1.98bb。你有一個能再多贏約 1.65bb 的選項。這裡拿棄牌當唯一基準，會漏掉最值得修正的錯誤。',
};

const utgJam='ft-8051-UTG-BB-RAI',hjJam='ft-7949-HJ-BB-RAI',coJam='s17687-BB-CO-jam';
const jams=[utgJam,hjJam,coJam],later=[hjJam,coJam];
const threes={
  id:'moved-big-threes',title:'拿 33 跟注 15bb 全下，就差對手推不推 22 嗎？',
  ...deal('3s3d',[hjJam,coJam,utgJam,hj15,fifteen],['15bb','33','22','A3s','JTs','UTG','HJ','CO','跟注全下'],
    {'f8051-UTG':'AQo','f7949-HJ':'22','s17687-CO':'22'}),
  focus:'33',
  intro:'八人桌，均碼 40bb。前面三家棄牌，15bb 的 HJ 全下。CO、BTN、小盲都棄。你在大盲有 45bb，拿 3♠️3🔷，底池 17.5bb。',
  question:'HJ 有兩張高牌，你往往略占優勢。他有比你大的對子，你就很難贏。補 14bb 需要約 44.44%，這手有嗎？',
  feedback:'對 HJ 跟注平均少贏約 0.16bb，原解每次棄。換成另一桌的 CO 同樣推 15bb，跟注反而多贏約 0.92bb。他會拿 22 推，還有其他原因嗎？',
  sections:[
    {title:'同一個 15bb，三家各有多常推？',paragraphs:[
      '另一桌均碼 30bb，CO 有 15bb，後面 BTN 有 20bb、小盲有 26bb，你有 17bb。他推、其他兩家棄牌，你也補 14bb 爭 31.5bb。兩手都只算籌碼，你輸了剩 30bb 或 2bb，不影響價格。',
      '再找一桌均碼 40bb、你有 45bb 的牌局。這次是 UTG 有 15bb。他身後還有七家，原解選直接推的比例不到 0.01%。同樣剩 15bb，還要看位置和身後碼量，才能判斷他有多常推。',
    ],chart:chart('三家各有一百萬次先開池的機會，預計各有幾次直接推？',bySeat(jams,perMillion),
    '各位置依原解比例換算。三次都是 15bb 全下，UTG 約 0.0091%、HJ 約 5.54%、CO 約 12.25%。',Array(3).fill('jam'),' 次')},
    {title:'只差一個座位，跟注差超過一個大盲',paragraphs:[
      '用跟注 EV 反推，面對 HJ 的全下，33 平均分回約 43.93%，比打平少 0.5%。換到 CO，分回約 47.37%，就有餘裕了。兩桌身後的人數和籌碼同時變動，不能只靠位置推論。',
      'UTG 那次跟注平均少贏約 0.11bb，原解仍有約 15% 跟。扣掉你的 33，他所有推牌加權後只剩約 0.12 組。這個極小分支的頻率與 EV 有落差，不適合當實戰跟注比例。以下集中看 HJ 和 CO。',
    ],chart:chart('你在大盲拿 33，補 14bb 跟注比棄牌多贏多少？',bySeat(jams,id=>call(id,'33')),
    '每桌都先扣掉已放的大盲。UTG 的全下極少發生，和另兩次分開解讀。',null,'bb')},
    {title:'六組 22 很有用，但大對子也變多了',paragraphs:[
      '你拿 33，對 AQo 有約 53% 攤牌權益。對手改拿 44，你的權益降到約 19%。他若拿 22，你卻有約 80%。HJ 的 22 一律棄牌，CO 六組全推。',
      '可是 44 到 77，HJ 推了約十三組，CO 也增加到約二十組。關鍵是兩家全部的推牌，扣掉你的 33 後，約有 69 組和 155 組。較大的對子雖然多了，占比卻從約 19% 降到 13%。',
      '把 33 換成 44，原本 HJ 的六組 44 被擋到只剩一組，他還會拿 33 推，這次換我們領先。大盲的 44 面對 HJ 推 15bb 每次都跟，比棄牌多賺約 1.34bb。',
    ],chart:chart('固定大盲拿 33，HJ 和 CO 各推多少組 22 和 44 到 77？',()=>['2','4567'].flatMap((ranks,i)=>later.map((id,j)=>[
      (j?'CO ':'HJ ')+(i?'44–77':'22'),subset(range(id,'33'),h=>h[0]===h[1]&&ranks.includes(h[0])),
    ])),'先扣掉大盲的 33，再把各種對子按推的比例加權。HJ 和 CO 拿 88 都只開到 2bb。',Array(4).fill('jam'),' 組')},
    {title:'把 CO 的 22 拿掉，還能跟嗎？',paragraphs:[
      '先做一個兩家底牌的試算。只扣你的 33，把對手每手推的組合乘上你對那手的攤牌權益，加總再除以全部推牌組數。對 CO 約有 48.76%。現在只刪掉六組 22，分子和分母都要重算。',
      '刪完還有約 47.49%。這六組很值錢，但光拿掉它們還不足以讓這個估算跌破 44.44%。',
      '再看 HJ，同樣算法約 44.65%，剛好落在打平線上方，原解跟注卻少贏。試算沒估其他人棄牌的影響。遇到這種接近打平的手牌，不能把近似值當成原解的跟注結論。',
    ],chart:chart('只看兩家底牌，33 對各批推牌的攤牌權益',()=>[
      ['HJ',percent(range(hjJam,'33').eq)],['CO',percent(range(coJam,'33').eq)],['CO 去掉 22',equityWithout(range(coJam,'33'),['22'])],
    ],'最後一列只改 CO 推 22 的頻率，其他牌不動。這是試算，沒有重求整桌策略。')},
    {title:'換成 A3s 和 JTs，看看方向還在不在',paragraphs:[
      'A3s 和 JTs 都不像 33 一樣能主導 22。對 HJ，原解 A3s 和 JTs 都棄，對 CO 兩手卻都跟。JTs 對 CO 跟注只多約 0.10bb，比剛才拿 33 小得多。',
      '打 15bb 全下，先記幾手容易跨過門檻的牌。遇到一個把 22 留在棄牌、又常推 44 到 77 的人，33 會少掉很好的對手。你如果還拿 A3s，還得回去數他推了多少較大的 A。',
    ],chart:chart('兩家都推 15bb，大盲拿 A3s 和 JTs 跟注比棄牌多贏多少？',paired(later,['HJ','CO'],['A3s','JTs'],call),
    '同一手先看 HJ，再看 CO。拿 A3s 時，扣掉的牌和先前拿 33 時不同。',null,'bb')},
    {title:'同樣的 33，遇到 2bb 開池反而能推回去',paragraphs:[
      '回到兩桌大盲有 45bb 的情境。如果 UTG 或 HJ 只開到 2bb，其他人全棄，你拿 33 都幾乎每次推到 15bb。特別是對 HJ，推比只跟多贏約 0.28bb。',
      '你推回去時，對方還可能棄掉兩張高牌，你有機會不攤牌就贏下 4.5bb。換成他先推，輪到你時只剩跟或棄。看到同一個 15bb，先問誰還有機會讓對方放棄。',
    ],chart:chart('對手只開到 2bb，大盲拿 33 推到 15bb 比跟多贏多少？',bySeat([fifteen,hj15],id=>againstCall(id,'33')),
    '這兩桌大盲起手都有 45bb，推到 15bb 讓對手決定要不要打光。',null,'bb')},
  ],
  rule:'拿 33 遇到全下，22 是唯一比你小的對子。除了看對手推不推 22，也要看較大對子在整個推牌範圍的占比。碰到邊界，分清楚試算和原解。',
  transfer:'如果你拿的是 44，面對 HJ 的 15bb 也該棄嗎？',
  resolution:'原解每次跟，跟注多贏約 1.34bb。原本壓住你 33 的 44 現在只剩一組。HJ 還會拿 33 直接推，這次換他撞上更大的對子。',
};

const same=[second35,lj35,hj35];
const queen={
  id:'moved-big-suited-queen',title:'同樣能打 35bb，AQs 何時從平跟換成 3bet？',
  ...deal('AsQs',[...same,twenty,utg50,ljDeep,lj50,hj30],['UTG+1','LJ','HJ','35bb','45bb','AQs','AQo','AKo','3bet'],
    {'f7949-UTG+1':'A9o','f7941-LJ':'A9o','f8051-HJ':'A8o'}),
  focus:'AQs',
  intro:'八人桌，均碼 40bb。UTG 棄牌，35bb 的 UTG+1 開到 2bb，五家都棄牌。你在大盲有 45bb，拿 A♠️Q♠️，面前有 4.5bb。',
  question:'平跟能留下較小的 A，加到 8bb 則能先把底池做大。換成 LJ、HJ 也有 35bb，開同樣尺寸，你還會做一樣的選擇嗎？',
  feedback:'原解對 UTG+1 每次跟。對 LJ 約兩成加到 8bb，對 HJ 幾乎每次都加。這三桌連大盲能選的加注尺寸都一樣，可以先把價差排除。',
  sections:[
    {title:'同樣是 AQs，對哪一家更想先加注？',paragraphs:[
      '挑三桌均碼 40bb 的牌局。開池的人從 UTG+1 換到 LJ，再換到 HJ。其他人都棄牌，三次你都能平跟、加到 8bb 或推到 35bb。三桌的其他人仍然有不同籌碼，開池者得先看完後面有哪些威脅。',
      '第一桌 UTG+1 後面有 50bb 的 LJ 和 45bb 的你。第二桌 LJ 身後有 100bb 的 CO 和你。第三桌 HJ 身後有 40bb 的 CO 和你。都至少有兩家能讓他出局，但輪到他決定時，後面的人從六家減到四家。',
      '三人開到 2bb 的比例依序約 20%、23%、26%。大盲把 AQs 加到 8bb 的比例，卻從零升到接近 100%。',
    ],chart:chart('開池者都有 35bb，大盲拿 AQs 有多常加到 8bb？',bySeat(same,id=>rate(id,raise(id),'AQs')),
    '其他次數都是平跟。這三桌拿 AQs 都不直接推到 35bb。',Array(3).fill('raise'))},
    {title:'同樣擋住 AA、QQ 和 AK，哪一邊多了牌？',paragraphs:[
      '你拿 A♠️Q♠️，對手的 AA 和 QQ 各剩三組，KK 六組，AK 十二組。這二十四組三家幾乎都開到 2bb。你擋掉的強牌數量，沒辦法解釋三桌為什麼差這麼多。',
      '改看 A8o、A9o、ATo、AJo。UTG+1 會開 ATo 和 AJo，再開一部分 A9o。LJ 把 A9o 補滿。到了 HJ，連 A8o 也九組全開。這些是你中一對 A 時最希望對手也拿到的牌。',
      '多出來的牌有機會跟你的 3bet，也可能棄牌。要知道哪一手會跟，得看開池者實際面對 8bb 的回應。光靠開池範圍，能先確認的是他帶了幾組較弱的 A 到你面前。',
    ],chart:chart('扣掉你的 AQs，三家用多少組 A8o 到 AJo 開到 2bb？',bySeat(same,id=>subset(range(id,'AQs'),h=>['A8o','A9o','ATo','AJo'].includes(h))),
    '每手不同花牌最多九組，合計最多 36 組。沒有扣其他人棄的牌。',Array(3).fill('raise'),' 組')},
    {title:'約兩成和接近全加，差多少籌碼？',paragraphs:[
      '平跟後底池只有 5.5bb，有效後手 33bb。你加到 8bb 被跟，底池變成 17.5bb，有效後手 27bb。對手用較小踢腳跟進來時，你中頂對更容易把籌碼放進去。碰到 AK 時也更容易多輸一筆。',
      '面對 UTG+1，加到 8bb 比平跟少贏約 0.16bb。對 LJ 只少約 0.004bb，對 HJ 約多 0.023bb。這幾個數字裡面，最值得先記的是哪一桌只跟明顯更好。',
    ],chart:chart('大盲拿 AQs，加到 8bb 比平跟多贏多少？',bySeat(same,id=>againstCall(id,'AQs',raise(id))),
    '同樣補 1bb 平跟或再放 7bb 加注，三次價格都相同。',null,'bb')},
    {title:'固定 UTG+1 開池，縮到 20bb 就換邊',paragraphs:[
      '現在只看三桌的 UTG+1。開到 2bb 的比例都在 19% 到 20%。你仍有 45bb，對手從 20bb 到 50bb，能加的非全下尺寸則從 6bb、8bb 到 8.5bb。',
      '對手有 20bb 時，你拿 AQs 每次加到 6bb。只要他跟，翻牌底池就有 13.5bb，剩下能打的只有 14bb。對 35bb 或 50bb，原解都每次平跟。單靠一句前位開池就跟，會漏掉第一桌。',
    ],chart:chart('UTG+1 開到 2bb，AQs 用非全下尺寸再加注比平跟好多少？',labelled([twenty,second35,utg50],['20 加到 6','35 加到 8','50 加到 8.5'],id=>againstCall(id,'AQs',raise(id))),
    '標籤先列 UTG+1 籌碼。對手有 50bb 那桌，大盲 45bb 才是有效籌碼。',null,'bb')},
    {title:'兩桌 LJ 都有 50bb，結果能重現嗎？',paragraphs:[
      '把 35bb 的 LJ 放在旁邊，另外兩桌 LJ 都有 50bb。第一位身後的 HJ 有 15bb、小盲有 20bb，第二位身後的 HJ 有 35bb、小盲只有 10bb。兩桌 LJ 開到 2bb 的比例相差不到 1%。',
      '兩次你拿 AQs 都每次只跟。如果加到 8.5bb，兩次都少贏約 0.10bb。你有 45bb，對方夠深，加注被跟後還有 36.5bb 要在沒位置時處理。換到那桌 35bb 的 LJ，兩個選項才又變得很接近。',
    ],chart:chart('改成 LJ 開池，大盲拿 AQs 再加注比跟多贏多少？',labelled([lj35,ljDeep,lj50],['LJ 35','50，SB 20','50，SB 10'],id=>againstCall(id,'AQs',raise(id))),
    'LJ 有 35bb 時加到 8bb，後兩列加到 8.5bb。兩桌 50bb 都是小盲已經棄牌。',null,'bb')},
    {title:'遇到 HJ，再查一次位置相同的對照',paragraphs:[
      'HJ 有 30bb 和 35bb 的兩桌，開到 2bb 都約 26.4%。你拿 AQs 對前者約有 61.04% 攤牌權益，對後者約 61%。只看兩家底牌，幾乎看不出差別。',
      '原解對兩家都很少平跟。30bb 那桌加到 7.5bb，比跟多約 0.23bb。35bb 那桌加到 8bb，卻只多約 0.02bb。只看行動頻率，這兩個情境又會被你記成同樣重要。',
    ],chart:chart('HJ 開池，大盲拿 AQs 用非全下尺寸再加注比跟多贏多少？',labelled([hj30,hj35],['HJ 30','HJ 35'],id=>againstCall(id,'AQs',raise(id))),
    '兩家開的比例接近，但有效後手和 3bet 尺寸一起改變。',null,'bb')},
    {title:'最後把 Q♠️ 換成 Q🔷',paragraphs:[
      '回到 20bb 的 UTG+1 開池。原解 AQs 每次加到 6bb，AQo 每次推到 20bb。你如果只想用 AT、AJ 這些較小的 A 判斷，兩手都擋掉同樣多組，還是解釋不了為什麼不同。',
      '拿兩張黑桃，加到 6bb 還留有同花發展的機會。換成不同花，先拿走底池的吸引力就提高。再換成 AKo，也幾乎每次推。這三手都會 3bet，要分開選的是尺寸。',
    ],chart:chart('UTG+1 有 20bb，大盲加到 6bb 比推到 20bb 多贏多少？',()=>['AQs','AQo','AKo'].map(h=>[h,gap(twenty,h,raise(twenty),shove(twenty))]),
    '這一次改用直接推當基準。AQs 加到 6bb 只領先約 0.022bb。',null,'bb')},
  ],
  rule:'先看同一深度下對手多開哪些較弱的牌，再固定位置，檢查再加注被跟後還有多少籌碼要打。頻率看起來一樣的兩個選擇，錯了不一定少贏一樣多。',
  transfer:'對 35bb 的 LJ 開池，拿 AQs 只約兩成加注。改拿 AQo，更常加到 8bb 嗎？',
  resolution:'原解 AQo 約 66% 加到 8bb，確實更多。不過加注和平跟差不到 0.001bb。解的精度可能影響比例，不必把兩手的頻率差當成很大的策略優勢。',
};

const cutoffs=[co30,co40,co100],sizes=['CO 30','CO 40','CO 100'];
const cutoff={
  id:'moved-big-cutoff-queen',title:'大盲拿 AQo，CO 有 30bb 可以推，有 40bb 呢？',
  ...deal('AsQd',[co40,co30,co100],['CO','30bb','40bb','45bb','AQo','AQs','AJo','3bet jam'],
    {'f7949-CO':'A6o','f8051-CO':'A6o','f7941-CO':'A6o'}),
  focus:'AQo',
  intro:'八人桌，均碼 40bb。前四家棄牌，CO 有 40bb，開到 2bb。25bb 的 BTN、10bb 的小盲都棄。你在大盲有 45bb，拿 A♠️Q🔷。',
  question:'你能加到 8.5bb 或推到 40bb。如果你記得對 30bb 的 CO，AQo 多半直接推，這次要跟著多推 10bb 嗎？',
  feedback:'這次原解約 84% 加到 8.5bb，其他幾乎都平跟。兩桌 CO 開池的比例差不到 2%，真正要重算的是推到 40bb 值不值得。',
  sections:[
    {title:'三個 CO，後面都有 25bb 的 BTN',paragraphs:[
      '三桌的大盲都有 45bb，BTN 都有 25bb。把 CO 按籌碼排好，從 30bb、40bb 到 100bb，小盲依序有 20、10、15bb。CO 最短的那桌，身後只有你能讓他出局。最深的那桌，他能讓後面三家都出局。',
      '三人都拿約三分之一的起手牌開到 2bb。BTN 和小盲都棄牌後，輪到你。你要是直接推，得再放 29bb、39bb 或 44bb。最後一桌只能打到自己的 45bb。',
    ],chart:chart('三個 CO，各有多常開到 2bb？',labelled(cutoffs,sizes,arrival),
    '每列從 CO 前面都棄牌時的所有起手牌算起。這三次大盲都能補 1bb 平跟。',Array(3).fill('raise'))},
    {title:'踢腳比你小的不同花 A，每桌約六十組',paragraphs:[
      '你拿 A♠️Q🔷，CO 的 AJo 剩九組。從 A2o 一路數到 AJo，只算踢腳輸你的不同花 A。依序約有 61、64、59 組開到 2bb。假如翻牌 A❤️8☘️2♠️，對手拿 AJo 和 ATo，都是你希望對方願意再跟注的頂對。',
      '全部開池組合一起加權，三桌的 AQo 都有六成左右攤牌權益。但對手會拿 AJo 開到 2bb，還不能證明他願意跟足 40bb。你把尺寸拉大，也可能讓自己領先的手牌先走掉。',
    ],chart:chart('大盲拿 AQo，對 CO 全部開到 2bb 的牌有多少攤牌權益？',labelled(cutoffs,sizes,id=>percent(range(id,'AQo').eq)),
    '只扣大盲兩張牌，沒有估其他人棄了哪些牌，也沒有假設 CO 面對你的加注一定跟。')},
    {title:'從約八成推，到幾乎不推',paragraphs:[
      '第一桌 CO 有 30bb，原解大盲 AQo 約八成推，另外約兩成加到 7.5bb。第二桌 CO 多了 10bb，AQo 幾乎不推，約八成改成加到 8.5bb。第三桌 CO 有 100bb，原解也只在平跟和加到 8.5bb 之間選。',
      '看到 30bb 那桌，先別把平跟、一般加注和直接推三個選項照頻率排好就收工。原解一次都沒跟，平跟會比推少贏約 0.49bb。那少用的 7.5bb 也差這麼多嗎？',
    ],chart:chart('大盲拿 AQo，三桌有多常直接推？',labelled(cutoffs,sizes,id=>rate(id,shove(id),'AQo')),
    '第一桌推到 30bb，第二桌推到 40bb，第三桌推到 45bb。',Array(3).fill('jam'))},
    {title:'兩種 3bet 幾乎打平的，正是最常推的那桌',paragraphs:[
      'CO 有 30bb 時，推比加到 7.5bb 只多 0.00042bb。這個差距小到求解精度就可能影響頻率。你如果把 AQo 和其他大牌一起加到 7.5bb，幾乎沒有損失。',
      '換到 CO 有 40bb 那桌，推比加到 8.5bb 少約 0.06bb。面對 100bb 的 CO，照樣推就少約 0.24bb。你真正該帶走的，是推不再跟小尺寸一樣好。',
    ],chart:chart('大盲 AQo，推比非全下 3bet 多贏多少？',labelled(cutoffs,sizes,id=>gap(id,'AQo',shove(id),raise(id))),
    '第一桌和加到 7.5bb 比，後兩桌和加到 8.5bb 比。負值表示一般加注較好。',null,'bb')},
    {title:'AQs 三桌都加注，為什麼偏偏不推？',paragraphs:[
      '同樣是 AQ，換成 A♠️Q♠️。你加到 7.5bb 或 8.5bb，如果對手拿 K♠️J♠️ 跟進來，翻牌 9♠️6♠️2♠️，你們都中了同花，你還能向 K 高同花拿價值。這是保留後手可能帶來的好處。',
      '三桌 AQs 都用非全下的尺寸加注。對 30bb 的 CO，直接推少贏約 0.19bb，平跟還少約 0.44bb。到了另外兩桌，再加注和平跟接近得多，推卻比再加注少約 0.38bb 和 0.62bb。',
    ],chart:chart('大盲 AQs，非全下 3bet 比平跟多贏多少？',labelled(cutoffs,sizes,id=>againstCall(id,'AQs',raise(id))),
    '這次換成同花，也換成用平跟當基準。三桌原解都選擇非全下 3bet。',null,'bb')},
    {title:'換成 AJo，什麼打法比較適合一起記？',paragraphs:[
      '把 Q🔷 換成 J🔷。對 30bb 的 CO，AJo 多半加到 7.5bb，還有約 16% 推。對後兩家則不推，改成平跟或加到 8.5bb。',
      '看 EV，三桌非全下 3bet 和平跟都差不到 0.002bb。可是後兩桌，推比加到 8.5bb 各少約 0.40bb 和 0.49bb。實戰遇到 CO 深、你也深，拿 AJo 把全下先排掉，比選平跟還是 3bet 重要得多。',
    ],chart:chart('大盲 AJo，非全下 3bet 比平跟多贏多少？',labelled(cutoffs,sizes,id=>againstCall(id,'AJo',raise(id))),
    '三個數字都非常接近零。這個結論限於圖上的兩種打法，不能把推也算進來。',null,'bb')},
  ],
  rule:'看到某手牌有八成推，先找替代打法要少贏多少。能打更深時，再問這手有沒有理由留下較小踢腳一起打翻牌。',
  transfer:'CO 有 40bb，你有 45bb。AQo 對 2bb 開池，如果忘了要加到 8.5bb，直接跟和直接推，哪個代價更小？',
  resolution:'直接跟只比加到 8.5bb 少約 0.003bb。直接推少約 0.06bb。雖然平跟的比例不高，卻是非常接近的替代打法。',
};

const buttons=[btn10,btn15,btn20],small=['SB 10','SB 15','SB 20'];
const decisions=['ft-8051-BTN-SB-R2','ft-7941-BTN-SB-R2','ft-7949-BTN-SB-R2'];
const blind={
  id:'moved-big-small-blind',title:'小盲已經棄牌，大盲拿 95o 為什麼還看他原本有多少？',
  ...deal('9s5d',[...buttons,...decisions],['BTN','SB','25bb','45bb','95o','95s','96o','K7s','A3o'],
    {'f8051-BTN':'55','f7941-BTN':'55','f7949-BTN':'55',...Object.fromEntries(decisions.map(id=>[id,'A3o']))}),
  focus:'95o',
  intro:'八人桌，均碼 40bb，前五家都棄。25bb 的 BTN 開到 2bb，10bb 的小盲棄牌。你在大盲有 45bb，拿 9♠️5🔷，底池 4.5bb。',
  question:'再補 1bb 值得嗎？如果小盲原本有 15bb 或 20bb，現在也都棄牌。你和 BTN 的籌碼完全沒變，還會有差嗎？',
  feedback:'原解在小盲有 10bb 這桌每次棄，另外兩桌幾乎都跟。差別很小，卻能讓你看到一件事。輪到 BTN 選開池尺寸時，他還不知道小盲會棄。',
  sections:[
    {title:'BTN 做決定時，還有兩個人沒行動',paragraphs:[
      '三桌都是你和小盲還沒行動，BTN 25bb、你 45bb。依小盲起手籌碼從 10bb、15bb 排到 20bb。三桌的前五家籌碼也不同，不能把所有變化都歸給小盲。',
      '小盲只有 10bb 的時候，BTN 有約 5.18% 直接推，34.78% 開到 2bb。到了小盲 20bb 那桌，BTN 幾乎不推，42.17% 開到 2bb。只看你面對的 2bb 這批牌，兩桌就相差超過 7%。',
      '找一手具體的牌。小盲有 10bb 那桌，BTN 拿 55 約一半直接推。另外兩桌拿 55 每次開到 2bb。輪到你看到 2bb 時，這些對子會以不同的比例留下來。',
    ],chart:chart('BTN 有 25bb，面對三種小盲深度，先開池時怎麼分尺寸？',()=>['f8051-BTN','f7941-BTN','f7949-BTN'].flatMap((id,i)=>[
      [small[i]+' 開 2',rate(id,'R2')],[small[i]+' 推',rate(id,'RAI')],
    ]),'每兩列是同一桌。標籤列的是小盲籌碼，做決定的人是 BTN。',['raise','jam','raise','jam','raise','jam'])},
    {title:'小盲推的比例差不多，為什麼還要看他有多深？',paragraphs:[
      'BTN 開 2bb，小盲三桌都約四分之一推。可是一位只推 10bb，另一位推 20bb。假設大盲棄牌，BTN 原本已放 2bb，前者只要再跟 8bb，後者卻要再跟 18bb。',
      '小盲也可能平跟。10bb 的小盲平跟約 8%，20bb 的小盲只跟約 3%。他拿 A3o，第一桌約 79% 推，第三桌卻只有約 43% 推。整體推得一樣多，並不代表同一批牌會來找 BTN 打光。',
      '接下來才假設小盲棄牌。小盲投入的 0.5bb 留在底池。你和 BTN 兩家打，三桌都有相同的平跟和再加注價格。',
    ],chart:chart('BTN 開到 2bb，輪到小盲時，他各有多常平跟或推？',()=>decisions.flatMap((id,i)=>[
      [small[i]+' 跟',rate(id,'C')],[small[i]+' 推',rate(id,'RAI')],
    ]),'分母是小盲面對 2bb 的所有起手牌。這裡尚未限定他棄牌，沒列出棄牌和非全下 3bet。',['call','jam','call','jam','call','jam'])},
    {title:'只剩你能跟，95o 剛好跨過邊界',paragraphs:[
      '大盲拿 9♠️5🔷。扣掉這兩張底牌，三個 BTN 各有約 432、491、521 組開到 2bb。按這些組合估算，95o 的攤牌權益從約 32.18% 增加到 33.04%。這裡沒有估其他人棄牌的影響。',
      '算進翻後還要打的牌，第一桌平跟平均少贏約 0.01bb。另兩桌分別多贏約 0.004bb 和 0.015bb。原解跟注頻率卻從零跳到約 94% 和接近 100%。這三個差距都小，記方向就好。',
    ],chart:chart('小盲已棄牌，大盲拿 95o 平跟比棄牌多贏多少？',labelled(buttons,small,id=>call(id,'95o')),
    '做決定的人是大盲。標籤保留小盲原本的籌碼，三次都是補 1bb，底池變成 5.5bb。',null,'bb')},
    {title:'再加一點連接性，或換成同花',paragraphs:[
      '如果是 9♠️6🔷，翻牌 8❤️7☘️5♠️ 已經是 9 高順。原本拿 9♠️5🔷 只有一對 5，還要等 6 才能湊成同一條順子。只把踢腳往上移一點，三桌都能每次平跟。',
      '換成 9♠️5♠️，三桌也都是平跟。就算第一桌，跟注都能多贏約 0.47bb。你如果打算把 95o 簡化成每次棄，別把 95s 也一起丟掉。',
    ],chart:chart('三個 BTN 開到 2bb，大盲改拿 95s 或 96o，平跟比棄牌多贏多少？',paired(buttons,small,['95s','96o'],call),
    '前三列大盲拿 95s，後三列拿 96o。各組內都照小盲由短到深排列。',null,'bb')},
    {title:'你推回去的兩手牌，方向也不一樣',paragraphs:[
      '三桌大盲都可以加到 6.5bb 或推到 25bb。拿 K7s，第一桌只有約 8% 推，第三桌卻有約 84% 推。A3o 剛好反過來，第一桌約 92% 推，第三桌一次都不推。',
      '拿 K7s 平跟，你保留同花的機會。拿 A3o 則能擋掉一些 BTN 願意打大的 Ax，但你也擋掉較小的 A。哪一邊更值得推，得看 BTN 在不同尺寸留下哪些牌。光看大盲整體推了約一成，兩種變化都看不出來。',
    ],chart:chart('小盲已棄，大盲拿 K7s 或 A3o 有多常推到 25bb？',paired(buttons,small,['K7s','A3o'],(id,h)=>rate(id,'R25',h)),
    '三桌都有相同的 25bb 有效籌碼。這裡是大盲對 2bb 的 3bet jam。',Array(6).fill('jam'))},
    {title:'值得為小盲的深度背六個比例嗎？',paragraphs:[
      '看 K7s，三桌推和平跟差距都不到 0.004bb。再看 A3o，差最多是第三桌，直接推比平跟少約 0.015bb。求解精度或對手實際挑牌，都可能讓比例不同。',
      '如果 BTN 看到短碼小盲就常拿某幾手牌直接推，遇到他開 2bb 時，要把那些牌在他開池範圍裡的比重往下調。至於 K7s 和 A3o 這類推跟接近的手牌，下次先檢查他面對 3bet 願意拿什麼跟，會比照抄六個比例有用。',
    ],chart:chart('大盲拿 K7s 和 A3o，推到 25bb 比平跟多贏多少？',paired(buttons,small,['K7s','A3o'],(id,h)=>againstCall(id,h)),
    '正數表示推贏過平跟。A3o 還會用少量加到 6.5bb，這裡只比較推和平跟。',null,'bb')},
  ],
  rule:'小盲棄牌後，價格照底池算。再回想開池者做決定時面對的兩個盲位，才能看出這個 2bb 可能少了哪些牌。',
  transfer:'如果你在第一桌拿 95o，有人說小盲才 10bb，推回去最多也只用打 10bb，這是哪裡算錯了？',
  resolution:'小盲已經棄牌。還能跟你的 BTN 有 25bb，你要再放 24bb 才能讓他打光。原解這次推比棄牌少約 0.60bb，遠比平跟少贏得多。',
};

export const fortyBlinds=[eights,threes,queen,cutoff,blind];
