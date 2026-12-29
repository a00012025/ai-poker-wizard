import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {familyBoards,familySpots} from '../../family-compare.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

// On this pair of lines the four-bettor acts first in one pot and last in the other.
function table(board){
  const co='f80-co-btn-'+board,sb='f80-lj-sb-'+board;
  return {co,btn:co+'-X',sb,lj:sb+'-X'};
}
const king=table('Ks7d2h'),mono=table('Ks7s2s');
const ace=table('Ad6s2h'),wet=table('Ah6d4h');
const dryBtn=ace.co+'-B',drySb=ace.sb+'-B';
const wetBtn=wet.co+'-vs-R4p45',wetSb=wet.lj+'-vs-R4p6';
const trips=table('KhKdKc'),queens=table('QhQd6h'),jacks=table('Jh8h8d');
const one=table('Th8d7c'),two=table('Jh9d7c');
const run=table('7d6c5c'),small=table('9h7h3d');
const smallCo=small.btn+'-vs-R11p1',smallSb=small.lj+'-vs-R4p6';
const jack=table('Jd5h3h'),broad=table('KhTd5h');

const round=(v,d=2)=>+v.toFixed(d);
const pct=(v,d=2)=>round(100*v,d);
const price=(id,part)=>nodes[id].pot===44.5?{10:4.45,25:11.1,50:22.25}[part]:{10:4.6,25:11.5,50:23}[part];
const index=(id,part)=>{
  const code=typeof part==='number'?'R'+price(id,part):part;
  const i=nodes[id].actions.findIndex(a=>a.code===code);
  if(i<0)throw Error('Unknown 4bet option '+id+' '+code);
  return i;
};
const fraction=(id,part,combo)=>{
  const i=index(id,part);
  return combo?suitDecision(id,combo).freq[i]:nodes[id].actions[i].freq;
};
const rate=(id,part,combo)=>pct(fraction(id,part,combo));
const bet=(id,combo,d=2)=>pct(1-fraction(id,'X',combo),d);
const equity=(id,combo)=>pct(suitDecision(id,combo).equity);
function gain(id,combo,part,base='X'){
  const {ev}=suitDecision(id,combo);
  return round(ev[index(id,part)]-ev[index(id,base)],4);
}
function spr(id,part){
  const put=part?price(id,part):0;
  const spot=familySpots.find(s=>id.startsWith(s.id+'-'));
  return round((spot.behind-put)/(spot.pot+2*put));
}

// Reach is the seat's own weight. For estimates after a check, also
// condition on the check and physically remove the hero's two cards.
function share(id,match,hero='',checked=false){
  const x=index(id,'X');
  let total=0,yes=0;
  for(const {combo,reach,freq} of suitDecisions(id)){
    if(hero.includes(combo.slice(0,2))||hero.includes(combo.slice(2)))continue;
    const w=reach*(checked?freq[x]:1);
    total+=w;
    if(match(combo))yes+=w;
  }
  return pct(yes/total);
}
const strongT87=c=>['TT','88','77','T8','T7','87','J9','96'].includes(handClass(c).slice(0,2));
const strongJ97=c=>['JJ','99','77','J9','J7','97','T8'].includes(handClass(c).slice(0,2));
const aboveTens=c=>['JJ','QQ','KK','AA'].includes(handClass(c));
const pocketJacks=c=>handClass(c)==='JJ';
const aceKing=c=>c.includes('A')&&c.includes('K');
const aces=c=>handClass(c)==='AA';
const premium=c=>['AA','KK','AKo','AKs'].includes(handClass(c));
const weakAceOnA62=c=>handClass(c).startsWith('A')&&!'AK62'.includes(handClass(c)[1]);
const kingQueen=c=>c.includes('K')&&c.includes('Q');
const heartDraw=c=>c[1]==='h'&&c[3]==='h';
const flush=c=>c[1]==='s'&&c[3]==='s';
const nutDraw=c=>c.includes('As')&&!flush(c);

function lesson(key,combo,lead,boards,{tags,sections,replies=[],...copy}){
  const nodeIds=[...new Set([lead,...boards.flatMap(b=>Object.values(b)),...replies])];
  const [,a,b,board,x]=lead.split('-');
  const family=familyBoards.find(f=>f.board===board).id;
  const focus=handClass(combo);
  const flopStudy={axis:'board',spot:'f80-'+a+'-'+b,family,role:x?'ip':'oop',hand:focus,combo};
  return {id:'flop-four-'+key,tags:['Chip EV','80bb','4bet','CO','BTN','LJ','SB',...tags],
    nodeIds,spectrum:lead,focus,flopStudy,...copy,
    sections:[{...sections[0],followCombo:combo},...sections.slice(1)]};
}

