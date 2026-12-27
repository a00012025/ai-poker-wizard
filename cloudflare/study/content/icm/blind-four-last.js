import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {raiseCallShares,jointFolds} from '../preflop/joint-folds.js';

const tags=['翻前','ICM','非對稱','泡沫','BTN','SB','BB','10bb'];
const ev=' GTOW EV';
const first='cold-9572-BTN-SB';
const [big,back,third,final,short,both]=['small','back','third','final','short','both'].map(k=>'response-9572-'+k);
const endings=[final,short,both];
const opponents=['BTN','BB','兩家'];
const three=read=>endings.map((id,i)=>[opponents[i],read(id,i)]);
const vsOne=(h,i)=>versus(i?big:back,h,i?'R15':'R10');
const either=where=>percent(raiseCallShares(big,third,'4s4d',where).either);

// The button has caught up to 10, the BB has put in 15, or both have put in 15.
// Only chips matched up to the small blind's ten can be won by that player.
const need=6;
const eligible=(id,i)=>nodes[id].pot+need-[0,5,10][i];

const nine={
  id:'blind-four-nine',title:'小盲拿 K9s 剩 6bb，多一個人跟注，怎麼反而要棄牌？',
  focus:'K9s',holding:'Ks9s',tags:[...tags,'K9s','A6o','44','主池','邊池'],
  pressurePreset:{track:'far',remaining:250,hero:6,villain:5},
  nodeIds:[first,'t9572-BTN',big,back,third,...endings],
  intro:'千人賽剩 250 人。BTN 有 20bb，開到 2bb。你在小盲有 10bb，拿 K♠️9♠️ 加到 4bb。大盲有 15bb，想一下接下來最常遇到的幾種情況。',
  question:'大盲棄牌，BTN 加到 10bb，你會跟嗎？換成大盲全下，BTN 棄牌呢？如果 BTN 也跟注了，你還要再補一樣的 6bb，哪一種情況最想跟？',
  feedback:'K9s 在前兩種情況都跟注，只有第三種幾乎每次都棄牌。把 K9s 換成 44，三種情況卻都跟。要了解差別，先弄清楚兩家各拿哪些牌走到這裡。',
  sections:[
    {title:'BTN 跟到 4bb 和跟到 15bb，差在哪？',paragraphs:[
      '先看原本的選擇。K9s 約六成直接全下，約四成加到 4bb，兩者的 EV 很接近。以下只討論已經加到 4bb 的這一部分。投入的 4bb 已經在底池裡，現在要決定的是剩下 6bb 怎麼打。',
      '大盲很少再加注。大盲棄牌以後，BTN 有三個選擇。除了棄牌跟加到 10bb，還有約兩成會跟到 4bb，留 6bb 有效籌碼打翻後。',
    ],chart:chart('小盲加到 4bb，大盲先決定。後三列只看大盲棄牌後的 BTN',()=>[
      ['BB 全下',rate(big,'R15')],['BTN 棄牌',rate(back,'F')],['BTN 跟注',rate(back,'C')],['BTN 加到 10',rate(back,'R10')]],
      'BTN 加到 10bb 就能讓小盲決定要不要打光。BTN 自己還有 10bb。',['jam','fold','call','raise'])},
    {title:'大盲先全下，BTN 的 KJs 還願意跟嗎？',paragraphs:[
      '大盲棄牌時，BTN 的 KJs 面對 4bb 約四分之三跟注，其餘幾乎都加到 10bb。換大盲全下，BTN 丟掉全部的 KJs。光是這手牌，兩種情況的差別就很大。',
      'BTN 原本只要再補 2bb，翻後還有位置。現在要多放 13bb，輸給大盲只剩 5bb。就算小盲棄牌，也得先贏過大盲的全下範圍。',
    ],chart:chart('大盲推到 15bb，BTN 會跟哪些牌？',()=>[
      ...['TT','KJs','88'].map(h=>[h+' 跟注',rate(third,'C',h)]),['整體跟注',rate(third,'C')],['整體棄牌',rate(third,'F')]],
      '走到這裡，BTN 拿 TT 每次都跟注。88 本來就很少開到 2bb，剩下這些 88 也幾乎都棄牌。BTN 開到 2bb 的牌，最後只跟了約兩成。',['call','call','call','call','fold'])},
    {title:'底池雖然有 41bb，你贏得到多少？',paragraphs:[
      '第一種，大盲棄牌，BTN 加到 10bb。你補完之後，兩人各 10bb，加上大盲和前注，總共 22bb。',
      '第二種，大盲全下，BTN 棄牌。大盲多出的 5bb 會退回去，BTN 開池的 2bb 留在裡面，所以你能贏的底池是 23bb。',
      '第三種，大盲全下，BTN 跟注。你補完，桌上會有 41bb。BTN 和大盲各多出的 5bb 另外形成 10bb 的邊池，你只能爭 31bb 的主池。',
    ],chart:chart('小盲再補 6bb，跟注後自己能爭的底池',()=>three(eligible),
      '第三種就算小盲拿到最大牌，也只能贏走 31bb。邊池要由另外兩人比大小。','call','bb',2)},
    {title:'先假設只看籌碼，第三種的確最便宜',paragraphs:[
      '把 6bb 除以跟完能爭的底池，前兩種都要有約四分之一的 equity。多一個人跟注，門檻降到約 19%。如果誤用 6 除以 41，會算成不到 15%。',
      '三人池的跟注門檻更低，但你得同時贏過兩家才能獨拿主池。多一個對手之後，你的權益還夠跟嗎？而且對小盲來說，棄牌還有 6bb，跟注輸了就出局。只用籌碼算的門檻，還沒有考慮這一點。',
    ],chart:chart('只看 Chip EV，跟注至少要多少 equity？',()=>three((id,i)=>percent(need/eligible(id,i))),
      '這是用底池賠率算出的損益兩平點。判斷比賽中的跟注，還要看 ICM 下跟注和棄牌的 EV 差。','call')},
    {title:'同樣加到 4bb，最後有多常跟注？',paragraphs:[
      '先不挑手牌。只剩 BTN 時，小盲幾乎全部跟注。只剩大盲時，即使底池大了 1bb，已經有一小部分手牌想棄牌。',
      '再看兩家都打到 15bb。小盲拿到最好的底池賠率，反而棄了約三分之二。這就值得把小盲的牌拆開來看。',
    ],chart:chart('對手打到至少 10bb，小盲原本加到 4bb 的牌有多常跟注？',()=>three(id=>rate(id,'C')),
      '只看小盲已經加到 4bb 的那一段。原本直接全下的牌，不會再遇到這個決定。','call')},
    {title:'K9s 要等到兩家都繼續才棄牌，A6o 呢？',paragraphs:[
      'K9s 遇到大盲全下、BTN 棄牌，跟注比只對上 BTN 時更有利。兩家都繼續才變成棄牌。A6o 早一步，只對上大盲就多半棄牌了。',
      '44 剛好相反。只對上大盲時跟注優勢最大，兩家都繼續時優勢縮得很小，仍然幾乎每次都跟。圖裡先看正負，再看同一手換對手之後差多少。',
    ],chart:chart('小盲跟注比棄牌多多少 EV？每手依序對 BTN、大盲、兩家',()=>['K9s','A6o','44'].flatMap(h=>
      endings.map((id,i)=>[h+' 對'+opponents[i],gap(id,h,'C','F')])),
      'A6o 只對大盲時還有約 3% 跟注。這類低頻混合可能受收斂誤差影響，不需要刻意模仿。',null,ev)},
    {title:'大盲推了很多 Ax，對誰最不利？',paragraphs:[
      '大盲的全下範圍有 ATo、AJo、AQo、AKo，還有不少同花 Ax。拿 A6o 可以擋掉其中一些組合，可是現在大盲已經推了。真的遇到這些牌，翻出 A 往往還是落後。',
      '換成 44，對手拿兩張高牌時，你原本就領先。拿 K9s 對到 AQ、AJ，K 跟 9 也都可能幫你反超。把自己的兩張牌扣掉，分別看對上兩個加注範圍的單挑 equity。',
    ],chart:chart('同一手牌單挑，對 BTN 加到 10bb、對大盲全下的 equity',()=>['A6o','K9s','44'].flatMap(h=>
      [0,1].map(i=>[h+' 對'+opponents[i],percent(vsOne(h,i).eq)])),
      'A6o 少了約 2.4 個百分點，44 卻多了約 4.4 個百分點。這裡單獨拿各家的範圍比較，沒有用其他玩家的棄牌再調整牌張分布。','call')},
    {title:'兩家都繼續，44 還能跟，是因為常常領先嗎？',paragraphs:[
      '把自己的兩張 4 拿掉，按大盲全下和 BTN 跟注的頻率配對，兩家不能拿到同一張牌。算完會發現，約四次有三次，至少一家拿著比 44 大的口袋對子。',
      '所以不能把 44 的跟注解釋成「對手各拿兩張高牌，我有一對」。遇到大對子時，兩張 4 幾乎都還在牌堆裡。遇到 AK 對 AQ 這類組合，兩家又會共用一部分能反超你的牌。44 還有機會一次贏兩家，主池也多了 8bb。',
      '這些因素解釋了要看哪些牌。最後能不能跟，仍以這個三人局面的 EV 為準。44 只多出很少的 EV，換一桌如果 BTN 少跟幾手兩張高牌，這個邊界就值得重算。',
    ],chart:chart('小盲拿 44，另外兩家至少有一家拿著這類牌的機率',()=>[
      ['比 44 大的對子',either(h=>['AA','KK','QQ','JJ','TT','99','88','77','66','55'].includes(h))],['AA 或 KK',either(h=>h==='AA'||h==='KK')],['至少一張 A',either(h=>h.startsWith('A'))]],
      '兩家的對子最低到 88。三列會重疊，沒有把更前面的棄牌算進去。這是對手的牌型分布，不能當成 44 的勝率。','call')},
  ],
  rule:'小盲已經加到 4bb，先把自己贏不到的邊池扣掉。再分清楚誰先全下、另一家用什麼牌跟注，最後才看自己的牌對上這兩段範圍還剩多少 equity。',
  transfer:'如果大盲推到 15bb，BTN 棄牌，你拿 A6o。看到自己只差 6bb，還能用「剛才本來就想跟 BTN」當理由跟注嗎？',
  resolution:'大盲推的 Ax 有不少會主導 A6o。即使能爭的底池比單挑 BTN 時多了 1bb，A6o 在這裡仍約 97% 棄牌。換成 44 或 K9s，兩手都會跟注。',
};

