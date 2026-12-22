import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {answers} from '../turn/turn-responses.js';

const early='srp80-lj-bb-Ah6d3c-X-vs-R2',late='srp80-btn-bb-Ah6d3c-X-vs-R2';
const king='Ks7s',ace='AsKs';
const both=[early,late];
const caller=['call','raise'];
const choices={from:early,to:late,combos:[king,'KdQd',ace]};
const round=x=>+x.toFixed(2);
const percent=x=>round(100*x);

// BB's conditional range after seeing an exact bet. Restore the thin checks
// before removing both held cards. Each reply has its own denominator.
function split(id,combo){
  const {actions,board}=nodes[id];
  const result=Object.fromEntries(caller.map(k=>[k,{mass:0,groups:[0,0,0],byHand:new Map()}]));
  for(const {combo:other,reach,freq} of answers(id,combo)){
    const group=Math.min(2,madeCategory(board,other)),label=handClass(other);
    actions.forEach(({code},i)=>{
      if(code!=='C'&&!code.startsWith('R'))return;
      const part=result[code==='C'?'call':'raise'];
      const w=reach*freq[i];
      part.mass+=w;
      part.groups[group]+=w;
      part.byHand.set(label,(part.byHand.get(label)??0)+w);
    });
  }
  return result;
}

function portions(part,group){
  return percent(part.groups[group]/part.mass);
}

function evidence(id,combo,...others){
  const nodeIds=[...new Set([id,...others].flatMap(k=>[nodes[k].parent,k]))];
  return {nodeIds,spectrum:nodes[id].parent,focus:handClass(combo),replyStudy:{id,combo}};
}

function against(id,hero,opponents){
  const equity=showdownRates(nodes[id].board,hero,opponents);
  return opponents.map((c,i)=>[boardText(c),percent(equity[i])]);
}

