import nodes from '../../data.js';
import {riverOutcomes} from '../../runout.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {blindReplies,overcalls,responsePath,callerCounts,overcallJacks} from './squeeze-quarter-overcall.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {eitherPlayerHas,jointFolds} from './joint-folds.js';
import {combinations,round} from './field-squeeze-evidence.js';

const afterSmall='sq25-SB-R7.1-BB',small=nodes[afterSmall].parent;
const seats=['BTN','SB','BB'],afterCo=seats.map(s=>'sq25-CO-R7.1-'+s),co=nodes[afterCo[0]].parent;
const flatCo=nodes[small].parent,flatHj=nodes[co].parent,open=nodes[flatCo].parent;
const tags=['翻前','Chip EV','25bb','squeeze','UTG+1','CO','SB','BB','4bet'];
const pushed=(id,h)=>gap(id,h,'RAI','F');
const remaining=(group,name)=>group.kept.find(r=>r.name===name);
const premium=['AA','KK','QQ','JJ'];
// Only the opening and flat ranges. The squeeze and any earlier folds
// are deliberately left out of this intermediate comparison.
function beforeRaise(caller,cards){
  return percent(eitherPlayerHas(caller,cards,h=>premium.includes(h)||h==='AKo'||h==='AKs'));
}
const pairs=f=>['TT','99'].map(h=>[h,f(versus(small,h,'R7.1'))]);
const pocket=['88','99','TT','JJ'];

const tenBlock={
  id:'squeeze-quarter-ten-block',focus:'TT',holding:'TsTd',
  title:'小盲加到 7.1bb，為什麼大盲拿 99 幾乎都推，TT 卻只推 6.5%？',
  tags:[...tags,'TT','99','阻擋效應'],
  nodeIds:[afterSmall,small,open,flatCo,'sq25-SB-R7.1-UTG+1'],
  focusByNode:{[small]:'ATo',[flatCo]:'99'},
  intro:'8 人桌對稱碼量 25bb。UTG+1 開到 2.1bb，CO 跟注，BTN 棄牌，小盲加到 7.1bb。你在大盲拿 T♠️T🔷，只看得到兩個選項，棄牌或推到 25bb。',
  question:'把手上的兩張 T 換成 9♠️9🔷，小盲的 AA、KK 都一組沒少。那 99 怎麼反而更常推？',
  feedback:'大盲拿 TT 推比棄牌少賺 0.087bb。你手上的兩張 T 除了擋掉對手的 TT，也會擋到小盲的 ATo。先查哪些牌願意加到 7.1bb，再看能不能讓三家都棄牌，直接拿下眼前的 13.3bb。',
  sections:[
    {title:'兩個位置的 TT 都比較少推，剩下的牌去了哪裡？',paragraphs:[
      '你在大盲拿 99，約 99.5% 推到 25bb。換成 TT，只推 6.5%。兩手相差 93 個百分點。這桌大盲沒有平跟選項，所以少推的部分都改成棄牌。',
      '假如你在大盲棄牌，輪回開池的 UTG+1。他也拿 99 比拿 TT 常推，但他的 TT 有 65.5% 推、34.5% 跟到 7.1bb，一次也沒棄。看到同樣是少推 TT，得先確認還能做什麼。',
    ],chart:chart('小盲加到 7.1bb，大盲哪一對會推到 25bb？',()=>
      pocket.map(h=>[h,rate(afterSmall,'RAI',h)]),
      '四列都是大盲第一次面對這個加注。88 棄牌、JJ 推，中間兩手的全下頻率卻沒有跟著對子大小一路上升。','jam')},
    {title:'如果拿 TT 也幾乎每次都推，會虧多少？',paragraphs:[
      '如果拿 99 每次都棄牌，遇到這個決定就比推少賺 0.043bb。反過來拿 TT 每次都推，和每次棄牌比，平均少賺 0.087bb。全下頻率差了九成多，兩手推的 EV 相對棄牌只差 0.13bb。',
      '把 T 換成 J，推就比棄牌多賺 1.002bb。同樣是只差一個點數，這次錯棄 JJ 的損失，是拿 TT 多推一次的十一倍以上。先把兩手接近打平的牌和 JJ 分開。'
    ],chart:chart('在大盲推到 25bb，比棄牌多賺多少？',()=>
      pocket.map(h=>[h,pushed(afterSmall,h)]),
      '99 和 TT 都混合，兩個動作的 EV 卻沒有完全相等，可能有收斂誤差。原解給的是這一桌的取捨，不必把 6.5% 當成每桌都要維持的比例。','jam','bb')},
    {title:'同樣推到 25bb，誰跟會差 5bb？',paragraphs:[
      '小盲原來放了 0.5bb，現在加到 7.1bb，只多放 6.6bb。原來的 6.7bb 變成 13.3bb。你已經放了大盲注，推到 25bb 還要再放 24bb，桌上就有 37.3bb。',
      '先輪回 UTG+1，再來 CO，最後才是小盲。前兩家都棄牌，小盲只要再補 17.9bb。你們攤牌能爭 55.2bb。若只有 UTG+1 或 CO 跟，他得再補 22.9bb，你能爭到的就多了 5bb。',
      '假如三家都棄牌，收回自己剛推的 24bb 以外，你直接多拿 13.3bb。至於被跟注時能拿回多少，得另看跟進來的是哪一家、拿什麼牌。'
    ],chart:chart('大盲推了以後，只讓一家跟注會打多大的底池？',()=>{
      const now=nodes[afterSmall].pot+24;
      return [['還沒有人跟',now],['只有小盲跟',round(now+17.9)],['只有 CO 跟',round(now+22.9)]];
    },'第一列包含大盲剛推的 24bb。後兩列都假設其餘兩家棄牌。若有人再跟進去，最後底池和攤牌對象都要改。',null,'bb')},
    {title:'先讓小盲每次都跟，結果剛好相反',paragraphs:[
      '做一次刻意簡化的試算。讓 UTG+1 和 CO 棄牌，假設小盲凡是加到 7.1bb 的牌，面對你的全下都跟。你再放 24bb，平均要分到 24 ÷ 55.2，約 43.48% 才打平。',
      '把你手上的兩張牌扣掉，小盲每種手牌按原本加到 7.1bb 的比例計算。TT 約分回 45.13%，照這個假設能多賺約 0.91bb。99 只有 42.82%，約虧 0.36bb。這次連賺賠方向都跟大盲原解對不上。',
      '哪一手牌最值得先查？試想小盲拿 ATo。對上它，TT 約有 69.35% 權益，99 只有 55.59%。TT 不只更喜歡遇見這手牌，自己還拿走了其中一半的組合。'
    ],chart:chart('大盲單挑小盲整段 7.1bb 加注範圍，估計能分回多少？',()=>
      pairs(g=>percent(g.eq)),
      '單挑試算把平分算一半，每種手牌對戰抽樣 25 萬次。只計小盲先前的加注，還沒看他會不會跟注全下，也沒用其他玩家的暗牌修正。')},
    {title:'你拿兩張 T，對手還有幾組 ATo？',paragraphs:[
      '先不管小盲會怎麼選，ATo 一共有十二種配法。你拿了黑桃 T 和方塊 T，對手只能用紅心 T 或梅花 T。每張 T 配三張不同花色的 A，只剩六組。',
      '看小盲加到 7.1bb 的原解，ATo 這手牌約有 3.18 組。你拿 TT 就只剩 1.59 組。KTs、QTs 也各少一半。這三手合計少約 2.17 組。',
      '你改拿兩張 9，換成 Q9s 和 K9s 各少一半，合計少約一組。這裡先問哪些牌拿不到。要是被拿走的牌原來會棄，小盲能放棄的組數也跟著減少。'
    ],chart:chart('你在大盲拿 TT 或 99，小盲能拿幾組這些牌加到 7.1bb？',()=>
      ['ATo','KTs','QTs','Q9s','K9s'].flatMap(h=>pairs(g=>round(remaining(g,h).w,2)).map(([hero,v])=>[h+' · 對 '+hero,v])),
      '每兩列只換大盲的對子。ATo 確實只有十二種配法。原解到這一步的權重約為 12.06，乘上約 26.37% 的加注率，得到約 3.18 組。','raise',' 組')},
    {title:'連自己那一對也要扣掉',paragraphs:[
      '小盲拿 TT 有 7% 加到 7.1bb，原本六種配法乘上 7%，約 0.42 組。你自己也拿 TT 時，剩下兩張 T 只夠配成一組，乘完只剩 0.07 組。這裡又少了 0.35 組。',
      '同樣算法，拿 99 會把小盲加到 7.1bb 的 99 從約 0.21 組扣到 0.035 組。把剛才高牌的變化加回來，TT 一共扣掉 2.52 組，99 扣掉約 1.175 組。',
      '大對子呢？小盲拿 QQ 每次直接推，沒走到這個尺寸。AA 約六組、KK 約 3.96 組、JJ 約 1.26 組，合計 11.22 組。不論你拿 TT 或 99，這些牌都還在。'
    ],chart:chart('小盲加到 7.1bb，剩下多少組，其中多少組是 JJ 以上？',()=>
      [...pairs(g=>round(g.weight)).map(([h,v])=>[h+' · 全部',v]),
        ...['TT','99'].map(h=>[h+' · JJ 以上',round(combinations(small,'R7.1',premium,h))])],
      '兩手從同一批約 29.8 組開始扣。大對子一組都沒減少，改變的是剩下多少其他牌。',null,' 組')},
    {title:'同樣 11.22 組，遇到大對子的機會為何不同？',paragraphs:[
      '你拿 TT，11.22 組要除以約 27.28 組。換成 99，要除以約 28.625 組。結果 TT 遇到小盲拿 JJ 以上的機會約 41.13%，反而比 99 的 39.20% 高。',
      '這也說明前面的兩個數字為什麼可以同時成立。TT 若能跟小盲的 ATo 攤牌，比 99 更占優勢。但在已經看到小盲加到 7.1bb 的前提下，拿 TT 更容易遇到口袋大對子。'
    ],chart:chart('只扣大盲的牌，小盲這次加注有多少是 JJ 以上？',()=>
      pairs(g=>shareOf(g,premium)),
      '兩列的分母不同。這仍是小盲拿來加注的牌，不能把 41.13% 或 39.20% 當成他跟注全下的頻率。')},
    {title:'那開池和跟注的兩家，誰能排除大牌？',paragraphs:[
      '把時間退回小盲加注以前。UTG+1 會拿 AA、KK 開池。CO 拿 AA 也有 82% 平跟，約 4.92 組。拿 KK 則約 35.5% 平跟，約 2.13 組。看到 CO 跟注，仍然要防他拿到大對子。',
      '固定你拿 T♠️T🔷，把 UTG+1 開池、CO 跟注的底牌配在一起，排除彼此撞牌，按兩人的行動頻率加權。估計至少一家有 JJ 以上或 AK 的機會是 23.22%。換成 9♠️9🔷，約 22.68%。',
      '這兩個比例很接近，也不能直接加上小盲的 41.13% 或 39.20%。如果小盲拿了兩張 A，前兩家合計只剩兩張 A 可以分。最後得看面對你的全下，這三家會各自留下哪些牌。'
    ],chart:chart('只知道 UTG+1 開、CO 跟，至少一家有 JJ 以上或 AK 的機會',()=>
      [['TT',beforeRaise(flatCo,'TsTd')],['99',beforeRaise(flatCo,'9s9d')]],
      '這一步先不使用小盲加注或其他人棄牌的資訊。兩家同時有指定的牌只算一次，拿得到不代表一定跟。')},
  ],
  rule:'看到自己擋到很多牌，先查對手會不會拿它們加到這個尺寸。再分開數，有多少是對手可能棄掉的牌，還有多少是你最怕碰到的牌。',
  transfer:'如果小盲把拿到的 QQ 都從直接推改成加到 7.1bb，其他牌照舊，TT 會比 99 少碰到幾組 QQ？',
  resolution:'一組也沒少。TT 和 99 都不擋 Q，兩次都多出六組 QQ。但你拿 TT 時原有 27.28 組，增加六組後，這批 QQ 約占 18%。你拿 99 時原有約 28.625 組，多出的 QQ 只占約 17.3%。',
};

