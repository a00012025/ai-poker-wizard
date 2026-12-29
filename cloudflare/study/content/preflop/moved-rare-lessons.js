import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {openFolds} from '../../preflop-joint.js';
import {equityWithout,percent,shareOf} from '../core/defence-ranges.js';
import {
  call,deal,hurdle,labelled,opening,paired,perMillion,price,range,rows,shove,
} from './moved-big-evidence.js';

const round=(value,digits=4)=>+value.toFixed(digits);
const replies=(table,seat,seats,action='RAI')=>seats.split(' ').map(p=>'ft-'+table+'-'+seat+'-'+p+'-'+action);
const [earlyLJ,earlyHJ,earlyCO,earlyBTN]=replies(7965,'UTG+1','LJ HJ CO BTN');
const [nextHJ,nextCO,nextBTN]=replies(7965,'LJ','HJ CO BTN');
const [first8,first29,first26,first32,first14]=replies(7992,'UTG','UTG+1 LJ HJ CO BTN');
const [later32,later14]=replies(7992,'HJ','CO BTN');
const five=replies(8051,'UTG','UTG+1 LJ HJ CO BTN');
const [button,small,big]=replies(8129,'CO','BTN SB BB','R26');

const tags=['非盲位','跟注全下','open jam','低頻'];
const label=['UTG+1 推 18','LJ 推 22'];
const mass=(id,h,k)=>round(range(id,h).kept.find(r=>r.name===k)?.w??0);
const share=(id,h)=>percent(range(id,h).eq);
const against=(id,h,k)=>percent(range(id,h).kept.find(r=>r.name===k).eq);
const inJam=(id,h,ks)=>shareOf(range(id,h),ks);
const callRate=(id,h)=>rate(id,'C',h);
const pushRate=(id,h)=>rate(id,shove(id),h);
const pushOverCall=(id,h)=>gap(id,h,shove(id),'C');
const size=id=>shove(id)==='RAI'?nodes[id].depth:Number(shove(id).slice(1));
const dual=(id,h,k,name=h)=>[[name+' 全部',share(id,h)],[name+' 拿掉 '+k,equityWithout(range(id,h),[k])]];
const mixed=(id,h)=>[[h+' 跟',callRate(id,h)],[h+' 推',pushRate(id,h)]];
const mixedColors=['call','jam','call','jam'];

const cutoff=[earlyCO,nextCO];
const shortCall={
  id:'moved-rare-short-call',title:'只剩 4bb，CO 拿 A8o 面對 18bb 只跟約 2%，面對 22bb 卻幾乎每次都跟？',
  ...deal('As8d',cutoff,[...tags,'均碼 20bb','CO','4bb','A8o','A7o','主池','邊池'],
    {[opening(earlyCO)]:'AQo',[opening(nextCO)]:'JTs'}),
  focus:'A8o',
  intro:'均碼 20bb 的八人桌。你在 CO 只有 4bb，拿 A♠️8🔷。UTG 棄牌，UTG+1 直接推 18bb，LJ 和 HJ 都棄牌。底池已經 20.5bb。你身後的 BTN、小盲和大盲分別有 12、14、16bb。',
  question:'你還要考慮跟注嗎？換成 UTG+1 棄牌，LJ 直接推 22bb，HJ 棄牌，現在跟注比較便宜嗎？',
  feedback:'兩次都只要 4bb，若後面三家都棄牌，能贏的底池也一樣大。原解對 UTG+1 只跟約 2%，對 LJ 卻跟了九成九以上。先看這兩個全下本身多罕見，再決定該相信哪一部分。',
  sections:[
    {title:'最容易記錯的數字，是這兩個跟注率',paragraphs:[
      '假設有一百萬次前面都棄到 UTG+1，他大約只推 35 次。同樣看一百萬次棄到 LJ，他大約只推 98 次。兩人通常都把願意玩的牌開到 2bb。',
      '現在把這些全下單獨挑出來。你在 CO 拿到 A8o，原解面對 UTG+1 有 1.57% 跟注，面對 LJ 有 99.93% 跟注。這兩個全下很少出現，後續的混合頻率可能有收斂誤差。先拿它練習算價格。'
    ],chart:chart('前面都棄牌，每百萬次輪到開池，這位玩家直接全下幾次？',
      labelled(cutoff,label,perMillion),
      '兩列的分母都是輪到這一位先開池的次數。若還要求輪到 CO 決定，剛好又拿到 A8o，次數會更少。','jam',' 次')},
    {title:'放在桌上的 20.5bb，有多少會退回去？',paragraphs:[
      'UTG+1 已經放了 18bb。先假設你跟，後面三家都棄。他能跟你打的只有 4bb，剩下 14bb 退回。換成 LJ 推 22bb，退回的變成 18bb。',
      '兩家各放 4bb，加上盲注和前注的 2.5bb，單挑都是 10.5bb。你要分到約 38.10% 才打平。若拿 4bb 直接除以桌上 20.5bb 加上自己的 4bb，會算出約 16%，低估了跟注需要的權益。'
    ],chart:chart('CO 跟 4bb，身後三家全棄，推的人收回多少沒人跟到的籌碼？',
      labelled(cutoff,label,id=>price(id).refund),
      '跟注成本固定為 4bb。推得比較多的那一家，單挑時拿回的籌碼也比較多。',null,'bb')},
    {title:'對手有多常拿著壓住你的 AQo？',paragraphs:[
      'UTG+1 拿 AQo 約 0.16% 推。你手裡有 A♠️，原來十二組 AQo 剩九組。九乘上 0.16%，得到 0.0144 組。這個數字小，會推的其他牌也少。扣掉你兩張牌，全部只剩約 0.0376 組，AQo 就占了約 38%。',
      'LJ 的 AQo 有 0.0333 組，比 UTG+1 多。可是他還會推較多 JTs 和 77。全部加起來約 0.1151 組，AQo 的比例反而不到 29%。'
    ],chart:chart('固定 CO 拿 A♠️8🔷，兩位開池者推的牌各剩幾組？',
      paired(cutoff,label,['AQo','JTs','88'],(id,h)=>mass(id,'A8o',h)),
      '先按開池者自己的全下頻率折算組數，只扣掉你的兩張牌。這些細小的數字會受原解公布的小數位影響。','jam',' 組')},
    {title:'把手上的 8 換成 7，對 77 和 88 有什麼差別？',paragraphs:[
      '假設 LJ 拿 7❤️7☘️，翻牌 8♠️4🔷2☘️。你拿 A♠️8🔷 已經反超。若你拿 A♠️7🔷，翻牌真的來了 7♠️4🔷2☘️，他也同時中了三條。',
      '你拿 8，六組 77 都還在。你拿 7，他只剩三組 77，可是一旦碰上，估計只能分到約 30%，比原來少約 13%。再把他的底牌換成 88，兩手都只剩 A 這張高牌能靠中一對反超 88。'
    ],chart:chart('LJ 直接推 22bb，CO 的踢腳是 7 或 8，對上這兩種對子各有多少權益？',()=>
      ['77','88'].flatMap(k=>['A7o','A8o'].map(h=>[h+' 對 '+k,against(nextCO,h,k)])),
      '兩家起手牌固定種類後，按合法花色估計可以分到的底池份額。兩手翻前都落後，補到踢腳時的結果卻不同。')},
    {title:'若他拿 JTs 都只開到 2bb 呢？',paragraphs:[
      '先只算兩家底牌，按對手全下的組數加權。A8o 對 UTG+1 約有 40.08%，對 LJ 約有 42.13%，看起來都超過單挑需要的 38.10%。',
      '現在讓兩位對手拿 JTs 都開到 2bb，其他打法照舊。你對 JTs 原本約有 53% 權益，少了這一手，對 UTG+1 只剩約 37.34%，對 LJ 則還有約 38.53%。'
    ],chart:chart('CO 拿 A8o，只看兩家，拿掉 JTs 後還夠跟嗎？',()=>
      cutoff.flatMap((id,i)=>dual(id,'A8o','JTs',label[i])),
      '每次都除以這次還會推的組數。這個假設只改 JTs，忽略其他玩家已經棄牌或接下來會跟注的可能。')},
    {title:'回到原解，差距有多大？',paragraphs:[
      '用原來的全下範圍，對 UTG+1 跟注反而比棄牌少約 0.038bb。對 LJ 跟注多約 0.107bb。換成 A7o，對 LJ 的好處只剩 0.009bb 左右。A9o 則兩次跟注都比棄牌好。',
      '剛才只算兩家，假設身後都棄。原解裡後面三家還能跟注，而且前面已經有人棄牌。再加上這兩次全下都極少出現，無法從這個差距單獨算出身後三家讓你少賺多少。'
    ],chart:chart('大盲還沒行動，CO 跟注 4bb 比棄牌多拿多少？',
      paired(cutoff,label,['A8o','A7o','A9o'],call),
      '這張圖用原解的 Chip EV。A7o 面對 LJ 雖有約 79% 跟注，兩個選項的差距卻不到 0.01bb。',null,'bb')},
    {title:'BTN 也跟 12bb，你能多贏 12bb 嗎？',paragraphs:[
      '假設 LJ 推 22bb，你跟 4bb，BTN 也跟了 12bb，兩盲棄牌。主池變成三人各出 4bb，加上 2.5bb，共 14.5bb。你最多能分到這一池。',
      'LJ 和 BTN 又各多放 8bb，兩人另外爭 16bb 的邊池。LJ 還有 10bb 沒人跟，退回去。試著把 BTN 改成棄牌，再看看主池和退回的籌碼各差多少。'
    ],potStudy:{id:opening(nextCO),calls:['CO','BTN']}},
  ],
  transfer:'LJ 還是推 22bb。你跟 4bb，BTN 棄牌，這次只剩小盲跟到 14bb。主池和上一題一樣嗎？',
  resolution:'這次主池是 14bb。三人各放 4bb，另有 1bb 前注和大盲棄掉的 1bb。小盲本來那 0.5bb 已經算進他自己的 4bb。另有 20bb 邊池，LJ 收回 8bb。',
  rule:'你是最短碼，先扣掉超過自己籌碼的部分。若另一家也跟，只算他放進主池的部分，還要記得他原本的盲注。',
};

