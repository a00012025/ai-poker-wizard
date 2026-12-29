import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const events=['一般賽','PKO'];
const stage=['250 人','100 人','50 人'];
const stacks=['p25','k10208','k9477'];
const sb=stacks.map(k=>k+'-SB');
const bb=stacks.map(k=>k+'-BB-limp');
const defend=stacks.map(k=>k+'-BB-SB');

export const smallPair={
  nodeIds:['k9361-SB'],focus:'A2s',holding:'Ah2h',
  id:'early-prize-free-flop',unit,sources:['early-prize-small-jam','@late-prize-jack-suited','@late-prize-thin-sixes','endgame-table-rare-shove'],
  title:'36bb 對 34bb 的盲戰，怎麼找出值得優先調整的幾手牌？',
  intro:'千人 PKO，SB 36bb、BB 34bb。從剩 750 人到剩 500 人，SB 的 A2s 從約 97% 開到 3bb，變成九成以上 limp。這個差別在範圍圖上很明顯，實戰更值得先練的卻是 BB 的 55。把兩個位置放在一起，就能看出該用什麼順序複習。',
  sections:[
    {title:'先換獎金階段，檢查哪些牌選錯動作真的有差',paragraphs:[
      '棄牌到 SB，拿 A2s 開到 3bb 比 limp 好多少？剩 750 人，開池多約 0.00025 獎金 EV。剩 500 人，開池少約 0.00057。兩個動作接近打平，這種幅度可能有收斂誤差。',
      '換成 BB 拿 55。面對 limp，加到 3.25bb 比過牌多約 0.082 和 0.058。可是 SB 已經先開到 3bb，加到 7.5bb 卻比平跟少約 0.034 和 0.043。再看另一個選項。面對 3bb，兩個階段的 55 都有約六成平跟，四成直接推到 34bb。直接推和平跟只差不到 0.001，最該避免的是加到 7.5bb。',
      '對上 limp，55 加注能向一部分較弱的牌收費，也有機會打掉兩張高牌。對上 3bb，平跟已經能保留位置優勢，加到 7.5bb 還得多花 4.5bb。這時對方願意跟注或再加注的牌，也和便宜補盲的範圍不同。',
    ],range:{label:'SB 36bb，兩個階段各用哪些牌 limp？',ids:['k9361-SB','k11535-SB'],labels:['750 人','500 人'],hand:'A2s',after:0},
    chart:evidence('early-prize-free-flop',3,'SB limp，BB 加到 3.25bb 相對過牌的獎金 EV','剩 750 人和 500 人，44 都在過牌與加注之間，55 加注的優勢比較明顯。',1)},
    {title:'55 加到 3.25bb，A4s 每次跟，實際有幾組？',paragraphs:[
      'BB 拿 55 加注，SB 的 A4s 只有一張高牌，44 也落後。先看 A4s，剩 750、500、250 人時，只要先 limp，遇到 3.25bb 都會跟。但把第一個決定算進來，這三次真正能跟到翻牌的 A4s 分別只有 3.59、2.93、0.10 組。BB 的 55 沒有擋到任何一組。',
      '再看 44。剩 750 人，SB 先 limp 的 44 每次都推 34bb，實際只有約 0.59 組。剩 500 人，約 98% 推，卻有約 2.59 組。剩 250 人，44 約 99% 改成平跟。比較加注能向誰拿價值，同時要看會跟幾組、哪些較小的對子還可能再推。'
    ],range:{label:'SB 先 limp，再面對 BB 加到 3.25bb',ids:['course-pko75-limp-3p25','course-pko50-limp-3p25','bp25-C-R3.25'],labels:['750 人','500 人','250 人'],hand:'44',after:0}},
    {title:'大盲總是加注四成，並不代表 55 也一樣常加',paragraphs:[
      '現在從剩 250 人看到剩 100 人、50 人。SB 的 limp 比例約從 43% 到 46%，BB 加到 3.25bb 一直在 41% 到 42%。只看這兩個數字，會覺得 55 的打法也差不多。',
      '其實剩 250 人，BB 的 55 約兩成加注，到了剩 100 人幾乎每次加。44 的加注率反而從 27% 降到不到 2%。66 三個階段都很常加注。',
      '同一段範圍裡，先記 66 加注、44 偏過牌，再把 55 當作分界。尤其剩 100 人，55 加注比過牌多約 0.032，66 多約 0.090。到剩 50 人，55 仍高頻加注，優勢卻只剩約 0.0045。',
    ],range:{label:'BB 34bb，面對 SB limp，先找 55',ids:bb,labels:stage,hand:'55',after:0},
    comparison:rates('BB 拿小對子，加到 3.25bb 的頻率',bb,stage,
      [['全範圍','R3.25'],...['44','55','66'].map(h=>[h,'R3.25',h])],'前面六家都棄牌，SB 補到 1bb。範圍占比穩定時，裡面的對子仍可能換打法。',1)},
    {title:'小盲改開 3bb，用 AJs 和 AJo 檢查位置的價值',paragraphs:[
      'SB 開到 3bb，BB 補 2bb，底池變成 7bb，還有 31bb 可以用位置打翻後。剩 250 人時，AJs 約 57% 平跟，AJo 不平跟。到剩 100 人和 50 人，AJs 幾乎每次都跟，AJo 仍只約 2% 到 3% 平跟。',
      'AJs 平跟可以在一部分沒中頂對的牌面上靠同花聽牌繼續，還能把較弱的 Jx 留在底池。拿 AJo，加注讓對手放棄看翻牌的機會相對更有價值。兩手都能擋掉 AA、JJ 和部分大 Ax，光靠阻擋效應沒辦法解釋這麼大的差距。',
      '再看 SB 自己拿 AJs，這三個階段幾乎四組都直接開到 3bb。BB 能靠位置多看一張，SB 翻後卻得先行動。兩邊拿同一手牌，面對的是不同選擇。',
    ],range:{label:'同樣的兩個位置，這次 SB 已經開到 3bb',ids:defend,labels:stage,hand:'AJs',after:0}},
    {title:'直接推 34bb 的牌，先別急著拿來背跟注下限',explains:['endgame-table-rare-shove','early-prize-small-jam','late-prize-thin-sixes','late-prize-thin-jack'],
      paragraphs:[
      '剩 750 人時，SB 直接推到 34bb，BB 的 33 跟注率約 69%，44 幾乎每次跟。兩手都能壓制 22，差在 SB 拿 44 時，33 約只剩 19% equity，44 則平均分到一半。BB 手上有兩張 4，也會把對手原來六組 44 減到一組。到了剩 500 人，33 只跟約 51%，44 還是幾乎每次跟。',
      '走到剩 250 人，SB 直接推的頻率只剩約 0.0063%。BB 拿 55，估計對面只剩約 0.083 組在推。換成 66，同時擋掉部分 K6o 和 66，只剩約 0.056 組。拿這麼少的組合來估計勝率，只要一兩手牌的權重改變，估出的勝率就會差很多。',
      '例如 JTs 和 A9s，單看直接推牌的範圍，兩手都有約 51% equity。原解中 JTs 跟注卻比棄牌低約 0.42 獎金 EV，A9s 高約 0.33。另一場最後三桌的對稱碼量 30bb 一般賽，SB 只有約 0.0008% 直接推，BB 的 KQs 雖然有三成多跟，跟注卻低約 1.14。這種頻率和 EV 明顯不合的情況，先保留判斷。',
    ],chart:evidence('late-prize-thin-sixes',3,'剩 250 人，BB 不同口袋對會讓 SB 的直接全下還剩幾組？','這是把 SB 的全下頻率乘回可用組數。整段加起來不到 0.1 組，拿幾張 6 對結果的影響很大。',1)},
  ],
  rule:'盲戰先複習常見的 limp 和開到 3bb。遇到明顯換色的手牌，先看加注、平跟或過牌各差多少 EV。極少見的直接全下，還要看前面實際有多少組牌會走到這裡。',
};

