import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {handClass} from '../../hand-classes.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {rate} from '../core/board-measures.js';
import {equity,faces,gain,mass,pct,range,round} from '../turn/seated-evidence.js';
import {againstBet} from './opener-btn-study.js';
import {fixedReply,replyMass} from '../turn/turn-responses.js';

const ace='srp80-utg-btn-As7d2c-X',shortAce='srp50-utg-btn-As7d2c-X';
const king='srp80-utg-btn-Ks7d2h-X',shortKing='srp50-utg-btn-Ks7d2h-X';
const flat='d80-UTG-BTN-2',shortFlat='d50-UTG-BTN-2';
const tags=['Chip EV','SRP','UTG','BTN','50bb','80bb','翻牌'];
const ip=family=>({depth:80,pot:'SRP',opener:'UTG',defender:'BTN',role:'ip',family});
const root=id=>nodes[id].parent;
const fixed=(id,hero,other)=>showdownRates(nodes[id].board,hero,[other])[0];
const trial=(id,turn,ours,theirs,initial)=>({
  board:nodes[id].board+turn,seats:['BTN','UTG'],hands:[ours,theirs],initial,
});
const pair=['Ah7h','Ah2h'],high=['As3s','AsQs'];
const bareAce=key=>/^A[^A72]/.test(key);
const oneAce=r=>bareAce(r.key);
const aceHigh=r=>/^A[^AK72]/.test(r.key);
const amount=(h,keep,d=2)=>round(mass(range(ace,h).filter(keep)),d);
const potBet=ace+'-vs-R7p1';
const potReply=h=>replyEquity(potBet,h);

