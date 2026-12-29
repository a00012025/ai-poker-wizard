import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {available} from '../../hand-classes.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {afterAction} from './paired-ranges.js';
import {potData} from '../../pot-study.js';
import {versus as range} from '../core/defence-ranges.js';
import {duel} from '../final/coverage-evidence.js';
import {combos,ev,points,premium,versus} from '../final/seat-evidence.js';

const co='t11618-CO',btn='br-t11618-CO-R4',sb=btn+'-F',bb='bub-11618-CO-BB-R4';
const sbFlat=btn+'-C',sbPush=btn+'-R12',bbFlat=sbFlat+'-F',bbPush=sbPush+'-F';
const afterSmallPush=sbFlat+'-R14',backToButton=afterSmallPush+'-F';
const afterCall=sb+'-C',afterEight=sb+'-R8',afterJam=sb+'-R14';
const pushedAfterCall=afterCall+'-R14';
const chips='f7965-CO',chipBtn='ft-7965-CO-BTN-RAI',chipSb='ft-7965-CO-SB-RAI';
const chipBb='ft-7965-CO-BB-RAI';
const tags=['ICM','千人賽','15.2%','泡沫前','CO','BTN','SB','BB','4bb','隔離加注'];
const pressure=(hero,villain=7)=>({id:'t11618',hero,villain,pressureMetric:'rp'});
const each=(hands,read)=>()=>hands.map(h=>[h,read(h)]);
const raises=[['平跟','C'],['加到 8','R8'],['全下']];
const both=(items,read)=>()=>items.flatMap(k=>[btn,sb].map((id,i)=>[
  (i?'小盲 · ':'BTN · ')+(Array.isArray(k)?k[0]:k),read(id,k,i?'R14':'R12')
]));
const againstCo=hands=>each(hands,h=>versus(co,h,'R4','eq'));
const isoGap=hands=>both(hands,(id,h,jam)=>gap(id,h,jam,'C'));

const afterShove=afterAction(co,'R4');
const ksSpec={
  id:sb,calls:['BB'],holdings:{CO:'QhQd',SB:'KsQs',BB:'AcAd'},
  boards:['KcQc8s2d3h','KcQc8s2dAh','KcQc8s2dKh'],
};

function prices(id){
  const {variants,seats}=potData({id,calls:[]});
  return seats.map(({seat,cap},i)=>({
    seat,call:cap-[0,.5,1][i],pot:variants[1<<i].total
  }));
}

const kqs={
  id:'bubble-isolation-kqs',title:'CO 推 4bb，BTN 的 KQs 要棄，換到小盲怎麼會推 14bb？',
  tags:[...tags,'KQs','KQo','Chip EV','邊池','風險溢價'],
  nodeIds:[btn,sb,co,bb,chips,chipBtn,chipSb,afterJam],focus:'KQs',holding:'KsQs',pressurePreset:pressure(5),
  focusByNode:{[co]:'QQ',[chips]:'KTo',[afterJam]:'AA'},
  intro:'千人賽剩 152 人。前面四家棄牌，CO 只剩 4bb，直接全下。你坐在 BTN，有 12bb，拿 K♠️Q♠️。小盲有 14bb，大盲有 16bb。',
  question:'假如只跟 CO 單挑，跟 4bb 只需要約 38% 勝率。KQs 對他的全下範圍估計有將近 45%，這手要跟，還是推 12bb 把兩個盲位趕走？',
  feedback:'原解每次都棄牌。換到小盲，前面的 BTN 已經棄牌，手上還是 K♠️Q♠️，這次原解全部推 14bb。先算贏 CO 能拿到多少，再看誰有辦法讓你出局。',
  sections:[
    {title:'三個位置要補的籌碼不同，能贏的底池也不同',paragraphs:[
      '你在 BTN 跟 4bb，假設兩個盲位都棄。CO 和你各放 4bb，盲注和 ante 合計 2.5bb，跟完是 10.5bb。只算籌碼，打平需要 4 除以 10.5，約 38.1%。',
      '換你在小盲，BTN 棄牌。你已經放了 0.5bb，只要再跟 3.5bb。大盲也棄的話，最後底池 10bb，門檻降到 35%。大盲自己拿到這個機會，則是補 3bb 爭 9.5bb。',
      '三個價格裡，只有大盲能在跟注的那一刻就確定打的是單挑。你在 BTN 跟完，手上還有 8bb，後面兩家都有能力再加注。',
    ],chart:chart('只剩你和 CO 攤牌，依籌碼計算的跟注門檻',()=>prices(co).map(({seat,call,pot})=>[seat,+(100*call/pot).toFixed(2)]),
      '身後的人都棄牌時才能用這個底池。只剩大盲時，原解拿 KQs 跟注比棄牌多約 0.479 的獎金 EV。')},
    {title:'想推 12bb 隔離，能打掉誰？',paragraphs:[
      'CO 的 4bb 已經全放進去了。你推到 12bb，能讓他棄掉 A9o 嗎？就算兩個盲位都棄，他還是可以用 A 高贏你。多出的 8bb 退回來，你們爭的仍是 10.5bb。',
      '你希望再加注能讓原本會進來的大盲或小盲棄牌。代價是有人願意跟到底時，連你最後的 8bb 都得拿出來。原解裡平跟和推都比棄牌少約 0.064 的獎金 EV，加到 8bb 虧得更多。',
      '輪到小盲，平跟已經比棄牌好。推 14bb 又比平跟多約 0.019。現在只有一個人能跟你爭後面那 10bb。',
    ],chart:chart('拿 KQs，各種打法的獎金 EV 減去棄牌 EV',both(raises,(id,[,code],jam)=>gap(id,'KQs',code??jam,'F')),
      '每列都以自己這一刻棄牌為基準，沿用解庫的 GTOW EV。加到 8bb 還有後手，兩個位置的全下則分別是 12bb、14bb。',null,ev)},
    {title:'回去看短碼，他把哪些牌放進這 4bb？',paragraphs:[
      '八個位置從 UTG 到大盲依序有 24、18、22、50、4、12、14、16bb。只算 Chip EV，CO 有約 49% 會推。KQs 對這批牌估計有 58% 權益，BTN 和小盲都會直接推。BTN 推比棄多約 1.43bb，小盲多約 1.86bb。',
      '回到泡沫前，CO 只推約 19%。他拿 KJo 還會推，拿 KTo 卻幾乎都棄。你想碰到踢腳落後的 K，卻得面對所有的 AK 和 AQ。拿走黑桃 K 和 Q，對方還有十二組 AK、十二組 AQ。',
      '把兩家一路攤牌的結果放回來。拿 KQs，對 KJo 約有 75% 勝率，對 AKo 和 AQo 都只剩三成左右。全部加權後還有 44.87%，這就是開頭那個比跟注門檻高的數字。',
    ],chart:chart('換掉名次獎金的影響，對 CO 全下範圍的單挑權益怎麼變？',()=>['KQs','KQo'].flatMap(h=>[
      [h+' · Chip EV',versus(chips,h,'RAI','eq')],[h+' · 泡沫前',versus(co,h,'R4','eq')]
    ]),'扣掉自己兩張牌，按 CO 各手全下的組數估算，平分各拿一半。沒有重建其他玩家棄掉的暗牌。籌碼解還少了加到 8bb 的選項。')},
    {title:'和 CO 打光，跟和大盲打光，差了什麼？',paragraphs:[
      '坐在 BTN，假設兩個盲位都棄牌，你跟 CO 單挑輸了還有 8bb。拿 12bb 跟任何一個盲位打光，輸了就出局。看看開打前的風險溢價。假設跟對方單挑打光，先不算底池裡的死錢，考慮名次獎金之後，需要超過五成的那一段勝率就是風險溢價。',
      'BTN 對 CO 只多要 2.27%，對兩個盲位卻各多要約 16.42%。換成小盲，對大盲一樣有很大的出局壓力，但 BTN 的 12bb 已經不會再參與這一手。',
    ],chart:chart('誰能淘汰你？看每列前一個位置承擔的風險溢價',()=>[
      ['BTN 對 CO',5,4],['BTN 對 SB',5,6],['BTN 對 BB',5,7],['SB 對 CO',6,4],['SB 對 BB',6,7]
    ].map(([label,h,v])=>[label,premium(11618,h,v)]),'這張表只比較兩家之間的風險。遇到短碼已經全下，還得分清楚主池和邊池，不能把兩人之間的風險溢價直接加到跟注所需的勝率上。',null,points)},
    {title:'現在你在小盲推滿，還有誰敢跟？',paragraphs:[
      '大盲拿 TT 到 AA 和 AK 每次都跟。拿 88、AQo 每次都棄。夾在中間的 99 約四成跟，AQs 接近一半跟。這兩手跟注比棄牌各少約 0.019 和 0.006 的獎金 EV，混合比例可能受收斂誤差影響。',
      '先不看 CO 的牌。你手上的 K♠️Q♠️ 讓大盲少三組 KK、三組 QQ、四組 AK。TT 到 AA 剩二十四組，AK 剩十二組。另有六組 99 和三組 AQs，分別乘上剛才的跟注率，合計約 39.97 組會跟。',
      '再按 CO 已經推的牌和大盲可能拿到的牌配對，排除撞牌，估計大盲約 2.92% 會跟你打到底。這裡沒有重建前面幾家棄掉的暗牌。先試一手他一定會跟的 AA。',
    ],chart:chart('小盲推到 14bb，大盲拿這些手牌會跟多少？',each(['99','TT','AQs','AKo','AA'],h=>rate(afterJam,'C',h)),
      '這次站在大盲的位置，先指定他拿哪一手。兩個盲位若都放進 14bb，CO 還是只能贏主池。','call')},
    {title:'小盲推了 14bb，輸給 CO 還能拿回 20bb？',potStudy:ksSpec,paragraphs:[
      '換你在小盲，BTN 已經棄牌。你拿 K♠️Q♠️ 推 14bb。假設 CO 拿 Q❤️Q🔷，大盲拿 A☘️A🔷 跟到 14bb。三家各拿出 4bb，加上 ante，主池 13bb。你和大盲各多放 10bb，邊池就是 20bb。',
      '公共牌先發 K☘️Q☘️8♠️2🔷。河牌 3❤️，CO 三條 Q 贏走 13bb。你拿兩對，贏過大盲的 AA，拿走 20bb。現在試著讓大盲棄牌。你的 10bb 會退回來，主池則被 CO 拿走。',
      '讓大盲重新跟注，河牌改成 A❤️。這次大盲三條 A，兩個池都贏，連你也出局。再改成 K❤️，兩家葫蘆，你用三張 K 贏過 CO 的三張 Q，拿到全部 33bb。',
    ]},
    {title:'換掉 Q 的花色，大盲能多跟幾組？',paragraphs:[
      '回到還不知道 CO 和大盲底牌的時候。你拿 K♠️Q🔷，先只扣自己的兩張牌，大盲會跟的仍約 39.97 組。兩手 KQ 都擋掉一組 AQs，也都只讓大盲留下三組 AKs 和九組 AKo。連 CO 已經全下這件事一起算，大盲跟注的機會也仍約 2.92%。',
      '可是只拿你和大盲的牌，估計你對這些跟注牌的權益從約 33% 降到約 29%。這個差距不只會影響 20bb 邊池。你還得同時贏過 CO，才能把剛才那 13bb 主池也拿走。',
      '當 BTN 棄牌，SB 拿 KQs 每次推到 14bb，KQo 卻約 92% 只跟到 4bb，直接推不到 3%。兩手都能擋住 KK 和 QQ，KQo 對 CO 的單挑 equity 卻少約 3%。KQo 平跟比全下多約 0.007 GTOW EV，差距仍然不大。'
    ],chart:chart('只對大盲的跟注範圍，兩手 KQ 各有多少單挑權益？',each(['KQs','KQo'],h=>versus(afterJam,h,'C','eq')),
      '只排除你自己的兩張牌。這裡沒有計入 CO 可能拿走的牌，也沒有把三人分池當成單挑。')},
  ],
  transfer:'還是小盲，BTN 已棄，只把 Q♠️ 改成 Q🔷。KQo 也會每次都推嗎？',
  resolution:'約 92% 只跟到 4bb，直接推剩約 2.55%。同樣擋住三組 KK 和三組 QQ，KQo 對 CO 的攤牌權益卻少了約 3%。原解平跟比推多約 0.007，兩個動作很近，頻率可能受收斂誤差影響。',
  rule:'前面已經有一家全下，隔離加注能打掉的只有還沒跟進來的人。先算沒人再跟時能贏哪一池，再算有人跟時多冒了多少風險。',
};

