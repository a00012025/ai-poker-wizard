import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const near=['k10204','k11996','k11969'];
const stages=['180 人','160 人','152 人'];
const btn=near.map(k=>k+'-BTN');
const spend=near.map(k=>k+'-BB-BTN');
const pushes=near.map(k=>k+'-BTN-BB3-jam');
const isos=near.map(k=>k+'-BTN-BB3');

export const buttonCover={
  nodeIds:['k11969-BTN'],focus:'K5o',holding:'Ks5d',
  id:'ko-button-coverage',unit,sources:['ko-bubble-open','ko-final-open','@late-prize-ace-nine','endgame-table-button-seven'],
  title:'BTN 20bb 能淘汰兩盲，泡沫前、進圈後和決賽桌怎麼開池？',
  intro:'千人 PKO，BTN 有 20bb，身後 SB 10bb、BB 15bb。棄牌到 BTN，兩盲的賞金都有機會拿。剩 152 人，BTN 願意玩約 66% 的牌。進圈後剩 100 人，卻只玩約 45%。籌碼一樣，為什麼少開這麼多？',
  sections:[
    {title:'先把「比上個階段寬」和「比一般賽寬」分開',paragraphs:[
      '剩 180 人，BTN 約 30% 開到 2bb、17% 推到 15bb。剩 160 人，最小加注升到 35%，全下約 18%。到 152 人，最小加注約 43%，全下約 23%。越接近泡沫，兩種尺寸都增加。',
      '反過來看身後的 10bb 小盲。輪到 SB 先入池時，連 limp 一起算，這三次從約 59% 降到 41%。同一桌上，BTN 可以把兩家打到出局，SB 卻只能跟更深的 BB 打。越到泡沫，主動爭盲的條件越不一樣。',
      '固定同一桌碼量，剩 180 人時，BTN 在 PKO 約 47% 入池，一般賽約 45%。剩 152 人時，PKO 開到約 66%，一般賽卻開到約 76%。看到 PKO 比前一階段更寬，還不能說它一定比一般賽寬。',
      '例如 K5o，剩 180 人只有約 13% 開到 2bb。剩 160 人、152 人都每次開到 2bb。剩 152 人這次，開到 2bb 比棄牌高約 0.026 獎金 EV，直接推卻低約 0.002。進圈剩 100 人，又只剩約 17% 開到 2bb。',
    ],range:{label:'BTN 身後是 10bb 和 15bb，接近泡沫時怎麼開？',ids:btn,labels:stages,hand:'K5o',after:0},
    comparison:rates('BTN 先入池，兩種開池尺寸各占多少？',btn,stages,
      [['最小加注','R2'],['推到 15bb','jam'],['棄牌','F']],'兩盲都比 BTN 短，BTN 最多投入 15bb。直接推和最小加注是不同的範圍。',1)},
    {title:'能拿賞金時，哪些牌值得先給對手加注的機會？',paragraphs:[
      '看剩 152 人的範圍圖。22、44、T9s 都直接推。88、QQ、A9s、KJs 都先開到 2bb。這幾手牌要分開想。小對子希望打掉兩張可能反超的高牌，較大的對子則更願意遇到 BB 先推。',
      '換決賽桌，BTN 的整體入池率在一般賽約 43%，PKO 約 45%。一般賽直接推約 25%，PKO 卻只推 17%。66 和 99 在一般賽各自只有約半組開到 2bb，PKO 兩手都接近六組用最小加注。',
      'BB 推到 15bb，BTN 還要補 13bb。PKO 的 66 跟注比棄牌多約 0.68 獎金 EV，99 多約 1.65。看 BB 的 22、33 和 44，面對 2bb 都有超過 99% 直接推。BTN 拿 66 或 99 先開到 2bb，就有機會讓這些較小的對子主動打光。換成 76s，遇到同一個全下，跟注卻低約 0.71。',
    ],range:{label:'決賽桌同樣兩盲較短，對照一般賽和 PKO 的 BTN',ids:['t17636-BTN','k17128-BTN'],labels:['一般賽','PKO'],hand:'66',after:0},
    chart:evidence('ko-final-open',3,'PKO 決賽桌，BTN 開到 2bb 再跟注 BB 全下，相對棄牌的獎金 EV','只看真的先開到 2bb 的牌。這次 BTN 贏了能淘汰 BB，輸了還有 5bb。',1)},
    {title:'進圈後，別把兩種全下的 A9s 算兩次',paragraphs:[
      '剩 100 人和 50 人，BTN 直接推的比例都約 26%。A9s 卻從幾乎不直接推，變成約 59% 直接推。A5s 則從約 96% 推降到約 64%。',
      '再看 BTN 開到 2bb，SB 棄牌，BB 加到 5bb 的情況。剩 100 人，BTN 的 A9s 幾乎每次推回去。剩 50 人，也約 97% 推。這時四組 A9s 已經有約 2.34 組在前面直接推了，就算剩下的牌全部開到 2bb，也只剩約 1.66 組能遇到這個 5bb。',
      '換成 K8o，兩次十二組都開到 2bb。BB 加到 5bb，K8o 的平跟從約 38% 降到 1%，但剩 100 人跟與棄牌只差約 0.0002。76s 兩次一旦開到 2bb，遇到 5bb 都幾乎每次再跟。中 K 的踢腳問題和同花連張的翻後機會要分開看。',
    ],range:{label:'BTN 開到 2bb，面對 BB 加到 5bb',ids:['k10233-BTN-BB3','k9828-BTN-BB3'],labels:['100 人','50 人'],hand:'A9s',after:0}},
    {title:'口袋對是先推，還是等大盲來推？',explains:['late-prize-deuces'],paragraphs:[
      '先看進圈後。BTN 開到 2bb，剩 100 人時 BB 拿 22 每次推 15bb，剩 50 人只推約 47%。後者推比平跟只多約 0.0009 獎金 EV。換成 BTN 直接推，BB 的 22 兩次都棄牌。',
      '最後三桌和兩桌，BB 面對 BTN 直接推，22 都棄牌。可是 BTN 只開到 2bb，BB 的 22 兩次都幾乎每次反推。當 BB 自己推，可以打掉 BTN 的 K8o 和 Q9o。輪到 BB 跟注，這個好處就沒有了。',
      '33 在最後三桌面對 BTN 全下每次跟，到了最後兩桌只跟約 43%。同樣的牌面對 2bb，兩次卻都每次反推。BTN 拿大對子，很希望 33 先把 15bb 推進來。若自己直接推，原本願意打光的 33 就有一部分會棄牌。',
      '還要記得 20bb 能淘汰兩盲，是這張桌子的特性。換成 BTN 有 32bb，身後 36bb、34bb，籌碼更多，兩份賞金卻都拿不到。剩 750 人時，前一桌 BTN 的入池率在 PKO 較高，和一般賽相差約 18%。到了後一桌，反而是一般賽高約 5%。',
    ],range:{label:'最後兩桌，BB 拿 33，面對兩種開池尺寸',ids:['k12471-BB-BTN','k12471-BB-BTN-jam'],labels:['BTN 開到 2bb','BTN 推到 15bb'],hand:'33',after:2},
    chart:evidence('late-prize-deuces',0,'BTN 開到 2bb，BB 直接推 15bb 的頻率','剩 50 人時，22 和 33 的全下頻率差了多少？',0)},
  ],
  rule:'先畫出身後誰能淘汰誰，再把 BTN 的直接全下、開池遇到反推願意跟、開池遇到反推會棄三段分開。對手一手 33 遇到你全下可能棄牌，看到 2bb 卻會自己推，這個差別會改變你想用的尺寸。',
};

