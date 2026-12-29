import nodes from '../../data.js';
import deals from '../../equity.json' with {type:'json'};
import {boardText} from '../../notation.js';
import {gap,handCombos,handEV,pct} from '../../frequency.js';
import {chart as evidence} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies,withThinReplies} from '../../reply-weights.js';
import thin from '../../thin-replies.json' with {type:'json'};
import {equity,faces,riverShares,weightedEquity} from './seated-evidence.js';

const co='f80-co-btn-Ad6s2h';
const small=co+'-9c-B';
const wet='c30-BB3-7d6c5c';
const clubs=wet+'9c-X';
const clubPush=clubs+'-vs-RAI',clubCatch=['AcKd','AsKd'];
const dry='c30-BB3-Ad6s2h';
const nine=dry+'9c-X';
const sb='f80-lj-sb-7d6c5c';
const paid=sb+'-9c-B';
const srp='c30-BTN-7d6c5c';
const diff=(id,k,a,b)=>+gap(id,k,a,b).toFixed(4);
const chart=(label,rows)=>({label,rows,unit:'bb'});
const compare=(label,id,hands,a,b)=>chart(label,hands.map(k=>[k,diff(id,k,a,b)]));
const vsRaise=small+'-vs-R26p5';
const coLine=[small,co+'-9c',co+'-B',co,vsRaise];
const coTags=['轉牌','Chip EV','80bb','CO','BTN','4bet pot'];
const threeTags=['轉牌','Chip EV','30bb','BTN','BB','3bet pot'];
const percent=x=>+(100*x).toFixed(2);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);

// Rare checks matter here. Count every legal reply after fixing the
// bettor's suits, then condition on just the action in the chart.
function replyMass(id,held){
  const {actor,board,actions}=nodes[id];
  const all=withThinReplies({actor,board,actions:actions.map(a=>a.code)},suitDecisions(id),thin[id]);
  const rows=legalReplies(held,all);
  return (hand,code)=>{
    const i=index(id,code);
    return rows.filter(r=>handClass(r.combo)===hand).reduce((sum,r)=>sum+r.reach*r.freq[i],0);
  };
}

function queens(){
  const {mass,equity}=replyEquity(small,'QhQd').actions.find(a=>a.code==='R26.5');
  const count=replyMass(small,'QhQd');
  const rows=[['原本的加注',percent(equity)]];
  let removed=0;
  for(const pair of ['77','55','88']){
    removed+=count(pair,'R26.5');
    // On Ad6s2h9c only the two remaining cards of that rank beat QQ.
    rows.push([(pair==='77'?'拿掉 ':'再拿掉 ')+pair,percent((mass*equity-removed*42/44)/(mass-removed))]);
  }
  rows.push(['跟完就攤牌',percent((26.5-5.35)/(nodes[co+'-9c'].pot+2*26.5))]);
  return rows;
}

function pairResponses(){
  const id=nine+'-vs-R2p7',count=replyMass(id,'9h8h');
  const {call,raise}=replyEquity(id,'9h8h');
  return ['KQs','KK'].flatMap(hand=>[
    [hand+' · 跟注',percent(count(hand,'C')/call.mass)],
    [hand+' · 全下',percent(count(hand,'RAI')/raise.mass)],
  ]);
}

function kingsAndQueens(){
  const kqs=suitDecisions(paid,'KQs'),i=index(paid,'C');
  const total=kqs.reduce((sum,r)=>sum+r.reach,0);
  const profit=include=>+(kqs.filter(include).reduce((sum,r)=>sum+r.reach*r.ev[i],0)/total).toFixed(3);
  return [['四種都跟',profit(()=>true)],['只跟梅花',profit(r=>r.combo==='KcQc')]];
}

function suitEquity(id,seat,hands){
  const {rows}=deals[id].players[seat];
  return hands.map(hand=>[boardText(hand),rows.find(([combo])=>combo===hand)[1]]);
}