const pairs={
  id:'bubble-isolation-pairs',title:'BTN 面對 4bb 全下，88 平跟，JJ 推，怎麼 QQ 又回去平跟？',
  tags:[...tags,'Chip EV','12bb','88','JJ','QQ','慢打'],
  nodeIds:[btn,co,chipBtn,chips,bbFlat,bbPush,sb],focus:'88',holding:'8h8d',pressurePreset:pressure(5,6),
  focusByNode:{[co]:'77',[chipBtn]:'AA',[chips]:'55',[bbFlat]:'AJo',[bbPush]:'AJo'},
  intro:'千人賽剩 152 人，CO 前面四家都棄牌，他把最後 4bb 推進來。你在 BTN 有 12bb，拿 8❤️8🔷。後面的小盲有 14bb，大盲有 16bb。',
  question:'你跟 4bb，還留著 8bb。想保護這對 8，會不會寧可直接推，少讓一個人看翻牌？手上換成一對 J 或一對 Q 呢？',
  feedback:'88 有 95% 只跟注。再往上到 JJ，幾乎每次都推。多走一格，QQ 居然又有超過 99% 只跟。兩手都平跟的對子，想看到下一家做的事可不一樣。',
  sections:[
    {title:'把平跟 4bb 的牌翻開，哪一端比較多？',paragraphs:[
      '先不扣其他人的底牌。你拿到 88 有六組，約 5.7 組平跟。換成 JJ，六組裡面一組都不平跟。拿 QQ 卻有約 5.96 組平跟，AA 和 KK 更是各有完整六組。',
      '再往下找，77 還有約 2.20 組平跟，66 以下都棄牌。你在小盲看到 BTN 平跟，光是 QQ 以上的對子就有約 17.96 組，是 88 和 77 合計的 2.27 倍。拿掉手裡擋住的牌以前，別把這個動作讀成害怕打光。',
    ],chart:chart('CO 推 4bb，BTN 拿到這手對子後怎麼打？',()=>['88','JJ','QQ'].flatMap(h=>[
      [h+' 平跟',rate(btn,'C',h)],[h+' 推 12',rate(btn,'R12',h)]
    ]),'還有加到 8bb 的選項。JJ 約 0.31% 這麼打，QQ 約 0.17%。兩列加不滿一百的部分沒有算進棄牌。',['call','jam','call','jam','call','jam'])},
    {title:'只跟短碼打，三手牌的強弱沒有顛倒',paragraphs:[
      '先把兩個盲位放到旁邊。CO 拿 66 到 AA 都會推。你拿 88，面對更小的 66、77 有十二組，更大的 99 到 AA 卻有三十六組。換成 JJ，剛才的 88、99、TT 全變成你能壓制的牌，現在較小的有三十組，較大的只剩十八組。',
      '拿 QQ 只剩十二組更大的口袋對。這裡先算 CO 每次都推的那些對子，55 偶爾也會推，合計還不到 0.005 組。把所有高牌一起放回去，單挑權益從 88 的 54% 一路升到 QQ 的 68%。',
      '如果兩個盲位都會棄，推和跟注最後都只拿 4bb 跟 CO 打。就算 QQ 比 JJ 更能贏這 10.5bb，也還沒回答要不要推的問題。',
    ],chart:chart('對 CO 全下範圍的估計單挑權益',againstCo(['88','99','TT','JJ','QQ']),
      '固定你拿到的牌，再按 CO 推的組數加權。沒有把其他人的棄牌當已知底牌，也沒有加入任何一家盲位。')},
    {title:'把一對 J 換成一對 Q，誰少了三張勝張？',paragraphs:[
      '假設對方拿 A♠️Q🔷。碰到 J❤️J🔷，他可以靠 A 或 Q 中比你大的對子。現在把你的牌換成 Q❤️Q☘️，牌堆裡只剩一張 Q，發到這張，反而是你做成三條。原本能讓他反超的三張 Q 都沒用了。',
      '回到翻前。你拿 JJ，CO 有十二組 AQo。拿 QQ，這手只剩六組。你不但比較不怕遇到 AQo，連遇到它的機會也變少了。換成 AJo，這個變化提前在 88 換到 JJ 時就發生了。',
      '再多放一個人進來，手上原本還有很多機會被反超的對子，讓對方棄牌會有好處。但你若已經大幅領先，也可能想讓更弱的牌多放籌碼。要判斷值不值得，最後要看後面兩家真的怎麼回應。',
    ],chart:chart('同樣對兩張高牌，每手對子各有多少翻前權益？',()=>['AJo','AQo'].flatMap(v=>
      ['88','JJ','QQ'].map(h=>duel(h,v))),'只看兩家底牌，按合法花色估算，平分各拿一半。這裡用 CO 會推的兩手牌示範，不能當作盲位的跟注範圍。')},
    {title:'看起來像分界的 88 和 QQ，打錯一次損失多大？',paragraphs:[
      '拿 88 直接推，比平跟少約 0.003 的獎金 EV。拿 99 反過來多約 0.007。到了 JJ，推的優勢才拉開到約 0.046。QQ 又掉回差約 0.006，這次是平跟略好。',
      '想把 QQ 以上都跟著 JJ 推，最要小心的其實是 AA。這手直接推比平跟少約 0.112，連 KK 也少約 0.048。拿 AA 不會遇到更大的對子，KK 也只怕有人拿 AA。',
      '你在 BTN 平跟 4bb，假設小盲棄牌，大盲再推到 12bb。這時 CO 只能贏主池的 13.5bb。你如果跟，最後 8bb 和大盲多放的 8bb 會另成一個 16bb 的邊池。即使主池被 CO 拿走，你還是有一整池能向大盲拿價值。',
    ],chart:chart('BTN 推 12bb 的獎金 EV 減去平跟 4bb 的 EV',
      each(['88','99','TT','JJ','QQ','AA'],h=>gap(btn,h,'R12','C')),
      '數字愈靠近零，動作的差距愈小。88、99、QQ 在這幾個位置的頻率可能受收斂誤差影響。',null,ev)},
    {title:'只算籌碼，AA 還會留下來等人加注嗎？',paragraphs:[
      '把八家的籌碼完全保留，先不算名次獎金。BTN 拿 88 和 JJ 都直接推，AA 也有 98.5% 直接推。這時 AA 推比平跟只多 0.0002bb，幾乎分不出差別。88 推比平跟多約 0.039bb，反而更值得看。',
      '只算籌碼，CO 拿 22 到 55 也全部推。回到泡沫前，這二十四組幾乎都不見了。BTN 自己還多了加到 8bb 的選項，兩次面對的範圍和能選的尺寸都不同。',
    ],chart:chart('BTN 在同樣碼量下直接推 12bb 的頻率',()=>['88','JJ','AA'].flatMap(h=>[
      [h+' 籌碼',rate(chipBtn,'RAI',h)],[h+' 泡沫前',rate(btn,'R12',h)]
    ]),'兩次都是 CO 剩 4bb 全下，後面還有 14bb 和 16bb 的盲位。不同單位的 EV 不能相減。','jam')},
    {title:'回到泡沫前，你推滿能趕走大盲的哪幾手牌？',paragraphs:[
      '假設小盲棄牌。你平跟 4bb，大盲拿 AJo 幾乎總會加到 12bb，逼你拿剩下的 8bb 做決定。你一開始就推滿，他同樣拿 AJo，卻每次都棄牌。大盲有 16bb，兩條路最多都只會放進 12bb。',
      '拿 KQo 或 99 的大盲也一樣。你只跟，他幾乎都會把你推到全下。你先推，這兩手就都離開了。他還會跟的是 TT 到 AA 加上 AK，扣掉別人的牌之前，合計四十六組。',
      '只看你跟大盲單挑，拿 8❤️8🔷 對 99 約有 18% 權益，你很樂意讓他放棄。拿 Q❤️Q☘️ 對 99 約有 81%，對方若願意用 99 打光，反而是你領先。大盲的打法一樣，趕走他對你的好處卻變了。',
    ],chart:chart('小盲棄牌後，大盲願意放到 12bb 的頻率',()=>['AJo','KQo','99'].flatMap(h=>[
      [h+' 加到 12',rate(bbFlat,'R12',h)],[h+' 跟到 12',rate(bbPush,'C',h)]
    ]),'同一手牌的第一列是你只跟，第二列是你先推。只在第一列，大盲還有機會把你逼走。',['jam','call','jam','call','jam','call'])},
    {title:'大盲能這樣做幾次？先扣掉手裡的兩張牌',paragraphs:[
      '你拿 88，剛才四十六組跟注一組都沒擋。手上換成 QQ，大盲的 QQ 從六組變成一組，只剩四十一組跟注。再把 CO 可能拿走的牌也扣掉，兩次大盲跟你全下的機會分別約 3.37% 和 2.96%。',
      '如果你只跟到 4bb，大盲能多拿不少牌來加注。你拿 88，他約 8.88% 推。你拿 QQ，除了擋五組 QQ，還擋掉一半的 KQo 和 AQo，他約 7.66% 推。這些就是你決定留 8bb 時，得先想好怎麼打的對局。',
      '如果 BTN 棄牌，換成小盲拿 88，身後只剩 BB。這時直接推 14bb 比平跟多約 0.016 GTOW EV，原解每次都推。QQ 卻約 82% 平跟，剩下加到 8bb，一次也沒直接推。'
    ],chart:chart('固定 BTN 的底牌，估計大盲有多常加到或跟到 12bb',()=>[['88','8h8d'],['QQ','QhQc']].flatMap(([h,hole])=>[
      [h+' 平跟後',afterShove(hole,bbFlat,'R12')],[h+' 推滿後',afterShove(hole,bbPush,'C')]
    ]),'按 CO 全下和大盲回應的組數配對，排除撞牌。兩條路都假設小盲棄牌，未重建小盲或前四家棄掉的暗牌。',['jam','call','jam','call'])},
  ],
  transfer:'坐到小盲，BTN 棄牌，還是 CO 推 4bb。這次拿 88 也要先跟到 4bb 嗎？',
  resolution:'原解每次都推 14bb，比平跟的獎金 EV 多約 0.016。小盲已經下了 0.5bb，身後只剩大盲。拿 QQ 的時候，約 82% 平跟，其他都加到 8bb，還是沒有直接推。',
  rule:'拿對子決定要不要隔離，先看自己對哪些高牌怕兩張、對哪些只怕一張。再把盲位能給的額外價值和可能輸掉的後手一起算進去。',
};

