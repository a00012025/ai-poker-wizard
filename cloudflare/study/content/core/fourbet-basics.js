import nodes from '../../data.js';
import reports from '../../matchups.json' with {type:'json'};
import {lookup,spr} from '../../matchups.js';
import {dealLesson} from '../../lesson-study.js';
import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';
import {legalReplies} from '../../reply-weights.js';
import {replyEquity} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {boardText} from '../../notation.js';
import {percent,rate} from './board-measures.js';

const rainbow='f80-co-btn-Ks7d2h',mono='f80-co-btn-Ks7s2s';
const facing=rainbow+'-vs-R11p1',tiny=mono+'-vs-R4p45';
const tags=['翻牌','Chip EV','4bet','CO','BTN','80bb'];
const pots=read=>[['SRP','SRP'],['3bet','3bet'],['4bet','4bet']].map(([pot,label])=>
  [label,read(lookup(reports,80,pot,'CO','BTN'))]);
const matchup={depth:80,pot:'4bet',opener:'CO',defender:'BTN',role:'oop'};

export const fourbetPrimer=dealLesson(rainbow,'9s9c',
  [facing,'d80-CO-BTN-3','d80-CO-BTN-4','d50-CO-BTN-3','d50-CO-BTN-4jam'],{
    id:'core-fourbet',topic:'fourbet',tags:[...tags,'50bb','SPR','3bet','SRP','99'],
    title:'同樣是 CO 拿 99，底池多加一次，翻牌還要過牌嗎？',
    aim:'沿著三條翻前行動找出強牌留在哪裡，分清底池變大和換一批牌進翻牌的影響',
    matchup:{...matchup,family:'king'},
    holding:'9s9c',
    intro:'80bb，CO 拿 9♠️9☘️ 開到 2.3bb。BTN 加到 8bb，兩盲棄牌。99 約 47% 跟注，約 52% 加到 21bb。先把剩下直接推的那一小段放旁邊，讓這兩條線都發出 K♠️7🔷2❤️。',
    question:'兩次都是一對 9，都只有一張公共牌比 9 大，兩次也都要先行動。你會怎麼打？',
    feedback:'先別急著想 99 有多怕那張 K。假設這手改拿 AA，翻前你會選哪條路？再把位置換到 BTN，問他拿 AA 願不願意跟 21bb。這兩個答案放在一起，才知道兩邊來看翻牌的各是哪些牌。',
    sections:[
      {title:'第一步，把兩人後面還剩幾個底池算出來',growth:[[rainbow,'R11.1']],paragraphs:[
        '先多放一個對照。BTN 只跟 2.3bb，兩人各剩 77.7bb。兩家放進去的 4.6bb，加上兩盲和前注一共 2.5bb，翻牌底池是 7.1bb。拿較短那家的後手除以底池，得到後手底池比（SPR），大約是 10.94。',
        '如果 BTN 加到 8bb，CO 跟，底池就有 18.5bb，後面還有 72bb。改成 CO 再加到 21bb，BTN 跟，底池有 44.5bb，後面只剩 59bb。',
        '假設翻牌打四分之一池被跟。在 3bet 底池，轉牌還剩約 2.43 個底池。換成 4bet 底池，翻牌打 11.1bb 被跟，底池變 66.7bb，後手只剩 47.9bb。轉牌打約 72% 底池就全下了。'
      ],chart:chart('80bb，兩家打到翻牌，還剩幾個底池？',()=>pots(m=>+spr(m).toFixed(2)),
        '這能解釋為什麼翻牌拿 AA 打小，還有空間把後手全部打進底池。至於有多少牌要跟著 AA 一起下注，還得看另一邊。',null,' 倍')},
      {title:'第二步，沿著 AA 走一次',paragraphs:[
        'CO 開，BTN 只跟的時候，CO 還有 AA，BTN 拿 AA 都加到 8bb。這是一個單次加注底池。輪到 CO 先行動，他平均約四分之一的時候會下注。',
        'BTN 加到 8bb，手上當然還有 AA。換到 CO，自己拿 AA、KK、QQ 都會再加到 21bb。選了跟注以後，手上的強牌少了這三段，翻牌只剩約 3% 會先打。',
        '可是 CO 加到 21bb，BTN 拿 AA 居然全部跟。現在兩邊都有 AA。要是只找誰有最大的那一手，就很難解釋 CO 怎麼又可以打到九成。'
      ],chart:chart('固定 CO 先行動，所有翻牌平均下注頻率',()=>pots(m=>m.oop.groups.all.bet),
        '三根都從 CO 還沒行動時算起，每種翻牌按實際組合數加權。這裡先看整段範圍，還沒指定 99。','raise')},
      {title:'AA 都有，再往下數到 KK、QQ 和 AK',paragraphs:[
        'BTN 拿 KK 面對 21bb，約七成推滿。QQ 接近九成推，AKo 更是每次全下。光看一手 AA 會漏掉一件事，BTN 這批跟注裡的 KK、QQ、AKo 已經少了很多。CO 的 KK、QQ 卻都在，AKo 也有約六成走到這裡。',
        '先把翻牌縮到單 K 或單 Q 這一組。只跟 3bet 的 CO，平均權益約 46%。換到 4bet 底池，CO 約有 56%。同一張 K，對能拿 AK 走到這裡的一方，會多做出一批頂對好踢腳。',
        '再把手放回實際的 K♠️7🔷2❤️。CO 在 4bet 底池幾乎每手都下注，9♠️9☘️ 約 82% 會打 11.1bb。前一張圖看的是所有牌，這次才看這一組花色。'
      ],chart:chart('只看單 K 或單 Q，CO 的下注頻率',()=>pots(m=>m.oop.groups.king.bet),
        '三條線的差距在相近的牌面仍然存在。SPR 和兩家進翻牌的牌都變了，不能把整段差距歸到其中一項。','raise')},
      {title:'再改成 50bb，99 還有幾次會看到這張翻牌？',paragraphs:[
        '還是 CO 開 2.3bb，這次 BTN 加到 6.9bb。CO 可以只跟，可以加到 15bb，也能直接推 50bb。拿 99 約九成直接推，選擇不打光的 4bet 只剩一成左右。',
        'CO 推 50bb，BTN 先前加到 6.9bb 的牌還有多少會跟？KQo 約 4.58 組全部棄牌，AKo 十二組卻每次都跟注。夾在中間的 AJo 約有 5.38 組，跟注率是 45.5%。',
        'BTN 棄牌，CO 的 99 能直接拿下底池裡的 11.7bb，也讓 KQ 放棄了配到 K 或 Q 反超的機會。但推不掉 AK，碰到更大的口袋對，想翻到暗三條也只剩兩張 9。',
        '80bb 這次要多押的籌碼變多，原本可以直接拿下的底池卻只從 11.7bb 增加到 12.8bb。面對 21bb，BTN 整體約四成會棄牌，KQo 卻每次都跟。走到 K72 這張翻牌，就輪到 CO 的 99 小心這些已經配到 K 的牌。'
      ],chart:chart('輪到 CO 拿 99 面對 3bet，兩種再加注各占多少？',()=>[50,80].flatMap(d=>{
        const id='d'+d+'-CO-BTN-3';
        return [[d+'bb 小 4bet',pct(id,a=>a.code===(d===50?'R15':'R21'),'99')],
          [d+'bb 全下',pct(id,a=>a.jam,'99')]];
      }),'圖裡沒有列出跟注。回到 80bb，一半左右的 99 已經選擇只跟，研究 4bet 翻牌時要先扣掉。',['raise','jam','raise','jam'])},
      {title:'最後換到 BTN，誰願意跟這 11.1bb？',paragraphs:[
        '80bb 那手，BTN 跟了 21bb，現在 CO 打 25% 底池。BTN 拿 88 只跟約四分之一，拿到 99 卻幾乎全部跟注。再往上的 TT、JJ 也都跟。要是期待對手很多較小的口袋對會跟注，88 的反應就值得先記下來。',
        '再看高牌。BTN 的 AJo 幾乎全部棄牌。兩張都比 9 大的牌，原本各有三張同點數能追上。現在 99 打小注，可以讓這一段放掉權益。AQo 仍有一半左右會跟，自己還能向一部分落後的高牌拿價值。',
        '如果你坐 BTN，88 跟注比棄牌只多約 0.04bb，99 多約 0.82bb。前一手正好在分界附近，個別花色和收斂誤差都會影響頻率。實戰先分清哪一手跟得很穩，哪一手會因為對方很少拿沒中的高牌下注就開始難受。'
      ],chart:chart('K♠️7🔷2❤️，BTN 面對 11.1bb 的跟注率',()=>['88','99','TT','JJ'].map(h=>[h,pct(facing,a=>a.code==='C',h)]),
        '一邊看 CO 的 99 能讓哪些牌棄牌，另一邊看 BTN 的 99 能跟注哪些小注。同一手牌換個座位，要問的問題就不同。','call')}
    ],
    transfer:'如果 CO 只跟 8bb，看到同一張 K，還能照搬 4bet 底池的這個小注嗎？',
    resolution:'CO 少了 AA、KK、QQ，BTN 卻都還有。先從過牌想起，再看 BTN 下注多大、99 擋了哪些下注牌。前面那個 82% 只屬於 CO 加到 21bb 以後的 9♠️9☘️。',
    rule:'先算打完這一注會剩多少，再把兩邊拿去加注和全下的牌扣掉。最後才換回自己的兩張牌，找出願意跟注的較弱牌，以及會棄牌的仍有勝率的牌。'
  });

