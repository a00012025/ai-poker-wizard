import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from './field-squeeze-evidence.js';
import {holdingShares} from './joint-folds.js';
import {afterSmall,lineIds,mass} from './third-conditions-blind.js';

const pairs=d=>['LJ','HJ'].map(opener=>afterSmall(d,opener));
const shallow=[...pairs(10),...pairs(12)];
const deeper=[...pairs(14),...pairs(17)].map(s=>({...s,back:s.big+'-F'}));
const label=s=>s.depth+' '+s.opener;
const calls=(list,key='big')=>list.map(s=>[label(s),gap(s[key],'KQs','C','F')]);

export const kingsSmall={
  id:'third-conditions-kings-small',holding:'KsQs',focus:'KQs',
  tags:['翻前','Chip EV','10bb','12bb','14bb','17bb','LJ','HJ','SB','BB','KQs','AA','慢打'],
  nodeIds:[shallow[3].big,...lineIds(shallow).filter(id=>id!==shallow[3].big),
    ...lineIds(deeper),...deeper.map(s=>s.back)],
  title:'小盲推，大盲拿 KQs，為什麼 12bb 比 10bb 好跟？',
  intro:'12bb，前面都棄，HJ 開到 2bb。CO 和 BTN 棄牌，小盲推。你在大盲拿 K♠️Q♠️，跟注比棄牌多賺 0.24bb。要是整桌都只剩 10bb，你會不會跟得更快？',
  question:'10bb 要補 9bb，12bb 得補 11bb。偏偏手上這兩張黑桃，原解比較短的那次卻棄了。這兩個大盲還改變了什麼？',
  feedback:'把注意力移回剛才最早開到 2bb 的 HJ。10bb 時他常直接推，很少只開到 2bb。你已經看到的那一注，可能比你想像中更值得留意。',
  sections:[
    {title:'十個大盲時，他其實很少只開到 2bb',paragraphs:[
      '棄牌到 HJ，10bb 他有約 26% 直接推，只用約 0.94% 的手牌開到 2bb。前面都棄牌，一百次輪到他開池，平均還不到一次會開到 2bb。那一桌特別少見，我們拿來看看這個動作能透露多少資訊。',
      '12bb，HJ 開到 2bb 的機會上升到約 7.46%。再往前挪一個位置，LJ 在 12bb 開到 2bb 的比例和 HJ 已經相當接近。'
    ],chart:chart('第一家入池，LJ 和 HJ 有多常開到 2bb？',
      ()=>shallow.map(s=>[label(s),rate(s.open,'R2')]),
      '這四列先看整桌籌碼是 10bb 或 12bb，再看哪個座位拿到開池機會。','raise')},
    {title:'拿著 K♠️Q♠️，可以劃掉幾組 AA？',paragraphs:[
      '一組都沒有。10bb 的 HJ 拿 AA，約 52.5% 開到 2bb，留下 3.15 組。至於你擋到的 KK 和 QQ，在這桌都已經直接推了，看到 2bb 本來就不必算它們。',
      '把 HJ 拿來開 2bb 的其他牌也放進來。扣掉你的 K 和 Q，全部加起來只有 11.64 組。光 AA 就占了約 27%。',
      '12bb 他會把六組 AA 都拿來開到 2bb，這一次連 KK 和 QQ 也回來了。不過全部開到 2bb 的牌有約 83.42 組。AA 雖然多了，現在卻只占約 7%。'
    ],chart:chart('先扣掉 K♠️Q♠️，開到 2bb 的手牌有幾組？',
      ()=>shallow.map(s=>[label(s),round(versus(s.open,'KQs','R2').weight)]),
      'LJ 在 10bb 留了六組 AA 開到 2bb，其他牌也比 HJ 多。這時候還沒把小盲的動作算進來。','raise',' 組')},
    {title:'小盲也推了，剛才那個 27% 要改嗎？',paragraphs:[
      '要。10bb 小盲遇到 HJ 開池，AK、AQ、AA 都會推。如果 HJ 手上正是兩張 A，小盲能拿到這幾手的機會就變小。看見他推，回頭再猜 HJ 有沒有 AA，就要少算一些。',
      '把每一組小盲會推的牌，配上每一組開到 2bb 的牌，扣掉跟你衝突、也扣掉兩家互相衝突的組合。10bb 這桌，HJ 拿 AA 的估計機會降到約 21.56%。12bb 只剩 5.80%。'
    ],chart:chart('大盲拿 K♠️Q♠️，已見 2bb 和小盲全下。開池者拿 AA 的機會',
      ()=>shallow.map(s=>[label(s),percent(holdingShares(s.small,'KsQs',h=>h==='AA','RAI').opener)]),
      '這裡忽略前面其他人的棄牌，也不猜開池者接下來會不會跟。你在大盲還沒行動。')},
    {title:'還有哪些牌是 KQ 特別想碰到的？',paragraphs:[
      '小盲若拿不同花 KJ 或 QJ，你的同花 KQ 各有約 75% 單挑權益。兩手原本各十二組，你手上一張 K、一張 Q 各拿掉三組。剩下九組會不會推，還要看是誰開到 2bb。',
      '12bb 面對 LJ，小盲兩手都不推。面對 HJ，九組 KJo 有 28.5% 推，九組 QJo 有 7% 推。只看這兩手，就有約 3.20 組你樂於遇到的牌。'
    ],chart:chart('只扣你的 K♠️Q♠️，小盲拿 KJo 和 QJo 會推多少組？',
      ()=>mass(shallow,'KQs',['KJo','QJo'],'small',label),
      '這張圖只看推的那一家，每一列的座位是原開池者。這兩手牌都等到 HJ 開池，才比較有機會推。','jam',' 組')},
    {title:'跟注的價格變貴，跟注反而比較賺',paragraphs:[
      '假設你跟了，開池者棄牌。10bb 那桌，9bb 就能爭 23bb，約要 39.13%。12bb 那桌，11bb 爭 27bb，約要 40.74%。價格確實變貴了。',
      '可是 HJ 開池時，大盲跟進去的 EV 差從負 0.028bb 升到正 0.24bb。現在你知道，開池者藏著 AA 的可能性降低，小盲也多推一部分你喜歡的 KJ、QJ。這兩點能幫你看方向，其他手牌的變化也算在原解裡。'
    ],chart:chart('大盲拿 KQs 跟注全下，和棄牌相差多少？',
      ()=>calls(shallow),
      '10bb 遇到 HJ 開池的那一列只差 0.028bb，實戰也很少遇到。比較值得練的是 12bb，同樣價格要認得 LJ 和 HJ 的差別。',null,'bb')},
    {title:'推到 17bb，LJ 和 HJ 的差別還在嗎？',paragraphs:[
      '14bb 先看 LJ 開，到你跟全下比棄牌少賺 0.04bb。換 HJ 開，跟注就多賺 0.328bb。到了 17bb，遇到 LJ 開池，仍然要棄牌。遇到 HJ 開池，還是能跟。',
      '如果把 Q♠️ 換成 Q🔷，17bb 兩桌的跟注都少賺超過 1bb。別因為記住 HJ 開的那桌能跟，就忘了先看自己的 KQ 有沒有同花。'
    ],chart:chart('開到 2bb、小盲推，大盲拿 KQs 在 14bb 和 17bb 的跟注 EV 差',
      ()=>calls(deeper),
      '小盲推 17bb，兩次大盲都要補 16bb。這次比較固定了碼量，只把開池位置挪一格。',null,'bb')},
    {title:'把同一手 KQs 發給開池的人',paragraphs:[
      '這次你坐 LJ，開到 2bb 被小盲推，大盲已棄。17bb 時你只需要補 15bb，跟完底池 36bb。KQs 這一跟可以多賺約 1.06bb。坐 HJ 也能跟。',
      '換成 12bb，還會有這次跟注嗎？先找出最初那筆 2bb。12bb 在 LJ、HJ 拿 KQs，兩家第一個動作都是直接推。你根本不會走到剛才的問題。'
    ],chart:chart('大盲棄牌，輪回開池的 LJ 或 HJ。KQs 跟注比棄牌多賺多少？',
      ()=>calls(deeper,'back'),
      '14bb、17bb 兩個位置都會把四組 KQs 留在開到 2bb 的牌裡，才有這四個決定。',null,'bb')}
  ],
  rule:'面對少見的開池尺寸，可以先算 AA 在裡面占多少。看到另一家推，再把兩家可能的底牌逐組配對，剔除用到同一張牌的搭配，重算開池者拿 AA 的機會。',
  transfer:'10bb，HJ 開到 2bb。你在大盲拿 K♠️Q♠️。先不看小盲，能不能直接拿「AA 開 2bb 的 52.5%」當作對方有 AA 的機會？',
  resolution:'不能。52.5% 是拿到 AA 時，他有多常開 2bb。你已經看到 2bb，要倒過來算。六組乘 52.5% 留下 3.15 組，再除以 11.64 組，約 27%。看到小盲全下以後，還要再更新一次。'
};