const btns=[earlyBTN,nextBTN],kings=['KTs','KQo'];
const buttonTen={
  id:'moved-rare-button-ten',title:'對手少推 KJs，為什麼 BTN 的 KTs 變好跟，KQo 卻變難跟？',
  ...deal('KsTs',btns,[...tags,'均碼 20bb','BTN','12bb','KTs','KQo','KJs'],
    {[opening(earlyBTN)]:'KJs',[opening(nextBTN)]:'JTs'}),
  focus:'KTs',
  intro:'你在 BTN 有 12bb，拿 K♠️T♠️。UTG 棄牌，UTG+1 直接推 18bb，LJ、HJ 和 CO 都棄牌。現在底池 20.5bb，身後還有 14bb 的小盲和 16bb 的大盲。兩盲都能讓你出局。',
  question:'換成 UTG+1 棄牌，LJ 直接推 22bb，一樣棄到你。KTs 有變得比較想跟嗎？如果拿 K♠️Q🔷，你會做一樣的調整嗎？',
  feedback:'KTs 的跟注率從 0.2% 升到約一半，KQo 卻從約 23% 降到約 7%。但你若先看跟注 EV，兩手在兩個位置面前跟注都比棄牌差。為什麼還值得拆開來看？',
  sections:[
    {title:'踢腳大的那手也有可能比較怕這次全下',paragraphs:[
      'UTG+1 和 LJ 每百萬次輪到開池，分別只推約 35 和 98 次。你拿 KTs 遇到 UTG+1，幾乎都是棄牌。對 LJ 的 22bb，原解卻有 50.22% 跟注。',
      '這些低頻情境可能有收斂誤差。先別照著這一半去跟，試著指出兩次到底遇到了哪些不同的牌。'
    ],chart:chart('BTN 只剩 12bb，遇到兩位對手直接推，各有多常跟注？',
      paired(btns,label,kings,callRate),
      '假設兩盲都棄牌，推的人多放的部分退回，兩次你都補 12bb 爭 26.5bb。單挑打平都要約 45.28%。','call')},
    {title:'對你最重要的兩手同花牌，哪一手占得多？',paragraphs:[
      '固定你拿 K♠️T♠️。對手的 KJs 少一組黑桃，JTs 也少一組黑桃。UTG+1 拿 KJs 約 0.26% 推，拿 JTs 約 0.17% 推。三組各乘上這兩個比例，剩 0.0078 和 0.0051 組。',
      '折算成占全部推牌的比例，KJs 約 19%，JTs 約 12%。LJ 則相反，KJs 約 11%，JTs 約 19%。你從比較常碰上更大的同花 K，變成比較常遇到和你一樣拿 T 的對手。'
    ],chart:chart('手裡有 K♠️T♠️，對方推的牌中 KJs 和 JTs 各占多少？',
      paired(btns,label,['KJs','JTs'],(id,h)=>inJam(id,'KTs',[h])),
      '先只扣掉你的牌。UTG+1 剩約 0.0415 組全下，LJ 剩約 0.1158 組，兩邊用各自的組數當分母。')},
    {title:'翻牌中 K，和翻牌中 T',paragraphs:[
      '對手拿 K❤️J❤️，翻牌 K☘️6♠️2♠️。你有頂對和同花聽牌，卻輸給他的 J 踢腳。換成 K♠️Q🔷，雖然少了同花聽牌，現在已經領先。',
      '如果他拿 J❤️T❤️，翻牌 T🔷6♠️2♠️，K♠️T♠️ 變成大踢腳的頂對，K♠️Q🔷 卻連一對都沒有。從翻前算，KTs 對 JTs 約能拿七成，碰到 KJs 只剩約三成。'
    ],chart:chart('BTN 的 KTs 和 KQo 各自對上這三手牌，可以分到多少底池？',()=>
      ['KJs','JTs','AQo'].flatMap(k=>kings.map(h=>[h+' 對 '+k,against(earlyBTN,h,k)])),
      '只看兩家，按起手牌對戰表估計。遇到 AQo，KQo 只中一對 Q 時，對手也有一對 Q，踢腳還是 A。')},
    {title:'把 UTG+1 的 KJs 全部改成開到 2bb',paragraphs:[
      '假設 UTG+1 只改 KJs，其餘照舊。BTN 拿 KTs 面對全下，估計權益從約 44.07% 升到 47.30%。換成 KQo，少了原本被你壓住的 KJs，估計權益從約 45.57% 掉到 39.39%。',
      '這兩手面對同一個改變，恰好各跨過一次單挑的打平點，方向還相反。只問他整體推得多不多，很容易漏掉這種差別。'
    ],chart:chart('UTG+1 不再推 KJs，BTN 拿哪手變得更容易跟？',
      ()=>kings.flatMap(h=>dual(earlyBTN,h,'KJs')),
      '兩盲先當作都棄牌，也不計入已經棄牌的人透露的資訊。每次都按當下還會推的牌重新加權。')},
    {title:'輪到 LJ，只把 JTs 留給小尺寸',paragraphs:[
      '現在把對手換成 LJ。若他原本會推的 JTs 都開到 2bb，你在 BTN 面對他的全下，兩手都會掉到約 41% 或更低。',
      'KQo 裡沒有 T 也沒有 J，所以對手四組 JTs 都有機會拿到。KTs 只留下三組。即使 KQo 對 JTs 沒有 KTs 那麼有利，拿掉對手的 JTs 仍然會讓 KQo 少掉 5% 以上。'
    ],chart:chart('LJ 只改 JTs，BTN 跟 12bb 的單挑權益會變多少？',
      ()=>kings.flatMap(h=>dual(nextBTN,h,'JTs')),
      'LJ 推的牌中，JTs 對 KTs 占約 19%，對 KQo 卻占約 27%。改自己的底牌時，也要重算對方各手牌的比例。')},
    {title:'哪一手才比較值得拿來跟？',paragraphs:[
      '回到原解。對 UTG+1 拿 KTs 跟注少約 0.56bb。對 LJ 同一手跟注只少約 0.018bb，差距縮小很多，仍然略低於棄牌。KQo 兩次跟注也都少了約 0.04 到 0.06bb。',
      '換成 KJs，對手拿 JTs 你還是有踢腳優勢，遇到 KJs 則兩人平均分一半。這手在原解裡兩次都跟了九成以上，跟注多約 0.27 和 0.33bb。'
    ],chart:chart('身後兩盲還能行動，BTN 跟注 12bb 比棄牌多拿多少？',
      paired(btns,label,[...kings,'KJs'],call),
      '只看兩家底牌和原解的跟注 EV 有落差。實際還有兩盲、前面的棄牌和低頻全下的精度限制，無法把落差全算到其中一項。',null,'bb')},
  ],
  transfer:'LJ 推 22bb，對手只把 KJs 改成開到 2bb。你拿 KQo，單挑權益原本約 46.41%。改完還值得跟 12bb 嗎？',
  resolution:'估計只剩 43.41%，低於約 45.28% 的單挑門檻。換成 KTs 卻從約 45.99% 升到 47.93%。改動同一手牌，結果又是兩個方向。',
  rule:'找出和你共用一個點數的牌，再算中同一對時誰會輸在踢腳。最後回到手上這一桌的原解，別把單挑試算直接當成兩盲還沒行動時的跟注 EV。',
};

