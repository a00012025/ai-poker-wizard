import nodes from './data.js';
import tables from './icm.json' with {type:'json'};
import {pct} from './frequency.js';
import {opposition} from './opposition.js';

const tags=['ICM','泡沫期','非對稱'];
const minraise=a=>a.code==='R2';
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
const near=tables.find(t=>t.id==='t11617');
const btn='t11601-BTN',bb='t11601-BB-BTN',small3=btn+'-BB3',all3=small3+'-jam';
const sb='t11617-SB',limp='t11617-BB-limp',raise='t11617-BB-SB';

function equity(id,hand,code){
  const group=opposition(nodes[id],hand).find(g=>g.code===code);
  return +(100*group.eq).toFixed(1);
}

const rfi={
  topic:'icm_rfi',id:'core-icm-rfi',title:'泡沫期開池，先看後面還有誰',
  aim:'用雙方打光的代價，判斷哪個位置能放寬開池範圍',
  tags:[...tags,'RFI','HJ','CO'],focus:'Q9o',
  nodeIds:['t11617-HJ','t11617-CO','s17657-HJ','s17657-CO','t11617-BB-HJ','t11617-BB-CO'],
  pressurePreset:{track:'near',remaining:152,hero:4,villain:7},
  intro:'千人賽剩 152 人，快進錢圈了。前面都蓋到 HJ，你有 38bb，左手邊依序是 CO 24bb、BTN 32bb、SB 36bb、BB 34bb。拿到 Q9o，哪幾件事會影響你要不要開到 2bb？',
  question:'泡沫期為什麼 HJ 可以開，CO 卻該蓋？',
  feedback:'只看籌碼，這桌的 Q9o 在 HJ 蓋、CO 開。把獎金算進來，兩個位置的決定剛好對調。先看同樣輸掉 24bb，兩個人各剩下多少籌碼。',
  sections:[
    {title:'兩個人都輸掉 24bb，代價一樣嗎？',paragraphs:[
      'HJ 輸掉 24bb，還有 14bb。CO 輸掉同樣多的籌碼，就在快進錢圈的時候出局了。反過來，CO 就算翻倍，也還要跟其他人競爭後面的名次。',
      '獨立籌碼模型（ICM）根據各家的籌碼，估算每個人拿到各個名次的機率。把機率乘上各名次的獎金，再全部加起來，就是當下的獎金期望。這也解釋了為什麼贏 24bb 帶來的好處，可能抵不過輸 24bb 的代價。',
      '固定八家的籌碼，先看兩套解各自有多少牌開到 2bb。HJ 能淘汰後面每一家，CO 卻可能被後面任何一家淘汰。整段開池範圍的寬窄順序也跟著翻轉。'
    ],chart:{label:'同一桌，全範圍開到 2bb 的比例',unit:'%',rows:[
      ['HJ 籌碼',pct('s17657-HJ',minraise)],['HJ 泡沫',pct('t11617-HJ',minraise)],
      ['CO 籌碼',pct('s17657-CO',minraise)],['CO 泡沫',pct('t11617-CO',minraise)]
    ]}},
    {title:'把座位換到 BB，再算一次',paragraphs:[
      '假設 CO 跟 BB 打光，先忽略盲注和底池裡的死錢。CO 輸掉的獎金期望，是贏牌能多拿到的約 1.85 倍。這個比值叫泡沫因子（bubble factor，BF）。',
      '把贏牌的好處當成 1，輸牌的代價就是 1.85。先忽略平手，贏的次數要有輸的 1.85 倍，才能打平。換算成勝率就是 1.85 ÷ 2.85，約 65%。比等額賭籌碼的五成多了約 15 個百分點，多出來的部分叫風險溢價（risk premium，RP）。',
      'BB 輸給 CO 還剩 10bb，換他看 CO，風險溢價只有約 4 個百分點。遇到 HJ 就不同了，BB 也得擔心自己出局。下圖每一列都從左邊那家看過去。'
    ],chart:{label:'單挑打光的風險溢價',unit:' 個百分點',rows:[[3,7],[7,3],[4,7],[7,4]].map(([a,b])=>[
      nodes['t11617-HJ'].positions[a]+' 對 '+nodes['t11617-HJ'].positions[b],+(100*near.rp[a*8+b]).toFixed(1)
    ])}},
    {title:'回到只要放 2bb 的決定',paragraphs:[
      '開到 2bb，遇到再加注還能蓋。剛才算的 65% 用在假設的等額打光，不能拿來篩選開池手牌。現在要問的是，後面幾家多常會全部蓋掉？遇到反擊，還有哪些牌可以繼續？',
      '例如一路蓋到 BB，面對 HJ 開池，他約有 29% 蓋掉。面對範圍更緊的 CO，卻只剩約 23% 蓋掉，連再加注也更頻繁。這是其中一家的回應，還得考慮前面幾家。兩套解後續能選的尺寸也有差，無法把頻率差全部歸給獎金壓力。',
      '在 CO 拿 Q9o，翻到 Q，對方能跟進來的 KQ、QJ 都可能讓你中了頂對還落後。換成 A5s，除了能擋掉部分 AA、AK，也有機會做出最大的同花。這桌 CO 收緊開池範圍，Q9o 會先離開，A5s 仍然全部開。'
    ]}
  ],
  transfer:'既然 HJ 連 Q9o 都開，換成有一張 K 能擋掉 KK、AK 的 K5o 呢？',
  resolution:'這桌 HJ 拿 K5o，開到 2bb 的獎金期望已低於蓋牌。SB 有 36bb，HJ 輸給他只剩 2bb。能淘汰對手，仍得看輸了之後手上還有多少籌碼。',
  rule:'看完位置，再逐一算自己跟後面每一家打光會剩多少。雙方的代價差得越大，越值得重新檢查平常剛好能開的那一段牌。'
};

