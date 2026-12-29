import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {riverOutcomes,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {answers} from './turn-responses.js';

const kings='c30-BTN-KhKdKc-X',paid=kings+'-vs-R1p9';
const [four,full]=['Ks','Ah'].map(c=>paid+'-C-'+c);
const quads=four+'-X',ace=full+'-X';
const flop='c30-BTN-Ks7d2h-X',small=flop+'-vs-R1p15';
const [seven,high,nine]=['7c','Ac','9c'].map(c=>small+'-C-'+c);
const [p7,pa,p9]=[seven,high,nine].map(id=>id+'-X');
const [free7,free9,freeA]=['7c','9c','Ac'].map(c=>flop+'-X-'+c);
const reply=free9+'-vs-R7p1';

function scene(combo,board,topic,...nodeIds){
  const focus=handClass(combo);
  return {nodeIds,spectrum:nodeIds[0],focus,tags:['Chip EV','30bb','BTN','BB','SRP','轉牌',board,topic,focus]};
}
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,h,code)=>pct(suitDecision(id,h).freq[index(id,code)]);
const bet=(id,h)=>pct(1-suitDecision(id,h).freq[index(id,'X')]);
function gain(id,h,price){
  const {ev}=suitDecision(id,h);
  return round(ev[index(id,price)]-ev[index(id,'X')],3);
}

const byCard=(ids,read)=>ids.map(id=>[boardText(nodes[id].board.slice(6)),read(id)]);
const byHand=(hands,read)=>hands.map(h=>[boardText(h),read(h)]);
const range=(id,seat)=>jointDeal(id).find(p=>p.pos===seat).rows;
const equity=(id,h)=>pct(range(id,nodes[id].actor).find(r=>r.combo===h).equity);
const duel=(id,h,c)=>pct(showdownRates(nodes[id].board,h,[c])[0]);
const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);

// With BTN fixed, remove its two cards and count BB reach once. On KKK-A
// KQ and AQ belong to the first category, never to the queen-high kickers.
function checkedRange(id,h){
  const legal=legalReplies(h,range(id,'BB')),total=mass(legal);
  const top=r=>r.key.includes('A')||r.key.includes('K');
  const share=pick=>pct(mass(legal.filter(pick))/total);
  const label=boardText(h)+' 對 ';
  return [[label+(id===quads?'A':'K 或 A'),share(top)],
    [label+'Q 踢腳',share(r=>!top(r)&&r.key.includes('Q'))]];
}

// An AQ hand has an ace kicker. Count only the queens that call the actual
// turn price, as a share of all hands reaching the check after card removal.
export function quadKickerCalls(hero){
  const id=quads+'-vs-R5p2';
  const call=index(id,'C');
  const rows=answers(id,hero),total=mass(rows);
  const share=accept=>rows.reduce((s,r)=>accept(r.combo)?s+r.reach*r.freq[call]:s,0)/total;
  return [share(c=>c.includes('Q')&&!c.includes('A')),share(c=>c.includes('A'))];
}

// Before fixing either hand, use legal deal marginals for both seats.
function holdingRank(id,pos,rank){
  return pct(range(id,pos).reduce((sum,r)=>sum+(r.key.includes(rank)?r.p:0),0));
}

const lead='Ac8d',queen='AcQd',aces='AdAc',sixes='6d6c',queens='QdQc';
const bottom='Ad2d',twoPair='Kd2d',fives='5d5c',draw='Ts8h';

// Keep all previously observed BB combinations and add a specified
// total reach of 88. Suits cannot change a showdown on KKK-A.
function extraEights(hero,extra){
  const rows=legalReplies(hero,range(ace,'BB'));
  const prior=range(ace,'BTN').find(r=>r.combo===hero).equity;
  const vs88=showdownRates(nodes[ace].board,hero,['8d8c'])[0];
  return pct((mass(rows)*prior+extra*vs88)/(mass(rows)+extra));
}

function changeFours(hero){
  const fold=index(reply,'F');
  const moves=answers(reply,hero).filter(r=>handClass(r.combo)==='44');
  const odds=showdownRates(nodes[reply].board,hero,moves.map(r=>r.combo));
  const change=moves.reduce((s,r,i)=>s+r.reach*r.freq[fold]*(19.9*odds[i]-7.1-5.7),0);
  return round(change/replyEquity(reply,hero).total.mass,3);
}

