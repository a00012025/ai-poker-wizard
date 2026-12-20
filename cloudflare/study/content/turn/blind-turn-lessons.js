import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

const ace='c30-SB-Ad6s2h';
const quarter=ace+'-B-C-9c-X',half=ace+'-vs-R4-C-9c-X',free=ace+'-X-X-9c-X';
const low='c30-SB-7d6c5c';
const checked=low+'-X-X-9c',called=low+'-X-vs-R4-C-9c';
const three='c30-BB3-7d6c5c';
const dry='c30-BB3-Ad6s2h-B-C-9c',wet=three+'-B-C-9c',quiet=three+'-X-X-9c';
const tens=['Td8h','Td8c','Tc8d'];

const round=(x,d=3)=>+x.toFixed(d);
const pct=(x,d=1)=>round(100*x,d);
const hands=(id,seat)=>jointDeal(id).find(p=>p.pos===seat).rows;
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const twoClubs=({combo})=>combo[1]==='c'&&combo[3]==='c';
const action=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[action(id,code)]);
const cards=(combos,read)=>combos.map(c=>[boardText(c),read(c)]);
function overCheck(id,c,code){
  const {ev}=suitDecision(id,c);
  return round(ev[action(id,code)]-ev[action(id,'X')]);
}

// With K♠9♥ fixed, only the small blind's reach belongs in the denominator.
const vsKing=id=>legalReplies('Ks9h',hands(id,'SB'));
function pairShares(id,label){
  const rows=vsKing(id);
  let ahead=0,worsePair=0;
  for(const {key:[a,b],reach} of rows){
    if(a===b){
      if('AKQJT962'.includes(a))ahead+=reach;
      else worsePair+=reach;
    }else if(a==='A'||'962'.includes(a)&&'962'.includes(b))ahead+=reach;
    else if(a+b!=='K9'&&('962'.includes(a)||'962'.includes(b)))worsePair+=reach;
  }
  return [[label+' 弱一對',pct(worsePair/mass(rows),2)],[label+' 贏 K9',pct(ahead/mass(rows),2)]];
}

function tenEight(id,label){
  const rows=hands(id,'BB').filter(r=>r.key.startsWith('T8'));
  return [[label+' 順子',round(mass(rows.filter(r=>!twoClubs(r))),4)],
    [label+' 同花',round(mass(rows.filter(twoClubs)),4)]];
}

function flushes(id,label){
  const rows=hands(id,'BB').filter(twoClubs);
  return [['8☘️','Td8c'],['T☘️','Tc8d']].map(([card,c])=>[label+' 持 '+card,round(mass(legalReplies(c,rows)))]);
}

// No responses to this turn shove are in the snapshot. Benchmark one
// counterfactual: BTN calls every combination already in the turn range.
function allCall(){
  const {pot,seats}=planReplay(nodes[wet]).steps.at(-1);
  const left=seats.find(s=>s.name==='BB').behind,final=pot+2*left;
  const range=hands(wet,'BB');
  return cards(['JsJh','JsJc','AsAc'],c=>{
    const {combo,ev}=suitDecision(wet,c);
    const {equity}=range.find(r=>r.combo===combo);
    return round(ev[action(wet,'RAI')]-(equity*final-left));
  });
}

function shovedPairs(){
  const index=action(wet,'RAI');
  return ['AA','KK','JJ'].map(hand=>[hand,round(suitDecisions(wet,hand)
    .reduce((s,r)=>s+r.reach*r.freq[index],0))]);
}

