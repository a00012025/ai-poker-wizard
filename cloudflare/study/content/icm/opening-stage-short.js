import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {versus,percent} from '../core/defence-ranges.js';
import {far,stages,opening,across,compare,frequency,difference,prize} from './opening-stage-evidence.js';

const front=stages(far.slice(0,2),['UTG','UTG+1','LJ','HJ']);
const co=stages(far.slice(0,2),['CO']);
const allIn=(x,h)=>versus(x.bb,h,'R15');
const call=(x,h)=>versus(x.bb+'-jam',h,'C');
const push=(x,h)=>rate(x.id,x.jam,h);
const hands=['77','J9s','A9o'];

export const lastAce=opening('last-ace','As9c',front,['非對稱碼量','UTG','UTG+1','LJ','HJ','15bb','A8o'],{
  approachStudy:'approach/far/UTG/750/A9o/raise/500',
  title:'大盲只剩 15bb，A9o 從哪一個位置開始全開？',
  intro:'千人賽剩 750 人，你在 UTG 拿 A♠️9☘️，有 45bb。身後依序是 50、35、25、40、20、10、15bb。大盲即使全下，也只能讓你輸掉三分之一。',
  question:'把這手牌往後移，分別坐 UTG+1、LJ、HJ，前面都棄到你。從哪裡開始每次開到 2bb？如果你真的遇到大盲推，從哪裡開始跟得起？',
  feedback:'LJ 起就全開。大盲若推到 15bb，四個位置的 A9o 連只算籌碼都還差一點。到了剩 500 人，最接近門檻的 HJ 也只有 41.16% 權益。',
  sections:[
    {title:'往後一個位置，有時比多幾盲還重要',paragraphs:[
      '剩 750 人，UTG 只開 4.51%。換成下一家的 50bb，A9o 一下就開到 64.53%。坐 LJ 雖然只剩 35bb，但你身後比你深的只剩 CO，已經每次都開。',
      '換剩 500 人，UTG 有 23.5% 開，UTG+1 近九成。在這兩個階段，LJ 和 HJ 都會把這手牌全部開池。你若一直等到 HJ 才開，就把 LJ 的十二組全漏了。'
    ],chart:chart('前面都棄到你，四個位置拿 A9o 開 2bb 的比例',()=>across(front,x=>frequency(x,'A9o')),
      '每張桌子都先固定座位與碼量，再換你坐到不同位置。不能把差距全歸給手上有幾盲。','raise')},
    {title:'9 換 8，先看哪一桌開始猶豫',paragraphs:[
      'UTG 和 UTG+1 拿 A8o 都棄牌。LJ 這時才要想，剩 750 人開 49.24%，剩 500 人開 54.15%。再退一格拿 A7o，LJ 兩桌都不開。',
      '坐到 HJ，A7o 反而分別開 71.28% 和 88.79%。手上的 25bb 比前面三家都短，卻能先玩更多不同花 A。你身後只剩四家，兩盲都不到 20bb。'
    ],chart:chart('同樣的八個決定，改拿 A8o 開池的比例',()=>across(front,x=>frequency(x,'A8o')),
      '這裡 A9o 從 LJ 全開，A8o 要到 HJ。前兩家拿到 A8o，四次都沒有開池。','raise')},
    {title:'越往後開，大盲也推得越多',paragraphs:[
      '你開 2bb，假設其他人都棄。大盲可以補 1bb、加到 5bb 或推 15bb。四個位置和兩個時間點都一樣。',
      '剩 500 人，對 UTG 大盲推 8.28%，對 HJ 推 13.01%。其中 ATo 對 HJ 幾乎每次都推，A8o 卻每次只跟。你拿 A9o，剛好夾在中間。'
    ],chart:chart('大盲面對各位置的 2bb，推 15bb 的整體比例',()=>across(front,x=>rate(x.bb,'R15')),
      '這些是大盲整個範圍的頻率，還沒扣掉你拿走的 A 和 9。','jam')},
    {title:'知道你拿 A9o，再算一次',paragraphs:[
      '原本有十二組 ATo。你拿走 A♠️ 後，剩三張 A，每張配三張不同花 T，只剩九組。這會少碰到一部分原先準備全下的牌。',
      '同樣把大盲每手推牌頻率乘以合法組數，除以 1,225，不利用其他人棄牌資訊。剩 500 人，對 HJ 的 13.01% 降到約 12%，還是比對 UTG 常推。'
    ],chart:chart('扣掉 A9o 後，大盲推 15bb 的條件估計',()=>across(front,x=>percent(allIn(x,'A9o').share)),
      '牌張阻擋能減少遇到全下的次數。要不要跟，則要把剩下能推的牌一手手算進去。','jam')},
    {title:'最接近打平的 HJ 還差多少？',paragraphs:[
      '你已投入 2bb，還要跟 13bb。跟完兩家各有 15bb，加上小盲和前注，爭 31.5bb。只算籌碼要 41.27% 權益。',
      '剩 500 人的 HJ 對這段全下有 41.16%，約少 0.11%。光算籌碼，跟的收益約比棄少 0.035bb。兩邊很近，這個試算沒有再考慮早先幾家棄牌或獎金。'
    ],chart:chart('大盲確實推了，A9o 若跟注的單挑攤牌權益',()=>across(front,x=>percent(allIn(x,'A9o').eq)),
      '從 UTG 到 HJ，大盲推得更多，你面對他的攤牌權益也更高。這不表示開池後一定要跟注。')},
    {title:'別因為不能跟注全下，就把開池一起刪了',paragraphs:[
      '大盲也會平跟。假設你在 HJ 開，只有大盲跟，翻牌 A❤️6🔷3☘️。若他拿 A🔷8♠️，你能用 9 踢腳向他拿價值。這一類底池在剛才的全下比較裡完全沒出現。',
      '看剩 500 人的完整獎金解。LJ 開比棄多 0.02388，HJ 多 0.07645。兩桌都不該因為怕身後那個 15bb 的人，把 A9o 直接丟掉。',
      '剩 500 人，HJ 開到 2bb，其他人棄牌，BB 如果只加到 5bb，HJ 補 3bb 後底池是 11.5bb。假設之後都過牌，籌碼打平點約 26.1%。實戰 BB 還有 10bb 可以下注，手上的牌也和直接推時不同，得重新估計這手牌能實現多少 equity。'
    ],chart:chart('剩 500 人，四個位置開 A9o 減棄牌的 EV',()=>across(front.slice(4),x=>difference(x,'A9o')),
      '前兩家即使開池頻率相差超過 60%，收益仍各自接近棄牌，細微差異可能受收斂影響。','raise',prize)}
  ],
  transfer:'剩 500 人的 HJ，開到 2bb 後若大盲只加到 5bb，還需要 41.27% 才能跟嗎？',
  resolution:'只要再跟 3bb，跟完底池 11.5bb。假設之後都過牌，籌碼門檻約 26.09%。大盲還有 10bb 能打，範圍也換了，不能直接拿剛才的全下權益來比。',
  rule:'開池位置、遇到全下的次數、被推時的權益，依序看完再決定下一步。開得更寬不必同時放寬跟注全下的標準。'
});

