import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass,ranks} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';

const seats=['LJ','BTN'];
const flop=board=>seats.map(pos=>'c30-'+pos+'-'+board);
const ace=flop('Ad6s2h'),low=flop('7d6c5c');
const facing=(roots,price)=>roots.map(root=>root+'9c-X-vs-'+price);
const againstAce=facing(ace,'R7p9'),againstLow=facing(low,'R3p15');
const raised=againstAce.map(id=>id+'-vs-R16p25');
const differentPrices=[
  [ace[0]+'-X-vs-R1p15-C-9c-X','LJ 1.15','R6.65'],
  [ace[0]+'9c-X','LJ 1.9','R7.9'],
  [ace[1]+'9c-X','BTN 1.9','R7.9'],
  [ace[1]+'-X-vs-R3p15-C-9c-X','BTN 3.15','R9.95'],
];
const examples=(roots,points,side,combo,extra)=>{
  const spectrum=points[side];
  const ids=[spectrum,...points,...roots.flatMap(k=>[k+'9c-X',k+'9c',k+'-XB',k+'-X',k]),...extra];
  return {spectrum,nodeIds:[...new Set(ids)],focus:handClass(combo)};
};
const pct=x=>+(100*x).toFixed(2);
const action=(id,code)=>nodes[id].actions.find(a=>a.code===code);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const frequency=(id,hero,code)=>pct(suitDecision(id,hero).freq[index(id,code)]);
function raiseFrequency(id,hero){
  const {freq}=suitDecision(id,hero);
  return pct(nodes[id].actions.reduce((sum,a,i)=>a.code.startsWith('R')?sum+freq[i]:sum,0));
}
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);

// Condition on BB's exact two cards. The other seat's reach already
// incorporates both bets, so multiplying by either rate again is incorrect.
function share(id,hero,include){
  const rows=legalReplies(hero,jointDeal(id)[0].rows);
  return pct(mass(rows.filter(include))/mass(rows));
}

function callGain(id,combo){
  const {ev}=suitDecision(id,combo);
  return +(ev[index(id,'C')]-ev[index(id,'F')]).toFixed(3);
}

// A duel fixes both hands at the turn and deals all 44 possible rivers.
// No further betting is assumed in this chart.
function duels(id,heroes,villains){
  return villains.flatMap(v=>heroes.map(h=>[
    boardText(h)+' 對 '+boardText(v),pct(showdownRates(nodes[id].board,h,[v])[0])
  ]));
}

const fours=['Qc4d','Qd4c'];
function oneHigherClub({combo},hero){
  const cards=combo.match(/../g).filter(c=>c[1]==='c');
  if(cards.length!==1)return false;
  const held=hero[1]==='c'?hero[0]:hero[2];
  return ranks.indexOf(cards[0][0])<ranks.indexOf(held);
}