const shortBtn='ai20-BTN',shortBb='ai20-BB-jam';
const shortRfi={
  topic:'icm_short_rfi',id:'core-icm-short-rfi',title:'短碼開池，怎麼分配小開和全下？',
  aim:'看兩盲能跟多少籌碼，找出值得先推的牌',
  tags:[...tags,'短碼 RFI','BTN','12bb','20bb'],focus:'44',
  nodeIds:[shortBtn,shortBb,'ai20-SB-jam','ai20-SB-open','ai20-BB-open','as20-BTN','as20-BB-jam'],
  intro:'千人賽剩 152 人，這桌平均 20bb。輪到 BTN 第一家入池，你只剩 12bb。SB 有 14bb，BB 只有 4bb。先看其中一條行動線，BTN 推出去，小盲蓋了，輪到大盲。',
  question:'大盲少接了那麼多，BTN 可以多推多少？',
  feedback:'跟同一桌的 ChipEV 解比，BB 接推的比例從八成降到約兩成。BTN 直接推的比例卻幾乎沒變。要看懂這一點，得把兩盲各自能贏走的籌碼算回來。',
  sections:[
    {title:'同樣推 12bb，BTN 有時只會輸 4bb',paragraphs:[
      '假設 SB 蓋了，BB 最多只能拿出 4bb。BTN 多推的 8bb 會退回去。BB 早已下了 1bb，只要再補 3bb，就能爭兩家各 4bb、小盲的 0.5bb 和全桌 ante 合計的 9.5bb。按籌碼算，約有 32% 勝率就夠了。',
      '這時 BB 拿 JTs，ChipEV 直接接，泡沫期卻蓋掉了。跟輸立刻出局，跟贏也還沒進錢圈。全下的價格很便宜，跟輸的代價卻很重。兩種解的 BTN 推牌組成也不同，還得一起看。'
    ],chart:{label:'BTN 推、SB 蓋之後，BB 接推的比例',unit:'%',rows:[
      ['ChipEV',pct('as20-BB-jam',call)],['泡沫期',pct(shortBb,call)]
    ]}},
    {title:'坐回 BTN，SB 還沒表態',paragraphs:[
      'BTN 做決定時，14bb 的 SB 還在後面。他約用一成的牌接推。遇到他接，BTN 就可能把全部 12bb 都輸掉。剛才算的是越過 SB 之後的結果，不能把 BB 的蓋牌率當作偷盲成功率。',
      '再把開池拆成兩個尺寸。泡沫期，BTN 多玩了約五個百分點的牌，多出來的幾乎都反映在小開上。小開遇到 SB 推，還有機會放棄這個底池，留下 10bb。'
    ],chart:{label:'BTN 整個起手範圍，各有多少走這個尺寸？',unit:'%',rows:[
      ['籌碼 小開',pct('as20-BTN',minraise)],['泡沫 小開',pct(shortBtn,minraise)],
      ['籌碼 全下',pct('as20-BTN',jam)],['泡沫 全下',pct(shortBtn,jam)]
    ]}},
    {title:'把同一手牌沿著兩條路走一遍',paragraphs:[
      '例如 BTN 拿 44。假設自己推，SB 拿 JTs 會蓋，換成 BB 拿 JTs，輪到他單挑也會蓋。兩張原本可能反超 44 的高牌就沒機會看翻牌了。',
      '換成 BTN 只開 2bb。這時 SB 的 JTs 會推回來，而如果 SB 蓋掉，BB 拿 JTs 也會跟。哪手牌最希望對方繼續？拿 AA，即使對手翻到一對 J 還是領先。這桌的 44 全推，AA 全開 2bb。',
      '再看 98s，從 ChipEV 的小開改成全推。AKo 則往反方向走，從一半以上直接推，改成全部小開。兩張範圍表看起來推得差不多，裡面的牌已經換了一批。',
      '拿到邊界牌，再比較同一步的 EV。獎金解的 EV 沿用 GTO Wizard 的單位，不能當成 bb。比如 AQo 大多小開，全下跟小開的 EV 卻只差不到 0.001。這種差距可能受收斂誤差影響，先掌握哪些牌應該進池就好。'
    ]}
  ],
  transfer:'如果把 ATo 換成 ATs，都是一張 A 擋住對手的強牌，還要照樣全推嗎？',
  resolution:'這桌 ATo 全推，ATs 幾乎全部開 2bb。兩手都能擋掉 AA，ATs 讓對手跟進來，還多了做成最大同花的機會。原解裡，ATs 小開的 EV 高於直接推，ATo 剛好相反。',
  rule:'短碼想推，先分別算被哪一家跟會出局。再看小開能保留多少價值，特別是能從較差的牌拿到跟注的那一段。'
};