const field=['9572','9524','11588','11601'].map((i,index)=>{
  const table=tables.find(t=>t.id==='t'+i);
  return {
    table,label:'剩 '+table.remaining+' 人',
    button:table.id+'-BTN',
    sb:(i==='9524'?'od-':'cold-')+i+'-BTN-SB',
    tenBB:'cold-'+i+'-BTN-BB',tenButton:'cold-'+i+'-BTN-back',
    fourBB:index?'response-'+i+'-R4-BB':big,
    fourButton:index?'response-'+i+'-R4-BTN':back,
    last:index?'response-'+i+'-four-last':final,
  };
});
const sequence=read=>field.map(t=>[t.label,read(t)]);
const later=field.slice(1);
const ace='As2d';
const headsUp=(t,h)=>percent(versus(t.fourButton,h,'R10').eq);
const risk=(t,hero,villain)=>percent(t.table.rp[hero*t.table.stacks.length+villain]);
const deuce={
  id:'blind-four-deuce',title:'A2o 的勝率從 31% 漲到 42%，為什麼跟注反而越虧？',
  focus:'A2o',holding:ace,tags:[...tags,'A2o','KJo','風險溢價','3bet'],
  pressurePreset:{track:'far',remaining:160,hero:6,villain:5},
  nodeIds:[field[2].sb,...field.filter((_,i)=>i!==2).map(t=>t.sb),
    ...field.flatMap(t=>[t.button,t.tenBB,t.tenButton,t.fourBB,t.fourButton,t.last])],
  intro:'千人賽，BTN 20bb 開到 2bb。小盲有 10bb，拿 A♠️2🔷 加到 4bb。大盲 15bb 棄牌，BTN 加到 10bb。小盲再補 6bb 就能爭 22bb 的底池。',
  question:'如果告訴你這手 A2o 只要 27% 多一點的 equity 就能賺籌碼，而且越靠近泡沫，對上 BTN 的勝率還越高，你會從哪個階段開始跟注？',
  feedback:'四個階段裡，只有剩 250 人時會跟。當時 A2o 的勝率最低。剩 152 人時，A2o 的勝率反而最高，跟注卻虧最多。先把加到 4bb 和補最後 6bb 這兩個決定分開。',
  sections:[
    {title:'同樣開到 2bb，BTN 的範圍已經換了一次',paragraphs:[
      '比較這四個階段時，桌上都是八人，BTN 都有 20bb，兩個盲位也一直是 10bb、15bb。光看身後，BTN 能淘汰兩個盲位，卻不會因為輸給其中一人就出局。越接近泡沫，盲位越不願意打光，BTN 就越有理由擴大開池範圍。',
      '這裡只看 BTN 開到 2bb 的牌。BTN 也能直接加到 15bb，讓兩個盲位決定要不要打光。把兩個尺寸合併，就看不出小盲這次面對哪些牌。',
    ],chart:chart('前面都棄牌，BTN 有多常開到 2bb？',()=>sequence(t=>rate(t.button,'R2')),
      '從剩 250 人到 152 人，光是開到 2bb 就從約 16% 增加到約 40%。這才是小盲有機會加到 4bb 的範圍。','raise')},
    {title:'BTN 越開越多，小盲就越常拿 A2o 加到 4bb 嗎？',paragraphs:[
      '剩 250 人，小盲直接推就有不錯的 EV，十二組 A2o 只有約半組加到 4bb。剩 180 人，突然有超過十組用這個尺寸。',
      '如果原因只有「BTN 開得寬，可以拿 A 當阻擋牌」，接下來應該放更多組進去。結果剩 160 人時降到七組左右，剩 152 人時只剩一組多。少掉的牌去哪了？剩 152 人時，小盲拿 A2o 接近九成直接棄牌。',
    ],chart:chart('面對 BTN 開到 2bb，小盲的 A2o 有多常加到 4bb？',()=>sequence(t=>rate(t.sb,'R4','A2o')),
      '一開始 A2o 大多直接全下，中間改成加到 4bb，最後多半棄牌。只整理成「泡沫前多偷盲」會漏掉最後一次變化。','raise')},
    {title:'先看有多常能直接拿下底池',paragraphs:[
      '假設小盲拿著 A2o。扣掉這兩張牌，列出大盲和 BTN 能同時拿到的手牌，再用各自的行動頻率估計兩家都棄牌的機率。這裡沒有再估算更前面幾家棄掉的牌。',
      '加到 4bb，兩家都棄牌的機率一路上升。推到 10bb，兩家都棄牌的機率增加得更快。剩 152 人時，推到 10bb 已經有七成以上能直接拿下底池。',
      '可是小盲這時拿 A2o 幾乎不推。推完只要一家跟注，就得拿全部 10bb 去攤牌。加到 4bb 至少有機會在對手再加注後留下 6bb。這個選項值多少，取決於輪回來時會怎麼打。',
    ],chart:chart('小盲拿 A2o 加注後，大盲和 BTN 都棄牌的估計機率',()=>field.flatMap(t=>[
      [t.table.remaining+' 人・4bb',percent(jointFolds(t.fourBB,t.fourButton,ace))],
      [t.table.remaining+' 人・10bb',percent(jointFolds(t.tenBB,t.tenButton,ace))]]),
      '同一階段兩個尺寸成對看。剩 160 人另有加到 9.9bb，這裡只比四個階段都有的尺寸。','fold')},
    {title:'如果加到 4bb，有多常會被要求打光？',paragraphs:[
      '先看大盲。四張桌子都不到一成會推。真正經常要小盲打光的人是 BTN。大盲棄牌以後，BTN 約四成加到 10bb，從剩 250 人到 152 人都差不多。',
      'BTN 確實棄得更多，但有一部分來自減少平跟。小盲加到 4bb 以後，仍然經常要決定最後 6bb 跟不跟。',
    ],chart:chart('全範圍比較。大盲推到 15bb，或大盲棄牌後 BTN 加到 10bb',()=>field.flatMap(t=>[
      [t.table.remaining+' 人・BB',rate(t.fourBB,'R15')],[t.table.remaining+' 人・BTN',rate(t.fourButton,'R10')]]),
      '每一對的第二列只看第一家棄牌後的 BTN，兩列不能直接相加。這張圖看整個範圍，沒有先指定小盲拿 A2o。',['jam','raise','jam','raise','jam','raise','jam','raise'])},
    {title:'同樣約四成加到 10bb，這四成裡面的牌差很多',paragraphs:[
      'BTN 最初開到 2bb 的範圍變寬，再拿其中約四成加到 10bb，小盲遇到的牌自然也變了。剩 250 人，BTN 拿 KJo 只有約四分之一加到 10bb。剩 152 人，走到這裡的 KJo 和 KTo 都這樣打，連 T5s 都會混一些。',
      '拿 A2o 碰到 AJo，踢腳往往輸掉。碰到 KJo 或 T5s，反而是 A high 暫時領先。把所有牌按加注後剩下的組合加權，差別有多大？',
    ],chart:chart('A2o 對 BTN 加到 10bb 的範圍，單挑有多少 equity？',()=>sequence(t=>headsUp(t,'A2o')),
      '扣掉 A2o 佔用的牌，單獨和 BTN 的加注範圍比較，未額外推算棄牌。四個結果都超過純籌碼的 6 ÷ 22。','call')},
    {title:'再看小盲輸掉最後 6bb 的代價',paragraphs:[
      '棄牌，小盲能留下 6bb。跟注獲勝，拿到 22bb。剩 250 人，從 6bb 變成 22bb 對接下來的比賽很有幫助。但越靠近泡沫，光靠這 6bb 也越有機會等到別人先出局。',
      '把視角換到 BTN。就算小盲跟注而且贏了，BTN 還有 10bb。兩家都冒了風險，輸掉以後的處境差很多。',
    ],chart:chart('這四張桌子，小盲對 BTN 的風險溢價',()=>sequence(t=>risk(t,6,5)),
      '這是開打前兩人打光時的風險指標，單位是百分點。小盲已經投入 4bb，不能把這個數字直接加到 27.27% 上。',null,' 個百分點')},
    {title:'這次到底跟不跟，回頭看最後一個決定',paragraphs:[
      '現在固定大盲棄牌、BTN 加到 10bb。小盲拿 A2o，直接比較「補 6bb」跟「留下 6bb」。剩 180 人，跟注的 EV 已經低於棄牌。',
      '這就解釋了小盲為什麼會在剩 180 人時大量用 A2o 加到 4bb。可以讓兩家都棄牌，有機會對上平跟的牌打翻後，還能在 BTN 再加注時棄牌。等到剩 152 人，小盲加到 4bb 跟直接棄牌的 EV 已經差不多了。',
    ],chart:chart('面對 BTN 加到 10bb，小盲 A2o 跟注減掉棄牌的 EV',()=>sequence(t=>gap(t.last,'A2o','C','F')),
      '這個差值是在已經加到 4bb 之後算的。剩 152 人在這一步跟錯，損失遠比第一步偶爾加到 4bb 大。',null,ev)},
    {title:'如果換成 KJo，還是加注後棄牌嗎？',paragraphs:[
      '剩 180、160、152 人，小盲都有一部分 KJo 加到 4bb。BTN 再加到 10bb，這些 KJo 全部跟注。',
      'KJo 遇到 AQ、AT，K 跟 J 都可能反超。遇到 KTo 或 K9o，還能主導對手。換成 A2o，對上 AQ 跟 AT 容易被主導，對上 KTo 也得躲兩張高牌。',
    ],chart:chart('對上 BTN 加到 10bb 的範圍，A2o 和 KJo 的單挑 equity',()=>later.flatMap(t=>
      ['A2o','KJo'].map(h=>[t.table.remaining+' 人・'+h,headsUp(t,h)])),
      '越靠近泡沫，兩手的勝率都提高。每次 KJo 都比 A2o 多約五到六個百分點。剩 250 人時，小盲 KJo 直接推，沒有這一步。','call')},
    {title:'換個角度，BTN 真正讓哪些牌難受？',paragraphs:[
      '剩 180 人，A2o 常加到 4bb 又棄牌，KJo 跟得很舒服。到了剩 152 人，A2o 已經很少出現，KJo 即使有將近 47% 的 equity，跟注的優勢也小了很多。',
      '實戰如果你在 BTN，看到小盲用一樣的尺寸加注，先想加完還能棄掉哪些牌。如果他會這樣打的弱 Ax 很少，卻常用大對子等你再加注，拿 T5s 這種牌冒險的理由就弱了。',
    ],chart:chart('小盲 KJo 面對 BTN 加到 10bb，跟注比棄牌多多少 EV？',()=>later.map(t=>[t.label,gap(t.last,'KJo','C','F')]),
      '剩 152 人時，KJo 還能跟，但和剩 160 人相比，跟注的優勢已經明顯縮小。',null,ev)},
  ],
  rule:'接近泡沫時，把「這手牌有沒有機會讓兩家棄牌」和「被再加注還跟得起嗎」分開問。兩家棄得更多、自己被再加注時的 equity 更高，仍然可能同時更少加注、更少跟注。',
  transfer:'只知道小盲的 A2o 對 BTN 有 41.74% 的 equity，還少了哪個資訊才能決定要不要跟？',
  resolution:'先看棄牌還能留多少籌碼，以及距離泡沫還有多遠。這桌剩 152 人，棄牌能保留 6bb，跟注一輸就出局。就算跟注能賺籌碼，A2o 仍然每次都棄牌。',
};

