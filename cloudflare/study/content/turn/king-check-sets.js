import {chart} from '../../lesson-chart.js';
import {pct as frequency} from '../../frequency.js';
import {dealLesson} from '../../lesson-study.js';
import {equity,faces,mass,pct,range,rate,round,share} from './seated-evidence.js';
import {blindAce,blindNine,buttonNine,cutoffNine,deepAce,deepNine,sameCards,seat} from './king-check-lines.js';

const preflop=['c50-BB-UTG','c50-BB-CO','c50-BB-BTN','c80-BB-UTG','c80-BB-CO','c80-BB-BTN'];
const calls=['d50-UTG-BB-3','d50-CO-BB-3'];
const wide=buttonNine[2].slice(0,-2);
const nines='9s9h',sevens='7s7h',twos='2s2d';
const bigSets=[nines,sevens],smallSets=[sevens,twos];
const countNine=id=>round(mass(seat(id,'BB').rows.filter(r=>r.key==='99')),3);

const ninesFlat=dealLesson(deepNine,nines,[deepAce,...preflop,...calls,blindNine,wide],{
  id:'king-check-nines',title:'大盲轉牌中了三條 9，這手牌翻前會跟嗎？',
  tags:['Chip EV','80bb','50bb','UTG','CO','BTN','BB','翻牌雙過','SRP','3bet','暗三條'],
  turnAgainst:deepAce,
  focusByNode:{[calls[0]]:'AJo',[calls[1]]:'AJo',[blindNine]:'K9o',[wide]:'K9o'},
  holding:'9s9h',
  intro:'8 人桌，UTG 開 2.3bb，你在大盲拿 9♠️9❤️ 跟。K♠️7🔷2❤️ 兩家都過，轉牌 9☘️。你拿到第二大的暗三條。把這手牌拿去比較不同位置時，第一個要換掉的是哪一步？',
  question:'如果開池的人從 UTG 換成 CO，再移到 BTN，大盲在這張 9 上還有一樣多的三條嗎？',
  feedback:'先把兩家的碼量一起調到 50bb。開池金額、翻牌、轉牌都固定。光是換一個開池位置，大盲從三組 99 幾乎全有，變成幾乎一組都沒有。',
  sections:[
    {title:'50bb 和 80bb，先從同一個價格看起',paragraphs:[
      '開到 2.3bb，大盲補 1.3bb 就能看到翻牌。跟下去可以把對手原本要棄的牌留下來，也可以避開被 4bet 的問題。代價是把主動權留給對手，翻牌出現兩張高牌時，你得在沒位置的情況下繼續打。',
      '50bb，面對 UTG 時 99 有約 98% 跟。面對 CO 時幾乎都加到 9.8bb，平跟只剩 0.2%。如果是 BTN 開池，這裡就全拿去 3bet 了。',
      '80bb 的 CO 開池時，平跟卻回到 36%。因此看到 K72 的轉牌解，先問位置還不夠，還要問他們翻前坐多深。'
    ],chart:chart('同樣拿 99 面對 2.3bb，大盲翻前平跟的比例',()=>preflop.map((id,i)=>
      [[50,80][Math.floor(i/3)]+'bb · '+['UTG','CO','BTN'][i%3],frequency(id,a=>a.code==='C','99')]),
      '位置指的是開池方。每一列都從大盲已經拿到 99、輪到他面對這個開池開始。','call')},
    {title:'發到轉牌的這張 9，再拿走三組',paragraphs:[
      '四張 9 選兩張，原本有六種組合。K♠️7🔷2❤️ 一張也沒拿走。9☘️ 發下來，拿著 9☘️ 的三種組合都不可能了，只剩黑桃配紅心、黑桃配方塊、紅心配方塊。',
      '80bb 對 UTG，這三組翻前每次都跟注，翻牌這三組也都過，所以大盲手上完整保留三組。50bb 對 CO，每組翻前只剩 0.002，合計 0.006 組。換成 BTN 開池就真的歸零。',
      '0.006 組和沒有這手牌，放進逐手策略表看起來都會是空白。前者每一組的權重都不到 0.005，算整體權益時仍然要留著。',
      '再把開池位置換成 50bb BTN。大盲的 99、77 翻前都已經加注或全下，轉牌卻還剩約 1.58 組 22，另外也有 K9、97。即使少了兩種暗三條，大盲的轉牌範圍仍然可能有兩對以上。'
    ],chart:chart('K♠️7🔷2❤️ 兩家都過，9☘️ 出現時 BB 自己還有幾組 99？',()=>[
      ['80bb 對 UTG',countNine(deepNine)],['50bb 對 CO',countNine(blindNine)],['50bb 對 BTN',countNine(wide)]
    ],'三桌都只看大盲平跟的單次加注底池，沒有把翻前 3bet 那些牌搬回來。',null,' 組')},
    {title:'前位和後位開池，誰會拿兩張高牌跟 3bet？',paragraphs:[
      '回到 50bb。UTG 開池約 18%，CO 開池接近 38%。大盲拿 99 對後位較寬的開池範圍加注，能打掉還有機會反超的高牌，也有機會讓較弱的牌跟注。',
      '假設你加到 9.8bb，UTG 拿 AJo 只有一成會跟注，CO 拿同一手卻每次都跟注。KQo 也一樣，兩家的反應差了一大截。另一個例子是 JTo，CO 面對 9.8bb 約有 95% 會棄牌。兩張高牌可能棄、可能跟，對 99 的好處並不一樣。',
      '要小心這個數字的精度。50bb 對 CO，99 加注和跟注的 EV 只差約 0.002bb。80bb 對 CO，兩者在顯示精度內相同。這組解能說明後面的牌從哪裡來，不能拿來斷言實戰平跟一定打錯。'
    ],chart:chart('50bb，大盲加到 9.8bb，原開池方有多少平跟？',()=>['AJo','KQo'].flatMap(h=>
      calls.map((id,i)=>[(i?'CO ':'UTG ')+h,frequency(id,a=>a.code==='C',h)])),
      '這是各自拿著指定手牌時的跟注率。兩張高牌跟了，99 也還得躲掉後續的 A、J 或 K、Q。','call')},
    {title:'現在回到 80bb，三條想讓誰繼續？',paragraphs:[
      '固定大盲 9♠️9❤️，對面手上也有 9 的比例只剩約 2.5%。換大盲拿 7♠️7❤️，對手能拿的 9 增加到約 8.4%。拿越高的三條，有時候剛好拿掉對手原本可能願意跟注的牌。',
      '但還有口袋對。拿 99 或 77 遇到 Q♠️Q❤️，都只怕兩張 Q。對 A♠️Q♠️ 更乾脆，河牌怎麼發都不會輸。換對面拿 K🔷K☘️，就只剩自己那一張能中四條。',
      '所以面對沒有順子聽牌的高牌，先過不太怕他免費反超。若他會拿 QQ 自己打，你甚至可能多賺一注。能確定的是這幾手的牌力，不能把它們直接當成 UTG 面對下注的跟注範圍。'
    ],riverStudy:{board:'Ks7d2h9c',seats:['BB','UTG'],hands:[bigSets,['QsQh','AsQs','KdKc']],initial:'Qd'}},
    {title:'換一張 A，還要繼續慢打嗎？',paragraphs:[
      '9☘️ 這桌，BB 拿 9♠️9❤️ 約六成過，另有約四分之一打 1.2bb。把轉牌換成 A☘️，99 只剩一對，落後任何一張 A 或 K，也輸給 TT 到 QQ。權益從約 96% 降到 33%，幾乎每次都過。',
      '拿 7♠️7❤️，兩張轉牌上都保有三條。這手牌也常過，卻更有本錢讓對手自己下注。牌桌上看到同樣的過牌，要防範的下注範圍完全不同。',
      '這桌 UTG 連翻牌都只有約千分之一會過。對手若常把強 K 過回來，你的三條多了能收費的牌。相反地，轉 A 還拿一對 9，要先想清楚靠什麼牌能贏到攤牌。'
    ],chart:chart('80bb 大盲的攤牌權益，轉牌前沒有額外下注',()=>sameCards([deepNine,deepAce],bigSets,(id,c)=>pct(equity(id,c))),
      '7♠️7❤️ 的權益兩邊都有九成以上。兩手都常過，更值得比的是下一筆錢進來時能領先哪些牌。')}
  ],
  transfer:'換到 50bb，BTN 開池，大盲跟。轉牌 9☘️，大盲已經不能有 99，能說他最多只有一對 K 嗎？',
  resolution:'繼續查下去，連 77 都在翻前加注或推完了。大盲卻還有約 1.58 組 22，也能有 K9 和 97。要判斷他的強牌有沒有少到值得改打法，不能只數 99。',
  rule:'算三條有幾組，先從翻前留下幾組口袋對算起，再扣掉公共牌，最後才看翻牌的動作留下了誰。'
});

