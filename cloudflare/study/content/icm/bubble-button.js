import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {gap} from '../../frequency.js';
import {openFolds} from '../../preflop-joint.js';
import {chart} from '../../lesson-chart.js';
import {comboWeight,rate} from '../../third-weights.js';
import {combos,ev,premium,versus} from '../final/seat-evidence.js';

const old='ai20-BTN',now='t11618-BTN',oldChip='as20-BTN',chip='f7965-BTN';
const bb='bub-11618-BTN-BB-R2',call='bub-11618-BTN-BB-R12',oldCall='ai20-BB-jam';
const tags=['ICM','泡沫前','15.2%','BTN','BB','非對稱碼量','12bb','開池'];
const pressurePreset={id:'t11618',hero:5,villain:7,pressureMetric:'rp'};
const twoHands=(list,read)=>list.flatMap(([label,key])=>['K5s','K6s'].map(h=>[h+' · '+label,read(h,key)]));
const over=(hands,read)=>hands.map(h=>[h,read(h)]);
const sb='br-t11618-BTN-R2',smallNear='br-t11618-BTN-R11.9',smallPush='br-t11618-BTN-R12';
const steal=(cards,small,big)=>+(100*openFolds(cards,[small,big])[1]).toFixed(2);

function types(){
  const {rows}=actionOverlap(nodes[old],nodes[now],'open');
  return [['Kxo',/^K.o$/],['Kxs',/^K.s$/],['口袋對',/^..$/]].flatMap(([label,pattern])=>{
    const selected=rows.filter(r=>pattern.test(r.hand));
    const count=key=>+selected.reduce((v,row)=>v+row[key],0).toFixed(2);
    return [[label+' · BB 4bb',count('before')],[label+' · BB 16bb',count('after')]];
  });
}