const samples=['AsAh','AhAd','QsQh','QhQd'];
const hands=read=>samples.map(c=>[boardText(c),read(c)]);
function flushes(c){
  const opponents=jointDeal(mono).find(side=>side.pos==='BTN');
  return +legalReplies(c,opponents.rows).filter(r=>r.combo[1]==='s'&&r.combo[3]==='s')
    .reduce((total,r)=>total+r.reach,0).toFixed(2);
}

function quarterEdge(c){
  const {ev}=suitDecision(mono,c);
  const at=code=>ev[nodes[mono].actions.findIndex(a=>a.code===code)];
  return +(at('R11.1')-at('R4.45')).toFixed(3);
}

export const fourbetAces=dealLesson(mono,'AsAh',[rainbow,tiny],{
  id:'core-fourbet-aces',topic:'fourbet',matchup:{...matchup,family:'mono'},
  tags:[...tags,'同花面','阻擋','AA','QQ'],
  title:'4bet 底池翻出三張黑桃，AA 多了 A♠️，怎麼更常打小注？',
  aim:'固定兩張底牌的點數，拆開已經成花的組合、能跟一注的牌和兩個尺寸的 EV',
  holding:'AsAh',
  intro:'還是 80bb，CO 開 2.3bb，BTN 加到 8bb，CO 加到 21bb，BTN 跟。這次 CO 拿 A♠️A❤️。底池 44.5bb，後手 59bb。翻牌從 K♠️7🔷2❤️ 換成 K♠️7♠️2♠️。',
  question:'如果把 A♠️ 換成 A🔷，同樣一對 A，你會更常打 4.45bb，還是 11.1bb？',
  feedback:'拿著 A♠️，約 36% 打十分之一池。沒有 A♠️，只剩約 5%。為什麼多了最大的同花聽牌，反而更常選最小的尺寸？先看 CO 的整段範圍怎麼下注。',
  sections:[
    {title:'三張黑桃讓 CO 少打了多少？',paragraphs:[
      '看到同花面，很自然會把下注的牌減少。CO 在 K♠️7🔷2❤️ 幾乎每次都下注，K♠️7♠️2♠️ 仍打約 97%。兩次都很常下注。只看這兩個數字，會以為 CO 沒什麼要調整的。',
      '把下注拆成尺寸。彩虹面約四分之三打 11.1bb，打 4.45bb 的不到一成。換成三張黑桃，第二種變成最多，接近六成。兩次 CO 都還有很強的牌，但中間那段現在有很多牌只想開很低的價格。',
      '例如拿 Q❤️Q🔷，原本約有 64% 權益，三張黑桃時降到約 51%。BTN 手上的一張黑桃就能聽花。你要是把底池造大，接下來有些牌就算沒有 K，也能讓 QQ 很難一路跟到底。'
    ],chart:chart('同一組 K72，CO 整段範圍用了多少次這兩個尺寸？',
      ()=>[[rainbow,'彩虹'],[mono,'三黑桃']].flatMap(([id,name])=>[
        [name+' 4.45bb',pct(id,a=>a.code==='R4.45')],[name+' 11.1bb',pct(id,a=>a.code==='R11.1')]]),
      '分母是 CO 在各張翻牌的全部手牌。圖上沒列到的還有過牌和更大的下注。',['raise','raise','raise','raise'])},
    {title:'只換自己的一張牌，BTN 有幾組同花會消失？',paragraphs:[
      '算牌之前先確認一件事。A♠️A❤️ 還沒成花。要是 BTN 有 J♠️T♠️，現在領先的是他。CO 手上有最大的黑桃，轉河再出一張黑桃就能湊到 A high 同花。能做成多大的牌，和對手現在有幾組成牌，要分開看。',
      '手上沒有黑桃，BTN 翻前跟到這裡的牌，約有 4.74 組已經成花。拿了 A♠️，對方的 A♠️Q♠️、A♠️J♠️、A♠️5♠️ 等都不可能出現，只剩約 2.76 組。算到小數，是因為每一手翻前加到 8bb、再跟 21bb 的比例都不一樣。',
      '把 A♠️ 換成 Q♠️ 也會擋同花，可是只減到約 3.60 組。拿走 Q♠️，A♠️J♠️ 還在。例如轉牌 4♠️，自己拿 Q♠️，做出來的 K high 同花還會輸給 A♠️。'
    ],chart:chart('扣掉 CO 的兩張牌，BTN 翻牌就成花的加權組合',()=>hands(flushes),
      '這裡先數 BTN 看見翻牌的牌。還沒問他願意跟注多大的下注，也還沒乘上跟注率。',null,' 組')},
    {title:'現在打 4.45bb，只看 BTN 跟下來的牌',paragraphs:[
      'A♠️A❤️ 打了這一注，BTN 約 80% 會跟。換成 A❤️A🔷，對方約 82% 跟。接下來把棄牌和加注拿掉，分別對真的跟注的牌發完轉河。',
      '拿 A♠️A❤️，平均能分回約 86% 的底池。A❤️A🔷 卻只剩約 65%。前者既移走一批已成花的牌，也不怕單張黑桃追上同花。這兩件事合在一起，讓同樣一對 A 對著跟注範圍差了 20% 多。',
      '再看 QQ。拿 Q♠️Q❤️ 對跟注那批還有約 66%，比沒黑桃的 AA 多一點。把 Q♠️ 拿掉，卻連一半都不到。想知道哪手牌更適合下大注拿價值，連手上這張黑桃都要一起比較。',
      'BTN 拿 A☘️J♠️，面對 4.45bb 超過 99% 會跟。轉牌 4♠️ 讓這手 AJ 成花，拿 A❤️A🔷 的你立刻落後。換成 A♠️A❤️，對手同樣中花，你卻有機會再向他拿價值。'
    ],chart:chart('十分之一池被跟，各自對 BTN 跟注範圍的攤牌權益',
      ()=>hands(c=>percent(replyEquity(tiny,c).call.equity)),
      '重算時已經扣掉撞牌，也用每組牌跟這一注的比例加權。權益算到攤牌，還沒扣掉後續街會再投入或從對手手上拿到的籌碼。','call')},
    {title:'那為什麼最能向較弱牌拿價值的 AA，反而更常打十分之一？',paragraphs:[
      '例如 BTN 拿 A♠️J🔷，面對 4.45bb 約 96% 跟注，剩下的加注。你自己拿 A♠️，這手願意跟注追最大同花的牌就不在了。少掉的是一批現在落後、面對比較大的下注仍有理由跟的牌。自己又比較不怕下一張黑桃，留些較弱的牌進轉牌有它的好處。',
      '換成 A❤️A🔷，那批單張 A♠️ 回到對面。現在收四分之一，對方可以用聽牌跟注，自己也不用讓每一張黑桃都用最便宜的價格看下一張。',
      '這個方向能幫忙思考兩個尺寸的取捨，但不能只拿 AA 這兩格去推一條通則。回頭看 QQ，拿了 Q♠️ 反而比較少打十分之一。這兩副口袋對拿著黑桃，想看到的轉牌有什麼不同？'
    ],chart:chart('K♠️7♠️2♠️，CO 選擇只打 4.45bb 的頻率',()=>hands(c=>rate(mono,'R4.45',c)),
      '同一個阻擋效應可能同時擋掉領先自己的牌和願意跟注的較弱牌。把 QQ 放在旁邊，就能檢查自己的解釋可以用到哪裡。','raise')},
    {title:'手上有 Q♠️，對方拿 J♠️，還怕什麼轉牌？',paragraphs:[
      '假設打完 4.45bb，BTN 拿 A☘️J♠️ 跟進來。你有 Q♠️Q❤️，轉牌再來一張黑桃，兩個人都成花，你的 Q♠️ 比 J♠️ 大。那來一張 K🔷 呢？',
      '你變成 K 和 Q 兩對，對方只有桌上的一對 K。剩下 44 張可能的河牌，對手只有 A🔷 和 A❤️ 能反超。A♠️ 會讓兩家成花，這一張 A 不能算。',
      '如果轉牌就來 A🔷，QQ 現在落後了。河牌要靠剩下的兩張 Q 或八張黑桃，才有辦法反超。換成 A♠️A❤️，遇到這張 A🔷 反而做成暗三條，甚至不怕對方河牌成花。',
      '所以拿著比較大的黑桃，這手 J♠️ 的同花機會可以先放一邊。還要問，跟它搭在一起的是哪一張牌？那張牌配對，能不能反超你？這只比較一手跟注，完整的尺寸選擇還要看其餘的跟注、棄牌和加注。'
    ],chart:chart('對 A☘️J♠️，轉牌發出後 CO 還有多少攤牌權益？',()=>
      ['QsQh','AsAh'].flatMap(combo=>['Kd','Ad'].map(turn=>[
        combo[0]+combo[0]+' 遇 '+boardText(turn),
        percent(showdownRates(nodes[mono].board+turn,combo,['AcJs'])[0])
      ])),'固定 CO 拿 Q♠️Q❤️ 或 A♠️A❤️，逐張發完 44 張河牌。四列都只看攤牌，不假設對手在轉牌還會下注。',null,'%',2)},
    {title:'頻率差 30%，實戰要分這麼細嗎？',paragraphs:[
      '如果漏掉「有 A♠️ 的 AA 比較常打十分之一」這一層，兩種 AA 都打四分之一，會損失多少？先各自比較兩個尺寸的 EV，別把兩手牌本身的強弱也算進去。',
      'A♠️A❤️ 打四分之一比打十分之一還多約 0.034bb，A❤️A🔷 多約 0.012bb。兩手牌最常用的尺寸都是 25% 底池。差距相對 44.5bb 的底池都很小，混合比例和原解的收斂誤差也要放進考量。',
      '實戰先學到整段範圍怎麼縮小下注，再去分有黑桃的 QQ 和沒黑桃的 QQ。回去復盤 AA 時，能準確說出 A♠️ 擋掉哪一批成花、哪一批願意繼續的聽牌，就比把 36% 記得很準有用。'
    ],chart:chart('同一手牌，打 11.1bb 的 EV 減掉打 4.45bb 的 EV',()=>hands(quarterEdge),
      '正值偏向四分之一，負值偏向十分之一。這裡沿用原解的後續策略，若把整段下注簡化成單一尺寸，需要重新求解。',null,'bb')}
  ],
  transfer:'轉牌再來 4♠️。A♠️A❤️ 和 A❤️A🔷 面對一張黑桃的 A☘️J♠️，各自變成什麼牌？',
  resolution:'前者拿到 A high 同花，對方只有 K high 同花。後者還是一對 A，反而落後。問自己哪一手比較需要在翻牌就向 A☘️J♠️ 拿價值，別忘了檢查對手有沒有帶著這組牌來看轉牌。BTN 拿 A☘️J♠️ 面對 4.45bb，超過 99% 會跟。',
  rule:'同一對牌換一張花色，先數對面少了幾組已經領先的牌，再找少了哪些願意跟的差牌。最後用兩個尺寸的 EV 差決定這個細節值不值得另外記。'
});
