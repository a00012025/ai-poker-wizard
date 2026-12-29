import {chart} from '../../lesson-chart.js';
import {round} from './short-report-study.js';
import {mass,share} from './ring-four-table.js';
import {blinds} from './ring-four-checks.js';

const mono=blinds('mono');
const [short,long]=mono;
const [ace,ten]=long.examples.map(e=>e.board);
const flush=r=>r.category===5;
const straight=r=>r.category===4;

export const threeHearts=long.lesson('three-hearts','87o','AKs',{
  lead:{board:'Th9h6h'},
  title:'盲戰 40bb，三張紅心，順子能讓 A 高同花一張都追不到嗎？',
  tags:['BvB','35bb','同花面','順子','同花順'],compare:[short],
  focusByNode:{[short.flat]:'TT',[short.raise]:'AKs',[long.raise]:'AKs'},
  holding:'AhKh',
  intro:'40bb，小盲開到 3.5bb，大盲加到 9bb，小盲再加到 17bb，大盲跟注。翻牌 T❤️9❤️6❤️。你在小盲拿 A❤️K❤️，已經有 A 高同花。大盲翻開 8❤️7☘️，現在只有順子。下一張如果是紅心，哪一張最糟？',
  question:'紅心一共有十三張，扣掉已經看見的六張，七張紅心都對你有利嗎？',
  feedback:'你最不想見到 7❤️。大盲用手上的 8❤️ 補成 6 到 T 的同花順。轉牌只要這樣發，你在河牌就連平分都做不到了。',
  transfer:'換成大盲拿 8♠️7☘️，轉牌仍是 7❤️。河牌出 8❤️，手上的 A❤️K❤️ 能湊出更高的同花順嗎？',
  resolution:'不能。桌上是 6 到 T 的同花順。你至少得有 J❤️ 才有辦法往上接，A❤️K❤️ 做成的 A 高同花贏不了同花順，兩家最後都用桌面平分。',
  rule:'比較同花面，先把能有兩張同花底牌的人找出來。再把順子依花色分開，看看補同花順的那張牌是讓對手反超，還是只讓兩家平分。',
  sections:[
    {title:'先換一張同花面，兩家可能一手成花都沒有',paragraphs:[
      '先翻 A❤️T❤️5❤️。小盲手上的 A❤️K❤️ 已經不可能出現，換成 A♠️K♠️。35bb 的對照桌，開池和 3bet 都一樣，小盲只加到 15bb。',
      '35bb 的小盲加到 15bb 的同花牌只有 AKs、AJs。大盲先加到 9bb 再跟 15bb 的同花牌只有 AQs。三手都需要 A❤️ 才能成花，這張牌已經在桌上。',
      '40bb 的大盲多了 AJs 和 ATs 跟注，一樣拿不到 A❤️。小盲卻多了一點 KJs 加到 17bb，剛好有 K❤️J❤️，權重約 0.004 組。'
    ],chart:mass('A❤️T❤️5❤️，兩家各有多少已經成花的手牌',()=>['open','call'].flatMap((seat,i)=>
      mono.map(l=>[l.depth+'bb '+(i?'大盲':'小盲'),l[seat].n(flush,ace)])),
      '先只扣公共牌。要在翻牌成花，兩張底牌都得是紅心，不能把只有一張紅心的聽牌一起算進來。')},
    {title:'回到 T❤️9❤️6❤️，這次連順子都要看碼量',paragraphs:[
      'A❤️ 回到牌堆。小盲加到 15bb 的牌有約 0.12 組成花，加到 17bb 的牌有約 1.09 組。看起來差很多，但分別除以各自翻牌還能用的手牌，兩邊都約占 5.71%。',
      '大盲在這裡能靠 87 直接成順。35bb，87o 都只跟 3.5bb。40bb 有約 9% 加到 9bb，這些牌面對 17bb 約 96% 跟注，留下約 1.03 組。每一種都剛好能做成 6 到 T 的順子。',
      '你可能也想到 8❤️7❤️。兩桌的大盲拿 87s 都只跟開池的 3.5bb。現在你才可以放心把手上的 A❤️K❤️ 當成雙方實際範圍裡最大的成牌。'
    ],chart:mass('T96 同花面，大盲有多少順子和同花',()=>[straight,flush].flatMap((keep,i)=>
      mono.map(l=>[l.depth+'bb '+(i?'同花':'順子'),l.call.n(keep,ten)])),
      '大盲的 87 都是不同花，沒有同花順。大盲的同花都會用到 A❤️，所以小盲真的拿紅心 AK 時，這批同花一組也不剩。')},
    {title:'你有同花，最希望哪種牌繼續？',paragraphs:[
      '大盲的 87o 有一半拿了一張紅心，另一半沒有。你對有紅心的這批順子有 95.56% 權益。對沒有紅心的順子，990 種轉河之中只會平分一次，權益達到 99.95%。',
      '現在讓大盲改拿 T♠️T🔷。他現在只是暗三條，發完轉河卻能從你這裡分走約 34.49%。桌上任一點數再出現，都能幫他做成四條或葫蘆。兩張新牌如果點數一樣，也能湊成葫蘆。',
      '假設下注能留下這兩批牌，你更希望他跟的是順子。至於 A♠️K♠️ 剛好相反，面對同一組 TT 只剩約 5%，碰上 87o 也只剩約 3%。'
    ],chart:chart('T96，兩種 AK 對大盲全部翻前跟注',()=>mono.flatMap(l=>
      ['AsKs','AhKh'].map((h,i)=>[l.depth+'bb '+(i?'紅心':'黑桃'),l.call.vs(h,undefined,ten)])),
      '40bb 黑桃 AK 的權益少了約 8%，紅心 AK 的差距卻不到 1%。兩手牌各自擋掉的同花和聽牌不同。')},
    {title:'發 7❤️，看同一張河牌能讓誰贏',paragraphs:[
      '大盲拿 8❤️7☘️，轉牌就有同花順。A 高同花補一張牌做不出更大的同花順，大盲的 8❤️ 也不可能再發到桌上讓你平分。',
      '換成 8♠️7☘️，大盲的順子還是輸你，想平分只剩 8❤️。這兩手的差別，在於那張 8❤️ 到底在誰手上。',
      '最後換成 T♠️T🔷。大盲能靠最後一張 T、三張 9、三張 6 和三張 7 贏你，還有一張 8❤️ 能平分。兩家都看得到的四張紅心，對這三手牌各有不同的意義。'
    ],chart:chart('T❤️9❤️6❤️7❤️ 上，小盲紅心 AK 對三手底牌的權益',()=>[
      ['對 8❤️7☘️',share(ten+'7h','AhKh','8h7c')],['對 8♠️7☘️',share(ten+'7h','AhKh','8s7c')],
      ['對 T♠️T🔷',share(ten+'7h','AhKh','TsTd')]],
      '以下都用 40bb 翻前能到達的底牌。試著固定河牌為 9♠️，替大盲換一手牌。'),
      riverStudy:{board:ten+'7h',seats:['SB','BB'],hands:[['AhKh'],['8h7c','8s7c','TsTd']],initial:'9s'}},
    {title:'哪張同花面比較常讓兩家都過牌？',paragraphs:[
      '兩桌都有雙方行動的 1,699 類、21,400 種翻牌中，同花面有 283 類、1,132 種。兩家都過牌的平均，從 35bb 的 2.91% 增到 40bb 的 6.44%。',
      '在 AT5，小盲過牌從 65.68% 降到 34.88%。大盲遇到過牌更常 check back，但小盲少過太多次，兩家都過的機會仍然少了約 7%。這一張幾乎沒人能有同花，35bb 卻有四分之一的機會雙方過牌。',
      'T96 則從約 0.55% 增到 20.05%。40bb 小盲有 47.68% 過牌，大盲在這些機會裡有 42.05% 過牌。你拿紅心 AK 時，要問的是大盲會不會拿 87 主動打，或更願意拿它跟你的下注。單靠同花面的平均回答不了這件事。'
    ],chart:chart('同花面裡，雙方過牌降最多和升最多的例子',()=>['AT5','T96'].flatMap((b,i)=>
      mono.map(l=>[l.depth+'bb '+b,round(l.examples[i].through)])),
      '每張翻牌都分開把小盲過牌和大盲 check back 的百分比相乘，再換算成每百次的頻率。','call')},
  ],
});
