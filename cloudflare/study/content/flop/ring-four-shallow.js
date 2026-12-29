import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {larger,round} from './short-report-study.js';
import {has,mass} from './ring-four-table.js';
import {blinds,checkedAKT} from './ring-four-checks.js';
import {facingCheck} from './ring-four-spot.js';

const lines=blinds('all');
const [short,long]=lines;
const threeBet=lines.map(l=>nodes[l.raise].parent);
const facing=has('AA','K6o','K4o','66');

export const rareKings=short.lesson('rare-kings','AA','AKs',{
  title:'盲戰 35bb，誰的 4bet 底池裡還有 AA？',
  tags:['BvB','40bb','頂對','慢打','SPR'],compare:[long],extra:threeBet,
  focusByNode:{[short.raise]:'AKs',[long.raise]:'AKs',[threeBet[0]]:'K6o',[threeBet[1]]:'K6o'},
  holding:'AsKs',
  intro:'你在小盲拿 A♠️K♠️ 開到 3.5bb，大盲加到 9bb。35bb 這桌，你加到 15bb，他跟注。換到 40bb，你改加到 17bb，他也跟注。兩次都翻出 K🔷6❤️4❤️。你有頂對最大踢腳，後手都不到七成底池。哪一次比較擔心對方有 AA？',
  question:'大盲的 AA 兩次遇到 4bet 都是 100% 跟注，為什麼還會有差？',
  feedback:'要先問他多常加到 9bb。35bb，大盲拿 AA 有約三分之二在第一次行動就跟 3.5bb。40bb，他有超過 96% 加到 9bb。輪到你 4bet 的時候，兩邊已經差了快四組 AA。',
  transfer:'40bb，你把手上的 A♠️K♠️ 換成 A❤️K❤️。翻牌仍是 K🔷6❤️4❤️。大盲的 K6o 還剩五種配法嗎？',
  resolution:'剩四種。可用的 K 是黑桃和梅花，能配三張 6。這六種裡要扣掉兩種同花，K6o 的加權組數從 0.53 組降到約 0.42 組。',
  rule:'遇到低 SPR 的 4bet 底池，先從兩家面對開池和 3bet 的行動找出 AA。再拿自己的花色扣掉兩對，估算頂對把底池造大時會碰上哪些牌。',
  sections:[
    {title:'先把直接全下的 AK 拿掉',paragraphs:[
      '35bb 的底池是 31bb，後手 20bb，SPR 約 0.65。40bb 的底池是 35bb，後手 23bb，SPR 約 0.66。真正拉開距離的地方，在你拿 AKs 遇到 9bb 的當下。',
      '35bb，你四組 AKs 都開到 3.5bb，遇到 9bb，93% 直接推，只有 7% 加到 15bb。40bb，你有一部分先 limp，開池剩下的 3.34 組，遇到 9bb 都加到 17bb。',
      '看全部手牌，35bb 的小盲遇到 9bb，只有 0.59% 加到 15bb。AKs 推和加到 15bb 的 EV 只差 0.001bb，可能有收斂誤差。複盤這手時，別把一條很少走的路當成通常會碰到的翻牌。'
    ],chart:chart('小盲面對 9bb，非全下 4bet 和直接推各占多少',()=>lines.flatMap(l=>
      nodes[l.raise].actions.filter(a=>a.code.startsWith('R')).map(a=>[
        l.depth+'bb '+(a.jam?'全下':'加到 '+a.code.slice(1)),round(100*a.freq)])),
      '分母是小盲開池後遇到 9bb 的全部手牌。40bb 加到 17bb 的比例提高到約 5.48%。',['raise','jam','raise','jam'])},
    {title:'小盲拿 AA，兩桌都只跟 9bb',paragraphs:[
      '這兩手牌裡，小盲六組 AA 全部開到 3.5bb，再跟大盲的 9bb。35bb，跟注的 EV 是 21.77bb，加到 15bb 是 21.27bb。兩家都還有後手時，這手超對留在 3bet 底池。',
      '大盲的 AA 才走進這裡。追到他面對 4bet 的決定，先讀到達權重，再乘跟注率。35bb 大約是 1.96 組乘 100%，40bb 是 5.80 組乘 100%。拿 KK、AKs 的大盲則都推回去。',
      '兩桌的小盲都會拿部分 KK 再加注。翻出 K64，只有小盲能有最大的暗三條，也只有大盲能有 AA。'
    ],chart:mass('翻牌還沒發，哪一家有 AA 留在這條線上',()=>lines.flatMap(l=>[
      [l.depth+'bb 小盲',handCombos(l.raise,'AA',nodes[l.raise].actions.find(a=>a.code.startsWith('R')&&!a.jam).code)],
      [l.depth+'bb 大盲',handCombos(l.flat,'AA','C')]]),
      '兩邊各用自己翻前最後一次行動的權重，還沒扣公共牌和對方的底牌。',['raise','call','raise','call'])},
    {title:'拿走一張 A，大盲的 AA 都少一半',paragraphs:[
      '你拿 A♠️K♠️，牌堆中還有三張 A，六組 AA 剩三種配法。大盲的 AA 也按同一個比例縮小。再看兩對，除了 K4，40bb 多了一批 K6。',
      '35bb 的大盲拿 K6o 只跟 3.5bb。40bb，他有約 11% 加到 9bb，這些牌遇到 17bb 都跟。十二種 K6o 裡，扣掉你手上的 K♠️、桌上的 K🔷 和 6❤️，還有五種不同花，可以分到約 0.53 組。',
      '最後把 K4o 和 66 算進來。35bb 你落後的牌約有 1.19 組，占大盲翻前跟注的 8.24%。40bb 有 3.90 組，占 18.32%。',
      '40bb 這桌，把 A♠️K♠️ 換成 A❤️K❤️。桌上有 K🔷 和 6❤️，剩下兩張黑色的 K 能配三張 6。六種搭配扣掉兩組同花，K6o 從五種減到四種，按翻前頻率計算約從 0.53 組降到 0.42 組。'
    ],chart:mass('K🔷6❤️4❤️，扣掉小盲黑桃 AK 後，大盲多出哪些強牌',()=>['AA','K6o'].flatMap(h=>
      lines.map(l=>[l.depth+'bb '+h,l.call.n(has(h),short.board,'AsKs')])),
      '大盲拿 A6、A4 都還落後頂對。K6 和 K4 才有兩對。')},
    {title:'如果對方只拿比你強的牌跟注全下呢？',paragraphs:[
      '先假設你直接推，大盲只用 AA、K6o、K4o、66 跟注。35bb，你的黑桃 AK 被跟注後只剩約 8% 權益。換成紅心 AK，頂對多了堅果同花聽牌，被同樣幾類牌跟注還能分到約 42%。',
      '再換一個假設。大盲也願意拿 TT 跟。35bb，有 3.28 組這樣的牌，比剛才所有贏你的牌加起來還多。你拿黑桃 AK 對 TT 有約 89%，被跟注時的權益一下升到 67.48%。40bb 加進 TT，黑桃 AK 只回到 49.31%。',
      '這兩種跟注方式都是練習。想知道推和小注的 EV，還得知道各自能讓哪些更弱的牌跟注，有多少牌會棄牌。'
    ],chart:chart('只讓 AA、兩對和暗三條跟注，兩種 AK 被跟注時的權益',()=>lines.flatMap(l=>
      ['AsKs','AhKh'].map((h,i)=>[l.depth+'bb '+(i?'紅心':'黑桃'),l.call.vs(h,facing,short.board)])),
      '對每個合法組合發完轉河，平手各分一半。換花色也會改變對方能有多少 K6 和 K4。')},
    {title:'回頭看原解，小盲還是常常先打',paragraphs:[
      '取消剛才的假設，把大盲翻前跟注的牌全部放回來。你拿黑桃 AK 在 K64 的權益從 35bb 的 84.49% 降到 40bb 的 75.87%。你仍領先大部分對手的牌，這時可以繼續比較小注和全下分別能向哪些牌拿價值。',
      '35bb 這張 K64，小盲整體打 97.53%。把全部 1,755 類、22,100 種翻牌算在一起，35bb 小盲打 97.52%，40bb 打 90.79%。前面的權益只算這手 AK，後面的下注率包括所有 4bet 到這個尺寸的牌。',
      '接下來坐到大盲。你必須先等小盲過牌，才有機會 check back。40bb 他多給你幾次機會，你會不會反而更常主動下注？'
    ],chart:chart('黑桃 AK 在 K64 的權益，和小盲所有手牌的下注率',()=>[
      ...lines.map(l=>[l.depth+'bb AK 權益',l.call.vs('AsKs',undefined,short.board)]),
      ...lines.map(l=>[l.depth+'bb 整體下注',l.g().bet])],
      '前兩列只換大盲的翻前跟注範圍。後兩列連翻牌、小盲手牌和後手都一起納入。',[null,null,'raise','raise'])},
  ],
});

