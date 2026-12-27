import nodes from '../../data.js';
import {opposition} from '../../opposition.js';
import {chart as figure} from '../../lesson-chart.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {gap,handCombos,pct} from '../../frequency.js';

const co='d40-LJ-CO-2', single='c40-BB-LJ', third='x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F';
const positions=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const sizing=['R7.1','R7.1','R7.1','R6.6','R6.6','R6'];
function path(i,size){
  const line=Array(6).fill('F');
  line[i]='R2.1';
  return 'x-MTTMRonlyGeneral-25.0-'+[...line,size].join('-');
}
const small=sizing.map((s,i)=>path(i,s));
const shove=positions.map((_,i)=>path(i,'RAI'));
const sb=positions.map(p=>'d25-'+p+'-SB-2');
const ljReply=third+'-F',coReply='br-'+ljReply+'-RAI';
const afterBlind=[third+'-RAI',third+'-RAI-F'];
const earlyReply=sb.slice(0,2).map(id=>'br-'+id+'-RAI-F');
const buttonSmall=small[5]+'-F',buttonJam=shove[5]+'-F';
const blindReply='br-'+buttonSmall+'-RAI';
const tag40=['翻前','Chip EV','40bb','LJ','CO','BB','Cold 4b'];
const tag25=['翻前','Chip EV','25bb','SB','BB','Cold 4b'];
const chart=(label,rows,unit='bb')=>({label,rows,unit});
function ev(k,h,c){
  const n=nodes[k];
  const v=code=>n.hands[h].ev[n.actions.findIndex(a=>a.code===code)];
  return +(v(c)-v('F')).toFixed(3);
}
function actions(k,h){
  return chart(h+' · '+nodes[k].actor+' 各行動比棄牌多多少',
    nodes[k].actions.filter(a=>a.code!=='F').map(a=>[
      a.code==='C'?'跟注':a.jam?'直接推':'加到 '+a.code.slice(1),ev(k,h,a.code)
    ]));
}
function across(label,ids,h,c){
  return chart(label,ids.map((k,i)=>[positions[i],ev(k,h,c)]));
}
function equity(k,h,c){
  const g=opposition(nodes[k],h).find(g=>g.code===c);
  return +(100*g.eq).toFixed(1);
}
const method='這裡只移除已知的兩張底牌，保留對方原來各手牌的行動權重。每對不同手牌用 eval7 抽 25 萬次合法花色和公共牌，平分各算一半。組數跟勝率是近似值，沒有重建其他人棄牌的牌，也沒模擬第三家或翻後行動。';