const twoPair=dealLesson(ace,pair[0],[potBet,root(ace),shortAce,root(shortAce),flat,shortFlat,'c80-UTG'],{
  id:'checked-button-two-pair',topic:'ip_field',
  title:'UTG 過牌，A72 上兩對都值得打一池嗎？',
  holding:pair[0],matchup:ip('aceDry'),tags:[...tags,'單 A 彩虹','A7s','A2s','兩對'],
  replyStudy:{id:potBet,combo:pair[0]},
  focusByNode:{[potBet]:'AKo',[root(ace)]:'AKo',[root(shortAce)]:'AKo','c80-UTG':'22'},
  intro:'8 人桌 80bb，UTG 開到 2.3bb，你在 BTN 拿 A❤️7❤️ 跟注，兩盲棄牌。翻牌 A♠️7🔷2☘️，底池 7.1bb，UTG 過牌。你打算向 AK、AQ 收費。把手上的 7❤️ 換成 2❤️，還要打這麼大嗎？',
  question:'兩手都拿走一張紅心 A，留給對方的 AK 也一樣多。假如他願意拿 AK 跟一池，拿哪一手比較想開這個價？',
  feedback:'先讓轉牌再來一張 7。你拿 A7，現在有葫蘆。你拿 A2，自己手上那張 2 已經擠不進最好的五張。這張 7 還沒出現以前，AK 對你的兩手牌就有不同的勝算。',
  sections:[
    {title:'把同一種花色的兩對並排看',paragraphs:[
      'UTG 過牌後，BTN 整體有約 77% check back。A❤️7❤️ 卻每次都打，約六成直接打一池，還有約三分之一打到一池半。',
      '同樣兩張紅心，A❤️2❤️ 有七成過牌。你拿兩對看起來夠強，實際上連先不收費、讓對手免費看轉牌，都是很常見的選擇。',
      '兩手翻前也走了不同的路。80bb，A7s 約 74% 平跟，另有一部分 3bet。A2s 則全部平跟。圖裡的比較從兩手都選了平跟開始。'
    ],chart:chart('80bb，拿到哪一手比較常打？',()=>[
      ...faces(pair,h=>rate(ace,'bet',h)),['A7 打 7.1bb',rate(ace,'R7.1',pair[0])],['A2 打 7.1bb',rate(ace,'R7.1',pair[1])]
    ],'前兩列加總所有下注，後兩列仍用同一組紅心底牌，只看打滿一池的部分。','raise')},
    {title:'先挑出願意讓你用兩對拿價值的對象',paragraphs:[
      '先把 UTG 過牌的牌全部留著，兩家直接發到河牌。你拿 A7 約有 92% 權益，拿 A2 也有 88%。這裡面還有很多 KQ、KJ，對手拿著它們，未必願意再放 7.1bb。',
      '先假設對手用一對 A 跟注。只留一張 A 配一張沒中對的踢腳，從 AK、AQ 一路算到 A3s。對上這批牌，A7 約有 85% 權益，A2 降到約 71%。',
      '先把這批單對 A 留在桌上。要解釋 14% 的差距，只要看對方拿 AK 時，轉牌再來一張 7 會發生什麼事。待會再把實際跟一池的牌放回來。'
    ],chart:chart('兩家直接攤牌，BTN 平均分到多少？',()=>[
      ['A7 對全部',pct(equity(ace,pair[0]))],['A2 對全部',pct(equity(ace,pair[1]))],
      ['A7 對單對 A',againstBet(ace,pair[0],{keep:oneAce})],['A2 對單對 A',againstBet(ace,pair[1],{keep:oneAce})]
    ],'固定兩張紅心。每次先排除撞牌，再按 UTG 翻前開池和翻牌過牌留下的組數計算。')},
    {title:'翻牌領先，轉牌再來一張 7',paragraphs:[
      '固定 UTG 拿 A☘️K❤️。這手牌翻牌約有 35% 會過牌。轉牌發 7♠️，你拿 A❤️7❤️ 是三張 7 配兩張 A 的葫蘆。另一手 A❤️2❤️ 則只能用兩張 A、兩張 7 和一張 2，已經輸給對方的 K 踢腳。',
      '現在拿 A2 試著找河牌。最後兩張 2 能讓你獨贏。剩下的一張 A 或兩張 7 都只能平分。44 張裡有 39 張會輸。',
      '再切回 A7。對方已經沒有辦法獨贏，只剩一張 A 可以平分。這也是為什麼把所有轉河牌都算回來，明明翻牌都領先同一手 AK，兩對的價值還是差很多。'
    ],chart:chart('從翻牌開始，對 A☘️K❤️ 的攤牌權益',()=>faces(pair,h=>pct(fixed(ace,h,'AcKh'))),
      '每手各算 990 種轉河搭配，平分算一半。下方先固定轉牌 7♠️，換成河牌 A🔷 或 2♠️ 看兩家各用哪五張。'),
    riverStudy:trial(ace,'7s',pair,['AcKh'],'Ad')},
    {title:'擋到 77 和擋到 22，哪個更重要？',paragraphs:[
      '兩組紅心底牌都留下約 16.36 組單對 A。A7 對它們領先得比較多，還有另一個好處。你拿走一張 7，對手的 77 只剩一種花色，原本則有三種。',
      'UTG 翻前每次都開 77，翻牌約三成過牌。反過來看 22，翻前只有約兩成開池，中暗三條又幾乎都會自己先打。到了過牌這一步，22 加起來連 0.01 組都不到。',
      '於是拿 7 可以少碰到約 0.6 組已經贏你的 77。拿 2 也會減少對手的暗三條，但他原本就極少拿 22 過牌，能減少的組數非常有限。'
    ],chart:chart('UTG 過牌後，扣掉 BTN 底牌還剩幾組？',()=>[
      ['A7 留下單對 A',amount(pair[0],oneAce)],['A2 留下單對 A',amount(pair[1],oneAce)],
      ['A7 留下 77',amount(pair[0],r=>r.key==='77',3)],['A2 留下 77',amount(pair[1],r=>r.key==='77',3)]
    ],'每組按到達過牌的頻率折算。這一節算的是對手有多少組牌，和上一節的權益分開看。',null,' 組')},
    {title:'你打 7.1bb，連 A3s 都願意跟嗎？',paragraphs:[
      '回到翻牌。你拿 A❤️7❤️ 打滿一池，UTG 再放 7.1bb 就能爭 21.3bb。剛才那手 A☘️K❤️ 有 99.9% 跟注，剩下千分之一加到 18.8bb。踢腳降到 3，過牌留下的 A3s 仍然全部跟。',
      '把踢腳逐一放回來。約 16.36 組單對 A，幾乎一組都沒走。可是 UTG 接近 35 組牌會跟，另外一半從哪裡來？',
      '光是 KK 到 88 就有約 15.51 組跟注。QQ 每次都跟，JJ 約四分之三，連 88 也會跟約 46%。換你拿紅心 A2，這些口袋對一組也沒少。'
    ],chart:chart('UTG 過牌後跟滿一池，實際各有幾組？',()=>[
      ['A7 對單對 A',round(replyMass(potBet,pair[0],'C',c=>bareAce(handClass(c))),3)],
      ['A7 對 KK 到 88',round(replyMass(potBet,pair[0],'C',c=>['KK','QQ','JJ','TT','99','88'].includes(handClass(c))),3)],
      ...['A7','A2'].map((name,i)=>[name+' 對全部跟注',round(potReply(pair[i]).call.mass,3)])
    ],'前兩列只挑出兩類跟注。後兩列才把三條、兩對、其他口袋對與少量高牌一起放回來。','call',' 組')},
    {title:'對方還拿小對子跟，哪一手受益更多？',paragraphs:[
      '如果有人只挑單對 A 和你打，A2 約能分到 71%。改看 UTG 真的拿來跟 7.1bb 的牌，這個數字升到約 78%。A7 原本就不太怕 AK，換了對手只從約 85% 升到 87%。',
      '拿 A2 打滿一池，遇到 JJ、TT 每次都棄的玩家，能向他拿價值的對象就少了好幾組。除了他肯不肯拿 AK 跟，也要看他的口袋對跟到哪裡。'
    ],chart:chart('BTN 打 7.1bb 被跟，直接發完轉河能分到多少？',()=>pair.flatMap((h,i)=>{
      const name=i?'A2':'A7';
      return [[name+' 只對單對 A',againstBet(ace,h,{keep:oneAce})],[name+' 對實際跟注',replyPercent(potReply(h).call.equity)]];
    }),'每次都拿同樣兩張紅心。第一、三列假設只和過牌的單對 A 攤牌。第二、四列按每組牌面對一池時的跟注率加權，排除棄牌和加注。')},
    {title:'把兩張紅心換成方塊',paragraphs:[
      '拿 A🔷2🔷，翻牌有 7🔷，連來兩張方塊還能成花。這一組的下注率升到 63%，跟紅心 A2 相差超過 30%。',
      '不過換花色也同時換掉了對手能拿的 A。對 UTG 過牌的整段範圍，方塊這組約有 88.43% 權益，紅心這組約 88.02%，只差 0.41%。',
      '兩手打法相反，打錯時各會少賺多少？打滿一池比過牌，方塊約多 0.010bb，紅心約少 0.008bb。兩邊都很接近，細小差距可能有收斂誤差。'
    ],chart:chart('A2s 換了花色，BTN 的總下注率',()=>faces(['Ah2h','Ad2d'],h=>rate(ace,'bet',h)),
      '這張翻牌只有兩組 A2s。黑桃 A 和梅花 2 已經在桌上。','raise')},
    {title:'縮到 50bb，A7 還要趕著造大底池嗎？',paragraphs:[
      '50bb 拿 A❤️7❤️，約四分之一 check back。這桌能打 5.9bb 和 8.9bb，沒有剛好一池。假設打 5.9bb 被跟，轉牌底池 18.9bb，後手 41.8bb。',
      '80bb 打 7.1bb 被跟，底池 21.3bb，後手卻還有 70.6bb。你拿 A7 想多向頂對收費，深碼過掉一條街，還要靠後面兩次下注把這麼多籌碼放進去。',
      '50bb 打 5.9bb 和過牌的 EV 很接近。80bb 拿紅心 A7 打一池則多約 0.16bb。兩桌的翻前範圍和下注選項也都變了，深碼拿到頂兩對時，值得多算一次少打一街會損失多少價值。'
    ],chart:chart('紅心兩對，主動下注比過牌多賺幾 bb？',()=>[[shortAce,'R5.9'],[ace,'R7.1']].flatMap(([id,code])=>
      pair.map(h=>[nodes[id].depth+'bb · A'+h[2],gain(id,h,code,'X',4)])),
      '50bb 算打 5.9bb，80bb 算打 7.1bb。每列只和同一桌、同一手過牌的 EV 比較。',null,'bb')}
  ],
  transfer:'如果對手會把 77 每次都先打出去，拿 A7 過牌的理由就和 A2 一樣了嗎？',
  resolution:'你拿 7 擋住對方暗三條的好處消失了。但只要他還拿 AK、AQ 過牌，兩手被這些牌反超的機會依然不同。可以先問他用頂對願意跟多大，再挑你想用的尺寸。',
  rule:'兩對想向頂對收費，先發一張讓公共牌成對的轉牌。看手上的小對子還用不用得上，再數過牌那一家還有多少暗三條。'
});