const iso='bp25-C-R3.25';
const raise=iso+'-R10';
export const limpBack={
  nodeIds:['bp25-C-R3.25'],focus:'K5o',holding:'Ks5d',
  id:'core-pko-limp',unit,sources:['bounty-blind-king','prize-comparisons-last-nineteen'],
  title:'SB 先 limp，哪些牌要再加注，哪些牌想直接打光？',
  intro:'千人 PKO 剩 250 人。棄牌到 SB，36bb 對 BB 的 34bb。兩人打光，只有 SB 能淘汰對方，立刻拿到折合約 6.12bb 的賞金。SB 先補到 1bb，BB 加到 3.25bb。這時候 SB 的 K5o 有約 65% 會再加到 10bb，KQo 更是每次都加。把這兩手放進同一個尺寸，打算讓大盲怎麼回應？',
  sections:[
    {title:'從十二組 K5o 開始算，真正加到 10bb 的有幾組？',paragraphs:[
      'SB 的第一次決定，整體約 43% limp、41% 開到 3bb。拿 K5o 約四成 limp，KQo 卻只有約 6%。大部分 KQo 在第一個決定就已經開池。',
      'BB 有約 41% 加到 3.25bb。SB 面對這個尺寸，大約 41% 棄牌、48% 跟注，另外約 6% 加到 10bb、6% 推滿 34bb。拿 K5o，先把十二組乘上 40%，剩下約 4.8 組，再乘上 65%，最後約有 3.1 組走到 10bb。',
      'KQo 雖然每次都再加注，乘回前面那個 6%，實際只有約 0.72 組。看最後一張圖，會覺得 KQo 的加注更多。要估算對方的加注範圍，得把兩次選擇都算進去。',
    ],range:{label:'同一個 SB，先看第一次入池，再看已經 limp 的牌',ids:[sb[0],iso],labels:['SB 先行動','SB 對 3.25bb'],hand:'K5o',after:0},
    chart:evidence('core-pko-limp',2,'每十二組不同花 K，先 limp 再加到 10bb 的平均組數','計算的是 SB 自己兩次選擇的權重，尚未乘上 BB 加到 3.25bb 的機率。',1)},
    {title:'K5o 和 KQo 同樣擋住 K，但被推之後差很多',paragraphs:[
      'BB 面對 10bb，約 61% 棄牌、17% 平跟，另外會加到 33.9bb 或直接推滿 34bb。先看棄牌的機會。SB 手上的 K 讓 BB 的 KK 從六組減到三組，AK 也少了四組。K5o 拿來加注，有一部分價值來自直接拿走底池。',
      '真正面對 BB 推滿，SB 還要跟 24bb。K5o 跟注比棄牌少約 1.19 獎金 EV，KQo 卻高約 1.39。BB 拿 TT 約 97% 直接推到 34bb，KJs 和 KTs 也分別有約 28%、39% 推滿。KQo 對上 TT 有兩張高牌，對上這兩手 Kx 也贏踢腳。K5o 對上 TT 只有一張高牌，遇到 KJs、KTs 就換自己被壓制。',
      '再看 BB 的平跟範圍。拿 AA，每次平跟 10bb，KK 也約 93% 平跟。只看到對手沒推，就認為最大的對子已經不在，會把自己的 Kx 看得太強。',
    ],range:{label:'BB 加到 3.25bb，面對 SB 再加到 10bb',ids:[raise],labels:['BB 回應'],hand:'AA',after:0},
    chart:evidence('core-pko-limp',4,'SB 已加到 10bb，跟注 BB 的 34bb 全下相對棄牌的獎金 EV','這裡只看真的推滿 34bb。對方還留 0.1bb 時，SB 仍有平跟和推回去兩種選擇。',1)},
    {title:'小盲一開始就推回去，大盲的 KQs 夠跟嗎？',paragraphs:[
      '重回 BB 加到 3.25bb 的時候。這次 SB 略過 10bb，直接 limp jam。一般賽拿 88 這樣打的組數接近零，PKO 卻約有 4.69 組，另外還有約 1.37 組 99。TT 則沒有直接推，原本 limp 的 TT 每次加到 10bb。',
      'BB 拿 KQs，對 88、99 都有兩張高牌。估計對整段全下範圍，一般賽約 47.7% equity，PKO 約 49.2%。BB 必須再跟 30.75bb，贏了 SB 仍有 2bb。即使沒有賞金可以拿，KQs 仍從一般賽每次棄牌變成 PKO 每次跟。',
      '看原解的跟注 EV，KQs 約高 0.17。ATo、A9s 也幾乎每次跟，優勢卻只有約 0.03 和 0.02。兩個賽制有不同的推牌組成，也有不同的出局成本。不要把這些改變誤算成自己能領走的賞金。',
    ],range:{label:'BB 已加到 3.25bb，SB 從 1bb 直接推到 34bb',ids:['bi25a-C-R3.25-R34',iso+'-R34'],labels:events,hand:'KQs',after:0}},
    {title:'SB 已經加到 15bb，再跟 19bb 就能打光',explains:['prize-comparisons-last-nineteen'],paragraphs:[
      '換另一手牌。SB 開到 3bb，BB 加到 7.5bb，SB 再加到 15bb，BB 推滿。和前面 SB 先 limp 再加到 10bb 相比，兩次跟完都是 69bb。從 10bb 跟到 34bb 要補 24bb，光看籌碼需要約 34.8% equity。從 15bb 跟只要補 19bb，門檻降到約 27.5%。不過 BB 這次是 5bet 全下，跟剛才的推牌範圍也不同。',
      'SB 拿 ATo，估計對上 BB 真正推滿的範圍，一般賽約有 33.6% equity，PKO 只約 29.6%。一般賽跟注比棄牌低約 0.11 獎金 EV，PKO 反而高約 0.38。這次能淘汰對手、拿賞金的是 SB，輸了也還有 2bb。',
      '最後回到 SB 第一次行動時的 ATo。十二組裡，PKO 約 9.94 組先開到 3bb，只有約 2.04 組再加到 15bb。面對全下願意再補 19bb 的，是這兩組已經加到 15bb 的 ATo。不能因為看到它願意跟，就拿所有 ATo 在前一輪加到 15bb。',
    ],chart:evidence('prize-comparisons-last-nineteen',4,'SB 先開到 3bb 再加到 15bb，面對 BB 推滿，跟注相對棄牌的獎金 EV','兩種賽制最後都補 19bb。KQs 兩邊都能跟，ATo、KQo 在 PKO 才轉為有利。',1)},
  ],
  rule:'讀 limp raise 的範圍，先看第一次有幾組真的 limp，再把 10bb 和直接全下分開。K5o 加到 10bb 可以等對手棄牌，KQo 卻願意跟注全下。真的遇到全下，再拿對手這次推的範圍，配合還要補多少、能拿誰的賞金，判斷值不值得跟。',
};