const bigBlind={
  topic:'icm_bb',id:'core-icm-bb',title:'大盲防守，分清楚小開和全下',
  aim:'算出平跟的價格，分辨反推和接推各自需要的條件',
  tags:[...tags,'BB','BTN','15bb','BB Defense'],focus:'77',
  nodeIds:[bb,bb+'-jam',btn,all3],
  intro:'千人賽剩 152 人。BTN 有 20bb，SB 有 10bb，你是 BB，起手 15bb。BTN 第一家入池，SB 蓋了。你手裡的 77，要先看 BTN 放進去多少籌碼。',
  question:'同樣拿 77，補 1bb 跟補 14bb 的差別',
  feedback:'面對 BTN 開到 2bb，77 每次都跟。換成直接推到 15bb，77 卻全蓋。先看只跟到 2bb 能留下哪些選擇，再看決定打光需要多少勝率。',
  sections:[
    {title:'對方開到 2bb，先算只跟有什麼好處',paragraphs:[
      'BB 補 1bb 就能結束翻前行動。底池會有 5.5bb，自己還留著 13bb。翻牌如果很難繼續，還能選擇少付一點。拿 77 看到像 9、5、3 這種牌面，還能贏一些中 5 或中 3 的牌。',
      '換成 44，連一對 5 都贏不了。直接推回去，能讓 BTN 把 A9o 這類兩張高牌蓋掉，少給它們反超的機會。這桌 44 幾乎全推，66 和 77 都平跟。小對子跟進去比較難打，放棄平跟也就沒那麼可惜。'
    ],chart:{label:'BTN 開 2bb，BB 拿口袋對直接推的比例',unit:'%',
      rows:['44','55','66','77'].map(h=>[h,pct(bb,jam,h)])}},
    {title:'對方直接推，還有沒有讓他蓋牌的機會？',paragraphs:[
      '現在 BTN 直接推到 15bb，BB 跟了就一定攤牌。補 14bb 爭 31.5bb 的底池，按籌碼算，打平約需 44% 勝率。把 BTN 用來全下的牌單獨拿出來，連 77 都估計有六成以上的攤牌勝率。',
      '問題在於 BB 蓋牌還有 14bb，桌上還有一家比自己更短。接輸卻直接出局。接贏會拿到 31.5bb，獎金期望增加多少得看當時的獎金和籌碼分布。要比較的是這三種結果，直接把第一課的風險溢價加在底池賠率上，會忽略跟贏和跟輸的籌碼差距。',
      '圖中的攤牌勝率是單挑模擬估計。移除 BB 底牌後，依 BTN 各手牌全下的組合數加權，平手各算一半。部分頻率有取整，也沒還原其他人蓋掉的牌。是否值得接，最後仍要看原解的獎金期望。'
    ],chart:{label:'BB 接推的籌碼門檻與兩手牌的估計攤牌勝率',unit:'%',rows:[
      ['籌碼門檻',+(100*14/31.5).toFixed(1)],['77',equity(btn,'77','R15')],['88',equity(btn,'88','R15')]
    ]}},
    {title:'找出剛好跨過門檻的那一手',paragraphs:[
      '以蓋牌為基準，77 接推少了約 0.14 個解庫 EV 單位。換成 88，接推反而多了約 0.16。這桌的口袋對，接推和蓋牌的分界就落在 77 和 88 之間。',
      '回頭看 BTN 的選牌，22 到 66 都直接推，AA、KK 卻全都小開。BB 的 77 對這段全下其實不弱。這也提醒我們，看到對手推得寬，要先估算自己的牌能贏多少，再衡量贏了和輸了的代價。'
    ]}
  ],
  transfer:'如果 BTN 開到 2bb，BB 拿到 AA，也跟 77 一起平跟嗎？',
  resolution:'AA 全部加到 4.5bb。先把底池做大，還能讓 BTN 繼續跟或推回來。下一課換到 BTN，看看這個尺寸留給他哪些選擇。',
  rule:'小開面前，平跟能保留後手，反推還可能拿到棄牌。遇到全下，只剩攤牌，把接贏、接輸和蓋牌三種結果換成獎金期望再比較。'
};