const blindCalls=field.map(t=>({
  ...t,small:'fu-'+t.table.id.slice(1)+'-BTN-R15-SB',big:t.button.replace('-BTN','-BB-BTN-jam'),
}));
const blindPair=(t,label,read)=>[
  [label+'・SB',read(t.small,6)],[label+'・BB',read(t.big,7)],
];
const facingFifteen=read=>blindCalls.flatMap(t=>blindPair(t,t.table.remaining+' 人',(id,seat)=>read(id,t,seat)));
const [,,near,last]=blindCalls;
const callEdge=(id,h)=>gap(id,h,'C','F');
const sevens={
  id:'blind-four-sevens',title:'BTN 直接加到 15bb，為什麼小盲跟得了 77，大盲卻要棄牌？',
  focus:'77',holding:'7s7d',tags:[...tags,'15bb','77','A9o','KJs','風險溢價'],
  pressurePreset:{track:'far',remaining:160,hero:7,villain:5},
  nodeIds:[near.small,...blindCalls.flatMap(t=>[t.button,t.big,...(t===near?[]:[t.small])])],
  intro:'千人賽剩 160 人，前面都棄牌，BTN 有 20bb，直接加到 15bb。小盲有 10bb，拿 7♠️7🔷 每次都跟。換一局，小盲棄牌，大盲有 15bb，拿同一手 77 卻每次都棄牌。',
  question:'大盲跟了就能單挑，小盲跟了還有大盲沒表態。為什麼會是小盲跟得比較寬？',
  feedback:'小盲拿到的底池賠率比較好。更有趣的是，越靠近泡沫，這個價格差距都沒變，跟得比較寬的人卻從小盲換成大盲。先找出在哪些手牌上會看到這個變化。',
  sections:[
    {title:'先確認這次 BTN 真的加到 15bb',paragraphs:[
      '這桌 BTN 有 20bb，只要加到 15bb 就能讓兩個盲位打光。BTN 自己還有 5bb，這和 BTN 只剩 15bb、自己也可能出局的比賽情境有差。',
      '把同一組碼量放到四個階段。剩 180 人那張桌子比較特別，BTN 還有約 9.4% 加到 14.9bb。大盲跟完可以留下 0.1bb，不能直接當成跟注 15bb 的例子。',
    ],chart:chart('前面都棄牌，BTN 直接開到 15bb 的頻率',()=>sequence(t=>rate(t.button,'R15')),
      '剩 180 人，把 14.9bb 算進去，兩個大尺寸合計接近 23%。下面只比較真的加到 15bb 的那部分牌。','raise')},
    {title:'把小盲和大盲放在一起看',paragraphs:[
      '比較兩種互斥的情況。第一種輪到小盲，身後還有人。第二種小盲已經棄牌，輪到大盲。不能把兩列加起來當成 BTN 被跟注的機率。',
      '剩 250、180、160 人，都是小盲跟得比較多。到剩 152 人，大盲的跟注率竟然從約 10% 增加到 11%，小盲卻縮到不到 9%。',
    ],chart:chart('面對 BTN 直接加到 15bb，小盲和大盲的跟注率',()=>facingFifteen(id=>rate(id,'C')),
      '最靠近泡沫的兩個階段，BTN 開到 15bb 的比例從約 27% 變成 36%。小盲仍繼續收緊，大盲反而多跟了一些。','call')},
    {title:'先用口袋對子記住大概的邊界',paragraphs:[
      '小盲剩 10bb。比賽剩 250 人時，小盲拿 33 幾乎都棄牌，拿 44 每次都跟。剩 180 人時，44 也要棄，55 還能跟。再靠近泡沫，66 先跟不下去，接著是 77。',
      '如果只記「泡沫前要收緊」，很容易把這幾手混在一起。先用 44、55、77、88 記住四個階段的跟注邊界，再對照大盲。',
    ],chart:chart('小盲對 BTN 的 15bb 開池，各階段第一手高頻跟注的口袋對子',()=>blindCalls.map((t,i)=>{
      const h=['44','55','77','88'][i];
      return [t.table.remaining+' 人・'+h,rate(t.small,'C',h)];
    }),'剩 152 人，88 約 93% 跟注，EV 已經很接近棄牌。這些邊界只適用這組碼量和開池尺寸。','call')},
    {title:'小盲的 55 和 77，為什麼不能直接搬給大盲？',paragraphs:[
      '挑兩個剛好會做出相反決定的例子。剩 180 人的 55、剩 160 人的 77，小盲跟注都只比棄牌好一點。換到大盲，兩次跟注都變成負 EV。',
      '同一桌的開池範圍沒換，只換了自己坐的位置。先把小盲身後還有人這件事擺一邊，分別算如果最後都是跟 BTN 單挑，兩個位置要拿多少錢進去。',
    ],chart:chart('同樣的手牌，兩個盲位跟注相對棄牌的 EV',()=>[[blindCalls[1],'55'],[near,'77']].flatMap(([t,h])=>
      blindPair(t,h,id=>callEdge(id,h))),
      '前兩列比剩 180 人的 55，後兩列比剩 160 人的 77。正負號都在換到大盲時反過來。',null,ev)},
    {title:'大盲已經放了 1bb，為什麼價格反而差一點？',paragraphs:[
      '小盲跟注、大盲棄牌，BTN 會拿回多出的 5bb。小盲補 9.5bb，最後兩人各出 10bb，加上大盲和前注，能爭的底池是 22bb。',
      '小盲棄牌、大盲跟注，兩人各出 15bb，另外留下的是小盲和前注。大盲補 14bb，能爭 31.5bb。大盲雖然已經放得比較多，這次打光的有效籌碼也比較深。',
    ],chart:chart('假設最後都單挑，只看籌碼，兩個位置跟注需要多少 equity？',()=>[
      ['SB 補 9.5bb',percent(9.5/22)],['BB 補 14bb',percent(14/31.5)]],
      '小盲單挑時便宜約 1.26 個百分點。但小盲決定跟注時還不知道大盲會不會跟，不能把 43.18% 當成實際跟注門檻。','call')},
    {title:'為什麼剩 152 人時，大盲反而跟得更多？',paragraphs:[
      '剩 160 人時，兩個盲位對 BTN 的風險溢價很接近。剩 152 人時，兩家都更怕出局，小盲增加的幅度卻比較大。',
      '同時，BTN 直接開到 15bb 的牌多了不少。兩家因為對手變寬而得到的好處，和越接近泡沫越不想被淘汰的壓力，方向相反。光看剩餘人數很難猜誰會先多跟。',
    ],chart:chart('跟注輸給 BTN 就出局，兩個盲位各自的風險溢價',()=>facingFifteen((_,t,seat)=>risk(t,seat,5)),
      '剩 152 人，小盲比大盲高約 2.17 個百分點。這是兩個位置的風險差異，不能直接拿來修正有盲注、前注及第三家的底池賠率。',null,' 個百分點')},
    {title:'多跟的牌都有哪些？',paragraphs:[
      '拿剛才剩 160 人的 KJs 來看。當時小盲幾乎每次都跟，大盲全部棄牌。剩 152 人，換成小盲全部棄牌，大盲全部跟注。這手牌比整體跟注率更容易讓人記住。',
      '同一桌再拿 A7s、A9o 出來比。這兩手也在大盲跟注，小盲幾乎都棄牌。小盲 A9o 有極低頻率跟注，EV 又非常接近，可能受到收斂誤差影響。',
    ],chart:chart('剩 152 人，這三手牌在小盲和大盲各有多常跟注？',()=>['A7s','A9o','KJs'].flatMap(h=>
      blindPair(last,h,id=>rate(id,'C',h))),
      '大盲能跟到 A7s，不代表小盲少補 4.5bb 就一定能跟。兩個位置承擔的出局風險和身後的行動都不同。','call')},
    {title:'輪到大盲，口袋對子也跟著放寬了嗎？',paragraphs:[
      '回到 77。剩 160 人，大盲已經會棄牌。剩 152 人，BTN 擴大到三成六的牌都開到 15bb，大盲甚至願意跟 A7s，77 卻依然棄牌。',
      '把 77 換成 88，兩個位置又都能跟。尤其在小盲，88 跟注只比棄牌多了約 0.002 GTOW EV，已經非常接近。',
    ],chart:chart('剩 152 人，77 和 88 跟注比棄牌多多少 EV？',()=>['77','88'].flatMap(h=>
      blindPair(last,h,id=>callEdge(id,h))),
      '大盲整體跟注頻率提高，在 77 這手牌上卻沒有放寬。要找增加的組合，先比 Ax 和兩張大牌。',null,ev)},
    {title:'最後留一個只看勝率會判斷錯的例子',paragraphs:[
      '大盲拿 77 對上 BTN 開到 15bb 的範圍，直接拿兩家手牌計算，equity 甚至比 A7s 和 A9o 都高。照這個順序排，怎麼會先跟兩手 A？',
      '剛才只拿兩家的範圍算，還沒用其他六家的棄牌調整可能出現的牌，也沒有把平手和贏下整個底池分開。比賽裡跟注打平至少還能留在場上，跟注輸掉就出局，兩者對獎金期望的影響差很多。',
    ],chart:chart('剩 152 人，只看兩家手牌，大盲對 BTN 加到 15bb 的 equity',()=>['77','A7s','A9o'].map(h=>
      [h,percent(versus(last.button,h,'R15').eq)]),
      '77 排第一，卻是這三手中唯一會棄牌的手牌。下一步得把勝、和、負拆開，才能檢查差距從哪裡來。','call')},
  ],
  rule:'BTN 用同一個尺寸讓兩個盲位打光，分別算各自能爭的底池，再看風險溢價。記住兩手方向相反的牌，會比單背一個防守比例好用。',
  transfer:'剩 160 人，你在小盲拿 KJs，剛看過大盲會棄牌。換成自己要怎麼打？再把比賽推進到剩 152 人呢？',
  resolution:'剩 160 人，小盲的 KJs 幾乎每次都跟注，大盲棄牌。剩 152 人，兩個位置的打法剛好交換。77 則從只有小盲能跟，變成兩個位置都棄牌。',
};

export const blindFourLast=[nine,deuce,sevens];