const aceVsKing=dealLesson(king,high[0],[root(king),shortKing,root(shortKing),ace,shortAce,root(ace),root(shortAce),flat,shortFlat],{
  id:'checked-button-ace-high',topic:'ip_field',
  title:'K72 上，拿 A♠️3♠️ 比 A♠️Q♠️ 更想下注？',
  holding:high[0],matchup:ip('king'),tags:[...tags,'單 K / Q','A3s','AQs','後門花','攤牌價值'],
  focusByNode:{[root(king)]:'AJo',[root(shortKing)]:'AJo',[root(ace)]:'KQo',[root(shortAce)]:'KQo'},
  intro:'8 人桌 80bb，UTG 開到 2.3bb，你在 BTN 拿 A♠️3♠️ 平跟，兩盲棄牌。翻牌 K♠️7🔷2❤️，底池 7.1bb，UTG 過牌。你考慮打 4.7bb。如果手上那張 3♠️ 換成 Q♠️ 呢？',
  question:'兩手都有 A 高，也都可能連來兩張黑桃成花。如果這一注能讓 UTG 把 AJ 棄掉，你比較希望自己拿哪一手？',
  feedback:'拿 A3，希望對方放掉一手目前靠 J 踢腳贏你的牌。拿 AQ，AJ 已經在你後面。先把這批沒中對的 A 高挑出來，就能看出過牌對兩手的價值差多少。',
  sections:[
    {title:'換一張踢腳，4.7bb 這一注就消失了',paragraphs:[
      '先只看平跟到翻牌的牌。80bb，BTN 拿 A3s 幾乎全部平跟。AQs 約七成平跟，其餘會在翻前就再加注。兩手都能在這裡出現。',
      'UTG 過牌，A♠️3♠️ 約 86% 會下注，最常打 4.7bb。A♠️Q♠️ 只剩約 17% 下注，而且只打 2.35bb。',
      '兩手都擋住 A♠️，對方也都不可能拿黑桃 A 高的後門花。接著先讓對方亮一張 A，看看兩手現在各能贏過什麼。'
    ],chart:chart('80bb，BTN 在 K72 的總下注率和 4.7bb 的比例',()=>[
      ...faces(high,h=>rate(king,'bet',h)),['A3 打 4.7bb',rate(king,'R4.7',high[0])],['AQ 打 4.7bb',rate(king,'R4.7',high[1])]
    ],'前兩列是所有尺寸合計。後兩列是同樣兩組黑桃裡直接選到 4.7bb 的比例。','raise')},
    {title:'先對 AJ，再把對手換成 KQ',paragraphs:[
      '假設 UTG 拿 A☘️J🔷。這一組翻牌約一半會過牌。兩家都不再下注，A3 只有約 22% 權益，AQ 有約 86%。如果下注可以直接打掉它，對 A3 的好處大得多。',
      '換成 K☘️Q❤️。這一組大部分時間會自己先下注，仍有約 12% 過牌。兩手現在都輸給一對 K，轉牌來一張 Q，AQ 雖然中對，卻讓對手變成兩對。',
      '對著同一組 KQ，兩手算到攤牌都只剩約 18%。剛才 AJ 帶來的巨大差別，到了這裡幾乎完全消失。'
    ],chart:chart('固定一組 UTG 底牌，兩手 A 高各有多少攤牌權益？',()=>['AcJd','KcQh'].flatMap(other=>
      high.map(h=>['A'+h[2]+' 對 '+other[0]+other[2],pct(fixed(king,h,other))])),
      'BTN 固定兩張黑桃，UTG 分別是 A☘️J🔷 和 K☘️Q❤️。這裡只看攤牌，沒有假定這兩手一定會跟注或棄牌。')},
    {title:'遇到沒中對的 A 高，機會有多大？',paragraphs:[
      '把 UTG 所有過牌的組合都放回來。你拿 A3，扣掉自己的兩張牌，對手約有 45.66 組。其中 16.50 組是沒中對的 A 高，占 36%。換成 AQ，兩個數字變成 42.95 和 15.51，占比還是約 36%。',
      '只看 UTG 這些 A 高，你拿 A3 約有 26% 權益，拿 AQ 則有約 78%。兩手遇上它們的機會很接近，差別在於你原本能贏多少。',
      '試著把這批 A 高暫時移出 UTG 的過牌範圍。原本兩手整體攤牌權益相差將近 23%，現在只差約 6%。'
    ],chart:chart('UTG 過牌，拿掉沒中對的 A 高前後',()=>[
      ...high.map(h=>['A'+h[2]+' 對全部',pct(equity(king,h))]),
      ...high.map(h=>['A'+h[2]+' 拿掉後',againstBet(king,h,{keep:r=>!aceHigh(r)})])
    ],'先排除 A 高，再把其餘過牌組合按原本比重分配。AA、AK、A7 和 A2 這些已成對的牌若有過牌，仍保留在計算裡。')},
    {title:'如果沒打掉 AJ，還有哪些轉牌值得期待？',paragraphs:[
      '固定轉牌 4♠️。A♠️3♠️ 對 A☘️J🔷 仍然落後，但多了同花聽牌和卡順。九張黑桃、四張 5，扣掉重複的 5♠️，先有十二張能贏。',
      '另外三張 3 也能靠一對贏過 AJ。換成對方拿 K☘️Q❤️，中一對 3 沒用了，剩下的三張 A 卻都能讓你反超。兩次都是十五張，最後那三張完全不同。',
      '把自己的牌切成 A♠️Q♠️，對 AJ 已經領先。只有兩張非黑桃的 J 會輸。河牌如果是 J♠️，對方有一對 J，你卻成了同花。'
    ],chart:chart('回到翻牌，分開看 UTG 的 A 高和帶 K 的牌',()=>[aceHigh,r=>r.key.includes('K')].flatMap((keep,i)=>
      high.map(h=>['A'+h[2]+(i?' 對帶 K':' 對 A 高'),againstBet(king,h,{keep})])),
      '圖裡每列都保留整批過牌組合。下方另選一組 AJ 或 KQ，指定轉牌 4♠️，逐張試河牌。'),
    riverStudy:trial(king,'4s',high,['AcJd','KcQh'],'Js')},
    {title:'過牌範圍有 36% 是 A 高，打 4.7bb 夠嗎？',paragraphs:[
      '先算一個極端例子。假設過牌就會輸，被跟或加注也一定輸。打 4.7bb 想直接拿下 7.1bb，要讓對手棄牌超過 4.7 除以 11.8，約 40%。',
      '就算那批 A 高全部棄牌，其他牌全部繼續，36% 也還不夠。但 A3 被跟仍能改善，過牌也有機會贏，兩個假設都和真實牌局有距離。這裡沒有 UTG 面對下注的逐手回應，無法把 36% 當成實際棄牌率。',
      '回到原解，A3 打 2.35bb 和打 4.7bb 都比過牌多約 0.03bb。AQ 如果也選 4.7bb，卻比過牌少約 0.17bb。先少犯把強 A 高打太大的錯，比背熟 A3 各尺寸的比例重要。',
      '同一桌 80bb，換成 A☘️3☘️，桌上沒有梅花。少了後門花，下注率約 63%，和 A♠️3♠️ 相比低了超過 20%，仍然比 A♠️Q♠️ 常打。A3 過牌後容易輸給其他 A high，這個問題沒有隨著花色消失。'
    ],chart:chart('80bb，打這一注比過牌多幾 bb？',()=>['R2.35','R4.7','R7.1'].flatMap(code=>
      high.map(h=>['A'+h[2]+' 打 '+code.slice(1)+'bb',gain(king,h,code,'X',4)])),
      '原解 EV 已經包含後續行動。幾個千分之一 bb 的差別可能包含收斂誤差。',null,'bb')},
    {title:'50bb 時，AQ 還會用小注多打一些',paragraphs:[
      '50bb，BTN 整體約一半 check back，到了 80bb 增加到約 57%。A♠️Q♠️ 也是越深越常過牌，下注率從約 36% 降到約 17%。A♠️3♠️ 則往反方向走。',
      '50bb 能打 1.4bb，這一組 AQ 大約 22% 選了這個尺寸。80bb 沒有這麼小的注，所以不能把兩桌的差異全部歸給碼量。',
      '實戰如果 UTG 習慣拿 AJ 和 AT 先下注，輪到他過牌，已經少了一批可以被 A3 打掉的更好踢腳。先確認這些牌還在，再判斷他願不願意棄。'
    ],chart:chart('同樣是 UTG 過牌，換碼量後有多常下注？',()=>[shortKing,king].flatMap(id=>
      high.map(h=>[nodes[id].depth+'bb · A'+h[2],rate(id,'bet',h)])),
      '固定 K♠️7🔷2❤️ 和兩張黑桃底牌，兩桌都把 BTN 所有下注尺寸加起來。','raise')},
    {title:'A3 中了頂對，下注反而更少',paragraphs:[
      '最後換成 A🔷3🔷。保留 7🔷，讓兩張翻牌都有後門方塊。80bb 在 K♠️7🔷2❤️，這組 A 高只有約 15% 過牌。到 A♠️7🔷2☘️ 中了頂對，卻有約 99% 過牌。',
      '假設 UTG 拿 K☘️Q❤️。在 A72，他有 93% 過牌，你有約 97% 攤牌權益。他若願意跟注，你可以向他收費。他若只會棄牌，你打掉的是一手很難反超的牌。',
      '反過來，對手的 A☘️J🔷 在 A72 已經有頂對，你的權益約 19%。原本在 K72 可以嘗試打掉的一手 A 高，現在換成他拿好踢腳等你下注。'
    ],chart:chart('換一張翻牌，A3s 有多常 check back？',()=>[shortAce,ace,shortKing,king].map(id=>[
      nodes[id].depth+'bb · '+nodes[id].board[0]+'72',rate(id,'X','A3s')]),
      '合併所有合法花色。A72 的黑桃 A 在桌上，只有另外三組 A3s。K72 則有四組。','call')}
  ],
  transfer:'80bb 拿 A☘️3☘️，翻牌沒有梅花，還會比 A♠️Q♠️ 更常下注嗎？',
  resolution:'會。A☘️3☘️ 約 63% 下注，雖然比黑桃 A3 少打，頻率相差超過 20%，仍比黑桃 AQ 常打得多。少一條成花的路，過牌時踢腳落後其他 A 高的問題還在。',
  rule:'拿 A 高想詐唬，先找對手也沒中對的 A 高。分清楚哪些踢腳靠過牌已經能贏，哪些才是你真的想打掉的牌。'
});