const buttonVsCo='ai30-BTN',sbVsCo='ai30-SB',sbVsTwo='ai30-SB-sq',bbVsTwo='ai30-BB-sq';
const reraise=a=>a.code.startsWith('R');
const smallRaise=a=>reraise(a)&&!a.jam;
const open={
  topic:'icm_open',id:'core-icm-open',title:'有人開池，平跟和 3bet 怎麼選？',
  aim:'找出面對開池時還值得平跟的牌，再挑選小 3bet',
  tags:[...tags,'Facing Open','CO','BTN','SB','3bet'],focus:'AJs',
  nodeIds:[buttonVsCo,'as30-BTN','t11617-CO','s17657-CO',sbVsCo,sbVsTwo],
  intro:'回到這一章第一課那桌。千人賽剩 152 人，CO 有 24bb，第一家開到 2bb。你在 BTN 有 32bb，後面兩盲分別有 36bb 和 34bb。你能淘汰 CO，卻可能被兩盲淘汰。這時候還想拿哪些牌平跟？',
  question:'泡沫期手牌挑得更嚴，為什麼反而更常加注？',
  feedback:'平跟可以用 2bb 換一個有位置的翻牌，前提是兩盲不再加注。現在身後兩家都有能力讓你出局，這個前提就值得仔細檢查。',
  sections:[
    {title:'先看 CO 開進來的範圍，再看後面的兩盲',paragraphs:[
      'CO 在 ChipEV 開到 2bb 的牌約有三成五，泡沫期只剩兩成左右。像 87s 這種在 BTN 靠位置和翻後機會賺錢的牌，原本全部平跟，現在面對更強的開池範圍，全部蓋掉。',
      'BTN 跟完還有兩家。萬一 SB 直接推，BTN 光為了看翻牌就可能得押上整場比賽。自己先加到 4.5bb，兩盲要面對的就成了開池加上一個 3bet。若他們都蓋掉，輪到 CO 承受打大底池的壓力。',
      '比較兩套解還要看尺寸。ChipEV 這桌能小 3bet 到 6bb，泡沫期只要 4.5bb。下圖把小 3bet 和全下都算進再加注，分母都是 BTN 所有起手牌。'
    ],chart:{label:'CO 開 2bb，BTN 各用多少牌跟或加？',unit:'%',rows:[
      ['籌碼 平跟',pct('as30-BTN',call)],['泡沫 平跟',pct(buttonVsCo,call)],
      ['籌碼 再加',pct('as30-BTN',reraise)],['泡沫 再加',pct(buttonVsCo,reraise)]
    ]}},
    {title:'拿掉花色，為什麼加注反而變多？',paragraphs:[
      'AJs 和 AJo 都拿走一張 A 和一張 J，對方的 AA、JJ 都各從六組剩三組。兩手都能減少碰上大對子的機會。可是 BTN 拿 AJs 全部平跟，拿 AJo 反而幾乎都加到 4.5bb。',
      '想像 AJo 只跟，翻牌中 A，對上 AQ、AK 時，常常同時中頂對卻輸踢腳。AJs 也有這個問題，但多了聽最大同花、在沒中對時仍有機會繼續的牌面。這種翻後價值在有位置時特別值得保留。',
      '驗證這個想法，可以在同一個節點各算一次「平跟 EV 減掉小 3bet EV」。AJs 約多 0.018，AJo 約少 0.015，單位沿用獎金解。能阻擋強牌只是理由之一，還要看拿去加注會放棄多少平跟價值。'
    ]},
    {title:'同一個開池，輪到 SB 還能照著打嗎？',paragraphs:[
      '假設 BTN 蓋了。SB 有 36bb，桌上還沒蓋牌的兩家都比他短。平跟只需再補 1.5bb，也只剩 BB 一家可能擠壓。雖然翻後要先行動，SB 的整體平跟率仍比 BTN 高。',
      '例如 66 在 BTN 約七成放棄，到了 SB 卻全跟。AJo 在 BTN 幾乎都 3bet，到了 SB 有將近三分之二只跟。換位子時，價格、剩餘對手和出局風險都變了，不能只用翻後有沒有位置來解釋。'
    ]}
  ],
  transfer:'BTN 拿到 ATo，跟 AJo 一樣擋到大 A。要不要便宜跟進去看一張翻牌？',
  resolution:'ATo 平跟的 EV 已低於棄牌，加到 4.5bb 卻有正值。解裡全部用小 3bet。再往下換成 A9o，連小 3bet 都只接近打平，八成以上直接蓋。',
  rule:'先排除對上開池範圍太吃虧的牌。剩下有阻擋效果的牌，先看平跟能賺多少，再考慮值不值得改成小 3bet。'
};

