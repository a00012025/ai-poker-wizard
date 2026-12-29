import {chart} from '../../lesson-chart.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {count,equity,group,portion,range} from './short-report-study.js';

const games=[30,50].map(depth=>({depth,pot:'3bet',opener:'SB',defender:'BB',role:'oop',family:'mono'}));
const board='Ah8h2h',short=games[0];
const both=(label,read)=>games.map(m=>[m.depth+'bb '+label,read(m)]);
const flush=t=>t.category===5;
const hands=['5h4h','6h4h'],labels=['5❤️4❤️','6❤️4❤️'];
const compare=(label,read)=>hands.map((h,i)=>[labels[i]+label,read(h)]);

export const blindWheel=reraiseLesson('blind-wheel',short,'54s',{
  seat:'SB',also:[games[1]],focusByNode:{'c30-BB-SB':'94s','c50-BB-SB':'JTs'},
  tags:['同花面','同花','同花順','阻擋'],
  title:'A82 全紅心，誰有大同花？先看大盲會用哪幾手加注',
  lead:{board:'Ah8h2h',hero:'SB'},holding:'5h4h',
  intro:'30bb，小盲開到 3.5bb，大盲加到 9bb，小盲拿 5❤️4❤️ 跟。底池 19bb，兩家各剩 21bb。翻牌 A❤️8❤️2❤️。兩張底牌都很小，先打會不會遇到更大的？',
  question:'先想一下。大盲拿到 K❤️Q❤️、J❤️T❤️、9❤️4❤️，翻前各有多常加到 9bb？',
  feedback:'前兩手都只跟注。最後那一手有約 4% 加到 9bb，偏偏 4❤️ 在我們手上。這一桌的大盲找不到一手已經成花的牌。轉牌還是有很多張不想看到。',
  sections:[
    {title:'兩桌都跟到 9bb，同花面上誰先打？',paragraphs:[
      '先把底牌蓋起來，從整組三張同花色的翻牌看。30bb 小盲有 37.05% 先打，50bb 只有 17.37%。兩桌翻前大小完全相同，翻牌也都是 19bb。',
      '分開看下注尺寸，40% 底池以內就差了 13%。更大的注，30bb 還有約 10.8%，50bb 只剩約 4.3%。這兩桌裡，籌碼淺的小盲兩種大小都打得更多。',
      '縮小到剛才的 A❤️8❤️2❤️，30bb 小盲有 36.86% 先打。為什麼有這個本錢？要從大盲拿哪些同花牌加到 9bb 開始看。'
    ],chart:chart('小盲在同花面上的領打率',()=>[
      ...both('所有下注',m=>group(m).bet),...both('四成以內',m=>group(m).small)
    ],'下面兩列是上面兩列的一部分。分母都是整組同花面，小注和大注加起來才是所有下注。','raise')},
    {title:'大盲最喜歡加注的兩手同花牌都用不到',paragraphs:[
      '30bb，大盲拿到 AKs 和 AQs，四組都加到 9bb。可是一翻出 A❤️，能在這裡成花的那兩組都不見了。即使大盲拿 A☘️K❤️ 也只有頂對加最大同花聽牌。',
      '剩下有加到 9bb 的同花牌只剩 94s 和 92s。2❤️ 也在桌上，還有機會的就只剩 9❤️4❤️。把翻前 4% 會加注算進來，等於 0.04 組，約占大盲範圍的 0.07%。',
      '50bb，大盲會用約 43% 的 JTs、28% 的 76s，甚至一成的 KQs 加到 9bb。這次同一張 A❤️ 已經擋不完了。'
    ],chart:chart('同樣翻出 A❤️8❤️2❤️，誰有兩張紅心？',()=>['SB','BB'].flatMap(seat=>
      both(seat,m=>portion(range(m,seat,board),flush))),
      '只扣三張公共牌，兩家各自的範圍當分母。50bb 沿用同一張翻牌，比較手牌組成。上一張圖的下注頻率用的是整組同花面。')},
    {title:'手裡有一張 4❤️，還需要擔心什麼？',paragraphs:[
      '把小盲的 5❤️4❤️ 翻開。30bb 大盲最後那一手成花的機會也沒了。可是只拿一張 K❤️ 的，從 A☘️K❤️ 到 K❤️K🔷 都算進去，還有 4.56 組。',
      '一張 K❤️ 的威脅和兩張紅心不一樣。大盲現在還落後，卻有機會反超。小盲如果先打，這些頂對、口袋 K 和其他帶 K❤️ 的牌，都可以是願意跟注的牌。',
      '換到 50bb，5❤️4❤️ 還是擋住 9❤️4❤️、K❤️5❤️ 和 J❤️5❤️。這次大盲卻還有 K❤️Q❤️、K❤️T❤️、J❤️T❤️、7❤️6❤️、9❤️3❤️，合計 1.13 組。這五手現在全都贏我們。'
    ],chart:chart('固定小盲 5❤️4❤️，大盲分別有幾組？',()=>[
      ...both('已成花',m=>count(range(m,'BB',board,hands[0]),flush)),
      ...both('單張 K❤️',m=>count(range(m,'BB',board,hands[0]),t=>!flush(t)&&t.combo.includes('Kh')))
    ],'單張 K❤️ 指只有一張紅心，而且剛好是 K。成花的 K❤️Q❤️ 只計在前兩列。',null,' 組')},
    {title:'轉牌發 8🔷，大盲還有幾張牌能反超？',paragraphs:[
      '大盲拿 A☘️K♠️。現在兩對，還有兩張 A、兩張 8 可以做成葫蘆。把 K♠️ 換成 K❤️，桌上三張紅心，小盲有兩張，大盲一張，應該還有七張紅心吧？',
      '試著先選 A☘️K❤️ 和河牌 3❤️。小盲拿 6❤️4❤️ 的時候，大盲七張紅心全贏，加上四張葫蘆，一共有十一張。現在把小盲換回 5❤️4❤️。',
      '3❤️ 讓小盲用 A、2、3、4、5 做成同花順。大盲少贏一張，只剩十張。看起來比較小的同花，遇到對手聽最大的時候，多保住了一張紅心。'
    ],chart:chart('從翻牌發完轉河，小盲兩種同花的攤牌權益',()=>[
      ...compare(' 對 A☘️K♠️',h=>showdown(board,h,'AcKs')),
      ...compare(' 對 A☘️K❤️',h=>showdown(board,h,'AcKh'))
    ],'上圖從翻牌開始算，對手拿同一種頂對，差別在 K 有沒有紅心。下方固定轉牌 8🔷，算四十四張河牌。'),
      riverStudy:{board:board+'8d',seats:['SB','BB'],hands:[hands,['AcKh','AcKs']],initial:'3h'}},
    {title:'和 6❤️4❤️ 比，這一張 3❤️ 有多重要？',paragraphs:[
      '回到 30bb，讓大盲拿會加到 9bb 的全部牌。對沒有紅心的手牌，兩種同花都分到約 98%。只看單張 K❤️，5❤️4❤️ 有 73.81%，6❤️4❤️ 卻只有 69.46%。',
      '擴大到完整範圍，差距剩下不到 1%。而且小盲把 5❤️ 換成 6❤️，大盲的範圍也跟著變動。要怎麼知道單獨換自己這張牌的影響？',
      '讓大盲兩次都不能拿 5❤️ 或 6❤️，剩下完全相同的 53.53 組。這次 5❤️4❤️ 的權益還是比較高。擋住不同的對手，沒辦法完全解釋這個差距。'
    ],chart:chart('30bb，兩次都讓大盲拿一樣的牌再算一次',()=>[
      ...compare(' 全範圍',h=>equity(short,'BB',board,h)),
      ...compare(' 同一批牌',h=>equity(short,'BB',board,h,t=>!t.combo.includes('5h')&&!t.combo.includes('6h')))
    ],'後兩列只固定大盲能拿的兩張底牌。兩次發轉河，仍然各自從實際沒出現的牌裡發。')},
    {title:'50bb 的小盲也有更多同花，為什麼反而少打？',paragraphs:[
      '只靠同花多寡推不出領打率。50bb 小盲在 A82 的同花占比超過一成，但大盲也多了能用來對抗的成牌。即使小盲固定拿 5❤️4❤️，大盲約 0.79% 的牌還是已經成了同花。',
      '把這些牌全部拿掉，小盲的權益從 88.36% 回到 89.04%，只差不到 1%。和 30bb 的 88.86% 比也很接近。這一手小同花對完整範圍的強度，解釋不了整組翻牌將近 20% 的差距。',
      '再想一手沒成花的牌。假設小盲打 6bb 被跟，轉牌底池 31bb。30bb 小盲剩 15bb，半池就能推完。50bb 還剩 35bb，碰到第四張紅心，手上的一對要再承擔超過一池的壓力。這些牌也得一起安排是先打還是過牌。'
    ],chart:chart('拿 5❤️4❤️，翻牌直接發到底能分多少？',()=>[
      ...both('全範圍',m=>equity(m,'BB',board,hands[0])),
      ['50bb 去成花',equity(games[1],'BB',board,hands[0],t=>!flush(t))]
    ],'最後一列只移除大盲已成同花的牌，保留一張紅心。打 6bb 是拿來比較後手的假設，報表沒有指定 5❤️4❤️ 要打這個大小。')}
  ],
  transfer:'如果大盲 30bb 拿 JTs 也會常常加到 9bb，剛才拿 4❤️ 就能排除同花的判斷還能用嗎？',
  resolution:'不能。J❤️T❤️ 沒有碰到 4❤️，會完整留下來。對手有沒有用這類同花牌 3bet，會直接改變我們能刪掉哪些成牌。',
  rule:'遇到同花面，先從翻前排掉不會在這裡的同花牌。再把兩張同花色和只有一張的分開看。前者可能已經領先你，後者現在仍可能跟注，轉牌卻有機會反超。'
});