const lateHands=['A5s','KQs'];
const risk=[25,24.5,24];
const threeSeats=read=>afterCo.map((id,i)=>[seats[i],read(id,i)]);
const atEach=read=>lateHands.flatMap(h=>afterCo.map((id,i)=>[h+' · '+seats[i],read(id,h)]));
const againstCo=read=>lateHands.map(h=>[h,read(versus(co,h,'R7.1'))]);
const fiveQueen={
  id:'squeeze-quarter-five-queen',focus:'A5s',holding:'As5s',
  title:'CO 加到 7.1bb，A5s 和 KQs 都能推，大盲該更常推哪手？',
  tags:[...tags,'HJ','BTN','A5s','KQs','阻擋效應'],
  nodeIds:[afterCo[2],afterCo[1],afterCo[0],co,flatHj,open],
  focusByNode:{[afterCo[1]]:'KQs',[co]:'KQo',[flatHj]:'AA'},
  intro:'8 人桌對稱碼量 25bb。UTG+1 開到 2.1bb，HJ 跟注，CO 加到 7.1bb，BTN 和小盲棄牌。你在大盲拿 A♠️5♠️，原解有 45% 會推到 25bb。換成 K♠️Q♠️，只剩 16.5% 會推。',
  question:'照頻率看，推 A5s 是不是明顯更賺？如果早一個位置，換你在小盲決定，兩手都少推就好嗎？',
  feedback:'在大盲，推 KQs 相對棄牌的優勢反而多了 0.005bb。換到小盲，KQs 的全下頻率還會上升。把你推下去以後有幾家能跟、各家可能有什麼牌分開看。',
  sections:[
    {title:'底池同樣 13.8bb，推下去要過幾家？',paragraphs:[
      '先坐回 BTN。桌上有 UTG+1 和 HJ 各 2.1bb、CO 的 7.1bb、兩盲合計 1.5bb，再加 1bb 前注。你要推，就得再放 25bb。第一個能跟你的是小盲，接著才是大盲、UTG+1、HJ，最後是 CO。',
      '讓 BTN 棄牌，換你坐小盲。這次多放 24.5bb 就能推，得等四家都棄牌才能直接拿下。再讓小盲棄牌，換你在大盲，推還要放 24bb。UTG+1、HJ、CO 三家仍然能跟。',
      '三個位置都只有棄牌和推。你往後一格，已經放在桌上的籌碼多了 0.5bb，少了一家能跟你的人。別把兩個變化都算成同一個效果。'
    ],chart:chart('CO 加到 7.1bb，這三個位置推到 25bb 還要放多少？',()=>
      threeSeats((_,i)=>risk[i]),
      '前注已在底池裡。小盲那一列讓 BTN 棄牌，大盲那一列讓 BTN 和小盲都棄牌。即使到了大盲，想直接收下 13.8bb，仍得讓三家都棄。','jam','bb')},
    {title:'A5s 越晚越常推，KQs 卻在小盲推得最多',paragraphs:[
      'BTN 拿 A5s 只有 1.5% 全下，四組乘上 1.5%，只剩 0.06 組。換到小盲有 32%，大盲有 45%，各是 1.28 組和 1.8 組。',
      'KQs 也有四組。BTN 一次都不推，到了小盲有約 1.42 組推，大盲反而只剩約 0.66 組。大盲推得比較便宜，怎麼用 KQs 推的次數反而比小盲少？'
    ],chart:chart('同樣面對 CO 的 7.1bb，各位置拿到這手牌有多常推？',()=>
      atEach((id,h)=>rate(id,'RAI',h)),
      '大盲推 KQs 的次數比小盲少，A5s 卻比小盲多。這張圖只回答各自有多常推。','jam')},
    {title:'大盲少推 KQs，推的 EV 有跟著下降嗎？',paragraphs:[
      '從小盲換到大盲，KQs 推比棄牌從少賺 0.012bb，變成多賺 0.037bb。A5s 從少賺 0.027bb，變成多賺 0.032bb。兩手推的 EV 都往上，頻率卻往相反方向走。',
      '在大盲，推這兩手相對棄牌的優勢只差 0.005bb。混合策略沒有完全打平，微小差距可能出自收斂誤差。若用這個差距解釋為什麼一手推 45%、一手推 16.5%，很容易講過頭。',
      '做個對照。BTN 拿 AQo 看似比 A5s 強，推卻比棄牌少賺 1.148bb。先學會在 BTN 放掉 AQo，能避開的損失比搞反這兩手的推牌頻率大得多。'
    ],chart:chart('A5s 或 KQs 推到 25bb，比棄牌多賺多少？',()=>
      atEach(pushed),
      '六個數字都在正負 0.1bb 以內。大盲拿 AQs 推則能多賺 0.679bb，沒有必要把它和這兩手一起混合。','jam','bb')},
    {title:'如果只跟 CO 攤牌，哪一手比較好？',paragraphs:[
      '暫時把其他人都放到一邊。留下 CO 拿來加到 7.1bb 的全部手牌，扣掉你的底牌，按每一組使用這個尺寸的頻率加權。A5s 面對的約有 38.13 組，KQs 約有 36.35 組。',
      '把這些牌逐手發到河牌，平分的時候各算一半。A5s 約分回 34.66%，KQs 約 34.69%。兩手的單挑估計只差 0.03 個百分點，小到不必排先後。可是兩手想看到對方翻開的牌差很多。'
    ],chart:chart('假設 CO 加到 7.1bb 的牌全部攤牌，兩手的估計權益',()=>
      againstCo(g=>percent(g.eq)),
      '每種手牌對戰抽樣 25 萬次。這一步尚未篩選 CO 會跟注全下的牌，也沒有算進其他座位拿走哪些牌。')},
    {title:'你擋掉哪一種大對子，又擋到幾組 KQo？',paragraphs:[
      '你拿 A♠️5♠️，CO 能拿到的 AA 從六組變成三組，KK 還有六組。換成 K♠️Q♠️，AA 回到六組，KK 才剩三組。QQ 也少一半。原本約有 4.44 組 QQ 加到 7.1bb，現在只剩 2.22 組。',
      '再看 KQo。你拿走黑桃 K，CO 少三種配法。拿走黑桃 Q 又少三種。K♠️Q♠️ 本來就是同花，這六種不同花的配法沒有重複。把 CO 加到 7.1bb 的比例乘回來，KQo 從約 3.96 組減到 1.98 組。',
      '如果 CO 願意拿 KK 跟注全下，卻會把 KQo 棄掉，你同時少遇到一些跟注和一些棄牌。不能光看剩的組合變少，就說推下去一定比較常直接贏。'
    ],chart:chart('扣掉你手上的兩張牌，CO 有幾組能加到 7.1bb？',()=>
      ['AA','KK','QQ','KQo'].flatMap(name=>againstCo(g=>round(remaining(g,name).w,2)).map(([h,w])=>[name+' · 對 '+h,w])),
      '前兩對都會用六組加到 7.1bb，QQ 和 KQo 只有一部分會走這個尺寸。列出的組數還沒扣掉另外兩家手裡的牌。','raise',' 組')},
    {title:'哪一對才是你最怕的？',paragraphs:[
      '你拿 A5s，CO 亮出 AA，單挑大約只有 13.34%。換他亮 KK，還有約 33.29%。例如桌上來了 A、8、3，碰上 KK 你已經領先，碰上 AA 對方卻是暗三條。',
      '換成 KQs，對上 KK 只剩約 13.9%，比碰到 AA 的 17% 還差。試想翻出 K、8、3，你的頂對兩邊都輸。接下來如果發一張 Q，會有什麼不同？',
      'A5s 希望少撞上 AA，KQs 更希望少碰到 KK。遇到其他牌時還會再換順序。碰上 CO 的 AJo，KQs 約有 43.82%，A5s 卻只有 33.03%。兩家都中一對 A 時，A5s 還要面對輸踢腳的問題。'
    ],chart:chart('單挑 CO 的 AA、KK 或 AJo，哪一手還有多少權益？',()=>
      ['AA','KK','AJo'].flatMap(name=>againstCo(g=>percent(remaining(g,name).eq)).map(([h,q])=>[h+' 對 '+name,q])),
      '這張圖每列都指定 CO 的手牌，沒有按他會不會跟全下再加權。兩手對整段加注範圍的平均值接近，遇到個別手牌卻可能差很多。')},
    {title:'都中了兩對，一邊能贏 36 張，另一邊卻沒機會了',paragraphs:[
      '固定你在大盲拿 K♠️Q♠️，翻牌 K❤️8🔷3☘️，轉牌 Q❤️。若 CO 拿 A🔷A☘️，你已經靠兩對領先。河牌最怕的是兩張 A，還有三張 8 和三張 3。',
      '為什麼連 8 都怕？河牌若是 8♠️，對手有兩對 A 和 8。你能拿來比的是兩對 K 和 Q，第三對 8 幫不上忙。四十四張河牌扣掉這八張，還能贏三十六張。',
      '把對手換成 K🔷K☘️。這次你輸給三條 K。河牌再來一張 Q，看起來能湊成 Q 帶 K 的葫蘆，對手卻也有 K 帶 Q 的葫蘆。你連一張能平分的河牌都沒有。'
    ],chart:chart('K♠️Q♠️ 在 K❤️8🔷3☘️Q❤️ 上，四十四張河牌能獨贏幾張？',()=>
      [['對 AA','AdAc'],['對 KK','KdKc']].map(([label,cards])=>[
        label,riverOutcomes('Kh8d3cQh','KsQs',cards).filter(r=>r.result===1).length
      ]),'固定兩家底牌和四張公共牌，逐張比較河牌。兩次都沒有平手。這是用來看清楚反超機會的一個例子，不代表所有翻牌。',null,' 張')},
    {title:'如果被跟注時只分回三成，要幾成直接贏？',paragraphs:[
      '回到大盲。先把問題簡化成只有 CO 會跟，其他人都棄牌。你多放 24bb，CO 再補 17.9bb，底池變成 55.7bb。假設你被跟時平均分回三成，那一次要虧 24 − 55.7 × 30% = 7.29bb。',
      '大家都棄牌，你就多賺 13.8bb。照這個假設，要有 7.29 ÷ (7.29 + 13.8)，約 34.57% 能直接拿下，這次全下才打平。',
      '換到 BTN，其他人仍然都棄牌，只有 CO 可能跟。你要放滿 25bb，被跟的底池也多了 1bb。在同樣三成權益下，跟你攤牌時你虧 7.99bb，得有約 36.67% 直接贏。'
    ],chart:chart('只有 CO 可能跟，若被跟時權益為 30%，打平要多少棄牌？',()=>
      threeSeats((id,i)=>{
        const pot=nodes[id].pot,cost=risk[i],loss=cost-.3*(pot+cost+17.9);
        return percent(loss/(loss+pot));
      }),'30% 是假設。這一步先比較價格，沒有把前面的 34.66% 和 34.69% 當成被跟注以後的權益。','fold')},
    {title:'CO 前面還有兩家，平跟的 HJ 也能有 AA',paragraphs:[
      '再退到 UTG+1 開池、HJ 剛跟到 2.1bb。HJ 拿 AA 有約 71.5% 平跟，約 4.29 組。你拿 A5s，這些 AA 先減半。換你拿 KQs，HJ 的 AA 卻都還在。',
      '但 KQs 同時擋到其他大牌。把開池和跟注兩人的底牌配對，排除彼此和你手上的重複牌，依兩家的行動頻率計算。你拿 A5s，兩家至少有一家拿 JJ 以上或 AK 的機會約 19.55%。換成 KQs 約 19.07%。',
      '這跟你推完能不能直接收下 13.8bb 還差兩步。要把 CO 加到 7.1bb 的牌也放回來，再一個位置一個位置看，實際會跟你全下的是哪些手牌。'
    ],chart:chart('只算 UTG+1 開、HJ 跟，至少一家有 JJ 以上或 AK 的機率',()=>
      [['A5s',beforeRaise(flatHj,'As5s')],['KQs',beforeRaise(flatHj,'KsQs')],['AQs',beforeRaise(flatHj,'AsQs')]],
      '兩家都有指定牌時只計一次。沒有使用 CO 的加注或其他人的棄牌資訊。AQs 和 KQs 這一步只差約半個百分點，卻不能因此一起混合。')},
  ],
  rule:'先算自己推還要加多少，再問每一家能拿哪幾手牌跟。比較兩手接近打平的牌，別把擋到大對子和擋到可能棄牌的高牌混在一起。',
  transfer:'回到大盲推 25bb 的試算。其他人都棄，CO 自己拿一手牌要再跟 17.9bb，他也需要 34.57% 權益嗎？',
  resolution:'CO 只要平均分到 17.9 ÷ 55.7，約 32.14% 就打平。剛剛的 34.57% 是大盲假設被跟時能分回三成，所需要的直接贏池機會。',
};

