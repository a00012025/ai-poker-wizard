import {actionsTable,handsTable,range,replyCounts,share} from './comparison.js';
import {defence,defend,depthGuide,first,opening} from './native-depth.js';

const sizes=[20,25,30];
const labels=sizes.map(d=>d+'bb');
const button=sizes.map(d=>opening(d,'BTN')[4]);
const blind=sizes.map(d=>defence(d,'BTN')[4]);
const twenty=[...['UTG','CO'].map(p=>defence(20,p)[4]),blind[0]];
const shove='ic-11571-BTN-BB-R20';
const eight=blind[1]+'-R8',full=blind[1]+'-R25';

export const buttonDepth=depthGuide('icm-bb-vs-button-depth',blind[0],'As2d',{
  title:'BB 從 20bb 變 25bb，少推的牌都改成平跟了嗎？',
  intro:'千人賽剩 152 人，8 人桌。BTN 開到 2bb，SB 棄牌。全桌 20bb 時，BB 每十次大約有一次直接推，換成 25bb，每一百次大約只推一次。拿到原本想推的牌，現在要怎麼打？先把這批牌找出來，再回頭看 BTN 怎麼調整開池範圍。',
  tags:['BTN','SB','BB','20bb','25bb','30bb','3bet jam','平跟','A2o','22','QQ'],
  evidence:[...twenty,eight+'-R25'],
  sections:[
    {title:'BB 面對同樣的 2bb，平跟從五成增加到七成',paragraphs:[
      '三桌都是對稱碼量。BB 已經放了 1bb，再跟 1bb 就能看到翻牌。平跟前底池都是 4.5bb，差別在於直接全下要再放 19bb、24bb 或 29bb。',
      '從 20bb 到 25bb，BB 的 3bet jam 從 10.9% 降到 1.2%，平跟卻從 51.8% 增加到 70.9%。就算把原本所有全下的牌都拿來跟，還是解釋不了為什麼多出這麼多平跟。',
      '先找原本會棄牌的地方。左下角的 J6o、64o 在 20bb 幾乎都棄牌，25bb 卻幾乎每次都跟。這時 BTN 開到 2bb 的範圍也變寬了。BB 一方面碰到更多弱牌，一方面可以用只占後手很小一部分的籌碼看翻牌。',
    ],comparison:actionsTable('BTN 最小加注，BB 各有多常採取這四種行動？',blind,labels,defend,
      'BB 非全下 3bet 的尺寸依序是 6bb、8bb、10bb。桌上和其他桌的籌碼分布也跟著變動。')},
    {title:'固定看 20bb 時常推的那一組牌',paragraphs:[
      '把 20bb 時至少有一成會全下的牌標出來，總共 32 種。切到 25bb，這 32 種牌沒有一種改成棄牌。看 22、A2o、QQ 三個位置，就能把主要的變化分開。',
      '22 在 20bb 有約 95% 直接推，25bb 幾乎每次都平跟。22 能讓對手的兩張高牌棄牌，當然有好處。但 BB 只要再跟 1bb，翻牌中了暗三條還有機會多贏一些。碼量越深，為了打掉兩張高牌要多冒的風險越大，平跟卻依然只要 1bb。',
      '再找 A2o。它在 20bb 約九成全下，到 25bb 有約四分之三加到 8bb，30bb 幾乎都加到 10bb。同樣擋到 AA、AK，A2s 後兩桌卻都平跟。同花讓 A2s 有更多適合繼續跟注或過牌加注的翻牌，放棄平跟的代價比較高。',
      '最後看 QQ。20bb 約 96% 全下，25bb 約 98% 加到 8bb。QQ 跟 A2o 都常用這個尺寸，中間的 77、88、99 在這三桌卻都幾乎只跟。這就是 BB 在 25bb 用來加到 8bb 的極化範圍。',
    ],range:{...range('BB 的防守範圍，切換碼量比較同一批手牌',blind,labels,'A2o'),
      mark:{label:'標出 20bb 全下頻率至少 10% 的牌',choose:h=>share(blind[0],'jam',h)>=.1}}},
    {title:'拿 QQ 加到 8bb，可以多向哪些牌拿價值？',paragraphs:[
      '固定在 25bb。BTN 開到 2bb，遇到 BB 全下，99 和 JJ 幾乎每次都跟。想從這兩手牌拿滿 25bb，直接推就做得到。換成 AJo 和 KQo，面對全下卻幾乎都棄牌。',
      '如果只加到 8bb，BTN 再補 6bb 就可以看翻牌，翻牌底池 17.5bb，兩邊各剩 17bb。扣掉 BB 手上的兩張 Q，KQo 還有六組，其中約 5.4 組會平跟。加上 AJo，光這兩手就有約 16 組願意跟到 8bb。',
      '這個價格也會改變對手拿口袋對的打法。99 幾乎每次推回來，JJ 卻多半平跟。QQ 對 BTN 的平跟範圍有約 71% 勝率，對再推的範圍也有約 66%，兩邊都能拿價值。所以 BTN 再推，QQ 每次都跟。換成 A2o 就每次棄牌，保留最後的 17bb。',
      '這不代表拿 QQ 直接推是很嚴重的錯誤。加到 8bb 只比全下多約 0.006 獎金 EV。BB 讓更多弱牌跟注，也讓對手有機會在有位置的情況下看到翻牌。',
    ],range:range('25bb，BTN 開到 2bb，面對 BB 兩種 3bet 尺寸',[eight,full],['加到 8bb','全下 25bb'],'AJo',0),
      comparison:replyCounts('BB 拿 QQ，BTN 會用幾組牌平跟或再推？','QQ',['AJo','KQo','99','JJ'],
        [['跟到 8bb',eight,'C'],['再推 25bb',eight,'R25'],['跟注全下',full,'C']],
        '前兩欄是 BB 加到 8bb，最後一欄是 BB 直接推 25bb。已扣掉 QQ，按 BTN 開池和回應的頻率加權。',1)},
    {title:'BTN 願意被跟的牌，先從同花連張加回來',paragraphs:[
      '回到 BTN。從 20bb 到 25bb，開到 2bb 從約 34% 增加到 42%。一部分是原本會直接推的牌改開到 2bb。例如 A2s 原本接近六成直接推，現在幾乎都開到 2bb。還有一部分才是原本很常棄牌的手牌。',
      '76s 從約 11% 開池回到幾乎每次都開，97s 和 K7o 也有類似的變化。它們面對 3bet jam 很難繼續，對方平跟卻能保留翻後的位置優勢。就算 BB 比以前少棄牌，看到翻牌的機會增加，這些牌還是有機會多開。',
      '小對子卻要分開看。44 從混合全下變成每次都開到 2bb，22 在 25bb 仍然全部棄牌。直到 30bb 才有約三分之二會開，而且開池和棄牌的 EV 已經很接近。實戰要先記 76s 這一帶的變化。',
    ],comparison:actionsTable('棄牌到 BTN，開池、直接全下和兩者合計',button,labels,first,
      '20bb 有一部分牌走 open jam。比較總共多打多少牌，請看最後一列。'),
      range:range('BTN 的入池範圍，對照 76s、97s 和 22',button,labels,'76s',1)},
    {title:'20bb 的兩種全下，誰先推差很多',paragraphs:[
      '如果這手牌由 BTN 直接推 20bb，BB 的選擇就只剩下跟注和棄牌。剛才 BB 面對最小加注很常推的 22、K3s、JTs、A2o，現在全部棄牌。BB 總共也只跟注約 6.5%。',
      'BB 自己推，還能讓對手棄牌直接拿走底池。換成 BB 跟注全下，就只能靠攤牌贏。AQo 在這兩種情況都願意打光，K3s 卻只想自己先推。看到「20bb 可以全下」時，一定要知道是誰先把籌碼推進去。',
    ],range:range('同樣是 20bb 的 BB，面對最小加注和面對 open jam', [blind[0],shove],['BTN 開到 2bb','BTN 全下'],'K3s')},
    {title:'把 BTN 換成 CO，還能照這個範圍推嗎？',paragraphs:[
      '只換開池位置，同樣 20bb、同樣開到 2bb，BB 面對 UTG 幾乎不推，面對 CO 約 4.9%，面對 BTN 才有 10.9%。前位原本就比較少開弱牌，想靠全下打掉對手的兩張高牌比較困難。',
      '先看 22 和 K3s。對 BTN，22 約 95% 直接推，K3s 幾乎每次推。對 UTG，兩手都平跟。換成 CO，這兩手牌就分開了。K3s 仍有約 75% 全下，22 只剩 7%。',
      '22 為什麼先改平跟？對手從 BTN 換成 CO，22 全下比棄牌多賺的 EV 從 0.256 降到 0.222，平跟卻只從 0.244 降到 0.228。拿 22 推最怕碰到更大的對子。如果只補 1bb，還是有機會直接靠一對贏，或在翻牌中 set 時向更大的口袋對拿價值。',
      'K3s 則有一張 K 擋住 KK 和 AK，對 CO 還能考慮全下。全下和平跟只差約 0.0014 GTOW EV，可能在收斂誤差內。這一組比較最值得記的是，同樣從 BTN 換成 CO，22 已經偏向平跟，擋到強牌的 K3s 卻還在全下的邊界。',
    ],comparison:handsTable('20bb，BB 面對三個位置的最小加注，有多常 3bet jam？',
      twenty,['UTG','CO','BTN'],['22','K3s','JTs','A2o','QQ','AQo'],'jam',
      '都假設其他玩家棄牌到 BB。除了開池範圍不同，BB 面對 UTG 可以 3bet 到 7bb，對 CO 和 BTN 則是 6bb。'),
      range:range('20bb，BB 面對哪個位置開池？',twenty,['UTG','CO','BTN'],'22',1)},
  ],
  rule:'先分清楚平跟還有多少價值，再決定哪些牌值得推。20bb 到 25bb，BB 不再推的牌裡，小對子和同花牌常回去平跟，帶阻擋效應的弱 Axo 和強對子則有機會一起加注。換成 BTN 開池時，多找幾手願意在有位置時被跟注的牌。',
});
