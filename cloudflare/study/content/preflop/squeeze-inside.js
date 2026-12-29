import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handEV} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {holdingShares} from './joint-folds.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const parent=id=>nodes[id].parent;
const overNines=['AA','KK','QQ','JJ','TT'];
const hands=['99','88'];
const seats=['UTG、LJ','UTG、HJ','UTG+1、LJ','UTG+1、HJ','LJ、HJ'];
const co=seats.map(pair=>'sq30-'+pair.replace('、','-')+'-CO');
const flat=co.map(parent);
const coReads=(take,read)=>take.map(i=>[seats[i],read(co[i],i)]);
const hjReads=f=>coReads([1,3,4],f);
const earlier=f=>coReads([0,1,2,3],f);
const allFive=f=>coReads([0,1,2,3,4],f);
const pairRisk=(i,h=0)=>holdingShares(flat[i],h?'8s8d':'9s9d',k=>overNines.includes(k)||h===1&&k==='99');
const delta=(id,h)=>round(gap(id,h,'RAI','C'));
const tags=['Chip EV','squeeze','30bb','UTG','UTG+1','LJ','HJ','CO','99','88'];
const nines=withSqueezeStudy({
  id:'squeeze-inside-nines',title:'HJ 比 LJ 留下更多大對子，為什麼 CO 的 99 反而更想推？',
  focus:'99',holding:'9s9d',tags,nodeIds:[co[1],co[0],...co.slice(2),...flat,...new Set(flat.map(parent))],
  intro:'30bb，UTG 開到 2.1bb，HJ 平跟。你在 CO 拿 9♠️9🔷，底池有 6.7bb，身後還有 BTN、SB 和 BB。',
  question:'如果 HJ 改成棄牌，平跟的換成前一位的 LJ，你會更想拿這手 99 直接推嗎？',
  feedback:'兩桌的 99 都沒有直接推。但平跟的人是 HJ 時，全下已經幾乎跟平跟一樣好。要看出為什麼，先分清楚兩個問題。對手跟進來幾組 TT 以上？已經知道他跟了，有多常是 TT 以上？',
  rule:'看到對手會跟進來幾組大牌，還要看他總共跟了哪些牌。能打贏的那一段如果增加得更快，遇到大牌的比例就會下降。回到自己的手牌，先找全下跟平跟接近的那一對。',
  transfer:'LJ 開池、HJ 跟，你在 CO 拿 TT。比 99 大一級，有沒有必要也多留一些平跟？',
  resolution:'TT 全下約賺 3.84bb，平跟約賺 3.06bb，原解每次都推。這裡更該比較全下和加到 7.4bb，後者約賺 3.83bb。',
  sections:[
    {title:'固定 HJ 平跟，從哪裡開始推？',paragraphs:[
      'UTG 開池，CO 拿 99 沒有在推。換成 UTG+1，約兩成會推。到 LJ，已經有約三分之二直接推。',
      '如果只看開池者，很容易把規律記成位置越後面，99 越適合推。再多換一個條件，讓平跟的那一家從 HJ 換成 LJ，看看原本的邊界還在不在。'
    ],chart:chart('前一家開池、HJ 跟，CO 拿 99 推 30bb 的比例',
      ()=>hjReads(id=>rate(id,'RAI','99')),
      '圖上每列依序寫開池者、平跟者。後面都還有三家沒行動。','jam')},
    {title:'先看跟注的人多打了哪些牌',paragraphs:[
      'UTG 開池，LJ 跟注約 6.4%，換成 HJ，增加到約 8.6%。這一桌，平跟的人往後移一位，就多了原本三分之一左右的牌。',
      '再換成 UTG+1 開，LJ 約 7.6% 平跟，HJ 約 9.5%。兩組比較都是 HJ 願意跟更多。'
    ],chart:chart('前一家開池，後一家平跟 2.1bb 的比例',
      ()=>earlier((_,i)=>rate(flat[i],'C')),
      '這張圖站在第一個跟注者的位置，還不知道 CO 拿 99。','call')},
    {title:'他會不會把大對子也留在裡面？',paragraphs:[
      '會。對 UTG，LJ 約有 8.04 組 TT 以上平跟，換 HJ 反而有 9.09 組。對 UTG+1 也一樣，從 9.60 組增加到 9.87 組。',
      '如果只怕碰到可以壓著 99 打的口袋對，看完這一張圖，你可能會覺得 HJ 跟進來更麻煩。'
    ],chart:chart('平跟的人用 TT 以上的口袋對跟了幾組？',
      ()=>earlier((_,i)=>round(combinations(flat[i],'C',overNines,'99'))),
      '扣掉 9♠️9🔷。這兩張 9 都沒擋到 TT 以上的組合。各手牌按實際跟注頻率計算。','call',' 組')},
    {title:'已經看到他跟注，要換一個分母',paragraphs:[
      'UTG 開池，LJ 跟進來的 88 以下口袋對約有 18.6 組。換成 HJ，這些比我們小的口袋對增加到約 26.5 組。只看這部分，就已經多了快八組。',
      '把所有平跟的牌都放回去，並扣掉開池者可能拿走的兩張牌。現在 LJ 平跟有約 10% 是 TT 以上，HJ 卻只有約 8.4%。大對子的組數增加了，占比卻下降。'
    ],chart:chart('已知一家開池、一家平跟，平跟者拿 TT 以上的機率',
      ()=>earlier((_,i)=>percent(pairRisk(i).response)),
      '只把能同時出現的兩手牌配在一起，依照開池和平跟的機率加權。其他人棄了什麼牌沒有估進去。')},
    {title:'把開池者也算進來',paragraphs:[
      '你拿 99 直接推，前面兩家都還有機會跟。UTG 開池、LJ 跟，至少一家比你口袋對大的機會約 21.3%。改成 HJ 跟，降到約 19.9%。',
      '固定 HJ 平跟，開池者一路從 UTG 換到 LJ，這個比例又從約 19.9% 降到約 16%。'
    ],chart:chart('CO 拿 99，前面至少一家有 TT 以上的機率',
      ()=>allFive((_,i)=>percent(pairRisk(i).either)),
      '兩家都有的情形只算一次。這裡還沒有算身後三家，也沒有假設 TT 一定跟注全下。')},
    {title:'遇到較少大牌，99 全下就會更好嗎？',paragraphs:[
      '先固定開池者。對 UTG，LJ 跟進來時直接推比平跟少賺約 0.30bb。換到 HJ 跟，只差約 0.01bb。兩桌全下頻率都是零，實際上離全下卻沒有一樣遠。',
      '對 UTG+1 也有同樣的方向。LJ 跟，推比平跟少約 0.14bb。HJ 跟，兩個選項已經打平。換 LJ 開、HJ 跟，推又比跟多賺約 0.16bb。'
    ],chart:chart('CO 拿 99 直接推，比平跟 2.1bb 多賺多少？',
      ()=>allFive(id=>delta(id,'99')),
      '用原解 EV 比較。大對子只解釋其中一部分，對手拿 AK、AQ 會怎麼打，也會影響全下。',null,'bb')},
    {title:'UTG+1 開、HJ 跟，是最不需要背頻率的一桌',paragraphs:[
      '這桌拿 99，原解約 36% 跟注、45% 加到 7.5bb、20% 全下。看起來要記三種打法。',
      '把三個 EV 放在一起，最好的和最差的只差約 0.002bb，可能受收斂影響。這桌先記得三種打法都很接近就夠了。'
    ],chart:chart('UTG+1 開、HJ 跟，CO 的 99 有哪些繼續方式？',
      ()=>['C','R7.5','RAI'].map((c,i)=>[['平跟','加到 7.5bb','全下'][i],handEV(co[3],'99',c)]),
      '都是從 CO 還沒放籌碼的時候算，棄牌為零。',['call','raise','jam'],'bb')},
    {title:'往下換成 88，多怕了哪一手牌？',paragraphs:[
      '回到 LJ 開、HJ 跟。你現在拿 88，就要把 99 也算進比自己大的口袋對。光是 HJ 平跟的範圍，這次就多出約 3.63 組 99。',
      '前兩家至少一家拿到更大的口袋對，從約 16% 增加到約 21%。原先換開池位置少掉的 5%，這裡又加回來了。'
    ],chart:chart('LJ 開、HJ 跟，前面至少一家口袋對比 CO 大的機率',
      ()=>hands.map((h,i)=>[h,percent(pairRisk(4,i).either)]),
      '比較 9♠️9🔷 和 8♠️8🔷。換手牌後，對手能拿到的牌也要重算。')},
    {title:'同一桌，99 和 88 怎麼分開打？',paragraphs:[
      '99 全下比平跟多約 0.16bb，加到 7.4bb 也一樣好。88 則是全下比平跟少約 0.12bb，跟注和加到 7.4bb 幾乎一樣。',
      '下次遇到前面一開一跟，先看誰開，再看誰願意跟進來。想把全下的範圍往下多加一對時，記得檢查剛多出來的那一手大對子，有幾組會出現在開池和平跟範圍裡。'
    ],chart:chart('LJ 開、HJ 跟，CO 全下比平跟多賺多少？',
      ()=>hands.map(h=>[h,delta(co[4],h)]),
      '身後一樣是 BTN 和兩盲。這桌的非全下加注為 7.4bb，前面兩個較早位置開池則是 7.5bb。',null,'bb')}
  ]
});

