import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const events=['一般賽','PKO'];
const buttons=['ai30-BTN','cold-11943-CO-BTN'];
const confront=p=>['cold-11617-cold-'+p,'cold-11943-cold-'+p];
const calls=[
  'pair-cold-11943-cold-CO-BTN-R24',
  'pair-cold-11943-cold-SB-BTN-R34-F-F',
  'pair-cold-11943-cold-BB-BTN-R32-F',
];
const owners=['CO 24bb','SB 36bb','BB 34bb'];

export const coldFour={
  nodeIds:['cold-11943-cold-SB'],focus:'QJs',holding:'QsJs',
  id:'pko-cold-jack',unit,sources:['pko-cold-five','pko-cold-return','pko-cold-denial','third-pko-nines','third-pko-jacks'],
  title:'CO 開池、BTN 加到 4.5bb，盲位冷 4b 想讓哪些牌棄牌？',
  intro:'千人賽剩 152 人，CO 24bb 開到 2bb，BTN 有 32bb。一般賽和 PKO，BTN 都有約 13% 加到 4.5bb。SB 有 36bb，拿 QJs，面對一般賽的 13% 每次棄牌，面對 PKO 的 13% 卻有約 97% 推到 34bb。要理解這個全下，第一步是把 BTN 的兩個 13% 分開。',
  sections:[
    {title:'BTN 先拿哪些牌加到 4.5bb？',paragraphs:[
      '在一般賽，A2s 每次加，Q9s、JTs 都不加，88 也幾乎不加。PKO 的 A2s 降到約四分之一，Q9s 卻幾乎每次加，88、JTs 都有四成多。',
      '固定 SB 拿 Q♠️J♠️。扣掉底牌後，BTN 拿 77 到 TT 加到 4.5bb 的組數，從約 7.9 組變成 15.6 組。A2 到 A5 卻從約 21.7 組降到 11.5 組。對 QJs 來說，原本有些讓自己落後的 A high 換成較小的對子，也多了自己能壓制的 Q9s 和 JTs。',
      'SB 拿 QJs 對上 BTN 的 88，Q 或 J 都可能讓 QJs 反超。對上 Q9s，兩家同時中 Q，QJs 能靠踢腳拿價值。遇到 AQo，就輪到 QJs 擔心中 Q 之後多跟注一兩次。只看 BTN 的 3bet 率，分不出這三種情況。',
    ],range:{label:'CO 開到 2bb，BTN 的 4.5bb 來自哪些手牌？',ids:buttons,labels:events,hand:'Q9s',after:0},
    comparison:rates('BTN 加到 4.5bb 的頻率',buttons,events,
      [['全範圍','R4.5'],...['A2s','Q9s','JTs','88','99'].map(h=>[h,'R4.5',h])],'兩桌整體都約 13%。一手同花只有四組，一手口袋對有六組，交換的組數要一起看。',1)},
    {title:'SB 推 34bb，要讓哪些更好的牌棄牌？',paragraphs:[
      'SB 這時還要過 BB、CO、BTN。36bb 比三家都多，有機會淘汰任何一人。不過面對三家，自己被跟注時的牌力仍然重要。拿 QJs 推，QJo 和 JTs 卻都不推，光是能拿賞金解釋不了這個差別。',
      '先看 BB 和 CO 都棄牌、只剩 BTN 回應的情況。SB 拿 QJs，BTN 加到 4.5bb 的 AQo 約有 6.8 組棄牌，約 1.8 組跟。77 到 TT 卻有約 11.2 組會跟。全下能打掉部分壓制 QJs 的 AQo。至於願意跟注的 77 到 TT，QJs 還有兩張高牌可以反超。',
      '再對照 QJo。兩手讓 BTN 棄牌的比例都接近 67%。真被 BTN 跟，QJs 估計有 33.5% equity，QJo 只有約 29.8%。同樣能擋住部分 QQ、JJ，差在打光以後還剩多少勝率。',
    ],range:{label:'CO 開、BTN 3bet，SB 第一次投入籌碼時怎麼選？',ids:confront('SB'),labels:events,hand:'QJs',after:0},
    chart:evidence('pko-cold-jack',5,'SB 拿 QJs，加到 9bb 或推到 34bb 相對棄牌的獎金 EV','34bb 是身後 BB 的籌碼上限。CO 只有 24bb，BTN 只有 32bb，沒有其他人跟時，多出的部分會退還。',1)},
    {title:'SB 棄牌，輪到 BB，A5s 和 AQo 的位置互換',paragraphs:[
      'BB 有 34bb，這時最多推到 BTN 的 32bb。一般賽 A5s 幾乎每次推，AQo 都加到 9bb。PKO 的 A5s 約 95% 加到 9bb，AQo 卻約 89% 直接推。',
      '兩手都有 A。扣掉底牌後，在這次 PKO 裡，估計 CO、BTN 至少一家有 QQ 以上或 AK 的機率，分別約 26%、25%。相差不大。更有意思的是對上 BTN 的 77 到 TT，A5s 只有一張高牌，AQo 卻有兩張。',
      'BB 推 32bb、CO 棄牌後，BTN 的 AT、AJ 都棄牌。原本加到 4.5bb 的 77、88 也幾乎都棄，99 和 TT 卻幾乎每次跟。只看 77 到 TT 裡實際跟注的組合，AQo 估計有 44% equity，A5s 只有約 33%。實戰要先避免的是拿 A5s 一律全下，這一手推比加到 9bb 低約 0.054 獎金 EV。',
    ],range:{label:'SB 棄牌，BB 面對 BTN 的 4.5bb',ids:confront('BB'),labels:events,hand:'A5s',after:0}},
    {title:'兩盲都棄牌，換 CO 拿 QJs，為什麼不想再推？',paragraphs:[
      'CO 已經開到 2bb。面對 4.5bb，再補 2.5bb 就能看翻牌，跟注後底池 11.5bb，有效後手 19.5bb。剛才 SB 有機會淘汰三家，CO 現在跟 BTN 打光，贏了卻拿不到賞金。',
      '一般賽裡，CO 的 QJs 約 77% 推，AJs 卻每次平跟。比較 BTN 會棄掉的那一段，QJs 對它們估計只有 42% equity，AJs 則有 67%。QJs 比較需要直接打掉原本領先自己的牌。AJs 更願意讓被壓制的牌繼續。',
      '到了 PKO，CO 的 QJs 幾乎每次跟，KQo、A9s 和 55 的平跟組數也一起增加。QJs 推比跟少約 0.015，AQo 推卻多約 0.166。面對同樣的 4.5bb，第一次進池的盲位和已經開池的 CO，能用的價格和賞金條件完全不同。',
    ],range:{label:'兩盲都棄牌，CO 面對 BTN 的 4.5bb',ids:confront('CO'),labels:events,hand:'QJs',after:0},
    chart:evidence('pko-cold-return',2,'CO 開到 2bb，再跟到 4.5bb 的加權組數','同花牌最多四組，口袋對六組，不同花十二組。PKO 多了好幾類願意平跟的牌。',1)},
    {title:'SB 只剩 10bb，連 JJ 都不能推？',paragraphs:[
      '還是剩 152 人，CO 開到 2bb，BTN 加到 4.5bb。換一桌，CO 有 40bb、BTN 20bb、SB 10bb、BB 15bb。這次 SB 連最短的對手都淘汰不了。看原解，SB 的 JJ 在一般賽幾乎每次都推，到了 PKO 卻全部棄牌。',
      '先看 BTN 的 TT 和 A9o。扣掉小盲手上的兩張 J，一般賽這兩手合計還有將近 18 組加到 4.5bb。到了 PKO，大多直接推滿 20bb，只留下約 1.2 組。QQ 以上雖然也少了一些，在這個尺寸的占比卻從約 15% 變成 28%。',
      '再把 JJ 換到 BB。SB 棄牌後，BB 的 JJ 在 PKO 每次都推。BB 能推到 15bb，CO 棄牌後，BTN 要補 10.5bb。剛才 SB 推到 10bb，另外兩家棄牌，BTN 只要補 5.5bb。兩個盲位同樣拿不到賞金，大盲卻少了一家要過，還能讓 BTN 多補 5bb 才能跟注。',
    ],range:{label:'同一張短碼桌，BTN 加到 4.5bb 後，換兩個盲位拿 JJ',ids:['cold-11601-cold-SB','cold-11969-cold-SB','cold-11969-cold-BB'],labels:['一般賽 SB','PKO SB','PKO BB'],hand:'JJ',after:0},
    chart:evidence('third-pko-jacks',1,'SB 拿 JJ，BTN 加到 4.5bb 的牌裡，有多少是大對子？','先扣掉小盲的兩張 J。TT 和 A9o 正好是 JJ 在這個尺寸裡希望遇到的牌。',1)},
    {title:'如果改成 BTN 平跟、SB squeeze，原本的 4bet 還適用嗎？',paragraphs:[
      '回到 SB 36bb、BB 34bb 的第一桌。CO 同樣開到 2bb，BTN 平跟，SB 加到 7bb。BB 面前已經有 13bb，要面對的最後一個加注者也換成 SB。一般賽的 BB 拿 A5s 約 94% 推、99 幾乎不推。PKO 的 A5s 只約 2% 推，99 約 90% 推。',
      'BB 拿 99，扣牌後，SB 用 TT、JJ 加到 7bb 的牌從一般賽約 4.9 組降到 PKO 約 0.26 組，22 到 88 卻從 0.34 組增加到 5.06 組。這次更容易遇到被 99 壓制的對子。和剛才一樣，換掉加注者之後，先看最後一個尺寸裡哪些牌還在。',
    ],range:{label:'CO 開池、BTN 跟、SB 加到 7bb，BB 的 4bet',ids:['cold-11617-sq-BB','cold-11943-sq-BB'],labels:events,hand:'99',after:0}},
  ],
  rule:'遇到前面兩次加注，先看對手拿哪些中對子、弱 Ax 和同花牌 3bet。哪些會棄、哪些會跟？再看自己是第一次進池，還是已經投了 2bb、能便宜跟注。這兩個條件會讓同一手 QJs 選出不同打法。',
};