const lowSet=dealLesson(blindNine,sevens,[blindAce,cutoffNine,deepNine,deepAce],{
  id:'king-check-sets',title:'大盲拿暗三條 7 很少下注，暗三條 2 卻常打兩倍池？',
  tags:['Chip EV','50bb','80bb','CO','UTG','BB','SRP','翻牌雙過','暗三條','阻擋'],
  turnAgainst:blindAce,focusByNode:{[cutoffNine]:'97s'},
  holding:'7s7h',
  intro:'50bb，CO 開 2.3bb，大盲跟。翻牌 K♠️7🔷2❤️ 兩家過，轉牌 9☘️，底池 6.1bb。大盲手上有兩種翻牌就中的暗三條，7♠️7❤️ 和 2♠️2🔷。',
  question:'兩手都贏過每一種兩對，為什麼一手常把下注機會讓給 CO，另一手卻自己先打？',
  feedback:'遇到對面的 K9，兩種暗三條能贏的河牌一樣多。把對面換成 97，還沒發河牌，差異就出來了。',
  sections:[
    {title:'先量一下，兩手到底差在哪？',paragraphs:[
      '轉 9☘️，這組 77 約 98% 過。這組 22 只過 0.1%，約三分之一打 7.6bb，約三分之二打 12.2bb。換句話說，小三條幾乎每次都打超過底池。',
      '如果是因為 22 容易被追過，兩手的攤牌權益應該差多少？固定兩張底牌，對 CO 此時能拿的全部牌，77 有 95.77%，22 則有 95.02%。差不到 1%。',
      '權益接近，可以先把兩手對同一個對手的輸贏列出來。到底有哪些牌讓小三條特別想趕快收費？'
    ],chart:chart('大盲自己先打 12.2bb 的比例',()=>sameCards([blindNine,blindAce],smallSets,(id,c)=>rate(id,c,'R12.2')),
      '這組 22 換到 A☘️ 仍常打兩倍池。77 開始會用這個大小，但兩手的頻率依然差很多。','raise')},
    {title:'同樣怕四張河牌，理由可以完全不同',paragraphs:[
      '對面拿 K❤️9🔷。你拿 77 或 22，只要再來一張 K 或 9，對手都有更大的葫蘆。剩兩張 K 加兩張 9，兩手各贏 40 張。',
      '換成對手拿 Q🔷J☘️。這次四張 T 都能讓他做順子。你敢不敢再免費發一張牌，除了四張 outs，也要看你先過的時候，他多常會自己拿這手沒對的牌來打。',
      '再把 CO 換成 9♠️9❤️。兩手都已經輸給更大的三條，河牌只能救回一張。這三場攤牌，兩手結果完全相同。'
    ],riverStudy:{board:'Ks7d2h9c',seats:['BB','CO'],hands:[smallSets,['Kh9d','QdJc',nines]],initial:'Kc'}},
    {title:'這次先別發河牌，先找找 97 還在不在',paragraphs:[
      '轉牌亮出 9☘️，翻牌已經有 7🔷。CO 的 97s 只剩 9♠️7♠️ 和 9❤️7❤️。大盲偏偏拿 7♠️7❤️，剛好把兩種花色都拿掉了。換成拿 2♠️2🔷，這兩組才都可能出現。',
      '把其他帶 7 的牌也算進來。拿 77，對面有 7 的比例不到 2%。拿 22，對面有 7 的比例接近 6%。反過來，22 也拿掉不少帶 2 的牌，可是這些牌一開始合計就不到 1%。',
      '這是阻擋效應。你拿掉的底牌會改變對手能拿到什麼。除了數幾張，也要看那些組合本來會出現幾次，以及它們現在有沒有強到想放錢。',
      '手上的 77 換一個花色，阻擋效果就不同。大盲拿 7♠️7☘️，7☘️ 對應的 9☘️ 已經在桌上，9🔷7🔷 也因為翻牌的 7🔷 不可能出現。CO 這時還能有 9❤️7❤️。只有把花色也一起算進來，才知道 77 擋掉了幾組 97s。'
    ],chart:chart('固定大盲底牌，CO 能拿到的牌裡有多少帶 7 或 2？',()=>['7','2'].flatMap(rank=>
      smallSets.map((c,i)=>[(i?'拿 22':'拿 77')+' · 對面有 '+rank,share(range(blindNine,c),r=>r.key.includes(rank))])),
      '每一列都排除了跟大盲底牌重疊的組合。帶 7 也包括一對 7，不能把整列都當作會跟大注的兩對。')},
    {title:'沒擋到 97，難道不能過牌等他打？',paragraphs:[
      '可以。大盲過牌後，這兩組 97s 幾乎每次都會自己下注。連 Q🔷J☘️ 也有近六成打。這裡有個很重要的反例，留下對手的強牌，除了自己打大有人能跟，也提高了等他先打的價值。',
      '而且 2♠️2🔷 在這裡選擇打兩倍池，EV 和過牌差不到 0.01bb。拿 7♠️7❤️ 打同樣大小，反而比過牌少約 0.44bb。頻率兩邊差得很多，選錯的代價卻不對稱。',
      '所以看到這個分工，能確認的是兩手留下的牌不同，還有大盲先過後哪些牌會打。少了 CO 面對兩倍池的完整反應，光靠擋了 97 兩組，還不足以解釋所有差距。'
    ],chart:chart('大盲先過，CO 拿到這手牌時有多常自己打？',()=>faces(['9s7s','9h7h','QdJc','Ah6h'],c=>
      round(100-rate(cutoffNine,c,'X'))),
      '這是 CO 的條件策略。大盲實際拿著 7♠️7❤️ 時，前兩列的牌根本發不到對面。','raise')},
    {title:'把 22 移到 80bb，還要每次都先打嗎？',paragraphs:[
      '對手改成 80bb 的 UTG，同樣開到 2.3bb，翻牌雙過，轉牌 9☘️。這組 22 改成約六成先過。翻牌很少過牌的 UTG，帶到這裡的牌和 CO 不一樣，後手也更多。',
      '以下注兩倍池來看，50bb 被跟到底池有 30.5bb，兩家各剩約 35.5bb。80bb 同樣被跟，卻各剩約 65.5bb。就算都想用三條打光，下一街要打多大也會不同。',
      '實戰如果對手一拿到兩對就很願意自己打，先過還能讓他帶著一部分聽牌一起出手。反過來，若對手常過回頂對、但面對下注又跟得下去，就有充分理由自己先收。'
    ],chart:chart('大盲拿 2♠️2🔷，有多少會先過？',()=>[blindNine,deepNine].map((id,i)=>
      [i?'80bb 對 UTG':'50bb 對 CO',rate(id,twos,'X')]),
      '同時換了深度和位置，這兩列適合檢查原本的結論能否沿用，無法單獨量出碼量造成的效果。','call')}
  ],
  transfer:'如果大盲改拿 7♠️7☘️，還可以說自己把 CO 的 97s 全擋掉嗎？',
  resolution:'7☘️ 對應的 9☘️ 早就在公共牌上。9❤️7❤️ 仍可能在 CO 手裡。回頭數花色，比一律把 77 當作擋掉兩組 97s 更精確。',
  rule:'拿強牌時，把對手願意跟的牌跟願意先打的牌分別列出來。少掉同一手兩對，兩種打法可能都少賺一筆。'
});

export const kingCheckSets=[ninesFlat,lowSet];
