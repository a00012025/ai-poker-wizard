import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {rate} from '../core/board-measures.js';
import {answers} from '../turn/turn-responses.js';

const btn='srp80-btn-bb-Ah6d3c-X-vs-R2',lj='srp80-lj-bb-Ah6d3c-X-vs-R2';
const seven=['Ks7s','Kd7d','Kh7h','Kc7c'];
const seats=[btn,lj],prices=[5.35,7.55,10.4,14.1];
const facing=(id,size=7.55)=>id+'-vs-R'+String(size).replace('.','p');
const who=id=>nodes[nodes[id].parent].actor;
const suits=hand=>({from:facing(btn),to:facing(lj),hand});

function route(id,combo,price,extra=[]){
  const nodeIds=[...new Set([facing(id,price),...seats.flatMap(k=>[nodes[k].parent,k,facing(k)]),...extra])];
  return {nodeIds,spectrum:nodeIds[0],focus:handClass(combo)};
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

const pair=['Kd7d','KdQd'],draws=['5c4c','7h5c'];
const turnsAt=(id,size)=>({id:facing(id,size),hands:pair,turns:['7s','Qs','9s','9d','Kc']});

export const aceSuits=[
  {
    slug:'mixture',title:'明明一種花色幾乎全部棄牌，K7s 怎麼還能跟 86%？',
    tags:['Chip EV','80bb','SRP','BTN','LJ','BB','過牌加注','K7s','後門花'],
    ...route(btn,seven[0],7.55,seats.flatMap(id=>prices.map(t=>facing(id,t)))),
    intro:'80bb，BTN 開 2.3bb，BB 跟。翻牌 A❤️6🔷3☘️，底池 6.1bb。BB 過牌，BTN 打 2bb，BB 加到 7.55bb。回到 BTN，手上是 K7s。',
    question:'四種花色，只有三種拿得到後門花。假設這三種全部跟注、剩下那種全部棄牌，K7s 的跟注率會是 75% 嗎？',
    feedback:'如果四組出現的機會一樣大，這樣算就對了。回到大盲剛過牌的時候。拿到 K♠️7♠️ 和 K🔷7🔷，你一樣常打 2bb 嗎？',
    sections:[
      {title:'先看哪幾組會走到這裡',paragraphs:[
        '這四組翻前都開。翻牌拿 K♠️7♠️，就算轉牌、河牌連發兩張黑桃，加上手上的兩張，也只有四張黑桃。拿 K🔷7🔷 只要轉牌再來一張方塊，河牌就有機會做成同花。',
        '讓你挑一手 K high 來下注。對方跟了，轉牌發 9🔷，你希望手上是哪一組？方塊除了有機會靠 K high 攤贏，現在連對方的兩對都有機會追過去。這會影響你願不願意繼續下注，也會影響你翻牌挑哪一組先打。',
        '結果 K♠️7♠️ 只有 26.1% 選 2bb。方塊、紅心、梅花各有五成多。四組走到這個尺寸，已經剩不到兩組了。',
      ],chart:chart('BTN 拿到各組 K7s，多常打 2bb？',()=>
        seven.map(c=>[boardText(c),rate(nodes[btn].parent,'R2',c)]),
        '各自從一整組開始算。沒打 2bb 的部分也可能選別的尺寸。','raise')},
      {title:'黑桃那一組只占 13.41%',suitMix:suits('K7s'),paragraphs:[
        '把剛才四個頻率加起來。黑桃帶進來 0.261 組，方塊 0.581，紅心 0.57，梅花 0.535，合計 1.947 組。黑桃占多少？0.261 除以 1.947，約 13.41%。',
        '看下圖 BTN 的第一欄。它又窄又沒有綠色，表示 BTN 拿 K♠️7♠️ 打 2bb 的次數比較少，遇到加注後也不跟注。旁邊三欄都跟了九成九左右，合起來占了大半張圖。',
        '所以看到 K7s 跟注將近 86%，可以直接用 K♠️7♠️ 跟注嗎？BTN 拿這組牌有 99.5% 會棄牌，剩下一點點再加注。只記整格平均值，恰好會把最明確該棄牌的組合打錯。',
      ]},
      {title:'K♠️7♠️ 也有四成權益，為什麼還得棄牌？',followCombo:seven[0],paragraphs:[
        '先算價格。原本底池 6.1bb，自己打了 2bb，大盲加到 7.55bb。只要再補 5.55bb，就有機會贏下跟完的 21.2bb。假設後面都過牌，損益兩平要 5.55 ÷ 21.2，大約 26.18%。',
        '光看下面的攤牌權益，四組都很夠。甚至最差的黑桃，照這個算法跟注也能多賺約 3.12bb。那到底少算了什麼？',
        '跟完雙方各剩約 70bb，大盲還能下注。假設大盲拿 5☘️4☘️，轉牌發 9🔷 後再下注，BTN 拿黑桃 K7 棄牌，就會放棄一手當下仍領先的牌。拿方塊則多了對抗強牌的機會，碰到下一注還有理由把牌留住。',
        '把後面兩條街都算進來，黑桃跟注比棄牌少 0.53bb，方塊卻多 0.42bb。這兩個是翻牌當下的行動 EV。剛才的 9🔷 是用來想像差異的一條路，整筆落差還包括別的轉牌、下注和被迫棄牌的機會。',
      ],chart:chart('只看大盲加到 7.55bb 的牌，直接攤牌各能分到多少？',()=>
        seven.map(c=>[boardText(c),equity(btn,c)]),
        '每換一手都重新扣掉大盲不可能有的組合。這是雙方不再下注的結果。')},
      {title:'後門花多常用得上？',paragraphs:[
        '拿 K🔷7🔷，眼前看得到三張方塊。還有十張方塊可能發出來。要做成同花，轉牌和河牌都得中。大概二十四次才有一次。',
        '可是到了轉牌要決定跟不跟注時，發一張方塊就能讓這手牌多一種贏法。這件事約五次就會遇到一次。翻到聽牌的機會大約是最後成花的五倍。',
        '這也不代表有同花聽牌就一定跟注。對手打多大，自己的 K 或 7 還有沒有用，成花會不會輸給更大的花，都會改變決定。這裡只先算出有幾條路可以走。',
      ],chart:chart('對 BTN 過牌加注後，多常出現這兩種結果？',()=>
        seven.slice(1).flatMap(c=>{
          const r=distribution(btn,c),name=boardText(c);
          return [[name+' 轉牌同花聽牌',r.draw],[name+' 河牌成花',r.flush]];
        }),
        '對每一組可能的大盲底牌，先扣掉他手上的同花色。再從剩下 45 張轉牌、44 張河牌計算，按加到 7.55bb 的組數加權。',null,'%',1)},
      {title:'換成 LJ，有後門花也不太跟了',paragraphs:[
        '回到前面的圖，點一下 LJ。還是同一張翻牌，還是打 2bb 被加到 7.55bb，K7s 的跟注卻只剩 6.97%。少掉的會只是黑桃占比變大嗎？',
        '再看 K🔷7🔷。方塊占多少，影響的是整格平均。這一手自己的跟注率卻也從 99.1% 掉到 2%。同一種後門花或後門順，對面加注的牌換了。',
        '拿黑桃當例子。大盲對 BTN 加到這麼大，超過一半還沒成對。對 LJ 只剩四成，連 65o、53o 這些一對都會放進來。K high 本來能贏的那一段少了，K♠️7♠️ 直接攤牌從 40.91% 掉到 31.21%。',
        'LJ 這四組最常跟的是紅心，約 27%。不過它跟注比棄牌少約 0.06bb。頻率和 EV 有些落差，可能受收斂影響。這裡能放心帶走的，是換到 LJ 以後，連有後門的三組都以棄牌為主。',
      ],chart:chart('拿 K♠️7♠️，對手加到同樣大，兩端各占多少？',()=>
        [0,2].flatMap(g=>seats.map(id=>[who(id)+(g?' · 兩對以上':' · 高牌'),distribution(id,seven[0]).groups[g]])),
        '每個位置各自算百分比，剩下的是一對。兩端的比例可以同時改變。')},
      {title:'大盲再多加一點，哪裡開始守不住？',paragraphs:[
        '如果只記「BTN 有後門就跟注」，下一次大盲加到 10.4bb，照做就會跟太多。這時要補 8.4bb，跟注後底池是 26.9bb。光看直接攤牌，門檻就升到 31.23%。大盲願意加到這裡的牌也跟著換了。',
        '反過來只加到 5.35bb，連 LJ 的 K7s 都會跟過半。拿到一手邊緣牌，先確認哪個位置開池，再看對手用哪個價格，最後才輪到花色幫你從同一格裡挑組合。',
      ],chart:chart('面對大盲四種過牌加注尺寸，K7s 有多常跟注？',()=>
        seats.flatMap(id=>prices.map(t=>[who(id)+' 對 '+t+'bb',rate(facing(id,t),'C','K7s')])),
        '四種加注都從同一注 2bb 開始，跟注不含再加注。','call','%',0)},
    ],
    rule:'要把一格混合策略拆成實戰好做的決定，先找同一格裡幾乎不跟的組合。再退回前一步，看你平常會不會用它下注。兩個決定是連在一起的。',
    transfer:'如果自己拿四種 K7s 都固定打 2bb，仍照圖裡各花色的比例跟，整格會跟多少？',
    resolution:'四組等重，回到 74.35%。這一算只改了自己的下注比例，暫時固定對手的加注和自己的跟注方式。若真的改變整段下注範圍，對手能怎麼調整，還要另外分析。',
  },
  {
    slug:'dirty-outs',title:'同樣配到中對，7 和 Q 差在哪裡？',
    tags:['Chip EV','80bb','SRP','BTN','LJ','BB','過牌加注','KQs','K7s','權益實現'],
    ...route(btn,'KdQd',10.4,seats.map(id=>facing(id,10.4))),
    intro:'80bb，BTN 開到 2.3bb，BB 跟。翻牌 A❤️6🔷3☘️，BB 過牌，BTN 打 2bb。這次 BB 加大，直接加到 10.4bb。',
    question:'手上有兩個選擇。K🔷7🔷，或 K🔷Q🔷。兩手都有後門花，一樣是 K high。打到攤牌，哪一手權益高？如果今天只留一組跟注，你會留哪組？',
    feedback:'拿 K7，對這批加注有 43.97% 權益。KQ 反而稍微低一點，43.66%。要知道為什麼兩題可以有不同的答案，我們先試著發幾張轉牌。',
    sections:[
      {title:'加到 7.55bb 時，這兩組還不需要選',paragraphs:[
        '先退一個尺寸。大盲加到 7.55bb，K🔷7🔷 和 K🔷Q🔷 都跟超過九成。KQ 少跟的那幾次大多拿去再加，棄牌率顯示為 0%。',
        '加到 10.4bb，K7 大多放掉，KQ 還跟六成。為了把問題縮小一點，先假設兩手牌這次都跟。面對接下來的 26.9bb 底池，你在等哪幾張牌？',
      ],chart:chart('BTN 打了 2bb，這兩手各跟多少？',()=>
        [7.55,10.4].flatMap(t=>pair.map(c=>[boardText(c)+' 對 '+t+'bb',rate(facing(btn,t),'C',c)])),
        '只看方塊這一組。沒跟的部分可能棄牌，也可能再加注。','call','%',0)},
      {title:'同樣都是中對，對方哪幾手也改善了？',impact:turnsAt(btn,10.4),followCombo:pair[1],paragraphs:[
        '先看 7♠️。K🔷7🔷 從 K high 進步到一對，能贏只配到一對 6 或一對 3 的牌了。可是權益只從 43.97% 變成 46.99%，多了 3%。為什麼這麼少？',
        '點一下 Q♠️。K🔷Q🔷 也配到中對，權益卻上升了 20% 以上。兩手牌本來攤牌的勝算差不多，等到了各自想中的那一張，差距卻拉開了。',
        '現在試試 9♠️ 和 9🔷，兩手都沒中對。黑桃換成方塊，兩手都多 10% 以上。光看兩家有沒有後門花，解釋不了剛才那 17% 的差異。',
      ]},
      {title:'先挑 54，再換成 75',paragraphs:[
        '大盲加到 10.4bb，裡面有 54。翻牌他希望來 2 或 7。拿 K7 的你也在等 7，兩個人一起中，誰拿走底池？',
        '在下面這副牌，大盲拿 5☘️4☘️。轉牌發 7♠️，他已經成順。河牌就算再來一張 7，我們也只做成三條，44 張河牌都救不回來。轉牌換成 Q♠️，拿 KQ 要躲的是四張 2 和四張 7，另外 36 張都贏。',
        '再把大盲換成 7❤️5☘️。剛才那張 7♠️ 變成兩家都中對，我們踢腳比較大。對這手牌而言，轉牌發 7 確實是好事。算 outs 不能把三張 7 全算進去，也不能因為看見 54，就把三張全部刪掉。',
        '把 7♠️ 留在桌上，BTN 拿 K🔷7🔷，大盲拿 7❤️5☘️。河牌四張 4 讓大盲成順，三張 5 讓他補成兩對。還有三張 6 和三張 3 會平分，因為兩家都用桌上的 A 當踢腳。BTN 獨贏 31 張、平分六張，權益是 34 ÷ 44，約 77%。',
      ],riverStudy:{board:'Ah6d3c7s',seats:['BTN','BB'],hands:[pair,draws],initial:'7c'},
      chart:chart('固定對手的底牌，兩手 K high 各配到中對',()=>
        draws.flatMap(other=>pair.map((c,i)=>[
          boardText(other)+' 對 '+(i?'Q':'7'),replyPercent(showdownRates('Ah6d3c'+(i?'Qs':'7s'),c,[other])[0]),
        ])),
        '每組都站在 BTN 這邊。這張圖算的是指定底牌，前面能換轉牌的圖算的是大盲整個加注範圍。',null,'%',1)},
      {title:'這個價格，到底多常遇到？',paragraphs:[
        '看到 K7 在 10.4bb 這裡要放掉這麼多，先別急著把 BTN 打 2bb 的 K7 都刪掉。拿著 K🔷Q🔷，大盲面對小注，一百次裡大約只有一次會加到 10.4bb。對 K🔷7🔷 也差不多。',
        '換到 LJ 就值得花時間練了。這一桌每十次差不多就有一次加到 10.4bb。大盲跟 LJ 打的時候，反而把 10.4bb 當成主要加注尺寸。',
        '為了知道他在大注裡多放了什麼，繼續拿 K🔷Q🔷。LJ 碰到 7.55bb，攤牌權益 33.93%。碰到 10.4bb，權益卻增加到 37.19%。他加得更大，怎麼還讓 K high 多分一些？',
      ],chart:chart('手拿 K🔷Q🔷，打 2bb 後多常遇到這兩種加注？',()=>
        seats.flatMap(id=>[7.55,10.4].map(t=>[who(id)+' 對 '+t+'bb',
          replyPercent(replyEquity(id,'KdQd').actions.find(a=>a.code==='R'+t).share)])),
        '分母包含大盲所有回應，跟注、棄牌和其他加注也都在裡面。','raise')},
      {title:'K🔷Q🔷 多了約 3% 權益，為什麼跟注反而更難賺？',paragraphs:[
        '大盲對 LJ 加到 10.4bb，一對的占比縮小。多出來的位置，兩對以上拿了一部分，沒成對的牌拿了更多。K high 能贏其中一些沒成對的牌，所以這一組的權益反而多了一點。',
        '先算跟注兩種加注各需要多少權益。你已經下了 2bb。遇到加注到 7.55bb，要補 5.55bb 爭取跟完的 21.2bb，直接攤牌的門檻是 26.18%。遇到 10.4bb，要補 8.4bb 爭取 26.9bb，門檻升到 31.23%。多出來的攤牌權益，抵不過門檻上升的幅度。',
        '把攤牌權益多留一位小數，直接算籌碼。假設之後都過牌，面對 7.55bb，跟注比棄牌多賺 21.2 × 33.926% − 5.55，約 1.64bb。面對 10.4bb，26.9 × 37.194% − 8.4 也有約 1.61bb。兩次都值得跟，實際 EV 卻未必如此。',
        '兩條街照常打完，兩種價格的跟注相對棄牌約是多 0.07bb 和少 0.04bb。這才是這一手在邊界上的位置。接下來能不能跟到攤牌、中了 Q 能多拿多少，這些後續決策也算在裡面。不到 0.1bb 的差距，還得保留收斂誤差的空間。',
      ],chart:chart('LJ 拿 K🔷Q🔷，大盲哪一段牌變少？',()=>
        ['高牌','一對','兩對以上'].flatMap((label,i)=>[7.55,10.4].map(t=>[
          t+'bb · '+label,distribution(lj,'KdQd',t).groups[i],
        ])),
        '兩種價格分開看，各自三段加起來約 100%。',null,'%',0)},
      {title:'最後，別把 KQs 四種花色湊成一手',suitMix:suits('KQs'),paragraphs:[
        '只看 LJ 對 7.55bb。方塊跟 98.2%，紅心跟 97.2%，梅花還有 72.1%。把完全不跟的黑桃算進來，四種平均大約跟 67%。',
        '把下圖切到 LJ。黑桃那一組更常打 2bb，占了下注後 KQs 的四成。按這個比例加權，KQs 面對加到 7.55bb 只跟約 53%。換成 BTN 拿 K7s 遇到同樣的加注，幾乎不跟的 K♠️7♠️ 只占 13.4%，整手 K7s 卻跟將近 86%。把四種花色都當成四分之一，一次會高估跟注，一次會低估。',
        '實戰拿 K high 遇到過牌加注，可以照這個順序想。先看這個尺寸裡有多少自己贏的牌。接著問，中較小那張，對方的聽牌會怎樣？最後看沒中對的轉牌，有沒有可能再多一個聽牌。這比看見六張配對機會就決定繼續，要精確得多。',
      ]},
    ],
    rule:'看兩手牌的勝率很接近時，把它們各自最希望看到的牌發出來，再替對手看一次。你中了對，對手也可能剛好中了比一對更大的牌。',
    transfer:'假設大盲拿 7❤️5☘️，轉牌發 7♠️。BTN 拿 K🔷7🔷 已經領先，大盲有幾張能反超？為什麼扣掉它們，還不能當作是 BTN 會贏的牌？',
    resolution:'四張 4 讓大盲成順，三張 5 讓他補到兩對。剩下 37 張裡還有三張 6 和三張 3 會平分，兩家都拿兩對配公共牌的 A，K 踢腳用不到了。BTN 獨贏 31 張，六張平分只拿一半，所以最後是 34 ÷ 44，約 77.27%。',
  },
];
