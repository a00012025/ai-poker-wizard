import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies,replyLine,withThinReplies} from '../../reply-weights.js';
import {jointDeal} from '../../deal-mass.js';
import {showdownRates} from '../../runout.js';
import thin from '../../thin-replies.json' with {type:'json'};

const stab='c30-SB-Ad6s2h-B-C-9c-X-vs-R6',barrel='iso-Ad6s2h-X-vs-R2-C-9c-X-vs-R6';
const small='c30-SB-Ad6s2h-B-C-9c-vs-R1p2',half='c30-SB-Ad6s2h-vs-R4-C-9c-vs-R8';
const open='c30-SB-7d6c5c-X-X-9c-vs-R2',isolate='iso-7d6c5c-X-X-9c-vs-R2';
const overbet='limp-Ad6s2h-vs-R1-C-9c-vs-R7p5',pot='limp-7d6c5c-X-vs-R2-C-9c-X-vs-R7';
const shove='iso-7d6c5c-vs-R6-C-9c-vs-RAI',quarter='iso-7d6c5c-vs-R6-C-9c-X-vs-R5';

const parent=id=>nodes[id].parent;
const ix=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const round=(x,d=3)=>+x.toFixed(d);
const pct=(v,d=1)=>round(100*v,d);
const freq=(id,c,code)=>pct(suitDecision(id,c).freq[ix(id,code)]);
const rate=(id,c)=>pct(suitDecision(parent(id),c).freq[replyLine(id,nodes).index]);
const equity=(id,c,k)=>pct(replyEquity(id,c)[k].equity);
const share=(id,c,k)=>pct(replyEquity(id,c)[k].share);
const face=(cards,read)=>cards.map(c=>[boardText(c),read(c)]);
const seatRows=(id,pos)=>jointDeal(id).find(s=>s.pos===pos).rows;
const holding=(id,pos,c)=>seatRows(id,pos).find(r=>r.combo===c);
const duel=(board,c,other)=>pct(showdownRates(board,c,[other])[0]);

function difference(id,c,choice,alternative){
  const {ev}=suitDecision(id,c);
  return round(ev[ix(id,choice)]-ev[ix(id,alternative)]);
}

function paired(first,second,suffix,read){
  return [[first,'小盲開'],[second,'大盲隔離']].map(([id,label])=>[label+suffix,read(id)]);
}

// Subgroups need the same tiny reaches as the full response chart. The
// opponent's remaining mass is conditional on the bettor's two cards.
function answers(id,hero){
  const {actor,board,actions}=nodes[id];
  const source={actor,board,actions:actions.map(a=>a.code)};
  const rows=withThinReplies(source,suitDecisions(id),thin[id]);
  return legalReplies(hero,rows);
}

function evidence(id,combo,...also){
  const from=parent(id);
  return {replyStudy:{id,combo},focus:handClass(combo),spectrum:from,
    nodeIds:[...new Set([id,...also].flatMap(i=>[parent(i),i]))]};
}

const tags=['ChipEV','30bb','SB','BB','盲戰','轉牌'];