const high=[earlyHJ,nextHJ],over=['99','TT','AA','AKo'];
const lastFour={
  id:'moved-rare-last-four',title:'LJ 多推這 4bb，身後五家有誰能跟到？',
  ...deal('9s9d',[earlyLJ,...high],[...tags,'均碼 20bb','LJ','HJ','18bb','22bb','50bb','99','AA','隔離加注'],
    {[opening(earlyLJ)]:'AQo',[earlyHJ]:'ATs',[nextHJ]:'ATs'}),
  focus:'99',
  intro:'你在 LJ 有 22bb，拿 9♠️9🔷。UTG 棄牌，UTG+1 直接推 18bb，底池 20.5bb。你後面依序是 HJ 50bb、CO 4bb、BTN 12bb、小盲 14bb 和大盲 16bb。',
  question:'你可以跟 18bb，留下 4bb，也可以現在推完。推到 22bb，哪一家要多放籌碼才能跟？',
  feedback:'只有 HJ。他一棄，其他四家連 18bb 都跟不滿。先算這 4bb 什麼時候真的有風險，再來比較原解為什麼看起來特別喜歡拿 99 推。',
  sections:[
    {title:'99 幾乎都推，AA 幾乎都跟',paragraphs:[
      'UTG+1 這一推，在每百萬次輪到他先開池時，大約只出現 35 次。碰到這個動作，原解拿 99 超過 96% 推，拿 AA 卻超過 95% 選擇跟注。',
      '如果你把這當成「口袋對越大就越想平跟」，光看 TT 和 AA 還猜得中。先保留這個想法，稍後拿另一手口袋對檢查。'
    ],chart:chart('UTG+1 推 18bb，LJ 各有多常再推到 22bb？',
      rows(over,h=>pushRate(earlyLJ,h)),
      '這四手原解都不棄。圖裡是推的比例，剩下全部跟注。','jam')},
    {title:'先讓 HJ 跟到 22bb，後面四家都棄',paragraphs:[
      '主池是三家各放 18bb，加上 2.5bb，合計 56.5bb。多出來的 4bb，只有你和 HJ 各放一份，形成 8bb 的邊池。UTG+1 就算拿走主池，也拿不到這 8bb。',
      '把 HJ 改成棄牌。你多推的 4bb 全退回來。試試讓後面四家全部跟注，總底池會變大，這 4bb 仍會退回，因為他們每一位都比 UTG+1 短。'
    ],potStudy:{id:earlyLJ,calls:['HJ']}},
    {title:'如果把 99 改成平跟，少賺多少？',paragraphs:[
      '原解 99 推比跟多約 0.033bb。TT 則是跟注比推多約 0.013bb。到了 AA，推比跟只少約 0.005bb。即使原解很少拿 AA 推，偶爾推一次的代價也不大。',
      '跟注保留了 HJ 只放 18bb 的選擇。他還能再加注，你也可能要決定剩下 4bb 怎麼打。這裡的 EV 已經包含後面可能發生的事。這麼低頻的開池，全下和平跟間的微小落差也可能受收斂誤差影響。',
      '88 約 39% 推，99 則約 97% 推。偏偏拿 88 推和平跟只差約 0.004bb。若按對子大小排出哪手更值得平跟，碰到這兩手就已經不準了。'
    ],chart:chart('LJ 直接推到 22bb，比先跟 18bb 多多少 EV？',
      rows(over,h=>pushOverCall(earlyLJ,h)),
      '正值是推的 EV 較高，負值是平跟較高。AA 雖然大多平跟，兩個選項的 EV 卻是這四手中最接近的。',null,'bb')},
    {title:'假設 HJ 也拿 AQ，99 希望他留下嗎？',paragraphs:[
      '先看你和 UTG+1 單挑。你拿 9♠️9🔷，UTG+1 可以拿十二組 AQo，約占他推牌的 43%。對上 AQo，你用 99 估計能分到略多於半個底池。拿 AA，對方的 AQo 從十二組減為六組，遇到後卻是你大幅領先。',
      '若 UTG+1 拿 A❤️Q☘️，HJ 也拿 AQ，別急著把它當成又多兩張高牌要躲。假設 HJ 拿 A♠️Q🔷，兩家合計占去四張 A 或 Q，牌堆裡的 A 和 Q 都只剩兩張。翻牌 9❤️7🔷2☘️，你已經有三條，主池和邊池都暫時由你領先。',
      '這手攤牌練習先指定 HJ 願意跟你。三家的花色也會影響轉牌和河牌。下面的圖只算原來的單挑，不能靠這張圖決定 HJ 會不會跟。'
    ],chart:chart('先固定 UTG+1 拿哪一手，LJ 的 99 和 AA 單挑各有多少權益？',()=>
      ['AQo','KJs','88'].flatMap(k=>['99','AA'].map(h=>[h+' 對 '+k,against(earlyLJ,h,k)])),
      '按合法花色估計。對上 88，99 和 AA 都是大對子對小對子。遇到 AQo，兩手的差距就大了。')},
    {title:'輪到 HJ，怎麼少了推回去的選項？',paragraphs:[
      '這次你坐在 HJ。先讓 LJ 棄牌，現在輪到你面對 UTG+1 的 18bb。身後四個人最多只有 16bb。你有 50bb，卻只要選跟或棄，跟注就已經能讓後面四家全部打光。',
      '若 UTG+1 棄牌，改成 LJ 直接推 22bb，輪到你時仍然只有兩個選項。原解 HJ 拿 ATs 對 18bb 約 39% 跟，對 22bb 卻幾乎每次跟。換成 AJo，兩次大多棄牌。'
    ],chart:chart('HJ 有 50bb，對不同位置的全下，各手牌有多常跟注？',
      paired(high,label,['ATs','AJo','66'],callRate),
      '前兩列比較同花 AT，接著是不同花 AJ 和一對 6。每次都是前面的玩家已經棄到 HJ，沒有其他人跟進來。','call')},
    {title:'ATs 願意跟 22bb，因為價格便宜嗎？',paragraphs:[
      '假設身後全棄。跟 18bb 爭 38.5bb 要約 46.75%，跟 22bb 爭 46.5bb 卻要約 47.31%。第二次價格更高。你拿 ATs，對方的 JTs 在推牌裡從約 13% 增至約 21%。若兩家都中一對 T，你的 A 踢腳更大。對 JTs 估計有約 68% 權益。',
      '但 LJ 也多推了你怕的 AJo。只算兩家，ATs 對 UTG+1 約 47.73%，對 LJ 約 48.32%，兩次都只高過各自的門檻約 1%。回到原解，第一次跟注反而低於棄牌約 0.11bb，第二次高約 0.30bb。'
    ],chart:chart('身後四家還沒動，HJ 跟注比棄牌多拿多少？',
      paired(high,label,['ATs','AJo','66'],call),
      '單挑的起手牌對戰表漏了身後還能跟注的人和前面的棄牌，推牌比例本身也很小。JTs 能解釋一部分範圍差異，不能單獨解釋原解 EV。',null,'bb')},
  ],
  transfer:'回到 LJ 面對 18bb。比 99 小一級的 88，會比 99 更常推嗎？',
  resolution:'不會。88 約 39% 推，遠低於 99 的約 97%。拿 88 推比跟只少約 0.004bb。這麼接近的兩種打法，不值得照對子的大小硬排順序。',
  rule:'有效籌碼先看已經推的人，再看身後誰有能力多放。原解有一手特別常推時，先查它跟平跟的 EV 差，再判斷值不值得調整。',
};