const jack={
  id:'bubble-isolation-jack',title:'AJo 在 BTN 幾乎都跟，為什麼小盲卻幾乎都推？',
  tags:[...tags,'AJo','ATo','A9s','阻擋效應'],
  nodeIds:[sb,btn,co,afterCall,afterJam,pushedAfterCall],focus:'AJo',holding:'AsJd',pressurePreset:pressure(6),
  focusByNode:{[co]:'ATo',[afterCall]:'AQo',[afterJam]:'AQo',[pushedAfterCall]:'ATo'},
  intro:'千人賽剩 152 人，前面四家都棄牌，輪到 CO 推 4bb。BTN 有 12bb，棄牌。你在小盲有 14bb，拿 A♠️J🔷。大盲還有 16bb。',
  question:'假如你剛看過 BTN 拿 AJo 怎麼打，知道他幾乎每次都只跟到 4bb。你已經放了 0.5bb，只剩 3.5bb 要補，這次要不要也平跟？',
  feedback:'原解約 99.68% 直接推 14bb。要是把手裡的 J 換成 T，反而約九成平跟。為什麼差一個點數就換了打法？先讓 CO 翻開一手平常特別容易被漏掉的 KJo。',
  sections:[
    {title:'同一手 AJo，想跟誰看翻牌？',paragraphs:[
      'CO 已經沒籌碼。小盲只跟到 4bb，大盲再補 3bb，三個人就看到 13bb 的翻牌。你還有 10bb，大盲還有 12bb，翻牌由你先行動。如果兩個人都沒中，下一注很可能就會影響誰能留下來跟 CO 攤牌。',
      '換你在 BTN 平跟，小盲棄牌，還是大盲再補 3bb。這次底池有 13.5bb，因為小盲留下 0.5bb。你還有 8bb，卻能先看大盲怎麼打。當然，小盲也可能跟注或再推，能不能看翻牌還沒確定。',
      '小盲想隔離，只要讓大盲棄牌。BTN 要達到相同效果，兩家都得放棄。拿同一手牌換位置，看到的翻牌價格、剩下的人和翻後順序都不一樣。',
    ],chart:chart('面對 CO 的 4bb，拿 AJo 各有多常採用這個動作？',
      both(raises,(id,[,code],jam)=>rate(id,code??jam,'AJo')),
      '兩個位置都不棄牌。小盲直接推到 14bb，BTN 直接推到 12bb。這裡還沒問誰願意跟注。',['call','call','raise','raise','jam','jam'])},
    {title:'大盲一棄，手裡那張 J 就要跟 CO 比了',paragraphs:[
      '先固定 A♠️。CO 拿 AKo、AQo 全推，扣掉這張 A 之後各剩九組。你拿 J 或 T，遇到這十八組都吃虧。拿 AJo 對其中任一手，單挑權益只在 26% 左右。',
      '可是 CO 也會推 ATo 和 KJo。拿 AJo，這兩手各有九組，一起中 A 或者一起中 J，通常是你的踢腳領先。換成 ATo，遇到 ATo 兩家平手起跑，遇到 KJo 雖然還是領先，卻連對方中 J 也得躲。',
      '把花色也放回來看。你若拿 A♠️T♠️，翻牌出 7♠️6♠️2🔷 就有最大同花聽牌。換成 A♠️T🔷，還得等兩張黑桃才行。整段範圍算完，ATs 追回一部分差距，仍然落後 AJo。',
    ],chart:chart('只跟 CO 單挑，這四手牌估計能分到多少底池？',againstCo(['ATo','ATs','AJo','AJs']),
      '依 CO 各手全下組數估算，先排除自己拿走的兩張牌，沒有重建前面棄掉的暗牌。這裡不分你坐哪一個位置。')},
    {title:'原本被壓制的 J，也可以贏過你的 T',paragraphs:[
      '把 CO 的牌翻成 K❤️J☘️。假設公共牌依序是 J♠️8☘️3🔷2❤️6♠️。你拿 A♠️J🔷，兩家都一對 J，你的 A 踢腳能贏。換成 A♠️T🔷，反而是對方靠這張 J 反超。',
      '再多想一步。你手裡拿著 J，對方的 KJo 只剩九組。換成 T，十二組全部都在。拿 AJo 想碰到這手牌，一張 J 卻擋掉三組。看到阻擋效應時，還得分清楚自己擋到的是誰的哪一手牌。',
    ],chart:chart('四張底牌固定牌型，AJ 和 AT 各自喜歡遇到誰？',()=>['KJo','ATo','AQo'].flatMap(v=>
      ['AJo','ATo'].map(h=>duel(h,v))),'圖裡從翻前開始平均各種合法花色和公共牌。遇到 AQo，J 換成 T 的差距就很小。')},
    {title:'AJo 的全下率從不到 1% 變成超過 99%，獎金 EV 呢？',paragraphs:[
      '回到小盲。拿 AJo，平跟比棄牌多約 0.596，直接推多約 0.607，兩個動作只差 0.011 的獎金 EV。拿 ATo，改成平跟領先約 0.004。兩手都值得入池，直接把 ATo 棄掉，損失遠大於把它跟著 AJo 推。',
      '站在 BTN，情況又變了。拿 ATo 推比平跟少約 0.042，AJo 則少約 0.018。把 T🔷 換成 T♠️，ATs 有一半左右直接推，推比平跟多約 0.002。這麼小的差距可能來自收斂誤差，不必硬背哪次該推。',
    ],chart:chart('ATo、ATs 和 AJo 直接推的獎金 EV 減去平跟 4bb 的 EV',isoGap(['ATo','ATs','AJo']),
      '同一位置、同一手牌內比較。小盲還有加到 8bb 的選項，ATo 約有 4.93% 走這條路。',null,ev)},
    {title:'再降一格，A9o 在哪裡開始要棄？',paragraphs:[
      '改拿 A♠️9🔷，CO 原本的 ATo、AJo、AQo、AKo 這三十六組都能壓制你。BTN 平跟約少 0.015，直接推少約 0.105，原解全部棄牌。換成 A♠️9♠️，四組同花 A9 在 BTN 都平跟。',
      '小盲拿 A9o 卻還有約 96% 平跟。拿 A9s，直接推約 52%，平跟約 45%。先推比先跟只多約 0.0006。手上的花色可能是決定要不要入池的關鍵，也可能只是把兩個很接近的動作重新分配。',
    ],chart:chart('同樣拿 A9，平跟的獎金 EV 減去棄牌 EV',
      both(['A9o','A9s'],(id,h)=>gap(id,h,'C','F')),
      '只有 BTN 的 A9o 在零以下。小盲的 A9o 還有約 3.7% 加到 8bb，沒有直接推。',null,ev)},
    {title:'拿 AJo 先推，能不能讓大盲丟掉更好的 A？',paragraphs:[
      '回到你在小盲拿 A♠️J🔷。假如你只跟 4bb，大盲拿 AQo 約 97% 會再推。你直接推 14bb，他卻全部棄牌。你的 AJo 對 AQo 單挑只有約 26% 權益，當然希望他離開。',
      '再把大盲的牌換成 ATo。你只跟，他約 87% 推。你先推，他也全部棄牌。你對 ATo 單挑約有 73% 權益。雖然他棄牌就失去反超的機會，卻也沒再拿較弱的牌放進更多籌碼。',
      '若你手上是 A♠️T🔷，大盲的 AJo 也變成你很想趕走的牌。可是原解這次反而常平跟。光靠幾手大盲會棄的牌，還算不出你該推多少。',
    ],chart:chart('小盲先跟或先推，大盲拿三種不同花 A 有多常打到 14bb？',()=>['ATo','AJo','AQo'].flatMap(h=>[
      [h+' 再推',rate(afterCall,'R14',h)],[h+' 跟注',rate(afterJam,'C',h)]
    ]),'每手牌先看小盲跟到 4bb、大盲再推，再看小盲推滿、大盲跟到 14bb。大盲一開始有 16bb。',['jam','call','jam','call','jam','call'])},
    {title:'兩家都放到 14bb，誰先推還有差嗎？',paragraphs:[
      '你先推，再被大盲跟，對方只剩 99 以上的口袋對、AK 和部分 AQs，其中 99 也只跟一部分。你拿 AJo，對這些牌的單挑權益約 29%。若你先跟、大盲再推，他有 ATo、KQo，連 A7s 都常推。這次你對他的權益約 44%。',
      '兩條路上，大盲願意打到底的牌不一樣。先跟再面對全下，你還能放棄底池，保留 10bb。先推被跟就得攤牌。即使對大盲有 44%，主池還有一個 CO，不能拿這個數字直接判斷剩下的 10bb 該不該跟。',
      '小盲平跟再遇到大盲反推，ATo 每次都棄牌。拿 10bb 跟完比棄牌少約 2.23 的獎金 EV。AJo 原本只約 0.02% 平跟，留下約 0.0024 組。這次沒有它的明細，不能直接套用 ATo 的策略。',
      '坐回 BTN，把 AJo 換成 AJs，對 CO 的單挑 equity 從約 55% 增至 57%。這時平跟比棄牌多約 0.467 GTOW EV，全下多約 0.493，原解每次都推。雖然一樣能擋到 AA 和 JJ，被跟注以後多了同花的機會，也會影響兩個動作的取捨。'
    ],chart:chart('小盲對大盲再推或跟注的範圍，各有多少單挑權益？',()=>['ATo','AJo'].flatMap(h=>[
      [h+' 對再推範圍',versus(afterCall,h,'R14','eq')],[h+' 對跟注',versus(afterJam,h,'C','eq')]
    ]),'先扣掉小盲的底牌，只用兩副牌估算。圖中每兩列都是指定小盲拿同一手牌，比較大盲再推和跟注的兩段範圍。')},
  ],
  transfer:'坐回 BTN，把 A♠️J🔷 改成 A♠️J♠️。原本平跟的理由還夠嗎？',
  resolution:'這組 AJs 在 BTN 每次都推。平跟比棄牌多約 0.467，推多約 0.493。兩手都擋住一張 A 和一張 J。AJs 對 CO 的單挑權益約 57.39%，AJo 約 55.14%。要解釋為什麼一手推、一手跟，還得看兩個盲位會怎麼回應。',
  rule:'換一張踢腳，先找對方哪些手牌會從被你壓制變成有兩張活牌。再看下一家還能不能加注，自己平跟以後由誰先打翻牌。',
};