export const positionTurnLessons=[
  {
    id:'turn-position-six',title:'拿一對 6 抓第二槍，為什麼對 LJ 幾乎全部棄牌，對 BTN 卻常跟？',
    tags:['Chip EV','30bb','轉牌','SRP','LJ','BTN','BB','65s','抓詐'],
    ...examples(ace,againstAce,0,'6d5d',[
      ...raised,...differentPrices.map(([id])=>id),ace[0]+'-X-vs-R1p15',ace[1]+'-X-vs-R3p15',
    ]),
    focusByNode:Object.fromEntries([...raised,...differentPrices.map(([id])=>id),...ace.map(id=>id+'-X')].map(id=>[id,'A5s'])),
    holding:'6d5d',
    intro:'30bb，LJ 開到 2.1bb，其他人棄牌，大盲拿 6🔷5🔷 跟。翻牌 A🔷6♠️2❤️，過牌跟 1.9bb。轉牌 9☘️，你又過牌，對方在 9.5bb 裡打了 7.9bb。現在只剩第三對。',
    question:'如果把開池的人換成 BTN，兩街都打同樣大小，大盲會多守一些牌嗎？',
    feedback:'大盲面對 BTN 這一注，整體棄牌率還稍微高一點。單看 6🔷5🔷，跟注率卻比對 LJ 高了 73%。連加注一起算，繼續打的比例多了 87.2%。',
    sections:[
      {title:'先看這組 65 怎麼走到轉牌',followCombo:'6d5d',paragraphs:[
        '回到翻牌。手上有對 6，還有後門方塊。面對 1.9bb，這組牌對 LJ 約有四分之三跟注，對 BTN 卻只有一半多。其他時候多半已經加注，走到另一條路上。',
        '跟注後發了 9☘️，後門花落空，對方拿 K9 也反超了。現在看到 7.9bb，對 LJ 只有 0.1% 跟注、0.8% 加注。對 BTN 則有 73.1% 跟注、15% 加到 16.25bb，這兩個動作的 EV 只差約 0.03bb。',
        '跟注要投入 7.9bb，跟注後底池有 25.3bb。假設不再下注，拿到 31.2% 就打平。這手對 LJ 有 39.1% 勝率，對 BTN 有 42.3%，照這個算法兩邊都能跟。問題是河牌還剩 18.1bb 能打。如果沒補到牌，對手再開一槍，你可能得棄掉原本能贏的牌。',
      ],chart:chart('面對轉牌 7.9bb，大盲棄牌多少？',()=>[
        ...againstAce.map((id,i)=>['全體對 '+seats[i],pct(action(id,'F').freq)]),
        ...againstAce.map((id,i)=>['6🔷5🔷 對 '+seats[i],frequency(id,'6d5d','F')]),
      ],'前兩列看大盲整體，後兩列只看手上這組 65。整體差不到 3%，負責防守的牌卻可能換了一大批。','fold')},
      {title:'這筆大注裡，一對 6 還贏誰？',paragraphs:[
        '兩家翻牌都打過 1.9bb，但 LJ 在大盲過牌後約有 39% 選這個尺寸，BTN 約 29%。翻前入池的牌不同，翻牌還各自挑過一次。現在要拿來比較的，是其中願意再打 7.9bb 的牌。',
        '先拿掉用到 6🔷 或 5🔷 的對手組合。把剩下的牌按走到這裡的權重相加，帶 A 的牌在 LJ 這一注裡占了一半，BTN 只有三分之一左右。差距看起來很大，但還沒數到轉牌的 9。',
        'BTN 有 K9o、Q9o，兩類合計約 5.3 組。只要拿到其中一手，大盲現在照樣落後。另一端則有 K7o、Q8o，這兩類在 LJ 這筆下注裡一組都找不到。面對同樣的大注，能抓到的高牌也換了一批。',
      ],chart:chart('大盲拿 6🔷5🔷，對手的第二槍裡有多少 A 和 9？',()=>[
        ...againstAce.map((id,i)=>[seats[i]+' 帶 A',share(id,'6d5d',r=>r.key.includes('A'))]),
        ...againstAce.map((id,i)=>[seats[i]+' 有 9 無 A',share(id,'6d5d',r=>r.key.includes('9')&&!r.key.includes('A'))]),
      ],'A9 已經算進帶 A 那一欄。把兩欄合起來，LJ 約 56%，BTN 約 52%。只盯著頂對看，會高估兩家差距。其餘的牌仍有 TT、JJ 這類贏過 6 的口袋對。',null,'%',2)},
      {title:'河牌不可能成花，5 的花色還能改變什麼？',paragraphs:[
        '只看對 LJ 這一桌，把 5🔷 換成 5☘️。兩手都是一對 6，桌上四種花色都有，誰都做不出同花。前者幾乎全部棄牌，後者卻有四成多跟注。',
        '看看 LJ 的 A5。這筆下注裡找不到 A5o。A🔷 已經在桌上，所以拿 5🔷 擋不到任何 A5s。拿 5☘️ 卻能拿掉 A☘️5☘️，約 0.33 組。同時也拿掉了約 0.06 組 K☘️5☘️，這部分本來是我們贏的。',
        '這次換花色，跟注從小虧變成接近打平。再把 5🔷 改成更小的 3🔷，竟然整手都跟。兩手勝率只差不到 0.1%，跟注的 EV 卻差了 0.31bb。',
      ],chart:chart('固定 6🔷 對 LJ，跟注比棄牌多賺多少？',()=>['6d5d','6d5c','6d4d','6d3d'].map(c=>[
        boardText(c),callGain(againstAce[0],c),
      ]),'6🔷5☘️ 跟或棄牌只差約 0.001bb，這種差距可能受求解收斂影響。更值得追的是 6🔷3🔷。為什麼補成兩對時，小踢腳反而可能比較好？',null,'bb',2)},
      {title:'同樣補到兩對，有時候對方也一起補到了',paragraphs:[
        '假設 LJ 亮出 A♠️5♠️。你拿 6🔷5🔷，河牌來 5，對手拿 A 和 5 兩對，你拿 6 和 5 兩對，還是輸。只剩兩張 6 能贏。換成 6🔷3🔷，除了兩張 6，三張 3 也能贏。',
        '對方換成 A♠️3♠️，兩手的勝張就反過來了。兩個例子該給一樣的分量嗎？LJ 拿 A♠️5♠️ 有約九成打這個尺寸，A♠️3♠️ 卻只有四分之一。合計所有花色，這一注有約 0.97 組 A5s、0.25 組 A3s。',
        '這是一種能檢查的差異。若補到兩對後對手還會拿頂對跟注，補到哪一張就更重要。但這裡沒有河牌行動，無法把 0.31bb 全算在這幾手牌頭上。',
        '再往下看一對 2，面對 LJ 同樣的 7.9bb，5🔷2🔷 有約 99% 棄牌，3🔷2🔷 卻每次都跟。它們現在都落後 A、9 和 6，光看一對有多大，沒辦法排出跟注的優先順序。還得回頭找 LJ 會用 5🔷 或 3🔷 搭配哪些牌，連打兩次詐唬。',
      ],chart:chart('攤開雙方底牌，發完 44 張可能的河牌',()=>duels(againstAce[0],['6d5d','6d3d'],['As5s','As3s']),
        '每兩列只換大盲的踢腳。對上 A5，3 比 5 多三張勝牌。把對手換成 A3，原本的優勢就消失了。先確認對手哪一手更常走到這裡。'),
        riverStudy:{board:nodes[againstAce[0]].board,seats:['BB','LJ'],hands:[['6d5d','6d3d'],['As5s','As3s']],initial:'5h'}},
      {title:'翻牌改打小注，LJ 還會用 A5 打第二槍嗎？',paragraphs:[
        '換到 LJ，手上是 A♠️5♠️。翻牌改打 LJ 更常用的 1.15bb，大盲跟注。轉牌同樣發 9☘️，大盲過牌。底池變成 8bb，打 6.65bb 也是八成三池。',
        '這次 LJ 有八成多過牌。拿掉手裡的 A♠️ 和 5♠️ 後，大盲沒配到公共牌、也沒有口袋對的部分，從先前約 23% 增加到 29%。這些高牌有些本來就很難再跟注大注。過牌也能帶著頂對看河牌。',
        '不過這手在小底池裡過牌比打 6.65bb 只多約 0.019bb。實戰看到對手換了翻牌價格，應該先重估他有哪些頂對還會用較大的尺寸下注。沒有大盲面對這個新價格的回應資料，先別替 65 指定跟注率。',
      ],chart:chart('翻牌各打多少後，A♠️5♠️ 轉牌會打八成三池？',()=>differentPrices.map(([id,label,code])=>[
        label+'bb',frequency(id,'As5s',code),
      ]),'列名是翻牌下注額。BTN 從 1.9bb 換成 3.15bb，這手還是多半打大注。要一起看翻牌下注尺寸和雙方位置怎麼影響跟注範圍，不能只看底池大小。','raise')},
      {title:'如果 65 過牌加注，原本打第二槍的 K9 怎麼辦？',paragraphs:[
        '回到翻牌跟了 1.9bb、轉牌面對 7.9bb 的兩桌。固定 BB 的 6🔷5🔷，試著加到 16.25bb。LJ 和 BTN 整體都棄將近一半，兩桌的棄牌率只差約 1%。',
        '現在換到開池那一邊，拿 K🔷9🔷。同一手中對，LJ 面對加注有約 90% 棄牌，BTN 卻直接推。明明輪到 BB 時才在比一對 6，輪到開池方，就得先問 BB 還會拿什麼一起加注。',
        '固定開池方的 K🔷9🔷，重新數 BB 加到 16.25bb 的牌。面對 LJ，只剩約 3.63 組，光 96 兩對和 66 暗三條就超過一半。面對 BTN 有 18.15 組，前面這兩種牌都不見了，反而是 A7、A8 占了四成多。',
        'K9 當然還是輸 A7、A8。只是對手能加注的牌多了，裡面也有 65、64 和還沒成對的 43。BTN 拿 K9 跟注和推都比棄牌多約 0.79bb，兩者差不到 0.01bb。先學會辨認這一桌可以繼續，再研究接下來用哪個動作。',
      ],chart:chart('開池方拿 K🔷9🔷，BB 加注裡有多少這兩類牌？',()=>raised.flatMap((id,i)=>{
        const rows=legalReplies('Kd9d',jointDeal(id).find(p=>p.pos==='BB').rows);
        const fraction=types=>pct(mass(rows.filter(r=>types.includes(r.key.slice(0,2))))/mass(rows));
        return [['對 '+seats[i]+'　96、66',fraction(['96','66'])],['對 '+seats[i]+'　A7、A8',fraction(['A7','A8'])]];
      }),'這裡每一列都固定開池方拿 K9。已經換到對方視角，BB 可以拿所有不撞牌的組合。面對 LJ 時，6🔷5🔷 本身只有 0.8% 走這條加注線。','raise')},
    ],
    transfer:'回到翻牌打 1.9bb、轉牌打 7.9bb。只把第三對換成底對，對 LJ 還看得到相同的踢腳差異嗎？',
    resolution:'5🔷2🔷 有 99.1% 棄牌，3🔷2🔷 卻每次都跟注。兩手都比對方的 A、9、6 小，光靠現在是哪一對，還排不出先放棄哪一手。',
    rule:'抓第二槍，先查這個價格下有哪些牌已經反超，再看發出你想要的河牌時，對方會不會同時湊成更大的牌。跟或棄牌的 EV 很接近時，如果對手常用 K9 做價值下注，卻很少用 K7、Q8 詐唬，就可以多棄牌一點。',
  },
  {
    id:'turn-position-club',title:'大盲拿 Q4 同時聽順子和同花，為什麼梅花在 Q 上就幾乎都加注？',
    tags:['Chip EV','30bb','轉牌','SRP','LJ','BTN','BB','Q4o','同花聽牌','過牌加注'],
    ...examples(low,againstLow,1,'Qc4d',low.map(k=>k+'-X-vs-R3p15')),
    focusByNode:Object.fromEntries(low.flatMap(root=>[root+'9c-X',root+'-X']).map(id=>[id,'T8s'])),
    holding:'Qc4d',
    intro:'30bb，BTN 開到 2.1bb，大盲拿 Q☘️4🔷 跟。翻牌 7🔷6☘️5☘️，過牌跟 1.9bb。轉牌 9☘️，大盲過牌，BTN 在 9.5bb 裡打 3.15bb。',
    question:'把梅花從 Q 換到 4，兩手都還有機會做成同花或順子。差別有大到要改變現在的打法嗎？',
    feedback:'先想一下，你希望河牌發什麼？如果第一個想到的是梅花，接下來得看對手靠哪一張牌繼續。碰到某幾手順子，你拿 4☘️ 連一張勝牌都沒有。',
    sections:[
      {title:'翻牌同樣面對三分之一池，先看是誰打的',followCombo:'Qc4d',paragraphs:[
        '翻牌還只有兩張梅花。大盲拿 Q☘️4🔷 或 Q🔷4☘️，來 3 或 8 都能成順，想成花得連來兩張梅花。面對 BTN 的 1.9bb，連沒梅花的 Q🔷4♠️ 都有將近 99% 會跟注。',
        '把翻牌下注改成 3.15bb，Q🔷4♠️ 對 BTN 有約 94% 會棄牌，對 LJ 更接近全部棄牌。這裡選的兩組帶一張梅花的 Q4，對兩家都幾乎每次都跟注。現在還沒發轉牌，能帶到下一街的 Q4 已經不同。',
        '接下來固定翻牌只打 1.9bb。這條路對 BTN 還算常見，對 LJ 很少見。先用 BTN 把這手牌想清楚，再來看換成 LJ 時，哪些判斷還靠得住。',
      ],chart:chart('大盲過牌後，開池方選哪個翻牌尺寸？',()=>low.flatMap((id,i)=>
        ['R1.9','R3.15'].map(code=>[seats[i]+' '+code.slice(1)+'bb',pct(action(id+'-X',code).freq)])
      ),'兩家在 5.7bb 都常打 3.15bb。改看 1.9bb，BTN 用這個尺寸的頻率卻是 LJ 的十倍。只挑同樣的價格來比，也可能挑到一邊很少走的路。','raise')},
      {title:'9☘️ 讓花有了機會，卻讓順子打了折扣',paragraphs:[
        '先看沒梅花的 Q🔷4♠️。轉牌過牌後，面對 BTN 這筆小注竟然有 98.5% 棄牌。河牌來 3，做成 7 高順，還是輸給任何一張 8。來 8 更麻煩，桌面自己就有 9 高順，對方有 T 還能贏你。',
        '換回帶梅花的兩手。跟注要投入 3.15bb，跟注後底池有 15.8bb，不再下注的話只要約兩成勝率就夠。Q🔷4☘️ 有約 25%，Q☘️4🔷 約 30%。兩手都有理由繼續，但用什麼方式繼續，差得很多。',
        'Q☘️4🔷 約四分之三加到 8.35bb，另有 23% 加到 11.85bb。加到 8.35bb 比跟注多約 0.041bb。現在只有 Q high，若能逼掉一對就有收穫。更值得釐清的是，遇到不可能輕易放棄的成牌，這次加注還留幾條退路？',
      ],chart:chart('BTN 轉牌打 3.15bb，大盲怎麼繼續？',()=>[
        ...fours.map(c=>[boardText(c)+' 跟',frequency(againstLow[1],c,'C')]),
        ...fours.map(c=>[boardText(c)+' 加',raiseFrequency(againstLow[1],c)]),
      ],'加注合計所有尺寸。拿 Q☘️ 的一手多了約 5% 勝率，過牌加注卻多了 60% 以上。要找出差別，先拿同一手順子跟它們打。',['call','call','raise','raise'],'%',2)},
      {title:'對上 T8，只換一張花色就差八張勝牌',paragraphs:[
        'BTN 這筆下注裡有 T☘️8♠️，已經是 T high 順。不管你拿哪組 Q4，單靠 3 或 8 補順都贏不了。桌上三張梅花，兩家手上各一張，牌堆裡還有八張。',
        '你拿 Q☘️，這八張全贏。你拿 4☘️，這八張都會讓對方做成更大的花。再把對方的 T☘️ 換成 T🔷，他還是同一條順，卻再也沒辦法跟你一起成花。兩組 Q4 都有九張梅花能贏。',
        '如果 BTN 兩張都是梅花呢？對上 T☘️8☘️，拿 Q☘️ 還有七張梅花沒看見，但 7☘️ 會讓對方湊成 6 到 T 的同花順。真正能贏的只剩六張。',
      ],chart:chart('固定 BTN 拿 T8，大盲發完河牌的勝率',()=>duels(againstLow[1],fours,['Tc8s','Td8s']),
        '每一列都算過 44 張可能的河牌。把 T🔷 換成 T☘️，大盲拿 Q☘️ 只少一張勝牌，拿 4☘️ 卻少了九張。'),
        riverStudy:{board:nodes[againstLow[1]].board,seats:['BB','BTN'],hands:[['Qc4d','Qd4c'],['Tc8s','Td8s','Tc8c']],initial:'7c'}},
      {title:'這種被更大梅花壓住的情況有多常見？',paragraphs:[
        '把 BTN 願意再打 3.15bb 的牌全部放回來，扣掉和大盲撞牌的組合。按各手走到這裡的權重算，手上恰好一張梅花，而且比我們大的，占了多少？',
        '拿 Q☘️，只有 A☘️、K☘️ 這兩張比我們大。換成 4☘️，連剛剛看到的 T☘️ 都算進來。也要看自己擋了誰。拿 Q☘️，對方不可能有 Q☘️T☘️、Q☘️8☘️。拿 4☘️ 則擋住了 A☘️4☘️、K☘️4☘️。',
        '換成 LJ，拿 4☘️ 時，碰到一張更大梅花的比例稍微下降。但對手已經成花的比例，卻從 BTN 約 9.6% 增加到 LJ 約 15.8%。只數聽牌就會漏掉這一段。',
      ],chart:chart('對手第二槍裡，剛好一張更大梅花的占比',()=>fours.flatMap(c=>againstLow.map((id,i)=>[
        seats[i]+' 對 '+boardText(c),share(id,c,r=>oneHigherClub(r,c)),
      ])),'分母是所有合法下注組合。兩張梅花已經成花，留在分母，沒算進分子。圖中也包括還沒有一對的牌，不能把整欄當成順子或當成加注後一定會跟的牌。')},
      {title:'連跟注都小虧，為什麼畫面上還常加注？',paragraphs:[
        '先看 BTN。拿 Q🔷4☘️ 跟注比棄牌多約 0.2324bb，加到 8.35bb 多約 0.2338bb。差不到 0.002bb，這點差距可能來自求解收斂誤差。保留兩種打法就好。',
        '對 LJ 就奇怪了。Q🔷4☘️ 有 34% 棄牌，剩下的時候仍以加注居多。但跟注和每個加注尺寸的 EV 都比棄牌低，連虧最少的加到 8.35bb 也少了約 0.18bb。',
        '往前追，LJ 在翻牌只用不到 2% 的範圍打 1.9bb。到轉牌再打小注，雖然還列得出 314 組底牌，按到達權重加起來只剩約 3.33 組，BTN 則約 45.58 組。這說明走到這裡的牌很少，無法證明頻率和 EV 為什麼對不上。',
        '所以這裡會保留疑問。沒有加注後的實際回應，無法認定 LJ 會棄掉太多順子，也不適合照著這裡的比例加注。',
      ],chart:chart('拿同一組 Q4，跟注比棄牌多賺多少？',()=>fours.flatMap(c=>againstLow.map((id,i)=>[
        seats[i]+' '+boardText(c),callGain(id,c),
      ])),'Q☘️4🔷 在兩桌跟注都有餘裕。Q🔷4☘️ 對 BTN 可以跟，換成 LJ，跟注的 EV 就變成負的。這時如果還常加注，原本會預期至少有一個加注尺寸能獲利。',null,'bb')},
      {title:'如果你是 BTN，手上的 T8 怕哪一個加注？',paragraphs:[
        '剛才一手 T☘️8♠️ 讓 4☘️ 的同花聽牌完全沒用。現在換你拿這手順子，翻牌打 1.9bb 被跟，轉牌打 3.15bb。大盲可以加到 8.35bb 或 11.85bb，兩個尺寸裡會有同樣多的半詐唬嗎？',
        '先不預設他一定拿 Q4。固定自己的 T☘️8♠️，逐一挑出 BB 會加到這個價格的組合。面對小一點的加注，順子還能分到約 73% 的底池。面對大一點的，只剩約 60%。換成沒梅花的 T🔷8♠️，碰到大的加注連一半都分不到。',
        '但勝率不到一半就要放棄嗎？面對 11.85bb，BTN 已經打了 3.15bb，只要再投入 8.7bb。跟完底池 33.2bb，若之後不再下注，需要約 26.2%。還得考慮河牌能拿回多少，但只用「這手牌現在常常落後」就棄牌，忽略了自己拿到的價格。',
        '回到 BB 這邊。要是拿一張小梅花半詐唬，別先假設對手會放棄順子。連沒梅花的 T8 用攤牌勝率來看都有不少餘裕。加注要靠他棄掉哪些一對，跟被順子繼續時手上有幾張能贏，兩件事都要算。',
      ],chart:chart('固定 BTN 拿 T8，對上 BB 兩種加注範圍的攤牌勝率',()=>['Tc8s','Td8s'].flatMap(c=>{
        const {actions}=replyEquity(againstLow[1],c);
        return ['8.35','11.85'].map(size=>[boardText(c)+' 對 '+size,pct(actions.find(a=>a.code==='R'+size).equity)]);
      }),'每格只算 BB 選這個加注額的部分，已扣掉 BTN 的底牌。圖裡沒有 BTN 接下來的跟注率，不能據此說順子一定會跟。')},
    ],
    transfer:'實戰遇到拿順子不太肯棄牌的人，這兩組 Q4 會先挑哪手加注？',
    resolution:'如果還想留一手半詐唬，先挑 Q☘️4🔷。就算對方帶著 T☘️ 跟下來，河牌再來梅花還有機會反超。若他連小注都只用強花和帶 A☘️ 的牌，原本預期能逼掉一對的好處就得重算。',
    rule:'有聽牌時，先找加注最怕被哪幾手跟。把雙方會一起進步的河牌攤開，再決定哪一手適合把底池造大。',
  },
];