const fourteen=[first14,later14],openerNames=['UTG 推 17','HJ 推 26'];
const fourPrices=[first8,first14,later14,later32],pricesFrom=['UTG+1 對 17','BTN 對 17','BTN 對 26','CO 對 26'];
const buttonJack={
  id:'moved-rare-button-jack',title:'BTN 有 14bb，遇到 26bb 的全下，KJs 比遇到 17bb 更想跟？',
  ...deal('KsJs',[later14,first14,later32,first8],[...tags,'均碼 20bb','BTN','14bb','KJs','A9s','AJo'],
    {[opening(first14)]:'KJs',[opening(later14)]:'AQo',[first8]:'AJo'}),
  focus:'KJs',
  intro:'你在 BTN 有 14bb，拿 K♠️J♠️。前三家棄牌，HJ 直接推 26bb，CO 棄牌。底池已經 28.5bb，身後小盲 23bb、大盲 11bb。',
  question:'如果改成 UTG 先推 17bb，一樣棄到你，你在哪一次比較想跟注？',
  feedback:'面對 17bb 原解只跟約 1%，對 26bb 卻幾乎每次跟。兩次單挑都只要跟剩下的 14bb。先挑出對方拿哪幾手牌時你特別想跟，再拿另一手牌檢查這個解釋夠不夠。',
  sections:[
    {title:'先看 26bb 這一推到底有多罕見',paragraphs:[
      '同一桌，UTG 每百萬次拿到牌，大約有 27 次先推 17bb。HJ 每百萬次看到前面三家都棄牌，只有約 8 次直接推。你更常看到的是 HJ 開到 2bb。',
      '即使 HJ 拿 AQo，原解仍有 99.95% 只開到 2bb。你遇到直接全下的時候，要算的是其餘那 0.05%。一點點四捨五入，就可能改變某一手牌占這批全下的比例。'
    ],chart:chart('各有一百萬次輪到自己先開池，UTG 和 HJ 直接全下幾次？',
      labelled(fourteen,openerNames,perMillion),
      '分母各從前面都棄牌算起。兩列都少於三十次，用來練習檢查例外，別照著這裡的混合比例去猜實戰對手。','jam',' 次')},
    {title:'先當作沒有人再跟，從四個座位算價格',paragraphs:[
      '你在 BTN，跟 14bb 之後，UTG 收回 3bb 或 HJ 收回 12bb。兩家連同盲注和前注都爭 30.5bb，打平需要約 45.90%。',
      '把自己移到 UTG+1，這個座位只有 8bb。遇到 UTG 推 17bb，若後面六人全棄，你跟 8bb 爭 18.5bb。再換到 CO，你有 32bb，面對 HJ 則要放足 26bb，單挑爭 54.5bb。'
    ],chart:chart('假設身後的人都棄牌，跟注各需要多少權益？',
      labelled(fourPrices,pricesFrom,hurdle),
      '中間兩列都是 BTN，前面是誰推不影響價格。兩端的籌碼和身後人數則都不同。')},
    {title:'你拿 KJs 時，對方還能拿哪些同花牌推？',paragraphs:[
      '扣掉你的兩張黑桃，HJ 還有三組 JTs 和三組 KTs 可以拿。用他極低的全下比例加權，這兩手只剩 0.0006 和 0.0003 組，加起來卻占了約 9%。',
      '若他拿 J❤️T❤️，翻牌 J🔷7☘️2♠️，你有大踢腳。換成 K❤️T❤️，翻牌 K🔷7☘️2♠️，你還是大踢腳。回到 UTG 的全下，這兩類牌在公布的範圍裡都沒有，反而常碰到另一手 KJs。'
    ],chart:chart('BTN 拿 K♠️J♠️，兩位對手各自的全下中，這三手同花牌各占多少？',
      paired(fourteen,openerNames,['JTs','KTs','KJs'],(id,h)=>inJam(id,'KJs',[h])),
      '只扣掉你的兩張牌。JTs 和 KTs 對上 KJs，都是 BTN 估計能分到將近七成底池的對局。')},
    {title:'這就能說明 HJ 的全下比較好跟嗎？',paragraphs:[
      '只算兩家，KJs 對 UTG 的全下估計約 43.68%，對 HJ 升到約 45.85%，剛好接近單挑的打平點。',
      '換成 A9s，方向卻反過來。你對 UTG 那批 KJs 估計能拿約 57%，對 AQo 只有約 31%。換成 HJ，不再看到 KJs，AQo 所占比例卻從約 47% 增至約 52%。'
    ],chart:chart('先不考慮兩盲和其他人的棄牌，BTN 這兩手各有多少單挑權益？',
      paired(fourteen,openerNames,['KJs','A9s'],share),
      'A9s 對 HJ 估計只剩約 39%。回到原解，這手的跟注 EV 卻從對 UTG 少約 0.80bb，變成對 HJ 多約 0.52bb。兩家底牌的簡化試算無法重現這個結果。')},
    {title:'還是那一手 KJs，改由 CO 決定',paragraphs:[
      'HJ 推 26bb 時，你在 CO 必須跟足 26bb，後面還有 BTN 和兩盲。跟了就能讓他們都打光，所以你也沒有更大的加注尺寸可以選。原解在 CO 拿 KJs 只跟約 16%。',
      '另一端，若在 UTG+1 以 8bb 跟 UTG 的 17bb，KJs 也差不多跟這麼多。這邊雖然便宜，還有六位沒行動，每一位都能跟足你的 8bb。'
    ],chart:chart('同樣拿 KJs，原解在這四種情況下各有多常跟？',
      labelled(fourPrices,pricesFrom,id=>callRate(id,'KJs')),
      '第一列和最後一列跟注率很接近。前者一跟就打光，後者跟完還有 6bb。','call')},
    {title:'這四個決定哪個最值得回頭檢查？',paragraphs:[
      '原解在 BTN 面對 UTG，KJs 跟注比棄牌少約 0.56bb。面對 HJ 則多約 0.63bb。方向跟剛才的單挑估計一致，差距卻比只看那兩手同花牌時大。',
      '另外兩個座位的 KJs 跟注都少不到 0.1bb。低頻下的收斂誤差、公布的推牌組數、其他人的棄牌和身後還有人能跟，都會影響比較。不能光看 99.54% 就認定實戰這裡絕不能棄。'
    ],chart:chart('三個座位拿 KJs，跟注比棄牌多多少 EV？',
      labelled(fourPrices,pricesFrom,id=>call(id,'KJs')),
      '原解給的是這個座位當下的跟注 EV。兩盲還能跟進來，不能用 EV 加上 14bb 再除以 30.5bb，當成已知的單挑權益。',null,'bb')},
    {title:'把 KJs 換成 AJo，還能照這四個比例跟嗎？',paragraphs:[
      'UTG+1 拿 AJo 面對 UTG，跟注比例升到約一半，跟注 EV 卻仍低於棄牌約 0.073bb。到了 BTN 面對 HJ，跟注有約 69%，只比棄牌多約 0.047bb。',
      '回到 CO，AJo 面對 HJ 有約 48% 跟注，每次跟卻少約 0.30bb。這一列尤其值得停下來。你手裡若只有「原解約一半會跟」這個資訊，還看不出按這個比例去跟可能要付出多少代價。'
    ],chart:chart('AJo 替下 KJs，四個座位跟注比棄牌多拿多少？',
      labelled(fourPrices,pricesFrom,id=>call(id,'AJo')),
      '若照著 CO 約 48% 的頻率隨機跟，其餘都棄，按這一列 EV 估算，每次遇到這個決定比全部棄少約 0.14bb。只有遇到決定之後才算這筆差額。',null,'bb')},
  ],
  transfer:'你在 BTN 看到 HJ 推 26bb，拿 66 原解跟注約多 0.69bb。換成 55 也能照跟嗎？',
  resolution:'55 的跟注只剩約 18%，跟注比棄牌少約 0.26bb。只按公布的 HJ 推牌估計，55 和 66 單挑都約 43%。這一級對子的落差，無法只用這份極少出現的推牌比例解釋。',
  rule:'跟注率、跟注 EV、按對方全下範圍估計的單挑權益，三個數字要分開。尤其前一步很少出現，若三者對不上，就保留差異，別把一次特殊的跟注寫成固定打法。',
};