const sevens={
  id:'turn-price-blinds-sevens',title:'77 打半池，怎麼對手跟得少了，反而更值得打？',
  tags:[...tags,'SRP','隔離加注','77','薄價值'],
  ...evidence(stab,'7h7c',barrel),
  intro:'兩家各有 30bb。你在大盲拿 7❤️7☘️，翻牌 A🔷6♠️2❤️，轉牌 9☘️。小盲過牌，底池 12bb，兩家各剩 24.5bb。現在打 6bb，想收一對 6 的錢，也想讓兩張高牌付費看河牌。',
  question:'同一手 77 打出去，小盲跟注的機會從 54% 少到 52.5%。為什麼大盲反而從一半左右打這個尺寸，變成幾乎每次都打？',
  feedback:'把剛才沒說的那一段補回來。第一手是小盲開到 3.5bb，大盲跟，翻牌小盲打 2bb，大盲跟。第二手小盲先補盲，大盲加到 3.5bb，小盲跟。翻牌小盲過牌，大盲打 2bb 被跟。兩次都各投了 5.5bb，輪到小盲過牌時，手上的牌卻很不一樣。',
  sections:[
    {title:'第一手沒打半池的時候，77 去哪了？',followCombo:'7h7c',paragraphs:[
      '轉牌比 7 大的牌又多了一張。直覺上，77 怕的是小盲翻牌拿兩張高牌打小注，這次剛好補到一對 9。看到大盲只打五成多半池，很容易以為另外四成多都在控池。',
      '把 3bb 也打開看。小盲開池那手，77 還有四成多打四分之一池，真正過牌的只有 1.1%。大盲隔離那手，原本的小注幾乎全換成了 6bb。',
      '這個差別會影響練習的重點。兩次都常下注，要分的是哪次值得多拿 3bb 出來，以及願意多付 3bb 的牌長什麼樣子。',
    ],chart:chart('大盲拿 7❤️7☘️，兩個尺寸各用多少？',()=>['R6','R3'].flatMap((k,j)=>
      paired(stab,barrel,j?' 打 3':' 打 6',id=>freq(parent(id),'7h7c',k))),
      '每列都從拿到這組 77 算起。小盲開池那手，兩個尺寸加起來就用了 98.9%。底下固定看打 6bb 以後的回應。','raise')},
    {title:'付錢的人少了一點，付錢的牌卻更好打',paragraphs:[
      '先把小盲不能拿的兩張 7 排掉，再按每組牌走到這裡的分量去算。碰到 6bb，小盲開池那手有 35.5% 蓋掉。換成小盲補盲跟隔離，棄牌升到 41.2%。',
      '少掉的主要是加注，從約 10.5% 降到 6.3%。而且只留下小盲平跟的那些牌，把 44 張可能的河牌發完、平手各分一半，77 從勉強拿回一半，變成多拿了三個百分點左右。',
      '例如小盲的 6❤️5❤️ 兩次都跟。這手只有剩下兩張 6 和三張 5 能反超。要是付錢的牌換成一對 9，反過來只剩兩張 7 能救大盲。',
    ],chart:chart('只看小盲跟注或加注的牌，77 各有多少攤牌權益？',()=>['call','raise'].flatMap((k,j)=>
      paired(stab,barrel,j?' 遇加注':' 被跟',id=>equity(id,'7h7c',k))),
      '每一列各自加權。被跟後有五成多，表示跟注範圍裡仍有不少 77 能贏的牌。河牌還能下注，這個數字不能直接當成 77 最後拿到的底池比例。')},
    {title:'多跟的 K 高，少加的卡順',paragraphs:[
      '小盲拿 K♠️Q❤️，對上 77 有六張高牌能反超。換成 4☘️3☘️，只剩四張 5 能成順。面對 6bb，兩手在第一條線的選擇差很多，KQ 有六成多直接蓋，43 卻全部加到 13.9bb。',
      '換成小盲補盲跟隔離，KQ 幾乎全跟，43 反而有 98.2% 蓋掉。這時候 43 加到 13.9bb 比棄牌少約 0.08bb，原本那手卻比棄牌多約 1.60bb。大盲翻牌是主動下注還是平跟，帶到轉牌再打 6bb 的牌也跟著換了。',
      '小盲做決定時看不到這對 7。KQ 願意付錢，可能抓得到大盲其他沒中的牌。43 沒有那麼多攤牌價值，加注要靠逼走更好的牌才划算。這裡能核對小盲怎麼選，還不能指定大盲哪一手會蓋給這次加注。',
    ],chart:chart('固定小盲底牌，面對大盲半池怎麼回？',()=>[
      ...paired(stab,barrel,' KQ 跟',id=>freq(id,'KsQh','C')),
      ...paired(stab,barrel,' 43 加',id=>freq(id,'4c3c','R13.9')),
    ],'小盲的 KQ 跟得更多，整體跟注率卻略降。要估薄價值，先找出原本不會付錢、現在願意付的較差牌。',['call','call','raise','raise'])},
    {title:'過牌和打小，哪一個比較可惜？',paragraphs:[
      '回到大盲。小盲開池那手，打 6bb 跟打 3bb 只差約 0.004bb，連過牌也沒少賺多少。遇到這麼小的差距，混合頻率會受求解精度影響。',
      '換成大盲隔離，打小還能拿到一部分價值，過牌少賺的更多。覆盤時若發現自己在這裡總把 77 過回去，先找小盲會拿哪些高牌或小對子跟半池，再查遇到過牌加注的頻率。這比背第一手打幾成小注有用。',
    ],chart:chart('打 6bb 比另一個選項多賺多少？',()=>['X','R3'].flatMap((k,j)=>
      paired(stab,barrel,j?' 比小注':' 比過牌',id=>difference(parent(id),'7h7c','R6',k))),
      '每一列都在同一手牌裡比較。前兩列拿過牌當基準，後兩列換成 3bb。兩條線同時改了翻前和翻牌的主動方。',null,'bb')},
  ],
  rule:'薄價值先看對方跟進來的牌，再估被加注的代價。只看對方跟得多不多，很容易把兩次 77 的順序排反。',
  transfer:'如果對方從不拿 K 高跟半池，卻常拿小對子跟 3bb，還要整手打 6bb 嗎？',
  resolution:'先把會被半池趕走、打小卻收得到錢的牌列出來。若高牌過牌也很少主動詐唬，打小仍能收一筆。要精確改多少，得再看他對不同價格的實際反應。',
};