const swap={
  id:'bubble-button-swap',title:'BTN 12bb，大盲跟注的機會少了一半，怎麼反而不能推 98s？',
  tags:[...tags,'Chip EV','98s','K9o','open jam','風險溢價'],
  focus:'98s',holding:'9s8s',nodeIds:[old,now,oldCall,call,oldChip,chip],
  focusByNode:{[oldCall]:'A5o',[call]:'A5o'},pressurePreset,
  intro:'千人賽剩 152 人。前面都棄牌，你在 BTN 拿 9♠️8♠️，有 12bb。小盲有 14bb，大盲只剩 4bb。這桌的 98s 每次都推。換到另一桌，CO 和大盲對調碼量，UTG 和 HJ 的 50bb 和 24bb 也交換了。輪到你時前面一樣都棄牌。',
  question:'你還是 12bb，小盲也還是 14bb。假如小盲棄牌，大盲面對你的全下，整體只會跟注約一成。你還會推 98s 嗎？',
  feedback:'98s 連開到 2bb 都不會，直接棄牌。先從大盲少跟的那幾手牌看起，會發現這次即使被跟注的機會變少，打輸一次的影響卻大得多。',
  transfer:'換桌以後手上還有 12bb，能不能先拿上一桌的開池表，再把 22 和幾手同花連張拿掉？',
  resolution:'兩桌光是不同花的 K 就差了六十多組。除了先找最小的口袋對，也要找 KTo 往下還有多少不同花的 K 能進池。這幾格對整體開池率的影響更大。',
  rule:'BTN 剩 12bb，先看兩個盲位各自能讓你輸多少。兩家都能淘汰你，和只有小盲能淘汰你，連同一個全下尺寸會面對的牌都不一樣。',
  sections:[
    {title:'如果小盲棄牌，大盲要再放多少？',paragraphs:[
      '先看第一桌。你推 12bb，小盲棄牌，大盲只需要再補 3bb。你多推的 8bb 會退回來，兩家各出 4bb，另外有小盲的 0.5bb 和全桌合計 1bb 的 ante，底池是 9.5bb。大盲拿 A5o、KQo、55 都跟。',
      '第二桌大盲有 16bb，同樣面對你推 12bb，這次要再補 11bb，爭取 25.5bb。剛才三手牌都棄牌。大盲輸了還有 4bb，照理說比較不怕你，怎麼反而跟得少？',
      '把價格算出來就清楚了。第一桌補 3bb 只需要約 32% 的勝率就能打平籌碼，第二桌補 11bb 卻需要約 43%。而且第二桌 BTN 會推的牌也換了。只看誰能淘汰誰，還解釋不了大盲的跟注範圍。'
    ],chart:chart('小盲棄牌以後，大盲有多常跟 BTN 的全下？',()=>[
      ['BB 4bb · 全部',rate(oldCall,'C')],['BB 16bb · 全部',rate(call,'C')],
      ...['A5o','55'].flatMap(h=>[[h+' · 4bb',rate(oldCall,'C',h)],[h+' · 16bb',rate(call,'C',h)]])],
      '兩桌都只看大盲面對 BTN 直接推 12bb 的決策。32% 和 43% 只計入底池賠率，獎金壓力還沒算進去。','call')},
    {title:'輪到你拿 98s，打輸一次還剩幾個大盲？',paragraphs:[
      '假設兩桌都拿 98s 推，只有大盲跟。第一桌最多輸 4bb，還有 8bb 可以打。第二桌可能輸完 12bb，直接出局。',
      '第一桌大盲會跟的 55，到了第二桌會棄牌。你的 98s 對 55 約有 51% 勝率。第二桌大盲還會拿 66 到 99 跟。一旦碰到 TT，你的 9 和 8 都比對方小，勝率只剩約 18%。',
      '對照兩桌的風險溢價，BTN 對小盲都在 16% 左右，對大盲卻從約 '+premium(11600,5,7)+'% 升到 '+premium(11618,5,7)+'%。下方的風險溢價表從第二桌看起。這一桌就算小盲棄牌，大盲還是能淘汰你。'
    ],chart:chart('拿 98s 對大盲的跟注範圍，單挑勝率還剩多少？',()=>[
      ['大盲有 4bb',versus(oldCall,'98s','C','eq')],['大盲有 16bb',versus(call,'98s','C','eq')]],
      '移除 98s 後，按大盲各組牌的跟注頻率估算。這裡先不計前面各家棄牌的影響，也不含小盲進池的情況。')},
    {title:'如果把獎金拿掉，98s 在哪一桌比較想全下？',paragraphs:[
      '看到這裡很容易得出一個結論，說大盲有 16bb 就不該拿 98s 推。現在把兩桌各自換成 Chip EV，看看這手牌。',
      '泡沫前的解裡，第一桌拿 98s 推比棄牌多約 0.052 的獎金 EV。第二桌推比棄牌少約 0.064，連開到 2bb 也少約 0.013。',
      '換成 Chip EV，大盲有 4bb 時，98s 從每次全下變成每次開到 2bb。大盲有 16bb 時，98s 從每次棄牌變成每次全下。兩邊剛好往相反的方向調整。',
      '回到 4bb 那桌，大盲對 BTN 的風險溢價約 '+premium(11600,7,5)+'%。到了泡沫前，即使只要補 3bb，大盲輸了就出局，很多原本會跟的牌都得放棄。換到 16bb 那桌，最怕打輸的人變成你。'
    ],chart:chart('固定 98s，BTN 有多常直接推 12bb？',()=>[
      ['BB 4bb · Chip EV',rate(oldChip,'RAI','98s')],['BB 4bb · 泡沫前',rate(old,'R12','98s')],
      ['BB 16bb · Chip EV',rate(chip,'RAI','98s')],['BB 16bb · 泡沫前',rate(now,'R12','98s')]],
      '每桌各自固定籌碼分布，比較 Chip EV 與 ICM。第二桌泡沫前另有加到 11.9bb 的選項，98s 也沒有採用。','jam')},
    {title:'看完整張表，兩桌有哪些牌剛好反過來？',openingOverlap:{from:old,to:now,hand:'98s'},paragraphs:[
      '把兩張泡沫前的開池表疊在一起。第一桌 BTN 約開 45%，第二桌約開 27%。先把開到 2bb、加到 11.9bb 和直接全下都算進來，暫時不管尺寸。',
      '第二桌只要有開的牌，第一桌都至少開得一樣多。兩桌重疊約 362 組，第一桌額外多開約 232 組。也就是說，這兩桌找不到一手到了第二桌反而更常進池的牌。',
      '這個規律不能照搬到 Chip EV。譬如 87s，大盲有 4bb 的 Chip EV 解全部棄牌，大盲有 16bb 時卻幾乎每次全下。兩桌除了開頭提到的四席碼量有變，別桌短碼的分布也不同。不能把兩張表的差異全歸因於大盲變深。'
    ]},
    {title:'要少開兩百多組，先從哪裡找？',paragraphs:[
      '不少人會先找最小的口袋對。第一桌 BTN 拿 22 每次都推，第二桌拿 22 幾乎每次都棄牌，33 還是每次進池。這一排總共只少了不到六組。',
      '再看 K9o 往下。第一桌 K9o 到 K5o 幾乎每次都進池，K4o 還會開六成多。第二桌 K9o 只開約三分之一，K8o 以下全部棄牌。連 K4o 也算進來，就少了約 64 組。',
      '如果你要在換桌後快速調整，先找這幾手不同花的 K，再看同花 K 從哪裡開始。第二桌這一排有個很有趣的例外，K7s 和 K5s 大部分都開，中間的 K6s 卻幾乎不開。'
    ],chart:chart('不同花 K、同花 K 和口袋對各有多少組會進池？',types,
      '同花 K 和不同花 K 都從 KQ 往下數，AK 算在 Ax。混合打法按各自的進池頻率折算。',null,combos)},
  ],
};