const [early,paid,last]=blindReplies;
const called=(id,h)=>gap(id,h,'C','F');
const blocked=(id,h,c)=>round(versus(id,h,c).blocked.reduce((w,row)=>w+row.w,0));
const bySeat=(ids,read)=>ids.map(id=>[nodes[id].actor,read(id)]);

let pairFolds;
function afterBlindPush(){
  return pairFolds??=['TsTd','9s9d'].map(cards=>responsePath(cards,blindReplies,'FFF'));
}

const threeFolds={
  id:'squeeze-quarter-three-folds',focus:'99',holding:'9s9d',
  title:'大盲推 25bb，99 會比 TT 更常讓三家都棄牌嗎？',
  tags:[...tags,'棄牌率','99','TT'],nodeIds:[afterSmall,...blindReplies,small,flatCo,...overcalls],
  focusByNode:{[early]:'AKo',[paid]:'99',[last]:'ATo',[small]:'KTs',[overcalls[0]]:'JJ'},
  intro:'你在大盲拿 9♠️9🔷。每人 25bb，UTG+1 開到 2.1bb，CO 跟注，小盲加到 7.1bb。你推到 25bb，底池從 13.3bb 變成 37.3bb。要讓三家都棄牌才不用攤牌。',
  question:'如果手上換成 T♠️T🔷，你會擋掉小盲的 ATo、KTs 和 QTs。這三手牌面對你的全下，會一起棄掉嗎？',
  feedback:'小盲拿 ATo、KTs 會棄牌，QTs 卻跟。先從 UTG+1 看起。只有他和 CO 都棄牌，最後才是小盲決定要不要跟你單挑。',
  sections:[
    {title:'三人都看到 37.3bb，為什麼小盲最便宜？',paragraphs:[
      '第一個面對你全下的是 UTG+1。他已經放 2.1bb，還要跟 22.9bb。他棄牌才換 CO 面對你一家的全下。CO 也放了 2.1bb，一樣要補 22.9bb。',
      '兩人都棄牌，小盲才看著同樣的 37.3bb 決定。他先前多放了 5bb，現在只要補 17.9bb。跟了確定單挑，打平要分到 17.9 ÷ 55.2，約 32.43%。'
    ],chart:chart('大盲推到 25bb，棄牌到各位置時還差多少？',()=>
      bySeat(blindReplies,id=>id===last?17.9:22.9),
      '前兩家若各自單挑大盲，門檻都是 22.9 ÷ 60.2，約 38.04%。兩人決定時都還有人能跟進去。','call','bb')},
    {title:'UTG+1 的 AKo 只跟一半，不能先算十二組',paragraphs:[
      '開池後走到這裡的十二組 AKo，有一半會跟。單看 EV，跟和棄都顯示 0.015bb，剛好打平。換成四組 AKs，跟注多賺 2.121bb，每次都跟。',
      '口袋對從 JJ 開始才跟。六組 JJ 乘上 97%，留下 5.82 組。再加十八組 QQ 到 AA 和剛才的十組 AK，共 33.82 組。TT 和 99 都沒擋到任何一組。',
      '可是拿 TT 會擋掉 UTG+1 原本拿來開池、現在要棄的 ATo 和 KTo。只扣你的兩張牌，UTG+1 能棄的牌還有約 210.91 組。換成 99，則有約 219.25 組。'
    ],chart:chart('UTG+1 再跟大盲的 22.9bb，比棄牌多賺多少？',()=>
      ['99','TT','JJ','AKo','AKs'].map(h=>[h,called(early,h)]),
      '拿 TT 的 UTG+1 會棄牌。這時候 CO 和小盲還沒決定，不要拿他跟大盲單挑的勝率代替跟注的 EV。','call','bb')},
    {title:'CO 原本只跟，還能有多少強牌？',paragraphs:[
      'UTG+1 棄牌，輪到 CO。跟注的牌只剩 JJ 到 AA。AA 有 4.92 組，KK、QQ、JJ 約有 2.14、2.68、2.26 組，加起來約十二組。CO 走到這裡的牌約 141 組，有 8.48% 會跟注全下。',
      'TT 怎麼沒列在圖上？第一圈 CO 拿 TT 有 96% 直接推，另外 4% 加到 6.3bb，沒有一組先跟到 2.1bb。99 卻有約 2.44 組先跟，面對大盲全下時再跟要少賺 1.958bb，於是都棄牌。',
      '這次換成你拿 99 會擋到 CO 的棄牌。兩張 9 讓 CO 的 99 從六種配法剩一種，少約 2.03 組。不過你拿 TT 也擋掉他能棄掉的 AT、KT、QT、JT。只數一手 99 還不能決定總效果。'
    ],chart:chart('UTG+1 已棄牌，CO 再跟 22.9bb 比棄牌多賺多少？',()=>
      ['99','JJ','QQ','AQs'].map(h=>[h,called(paid,h)]),
      'CO 的 AQs 有三組先跟到 2.1bb，現在都棄了。對手平跟過一次，還是要把這批能棄牌的同花高牌算進去。','call','bb')},
    {title:'小盲的三手帶 T 高牌，只有兩手會棄',paragraphs:[
      '前兩家都棄牌，現在你最想釐清的是小盲拿 ATo 會怎麼做。跟注比棄牌少賺 1.413bb，每次都棄。你若拿 99，他約有 3.192 組 ATo 能棄。你拿 TT，就只剩一半。',
      'KTs 跟注也略虧，少 0.042bb。QTs 跟注卻多賺 0.12bb。這三手都能加到 7.1bb，但你手上的 T 拿走了兩種棄牌，也拿走一種跟注。',
      '換成你拿 99。小盲有約 1.76 組 Q9s 和 0.24 組 K9s。兩手都棄牌，扣掉你手上的兩張 9，各少一半，合計少一組。'
    ],chart:chart('前兩家棄牌，小盲再跟 17.9bb 比棄牌多賺多少？',()=>
      ['ATo','KTs','QTs','Q9s','K9s'].map(h=>[h,called(last,h)]),
      '以下採用小盲最後決定時的組數。例如 ATo 約 3.192 組，和先前用加注頻率算出的 3.18 組有取整差異。','call','bb')},
    {title:'把擋掉的跟注和棄牌分開數',paragraphs:[
      '你拿 TT，小盲會棄的 3.192 組 ATo 和 0.984 組 KTs 各少一半，合計少 2.088 組。他會跟的 0.176 組 QTs 也少一半，加上少掉的 0.35 組 TT，合計少 0.438 組跟注。',
      '你拿 99，小盲能棄的牌只少一組。他願意跟的 99 從約 0.216 組降到 0.036 組，少 0.18 組。TT 確實多擋了一點跟注，但同時多擋了超過一組棄牌。'
    ],chart:chart('只看小盲，拿 TT 或 99 各擋掉幾組？',()=>
      ['F','C'].flatMap(c=>['TT','99'].map(h=>[h+(c==='F'?' · 擋棄牌':' · 擋跟注'),blocked(last,h,c)])),
      '每一列都用小盲原先的手牌組數減去拿走大盲底牌後剩的組數。先分開看兩種動作。',['fold','fold','call','call'],' 組')},
    {title:'光看少了幾組，還不是棄牌率',paragraphs:[
      '大盲拿 TT，小盲還能棄約 10.784 組、跟 16.538 組。棄牌率的分母要把兩者都加回來。10.784 ÷ (10.784 + 16.538)，約 39.47%。換成 99，小盲能棄約 11.872 組、跟 16.796 組，棄牌率約 41.41%。',
      '到這裡只拿掉你的牌。剛才棄牌的 UTG+1 也許拿著 A♠️T☘️，小盲就不能拿 A♠️T❤️ 了。要把三家放到同一桌算，得把這些不可能的配法刪掉。'
    ],chart:chart('扣掉大盲底牌以後，小盲能棄或跟的組數',()=>
      ['F','C'].flatMap(c=>['TT','99'].map(h=>[h+(c==='F'?' · 可棄':' · 可跟'),round(versus(last,h,c).weight)])),
      '這兩次估算都還沒利用前兩家棄牌透露的資訊。下一步改把三人的牌一起發。',['fold','fold','call','call'],' 組')},
    {title:'把三人的底牌配在一起，哪一手更常直接拿下？',paragraphs:[
      '先固定你拿 T♠️T🔷。對每一種合法配法，按 UTG+1 開池、CO 平跟、小盲加到 7.1bb 的組數加權。再依序乘上這三手牌面對你全下時，各自棄牌的比例。這樣算，兩家不會同時拿著黑桃 A。',
      '估計約 87.58% 的時候 UTG+1 先棄，約 80.59% 的時候前兩家都棄。最後三家都棄的機會剩 32.33%。你改拿 9♠️9🔷，前兩家都棄約 80.97%，三家都棄約 33.93%。',
      '前兩家都棄的差距還不到半個百分點，加進小盲才擴大到約 1.6 個百分點。這和前面拆開看的方向一致。拿 TT 多擋掉的 ATo 和 KTs，都是這次想讓小盲放棄的牌。',
      '前兩家都棄的機會，扣掉三家都棄的部分，就剩下只有小盲跟的情況。拿 TT 時約有 48.26% 單挑小盲，換成 99 時約有 47.04%。'
    ],chart:chart('大盲全下，先看前兩家棄牌的機會，再分開看小盲的決定',()=>
      ['前位棄','前兩家棄','三家都棄','只有小盲跟'].flatMap((label,i)=>afterBlindPush().map((row,j)=>
        [(j?'99':'TT')+' · '+label,percent(i===3?row[1]-row[2]:row[i])])),
      '每列分母都是該手牌推下去以前的合法配牌。後四列已經含前兩家棄牌，不必再乘一次。略過先前棄牌的另外四家。',['fold','fold','fold','fold','fold','fold','call','call'])},
    {title:'多這 1.6 個百分點，值多少？',paragraphs:[
      '大家都棄牌時，剛推的 24bb 退回，另外拿下原來的 13.3bb。把機率乘上去，TT 這部分平均賺約 4.30bb，99 約 4.51bb，後者多了約 0.21bb。',
      '回到大盲的原解，推比棄牌，TT 少賺 0.087bb、99 多賺 0.043bb。兩手只差 0.13bb。直接贏池的優勢比整體差距還大，顯然不能只看這一項。有人跟注時，兩手的價值又會改變。'
    ],chart:chart('三家都棄時贏 13.3bb，這部分對每次推的平均貢獻',()=>
      [...afterBlindPush(),responsePath('AsQs',blindReplies,'FFF'),responsePath('As5s',blindReplies,'FFF')].map((row,i)=>
        [['TT','99','AQs','A5s'][i],round(nodes[afterSmall].pot*row[2])]),
      '這是三家配牌試算的一部分，未計入被跟注時的得失。和原解實際 EV 對照只能看量級，兩者相減不能精算後續攤牌的價值。','fold','bb')},
    {title:'前兩家放棄、小盲跟，哪一手更有利？',paragraphs:[
      '先只看願意跟注的小盲。拿 TT 單挑他整段加到 7.1bb 的牌，估計權益約 45.13%。對方把 ATo、KTs 等牌棄掉，換成只對願意跟全下的牌，TT 約剩 33.76%。99 也從 42.82% 降到 32.52%。',
      '還是 TT 對這批牌較有利。舉例來說，小盲會拿剩下約 0.42 組 TT 跟注。你拿 99，撞到這手只約有 18% 權益。你自己拿 TT，對面那一對只剩約 0.07 組，大小相同的兩手牌通常會平分，偶爾一方靠花色獨贏。',
      '再試一組反例。拿 A5s 或 AQs 推，同樣配三家底牌，大家都棄的機會各約 37.28% 和 37.24%。推 A5s 比棄牌少賺 0.012bb，AQs 卻多賺 1.447bb。被跟以後的差別不能省。'
    ],chart:chart('只和小盲願意跟注全下的牌攤牌，估計能分回多少？',()=>
      ['TT','99','AQs','A5s'].map(h=>[h,percent(versus(last,h,'C').eq)]),
      '這裡只扣自己的底牌，沒有按 UTG+1 和 CO 棄掉的底牌重算權益。若前兩家有人跟注，對手和最後底池都會改變。')},
    {title:'大盲推了，最後真有幾家跟？',paragraphs:[
      '剛才只看最後剩小盲一家的情況。現在把其他可能也加回來。你拿 TT，約 48.26% 只有小盲跟，約 7.23% 只有 UTG+1 跟，約 4.53% 只有 CO 跟。用未取整的數字相加，約有 60.03% 打單挑。',
      '再看有兩家跟的牌局。UTG+1 先跟，CO 和小盲只有一家跟進來，或是 UTG+1 先棄，CO 和小盲都跟。這三種情況合計約 7.44%。三家都跟，四人爭 101bb，約占 0.21%。',
      '你改拿 99，剛才的單挑降到約 58.93%，兩家跟也降到約 6.95%。所以 99 多出約 1.6 個百分點能直接拿下，同時少遇到一點多人攤牌。要算這次全下的 EV，還得分別知道每種對手、每個底池能分回多少。'
    ],chart:chart('你在大盲推到 25bb，不用攤牌或有一至三家跟注的機率',()=>{
      const chances=['TsTd','9s9d'].map(callerCounts);
      return ['沒人跟','一家跟','兩家跟','三家跟'].flatMap((s,i)=>
        chances.map((p,j)=>[(j?'99':'TT')+' · '+s,percent(p[i])]));
    },'按每條線實際的跟棄頻率配牌，扣掉互相衝突的底牌。CO 的 QQ 在不同分支記成 2.676 或 2.664 組，計算時統一採用前面都棄牌時的組數。兩手各自合計 100%，圖中數字有四捨五入。')},
  ],
  rule:'一手牌擋到更多跟注，也可能擋到更多棄牌。先把兩邊都扣完再算比例。還有三家能跟時，要用三家都棄的機會衡量能直接拿下多少。',
  transfer:'拿 TT 時，前兩家都棄的機會約 80.59%，三家都棄約 32.33%。已經看到前兩家都棄，小盲會有幾成棄牌？',
  resolution:'約 32.33 ÷ 80.59，接近 40.1%。這次分母只留前兩家都棄的牌局。它比先前只扣兩張 T 估的 39.47% 高一點。',
};

