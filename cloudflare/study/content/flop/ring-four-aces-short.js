import {chart} from '../../lesson-chart.js';
import {round} from './short-report-study.js';
import {has,mass,share} from './ring-four-table.js';
import {blinds} from './ring-four-checks.js';

const dry=blinds('aceDry');
const [thirty,forty]=dry;
const [eight,three]=thirty.examples.map(e=>e.board);
const boardPair=(name,calc)=>[[name+' A98',calc(eight)],[name+' A93',calc(three)]];

export const dryNine=thirty.lesson('dry-nine','TT','AKs',{
  lead:{board:'Ah9d8c'},
  title:'盲戰 35bb，A93 多了一批兩對，為什麼你的 AK 反而更好？',
  tags:['BvB','40bb','單 A 彩虹','後門順','阻擋牌'],compare:[forty],
  focusByNode:{[thirty.raise]:'AKs',[forty.raise]:'AKs'},
  holding:'AsKs',
  intro:'35bb，你拿 A♠️K♠️ 在小盲開到 3.5bb。大盲加到 9bb，你加到 15bb，他跟注。翻牌 A❤️9🔷8☘️，你的頂對打得過 A3。把 8☘️ 改成 3☘️，對方的 A3 變成兩對，你在這一桌反而更願意跟他的全部手牌比到河牌。',
  question:'除了數一數現在有多少牌贏你，你還會去看大盲的哪幾手牌？',
  feedback:'找 TT、J8 和 T8。把 8 換成 3，後面兩手從底對變成沒有一對。最容易漏掉的是 TT，一樣落後你的頂對，兩張翻牌能追上的機會卻不同。',
  transfer:'在 A❤️9🔷8☘️J❤️，你拿 A♠️K♠️，大盲有 J☘️8🔷。河牌 9♠️ 讓你變成兩對。能反超對方的兩對嗎？',
  resolution:'能。你有 A 和 9 兩對，對方改用 J 和 9 兩對，踢腳用桌上的 A，原本那對 8 已經用不到。你的 A 對比他的 J 對大。',
  rule:'看到單 A 彩虹面，換一張低牌時同時檢查對手新中的兩對、少掉的一對和口袋對能不能跑出順子。三種變化常常指向不同方向。',
  sections:[
    {title:'大盲在小盲過牌後，這次比較常過牌',paragraphs:[
      '先對照 40bb。開池和 3bet 尺寸一樣，小盲加到 17bb。兩桌只取都有雙方行動的 1,699 類翻牌，當中單 A 彩虹有 22 類、528 種，像 A98 和 A93，翻牌都還不能成順。',
      '若每種都看一次，大盲面對過牌時 check back 的平均，從全部共同牌面的 62.69% 降到 53.38%。單 A 彩虹這一組反過來，從 56.74% 升到 60.04%。',
      '這個差別有多常用得到？兩桌在這一組，小盲平均都不到 0.2% 過牌。你坐大盲，更常要處理的是小盲下注。回到小盲手上的 AK，看看大盲有什麼牌。'
    ],chart:chart('每種翻牌各算一次，大盲面對過牌有多常 check back',()=>[
      ...blinds('all').map(l=>[l.depth+'bb 全部共同',round(l.common.bb)]),
      ...dry.map(l=>[l.depth+'bb 單 A 彩虹',round(l.common.bb)])],
      '暫時不管小盲多常讓大盲有這個機會。這樣可以單獨比較大盲的回應。','call')},
    {title:'有 A3 跟到 15bb，才有這批兩對',paragraphs:[
      '35bb，大盲拿 A3o 加到 9bb 的機會約 8%，這些牌遇到 15bb 有 95% 跟注，留下約 0.91 組。你拿走一張 A，桌上也有一張 A，再扣掉 3☘️，十二種 A3o 還有五種能用，約 0.38 組。',
      '反過來看 A98。大盲用 A8o 每次都跟 3.5bb，根本沒有加到 9bb。他兩對以上的牌是 AA、99 和 A9o，合計約 1.30 組。到了 A93 這三手一樣多，再加剛才那 0.38 組。',
      '40bb 的大盲拿 A3o 遇到 17bb 都棄牌。A8o 如果有加到 9bb，遇到 17bb 也都直接推。兩張翻牌上的兩對以上因此一樣多。'
    ],chart:mass('小盲拿黑桃 AK，大盲有多少兩對以上',()=>dry.flatMap(l=>
      boardPair(l.depth+'bb',b=>l.call.n(r=>r.category>=2,b,'AsKs'))),
      '兩桌各從大盲翻前跟注的權重出發，再扣掉桌面和小盲的牌。')},
    {title:'TT 在兩張翻牌都落後，差在 8 和 9 連著',paragraphs:[
      '假設大盲亮出 T❤️T☘️。在 A93，發完轉河只要有一張 T，大盲就贏。剩四十五張，轉河不計順序有 990 種，兩張都沒 T 的有 903 種，所以他能贏 87 種。',
      'A98 上，除了這 87 種，還有三種辦法湊順子。發 6 和 7，做成 6 到 T。發 7 和 J，做成 7 到 J。發 J 和 Q，做成 8 到 Q。每一種有十六種花色配法，多了 48 次。',
      '大盲有 3.28 組 TT 能受惠，還有約 1.84 組 J8o、T8o 中底對。你就算能讓這兩手底對都棄牌，在 A98 打掉的是它們約 22% 的權益。換成 A93，這兩手沒中對，原本就只能分到約 6%。'
    ],chart:chart('35bb，黑桃 AK 對大盲兩批落後的牌，發完轉河能分到多少',()=>[
      ...boardPair('對 TT',b=>thirty.call.vs('AsKs',has('TT'),b)),
      ...boardPair('對 J8、T8',b=>thirty.call.vs('AsKs',has('J8o','T8o'),b))],
      '圖上是小盲的權益。用 100% 扣掉它，才是大盲原本能分到的份額。是否真的會棄牌，還要看下注尺寸和他的回應。')},
    {title:'試著發一張 J，大盲想看到的河牌就變了',paragraphs:[
      'A❤️9🔷8☘️，轉牌 J❤️。如果大盲拿 TT，原本只有後門順，現在補成雙頭順。剩下四張 7、四張 Q 和兩張 T 都能贏，合計十張。',
      '換成 J☘️8🔷，同一張 J 已經讓他反超你。河牌再出 Q 或 7 對你沒幫助。你需要 A、K 或 9，才贏得了對方的兩對。',
      '回到翻牌，把大盲全部跟注都放回去。35bb，你的黑桃 AK 在 A98 分到 77.10%，在 A93 升到 80.60%。原來多出一點 A3 的損失，還比不上那麼多口袋對和底對少掉的機會。'
    ],chart:chart('黑桃 AK 對大盲翻前跟注，換掉 8 之後',()=>dry.flatMap(l=>
      boardPair(l.depth+'bb',b=>l.call.vs('AsKs',undefined,b))),
      '40bb 兩對以上的組數沒有變，AK 的權益還是多了 5.81%。下圖在 A98 上先發紅心 J，換掉大盲的底牌再發一次河牌。'),
      riverStudy:{board:eight+'Jh',seats:['SB','BB'],hands:[['AsKs'],['ThTc','Jc8d']],initial:'9s'}},
    {title:'兩家都過牌的差距，到底有多大？',paragraphs:[
      '看 A98，35bb 小盲過牌 0.476%，大盲在這時有 53.114% check back，乘起來約 0.253%。40bb 的大盲雖然更常過牌，小盲卻只有 0.005% 過牌，兩家都過只剩約 0.003%。',
      '在 A93，小盲過牌從 0.297% 增到 0.973%，大盲遇到過牌時也比較願意過牌。兩家都過牌的機會增加約 0.42%，方向正好相反。',
      '這兩張是組內雙方過牌變化最大的兩端，連 1% 都不到。面對小盲幾乎總是下注的局面，值得先花時間的，是自己拿 TT 或底對，下一張牌能改善多少。'
    ],chart:chart('假設同一張翻牌出現一萬次，平均幾次雙方過牌',()=>['A98','A93'].flatMap((name,i)=>
      dry.map(l=>[l.depth+'bb '+name,round(l.examples[i].through*100)])),
      '40bb 的 A98 每一萬次還不到一次。圖上換算成平均次數，方便看出很小的差距。','call',' 次')},
  ],
});


