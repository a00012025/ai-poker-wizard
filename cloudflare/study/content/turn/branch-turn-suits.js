import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';

const mono='c30-BTN-Ks7s2s',wet='c30-BTN-KhTd5h';
const small=mono+'-X-vs-R1p15',smallWet=wet+'-X-vs-R1p15';
const fourth=small+'-C-As',pair=small+'-C-7c',freePair=mono+'-X-X-7c';
const nut=fourth+'-X',freeNut=mono+'-X-X-As-X';
const deuce=smallWet+'-C-2h',freeDeuce=wet+'-X-X-2h';
const draw=deuce+'-X',freeDraw=freeDeuce+'-X',high=smallWet+'-C-As-X';
const queens=['QsJs','QsJd','Qs8c'],aces=['Ah6d','Ad6h','Ad6d','Ah3h'];
const mixed=[null,'raise',null,'raise'];
function lesson(combo,topic,...nodeIds){
  return {tags:['Chip EV','30bb','BTN','BB','SRP','轉牌',nodeIds[0].startsWith(mono)?'K72':'KT5',topic],
    nodeIds,spectrum:nodeIds[0],focus:handClass(combo)};
}
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const chance=(id,c,code)=>suitDecision(id,c).freq[index(id,code)];
const rate=(id,c,code)=>pct(chance(id,c,code));
const bet=(id,c)=>pct(1-chance(id,c,'X'));
function diff(id,c,a,b='X'){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,a)]-ev[index(id,b)],3);
}
const side=(id,pos)=>jointDeal(id).find(r=>r.pos===pos);
const equity=(id,c)=>pct(side(id,nodes[id].actor).rows.find(r=>r.combo===c).equity);
const stats=(id,c,label)=>[[label+' 權益',equity(id,c)],[label+' 下注',bet(id,c)]];
const versus=(id,c,v)=>pct(showdownRates(nodes[id].board,c,[v])[0]);
// Marginal after pairing both ranges. The last bucket includes quads.
function made(id,pos,category){
  return pct(side(id,pos).rows.reduce((s,r)=>
    s+(Math.min(6,madeCategory(nodes[id].board,r.combo))===category?r.p:0),0));
}
const live=(id,pos,c)=>legalReplies(c,side(id,pos).rows);
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const containing=(id,c,card)=>round(mass(live(id,'BB',c).filter(r=>r.combo.includes(card))));
// Once Hero is fixed, condition the other range on those two cards only.
function share(id,c,keep){
  const rows=live(id,nodes[id].actor==='BTN'?'BB':'BTN',c);
  return pct(mass(rows.filter(r=>keep(r.combo,madeCategory(nodes[id].board,r.combo))))/mass(rows));
}
const flush=(_,m)=>m===5;
const oneTen=(c,m)=>m===1&&c.includes('T');
// Price experiment only. Hold BB's turn checking distribution of Tx fixed.
function callInsteadOfFold(hero){
  const board=nodes[high].board;
  const tens=live(high,'BB',hero).filter(r=>oneTen(r.combo,madeCategory(board,r.combo)));
  const rates=showdownRates(board,hero,tens.map(r=>r.combo));
  const q=tens.reduce((sum,r,i)=>sum+r.reach*rates[i],0)/mass(tens);
  const pot=nodes[high].pot,size=6.65;
  return round((pot+2*size)*q-size-pot);
}
const line=i=>i?'跟注後':'雙過後';