const both=[ace,king],depths=[shortAce,ace,shortKing,king];
const label=id=>nodes[id].board[0]+'72';
const draw='5s4s';
const vsTop=id=>fixed(id,draw,'AcKh');
const wheel=dealLesson(ace,draw,[potBet,king,shortAce,shortKing,...depths.map(root),flat,shortFlat],{
  id:'checked-button-wheel',topic:'ip_field',
  title:'A72 比 K72 少下注，5♠️4♠️ 為什麼反而常打一整池？',
  holding:draw,matchup:ip('aceDry'),tags:[...tags,'單 A 彩虹','單 K / Q','54s','53s','卡順','後門花'],
  replyStudy:{id:potBet,combo:draw},
  focusByNode:{...Object.fromEntries(depths.map(id=>[root(id),'AKo'])),[potBet]:'33'},
  intro:'8 人桌 80bb，UTG 開到 2.3bb，你在 BTN 拿 5♠️4♠️ 跟注，兩盲棄牌。翻牌 A♠️7🔷2☘️，底池 7.1bb，UTG 過牌。再拿同一手牌，翻牌換成 K♠️7🔷2❤️，對方也過牌。',
  question:'如果 UTG 兩次都拿 A☘️K❤️，兩次都是頂對頂踢腳。你都只有 5 高，也都有後門黑桃。哪一次你比較願意打一整池？',
  feedback:'先找一張能立刻幫你的轉牌。A72 來一張 3 就成順，K72 來一張 3 卻還要再等一張。接著看看多了這條路，能不能讓一手 5 高進到 BTN 那批很少出現的大注裡。',
  sections:[
    {title:'過牌到你，和你也 check back',paragraphs:[
      '80bb，UTG 在 A72 約有 48% 過牌，換成 K72 只有約 25%。看到對方過牌，才輪到你選。你在 A72 約 77% check back，在 K72 則是約 57%。',
      '如果從一百次發到 A72 算起來，先有約四十八次 UTG 過牌，裡面約十一回 BTN 會下注。換成 K72，只有約二十五次 UTG 過牌，BTN 主動下注也有約十一回。',
      '從翻牌剛發下來算，兩邊差不多常看到 BTN 打第一注。可是你已經看到 UTG 過牌，現在該比較的，就是那四十八次和二十五次裡各有多常下注。'
    ],chart:chart('UTG 已經過牌，BTN 也過牌的機率',()=>depths.map(id=>[
      nodes[id].depth+'bb · '+label(id),rate(id,'X')]),
      '四列都從輪到 BTN 開始算。50bb 換成 80bb，兩張牌面都更常 check back。','call')},
    {title:'A72 留給大注的比例反而比較高',paragraphs:[
      '80bb 在 A72，BTN 合計只有約 23% 下注。光是打 7.1bb 就有約 15%，打 10.65bb 又有將近 5%。也就是說，真的下注時，超過八成至少打一池。',
      '換成 K72，BTN 約 43% 下注。打 2.35bb 和 4.7bb 的牌合計占整個範圍約 37%。單看有下注的牌，打一池以上的只占約一成三。',
      '現在只看 5♠️4♠️。在 A72，約 71% 打一池，還有 21% 打一池半。K72 這兩個尺寸加起來只剩約 18%。要看這麼大的差別，先把對方願意繼續的一手強牌固定下來。'
    ],chart:chart('80bb，BTN 整個範圍有多常打一池或一池半？',()=>both.flatMap(id=>[
      [label(id)+' · 7.1bb',rate(id,'R7.1')],[label(id)+' · 10.65bb',rate(id,'R10.65')]]),
      '分母是所有看到 UTG 過牌的牌局，包含最後選擇過牌的部分。','raise')},
    {title:'一張 3 和連來兩張牌，差了多少？',paragraphs:[
      '指定 UTG 拿 A☘️K❤️。他在 A72 約 35% 過牌，在 K72 約 23% 過牌。假設兩次都發到河牌。已知七張牌，不計先後，剩下 45 張兩兩搭配有 990 種。',
      'A72 只要有一張 3 就有順子。沒有 3 的搭配有 41 乘 40 除以 2，共 820 種。有 3 的就有 170 種。還有一條容易漏掉的路，來 6 和 8，能排出 4 到 8 的順子。再加十六種，合計 186 種。',
      'K72 沒有現成的 A。你得連來 A 和 3、3 和 6，或 6 和 8。對方拿走一張 A，只剩十二、十六、十六種，合計 44 種。3 和 6 雖然能排出 2 到 6 和 3 到 7 兩條順子，同一副牌只能算一次。',
      'BTN 拿 53s，在 A72 有四張 4 能成順，約 99% 下注。換到 K72，53s 只約 36% 下注，比 54s 少約 20%。轉河來 6 和 8，54s 可以從 4 排到 8，53s 卻還缺一張 4。兩手都只有後門順，能接起來的發法也有差。'
    ],chart:chart('990 種轉河牌裡，5♠️4♠️ 能贏 A☘️K❤️ 幾種？',()=>both.map(id=>[label(id),Math.round(990*vsTop(id))]),
      '這兩個例子都沒有平手。圖裡是所有贏法，還包括同花、兩對和三條。',null,' 種',2)},
    {title:'兩張黑桃都來了，可以直接多算 45 種嗎？',paragraphs:[
      '兩張翻牌各有一張黑桃，你手上兩張，對手沒有。剩十張黑桃能湊成 45 種搭配。A72 上，其中九種帶著 3♠️，另外還有 6♠️ 配 8♠️，這十種剛才已經算過。',
      'K72 的順子搭配裡，兩張都是黑桃的只有三種。兩邊再各加上 4 和 5 做兩對的九種、兩張 4 或兩張 5 做三條的六種。A72 一共能贏 236 種，K72 只有 101 種。',
      '固定 K72 轉牌 3♠️ 再試一次。三張 A、四張 6 和九張黑桃裡，A♠️ 與 6♠️ 都重複了。合計十四張能贏，改拿 5❤️4❤️ 就只剩七張。'
    ],chart:chart('從翻牌開始，5♠️4♠️ 的攤牌權益',()=>[
      ...both.map(id=>[label(id)+' 對全部',pct(equity(id,draw))]),
      ...both.map(id=>[label(id)+' 對 AK',pct(vsTop(id))])
    ],'前兩列保留 UTG 的全部過牌，後兩列指定 A☘️K❤️。下方另發轉牌 3♠️，試著把河牌從 6♠️ 換成 Q♠️。'),
    riverStudy:trial(king,'3s',[draw,'5h4h'],['AcKh'],'6s')},
    {title:'拿到卡順就一定打大嗎？',paragraphs:[
      '80bb 拿 5♠️4♠️，A72 打一池比過牌多約 0.17bb。但就算打 2.35bb，也比過牌多約 0.16bb。兩個下注尺寸彼此只差約 0.014bb。',
      'K72 則是打 2.35bb 比過牌多約 0.036bb，打一池反而比過牌少約 0.016bb。這手牌偶爾也會用到大注，不能單靠兩個尺寸的頻率推算選錯會損失多少。',
      '剛才 990 種搭配只回答了遇到 AK 還有多少機會。現在只回到 A72，你拿 5♠️4♠️，UTG 過牌。這一池能不能打掉對方現在已經領先的小對子？'
    ],chart:chart('5♠️4♠️ 主動下注，和同一桌過牌差幾 bb？',()=>[
      [shortAce,'R5.9'],[shortKing,'R5.9'],[ace,'R7.1'],[king,'R7.1']
    ].map(([id,code])=>[nodes[id].depth+'bb · '+label(id),gain(id,draw,code,'X',4)]),
      '50bb 沒有剛好一池，取 5.9bb。80bb 取 7.1bb。小幅 EV 差可能包含收斂誤差。',null,'bb')},
    {title:'面對滿池下注，66 棄牌，33 卻能跟注看轉牌',paragraphs:[
      '你在 A72 拿 5♠️4♠️ 打滿一池，UTG 約 50.75% 棄牌。假如過牌一定輸、下注有人接就一定輸，拿 7.1bb 爭 7.1bb，打掉一半才打平。實際被跟，發完五張公牌你還能分到約 22.79%。',
      'KQ 有將近 99% 會放棄。66 和 44 的棄牌率也超過九成。到了 33，方向整個翻過來，約九成願意跟。先別就此認定對方很愛用小對子抓詐。',
      '看實際有幾手能走到這裡。翻前開池又在 A72 過牌，66 還有約 4.26 組，33 只剩 0.42 組。33 跟得這麼勤，加起來也不到半組。'
    ],chart:chart('扣掉 5♠️4♠️，UTG 各有多常棄牌？',()=>['KQ','66','44','33'].map(k=>
      [k,pct(fixedReply(potBet,draw,c=>handClass(c).startsWith(k)).fold.share)]),
      '只看 80bb 的 A♠️7🔷2☘️。每列各自除以那手牌已經過牌、現在面對 7.1bb 的組數。','fold')},
    {title:'坐回 UTG，兩張 6 會擋到哪些詐唬？',paragraphs:[
      '這次你看不見 BTN 拿什麼。你拿 3☘️3🔷，他打滿一池的牌裡，86s、65s 和 64s 合計約 3.43 組，目前都輸給你。換成 6☘️6🔷，這三手只剩 1.38 組。',
      '也有反方向的例子。拿 66，對手還有約 1.66 組 53s。拿 33，53s 只剩一半。多留了不到一組 53s，還是補不回前面少掉的兩組多。',
      '把其他牌和後續下注也算回來，3☘️3🔷 跟注比棄牌多賺約 0.12bb，6☘️6🔷 卻少賺約 0.13bb。剛才挑的四手能解釋一部分差異。實戰先確認對方會拿這些小同花牌打到一池，再決定要不要讓小對子多跟。'
    ],chart:chart('只算 BTN 真的打 7.1bb 的牌，兩手口袋對各留下幾組？',()=>
      [['86s、65s、64s',['86s','65s','64s']],['53s',['53s']]].flatMap(([label,keys])=>
        ['3c3d','6c6d'].map(h=>[h.slice(0,1).repeat(2)+' 對 '+label,round(mass(range(potBet,h).filter(r=>keys.includes(r.key))),3)])),
    'UTG 固定拿梅花和方塊。這次從 BTN 下注的範圍扣牌，沒有再指定他拿 5♠️4♠️。',null,' 組')},
    {title:'50bb 也找得到相同的打法嗎？',paragraphs:[
      '改成 50bb，5♠️4♠️ 在 A72 約 98% 下注，最常選 5.9bb。回到 80bb 幾乎每次都打，最常用 7.1bb。再把四種花色合起來，A72 兩桌仍有約 95% 下注，K72 兩桌就只剩約 55%。',
      '但如果把底牌換成 53s，50bb 的 BTN 翻前遇到 UTG 開 2.3bb 就全部棄牌。到了 80bb 才有約 56% 平跟。你可以比較兩桌的 54s，不能把 50bb 的 53s 當作翻牌每次都過牌。',
      '實戰如果對方特別常拿頂對過牌再跟，先把那手頂對放回去數。K72 要連來兩張才有順，A72 隨時可能一張成順。同樣想讓對手放棄還沒中對的高牌，兩手被跟以後的處境很不一樣。'
    ],chart:chart('合併四種花色，54s 有多常下注？',()=>depths.map(id=>[
      nodes[id].depth+'bb · '+label(id),rate(id,'bet','54s')]),
      '只算翻前跟注、翻牌看到過牌的 54s。兩桌可選的下注尺寸不同。','raise')}
  ],
  transfer:'80bb 收到過牌，把 54s 換成 53s。A72 還會常打嗎？到了 K72，可以直接沿用 54s 的比例嗎？',
  resolution:'在 A72 有四張 4 可以成順，53s 約 99% 下注。換成 K72，53s 只剩約 36% 下注，比 54s 少約 20%。例如轉河來 6 和 8，54s 已經成順，53s 卻還差一張 4。',
  rule:'選擇半詐唬時，把立刻能成牌的轉牌和必須連來兩張的情況分開數。再扣掉同時能做成順子和同花的搭配。'
});

export const checkedButton=[twoPair,aceVsKing,wheel];
