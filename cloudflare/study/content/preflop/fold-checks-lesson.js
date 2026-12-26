import checks from '../../fold-checks.json' with {type:'json'};
import {foldFigure} from '../../fold-model.js';
import {gap} from '../../frequency.js';

const pair=checks['33'];
const round=x=>+x.toFixed(3);
const final=s=>s.steps.at(-1);
const sources=Object.values(pair.spots).flatMap(s=>[s.decision,s.jam,...s.late]);

export const foldChecksLesson={
  id:'jam-fold-checks',title:'33 少碰到 88、99，跟注怎麼反而從賺變虧？',
  focus:'33',jamStudy:'jam/30/CO/BTN/33',
  tags:['Chip EV','30bb','CO','3bet jam','bunching effect','跟注門檻'],
  nodeIds:[...new Set([...sources,'c30-CO',...pair.early])],
  intro:'8 人桌各 30bb，CO 拿 33 開到 2.1bb，BTN 推，兩盲都蓋。去看 BTN 拿哪幾手牌推，口袋對只有 88、99，剩下全是兩張高牌。算一算，33 跟下去好像還能賺 0.8bb。回去看原解，33 卻全部棄牌。',
  question:'會不會是漏算了前面六家蓋牌的影響？',
  feedback:'假設大家比較少拿 A、K 棄牌，BTN 就更容易拿到 AK。對 33 來說，碰到 AK 總比碰到 99 好。可是底牌翻開之後還要發五張公共牌。剩下的 A、K 又是誰想看到的？',
  sections:[
    {
      title:'33 從哪一步開始不夠跟？',
      paragraphs:[
        'CO 放進去的 2.1bb，現在蓋也拿不回來。跟注還得補 27.9bb。兩家各出 30bb，加上盲注和前注共 2.5bb，最後分 62.5bb。跟注的打平門檻是 27.9 ÷ 62.5，也就是 44.64%。',
        '先選 BTN 和「只看兩家」。扣掉手上的 33，把 BTN 能推的每組底牌都拿來算完剩下 48 張裡的 1,712,304 種公共牌。平手分半，再按推牌頻率加權，33 有 45.931% 勝率。',
        '再選「前四家」。UTG 拿 33 全部棄牌，拿 AQo 全開。已知他蓋了，還可能拿走兩張 3，卻不可能拿走一組 AQo。計入 UTG 到 HJ 各自的蓋牌資訊，33 已經掉到 44.55%。最後加上看到全下才蓋的兩盲，剩 44.33%。',
        '跟注從多拿 0.807bb 變成少拿 0.194bb。雖然都該蓋，原解跟注卻要少拿 0.630bb。先記下這筆還沒解釋完的差額。',
      ],
      chart:foldFigure(pair,'BTN','CO 拿 33，哪幾家的蓋牌讓勝率掉到門檻以下？',
        '對 BTN，光算開池前的四家就跨過跟棄分界。切到 SB 或 BB，33 在只看兩家時就已經不夠跟。'),
    },
    {
      title:'少撞到 99 是好事，讓 AK 更容易中對呢？',
      jamExample:'試著把 BTN 的 88、99 移除，再放回去',
      paragraphs:[
        '計入六家蓋牌後，88、99 占 BTN 全下範圍的比例從 15.87% 降到 14.03%。33 對這兩手原本只有 18.53% 勝率，少遇到當然好。先只換各種底牌的占比，沿用每組對局原本的勝率，33 整體多了 0.677%。',
        '現在假設 BTN 亮出 A♠️K🔷。這六家比較常棄牌小牌，牌堆裡相對多留了一些能讓他反超的高牌。扣掉六家可能拿走的十二張牌，再從剩下的 36 張裡發公共牌。對每組底牌都做一次，合起來讓 33 少了 2.278%。',
        '光是 AKo、AQo 就占 BTN 推牌的將近一半。33 對這群的勝率從 53.17% 掉到 50.26%。這個平均還混著 AKo、AQo 占比的變化，圖中的「公共牌」才是固定每組底牌之後的影響。',
        '試著在下方移除 88、99。工具用兩家對局的抽樣勝率快速試算，33 從 45.91% 升到 51.09%。這是假設對手把這兩手都改去平跟。剛才的棄牌實驗保留他的打法，只多知道六個人看過牌才蓋。',
      ],
      chart:{
        label:'六家蓋牌對 33 勝率的影響，兩列相加就是各位置的總變化',unit:' 個百分點',
        rows:Object.entries(pair.spots).flatMap(([seat,s])=>[
          [seat+' 對手組成',round(final(s).composition*100)],
          [seat+' 公共牌',round(final(s).runout*100)],
        ]),
        insight:'三個位置的對手組成都變得比較好打。公共牌帶來的損失卻都超過 2%，足以吃掉這項好處。',
      },
    },
    {
      title:'換成 ATo 接小盲，兩個影響剛好反過來',
      paragraphs:[
        'CO 同樣開到 2.1bb，這次 BTN 蓋，SB 推，BB 蓋。SB 的半盲已經算在他推的 30bb 裡，最後只分 62bb。補一樣的 27.9bb，門檻升到 45%。',
        'SB 的 KTs、QTs、JTs 都有推。同中 T，ATo 靠 A 踢腳領先。偏偏手上的 T 各擋掉一組。遇到 AKo、AQo 同中 A，換成自己輸踢腳。計入蓋牌，後兩手占比從 18.91% 升到 21.20%。只換對手組成，平均勝率少了 0.522%。',
        '還好 SB 的 66 到 99 全部直接推。對上這些牌，A 和 T 都有機會讓你超車。重新考慮剩餘公共牌，整段多了 1.264%。兩項加起來，勝率從 43.93% 升到 44.67%。',
        '44.671% 乘上 62bb，再扣 27.9bb，試算跟注少拿 0.204bb。原解卻是跟注多拿 0.357bb，ATo 全部跟注。這次連跟棄方向都還對不上。',
      ],
      chart:foldFigure(checks.ATo,'SB','CO 拿 ATo，換誰全下才會跨過門檻？',
        '對 SB，三次都低於門檻。切到 BB，前四家蓋牌後還不夠跟，再計入 BTN 和 SB 面對開池的棄牌，才剛好超過。'),
    },
    {
      title:'兩張同花牌都能成花，對上 88 還有幾張高牌？',
      paragraphs:[
        '留在 SB 推的這桌。遇到 88，KJs 有兩張高牌，A5s 只有一張。遇到 JTs，KJs 還壓住對手的 J。A5s 能擋掉一部分 AQo、AKo，可是碰上剩下的那些，配到 A 仍然輸。',
        '計入六家蓋牌後，KJs 對 SB 推的整群口袋對有 51.11% 勝率，A5s 只有 39.55%。看原解，A5s 可以放心蓋。KJs 跟了 96%，跟注卻只比棄牌多 0.005bb，這種差距也可能來自求解時的收斂誤差。',
        '每個情境抽樣 1,024 萬次，平均勝率的 95% 抽樣誤差在正負 0.008% 內。這只說明重發一批牌會有多少波動。光靠匯出的範圍，無法確認解庫怎麼處理其他人的暗牌，別把試算的差額再加進原解。',
      ],
      chart:{
        label:'同樣接 SB 的全下，跟注 EV 減棄牌 EV',unit:'bb',
        rows:['KJs','A5s'].flatMap(hand=>{
          const {call,spots:{SB:s}}=checks[hand];
          return [
            [hand+' 兩家',round(s.base*s.pot-call)],
            [hand+' 六家',round(final(s).equity*s.pot-call)],
            [hand+' 原解',round(gap(s.decision,hand,'C','F'))],
          ];
        }),
        insight:'KJs 的試算越算越好跟，原解卻接近打平。遇到這種落差，可以用試算找出怕遇到哪些牌，跟棄仍看原解。',
      },
    },
  ],
  transfer:'如果 ATo 面對的是 BB 全下，試算剛過門檻，實戰就放心全部跟注嗎？',
  resolution:'BB 推時分 61.5bb，門檻約 45.37%，六家試算有 45.70%。原解只跟 57%，跟注多 0.001bb。實戰可以留意大盲會不會拿 A4o、A5o、A7o 推。回到兩家互動試算，單獨移除這三手，ATo 從 44.39% 掉到 41.90%。若對方少推這些被你壓制的 A，其他牌照舊，就有理由多蓋。',
  rule:'先算價格，再挑兩三手最希望對方拿來推的牌。33 怕 BTN 少推 AKo、AQo，ATo 則怕大盲少推小踢腳的 A。下次覺得對手推得很緊，先弄清楚他少推的是哪一群。',
};