const aceKing={
  id:'bubble-isolation-ace-king',title:'小盲拿 AK，為什麼同花的反而會平跟 4bb？',
  tags:[...tags,'AKs','AKo','AQs','14bb','Chip EV','阻擋效應'],
  nodeIds:[sb,co,btn,chipSb,chipBtn,afterCall,afterEight,afterJam],focus:'AKs',holding:'AsKs',pressurePreset:pressure(6),
  focusByNode:{[co]:'AKo',[chipSb]:'AQs',[afterCall]:'AKo',[afterEight]:'AKo',[afterJam]:'AKo'},
  intro:'千人賽剩 152 人，CO 前面四家都棄牌，他把最後的 4bb 推進來。BTN 的 12bb 棄牌。你坐在小盲，手裡是 A♠️K♠️，有 14bb。大盲有 16bb，還沒行動。',
  question:'想留大盲一起看翻牌，你會選這手 AK，還是 A♠️K🔷？要是兩手都直接推 14bb，哪一手會少賺？',
  feedback:'同花那手約七成只跟到 4bb，另一手從不平跟。可是再看獎金 EV，兩手都是直接推略高。為什麼選得比較少的動作還多賺了一點？',
  sections:[
    {title:'先想清楚，想留下來的是哪一位',paragraphs:[
      '你手上這兩張黑桃即使從頭到尾都沒中對，也可能靠 A 高贏 CO。現在要多考慮一個人。小盲推 14bb，大盲棄牌，CO 仍然有機會贏那 10bb，卻不能碰你多推出去的 10bb。',
      '假如你只跟到 4bb，大盲補 3bb，你會拿剩下的 10bb 在 13bb 裡先行動。你多了一個能跟你下注的人，也多了一個能把你趕走的人。就算手上能贏 CO，翻後一旦棄牌，連主池都沒有你的份。',
      '原解還保留加到 8bb。大盲如果跟，你們各有 4bb 在主池、另外各有 4bb 在邊池。翻牌前你有 6bb，對方還有 8bb。只看平跟或全下，會少算 AKo 大約一成的選擇。',
    ],chart:chart('小盲拿同花和不同花 AK，怎麼回應 CO 的 4bb？',()=>raises.flatMap(([label,code])=>
      ['AKs','AKo'].map(h=>[h+' '+label,rate(sb,code??'R14',h)])),
      '同花 AK 平跟約 70%，加到 8bb 約 5%，直接推約 25%。兩手都不棄牌。',['call','call','raise','raise','jam','jam'])},
    {title:'兩手都擋三組 AA、三組 KK，還少算了什麼？',paragraphs:[
      '先把 CO 的牌翻過來看。AA、KK、AK 都直接推。你拿黑桃 A 和黑桃 K，另外三張 A 配另外三張 K，還有九組 AK。當中同花的有紅心、方塊、梅花三組。',
      '把手上的黑桃 K 換成方塊 K。還是三張 A、三張 K 可以配對，但黑桃缺 A，方塊缺 K，只有紅心和梅花能配成同花。九組 AK 沒變，卻有一組從同花變成不同花。',
      '如果你想知道這個改變對大盲有多大影響，還得分別問他拿同花和不同花 AK 會怎麼做。只數剩下幾組 AK，會漏掉兩種牌採取不同行動的可能。',
    ],chart:chart('扣掉你的兩張牌，對手還可以拿到幾組 AK？',()=>['AKs','AKo'].flatMap(h=>
      ['AKs','AKo'].map(v=>[h+' 留 '+v,available(h,v)])),
      '先只扣掉你的牌。還沒看 CO 或大盲實際怎麼打，也沒有把前面棄掉的底牌當作已知。',null,combos)},
    {title:'真的只跟 CO 攤牌，黑桃可以救哪一手？',paragraphs:[
      '假設 CO 拿 A❤️A☘️，公共牌發 7♠️4♠️8🔷J☘️2♠️。拿 A♠️K♠️，你最後一張牌補到同花。換成 A♠️K🔷，湊不滿五張黑桃，從頭到尾都落後。',
      '同樣碰到 AA，翻前單挑權益從 AKo 約 6.8% 變成 AKs 約 12.2%。碰到 AQo，兩手原本就有踢腳優勢，差距只剩 1% 左右。兩張底牌同花能改善多少，跟對手是哪一手有關。',
      '把 CO 用來推的牌全部放回去。兩手都留給他約 195.43 組。一路攤牌，AKs 約有 64.94% 權益，AKo 約有 63.27%。這一段只算你和 CO，還不能決定值不值得讓大盲進來。',
    ],chart:chart('固定 CO 的牌型，兩手 AK 各能分到多少底池？',()=>['AA','88','AQo'].flatMap(v=>
      ['AKs','AKo'].map(h=>duel(h,v))),'從翻前平均合法花色與公共牌，平分算一半。上面那五張公共牌只示範一種贏法。')},
    {title:'把 AKs 的平跟改成推，為什麼沒少賺？',paragraphs:[
      '看同花 AK。平跟比棄牌多 1.1598 的獎金 EV，推比棄牌多 1.1623。推多出的 0.0025 很小。原解裡平跟接近七成，卻不能據此斷言平跟才是獲利比較高的打法。這點落差可能是收斂誤差。',
      '換成不同花 AK，差距變成推多約 0.014。即使這手沒有平跟，兩個選項仍然都比棄牌好很多。這裡要分清楚，想省去一個平跟選項，和連牌都不打，是代價完全不同的決定。',
      '如果你坐在 BTN，有 12bb，後面兩家都能淘汰你。這次 AKs、AKo 都超過 99% 推，兩手比平跟分別多約 0.014 和 0.028。回到小盲，少了這一個人，還換了籌碼和已經投入的盲注，不能把差距全歸給一張黑桃。',
    ],chart:chart('小盲加到 8bb 或直接推的獎金 EV，各自減去平跟 EV',()=>['AKs','AKo'].flatMap(h=>[
      [h+' 加到 8',gap(sb,h,'R8','C')],[h+' 推 14',gap(sb,h,'R14','C')]
    ]),'每列用小盲平跟 4bb 當基準。加到 8bb 還留下 6bb，所以和直接推是兩個不同的選項。',null,ev)},
    {title:'把獎金壓力拿掉，哪手還會這樣打？',paragraphs:[
      '八家籌碼原樣保留，只算 Chip EV。小盲拿 AKs 還有約 52% 平跟，AKo 一樣全部直接推。AKs 平跟比直接推多不到 0.001bb。再把 AKs 放回 BTN，只剩約 1.7% 平跟。',
      '試試同花 AQ。小盲在籌碼解也有 56% 平跟，和 AKs 很像。換回泡沫前，AQs 卻完全沒有平跟，直接推約 99%。CO 會拿哪些牌推、大盲還會怎麼回應，連有沒有加到 8bb 都跟著變。如果只記得 AKs 能平跟，很容易把 AQs 也放進平跟範圍。',
    ],chart:chart('同一桌籌碼，小盲拿到哪些牌會跟到 4bb？',()=>['AKs','AKo','AQs'].flatMap(h=>[
      [h+' 籌碼',rate(chipSb,'C',h)],[h+' 泡沫前',rate(sb,'C',h)]
    ]),'只算籌碼時，小盲選棄牌、平跟或推。到了泡沫前，另有加到 8bb。圖裡只比較兩邊都有的平跟。','call')},
    {title:'剛才留給大盲的九組 AK，哪幾組會棄牌？',paragraphs:[
      '回到泡沫前。你平跟，大盲拿任何 AK 都推。你先推，他拿任何 AK 都跟。唯一有一點分別的是你加到 8bb，大盲的 AKo 約 0.2% 跟注，其他還是推到 14bb，AKs 每次推。',
      '所以你手上的黑桃 K 換成方塊 K，雖然讓對方少一組 AKs、多一組 AKo，卻沒有因此多趕走一組 AK。這兩手牌即使花色不同，大盲照樣跟你打。',
    ],chart:chart('小盲先跟、加到 8bb 或推滿，大盲的 AK 各有多常打到 14bb？',()=>[afterCall,afterEight,afterJam].flatMap((id,i)=>
      ['AKs','AKo'].map(h=>[['跟後','8bb 後','推後'][i]+' '+h,rate(id,i===2?'C':'R14',h)])),
      '前四列是大盲再推，最後兩列是跟注。大盲留在手裡的籌碼都是 2bb。',['jam','jam','jam','jam','call','call'])},
    {title:'那麼加到 8bb 與推滿，究竟差在哪裡？',paragraphs:[
      '看大盲的 88 和 AQo。你先推，他這兩手都棄。你只加到 8bb，他拿 88 約六成推，拿 AQo 約四成半推。你的 AK 對 AQo 有踢腳優勢，對 88 卻得想辦法反超。',
      '你拿 A♠️K♠️，對大盲跟注全下的範圍，單挑權益約 45%。如果你只加到 8bb，他再推，你對他的單挑權益約 50%。這條路在小盲所有手牌裡只占約 0.38%，大盲的部分混合頻率和 EV 落差很大，估算也會受影響。',
      '看小盲加到 8bb 的牌，AKo 約 10% 用這個尺寸，AKs 約 5%。前者有十二組，後者只有四組。按實際頻率換算，約有 1.23 組 AKo、0.22 組 AKs。同一個加注範圍裡，前者其實超過後者五倍。'
    ],chart:chart('小盲拿兩種 AK，對大盲再推或跟注的範圍各有多少單挑權益？',()=>['AKs','AKo'].flatMap(h=>[
      [h+' 對再推範圍',versus(afterEight,h,'R14','eq')],[h+' 對跟注',versus(afterJam,h,'C','eq')]
    ]),'每手牌的第一列先加到 8bb，第二列直接推滿。只固定小盲的牌，未計 CO 的全下範圍或其他人的棄牌。')},
  ],
  transfer:'只看泡沫前的小盲，你猜加到 8bb 的牌裡，AKs 和 AKo 哪一手組數多？',
  resolution:'AKo 有十二組，約 10.23% 加到 8bb，留下約 1.23 組。AKs 有四組，約 5.46% 用這個尺寸，只留下約 0.22 組。只比 10% 和 5%，會把兩手的組數差距看得太小。',
  rule:'同樣擋掉一張 A 和一張 K，還要分別數同花和不同花的組合。選擇平跟或隔離時，再看換一個動作究竟會少賺多少。',
};

