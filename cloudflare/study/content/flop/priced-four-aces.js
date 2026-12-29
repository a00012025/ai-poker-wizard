import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../core/board-measures.js';
import {gain,pct} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {fraction,left} from './ring-four-spot.js';
import {before,calling,eq,priced} from './priced-four-study.js';

const sb='f80-lj-sb-Ah6d4h-X-vs-R4p6',btn='f80-co-btn-Ah6d4h-vs-R4p45';
const low=['JsJc','JsJh'];
const fromBlinds=(name,read)=>[sb,btn].map(id=>[nodes[id].actor+' '+name,read(id)]);
const jacks=priced('two-jacks',low[0],[sb,btn],{
  title:'只打一成底池，小盲棄掉八成 JJ，BTN 卻一組都不棄？',
  tags:['A high','JJ','口袋對','底池賠率','後門花'],
  extra:[before(before(sb)),before(before(btn))],
  focusByNode:{[before(sb)]:'AKs',[before(btn)]:'TT'},
  intro:'80bb，LJ 開到 2.3bb。你在小盲拿 J♠️J☘️ 加到 10.3bb，LJ 加到 22bb，你跟。翻牌 A❤️6🔷4❤️，底池 46bb，你過牌，LJ 打 4.6bb。你還有 58bb。',
  question:'如果你認為對手偶爾有 KQ，打這麼小，值得跟一張嗎？把同一手牌移到 BTN，面對 CO 同樣打一成底池，答案會變嗎？',
  feedback:'在小盲，這組黑色 JJ 幾乎每次都棄牌。到了 BTN，幾乎每次都跟。先找兩桌各有多少比 JJ 小的口袋對肯打這一注，再算跟完還有多少錢要打。',
  transfer:'小盲這桌改拿 J♠️J❤️。跟注 EV 比棄牌多約 0.13bb，原解卻仍然常常棄牌。該把「有紅心就跟」寫成規則嗎？',
  resolution:'要留意收斂誤差。這組牌仍有約 68% 棄牌，跟注和棄牌的 EV 靠得很近。值得記的是紅心 J 多了追花的機會，讓跟注更有競爭力。換到 BTN，黑色 JJ 跟注已經比棄牌多 4.56bb，差距大得多。',
  rule:'看到小注，先問跟注能否保證攤牌。還要打兩條街時，把對手會用來下注的弱牌列出來，再看自己有哪些轉牌能繼續。',
  sections:[
    {title:'先確認兩手 JJ 都是真的跟進來的',paragraphs:[
      '你在小盲拿 JJ 跟完 22bb，還剩 2.496 組。翻牌約 99% 過牌，走到面對 4.6bb 這一步，算進翻前和翻牌的頻率，還有 2.47 組。',
      '換到 BTN。CO 開到 2.3bb，你加到 8bb，他再加到 21bb。你有 5.7 組 JJ 走到這裡，其中約四成跟注，留下 2.26 組。翻牌底池 44.5bb，CO 先打 4.45bb，你還有 59bb。',
      '兩桌你都拿 JJ 跟完 4bet，也都遇到開池的人打一成底池。小盲約有八成棄牌，BTN 卻完全不棄。兩邊的加注合計各自都不到 2%。'
    ],chart:chart('面對這一注，JJ 的六種花色搭配合起來怎麼打？',()=>[sb,btn].flatMap(id=>
      ['F','C'].map((code,i)=>[nodes[id].actor+(i?' 跟注':' 棄牌'),rate(id,code,'JJ')])),
      '小盲算到過牌後遇到 LJ 下注，BTN 算到 CO 直接下注。兩桌各用自己走到這一步的 JJ 當分母。',['fold','call','fold','call'])},
    {title:'一成底池，跟注只要 8.33% 嗎？',paragraphs:[
      '先假設跟完兩家就不再下注。小盲多放 4.6bb，最後底池是 55.2bb。4.6 除以 55.2，約有 8.33% 的權益就能打平。BTN 多放 4.45bb，最後底池 53.4bb，比例完全一樣。',
      '固定你拿 J♠️J☘️。把對手這次下注的牌都發到河牌，小盲能分到 19.34%，BTN 有 30.84%。就算是小盲，也比剛才算的門檻高一倍以上。',
      '可惜跟注買到的只有轉牌。小盲跟完身後還有 53.4bb，到轉牌又得先動。BTN 跟完還有 54.55bb，CO 如果過牌，你可以 check back 看河牌。'
    ],chart:chart('固定黑色 JJ，兩家不再下注時的攤牌權益和打平門檻',()=>[
      ...fromBlinds('權益',id=>eq(id,low[0])),...fromBlinds('打平',id=>calling(id,low[0]).needed)],
      '跟注後剩下的籌碼跟底池差不多。只把 8.33% 當作直接攤牌的門檻，後續的下注還要另外算。')},
    {title:'兩桌都能遇到 KQ，差在小對子',paragraphs:[
      '扣掉兩張黑色 J。LJ 打 4.6bb 的牌合計約 5.49 組，KQo 有約 0.58 組。LJ 確實會拿沒中對的 KQ 下注。可是另外有超過一半的牌帶 A，KK 和 QQ 又占約 28%。',
      '再看 77 到 TT。LJ 只有約 0.13 組打這一注，全部都是 TT。CO 用 4.45bb 下注的牌裡，這四種口袋對都有，合計約 2.84 組。',
      'CO 的下注範圍大得多，直接拿組數比會誇大差距。除以各自的總組數，這批小對子仍然從 2.35% 增加到 11.88%。拿 JJ 對這批牌直接攤牌，兩桌都有將近九成權益。'
    ],chart:chart('你拿黑色 JJ，對手的下注裡各有多少牌帶 A，多少是 77 到 TT？',()=>[
      ...fromBlinds('遇到 A',id=>pct(fraction(id,low[0],r=>r.key.startsWith('A')))),
      ...fromBlinds('遇到小對',id=>pct(fraction(id,low[0],r=>['77','88','99','TT'].includes(r.key))))],
      '帶 A 的牌也包括 AA 和兩對。四列都只看已經打出這一注的牌，不把過牌和其他尺寸放回來。')},
    {title:'假如能把兩條街一次買下來',paragraphs:[
      '拿小盲的 19.34% 乘上 55.2bb，再扣 4.6bb，得到約 6.08bb。換到 BTN，照同一個算法約有 12.02bb。這些是假設對手願意讓你一路過牌到底的結果。',
      '回看原解，黑色 JJ 在小盲跟注反而比棄牌少 0.28bb。BTN 跟注多 4.56bb。兩桌能拿到的都比直接攤牌少，但只有小盲連原本的跟注成本都拿不回來。',
      '這個差額包括雙方轉河的所有選擇。只看翻牌這一注，無法知道對方在每張轉牌上會不會再打。兩桌同時換了對手和行動順序，也不能全算成位置的價值。'
    ],chart:chips('黑色 JJ 跟注比棄牌多多少？',()=>[
      ...fromBlinds('直接攤牌',id=>calling(id,low[0]).checkdown),
      ...fromBlinds('原解',id=>gain(id,low[0],'C','F',3))],
      '前兩列保留對手原來的下注範圍，假設之後不再下注。後兩列取兩家還能繼續行動時的 EV。','call')},
    {title:'最後只換一張 J，讓紅心進來',paragraphs:[
      '把梅花 J 換成紅心 J，桌上已經有兩張紅心。假設對方是 A♠️K♠️，轉牌 9❤️。河牌 2❤️ 讓你成花，換回黑色 JJ 就只有一對。這是你在兩桌都能遇到的 AK。',
      '小盲拿 J♠️J❤️ 對整批下注的攤牌權益升到 22.40%，棄牌率從 99.5% 降到 67.6%。到了 BTN，兩種花色都不棄牌，跟注能賺的差額卻又增加了約 2.44bb。',
      '這次換牌也會擋掉對手不同的 Jx。能直接驗證的是多了一條成花的路，以及原解給跟注的 EV 怎麼改變。兩個數字的差距不能通通歸給後門花。'
    ],chart:chips('只換一張 J，跟注相對棄牌的 EV',()=>[sb,btn].flatMap(id=>
      low.map((h,i)=>[nodes[id].actor+(i?' 有紅心':' 黑色'),gain(id,h,'C','F',3)])),
      '小盲這兩個數字靠近零。到下方試試河牌 2❤️ 和 2☘️，分開看出花和沒有出花的結果。','call'),
      riverStudy:{board:'Ah6d4h9h',seats:['SB','LJ'],hands:[low,['AsKs']],initial:'2h'}},
  ],
});

