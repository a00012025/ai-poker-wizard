import nodes from '../../data.js';
import {gap,handEV} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';
import {pairedMass} from './paired-ranges.js';

const button=['as30-BTN','od-9765-CO-BTN','od-10246-CO-BTN','od-11623-CO-BTN','ai30-BTN'];
const vsCO=['as30-SB','cold-9765-CO-SB','od-10246-CO-SB','cold-11623-CO-SB','ai30-SB'];
const vsBTN=['cold-8011-BTN-SB','sqi25a-BTN-SB','od-10246-BTN-SB','cold-11623-BTN-SB','cold-11617-BTN-SB'];
const coReply='cold-11617-cold-CO';
const coVsSmallBlind='cold-9765-CO-back';
const buttonReply='cold-11617-BTN-back';
const squeeze='sqi25a-BTN-SB-BB';
const equalButton=['od-9648-CO-BTN','od-10237-CO-BTN'];
const aceReplies=['fu-9648-cold-CO','fu-9765-cold-CO'];
const equalSmall=['cold-7979-CO-SB','cold-9648-CO-SB'];
const coJams=[7979,8011,9648,9765].map(t=>'cold-'+t+'-CO-jam-back');
const equalLate=['cold-11594-BTN-SB','cold-11564-BTN-SB'];
const buttonTables=[11594,11623,11564,11617];
const buttonJams=buttonTables.map(t=>'cold-'+t+'-BTN-jam-back');
const buttonRaises=buttonTables.map(t=>'cold-'+t+'-BTN-back');
const blindBefore=id=>id.replace(/-back$/,'-BB');
const replies=ids=>ids.flatMap(id=>[blindBefore(id),id]);
const examples=(ids,bb,opener)=>Object.fromEntries(ids.flatMap(id=>[[blindBefore(id),bb],[id,opener]]));
const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const ev=' GTOW EV';
const round=x=>+x.toFixed(2);
const startAtQuarter=([chip,quarter,...rest])=>[quarter,chip,...rest];
const across=(ids,value)=>ids.map((id,i)=>[stages[i],value(id)]);
const byHand=(hands,value)=>hands.map(hand=>[hand,value(hand)]);
const raise=id=>nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R')).code;
const group=(id,hero,action)=>opposition(nodes[id],hero).find(g=>g.code===action);
const percent=x=>round(100*x);

function compareStacks(first,second,ids,read){
  return ids.map((id,i)=>[(i<2?first:second)+(i%2?' 非對稱碼量':' 對稱碼量'),read(id)]);
}

// The opener's own reach already includes the initial 2bb open. Only the
// final action is conditional on BB folding. No folded cards are inferred.
function twoFolds(id,hole){
  const opener=nodes[id],bb=nodes[opener.parent];
  const reach=n=>h=>n.hands[h]?.reach??0;
  const folded=n=>{
    const i=n.actions.findIndex(a=>a.code==='F');
    return h=>n.hands[h]?comboWeight(h,n.hands[h],i):0;
  };
  const all=pairedMass(hole,reach(bb),reach(opener));
  const first=pairedMass(hole,folded(bb),reach(opener));
  const both=pairedMass(hole,folded(bb),folded(opener));
  return {bb:percent(first/all),after:percent(both/first),both:percent(both/all)};
}

function combinations(ids,hands,action){
  return across(ids,id=>{
    const n=nodes[id],index=n.actions.findIndex(a=>a.code===action(id));
    return round(hands.reduce((sum,h)=>sum+comboWeight(h,n.hands[h],index),0));
  });
}