const tens=['QTs','KTs'];
const highSuited=[...tens,'KJs','KQs'];
const headsPot=()=>nodes[last].pot+17.9;
const againstBlind=h=>versus(afterSmall,h,'RAI');

const queenTen={
  id:'squeeze-quarter-queen-ten',focus:'QTs',holding:'QsTs',
  title:'大盲推回來，小盲為什麼拿 QTs 跟注，換成 KTs 卻棄牌？',
  tags:[...tags,'QTs','KTs','跟注全下','底池賠率'],
  nodeIds:[last,afterSmall,small,early,paid],
  focusByNode:{[afterSmall]:'99',[small]:'KTs',[early]:'AKo',[paid]:'AQs'},
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，CO 跟注。你在小盲拿 Q♠️T♠️ 加到 7.1bb，大盲推到 25bb，UTG+1 和 CO 都棄牌。現在你跟 17.9bb 就能結束翻前行動。',
  question:'你拿 Q♠️T♠️ 會跟。只把 Q♠️ 換成 K♠️，牌更大，還少碰到一些 AK，怎麼會改成棄牌？',
  feedback:'先看 KTs 和 QTs 碰上 AK，各有多少機會贏。接著把 AK 從大盲的全下範圍暫時拿掉，檢查兩手牌的順序有沒有換過來。',
  sections:[
    {title:'加到 7.1bb 比較少，不代表走到這裡要棄牌',paragraphs:[
      '小盲拿 QTs，第一個決定有 88.5% 跟到 2.1bb、7% 直接推，只有 4.5% 加到 7.1bb。四組乘上 4.5%，大約有 0.18 組能走到這一步。',
      'KTs 卻有 24.5% 先加到 7.1bb，大約 0.98 組。這時你已經選了 7.1bb，接下來要看大盲願意推的牌。不能因為剛才較常拿 KTs 加注，就先認定它也較值得跟。'
    ],chart:chart('輪回小盲時，各有幾組牌面對大盲全下？',()=>
      highSuited.map(h=>[h,nodes[last].hands[h].reach]),
      '直接讀這一次決定的組數，和前面乘上加注比例的結果略有取整差異。這四手在前一步都只有部分組合加到 7.1bb。',null,' 組')},
    {title:'再補 17.9bb，要拿回底池的幾成？',paragraphs:[
      '兩人各 25bb，UTG+1 和 CO 留下兩份 2.1bb，另有前注 1bb。底池合計 55.2bb。從這一步算，補 17.9bb 要拿回約 32.43% 才打平。',
      '拿 QTs，原解顯示跟注 0.182bb、棄牌 0.062bb，相減多賺 0.12bb。拿 KTs，跟注還有 0.020bb，卻比棄牌少賺 0.042bb。只看跟注那一格是正數，就會選錯。',
      '再往上看，KJs 跟注還要少賺 0.113bb，KQs 才變成多賺 0.524bb。先回到最接近打平的 QTs 和 KTs，看看搭配 T 的那張牌有什麼影響。'
    ],chart:chart('小盲面對大盲全下，跟注比棄牌多賺多少？',()=>
      highSuited.map(h=>[h,called(last,h)]),
      '已經放進底池的 7.1bb 不用再扣一次。KTs 與 QTs 都靠近打平，跟棄差距小，實戰對手推的牌稍有不同就值得重算。','call','bb')},
    {title:'K♠️ 擋掉四組 AK，兩手都沒擋到 99',paragraphs:[
      '你拿 Q♠️T♠️，大盲手裡仍有十二組 AKo 和四組 AKs，每組都推。換成 K♠️T♠️，A♠️K♠️ 和另外三組含黑桃 K 的 AKo 不見了，總共剩十二組 AK。',
      '再看大盲的 99 和 TT。99 六組幾乎都推，約 5.97 組，你拿哪一手都沒擋到。TT 本來只有約 0.39 組會推，你拿走一張 T，六種配法剩三種，兩次都只剩約 0.195 組。'
    ],chart:chart('扣掉小盲自己的牌，大盲有幾組 AK 或 99 會推？',()=>
      [['AK',['AKo','AKs']],['99',['99']]].flatMap(([name,list])=>tens.map(h=>[
        h+' 對 '+name,round(combinations(afterSmall,'RAI',list,h))
      ])),'每手都先按大盲推的頻率加權，再去掉衝突的牌。還沒估計前面棄牌的人可能拿走哪些牌。','jam',' 組')},
    {title:'少撞到 AK，撞上以後卻更難贏',paragraphs:[
      '假設大盲拿 A🔷K☘️，翻牌 K❤️8🔷3☘️。你拿 K♠️T♠️ 中了頂對也輸踢腳。把 K♠️ 換成 Q♠️，翻牌也跟著換成 Q❤️8🔷3☘️，這次你中頂對，大盲連一對都沒有。',
      '把所有花色和牌面一起看。QTs 對 AKo 約有 39.32% 權益，比剛才的 32.43% 門檻高。KTs 卻只有 30.23%。你雖然拿走了四組 AK，剩下的十二組還是很難應付。',
      '對上 99 則不同。兩手都能靠兩張高牌超車，還有順子與同花的機會。單挑權益只差約 0.61 個百分點。'
    ],chart:chart('單看大盲的 AKo 或 99，小盲能分回多少底池？',()=>
      ['AKo','99'].flatMap(name=>tens.map(h=>[h+' 對 '+name,percent(remaining(againstBlind(h),name).eq)])),
      '每種手牌對戰抽樣 25 萬次，平分各算一半。兩個例子只為了說明牌力，圖裡沒有先指定哪一張翻牌。')},
    {title:'把 AK 抽掉，KTs 會追過 QTs 嗎？',paragraphs:[
      '現在對上大盲全部推牌，依每種手牌推的組數加權。只看你和大盲兩人，QTs 估計約有 33.21%，KTs 約 32.76%，兩手都略高於打平門檻。',
      '保持其餘手牌原來的比例，只把 AKo 和 AKs 移除。QTs 剩約 30.88%，KTs 卻升到 33.62%，兩手的順序反過來了。這證明 AK 確實能改變這兩手的相對表現。',
      '但前面 KTs 的跟注明明比棄牌少賺。用 32.76% 重算卻夠跟，少考慮了什麼？'
    ],chart:chart('只看兩人攤牌，移除大盲推的所有 AK 會怎樣？',()=>
      tens.flatMap(h=>{
        const g=againstBlind(h);
        return [[h+' · 原本',percent(g.eq)],[h+' · 少 AK',equityWithout(g,['AKo','AKs'])]];
      }),'把 AK 抽掉只是比較。沒有假設大盲還會拿其他牌補足原本的全下頻率。')},
    {title:'為何自己算出 KTs 能跟，原解卻棄牌？',paragraphs:[
      '把剛才的 KTs 權益乘上 55.2bb，再扣掉 17.9bb，估計多賺 0.183bb。原解跟注卻少賺 0.042bb，相差約 0.225bb。QTs 這個算法也高估了約 0.31bb。',
      '前面只拿你手上的兩張牌去扣大盲的組合。可是 UTG+1 先開後棄，CO 也先跟再棄。舉例來說，UTG+1 的 AKo 有一半棄牌，CO 的 AQs 只要先跟到 2.1bb，這次就會棄。棄掉的 A 可能減少大盲的 AK，也可能讓後來的公牌少發一張 A。',
      '還有其他位置的暗牌、組數取整和攤牌抽樣誤差。這兩個數字不能單獨證明差距出在哪裡。這一步用原解判斷跟棄，前面的單挑對照用來看哪些對手牌影響結果。'
    ],chart:chart('同樣跟 17.9bb，只看兩人估的跟棄差和原解相差多少？',()=>
      tens.flatMap(h=>[[h+' · 單挑試算',round(headsPot()*againstBlind(h).eq-17.9)],[h+' · 原解',called(last,h)]]),
      '每手牌先列單挑試算，再列原解。試算使用未四捨五入的權益。只有 KTs 的正負方向不同。','call','bb')},
    {title:'小盲把 T 換成 9，還跟得動嗎？',paragraphs:[
      '你改拿 Q♠️9♠️，依然沒有擋到 AK，卻讓大盲的 99 從 5.97 組減到約 2.99 組。遇到剩下這批 99，一張 9 不再能讓你反超。Q9s 對 99 約剩 36.06%，遠不及 QTs 的 48.01%。',
      '試著從大盲的推牌裡移除 99，QTs 的單挑權益掉了約 1.86 個百分點，Q9s 卻只掉了約 0.34 個百分點。原解拿 Q9s 跟注比棄牌少賺 1.166bb，已經離剛才的打平門檻很遠。'
    ],chart:chart('大盲如果沒有推 99，小盲的估計權益會掉多少？',()=>
      ['QTs','Q9s'].flatMap(h=>{
        const g=againstBlind(h);
        return [[h+' · 原本',percent(g.eq)],[h+' · 少 99',equityWithout(g,['99'])]];
      }),'這次保留大盲所有 AK，只移除 99。少了哪一手口袋對，決定了你有沒有機會拿兩張高牌去追。')},
    {title:'最後看 0.12bb 到底代表多大的優勢',paragraphs:[
      '小盲最後行動，補完就攤牌。拿 QTs 跟注多賺 0.12bb，平均分回 (17.9 + 0.12) ÷ 55.2，約 32.64%。KTs 跟注少賺 0.042bb，平均約 32.35%。',
      '打平需要約 32.43%。兩手剛好落在門檻的兩邊。換一個很少拿 99 推回來的對手，第一個要重看的就是 QTs。先別把小盲所有同花高牌都照點數大小排成一條線。'
    ],chart:chart('由小盲跟注和棄牌的 EV 差換算，平均分回底池多少？',()=>
      highSuited.map(h=>[h,percent((17.9+called(last,h))/headsPot())]),
      '這四列都從原解的跟棄差回推，已經沒有其他人能跟進。不能用同一個算法去反推前位還有人沒行動時的單挑權益。')},
  ],
  rule:'碰到接近打平的跟注，先找對手最常推的高牌和口袋對。自己換一張底牌，有時少擋到幾組，卻也能靠多一張能反超的高牌追上。',
  transfer:'如果有人把 QTs 的 33.21% 和 32.64% 都說成同一個結果，你會用哪一個來衡量這次跟注？',
  resolution:'原解顯示跟注比棄牌多賺 0.12bb，換算為 32.64%。33.21% 只扣你手上的兩張牌，適合用來分析 AK 或 99 的影響。判斷這桌的跟棄先用前一個。'
};