const isolators=[first29,first26,first32],places=['LJ','HJ','CO'];
const bigAces=['AQo','AKo'];
const isolateCap={
  id:'moved-rare-isolate-cap',title:'CO 有 32bb，UTG 推 17bb，你最多能加到 23bb？',
  ...deal('AsQc',[first32,first29,first26],[...tags,'均碼 20bb','17bb','CO','HJ','LJ','AQo','AKo','主池','邊池'],
    {[opening(first32)]:'AQo'}),
  focus:'AQo',
  intro:'八人桌，UTG 推 17bb，UTG+1、LJ 和 HJ 棄牌。你在 CO 有 32bb，拿 A♠️Q☘️，底池 19.5bb。身後是 14bb 的 BTN、23bb 的小盲和 11bb 的大盲。',
  question:'你想讓身後三家都用全部籌碼來跟，要再放 32bb 嗎？如果只有 BTN 跟進來，你和 UTG 能打到多少？',
  feedback:'這桌推到 23bb 就夠了。只有小盲能讓你多放最後 6bb。把 UTG 同一次全下分別交給 LJ、HJ、CO 回應，三個位置的 AQo 很有意思，推得最多的那一家只比平跟多約 0.028bb。',
  sections:[
    {title:'為什麼最深的 CO 反而加得最少？',paragraphs:[
      '退回 UTG 剛推 17bb 的時候。8bb 的 UTG+1 棄牌，輪到 29bb 的 LJ。身後 CO 有 32bb，能跟足 29bb。若 LJ 棄牌，26bb 的 HJ 也要顧慮 CO，所以他推的是 26bb。',
      '等兩家都棄牌，CO 看向身後，最深的變成小盲 23bb。原解只列到 23bb，因為再推更多也沒有對手能跟，至少 9bb 會留在你手裡。'
    ],chart:chart('UTG 推 17bb，分別棄到這三個位置，原解可以再推到多少？',
      labelled(isolators,places,size),
      '三家先前都沒有投入盲注，平跟都是 17bb。這裡看的是直接把身後能跟的籌碼全部放進去。','jam','bb')},
    {title:'從 LJ 往後移，AQo 和 AKo 有沒有一起少推？',paragraphs:[
      '你在 HJ 拿 AQo，原解約 88% 再推，到了 CO 只剩約 14%。如果你認為隔離加注只是為了讓身後的人離場，現在少一個人，聽起來很合理。',
      '把 Q 換成 K 就遇到反例。AKo 在 HJ 只有約 24% 再推，到了 CO 卻有約 67% 推。同樣少一位沒行動的玩家，兩手牌的調整方向相反。'
    ],chart:chart('面對 UTG 全下，拿 AQo 和 AKo 有多常隔離加注？',
      paired(isolators,places,bigAces,pushRate),
      '每一家加到第一張圖裡自己的尺寸。沒有推的部分以跟注為主，其中 LJ 拿 AQo 還會棄約 4%。','jam')},
    {title:'推比平跟多賺多少？',paragraphs:[
      '這桌 UTG 每百萬次拿到牌，只有約 27 次直接推。對這麼少走到的情境，先檢查頻率差背後有多少 EV。拿 AQo，原解在 HJ 推比跟多約 0.028bb，到了 CO 推比跟少約 0.012bb。',
      'AKo 在這三個座位，推跟兩種打法之間的 EV 差都不到 0.014bb。拿 CO 來說，平跟比棄牌多約 5.83bb，決定繼續打比選對尺寸重要得多。'
    ],chart:chart('把平跟 17bb 當成基準，隔離加注多拿多少 EV？',
      paired(isolators,places,bigAces,pushOverCall),
      '低頻情境可能有收斂誤差。差距小的時候，先別從加注率倒推這手牌一定要趕走哪一位。',null,'bb')},
    {title:'你在 CO，UTG 最常推的那一手，剛好也是 AQo',paragraphs:[
      '你拿 A♠️Q☘️。扣掉自己的牌，UTG 還有七組不同花 AQ。若把 Q☘️ 換成 K☘️，對手的 AQo 就剩九組。按 UTG 的推牌頻率加權，AQo 約占兩種情況下的 41% 和 51%。',
      '碰到他的 AQo，你拿 AQo 平均分一半。換成 AKo，若翻牌 A🔷8❤️3♠️，你們都有頂對，K 踢腳能贏。起手牌對戰表估計 AKo 對 AQo 能拿到約 74%。這可以解釋兩手牌為什麼都不想棄，尤其 AKo 特別有利。'
    ],chart:chart('假設只和 UTG 攤牌，CO 兩手大 A 對上這幾手的權益',()=>
      ['AQo','KJs','88'].flatMap(k=>bigAces.map(h=>[h+' 對 '+k,against(first32,h,k)])),
      '若 UTG 拿 88，兩手都有兩張高牌，估計都約 45%。要看出 K 的價值，得先找對方有哪些 AQ。')},
    {title:'兩家都拿 AQ，哪一池能平分？',paragraphs:[
      '現在練習算分池。假設你推 23bb，BTN 和小盲跟，大盲棄。主池 58bb 是四人各放 14bb，另加前注和大盲。再往上到 17bb，三人爭 9bb。最後只有你和小盲爭 12bb。',
      '第一副牌，BTN 的 88 中三條拿走主池，小盲用 KK 拿走兩個邊池。換到第二副，把 8❤️ 換成 A🔷。你和 UTG 都拿 AQ，前兩池共 67bb 平分。最後 12bb 只有你和小盲有資格贏，你再用一對 A 拿走這一池。',
      '切到第三副牌，讓大盲也跟。他只放 11bb，四條 J 可以拿到最下面的 56bb。剩下三池各有 12、9 和 12bb，都由小盲的 KK 拿走。這裡先指定各家的牌和動作，沒有假設他們一定這樣跟。',
      '若只有 BTN 跟，UTG 已推 17bb，CO 仍要跟到 17bb。三家各出 14bb，加盲注和前注有 44.5bb，另有 UTG 跟 CO 各 3bb 的邊池。CO 收回 6bb，加上沒放的 9bb，最少留有 15bb。'
    ],potStudy:{id:first32,calls:['BTN','SB'],
      holdings:{UTG:'AhQd',CO:'AsQc',BTN:'8c8d',SB:'KhKs',BB:'JdJs'},
      boards:['8h7s4d3c2h','Ad7s4d3c2h','JhJc9s5h2d']}},
    {title:'如果你才是拿 88 的那個人',paragraphs:[
      '回到 UTG 推 17bb，前面都棄到你。拿 88，原解在 LJ 推比跟少約 0.12bb，換成 HJ 卻多約 0.08bb，到了 CO 又變成少約 0.02bb。',
      'LJ 和 HJ 身後都有 CO 能跟足。到了 CO，加到 23bb 之後，只有小盲能跟到最後。要找出多放的籌碼值不值得，還得問哪幾手牌會平跟 17bb，卻不願意繼續到你推的尺寸。光看這三個 EV 差還答不出那份名單。'
    ],chart:chart('拿 88 再推，比跟注 UTG 的 17bb 多拿多少 EV？',
      labelled(isolators,places,id=>pushOverCall(id,'88')),
      '三個位置的 88 都沒有棄牌。即使 LJ 的推牌率超過一半，原解 EV 仍是平跟較好。',null,'bb')},
  ],
  transfer:'你在 CO 推 23bb，只有 14bb 的 BTN 跟。你的 32bb 有多少不會輸掉？',
  resolution:'至少剩 15bb。UTG 推 17bb，仍有人能跟你打到 17bb。BTN 跟到 14bb，三人爭 44.5bb 主池，你和 UTG 再爭 6bb 邊池。你收回 6bb，加上原本沒放的 9bb。',
  rule:'先找身後最深的那一家，算自己最多會放多少。看見誰跟注後，重新按實際投入的籌碼分池，每到一層都要確認還有誰能贏。',
};