export const branchTurnKings=[
  {
    id:'branch-turn-kings-nuts',title:'四張 K 都在桌上，拿 A8 和 AQ 向哪些牌拿價值？',
    aim:'把不可能輸、能獨拿底池、還有更差的牌肯跟注分開看。',
    ...scene(lead,'KKK','平分底池',quads,ace,four,full,kings,paid),
    holding:'Ac8d',
    intro:'8 人桌 30bb，算 Chip EV。你在 BTN 拿 A☘️8🔷 開到 2.1bb，BB 跟。翻牌 K❤️K🔷K☘️，大盲過牌，你打 1.9bb，他跟。轉牌翻出最後一張 K♠️，底池 9.5bb，大盲再過。',
    question:'桌上四條，手上有 A，再也沒人能贏你。另一張是 8 還是 Q，會影響你轉牌要不要再下注嗎？',
    feedback:'A☘️8🔷 幾乎每次都打，A☘️Q🔷 幾乎每次都過。只看攤牌時攤得出哪五張，完全看不出這個差別。',
    sections:[
      {title:'第五張牌一樣，先把兩手放在一起看',followCombo:lead,paragraphs:[
        '四條 K 占了前四個位置。剩下一格只能放 A，手裡的 8 和 Q 一樣用不到。河牌也改變不了這點。就連拿 A🔷A☘️，最後亮出的五張還是四張 K 帶一張 A。',
        '這三手在翻牌都會打到 1.9bb。大盲跟注，轉牌他自己大約有三分之二先打 1.9bb。我們現在只看剩下那三分之一，輪到 BTN 決定。',
        'A☘️8🔷 有 99.2% 直接打 5.2bb，另外兩手連其他尺寸加起來都不到 1%。最大的牌有人拿去打，也有人留下來過牌。',
      ],chart:chart('轉 K♠️，BB 過牌後 BTN 的下注頻率',()=>byHand([lead,queen,aces],h=>bet(quads,h)),
        '這三手都不怕被河牌反超。既然沒有保護的需求，先找出押進去的錢有沒有機會真的變多。','raise')},
      {title:'對手也拿 A，跟再大都賺不到他這一注',paragraphs:[
        '假設 BB 拿 A♠️6♠️，44 張河牌全部平分。你打 5.2bb，他跟，底池從 9.5bb 變成 19.9bb。平分拿回 9.95bb，扣掉剛放進去的 5.2bb，還是原來那半池 4.75bb。',
        '改成 Q❤️J🔷 就不同了。他的 Q 是第二大的踢腳，但對上 A☘️8🔷，只有剩下三張 A 讓他分一半，其餘 41 張你全拿。所以這手的攤牌權益是 42.5 除以 44。',
        '大盲真會帶著這兩手過牌。Q❤️J🔷 在翻牌跟注約 99%，轉出 K♠️ 後約一半過牌。A♠️6♠️ 翻牌跟約 45%，轉牌還有約 31% 過牌。',
      ],chart:chart('固定大盲的手牌，BTN 能分到多少底池？',()=>[
        ['A8 對 QJ',duel(quads,lead,'QhJd')],['A8 對 A6',duel(quads,lead,'As6s')],['AA 對 QJ',duel(quads,aces,'QhJd')],
      ],'AA 對 QJ 多拿走一張能讓公共牌自己湊出最大牌的 A。對手還有兩張能平分，AA 的權益也不到 100%。'),
        riverStudy:{board:nodes[quads].board,seats:['BTN','BB'],hands:[['Ac8d','AcQd','AdAc'],['QhJd','As6s']],initial:'Ah'}},
      {title:'把 8 換成 Q，大盲少了哪些手？',paragraphs:[
        '先固定 A☘️8🔷，從 BB 的過牌範圍扣掉所有撞到這兩張的組合。每一手按它走到這裡的權重計算，剩下約 42.28 組。裡面 21.99 組拿 Q 踢腳，12.34 組拿 A。',
        '改拿 A☘️Q🔷，任何帶 Q🔷 的手牌都不見了，原本帶 8🔷 的牌則能回來。對手的 Q 踢腳剩 16.74 組，拿 A 的牌反而還有 13.07 組。',
        '如果大盲想抓你拿小牌詐唬，Q 就是很自然的候選。拿 AQ 打，少了一批有理由跟、跟了又很難分走底池的對象。這裡計算的是下注前他拿得到的牌，還不能把這些 Q 都算成跟注。',
      ],chart:chart('拿著左邊這手，BB 過牌範圍裡有多少 A 和 Q 踢腳？',()=>[lead,queen].flatMap(h=>checkedRange(quads,h)),
        '兩次都只有一張 A 在你手裡。改變的是第二張牌，它能把對方過牌範圍裡的 Q 踢腳從過半壓到不到四成四。')},
      {title:'拿 AA 沒擋住 Q，為什麼還常過牌？',paragraphs:[
        'A🔷A☘️ 一張 Q 都沒擋，對手的 Q 踢腳甚至有 23.29 組。只靠剛才那個理由，應該很想打。實際上它有 87.5% 的攤牌權益，卻比 A☘️8🔷 更常過牌。',
        '還有一條街可以收費。當你過牌，對手若以為你最多拿 Q，拿弱牌打河牌就有機會讓你放棄。把部分 A 留在這裡，就能跟注這些下注。這是過牌可能獲利的方式，單看轉牌解無法斷定是哪組牌會在河牌打。',
        '直接比較下注和過牌的 EV。最常下注和最常過牌的兩手，下注頻率相差近 100%，打 5.2bb 和過牌的價值卻都差不到 0.06bb。實戰先別把所有 A 都塞進同一個動作。',
      ],chart:chart('轉 K♠️，打 5.2bb 相對過牌的 EV 差',()=>byHand([lead,queen,aces],h=>gain(quads,h,'R5.2')),
        '擋掉 Q 能解釋一部分選擇，卻排不出所有 A 的下注順序。兩個動作的價值接近時，分頻也會受求解收斂影響。',null,'bb')},
      {title:'第四張換成 A❤️，還能把自己的 A 當最大嗎？',paragraphs:[
        '照樣翻牌下注被跟，這次三張 K 旁邊躺著 A❤️。你的 A☘️8🔷 和 A☘️Q🔷 都是 K 帶 A 的葫蘆，大盲拿 A♠️6♠️ 仍然平分。但最後一張 K♠️ 沒在桌上，大盲有可能拿著它。',
        '例如 K♠️Q♠️ 在翻牌面對 1.9bb 約 98% 跟，現在手裡是四條。你的 A☘️8🔷 沒有一張河牌能贏他。換他拿 Q❤️J🔷，只有 K♠️ 能讓你們平分。河牌若再來一張 A，桌上雖然有 KKKAA，你手裡還有 A☘️，能用 AAAKK 贏他。',
        'A☘️8🔷 還是比 A☘️Q🔷 常打，但現在更常用 1.9bb 和 3.15bb。這次價值下注要同時顧到更強的牌會怎麼回擊，也要留得住比葫蘆差的牌。',
      ],chart:chart('改轉 A❤️，兩手葫蘆的權益和下注頻率',()=>[lead,queen].flatMap(h=>[
        [boardText(h)+' 權益',equity(ace,h)],[boardText(h)+' 下注',bet(ace,h)],
      ]),'當第四張 K 沒有出現在公共牌上，先查對方哪幾組四條真的會過牌。原來不可能輸的那一手，現在得把這些牌也算進去。',[null,'raise',null,'raise'])},
      {title:'大盲願意拿哪些 Q 跟注？光算這部分，可以拿多少價值？',paragraphs:[
        '回到四張 K 的牌面。BTN 打 5.2bb，大盲拿 QJo 跟注約 96%，QTo 約 85%，Q9o 只剩約 47%。同樣用 Q 當踢腳，拿 9 還會擋到對手用來詐唬的 98o、96s 和 95s。',
        '你拿 A☘️8🔷，大盲的過牌範圍有 52% 用 Q 當踢腳，真的拿 Q 跟注的只占整段範圍約 32.4%。被這些 Q 跟到，44 張河牌有 41 張獨贏、3 張平分。只看雙方這一街各放進去的 5.2bb，平均每次下注能從 Q 拿到 5.2 × 32.4% × 41 ÷ 44，約 1.57bb。',
        '換成 A☘️Q🔷，大盲拿 Q 跟注的比例降到 26.7%，來自這些 Q 的收益只剩 1.29bb。AA 反而能拿到最多，因為它沒擋 Q，還拿走了一張河牌能讓兩家平分的 A。'
      ],chart:chart('只看轉牌這筆跟注，BTN 平均能從 Q 踢腳拿到多少？',()=>byHand([lead,queen,aces],h=>
        round(5.2*quadKickerCalls(h)[0]*(h===aces?42:41)/44)
      ),'只計算對手拿 Q 跟注的部分。要比較下注跟過牌的 EV，還要算其他手牌的回應和河牌能拿到的價值。',null,'bb')},
    ],
    rule:'拿到不可能輸的牌，先把只會平分的對手挑出來。再看手裡沒用到的另一張牌，擋掉多少願意跟注的較弱牌。',
    transfer:'下一手你拿 QQ，轉 A❤️ 做成 K 帶 Q 的葫蘆。換成 66，對上同一手 QJ 明明更弱，整體權益也一定更低嗎？',
    resolution:'不一定。兩張 Q 一起拿走，對手能帶到轉牌的牌就變了。下一篇把兩手各自面對的大盲範圍重新算一次。',
  },
  {
    id:'branch-turn-kings-pairs',title:'66 拿小葫蘆，怎麼反而比 QQ 更有勝算？',
    aim:'用兩手口袋對，找出對手範圍裡被自己擋掉的那一大塊。',
    ...scene(sixes,'KKK','葫蘆',ace,quads,full,four,kings,paid),
    focusByNode:{[full]:'QJo',[four]:'QJo',[paid]:'QJo'},
    holding:'6d6c',
    intro:'30bb，BTN 拿 6🔷6☘️ 開到 2.1bb，BB 跟。翻牌 K❤️K🔷K☘️，大盲過牌跟了 1.9bb。轉牌 A❤️，大盲又過。你手裡是 K 帶 6 的葫蘆，底池 9.5bb。',
    question:'拿 QQ 可以多贏過 77 到 JJ。為什麼 BTN 拿 66 幾乎每次再打，拿 QQ 卻過牌？',
    feedback:'先回頭查一下，大盲會帶著多少 77 到 JJ 走到這裡？這份解裡，他的過牌範圍連一組口袋對都沒有。拿著 QQ 的額外好處，比想像中小很多。',
    sections:[
      {title:'兩次都想出手，只有一次真的有葫蘆',followCombo:sixes,paragraphs:[
        '翻牌拿 6🔷6☘️，BTN 約一半用 1.9bb。大盲跟了以後，轉 A❤️，你還有葫蘆。假如轉的是 K♠️，桌上四張 K，最大的踢腳卻只有一張 6。',
        '先看大盲也過牌的情況。轉 K♠️，這手只剩 7.6% 左右的攤牌權益。轉 A❤️，則可以分到超過一半的底池。兩邊下注頻率居然都在九成六以上。',
        '四條的桌面上，大盲只要有張 Q，你就沒有直接贏的河牌。換成 A❤️，沒拿 A 或 K 的 Q high，多半得在河牌湊出一對才有機會反超。這筆下注想換來的結果已經不同了。',
      ],chart:chart('BB 過牌後，6🔷6☘️ 的權益與下注頻率',()=>[quads,ace].flatMap(id=>[
        [boardText(nodes[id].board.slice(6))+' 權益',equity(id,sixes)],[boardText(nodes[id].board.slice(6))+' 下注',bet(id,sixes)],
      ]),'一邊需要比 6 大的踢腳放棄，另一邊有許多原本就領先的牌。光記得 66 要打，還不知道要打多大。',[null,'raise',null,'raise'])},
      {title:'先固定一手 Q❤️J🔷，把 44 張河牌算完',paragraphs:[
        '現在固定轉 A❤️。你拿 6🔷6☘️，對手是 Q❤️J🔷。三張 Q 和三張 J 都讓他做出更大的葫蘆。三張 A 讓公共牌自己成為 K 帶 A 的葫蘆，最後那張 K 讓公共牌變成四條帶 A，這四張平分。',
        '所以你贏 34 張，平分 4 張，等於拿到 36 份。改拿 Q🔷Q☘️，河牌出 J 對方仍然輸。只剩一張 Q，來了兩家都是 K 帶 Q，加上剛才的四張，總共五張平分，其餘全贏。',
        '換個對手。大盲拿 A♠️6♠️，兩手都只剩 K♠️ 能平分。就算再來一張 Q，你湊得出三張 Q 和三張 K，挑最好的五張仍然是 K 帶 Q，輸給 K 帶 A。',
      ],chart:chart('轉 A❤️，把 BTN 的兩手分別對上同一組牌',()=>[sixes,queens].flatMap(h=>
        ['QhJd','As6s'].map(c=>[handClass(h)+' 對 '+boardText(c),duel(ace,h,c)])),
        '對上 QJ，QQ 確實比 66 好。對上 A6 卻一點優勢也沒有。接下來要算的是，兩手有多常遇到這兩類對手。'),
        riverStudy:{board:nodes[ace].board,seats:['BTN','BB'],hands:[['6d6c','QdQc'],['QhJd','As6s']],initial:'Jc'}},
      {title:'最想碰到 Q 高的時候，自己拿走兩張 Q',paragraphs:[
        '大盲的過牌範圍裡，先把有 K 或 A 的牌放一邊。剩下沒有口袋對，所以目前全部落後於 66。其中最多的是拿 Q 當第二張踢腳的牌，像剛才的 Q❤️J🔷。',
        '固定 6🔷6☘️，扣掉撞牌，按大盲翻前到轉牌一路留下的權重加總，還有 37.41 組。拿 Q 踢腳的就有 19.32 組。改成 Q🔷Q☘️，這一類一下只剩 7.43 組。',
        '有 A 或 K 的比例反而從約 37% 升到 54%。結果 66 對整體有 51.8% 權益，QQ 只剩 43.9%。如果對手常拿中對子一路跟注到這裡，這一步就要重算，QQ 會多贏一批牌。',
      ],chart:chart('轉 A❤️，扣掉 BTN 的底牌後，BB 過牌範圍有多強？',()=>[sixes,queens].flatMap(h=>checkedRange(ace,h)),
        '拿 66 時，對方最常見的是落後的 Q 踢腳。拿 QQ 時，光是能贏你的 K 或 A 就超過一半。每手只算一次，其餘較小踢腳沒列出。')},
      {title:'要 Q 放棄，還是讓 Q 跟注看河牌？',paragraphs:[
        '回到桌上四條。6🔷6☘️ 對 Q❤️J🔷，河牌來 A 或 Q 才能平分，合計七張。你打 5.2bb，大盲若棄掉這手 QJ，你就能拿走一個原本幾乎贏不到的底池。',
        '假設被繼續就一分都拿不回來，押 5.2bb 爭 9.5bb，要對方棄牌 5.2 除以 14.7，約 35.4% 才打平。扣掉你的兩張 6，連 J 踢腳以下全部棄牌也只有約 17.3%。在這個簡化條件下，還得打掉部分 Q 才夠。',
        '換回 A❤️，6🔷6☘️ 對 Q❤️J🔷 已經是領先的一方。拿小一點的價格，有機會讓踢腳願意抓詐，棄牌也省得給他免費買六張。實際上這時連打 5.2bb 的頻率都消失了。',
      ],chart:chart('6🔷6☘️ 在兩張轉牌使用這兩個尺寸的頻率',()=>[quads,ace].flatMap(id=>
        ['R3.15','R5.2'].map(code=>[boardText(nodes[id].board.slice(6))+' 打 '+code.slice(1)+'bb',rate(id,sixes,code)])),
        '兩邊池都是 9.5bb。轉 A❤️ 還有約 57% 用 1.9bb。前面的棄牌門檻只拿來找詐唬對象，沒有假定對方真的會棄牌幾成 Q。','raise')},
      {title:'拿 QQ 比照 66 的尺寸下注，哪裡損失的 EV 最多？',paragraphs:[
        '轉 K♠️，6🔷6☘️ 打 5.2bb 比過牌多約 0.048bb。Q🔷Q☘️ 用同一招卻少了約 0.705bb。它過牌就能和其他 Q 分池，還能贏 J。讓 J 棄牌，幫助遠比 66 小。',
        '轉 A❤️，改比 3.15bb。66 打出去比過牌多約 0.04bb，QQ 卻少了約 0.60bb。當比自己差的對手本來就比較少，再把其中一部分逼掉，留下的那一批就更難打了。',
      ],chart:chart('轉 K♠️ 打 5.2bb，轉 A❤️ 打 3.15bb，各比過牌多多少 EV？',()=>[quads,ace].flatMap(id=>
        [sixes,queens].map(h=>[boardText(nodes[id].board.slice(6))+' 拿 '+handClass(h),gain(id,h,id===quads?'R5.2':'R3.15')])),
        '兩個價格都能讓 66 略有收益。實戰最該避免的錯誤，反而是把 QQ 當成更適合加碼的那一手。',null,'bb')},
      {title:'如果大盲多帶三組 88 進來，誰的勝率會比較高？',paragraphs:[
        '轉 A❤️ 這一桌，大盲的過牌範圍裡找不到 88。假設遇到的對手翻前更愛平跟，翻牌也肯繼續，轉牌還把 88 留在過牌裡。把其他組合先固定，一次多放一組 88，看看何時會翻過來。',
        '66 碰到 88，只能靠三張 A 和一張 K 平分，折合 44 份裡的兩份。QQ 遇到 88 卻是 40 張贏、四張平分，能拿到 42 份。每多一組 88，就同時讓 66 降一點、QQ 升一點。',
        '原本拿 66 和 QQ，對手各剩約 37.41 組和 25.52 組。加兩組 88，66 仍然領先。加到三組，QQ 就反超了。一共六種組合，每手有一半沿這條路進來，合計就是三組。',
        '這也是範圍很窄時要小心的地方。碰到一個特別愛跟中對子的對手，原本「小葫蘆勝率更高」這個觀察就可能消失。這只是在調整對手的手牌，還沒替雙方重算下注策略。',
      ],chart:chart('假設 BB 的過牌範圍多了 88，轉 A❤️ 後 BTN 的攤牌勝率',()=>[2,3].flatMap(k=>
        [sixes,queens].map(h=>['多 '+k+' 組　'+h[0]+h[2],extraEights(h,k)])
      ),'先把原來每組手牌的權重保留，再加入 88 並重算分母。兩手才分別面對自己的新範圍。')},
    ],
    rule:'兩手牌比大小前，先列出大牌能額外贏的對手。如果那批牌根本不在範圍，再查大牌擋掉了多少原本贏得過的牌。',
    transfer:'轉 A❤️，假設大盲特別愛拿 88 跟翻牌又過轉牌，哪一手先受惠？',
    resolution:'QQ 多了一批現在領先的對手，66 卻多了一批現在落後的對手。所以先核對他翻前怎麼處理 88，再決定這個反例能不能搬到實戰。',
  },
  {
    id:'branch-turn-kings-deuce',title:'拿 A2，轉 7 先打小注，轉 A 卻把下注機會讓回去？',
    aim:'從大盲的底對出發，對照誰有三條、誰會主動下注，以及免費一張牌的代價。',
    ...scene(bottom,'K72','主動下注',seven,high,nine,p7,pa,flop,small),
    holding:'Ad2d',
    intro:'8 人桌 30bb，BTN 開 2.1bb，你在 BB 拿 A🔷2🔷 跟注。翻牌 K♠️7🔷2❤️，過牌面對 1.15bb，這組花色約三分之一跟注，其餘加注。沿著跟注繼續，底池 8bb，轉牌 7☘️，輪到你。',
    question:'讓 BTN 再打一槍，還是自己先收 1.6bb？假如轉的是 A☘️，你會改變答案嗎？',
    feedback:'拿到 7 和 2 兩對，這手全打小注。拿到 A 和 2 兩對，反而全部過牌。先看同桌另外那些手牌，才看得出 A2 為什麼可以主動。',
    sections:[
      {title:'把沒有讓公共牌成對的 9☘️ 也放進來',followCombo:bottom,paragraphs:[
        '轉 7☘️，A🔷2🔷 有 60.1% 攤牌權益。轉 A☘️，直接升到 90.9%。轉 9☘️ 則只有 47.5%。如果只是想把強牌打大，應該最想在 A☘️ 收費。',
        '實際上大盲的整個範圍在 A☘️ 都過牌，9☘️ 也只有約 0.03% 下注。到了 7☘️，大盲忽然可以主動打接近一半，其中最多的尺寸就是底池兩成。',
        '牌桌沒換，底池也沒變。大盲憑什麼可以在 7☘️ 先打？等找出能支撐這個打法的強牌，再看看為什麼 A2 也適合先下注。',
      ],chart:chart('同樣跟了 1.15bb，BB 拿 A🔷2🔷 先下注的頻率',()=>byCard([seven,high,nine],id=>bet(id,bottom)),
        '最強和最弱的兩次都過牌。轉 7☘️ 的那一次，A2 剛好有一批想收費、又不太希望免費發河牌的對手。','raise')},
      {title:'7 出現第二次，誰還留得住那麼多張 7？',paragraphs:[
        '大盲翻牌跟小注，有不少中對。例如 7♠️6☘️ 面對 1.15bb，約 41% 跟，其他加回去。各種 7 走到這裡的機會差很多。像 7♠️5♠️ 幾乎都加注，跟注只有約 0.2%。',
        '即使先拿掉那些加注，轉 7☘️，BB 仍有約 15.6% 的牌帶 7，BTN 還不到 5%。兩家都會有三條以上，可是下注範圍裡還留著大量沒撞到牌面的高牌，比例就稀了。',
        '再看 A☘️。這次帶 A 的牌 BTN 約 26%，大盲不到 18%。BTN 也可以有 AA、AK。這手 A2 雖然很強，周圍多數牌想做的事卻是先過，看看 BTN 要打多少。',
      ],chart:chart('大盲還沒行動，兩家各有多少牌帶這張轉牌的點數？',()=>[seven,high].flatMap(id=>
        ['BB','BTN'].map(pos=>[boardText(nodes[id].board.slice(6))+' · '+pos,holdingRank(id,pos,nodes[id].board[6])])),
        '先把兩家可能的底牌配起來，拿掉撞牌，再分別算各自占比。帶 A 的包含兩對、三條，帶 7 的也包含葫蘆以上，不能直接叫做頂對率或三條率。')},
      {title:'同樣一對 2，河牌再發一張 K 差很多',paragraphs:[
        '回到轉 7☘️。假設 BTN 拿 Q❤️J🔷，河牌三張 Q、三張 J 可以贏過 A🔷2🔷。如果大盲改拿 4♠️2♠️，BTN 還可以靠三張 K 反超。公共牌自己湊出 K 和 7 兩對，底下那對 2 就被擠掉了。',
        '這時 BTN 拿 Q 踢腳，贏過 4，卻贏不了 A。假如對手是 A❤️8❤️，河牌出 K 兩邊拿 A 踢腳平分。再加上兩張 A 也讓兩家共用 A、7 兩對帶 K，所以 A2 對 A8 有五張河牌平分。',
        '你打 1.6bb，若 QJ 棄牌，就不必再擔心那六張 Q 或 J。若較差的牌願意跟注，你領先時也能拿到價值。4♠️2♠️ 也幾乎每次先打，拿走免費看牌的機會對它更有用。',
      ],chart:chart('轉 7☘️，BB 換一張踢腳，攤牌能分多少？',()=>[bottom,'4s2s'].flatMap(h=>
        ['QhJd','Ah8h'].map(c=>[handClass(h)+' 對 '+boardText(c),duel(seven,h,c)])),
        'A2 對 A8 有三張 8 會輸，五張平分。把平分也算進去，對手雖然只剩三張能獨贏，仍有 5.5 張河牌的權益。'),
        riverStudy:{board:nodes[seven].board,seats:['BB','BTN'],hands:[['Ad2d','4s2s'],['QhJd','Ah8h','As6s']],initial:'Kd'}},
      {title:'如果大盲過牌，BTN 願意替你下注嗎？',paragraphs:[
        '再站到對面看。轉 7☘️，面對大盲的過牌範圍，BTN 拿 A❤️8❤️ 會過牌，Q❤️J🔷 也會過牌。拿 K🔷Q♠️ 則約六成五下注。若你希望較弱的牌主動替你把底池造大，剛才那兩手都不太幫忙。',
        '轉 A☘️，A❤️8❤️ 卻幾乎一定會下注，最常打 6.65bb。它看不到你手上的 A🔷2🔷，還有一整段較差的 A、K 可以收。你過牌就有機會從一手落後的頂對收到大注。',
        '這裡比較的是 BTN 面對整段過牌範圍的策略。7☘️ 這張 A2 本來就全打，不能把 BTN 面對過牌的數字拿來當作他跟你 1.6bb 的機率。',
      ],chart:chart('BB 過牌後，BTN 兩手牌各有多常下注？',()=>[p7,pa].flatMap(id=>
        ['Ah8h','KdQs'].map(c=>[boardText(nodes[id].board.slice(6))+' · '+boardText(c),bet(id,c)])),
        '7☘️ 上的 A8 想省下這一街，A☘️ 上的 A8 卻能替你的兩對收費。相同的過牌，等到的下注來源不一樣。','raise')},
      {title:'能先打，也要看小注比過牌多多少',paragraphs:[
        '轉 7☘️，A🔷2🔷 主動打 1.6bb 比過牌多約 0.19bb。改打 4bb 仍然比過牌好，卻少了約 0.09bb。兩對可以先收，不代表適合把對手的高牌一次趕光。',
        '轉 A☘️，照樣打 1.6bb 比過牌少約 0.32bb。實戰若對手在這裡會拿普通頂對主動打大，就更有理由把兩對留在過牌範圍。若他連頂對也習慣 check back，要再看他面對你先打時，會不會改成願意跟注。',
      ],chart:chart('BB 拿 A🔷2🔷，先打 1.6bb 比過牌多多少？',()=>byCard([seven,high,nine],id=>gain(id,bottom,'R1.6')),
        '轉 9☘️ 這手連一半權益都不到，轉 A☘️ 卻超過九成。同樣是過牌，一次可以少冒風險，另一次有機會讓較弱的成牌主動下注。',null,'bb')},
      {title:'兩手都拿 2 湊成兩對，怕被反超的程度一樣嗎？',paragraphs:[
        '固定 7☘️ 這張轉牌，把 BTN 所有沒配到 K、7、2，也沒有口袋對的牌放在一起。拿 A🔷2🔷 或 4♠️2♠️ 都很常對到這一群，約占對手整個範圍的六成半。',
        '可是換成 4♠️2♠️，對這批牌的勝率少了約 7%。前面拿 QJ 對照過，發 K 的時候原來的那對 2 會被擠掉。還有一個差別是，拿 A2 會讓對手少一張 A 可以用。',
        '例如 BTN 拿 A❤️8❤️，大盲的 A🔷2🔷 只怕三張 8，河牌出 A 或 K 都平分。換成 4♠️2♠️，三張 A、三張 K、三張 8 全會輸，一共九張。兩手目前都領先，但如果下注能讓 A8 棄牌，受益比較大的是 42。',
      ],chart:chart('轉牌 7☘️，BTN 有多少散牌？BB 對它們能贏多少？',()=>[bottom,'4s2s'].flatMap(h=>{
        const rows=legalReplies(h,range(seven,'BTN'));
        const air=rows.filter(r=>r.combo[0]!==r.combo[2]&&!/[K72]/.test(r.combo));
        const rates=showdownRates(nodes[seven].board,h,air.map(r=>r.combo));
        const eq=air.reduce((s,r,i)=>s+r.reach*rates[i],0)/mass(air);
        return [[boardText(h)+' 散牌占比',pct(mass(air)/mass(rows))],[boardText(h)+' 對散牌',pct(eq)]];
      }),'第一列算對手有多少，第二列是假設這些牌都看到攤牌。這一群仍有公共牌上的一對 7，只是兩張底牌都沒配對。')},
    ],
    rule:'考慮先下注時，先找自己有哪些強牌能一起打。再看中間那批牌怕哪些免費河牌，以及對方若看到過牌，哪些較差的牌會自己下注。',
    transfer:'轉 7☘️ 大盲沒有先打，BTN 拿 K🔷2🔷，還能照翻牌的兩對繼續收嗎？',
    resolution:'要重新挑一次最好的五張。第二張 7 已經把那對 2 擠出去了。下一篇把對手的底牌攤開，看看原本遠遠落後的 K3 還剩多少機會。',
  },
  {
    id:'branch-turn-kings-kicker',title:'翻牌兩對 K2，轉 7 後怎麼連 K3 都很難贏？',
    aim:'先選出最佳五張，再判斷哪手有保護的需求、哪手反而可以等。',
    ...scene(twoPair,'K72','踢腳',p7,pa,p9,seven,high,nine,flop,small),
    holding:'Kd2d',
    intro:'30bb，BTN 拿 K🔷2🔷 開 2.1bb，BB 跟。翻牌 K♠️7🔷2❤️，BB 過牌，你打 1.15bb 被跟。轉 7☘️，BB 再過。底池 8bb，你還有約八成攤牌權益。',
    question:'翻牌手上有兩對，現在仍然能湊出兩對，為什麼幾乎不再打？',
    feedback:'把 K 和 2 那兩對寫下來，試著把四張公共牌放進去。現在你手裡第二張牌連踢腳都幫不上忙。反過來，拿 55 卻很有理由先下注，向較弱的牌收費。',
    sections:[
      {title:'同樣是兩對，哪兩對能放進最後五張？',followCombo:twoPair,paragraphs:[
        '翻牌你用到兩張底牌，湊出 K、K、2、2、7。轉 7☘️，最好的五張變成 K、K、7、7、2。牌面上那張 2 就夠了，把你手裡的 2 換成 3 還更強。',
        '轉 A☘️ 或 9☘️ 則不同。你手裡的 2 仍能和桌上的 2 配成一對。對手若拿 K3，只有一對 K，現在正是你有機會向他收費的時候。',
        '這三次都先等到大盲過牌。7☘️ 上的大盲已經先打掉接近一半，A☘️ 和 9☘️ 卻幾乎整段都過來。輪到你時，除了牌力變了，對手範圍也經過不同程度的篩選。',
      ],chart:chart('BB 過牌後，BTN 拿 K🔷2🔷 的下注頻率',()=>byCard([p7,pa,p9],id=>bet(id,twoPair)),
        '轉 7☘️ 仍有約 80% 權益，卻只剩 0.8% 下注。轉 9☘️ 超過九成四權益，兩種常用的較大尺寸都會打。','raise')},
      {title:'對上 K❤️3❤️，落後卻一張都不會輸',paragraphs:[
        '把大盲的 K❤️3❤️ 翻開。轉牌當下，他的 3 大過你的 2。還有 44 張河牌，你要靠哪幾張反超？只剩 2♠️ 和 2☘️，發出其中一張，你就有三張 2 帶兩張 K 的葫蘆。',
        '那其他 42 張呢？發 3，兩家都能用桌上的 3 當踢腳。發 4 或更大的單張，踢腳又一起升級。發 K 兩邊都變成 K 帶 7 的葫蘆，發 7 都是 7 帶 K。結果你雖然現在落後，卻連一張會輸的河牌都沒有。',
        '大盲也可能拿 7♠️6☘️。這次河牌來 2，對方會湊出 7 帶 2，贏你的 2 帶 K。只剩兩張 K 能翻盤，和剛才一樣有兩張能獨贏，剩下的 42 張卻全部輸。',
      ],chart:chart('固定 K🔷2🔷，面對 BB 兩手過牌的攤牌權益',()=>[p7,pa].flatMap(id=>
        ['Kh3h','7s6c'].map(c=>[boardText(nodes[id].board.slice(6))+' 對 '+boardText(c),duel(id,twoPair,c)])),
        '兩次都是兩張能贏，靠平分就差了將近 48%。轉 A☘️ 時，K3 和 76 都落後，對手願意跟注多大尺寸則是下一個問題。'),
        riverStudy:{board:nodes[p7].board,seats:['BTN','BB'],hands:[['Kd2d','5d5c'],['Kh3h','Kh9d','7s6c']],initial:'8c'}},
      {title:'領先那些高牌，免費發一張會失去多少？',paragraphs:[
        '大盲過牌後留著大量高牌。例如 Q❤️J🔷 在翻牌面對小注幾乎每次都跟注，轉 7☘️ 全過。你拿 K🔷2🔷，就算讓他免費看河牌，單來一張 Q 或 J 都贏不了你。這手 44 張全部由你拿下。',
        '把你的手換成 5🔷5☘️，同一手 QJ 立刻有九張能贏。除了三張 Q、三張 J，還有三張 K。公共牌自己做出 K 和 7 兩對，BTN 的 5 踢腳輸給大盲的 Q。',
        '對手拿 A♠️6♠️，一樣值得拆。河牌來 A 就能贏 K2，碰到 55 還能靠三張 6 或三張 K 再多贏六張。拿 55 先打，讓這些牌放棄，省下來的權益就比拿 K2 多。',
      ],chart:chart('轉 7☘️，BTN 兩手牌各能贏過哪些高牌？',()=>[twoPair,fives].flatMap(h=>
        ['QhJd','As6s'].map(c=>[handClass(h)+' 對 '+boardText(c),duel(p7,h,c)])),
        '大盲拿同一手牌，有時需要跟注才能多看一張，有時免費看也沒用。這是比較兩手保護需求的簡單方法。')},
      {title:'保護有價值，也要找得到可以打掉的牌',paragraphs:[
        '轉 7☘️，BTN 拿 55 約 48% 打 2.65bb，還會選 1.6bb 和 4.4bb，加起來幾乎都下注。拿 K2，光打 2.65bb 就比過牌少約 0.18bb。',
        '再把轉牌換成 A☘️。剛才可以打掉的 A high，現在已經成為頂對。55 對 A♠️6♠️ 只剩兩張 5，想讓他面對 33% 底池就放棄，需要額外的對手讀牌。BTN 直接把 55 全部 check back。',
        '拿 55 想下注保護，先看比自己差的高牌還有哪些。轉 7☘️，A6 只用到公共牌上的一對 7，還有九張河牌可以反超。這時打掉 A6 很有價值。轉 A☘️，A6 已經是頂對，想打掉這手牌，就得先有對手會棄掉頂對的理由。',
      ],chart:chart('同樣打 2.65bb，和過牌相比多多少 EV？',()=>[p7,pa].flatMap(id=>
        [twoPair,fives].map(h=>[boardText(nodes[id].board.slice(6))+' · '+handClass(h),gain(id,h,'R2.65')])),
        '兩手的正負剛好互換。7☘️ 上的 55 想讓高牌在還沒中以前先做決定，A☘️ 上的 K2 則有一批剛中頂對的對手。',null,'bb')},
      {title:'K2 在哪一張最需要打大？',paragraphs:[
        '轉 A☘️，K2 有 91.4% 權益，其中約 93% 打 6.65bb。對手拿 A♠️6♠️ 剛中頂對，確實有理由繼續。換成 9☘️，他拿這一手 44 張河牌都贏不了你，願不願意跟注大注就差很多。',
        '所以轉 9☘️，即使 K2 的攤牌權益更高，6.65bb 相對過牌多出的 EV 反而小。這時約一半選 4.4bb。想收大注，先找對手剛變好、卻依然排在你後面的牌。',
      ],chart:chart('K🔷2🔷 打 6.65bb 相對過牌的 EV 差',()=>byCard([p7,pa,p9],id=>gain(id,twoPair,'R6.65')),
        '轉 A☘️ 比過牌多約 0.27bb，轉 7☘️ 卻少約 0.37bb。看到自己還是兩對，先別沿用翻牌的下注計畫。',null,'bb')},
      {title:'從 K3 換到 K9，哪 23 張河牌突然不能平分？',paragraphs:[
        '繼續看轉牌 7☘️。大盲拿 K❤️3❤️，K🔷2🔷 除了兩張 2 能贏，其他 42 張都能平分。大盲把 3 換成 9🔷，我們照樣有兩張能贏，情況卻差很多。',
        '河牌從 3 到 8，先拿掉會讓雙方都成葫蘆的 7。還有 3、4、5、6、8 五個點數，各四張，對手的 9 踢腳都用得到。還剩三張 9 呢？他用一對 K 和一對 9，贏過你的一對 K 和一對 7。合計就多輸了 23 張。',
        '現在有 19 張平分，只有兩張獨贏。繼續把對手換成 7♠️6☘️，連這 19 張都沒了。所以下次兩家共用公共牌上的一對，可以先挑一張比對手踢腳小的河牌，試著把雙方最好的五張牌排一次。',
      ],chart:chart('K🔷2🔷 對三手牌都只能贏兩張，平分的比例呢？',()=>byHand(['Kh3h','Kh9d','7s6c'],h=>{
        const rivers=riverOutcomes(nodes[p7].board,twoPair,h);
        return pct(rivers.filter(r=>r.result===0).length/rivers.length);
      }),'分母是 44 張河牌。對 K3 和 K9 都靠剩下的 2 贏，對 76 卻要靠剩下的 K。','call')},
    ],
    rule:'公共牌成對，先重選最好的五張。原來的兩對若只剩一對用得到底牌，再想想弱牌能靠幾張河牌反超、強牌願不願意棄。兩種機會都很小，過牌的代價就低。',
    transfer:'如果 K3 對 K2 的大多數河牌都平分，是不是任何 K 都只需要等平分？',
    resolution:'拿 K❤️9🔷 就不同了。河牌 8 還是他踢腳較大。從小踢腳換到中踢腳，只要數一數中間多出幾個點數，便知道有多少河牌無法共用。',
  },
  {
    id:'branch-turn-kings-probe',title:'底池 5.7bb 打 7.1bb，T8 打掉了哪些牌？',
    aim:'把詐唬需要的棄牌率，拆回實際棄牌、被跟後的權益和河牌決策。',
    ...scene(draw,'K72','超池下注',free9,free7,freeA,reply,flop),
    replyStudy:{id:reply,combo:draw},
    holding:'Ts8h',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 T♠️8❤️ 跟。翻牌 K♠️7🔷2❤️，這次雙方都過牌。轉 9☘️，底池還是 5.7bb，大盲準備下注 7.1bb。',
    question:'拿雙頭順聽牌打超池，如果只能讓對方棄牌五成三，還划算嗎？',
    feedback:'這個價格的純詐唬要約 55.5% 棄牌才打平。實際上 BTN 沒有棄牌那麼多，大盲這手打出去仍然比過牌好。得把對方繼續的那幾組牌都看一遍。',
    sections:[
      {title:'翻牌沒人跟注，先看哪張轉牌讓大盲敢打大',followCombo:draw,paragraphs:[
        '翻牌 BTN 只有一成左右 check back。這裡的過牌有相當一部分是帶 A 的牌，也留了幾手 K。換一張轉牌，這些牌的相對位置會怎麼動？',
        '轉 7☘️，兩家還沒行動，按合法配牌計算，大盲約 9.8% 帶 7，BTN 約 4%。像 8❤️7❤️ 常常就打到 7.1bb。T♠️8❤️ 沒有順子可買，也會用這個尺寸詐唬。',
        '轉 A☘️，BTN 帶 A 的比例接近 18%，大盲不到 8%。T♠️8❤️ 幾乎都過。真正最愛打 7.1bb 的是轉 9☘️，這時手上多了四張 6 和四張 J 可以成順。',
      ],chart:chart('翻牌雙過，BB 的 T♠️8❤️ 有多常打 7.1bb？',()=>byCard([free7,free9,freeA],id=>rate(id,draw,'R7.1')),
        '轉 7☘️ 時它還會用不少 4.75bb。轉 9☘️，光 7.1bb 一個尺寸就占了 96%。接下來的跟棄資料只對應 9☘️ 這一次。','raise')},
      {title:'同樣有一張 8，要拿哪幾手組成超池？',paragraphs:[
        '先放進一手想被跟的。轉 9☘️，大盲拿 K🔷8🔷 有約 89% 攤牌權益，幾乎都打 7.1bb。對手翻牌過回來後，頂對配中等踢腳也能收這個價。',
        '把 K 換成 T，T♠️8❤️ 只有約 29% 權益，幾乎也都打這麼大。中間的 9♠️8❤️ 有七成左右，卻大多過牌，其餘主要只打 1.15bb。8❤️7❤️ 在 7☘️ 是三條，換到 9☘️ 後也不再拿去打超池。',
        '9 和 7 本來就能贏過一批沒中的高牌。如果讓對手拿這些牌棄牌，只留下較常領先你的牌，手上這一對能替你賺的錢就少了。T8 讓 A high 棄牌，則是直接拿下原本落後的底池。',
      ],chart:chart('轉 9☘️，四手帶 8 的牌打 7.1bb 比過牌多多少？',()=>byHand([draw,'Kd8d','9s8h','8h7h'],h=>gain(free9,h,'R7.1')),
        'K8 和 T8 從兩端挑出來，目的剛好相反。不要把有機會做成順子的牌、一對 9 和一對 7 都當成需要靠大注保護的牌。',null,'bb')},
      {title:'同一手雙頭順，對上四種牌有幾張能贏？',paragraphs:[
        '攤開 BTN 可能留下來的 K❤️6♠️。有一張 6 已經在他手裡，所以你只剩七張能補成順子的牌。河牌中 T 或 8，打不贏他的 K。',
        '換成 Q❤️J🔷，能用的 J 少了一張，還有四張 6、三張 J。三張 8 讓你靠一對贏。三張 T 呢？桌上有 K 和 9，對方剛好湊出 9 到 K 的順子。加起來只有十張贏牌。',
        '對 A♠️6♠️，三張 T 和三張 8 都能贏，再加七張能補成順子的牌，共十三張。對 4🔷4☘️ 則八張能補成順子的牌全部都在，連兩張高牌的六個機會一起算，有十四張。',
      ],chart:chart('轉 9☘️，T♠️8❤️ 對上各手的攤牌權益',()=>byHand(['Kh6s','QhJd','As6s','4d4c'],c=>duel(free9,draw,c)),
        '兩個人的底牌都指定了，剩下 44 張可能的河牌。先扣掉被拿走的牌，再補上靠一對就能贏的牌，才知道被跟以後還能拿回多少。'),
        riverStudy:{board:nodes[free9].board,seats:['BB','BTN'],hands:[['Ts8h','Kc8s'],['QhJd','4d4c','Kh6s']],initial:'Td'}},
      {title:'真正的棄牌率，得把 T♠️ 和 8❤️ 先拿掉',paragraphs:[
        '直接看 BTN 面對 7.1bb 的整體策略，大約 52.3% 棄牌。現在知道大盲手上這兩張，與它們撞牌的手要刪掉。其餘按翻牌過牌的權重加總，包含不到 0.005 組的花色，約有 53.17 組。',
        '例如 J❤️T♠️ 和 8❤️7❤️ 都會跟這筆超池，現在各被你拿走一張。假如大盲改拿 6♠️5♠️，這兩手就都回來了，還會擋掉原本能打掉的 5♠️5☘️。把所有影響合起來，65 遇到棄牌只剩 49%。',
        '拿 T♠️8❤️，BTN 會棄牌約 28.29 組，跟注 24.82 組，加注只有約 0.07 組。只靠棄牌贏，門檻是 7.1 除以 12.8。這次的 53.2% 還差一點。',
      ],chart:chart('BB 拿 T♠️8❤️ 打 7.1bb，BTN 的實際回應',()=>{
        const {fold,call,raise}=replyEquity(reply,draw);
        return [['棄牌',pct(fold.share)],['跟注',pct(call.share)],['加注',pct(raise.share)]];
      },'對手如果拿這些棄牌一路過到攤牌，T8 只能分到約三分之一。這次下注常常能讓對手拿著領先的牌棄牌。',['fold','call','raise'])},
      {title:'Q❤️J🔷 九成跟，口袋 4 怎麼反而棄牌了？',paragraphs:[
        'K❤️6♠️ 每次都跟注不意外。最值得停下來看的是 Q❤️J🔷 有約 93% 跟，A♠️6♠️ 卻只約 11% 跟。口袋 4 即使現在領先 T8，也幾乎全部棄牌。',
        'BTN 看不到你的 T8，還得對付 K8 那樣的頂對。QJ 買到一張 T 可以做成大順子，對單純一對 K 仍有反超的路。口袋 4 面對那手頂對，就只剩兩張 4。',
        '跟注和棄牌的 EV，Q❤️J🔷 只差約 0.003bb，A♠️6♠️ 也只差約 0.005bb，連高頻動作都可能不是數字略高的那個。相較之下，4🔷4☘️ 跟進去約少 0.22bb。這個差距比較值得記。',
      ],chart:chart('面對這筆超池，BTN 四手牌的跟注率',()=>byHand(['Kh6s','QhJd','As6s','4d4c'],c=>rate(reply,c,'C')),
        '跟注率的落差很大，靠近邊界的 EV 卻很接近。求解收斂和取整都可能影響混合比例，先分清哪些跟注明顯虧損。','call')},
      {title:'算回 7.1bb，還得把過牌能賺的算進去',paragraphs:[
        '先做個簡化。遇到加注就棄牌，被跟以後河牌不再下注。BTN 跟注的那批牌，T8 有 23.69% 權益。兩家各放 7.1bb 進去，底池變成 19.9bb。平均分回 4.72bb，扣掉投入的錢，這一支約虧 2.38bb。',
        '把對手棄牌贏的 5.7bb、跟注時的負收益、被加注放棄的 7.1bb 分別乘上比例，相加約有 1.91bb。看起來大於零，但如果直接過牌，真實解的 EV 就有 2.02bb。',
        '把河牌決策交還給雙方，轉牌打 7.1bb 的 EV 是 2.15bb，比過牌高約 0.14bb。簡化試算把後續選擇拿掉，連排序都變了。兩個數字的差也不能全部歸給某一種河牌詐唬。',
      ],chart:chart('從這一步算，BB 的 T♠️8❤️ 各能拿回多少 EV？',()=>{
        const {fold,call,raise}=replyEquity(reply,draw);
        const pot=nodes[free9].pot,price=nodes[reply].pot-pot;
        const model=fold.share*pot+call.share*((pot+2*price)*call.equity-price)-raise.share*price;
        const {ev}=suitDecision(free9,draw);
        return [['簡化下注',round(model,3)],['原解過牌',round(ev[index(free9,'X')],3)],['原解下注',round(ev[index(free9,'R7.1')],3)]];
      },'簡化那一列沿用原解的轉牌回應，沒有重新求解。要比較實際策略，請看後兩列，兩邊都保留了河牌決策。',null,'bb')},
      {title:'如果對方把原本棄牌的 44 都改成跟注',paragraphs:[
        '沿用前面的簡化試算，河牌不再放錢。只改一個習慣，BTN 拿到 44 原本會棄牌的部分都拿去跟。對手肯多抓一點詐唬，對 BB 的 T8 和 K8 各值多少？',
        '一旦碰到這種跟注，拿 T♠️8❤️ 從直接贏 5.7bb，變成只能分到 19.9bb 的 14 ÷ 44。扣掉下注 7.1bb，這次反而虧約 0.77bb。換成 K☘️8♠️，對 44 有 42 張能贏，最希望他來抓。',
        'BTN 六種 44 從翻前走到這裡，原本會棄牌的部分合計只有約 0.92 組。把剛才單次的差額乘上遇到它的比例，整手 T8 少約 0.11bb，K8 多約 0.11bb。',
        '遇到跟得寬的玩家，先挑一手你認為他會多跟的牌，看看這批牌能讓哪些薄價值下注受益。知道詐唬少賺多少，才好判斷是否值得減少這一類詐唬。',
      ],chart:chart('只改 44 的跟注習慣，BB 打 7.1bb 的收益怎麼變？',()=>byHand([draw,'Kc8s'],changeFours),
        '每列都跟原來的簡化試算比。其他手牌與加注頻率照舊。這裡沒有讓兩邊重新選擇河牌策略。',null,'bb')},
    ],
    rule:'聽牌打大注，先挑出真正能逼掉的領先牌，再對留下來的牌重數贏牌。最後拿下注的 EV 和過牌比，別只問有沒有賺。',
    transfer:'對手若連 4🔷4☘️ 都很願意跟注這個尺寸，T8 還能照著打嗎？',
    resolution:'你少了一次直接贏 5.7bb 的機會。對上 44 即使有十四張能贏，免費攤牌也分不到三分之一。先查他多跟的是哪些牌、河牌還願不願意放掉，再決定保留多少詐唬。',
  },
];