export const remainder=opening('remainder','7s7d',co,['CO','40bb','20bb','BB','J9s','A9o'],{
  refs:co.flatMap(x=>[x.bb,x.bb+'-jam']),
  approachStudy:'approach/far/CO/750/77/jam/500',
  title:'CO 有 40bb，77 推到 20bb，為什麼只跟大盲爭 31.5bb？',
  intro:'千人賽剩 750 人，前四家棄牌。你在 CO 拿 7♠️7🔷，有 40bb。BTN 有 20bb，小盲有 10bb，大盲有 15bb。你可以開到 2bb，或直接推到 20bb。',
  question:'如果最後只有大盲跟，輸了這手你會剩 20bb、25bb，還是 30bb？若改開到 2bb 才被大盲推，兩邊比的是同一批手牌嗎？',
  feedback:'只遇到大盲，你輸了還有 25bb。先推和先開再跟，最後都能爭到同一個底池，對手願意跟你全下和自己先推的範圍卻不同。',
  sections:[
    {title:'先把超出對手籌碼的部分拿回來',paragraphs:[
      '你後面最深的 BTN 只有 20bb。推到 20bb 就能讓每個人決定是否跟到全下。若 BTN 和小盲都棄，只有大盲跟，你推出的籌碼裡有 5bb 沒人能跟，退回你面前。',
      '兩人各爭 15bb，另有小盲 0.5bb 和前注 1bb，共 31.5bb。你原本保留 20bb，再拿回 5bb，輸掉仍有 25bb。',
      '如果 CO 推到 20bb，只有小盲跟注，CO 多出的 10bb 就會退回，輸了仍有 30bb。兩家各出 10bb，再加上大盲和前注各 1bb，底池才是 22bb。'
    ],chart:chart('棄到 CO，拿 77 推到有效籌碼 20bb 的比例',()=>across(co,x=>push(x,'77')),
      '剩 750 人推近四分之三，到剩 500 人只推一成多。沒推的 77 全改成開 2bb。','jam')},
    {title:'少推的還有哪幾手？',paragraphs:[
      '把這張桌子搬到剩 500 人，位置和籌碼都不動。J9s 更少全下，兩桌的全下率相差 52.67%。A9o 原本約三成推，現在也幾乎全部改開 2bb。',
      '這三手都沒有變成棄牌。你如果只看原本的全下範圍少了什麼，會以為很多牌不再進底池，其實只是換一個價格。'
    ],chart:chart('CO 改拿 J9s 和 A9o，直接推到 20bb 的比例',()=>compare(co,['J9s','A9o'],push),
      'A9o 有十二組。全下頻率相差 30%，就少推約 3.6 組。J9s 只有四組，全下頻率相差 52.67%，相當於少推約 2.11 組。','jam')},
    {title:'先推，誰最容易得到大盲跟注？',paragraphs:[
      '假設前面兩家已棄到大盲。用他的跟注比例乘上扣掉你兩張牌後的合法組數，除以 1,225，忽略之前其他人的棄牌。',
      '剩 750 人，大盲拿 ATo、KQo 都跟。你拿 A9o 會少碰到三組 ATo。拿 77 也擋掉五組 77，但沒有擋到任何 ATo。算完整個範圍，反而是你拿 77 最常被跟。'
    ],chart:chart('CO 先推，扣掉各手底牌後大盲跟注的機會',()=>compare(co,hands,(x,h)=>percent(call(x,h).share)),
      '剩 500 人時，77 約有 16.04% 被跟，A9o 約 13.68%。這裡沒有算 BTN 或小盲先跟進來的情況。','call')},
    {title:'如果真的被跟，哪一手能分到一半？',paragraphs:[
      '剩 750 人的 77 有 50.57% 權益，剩 500 人只有 49.89%。兩次都在一半附近。J9s 卻都不到四成。',
      'J9s 在第一桌還有六成先推，是因為被跟後的權益只算到其中一條路。三家都棄，你直接贏 2.5bb。有人跟，還要看是哪一位，才能知道你會爭多少。'
    ],chart:chart('只有大盲跟注全下，CO 三手牌各自的攤牌權益',()=>compare(co,hands,(x,h)=>percent(call(x,h).eq)),
      '能不能先推，不需要被跟後必贏一半。決定全下的收益時，還有不攤牌就能贏的底池。')},
    {title:'改成開 2bb，大盲自己推 15bb',paragraphs:[
      '這次大盲能讓你棄牌。剩 750 人，KQo 對你先推每次都跟，遇到 2bb 卻只有 33.3% 推，另外 66.7% 只跟。兩條路即使最後都爭 31.5bb，攤牌組合也不同。',
      '大盲推了，你要再跟 13bb，籌碼門檻約 41.27%。J9s 兩次都差一點。77 兩次都超過 55%。A9o 反而從對跟注範圍約 41%，變成對全下範圍超過 44%。'
    ],chart:chart('CO 先開 2bb，大盲推 15bb，這次你若跟注的權益',()=>compare(co,hands,(x,h)=>percent(allIn(x,h).eq)),
      '跟注的籌碼價格相同，權益要重算。是否值得在獎金賽跟進去，還要看跟與棄的獎金 EV。')},
    {title:'把兩種起手方式放回原解',paragraphs:[
      '不再假設 BTN 和小盲都棄。現在用獎金解直接比較你推到 20bb 和開到 2bb。剩 750 人，77 多推很多，收益卻只多 0.00027。',
      '剩 500 人，77 改開到 2bb 的收益略高。J9s 和 A9o 也都偏向開到 2bb。這些差距都不大，尤其第一桌的 J9s 推得多，顯示值卻略低，可能有收斂誤差。'
    ],chart:chart('CO 直接推到 20bb 減開到 2bb 的 EV',()=>compare(co,hands,(x,h)=>gap(x.id,h,x.jam,x.raise)),
      '這次基準改成開到 2bb。負值表示開到 2bb的收益較高，沒有說直接推不如棄牌。','jam',prize)}
  ],
  transfer:'若你在 CO 先推，這一次只有小盲跟，BTN 和大盲都棄，會剩多少？',
  resolution:'對手只有 10bb，你有 10bb 退回，輸掉還有 30bb。底池是兩家各 10bb，加大盲已放的 1bb 和前注 1bb，共 22bb。',
  rule:'先看身後最深的對手，決定最多能推到哪裡。等到真的有人跟，再看誰跟、多少退回、誰的範圍要重算。'
});