export const approachNearLate=[
  {
    id:'approach-near-late-button',title:'BTN 拿 JTs 跟了 2bb，還有幾關要過？',
    tags:['翻前','ICM','泡沫','非對稱碼量','BTN','CO','平跟','擠壓','JTs'],
    focus:'JTs',approachStudy:'approach/near/BTN-CO/250/JTs/call/chip',
    pressurePreset:{track:'near',remaining:250,hero:5,villain:4},
    nodeIds:[...startAtQuarter(button),'t10246-BB-CO','ai30-SB-sq','cold-11617-sq-BTN',coReply,...equalButton],
    replayFrom:button[2],
    holding:'JsTs',
    intro:'千人賽剩 180 人。CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 J♠️T♠️。兩張連在一起，又有位置，感覺怎麼樣都可以跟一下。這手在解裡卻棄牌了九成六。換到大盲，CO 一樣開，BTN 和 SB 都棄牌，同樣一手牌幾乎每次都推。',
    question:'既然在翻後最有利的位置，為什麼反而容易連翻牌都看不到？',
    feedback:'坐在 BTN，得先看到翻牌，才有最後行動的好處。現在還有 36bb 的小盲和 34bb 的大盲，兩家都能讓你出局。可以從平跟後拿到什麼、還可能失去什麼，一步一步算。',
    sections:[
      {title:'先固定 2bb 開池和 6bb 的非全下 3bet',paragraphs:[
        '只算籌碼的 Chip EV 解裡，BTN 拿 JTs 推到 32bb 的比例有 95%。如果兩個盲位都棄牌，只有 CO 跟注，超過他籌碼的 8bb 會退回來。如果小盲跟注全下，BTN 的 32bb 就全在底池裡，輸給他會出局。',
        '換成剩 250 人的獎金解。同樣可以加到 6bb，JTs 幾乎都改成平跟。這樣保留位置，碰到後面兩家加注時，還能再決定要不要跟。',
        '從剩 180 人起，非全下 3bet 都改成 4.5bb。JTs 卻沒有跟著改用這個尺寸。剩 160 人、152 人，平跟又漸漸多了起來。光看非全下 3bet 便宜了多少，看不出這四組牌會走哪條路。'
      ],chart:chart('CO 開 2bb，BTN 拿 JTs 先平跟的比例',()=>across(button,id=>rate(id,'C','JTs')),
        '第一列少跟是因為大多直接推。第三列同樣少跟，卻是因為大多放棄。切到全下或棄牌，兩種少跟才分得開。','call')},
      {title:'一次幾乎都跟，一次幾乎都棄牌，差多少 EV？',paragraphs:[
        '在 BTN 棄牌，這一輪沒有再花籌碼。把蓋牌的 EV 當成零，先看平跟 2bb 有沒有賺。剩 250 人，跟注只比棄牌高一點。到剩 180 人，差額換了方向，依然很小。',
        '同樣是剩 180 人，改坐大盲。小盲和 BTN 都棄牌了，只要補 1bb 就能看完翻牌，推也只要跟 CO 對賭 24bb。這時跟注本身有利可圖，推又多 0.01415 個獎金解 EV 單位，最後有 99.98% 選擇推。',
        '回到 BTN，這次全下的 EV 比棄牌低了 0.80636。若把大盲那手的打法照搬過來，付出的代價遠大於在跟注和棄牌之間選錯。兩個位置同時換了碼量、價格和後面的人數，不能把全部差異歸給位置。'
      ],chart:chart('獎金解裡，BTN 拿 JTs 平跟的 EV 比棄牌高多少？',()=>button.slice(1).map((id,i)=>
        [stages[i+1],gap(id,'JTs','C','F')]),
        '每列都在當下比較。剩 160 人跟得比 180 人多，帳面差額反而更低。接近零的混合可能受求解收斂誤差影響。',null,ev)},
      {title:'小盲看到 BTN 跟注，還怕遇到多少大對子？',paragraphs:[
        '先不看 BTN 手裡是哪兩張牌，站在小盲的位置想。CO 開、BTN 跟，池裡有 6.5bb。小盲再加注，兩家如果都不想繼續，連 BTN 剛付的 2bb 都會一起讓出來。',
        '但 BTN 拿 AA 也能先跟，等你把底池造大才還手。Chip EV 裡，光 AA 就有六組乘上 87.47%，大約 5.25 組先跟。把 KK 和 QQ 也算進來，藏在平跟裡的大對子不少。',
        '到剩 152 人，KK、QQ 都先加，AA 留在跟注裡的量只夠湊出約 0.03 組。這時小盲拿 KQo 有八成多加到 7bb。BTN 還是有強牌能繼續，卻很少能靠這三手大對子等人加。'
      ],chart:chart('BTN 平跟的牌裡，AA、KK、QQ 合計幾組？',()=>combinations(button,['AA','KK','QQ'],()=>'C'),
        '圖上算的是先跟進來的組數。要估算對手平跟以後有多常拿到大對子，還得除以當時所有平跟的組數。','call',' 組',2)},
      {title:'已經投入 2bb，輪回來跟注還要補 5bb',paragraphs:[
        '剩 152 人，讓小盲真的加一次。CO 開，BTN 跟，SB 加到 7bb，BB 和 CO 都棄牌。輪回來時池裡有 13bb。再跟 5bb，底池才會到 18bb，翻後依然有 25bb 要打。',
        '四組 JTs 乘上第一步的跟注率，大約 1.26 組留在這條線上。現在全部放棄。剛才付的 2bb 已經入池了，眼前要比較的是再花 5bb，或是把身後的 30bb 留下來。',
        '把手牌換成 AJs，面對 7bb 還有約四成會跟。小盲會用 ATo、QTo 加注，AJs 領先這兩手。JTs 遇到它們，即使翻牌 T high、兩家都中了頂對，還是輸在踢腳。'
      ],chart:chart('SB 擠到 7bb，BB、CO 蓋牌後，BTN 的棄牌率',()=>
        byHand(['JTs','KQs','AJs','99'],h=>rate('cold-11617-sq-BTN','F',h)),
        '同樣先跟進來，KQs 碰到擠壓時比 99 更常繼續。每列只看該手已經平跟的部分，沒有把最初加注的組合再算回來。','fold','%',2)},
      {title:'同樣怕被擠，QTs 怎麼自己先加了？',paragraphs:[
        '剩 152 人，QTs 有約 84% 先加到 4.5bb，JTs 則完全沒加。假設兩個盲位這次都棄牌，回頭看 CO。AQo 遇到這個尺寸全部直接推，AJo 卻約 96% 都棄牌。手上拿 Q 會減少三組 AQo，拿 J 會減少三組 AJo。兩手都擋到大牌，擋掉的行動很不一樣。',
        '把 CO 開池後每種回應的組數扣掉撞牌的部分，分別除以還能拿到的開池總量。BTN 拿 QTs 時，CO 的估計棄牌率比拿 JTs 時高約 1.3%。盲位也能再加，這一段只能解釋其中一個好處。'
      ],chart:chart('BTN 加到 4.5bb，兩盲蓋牌後，估計 CO 的回應',()=>['F','R24'].flatMap(code=>
        ['JTs','QTs'].map(h=>[h+(code==='F'?' · 蓋':' · 推'),percent(group(coReply,h,code).share)])),
        'JTs 這列是假設也加到 4.5bb，套用 CO 原有策略試算。只扣自己的兩張牌，沒有猜前面棄牌的牌。',['fold','fold','jam','jam'])},
      {title:'同樣從剩 25% 到 18%，另一桌的 JTs 卻越跟越多',paragraphs:[
        '把這一桌先放旁邊，換成八家各有 30bb。CO 仍然開到 2bb，你在 BTN 的跟注成本完全一樣。剩 250 人，JTs 約四成跟。到了剩 180 人，反而跟到七成多。',
        '先查這 2bb 代表什麼牌。對稱碼量桌的 CO 開到 2bb 的比例從 34.13% 變成 35.09%。原本那桌的 CO 只有 24bb，後面三家都能讓他出局，他的開池從 31.41% 收到 26.79%。這一次，你跟注去打的範圍變窄了。'
      ],chart:chart('CO 開到 2bb，BTN 拿 JTs 平跟的比例',()=>
        compareStacks('25%','18%',[equalButton[0],button[1],equalButton[1],button[2]],id=>rate(id,'C','JTs')),
        '剩 180 人，對稱碼量桌平跟的 EV 比棄牌高 0.00038，原本那桌平跟少了 0.00018。實戰不必把七成跟和幾乎全部棄牌當成兩道硬分界。換桌先看 CO 能開多少，再看後面兩家有多常擠壓。','call')},
    ],
    rule:'在 BTN 想平跟一手邊緣牌，先看遇到擠壓時還願意花多少。再看先加注擋掉的是對方想推的牌，還是你本來希望他棄掉的牌。',
    transfer:'如果後面兩個盲位都很少擠壓，JTs 可以多跟一點嗎？',
    resolution:'少了一條花了 2bb 又被迫棄牌的路，平跟就有改善的空間。假如兩盲改成很常跟進來，也得一起估算多人池裡一對 T 能拿到多少價值。',
  },
  {
    id:'approach-near-late-kicker',title:'CO 開池後，BTN 的非全下 3bet 該用 A5o 還是 A6o？',
    tags:['翻前','ICM','BTN','CO','非對稱碼量','3bet','阻擋','A6o','A5o'],
    focus:'A6o',approachStudy:'approach/near/BTN-CO/250/A6o/raise/chip',
    pressurePreset:{track:'near',remaining:250,hero:5,villain:4},
    nodeIds:[...startAtQuarter(button),'i25a-CO','t10246-CO','t11617-CO','cold-11617-cold-SB','cold-11617-cold-BB',coReply,
      equalButton[0],...aceReplies],
    focusByNode:{[aceReplies[0]]:'66',[aceReplies[1]]:'66'},
    intro:'CO 24bb 開到 2bb，BTN 有 32bb，後面的小盲 36bb、大盲 34bb。想找一手有 A 的牌做非全下 3bet，很多人會先挑 A5o。兩張底牌都能用來湊 A 到 5 的順子，總比拿 A6o 好吧？',
    question:'千人賽剩 250 人，兩手都能加到 6bb。為什麼 BTN 拿 A6o 有十組多會 3bet，A5o 卻只有兩組？',
    feedback:'一般會希望拿一張 A 擋住 AA 和 AK。現在兩手都做得到，這個解釋分不出高下。可以再看另一張牌拿掉什麼。還有，拿這手去加，會不會放棄一個原本很賺的平跟？',
    sections:[
      {title:'先看這手 A 有沒有平跟的價值',paragraphs:[
        '只算籌碼時，這桌的 A6o 在 BTN 全部棄牌。到了剩 250 人，同樣可以加到 6bb，卻變成大約九成加。剩下那一成呢？還是棄牌。平跟 2bb 的 EV 比直接棄牌低 0.11634 個獎金解單位，直接推 32bb 更差。',
        '拿 A♠️6🔷，對手用 AT、AJ 開，翻牌來 A、8、3，兩家都中頂對。你雖然有位置，想靠頂對讓較差的 A 跟注，碰上這兩手卻是自己輸在踢腳。若有些比你大的 A 遇到非全下 3bet 會放棄，這手加注就有額外的好處。',
        '若把手牌換成 A♠️5♠️，平跟的代價就不一樣了。翻牌來 K♠️4♠️3❤️，除了有最大同花聽牌，還可以等一張 2 做順子。剩 250 人，A5s 接近九成都跟。這是拿它去做非全下 3bet 會放棄的另一種打法。',
        '把 A6o 換成 A6s，剩 152 人時平跟的損失從約 0.076 降到 0.009 GTOW EV，仍然不如棄牌。加到 4.5bb 卻比棄牌多約 0.014，所以 A6s 每次都 3bet。同花潛力對加注被跟後的翻牌也有幫助。'
      ],chart:chart('BTN 拿 A6o，選非全下 3bet 的比例',()=>across(button,id=>rate(id,raise(id),'A6o')),
        '前兩列同樣加到 6bb。從剩 18% 起改成 4.5bb，A6o 反而一度很少用。加注變便宜，沒有保證哪一手就加得更多。','raise')},
      {title:'把同花拿掉，兩手的次序還會再換',paragraphs:[
        '剩 250 人，A5o 有十二組，乘上 17.68% 只加了 2.12 組。A6o 同樣有十二組，卻加了 10.70 組。到剩 180 人，A5o 加了 6.57 組，A6o 剩不到一組。這次完全倒過來。',
        'CO 用 2bb 開的範圍也從 31% 左右收到 27%。BTN 的非全下 3bet 總量反而從約 11% 增加到 13%。所以解裡少掉的 A6o，不能用一句「愈近錢圈愈緊」解釋完。',
        '再看中間的牌。剩 250 人，88 幾乎都加到 6bb。到 180 人，88 一次都不加，99 卻有九成多加到 4.5bb。範圍裡可以同時少掉一手中對，多放幾組弱 A。'
      ],chart:chart('同一桌改拿 A5o，BTN 選非全下 3bet 的比例',()=>across(button,id=>rate(id,raise(id),'A5o')),
        '同樣加到 4.5bb 的後三列，A5o 先增加又減少。它能做 A 到 5 的順子這個優點一直都在，解釋不了這段起伏。','raise','%',2)},
      {title:'加注率差了 80%，選錯代價有多大？',paragraphs:[
        '只看 A6o。剩 250 人，跟注和全下都明顯不如棄牌，加到 6bb 卻比棄牌多 0.00028。剩 180 人，加到 4.5bb 的 EV 略低於棄牌，兩個選項仍然非常接近。',
        '實戰比較該避免的錯誤，是發現某個階段很少加，就把它改成跟注。你省下了加注的錢，也失去當場收池的機會。光是剩 180 人這一桌，A6o 跟注的 EV 比棄牌低 0.09168，比偶爾多加一次的代價大得多。'
      ],chart:chart('各自對上 2bb，A6o 非全下 3bet 的 EV 減去蓋牌 EV',()=>button.slice(1).map((id,i)=>
        [stages[i+1],gap(id,'A6o',raise(id),'F')]),
        '剩 160 人顯示零，是解裡保留的精度看不出差別。這麼小的差額也可能有收斂誤差，不能拿來訂一條精確的踢腳下限。',null,ev)},
      {title:'用 CO 真正會推回來的 66 和 55，算一次阻擋',paragraphs:[
        '來到剩 152 人。BTN 加到 4.5bb，兩盲都棄牌，CO 拿 66 會跟約 36%、推約 42%，其他放棄。六組 66 原本全開，大約 2.51 組會推。你拿一張 6，剩下三張 6 只能配出三組，推的量也跟著減半。',
        '55 看似同樣有六組，卻只有約 92% 先開，來到這裡約 5.52 組。其中 29% 推回來，只剩約 1.61 組。拿一張 5 大約擋掉 0.81 組推牌，少於拿 6 擋掉的 1.26 組。',
        '另外 55 將近六成會棄牌，66 只棄牌兩成多。拿掉一張 5，也就同時拿走更多你希望他棄掉的牌。兩手都擋住三組口袋對，背後影響到的決定不同。'
      ],chart:chart('剩 152 人，扣掉 BTN 底牌後，CO 還有幾組推到 24bb？',()=>
        ['66','55'].flatMap(pair=>['A6o','A5o'].map(h=>[
          h+' 對 '+pair,round(group(coReply,h,'R24').kept.find(k=>k.name===pair).w),
        ])),
        '先乘開池頻率和這手遇到 4.5bb 會推的比例，再扣撞牌。只算這兩手，拿 6 阻擋反推的效果確實比較好。','jam',' 組',2)},
      {title:'把其他牌放回去，這個好處還有多大？',paragraphs:[
        '現在把 CO 所有會開池的牌都放回去。只要你手裡有一張 A，對手全部直接推的 AKo 和 AQo 都從十二組減成九組。JJ 和 QQ 則各有六組會推，手裡拿 5 或 6 都擋不到。',
        '整段範圍扣牌後重新算比例，CO 推的機率只相差約 0.1%。A6o 擋住更多 66 是事實，不過這一點還不足以讓它在剩 152 人時加得比 A5o 更多。',
        '而且輪到 CO 前還有兩家。小盲拿 AQo 會直接加到 9bb。如果小盲棄牌，換大盲拿 AQo 也會加到 9bb。下圖只看兩盲都沒出手的情況。三家的底牌不能相撞，不能把各家的棄牌率直接相乘。'
      ],chart:chart('兩盲已蓋，估計 CO 遇到 4.5bb 的回應',()=>['F','R24'].flatMap(code=>
        ['A6o','A5o'].map(h=>[h+(code==='F'?' · 蓋':' · 推'),percent(group(coReply,h,code).share)])),
        '分母是扣掉 BTN 兩張牌後，CO 還能用來開池的組合。剩下的回應包含跟注和加到 9bb，沒有假設知道兩盲實際蓋了什麼。',['fold','fold','jam','jam'],'%',2)},
      {title:'剩 25%，如果八家都拿 30bb，還是 A6o 加得多嗎？',paragraphs:[
        '對稱碼量桌 CO 開 2bb，BTN 可以加到 5.5bb。換回剛才 BTN 有 32bb、CO 只有 24bb 的桌子，能加的價格是 6bb。兩桌的 A5o 和 A6o 都幾乎沒有平跟，主要在加注和棄牌之間選。',
        '這次連順序都倒過來。對稱碼量桌是 A5o 加得多，非對稱碼量桌才換成 A6o。四種情況下，加注和棄牌的 EV 差都不到 0.0003。要判斷哪個阻擋比較有用，可以從 CO 的 55 和 66 再驗證一次。'
      ],chart:chart('剩 25%，BTN 拿弱 A 做非全下 3bet 的頻率',()=>[equalButton[0],button[1]].flatMap((id,i)=>
        ['A5o','A6o'].map(h=>[(i?'非對稱碼量 ':'對稱碼量 ')+h,rate(id,raise(id),h)])),
        '同樣是 A6o，從約三分之一加到接近九成，還不足以推論它擋到更多會全下的牌。','raise')},
      {title:'擋住一半的 66，擋掉的是哪個尺寸？',paragraphs:[
        '先讓兩盲都棄牌。對稱碼量桌的 CO 遇到 5.5bb，55 和 66 都有九成以上全下。換到非對稱碼量桌，面對 6bb，CO 的 55 全部直接推，66 卻約 56% 加到 12bb，只有約 43% 推到 24bb。',
        '拿 A6o，66 從六組變三組。你少遇到約 1.28 組全下，也少遇到約 1.68 組加到 12bb。拿 A5o，擋掉的三組 55 卻全都會推。若只想少遇到全下，這次 A5o 反而擋得比較多。'
      ],chart:chart('兩盲棄牌後，扣掉 BTN 底牌，CO 直接推回來的比例',()=>
        aceReplies.flatMap((id,i)=>['A5o','A6o'].map(h=>[(i?'非對稱碼量 ':'對稱碼量 ')+h,
          percent(group(id,h,i?'R24':'R30').share)])),
        '把其他手牌放回去，非對稱碼量桌拿 A6o 碰到 CO 直接推的機率比拿 A5o 時還高 0.44%。只能說它會擋到一些反擊，不能靠這個理由就把 A6o 排在 A5o 前面。','jam')},
    ],
    rule:'找弱 A 做 3bet，先看平跟的價值，再比較它擋了哪些會反擊的組合，以及連帶少掉多少棄牌。',
    transfer:'如果只是希望能便宜點看翻牌，把 A6o 換成 A6s 夠不夠？',
    resolution:'剩 152 人，A6s 確實比 A6o 適合平跟一些，但跟注 EV 仍然小於零，解裡全加到 4.5bb。多了同花，對被跟以後怎麼打也有幫助，不一定只增加平跟。',
  },
  {
    id:'approach-near-late-queen',title:'SB 面對 CO，為什麼 QJo 全加，QJs 卻留著跟？',
    tags:['翻前','ICM','非對稱碼量','SB','CO','極化','線性','QJo','QJs'],
    focus:'QJo',approachStudy:'approach/near/SB-CO/250/QJo/raise/chip',
    pressurePreset:{track:'near',remaining:250,hero:6,villain:4},
    nodeIds:[...startAtQuarter(vsCO),'i25a-CO','cold-9765-CO-BB',coVsSmallBlind,'cold-8011-CO-back',
      ...equalSmall,...replies(coJams)],
    focusByNode:{[equalSmall[0]]:'QJs',[equalSmall[1]]:'QJs',...examples(coJams,'88','AJo')},
    holding:'QsJh',
    intro:'前面四家棄牌，CO 有 24bb，開到 2bb，BTN 蓋牌。你在 SB 有 36bb，後面還有一個 34bb 的大盲。千人賽剩 250 人，拿到 Q♠️J❤️，這手小盲會全部加到 6.5bb。把 J 換成黑桃，反而一次都不加到這個尺寸。',
    question:'加注以後被跟，明明比較想拿同花的 QJ，為什麼拿到不同花的才加？',
    feedback:'先看 QJs 有多少理由想平跟。再看換成 QJo，有哪些原本可以留著一起看翻牌的牌，現在寧可讓他先棄牌。',
    sections:[
      {title:'先把小盲的半個大盲算進去',paragraphs:[
        '輪到小盲，底池有 4.5bb。平跟要補 1.5bb，加到 6.5bb 要再投入 6bb。小盲如果直接推，還要看大盲參不參加。只有 CO 跟注，最多對賭 24bb。要是大盲跟注 34bb 全下，小盲輸了還有 2bb。',
        '這幾個價格在 Chip EV 和剩 250 人都一樣。只算籌碼時，QJo 接近 97% 先跟，QJs 約八成加到 6.5bb、約兩成推。換到剩 250 人，兩手在 6.5bb 和平跟之間幾乎整個對調。',
        '看整體就很容易漏掉這件事。兩種加注合計，Chip EV 大約 16%，剩 250 人也有 15%。可是直接推從 8% 多降到約 0.1%，連原本在平跟的 QJo 都跑來用小尺寸了。'
      ],chart:chart('CO 開 2bb，SB 拿 QJo 做非全下 3bet 的比例',()=>across(vsCO,id=>rate(id,raise(id),'QJo')),
        '從剩 18% 開始，小注改成 5bb。QJo 依然常加。前兩列同價就有明顯轉折，不能只用後來降價來解釋。','raise','%',2)},
      {title:'QJs 加注的 EV 較高，怎麼還是想跟？',paragraphs:[
        '剩 250 人，QJs 加到 6.5bb 的 EV 有 0.03731，比 QJo 的 0.02716 高。問題在另一個選項。QJs 平跟就有 0.05913，QJo 平跟卻比直接放棄還差。',
        '假設小盲先跟。對手開池裡有 KJo，翻牌來 J🔷8♠️3♠️，兩家都中頂對。Q♠️J❤️ 的踢腳落後，還得連中兩張黑桃才有花。換成 Q♠️J♠️，一張黑桃就能做成同花。這就能看出同花牌先跟的好處。',
        '如果大盲也跟，翻後自己得在兩家前面先行動。越需要額外的改善機會，越不適合把 QJo 當成便宜版的 QJs。這個翻牌只是舉例，圖裡比較的是翻前所有發展的平均結果。'
      ],chart:chart('剩 250 人，加到 6.5bb 的 EV 減去平跟 EV',()=>
        byHand(['QJo','QJs'],h=>gap(vsCO[1],h,'R6.5','C')),
        'QJs 兩條路都能賺，但平跟保留下來的價值更多。QJo 沒有這條舒服的退路，讓對手現在就棄牌的好處相對大。',null,ev)},
      {title:'同樣有 Q、有 J，兩手各擋到多少反推？',paragraphs:[
        '做個對照，假設把 QJs 也加到 6.5bb，大盲棄牌，沿用 CO 原本的回應。CO 拿 AQo、AJo 都會推回來。QJo 和 QJs 都讓這兩手各從十二組變成九組，這部分的阻擋效應完全一樣。',
        '同花還是有細微差別。手上拿 Q♠️J♠️，CO 剩三組同花 QJ。改拿 Q♠️J❤️，黑桃跟紅心兩組都不能拿，剩兩組。CO 的 QJs 約八成跟，剩下的推。',
        '把對方每手走到這裡的組數和行動比例放回去，扣掉手牌相撞的部分。不管拿 QJo 或 QJs，估計都約有 31.9% 碰到 CO 推。被平跟時，QJs 對那段牌有約 43% 勝率，QJo 只有約 40%。即使被跟後較有優勢，也還是得把放棄平跟的代價算進去。'
      ],chart:chart('剩 250 人，對 CO 開池和反推範圍的單挑勝率估計',()=>
        [['i25a-CO','R2','開池'],[coVsSmallBlind,'R24','反推']].flatMap(([id,code,label])=>
          ['QJo','QJs'].map(h=>[h+' 對'+label,percent(group(id,h,code).eq)])),
        '每對手牌用 25 萬次模擬估算，只扣小盲的牌。兩手面對反推都少了不少勝率。圖裡沒算已投入的籌碼，也不能直接拿勝率決定要不要跟注。',null,'%',2)},
      {title:'想讓 CO 棄掉哪一手？',paragraphs:[
        '剛才那手 KJo，遇到同樣的 6.5bb，Chip EV 有約 77% 會跟。到了剩 250 人，全部棄牌。拿 QJo 加，剛好把一手能在 J high 翻牌贏你踢腳的牌趕出去。',
        '換成 ATo 更明顯。只算籌碼時，它有約 89% 推回來。到了剩 250 人，卻有約 89% 棄牌。原本很可能被反推、連翻牌都看不到，現在可以直接收池。',
        '往上找一級就不同了。剩 250 人，CO 拿 88 全部直接推，KQo 也有約 95% 推到 24bb。KQo 推只比平跟多 0.00091，兩個選項其實非常接近。',
        '別忘了輪到 CO 前還有大盲。小盲加完，大盲拿 KQo 約 56% 會加到 13bb，不能把 CO 蓋牌的比例直接當成小盲收池的機率。'
      ],chart:chart('BB 蓋牌後，CO 遇到同樣的 6.5bb 會棄牌多少？',()=>['KJo','ATo'].flatMap(h=>
        ['cold-8011-CO-back',coVsSmallBlind].map((id,i)=>[h+' · '+stages[i],rate(id,'F',h)])),
        '籌碼和尺寸都沒變，同一手 QJo 現在能逼走更多比自己好的牌。但兩桌拿來加注的範圍也不同，不能把所有差距都歸給獎金壓力。','fold','%',2)},
      {title:'只看 QJo，很容易把整段 3bet 都當成極化',paragraphs:[
        '如果強牌一路往下加到中等牌，牌力中間很少空一截，通常會說這段範圍偏線性。若保留中段去跟，把強牌和一批不適合跟的弱牌拿去加，形狀就比較極化。',
        '剩 250 人，小盲拿 QJo 加、QJs 跟，很像後者。可是把口袋對拉出來，77 到 TT 共二十四組，幾乎全部加到 6.5bb。只看這一段卻很接近線性。',
        '到了剩 152 人，AA 跟 TT 還是幾乎全加，77 全部跟注，88 也大多先跟。另一端 QJo 和 A5o 都很常加到 5bb。這時候用強牌和部分弱牌加、中間留下來跟，也能解釋口袋對的分配了。',
        '剩 250 人，QTo 和 QJo 幾乎都加到 6.5bb。到了剩 180 人，尺寸變成 5bb，QJo 仍每次 3bet，QTo 卻只剩約兩成加注，其餘都棄牌。兩手都擋到 QQ，但只有手裡的 J 能同時擋到 AJo 和 JJ。'
      ],chart:chart('SB 拿 77 到 TT 做非全下 3bet 的組數',()=>combinations(vsCO,['77','88','99','TT'],raise),
        '剩 25% 和 15.2%，整體非全下 3bet 都在 15% 左右。光這四手中對就相差超過十三組，記住總比例也很難推回拿到 77 該怎麼打。','raise',' 組',2)},
      {title:'如果三家都剩 30bb，QJs 會不會也只跟？',paragraphs:[
        '把整桌換成 30bb。CO 一樣開 2bb，小盲這次能加到 6bb 或推到 30bb。先只算籌碼，再進入千人賽剩 250 人的階段。兩個階段的 QJs 幾乎都推。',
        '原本那桌的小盲有 36bb，推到 34bb。大盲如果棄牌，CO 最多只跟到 24bb。這時即使輸掉，手上也還有 12bb。這一桌的 QJs 怎麼反而多半留著跟？'
      ],chart:chart('小盲拿 QJs 直接推，對稱碼量和非對稱碼量桌的差別',()=>
        compareStacks('Chip EV','25%',[equalSmall[0],vsCO[0],equalSmall[1],vsCO[1]],id=>rate(id,nodes[id].actions.at(-1).code,'QJs')),
        '剩 25% 時，對稱碼量桌推比平跟多 0.01062，非對稱碼量桌卻少了 0.04243。要看懂這個方向，接下來先找推了能多常直接收下底池。','jam')},
      {title:'推進去，要過的兩關差在哪裡？',paragraphs:[
        '固定你拿 Q♠️J♠️。先看 CO 已經開到 2bb 的組合。把剩下的牌發給大盲，兩家不能拿到同一張。每種搭配先算大盲願意棄牌多少，再算輪回 CO 時他會棄牌多少。只有兩家都棄牌，這 4.5bb 才會直接到手。',
        '看剩 250 人的兩桌。大盲的棄牌率都在 96% 左右，差在 CO。舉 AJo 為例，對稱碼量桌他約有 12%，非對稱碼量桌卻約有 58%。自己有 24bb，開過 2bb 只需再補 22bb。對稱碼量桌得再補 28bb。'
      ],chart:chart('小盲拿 QJs 推，大盲和 CO 都棄牌的估計比例',()=>
        compareStacks('Chip EV','25%',coJams,id=>twoFolds(id,'QsJs').both),
        '兩桌都比 Chip EV 更容易直接收池。剩 25% 時，對稱碼量桌卻還多了 7% 左右。這裡只從兩位對手的行動重建，沒有猜其餘棄牌玩家的底牌，也還沒把被跟注的輸贏算進來。','fold')},
    ],
    rule:'同樣能擋掉高牌時，多算一個選項。哪一手留在平跟範圍最有價值？再看非全下 3bet 能打掉幾組原本會壓制自己的牌。',
    transfer:'換成 QTo，還是想讓 KJo、ATo 棄牌。可以照 QJo 的比例加嗎？',
    resolution:'剩 250 人，QTo 幾乎也全加。到剩 180 人，QJo 仍全加，QTo 只加約兩成，其他都蓋。兩手都擋一張 Q，但只有 J 能同時拿掉部分 AJo 和 JJ。',
  },
  {
    id:'approach-near-late-fours',title:'小盲拿 44 有時敢推 34bb，為什麼先跟到 2bb，碰到大盲推就要棄牌？',
    tags:['翻前','ICM','非對稱碼量','SB','BTN','BB','全下','擠壓','44'],
    focus:'44',approachStudy:'approach/near/SB-BTN/250/44/jam/chip',
    pressurePreset:{track:'near',remaining:250,hero:6,villain:5},
    nodeIds:[...startAtQuarter(vsBTN),'t10246-BTN',squeeze,squeeze+'-jam',squeeze+'-jam-F',
      'cold-10246-BTN-back','cold-10246-BTN-catch','cold-10246-BTN-jam-back',...equalLate,...replies(buttonJams)],
    focusByNode:{'cold-10246-BTN-back':'55','cold-10246-BTN-catch':'66','cold-10246-BTN-jam-back':'55',
      ...examples(buttonJams,'88','88')},
    intro:'BTN 有 32bb，開到 2bb。SB 有 36bb，拿 44，大盲還有 34bb。小對子有個很麻煩的地方，現在可能領先，翻牌發出來卻幾乎一定看得到比 4 大的牌。',
    question:'要是擔心高張把你反超，乾脆現在推，讓對方決定要不要賭，這個想法適合用在哪些時候？',
    feedback:'先順著小盲的第一步看一次。再回到剩 25% 的那一桌，讓大盲來推，看看同一手 44 還願不願意跟注。兩條路上，誰有機會讓對手棄牌、誰拿什麼牌進來，已經不同了。',
    sections:[
      {title:'先推可以拿到什麼？',paragraphs:[
        '輪到小盲，底池有 4.5bb。假設 BTN 拿 AJo，44 對它的單挑攤牌勝率估計只有 53% 多。現在把它趕走，就不用擔心後面五張牌會不會出現 A 或 J。大盲也棄牌的話，整池直接收下來。',
        '小盲雖然有 36bb，這裡全下只算到 34bb。桌上還在打的兩家，最多只能跟這麼多。只有 BTN 跟注，實際各拿 32bb 對賭，輸了還有 4bb。大盲跟注，輸了只剩 2bb。沒有人能讓你當場出局，輸掉卻都會變成極短碼。',
        '只算籌碼，44 約三分之一推，更多時候先跟。千人賽剩 250 人，同樣能加到 6.5bb，44 幾乎完全不推。再往錢圈走，它卻一度成了很常直接推的牌。'
      ],chart:chart('面對 BTN 開 2bb，SB 拿 44 直接推到 34bb',()=>across(vsBTN,id=>rate(id,'R34','44')),
        '剩 18%、16% 時常推，到 15.2% 又回去平跟。後三次非全下 3bet 分別是 5、6、7bb，平跟和全下之外還有一條替代路會變。','jam','%',2)},
      {title:'同樣怕高張，為什麼 66 推得比 55 少？',paragraphs:[
        '先固定剩 180 人。44 和 55 有超過一半直接推，66 卻約一半平跟、一半加到 5bb。這種地方要比較的是，小對子留著不推，還能拿哪些牌的價值。',
        '比方說對手開了 55。小盲拿 66，即使翻牌有一張 K，兩家都沒中，66 還是領先。拿到 44，就算五張公共牌都沒出 A 或 K，也得想辦法反超那對 5。讓 55 棄牌，對兩手牌的價值差很多。',
        '讓大盲棄牌，回到 BTN 的六組 55。你推到 34bb，他全部棄牌。改加到 5bb，他約 94% 會跟，剩下推到 32bb。你拿 66 可以把那批落後的 55 留到翻牌。但他如果反推，原解的 66 卻是全部棄牌。對手還會拿更大的牌推。'
      ],chart:chart('剩 180 人，SB 各手小對子直接推的比例',()=>byHand(
        ['33','44','55','66','77'],h=>rate(vsBTN[2],'R34',h)),
        '連著五手只有中間兩手常推。33 留下來的價值有限，遇到更大對子又很難贏。擔心高張只是考量之一，不能一路往下推到最小對子。','jam')},
      {title:'44 這麼常推，EV 比加到 5bb 高嗎？',paragraphs:[
        '剩 180 人，44 推的 EV 是 0.01172，平跟有 0.01313，加到 5bb 有 0.01338。每一條路都比蓋牌賺，偏偏最常選的行動在這份解裡略排最後。',
        '再看剩 160 人。3bet 尺寸改成 6bb，EV 只剩 0.01131，平跟和全下都有 0.019 左右。兩次很接近的排序都有可能受求解收斂誤差影響，沒有理由把其中一個混合比例當成必須達到的目標。',
        '對照剩 250 人，平跟還是正的，直接推卻是負的。就算兩家都能被你淘汰，也不能每次都為了收眼前的 4.5bb 去冒險。'
      ],chart:chart('44 直接推的 EV 減去平跟 EV',()=>vsBTN.slice(1).map((id,i)=>
        [stages[i+1],gap(id,'44','R34','C')]),
        '先分辨哪兩列的推跟差距接近零，哪兩列推的代價明顯。每列只比較當時的兩種打法，獎金解 EV 也不當作 bb 看。',null,ev,2)},
      {title:'改走平跟，大盲拿什麼擠到 34bb？',paragraphs:[
        '回到剩 250 人。BTN 開，小盲補到 2bb，底池有 6bb。現在大盲有大約 15% 會直接推。把自己兩張 4 扣掉再估，大盲推的牌裡，單是 AJo、ATo 就有二十四組。但也有將近六組 55、六組 88 和六組 99。',
        '拿 44 碰到 55，單挑攤牌只有約 18% 勝率。換成 77，對同一手 55 就有八成多。若拿到 88，連大盲那將近六組 77 也從原本壓住 44，變成被你的 88 壓住。'
      ],chart:chart('剩 250 人，SB 對 BB squeeze jam 範圍的單挑勝率估計',()=>byHand(
        ['44','55','66','77','88'],h=>percent(group(squeeze,h,'R34').eq)),
        '以每對手牌 25 萬次模擬的勝率，依大盲各手推的組數加權。只移除小盲底牌，沒用 BTN 後來棄牌的資訊去猜他拿了什麼。')},
      {title:'輪到你跟注，還能靠誰棄牌獲利？',paragraphs:[
        '大盲推 34bb，BTN 棄牌，池裡有 39bb。你剛才已經放了 2bb，再跟 32bb 就能看到攤牌。只算籌碼，分回 32 除以 71，大約 45.1% 就夠。44 的估計勝率反而略高。',
        '可是棄牌能留 34bb，跟輸只剩 2bb。獎金解算出來，44 跟注的 EV 比棄牌低了 1.57034 個 EV 單位。現在大盲已經推完，一手都不會再棄牌。原本主動推可以賺到的那部分，這裡拿不到了。',
        '最有意思的是 77。大盲剛推時，BTN 拿 77 會跟約 85%。BTN 棄牌後，輪到小盲拿 77 卻只跟不到 1%。BTN 跟到 32bb，後面還有小盲，小盲現在得跟注 34bb 全下，兩人原本入池的牌和輸掉的代價也不同。',
        '剩 250 人，SB 的 ATs 也幾乎每次平跟。不過 BB 推到 34bb、BTN 棄牌後，ATs 每次跟注，44 卻每次棄牌。BB 想靠 squeeze 讓小盲棄牌，還得留意這些平跟後願意打光的牌。'
      ],chart:chart('BB 推、BTN 蓋牌，已經平跟的小盲有多少會跟注？',()=>byHand(
        ['44','55','66','77','88'],h=>rate(squeeze+'-jam-F','C',h)),
        '88 到這裡每次都跟注，但第一步只有約 1.87 組先跟。不能把六組 88 都當成會走這條路，或把這次跟注全下當成小盲自己先推。','call','%',2)},
      {title:'同樣剩 152 人，另一桌的 44 還在推',paragraphs:[
        '回到小盲第一次行動，BTN 開到 2bb。千人賽剩 160 人，八家各 30bb 和原本小盲有 36bb 的兩桌，拿 44 都約三分之二直接推。再少八個人，兩桌的比例才分開。',
        '對稱碼量桌拿 44，全下和平跟原本就很接近。到剩 152 人，推比平跟只少 0.00002。換成小盲有 36bb、BTN 有 32bb 的桌子，推已經比跟少了 0.09543。'
      ],chart:chart('小盲拿 44，面對 BTN 開池直接推的比例',()=>
        compareStacks('16%','15.2%',[equalLate[0],vsBTN[3],equalLate[1],vsBTN[4]],id=>rate(id,nodes[id].actions.at(-1).code,'44')),
        '對稱碼量桌還有六成多推，非對稱碼量桌幾乎都跟。前者多半在兩個接近的選項之間分配，後者平跟的優勢明顯得多。','jam')},
      {title:'能 cover 兩家，真的比較容易推走兩家嗎？',paragraphs:[
        '固定 4♠️4🔷。把 BTN 開到 2bb 的組合和大盲可能拿到的手牌配在一起，剔除相撞的牌，再按大盲先棄牌、BTN 接著棄牌的比例加權。沒有從前面的棄牌猜底牌。',
        '拿 88 當例子。剩 152 人，對稱碼量桌大盲和 BTN 都幾乎不跟注 30bb。非對稱碼量桌遇到小盲的 34bb，大盲拿 88 約 23% 會跟注。若他棄牌了，BTN 的 88 也有約 23% 跟注 32bb 全下。這兩條路對 44 都不好。'
      ],chart:chart('小盲直接推，估計大盲和 BTN 都棄牌的機會',()=>
        compareStacks('16%','15.2%',buttonJams,id=>twoFolds(id,'4s4d').both),
        '最後兩桌都很常直接收池，差約 3.3%。還要記得小盲一邊推 30bb，一邊推 34bb，平跟也有不同的價值。單憑自己是大碼，判斷不了哪一桌該推。','fold')},
    ],
    rule:'小對子想推，先算能逼走哪些還有不少勝率的牌。輪到自己跟注，就改看對方已經選來推的範圍，尤其是比自己大一兩級的對子有幾組。',
    transfer:'同樣剩 250 人，小盲拿 ATs 先平跟，也會像 44 一樣等大盲推了就蓋嗎？',
    resolution:'ATs 幾乎四組都先跟。大盲推、BTN 蓋牌，ATs 每次都跟注。小盲平跟的範圍裡，還有些牌遇到擠壓全下也跟得起。所以大盲看到小盲平跟，不能隨便拿兩張牌就推。',
  },
  {
    id:'approach-near-late-king',title:'SB 加到 7bb，拿 K9o 想打掉 BTN 哪幾手牌？',
    tags:['翻前','ICM','泡沫','非對稱碼量','SB','BTN','3bet','尺寸','K9o'],
    focus:'K9o',approachStudy:'approach/near/SB-BTN/250/K9o/raise/chip',
    pressurePreset:{track:'near',remaining:250,hero:6,villain:5},
    nodeIds:[...startAtQuarter(vsBTN),'t11623-BTN','t11617-BTN',...equalLate,...replies(buttonRaises)],
    focusByNode:examples(buttonRaises,'99','KTo'),replayFrom:vsBTN[4],
    holding:'Ks9h',
    intro:'千人賽從剩 160 人走到剩 152 人。BTN 一樣有 32bb，一樣開到 2bb。你在小盲有 36bb，後面是 34bb 的大盲。兩次拿到 K♠️9❤️，第一次幾乎都棄牌，第二次卻有 74% 加到 7bb。',
    question:'原本加到 6bb 都嫌貴，現在要放更多籌碼，怎麼反而有興趣了？',
    feedback:'先看這個價格會讓 BTN 的哪一段牌開始難受。再回到小盲，看用 K9o 去爭這一池，要放棄的東西值多少。',
    sections:[
      {title:'兩家都棄牌，要多常發生才夠？',paragraphs:[
        '這桌在 Chip EV 和剩 250 人時都可以加到 6.5bb。小盲拿 K9o，前者幾乎都棄牌，後者全部棄牌。剩 180 人可加到 5bb，剩 160 人可加到 6bb，還是幾乎沒在打。直到剩 152 人，十二組 K9o 才一次放進 8.88 組。',
        '加到 7bb 要多花 6.5bb。假設只要有人繼續，後面都不再贏回任何籌碼，兩家都棄牌就賺眼前的 4.5bb。純算籌碼，兩家一起棄牌的機率要超過 6.5 除以 11，也就是約 59%，才有利可圖。',
        '加到 6bb 做一樣的試算只要 55%。加大當然有代價。這個算法暫時把被跟後的價值當成零，也還沒考慮獎金。待會看到 BTN 棄牌了六成，先別急著用這個門檻下結論。'
      ],chart:chart('BTN 開 2bb，SB 拿 K9o 做非全下 3bet 的比例',()=>across(vsBTN,id=>rate(id,raise(id),'K9o')),
        '最後一次才明顯加入。此時非全下 3bet 的整體頻率只從 16.48% 到 17.02%，單是 K9o 增加的組數就超過整體淨增加的量。','raise','%',2)},
      {title:'同時有一大段牌改成願意先跟',paragraphs:[
        'BTN 開 2bb 的頻率從 42.58% 略降到 41.03%。小盲整體防守卻從約 28% 增加到 33%。多出來的牌大多可以在平跟那一欄找到。比如 98s，剩 160 人幾乎沒在玩，到了剩 152 人，99.93% 平跟。',
        '這桌小盲比 BTN 多 4bb。兩人比到全下有效籌碼，輸家如果是 BTN 就出局，換成小盲輸還能繼續。只看兩人等額對押、先不算底池額外的籌碼，小盲打平所需的額外勝率，也就是風險溢價，從約 9.2 降到 7.2%，BTN 仍在 13.6% 附近。',
        '這個數字描述獎金壓力的不對稱，不能直接加在底池賠率上。何況平跟後大盲能再出手，也可能跟進來打三人池。小盲整體多跟，和他要挑哪些牌去加，是兩個問題。'
      ],chart:chart('SB 面對 BTN 開池，整段範圍的平跟率',()=>across(vsBTN,id=>rate(id,'C')),
        '剩 152 人雖然平跟最多，K9o 卻一次都沒跟。翻到 K9s 那一格，四組全部跟注。替整個範圍決定要多跟，還得找出最適合看翻牌的牌。','call')},
      {title:'換到 BTN，這 1bb 讓誰最難繼續？',paragraphs:[
        '先等大盲蓋牌。小盲加到 6bb 時，BTN 再跟 4bb，底池就有 14bb。加到 7bb 時，BTN 再跟 5bb，底池就有 16bb。單看籌碼，平跟需要分回的比例從 28.6% 提高到 31.25%。',
        '拿 ATo 來看。剩 160 人，遇到 6bb 有將近四成先跟。剩 152 人，遇到 7bb 只有約 4% 跟。平跟和棄牌的 EV 分別只差 0.00001 和 0.00055，兩次都很難決定，頻率比差額看起來誇張得多。',
        'KJo 就不一樣。兩次遇到小盲加注幾乎都不棄牌，面對 7bb 甚至有六成多推到 32bb。這兩次連剩餘人數和小盲加注的整段牌都改變了，ATo 較少跟注，不能全歸因於加注尺寸變大。'
      ],chart:chart('BB 已蓋，BTN 拿 ATo 或 KJo 的棄牌率',()=>['ATo','KJo'].flatMap(h=>
        [['cold-11623-BTN-back','6bb'],[buttonReply,'7bb']].map(([id,price])=>[h+' 對 '+price,rate(id,'F',h)])),
        '一手拿 A，另一手只到 K，遇到 7bb 卻是 ATo 幾乎放棄。要判斷能逼走誰，得看那兩張牌一起對上小盲的範圍還能怎麼打。','fold','%',2)},
      {title:'拿 K9o 最想看到誰棄牌？',paragraphs:[
        '拿著 K♠️9❤️，翻到 K high 會怕 KTo、KJo，翻到 9 高會怕 A9o。這些牌在 BTN 都能開。手裡有 K 和 9，三手原本各十二組都變成九組。拿掉的未必都是好消息。',
        '對方 KTo 有 99% 以上棄牌，A9o 也接近九成棄牌。剛才兩張底牌各拿走了三組原本很有機會讓你直接收池的牌。碰到 KJo 卻剛好相反，它幾乎沒有棄牌，擋掉三組很有幫助。',
        '整段加回來，扣掉你的牌，BTN 約 62% 會棄牌。但這是在大盲已經棄牌的條件下。大盲拿 99，面對 7bb 幾乎都推到 34bb。手裡這張 9 剛好也讓它從六組少到三組。你還沒等到 BTN 反應，就已經失去直接收池的機會。'
      ],chart:chart('剩 152 人，扣掉 K9o 後，BTN 面對 7bb 約棄掉幾組？',()=>{
        const folded=group(buttonReply,'K9o','F').kept;
        return byHand(['ATo','KTo','A9o','KJo'],h=>+folded.find(k=>k.name===h).w.toFixed(3));
      },'只移除小盲兩張牌，沒猜其他人蓋的牌。ATo 的十二組一組都沒被你擋到。KJo 只剩極少量棄牌，顯示到小數第三位是為了區分完全不蓋。','fold',' 組',2)},
      {title:'還得給平跟一個公平的比較',paragraphs:[
        'K9o 加到 7bb 的 EV 比直接放棄多 0.00004，剛好在邊界，可能有收斂誤差。平跟卻比放棄少 0.02072。拿到這一手，最不想做的是覺得加注貴，退而求其次花 1.5bb 跟進去。',
        '換成 K9s，加到 7bb 明明比 K9o 還賺，平跟又更好。換個點數再看一次。Q4s 加到 7bb 有正值，平跟是負的，四組全加。Q8s 加注也有正值，平跟卻再高一點，約 96% 都先跟。'
      ],chart:chart('剩 152 人，SB 加到 7bb 相對於蓋牌的 EV',()=>
        byHand(['K9o','K9s','Q4s','Q8s'],h=>handEV(vsBTN[4],h,'R7')),
        '這四手的蓋牌 EV 都是零。每一對裡加注較賺的那手，最後反而很少加，因為它還有更好的去處。',null,ev)},
      {title:'BTN 棄牌了六成，真的跨過剛才的 59% 了嗎？',paragraphs:[
        '回到剩 152 人，拿 K♠️9❤️ 加到 7bb。先取 BTN 已經開到 2bb 的牌，再把大盲的牌配進來。兩家不能拿同一張，也不能拿你的黑桃 K 或紅心 9。其他人棄掉哪兩張先不猜。',
        '試想做一百次這個加注。約九十二次大盲會棄牌，這時才輪到 BTN 決定要不要對你棄牌。把 BTN 的六成多乘上前面這一關，最後只剩約五十七次能直接收池。',
        '把一百次放在一起算。56.56 次各贏 4.5bb，其餘 43.44 次假設都賠 6.5bb，合計少了 27.84bb。要補這個洞，每次有人繼續，平均得比直接認賠多拿回約 0.64bb。這 43 次裡還包括有人再推，所以要是遇到再推時 K9o 都得棄牌，能看到翻牌的那幾次就得拿回更多。'
      ],chart:chart('剩 15.2%，小盲加到 7bb 後要過的兩關',()=>{
        const f=twoFolds(buttonReply,'Ks9h');
        return [['大盲先蓋',f.bb],['大盲蓋後 BTN 蓋',f.after],['兩家都蓋',f.both]];
      },'0.64bb 是剛才那個假設下，對手繼續時得追回的籌碼。接近泡沫，輸贏同樣多籌碼對獎金的影響不同。回到前一節，這手加注和蓋牌的 ICM 收益幾乎相同，平跟卻輸給另外兩個選項。','fold')},
      {title:'換成對稱碼量桌，還能用 K9o 加這麼多嗎？',paragraphs:[
        '同樣是剩 152 人，八家各 30bb 時，小盲要加注，可以選 6bb 或全下。K9o 約 8% 加到 6bb，其餘棄牌。換回有 36bb 的小盲，才有 74% 加到 7bb。',
        '前一個階段剛好有一組可以把價格固定下來的比較。剩 160 人，兩桌都能加到 6bb。這時兩家一起蓋牌的機會很接近，兩桌的 K9o 也都幾乎不加。'
      ],chart:chart('小盲拿 K9o 做非全下 3bet，兩家都蓋的估計比例',()=>
        compareStacks('16%','15.2%',buttonRaises,id=>twoFolds(id,'Ks9h').both),
        '剩 15.2% 時，加到 6bb 和 7bb 兩桌的棄牌率差了 9% 左右。開池範圍和籌碼也一起變了。不能用這張圖推論同一桌把尺寸加大，對方就會多蓋這麼多。','fold')},
    ],
    rule:'3bet 用到範圍底端時，把希望逼走的牌說具體。能讓 KTo 蓋牌、卻老是遇到 KJo 反推，手裡的 K 就同時有好處和壞處。',
    transfer:'如果 BTN 遇到 7bb 連 KTo、A9o 都捨不得丟，哪一手先減少？',
    resolution:'先減少 K9o 的加注。這手加注和棄牌的 EV 本來就很接近，中了頂對也可能輸踢腳。翻牌 K 高怕 KTo，9 高怕 A9o。K9s 原本靠平跟繼續，不需要為了同一個理由把它也一起拿掉。',
  },
];