const gutshot={
  id:'turn-price-blinds-gutshot',title:'跟半池要 25%，只有 15% 的 43 怎麼全跟？',
  tags:[...tags,'SRP','43s','卡順','權益實現','底池賠率'],
  ...evidence(half,'4s3s',small),
  intro:'30bb，小盲開到 3.5bb，大盲跟。翻牌 A🔷6♠️2❤️，底池 8bb，小盲打 4bb 被跟。轉牌 9☘️，小盲再打 8bb。大盲拿 4☘️3☘️，還沒成對，也沒有同花聽牌，最想等的是一張 5。',
  question:'底池已經有 24bb，再付 8bb 就能爭 32bb。拿這手牌要有四分之一的權益才值得跟嗎？',
  feedback:'如果跟完就攤牌，這筆帳很單純。但跟完還有 14.5bb 在手上。先看看小盲拿什麼牌下注，再算最後一張牌發出來後，手上多留的這筆錢能改變什麼。',
  sections:[
    {title:'同一組 43 放在小盲，竟然常常是下注的那一方',followCombo:'4s3s',paragraphs:[
      '先把位置對調，看看小盲拿 4♠️3♠️。翻牌半池被跟，轉牌這手對大盲還有約 15% 攤牌權益，卻有九成多繼續打半池。拿著頂對好踢腳的 A♠️Q♠️ 也很常選這個價錢。',
      '另找同一桌，翻牌小盲只打 2bb 被跟，轉牌底池 12bb。這次看的是 1.2bb 的小注。小盲兩手牌都很少用這個尺寸，不能把「43 會繼續詐唬」直接套成「隨便打個小注就好」。',
      '兩條線連翻牌投資都不同。打小那手還有其他尺寸可選，圖上只有 8% 左右，不代表另外九成多都過牌。',
    ],chart:chart('小盲拿這手牌，選到指定尺寸的比例',()=>['4s3s','AsQs'].flatMap(c=>
      [small,half].map((id,i)=>[boardText(c)+(i?' 打 8':' 打 1.2'),rate(id,c)])),
      '4♠️3♠️ 是小盲的牌。稍後換到大盲看 4☘️3☘️ 的跟注決策，兩邊都要對上一整段範圍。','raise')},
    {title:'少花一點，反而常得再做一次決定',paragraphs:[
      '固定小盲的 4♠️3♠️，把大盲跟過翻牌的牌依這次回應拆開。面對 1.2bb，大盲只蓋不到一成，卻會用超過四分之一的牌再加注。',
      '舉例來說，大盲拿 7❤️7☘️ 遇到這筆小注，大約 98% 加到 5.95bb。面對另一條線的 8bb，則有六成多棄牌，剩下平跟。這次可選的加注只剩全下，對一手還能贏過很多高牌的 77，投入的代價完全不同。',
      '小盲打半池，如果被跟，43 平均只拿得到約 12% 的攤牌權益。這手牌能打，一部分收益來自大盲在轉牌就交出底池。換到大盲拿 43，光是跟注可沒有這份收益。',
    ],chart:chart('小盲 4♠️3♠️ 下注，大盲怎麼回？',()=>['fold','raise'].flatMap((k,j)=>
      [small,half].map((id,i)=>[(i?'8bb':'1.2bb')+(j?' 遇加注':' 遇棄牌'),share(id,'4s3s',k)])),
      '固定小盲底牌再算大盲的回應。小注被加時還有不同價錢，這裡全部加總。其餘才是平跟。',['fold','fold','raise','raise'])},
    {title:'輪到大盲，先假設手牌翻開就發河牌',paragraphs:[
      '回到翻牌打 4bb、轉牌再打 8bb 的主線。這次不知道小盲是拿 43、AQ 或其他牌。固定大盲的底牌，拿掉小盲用到同一張牌的組合，按他打出 8bb 的分量加權。',
      '如果跟完兩家都不能再下注，底下四手牌只有 4☘️3☘️ 過不了 25%。然而直接翻開跟注策略，43 全跟，K❤️Q❤️ 約跟七成，一對 7 才跟不到四成。',
    ],chart:chart('大盲面對 8bb，直接攤牌各能分到多少？',()=>face(['4c3c','KhQh','7h7c','8h8d'],c=>pct(holding(half,'BB',c).equity)),
      '這 15% 來自 43 對小盲整段下注範圍，和第一張圖小盲拿 43 時剛好接近。雙方前面選過的行動不同，不能拿一家的數字替另一家算。')},
    {title:'把河牌那次下注的選擇還給雙方',paragraphs:[
      '先算一個假設值。把大盲的攤牌權益乘上 32bb，再扣掉現在要付的 8bb。43 大約虧 3.19bb，KQ 反而賺 4.75bb。再把原解的跟注 EV 放在旁邊，兩手的高低順序整個顛倒。',
      '河牌能繼續下注，43 做成順子時還有機會多收一筆。沒補到，對方過牌時也可以考慮詐唬。KQ 的一部分權益則來自現在領先的高牌，若對手河牌再打，想贏這些牌還得付錢抓詐唬。',
      '這兩個差距把河牌所有可能的打法一起算進去。手上沒有逐張河牌的下注表，不能把 43 多出來的四個多 bb 全部當成中了順子以後收到的錢。',
    ],chart:chart('大盲跟注相對棄牌，兩種算法各差多少？',()=>['4c3c','KhQh'].flatMap(c=>[
      [boardText(c)+' 攤牌',round(32*holding(half,'BB',c).equity-8)],
      [boardText(c)+' 原解',difference(half,c,'C','F')],
    ]),'攤牌那列先假設河牌沒有下注。原解保留河牌的決策。KQ 還是可以跟，只是實際能賺到的比一路攤牌少得多。',[null,'call',null,'call'],'bb')},
    {title:'對手拿什麼，會讓河牌特別難打？',paragraphs:[
      '把小盲前面會打 8bb 的兩手牌攤開。對上 A♠️Q♠️，大盲的 K❤️Q❤️ 河牌來 K 還是輸一對 A，來 Q 則撞上兩對。4☘️3☘️ 反而有四張 5 能贏。',
      '對上 4♠️3♠️，兩組 43 一路平分。KQ 則有 34 張河牌能贏。也就是說，KQ 最想保住的那一大塊勝率，恰好來自對方可能繼續詐唬的牌。實戰要先想好自己能用哪些河牌接下一槍。',
    ],chart:chart('假設小盲攤開底牌，大盲對這一手的權益',()=>['AsQs','4s3s'].flatMap(o=>
      ['4c3c','KhQh'].map(c=>[handClass(c)+' 對 '+handClass(o),duel(nodes[half].board,c,o)])),
      '固定兩家底牌後，各有 44 張可能河牌，平手分半。這是拆解權益來源的兩個例子，不能拿兩列平均代替整個下注範圍。')},
  ],
  rule:'面對還沒打光的下注，先用底池賠率算一次直接攤牌，再分開看哪些勝率很難帶到攤牌、哪些改善以後還能多收錢。',
  transfer:'要是跟這一注剛好全下，還能照著這手 43 全跟嗎？',
  resolution:'假設同樣要付 8bb 爭 32bb，而且對手下注範圍不變，15% 就不夠。實戰改變後手也會改變他的下注牌，先重算範圍，再用 25% 做判斷。',
};