const blindSeats=[chipBtn,chipSb,chipBb];
function alone(h,{pot,call}){
  return +(pot*range(chips,h,'RAI').eq-call).toFixed(3);
}

const deuces={
  id:'bubble-isolation-deuces',title:'就算只算籌碼，為什麼拿 22 有 47% 權益卻不能跟 4bb？',
  tags:[...tags,'Chip EV','22','33','小對子','底池賠率'],
  nodeIds:[chipBtn,chips,chipSb,chipBb,sb,co],focus:'22',holding:'2s2d',pressurePreset:pressure(5),
  focusByNode:{[chips]:'A3o',[co]:'A3o',[sb]:'33'},
  intro:'八人桌，從 UTG 到 BB 的籌碼是 24、18、22、50、4、12、14、16bb。前面棄牌到 CO，他推 4bb。你在 BTN 拿 2♠️2🔷。先只算籌碼，最後再看千人賽剩 152 人的同一桌。',
  question:'你跟 4bb，底池變成 10.5bb，打平只需要約 38% 勝率。假如 CO 的全下範圍已經知道，你有約 47% 權益，怎麼還會虧？',
  feedback:'BTN 拿 22 跟注比棄牌少 0.047bb，推也少了約 0.065bb。這次不能把原因歸給獎金壓力。把手上的 22 先移到小盲，再移到大盲，試著找出是哪一步算錯了。',
  sections:[
    {title:'先替會跟注的自己算一遍',paragraphs:[
      '這個 Chip EV 解裡，CO 有約 48.72% 會推。22 對他的全下範圍約有 47.37% 攤牌權益。要是保證從這裡只剩兩家打到河牌，你平均能從 10.5bb 裡拿回約 4.97bb。扣掉自己跟的 4bb，平均多約 0.97bb。',
      '換成 33，對 CO 有約 49.30%，連五成都不到。你還是會想跟，因為盲注和 ante 已經在裡面。主池裡原本的 2.5bb，只有在後面兩家都沒有再參與的時候，才完全由你跟 CO 兩個人分。',
    ],chart:chart('Chip EV 桌，對 CO 全下範圍的單挑權益',each(['22','33','88','AA'],h=>versus(chips,h,'RAI','eq')),
      '按 CO 每手推的組數加權，扣掉自己拿的牌，平分各拿一半。只拿兩副底牌做單挑試算，沒有使用任何人的棄牌資訊。')},
    {title:'把兩個盲位的行動放回來',paragraphs:[
      '你在 BTN 跟注以後，小盲仍然能把 14bb 推進來。你若選擇棄牌，已經跟的 4bb 就輸了。小盲若棄牌，大盲也能讓你面對同樣的問題。假如只是又多一人跟到 4bb，你還得想辦法把剩下的權益打到攤牌。',
      '換成小盲，BTN 已經棄牌。試算只跟 CO 打，你補 3.5bb，贏的時候拿回 10bb，平均約賺 1.24bb。原解裡跟注有約 0.48bb。這次即使要經過大盲，跟注仍比棄牌好。',
      '輪到大盲，前面兩家都棄了。你補 3bb，跟完 9.5bb，確定不會有人再加注。試算多約 1.50bb，原解多約 1.37bb。兩者還是有落差。前面幾家怎麼棄牌會改變餘牌分布，只拿你和 CO 的牌來算，並沒有重現原解的全部條件。',
    ],chart:chart('拿 22，假設只剩兩家與原解跟注各比棄牌多幾 bb？',()=>prices(chips).flatMap((p,i)=>[
      [p.seat+' 單挑',alone('22',p)],[p.seat+' 原解',gap(blindSeats[i],'22','C','F')]
    ]),'單挑列把 CO 的牌固定在原本的全下範圍，再把其他人視為不參與。原解列是各自決策裡的跟注 EV，不能把兩列之差全算成被加注的損失。',null,'bb')},
    {title:'BTN 直接推，能省掉這個問題嗎？',paragraphs:[
      '你推 12bb，確實不必在翻牌面對兩張高牌決定跟不跟。但是只要其中一個盲位願意跟到底，你就會從只想拿 4bb 跟 CO 攤牌，變成連剩下的 8bb 都要冒險。原解裡 22 推比平跟還少約 0.017bb。',
      '換成 33，平跟和推都回到正值。這手超過 99% 直接推，卻只比平跟多約 0.003bb，差距小到可能有收斂誤差。真正值得分清楚的是 22 兩種都虧，33 兩種都賺。',
    ],chart:chart('BTN 的兩種入池方式，各自用行動 EV 減去棄牌 EV',()=>['22','33'].flatMap(h=>[
      [h+' 平跟',gap(chipBtn,h,'C','F')],[h+' 推',gap(chipBtn,h,'RAI','F')]
    ]),'這桌 BTN 只能棄牌、跟到 4bb 或推 12bb。這裡的正負號已經包含身後兩家怎麼回應。',null,'bb')},
    {title:'差一點的對子，換掉了哪些對局？',paragraphs:[
      'CO 拿 22 和 33 都推。你拿兩張 2，對方只剩一組 22，卻還有六組 33。你拿 33，就換成六組 22 和一組 33。這是你第一次能讓短碼推進來一整手比你小的口袋對。',
      '再看 A3o。你拿 22，對方的 A 和 3 都比你的對子大。手上換成 33，發一張 3 你就有三條。但也要記得，對方已經少掉六組 A3o。另一邊，CO 的 A2o 從六組增加到十二組。這些變化都算在前面那 2% 裡。',
    ],chart:chart('只看 CO 的三手全下，兩個小對子各有多少權益？',()=>['22','A2o','A3o'].flatMap(v=>
      ['22','33'].map(h=>duel(h,v))),'對手每次固定一種牌型。22 遇到另外兩張 2，兩家機會一樣，並非每次都平分。')},
    {title:'那是不是每手牌的單挑試算都偏高？',paragraphs:[
      '88 在 BTN 平跟，原解約賺 1.82bb，還是比只跟 CO 打的 2.37bb 低。換成 AA，順序反過來了。你跟 4bb，原解比棄牌多 6.58bb。就算每次都贏走單挑底池，扣掉跟注也只賺 6.5bb。',
      '能超過單挑的上限，表示你拿 AA 時，身後兩家願意繼續放籌碼進來很有價值。至於加注或平跟哪個好，還得再看原解。這桌 AA 直接推約賺 6.58003bb，和平跟只差 0.0002bb。',
    ],chart:chart('BTN 拿大一點的口袋對，平跟各比棄牌多多少？',()=>{
      const [button]=prices(chips);
      return ['88','AA'].flatMap(h=>[[h+' 單挑',alone(h,button)],[h+' 原解',gap(chipBtn,h,'C','F')]]);
    },'單挑估計固定只爭 10.5bb。AA 能讓你從身後兩家多拿到籌碼，實際跟注的 EV 可能高過這種估法。',null,'bb')},
    {title:'回到泡沫前，小盲連 22 都放棄了',paragraphs:[
      '換成千人賽剩 152 人，CO 只有約 19% 推。剛剛的 22、33、A2o、A3o 全部不在裡面。你在小盲補 3.5bb，連同已下的 0.5bb 一共投入 4bb，還有 10bb 在手上。',
      '小盲拿 22，平跟比棄牌少約 0.034 的獎金 EV，原解全棄。33 有約 82% 平跟，卻比棄牌少約 0.0003，幾乎打平。到了 44，平跟才明確比棄牌好約 0.038。',
      '55 約 69% 平跟，66 雖然平跟更賺，卻只剩約 13% 平跟，另有約 87% 全下。66 全下比平跟還多約 0.006 GTOW EV。決定平跟幾次，還要看這手牌有沒有更賺的入池方式。'
    ],chart:chart('泡沫前，小盲跟到 4bb 的獎金 EV 減去棄牌 EV',
      each(['22','33','44','55','66'],h=>gap(sb,h,'C','F')),
      '這裡換成獎金解。小盲還能加到 8bb 或推滿 14bb。圖裡只比平跟和棄牌，沒有替其他動作排先後。',null,ev)},
  ],
  transfer:'上圖小盲拿 66 平跟比 55 更賺。那 66 也會比 55 更常平跟嗎？',
  resolution:'55 約 69% 平跟，66 只剩約 13% 平跟，約 87% 直接推。原解拿 66 推比平跟多約 0.006 的獎金 EV。平跟更賺的那一手，可能還有更好的進池方式。',
  rule:'用底池賠率驗算以前，先確定你跟注就能攤牌。身後還有人能加注，單挑試算可能高估小對子的跟注，也可能低估 AA。',
};