export const bothCheck=long.lesson('both-check','TT','AKs',{
  holding:'TsTd',
  lead:{hero:'BB'},
  title:'盲戰 40bb，大盲比較少 check back，怎麼兩家反而更常過牌？',
  tags:['BvB','35bb','過牌','過牌後下注','加權平均'],compare:[short],extra:checkedAKT,
  focusByNode:{[short.raise]:'AKs',[long.raise]:'AKs'},
  intro:'你在大盲拿 T♠️T🔷，小盲開到 3.5bb，你加到 9bb，再跟他的 4bet。35bb 跟到 15bb，40bb 跟到 17bb。先從 40bb 的 J🔷9❤️3❤️ 看起，再比較兩桌共同的 21,400 種翻牌。小盲一旦過牌，40bb 的大盲更常主動下注。從發出翻牌開始算，兩家都過牌卻從約 1.27% 增到 3.48%。',
  question:'如果要估下一張轉牌有多常免費發出來，你會把哪兩個數字相乘？',
  feedback:'要從整體報表估算，先在同一張翻牌把小盲的過牌率乘上大盲 check back 的比例。換了翻牌要重算。直接把兩個平均相乘，會讓小盲幾乎不過牌的牌面和他常過牌的牌面，對大盲的平均回應有一樣的影響。',
  transfer:'在 A❤️K🔷T☘️，小盲過牌約 55%，大盲遇到過牌打約 54%。每一百次 40bb 的這張翻牌，有多少次是大盲先打？',
  resolution:'約三十次。小盲先打約四十五次，留下約五十五次。大盲只在這五十五次裡面下注約 54%，兩家都過牌則約二十五次。',
  rule:'算翻牌雙方過牌的頻率，先在每一張牌面乘兩次過牌率，再依該翻牌有幾種花色配法加權。要問大盲有機會時多常過牌，最後再除以小盲過牌的頻率。',
  sections:[
    {title:'先決定這次要比哪些牌面',paragraphs:[
      '40bb 翻出 J🔷9❤️3❤️。你拿 TT，比桌上最高的 J 小，壓住小盲約 2.38 組 A9o，卻落後他的 6.79 組 KK、QQ。對他全部翻前加到 17bb 的牌，你發完轉河能分到 49.46%。',
      '這張牌小盲打 90.81%，不到一成會讓你先下注。看小盲第一個動作，兩桌都有完整的 1,755 類、22,100 種翻牌。輪到大盲，為什麼兩桌能比較的只剩 21,400 種？',
      '先看 35bb。翻出 7🔷6❤️5❤️，小盲每次都推 20bb。換成 A🔷A☘️8❤️，小盲每次都只打 3.1bb。你面對的價格差很多，卻有一件事完全相同。兩次你都要面對下注，沒有機會 check back。',
      '35bb 有 54 類、684 種翻牌是這種情況。40bb 只有 5❤️5🔷5☘️ 和 Q❤️J❤️2🔷 這兩類，共 16 種。兩桌要扣掉的牌面沒有重疊，所以從 22,100 種減掉 684 種，再減 16 種，剩下 1,699 類、21,400 種能一張一張比較。',
      '接下來每種實體翻牌各算一次，兩家都用報表上的整體頻率。等你指定大盲拿哪兩張 T，還得把跟這兩張牌衝突的翻牌和小盲底牌扣掉。'
    ],chart:chart('小盲先打的頻率，完整報表和兩桌共同牌面',()=>[
      ...lines.map(l=>[l.depth+'bb 全部',l.g().bet]),
      ...lines.map(l=>[l.depth+'bb 共同',round(l.common.lead)])],
      '每一列都從發出翻牌算起。比較兩家行動時，後面兩列才和大盲用同一批翻牌。','raise')},
    {title:'小盲少打的那幾次，原本都打多大？',paragraphs:[
      '先留在小盲的完整報表。把不超過四成底池的下注合在一起，35bb 小盲打小注 71.34%，到 40bb 增到 76.19%。如果你平常注意到的都是小注，可能覺得他更常打。',
      '看超過四成的尺寸才發現，這一批從 26.18% 降到 14.60%。所以打小注的次數增加，整體下注率卻降了約 6.73%。',
      '你遇到小注時，這手 TT 可以繼續研究怎麼防守。要研究過牌後拿哪些牌主動下注，先把所有尺寸的下注都扣掉。'
    ],chart:chart('完整 22,100 種翻牌，小盲在哪個尺寸少打',()=>[
      ...lines.map(l=>[l.depth+'bb 小注',l.g().small]),
      ...lines.map(l=>[l.depth+'bb 超過四成',larger(l.g())])],
      '兩種尺寸的分母都包括過牌。這張圖看整體差異，不能直接指定某一手牌從大注改打小注。','raise')},
    {title:'輪到你行動時，哪些翻牌比較常出現？',paragraphs:[
      '回到共同的 21,400 種翻牌。每一種都先問一次「如果小盲過牌，大盲多常 check back？」把每張翻牌的過牌頻率取平均，35bb 是 62.69%，40bb 是 53.38%。',
      '但小盲並非每次都過牌。假設兩張翻牌各出現一百次，一張他過牌一次，另一張過牌五十次。你坐大盲回想自己遇過的五十一次過牌，大概只會想起第二張。',
      '照這個方式算，共同牌面上每一百次小盲過牌，大盲 check back 從約 49 次降到 37 次。小盲較常過牌的地方，恰好也有不少是你更想主動下注的地方。'
    ],chart:chart('大盲 check back，以翻牌或以小盲過牌的次數加權',()=>[
      ...lines.map(l=>[l.depth+'bb 每種翻牌',round(l.common.bb)]),
      ...lines.map(l=>[l.depth+'bb 每次過牌',round(l.common.conditional)])],
      '後兩列用兩家都過牌的次數除以小盲過牌的次數。這四列都在看大盲整體，沒有單獨選 TT。','call')},
    {title:'從一百次翻牌開始，算免費看到轉牌的次數',paragraphs:[
      '35bb，小盲先過牌約 2.57 次。當中大盲下注約 1.30 次，剩下 1.27 次兩家都過。40bb，小盲過牌約 9.35 次。大盲主動打約 5.87 次，還有 3.48 次兩家都過。',
      '反過來驗算，40bb 小盲約 9.35% 過牌，乘上大盲在這些機會裡的 37.21%，也能得到約 3.48%。如果乘上前面每種翻牌都算一次的 53.38%，結果會變成 4.99%。',
      '你更少放棄下注的機會，但機會多了這麼多，最後仍有更多次免費看到轉牌。'
    ],chart:chart('雙方過牌，直接乘兩個平均會多算多少',()=>lines.flatMap(({depth,common:c})=>[
      [depth+'bb 先平均',round(c.sb*c.bb/100)],[depth+'bb 逐張算',round(c.through)]]),
      '兩個深度都以逐張算的結果為準。40bb 若先平均會把每百次的 3.48 次高估到 4.99 次。','call')},
    {title:'同樣拿 TT 中暗三條，先看 A 高翻牌的兩個極端',paragraphs:[
      'A❤️T❤️5🔷，35bb 小盲過牌 38.62%，大盲遇到過牌約 43% check back。兩者相乘，約 16.42% 兩家都過。40bb 小盲只過牌 10.31%，即使大盲更願意過牌，乘起來也只剩約 5%。',
      '換成 A❤️K🔷T☘️。35bb 小盲過牌 1.26%，大盲面對過牌有 66.54% 過牌。40bb 小盲過牌增到 54.57%，大盲只 check back 45.90%，兩家都過卻從 0.84% 增到 25.05%。',
      '這兩張是共同牌面裡，從 35bb 換到 40bb，兩家都過牌的比例降最多和升最多的例子。兩張都能讓你的 TT 中暗三條。固定 AKT，改拿兩張 T，還會得到剛才的 25.05% 嗎？'
    ],chart:chart('兩家都過牌，哪一張隨著籌碼變深反而減少',()=>['AT5','AKT'].flatMap((b,i)=>
      lines.map(l=>[l.depth+'bb '+b,round(l.examples[i].through)])),
      '兩張翻牌都能配上你的黑桃 T 和方塊 T。每一列是該翻牌的整體策略。','call')},
    {title:'小盲過牌，最常留下的是 88 還是 QQ？',paragraphs:[
      '固定 A❤️K🔷T☘️，你在大盲拿 T♠️T🔷。35bb 這條 4bet 本來就少見，扣掉你的牌以後，小盲約有 1.39 組牌能到翻牌。過牌只留下約 0.019 組，其中 88 就占了約 56%。',
      '你只有 1.35% 遇到小盲過牌，一旦遇到，99% 也過。用未四捨五入的組數計算，雙方過牌約 1.33%。到了 40bb，小盲過牌的機會增到 54.07%。你有 42.8% check back，兩家都過的機會是 23.14%。',
      '40bb 小盲過牌後，88 只占約 1.4%，最常拿的是 QQ，約占三分之一。你都領先這兩手，但過牌讓他免費看到一張 J，結果差很多。',
      '假設兩家都過牌，轉牌發 J❤️。對 8♠️8☘️，河牌四張 Q 讓兩家平分，其他四十張你都贏。對 Q♠️Q☘️，你已經落後順子。剩下的兩張 Q 只能平分，能贏的剩三張 A、三張 K、三張 J 和最後一張 T。'
    ],chart:chart('AKT，大盲拿黑桃 T 和方塊 T，從翻牌算起有多常過牌',()=>checkedAKT.flatMap(id=>{
      const {chance,through}=facingCheck(id,'TsTd');
      const depth=nodes[id].depth+'bb ';
      return [[depth+'小盲過牌',chance],[depth+'雙方過牌',through]];
    }),'前兩列很接近，因為 35bb 小盲一過牌，大盲幾乎也都過。下圖固定 40bb，試著把小盲的 88 換成 QQ，再發一次河牌。','call'),
      riverStudy:{board:'AhKdTcJh',seats:['BB','SB'],hands:[['TsTd'],['8s8c','QsQc']],initial:'2d'}},
  ],
});
