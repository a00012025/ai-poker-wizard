import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {familyBoards} from '../../family-compare.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

// Pin each example to a physical board. The family is a navigation target,
// never the source of an action frequency in these lessons.
function table(board){
  const btn='c30-BTN-'+board,lj='c30-LJ-'+board,raised='c30-BB3-'+board;
  return {vsBtn:btn,vsLj:lj,btn:btn+'-X',lj:lj+'-X',raised,called:raised+'-X'};
}
const jack=table('Jd5h3h'),small=table('9h7h3d'),pair=table('Jh8h8d');
const mono=table('Ks7s2s'),dry=table('Ks7d2h');
const gaps=table('Jh9d7c'),oneGap=table('Th8d7c');
const kings=table('KhKdKc'),queens=table('QhQd6h'),low=table('7d6c5c');
const ace=table('Ah6d4h'),rainbow=table('Ad6s2h'),broad=table('KhTd5h');

const round=(v,d=2)=>+v.toFixed(d);
const pct=v=>round(v*100);
const sum=(rows,read)=>rows.reduce((n,r,i)=>n+read(r,i),0);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const bet=(id,c)=>pct(1-(c?suitDecision(id,c).freq[index(id,'X')]:nodes[id].actions[index(id,'X')].freq));
const action=(id,code)=>pct(nodes[id].actions[index(id,code)].freq);
function big(id,c){
  const {pot,actions}=nodes[id];
  const hand=c&&suitDecision(id,c);
  return pct(sum(actions,(a,i)=>{
    if(!a.jam&&Number(a.code.slice(1))<=.4*pot)return 0;
    return hand?hand.freq[i]:a.freq;
  }));
}
function gain(id,c,code){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,code)]-ev[index(id,'X')],4);
}

const holds=rank=>c=>c.includes(rank);
const classes=(...hands)=>c=>hands.includes(handClass(c));
const groups=(id,match)=>round(sum(suitDecisions(id),r=>match(r.combo)?r.reach:0));
function share(id,match){
  const rows=suitDecisions(id);
  return pct(sum(rows,r=>match(r.combo)?r.reach:0)/sum(rows,r=>r.reach));
}

// A known hand conditions BB's range on both the check and the live cards.
function checkedEights(id,hero){
  const x=index(id,'X');
  const rows=suitDecisions(id).filter(({combo})=>!hero.includes(combo.slice(0,2))&&!hero.includes(combo.slice(2)));
  const weight=r=>r.reach*r.freq[x];
  return pct(sum(rows,r=>r.combo.includes('8')?weight(r):0)/sum(rows,weight));
}
const openers=(board,read,suffix='')=>[['BTN'+suffix,read(board.btn)],['LJ'+suffix,read(board.lj)]];
const blinds=(board,read,suffix='')=>[['對 BTN'+suffix,read(board.vsBtn)],['對 LJ'+suffix,read(board.vsLj)]];
const firstIn=(board,read)=>[...blinds(board,read),['大盲 3bet',read(board.raised)]];

function lesson(combo,nodeIds,{sections,...text}){
  const [id]=nodeIds,[,line,board,check]=id.split('-');
  const family=familyBoards.find(item=>item.board===board).id;
  const hand=handClass(combo);
  const flopStudy={axis:'board',spot:'c30-'+line,family,role:check?'ip':'oop',hand,combo};
  const [first,...rest]=sections;
  return {...text,spectrum:id,focus:hand,nodeIds,flopStudy,sections:[{...first,followCombo:combo},...rest]};
}