const behindButton=read=>()=>['TT','JJ','AQo'].flatMap(h=>[
  [h+' 對平跟',read(sbFlat,h)],[h+' 對全下',read(sbPush,h)]
]);
const buttonMix=subset=>()=>[['TT','TsTd'],['AQo','AdQc'],['KQs','KsQs']].flatMap(([h,hole])=>[
  [h+' 對平跟',afterShove(hole,btn,'C',subset)],[h+' 對全下',afterShove(hole,btn,'R12',subset)]
]);

const blindTens={
  id:'bubble-isolation-blind-tens',title:'CO 推 4bb，BTN 只跟，小盲的 TT 怎麼比看到全下還怕？',
  tags:[...tags,'TT','JJ','AQo','KQs','慢打','邊池'],
  nodeIds:[sbFlat,sbPush,btn,co,sb,backToButton],focus:'TT',holding:'TsTd',pressurePreset:pressure(6,5),
  focusByNode:{[btn]:'QQ',[co]:'ATo',[sb]:'KQs',[backToButton]:'AJo'},
  intro:'千人賽剩 152 人。CO 前面四家都棄牌，他把最後 4bb 推進來。BTN 有 12bb，只跟 4bb。你在小盲拿 T♠️T🔷，有 14bb，後面的大盲有 16bb。',
  question:'你只要再補 3.5bb，就能讓底池來到 14bb。若是 BTN 直接推滿，要爭這一手就貴多了。哪一次你比較願意把 14bb 放進去？',
  feedback:'看到平跟，小盲 99.96% 棄掉 TT。看到全下，反而約三成再推。先把 BTN 拿到 AA、KK 和 QQ 時選的動作找出來，再看看自己有沒有擋到。',
  sections:[
    {title:'先把你不能選的動作拿掉',paragraphs:[
      'BTN 平跟，原解裡你可以棄牌、跟到 4bb 或推 14bb。這次沒有加到 8bb。BTN 如果推滿，這份解只讓你棄牌或推到 14bb，沒列平跟到 12bb 的選項。大盲還沒行動，你多推的 2bb 也可能有人跟。',
      'TT 面對平跟，有約 0.02% 也跟、0.02% 推。換成 JJ，跟注約 12%，推約六成，仍舊要棄掉約 28%。如果 BTN 先推了，JJ 每次都推。',
      '改拿 A🔷Q☘️，適合全下的時機正好和 JJ 相反。BTN 只跟 4bb，你幾乎每次都推到 14bb。BTN 直接推 12bb，你卻每次都棄牌。',
    ],chart:chart('小盲拿同一手牌，對 BTN 的兩種動作各有多常推到 14bb？',behindButton((id,h)=>rate(id,'R14',h)),
      '每兩列換一手底牌。面對 BTN 平跟，沒有推的部分還要分成棄牌和跟注。','jam')},
    {title:'BTN 拿到最大的十八組牌，幾乎都只跟了 4bb',paragraphs:[
      'AA 和 KK 各六組，全部平跟。QQ 也有約 5.96 組平跟，剩下不到 0.04 組分給加到 8bb 和推滿。你拿兩張 T，一組大對子都沒擋住。只要 BTN 是平跟，估計約 31% 會拿到這三手。',
      '換成 A🔷Q☘️。AA 和 QQ 都從六組減到三組，KK 還有六組。現在這批牌占 BTN 平跟的比例降到約 25%。換成 K♠️Q♠️，AA、KK、QQ 加起來也剩十二組，為什麼它們只占兩成？',
    ],chart:chart('固定小盲的牌，估計 BTN 這個動作裡 AA、KK、QQ 合計占多少？',buttonMix(['AA','KK','QQ']),
      '分母是 BTN 選這個動作的全部組合。計入 CO 已推 4bb，排除三家互相衝突的底牌，未重建前四家的棄牌。')},
    {title:'把手上的 A 換成 K，先數對方多了幾手不同花 A',paragraphs:[
      'BTN 拿 ATo 每次都跟，拿 AJo 也有約 99.69% 跟。你手上有一張 A，這兩手就各少三組。拿 K♠️Q♠️，二十四組，一組也沒擋到。和 A🔷Q☘️ 比起來，雖然都拿走六組大對子，BTN 的其他平跟卻多了。',
      '回到 T♠️T🔷。你又把 ATo 從十二組擋到六組。這手牌原本只有 A 比你的對子大，對方的 T 即使成對，你也會中三條。碰到 AJo，就連 J 也得躲。你拿走的正好是比較想碰到的那一手。',
      '如果 BTN 改成推 12bb，ATo 完全消失，AJo 也只剩極少數。這一次 QQ 以上同樣少見，卻得重新算 AK、JJ、TT 和 99。',
    ],chart:chart('換看 ATo 和 AJo，占 BTN 這個動作多少？',buttonMix(['ATo','AJo']),
      '你拿 AQo，BTN 平跟時約三分之一是這兩手。遇到他推滿，不能再拿這一批被你壓制的牌替自己算勝率。')},
    {title:'推 14bb 能讓哪一家棄掉已經放進去的 4bb？',potStudy:{id:sbFlat,calls:['BTN']},paragraphs:[
      '回到開頭，BTN 平跟。假設你推 14bb，大盲棄牌，BTN 再跟 8bb。三家各有 4bb，加上大盲和前注，主池 14bb。邊池只有你和 BTN 的兩筆 8bb。你最後 2bb 會退回來。',
      '現在讓 BTN 也棄牌。他先前放的 4bb 還在池裡，卻不能再贏。你拿回 10bb，只要打贏 CO 就能贏 14bb。如果 BTN 一開始就全下，你沒辦法讓他放棄這個主池。',
      '最後讓兩家都跟。大盲可以和你爭到最後 2bb。你若輸掉全部三個池，手上一個籌碼也不剩。能讓你出局的還是那個 16bb 的大盲。',
    ]},
    {title:'看到 BTN 全下，TT 真的該推三成嗎？',paragraphs:[
      '先看 JJ 和 AQo，這兩手再推和棄牌的 EV 差都很明顯。面對 BTN 全下，JJ 再推比棄牌多約 1.25 的獎金 EV。AQo 則少約 1.46。拿 AQo 不能再指望趕走 BTN 手上的 A 高，也很難碰上 ATo 或 AJo。',
      'TT 這手就不一樣了。看到平跟，你也跟比棄牌少約 0.096，推少約 0.135。看到全下，再推仍比棄牌少約 0.019。原解推了三成，這個動作的 EV 卻在棄牌之下，可能還有收斂誤差。',
      '所以這個反例最值得記得的是平跟裡有大對子。把 TT 面對全下的三成照抄下來，反而可能刻意多做了一個吃虧的動作。',
    ],chart:chart('遇到 BTN 平跟或全下，小盲推 14bb 的 EV 減去棄牌 EV',behindButton((id,h)=>gap(id,h,'R14','F')),
      '每一列都和當下直接棄牌比較，沿用 GTOW EV。TT 兩列都在零以下。',null,ev)},
    {title:'同樣換成兩張黑桃，KQs 在哪一步該停下來？',paragraphs:[
      'CO 推，BTN 若棄牌，小盲 K♠️Q♠️ 每次都推 14bb。BTN 改成跟注，這手還有約 83% 推。BTN 改成推滿，小盲就完全不玩了。',
      '你拿 KQs，BTN 平跟時有四成多是 ATo 或 AJo。你其實落後這兩手。你若推滿，大盲棄牌，BTN 拿這兩手都會放棄，只有 QQ、KK、AA 在已知的十二種手牌裡會跟。若是 BTN 先全下，你再也趕不走他，推比棄牌少約 1.79 的獎金 EV。',
      'CO 推 4bb、BTN 再推 12bb，小盲只剩棄牌和推到 14bb 兩個選項。AQs 全下比棄牌少約 1.03 GTOW EV，AKs 卻多約 0.35。換成 AKo，雖然約 81% 全下，EV 只比棄牌多約 0.01。'
    ],chart:chart('只有 BTN 的行動改變，小盲的 KQs 各有多常推到 14bb？',()=>[sb,sbFlat,sbPush].map((id,i)=>[
      ['BTN 棄牌','BTN 平跟','BTN 推滿'][i],rate(id,'R14','KQs')
    ]),'三列的小盲都有相同的兩張牌和身後同一個大盲。變的是前面有哪些人還能棄牌，以及他們留下來的手牌。','jam')},
  ],
  transfer:'BTN 推滿時，AQo 棄牌，改成 AQs 呢？把 Q 換成 K，答案又怎麼變？',
  resolution:'這份解裡，BTN 推 12bb 後，小盲只能棄牌或推到 14bb。拿 AQs 也是每次棄牌，推比棄少約 1.03 個獎金 EV 單位。拿 AKs 每次都推，推比棄多約 0.35。換成 AKo，約 81% 推，推比棄只多約 0.01。',
  rule:'短碼已經全下，後面有人只跟，先看 AA、KK 會不會留在平跟範圍裡。再問自己推進去還能讓誰放棄主池，誰會繼續爭邊池。'
};