const nineFour={
  id:'turn-price-blinds-nine-four',title:'94s 幾乎每次都打，怎麼在下注範圍裡反而更少見？',
  tags:[...tags,'94s','雙過','隔離加注','SRP','範圍建構'],
  ...evidence(isolate,'9d4d',open),
  intro:'兩家各有 30bb，小盲拿 9🔷4🔷。翻牌 7🔷6☘️5☘️ 雙方過牌，轉牌 9☘️。底池 8bb，小盲剛中頂對，手上的 4 還連著公牌的 5、6、7。現在考慮先打 2bb。',
  question:'假如大盲已經看到這筆 2bb，在哪條行動線比較容易碰到這組 94？',
  feedback:'一手是小盲自己開到 3.5bb，大盲跟。另一手小盲先補盲，大盲隔離到 3.5bb，小盲跟。兩次錢都放得一樣多，答案卻會隨你是從小盲還是大盲這一邊看而改變。',
  sections:[
    {title:'小盲手上已經有 94，先看他怎麼選',followCombo:'9d4d',paragraphs:[
      '小盲自己開池，翻牌雙過後，這組 94 還有七成多過牌。換成先補盲再跟隔離，到了轉牌卻幾乎每次都打 2bb。兩次都能打更小、打更大，甚至連選單都一樣。',
      '從小盲手上的牌出發，這樣比沒有問題。但大盲看到下注，得先往前追。小盲原本拿到這組牌，有多常用這種方式走到轉牌？',
    ],chart:chart('已經拿著 9🔷4🔷 到了轉牌，小盲打 2bb 的比例',()=>paired(open,isolate,'',id=>rate(id,'9d4d')),
      '兩列的分母都只剩這組 94。若把小盲的其他牌也算進來，整體打 2bb 的頻率分別是 15.4% 和 29.3%。','raise')},
    {title:'翻前分到兩條路上的 94，差了將近九倍',paragraphs:[
      '同花 94 在小盲有 82% 直接開到 3.5bb。翻牌拿這組方塊的 94，大約 95.5% 過牌。只算小盲自己的選擇，原本一組牌剩下 0.82 乘 0.955，約 0.783 組。',
      '小盲先補盲，碰到大盲隔離還要再選一次。到看翻牌時，這條路只分到 0.094 組。翻牌再乘上過牌的比例，剩下不到 0.09 組。就算轉牌全部打出去，數量也追不上另一邊的四分之一。',
      '如果想知道大盲碰到這手牌的機會，還要把小盲其他下注的牌都放回去，並逐組排除跟大盲底牌衝突的發牌。還沒指定大盲手牌時，9🔷4🔷 在兩邊 2bb 下注裡分別占約 0.58% 和 0.15%。',
    ],chart:chart('只算小盲自己，這一組牌還剩多少？',()=>[open,isolate].flatMap((id,i)=>{
      const line=i?'跟隔離':'自己開';
      return [[line+' 注前',round(suitDecision(parent(id),'9d4d').reach,4)],
        [line+' 打 2',round(holding(id,'SB','9d4d').reach,4)]];
    }),'直接開池留下約 0.197 組下注，跟隔離只有約 0.088 組。這是小盲這一手的分量，還沒乘大盲走這條路的機率。',[null,'raise',null,'raise'],' 組')},
    {title:'頂對踢腳這麼小，還有誰願意付錢？',paragraphs:[
      '固定小盲就是 9🔷4🔷。大盲拿 K🔷Q❤️，兩次都幾乎全蓋。換成 J🔷7❤️，兩次卻都至少有 98% 願意跟。小盲現在領先的一對 7，確實可以收到錢。',
      '不過這張 9 也讓任何一張 8 成順，兩張梅花已經成花。大盲跟進來，94 對整段跟注牌只剩五成出頭。遇到加注，還會再往下掉。',
      '大盲在小盲開池那手約有 13.8% 加注，隔離那手則是 12.4%。把這筆 2bb 當成薄價值時，要連被加注、自己沒位置打河牌的代價一起算。',
    ],chart:chart('固定 9🔷4🔷 打 2bb，被跟和被加後的攤牌權益',()=>['call','raise'].flatMap((k,i)=>
      paired(open,isolate,i?' 遇加注':' 被跟',id=>equity(id,'9d4d',k))),
      '只看大盲跟注的牌，兩次只差不到半個百分點。前面下注率差了七十多個百分點，光看被跟後的權益很難猜到。')},
    {title:'看到兩頭聽順，先把 3 和 8 分開',paragraphs:[
      '假設大盲是 A❤️9❤️。河牌發 3，小盲可以拿 4 接上公牌，排出 3 到 7 的順子。河牌發 8，整張牌面自己就是 5 到 9 的順子，這次兩家平分。',
      '把大盲改成 T❤️9♠️。同樣是踢腳比你大，這次 8 卻讓大盲用 T 做成更大的順子。兩手大盲都會跟這筆小注，但四張 8 從平分變成全輸。',
      '再換成大盲拿 T❤️8🔷，已經是 T 高順。你就算補到 3 也贏不了。算能改善的河牌以前，得先分清楚現在輸給什麼。',
    ],chart:chart('固定兩家底牌，9🔷4🔷 對大盲各有多少權益？',()=>face(['Jd7h','Ah9h','Th9s','Th8d'],c=>
      duel(nodes[isolate].board,'9d4d',c)),
      '碰到 A9 和 T9，能獨贏的都只有四張 3 和三張 4。多出四次平分，等於在 44 張河牌中多拿兩個完整底池。')},
    {title:'打得勤，代表可以打大一點嗎？',paragraphs:[
      '兩條線裡，大盲各有一批較弱的對子願意補 2bb。價格加倍後，那些對子還會不會繼續，得重新評估。這裡只看到面對 2bb 的逐手回應，換價後可以先看小盲的行動 EV。',
      '跟隔離那手，打 2bb 比過牌多賺約 0.043bb，打 4bb 卻比過牌少賺。小盲自己開池那手，2bb 和過牌幾乎沒有差距，打 4bb 的代價反而更明顯。',
    ],chart:chart('小盲的 94 選兩個尺寸，各比過牌多賺多少？',()=>['R2','R4'].flatMap((k,j)=>
      paired(open,isolate,j?' 打 4':' 打 2',id=>difference(parent(id),'9d4d',k,'X'))),
      '正值表示比過牌多賺。實戰先劃出值得收薄價值的價格，再考慮怎麼混頻。約 0.001bb 的差距可能落在收斂誤差內。',null,'bb')},
  ],
  rule:'自己拿到一手牌，查它在這一步怎麼選。想知道對手打出來有多少這種牌，從前幾街留下的組合算起。',
  transfer:'大盲如果手上拿著 9🔷，還可以直接套用剛才的 0.58% 和 0.15% 嗎？',
  resolution:'這組方塊 94 已經不可能出現。其他花色還得各算一次，像是 9☘️ 已經在公牌上，同花 94 原本的四組也湊不齊。',
};

