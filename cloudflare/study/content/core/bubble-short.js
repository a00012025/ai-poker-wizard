import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,five,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','非對稱','open jam','25% left','18%','16%','15.2%','BTN','BB','15bb','20bb'];
const co=five('far','CO'),button=five('far','BTN');
const btnCalls='fu-11601-CO-R20-BTN',sbCalls='fu-11601-CO-R20-SB';
const bbCalls='t11601-BB-CO-jam',bbAgainstCo='t11601-BB-CO';
const coCalls='fu-11601-CO-BB-R15';
const bbAgainstButton='t11601-BB-BTN',bbAgainstJam='t11601-BB-BTN-jam';
const btnAgainstJam='t11601-BTN-BB3-jam';

const deuces={
  topic:'icm_short_rfi',id:'core-bubble-deuces',title:'CO 40bb，22 什麼時候加到 20bb，什麼時候直接棄牌？',
  aim:'比較兩種開池尺寸能打掉哪些牌、被跟注時的勝率，以及讓弱牌平跟能多賺多少',
  tags:[...tags,'CO','SB','40bb','10bb'],focus:'22',holding:'2s2h',
  approachStudy:'approach/far/CO/152/22/jam/250',
  pressurePreset:{track:'far',remaining:152,hero:4,villain:5},
  nodeIds:[...co,btnCalls,sbCalls,bbCalls,bbAgainstCo,coCalls],
  focusByNode:{[coCalls]:'AJo',[btnCalls]:'88',[sbCalls]:'88',[bbCalls]:'88',[bbAgainstCo]:'A9o'},
  intro:'先看 Chip EV。8 人桌，棄牌到 CO，你拿 2♠️2❤️，有 40bb。後面 BTN 20bb、SB 10bb、BB 15bb。這手每次都開到 20bb，後面三家誰想跟都得打光。換成千人賽剩 250 人和剩 152 人時，22 還能這樣開嗎？',
  question:'如果三家都比自己短，為什麼不能每次拿到 22 都加到 20bb？',
  feedback:'先把開池範圍分成 2bb 跟 20bb。只算籌碼時，22、55、AJo 都常開到 20bb。剩 250 人，這三手都不這樣打了。到了 152 人，有兩手又回來了，另一手卻還是只開 2bb。',
  sections:[
    {title:'先算誰能贏走你那 20bb',paragraphs:[
      'CO 開到 20bb 就能讓身後所有人面臨全下。只剩 BTN 願意跟，CO 最多輸 20bb。如果 BTN 棄牌了，只剩小盲跟，CO 超過 10bb 的部分退回來。自己有 40bb，這手實際拿去冒險的籌碼還得看誰繼續。',
      '只看開到 20bb，一開始約有一成。剩 250 人和 180 人，連百分之一都不到。這時候是不是只剩好牌才敢先玩？把 2bb 的部分也加回去算一次。',
      '只算籌碼，兩種尺寸合計約 29.6%。剩 250 人，光是開到 2bb 就有 30%。這桌的第一個調整是保留後手，入池的牌甚至還多了一點。'
    ],chart:progression('CO 所有手牌中，直接開到 20bb 的比例',co,id=>rate(id,'R20'),
      '剩 18% 以前幾乎看不到這個尺寸。從 180 人走到 152 人，才又多了接近兩成的牌。','jam')},
    {title:'不加到 20bb 的時候，22 會開到 2bb 嗎？',paragraphs:[
      '剩 250 人，22 開到 2bb 比棄牌少 0.0376，加到 20bb 也比棄牌少 0.0259。兩條路都划不來。換成 55，兩種加注都比棄牌好，最後選了開到 2bb。這裡的 EV 都是同一份 ICM 解裡的獎金 EV 差。',
      '55 對兩張高牌也怕被追上，差別是碰到 22、33、44 時，已經是大幅領先的那一方。大盲只補 1bb 看翻牌，翻出 4、3、2，55 還有超對跟兩頭聽順。換成 22，只要沒中三條，翻牌就一定有比自己大的牌。',
      '那到了剩 160 人，22 又能加到 20bb，代表被跟注時變得很有勝算嗎？先把籌碼最多的對手拉出來看。'
    ],chart:progression('只發給 CO 一手 22，開到 20bb 的比例',co,id=>rate(id,'R20','22'),
      '剩 25% 時全部棄牌，剩 18% 還是幾乎全部棄牌。接著就每次都加到 20bb，中間沒有一個階段常開到 2bb。','jam')},
    {title:'最怕遇到的口袋對，現在有幾家會跟？',paragraphs:[
      '剩 152 人，CO 加到 20bb，BTN 只用約 7.8% 的牌跟注。77、88 全部棄牌，99 才跟。假設 BTN 棄牌，小盲拿 88 也只跟約 2%。最後輪到 BB，如果前兩家都放手，88 就每次都跟注。',
      '大盲已經放了 1bb，現在只要再放 14bb，就能爭取包含自己籌碼在內的 31.5bb。BTN 卻要投入 20bb，後面兩家還可以一起進來。三家都要承擔出局風險，價格跟後面的麻煩卻不一樣。',
      '把 BTN 單獨拿出來估算。移除 22 後，這手小對子對 BTN 跟注全下的牌約有 39.9% 勝率。對他放掉的牌約有 51.3%。直接讓兩張高牌棄牌，省下的常常是將近一半的底池權益。',
      '在剩 152 人的解裡，BTN 拿 66、77、88 全部棄牌。這三手合計十八組，攤牌都明顯領先 22，BTN 一跟又要打滿 20bb。遇到願意拿中對跟注全下的對手，CO 的 22 就值得優先重查，連同開到 2bb 遇到反擊時的 EV 一起比較。'
    ],chart:chart('剩 15.2%，CO 加到 20bb，其他人棄牌，拿 88 有多常跟注？',()=>[
      ['BTN 20bb',rate(btnCalls,'C','88')],['SB 10bb',rate(sbCalls,'C','88')],['BB 15bb',rate(bbCalls,'C','88')]],
      '三列各自從輪到該玩家時算起。不要把三家的跟注全下率相加，前面有人跟注了，後面看到的已經是另一個局面。','call')},
    {title:'AJo 被跟還有得打，為什麼要留著開池？',paragraphs:[
      '再固定成 BTN、SB 都棄牌，從 BB 的角度比較。面對 CO 開到 2bb，他會用 KJo、KTo、QJs 平跟，A9o 直接推回來。拿 AJo，看見這些反應有什麼好處？',
      'KJo 或 QJs 跟進來，兩家都中一對 J，AJo 有機會靠踢腳優勢向較弱的 Jx 拿價值。A9o 推回來，CO 的 AJo 也真的每次都跟注。直接開到 20bb，就拿不到 KJo 那一筆跟注了。',
      '換成 22，KJo 棄牌對你很有幫助。估算大盲跟注後的攤牌勝率，22 對開池的平跟範圍只有約五成，AJo 卻有六成四。把這些牌留下來的價值差很多。估算只移除自己的底牌，還沒計入翻後的下注。',
      '回頭驗算原解。CO 拿 22，加到 20bb 比開到 2bb 多 0.09758 獎金 EV。換成 AJo，開到 2bb 卻比加到 20bb 多 0.09334。兩手牌加到 20bb 都能獲利，只有 AJo 更希望對手留下來。'
    ],chart:chart('剩 15.2%，CO 對 BB 各段跟注範圍的估計攤牌勝率',()=>[
      ['2bb · 22',against(bbAgainstCo,'22','C')],['2bb · AJo',against(bbAgainstCo,'AJo','C')],
      ['20bb · 22',against(bbCalls,'22','C')],['20bb · AJo',against(bbCalls,'AJo','C')]],
      '先看下面兩列，差不到 3%。再看上面兩列，讓大盲便宜看翻牌，兩手的勝率就差了 14% 以上。')},
  ],
  transfer:'如果 BTN 習慣拿 66 到 88 跟注全下，第一手要回去檢查哪一對？',
  resolution:'先查 22。原本 BTN 拿 66、77、88 都蓋。要是改成每次都跟注，就多出十八組壓著 22 的口袋對，而且 BTN 一跟，打的就是完整 20bb。改開 2bb 還要想被推時怎麼辦，必要時可以從開池範圍拿掉。不能只因為某個尺寸變差，就把這手全部搬去另一個尺寸。',
  rule:'推牌前找兩批牌。哪些手牌棄牌能替你省最多麻煩？哪些手牌跟進來或推回來，才是你想賺的錢？'
};