const seatNames=['UTG+1','LJ','HJ','CO','BTN'],[second,deep,,cut,btn]=five;
const largeSeat={
  id:'moved-rare-large-seat',title:'UTG 推 15bb，AJs 往後移一位，怎麼從幾乎不棄變成九成棄？',
  ...deal('AsJs',[deep,second,...five.slice(2)],[...tags,'均碼 30bb','15bb','UTG+1','LJ','AJs','KQs','邊池'],
    {[opening(deep)]:'AQo'}),
  focus:'AJs',
  intro:'UTG 只有 15bb，第一個動作就推。20bb 的 UTG+1 棄牌，底池 17.5bb。你在 LJ 拿 A♠️J♠️，有全桌最多的 50bb。後面依序是 HJ 35bb、CO 40bb、BTN 25bb、小盲 10bb 和大盲 45bb。',
  question:'如果你剛才坐在 UTG+1，只有 20bb，這手幾乎都會繼續打。現在坐到 LJ，後面還少一個人，會比較好打嗎？',
  feedback:'原解在 LJ 反而約 89% 棄牌。這裡不只換了位置。你願意跟 15bb，跟你現在把身後的人都推到全下，冒的風險已經很不一樣。',
  sections:[
    {title:'同樣是跟 15bb，若要隔離呢？',paragraphs:[
      'UTG 每百萬次拿到牌，大約只有 91 次先推。先讓前面的人一路棄到指定位置。從 UTG+1 到 BTN，這五個位置都要補 15bb 才能跟，若沒人跟進來，單挑都爭 32.5bb。',
      '但原解還有再推的選項。UTG+1 推 20bb，後面除了小盲，每一家都能跟足。到了 LJ，推到 45bb 就能讓後面所有人打光。只有大盲能跟滿，卻能讓你輸到只剩 5bb。'
    ],chart:chart('UTG 直接推 15bb，接下來五個座位各自能再推到多少？',
      labelled(five,seatNames,size),
      '每一列都假設中間沒有人跟注。碼量最多的 LJ 有 50bb，大盲卻只有 45bb，所以再多推也沒人跟得到。','jam','bb')},
    {title:'如果把平跟與再推都算進來',paragraphs:[
      'AJs 在 UTG+1 約有 59% 跟、38% 推。扣掉棄牌，一共約 96% 繼續打。到了 LJ，跟和推加起來卻只有約 11%。',
      '再往後看。HJ 約 85% 繼續，CO 約 96%，BTN 完全不棄。LJ 這個座位值得單獨看，尤其不要把五家合在一起，說 AJs 遇到 15bb 就該跟。'
    ],chart:chart('UTG 推 15bb，拿 AJs 跟注或再推，合計有多常繼續？',
      labelled(five,seatNames,id=>round(100-rate(id,'F','AJs'),2)),
      '每列先扣掉原解的棄牌比例。跟注和再推還有不同的價格，下一步分開看。')},
    {title:'只跟 15bb，有沒有比較好？',paragraphs:[
      '拿 AJs 在 UTG+1 平跟，比棄牌多約 0.37bb。到了 LJ，平跟低於棄牌約 0.23bb。改成推到 45bb，雖然比平跟多約 0.003bb，仍然低於棄牌約 0.22bb。',
      '所以這個位置的差距，不能只靠「再推會冒 45bb 風險」來解釋。平跟也有後續。你只放 15bb，若大盲再推，還要決定要不要跟餘下的 30bb。'
    ],chart:chart('五個位置只比較一件事，拿 AJs 平跟 15bb 比棄牌多多少？',
      labelled(five,seatNames,id=>call(id,'AJs')),
      '這是原解對平跟的估值，包含身後玩家接下來的動作。若已經棄到 BTN，平跟約多 0.68bb。',null,'bb')},
    {title:'UTG 推的牌，碰上哪幾手值得留下？',paragraphs:[
      '先不算任何棄牌資訊，只看 UTG 和你。AJs 對 KJs 和 JTs 都有踢腳優勢。你拿走 J♠️，各剩三組同花，乘上原解推牌比例後，加起來還占 UTG 全下的約 32%。',
      '反過來看，對你不利的 AQo 也占約 31%。全部加權，AJs 估計能分到約 49.79%。KQs 約有 48.33%。兩手都高於 15bb 除以 32.5bb 的單挑門檻 46.15%。'
    ],chart:chart('先假設只和 UTG 攤牌，AJs 和 KQs 對這批全下各有多少權益？',
      rows(['AJs','KQs'],h=>share(deep,h)),
      '移動位置時刻意固定 UTG 的推牌範圍，忽略所有其他玩家的牌。因此算出的兩個比例到任何一席都一樣。')},
    {title:'若只有大盲跟到最後，邊池會比主池大嗎？',paragraphs:[
      '假設你再推到 45bb，只有大盲跟。三人各出 15bb，再加小盲的 0.5bb 和前注，主池 46.5bb。你和大盲各有另外 30bb，形成 60bb 的邊池。這一池反而更大。',
      '讓 UTG 拿 A❤️Q🔷，你拿 A♠️J♠️，大盲拿 K❤️K☘️。發出 A☘️7♠️4☘️3🔷2❤️，UTG 贏主池。你的一對 A 輸給 Q 踢腳，卻能贏大盲的一對 K，最後還有 5bb 加 60bb，一共 65bb。',
      '把你換到只有 20bb 的 UTG+1，一樣再推、只讓大盲跟。這次主池還是 46.5bb，你能另外贏的只有 10bb。'
    ],chart:chart('假設再推後只有大盲跟，開池者拿不到的邊池有多大？',
      labelled(five,seatNames,id=>2*(size(id)-price(id).cost)),
      '這是指定大盲跟足的分池練習，沒有按大盲真的願意跟的機會加權，也沒有假設他只會拿 KK 跟。',null,'bb')},
    {title:'換成 KQs，哪裡能比較放心跟？',paragraphs:[
      'KQs 對 UTG 的簡化單挑估計同樣夠跟。回到原解，在 UTG+1 或 LJ 平跟都低於棄牌。到了 HJ，跟注只低約 0.00034bb，再推卻比跟注多約 0.049bb。再往後到 CO 和 BTN，平跟都明顯優於棄牌。',
      'UTG+1 的 KQs 不像 AJs 那麼想繼續。兩手都還要面對同一組對手，能形成的邊池上限也相同，換了兩張底牌，估值就改變了。這麼少出現的情境還可能有收斂誤差，別從座位順序推定一條固定分界。'
    ],chart:chart('KQs 也只平跟 15bb，比棄牌多拿多少？',
      labelled(five,seatNames,id=>call(id,'KQs')),
      '身後玩家和能形成的邊池都會改變。LJ 拿 KQs 跟約少 0.11bb，到了 BTN 卻多約 0.53bb。',null,'bb')},
  ],
  transfer:'你有 50bb，在 LJ 推到 45bb。只有 25bb 的 BTN 跟，兩盲棄牌。若 UTG 贏主池，你贏邊池，最後有多少籌碼？',
  resolution:'你只跟 BTN 打到 25bb，另外 20bb 退回。主池是三人各放 15bb 加 2.5bb。邊池是你和 BTN 各多放 10bb。你原來沒放 5bb，收回 20bb，再贏 20bb，最後有 45bb。',
  rule:'同樣跟 15bb，先標出自己和其他人還有多少籌碼能繼續打。若是再推，先找能跟足的玩家，再把主池和邊池拆開。',
};