// On A-6-2-9, one matching rank and an unpaired kicker means exactly one
// board pair. Exclude pocket pairs and hands paired with a second board rank.
function pairCalls(c,rank){
  let mass=0;
  const call=ix(overbet,'C');
  for(const {combo,reach,freq} of answers(overbet,c)){
    if(combo.includes(rank)&&combo[0]!==combo[2]&&combo.match(/[A962]/g).length===1)
      mass+=reach*freq[call];
  }
  return round(mass,2);
}

const catchers=['Kc2c','8c6c','6c5d','Kh6c'];
const over={
  id:'turn-price-blinds-overbet',title:'小盲打了 1.5 倍池，AJ 和兩對各收得到幾組跟注？',
  tags:[...tags,'補盲底池','超池下注','阻擋效應','抓詐唬'],
  ...evidence(overbet,'AhJs'),
  intro:'30bb，小盲補齊，大盲過牌。翻牌 A🔷6♠️2❤️，小盲打 1bb 被跟，轉牌發 9☘️。底池 5bb，小盲拿 A❤️J♠️，幾乎次次打到 7.5bb。換成 9♠️6❤️，明明多中了一對，卻只有約 15% 打這麼大。',
  question:'常聽到兩對會擋住一對 9 和一對 6，少收一些錢。可是大盲看到超池，真的會拿這些牌跟嗎？',
  feedback:'先把兩件事分開。大盲有機會拿到幾組一對 6，是發牌的問題。他拿到以後願意付多少次 7.5bb，得把面對這個價格的跟注率也乘進來。',
  sections:[
    {title:'拿兩對，被跟以後確實贏得更多',followCombo:'AhJs',paragraphs:[
      '先讓小盲兩手都打 7.5bb。只看大盲會跟的牌，AJ 攤牌能分到約 82.6%，96 有 84.7%。如果每次都有人付錢，想把池子做大的理由很充分。',
      '但小盲從 AJ 換成 96，大盲的跟注率少了將近四個百分點。把各組牌走到這一步的分量加起來，願意跟注的從約 187 組掉到 163 組。',
      '要注意分母也換了。拿掉 A❤️ 和 J♠️，跟拿掉 9♠️ 和 6❤️，影響的大盲牌可不一樣。這裡算的是固定小盲手牌以後，對手所有可能的回應。',
    ],chart:chart('固定小盲的底牌打 7.5bb，大盲會跟多少？',()=>face(['AhJs','9s6h'],c=>share(overbet,c,'call')),
      '兩對被跟以後更有利，卻比較難收到跟注。接著把少掉的跟注拆開看，才知道這兩張阻擋牌擋到了哪裡。','call')},
    {title:'一對 9 跟得動，一對 6 開始挑踢腳',paragraphs:[
      '先把大盲剛好一對 9 的牌挑出來。像 Q9 算，A9 已經兩對，99 是三條，都不算。小盲拿 AJ 時有約 52.46 組一對 9，這一批全部跟。換成 96，只剩約 36.3 組。',
      '一對 6 就不同了。小盲拿 AJ，對手原本約有 68 組，真的付錢只剩 44 組左右。拿 96，那批跟注又只剩約 31 組。',
      '兩群加起來少了接近 30 組，比前面整體少掉的還多。因為 96 沒有 A，對方其他類型的跟注也會補回一部分。不能把兩群的減少直接當作全部的損失。',
    ],chart:chart('只算大盲付了 7.5bb 的單對組合',()=>['9','6'].flatMap(rank=>
      ['AhJs','9s6h'].map(c=>[c[0]+c[2]+' 對一對 '+rank,pairCalls(c,rank)])),
      '每組牌按原本走到轉牌的權重乘上跟注比例。先排掉跟小盲衝突的手牌，再加總。','call',' 組')},
    {title:'有些底對比一對 6 更願意跟',paragraphs:[
      '換到大盲，不知道小盲的底牌了。拿 K☘️2☘️ 對整段超池下注，攤牌權益約 48.4%，8☘️6☘️ 有 51.5%。如果只按目前牌力或權益排隊，會把哪一手排在前面？',
      '解裡 K2 幾乎全跟，86 卻蓋掉九成多。這裡只有一張公牌是梅花，兩手都沒在聽同花。再換成 K❤️6☘️，跟注又回到百分之百。',
      '例如對上 9♠️6❤️，K2 河牌來 K 或 2 都能贏。86 河牌來 8，還是輸給更大的兩對。來 6，對方用 9 和 6 做成葫蘆。抓詐唬時除了現在能贏誰，也得看落後時還有哪些河牌能幫忙。',
    ],chart:chart('大盲拿到這手牌，面對超池的跟注率',()=>face(catchers,c=>freq(overbet,c,'C')),
      '這些跟注率已經把小盲所有會打超池的牌算進去。剛才的 96 是其中一種可能，還不足以單獨決定哪手要跟。','call')},
    {title:'丟掉一對 6，實際省下多少？',paragraphs:[
      '跟 7.5bb 能爭 20bb。如果河牌沒有下注，拿回 37.5% 就夠。實際跟完還有 20.5bb，能不能把手上的一對帶到攤牌，跟河牌願意再付多少有關。',
      '8☘️6☘️ 的跟注 EV 和棄牌幾乎沒有差距。換成 6☘️5🔷，跟注就真的要少賺約 0.14bb。K❤️6☘️ 的跟注則多賺約 0.20bb。三手同樣有一對 6，先把兩端分出來，中間那格不用硬背。',
    ],chart:chart('大盲跟 7.5bb 比棄牌多賺多少？',()=>face(catchers,c=>difference(overbet,c,'C','F')),
      '86 只差約 0.002bb，可能受收斂精度影響。看到它九成多棄牌，不代表偶爾跟一次會付出很大代價。',null,'bb')},
    {title:'回到超池的另一端，5 高真能偷得到嗎？',paragraphs:[
      '小盲換成 5☘️4❤️，有八成多打 7.5bb。大盲 K♠️8❤️ 在這裡全蓋，跟下去比蓋牌少賺約 2.88bb。對上這手 K 高，小盲原本只有四張 3 和各三張 5、4 能反超，讓對手現在蓋掉很有價值。',
      '如果被跟以後完全拿不回錢，打 7.5bb 搶 5bb 得成功六成才打平。固定小盲拿 54，實際只逼出約 57.6% 棄牌。但被跟還有約 11.8% 攤牌權益，也還有河牌可以打。這手牌最後的下注 EV 略高於過牌。',
    ],chart:chart('小盲打超池相對過牌的 EV 差',()=>face(['5c4h','AhJs','9s6h'],c=>difference(parent(overbet),c,'R7.5','X')),
      '54、96 跟過牌都差不到 0.01bb。AJ 的優勢反而清楚一些。這幾手都不能只憑下注頻率推算少打一次會損失多少。',null,'bb')},
  ],
  rule:'打大注以前，先列出兩種比自己差、可能跟到底的牌，再把手上的牌扣掉。抓詐唬則要重新算，別把下注者已知的兩張牌也帶進去。',
  transfer:'如果對手面對超池連一對 9 都常蓋，AJ 和 54 還會一起受益嗎？',
  resolution:'54 能多逼走原本很難贏的牌。AJ 卻少收了一筆原本有機會拿到的跟注。先檢查對手會不會拿同一批 9 跟較小的下注，再考慮把價值牌用的尺寸往下調。',
};