const blindPairs=['77','88','99','TT','JJ'];
function simplifyEight(){
  const n=nodes[sb],index=code=>n.actions.findIndex(a=>a.code===code);
  const eight=index('R8'),call=index('C'),push=index('R14');
  const data=Object.entries(n.hands).map(([h,t])=>({
    weight:comboWeight(h,t,eight),current:t.ev[eight],
    options:[t.ev[call],t.ev[push],Math.max(t.ev[call],t.ev[push],t.ev[index('F')])]
  })).filter(t=>t.weight);
  const total=data.reduce((s,r)=>s+r.weight,0);
  return ['一律平跟','一律推滿','逐手選擇'].map((label,i)=>{
    const delta=data.reduce((s,r)=>s+(r.options[i]-r.current)*r.weight,0);
    return [label,+(delta/total).toFixed(5)];
  });
}

const raiseEight={
  id:'bubble-isolation-raise-eight',title:'小盲拿 KQo，對 4bb 全下加到 8bb，這一招值得留嗎？',
  tags:[...tags,'8bb','KQo','QQ','AKo','99','收斂誤差'],
  nodeIds:[sb,co,afterCall,afterEight],focus:'KQo',holding:'KsQd',pressurePreset:pressure(6),
  focusByNode:{[co]:'ATo',[afterCall]:'AJo',[afterEight]:'99'},
  intro:'千人賽剩 152 人。前面四家棄牌，CO 推 4bb，BTN 棄牌。你在小盲有 14bb，拿 K♠️Q🔷，身後的大盲有 16bb。除了跟注或推滿，你還能加到 8bb。',
  question:'加到 8bb，能不能既讓大盲少打幾手，又把最後 6bb 留在手裡？原解只有約 0.38% 用這一注，你打牌時能直接省掉它嗎？',
  feedback:'先問要把它改成什麼。你拿 KQo，原本大部分時候就只跟。改拿 AKo，原本大部分時候是直接推。兩手都省略 8bb，不必改成同一個動作。',
  sections:[
    {title:'QQ 比 AKo 更常加到 8bb，大盲會更常遇到 QQ 嗎？',paragraphs:[
      '你拿 KQo，約 92% 平跟，5.37% 加到 8bb，剩下約 2.55% 推。十二組 KQo 乘上 5.37%，有約 0.64 組會加到 8bb。把所有拿到這個尺寸的牌加起來，一共約 5.08 組。',
      '拿 QQ 有 17.9% 用這一注，比 AKo 的 10.23% 高得多。可是 QQ 只有六組，AKo 有十二組。坐在大盲看到小盲加到 8bb，先不看其他人的底牌，遇到 AKo 的機會反而比較高。',
    ],chart:chart('小盲加到 8bb 的組數，先看最多的五手',each(['AKo','QQ','KQo','ATo','A9o'],h=>handCombos(sb,h,'R8')),
      '原解一共有十六種牌用過這個尺寸。這裡按小盲的組數和頻率相乘，還沒有扣除 CO 或大盲占用的底牌。','raise',combos)},
    {title:'加到 8bb，大盲多棄掉哪些牌？',paragraphs:[
      '小盲只跟到 4bb，大盲拿 AJo 約 99.98% 再推。你加到 8bb，這手全部棄牌。換成 44，原本約 99.57% 跟，現在約 96.69% 棄。拿 KQo，對 AJo 單挑約有 40% 權益，對 44 約有 47%，讓他放棄確實有價值。',
      '你手上 K♠️Q🔷，估計大盲棄牌的機會從 88.08% 升到 95.99%。他真的棄了，你多放的 4bb 就退回來，還是跟 CO 爭 10bb。你若改拿 QQ，能擋掉的高牌換了，兩個比例也跟著變。',
    ],chart:chart('小盲平跟 4bb 或加到 8bb，估計大盲各有多常棄牌？',()=>[['KQo','KsQd'],['QQ','QsQd'],['AKo','AsKd']].flatMap(([h,hole])=>[
      [h+' 平跟後',afterShove(hole,afterCall,'F')],[h+' 加注後',afterShove(hole,afterEight,'F')]
    ]),'固定小盲底牌，按 CO 推、BB 棄的組數配對並排除撞牌。沒有重建其他人棄掉的暗牌。','fold')},
    {title:'那筆 6bb 還得再決定一次',paragraphs:[
      '加到 8bb，大盲要再補 7bb 才能看翻牌。如果你以為他經常會花這筆錢看翻牌，先看他怎麼回應。這桌他只跟的頻率約 0.04%，較常直接把你推到 14bb。除了棄牌，這才是最需要先想好的情況。',
      '他推到 14bb，這次輪到你補 6bb。跟了，三家各放 4bb 加上前注，主池 13bb。你和大盲另有 20bb 邊池。棄牌，還能留下 6bb，前面的 8bb 兩個池都拿不回來。',
      '先看大盲手裡的對子。88 有約六成推，再往上到 99，竟然只剩五成。是不是應該拿比較小的口袋對反推？',
    ],chart:chart('小盲已經加到 8bb，大盲再推到 14bb 的頻率',each(blindPairs,h=>rate(afterEight,'R14',h)),
      '從剛才的小盲換到大盲。這次指定大盲的手牌，不再假設小盲就是 KQo。','jam')},
    {title:'先用大盲同一手牌的 EV 檢查這個猜法',paragraphs:[
      '拿 88，大盲推比棄牌多約 0.067 的獎金 EV。拿 99，多約 0.237，原解卻還是約一半棄牌。換成 TT，推比棄多約 0.561，仍有約三成棄牌。這手只跟比棄牌多約 0.008，也追不上推。',
      '同一手牌如果要長期混合兩個動作，理應找不到一邊明顯佔優。這裡不但有差距，有時多賺的那一手反而比較少推。解庫能讓我們看到頻率和 EV，沒有告訴我們每個分支求解到什麼精度。',
      '這筆 8bb 原本就很少出現，收斂不足是可能的解釋。光靠這幾行不能確定原因，也不能反過來認定真正打牌時大盲會照著這張表棄掉一半的 99。',
    ],chart:chart('同樣五手對子，大盲推到 14bb 比棄牌多多少？',each(blindPairs,h=>gap(afterEight,h,'R14','F')),
      '每列用大盲自己當下的棄牌當基準。即使 88 和 99 的頻率顛倒，這裡的 EV 差還是依序增加。',null,ev)},
    {title:'回到小盲，把原本的 8bb 改成哪一注？',paragraphs:[
      '先替手上的 KQo 做決定。原解加到 8bb 比棄牌多 0.04627，平跟多 0.05026，直接推多 0.04346。你若省掉這個尺寸，平跟略好。兩個選擇和原本那一注都差不到 0.004。',
      'QQ 也是改成平跟略好。AKo 則是直接推比加到 8bb 多約 0.013。把小盲所有 169 種手牌都看一遍，沒有任何一手是加到 8bb 的 EV 最高。',
    ],chart:chart('小盲平跟和直接推的 EV，各自減去加到 8bb 的 EV',()=>['AKo','QQ','KQo'].flatMap(h=>[
      [h+' 改跟',gap(sb,h,'C','R8')],[h+' 改推',gap(sb,h,'R14','R8')]
    ]),'正值代表改掉這一注反而較好。每列只換小盲這一手的動作，沿用原解各自後續的打法。',null,ev)},
    {title:'十六種牌一起改，平均會差多少？',paragraphs:[
      '先拿 AKo 的 1.23 組，乘上改推多出的 0.01321。再拿 QQ 的 1.07 組，乘上改推少掉的 0.00787。把十六種牌這樣加完，除以原本加到 8bb 的總組數，得到全部改推平均少約 0.00054。',
      '如果全改成平跟，平均反而多約 0.00011。逐手比較棄牌、平跟和推，只拿各手最高的 EV，平均多約 0.0054。改動越小，越不能忽略剛才看到的求解精度問題。',
      '實戰先練 KQo 平跟、AKo 直接推。這兩手偶爾加到 8bb 的頻率，不需要特別背。至於完全拿掉 8bb 這個尺寸後，其他人會不會改變打法，需要重新求解才能知道。',
      '小盲的 A9o 約 96% 平跟，其餘加到 8bb。把後面約 4% 的加注改成平跟，EV 還多約 0.002 GTOW EV，改成直接推卻少約 0.025。想省掉 8bb 這個尺寸，先替每一手找到代價較小的選擇。'
    ],chart:chart('只算原本加到 8bb 的部分，每次換動作的平均 EV 變化',simplifyEight,
      '分母約 5.08 組，用未四捨五入的數字計算。沒有乘上整桌走到這裡的機率，也沒有讓大盲重新調整。',null,ev)},
  ],
  transfer:'你拿 A9o，原本約 3.7% 加到 8bb。要是把這些都改成直接推，會和改成平跟一樣接近嗎？',
  resolution:'改成平跟多約 0.002，改成推少約 0.025。這手約 96% 平跟，從不推。平均只差一點的簡化，落在個別手牌上還是會有差別。',
  rule:'先找出罕見尺寸裡真正有分量的手牌，逐手比較替代動作的 EV。下一家明明混合、EV 卻差很多時，別把那個頻率當成對手一定會犯的錯。'
};


const eightPots={
  id:sbFlat,calls:['BTN'],holdings:{CO:'7c7d',BTN:'8h8d',SB:'AdQc',BB:'3s2h'},
  boards:['7s6d2cJh3c','7s6d2cJhAs','7s6d2cJh8s'],
};
function mainPrice(){
  const deal=potData(eightPots),[main,side]=deal.variants[deal.initial].pots;
  const due=side.paid.BTN;
  return [30,35,40,45,50].map(p=>[
    '邊池 '+p+'%',+((100*due-p*side.amount)/main.amount).toFixed(2)
  ]);
}
const priceHands=['88','99','QQ','AJo','AQo','AQs'];

