import nodes from './data.js';
import {openingID} from './opening-book.js';
import {gap,handCombos,handEV,pct} from './frequency.js';

const seat=(p,d)=>openingID('single',d,p);
const raise=a=>a.code.startsWith('R')&&!a.jam;
const size=id=>nodes[id].actions.find(raise).code;
const gain=(id,h)=>gap(id,h,size(id),'F');
const pushOverOpen=(id,h)=>gap(id,h,'RAI',size(id));
const difference=(a,b)=>+(a-b).toFixed(5);

function preciseRate(id,hand,match=a=>a.jam){
  const n=nodes[id];
  const index=n.actions.findIndex(match);
  const share=hand?n.hands[hand].freq[index]:n.actions[index].freq;
  return +(share*100).toFixed(4);
}

function study(position,depth,hand,depths,others=[]){
  const decisions=[seat(position,depth),...depths.map(d=>seat(position,d)),...others.map(p=>seat(p,depth))];
  return {
    openingStudy:{book:'single',seat:position,depth,hand},
    focus:hand,nodeIds:[...new Set(decisions)]
  };
}

// Keep the hand tables lazy when a reader only opens the course directory.
function plot(label,unit,calculate,insight,colors=null){
  let rows;
  return {label,unit,get rows(){return rows??=calculate()},insight,colors};
}

const byDepth=(position,depths,value)=>depths.map(d=>[d+'bb',value(seat(position,d))]);
const byHand=(hands,value)=>hands.map(h=>[h,value(h)]);
const early=[11,13,15,16,19];
const kings=['UTG','LJ','HJ','CO','BTN'];

const kingTen={
  id:'single-king-ten',title:'16bb 的 LJ 為什麼推 KTs，卻留下 KQs 小開？',
  tags:['Single Size','ChipEV','開池','LJ','同花大牌','全下'],
  ...study('LJ',16,'KTs',early,kings),
  intro:'八人等碼，前面兩家都蓋了。你在 LJ 拿 K♠️T♠️，後面還有五家。剩 16bb 時，這手牌大約四次有三次直接推。把 T 換成 Q，反而每次都只開到 2bb。多了兩點踢腳，怎麼下注還變小了？',
  question:'把兩手牌都推進去，哪一手賺得比較多？',
  feedback:'答案還是 KQs。它全下比蓋牌多賺 0.66bb，KTs 只有 0.19bb。要解釋為什麼 KQs 很少這樣打，還少算了一筆。當你可以只開到 2bb，直接推等於放棄了什麼？',
  sections:[
    {
      title:'先把 KTs 留在同一個座位',
      paragraphs:[
        '這篇用 Single Size 的 ChipEV 解。從 11bb 看到 19bb，LJ 每次都能選擇蓋牌、開到 2bb 或全下。這樣比較有個好處，至少第一手加注的價格固定了。先點下方的 15bb，再往右移一格。',
        '剩 15bb，全下比小開多賺 0.0147bb。多拿一個盲注，差距只剩 0.0017bb。到 19bb，直接推還有正的期望值，小開卻已經領先約 0.108bb。要找的是兩種打法交換先後的區間，只看全下從哪裡開始虧錢，會晚很多。'
      ],
      chart:plot('LJ 拿 KTs，直接全下的比例','%',
        ()=>byDepth('LJ',early,id=>preciseRate(id,'KTs')),
        '11、13、15bb 都整手推，三個碼量犯錯的代價卻不同。13bb 改小開少賺約 0.08bb，15bb 只差不到 0.02bb。','jam')
    },
    {
      title:'兩頭都想小開，中間那一格為什麼想推？',
      paragraphs:[
        '把籌碼拉回 16bb。這次固定第一張是 K，第二張從 9 一路加到 Q，花色都相同。圖上用全下的 EV 減掉小開的 EV，正數表示推更賺。先看最左邊和最右邊各少了多少。',
        '拿 K9s 推，遇到 KT 以上的 K 同時中頂對，踢腳常常幫不上忙。你可以用 2bb 試著拿池，碰到強烈反擊再決定值不值得付剩下的 14bb。KQs 也小開，理由卻多了一層。讓 KJ、QJ 用較便宜的價格進來，兩家打中同一張高牌時，自己更有機會多收一筆。'
      ],
      chart:plot('16bb LJ，全下比開到 2bb 多賺多少','bb',
        ()=>byHand(['K9s','KTs','KJs','KQs'],h=>pushOverOpen(seat('LJ',16),h)),
        'KTs 和 KJs 一正一負，兩格都差不到 0.004bb。判斷錯 K9s 或 KQs 要付的代價，反而明顯大得多。')
    },
    {
      title:'全下把對手趕走，趕走哪些牌最划算？',
      paragraphs:[
        '假設大盲拿 A7o。你拿 KTs 小開，對方補 1bb 就能看翻牌。要是他面對全下會蓋，原本能靠一張 A 高贏到攤牌的牌，就失去了實現勝率的機會。換成他拿 K8s，讓他棄牌也能收下底池，但你同時少了一個中 K 後踢腳落後的對手。',
        '再把自己換成 KTo。擋住 KK、TT 的組合數沒變，遇到肯接推的牌卻少了同花這條贏法。譬如 K♠️T♠️ 遇到 A❤️K🔷，牌面來三張黑桃就能用兩張底牌成花。K♠️T❤️ 要靠一張黑桃成花，桌面得有四張黑桃。'
      ],
      chart:plot('16bb LJ，直接推相對棄牌的 EV','bb',
        ()=>byHand(['KTs','KTo','KQs','KQo'],h=>gap(seat('LJ',16),h,'RAI','F')),
        'KTs 換成 KTo，推的收益少了約 0.51bb，從正數變成負數。兩手都擋住一張 K，差別還要從被跟注以後找。')
    },
    {
      title:'只剩兩盲，能放心把 KTs 推出去嗎？',
      paragraphs:[
        '如果全下的好處在於讓人蓋牌，後面的人越少，這個好處應該越大吧？再想一步，移到 BTN 之後，小開也更容易直接贏。就算有人跟，翻後每一街都能先看對方怎麼做。',
        '假設大盲跟了，翻牌來 T🔷7❤️3☘️。BTN 拿 KTs 可以決定要先收一街，還是過牌留住更弱的牌。從 LJ 開池，後面的 CO 或 BTN 也可能跟進，這些人翻後都排在你後面。座位會改變留下籌碼的價值。這是解讀差距的線索，圖上的 EV 已經把各種回應合計在一起。'
      ],
      chart:plot('同樣 16bb 拿 KTs，全下減去開到 2bb 的 EV','bb',
        ()=>kings.map(p=>[p,pushOverOpen(seat(p,16),'KTs')]),
        '到了 CO 還有約九成會推，BTN 卻全部小開。兩個位置都能選 2bb，換到 BTN 後小開多賺約 0.097bb。')
    }
  ],
  transfer:'16bb 在 LJ 拿 KJs，只開到 2bb，會放掉一筆很大的全下收益嗎？',
  resolution:'兩種打法都賺約 0.3bb，小開還多了 0.0037bb。更需要防的是把旁邊的 KTo 也圈進全下範圍。它小開接近打平，全下卻虧了 0.32bb。',
  rule:'看到某一手推得特別多，先拿旁邊兩格比全下和小開的差額。再把花色拆開，確認哪一手被跟之後還承受得起這個價格。'
};