export const buttonCall={
  nodeIds:['pair-cold-11943-cold-CO-BTN-R24'],focus:'99',holding:'9c9d',
  id:'pko-cold-nines',unit,sources:['pko-cold-king-jack','pko-cold-big-queen','pko-cold-small-queen','pko-field-nine-kicker'],
  title:'BTN 已經 3bet，面對 CO 或兩盲全下，跟注下限怎麼抓？',
  intro:'千人賽剩 152 人，CO 24bb 開到 2bb，BTN 32bb 加到 4.5bb。接下來只有一家推，另外兩家棄牌。一般賽的 BTN 拿 99，只有面對 CO 才每次跟，偏偏對上 CO 的 equity 最低。換成 PKO，三次都會跟，卻只有遇到 CO 才能領賞金。',
  sections:[
    {title:'先把 34bb、32bb 和 24bb 換成自己真正要補的錢',paragraphs:[
      'CO 推 24bb，BTN 已經放了 4.5bb，再補 19.5bb，爭 50.5bb。贏了能拿 CO 的賞金，輸了還剩 8bb。換成 SB 推 34bb，BB 和 CO 都棄牌，超過 BTN 的 2bb 會退回去。BTN 補 27.5bb，爭 68bb。BB 推則是補 27.5bb 爭 67.5bb。',
      '面對兩盲，BTN 都可能出局，贏了都拿不到賞金。只看底池賠率，三次需要的 equity 都在 39% 到 41% 附近。再看一般賽發牌前的風險溢價。BTN 對 CO 只約 4.8%，對兩盲約 13.6%。這是看風險方向的參考，不能直接當成這次 4bet 之後精確的跟注門檻。',
      '一般賽 BTN 拿 99，對 CO 的全下估計約有 48% equity，對兩盲反而有 54% 左右。結果面對 CO 每次跟，對上 SB 只約 6% 跟，對 BB 幾乎都棄牌。跟輸後還能剩下多少，是這三次最重要的差別。',
    ],range:{label:'一般賽，BTN 加到 4.5bb 後，面對不同位置的全下',ids:['fu-11617-cold-BTN-R24','pair-cold-11617-cold-SB-BTN-R34-F-F','pair-cold-11617-cold-BB-BTN-R32-F'],labels:owners,hand:'99',after:2},
    chart:evidence('pko-cold-nines',1,'BTN 跟注全下，單看底池賠率所需的 equity','三次都是其他兩家已棄牌的單挑。尚未計入獎金級距和賞金。')},
    {title:'PKO 裡，對兩盲願意多跟哪些牌？',paragraphs:[
      '現在換成 PKO。面對兩盲推，BTN 的 99 約有 51% 到 52% equity，比一般賽稍低。原解裡兩次卻都幾乎每次跟，跟注比棄牌各多約 0.23 獎金 EV。',
      '換成 AQo。BB 推、CO 棄牌後，BTN 在一般賽拿 AQo 每次棄牌，PKO 約三成跟，跟注與棄牌的 EV 只差約 0.009。換成 AQs，PKO 每次跟，EV 已經高約 0.52。',
      'BB 仍比自己深，這些額外跟注不能用贏到 BB 的賞金解釋。比較的是兩種賽制，對方推牌的組成、留下來的籌碼值多少，以及後面爭取賞金的機會都會變。先確認 99、AQs 這兩手的差距，再把 AQo 留在邊緣。',
    ],range:{label:'PKO 的 BTN 先加到 4.5bb，最後只剩一家全下',ids:calls,labels:owners,hand:'99',after:0},
    chart:evidence('pko-cold-nines',6,'BTN 的 99 面對不同對手全下，跟注相對棄牌的獎金 EV','只有面對 CO，BTN 能淘汰對手。另兩次是 BTN 自己有出局風險。',1)},
    {title:'SB 連 QJs 都能推，KQs 怎麼還要棄牌？',explains:['pko-cold-small-queen'],paragraphs:[
      'PKO 的 SB 拿 QJs，面對 BTN 的 4.5bb，約 97% 直接推。BTN 拿 KQs 單挑這一手，約有 71% equity，AJs 也有約 70%。看見一次對手翻出 QJs，很容易覺得自己跟得太緊。',
      '但 QJs 最多四組，自己拿 KQs 還會擋掉一組。看 SB 真正推的整段牌，KQs 平均只剩約 44% equity，AJs 約 45%。它們跟注分別比棄牌少約 1.27 和 1.09 獎金 EV。到 AQs，勝率才提高到約 52%，跟注多約 0.61。',
      '這兩手牌也提醒你，上一個決定怎麼打，不能代替下一個決定。BTN 有約六成 KQs 先加到 4.5bb，但這些 KQs 遇到 SB 直接推都會棄牌。',
    ],range:{label:'PKO，SB 的推牌範圍和 BTN 最後的跟注範圍',ids:[confront('SB')[1],calls[1]],labels:['SB 對 4.5bb','BTN 對全下'],hand:'KQs',after:0},
    chart:evidence('pko-cold-small-queen',3,'BB、CO 已棄牌，BTN 跟注 SB 全下相對棄牌的獎金 EV','AQo 接近打平。KQs、AJs 雖然壓制 QJs，對上整個推牌範圍仍不足以跟注。',1)},
    {title:'還是 K 高同花，換 CO 推卻能跟到 KJs',paragraphs:[
      '兩盲都棄牌，CO 推 24bb。BTN 的 KJs 對一般賽的推牌估計約有 41.3% equity，對 PKO 只剩約 38.9%。因為 CO 拿 QJs、KTs 推的牌少了，55 到 77 也少了，AQo、AKo 卻還在。',
      '可是這次 BTN 能淘汰 CO。只算籌碼約需 38.6%，先忽略平分，把 CO 的賞金折算值 3.967bb 加進分母，門檻降到約 35.8%。原解裡 PKO 的 KJs 跟注多約 0.054 獎金 EV，KQs 多約 0.176，不同花的 KQo 跟注仍低約 0.41。',
      '「KJs 能跟」指的是原本有加到 4.5bb 的牌。實際上 BTN 拿 KJs 約九成先平跟 2bb，只有約 0.41 組會加注再跟注全下。把這 0.41 組當成四組去練，會把第一次 3bet 的範圍打得太寬。',
    ],range:{label:'兩盲棄牌，CO 先決定要不要推，BTN 再決定要不要跟',ids:[confront('CO')[1],calls[0]],labels:['CO 對 4.5bb','BTN 對 24bb'],hand:'KJs',after:0}},
    {title:'兩人交換長短，還是 4.5bb，這次要拿什麼 A 跟？',explains:['pko-field-nine-kicker'],paragraphs:[
      '換另一桌泡沫期 PKO，CO 有 40bb，BTN 只有 20bb。CO 最小加注，BTN 一樣加到 4.5bb，兩盲棄牌，CO 推到有效 20bb。BTN 再補 15.5bb，這次會被淘汰的換成 BTN。',
      'BTN 拿 A9s 和 A9o，扣牌後 CO 能推的組數幾乎一樣。但 A9s 約有 49.6% equity，A9o 約 46.9%。A9s 跟注多約 0.33 獎金 EV，A9o 跟注低約 0.11。兩手的 A 都能擋牌，到最後跟注時，同花多出來的 2.7% equity 讓一手能跟、另一手該棄。',
    ],chart:evidence('pko-field-nine-kicker',5,'BTN 20bb，先加到 4.5bb 再跟注全下，相對棄牌的獎金 EV','CO 有 40bb，BTN 贏了拿不到賞金。只比較這次補 15.5bb 的選擇。')},
  ],
  rule:'3bet 之前先把身後兩家的碼量看完。面對 4bet jam，先算自己跟輸還剩多少、能不能淘汰對手，再看整段推牌裡有幾組被自己壓制。不要用對手曾經推過的最弱一手，決定自己的跟注下限。',
};
