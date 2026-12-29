import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {classes,handClass,handFrequency,ranks} from '../../hand-classes.js';
import {pair} from '../../pressure-pair.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';

const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const trees=['s17636','t9572','t9524','t11588','t11601'];
const replies=[8026,9572,9524,11588,11601].map(x=>'fu-'+x+'-CO-R20-');
const co=trees.map(t=>t+'-CO'),button=replies.map(t=>t+'BTN'),blind=replies.map(t=>t+'SB');
const big=trees.map(t=>t+'-BB-CO-jam');
const heads=[co[4],'t11601-BTN'],calls=[blind[4],'fu-11601-BTN-R15-SB'];
const btnSmall='cold-11601-CO-BTN',sbSmall='cold-11601-CO-SB';
const vsSmall='cold-11601-CO-BB',back='cold-11601-CO-back';
const tags=['ICM','Chip EV','翻前','泡沫','非對稱','盲位短碼','CO','BTN','SB','20bb'];
const round=x=>+x.toFixed(2),pct=x=>round(x*100);
const ev=' GTOW EV';
const timeline=(ids,read)=>ids.map((id,i)=>[stages[i],read(id,i)]);
const entries=(hands,read)=>hands.map(h=>[h,read(h)]);
const diff=(id,h)=>gap(id,h,'C','F');
const pressure=(i,from,to)=>pct(pair(tables.find(t=>t.id===trees[i]),from,to).rp);

function range(id,code,hero,keep=()=>true){
  const group=opposition(nodes[id],hero).find(a=>a.code===code);
  const rows=group.kept.filter(r=>keep(r.name));
  const mass=rows.reduce((s,r)=>s+r.w,0);
  return {mass:round(mass),share:pct(mass/group.weight),
    equity:mass?pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/mass):null};
}

// Fix CO's cards, leaving 50 for the button and blinds. Only the branch
// where everyone folds matters. No cards are inferred from UTG through HJ.
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
function foldRates(id){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code==='F');
  const rates={};
  for(const h of classes)rates[h]=handFrequency(h,n.hands[h])[i];
  return rates;
}

function blindWeights(){
  const w=new Float64Array(50*50),hit=new Float64Array(50);
  let total=0;
  return {
    add(a,b,f){
      total+=f;
      hit[a]+=f;
      hit[b]+=f;
      w[50*a+b]=w[50*b+a]=f;
    },
    // Subtract incidence at both cards, correcting the double subtraction.
    after:(a,b)=>a===undefined?total:total-hit[a]-hit[b]+w[50*a+b],
    incident:(c,a,b)=>a===undefined?hit[c]:hit[c]-w[50*a+c]-w[50*b+c],
  };
}
function foldThrough(i,hero){
  const [btn,sb,bb]=[button[i],blind[i],big[i]].map(foldRates);
  const small=blindWeights(),large=blindWeights(),both=blindWeights(),calls=[];
  const cards=deck.filter(c=>!hero.includes(c));
  for(let a=1;a<50;a++)for(let b=0;b<a;b++){
    const h=handClass(cards[a]+cards[b]);
    small.add(a,b,sb[h]);
    large.add(a,b,bb[h]);
    both.add(a,b,sb[h]*bb[h]);
    if(btn[h]<1)calls.push({a,b,call:1-btn[h]});
  }
  function legal(a,b){
    // Exclude SB/BB hands with a shared card. An identical pair was
    // subtracted twice, so add its weight back once.
    let value=small.after(a,b)*large.after(a,b)+both.after(a,b);
    for(let c=0;c<50;c++)if(c!==a&&c!==b){
      value-=small.incident(c,a,b)*large.incident(c,a,b);
    }
    return value;
  }
  // Initially count any BTN hand from the 46 cards left by the blinds,
  // then subtract only his calls, excluding those two cards from both blinds.
  let sum=1035*legal();
  for(const {a,b,call} of calls)sum-=call*legal(a,b);
  return pct(sum/(1225*1128*1035));
}

const under=h=>['22','33','44','55','66','77'].includes(h);
const over=h=>['99','TT','JJ','QQ','KK','AA'].includes(h);
const broadwayT=h=>['KTo','QTo','JTo'].includes(h);
const twoHigh=h=>h.length===3&&'AKQJT9'.includes(h[1]);
const oneHigh=h=>h.length===3&&'AKQJT9'.includes(h[0])&&!twoHigh(h);
const low=h=>h.length===3&&!'AKQJT9'.includes(h[0]);
const source=(i,h,keep)=>range(heads[i],i?'R15':'R20',h,keep);
const openers=read=>['CO','BTN'].map((p,i)=>[p,read(i)]);

