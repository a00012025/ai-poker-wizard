import {chart} from '../../lesson-chart.js';
import {riverOutcomes} from '../../runout.js';
import {bbPot} from './bb-reraised-study.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {boards} from './small-depth-study.js';
import {count,equity,portion,range} from './short-report-study.js';

const low=bbPot(40,'SB','pairLow'),high=bbPot(40,'SB','pairHigh');
const paired=[low,high].flatMap(boards);
const houses=category=>[paired[0],paired[2]].flatMap(({board,label})=>['SB','BB'].map(seat=>
  [seat+' '+label,count(range(low,seat,board),t=>t.category===category)]));
const fours='9h9d9cAc',hands=['Ts9s','As9s'];
const withNine=read=>hands.map((h,i)=>[['T♠️9♠️','A♠️9♠️'][i],read(h)]);

export const blindBoats=reraiseLesson('blind-boats',low,'T9s',{
  seat:'SB',also:[{...low,depth:35}],tags:['高疊牌面','低疊牌面','公共牌三條','葫蘆','四條'],
  focusByNode:{'br-c35-SB-R3.5':'TT','br-c40-SB-R3.5':'TT'},
  title:'T99 和 TT9 都打七成，最強的牌各在哪一家？',
  lead:{board:'Th9h9d',hero:'SB'},holding:'Ts9s',
  intro:'40bb，棄牌到小盲，他開到 3.5bb，大盲加到 9bb，小盲拿 T♠️9♠️ 跟。底池 19bb，兩家各剩 31bb。翻出 T❤️9❤️9🔷。這裡已經是葫蘆了，還有哪些牌贏我們？',
  question:'把最後一張 9🔷 換成 T🔷。這次大盲還有一手贏我們的牌嗎？如果不知道小盲的底牌，兩張翻牌上又各是誰比較常有四條？',
  feedback:'T99 大盲還有 T☘️T🔷 可以贏小盲。到了 TT9，小盲手裡的 T 連唯一的四條都擋掉了。要解釋小盲整體多常先打，得先暫時忘掉剛才看過的兩張底牌。',
  sections:[
    {title:'先換掉沒有成對的那一張',paragraphs:[
      'T❤️9❤️9🔷，小盲有 71.69% 先打。留下桌上的兩張 9，把 T❤️ 換成 3❤️，領打只剩 0.34%。',
      '現在翻出 T❤️T🔷9❤️。先打的機會也有七成。留下兩張 T，把 9❤️ 換成 2❤️，領打又只剩 0.20%。四張牌面只要有領打，用的都是 40% 底池以內的小注。',
      '35bb 那桌也是先開到 3.5bb，大盲再加到 9bb。小盲在 T99 和 TT9 分別有 70.96% 和 72.17% 先打。這兩桌裡，換掉那張沒有成對的牌，影響比相差 5bb 大得多。'
    ],chart:chart('40bb 小盲跟完 3bet，有幾成會先下注？',()=>paired.map(t=>[t.label,t.bet]),
      '前兩列留下同一對 9，後兩列留下同一對 T。每一組都是兩張紅心。','raise')},
    {title:'有更多三條的，反而是小盲不想打的兩張',paragraphs:[
      '在 993，小盲拿 T9 是三條。到了 T99，這手變成葫蘆。把這些牌分開數，剛好只有三條的比例就從 11.54% 降到 10.45%。',
      'TT2 和 TT9 也一樣。小盲都是前者有比較多三條，後者卻多了一些葫蘆。還有一批容易漏掉的牌，像小盲的 AT、KT、QT、JT，到了 T99 都有 T 和 9 兩對，可以向大盲拿高牌的組合拿價值。',
      '因此光看三條，連哪一張翻牌小盲比較常先打都會猜反。接下來要把最強的幾手分開看。'
    ],chart:chart('小盲的跟注範圍，有多少剛好是三條？',()=>paired.map(({board,label})=>
      [label,portion(range(low,'SB',board),t=>t.category===3)]),
      '葫蘆和四條都先拿掉，分母仍然是小盲扣完三張公共牌後的所有組合。')},
    {title:'大盲有 TT 和 99，怎麼還是小盲的葫蘆多？',paragraphs:[
      '小盲開了 T9s 或 T9o，只要大盲加到 9bb 就全部跟注。這兩手在大盲卻只跟 3.5bb。也就是說，大盲這次已經加過注，他的範圍裡沒有 T9。',
      '發出 T99，還有兩種同花、四種不同花的 T9 能用。小盲有 1.492 組 T9s 和 0.864 組 T9o，加起來約 2.36 組。把牌面換成 TT9，T9 剩下的花色數量完全一樣。',
      '再補上口袋對。大盲拿 TT 高達 95.5% 加到 9bb，拿 99 卻只有 21%。T99 上用來做葫蘆的是 TT，換成 TT9 就得靠 99。這就是大盲兩列差距這麼大的原因。'
    ],chart:chart('未指定底牌，兩家各有幾組葫蘆？',()=>houses(6),
      'T99 小盲另有 1.722 組 TT，TT9 則有 2.52 組 99。葫蘆多寡是一件事，哪一手比較大又是另一件事。',null,' 組',2)},
    {title:'同樣的兩組口袋對，換個位置就變四條',paragraphs:[
      'T99 上，只剩一種 99 可以做成四條。小盲留下 0.84 組，大盲剩 0.21 組。換成 TT9，這次剩一種 TT，反而大盲有接近一整組，小盲只剩 0.574 組。',
      '有四條的一方換了，剛才兩張翻牌的領打率卻差不到 2%。決定能不能頻繁打小注，還得看兩家拿得到多少次三條、一般的兩對和沒中的高牌。'
    ],chart:chart('還沒看自己的牌，兩家各有幾組四條？',()=>houses(7),
      '先不指定任何一方的手牌，才能比較兩家的原始範圍。翻開自己的 T♠️9♠️，這四列就會全部歸零。',null,' 組',0)},
    {title:'輪到手裡這一組 T♠️9♠️',paragraphs:[
      '回到 T❤️9❤️9🔷。手裡還有一張 9，大盲已經湊不到四條。可是他拿 T☘️T🔷 就有更大的葫蘆。剩下兩條街，小盲只有等 9☘️ 出現，才能靠四條贏。這張牌在四十五張裡，轉牌或河牌發出都可以，所以有 2 除以 45 的機會。',
      '實際上這一手 TT 只剩 0.955 組，連大盲範圍的 1% 都不到。把他會加到 9bb 的所有手牌算回來，小盲拿 T♠️9♠️ 在 T99 上還有 96.92% 的權益。',
      '換成 TT9，小盲已經是最大葫蘆，對大盲完整範圍有 97.71%。即使沒有一手現在打贏我們，後面仍有兩張牌要發。'
    ],chart:chart('小盲拿 T♠️9♠️，換成整個範圍有差多少？',()=>[
      ['T99 對 TT',showdown('Th9h9d','Ts9s','TcTd')],
      ...[paired[0],paired[2]].map(t=>[t.label+' 全範圍',equity(low,'BB',t.board,'Ts9s')])
    ],'第一列固定大盲 T☘️T🔷。後兩列都用翻前加到 9bb 的範圍，還沒有假設他會跟哪一個大小。')},
    {title:'如果翻牌直接給你四條呢？',paragraphs:[
      '只換翻牌。9❤️9🔷9☘️，小盲拿 T♠️9♠️。這一張報表裡小盲的領打率顯示為 0%，大盲看到過牌有 90.32% 下注。小盲過牌後，大盲有很多機會主動下注。這個數字算的是整個範圍，還沒扣掉小盲的 9♠️。',
      '假設轉牌來 A☘️，大盲拿 A❤️A🔷。剛才小盲已經有四條，現在卻有一張牌不想看到。點選 A♠️，看看兩家最後怎麼比。',
      '現在小盲拿 A♠️9♠️。還是四條 9，差別在於剛才唯一會輸的那張牌已經被自己拿走。'
    ],chart:chart('轉牌 A☘️，大盲拿 A❤️A🔷，小盲有幾張河牌會輸？',()=>withNine(h=>
      riverOutcomes(fours,h,'AhAd').filter(x=>x.result===-1).length),
      '要做出更大的四條，對手得先有一對口袋 A。拿 KK 的對手即使河牌再來一張 K，也只有葫蘆。',null,' 張'),
      riverStudy:{board:fours,seats:['SB','BB'],hands:[hands,['AhAd','KdKs']],initial:'As'}},
    {title:'這一張牌值得在牌桌上擔心嗎？',paragraphs:[
      '固定轉牌 A☘️，小盲拿 T♠️9♠️，會遇到約 110 組大盲底牌。裡面只有 2.895 組 AA，這些組合裡，只有四十四分之一會在河牌反超。兩個比例乘起來，小盲大概一萬次輸六次。',
      '拿 A♠️9♠️ 則永遠不會輸。但是原本三種能拿 AA 的方式，現在只剩一種。你拿走一張 A 的同時，也擋掉兩種很可能願意跟注大注的葫蘆。',
      '遇到這種接近穩贏的局面，優先想還有哪些牌願意跟注。再看自己的另一張底牌，會不會剛好拿掉想讓對手跟注的牌。'
    ],chart:chart('公共牌 999A，大盲剩幾組 AA？',()=>withNine(h=>
      count(range(low,'BB',fours,h),t=>t.hand==='AA')),
      '用大盲翻前的加注範圍當基準，沒有再按翻牌或轉牌的行動篩過。0.965 組是翻前拿 AA 有 96.5% 加注乘上最後一種花色。',null,' 組')}
  ],
  transfer:'如果轉牌改發 K☘️，手裡的 A♠️ 還能阻止對手在河牌補成更大四條嗎？',
  resolution:'不能。這次需要擋的是 K。大盲拿兩張 K，加上桌上一張，還有最後一張 K 可以贏。',
  rule:'要解釋兩家在一張翻牌上的下注頻率，先不指定底牌。真的拿到一手大牌，再把自己的兩張扣回去，看最強的對手還有幾組，願意跟注的對手又少了幾組。'
});