const latePairs=[1,3,4].map(i=>[co[i],co[i].replace(/CO$/,'BTN')]);
const openers=['UTG','UTG+1','LJ'];
const compareSeats=f=>latePairs.flatMap((pair,i)=>pair.map(id=>[openers[i]+' 開，'+nodes[id].actor,f(id)]));
const moveToButton=(i,h,code)=>{
  const [a,b]=latePairs[i];
  return round(handEV(b,h,code)-handEV(a,h,code));
};
const flatGain=h=>openers.map((name,i)=>[name+' 開',moveToButton(i,h,'C')]);
const bySeat=(i,h)=>latePairs[i].flatMap(id=>['C','RAI'].map((code,j)=>[
  nodes[id].actor+(j?' 全下':' 平跟'),handEV(id,h,code)
]));
const button=withSqueezeStudy({
  id:'squeeze-inside-button',title:'從 CO 換到 BTN，99 更常推，88 怎麼反而離全下更遠？',
  focus:'99',holding:'9s9d',tags:[...tags,'BTN'],
  nodeIds:[latePairs[1][1],...latePairs.flat().filter(id=>id!==latePairs[1][1]),...latePairs.map(([id])=>parent(id)),
    'sq30-UTG-HJ-CO-push-HJ','sq30-UTG-HJ-BTN-push-HJ'],
  intro:'30bb，UTG+1 開到 2.1bb，HJ 平跟。你在 CO 拿 99，後面還有三個人。現在讓 CO 棄牌，你坐到 BTN，拿到一樣的 9♠️9🔷。',
  question:'身後少一個人，有多少原本想平跟的口袋對，現在可以直接推？',
  feedback:'先看 99，再往下看 88。兩手牌平跟都更賺，全下和平跟之間的差距，卻往不同方向走。',
  rule:'從 CO 換到 BTN，身後少一家，跟注也多了位置的好處。先量平跟能多賺多少，再看全下有沒有增加得更多。兩者的差才決定你要不要把原本平跟的牌拿去推。',
  transfer:'LJ 開、HJ 跟，BTN 的 88 還是只想平跟嗎？',
  resolution:'加到 7.4bb 跟平跟幾乎打平，88 約有四成會加注。全下卻比平跟少約 0.21bb。這手牌有理由加注，尺寸很重要。',
  sections:[
    {title:'先看 99 怎麼從兩成全下變成四成',paragraphs:[
      'UTG+1 開、HJ 跟，CO 拿 99 約有兩成會推，換到 BTN 變成四成多。把開池的人換成 UTG 或 LJ，也都在 BTN 推得更頻繁。',
      '只有兩盲還沒行動，少一家可能拿到大牌，看起來很合理。問題是，多推了兩成的 99，到底比留在平跟裡面多賺多少？'
    ],chart:chart('HJ 平跟，CO 和 BTN 的 99 有多常推 30bb？',
      ()=>compareSeats(id=>rate(id,'RAI','99')),
      '每兩列看同一個開池者。輪到 BTN 時，CO 已經棄牌。','jam')},
    {title:'這兩成的差距，能多賺 0.01bb 嗎？',paragraphs:[
      '回到 UTG+1 開池的那一桌。CO 拿 99 平跟和全下都賺 1.246bb。到了 BTN，推比跟多賺約 0.002bb，遠小於 0.01bb。',
      '接近到這種程度，收斂誤差就可能影響兩種打法的分配。這桌值得記住的是，不管坐在 CO 還是 BTN，99 都有很好的理由平跟。'
    ],chart:chart('UTG+1 開、HJ 跟，99 平跟和全下各賺多少？',
      ()=>bySeat(1,'99'),'平跟和全下都從拿到行動權的當下算起。',['call','jam','call','jam'],'bb')},
    {title:'換 LJ 開，99 還想平跟嗎？',paragraphs:[
      '同樣是 HJ 跟，開池的人換成 LJ，99 在 CO 推已經比平跟多賺約 0.16bb，換到 BTN 差距拉大到約 0.34bb。',
      '這桌 CO 和 BTN 都沒把 99 留在平跟。至於有多少拿去推，還得比較另一個選項。兩個位置都能加到 7.4bb，這個尺寸和全下的 EV 一樣。'
    ],chart:chart('LJ 開、HJ 跟，99 全下比平跟多賺多少？',
      ()=>latePairs[2].map(id=>[nodes[id].actor,delta(id,'99')]),
      '如果只想記一件事，先分清楚換成哪一個位置開池，99 才開始放棄平跟。',null,'bb')},
    {title:'到了 BTN，平跟明明也更好',paragraphs:[
      'CO 平跟，如果 BTN 也跟進來，兩盲又都沒有加注，翻牌後最後行動的就是 BTN。直接坐在 BTN，即使兩盲都跟，翻牌後仍然有位置。',
      '三桌都看得到平跟的 EV 往上。就連 LJ 開的那一桌，99 平跟也多賺了約 0.12bb。只是全下多賺了約 0.30bb，所以差距反而拉大。'
    ],chart:chart('同一手 99，從 CO 換到 BTN，平跟多賺多少？',
      ()=>flatGain('99'),'同一手牌從 CO 換到 BTN，若都平跟，EV 會增加多少？要記得換位置也改變了身後還沒行動的人數。','call','bb')},
    {title:'如果拿到的是 88 呢？',paragraphs:[
      '動作完全一樣。現在拿 88，三桌從 CO 到 BTN，原解全都沒有直接推。',
      '看全下比平跟少賺多少，剛剛的規律就反過來了。連 LJ 開、HJ 跟的這桌也一樣，到了 BTN，88 全下輸給平跟的幅度更大。'
    ],chart:chart('HJ 跟進來，88 全下比平跟多賺多少？',
      ()=>compareSeats(id=>delta(id,'88')),
      '每兩列比較同一位開池者。越低於零，拿 88 全下放棄的 EV 就越多。',null,'bb')},
    {title:'同樣少一個人，怎麼全下反而少賺？',paragraphs:[
      '仔細看 UTG 開池這一桌。88 在 CO 推還能賺 0.38bb，到了 BTN 只剩約 0.18bb。前面都是 UTG 開、HJ 跟，差別在哪？',
      '先假設全下後一路棄牌到 HJ。面對 CO 推，他拿 66 跟約 59%。換成 BTN 推，66 只剩 1% 跟，88 卻從約 26% 變成 83% 跟。跟注和棄牌差不到 0.03bb，這種混合頻率可能受收斂精度影響。',
      '拿 88 看懂這個變化就好。你最希望跟進來的 66 幾乎都棄牌了，HJ 願意跟的 88 又只剩一種花色組合可能出現。對 HJ 跟注範圍的估計勝率，坐 CO 有約 41%，換到 BTN 卻只剩 37%。'
    ],chart:chart('UTG 開、HJ 跟，88 平跟和全下各賺多少？',
      ()=>bySeat(0,'88'),'四個選項都比棄牌賺。用平跟當基準，才看得到推的代價。',['call','jam','call','jam'],'bb')},
    {title:'88 最穩定的變化其實在平跟',paragraphs:[
      '對 UTG、UTG+1 或 LJ，從 CO 換到 BTN，88 平跟都多賺約四分之一個盲注。換位置的好處，在這三桌很接近。',
      '88 如果推到有人跟注，不能等翻牌出來再決定要打多大的底池。相對地，平跟保留了翻牌後的選擇。碰到一張高牌，可以先看前面幾個人怎麼打。翻到暗三條，也能等他們下注再決定要不要加注。'
    ],chart:chart('從 CO 換到 BTN，88 平跟多賺多少？',
      ()=>flatGain('88'),'這是換位置後的整體結果，不能把這些差額全都歸給翻牌後的位置優勢。','call','bb')},
    {title:'回到 LJ 開池，為什麼只差一對就反過來？',paragraphs:[
      'LJ 開、HJ 跟，88 在 BTN 全下確實比在 CO 推多賺約 0.16bb，卻少於平跟增加的 0.25bb。99 剛好相反，全下多賺約 0.30bb，平跟卻只多約 0.12bb。',
      '多了一對 99 可以壓著 88 打，對全下很傷。不過拿 88 平跟，前面有 99，也不代表翻牌後就一定要跟他打光。能把這兩種代價分開想，才看得出換位置的效果。'
    ],chart:chart('LJ 開、HJ 跟，移到 BTN 後，各種打法多賺多少？',
      ()=>['88','99'].flatMap(h=>['RAI','C'].map((c,i)=>[h+(i?' 平跟':' 全下'),moveToButton(2,h,c)])),
      '每一對都拿同一種打法比較 BTN 和 CO。',['jam','call','jam','call'],'bb')},
    {title:'遇到這一桌，88 有沒有加注的空間？',paragraphs:[
      '還有。LJ 開到 2.1bb，HJ 跟，BTN 拿 88 加到 7.4bb 和平跟只差約 0.001bb。原解約四成加注，其餘平跟。',
      '想主動拿下底池時，除了直接推，還能用 7.4bb 讓後面兩家放棄不少牌。先比較這個尺寸和平跟，再決定哪些口袋對值得多放 22.6bb，把翻牌後的選擇也一起放掉。'
    ],chart:chart('LJ 開、HJ 跟，BTN 的 88 可以怎麼打？',
      ()=>['C','R7.4','RAI'].map((c,i)=>[['平跟','加到 7.4bb','全下'][i],handEV(latePairs[2][1],'88',c)]),
      '平跟與加到 7.4bb 的微小差距可能來自收斂誤差。',['call','raise','jam'],'bb')}
  ]
});

export const insideSqueezes=[nines,button];
