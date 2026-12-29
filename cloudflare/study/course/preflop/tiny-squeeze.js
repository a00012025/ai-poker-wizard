import {unit,grid,figure} from './evidence.js';

export const tinySqueeze=unit('core-squeeze',[
  {
    id:'short-price-wheel',sources:'@short-price-wheel',
    title:'10 到 14bb，多一家平跟，多了 2bb，為什麼反而更難推？',
    intro:'10bb，LJ 開到 2bb，CO 拿 A4s 推比棄牌多賺 0.21bb。只改一件事，HJ 先跟了 2bb。CO 同樣推 10bb，卻要虧 0.28bb。多了 2bb 可以贏，但要先看 HJ 願意拿哪些牌平跟。',
    sections:[
      {title:'HJ 的平跟範圍只有約 1.8%，裡面還有 AA',
        paragraphs:[
          'LJ 拿 KK，只有約 2.16 組開到 2bb，QQ 約 1.65 組。拿 A4s 推，後面三家棄牌，LJ 估計會棄約 47%，被跟時自己還有約三分之一勝率。再考慮到身後三家的反應，原解拿 A4s 對 LJ 的開池仍然可以推。',
          '加上 HJ 這次平跟，情況就不同。HJ 拿 AA 有 85.5% 平跟。CO 手裡已經有一張 A，AA 仍剩三組，乘上平跟頻率約 2.57 組。整個 HJ 平跟範圍只剩約二十組，每八組就有一組 AA。',
          'CO 想直接拿下底池，要讓開池者和平跟者都棄牌，後面還有 BTN 和兩盲。A4s 的阻擋確實有用，卻不夠補回多碰到一個強範圍的代價。'
        ],range:grid('LJ 開到 2bb，先看 HJ 的 AA，再換 CO 拿 A4s','A4s',{'HJ 決定':'d10-LJ-HJ-2','HJ 棄牌':'d10-LJ-CO-2','HJ 跟注':'x-MTTMRonlyGeneral-10.0-F-F-R2-C'})},
      {title:'換成 LJ 拿 A9o，原本能跟的牌也要重新算',
        paragraphs:[
          'CO 推，後面三家棄牌。若 HJ 一開始就棄了，LJ 的 A9o 補 8bb 多賺約 0.33bb。若 HJ 先跟，LJ 再跟要虧約 1.66bb。多出來的 2bb 已經讓跟注的價格更好，為什麼還差了將近 2bb？',
          '拿 A9o，原本 CO 會拿 A3s 到 A6s 各三組推，這些都是我們靠踢腳領先的牌。HJ 先跟之後，CO 連一組 A2s 到 A8s 都不推。QQ 以上的對子占比卻從約 11% 增加到 25%。',
          '而且 LJ 跟注後，HJ 還能再跟。若 LJ 棄牌，HJ 拿 QJs 跟推還能賺約 0.19bb。若 LJ 先跟，HJ 拿同一手跟注就虧約 1.62bb。換成 HJ 的 99，LJ 棄牌時跟注多賺 1.78bb，LJ 跟注後，再跟反而少賺 1.28bb。99 在第一輪只有約 0.04 組平跟到這裡，這個反轉有助於理解多一人跟注的影響，實戰更常碰到的是前面的 A9o。'
        ],range:grid('CO 推 10bb，固定 LJ 拿 A9o，對照 HJ 最初跟不跟','A9o',{'HJ 已棄':'br-d10-LJ-CO-2-RAI-F-F-F','HJ 已跟':'short10-over-LJ'})},
      {title:'輪到兩盲，可以便宜跟也不一定要跟',explains:['short-price-ace-jack','short-price-jack-ten'],
        paragraphs:[
          'UTG+1 開到 2bb，LJ 平跟，SB 拿 AJo。推仍多賺 0.02bb，但補到 2bb 多賺 0.12bb。換 ATo，連跟都要虧 0.14bb。小盲後面還有 BB，這次跟注未必能直接看到翻牌。',
          '另一桌 HJ 開池，BTN 跟，BB 補 1bb 一定可以看翻牌。拿 JTo，原本只有 HJ 開池，跟注約賺 0.25bb。多了 BTN 卻要虧 0.23bb。扣掉自己的牌，BTN 平跟裡還有 AA、QTs、KTs、KQo。JTo 中 T 常會輸踢腳，換成 JTs 多了成同花的機會，跟注仍賺約 0.34bb。但如果改推，得再投入 9bb，比棄牌少賺 0.31bb。這時值得做的是補 1bb 看翻牌。'
        ],chart:figure('short-price-jack-ten',0,'同樣再補 1bb，看 JTo 和 JTs 遇到 BTN 跟進來，各自還能賺多少。')},
      {title:'但如果 BB 自己拿 AA，方向會反過來',
        paragraphs:[
          '14bb，UTG+1 開到 2bb，棄到 BB。拿 AA 慢打，跟注多賺 8.23bb，推只賺 7.71bb。換成 CO 先跟，BB 平跟的收益增加到 9.03bb，推的收益卻增加到 10.20bb。',
          'CO 拿 AA 每次都會先平跟。但大盲手裡已有兩張 A，CO 只剩一組 AA。反過來看，CO 先平跟的 55 到 88 還有約 6.24 組。這些牌能走到這一步，不代表每一手都會跟到底。',
          '不必猜這幾對各跟多少，也能確認大盲推 AA 是為了拿價值。兩家都棄牌，大盲只能贏 6.5bb。推的平均收益卻有 10.20bb，多出的 3.70bb 就來自有人跟注的牌局。這是攤到每一次全下的收益，不能解讀成每次被跟只多賺 3.70bb。',
          '雖然 AA 從跟注改成全下，大盲整體全下率卻從 8.98% 降到 8.45%。對照 A4s，原先面對 UTG+1 每次都推，CO 多跟一次就改成每次都跟。AA 只有六組，不能用它推得更多來猜整體全下率。'
        ],range:grid('14bb，UTG+1 開池，比較 CO 棄牌或跟注後 BB 的 AA','AA',{'CO 棄牌':'c14-BB-UTG+1','CO 跟注':'x-MTTMRonlyGeneral-14.0-F-R2-F-F-C-F-F'}),chart:figure('short-price-aces',0,'正值表示推比跟更賺。三種大對子裡，AA 從平跟較佳變成直接推更好。',1)}
    ],
    rule:'短碼有平跟，先查這個位置通常跟多少，會不會把 AA 留在裡面。準備推時要看能不能讓兩家都棄，準備跟注全下則要重看推牌範圍，最後別漏掉身後還有人能再跟。'
  }
]);
