import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {turnChange} from '../../turn-change.js';
import {answers} from './turn-responses.js';

const pct=x=>+(100*x).toFixed(2);
const check=id=>nodes[id].actions.findIndex(a=>a.code==='X');
const bet=(id,combo)=>pct(1-suitDecision(id,combo).freq[check(id)]);
const full=id=>pct(1-nodes[id].actions[check(id)].freq);
const seat=(id,acting)=>jointDeal(id).find(s=>(s.pos===nodes[id].actor)===acting);
const equity=(id,combo)=>pct(seat(id,true).rows.find(r=>r.combo===combo).equity);
const size=(id,combo,code)=>pct(suitDecision(id,combo).freq[nodes[id].actions.findIndex(a=>a.code===code)]);
const gap=(id,combo,code)=>{
  const {ev}=suitDecision(id,combo);
  return +(ev[nodes[id].actions.findIndex(a=>a.code===code)]-ev[check(id)]).toFixed(4);
};

// A specific hand in the article fixes two cards. Its opponent's conditional
// range uses reach alone, not the marginal against all of our other hands.
function share(id,combo,accept){
  const legal=legalReplies(combo,seat(id,false).rows);
  let total=0,hits=0;
  for(const r of legal){
    total+=r.reach;
    if(accept(r.combo,madeCategory(nodes[id].board,r.combo)))hits+=r.reach;
  }
  return pct(hits/total);
}

const low='c30-BTN-7d6c5c-vs-R1p9-C-2h-X',nine='c30-BTN-7d6c5c-vs-R1p9-C-9c-X';
const free='hj-Ad6s2h-X-X-9c-X',called='hj-Ad6s2h-X-vs-R1p35-C-9c-X';
const raised='xr-2h-X',both='xx-2h-X';
const blind='limp-Ad6s2h-X-X-9c',barrel='limp-Ad6s2h-vs-R1-C-9c';
const small=nine+'-vs-R3p15',probe=free+'-vs-R1p35',big=called+'-vs-R7p8';
const stab=raised+'-vs-R4',over=both+'-vs-R7p1',polar=barrel+'-vs-R7p5';

function scene(nodeIds,combo,...tags){
  return {nodeIds,spectrum:nodeIds[0],turnAgainst:nodeIds[1],focus:handClass(combo),
    tags:['Chip EV','30bb','轉牌','下注頻率',...tags]};
}
function holding(a,b,labels,combo,insight){
  const row=(id,i)=>[labels[i]+' 權益',equity(id,combo)];
  return chart(boardText(combo)+'，攤牌權益與下注頻率分開看',()=>[
    row(a,0),row(b,1),[labels[0]+' 下注',bet(a,combo)],[labels[1]+' 下注',bet(b,combo)]
  ],insight,[null,null,'raise','raise']);
}
function split(a,b,actor,insight){
  return chart(actor+' 下注頻率變化，先固定同一手牌的比重',()=>{
    const {a:x,b:y,increase,decrease}=turnChange(a,b);
    return [
      ['同手多打',pct(increase)],['同手少打',-pct(decrease)],
      ['同手淨變化',pct(increase-decrease)],['剩餘比重的影響',pct(y.excess-x.excess)]
    ];
  },insight,['raise','call',null,null],' 個百分點');
}
function facing(id,combo,caption,insight){
  return chart(caption,()=>{
    const {fold,call,raise}=replyEquity(id,combo);
    return [['棄牌',pct(fold.share)],['跟注',pct(call.share)],['加注',pct(raise.share)]];
  },insight,['fold','call','raise']);
}

// Each chart conditions on a single action by the defender. Keep the thin
// replies and normalize before selecting the subsets shown in the lesson.
function replyGroups(id,hero,action,groups){
  const {board,actions}=nodes[id],i=actions.findIndex(a=>a.code===action);
  const masses=groups.map(()=>0);
  let total=0;
  for(const {combo,reach,freq} of answers(id,hero)){
    const w=reach*freq[i];
    if(!w)continue;
    total+=w;
    const category=madeCategory(board,combo);
    for(const [j,[,accept]] of groups.entries())if(accept(combo,category))masses[j]+=w;
  }
  return groups.map(([label],j)=>[label,pct(masses[j]/total)]);
}