const flushes=['Ac4c','Ac7c','Kc4c','Kc7c'];

// The shared Ac removes the same cards. The two residual sets below are
// disjoint; 7c4c is impossible against either holding.
function exposed(c,card){
  const rows=answers(pot,c).filter(r=>r.combo.includes(card));
  return ['C','R'].map(code=>{
    const amount=rows.reduce((sum,r)=>sum+r.reach*r.freq.reduce((s,f,i)=>
      s+(nodes[pot].actions[i].code.startsWith(code)?f:0),0),0);
    return [boardText(card)+(code==='C'?' 跟注':' 加注'),round(amount)];
  });
}

const flush={
  id:'turn-price-blinds-flush',title:'A 高同花擋住同花順，為什麼反而少打滿池？',
  tags:[...tags,'補盲底池','同花','同花順','阻擋效應','取價'],
  ...evidence(pot,'Ac4c'),
  intro:'30bb，小盲補盲，大盲過牌。翻牌 7🔷6☘️5☘️，小盲過牌，大盲打 2bb，小盲跟。轉牌 9☘️，底池 7bb，小盲再過。你在大盲，手上有 A☘️，另一張也是梅花。',
  question:'大盲拿 A☘️7☘️，對手不可能有 8☘️7☘️ 的同花順。換成 A☘️4☘️，最怕的牌還在。要選一手打滿池，哪一手合適？',
  feedback:'小盲的 8☘️7☘️ 確實會走到這裡，面對滿池還全部平跟。可是手裡拿走 7☘️，消失的也包括一批遠不如你的牌。兩邊都要算過，才看得出這張 7 是幫忙還是添麻煩。',
  sections:[
    {title:'先把兩組 A 高同花排在一起',followCombo:'Ac4c',paragraphs:[
      '還沒下注，A☘️7☘️ 對小盲整段過牌範圍有約 99% 攤牌權益，A☘️4☘️ 約 97.9%。如果只照權益從高往低把牌放進滿池，應該會先選有 7 的。',
      '實際上 A☘️4☘️ 幾乎全打滿，A☘️7☘️ 打滿不到四成。把 A 都換成 K，差距依然很大。先別把剩下的頻率全當成過牌，A☘️7☘️ 也常打 2.3bb 或 4.6bb。',
    ],chart:chart('大盲成了同花，打 7bb 的比例',()=>face(flushes,c=>rate(pot,c)),
      '同樣換掉一張 7☘️，A 高和 K 高兩組都更常打滿池。接著先確認多收得到哪一種跟注。','raise')},
    {title:'少碰到同花順，有沒有多收到跟注？',paragraphs:[
      '固定大盲打 7bb，現在只換他手上的第二張牌。拿 A☘️4☘️，對方約有 55 組平跟。換成 A☘️7☘️，掉到約 47 組，少收八組多。',
      '確實，A☘️7☘️ 被跟後還有約 98.2% 權益，A☘️4☘️ 降到 95.9%。把最大那手擋掉有好處。代價是小盲從約 51.5% 棄牌升到 56.5%，有機會付你一大注的人也少了。',
    ],chart:chart('固定大盲底牌打滿池，小盲平跟的比例',()=>face(flushes,c=>share(pot,c,'call')),
      'K 高同花也是沒拿 7☘️ 的那手比較常被跟。先看占比找方向，下一步再把跟注少了幾組算清楚。','call')},
    {title:'八組多的差距，怎麼只看兩張牌就算得出來？',paragraphs:[
      '兩手都有 A☘️。小盲既沒拿 7☘️ 也沒拿 4☘️ 的牌，兩邊都能出現，面對同一筆下注也照原來的策略回應。7☘️4☘️ 則兩邊都不可能。剩下的差異剛好只分成兩群。',
      '大盲拿 A☘️4☘️，留下小盲有 7☘️ 的牌。按每組到達的分量乘上跟注比例，這群貢獻約 8.76 組跟注。大盲換成 A☘️7☘️，留下有 4☘️ 的牌，卻只換回約 0.43 組跟注。',
      '再看加注，方向相反。有 4☘️ 的這群比有 7☘️ 的多加約一組。對 A 高同花來說，被加注還可能多收錢，所以前面少掉的八組跟注，不能一組就當成少賺 7bb。',
    ],chart:chart('只看小盲留下的那一群，各有幾組跟或加？',()=>[
      ...exposed('Ac4c','7c'),...exposed('Ac7c','4c'),
    ],'標籤是小盲手裡的梅花。兩列跟注相減，正好還原整批平跟相差的 8.33 組。若拿跟注率相減，兩邊分母不同，就沒有這麼算的理由。',['call','raise','call','raise'],' 組')},
    {title:'拿到一張 7☘️，為什麼這麼容易跟？',paragraphs:[
      '小盲拿 T🔷7☘️，現在有一對 7，還聽同花。河牌只要來 8，T 就能接成更大的順子。尤其 8☘️ 來了，手上的 7☘️ 會把公牌連成 5 到 9 的同花順。',
      '換成 K🔷7☘️，河牌來一張非梅花的 8，公牌自己就有順子，手上的 K 卻不能再往上接。換成 K🔷4☘️，連現在的一對也沒了。這三手牌碰到滿池，從全跟、跟六成左右，一路降到完全不跟。',
      '也有例外。T❤️4☘️ 只跟不到一成，另外九成多卻加到 17.5bb。看跟注率時，別把這手也算進被打蓋的牌。跟和加的 EV 差不到 0.003bb，實戰不用追那個加注比例。',
    ],chart:chart('小盲面對滿池，這些牌有多常平跟？',()=>face(['Td7c','Kd7c','Th4c','Kd4c'],c=>freq(pot,c,'C')),
      '對上大盲實際的 A☘️4☘️，T🔷7☘️ 和 K🔷7☘️ 都只剩一張 8☘️ 能贏。小盲決定跟不跟時，面對的卻是大盲所有會打 7bb 的牌。','call')},
    {title:'拿 A 高同花，選錯尺寸有多傷？',paragraphs:[
      'A☘️4☘️ 打滿池比過牌多賺約 0.345bb，看起來差很多。再把小注放回來看，打 2.3bb 其實只比打滿少約 0.004bb。過牌放掉一整街和下注少收一點，代價差很遠。',
      'A☘️7☘️ 則是打滿和過牌幾乎沒差，打 2.3bb 還略高一些。實戰遇到願意跟小注、碰到滿池卻連一對帶聽牌都放掉的對手，可以先檢查另一個尺寸能多留多少付錢的牌。',
    ],chart:chart('大盲打滿池相對過牌的 EV 差',()=>face(flushes,c=>difference(parent(pot),c,'R7','X')),
      '差距很小時頻率可能受收斂影響。這張圖只跟過牌比，不能拿來判斷打滿一定比所有小注好。',null,'bb')},
  ],
  rule:'拿強牌想收錢，先數自己擋到幾組更強的牌，再數一起擋掉的跟注和加注。阻擋牌的價值取決於對方原本會怎麼打。',
  transfer:'如果小盲翻牌碰到 2bb 就常拿一對 7 加注，前面的差距還會一樣嗎？',
  resolution:'那些牌會有一部分提早離開平跟範圍。重算轉牌時，先從有 7☘️ 的那群扣掉，不能再照搬八組多的差距。',
};

