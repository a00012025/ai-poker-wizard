import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';

// Both flops start with a BB check. The paid turns use different flop sizes.
function paths(flop,size,eight){
  const btn='c30-BTN-'+flop+'-X',reply=btn+'-vs-R'+size;
  const turn=(stem,card)=>({bb:stem+'-'+card,btn:stem+'-'+card+'-X'});
  return {btn,reply,paid:turn(reply+'-C',eight),ace:turn(reply+'-C','Ac'),
    free:turn(btn+'-X',eight),freeAce:turn(btn+'-X','Ac')};
}
const ten=paths('Th8d7c','1p9','8c'),jack=paths('Jh9d7c','1p15','8d');
const paired=ten.paid.btn,over=ten.ace.btn,four=jack.paid.btn,high=jack.ace.btn;
const aces=[ten.freeAce.btn,jack.freeAce.btn];
const round=n=>+n.toFixed(2);
const pct=x=>round(100*x);
const mixed=[null,'raise',null,'raise'];
const twoClubs=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const turn=id=>boardText(nodes[id].board.slice(-2));
const cards=(combos,read)=>combos.map(c=>[boardText(c),read(c)]);

function example(combo,tags,...ids){
  return {tags:['ChipEV','30bb','BTN','BB','SRP','轉牌',...tags],
    nodeIds:ids,spectrum:ids[0],focus:handClass(combo)};
}
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const bet=(id,c)=>pct(1-suitDecision(id,c).freq[index(id,'X')]);
function gain(id,c,size){
  const {ev}=suitDecision(id,c);
  return +(ev[index(id,'R'+size)]-ev[index(id,'X')]).toFixed(3);
}
function compare(ids,c){
  return ids.flatMap(id=>{
    const {rows}=jointDeal(id).find(p=>p.pos===nodes[id].actor);
    return [[turn(id)+' 權益',pct(rows.find(r=>r.combo===c).equity)],[turn(id)+' 下注',bet(id,c)]];
  });
}

// Start with random paired deals. For a fixed holding, remove the blocked
// cards once and use every remaining opponent's own reach, even below 0.005.
function joint(id,pos,match){
  const {board}=nodes[id],{rows}=jointDeal(id).find(p=>p.pos===pos);
  return pct(rows.reduce((s,r)=>s+(match(r,madeCategory(board,r.combo))?r.p:0),0));
}
const mass=rows=>rows.reduce((v,r)=>v+r.reach,0);
function opponent(id,c){
  return legalReplies(c,jointDeal(id).find(p=>p.pos!==nodes[id].actor).rows);
}
function share(id,c,match){
  const rows=opponent(id,c);
  return pct(mass(rows.filter(match))/mass(rows));
}
const river=(id,h,v)=>pct(showdownRates(nodes[id].board,h,[v])[0]);
// Compare two opposing subsets for each holding. Use the opponent's reach
// within each subset after card removal, never a nine-out assumption.
function matchups(id,hands,groups){
  const {board}=nodes[id];
  return hands.flatMap(h=>{
    const rows=opponent(id,h);
    return groups.map(([label,accept])=>{
      const chosen=rows.filter(r=>accept(r.combo,madeCategory(board,r.combo)));
      const rates=showdownRates(board,h,chosen.map(r=>r.combo));
      const points=chosen.reduce((s,r,i)=>s+r.reach*rates[i],0);
      return [boardText(h)+' 對 '+label,pct(points/mass(chosen))];
    });
  });
}