export const aceBranches=[
  {
    id:'ace-branches',title:'A63 拿 K 高，怎麼被加注反而比被跟注有勝算？',
    tags:['ChipEV','80bb','SRP','LJ','BTN','BB','A 高','過牌加注','K7s','KQs','AKs'],
    ...evidence(early,king,late),
    intro:'80bb，你從 LJ 拿 K♠️7♠️ 開到 2.3bb，只有大盲跟。翻牌 A❤️6🔷3☘️。這手牌連後門同花都沒有。大盲過牌，你在 6.1bb 的底池打了 2bb。',
    question:'假設雙方接下來都不再下注，這手 K 高對大盲跟注的牌比較有勝算，還是對他加注的牌？',
    feedback:'先想兩手大盲可能有的牌。拿 A🔷2🔷，跟完還能讓你的 K 高繼續詐唬。拿 5🔷4☘️，現在還輸給 K 高，卻能讓不少 K 高當場蓋掉。這兩手各自比較想怎麼玩？',
    sections:[
      {title:'先把跟注和加注的牌分開',replyPair:choices,paragraphs:[
        '大盲看不到我們的 K7。他要防的是 LJ 所有會打 2bb 的牌。現在站回 LJ 這邊，扣掉手上的兩張黑桃，再算大盲會用哪些牌付錢。',
        '先看圖中 LJ 這一列。大盲跟注時，這手 K7 直接攤牌可以分到 21.34% 的底池。碰到過牌加注，卻有 33.91%。換成 K🔷Q🔷 也一樣，被加注的勝算比較高。',
        '再切到 A♠️K♠️，方向整個反過來。這手頂對最大踢腳碰到加注，攤牌權益比被跟注少了將近二十四個百分點。大盲加注的牌到底強不強？',
      ]},
      {title:'兩對變多了，沒成對的牌也變多了',paragraphs:[
        '先把 K♠️7♠️ 放回手上。大盲跟注約 257 組，加注約 69 組。接下來比較的是各自裡面有幾成拿到一對，幾成連一對都沒有。',
        '大盲跟注的牌，四手裡有三手是一對。光 A2o、A4o、A5o 就接近 27 組。這幾手踢腳不大，要是加注，會讓不少更差的牌直接蓋掉，還可能得跟更好的 A 打大底池。',
        '把跟注換成加注，一對只剩兩成三。兩對以上從 1.5%，變成將近三分之一。同時，沒成對的牌也從兩成三增加到四成五。兩端都多，中間少了。這就是這裡說的極化。',
      ],chart:chart('固定 LJ 拿 K♠️7♠️，大盲的兩批牌各長什麼樣子？',()=>{
        const r=split(early,king);
        return ['高牌','一對','兩對以上'].flatMap((name,i)=>[
          ['跟注 · '+name,portions(r.call,i)],['加注 · '+name,portions(r.raise,i)],
        ]);
      },'各自加起來約 100%。這張翻牌還沒有人能拿到順子或同花。兩對以上包括兩對和暗三條。',[...caller,...caller,...caller], '%',0)},
      {title:'沒成對的牌，挑哪幾手來加？',paragraphs:[
        '有 A6、A3，希望被一對 A 付錢，這一端很好想。另一端如果直接挑最爛的兩張牌，大盲加完被跟，接下來兩條街靠什麼贏？',
        '拿 54 就不同了。轉牌來 2 或 7，都可以直接成順。即使 LJ 拿 AK 不肯蓋，大盲還是有機會贏一個已經加大的底池。大盲加注的牌中，光不同花 54 就有 8 組左右，比不同花 A6 還多。',
        '再看 75s。轉牌要來 4 才能立刻成順。它少了一端，卻能靠花色多一些繼續打的機會。例如 7🔷5🔷 再來一張方塊，就多了同花聽牌。拿著 7♠️，還擋掉了大盲一組同花 75。',
      ],chart:chart('大盲加注的約 69 組裡，這四手各占幾組？',()=>{
        const {byHand}=split(early,king).raise;
        return ['A6o','A3o','54o','75s'].map(h=>[h,round(byHand.get(h))]);
      },'只列這四手。每一組都乘上翻前跟注、翻牌過牌和接著加注的比重，所有加注尺寸合計。','raise','組')},
      {title:'一樣沒成對，對 K7 的威脅差多少？',paragraphs:[
        '回到一開始那兩手牌。A🔷2🔷 面對 LJ 這筆小注全部跟。碰到它，K♠️7♠️ 到了河牌只分得到 2.93%。即使下一張來 K，對面還是領先。',
        '5🔷4☘️ 有約 59% 加注。它聽兩頭順，卻需要把牌補出來。現在雙方都不再下注，K7 還能拿到 52.37%。換成 7🔷5🔷，大盲有 99.3% 加注，我們卻有 66.31% 的權益。轉牌來 7，雙方都中對，還是我們的踢腳大。',
        '大盲加注裡當然也有 A☘️6❤️，對這手牌 K7 只剩 2.22%。但本來對 A2 就只剩不到 3%。把部分一對 A 換成兩對，K7 少掉的勝算很有限。把另一部分換成 54 或 75，增加的勝算卻很多。',
      ],chart:chart('固定兩手牌，K♠️7♠️ 直接攤牌能分多少？',()=>
        against(early,king,['Ac6h','Ad2d','5d4c','7d5d']),
        '各算 990 種轉牌與河牌組合，平手各分一半。這四根柱子說明不同對手的影響，整體權益還要按大盲拿每手牌跟注或加注的比重去算。',null,'%',1)},
      {title:'為什麼 AK 就差這麼多？',paragraphs:[
        '現在把手上的 7♠️ 換成 A♠️。剛才最不想遇到的 A🔷2🔷，現在變成最希望跟進來的那種牌。AK 打它有 83.03%。對手換成 A☘️6❤️，就只剩 16.31%。',
        '多一些兩對，對 K 高的影響小，對 AK 卻很傷。大盲也多了 54 這些沒成對的牌，AK 對 5🔷4☘️ 只有約 66%，還低於對 A🔷2🔷 的 83%。原來最適合收錢的那一批弱 A，加注裡很少看得到。',
        '把自己那張 A 擋掉的組合也重新算過。大盲加注裡，兩對以上的比重從對 K7 的 31.92% 降到對 AK 的 26.34%。即使如此，AK 對整批加注的權益還是比對跟注低了 23.65 個百分點。',
      ],chart:chart('同一個下注，對上兩種回應還能分多少底池？',()=>
        [king,ace].flatMap(c=>caller.map((key,i)=>[
          handClass(c)+(i?' 遇加注':' 遇跟注'),replyPercent(replyEquity(early,c)[key].equity)])),
        '對手打得極化時，先抓中間少掉的牌。拿 K7 最怕那批一對，拿 AK 卻最想被它們跟。',[...caller,...caller])},
      {title:'換成 BTN 開，大盲的跟注也鬆了',paragraphs:[
        '大盲面對 BTN 打 2bb，K♠️7♠️ 被跟時有 29.65%，被加注時有 38.72%。方向相同，落差縮小了。這次要先看跟注多了什麼。',
        '拿 K7 時，大盲沒成對的跟注從約 60 組增加到約 119 組，占跟注的比例從 23% 增加到 36%。沒成對的牌占加注的比例只從約 45% 增加到 49%。大盲跟得更寬，K 高遇到跟注的處境也就改善了。',
        '還有一件事沒算。面對 LJ 的 2bb，大盲加注最常加到 10.4bb。面對 BTN 卻最常加到 5.35bb。即使兩次都有三成多攤牌權益，得補的錢也差了 5.05bb。下決定時，得再把每個價格拆開。',
      ],chart:chart('固定 K♠️7♠️，大盲沒成對的牌占幾成？',()=>
        caller.flatMap((key,i)=>both.map(id=>[
          nodes[nodes[id].parent].actor+(i?' 遇加注':' 遇跟注'),portions(split(id,king)[key],0)])),
        '從 LJ 換成 BTN，大盲的跟注和加注都有更多高牌，變化幅度差了三倍左右。',['call','call','raise','raise'])},
    ],
    rule:'遇到過牌加注，先找對手留在跟注裡的一對。自己的牌能贏那批一對，還是連它們都打不過？把這個答案帶回去看兩對和聽牌的比重，再算要補多少。',
    transfer:'同一個位置，換成 K🔷Q🔷。大盲加注時，這手牌的權益也會跟 K7 一樣多出十二個百分點嗎？',
    resolution:'從 LJ 開是 28.84% 到 36.65%，只多了 7.81 個百分點。從 BTN 開更接近，40.06% 到 40.90%。KQ 本來就能贏不少會跟的 K 高。對手拿 KT 或 K9 跟注，K7 被壓制，KQ 卻是領先的一方。',
  },
];