// The blinds have put in 3.5 + 6 each. With the 1bb ante the final pot
// is 61bb, whether SB leads all in or first checks and raises the 5bb bet.
const left=20.5,full=61;
function jamParts(c){
  const {call,fold}=replyEquity(shove,c);
  return [[boardText(c)+' 對手蓋',round(20*fold.share,2)],
    [boardText(c)+' 對手跟',round(call.share*(full*call.equity-left),2)]];
}

function aceMass(c,kicker){
  const live=legalReplies(c,seatRows(shove,'SB'));
  return round(live.reduce((s,r)=>s+(r.key.startsWith('A'+kicker)?r.reach:0),0),4);
}

const jam={
  id:'turn-price-blinds-jam',title:'一對 7 先推滿，怎麼輪到 AA 還要挑花色接？',
  tags:[...tags,'隔離加注','全下','AA','底池賠率','阻擋效應'],
  ...evidence(shove,'Kd7c',quarter),
  intro:'30bb，小盲補盲跟了大盲加到 3.5bb 的隔離加注。翻牌 7🔷6☘️5☘️，小盲先打 6bb，大盲跟。轉牌 9☘️，底池 20bb，兩人各剩 20.5bb。小盲拿 K🔷7☘️，一對 7 帶一張梅花，直接打光。',
  question:'大盲只有約 43% 會蓋。被跟的時候，小盲又只分得到約四分之一的底池。兩邊都不到一半，這手牌怎麼還能推？',
  feedback:'先把眼前的 20bb 和要再投入的 20.5bb 分清楚。對手棄牌，已經在底池裡的錢全部拿走。對手跟了，也只會輸掉自己接下來放進去的那一份。',
  sections:[
    {title:'把兩種結果各算一次',followCombo:'Kd7c',paragraphs:[
      '先固定小盲拿 K🔷7☘️。打光以後，排掉大盲不可能拿到的牌，他約有 43.2% 棄牌。把這個機會乘上原本的 20bb，平均貢獻約 8.64bb。',
      '另外約 56.8% 被跟，底池變成 61bb。K7 對這批牌有約 25.4% 攤牌權益，乘上 61bb 以後扣掉自己新放的 20.5bb，單看被跟一次大約要虧 5bb。再乘上被跟機率，攤回每一次推，這部分約負 2.84bb。',
      '換成 9🔷7☘️，兩對也帶一張梅花。大盲蓋掉的頻率只多了一點，真正拉開差距的是被跟還有約 45.1% 權益。雖然仍不到五成，能分回的籌碼已經超過自己新放進去的錢。',
    ],chart:chart('小盲每推一次，兩種結果各貢獻多少？',()=>['Kd7c','9d7c'].flatMap(jamParts),
      '每列已經乘過發生機率。同一手的兩列相加，就是推的 EV。跟注那列有正有負，不能把對手願意付錢一律當成好消息。',['fold','call','fold','call'],'bb')},
    {title:'推賺 5.8bb，過牌又能賺多少？',paragraphs:[
      '拿 K7 推，兩部分加起來約賺 5.81bb。這是從轉牌還沒行動的時候算，翻前和翻牌已經投入的都不再扣一次。',
      '但小盲現在不用付錢就能過牌。手上的一對可能領先，來一張梅花也可能改善。把過牌能賺的 5.61bb 扣掉，選擇推實際多賺約 0.20bb。換成 97，推比過牌多約 0.41bb。',
      '而且還能只打 10bb。K7 這條路約有 5.66bb 的 EV，比過牌高。要判斷少打這次全下的代價，得先說原本會改選哪一個動作。',
    ],chart:chart('小盲同一手牌，過牌和直接推的 EV',()=>['Kd7c','9d7c'].flatMap(c=>
      ['X','RAI'].map((k,i)=>[boardText(c)+(i?' 推':' 過牌'),round(suitDecision(parent(shove),c).ev[ix(parent(shove),k)],2)])),
      '兩手都全推，背後的收益來源卻不一樣。K7 被跟時整體虧錢，97 在兩種結果都能賺。',['call','jam','call','jam'],'bb')},
    {title:'換到大盲，真的有一組 AA 剛好壓線',paragraphs:[
      '大盲不知道小盲的底牌。只知道他推了 20.5bb，自己要付一樣多，最後爭 61bb。跟完沒有下一次下注，打平需要的權益就是 20.5 除以 61，約 33.607%。',
      'A♠️A❤️ 對上小盲整段全下範圍，只有約 33.617%。兩者差了約 0.01 個百分點，跟一次只比蓋多賺約 0.007bb。換成 K❤️K🔷 卻稍微低於門檻，跟下去約虧 0.081bb。',
      '拿 A🔷A☘️ 就輕鬆得多。除了擋住小盲可能拿到的 A 高同花，自己再來一張梅花也能改善。比較不直覺的是，沒有梅花的 A❤️A🔷 竟然也比 A♠️A❤️ 多賺約 0.43bb。',
    ],chart:chart('大盲對小盲全下範圍的權益，門檻約 33.607%',()=>face(['AsAh','AhAd','AdAc','KhKd'],c=>pct(holding(shove,'BB',c).equity,3)),
      '這裡刻意多留兩位小數。A♠️A❤️ 跟門檻若都只顯示 33.6%，就看不出哪一邊略高。真正在桌上，這組牌接近無差異。')},
    {title:'黑桃和方塊都不能補花，為什麼還有差？',paragraphs:[
      '固定手上一張 A❤️，另一張先拿 A♠️。小盲的 A🔷7☘️ 可以推，A♠️7☘️ 已經不可能出現。大盲換成拿 A🔷，這兩手就交換了。',
      '這裡還有一個容易看反的地方。小盲拿 A♠️7☘️ 到轉牌，大約 89% 推，比 A🔷7☘️ 的 98% 少。但兩手走到轉牌各剩 0.31 組和 0.19 組。乘回去，大盲留下 A♠️，反而多遇到約 0.09 組 A7，另外還少碰約 0.05 組已經有順子的 A8。',
      '對上一對 7 帶 7☘️，沒有梅花的 AA 還分得到七成多。換成 A 帶 8☘️，只剩很少的平分機會。這兩群的分量都小，但大盲手上的 AA 已經貼著跟棄邊界，連這種差距都值得查。',
    ],chart:chart('排掉大盲兩張 A，小盲推的 A7 和 A8 各剩幾組？',()=>['7','8'].flatMap(k=>
      ['AsAh','AhAd'].map(c=>[boardText(c)+' 對 A'+k,aceMass(c,k)])),
      '這兩群是用來找差距的例子，沒有把其他 Ax 全算進去。核對跟注 EV 時，仍用上一張圖的完整全下範圍。',null,' 組')},
    {title:'小盲先過，大盲打 5bb 被推，還要 33.6% 嗎？',paragraphs:[
      '同樣是兩家各剩 20.5bb，這次小盲先過牌。大盲拿 A🔷A☘️ 幾乎每次都打 5bb。小盲如果接著全下，大盲已經投了 5bb，現在只要再跟 15.5bb。最後還是 61bb，門檻降到約 25.4%。',
      '還有一個變化。小盲直接推和過牌再推的牌不同，大盲拿同一組 AA，權益從約 51.7% 降到約 39.3%。要是只改跟注金額、沿用前面的權益，就會高估這次跟注能賺多少。',
      '換成大盲拿 A❤️4🔷，也幾乎每次打 5bb。面對小盲的過牌全下，權益卻只剩約 10.5%。能打這一小注和願意把剩下的籌碼放完，是兩個決定。',
    ],chart:chart('大盲已打 5bb，被推後跟注相對棄牌的試算',()=>face(['AdAc','Ah4d'],c=>
      round(full*replyEquity(quarter,c).raise.equity-(left-5),2)),
      '小盲這裡只有全下一個加注尺寸。用被推後的攤牌權益乘 61bb，再扣掉還要付的 15.5bb。這是打光後的算式，沒有假定大盲實際跟幾成。',null,'bb')},
  ],
  rule:'跟完剛好打光，先算還要多付多少，接著只留對手走這條線的牌，再扣掉自己手上的阻擋牌。',
  transfer:'對手如果少推一些 A7 這種一對帶聽牌，哪一組 AA 最值得先重算？',
  resolution:'A♠️A❤️ 原本剛好壓線。假設其他牌不變，對手少推一批它能贏七成多的牌，平均權益就會掉。能不能繼續跟，取決於實際少掉幾組。',
};

export const turnPriceBlinds=[sevens,gutshot,nineFour,over,flush,jam];