const five={
  id:'bubble-button-five',title:'K7s 開、K5s 也開，怎麼剛好跳過 K6s？',
  tags:[...tags,'K5s','K6s','K7s','阻擋效應','3bet','混合策略'],
  nodeIds:[now,bb,old,chip,sb],focus:'K5s',holding:'Ks5s',focusByNode:{[bb]:'Q5o'},pressurePreset,
  intro:'千人賽剩 152 人。4bb 的 CO 棄牌，你在 BTN 剩 12bb，小盲 14bb、大盲 16bb。你拿 K♠️5♠️ 開到 2bb，小盲棄牌。假設大盲正好拿 Q❤️5🔷。先想一下，對方會怎麼做？',
  question:'如果 BTN 的 K 和 BB 的 Q 都不動，把兩家的 5 都換成 6，哪一家的策略變化比較大？',
  feedback:'只比較這兩個尺寸，BTN 開到 2bb 的頻率前後相差約 88%，大盲加到 4.5bb 也相差約 78%。兩家都很少拿那張 6 加注，這兩件事有沒有關係？',
  transfer:'同樣是 BTN 12bb，換到大盲只有 4bb 的那桌，K6s 也要棄牌嗎？',
  resolution:'那一桌 BTN 拿 K5s 和 K6s 都幾乎每次推 12bb。就算 BTN 改開到 2bb，大盲也只有 4bb，根本加不到 4.5bb。要沿用一個阻擋效應的判斷，先確認你想擋的那個行動還在，而且對手仍然會用那些牌做這個動作。',
  rule:'看到範圍中間少了一格，先比較這幾手牌做同一個動作的 EV，再去看對手怎麼防守。差距很小，就把整段都當成邊界。最值得記住的是遇到哪種對手要調整。',
  sections:[
    {title:'先固定 BTN 開到 2bb',paragraphs:[
      '從 K8s 一路往下看。K8s 和 K7s 幾乎每次都開到 2bb。到了 K6s，只開約 1%。再弱一點的 K5s 卻開了將近九成，K4s 又幾乎都棄牌。',
      '先確認一件事，K6s 有沒有跑去全下？這五手牌在這桌都沒有加到 11.9bb，也沒有直接推。少掉的那些次數真的全都改成棄牌。',
      '如果你在大盲拿的是會跟注的牌，BTN 拿 K6s 有比較不利嗎？先從這裡檢查。'
    ],chart:chart('BTN 有多常開到 2bb？',()=>over(['K8s','K7s','K6s','K5s','K4s'],h=>rate(now,'R2',h)),
      'K5s 比 K6s 更常開池，頻率相差約 88%。先保留這個觀察，接下來分別看勝率、對手的行動和 EV。','raise')},
    {title:'如果都能看到河牌，哪一手比較好？',paragraphs:[
      '先讓小盲棄牌。假設大盲平跟，翻牌 K❤️8🔷2☘️。K6s 和 K5s 都中頂對，K6s 有踢腳優勢。算完整個平跟範圍，K6s 的單挑勝率也確實高一點。',
      '換成大盲推到 12bb，K6s 如果跟注，對這段範圍的勝率也比 K5s 高。所以「K5s 被跟注時勝率比較高」在這裡就說不通。',
      '不過 BTN 開到 2bb，有時候連翻牌都看不到。大盲再加注，你可能直接棄牌，剛才算的勝率就沒有機會實現。'
    ],chart:chart('固定大盲的行動，BTN 各有多少單挑勝率？',()=>twoHands([['平跟','C'],['推到 12bb','R12']],(h,k)=>versus(bb,h,k,'eq')),
      '按大盲各組牌採用該行動的頻率加權，暫不考慮前面棄牌的資訊。平跟這組假設一路看到河牌，沒有估算翻後權益實現。')},
    {title:'把自己的兩張牌從牌堆裡拿掉，再看大盲的行動',paragraphs:[
      '你拿 K♠️5♠️，大盲就拿不到 5♠️。換成 K♠️6♠️，牌堆裡多了一張 5，少了一張 6。這次先不問誰比較容易贏，改算兩種情況下，大盲還有多少牌會再加注。',
      '你拿 K5s 時，估計大盲棄牌的機會比你拿 K6s 多約 0.56%。大盲加到 4.5bb 和直接推的機會也各少了一點。',
      '這個差異很小，卻給了我們一個可以往下查的方向。究竟是哪些牌，讓大盲拿到 5 的時候比拿到 6 更常再加注？'
    ],chart:chart('扣除 BTN 的手牌後，大盲各有多常做這個動作？',()=>twoHands([['棄牌','F'],['加到 4.5bb','R4.5'],['全下','R12']],(h,k)=>versus(bb,h,k,'share')),
      '只比較大盲。已知小盲棄牌，使用大盲在這條行動線的策略，先不調整小盲可能棄掉哪些實際底牌。',['fold','fold','raise','raise','jam','jam'])},
    {title:'大盲拿 Q5o，跟拿 Q6o 差在哪？',paragraphs:[
      '你拿 K♠️5♠️，擋掉了三組 Q5o。這桌大盲拿 Q5o 約 78% 會加到 4.5bb，三組乘上 78%，相當於少碰到約 2.35 組再加注。你拿 K♠️6♠️ 則擋掉三組 Q6o，偏偏大盲拿 Q6o 幾乎都棄牌。',
      '換成 54o 和 64o 也有類似的差別。可是換到 A5o 和 A6o，剛好反過來。大盲拿 A6o 常常加到 4.5bb，A5o 卻只會平跟或推。這部分是 K6s 擋得比較好。',
      '所以看到一手 Q5o 還不能下結論。所有會加到 4.5bb 的牌一起算，K5s 比 K6s 大約少碰到 3.73 組。這能解釋大盲為什麼比較少再加注，還不能說這就是 BTN 選 K5s 的全部原因。'
    ],chart:chart('小盲棄牌，大盲拿這些牌有多常 3bet 到 4.5bb？',()=>over(['Q5o','Q6o','54o','64o','A5o','A6o'],h=>rate(bb,'R4.5',h)),
      '只算加到 4.5bb，直接推的部分另外算。擋到一手會棄牌的 Q6o，對偷盲反而不利。','raise')},
    {title:'頻率差了快九成，實戰要照著跳過 K6s 嗎？',paragraphs:[
      'K5s 開到 2bb 比棄牌只多約 0.001 的獎金 EV，K6s 則少約 0.002。這兩手在開池表上看起來完全不同，決策卻都離無差異很近。連 K7s 開到 2bb 也只多約 0.0025。',
      '大盲可能拿哪些牌 3bet，只是開池 EV 的一部分。還有小盲的回應、被跟注後的翻後打法，以及這麼小的差距可能受到的收斂誤差。這張表不足以證明 K5s 永遠應該排在 K6s 前面。',
      '如果你遇到的大盲連 Q5o、54o 都棄牌，拿 5 擋掉這幾手再加注的好處就消失了。假如他沒有改拿其他牌多防守，小盲的打法也沒變，你就會更容易偷到盲注。這時候值得重新考慮的是整段 Kxs 能多開幾手，沒有必要特別去記中間少了哪一格。'
    ],chart:chart('開到 2bb 比直接棄牌多多少獎金 EV？',()=>over(['K5s','K6s','K7s'],h=>gap(now,h,'R2','F')),
      '只有同一桌、同一個決策的 EV 能直接放在這裡比較。K5s 和 K6s 相差約 0.0036。',null,ev)},
    {title:'最後把小盲也算進來，差了幾次偷盲？',paragraphs:[
      '剛才的 40.14% 和 39.58%，看的是大盲面對你開到 2bb 會棄掉哪些牌。你在 BTN 真正想知道的是，拿這手牌開池，兩個盲位都棄牌的機會有多少？',
      '假設小盲拿 Q❤️5🔷 棄牌。那一局大盲就不可能再拿到 Q❤️ 或 5🔷。把小盲每一種會棄牌的組合都算一遍，再看剩下的牌能讓大盲棄牌幾次。',
      '你拿 K♠️5♠️，兩家都棄牌的機會約 32.88%。換成 K♠️6♠️，約 32.36%。每開兩百次，前者大約多偷到一次盲注。兩手開池頻率差了快九成，偷盲成功的機會可沒有差那麼多。',
      '換回大盲只剩 4bb 的那桌，BTN 拿 K5s、K6s 都有超過 99% 直接推 12bb。就算 BTN 開到 2bb，這次 BB 最多也只能推到 4bb。要沿用上一桌的阻擋效應，先確認對手還能不能用原來的 4.5bb 再加注。'
    ],chart:chart('BTN 開到 2bb，兩個盲位都棄牌的機會',()=>[
      ['K♠️5♠️',steal('Ks5s',sb,bb)],['K♠️6♠️',steal('Ks6s',sb,bb)]],
      '固定 BTN 底牌，排除兩盲拿到同一張牌的情況。這個估計還沒納入前五家可能棄掉哪些牌。','fold')},
  ],
};

