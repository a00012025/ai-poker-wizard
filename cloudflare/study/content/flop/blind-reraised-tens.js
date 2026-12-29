import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {bbPot} from './bb-reraised-study.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {boards} from './small-depth-study.js';
import {caller,count,equity,portion,range} from './short-report-study.js';

const tables=[35,40].map(d=>bbPot(d,'SB','aceDry'));
const prices=[15,17],pushed=tables.map((m,i)=>caller(m)+'-R'+prices[i]+'-RAI');
const dry=tables[0],wet=bbPot(35,'SB','aceWet');
const turn='Ah9d8cJc',holes=['Ac9s','AcTs'];
const both=(label,read)=>holes.map((h,i)=>[['A9','AT'][i]+label,read(h)]);

export const blindTens=reraiseLesson('blind-tens',dry,'A9o',{
  seat:'SB',also:[tables[1]],extra:pushed,tags:['單 A 彩虹','單 A 聽花面','擋牌','雙頭順'],
  focusByNode:{'br-c35-SB-R3.5':'TT','br-c40-SB-R3.5':'TT'},
  title:'A98 轉 J，AT 比頂兩對更想看到大盲拿 TT？',
  lead:{board:'Ah9d8c',hero:'SB'},holding:'Ac9s',
  intro:'35bb，前面六家棄牌。小盲開到 3.5bb，大盲加到 9bb。假設小盲有 A☘️9♠️ 或 A☘️T♠️。跟進去，翻牌 A❤️9🔷8☘️。底池 19bb，後手 26bb。現在一手頂兩對，另一手只有頂對。',
  question:'如果轉牌發 J☘️，大盲剛好是 TT 或 JJ，拿哪一手更有利？先想大盲要等哪一張河牌，再想自己的踢腳能做什麼。',
  feedback:'對 TT，手裡的 T 可以讓對方補順的時候只能平分。對 JJ，有 T 才能追順。可是把這兩手放在一起，AT 和 A9 的權益卻都只有約一半。從小盲翻前的選擇開始看。',
  sections:[
    {title:'同樣面對 9bb 加注，A9o 還想不想全下？',paragraphs:[
      '35bb 和 40bb，小盲都先開到 3.5bb，大盲都加到 9bb。手裡的牌也沒換，就拿 A9o。35bb 這手有約 74% 直接全下，40bb 卻只剩約 3%。',
      '那其他的 A9o 到哪裡去了？一部分跟注 9bb。另一部分保留後手再加注，從 35bb 的約 0.34 組增加到 40bb 的 3.17 組。這個選項在兩桌各是多少錢？一桌加到 15bb，另一桌加到 17bb。',
      '先不要為了這手去記兩套很細的頻率。35bb 的 A9o 加到 15bb 和直接推，EV 只差 0.006bb，40bb 也只差 0.007bb。這麼小的差距可能受收斂精度影響。先想如果保留後手再加注，面對大盲下一次全下時，還願不願意跟注全下。'
    ],chart:chart('小盲的 A9o，面對 9bb 如何再加注？',()=>[false,true].flatMap(all=>tables.map((m,i)=>
      [m.depth+'bb '+(all?'全下':'加到 '+prices[i]+'bb'),rate(caller(m),all?'RAI':'R'+prices[i],'A9o')])),
      '分母是小盲已經開到 3.5bb、又面對 9bb 的 A9o。兩桌其餘的 A9o 都跟注。',['raise','raise','jam','jam'])},
    {title:'只差一張踢腳，能不能跟注全下就不一樣了',paragraphs:[
      '小盲加到 15bb，大盲全下。小盲要再補 20bb 才能跟注全下，最後底池有 71bb，所需權益約 28.17%。另一桌小盲加到 17bb，面對大盲全下要補 23bb 跟注全下，底池會有 81bb，門檻約 28.40%。',
      '原解的跟注收益可以反過來算。35bb 拿 A9o 跟會少 0.183bb。也就是說，跟注全下投入 20bb，平均從底池拿回 19.817bb，除以 71bb 約 27.91%。換成 ATo，付同樣的錢，卻能拿回 20.582bb，約 28.99%。',
      '40bb 也一樣，A9o 的 28.04% 在門檻下面，ATo 的 29.06% 卻在上面。所以兩手即使都能再加注，A9o 面對全下就棄牌，ATo 願意跟注全下。'
    ],chart:chart('小盲 4bet 面對大盲全下，跟注比棄牌多拿多少？',()=>['A9o','ATo'].flatMap(h=>pushed.map((id,i)=>
      [tables[i].depth+'bb '+h,gap(id,h,'C','F')])),
      '用跟注和棄牌的 EV 差換算權益，只適用於跟完就能攤牌的全下。大盲若只跟，後面還要打三條街。','call','bb')},
    {title:'這次小盲只跟。把翻牌的 2 換成 8 會怎樣？',paragraphs:[
      '回到 35bb。A9o 和 ATo 遇到 9bb 都有一部分會跟。先看 A❤️9🔷2☘️。小盲有 A9 兩對，還有 AA、99。把 2☘️ 換成 8☘️，原本只中頂對的 A8 也變成兩對，還多了 98 和 88。',
      '原來小盲有兩對以上的機會約 5.40%，換一張牌就接近兩倍。大盲卻少了 A2 和 92 兩對。他有 98o，88 卻在翻前全部只跟 3.5bb，所以這裡一組暗三條 8 也沒有。',
      '小盲對大盲的整體權益從 45.35% 上升到 48.26%。只看這兩筆，很容易猜小盲在 A98 上會先打得更兇。'
    ],chart:chart('各自的翻前範圍，有幾成翻到兩對以上？',()=>['SB','BB'].flatMap(s=>
      boards(dry).map(({board,label})=>[s+' '+label,portion(range(dry,s,board),t=>t.category>=2)])),
      '每一家按自己走到這裡的組數扣掉三張公共牌。原解的整體權益另外取自翻牌報表。')},
    {title:'小盲的強牌更多，領打反而更少',paragraphs:[
      'A92 小盲有約四分之一的機會先下注，A98 卻不到 4%。再換成 A🔷9❤️2❤️ 和 A🔷9❤️8❤️，決定方向一樣。多了一張 8，兩家都能多出一些一對帶聽牌，不能只看現在誰的兩對多。',
      '例如大盲的 TT。在 A92 上，轉牌出 J，TT 還是只有一對。到了 A98，同樣轉 J，TT 多了雙頭順。小盲如果拿頂兩對先打一筆，看到大盲願意跟，要開始考慮對方在什麼轉牌能追上來。',
      '這能說明兩張牌面後續的差異。至於小盲怎麼把兩對和聽牌分給下注、過牌以及過牌加注，單靠整體領打率還看不出來。'
    ],chart:chart('35bb 小盲跟到 9bb，翻牌有多常先打？',()=>[dry,wet].flatMap((m,i)=>
      boards(m).map(t=>[t.label+(i?' 雙紅心':' 彩虹'),t.bet])),
      '只看小盲第一個動作。A92 上的領打全都在 40% 底池以內。','raise','%',0)},
    {title:'轉 J，從大盲的 TT 數起',paragraphs:[
      'A❤️9🔷8☘️，先固定轉牌 J☘️。大盲拿 T☘️T❤️，遇到小盲 A☘️9♠️，一共有四張 Q、四張 7 補順，還有兩張 T 能中暗三條。小盲贏三十四張，輸十張。',
      '改成小盲拿 A☘️T♠️。八張順子現在都平分。兩張 T 還被小盲拿走一張，只剩 T🔷 能讓大盲獨贏。試著選河牌 7🔷，再換成 T🔷。',
      '把大盲換成 J🔷J❤️。這次他已經有暗三條。小盲拿頂兩對，只能靠兩張 A 反超，河牌 9 會輸給更大的葫蘆。換成 AT 就有八張順子可追。'
    ],chart:chart('固定 A98 轉 J，大盲拿哪一手時 AT 比較有利？',()=>[
      ...both(' 對 TT',h=>showdown(turn,h,'TcTh')),
      ...both(' 對 JJ',h=>showdown(turn,h,'JdJh'))
    ],'平分算半池。AT 對 TT 贏三十五張，另有八張平分，合計分到三十九份，除以四十四就是 88.64%。'),
      riverStudy:{board:turn,seats:['SB','BB'],hands:[holes,['TcTh','JdJh','AsKd']],initial:'7d'}},
    {title:'兩手分開都贏比較多，放在一起呢？',paragraphs:[
      '大盲翻前拿 TT，87.5% 加到 9bb。小盲拿 A9 時不擋 T，所以六種花色搭配乘上這個比例，有 5.25 組。換成 AT 就只剩三種搭配，合計 2.625 組。',
      'JJ 則是大盲翻前全部加到 9bb。桌上已經出現 J☘️，兩次都是三組。',
      '結果小盲拿 A9，只看 TT、JJ 這一批，約六成四遇到比較好打的 TT。換成 AT 卻連一半都不到。手上的 T 幫忙補順，也同時拿走了自己比較想對到的牌。'
    ],chart:chart('固定小盲手牌，大盲各剩幾組口袋對？',()=>['TT','JJ'].flatMap(pair=>
      both(' 對 '+pair,h=>count(range(dry,'BB',turn,h),t=>t.hand===pair))),
      '這裡沿用翻前的加注比例，假設發到這張轉牌之前沒有額外篩牌。',null,' 組')},
    {title:'別忘了大盲還有 AK',paragraphs:[
      '只對 TT 和 JJ 加權算，A9 有 50.83%，AT 有 51.06%。剛才分開看，明明每一手都差了 10% 以上，合起來只剩 0.23%。',
      '而且這兩手合計只占大盲全部牌的約 7% 到 10%。還有八組 AK。對 A♠️K🔷，拿 A9 的小盲贏三十八張，拿 AT 的卻只能靠八張順子和三張 T 贏。',
      '加回大盲翻前的完整範圍，A9 的權益領先約 10%。牌桌上真的有人在轉牌打大，還要再判斷他的 TT、JJ、AK 各自有幾組會用這個尺寸。'
    ],chart:chart('A98 轉 J，讓大盲把其他手牌放回來',()=>[
      ...both(' 對兩口袋對',h=>equity(dry,'BB',turn,h,t=>['TT','JJ'].includes(t.hand))),
      ...both(' 對 AK',h=>equity(dry,'BB',turn,h,t=>t.hand.startsWith('AK'))),
      ...both(' 全範圍',h=>equity(dry,'BB',turn,h))
    ],'每次換小盲的底牌都重新扣牌。完整範圍指翻前加到 9bb 的手牌，沒有假設大盲一定會打到轉牌。')}
  ],
  transfer:'如果對方轉牌會拿所有 JJ 加注，TT 卻常常只跟，拿 AT 看到加注，還能指望對這兩手分到一半嗎？',
  resolution:'不能。AT 原來對 TT 分到接近九成，對 JJ 只分到兩成不到。要是小盲已經拿走一張 T，大盲又不常用 TT 加注，碰到容易贏的那一手就更少了。',
  rule:'換一張自己的牌，先算對同一手能多贏幾張河牌，再算對手拿到這一手的機會有沒有跟著改變。兩件事可能剛好互相抵消。'
});