const wheel={
  topic:'icm_short_rfi',id:'core-bubble-wheel',title:'BTN 有 20bb，A2s 加到 15bb，AKo 為什麼只開到 2bb？',
  aim:'從大盲的跟注、再推與跟注全下，判斷哪一手想保留對方的反擊空間',
  tags:[...tags,'SB','10bb'],focus:'AKo',
  approachStudy:'approach/far/BTN/152/AKo/raise/chip',
  pressurePreset:{track:'far',remaining:152,hero:5,villain:7},
  nodeIds:[...button,bbAgainstButton,bbAgainstJam,btnAgainstJam,'fu-11601-BTN-R15-SB'],
  focusByNode:{[bbAgainstButton]:'AJo',[bbAgainstJam]:'A8o','fu-11601-BTN-R15-SB':'A8o'},
  intro:'同一桌，這次 CO 也棄牌了。BTN 20bb，SB 10bb，BB 15bb。拿 AKo 直接開到 15bb，最深的大盲跟了你也還能留 5bb。只算籌碼時，AKo 幾乎每次都這麼打。越靠近錢圈，AKo 反而越願意讓大盲只補 1bb。',
  question:'AKo 跟 A2s 都能擋到 AA。既然 AKo 被跟注時勝率還高得多，為什麼留下來推的是 A2s？',
  feedback:'兩手直接推都能賺。分出高下的另一筆錢，在於你只開 2bb 以後，大盲會主動拿哪些牌放進剩下的籌碼。先從 BTN 多了哪些開池看起。',
  sections:[
    {title:'AKo 什麼時候開始想開池？',paragraphs:[
      '想像每次拿到 AKo 就先用 2bb 開池。剩 250 人時，原解大約四次有一次這麼打。到了 180 人變成四次有三次，再淘汰二十人，就全部只開 2bb。',
      '這時候整段 BTN 範圍都在少推嗎？從剩 160 人到 152 人，直接開到 15bb 的反而從 26.9% 加到 36.1%。AKo 自己離開了，其他牌還在往裡面加。',
      '剩 250 人時，AKo 開池和直接推的 EV 只差約 0.0001 個獎金 EV 單位。兩個行動很接近，收斂精度就可能影響混合比例。到剩 152 人，開池的好處才拉開到 0.03131。每次比較都留在同一份解裡。'
    ],chart:progression('BTN 拿 AKo，開到 2bb 的比例',button,id=>rate(id,'R2','AKo'),
      '先追蹤同一手牌。等看到開池越來越多，再換成另一張踢腳，檢查是不是所有 Ax 都在做一樣的事。','raise')},
    {title:'把 K 換成同花的 2，開池計畫就不同了',paragraphs:[
      'A2s 從只算籌碼到剩 152 人，都沒選過 2bb。可是只查全下率，會看到剩 180 人那格突然少了三成多。那些 A2s 去哪裡了？',
      '這一份解多提供了一個尺寸，可以開到 14.9bb。大盲跟注後還剩 0.1bb。當中 37.4% 的 A2s 選這個尺寸，其餘直接開到 15bb。兩者都讓大盲面對接近全部籌碼的決定。',
      '想知道 A2s 願不願意便宜看翻牌，可以把兩筆大注合起來。要查大盲跟注全下的範圍，就得只看 15bb。14.9bb 之後還能再加，跟注也沒有結束所有決策。'
    ],chart:progression('BTN 拿 A2s，有多常直接開到 15bb？',button,id=>rate(id,'R15','A2s'),
      '中間的缺口全部去了 14.9bb。這一手始終沒有轉去開池，先把能選的尺寸找齊才看得出來。','jam')},
    {title:'大盲主動推，跟大盲被迫跟注，會是同一批牌嗎？',paragraphs:[
      '剩 152 人，小盲棄牌。BTN 先開 2bb，大盲推 15bb 約一成。BTN 直接開 15bb，大盲願意跟注約一成一。兩批牌的數量接近，輪到 AKo 和 A2s 時，差在哪裡？',
      '大盲面對開池拿 22 每次都推，面對 15bb 卻每次都棄牌。自己先推，還有機會把比 22 勝率高的牌打掉。改成跟注全下，只能靠攤牌贏。反過來，KJs 面對開池願意跟著看翻牌，對 15bb 也有足夠的牌力跟到底。',
      '移除底牌後，AKo 對大盲主動推的牌約有 63% 勝率，A2s 只有約 38%。大盲拿 AJo 會主動推，對 AKo 是你希望遇到的牌，對 A2s 卻是很難翻盤的對手。',
      '這是照原來的大盲策略重算的攤牌勝率。A2s 在這份解裡完全沒有開池，不能接著說它遇到反推會跟幾成，這裡只是在看假設開池會碰到的範圍。'
    ],chart:chart('剩 15.2%，BTN 對 BB 主動推或跟注全下的估計攤牌勝率',()=>[
      ['BB 推 · AKo',against(bbAgainstButton,'AKo','R15')],['BB 推 · A2s',against(bbAgainstButton,'A2s','R15')],
      ['BB 跟注 · AKo',against(bbAgainstJam,'AKo','C')],['BB 跟注 · A2s',against(bbAgainstJam,'A2s','C')]],
      '先比上面兩列。AKo 敢把再推的機會留給大盲，A2s 比較想自己先決定這一手要打多大。')},
    {title:'直接推，A2s 想讓哪些牌棄牌？',paragraphs:[
      '挑一手容易低估的 A8o。BTN 只開 2bb，大盲拿它約八成平跟，還有一些加到 4.5bb。兩家一起中 A，踢腳較小的一方很容易再跟注一次。BTN 直接開到 15bb，大盲的 A8o 卻全部棄牌。',
      '同一個結果對 AKo 的意義正好相反。A8o 棄牌，原本有機會被你踢腳壓制的對手就走了。如果開池引來大盲推回來，BTN AKo 也確實每次都跟注。兩邊的利益都可以留在開池裡。',
      '直接加到 15bb 還有另一個好處。對 T9s 這種目前落後、卻常常能翻出一對或聽牌的組合，大盲面對開池全部跟注，面對 15bb 全部棄牌。打掉更好的 A 跟不讓兩張活牌看翻牌，是兩種不同的收穫。'
    ],chart:chart('同一桌同一階段，開到 15bb 減開到 2bb 的 EV',()=>['AKo','AJo','A2s','T9s'].map(h=>[
      h,gap(button.at(-1),h,'R15','R2')]),
      '高於零代表直接推多賺。AJo 還略偏開池，A2s 跟 T9s 已經偏向全下。這裡比較的是同一手的兩個尺寸。',null,' GTOW EV')},
  ],
  transfer:'如果大盲拿 A8o 面對 15bb 也會跟注，AKo 跟 A2s 各少了哪一個開池或全下的理由？',
  resolution:'A2s 失去把更好踢腳打掉的好處。AKo 用大尺寸也能收到較差 A 的跟注，誘使對手便宜進來的必要性就低了。還要看大盲是否也會對開池推得更寬，才能判斷哪個尺寸真的超前。',
  rule:'拿到強 A，先找開到 2bb 能留下的弱 A。拿到弱 A，先找加到 15bb 能打掉的強 A。最後再檢查被跟注時各自還剩多少勝率。'
};

export const bubbleShort=[deuces,wheel];
