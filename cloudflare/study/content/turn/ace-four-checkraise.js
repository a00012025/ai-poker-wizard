import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {pct as frequency} from '../../frequency.js';
import {jointDeal} from '../../deal-mass.js';
import {replyEquity} from '../../reply-equity.js';
import {fixedReply} from './turn-responses.js';
import {madeCategory} from '../../runout.js';
import {faces,pct,range,rate,share} from './seated-evidence.js';
import {blindPrices,callValues,checkedPrice,cutoffFlops,cutoffPrices,delay,pocketAboveSeven,probe,raised,stops} from './ace-four-lines.js';

const [short,deep]=raised;
const facingLarge=[deep+'-vs-R17p6',deep+'-vs-R26p5'];
const wheel='5s3s',twoPair='Ad7h',pairDraw='5s4s';
const player=(id,pos)=>jointDeal(id).find(p=>p.pos===pos);
const top=(id,pos)=>share(player(id,pos).rows,r=>madeCategory(nodes[id].board,r.combo)>=2);
const highPrices=[wheel,twoPair];
const afterRaise=dealLesson(deep,wheel,[short,...blindPrices,...cutoffPrices,...cutoffFlops,probe,delay,stops[1],...facingLarge],{
  id:'ace-four-raise',title:'大盲加到 7.55bb 被跟，轉牌兩對打得比順子還大？',
  tags:['Chip EV','SRP','50bb','80bb','CO','BB','轉牌','過牌加注','53s','A7o','54s'],
  focusByNode:Object.fromEntries([...cutoffPrices,...cutoffFlops,delay,stops[1],...facingLarge].map(id=>[id,facingLarge.includes(id)?'A7o':'AJo'])),
  intro:'80bb，CO 開到 2.3bb，大盲跟。翻牌 A♠️7🔷2☘️，大盲過牌，CO 打 2bb，大盲加到 7.55bb，CO 跟。轉牌 4❤️，底池 21.2bb。',
  question:'你在大盲，拿 5♠️3♠️ 已經是最大的順子。換成 A🔷7❤️，有什麼理由比剛才打得更大？',
  feedback:'這裡順子約 95% 打 17.6bb，兩對約 90% 打 26.5bb。先看看大盲怎麼拿這兩手牌加到 7.55bb，再把碼量縮到 50bb，這兩手就常常打同一個大小了。',
  sections:[
    {title:'先看 7.55bb 在整手牌裡常不常發生',paragraphs:[
      '80bb，翻牌大盲過牌，CO 約 88% 打 2bb。面對這個價格，大盲有接近 6% 加到 10.4bb，只有約 1.5% 加到 7.55bb。接下來只看這個較少用的加注尺寸。',
      '在 50bb，CO 更常打 1.2bb。我們仍挑出他打 2bb 的時候。這次大盲常用的加注改成 5.35bb，加到 7.55bb 的牌仍很少。想比較同一筆加注，先別拿它代表全部的過牌加注。',
      '回到 5♠️3♠️。這組牌翻牌只要再來一張 4 就是順子，連發兩張黑桃也能成花。兩桌碰到 2bb，都會把一部分放進 7.55bb。沒讓對手棄牌，還有幾種牌能繼續打。'
    ],chart:chart('大盲碰到 2bb，整體和單獨 5♠️3♠️ 加到 7.55bb 的頻率',()=>blindPrices.flatMap(id=>[
      [nodes[id].depth+'bb 整體',frequency(id,a=>a.code==='R7.55')],
      [nodes[id].depth+'bb 這組 53',rate(id,wheel,'R7.55')]
    ]),'對大盲全部手牌來說，這次加注很少。對這一種花色的 53 來說，兩桌都有一成以上。','raise')},
    {title:'4❤️ 一來，哪一家握有順子？',paragraphs:[
      'CO 已經放過 2bb，被加到 7.55bb，再補 5.55bb 就可以繼續。這次他拿 A❤️J🔷，兩桌分別約 80% 和 93% 選擇跟注。拿 7♠️7☘️ 呢？50bb 幾乎每次都跟注，80bb 也跟了約 97%。所以不要一看到他只跟，就把暗三條從範圍裡刪掉。',
      '接著 4❤️ 發下來。從大盲這邊看，光是 53 就占一成左右。CO 在這兩條跟注範圍裡都沒有 53。雙方都有很強的牌，只有其中一家這次能拿到順子。',
      '把兩對、三條和順子一起算。50bb，兩家有四倍左右的落差。80bb 也很接近。大盲有這麼多手願意向頂對收費，轉牌先過的比例只有約 7% 和 15%。',
      '同樣是兩張黑桃，大盲拿 9♠️8♠️ 加注，轉 4❤️ 卻連順子聽牌都沒有，剩一張河牌也不可能成花。這手在 50bb 和 80bb 都過牌。80bb 繼續打 17.6bb 比過牌少賺約 2.38bb。翻牌的半詐唬到了轉牌，要重新檢查還剩下哪些能贏的牌。'
    ],chart:chart('4❤️ 剛發，各自剩下的牌有幾成已是兩對以上？',()=>raised.flatMap(id=>
      ['BB','CO'].map(pos=>[nodes[id].depth+'bb '+pos,top(id,pos)])),
      '每一列按該家的翻前和翻牌選擇加權。這裡還沒指定對手手上有哪兩張。')},
    {title:'50bb 可以用同一注，80bb 開始分開',paragraphs:[
      '50bb，大盲還剩 40.15bb。5♠️3♠️ 和 A🔷7❤️ 都有九成多打 11.65bb。若被跟，河牌底池 44.5bb，還能推 28.5bb，約六成四池。',
      '80bb，後手有 70.15bb。同樣打 11.65bb，河牌全下要打超過 1.3 倍池。先打 17.6bb，河牌剩 52.55bb 對 56.4bb。先打 26.5bb，河牌剩 43.65bb 對 74.2bb。',
      '你拿兩對，如果希望對手拿一對 A 現在跟注，打 26.5bb 能把河牌的負擔降到 60% 底池以內。拿順子，讓他先跟注 17.6bb，還能留一筆接近底池的錢等下一張牌。'
    ],chart:chart('80bb，大盲的順子和兩對各怎麼選？',()=>['R17.6','R26.5'].flatMap(code=>
      highPrices.map(c=>[c[0]+c[2]+' 打 '+code.slice(1),rate(deep,c,code)])),
      '順子偏向 80% 以上底池，兩對偏向超池。這是兩組確切花色和一種翻牌加注下的選擇。','raise')},
    {title:'讓對方拿 A☘️K♠️，分別發一張 K 和一張 3',paragraphs:[
      '你拿 A🔷7❤️，遇到 AK。河牌三張 K 都會讓對手湊出更大的兩對。你拿 5♠️3♠️，對同一手 AK，44 張河牌全贏。這兩手現在都領先，卻有一手更希望在對方追上之前收費。',
      '再把 CO 換成 7♠️7☘️。你拿兩對，剩兩張 A 能贏。你拿順子，只怕公共牌成對的十張。兩對比較容易被追上，遇到已經領先你的牌還得跟注。光靠怕哪幾張河牌，不能推論兩對一定比順子更適合打大。',
      '最後換成大盲拿 5♠️4♠️。對 AK，四張 3、三張 5 和兩張 4 一共九張能贏。遇到 77，只有四張 3 了。這組牌在 80bb 也有約三成打 26.5bb，和兩對一起給頂對壓力。'
    ],riverStudy:{board:'As7d2c4h',seats:['BB','CO'],hands:[[twoPair,wheel,pairDraw],['AcKs','7s7c']],initial:'Kh'}},
    {title:'打得更大的 A7，其實還擋到想收費的對象',paragraphs:[
      '固定 5♠️3♠️，CO 手上仍有約 42% 的牌帶 A。換成 A🔷7❤️，因為拿走一張 A，降到約 32%。連對方的 77 都從約 2.60 組剩 0.90 組。前者會少掉一批可能跟注的牌，後者會少掉一批本來贏你的牌。',
      '所以不能說 A7 打大是因為容易遇到頂對。它能遇到的 A 反而更少。回到 EV，A7 打 26.5bb 比 17.6bb 只多約 0.05bb。順子打 17.6bb 比 26.5bb 多約 0.18bb。',
      '接下來先換到 CO，把大盲下注 17.6bb 和 26.5bb 的範圍分開。對大盲來說，同一種頂對願意跟注多少，還得加上它有多常直接全下。'
    ],chart:chart('80bb，排除大盲手上的牌後，CO 有多少帶 A？',()=>faces([...highPrices,pairDraw],c=>
      share(range(deep,c),r=>r.key.includes('A'))),
      '同樣一條翻牌路線，指定底牌不同，對手能拿的牌也不同。這裡還沒叫 CO 面對下一筆下注。')},
    {title:'同一手順子，為什麼另一桌卻常常過牌？',paragraphs:[
      '留著大盲的 5♠️3♠️。兩桌都從 80bb 開始，公共牌也一樣。換成 UTG 開 2.3bb，大盲跟，翻牌兩家都過。這一次大盲在 4❤️ 過牌的頻率是 92.6%。剛才加到 7.55bb 的那桌，卻只有 1.6%。',
      '扣掉手上的 5 和 3，UTG 還有約 36% 是 88 到 KK。換成跟過加注的 CO，這段只剩 17%，帶 A 的牌反而從約 29% 增加到 42%。眼前已經有一整批頂對可能願意跟注。',
      '再看等對手自己打的機會。大盲過牌後，UTG 整體約 54% 會打，CO 只有約 38%。底池 6.1bb 的那桌可以等對手拿 88 打一筆。底池 21.2bb 的這桌有更多 Ax，大盲可以主動向這些牌收費。位置和前一街的行動一起換了，不能單看一個條件就斷定是它造成全部差距。'
    ],chart:chart('同樣拿 5♠️3♠️，對手剩下哪兩群牌？',()=>[probe,deep].flatMap((id,i)=>{
      const rows=range(id,wheel),seat=i?'CO':'UTG';
      return [[seat+' 有 A',share(rows,r=>r.key.includes('A'))],
        [seat+' 88 到 KK',share(rows,pocketAboveSeven)]];
    }),'過牌率差了 91%，最常用的下注和過牌在兩桌卻都只差不到 0.1bb。先學會辨認收費的對象。')},
    {title:'改成 CO 拿 A🔷7❤️，碰上大盲打超池反而更好跟？',paragraphs:[
      '回到 80bb，CO 這次拿頂兩對。面對 17.6bb，CO 的 A🔷7❤️ 有 70.6% equity。面對 26.5bb 卻有 82.4%。兩種價格都超過 98% 會跟注。',
      '先扣掉手上的 A 和 7。大盲打 17.6bb，約五次就有一次拿著 53。大盲改打超池，53 只剩不到 0.3%，反而有將近 17% 跟你一樣拿 A7。碰上 53 只有兩張 A 和兩張 7 能反超，碰上 A7 卻每張河牌都平分。',
      '如果 CO 只拿 K☘️K🔷 呢？A7 和 53 都領先你。面對 17.6bb 還有約 46% 跟注，遇到 26.5bb 卻不再跟。確定對手最強的牌變少之後，還要看多出來的是你能贏的牌、平分的牌，還是照樣輸的牌。',
    ],chart:chart('CO 拿 A🔷7❤️，大盲下注時還有多少 53 和 A7？',()=>facingLarge.flatMap((id,i)=>{
      const legal=range(id,twoPair);
      return ['53','A7'].map(key=>[(i?'26.5bb':'17.6bb')+' · '+key,share(legal,r=>r.key.startsWith(key))]);
    }),'兩個價格分開算。固定 CO 的底牌，分母是大盲所有能拿到、又會打這個價格的牌。')},
    {title:'換回大盲拿 A7，CO 的全下裡有多少 AK？',paragraphs:[
      '還是 A🔷7❤️，現在是大盲拿著這兩張牌打 26.5bb。CO 有約 36% 跟注，只有 2.4% 全下。大盲對上跟注還有 79.4% equity，遇到全下反而有 92.9%。',
      '拿 AK 的 CO 約 61% 跟注、38% 全下。換成 77，幾乎每次都跟注。把每一手牌全下的頻率乘回去，CO 全下時有 52.5% 是 AK。拿頂兩對碰到 AK 只怕三張 K，遇到 77 卻只剩兩張 A 能贏。',
      '回到剛才的 5♠️4♠️。CO 拿 A☘️K🔷，大盲這批超池下注裡光是 54 就占約 14%，有九張河牌能反超 AK。換成 CO 拿 77，大盲的 54 卻只剩四張 3 能反超。面對全下，大盲拿 54 約有 99.7% 棄牌。能打掉這手牌，對 AK 的幫助更大。不過，A☘️K🔷 對上大盲願意跟注全下的牌只剩約 12% equity。',
      '一手 AK 有多常推，跟 CO 推的牌裡多少是 AK，分母不同。這條線很少出現，CO 拿 A☘️K🔷 全下比跟注少賺約 0.21bb，兩種打法的頻率也可能受收斂影響。可以記住的是強牌有時會選擇跟注，不能從加注大小直接推斷對手牌力。',
    ],chart:chart('大盲 A🔷7❤️ 打 26.5bb，CO 怎麼回應？',()=>{
      const {call,raise}=fixedReply(facingLarge[1],twoPair);
      return [['跟注率',pct(call.share)],['對上跟注的 equity',pct(call.equity)],['全下率',pct(raise.share)],['對上全下的 equity',pct(raise.equity)]];
    },'頻率是 CO 在這個價格下的選擇。兩筆 equity 都站在大盲這邊，分別對上 CO 跟注或全下的牌。',['call',null,'jam',null],'%',0)}
  ],
  transfer:'同樣拿兩張黑桃，如果翻牌是 9♠️8♠️ 走進這次加注，轉牌 4❤️ 也要拿去詐唬嗎？',
  resolution:'這張 4 沒讓 98 聽到順子，連兩張黑桃的機會也沒了。這組 98 在兩桌都全過。80bb 打 17.6bb 的 EV 比過牌少約 2.38bb。翻牌有機會變好的散牌，一張一張看現在還剩哪些出路。',
  rule:'沿著翻牌的一個加注尺寸往下看，先確認哪些強牌真的在。轉牌要打多大，從打完的河牌後手往回推，再比較每一手怕的河牌和擋掉的跟注對象。'
});