const lastEight={
  id:'bubble-isolation-last-eight',title:'BTN 拿 88 先跟 4bb，小盲再推，最後 8bb 還要跟嗎？',
  tags:[...tags,'88','QQ','AJo','8bb','12bb','邊池','底池賠率'],
  nodeIds:[backToButton,sbFlat,btn,co,afterSmallPush,afterJam],focus:'88',holding:'8h8d',pressurePreset:pressure(5,6),
  focusByNode:{[sbFlat]:'AQo',[co]:'77',[afterSmallPush]:'AKo',[afterJam]:'AKo'},
  intro:'千人賽剩 152 人。前四家棄牌，CO 推 4bb。你在 BTN 原有 12bb，拿 8❤️8🔷 跟注。小盲把 14bb 全推進來，16bb 的大盲棄牌。輪回你，手上還有 8bb。',
  question:'桌上已經有 24bb。再跟 8bb，不就只要四分之一的勝率？面對小盲的兩張高牌，你這對 8 看起來還是領先的。',
  feedback:'原解每次都棄牌。先從 24bb 裡找出小盲能拿回去的籌碼，再把你只贏過小盲和你連 CO 也贏的情況分開算。',
  sections:[
    {title:'真的跟下去，輸給 CO 還可能把 8bb 變成 16bb',potStudy:eightPots,paragraphs:[
      '你最多放進 12bb，小盲拿回 2bb。最後底池是 24 加 8 再減 2，合計 30bb。CO 和你們各放 4bb，加上大盲和前注，主池 14bb。你和小盲各多放 8bb，邊池 16bb。',
      '這次特地讓你拿原本會棄的 88 跟到底。CO 拿 7☘️7🔷，小盲拿 A🔷Q☘️，大盲拿 3♠️2❤️ 照原解棄牌。公共牌發 7♠️6🔷2☘️J❤️，河牌 3☘️。CO 用三條 7 拿主池，你用一對 8 贏過小盲的 A 高，拿邊池。大盲原本能湊兩對，棄牌後一池都分不到。',
      '把河牌改成 A♠️，主池還是 CO 的，邊池卻變成小盲的，你出局。再換 8♠️，你用更大的三條把 30bb 全贏走。下面先維持大盲棄牌，切換三張河牌看看。',
    ]},
    {title:'補 8bb 爭 30bb，什麼時候能用 26.67%？',paragraphs:[
      '你棄牌還有 8bb。先只算籌碼，跟到底也要平均拿回 8bb 才打平。8 除以 30 約是 26.67%，這是你要分到的總底池比例。只知道對小盲的單挑勝率，不能直接拿來比。',
      '假設你平均能分到四成邊池，16bb 的四成是 6.4bb。還缺 1.6bb，必須從主池來。1.6 除以 14，約要分到主池的 11.43%。',
      '如果你穩定能分到一半邊池，光靠這一池就能拿回 8bb。把名次獎金放回來，拿 8bb 留在場上和一半機會出局、一半機會拿到 16bb，對你卻是兩個不同的選擇。',
    ],chart:chart('先假設邊池能分到多少，主池還需幾成才能打平？',mainPrice,
      '只算籌碼，平分時按實際比例分配。每列都是假設，沒有替 88 指定三家攤牌的勝率。')},
    {title:'小盲真拿 AQo 嗎？先把整段反推範圍放回來',paragraphs:[
      '對上剛才那手 AQo，只看你和小盲兩家，88 翻前約有 55% 權益。可惜小盲拿 QQ、KK 也每次都推，AA 約 98% 推。拿 88，你一組大對子都沒擋到。',
      '不算 CO，扣掉你手上的牌，小盲推到 14bb 的範圍還有約 60.75 組。88 對這些牌約有 42% 權益。改成 QQ，小盲的 QQ 從六組減到一組，AQ 從十六組減到八組。你對 AQo 的權益也升到約 70%。',
    ],chart:chart('暫時只算兩家，BTN 對小盲再推範圍的單挑權益',each(priceHands,h=>versus(sbFlat,h,'R14','eq')),
      '沒有扣掉 CO 可能拿走的兩張牌，也沒有重建其他人的棄牌。這裡能比手牌強弱，還不是實際的邊池或主池權益。')},
    {title:'泡沫前，這 8bb 最值得留給哪一手？',paragraphs:[
      '看回此刻的獎金 EV。你拿 88，跟完比棄牌少約 1.23。換成 99，還是少約 1.14。拿 QQ 才變成多約 0.60。中間的 TT、JJ 呢？回去看第一個決定，這兩手都沒有只跟到 4bb。',
      '再換成 AJo。對小盲單挑約有 29%，高過剛才的 26.67%。真把最後 8bb 跟完，比棄牌卻少約 3.09。你還要贏 CO 才能拿主池，而且輸給小盲就可能出局。這兩件事都沒有算進那 29%。',
    ],chart:chart('小盲推、大盲棄，BTN 再跟 8bb 的 EV 減去棄牌 EV',each(priceHands,h=>gap(backToButton,h,'C','F')),
      '沿用原解的 GTOW EV。前面已經跟的 4bb 留在池裡，不管這次跟或棄，都不用再扣一次。',null,ev)},
    {title:'原本跟到 4bb 的牌，幾組能繼續？',paragraphs:[
      '88 原本有 5.70 組平跟，現在一組都不跟。QQ 原本跟了約 5.96 組，現在全部跟到底。加上 KK 和 AA 的十二組，三手合計約 17.96 組。',
      '這次有明細的十二種手牌合計約 64.17 組，只有這三手會跟，約占 28%。你可能會想查 AKs。它在前一次決定只有 0.02% 平跟，四組乘完只剩約 0.0008 組。這一次沒有它的明細，不能當成全部棄牌。',
    ],chart:chart('從平跟 4bb 到跟完 12bb，BTN 各剩多少組？',()=>['88','QQ','AJo'].flatMap(h=>[
      [h+' 先跟',handCombos(btn,h,'C')],[h+' 再跟',handCombos(backToButton,h,'C')]
    ]),'按 BTN 自己走到這一步的組數計算。小盲若已經知道自己拿哪一手，還要扣掉那兩張牌。','call',combos)},
    {title:'知道最後 8bb 要棄，前面還值得跟 4bb 嗎？',paragraphs:[
      '回到 CO 剛推、你還有 12bb 的那一刻。拿 88 平跟比直接棄牌多約 0.109 的獎金 EV，拿 AJo 多約 0.386。這兩手都可能遇到剛才那一幕，卻還是值得先跟。',
      '你第一個決定還包括兩盲都棄、有人只跟、大盲再推等其他結果。現在已經看到小盲推滿，前面那些機會就不在了。這次棄牌保住 8bb，正是你先跟以後仍然能選的做法。',
    ],chart:chart('回到第一個決定，BTN 跟 CO 的 4bb 比直接棄牌多多少？',each(['88','QQ','AJo','AQo'],h=>gap(btn,h,'C','F')),
      '這次比較的是一開始跟或棄。前面那張獎金 EV 圖則以手上只剩 8bb 時棄牌為基準，兩張圖不能直接相減。',null,ev)},
    {title:'你先跟的 4bb，還讓大盲放棄了哪一手？',paragraphs:[
      '把大盲的 3♠️2❤️ 換成 A♠️K🔷。先不指定其他三家的底牌。CO 推、小盲推到 14bb，若你在 BTN 已經棄牌，大盲拿 AKo 全部跟。你若先跟到 4bb，他現在只有 0.09% 跟。兩次大盲都得再補 13bb。',
      '你留在池裡，大盲拿 AKo 跟比棄少約 0.091 的獎金 EV。換成 AKs，跟反而多約 0.169。這次小盲面對你平跟才推，他的範圍變了，你還可能拿 QQ 以上繼續。多出 4bb 不代表大盲更想跟。',
      '回到第一張分池圖試算。讓大盲改跟，只看金額。你棄牌，主池 17bb、邊池 20bb。你也跟完，主池仍是 17bb，第一個邊池 24bb，最後 4bb 卻只有兩個盲位能爭。這時你就算贏過小盲，也得再贏過大盲才能獨拿 24bb。前面那個 16bb 邊池已經不適用。',
      '把 CO 的底牌換回未知，BTN 自己拿 77，第一步約 37% 平跟，比棄牌多約 0.003 GTOW EV。小盲推 14bb、大盲棄牌後，繼續跟注卻比棄牌少約 1.35。先跟 4bb 的決定很接近，最後 8bb 則很清楚該留下。'
    ],chart:chart('CO、小盲都全下，BTN 的第一個動作怎麼改變大盲的跟注率？',()=>['QQ','AKs','AKo'].flatMap(h=>[
      [h+' BTN 棄',rate(afterJam,'C',h)],[h+' BTN 跟',rate(afterSmallPush,'C',h)]
    ]),'每兩列指定大盲拿同一手。第二列是 BTN 先跟 4bb，還沒決定是否再補 8bb。大盲若跟，圖上沒有替 BTN 選動作。','call')},
  ],
  transfer:'假如你拿的是 7❤️7♠️，第一個決定還能跟 4bb 嗎？遇到小盲推滿，大盲棄牌呢？',
  resolution:'第一次約 37% 平跟，跟比棄多約 0.003，差距很小，可能受收斂誤差影響。小盲再推、大盲棄牌後，BTN 拿 77 繼續跟比棄牌少約 1.35，原解每次都棄。這次 CO 的底牌未知，別沿用第一段指定的那對 7。',
  rule:'主池和邊池能贏的對手不同。先算跟完實際能爭的籌碼，再回到這一刻的棄牌選項，不要因為先前跟過一筆就把後手也算進去。'
};

export const bubbleIsolation=[kqs,pairs,jack,aceKing,deuces,blindTens,raiseEight,lastEight];
export {co,btn,sb,sbFlat,bbFlat,backToButton,afterCall,afterEight,pushedAfterCall,tags,pressure,afterShove};