export const sameFlopLessons=[
  lesson('Ad8d',[jack.lj,jack.btn,small.lj,small.btn],{
    id:'same-flop-jack',title:'J high 面拿 A🔷8🔷，BTN 幾乎都過牌，LJ 怎麼全打？',
    tags:['Chip EV','30bb','SRP','LJ','BTN','BB','J high','後門花'],
    holding:'Ad8d',
    intro:'30bb，LJ 拿 A🔷8🔷 開到 2.1bb，大盲跟。翻牌 J🔷5❤️3❤️，底池 5.7bb，大盲過牌。LJ 拿這手牌每次都打。換到 BTN 開一樣的尺寸，遇到同一張翻牌，下注卻只剩 0.7%。',
    question:'這手 A 高的攤牌勝率，從 BTN 的 52% 變成 LJ 的 52.5%。只多了 0.5%，足以讓打法完全相反嗎？',
    feedback:'把自己的牌先蓋起來。大盲看到的是一整個開池範圍，得先決定有多少牌能對付這筆下注。等看完兩邊的組成，再把 A🔷8🔷 放回去。',
    sections:[
      {title:'先找出 LJ 可以帶著多少牌一起打',paragraphs:[
        '這兩桌都只有大盲平跟，翻牌都是大盲先過牌。LJ 整個範圍在 J🔷5❤️3❤️ 幾乎每手都下注。BTN 只打約三分之二，需要選一些牌過牌，這時 A high 裡面哪幾組要留下來，才會真的出現分歧。',
        '如果理由只是 LJ 開得比較緊，那麼換成 9❤️7❤️3🔷，兩邊的下注頻率也應該拉開。這張同樣有兩張紅心，也只有一張方塊。實際上，LJ 跟 BTN 卻都只打六成左右。',
        '下圖只比較這兩張確切的翻牌。改掉 J 和 5 的點數，背後可以成對、順子聽牌的牌也跟著換了。拿它來找解釋的線索，還不能把結果推到所有 J high 或 9 高面。',
      ],chart:chart('大盲過牌後，開池方整體下注頻率',()=>[
        ...openers(jack,bet,' J53'),...openers(small,bet,' 973')],
        'LJ 在 J53 比 BTN 多打將近三分之一個範圍。到了 973，LJ 反而稍微少打一點。','raise')},
      {title:'數完十八組超對，還要除以多大的範圍？',paragraphs:[
        '先數 J53 上的 QQ、KK、AA。每種口袋對都有六組，兩桌都帶了完整的十八組進來。把逐花色表裡的牌照翻前出現的比重相加，BTN 約 591 組，LJ 約 308 組。十八組放進後者，占比接近前者兩倍。',
        '再看帶 J 的牌。同樣用這個算法，BTN 有約 87 組，LJ 只有約 56 組。可是除以各自總數，BTN 約 15%，LJ 反而有 18%。大盲對 LJ 遇到小注時，得面對更密集的頂對和超對。',
        '到了 973，LJ 仍有比較多超對，但帶 9 的牌只占約 11%，BTN 有約 14%。大盲可以拿 T8 或 86 聽雙頭順，也有 97 這些兩對。只憑超對密度，就很難解釋哪一家能讓更多沒中的牌一起下注。',
      ],chart:chart('逐花色表內，超對占開池方多少權重？',()=>[
        ...openers(jack,id=>share(id,classes('AA','KK','QQ')),' J53'),
        ...openers(small,id=>share(id,classes('AA','KK','QQ','JJ','TT')),' 973')],
        '牌面降到 9 高，TT 和 JJ 也變成超對。兩邊超對占比都上升，下注頻率卻一起下降。')},
      {title:'過牌以後還有哪些牌可以等？',paragraphs:[
        '回到 J🔷5❤️3❤️。BTN 拿 A🔷8🔷 就算現在過牌，對手有 KQ 或 QT 還是自己領先。轉牌出方塊，河牌又能聽到最大的同花。這個過牌保留了兩種贏法。',
        '換成 A♠️8♠️，桌面沒有黑桃。即使後面連發兩張，總共也只有四張。攤牌勝率從 52% 降到 49.4%，下注頻率卻升到六成。這種牌少了一條改善的途徑，讓還有六張成對機會的兩張高牌現在就棄掉，也有價值。',
        'LJ 這次幾乎沒有分配過牌，所以兩組 A8 都打。看到後門花，不需要先記它代表下注或過牌。先看整個範圍有多少牌需要留在過牌裡。',
      ],chart:chart('固定 J🔷5❤️3❤️，兩組同花 A8 的下注頻率',()=>[
        ...openers(jack,id=>bet(id,'Ad8d'),' 方塊'),...openers(jack,id=>bet(id,'As8s'),' 黑桃')],
        'BTN 的 A high 有後門花，反而更常拿免費轉牌。換到 LJ，花色差異幾乎不再影響打不打。','raise')},
      {title:'哪一個決定比較值得花時間修正？',paragraphs:[
        '拿 A🔷8🔷 在 BTN 打 1.15bb，EV 只比過牌少約 0.003bb。在 LJ 做同一件事，比過牌多約 0.027bb。雖然兩邊的頻率幾乎走到兩端，小注和過牌的差距都很薄，也可能受求解收斂影響。',
        '反過來，若把「這手牌要下注」直接理解成「需要把對手打走」，把尺寸拉到 7.1bb，兩個位置都開始比過牌差。尤其在 BTN，這筆下注比原本的底池還大。',
        '複盤時先檢查自己有沒有用很大的風險，去爭取一個本來就可能靠 A high 贏下來的底池。這個錯誤，比偶爾把過牌換成小注更值得先處理。',
      ],chart:chart('J53 拿 A🔷8🔷，各尺寸相對過牌的 EV',()=>[
        ...openers(jack,id=>gain(id,'Ad8d','R1.15'),' 1.15'),...openers(jack,id=>gain(id,'Ad8d','R7.1'),' 7.1')],
        '固定自己的牌，逐一跟同一桌的過牌比較。把注碼放大到超池，兩個位置都沒有因此多賺。',null,'bb')},
    ],
    rule:'先看整個範圍有多少下注空間，再替有攤牌價值的牌找過牌理由。位置越早、超對越密，仍要確認中間那一段牌有沒有接上翻牌。',
    transfer:'如果 LJ 拿回 A🔷8🔷，這次翻牌是 9❤️7❤️3🔷 呢？',
    resolution:'這手只打約 1.1%，BTN 乾脆全過。A high 和後門方塊都還在，這次兩個位置卻都有不少牌需要過牌。',
  }),
  lesson('Ad9d',[pair.btn,pair.lj,pair.called,pair.vsBtn,pair.vsLj,pair.raised],{
    id:'same-flop-pair',title:'J88 都打七成，為什麼同一手 A9 會差六成？',
    tags:['Chip EV','30bb','BTN','LJ','BB','疊牌面','阻擋效應','A9s'],
    holding:'Ad9d',
    intro:'30bb，BTN 拿 A🔷9🔷 開到 2.1bb，大盲平跟。翻牌 J❤️8❤️8🔷，大盲過牌。底池 5.7bb，BTN 約 97% 會打 1.15bb。只把開池方換成 LJ，這手牌連同其他尺寸加起來都只打 37%。',
    question:'兩邊看起來都應該用一大把弱牌打小。怎麼判斷自己的 A high 屬於哪一批？',
    feedback:'先看整體的下注頻率，再同時追兩手牌。如果有一手少打，另一手卻多打，光看整體很容易以為什麼都沒變。',
    sections:[
      {title:'三條行動線，下注頻率都在七成附近',paragraphs:[
        '先看兩個單次加注底池。大盲對 BTN、對 LJ 都超過 99% 過牌。兩位開池方在這張 J❤️8❤️8🔷 都有七成多會打，絕大部分都押 1.15bb，差不多是五分之一池。',
        '再加一桌，BTN 開到 2.1bb，大盲改成 3bet 到 8.2bb，BTN 跟。大盲這次只剩約 35% 過牌。等到這個過牌，BTN 也有七成會打，最常用的卻是 1.8bb，只占 17.9bb 底池的一成。',
        '所以第三桌雖然比例相近，能走到這個決策的機會小很多。BTN 在這裡是翻前跟注方，還遇到一個已經把大部分牌拿去下注的大盲。以下先回到前兩桌，讓底池和下注選項保持相同。',
      ],chart:chart('大盲過牌後，後位玩家下注的比例',()=>[
        ...openers(pair,bet,' 開池'),['BTN 跟 3bet',bet(pair.called)]],
        '最後一列要等大盲過牌才成立。拿這三個比例直接估每次翻牌會看到多少次後位下注，會把第三桌估得太高。','raise')},
      {title:'跟著 A9 和 AT，各換一次位置',paragraphs:[
        'A🔷9🔷 在 BTN 有約 58.8% 勝率，在 LJ 還有 58.1%。同一手換到 LJ，過牌從 2% 增加到將近 63%。若把原因全歸給更難對付的大盲，其他差不多強的 A high 也該跟著縮。',
        '試著換成 A☘️T🔷。它在兩桌的勝率分別約 58.1% 和 57.7%，同樣掉了一點，下注頻率卻往反方向走。BTN 只打一半，LJ 每次都打。',
        '兩手有個差別。A🔷9🔷 配上桌上的 8🔷，還能連跑兩張方塊做成最大的花。A☘️T🔷 沒有這條路，但攤牌靠 A high 分勝負時，多了一級踢腳。要保留哪些牌過牌，兩邊都有理由。',
      ],chart:chart('同一張 J❤️8❤️8🔷，兩手 A 高的下注頻率',()=>[
        ...openers(pair,id=>bet(id,'Ad9d'),' A9'),...openers(pair,id=>bet(id,'AcTd'),' AT')],
        '兩手牌換位置後，變化方向相反。不能把整體的七成下注平分給每一手 A high。','raise')},
      {title:'拿走一張 9，到底擋掉幾組三條？',paragraphs:[
        '桌上還沒出現的 8 是 8♠️ 和 8☘️。拿 9🔷，會擋到 9🔷8♠️ 和 9🔷8☘️。拿 9☘️，一樣擋到兩手，但其中一手變成同花的 9☘️8☘️。',
        '大盲面對 BTN 開池，9☘️8☘️ 只有約 2% 留在平跟範圍，面對 LJ 卻全部跟注。拿著 9☘️ 對 BTN 這桌的大盲，光靠它擋不到多少同花 98。換到 LJ，才真的少掉將近一整組。',
        '把 A 也算進去。先用大盲每種花色到達翻牌的權重乘上過牌頻率，再扣掉跟手上兩張牌重複的組合。用剩下帶 8 的權重除以全部剩下的權重，就得到這兩組 A9 實際面對的差別。',
      ],chart:chart('大盲過牌後，表內還有多少權重帶 8？',()=>['vsBtn','vsLj'].flatMap((key,i)=>
        ['Ad9d','Ac9c'].map((c,j)=>[(i?'LJ':'BTN')+(j?' 梅花':' 方塊'),checkedEights(pair[key],c)])),
        '擋牌的方向確實換了。可是同一桌內兩組 A9 的差距只有約 0.1%，單靠這項差別解釋不了整個下注策略。')},
      {title:'遇到很大的頻率差，先核對選錯會少賺多少',paragraphs:[
        '現在回到 A🔷9🔷 和 A☘️T🔷。把打 1.15bb 的 EV 扣掉過牌的 EV，四個結果都在正負 0.011bb 以內。當兩個動作幾乎一樣好，解裡分配多少頻率也可能受收斂影響。',
        '再試著把 A🔷9🔷 的下注放大到 4.75bb。BTN 比過牌少約 0.16bb，LJ 少約 0.13bb。原本的小注只需要對手偶爾棄掉一部分有機會反超的牌，大注卻增加了撞到 J 或三條時付出的代價。',
        '這也是為什麼看懂阻擋效應以後，還得回來算 EV。這兩手牌適合練習怎麼數組合。要決定實戰先修哪個錯誤，尺寸選錯的成本更明確。',
        '同樣的 J88，改拿 A☘️9☘️，下注率又變成 BTN 約 66%、LJ 約 95%。方向和方塊那組相反。兩桌用這手牌打 1.15bb 和過牌都只差不到 0.01bb，與其背哪種花色多打幾成，先找出明顯不適合的尺寸。',
      ],chart:chart('打 1.15bb 比過牌多賺多少？',()=>[
        ...openers(pair,id=>gain(id,'Ad9d','R1.15'),' A9'),...openers(pair,id=>gain(id,'AcTd','R1.15'),' AT')],
        'LJ 的 A9 少打一大截，小注和過牌卻只差 0.0004bb。看到這種差距，先保留兩個選項。',null,'bb')},
    ],
    rule:'碰到疊牌面先數還有哪兩張同點數的牌。扣掉自己擋住的花色以後，別忘了同花、不同花的翻前平跟率可能完全不同。',
    transfer:'換成 A☘️9☘️，BTN 和 LJ 仍然是一邊幾乎全打、另一邊過牌居多嗎？',
    resolution:'這手 BTN 打 65.8%，LJ 打 94.5%，順序又換過來了。兩桌拿它打 1.15bb 和過牌的差距都不到 0.01bb。',
  }),
  lesson('6h6c',[mono.lj,dry.lj,mono.btn,dry.btn,mono.raised,dry.raised,mono.called],{
    id:'same-flop-spade',title:'K72 變成三張黑桃，哪三組 66 還想下注？',
    tags:['Chip EV','30bb','LJ','BTN','BB','同花面','66','3bet'],
    holding:'6h6c',
    intro:'30bb，LJ 拿 6❤️6☘️ 開到 2.1bb，大盲跟。翻牌 K♠️7♠️2♠️，大盲過牌。手上只有一對 6，還沒拿到黑桃。LJ 卻有過半機會下注。',
    question:'如果把 6❤️ 換成 6♠️，牌力明顯改善。這一張黑桃對 BTN 和 LJ 的下注決定，影響會一樣大嗎？',
    feedback:'先固定點數，再把 7 和 2 改成不同花色。用彩虹面當對照，就能看出手裡原本差不多的六組 66，到了同花面從哪裡開始分開。',
    sections:[
      {title:'BTN 還是打九成，LJ 卻多了不少過牌',paragraphs:[
        '拿 K♠️7🔷2❤️ 對照 K♠️7♠️2♠️。兩桌開池尺寸相同，只有大盲跟，翻牌遇到過牌時底池 5.7bb。彩虹面 LJ 幾乎每手都打，BTN 則打九成。',
        '換到同花面，BTN 整體仍然打九成，LJ 剩下八成多。兩個位置的先後順序換了。就連總量變化很小的 BTN，打 1.15bb 的比例也從約 80% 降到 59%，有些牌改用其他尺寸下注。',
        '這裡只換了同一組點數的花色。兩家翻前選牌的規則相同，但是發出的公共牌拿掉了不同的 7 和 2，連有哪些底牌能一起出現也改變了。',
      ],chart:chart('大盲平跟再過牌，開池方下注頻率',()=>[
        ...openers(dry,bet,' 彩虹'),...openers(mono,bet,' 同花面')],
        'BTN 的整體頻率幾乎沒動，仍可能有一批牌改成過牌，另一批牌補進來。拿 66 就看得出這個交換。','raise')},
      {title:'先拆六組，分清楚同花聽牌和已經成花',paragraphs:[
        '桌上沒有 6，口袋 66 一共六組。固定一張 6♠️，另一張可以是紅心、方塊或梅花，正好三組。剩下三組連一張黑桃也沒有。',
        '拿 6♠️6☘️，手裡一張加上桌上三張，還差一張黑桃就能成花。拿 6❤️6☘️，假設轉牌來 9♠️，自己仍然只有一對。若對手拿 Q♠️J🔷，現在領先的一對 6 就被反超了。',
        '回到彩虹面，兩組 66 在 BTN 都有 60.5% 勝率，在 LJ 都有 57.4%。換到同花面，拿黑桃的往上走，沒黑桃的往下掉。這一來一回，比只看整格 66 的平均值更有用。',
      ],chart:chart('K♠️7♠️2♠️ 上，兩組 66 的攤牌勝率',()=>['btn','lj'].flatMap((key,i)=>
        ['6h6c','6s6c'].map((c,j)=>[(i?'LJ':'BTN')+(j?' 有♠️':' 無♠️'),pct(suitDecision(mono[key],c).equity)])),
        '兩個位置只換一張黑桃，都相差約 17%。拿 6♠️ 做成的同花仍可能輸給更大的黑桃，還不能把每張黑桃都算成乾淨的勝張。')},
      {title:'有黑桃的 66，誰拿去補了下注？',paragraphs:[
        'BTN 在彩虹面拿這兩組 66 都打約 46%。到了同花面，沒黑桃的只打 28%，有黑桃的升到 82%。如果只看第一張圖，會以為這兩手牌也跟整個 BTN 範圍一樣幾乎沒調整。',
        'LJ 的起點更高，兩組在彩虹面原本都全打。換成同花面，有黑桃的雖然比沒黑桃的常打，跟它自己在彩虹面相比，仍然少打了約四分之一。',
        '小注有機會讓兩張高牌放棄反超的機會。碰到對手繼續，6♠️ 多了一條改善的路，卻也擋到對手一部分較小的黑桃。這些效果同時存在，不能把手上有黑桃直接翻成固定的下注頻率。',
      ],chart:chart('同花面遇到大盲過牌，兩手 66 的下注頻率',()=>['btn','lj'].flatMap((key,i)=>
        ['6h6c','6s6c'].map((c,j)=>[(i?'LJ':'BTN')+(j?' 有♠️':' 無♠️'),bet(mono[key],c)])),
        '同一桌裡，有黑桃都比沒黑桃更常打。和原來的彩虹面相比，只有 BTN 那組帶黑桃的 66 增加了下注。','raise')},
      {title:'翻前大盲加到 8.2bb，換誰先選尺寸？',paragraphs:[
        '這次固定 BTN 開池，大盲再加注，BTN 跟。底池從 5.7bb 放大到 17.9bb，後手從 27.9bb 變成 21.8bb。翻牌先看大盲怎麼打，還沒輪到有位置的 BTN。',
        '大盲在彩虹面約 83% 下注，同花面約 78%。只看總數相差 5%，拆開來卻看到 4.5bb 的下注少了將近四成範圍，其中大部分改打 1.8bb。',
        '例如大盲拿 A♠️A❤️，這兩張翻牌都打九成多。彩虹面約 89% 打 4.5bb，同花面只有約 49% 打這個尺寸。這手在同花面還聽最大的花，權益略升，卻更常把注碼放小。',
        '大盲真的過牌，才輪到 BTN 決定要不要打這手 6❤️6☘️。三張黑桃上它還有約 43% equity，約三分之一會下注。打 1.8bb 跟過牌只差 0.003bb，改打半池 8.95bb，卻會少賺約 1.96bb。最先要記住的是這手牌不適合把底池做大。',
      ],chart:chart('大盲 3bet 被跟後，先行打兩個小尺寸的頻率',()=>['R1.8','R4.5'].flatMap(code=>
        [dry,mono].map((board,i)=>[(i?'同花面 ':'彩虹 ')+code.slice(1),action(board.raised,code)])),
        '1.8bb 約 10% 底池，4.5bb 約 25% 底池。把它們都叫小注，會看不出兩張翻牌之間最大的策略調整。','raise')},
    ],
    rule:'同花面把口袋對拆成有該花色和沒有該花色兩批。先比兩批在同一桌的打法，再跟各自在彩虹面的起點比較。',
    transfer:'大盲 3bet 後在三張黑桃過牌，BTN 拿 6❤️6☘️ 可以直接照單次加注底池的打法嗎？',
    resolution:'這時 BTN 的過牌對手是 3bet 那一方。這手有約 42.9% 勝率，約 33% 下注。打 1.8bb 跟過牌只差約 0.003bb，打到半池 8.95bb 卻少賺約 1.96bb。',
  }),
  lesson('Ac3c',[gaps.btn,gaps.lj,oneGap.btn,oneGap.lj,gaps.vsLj,oneGap.vsLj],{
    id:'same-flop-gaps',title:'J97 能有十六組順子，怎麼反而是只有四組的 LJ 打得多？',
    tags:['Chip EV','30bb','SRP','LJ','BTN','BB','順子','範圍優勢'],
    holding:'Ac3c',
    intro:'30bb，BTN 拿 A☘️3☘️ 開到 2.1bb，只有大盲跟。翻牌 J❤️9🔷7☘️，大盲過牌。底池 5.7bb。這手 A high 還能等後門梅花，BTN 約 97% 過牌。',
    question:'這張翻牌可以用 T8 做成順子。BTN 連不同花的 T8 都開，LJ 卻只有同花的四組。為什麼 A☘️3☘️ 換到 LJ 幾乎全打？',
    feedback:'把最強的牌數完，再往下看一層。想讓一大段範圍都能下注，只靠十幾組順子，還是得看看旁邊有多少一對也願意打。',
    sections:[
      {title:'先比較兩張都有人能翻到順子的牌面',paragraphs:[
        'J❤️9🔷7☘️ 和 T❤️8🔷7☘️ 都是三種花色，沒有現成同花。固定開到 2.1bb、大盲平跟，再等到大盲過牌。BTN 在兩張翻牌大約都打七成。',
        '換成 LJ，這兩張的差距就出來了。J97 打到約 95%，T87 卻不到八成。如果把兩個例子都記成「彩虹、能成順、開池方適度過牌」，就很難處理同樣一手沒中的 A high。',
        '為了知道這個差異從哪裡來，下面先數雙方已經拿到的順子，再把其中一張翻牌放大。這兩張是各自家族的一個例子，沒有把其他牌面一起平均。',
      ],chart:chart('大盲過牌後，兩位開池方各自打多少？',()=>[
        ...openers(gaps,bet,' J97'),...openers(oneGap,bet,' T87')],
        'BTN 在兩張翻牌相差不到 1%。LJ 卻差了將近 16%，最值得追的是兩桌大盲能帶進來哪些牌。','raise')},
      {title:'T87 讓大盲多出哪一條順子？',paragraphs:[
        'J97 要直接成順，兩張底牌必須是 T 和 8。每個點數都還有四種花色，四乘四是十六組。BTN 全部都開，LJ 只開四組同花。兩桌大盲都把十六組留在平跟範圍。',
        '換到 T87，J9 連成 J high 順，96 連成 T high 順。每種都各有十六組。大盲面對這兩個位置，兩種都能湊滿。BTN 有全部 J9 和同花 96，LJ 只剩同花 J9。',
        '對 LJ 來說，自己都只有四組順子，大盲卻從十六組增加到三十二組。連對手拿到的順子會不會跟自己的分池也不同。J97 雙方拿 T8，當下打平。T87 拿 J9 碰到 96，就有機會向另一條順子收一大筆。',
      ],chart:chart('依逐花色表計算，翻牌已成順的加權組數',()=>{
        const straight=classes('T8s','T8o'),both=classes('J9s','J9o','96s','96o');
        return [...openers(gaps,id=>groups(id,straight),' J97'),['BB J97',groups(gaps.vsLj,straight)],
          ...openers(oneGap,id=>groups(id,both),' T87'),['BB T87',groups(oneGap.vsLj,both)]];
      },'大盲兩列都取平跟 LJ、尚未行動時的牌。把對手的兩種順子都算進去，才知道為什麼兩張牌面不能共用同一套估計。',null,' 組')},
      {title:'J97 上，哪一家有更多牌能讓一對 9 拿價值？',paragraphs:[
        '只看 J97。逐花色表裡，BTN 整體約 569 組，LJ 約 294 組。把順子除以各自總數，BTN 約 2.8%，LJ 約 1.4%。就算改算密度，BTN 還是有優勢。',
        '但 QQ、KK 和 AA，兩家同樣有十八組。算成密度，這三種超對在 LJ 裡面反而接近兩倍。帶 J 的牌也是 LJ 比較密，約占 19%，BTN 約 15%。',
        '假設大盲拿 A9。碰到小注，不只要怕對手剛好有 T8，也得考慮大量壓住自己的一對。把順子和能向中對拿價值的牌分開數，就比較能理解 LJ 為什麼還有空間帶著許多高牌一起打。',
      ],chart:chart('固定 J97，順子和超對在開池方範圍的占比',()=>[
        ...openers(gaps,id=>share(id,classes('T8s','T8o')),' 順子'),
        ...openers(gaps,id=>share(id,classes('QQ','KK','AA')),' 超對')],
        'BTN 多出來的順子約占 1.5%，LJ 多出來的超對約占 3%。這兩段牌的優勢落在不同人手裡。')},
      {title:'輪到手上的 A high，先看過牌能留下什麼',paragraphs:[
        'A☘️3☘️ 在 BTN 有約 45.1% 勝率，換成 LJ 約 43.4%。這手對上大盲稍微變弱，下注卻增加到 99.6%。只拿自己的勝率替下注畫一條線，就會把兩桌的方向排反。',
        '在 BTN 再換成 A♠️3♠️。桌面沒黑桃，失去後門花，勝率降到約 42.2%，這次接近七成會打。兩手牌都沒直接擋到 T8，差別還包括過牌能不能等到一張打開新聽牌的轉牌。',
        'BTN 拿 A☘️3☘️ 打 1.15bb 比過牌少約 0.03bb，LJ 多約 0.01bb。這種邊界可能受收斂影響。要抓的是哪個位置需要替比較多 A high 保留過牌，實戰不必逐一背下四種花色。',
      ],chart:chart('J97 上，A3 有沒有後門花的下注差異',()=>[
        ...openers(gaps,id=>bet(id,'Ac3c'),' 梅花'),...openers(gaps,id=>bet(id,'As3s'),' 黑桃')],
        'BTN 的兩手 A3 分工很明顯，LJ 則都下注。要用後門花區分打法，先確認這個範圍有多少過牌要分。','raise')},
    ],
    rule:'順子多的一方可以在最強的牌上占優勢。要判斷一般高牌能不能跟著打，還要看超對、頂對有多密，以及對手能拿哪些牌抵抗。',
    transfer:'同樣有後門梅花，把 A☘️3☘️ 換成 K☘️Q☘️，BTN 也會等轉牌嗎？',
    resolution:'這次 BTN 全打。KQ 還能等一張 T 直接湊出 K high 順。就算對手已經有 T8，剩下三張 T 仍能反超它。兩張高牌和後門花之外，多了一條很有分量的改善路徑。',
  }),
  lesson('AsAh',[kings.raised,queens.raised,kings.called,queens.called],{
    id:'same-flop-trips',title:'大盲 3bet 拿 AA，翻到葫蘆為什麼比兩對更常過牌？',
    tags:['Chip EV','30bb','BTN','BB','3bet','公共牌三條','高疊牌面','AA'],
    holding:'AsAh',
    intro:'30bb，BTN 開到 2.1bb，大盲拿 A♠️A❤️ 加到 8.2bb，BTN 跟。翻牌 K❤️K🔷K☘️，底池 17.9bb，後手 21.8bb。大盲已經是 K 帶 A 的葫蘆，卻有約 82% 會先過牌。',
    question:'換成 Q❤️Q🔷6❤️，AA 只剩兩對，下注頻率卻升到 94%。一樣的兩個位置、同一棵翻前行動樹，哪一張翻牌比較需要主動下注？',
    feedback:'先把兩張翻牌上最常見的口袋對排一次。AA 兩邊都贏 TT，但讓 TT 免費看一張轉牌，付出的代價很不一樣。',
    sections:[
      {title:'這次從過牌以前開始看',paragraphs:[
        '大盲翻前最後一次加注，翻牌先行。兩張翻牌的底池一樣大，剩餘有效籌碼除以底池，也就是 SPR，都只有約 1.22。打一筆小注被跟，轉牌就能用不到一個底池把剩下的籌碼推完。',
        '在三張 K 上，大盲整體只有約四分之一會下注。換成兩張 Q 帶一張 6，卻打到九成以上。這個差距在任何一方做出翻牌動作以前就存在。',
        '如果只記得翻前最後加注的人有 AA、KK，看到 KKK 就會出現一個問題。現在只剩 K♠️，一手 KK 都不可能有了。翻前那批大對子之中，整整一格被公共牌拿光。',
      ],chart:chart('同一條 3bet 線，大盲先行的下注頻率',()=>[
        ['三張 K',bet(kings.raised)],['兩張 Q',bet(queens.raised)]],
        '兩邊能用的尺寸、剩下的籌碼都相同。光是知道 SPR 低，還無法判斷要不要在翻牌先打。','raise')},
      {title:'誰比較常拿到最後一張 K？',paragraphs:[
        '把翻牌固定在 K❤️K🔷K☘️。拿到 K♠️ 就是四條。沒拿到 K，只有口袋對能在這一刻和桌上三張 K 組成葫蘆。這兩批牌可以分開數，不會重複。',
        '大盲 3bet 的牌裡，有 A♠️K♠️、K♠️Q♠️ 可以做成四條。BTN 跟進來的牌雖然找不到這兩組，卻有不少同花 K4 到 K9，還有不同花 KQ。表內按各自翻前權重計算，帶 K 的比例反而是 BTN 較高。',
        '再看葫蘆。大盲有完整的 AA 和 QQ，但 TT 到 22 合計只占表內約 2%。這一段在 BTN 卻占約 21%。所以 BTN 不只四條比較密，還有許多能壓住大盲同花 AQ、同花 AJ 的小葫蘆。',
      ],chart:chart('KKK 上，兩家各自到達翻牌的權重占比',()=>[
        ...[kings.raised,kings.called].map((id,i)=>[(i?'BTN':'BB')+' 四條',share(id,holds('K'))]),
        ...[kings.raised,kings.called].map((id,i)=>[(i?'BTN':'BB')+' 葫蘆',share(id,c=>c[0]===c[2])])],
        '這裡用兩家逐花色表各自的翻前權重數牌。BTN 的數字沒有乘上大盲的過牌率，和指定大盲拿 AA 以後遇到四條的機率也不同。')},
      {title:'已經贏過 TT，還怕它看到一張 T 嗎？',paragraphs:[
        'KKK 上，轉牌來 T，對手 TT 最好的五張仍是三張 K 配兩張 T，仍然輸給 K 帶 A 的葫蘆。換成 QQ6，轉牌同樣來 T，對手直接做成 T 帶 Q 的葫蘆，原本的 AA 馬上落後。',
        '再把對手換成兩張紅心。在 QQ6 上，兩張公共牌紅心已經給了它一張牌就能完成的同花。大盲的 A❤️ 擋掉最大花聽，還有較小的紅心組合可以跟注。回到 KKK，對手就算連發兩張補到普通同花，仍然贏不了這手葫蘆。',
        '所以大盲這一組 AA 在 KKK 有約 89.5% 勝率，反而可以多等。QQ6 只有 81.7%，卻很常先下注。注意一個例外。大盲在 QQ6 真過牌後，換成 BTN 拿同一組 AA，解裡又全部過牌了。',
      ],chart:chart('拿 A♠️A❤️，換到翻牌先行與後行各看一次',()=>['raised','called'].flatMap((line,i)=>
        [kings,queens].map((board,j)=>[(i?'BTN':'BB')+(j?' QQ6':' KKK'),bet(board[line],'AsAh')])),
        '後兩列比較的是兩種發牌。大盲先行和 BTN 遇到過牌時，面對的範圍已經不同，兩家不會同時拿著這兩張 A。','raise')},
      {title:'要保護兩對，何必一次推完？',paragraphs:[
        'QQ6 上大盲這組 AA，光是 4.5bb 就占約 82%。如果被跟，轉牌底池 26.9bb，後手 17.3bb，剩下大約 67% 底池。要把整副牌打完，這個尺寸已經足夠。',
        'KKK 上打 4.5bb 比過牌少約 0.13bb。QQ6 則多約 0.05bb。這兩個差距都遠小於直接推完的損失。大注讓許多比自己差的牌比較難跟注，四條或三條 Q 卻不容易被趕走。',
        '拿 AA 考慮慢打，先問對手補到想要的那張牌時，能不能反超？如果他連中牌都很難領先，讓他便宜看下一張牌的代價就低一些，還有機會在下一街多拿一些價值。',
      ],chart:chart('大盲拿 A♠️A❤️，下注相對過牌的 EV',()=>['R4.5','RAI'].flatMap((code,i)=>
        [kings,queens].map((board,j)=>[(j?'QQ6':'KKK')+(i?' 全下':' 4.5'),gain(board.raised,'AsAh',code)])),
        '翻牌能低成本安排兩街，就不需要因為後手短，把小注的價值牌一律改推。',['raise','raise','jam','jam'],'bb')},
    ],
    rule:'公共牌三條先數四條和口袋對。遇到普通疊牌面，再多看一層，哪些落後的牌只要一張轉牌就能趕上。',
    transfer:'在 KKK 上，大盲過牌，BTN 拿更小的 4🔷4☘️ 也應該等嗎？',
    resolution:'這手反而全打。若大盲有同花 98，發一張 9 或 8 就能做成更大的葫蘆。相同對手、相同轉牌，AA 能等，44 讓牌的代價卻很高。',
  }),
  lesson('Ac2h',[low.vsLj,low.vsBtn,low.raised],{
    id:'same-flop-lead',title:'765 上大盲對 LJ 少領打，怎麼 A☘️2❤️ 這組反而打到九成？',
    tags:['Chip EV','30bb','BB','BTN','LJ','三連面','領打','3bet'],
    holding:'Ac2h',
    intro:'30bb，LJ 開到 2.1bb，大盲拿 A☘️2❤️ 跟。翻牌 7🔷6☘️5☘️，底池 5.7bb。大盲第一個行動，還沒成對，也沒有一張牌就能完成的同花聽牌。這手卻有約九成會先打 1.9bb。',
    question:'如果開池的是 BTN，大盲能帶更多低牌進來，整體也比較常領打。這組 A2 應該更常打才對吧？',
    feedback:'先看大盲是用哪些順子打底，再把 A2 和一手頂對放進來。這兩手牌換了開池方，下注頻率會往完全不同的方向走。',
    sections:[
      {title:'先把大盲的三種先行機會分清楚',paragraphs:[
        '前兩桌都是大盲平跟 2.1bb，對手是翻前最後加注的人。大盲搶先往底池放錢，叫做領打。這張 765，對 BTN 約三成會領打，對 LJ 降到兩成左右。',
        '第三桌讓 BTN 開池，大盲改加到 8.2bb，BTN 跟。大盲還是第一個行動，但現在是大盲延續自己翻前的加注。底池變成 17.9bb，後手只剩 21.8bb，這時有超過八成會下注。',
        '前兩桌的下注選項只有 1.9bb 和全下，解裡幾乎都用 1.9bb。第三桌多了從 1.8bb 到 13.4bb 的幾個選項。範圍、底池和可以選的尺寸一起變動，八成和三成之間的差距不能全歸給主動權。',
      ],chart:chart('同一張 7🔷6☘️5☘️，大盲先行下注頻率',()=>firstIn(low,bet),
        '前兩列比較大盲平跟誰的開池。最後一列改成大盲 3bet、BTN 跟，這筆下注是延續下注。','raise')},
      {title:'把 98、84、43 分成同花和不同花',paragraphs:[
        '7、6、5 可以往上補 98，往兩邊補 84，或往下補 43。面對 BTN，大盲平跟範圍裡有十二組不同花 43，面對 LJ 則一組也沒有。同花 43 和同花 84，兩桌各有四組。',
        '往上看，方向剛好相反。98s 對 BTN 很少平跟，四種花色加起來只剩約 0.08 組。對 LJ 卻有完整四組。兩桌的不同花 98 都有十二組，合計平跟 BTN 時約 32 組順子，平跟 LJ 時有 24 組。',
        '大盲改成 3bet，三類順子只剩同花 98，約 3.92 組。可是整個表內範圍也從七百多組縮到不到九十組。把兩個數字相除，順子的密度卻是三桌最高。',
      ],chart:chart('大盲逐花色表內，已經成順的權重占比',()=>firstIn(low,id=>
        share(id,classes('98s','98o','84s','84o','43s','43o'))),
        '大盲 3bet 後的順子幾乎都在最頂端。大盲平跟 BTN，額外多出來的主要是最小的 43。')},
      {title:'只換 A 和 2 的花色，先打的理由還在嗎？',paragraphs:[
        '固定 A☘️2❤️。大盲對 BTN 只有約 39.3% 勝率，對 LJ 有 39.9%。牌力差不多，領打率卻從 3.5% 變成 90.3%。把梅花放到 2 上，換成 A❤️2☘️，兩邊幾乎都過牌。',
        '桌上已經有兩張梅花，拿 A☘️ 還得連發兩張才成花。它現在就能擋掉 A☘️K☘️、A☘️Q☘️ 這類有最大花聽的牌，若下一張是梅花，自己也多了河牌可以改善的機會。拿 2☘️，兩個效果都不一樣。',
        '還有個很容易忽略的分母。拿到 A☘️2❤️，對 BTN 只有約 14% 走平跟，對 LJ 約 61%。所以它在兩邊領打範圍的實際分量，比單看翻牌的頻率差更多。',
      ],chart:chart('大盲平跟後，兩組 A2o 的領打頻率',()=>[
        ...blinds(low,id=>bet(id,'Ac2h'),' A☘️'),...blinds(low,id=>bet(id,'Ah2c'),' 2☘️')],
        '對 LJ 拿 A☘️2❤️，打 1.9bb 和過牌的 EV 只差約 0.008bb，最常用的選項反而少了這麼一點 EV，可能有收斂誤差，九成並非唯一合理比例。','raise')},
      {title:'換成頂對，剛才的方向整個翻回來',paragraphs:[
        '現在大盲拿 T☘️7❤️。面對 BTN，翻牌大約一半會領打。對 LJ，勝率同樣在 61% 左右，卻只打約 3%。這次它跟整個大盲範圍的變化方向一致，剛才那手 A high 才是例外。',
        '再走一次第三桌。大盲用這手牌約 19% 會 3bet 到 8.2bb，真的被跟後，這張翻牌的下注頻率升到 100%，其中 46% 直接推。這時候手上的頂對約有 55% 勝率，甚至比平跟後還低。',
        '為什麼有條件打這麼大？若先打 13.4bb 被跟，轉牌底池 44.7bb，只剩 8.4bb。頂對還有不少壞轉牌，現在推就能讓對手當下決定要不要跟注全下。不過兩個尺寸的 EV 只差約 0.001bb，這份解也把兩者都留下來。',
        '同一桌 3bet 底池，大盲拿 A☘️2❤️ 還是可以打小注，約 53% 打 1.8bb、13% 打 4.5bb，其餘過牌。改成直接推，反而比過牌少約 1.76bb。拿著 A☘️ 能擋到對手的一些跟注牌，卻沒有頂對被跟時的勝率。',
      ],chart:chart('大盲換成 T☘️7❤️，三桌的下注頻率',()=>firstIn(low,id=>bet(id,'Tc7h')),
        '小底池裡，頂對和帶 A☘️ 的高牌由不同位置挑出來領打。大底池裡，還得多算跟完這一注，下一街有多少籌碼可用。','raise')},
    ],
    rule:'大盲先行先辨認翻前是平跟還是再加注。平跟時比較能保留哪些順子，再挑具體聽牌和一對。再加注時，先算每個尺寸會留下多大的轉牌決定。',
    transfer:'大盲用 A☘️2❤️ 走 3bet 這條線，也會跟 T☘️7❤️ 一樣常推嗎？',
    resolution:'這組 A high 約 53% 打 1.8bb、13% 打 4.5bb，其餘過牌，沒有全下。推完比過牌少約 1.76bb。能用阻擋牌搭配小注，還不代表值得拿整疊籌碼冒險。',
  }),
  lesson('8s8c',[ace.btn,ace.lj,ace.vsBtn,ace.vsLj,rainbow.btn,rainbow.lj,rainbow.vsBtn,rainbow.vsLj,broad.btn,broad.lj],{
    id:'same-flop-size',title:'A64 拿 88，為什麼 BTN 常打 80% 底池，LJ 卻只打 20% 到 30% 底池？',
    tags:['Chip EV','30bb','BTN','LJ','BB','單 A','下注尺寸','88'],
    holding:'8s8c',
    intro:'30bb，BTN 拿 8♠️8☘️ 開到 2.1bb，大盲跟。翻牌 A❤️6🔷4❤️，底池 5.7bb，大盲過牌。BTN 這次很常打到 4.75bb。換成 LJ 開池，這手牌最常用的兩個尺寸卻是 1.15bb 和 1.9bb。',
    question:'兩家拿 88 都幾乎沒有過牌。既然一樣想打，為什麼一個位置常常打到 80% 底池，另一個才打 20% 到 30% 底池？',
    feedback:'先看大盲翻前跟進來的牌裡，哪些已經贏過 88。接著想，下注放大以後，自己還能靠哪些更差的牌跟注或放棄勝率。',
    sections:[
      {title:'兩家幾乎每手都延續下注，差別在尺寸',paragraphs:[
        '這張 A❤️6🔷4❤️ 上，BTN 和 LJ 都打到 99% 以上。把尺寸從最小排到最大，兩桌都是 1.15、1.9、3.15、4.75、7.1bb，還有全下。',
        '先用 40% 底池當分界。前兩個尺寸算小注，從 3.15bb 開始算較大的下注。分母固定是輪到開池方行動的全部範圍，包含過牌。這樣才知道有多少牌真的放進較大的尺寸。',
        '分開看，BTN 超過一半會打大，LJ 卻不到兩成。這個位置差異比兩家的總下注頻率差距大得多。接下來要分辨，是每一手都等比例縮小，還是只有特定一段牌特別想換尺寸。',
      ],chart:chart('大盲過牌後，A64 的總下注頻率與超過 40% 底池的比例',()=>[
        ...openers(ace,bet,' 全部'),...openers(ace,big,' 大注')],
        '大注已經算在前兩列的總下注裡。LJ 少用的大注，多半轉成小注，沒有跟著變成過牌。','raise')},
      {title:'大盲對 LJ 和對 BTN，留下的 A 差在哪裡？',paragraphs:[
        '桌上一張 A，剩下三張。拿 AJ 來算，最多有三組同花、九組不同花。面對 BTN，大盲沒有把 AJ 留在這條平跟線。面對 LJ，逐花色表裡卻有三組同花 AJ，還有約 7.6 組不同花 AJ。',
        '也有相反的例子。大盲拿不同花 A8，對 BTN 還有約 7.9 組，對 LJ 約 4.7 組。不同踢腳走的方向可以相反，得把所有帶 A 的牌合起來看。',
        '這次把兩手 88 都先蓋起來，只算大盲到達翻牌、還沒行動的權重。平跟 LJ 時帶 A 的比例明顯較高。換成另一張 A🔷6♠️2❤️，同樣看到這個差別。兩張翻牌連最低點數也變了，只適合檢查方向。',
      ],chart:chart('大盲逐花色表內，持有 A 的權重占比',()=>[
        ...blinds(ace,id=>share(id,holds('A')),' A64'),...blinds(rainbow,id=>share(id,holds('A')),' A62')],
        '遇到 LJ 開池，大盲平跟後更常有頂對以上的 A。把中對子放進大注以前，要先估一下被這些牌繼續的代價。')},
      {title:'同一組 88 放進去，兩個尺寸各能賺多少？',paragraphs:[
        'A64 上，8♠️8☘️ 對大盲仍有約 71.2% 勝率。它贏過 6、4 和許多還沒成對的高張。若對手有 KQ，兩張牌都能在轉牌反超 88。現在下注，即使只讓它棄牌，也有保護的收益。',
        '換到 LJ，這手的勝率降到 66.1%。BTN 打 4.75bb 相對過牌多賺約 0.25bb，但打 1.15bb 也多賺約 0.24bb。LJ 打同樣兩個尺寸，和過牌的差距都不到 0.004bb。',
        '因此第一個需要記的是，BTN 在這裡把 88 全部過牌，會放掉不少價值。至於兩個下注尺寸之間，頻率差了很多，EV 卻很近，實戰不需要為了精準重現這個比例花太多力氣。',
      ],chart:chart('固定 8♠️8☘️，下注超過 40% 底池的頻率',()=>[
        ...openers(ace,id=>big(id,'8s8c'),' A64'),...openers(rainbow,id=>big(id,'8s8c'),' A62')],
        'A62 上兩個位置也有很大的尺寸差。這個現象在彩虹面仍然存在，所以不能只用 A64 有紅心聽牌來解釋。','raise')},
      {title:'把 A 換成 K，再加一張 T，規律還在嗎？',paragraphs:[
        '最後換成 K❤️T🔷5❤️。開池方和大盲的位置不動，底池也還是 5.7bb。這張翻牌，BTN 整體只剩約 5% 打大，LJ 反而有約 36%。',
        '挑出 A❤️K🔷。在兩桌都是頂對頂踢腳，還有一張最大的紅心，攤牌勝率都顯示 87.1%。BTN 約 86% 打最小的 1.15bb，LJ 則約 63% 打 3.15bb。連手牌勝率都這麼接近，尺寸依然能走到兩端。',
        '這時可以讓配到 T 的牌和順子聽牌跟注、向它們拿價值，也要面對 KT、TT、55。跟 A64 的 88 相比，自己已經站到頂對這一邊。回頭看整體，帶 K 的牌在 LJ 也比 BTN 更密，原本那條「後位更常打大」就不能一路照搬。',
        '同一張 K❤️T🔷5❤️，LJ 拿回 8♠️8☘️ 也有約 95% 下注，打到四成底池以上卻只有約 16%。現在連對手的 Tx 都贏過自己，能跟大注又輸給 88 的牌少了很多。',
      ],chart:chart('K❤️T🔷5❤️，整體與 A❤️K🔷 打大注的頻率',()=>[
        ...openers(broad,big,' 整體'),...openers(broad,id=>big(id,'AhKd'),' AK')],
        '換一張牌面，大小注的順序翻轉。即使兩桌拿同一手頂對，還得看旁邊有哪些強牌能一起用這個尺寸。','raise')},
    ],
    rule:'先看打不打，再看不同尺寸分到哪些牌。把最常用的尺寸和過牌比一次，再跟其他下注比一次，就能分清楚哪一步值得優先調整。',
    transfer:'回到 K❤️T🔷5❤️，如果仍然拿開頭的 8♠️8☘️，LJ 也會打得很大嗎？',
    resolution:'LJ 這手有約 95% 打，但只有約 16% 打到 40% 底池以上。兩張公共牌都已經比 8 大，原本 88 能向誰拿價值，得重新想一次。',
  }),
];
