import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {rate} from '../core/board-measures.js';
import {answers} from '../turn/turn-responses.js';

const btn='srp80-btn-bb-Ah6d3c-X-vs-R2',lj='srp80-lj-bb-Ah6d3c-X-vs-R2';
const seven=['Ks7s','Kd7d','Kh7h','Kc7c'];
const seats=[btn,lj],prices=[5.35,7.55,10.4,14.1];
const facing=(id,size=7.55)=>id+'-vs-R'+String(size).replace('.','p');
const who=id=>nodes[nodes[id].parent].actor;
const suits=hand=>({from:facing(btn),to:facing(lj),hand});

function route(id,combo,extra=[]){
  const nodeIds=[...new Set([facing(id),...seats.flatMap(k=>[nodes[k].parent,k,facing(k)]),...extra])];
  return {nodeIds,spectrum:facing(id),focus:handClass(combo),replyStudy:{id,combo}};
}

// Keep only BB's chosen raise. Once both hands are fixed, there are 45 cards
// to turn and 44 to river. Reweight after removing Hero's exact suits.
function distribution(id,combo,size=7.55){
  const {board,actions}=nodes[id];
  const j=actions.findIndex(a=>a.code==='R'+size);
  const suit=combo[1];
  const known=(board+combo).split(suit).length-1;
  const groups=[0,0,0];
  let draw=0,flush=0,mass=0;
  for(const row of answers(id,combo)){
    const m=row.reach*row.freq[j];
    if(!m)continue;
    mass+=m;
    groups[Math.min(2,madeCategory(board,row.combo))]+=m;
    if(known!==3)continue;
    const left=13-known-(row.combo[1]===suit)-(row.combo[3]===suit);
    draw+=m*left/45;
    flush+=m*left/45*(left-1)/44;
  }
  if(!(mass>0))throw Error('Missing check-raise for '+id);
  return {groups:groups.map(g=>replyPercent(g/mass)),draw:replyPercent(draw/mass),flush:replyPercent(flush/mass)};
}

function equity(id,combo,price=7.55){
  return replyPercent(replyEquity(id,combo).actions.find(a=>a.code==='R'+price).equity);
}