const wheel=[16,19,22,26,28];
const aceFour={
  id:'single-ace-four',title:'BTN 剩 22bb，A4s 幾乎都推，A5s 卻幾乎都小開',
  tags:['Single Size','ChipEV','開池','BTN','同花 A','全下'],
  ...study('BTN',22,'A4s',wheel),
  intro:'八人桌一路蓋到 BTN，兩盲跟你都剩 22bb。拿到 A🔷4🔷，你打算直接全下。發牌員把 4 換成 5，你還會照樣推嗎？這兩手都擋著一張 A，都能做成最大的同花，也都能用兩張底牌湊成 A 到 5 的順子。',
  question:'有這麼多共同點，為什麼兩格顏色完全不同？',
  feedback:'先把最容易想到的解釋拿掉。A5s 拿去推，賺得比 A4s 更多。真正把它們分開的是，換成 A5s 之後，只開到 2bb 的收益提升得更快。',
  sections:[
    {
      title:'從整個 BTN 的全下範圍，找到最突出的那一格',
      paragraphs:[
        '這組 Single Size 的 ChipEV 解，22bb 輪到 BTN 開池，整體只有約 1.73% 直接推。這麼少的牌，實戰上很容易全部改成小開。先把 A2s 到 A6s 排開，觀察留下來推的牌集中在哪裡。',
        '「拿到 A4s 有多常推」和「看到 BTN 全下，他有多常拿 A4s」分母不同。A4s 只有四種花色組合。即使四組都推，另外還有六組 33，還有 A8o、44 等只拿一部分去推的牌。讀對手的範圍，記得把每一格乘回可用的組合數。'
      ],
      chart:plot('22bb BTN，拿到各手同花 A 時的全下比例','%',
        ()=>byHand(['A2s','A3s','A4s','A5s','A6s'],h=>preciseRate(seat('BTN',22),h)),
        'A4s 是一個孤立的高點。即使只往下換成 A3s，平均八次也只剩一次會全下。把所有小同花 A 一起推，會把這段範圍擴得太寬。','jam')
    },
    {
      title:'多一點踢腳，哪一條行動線受益比較大？',
      paragraphs:[
        '把棄牌當成零。A4s 推出去賺 0.438bb，小開賺 0.424bb。換成 A5s，小開要反超，靠多賺一點錢還不夠。它得比全下多改善 0.014bb，才能把原本的落差補回來。',
        '實際上全下多賺約 0.124bb，小開多賺約 0.147bb。小開追上了 0.023bb，剛好超過原本落後的 0.014bb。策略表從幾乎全推變成幾乎全小開，只需要兩條非常接近的收益曲線交換先後。'
      ],
      chart:plot('同一個決策，分別比較全下和小開相對棄牌的 EV','bb',()=>{
        const id=seat('BTN',22);
        return ['A4s','A5s'].flatMap(h=>[[h+' 推',gap(id,h,'RAI','F')],[h+' 開 2bb',gain(id,h)]]);
      },'先在同一手牌裡比較兩種行動，再沿同一種顏色看踢腳的影響。A5s 兩條長條都更長，領先的顏色卻換了。',['jam','raise','jam','raise'])
    },
    {
      title:'只用「擋住強 A」來選全下牌，會多推哪些組合？',
      paragraphs:[
        '拿走一張 A，單一對手可能有的 AA 從六組變三組，AK 從十六組變十二組。A4o 和 A4s 都辦得到。把 4 換成 5，少掉的三組口袋對則從 44 換成 55。光知道擋掉哪三組，還得問對手願意用哪些牌接推、哪些牌只願意跟小開。',
        '假設對手拿 A♠️Q☘️，桌面發出 K🔷8🔷2❤️。拿 A🔷4🔷 還能靠一張方塊做成最大的同花，拿 A🔷4♠️ 就得連續兩張方塊。全下時一定能看完五張公牌。只開 2bb 時，同花的價值還包括在 BTN 可以選擇過牌看下一張，或帶著聽牌下注。'
      ],
      chart:plot('22bb BTN，直接推比開到 2bb 多賺多少','bb',
        ()=>byHand(['A4s','A4o','A5s','A5o','33'],h=>pushOverOpen(seat('BTN',22),h)),
        '把 A4s 的打法搬給 A4o，一次少賺約 0.234bb。反過來，33 完全沒擋住 AA、AK，全下卻比小開多約 0.131bb。')
    },
    {
      title:'如果再多 4bb，這個例外還要留嗎？',
      paragraphs:[
        '把 BTN 的 A4s 固定，小開都只放 2bb。兩盲全蓋的時候，不管你推多少，收到的都是原本那 2.5bb。從 22bb 加深到 26bb，多押的 4bb 只有遇到跟注才會進入攤牌底池。',
        '把這四個盲注留在身後，碰到再加注還能重新評估，對方只跟也能帶著位置和同花潛力打翻後。26bb 推仍比蓋牌多賺 0.372bb，但小開已經賺到 0.501bb。這裡只知道兩種打法的總收益，無法單靠這些數字拆出大盲多蓋了哪幾手。'
      ],
      chart:plot('BTN 拿 A4s，全下減去小開的 EV','bb',
        ()=>byDepth('BTN',wheel,id=>pushOverOpen(id,'A4s')),
        '19bb 推的優勢比 16bb 還大，到了 26bb 方向反過來。這組解能把轉折夾在 22 到 26bb 之間，不能精確指定哪一個大盲。')
    }
  ],
  transfer:'假設只願意保留一個 22bb 的全下例外，會先挑 A4s 還是 33？',
  resolution:'在原解的對手策略下，33 改成小開，每次少約 0.131bb，A4s 只少約 0.014bb。33 還有六組，比 A4s 多兩組。以減少簡化代價為目標，先保留 33。整段範圍改過以後，對手如何重新調整還得另外求解。',
  rule:'挑選少量全下牌，先看把這手牌改成小開會少賺多少，再乘上它出現的機會。這樣才知道哪一格值得特別記。'
};