const [stopped,deepStop]=stops;
const aceFive='Ac5c',six='7c6s',five='7c5s';
const stopReply=()=>replyEquity(checkedPrice,aceFive);
const paused=dealLesson(stopped,aceFive,[short,checkedPrice,cutoffPrices[0],blindPrices[0],deep,deepStop],{
  id:'ace-four-trap',title:'大盲加完又過，拿 A5 打 7bb，誰肯跟注？',
  tags:['Chip EV','50bb','80bb','CO','BB','SRP','轉牌','過牌加注','A5s','75o','76o'],
  focusByNode:{[short]:'75o',[deep]:'75o',[checkedPrice]:'75o',[blindPrices[0]]:'75o'},
  replyStudy:{id:checkedPrice,combo:aceFive},
  holding:'Ac5c',
  intro:'50bb，CO 拿 A☘️5☘️ 開 2.3bb，大盲跟。翻牌 A♠️7🔷2☘️，大盲過牌，CO 打 2bb。大盲加到 7.55bb，CO 跟。轉牌 4❤️，大盲過牌。底池 21.2bb。',
  question:'這裡打 7bb，會有比自己差的牌願意跟嗎？如果對面拿著一對 7，那張踢腳配 5 或 6 有多大差別？',
  feedback:'大盲拿 7☘️5♠️ 幾乎都跟，換成 7☘️6♠️ 卻約 88% 棄牌。先別急著把這兩手當成大盲整段範圍。加完翻牌又過，他走到這裡的組合很少。',
  sections:[
    {title:'大盲先過一次，A5 的處境就不同了',paragraphs:[
      'CO 這組 A5 遇到翻牌加注，原解全都補 5.55bb 跟。轉牌剛發，有頂對，還能等 3 湊成順子。對方先過以前，A5 的攤牌權益只有約 53%。看到過牌後，變成將近 75%。',
      '是哪一批牌走掉了？大盲剛到轉牌，兩對以上約占 43%，很多選擇直接打 11.65bb。轉牌過牌的那一段裡，兩對以上只剩約 13%。A5 還是同一手 A5，現在面對的牌卻弱了不少。',
      '把圖切到大盲，還能看見一個剛好相反的現象。同一手 75 的權益在大盲自己過牌後沒有改變，因為 CO 還沒做決定。'
    ],boardLesson:{
      title:'4❤️ 發下來，讓大盲先做一次決定',
      stage:'選一邊固定底牌，再看範圍的分布改變多少。',
      frames:[{id:short,label:'大盲還沒行動'},{id:stopped,label:'大盲過牌後'}],
      players:{
        CO:{label:'CO 開池方',hands:{
          Ac5c:'頂對弱踢腳，發 3 還能完成順子。看到大盲過牌，攤牌權益增加約 22%。',
          AhJd:'踢腳更大的頂對，原本只有約一半權益，現在超過八成。',
          '7s7c':'暗三條原本就領先不少牌。許多順子主動打，讓它的權益再往上移。'
        },pattern:'大盲很多強牌直接打了。CO 拿同一手牌，看到過牌才決定要不要向更弱的牌收費。'},
        BB:{label:'大盲',hands:{
          '7c5s':'大盲很少會拿這一組加到 7.55bb。真的加完，轉牌反而很常先過。',
          '7c6s':'這組牌可以在轉牌先打或過。兩張底牌固定後，看的是還沒行動的 CO。',
          '9s8s':'沒有順子或同花可追。只要大盲手上是這一組，過牌前後面對的牌一樣。'
        },pattern:'大盲過牌這個動作會改變整段過牌範圍的平均權益，不能把整體的變化套到每一手上。'}
      }
    }},
    {title:'一眼能看到的 21 組，合起來不到一半',paragraphs:[
      '從大盲面對翻牌 2bb 開始算，拿 7☘️5♠️ 加到 7.55bb 的比例只有 1.1%，這組牌翻前也有其他打法。到了轉牌再過，算起來只剩約 0.0059 組。',
      '假設只看走到這裡的權重達 0.005 組的牌，大盲會剩下 21 種確切花色。再固定 CO 的 A☘️5☘️，牌不能重複，只剩 18 種。其實另外還有 197 種合法組合，個別出現的比例更低。',
      '把它們都乘上各自的比例加回去。大盲先過再遇到 7bb，合計約 0.408 組。原因是走到這裡要連過好幾關，不代表牌桌上真的只發給他不到一手牌。'
    ],chart:chart('固定 A☘️5☘️，大盲的過牌範圍有多少藏在小頻率裡？',()=>{
      const kept=stopReply().keptShare;
      return [['至少 0.005 組',pct(kept)],['低於 0.005 組',pct(1-kept)]];
    },'只拿看得到的 18 種花色相加，會漏掉超過一半的牌。下面的回應和攤牌權益都把這部分加回來。')},
    {title:'這筆 7bb，真能向一對 7 收費嗎？',paragraphs:[
      'CO 這組 A5 約 44% 會打 7bb。固定手上的 A☘️5☘️，大盲有約 41% 跟，約 12% 加注。遇到跟注，A5 還有約 60% 的攤牌權益。碰上加注，降到約 40%。',
      '跟注裡有能贏你的 A9、AT，也有會輸給你的 K7、75、54。拿 7☘️5♠️ 幾乎每次都跟注，5♠️4♠️ 也有九成跟，兩手都帶一張 5。',
      '如果只看會被打掉的那批牌呢？對它們 A5 的攤牌權益約 97%，本來就很少輸。這一注跟拿小對子想打掉兩張高牌的理由不同，關鍵是能不能讓更差的牌多跟注。'
    ],chart:chart('50bb，CO 拿 A☘️5☘️ 打 7bb，大盲的完整回應',()=>{
      const {fold,call,raise}=stopReply();
      return [['棄牌',pct(fold.share)],['跟注',pct(call.share)],['加注',pct(raise.share)]];
    },'加注這一段幾乎都加到 18.6bb。看到 2bb 的翻牌下注，大盲已經加過一次，現在又能再過牌加注。',['fold','call','raise'])},
    {title:'換邊坐，75 配到中對就能贏嗎？',paragraphs:[
      '對手是 A☘️5☘️。大盲拿 7☘️6♠️，出 7 或 6 都能贏，共五張。換成 7☘️5♠️，出 5 自己是 7 和 5，對手是 A 和 5，還是輸。發 3 看起來能中順子，兩家都有 5，只能平分。真正獨贏的只剩兩張 7。',
      '剛才那手 A5 反而讓 75 不好過。把 CO 換成 A❤️J🔷，這次 75 能贏九張，三張 5、兩張 7，還有四張 3。對上 A🔷7❤️，連 7 都救不了 76，75 還有四張 3 能把底池拿走。',
      '回到牌桌，你只看得到自己手上的一對 7。不能因為文章一開始先把 A5 翻開給你看，就只對 A5 算跟注。'
    ],riverStudy:{board:'As7d2c4h',seats:['BB','CO'],hands:[[six,five],[aceFive,'AhJd','Ad7h']],initial:'3c'}},
    {title:'補 7bb，對整個下注範圍各值多少？',paragraphs:[
      '把對方每組牌打 7bb 的機率放回來，再分別扣掉你手上的兩張牌。76 有約 31% 的攤牌權益，75 約 38%。如果跟完就能攤牌，兩手都高過 7 除以 35.2 的門檻。',
      '實際上，跟完底池 35.2bb，雙方還有 33.15bb。你在大盲要先行動。河牌沒補到，CO 還能用接近一池的籌碼下注。76 的跟注 EV 已經略低於棄牌，75 則多拿約 2.38bb。',
      '再坐回 CO。A☘️5☘️ 在 50bb 打 7bb 和過牌的 EV 約為 16.02bb、16.23bb。下注確實能向 75 拿價值，對上其他牌卻未必比過牌好。很少走到這個決定，下注頻率也可能受收斂程度影響。',
      '把碼量加到 80bb，翻牌加注到 7.55bb 的行動不變。大盲轉牌過牌的範圍裡，帶 A 的比例從約 28% 增加到 37%。同樣打 7bb 被跟，河牌還多 30bb 可以打。CO 的 A☘️5☘️ 這時過牌約 54%，比 50bb 的 16% 高出不少。大盲的 75o 從約 99.5% 跟注變成約 84% 跟注，另有約 16% 加到 26.35bb。CO 拿 A☘️5☘️ 被跟注的 equity 也從約 60% 降到 54%。'
    ],chart:chart('大盲跟 7bb 的 EV，比棄牌多多少？',()=>callValues(checkedPrice,[six,five]),
      '跟注後若還有河牌下注，免費攤牌的試算會高估這兩手牌的收益。',null,'bb')}
  ],
  transfer:'換成 80bb，一樣加到 7.55bb 又過牌，CO 拿 A☘️5☘️ 還有多常過？',
  resolution:'同一組牌從約 16% 過到 54%。80bb 的大盲過牌裡約 37% 含 A，50bb 約 28%。跟完 7bb 的話還會多出 30bb 可以打。大盲拿 75o 面對 7bb，這時約有 16% 會加到 26.35bb。',
  rule:'解讀很少出現的過牌，先把先前每個行動的比例乘回去。想判斷某一對能不能跟，用整段下注範圍算，遇到不同頂對再逐手扣掉平分、被壓制的兩對和不能贏的河牌。'
});

export const aceFourRaised=[afterRaise,paused];