export const branchTurnMovement=[

  {
    id:'branch-turn-movement-flush',title:'8♠️5♠️ 轉牌成順，反而從全打變成全過？',
    aim:'分開看同一手牌改了多少、不同手牌的改變又抵銷了多少。',
    ...scene([low,nine,small],'8s5s','BTN','BB','SRP','765','領打','順子','同花'),
    intro:'8 人桌 30bb，只看籌碼 EV。BTN 開到 2.1bb，大盲跟注。翻牌 7🔷6☘️5☘️，大盲先打 1.9bb，BTN 跟。底池 9.5bb，兩家都剩 26bb。轉牌大盲過牌，輪到你。',
    question:'假如你拿的是 8♠️5♠️，翻牌有一對加雙頭順。轉牌發 2❤️ 和 9☘️，哪一張你比較想拿來下注？',
    feedback:'出 2❤️ 幾乎沒改善，BTN 卻全打。換 9☘️ 已經成順，反而全過。但把 BTN 所有的牌攤開看，9☘️ 上的下注頻率還比較高。這兩個觀察怎麼會同時成立？',
    sections:[
      {title:'先看總量，兩張轉牌都接近一半',paragraphs:[
        '只看 46% 跟 48%，很容易把兩張牌歸在同一組。反正在大盲過牌後，我們都大約拿一半的牌下注。',
        '再把價格拆開。2❤️ 上最常拿出來的是 7.9bb，到了 9☘️，這個價格只剩不到 1%。小到 3.15bb 的下注反而明顯增加。這兩個範圍打算收費的對象，很可能已經換了。',
        '先固定你手上的兩張牌。兩邊都先跟過 1.9bb，再遇到一次過牌。要找的是這一次過牌以後，大盲還留下了什麼。'
      ],chart:chart('同一個 9.5bb 底池，BTN 下注多少？',()=>[
        ['2❤️ 下注',full(low)],['9☘️ 下注',full(nine)],...[low,nine].map((id,i)=>[
          (i?'9☘️':'2❤️')+' 打 7.9bb',pct(nodes[id].actions.find(a=>a.code==='R7.9').freq)
        ])
      ],'後兩列也用全部 BTN 手牌當分母。打 7.9bb 的牌已經算在前兩列裡。','raise')},
      {title:'拿著 8♠️5♠️，先數大盲有哪些牌可能跟注',followCombo:'8s5s',paragraphs:[
        '轉 2❤️，8♠️5♠️ 的一對 5 變成第三對，還是壓不過一對 6 或一對 7。碰上兩張高牌，現在多半領先，卻常得躲掉河牌的一張高牌。碰上只有一對 7，大部分的 4 和 9 都能幫你反超。下注可以同時讓高牌放棄一些勝率，保留被好牌跟注後反超的機會。',
        '轉 9☘️，8♠️5♠️ 的權益的確上升了。但大盲拿任何一張 8 也有順子，拿 T8 能做更大的順子，兩張梅花更是已經成花。這些牌願意放錢進來，你卻未必能多分到底池。',
        '大盲拿 K🔷Q🔷，翻牌還有後門同花，兩張轉牌都讓它落空。轉 2❤️，河牌還有三張 K 和三張 Q 能反超你。轉 9☘️，他一張也贏不了，只能等剩下三張 8 平分。你若能讓他棄牌，前一手保住的權益就多得多。'
      ],chart:holding(low,nine,['2❤️','9☘️'],'8s5s','勝率高了約 8%，下注頻率卻往另一邊走。想知道哪個動作更好，得把過牌也放進來比。')},
      {title:'成順之後，過牌到底值多少？',paragraphs:[
        '把 8♠️5♠️ 從牌堆拿掉，重算大盲過牌到這裡的範圍。2❤️ 上約 68% 還只是高牌，9☘️ 上卻只剩約 17%。第二種情況，光是順子以上就占四分之一。',
        '所以 9☘️ 的關鍵是有多少比順子差的牌會繼續跟注。讓一手本來幾乎不可能贏你的牌棄牌，對你沒什麼幫助。保留它，河牌還有機會跟注一次詐唬。',
        '回去核對 EV。2❤️ 上打 7.9bb 比過牌多約 0.220bb。9☘️ 上就算只打 1.9bb，也比過牌少約 0.029bb。這個差距小得多，實戰上最值得調整的是別把原本保護一對的大尺寸直接拿來打順子。'
      ],chart:chart('固定 8♠️5♠️，大盲過牌後的範圍',()=>[
        ...[low,nine].map((id,i)=>[(i?'9☘️':'2❤️')+' 高牌',share(id,'8s5s',(_,v)=>v===0)]),
        ...[low,nine].map((id,i)=>[(i?'9☘️':'2❤️')+' 順子以上',share(id,'8s5s',(_,v)=>v>=4)])
      ],'這裡只數大盲過牌的範圍。還看不到他面對 7.9bb 和 1.9bb 各會拿什麼牌跟。稍後改看 9☘️ 上的 3.15bb，就能沿著這個價格查到他的回應。')},
      {title:'既然這手不打了，多出來的下注是哪裡來的？',paragraphs:[
        '把兩張牌換成 A☘️2☘️。2❤️ 補到底對加最大同花聽牌。過牌可以實現河牌成花的機會，還能留下原本就在後面的高牌。這手只有 0.5% 下注。',
        '轉 9☘️，現在你有 A high 同花。剛剛讓 8♠️5♠️ 很難跟注的一群順子，正好是這手牌想找的對象。它改成全打，而且接近九成都選 3.15bb。',
        '同樣是從聽牌變成牌，差別在成牌後對方願意繼續的部分，有多少還輸給你。拿了 A☘️ 和 2☘️ 也別漏掉 8☘️7☘️ 的同花順。'
      ],chart:chart('成順和成花，下注意願往兩個方向走',()=>[
        ['2❤️ A☘️2☘️',bet(low,'Ac2c')],['9☘️ A☘️2☘️',bet(nine,'Ac2c')],
        ['2❤️ 8♠️5♠️',bet(low,'8s5s')],['9☘️ 8♠️5♠️',bet(nine,'8s5s')]
      ],'兩手在兩張轉牌都有到達，也都有完整的行動分配。把花色固定，才看得出同一手牌的改變。','raise'),
        riverStudy:{board:nodes[nine].board,seats:['BTN','BB'],hands:[['8s5s','Ac2c'],['4d3d','8h7s','8c7c']],initial:'8c'}},
      {title:'把所有牌都這樣比一次',paragraphs:[
        '先在兩張轉牌各自把整個下注方範圍算成 100%。8♠️5♠️ 分別占 0.259% 和 0.270%，所以兩邊都先取 0.259% 來比。從全打換成全過，光這一手就讓整體下注頻率往下約 0.259%。',
        '每一組花色都取較小的那份，可以對上 95.73% 的範圍。把多打和少打分開加總，一邊增加約 27%，另一邊減少約 24%。互相抵銷後，只剩下約 2.84%。',
        '再補上兩邊比重不同的部分，下注頻率的差距縮到 2.33%。被轉牌擋住的牌只會出現在其中一邊。兩邊各有 99.99% 以上的範圍能查到逐手策略。少數太罕見、查不到策略的組合就留白。'
      ],chart:split(low,nine,'BTN','第三列已經加總前兩列。把第三列和第四列相加，才是逐手資料能解釋的變化。各列分別四捨五入。')},
      {title:'同樣是順子，哪些還能再跟一街？',paragraphs:[
        '先把 9☘️ 上的 A☘️2☘️ 拿去打 3.15bb。只看大盲跟注的牌，按每組底牌到達這裡的比例乘上跟注率。每一百次跟注，大約三十四次有順子。裡面約七次是拿 43 做成小順，其餘是帶 8 的順子。',
        '挑 4🔷3🔷 和 8❤️7♠️ 來看。大盲拿這兩手都幾乎一定跟，A☘️2☘️ 也都能拿下全部 44 張河牌。把 BTN 換成 8♠️5♠️，遇到 43 還能獨贏四十一張，遇到 87 卻四十四張都平分。',
        '再只換 87 的花色。8☘️7☘️ 已經是同花順，A high 同花一張都贏不了。這手也幾乎每次都跟注，但在全部跟注的牌裡不到 1%。看到例外之後，要記得把它放回實際會出現的比例。',
      ],chart:chart('A☘️2☘️ 打 3.15bb，大盲跟注裡的四類牌',()=>replyGroups(small,'Ac2c','C',[
        ['一對',(_,m)=>m===1],['43 小順',(c,m)=>m===4&&!c.includes('8')],
        ['帶 8 的順子',(c,m)=>m===4&&c.includes('8')],['同花順',(_,m)=>m===8]
      ]),'只列出這次想比較的幾群牌。大盲看到的是 BTN 所有打小注的牌，沒有看見我們手裡的 A high 同花。','call')},
      {title:'拿 A high 同花下注，哪些牌真的會跟注',paragraphs:[
        '9☘️ 上，BTN 真的拿 A☘️2☘️ 打 3.15bb。把這兩張牌扣掉，再沿著大盲的實際回應加總。大盲約 56% 跟注，還有約 13% 加注。',
        '被跟以後，BTN 對這批牌還有 97.77% 的攤牌權益。被加注也有 98.62%。這個價格讓很多較弱的牌跟注，BTN 甚至希望有一部分牌加回來。',
        '如果換成 8♠️5♠️，兩家可能同時拿到的牌已經不同，而且這手在原解根本沒選 3.15bb。剛才的跟注率不能直接套過來。'
      ],chart:facing(small,'Ac2c','9☘️，A☘️2☘️ 打 3.15bb 後，BB 怎麼回？','這次才是對下注的真實回應。固定下注者的花色後，按每一手能同時拿到的機會加權。')}
    ],
    rule:'整體下注頻率接近時，先挑一手需要保護的牌，再挑一手想向弱牌收費的牌。比較對手原本會棄掉的牌，換了行動線後哪些願意跟注或加注。',
    transfer:'如果大盲在 9☘️ 遇到小注，拿一對 7 也常跟，哪一手最值得重新檢查？',
    resolution:'先查 8♠️5♠️。多了會跟注的一對，可能讓小注有薄價值。還要扣掉被同花加注的代價，再和過牌留到河牌比較。A high 同花原本就能向較弱的牌收費，這項改變比較可能翻轉順子的選擇。'
  },

  {
    id:'branch-turn-movement-sevens',title:'77 從九成下注變成九成過牌，為什麼整體反而多打了？',
    aim:'從每手牌走到轉牌的比例，分辨策略變化與範圍組成的變化。',
    ...scene([free,called,probe,big],'7s7h','HJ','BTN','SRP','A62','中對子','極化'),
    holding:'7s7h',
    intro:'30bb，HJ 開到 2.1bb，BTN 拿 7♠️7❤️ 平跟，盲位都棄牌。翻牌 A🔷6♠️2❤️，HJ 過牌。假設你過牌，轉牌 9☘️，HJ 再過一次。底池 6.7bb。',
    question:'如果翻牌你有先打 1.35bb，被 HJ 跟注，現在同一張 9☘️、同樣過牌到你，這對 7 還能再下價值注嗎？',
    feedback:'翻牌雙過，轉牌 77 很想下注。翻牌打過一槍，現在卻很想過牌。這個變化還看得到一個有趣的現象。把同一手牌放在一起比，整體是往少打的方向走，但打過一槍的 BTN，轉牌下注頻率反而比較高。',
    sections:[
      {title:'先確認兩邊拿什麼價格下注',paragraphs:[
        '假設你只拿到兩個數字。翻牌雙過，BTN 在這張 9☘️ 下注 42.29%。翻牌打 1.35bb 被跟注，BTN 下注 43.66%。',
        '先把下注尺寸攤開看。雙過以後的 6.7bb，BTN 最常打 1.35bb 和 2.2bb。打過一槍以後的 9.4bb，主力變成 7.8bb，一次要收八成多的底池。',
        '對手願意跟注五分之一池，和願意跟注 80% 底池的牌會差不少。先挑一手有攤牌價值、又怕被反超的中對子，看它怎麼選。'
      ],chart:chart('A🔷6♠️2❤️9☘️，BTN 一共打多少，又有多少打 80% 底池？',()=>[
        ['雙過後下注',full(free)],['打過後下注',full(called)],
        ['雙過後打 5.55',pct(nodes[free].actions.find(a=>a.code==='R5.55').freq)],
        ['打過後打 7.8',pct(nodes[called].actions.find(a=>a.code==='R7.8').freq)]
      ],'5.55bb 和 7.8bb 分別約為當下底池的 83%。換算成相同比例，比較不會把底池變大誤認成策略變大。','raise')},
      {title:'拿 7♠️7❤️，哪一邊的過牌範圍比較弱？',followCombo:'7s7h',paragraphs:[
        '雙過這邊，HJ 可能拿 KQ、KJ 這類高牌連過兩次。你有一對 7，贏它們，卻不希望每一張河牌都免費發。打小注還有機會讓 6x、小對子和部分高牌跟注。',
        '第二種情況，HJ 翻牌已經跟了 1.35bb。這一次過到你面前，會有多少 A 留在裡面？扣掉 7♠️7❤️ 以後，HJ 帶 A 的比例從 15.39% 升到 27.58%，只剩高牌的比例從 50.65% 掉到 35.12%。',
        '你想打掉的兩張高牌少了，連一注都不怕的 A 反而變多。77 的權益跟著從接近 58% 掉到約 46%。如果想拿 77 打到 7.8bb，還得另外解釋，哪些比你差的牌會願意出這麼多。'
      ],chart:holding(free,called,['雙過','打過'],'7s7h','雙過後約 36% 打 1.35bb，57% 打 2.2bb。打過後剩下的少量下注，幾乎全集中在 1.9bb。'),
        riverStudy:{board:nodes[free].board,seats:['BTN','HJ'],hands:[['7s7h','Tc8c'],['4s4h','KdKc','KcJd']],initial:'7c'}},
      {title:'把 77 換成 T☘️8☘️，反過來看這筆大注',paragraphs:[
        '9☘️ 讓 T☘️8☘️ 多了一個卡順聽牌。河牌來 7，能用 6、7、8、9、T 做成最大的順子。現在只有 T high，免費看河牌有價值，能直接打掉較好的高牌也很有價值。',
        '翻牌打過以後，這手選 7.8bb 的頻率有 83.5%。實際打出去，HJ 有 48.41% 棄牌。只看他棄牌的那一群，T☘️8☘️ 假如直接攤牌，權益只有 21.51%。這一注真的能讓不少領先的牌放掉。',
        '只要對方跟注，T☘️8☘️ 卻只剩 11.06% 權益。用 A、兩對、暗三條向較弱的牌收費，搭配這種有機會補到強牌的詐唬，兩邊都能接受較大的下注。77 會比較喜歡把這一街省下來。'
      ],chart:chart('兩手牌出手方向相反，特別看 7.8bb 的來源',()=>[
        ['雙過 T☘️8☘️ 下注',bet(free,'Tc8c')],['打過 T☘️8☘️ 下注',bet(called,'Tc8c')],
        ['打過 T☘️8☘️ 打 7.8',size(called,'Tc8c','R7.8')],['打過 7♠️7❤️ 打 7.8',size(called,'7s7h','R7.8')]
      ],'7.8bb 相對過牌只多約 0.005bb。近似打平的尺寸間可能有收斂誤差，注意力放在 T high 能讓哪些更好的牌棄牌。','raise')},
      {title:'同樣一手 77，在兩份範圍裡占多少？',paragraphs:[
        '到這裡還沒解決開頭的疑問。先把雙過後的 BTN 範圍當成 100%，7♠️7❤️ 占 0.412%。在另一份範圍裡，同一手占 0.574%。想單獨看它的打法改變，先給兩邊一樣多的比重。',
        '取兩邊都有的 0.412%，下注頻率從 93.1% 變成 5.2%，這一手會拉低 BTN 整體約 0.36%。另一邊多出來的 0.162% 留到下一步，按它自己 5.2% 的下注頻率算。',
        '把每一組花色都配起來，總共有 68.13% 的比重可以固定。這些牌光靠改變打法，讓總下注頻率下降約 11%。剩下那一段，翻牌打過的範圍卻貢獻了更多下注，足以把方向翻過來。'
      ],chart:split(free,called,'BTN','第三列是前兩列的淨額。第四列把各手多出的比重乘上各自下注頻率，再比較兩邊。兩者加起來約增加 1.37%。未能逐手分解的比重低於 0.01%。')},
      {title:'為什麼不能只算詐唬要成功幾次？',paragraphs:[
        '底池 9.4bb，押 7.8bb。假設被跟就輸光這一注，又沒有過牌的收益，至少要讓對手棄牌 7.8 ÷ 17.2，約 45.35%。剛才對手實際棄牌 48.41%，這樣就可以判斷 T☘️8☘️ 一定要打嗎？',
        '先算一個河牌不再下注的版本。這個價格下，對手的回應只有跟或棄牌。對手棄牌時拿 9.4bb，對手跟時從 25bb 的底池分到 11.06%，扣掉這次投入的 7.8bb。兩個結果加權，約值 1.95bb。直接過到攤牌則約值 1.52bb。',
        '真的讓兩家在河牌繼續玩，現在過牌的 EV 卻有 2.44bb，打 7.8bb 也約 2.45bb。把最後一街拿回來，兩者幾乎打平了。前面那個簡單門檻漏掉的，正是你有位置、還能根據最後一張牌決定怎麼打的價值。'
      ],chart:chart('T☘️8☘️ 的兩個動作，把河牌留給雙方以後',()=>{
        const {fold,call,raise}=replyEquity(big,'Tc8c'),d=suitDecision(called,'Tc8c');
        if(raise.share)throw Error('Expected the reviewed call/fold response');
        const pot=nodes[called].pot,price=nodes[big].pot-pot;
        const e=seat(called,true).rows.find(r=>r.combo==='Tc8c').equity;
        return [['過到攤牌',+(pot*e).toFixed(3)],['下注後攤牌',+(fold.share*pot+call.share*((pot+price*2)*call.equity-price)).toFixed(3)],
          ['原解過牌',+d.ev[check(called)].toFixed(3)],['原解打 7.8',+d.ev[nodes[called].actions.findIndex(a=>a.code==='R7.8')].toFixed(3)]];
      },'前兩列固定轉牌的跟棄反應，假設河牌都過。後兩列取原解的動作 EV。兩種算法的差距不能直接當成某一次河牌詐唬的收益。',['call','raise','call','raise'],'bb')},
      {title:'回到翻牌雙過，1.35bb 能跟進來哪些口袋對？',paragraphs:[
        '拿 7♠️7❤️ 打 1.35bb，把 HJ 的跟注當成 100%。口袋對裡，比 77 小、河牌還要追的 33 到 55 約占 12%。已經領先的 88、TT 到 KK 加起來卻接近 20%。中暗三條的 66 和 99 另外算。',
        '4♠️4❤️ 和 K🔷K☘️ 都有超過 99% 跟注。對第一手，77 贏四十二張，對第二手只贏兩張。兩手都跟了同一筆下注，77 對 44 大幅領先，對 KK 卻幾乎沒有勝算。',
        '再看 HJ 的 K☘️J🔷。這手也有約 98% 跟注，卻只剩六張 K 或 J 能反超。只看有多少小對子願意跟注，會漏掉另一批跟得進來的高牌。',
      ],chart:chart('7♠️7❤️ 打小注，HJ 跟注裡的高牌和口袋對',()=>replyGroups(probe,'7s7h','C',[
        ['高牌',(_,m)=>m===0],['33 至 55',(c,m)=>m===1&&c[0]===c[2]&&'345'.includes(c[0])],
        ['77',c=>c[0]==='7'&&c[2]==='7'],['88、TT 至 KK',(c,m)=>m===1&&c[0]===c[2]&&'8TJQK'.includes(c[0])]
      ]),'每一列都除以全部跟注的牌。只看這幾列還沒算進 A、9 和 6 等配到公共牌的對子。','call')},
      {title:'最後驗一下那一注小的，77 靠什麼賺？',paragraphs:[
        '回到翻牌雙過這條路。拿著 7♠️7❤️ 打 1.35bb，HJ 約 29% 會棄牌、60% 跟注，另外約 11% 加注。',
        '對上 HJ 會棄掉的牌，77 有 87.74% 攤牌權益。換句話說，這一注讓那些牌放棄了原本還能分到的 12.26%。碰到 HJ 跟注，77 的權益反而只剩 46.99%。解釋這一注，除了薄價值，也要算進保護的好處。',
        '這也解釋了為什麼 77 有時會過。打 1.35bb 和過牌只差約 0.006bb。即使下注頻率很高，也不能推論過牌會犯很大的錯。'
      ],chart:facing(probe,'7s7h','雙過後，7♠️7❤️ 打 1.35bb，HJ 怎麼回？','這是小注的對手回應。上一張圖用的是翻牌先打過、轉牌再打 7.8bb 的另一份範圍。')}
    ],
    rule:'兩條路的下注頻率接近、尺寸卻差很多，挑一手口袋對和一手帶聽牌的高牌，分別問自己兩個問題。哪些較弱的牌願意跟注？哪些會棄掉的牌原本還能靠河牌反超？',
    transfer:'假如 HJ 連翻牌五分之一池也很常拿高牌棄掉，轉牌想怎麼調整 77？',
    resolution:'被跟的那條路裡，高牌可能更少，77 再打能保護到的部分也會縮小。先看 HJ 留下多少小對和 6x 願意再跟一街，再決定小注有沒有理由保留。'
  },

  {
    id:'branch-turn-movement-raise',title:'跟過翻牌的加注，為什麼輪到 K6 過牌、T9 下注？',
    aim:'同時看強牌的密度和剩餘碼量，找出中對少打、T high 多打的理由。',
    ...scene([raised,both,stab,over],'Ks6s','BTN','BB','SRP','765','過牌加注','底池比'),
    focusByNode:{[stab]:'43o',[over]:'43o'},
    holding:'Ks6s',
    intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 7🔷6☘️5☘️，大盲過牌。你拿 K♠️6♠️ 打了 1.9bb，被加到 7.1bb，跟注。轉牌 2❤️，大盲過牌。底池 19.9bb，兩家都剩 20.8bb。',
    question:'如果大盲手上超過六成還是高牌，你的中對該不該趁現在打小一點，保護自己的勝率？',
    feedback:'這手 K6 幾乎都過牌。把翻牌改成兩家都過，同一張 2❤️、面對同一個過牌，K6 卻有八成以上下注。更有趣的是，兩條路上大盲只有高牌的比例其實差不多。',
    sections:[
      {title:'先算下注之後，身後還有多少',paragraphs:[
        '先比較兩個底池。翻牌跟過加注，轉牌剩 20.8bb，底池 19.9bb。兩個數字相除約 1.05。這就是常說的 SPR，也就是有效後手除以底池。',
        '如果現在打 4bb 被跟，河牌底池會是 27.9bb，身後只剩 16.8bb。大盲也可以在轉牌直接推，讓你一次決定剩下的籌碼要不要都放進去。',
        '假如翻牌雙過，底池只有 5.7bb，兩邊還有 27.9bb，SPR 約 4.89。BTN 拿一對打小注被跟，河牌還有不少後手。要用強牌打光，就得從轉牌開始考慮用更大的尺寸。'
      ],chart:chart('轉牌 2❤️，BTN 一共打多少？',()=>[
        ['跟加注後',full(raised)],['雙過後',full(both)],
        ['跟加注後打 4',pct(nodes[raised].actions.find(a=>a.code==='R4').freq)],
        ['雙過後打 1.15',pct(nodes[both].actions.find(a=>a.code==='R1.15').freq)]
      ],'後兩列都是五分之一池。底池大的那一邊，整體明明更常下注，而且很常打小。這筆小注會不會輪到 K6？','raise')},
      {title:'只看高牌的比例，兩邊實在很像',followCombo:'Ks6s',paragraphs:[
        '拿掉 K♠️6♠️，翻牌跟過加注那一邊，大盲轉牌過牌後有 63.5% 是高牌。換雙過那邊有 65.62%。聽起來都很值得保護。',
        '再看另一頭。翻牌加注過的大盲現在有 16.86% 是順子，翻牌雙過卻只剩 1.16%。大盲原本可以拿 98、84、43 這些牌把底池造大，進入過牌加注的分支。轉牌的這個過牌完全可以保留順子。',
        '拿 K6 下注，先看有多少更差的高牌願意跟。還要算另一筆帳，遇到大盲加注而被迫棄牌，連原本可以免費看河牌、贏到攤牌的機會都沒了。'
      ],chart:holding(raised,both,['跟加注','雙過'],'Ks6s','在大底池，K6 直接過牌還有約 12.44bb 的 EV。打 4bb 則比過牌少約 0.043bb。為了保護中對而下注，這裡要犧牲一點 EV。')},
      {title:'能加回來的牌，一部分就藏在高牌裡',paragraphs:[
        '把對手拆得更細。你拿著 K♠️6♠️，跟加注後大盲約 15.59% 的牌帶一張 8，雙過後只有約 7.84%。8 和不同踢腳搭配，可以是順子，也可以是還沒有一對、卻有雙頭順機會的牌。',
        '例如 T☘️8❤️，現在輸給你的 6。河牌出 4 或 9 會成順，出 T 或 8 也能反超，加起來有十四張。假設它在你下注時加回來，K6 就得拿著一對，同時面對有十幾張機會的高牌和已經成順的價值牌。',
        '反過來想。假如過牌就能看到河牌，哪一手會比較捨不得把這個權利讓掉？中對原本可以贏的底池比 T high 多，被加注後被迫棄牌，代價也就更高。'
      ],chart:chart('固定 K♠️6♠️，BB 過牌範圍裡的兩頭',()=>[
        ...[raised,both].map((id,i)=>[(i?'雙過':'跟加注')+' 高牌',share(id,'Ks6s',(_,v)=>v===0)]),
        ...[raised,both].map((id,i)=>[(i?'雙過':'跟加注')+' 順子',share(id,'Ks6s',(_,v)=>v===4)])
      ],'兩條路上的高牌都很多，強端卻差了約十五倍。大盲拿 T☘️8❤️ 面對 4bb 其實有約 74% 會推，下面再把敢推的牌全部放回來看。'),
        riverStudy:{board:nodes[raised].board,seats:['BTN','BB'],hands:[['Td9d','Ks6s'],['4h3c','Tc8h','Ac8c']],initial:'8c'}},
      {title:'拿 T🔷9🔷 打 4bb，會碰到多少全下？',paragraphs:[
        '在跟過加注的底池裡，T🔷9🔷 只有 17.65% 的攤牌權益，卻有 98.6% 下注。它擋住一張 9，少碰到部分 98。河牌出 8，能用 6 到 T 做成順子。若是 8☘️，仍要顧慮對手同花。',
        '現在真的打 4bb，對手約 18% 棄牌、58% 跟注，接近 24% 直接推。面對推注，T🔷9🔷 對全下範圍只剩 17.45% 權益。要補 16.8bb，最後底池 61.5bb，至少要 27.32% 才能靠攤牌打平。',
        '所以這手可以拿來下注，碰到全下就放掉。換成翻牌雙過，T🔷9🔷 反而只打約 9%。只看自己聽幾張，很難解釋這個差異。'
      ],chart:chart('跟過加注後 T🔷9🔷 打 4bb，BB 的實際回應',()=>{
        const r=replyEquity(stab,'Td9d');
        return [['棄牌',pct(r.fold.share)],['跟注',pct(r.call.share)],['全下',pct(r.raise.share)]];
      },'這是拿 T🔷9🔷 下注會遇到的範圍。換 K♠️6♠️ 會移走不同的牌，不能照抄這個全下比例。',['fold','call','jam'])},
      {title:'整體多打的原因，藏在翻牌就選好的牌裡',paragraphs:[
        '把跟過加注的範圍排在前面，再換成翻牌雙過，BTN 下注頻率從 66.11% 掉到 44.55%。但逐手比較，K6 多打、T9 少打，這些改變合起來其實是略微多打。',
        '原因是兩邊能用相同比重配起來的牌只有 33.05%。想像一手牌在大底池占 1%，小底池占 0.1%，能固定下來比較打法的只有 0.1%。其餘 0.9% 的選牌差異，早在翻牌就已經發生。',
        '按有逐手明細的牌重算，下注頻率合計下降約 21.55%，和原解的降幅相差約 0.02%。兩邊各有不到 0.06% 的比重沒提供逐手行動，這部分沒法判斷會打還是會過。'
      ],chart:split(raised,both,'BTN','由大底池換到雙過的小底池。只比較兩邊比重相同的部分，下注頻率反而增加 2.69%。兩邊剩下的牌組成不同，又讓下注頻率減少 24.24%。')},
      {title:'對手把籌碼推回來，最常見的順子是哪一種？',paragraphs:[
        '固定 T🔷9🔷，先把 BB 的全下回應放在一起。原本擔心的 98，這次一組都沒出現在全下裡。光是 43 做成的小順，卻占了整批全下的 54%。所以擋住 98 這個優點，不能直接用來支持跟注全下。',
        '對 4❤️3☘️，T9 還有四張 8 能反超，K6 一張都沒有。對 T☘️8❤️，T9 現在靠踢腳 9 領先，對手只剩四張 4、三張 9 能贏。這次自己的 9 擋到的是半詐唬的勝張。',
        '把對手所有高牌單獨算，T🔷9🔷 對它們約有 35% 權益。只遇到這批牌，還比跟注全下要的 27% 高。可是一旦把那一大群 43 放回去，結果就翻過來了。',
      ],chart:chart('T🔷9🔷 打 4bb，BB 全下的手牌組成',()=>replyGroups(stab,'Td9d','RAI',[
        ['高牌',(_,m)=>m===0],['一對',(_,m)=>m===1],['兩對',(_,m)=>m===2],['43 成順',(c,m)=>m===4&&c.includes('3')&&c.includes('4')]
      ]),'分母只含大盲全下的牌。像 A☘️8☘️ 這類高牌，還同時有雙頭順和同花聽牌。','jam')},
      {title:'回到小底池，K6 真有更差的牌可以跟嗎？',paragraphs:[
        '翻牌雙過，BTN 拿 K♠️6♠️ 不只會打小，還有約 19% 打 7.1bb，超過一個底池。這次大盲的實際回應裡，跟注約占 27%。',
        '這批跟注的牌如果直接看完河牌，K6 竟然還有 78.46% 的權益。碰上加注則降到 33.94%。兩個比例差這麼多，才看得出為什麼要分開看對手的跟注和加注。',
        '幾個尺寸和過牌的 EV 其實很接近。保留一個合理的下注計畫，比硬把中對分到每一種尺寸重要。'
      ],chart:facing(over,'Ks6s','翻牌雙過，K♠️6♠️ 打 7.1bb，BB 怎麼回？','加注含全下及非全下加注。大盲跟注時，K6 平均能分到約 78% 的底池。被加注時只剩約 34%。')}
    ],
    rule:'中對想保護，先看過牌後能贏誰，再看對手用什麼牌把籌碼推回來。相似的高牌比例，可以對應到很不一樣的加注壓力。',
    transfer:'如果對手在翻牌很少拿順子過牌加注，轉牌的 K6 可以直接改成高頻打嗎？',
    resolution:'還缺一個條件。假如他少了順子，卻會拿很多強聽牌過牌全下，K6 面對加注的勝率與跟注門檻都得重新比較。要一起看強牌和半詐唬的組合。'
  },

  {
    id:'branch-turn-movement-limp',title:'盲戰兩條路都約 35% 下注，為什麼一邊 AQ 過牌，另一邊打超池？',
    aim:'沿著一手頂對，看過牌能誘到誰下注，打大又能留下誰跟注。',
    ...scene([blind,barrel,polar],'AsQh','SB','BB','limp pot','A62','超池下注','頂對'),
    focusByNode:{[polar]:'K9s'},
    holding:'AsQh',
    intro:'8 人桌 30bb，棄牌到小盲，他拿 A♠️Q❤️ 補到 1bb，大盲過牌。翻牌 A🔷6♠️2❤️，來到小盲先決定。這裡只追蹤 AQ 翻前選擇 limp 的那一部分。',
    question:'翻牌過牌，大盲也過，轉牌 9☘️。如果改成翻牌先打 1bb 被跟，同樣一張 9☘️，哪條路更適合用 AQ 打大注，向較弱的牌收費？',
    feedback:'雙過後 AQ 約 94% 權益，卻幾乎全過。打過一槍後，權益掉到 90% 左右，卻幾乎每次都把 7.5bb 打進 5bb。這是一個可以從對方會留下哪些牌，一步一步拆開的例子。',
    sections:[
      {title:'把小盲的下注按價格分開',paragraphs:[
        '第一手翻牌雙方都過牌，底池 3bb，兩家各剩 29bb。第二手小盲打 1bb，大盲跟注，底池 5bb，各剩 28bb。兩手都轉 9☘️，輪到小盲拿 A♠️Q❤️ 決定要打多大。即使打到一倍半池，河牌也還有籌碼可以繼續下注。',
        '只看下注頻率，兩條線居然都在 35% 附近。再挑出最大的一個非全下尺寸，雙過後打 4.5bb 的比例約 6%，打過一槍後打 7.5bb 的比例卻超過 17%。',
        '這兩個尺寸都要求對手跟注一倍半的底池。先找一手能用這個尺寸向較弱的牌收費的牌，再想有哪些弱牌可以跟它一起打。'
      ],chart:chart('小盲總下注頻率幾乎一樣，超池那一段呢？',()=>[
        ['雙過後下注',full(blind)],['打過後下注',full(barrel)],
        ['雙過後打 4.5',pct(nodes[blind].actions.find(a=>a.code==='R4.5').freq)],
        ['打過後打 7.5',pct(nodes[barrel].actions.find(a=>a.code==='R7.5').freq)]
      ],'4.5bb 和 7.5bb 都是底池的 150%。第二個範圍裡，接近一半下注會選這個價格。','raise')},
      {title:'AQ 的權益比較高，為什麼沒有比較想打？',followCombo:'AsQh',paragraphs:[
        '固定 A♠️Q❤️。翻牌雙過，大盲留下不少什麼都沒中的牌。你有頂對和很好的踢腳，贏這些牌很輕鬆，卻很難讓它們現在就跟一倍半池。',
        '如果過牌，大盲有機會拿落後的牌下注，你也保留河牌再取一注的選擇。這手過牌的 EV 約 4.96bb，明明底池才 3bb。光把目前的底池全拿走，都還少算了將近 2bb。',
        '翻牌打 1bb 被跟以後，A♠️Q❤️ 的攤牌權益下修，但大盲願意用比你差的牌放錢進來，才是你最需要的條件。先從他有哪些牌能走到這裡開始看。'
      ],chart:holding(blind,barrel,['雙過','打過'],'AsQh','打過一槍的 AQ 不只常打，而且有 99.5% 直接打 7.5bb。這兩個比例都以該條路上手持 A♠️Q❤️ 為條件。')},
      {title:'大盲少掉的高牌，變成了哪些可以跟注的牌？',paragraphs:[
        '你手上有一張 A，翻牌也有一張 A。兩張牌扣掉後，雙過那條路裡，大盲帶 A 的比重約 2.11%。跟過一注那邊則是 5.28%。',
        '再數沒有 A、手裡有一張 6 的牌，從 11.91% 變成 15.85%。有些只是翻牌中了一個小對，有些配上 9 或 2 已經有兩對，所以這一群不能全算成願意向 AQ 跟注的弱牌。',
        '把所有兩對以上也挑出來。打過後的確變多，卻還不到 4%。對手的範圍整體變好，跟好到能贏 AQ，是兩件差得很遠的事。'
      ],chart:chart('固定 A♠️Q❤️，BB 到轉牌時留下多少可以攤牌的組合？',()=>[
        ...[blind,barrel].map((id,i)=>[(i?'打過':'雙過')+' 帶 A',share(id,'AsQh',h=>h.includes('A'))]),
        ...[blind,barrel].map((id,i)=>[(i?'打過':'雙過')+' 有 6 無 A',share(id,'AsQh',h=>h.includes('6')&&!h.includes('A'))])
      ],'分母是扣掉 A♠️Q❤️ 後的大盲完整到達範圍。這裡先數可能跟注的牌，最後一張圖再看真的跟了多少。')},
      {title:'換成 K☘️7☘️，剛才的理由會怎麼變？',paragraphs:[
        '大盲有更多小對，對 AQ 來說有機會多拿一些價值，對 K high 卻造成麻煩。雙過後 K☘️7☘️ 約 55% 權益，打 1bb 的頻率約六成。有些更差的高牌會棄牌，河牌也就沒辦法配對反超。',
        '翻牌打過以後，同一手 K high 只有 42% 權益。想向比自己差的牌拿價值，願意跟大注的牌不多。要把一對打掉，又得下很大一注。原解選擇全過。',
        '把兩邊最小的尺寸分別拿來和過牌比。3bb 的底池打 1bb，和過牌差不到 0.004bb。5bb 的底池打 1.65bb，卻會少掉約 0.158bb。第二個選擇更值得記。'
      ],chart:chart('拿 K☘️7☘️ 打約 33% 底池，比過牌多賺多少？',()=>[
        ['雙過後打 1',gap(blind,'Kc7c','R1')],['打過後打 1.65',gap(barrel,'Kc7c','R1.65')]
      ],'小幅正負可能受收斂誤差影響。兩個數字分別跟同一條線上的過牌比較，避免直接拿大小不同的底池比總收益。',null,'bb'),
        riverStudy:{board:nodes[barrel].board,seats:['SB','BB'],hands:[['AsQh','Kc7c'],['Ks9s','8h7s','9h6h']],initial:'2s'}},
      {title:'為什麼這兩個範圍會剛好都打三成半？',paragraphs:[
        '前面看到 AQ 多打，K7 少打。如果把每一手在兩邊都占有的比重先留下，可以直接比較的部分有 68.39%。只比較這批牌，減少下注的幅度比較大。折算回整個範圍，前後下注頻率因此相差約 6%。',
        '接著處理沒配在一起的比重。例如 K☘️7☘️ 在雙過範圍只占 0.17%，另一邊卻占 0.27%。兩邊先各取 0.17% 算打法差異，多的 0.10% 按它自己的下注頻率算。這手剛好全過，多出來的部分就沒有增加下注。',
        '把剩下的牌都算進來，這部分讓下注頻率提高約 6.2%，幾乎抵銷前面的降幅。兩邊各有 99.98% 以上的範圍能查到逐手策略。少數未收錄的組合和四捨五入會留下些微差距。'
      ],chart:split(blind,barrel,'SB','翻牌從雙方過牌換成小盲下注被跟，原解的轉牌下注頻率只多約 0.23%。從這個小差距很難猜出 AQ 與 K7 的改變。')},
      {title:'跟得起一倍半池的牌，主要是 A 嗎？',paragraphs:[
        '翻牌打 1bb 被跟，轉牌小盲拿 A♠️Q❤️ 打 7.5bb。只看大盲的跟注，恰好一對 A 的牌不到一成。光是一對 9 和一對 6 加起來就超過一半，甚至還有約 15% 連一對都沒有。',
        '例如 8❤️7♠️ 和 K♠️9♠️ 這次都跟。前者靠四張 T、四張 5 做順子，後者靠三張 K、兩張 9 反超。換成小盲的 K☘️7☘️，碰到同一手 K9 卻一張都贏不了。',
        '對手拿 9❤️6❤️ 也是跟。這時 AQ 除了兩張 A 和三張 Q，還有三張 2 可以贏。公共牌若配 2，我們的兩對是 A 和 2，對手的兩對是 9 和 6。',
      ],chart:chart('A♠️Q❤️ 打 7.5bb，大盲跟注裡的一對和高牌',()=>replyGroups(polar,'AsQh','C',[
        ...['A','9','6','2'].map(rank=>['一對 '+rank,(c,m)=>m===1&&c.includes(rank)]),['高牌',(_,m)=>m===0]
      ]),'這些比例都在大盲跟注之內，另約 9% 已經是兩對以上。高牌願意出這個價格，是面對小盲整批超池手牌做的選擇。','call')},
      {title:'要拿 AQ 打超池，最後一關是被跟以後',paragraphs:[
        '回到翻牌打過、轉牌 5bb 的底池。A♠️Q❤️ 真的打 7.5bb，大盲約四成會跟。以這手 AQ 來說，原解遇到的加注比重為零。',
        '只看跟注的牌，AQ 還有 82.54% 攤牌權益。這批牌願意出 7.5bb，卻仍然輸給我們很多。這比只知道 AQ 對整個範圍有九成權益更有說服力。',
        '還是要比過牌的 EV。打 7.5bb 只比過牌多約 0.007bb，可能接近收斂誤差。讀到這裡值得帶走的是，在這條線上，已經有足夠多較弱的牌願意跟注這個尺寸。實戰如果對手過度棄牌，超池下注能向較弱的牌收費的機會也會縮小。'
      ],chart:facing(polar,'AsQh','A♠️Q❤️ 打 7.5bb，大盲實際拿多少牌繼續？','大盲有 40.25% 跟注，分母是能和這一組 AQ 同時出現的牌。0% 加注只描述這個節點的加權結果。')}
    ],
    rule:'頂對該打多大，先估對手願意拿哪些更弱的牌跟注。再看自己過牌時，能不能讓原本會棄牌的對手主動下注。',
    transfer:'如果大盲遇到超池，頂對以下全部棄牌，你會先改哪個地方？',
    resolution:'先把大尺寸留給比較不怕對手跟得緊的強牌，再檢查 AQ 用小一點能多留住多少 6x、9x。若對手面對過牌很愛拿高牌詐唬，過牌也值得保留。'
  },
];