export const coldCourse=[
  {
    id:'cold-cutoff',focus:'AQo',tags:tag40,nodeIds:[co,single,third,'c40-LJ',ljReply,...afterBlind],
    title:'40bb 對 LJ，AQo 在 CO 可以 3bet，怎麼坐到 BB 卻不想玩了？',
    intro:'8 人桌對稱碼量 40bb，LJ 開 2.3bb，HJ 棄牌。固定 AQo，先看 CO 能怎麼回應，再換到 BB，比較前面一路棄牌過來和 CO 已經加到 6.9bb 這兩種情況。',
    question:'CO 加到 6.9bb，BTN 跟 SB 都棄牌。BB 拿 AQo 把剩下 39bb 推進去，能比棄牌多賺嗎？',
    feedback:'推比棄牌少 0.426bb，跟只少 0.027bb。要看懂這個落差，先回到 CO 的位置，看哪些牌會加到 6.9bb。',
    sections:[
      {title:'第一個位置，CO 要不要先把後面三家趕走？',paragraphs:[
        'CO 有位置對 LJ，可是 BTN、SB、BB 都還沒說話。平跟要投入 2.3bb，現在加到 6.9bb，除了有機會讓 LJ 棄牌，還可以讓 BTN 沒那麼容易跟進來把位置拿走。',
        '解裡 CO 拿 AQo 有 75% 平跟、25% 加到 6.9。兩個 EV 差 0.001bb。換成 AKo 也有 41% 平跟，QQ 有約三成平跟。LJ 開了以後看到 CO 跟，不能先把這些牌都扣掉。',
        '再看 CO 的 3bet。AA 全部加到 6.9bb，JTs 約三成加、ATo 約四成七加。這些牌合起來，才是 BB 看到 CO 加注後要面對的範圍。CO 整體只有 6.1% 走這個尺寸。',
      ],chart:actions(co,'AQo')},
      {title:'換到 BB，只有 LJ 開池',paragraphs:[
        '這次 CO 也棄牌了。大盲補 1.3bb 就能結束翻前行動，底池變 6.1bb。假設立刻攤牌，1.3 ÷ 6.1 約 21.3% 就打平。BB 翻後得先行動，但跟注比 CO 便宜，也不用擔心後面有人 squeeze。',
        'BB 拿 AQo 跟、加到 9.2bb、推 40bb，EV 都是 2.246bb。這時 BB 的 3bet 面對的是 LJ 的整段開池範圍。前面如果已經有人加注，就得把那家篩過的牌也算進去。',
      ],chart:actions(single,'AQo')},
      {title:'仍然在 BB，這次 CO 已經 3bet',paragraphs:[
        '現在底池多了 CO 的 6.9bb，來到 11.7bb。第一次自願入池就跟這個 3bet，叫 cold call。BB 得再放 5.9bb。假設 LJ 一定棄牌，兩家跟完就攤牌，打平要 5.9 ÷ 17.6 ≈ 33.5%。更麻煩的是，LJ 看到 BB 跟以後還可以再加。',
        '這棵樹 BB 可以棄牌、跟、直接推，沒有非全下 4bet。整段範圍只有約 0.18% 跟，約 5% 推。AQo 落在棄牌那邊。不能拿第一個情境 CO 的 25% 加注頻率，當成第三家也該有四分之一的 AQo 再加回去。',
        '如果 BB 推到 40bb，先輪到 LJ。他已經放了 2.3bb，要再補 37.7bb，後面還有 CO。LJ 整體跟注 11.78%，AQo、AQs 都棄牌。',
        '這次讓 LJ 棄牌。輪到 CO，只要補 33.1bb，跟了就確定單挑。CO 在這條線上跟注 42.18%，AQo 仍然棄牌，先前加到 6.9bb 的 AQs 卻全部跟注。若 LJ 先跟了，CO 面對的是三人池，這個比例就不能套用。',
      ],chart:actions(third,'AQo')},
      {title:'讓 BB 棄牌，換 LJ 拿 AQo，跟注就能賺了嗎？',paragraphs:[
        'CO 同樣加到 6.9bb。現在換 LJ 拿 AQo，補 4.6bb 就能看翻牌，跟注能多賺 1.292bb。CO 的 3bet 裡有 AJo、ATo，甚至一部分 KQo。翻出 A、8、2，前兩手有機會跟注。翻出 Q、8、2，換 KQo 被壓著打。',
        '這些較差踢腳，大盲拿 AQo 也會遇到。關鍵是大盲跟注要多補 1.3bb，還可能被 LJ 推回來，連翻牌都看不到。若實戰開池方很少 4bet，冷跟的風險的確會降低，卻也可能更常打到三人池。只調低一個加注率，還不足以斷言 AQo 應該改跟。'
      ],chart:{
        label:'面對 CO 加到 6.9bb，BB 冷跟或 LJ 關門跟注，相對棄牌',unit:'bb',colors:null,
        rows:['AQo','AJo','KJs'].flatMap(h=>[third,ljReply].map(id=>[
          nodes[id].actor+' '+h,ev(id,h,'C')
        ])),
        insight:'三手在大盲都不值得跟，回到 LJ 卻都願意平跟。判斷冷跟能不能賺，先檢查這筆錢能不能確定買到翻牌。'
      }},
      {title:'Q 換成同花，兩張牌還擋著同樣的 AK 嗎？',paragraphs:[
        '再走一次 CO 加到 6.9bb、兩家都棄牌、輪到 BB。先選 A♠️Q🔷，再換 A♠️Q♠️。這次連踢腳都不換。拿同花的 AQ，原解有 93.5% 直接推，拿不同花的 AQ 卻全部棄牌。',
        '先數最怕遇到的 AK。兩手都擋掉一張 A，CO 都還能拿九組 AKo、三組 AKs。CO 拿 AKo 約 59% 加到 6.9bb，兩桌都留下 5.31 組。再數 AA 和 KK，能拿到的也同樣是三組和六組。光靠擋掉這些大牌，解釋不了為什麼兩手差這麼多。',
        '試著發出 K♠️8♠️2❤️，假設對手是 A🔷K☘️。A♠️Q♠️ 已經有九張黑桃能在轉牌做成同花，拿 A♠️Q🔷 則要轉、河連來兩張黑桃。如果下一張是 A❤️，兩手都中了 A，領先的仍然是 AK 的兩對。這種能改靠同花追上去的牌面，是同花 AQ 額外的機會。',
        '現在看 AJs。它也有相同的同花機會，遇到 AQ 卻落後。原解一樣大多推，推只比棄牌多 0.014bb。AQs 推比棄牌多 1.103bb。把兩手都當成一定要推，會高估 AJs 的優勢。'
      ],chart:figure('40bb，BB 面對 CO 的 3bet，跟或推比棄牌多賺多少？',()=>
        ['AQo','AQs','AJs'].flatMap(h=>[[h+' 跟',ev(third,h,'C')],[h+' 推',ev(third,h,'RAI')]]),
        'AQs 最重要的是別棄牌。跟和推只差 0.004bb，落在可能的收斂誤差內。LJ 和 CO 還有後續行動，不能拿這個差距直接反推攤牌勝率。',['call','jam','call','jam','call','jam'],'bb',2)},
    ],
    rule:'先確認誰開池、誰已經 3bet，再算跟注要補多少、能不能結束翻前行動。這三個條件都會改變同一手牌的價值。',
    transfer:'CO 3bet 之後，BB 拿 AKo 跟 AQo 只差一張，能一起棄牌嗎？',
    resolution:'AKo 平跟有 2.736bb，推有 3.868bb。這次把兩手合併成一起棄牌，AKo 每次就少拿 3.868bb。',
  },
  {
    id:'cold-wheel',focus:'A5s',tags:tag40,nodeIds:[third,co,'c40-LJ',single,ljReply,coReply,...afterBlind],
    focusByNode:{[afterBlind[0]]:'AQo',[afterBlind[1]]:'AJo'},
    title:'AQo 都棄牌了，A5s 怎麼敢 Cold 4b 推 40bb？',
    intro:'40bb，LJ 開 2.3bb，CO 加到 6.9bb，其他人棄牌到大盲。解裡 AQo 全部棄牌，A5s 卻全部直接推。兩手都擋到 AA，AQo 還多擋 QQ，光看這兩張阻擋牌怎麼解釋得通？',
    question:'如果只把 CO 加到 6.9bb 的所有牌拿來攤牌，先不管 LJ，哪一手對這段牌勝率比較高？',
    feedback:'AQo 約 51.2%，A5s 只有約 40.9%。這是對 CO 整段 3bet 範圍的勝率。接著要問，BB 推了以後，CO 原本加注的牌還有多少會跟注？',
    sections:[
      {title:'推可以打掉哪些原本打不贏的牌？',paragraphs:[
        '先看原解，A5s 跟少 0.478bb，推卻多 0.129bb。AQo 跟只少 0.027bb，推反而少 0.426bb。兩手都拿著 A，讓同一手牌棄牌的價值差在哪裡？',
        '大盲推到 40bb，LJ 棄牌。CO 拿 AJo 也全部棄牌。BB 拿 A5s 能逼走一手壓制自己的牌，因為兩家一起中 A，通常是 AJo 領先。換成 AQo，領先的一方變成 BB。這次除了直接收池，也別忘了放棄平跟會少一次有利的對抗。',
        '反過來，碰到願意跟注的 AK 和大對子，A5s 至少還有同花和 A2345 的機會。不過 A4s 也有這些好處，推卻只有負 0.009bb，解裡仍有 27% 會推。這手接近打平，不能把所有同花小 A 一起推。',
      ],chart:chart('BB 直接推到 40bb，相對棄牌',['A5s','A4s','AQo','AKo'].map(h=>[h,ev(third,h,'RAI')]))},
      {title:'拿 Q 還會擋掉自己想打掉的牌',paragraphs:[
        '大盲拿 A5s，扣掉衝突的組合，CO 加到 6.9bb 的牌還有 69.15 組。換成 AQo 剩 64.34 組。多擋一張 Q，光是 QQ 就從原本加注的 4.23 組減少一半。',
        '再看 Q9s。四組裡有 54% 加注，算起來有 2.16 組。大盲拿走一張 Q，只剩三組可以加注，乘上 54% 剩 1.62 組。反而是牌力更好的 QJs，在 CO 全部平跟，一組都沒進這段 3bet 範圍。',
        '大盲推、LJ 棄牌後，CO 拿 Q9s 也全部棄牌。光是這一手，拿 AQo 就比拿 A5s 少遇到 0.54 組原本會棄牌的對手。所以前面兩個 3bet 範圍相差 4.81 組，不能全算成少遇到的跟注。',method,
      ],chart:chart('只對 CO 原本的 3bet 範圍攤牌',['A5s','AQo'].map(h=>[h,equity(co,h,'R6.9')]),'%')},
      {title:'要有幾成機會讓兩家都棄牌才划算？',paragraphs:[
        '先做一個簡化題。兩家都棄牌，BB 賺 11.7bb。其他時候假設只有 CO 跟注全下，LJ 棄牌，最後底池兩人各 40，加上 LJ 的 2.3、SB 的 0.5、ante 的 1，共 83.8bb。BB 要再投入 39bb。',
        '假設 BB 對 CO 跟注全下的範圍有 30% 勝率，被跟注一次平均 83.8 × 30% − 39 = 負 13.86bb。兩家都棄牌要 13.86 ÷ (13.86 + 11.7) ≈ 54.2% 才打平。把勝率改成 35%，門檻就降到約 45.3%。',
        '用 LJ、CO 各自面對大盲全下時的到達組數，把兩人的底牌逐組配對。這裡直接讀原解的組數，和前面拿開池、3bet 比例回推的結果有些微差距。先去掉彼此或和大盲撞牌的組合，再算每組牌 LJ 先棄、CO 也棄的機會，按各組的權重取平均。大盲拿 A5s，估計兩家都棄牌約 53.84%。換成 AQo，反而略高，約 54.69%。這次沒推估另外五家蓋了什麼。',
        '那為什麼 A5s 推有賺，AQo 卻虧？先檢查被跟以後的差別。單看 LJ 棄牌後 CO 願意跟的牌，只扣大盲兩張底牌，A5s 估計有 30.50% 權益，AQo 只有 29.45%。改成 LJ 跟、CO 棄，底池就變成 88.4bb。還有兩家一起跟的可能。原解沒列出 LJ 跟注後 CO 的回應，不能拿剛算出的兩家都棄牌率配上單挑勝率，就當成完整的 EV。',
      ],chart:chart('假設只有 CO 可能跟注全下，兩家都棄牌的打平門檻',[.25,.30,.35,.40].map(q=>{
        const cost=39-83.8*q;
        return ['被跟注有 '+q*100+'%',+(100*cost/(cost+11.7)).toFixed(1)];
      }),'%')},
      {title:'改成 LJ 推，CO 還願意蓋掉哪些牌？',paragraphs:[
        '現在讓大盲棄牌，輪到 LJ 面對 CO 的 6.9bb。LJ 的 A5s 全部直接推，AQo 卻全部跟注。這次 CO 的 AJo、ATo 和 KQo 一樣都會棄牌。差別在 AQo，大盲推、LJ 棄牌時，CO 拿 AQo 跟注少賺 0.25bb。換成 LJ 推，跟注卻多賺 0.009bb，接近打平。',
        'LJ 拿 A5s，CO 原本加注的約 6.36 組 AJo 還有四分之三，約 4.77 組，這些都是可以推走的較好 A。這些牌值得留意，卻不能據此估算大盲冷推能拿到多少棄牌。LJ 推時背後只剩 CO，而且自己已經開到 2.3bb，和大盲相比還少付了 1.3bb。'
      ],chart:{
        label:'大盲棄牌後改由 LJ 推 40bb，CO 跟注全下比棄牌多賺多少',unit:'bb',colors:null,
        rows:['AJo','ATo','KQo','AQo'].map(h=>[h,ev(coReply,h,'C')]),
        insight:'兩次都推到 40bb，CO 也都得補 33.1bb。大盲推、LJ 棄牌，池裡留了 LJ 的 2.3bb。LJ 推、大盲棄牌，這筆死錢只剩大盲的 1bb，對手的推牌範圍也換了。'
      }},
      {title:'CO 真的跟了，兩手牌還差 10% 嗎？',paragraphs:[
        '繼續讓大盲棄牌。假設 LJ 拿這兩手都推，再用 CO 原本會跟注 LJ 全下的牌來比。剛才面對所有 3bet，AQo 有約 51%、A5s 約 41%。現在只看跟進來的牌，兩手都剩三成左右。',
        '先找出 AQo 還能贏得比 A5s 多的地方。碰到 TT，AQo 有兩張高牌，攤牌約 43%。換成 A5s，只有一張高牌，剩約 33%。遇到 AKo 呢？AQo 約 26%，反倒是 A5s 還有約 32%。'
      ],chart:figure('大盲已棄牌，LJ 對 CO 跟注全下的範圍的估計權益',()=>
        ['A5s','AQo'].flatMap(h=>{
          const calls=versus(coReply,h,'C');
          return [[h+' 原本',percent(calls.eq)],[h+' 拿掉中對',equityWithout(calls,['77','88','99','TT','JJ'])]];
        }),
        '這裡把 77 到 JJ 一起拿掉。這五手原本占 CO 跟注全下的範圍將近三成。少了它們，A5s 反而領先 AQo。只換跟注範圍，沒有重算兩家的策略。')},
      {title:'只比被跟以後的權益，還漏掉一個選項',paragraphs:[
        'LJ 的 AQo 全下本身已經很賺，相對於現在棄牌，多賺約 1.22bb。可是只跟到 6.9bb，還能多賺約 1.29bb。AJo 這種會被打掉的牌，現在就留在底池裡了。',
        'A5s 推比棄牌多賺約 0.71bb，平跟只多約 0.63bb。讓 CO 帶著 AJo 跟注、一起看翻牌，對這兩手牌的意義剛好相反。'
      ],chart:figure('同樣是 LJ，推到 40bb 比跟到 6.9bb 多賺多少？',()=>
        ['A5s','AQo'].map(h=>[h,gap(ljReply,h,'RAI','C')]),
        '回到大盲，AQo 連冷跟的 EV 都略低於棄牌，LJ 卻有一個很好的平跟選項。比較兩個位置，要把後面的人、已經放的錢和能改打的那條線一起帶進來。','jam','bb')},
    ],
    rule:'遇到 A5s 推、AQo 棄牌這種反轉，先分清楚原本加注的範圍和願意跟注全下的範圍。缺少後者，就把估算寫成假設。',
    transfer:'如果 CO 根本沒有加注，直接棄牌到 BB，A5s 也要推嗎？',
    resolution:'這時只剩 LJ。跟有 1.023bb，推有 0.958bb。少了 CO 的加注，除了少過一家，也少了 6.9bb 可以直接收。原解 A5s 全部跟注。',
  },
  {
    id:'cold-price',focus:'AQo',tags:[...tag25,'UTG','UTG+1','3bet jam'],
    nodeIds:[...shove,sb[0],sb[1],'c25-BB-UTG','c25-BB-UTG+1',...earlyReply],
    title:'SB 推 25bb，AQo 對 UTG 開池要棄牌，往後一格卻能跟注全下？',
    intro:'8 人桌對稱碼量 25bb，有人開 2.1bb，棄牌到 SB 推，BB 拿 AQo。把開池方從 UTG 換到 UTG+1，底池同樣是 29.1bb，推的人也還是 SB。這個位置差異會改變 BB 的決定嗎？',
    question:'假設 UTG 一定棄牌，AQo 對 SB 全下範圍的估計勝率，夠不夠跟注？',
    feedback:'假設 UTG 一定棄牌，跟要約 45.2%，AQo 對 SB 全下範圍的估計勝率約 46.7%。但原解跟反而少 0.205bb。這時就得檢查「UTG 一定棄牌」這個假設。',
    sections:[
      {title:'只有一家跟注全下，這個底池會有多少？',paragraphs:[
        'BB 已經放 1bb，再補 24。UTG 如果棄牌，兩人各 25，加上 UTG 的 2.1 和 ante 的 1，總共 53.1bb。24 ÷ 53.1 ≈ 45.2%。如果能拿到 46.7%，照這個版本跟注有 53.1 × 46.7% − 24 ≈ 0.80bb。',
        '原解是負 0.205bb。現在把 UTG 換成 UTG+1，原解跟注全下卻多 0.584bb。再往後到 BTN 多 6.910bb。少了開池方接下來要做什麼，同樣一個價格可以把方向判斷錯。',
      ],chart:across('開池位置變動，BB 拿 AQo 跟注 SB 的全下',shove,'AQo','C')},
      {title:'看 SB 推多寬，也要看多出哪些牌',paragraphs:[
        'SB 對 UTG 推約 3.95%，換 UTG+1 推約 5.13%。指定 AQo 以後，前一段約 42.6 組，後一段約 56.4 組。後者多了一些 88、AJo。AQo 壓制 AJo，遇到 88 也還有兩張高牌。這兩手都會改善 AQo 的勝率嗎？',
        '只拿 SB 那段攤牌，估計勝率從約 46.7% 升到 48.8%。這兩個數字沒有算開池方是否再跟。就算他最後真的棄牌了，這個棄牌本身也可能改變 SB 剩下的組合分布。',method,
      ],chart:chart('只對 SB 的 3bet jam 攤牌',sb.slice(0,2).map((k,i)=>[positions[i]+' 開',equity(k,'AQo','RAI')]),'%')},
      {title:'那 UTG 要跟注全下多少，才會讓這手翻成負的？',paragraphs:[
        '先把原本單挑有 0.80bb 固定下來。假如 UTG 也跟，三家各 25 加 ante 共 76bb。假設 AQo 對這兩家只剩 20% 勝率，這個結果就是 76 × 20% − 24 = 負 8.8bb。',
        '兩種結果加權，UTG 只要每次輪到他有 0.80 ÷ (0.80 + 8.8) ≈ 8.3% 跟，前面的利潤就被吃完了。換成三家時 AQo 有 25% 勝率，被跟只虧 5bb，打平就要約 13.8% 跟。',
        '20% 和 25% 都是假設。這條線沒有收錄 UTG 看到 SB 推、BB 跟注全下後的回應，不能把 8.3% 當成 UTG 的實際跟注率。這段計算說明的是，單挑時微薄的利潤，只要第三家偶爾跟進就可能消失。',
      ],chart:chart('假設單挑賺 0.8bb，開池方再跟多少會打平',[.15,.2,.25,.3].map(q=>
        ['三家有 '+q*100+'%',+(80/(.8+24-76*q)).toFixed(1)]),'%')},
      {title:'同一手 AQo，輪回 UTG 反而能跟注全下',paragraphs:[
        '讓大盲棄牌，UTG 現在面對同樣的 29.1bb，只要再跟 22.9bb 就能爭 52bb，需要約 44% 勝率。拿 AQo 跟注全下比棄牌多賺 1.594bb。也就是說，剛才大盲拿 AQo 會棄牌的那一桌，UTG 自己拿 AQo 卻很樂意跟注全下。',
        'UTG 開池的 AJo 跟要少賺 1.043bb，換 UTG+1 卻能打平。這些是大盲已棄牌的單挑決定。假使大盲跟注全下了，UTG 還得同時打贏兩個人，不能因為知道他的 AQo 能跟注一家的全下，就把這十二組全加進三人的試算。'
      ],chart:{
        label:'SB 推 25bb，AQo 在大盲或開池方手上，跟注減棄牌',unit:'bb',colors:null,
        rows:earlyReply.flatMap((id,i)=>[
          [positions[i]+' 開 · BB 跟注全下',ev(shove[i],'AQo','C')],
          [positions[i]+' 自己跟注全下',ev(id,'AQo','C')]
        ]),
        insight:'兩家位置相鄰，作為開池方拿 AQo 都可以跟注全下。真正一格就翻過去的是大盲，這時候能不能關門比位置名稱更重要。'
      }},
      {title:'回來拆剛才的 88 和 AJo',paragraphs:[
        '固定 UTG+1 開、SB 推，BB 拿 AQo。先看其中一手。SB 遇到 UTG 開池，拿 AJo 幾乎都在跟或小加。換成 UTG+1 開，AJo 有 29% 推。排除 BB 的 A，九組乘上 29%，多了 2.61 組。AQo 打它約有 74% 勝率。假如小盲把這些 AJo 全部拿回去跟注，AQo 對全下範圍的估計勝率從 48.78% 降到 47.57%。',
        '再把 AJo 放回去，只抽走 88。這次沒有擋到 8，六組乘上 74% 推，多了 4.44 組，數量比 AJo 多。但 AQo 打 88 約有 44.7% 勝率，連打平所需的 45.2% 都不到。把 88 抽走，AQo 的平均勝率反而上升。',
        '把位置換晚，SB 會拿更多牌推。想知道 BB 哪些牌開始能跟注全下，先找新加進來的是被自己壓制的牌，還是原本就領先自己的牌。再回到開池方還沒棄牌的問題，確認剛剛估出來的優勢有沒有大到足以承擔第三家跟進的風險。'
      ],chart:figure('UTG+1 開，BB 的 AQo 只對上 SB 全下範圍的估計勝率',()=>{
        const g=versus(sb[1],'AQo','RAI');
        return [['原範圍',percent(g.eq)],['少 88',equityWithout(g,['88'])],['少 AJo',equityWithout(g,['AJo'])],
          ['兩手都少',equityWithout(g,['88','AJo'])]];
      },'每次從同一批 56.43 組開始。抽掉兩手還剩 47.82%，仍高於 UTG 開的 46.73%。其他手牌的頻率也變了。這是單挑試算，沒有重算第三家的反應。')},
    ],
    rule:'跟注全下以前，先確認後面還有沒有人能跟進。單挑只賺一點點的牌，第三家偶爾跟進就可能讓跟注變成負 EV。',
    transfer:'如果 SB 也棄牌，BB 面對 UTG 開池，拿 AQo，還要這麼保守嗎？',
    resolution:'跟、加到 7.5、直接推都顯示 2.065bb。這時候 BB 只面對 UTG 的開池，可以主動加注讓對手棄牌，平跟也能直接關門。',
  },
  {
    id:'cold-flat',focus:'AA',tags:[...tag25,'UTG','BTN','Cold call'],
    nodeIds:[small[5],small[0],small[2],small[3],sb[5],sb[0],'c25-BB-BTN',buttonSmall,blindReply],
    title:'BTN 開、SB 加到 6bb，BB 的 AA 有必要冷跟嗎？',
    intro:'8 人桌對稱碼量 25bb，BTN 開 2.1bb，SB 加到 6bb，BB 拿 AA。前面已經有兩家放錢，BB 要直接推，還是先跟，讓 BTN 有機會再推回來？',
    question:'BB 整個範圍只有約 0.31% 冷跟。單獨抽出 AA，有多常只跟到 6bb？',
    feedback:'AA 有 14.5% 跟，85.5% 推。這兩個比例跟剛才整體的 0.31% 用的是不同分母，不能直接說慢打很少，所以拿 AA 一定也很少跟。',
    sections:[
      {title:'先算跟完剩下幾個盲',paragraphs:[
        'BB 再補 5，原本的 10.1bb 變 15.1bb，兩盲各剩 19。BTN 如果棄牌，後手除以底池約 1.26。對 AA 來說，就算沒有先推，翻後要把錢放光也不用連續打很大的尺寸。',
        '如果 BTN 也補 3.9bb，池裡變 19bb，三家後手都剛好 19bb。BTN 還可以選擇直接推。慢打會有機會再收到一份投入，但不能直接假設他會因為看到兩個人都放到 6bb 就拿一堆弱牌推進來。',
        '拿 AA 時，移除兩張 A 以後，SB 加到 6 的範圍裡估計還有約 5.5 組 KK、3.2 組 QQ、3 組 KTo、2.9 組 QJo。這些組合出現在 SB 的 3bet 範圍，面對 BB 全下時未必都會跟注。組數按已知底牌調整，沒重建其他座位暗牌。',
      ],chart:chart('BB 各手牌只跟到 6bb',['AA','TT','66','AKo'].map(h=>[h,pct(small[5],a=>a.code==='C',h)]),'%')},
      {title:'全部直接推的牌，少拿多少才是重點',paragraphs:[
        'AA 跟 16.201bb，推 16.207bb，只差 0.006bb。66 跟 0.209、推 0.211bb，只差 0.002bb。AKo 卻差了 0.824bb。這三手都以推為主，改成跟注的代價卻差很多。',
        '假如 BTN 原本會拿 KQo 跟進，AKo 平跟就有機會留下這手較差踢腳。加注則有機會打掉一些仍有不少勝率的小對。若只跟，翻牌沒中 A 或 K，後面又有 BTN，BB 會更難決定要不要繼續跟注。這是評估平跟成本的一個方向，還得看各種牌面上的後續行動才能量化。',
      ],chart:chart('直接推減掉冷跟的 EV',['AA','TT','66','AKo'].map(h=>[h,+(ev(small[5],h,'RAI')-ev(small[5],h,'C')).toFixed(3)]))},
      {title:'換成 UTG 開池，AA 怎麼一組都不跟了？',paragraphs:[
        'UTG 開 2.1，SB 這次加到 7.1。BB 只能棄牌或推。這裡看不到 AA 跟注的 EV，連這個選項都沒給。記成「對 UTG 慢打一定虧」就多推了一步。',
        '同樣 25bb，換成 LJ 開，SB 也加到 7.1，BB 卻有跟注選項。AA 跟 17.672bb，推 17.706bb。比較兩棵樹前先打開選單，分清楚有給但沒人用，跟根本沒給。',
      ],chart:chart('有開放冷跟的節點，AA 走冷跟的比例',[2,3,5].map(i=>[positions[i]+' 開',pct(small[i],a=>a.code==='C','AA')]),'%')},
      {title:'假設大盲冷跟，BTN 該把 AA 算進去幾組？',paragraphs:[
        '再回到 BTN 開池、小盲加到 6bb。這次換到 BTN 的視角，已經看到大盲只跟。已知大盲拿 AA 有 14.5% 會跟，直接把六組都當成對手可能拿到的 AA，會把慢打的量放大好幾倍。',
        '六組乘上 14.5%，留下約 0.87 組。TT 和 66 加起來才約 0.24 組。換成 KQo，雖然只有 1% 跟，原本卻有十二組，乘完約 0.12 組，比 TT 略多。',
        '假設 BTN 自己拿 AKo。剩下的三張 A 只有三種配對，AA 的份量就從約 0.87 組降到 0.44 組。大盲的 TT 沒受影響，小盲的強牌也得另外扣掉一張 A 和一張 K。圖裡只抽了五手牌，還不能用這五列合計當成整個冷跟範圍。'
      ],chart:{
        label:'25bb，大盲冷跟到 6bb 的組合，尚未扣除 BTN 底牌',unit:' 組',colors:'call',
        rows:['AA','TT','77','66','KQo'].map(h=>[h,handCombos(small[5],h,'C')]),
        insight:'KQo 的冷跟頻率低於 TT，留下的組合卻稍多。從 BTN 估對手的範圍時，要把每手牌原本有幾組一起算進來。'
      }},
      {title:'慢打想誘 BTN 推，小盲到時候還能棄牌嗎？',paragraphs:[
        '小盲先加到 6bb，並沒有把決定做完。假設大盲只跟、BTN 推，小盲要先決定是否補到 25bb，才再輪到大盲。這條線沒有收錄後兩家的回應。',
        '有解的是大盲棄牌、BTN 推回來。這時小盲有約 37% 會棄牌。QJo 是其中一手，T9s 反而會跟注。原本加到 6bb 的 22 和 33 也都跟注全下，但它們進到這條路的部分合計只有約 2.14 組。遇到一個常常小加再棄牌的對手，得分清楚他只是常放棄不同花高牌，還是連小對也會棄牌。'
      ],chart:{
        label:'大盲已棄牌、BTN 推回，小盲再跟注全下比棄牌多賺多少',unit:'bb',colors:null,
        rows:['22','33','T9s','QJo'].map(h=>[h,ev(blindReply,h,'C')]),
        insight:'這一桌小盲能關門。若 BB 冷跟後還在後面，除了價格改變，也可能撞上慢打的大對。兩條線的跟注全下率要分開查。'
      }},
      {title:'BTN 真的看到大盲冷跟，哪一手最怕慢打的 AA？',paragraphs:[
        '先把小盲的牌放在旁邊。BTN 拿 TT，大盲所有會冷跟的牌扣完兩張 T，剩約 3.57 組，AA 的 0.87 組占了約四分之一。BTN 如果拿 AKo，剩下約 3.16 組冷跟牌，AA 只占約 14%。',
        '碰到 AA，AKo 明明更慘，攤牌權益不到 7%，TT 至少還有約 19%。但是 TT 比 AKo 更常碰到這手牌。如果碰到習慣把 AA 全部直接推的大盲，哪一手得到的好處反而比較大？'
      ],chart:figure('只看大盲冷跟的牌，BTN 的估計權益',()=>
        ['TT','AKo'].flatMap(h=>{
          const flats=versus(small[5],h,'C');
          return [[h+' 原本',percent(flats.eq)],[h+' 拿掉 AA',equityWithout(flats,['AA'])]];
        }),
        'TT 多贏 11% 左右，AKo 多不到 8%，順序換過來了。這次只移除大盲的 AA，沒有假設小盲一定放棄，也沒有把這個單挑勝率當成 BTN 反推的 EV。')},
    ],
    rule:'看到冷跟很少，先問分母是哪一段範圍，再查這條線有沒有冷跟選項。沒有這個行動就無法從解裡讀到它的成本。',
    transfer:'如果 BTN 開，SB 直接棄牌，BB 拿 AA 適合只補到 2.1bb 嗎？',
    resolution:'原解跟 9.257bb，加到 6.3bb 有 10.161bb。這次底池還小，BB 一跟就結束翻前行動，BTN 沒有再加注的機會。',
  },
  {
    id:'cold-five',focus:'A5s',tags:[...tag25,'HJ','CO','BTN','3bet jam'],
    nodeIds:[small[5],...small.slice(0,5),...shove,sb[5],'c25-BB-BTN',buttonSmall,buttonJam,blindReply],
    focusByNode:{[blindReply]:'QJo'},
    title:'A5s 可以推回去，為什麼不能跟注全下同樣的 25bb？',
    intro:'25bb，BTN 開 2.1bb，SB 加到 6bb，BB 拿 A5s，解裡直接推。換成 SB 先推，BB 跟注一樣要多放 24bb。投入的錢一樣，結果會差多少？最後再把 A5s 換回 BTN，看看 SB 的 QJo 願不願意再跟 19bb。',
    question:'同樣是把 25bb 全部打光，這兩個選擇各自跟棄牌比，賺賠差多少？',
    feedback:'面對非全下 3bet 推回去有 0.416bb，面對直接推跟注是負 1.168bb。相差 1.584bb，但這個差距不能全部解釋成 BB 有沒有讓對手棄牌的機會。',
    sections:[
      {title:'SB 選非全下 3bet，哪一家開池時 BB 開始能推？',paragraphs:[
        'UTG 開，SB 加到 7.1，推少 0.374bb。到 LJ 同樣加到 7.1，竟然更差，少 0.896bb。開池位置往後移，BB 推的 EV 未必跟著增加。SB 遇到 UTG 有約 4.45% 小加注，遇到 LJ 只剩約 3.32%，同時直接推從約 4.0% 增加到 7.7%。',
        '換成 HJ 開，SB 改加到 6.6bb，BB 推多 0.008bb，幾乎就在打平附近。CO 開多 0.040bb，BTN 開、SB 加到 6 才多到 0.416bb。這裡同時換了開池方、SB 的範圍和尺寸，不能把 HJ 當成所有桌子通用的分界。',
      ],chart:across('A5s 面對 SB 非全下 3bet，BB 推回去',small,'A5s','RAI')},
      {title:'SB 直接推，A5s 的攤牌勝率反而高一點',paragraphs:[
        '只看 BTN 開那格。SB 有約 4.2% 加到 6，19.1% 直接推。移除 A5s 以後，A5s 對 SB 加到 6bb 的整段範圍，攤牌勝率約 43.4%，對直接推那段約 44.8%。',method,
        'SB 先推的時候，就算 BTN 一定棄牌，BB 補 24 去分 53.1bb，打平也要約 45.2%。44.8% 還差一點，何況 BTN 也可能跟進，改變最後能分到的底池比例。',
        'SB 只加到 6bb，BB 推，兩家都可能棄牌。假如兩家都棄牌，BB 收下 10.1bb。若有人跟注，要用實際跟注範圍重算勝率，不能套用剛才的 43.4%。還要注意，BB 推了以後先由 BTN 決定，才輪回 SB。',
      ],chart:across('A5s 面對 SB 直接推，BB 跟注',shove,'A5s','C')},
      {title:'只剩 BB 跟 BTN，還需要推嗎？',paragraphs:[
        'SB 棄牌，BB 拿 A5s 平跟 1.840bb，直接推 1.765bb，原解全部跟注。SB 先加到 6，BB 平跟 0.206bb，推 0.416bb。前面多了一家強範圍，推本身賺得比較少，但平跟掉得更多。',
        '第一條線 BB 只要補 1.1bb 就能關門。第二條線得補 5bb，BTN 還能再加。多了一家以後，推本身的 EV 雖然下降，平跟卻變得更不划算，所以兩個行動的優先順序對調了。',
      ],chart:chart('BTN 開，A5s 的推與跟，分開算',[
        ['SB 棄牌 · 跟',ev('c25-BB-BTN','A5s','C')],['SB 棄牌 · 推',ev('c25-BB-BTN','A5s','RAI')],
        ['SB 加 · 跟',ev(small[5],'A5s','C')],['SB 加 · 推',ev(small[5],'A5s','RAI')]
      ])},
      {title:'拿 A5s 跟注小盲的全下，換成 BTN 就夠了嗎？',paragraphs:[
        '把 A5s 換到 BTN，等大盲棄牌。小盲若加到 6bb，BTN 跟注能賺 1.083bb，推多一點。若小盲直接推，這次再跟 22.9bb 就能關門，跟注全下能多賺 0.294bb。換算底池份額約 (22.9 + 0.294) ÷ 52，只有 44.6%，換成大盲剛才的單挑價格還不夠。',
        '大盲推的時候，開池方還能先選擇是否跟注全下，小盲才做最後決定。BTN 反推就只剩小盲能跟注全下。兩家都願意拿 A5s 主動推，卻只有開池方願意用 A5s 跟注全下。'
      ],chart:{
        label:'小盲先加到 6bb 或先推，A5s 採取圖中行動比棄牌多賺多少',unit:'bb',
        colors:['jam','jam','call','call'],
        rows:[[small[5],buttonSmall],[shove[5],buttonJam]].flatMap((ids,i)=>ids.map(id=>[
          nodes[id].actor+(i?' 跟注全下':' 反推'),ev(id,'A5s',i?'C':'RAI')
        ])),
        insight:'兩欄的 BTN 都等到大盲棄牌。輪回 BTN 跟注全下時，價格便宜了 1.1bb，也確定可以單挑攤牌。'
      }},
      {title:'自己領先的 QJo，會希望他跟注全下嗎？',paragraphs:[
        '固定最後這一手。BTN 拿 A5s 開 2.1bb，SB 加到 6bb，BB 棄牌，BTN 推。這一條線可以直接查到小盲的回應。小盲拿 QJo 全部棄牌，拿 T9s 卻每次都跟注全下。先前的 3bet 只留下約 2.88 組 QJo 和 0.44 組 T9s，兩手都沒被 A5s 擋住。',
        '假如 QJo 接下來，A5s 單挑有約 58.73% 勝率。從 BTN 決定反推的那一刻開始，要再放 22.9bb。跟完兩人各 25bb，另有大盲和前注，最後是 52bb。所以這次反推約能拿回 52 × 58.73% − 22.9 = 7.64bb。',
        '可是小盲如果棄牌，BTN 相對現在棄牌可以多拿整個 10.1bb。若讓 QJo 跟注，A5s 就少賺 2.46bb。要讓對手跟注比棄牌更有利，A5s 得有超過 (22.9 + 10.1) ÷ 52，約 63.5% 的攤牌勝率。這和全下有沒有正收益，是兩個不同的門檻。',
        '換到 SB，他還要補 19bb。A5s 當然希望 QJo 棄牌，但 SB 看不到這兩張牌，得拿 QJo 去跟 BTN 所有會反推的牌比。原解這樣跟注比棄牌少賺 0.281bb，換成 T9s 則多 0.733bb。'
      ],chart:figure('BTN 用 A5s 反推，各種結果比現在棄牌多拿多少？',()=>{
        const call=nodes[buttonSmall].depth-2.1,pot=nodes[blindReply].pot+19;
        const smallRaise=versus(sb[5],'A5s','R6');
        return [['SB 棄牌',nodes[buttonSmall].pot],...['QJo','T9s','22','AA'].map(h=>{
          const {eq}=smallRaise.kept.find(x=>x.name===h);
          return [h+' 跟注全下',+(pot*eq-call).toFixed(3)];
        })];
      },'每列固定小盲的一手牌做單挑估算。QJo 跟注是假設，原解的 QJo 會棄牌。四手牌的權重不同，不能把這幾列直接平均成推的 EV。',null,'bb')},
    ],
    rule:'分開估主動推和跟注全下的價值。即使對手直接推的牌比較弱，跟注也沒機會讓他棄牌，後面甚至還有人可以跟進。',
    transfer:'SB 加到 6bb，BB 拿 A5s 如果只跟，是負 EV 嗎？',
    resolution:'跟注比棄牌多 0.206bb，仍然有賺。但推有 0.416bb，所以改成跟少拿 0.210bb。這個數字跟前面兩條不同路徑的 1.584bb 回答的是不同問題。',
  },
];