const responseSeats=['SB','BB','UTG+1','HJ','CO'];
const replies=i=>responseSeats.slice(i).map(s=>'quarter-CO-'+seats[i]+'-push-'+s);
const buttonReply=replies(0),[firstSmall,firstBig,firstOpen,firstFlat,firstEnd]=buttonReply;
const fromButton=(hand,decision)=>versus(firstEnd,hand,decision);
const overCo=h=>versus(afterCo[0],h,'RAI');
const buttonAce={
  id:'squeeze-quarter-button-ace',focus:'AKo',holding:'AsKd',
  title:'BTN 推到 25bb，AKo 在小盲要棄，輪回 CO 卻能再賺近 6bb？',
  tags:[...tags,'AKo','AKs','BTN','HJ','跟注全下'],
  nodeIds:[...buttonReply,afterCo[0],co,flatHj],
  focusByNode:{[firstFlat]:'JJ',[afterCo[0]]:'AQs',[co]:'AKo'},
  intro:'每人 25bb。UTG+1 開到 2.1bb，HJ 跟注，CO 加到 7.1bb，BTN 推到 25bb。你在小盲拿 A♠️K🔷，跟注還差 24.5bb。底池已有 38.8bb，算上你，還有五家可以跟。',
  question:'假設你跟了，能確定跟 BTN 單挑嗎？若一路棄牌到 CO，換他拿這手 AKo，跟注值多少？',
  feedback:'小盲跟注比棄牌少賺 2.568bb。CO 如果已經加到 7.1bb，等前面四家都棄牌，拿 AKo 再跟 17.9bb 卻能多賺 5.888bb。先數每一家身後還有誰。',
  sections:[
    {title:'五家依序面對全下，每一步先讓前一家棄牌',paragraphs:[
      '你在小盲，第一個要決定。跟了以後，大盲、UTG+1、HJ 和 CO 都還能跟。只有四家都棄牌，你才跟 BTN 單挑。這時補 24.5bb，最後有 63.3bb，打平需要約 38.70%。',
      '現在讓你棄牌，換大盲決定。再讓大盲棄牌，回到 UTG+1。一路這樣換下去，桌上一直有 38.8bb。最後輪到 CO，他已經放了 7.1bb，補 17.9bb 就能確定單挑，打平只要約 31.57%。'
    ],chart:chart('假如跟完單挑 BTN，五個位置各需要多少權益？',()=>
      buttonReply.map((id,i)=>{
        const due=[24.5,24,22.9,22.9,17.9][i];
        return [nodes[id].actor,percent(due/(nodes[id].pot+due))];
      }),'UTG+1 和 HJ 都是補 22.9bb。前者身後還有 HJ 與 CO，後者只剩 CO。前四列是假設後面都棄牌的價格。','call')},
    {title:'小盲和大盲的差別，只夠讓 AKs 多跟幾次',paragraphs:[
      '小盲拿 AKo 跟注全下比棄牌少賺 2.568bb，換到大盲也還少賺 2.224bb。你多放的那半個盲注，加上後面少一家，仍然不夠讓你跟。',
      '拿 AKs 就接近得多。小盲約 66.5% 會跟，四組裡約有 2.66 組。換到大盲，98.5% 會跟，留下約 3.94 組。兩邊都混合，先記住兩種 AK 的差別比座位差別大。'
    ],chart:chart('同樣先讓前面的人棄牌，兩盲跟注比棄牌多賺多少？',()=>
      ['AKo','AKs'].flatMap(h=>[firstSmall,firstBig].map(k=>[h+' · '+nodes[k].actor,called(k,h)])),
      'AKs 在兩盲都混合，跟注的 EV 略高。頻率和 EV 未必完全吻合，可能受收斂誤差影響。','call','bb')},
    {title:'AKo 單挑明明超過 38.70%，為什麼還要放掉？',paragraphs:[
      '先只拿你的 A♠️K🔷，扣掉 BTN 組合裡不能再出現的兩張牌。AA 和 KK 各剩三組，QQ、JJ 各六組。BTN 也會拿 AQs 推，這一手還有三組，都被你的 AKo 壓制。',
      '只對 BTN 會推的牌攤牌，AKo 估計約有 42.85%。若後面都棄牌，63.3 × 42.85% − 24.5，約賺 2.62bb。但你跟的時候還沒看到四家的決定，CO 的 AA、KK 也都能先加到 7.1bb。',
      '所以這 2.62bb 得靠兩個假設。你確定只會打單挑，而且其他人拿走的牌不影響你和 BTN 的攤牌權益。兩者都沒算進去，不能把和原解的落差全歸因於某一家。'
    ],chart:chart('先忽略其他座位，只對上 BTN 推的牌，單挑權益有多少？',()=>
      ['AKo','AKs','JJ'].map(h=>[h,percent(overCo(h).eq)]),
      '每種對戰抽樣 25 萬次，平手各分一半。小盲的 JJ 估計也接近單挑門檻，原解跟注卻比棄牌少賺 2.84bb。')},
    {title:'反過來坐 BTN，兩盲有多常都放棄？',paragraphs:[
      'BTN 拿 A♠️Q♠️ 推。小盲會跟的 AA 和 QQ 各少三組，AKs 從四種配法變成三種。小盲棄牌，換大盲決定時，這兩張牌一樣不可能再發給他。',
      '把兩盲的底牌逐組配對，先算小盲棄牌的頻率，再乘上大盲在這條線的棄牌頻率。排除撞牌後，拿 AQs 推估計約有 97.65% 能讓兩盲都棄。換成 JJ 則約有 96.55%，少一點。'
    ],chart:chart('只看身後兩盲，BTN 推哪一手較容易讓兩家都棄牌？',()=>
      [['AQs','AsQs'],['JJ','JsJd'],['A5s','As5s']].map(([h,cards])=>[h,percent(jointFolds(firstSmall,firstBig,cards))]),
      '只算兩盲，不推測其他位置拿走了哪些牌。先前開池的 UTG+1、跟注的 HJ 和加到 7.1bb 的 CO 都還在。','fold')},
    {title:'同樣補 22.9bb，HJ 拿 JJ 還要棄牌嗎？',paragraphs:[
      '兩盲棄牌，輪回 UTG+1。這次拿 AKo 跟注仍少賺 0.882bb，AKs 卻能多賺 1.493bb。口袋對從 QQ 才跟，JJ 跟注要少賺 1.791bb。',
      '再讓 UTG+1 棄牌，換 HJ 拿 JJ。你比剛才少擔心一家，跟注卻還是少賺 0.99bb。雖然原本的單挑試算有 38.45%，超過這裡需要的 37.12%，CO 仍然有機會跟進來。'
    ],chart:chart('UTG+1 和 HJ 面對 BTN 推，口袋對的跟棄差',()=>
      ['JJ','QQ'].flatMap(h=>[firstOpen,firstFlat].map(id=>[h+' · '+nodes[id].actor,called(id,h)])),
      '兩家拿 QQ 都會跟，拿 JJ 都會棄。這兩桌各自比較的是面對 BTN 一人全下的決定。','call','bb')},
    {title:'HJ 怎麼沒遇到 AKo 的選擇？',paragraphs:[
      '回到第一圈，UTG+1 開池，HJ 的兩種 AK 都沒有用來平跟。既然 HJ 已經只跟到 2.1bb，這次就不可能拿著 AKo 決定要不要補 22.9bb。這和 UTG+1 真的拿 AKo 棄牌有差別。',
      'HJ 的 AA 反而約有 4.30 組走到這裡，加上約 1.72 組 KK 和 1.66 組 QQ。用未取整的數字合計約 7.67 組，這就是他跟注全下的全部手牌。'
    ],chart:chart('都還沒回應這次全下，前兩家各剩幾組大對子？',()=>
      ['AA','KK','QQ'].flatMap(h=>[firstOpen,firstFlat].map(id=>[h+' · '+nodes[id].actor,nodes[id].hands[h].reach])),
      'HJ 約有 99.86 組先平跟，目前約 7.68% 願意跟注全下。UTG+1 約有 274.13 組開池，跟注約 8.03%。兩個比例接近，跟的組數和組成都不同。','call',' 組')},
    {title:'四家都棄牌，CO 怎麼連 66 也能跟？',paragraphs:[
      '終於輪到 CO。你拿 AKo 約 96% 早在第一步就直接推，這裡只剩 0.48 組。現在補 17.9bb，跟注比棄牌多賺 5.888bb。換成 AQo，跟注卻少賺 1.719bb。這兩手只差一張，遇到 BTN 的 AK 卻差很多。',
      '更有意思的是 66。前四家拿 JJ 都還要棄，CO 連 66 都跟。BTN 推的牌裡有很多 AK，拿 66 單挑這兩張高牌仍有五成左右的機會。只對 BTN 全部會推的牌估算，66 約有 35.08%，拿掉 AK 只剩約 24.11%。',
      '這不代表 CO 應該拿所有 66 加到 7.1bb。這裡只有約 0.16 組 66 能走到最後跟注，翻前第一次加注和最後決定要不要跟全下，成本不同。'
    ],chart:chart('CO 再補 17.9bb，跟注全下比棄牌多賺多少？',()=>
      ['66','99','TT','JJ','AKo','AQo'].map(h=>[h,called(firstEnd,h)]),
      '66 的單挑試算忽略其他人棄的牌，不能精算和 TT 的 EV 排序。這裡直接讀 CO 最後行動的跟棄差。','call','bb')},
    {title:'回到 BTN，拿 Q 配 A 或 K，擋到的跟注幾乎一樣',paragraphs:[
      '你在 BTN 拿 A♠️Q♠️ 推，CO 最後能跟的 AA 和 QQ 分別少了三組和約 2.22 組。假設換 K♠️Q♠️ 推，這次少掉三組 KK 和約 2.22 組 QQ。兩手也都各擋一張能配成 AK 的牌。',
      '只扣你的手牌，CO 願意跟注的牌兩次都剩約 19.54 組。但你拿 AQs，CO 能棄的牌只剩約 13.97 組，拿 KQs 卻有約 16.84 組。舉例來說，AJo 都棄牌，你拿 AQs 先擋掉其中四分之一。'
    ],chart:chart('只扣 BTN 的兩張底牌，CO 最後能跟或能棄幾組？',()=>
      ['C','F'].flatMap(c=>['AQs','KQs'].map(h=>[h+' · CO '+(c==='C'?'跟':'棄'),round(fromButton(h,c).weight)])),
      '原解 BTN 拿 AQs 推，KQs 每次都棄牌。比較 KQs 是假設這次也推，保留 CO 原來的跟注策略。',['call','call','fold','fold'],' 組')},
    {title:'更容易讓 CO 棄牌，怎麼不是推 KQs？',paragraphs:[
      '只看 CO 會跟的牌。你拿 KQs，六組 AA 全都留著，還有三組 KK。拿 AQs 則是三組 AA、六組 KK。遇到 KK，KQs 約有 13.9%，AQs 約有 31.82%。同樣多組大對子，能靠哪張高牌反超差很多。',
      '合計願意跟的牌，KQs 約分回 28.92%，AQs 約分回 32.94%。BTN 原解推 KQs 比棄牌少賺 0.071bb，推 AQs 則多賺 0.236bb。即使只看最後一家，被跟以後的差別已經值得算進去。'
    ],chart:chart('BTN 和最後願意跟注的 CO 單挑，估計權益有多少？',()=>
      ['AQs','KQs','A5s'].map(h=>[h,percent(fromButton(h,'C').eq)]),
      '這張圖只算 CO 會跟的組合。前面兩盲都棄牌的機會，不能直接和這裡的數字相乘，中間還有 UTG+1 和 HJ。')},
  ],
  rule:'越多人面對同一次全下，越要分清楚誰還能跟進。先確認這手牌能不能走到現在，再算自己要補多少，最後看還有誰能把單挑變成三人池。',
  transfer:'BTN 全下，HJ 原本平跟的 QQ 會跟，JJ 會棄。若把同一手 JJ 換到 CO，要怎麼做？',
  resolution:'前四家都棄牌，CO 的 JJ 補 17.9bb 跟注，比棄牌多賺 4.335bb。你已經放得更多，跟了也能確定單挑。'
};