const fourBet='ai15-4bet';
const callVsNine=opposition(nodes[fourBet],'A9o').find(g=>g.code==='C');
const threebet={
  topic:'icm_threebet',id:'core-icm-threebet',title:'開池遇到 3bet，先分清對手還能不能蓋',
  aim:'比較小 3bet 和全下，決定哪些牌平跟、再推或放棄',
  tags:[...tags,'Facing 3bet','4bet jam','BTN','BB'],focus:'A9o',
  nodeIds:[small3,all3,btn,bb,fourBet],
  intro:'換到上一課的 BTN。千人賽剩 152 人，你有 20bb，拿 A9o 開到 2bb。10bb 的 SB 蓋了，15bb 的 BB 可以加到 4.5bb，也能直接推。',
  question:'BB 能用 K5o 加注，BTN 的 A9o 該怎麼回應？',
  feedback:'BB 加到 4.5bb，BTN 拿 A9o 最常推回去。BB 先推到 15bb，BTN 卻會蓋。兩條路最多都要再付 13bb，只有自己先推時，還有機會讓對手放棄。',
  sections:[
    {title:'先分出兩段 3bet 範圍',paragraphs:[
      '加到 4.5bb 的 BB 可能拿著 AA，但也有 K5o、K8o 這類面對反擊會放棄的牌。直接推到 15bb 的範圍裡，則有很多 AJo、AQo。A9o 碰到後兩手，一起中 A 會輸踢腳。',
      '把 BB 的牌按各自的 3bet 尺寸分組，扣掉跟 A9o 衝突的組合，再按比重估算單挑攤牌勝率。這只是觀察兩段範圍強弱的方法。模擬讓兩家一路攤牌，部分頻率有取整，沒有計入翻後下注。'
    ],chart:{label:'BTN 拿 A9o，對 BB 兩段範圍的估計攤牌勝率',unit:'%',rows:[
      ['對 4.5bb',equity(bb,'A9o','R4.5')],['對 15bb',equity(bb,'A9o','R15')]
    ]}},
    {title:'推回去以後，BB 還會拿哪些牌跟？',paragraphs:[
      'BTN 推到 15bb，BB 拿 K5o 全蓋，拿 AA、KK、AKs 就會接。這時 BTN 手牌裡的 A 把六組 AA 減到三組，四組 AKs 減到三組。也別忘了，像 A6o 這種原本會蓋的牌也變少了。',
      '把兩邊都算進來，估計 BB 接推的比例從約三分之一降到三成。被接時，A9o 對剩下那段的估計勝率只有約 23%。這就是為什麼上一張圖的五成多，不能拿來當被接之後的勝率。',
      '推的價值有一大部分來自 BB 放棄底池。BB 蓋牌時還能留下 10.5bb，跟輸卻會出局。BTN 就算輸了還剩 5bb。把這個差別也算進去，原解 A9o 約九成推回去，推跟平跟的 EV 差距則不到 0.01 個解庫單位。'
    ],chart:{label:'BB 已加到 4.5bb，面對再推的估計跟注率',unit:'%',rows:[
      ['移除前',+(100*callVsNine.baseShare).toFixed(1)],['扣掉 A9o',+(100*callVsNine.share).toFixed(1)]
    ]}},
    {title:'如果是 BB 先推，還有哪一筆能賺？',paragraphs:[
      '這次 BTN 補 13bb 爭 31.5bb。以籌碼算需要約 41% 勝率，A9o 對這段約有 45%。可是跟輸只剩 5bb，蓋牌還有 18bb。進一步考慮獎金，跟注的 EV 比蓋牌低約 0.42 個解庫單位。',
      '同樣有一張 A，AJo 在這裡會接，A9o 卻要放棄。對上 BB 拿來推的 ATo，AJo 能壓制它，A9o 反而被它壓制。對方已經推了，踢腳能多贏哪些牌尤其重要。'
    ]}
  ],
  transfer:'面對 4.5bb 的 3bet，如果 BTN 拿 AA，還會希望 BB 把 K5o 蓋掉嗎？',
  resolution:'AA 全部平跟。補完 2.5bb 後底池有 10.5bb，BB 也只剩 10.5bb。就算現在沒有推，翻後一個底池大小的下注也能打光，還能把 K5o 這些牌留在裡面。',
  rule:'遇到小 3bet，分別看對方會蓋的牌、接推的牌，以及自己平跟的價值。對手已經全下，就直接比較跟贏、跟輸和蓋牌各自的獎金期望。'
};