const threeWinners={
  id:'moved-rare-three-winners',title:'BTN 拿 KQs 再推，四人攤牌能有三個贏家嗎？',
  ...deal('KsQs',[btn,cut],[...tags,'均碼 30bb','BTN','CO','25bb','40bb','KQs','AJs','AA','KK','邊池'],
    {[opening(btn)]:'AQo',[cut]:'KK'}),
  focus:'KQs',
  intro:'UTG 直接推 15bb，其他人棄到你。你在 BTN 有 25bb，拿 K♠️Q♠️，底池 17.5bb。小盲只有 10bb，大盲卻有 45bb。',
  question:'假設你推到 25bb，兩盲都跟。你能不能輸給其中一個人，最後卻比原來的 25bb 還多？',
  feedback:'可以。小盲若拿走主池，你仍有機會拿到兩個邊池，合計 35bb。先看原解怎麼選，再固定四家底牌，只換河牌看籌碼怎麼分。',
  sections:[
    {title:'拿 KQs 比拿 AJs 更常推',paragraphs:[
      'UTG 每百萬次拿到牌大約只會推 91 次。現在假設已經碰到了，原解在 BTN 拿 KQs 約四分之三再推，AJs 卻超過八成平跟。',
      '只算 BTN 和 UTG 單挑，KQs 對 UTG 那批全下估計有 48.33% 權益，AJs 有 49.79%。在這兩手之間，單挑權益較低的那一手更常推。'
    ],chart:chart('UTG 推 15bb，BTN 有 25bb，平跟和再推各占多少？',
      ()=>['KQs','AJs'].flatMap(h=>mixed(btn,h)),
      'KQs 還有約 0.03% 棄牌，AJs 則全部繼續。小盲最多只能放 10bb，兩個尺寸只會改變大盲跟到最後的價格。',mixedColors)},
    {title:'大盲跟到 25bb，你多放的 10bb 要跟誰爭？',paragraphs:[
      '假設這次兩盲都跟。四家各出 10bb，連同 1bb 前注，主池有 41bb。兩盲原本放在桌上的 1.5bb 已經各自算進他們的 10bb。',
      'UTG、你和大盲能跟到 15bb，所以第一個邊池是三人各出 5bb。你和大盲又各多放 10bb，第二個邊池有 20bb。光是這最後一池，UTG 和小盲就算拿著 AA 也不能分。'
    ],chart:chart('小盲 10bb、UTG 15bb、BTN 推 25bb，大盲跟足，三池各有多少？',()=>{
      const s=nodes[btn].stacks[6],u=price(btn).cost,b=size(btn);
      return [['四家主池',4*s+1],['三家邊池',3*(u-s)],['兩家邊池',2*(b-u)]];
    },'三池合計 76bb。若你贏兩個邊池，拿回 35bb，比原來多 10bb。',null,'bb')},
    {title:'同一副底牌，換三張河牌',paragraphs:[
      '現在指定 UTG 拿 A❤️Q🔷，你拿 K♠️Q♠️，小盲拿 8❤️8🔷，大盲拿 A☘️J☘️。先讓兩盲跟注。這是分池練習，兩盲的牌和跟注都是假設。',
      '前四張是 8♠️7❤️4🔷3♠️。河牌發 2☘️，小盲三條 8 拿 41bb。餘下三家都沒成對，UTG 的 A 高贏在 Q 踢腳，拿 15bb。最後剩你和大盲，他的 A 高贏你的 K 高，再拿 20bb。',
      '把河牌換成 K🔷。你的一對 K 還是輸給三條，兩個邊池卻都改由你拿。再試 A♠️。UTG 和大盲都中了一對 A，你則補成同花，這次 76bb 都是你的。'
    ],potStudy:{id:btn,calls:['SB','BB'],holdings:{UTG:'AhQd',BTN:'KsQs',SB:'8h8d',BB:'AcJc'},
      boards:['8s7h4d3s2c','8s7h4d3sKd','8s7h4d3sAs']}},
    {title:'能贏兩個邊池，就代表應該推嗎？',paragraphs:[
      '拿 KQs 平跟比棄牌多約 0.53bb。直接推比平跟只多約 0.011bb。拿 AJs 平跟多約 0.68bb，推比平跟少約 0.003bb。',
      '兩個邊池成立的前提是大盲也跟到 25bb。大盲若棄牌，小盲只有 10bb，UTG 也只能跟到 15bb，你多推的 10bb 就會退回。河牌同樣是 K🔷，這次你只贏下和 UTG 爭的 10bb 邊池。'
    ],chart:chart('回到原解，BTN 拿這兩手牌，推到 25bb 比平跟 15bb 多多少？',
      rows(['KQs','AJs'],h=>pushOverCall(btn,h)),
      '兩個選項的 EV 都接近，可能有收斂誤差。指定兩盲跟到底的三張河牌，不能代替原解對所有回應的估值。',null,'bb')},
    {title:'改成 CO 決定，AA 和 KK 要推哪一手？',paragraphs:[
      '回到 UTG 推 15bb。這次你坐 CO，有 40bb。你身後還有 25bb 的 BTN、10bb 的小盲、45bb 的大盲。前面都棄到你，拿 AA 約 98% 平跟，拿 KK 卻約 92% 推。',
      '只看 UTG，拿 AA 已經擋掉一半 AQo 和一半 AJo。換成 KK，這兩手各十二組都還在。在 UTG 推的牌裡，兩種不同花 A 合起來占約一半。一張 A 落在翻牌上，你拿 KK 可能被反超。'
    ],chart:chart('UTG 推 15bb，CO 拿 AA 和 KK，原解分別怎麼打？',
      ()=>['AA','KK'].flatMap(h=>mixed(cut,h)),
      '兩手都繼續。推到 40bb 只有大盲能跟足，BTN 能放到 25bb，仍有機會跟 CO 爭邊池。',mixedColors)},
    {title:'你推到 40bb，已經全下的 UTG 不會棄',paragraphs:[
      'KK 怕 UTG 拿 A，卻不可能靠加注把這手 A 趕走。你推的時候，還有選擇的是 BTN 和兩盲。要判斷加注意義，還要看他們在兩個尺寸面前各會跟什麼牌。',
      '原解 AA 推比平跟少約 0.037bb，KK 也少約 0.011bb。KK 雖然經常推，這一列的 EV 仍是平跟略高。低頻情境下，別為了替一個高比例找理由，就把已經全下的對手也算進你想打掉的牌。'
    ],chart:chart('CO 拿 AA、KK 推到 40bb，比平跟 15bb 多拿多少？',
      rows(['AA','KK'],h=>pushOverCall(cut,h)),
      '兩個負數只表示推略低於平跟。直接棄牌則分別比平跟少約 13.61bb 和 10.35bb。',null,'bb')},
  ],
  transfer:'回到 BTN 推 25bb，小盲跟、大盲棄。河牌發 K🔷，你輸給小盲的三條。最後會剩幾個大盲？',
  resolution:'你還有 20bb。小盲拿三人各放 10bb 加上前注和大盲留下的 1bb，共 32bb。你贏 UTG，拿到兩家各多放 5bb 的邊池。最後 10bb 沒人跟，退回給你。',
  rule:'推之前先把對手分兩組。已經全下的人仍能爭主池，身後還能跟注的人才決定你有機會跟誰爭新的邊池。',
};

const opener=opening(button),lastLine=[button,small,big];
const openers=['55','AJo','ATo'],edge=['ATo','AJo','A9s','55'];
let folded;
function folds(){
  return folded??=Object.fromEntries(['5s5h','AsJd','AsTd'].map((holding,i)=>
    [openers[i],openFolds(holding,lastLine).at(-1)]));
}

