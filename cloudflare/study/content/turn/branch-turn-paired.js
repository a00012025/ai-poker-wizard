import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyMass} from './turn-responses.js';

function line(board,card){
  const flop='c30-BTN-'+board+'-X',facing=flop+'-vs-R1p15';
  const paid=facing+'-C-',free=flop+'-X-';
  const bb=[paid+card,paid+'Ah',free+card,free+'Ah'];
  return {flop,facing,bb,btn:bb.map(id=>id+'-X')};
}
const queens=line('QhQd6h','6d'),jacks=line('Jh8h8d','Jc');
const [six,aceOnQueens]=queens.bb,[jack,aceOnEights]=jacks.bb;
const facingSix=six+'-vs-R1p6',facingJack=jack+'-vs-R4';
const aceKicker=c=>c[0]==='A'&&!/[AQ6]/.test(c[2]);
const [afterSix,afterQueenAce]=queens.btn,[afterJack,afterEightAce,freeJack,freeAce]=jacks.btn;
const tags=['Chip EV','30bb','BTN','BB','SRP','轉牌','疊牌面'];
function scene(combo,id,...more){
  return {nodeIds:[id,...more],spectrum:id,focus:handClass(combo)};
}
const round=(x,n=2)=>+x.toFixed(n);
const pct=x=>round(x*100);
const byHand=(combos,fn)=>combos.map(c=>[boardText(c),fn(c)]);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const bet=(id,c)=>pct(1-suitDecision(id,c).freq[index(id,'X')]);
const rangeRate=(id,code)=>pct(nodes[id].actions[index(id,code)].freq);
const lead=id=>1-nodes[id].actions[index(id,'X')].freq;
function gain(id,c,a,b='X'){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,a)]-ev[index(id,b)],3);
}

const player=(id,seat=nodes[id].actor)=>jointDeal(id).find(p=>p.pos===seat);
const equity=(id,c)=>pct(player(id).rows.find(r=>r.combo===c).equity);
const rivers=(id,c,other)=>round(44*showdownRates(nodes[id].board,c,[other])[0]);

// Only for a double-paired turn. Exclude both quads, and count a hand
// holding one card of each rank once, with the higher full house.
function fullHouses(id,high,low){
  return [high,low].flatMap(rank=>['BB','BTN'].map(seat=>{
    const rows=player(id,seat).rows.filter(r=>r.key.length===3&&
      (r.key.includes(high)?rank===high:r.key.includes(low)&&rank===low));
    return [seat+' 三張 '+rank,pct(rows.reduce((s,r)=>s+r.p,0))];
  }));
}

// Once our two cards are known, condition raw opponent reach on that
// removal. Reusing the joint marginal would count other hands we cannot hold.
const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
function remaining(id,c,keep,units='share'){
  const other=jointDeal(id).find(p=>p.pos!==nodes[id].actor);
  const legal=legalReplies(c,other.rows),selected=legal.filter(keep);
  if(units==='combos')return round(mass(selected));
  if(units==='equity'){
    const shares=showdownRates(nodes[id].board,c,selected.map(r=>r.combo));
    return pct(selected.reduce((sum,r,i)=>sum+r.reach*shares[i],0)/mass(selected));
  }
  return pct(mass(selected)/mass(legal));
}
const hearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const highCard=r=>r.key.length===3&&!/[J8]/.test(r.key)&&/[AK]/.test(r.key);

// Simplified two-holding model. All payoffs are conditional on the BTN
// hand and a river check-through, not estimates of the turn calling policy.
function neededDraw(id,defender,boat,size){
  const [made,draw]=showdownRates(nodes[id].board,defender,[boat,'Tc9d']);
  const required=size/(nodes[id].pot+2*size);
  return pct((required-made)/(draw-made));
}