const almost='bub-11618-BTN-BB-R11p9',lastCall='br-t11618-BTN-R11p9-F-R12';
const near='R11.9',push='R12';
function selected(code,replace){
  const n=nodes[now],i=n.actions.findIndex(a=>a.code===code);
  let mass=0,change=0;
  for(const [h,row] of Object.entries(n.hands)){
    const weight=comboWeight(h,row,i);
    if(!weight)continue;
    mass+=weight;
    if(replace)change+=weight*gap(now,h,replace,code);
  }
  return replace?+(change/mass).toFixed(5):+mass.toFixed(2);
}

const tenth={
  id:'bubble-button-tenth',title:'12bb 加到 11.9bb，最後的 0.1bb 要不要留？',
  tags:[...tags,'AJo','JTs','KQs','A8s','簡化策略','open jam'],
  nodeIds:[now,almost,call,smallNear,smallPush,lastCall],focus:'AJo',holding:'AsJd',focusByNode:{[almost]:'A8s',[call]:'A8s'},pressurePreset,
  intro:'千人賽剩 152 人。你在 BTN 有 12bb，小盲 14bb、大盲 16bb。前面都棄牌，你拿 A♠️J🔷。這桌的 AJo 從來不開到 2bb，卻有兩種加注尺寸。',
  question:'一種是推 12bb，另一種是加到 11.9bb。實戰中有必要特別留下最後 0.1bb 嗎？',
  feedback:'先看這兩種打法各拿哪些牌。再換到大盲，看看你留 0.1bb 以後，他多了一個什麼選項。最後回來比 EV，才知道實戰簡化時，要保留的差別在哪裡。',
  transfer:'下一次看到一手牌會用兩種加注尺寸，是不是都可以直接選比較大的？',
  resolution:'這桌 AA 開到 2bb，和直接推 12bb 就差了約 0.53 的獎金 EV。先看兩個尺寸有沒有讓對方多跟很多弱牌，或讓對方能再加注。這些決策一旦變了，差距就可能很大。',
  rule:'想簡化一個尺寸，先列出會用到它的牌，逐手比較改用另一個尺寸的 EV。再換到對手的位置，看哪些回應會消失。兩邊都看過，再決定要省掉哪一個選項。',
  sections:[
    {title:'哪些牌會留下最後 0.1bb？',paragraphs:[
      '先拿 AJo。約 42.5% 加到 11.9bb，另外約 57.5% 直接全下。換成 TT，比較偏好一次推完。換成 JTs，留 0.1bb 的次數反而多一點。',
      '如果只有很強的牌才會留 0.1bb，你可以把它想成希望對手把最後一點籌碼也放進來。可是 JTs 也用，33 也用，反倒是 AA、KK 這兩手全部開到 2bb。',
      '所以我們先別替每一個比例找理由。把兩個接近全下的尺寸各自攤開，看看能不能找到一手只用其中一種尺寸的牌。'
    ],chart:chart('輪到 BTN 開池，哪些牌會留 0.1bb？',()=>['AJo','TT','JTs'].flatMap(h=>[
      [h+' · 11.9bb',rate(now,near,h)],[h+' · 全下',rate(now,push,h)]]),
      '這三手在這桌都不開到 2bb，也不棄牌。紅色是加到 11.9bb，紫色才是直接全下。',['raise','jam','raise','jam','raise','jam'])},
    {title:'兩邊各有 43 種起手牌，竟然一手都沒換',paragraphs:[
      '把有用到這個尺寸的格子圈起來，哪怕只有很低的頻率也算。加到 11.9bb 有 43 格，直接全下也有 43 格，兩邊的清單完全相同。',
      '可是同樣有 AJo，十二組裡只有 5.1 組會加到 11.9bb，另外 6.9 組會推。TT 總共六組，加到 11.9bb 的部分就只剩約 1.21 組。',
      '所以看到 11.9bb 和看到 12bb，你需要考慮的起手牌種類相同，碰到每一種牌的機會卻不一樣。換到大盲的角度，這會影響你願意拿什麼牌跟。'
    ],chart:chart('把混合頻率算進去，各有幾組？',()=>[
      ['加到 11.9bb',selected(near)],['推 12bb',selected(push)]],
      '每一種牌按這個尺寸實際分到的組數加總。加到 11.9bb 和推 12bb 分別約占全部起手牌的 7% 和 10%。',['raise','jam'],combos)},
    {title:'你留 0.1bb，大盲就多了一種打法',paragraphs:[
      '假設小盲棄牌。面對你推 12bb，大盲只剩跟注或棄牌。你改成加到 11.9bb，大盲可以再跟 10.9bb，底池是 25.3bb，你還有 0.1bb 可以帶到翻後。大盲也可以直接推。這時候換你決定要補最後 0.1bb，還是棄牌。',
      '底池裡已經有 25.4bb，補 0.1bb 就能爭 25.5bb。只看籌碼，打平需要約 0.39% 勝率。不過棄牌還有 0.1bb，打輸就出局，泡沫前還得看獎金 EV。這次 AJo 跟注比棄牌多約 6.75，BTN 整體的跟注率是 100%。',
      '這時候只看跟注率，會以為大盲差很多。面對 11.9bb 只跟約 0.45%，面對全下卻跟超過 10%。少掉的那些跟注跑去哪裡了？',
      '把大盲推回來的部分也算進去，面對 11.9bb 時他總共會防守約 10.33%。你直接推，他會防守約 10.44%。只看小盲已經棄牌的情況，大盲的棄牌率只差約 0.11%。'
    ],chart:chart('BTN 加注、小盲棄牌，大盲分別怎麼做？',()=>[
      ['11.9bb · 棄牌',rate(almost,'F')],['11.9bb · 跟注',rate(almost,'C')],['11.9bb · 推回來',rate(almost,push)],
      ['12bb · 棄牌',rate(call,'F')],['12bb · 跟注',rate(call,'C')]],
      '大盲有 16bb。畫面按有效碼量列到 12bb，多出的 4bb 不會進底池。只看他跟注的比例，會漏掉大部分的防守。',['fold','call','jam','fold','call'])},
    {title:'如果整體只差這麼少，每手牌也都一樣嗎？',paragraphs:[
      '找一手大盲的 A8s。你加到 11.9bb，他跟注或推回來合計約 41%。換成直接推，他卻有約 61% 會跟。換成 KQs，反而是對 11.9bb 防守得更多。',
      '把大盲的 KQs 扣掉，再拿 BTN 用兩個尺寸的範圍各算一次。對 11.9bb 這一組，KQs 估計有約 51.2% 勝率，對直接推的那組約 49.9%。即使兩個清單一樣，範圍的比重也確實有影響。',
      'A8s 卻不能照這個方向解釋。對 11.9bb 這段範圍的估計勝率約 50.12%，對全下約 49.46%。前者勝率略高，反而少防守了約 19.6%。面對全下，跟注比棄牌少約 0.011 的獎金 EV。邊界牌的混合比例可能受收斂誤差影響，不能倒過來替這兩成的差距編一個原因。'
    ],chart:chart('大盲拿到這手牌，有多常繼續？',()=>['A8s','KQs'].flatMap(h=>[
      [h+' · 面對 11.9bb',+(100-rate(almost,'F',h)).toFixed(2)],[h+' · 面對 12bb',rate(call,'C',h)]]),
      '防守包含跟注與再加注。正文的勝率按 BTN 各手牌用該尺寸的組數加權，不計其他人可能棄掉的牌。')},
    {title:'回到 BTN，只留一個大尺寸會怎樣？',paragraphs:[
      '回到開頭的 AJo。直接推和加到 11.9bb 的獎金 EV 只差約 0.0005。你改成只開到 2bb，和全下的差距就拉到約 0.061。',
      '再看原本比較常加到 11.9bb 的 JTs。改成直接推，EV 也只差約 0.0026。改成開到 2bb，和全下卻差了約 0.040。',
      '剛才的 43 種牌逐手比較，兩個大尺寸差最多的是 K9s，還是不到 0.003。這才是這桌有理由把兩者放在一起記的地方。'
    ],chart:chart('直接全下比加到 11.9bb 多多少獎金 EV？',()=>over(['AJo','TT','JTs','K9s'],h=>gap(now,h,push,near)),
      '同一手牌在同一個決策改用另一種尺寸。差距很小，不能據此認定直接全下必然比較好。',null,ev)},
    {title:'那開到 2bb 的部分也一起推，會不會更好記？',paragraphs:[
      '現在把原本加到 11.9bb 的約 92 組全部拿出來。按每一手實際分到的組數加權，如果一律改成直接推，每次平均只差約 0.002。這裡的正負號很容易受微小誤差影響。',
      '換個方式，保留兩個大尺寸，把原本開到 2bb 的約 134 組都改成直接推，這次平均會少約 0.047。AA 和 KK 希望留住對方會跟 2bb 或再加注的牌，K5s 則可以先用 2bb 偷盲，遇到反擊還有機會棄牌。一起推，兩邊的好處都沒了。',
      '如果今天只能記兩種開池尺寸，這桌可以先抓開到 2bb 和直接全下。這個試算固定了對手原本的打法。真的把整段牌改掉，對手也能調整，所以這張圖只能幫你排練習的優先順序。',
      'AA 開到 2bb，比直接推 12bb 多約 0.53 GTOW EV。把 11.9bb 和 12bb 合在一起記，跟把原本會開到 2bb 的牌也全部改成全下，簡化的代價差很多。'
    ],chart:chart('固定對手的回應，改尺寸後每次平均多多少獎金 EV？',()=>[
      ['11.9bb 改全下',selected(near,push)],['11.9bb 改 2bb',selected(near,'R2')],['2bb 改全下',selected('R2',push)]],
      '前兩列以原本會加到 11.9bb 的組合為分母。第三列只算原本開到 2bb 的組合。這裡沒有重新求解對手的最佳回應。',null,ev)},
    {title:'如果只想多偷幾次盲注，0.1bb 有差嗎？',paragraphs:[
      '回到一開始的 A♠️J🔷。剛才比較大盲的時候，我們先假設小盲棄牌。現在從 BTN 的角度想，假如兩個尺寸讓小盲有很不一樣的回應，光看大盲就可能算錯。',
      '把兩盲都算進來，留 0.1bb 和直接推，估計分別有 85.74% 和 85.72% 的機會直接拿到底池。至少對這一手 AJo，沒有必要為了偷盲，把兩個尺寸分開記。'
    ],chart:chart('固定 A♠️J🔷，兩個盲位都棄牌的機會',()=>[
      ['加到 11.9bb',steal('AsJd',smallNear,almost)],['推 12bb',steal('AsJd',smallPush,call)]],
      '移除 BTN 的兩張牌後，依序發牌給小盲與大盲，分別套用面對這個尺寸的棄牌率。未計入前五家棄牌的資訊。','fold')},
  ],
};

export const bubbleButton=[swap,five,tenth];
