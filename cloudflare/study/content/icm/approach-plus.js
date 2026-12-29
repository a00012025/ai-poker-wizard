import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';

const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const line=(tables,seat)=>tables.map(t=>'od-'+t+'-UTG+1-'+seat);
const [lj,hj]=['LJ','HJ'].map(s=>line([8011,9765,10246,11623,11617],s));
const [co,button,small]=['CO','BTN','SB'].map(s=>line([8026,9572,9524,11588,11601],s));
const at180=['t10237-UTG+1','t10246-UTG+1','t9524-UTG+1'];
const at152=['i15-UTG+1','t11617-UTG+1','t11601-UTG+1'];
const onTables=(ids,value)=>ids.map((id,i)=>[['對稱碼量桌','碼量相近','盲位短碼'][i],value(id)]);
const across=(ids,value)=>ids.map((id,i)=>[stages[i],value(id)]);
const byHand=(hands,value)=>hands.map(h=>[h,value(h)]);
const round=x=>+x.toFixed(2);
const percent=x=>round(100*x);
const ev=' GTOW EV';
const jam=id=>nodes[id].actions.find(a=>a.jam).code;
const smallBet=id=>nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R')).code;
const opening=(id,hero)=>opposition(nodes[id],hero).find(g=>g.code==='R2');
const weight=rows=>rows.reduce((sum,r)=>sum+r.w,0);
function versus(hands,value){
  return hands.flatMap(h=>['UTG','UTG+1'].map(seat=>[h+' 對 '+seat,value(h,seat)]));
}

function trial(project){
  // Both blinds fold. Only the hypothetical opener's calling range changes.
  const narrow=['AA','KK','QQ','JJ','TT','AKo','AKs','AQo','AQs'];
  const wide=[...narrow,'99','88','77','AJs','KQs'];
  return [narrow,wide].flatMap(hands=>['UTG','UTG+1'].map(seat=>{
    const g=opening('t11601-'+seat,'QJs');
    const calls=g.kept.filter(r=>hands.includes(r.name));
    const mass=weight(calls),eq=calls.reduce((sum,r)=>sum+r.w*r.eq,0)/mass;
    return [seat+(hands===narrow?' 跟注 52 組':' 跟注 76 組'),project(mass/g.weight,eq)];
  }));
}

function smallRaises(){
  const n=nodes[small[4]],i=n.actions.findIndex(a=>a.code==='R4');
  const totals={AA:0,A9o:0,A8o:0,A9s:0,其他手牌:0};
  for(const [h,d] of Object.entries(n.hands)){
    totals[Object.hasOwn(totals,h)?h:'其他手牌']+=comboWeight(h,d,i);
  }
  return Object.entries(totals).map(([label,mass])=>[label,+mass.toFixed(3)]);
}