const middle=[22,26,28,32,45];
const queenEight={
  id:'single-queen-eight',title:'UTG+1 一直開到 2bb，Q8s 怎麼慢慢換成了 65s？',
  tags:['Single Size','ChipEV','開池','UTG+1','同花連張','邊界牌'],
  ...study('UTG+1',28,'Q8s',[...middle,38]),
  intro:'八人桌 UTG 蓋牌，輪到你拿 Q❤️8❤️。22bb 幾乎每次都開，45bb 卻全部放掉。換成 6❤️5❤️，剛好朝相反的方向走。兩手都是四組，放在範圍表裡，像是把一格從左上搬到右下。',
  question:'籌碼變深，能把原本的範圍直接往外擴一圈嗎？',
  feedback:'先把開池的價格固定住。這些 Single Size 的 ChipEV 解，UTG+1 從 22 到 45bb 都開到 2bb。整體開池率兩端只差大約半個百分點，範圍裡願意留下來的牌卻換了一批。',
  sections:[
    {
      title:'先看一張 Q 撐得住多少籌碼',
      paragraphs:[
        '拿 Q8s，最常讓你願意繼續的翻牌之一是 Q 高。假設只剩大盲跟，翻牌來 Q♠️5🔷2☘️，底池 5.5bb。起手 22bb，身後還有 20bb，大約是底池的 3.6 倍。起手 45bb，身後變成 43bb，接近底池的 7.8 倍。',
        '翻牌一樣都是頂對。假設對方願意用 5x 跟一次，你仍然能收這一筆錢。多出來的 23bb 要怎麼收？如果再打一條街，5x 開始蓋，Q9、QT 還在，繼續把底池做大就會遇到踢腳問題。籌碼多了一倍，頂對能向弱牌收的錢不會自動跟著翻倍。'
      ],
      chart:plot('UTG+1 拿 Q8s，開到 2bb 的比例','%',
        ()=>byDepth('UTG+1',middle,id=>pct(id,raise,'Q8s')),
        '從 22 到 32bb，Q8s 已經少開八成以上。這幾個點，小開與棄牌的 EV 都只差不到 0.001bb。頻率移動很遠，決策本身一直貼著打平線。','raise')
    },
    {
      title:'65s 在等什麼樣的翻牌？',
      paragraphs:[
        '把手牌換成 6❤️5❤️。先不談同花，單看兩張底牌一起做成的順子。公牌湊出 234、347、478 或 789，分別能做成 6、7、8、9 高的順子。Q8s 要兩張都用上，只能等 9、T、J。',
        '再看順子的大小。桌面是 3🔷4♠️7☘️，65 就是當下最大的順子。換成 9🔷T♠️J☘️，Q8 雖然也中了順子，碰到 KQ 卻已經輸了。深碼時能不能放心把最後幾十個盲注投進去，對這些低頻率的大底池特別重要。'
      ],
      chart:plot('同一個座位拿 65s，開到 2bb 的比例','%',
        ()=>byDepth('UTG+1',middle,id=>pct(id,raise,'65s')),
        '22bb 開 65s 約虧 0.052bb。26bb 已經接近打平，到 28bb，65s 的小開頻率超過 Q8s。留意轉折落在哪個區間。','raise')
    },
    {
      title:'那麼 Q 高同花牌，可以一起往回收嗎？',
      paragraphs:[
        '固定 45bb，第一張留 Q，只把第二張從 7 換成 8，再換成 9。每一手都擋住一張 Q。遇到對手拿 Q8，自己從 Q7 換成 Q9，在剛才那張 Q 高翻牌上，原本需要追的牌就成了領先的牌。',
        'Q9 還增加一種兩張底牌一起做順的方式。除了 8、T、J，桌面出 T、J、K 也有順子。這不保證每次都拿到最大順，但多了一批可以繼續打的牌面。踢腳和連結性同時改善，不能把整個差額都算在其中一項。'
      ],
      chart:plot('45bb UTG+1，小開相對棄牌的 EV','bb',
        ()=>byHand(['Q7s','Q8s','Q9s'],h=>gain(seat('UTG+1',45),h)),
        'Q8s 只差約 0.008bb，Q7s 卻差將近 0.075bb。往上多留一格，Q9s 又有約 0.079bb 的收益。實戰可以先把這兩端分清楚。')
    },
    {
      title:'同花連張越大，就應該開得越勤嗎？',
      paragraphs:[
        '從 54s 一路排到 98s。若只考慮中一對的大小，應該越往右越好。可是拿 87s 在 28bb 約開八成，38bb 約開一半，45bb 只剩約三成半。和 65s 相比，兩條線甚至交換了順序。',
        '原因可以從同一張牌面想。翻牌 9🔷T♠️J☘️，87 有順子，Q8 和 KQ 卻都比它大。反過來，若只翻出一張 8，87 有時能贏靠 7 或 6 湊成的一對。這兩股力量可能朝相反方向走。要知道哪一種局面實際多賺多少，還得繼續拆翻後的分支。'
      ],
      chart:plot('45bb UTG+1，五手同花連張的小開頻率','%',
        ()=>byHand(['54s','65s','76s','87s','98s'],h=>pct(seat('UTG+1',45),raise,h)),
        '65s、76s、87s 的頻率依序降低，三手小開卻都在打平上下 0.001bb 以內。這麼小的差距可能包含求解誤差，不需要硬把三手排出強弱。','raise')
    }
  ],
  transfer:'如果記得 45bb 可以開 65s，拿 65o 也有一樣多的方法做成順子，能一起開嗎？',
  resolution:'65o 的確保留了四種順子，但少掉兩張底牌同時參與的同花與聽牌。45bb 小開約虧 0.293bb。再考慮不同花有十二組，把這一格加進去的影響，遠大於同花連張之間的細部配比。',
  rule:'複習開池範圍，先找幾乎一樣寬的兩個碼量，再看哪些手牌進來、哪些退出。用隔壁一格和不同花版本檢查界線，避免把邊界上的混合策略推廣到整類牌。'
};