const dryLead='f80-lj-sb-Ad6s2h-vs-R11p5',wetLead='f80-lj-sb-Ah6d4h-vs-R11p5';
const besideAce=['AsKs','AsAc'];
const overLead=(name,read)=>[dryLead,wetLead].map((id,i)=>[(i?'A64':'A62')+' '+name,read(id)]);
const sixHearts=priced('six-hearts',besideAce[0],[wetLead,dryLead],{
  title:'A64 上，為什麼頂對常加注，暗三條卻只跟？',
  tags:['AKs','AA','暗三條','同花順','領打','加注'],
  focusByNode:{[before(wetLead)]:'87s',[before(dryLead)]:'87s'},
  intro:'80bb，你在 LJ 拿 A♠️K♠️ 開到 2.3bb，小盲加到 10.3bb。你加到 22bb，他跟注。翻牌 A❤️6🔷4❤️，底池 46bb，你還有 58bb。小盲先打 11.5bb，你有頂對和最大的踢腳。',
  question:'這手有將近七成會加注。把 K♠️ 換成 A☘️，手上有了最大的暗三條，還要加得更勤嗎？',
  feedback:'拿暗三條有 99.8% 只跟。試著挑一手會讓頂對頭痛的紅心聽牌，先比翻牌勝算，再讓它在轉牌成花。頂對和暗三條接下來能贏的方式很不一樣。',
  transfer:'對手是 8❤️7❤️，你拿 A♠️A☘️。轉牌改成 9❤️。河牌 6❤️ 還會讓你輸給同花順嗎？',
  resolution:'不會。這次桌上的紅心是 A、9、6 和 4，加上對方的 8、7，從 6 到 9 只有連續四張。你的三張 A 配一對 6 可以贏同花。',
  rule:'跟注後還能反超的牌，和最怕讓對手看到轉牌的牌，要分開比較。先用一個真的會下注的聽牌試算，再回到整批下注看各動作的 EV。',
  sections:[
    {title:'先把少見的第一注找出來',paragraphs:[
      '這張翻牌小盲約 96% 過牌，只有 2.23% 打 11.5bb。今天就看這一小部分。把牌面換成 A🔷6♠️2❤️，其他條件都一樣，他也只有 3.58% 打這個尺寸。',
      '彩虹面上你拿 A♠️K♠️，97.3% 跟注。回到兩張紅心的 A64，跟注降到 32.6%，另外 37.6% 加到 34.25bb，29.8% 直接推。',
      '跟注以後，底池 69bb，身後 46.5bb。加到 34.25bb 如果被跟注，身後就只剩 23.75bb。多放進去的那筆錢，會改變你在不喜歡的轉牌上還有多少選擇。'
    ],chart:chart('小盲先打四分之一底池，你拿黑桃 AK 怎麼分配？',()=>[
      ...overLead('跟注',id=>rate(id,'C',besideAce[0])),...overLead('全下',id=>rate(id,'RAI',besideAce[0]))],
      '兩桌都是小盲打完 11.5bb 才輪到你。除了圖上的跟注和全下，還可以棄牌或加到 34.25bb。',['call','call','jam','jam'])},
    {title:'同一組紅心 87，這次有同花和卡順可以追',paragraphs:[
      '小盲確實會用 8❤️7❤️ 打 11.5bb。彩虹面上這手只有 3.9% 選這一注。換成 A❤️6🔷4❤️，升到 20.1%。來 5 就能連成 4 到 8 的順子，來紅心就能成花。',
      '你拿黑桃 AK，對這一手的權益從 90% 掉到 51.72%。一手頂對，遇到對方連一對都沒有的牌，兩家分到的底池幾乎一樣多。',
      '再把紅心 87 換成紅心 76。這手已經有一對 6，轉牌 7 還會多一對。你拿黑桃 AK 只剩 48.08%。不過小盲拿這手只有 1.5% 會打 11.5bb，不能用它代替整批下注。'
    ],chart:chart('黑桃 AK 只對小盲的一手牌，發完轉河能分多少？',()=>['8h7h','7h6h'].flatMap(v=>
      overLead('對 '+v[0]+v[2],id=>share(nodes[id].board,besideAce[0],v))),
      '兩張牌面都用同樣的紅心底牌。對手多常選擇這一注，和他拿到指定兩張牌時的權益分開算。')},
    {title:'先讓紅心 87 成花，暗三條還能追幾張？',paragraphs:[
      '翻牌 A❤️6🔷4❤️，轉牌 5❤️。假設你跟完才看到這張牌，小盲拿 8❤️7❤️ 已經有同花。拿黑桃 AK，就算河牌再來 A，三條也沒用，44 張都輸。',
      '改拿 A♠️A☘️。最後一張 A 讓你湊成四條。另外三張 4、三張 5 和三張 6 都能湊成葫蘆。乍看有十張，先把 6❤️ 拿出來。',
      '對方用 8❤️7❤️ 配上桌面的 6❤️5❤️4❤️，剛好連成同花順。你還是有葫蘆，卻輸了這一張。所以暗三條能反超的河牌只有九張。'
    ],chart:chart('只對 8❤️7❤️，紅心 5 出來前後',()=>['','5h'].flatMap(t=>besideAce.map((h,i)=>
      [(t?'轉牌 ':'翻牌 ')+(i?'AA':'AK'),share(nodes[wetLead].board+t,h,'8h7h')])),
      '下方先選 AA，讓河牌從 6❤️ 換成 6♠️。兩次你的葫蘆一樣大，差在小盲能用哪五張牌。'),
      riverStudy:{board:'Ah6d4h5h',seats:['LJ','SB'],hands:[besideAce,['8h7h']],initial:'6h'}},
    {title:'換成 AA，還少了哪些會下注的牌？',paragraphs:[
      '小盲拿 AQ 或 AJ，踢腳比你的 AK 小。拿 AK 希望這些手牌繼續。換成 AA，除了你自己更強，也會再拿走一張原本可以配 Q 或 J 的 A。',
      '小盲的整批 11.5bb 下注裡，扣掉你手上的黑桃 AK，還有約 0.68 組。這些牌有不少是只用很小的頻率下注。雖然其中有聽牌能和你打平，你對全部下注的權益仍有 77.64%。',
      '拿黑色 AA，對全部下注有 91.36%。平跟把對手的弱牌留在底池，就算轉牌他反超，剛才也看到部分河牌還能贏回來。至於哪一些牌面對加注真的會棄牌，得另外看他下一步的回應。'
    ],chart:mass('A64 上，小盲打 11.5bb 的牌中還有多少 AQ、AJ？',()=>['AQ','AJ'].flatMap(k=>
      besideAce.map((h,i)=>[(i?'AA':'AK')+' 對 '+k,left(wetLead,h,r=>r.key.startsWith(k))])),
      '組數已計入翻前跟注和這次下注。比方 0.1 組，可以來自一種花色打了一成，也可以是很多種花色各打一點。')},
    {title:'加注次數差很多，做錯的代價差多少？',paragraphs:[
      '拿 A♠️K♠️，A62 上跟注比加到 34.25bb 多 0.083bb。A64 上改成加注多 0.047bb。兩邊都不到 0.1bb，實際頻率可能受收斂誤差影響。',
      '拿 A♠️A☘️ 則差得很遠。兩張牌面上，跟注都比加注多賺超過 6bb。下一次坐在 LJ，先把想用最大暗三條立刻加價的衝動放慢，問問對手有幾手能跟上來。'
    ],chart:chips('跟注比加到 34.25bb 多多少 EV？',()=>besideAce.flatMap((h,i)=>
      overLead(i?'AA':'AK',id=>gain(id,h,'C','R34.25',3))),
      '負值表示加注較高。圖中是兩個選項的差額，沒有把兩張翻牌視為同一個對手範圍。')},
  ],
});