export const branchTurnPaired=[
  {
    id:'branch-turn-paired-six',title:'轉牌又來一張 6，大盲拿到葫蘆，為什麼只收 20% 底池？',
    tags:[...tags,'QQ6','76s','葫蘆','主動下注'],
    ...scene('7c6c',six,aceOnQueens,queens.facing,queens.flop,facingSix),
    focusByNode:{[facingSix]:'A8o'},
    holding:'7c6c',
    intro:'8 人桌 30bb，算籌碼 EV。BTN 開到 2.1bb，你在大盲拿 7☘️6☘️ 跟注。翻牌 Q❤️Q🔷6❤️，你過牌，BTN 打 1.15bb，你跟。轉牌 6🔷，底池 8bb，兩家都剩 26.75bb。這手葫蘆想先打多少？',
    question:'如果 BTN 有很多 A high，你希望他跟注 1.6bb 還是 4bb？把自己的 7☘️ 換成 A☘️，會更想打大嗎？',
    feedback:'7☘️6☘️ 有九成多打 1.6bb，A☘️6☘️ 打小的頻率更高。先回到翻牌，看看大盲留了哪些葫蘆在這條線上，再看 BTN 拿什麼跟注。',
    sections:[
      {title:'讓大盲先打的，是哪一張轉牌？',followCombo:'7c6c',paragraphs:[
        '翻牌底池 5.7bb，BTN 面對過牌有 88% 打 1.15bb。大盲只跟了約 24%，另有約 34% 加注。現在發 6🔷，大盲卻有九成多的牌主動下注，連只拿 T☘️9🔷 都很常先打。',
        '把轉牌換成 A❤️，翻牌行動完全一樣。大盲整體攤牌權益還有五成，卻幾乎全過。權益算的是從現在開始不再下注，發完河牌能分到多少底池。兩張牌平均差了約 6%，策略的差距遠大得多。',
        '先從手上的牌看。轉 6🔷，7☘️6☘️ 有 84% 權益。轉 A❤️，手上的 6 還是和公共牌湊成兩對，但 BTN 打過小注的 A high 都超車了，兩張紅心也已經成花。現在只剩約 37% 權益。',
      ],chart:chart('BB 跟完小注，整體權益和主動下注頻率怎麼變？',()=>[
        ...[six,aceOnQueens].map(id=>[boardText(nodes[id].board.slice(-2))+' 權益',pct(player(id).equity)]),
        ['6🔷 下注',pct(lead(six))],['A❤️ 下注',round(100*lead(aceOnQueens),4)],
      ],'一張把大盲的 6 變葫蘆，一張把不少原本落後 6 的牌送到前面。平均權益還有一半，不一定有理由搶先收費。',[null,null,'raise','raise'])},
      {title:'翻牌平跟，留下的 6 和 Q 有什麼不同？',paragraphs:[
        '先別急著說大盲有很多 Q。翻牌拿 Q♠️9☘️，已經是三條，碰到 20% 底池有接近八成直接加注。拿 7☘️6☘️ 就不一樣，有六成多願意跟。它能贏不少高牌，卻沒那麼希望把底池一路做大。',
        '最容易漏掉的是 Q♠️6☘️。它在翻牌就有三張 Q 帶一對 6，手上又各拿走一張 Q 和 6，BTN 能跟注加注的強牌也變少。這手幾乎都只跟，給對方機會用沒中的牌繼續打。',
      ],chart:chart('翻牌面對 1.15bb，BB 哪幾手平跟？',()=>byHand(['7c6c','Ac6c','Qs9c','Qs6c'],c=>rate(queens.facing,c,'C')),
        '三條常加注，葫蘆反而常平跟。計算轉牌的強牌時，不能把翻牌沒加注的人手上所有 Q 都劃掉。','call')},
      {title:'大盲多出來的，幾乎都是小葫蘆',paragraphs:[
        '現在把公共牌排成 QQ66。拿一張 Q，可以用三張 Q 帶兩張 6。只拿一張 6，則是三張 6 帶兩張 Q，這兩手碰到一起，比的是三條。Q6 兩種都能湊，算進比較大的那一邊。口袋 QQ 和 66 是四條，另外算。',
        '每組底牌按它走到這裡的權重計算。拿到一組牌，對方和它撞牌的組合就不可能出現，還要再乘上能和它一起出現的對手組數，才算得出實際占比。',
        '大盲約三成是葫蘆，但三張 Q 的占比還略輸 BTN。這時候若把所有小葫蘆都拿去打大，對手最放心繼續的那批 Q，一手也沒有變少。',
      ],chart:chart('轉 6🔷，兩種葫蘆各占自己範圍多少？',()=>fullHouses(six,'Q','6'),
        '大盲拿三張 6 的比例接近 BTN 的五倍。這批牌很想跟高牌收費，卻不能把對方繼續的範圍想成只有高牌。')},
      {title:'對上同一個葫蘆，7 還用得到嗎？',paragraphs:[
        '把底牌攤開，每次剩 44 張合法河牌。贏一張算一份底池，平手算半份。對上 A♠️8🔷，7☘️6☘️ 贏 42 張，另兩張 Q 讓公共牌自己變成大葫蘆，雙方平分。',
        '換成 6♠️5♠️，兩家現在打的五張牌完全一樣。河牌來 7，你多了一對 7，還是比不上本來那對 Q，44 張都平分。但對上 A☘️6♠️，剩下三張 A 卻能讓對方改用一對 A 配三張 6，單獨贏走底池。',
        '如果 BTN 是 Q♠️9🔷，你只剩最後一張 6 能做四條。看見紅心和方塊都可能再來一張，先不用擔心普通同花。真正讓你分到的底池變少的，是更大的葫蘆，以及讓你從領先變成平分的河牌。',
      ],chart:chart('7☘️6☘️ 對上這四手，44 張河牌能分到幾份？',()=>byHand(['As8d','6s5s','Ac6s','Qs9d'],v=>rivers(six,'7c6c',v)),
        '對 65 能拿一半，對 A6 少了一份半。兩個人都有 6 時，另一張牌能不能配出比 Q 更大的對子，才會改變輸贏。',null,'份'),
        riverStudy:{board:nodes[six].board,seats:['BB','BTN'],hands:[['7c6c','Ac6c','Tc9d'],['As8d','6s5s','Qs9h']],initial:'Qc'}},
      {title:'拿走一張 A，也拿走一批可能跟注的牌',paragraphs:[
        '現在站到 BTN 的角度。拿 A♠️8🔷，牌面兩對加最大的 A 踢腳，遇到 1.6bb，假設跟完就攤牌，要拿回 1.6 除以 11.2，約 14%。換成 4bb 就要 25%。河牌還有下注，這兩個數字只用來比較價格。',
        '他看不到你的葫蘆。你若是 T☘️9🔷，打 1.6bb 的頻率也有 89.5%。對上這手，他能分到 44 份裡的 36 份。A high 有機會抓到這些牌，正好是你拿 6 時想收費的對象。',
        '固定大盲的底牌，從 BTN 走到這裡的組合裡刪掉撞牌的部分。只看拿 A 當踢腳的牌，排除 AA、AQ 和 A6。自己拿 A☘️，這批牌的權重就從約 138 組降到 105 組。這是對手可能拿到的牌，還沒有假設他實際跟多少。',
      ],chart:chart('扣掉 BB 的底牌後，BTN 有多少是 A 踢腳？',()=>byHand(['7c6c','Ac6c'],c=>
        remaining(six,c,r=>aceKicker(r.combo))),
        'A6 對別人的 6 有機會獨贏，代價是少了一批拿 A 抓詐的對手。能贏更多河牌，不代表大注更好收。')},
      {title:'真要簡化，先看放錯尺寸會差多少',paragraphs:[
        '這張 6🔷，大盲整體約 86% 打 1.6bb，只有約 6% 打 4bb。7☘️6☘️ 兩個價格的 EV 差不到 0.04bb，換成 A☘️6☘️，硬把小注放大就少約 0.25bb。連 Q♠️6☘️ 這種大葫蘆也更喜歡小注。',
        '公共牌湊成兩對，先看大盲翻牌平跟的牌裡，哪些現在有葫蘆。這次多半是 6 帶 Q 的小葫蘆，得先找出對手願意跟小注的牌。換個牌面，如果大盲多的是大葫蘆，下注尺寸也值得重算。',
      ],chart:chart('轉 6🔷，打 4bb 的 EV 減掉打 1.6bb 的 EV',()=>byHand(['7c6c','Ac6c','Qs6c','Tc9d'],c=>gain(six,c,'R4','R1.6')),
        'T9 和 76 的差距都很小，求解收斂也可能影響分頻。A6 才是這四手裡最該留意尺寸的一手。',null,'bb')},
      {title:'BTN 拿 A 踢腳，實際會跟多少？',paragraphs:[
        '回到大盲的 1.6bb。BTN 拿 A♠️8🔷 有 98.7% 跟注，剩下的 1.3% 加到 5.3bb。一路過到攤牌，這手牌對大盲整個下注範圍有約 46% equity。算進河牌的行動，跟注仍比棄牌多賺 2.14bb。',
        '大盲拿 7☘️6☘️，約 138 組 A 踢腳裡會跟注的有 123 組，占所有跟注的 45%。換成 A☘️6☘️，會跟注的 A 踢腳只剩 92 組，占所有跟注的 38%。原來兩手打小注都能向大量高牌拿價值，76 還能多遇到約 31 組跟注。',
        '大盲拿 76，被跟注後還有 85.5% equity。就算遇到加注，也還有約 67%。因為 BTN 除了會拿 Qx 加注，拿 7♠️7🔷 也有約 65% 加到 5.3bb。大盲手上是葫蘆，當然贏過這手只有兩對的牌。',
      ],chart:chart('BB 打 1.6bb，BTN 的 A 踢腳有幾組選擇跟注？',()=>['7c6c','Ac6c'].flatMap(c=>[
        [boardText(c)+' 下注前',remaining(six,c,r=>aceKicker(r.combo),'combos')],
        [boardText(c)+' 跟注後',round(replyMass(facingSix,c,'C',aceKicker))],
      ]),'先固定大盲的兩張牌，再把 BTN 每一組牌乘上自己的跟注頻率。拿著 A 的口袋對和葫蘆都不算在內。',[null,'call',null,'call'],'組')},
      {title:'光看 76 和 T9，能解釋 A8 的跟注嗎？',paragraphs:[
        '只保留兩手 BB 都會拿來打小注的牌，7☘️6☘️ 和 T☘️9🔷。假設 BTN 拿 A♠️8🔷，跟完就不再下注。為了單獨看下注尺寸的影響，先把其他手牌和河牌決策拿掉。',
        '對上 76，A8 只能靠兩張 Q 平分，相當於拿一份。對上 T9 則能拿三十六份。假設大盲每五次下注有一次是 T9，BTN 平均就從 44 份裡拿回八份，約 18%。',
        '這個比例夠跟注 1.6bb，卻不夠跟注 4bb。實際面對大盲的 1.6bb，A8 還能贏過不少 K 踢腳或 J 踢腳。只拿 76 和 T9 當例子，會漏掉這一大段，所以剛才算出來的 18% 比實際的 46% 低很多。',
      ],chart:chart('只讓 76 和 T9 下注，A8 跟注打平需要幾成 T9？',()=>[1.6,4].map(size=>
        ['打 '+size+'bb',neededDraw(six,'As8d','7c6c',size)]),
        '把跟注門檻換算成 44 份，扣掉遇到 76 也能拿的一份，再除以碰到 T9 多拿的三十五份。還沒用到大盲其他下注的牌。')},
    ],
    rule:'先把兩種葫蘆分開，再看自己的底牌有沒有擋掉對方願意抓詐的高牌。這兩件事比葫蘆總數更能幫你選價格。',
    transfer:'翻牌換成 J❤️8❤️8🔷，跟同樣的 1.15bb，轉牌 J☘️。這次翻牌平跟的頂對做成哪一種葫蘆？',
    resolution:'一張 J 就有三張 J 帶兩張 8。大盲同樣約九成先打，這次最常打的卻是半池。下一篇拿 T☘️9🔷，看一手沒中對的牌為什麼也改用不同尺寸。',
  },
  {
    id:'branch-turn-paired-jack',title:'大盲都打九成，換成 J❤️8❤️8🔷 轉 J☘️，T9 為什麼改打半池？',
    tags:[...tags,'J88','T9o','雙頭順','葫蘆','下注尺寸'],
    ...scene('Tc9d',jack,aceOnEights,jacks.facing,jacks.flop,six,queens.facing,facingJack,facingSix),
    focusByNode:{[facingJack]:'QJo',[facingSix]:'QJo'},
    holding:'Tc9d',
    intro:'8 人桌 30bb，按籌碼 EV 打。BTN 開 2.1bb，你在大盲拿 T☘️9🔷 跟。翻牌 J❤️8❤️8🔷，過牌跟了 1.15bb。轉牌 J☘️，底池 8bb，兩家剩 26.75bb。雙頭順還在，但對手有一張 J 就已經是葫蘆，現在該打嗎？',
    question:'如果打算用 T9 施壓，哪些牌有理由跟你用同一個尺寸下注？其中哪一手反而很少打半池？',
    feedback:'先找翻牌跟小注的 J，再把手裡同時有 8 的組合分開看。T9 有九成多打半池，同樣是大葫蘆，KJ 常陪它打，J8 卻很少。',
    sections:[
      {title:'先固定翻牌的價格，確認轉牌真的有換尺寸',followCombo:'Tc9d',paragraphs:[
        '把這手和 Q❤️Q🔷6❤️ 轉 6🔷 放在一起。兩局都是 BTN 在 5.7bb 裡下注 1.15bb，大盲跟。轉牌公共牌都變成兩對，大盲整體權益分別約 58% 和 56%，主動下注頻率也都貼著 92%。',
        '光看到這裡，很容易兩局都拿大部分的牌打 20% 底池。拆開價格，才發現 J☘️ 上超過一半的範圍打 4bb。若 BTN 跟，河牌底池 16bb，後手還有 22.75bb。20% 底池被跟，河牌底池才 11.2bb，後手卻有 25.15bb。',
        '兩個尺寸被跟注後，河牌都還能打大注。轉牌打半池，對手要多跟 2.4bb。底池變大，河牌全下相對於底池的比例就比較小。',
      ],chart:chart('翻牌跟同一注，BB 在兩張轉牌各用多少小注和半池？',()=>[
        ['QQ66 小注',rangeRate(six,'R1.6')],['QQ66 半池',rangeRate(six,'R4')],
        ['JJ88 小注',rangeRate(jack,'R1.6')],['JJ88 半池',rangeRate(jack,'R4')],
      ],'兩張都讓大盲常打，只有 J☘️ 把半池變成主力。想找價格差異，先找哪些牌願意跟比較強的範圍玩大底池。','raise')},
      {title:'同樣聽 7 和 Q，轉 A❤️ 還要不要打？',paragraphs:[
        '大盲的 T☘️9🔷 翻牌有 57.5% 跟，其餘主要加注。走到跟注這裡，轉 J☘️ 和 A❤️ 都還聽著 7、Q。但轉 J☘️ 有 92.8% 打半池，轉 A❤️ 卻整手過牌。',
        '先比一個最直觀的差別。轉 A❤️，對手原來的 A high 多了一對，河牌來 T 或 9，你只湊到比 A 小的兩對。就算補到順子，對上兩張紅心已經成花的牌也不夠。轉 J☘️ 則有不少高牌跟你共用桌上的兩對，只領先一張踢腳。',
        '這能說明 T9 自己的勝算怎麼變，還沒回答 BTN 為什麼需要怕半池。要讓他連拿著 A 都不好跟，下注裡得有夠多他很難反超的牌。',
      ],chart:chart('J❤️8❤️8🔷 跟注後，T☘️9🔷 的攤牌權益和下注頻率',()=>[
        ['J☘️ 權益',equity(jack,'Tc9d')],['A❤️ 權益',equity(aceOnEights,'Tc9d')],
        ['J☘️ 下注',bet(jack,'Tc9d')],['A❤️ 下注',bet(aceOnEights,'Tc9d')],
      ],'雙頭順只告訴你哪些河牌能成順。對手目前拿什麼領先你、你的強牌有多少，都會改變這手聽牌搶底池的價值。',[null,null,'raise','raise'])},
      {title:'翻牌跟進來的頂對，一次全變成大葫蘆',paragraphs:[
        '在 J❤️8❤️8🔷，大盲面對 1.15bb，K☘️J♠️ 有 55% 跟，J♠️4☘️ 更有約 82% 跟。反過來，拿 9♠️8☘️ 已經是三條，約四分之三直接加注。大盲的平跟裡，留下來的 J 很多。',
        '轉 J☘️，這些頂對變三張 J 帶兩張 8。按走到轉牌的權重，再扣掉兩家不能同時拿的組合，光這一種葫蘆就超過大盲的四分之一，約為 BTN 的三倍。J8 歸在大葫蘆，兩種四條都另計。',
        'BTN 卻有超過一成是三張 8 帶兩張 J。拿這手小葫蘆當然打得過 T9，但對上 KJ 只剩一張 8 能贏。大盲用半池把這兩批牌放在一起，BTN 連拿到葫蘆都得想河牌還願不願意再跟注。',
      ],chart:chart('轉 J☘️，大小葫蘆各占兩家多少？',()=>fullHouses(jack,'J','8'),
        '在 QQ66，多的是小葫蘆。在 JJ88，大盲多的是大葫蘆，對面又有一批很難立刻放掉的小葫蘆。大注這次有更清楚的收費對象。')},
      {title:'都打三張 J 帶兩張 8，為什麼 J8 反而打得比較小？',paragraphs:[
        '大盲 K☘️J♠️ 有 95.1% 打半池，換成 J♠️8☘️ 只剩 1.7%，八成改打 1.6bb。兩手對整段範圍的權益都在 97% 附近，攤開來也用同樣的五張牌。',
        '先假設 BTN 是 A♠️8♠️。對 K☘️J♠️ 還有 8☘️ 這一張河牌能做四條。對 J♠️8☘️，那張 8 就在你手上，他 44 張全輸。問題是，你也同時把他可以拿 8☘️ 組成的小葫蘆拿掉了。',
        '現在把 BTN 的牌蓋回去，算所有只有一張 8 又沒有 J 的組合。每手按實際走到這裡的頻率相加。自己拿到 8☘️，這批可能跟注大注的牌少了將近一半。小注還有機會讓高牌多跟注一次。',
        '換成 9♠️8☘️，雖然也是葫蘆，組成卻是三張 8 帶兩張 J，已經落後所有 Jx。自己又拿走一張 8，對手能拿來跟注平分的 8x 也變少。這手只剩 9.4% 打半池，接近九成打小注。',
      ],chart:chart('大盲拿這兩手，BTN 還有幾組小葫蘆？',()=>byHand(['KcJs','Js8c'],c=>
        remaining(jack,c,r=>r.key.length===3&&r.key.includes('8')&&!r.key.includes('J'),'combos')),
        '能讓對方少一張反超牌，也會讓對方少很多跟注的組合。這裡算的是下注前的牌，不能當成對方的實際跟注數。',null,'組')},
      {title:'T9 對付 A high，有幾張河牌能收費？',paragraphs:[
        '拿 T☘️9🔷 對 A🔷6♠️。四張 7、四張 Q 能成順，再加三張 T、三張 9 可以把桌上的一對 8 換掉，總共 14 張能贏。兩張 J 和兩張 8 則讓公共牌自己成葫蘆，四張平手再算兩份。',
        '現在把 A🔷6♠️ 換成 A♠️8♠️。八張順子牌一張都不管用，只能等兩張 J 落下來分池。再換成 A☘️J🔷，連這兩張也救不了你。來 J 對方四條，來 8 他還是用三張 J 壓過桌上的三張 8。',
        '大盲打半池，BTN 拿 A🔷6♠️ 有 29.5% 棄牌，這時 T9 可以從原本只分到約 36% 變成直接贏下底池。換成 A♠️8♠️，BTN 每次都會跟，T9 只剩兩張 J 能平分。',
      ],chart:chart('T☘️9🔷 對不同底牌，44 張河牌能拿幾份？',()=>byHand(['Ad6s','As8s','AcJd'],v=>rivers(jack,'Tc9d',v)),
        '平手算半份。同一手雙頭順，從 14 張能贏變成零張能贏。實戰先列出你想打掉哪些牌，再看被跟注後還有幾張河牌能贏。',null,'份'),
        riverStudy:{board:nodes[jack].board,seats:['BB','BTN'],hands:[['Tc9d','KcJs','Js8c'],['Ad6s','As8s','AcJd']],initial:'8c'}},
      {title:'最常用的尺寸，和選錯一次的代價',paragraphs:[
        'T9 過牌的 EV 約 1.93bb，兩個主動下注的選項都多約 0.08 到 0.09bb。雖然它最常打半池，打小的數字還稍高一點。連 KJ 最常用的半池，數字也略低於過牌。這種小差距可能受求解收斂影響。',
        '因此這一手最有用的判斷，是發現自己有一批下注時小葫蘆也可能跟注的 J，同時有一批攤牌輸給 A high、還有機會改善的牌。別因為看見一張對子重複，就把所有聽牌一起過掉。轉 A❤️ 時，T9 打半池反而比過牌少約 0.31bb。',
      ],chart:chart('轉 J☘️，BB 各種下注比過牌多賺多少？',()=>['Tc9d','KcJs'].flatMap(c=>[
        [boardText(c)+' 小注',gain(jack,c,'R1.6')],[boardText(c)+' 半池',gain(jack,c,'R4')],
      ]),'兩個價格都能讓 T9 比過牌多賺。看清楚它和哪批強牌一起下注，比追究為什麼這一組花色沒把半池和小注反過來更有用。',null,'bb')},
      {title:'輪到 BTN 面對 4bb，為什麼 KQ 棄牌，T9 卻跟注？',paragraphs:[
        '這次換 BTN 拿 T♠️9🔷。對大盲打半池的範圍約有 26.6% equity，K☘️Q🔷 卻有 32.2%。跟注打平只要 25%，兩手都超過這個門檻。算進河牌的決定，T9 跟注多賺 0.07bb，KQ 卻少賺 0.14bb。',
        '讓大盲拿 A🔷6♠️。KQ 只剩六張 K 和 Q 能反超。T9 卻有四張 7、四張 Q 可以成順，三張 T、三張 9 也能補成比 8 更大的對子。兩手都能靠桌面成葫蘆分池，能獨贏的河牌卻差了八張。',
        '遇到大盲拿 J，兩手都沒有機會贏。差別出在大盲較弱的那一段。KQ 對 T9 現在就領先，有些河牌還得用 K 踢腳跟第二次才能贏。換成 T9，補到順子時連 AA 都能贏。',
        '把數字算完整。KQ 如果跟注後直接攤牌，平均能賺 1.16bb，實際卻虧 0.14bb，少了 1.30bb。T9 從賺 0.25bb 變成賺 0.07bb，只少了 0.18bb。兩手現在的 equity 都夠跟注，真正影響決定的是下一街能實現多少。',
      ],chart:chart('BTN 面對 4bb，跟注比棄牌多賺多少？',()=>byHand(['KcQd','Ts9d','Ad6s','As8s'],c=>
        gain(facingJack,c,'C','F')),'前兩手還需要改善，A 踢腳就在跟注邊界，8 已經有小葫蘆。EV 都包含河牌雙方接下來的行動。','call','bb',0)},
      {title:'BTN 同樣拿 Q♠️J🔷，兩個大葫蘆怎麼打？',paragraphs:[
        'QQ66，大盲打 1.6bb，BTN 這手 QJ 有約 97% 加到 5.3bb。J88J，大盲打 4bb，同一手 QJ 每次都只跟。這兩桌的 QJ 都有最大的葫蘆，換到對面看才明白差在哪。',
        'QQ66，固定 Q♠️J🔷，大盲小注裡還有約 21% 拿著 6 帶 Q 的葫蘆。J88J，固定一樣的 QJ，大盲的半池裡卻只剩 1.2% 是小葫蘆。大盲拿著另一張 J 的機會反而有 22%，碰上他現在只能平分。',
        '大盲面對加注還會用哪些牌跟？第一桌很容易找到一大群 6，第二桌就很難找到夠多的 8。跟注可以把 K 踢腳和聽牌留到河牌。拿這手 QJ 加到 9.3bb，比跟注少賺約 1.73bb。',
      ],chart:chart('固定 BTN 的 Q♠️J🔷，大盲的領打裡有多少大小葫蘆？',()=>
        [[facingSix,'QQ66','Q','6'],[facingJack,'J88J','J','8']].flatMap(([id,board,high,low])=>[
          [board+' 小葫蘆',remaining(id,'QsJd',r=>r.key.length===3&&r.key.includes(low)&&!r.key.includes(high))],
          [board+' 大葫蘆',remaining(id,'QsJd',r=>r.key.length===3&&r.key.includes(high))],
        ]),'第一桌看 1.6bb，第二桌看 4bb。只算大盲會打這個尺寸的牌，Q6 和 J8 各算一次，歸在大葫蘆。',null,'%',1)},
      {title:'同樣拿來抓詐，A6 和 A8 差在哪裡？',paragraphs:[
        '假設大盲只會拿 K☘️J♠️ 和 T☘️9🔷 打 4bb，河牌雙方都過。BTN 要跟 4bb 爭 16bb，換算成 44 份，要分到十一份。先從 A🔷6♠️ 開始算。',
        '碰到 KJ 一份都沒有，碰到 T9 卻能拿二十八份。所以大盲打半池的牌裡，要有十一除以二十八，約 39% 是 T9，A6 才能打平。',
        '換成 A♠️8♠️，遇到 KJ 至少有一張 8 能贏。遇到 T9 更有四十二張能贏，另兩張平分，等於拿四十三份。這次只需要約 24% 的 T9。回頭看完整範圍，A6 的跟注 EV 幾乎是零，A8 跟注能多賺約 3.38bb。這兩手雖然都會跟，只有 A6 接近棄牌的邊界。',
      ],chart:chart('只讓 KJ 和 T9 打半池，BTN 打平需要幾成 T9？',()=>byHand(['Ad6s','As8s'],c=>neededDraw(jack,c,'KcJs',4)),
        '這是兩手牌的價格練習。實戰要把大盲其他的 J、8、聽牌和河牌下注一起放回去考慮。')},
    ],
    rule:'轉牌讓公牌湊成兩對，先問翻牌最常平跟的那一對升成哪種葫蘆。大葫蘆多，還要看自己有沒有擋住對手願意拿來跟大注的小葫蘆。',
    transfer:'若大盲從 K☘️J♠️ 換成 9♠️8☘️，也有葫蘆，還要常常打半池嗎？',
    resolution:'這手只剩 9.4% 打半池，接近九成打小。它已經輸給所有 J，又擋住 BTN 的 8。先分清自己拿的是哪種葫蘆，再看對手願意跟注的牌有多少比自己小。',
  },
  {
    id:'branch-turn-paired-kicker',title:'Q❤️Q🔷6❤️ 轉 A❤️，A6 和 A5 打同樣五張牌，誰更想下注？',
    tags:[...tags,'QQ6','A6o','兩對','踢腳','阻擋牌'],
    ...scene('Ac6s',afterQueenAce,afterSix,aceOnQueens,six,queens.flop,queens.facing),
    holding:'Ac6s',
    intro:'8 人桌 30bb 的 Chip EV 解。你在 BTN 拿 A☘️6♠️，開到 2.1bb，大盲跟。翻牌 Q❤️Q🔷6❤️，大盲過牌，你打 1.15bb 被跟。轉 A❤️，大盲再過。底池 8bb，兩家各剩 26.75bb。你先配到一對 6，又配到一對 A，這裡還能打價值注嗎？',
    question:'把手上的 6♠️ 換成 5🔷，權益只少了約 0.3%，下注頻率卻差了將近 66%。差別藏在哪裡？',
    feedback:'A5 更常打。6 在轉牌沒有替你多贏任何一手，卻擋掉了大盲可能拿來跟小注的一批 6。至於有沒有必要把兩手分得這麼細，要看打小和過牌各值多少。',
    sections:[
      {title:'同樣過牌到 BTN，兩次過牌透露的訊息不同',followCombo:'Ac6s',paragraphs:[
        '先假設轉牌是 6🔷。你有小葫蘆，對手卻很少讓你先開價。大盲有約 92% 主動打，難得過一次，剩下來的範圍仍有約 19% 是葫蘆。你的 A☘️6♠️ 有約 85% 權益，拿到下注機會卻只打了約 12%。',
        '回到 A❤️，大盲幾乎整段過牌。這次看到他過，並沒有幫你排除什麼牌。翻牌跟注的兩張紅心、慢打的 Q 和剛中一對 A 的高牌，現在都還在。BTN 整體卻從前一張的約 39% 下注，增加到 72%。',
        '這兩個下注頻率，分母都是大盲已經過牌後的 BTN 範圍。比較轉牌時，先把前面那一次過牌的篩選算進去，才能看懂手上的牌現在對著誰。',
      ],chart:chart('翻牌下注被跟，轉牌輪到兩家各怎麼打？',()=>[
        ['6🔷 BB 過牌',rangeRate(six,'X')],['A❤️ BB 過牌',rangeRate(aceOnQueens,'X')],
        ['6🔷 A6 下注',bet(afterSix,'Ac6s')],['A❤️ A6 下注',bet(afterQueenAce,'Ac6s')],
      ],'上兩列看大盲整體，下兩列只看過牌後的 A☘️6♠️。A❤️ 上的大盲過牌率四捨五入為 100%，兩張轉牌的過牌不能當成相同的弱牌訊號。',['call','call','raise','raise'])},
      {title:'打得出第三對，也只能選兩對',paragraphs:[
        '把 A☘️6♠️ 和公共牌排在一起，可以找出一對 A、一對 Q 和一對 6。最後只能選五張，留下一對 A、一對 Q，加一張 6 當踢腳。換成 A☘️5🔷，直接拿桌上的 6 當踢腳，結果完全相同。',
        '再看兩手怎麼走到這裡。A☘️5🔷 翻牌有 99.2% 打 1.15bb，A☘️6♠️ 也有 97%。到了轉牌，前者有九成多打 2.65bb，後者卻有約三分之二過牌。兩手都不帶紅心，這次先把同花聽牌的差異拿掉。',
      ],chart:chart('轉 A❤️，兩手權益差不多，下注頻率差多少？',()=>[
        ...byHand(['Ac5d','Ac6s'],c=>equity(afterQueenAce,c)).map(([h,v])=>[h+' 權益',v]),
        ...byHand(['Ac5d','Ac6s'],c=>bet(afterQueenAce,c)).map(([h,v])=>[h+' 下注',v]),
      ],'權益包含對手過到攤牌時你能贏的所有牌。想多拿一些價值，還要找出哪些較弱的牌現在有理由繼續。',[null,null,'raise','raise'])},
      {title:'大盲願意用什麼牌抓一次詐唬？',paragraphs:[
        '先試一手 7☘️6☘️。這手翻牌有約 63% 跟小注，轉 A❤️ 還有兩對，Q 和 6。它贏得過 BTN 拿來下注的 T☘️9🔷，卻輸給每一手 A。若 BTN 只打 2.65bb，不考慮河牌下注，跟注需要約 20% 權益。',
        '固定 BTN 的底牌，從大盲跟過翻牌又過到你這裡的牌裡，挑出帶一張 6、沒有 A 或 Q 的組合。拿 A☘️5🔷，還有約 44.84 組。拿 A☘️6♠️，有些 76、86、K6 不能再出現，只剩約 30.97 組。',
        '這裡要考慮的是薄價值下注。這類下注被跟注時只小幅領先，能向哪些較差的牌收費，特別容易受到阻擋牌影響。少了這批兩對，大盲的 A 和三條在剩餘範圍裡相對變多。同樣的價格，就沒那麼容易再收到一筆。',
      ],chart:chart('BTN 拿這兩手，大盲有多少是 Q 和 6 兩對？',()=>byHand(['Ac5d','Ac6s'],c=>
        remaining(afterQueenAce,c,r=>r.key.length===3&&r.key.includes('6')&&!/[AQ]/.test(r.key))),
        '這是扣掉 BTN 底牌後，大盲可能拿到這種兩對的比例。實際會跟多少還得看他的回應，不能把兩個比例直接當成跟注率。')},
      {title:'真的碰上 76，手裡那張 6 又有用了',paragraphs:[
        'A☘️5🔷 對 7☘️6☘️，河牌剩兩張 6 可以讓對方做成三張 6 帶兩張 Q。換成 A☘️6♠️，雖然現在同樣都打兩對，但河牌若來最後一張 6，你就能用三張 6 帶兩張 A，反而把對方的葫蘆吃掉。',
        '再讓大盲把 7☘️ 換成 7❤️。一張紅心加桌上三張紅心，河牌還有九張能成花。兩組 76 現在的五張牌相同，但有紅心那手還有一整批反超機會，更有理由考慮跟注小注。',
      ],chart:chart('對上大盲不同花色的 76，BTN 在 44 張河牌能拿幾份？',()=>['7c6c','7h6c'].flatMap(v=>
        ['Ac5d','Ac6s'].map(c=>[boardText(c)+' 對 '+boardText(v),rivers(afterQueenAce,c,v)])),
        '固定一手 76，A6 比 A5 更不怕被反超。可是一旦把所有可能的底牌放回來，A6 卻比較少碰到 76。這兩種效果的方向剛好相反。',null,'份'),
        riverStudy:{board:nodes[afterQueenAce].board,seats:['BTN','BB'],hands:[['Ac6s','Ac5d','Ac5h'],['7c6c','7h6c','As8d']],initial:'6d'}},
      {title:'換成另一張 A，先看誰的踢腳能留下來',paragraphs:[
        '大盲若是 A♠️8🔷，A☘️5🔷 就麻煩了。桌上的 6 比 5 大，卻比 8 小。河牌來 5 也贏不了，因為第三對還是擠不進去。若來一張 K，兩家就都改用 K 踢腳。算完 44 張，A5 沒有一張獨贏，靠 22 張平手分到 11 份。',
        '換成 A☘️6♠️，兩張 6 還能獨贏。換 A☘️5❤️，第四張紅心也可能打破平手。真正大幅翻轉的是 A☘️9🔷，現在需要公共牌幫忙把踢腳換掉的人變成對手了。',
        '這也解釋為什麼實戰不適合把每一手 A 都當作一樣厚的價值。這組 A9 有 66% 直接打 4.4bb，前面的 A5 和 A6 幾乎不用這個尺寸。',
      ],chart:chart('大盲固定 A♠️8🔷，四手 A 能分到 44 份裡的幾份？',()=>byHand(['Ac5d','Ac6s','Ac5h','Ac9d'],c=>rivers(afterQueenAce,c,'As8d')),
        '平分底池只算半份。從 5 到 6，差在能不能補葫蘆。從 6 到 9，連眼前的領先者都換了。',null,'份')},
      {title:'下注頻率差 66%，值得分到多細？',paragraphs:[
        '把轉牌打 2.65bb 的 EV 和過牌擺在一起。A☘️5🔷 多約 0.003bb，A☘️6♠️ 少約 0.001bb。這麼接近，求解的收斂或取整都可能影響分頻，不能把這 66% 當成兩手必須完全分開打的證據。',
        '比較有把握的調整是先控制價格。若把這兩手都當成強 A，照樣打 4.4bb，損失就接近 0.1bb。想再往下細分，才回頭看自己擋掉了哪些 6、哪幾張河牌能讓你獨贏。',
      ],chart:chart('A❤️ 上，BTN 下注比過牌多賺多少？',()=>['Ac5d','Ac6s'].flatMap(c=>[
        [boardText(c)+' 2.65bb',gain(afterQueenAce,c,'R2.65')],[boardText(c)+' 4.4bb',gain(afterQueenAce,c,'R4.4')],
      ]),'兩手都能在過牌和小注間彈性調整。大一號的價格，對這兩手都比較不划算。',null,'bb')},
      {title:'把 5 換成紅心，最希望碰到誰？',paragraphs:[
        '先固定大盲拿 A♠️8🔷。A☘️5🔷 沒有任何一張能獨贏，二十二張平分。改拿 A☘️5❤️，九張紅心可以獨贏，平分卻少了五張。原來 K❤️、J❤️、T❤️、9❤️、8❤️ 都會讓兩家用同一個踢腳，現在這五張能多拿半池。',
        '對手如果是 7❤️6☘️，情況反過來。河牌再補紅心，5❤️ 還是比 7❤️ 小。換掉 5🔷 只讓對方少了原本能贏的 5❤️，從輸十一張變成輸十張。',
        '把兩群對手各自加權。遇到沒帶 A 或 Q 的一張 6，我們本來就很常贏。遇到靠踢腳壓住自己的 A，才更能感覺到多聽一個花的價值。',
      ],chart:chart('A5 換一張小紅心，對兩群大盲底牌的權益',()=>['Ac5d','Ac5h'].flatMap(c=>[
        [boardText(c)+' 對 6',remaining(afterQueenAce,c,r=>r.key.length===3&&r.key.includes('6')&&!/[AQ]/.test(r.key),'equity')],
        [boardText(c)+' 對 A',remaining(afterQueenAce,c,r=>r.key.length===3&&r.key.includes('A')&&!/[Q6]/.test(r.key),'equity')]
      ]),'兩群都只計一張底牌配到公共牌的組合。每手都按大盲跟注翻牌、轉牌過牌後的分量計算。')},
    ],
    rule:'有三對可選時，先寫出真正打的五張牌。再把踢腳留下來的機會，和手裡那張牌擋掉的跟注對象，分開評估。',
    transfer:'如果把 A☘️5🔷 的 5 改成紅心，還能沿用沒有紅心時的判斷嗎？',
    resolution:'A☘️5❤️ 有機會在第四張紅心上獨贏，打 2.65bb 比過牌多約 0.05bb。下一篇把 A 拿掉，看看只有一張大紅心，何時反而值得過牌。',
  },
  {
    id:'branch-turn-paired-heart',title:'A❤️ 補成同花，拿 K❤️ 幾乎全過，換 T❤️ 卻幾乎全打？',
    tags:[...tags,'J88','KQo','同花聽牌','阻擋牌','半詐唬'],
    ...scene('KhQd',afterEightAce,afterJack,aceOnEights,jack,jacks.flop,jacks.facing,afterQueenAce),
    holding:'KhQd',
    intro:'8 人桌 30bb，只看籌碼 EV。你在 BTN 拿 K❤️Q🔷，開 2.1bb，大盲跟注。翻牌 J❤️8❤️8🔷，他過牌，你打 1.15bb 被跟。轉 A❤️，他再過牌，底池 8bb，兩家都剩 26.75bb。你擋住最大的同花，還有機會補順。接著打嗎？',
    question:'同樣保留手上的 Q🔷，只把 K❤️ 換成 T❤️。哪一張紅心實際擋掉更多大盲的同花？哪一手更怕免費攤牌？',
    feedback:'這條線走到轉牌，T❤️ 擋掉的同花更多。K❤️Q🔷 目前反而常贏過大盲那些沒中的高牌。要挑半詐唬，這兩個差別都值得看。',
    sections:[
      {title:'手裡一張紅心和兩張紅心，差在哪？',followCombo:'KhQd',paragraphs:[
        '轉 A❤️，公共牌有三張紅心。K❤️Q🔷 加起來才四張，現在只用公共牌的一對 8。河牌再來一張紅心能補到最大的普通同花，來 T 還能湊出 A 到 T 的順子。這手對大盲有約 43% 權益，下注卻不到 1%。',
        '換 Q🔷T❤️，聽比較小的同花，整體權益降到約 39%，反而幾乎每次都打。把轉牌改成 J☘️ 也能看到類似的排序，雖然這次兩手都不可能只靠河牌一張紅心成花。',
        '比較時有個限制。轉 J☘️，大盲只有約 8% 過牌，轉 A❤️ 則整段過。這裡都站在已經過到 BTN 的時間點，後面兩張紅心對照會固定在 A❤️ 這條線。',
      ],chart:chart('大盲過牌後，兩手各有多少繼續下注？',()=>[afterJack,afterEightAce].flatMap(id=>
        ['KhQd','QdTh'].map(c=>[boardText(c)+' 轉 '+boardText(nodes[id].board.slice(-2)),bet(id,c)])),
        'A❤️ 讓兩手都多了同花聽牌的機會，並沒有讓兩手都更愛下注。先看對手的紅心組合是怎麼被翻牌行動篩過的。','raise')},
      {title:'最大的阻擋牌，擋掉的組數卻比較少',paragraphs:[
        '如果把翻牌前所有兩張紅心攤開，K❤️ 和 T❤️ 各能搭的張數一樣。但這裡限定大盲跟過 1.15bb。拿 K❤️3❤️ 面對小注，他只跟約 10%，拿 T❤️3❤️ 卻跟約 39%。兩手都能在 A❤️ 成花，真正走到這裡的比例差了將近四倍。',
        '把所有紅心組合照實際權重加起來。BTN 沒有紅心時，大盲約有 11.76 組同花。拿走 K❤️ 少約 1.69 組，拿走 T❤️ 卻少了約 3 組。阻擋的牌有多強，和阻擋的牌有幾組，是兩個問題。',
        '當然，拿 T❤️ 還是讓對手保留了 K❤️Q❤️。這些同花強弱有別，單看組數，不能直接推算你被加注的機率。',
      ],chart:chart('轉 A❤️，扣掉 BTN 底牌後大盲還有幾組同花？',()=>byHand(['QdTc','KhQd','QdTh','KhQh'],c=>
        remaining(afterEightAce,c,hearts,'combos')),
        '只帶一張紅心時，T❤️ 擋掉的同花較多。最後一列自己已經是同花，可用來比較阻擋量，不能把四手都當成聽牌。',null,'組')},
      {title:'對手是一張 A 和兩張紅心，要數兩次 outs',paragraphs:[
        '先給大盲 A🔷6♠️。K❤️Q🔷 有九張紅心，再加三張非紅心的 T，共 12 張能贏。Q🔷T❤️ 還多了另一頭，非紅心的 K 能湊到 A high 順，非紅心的 9 可以湊成 8 到 Q，一共 15 張。',
        '換成大盲拿 Q❤️9❤️，兩手原本能贏的順子都輸給同花。Q🔷T❤️ 補到紅心也贏不了對手手上的 Q❤️，44 張河牌全輸。這時才看得出手上有 K❤️ 的好處。',
        'K❤️Q🔷 這次還剩七張紅心可來，卻只能贏六張。別漏掉 T❤️。大盲可以把手上的 9❤️、Q❤️ 和桌上的 8❤️、T❤️、J❤️ 排成同花順，你的 A、K high 同花照樣輸。',
      ],chart:chart('固定大盲的牌，BTN 在 44 張河牌裡能贏幾張？',()=>['Ad6s','Qh9h'].flatMap(v=>
        ['KhQd','QdTh'].map(c=>[boardText(c)+' 對 '+boardText(v),rivers(afterEightAce,c,v)])),
        '對一張 A，雙頭順多了三張乾淨的 outs。對已經成花的牌，換成大紅心才有機會。計算 outs 時，要先說清楚準備贏過誰。',null,'張'),
        riverStudy:{board:nodes[afterEightAce].board,seats:['BTN','BB'],hands:[['KhQd','QdTh'],['Ad6s','Qh9h','Qs9c']],initial:'Tc'}},
      {title:'如果不打，哪手比較常直接贏下底池？',paragraphs:[
        '把大盲沒拿 A、J、8，手上也沒有口袋對或同花的牌挑出來。這些牌跟我們共用一對 8。舉例來說，對手是 Q♠️9☘️，K❤️Q🔷 可以用 A、K、Q 當踢腳領先。Q🔷T❤️ 只能用 A、Q、J，和對手打平。',
        '扣掉各自的底牌，這一批牌都約占對手四分之一。再把每個可能的對手和 44 張河牌配一次，按到達權重算攤牌權益。KQ 對這批有八成多，QT 卻不到六成。換到大盲拿 J、沒拿 A 或 8 的兩對，兩手都只剩約 37%。',
        '如果一注只打掉沒有對到公共牌的高牌，KQ 原本就常能贏。QT 卻能把一些本來會平手、甚至會輸的牌打掉。若大盲拿 J 考慮是否再跟一街，兩手都有不少機會在河牌反超。這就是為什麼值得先從 QT 找半詐唬。',
      ],chart:chart('轉 A❤️，BTN 對大盲兩段範圍的攤牌權益',()=>[
        ...['KhQd','QdTh'].map(c=>[boardText(c)+' 對高牌',remaining(afterEightAce,c,
          r=>r.key.length===3&&!/[J8A]/.test(r.key)&&!hearts(r),'equity')]),
        ...['KhQd','QdTh'].map(c=>[boardText(c)+' 對 J',remaining(afterEightAce,c,
          r=>r.key.length===3&&r.key.includes('J')&&!/[8A]/.test(r.key),'equity')]),
      ],'對 J 的勝算很接近，差距在較弱的那一段。這裡算的是過牌後可能拿到的牌，還沒有替大盲分配跟注或棄牌。')},
      {title:'看到葫蘆，一張 K❤️ 和兩張大紅心差在哪？',paragraphs:[
        '假設大盲拿 J♠️8☘️，翻牌就有葫蘆，面對 1.15bb 有 99% 平跟。換 A♠️8♠️ 則是轉 A❤️ 才做成葫蘆。對這兩手，拿一張 K❤️，河牌來紅心、來 T，通通贏不了。',
        '如果你真正拿到的是 K❤️Q❤️，這次已經成花。碰上葫蘆，還剩唯一一張 T❤️ 能做成 A high 同花順。把剛才那張讓對手湊出同花順的 T❤️ 再看一次，現在是你唯一能反超的牌。',
      ],chart:chart('大盲有葫蘆，BTN 還剩幾張能贏的河牌？',()=>['Js8c','As8s'].flatMap(v=>
        ['KhQd','KhQh'].map(c=>[boardText(c)+' 對 '+boardText(v),rivers(afterEightAce,c,v)])),
        '公共牌已經成對，最大的普通同花也會輸。表上僅有的一張機會，來自底牌能和公共牌同時接成順子及同花。',null,'張')},
      {title:'同一張 K❤️，配著三條就很想收費',paragraphs:[
        'BTN 整體在這張 A❤️ 上約 65% 下注，最常打 4.4bb。用這個價格比較，K❤️Q🔷 與 Q🔷T❤️ 的下注頻率差得很大，EV 和過牌卻各差不到 0.05bb。接近的選項可能受收斂影響。',
        '真的差很多的是 K❤️8☘️。它已經有三條，還能補大同花或葫蘆。碰到 K☘️J♠️ 這種翻牌跟進來的頂對，44 張河牌能贏 42 張。它幾乎都打 4.4bb 或 6.65bb，讓一張 A、帶紅心的 J 在轉牌就得決定要不要跟注。',
      ],chart:chart('轉 A❤️，BTN 打 4.4bb 比過牌多賺多少？',()=>byHand(['KhQd','QdTh','KhQh','Kh8c'],c=>gain(afterEightAce,c,'R4.4')),
        '同樣有 K❤️，配 Q🔷 有免費攤牌的價值，配 8☘️ 卻很有理由現在收費。只問有沒有擋到最大同花，不夠決定下注。',null,'bb')},
      {title:'同一張 T，怎麼會把底池送給對手？',paragraphs:[
        '再拿一次大盲的 Q♠️9☘️。河牌 T☘️，K❤️Q🔷 剛好補到最大順，贏過對手的 Q high 順。換成 Q🔷T❤️，明明中了兩對，T 卻是大盲成順缺的最後一張。',
        '把 44 張攤開。KQ 能獨贏三十八張，平分四張。QT 能獨贏十四張，卻有二十七張平分。能逼掉同一手 Q9，從平分變成獨贏的機會，在第二手多得多。',
        '再把 Q9 其他花色也算進來，先將已經成花的 Q❤️9❤️ 分出去。KQ 對其餘 Q9 還有約九成，QT 只剩六成多。對全部已成花的牌，兩手的差距反而小得多。',
      ],chart:chart('大盲過牌後，BTN 對沒成花的 Q9 和所有同花的權益',()=>['KhQd','QdTh'].flatMap(c=>[
        [boardText(c)+' 對 Q9',remaining(afterEightAce,c,r=>r.key.startsWith('Q9')&&!hearts(r),'equity')],
        [boardText(c)+' 對同花',remaining(afterEightAce,c,hearts,'equity')]
      ]),'Q9 原本連公共牌都沒配到。先看自己過牌能從這批牌拿回多少，才知道打掉它們的好處有多大。')},
    ],
    rule:'挑同花聽牌的半詐唬，先查實際擋住幾組同花，再看不打能贏誰。最後分開數對手拿著 A、同花或葫蘆時，自己還剩哪些乾淨的 outs。',
    transfer:'把翻牌換回 Q❤️Q🔷6❤️，仍打 1.15bb 被跟，轉 A❤️ 過到你。拿 K❤️J🔷，也該把最大的紅心留下來過牌嗎？',
    resolution:'這手打 2.65bb，EV 比過牌多約 0.13bb。兩局都擋最大同花、都聽一張 T 成順，對手的平跟組成卻不同。單靠手上的 K❤️，推不出同一種行動。',
  },
  {
    id:'branch-turn-paired-pair',title:'翻牌雙過，轉牌湊成兩對，手裡的 77 還有什麼用？',
    tags:[...tags,'J88','QQ6','77','99','delayed c-bet','口袋對'],
    ...scene('7s7d',freeJack,freeAce,jacks.bb[2],jacks.bb[3],jacks.flop,jack,afterEightAce,
      queens.bb[2],queens.bb[3],queens.btn[2],queens.btn[3],queens.flop),
    focusByNode:Object.fromEntries([...jacks.bb.slice(2),jack,...queens.bb.slice(2)].map(id=>[id,'A6o'])),
    holding:'7s7d',
    intro:'8 人桌 30bb，算籌碼 EV。你在 BTN 拿 7♠️7🔷，開到 2.1bb，大盲跟。翻牌 J❤️8❤️8🔷，他過，你也過。轉 J☘️，他再過，底池仍是 5.7bb，兩家各剩 27.9bb。現在 77 連 A high 都贏不了，還能不能打一注？',
    question:'如果 77 和 99 都會打 1.9bb，兩手各自希望大盲拿 A♠️6☘️ 做什麼？',
    feedback:'77 最樂於看到這手 A high 棄牌，99 卻很希望它多跟注一次。單看下注頻率，會錯過兩手牌已經在做完全不同的事。',
    sections:[
      {title:'這次大盲沒有跟注那 1.15bb',followCombo:'7s7d',paragraphs:[
        '翻牌 J❤️8❤️8🔷，BTN 有約 28% check back。7♠️7🔷 和 9♠️9☘️ 都很常走這條線，分別有 74% 和 78% 過牌。翻牌這兩手都打兩對，也都能贏一大批沒碰到公共牌的高牌。',
        '大盲則保留了第一次過牌的幾乎整段範圍。轉 J☘️，他拿到葫蘆的比例約 19%，主動下注也只有約 20%。若翻牌先跟過 1.15bb，換成同一張 J☘️，葫蘆會有約 34%，更有約 92% 主動打。',
        '這一次過到你，無論轉 J☘️ 或 A❤️ 都很常見。先把這條翻牌雙過的路留好，接下來只換轉牌，看看兩手口袋對為什麼差那麼多。',
      ],chart:chart('翻牌雙過後，大盲在四張指定轉牌的主動下注頻率',()=>[
        ['QQ6 轉 6🔷',pct(lead(queens.bb[2]))],['QQ6 轉 A❤️',pct(lead(queens.bb[3]))],
        ['J88 轉 J☘️',pct(lead(jacks.bb[2]))],['J88 轉 A❤️',pct(lead(jacks.bb[3]))],
      ],'QQ6 轉 6、J88 轉 J，若大盲翻牌跟過小注，兩局都約九成會先打。翻牌雙過後，兩局卻都不到四成。實戰先回想前一街怎麼打，再決定要不要沿用那個印象。','raise')},
      {title:'把兩張 7 蓋住，還剩哪一張有用？',paragraphs:[
        '轉 J☘️，桌上已經是兩對 J 和 8。拿 7♠️7🔷，能用的只剩其中一張 7 當踢腳。只要大盲有一張 9 以上的高牌，你現在就落後。拿 9♠️9☘️ 則剛好跨過那對 8，手上的一對還能留在五張牌裡。',
        '換 A❤️，桌上只有一對 8，兩手都還能湊兩對。77 贏不了拿到 A 或 J 的牌，至少還能贏 K high、Q high。結果這張看起來很嚇人的 A❤️，反而讓 77 對整段過牌範圍有一半以上的攤牌權益。',
      ],chart:chart('翻牌雙過，轉牌再過到 BTN，兩手各有多少權益？',()=>[freeJack,freeAce].flatMap(id=>
        ['7s7d','9s9c'].map(c=>[boardText(c)+' 轉 '+boardText(nodes[id].board.slice(-2)),equity(id,c)])),
        '只差兩個點數，發 J☘️ 後兩手的權益差到 50% 以上。A❤️ 上反而只差約 7%。能否取代公共牌的小對子，決定你還能贏過哪些牌。')},
      {title:'河牌再配一次，誰能換掉公共牌上的那一對？',paragraphs:[
        '轉 J☘️，大盲 A♠️6☘️ 有超過 99% 過牌。77 對上它，兩張 7 可以做葫蘆，兩張 J 和兩張 8 能平手。44 張河牌全部發一次，平手算半份，只能拿四份。換成 99，輸給三張 A，兩張 8 平手，其餘 39 張都贏。',
        '為什麼來 J 沒有平分？公共牌是 JJJ88，99 可以把那對 8 換成 9。就算大盲拿 8♠️5☘️，轉牌已經有葫蘆 888JJ，99 還是有四張牌能反超。兩張 J 能做出 JJJ99，兩張 9 能做出 999JJ。',
        '換成 77，河牌補到 7 做出的 777JJ 還是輸給 888JJ，只剩兩張 J 能分池。再讓大盲拿 K☘️J♠️，他有 99% 過牌，兩手口袋對卻都沒機會贏。別因為大盲連過兩次就排除他拿 J 的可能。',
      ],chart:chart('轉 J☘️，BTN 對這兩手能拿到 44 份裡的幾份？',()=>['As6c','8s5c'].flatMap(v=>
        ['7s7d','9s9c'].map(c=>[boardText(c)+' 對 '+boardText(v),rivers(freeJack,c,v)])),
        '對 A6，77 主要希望它現在棄牌。對 85，99 至少還有四張活牌。兩手都剩兩張能補到自己口袋對的點數，最後的輸贏卻差很多。',null,'份'),
        riverStudy:{board:nodes[freeJack].board,seats:['BTN','BB'],hands:[['7s7d','9s9c'],['As6c','8s5c','KcJs']],initial:'Jd'}},
      {title:'同一批 A high 和 K high，一手想打掉，一手想留下',paragraphs:[
        '把大盲的 A high 和 K high 挑出來。這裡只算沒拿 J、8 或口袋對，用 A 或 K 當踢腳的組合。扣掉 BTN 自己的底牌，再按每手走到這裡的權重加總。你拿 77 或 99，這批牌都約占大盲的三分之一。',
        '底牌沒有擋掉太多目標，差別在於讓對手免費看完河牌，自己能分多少。77 只拿得到約一成二，99 卻拿得到接近九成。若你拿 77 打，能讓 K🔷4☘️ 放棄就很划算。若拿 99 打，對方願意花小錢抓你，反而是好事。',
        '拿 1.9bb 來看，大盲跟完若不再下注，需要分回兩成。A♠️6☘️ 對 77 綽綽有餘，對 99 卻不到一成。他看不到你的底牌，兩手用同一個尺寸就把這道選擇題留給了他。',
      ],chart:chart('轉 J☘️，先看大盲有多少 A、K 踢腳，再看 BTN 對它們的權益',()=>[
        ...['7s7d','9s9c'].map(c=>[boardText(c)+' 對手占比',remaining(freeJack,c,highCard)]),
        ...['7s7d','9s9c'].map(c=>[boardText(c)+' 權益',remaining(freeJack,c,highCard,'equity')]),
      ],'兩手碰上高踢腳的機率相近，下注的目的卻相反。這裡只驗算對手有什麼牌，沒有假定他拿 K high 就一定棄牌。')},
      {title:'77 反而比 99 常打，實戰怕選錯哪個？',paragraphs:[
        'J☘️ 上 77 約四分之三下注，99 約六成。單看 1.9bb 這個價格，兩手分別用了約 40% 和 31%。但和過牌比，打這一注的 EV 只多 0.011bb 和 0.002bb，細微的分頻差可能受求解收斂影響。',
        '換 A❤️，情況反過來。77 還有兩成左右下注，99 卻全過。拿 99 再打 1.9bb 比過牌少約 0.29bb。大盲原本的 A high 現在已經領先你，想繼續跟更弱的 K high 收費，還得冒著撞上帶 A 的兩對、帶 J 的兩對和同花的風險。',
      ],chart:chart('BTN 面對過牌，換一張轉牌後各自打多少？',()=>[freeJack,freeAce].flatMap(id=>
        ['7s7d','9s9c'].map(c=>[boardText(c)+' 轉 '+boardText(nodes[id].board.slice(-2)),bet(id,c)])),
        '想少犯一次有代價的錯，先避免把 J☘️ 上的 99 原封不動搬到 A❤️。至於 J☘️ 上 77 偶爾多過一次，損失很小。','raise')},
      {title:'把 77 換成 55，再拿另一塊翻牌驗一次',paragraphs:[
        '5♠️5☘️ 在 J❤️8❤️8🔷 和 Q❤️Q🔷6❤️ 都有一部分 check back。轉 J☘️ 或 6🔷，它都比公共牌的小對子低，只能拿 5 當踢腳。轉 A❤️，兩手都還能用口袋 5，對過牌範圍的權益也都回到接近一半。',
        '但拿回一對，沒有保證兩局的打法就一樣。轉 A❤️，在 QQ6 上，這組 55 只打約 25%，在 J88 上卻打約 68%。翻牌原本願意過哪些牌、大盲在這一張會先打掉哪些牌，都還得回到各自的範圍去看。',
      ],chart:chart('都走雙過，5♠️5☘️ 對大盲再過牌的權益',()=>[
        ['QQ6 轉 6🔷',equity(queens.btn[2],'5s5c')],['QQ6 轉 A❤️',equity(queens.btn[3],'5s5c')],
        ['J88 轉 J☘️',equity(freeJack,'5s5c')],['J88 轉 A❤️',equity(freeAce,'5s5c')],
      ],'能移到下一手牌的是分辨口袋對還剩多少攤牌價值的方法。想決定打幾成，還要重新找這手牌能打掉哪些牌、能向誰收費。')},
      {title:'大盲拿 A6 多跟一次，誰比較開心？',paragraphs:[
        '回到轉 J☘️，BTN 在 5.7bb 裡打 1.9bb。固定大盲拿 A♠️6☘️，假設他從棄牌改成跟注，河牌雙方都過。原本能拿走的 5.7bb，現在要先從 9.5bb 裡分一份，再扣掉自己的 1.9bb。',
        '77 只能拿 44 份裡的四份，扣完還倒貼約 1.04bb。99 能拿四十份，扣完約賺 6.74bb。和大盲直接棄牌相比，前者少賺 6.74bb，後者多賺 1.04bb。',
        '下次遇到特別愛用 A high 抓詐的對手，這兩手就得往不同方向調。先減少拿 77 打掉 A 高的嘗試，99 則可以保留這筆薄價值。',
      ],chart:chart('只看 A♠️6☘️ 改跟的這一次，BTN 收益改變多少？',()=>byHand(['7s7d','9s9c'],c=>{
        const {board,pot}=nodes[freeJack],size=1.9;
        return round(showdownRates(board,c,['As6c'])[0]*(pot+2*size)-size-pot);
      }),'只算這一手跟棄改變的代價。大盲另外那些 J、8 和可能的加注都還沒進來，不能當成整體下注的 EV。',null,'bb')},
    ],
    rule:'桌上有兩對，先把自己的口袋對和公共牌的小對子比大小。再挑一手對方常過牌的高牌，看你更希望它棄牌還是跟進來。',
    transfer:'如果翻牌當時你打了 1.15bb，大盲跟，轉 A❤️ 又過給你。這組 77 還有一半的攤牌權益嗎？',
    resolution:'只剩約 21%。這次大盲先跟過翻牌，許多本來輸給 77 的 K high、Q high 已經不在，留下的 A high 又剛中對。手裡的 77 還在用，對手的牌卻換了一批。',
  },
];