export const aceSuits=[
  {
    id:'ace-mixture',title:'明明一種花色幾乎全蓋，K7s 怎麼還能跟 86%？',
    tags:['ChipEV','80bb','SRP','BTN','LJ','BB','過牌加注','K7s','後門同花'],
    ...route(btn,seven[0],seats.flatMap(id=>prices.map(t=>facing(id,t)))),
    intro:'80bb，BTN 開 2.3bb，BB 跟。翻牌 A❤️6🔷3☘️，底池 6.1bb。BB 過牌，BTN 打 2bb，BB 加到 7.55bb。回到 BTN，手上是 K7s。',
    question:'四種花色，只有三種拿得到後門同花。假設這三種全跟、剩下那種全蓋，K7s 的跟注率會是 75% 嗎？',
    feedback:'如果四組出現的機會一樣大，這樣算就對了。回到大盲剛過牌的時候。拿到 K♠️7♠️ 和 K🔷7🔷，你一樣常打 2bb 嗎？',
    sections:[
      {title:'先看哪幾組會走到這裡',paragraphs:[
        '這四組翻前都開。翻牌拿 K♠️7♠️，就算轉牌、河牌連發兩張黑桃，加上手上的兩張，也只有四張黑桃。拿 K🔷7🔷 只要轉牌再來一張方塊，河牌就有機會做成同花。',
        '讓你挑一手 K 高來下注。對方跟了，轉牌發 9🔷，你希望手上是哪一組？方塊除了有機會靠 K 高攤贏，現在連對方的兩對都有機會追過去。這會影響你願不願意繼續下注，也會影響你翻牌挑哪一組先打。',
        '結果 K♠️7♠️ 只有 26.1% 選 2bb。方塊、紅心、梅花各有五成多。四組走到這個尺寸，已經剩不到兩組了。',
      ],chart:chart('BTN 拿到各組 K7s，多常打 2bb？',()=>
        seven.map(c=>[boardText(c),rate(nodes[btn].parent,'R2',c)]),
        '各自從一整組開始算。沒打 2bb 的部分也可能選別的尺寸。','raise')},
      {title:'黑桃那一組只占 13.41%',suitMix:suits('K7s'),paragraphs:[
        '把剛才四個頻率加起來。黑桃帶進來 0.261 組，方塊 0.581，紅心 0.57，梅花 0.535，合計 1.947 組。黑桃占多少？0.261 除以 1.947，約 13.41%。',
        '看下圖 BTN 的第一欄。它又窄又沒有綠色，表示 K♠️7♠️ 打 2bb 的次數比較少，來了也不跟。旁邊三欄都跟了九成九左右，合起來占了大半張圖。',
        '所以看到 K7s 跟了將近 86%，可以直接把 K♠️7♠️ 也拿來跟嗎？這一組有 99.5% 會蓋，另外一點點再加注。記整格的平均值，恰好會把最明確要棄的那組打錯。',
      ]},
      {title:'黑桃也有四成勝率，為什麼還要蓋？',paragraphs:[
        '先算價格。原本底池 6.1bb，自己打了 2bb，大盲加到 7.55bb。只要再補 5.55bb，就有機會贏下跟完的 21.2bb。假設後面都過牌，損益兩平要 5.55 ÷ 21.2，大約 26.18%。',
        '光看下面的攤牌權益，四組都很夠。甚至最差的黑桃，照這個算法跟注也能多賺約 3.12bb。那到底少算了什麼？',
        '跟完雙方各剩約 70bb，大盲還能下注。假設他拿 5☘️4☘️，轉牌 9🔷 再打，我們拿黑桃蓋了，會放棄一手當下還領先的牌。拿方塊則多了對抗強牌的機會，碰到下一注還有理由把牌留住。',
        '把後面兩條街都算進來，黑桃跟注比棄牌少 0.53bb，方塊卻多 0.42bb。這兩個是翻牌當下的行動 EV。剛才的 9🔷 是用來想像差異的一條路，整筆落差還包括別的轉牌、下注和被迫棄牌的機會。',
      ],chart:chart('只看大盲加到 7.55bb 的牌，直接攤牌各能分到多少？',()=>
        seven.map(c=>[boardText(c),equity(btn,c)]),
        '每換一手都重新扣掉大盲不可能有的組合。這是雙方不再下注的結果。')},
      {title:'後門同花多常用得上？',paragraphs:[
        '拿 K🔷7🔷，眼前看得到三張方塊。還有十張方塊可能發出來。要做成同花，轉牌和河牌都得中。大概二十四次才有一次。',
        '可是到了轉牌要決定接不接下一注時，發一張就夠讓這手牌多一種贏法。這件事約五次就會遇到一次。翻到聽牌的機會大約是最後成花的五倍。',
        '這也不代表有聽花就一定接。對手打多大，自己的 K 或 7 還有沒有用，成花會不會輸給更大的花，都會改變決定。這裡只先算出有幾條路可以走。',
      ],chart:chart('對 BTN 過牌加注後，多常出現這兩種結果？',()=>
        seven.slice(1).flatMap(c=>{
          const r=distribution(btn,c),name=boardText(c);
          return [[name+' 轉牌聽花',r.draw],[name+' 河牌成花',r.flush]];
        }),
        '對每一組可能的大盲底牌，先扣掉他手上的同花色。再從剩下 45 張轉牌、44 張河牌計算，按加到 7.55bb 的組數加權。',null,'%',1)},
      {title:'換成 LJ，有後門同花也不太跟了',paragraphs:[
        '回到前面的圖，點一下 LJ。還是同一張翻牌，還是打 2bb 被加到 7.55bb，K7s 的跟注卻只剩 6.97%。少掉的會只是黑桃占比變大嗎？',
        '再看 K🔷7🔷。方塊占多少，影響的是整格平均。這一手自己的跟注率卻也從 99.1% 掉到 2%。同一種後門聽牌，對面加注的牌換了。',
        '拿黑桃當例子。大盲對 BTN 加到這麼大，超過一半還沒成對。對 LJ 只剩四成，連 65o、53o 這些一對都會放進來。K 高本來能贏的那一段少了，K♠️7♠️ 直接攤牌從 40.91% 掉到 31.21%。',
        'LJ 這四組最常跟的是紅心，約 27%。不過它跟注比棄牌少約 0.06bb。頻率和 EV 有些落差，可能受收斂影響。這裡能放心帶走的，是換到 LJ 以後，連有後門的三組都以棄牌為主。',
      ],chart:chart('拿 K♠️7♠️，對手加到同樣大，兩端各占多少？',()=>
        [0,2].flatMap(g=>seats.map(id=>[who(id)+(g?' · 兩對以上':' · 高牌'),distribution(id,seven[0]).groups[g]])),
        '每個位置各自算百分比，剩下的是一對。兩端的比例可以同時改變。')},
      {title:'大盲再多加一點，哪裡開始守不住？',paragraphs:[
        '如果只記「BTN 有後門就接」，下一次大盲加到 10.4bb，照做就會跟太多。這時要補 8.4bb 去分 26.9bb，光是直接攤牌的門檻就升到 31.23%。大盲願意加到這裡的牌也跟著換了。',
        '反過來只加到 5.35bb，連 LJ 的 K7s 都會跟過半。拿到一手邊緣牌，先確認哪個位置開池，再看對手用哪個價格，最後才輪到花色幫你從同一格裡挑組合。',
      ],chart:chart('大盲從小加到大，K7s 多常跟注？',()=>
        seats.flatMap(id=>prices.map(t=>[who(id)+' 對 '+t+'bb',rate(facing(id,t),'C','K7s')])),
        '四種加注都從同一注 2bb 開始，跟注不含再加注。','call','%',0)},
    ],
    rule:'要把一格混合策略拆成實戰好做的決定，先找同一格裡幾乎不跟的組合。再退回前一步，看你平常會不會用它下注。兩個決定是連在一起的。',
    transfer:'如果自己拿四種 K7s 都固定打 2bb，仍照圖裡各花色的比例跟，整格會跟多少？',
    resolution:'四組等重，回到 74.35%。這一算只改了自己的下注比例，暫時固定對手的加注和自己的跟注方式。若真的改變整段下注範圍，對手能怎麼調整，還要另外分析。',
  },
];