const wet=blinds('aceWet');
const [small,large]=wet;
const [lowEight,lowSeven]=large.examples.map(e=>e.board);
const hearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';

export const wetTwo=large.lesson('wet-two','AQs','AKs',{
  lead:{hero:'BB',board:'Ad8h2h'},
  title:'盲戰 40bb，單 A 聽花面，有誰真的在聽花？',
  tags:['BvB','35bb','單 A 聽花','踢腳','堅果同花聽牌'],compare:[small],
  focusByNode:{[small.raise]:'AKs',[large.raise]:'AKs'},
  holding:'AhQh',
  intro:'40bb，你在大盲拿 A❤️Q❤️。小盲開到 3.5bb，你加到 9bb，再跟到 17bb。翻牌 A🔷8❤️2❤️，你有頂對和堅果同花聽牌。假如小盲也在聽花，哪兩張紅心還能留到這裡？',
  question:'小盲拿 A❤️K❤️、A❤️J❤️ 或 K❤️J❤️，哪一手可能和你一起打這個底池？',
  feedback:'你拿走 A❤️，前兩手就都不可能出現。剩下 K❤️J❤️，還要看小盲多常拿它加到 17bb。這條線裡，四種花色的 KJs 合計只有約 0.016 組。加到 17bb 的 EV 還比跟注低 0.020bb。這類罕見選擇可能有收斂誤差，這裡只用它練習數牌。',
  transfer:'假設小盲真的拿 K❤️J❤️。轉牌發 Q♠️，你中頂兩對。河牌 T❤️ 讓他同時成順和成花，能贏你的牌嗎？',
  resolution:'你有 A 高同花，他只有 K 高同花。順子要用 A🔷 和 Q♠️，湊不成同花順。河牌換成其他三張 T，他就靠順子贏你的頂兩對。',
  rule:'看到兩張同花的公共牌，先把雙方翻前留下的同花牌列出來。扣掉公共牌和自己手上的 A，再看對方到底有幾組能聽花，以及你成花時他能不能也成花。',
  sections:[
    {title:'先看 A 在哪裡，暫時不看你的底牌',paragraphs:[
      '在 A🔷8❤️2❤️，40bb 的大盲能拿 A❤️Q❤️、A❤️J❤️、A❤️T❤️ 跟到翻牌。把大盲拿 AQs 加到 9bb 又願意跟 17bb 的權重合起來，四種花色一共 0.288 組。分給紅心那一手，剩 0.072 組。',
      '另外兩手分別有 0.040 和 0.026 組，加起來總共 0.138 組。看到大盲有三種同花 A，不代表有三組同花聽牌。大部分加到 9bb 的 AQs、AJs 遇到 17bb 會直接推。',
      '比較 35bb，小盲只加到 15bb，大盲能拿到這裡的同花牌只剩 AQs，光是紅心一種就有 0.13 組，跟 40bb 三種合計很接近。'
    ],chart:mass('A🔷8❤️2❤️，翻前跟注後的大盲有幾組紅心聽牌',()=>[
      ['35bb AQ',small.call.n(hearts,lowEight)],
      ...['AQs','AJs','ATs'].map(h=>['40bb '+h,large.call.n(r=>hearts(r)&&r.hand===h,lowEight)])],
      '翻前先用到達權重乘跟注率。每手同花牌再按四種花色平均分配，只數兩張紅心都還能用的。')},
    {title:'把紅心 A 放到桌上，兩家都少了什麼？',paragraphs:[
      '換成 A❤️7🔷2❤️。剛才大盲能聽花的牌都用到 A❤️，現在一組也沒有。拿一張紅心的口袋對還能跑出後門花，要連續兩張紅心才行。',
      '小盲在 A🔷8❤️2❤️ 有紅心 AK 和 AJ，40bb 還多了一點 KJ。到了 A❤️7🔷2❤️，前兩手一樣消失，40bb 只剩下 K❤️J❤️，約 0.004 組。35bb 的 KJs 遇到 9bb，只有跟注和直接推兩個去向。',
      '所以這兩張牌面雖然都能聽花，能把同花聽牌帶到翻牌的組數差很多。這裡連 8 和 7 都換了，先只比較聽花的組合，不把下注差異全部歸給花色。'
    ],chart:mass('小盲有兩張紅心的加權組數，先不扣大盲的牌',()=>wet.flatMap(l=>[
      [l.depth+'bb A82',l.open.n(hearts,lowEight)],[l.depth+'bb A72',l.open.n(hearts,lowSeven)]]),
      '小盲的同花 A 都必須用到 A❤️ 才能在這裡聽紅心。KJs 是非常少見的例外。')},
    {title:'你的紅心 AQ，少碰到一批更好的頂對加聽牌',paragraphs:[
      '回到 A🔷8❤️2❤️。假設你拿 A♠️Q♠️，40bb 的小盲還能有約 1.09 組同花聽牌。當中約 0.84 組是紅心 AK，既贏踢腳又有堅果同花聽牌。黑桃 AQ 對這批聽花的牌只有約 18% 權益。',
      '你改拿 A❤️Q❤️，小盲只剩那一點紅心 KJ 能聽花。更常遇到的問題反而是他有 AK，現在領先你，卻沒辦法再拿到兩張紅心。',
      '固定他拿 A♠️K♠️。你在翻牌只有 Q 踢腳，但能靠紅心反超，發完轉河能分到 46.36%。如果你拿的是黑桃 AQ，對方拿梅花 AK，你就少了這條路。'
    ],chart:chart('A82，兩種 AQ 對小盲全部翻前 4bet 的權益',()=>wet.flatMap(l=>
      ['AsQs','AhQh'].map((h,i)=>[l.depth+'bb '+(i?'紅心':'黑桃'),l.open.vs(h,undefined,lowEight)])),
      '先用你手上的兩張牌扣掉小盲不能有的組合，再計算每一種對局。這裡還沒有按小盲翻牌是否過牌篩選。')},
    {title:'假設轉牌 Q♠️，河牌要防的牌變得很少',paragraphs:[
      '小盲若有 K❤️J❤️，看到轉牌 Q♠️ 就想補一張 T，做成最大順。你會擔心四張 T 都讓他贏嗎？先試試紅心 T，再換成梅花 T。',
      '換成他拿 A♠️K♠️。你已經有頂兩對，河牌出 K，看起來會讓他拿到更大的兩對。三張 K 裡面又有一張是紅心，所以最後只剩兩張 K 能贏你。',
      '翻牌的時候，你對紅心 KJ 原本就有約 98%。對黑桃 AK 還不到一半。等 Q♠️ 出來，反倒是紅心 KJ 比黑桃 AK 多一張能反超你的河牌。'
    ],chart:chart('大盲紅心 AQ 的權益，翻牌和轉牌分開看',()=>['KhJh','AsKs'].flatMap((h,i)=>
      [lowEight,lowEight+'Qs'].map((b,j)=>[(i?'對 AK':'對 KJ')+(j?' 轉牌':' 翻牌'),share(b,'AhQh',h)])),
      '這裡比較兩手特定的底牌。別把小盲極少拿到的紅心 KJ，當作跟黑桃 AK 一樣常見。'),
      riverStudy:{board:lowEight+'Qs',seats:['BB','SB'],hands:[['AhQh'],['KhJh','AsKs']],initial:'Th'}},
    {title:'小盲過牌的機會，哪一種單 A 比較多？',paragraphs:[
      '在兩桌都有雙方行動的 1,699 類、21,400 種翻牌中，單 A 聽花有 60 類、720 種。每種翻牌各算一次，大盲面對過牌時的平均過牌率從 59.73% 增到 62.22%，和單 A 彩虹一樣增加。',
      '可是小盲在聽花面過牌從約 0.10% 降到 0.07%。在 A82，小盲從 0.526% 降到 0.017%。換成 A72，卻從 0.008% 增到 0.207%。兩張都很少過，變化方向也相反。',
      '要看整組，還是得逐張把兩家過牌率相乘再平均。單 A 聽花面，兩家都過牌的機會隨著碼量變深而減少。單 A 彩虹面，小盲讓出第一注的次數反而增加，兩家都過的機會跟著增多。'
    ],chart:chart('每一組各發一萬次，平均幾次雙方過牌',()=>[dry,wet].flatMap((pair,i)=>
      pair.map(l=>[l.depth+'bb '+(i?'聽花':'彩虹'),round(l.common.through*100)])),
      '計算只用兩桌都有回應的牌面。兩組加起來看，對局中更常見的還是小盲先下注。','call',' 次')},
  ],
});