export const approachPlus=[
  {
    id:'approach-plus-lj',title:'UTG+1 開 2bb，LJ 的 TT 怎麼一下跟、一下蓋、一下加？',
    tags:['翻前','ICM','泡沫','非對稱碼量','LJ','UTG+1','TT','3bet'],
    focus:'TT',approachStudy:'approach/near/LJ-UTG+1/180/TT/fold/250',
    pressurePreset:{track:'near',remaining:180,hero:2,villain:1},
    replayFrom:lj[2],nodeIds:[...lj,'od-10237-UTG-LJ','od-10237-UTG+1-LJ','od-9524-UTG-LJ','od-9524-UTG+1-LJ',...at180],
    holding:'TsTd',
    intro:'千人賽剩 180 人。UTG 蓋牌，26bb 的 UTG+1 開到 2bb。你在下一家 LJ 有 28bb，拿 T♠️T🔷。假設只有你們兩家打光，輸了還有 2bb。這手解裡卻棄牌將近九成。',
    question:'換一桌，自己有 35bb，開池的人有 50bb，反而更敢用 TT 把底池造大，差在哪裡？',
    feedback:'先看眼前這桌。後面還有五家，HJ 38bb、CO 24bb、BTN 32bb，兩個盲位各有 36bb、34bb。光是能讓你出局的就有四家。要決定花這 2bb 值不值得，除了比較自己跟開池方的牌力，還要看有多容易把這份優勢打到攤牌。',
    sections:[
      {title:'TT 最難選的時候，跟注和棄牌的 EV 只差一點點',paragraphs:[
        '先把八家的籌碼固定。只算籌碼時，TT 最常加到 5bb，也會平跟或直接推。剩 250 人，考慮獎金後幾乎每次都加到 5bb。再往錢圈走一段，這手牌突然常常連 2bb 都不想投入。',
        '剩 180 人，拿棄牌當零，跟注的 EV 是 −0.00041，加到 4.5bb 是 −0.00802，直接推是 −0.54895。這是同一個獎金解裡的數字，不能直接當成輸了幾個大盲。小到接近零的差距，也可能受求解收斂精度影響。',
        '實戰拿 TT 有時候會怕翻牌出高張，想乾脆先把對手推走。對照 EV，這樣打比偶爾多跟這 2bb 的代價大得多。到了剩 152 人，跟注回到約四分之一，跟注和棄牌的 EV 依然很近。'
      ],chart:chart('同一桌面對 UTG+1，LJ 拿 TT 棄牌的比例',()=>across(lj,id=>rate(id,'F','TT')),
        '從剩 180 人到剩 152 人，棄牌率逐步回落。多入池的部分以平跟為主，並沒有恢復成剩 250 人那種積極加注的打法。','fold')},
      {title:'如果拿掉後面五家，TT 有多強？',paragraphs:[
        '把時間停在剩 180 人，三桌都是 UTG+1 開 2bb。先做一個簡化，拿掉自己手上的兩張 T，按對方每手開池的比例加權，假設只有這兩家直接看完五張公共牌。這樣估的是對整段開池範圍的攤牌勝率，還沒計入前面蓋牌提供的資訊。',
        '如果後面全部棄牌，跟 2bb 就能看到 6.5bb 的底池。要是此後都不用再跟注，單算籌碼只要分回約 31% 就夠。可惜有人再加注、翻牌出高張又被延續下注，都有機會讓你在攤牌前先棄牌。',
        '30bb 對稱碼量桌，TT 約 94% 平跟。剛才 28bb 的 LJ 最常棄牌。第三桌開池的人有 50bb，LJ 只有 35bb，TT 卻約 68% 加到 6bb。',
        '第三桌身後依序有 25、40、20、10、15bb。現在只剩 CO 能從後面淘汰你。即使開池的人能收走你的全部籌碼，也得先看他開了哪些牌、身後能施壓的人少了幾個。'
      ],chart:chart('剩 180 人，TT 對 UTG+1 開池範圍的單挑估計勝率',()=>onTables(at180,id=>percent(opening(id,'TT').eq)),
        '三桌的估計勝率相差不到 4%。平跟不保證能看到河牌，換你加注，得另看對手哪些牌會跟、哪些牌會再加注。')},
      {title:'最怕的 JJ 以上，三桌居然一樣多',paragraphs:[
        '拿 TT 的時候，完全沒擋到 JJ、QQ、KK、AA。每手六組，三桌開池都保留了約 24 組。單挑撞上這一段，TT 的估計勝率只剩約 19%。',
        '差距出在分母。扣掉手牌後，碼量相近這桌只開了約 199 組，兩個盲位短的那桌卻有約 297 組。同樣是聽到對手說加到 2bb，後者多了將近一百組其他手牌。',
        '像 88 面對 TT，通常得靠補到 8 或特殊公共牌才能反超。換成 AK，翻出一張 A 或 K 就可能領先。如果加注只逼走了 88，AK 卻怎麼樣都要打下去，TT 反而少了一批領先很多的對手。這也正是平跟值得比較的地方。'
      ],chart:chart('扣掉 TT 後，JJ 以上占各桌開池的比例',()=>onTables(at180,id=>{
        const g=opening(id,'TT');
        return percent(weight(g.kept.filter(r=>['JJ','QQ','KK','AA'].includes(r.name)))/g.weight);
      }),'兩個盲位短的那桌，每十二組開池大約一組是更大的口袋對。只數有幾組大牌，會漏掉能跟它們一起開池的其他牌。',null,'%',2)},
      {title:'開池位置移一格，先確認加注的價格一樣',paragraphs:[
        '對稱碼量桌不管 UTG 或 UTG+1 開，非全下 3bet 都到 5bb，TT 都常跟。換到盲位短的桌，兩邊同樣可以加到 6bb，UTG 有 45bb，約開 21%，下一家的 50bb 則開到約 25%。這裡才看到 TT 明顯改去加注。',
        '比較加到 6bb 和平跟的 EV。對 UTG，加注少 0.00067。對 UTG+1，加注多 0.00121。差距都很小。換位置也換了開池方的籌碼，不能把 60% 以上的頻率變化全算在位置上。'
      ],chart:chart('剩 180 人，LJ 拿 TT 選擇非全下 3bet',()=>[
        ['對稱碼量對 UTG',rate('od-10237-UTG-LJ','R5','TT')],['對稱碼量對 UTG+1',rate('od-10237-UTG+1-LJ','R5','TT')],
        ['35bb 對 UTG',rate('od-9524-UTG-LJ','R6','TT')],['35bb 對 UTG+1',rate('od-9524-UTG+1-LJ','R6','TT')]],
        '後兩列是平跟和加注互換。碰到更寬的開池，TT 多了一條能走的路，平跟本身仍比放棄好得多。','raise')},
      {title:'回到 28bb，哪一手值得加到 4.5bb？',paragraphs:[
        '試著把一對 T 換成一對 J。開池方原本的 JJ 從六組剩一組，也多了被你壓住的 TT。對方要是拿 AJ 或 KJ，只剩一張 J 能翻出來。他一旦靠那張 J 中對，就得面對你的三條。',
        'JJ 約 97% 加到 4.5bb。這手平跟也比棄牌多 0.25036，推到 28bb 反而比棄牌少 0.08118。JJ 有理由主動把底池造大，還能讓對方考慮拿 99、TT 之類的牌繼續。要是直接推，對方願意跟注的牌可能就強得多了。'
      ],chart:chart('剩 180 人，LJ 加到 4.5bb 的 EV 減去棄牌 EV',()=>byHand(['99','TT','JJ','QQ'],h=>gap(lj[2],h,'R4.5','F')),
        '99 和 TT 都貼近零，從 JJ 開始才明顯拉開。想找最值得花時間調整的牌，先看哪些手牌一旦誤棄，損失會特別大。',null,ev)},
    ],
    rule:'拿中對子先看對方開池範圍裡有多少更大的對子，再看身後有幾家能淘汰你，最後比較平跟和非全下 3bet 的 EV。',
    transfer:'如果只記得對方比你短 2bb，可以把 TT 跟 JJ 一起放進非全下 3bet 嗎？',
    resolution:'這桌剩 250 人時可以常常這樣打。剩 180 人，TT 靠近平跟與棄牌的交界，JJ 仍有明顯理由入池。相同的碼量差，到了另一個獎金階段就不夠用了。'
  },
  {
    id:'approach-plus-hj',title:'HJ 拿 A9s 對 UTG 常加，對 UTG+1 卻輪到 A8s',
    tags:['翻前','ICM','非對稱碼量','HJ','UTG','UTG+1','3bet','阻擋','A9s','A8s'],
    focus:'A9s',approachStudy:'approach/near/HJ-UTG+1/250/A9s/raise/chip',
    pressurePreset:{track:'near',remaining:250,hero:3,villain:1},
    replayFrom:hj[1],nodeIds:[...hj,'od-9765-UTG-HJ','i25a-UTG','i25a-UTG+1',
      'od-9648-UTG-HJ','od-9648-UTG+1-HJ','od-9572-UTG-HJ','od-9572-UTG+1-HJ'],
    holding:'As9s',
    intro:'千人賽剩 250 人，UTG+1 有 26bb，開到 2bb，LJ 棄牌。輪到你在 HJ 拿 A♠️9♠️。你有全桌最多的 38bb，有位置，手上還擋了一張 A。這手解裡幾乎都棄牌。',
    question:'如果前一家 UTG 開同樣的 2bb，解裡卻幾乎都加到 5.5bb。對手開得更緊，反而更值得拿 A9s 進攻嗎？',
    feedback:'把 9 換成 8，就找到反例。A8s 對兩家都常加，還是對 UTG+1 加得更多。要理解這種排序，先分開看兩件事。哪手牌留下來打比較好？哪手牌拿去加注，可以讓對方拿著更多難繼續的牌？',
    sections:[
      {title:'同樣加到 5.5bb，輸掉一手會剩多少？',paragraphs:[
        'UTG 有 22bb，UTG+1 有 26bb。單獨跟其中一家打光，輸給前者還有 16bb，輸給後者只剩 12bb。如果後面 36bb 的小盲也想打大，自己的 38bb 就只比他多了兩個大盲。',
        '先不算盲注和前注，兩家用有效籌碼對押。獎金結構讓你比純籌碼打平多需要的勝率，叫風險溢價。HJ 對 UTG 約多 5.5%，對 UTG+1 約多 6.5%。它說明兩次輸掉大底池的代價不同，不能直接加到底池賠率上。',
        '回頭看 A9s。加到 5.5bb 相對於棄牌的 EV，對 UTG 是 +0.00081，對 UTG+1 是 −0.00378。兩個決定都很接近。對 UTG+1 若改成跟注是 −0.02387，直接推更低。有一張 A 能擋住強牌，仍然可以棄牌。'
      ],chart:chart('剩 250 人，HJ 面對 2bb 再加到 5.5bb',()=>versus(['A9s','A8s'],(h,seat)=>rate('od-9765-'+seat+'-HJ','R5.5',h)),
        '如果只用誰比較怕輸來排，兩手同花 A 應該往同一邊移。A8s 卻走了相反的方向，得再看看手上的第二張牌。','raise')},
      {title:'這次沒有看錯，A9s 攤牌真的比較強',paragraphs:[
        '這桌 UTG 約開 17%，UTG+1 約開 19%。扣掉自己的底牌後，用每種手牌開到 2bb 的組數加權，假設只有你跟開池的人一路看到河牌。面對哪一家，A9s 的勝率都高過 A8s。',
        '假設 UTG+1 拿 A8o 開池，公共牌一路發出 A、6、2、3、7，沒有人湊成花。拿 A9s 靠踢腳贏，換成 A8s 就變成分池。對方多開一些這種牌，對你的攤牌當然有幫助。'
      ],chart:chart('HJ 對兩家完整開池範圍的單挑估計勝率',()=>versus(['A9s','A8s'],(h,seat)=>percent(opening('i25a-'+seat,h).eq)),
        'A9s 面對 UTG+1 的勝率在四列裡最高，加注率卻最低。最初開池的牌裡，有些會在你加注以後離開，留下來跟你攤牌的對象會變。')},
      {title:'擋住 AA 以外，也可能擋住想讓他棄掉的牌',paragraphs:[
        'A♠️9♠️ 和 A♠️8♠️ 都把 AA 從六組減到三組，AK 從十六組減到十二組。把注意力轉到 A9o。少了 A♠️，還有三張 A，每張能搭三張不同花的 9。手上再拿走 9♠️，就從九組降到六組。',
        'K9s、Q9s、J9s、T9s 也各少了黑桃那一組。不過這四手開池的比例差很多。UTG 完全不開 J9s，T9s 只開三成。UTG+1 開了約三分之一的 J9s，T9s 則全開。把每一手照開池頻率算回來，才知道擋掉幾組。',
        '假設加注後只要有人繼續，自己就輸掉這 5.5bb。只算籌碼，要有 5.5 ÷（5.5＋4.5），也就是 55% 的機會大家全部棄牌，才夠打平。這是把攤牌勝率設為零的試算。',
        '如果這幾手遇到 5.5bb 經常會棄牌，拿 A8s 留住它們，就多了一些能直接收池的機會。但 8 也會擋到 88、A8o 等其他牌。這裡只有開池和 HJ 的決定，不能把圖上少掉的每一組都算成少一次棄牌。'
      ],chart:chart('開池中還有幾組 A9o、K9s、Q9s、J9s、T9s？',()=>versus(['A9s','A8s'],(h,seat)=>
        round(weight(opening('i25a-'+seat,h).kept.filter(r=>['A9o','K9s','Q9s','J9s','T9s'].includes(r.name))))),
        '對 UTG+1，拿 8 比拿 9 多留了約六組這類牌。這是能查證的阻擋差異，對手會怎麼回應則要另外驗證。',null,' 組',2)},
      {title:'保留一段夠強的平跟，會讓加注範圍跳過幾手牌',paragraphs:[
        '固定 UTG+1 開，拿 A9s 從純籌碼一路看到剩 152 人。剩 180、160 人時，可選的非全下 3bet 都從 5.5bb 降到 4.5bb，A9s 又加了約一半，另一半大多棄牌。',
        '剩 152 人，加注改到 5bb。此時 A8s 幾乎全加，A9s 有約 18% 會平跟 2bb，ATs 幾乎都跟注。ATs 多贏一些較小的 A，也有機會和對手的 KTs 一起在 T、7、2 的翻牌中頂對。手牌愈好，先跟的吸引力也會增加。'
      ],chart:chart('HJ 的 A9s 面對 UTG+1，選擇非全下 3bet',()=>across(hj,id=>rate(id,smallBet(id),'A9s')),
        '最後三列看起來都是一半左右。剩 152 人時，不加注的部分開始有平跟，打法已和前面兩次不同。','raise')},
      {title:'回到剩 250 人，換張桌子再試一次',paragraphs:[
        '30bb 對稱碼量桌，A9s 也是對 UTG 比較常加。換到另一桌，UTG 45bb，UTG+1 有 50bb，HJ 只有 25bb，兩次都可以加到 5bb。這回面對 UTG 全部棄牌，面對 UTG+1 卻還有四成左右會加注。',
        '最後這四成，加注 EV 比棄牌還低 0.00034。這麼接近的兩條路，頻率和 EV 排序可能受收斂精度影響。把「A9s 專門打 UTG」當口訣，換桌就很容易用反。'
      ],chart:chart('兩桌都剩 250 人，HJ 的 A9s 加到 5bb',()=>[9648,9572].flatMap((table,i)=>
        ['UTG','UTG+1'].map(seat=>[(i?'25bb':'30bb')+' 對 '+seat,rate('od-'+table+'-'+seat+'-HJ','R5','A9s')])),
        '加注的總額完全一樣，第二桌 HJ 卻要先放進自己五分之一的籌碼，兩個開池方也都能讓他出局。','raise')},
    ],
    rule:'拿同花 A 想做非全下 3bet，先看踢腳擋到哪些可能退讓的牌，再評估放棄平跟要犧牲多少價值。',
    transfer:'如果對方很常拿 K9s、T9s 跟注非全下 3bet，還要特別用 A8s 留住它們嗎？',
    resolution:'這兩手很少蓋的話，留住它們就少了直接收池的好處。這時候 A9s 和對手一起中 9，能靠 A 踢腳拿價值。還可以再比較，先跟能不能把更多較差的牌留在底池裡。要判斷加注率該改多少，還需要對手真正的回應範圍。'
  },
  {
    id:'approach-plus-co',title:'CO 拿 AJo 平跟，對手的範圍裡還有多少比較小的 A？',
    tags:['翻前','ICM','泡沫','非對稱碼量','CO','UTG+1','平跟','AJo','ATo','A9o'],
    focus:'AJo',approachStudy:'approach/far/CO-UTG+1/152/AJo/call/250',
    pressurePreset:{track:'far',remaining:152,hero:4,villain:1},
    replayFrom:co[4],nodeIds:[...co,'od-11564-UTG+1-CO','od-11617-UTG+1-CO','od-11601-UTG-CO',...at152,'t11601-UTG'],
    holding:'AdJh',
    intro:'千人賽剩 152 人，UTG+1 有 50bb，開到 2bb，LJ、HJ 都棄牌。你在 CO 有 40bb，拿 A🔷J❤️。剩下四個對手裡，只有開池的人能讓你出局。這手解裡幾乎每次都平跟。',
    question:'快進錢圈了，為什麼還願意拿不同花的 AJ 跟大籌碼玩一個底池？',
    feedback:'假設翻牌是 A、7、3。兩家都只有一對 A，拿 AJ 很怕對方有 AK、AQ。可是他拿 AT、A9，甚至 A4 也會開的話，你就很想跟他一起中這張 A。先回頭看看，這桌到底有幾種 A 願意出那 2bb。',
    sections:[
      {title:'最早少跟的時候，AJo 都去了哪裡？',paragraphs:[
        '桌上八家依序有 45、50、35、25、40、20、10、15bb。只算籌碼，CO 一半左右跟注，另一半加到 6.5bb。剩 250 人，可加的尺寸相同，反而八成左右都挑了加注。',
        '再往錢圈走，剩 180 人能加到 7bb，最後兩次能加到 8bb。AJo 慢慢回到平跟。一路上幾乎看不到這手蓋牌或是把 40bb 推進去。',
        '剩 250 人時，加注比跟注只多 0.00011 的獎金解 EV。剩 152 人，跟注比加注多 0.00114。拿這麼小的差距去解讀頻率要小心，兩個動作都能打，沒有必要堅持每一次都要跟。'
      ],chart:chart('CO 有 40bb，AJo 面對 UTG+1 平跟 2bb',()=>across(co,id=>rate(id,'C','AJo')),
        '剩 250 人時，平跟率最低，非全下 3bet 最多。之後對手的開池範圍在變，3bet 的尺寸也變大了，兩者都可能影響平跟率。','call')},
      {title:'同樣是前位開池，三桌的牌力差了多少？',paragraphs:[
        '剩 250 人時，三桌 UTG+1 開到 2bb 的比例都在 19% 到 20% 之間。剩 152 人，30bb 對稱碼量桌還有兩成左右。籌碼相近那桌只開不到 13%，盲位剩 10bb、15bb 的這桌卻開到將近 35%。',
        '扣掉手上的 AJ，按開池組數估計直接單挑到河牌的勝率。碼量相近這桌，連一半都分不到。換回剛才的牌局，AJo 卻能分到將近六成。',
        '這只是拿開池的所有牌一起比較。真的有人再加注，或是翻牌中 A 對方願意打三條街，都得重新想一次他還剩哪些牌。'
      ],chart:chart('剩 152 人，AJo 對 UTG+1 的開池估計勝率',()=>onTables(at152,id=>percent(opening(id,'AJo').eq)),
        '後兩列的權益差距超過 11%。要判斷差距從哪裡來，可以先拿掉所有不含 A 的牌，只看兩人都可能中頂對的那一段。')},
      {title:'擋掉的 AK 一樣多，差異在 AT 以下',paragraphs:[
        '手上拿走一張 A，另外三張 A 每張能配四張 K，AK 剩十二組，AQ 也有十二組。兩手加起來，三桌都開了約 24 組。接下來只數 A2 到 AT，同張踢腳的 AJ 和一對 A 都先排除。',
        '同樣三張 A，每張能配四張 T，其中一張同花、三張不同花。從 2 數到 T 一共有九個點數，如果全開，就有 3 × 4 × 9，也就是 108 組。開到將近 35% 的這桌，幾乎一組都沒漏。',
        '換成碼量相近那桌，光是 ATo 就從九組掉到不到半組，圖中留下來的大多是同花 A。你手裡明明還是 AJ，對方卻連能被你壓住的 A 都比 AK 加 AQ 還少。'
      ],chart:chart('扣掉 AJo 後，對手開池中踢腳從 2 到 T 的 Ax',()=>onTables(at152,id=>
        round(weight(opening(id,'AJo').kept.filter(r=>/^A[2-9T]/.test(r.name))))),
        '同樣面對 24 組大過你的 AK、AQ，回到 CO 有 40bb 的這桌，每碰到一組這種牌，開池裡就有約四組半踢腳比你小的 A。翻牌後對手還願意跟注幾次，要看實際牌面。',null,' 組',2)},
      {title:'還要付出多少代價，才有機會看到那張 A？',paragraphs:[
        '這桌 BTN 20bb、SB 10bb、BB 15bb。你跟 2bb，他們都還能推。就算只跟 BTN 一個人打光，輸了也還有 20bb。反過來，若是原本開池的 50bb 也願意繼續，就得重新判斷是否還要跟下去。',
        '碼量相近那桌，CO 只有 24bb。開池方有 26bb，後面三家分別有 32、36、34bb，每一家都能讓你出局。開池裡能壓制的牌少，後面再加注的代價也可能更大。這桌 AJo 幾乎全部棄牌。',
        '對稱碼量桌的跟注 EV 略高於零，加到 6.5bb 也很接近。三列各自對照同一桌棄牌的結果，獎金解的數值不用跨桌相減。'
      ],chart:chart('剩 152 人，CO 拿 AJo 跟 2bb 的 EV 減去棄牌 EV',()=>onTables(['od-11564-UTG+1-CO','od-11617-UTG+1-CO',co[4]],
        id=>gap(id,'AJo','C','F')),
        '跟注的成本都寫 2bb，結果從明顯不值得，到有很好的理由入池。用這兩項一起檢查，後面有誰能再加注，開池的人又可能拿哪些踢腳較小的 Ax 跟注？',null,ev,2)},
      {title:'把 J 換成 T，哪幾手 A 的踢腳就壓過你？',paragraphs:[
        '回到 40bb 的 CO。拿 AJo，AK 和 AQ 一共 24 組比你大。換 ATo，多了 AJ，來到 36 組。再換 A9o，AT 也壓過你，一共 48 組。反過來能壓住的 A，卻從約 108 組變成 96 組、84 組。',
        'ATo 還有九成以上平跟。A9o 已經不跟，偶爾加到 8bb，其餘棄牌。拿 A9o 加注和棄牌幾乎打平，細微差距也可能有收斂誤差。加注多了一個靠對方棄牌直接收池的機會，平跟就得靠翻後打回這筆錢。',
        '把開池者再往前換。剩 152 人，45bb 的 UTG 開到 2bb，扣掉你手裡的 AJo，A2 到 AT 仍約有 75 組。CO 拿 AJo 每次平跟，比棄牌多約 0.080 GTOW EV，加到 8bb 則多約 0.050。UTG 的範圍雖然比 UTG+1 緊，仍有足夠多踢腳較小的 A 值得留下來。'
      ],chart:chart('CO 有 40bb，跟注或加注比蓋牌多多少 EV？',()=>[
        ...['AJo','ATo','A9o'].map(h=>[h+' 跟',gap(co[4],h,'C','F')]),['A9o 加到 8bb',gap(co[4],'A9o','R8','F')]],
        '最後兩列要放在一起看。A9o 少了好幾組會跟注、讓你靠踢腳拿價值的牌，加到 8bb 和棄牌還接近打平，平跟卻已經要少賺了。',null,ev)},
    ],
    rule:'打算平跟不同花的 A，先看踢腳比你大的 A 和比你小的 A 各有多少，再看身後哪一家有能力把你逼出底池。',
    transfer:'同樣剩 152 人，現在改成 45bb 的 UTG 開到 2bb，40bb 的 CO 還有理由跟 AJo 嗎？',
    resolution:'有。UTG 開得少一些，較小的 A 仍有約 75 組。AJo 在這裡全部跟注，跟注和加到 8bb 各自比蓋牌多約 0.080 和 0.050。兩家都能讓你出局，開池緊一點還不足以把平跟變成蓋牌。'
  },
  {
    id:'approach-plus-button',title:'BTN 拿 QJs 推 20bb，開池多出的一百多組牌有多重要？',
    tags:['翻前','ICM','泡沫','非對稱碼量','BTN','UTG','UTG+1','QJs','QTs','全下','棄牌率'],
    focus:'QJs',approachStudy:'approach/far/BTN-UTG+1/152/QJs/jam/160',
    pressurePreset:{track:'far',remaining:152,hero:5,villain:1},
    replayFrom:button[4],nodeIds:[...button,'od-11601-UTG-BTN','t11601-UTG','t11601-UTG+1','od-11564-UTG+1-BTN','od-11617-UTG+1-BTN'],
    holding:'QsJs',
    intro:'千人賽剩 152 人。50bb 的 UTG+1 開到 2bb，其他人棄牌，你在 BTN 拿 Q♠️J♠️。身後兩個盲位剩 10bb、15bb。你有 20bb，翻牌後位置最好，解裡卻超過九成都直接推。',
    question:'開池的人換成 45bb 的 UTG，QJs 怎麼就幾乎全部棄牌了？',
    feedback:'兩家都有能力淘汰你。面對全下，兩家也都只需要再補 18bb。差別可以從一個很具體的地方開始算。假設他們用一模一樣的牌跟注，哪一家會讓你更常直接拿走桌上的 4.5bb？',
    sections:[
      {title:'先找一手理應很像的牌',paragraphs:[
        'QJs 和 QTs 都有一張 Q，拿走三組 QQ、四組 AQ。拿 J 能少撞三組 JJ，拿 T 也能少撞三組 TT。只看這幾手，兩邊擋掉的大牌一樣多。',
        '實際上，面對 UTG+1，QTs 有 99.5% 棄牌。換成 UTG 開，QJs 也約 94% 棄牌。只有 QJs 碰到 UTG+1 這一格，全下特別突出。'
      ],chart:chart('剩 152 人，BTN 面對兩家開 2bb 推到 20bb',()=>versus(['QJs','QTs'],(h,seat)=>rate('od-11601-'+seat+'-BTN','R20',h)),
        '這四個決定都能跟 2bb 或加到 5bb。把價格固定下來，就能同時看到換一張底牌和換一位開池方的影響。','jam')},
      {title:'看起來多了幾分勝率，推了以後還剩多少？',paragraphs:[
        'UTG 約開四分之一，UTG+1 開到三分之一以上。拿 QJs 扣掉自己的牌，按各手開池的頻率加權，UTG 約剩 297 組，UTG+1 卻有約 415 組。這是拿到 QJs 後的估計，沒去猜其他人棄掉哪些牌。',
        '這桌 UTG+1 連 Q9o 都開了六成多。跟他一起在 Q、6、2 的翻牌中頂對，你應該很樂意。但這手有沒有興趣補到 20bb？用整段開池的勝率估被跟的結果，等於把這些可能棄掉的牌也算進去了。'
      ],chart:chart('對手帶著整段開池直接攤牌時，BTN 的單挑估計勝率',()=>versus(['QJs','QTs'],(h,seat)=>percent(opening('t11601-'+seat,h).eq)),
        '兩手對 UTG+1 的勝率都提高。QTs 對 UTG+1 甚至比 QJs 對 UTG 高，兩個情境卻都很少推。要往下算，必須另外指定誰會跟注。')},
      {title:'先讓兩家都只用同樣的 52 組牌跟注',paragraphs:[
        '下面兩張圖是試算。假設兩個盲位都棄牌，開池方只拿 TT 以上、AK、AQ 跟注你的 QJs。五種口袋對原來有三十組，你擋掉六組。再加十六組 AK 和十二組 AQ，總共五十二組。',
        '拿相同的五十二組，分別除以兩家扣掉 QJs 以後的開池組數。只要 UTG+1 多開出來的牌都沒跟注，他就比 UTG 更常把這 4.5bb 留給你。',
        '再試一次。讓對方多跟注 99、88、77 共十八組，再放進 AJs、KQs 各三組，合計七十六組。比起撞上 QQ 或 JJ，遇到 77 到 99 時，翻出 Q 或 J 都有機會反超。'
      ],chart:chart('假設盲位都蓋，52 組或 76 組占各自開池的比例',()=>trial(p=>percent(p)),
        '前兩列和後兩列各自固定一套跟注範圍。UTG+1 若願意拿七十六組跟注，跟注比例就會超過只拿五十二組跟注的 UTG。開得寬不保證更常讓你收池。',null,'%',2)},
      {title:'被跟注時更有機會贏，全下反而少賺',paragraphs:[
        '只有五十二組會跟注全下時，QJs 被跟的估計勝率約 31.7%。擴到七十六組，升到約 35.7%。跟注全下後要投入 20bb，最後底池是原本的 4.5bb，加你的 20bb，再加對方補的 18bb。',
        '用勝率乘上最後的 42.5bb，扣掉自己的 20bb，就是被跟一次平均賺賠多少。沒被跟注時直接賺 4.5bb。按剛才的跟注比例把兩種結果加權，得到每推一次的籌碼 EV。',
        '這裡只拿獎金解的開池範圍做試算，沒算獎金，也沒算盲位跟注全下或多人池。即使四列都賺籌碼，依然不能說四個情境都該推，更不能用這張圖代替對手實際的跟注頻率。'
      ],chart:chart('試算兩個盲位都蓋時，BTN 拿 QJs 推 20bb 的籌碼 EV',()=>trial((p,eq)=>+((1-p)*4.5+p*(42.5*eq-20)).toFixed(3)),
        '同一個位置往下比，多跟注的牌讓你攤牌時比較好打，卻也讓好幾次本來穩拿 4.5bb 的機會，變成得冒著輸掉 20bb 的風險。',null,'bb',2)},
      {title:'回到原解，越怕出局就越常平跟嗎？',paragraphs:[
        '固定 UTG+1 開，純籌碼解的 QJs 有約 94% 平跟。到了剩 250 人，反過來九成五全下。這兩步的非全下 3bet 都是 4.5bb，光是加注尺寸解釋不了這個轉變。',
        '平跟有機會用位置打贏一些弱牌，也把出手的機會留給兩個盲位。推可以逼一部分牌現在就棄牌，像有一張 A 或 K 的牌若放棄，就拿不到原本有機會分走的底池。要知道實際逼走了誰，還得有後面幾家的回應。'
      ],chart:chart('同一桌的 BTN 拿 QJs 對 UTG+1 全下',()=>across(button,id=>rate(id,jam(id),'QJs')),
        '最大的變化出現在純籌碼和第一份獎金解之間。從剩 250 人到剩 152 人，QJs 的推牌頻率反而一直維持在高檔。','jam')},
      {title:'想全下，先和平跟比較，再和棄牌比較',paragraphs:[
        '剩 152 人，QJs 全下的獎金解 EV 是 0.01769，跟注有 0.01566。KTs 推比跟領先更多，推本身卻只比蓋牌高 0.00012。這麼小的差距也可能有收斂誤差。',
        'QTs 跟 JTs 則是跟注已經不划算，推又更差。如果實戰碰到一個開得很寬、卻願意拿更多口袋對跟注的人，先回來檢查自己原本靠多少次直接收池打平，尤其是像 KTs 這種手牌。',
        '同樣剩 152 人，改用對稱碼量 30bb，或是 BTN 32bb 對 UTG+1 26bb，BTN 的 QJs 都每次平跟。全下得冒更多籌碼的風險，眼前能直接拿走的仍是 4.5bb。第二桌如果只剩 UTG+1 跟注，BTN 推出的 32bb 會退回 6bb。'
      ],chart:chart('面對 UTG+1，BTN 推 20bb 的 EV 減去平跟 EV',()=>byHand(['QJs','QTs','KTs','JTs'],h=>gap(button[4],h,'R20','C')),
        'KTs 那一列看起來最適合推，部分原因是跟注本身就差。要選擇能賺最多的行動，記得把棄牌這個零點也放回來。',null,ev)},
    ],
    rule:'比較兩個開池位置，先固定一套跟注範圍看分母，再放寬跟注範圍，重算被跟注時的勝率。最後回到原解比較推、跟注和棄牌。',
    transfer:'一樣剩 152 人，對稱碼量桌 BTN 有 30bb，另一桌 BTN 有 32bb，QJs 面對 UTG+1 也都推嗎？',
    resolution:'兩桌都是平跟。BTN 要往前推更多籌碼，立即能贏的仍只有 4.5bb。若只剩 32bb 的 BTN 對 26bb 的 UTG+1，超出的 6bb 會退回。開池方的範圍、後面兩家的籌碼也一起改了，20bb 這個打法沒有直接搬過去的理由。'
  },
  {
    id:'approach-plus-small',title:'SB 只有 10bb，拿 AA 加到 9.9bb 跟加到 4bb 差在哪？',
    tags:['翻前','ICM','泡沫','非對稱碼量','SB','UTG+1','AA','KK','3bet','全下'],
    focus:'AA',approachStudy:'approach/far/SB-UTG+1/160/AA/raise/152',
    pressurePreset:{track:'far',remaining:160,hero:6,villain:1},
    replayFrom:small[3],nodeIds:[...small,'cold-11601-UTG-SB','t11601-UTG','t11601-UTG+1',
      'fu-11588-UTG+1-R9.9-back','fu-11588-UTG+1-back','fu-11601-UTG+1-back',
      'iv-11601-UTG+1-SB-R4-F','iv-11601-UTG+1-SB-R4-F-R10'],
    focusByNode:{'fu-11588-UTG+1-R9.9-back':'A9o','fu-11588-UTG+1-back':'A9o','fu-11601-UTG+1-back':'66',
      'iv-11601-UTG+1-SB-R4-F':'KQo','iv-11601-UTG+1-SB-R4-F-R10':'A9s'},
    holding:'AsAh',
    intro:'千人賽剩 160 人。50bb 的 UTG+1 開到 2bb，其他人棄牌，你在小盲拿 A♠️A❤️。你只有 10bb，大盲還有 15bb。打開比較圖，AA 有五成七的非全下加注。這麼短，難道還常常留一半等翻牌再打？',
    question:'再往錢圈靠近一點，AA 的非全下加注升到幾乎百分之百。這兩次加注，真的是同一種打法嗎？',
    feedback:'先看加完注還剩多少籌碼。剩 160 人，AA 大多留了 0.1bb 或直接打光。剩 152 人，這手幾乎每次都留足 6bb。只盯著圖上同一個顏色，會低估策略變了多少。',
    sections:[
      {title:'先把同一個顏色拆成兩個尺寸',paragraphs:[
        '小盲已經下了 0.5bb。加到 4bb 要再放 3.5bb，加到 9.9bb 要補 9.4bb。這兩個選擇都算在非全下加注裡，只有加到 10bb 才會進到全下那一欄。',
        '假設大盲棄牌，開池方願意跟。加到 4bb，對手再跟 2bb，翻牌底池 10bb，你後手還有 6bb。加到 9.9bb，對手得補 7.9bb，底池已經 21.8bb，你卻只剩 0.1bb。',
        '這個 0.1bb 還能不能留下來，取決於接下來的行動。如果直接打光，對手跟了就能看完五張公共牌。加到 9.9bb，雙方都還有籌碼，就還有下一次的決定。',
        '剩 160 人時，AA 真正願意留下至少 6bb 的頻率只有約 0.14%，其中平跟約 0.03%、加到 4bb 約 0.11%。不要把加到 9.9bb 的那五成多也算成慢打。'
      ],chart:chart('剩 160 人，小盲整個範圍分別加到多少？',()=>['R4','R9.9','R10'].map(code=>[
        '加到 '+code.slice(1)+'bb',+(100*nodes[small[3]].actions.find(a=>a.code===code).freq).toFixed(4)]),
        '加到 4bb 只占全部手牌的 0.0008%。看到約 6.26% 非全下加注，幾乎都來自加到 9.9bb，只留一點點籌碼。',['raise','raise','jam'])},
      {title:'AA 和 KK 的確分得不一樣，要照著分嗎？',paragraphs:[
        'AA 約 57% 加到 9.9bb，約 43% 全部直接推。KK 反過來，較常直接推。如果急著解釋，很容易就想到 AA 不怕翻出高張，KK 想先逼掉一些帶 A 的牌。',
        '把 EV 翻出來看。AA 加到 9.9bb 的獎金解 EV 是 2.46030，全下反而略高，有 2.46677。KK 加到 9.9bb 和全下分別是 1.76230 和 1.76203。兩手牌比較常選的那個尺寸，EV 都略低一些。',
        '看大盲棄牌後，UTG+1 拿 A9o 怎麼辦。面對 9.9bb，他每次都再加到 10bb，讓小盲決定最後的 0.1bb。面對直接推，他每次都跟。兩次他都補了 8bb，只有後一次能確定馬上攤牌。',
        '換成 UTG+1 拿 A4s，對 9.9bb 棄牌 64.72%，對 10bb 反而只棄 55.56%。兩個尺寸帶來的牌不同，不能預設多放 0.1bb 就能逼走更多牌。'
      ],chart:chart('剩 160 人，同一手牌分到兩個大尺寸的比例',()=>['AA','KK'].flatMap(h=>
        ['R9.9','R10'].map(code=>[h+' 到 '+code.slice(1)+'bb',rate(small[3],code,h)])),
        '兩個價格只差 0.1bb，混合比例也可能受求解收斂精度影響。先分清楚對手還能不能再加，再看有哪些牌會棄牌。',['raise','jam','raise','jam'])},
      {title:'想知道有多少牌願意打大，先把兩個大尺寸加回去',paragraphs:[
        '前面三份解和最後一份都只有加到 4bb 和全下兩種加注。剩 160 人多了 9.9bb。如果問題是小盲有多少牌願意把至少 9.9bb 放進去，就可以把這個尺寸也算進來。',
        '這樣看，剩 180 人到剩 160 人，大尺寸只減少不到 1%。如果只看全下，卻會從接近 15% 突然掉到不到 8%，接著又回升。兩個讀法的差別，全在那一格 9.9bb。'
      ],chart:chart('小盲面對 UTG+1，投入至少 9.9bb 的整體比例',()=>across(small,id=>
        percent(nodes[id].actions.reduce((sum,a)=>sum+(a.jam||a.code==='R9.9'?a.freq:0),0))),
        '剩 152 人，大尺寸降到約 11%。另外挑幾手牌加到 4bb 的打法，這時候才值得仔細看。',['jam','jam','jam','raise','jam'])},
      {title:'剩 152 人，加到 4bb 的約十三組牌裡有六組 AA',paragraphs:[
        '現在把加到 4bb 的手牌攤開來。每手能拿到的組數，乘上它加到 4bb 的比例。AA 六組幾乎全進來。A9o 有十二組，即使只拿約 9% 加注，也能貢獻一組多。',
        '全部合起來約 12.7 組，其中 AA 占了 47%。另一端還有 A9o、A8o。小盲拿這兩手牌時，分別看開池方或大盲，手上那張 A 都讓對方可能拿到的 AA 從六組減到三組，AK 也少了四組。',
        '拿 A9o 加到 4bb 比棄牌少 0.00109 獎金 EV，直接推卻少 0.08504。加到 4bb 還剩 6bb，對手再加注時仍然能棄牌。這兩手不同花 A 都有九成以上直接棄牌，不能因為它們偶爾會加到 4bb 就每次都加。'
      ],chart:chart('剩 152 人，小盲加到 4bb 的牌怎麼組成？',smallRaises,
        '拿到 A9s 時，加到 4bb 的比例比 A9o 高。不過 A9s 只有四組，放進這段範圍的實際牌量反而略少。','raise',' 組')},
      {title:'AA 留 6bb，KK 和 AKs 卻直接推',paragraphs:[
        '小盲拿 KK 或 AKs 會直接推 10bb。大盲棄牌以後，UTG+1 拿 A5o 每次都棄，拿 KQo 和 66 卻每次都跟。66 跟注比棄牌多 0.29845 獎金 EV。拿 AKs 直接推能向 KQo 拿價值，卻打不掉暫時領先的 66。換成 KK，兩手都願意跟正是小盲想看到的結果。',
        '再看小盲只加到 4bb、大盲棄牌的情況。UTG+1 拿 KQo 只要補 2bb，反而有 60.62% 棄牌。小盲這次幾乎一半是 AA，KQo 一組都沒擋到。拿 A2s 則少了三組 AA，面對 4bb 每次都再加到 10bb，遇到小盲直接推卻每次都棄牌。',
        '這就是 AA 只加到 4bb 的一個好處，能讓本來會棄牌的 A2s 主動打光。換成小盲拿 A9s，也會跟完最後 6bb，A9o 卻每次都棄。同樣留了 6bb，拿 AA 想等對手再加注，拿 A9o 則是希望直接贏下底池。'
      ],chart:chart('剩 152 人，小盲加到 4bb 的 EV 減去推到 10bb 的 EV',()=>byHand(['AA','KK','AKs','A9s'],h=>gap(small[4],h,'R4','R10')),
        'AA 加到 4bb 比直接推多約 0.020 獎金 EV，這組解沒有拿 AA 直接推。KK 和 AKs 都偏向推，A9s 兩個選擇幾乎打平。',null,ev)},
      {title:'位置只換一格，先調整邊界的牌',paragraphs:[
        '仍是剩 152 人。改成 45bb 的 UTG 開 2bb，AA 還是幾乎全加到 4bb。換成 A8s、KJs，面對 UTG 幾乎都棄牌，面對 50bb 的 UTG+1 卻又幾乎都推。',
        '兩人開池頻率分別約 25% 和 35%。KJs 能擋到 KK、JJ 和 AK，A8s 主要擋 AA 和強 A。對手開得寬，若多出來的牌不願意跟注全下，這些手牌更容易靠直接收池補足攤牌時的劣勢。'
      ],chart:chart('小盲有 10bb，面對兩家開池直接推',()=>versus(['A8s','KJs'],(h,seat)=>
        rate(seat==='UTG'?'cold-11601-UTG-SB':small[4],'R10',h)),
        '兩個開池方都能淘汰你，後面的大盲也一樣有 15bb。面對前位開池，記得再確認是哪一家，特別是靠近入池邊界的同花牌。','jam')},
    ],
    rule:'看短碼的 3bet，先把尺寸換成加完剩多少，再決定要合計哪些動作。要研究留下來打翻牌的牌，就把 4bb 單獨拉出來。',
    transfer:'剩 160 人，AA 有超過一半沒直接推，能拿這個數字當作慢打的比例嗎？',
    resolution:'AA 平跟約 0.03%，加到 4bb 約 0.11%。真正留下至少 6bb 的兩種打法加起來才約 0.14%。如果想學 AA 怎麼用小尺寸拿價值，換到剩 152 人那手會更清楚。'
  },
];