const blindDepths=[22,26,28,32,38];

function againstBestBlindLine(id,hand){
  const alternative=Math.max(handEV(id,hand,'C'),handEV(id,hand,size(id)));
  return difference(handEV(id,hand,'RAI'),alternative);
}

const blindFours={
  id:'single-blind-fours',title:'SB 推得越來越少，為什麼 44 在 32bb 又推了一半？',
  tags:['Single Size','ChipEV','SB','BB','盲注戰','補盲','小對子'],
  ...study('SB',32,'44',blindDepths),
  intro:'八人桌，前面六家都蓋。你在小盲拿 4♠️4🔷，大盲跟你一樣深。從 28bb 大多補盲，到 32bb 突然要拿一半去推，再多幾個盲注又不推了。實戰上值得為這個轉折多背一條規則嗎？',
  question:'從兩個方向看同一手牌，會得到不同的答案',
  feedback:'拿到 44 的人，應該比較直接推和留後手能差多少 EV。坐在大盲看到小盲推的人，則需要知道 44 占這段範圍多少組。前一個差距可以很小，後一個占比卻相當可觀。',
  sections:[
    {
      title:'先估計整體有多少手牌想直接打光',
      paragraphs:[
        '這五個碼量都用 Single Size 的 ChipEV 解。SB 已經放了 0.5bb，可以蓋牌、再補 0.5bb、加到 3bb 或直接推。先將起手牌選成「整個範圍」，從 22bb 往右看。這次連小盲的加注尺寸也固定了。',
        '只看大盲棄牌的結果，SB 拿到原本的 2.5bb。改成 32bb 以後，這筆錢沒增加，願意讓對手用整個後手接推的手牌就變少了。不過底池裡那 2.5bb 不能直接拿來跟零比。小盲還能用半個大盲爭取看翻牌的機會。'
      ],
      chart:plot('所有人都蓋到 SB，直接全下的比例','%',
        ()=>byDepth('SB',blindDepths,id=>preciseRate(id)),
        '28bb 到 32bb，直接推從約 3.6% 降到 1%。到了 38bb，仍有全下按鈕，但平均一萬次輪到小盲，連一次都用不到。','jam')
    },
    {
      title:'把觀察對象換成 44，方向突然反過來',
      paragraphs:[
        '28bb 的 44 大約七成補盲、三成加到 3bb，直接推的比例只有萬分之一。32bb 卻有一半的 44 拿去推。假如你只看到前一張圖，很容易把這一格也跟著往下調。',
        '拿 44 對上 KQ，翻前還領先。若補盲讓對手看翻牌，三張牌只要有 K 或 Q，就有可能反超你。推走這類有兩張高牌的組合很有價值。問題是肯接的範圍裡還有更高的口袋對，例如對方拿 77，翻牌來 6🔷3❤️2☘️，你雖然多了一個卡順聽牌，攤牌時仍得想辦法反超那一對 7。'
      ],
      chart:plot('已知 SB 拿 44，直接全下的比例','%',
        ()=>byDepth('SB',blindDepths,id=>preciseRate(id,'44')),
        '32bb 的全下範圍雖然縮小，44 反而成了常見成員。這個現象值得查，但還不能推論多拿 4bb 讓全下本身變得更賺。','jam')
    },
    {
      title:'從 28bb 到 32bb，全下其實也少賺了',
      paragraphs:[
        '把三種入池方式放回來。28bb 全下賺 1.206bb，補盲賺 1.277bb，小開賺 1.276bb。你若只看到直接推比蓋牌多賺一個大盲，會漏掉補盲還能再多賺的 0.071bb。',
        '到 32bb，全下只剩 1.086bb。它會重新出現，關鍵在於補盲和小開的收益也往下掉，而且掉得更多。三個行動現在都在 1.08bb 附近。要確認是大盲接推、對補盲加注，還是翻後的哪一段策略帶來差異，得再看相應的回應範圍。'
      ],
      chart:plot('44 全下的 EV，減掉補盲與加到 3bb 中較高的 EV','bb',
        ()=>byDepth('SB',blindDepths,id=>againstBestBlindLine(id,'44')),
        '32bb 直接推只領先約 0.0013bb，這麼小的差異可能包含收斂誤差。回到 28bb 或加深到 38bb，硬推的代價才明顯拉大。')
    },
    {
      title:'現在坐到 BB，看到小盲推 32bb',
      paragraphs:[
        '先把 44 和 A9o 擺在一起。44 有六個花色組合，每組大約一半會推。A9o 有十二組，每組只有大約四分之一會推。兩手的全下頻率差一倍，最後送到你面前的組合數卻幾乎一樣。',
        '先算各手牌在前六家棄牌後還有幾組，這就是到達權重。每手都乘上它的全下比例，再把全部加起來，約有 13.76 組。44 貢獻其中約 3.05 組，占了兩成多。這是還沒看大盲底牌時的組成。假設你手上有一張 4，原本六組 44 就只剩三組，接下來還要同步移除其他含 4 的牌。'
      ],
      chart:plot('32bb 小盲全下範圍中，權重最大的五手牌',' 組',
        ()=>byHand(['44','A9o','A2o','33','22'],h=>handCombos(seat('SB',32),h,'RAI')),
        '把 44 的全下比例簡化成零，對小盲這一手的直接收益影響很小。對大盲來說，原本推牌範圍裡很大一段小對子卻消失了。','jam')
    }
  ],
  transfer:'同樣是小對子，32bb 拿 55 可以跟著 44 推一半嗎？',
  resolution:'55 全下比蓋牌多賺約 1.347bb，比 44 推得還賺。但它補盲能賺到 1.392bb，領先約 0.045bb。往上多一級，能留著打的價值也跟著變了。',
  rule:'自己選打法，拿全下和最好的留後手方案比。推估對方有什麼，改看加權後的組合數，再依自己的底牌扣掉不可能出現的組合。'
};