const fromSmall=replies(1),[blindBig,blindOpen,blindFlat,blindEnd]=fromSmall;
const fromBig=replies(2),[lateOpen,lateFlat,lateEnd]=fromBig;
const extremes=[buttonReply.slice(-3),fromBig];
const lateCompare=read=>extremes.map((ids,i)=>[i?'大盲推':'BTN 推',read(ids,i)]);
const jacks=i=>versus(afterCo[i],'JJ','RAI');
const flatJacks={
  id:'squeeze-quarter-flat-jacks',focus:'JJ',holding:'JsJd',
  title:'HJ 拿 JJ 先跟 2.1bb，為什麼怕 BTN 推，卻願意跟大盲的全下？',
  tags:[...tags,'BTN','HJ','JJ','TT','口袋對'],
  nodeIds:[lateFlat,firstFlat,lateOpen,firstOpen,lateEnd,firstEnd,...afterCo,flatHj,blindOpen,blindFlat,blindEnd],
  focusByNode:{[afterCo[0]]:'TT',[afterCo[1]]:'TT',[afterCo[2]]:'TT'},
  intro:'8 人桌，每人 25bb。UTG+1 開到 2.1bb，你在 HJ 拿 J♠️J🔷 跟注。CO 加到 7.1bb，BTN 和小盲棄牌，大盲全下，UTG+1 也棄牌。你再補 22.9bb，CO 還能跟。',
  question:'若讓 BTN 推到 25bb，兩盲和 UTG+1 都棄牌，你要補的金額一樣，底池還多了 1bb。哪一桌的 JJ 更想跟？',
  feedback:'大盲推，跟注多賺 1.75bb。換成 BTN 推，跟注反而少賺 0.99bb。先看哪一位願意拿 TT 把 25bb 推進來，再看 JJ 有多喜歡對上這一手。',
  sections:[
    {title:'位置換了，原來的大盲注還在嗎？',paragraphs:[
      'UTG+1 開池時，HJ 拿 JJ 有 22% 平跟。六組裡約有 1.32 組會先跟到 2.1bb。我們只比較這一小部分。在兩桌都先讓 UTG+1 面對全下棄牌，再輪到你。',
      'BTN 推，桌上的 38.8bb 另含兩盲原來的 1.5bb。大盲推，他原來的 1bb 已算在 25bb 裡，現在底池只有 37.8bb。兩次你都得補 22.9bb。若 CO 棄牌，對大盲需要約 37.73% 權益，比對 BTN 的 37.12% 還高。'
    ],chart:chart('假設 CO 棄牌，HJ 跟注以後最後有多少底池？',()=>
      threeSeats((id,i)=>round(nodes[id].pot+risk[i]+22.9)),
      '中間一列讓小盲推。大盲和 UTG+1 都棄牌，HJ 跟注，CO 再棄牌。三列分別只剩兩人攤牌。',null,'bb')},
    {title:'你最希望對手拿哪一對推？',paragraphs:[
      '想像你攤開 J♠️J🔷，看見另一邊是 T❤️T☘️。把 JJ 對 TT 各種花色都算進來，翻前單挑平均能分到約 81.9%。每一次他願意把小你一級的口袋對推進來，對你都很有利。',
      '三個位置同樣面對 CO 加到 7.1bb。BTN 拿 TT 都棄。換成小盲有 44% 推，留下約 2.64 組。到了大盲，每一組 TT 都推。你拿 JJ 沒有擋到任何一張 T。'
    ],chart:chart('你拿 JJ，這三個位置各有幾組 TT 會推回去？',()=>
      threeSeats(id=>round(combinations(id,'RAI',['TT'],'JJ'))),
      '小盲的 TT 全下只比棄牌少賺 0.007bb。44% 用來估算這桌會遇到幾組，微小差距可能有收斂誤差。','jam',' 組')},
    {title:'還有多少大對子等著你？',paragraphs:[
      '你扣掉自己的兩張 J，三個位置都還有六組 AA、六組 KK、六組 QQ 和一組 JJ 會推。這十九組都沒變。換成大盲推，比較多的是剛才那六組 TT，還有一部分 A5s 和 KQs。',
      '所以你遇到 QQ 以上的絕對組數沒有減少，卻更常碰到自己領先的牌。只算和推牌者單挑，對 BTN 約有 38.45% 權益，對大盲約有 45.19%。'
    ],chart:chart('只拿 HJ 的 JJ 和全下的那一家攤牌，平均能分回多少？',()=>
      threeSeats((_,i)=>percent(jacks(i).eq)),
      '每種手牌對戰抽樣 25 萬次，平手各分一半。只扣自己的底牌，暫時不考慮 CO 後續還會怎麼做。')},
    {title:'暫時只拿走 TT，還差多少？',paragraphs:[
      '保持其他手牌原本推的頻率，讓對手拿 TT 就棄牌。BTN 原來就不推 TT，所以依然是 38.45%。對大盲則從 45.19% 降到 39.88%。',
      '最初兩桌的單挑權益差了約 6.74 個百分點，拿走 TT 只差約 1.43 個百分點。大部分的單挑權益差距確實跟 TT 有關。這個試算還沒讓 CO 因應對方推得更緊而改變打法。'
    ],chart:chart('三個位置都不推 TT，重算 HJ 拿 JJ 的單挑權益',()=>
      threeSeats((_,i)=>equityWithout(jacks(i),['TT'])),
      '小盲的 TT 原本比大盲少，拿走以後只降約 2.5 個百分點。這裡比的是同一手 JJ，其他人的底牌仍未知。')},
    {title:'只看單挑，兩桌都會算成該跟',paragraphs:[
      '先把 TT 都放回原本的推牌範圍。對 BTN 試算，最後 61.7bb 乘上約 38.45%，扣掉要補的 22.9bb，約賺 0.82bb。對大盲只剩 60.7bb，乘上約 45.19%，同樣扣掉 22.9bb，反而約賺 4.53bb。',
      '兩邊都算出能賺，回到原解卻只有大盲推那桌值得跟。CO 如果拿 AA 先加到 7.1bb，你的跟注還不能結束行動。其他人的棄牌也會影響剩下的底牌和公共牌。兩種影響都沒有放進單挑試算。'
    ],chart:chart('拿 JJ 跟注比棄牌多賺多少？先試算單挑，再看 HJ 的原解',()=>[
      ...lateCompare(([id],i)=>round(jacks(2*i).eq*(nodes[id].pot+22.9)-22.9)).map(([s,v])=>['單挑 · '+s,v]),
      ...lateCompare(([,id])=>called(id,'JJ')).map(([s,v])=>['原解 · '+s,v])
    ],'大盲推那桌，HJ 仍然能多賺 1.75bb。換成 BTN 推，跟注少賺 0.99bb。單挑試算和原解的差距不能全歸給 CO。','call','bb')},
    {title:'同樣補 22.9bb，退回開池的 UTG+1 呢？',paragraphs:[
      '現在你在 UTG+1 拿 JJ。大盲一樣推，補完 22.9bb 底池一樣是 60.7bb。可是 HJ 還沒有棄牌，他原本願意平跟的 AA、KK、QQ 合計約有 7.67 組。',
      '輪到 UTG+1，跟大盲全下比棄牌少賺 0.317bb。UTG+1 若棄牌，HJ 的 JJ 跟注反而多賺 1.75bb。兩邊價格完全一樣。差別包括還有幾家能跟進，以及哪些原本的開池牌已經棄掉。'
    ],chart:chart('同一個推牌者，換 UTG+1 或 HJ 拿 JJ 決定，跟棄差多少？',()=>
      extremes.flatMap((ids,i)=>ids.slice(0,2).map(k=>[(i?'大盲推 · ':'BTN 推 · ')+nodes[k].actor,called(k,'JJ')])),
      'BTN 推的兩列，UTG+1 與 HJ 的 JJ 都棄牌。大盲推才把兩家的決定分開。','call','bb')},
    {title:'退一格拿 TT，為什麼跟不下去？',paragraphs:[
      '你在 HJ 拿 TT，先跟到 2.1bb 的約有 0.58 組。大盲原本會推的六組 TT 現在只剩一組，遇到時多半只能平分。換你拿 99，六組 TT 都還在，這次是他領先。',
      '大盲推比 BTN 推多了不少 TT。你拿 JJ 樂見這個變化，99 卻不喜歡。HJ 用 99 跟注全下，從少賺 2.125bb 變成少賺 2.963bb。'
    ],chart:chart('換 HJ 拿 99 或 TT，同樣補 22.9bb 的跟棄差',()=>
      ['99','TT'].flatMap(h=>lateCompare(([,id])=>called(id,h)).map(([s,v])=>[h+' · '+s,v])),
      'TT 對大盲比對 BTN 少虧一點，仍然不足以跟注。不能把 JJ 的結論一路往下套。','call','bb')},
    {title:'讓 HJ 也棄牌，CO 拿 JJ 要不要怕 BTN 推？',paragraphs:[
      '這時你在 CO，剛才已經加到 7.1bb。原來六組 JJ 只有約 2.14 組選這個尺寸。現在補 17.9bb 就能確定單挑。對 BTN 和大盲的打平門檻分別是 31.57% 和 32.14%。',
      'CO 拿 JJ 跟 BTN 的全下，多賺 4.335bb。跟大盲的全下，更能多賺 7.705bb。原來 HJ 擔心 BTN 的理由，換到 CO 已經不足以讓你棄牌。'
    ],chart:chart('前面都棄牌，CO 拿 JJ 跟注全下比棄牌多賺多少？',()=>
      lateCompare(([,,id])=>called(id,'JJ')),
      '這兩列都由 CO 最後行動。跟完就攤牌，可以把跟注的 EV 差直接換算成平均分回的底池比例。','call','bb')},
    {title:'最後試一次，小盲只推 2.64 組 TT，HJ 的 JJ 夠不夠跟？',paragraphs:[
      '回到原本的 HJ。這回 BTN 棄牌，小盲推到 25bb，大盲和 UTG+1 都棄牌。你跟到 25bb 之後若 CO 棄牌，這桌最後有 61.2bb。小盲推的 TT 雖然比大盲少，JJ 單挑小盲仍估計能分回 42.30%。',
      '看原解，HJ 跟注比棄牌多賺 0.643bb。小盲只推一部分 TT，加上 A5s 和 KQs，已經足以讓 HJ 的 JJ 跟。若是 UTG+1 拿 JJ，跟注還是要少賺 1.328bb。'
    ],chart:chart('小盲推到 25bb，依序棄牌到這三家，拿 JJ 跟注比棄牌多賺多少？',()=>
      bySeat(fromSmall.slice(1),id=>called(id,'JJ')),
      '每一列都先讓大盲棄牌。HJ 那列還要先讓 UTG+1 棄牌，最後 CO 那列再讓 HJ 棄牌。','call','bb')},
  ],
  rule:'對手推進來的口袋對下限移一格，先看你能贏它、跟它同點數，還是被它壓住。再用自己真正要補的籌碼和身後人數決定能不能跟。',
  transfer:'你在 HJ 先跟了 JJ，前位也棄牌。如果實戰大盲拿 TT 一定放棄，還能照原解把 1.75bb 當作跟注的優勢嗎？',
  resolution:'不能。只改 TT，單挑權益就會少約 5.31 個百分點。還得看大盲有沒有多推別的牌，CO 面對你跟進以後怎麼做，才知道這次跟注值多少。'
};

