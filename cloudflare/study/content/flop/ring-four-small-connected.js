import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {madeCategory} from '../../runout.js';
import {dealEquity,rate,percent} from '../core/board-measures.js';
import {handCombos} from '../../frequency.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,blindFlop,left,value} from './ring-four-spot.js';

const short='f35-sb-bb-JhTd9h';
const long='f40-sb-bb-JhTd9h';
const flop='JhTd9h';
const pair=r=>madeCategory(flop,r.combo)>=1;
const includeAQ=r=>pair(r)||r.key==='AQs';
const straight=r=>madeCategory(flop,r.combo)===4;
const aces=['As8d','As9d'];
const name=i=>i?'A9':'A8';

export const bottomOrDraw=blindFlop('bottom-or-draw',short,aces[0],[long,nodes[short].parent],{
  title:'盲戰 35bb，JT9 上 A8 每次都推，中了底對的 A9 卻不推？',
  tags:['40bb','全下','雙頭順','底對','半詐唬'],focusByNode:{[nodes[short].parent]:'AQs'},
  intro:'35bb，你在小盲拿 A♠️8🔷 開到 3.5bb。大盲加到 9bb，你加到 15bb，他跟注。翻牌 J❤️T🔷9❤️，底池 31bb，後手 20bb。你只有 A high 和雙頭順。若把手上的 8🔷 換成 9🔷，總算多了一對，怎麼原本的全下選項反而用不到了？',
  question:'如果你只知道 A9 的攤牌權益比 A8 高，會選哪一手把底池造大？',
  feedback:'先把對方可能跟注的暗三條、超對抽出來。底對可以贏沒有一對的牌，遇到大牌卻很難追。雙頭順就算碰到暗三條，還有機會靠 7 或 Q 反超。',
  transfer:'你拿 A♠️8🔷，翻牌還是 J❤️T🔷9❤️，轉牌出 Q♠️。大盲拿 K☘️5♠️，你剛做成的順子能贏嗎？',
  resolution:'你有 8 到 Q 的順子。對方用 K☘️ 湊成 9 到 K，比你大一級。就算轉牌補到雙頭順的一端，也要看看那張牌會不會讓桌面變成四連。',
  rule:'比較底對和雙頭順，先分別看對手會拿哪些牌跟注全下。逼走原本就落後的牌，和被更強的牌跟注時還能分到多少，兩件事要一起算。',
  sections:[
    {title:'兩手只換一張方塊，原解把哪一手推進去？',paragraphs:[
      '挑沒有紅心、同樣拿 A♠️ 的兩手來看。你拿 8🔷，可以等 7 或 Q。你拿 9🔷，已經有一對。對大盲翻前跟注的所有牌，A8 權益約 42%，A9 約 46%。',
      '35bb 的小盲在這張翻牌整體推 20bb 約 42%。打開你的 A♠️8🔷，全下卻是 100%。A♠️9🔷 最常打 3.1bb 的小注，約 77%，一次也不推。',
      '兩手都拿走同一張 A。大盲的 AA 都剩約 0.98 組。面對同樣這些超對，你的 A8 還能分到約 30%，A9 則只剩約 11%。'
    ],chart:chart('35bb 的 JT9，小盲拿 A8 和 A9 的攤牌權益及全下頻率',()=>[
      ...aces.map((h,i)=>[name(i)+' 權益',percent(dealEquity(short,h))]),
      ...aces.map((h,i)=>[name(i)+' 全下',rate(short,'RAI',h)])],
      '只看黑桃 A 配方塊 8 或 9。小盲在翻前只有約 0.12 組 A8o 加到 15bb。到了這張翻牌，A8o 全部花色平均推約 83%，不能把這一種花色的 100% 搬去其他組合。',[null,null,'jam','jam'])},
    {title:'底對能贏的牌裡，有多少是對手沒中對的高牌？',paragraphs:[
      '大盲的 A2o、A3o、A4o、A6o 都沒中。扣掉你手上的 A♠️，兩手各自還能遇到約 3.17 組。對這些手牌，底對有約 94% 的權益，A8 卻只有約 68%。',
      '假如你一推，對方就把這些 A high 都棄牌。A9 讓他少實現約 6% 的權益，A8 則是約 32%。雖然都能立刻拿下 31bb，讓對手棄牌時，拿 A8 打掉的權益比拿 A9 多得多。',
      '再看大盲有三條的地方。你拿 9🔷，能把對方的 99 從約 0.38 組減到 0.13 組。可是 TT、JJ 都沒少。遇到這三手暗三條，A9 連 4% 都分不到，A8 卻有將近四分之一。'
    ],chart:chart('大盲拿不同的牌，小盲能分到多少底池',()=>[
      r=>['JJ','TT','99'].includes(r.key),r=>['A2o','A3o','A4o','A6o'].includes(r.key),
    ].flatMap((keep,j)=>aces.map((h,i)=>[name(i)+(j?' 對小 Ax':' 對三條'),against(short,h,keep)])),
      '後兩列的大盲如果棄牌，放棄的攤牌權益是 100% 減去圖上的數字。這裡還沒有假定原解會棄哪幾手。')},
    {title:'假設大盲拿任何一對和 AQs 都跟，試算一次全下',paragraphs:[
      '先讓大盲只拿一對以上跟注，連小對子也跟。然後加一批還沒成對的 AQs。兩種規則都刻意簡化，目的在比較你手上的兩張牌，不代表大盲的實際防守。',
      '加進 AQs 後，你拿 A8，大盲約 11.95 組裡會跟 7.63 組。你拿 A9，約 11.82 組裡會跟 7.50 組。兩次他都棄牌約 36%，差別主要在你被跟注後的權益。',
      '如果兩家打光，最後底池 71bb。你拿 A8 被跟注能分到 28.23%，乘上 71bb 再扣這次投入的 20bb，約賺 0.04bb。拿 A9 被跟只有 21.80%，同樣算下來就要虧約 4.52bb。'
    ],chart:chart('假設小盲推 20bb，大盲跟注時小盲能分到多少',()=>[pair,includeAQ].flatMap((keep,j)=>
      aces.map((h,i)=>[name(i)+(j?' 加 AQs':' 對一對以上'),against(short,h,keep)])),
      'AQs 在 JT9 有雙頭順。第一種假設讓它棄牌，第二種讓它跟注，兩手都從同一份大盲翻前跟注範圍計算。')},
    {title:'把對方棄牌拿回來，再和原解分開看',paragraphs:[
      '繼續用一對以上加 AQs 跟的假設。A8 有約 36.16% 直接拿下 31bb，剩下的次數平均賺約 0.04bb。合計推的 EV 約 11.24bb。A9 有 36.55% 直接拿下底池，可是一被跟注就平均虧約 4.52bb，推的 EV 剩 8.46bb。',
      '換回原解，大盲自己選擇防守，這兩手全下的 EV 分別是 11.53bb 和 8.09bb。前面假設的數字對不上，正好提醒你別把試算時假設的跟注範圍當成對手實際的打法。',
      '最後拿小注當比較。A8 推比打 3.1bb 多約 0.047bb，A9 卻是打 3.1bb 比推多約 0.15bb。讀到一手每次都推，還是要看第二個選項究竟差多遠。'
    ],chart:chips('原解裡，35bb 小盲小注和全下的 EV',()=>aces.flatMap((h,i)=>
      ['R3.1','RAI'].map((a,j)=>[name(i)+(j?' 全下':' 小注'),value(short,h,a)])),
      '小注還有後續決策。這一列直接讀原解，不用全下的攤牌公式代替。',['raise','jam','raise','jam'])},
    {title:'換到 40bb，先找大盲多出來的順子',paragraphs:[
      '40bb，小盲加到 17bb，底池 35bb，後手 23bb。35bb 大盲拿 Q8o 和 87o 都只跟 3.5bb。40bb，這兩手都有先加到 9bb 再跟 17bb 的組合，翻牌就成順。',
      '拿 A♠️8🔷，你擋掉每一手順子的四分之一。可是對剩下的約 1.76 組順子，你還是只能分到約 10%。拿 A♠️9🔷，一手順子都沒擋到，面對它們只剩約 5%。',
      '這一桌小盲整體推的頻率從 42.04% 降到 1.44%。你的 A♠️8🔷 還有 45.4% 會推，但更常過牌。A♠️9🔷 仍然沒有全下，這次約 85% 過牌。下一步要看大盲碰到過牌時敢不敢下注，就得先問小盲把哪些強牌也留在過牌裡。'
    ],chart:mass('扣掉小盲的 8 或 9，大盲能有幾組順子',()=>[short,long].flatMap(id=>
      aces.map((h,i)=>[nodes[id].depth+'bb 對 '+name(i),left(id,h,straight)])),
      '大盲在兩桌都沒有 KQ。40bb 多出來的是 Q 高順和 J 高順，兩種都需要一張 8。')},
  ],
});