const deep=[55,70,130,160,200];
const premiumSeats=['UTG','UTG+1','LJ','HJ','BTN'];
const priceLabel=id=>size(id).slice(1)+'bb';
const aceGap=id=>difference(gain(id,'AQs'),gain(id,'AKo'));

const premium={
  id:'single-premium',title:'UTG 打到 200bb，為什麼開 AQs 比 AKo 賺得多？',
  tags:['Single Size','ChipEV','UTG','深碼','同花 A','AKo','AQs'],
  ...study('UTG',200,'AKo',deep,[...premiumSeats,'CO']),
  intro:'你在八人桌第一個行動，拿到 A♠️K🔷 或 A❤️Q❤️，兩手牌當然都會開。只看開池表，從 55bb 到 200bb 都是同一個顏色。但如果這兩手各發給你一百次，哪一份牌能幫你多贏一些籌碼？',
  question:'55bb 選 AKo，到了 200bb，答案換成了 AQs',
  feedback:'先說清楚比較方式。輪到 UTG，拿 AQs 開池，比拿同一手牌蓋掉多賺多少？再替 AKo 做一次同樣的計算。比較的是兩手牌各自開池的收益，沒有讓它們互相全下比勝率。',
  sections:[
    {
      title:'先找出是哪一手的收益在變',
      paragraphs:[
        '這裡用 Single Size 的 ChipEV 解。55bb 時，AKo 開池比蓋牌多賺約 1.58bb，AQs 約 1.13bb。到了 200bb，AQs 還有約 1.10bb，AKo 卻降到 0.70bb。名次交換的過程中，AQs 幾乎沒動。',
        '55 和 70bb 都開到 2bb。130、160 和 200bb 則都開到 2.1bb。中間同時換了價格，也少了好幾個碼量的觀察點。能確定的是，後面三組價格固定以後，AQs 領先的幅度還在增加。'
      ],
      chart:plot('UTG 的 AQs 開池收益減掉 AKo，正數代表 AQs 領先','bb',
        ()=>deep.map(d=>{const id=seat('UTG',d);return [d+'bb · 開 '+priceLabel(id),aceGap(id)]}),
        '70bb 仍是 AKo 領先，130bb 已換成 AQs。只靠這五個點，無法判定在 100bb 剛好是哪一手領先。')
    },
    {
      title:'把 AKo 換成 AKs，還會輸給 AQs 嗎？',
      paragraphs:[
        '固定 200bb，先比 AKs 和 AKo。兩手都拿走一張 A 和一張 K，面對 AA、KK 的阻擋效果一樣。現在看 A☘️8❤️3❤️ 這張翻牌。拿 A❤️Q❤️，除了頂對，還有機會在下一張紅心做成最大的同花。',
        '假設對手願意用比較差的 A 跟兩次，可是到了河牌，願意打很大底池的多半剩下兩對以上。拿 AKo 中頂對頂踢腳，原本在前兩街的優勢，不一定能轉成最後一筆大注的收益。能從一對再長成最大同花，會多出一批樂意繼續收錢的牌面。'
      ],
      chart:plot('200bb UTG，各手牌開到 2.1bb 相對棄牌的 EV','bb',
        ()=>byHand(['AQo','AKo','AQs','AKs'],h=>gain(seat('UTG',200),h)),
        '固定踢腳就看得更清楚。AQ 同花比不同花多賺約 0.92bb，AK 的差距更有約 1.22bb。花色一樣時，K 踢腳仍然比 Q 好。')
    },
    {
      title:'籌碼深了，所有大口袋對都能贏更多嗎？',
      paragraphs:[
        '改看 130 和 200bb，兩邊的 UTG 都開到 2.1bb。先拿 AA，再換成 KK。它們都有機會在翻牌拿到超對，但如果翻前就遇到對手想打光兩百個盲注，兩手牌面對的最強組合差很多。',
        '拿 KK，對方還可能有六組 AA。拿 AA，對方也有六組 KK，但這次你是領先的一方。當底池變大時，少數大底池就有機會左右平均收益。這能解釋為什麼要把 AA 獨立看，至於有多少差額來自翻前打光，光看開池節點還拆不出來。'
      ],
      chart:plot('UTG 從 130bb 加深到 200bb，開池收益增加多少','bb',
        ()=>byHand(['AA','KK','QQ','88'],h=>difference(gain(seat('UTG',200),h),gain(seat('UTG',130),h))),
        'AA 多賺約 0.82bb，KK 卻少賺約 0.53bb。88 還小幅增加。把籌碼加深，並沒有讓整排口袋對一起往同一邊走。')
    },
    {
      title:'換到 BTN，兩手牌的排序會再變嗎？',
      paragraphs:[
        'UTG 開池後，可能有人在你後面跟進或再加注。拿 AKo 在 K 高翻牌領先，若翻後得先行，過牌可能讓對方免費看轉牌，先下注又得準備應付加注。換到 BTN，兩盲都要先做決定，你可以看完對方的動作，再決定要收幾街。',
        '這也是檢查剛才推論的方法。若 AQs 的優勢只需要「200bb 很深」這一件事，換到每個座位都應該看見它領先。先比同開 2.1bb 的前兩家，再比同開 2.2bb 的 LJ 和 HJ，最後單獨看開到 2.6bb 的 BTN。'
      ],
      chart:plot('200bb，AQs 減掉 AKo 的開池收益，標出各位置的尺寸','bb',
        ()=>premiumSeats.map(p=>{const id=seat(p,200);return [p+' · '+priceLabel(id),aceGap(id)]}),
        '到了 BTN，AKo 反過來多賺約 0.129bb。位置、身後人數與開池大小都變了，這個反例足以限制原本的規律，卻無法單獨量出位置值多少錢。')
    }
  ],
  transfer:'200bb 坐在 CO，後面多一個 BTN，還會和 BTN 一樣由 AKo 領先嗎？',
  resolution:'CO 開到 2.4bb，AQs 約賺 2.483bb，AKo 約賺 2.446bb，前者只領先 0.037bb。兩手都值得開。接下來若遇到 3bet，要回到那個尺寸和對方的範圍，重新比較跟注、再加注和棄牌。',
  rule:'遇到兩手都一定會開的牌，還可以看它們各自靠哪些底池賺錢。深碼拿到頂對先估較弱的牌能付幾街，再想最後一筆大注會留下什麼牌來跟。'
};