const nineTimes={
  id:'moved-rare-nine-times',title:'CO 一百萬次只推九次，BTN 拿 ATo 真的該跟八成嗎？',
  ...deal('AsTd',lastLine,[...tags,'均碼 30bb','CO','BTN','23bb','26bb','ATo','AJo','55','邊池'],
    {[opener]:'55',[small]:'AJo',[big]:'KK'}),
  focus:'ATo',
  intro:'前四家都棄牌。有 75bb 的 CO 直接推到 26bb，現在底池 28.5bb。你是 BTN，拿 A♠️T🔷，只有 23bb。小盲 26bb、大盲 17bb，都還沒行動。',
  question:'原解拿 ATo 有 82.91% 跟注。如果今天要你重打這手，你會把這個比例記下來嗎？',
  feedback:'先別急著跟。這一列跟注比棄牌少約 0.29bb。從這個反例出發，先把對方的全下範圍拆到只剩三手，再看跟到 23bb 能分哪幾個底池。最後換你坐到 CO，試算推牌能拿下盲注的機會。',
  sections:[
    {title:'CO 推到 26bb，自己還有 49bb',paragraphs:[
      '你有 23bb，小盲 26bb，大盲 17bb。CO 一次把價格訂到 26bb 就能讓你們三家全部打光。先看這個打法在他開池時占多少。',
      '如果前面都棄到 CO 一百萬次，原解大約有三十二萬次開到 2bb，只有約九次直接推到 26bb。若有人常常拿 75bb 做這個動作，他的範圍未必接近這一桌。'
    ],chart:chart('每百萬次棄到 CO，開到 2bb 和直接推到 26bb 各有幾次？',()=>
      ['R2','R26'].map((code,i)=>[i?'直接推 26bb':'開到 2bb',Math.round(1e6*nodes[opener].actions.find(a=>a.code===code).freq)]),
      '兩個尺寸都從 CO 第一次行動算起。9 次小到在這個比例下幾乎看不見，仍有一筆面對 26bb 的回應。',['raise','jam'],' 次')},
    {title:'這一推有哪三手牌？',paragraphs:[
      '看原解公布的起手牌比例，只有 55、AJo 和 ATo 用到這個全下。55 有六種花色，約 0.08% 推。AJo 有十二種，推的比例約 0.04%，剛好只有一半。',
      '乘回原本的組數，55 和 AJo 各約 0.0048 組，ATo 約 0.0024 組。這是還沒扣掉 BTN 底牌時的比例。現在把 A♠️T🔷 放回手上，三手都還能照這個比例算嗎？'
    ],chart:chart('先不扣 BTN 的牌，CO 各有多少組直接推到 26bb？',
      rows(openers,h=>round(comboWeight(h,nodes[opener].hands[h],nodes[opener].actions.findIndex(a=>a.code==='R26')))),
      '兩個不同花 A 都有十二種組合，ATo 只用約 0.02% 推。這一批合計約 0.012 組，四捨五入就可能改變三手之間的比例。','jam',' 組')},
    {title:'拿走一張 A 和一張 T，怎麼還剩七組 ATo？',paragraphs:[
      '你手上有 A♠️ 和 T🔷，CO 的 55 六組都沒變。AJo 少了三組黑桃 A 配不同花 J，剩九組。ATo 若是方塊 A，還能配三種不同花 T。若是紅心或梅花 A，各剩兩種，合計七組。',
      '再乘回每手牌的全下頻率。CO 的全下從 0.012 組縮成 0.0098 組。其中 55 原先占四成，現在占了約 49%。'
    ],chart:chart('BTN 拿 A♠️T🔷，CO 剩下的三種全下各有幾組？',
      rows(openers,h=>mass(button,'ATo',h)),
      '這裡只扣掉你的兩張牌。阻擋掉較多不同花 A，讓沒有被你擋到的 55 占比升高。','jam',' 組')},
    {title:'假設 CO 不再拿 AJo 推，ATo 就夠跟了嗎？',paragraphs:[
      '先讓兩盲棄牌。CO 收回 3bb，你跟 23bb 爭 48.5bb，要拿到約 47.42% 才打平。只按三手牌的比例加權，ATo 約有 39.95%，離門檻還很遠。',
      '你最怕的 AJo 如果全部改成開到 2bb，剩下 55 和 ATo。你對 55 估計只有 46.48%，遇到相同的 ATo 平均分一半。兩者合計約 47.27%，離打平還差約 0.15%。',
      '如果你改拿 AJo，原本就有約 52.33% 估計權益。換個踢腳，對同一手 ATo，從平分上下變成估計能拿七成以上。'
    ],chart:chart('只算 CO 和 BTN，CO 推原來三手或拿掉 AJo，BTN 各能分到多少？',
      ()=>edge.slice(0,2).flatMap(h=>dual(button,h,'AJo')),
      '每一列按兩家能拿到的牌重新計算。這裡忽略其他人的牌和行動。0.15% 這麼小的差異，保留到這裡只為了檢查價格。')},
    {title:'只看跟注率，ATo 和 55 很像',paragraphs:[
      '回到 BTN，原解拿 ATo 和 55 都跟了八成多。換成 AJo 跟得更多，A9s 也有七成跟。你如果只能看到這張圖，很容易把這四手當成碰上 26bb 應該優先跟的牌。',
      '但 55 對上 AJo、ATo，多數時候是拿一對打兩張高牌。ATo 對上 AJo 卻常常連中 A 都還輸。看看下一張圖，兩手看起來相近的跟注率，最後差了多少 EV。'
    ],chart:chart('CO 推到 26bb，BTN 拿這四手牌有多常跟 23bb？',
      rows(edge,h=>callRate(button,h)),
      '這裡只看 BTN 遇到全下的行動比例。跟注率接近的牌，每次跟注的代價可能相差很多。','call')},
    {title:'同樣跟八成，哪一手值得先停下來重算？',paragraphs:[
      '拿 55，跟注比棄牌多約 1.43bb。拿 ATo，跟注反而少約 0.29bb。A9s 也少約 0.17bb。換成 AJo 才多約 3.12bb。這一列 ATo 的 EV 與八成跟注率並不相符。',
      '剛才的單挑估計也有自己的限制。它沒算進兩盲可能跟注，更沒有計入前四家的棄牌。推牌組數本來就極小，公布的精度與低頻分支的收斂誤差也可能影響判斷。兩種算法都提醒你檢查 ATo，卻不能用來精確預測常推 26bb 的對手。'
    ],chart:chart('原解裡，BTN 跟注全下比棄牌多拿多少？',
      rows(edge,h=>call(button,h)),
      '這是原解 EV。若拿 ATo 跟 82.91%、其餘棄牌，照這一列估算，每次遇到這個決定比總是棄牌少約 0.24bb。',null,'bb')},
    {title:'若小盲也跟 26bb，CO 還拿得回 3bb 嗎？',paragraphs:[
      '假設 CO 拿 5☘️5❤️，你拿 A♠️T🔷 跟到 23bb，小盲拿 A❤️J🔷 跟到 26bb，大盲棄牌。主池是三家各放 23bb，再加前注和大盲，共 71bb。CO 沒有退回的籌碼，另和小盲爭 6bb。',
      '第一副牌你的一對 T 最大，拿 71bb。CO 的 55 雖然輸給你，卻能用一對 5 打贏小盲的 A 高，拿走邊池。第二副牌河牌發 5♠️，CO 用三條全拿。第三副牌發 J☘️，兩池都歸小盲。'
    ],potStudy:{id:opener,calls:['BTN','SB'],
      holdings:{CO:'5c5h',BTN:'AsTd',SB:'AhJd',BB:'KcKs'},
      boards:['QsTc2d3h7h','QsTc2d3h5s','QsTc2d3hJc']}},
    {title:'換你坐 CO，拿 55 還是 AJo 更容易全桌棄牌？',paragraphs:[
      '這次回到 CO 剛推完 26bb，還不知道 BTN 會怎麼做。固定自己兩張牌，列出 BTN、小盲和大盲能拿到的三手牌，任何一張都不能重複。依序乘上 BTN 棄牌、小盲看到 BTN 棄牌後也棄、大盲最後也棄的機會。',
      '拿 55，估計約 63.58% 能直接贏 2.5bb。拿 AJo，升到約 68.44%。兩手拿來推的組數雖然一樣，手上的 A 和 J 卻能擋掉不同的跟注牌。'
    ],chart:chart('固定 CO 的手牌，推到 26bb 後身後三家都棄牌的機會',
      rows(openers,h=>percent(folds()[h])),
      '只考慮 CO 和身後三家的底牌，先不計入前四家的棄牌。只算一路都棄的情況，沒有用這份資料推算有人跟注之後其他人如何再跟。','fold')},
    {title:'多拿到幾次盲注，差別有多大？',paragraphs:[
      '做一個分開看棄牌率的練習。假設只要有人跟，CO 不管拿哪一手都平均虧 5bb。沒人跟則賺 2.5bb。每三次裡要有兩次讓身後三家都棄牌，才剛好打平。',
      '在這個假設下，拿 55 推平均少約 0.23bb，拿 AJo 則多約 0.13bb。回到原解，兩手推都能賺，但開到 2bb 還更好。55 開到 2bb 比推多約 0.13bb，AJo 多約 0.15bb。'
    ],chart:chart('如果有人跟一律平均虧 5bb，CO 拿這三手推各能賺多少？',
      rows(openers,h=>round(folds()[h]*2.5-(1-folds()[h])*5,3)),
      '固定被跟注時的平均損失，就能單獨比較對手棄牌率的影響。實戰上不同手牌被跟時的權益差很多，還會遇到不同的主池和邊池。',null,'bb')},
  ],
  transfer:'回到 BTN 只跟 23bb 的練習。若這次連大盲也跟到 17bb，最下面一池多大？哪一池跟你無關？',
  resolution:'主池是四家各放 17bb 加上前注，合計 69bb。你還能和 CO、小盲爭 18bb 的第一個邊池。最高一層仍由 CO 和小盲各放 3bb，這 6bb 跟你無關。',
  rule:'先從開池者的組數扣掉自己的牌，再對照跟注率和跟注 EV。換到開池者的視角，還要重新算哪些牌能讓後面所有人都棄牌。',
};

export const rareResponses=[shortCall,buttonTen,lastFour,buttonJack,isolateCap,largeSeat,threeWinners,nineTimes];