const coVsJam='ai30-CO-sq-jam',btnVsJam='ai30-BTN-sq-jam';
const squeeze={
  topic:'icm_squeeze',id:'core-icm-squeeze',title:'開池後多一家跟注，怎麼挑擠壓的牌？',
  aim:'從兩家接推的範圍，判斷哪些牌適合直接全下',
  tags:[...tags,'Squeeze','CO','BTN','SB','BB'],focus:'JTs',
  nodeIds:[sbVsTwo,sbVsCo,buttonVsCo,coVsJam,btnVsJam,'ai30-CO-sq',bbVsTwo],
  intro:'千人賽剩 152 人，CO 有 24bb，開到 2bb。你在 SB 有 36bb，後面 BB 有 34bb。先看 32bb 的 BTN 蓋牌，再把他的動作換成平跟。',
  question:'多一家平跟，SB 怎麼調整再加注的尺寸？',
  feedback:'BTN 跟進來，一方面讓底池多了 2bb，另一方面也多了一家可能接推的對手。看小盲怎麼取捨，得把小加注和全下分開。',
  sections:[
    {title:'小加注從 5bb 換到 7bb，直接推都要到 34bb',paragraphs:[
      'BTN 蓋掉，SB 能加到 5bb。BTN 跟注，SB 的小尺寸換成 7bb。兩條路也都能直接推到 34bb，因為 BB 是剩下三家裡最深的。若最後只有 CO 接，SB 最多只會輸 24bb。換成 BB 接，輸了卻只剩 2bb。',
      'SB 拿 A9o，原本幾乎都加到 5bb，現在幾乎全蓋。JTs 則從全部平跟，變成幾乎全部直接推。要理解這個交換，得先看 BTN 多放進來的 2bb 代表哪些牌。'
    ],chart:{label:'SB 全範圍再加注，拆開看兩種尺寸',unit:'%',rows:[
      ['BTN 蓋 · 小',pct(sbVsCo,smallRaise)],['BTN 跟 · 小',pct(sbVsTwo,smallRaise)],
      ['BTN 蓋 · 推',pct(sbVsCo,jam)],['BTN 跟 · 推',pct(sbVsTwo,jam)]
    ]}},
    {title:'先看 BTN 拿什麼牌平跟，再看他拿什麼牌接推',paragraphs:[
      '前面學過，BTN 在這桌只用約 2.4% 的起手牌平跟，AJs 就在裡面。只挑 BTN 平跟的範圍來比，假設一路單挑攤牌，A9o 估計約有 40% 勝率，JTs 還略低一點。光看這一層，解釋不了為什麼 JTs 更想推。',
      '現在讓 SB 推到 34bb。假設 BB 和 CO 都蓋掉，BTN 的 AJs 也會蓋，AQs 卻會接。A9o 遇到 AQs，中了 A 常常輸踢腳。JTs 還有兩張不同的點數能靠一對反超，也有成順的機會。'
    ]},
    {title:'分別看被哪一家接，順序就反過來了',paragraphs:[
      '假設 BB 蓋掉，先看 CO 會拿哪些牌接推。再看 CO 也蓋掉，輪到 BTN 時，哪些牌還會留下來。分別對這兩段估算，兩次都是 JTs 被跟時的勝率比較高。手裡的 J 和 T 也把對手能拿到的 JJ、TT 各從六組減為三組。',
      '這裡用單挑模擬，扣掉已知底牌，再依各手走到這裡、又接推的組合數加權。部分頻率有取整，也沒還原其他人的蓋牌。看 CO 接的那一組時，BTN 仍有機會跟進。兩組估計各自用來看牌力，不能加起來當作整手牌的勝率。',
      '還有一條路。SB 只加到 7bb，BB 蓋，CO 拿 99 幾乎都推回來。若 SB 一開始就推，CO 拿 99 只接約六成。兩種尺寸讓同一手牌有了不同選擇，拿去做小 3bet 前，要先想好被推怎麼辦。'
    ],chart:{label:'SB 直接推，分別對兩家接推範圍的估計攤牌勝率',unit:'%',rows:[
      ['A9o 對 CO',equity(coVsJam,'A9o','C')],['JTs 對 CO',equity(coVsJam,'JTs','C')],
      ['A9o 對 BTN',equity(btnVsJam,'A9o','C')],['JTs 對 BTN',equity(btnVsJam,'JTs','C')]
    ]}}
  ],
  transfer:'如果 SB 也蓋了，換成 BB 拿 A9o。面對 CO 開池加 BTN 平跟，還是要蓋嗎？',
  resolution:'BB 跟注只要再補 1bb，而且一定能看到翻牌。解裡 A9o 約四分之三平跟，其餘多半加到 7.5bb。這個位置的跟注條件比 SB 好得多。',
  rule:'多一家平跟，先看能直接拿走多少，再分開看每一家接推的範圍。對方願意平跟的牌，和願意拿整場比賽跟你打光的牌，可以差很多。'
};