const dry='f80-co-btn-Ad6s2h-X-vs-R4p45',wet='f80-co-btn-Ah6d4h-X-vs-R11p1';
const tens=['TsTc','TsTh'];
const pairTens=(label,read)=>tens.map((h,i)=>[(i?'紅心':'黑色')+' '+label,read(h)]);
const underAce=priced('under-the-ace',tens[0],[wet,dry],{
  title:'TT 都有約 36% 權益，為什麼這次跟注只多 0.08bb？',
  tags:['TT','過牌','後門花','權益實現','A high'],
  extra:[before(before(wet)),before(before(dry))],
  focusByNode:{[before(dry)]:'87s',[before(wet)]:'87s'},
  intro:'80bb，你在 CO 拿 T♠️T☘️ 開到 2.3bb，BTN 加到 8bb。你加到 21bb，他跟。翻牌 A❤️6🔷4❤️，底池 44.5bb，還有 59bb。你過牌，BTN 打 11.1bb。現在棄牌會不會太緊？',
  question:'換成 A🔷6♠️2❤️，你也過牌，BTN 只打 4.45bb。你對兩次下注都有約 36% 權益。差的那 6.65bb，夠不夠讓你放掉 TT？',
  feedback:'遇到 4.45bb，這組 TT 幾乎都跟。遇到 11.1bb，約四成棄牌。不過兩次連牌面都不同。要單獨看花色的影響，我們回到 11.1bb，只換手上一張 T 的花色。',
  transfer:'對方拿 8❤️7❤️，桌上 A❤️6🔷4❤️9❤️。河牌 5❤️ 會讓你拿 T♠️T❤️ 輸給同花順嗎？',
  resolution:'不會。對方的同花順需要 6❤️，桌上這張 6 卻是方塊。你用 T❤️ 配上桌面四張紅心，第二張大牌是 T，贏過對方的 9。',
  rule:'兩次攤牌權益接近，先把跟注成本換成底池比例。再固定同一個下注，看看自己的哪一張牌會讓更多轉牌變得好打。',
  sections:[
    {title:'先確定 TT 真的會過牌',paragraphs:[
      'A🔷6♠️2❤️ 上，CO 整體只過牌 1.15%。也就是說，能看到 BTN 下注的機會很少。你拿黑色 TT，過牌率卻有 8.8%，比平均高不少。',
      '翻出 A❤️6🔷4❤️，CO 整體過牌仍不到一成。黑色 TT 這次約有四成會過牌。你手上這一對，比大部分 4bet 的牌更常走到需要面對下注的地方。',
      '所以要解這手牌，得先沿著你真的選過牌的那條路走。別把 CO 自己先打，BTN 願意跟注的那些牌拿來當作他現在的下注範圍。'
    ],chart:chart('輪到 CO 第一次行動，過牌有多常見？',()=>[dry,wet].flatMap((id,i)=>{
      const start=before(before(id)),name=i?'A64':'A62';
      return [[name+' 整體',rate(start,'X')],[name+' 黑色 TT',rate(start,'X',tens[0])]];
    }),'兩張牌面同樣從 44.5bb 開始。每次都先看全範圍，再單獨看黑桃 T 和梅花 T。','call')},
    {title:'平均差不多，裡頭打的是不同手牌',paragraphs:[
      '你拿 T♠️T☘️，A62 上遇到 4.45bb，BTN 的下注約有 8.88 組。其中 AA 有 1.10 組。遇到這些最大的暗三條，你得連來最後兩張 T 才能用四條贏。',
      '換成 A64 上的 11.1bb，下注約有 9.98 組，AA 反而只剩 0.20 組。但所有帶 A 的牌從 4.19 組增加到 5.24 組，還有拿兩張紅心下注的聽牌。',
      '把這些牌一手手攤開，對上黑色 TT 跑完轉河，平均權益是 35.79% 和 36.13%。兩個平均值只差一點，轉牌出紅心時，你想遇到的對手卻很不一樣。'
    ],chart:mass('BTN 下注裡有多少組 AA，多少組牌至少有一張 A？',()=>[dry,wet].flatMap((id,i)=>{
      const label=i?'A64':'A62';
      return [[label+' AA',left(id,tens[0],r=>r.key==='AA')],[label+' 全部帶 A',left(id,tens[0],r=>r.key.startsWith('A'))]];
    }),'每張翻牌第二列都包含第一列。這次同時換了翻牌和下注尺寸，不能說是打大就讓 AA 變少。')},
    {title:'跟注之後，還要打多少籌碼？',paragraphs:[
      'A62 上跟完，底池 53.4bb，你還有 54.55bb。A64 上跟完，底池 66.7bb，你還有 47.9bb。第二桌雖然貴，直接發到攤牌的打平門檻仍只有 16.64%。',
      '如果兩家保證過牌到底，拿剛才的權益乘上底池，再扣跟注成本，兩次都能多拿至少 12bb。可是對方還可以再打，你也可能在轉牌或河牌棄掉原本能贏的牌。',
      '回到原解，黑色 TT 跟 4.45bb 比棄牌多 3.27bb。換成 11.1bb，差距只剩 0.084bb。後者要考慮收斂誤差，跟注和棄牌都值得保留。'
    ],chart:chips('黑色 TT 跟注的 EV 和棄牌差多少？',()=>[dry,wet].flatMap((id,i)=>{
      const label=i?'A64':'A62';
      return [[label+' 直接攤牌',calling(id,tens[0]).checkdown],[label+' 原解',gain(id,tens[0],'C','F',3)]];
    }),'直接攤牌只是一個試算。原解包含轉牌和河牌的下注機會。','call')},
    {title:'同樣跟 11.1bb，先讓對方成花',paragraphs:[
      '固定 A❤️6🔷4❤️ 和 BTN 的 11.1bb。對方拿 8❤️7❤️，這手有機會打出這個尺寸。轉牌 9❤️，他已經有同花。拿黑色 TT，即使河牌再來一張 T，也只夠湊成三條。',
      '換掉梅花 T，改拿 T♠️T❤️。已知六張紅心，剩下七張。河牌只要再出一張紅心，你的同花就比對方大。試試河牌 6❤️，兩家最大的紅心都是 A，第二張得拿出來比。',
      '拿了紅心 T，對方原本能用來下注的 T❤️9❤️ 和 J❤️T❤️ 也消失了。換一張牌，會改變能追的河牌，也會改變你面前的下注範圍。'
    ],chart:chart('對方拿紅心 87，換進一張紅心 T',()=>['','9h'].flatMap(t=>
      pairTens(t?'轉牌':'翻牌',h=>share(nodes[wet].board+t,h,'8h7h'))),
      '翻牌算 990 種轉河。轉牌固定 9❤️ 後只剩 44 張河牌，七張約占 15.91%。'),
      riverStudy:{board:'Ah6d4h9h',seats:['CO','BTN'],hands:[tens,['8h7h']],initial:'6h'}},
    {title:'把所有下注的牌放回來',paragraphs:[
      '在 A64 上，拿黑色 TT，BTN 有約 1.51 組紅心同花聽牌打 11.1bb。拿走紅心 T，剩下約 1.09 組。你對全部下注的權益從 36.13% 升到 39.23%。',
      '這次跟注比棄牌多 2.64bb。黑色 TT 原本就卡在跟和棄之間，只換一張牌，原解已經每次都跟。比起把兩種 TT 的頻率平均起來，記住翻牌上是哪兩張紅心，更方便下次判斷。'
    ],chart:chips('同樣是 A64 和 11.1bb，跟注或加到 33.1bb 比棄牌多多少？',()=>['C','R33.1'].flatMap(c=>
      pairTens(c==='C'?'跟注':'加注',h=>gain(wet,h,c,'F',3))),
      '有紅心 T 時，加注也略高於棄牌，但跟注的 EV 更高。',['call','call','raise','raise'])},
  ],
});