export const branchTurnSuits=[
  {
    id:'branch-turn-suits-queen',title:'四張黑桃的最大同花，為什麼還要看第二張底牌？',
    aim:'用次大同花剩下的組數，比較拿到最大同花時的價值下注尺寸。',
    ...lesson('QsJs','價值下注',nut,freeNut,fourth,pair,mono+'-X',small),
    holding:'QsJs',
    intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 K♠️7♠️2♠️，BB 過牌，BTN 打 1.15bb 被跟。轉牌 A♠️，底池 8bb，BB 又過牌。現在 BTN 拿 Q♠️J♠️。',
    question:'如果把 J♠️ 換成 8☘️，兩手都是最大同花，下注尺寸會一樣嗎？',
    feedback:'先看 A♠️ 出現以前，這兩手怎麼進到轉牌。等兩手都變成最大同花，再把注意力換到大盲。大注希望被哪一張黑桃跟？這張牌有沒有可能在對手手上？',
    sections:[
      {title:'翻牌差了四成多，轉牌幾乎並列',followCombo:'QsJs',paragraphs:[
        '翻牌三張黑桃，Q♠️J♠️ 已經有五張，Q♠️8☘️ 還要等一張。兩手都常打 20% 底池。針對這個尺寸，把會跟的 BB 手牌各按跟注頻率加權，兩手對這批牌的攤牌權益差了一大截。',
        '轉牌翻出 A♠️，現在兩手都能拿 Q♠️ 配公共牌做出最大同花。翻牌那一列還要發兩張牌，轉牌那一列則已經看到 A♠️，也知道 BB 再過牌。圖上比較的是這兩個時間點，不能把整段差距都歸給對手這次過牌。',
        '為什麼還沒到百分之百？例如 BB 過牌範圍裡有 A☘️7🔷。河牌只要配到剩下兩張 A 或兩張 7，就能湊出葫蘆。對這一手，我們都贏 44 張裡的 40 張。',
        '不配對就一定贏嗎？BB 的 4♠️3♠️ 在翻牌已經有同花，轉牌被我們追過去。剩下的黑桃裡偏偏有一張 5♠️，能把 A♠️ 到 5♠️ 接成同花順。換成 T♠️8❤️，44 張就全輸了。這兩手都在大盲的過牌範圍內，反而要靠比較小的黑桃才有機會贏我們。',
      ],chart:chart('BTN 對當時 BB 範圍的攤牌權益',()=>['QsJs','Qs8c'].flatMap(c=>[
        [boardText(c)+' 被跟',pct(replyEquity(small,c).call.equity)],[boardText(c)+' 轉牌',equity(nut,c)]
      ]),'兩手到了轉牌，攤牌權益幾乎分不出高下。先前的牌力差距已經解釋不了接下來的尺寸差異。'),
        riverStudy:{board:nodes[nut].board,seats:['BTN','BB'],hands:[['QsJs','Qs8c'],['Ac7d','4s3s','Ts8h']],initial:'5s'}},
      {title:'A♠️ 一翻開，大盲手上的 A♠️ 全部消失',paragraphs:[
        '把時間往前挪到轉牌剛發完，BB 還沒有任何動作。假如來的是 7☘️，BB 仍有可能拿 A♠️ 配另一張黑桃，翻牌就領先我們。也可以只有 A♠️ 一張黑桃，等河牌反超。',
        '圖裡固定 BTN 的兩張牌，刪掉衝突後，把 BB 每一組帶 A♠️ 的牌按一路走到這裡的比例相加。轉牌改發 A♠️，這十多組都不再合法。這張公共牌同時補到我們，也拿掉了對手原先最強的那張黑桃。',
      ],chart:chart('轉牌剛發出，BB 還有幾組帶 A♠️ 的牌？',()=>[pair,fourth].flatMap((id,i)=>
        ['QsJs','Qs8c'].map(c=>[(i?'A♠️':'7☘️')+'／'+boardText(c),containing(id,c,'As')])),
        '兩邊各自用當下的可用底牌計算。轉牌 7☘️ 也會排除手持 7☘️ 的組合，這裡沒有把它當成翻牌的原始組數。',null,' 組')},
      {title:'輪到自己下注，對手最有條件跟大的牌還在嗎？',paragraphs:[
        'A♠️K♠️7♠️2♠️ 上，Q♠️ 之下就輪到 J♠️。BB 過牌後有 J♠️7🔷、Q☘️J♠️ 這些牌。河牌無論發什麼，Q♠️8☘️ 對 J♠️7🔷 都贏。對手卻很難只憑我們下注，就確定自己遇上唯一更大的黑桃。',
        'Q♠️J♠️ 把整批 J♠️ 拿掉了。把 J 換成方塊試試看，點數完全相同，卻放回了約十二組。再換成 8☘️，這批牌的量相當接近。這樣比，才分得出哪個差異來自第二張牌的花色。',
      ],chart:chart('大盲過牌後，還能有幾組 J♠️？',()=>queens.map(c=>[boardText(c),containing(nut,c,'Js')]),
        '拿 Q♠️8☘️ 打 6.65bb，這約 11.9 組 J♠️ 幾乎全部跟注。',null,' 組')},
      {title:'同樣要下注，想收費的對象不同',paragraphs:[
        '8bb 裡打 1.6bb，如果河牌不再下注，大盲只要拿到最後 11.2bb 的七分之一就夠跟。改打 6.65bb，門檻升到約 31%。這個試算先略去加注和河牌的後續決定，用來比較中小同花面對兩種尺寸時，各需要多少權益才值得跟。',
        '但大盲只有一張 3♠️ 時，對兩種尺寸都幾乎每次跟注。BTN 拿 Q♠️J♠️，從 6.65bb 改打 1.6bb，沒有黑桃的 Ax 才是跟注頻率從約 35% 增加到 99% 的那一批。大盲拿 9♠️8🔷 面對小注還有約 95% 會加到 5.3bb。',
      ],chart:chart('同一個 8bb 底池，BTN 選哪個尺寸？',()=>['QsJs','Qs8c'].flatMap(c=>[
        [boardText(c)+' 打 1.6',rate(nut,c,'R1.6')],[boardText(c)+' 打 6.65',rate(nut,c,'R6.65')]
      ]),'兩手都沒有慢打。關鍵在下注後希望誰留下來，而這取決於對手還拿得到哪些黑桃。','raise')},
      {title:'大注打得多，打小會損失多少？',paragraphs:[
        '每手分別算打 6.65bb 的 EV 減掉打 1.6bb。Q♠️J♠️ 打大少了約 0.11bb。到了 Q♠️8☘️，大注雖然超過八成，兩個動作卻只差不到 0.01bb，解裡甚至是小注略高。',
        '兩個尺寸接近時，求解收斂的誤差就可能影響排序。還有個很好的提醒，Q♠️J🔷 和 Q♠️8☘️ 留給 BB 的 J♠️ 差不多，打大的頻率卻差了將近三成。只看次大同花，就想把每一格的比例推完，還少了其他跟注與反擊的資訊。',
      ],chart:chart('打 6.65bb 比打 1.6bb 多賺多少？',()=>queens.map(c=>[boardText(c),diff(nut,c,'R6.65','R1.6')]),
        '先記住拿走 J♠️ 時，把注碼往小調的理由。至於沒有 J♠️ 時大注該占幾成，這份解支持的是彈性。',null,'bb')},
      {title:'翻牌雙方都過牌，大盲到轉牌反而更少有同花',paragraphs:[
        '改看 Q♠️J🔷。翻牌雙過，轉牌大盲再過，此時大盲約四分之一有同花。翻牌跟注過小注，同一手牌面對的同花就超過四成。翻牌跟注的人，比翻牌雙過的人更常帶著黑桃進轉牌。',
        '把兩個大注都控制在底池的八成三左右。5.7bb 裡打 4.75bb 和 8bb 裡打 6.65bb，比例相當接近。前者用得少，還有一部分分到超池，所以這裡只比較指定尺寸。',
      ],chart:chart('固定 Q♠️J🔷，對手的同花和自己的 80% 底池',()=>[freeNut,nut].flatMap((id,i)=>[
        [line(i)+' 同花',share(id,'QsJd',flush)],[line(i)+' 大注',rate(id,'QsJd',i?'R6.65':'R4.75')]
      ]),'翻牌路線先決定有多少同花會做價值下注，再用第二張底牌判斷最強的那一段剩多少。',mixed)},
    ],
    rule:'四張同花面拿最大同花時，先認出對手次大的花色牌，再確認自己是否連它也拿走。',
    transfer:'如果小同花連大注都跟，還有什麼理由打小注？',
    resolution:'比較一對願意多跟多少，再看原本只跟大注的同花，有哪些面對小注會主動加注。',
  },
  {
    id:'branch-turn-suits-four',title:'大盲的 4♠️，成花後停手，沒成花反而先打',
    aim:'分辨小同花的攤牌價值，和小同花聽牌靠下注多贏的機會。',
    ...lesson('Jc4s','小同花',fourth,pair,freePair,small,mono+'-X'),
    focusByNode:{[mono+'-X']:'ATo'},
    holding:'Jc4s',
    intro:'30bb，BTN 開到 2.1bb，BB 用 J☘️4♠️ 跟注。翻牌 K♠️7♠️2♠️，BB 過牌，面對 1.15bb，這手有 97% 左右會跟。現在底池 8bb，輪到 BB 先做決定。',
    question:'A♠️ 把同花補好，7☘️ 卻只給了兩家一對公共牌。哪一張更值得先下注？',
    feedback:'這兩張轉牌都能讓 BB 找到主動下注的牌。先把 J☘️4♠️ 單獨拿出來看，尤其留意它過牌後本來就贏哪些對手。',
    sections:[
      {title:'大盲過牌，希望 BTN 也過嗎？',followCombo:'Jc4s',paragraphs:[
        'A♠️ 上來，4♠️ 成了倒數第二小的同花，仍有七成多攤牌權益。換成 7☘️，公共牌的一對 7 人人有份，攤牌只分得到約 30% 底池。這裡說的 A high、Q high，都是指自己沒配對，只靠踢腳贏過我們的 J。',
        '假設轉牌兩家都過。拿小同花時，對手那些原本就輸的高牌，很多連最後一張牌都救不了。轉 7☘️ 時，如果也讓 A high、Q high 免費看到河牌，就少了一次把它們打掉的機會。',
        '實際下注頻率剛好和權益反著走。下面先固定同一手，看看 A♠️ 上有哪些人是我們贏得了、又願意跟注的。',
      ],chart:chart('BB 的 J☘️4♠️，轉牌權益和先下注頻率',()=>[fourth,pair].flatMap((id,i)=>stats(id,'Jc4s',i?'7☘️':'A♠️')),
        '攤牌權益是假設兩家一路看完河牌各能分多少。過牌還可能面對下注，它本身的 EV 要另外算。',mixed)},
      {title:'有七成權益，卻很少遇到更小的同花',paragraphs:[
        '扣掉 J☘️4♠️，再把 BTN 打過 1.15bb 的合法底牌按抵達比例相加。四張黑桃的牌面，對手拿一張黑桃就有同花。若拿兩張，歸在較高的那一張，只算一次。',
        '最大的那群完全沒有黑桃。再往上，只有拿 3♠️ 又不帶其他黑桃的組合是更小的同花。這一段只占約百分之一。一旦對手願意跟的同花很多，4♠️ 碰到的大多比自己大。',
        '因此想打價值，需要不少沒黑桃的牌也買單。例如 A🔷T☘️ 是頂對，卻不管發什麼都贏不了 J☘️4♠️。它若直接棄牌，我們當街收池，和讓它免費看河牌相比，沒有多保護到什麼。',
      ],chart:chart('轉牌 A♠️，BTN 的牌依最高黑桃分組',()=>[
        ['沒有黑桃',share(fourth,'Jc4s',(_,m)=>m!==5)],
        ['只有 3♠️',share(fourth,'Jc4s',c=>c.includes('3s')&&!/[5-9TJQ]s/.test(c))],
        ['更大同花',share(fourth,'Jc4s',c=>/[5-9TJQ]s/.test(c))]
      ],'把 4♠️ 目前領先的牌拆開看。更小的同花這麼少，想再下一街價值注，就得找出哪些沒成花的牌還願意跟。')},
      {title:'7☘️ 上來，打掉同一手 A high 就有價值',paragraphs:[
        '再把 A🔷T☘️ 放回 7☘️ 這邊。現在 BB 落後，剩下九張黑桃能做同花，還有兩張非黑桃 J 和三張非黑桃 4 可以配對。44 張河牌加起來贏 14 張。這時候如果一個小注能逼掉 A high，把底池直接拿下來，成效和剛才完全不同。',
        '對手換成 Q♠️J🔷 又是另一回事。河牌補黑桃時，同時把更大的同花送給對手。兩家都亮出底牌，算上平分，J☘️4♠️ 只拿得到相當於五張河牌的底池。遇到有人跟時，九張黑桃不能一概算成九張好牌。',
        '試著只換 J 和 4 的花色。對上 A♠️T☘️，手裡是 J♠️ 或 4♠️ 都一樣，只剩五張能贏。換成 T☘️8♠️，情況就不同了。河牌補黑桃，8♠️ 能贏過 4♠️，卻贏不了 J♠️。剩下的八張黑桃全從輸變成贏。',
      ],chart:chart('J☘️4♠️ 對兩手翻牌有下注的牌',()=>[fourth,pair].flatMap((id,i)=>
        ['AdTc','QsJd'].map(c=>[(i?'7☘️':'A♠️')+' 對 '+boardText(c),versus(id,'Jc4s',c)])),
        'A high 只是可能被施壓的一種牌。圖裡換的是兩手確實走到轉牌的底牌，還沒有假定對手拿它們一定跟或棄。'),
        riverStudy:{board:nodes[pair].board,seats:['BB','BTN'],hands:[['Jc4s','Js4c'],['AdTc','AsTc','Tc8s']],initial:'9s'}},
      {title:'先打 20% 底池，買到多少好處？',paragraphs:[
        'BB 打 1.6bb 到 8bb，如果做一個極端假設，被跟就輸、過牌也拿不到錢，那麼只要對手棄掉六分之一就能打平。J☘️4♠️ 過牌仍有價值，被跟也能反超，這個比例只能拿來理解下注有多便宜。',
        '直接比較解的行動 EV，7☘️ 打 1.6bb 比過牌多約 0.026bb，打 4bb 的優勢縮到接近零。A♠️ 一來，打半池的代價明顯變大。拿低同花打大，必須更有把握能讓不少沒黑桃的牌跟注。',
      ],chart:chart('J☘️4♠️ 各尺寸比過牌多賺多少？',()=>[fourth,pair].flatMap((id,i)=>
        ['1.6','4'].map(s=>[(i?'7☘️':'A♠️')+' 打 '+s,diff(id,'Jc4s','R'+s)])),
        '7☘️ 的小注用得非常多，優勢仍只有幾百分之一個大盲。實戰重點是找對能施壓的那一群牌。',null,'bb')},
      {title:'中間的 8♠️ 反而比 J♠️ 更常打',paragraphs:[
        '回到 A♠️。BB 的 8♠️7🔷 已經能贏過 6♠️、5♠️、4♠️ 和 3♠️，願意跟注小注的更差同花增加了。這手大多主動打 1.6bb。',
        '再往上走，J♠️3☘️ 只怕 Q♠️，反而常常過牌。這麼強的同花，即使過牌後對手打得很大仍有牌可以跟注，還有機會讓沒黑桃的牌自己下注。兩種過牌，一手怕主動把池子打大，一手有能力承受大底池。',
      ],chart:chart('轉牌 A♠️，換兩張更大的黑桃比較',()=>['8s7d','Js3c'].flatMap(c=>stats(fourth,c,boardText(c))),
        '這是兩手不同底牌的示範，另一張牌也跟著變。能確認的是同花愈大，下注頻率沒有一路增加。',mixed)},
      {title:'如果翻牌沒人下注呢？',paragraphs:[
        '7☘️ 不變，翻牌改成雙過。J☘️4♠️ 還有約三成權益，依舊常先打，卻會從 1.15bb 一路分到 7.1bb。翻牌跟過一注的版本，則把幾乎所有下注都放在 1.6bb。',
        '兩條路的底池分別是 5.7bb 和 8bb。前者可以超池，後者在這份解裡只有 20% 底池、半池和全下。要把可以使用的選項和對手範圍一起看，才不會把某個尺寸用得特別多，全解釋成牌面的效果。',
      ],chart:chart('轉牌 7☘️，總下注和其中一個尺寸',()=>[
        ['雙過後 總計',bet(freePair,'Jc4s')],['其中打 7.1',rate(freePair,'Jc4s','R7.1')],
        ['跟注後 總計',bet(pair,'Jc4s')],['其中打 1.6',rate(pair,'Jc4s','R1.6')]
      ],'同一手在兩條路上都可能靠下注打掉更好的高牌。至於要花多少籌碼，得回到各自的底池決定。','raise')},
    ],
    rule:'低同花先找更小的同花，小同花聽牌先找更好的高牌。這兩種下注希望對手做的事剛好相反。',
    transfer:'把 7☘️ 上的 A🔷T☘️ 換成帶一張大黑桃的 A high，小注的好處還一樣嗎？',
    resolution:'對手多了繼續的理由，河牌補黑桃又會反過來壓住小花。復盤時要同時下修棄牌的期待和被跟後能贏的張數。',
  },
  {
    id:'branch-turn-suits-seven',title:'轉牌配對 7，大盲的三條變多了，葫蘆去哪了？',
    aim:'從翻牌加注範圍，分清三條與葫蘆各自能支持多大的底池。',
    ...lesson('Ac7d','三條',freePair,pair,mono+'-X',small),
    holding:'Ac7d',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 A☘️7🔷 跟注。翻牌 K♠️7♠️2♠️，兩家都過。轉牌 7☘️，BB 拿到三條配 A，直接打 7.1bb 到 5.7bb。',
    question:'如果翻牌 BTN 先打過 1.15bb，BB 跟了，這手三條還有那麼想把底池造大嗎？',
    feedback:'這次先把兩個問題分開。BB 整體適不適合先下注？如果適合，A☘️7🔷 這一手有多需要搶著收費？兩個答案剛好往不同方向走。',
    sections:[
      {title:'整體多打，三條配 A 卻少打',followCombo:'Ac7d',paragraphs:[
        '翻牌雙過後，BB 大約三分之一會打轉牌，A☘️7🔷 卻每次打超池。這手對 BTN 還有將近九成攤牌權益。對手的 K、口袋對或一張大黑桃，都可能認為自己還有足夠的理由繼續。',
        '如果翻牌先跟過小注，BB 接近四分之三會先打，A☘️7🔷 卻多半過牌。這時底池 8bb，除了全下，BB 可選 1.6bb 或 4bb。沒有剛才的超池選項，但連兩種小一點的下注合計也只占三成多。',
        '這裡打 1.6bb 和過牌的 EV 差不到 0.001bb。看得出這手有充分理由過牌，卻不能把實際分到幾成當成很嚴格的要求。',
      ],chart:chart('7☘️ 剛發出，BB 先下注的比例',()=>[freePair,pair].flatMap((id,i)=>[
        [line(i)+' 全部',pct(1-nodes[id].actions[index(id,'X')].freq)],[line(i)+' A☘️7🔷',bet(id,'Ac7d')]
      ]),'對整個範圍很有利的轉牌，未必讓原來就想下注的每一手牌更積極。','raise')},
      {title:'回到翻牌，都是一張 7，誰願意只跟？',paragraphs:[
        '拿 A☘️7🔷 時，翻牌是中對配 A。遇到 20% 底池，跟一個小注就有機會看到便宜的轉牌，還能贏過沒中的高牌。7🔷6♠️ 雖然踢腳小一些，卻多了同花聽牌。這兩種牌都大量留在跟注裡。',
        'K☘️7🔷 已經是兩對。它能向 K、帶一張黑桃的牌收費，也不想讓一張小黑桃免費超車，所以大多直接加到 3.8bb 或 5.55bb。等 BB 只跟的時候，這手翻牌兩對就剩非常少。',
      ],chart:chart('翻牌面對 1.15bb，BB 各手跟注率',()=>['Ac7d','7d6s','7d6d','Kc7d'].map(c=>
        [boardText(c),rate(small,c,'C')]),
        '轉牌同樣來 7，原本一對 7 會變三條，原本 K7 會變葫蘆。兩批牌在翻牌已經分到不同地方。','call')},
      {title:'大盲有多少三條，得先把手上的 A7 放回去',paragraphs:[
        '現在比較整個範圍，讓兩家重新發牌。每一手按到達率計算，配到對方時拿掉重複用牌的組合。最後看所有合法對局裡，有多少次某一方剛好拿三條。做成同花、葫蘆或四條的都另外算。',
        '翻牌雙過，大盲轉牌拿到三條的比例約 9%。大盲若跟過小注，這個比例升到約 17%，BTN 卻仍不到 4%。翻牌跟進的中對集中在 BB，轉牌一旦配到這張 7，BB 手上就多出許多可以向 K 收費的牌。',
      ],chart:chart('轉牌 7☘️，兩家各有多少三條？',()=>[freePair,pair].flatMap((id,i)=>
        ['BB','BTN'].map(pos=>[line(i)+' '+pos,made(id,pos,3)])),
        '大盲多出來的三條，有助於解釋為什麼整體可以更常先出手。接下來還要看，遇到大幅加注時誰比較有底氣。')},
      {title:'如果繼續把池子撐大，誰比較常有葫蘆？',paragraphs:[
        '同一批配牌，這次只數葫蘆和四條。翻牌 BB 只跟，到了轉牌，這一段幾乎都在 BTN 那邊。K☘️7🔷 就是很直觀的例子，BB 的這一組一路走到轉牌只剩約 0.006 組，卻還沒完全消失。',
        '三條在這張牌面還得面對同花。BB 若把所有三條都拿去打很大，對手繼續下去的牌愈集中在同花和葫蘆，三條做價值下注的空間就愈小。打小一點，才有機會從更多 K、甚至較小的口袋對拿到一注。',
      ],chart:chart('轉牌 7☘️，葫蘆與四條合計',()=>[freePair,pair].flatMap((id,i)=>
        ['BB','BTN'].map(pos=>[line(i)+' '+pos,made(id,pos,6)])),
        'BB 的優勢很集中，剛好在三條這一層。只看三條以上的總和，會把兩邊最上面這一小段的差異棄牌。')},
      {title:'把踢腳固定成 6，只換花色',paragraphs:[
        '回到跟過小注的 8bb 底池。BB 拿 7🔷6🔷 時，對手走到這裡的合法底牌裡約 6.5% 已有同花。換成 7🔷6♠️，直接排除帶 6♠️ 的兩張黑桃，剩下約 5.2%。',
        '兩手都很常主動下注。帶黑桃的這一手更常用半池，沒有黑桃時則分了不少給 20% 底池。這次差在用多大的尺寸做價值下注，不太是要不要打的問題。',
        '這些頻率也有誤差。7🔷6♠️ 的半池雖然用得最多，行動 EV 卻略低於過牌約 0.009bb。值得記住的是手上的 6♠️ 會改變對手可能拿到的牌，精確比例留給複盤參考。',
      ],chart:chart('固定 BB 的 76，對方同花和自己打半池的比例',()=>['7d6d','7d6s'].flatMap(c=>[
        [boardText(c)+' 對方花',share(pair,c,flush)],[boardText(c)+' 打半池',rate(pair,c,'R4')]
      ]),'把對方的同花擋掉一部分，和真的追過對方已經拿到的同花，是兩件不同的事。',mixed)},
      {title:'6♠️ 能在哪一種落後時救到我們？',paragraphs:[
        '假設 BTN 拿 Q♠️J♠️，7🔷6♠️ 河牌再補黑桃還是輸。要靠剩下的一張 7，或者各三張 K、2、6，湊出四條或葫蘆。這十張，換成 7🔷6🔷 也完全一樣。',
        '對手改成 Q❤️7❤️，兩家都拿三條，我們踢腳落後。這時河牌來黑桃就很有用，只有 Q♠️ 會順便讓對手做成葫蘆。把平分各算一半，換到 6♠️，能拿到的底池從相當於八張河牌增加到十五張半。',
        '再試一手 BTN 翻牌也會下注的 5♠️4♠️。這時比對手大的 6♠️ 還能靠七張黑桃反超，贏的河牌從十張增加到十七張。這個例外有多常碰到？沿著這條路，兩張都比 6 小的黑桃，BTN 只剩 5♠️4♠️ 這一組，按翻牌行動加權約 0.54 組。',
      ],chart:chart('BB 對兩手 BTN 底牌的攤牌權益',()=>['QsJs','Qh7h'].flatMap(v=>
        ['7d6d','7d6s'].map(c=>[boardText(c)+' 對 '+boardText(v),versus(pair,c,v)])),
        '同一張 6♠️，遇到大同花時追不上，遇到踢腳更好的三條卻可以反超。再把對手換成小同花，比較 A♠️ 這張河牌會讓誰贏。'),
        riverStudy:{board:nodes[pair].board,seats:['BB','BTN'],hands:[['7d6d','7d6s'],['QsJs','Qh7h','5s4s']],initial:'As'}},
    ],
    rule:'牌面配對時，分開數翻牌一對留下的三條、兩對留下的葫蘆。兩者往往支持不同的下注尺寸。',
    transfer:'同樣中三條，為什麼弱踢腳的 76 可能比 A7 更急著打？',
    resolution:'A7 已領先較小的三條，過牌遇到下注也有能力跟。76 還要顧慮較高的踢腳，先向 K 和聽牌收費有它的好處。碰到對手特別大的反擊，再把同花、葫蘆各自放回來檢查。',
  },
  {
    id:'branch-turn-suits-two',title:'轉牌補成小兩對，何時能打超池？',
    aim:'用兩條翻牌路線，判斷最小兩對能不能主動向一對收費。',
    ...lesson('5d2d','兩對',freeDeuce,deuce,wet,wet+'-X',smallWet,wet+'-X-X-As',smallWet+'-C-As'),
    focusByNode:{[wet+'-X']:'ATo'},
    holding:'5d2d',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 5🔷2🔷 跟注。翻牌 K❤️T🔷5❤️，BB 過牌。轉牌 2❤️，兩對到手，同花也到了。這時翻牌 BTN 有沒有打那一小注，會直接改變 BB 的選擇。',
    question:'同樣是最小兩對，為什麼翻牌雙過時常打超池，跟過一注卻連小注也很少打？',
    feedback:'會擔心對手拿到同花很合理。不過兩條路的同花比例其實差不多。要理解這手，還要看有多少更差的成牌可以跟注、有多少聽牌值得收費，以及我們不打的時候誰可能自己下注。',
    sections:[
      {title:'拿同一手 52，兩次都有四分之三權益',followCombo:'5d2d',paragraphs:[
        '雙過時底池 5.7bb，兩家還有 27.9bb。BB 的 5🔷2🔷 幾乎都打 7.1bb，剩下大多打 4.75bb。如果翻牌 BTN 打 1.15bb，BB 這手有約 97% 跟注，轉牌底池 8bb，兩家剩 26.75bb。',
        '第二條路輪到 BB，幾乎每次過牌。看攤牌權益會有點意外，兩條路只差約 0.5%。即使把 5🔷2🔷 放回範圍，BTN 拿同花的機會也只是從約 5.9% 變成 6.4%。',
        '有一個差別確實會影響策略。8bb 裡 BB 沒有打 7.1bb 這個選項，只能打 1.6bb、4bb 或全下。先保留這個限制，再來看兩邊各帶了什麼牌進轉牌。',
      ],chart:chart('2❤️ 發出，BB 拿 5🔷2🔷 的權益與下注頻率',()=>[freeDeuce,deuce].flatMap((id,i)=>stats(id,'5d2d',line(i))),
        '中兩對後都很有機會贏到攤牌，主動收費的意願卻截然不同。用一個權益門檻決定要不要打，很容易漏掉這類牌。',mixed)},
      {title:'誰手上有比較多沒中的牌？',paragraphs:[
        '先不指定 52。兩家的牌按到達率配好，排除互相撞牌的組合，算目前連一對都沒有的比例。順子聽牌或只有一張紅心、又沒配到公共牌，都還是高牌。',
        '雙過時，BB 一半以上只有高牌。拿強牌打大，可以搭配一批攤牌不容易贏、又還能追的牌。比如 A❤️6🔷，碰到對手真有同花，河牌還能靠一張紅心反超。',
        '翻牌打過小注，BB 直接棄掉不少高牌，輪到轉牌，高牌反而集中在 BTN。BB 過牌有機會讓對手自己拿這批牌繼續打。即使手上有很好的兩對，也多了一個讓較弱牌放錢進來的方式。',
      ],chart:chart('轉牌 2❤️，兩家仍只有高牌的比例',()=>[freeDeuce,deuce].flatMap((id,i)=>
        ['BB','BTN'].map(pos=>[line(i)+' '+pos,made(id,pos,0)])),
        '兩條路上手持高牌較多的人換了。高牌裡還有同花聽牌、順子聽牌和可以攤牌的 A high，各自的下注動機也不同。')},
      {title:'翻牌打過的人，手上其實有更多 K',paragraphs:[
        '固定 BB 的 5🔷2🔷，剔除 BTN 不可能拿的牌。先挑出恰好一對 K，再挑兩對以上。跟過注再看到 2❤️，兩群比例竟然都比雙過時高。',
        '例如 K☘️5☘️ 在翻牌有八成多會打 1.15bb，連 3% 都不到會過牌。Q❤️J❤️ 有雙頭順加同花聽牌，也常選小注，現在已經中了同花。只看 BTN 留下很多 K 就決定出手，會漏掉跟在一起進來的強牌。',
        '反過來說，雙過後就算能跟注的 K 少一些，超過我們的牌也比較少。拿 52 打大，仍要靠 T 或帶一張紅心的牌願意繼續，不能預設對手拿到任何一手 K 都會跟注。',
      ],chart:chart('BB 拿 5🔷2🔷 時，BTN 兩段成牌各有多少？',()=>[freeDeuce,deuce].flatMap((id,i)=>[
        [line(i)+' 一對 K',share(id,'5d2d',(c,m)=>m===1&&c.includes('K'))],
        [line(i)+' 兩對以上',share(id,'5d2d',(_,m)=>m>=2)]
      ]),'52 是最小兩對。圖裡兩對以上還包含同樣拿到 52 的人，不能把整段直接當成落後的比例。')},
      {title:'一對 T 願意跟，我們想看到的是哪種 T？',paragraphs:[
        'BTN 拿 A🔷T☘️，河牌剩兩張 T 可以湊三條，三張 A 可以改成更大的兩對。還有三張 K 也得小心，公共牌配 K 時，對手用 K 和 T 組兩對，我們只能用 K 和 5。44 張裡合計輸八張。',
        '踢腳換成 J❤️，雖然點數小了，卻多了同花聽牌。扣掉重複的 T❤️，還多八張河牌能贏我們。這是拿小兩對不想讓對手免費看牌的理由，也能解釋為什麼對手可能願意跟大注。',
        '碰到已經成花的 Q❤️J❤️，還有兩張 5 和兩張 2 能湊葫蘆。碰到 K☘️2☘️ 反而更糟，來 2 時對方也是葫蘆，配 K 壓過我們配 5，只剩兩張 5 能贏。',
        '回頭看 A🔷T☘️，把自己手裡的 5🔷 換成 K🔷。河牌同樣發 K♠️，52 輸，K2 卻拿到葫蘆。原先要怕的三張 K，現在一張在手上，另兩張都是好牌。碰到同一手 AT，52 輸八張，K2 只輸五張。拿最小兩對想收費，得把公共牌配對後讓自己輸掉的牌也算進去。',
      ],chart:chart('發完 44 種河牌，5🔷2🔷 能分多少底池？',()=>['AdTc','JhTc','QhJh','Kc2c'].map(c=>
        ['對 '+boardText(c),versus(freeDeuce,'5d2d',c)]),
        '這四手在兩條路都有出現。單挑一手牌的勝率不隨翻牌行動改變，改變的是每種對手出現的分量。'),
        riverStudy:{board:nodes[freeDeuce].board,seats:['BB','BTN'],hands:[['5d2d','Kd2d'],['AdTc','JhTc','Kc2c']],initial:'Ks'}},
      {title:'分別跟自己的過牌比，這一注值多少？',paragraphs:[
        '雙過後，打 4.75bb 和 7.1bb 都比過牌多賺約 0.1bb。兩個大注彼此差距很小。實戰能認出這裡可以主動打大，比追求精準打到哪一個尺寸重要。',
        '翻牌 BB 過牌跟注後，兩種非全下尺寸都比過牌差。拿 52 過牌，可以把強牌留給之後的跟注或加注，也保留 BTN 把較弱部分拿來下注的機會。這個比較包含後續整條行動的價值，無法拆成每一個因素各貢獻多少。',
      ],chart:chart('5🔷2🔷 先下注相對於過牌的 EV 差',()=>[
        ['雙過 打 4.75',diff(freeDeuce,'5d2d','R4.75')],['雙過 打 7.1',diff(freeDeuce,'5d2d','R7.1')],
        ['跟注 打 1.6',diff(deuce,'5d2d','R1.6')],['跟注 打 4',diff(deuce,'5d2d','R4')]
      ],'各自和同一底池的過牌相比，才看得清楚先下注多賺多少。圖中沒有替第二條線假設一個超池下注。',null,'bb')},
    ],
    rule:'最小兩對想打大，先找會跟注又能反超的一對，再檢查對方有多少更大的兩對和同花。',
    transfer:'如果轉牌發 A♠️，翻牌雙過這個條件還夠不夠支持 5🔷2🔷 打大？',
    resolution:'這次 52 只有一對 5，QJ 已經成順，對手原先的 A high 也補成頂對。無論翻牌雙過或下注被跟，這手攤牌權益都只剩三成左右，幾乎都先過牌。',
  },
  {
    id:'branch-turn-suits-heart',title:'A6 都有一張紅心，放在 A 還是 6 差多少？',
    aim:'拆開阻擋最大同花、被跟後反超和過牌攤牌三種考量。',
    ...lesson('Ah6d','同花聽牌',draw,freeDraw,high,deuce,freeDeuce,wet+'-X',smallWet),
    holding:'Ah6d',
    intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 K❤️T🔷5❤️，BB 過牌，BTN 打 1.15bb 被跟。轉牌 2❤️，BB 再過。BTN 拿 A❤️6🔷，還只有 A high，底池已經有 8bb。',
    question:'把紅心從 A 移到 6，一樣再來一張紅心就有花。兩手能拿來打同樣多的第二槍嗎？',
    feedback:'A❤️ 的作用可以拆成兩件事。一件發生在對手拿牌時，另一件得等到河牌發出來。先看對手有哪些牌會從範圍裡消失，再來算兩手都遇到同一個對手時，哪幾張河牌有用。',
    sections:[
      {title:'三張紅心的公共牌，手上有一張還差一張',followCombo:'Ah6d',paragraphs:[
        'A❤️6🔷、A🔷6❤️、A🔷6🔷 都還沒有對子。前兩手有四張紅心，可以等最後一張。第三手就算河牌再發紅心，最多只有四張在公共牌上，自己用不到同花。',
        '再加一手 A❤️3❤️ 當對照。這手從翻牌就聽最大同花，轉牌 2❤️ 剛好補到。圖裡把每一手分別對上不撞牌的 BB 過牌範圍，算兩家從現在直接攤牌會分到多少。',
        '拿 A❤️6🔷 比拿 A🔷6❤️ 多 6.44% 的權益。這是對上大盲整段過牌範圍的平均值。碰到已經有同花的對手，差距還會這麼小嗎？',
      ],chart:chart('轉牌 2❤️，BTN 四手牌的攤牌權益',()=>aces.map(c=>[boardText(c),equity(draw,c)]),
        '前兩列都屬於 A6o，一手聽最大同花，另一手只聽小同花。第三列的 A🔷6🔷 雖然同花色，河牌卻不可能湊出五張方塊。')},
      {title:'同花總量很接近，最上面那一段呢？',paragraphs:[
        '拿 A❤️6🔷，大盲手裡不可能有 A❤️4❤️ 這類最大同花。拿 A🔷6❤️，能排除的是帶 6❤️ 的同花，A❤️4❤️ 又回來了。兩種底牌分別留下多少同花，可以直接用大盲還能拿到的牌來算。',
        '每次只扣掉 BTN 手上的兩張牌。圖上「最大」是「全部」裡面有 A❤️ 的部分，兩個比例都用當次 BB 的整個過牌範圍當分母。換哪一張紅心，總量幾乎不動，最大同花卻從完全沒有回到約百分之一。',
        'A❤️4❤️ 在翻牌就有接近八成會加到 5.55bb。小注只跟的這條路，本來就沒有留下太多這手牌。阻擋最大同花確實有用，但得看它原先有多少組能到這裡。',
      ],chart:chart('BB 過牌範圍中，全部同花與其中的最大同花',()=>aces.slice(0,2).flatMap(c=>[
        [boardText(c)+' 全部',share(draw,c,flush)],[boardText(c)+' 最大',share(draw,c,(x,m)=>m===5&&x.includes('Ah'))]
      ]),'兩手都會卡到對方的同花。單用「少了幾組同花」還解釋不了 A❤️ 的特殊性。')},
      {title:'大盲拿 Q❤️J❤️，哪一手還有七張勝張？',paragraphs:[
        'BB 的 Q❤️J❤️ 翻牌有九成多會跟 1.15bb，現在已經有僅次於 A 高的同花。BTN 拿 A❤️6🔷 時，桌上三張紅心、手上一張、對手兩張，還有七張紅心能追過去。拿 A🔷6❤️，七張紅心全都讓對方繼續領先。',
        '換成更常見的一對 T 加大紅心。對手拿 Q❤️T☘️，A❤️6🔷 有八張紅心和三張 A 可以贏。A🔷6❤️ 這邊，連 A❤️ 都會順便把對手補成更大的同花，只剩 A♠️ 和 A☘️。',
        '這九張的差距可以套用到所有一對嗎？換成 BB 的 6☘️5♠️，對手沒紅心，6❤️ 也能聽到好牌了。兩手從贏十一張和兩張，變成十二張和十一張。兩手都有九張紅心可贏，差在拿 A🔷6❤️ 時，三張 A 裡的 A❤️ 已經算在紅心裡，不能重複算。',
      ],chart:chart('固定兩手大盲底牌，發完河牌各能贏多少？',()=>['QhJh','QhTc'].flatMap(v=>
        aces.slice(0,2).map(c=>[boardText(c)+' 對 '+boardText(v),versus(draw,c,v)])),
        '大盲拿的 Q❤️J❤️ 和 Q❤️T☘️ 都沒和兩手 A6 撞牌。這次固定對手的底牌，只看紅心在 A 或在 6，會多出幾張能贏的河牌。'),
        riverStudy:{board:nodes[draw].board,seats:['BTN','BB'],hands:[['Ah6d','Ad6h'],['QhJh','QhTc','6c5s']],initial:'7h'}},
      {title:'同樣打 4.4bb，哪一手最需要打？',paragraphs:[
        'BTN 在 8bb 裡最常用 4.4bb。拿 A❤️6🔷 時，一對 5、沒紅心的 T 之類目前領先我們的牌，都得考慮願不願意跟注這個價格。即使遇到一對加紅心，剛才也看到有一部分河牌很好打。',
        '這手所有尺寸合計幾乎每次下注，A🔷6❤️ 降到約七成，A🔷6🔷 只剩兩成多。把 4.4bb 單獨拿出來，和每手自己的過牌相比，A❤️6🔷 的改善最大。A🔷6❤️ 兩個選項則相當接近。',
        '已經成花的 A❤️3❤️ 當然比 A❤️6🔷 更有價值。它過牌本來就能贏大部分底池，河牌還可能收到一注。所以只比較「現在打比過牌增加多少」，順序可以和平常的牌力排序不同。',
      ],chart:chart('轉牌打 4.4bb，相對過牌的 EV 差',()=>aces.map(c=>[boardText(c),diff(draw,c,'R4.4')]),
        '半詐唬的好處要和放棄的過牌價值一起算。圖中沒有把不同底牌的總收益混在一起排。',null,'bb')},
      {title:'翻牌都過，A high 本來就贏不少牌',paragraphs:[
        'A❤️6🔷 翻牌有約三成會過牌，所以也能走到另一條路。翻牌雙過，轉牌 2❤️，BB 又過。這時固定 A❤️6🔷，BB 過牌範圍裡約 54% 還是高牌。走過一次下注跟注，只剩約 27%。',
        '第一種情況，A high 本來就贏過不少沒中的牌，過牌能免費看河牌。第二種情況，一對的分量多得多，若只想靠攤牌贏，就常得先補到牌。這時下注多了一個讓一些比自己好的牌棄掉的機會。',
      ],chart:chart('BB 過牌後，BTN 的 A❤️6🔷 權益與下注頻率',()=>[freeDraw,draw].flatMap((id,i)=>stats(id,'Ah6d',line(i))),
        '同樣聽最大同花，權益較低的一條路反而更常下注。翻牌小注被跟後，大盲留到轉牌的高牌變少了，BTN 的 A high 也就比較難靠過牌贏到攤牌。',mixed)},
      {title:'轉牌換 A♠️，沒有紅心也常能打',paragraphs:[
        '回到翻牌被跟的 8bb 底池。轉牌改發 A♠️，現在三手 A6 都中頂對，公共牌只有兩張紅心。拿單張紅心就算河牌再來紅心，也湊不出五張了。',
        '這次三手攤牌權益都在 77% 左右，沒有紅心的 A🔷6🔷 也幾乎都打。能跟注的對手變成 K、T 或還有順子機會的牌。把 A❤️6🔷 兩次的高頻下注放在一起看，一次有機會打掉更好的牌，另一次卻能直接向更差的一對收費。',
      ],chart:chart('轉牌 A♠️，三種 A6 的總下注頻率',()=>aces.slice(0,3).map(c=>[boardText(c),bet(high,c)]),
        '單張紅心還是會移除某些對手的聽牌，但在這張轉牌，它已經不會讓自己多出同花聽牌的機會。','raise')},
    ],
    rule:'拿一張大花色牌半詐唬，先算排除了哪段強牌，再拿還能碰到的強牌實算一次河牌。',
    transfer:'下一次拿到小紅心，如果對手願意跟的 T 常帶更大的紅心，還能把每張紅心都算進去嗎？',
    resolution:'把對手的 T 具體配上一張 Q❤️，原先想等的紅心就全失效了。這類聽牌要更依賴對方棄牌，不能直接照搬 A❤️ 的打法。',
  },
  {
    id:'branch-turn-suits-five',title:'轉牌 A 把底對變成詐唬，反而讓一對 K 過牌',
    aim:'對照成花與補順的轉牌，找出底對值得拿來施壓的時機。',
    ...lesson('9d5d','底對',high,draw,freeDraw,wet+'-X',smallWet,smallWet+'-C-As',deuce),
    holding:'9d5d',
    intro:'30bb，BTN 開到 2.1bb，BB 跟。K❤️T🔷5❤️ 上，BB 過牌，BTN 拿 9🔷5🔷 打 1.15bb，BB 跟。轉牌 A♠️，BB 再過，底池 8bb。現在 BTN 最常打 6.65bb。',
    question:'一對 5 想把底池造大，那換成翻牌的頂對 K☘️2☘️ 呢？',
    feedback:'K2 只剩中對，這時幾乎都過牌。這兩手在翻牌都常用同一個小注，到了轉牌，A♠️ 和 2❤️ 卻讓兩手各自選了相反的方向。先找哪一批牌的處境變得最不舒服，再看誰值得去攻擊它。',
    sections:[
      {title:'兩張轉牌，剛好把下注的人對調',followCombo:'9d5d',paragraphs:[
        '翻牌 9🔷5🔷 大約七成打 1.15bb，K☘️2☘️ 約六成。先看 2❤️，K2 中兩對，幾乎都下注。95 還有一對 5，雖然多了公共牌 2 在它下面，卻一次也沒繼續打。',
        '換成 A♠️，K2 的攤牌權益還有 68%，95 只剩 29%。同樣輪到 BTN，這時反而由 95 幾乎每次下注。K2 想讓比它小的牌留在攤牌範圍，95 則有機會打掉比它大的牌。',
        '兩張轉牌都很常輪到 BTN 做決定。BB 在 2❤️ 過牌約 99%，這份解在 A♠️ 更是全部過牌。所以這裡的過牌範圍幾乎包含所有在翻牌跟注、又沒和轉牌撞到的底牌。',
      ],chart:chart('BB 過牌後，BTN 的總下注頻率',()=>[draw,high].flatMap((id,i)=>
        ['9d5d','Kc2c'].map(c=>[(i?'A♠️':'2❤️')+'／'+boardText(c),bet(id,c)])),
        '在 2❤️，兩對能向一對收費。在 A♠️，得先問還有多少比 K 弱的牌肯跟注大注。','raise')},
      {title:'A♠️ 上來，哪一家少掉更多高牌？',paragraphs:[
        '不指定 95 或 K2，用兩家到達這裡的完整範圍，按合法配對的機會來算。高牌包含還沒配對也沒成順、成花的聽牌。這樣能看出原先沒中的那批牌，哪一邊在兩張轉牌上差得比較多。',
        '2❤️ 和 A♠️ 相比，BTN 只有高牌的比例差了將近 20%，BB 相差不到 10%。翻牌 BTN 拿不少 A high 打小注，轉牌 A 把這批牌推到頂對。兩張轉牌各自排除不同的底牌，所以這段差距不能直接當成中 A 的比例。',
        'A♠️ 還讓 QJ 成順。BB 約有 4.1% 順子，BTN 約 3.1%。所以即使 BTN 可以常用 A 做價值下注，對手也保有不少最強牌，河牌遇到大動作仍要小心。',
      ],chart:chart('兩家都走到轉牌 BB 過牌，只剩高牌的比例',()=>[draw,high].flatMap((id,i)=>
        ['BB','BTN'].map(pos=>[(i?'A♠️ ':'2❤️ ')+pos,made(id,pos,0)])),
        'BTN 的進步集中在原先較弱的那一頭。高牌減少幅度較大，和最大順子的比例較高，並不一定會一起發生。')},
      {title:'把一對 T 單獨挑出來',paragraphs:[
        '現在固定 BTN 的 9🔷5🔷，扣掉撞牌的組合再看 BB。翻牌 Q🔷T☘️ 面對 1.15bb 有 98% 跟注。到了 A♠️，原來中對變成第三對，對手多出一整批能打價值的 A。',
        '這時如果打 6.65bb，對方拿 T 要決定該不該為一對付八成多底池。就算只有其中一部分放棄，對 95 都很有幫助。換成 K2，這些 T 原來就輸給我們，把它們打掉的好處小得多。',
        '別漏掉 BB 最強的那一段。95 沒有 Q 或 J，擋不住任何一組最大順子。它之所以值得研究，就在於即使這個阻擋條件很差，解裡仍然大量下注。',
      ],chart:chart('固定 9🔷5🔷，大盲有多少一對 T 和強成牌？',()=>[draw,high].flatMap((id,i)=>[
        [(i?'A♠️':'2❤️')+' 一對 T',share(id,'9d5d',oneTen)],
        [i?'A♠️ 順子':'2❤️ 同花',share(id,'9d5d',(_,m)=>m===4||m===5)]
      ]),'約四分之一是一對 T，指的是可能面對壓力的牌有多少。實際會棄多少，還要看對手面對指定價格的打法。')},
      {title:'翻牌沒中的 QJ，現在跟 95 差多遠？',paragraphs:[
        '挑一手 Q🔷J🔷，翻牌大約 95% 會跟小注。2❤️ 上來，它還要等 A 或 9，也能靠 Q、J 配對反超。因為我們拿走一張 9，這些牌加起來有十三張。讓它免費看河牌，9🔷5🔷 仍能贏 31 張。',
        '改成 A♠️，Q🔷J🔷 已經是最大順子，95 一張河牌也贏不了。拿來對照的 Q🔷T☘️ 反而很穩定，兩張轉牌上，95 都需要剩下兩張 5 或三張 9 才能贏。',
        '這就是兩類對手的差別。QJ 從落後變成完全壓住我們，原先等攤牌就能拿到的錢變少了。T 依然領先我們，卻得面對更多能做價值下注的 A，才是比較值得施壓的對象。',
      ],chart:chart('9🔷5🔷 對同樣兩手 BB 底牌的權益',()=>[draw,high].flatMap((id,i)=>
        ['QdJd','QdTc'].map(v=>[(i?'A♠️':'2❤️')+' 對 '+boardText(v),versus(id,'9d5d',v)])),
        '不需要假設最大順子會被打掉。這一注能不能賺，還要看對手中間那大段牌能留下多少。'),
        riverStudy:{board:nodes[high].board,seats:['BTN','BB'],hands:[['9d5d','Kc2c'],['QdTc','QdJd','JhTc']],initial:'5c'}},
      {title:'哪一張轉牌打錯的代價比較高？',paragraphs:[
        '同樣在 8bb 裡打 6.65bb，用各自過牌的 EV 當基準。A♠️ 上，95 主動打大多賺約 0.03bb。K2 打大反而少賺約 0.06bb，符合它想留下較差一對的考量。',
        '真正拉開差距的在 2❤️。95 拿不出紅心，沒有把同花擋掉，也沒辦法靠河牌做同花。面對一手 Q❤️J❤️，連補 9 或 5 都救不了。硬把 6.65bb 打出去，比過牌少約 0.44bb。',
      ],chart:chart('同樣打 6.65bb，比過牌多賺多少？',()=>[draw,high].flatMap((id,i)=>
        ['9d5d','Kc2c'].map(c=>[(i?'A♠️':'2❤️')+'／'+boardText(c),diff(id,c,'R6.65')])),
        '先學會避開 2❤️ 上拿沒紅心的 95 繼續打大。至於 A♠️ 要分多少給大注，過牌和下注的收益接近得多。',null,'bb')},
      {title:'如果翻牌雙過，小對還有多少攤牌價值？',paragraphs:[
        '最後固定 2❤️。翻牌雙過，轉牌 BB 又過給 BTN，9🔷5🔷 有接近六成權益，偶爾打 1.15bb，主要還是過牌。翻牌被跟，權益掉到三成六，這次全過。',
        '第一條路有很多更差的高牌可以讓它們留著，第二條路遇到更多一對和同花，想打掉更好的一對又沒有合適的紅心。兩次都想過牌，背後理由已經改變了。',
      ],chart:chart('轉牌 2❤️，兩條路的 9🔷5🔷 權益與下注頻率',()=>[freeDraw,draw].flatMap((id,i)=>stats(id,'9d5d',line(i))),
        '攤牌價值變低，只代表更想找機會。還要確認新公共牌讓哪一批領先自己的手牌開始難受。',mixed)},
      {title:'對手拿 T 跟得太多，最先該改哪一手？',paragraphs:[
        '回到轉牌 A♠️。先只看 BB 恰好一對 T 的局，假設我們都打 6.65bb。把整批 T 從全部棄牌換成每次都跟注，河牌兩家都過。這樣算的是對手改變選擇有多大影響，沒有假定解裡真的會棄掉所有 T。',
        '對手棄牌就拿到 8bb。跟注後底池是 21.3bb，乘上我們的權益，再扣掉剛投的 6.65bb。要比對手棄牌賺得更多，得分回超過 14.65bb，也就是約 69%。',
        '每手各自扣掉撞牌的 T，按 BB 翻牌跟注、轉牌過牌留下的分量平均。95 對這批牌只有約 11%，K2 卻有 84%。如果發現對手連沒有好聽牌的 T 都會跟，先減少靠打掉 T 才能賺的 95。至於 K2 能不能多拿一些價值，還得把對手願意繼續的 A 和順子放回去看。',
      ],chart:chart('只遇到一對 T，對方跟注比棄牌讓 BTN 多賺多少？',()=>['9d5d','Kc2c'].map(c=>
        [boardText(c),callInsteadOfFold(c)]),
        '這裡每次都遇到 T。要估計整手下注的收益變化，還要看 T 出現的比例、實際多跟哪些組合，以及河牌有沒有後續行動。',null,'bb')},
    ],
    rule:'把小對轉成詐唬前，找一批本來贏你、現在卻得面對很多更強價值牌的中間牌。',
    transfer:'如果對手拿一對 T 遇到大注也很少放棄，這兩手要怎麼重新評估？',
    resolution:'95 靠打掉 T 多贏的機會變少，K2 卻多了能收費的對象。這是調整方向，還要看對方拿 A、K 和順子如何回應，才能決定實際應該改多少。',
  },
];
