import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {comboWeight} from '../../third-weights.js';
import {round} from './short-report-study.js';
import {mass,share} from './ring-four-table.js';

const facing='br-c40-BB-HJ-R9.3-R17',response=nodes[facing];
const raise=response.parent,blind=nodes[raise].parent,large='br-c40-BB-HJ-R14';
const flat=response.actions.findIndex(a=>a.code==='C');
const kt='KsTc',t8='Tc8c',plain='KdKc',red='KhKd';
const king='KhThTd',queen='QhThTd',pair='KhKdTh';
// Only KK takes this size. Divide its preflop weight over the six suit pairs.
function left(board,hero){
  const n=['Kh','Kd','Kc','Ks'].filter(c=>!board.includes(c)&&!hero.includes(c)).length;
  const pairs=n*(n-1)/2;
  return round(pairs*handCombos(raise,'KK','R17')/6,3);
}

export const trappedTen={
  id:'ring-four-trapped-ten',focus:'KTo',holding:kt,nodeIds:[facing,raise,blind,large],
  title:'40bb，拿 KT，怎麼翻出三條比葫蘆更好？',
  tags:['Chip EV','40bb','HJ','BB','4bet','疊牌面','4bet 尺寸','阻擋','葫蘆','四條','KTo','KK'],
  focusByNode:{[raise]:'KK',[blind]:'KTo',[large]:'KK'},
  intro:'40bb，HJ 開到 2.3bb，棄牌到你。你在大盲拿 K♠️T☘️ 加到 9.3bb，HJ 再加到 17bb。先假設你跟了。翻牌 K❤️T❤️T🔷，底池 35.5bb，後手 23bb。你拿三張 T 帶一對 K 的葫蘆。這一張翻牌有雙方的解。接下來要換幾張翻牌比較牌力，先讓兩家都不再下注，發完轉河看誰贏。',
  question:'把桌上的 K❤️ 換成 Q❤️，你只剩三條 T。如果 HJ 照這份解選牌加到 17bb，你想要哪張翻牌？',
  feedback:'選 Q❤️T❤️T🔷。這裡只有 KK 會加到 17bb。你拿三條 T，對方只有 K 和 T 兩對。換成 K❤️T❤️T🔷，你多了一對 K，對方卻多了第三張 K，拿到更大的葫蘆。發完轉河，你能分到的底池從 90.77% 降到 4.44%。',
  transfer:'如果還是拿 K♠️T☘️，桌上換成 K❤️K🔷T❤️，你也有三張 K 帶一對 T 的葫蘆。對上 HJ 能分到多少？',
  resolution:'算不出這個比例。你拿走一張 K，桌上用了兩張，剩下一張 K 湊不出 KK。這份翻前解裡沒有這一局。若你實戰真的遇到，已經知道對手還會用其他牌加到 17bb。',
  rule:'先問對手用哪些牌加到這個尺寸，再把桌上和手裡的牌都扣掉。如果對手一組牌都沒剩，原先對範圍的假設就對不上這一局。這時要回頭檢查翻前。',
  sections:[
    {title:'同樣是 HJ，這次有小一點的 4bet',paragraphs:[
      '60bb 時，HJ 碰上大盲的 10.3bb，想再加注，解裡只有全下。換到 40bb，你加到 9.3bb，HJ 可以加到 17bb。如果你對 2.3bb 加到 14bb，加注幅度是 11.7bb。他下次至少得加到 25.7bb，這份解也只給了全下。',
      '六組 KK 遇到 9.3bb，有 95% 跟注，5% 加到 17bb，只留下 0.30 組。AA 六組都跟。QQ 會跟也會推，沒有一組加到 17bb。把 HJ 開池的手牌逐一看完，走到這裡的只有 KK。',
      '這 0.30 組占 HJ 遇到 9.3bb 的手牌約 0.077%。拿 KK 跟注、全下、加到 17bb 的 EV 分別是 13.511、13.507 和 13.498bb，彼此很接近，可能有收斂誤差。實戰不能看見 17bb 就認定是 KK。'
    ],chart:mass('大盲用兩種尺寸加注，HJ 各怎麼分配六組 KK',()=>[
      ['對 9.3 跟注',handCombos(raise,'KK','C')],['對 9.3 加到 17',handCombos(raise,'KK','R17')],
      ['對 9.3 全下',handCombos(raise,'KK','RAI')],['對 14 跟注',handCombos(large,'KK','C')],
      ['對 14 全下',handCombos(large,'KK','RAI')]],
      '前面三列合計六組，後面兩列也合計六組。遇到 14bb，連加到 17bb 的選項都沒有。',['call','raise','jam','call','jam'])},
    {title:'翻前拿 KT 跟注，算得上好選擇嗎？',paragraphs:[
      '大盲拿 KTo 面對 2.3bb，約 12% 加到 9.3bb。這 1.44 組遇到 17bb，有 28.33% 跟注，剩約 0.41 組。跟到翻牌要多放 7.7bb。',
      '這裡很少打到。跟注的 EV 是負 0.333bb，棄牌是正 0.005bb，跟注少了 0.338bb。這麼大的落差，跟解裡仍有接近三成跟注很難對得上。複盤可以用這手牌研究阻擋，實戰別照搬這個跟注比例。',
      '再留一手 T☘️8☘️。大盲拿 T8s 有 0.408 組先加注，其中約 0.16 組跟到 17bb。跟注的 EV 也比棄牌低 0.105bb。我們只用它來比較發完轉河的結果。兩手都有梅花 T，差在有沒有拿走黑桃 K。'
    ],chart:mass('大盲拿 KTo 和 T8s，各有多少組加注又跟注',()=>['KTo','T8s'].flatMap(h=>[
      [h+' 加到 9.3',response.hands[h].reach],[h+' 跟到 17',round(comboWeight(h,response.hands[h],flat),3)]]),
      '第一步看大盲面對 17bb 時還有幾組。算到小數第三位，KTo 跟完剩下的牌剛好跟 T8s 加到 9.3bb 的一樣多。',['raise','call','raise','call'])},
    {title:'只剩 KK，還要看你拿走哪幾張牌',paragraphs:[
      '你拿 K♠️T☘️，翻出 Q❤️T❤️T🔷。三張 K 沒看到，任選兩張有三種。每種都只有 5% 加到 17bb，合計 0.15 組。',
      '改成 K❤️T❤️T🔷，紅心 K 也看到了。這次只剩 K🔷K☘️，算 0.05 組。對方的手牌連花色都能確定。',
      '換成練習題的 K❤️K🔷T❤️。先放下自己的底牌，對方還能有 K♠️K☘️。再拿回你的黑桃 K，這最後一種配法也不見了。'
    ],chart:mass('HJ 剩下多少組 KK 能配上桌上的牌和你的牌',()=>[
      ['QTT 拿 KT',left(queen,kt)],['KTT 拿 KT',left(king,kt)],
      ['KKT 未看底牌',left(pair,'')],['KKT 拿 KT',left(pair,kt)]],
      '最後一列是零組，連算權益的分母都沒了。最後一節再換一手大盲的牌，看看真正的零權益。')},
    {title:'在 QTT 領先，轉牌 J❤️ 之後要躲幾張？',paragraphs:[
      '選 Q❤️T❤️T🔷，你拿三條 T，對方三種 KK 都落後。先給他 K🔷K☘️。轉牌 J❤️，河牌只要來 A 或 9，兩家各用一張 K 連成一樣大的順子，八張都平分。',
      '唯一讓你輸的是 K❤️。對手用它補成三張 K 帶一對 T。你也有葫蘆，可惜三張 T 比三張 K 小。你贏 35 張，平分 8 張，權益是 39 除以 44。',
      '換他拿 K❤️K🔷。河牌 A❤️ 和 9❤️ 從平分變成對手的同花順，其餘七張紅心都讓他成花。加上能補葫蘆的 K☘️，你輸十張、平分六張。'
    ],chart:chart('QTT 上拿黑桃 K 和梅花 T，對手有沒有紅心 K',()=>['','Jh'].flatMap((turn,i)=>
      [plain,red].map((h,j)=>[(i?'轉牌 ':'翻牌 ')+(j?'有紅心 K':'沒紅心 K'),share(queen+turn,kt,h)])),
      '翻牌上有兩種 KK 帶紅心 K，一種不帶。三種配法等權重平均，你拿 KT 有 90.77% 權益。固定轉牌 J❤️，河牌輪流發 A❤️ 和 A♠️。'),
      riverStudy:{board:queen+'Jh',seats:['BB','HJ'],hands:[[kt],[plain,red]],initial:'Ah'}},
    {title:'翻出葫蘆，最後一張 T 能不能保證你贏？',paragraphs:[
      '回到 K❤️T❤️T🔷，對方是 K🔷K☘️。你拿 K♠️T☘️，落後他的葫蘆。只有 T♠️ 能讓你反超。四張 K 全部看到了，只要轉河有 T♠️，你就一定拿四條 T 贏。',
      '假如你改拿 T☘️8☘️，轉牌還是 T♠️。你也有四條 T，河牌卻有一張 K♠️ 會讓對手湊成更大的四條。你在第一手拿到的黑桃 K，剛好擋住了這條路。',
      '回到翻牌，T♠️ 能跟另外 44 張牌各配一次，合計占 990 種轉河的 4.44%。拿 T☘️8☘️ 時，扣掉 T♠️ 配 K♠️，還能贏 43 種，只少 0.10 個百分點。'
    ],chart:chart('KTT 上都拿梅花 T，對手固定方塊和梅花 KK',()=>['','Ts'].flatMap((turn,i)=>
      [kt,t8].map((h,j)=>[(i?'轉牌 ':'翻牌 ')+(j?'T8':'KT'),share(king+turn,h,plain)])),
      '試著先用梅花 T8 發出河牌 K♠️。再換成 KT，看看原來的河牌去了哪裡。'),
      riverStudy:{board:king+'Ts',seats:['BB','HJ'],hands:[[t8,kt],[plain]],initial:'Ks'}},
    {title:'換一手大盲的牌，KKT 又可以打了',paragraphs:[
      '把手上的 K♠️T☘️ 放回去，改拿 Q❤️Q☘️。大盲有三組 QQ 加到 9.3bb，遇到 17bb 有 87.6% 跟注。翻出練習題那張 K❤️K🔷T❤️，HJ 的 K♠️K☘️ 都還在。他已經有四條 K。',
      '你的 QQ 就算補到另外兩張 Q，四條 Q 也贏不了。還有兩種轉河能贏。兩種都得有 J❤️。再配 9❤️，從 9 連到 K。配 A❤️ 就是皇家同花順。',
      '兩種除以 990，約 0.20%。如果你拿 Q♠️Q☘️，對方還是那一手 KK，這次 990 種全輸。現在才可以說你有零權益。'
    ],chart:chart('KKT 上碰到四條 K，大盲的 QQ 還有多少權益',()=>['','Jh'].flatMap((turn,i)=>
      ['QhQc','QsQc'].map((h,j)=>[(i?'轉牌 ':'翻牌 ')+(j?'黑色 QQ':'紅心 Q'),share(pair+turn,h,'KsKc')])),
      '先拿紅心 Q 試試河牌 9❤️，再把紅心 Q 換成黑桃 Q。四張紅心都在桌上，最後一張要從哪裡來？'),
      riverStudy:{board:pair+'Jh',seats:['BB','HJ'],hands:[['QhQc','QsQc'],['KsKc']],initial:'9h'}},
  ],
};