export const branchTurnLinks=[
  {
    id:'branch-turn-links-draw',title:'K☘️Q☘️ 多聽一個順子，大盲反而把下注的機會讓出去',
    aim:'從一手聽花分清楚，有多少勝張和適不適合主動下注。',
    ...example('KcQc',['T87','聽花','領打'],ten.paid.bb,ten.ace.bb,paired,over,ten.btn,ten.reply),
    intro:'30bb，BTN 開到 2.1bb，BB 拿 K☘️Q☘️ 跟。翻牌 T❤️8🔷7☘️，BB 過牌跟注 1.9bb。轉牌 8☘️，底池 9.5bb，這手牌終於聽到花。',
    question:'如果轉牌改成 A☘️，河牌連 J 都能補成最大的順子。這兩張梅花上，哪一張更適合 BB 先打？',
    feedback:'8☘️ 上 BB 會自己下注，A☘️ 上卻全過。把同一組底牌拿到 BTN 那邊，等 BB 過牌再看，答案剛好反過來。要解釋這個差異，先看兩家的成牌各自從哪裡來。',
    sections:[
      {title:'先固定底池，再換持牌的人',followCombo:'KcQc',paragraphs:[
        'BB 的 K☘️Q☘️ 面對翻牌 1.9bb，約 87% 會跟。這時還得轉牌、河牌連來兩張梅花才能成花。到了 8☘️，BB 終於可以靠一張梅花反超一對 T，會主動打 1.9bb 或 4.75bb。',
        '現在換 BTN 拿 K☘️Q☘️。翻牌他有約 27% 選了 1.9bb。下注被跟，轉牌看到 8☘️，BB 過牌，BTN 把這手牌全部過回去。換成 A☘️ 卻每次都打。',
        '這是兩次分開的發牌。前兩列輪到大盲先決定，後兩列則已經知道大盲過牌。這個資訊很重要，尤其在 8☘️，大盲的整個範圍還有四成會先下注。',
      ],chart:chart('K☘️Q☘️ 在兩個位置的轉牌下注率',()=>[ten.paid.bb,ten.ace.bb,paired,over].map(id=>[
        nodes[id].actor+' · '+turn(id),bet(id,'KcQc')
      ]),'BB 用這手聽牌主動打的那張轉牌，BTN 遇到過牌反而願意免費看河牌。兩家手裡的牌相同，能選的下一步不同。','raise')},
      {title:'8 這一對，原本比較常在誰手裡？',paragraphs:[
        '先放下 KQ，讓兩家從原來的範圍裡發牌。每個組合依照翻前和翻牌走到這裡的比例配對，去掉雙方底牌衝突的情況。8☘️ 上只數三條，A☘️ 上只數一對 A，兩對、順子、葫蘆都另計。',
        '例如 9☘️8❤️，大盲面對 1.9bb 約 79% 跟注，按鈕有機會選這個尺寸時卻只用約 25%。轉牌配 8，這手剛升級成三條，BB 約九成主動打，能向 T 和拿著一張 9 的聽牌取價。',
        '換成 A☘️，翻牌打過的 A 高有一大批成了頂對。大盲跟進來的牌裡，恰好一對 A 的比例只有約 3%。連大盲的 J☘️9☘️ 已經是最大順子，這時也跟著整個範圍一起過牌。',
      ],chart:chart('剛發轉牌，誰比較常升級？',()=>[
        ...['BB','BTN'].map(pos=>[pos+' 三條 8',joint(ten.paid.bb,pos,(_,k)=>k===3)]),
        ...['BB','BTN'].map(pos=>[pos+' 一對 A',joint(ten.ace.bb,pos,(r,k)=>k===1&&r.key.includes('A'))])
      ],'8☘️ 上 BB 有更多三條可以搭配聽牌下注。A☘️ 上，BTN 反而有一大段新頂對可以繼續收錢。')},
      {title:'多聽一個順子，勝張真的變多了嗎？',paragraphs:[
        '假設 BTN 拿 A♠️T♠️。轉 8☘️，K☘️Q☘️ 還有三張 K、三張 Q 和八張梅花能贏。第九張梅花 T☘️ 會讓對手做成葫蘆，得扣掉。',
        '轉 A☘️，對手現在有兩對，單中 K 或 Q 都沒用了。除了原本要扣掉 T☘️ 的那八張梅花，只多出三張非梅花的 J。聽到更強的牌，反而從十四張勝張變成十一張。',
        '換成 BTN 拿 9❤️8❤️，結果就顛倒了。8☘️ 上對方有三條，連 9☘️ 都會讓他補到葫蘆。A☘️ 上對手只剩一對 8，這次所有梅花、六張 K 或 Q，以及三張非梅花的 J 都能贏。',
      ],chart:chart('BB 持 K☘️Q☘️，固定 BTN 後的攤牌權益',()=>['AsTs','9h8h'].flatMap(c=>
        [ten.paid.bb,ten.ace.bb].map(id=>[turn(id)+' 對 '+boardText(c),river(id,'KcQc',c)])),
        '每列都把 44 張合法河牌發一遍。聽牌不能只數自己能做出幾種牌，還要問對手原來的頂對、中對各自升級成什麼。'),
        riverStudy:{board:nodes[ten.paid.bb].board,seats:['BB','BTN'],hands:[['KcQc','KhQh'],['AsTs','9h8h','AcJc']],initial:'Tc'}},
      {title:'同樣拿 KQ，換成兩張紅心還能打嗎？',paragraphs:[
        '把兩張梅花換成 K❤️Q❤️。這組翻牌也有後門花，面對 1.9bb 約九成會跟。轉 8☘️，兩張紅心失去了成花的機會，BB 就全過。原來拿梅花可以先打的那一手，對整個 BTN 範圍有約 42% 權益，紅心只剩約 27%。',
        '兩張梅花還會擋住對手一部分同花聽牌。固定大盲的底牌，把 BTN 沒有衝突的組合依到達權重加起來，兩張梅花的比例確實降低。像原本可能和我們一起聽花的 K☘️J☘️ 就拿不到了。',
        '這裡同時改了自己的勝張和對方能拿到的牌。若直接說「少碰到聽花，所以更常下注」，就解釋不了同樣拿走兩張梅花，到了 A☘️ 卻完全不打。',
      ],chart:chart('BB 換花色，BTN 有兩張梅花的比例',()=>[ten.paid.bb,ten.ace.bb].flatMap(id=>
        ['KcQc','KhQh'].map(c=>[turn(id)+' 對 '+boardText(c),share(id,c,twoClubs)])),
        '拿梅花在兩張轉牌上都擋掉不少聽牌，只有一張會領打。先看各自能拿什麼成牌取價，才有辦法挑一起打的聽牌。')},
      {title:'比較大盲自己先打的代價',paragraphs:[
        '在 8☘️ 上，BB 拿 K☘️Q☘️ 打 1.9bb 約占六成，4.75bb 約占四成。兩個尺寸相對過牌都略有收益。換成 A☘️，同樣兩個尺寸卻連小的都少賺將近 0.6bb。',
        '這時 BB 過牌，BTN 整體幾乎每次都會下注。大盲可以連同 J9 這種強牌一起等對方開價，過牌仍有機會把錢放進去。手上沒有這一槍以後 BB 怎麼跟、怎麼加的資料，還不能替這手聽花選好下一步。',
      ],chart:chart('BB 拿 K☘️Q☘️，主動下注相對過牌的 EV 差',()=>[ten.paid.bb,ten.ace.bb].flatMap(id=>
        [1.9,4.75].map(size=>[turn(id)+' 打 '+size,gain(id,'KcQc',size)])),
        '8☘️ 上次數較少的 4.75bb 反而略高，兩個尺寸差約 0.01bb，可能有收斂誤差。最值得避免的是把這套打法搬到 A☘️。',null,'bb')},
      {title:'最後換到按鈕，過牌能保住什麼？',paragraphs:[
        '8☘️ 上，BTN 遇到 BB 過牌，拿 K☘️Q☘️ 也跟著過，河牌一定看得到。打出去若碰到加注，就可能得再付一筆錢才能等花。這是有位置才能確定拿到的好處。',
        'A☘️ 上 BTN 則連沒有花的 K❤️Q❤️ 都會繼續打。兩組都能靠 J 補順，紅心這手打 5.2bb 相對過牌的收益還比較大。這個差距也包含它免費看河牌沒有梅花那手值錢。',
      ],chart:chart('輪到 BTN，打 5.2bb 相對過牌的 EV 差',()=>[paired,over].flatMap(id=>
        ['KcQc','KhQh'].map(c=>[turn(id)+' · '+boardText(c),gain(id,c,5.2)])),
        '有位置的聽牌多了一個選擇。先估免費看河牌本來值多少，再判斷這一槍有沒有多賺。',null,'bb')},
      {title:'對方也聽花，還有幾張能贏？',paragraphs:[
        '最後回到 8☘️，大盲拿 K☘️Q☘️。假如按鈕拿的是 A☘️J☘️，剩下的梅花沒有一張能讓我們贏。反而要靠各三張 K 和 Q，贏過他的 A 高。',
        '有趣的是換成 K❤️Q❤️，更只剩四張。K☘️、Q☘️ 雖然也讓自己成對，卻同時把對方的花補好。手裡有兩張梅花時，這兩張牌根本不可能再出現在河牌。',
        '把 BTN 所有兩張梅花的牌放回來，按翻牌打 1.9bb 留下的分量加權。固定 BB 拿 K☘️Q☘️ 以後，約 1.32 組帶 A☘️，另外約 4.28 組沒有。兩群都在聽花，卻要分開估計自己還能贏多少。',
      ],chart:chart('轉 8☘️，BB 對兩類梅花聽牌的攤牌權益',()=>matchups(ten.paid.bb,['KcQc','KhQh'],[
        ['有 A',c=>c[1]==='c'&&c[3]==='c'&&c.includes('Ac')],
        ['無 A',c=>c[1]==='c'&&c[3]==='c'&&!c.includes('Ac')]
      ]),'每列都只對其中一群聽花。換掉自己的梅花，對手原本不可能拿到的 K☘️、Q☘️ 也一起回到牌堆。')},
    ],
    rule:'轉牌多了聽牌，先找出兩家各自升級的成牌。沒位置過牌還得等對方決定，有位置過牌則可以直接看下一張。',
    transfer:'若對手拿 A 高很常在翻牌過回去，轉 A 後還能照這個比例打第二槍嗎？',
    resolution:'原本會在小注範圍裡中頂對的牌，有一部分改走雙過。先重估按鈕能繼續取價的牌有多少，再調整一起下注的 K 高。單靠這兩張轉牌無法給出改動後的頻率。',
  },
  {
    id:'branch-turn-links-pair',title:'T7 翻牌中兩對，轉牌又配一張 8，連 T9 都比它好打',
    aim:'從最佳五張牌重算取價對象，辨認哪一種兩對會被公牌取代。',
    ...example('Td7d',['T87','兩對','四條'],paired,over,ten.free.btn,ten.paid.bb,ten.free.bb,ten.btn,ten.reply),
    intro:'30bb，BTN 拿 T🔷7🔷 開到 2.1bb，BB 跟。翻牌 T❤️8🔷7☘️，BB 過牌，BTN 打 1.9bb 被跟。轉牌 8☘️，底池 9.5bb，BB 再次過牌。',
    question:'翻牌明明贏 KT 和 T9，多一張 8 怎麼會同時輸給這兩手牌？',
    feedback:'先把桌上的牌挑出最好的五張。翻牌的第二對來自手上的 7，轉牌卻改用公牌的兩張 8。現在兩手都有 T 的時候，7 只剩踢腳的作用，連踢腳都可能跟大家共用。',
    sections:[
      {title:'同樣是兩對，先看哪兩對算數',followCombo:'Td7d',paragraphs:[
        '翻牌的 T🔷7🔷 是兩對，一對 T 和一對 7。轉牌雖然湊到三個對子，比大小時只能選五張。現在要拿一對 T、一對 8 和一張 7。對手只要有 T，至少也能用同樣的公牌湊出這兩對。',
        '如果轉牌是 A☘️，這個問題就消失了。T 和 7 仍各算一對，剛中一對 A 的牌還落後我們，反而多了一群可能付錢的對手。真正要當心的是 AT、A8、A7 也在這張牌做出更大的兩對。',
        '兩張轉牌的底池相同，都是翻牌打 1.9bb 之後的決策。8☘️ 上 BTN 拿 T7 還有六成多權益，卻完全不打。A☘️ 上則幾乎每次都打。',
      ],chart:chart('BB 過牌後，T🔷7🔷 的攤牌權益與下注率',()=>compare([paired,over],'Td7d'),
        '兩對這個名字從頭到尾沒變，對手用一張 T 就能追上的機會卻變了。實戰第一步是重新挑出自己的五張牌。',mixed)},
      {title:'如果原本拿的是 T9，情況剛好相反',paragraphs:[
        'T🔷9🔷 在翻牌只有頂對加兩頭順。轉 8☘️ 也變成 T 和 8 兩對，卻多了一張 9 當踢腳，聽順又還在。拿 BB 確實會跟翻牌的 K♠️T♠️、Q♠️8❤️ 分別試一次。',
        '對 KT，T7 河牌靠兩張 7 能贏，還有四張 A、兩張 8 和最後一張 T 會平分。換成 T9，平分的七張沒變，能贏的卻有四張 J、四張 6 和三張 9。圖上手牌固定後，平分只算半個底池。',
        '對 Q8 的三條，兩手都能等最後兩張 T 做大葫蘆。T7 就算河牌再中 7，挑出最好的五張是三張 7 帶一對 T，輸給三張 8 帶一對 7。T9 則還能靠 J 或 6 做順子。',
      ],chart:chart('轉 8☘️，兩手牌各自對上 KT 和 Q8 的權益',()=>['KsTs','Qs8h'].flatMap(v=>
        ['Td7d','Td9d'].map(h=>[boardText(h)+' 對 '+boardText(v),river(paired,h,v)])),
        'T9 從翻牌就落後 KT、領先 Q8，到了這張轉牌，遇到哪一手都還能靠順子追。T7 看得到的兩張 7，遇到三條連勝張都算不上。'),
        riverStudy:{board:nodes[paired].board,seats:['BTN','BB'],hands:[['Td7d','Td9d'],['KsTs','Qs8h','Jc9c']],initial:'7s'}},
      {title:'9 也會拿走一些希望對手有的牌',paragraphs:[
        '公牌 T、8、7，原本 J9 和 96 都能成順。從 T7 換成 T9，拿走一張 9，會少遇到一些順子。固定 BTN 的手牌後，把 BB 跟過翻牌又過轉牌的合法組合，按各自走到這裡的比例加總。',
        'BB 拿 9🔷7❤️ 也是兩對，雖然落後，仍能靠兩頭順追上 T7。這組牌確實會跟翻牌又過轉牌，若肯再付一筆錢，也是我們很想遇到的牌。換成 T🔷9🔷，偏偏把對手的 9🔷 拿走了。',
        '圖裡把所有帶 9 的牌另外列出來，包含前面的順子。這一欄的降幅比較大，不能把少遇到的牌通通算成避開了強牌。',
      ],chart:chart('轉 8☘️，BB 過牌範圍裡的順子和所有帶 9 的牌',()=>['Td7d','Td9d'].flatMap((h,i)=>{
        const name=i?'T9':'T7';
        return [[name+' 對順子',share(paired,h,r=>madeCategory(nodes[paired].board,r.combo)===4)],
          [name+' 對帶 9',share(paired,h,r=>r.key.includes('9'))]];
      }),'一張 9 同時減少順子和聽牌。前者讓人比較敢打，後者可能減少能收錢的對象，兩件事要分開想。')},
      {title:'打 5.2bb，T9 連 AA 都比下去了嗎？',paragraphs:[
        '這張牌上 BTN 最常用的尺寸是 5.2bb。T9 有將近四分之三會用這個尺寸，T7 全過。換成 A♠️A🔷，對 BB 整個過牌範圍的權益約 75%，甚至比 T9 高一點，卻有 99% 過牌。',
        'AA 已經贏所有只有一張 T 的兩對，免費看到河牌有不少底池可以拿。遇到三條就少了 T9 那八張順子的機會。若更差的牌蓋掉、較強的牌繼續，原先較高的平均權益不一定能換到更高的下注收益。',
        '再看 T♠️8♠️。已經是葫蘆，也很少用這個尺寸。一手怕被更好的牌繼續，一手希望對手還有牌能繼續，都可能選過牌。',
      ],chart:chart('轉 8☘️ 打 5.2bb，相對過牌的 EV 差',()=>cards(['Td7d','Td9d','AsAd','Ts8s'],c=>gain(paired,c,5.2)),
        'T9 打這個價格只比過牌好一點，T7 硬打卻少賺約 0.45bb。練習時先把容易錯估的 T7 認出來。',null,'bb')},
      {title:'如果連最後兩張 8 都在手裡',paragraphs:[
        '換成 8♠️8❤️。這時 BB 連一組三條 8 都沒有了，BTN 打第二槍的比例只剩約 1%。慢打的好處很直觀，自己拿光了兩張最希望對方拿來付錢的牌，也幾乎不怕河牌被追過。',
        '「幾乎」有個例外。BB 跟過翻牌又過牌的範圍裡，確實有 6☘️5☘️。河牌發 4☘️ 或 9☘️ 都能做成同花順。換成 J☘️9☘️，只能靠 T☘️。J♠️9♠️ 雖然同樣從翻牌就有順子，這時已經沒有勝張。',
      ],chart:chart('BTN 拿四條 8，逐張發完 44 張河牌',()=>cards(['Js9s','Jc9c','6c5c'],c=>river(paired,'8s8h',c)),
        '把大盲全部合法組合算回來，四條的攤牌權益約 99.98%。只顯示到小數一位時會看到 100%，仍有極少數河牌能翻盤。')},
      {title:'別把「四條擋住取價對象」背成一定要過牌',paragraphs:[
        '如果翻牌雙方都過，轉牌同樣是 8☘️，BB 再過一次。四條仍然擋光了 8，可是現在 BTN 有約 98% 會往 5.7bb 裡打 1.15bb。回到 T🔷7🔷，也有超過八成用這個小注。',
        '拿 T7 時，BB 恰好是三條的比例，從翻牌被跟那條線的約 14% 降到雙過的約 5%。加上底池還小，現在只要花一點錢，就有機會向 7 或聽牌取價。這兩條線都沒收錄轉牌下注後的回應，能確認的是這兩手重新開始用小注。',
      ],chart:chart('翻牌被跟或雙過，轉 8☘️ 後 BTN 的下注率',()=>[paired,ten.free.btn].flatMap((id,i)=>
        ['Td7d','8s8h'].map(h=>[(i?'雙過 ':'被跟 ')+boardText(h),bet(id,h)])),
        'T7 在雙過後打 1.15bb 只比過牌多約 0.007bb，可能有收斂誤差。看到它常打小注，別順手把尺寸也放大。','raise')},
      {title:'如果大盲已經有 J9，還想把 7 換成 9 嗎？',paragraphs:[
        '回到翻牌小注被跟、轉牌 8☘️ 的 9.5bb 底池。剛才對上 KT 或 Q8，T9 能追順子，表現都比 T7 好。現在換成 BB 拿 J☘️9☘️。這次補 6，T9 做到 T 高順，對手卻早就有 J 高順了。',
        'T7 還能靠兩張 7、兩張 8 和一張 T 做葫蘆，五張都獨贏。T9 只剩兩張 8 和一張 T 能獨贏，另外三張 J 只能平分。把平分算一半，反而比 T7 少半張。',
        '把對手所有的 J9 都算進來，這點差距仍在。可是拿 T9 才會少遇到 J9，而且對上跟自己同樣是 T 和 8 兩對的牌，領先的幅度更大。這兩群牌對下注的影響自然不一樣。',
      ],chart:chart('BB 過牌後，按鈕對兩類成牌的攤牌權益',()=>matchups(paired,['Td7d','Td9d'],[
        ['T 兩對',(c,m)=>m===2&&c.includes('T')],['J9',c=>c[0]==='J'&&c[2]==='9']
      ]),'先看 9 能擋掉哪些強牌，再看剩下那些強牌是靠什麼贏你。遇上已經做好的順子，9 的價值就和遇到 KT 時不同。')},
    ],
    rule:'公牌配對，先重排五張牌。原本的兩對剩下什麼踢腳、落後還能靠什麼反超，往往比翻牌領先多少更重要。',
    transfer:'這次如果拿的是 T8，翻牌同樣兩對，轉 8 還會被 KT 追過嗎？',
    resolution:'手裡的 8 讓我們湊成三張 8 帶一對 T，KT 只有兩對。這時要擔心的反而是自己拿著一張 T 和一張 8，讓對手少了不少肯付錢的牌。',
  },
  {
    id:'branch-turn-links-low',title:'6♠️5♠️ 等到 8 成順，為什麼不打第二槍？',
    aim:'判斷一張聽牌有幾張乾淨勝張，並比較成牌和落空後下注的用途。',
    ...example('6s5s',['J97','卡順','詐唬'],four,high,jack.paid.bb,jack.ace.bb,jack.freeAce.btn,jack.freeAce.bb,jack.btn,jack.reply),
    intro:'30bb，BTN 拿 6♠️5♠️ 開到 2.1bb，BB 跟。翻牌 J❤️9🔷7☘️，BB 過牌，BTN 打 1.15bb 被跟。轉牌 8🔷，BB 再過，底池 8bb。',
    question:'等到唯一能成順的點數，卻把整手過回去。換成不相干的 A☘️，這手牌反而會往底池裡打 6.65bb，錢是想從哪裡賺？',
    feedback:'成順以後，很多原本領先我們的牌已經不需要打走了。麻煩在於，接得住大注的那一端也有很多順子，而且只要一張 T 就比我們大。換成 A☘️，連對手沒成對的 K 高都值得設法趕走。',
    sections:[
      {title:'先看清楚跟過的是多大一注',followCombo:'6s5s',paragraphs:[
        'BTN 的 6♠️5♠️ 在翻牌大約三分之一過牌，打 1.15bb 約占 22%。這次追的是這一小注。BB 付 1.15bb 就能打到 8bb 的池，K♠️T♠️、Q☘️T♠️ 和 6🔷5🔷 都有跟進來的組合。',
        '8🔷 發下來，BTN 拿 5、6、7、8、9 成順。對上 BB 過牌後的範圍，這手小順約有 74% 權益，卻全部過牌。換成 A☘️，只有約 11% 權益，反而每次都打。',
        '這裡的權益先假設雙方不再下注，直接發完河牌。假如 8🔷 上較弱的牌面對下注就蓋掉，原先那七成多不見得有多少能變成額外的收入。',
      ],chart:chart('BB 過牌後，6♠️5♠️ 的權益和下注率',()=>compare([four,high],'6s5s'),
        '同樣翻牌打兩成池被跟，轉牌要從頭看一次下注能多賺什麼。小順現在可以免費看河牌，6 高放棄進攻時能贏的牌卻很少。',mixed)},
      {title:'一張 T 就夠贏，對手還剩多少？',paragraphs:[
        '固定 BTN 拿 6♠️5♠️，BB 有一張 T 就可以用 7、8、9、T、J 組出 J 高順。多帶一張 Q，還能再往上組到 Q 高。只有跟我們一樣拿 65 的牌，才是同樣大的 9 高順。',
        '扣掉已經用掉的兩張黑桃，依每一手 BB 跟翻牌、過轉牌的權重加總。圖中三列都是占 BB 整個過牌範圍的比例。大約五次有一次會遇上順子，當中能和我們平起平坐的 65 只占很小一段。',
        'BB 有沒有可能拿到大順就自己打了？確實有一部分會先出手。可是 Q☘️T♠️ 面對翻牌小注約六成跟，轉牌成了最大順仍有接近九成過牌。這批牌在我們輪到決策時還在。',
      ],chart:chart('8🔷，BB 過牌範圍裡各種順子的比例',()=>[
        ['Q 高順',share(four,'6s5s',r=>r.key.startsWith('QT'))],
        ['J 高順',share(four,'6s5s',r=>r.key.includes('T')&&!r.key.startsWith('QT'))],
        ['9 高順',share(four,'6s5s',r=>r.key.startsWith('65'))]
      ],'6 和 5 能擋到同樣的小順，卻沒擋掉任何一張 T。拿著順子，真正怕對手有的那一段還是很完整。')},
      {title:'兩對、同一手 65、大順，河牌各自怎麼分？',paragraphs:[
        '若 BB 拿 J♠️9♠️，河牌剩兩張 J、兩張 9 能讓他補成葫蘆。還有四張 T 會把整個公牌連成 J 高順，兩家平分。剩下三十六張，底池都歸 65。',
        '若 BB 拿 K♠️T♠️，只有剩餘三張 T 能幫我們分到一半。換成 Q☘️T♠️，連這三張都不算，因為對方仍可以用 Q 做更大的順子。',
        '還有一個很容易漏掉的例外。BB 同樣拿 65，兩張卻都是方塊。轉牌上兩家暫時一樣大，河牌九張方塊卻都會讓 BB 獨贏。把其他三十五張各算半個底池，我們的權益就不到四成。',
      ],chart:chart('8🔷 上的 6♠️5♠️，逐張發完河牌能拿多少？',()=>cards(['Js9s','KsTs','QcTs','6d5d'],v=>river(four,'6s5s',v)),
        '對兩對還能取價，對大順卻幾乎沒有追過去的機會。打 4.4bb 的 EV 比過牌少約 0.20bb，硬打大注的代價已經看得出來。'),
        riverStudy:{board:nodes[four].board,seats:['BTN','BB'],hands:[['6s5s','6d5d'],['KsTs','QcTs','QdTd']],initial:'7d'}},
      {title:'轉 A☘️ 沒成順，四張 8 還能不能算？',paragraphs:[
        '改成轉 A☘️。遇到同一手 J♠️9♠️，河牌有四張 8 能成順反超。遇到 9☘️8❤️，只剩三張。如果 BB 是 T♠️8♠️，對方翻牌就有 J 高順，等到 8 還是輸。',
        '碰到 Q☘️T♠️ 更有趣。河牌來 8 反而會幫對手湊出 Q 高順。能贏的是三張 6 和三張 5，單純靠一對贏過 Q 高。這六張看起來和原先想聽的順子毫無關係，卻比那四張 8 有用。',
      ],chart:chart('轉 A☘️，6♠️5♠️ 對上不同跟注牌的攤牌權益',()=>cards(['Js9s','9c8h','Ts8s','QcTs'],v=>river(high,'6s5s',v)),
        '要拿小卡順詐唬，先看有多少張牌能讓自己贏過願意繼續的那一段。這些手牌都跟過翻牌，還不知道哪些會接轉牌的大注。')},
      {title:'大注配哪一手價值牌？',paragraphs:[
        'A☘️ 上，BTN 的 A🔷8♠️ 中頂對又能靠 T 補順，接近九成用 6.65bb。6♠️5♠️ 也有九成用這個尺寸。前者可以向較弱的 A 和帶聽牌的一對取價，後者則希望連 9 或 7 都要考慮蓋牌。',
        '把 6♠️ 留著，5♠️ 換成 9♠️，已經有一對 9，對手沒中的 K 高、Q 高都輸給我們。這手 96 約 98% 過牌。拿 9☘️6☘️ 也有一對，又多了聽花，則約七成打比較小的 4.4bb。',
        '假設對手只要不蓋牌，我們就輸掉這一注，打 6.65bb 搶 8bb 得有約 45% 棄牌才打平。實際上 6 高被跟仍能反超。這個打平點只能用來估算風險，看不出真有多少人會蓋。',
      ],chart:chart('轉 A☘️，打 6.65bb 相對過牌的 EV 差',()=>cards(['6s5s','9s6s','9c6c','Ad8s'],c=>gain(high,c,6.65)),
        '兩手 96 都不太想打這個大注，但有梅花的一手還常用其他價格。少打一種尺寸和少下注，要分開判斷。',null,'bb')},
      {title:'翻牌雙過，6 高也不用逢 A 就打',paragraphs:[
        '這次不改轉牌，只把翻牌換成兩家都過。BB 在 A☘️ 又過牌，手裡高牌超過一半，照理說好像更容易把人打走。結果 BTN 拿 6♠️5♠️ 幾乎全過。',
        '原來 BTN 整體也從翻牌小注被跟後的約 94% 下注，降到雙過後的約 38%。現在往 5.7bb 裡打 4.75bb，跟先前打 6.65bb 一樣約八成三池，但這次相對過牌只多約 0.003bb，可能有收斂誤差。',
      ],chart:chart('同樣轉 A☘️，固定 BTN 拿 6♠️5♠️',()=>[high,jack.freeAce.btn].flatMap((id,i)=>{
        const label=i?'雙過':'被跟';
        return [[label+' BB 高牌',share(id,'6s5s',r=>madeCategory(nodes[id].board,r.combo)===0)],
          [label+' BTN 打',bet(id,'6s5s')]];
      }),'對手高牌多，不等於那群高牌都會棄牌。兩條線上 BTN 自己能代表哪些好牌，以及過牌還能贏多少，都要重算。',mixed)},
      {title:'一樣是最小順，再多聽一個花呢？',paragraphs:[
        '回到轉牌 8🔷，把自己換成 6🔷5🔷。剛才對上 Q☘️T♠️，兩張黑桃沒有任何機會。現在還有九張方塊可以贏。可是一旦大盲拿 Q🔷T🔷，七張沒出現的方塊裡只剩一張能贏，哪一張？',
        '河牌 7🔷，我們從 5🔷 一路接到 9🔷。對手少一張 J🔷，只能用手裡的 Q🔷 做同花。其餘六張方塊都會讓兩家一起成花，兩張小方塊就不夠看了。',
        '把大盲跟過小注又過牌的所有 QT 算回來，換到方塊確實讓權益從零回到約 18%。但 6🔷5🔷 仍有約 94% 過牌。打 4.4bb 比過牌少約 0.063bb，差距比兩張黑桃小，還沒小到值得照著最大順打。',
      ],chart:chart('只遇到 QT，或把大盲所有帶 T 的順子放回來',()=>matchups(four,['6s5s','6d5d'],[
        ['QT',c=>c[0]==='Q'&&c[2]==='T'],['全部 T',c=>c.includes('T')]
      ]),'全部 T 裡面已經包含 QT。每組依照翻前到轉牌的分量計算，不會把九張能贏和只剩一張的情況各算一半。')},
    ],
    rule:'小順先看有多少更大順子還留著。沒中時，先列出靠一對也能贏的對手，再找哪些較好的牌可能被打走。',
    transfer:'如果大盲的防守很鬆，小順是不是就該改成取價？',
    resolution:'要分清楚他是翻牌跟得鬆，還是在一張 T 就成順的轉牌也肯用普通一對跟。後者才直接增加小順能收錢的對象。這裡沒有轉牌下注後的回應，不能把假設當成已算出的調整。',
  },
  {
    id:'branch-turn-links-ten',title:'翻牌最大順，轉牌忽然跟所有拿 T 的人一樣大？',
    aim:'遇到公牌補上手中的 8，分辨平分、被超過和仍能取價的對局。',
    ...example('Th8h',['J97','順子','平分底池'],four,high,jack.free.btn,jack.paid.bb,jack.ace.bb,jack.free.bb,jack.btn,jack.reply),
    intro:'30bb，BTN 拿 T❤️8❤️ 開到 2.1bb，BB 跟。翻牌 J❤️9🔷7☘️，BB 過牌，BTN 打 1.15bb 被跟。轉牌 8🔷，底池 8bb，BB 又過牌。',
    question:'本來得拿兩張底牌才能湊好的順子，公牌把其中一張補上來，原先的優勢還剩多少？',
    feedback:'翻牌要自己同時拿 T 和 8。現在公牌有了 8，手上的 8 不必再用，任何一張 T 都能成 J 高順。更麻煩的是，拿 T 的人如果另一張是 Q，已經比我們多連了一格。',
    sections:[
      {title:'8🔷 沒有拆掉順子，卻改變了對手的牌',followCombo:'Th8h',paragraphs:[
        'T❤️8❤️ 在翻牌有約 27% 打 1.15bb。BB 的 K♠️T♠️ 原本要等 8 或 Q，面對這個小注約一半會跟。Q☘️T♠️ 的另一頭是 K，也有六成會跟。這兩手現在都等到了 8。',
        '把轉牌換成 A☘️，KT 和 QT 都還沒補到順子。BTN 的 T8 還是最大順，約九成打 4.4bb。換回 8🔷，BTN 仍有約 85% 攤牌權益，卻連所有尺寸加起來也打不到一半。',
        '這裡的重要差異是對手從落後變成跟我們平手，甚至反超。自己的五張牌從翻牌到轉牌一張都不用換，也會發生這種事。',
      ],chart:chart('翻牌 T❤️8❤️ 打小注被跟，換轉牌後的權益和下注率',()=>compare([four,high],'Th8h'),
        '多一批平分的牌，不會讓平均權益立刻掉到五成以下，卻可能讓願意付錢又輸給我們的牌少很多。',mixed)},
      {title:'別把所有一張 T 的順子一起打',paragraphs:[
        '先挑三手 BTN 在翻牌會選這個價格的牌。T❤️8❤️ 是原來的最大順，T❤️T🔷 原本只是一對 T，Q♠️T♠️ 還在聽牌。翻牌的起點完全不同，轉牌卻一起成順。',
        'Q♠️T♠️ 做成 Q 高，能向大多數只有一張 T 的牌取價。T❤️T🔷 和 T❤️8❤️ 用的卻都是同一組公牌，攤開來都只有 J 高順。看下注率，TT 幾乎跟最大順一樣積極。',
      ],chart:chart('轉 8🔷，三手順子各有多常下注？',()=>cards(['Th8h','ThTd','QsTs'],h=>bet(four,h)),
        '拿 TT 時第二張 T 雖然用不進五張牌，還是從牌堆裡少掉了。這張 T 對手也拿不到。','raise')},
      {title:'拿第二張 T，究竟擋掉了誰？',paragraphs:[
        '先扣掉 BTN 的兩張底牌，把 BB 跟過翻牌、轉牌選了過牌的權重加總。圖裡將大盲的 T 分兩群。有 Q 的那群已經領先，其他 T 暫時和我們一樣大。從 T8 換成 TT，兩群都少了。',
        '拿 TT 也讓大盲多了一張 8 可用。BB 原本不能有的 9☘️8❤️，現在可以拿來跟翻牌，轉牌中了兩對也有八成多會過牌。把帶 8 而且恰好一對或兩對的牌合起來，從約 38 組增加到 55 組。',
        '這些新留下來的牌裡，有些可能願意抓詐唬或追葫蘆。這是 TT 比較有機會主動取價的理由。圖裡算到 BB 過牌為止，沒有後面這些兩對真的跟了多少次。',
      ],chart:chart('固定 BTN 手牌，BB 各剩幾組更大順和同大順？',()=>['Th8h','ThTd'].flatMap((h,i)=>{
        const name=i?'TT':'T8',rows=opponent(four,h);
        return [[name+' 對 QT',round(mass(rows.filter(r=>r.key.startsWith('QT'))))],
          [name+' 對其他 T',round(mass(rows.filter(r=>r.key.includes('T')&&!r.key.startsWith('QT'))))]];
      }),'手上的第二張 T 減少撞到大順和平分的機會，少拿一張 8 又讓大盲保有更多落後的一對、兩對。',null,' 組')},
      {title:'同一條順子，對方卻可以只贏不輸',paragraphs:[
        '如果對上 T♠️8♠️，兩家都沒有同花機會，44 張河牌都平分。換成 K♠️T♠️，情況不一樣。河牌來 Q，我們做成 Q 高順，對手可以把 K 也用上，從 9 一路連到 K。四張 Q 都歸他，剩下四十張才平分。',
        '對上 Q☘️T♠️，現在已經落後。只剩三張 Q 能把對方的優勢放到公牌上，讓兩手都用 T 湊到 Q 高順。這三張還只能分一半，所以實際權益只剩約 3.4%。',
        '再換 BTN 拿 Q♠️T♠️，對上大盲 K♠️T☘️，這次我們領先，但河牌 Q 仍會讓對方完成 K 高順。自己拿掉了一張 Q，還要躲另外三張。',
      ],chart:chart('轉 8🔷，固定兩家底牌後 BTN 的攤牌權益',()=>[
        ['T8 對 T8',river(four,'Th8h','Ts8s')],['T8 對 KT',river(four,'Th8h','KsTs')],
        ['T8 對 QT',river(four,'Th8h','QcTs')],['QT 對 KT',river(four,'QsTs','KsTc')]
      ],'現在同大，只是在描述目前最好的五張牌。只要還有一張河牌，就得找出有沒有哪一方能把平分變成獨贏。'),
        riverStudy:{board:nodes[four].board,seats:['BTN','BB'],hands:[['Th8h','QsTs'],['KsTc','KdTd','QcTd']],initial:'Qd'}},
      {title:'最需要保留下注的，是哪一段？',paragraphs:[
        '固定打 4.4bb。Q♠️T♠️ 如果跟著過牌，平均少賺約 0.18bb。換成 TT，這一槍的額外收益只剩約 0.03bb。T8 打出去和過牌又更接近了。',
        '回到 T8。打 2.65bb 約兩成，打 4.4bb 也約兩成，兩個尺寸的 EV 都和過牌只差約 0.01bb，可能有收斂誤差。遇到會把所有小兩對都蓋掉的對手，少掉那一批能收錢的牌，這時有位置過牌更值得考慮。',
      ],chart:chart('轉 8🔷，打 4.4bb 相對過牌的 EV 差',()=>cards(['Th8h','ThTd','QsTs'],h=>gain(four,h,4.4)),
        'TT 和 QT 都幾乎全打，漏掉一槍的代價卻不同。先確認能不能向更小的順子收錢，比先決定有順一律打幾成池重要。',null,'bb')},
      {title:'翻牌雙過，T8 為什麼更常等？',paragraphs:[
        '這手 T❤️8❤️ 在翻牌也有約 27% 過牌。若走這條路，BB 到同樣的 8🔷 再過，底池還是 5.7bb。T8 對上大盲的平均權益反而升到約九成，下注率卻只剩 1%。',
        '固定這組 T8 再看一次 BB。跟過小注再過牌的範圍裡，高牌約占 14%。翻牌雙過、轉牌又過，高牌卻約占 45%。高牌多了，等於這一批我們原本就贏的牌變多了，它們能不能付一筆錢，和原先有幾成權益是兩個問題。',
        'Q♠️T♠️ 在雙過這條線上仍有九成下注。拿最大順，對手只要留著其他 T，就還有一群很自然的取價對象。',
      ],chart:chart('轉 8🔷，兩條翻牌路線下 BTN 的下注率',()=>[four,jack.free.btn].flatMap((id,i)=>
        ['Th8h','QsTs'].map(c=>[(i?'雙過 ':'被跟 ')+boardText(c),bet(id,c)])),
        'T8 不怕多數高牌看一張。對手越少拿著能付錢的中段牌，越不需要只為了自己有順子就先打。','raise')},
      {title:'把 KT 兩張都換成方塊',paragraphs:[
        '翻牌被跟，轉 8🔷。原先 T❤️8❤️ 對上 K♠️T☘️ 怕四張 Q，剩下四十張平分。大盲換成 K🔷T🔷，多了九張方塊能獨贏。Q🔷 已在四張 Q 裡，只能算一次，合計是十二張。',
        '如果按鈕換成 Q♠️T♠️，輪到我們領先。但對這組 K🔷T🔷 仍得躲三張 Q 和九張方塊，扣掉重複的 Q🔷，一共輸十一張。',
        '這種額外的聽花會不會常遇到？拿 T❤️8❤️，BB 過牌後有約 44 組帶 T 的牌，當中兩張方塊只占約 3 組。這一小段很難對付，估計整體價值時，還是要讓其他四十多組占比較大的分量。',
      ],chart:chart('大盲拿著 T，按鈕對這兩段順子的攤牌權益',()=>matchups(four,['Th8h','QsTs'],[
        ['不聽花',c=>c.includes('T')&&(c[1]!=='d'||c[3]!=='d')],['聽花',c=>c.includes('T')&&c[1]==='d'&&c[3]==='d']
      ]),'同樣只挑有 T 的牌，再按有沒有方塊聽花分開。兩邊的踢腳也不同，圖中的整段差距不能全部算在聽花頭上。')},
    ],
    rule:'原本的最大順碰到補洞的牌，先重排一次順子的上限。接著數出讓自己獨贏、平分或落後的 T 各剩幾種。',
    transfer:'拿 K♠️T♠️，遇到別人也有 T，要把自己的 K 當成沒用的踢腳嗎？',
    resolution:'對上沒有 Q 和 K 的普通 T，若不牽涉聽花，河牌 Q 可以讓 KT 從平分變獨贏。對上已經有 QT 的人，仍有三張 Q 可以反超。現在沒用進五張的牌，可能決定最後整池歸誰。',
  },
  {
    id:'branch-turn-links-ace',title:'翻牌雙過、轉 A☘️，K8 和 K9 怎麼剛好交換打法？',
    aim:'固定位置與價格，從一張牌擋掉的順子和自己的攤牌價值選詐唬。',
    ...example('Ks8s',['J97','T87','雙過','超池'],jack.freeAce.btn,jack.free.btn,ten.freeAce.btn,ten.free.btn,
      jack.freeAce.bb,jack.free.bb,ten.freeAce.bb,ten.free.bb,jack.btn,ten.btn),
    intro:'30bb，BTN 拿 K♠️8♠️ 開到 2.1bb，BB 跟。翻牌 J❤️9🔷7☘️，兩家都過。轉牌 A☘️，BB 又過。底池 5.7bb，BTN 這手 K 高最常打 7.1bb。',
    question:'打到超過一個底池，是因為 A 出來了，還是手裡這張 8 剛好很適合？',
    feedback:'先留著 8，換一張轉牌。再留著 A，把翻牌從 J97 換成 T87。兩家都沒在翻牌加錢，轉牌都由 BB 過牌，這樣就可以直接比較同一個價格。',
    sections:[
      {title:'J97 轉 8，先打的理由少了一個',followCombo:'Ks8s',paragraphs:[
        '翻牌有 J、9、7，BTN 的 K♠️8♠️ 還差一張 T 成順。它在翻牌有約 27% 選擇過牌，我們沿著這條路往下看。',
        '轉 8🔷，K8 中了一對。原本等的 T 如果落在河牌，會把 7、8、9、T、J 都放到桌上，連沒有 8 的對手也能用這條順子。更不利的是，對方若有 Q，還能組出更高的順子。',
        '這手牌現在可以贏沒中的兩張高牌，約九成過回去。換成 A☘️，仍然只有 K 高，卻約八成三打 7.1bb，另外一成多打 4.75bb。落後一對時，手上這張 8 至少有機會在河牌派上用場。',
      ],chart:chart('翻牌 J97 雙過，BB 再過，K♠️8♠️ 的權益和下注率',()=>compare([jack.freeAce.btn,jack.free.btn],'Ks8s'),
        '8 在手上，補到 T 還有機會獨贏。8 已經在桌上，原來想等的 T 可能只換來平分。',mixed)},
      {title:'固定轉牌 A☘️，換掉翻牌的兩張牌',paragraphs:[
        '接下來兩桌都翻牌雙過。第一桌 T❤️8🔷7☘️，第二桌 J❤️9🔷7☘️。兩次都是 A☘️ 下來、BB 再過，除了 K♠️8♠️，另外選 K♠️9☘️ 做對照。這兩手在兩桌翻牌都確實會過牌。',
        'T87 上，K8 有一對 8，K9 只有 K 高，卻能靠 6 或 J 成順。換成 J97，K9 有一對 9，K8 則是剛才看到的卡順。結果在這兩面，沒中對的那一手都很常下注。',
        '如果把兩手牌的花色都固定成黑桃，這個方向還在。K♠️9♠️ 在 T87 約 64% 下注，到了 J97 不到 2%。花色改變下注的程度，還沒改變這兩手的先後順序。',
        '手上有一對時，對方沒中的 Q 高、K 高原本就輸給我們。把它們趕走有保護的好處，卻不一定抵得過免費看河牌。',
      ],chart:chart('同樣轉 A☘️，兩手牌各自在什麼翻牌後下注？',()=>aces.flatMap((id,i)=>
        ['Ks8s','Ks9c'].map(h=>[(i?'J97 ':'T87 ')+boardText(h),bet(id,h)])),
        '兩桌都不是所有沒中的 K 高一起打。先問手裡那張小牌，在這一面是對子、聽牌，還是剛好能擋住對手的強牌。','raise')},
      {title:'最想擋掉的順子，兩桌也剛好不同',paragraphs:[
        'T87 上能成順的是 J9 和 96，兩種都要一張 9。換成 J97，只有 T8 已經做成順子。A☘️ 沒幫任何一桌補出新的順子，所以這兩群強牌都得從翻牌一路留著。',
        '把大盲各組牌連過兩次的權重加總，每次都先扣掉我們的兩張牌。在 T87 上拿 K♠️9☘️，像 J♠️9☘️、9☘️6❤️ 這種組合就不可能出現。J97 上拿 K♠️8♠️，則能擋住 T 和 8♠️ 的組合。',
        '在這兩個牌面，扣完的差距都不到一個百分點。光是少遇到一點順子，解釋不了從幾乎全過到幾乎全打。下一步還得看，被一對跟住時到底有沒有機會反超。',
      ],chart:chart('BB 過牌兩次，固定 BTN 後還剩多少順子？',()=>aces.flatMap((id,i)=>
        ['Ks8s','Ks9c'].map(h=>[(i?'J97 ':'T87 ')+boardText(h),share(id,h,r=>madeCategory(nodes[id].board,r.combo)===4)])),
        '這裡每列的分母是該手牌能遇到的大盲過牌範圍，尚未對上下注。順子變少不等於棄牌率增加同樣的幅度。')},
      {title:'碰到同一手弱 A，哪幾張牌才真的有用？',paragraphs:[
        '固定大盲拿 A❤️5❤️。這手牌在兩桌翻牌都過，A☘️ 來了也都至少九成再過。T87 上，K8 可以靠三張 K 和兩張 8 反超，K9 則有八張兩頭順的勝張。',
        '有意思的是 J97。這一面 K9 靠三張 K 和兩張 9 能贏，K8 只靠四張 T。後者反超 A5 的機會還少一點，卻更願意打到超池。',
        '因為遇到 A5 只是其中一個情境。若 BB 拿 Q❤️9❤️，K9 本來就領先，下注趕走它主要是保護。K8 落後，若能讓這手 9 蓋掉，就直接把原本多半拿不到的底池贏回來。現有資料確定它會過牌，面對超池會不會蓋還是個假設。',
      ],chart:chart('兩桌都轉 A☘️，BTN 對 A❤️5❤️ 的攤牌權益',()=>aces.flatMap((id,i)=>
        ['Ks8s','Ks9c'].map(h=>[(i?'J97 ':'T87 ')+boardText(h),river(id,h,'Ah5h')])),
        '能不能反超頂對只是下注價值的一部分。詐唬更重要的收入，可能來自把比頂對更弱、現在仍贏自己的牌打走。'),
        riverStudy:{board:nodes[jack.freeAce.btn].board,seats:['BTN','BB'],hands:[['Ks8s','Ks9c'],['Ah5h','Qh9h','QcJc']],initial:'Tc'}},
      {title:'同一個價錢，跟過牌比才看得出代價',paragraphs:[
        '這次統一看 4.75bb，兩桌都是約八成三池。T87 上，拿 K8 打這個價格會少賺約 0.05bb，換成 K9 則略有收益。J97 上則是 K9 打出去少賺約 0.15bb，K8 打出去多賺約 0.06bb。',
        '回到 J97 的大注。K♠️8♠️ 打 7.1bb 其實只比打 4.75bb 少約 0.001bb，這點差距可能有收斂誤差。BTN 確實有價值牌配合，像 A♠️8❤️ 中頂對又有卡順，約一半也選 7.1bb，9❤️9♠️ 的暗三條也接近一半用這個價格。',
      ],chart:chart('轉 A☘️，打 4.75bb 相對過牌的 EV 差',()=>aces.flatMap((id,i)=>
        ['Ks8s','Ks9c'].map(h=>[(i?'J97 ':'T87 ')+boardText(h),gain(id,h,4.75)])),
        '這組例子最值得避免的錯誤，是看到 A 就拿大量中小對打大。K 高要用哪個大尺寸，反而沒有那麼敏感。',null,'bb')},
      {title:'再換一個花色，這個規律有多穩？',paragraphs:[
        '保持 8♠️，只換 K 的花色。兩桌公牌都只有兩張梅花，K☘️8♠️ 不可能靠一張河牌成花。不過它會拿走大盲的 K☘️Q☘️、K☘️T☘️ 這些有機會成花的牌。',
        'J97 上兩組 K8 還是都打。T87 上原本拿 K♠️8♠️ 只有約 12% 下注，換成 K☘️8♠️ 卻打到約 54%。拆開看，大多選 3.15bb 或更小。這手打一筆 3.15bb 和直接過，EV 只差約 0.003bb。',
        '所以「拿一對先保留攤牌價值」比較適合拿來篩選大注。當可選尺寸小、兩個動作的收益又接近，看到不同花色這樣混合，不必為了一個比例重寫整套策略。',
      ],chart:chart('K8 換花色，BB 還有多少兩張梅花的聽牌？',()=>aces.flatMap((id,i)=>
        ['Ks8s','Kc8s'].map(h=>[(i?'J97 ':'T87 ')+boardText(h),share(id,h,twoClubs)])),
        '拿 K☘️ 會少遇到一些強聽花，也可能少遇到原本會拿來反擊的牌。圖中只能確認組合變化，不能分配各自造成了多少 EV 差。')},
      {title:'大盲肯放掉的那一對，原本值多少？',paragraphs:[
        '先回到 J❤️9🔷7☘️A☘️。對手拿 Q❤️9❤️，K♠️8♠️ 只靠三張 K 和四張 T 能贏。換成 K♠️9☘️，反而能獨贏三十五張，碰到公牌再出 J 或 7，另有六張平分。',
        '假如這手 Q9 遇到大注會棄牌，兩次都把 5.7bb 收走。可是拿 K8 放棄下注、直接攤牌，只能分到約 0.91bb。拿 K9，原本就能分到約 4.92bb。這是只看對方棄牌時多拿回多少，還沒扣除他不棄牌時要冒的風險。',
        '再把所有一對 9 放回來，兩手的差距仍然很大。換成所有一對 A，兩手都得靠河牌反超，差距就小得多。復盤一手詐唬，想清楚要打走的究竟是 A 還是 9，才有辦法檢查自己的選牌。',
      ],chart:chart('J97 轉 A，對上大盲兩類一對的攤牌權益',()=>matchups(jack.freeAce.btn,['Ks8s','Ks9c'],[
        ['一對 A',(c,m)=>m===1&&c.includes('A')],['一對 9',(c,m)=>m===1&&c.includes('9')]
      ]),'這些牌都走到大盲轉牌過牌。不同對手願意放掉哪一種牌，還要另外判斷。')},
    ],
    rule:'同樣轉 A，先分清小牌是現成的一對，還是順子缺的那一張。再找一手比自己好、又可能蓋掉的牌，最後才挑下注價格。',
    transfer:'若翻牌打過一注被跟，還能直接套用這個 K8、K9 的分法嗎？',
    resolution:'不能。翻牌肯跟的手牌先被挑過一次，底池也變大。這裡特別保留兩桌都過的情況，才有一模一樣的 5.7bb 底池可比。換成下注被跟，得回到實際尺寸重新看對手留下什麼。',
  },
];
