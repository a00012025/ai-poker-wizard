import {evidence,rates} from './figures.js';

const buttons=['f17572-BTN','f17578-BTN'];
const shortSeat=['CO 剩 4bb','BB 剩 4bb'];

export const fourLeft={
  nodeIds:['f17572-BTN'],focus:'98s',holding:'9h8h',
  id:'core-pko-final',unit:'core-pko-bubble',sources:['final-open-four-left','short-bounty-one-behind'],
  title:'決賽桌的 4bb 短碼換到大盲，12bb 的 BTN 怎麼調整開池？',
  intro:'千人 PKO 最後八人，平均 20bb。棄牌到 BTN，你拿 9❤️8❤️，還有 12bb，SB 有 14bb。第一桌，4bb 的 CO 剛棄牌，BB 有 16bb。第二桌，CO 有 16bb，4bb 的人坐在 BB。兩桌都有一個 4bb 的短碼，為什麼第一桌的 98s 要棄，第二桌卻幾乎每次開？',
  sections:[
    {title:'最短碼留在桌上，和留在這手牌裡，差在哪裡？',paragraphs:[
      '先把兩桌籌碼從 UTG 排到 BB。第一桌依序是 24、18、22、50、4、12、14、16bb。第二桌是 50、18、22、24、16、12、14、4bb。最大碼也換了位置。輪到 BTN，兩桌的前五家都已經棄牌。',
      '第一桌任何一盲跟你打光，都有機會淘汰你。第二桌只剩 SB 有這個能力。BB 已經放了 1bb，這手最多再投入 3bb。你輸給他還有 8bb，贏了卻可以淘汰他，拿到折合約 0.69bb 的賞金，剩下七位玩家也都至少能領到第七名的獎金。',
      '把同樣兩桌放到一般賽，BTN 的入池率都在 37% 左右。PKO 的第一桌只有約 32%，第二桌回到 37%。兩桌的差距，有一大部分來自第一桌兩盲都比你深時，PKO 反而少開了牌。',
    ],chart:evidence('core-pko-final',1,'BTN 先入池的比例，最小加注和全下都算','第一桌 BB 有 16bb，第二桌 BB 只剩 4bb。兩桌都是 BTN 12bb、SB 14bb。',1)},
    {title:'頻率相差 5%，右上角多了哪些手牌？',paragraphs:[
      '先看同花連張。兩桌的 JTs 都直接推，87s 都棄牌。中間的 T9s 從每次推變成每次開到 2bb，98s 從每次棄牌變成約 98% 開到 2bb。兩手往同一個尺寸靠近，一手原本投入更多，一手原本不玩。',
      '再看不同花的 K 和 A。K9o 兩桌都常開到 2bb，K8o 只有第二桌開。A5o 則兩桌都直接推。拿一張 A 可以減少對方的 AA、AK 和 AQ，這個好處在兩盲都能淘汰自己的第一桌也存在。',
      '最後看口袋對。22 到 66 幾乎都推，AA 每次只開到 2bb。BB 換成短碼之後，BTN 最小加注由 13% 增到 22%，全下反而從 19% 降到 15%。有更多機會拿賞金，不見得要用更大的尺寸。',
    ],range:{label:'同樣 12bb 的 BTN，沿著 JTs、T9s、98s、87s 比較',ids:buttons,labels:shortSeat,hand:'98s',after:0},
    comparison:rates('從全部手牌看 BTN 開池的尺寸',buttons,shortSeat,[['開到 2bb','R2'],['推 12bb','jam'],['棄牌','F']],
      '多開的牌集中在 2bb。第二桌如果只剩 BB 跟注，全下也只能打到 4bb。',1)},
    {title:'想拿大盲的賞金，他只剩 4bb，為什麼不用直接推？',paragraphs:[
      '把大盲的回應攤開來看。第一桌有 16bb，拿 22、44、77 和 T9s 遇到最小加注，全部推到 12bb。第二桌只剩 4bb，這四手卻幾乎每次平跟。加到 4bb，還能夠逼對手棄牌嗎？',
      'BTN 開 2bb，SB 棄牌，4bb 的 BB 推回來。BTN 只要再補 2bb，最後底池 9.5bb。只算底池，跟注要 21.1% equity。平跟則能留 2bb 看完翻牌再決定。BB 的平跟從 27% 增到 49%，棄牌從 44% 降到 25%。',
      '但別忘了 SB 有 14bb。BTN 從 2bb 改成推 12bb，對 BB 只多施加 2bb 的壓力，對 SB 卻相差 10bb。回到有 4bb 大盲的第二桌，98s 開到 2bb 和棄牌的獎金 EV 差不到 0.001，直接推卻比棄牌低約 0.091。實戰漏開一次 98s 損失很小，為了拿短碼的賞金把 12bb 全推進去，反而要多冒對上 SB 出局的風險。',
      '反過來看 SB。如果 BTN 棄牌，第一桌 SB 自己有約 55% 入池。第二桌只剩 4bb 的 BB，SB 有約 87% 直接推。少了還能淘汰自己的對手，才有條件這麼寬地爭取賞金。',
    ],range:{label:'BTN 開到 2bb、SB 棄牌，BB 還能讓多少牌放棄底池？',ids:['course-f17572-BTN-R2-BB','course-f17578-BTN-R2-BB'],labels:['BB 16bb','BB 4bb'],hand:'44',after:0}},
    {title:'這次大盲推 4bb，一手牌也打不掉',paragraphs:[
      'BTN 仍然可以棄牌，原解卻是 100% 跟注。把有跟注 EV 的 46 種牌逐一比較，連優勢最小的 K6o，跟也比棄牌多約 0.58 獎金 EV。拿 98s 開到 2bb 和棄牌幾乎打平，一旦真的開了又遇到這次全下，跟注卻多約 0.73。',
      '這個價格只在 SB 已棄牌、BB 又只剩 4bb 時成立。BTN 輸了還有 8bb，贏了能淘汰 BB。換成有 14bb 的 SB 推、BB 棄牌，BTN 要補的是剩下的 10bb，跟輸就出局，跟贏還拿不到對手的賞金。開池以前，得先把這兩種結果都算進去。',
    ],range:{label:'BTN 開到 2bb，SB 棄牌，BB 推到 4bb，BTN 怎麼回應？',ids:['course-pko-btn-bb-4'],labels:['BTN 要補 2bb'],hand:'98s',after:0}},
    {title:'再換一桌，開到 11bb 留下的 1bb 是留給誰的？',paragraphs:[
      '還是 BTN 12bb、SB 14bb，這次 BB 有 7bb，其他五家的籌碼也不同。第一個動作開到 11bb 或推滿 12bb，對 BB 都是全下。只有 SB 接著打，最後 1bb 才有機會影響這手牌。',
      '這桌 BTN 開到 11bb 約 10%，推到 12bb 約 15%。拿 98s，兩個尺寸加起來占了全部四組。A8o 和 77 也一樣。直接拿全下率和剛才 4bb 那桌相比，就會漏掉整段已經放進 11bb 的牌。',
      '拿 77，開到 11bb 和直接推的獎金 EV 相差不到 0.001，開到 2bb 卻比推少約 0.055。拿 AA 則開到 2bb 比推多約 0.50。實戰上，先學會區分哪些牌想留住小盲，哪些牌希望現在就拿下底池。',
    ],range:{label:'三桌都是 BTN 12bb、SB 14bb，換成 BB 7bb 多了一個 11bb 的選項',ids:[...buttons,'f17133-BTN'],labels:['BB 16bb','BB 4bb','BB 7bb'],hand:'77',after:0},
    chart:evidence('short-bounty-one-behind',2,'BB 有 7bb 時，BTN 開到 2bb 相對推 12bb 的獎金 EV','AA 和 K9o 都偏好 2bb，但兩手牌選擇這個尺寸的好處相差很大。',1)},
    {title:'短碼還在身後，前位也能像 BTN 一樣多開嗎？',paragraphs:[
      '回到原本兩桌。這次拿 66 坐在 UTG+1，有 18bb。前面只有 UTG 棄牌，兩桌的 4bb 都還能行動。短碼坐在 CO，後面還有三家，坐在 BB 的短碼已經放了 1bb，兩個人能參與這手牌的條件不同。',
      'PKO 的 66 開到 2bb 從約 8% 變成每次都開，兩桌開池和棄牌的獎金 EV 差卻都不到 0.001。再看 55，兩桌都棄，77 兩桌都開。要記的範圍可以先抓在這兩手中間。最大碼有沒有已經棄牌，也會影響前位能開多少。',
    ],range:{label:'同一組桌況，回到 UTG+1 拿 18bb 先入池',ids:['f17572-UTG+1','f17578-UTG+1'],labels:shortSeat,hand:'66',after:0}},
  ],
  rule:'決賽桌先圈出還能淘汰你的人，再看最短碼是否還在這手牌裡。想讓 4bb 的人打光，開到 2bb 可能就夠。把 12bb 全推進去之前，要另外想清楚希望更深的那一盲用哪些牌跟、哪些牌棄。',
};