const buttonDeuce={
  id:'single-button-deuce',title:'BTN 從 130 到 160bb，52s 怎麼從幾乎全蓋變成幾乎全開？',
  tags:['Single Size','ChipEV','BTN','深碼','同花牌','邊界牌'],
  ...study('BTN',160,'52s',deep),
  intro:'八人等碼，前面五家都蓋，BTN 拿 5☘️2☘️。130bb 時，這手牌一千次只開一次。到 160bb，開池率卻跳到 98.05%。兩個碼量都只開到 2.5bb。多出來的 30bb 有這麼值錢嗎？',
  question:'先拿一百次 52s 算算，這次調整究竟值多少',
  feedback:'160bb 把一百手 52s 都蓋掉，和全部開到 2.5bb 相比，在原解的回應下合計少賺約 0.65bb。注意單位，這是一百次拿到 52s 的總和。頻率幾乎整格翻過去了，平均一手只差 0.00654bb。',
  sections:[
    {
      title:'先確認差異有沒有集中在某一種手牌',
      paragraphs:[
        '這篇比較 Single Size 的 ChipEV 解。固定 BTN 的開池價 2.5bb，大盲若單獨跟進，再付 1.5bb，翻牌底池是 6.5bb。起始 130bb，兩家身後都還有 127.5bb。改成 160bb，身後變成 157.5bb。兩個情境都可以打得很深。',
        '把 52s 換成 84s，還是看到相似的變化。這兩手都得靠低張牌面才能用兩張手牌一起做成順子，而且 BTN 翻後一定有位置，能看對方先怎麼打。小底池時可以選擇便宜看下一張，真的做成強牌時，才有機會把額外的籌碼打進去。'
      ],
      chart:plot('BTN 同樣開到 2.5bb，兩手同花小牌的開池比例','%',
        ()=>['52s','84s'].flatMap(h=>[130,160].map(d=>[h+' · '+d+'bb',preciseRate(seat('BTN',d),h,raise)])),
        '52s 和 84s 都從很少開變成九成以上會開。把 84s 的 EV 也攤開看，前後只從約負 0.005bb 到正 0.005bb。','raise')
    },
    {
      title:'怎麼知道這格值得花多少時間記？',
      paragraphs:[
        '把每次開池和直接蓋牌的差額畫出來。55bb 開到 2.1bb，拿 52s 每次約少賺 0.079bb。70bb 開到 2.2bb，仍然少賺約 0.071bb。這兩段若把 52s 整手放進來，一百次的代價已經超過七個大盲。',
        '再看 130 到 160bb。從打平線下方一點點，移到上方一點點，頻率就可以差九十幾個百分點。這也是為什麼看深碼表時，先找接近零的牌很有用。桌上只要有一個盲位改變防守方式，原本很薄的優勢就可能消失。'
      ],
      chart:plot('52s 小開相對棄牌的 EV，標出各碼量的開池大小','bb',
        ()=>deep.map(d=>{const id=seat('BTN',d);return [d+'bb · 開 '+priceLabel(id),gain(id,'52s')]}),
        '200bb 開到 2.6bb，52s 約賺 0.019bb。只有中間的 130 和 160bb 用同一個價格，整條走勢還包含開池尺寸的改變。')
    },
    {
      title:'同樣帶一張 2，另一張牌大一點有差嗎？',
      paragraphs:[
        '固定 200bb 和 2☘️，把另一張從 T☘️ 一路換到 K☘️。先想翻牌 Q☘️8☘️4☘️。拿 T☘️2☘️ 已經成花，可是對手若拿 J☘️9☘️，自己反而落後。換成 K☘️2☘️，同一個願意把底池打大的對手，現在變成你的價值來源。',
        '就算只中一對，K 高和 T 高能贏過的牌也不一樣。譬如翻牌 8🔷6❤️2♠️，對手拿 Q🔷2❤️，T2 的踢腳落後，K2 的踢腳領先。換一張高牌，從小底池比踢腳，到大底池兩家都中同花，都有機會多贏一些。'
      ],
      chart:plot('200bb BTN，開到 2.6bb 相對棄牌的 EV','bb',
        ()=>byHand(['T2s','J2s','Q2s','K2s'],h=>gain(seat('BTN',200),h)),
        'T2s 雖然約有 97% 會開，整手只多賺約 0.004bb。換成 J2s，收益已超過 0.10bb。兩格顏色相近，少開一格的代價卻不同。')
    },
    {
      title:'52s 開得動，往上換成 62s 有沒有更好？',
      paragraphs:[
        '現在把大的那張拉回 5。拿 52，翻牌來 A、3、4，可以湊到 5 高順。來 3、4、6，也可以湊到 6 高順。換成 62，要同時用上 6 和 2，另外三個點數就只能是 3、4、5。再往上換到 72，已經沒有一條五張順子能同時放進這兩張牌。',
        '這個算法也有邊界。42 同樣能用兩張手牌湊成 5 高順和 6 高順，開池卻還差一點。拿 52 在 A、3、4 上是最大順，拿 42 在 A、3、5 上也能拿最大順。光數這幾種翻牌，解釋不了兩手所有的收益差，還得算沒中順子時的一對、聽牌以及同花撞上更大同花的風險。'
      ],
      chart:plot('200bb BTN，從 32s 到 72s 的小開收益','bb',
        ()=>byHand(['32s','42s','52s','62s','72s'],h=>gain(seat('BTN',200),h)),
        '這五手裡只有 52s 在打平線上方。把它當成「52s 以上都可以開」的起點，反而會加進每次虧超過 0.13bb 的 62s。')
    }
  ],
  transfer:'同樣是 200bb 的 BTN，只想多記一手，先記 53s 還是 52s？',
  resolution:'53s 小開約賺 0.204bb，52s 約賺 0.019bb。兩手都有四組，漏掉前者的影響大得多。如果再把 52s 簡化成看到 52 都開，十二組 52o 每次約虧 0.333bb，代價更高。',
  rule:'越靠近範圍邊緣，越要把頻率和 EV 放在一起看。先守住那些漏開或多開會明顯少賺的格子，再處理只有幾千分之一個大盲的差距。'
};

export const singleOpeningLessons=[kingTen,aceFour,queenEight,blindFours,premium,buttonDeuce];