const lastSeats=[firstEnd,blindEnd,lateEnd];
const threePushers=read=>threeSeats((id,i)=>read(versus(id,'AQo','RAI'),i));
const atCo=read=>lastSeats.map((id,i)=>[seats[i],read(id)]);
const lastQueen={
  id:'squeeze-quarter-last-queen',focus:'AQo',holding:'AsQd',
  title:'CO 拿 AQo 加到 7.1bb，哪一家推回來最難決定？',
  tags:[...tags,'BTN','HJ','AQo','跟注全下'],
  nodeIds:[blindEnd,blindBig,blindOpen,blindFlat,co,...afterCo,firstEnd,lateEnd],
  focusByNode:{[afterCo[0]]:'AQs',[afterCo[1]]:'KQs',[afterCo[2]]:'TT'},
  intro:'每人 25bb，UTG+1 開到 2.1bb，HJ 跟注。你在 CO 拿 A♠️Q🔷 加到 7.1bb。BTN 棄牌，小盲推到 25bb。大盲、UTG+1 和 HJ 都棄牌，底池有 38.3bb，你還差 17.9bb。',
  question:'你知道小盲會推 A5s 和 KQs。兩手都被你壓制，合起來夠讓你跟注嗎？換成小盲棄牌、大盲推，你要再跟的金額會變嗎？',
  feedback:'兩次都要補 17.9bb。跟小盲的全下比棄牌少賺 0.102bb，跟大盲的全下只差 0.02bb。要看清楚這點差距，先扣掉自己的 A 和 Q，再數還有幾組 A5s、KQs 和 AK。',
  sections:[
    {title:'先回到 2.1bb 那一步，為什麼比較不到 AQs？',paragraphs:[
      '你拿 AQo 有十二種配法。遇到 UTG+1 開池和 HJ 平跟，約 52% 直接推，另 48% 加到 7.1bb。後一種才會走到現在。十二乘上 48%，就是輪回你時還有的 5.76 組。',
      '這兩種加注只差 0.001bb，別用這麼小的差距判斷哪一種一定比較好。換成 AQs，四組都直接推了。所以兩種 AQ 裡，只有 AQo 會在這裡決定要不要再跟。'
    ],chart:chart('CO 面對開池和一個平跟，拿哪些牌加到 7.1bb？',()=>
      ['AKo','AQo','AJo','AQs'].map(h=>[h,round(combinations(co,'R7.1',[h]))]),
      '只看這四種起手牌。AQo 和 AJo 各有 5.76 組走到這裡，AKo 卻只有 0.48 組。','raise',' 組')},
    {title:'小盲推到 25bb，前面三家拿 AQo 都怎麼做？',paragraphs:[
      '大盲第一個要決定，還得再跟 24bb。AQo 跟注少賺 8.031bb。就算換成 AKo，跟注也要少賺 1.386bb。大盲會拿 QQ 以上和幾乎所有 AKs 跟注，合計約 21.98 組。',
      '大盲棄牌才回到 UTG+1，他拿 AQo 再跟 22.9bb 要少賺 7.055bb。他也棄牌，換 HJ 拿原本先平跟的 4.512 組 AQo，跟注仍少賺 6.672bb。最後才是你。你比他們少補至少 5bb，跟了就攤牌。'
    ],chart:chart('依序棄牌到這四家，AQo 跟小盲的全下比棄牌多賺多少？',()=>
      bySeat(fromSmall,id=>called(id,'AQo')),
      '大盲、UTG+1、HJ 三家拿 AQo 都棄牌。只有 CO 的跟注接近打平。','call','bb')},
    {title:'你拿走一張 A，擋掉幾組 AK？',paragraphs:[
      '小盲的 AK 都推。你拿 A♠️，對手就少了這張 A 配四張 K 的四組。還有九組 AKo 和三組 AKs。你的 Q🔷 沒有再擋掉任何一組 AK。',
      '換看小盲的 AQs。黑桃的 A 和方塊的 Q 各拿走一種花色，只剩 A❤️Q❤️ 和 A☘️Q☘️。你擋掉了一半和自己點數一樣的 AQs，卻只擋掉四分之一會壓制你的 AK。'
    ],chart:chart('你拿 AQo，小盲還能推幾組這些牌？',()=>
      ['AA','QQ','AKo','AKs','AQs','KK'].map(h=>[h,round(combinations(afterCo[1],'RAI',[h],'AQo'))]),
      '你也擋掉了三組 AA 和三組 QQ。KK 一組沒少。這裡只扣你手上的牌，還沒用先前的棄牌推測誰拿走了哪兩張。','jam',' 組')},
    {title:'那兩手被你壓制的同花牌，各有幾組？',paragraphs:[
      'A♠️ 讓小盲的 A5s 剩三種花色，Q🔷 讓 KQs 也剩三種。小盲拿 A5s 推 32%，KQs 推 35.5%，所以真正推進來的只約有 0.96 組和 1.065 組。合計約兩組，對照剛才十二組 AK。',
      '若小盲棄牌，改成大盲推，A5s 加 KQs 約有 1.845 組，反而比小盲少。真正多出來的是 TT，從 2.64 組變成六組。'
    ],chart:chart('只換推牌的位置，扣掉 CO 的 AQo 後還有幾組？',()=>
      ['A5s','KQs','TT'].flatMap(h=>threeSeats(id=>round(combinations(id,'RAI',[h],'AQo'))).map(([s,v])=>[h+' · '+s,v])),
      'BTN 拿 KQs 和 TT 都棄牌，A5s 也只剩約 0.045 組會推。前面三組 AKs 和九組 AKo 卻一組都沒變。','jam',' 組')},
    {title:'十二組 AK 都還在，怎麼會變得比較少見？',paragraphs:[
      '假設 BTN 推，其他人都棄牌到你。扣掉你的 AQo，BTN 約有 32.045 組牌會推。十二組 AK 占了約 37.45%。對上 AKo，你估計只有 25.51% 權益，對上 AKs 更只有 24.49%。',
      '換成小盲推，分母增到約 36.665 組，遇到 AK 的比例降到 32.73%。大盲推時分母約 39.845 組，AK 的占比又降到 30.12%。大盲多推的 TT 雖然暫時領先你，但你有兩張高牌，對上它估計能分到 42.99%。'
    ],chart:chart('你拿 AQo，只看推牌者會推的牌，AK 合計占多少？',()=>
      threePushers(g=>shareOf(g,['AKo','AKs'])),
      '分母是扣掉 AQo 以後，該位置全部會推的組數。TT 能幫忙拉高你的權益，因為它比這整批牌更好對付。')},
    {title:'怎麼分辨 TT 和同花牌各有多少幫助？',paragraphs:[
      '拿 AQo 對小盲所有會推的牌，單挑權益估計約 32.49%。對手拿 KQs，你約有 70.48%，拿 A5s 也有約 67.98%。試著只拿掉這兩手，再算一次，整體就降到 30.34%。',
      '放回這兩手，只拿掉 TT，則降到 31.67%。對小盲，同花牌的影響更大。對大盲，原本是 33.18%，只拿走兩種同花牌剩 31.45%，只拿走 TT 剩 31.44%。這回兩種改法的影響相近。'
    ],chart:chart('改推牌者的一部分手牌，重算 CO 拿 AQo 單挑的權益',()=>
      [['原本',[]],['少 A5s、KQs',lateHands],['少 TT',['TT']]].flatMap(([label,omit])=>
        threePushers(g=>equityWithout(g,omit)).map(([s,v])=>[label+' · '+s,v])),
      '每種手牌對戰抽樣 25 萬次，平分時算一半。每次只移除一批牌，沒讓其他人跟著改打法，兩次降幅不能直接相加。')},
    {title:'單挑試算超過門檻，為什麼還是棄得多？',paragraphs:[
      '小盲推，跟完有 56.2bb，打平要分到約 31.85%。如果直接用剛才的 32.49%，會算出跟注約賺 0.36bb。可是原解顯示跟注比棄牌少賺 0.102bb。這裡已經確定單挑，不能再說是怕後面有人跟進。',
      '剛才只扣自己的牌，其他人棄掉的牌也可能改變對手和公共牌的分布。再加上抽樣、頻率取整和原解收斂的誤差，不能把相差的 0.46bb 算給單一原因。判斷這一桌先回到跟棄的 EV。',
      '最後行動的人知道底池有多大。用要跟的 17.9bb 加上跟注相對棄牌的損益，再除以最後底池。對小盲推，(17.9 − 0.102) ÷ 56.2，約分回 31.67%，比打平少約 0.18 個百分點。'
    ],chart:chart('CO 拿 AQo，打平需要多少？按跟棄的 EV 差換算又有多少？',()=>[
      ...atCo(id=>percent(17.9/(nodes[id].pot+17.9))).map(([s,v])=>[s+' · 打平',v]),
      ...atCo(id=>percent((17.9+called(id,'AQo'))/(nodes[id].pot+17.9))).map(([s,v])=>[s+' · 原解',v])
    ],'對大盲推，打平約需 32.14%，換算約有 32.10%。這裡的 0.04 是百分點，和跟注少賺的 0.02bb 單位不同。')},
    {title:'跟注少賺 0.02bb，為什麼還有 22.5% 會跟？',paragraphs:[
      '輪回 CO 時，拿 AQo 面對大盲推，原解有 22.5% 跟注。先前加到 7.1bb 的 5.76 組，乘上 22.5%，約有 1.296 組跟。若從十二組 AQo 一開始看，配合這兩次選擇的比例是 48% 乘上 22.5%，也就是 10.8%。',
      '面對小盲推，這裡約 12.92% 跟注。兩桌都有跟有棄，EV 又不完全相同。可能有收斂誤差，實戰可以先記成兩盲推都接近打平，對 BTN 推就明顯該棄。'
    ],chart:chart('只看 CO 先加到 7.1bb 的 AQo，對不同全下有幾組跟注？',()=>
      atCo(id=>round(combinations(id,'C',['AQo']))),
      '每列從同樣的 5.76 組開始算。10.8% 是固定其他人走大盲推這條線後，CO 自己兩次選擇的比例，沒有乘上這條線發生的機會。','call',' 組')},
    {title:'如果對手拿 A5s、KQs 也推，AJo 也該跟嗎？',paragraphs:[
      'CO 拿 AJo 也有 5.76 組先加到 7.1bb。遇到小盲推，現在跟注要少賺 2.199bb。你原本拿 AQo，和 KQs 都中一對 Q 時，還有 A 踢腳。拿 AJo 卻沒有這個優勢。兩手單挑 KQs 的權益估計分別是 70.48% 和 56.18%。',
      '反過來，AKo 雖然只有 0.48 組走到這裡，跟小盲的全下卻多賺 6.523bb。對手最常推的兩張高牌正是 AK。從被壓制變到同樣的點數，差距遠大於把推牌者從小盲換成大盲。'
    ],chart:chart('換 CO 的第二張牌，跟注全下比棄牌多賺多少？',()=>
      ['AKo','AQo','AJo'].flatMap(h=>atCo(id=>called(id,h)).map(([s,v])=>[h+' · '+s,v])),
      '三手都是不同花色的 A 搭一張高牌。對兩盲的全下，只有 AQo 接近打平。','call','bb')},
  ],
  rule:'最後行動時，先算自己再跟多少就能攤牌。遇到接近打平的牌，把對手願推的口袋對和被你壓制的牌分開數，再看哪一批最能改變權益。',
  transfer:'實戰若知道大盲從不拿 A5s 或 KQs 推，但六組 TT 都推。只改這兩手同花牌，你會更想跟 AQo 嗎？',
  resolution:'更想棄牌。單挑試算從 33.18% 降到 31.45%，已低於打平需要的 32.14%。這能指出方向，實際差多少還取決於他有沒有改拿其他牌推。'
};

export const quarterRepush=[tenBlock,threeFolds,queenTen,overcallJacks(tags),fiveQueen,buttonAce,flatJacks,lastQueen];