const afterLimp='ai30-limp-iso',afterRaise='ai30-raise-3bet';
const blinds={
  topic:'icm_bvb_preflop',id:'core-icm-bvb-preflop',title:'泡沫期盲注戰，從補盲和加注往下想',
  aim:'把兩盲的第一步和遇到反擊後的打法串起來',
  tags:[...tags,'BvB','SB','BB','Limp'],focus:'A5s',
  nodeIds:[sb,limp,raise,afterLimp,afterRaise],
  intro:'千人賽剩 152 人。前面都蓋到 SB，你有 36bb，BB 有 34bb。只有一個對手，還比你短。拿到 A5s，想好要補盲還是加注之前，先想想如果 BB 再加，你會怎麼做？',
  question:'小盲的補盲範圍裡，為什麼還要留 AA？',
  feedback:'拿 AA 先補半個盲注，看起來少收了一筆，卻把第一次加注的機會交給了大盲。要看懂這個安排，得一起看大盲多常加注，以及小盲能用哪些牌接著打。',
  sections:[
    {title:'只比對手多 2bb，能承受多大的底池？',paragraphs:[
      '這桌 SB 輸掉一個全下，雖然還沒出局，卻只剩 2bb。第一步補盲只要再放半個盲，就有機會看翻牌。加到 4bb 則要再放 3.5bb，若遇到反擊才放棄，兩條路差了整整 3bb。',
      '面對 SB 補盲，BB 約六成三直接過牌，剩下的牌加到 3bb。SB 就算拿 AA 先補盲，仍有機會讓 BB 主動把底池做大。假設 SB 把強牌全放進加注，BB 再遇到補盲，也就比較不用擔心被強牌反加。',
      'AA 跟 KK 看起來分配得很不一樣，但各自補盲和加到 4bb 的 EV 都差不到 0.001 個解庫單位。實戰先記得補盲範圍裡要留強牌就好。'
    ],chart:{label:'前面都蓋到 SB，先補盲的比例',unit:'%',rows:[
      ['所有牌',pct(sb,call)],['AA',pct(sb,call,'AA')],['KK',pct(sb,call,'KK')]
    ]}},
    {title:'坐在 BB 拿 A5s，先看 SB 選哪個尺寸',paragraphs:[
      'SB 補盲，BB 已經能免費看翻牌，仍會拿 A5s 加到 3bb。SB 拿 96o 補盲，面對這個加注會蓋，拿 K5o 卻幾乎都跟。加注既能讓兩張活牌放棄，也能留下中了一對 5 會輸踢腳的牌。',
      '換成 SB 直接開到 4bb，BB 的 A5s 卻全部平跟。補 3bb 就能帶著位置和做最大同花的機會看翻牌。若再加到 9bb，遇到 SB 推回來，原本便宜看牌的機會就不見了。'
    ]},
    {title:'同樣是 SB 拿 A5s，為什麼有時跟、有時再推？',paragraphs:[
      'A5s 一共四組，約四分之三先補盲，另外四分之一加到 4bb。先看補盲那約三組。遇到 BB 加到 3bb，SB 拿 A5s 全部跟注。輪到拿 AA 補盲的那一段，則全部再加到 10.5bb。',
      '再看一開始加到 4bb 的那約一組 A5s。碰到 BB 3bet 到 9bb，SB 反而幾乎全部推到 34bb。這時底池已有 14bb，拿 A 能少碰到幾組 AA、AK，對手蓋掉時拿走的籌碼也多得多。',
      '所以「A5s 幾乎全推」得加上兩個條件。SB 要先加到 4bb，BB 還得選擇加到 9bb。把前面兩個動作拿掉，這句話就完全不能用了。'
    ],chart:{label:'只算 SB 自己的第一步，四組 A5s 怎麼分？',unit:' 組',rows:[
      ['先補盲',+nodes[afterLimp].hands.A5s.reach.toFixed(2)],['先加注',+nodes[afterRaise].hands.A5s.reach.toFixed(2)]
    ]}}
  ],
  transfer:'SB 先加到 4bb，BB 再加到 9bb。這次如果 SB 拿 AA，也跟 A5s 一起推嗎？',
  resolution:'AA 沒有直接推，約一半跟注，其餘加到 18bb。翻前怎麼分配強牌，決定了各條路上有哪些牌能一起看到翻牌。下一步研究翻後，先把兩家各自留下的牌找出來。',
  rule:'盲注戰要把第一步和後續反擊連起來看。同樣一手牌從補盲走進來，和先加注再遇到 3bet，底池大小與雙方範圍都不同。'
};

export const icmCourse=[rfi,shortRfi,open,bigBlind,threebet,squeeze,blinds];