export const blindTurnLessons=[
  {
    id:'blind-turn-king-nine',title:'翻牌多付 2bb，轉牌的 K9 怎麼從幾乎全過變成幾乎全打？',
    tags:['ChipEV','30bb','轉牌','盲注戰','SB','BB','薄價值','K9o'],
    nodeIds:[quarter,half,free,ace],spectrum:quarter,focus:'K9o',
    intro:'30bb，SB 開到 3.5bb，BB 拿 K♠️9❤️ 跟注。翻牌 A🔷6♠️2❤️，底池 8bb。小盲打 2bb 或 4bb，大盲都願意跟。轉牌同樣發 9☘️，小盲都過牌。',
    question:'現在想拿第二對收一注，為什麼要先回頭看翻牌打了多少？',
    feedback:'K9 能贏單對 6、單對 2 和踢腳比較小的一對 9。小盲手上這幾類牌有多少，得先看他拿哪些牌打第一槍，再看其中哪些會停下來。',
    sections:[
      {title:'固定大盲的花色，只換翻牌的行動',followCombo:'Ks9h',paragraphs:[
        '先把兩個底池分開。翻牌跟 2bb，轉牌底池 12bb，兩家各剩 24.5bb。跟 4bb，底池變成 16bb，各剩 22.5bb。小盲都把決定交給大盲，現在過牌就能看河牌。',
        '假設接下來都過牌，K♠️9❤️ 對小盲過牌範圍的權益分別是 76.5% 和 79.9%。平均都能分到超過四分之三的底池。兩邊的打法會很接近嗎？'
      ],chart:chart('轉牌小盲過牌後，K♠️9❤️ 也過牌的比例',()=>[
        ['翻牌跟 2bb',rate(quarter,'Ks9h','X')],['翻牌跟 4bb',rate(half,'Ks9h','X')],
        ['翻牌雙過',rate(free,'Ks9h','X')]],
        '前兩條差了九十多個百分點。翻牌雙過的數字落在中間，但小盲在這張翻牌只有約 0.32% 過牌，這條線只拿來對照。','call')},
      {title:'小盲拿 KK 停手，哪一邊比較常遇到？',paragraphs:[
        '從小盲的角度看，KK 在翻牌還能向一對 6 收錢，遇到 A 已經落後。到了轉牌，就算讓 KQ 免費看河牌，出 Q 也只是讓對手多一對，還是贏不了 KK。換成 TT，河牌來 K 或 Q 就麻煩了。',
        '翻牌打 2bb 被跟之後，小盲拿 TT 幾乎每次都再打，KK 卻有約八成四過牌。翻牌打 4bb 被跟，KK 更是幾乎全過。照這樣看，大盲跟了 4bb，現在是不是更容易碰到 KK？',
        '還要往前算一街。小盲的六組 KK，翻牌約有 4.19 組打 2bb，只有 0.80 組打 4bb。各自乘上轉牌過牌的比例，再逐一扣掉和 K♠️9❤️ 撞牌的組合。'
      ],chart:chart('小盲過牌後，大盲拿 K♠️9❤️ 還會遇到幾組強牌？',()=>
        [['KK',r=>r.key==='KK'],['暗三條',r=>['AA','99','66','22'].includes(r.key)]].flatMap(([label,keep])=>
          [quarter,half].map((id,i)=>[label+' · '+(i?'4':'2')+'bb',round(mass(vsKing(id).filter(keep)))])),
        '跟 2bb 那條線，光 KK 就還有 1.77 組。跟 4bb 只剩 0.38 組。即使第二次幾乎全過，也補不回翻牌已經走去別條線的牌。',null,' 組',2)},
      {title:'把原本就贏的空氣先放到一邊',paragraphs:[
        '大盲拿 K9，對手是 QJ，過牌常常也能贏。假設打半池能把 QJ 趕走，就不用冒河牌來 Q 或 J 被反超的風險。若對手是 88，願意多付半池，這一注又多了一筆價值。',
        '先把小盲的過牌範圍分成四類。贏 K9 的有所有帶 A 的牌、TT 到 KK、兩對和暗三條。輸 K9 的一對包含比較小的 9、單對 6、單對 2 和 88 以下沒中暗三條的口袋對。剩下的是平手的 K9 和沒對的牌。',
        '分母要用各自過牌後、扣掉 K♠️ 和 9❤️ 的全部組合。翻牌跟 2bb 那邊約有 68.08 組，跟 4bb 那邊約 57.13 組。把每一類的組合數除回去，才看得出大盲每次面對過牌時，哪些牌比較常出現。'
      ],chart:chart('已知大盲拿 K♠️9❤️，小盲過牌後有多少較弱的一對？',()=>
        [...pairShares(quarter,'2bb'),...pairShares(half,'4bb')],
        '跟 4bb 後，較弱的一對超過三分之一，贏 K9 的牌只占約七分之一。這是下注前可能付錢的對象，還要看價格能留下其中幾手。',null,'%',2)},
      {title:'從很少打到經常打，漏打一次會少賺多少？',paragraphs:[
        '回到大盲。翻牌跟了 4bb，K♠️9❤️ 在轉牌最常打 8bb。要衡量漏掉這一注的代價，可以把下注的 EV 減掉同一局過牌的 EV。另一條線也打半池，下注額就改成 6bb。',
        '再換一手踢腳很小的頂對 A❤️3♠️。現在對手拿 KK 也落後了，剛才讓 K9 頭痛的那批高口袋對，有機會變成願意付錢的牌。'
      ],chart:chart('大盲打半池，和過牌差多少 EV？',()=>['Ks9h','Ah3s'].flatMap(c=>[
        [boardText(c)+' · 2bb',overCheck(quarter,c,'R6')],[boardText(c)+' · 4bb',overCheck(half,c,'R8')]]),
        'K9 翻牌跟 2bb，轉牌打半池會少賺約 0.15bb。跟 4bb 後，過牌反而略高 0.004bb，這種小差距可能來自求解收斂誤差。先分清哪邊打錯比較貴。',null,'bb')},
    ],
    rule:'想拿第二對打薄價值，先估對手過牌裡比自己差的一對有多少，再看他願意拿哪些牌付這個價錢。遇到很少用 6x 或小口袋對抓詐唬的對手，過牌看河牌更值得考慮。',
    transfer:'如果對手連 88 都會跟半池，還需要管翻牌的尺寸嗎？',
    resolution:'要。扣掉大盲兩張底牌，小盲在兩條線留下的 77 和 88 合計約 1.29 組和 2.74 組。先假設這兩手每次都付錢，能收到幾次也不同。再換成只跟小注、碰到半池就蓋的對手，打半池的吸引力就小了。'
  },
  {
    id:'blind-turn-ten-eight',title:'同樣是 T 高順，梅花拿在 8 還是 T，差在哪裡？',
    tags:['ChipEV','30bb','轉牌','盲注戰','SB','BB','順子','同花','阻擋效應','T8o'],
    nodeIds:[called,checked,low+'-X',low+'-X-vs-R4',called+'-X'],spectrum:called,focus:'T8o',
    intro:'30bb，SB 開到 3.5bb，BB 跟。翻牌 7🔷6☘️5☘️，小盲過牌，大盲打 4bb，小盲跟。轉牌發 9☘️，底池 16bb，兩家都剩 22.5bb。小盲拿 T8，剛好做成這張牌面最大的順子。',
    question:'拿 T☘️8🔷 還有機會在河牌做成更大的同花，為什麼反而是 T🔷8☘️ 常常自己先打？',
    feedback:'先把兩手牌放回翻牌那一刻。大盲拿兩張梅花願意打半池的牌裡，究竟有幾手帶著 8☘️，幾手帶著 T☘️？',
    sections:[
      {title:'先看拿到這一組怎麼打，再看它多久才出現一次',followCombo:'Td8c',paragraphs:[
        '公牌有 5、6、7、9。拿一張 8 就能排出 5 到 9。再多一張 T，順子就能往上接成 6 到 T。把 8❤️ 換成 8☘️，現在的順子一樣大，下注的選擇差很多。',
        '圖中只看小盲主動打 8bb。翻牌是大盲下注，轉牌小盲可以先過，也可以不等大盲再打，自己先收半池。'
      ],chart:chart('翻牌過牌跟注後，轉牌小盲主動打半池的比例',()=>cards(tens,c=>rate(called,c,'R8')),
        'T🔷8☘️ 幾乎全打，整類 T8o 卻只有約 5% 打這麼大。翻牌面對 4bb，這一組已經有近七成直接推，平跟到轉牌只剩約 0.12 組。全部 T8o 還有約 3.52 組。','raise')},
      {title:'換到大盲，哪幾組 T8 也走了這條線？',paragraphs:[
        '翻牌拿 T❤️8❤️，來 4 或 9 都成順。換 T☘️8☘️，又多了同花聽牌。大盲拿前者有八成跟著過，拿後者卻有九成打 4bb。轉牌發 9☘️，兩手都湊得出順子，後者實際比牌會用同花。',
        '暫時不指定小盲的底牌。大盲每一組 T8，先乘上翻前跟注的比例，再乘上翻牌過牌或打 4bb 的比例。把只有順子的組合加總，再另外算已經成花的部分。'
      ],chart:chart('發出 9☘️ 後，大盲的 T8 留下多少組？',()=>[...tenEight(checked,'雙過'),...tenEight(called,'打 4bb')],
        '翻牌打半池的大盲，還有四種 T8 只做成順子，加起來卻不到 0.004 組。每一種都低於逐手明細的 0.005 組門檻。完整範圍仍要計入這四種牌。',null,' 組')},
      {title:'翻牌雙過和打半池，哪一張梅花擋得多？',paragraphs:[
        '接著把大盲所有兩張梅花的牌都找出來，包含同花順。假設小盲拿 T🔷8❤️，沒拿走任何梅花，翻牌雙過的大盲有約 17.04 組成花，打過半池的大盲有約 14.33 組。',
        '把小盲換成 T🔷8☘️，從兩邊各扣掉所有帶 8☘️ 的同花。再換 T☘️8🔷，改扣帶 T☘️ 的同花。兩手都讓大盲拿不到 T☘️8☘️，真正拉開差距的是另外那些組合。',
        '例如 8☘️7☘️。大盲翻牌有頂對、兩頭順和同花聽牌，98.7% 打 4bb，一次也沒跟著過。轉牌這手是 5 到 9 的同花順。翻牌雙過那邊本來就沒有它，拿走 8☘️ 自然省不下這一組。'
      ],chart:chart('扣掉小盲的 T8 後，大盲還剩幾組同花以上？',()=>
        [...flushes(checked,'雙過'),...flushes(called,'跟注')],
        '翻牌雙過，拿走 T☘️ 讓對手少掉更多同花。翻牌跟了 4bb，改成拿走 8☘️ 更有用。比較同一條線的兩根柱子就好，兩條線的大盲範圍大小不同。',null,' 組')},
      {title:'多擋幾組同花，對半池這個尺寸有什麼影響？',paragraphs:[
        '翻牌跟過 4bb，轉牌小盲拿 T🔷8☘️，大盲還有約 26.53 組 9 高順，只有約 9.50 組同花以上。換成 T🔷8❤️，前一項降到 23.66 組，後一項卻升到 14.33 組。這兩項都已經扣掉小盲的底牌。',
        '如果大盲願意拿小順子跟注，小盲有更多收錢的對象，也比較少撞到比自己大的牌。河牌還有一個差別，桌上如果再來 7☘️，拿 8☘️ 的這一手能做成同花順，連原本領先的 A 高同花也會輸。'
      ],chart:chart('翻牌跟了 4bb，轉牌小盲打 8bb 比過牌多賺多少？',()=>cards(tens,c=>overCheck(called,c,'R8')),
        'T🔷8☘️ 打半池多賺約 0.08bb，沒梅花的 T🔷8❤️ 則少賺約 0.15bb。T☘️8🔷 兩個動作很接近。如果對手連小順子都常蓋給半池，能收錢的牌就要再往下修。',null,'bb')},
      {title:'如果先過牌，大盲拿小順子會自己打嗎？',paragraphs:[
        '小盲過牌後，大盲最常選的下注是 4bb，剛好四分之一池。大盲拿 8♠️7♠️ 或 A☘️8♠️ 都是 9 高順。小盲拿 J🔷8❤️，現在就跟你平手。換成 T🔷8❤️，卻已經做成更大的順子。',
        '只看小盲拿 J🔷8❤️。大盲拿 8♠️7♠️，河牌出 T 就輸給 J 高順，剩下四十張都平分。換成 A☘️8♠️，九張梅花都能獨贏，連原本會輸的 T☘️ 也能反超。A☘️ 還擋住了小盲的 A 高同花。',
        '再比圖中的兩手沒梅花的牌。大盲拿 A♠️8🔷，小盲的過牌範圍還有約 3.42 組單對 7。換成 8♠️7♠️，只剩約 1.83 組。如果小盲肯用一對 7 接小注，自己拿掉一張 7，就少了一批能收錢的牌。'
      ],chart:chart('小盲轉牌過牌，大盲打 4bb 的比例',()=>cards(['8c7c','8s7s','As8d','Ac8s'],c=>rate(called+'-X',c,'R4')),
        '8♠️7♠️ 很少打，A♠️8🔷 卻打了約四分之三。兩手都沒梅花，光看能否補花還解釋不完。第一列是同花順，小盲若確定拿著 8☘️，這一列就要先刪掉。','raise')},
    ],
    rule:'要靠阻擋牌決定主動下注，先找出對手在哪一街把那些組合分走了，再看自己擋掉的是會付錢的小順子，還是會讓自己賠一大注的同花。',
    transfer:'翻牌改成雙過，T🔷8☘️ 轉牌也要主動打半池嗎？',
    resolution:'底池只有 8bb，半池是 4bb。這一組打 4bb 的比例降到 8.6%，過牌有 51.7%。半池比過牌少約 0.012bb。對手的同花組成和底池大小都改變了，不能把全部差異歸給一張梅花。'
  },
  {
    id:'blind-turn-jacks',title:'3bet 底池，J♠️J☘️ 只有 48% 權益，怎麼還願意推？',
    tags:['ChipEV','30bb','轉牌','3bet','BB','BTN','超對','全下','JJ'],
    nodeIds:[wet,dry,wet+'-X',quiet+'-X'],spectrum:wet,focus:'JJ',
    intro:'30bb，BTN 開到 2.1bb，BB 3bet 到 8.2bb，BTN 跟注。翻牌 7🔷6☘️5☘️，底池 17.9bb。大盲打 4.5bb 被跟，轉牌發 9☘️。大盲拿 J♠️J☘️ 有 99.5% 直接推，換成 A♠️A☘️ 卻一次都沒推。',
    question:'同樣拿一張大梅花，A♠️A☘️ 留了籌碼打河牌，為什麼 J♠️J☘️ 就把 17.3bb 放完了？',
    feedback:'先看過牌會留下什麼機會，再看全下會趕走哪些牌。最容易弄混的地方，是把「推比過牌好」解讀成「希望對方多蓋一點」。',
    sections:[
      {title:'固定底池和下注額，讓 JJ 在兩張牌面各打一次',followCombo:'JsJc',paragraphs:[
        '把翻牌換成 A🔷6♠️2❤️，一樣打 4.5bb 被跟，轉牌一樣發 9☘️。這時 J♠️J☘️ 有約 54% 攤牌權益。回到 7🔷6☘️5☘️，JJ 雖然高過桌上每個點數，對手的跟注範圍卻把這手的權益壓到 47.7%。',
        '兩邊底池都是 26.9bb，推 17.3bb 大約是六成四池。把過牌當成起點，看看放完籌碼能多拿到多少。圖裡第一列是 A 高面，後面三列都回到 765。'
      ],chart:chart('大盲全下比過牌多賺多少 EV？',()=>[
        ['A 高 · J♠️J☘️',overCheck(dry,'JsJc','RAI')],
        ...cards(['JsJc','JsJh','AsAc'],c=>overCheck(wet,c,'RAI'))],
        '同一手 JJ，權益較高時推了少賺，較低時推了反而多賺。還要跟其他尺寸比，765 這邊 J♠️J☘️ 推比打 6.7bb 多約 0.085bb，J♠️J❤️ 則是打 6.7bb 略高約 0.01bb。',null,'bb')},
      {title:'先數 J☘️ 擋掉哪些牌，別忘了沒擋掉的部分',paragraphs:[
        'BTN 翻牌平跟 4.5bb 之後，還有 K☘️J☘️、Q☘️J☘️ 和 J☘️T☘️。這三組加起來接近 2.92 組，轉牌全都成花。大盲拿走 J☘️，三組一起消失。若河牌再來一張梅花，JJ 還有機會反超原本領先的順子。',
        '換成 A♠️A☘️，剛才三組同花都還在，但 A☘️8☘️ 和 A☘️7☘️ 等牌不見了。把和大盲撞牌的組合全扣掉，只用剩下的 BTN 跟注範圍當分母。',
        '例如 BTN 拿 Q♠️Q❤️。大盲拿 A♠️A☘️，河牌來 Q☘️，雖然對手中暗三條，大盲卻成了同花。只剩 Q🔷 能讓對手獨贏。大盲如果過牌，BTN 這組 QQ 還有七成四會自己打 2.7bb。保留這一注的機會，代價其實很小。'
      ],chart:chart('已知大盲底牌，BTN 到轉牌有多少同花以上？',()=>cards(['JsJh','JsJc','AsAh','AsAc'],c=>{
        const rows=legalReplies(c,hands(wet,'BTN'));
        return pct(mass(rows.filter(twoClubs))/mass(rows),2);
      }),'帶梅花的 JJ 和 AA 看到的同花比例都約 7.5%。可是面對 J♠️J☘️，BTN 還有約 18.7% 是 QQ、KK 或 AA。換成 A♠️A☘️，對手的 QQ 和 KK 都成了可能付錢的牌。')},
      {title:'假設 BTN 一手都不蓋，JJ 會更喜歡嗎？',paragraphs:[
        '做個極端的試算。翻牌照原本方式打，轉牌只改一件事，大盲推的時候，BTN 拿每一手牌都跟。這樣就能直接用大盲對整個範圍的權益來算，因為跟注不會再篩掉任何牌。',
        '兩家放完共有 26.9＋17.3 × 2＝61.5bb。J♠️J☘️ 用完整權益算，平均拿回約 29.34bb，扣掉現在要放的 17.3bb，淨值約 12.04bb。原解推的 EV 是 11.17bb，過牌約 10.92bb。',
        '如果 BTN 把原本會蓋的牌全部改成跟注，這組 JJ 合計還能多賺約 0.87bb。圖上用原解推的 EV 減掉「對手全跟」的試算值，正數代表對手有棄牌對大盲有利，負數則相反。'
      ],chart:chart('大盲同樣推，原解比假設 BTN 全跟多賺多少？',allCall,
        '只把 J☘️ 換成 J❤️，差額就從負轉正。沒有梅花時，讓一部分帶梅花的高牌放棄河牌可能更划算。差額只能告訴我們合計的效果，無法倒推出 BTN 會蓋哪一手。',null,'bb',2)},
      {title:'換到 BTN，真的會一直遇到 JJ 嗎？',paragraphs:[
        '如果你是 BTN，拿一對 9 面對全下，先看這筆價格。補 17.3bb 爭 61.5bb，打平約需 28.1% 權益。這是跟注者對上全下範圍的門檻，前面那個 47.7% 是大盲對上你還沒決定跟棄的整段範圍，兩個分母不同。',
        '回頭整理大盲拿來推的超對。AA、KK、JJ 都有六種花色，但 JJ 翻前和翻牌走到這裡，加起來只剩約 0.37 組。把每一種花色的到達權重乘上它的全下比例，才是你可能遇到的數量。'
      ],chart:chart('大盲推 17.3bb 的超對，還沒扣掉 BTN 底牌',shovedPairs,
        'JJ 來了常推，推進去的 KK 卻是 JJ 的五倍多。再看 AA，帶 A☘️ 的三種都沒推，沒帶梅花的三種都常推。這張圖只列三手超對，還不能拿來判斷一對 9 該不該接。','jam',' 組')},
      {title:'大盲過牌，輪到 BTN 拿一對 9 自己推呢？',paragraphs:[
        '大盲過牌後，BTN 拿 K♠️9♠️ 有 63.4% 推，拿 J❤️9❤️ 更有八成多推。這是另一個決策。現在 BTN 自己下注有機會直接收下底池，遇到全下要跟注時則一定得攤牌。',
        '再把翻牌改成兩家都過，轉牌同樣發 9☘️，大盲再過。現在底池只有 17.9bb，BTN 有 21.8bb，推要超過滿池。K♠️9♠️ 的攤牌權益從 57.5% 變成 58.8%，看起來差不多，付出的價格卻完全不同。'
      ],chart:chart('大盲轉牌過牌，BTN 自己全下比過牌多賺多少？',()=>['Ks9s','Jh9h'].flatMap(c=>[
        [boardText(c)+' · 跟注',overCheck(wet+'-X',c,'RAI')],[boardText(c)+' · 雙過',overCheck(quiet+'-X',c,'RAI')]]),
        '翻牌跟注後，兩手推和過都只差約 0.03bb。翻牌雙過再推，兩手都少賺超過 0.6bb。底池大小和大盲留下的牌一起改變，想沿用全下策略前得把兩項都核對。',null,'bb')},
    ],
    rule:'考慮把超對直接推完，先跟過牌和小注比，再想哪些牌蓋了你會開心，哪些牌蓋了反而收不到錢。拿著能補大同花的超對，讓對手留下來看河牌的代價可能小得多。',
    transfer:'如果對手拿某一手牌跟全下，對上你的實際底牌只有 20% 權益，你希望他跟還是蓋？',
    resolution:'希望他跟。以這個 26.9bb 底池計算，他補 17.3bb 卻只能分到 61.5 × 20%＝12.3bb，跟注比棄牌少 5bb。這是兩手牌都已知的比較，實戰做跟注決定時仍要對整個全下範圍估權益。'
  }
];