export const approachShove=[
  {
    id:'approach-shove-pressure',title:'CO 推到 20bb 愈來愈寬，小盲怎麼反而少跟注？',
    focus:'JTs',tags:[...tags,'BB','JTs','A5o','棄牌率'],
    approachStudy:'approach/far/CO/152/JTs/jam/160',
    pressurePreset:{track:'far',remaining:152,hero:4,villain:6},
    replayFrom:co[4],nodeIds:[...co,...button,...blind,...big],
    holding:'JsTs',
    intro:'千人賽剩 152 人，前面四家都棄牌。CO 有 40bb，拿到 J♠️T♠️。後面是 BTN 20bb、SB 10bb、BB 15bb。解裡這手直接打到 20bb。要讓三家都只能跟注或棄牌，推到這裡就夠了。',
    question:'越接近泡沫，短碼發現 CO 連這種牌也推，會不會開始抓得更寬？',
    feedback:'把同一桌從只看籌碼的 Chip EV，一路看到剩 25%、18%、16% 和 15.2%。先認出哪些牌改成直接推，再換到身後三個人，看他們到底冒了多少風險。八家碼量和開池選項固定，賽場其餘人的籌碼分布隨賽段一起變。',
    sections:[
      {title:'先找出直接推最少的時候',paragraphs:[
        '只看籌碼，CO 大約十手推一手。換成剩 250 人，推牌只剩約 3.3 組。到剩 180 人，也才約九組。這些都是把輪到 CO 的 1,326 組手牌，逐手乘上推到 20bb 的比例再加起來。',
        'JTs 有四組，剩 250 人時約四分之一直接推，已經占掉那三組多裡面的一組。剩 180 人，JTs 約一半推。這兩次直接推和開 2bb 的 EV 都差不到 0.001，先別把頻率的變化當成很大的損失。',
        '真正明顯的改變在後面。剩 160 人，CO 又有接近一成直接推，再少八個人就接近兩成。連原本只開池的 Q9s 也在這兩個階段整手推了進去。',
      ],chart:chart('前面都蓋，CO 從全部手牌直接推到 20bb',()=>timeline(co,id=>rate(id,'R20')),
        '直接推先縮再擴。只看 Chip EV 和最後一站，看不出中間曾有一段時間，幾乎所有開池都用 2bb。','jam')},
      {title:'BTN 棄牌了，剩 10bb 的小盲能拿多少牌跟注？',paragraphs:[
        '五張範圍表都固定 CO 已推、BTN 已蓋牌，現在輪到 SB。只看籌碼，33、A7o、KJo 都拿來跟注全下。剩 152 人，這三手通通放棄，連 88 也只有約 2% 會跟注全下。',
        'CO 從剩 180 人到剩 152 人，推牌從約九組增加到接近 265 組。小盲則是已經碰到這個動作，才從自己的全部底牌裡挑出願意跟注的牌。這個比例從約 17% 縮到約 8%，連剩 160 人還會每次都跟注的 KQo 都整手放棄。',
      ],chart:chart('CO 推到 20bb、BTN 棄牌後，SB 的跟注率',()=>timeline(blind,id=>rate(id,'C')),
        '剩 25% 和 18% 時，這是對一小批特殊推牌的回應。複盤要先認清對手推的是哪批牌，不能只看全下的金額相同。','call')},
      {title:'兩個人打同樣的 10bb，誰比較怕輸？',paragraphs:[
        '如果只有小盲跟，兩家都只能拿 10bb 互打。CO 輸了還有 30bb，SB 輸了就出局。就算後面三家都願意跟，CO 最多拿 20bb 出來，還是有 20bb 留在手裡。',
        'ICM 用籌碼分布估計獎金 EV。風險溢價（RP）比較兩家打光有效籌碼時，考慮獎金比單看籌碼要多多少勝率。這個數值有方向。剩 152 人，CO 對 SB 的風險溢價約 1.25%，SB 對 CO 卻達 19.74%。',
        '因此大碼可以把一部分有攤牌機會的牌拿來施壓，短碼卻要保留繼續比賽的價值。這是兩人風險的比較，不能把圖中的數字直接加到小盲眼前的底池賠率。',
      ],chart:chart('同一對座位，兩個方向的風險溢價',()=>[1,4].flatMap(i=>[
        [stages[i]+' CO',pressure(i,4,6)],[stages[i]+' SB',pressure(i,6,4)]
      ]),'標籤是承擔風險的一方。賽事越接近泡沫，這兩個位置的壓力差距反而拉得更開。',null,' 個百分點')},
      {title:'拿 J♠️T♠️ 推，能直接收下 2.5bb 幾次？',paragraphs:[
        '真正要偷到盲注和前注，三家都得棄牌。先扣掉 CO 的 J♠️T♠️，BTN 從剩下的五十張拿兩張，SB 從四十八張拿兩張，BB 再從四十六張拿兩張。同一張牌不能同時發給兩個人。',
        '固定這六張牌後，依序查 BTN 面對全下、SB 看見 BTN 棄牌、BB 看見前兩家都棄牌時，各自拿這手牌的棄牌率。三個比例相乘，再對所有合法發法取平均。這裡算的是三家都棄牌的機會，還沒把不戰而勝的好處換算成籌碼或獎金 EV。',
        '分母是 1,225 × 1,128 × 1,035 種合法發法。試算沿用原解逐手策略，同一格各花色等權，沒有推測前四家棄牌的暗牌。直接拿三個位置的平均棄牌率相乘，連我們手上的 J 和 T 都沒扣掉。',
      ],chart:chart('固定 J♠️T♠️，三家全棄的機會試算',()=>timeline(co,(_,i)=>foldThrough(i,'JsTs')),
        '剩 160 人到 152 人，JTs 估計多了約 5% 直接收池的機會。兩次推都比開池好，但在 152 人這桌，兩個選項的 EV 更接近。','fold','%',2)},
      {title:'同樣擋住一張 A，踢腳能不能多趕走人？',paragraphs:[
        '固定剩 152 人。BTN、SB 和 BB 在棄牌到自己時，跟注全下的牌沒有一手帶 4、5 或 6。A♠️4🔷、A♠️5🔷、A♠️6🔷 會拿走完全相同的跟注全下組合。例如 BTN 能拿到的 AA 從六組剩三組，AK 從十六組剩十二組。',
        '換成 4🔷4☘️，沒擋到任何跟注全下牌，三家都棄牌的機會就比前面三手低。偏偏 CO 的 44 每次都推。三手不同花 A 裡，A4o 和 A5o 超過九成推，A6o 卻全部開到 2bb。',
      ],chart:chart('剩 152 人，四手牌推下去讓三家全棄的機會',()=>[
        ['A♠️4🔷',foldThrough(4,'As4d')],['A♠️5🔷',foldThrough(4,'As5d')],
        ['A♠️6🔷',foldThrough(4,'As6d')],['4🔷4☘️',foldThrough(4,'4d4c')]
      ],'A6o 在這份解裡沒有直接推。圖上是固定三家的回應策略，試算如果把它改成推，能不能多偷到這一池。','fold')},
      {title:'逼走一樣多的牌，還有哪裡能拉開差距？',paragraphs:[
        '只看 BTN 願意跟注的範圍，扣掉我們的牌，再按每手的跟注量加權。A5o 的單挑攤牌權益約 29.3%，A6o 約 27.9%。例如對手拿 A❤️T☘️，公共牌 Q❤️9♠️4🔷3☘️2☘️，A6 會輸踢腳，A5 卻湊到最小順子。44 對這整批牌則約有 41%。',
        '單挑權益是每對手牌用 25 萬次模擬、平手分半的估計，還沒算兩盲可能加入。把推和開池的 EV 相減，數字用原解的獎金 EV 單位 GTOW EV，正值表示直接推比較好。',
        'A4o 和 A5o 推得這麼多，跟開池卻只差不到 0.001，排序可能受收斂影響。44 雖然較難直接收池，推比開池的好處反而明顯。小對子很樂意讓兩張高牌放棄翻牌機會，真被跟也還有攤牌本錢。',
        'CO 的全下範圍擴大，KQo 卻從剩 160 人每次推，變成剩 152 人只推約 9%。這時全下和開到 2bb 只差約 0.00002 GTOW EV，可能有收斂誤差。整體推得更多，原本用來推的牌也可能改用其他尺寸。'
      ],chart:chart('剩 152 人，CO 推到 20bb 比開到 2bb 多多少？',()=>entries(['A4o','A5o','A6o','44'],
        h=>gap(co[4],h,'R20','R2')),
        '阻擋牌先解釋能多贏幾次盲注。兩種開池方式要分出高下，還得把被跟注時的結果、開池後能保留的收益都算進來。',null,ev)},
    ],
    rule:'大碼能逼人打光時，先找誰最怕出局，再找既能讓對手放棄權益，被跟又有機會贏的牌。',
    transfer:'既然可以多偷到盲注，剩 160 人全部直接推的 KQo，到了 152 人也該繼續全部直接推嗎？',
    resolution:'它反而只剩約 9% 直接推，大多開池。推比開池只多 0.00002 GTOW EV。範圍整體擴大，不表示原來每一手推牌都非得留著。',
  },
  {
    id:'approach-shove-button',title:'BTN 的 88 很想推 20bb，碰到 20bb 卻全部棄牌',
    focus:'88',tags:[...tags,'88','99','ATo','跟注全下'],
    approachStudy:'approach/far/BTN-vs-CO-20-jam/152/88/call/160',
    pressurePreset:{track:'far',remaining:152,hero:5,villain:4},
    nodeIds:[button[4],co[4],btnSmall,button[0],co[0],button[3],co[3],blind[3],blind[4]],
    holding:'8s8d',
    intro:'千人賽剩 152 人，CO 有 40bb，直接開到 20bb。你是 BTN，剛好有 20bb，手上 8♠️8🔷。後面小盲 10bb、大盲 15bb，就算兩家都跟，CO 仍然是唯一能把你整疊籌碼贏走的人。',
    question:'如果看過這桌面對 2bb 開池的解，應該記得 88 幾乎整手拿來推。現在不用決定要加到多少，反而要把 88 棄牌，差別在哪？',
    feedback:'先把「自己推」和「跟注全下」分開。兩次都可能放進 20bb，只有一次能讓 CO 放棄。再檢查一個看起來很合理的解釋，CO 是不是把大對子都放進了直接推的範圍？',
    sections:[
      {title:'同樣把 20bb 放進去，哪一次可以不攤牌？',paragraphs:[
        'CO 開到 2bb，你拿 88 推。若兩盲和 CO 都棄牌，你立刻贏到 CO 的 2bb，加上兩盲和全桌前注 2.5bb。就算準備跟你的牌很強，這些不用開牌就拿到的 4.5bb 也有價值。',
        'CO 先全下，輪到你只有跟注或棄牌。再怎麼喜歡 88，只要跟了，就一定得和 CO 看完五張公共牌。換成隔壁一格 99，解裡又變成全部跟。',
        '開池那邊還有個容易誤會的地方。88 自己推，比先平跟只多 0.0033 GTOW EV。頻率看起來非常偏，兩個繼續玩的方式其實都比棄牌好很多。這個差距無法拿來替跟注全下背書。',
      ],chart:chart('剩 152 人，BTN 願意把 20bb 打光的比例',()=>[
        ['88 對開池推',rate(btnSmall,'R20','88')],['88 跟注全下',rate(button[4],'C','88')],
        ['99 跟注全下',rate(button[4],'C','99')]
      ],'第一列還能讓別人棄牌。第二、三列得靠攤牌才能把底池拿回來，輸給 CO 就可能出局。',['jam','call','call'])},
      {title:'拿到 88，大對子反而都在開池裡',paragraphs:[
        '扣掉你手上的 8♠️8🔷，數 CO 輪到自己時每一手能拿的組數，再乘上各自開到 2bb 或 20bb 的比例。先看 99 到 AA，一共六種，每種六組。這三十六組全部開池，沒有一組直接推。',
        '再往下看，22 到 55 放在直接推，77 留在開池。66 兩邊都有，但只推約 1%。所以你跟注 20bb 的時候，碰到的口袋對幾乎是你最想看到的對手，88 仍然選擇放棄。',
        '回到你自己推的情況，CO 原先開池的範圍裡有大對子，卻也有許多不一定願意再跟 18bb 的牌。不能把「對方開池的全部牌」拿來當成「會跟你全下的那批牌」。',
        '看到一次 CO 拿 55 推，當然會希望手裡有 88。但扣掉自己的兩張 8，CO 推到 20bb 的範圍還有約 251 組，55 只占六組。只看最近一次攤牌，很容易高估自己遇到小對子的機會。'
      ],chart:chart('固定 8♠️8🔷，扣掉撞牌後 CO 的大小對子',()=>['R2','R20'].flatMap((code,i)=>{
        const label=i?'推':'開池';
        return [[label+' 99 以上',range(co[4],code,'88',over).mass],[label+' 22 到 77',range(co[4],code,'88',under).mass]];
      }),'圖上只數比 88 大或小的口袋對。CO 自己的 88 還能有一組，也走開池。',null,' 組')},
      {title:'能贏六成四，付 20bb 還不夠嗎？',paragraphs:[
        '先算兩盲都沒再投錢的單挑價格。跟 20bb，能爭的底池是 20 加 20 再加 2.5，共 42.5bb。只計籌碼，20 除以 42.5，約 47.1% 就夠。這桌 Chip EV 解，BTN 拿 88 確實全部跟注。',
        '剩 152 人，改用這個賽段 CO 真正推的牌。每一種對手按移除衝突後的推牌組數加權，單挑權益取自每對手牌 25 萬次模擬，平手分半。88 約有 64.5%，連 ATo 和 KQs 都沒有它高。',
        '試算沒有還原前面的人棄掉什麼，也沒算兩盲在你跟完後會不會進來。如果小盲再跟、大盲棄牌，三家各出的 10bb 和死錢會形成主池，另外只有 CO 和 BTN 能爭各自多放的 10bb。拿一個單挑勝率，已經無法算完所有輸贏。',
      ],chart:chart('剩 152 人，BTN 對 CO 直接全下的估計單挑權益',()=>entries(['88','A9s','ATo','KQs'],
        h=>range(co[4],'R20',h).equity),
        '47.1% 是只看籌碼、只有兩家爭池的參考價。改看出局風險，必須比較同一手牌在這一桌跟注或棄牌的獎金 EV。')},
      {title:'跟注全下的 ATo，特別喜歡遇到哪一批？',paragraphs:[
        '拿 88 時，CO 推牌裡的 KTo、QTo、JTo 合計約 30.4 組，兩張牌都比 8 大。換 A♠️T🔷，每種原本十二組不同花的牌各剩九組，再乘上推牌率，這批剩下約 22.8 組。',
        '你擋掉了一些想遇到的 T，留下的每一手卻都被 A 踢腳壓住。假設對手拿 Q☘️T❤️，兩家都配到 T 時，AT 還領先。原本拿 88，對手光中一張 T 就能超車。',
        '這一段有助於理解 ATo 的長處，還沒解釋完兩手的排序。面對 22 到 77 裡願意推的牌，88 約有八成一權益，ATo 卻不到五成。每一段占多少，會直接影響最後算出的平均。',
      ],chart:chart('只看 KTo、QTo、JTo 三手推牌，BTN 有多少權益？',()=>entries(['88','A9s','ATo'],
        h=>range(co[4],'R20',h,broadwayT).equity),
        '這三手是對方推牌裡的一小段。A9s 雖然同花，面對這些 T 卻沒有踢腳壓制的好處。')},
      {title:'把真正能跟注全下的邊界畫出來',paragraphs:[
        '最後回到同一個決定，跟注全下的 EV 扣掉蓋牌的 EV。88 和 A9s 都在零以下，99、ATo 都在零以上。KQs 則只多約 0.006，解裡幾乎每次都跟注全下，卻沒有 99 那麼大的餘裕。',
        'CO 夠深，能把你打到出局，你卻淘汰不了他。這解釋了為什麼跟注要比單看籌碼嚴格。可是只替所有手牌的 47.1% 加上同一個風險溢價，照樣排不出 ATo 能跟、估計單挑權益更高的 88 卻棄牌。',
        '要分清是哪個原因改變排序，還得知道兩盲在你跟注後如何分配，以及各種分池、淘汰結果的獎金價值。這裡能直接驗證的是跟注全下的得失，不能用前一張圖那三手 T 取代完整推導。',
      ],chart:chart('剩 152 人，BTN 跟注全下比蓋牌多多少？',()=>entries(['88','99','A9s','ATo','KQs'],h=>diff(button[4],h)),
        'KQs 的小差距適合當邊界看。88 和 99、A9s 和 ATo 則各自示範，單看「中對」或「有一張 A」會漏掉哪一格。',null,ev)},
      {title:'再少八個人，BTN 反而多了十二組跟注全下的牌',paragraphs:[
        '從剩 160 人到 152 人，小盲跟注全下率從約 14% 縮到 8%。BTN 卻從 6.92% 回升到 7.84%。把兩次 169 格的跟注組數相減，只有三格改了，88 兩次都沒跟。',
        '增加最多的是 ATo。十二組裡原本只有四組多會跟注全下，最後十二組全部跟注全下。剩 160 人時，這手跟注和棄牌的 EV 只差 0.00048，剩 152 人卻差到 0.108。想看全下範圍變寬以後，具體哪一手開始值得跟注全下、投入 20bb，ATo 比 88 更明顯。',
      ],chart:chart('剩 160 人到 152 人，BTN 多跟注的組數',()=>entries(['ATo','KQs','AJo'],h=>{
        const weight=id=>comboWeight(h,nodes[id].hands[h],nodes[id].actions.findIndex(a=>a.code==='C'));
        return round(weight(button[4])-weight(button[3]));
      }),'把兩張範圍表相減，新增的十二組多全是兩張大牌，沒有一組口袋對。','call',' 組')},
    ],
    rule:'先分清自己還能不能把人趕走。跟注全下時，用單挑權益找有利對手，再用同一桌的跟注或棄牌 EV 確認邊界。',
    transfer:'如果 CO 上一次拿 55 推，你用 88 遇到最理想的對局，這次是不是也該跟？',
    resolution:'55 確實在這批推牌裡，但它只有六組。扣掉一手 88，CO 直接推的牌還有約 251 組。看到一次有利攤牌，不能直接把整個範圍都改成小對子。',
  },
  {
    id:'approach-shove-blind',title:'小盲跟注的籌碼門檻更低，拿 88 卻只有大盲每次都跟？',
    focus:'88',tags:[...tags,'BB','10bb','15bb','88','底池賠率'],
    approachStudy:'approach/far/SB-vs-CO-20-jam/152/88/call/160',
    pressurePreset:{track:'far',remaining:152,hero:6,villain:4},
    replayFrom:blind[4],nodeIds:[...blind,...big,button[4],co[4],sbSmall,vsSmall,back],
    holding:'8s8d',
    intro:'千人賽剩 152 人，40bb 的 CO 推到 20bb，BTN 棄牌。你在小盲有 10bb，拿 8♠️8🔷。還有一個 15bb 的大盲沒有動。輪到你要補多少？贏的時候，桌上這些籌碼都算你的嗎？',
    question:'這次如果把同一手 88 發給大盲，輪到他要補更多籌碼，怎麼反而更願意跟注？',
    feedback:'先把沒人能跟到的部分退回去，再算底池裡留下多少死錢。最後再比較，選擇跟注的人如果輸了，會損失多少繼續比賽的價值。',
    sections:[
      {title:'換一個座位，88 從全部棄牌變全部跟注',paragraphs:[
        '把同一次 CO 推 20bb 分成三次發牌。第一次 BTN 拿 88，兩盲還沒動。第二次 BTN 蓋牌，SB 才拿到 88。第三次 BTN、SB 都棄牌了，輪到 BB 拿 88，跟注就結束整手牌的行動。',
        '三次 CO 都有足夠籌碼讓你出局。BTN 放棄，SB 也只拿六組裡大約 0.11 組跟注全下，到了 BB 六組每次都跟注。這些比例都是自己拿到 88、真的輪到自己時才算。',
      ],chart:chart('同桌同一個 20bb 全下，88 在哪一席跟注？',()=>[
        ['BTN 20bb',rate(button[4],'C','88')],['SB 10bb',rate(blind[4],'C','88')],['BB 15bb',rate(big[4],'C','88')]
      ],'這是三個不同的分支。小盲一旦跟了，大盲要面對兩個人，不能再把圖裡的全部跟注套給他。','call')},
      {title:'大盲放的 1bb，誰可以把它算成死錢？',paragraphs:[
        '八家前注合計 1bb。假設只有 BTN 跟，兩盲都棄牌，跟 20bb 可以爭 42.5bb。換成只有小盲跟，CO 超過 10bb 的部分會退回，小盲已放的半個大盲算在自己的 10bb 裡，還要補 9.5bb。',
        '這時能爭的底池是兩家各 10bb、全桌前注 1bb，還有大盲放棄的 1bb，總共 22bb。9.5 除以 22，約 43.2%。若誤把桌面上 CO 的 20bb 全算進去，會算成 9.5 除以 32，連三成都不到。',
        '再換大盲。小盲已棄，死錢只剩前注 1bb 和小盲的 0.5bb。兩家各出 15bb，BB 再補 14bb 就能爭 31.5bb。大盲能確定自己單挑，小盲做決定時可還不知道大盲會不會加入。',
      ],chart:chart('各自單挑 CO，只計籌碼的打平權益',()=>[
        ['BTN',pct(20/(20+20+2.5))],['SB',pct(9.5/(10+10+2))],['BB',pct(14/(15+15+1.5))]
      ],'小盲確實有最低的單挑價格。大盲若加入，主池和邊池要重算，小盲也沒有資格贏大盲和 CO 多出的那一段。',null,'%',2)},
      {title:'只差八個人，兩盲承擔的風險換了順序',paragraphs:[
        '看剩 160 人這桌，SB 對 CO 的風險溢價和 BB 對 CO 很接近，甚至小盲還低一點。再少八個人，兩邊都上升，小盲卻升得更多。',
        '小盲的泡泡係數（BF）此時約 2.30，大盲約 2.08。這裡比較的是和 CO 打光有效籌碼時，輸掉籌碼造成的獎金 EV 損失，相對於贏到同額籌碼帶來的好處。小盲輸光的代價，相對於翻倍的好處更高。',
        '剩 152 人時，只算籌碼，小盲跟注的打平門檻比大盲低約 1.3%，風險溢價卻高約 2.2%。前者計入了盲注和前注，後者以兩家等額對押為基準。不能直接把兩個差距相減，拿來決定誰該跟。',
      ],chart:chart('只看對 CO，兩盲承擔的風險溢價',()=>[3,4].flatMap(i=>[
        [stages[i]+' SB',pressure(i,6,4)],[stages[i]+' BB',pressure(i,7,4)]
      ]),'風險溢價是由要跟注的人看向 CO。換成 CO 對短碼，方向就反了，不能拿來評估短碼出局的代價。',null,' 個百分點')},
      {title:'同樣補 9.5bb，88 的餘裕還剩多少？',paragraphs:[
        '回到小盲，這次只比較跟注全下和棄牌的 EV。純籌碼解拿 88 全部跟注，跟注的 EV 比棄牌高約 3.52bb。以下四個獎金解各自用同一節點的跟注減棄牌，正數才表示跟注比較有利。',
        '剩 250、180、160 人，這手每次都跟注，到 152 人才幾乎全部棄牌。最有意思的是最後這一段，88 對 CO 推牌的估計單挑權益從 62.1% 升到 64.5%，跟注的 EV 卻從正轉負。對方繼續放寬，還不足以讓小盲承擔最後這一步的出局風險。',
        '八家籌碼和價格都固定，賽場其他人的籌碼和獎金 EV 基準會變。圖裡看的是每次跟注或棄牌的方向，沒有把兩次數字直接相減，當成離泡沫更近造成的損失。',
      ],chart:chart('小盲的 88，跟注 CO 全下比棄牌多多少？',()=>blind.slice(1).map((id,i)=>[stages[i+1],diff(id,'88')]),
        '最後一站小盲跟注的 EV 比棄牌低約 0.018。大盲拿 88 仍多約 0.052，五個階段也都願意跟。這條界線特別依賴座位。',null,ev)},
      {title:'小盲要少跟注，從哪一格開始？',paragraphs:[
        '把 88 上下各挪一格。剩 152 人，77 跟注的 EV 比棄牌低約 0.22，99 則多約 0.22。兩邊都比 88 清楚得多。把三手一起記成「中對可以跟注全下」，或一起記成「泡沫期都要棄牌」，都會錯過真正的分界。',
        '還有一個例外。A9s 此時全部跟注，跟注全下的 EV 比棄牌高約 0.026。CO 推牌裡有 K9s、Q9s、J9s，拿 A♠️9♠️ 時，這三手各剩三組。對手配到 9，你的 A 踢腳能贏。88 和這三手打，只要對方配到任何一張都能反超。',
        '但 88 對小對子的優勢又遠大於 A9s。足以確認的是兩手靠不同的對局獲利，不能只憑幾手帶 9 的牌就解釋完獎金 EV 的排序。',
      ],chart:chart('剩 152 人，SB 跟注全下與棄牌的 EV 差',()=>entries(['77','88','99','A9s'],h=>diff(blind[4],h)),
        '99 和 77 分別提供兩端的參考。越靠近零，越有必要回到這桌實際的推牌組成和身後的籌碼。',null,ev)},
      {title:'對手只開 2bb，小盲的 88 可以主動推回去',paragraphs:[
        '換一個動作。CO 開池，BTN 棄牌，SB 一樣只剩 10bb。現在 88 都推回去，全下的 EV 比棄牌多約 0.30 GTOW EV。先看 BB，面對小盲推，他的 88 會棄牌，99 才拿去全下 15bb。',
        '沿著 BB 棄牌的分支走，CO 也有近七成會放棄開進來的 2bb。真碰到 CO 跟，還有一部分是我們很想看到的牌。像 77，翻牌前六組都開池，面對這次全下也六組每次都跟注。',
        '這才是主動推的兩層好處。CO 有機會放棄已經投入的錢，也有一部分更小的口袋對會跟著打光。原本面對 20bb 直接推，這兩件事都不會發生在同一手 77 身上。',
      ],chart:chart('CO 只開 2bb、BTN 棄牌，沿後續決策逐步看',()=>[
        ['SB 拿 88 推',rate(sbSmall,'R10','88')],['BB 棄牌',rate(vsSmall,'F')],
        ['BB 蓋後 CO 棄',rate(back,'F')],['CO 拿 77 跟',rate(back,'C','77')]
      ],'大盲與 CO 的棄牌率各自從完整的抵達範圍計算，沒有指定小盲拿到 88。最後一列只看 CO 的 77。',['jam','fold','fold','call'])},
    ],
    rule:'短碼的單挑價格低，不保證能多跟注。先扣掉超出有效籌碼的錢，再檢查誰能讓你出局，身後還有誰能進來。',
    transfer:'大盲只有 15bb，面對同一個 CO 推 20bb，也該像小盲一樣只算 10bb 嗎？',
    resolution:'小盲已蓋，大盲能和 CO 打滿 15bb。要退的是多出的 5bb。若改成小盲已經跟了，前 10bb 會有三家爭，另外 5bb 則是 CO 和大盲各出一份，兩家另爭。',
  },
  {
    id:'approach-shove-source',title:'小盲只有 10bb，拿 88 面對 15bb 和 20bb 全下都要再跟 9.5bb',
    focus:'88',tags:[...tags,'10bb','15bb','88','A8s','A9o'],
    approachStudy:'approach/far/SB-vs-BTN-15-jam/152/88/call/chip',
    pressurePreset:{track:'far',remaining:152,hero:6,villain:5},
    nodeIds:[calls[1],heads[1],blind[4],button[4],co[4],blind[0],'fu-8026-BTN-R15-SB',
      't9524-BTN','fu-9524-BTN-R14.9-SB','fu-9524-BTN-R15-SB'],
    holding:'8s8d',
    intro:'千人賽剩 152 人，這次 CO 棄牌，BTN 用 20bb 裡面的 15bb 直接推。你在 SB 有 10bb，拿 8♠️8🔷。身後還是那個 15bb 的大盲。解裡小盲有九成多會跟注。',
    question:'如果改成 CO 先推 20bb，BTN 蓋，小盲的 88 幾乎都棄。難道真的是前面多推了 5bb，害我們跟不了嗎？',
    feedback:'把超過小盲能贏的部分退回去。兩次都只補 9.5bb，兩個對手都能淘汰小盲，大盲也都還沒動。排除這幾個差別，就能把注意力放回全下範圍裡，哪些手牌真正影響到 88。',
    sections:[
      {title:'BTN 少推 5bb，小盲仍要補 9.5bb',paragraphs:[
        'BTN 身後最深的是 BB 的 15bb，CO 身後最深的是 BTN 的 20bb。雖然一個推到 15bb、一個推到 20bb，對上 10bb 的小盲，單挑都只能打滿 10bb。',
        '若大盲放棄，兩種情況都有推牌者的 10bb、你的 10bb、大盲的 1bb 和前注 1bb。補 9.5bb 爭 22bb，單看籌碼約需要 43.2% 權益。只看籌碼的解，88 兩邊都跟。',
        '剩 152 人，小盲對 CO 和 BTN 的風險溢價也都在 19.7% 左右。即使小盲跟贏，兩位開池方都還有籌碼，兩邊都沒有能淘汰對手的好處。可是從 CO 推換成 BTN 推，小盲拿 88 的跟注率從 1.91% 升到 93.22%，相差超過 90%。',
      ],chart:chart('兩種開池全下，小盲拿 88 跟注全下的比例',()=>[
        ['純籌碼 對 CO',rate(blind[0],'C','88')],['純籌碼 對 BTN',rate('fu-8026-BTN-R15-SB','C','88')],
        ['152 人 對 CO',rate(calls[0],'C','88')],['152 人 對 BTN',rate(calls[1],'C','88')]
      ],'跟注成本一樣，輸了會出局的人也一樣。接著要比較各位置會拿哪些牌 open jam。','call','%',2)},
      {title:'兩張都比 8 大的牌變多了，占比卻下降',paragraphs:[
        '剩 152 人，CO 從全部手牌約推兩成，BTN 約推三成六。先扣掉 8♠️8🔷，再把每種牌剩餘的組數乘上原本的推牌率。CO 約有 251 組，BTN 約有 449 組。',
        '先把口袋對放一邊。KQ、JT 這些兩張都比 8 大的牌，CO 約推 88 組，BTN 約推 128 組。BTN 這批牌明明比較多，為什麼對上他的全下，反而比較不容易遇到兩張高牌？',
        '因為其他牌加得更多。像 K6o，CO 只有約 0.4% 會推，BTN 卻幾乎整手推。把 K2o 到 K7o 合起來，CO 只有約 0.05 組，BTN 有將近 35 組。它們只有一張 K 能靠配對直接超過 88。',
      ],chart:chart('固定 88，各占對方整個全下範圍多少？',()=>[
        ...openers(i=>source(i,'88',twoHigh).share).map(([p,x])=>[p+' 兩張高牌',x]),
        ...openers(i=>source(i,'88',oneHigh).share).map(([p,x])=>[p+' 一張高牌',x])
      ],'每列都除以該位置全部推牌的組數，包含未畫出的口袋對和兩張都不超過 8 的牌。圖裡的高牌專指點數比 8 大。','jam','%',2)},
      {title:'遇到 K6 和 KT，差的是哪幾張牌？',paragraphs:[
        '同樣翻出一對 K，這兩手都能反超 88。但只配到另一張就不一樣了。翻牌 T☘️7🔷2❤️，K♠️T🔷 已經領先，K♠️6🔷 還落後。就算翻出 6，K6 通常還要再得到幫助。',
        '把 CO 的推牌分四群。沒有成對的牌，依兩張、一張或零張比 8 大來分。口袋對另算，在這桌 CO 直接推的都是小於 88 的對子。把各群裡每手實際會推的組數當權重，估計 88 單挑會贏多少。',
        '每對手牌採 25 萬次模擬，平手分一半。算出來，從兩張高牌換成一張，88 平均多了將近 15%。回頭看上一張圖，就知道為什麼 BTN 多出來的那批一高一低值得單獨挑出來。',
      ],chart:chart('只看 CO 推牌，88 對各群的估計權益',()=>[
        ['兩張高牌',source(0,'88',twoHigh).equity],['一張高牌',source(0,'88',oneHigh).equity],
        ['都不超過 8',source(0,'88',low).equity],['口袋對',source(0,'88',h=>h.length===2).equity]
      ],'兩張都不超過 8 的牌還可能靠順子、同花或兩對追過去。分類是在找權益有落差的對局，沒有把任何一群直接算成穩贏。')},
      {title:'把四群放回去，整體權益只差一點多',paragraphs:[
        '對兩張高牌和一張高牌，權益可以差到 15%。可是只有一部分組合真的從前一群換到後一群。把兩位開池方各自的全部推牌都算進去，88 從約 64.5% 提高到約 66%。',
        '換成 A8s，對 BTN 也比對 CO 多 1% 以上。它很喜歡看到 BTN 的 K6o，兩張都比自己的 A 小。遇到一手小對子，A8s 卻往往還要追牌，沒有 88 那麼大的優勢。',
        '這裡換一個位置，後面的發牌也跟著變。CO 推時，BTN 已經棄牌了。BTN 推時，棄牌的是 CO。試算只扣小盲手上的兩張，沒有替其他人猜底牌，也沒把大盲加入的結果算進單挑。',
      ],chart:chart('小盲對兩個位置完整推牌的估計單挑權益',()=>['88','A8s'].flatMap(h=>
        openers(i=>source(i,h).equity).map(([p,x])=>[h+' 對 '+p,x])),
        '整體權益提高的方向和跟注增加一致。這是用原來兩套範圍比較，沒有證明只要多 1% 就一定能跟。')},
      {title:'頻率翻過來，真正差了多少錢？',paragraphs:[
        '回到小盲實際跟注全下的 EV。88 面對 CO 時，跟注的 EV 比棄牌低約 0.018。換成面對 BTN，跟注的 EV 比棄牌高約 0.002。跟注率從接近零變成九成多，後者的兩個選項其實接近打平，微小的排序還可能受求解收斂影響。',
        '比較適合一起練的是 A8s。面對 CO 它棄牌，面對 BTN 它跟，兩邊的得失差距都比 88 大。想檢查自己有沒有忽略開池位置的差異，先翻這一格，會比追求 88 恰好混到幾成更有幫助。',
      ],chart:chart('剩 152 人，SB 跟注全下比蓋牌多多少？',()=>['88','A8s'].flatMap(h=>
        openers(i=>diff(calls[i],h)).map(([p,x])=>[h+' 對 '+p,x])),
        '數字是各自跟注全下相對於棄牌的獎金 EV 差。兩個位置對小盲的有效籌碼一樣，面對的底牌分布不同。',null,ev)},
      {title:'同花 A8 能跟注全下，換不同花 A9 呢？',paragraphs:[
        'BTN 推了很多較弱的 K，A9 踢腳又比較大，看起來可以再把跟注範圍放寬一格。先把同花拿掉試試看，A9o 對這整批推牌的估計單挑權益約 60.9%，反而比 A8s 的 61.7% 低。A9s 則回到 63% 左右。',
        '檢查原解，A9o 跟注的 EV 比棄牌低 0.0056，只有約 0.4% 跟。雖然這手也接近打平，至少能提醒我們，不能用「有 A、踢腳比 8 大」直接判定所有不同花 A9 都能跟。',
        '同樣要付 9.5bb，還是得看 BTN 選哪個尺寸。剩 180 人時，小盲拿 88 面對 14.9bb 和 15bb 都會跟。KTs 分別跟約 52% 和 69%，但跟注相對棄牌的 EV 卻從多約 0.017 變成少約 0.028 GTOW EV。兩種尺寸留給 BB 的選擇不同，BTN 分配的牌也會變，別從跟注頻率推算獲利。'
      ],chart:chart('面對 BTN 推 15bb，SB 三手 A 的跟注和棄牌的 EV 差',()=>entries(['A8s','A9o','A9s'],h=>diff(calls[1],h)),
        '先把 A9o 和 A9s 分開，再拿 A8s 做比較。踢腳少一級，還有可能靠同花機會把差距補回來。',null,ev)},
    ],
    rule:'兩種全下對自己同價時，拿口袋對先數兩張高牌的占比，拿 A high 再看踢腳和同花能不能補回差距。',
    transfer:'如果在更早的賽段看到 BTN 加到 14.9bb，要直接併進這裡的 15bb 推牌嗎？',
    resolution:'剩 180 人那桌，BTN 確實同時有這兩種尺寸。大盲有 15bb，加到 14.9bb 還沒把他打滿。小盲的 88 面對兩個尺寸每次都跟注，KTs 卻分別約有 52% 和 69%。小盲的價格一樣，BTN 分到兩個尺寸的牌卻不同。尤其面對 15bb 時，KTs 雖然較常跟注，跟注 EV 反而略低於棄牌。兩邊要分開查，別只看頻率。',
  },
];