export const turnCourse=[
  {
    id:'turn-punt',title:'兩槍都打 10%，55 怎麼突然想加到五倍？',
    tags:[...coTags,'詐唬','小對子'],nodeIds:coLine,focus:'55',focusByNode:{[vsRaise]:'QQ',[co]:'QQ',[co+'-9c']:'QQ'},
    intro:'80bb，CO 開到 2.3bb，BTN 3b 到 8bb，CO 4b 到 21bb，BTN 跟注。翻牌 A🔷6♠️2❤️，CO 打 4.45bb 被跟。轉牌 9☘️，底池 53.4bb，CO 再打 5.35bb。輪到 BTN，先比較 55、77、88。',
    question:'小對子該拿去加注，還是留著攤牌？',
    feedback:'55 和 77 幾乎都加到 26.5bb，88 卻只有約三成這麼做。可以先把三手都當成平跟，分別算改成加注會多賺多少。',
    sections:[
      {title:'把小對子轉成詐唬，能比跟注多賺多少？',paragraphs:[
        '55 跟注的 EV 約 0.173bb，加注有 0.665bb。換成 88，跟注還有 0.146bb，加注卻變成負值。兩手跟注的 EV 很接近，真正拉開差距的是加注的收益。只說「88 有攤牌價值」還解釋不完。',
        '先做個簡化。BTN 加到 26.5bb，假設 CO 棄牌，BTN 就贏走 58.75bb。若 CO 跟注或再加注，先算 BTN 虧 26.5bb。打平需要 CO 棄牌 26.5 ÷ 85.25 ≈ 31.1%。要勝過 55 跟注的 EV，要讓 CO 的棄牌率高過（26.5＋0.173）÷ 85.25，約 31.3%。這個估算暫時忽略加注被跟之後的河牌決策。',
        '55 改成直接全下，EV 約為負 2.37bb，比加到 26.5bb 少賺約 3bb。加大尺寸要划算，得讓原本肯跟 26.5bb、又領先 55 的那些牌也改成棄牌。光是打掉相同的一批牌，不值得多冒那麼大的風險。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['55','77','88'],'R26.5','C')},
      {title:'回到 BTN，哪手牌真的加得最多？',paragraphs:[
        '翻牌面對第一槍時，BTN 的 55 已經只剩 0.36 組，其中四成多還直接加注。走到轉牌，55 剩約 0.20 組，77 約 0.84 組，88 卻有約 1.71 組。各自乘上加到 26.5bb 的頻率，就會看出這次加注主要來自哪一手口袋對。',
        '把三手加起來，這次加注約有 1.51 組來自這三個口袋對。其中一半以上是 77。換到 CO 的座位，真想抓詐的話，自己手裡那張 7 可能比想像中更礙事。',
        '舉例來說，公共牌沒有 7，BTN 原本能拿六種 77。假設 CO 自己拿一張 7，剩下三張 7 只能配成三種 77。實際扣掉多少，還要看哪幾種花色走了翻牌平跟、轉牌加注，不能一律把 0.82 除以二。'
      ],chart:{label:'BTN 面對第二槍，加到 26.5bb 的組合數',unit:' 組',colors:'raise',
        rows:['55','77','88'].map(hand=>[hand,handCombos(small,hand,'R26.5')]),
        insight:'55 拿到就幾乎都加，實際加注卻只有約 0.20 組。88 只拿三成去加，組合數反而是 55 的兩倍多。估詐唬有多少，別只看最常加注的那一手。'
      }},
      {title:'換到對手那邊，真的有足夠多的 88 可打掉嗎？',paragraphs:[
        '轉牌一發出來，CO 的 88 約剩 0.72 組，77 只剩約 0.35 組。拿 88 有 37% 打 5.35bb，77 則是約 42%。把兩項乘起來，CO 拿來打這一槍的 88 約有 0.27 組，77 只有約 0.15 組。',
        '公共牌還沒有 8。BTN 拿 88 會讓 CO 的六種 88 只剩一種。假如對方原本要拿這些牌下注棄牌，確實不利於我們詐唬。但即使真的能打掉 88，原本也常是平分，打掉 QQ 卻是把原本會輸掉的底池整個拿走。',
        'CO 的 77 和 88 這裡都超過 99% 棄牌。換成 QQ，只棄 28%，但把打小注的 1.65 組乘上 28%，就有約 0.46 組。光是打掉的 QQ，比 77 加 88 還多。再加上 1.14 組 KK 裡約 54% 會棄牌，又多了 0.61 組。',
        '拿 5♠️5🔷 加注，CO 有 29.2% 棄牌，低於剛才把每次被跟注都當成全輸所需的 31.1%。不過，被跟注還有約 3.4% 勝率，偶爾能在河牌補到暗三條。本來估計只要對手繼續就虧 26.5bb，會低估這手牌加注的 EV。'
      ],chart:{label:'CO 在轉牌打 5.35bb 的口袋對，尚未扣掉 BTN 底牌',unit:' 組',colors:'raise',
        rows:['77','88','QQ','KK'].map(hand=>[hand,handCombos(co+'-9c',hand,'R5.35')]),
        insight:'CO 打小注的 QQ 接近 77 和 88 合計的四倍。找能打掉的對象時，先查 QQ 這類大對子願不願意棄牌，往往比只算自己拿掉幾組小對子更有用。'
      }},
      {title:'拿 QQ 抓詐，跟拿 AK 有哪裡不同？',paragraphs:[
        'CO 拿 Q❤️Q🔷，約 62% 打這筆小注。BTN 拿 5♠️5🔷 有 98% 加到 26.5bb，換成 6🔷6☘️ 也有 98.8% 這麼做。對上前者，QQ 只怕兩張 5。對上後者，剩兩張 Q 能反超。',
        '把 CO 換成 A❤️K❤️。對 55 還是贏 42 張，對 66 連一張都贏不了。即使河牌發 A，對方也湊成葫蘆了。只看這兩個例子，拿 AK 好像還比 QQ 差一點。',
        '可是把 BTN 所有加到 26.5bb 的牌都算進來，AK 的權益有 67.9%，QQ 只有 32.1%。其中有一批 AQ，同花、不同花都超過一半選這個加注尺寸。QQ 需要對方有夠多詐唬，AK 卻連這批拿來加注的頂對都打得贏。面對這次加注，Q❤️Q🔷 跟注 62%、棄牌 37%，A❤️K❤️ 則有 94% 會再加注全下。'
      ],riverStudy:{board:nodes[small].board,seats:['CO','BTN'],hands:[['QhQd','AhKh'],['5s5d','6d6c']],initial:'5h'}},
      {title:'對手少拿幾手小對子加注，QQ 還能跟嗎？',paragraphs:[
        '先把河牌下注拿掉。CO 要補 21.15bb，跟完底池 106.4bb，至少要 19.88% 權益。接著固定自己拿 Q❤️Q🔷，把 BTN 的 77、55、88 依序從加到 26.5bb 的範圍移走，其餘的牌都照原來的打法。',
        '以第一步為例。扣掉撞牌後，BTN 原本有約 8.27 組加注，其中 0.82 組是 77。QQ 對每一組 77 都贏 42 張。光拿掉這批牌，分子就少了約 0.82 × 42 ÷ 44 組能贏的牌，分母也要減掉 0.82 組。',
        '拿掉 77 和 55，QQ 還有約 23%。再把 88 拿掉，才跌到約 18%，低於跟完就攤牌的門檻。實際跟完兩人還各有 28.05bb。這是用原本的解試算對手少詐唬的影響，沒有重算河牌，也不能據此斷言 CO 一定該棄牌。',
        '偏偏 88 又最難估。8♠️8❤️ 加到 26.5bb 比跟注少賺 0.261bb，8🔷8☘️ 少賺 0.434bb。六種花色搭配加注的 EV 都低於跟注，卻都混了一些加注，可能受求解收斂程度影響。實戰先觀察對手願不願意把這種有攤牌價值的對子轉成詐唬。'
      ],chart:evidence('Q❤️Q🔷 對加到 26.5bb 的範圍有多少權益？',queens,
        '每次都保留上一步的調整。最後只拿掉約半組 88，QQ 的權益又從 23.30% 降到 18.02%。',null,'%',2)},
    ],
    rule:'拿小對子詐唬，先比加注和跟注的 EV，再找出對手下注後可能棄牌的組合，確認手上兩張牌擋掉幾組。',
    transfer:'既然 55 想讓他棄牌，直接推是不是更乾脆？',
    resolution:'這條線 55 推的 EV 約 −2.367bb，和小一點的加注差約 3bb。推多冒的風險，要有更多原本會跟注 26.5bb 的牌改棄牌才補得回來。'
  },
  {
    id:'turn-trap',title:'4bet 底池，兩次小注都只跟，AA 還來得及向較弱的牌拿價值嗎？',
    tags:[...coTags,'慢打','阻擋效應'],nodeIds:coLine,focus:'AA',
    intro:'80bb，CO 4b 到 21bb，BTN 拿 AA 跟注。翻牌 A🔷6♠️2❤️，CO 打 4.45bb，BTN 拿最大暗三條平跟。轉牌 9☘️，CO 再打 5.35bb。已經慢打一街，現在加注還能向哪些牌收費？',
    question:'拿最大暗三條，對手還剩幾手牌願意跟注兩次？',
    feedback:'AA 加注比跟注少賺將近 1bb。翻牌已經慢打一街，轉牌還是幾乎每次都跟注。AKs 和 66 則幾乎都加到 26.5bb。',
    sections:[
      {title:'要向 AK 拿價值，對手最多能有幾組？',paragraphs:[
        '公共牌已經有一張 A。BTN 拿 66，CO 最多有 3 × 4 = 12 組 AK。換成 BTN 拿 AA，CO 的 AK 只剩 1 × 4 = 4 組，連翻前可能拿來 4b 的 AA 也全部消失。',
        '這只是扣掉已知牌後的上限。CO 拿 AKs、AKo 在轉牌打 5.35bb 的比例都只有約四分之一，更常打 26.7bb。只有一部分 AK 會打小注。BTN 再擋住兩張 A，對手能拿來跟加注的頂對就更少了。'
      ],chart:compare('加到 26.5bb 相對跟注',small,['AA','AKs','66'],'R26.5','C')},
      {title:'轉牌只跟，河牌來得及打光嗎？',paragraphs:[
        '轉牌前兩家各剩 54.55bb。BTN 跟 5.35bb，底池變成 53.4＋5.35 × 2，合計 64.1bb。手上還有 49.2bb。要是 CO 河牌過牌，BTN 推 49.2bb，相當於 64.1bb 底池的 76.8%。',
        '再假設轉牌加到 26.5bb，CO 也跟。兩人各剩 28.05bb，河牌底池 106.4bb。現在全下只要打約 26% 底池，代價是 CO 剛才就得多補 21.15bb。',
        '兩條路若最後都打光，CO 打出 5.35bb 後都還要投入 49.2bb。BTN 若加注，CO 現在就得決定要不要再跟 21.15bb。BTN 若平跟，CO 能先看河牌，再決定要不要繼續下注。拿 Q❤️Q🔷 打小注，遇到這個加注還有約 62% 跟注。拿 K🔷J❤️，卻有 99.7% 會棄牌。平跟讓後者有機會在河牌繼續詐唬。'
      ],chart:{label:'假設 CO 沒再加注，河牌全下相當於幾成底池？',unit:'%',after:1,
        rows:[['跟 5.35bb',5.35],['加到 26.5 被跟',26.5]].map(([name,put])=>
          [name,+(100*(54.55-put)/(nodes[co+'-9c'].pot+2*put)).toFixed(1)]),
        insight:'平跟後，河牌連滿池都不用就能打光。拿 AA 可以先留住跟不起轉牌加注的牌，讓對方有機會再下注。若現在加注打掉這些牌，就少了讓對手河牌繼續詐唬的機會。'
      }},
      {title:'對手拿頂對最大踢腳，比較常用哪個尺寸？',paragraphs:[
        '回到轉牌剛發出。假設把 CO 到這裡的 AKs 全拿來跟我們的暗三條比，會高估小注裡的頂對。CO 手上約 1.18 組 AKs，有將近七成直接打半池。拿 AKo 的人也有類似的選擇。把兩種下注分開看。',
        '這裡還沒扣掉 BTN 的底牌。看到對手選了 5.35bb，能向 AK 拿價值的機會已經比看到 26.7bb 時少。若自己再拿走兩張 A，這個差別就更值得留意。反過來拿 66，除了保留三張 A，也保留了更多對方可能拿來跟加注的頂對。',
        '現在把確切的花色放進去算。BTN 拿 A♠️A❤️，CO 選小注的 AK 加起來只剩約 0.26 組，BTN 有 99.5% 只跟。換成 6🔷6☘️，對手的 AK 還有約 0.81 組，BTN 則有 98.8% 加到 26.5bb。這裡把 CO 各種花色到達的權重乘上小注率，排除撞牌後再相加。',
        '再看等一張牌會不會出事。把 CO 的牌攤開，假設他拿 66 對上 AA，河牌只剩最後一張 6 能翻盤。換他拿 A☘️K❤️，河牌 K 只能讓他湊成兩對。別忘了扣牌，桌上有 A🔷，BTN 拿 A♠️A❤️，最後一張 A 就在 CO 手上。四種花色都在桌上，CO 也沒機會補到同花。這裡可以把重心放在怎樣多拿一些價值。',
        '反過來，CO 的 K🔷J❤️ 有 54.1% 選這筆小注。它對兩種暗三條都已經沒機會反超，卻可能在河牌再詐唬。若對手拿這類牌只打兩槍，拿到 AK 又願意跟加注，等到河牌才下注拿價值的好處就小了。'
      ],chart:{label:'CO 走到轉牌的 AK，各投入多少組打小注或半池？',unit:' 組',colors:'raise',
        rows:['AKs','AKo'].flatMap(hand=>[5.35,26.7].map(size=>
          [hand+' · '+size+'bb',handCombos(co+'-9c',hand,'R'+size)])),
        insight:'只看這兩個尺寸，半池裡的 AK 超過小注的兩倍。評估加注能向誰拿價值，要先扣掉改打其他尺寸的牌，再扣自己的阻擋。'
      }},
      {title:'轉牌才中暗三條的 99，會比較像 AA 還是 66？',paragraphs:[
        '翻牌面對 4.45bb，BTN 的 A♠️A❤️、9❤️9🔷 每次都跟注，6🔷6☘️ 也跟了 98.7%。看到同一張 9☘️，三手現在都是暗三條。若只想到「越強越適合慢打」，可能會猜 99 介在另外兩手中間。',
        '拿 99 和 66 一樣，三張 A 都留給 CO。他可以用 AK、AQ 這些頂對打第二槍，現在就有機會跟加注。拿 99 還能向 66 拿價值。兩手加注的比例只差 1.3%。',
        '把頻率換成收益。9❤️9🔷 加到 26.5bb 比跟注多約 0.21bb，6🔷6☘️ 多約 0.48bb。換成 A♠️A❤️ 加注卻少了約 0.96bb。三手在翻牌幾乎都只跟。到了轉牌，拿 99 或 66 加注，能向更多頂對收費。'
      ],chart:evidence('BTN 面對第二槍，加到 26.5bb 的比例',()=>['AsAh','9h9d','6d6c'].map(combo=>
        [boardText(combo),percent(suitDecision(small,combo).freq[index(small,'R26.5')])]),
        '翻牌已經是暗三條的 66 和轉牌才中的 99，現在都急著加注。兩手都沒有擋掉對手的頂對。','raise')},
      {title:'拿 66 急著加注，是因為怕被頂對反超嗎？',paragraphs:[
        '固定 CO 拿 A☘️K❤️。這一組有 15.1% 打小注。把底下的 44 張河牌看完，BTN 拿 AA 全贏，拿 66 也全贏。這手 AK 面對 26.5bb 有 97% 直接全下。拿 66 加注，往往光在轉牌就能讓這手已經沒機會反超的頂對打光。',
        '換成 CO 拿 9🔷9❤️，這手有 39.8% 打小注。此時 AA 只怕 9♠️，66 卻只剩 6❤️ 能贏。拿暗三條加注，也可能遇到比自己更強的牌。判斷加注值不值得，還得把肯跟注的頂對和原本就領先自己的牌一起算進來。'
      ],riverStudy:{board:nodes[small].board,seats:['BTN','CO'],hands:[['AsAh','6d6c'],['AcKh','9d9h']],initial:'6h'}},
    ],
    rule:'慢打前先算河牌還剩多少，再扣掉自己手上的牌，看對方有多少頂對真的會跟注兩次。',
    transfer:'假如 CO 這次打 26.7bb，BTN 只跟，河牌要打多大才能全下？',
    resolution:'底池 106.8bb，兩人各剩 27.85bb，全下只要打約 26% 底池。打光更容易了，但這個尺寸也有更多 AK。現在就向頂對拿價值的機會也增加，不能把前面對小注的頻率直接拿來用。'
  },
  {
    id:'turn-redraw',title:'3bet pot 的 9☘️，AA 推八成，88 做成順反而不推？',
    tags:[...threeTags,'順子','阻擋效應'],nodeIds:[clubs,wet+'9c',wet+'-X',wet+'-XB',clubs+'-vs-R2p7',clubPush],
    focus:'88',spectrum:wet+'9c',focusByNode:{[clubs+'-vs-R2p7']:'AKo',[clubPush]:'AKo',[wet+'9c']:'AKo',[wet+'-XB']:'AKo'},
    intro:'30bb，BTN 開到 2.1bb，BB 3b 到 8.2bb，BTN 跟注。翻牌 7🔷6☘️5☘️，BB 過牌跟注 BTN 的 4.5bb。轉牌 9☘️，底池 26.9bb，雙方各剩 17.3bb，BB 再次過牌。',
    question:'拿 88 做成順子，小注、過牌和推各差多少？',
    feedback:'這手牌最常打的其實是 2.7bb。光是拿全下和過牌比，已經少了約 0.267bb，跟小注比則少約 0.315bb。',
    sections:[
      {title:'翻牌同樣六組，為什麼轉牌 AA 剩不到兩組？',paragraphs:[
        '翻牌 BTN 的 88 和 AA 各有六組。88 是超對加雙頭順，約 98% 打 4.5bb，AA 卻約七成過牌。沿著打 4.5bb 這條線來到轉牌，88 約剩 5.85 組，AA 只剩約 1.1 組。即使 AA 有八成推全下，加權後也貢獻不到一組。',
        '拿 8❤️8♠️，BB 的 9❤️8❤️ 和 9♠️8♠️ 都不可能了。9☘️ 已經在桌上，四組 98s 只剩 9🔷8🔷，目前兩家平分。換成拿 AA，三組 98s 都還在，而且全都贏過我們。這也是為什麼不能把 AA 推八成直接解讀成在跟 88 比誰牌力強。',
        '還有另一面。拿 88 一張 A 都沒擋住，BB 翻牌過牌跟注後留下的 A☘️J☘️、A☘️T☘️ 都有機會出現。這兩手已經是同花，遇到全下幾乎沒有理由放棄。'
      ],chart:compare('轉牌全下相對過牌的 EV 差',clubs,['AA','88'],'RAI','X')},
      {title:'拿走一張 A☘️，對手少了什麼？',paragraphs:[
        '先停在 9☘️ 剛發出、BB 還沒過牌的時候。固定 BTN 的一張 A❤️，另一張牌分別用 A🔷 和 A☘️。兩手都是超對，對上 BB 的同一段範圍，攤牌權益卻不同。',
        '假設 BB 拿 K☘️Q☘️。A❤️A🔷 已經沒有勝張。換成 A❤️A☘️，桌上的三張、對手兩張加上自己一張，還剩七張梅花。雙方底牌都知道時，河牌補成更大同花的機會是 7 ÷ 44，約 16%。',
        '圖上的差距不能全部歸功於這七張。換掉一張 A，也改變了對方可能拿的牌。算全下的收益還要再過一道篩選，只拿那些真的願意跟的牌來算攤牌結果。',
        '更有意思的是，BB 過牌後，A❤️A🔷 有 99.4% 直接推，能補花的 A❤️A☘️ 反而只推 42%，約一半改打 6.7bb。要解釋為什麼手上少一張梅花更想推，可以先找一手原本能贏，卻不想讓他便宜看河牌的對手。'
      ],chart:{label:'9☘️ 剛發出，BTN 的 AA 對 BB 有多少權益？',unit:'%',
        rows:suitEquity(wet+'9c','BTN',['AhAd','AhAc']),
        insight:'把 A🔷 換成 A☘️，權益高約 15%。它同時排除對手的 A high 同花，又讓自己有機會在河牌補花。遇上同花順，補到 A high 花仍然不夠。'
      }},
      {title:'先把 88 亮給大盲看，跟小注和跟注全下差多少？',paragraphs:[
        'BTN 打 2.7bb，若 BB 跟注，底池變 32.3bb。暫時當成跟完就攤牌，BB 只要 8.4% 權益。直接推 17.3bb，這個門檻跳到 28.1%。同樣用順子下注拿價值，兩個尺寸讓對手能繼續的區間差很多。',
        '舉例來說，BB 若拿 A☘️K🔷 面對 8❤️8♠️，九張梅花都能贏，另外還有 8🔷 會讓公共牌成順，兩家平分。把平分算半張，合計 9.5 ÷ 44，約 21.6%。對上這組 88，離跟注全下的門檻還差約 6.5%。',
        '用小注時，BB 有理由為補花再跟注一次。對手若把已經成花的牌，混著只有一張 A☘️ 的聽牌一起推回來，88 就得再決定一次要不要跟。這也是只用底池賠率估算小注效果時漏掉的風險。',
        '把 BTN 的牌換回 A❤️A🔷。大盲的 A☘️K🔷 還有約 23.9% 的權益，改成沒梅花的 A♠️K🔷 只剩約 4.5%。兩手好像都不值得跟注全下。可是大盲只看得見自己的牌，還得把 BTN 會推的其他牌也算進去。'
      ],chart:{label:'BTN 拿 88，各尺寸相對過牌的 EV 差',unit:'bb',colors:null,
        rows:[['下注 2.7bb','R2.7'],['下注 6.7bb','R6.7'],['全下 17.3bb','RAI']].map(
          ([name,code])=>[name,+gap(clubs,'88',code,'X').toFixed(3)]),
        insight:'小注僅略勝過牌。若為了少記一個尺寸而簡化，這手優先考慮保留過牌的選項，把強牌一概改推反而損失較大。'
      }},
      {title:'打了 2.7bb，誰還肯跟注，誰會推回來？',paragraphs:[
        '先查剛才的 A☘️K🔷，BB 確實有 99.2% 跟注。K🔷Q🔷 全部棄牌。換成 K☘️Q☘️ 已經是同花，反而有 99.9% 只跟。A☘️J☘️ 和 A☘️T☘️ 也都只跟。大盲拿這些強牌也願意等到河牌，再向較弱的牌收費。',
        '那推回來的是誰？拿 A♠️A☘️，BB 有 92.6% 推。有一張梅花的 A☘️2❤️ 也推了八成多。若 BTN 拿 8❤️8♠️，光是 AA 就佔了 BB 全下範圍的 38.3%。這批牌已經輸給順子，還願意幫我們把籌碼放進來。',
        '把 BTN 換成 A❤️A☘️，BB 只剩 A♠️A🔷 這一組 AA，剛好又每次都跟注，連 A☘️2❤️ 也不可能拿到了。反過來，原本被 88 擋住的兩組 98s 都回來了。三種 98s 加總，現在佔了全下範圍的 54.2%。',
        '所以換成這組 AA，對手直接推的頻率只從 22.6% 變成 22.2%，推進來的是哪些牌卻差很多。這裡只比較 BTN 先打 2.7bb 的分支。A❤️A☘️ 平常只有 5.2% 走這條線，不能把這批回應套到它常用的 6.7bb。'
      ],chart:evidence('BTN 打 2.7bb，對 BB 兩種回應的攤牌權益',()=>['8h8s','AhAc'].flatMap(c=>{
        const {call,raise}=replyEquity(clubs+'-vs-R2p7',c);
        return [[boardText(c)+' · 被跟',percent(call.equity)],[boardText(c)+' · 被推',percent(raise.equity)]];
      }),'只看對方跟注，兩手的權益很接近。遇到全下，AA 的權益掉到四成多，88 卻還有七成。',['call','jam','call','jam'],'%',2)},
      {title:'BTN 真推 17.3bb，拿 A☘️K🔷 反而要跟',paragraphs:[
        '坐回大盲。底池已經有 44.2bb，你補 17.3bb 爭 61.5bb，需要分到約 28.13%。先把剛才最花時間算的 88 拿掉。BTN 六種 88 都沒有直接推，A❤️A🔷 卻有 99.4% 會推。',
        '現在把每一組推進來的牌，按它翻前跟注、翻牌下注、轉牌全下的比重排好。你拿 A☘️K🔷，排除會撞牌的組合，還有約 4.53 組。對每一組各發 44 張河牌，平手各算一半，你能分到 39.56%。',
        '原解這次每次都跟。跟注比棄牌多賺約 7.03bb。換成 A♠️K🔷，留下的牌也換了，只剩約 3.71 組，你能拿回 23.97%，跟下去少賺約 2.56bb，每次都棄。'
      ],chart:evidence('大盲對 BTN 直接全下的範圍，各能分到多少底池？',()=>faces(clubCatch,h=>percent(equity(clubPush,h))),
        '把權益乘上 61.5bb，再扣掉這次要補的 17.3bb，就是跟注比棄牌多賺的籌碼。兩手的到達組數也薄，各約 0.081 組和 0.048 組。')},
      {title:'把 K☘️J❤️ 放進全下範圍，再數一次梅花',paragraphs:[
        'BTN 拿 K☘️J❤️ 有 99% 直接推。你拿 A☘️K🔷，這次連現在的 A 高都領先。對方若等到梅花，你還能做出更大的同花。只有 J♠️、J🔷 能讓他獨贏。另三張非梅花的 8 讓公共牌成順，兩家平分。',
        '這手你有 39 張獨贏、三張平分，能分到約 92%。再做個練習，把 KQ、KJ、KT 從 BTN 推牌的範圍全部拿走，其他牌各自的比重不變。你能分到的比例從 39.56% 降到 28.82%。',
        '少掉約 0.78 組，你還是勉強夠跟。所以下次遇到這個價格，先問對手會不會拿一張大梅花配一張沒中的高牌推。若他還會少推其他你領先的牌，才值得重新查一次跟注門檻。'
      ],chart:evidence('只改 BTN 會推的牌，大盲的 AK 還能跨過 28.13% 嗎？',()=>clubCatch.flatMap(h=>{
        const rows=riverShares(clubPush,h);
        return [[boardText(h)+' 對全部',percent(weightedEquity(rows))],
          [boardText(h)+' 拿掉 KQ、KJ、KT',percent(weightedEquity(rows.filter(r=>!/^K[QJT]/.test(r.key))))]];
      }),'拿掉三類牌後，重新除以剩下的組數。這是把對手的全下範圍改窄的練習。')},
      {title:'同一張 8☘️，為什麼有時分池，有時獨贏？',paragraphs:[
        '回到 BTN 只打 2.7bb 的那一手。固定 BB 拿 9🔷8🔷。他已經成順，遇到 2.7bb 有 84.3% 推回來。BTN 拿 A❤️A🔷，剩下三張 8 都讓公共牌成順，兩家平分，其他河牌全輸。',
        '換成 A❤️A☘️。兩張沒有梅花的 8 還是平分，8☘️ 卻能讓我們獨贏。對手手上沒有梅花，所以這次共有九張梅花能反超。再把 BB 換成 K☘️Q☘️，這九張就要扣掉兩張。',
        '實戰遇到推牌時，先把那兩張底牌蓋回去。要補 14.6bb，打完底池 61.5bb，門檻約 23.7%。剛才的 A❤️A☘️ 對單獨一組 9🔷8🔷 只有約 22.7%，對整批推牌卻有 43.8%。只挑一手順子出來算，你就可能棄掉原本能跟注的牌。',
        '還有一個例外。A☘️A❤️ 面對 8☘️7☘️，轉牌對手就已經有 5☘️ 到 9☘️ 的同花順。河牌再來梅花，AA 只能做成 A 高同花，一張也贏不了。'
      ],riverStudy:{board:nodes[clubs].board,seats:['BTN','BB'],hands:[['AhAd','AhAc'],['9d8d','KcQc']],initial:'8c'}},
    ],
    rule:'先把順子的平分、輸給更高順、輸給花三種結果拆開，再問推牌打掉的是哪一段。',
    transfer:'如果拿 A☘️A❤️ 對上 8☘️7☘️，河牌再來一張梅花就贏嗎？',
    resolution:'8☘️7☘️ 在轉牌已經湊成 5☘️ 到 9☘️ 的同花順。河牌就算讓你補到 A 高同花也贏不了，這次沒一張梅花能讓你反超。'
  },
  {
    id:'turn-pair-draw',title:'同樣掉 9☘️，98s 多了一對，87s 多了雙頭順，誰想打？',
    tags:[...threeTags,'第二槍','聽牌'],nodeIds:[nine,dry+'9c',dry+'-X',dry+'-XB'],focus:'98s',
    focusByNode:{[dry+'9c']:'KQs',[dry+'-XB']:'KQs'},
    intro:'30bb，BTN 跟了 BB 加到 8.2bb 的 3b。翻牌 A🔷6♠️2❤️，BB 過牌跟注 BTN 的 4.5bb。轉牌 9☘️，BB 再過牌。87s 多了八張能成順的牌，值得拿來打第二槍嗎？',
    question:'中了一對和多了聽牌，哪一手更值得免費看河牌？',
    feedback:'固定打 6.7bb，98s 比過牌多賺約 0.73bb，87s 卻少賺約 0.19bb。多了八張能成順的河牌，連過牌的價值也一起提高了。',
    sections:[
      {title:'把 KQ 打掉，兩手牌各賺到什麼？',paragraphs:[
        '98s 中了 9，已經領先 KQ。若 BB 棄牌，就放棄了靠三張 K、三張 Q 反超的機會。換成 87s，打掉的是一手目前領先的牌，收益更直接。問題在於 BB 還剩多少 KQ？',
        'BB 在還沒決定轉牌怎麼打時，KQs 只剩約 0.16 組，其中一部分還會先下注。舉出一手適合打掉的牌，和證明對手有足夠多組合會棄牌，中間還差這一步。',
        'BB 也有很少量的 4♠️4🔷 會跟進來再過牌。假設攤開雙方底牌，它對 9❤️8❤️ 只剩兩張 4 能贏，權益 4.5%。對 8❤️7❤️ 卻還領先，能分到 68.2% 的底池。真能打掉 44，最開心的是還沒中對的 87。可是 BB 拿 KK 或慢打的 AA 同樣能過牌，不能預設他全是這種容易逼退的小對子。'
      ],chart:compare('打 6.7bb 相對過牌',nine,['98s','87s'],'R6.7','X')},
      {title:'被推回來，八張勝張夠不夠？',paragraphs:[
        '先看免費看河牌值多少。9☘️ 剛翻出來，BB 還沒決定過牌時，BTN 拿 8❤️7❤️ 對上他的整個範圍有約 26% 攤牌權益。這裡包括河牌中 7 或 8，贏過沒中的高張。但 BB 如果棄掉高牌、只用強牌推，這幾張河牌的價值就會大幅下降。',
        '假設 BTN 打 6.7bb，BB 推剩下的 17.3bb。還要補 10.6bb，跟完底池 61.5bb，打平需要約 17.2% 的攤牌權益。',
        '現在讓 BB 把牌翻開。兩手底牌和四張公共牌都知道，剩 44 張未知牌。對手若拿 AK，四張 5 和四張 T 都讓 87s 成順。改成 A5，光是對手手上那張 5，就讓你少一張能贏的牌。這裡假設對方拿到 A5，單純檢查勝張。大盲這一步的逐手明細裡沒有 A5。',
        '當然，真正遇到全下時看不到對手的底牌。對上另一手 87，兩家平分。對上 KQ，7 或 8 也能讓 87s 反超。最後得按對手全下範圍裡各種手牌的比重來算。',
        '轉牌如果只打 2.7bb，被推後還得補 14.6bb，跟注門檻就從 17.2% 升到 23.7%。八張都能贏也只有 18.2%，前一種價格勉強夠，這一次還不夠。還要重新檢查大盲會用哪些牌對小注全下，兩個尺寸遇到的範圍可能不同。'
      ],chart:{label:'試算 87s 跟注全下，已知對手的兩張牌時能贏幾成？',unit:'%',after:1,
        rows:[['對 A5',+(700/44).toFixed(1)],['跟注全下門檻',+(100*10.6/61.5).toFixed(1)],['對 AK',+(800/44).toFixed(1)]],
        insight:'兩個例子都輸給頂對，卻只有對 AK 時的勝率過了跟注門檻。說有八張牌能成順以前，先確認對手拿走了幾張，補到以後是否真的能贏。'
      }},
      {title:'把 87 換成 98，河牌 8 還有用嗎？',paragraphs:[
        'BB 拿 4♠️4🔷，8❤️7❤️ 可以靠四張 5 和四張 T 成順，也能靠三張 8 和三張 7 中對反超，合計贏十四張。對手改成 A☘️K🔷，後面六張都沒用了。再換成假設的 A♠️5♠️，還要多扣掉 5♠️。',
        '換 BTN 拿 9❤️8❤️。現在河牌 5 已經接不起來，中 8 卻能湊兩對，贏過 AK。三張 8 加兩張 9，剛好五張。對上 44 就更簡單了，幾乎每張都能贏。判斷要不要下注以前，先想有哪些更差的牌會繼續跟注。'
      ],riverStudy:{board:nodes[nine].board,seats:['BTN','BB'],hands:[['8h7h','9h8h'],['4s4d','AcKd','As5s']],initial:'5d'}},
      {title:'轉牌這麼好打，翻牌就多拿 98s 打一槍？',paragraphs:[
        '如果只打開轉牌這一格，會看到 98s 約四成三打 6.7bb，還有一成六直接推。87s 則約六成過牌。把時間倒回 A🔷6♠️2❤️，兩手都還沒中對，這次先看 BTN 有多少會 check back，多少剛好選 4.5bb。',
        '翻牌開始，98s 四組都在，87s 則只帶進約 2.48 組。乘上打 4.5bb 的比例，分別剩下約 0.14 和 0.05 組。翻出 9☘️ 又要扣掉 9☘️8☘️。輪到 BTN 再決定時，98s 已經只剩約 0.07 組，87s 還有約 0.05 組。',
        '為什麼少一種花色會讓 98s 幾乎減半？同花連張在彩虹面也有區別，兩張梅花已經不可能靠兩張公共牌補到花，另外三種還有後門花。四種花色翻牌採取相同行動的機會未必一樣，不能看到少一組就直接打七五折。'
      ],chart:{label:'BB 在翻牌過牌後，BTN 選的兩個行動',unit:'%',colors:['call','raise','call','raise'],
        rows:['98s','87s'].flatMap(hand=>[['過牌','X'],['打 4.5bb','R4.5']].map(
          ([name,code])=>[hand+' · '+name,pct(dry+'-X',a=>a.code===code,hand)])),
        insight:'兩手大部分時間都先拿免費轉牌，其他下注尺寸也會分走一些組合。遇到這條少見的路線，最值得帶走的是能否跟注全下的算法。'
      }},
      {title:'如果只打 10% 底池，KQ 和小對子真的會棄牌嗎？',paragraphs:[
        '這次改看另一個有 BB 回應的尺寸。BTN 拿 9❤️8❤️，有 28.8% 打 2.7bb。扣掉這兩張牌，BB 只棄牌 7.3%，有 82.2% 跟注，另外 10.5% 全下。剛才那手 4♠️4🔷 有 99.9% 只跟，K☘️Q☘️ 也有 93.2% 跟。',
        'KQs 總共才剩約 0.15 組，算起來卻佔了 BB 跟注範圍的三成六。怎麼會這麼多？因為一路走到這裡，又跟了 2.7bb 的牌加起來也只有約 0.33 組，其中約 0.12 組就是 KQs。',
        '把這批會跟注的高張和小對子算進去，9❤️8❤️ 被跟還有 59.5% 權益。碰到全下就不一樣了。光是 KK 就佔了將近三成，AK 也佔了兩成多。9❤️8❤️ 的權益只剩 28.0%，仍高過這個尺寸跟注全下所需的 23.7%。',
        '這個例子裡，把每一種花色走到這裡的權重不到 0.005 組的牌略過，合計就會漏掉約 43% 的對手範圍。圖裡有把它們算回來。遇到這麼少走的路線，值得帶走的是檢查方法，別把小注引來的跟注範圍直接套到 6.7bb。'
      ],chart:evidence('9❤️8❤️ 打 2.7bb，這兩手各佔 BB 跟注或全下的幾成？',pairResponses,
        '看跟注那一列就只拿所有跟注當分母。KQs 在跟注裡比 KK 常見，換成全下剛好反過來。',['call','jam','call','jam'],'%',2)},
    ],
    rule:'多了成順的機會，免費看河牌也更有價值。下注前把可能被推的價格算完。',
    transfer:'假設拿 87 確定有八張乾淨勝張，能跟注 6.7bb 之後的全下，也能跟注 2.7bb 之後的全下嗎？',
    resolution:'八張是 18.2%。打 6.7bb 被推還要補 10.6bb，門檻 17.2%，剛好夠。只打 2.7bb 卻要補 14.6bb，門檻 23.7%，就差了一截。實際上兩個尺寸還會遇到不同的全下範圍。'
  },
  {
    id:'turn-club',title:'KQs 跟注有 11.57bb，為什麼還有八成棄牌？',
    tags:['轉牌','Chip EV','80bb','LJ','SB','4bet pot','花色'],nodeIds:[paid,sb+'-9c-X',sb+'-9c',sb+'-B'],focus:'KQs',spectrum:sb+'-9c',
    focusByNode:{[sb+'-9c-X']:'AKs'},
    intro:'80bb，LJ 開池，SB 3bet 到 10.3bb，LJ 回加到 22bb，SB 跟注。翻牌 7🔷6☘️5☘️，小盲過牌，跟了 LJ 的 4.6bb。轉牌 9☘️，小盲再過，LJ 打 13.8bb。',
    question:'SB 拿 KQs 每次都跟注，能不能賺到和逐一挑選花色相同的 EV？',
    feedback:'KQs 這格裡，有一組已經成花，其他三組只有兩張高牌。要求四種花色採取同一個行動，就放棄了依牌力分別決策的好處。',
    sections:[
      {title:'先遮住花色，看起來兩手一樣好',paragraphs:[
        '輪到 SB 時底池有 69bb。假設跟完就攤牌，要 13.8 ÷ 82.8 ≈ 16.7%。KQs 的平均跟注 EV 約 11.567bb，AKo 約 11.562bb，差不到 0.01bb。結果 AKo 幾乎不棄牌，KQs 卻約八成棄牌。',
      ],chart:chart('面對 13.8bb 的平均跟注 EV',['KQs','AKo'].map(k=>[k,handEV(paid,k,'C')]))},
      {title:'只換手上的花色，KQs 會變成哪兩種牌？',paragraphs:[
        '先往前退兩步。9☘️ 已經發出，SB 還沒過牌，LJ 也還沒打 13.8bb。把 KQs 拆成四種花色，各自對上此刻 LJ 的整個範圍。',
        '把兩手都攤開看。若 SB 拿 K☘️Q☘️，LJ 原本能拿到的 A☘️K☘️ 立刻消失，A☘️4☘️、A☘️8☘️ 卻還在。這兩手同樣能打贏 K high 花。換成 SB 拿 K🔷Q🔷，這三組 A 高同花都還在，而且只剩一張公共牌要發，連追花的機會都沒有。',
        '權益差很多，走到這一步的機會也不同。K🔷Q🔷 約留下 0.31 組，K☘️Q☘️ 約 0.08 組，另外兩種各約 0.01 組。若把四種花色各算四分之一，就先把梅花那一組算多了。',
        '再查 LJ 真正拿來打 13.8bb 的牌。A☘️4☘️ 和 A☘️8☘️ 各自不到 1% 選這個尺寸，更多時候過牌或打 5.5bb。反而是 AA、KK 合起來有約一組打 13.8bb。拿 K high 花擔心對方有 A high 花，先看這些大花有沒有選眼前的尺寸。'
      ],chart:{label:'9☘️ 剛發出，SB 各組 KQs 對 LJ 的權益',unit:'%',
        rows:suitEquity(sb+'-9c','SB',['KdQd','KhQh','KsQs','KcQc']),
      insight:'三組沒成花的 KQs 都只有約一成二權益，梅花那一組卻接近九成五。只看平均，會把一組強牌能賺的錢也算到其餘三組頭上。'
    }},
      {title:'先平均再選，跟先選再平均，有什麼差？',paragraphs:[
        '把 SB 的行動拆開，KQs 很少跟，AKo 卻還有一成多直接推。先看另外一組不同花的高牌 A☘️K🔷。現在沒成花，但河牌只要來一張梅花就能湊 A high 花，還讓 LJ 不可能拿著 A☘️K☘️ 這種強牌。',
        '即使沒有梅花，A high 跟 K high 也有差別。舉例說，假設河牌 2❤️，雙方都過牌，對方拿同樣沒中的 KQ，AK 能直接收池。把這些攤牌結果加進來，轉牌剛發出時，SB 拿 A❤️K🔷 約有 37% 權益，同樣換成 A☘️K🔷 會提高到約 58%。',
        '直接查 SB 面對 13.8bb 的四組決策，K☘️Q☘️ 每次都跟注，比棄牌多賺 88.98bb。K🔷Q🔷 硬跟卻少賺 6.10bb，和另外兩組沒梅花的 KQs 全部棄牌。把各自到達的權重乘回來，梅花佔 18.6%，這才知道整格的跟注究竟是哪一手。'
      ],chart:{label:'SB 過牌面對 13.8bb，兩格牌各怎麼回應？',unit:'%',
        colors:['fold','call','jam','fold','call','jam'],
        rows:['KQs','AKo'].flatMap(hand=>[['棄牌','F'],['跟注','C'],['全下','RAI']].map(
          ([name,code])=>[hand+' · '+name,pct(paid,a=>a.code===code,hand)])),
        insight:'把不同花色的跟注 EV 平均起來，會看不出哪些組合能跟。面對同樣的 13.8bb，先把成花的 K☘️Q☘️ 和另外三組分開看。'
      }},
      {title:'K high 對上 AA，補到 K 或 Q 都沒用，還能拿到多少？',paragraphs:[
        'LJ 拿 A🔷A☘️ 有 82.4% 打這個尺寸，A❤️A♠️ 則有 41.1%。現在讓 SB 拿 K🔷Q🔷，先對上沒梅花的 AA。三張 K、三張 Q 都贏不了，只有四張 8 可以靠公共牌成順分池。把對手換成帶 A☘️ 的那一組，連 8☘️ 都要輸給同花。',
        '換成 SB 拿 K☘️Q☘️。對沒梅花的 AA，四十四張都贏。對上帶 A☘️ 的 AA，七張梅花會被反超，另外三十七張全贏。剛才的 8☘️ 剛好是其中一張會輸的河牌。',
        '所以同樣看到 LJ 亮出 AA，沒中花的那三組 KQs 連分池的機會都有限，已經成花的那一組卻希望對手留在底池，最好河牌還願意再跟注一筆。',
        'K☘️Q☘️ 擋住 A☘️K☘️，LJ 仍然可能拿 A☘️8☘️、A☘️4☘️ 或 A☘️3☘️。排除小盲的兩張手牌後，這三組合計只占 13.8bb 下注範圍的約 0.027%。K 高同花會輸給它們，只是 LJ 很少用這個尺寸下注。'
      ],riverStudy:{board:nodes[paid].board,seats:['SB','LJ'],hands:[['KdQd','KcQc'],['AhAs','AdAc']],initial:'8c'}},
      {title:'看得見花色，到底多賺多少？',paragraphs:[
        '假設每次都在這裡拿到 KQs，對手也都已經打了 13.8bb。只跟梅花的話，約 18.6% 的時候可以賺 88.98bb，其餘三種都棄牌，從這一步算 EV 就是零。把沒有四捨五入的數字乘起來，平均每次賺 16.53bb。',
        '如果看到 KQs 平均跟注有賺就四種都跟，光是佔了約 78% 的 K🔷Q🔷，每次硬跟要虧 6.10bb，乘起來就吃掉 4.76bb。再扣掉紅心跟黑桃兩組的虧損，剛好回到開頭的 11.57bb。',
        '那跟注為什麼能賺到比現在的底池 69bb 還多？跟完兩人手上還各有 39.6bb。河牌對手再跟注，會一併算進轉牌跟注的 EV。K☘️Q☘️ 如果現在就推，EV 約 86.10bb，少了約 2.88bb。即使擔心第四張梅花，也值得留一些牌讓對方打河牌。'
      ],chart:evidence('只計 SB 拿 KQs 面對 13.8bb 的每一次決策',kingsAndQueens,
        '兩列都用四種花色走到這一步的總量當分母。挑出梅花再跟，平均每次多賺約 4.97bb。這筆差距只發生在來到這裡的 KQs。','call','bb',2)},
    ],
    rule:'若整格只能選一個動作，就比各動作的平均 EV。實戰看得見花色，先分清楚哪一組已成花，再決定該不該跟。',
    transfer:'K☘️Q☘️ 擋掉 A high 花了嗎？',
    resolution:'擋掉了 A☘️K☘️，但 LJ 還能拿 A☘️8☘️、A☘️4☘️ 和極少量的 A☘️3☘️。扣掉 K☘️Q☘️ 後，這三手合計只占 LJ 打 13.8bb 的牌約 0.027%。打得贏你的牌還在，只是很少用這個尺寸。'
  },
  {
    id:'turn-air',title:'拿 QJo 沒中，怎麼偏偏等到出花才打第二槍？',
    tags:['轉牌','Chip EV','30bb','BTN','BB','SRP','阻擋效應'],nodeIds:[srp+'9c-X',srp+'2h-X',srp+'Kd-X',srp+'-X'],focus:'QJo',spectrum:srp+'9c',
    intro:'30bb，BTN 對 BB 單次加注底池。翻牌 7🔷6☘️5☘️，BTN 拿 QJo 打 1.9bb 被跟。轉牌底池 9.5bb，BB 過牌。',
    question:'2❤️、K🔷、9☘️ 都沒讓 QJo 中對，差別在於哪張能補花',
    feedback:'2❤️ 約九成過，K🔷 更少打。換成 9☘️，過牌只剩約兩成。可是沿著 9☘️ 最常用的 3.15bb 去看，下注只比過牌多約 0.035bb。',
    sections:[
      {title:'先把尺寸固定，才知道在比什麼',paragraphs:[
        '翻牌 QJo 約六成過牌，約 16% 打 1.9bb。三張轉牌輪到 BTN 再決策時，QJo 都只剩約 1.98 組。9☘️ 一出，Q☘️J🔷 多了同花聽牌，Q❤️J🔷 卻沒有這條反超的路。',
        'Q☘️J🔷 擋住 K☘️Q☘️。至於 A☘️Q☘️，BB 拿 AQs 在翻前就已經全都再加注，不能多算這一組。另一方面，Q☘️ 也可能擋掉一些只有一張梅花、翻牌願意跟注卻在轉牌棄牌的組合。只算擋掉哪些強牌，容易高估詐唬的收益。',
      ],chart:chart('三張都打 3.15bb，和過牌差多少',['2h','Kd','9c'].map(c=>[boardText(c),diff(srp+c+'-X','QJo','R3.15','X')]))},
      {title:'QJ 有幾張梅花，攤牌結果差多少？',paragraphs:[
        '這次比較三組 QJ。前兩組都是 QJo，固定一張 J🔷，另一張牌從 Q❤️ 換成 Q☘️。第三組改看同花的 Q☘️J☘️，觀察它和只拿一張梅花有多大的差別。',
        '這些都是 BB 過牌前，對上他整個範圍的權益。若要分辨阻擋效應和自己補花的機會，哪一項更能提高詐唬的收益，還得看 BB 面對 3.15bb 時拿哪些牌跟注。',
        '先看一個反例。Q❤️J🔷 有 57.7% 打 3.15bb，能補花的 Q☘️J🔷 卻只打 46.2%。兩手打這個尺寸都比過牌多賺約 0.03bb。拿 Q☘️ 連過牌免費看河牌都更值錢。碰上 BB 的 A❤️7♠️ 可以靠梅花反超，換成 A☘️7♠️，同一張梅花卻會讓對手做出更大的花。'
      ],chart:{label:'9☘️ 剛發出，BTN 的 QJ 對 BB 的權益',unit:'%',
        rows:suitEquity(srp+'9c','BTN',['QhJd','QcJd','QcJc']),
        insight:'把 Q❤️ 換成 Q☘️，同樣是 Q high，權益卻多了約 16%。換成兩張梅花就已經成花。最後一列屬於 QJs，不能一起算進 QJo 的詐唬。'
      }},
      {title:'轉牌發 K，高張嚇人，適合再開一槍嗎？',paragraphs:[
        '先看 BTN 整個範圍。K🔷 上 BB 過牌後，BTN 有約 68% 會下注。9☘️ 則是約 66%，幾乎一樣多。差別在於 K🔷 出來，BTN 光是 5.2bb 就打了約 57%，換到 9☘️ 只剩約 8%。',
        '所以第一張圖固定比較 3.15bb，適合看同一個尺寸換張牌的代價。若想判斷 QJo 值不值得繼續詐唬，還得把 K🔷 最常用的尺寸也算進來。QJo 打 5.2bb 的 EV 約 1.20bb，過牌約 1.29bb。整體打得多，這一手卻有九成多過牌。',
        '這張 K 也沒有幫 QJ 補到順子聽牌。現在有 K、Q、J，再一張 T 仍缺 A 或 9。對手若拿 Kx，河牌單中一張 Q 或 J 也不夠反超。'
      ],chart:{label:'BB 過牌後，BTN 打 3.15bb 的頻率',unit:'%',colors:'raise',after:1,
        rows:['2h','Kd','9c'].flatMap(c=>[undefined,'QJo'].map(hand=>
          [boardText(c)+' · '+(hand??'全範圍'),pct(srp+c+'-X',a=>a.code==='R3.15',hand)])),
        insight:'把牌局從 K 換成 9☘️，變化最大的是整個範圍開始常用這個小尺寸。QJo 的下注頻率也隨之改變，但選牌時還要看這一手多了哪些贏法。'
      }},
      {title:'打 3.15bb，拿著 Q☘️ 能讓對手多棄牌多少？',paragraphs:[
        '回到 9☘️。大盲跟完翻牌確實還會有 K☘️Q☘️ 和 Q☘️J☘️。手上一張 Q☘️ 能把兩手都擋掉。可是 Q❤️J🔷 換成 Q☘️J🔷，對手的棄牌率只從 27.3% 升到 29.8%。更大的差別出現在對手願意跟注的時候。',
        '被跟以後，帶一張梅花的 QJ 多了將近 17% 的攤牌權益。那為什麼反而比較少打這個尺寸？回去看過牌，Q❤️J🔷 只能拿到約 1.06bb，Q☘️J🔷 卻能拿到 3.39bb。這筆改善即使一塊籌碼都不放進去，也一樣享受得到。',
        '再看下注。兩手分別是 1.09bb 和 3.42bb。換句話說，拿到 Q☘️ 確實更值錢，能夠多賺的部分，過牌就拿得到大半。打 3.15bb 和過牌的差距兩手都只有約 0.03bb，實戰不用刻意重現那 10% 以上的頻率差。'
      ],chart:evidence('BTN 打 3.15bb，BB 棄牌率和 BTN 被跟後的攤牌權益',()=>{
        const hands=['QhJd','QcJd'].map(c=>replyEquity(srp+'9c-X-vs-R3p15',c));
        return [...hands.map(r=>[boardText(r.combo)+' · 對手棄牌',percent(r.fold.share)]),
          ...hands.map(r=>[boardText(r.combo)+' · 被跟後',percent(r.call.equity)])];
      },'前兩列算 BB 放棄幾次，後兩列只對願意跟的牌算到攤牌。後者假設河牌不再下注。',['fold','fold','call','call'])},
      {title:'河牌掉 8，QJo 真的有四張勝張嗎？',paragraphs:[
        '河牌發 8❤️，五張公共牌已經排成 5 到 9 的順子。拿 Q☘️J🔷 缺一張 T，無法做出更大的順。對手只要拿 T 或兩張梅花就贏，否則兩家平分。這張 8 沒辦法讓你獨得底池。',
        '假設 3.15bb 被跟，河牌底池是 15.8bb。雙方過牌，只要對手也沒有更大的牌，最多拿回 7.9bb。算這張河牌能帶來多少價值時，把分池當成贏下整池，就會高估轉牌下注被跟以後的收益。',
        '把 BB 的牌攤開來看。對上 A❤️7♠️，Q❤️J🔷 可以中對贏六張，另有四張分池。換成 Q☘️J🔷，九張梅花加上五張沒梅花的 Q 或 J，合計贏十四張。8☘️ 已經算在贏的裡面，剩三張分池。',
        '可是 BB 這手 A❤️7♠️ 面對小注有 99.5% 棄牌。更常跟進來的是 A☘️7♠️，這手有 99.9% 跟。A☘️ 在他手上，剩下八張梅花都會讓他做出更大的同花。Q☘️J🔷 只剩三張 Q 和兩張非梅花的 J 能獨贏。要估自己同花聽牌的價值，得先問對手拿哪一張 A 跟注。',
        '河牌 8☘️ 時，Q☘️J🔷 能用 Q☘️、9☘️、8☘️、6☘️、5☘️ 做成同花，贏過牌面上的順子。不過大盲只要拿著 7☘️，就有 5☘️ 到 9☘️ 的同花順。判斷能不能獨贏，還要看對手手上是哪一張梅花。'
      ],riverStudy:{board:nodes[srp+'9c-X'].board,seats:['BTN','BB'],hands:[['QhJd','QcJd'],['Ah7s','Ac7s']],initial:'8c'}},
    ],
    rule:'挑第二槍的詐唬牌時，分開算自己新增的勝張、對手少掉的強牌，以及公共牌成順只能分池的情況。',
    transfer:'若河牌是 8☘️，BTN 拿 Q☘️J🔷，也只能用公共牌的順子嗎？',
    resolution:'Q☘️ 可以搭配 9☘️8☘️6☘️5☘️ 做成同花。不過對手拿 7☘️ 就有 5 到 9 的同花順。'
  },
];