export const flopFourLessons=[
  lesson('price','QhQc',king.co,[king],{
    title:'80bb 拿 QQ，4bet 底池翻出 K，打 25% 底池有什麼用？',
    tags:['SPR','K high','QQ','下注尺度'],
    holding:'QhQc',
    intro:'CO 拿 Q❤️Q☘️ 開到 2.3bb，BTN 加到 8bb，兩個盲位都棄牌。CO 回加到 21bb，BTN 跟注。翻牌 K♠️7🔷2❤️，最不想看到的高張來了一張。現在打 11.1bb，哪些比 QQ 差的牌還會想跟注？',
    question:'如果換成 LJ 拿同一手 QQ，對上小盲的 3bet，打到同一張翻牌，能沿用剛才的下注計畫嗎？',
    feedback:'先把兩個底池算完。兩桌的翻後籌碼都很快就能打光，不過，對手帶來的 AA 跟 AK 差很多。要決定 QQ 這筆下注想達成什麼，得把翻前的最後一次跟注拆開看。',
    sections:[
      {title:'只打 25% 底池，轉牌還剩幾個底池？',paragraphs:[
        'CO 這桌，兩人各放了 21bb，加上兩個盲位跟全桌前注，底池 44.5bb，後手 59bb。把有效後手除以底池，就是 SPR。這裡約 1.33，表示想在一街打光，得推超過一個底池。',
        '另一桌 LJ 也開 2.3bb，小盲加到 10.3bb，LJ 回到 22bb，小盲跟。小盲原本的半個盲注已經算在 22bb 裡，不要重複加。兩人各留 58bb，底池 46bb。假設兩桌各打約 25% 底池，對手都只跟。',
        'CO 打 11.1bb 被跟，轉牌剩 47.9bb，底池 66.7bb。LJ 打 11.5bb 被跟，轉牌剩 46.5bb，底池 69bb。光這麼小的一注，已經替 AK 或 AA 留好下一街推完的空間。QQ 也可以先打同樣的小注，等轉牌再決定。',
      ],chart:chart('打一筆 25% 底池被跟，後手還是底池的幾倍？',()=>[
        ['CO 翻牌',spr(king.co)],['LJ 翻牌',spr(king.lj)],
        ['CO 轉牌',spr(king.co,25)],['LJ 轉牌',spr(king.lj,25)]],
        '兩桌翻牌直接推都超過一個底池，轉牌再推只要約 70% 底池。這是跟注後的試算，轉牌要不要推還得看發了哪張牌。',null,' 倍')},
      {title:'BTN 拿 AA，翻前會把 80bb 都推進去嗎？',paragraphs:[
        '回到 BTN 面對 21bb 那一步。AKo 全部直接推，AA 卻全部跟注。小盲面對 22bb，拿 AA 則有 73% 先推，另外 27% 平跟。原本都是六組 AA，現在跟到翻牌的分別是六組和約 1.62 組。',
        '再把四家的 AA、KK、AK 加起來。先排除桌上三張牌，每一組乘上它走到這裡的權重，再除以這家全部手牌的權重。先不看自己的 QQ，也先不篩掉任何一家翻牌會下注的牌。',
        'LJ 在翻前拿 AA 面對 10.3bb 也只有 26.4% 加到 22bb。看起來放進來的 AA 很少，但這條線連 JJ 都只有 7.4% 會走。分母一縮，AA、KK、AK 加起來仍占四成多。小盲拿 TT 看到小注，要擔心的就是這一段。',
      ],chart:chart('K♠️7🔷2❤️ 上，各家 AA、KK、AK 占比',()=>[
        ['CO',share(king.co,premium)],['BTN',share(king.btn,premium)],
        ['LJ',share(king.lj,premium)],['SB',share(king.sb,premium)]],
        '這裡用逐花色表估計各家本身的範圍，極少出現的組合可能省略。BTN 留了全部 AA，這三類強牌合起來仍比 CO 少。')},
      {title:'這手 QQ 有位置，差別在哪裡？',paragraphs:[
        'CO 得先行動。只要過牌，BTN 可以拿 JJ check back，也可以拿一手 A high 下注。LJ 等到小盲過牌以後就簡單多了，自己再過，一定看得到轉牌。這兩種過牌的價值不一樣。',
        '先把整個範圍攤開。CO 在這張牌面只有 0.0241% 過牌。小盲則有約 98% 過牌，LJ 幾乎每次都有機會做這個決定。',
        '這也說明為什麼不能拿 BTN 遇到過牌時的下注頻率去估 CO 拿 QQ 過牌能誘到多少下注。假設自己常把 QQ 留在過牌裡，BTN 遇到的範圍早已經變了。原解裡那條極少出現的路，連各尺寸的 EV 都要保守看待。',
      ],chart:chart('先行者直接下注，與過牌後另一家下注的機率',()=>[
        ['CO 先動',bet(king.co,null,4)],['BTN 遇過牌',bet(king.btn,null,4)],
        ['SB 先動',bet(king.sb,null,4)],['LJ 遇過牌',bet(king.lj,null,4)]],
        '同一桌兩列各有自己的分母。尤其 BTN 那一列，必須先等到 CO 過牌，整桌打上千次也未必見得到一次。','raise')},
      {title:'想讓 JJ 難決定，QQ 需要推嗎？',paragraphs:[
        '假設 BTN 拿 JJ。CO 打 11.1bb，如果後面都過牌，只要分到約 16.6% 的底池就打平。若直接推 59bb，跟注全下需要約 36.3%。前者還得面對轉牌，後者跟完就攤牌。不能拿同一個勝率直接決定兩次要不要跟。',
        '看 25% 底池的實際回應。CO 打 11.1bb，BTN 的 JJ、TT 都會跟注。換成 LJ 打 11.5bb，小盲的 JJ 只跟 16.9%，TT 更只跟 6.5%。同樣拿 QQ，第一桌還能向這兩種對子拿價值，第二桌更多時候是讓它們棄牌，失去反超的機會。若直接推全下，這些牌還願不願意跟注，得另外看跟注全下的範圍。',
        '可以驗證的是自己這一手的代價。Q❤️Q☘️ 在 CO 打 11.1bb 比過牌多約 0.30bb，換成直接推就少了 1.55bb。LJ 這手對小盲過牌範圍有 69.6% 勝率，直接推也比 check back 差了三個多盲注。',
        '還是 LJ 看到小盲過牌，手上換成 A♠️A❤️。現在直接推比過牌多約 0.95bb，可是打 11.5bb 能多約 2.19bb。AA 贏得過頂對，也希望讓其他較弱的牌有機會跟第一注。',
      ],chart:chart('Q❤️Q☘️ 採用兩種尺寸，各比自己過牌多賺多少？',()=>[
        ['CO 四分之一',gain(king.co,'QhQc',25)],['CO 全下',gain(king.co,'QhQc','RAI')],
        ['LJ 四分之一',gain(king.lj,'QhQc',25)],['LJ 全下',gain(king.lj,'QhQc','RAI')]],
        '兩家都是小注有利、全下吃虧。能贏過對手大半個範圍，和希望對方現在就跟到 80bb，是兩個不同的判斷。',['raise','jam','raise','jam'],'bb')},
    ],
    rule:'先算小注被跟後留多少後手，再問加大會把哪些落後的牌趕走。低 SPR 的底池要打光很容易。需要多看一張牌時，翻牌可以先打小。',
    transfer:'如果換成 LJ 拿 A♠️A❤️，直接推的結果也比過牌差嗎？',
    resolution:'這手在相同位置推比過牌多約 0.95bb，打 11.5bb 卻能多約 2.19bb。連 AA 都有理由把一些較差的牌留到下一街。',
  }),
  lesson('spade','QsQc',mono.lj,[mono,king],{
    title:'K72 三張黑桃，QQ 多拿一張 Q♠️，哪一筆下注才開始划算？',
    tags:['同花面','QQ','阻擋效應','同花聽牌'],
    holding:'QsQc',
    intro:'LJ 拿 Q♠️Q☘️ 開到 2.3bb，遇到小盲 3bet 到 10.3bb，回加到 22bb，小盲跟。翻牌 K♠️7♠️2♠️，小盲過牌。底池 46bb，後手 58bb。這手牌除了有一對 Q，還能等第四張黑桃。',
    question:'把 Q♠️ 換成 Q❤️，只剩一對 Q。如果想讓小盲拿 JJ 或 TT 跟注，還該開一樣的價嗎？',
    feedback:'小盲有些 JJ 也能同花聽牌。假設小盲拿 J♠️J🔷，LJ 的 Q 是什麼花色，會決定下一張黑桃幫到誰。',
    sections:[
      {title:'先固定 K、7、2，看兩家一起換了什麼尺寸',paragraphs:[
        '另外找一桌 CO 對 BTN。CO 開 2.3bb，BTN 加到 8bb，CO 回到 21bb 被跟，底池 44.5bb，CO 先動。翻牌 K♠️7🔷2❤️ 時，兩桌的 4bet 玩家都有約四分之三打 25% 底池。',
        '把 7 和 2 都換成黑桃。小盲仍然幾乎每次過牌，CO 跟 LJ 仍各有九成七以上下注，金額卻一起往下調。CO 打 4.45bb 的頻率增加超過 50%，LJ 打 4.6bb 也增加了 20% 以上。',
        '這一注有多便宜？假設小盲拿 T❤️T🔷，補 4.6bb 就能看到轉牌。只要雙方之後都過牌，打平只需約 8.3% 勝率。麻煩在於下一張若又是黑桃，他還能不能把這手牌帶到攤牌？',
      ],chart:chart('同一組點數，4bet 玩家打十分之一池的比例',()=>[
        ['CO 彩虹',rate(king.co,10)],['CO 三黑桃',rate(mono.co,10)],
        ['LJ 彩虹',rate(king.lj,10)],['LJ 三黑桃',rate(mono.lj,10)]],
        'CO 直接下注，LJ 是等到小盲過牌才下注。圖中分母包含過牌和所有較大尺寸，才能看出多大一段範圍真的移到這筆小注。','raise')},
      {title:'如果轉牌來 4♠️，JJ 還能超車嗎？',paragraphs:[
        '假設小盲拿 J♠️J🔷。LJ 拿 Q❤️Q☘️ 時，轉牌來 4♠️，小盲成花，LJ 只剩一對。LJ 改拿 Q♠️Q☘️，這張 4♠️ 卻讓兩邊一起成花，Q♠️ 正好壓住 J♠️。',
        '不只原本領先的時候有差。小盲拿 K🔷Q🔷 這種頂對，沒有黑桃的 QQ 很難反超。有 Q♠️ 就多了靠第四張黑桃贏的機會。這兩個例子分別是守住原本的領先，以及落後時多一些翻盤機會。',
        '小盲過牌後，LJ 這兩手的攤牌勝率差了 18%。換到 CO，還沒看到 BTN 表態，差距也很接近。兩邊的對手範圍不同，不能把差距都算成多了幾張能成花的牌。',
      ],chart:chart('K♠️7♠️2♠️ 上，兩組 QQ 對當下範圍的勝率',()=>[
        ['CO Q❤️Q☘️',equity(mono.co,'QhQc')],['CO Q♠️Q☘️',equity(mono.co,'QsQc')],
        ['LJ Q❤️Q☘️',equity(mono.lj,'QhQc')],['LJ Q♠️Q☘️',equity(mono.lj,'QsQc')]],
        'LJ 拿 Q♠️Q☘️ 有 73.1% 勝率。這包含小盲還沒面對下注的所有過牌，不能直接當作被跟注時的勝率。')},
      {title:'少了 A♠️Q♠️，還有多少 A♠️ 在等你？',paragraphs:[
        '回到三張黑桃的翻牌。A♠️Q♠️ 已經成花，A♠️Q🔷 還得等一張。LJ 拿 Q♠️ 可以排除前者，排除不了後者。真的發出第四張黑桃，A♠️Q🔷 能用 A♠️ 贏過拿 Q♠️ 的 LJ。',
        '怎麼估這兩批牌占多少？先把小盲每一組牌的翻前權重乘上過牌頻率，再刪掉和 LJ 底牌重複的組合。剩下的全部加起來當分母，分開數已經成花，和只有一張 A♠️ 的組合。',
        'Q♠️ 擋掉小盲約 0.86 組 A♠️Q♠️，卻也讓原本被 Q❤️ 擋住的 A♠️Q❤️ 回來。手上有一張大黑桃，對手成花的比例降低，單拿 A♠️ 聽最大的花反而稍微增加。',
      ],chart:chart('小盲過牌後，扣掉 LJ 兩張 Q 再估算占比',()=>[
        ['無黑桃 · 成花',share(mono.sb,flush,'QhQc',true)],['有 Q♠️ · 成花',share(mono.sb,flush,'QsQc',true)],
        ['無黑桃 · 單 A♠️',share(mono.sb,nutDraw,'QhQc',true)],['有 Q♠️ · 單 A♠️',share(mono.sb,nutDraw,'QsQc',true)]],
        '「單 A♠️」限手裡只有一張黑桃。小盲的 A♠️J♠️、A♠️T♠️ 仍在成花那一列，不能再算一次。')},
      {title:'該優先修正哪一組 QQ 的下注？',paragraphs:[
        'LJ 沒有黑桃，約 97% 打 4.6bb。換成 Q♠️Q☘️ 卻有約六成打 11.5bb。若要簡化成兩手只選一個尺寸，先別急著各照最高頻率打。',
        'Q♠️Q☘️ 打兩個尺寸都比過牌多約 0.7bb，彼此相差約 0.02bb，較常用的 11.5bb 還略低一些。這麼小的差距可能受求解收斂影響。Q❤️Q☘️ 打 4.6bb 幾乎跟過牌一樣，放大到 11.5bb 卻少約 0.38bb。',
        '如果剛才的小盲是 J♠️J🔷，手上有 Q♠️ 的 QQ 更希望他跟大注。沒黑桃時，對手手上能反超你的牌多了不少。這是挑一手牌看兩者的差別，至於他實際會跟多少，還需要面對下注的解。',
        '換成 CO 拿 AA，A♠️A❤️ 有約 64% 打 11.1bb，A🔷A☘️ 反而高達 91%。後者雖然還是超對，第四張黑桃一出，對手只要拿著一張黑桃就能反超。這次同樣多了一張高黑桃，尺寸的變化卻和 QQ 不同。',
      ],chart:chart('小盲過牌，LJ 下注比過牌多賺多少？',()=>[
        ['無黑桃 · 4.6',gain(mono.lj,'QhQc',10)],['無黑桃 · 11.5',gain(mono.lj,'QhQc',25)],
        ['有 Q♠️ · 4.6',gain(mono.lj,'QsQc',10)],['有 Q♠️ · 11.5',gain(mono.lj,'QsQc',25)]],
        '只看這兩組，若都用 4.6bb，兩邊都接近各自最好的選擇。若一律打 11.5bb，主要代價落在沒黑桃的 QQ。','raise','bb')},
    ],
    rule:'比較同花面的一對，先假設對手拿較小的對子加一張同花，再發第四張同花。誰會從落後變領先，是選尺寸很有用的線索。',
    transfer:'換成 CO 持有 A♠️A❤️，勝率比 A🔷A☘️ 高，也會更常打 25% 底池嗎？',
    resolution:'剛好反過來。前者打 11.1bb 約 64%，後者約 91%。沒有 A♠️ 的 AA 仍是超對，也更怕下一張黑桃。不能把較常打大的 QQ 直接套到 AA。',
  }),
  lesson('pairs','KsQc',queens.lj,[queens,trips,jacks],{
    title:'QQ6 拿 KQ，換一張 K，怎麼把小盲的 KQ 全擋光了？',
    tags:['疊牌面','三條','四條','KQo','阻擋效應'],
    holding:'KsQc',
    intro:'80bb，LJ 拿 K♠️Q☘️ 開到 2.3bb。小盲 3bet 到 10.3bb，LJ 再加到 22bb，小盲跟注。翻牌 Q❤️Q🔷6❤️，小盲過牌。兩家都有可能在翻前拿 KQ 加注。現在桌上只剩一張 Q 沒看見，小盲還有機會拿到跟你一樣的三條嗎？',
    question:'如果把 LJ 換成 CO，對手換成 BTN，桌上的牌和自己的兩張牌都一樣，答案會變嗎？',
    feedback:'先找出最後一張 Q 的花色，再回翻前查對手到底有跟哪些 KQ。這次同一張 K♠️，對兩個位置的作用剛好相反。',
    sections:[
      {title:'先看看一張 K 和一張 Q 各值多少',paragraphs:[
        'CO 開到 2.3bb，BTN 加到 8bb，CO 加到 21bb，BTN 跟。固定這條線和手上的 K♠️Q☘️，先換三張翻牌。K❤️K🔷K☘️ 上最後一張 K 在自己手裡。Q❤️Q🔷6❤️ 上還有一張 Q 在外面。到了 J❤️8❤️8🔷，手裡兩張都沒配到。',
        'KKK 上已經是四條，表內勝率取到小數一位顯示 100%。仍有極少的例外，例如對手 AA，轉河又連出兩張 A。QQ6 上三條雖然很強，碰到對手的 AQ 卻已經輸踢腳。J88 上對手只要拿 A high，現在就領先你。',
        '同一手在 QQ6 能讓 JJ、TT 這些兩對跟注，在 J88 反而會希望 TT 早點棄牌。面對疊牌面，先把想跟你繼續的那批牌列出來，再判斷你希望他們留下還是離開。',
      ],chart:chart('CO 拿 K♠️Q☘️，對 BTN 翻前跟注範圍的勝率',()=>[
        ['K❤️K🔷K☘️',equity(trips.co,'KsQc')],['Q❤️Q🔷6❤️',equity(queens.co,'KsQc')],
        ['J❤️8❤️8🔷',equity(jacks.co,'KsQc')]],
        '只有 QQ6 上的 Q☘️ 同時讓自己成三條，又影響對手能拿到的三條種類。最後那一張 Q 是黑桃。')},
      {title:'跟到翻牌的 KQ，還剩哪幾組？',paragraphs:[
        '回到小盲面對 22bb，拿 KQo 全部棄牌，KQs 有九成多跟。翻牌 Q❤️Q🔷6❤️，自己手上又有 Q☘️。小盲若要拿到同花的 KQ，只剩 K♠️Q♠️ 這一組。LJ 再亮出手上的 K♠️，最後一組也沒了。',
        '換成 BTN 面對 21bb，KQo 卻全部跟注。CO 拿 K♠️Q☘️，BTN 還能有 K❤️Q♠️、K🔷Q♠️、K☘️Q♠️。若 CO 改拿 K🔷Q☘️，第二組換成 K♠️Q♠️。乍看一樣有三組，但翻前走這條線的機會並不相同。',
        'BTN 拿 K🔷Q♠️ 跟到翻牌的權重約 0.42 組，K♠️Q♠️ 卻只有約 0.18 組。拿走 K♠️，反而把比較常出現的 K🔷Q♠️ 留給了對手。換到 LJ，這張 K♠️ 則真的擋光小盲會跟的 KQ。',
      ],chart:chart('QQ6 扣掉自己的牌，對手範圍還有多少 KQ？',()=>[
        ['BTN 對 K🔷Q☘️',share(queens.btn,kingQueen,'KdQc')],
        ['BTN 對 K♠️Q☘️',share(queens.btn,kingQueen,'KsQc')],
        ['SB 對 K🔷Q☘️',share(queens.sb,kingQueen,'KdQc',true)],
        ['SB 對 K♠️Q☘️',share(queens.sb,kingQueen,'KsQc',true)]],
        'BTN 還沒行動，小盲則按每一組牌的過牌頻率加權。小盲的 KQ 歸零，AQ 卻還在。少掉的是跟你平手的三條，最怕的那批沒有消失。')},
      {title:'換到 J88，想打走的是哪一手？',paragraphs:[
        'J❤️8❤️8🔷 上拿 K♠️Q☘️，假設 BTN 有 A high 又沒有一對底牌。兩邊都沒改善，通常是 A high 贏。若能讓這種手牌放棄，K high 就有理由下注。難的是對手還有 J、8 和一些同花聽牌，沒那麼容易一次打走。',
        '只把 K 換成 K❤️。BTN 原本可以拿 K❤️9❤️、K❤️T❤️ 聽同花，現在這幾組都拿不到。自己若連跑兩張紅心，也能成花。CO 打 11.1bb 的比例從約 36% 升到 91%。',
        '另一桌同樣的兩手，LJ 面對小盲過牌，打 11.5bb 卻都只有約 37%。小盲的逐花色表裡本來就沒看到 K❤️9❤️，拿這張 K 擋到的牌已經不同。這是一個可檢查的差別，沒辦法只靠少掉這一組解釋整段頻率。',
      ],chart:chart('J❤️8❤️8🔷，兩手 KQ 打 25% 底池的頻率',()=>[
        ['CO K♠️Q☘️',rate(jacks.co,25,'KsQc')],['CO K❤️Q☘️',rate(jacks.co,25,'KhQc')],
        ['LJ K♠️Q☘️',rate(jacks.lj,25,'KsQc')],['LJ K❤️Q☘️',rate(jacks.lj,25,'KhQc')]],
        '這裡只數 25% 底池。LJ 兩組都還有接近一半打 4.6bb，不能把圖上剩下的比例全部當成過牌。','raise')},
      {title:'手上的 K 已經是四條，需要急著打光嗎？',paragraphs:[
        '最後回到 K❤️K🔷K☘️。手上的 K♠️ 讓對手連一組四條都沒有。倒是任何口袋對都成了葫蘆，連 TT 都贏過拿 AQ 的三條。面對小注，這些牌不太容易因為桌上有三張 K 就棄牌。',
        '假設自己直接推，對手拿 TT 卻得擔心，除了四條，AA、QQ、JJ 也都比 TT 大。會有夠多沒拿口袋對的 A high 願意直接推嗎？這是對手可能的顧慮。沒有面對全下的回應，不能因此斷定 TT 一定會棄牌。',
        '可以直接比的是四條自己的 EV。CO 打 11.1bb 比過牌多約 0.66bb，直接推卻少約 2.91bb。換到 LJ，小盲過牌後，就算只打 4.6bb 也有機會比過牌多賺。籌碼很容易打光，拿四條更要想哪個尺寸能讓對手跟注。',
      ],chart:chart('KKK 拿 K♠️Q☘️，小注和全下分別比過牌多賺多少？',()=>[
        ['CO 11.1',gain(trips.co,'KsQc',25)],['CO 全下',gain(trips.co,'KsQc','RAI')],
        ['LJ 4.6',gain(trips.lj,'KsQc',10)],['LJ 全下',gain(trips.lj,'KsQc','RAI')]],
        '兩桌各取這手四條最常用的尺寸。CO 打約 25% 底池，LJ 偏好十分之一池，直接推都比過牌少賺。',['raise','jam','raise','jam'],'bb')},
    ],
    rule:'牌面成對，先找剩下的花色。當對手翻前只跟同花牌，一張關鍵花色就可能排除整種牌。若他也跟不同花，還要比較留下的組合原本有多常出現。',
    transfer:'小盲的 KQ 被 K♠️ 擋光，LJ 在 QQ6 就得改用另一個尺寸嗎？',
    resolution:'K♠️Q☘️ 和 K🔷Q☘️ 仍各有九成以上打 11.5bb。兩手都還有不少較弱的對子會跟注，可以向它們拿價值。知道對手少了什麼，不代表主要打法一定會換。',
  }),
  lesson('aces','AsAc',ace.co,[ace,wet],{
    title:'A high 牌面拿到頂三條，為什麼 AK 反而比較能下大注？',
    tags:['A high','頂三條','頂對','留牌','過牌加注'],replies:[dryBtn,drySb,wetBtn,wetSb],
    focusByNode:{[wetBtn]:'76s',[wetSb]:'JJ'},
    holding:'AsAc',
    intro:'80bb，CO 開到 2.3bb，BTN 加到 8bb，CO 回到 21bb，BTN 跟。翻牌 A🔷6♠️2❤️。CO 手上是 A♠️A☘️，底池 44.5bb，後手 59bb。手裡的牌已經好到希望有人願意打光，結果翻牌幾乎每次只打 4.45bb。',
    question:'把其中一張 A 換成 K♠️，A♠️K♠️ 只剩一對，怎麼反而有過半會打到 11.1bb？',
    feedback:'先別看自己的勝率，試著發一手希望 BTN 拿到的 A high。桌上放了一張 A，自己又扣住兩張，還發得出幾組 AQ、AJ？',
    sections:[
      {title:'小盲過牌後，LJ 的頂對和暗三條誰更常打小注？',paragraphs:[
        'CO 拿 A♠️A☘️ 有 97.5% 勝率，A♠️K♠️ 只有 86.8%。後者打十分之一池的比例卻少了一半以上。如果只看這桌，很容易記成三條想留人，一對怕被追過，所以一對要打大。',
        '現在 LJ 開到 2.3bb，小盲加到 10.3bb，LJ 回到 22bb 被跟。翻牌一樣，小盲過牌，LJ 拿 AK 反而比 AA 更常用十分之一池。',
        '少打 4.6bb 的那些次數，LJ 改成打大嗎？拿 A♠️A☘️，LJ 有 28.6% check back，改打更大的注碼只有 0.6%。拿 A♠️K♠️ 卻只過牌 0.4%。',
        '看 EV 更容易決定實戰該先改哪裡。拿 A♠️A☘️ 打 4.6bb，雖然是最常選的動作，卻比過牌少賺約 0.017bb。這麼小的差距可能受收斂誤差影響。換成 A♠️K♠️，打 4.6bb 比過牌多賺約 0.660bb。該先檢討的是頂對有沒有漏掉這筆價值下注。',
      ],chart:chart('A🔷6♠️2❤️，AA 和 AK 打十分之一池的頻率',()=>[
        ['CO A♠️A☘️',rate(ace.co,10,'AsAc')],['CO A♠️K♠️',rate(ace.co,10,'AsKs')],
        ['LJ A♠️A☘️',rate(ace.lj,10,'AsAc')],['LJ A♠️K♠️',rate(ace.lj,10,'AsKs')]],
        '兩桌的 AK 都還很強。CO 常把它放進 11.1bb，小盲過牌後的 LJ 卻將近九成打 4.6bb。','raise')},
      {title:'算一下對手能有多少比 AK 差的頂對',paragraphs:[
        'CO 拿 A♠️A☘️，BTN 想有 AJ，只能拿 A❤️ 配任一張 J。換成 A♠️K♠️，又多出四組 A☘️J。這八組並不會每次都跟到翻牌。依翻前走這條線的比重加總，AJ 從約 1.63 組增到 3.27 組。',
        '把其他 A 也加進來。這次只數一對 A 且踢腳比 K 小的牌，排掉 AA、AK，還有已經兩對的 A6、A2。算小盲那桌時，每手再乘上翻牌過牌的頻率，最後才除以扣掉自己底牌後的總權重。',
        '兩桌都一樣，拿 AK 能遇到的較弱頂對占比，接近拿 AA 的兩倍。這裡只數你能遇到幾手弱 A，還沒算對手跟不跟。即使對手每次都拿 AJ 跟注，你拿 AK 也比拿 AA 更常有機會向 AJ 收費。',
      ],chart:chart('扣掉自己的牌，對手有多少只中一對的弱 A？',()=>[
        ['BTN 對 AA',share(ace.btn,weakAceOnA62,'AsAc')],['BTN 對 AK',share(ace.btn,weakAceOnA62,'AsKs')],
        ['SB 對 AA',share(ace.sb,weakAceOnA62,'AsAc',true)],['SB 對 AK',share(ace.sb,weakAceOnA62,'AsKs',true)]],
        '拿 AA 很難遇到頂對，就更值得想一想，怎麼讓拿著 QQ、JJ 這些已經看到高張的牌也願意再跟一街。')},
      {title:'真的發給對手 A❤️J❤️，會怎麼回應小注？',paragraphs:[
        '在 A🔷6♠️2❤️，先讓 CO 打 4.45bb。BTN 拿 A❤️J❤️ 平跟，轉牌就有位置，可以看過 CO 的動作再決定。換成小盲過牌，LJ 打 4.6bb。小盲若只跟，轉牌還是得先表態。假如再過牌，要不要繼續下注又由 LJ 決定。',
        '小盲也可以在翻牌直接加到 22.8bb。LJ 一跟，底池 91.6bb，後手只剩 35.2bb。這樣頂對有機會先向 KK、QQ 或較差的 A 拿價值，代價是遇到 AK、AQ 時，自己也把底池做得很大。',
        '兩桌的 A❤️J❤️ 都跟注，BTN 和小盲加注的頻率卻差了將近 75%。別急著把這當成小盲必須加注的證據。跟注比加注的 EV，BTN 多約 0.245bb，小盲也多約 0.091bb。混合比例與 EV 的落差可能受求解收斂影響。',
      ],chart:chart('A62 面對十分之一池，A❤️J❤️ 怎麼分配？',()=>[
        ['BTN 跟注',rate(dryBtn,'C','AhJh')],['BTN 加到 22.05',rate(dryBtn,'R22.05','AhJh')],
        ['SB 跟注',rate(drySb,'C','AhJh')],['SB 加到 22.8',rate(drySb,'R22.8','AhJh')]],
        '對手看不到你拿 AA 或 AK，回應的是整段小注範圍。反過來看，拿 AK 打小比拿 AA 打小，更常有機會遇到這種會主動把底池造大的頂對。',['call','raise','call','raise'])},
      {title:'多了同花聽牌，拿錯一手打半池會差多少？',paragraphs:[
        '換成 A❤️6🔷4❤️。BTN 可能拿到 7❤️6❤️，一對加同花聽牌。CO 拿 AK，轉牌出 7 或 6 都會被反超。換成 AA，下一張出 6 反而讓自己成葫蘆。給對方便宜轉牌，兩手要擔心的事情不一樣。',
        'CO 拿 A♠️K♠️ 有 41.2% 打半池，拿 A♠️A☘️ 卻一次都沒用。打 22.25bb 被跟，底池 89bb，後手只剩 36.75bb。若對手還在聽牌，現在先下注，能避免他下一張沒中就棄牌，讓你少拿一街價值。',
        '拿 AK，把十分之一池改成半池，CO 只少約 0.06bb。拿 AA 做同樣的事，代價接近 3bb。LJ 也有相同方向的差距，雖然這手 AK 在 LJ 只有約 2% 會打半池。',
        '先查十分之一池。面對 CO 的 4.45bb，BTN 拿 7❤️6❤️ 每次都跟，連 JJ 也從不棄。換成小盲先過牌、LJ 打 4.6bb，小盲的 JJ 卻棄 81.47%。兩桌進到翻牌的手牌和誰先行都不一樣。要知道放大到半池會趕走誰，還得看同一桌面對半池的回應。',
      ],chart:chart('A❤️6🔷4❤️，半池比十分之一池多賺多少？',()=>[
        ['CO A♠️A☘️',gain(wet.co,'AsAc',50,10)],['CO A♠️K♠️',gain(wet.co,'AsKs',50,10)],
        ['LJ A♠️A☘️',gain(wet.lj,'AsAc',50,10)],['LJ A♠️K♠️',gain(wet.lj,'AsKs',50,10)]],
        '都是負數。即使 CO 的 AK 常打半池，也沒有比小注多賺。實戰更值得先避免的錯誤，是用頂三條把下注放得太大。',null,'bb')},
    ],
    rule:'選價值下注的尺寸，先數有幾組較差的牌付得起，再看給便宜轉牌時，對方有多少張牌能真的超過你。',
    transfer:'CO 在 A❤️6🔷4❤️ 改拿 A♠️Q🔷，踢腳小了一點，還會常打半池嗎？',
    resolution:'仍有 42% 打半池，跟十分之一池的 EV 差不到 0.01bb。再換成 A♠️J☘️，半池只剩 2.7%。從 AQ 到 AJ，對手原本拿著 AJ 落後的那批牌，現在常常要跟自己分池了。',
  }),
  lesson('gaps','JsTs',two.sb,[two,one],{
    title:'小盲拿 JT，兩次都是頂對加卡順，怎麼一次打小、一次推？',
    tags:['領打','單缺口','雙缺口','頂對','JTs'],
    holding:'JsTs',
    intro:'80bb，LJ 開到 2.3bb，小盲拿 J♠️T♠️ 加到 10.3bb，LJ 回到 22bb。這手在小盲約六成三會跟。現在底池 46bb，後手 58bb，小盲要先行動。',
    question:'翻牌 T❤️8🔷7☘️，手上有一對 T，等一張 9 成順。換成 J❤️9🔷7☘️，有一對 J，等一張 8 成順。兩次都打 25% 底池可以嗎？',
    feedback:'小盲這手在兩張翻牌分別有 58.9% 和 57.4% 勝率。前者幾乎都打 11.5bb，後者卻將近六成推 58bb。先看誰還能拿到比超對更強的牌。',
    sections:[
      {title:'都是翻牌先動，CO 卻往另一邊調整',paragraphs:[
        '另開一桌，CO 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb 被跟。底池 44.5bb，後手 59bb。CO 翻牌先下注是延續下注。小盲那桌的翻前最後一次加注來自 LJ，小盲主動下注叫領打。',
        'T87 上 CO 直接推超過兩成，小盲還不到 2%。換成 J97，CO 幾乎不再推，小盲反而把全下增加到一成。同樣是先動，同樣只剩一個多底池，兩桌完全沒辦法照同一個方向調整。',
        '先看 CO 不推的牌去了哪。J97 上，CO 的 Q♠️Q☘️ 有約 77% 打半池，A♠️J☘️ 也有約 78%。把 59bb 改成 22.25bb，還是能讓對手的兩張高牌跟注才能繼續。',
      ],chart:chart('翻牌先行者直接全下的比例',()=>[
        ['CO · T87',rate(one.co,'RAI')],['CO · J97',rate(two.co,'RAI')],
        ['SB · T87',rate(one.sb,'RAI')],['SB · J97',rate(two.sb,'RAI')]],
        '這是對方還沒動作時就直接推。若只查 LJ 的延續下注，會漏掉小盲已經決定拿哪些牌先下注。','jam')},
      {title:'T87 有兩種現成順子，這桌真的發得出來嗎？',paragraphs:[
        'T87 可以拿 J9 或 96 成順，J97 則只有 T8。先看 BTN 跟到 21bb 的逐花色表，在 T87 還有約 0.68 組 J9，在 J97 有 1.88 組 T8。換到小盲和 LJ 那桌，兩邊表裡卻都沒看到這幾種現成順子。',
        '那麼 T87 上小盲的強牌在哪裡？拿 TT 面對 22bb 全部跟注，三組還活著的 TT 加上翻前 3bet 的比重，約有 2.19 組頂三條。LJ 拿 TT 面對 10.3bb，只有 3.4% 加到 22bb，走到這裡剩約 0.10 組。',
        '連同其他三條、兩對和順子一起算，T87 兩家差了將近 8%。小盲可以用 TT、88、87s 搭配一對加聽牌，甚至部分還沒中對的牌一起打 11.5bb。實際上小盲有七成多用這個尺寸。',
      ],chart:chart('兩對以上的牌，占各自翻牌起始範圍多少？',()=>[
        ['SB · T87',share(one.sb,strongT87)],['LJ · T87',share(one.lj,strongT87)],
        ['SB · J97',share(two.sb,strongJ97)],['LJ · J97',share(two.lj,strongJ97)]],
        '這裡按自己翻前的到達權重算，還沒扣任何一手底牌。逐花色表可能省略極小權重的牌，不能把牌理上能成順的組合全部塞進來。')},
      {title:'小盲過牌，LJ 的 QQ 可以放心了嗎？',paragraphs:[
        '試著坐到 LJ，拿 Q♠️Q☘️。小盲在 T87 只有約 16% 過牌，在 J97 卻有一半左右。要判斷過牌裡的強牌多不多，先移除自己的兩張 Q，再把每一組小盲的牌乘上過牌頻率。',
        'T87 上，小盲的兩對以上幾乎全都先打，過牌後占比不到 1%。但這樣還不能說 QQ 安全，因為小盲拿 AA 在翻前仍有 27% 跟到 22bb，而且翻牌有些會過牌。現在光是 AA，竟然就占這個過牌範圍約 9.5%。',
        'J97 上則是另一回事。小盲有六成多的 J♠️J🔷 過牌，9♠️9❤️ 也有將近一半過牌。拿 QQ 面對這兩種過牌，平均勝率都在 67% 左右，現在能贏你的牌卻已經換了一批。',
      ],chart:chart('LJ 拿 Q♠️Q☘️，小盲過牌後留下的強牌占比',()=>[
        ['T87 · 兩對以上',share(one.sb,strongT87,'QsQc',true)],['J97 · 兩對以上',share(two.sb,strongJ97,'QsQc',true)],
        ['T87 · AA',share(one.sb,aces,'QsQc',true)],['J97 · AA',share(two.sb,aces,'QsQc',true)]],
        'T87 的小盲過牌範圍很窄，少數 AA 也能占很大比例。兩種翻牌都不能把對方過牌直接讀成只有一對以下。')},
      {title:'換回小盲的 JT，這筆全下想讓誰為難？',paragraphs:[
        '先假設 LJ 拿 A♠️K♠️。小盲讓他免費看牌，下一張 A 或 K 就能反超 JT。現在推，對手要補 58bb 爭取 162bb，打平要約 35.8% 勝率。兩張高牌在小盲整段推牌裡能不能贏這麼多，還要看對手拿多少更弱的聽牌來推。',
        '不過 J97 上，LJ 還有 AJo。小盲拿 J♠️T♠️ 遇到 A🔷J☘️，兩邊都中 J，踢腳卻輸了。好在還有 8 能成順，T 能中兩對。這些機會讓它和沒有順子可聽的弱 J 不一樣，但沒有跟注全下的解，不能斷言對手的 AK 或 AJ 會怎麼選。',
        '把尺寸拉回來驗證。T87 上這手全下比過牌少約 0.61bb，在 J97 卻多約 0.24bb。後者打 34.5bb 也能多約 0.22bb，實戰可以把這手列入大注範圍。至於要多常推，兩個大尺寸的 EV 相差只有約 0.02bb，不需要硬背頻率。',
        '同樣的 J97，小盲拿 J♠️J🔷 直接推，反而比過牌少賺約 2.96bb。差別就在剛才的 AK。免費看到 A 或 K，AK 可以反超 JT，對上三條 J 則仍然落後，還可能拿剛中的頂對多跟注一兩次。',
      ],chart:chart('小盲 J♠️T♠️ 先下注，相對過牌的 EV',()=>[
        ['T87 · 11.5',gain(one.sb,'JsTs',25)],['T87 · 全下',gain(one.sb,'JsTs','RAI')],
        ['J97 · 11.5',gain(two.sb,'JsTs',25)],['J97 · 全下',gain(two.sb,'JsTs','RAI')]],
        '同樣的頂對加卡順，在 T87 可以跟著整段範圍打小。到了 J97，小盲大部分的牌不再這樣打，這手 JT 卻有價值主動打大。',['raise','jam','raise','jam'],'bb')},
    ],
    rule:'找出缺哪一張能成順，再核對翻前誰真的跟了那些連張。接著查兩對、三條和超對有多少先下注，才能知道過牌留下來的牌有多強。',
    transfer:'J97 小盲連一對 J 都能主動推，手上換成 J♠️J🔷 呢？',
    resolution:'頂三條直接推比過牌少約 2.96bb。對手拿 AK 時，免費看到 A 或 K 仍然落後。等他後來配到一對再多拿一些價值，比現在讓他棄牌更有吸引力。',
  }),
  lesson('low','TsTd',small.btn,[small,run],{
    replies:[smallCo,smallSb],focusByNode:{[smallCo]:'AKo',[smallSb]:'AKo'},
    title:'同樣拿 TT 等到過牌，BTN 打八成，LJ 怎麼只打兩成？',
    tags:['超對','TT','三連','低張散面','過牌範圍'],
    holding:'TsTd',
    intro:'80bb，CO 開到 2.3bb，BTN 拿 T♠️T🔷 加到 8bb。兩個盲位棄牌，CO 回到 21bb，BTN 跟。翻牌 9❤️7❤️3🔷，CO 過牌。TT 是最小的超對，手裡沒有紅心。現在有 44.5bb，還能再打 59bb。',
    question:'如果對手過牌後，每五次大約有一次能翻出比你大的口袋對，這手 TT 還值得下注嗎？',
    feedback:'試著把對手的 JJ 換成 AA。這兩手現在都贏你，TT 的決定卻還跟另一件事有關。剩下四次裡，有幾次能讓一手還有兩張高牌的對手為了看轉牌跟注？',
    sections:[
      {title:'先確認兩次看到的過牌是怎麼來的',paragraphs:[
        '另一桌 LJ 拿 T♠️T🔷 開到 2.3bb，小盲加到 10.3bb，LJ 回到 22bb 被跟。底池 46bb，後手 58bb。這次過牌給你的是翻前跟注方。LJ 的 TT 在翻前只有 3.4% 會用這個回加尺寸，以下都以已經這樣打為前提。',
        '翻牌 9❤️7❤️3🔷，BTN 這手有 59.4% 勝率，LJ 也有 57.7%，都還贏過對方一大半的牌。BTN 卻有 44.4% 直接打半池，LJ 幾乎都只在過牌和十分之一池之間選。',
        '把翻牌換成 7🔷6☘️5☘️，現在 98 已經成順，88 有一對加雙頭順。TT 這兩張牌都沒擋到。BTN 雖然少打了一些，整體上這手牌在兩桌仍然是相同的那一家比較常下注。',
      ],chart:chart('T♠️T🔷 等到過牌後，下注的比例',()=>[
        ['BTN · 765',bet(run.btn,'TsTd')],['LJ · 765',bet(run.lj,'TsTd')],
        ['BTN · 973',bet(small.btn,'TsTd')],['LJ · 973',bet(small.lj,'TsTd')]],
        'CO 在 973 約四分之一過牌，小盲有三分之二過牌。圖上每一列，都是等到對方真的過牌才做的決定。','raise')},
      {title:'翻牌過牌以前和以後，各有多少大對子？',paragraphs:[
        '在 765 上，先從兩家牌堆拿掉 T♠️、T🔷，把 AA、KK、QQ、JJ 的翻前權重加起來。CO 約 22.6 組，超過整個範圍的三分之一。小盲只有約 8.2 組，因為光是 KK 在翻前就全部推完了。',
        '現在加上翻牌過牌這個條件。CO 原本的 JJ 有約 4.6 組，乘完每一組的過牌頻率，竟然只剩約 0.04 組。AA 原本六組，這時還有約兩組。把這四種對子都加回去，一共約 3.9 組。',
        '用同樣的方法算小盲，還留下約 4.5 組。最後別忘了除以各自過牌後的總數。原本帶最多大對子來的 CO，這時剩下的占比跟小盲非常接近。',
      ],chart:chart('765 對手有 JJ 到 AA 的比例，看到過牌前後',()=>[
        ['CO 過牌前',share(run.co,aboveTens,'TsTd')],['CO 過牌後',share(run.co,aboveTens,'TsTd',true)],
        ['SB 過牌前',share(run.sb,aboveTens,'TsTd')],['SB 過牌後',share(run.sb,aboveTens,'TsTd',true)]],
        '兩邊都約兩成，只算了比較大的口袋對。三條、兩對和順子都另算，不能直接說 TT 領先其餘八成。')},
      {title:'翻回 973，看 JJ 和 AK 各剩多少',paragraphs:[
        '回到 9❤️7❤️3🔷。拿 J❤️J🔷 來看，CO 只有 0.5% 過牌，小盲卻有三分之二過牌。同樣拿 JJ，CO 常主動打半池甚至直接推，小盲則常過牌，等 LJ 決定要不要下注。',
        '換成 A♠️K☘️，小盲還是比 CO 常過牌。奇怪的是，算整個過牌範圍，AK 在 CO 占的比例反而接近小盲的兩倍。回去看翻前，小盲拿 AKs 面對 22bb 全部直接推，CO 的 AKs 卻全部回到 21bb。CO 又只有一小段範圍會過牌。',
        '對手拿 A♠️K☘️ 願意跟多大的注？BTN 拿 T♠️T🔷 約三分之一打 11.1bb。面對這一注，CO 的 A♠️K☘️ 有 94% 跟，其餘加注。另一桌 LJ 拿這手 TT 約 23% 打 4.6bb，小盲的 A♠️K☘️ 每次都跟。',
        '如果 BTN 改打 22.25bb。CO 拿 A♠️K☘️ 有 41.5% 棄牌，只有 11.9% 跟注，另外 46.6% 直接推 59bb。TT 能讓一部分沒中對的高牌放棄看到 A 或 K 的機會，卻也得準備面對全下。不能把減少的跟注都算成多拿到的棄牌。',
      ],chart:chart('973 上，扣掉 T♠️T🔷 再看對手的過牌範圍',()=>[
        ['CO · JJ',share(small.co,pocketJacks,'TsTd',true)],['SB · JJ',share(small.sb,pocketJacks,'TsTd',true)],
        ['CO · AK',share(small.co,aceKing,'TsTd',true)],['SB · AK',share(small.sb,aceKing,'TsTd',true)]],
        'AK 包含同花與不同花。CO 的 A❤️K❤️ 有最大的同花聽牌，過牌後碰上 11.1bb 每次都跟。換成 22.25bb，這手最大同花聽牌有 60% 跟、40% 推，仍然不棄。')},
      {title:'TT 能下注，AA 更該收半池嗎？',paragraphs:[
        '把 T♠️T🔷 換成 A♠️A❤️。對手拿 A🔷K☘️，看到轉牌 K 只會從落後的 A high 變成落後的一對 K。原本 TT 怕被反超的那張 K，現在反而讓 AA 有機會多拿一些價值。',
        '在 BTN，AA 拿了 A❤️ 還擋住 A❤️K❤️、A❤️Q❤️ 等紅心聽牌。如果希望對手願意跟半池，原本比較有理由繼續的這幾手也少了。但 BTN 的這手 AA 一次也沒選 22.25bb。可以比較原解給各種下注的 EV，不能把它當成 CO 實際面對的半池下注。',
        'T♠️T🔷 在 BTN 打半池只比過牌少約 0.01bb。到 LJ 就少約 1.36bb。換成 A♠️A❤️，連 BTN 直接打半池也比過牌少了 4bb 左右。兩種超對不能因為同樣怕紅心就都打大。',
        'BTN 拿 A♠️A❤️ 仍有約 21% 打 11.1bb，這個尺寸比過牌多賺約 0.05bb。對 AA 來說，打半池太大，打四分之一池卻還能向較弱的牌收費。',
      ],chart:chart('973 遇到過牌，打半池比 check back 多賺多少？',()=>[
        ['BTN · TT',gain(small.btn,'TsTd',50)],['LJ · TT',gain(small.lj,'TsTd',50)],
        ['BTN · AA',gain(small.btn,'AsAh',50)],['LJ · AA',gain(small.lj,'AsAh',50)]],
        'BTN 的 TT 常打半池，EV 卻和過牌幾乎一樣，這點差距可能受求解收斂影響。AA 打半池的 EV 損失就明顯多了。',null,'bb')},
    ],
    rule:'看到過牌，先扣掉對方會主動下注的大對子，再數有兩張高牌的組合。手上的超對越怕免費轉牌，越要估一下讓這批牌現在跟或棄牌各值多少。',
    transfer:'BTN 拿 A♠️A❤️，少用半池就得全部過牌嗎？',
    resolution:'打 11.1bb 還有約兩成一，EV 也比過牌多約 0.05bb。讓比較弱的牌看得到轉牌，和完全不拿價值，是可以分開選的。',
  }),
  lesson('jack','AsJc',jack.co,[jack,broad],{
    title:'J53 頂對頂踢腳，手裡有 A❤️，為什麼反而少打半池？',
    tags:['頂對','雙高張','後門花','AJo','阻擋效應'],
    holding:'AsJc',
    intro:'CO 拿 A♠️J☘️ 開到 2.3bb，BTN 加到 8bb，CO 回加到 21bb，BTN 跟。兩家原本都有 80bb，現在底池 44.5bb，後手 59bb。翻牌 J🔷5❤️3❤️，CO 拿到頂對頂踢腳，超過七成打 22.25bb。',
    question:'手上只換成 A❤️J☘️，攤牌勝率多了約 4%，打半池卻只剩 0.1%。拿 A❤️ 到底少遇到了什麼牌？',
    feedback:'先站到 BTN 那邊，想想自己拿 A❤️Q❤️ 遇到半池，跟手上拿 A☘️Q☘️ 會不會一樣好決定。拿到 A❤️ 的 CO，正好把前一手從對手的範圍裡刪掉了。',
    sections:[
      {title:'這個差距只出現在其中一個位置',paragraphs:[
        'CO 拿 A♠️J☘️，打 22.25bb 被跟，轉牌剩 36.75bb，底池 89bb。若改打 11.1bb 被跟，轉牌還有約 70% 底池能用。對一手怕翻出 K 或 Q 的頂對來說，現在下注多少會影響下一街的底池與後手。',
        '再看另一桌。LJ 開到 2.3bb，小盲加到 10.3bb，LJ 回到 22bb 被跟，底池 46bb。小盲在 J🔷5❤️3❤️ 過牌。LJ 拿 A♠️J☘️，打半池的比例連 1% 都不到。拿 A❤️J☘️ 也差不多。',
        '兩個位置拿 A♠️J☘️ 的勝率分別是 70.1% 和 69.8%，幾乎一樣。CO 翻牌先動，LJ 已經等到小盲過牌，能選擇免費看轉牌。更重要的是，對手翻前跟進來的牌也不同。',
      ],chart:chart('J🔷5❤️3❤️ 上，頂對打半池的頻率',()=>[
        ['CO A♠️J☘️',rate(jack.co,50,'AsJc')],['CO A❤️J☘️',rate(jack.co,50,'AhJc')],
        ['LJ A♠️J☘️',rate(jack.lj,50,'AsJc')],['LJ A❤️J☘️',rate(jack.lj,50,'AhJc')]],
        'CO 換成 A❤️ 以後有 98% 打 11.1bb。LJ 兩手也都最常打 25% 底池。少收半池，大多還是有下注。','raise')},
      {title:'A❤️ 會讓哪些手牌消失？',paragraphs:[
        '先把 A❤️ 放回牌堆。BTN 除了可以有 A❤️Q❤️，還能有 A❤️4❤️，既聽最大的同花，也聽一張 2 成順。A❤️J❤️ 更是跟你同樣頂對頂踢腳，還比你多了直接同花聽牌的機會。',
        '當 CO 拿走 A❤️，這幾組都消失。不過 K❤️Q❤️、J❤️T❤️ 還在。前者有兩張高牌加同花聽牌，後者頂對雖然踢腳落後，還能靠紅心反超。手上的一張 A❤️ 此時只能靠轉河連出兩張紅心成花。',
        '拿 A♠️J☘️，按 BTN 翻前跟注的比例算，對手還有 50.848 組牌，其中 7.116 組是兩張紅心。7.116 ÷ 50.848，約占 13.99%。改拿 A❤️J☘️，擋住紅心也放回黑桃，分子和分母都變了。這次是 4.394 ÷ 51.180，約占 8.59%。',
        '換成 LJ，那桌還要把小盲每組牌乘上翻牌過牌的比例。兩桌的同花聽牌占比都下降了超過 5%，卻只有 CO 打半池的頻率明顯下降。',
      ],chart:chart('兩張紅心的組合占對手當下範圍多少？',()=>[
        ['BTN 對 A♠️J☘️',share(jack.btn,heartDraw,'AsJc')],['BTN 對 A❤️J☘️',share(jack.btn,heartDraw,'AhJc')],
        ['SB 對 A♠️J☘️',share(jack.sb,heartDraw,'AsJc',true)],['SB 對 A❤️J☘️',share(jack.sb,heartDraw,'AhJc',true)]],
        '這些牌還沒面對下注。兩家少掉的都是能聽最大同花的組合，無法只用這張圖推算大注能換到多少棄牌。')},
      {title:'少了一批同花聽牌，改收小一點值多少？',paragraphs:[
        '假設 BTN 拿 A❤️Q❤️，面對 22.25bb 有機會跟進來等紅心或 Q。換成 A☘️Q☘️ 沒有同花聽牌，又因為對手是 AJ，就算轉牌中 A 也輸兩對。打大一點，很可能把後者趕走。這是兩手牌對上 AJ 的差別，BTN 實際上還得對付 CO 的整段下注範圍。',
        '拿 A♠️J☘️ 的 CO 可以遇到第一種對手，拿 A❤️J☘️ 就遇不到。要驗證少掉這批聽牌後，打半池的吸引力有沒有下降，可以直接把半池跟 25% 底池放在一起比。',
        'CO 拿 A♠️J☘️，兩個尺寸只差 0.04bb，常用的半池還略低，可能有收斂誤差。換成 A❤️J☘️，打半池少賺約 0.22bb。LJ 那桌即使沒拿紅心，打半池也已經少賺約 0.17bb，原本就不太需要用它。',
      ],chart:chart('J53 同一手 AJ，半池比 25% 底池多賺多少？',()=>[
        ['CO A♠️J☘️',gain(jack.co,'AsJc',50,25)],['CO A❤️J☘️',gain(jack.co,'AhJc',50,25)],
        ['LJ A♠️J☘️',gain(jack.lj,'AsJc',50,25)],['LJ A❤️J☘️',gain(jack.lj,'AhJc',50,25)]],
        '如果想簡化，這四種情況都用 25% 底池，至少相較於半池沒有少賺。這個比較還沒把過牌和其他尺寸算進來。',null,'bb')},
      {title:'把 J53 換成 KT5，A❤️ 的用途變了',paragraphs:[
        '翻牌換成 K❤️T🔷5❤️，手上仍是 AJ。現在一對也沒有，來一張 Q 才能完成最大的順子。假設 BTN 拿 A❤️Q❤️，他自己也在等 J 成順，還能等紅心成花。想靠下注逼他放棄就不容易。',
        '剛才拿頂對，希望有較差的牌肯跟注。現在只有 A high，如果對手少了這種很有理由繼續的聽牌，對詐唬反而有幫助。自己拿 A❤️ 還有後門花，遇到第四張牌是紅心，才會變成可以直接等一張紅心成花。',
        '兩桌都是拿 A❤️ 的 AJ 打半池少虧一點，但大部分情況仍然不必放大。尤其 LJ 在小盲過牌後，兩手都最常用 11.5bb。這裡還有 KQ、KJ 這些頂對，拿走 A❤️ 並沒有讓它們突然消失。',
      ],chart:chart('K❤️T🔷5❤️，AJ 打半池比 25% 底池多賺多少？',()=>[
        ['CO A♠️J☘️',gain(broad.co,'AsJc',50,25)],['CO A❤️J☘️',gain(broad.co,'AhJc',50,25)],
        ['LJ A♠️J☘️',gain(broad.lj,'AsJc',50,25)],['LJ A❤️J☘️',gain(broad.lj,'AhJc',50,25)]],
        '兩家拿 A❤️ 後的差距都縮小。少掉強聽牌是一個解釋方向，花色也改變了自己的勝率，不能把兩個效果分別算成多少 EV。',null,'bb')},
    ],
    rule:'看到自己擋住聽牌，先確認這筆下注想留下誰、想趕走誰。頂對少遇到願意跟注的聽牌，和 A high 少遇到難打走的聽牌，考量可以剛好相反。',
    transfer:'KT5 上 LJ 拿 A♠️J☘️，既然半池比 25% 底池少賺那麼多，乾脆免費看轉牌呢？',
    resolution:'11.5bb 仍比過牌多約 0.38bb。排除明顯少賺的尺寸以後，還要拿剩下的選項跟過牌比，才知道該不該下注。',
  }),
];