const broad='f80-lj-btn-AhKhQd-vs-R11p1';
const gutters=['TsTc','ThTc','JsJc','JhJc'];
const gutterRows=read=>gutters.map((h,i)=>[(i%2?'有紅心 ':'黑色 ')+(i<2?'TT':'JJ'),read(h)]);
const oneTen=priced('one-ten',gutters[0],[broad],{
  title:'AKQ 上，TT 和 JJ 都聽四張，哪一手比較值得跟？',
  tags:['卡順','JJ','TT','皇家同花順','三連張'],focusByNode:{[before(broad)]:'AA'},
  intro:'80bb，LJ 開到 2.3bb。你在 BTN 拿 T♠️T☘️ 加到 8bb，LJ 再加到 21bb，你跟注。翻牌 A❤️K❤️Q🔷，底池 44.5bb，雙方各剩 59bb。LJ 打 11.1bb。來 J 你就有最大的順子。',
  question:'換成 J♠️J☘️，要等 T 來才有順子。兩手都缺一張，各有四張還沒看到，值得跟注的程度一樣嗎？',
  feedback:'黑色 TT 全部棄牌，黑色 JJ 約六成會跟。你拿兩張 T，最想等的 J 很可能在對手手上。你拿兩張 J，還能直接贏對方的一部分 TT。兩件事要分開數。',
  transfer:'轉牌 J❤️，對方拿 A♠️A☘️，你拿 T❤️T☘️。河牌發 T🔷，能不能用手上的紅心 T 獨贏？',
  resolution:'只能平分。桌面已經有 A 到 T 的順子。你加上手裡的 T❤️，總共只有四張紅心。要成皇家同花順，河牌得是 Q❤️。',
  rule:'卡順看起來都缺一個點數，先看自己在沒補到時能贏誰，再看對手的下注會用掉幾張你想追的牌。即使補上，還得檢查誰能平分或反超。',
  sections:[
    {title:'四張 J 都還在牌堆裡嗎？',paragraphs:[
      '翻牌出了 A、K、Q，剩下的每張 J 都可以讓 TT 成順。可是對手如果拿 A☘️J🔷，你只剩三張 J 能等。他若拿兩張 J，能發出來的就剩兩張。',
      '扣掉黑色 TT，LJ 打這一注的牌有約 18.49 組。裡面約 20% 至少有一張 J，包括 2.15 組 AJ 和 1.11 組 JJ。對手拿 JJ 時，牌力還直接壓著你。',
      '換成黑色 JJ，這次要找對手有幾手帶 T。約 17% 至少有一張，其中光 TT 就有 1.60 組。你少了補順的機會，但碰到 TT，現在已經領先。'
    ],chart:mass('固定兩張黑牌，把對方拿走的聽牌分成兩種',()=>[
      ['TT 遇到 AJ',left(broad,gutters[0],r=>r.key.startsWith('AJ'))],['TT 遇到 JJ',left(broad,gutters[0],r=>r.key==='JJ')],
      ['JJ 遇到 AT',left(broad,gutters[2],r=>r.key.startsWith('AT'))],['JJ 遇到 TT',left(broad,gutters[2],r=>r.key==='TT')]],
      '只列兩種常見的配法。算到全部帶 J 或 T 的牌，還要把 KJ、KT 等其他組合加回來。')},
    {title:'先發出你最想要的 J',paragraphs:[
      '換成 LJ 拿 A♠️A☘️，轉牌 J❤️。你拿 T♠️T☘️，已經用一張 T 湊到最大的順子。對方若想贏，需要牌面再成對。最後一張 A 是四條，另外三張 K、三張 Q、三張 J 都能成葫蘆。',
      '這十張你會輸。剩下的兩張 T 發到河牌，光看桌面就是 A 到 T 的順子，兩家平分。44 張河牌扣完，還有 32 張獨贏。',
      '再把 T♠️ 換成 T❤️。對手的牌沒變，能讓桌面成對的河牌也沒變。先停一下，試著找出剛才會輸，現在卻能贏的那一張。'
    ],chart:chart('LJ 固定拿黑色 AA，轉牌 J❤️ 前後 TT 的權益',()=>['','Jh'].flatMap(t=>
      gutters.slice(0,2).map((h,i)=>[(t?'轉牌 ':'翻牌 ')+(i?'有紅心':'黑色'),share(nodes[broad].board+t,h,'AsAc')])),
      '下方先選 Q❤️。對方把三張 A 配上一對 Q，你能不能打贏他，取決於手上有沒有紅心 T。'),
      riverStudy:{board:'AhKhQdJh',seats:['BTN','LJ'],hands:[gutters.slice(0,2),['AsAc']],initial:'Qh'}},
    {title:'有一張 T 可以讓你從輸變成贏',paragraphs:[
      '河牌 Q❤️。你拿 T❤️，能用桌上的 A❤️、K❤️、Q❤️、J❤️ 連成皇家同花順。對方仍然有葫蘆，可是這次你贏。直接把黑桃換成紅心，對著同一手 AA，這張轉牌後能贏的河牌從 32 張增加到 33 張。',
      '回到翻牌，現在還沒看到 J❤️。對全部打 11.1bb 的牌，黑色 TT 有 17.66% 權益，帶紅心 T 的這組有 20.32%。差距還包括了其他轉河出紅心的發法，以及你擋到的對手牌。',
      '再看兩種 JJ。就連沒有紅心的 J♠️J☘️ 也有約 24%。即使碰上剛才那手 AA 時，兩種口袋對都得追，把其餘下注拿回來算，差距就出現了。'
    ],chart:chart('面對 LJ 這一注，四組卡順直接攤牌的權益',()=>gutterRows(h=>eq(broad,h)),
      '兩組 TT 都留一張梅花 T，兩組 JJ 都留一張梅花 J。每次只換另一張牌的花色。')},
    {title:'有沒有過門檻，跟不跟得下去',paragraphs:[
      '跟注要再放 11.1bb，跟完底池 66.7bb。如果這是最後一注，約 16.64% 權益就能打平。四組都超過了，但黑色 TT 只多約 1%。',
      '實際還有 47.9bb。原解裡，黑色 TT 跟注比棄牌少 1.30bb。換成 T❤️T☘️，跟注約多 0.025bb。黑色 JJ 約多 0.019bb。兩個接近零的差值，都有可能受收斂誤差影響。',
      '最後看 J❤️J☘️。這組跟注多約 2.05bb。下次遇到一樣都是聽最大的順子，先想想不來順子時，你還能不能拿原來的口袋對贏。'
    ],chart:chips('拿這四組牌，跟注比棄牌多多少 EV？',()=>gutterRows(h=>gain(broad,h,'C','F',3)),
      '本金從翻牌面對 11.1bb 時起算。翻前已經放進底池的 21bb，選跟或選棄都不用再扣。','call')},
  ],
});

export const pricedFourAces=[jacks,sixHearts,underAce,oneTen];