const fourBet=id=>nodes[nodes[id].parent].parent;
const kings=['KcQs','KhQs'];
const turn=flop+'Th';
const dark=['KcQs','KsKc'];

export const highStraight=blindFlop('high-straight',long,kings[1],[short,fourBet(short),fourBet(long)],{
  title:'盲戰 40bb，翻牌就有最大順，怎麼比一對 K 還常過牌？',
  tags:['35bb','最大順','慢打','同花順','KQo'],
  focusByNode:{[short]:'KK'},
  intro:'40bb，你在小盲拿 K❤️Q♠️ 開到 3.5bb。大盲加到 9bb，你加到 17bb，他跟注。翻牌 J❤️T🔷9❤️，兩家各剩 23bb，底池有 35bb。你翻出最大順，大盲也能有兩種比你小的順子。假如直接全下能讓兩種小順子都跟注，先過牌還有什麼好處？原解裡，這手牌有將近 98% 過牌。',
  question:'假如你拿 K♠️K☘️，大盲拿一手更差的一對。你讓他免費看轉牌，和拿最大順讓他看轉牌，代價一樣嗎？',
  feedback:'例如他拿 A♠️9🔷，一張 A 或一張 9 都能讓他超過你的一對 K。你拿最大順時，這兩種牌都還讓他落後，而且他有機會因為補到兩對或三條而更願意下注。',
  transfer:'還是 J❤️T🔷9❤️，你拿 K❤️Q♠️，大盲拿 Q🔷8❤️。假如轉牌是 2❤️，接著發 Q❤️，兩家誰贏？',
  resolution:'你用 K❤️ 做成 K 高同花，大盲拿 8❤️ 只有 Q 高同花。兩家都缺 T❤️ 做同花順，桌上的 T🔷 只能拿來湊一般的順子。',
  rule:'想拿最大順慢打，先列出對方能從免費轉牌得到什麼。哪些牌會反超你，哪些牌只是補成願意繼續打的第二大牌？',
  sections:[
    {title:'先退回大盲加到 9bb 的時候',paragraphs:[
      '如果你們只有 35bb，你拿 KQo 有跟注、有推，卻沒有加到 15bb。拿 KQs 也是這樣。真的走到加到 15bb 又被跟注，J❤️T🔷9❤️ 上你連一組最大順都沒有。',
      '換到 40bb，小盲有 9 組 KQo 開到 3.5bb。約 93% 跟 9bb，剩下的約 7% 加到 17bb。12 種花色都能這樣打，每一種大約 0.052 組，合計約 0.62 組。',
      '大盲呢？他拿 KQs 和 KQo 面對 3.5bb 都只跟注。你加到 17bb 後看到他跟，翻出這張 JT9，就知道他沒有一樣大的順子。'
    ],chart:mass('小盲用 KQ 再加到 15bb 或 17bb 的組數',()=>[short,long].flatMap(id=>
      ['KQo','KQs'].map(h=>[nodes[id].depth+'bb '+h,handCombos(fourBet(id),h,id===short?'R15':'R17')])),
      '跟 9bb 和直接推的牌都不算。這張翻牌三個點數都沒有擋掉 KQ。','raise')},
    {title:'如果兩家都拿到大牌，你想留住對方哪一手？',paragraphs:[
      '先用沒有紅心的 K☘️Q♠️，跟一樣沒有紅心的 K♠️K☘️ 比一比。你拿 KQ，擋掉大盲四分之一的 Q8o，還有 0.99 組。87o 則有完整的 1.03 組。你拿 KK，兩種小順子合計約 2.35 組。',
      '面對小順子，KQ 能分到約 94%，KK 只有約 17%。但你拿最大順也不見得每次都希望對方拿暗三條。對大盲的 JJ、TT 和 99，你只能分到約 63%。',
      '試想他是 T♠️T☘️。轉牌只要再發一張 J 或 9 就有葫蘆，還有 T❤️ 能湊成四條。換成他拿 Q🔷8❤️，一張 J 或 9 都還是你領先。'
    ],chart:chart('面對大盲的順子或暗三條，小盲的攤牌權益',()=>[
      straight,r=>madeCategory(flop,r.combo)===3,
    ].flatMap((keep,i)=>dark.map((h,j)=>[(j?'KK':'KQ')+(i?' 對三條':' 對順子'),against(long,h,keep)])),
      '假設兩家直接攤牌。四列各自扣掉手裡的 KQ 或 KK，大盲剩下的牌再依翻前的跟注組數加權。')},
    {title:'過牌留下多少強牌？',paragraphs:[
      '40bb 的小盲在這張翻牌約 73% 過牌。最強的幾手比這個數字還高。T♠️T☘️ 有 97% 過牌，K☘️Q♠️ 有 88%，你原來拿的 K❤️Q♠️ 接近 98%。',
      '回頭看 K♠️K☘️。兩張 K 可以擋掉大盲的 KJ，卻擋不到 AA、暗三條或順子。它對大盲全範圍只有約 51% 的權益，反倒有約 55% 會打四分之一池，過牌只佔 42%。',
      '假設你拿 KK，對方拿 A9。轉牌出 A，你已經被反超。拿 KQ，對方補成兩對仍然落後。兩手牌都能在翻牌贏過 A9，但 KK 更有理由趁現在向 A9 收費。'
    ],chart:chart('40bb，同樣面對大盲，四手小盲的過牌率',()=>[
      ['K☘️Q♠️','KcQs'],['K❤️Q♠️','KhQs'],['T♠️T☘️','TsTc'],['K♠️K☘️','KsKc'],
    ].map(([label,h])=>[label,rate(long,'X',h)]),
      '把所有花色合在一起，KQo 約 92% 過牌。原本的 0.62 組裡，約有 0.57 組過牌。','call')},
    {title:'真的讓他看了轉牌，紅心 K 這時值多少？',paragraphs:[
      '大盲拿 Q🔷8❤️，轉牌發 T❤️。他仍然只有比你小的順子，但手裡還有一張紅心。你若拿 K☘️Q♠️，九張還沒發出來的紅心都讓他贏，剩下兩張非紅心的 K 讓他平分。',
      '現在把你的 K☘️ 換成 K❤️。試著按一下 Q❤️。對方從 8❤️ 到 Q❤️ 連成同花順，你也從 9❤️ 連到 K❤️，比他高一級。連 A❤️ 發下來，都是你用 K❤️ 贏他的 8❤️。',
      '他只剩 7❤️ 能獨贏。那張牌讓他湊成 J 高同花順，你卻缺了 Q❤️，只能拿 K 高同花。至於多出來的 K☘️，讓他能平分的河牌從兩張增加到三張。'
    ],chart:chart('轉牌 T❤️，對方拿 Q🔷8❤️，小盲還能分到多少',()=>kings.map((h,i)=>[
      i?'K❤️Q♠️':'K☘️Q♠️',share(turn,h,'Qd8h')]),
      '每次都剩 44 張河牌。先試 7❤️，再試 Q❤️，看看同一張 8❤️ 做出來的同花順能不能贏。'),
      riverStudy:{board:turn,seats:['SB','BB'],hands:[kings,['Qd8h']],initial:'Qh'}},
    {title:'還有 23bb，值得直接推嗎？',paragraphs:[
      '小盲過牌，大盲約 39% 會打 3.5bb。換回 K❤️Q♠️，遇到這個小注全部只跟。跟完底池 42bb，後手 19.5bb，不到半池就能打光。對方原本打算拿來詐唬的牌，都還有機會繼續下注。',
      '把問題交回每手的 EV。你拿 K❤️Q♠️，過牌比直接推多約 1bb。這手即使想先打，也只會選 3.5bb。剛剛查的是小盲過牌、大盲下注後，小盲會怎麼回應。若要知道小盲直接推 23bb 能讓幾組小順子跟，仍要另外看大盲對全下的防守。',
      '你拿 K♠️K☘️，過牌和全下只差約 0.10bb。用得最多的 8.75bb，EV 也跟過牌相差約 0.02bb。這種小差距可能受收斂誤差影響，跟拿最大順直接推少賺將近 1bb 的情況要分開看。'
    ],chart:chips('回到翻牌，過牌或直接推 23bb 的 EV',()=>[kings[1],dark[1]].flatMap((h,i)=>
      ['X','RAI'].map((a,j)=>[(i?'KK':'K❤️Q♠️')+(j?' 全下':' 過牌'),value(long,h,a)])),
      '四個數字都包含大盲後續的選擇。即使過牌讓他有機會免費看牌，也有可能留下原本會被全下逼走的牌。',['call','jam','call','jam'])},
  ],
});
