import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {rate} from '../core/board-measures.js';
import {round} from './short-report-study.js';
import {has,mass,share} from './ring-four-table.js';
import {blinds} from './ring-four-checks.js';

const both=blinds('run');
const [short,long]=both;
const [ace,jack]=short.examples.map(e=>e.board);
const hero='KsKc';
const straight=r=>r.category===4;
const first='f40-sb-bb-JhTd9h',checked=first+'-X';

export const missedQueen=short.lesson('missed-queen','TT','KK',{
  lead:{board:'AhKhQd'},
  title:'盲戰 35bb，AKQ 和 JT9，哪張三連真的有人拿到順子？',
  tags:['BvB','40bb','三連','暗三條','同花順'],compare:[long],
  extra:[first,checked],
  focusByNode:{[short.raise]:'KK',[long.raise]:'KK',[long.flat]:'Q8o',[first]:'KK',[checked]:'Q8o'},
  holding:'KsKc',
  intro:'35bb，你在小盲拿 K♠️K☘️ 開到 3.5bb。大盲加到 9bb，你再加到 15bb，他跟注。翻出 A❤️K❤️Q🔷，你有暗三條。改成 J❤️T🔷9❤️，剩下超對和一張 Q 就能補成的順子。你最擔心對手拿哪一種順子？',
  question:'如果你想到了 JT、KQ、Q8、87，這些牌在 35bb 都會先加到 9bb 再跟 15bb 嗎？',
  feedback:'這四手剛好都沒有走到這裡。換成 40bb，大盲跟到 17bb 的範圍多了 Q8o 和 87o。這時你手上雖然有兩張 K，卻一組順子都沒擋到。',
  transfer:'40bb，翻牌 J❤️T🔷9❤️，轉牌 K❤️。你拿 K♠️K☘️，大盲有 Q☘️8❤️。河牌 Q❤️ 讓桌上出現 K 高順子，可以平分嗎？',
  resolution:'大盲用 8❤️ 配上 K❤️、Q❤️、J❤️、9❤️ 已經成花。你沒有紅心，只有桌上的順子。換成河牌 Q♠️，桌面仍是順子，紅心卻少了一張，這時才平分。',
  rule:'三連牌先按加注和跟注找出能到翻牌的順子。再發一張轉牌，檢查原本能反超的牌會不會只剩平分，甚至幫對方補成同花順。',
  sections:[
    {title:'JT 先在哪一注離開了？',paragraphs:[
      '在 AKQ 上，能做成順子的是 JT。兩桌大盲用 JTs、JTo 都只跟 3.5bb。換到小盲，拿這兩手開池遇到 9bb 也都只跟。雖然桌上三張相連，兩邊的 4bet 底池都找不到順子。',
      '換到 JT9。35bb 的小盲拿 KQo 大部分跟 9bb，剩下一點直接全下。大盲拿 KQo、Q8o、87o 都跟 3.5bb。翻前照這樣打完，兩家仍然沒有順子。',
      '40bb 小盲改加到 17bb，這次有 0.624 組 KQo 做成最大順。大盲能用 1.32 組 Q8o 和約 1.03 組 87o 做成另外兩種順子，卻一組 KQ 都沒有。'
    ],chart:mass('40bb，先不看你手上的 KK，三連牌上誰有順子',()=>[ace,jack].flatMap((b,i)=>
      ['open','call'].map((seat,j)=>[(i?'JT9':'AKQ')+(j?' 大盲':' 小盲'),long[seat].n(straight,b)])),
      '兩桌的 87s 都留在單次加注底池。40bb 多出來的小順子是不同花的 87。')},
    {title:'翻牌沒有順子，暗三條還怕誰？',paragraphs:[
      '回到 AKQ。35bb 的大盲有約 0.98 組 AA 讓你落後，也有約 0.18 組 QQ 落後你。到 40bb，他的 QQ 遇到 17bb 都推，AA 卻有約 2.90 組能跟到翻牌。',
      '你手上的兩張 K 在這張牌面一組 AA、QQ 都沒擋到。你倒是擋掉了不少只剩中對的 Kx。想把底池造大，可以再看大盲願不願意用有卡順的 AT 或 AJ 跟注。',
      '換成 JT9，桌上沒有 A 幫你擋 AA。40bb 大盲的 AA 還有約 5.80 組，都領先你的 KK。再算上三條和順子，對方光是現在贏你的這三批牌，就有將近十一組。'
    ],chart:chart('小盲的黑桃 K 和梅花 K，對大盲所有翻前跟注',()=>[ace,jack].flatMap((b,i)=>
      both.map(l=>[l.depth+'bb '+(i?'JT9':'AKQ'),l.call.vs(hero,undefined,b)])),
      '從 35bb 到 40bb，兩張翻牌的 KK 都少了一些權益，JT9 的差距更大。')},
    {title:'補一張 Q 就夠了嗎？',paragraphs:[
      '40bb，JT9 上的大盲如果有 87o，牌堆還有四張 Q。你補一張就能做成 K 高順。碰到 Q8o，他拿掉一張 Q，剩下三張。把花色和轉河兩張一起考慮，你對 87o 有約 20%，對 Q8o 剩 15% 左右。',
      '對手換成 TT。你多了兩張 K 能直接反超他的暗三條。可是轉牌給你 Q，河牌再疊 9，大盲就改用葫蘆贏你的順子。轉牌能超前的牌，還不一定能讓你贏下整個底池。',
      '大盲拿 AA 也怕你的 Q 和 K。想知道大盲願意拿哪些牌跟注全下，得先想他拿超對、暗三條和兩種順子各會怎麼打。下面先把四種對局分開算，不預設他一定跟注。'
    ],chart:chart('40bb，JT9 上 KK 對四批領先你的牌',()=>['Q8o','87o','AA','TT'].map(h=>
      ['對 '+h,long.call.vs(hero,has(h),jack)]),
      '每列先扣掉你的兩張 K 和桌面，再用這一手牌所有可能的花色算攤牌權益。')},
    {title:'轉牌中了 K，怎麼還要再扣一張？',paragraphs:[
      '轉牌 K❤️。大盲亮出 Q❤️8♠️，現在他有 K 高順子。你有三條 K，想靠最後一張 K 做四條，或讓 J、T、9 任一點數重複做成葫蘆。照這樣算好像有十張能贏。',
      '試試 T❤️。你有三張 K 帶兩張 T，對方卻用 K❤️、Q❤️、J❤️、T❤️、9❤️ 湊成同花順。能贏的只剩九張。河牌若改成三張沒有紅心的 Q，兩家都用桌面平分。',
      '把大盲底牌的紅心從 Q 移到 8，改成 Q☘️8❤️。這次 T❤️ 不能再讓他做成同花順，十張都能贏。但三張 Q 裡現在有 Q❤️，這一張你連平分都拿不到。'
    ],chart:chart('J❤️T🔷9❤️K❤️，小盲 KK 對三手順子的權益',()=>[
      ['對 Q❤️8♠️',share(jack+'Kh',hero,'Qh8s')],['對 Q☘️8❤️',share(jack+'Kh',hero,'Qc8h')],
      ['對 8🔷7♠️',share(jack+'Kh',hero,'8d7s')]],
      '平分算一半。下圖先固定河牌 T❤️，把紅心從大盲的 Q 換到 8，再試試 87。'),
      riverStudy:{board:jack+'Kh',seats:['SB','BB'],hands:[[hero],['Qh8s','Qc8h','8d7s']],initial:'Th'}},
    {title:'AKQ 和 JT9，哪一張更常讓大盲決定打不打？',paragraphs:[
      '兩桌都有雙方行動的 1,699 類、21,400 種翻牌中，三連有 39 類、588 種。35bb 小盲在這些三連平均過牌 4.58%，40bb 增到 26.93%。雙方過牌從 2.20% 增到 8.17%。',
      '看 AKQ，結果反過來。小盲過牌從 18.88% 降到 2.19%。大盲面對過牌雖然從約 34% 增到約 65% 過牌，但很少有機會。兩家都過從約 6.36% 降到 1.43%。',
      '在 JT9，小盲過牌從 10.87% 增到 72.68%。40bb 大盲遇到過牌時，只有 36.04% check back，兩家都過仍然達到 26.19%。所以你想研究小盲過牌以後，兩家手上的強牌怎麼打，這一張比 AKQ 更常讓你看到那個決定。'
    ],chart:chart('兩家都過牌，三連裡變化最大的兩端',()=>['AKQ','JT9'].flatMap((b,i)=>
      both.map(l=>[l.depth+'bb '+b,round(l.examples[i].through)])),
      '這裡用兩家的整體過牌率估算。40bb 在 JT9 上，小盲整體約 73% 過牌，單看 K♠️K☘️ 卻只有 42.3%。','call')},
    {title:'你拿 KK 過牌，碰上順子一定會挨一注嗎？',paragraphs:[
      '回到 40bb 的 J❤️T🔷9❤️。你在小盲拿 K♠️K☘️ 過牌。大盲如果有 Q☘️8❤️，約 66% check back。改成 8❤️7♠️，順子小了一級，卻只有 4.8% check back，剩下 95.2% 都打 3.5bb。',
      '大盲拿 T♠️T❤️ 有暗三條，約 73% 也過牌。換成 A❤️Q❤️，同時聽最大同花和雙頭順，過牌也超過九成。兩家都過牌，對手仍可能握著強牌。',
      '如果他打了 3.5bb 呢？先扣掉你手上的兩張 K。能跟你同時拿到的 Q8o 和 87o 合計約 2.35 組，其中約 1.76 組會打 3.5bb。大盲所有打這個尺寸的牌有約 8.47 組，所以你遇到小注時，約 21% 會碰上順子。',
      '換成大盲打 8.75bb，這兩種順子一手都沒有，反而是 AA 占了約 72%。你用 KK 對 AA 和順子都落後。轉牌補一張 K，能反超 AA，碰上順子卻還得等河牌再疊一張。'
    ],chart:chart('40bb，JT9 上小盲過牌後，大盲拿哪一手最常 check back',()=>
      ['Qc8h','8h7s','TsTh','AhQh'].map(h=>[boardText(h),rate(checked,'X',h)]),
      '每列只問大盲拿到這兩張牌時多常過牌。他看不到你的 KK。要從下注尺寸反推他拿到順子的機會，才把你的兩張 K 扣掉。','call')},
  ],
});