export const bubbleReturn={
  nodeIds:['k11996-BB-BTN'],focus:'JTs',holding:'JsTs',
  id:'bubble-hunt-jacks',unit,sources:['bubble-hunt-king-eight','bubble-hunt-king-jack','early-prize-queens-again',
    'endgame-table-button-ten','endgame-table-button-eight','final-reply-third-six','final-reply-button-three'],
  title:'泡沫期 BTN 開到 2bb，15bb 大盲的兩種 3bet 要怎麼防守？',
  intro:'千人 PKO，BTN 20bb 開到 2bb，SB 10bb 棄牌，BB 15bb。剩 160 人，BB 拿 JTs 幾乎每次推。距離錢圈更近、只剩 152 人，BB 卻改推 A9s。BTN 自己拿 KJs 可以跟注全下，拿 KJo 卻不行。這幾個決定要一起看，才能理解全下在打掉哪些牌。',
  sections:[
    {title:'大盲遇到的是哪一段 BTN？',explains:['endgame-table-button-ten'],paragraphs:[
      '從剩 180 人到 152 人，BTN 的最小加注從約 30% 增到 43%。不要把直接推的手牌也加進來。三次 K8o、88、QQ、A9s 都開到 2bb，22、44 和 T9s 卻都先推了。',
      '這對 BB 拿小對子很重要。自己推，BTN 不能拿已經 open jam 的 22 再跟一次。另一方面，BTN 的 KJo 開到 2bb 從不到三組增加到約 8.3 組。這些多出來的牌，會在 BB 推滿時棄牌。',
      'BB 拿 JTs 推，能打掉同樣中 J 時會贏自己的 KJo。換成 A9s，面對 KJo 連 A high 都有機會贏。從剩 160 人到 152 人，KJo 增加了，JTs 卻從推比跟多約 0.012，變成推比跟少約 0.019 獎金 EV。A9s 剛好相反，從推比跟少約 0.012 變成多約 0.007。光靠能打掉 KJo，還解釋不了這個變化。',
      '把剛才 BTN 拿來先推的 T9s 換到大盲，看最後三桌和兩桌。BTN 仍有 20bb，開到 2bb，大盲 15bb 從不推 T9s 變成幾乎每次都推。兩個階段都能打掉 K8o 和 Q9o，兩次推比平跟卻從少約 0.027 變成多約 0.009 獎金 EV。拿得出兩手想打掉的牌，還是得把整段範圍和平跟的收益算回來。',
    ],range:{label:'已經看到 BTN 開 2bb，BB 的 JTs 和 A9s 怎麼打？',ids:spend,labels:stages,hand:'JTs',after:0},
    comparison:rates('面對 BTN 最小加注，BB 推 15bb 的頻率',spend,stages,
      ['A9s','JTs','T9s'].map(h=>[h,'jam',h]),'剩 160 人到 152 人，兩手同花連張幾乎同時停止全下。',1)},
    {title:'KJs 每次跟，KJo 每次棄，差在哪裡？',paragraphs:[
      'BTN 已經開到 2bb，BB 推到 15bb。這時 BTN 還要補 13bb，最後底池 31.5bb。BTN 贏了能領走 BB 的賞金，輸了仍有 5bb。',
      '這三次，BTN 原本開到 2bb 的 KJs 全部跟，KJo 幾乎全部棄牌。QJs 也全部跟。拿 KJs 和 KJo 對照，兩張點數一樣，前者還能用兩張底牌做成同花。對上 JTs 時，兩手都有踢腳優勢，真正麻煩的是 BB 的 Ax、對子和較大的 Kx。',
      '剩 152 人，KJs 跟注比棄牌高約 0.14 獎金 EV，KJo 低約 0.22。QJs 也比棄牌高約 0.16。JTs 能打掉 KJo，卻仍會被 KJs、QJs 跟注。這兩手都能壓制 JTs，對上 A9s 卻得設法反超。下次判斷一手牌要不要推，除了想打掉哪些大牌，也把同花版本留下來算一次。',
    ],range:{label:'BB 先推滿，BTN 的跟注範圍',ids:pushes,labels:stages,hand:'KJo',after:0},
    chart:evidence('bubble-hunt-king-jack',3,'BTN 遇到 BB 推 15bb，跟注相對於棄牌的獎金 EV','KJo 先開池的組數增加了，跟注全下的組數仍接近零。',1)},
    {title:'只加到 4.5bb 或 5bb，怎麼反而是 5bb 更敢推回去？',paragraphs:[
      'BB 加到 4.5bb，BTN 拿 K8o 只要補 2.5bb。剩 160 人，原解幾乎每次都棄牌。剩 152 人，BB 加到 5bb，K8o 卻只有不到 1% 棄牌，約 60% 推到 15bb。',
      '這裡至少有兩個變化。前者 BB 的 QQ 只約三成加到 4.5bb，K5o 約四成。後者 QQ 都加到 5bb，K5o 幾乎消失。另一方面，BTN 能淘汰 BB，最後的跟注壓力仍然在 BB。不能把 K8o 改推單獨歸因於多出的 0.5bb。',
      '再看剩 180 人，BB 同樣加到 5bb，BTN 的 K8o 卻每次棄牌。到了剩 152 人，K8o 平跟和推都比棄牌多約 0.018 獎金 EV，兩者只差約 0.0002，可能有收斂誤差。優先記的是 K8o 開始能防守，至於推或跟，沒有必要固定用六成反推。',
    ],range:{label:'BTN 面對 BB 尚未全下的 3bet',ids:isos,labels:['180 人 5bb','160 人 4.5bb','152 人 5bb'],hand:'K8o',after:0}},
    {title:'BTN 拿 K8o 推回去，大盲願意放掉哪些牌？',paragraphs:[
      '剩 152 人，BB 加到 5bb，BTN 推到 15bb。BB 再補 10bb 就能爭 31.5bb，仍有約 55% 棄牌。這是對整段反推範圍的回應，還沒特別扣掉 BTN 的 K 和 8。',
      '看這次真的有加到 5bb 的牌。A6o 約 5.6 組、K3o 約 9.2 組，遇到全下都棄。打掉 A6o 能讓領先的 A high 放棄底池。打掉 K3o，卻少了一手翻牌中 K 時能向它拿價值的牌。',
      '再看願意跟的 QQ 和 AK，K8o 兩邊都落後。全下有機會打掉 A6o，平跟則能把 K3o 留下來，兩個選項各有好處。回頭看兩者幾乎打平的 EV，實戰先判斷對手會不會用這些牌加到 5bb。',
    ],range:{label:'BB 已加到 5bb，BTN 推 15bb 後還能拿什麼跟？',ids:['course-pko-bb-btn-15'],labels:['BB 要補 10bb'],hand:'A6o',after:0}},
    {title:'強牌反推變少，先看前面剩下多少組',explains:['endgame-table-button-eight','early-prize-queens-again'],
      paragraphs:[
      '比賽前半段，剩 750 人時，BTN 的 QQ 遇到 BB 加到 5bb 幾乎每次推。剩 500 人時，這次只推約 1.5%。BB 的 AA 加到 5bb 其實從約 83% 降到 73%，沒有變得更常這樣打。',
      '真正的大差別是 BTN 最初的尺寸。剩 750 人，QQ 只有約 0.32 組開到 2bb，另一次有完整六組。前者看似很常推，實際發生的機會很少。最後兩桌的 88 就不同，六組都先開到 2bb，BB 加到 4.5bb 後約 86% 再推。',
    ],chart:evidence('early-prize-queens-again',1,'BTN 的 QQ 和 AQs，第一次只開到 2bb 的組數','先從實際開池的組合判斷，才知道回推的頻率適用於多少手牌。')},
    {title:'小盲沒有棄牌，這次輪到他先推 10bb',paragraphs:[
      '換到決賽桌。SB 推 10bb，BB 還有 15bb。拿 66，面對 UTG 開池後的 SB 全下，BB 不再推。改成 CO 或 BTN 開池，BB 卻每次推到 15bb。',
      '只看 66 對 SB 的全下範圍，三次估計是 44%、49%、54% equity。開池者不同，SB 也在挑不同的牌。BB 還要面對原開池者，不能只算自己能不能淘汰 SB。',
      '回到 BTN，若 BB 已棄牌，自己補 8bb 就能跟 SB 全下。拿 A3o 跟比棄牌高約 0.13 獎金 EV。但十二組裡，約 64% 一開始就直接推到 15bb，實際先開到 2bb 再跟注的約 4.26 組。',
    ],range:{label:'決賽桌，SB 推 10bb，BB 面對不同的原開池者',ids:['UTG','CO','BTN'].map(p=>'cold-17128-'+p+'-BB'),labels:['UTG','CO','BTN'],hand:'66',after:0}},
  ],
  rule:'對手直接推到 15bb，就看跟注價格、勝率和賞金。只加到 4.5bb 或 5bb，還能考慮反推打掉哪些牌。把已經 open jam 的組合先扣掉，再比較同一手牌遇到兩種 3bet 的打法。',
};
