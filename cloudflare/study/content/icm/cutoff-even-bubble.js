import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {percent,versus,shareOf,equityWithout} from '../core/defence-ranges.js';

const times=[180,160,152];
const sizes=['R8','R8','R10'];
const ids=[10237,11594,11564];
const pre=['t10237-BB-CO','t11594-BB-CO','i15-BB-CO'];
const answer=ids.map((id,i)=>'fu-'+id+'-CO-BB-'+sizes[i]);
const bb=answer.map(k=>k+'-R30');
const ev=' GTOW EV';
const tags=['翻前','CO','BB','ICM','泡沫','30bb','對稱碼量','3bet','4bet'];
const target=(i)=>({track:'equal',remaining:times[i],hero:7,villain:4});
const first=(keys,k)=>[k,...keys.filter(key=>key!==k)];
const compare=(from,read)=>[from,from+1].map(i=>[times[i]+' 人',read(i)]);
const across=(from,hands,read)=>hands.flatMap(h=>[from,from+1].map(i=>[h+' · '+times[i],read(i,h)]));
const amount=(k,code,hands)=>{
  const n=nodes[k],index=n.actions.findIndex(a=>a.code===code);
  const total=Object.entries(n.hands).reduce((m,[h,d])=>m+(!hands||hands.includes(h)?comboWeight(h,d,index):0),0);
  return +total.toFixed(2);
};
const against=(i,h)=>versus(answer[i],h,'R30');
const risk=i=>pair(tables.find(t=>t.id==='t'+ids[i]),7,4);
const kingsAndAceKing=['KK','AKs','AKo'];
const middle=['77','88','99','TT','JJ','QQ'];
const comingIn=(i,h)=>handCombos(pre[i],h,sizes[i]);
const delta=(i,h)=>gap(bb[i],h,'C','F');
const starts=[...bb.slice(0,2),...answer.slice(0,2),...pre.slice(0,2)];

const eight={
  id:'cutoff-even-eight',title:'從剩 18% 到 16%，大盲的 QQ 都願意跟，怎麼少了四組？',
  focus:'QQ',holding:'QsQd',tags:[...tags,'QQ','JJ','AQs','風險溢價'],
  nodeIds:first(starts,bb[1]),pressurePreset:target(1),
  approachStudy:'approach/equal/BB-vs-CO-2-8-30-jam/160/QQ/call/180',
  intro:'千人賽剩 160 人。這桌八人都是 30bb。CO 開到 2bb，BTN 和小盲都棄牌，你在大盲拿 Q♠️Q🔷 加到 8bb。CO 全下。',
  question:'假如剩 180 人時你每次都跟，現在離錢圈又近了一些，會想把 QQ 棄掉嗎？',
  feedback:'兩次已經加到 8bb 的 QQ，遇到全下都會跟。差最多的是上一個決定。回到你第一次拿 QQ 面對 CO 開池的時候看一次。',
  sections:[
    {title:'兩桌面對的價格完全一樣',paragraphs:[
      '大盲已經放了 8bb，還要跟 22bb。跟完底池是 61.5bb，包含小盲跟前注。如果只算籌碼，分回約 35.77% 就打平。',
      '兩次都是這個價格。可是從剩 180 人到 160 人，大盲遇到 CO 推 30bb，整個範圍的跟注率從 32.72% 降到 29.65%。先不要急著猜他開始棄掉哪一手。'
    ],chart:chart('加到 8bb、面對 CO 全下後，大盲有多常跟？',
      ()=>compare(0,i=>rate(bb[i],'C')),
      '分母是已經加到 8bb 的牌。最前面直接推 30bb 的牌不會再遇到這個決定。','call')},
    {title:'越接近泡沫，這 22bb 有什麼不同？',paragraphs:[
      '現在兩人籌碼一樣多，跟注輸了就出局。大盲面對 CO 的泡泡係數從 1.68 上升到 1.77。假設兩人從相同碼量打光，你輸掉這些籌碼損失的預期獎金，比贏到同樣多籌碼增加的獎金還多。',
      '牌桌上的風險溢價也從約 12.67% 升到 13.89%。不過你現在已經投入了 8bb。要算跟注的門檻，得比較棄牌保留 22bb、跟注贏下底池和輸了出局三種結果，不能直接拿 35.77% 加上圖裡的數字。'
    ],chart:chart('大盲對 CO 的風險溢價',()=>compare(0,i=>percent(risk(i).rp)),
      '同一組玩家、同一種碼量，先用牌桌資料判斷壓力的方向。具體一手牌要不要跟，再看這次決定的獎金 EV。')},
    {title:'拿到 QQ，先決定要不要加到 8bb',paragraphs:[
      '剩 180 人，QQ 六組全部加到 8bb。剩 160 人，約六成直接平跟，只有約三成還是加到 8bb，另外約一成改成全下。',
      '平跟保留 CO 拿來開池的弱 Qx、Jx 和小口袋對，對手還有機會在翻後拿較弱的牌下注。加到 8bb 能先向繼續的牌收費，代價則是有時候立刻就要面對 CO 推 30bb。'
    ],chart:chart('CO 開到 2bb，還沒有人 3bet，大盲拿 QQ 怎麼打？',
      ()=>[0,1].flatMap(i=>['C','R8','R30'].map((c,j)=>[times[i]+' · '+['跟注','加到 8','推 30'][j],rate(pre[i],c,'QQ')])),
      '剩 160 人時，面對開池直接推的 QQ 也有約半組。這些牌仍然會打光，只是輪到對手決定跟不跟。',['call','raise','jam','call','raise','jam'])},
    {title:'同樣的變化也出現在 JJ 和 AQs',paragraphs:[
      '把原本六組 QQ 乘上加到 8bb 的比例，六組變成約 1.92 組。少掉的四組，在 CO 還沒全下以前就已經選了其他動作。',
      'JJ 只剩約 0.18 組。AQs 則從約一組減到零。整手 AQs 都拿去平跟了，後面自然找不到大盲拿 AQs 跟注全下的例子。'
    ],chart:chart('大盲加到 8bb 的範圍裡，這三手還剩幾組？',
      ()=>across(0,['QQ','JJ','AQs'],comingIn),
      '這三手的調整發生在最初面對 CO 開池的時候。','raise',' 組')},
    {title:'輪到你跟 22bb，會棄掉哪一組？',paragraphs:[
      '已經加到 8bb 的 QQ 和 JJ，兩桌碰到 CO 全下都會跟。這裡如果只比較最後的跟注率，你會以為這兩手完全沒調整。',
      '反過來只看跟注的組數，又容易以為原本準備跟全下的 QQ 大量改成棄牌。把前面兩張圖放在一起，才能分清楚差異是在哪一次決定發生的。'
    ],chart:chart('大盲加到 8bb 之後，遇到 CO 全下的跟注率',
      ()=>across(0,['QQ','JJ'],(i,h)=>rate(bb[i],'C',h)),
      '剩 160 人的 AQs 沒有走到這一步，所以不列入這張圖。','call')},
    {title:'再看 CO 還會拿哪些牌推',paragraphs:[
      '剩 180 人，CO 遇到 8bb 有約 21% 推回來，剩 160 人只剩約 13%。CO 原先會推約 99 組，現在不到 60 組。',
      '但 AK 加 KK 原先合計 22 組，現在還有約 21.92 組。也就是說，CO 的全下變少了，最常拿來跟你打光的這幾手卻幾乎沒有減少。'
    ],chart:chart('CO 的全部全下組數，以及其中的 AK、KK',
      ()=>[['全部',null],['AK、KK',kingsAndAceKing]].flatMap(([label,types])=>
        [0,1].map(i=>[times[i]+' · '+label,amount(answer[i],'R30',types)])),
      '這是 CO 開池後再全下的加權組數，還沒扣你的底牌。這兩桌 CO 拿 AA 都不會直接推回來。','jam',' 組')},
    {title:'你拿 QQ 時，最希望他多推哪些牌？',paragraphs:[
      '99、TT、JJ 這些對子，你一開始就領先很多。AK 還有兩張高牌，KK 更是你希望少遇到的牌。',
      '扣掉你自己的兩張 Q，CO 推的範圍裡，AK、KK 從約四分之一增加到將近四成。另一方面，77 到 QQ 合計的比例從約 18% 降到約 11%。QQ 雖然跟你一樣大，但你已經擋掉大部分組合。'
    ],chart:chart('你拿 QQ，這兩類牌占 CO 全下範圍多少？',
      ()=>[['AK、KK',kingsAndAceKing],['77 到 QQ',middle]].flatMap(([label,types])=>
        [0,1].map(i=>[times[i]+' · '+label,shareOf(against(i,'QQ'),types)])),
      '這兩類以外，還有不少同花 Ax。要估計整體權益，下一步也要把它們算進去。')},
    {title:'現在算 QQ 對整個全下範圍的權益',paragraphs:[
      '把 CO 所有願意推的牌按實際組數放回來，QQ 的單挑權益由約 66% 降到 62%。所以就算 CO 願意推的時候少了，真的遇到全下，QQ 平均能拿到的籌碼也少了一些。',
      '這裡有兩股力量一起影響 QQ。攤牌時比較不利，加上輸了會出局的代價提高。但這還不代表已經加到 8bb 的 QQ 應該棄牌。'
    ],chart:chart('QQ 對 CO 全下範圍的估計權益',
      ()=>compare(0,i=>percent(against(i,'QQ').eq)),
      '按雙方手牌排除重複，平分計入權益。沒有推估其他六個位置棄掉的底牌。')},
    {title:'直接比較跟注和棄牌',paragraphs:[
      '把實際的獎金分布和風險都算進來，兩桌的 QQ 仍然是跟注比較賺。就連剩 160 人時只加到 8bb 約 0.18 組的 JJ，走到這裡也一樣。',
      '如果你已經知道 QQ 遇到全下還是可以跟，但事前想減少跟 CO 打光的次數，該回頭看的就是第一次要不要 3bet。'
    ],chart:chart('加到 8bb 後，跟 22bb 比棄牌多多少獎金 EV？',
      ()=>across(0,['QQ','JJ'],delta),
      '每列都用同一手、同一個決定的跟注減去棄牌。正值代表跟注比較有利，單位沿用解庫。','call',ev)},
    {title:'把問題拉回面對 2bb 的時候',paragraphs:[
      '剩 180 人，QQ 加到 8bb 比平跟多約 0.095 個獎金 EV 單位。剩 160 人，這個差距只剩約千分之一，平跟略高。兩次的 JJ 本來就都很接近。',
      '所以剩 160 人拿 QQ，實戰把平跟放進考慮很合理。如果這一次選了 3bet，碰到 CO 推回來，又是另外一個決定。當初兩個動作差不多，不代表現在跟和棄也差不多。'
    ],chart:chart('第一次決定時，加到 8bb 比平跟多多少獎金 EV？',
      ()=>across(0,['QQ','JJ'],(i,h)=>gap(pre[i],h,'R8','C')),
      '很小的 EV 差可能受收斂誤差影響。要記的是在哪一步可以調整，以及選了加注之後會怎麼回應。','raise',ev)}
  ],
  transfer:'只知道剩 160 人時，跟全下的範圍裡找不到 AQs，可以直接記成 3bet 以後遇到全下要棄嗎？',
  resolution:'先看大盲拿 AQs 面對 2bb 怎麼打。這桌每次都平跟。要研究 AQs 已經加到 8bb 之後的決定，換回剩 180 人的那一桌，走到這裡的 AQs 每次都跟。',
  rule:'一手牌在最後的跟注範圍裡變少，先看有幾組走到這裡，再看其中幾組會跟。'
};

const ten={
  id:'cutoff-even-ten',title:'剩 152 人比剩 160 人更靠近泡沫，大盲怎麼跟得更多？',
  focus:'AKo',holding:'AsKd',tags:[...tags,'AKo','QQ','風險溢價'],
  nodeIds:first([...bb.slice(1),...answer.slice(1),...pre.slice(1)],bb[2]),pressurePreset:target(2),
  approachStudy:'approach/equal/BB-CO/152/AKo/raise/160',
  intro:'千人賽剩 152 人。八個位置各有 30bb，CO 開到 2bb，BTN 和小盲棄牌。你在大盲拿 A♠️K🔷 加到 10bb，CO 推 30bb。',
  question:'剩 160 人時，大盲加到 8bb 的整個範圍，遇到全下約有三成會跟。現在獎金壓力更大，整體跟注率怎麼反而上升了？',
  feedback:'回到上一桌，看看大盲已經放了多少籌碼。從 8bb 變成 10bb，影響的不只這次跟注的價格，還有 AKo 在前一步想用哪一個尺寸。',
  sections:[
    {title:'從剩 160 人到 152 人，壓力變了多少？',paragraphs:[
      '兩桌都是對稱碼量 30bb。剩 160 人時，大盲對 CO 的風險溢價約 13.89%，剩 152 人則約 13.91%。兩次的泡泡係數都接近 1.77。',
      '所以不能用「大盲比較不怕出局了」來解釋跟注率回升。這兩桌比較明顯的差別，是大盲先前選的 3bet 尺寸。'
    ],chart:chart('大盲對 CO 的風險溢價',()=>compare(1,i=>percent(risk(i).rp)),
      '牌桌資料用來看壓力往哪個方向變。真正輪到大盲跟注時，還要看剩下多少籌碼。')},
    {title:'底池同樣是 61.5bb，這次卻可以少跟 2bb',paragraphs:[
      '前一桌你加到 8bb，CO 推回 30bb，跟注要再補 22bb。現在你加到 10bb，CO 也是推 30bb，只要再補 20bb。',
      '先只算籌碼，兩次跟完都能爭 61.5bb。少跟 2bb，打平所需的權益就從 35.77% 降到 32.52%。如果棄牌，前一桌還有 22bb，這一桌只剩 20bb。要比較獎金 EV，棄牌後留下的籌碼也得跟著換。'
    ],chart:chart('先只算籌碼，打平所需的權益',()=>compare(1,i=>{
      const cost=30-Number(sizes[i].slice(1));
      return percent(cost/(nodes[bb[i]].pot+cost));
    }),'兩次打光都是 61.5bb。圖裡沒有計入出局的獎金損失，不能直接當作 ICM 跟注門檻。','call')},
    {title:'實際上多跟多少？',paragraphs:[
      '大盲加到 8bb 的那桌，面對 CO 全下跟注約 29.65%。加到 10bb 的這桌，跟注約 32.45%。',
      '兩個數字相差約 2.8 個百分點。多出來的跟注來自更弱的牌，還是原本就會跟的牌多了幾組？'
    ],chart:chart('大盲選完非全下 3bet，面對全下的跟注率',
      ()=>compare(1,i=>rate(bb[i],'C')),
      '先把不同 3bet 尺寸標出來。剩 160 人是 8bb，剩 152 人是 10bb。','call')},
    {title:'把百分比換回組數',paragraphs:[
      '兩桌 3bet 的組數不一樣。剩 160 人，大盲加到 8bb 約 87 組。剩 152 人，加到 10bb 約 99 組。後面這一桌，分母反而比較大。',
      '把每手牌加到這個尺寸的組數乘上跟注全下的頻率，再全部加起來。大盲從約 25.83 組增加到 32.07 組，所以確實多了六組左右。'
    ],chart:chart('大盲先 3bet 再跟注，實際用了多少組？',
      ()=>compare(1,i=>amount(bb[i],'C')),
      '只算最後有明細的手牌。兩次由 3bet 推回來的組數和最後有明細的組數，分別相差約 0.15 和 0.09 組。','call',' 組')},
    {title:'多出來的是哪六組？',paragraphs:[
      'AA、KK、AKs 兩桌一樣，一共十六組。剩下的牌裡，AKo 多了約 4.24 組，QQ 多了約 2.17 組，JJ 反而少了約 0.18 組。',
      '後一桌的跟注牌型更少。能找到跟注的只有 AA、KK、QQ、AKs 和 AKo。AQ 沒進來，連上一桌偶爾會走到這裡的 JJ 都沒有了。'
    ],chart:chart('扣掉兩桌都沒變的十六組，還有哪些牌會跟？',
      ()=>across(1,['AKo','QQ','JJ'],(i,h)=>amount(bb[i],'C',[h])),
      'JJ 在剩 152 人時，先平跟 2bb 約 99.75%，另有 0.25% 直接推。沒有加到 10bb 的 JJ，不能說它加到 10bb 以後會棄牌。','call',' 組')},
    {title:'所以 AKo 是看到全下才改變心意嗎？',paragraphs:[
      '兩桌 AKo 只要做了非全下 3bet，遇到 CO 推回來都是全跟。十二組 AKo 分到哪裡，得看第一次面對 2bb 的動作。',
      '剩 160 人，約三分之一直接推，全下的決定交給 CO。剩 152 人，幾乎每次都先加到 10bb，讓 CO 還能拿一些比較弱的牌跟注或推回來。'
    ],chart:chart('拿 AKo 面對 CO 開池，大盲怎麼分配兩種加注？',
      ()=>[1,2].flatMap(i=>[[times[i]+' · 加到 '+sizes[i].slice(1),rate(pre[i],sizes[i],'AKo')],
        [times[i]+' · 推 30',rate(pre[i],'R30','AKo')]]),
      '這兩桌 AKo 原本都沒有平跟。多走到最後一步的 AKo，主要從前面直接推的那一批移過來。',['raise','jam','raise','jam'])},
    {title:'直接推的好處變小了嗎？',paragraphs:[
      '直接推可以讓 CO 放棄一些拿來開池的對子和同花牌。加到 10bb 只要先放 9bb，已經能讓對手面對很大的跟注成本。CO 想看翻牌，要再補 8bb，跟完兩家各剩 20bb，底池有 21.5bb。',
      '看第一次的 EV。剩 160 人時，拿 AKo 加到 8bb 和直接推很接近。剩 152 人，直接推甚至比平跟少約 0.035 個獎金 EV 單位，加到 10bb 仍略高於平跟。'
    ],chart:chart('大盲拿 AKo，兩個加注各比平跟多多少獎金 EV？',
      ()=>[1,2].flatMap(i=>[[times[i]+' · 加到 '+sizes[i].slice(1),gap(pre[i],'AKo',sizes[i],'C')],
        [times[i]+' · 推 30',gap(pre[i],'AKo','R30','C')]]),
      '各用同桌平跟的 EV 當基準。尺寸和賽段一起變動，這份對照沒有固定剩餘人數重算兩種尺寸。',['raise','jam','raise','jam'],ev)},
    {title:'換成 CO 看這次加注',paragraphs:[
      '對 8bb，CO 還可以拿不少牌補 6bb。對 10bb，原本平跟的一部分牌現在寧可全下，另一部分直接棄牌。整體平跟率從約 30% 降到約 16%。',
      '例如拿 TT，CO 對 8bb 大約三分之一全下，對 10bb 則約九成全下。原本會想看翻牌的 AQs，從約四成推變成幾乎都推。'
    ],chart:chart('面對大盲的加注，CO 有多常直接推回來？',
      ()=>compare(1,i=>rate(answer[i],'R30')),
      'CO 開池的組合也會變。要知道這些全下是讓大盲更想跟還是更不想跟，還要看大盲是哪一手。','jam')},
    {title:'對 AKo 有利的改變，跟對 QQ 有利的不一樣',paragraphs:[
      '你拿 AKo，CO 多推 TT、99、77，你還要中牌才常有機會贏。碰到踢腳較弱的 Ax，你反而一開始就領先。換成你拿 QQ，對手多推這些中口袋對，通常很歡迎。',
      '扣掉大盲手上的 A 和 K，CO 推的範圍裡 77 到 QQ 從約 15% 增加到 32%。AKo 對整個範圍的權益從約 57% 降到 55%。換成 QQ，單挑權益反而從約 62% 回到 67%。'
    ],chart:chart('大盲拿 AKo，CO 推的對子占比和大盲的單挑權益',
      ()=>[...compare(1,i=>shareOf(against(i,'AKo'),middle)).map(([k,x])=>[k+' · 77 到 QQ',x]),
        ...compare(1,i=>percent(against(i,'AKo').eq)).map(([k,x])=>[k+' · AKo 權益',x])],
      '前兩列只看 CO 推的牌，後兩列按 CO 所有全下組合估算 AKo 的權益。沒有納入其他人棄掉的暗牌。')},
    {title:'回頭看最後要跟的 20bb',paragraphs:[
      '拿 AKo，剩 152 人時跟注依然比棄牌好。加到 10bb 的組數雖然增加了，遇到全下的單挑權益卻沒有一起提高。拿 QQ 的兩桌則剛好相反，後一桌對手有更多你想遇到的對子。',
      '下次把兩張泡沫期的表放在一起，先找尺寸有沒有換，再找是哪幾手牌從直接全下改成先 3bet。就算最後的跟注率提高，你也可能完全不需要往更弱的牌找。'
    ],chart:chart('大盲面對 30bb，跟注比棄牌多多少獎金 EV？',
      ()=>across(1,['AKo','QQ'],delta),
      '只在同一列判斷跟或棄，別把不同階段的獎金 EV 差直接當成相差幾個大盲。','call',ev)}
  ],
  transfer:'如果在剩 152 人那桌仍然只加到 8bb，可以直接套這一篇跟注 32.45% 的結論嗎？',
  resolution:'少放 2bb，面對全下就要多補 2bb。CO 拿中口袋對再推的意願也可能改變。要知道確切範圍，得用同一桌、同一個加注尺寸的解再查一次。',
  rule:'越接近泡沫，整體跟注率照樣可能上升。先看加注尺寸，再看增加的是哪一手牌的哪幾組。'
};

const chip='fu-7979-CO-BB-R7.5';
const quarter='fu-9648-CO-BB-R7.5';
const halfChip=chip+'-R15';
const toFifteen=quarter+'-R15';
const all=quarter+'-R30';
const reply=toFifteen+'-R30';
const replyChip=halfChip+'-RAI';
const pressure={track:'equal',remaining:250,hero:7,villain:4};
const raised=['R15','R30'];
const coActions=(read)=>raised.map((code,i)=>[i?'推 30bb':'加到 15bb',read(code)]);
const beforeShove=(h)=>coActions(code=>amount(quarter,code,[h])).map(([k,x])=>[h+' · '+k,x]);
const present=k=>+Object.values(nodes[k].hands).reduce((n,d)=>n+d.reach,0).toFixed(2);
const perHand=(hands,read)=>hands.map(h=>[h,read(h)]);
const afterFifteen=(h,c)=>gap(toFifteen,h,c,'F');

const half={
  id:'cutoff-even-half',title:'大盲拿 AQo，CO 只加到 15bb，怎麼比直接推 30bb 還難打？',
  focus:'AQo',holding:'AsQd',tags:[...tags,'AQo','AKo','5bet','25% left'],
  nodeIds:[toFifteen,all,quarter,'i25-BB-CO',reply,chip,halfChip,replyChip],
  pressurePreset:pressure,approachStudy:'approach/equal/BB-vs-CO-2-7.5-15/250/AQo/call/chip',
  intro:'千人賽剩 250 人，八人桌對稱碼量 30bb。CO 開到 2bb，輪到你在大盲拿 A♠️Q🔷，加到 7.5bb。CO 又加到 15bb，身後還留了 15bb。',
  question:'如果 CO 直接推 30bb，你打算跟。那現在只要再跟 7.5bb，應該更輕鬆吧？',
  feedback:'先看這兩種尺寸各自有哪些牌。拿 AQo，你會希望 CO 有多少 AK？又會希望他的 ATo 怎麼打？',
  sections:[
    {title:'只看全下的頻率，會漏掉一件事',paragraphs:[
      '相同的開池和 3bet 尺寸，只算 Chip EV，CO 每一百次面對 7.5bb，大概有十三次直接推回來，加到 15bb 的情況非常少。',
      '剩 25% 的人還在比賽，全下少了約三次，加到 15bb 卻多了約十一次。兩個尺寸加起來，大盲遇到 4bet 的機會反而從約 13% 增加到 20%。'
    ],chart:chart('CO 面對 7.5bb，各有多常選這兩種尺寸？',()=>
      [['Chip EV · 15',rate(chip,'R15')],['剩 25% · 15',rate(quarter,'R15')],
        ['Chip EV · 推',rate(chip,'RAI')],['剩 25% · 推',rate(quarter,'R30')]],
      '比較的是各自開池的牌。兩桌開池範圍也會變，還要看 CO 拿哪些牌加注。',['raise','raise','jam','jam'])},
    {title:'先把加到 15bb 的牌攤開來看',paragraphs:[
      '把每手牌開池的組數乘上面對 7.5bb 加到 15bb 的頻率，Chip EV 全部加起來還不到半組。換成剩 250 人，足足有 49 組多。',
      '一種打法只有偶爾用在一小部分的牌上，後續的頻率就很容易受收斂精度影響。接下來先看有 49 組的這一桌。'
    ],chart:chart('CO 開池再加到 15bb，一共有幾組？',()=>
      [['Chip EV',amount(chip,'R15')],['剩 250 人',amount(quarter,'R15')]],
      '這裡先看 CO 自己如何分配範圍，還沒有扣掉大盲手上的 A 和 Q。','raise',' 組')},
    {title:'強牌願意留 15bb 在後面，哪些牌也喜歡這樣打？',paragraphs:[
      'QQ、KK 和 AK 加起來，已經占了加到 15bb 的一半。這幾手很樂意等大盲再加一次。相同尺寸下還有近十五組 ATo、KQo，大盲直接棄牌當然很好，一旦大盲推回來，這兩手都還能棄牌。',
      '所以 15bb 的範圍有極化的特徵。換成直接全下，比較常看到 44、55、99、TT。這些對子很有機會領先兩張高牌，讓對手棄牌，可以直接打掉不少原本有四成左右權益的牌。'
    ],chart:chart('剩 250 人，這幾類牌各用了幾組？',()=>
      [['QQ+、AK',['AA','KK','QQ','AKo','AKs']],['ATo、KQo',['ATo','KQo']],['四手對子',['44','55','99','TT']]].flatMap(([label,hands])=>
        coActions(code=>amount(quarter,code,hands)).map(([k,x])=>[label+' · '+k,x])),
      '四手對子只算 44、55、99、TT。QQ 以上雖然包含 AA，這一桌 CO 拿 AA 面對 7.5bb 全部平跟。',['raise','jam','raise','jam','raise','jam'],' 組')},
    {title:'AQo 和 AKo 只差一張牌，卻幾乎完全分開',paragraphs:[
      'CO 拿 AKo 加到 15bb，大盲的 AQo 幾乎都會推回來，連 A5o 也會有一部分跟著推。CO 這 11.58 組 AKo 每次都跟。如果 CO 直接推 30bb，AQo 仍然會跟，A5o 就全棄了。',
      '換成 CO 拿 AQo，全下可以打掉極少數加到 7.5bb 的 55。大盲拿 99 則會跟，這時 AQo 還有兩張高牌。剛好你是大盲，自己手上也有 AQo。面對 30bb，CO 最常出現的單一牌型也是 AQo，約占 19%。面對 15bb，你更常需要擔心另一邊是 AK。'
    ],chart:chart('CO 的 AQo、AKo 分別去了哪裡？',()=>['AQo','AKo'].flatMap(beforeShove),
      '先從兩個尺寸裡找同一手牌，再看另一手牌補進來多少。',['raise','jam','raise','jam'],' 組')},
    {title:'大盲為什麼幾乎不跟 7.5bb？',paragraphs:[
      '大盲跟完，底池 31.5bb，兩個人身後都只剩 15bb。翻牌小於半池的一注就能打光。你雖然只需要多放 7.5bb，卻常常得在沒位置、翻牌又沒中的情況下決定剩下這 15bb 要怎麼打。',
      '直接推回去，CO 的 ATo 和 KQo 會棄牌。AQo 領先這兩手，當然希望它們繼續。但如果讓對手用位置決定要不要在翻牌投入最後 15bb，對手拿 ATo 翻到 T，或拿 KQo 翻到 K，都有機會反超你。這也是為什麼要把兩種打法的後續都算進來。'
    ],chart:chart('剩 250 人，大盲面對 15bb 的三種回應',()=>
      [['棄牌',rate(toFifteen,'F')],['跟 7.5bb',rate(toFifteen,'C')],['推 30bb',rate(toFifteen,'R30')]],
      '平跟不到萬分之一，四捨五入後顯示 0.01%。面對這一次 4bet，大盲幾乎只需要在全下和棄牌之間選。',['fold','call','jam'])},
    {title:'拿 AQo，跟注也賺，為什麼還是推？',paragraphs:[
      '拿 A♠️Q🔷 面對 15bb，平跟比棄牌好。再往前比較一步，推回去的獎金 EV 比平跟多約 0.11。這次拿 AQo，兩種繼續方式都值得考慮，solver 幾乎每次都推。',
      '如果 CO 直接推 30bb，跟注比棄牌多約 2.15。兩種情況你最後都可能打光，差在需要跟你打光的對手有哪些牌。'
    ],chart:chart('大盲拿 AQo，各個動作比當下棄牌多多少獎金 EV？',()=>
      [['對 15 · 跟',afterFifteen('AQo','C')],['對 15 · 推',afterFifteen('AQo','R30')],['對 30 · 跟',gap(all,'AQo','C','F')]],
      '前兩列是同一個決定，可以直接比較。最後一列換成了另一個問題。',['call','jam','call'],ev)},
    {title:'把你手上的 A 和 Q 扣掉，再跟對方的整個範圍比',paragraphs:[
      '假設兩個範圍都直接發到河牌，AQo 遇到 15bb 那一組分回約 47%，對 30bb 那一組反而可以分回約 51%。現在就容易理解，對手把剩下 15bb 一起推進來，有時反而讓你更容易跟。',
      '這裡還有一個容易高估的地方。面對 15bb，你一推回去，剛才領先的 ATo、KQo 就走了。要算推了被跟注的權益，下一步得把這些牌扣掉。'
    ],chart:chart('AQo 對 CO 每種 4bet 範圍的單挑權益',()=>
      coActions(code=>percent(versus(quarter,'AQo',code).eq)),
      '用 CO 的加注範圍估算，沒考慮前面其他人的棄牌。對 15bb 的數字包含之後會棄牌的牌。',['raise','jam'])},
    {title:'為什麼只算 Chip EV 的時候，大盲還會跟？',paragraphs:[
      '回到前面那個不到半組的例子。大盲面對 15bb 有將近 13% 會跟。光看這張圖，很容易以為越接近泡沫，就該把平跟改成全下或棄牌。',
      '問題是這個例子裡，CO 根本很少加到 15bb。換成另一個常用這個尺寸的 Chip EV 範圍，大盲也可能跟得完全不同。'
    ],chart:chart('同樣面對 15bb，大盲有多常平跟？',()=>
      [['Chip EV',rate(halfChip,'C')],['剩 250 人',rate(toFifteen,'C')]],
      '價格相同，對手用這個尺寸的頻率、組合和比賽的獎金壓力都變了。','call')},
    {title:'走到最後，先核對有幾手可以參考',paragraphs:[
      '只算 Chip EV 時，CO 加到 15bb 約 0.41 組。大盲推回來，原解的整體跟注率是 100%，有手牌明細的約 0.29 組也全都跟了。這條線本來就很少出現，能逐手核對的又只有約七成。換一桌遇到這個尺寸，別就此認定對手一定會跟。',
      '剩 250 人這一桌則只差 99、TT 的一點點組數，合計 0.024 組。光是看到 ATo、KQo、A9o 遇到全下都會棄，就已經能解釋 CO 接近三分之一的棄牌從哪裡來。'
    ],chart:chart('CO 加到 15bb 的組數，和大盲推回來時能查到回應的組數',()=>
      [['Chip EV · 加注',amount(chip,'R15')],['Chip EV · 可查',present(replyChip)],['剩 25% · 加注',amount(quarter,'R15')],['剩 25% · 可查',present(reply)]],
      '兩邊都沿用 CO 的組合權重。可查的牌同時包含跟注和棄牌。','raise',' 組')},
    {title:'最後換成 AA 和 A5o，你會怎麼調整？',paragraphs:[
      '大盲拿 AA，平跟和推回去差非常少。假如翻牌是 K 高或 T 高，你還有超對。把對方的 ATo、KQo 留下來，有機會向他們翻到的頂對拿價值。換成 AQo，翻牌就有更多種情況讓你不確定自己還領不領先。',
      'A5o 則是另一個極端。平跟不太划算，推回去才接近打平。這手牌想要的結果很明確，最好讓原本領先自己的 ATo、A9o 棄牌。'
    ],chart:chart('剩 250 人，面對 15bb，平跟和全下各比棄牌多多少？',()=>
      ['AA','AQo','A5o'].flatMap(h=>[[h+' · 跟',afterFifteen(h,'C')],[h+' · 推',afterFifteen(h,'R30')]]),
      '很小的 EV 差可能受收斂誤差影響。注意三手牌各自平跟的價值，以及推回去能打掉哪些牌。',['call','jam','call','jam','call','jam'],ev)}
  ],
  transfer:'如果 CO 面對 7.5bb 就先棄掉 ATo、KQo，其他牌照舊加到 15bb，大盲還要常拿 A5o 推回去嗎？',
  resolution:'假設他的強牌照舊，願意加到 15bb 再棄牌的組合就少了。A5o 本來就接近打平，可以先少推這一類牌。要調整到 AQo，還要看他留下了多少 AK 和其他會跟注的牌。',
  rule:'看到對手用兩種尺寸 4bet，先找 AK 和 AQ 各去了哪裡，再找加注後還能棄牌的那一段。'
};

const stops=['ATo','AJo','KQo'];
const pushIntoCO=h=>versus(toFifteen,h,'R30');
const pushedWith=(h,other)=>pushIntoCO(h).kept.find(row=>row.name===other);
const byAce=(list,read)=>list.flatMap(other=>stops.slice(0,2).map(h=>[h+' 對 '+other,read(h,other)]));
const aceMatchups=list=>byAce(list,(h,other)=>percent(pushedWith(h,other).eq));
const round=x=>+x.toFixed(2);
const toCall=15;
const atShowdown=()=>nodes[reply].pot+toCall;

const last={
  id:'cutoff-even-last',title:'CO 把一半籌碼放進去了，最後 15bb 還能棄掉 ATo 嗎？',
  focus:'ATo',holding:'AsTd',tags:[...tags,'5bet','ATo','AJo','KQo','25% left'],
  nodeIds:[reply,toFifteen,quarter,'i25-BB-CO','i25-CO'],
  pressurePreset:{...pressure,hero:4,villain:7},approachStudy:'approach/equal/CO-reply-2-7.5/250/ATo/call/chip',
  intro:'千人賽剩 250 人，全桌 30bb。你在 CO 拿 A♠️T🔷 開到 2bb，大盲加到 7.5bb。你 4bet 到 15bb，他推 30bb。底池有 46.5bb，你還有 15bb。',
  question:'拿 ATo 常常主動加到 15bb，換成 AJo 卻很少這樣打。哪一手比較常把剩下的 15bb 也跟進去？',
  feedback:'看這兩手面對 7.5bb 的頻率，很容易剛好猜反。先把第一次加注和最後一次跟注分開，沿著這條線看每一手剩下幾組。',
  sections:[
    {title:'對手還沒全下時，ATo 更喜歡加注',paragraphs:[
      '先回到大盲加到 7.5bb 的時候。三手不同花的大牌裡，ATo 有四分之三會加到 15bb，KQo 大約一半。拿到 AJo，卻有八成左右會先跟注。',
      '你拿 AJo，大盲加到 7.5bb 的牌裡光是 A2o、A3o 和 A6o 就有將近二十組。翻牌如果是 A 高，兩家都可能中頂對。平跟讓這些弱 Ax 留在底池，AJo 又有位置。用這手牌 4bet，會放棄一個本來就很好的選項。'
    ],chart:chart('CO 遇到大盲 3bet，各有多常加到 15bb？',()=>
      perHand(stops,h=>rate(quarter,'R15',h)),
      '下面的比較工具可以回到這次決定。換成 AJo，看原本加注的部分去了哪裡。','raise')},
    {title:'輪到大盲決定時，你的範圍裡有幾組 AJo？',paragraphs:[
      '這三手最多各有十二組。沿著開池、再加到 15bb 這兩個動作算下來，ATo 還有九組，AJo 只剩約半組。大盲偶爾才會碰到 CO 拿 AJo 加到這個尺寸。',
      '所以就算最後這半組 AJo 全跟，影響整體跟注頻率的程度，也遠不及 ATo 從全跟改成全棄。'
    ],chart:chart('CO 4bet 到 15bb，遇到大盲推回來時各剩幾組？',()=>
      perHand(stops,h=>round(nodes[reply].hands[h].reach)),
      '依照 CO 前面兩次決定的頻率加權。大盲手上還沒指定哪兩張牌。','raise',' 組')},
    {title:'現在把最後一個決定翻開來看',paragraphs:[
      '大盲全下，ATo 每次都棄牌，KQo 也是。剛才只有少數時候會加注的 AJo，到了這裡反而每次都跟。',
      '你拿 ATo 加到 15bb，只要打掉 K5o、Q9o，就能直接拿到桌上的籌碼，不必讓對手看翻牌。現在大盲已經推了，棄牌的那一段對你沒有幫助。要跟這 15bb，就只能靠攤牌分回底池。'
    ],chart:chart('已經加到 15bb，面對 30bb 的跟注率',()=>
      perHand(stops,h=>rate(reply,'C',h)),
      '這裡的 100% 只包含剛才那約半組 AJo。','call')},
    {title:'最後這 15bb，光看底池賠率夠不夠？',paragraphs:[
      '你棄牌，還有 15bb。跟注贏了，拿走 61.5bb。只算籌碼，你需要分回 15 除以 61.5，大約 24.39%。前面放進去的 15bb 已經算在底池裡，不需要再扣一次。',
      '把你拿的兩張牌扣掉，依照大盲每手牌全下的組數估算，三手牌的單挑權益都超過這個數字。連最後會棄牌的 ATo 都有接近 29%。'
    ],chart:chart('只算籌碼的打平門檻，和三手牌對大盲全下的權益',()=>
      [['打平',percent(toCall/atShowdown())],...perHand(stops,h=>percent(pushIntoCO(h).eq))],
      '這裡沿用剩 250 人時大盲的全下範圍，沒考慮其他玩家棄掉的暗牌。')},
    {title:'照這個範圍打光，平均能多拿多少籌碼？',paragraphs:[
      'ATo 約有 28.85% 的權益，乘上 61.5bb，平均可以分回約 17.74bb。跟棄牌保留的 15bb 一比，跟注可以多拿 2.74bb。',
      '這個算法可以回答「對手這樣推，跟注賺不賺籌碼」。如果換成一場只需要考慮 Chip EV 的比賽，對手前面的 3bet 和這次全下都可能調整，這三個數字就得重新算。'
    ],chart:chart('固定大盲的全下範圍，跟注比棄牌多拿多少籌碼？',()=>
      perHand(stops,h=>round(pushIntoCO(h).eq*atShowdown()-toCall)),
      '把權益換成大盲數，先看這筆跟注在籌碼上有多划算。','call','bb')},
    {title:'把跟輸會出局這件事放回來',paragraphs:[
      '剩 250 人時，CO 對大盲的泡泡係數約 1.44，風險溢價約 9%。兩家都是 30bb，輸光就沒機會領獎金。只要棄牌，保留下來的 15bb 還有機會讓你進錢圈，甚至走得更遠。',
      '換成看獎金 EV，只有 AJo 的跟注比棄牌好。如果把牌桌上的 9% 直接加在剛才的 24.39% 上，連 AJo 都會判斷錯。你現在比較的是棄牌剩 15bb 和跟注後手上有多少籌碼，牌桌上兩家各拿 30bb 的風險溢價不能直接套用。'
    ],chart:chart('看這次決定的原解，跟注比棄牌多多少獎金 EV？',()=>
      perHand(stops,h=>gap(reply,h,'C','F')),
      '這張圖看獎金 EV 差的正負。上一張用 bb 估算籌碼的變化，兩者的單位不同。','call',ev)},
    {title:'AJ 比 AT 多出來的權益從哪裡來？',paragraphs:[
      '先猜最常碰到的 AK 和 AQ。你拿 AJ，翻到一張 J 可以反超。你拿 AT，翻到一張 T 也一樣。對上這兩手，換一張較大的踢腳沒有幫你多少，權益甚至都稍微低了一點。',
      '要找出 J 的用途，試著想一手會讓 J 和 T 有不同作用的牌。從對方的口袋對開始看。'
    ],chart:chart('同樣被踢腳壓制，兩手牌對 AK、AQ 的單挑權益',()=>
      aceMatchups(['AKo','AQo']),
      '每次固定大盲的一手牌。只看這兩組對抗，還解釋不了整體權益的差距。')},
    {title:'大盲拿 TT，這張 J 就很重要了',paragraphs:[
      'ATo 對 TT，翻到 T，大盲同時中了暗三條。AJo 對 TT 就有兩張高牌可以反超，單挑權益從約 31% 變成 43%。',
      '再把對手換成 JJ。這次 J 和 T 都沒辦法靠中一對就領先，差距又縮回約 2%。遇到同一段口袋對，先找哪一手剛好介於兩張踢腳之間。'
    ],chart:chart('大盲分別拿 TT、JJ，CO 能分回多少？',()=>
      aceMatchups(['TT','JJ']),
      '對手拿 TT 時，一張 J 讓你有兩張高牌。對手拿 JJ 時，你得再看其他成牌的機會。')},
    {title:'換掉手上那張 T，還會改變遇到 TT 的機會',paragraphs:[
      '你有一張 T，剩下三張 T 能組出三種 TT。換成手上有 J，四張 T 可以組出六種 TT，而 JJ 從六組變成三組。',
      '所以拿 AJo，同時發生兩件事。碰到 TT 的時候你比較容易贏，而且在大盲實際推回來的範圍裡，TT 也多了將近三組。要知道總共多多少權益，還得把 AK、AQ 和其他牌一起算回來。'
    ],chart:chart('扣掉 CO 的兩張牌，大盲的全下範圍裡有幾組 TT、JJ？',()=>
      byAce(['TT','JJ'],(h,other)=>round(pushedWith(h,other).w)),
      '這裡已經乘上大盲先加到 7.5bb、再全下的頻率，所以 TT 不會剛好是三組和六組。','jam',' 組')},
    {title:'大盲會用 54s、A5o 推，ATo 還要棄嗎？',paragraphs:[
      '你確實領先這兩手。可是拿 ATo 時，大盲把這兩手加起來全下才一組多。光是 AQo 和 AKo 就超過十六組，還沒加上同花的 AQ、AK。',
      '下次你真的看到對手亮出 54s，先別急著把跟注範圍放寬。要是他拿到 54s 大多平跟開池，偶爾才會改成 3bet 再全下，這一手對你的跟注範圍影響仍然很小。'
    ],chart:chart('你拿 ATo，這四手各有幾組在大盲的全下範圍裡？',()=>
      perHand(['54s','A5o','AQo','AKo'],other=>round(pushedWith('ATo',other).w)),
      '問對手有沒有可能拿這手牌，再追問最初有幾組會加注、後面有幾組真的會推。','jam',' 組')},
    {title:'回到 4bet 的當下，先想好什麼牌會棄',paragraphs:[
      'CO 用 ATo、KQo 和少數 A9o 加到 15bb 再棄牌，約 15.57 組。願意跟注的約 33.82 組，主力是 AK、QQ、KK 和 AQs，還有像 AJo 這樣前面不常加注、加了卻準備跟的牌。',
      '實戰拿到 ATo，如果認為大盲加到 7.5bb 的牌比這裡緊很多，尤其很少拿 K5o、Q9o 這類牌 3bet，就從少用 ATo 4bet 開始調整。已經加了又遇到全下，這最後 15bb 還是可以省下來。'
    ],chart:chart('大盲推 30bb，CO 可查到的跟注與棄牌組數',()=>
      [['棄牌',amount(reply,'F')],['跟注',amount(reply,'C')]],
      'CO 的 99 和 TT 共約 0.024 組沒有後續資料，這兩列只加總有回應的牌。',['fold','call'],' 組')}
  ],
  transfer:'KQo 有兩張大牌，對 JJ、TT 都有四成多權益，為什麼不能光看這幾組就跟？',
  resolution:'它還會碰到 AK、AQ 和比 JJ 大的口袋對。把這些一起算進去，KQo 約有 29.67% 的單挑權益，按這桌的獎金 EV 仍要棄牌。只看兩手喜歡遇到的牌會高估能拿回的籌碼。',
  rule:'4bet 要算對手會棄掉什麼。遇到 5bet 全下，重新算剩下的籌碼能換回多少獎金 EV。'
};

const raiseCandidates=['54s','87s','55','A5o'];
const bluffCandidates=['54s','KJo','QJo','A5o','A4o'];
const whenCalled=h=>versus(reply,h,'C');
const whenFolded=h=>versus(reply,h,'F');
const foldShare=h=>whenFolded(h).weight/(whenFolded(h).weight+whenCalled(h).weight);
const cost=30-7.5;
const chipResult=h=>atShowdown()*whenCalled(h).eq-cost;
const net=h=>nodes[toFifteen].pot*foldShare(h)+chipResult(h)*(1-foldShare(h));

const five={
  id:'cutoff-even-five',title:'CO 4bet 到 15bb，大盲拿 54s 每次都推，怎麼遇到 30bb 全下卻都棄牌？',
  focus:'54s',holding:'5s4s',tags:[...tags,'5bet','54s','87s','A5o','55','阻擋牌','25% left'],
  nodeIds:[toFifteen,all,reply,quarter,'i25-BB-CO'],
  pressurePreset:pressure,approachStudy:'approach/equal/BB-vs-CO-2-7.5-15/250/54s/jam/chip',
  intro:'千人賽剩 250 人，全桌 30bb。CO 開到 2bb，你在大盲拿 5♠️4♠️ 加到 7.5bb，CO 4bet 到 15bb。這手牌沒有 A 也沒有 K，怎麼會被選來 5bet 全下？',
  question:'如果想讓對手棄牌，拿一張 A 擋住 AK，會比拿 54s 更好嗎？',
  feedback:'你可以先猜哪一手比較常讓對手棄牌。再換個角度想，大盲推了，CO 用 AKo 跟注。拿哪一手比較有機會贏？',
  sections:[
    {title:'先回到拿 54s 面對 2bb 的時候',paragraphs:[
      '假設拿到一百次 54s，前面都棄到 CO 開池，BTN 和小盲也都棄牌。你在大盲大約有九十二次會補 1bb 看翻牌，剩下八次才加到 7.5bb。',
      '87s、55 也是以平跟為主。這幾手都有機會翻到很強的牌，平跟的價格又好。實戰只記得 54s 可以拿來 5bet，最容易犯的錯反而是一開始就 3bet 太多。'
    ],chart:chart('CO 開到 2bb，大盲各有多常加到 7.5bb？',()=>
      perHand(raiseCandidates,h=>rate('i25-BB-CO','R7.5',h)),
      '先把 54s 跟 A5o 放在一起比較。A5o 有十二組，原本就有比較多機會出現在大盲手裡。','raise')},
    {title:'這四手各有幾組會先 3bet？',paragraphs:[
      '四組 54s 乘上 7.81%，約 0.31 組。六組 55 乘上 0.72%，連 0.05 組都不到。A5o 則有約 3.55 組，光這一手就是另外三手加起來的約 6.7 倍。',
      '這裡數的是已經加到 7.5bb 的牌。之後要碰到 CO 真的加到 15bb，才會有今天這個決定。'
    ],chart:chart('大盲加到 7.5bb 的範圍裡有幾組？',()=>
      perHand(raiseCandidates,h=>nodes[toFifteen].hands[h].reach),
      '還沒扣 CO 手上的兩張牌。這些組數不能直接當成每百手會看到的次數。','raise',' 組')},
    {title:'同樣要再放 22.5bb，為什麼敢推卻不敢跟？',paragraphs:[
      'CO 加到 15bb，大盲拿 54s、87s、55 都直接推回去。換成 CO 直接推 30bb，這三手全部棄牌。兩次大盲要多放的籌碼明明一樣。',
      'CO 加到 15bb 的範圍裡，有些 ATo、KQo 和 A9o 會在你推回去時棄牌。CO 直接全下的範圍裡沒有這些牌，這時大盲只能靠攤牌贏。要把兩邊算清楚，就從沒有機會讓對手棄牌的那一次開始。'
    ],chart:chart('面對 15bb 時推回去，或面對 30bb 時跟注，各有多常發生？',()=>
      raiseCandidates.flatMap(h=>[[h+' · 推',rate(toFifteen,'R30',h)],[h+' · 跟',rate(all,'C',h)]]),
      'A5o 約三分之一會推，乘上原來的 3.55 組，仍有約 1.16 組，比 54s 全部推還要多。',['jam','call','jam','call','jam','call','jam','call'])},
    {title:'大盲拿 54s，跟注全下能賺籌碼嗎？',paragraphs:[
      'CO 直接全下時，底池有 39bb，跟完 61.5bb。你要跟 22.5bb，光是算籌碼就需要約 36.59% 的權益。54s 只有約 33%，87s 也還差一點。',
      '55 就不一樣了。它對 CO 直接推的範圍有約 45% 的權益，依然會棄牌。先把這個例外留著，最後再回來看。'
    ],chart:chart('只算籌碼的打平門檻，和大盲面對 30bb 的單挑權益',()=>
      [['打平',percent(cost/atShowdown())],...perHand(raiseCandidates.slice(0,3),h=>percent(versus(quarter,h,'R30').eq))],
      '對手已經全下，沒有棄牌率可以幫忙。只要願意跟，就一定得比大小。')},
    {title:'換成面對 15bb，先找能打掉的牌',paragraphs:[
      '你有 5 和 4。CO 會拿 ATo、KQo、A9o 加到 15bb 再棄牌，這三手一張都沒被你擋住。至於會跟的 AK、QQ、KK，你也一張都沒擋到。',
      '已經查到回應的範圍裡，CO 有約 15.57 組會棄，33.82 組會跟。你推了，對手大約有 31.52% 棄牌。只要他棄牌，你可以直接拿下目前的 24bb。'
    ],chart:chart('大盲拿 54s 推回去，CO 各有幾組棄牌、跟注？',()=>
      [['棄牌',round(whenFolded('54s').weight)],['跟注',round(whenCalled('54s').weight)]],
      '只看有記錄的回應，另有 99、TT 合計約 0.024 組未列入。估算時也沒有納入其他人棄掉的暗牌。',['fold','call'],' 組')},
    {title:'有一張 A，真的比較容易讓 CO 棄牌嗎？',paragraphs:[
      '換成 A5o，你的確擋掉一些會跟的 AK、AQ，但同時也擋掉 CO 的 ATo 和 A9o。兩邊一起減少，算完棄牌率只比剛才高約 0.12 個百分點。換成 A4o，結果一樣。',
      'KJo 就不同了。K 會擋到 KQo，可是 J 完全沒碰到那三手會棄的牌，還能擋住 JJ、AJs。最後 CO 棄牌率接近 35%。如果只想讓對手棄牌，這五手裡 KJo 的效果最好。'
    ],chart:chart('輪流拿這五手牌推回去，CO 大約有多常棄牌？',()=>
      perHand(bluffCandidates,h=>percent(foldShare(h))),
      '先扣掉重疊的底牌，再把棄牌組數除以可查的回應總組數。','fold')},
    {title:'對手跟了，哪一手最想攤牌？',paragraphs:[
      '剛才 KJo 最容易讓人棄牌。結果 CO 跟注以後，KJo 的單挑權益只剩約 27%，反而是這五手裡最低的。54s 有約 34%，多了將近七個百分點。',
      'CO 跟注的範圍裡有很多 AK、AQ。拿 KJo 容易被 AK 壓制，拿 A5o 則同時會被 AK、AQ 壓制。54s 遇到這些大牌，兩張小牌都有機會靠中一對反超，還有同花和順子的可能。'
    ],chart:chart('CO 跟注 5bet 全下後，大盲的單挑權益',()=>
      perHand(bluffCandidates,h=>percent(whenCalled(h).eq)),
      '上一張比較對手會棄掉多少。這一張把會棄掉的牌全部拿走，只留下會跟注的組合。')},
    {title:'換成 QQ 跟注，兩手的順序又變了',paragraphs:[
      'CO 如果是 AKo，54s 有約 41% 權益，A5o 只有約 27%。換成 QQ，A5o 還有一張高牌，翻到 A 有機會贏。54s 光中一對就不夠了。',
      '對上 AKo，54s 比 A5o 多了大約十四個百分點的權益。假如 CO 拿到 AK 就直接推 30bb，面對他加到 15bb，54s 被跟注時還能比 A5o 多贏這麼多嗎？'
    ],chart:chart('CO 跟注的手牌不同，大盲的兩手牌怎麼比？',()=>
      ['AKo','QQ'].flatMap(other=>['54s','A5o'].map(h=>[h+' 對 '+other,percent(whenCalled(h).kept.find(d=>d.name===other).eq)])),
      '先固定一手對手的牌，就能看出兩張小牌在哪些對抗有用，在哪些對抗反而吃虧。')},
    {title:'把 AK 拿掉，再讓這兩手牌比一次',paragraphs:[
      '假設 CO 先加到 15bb 再跟注全下的牌裡，只有 AK 被移走。其他每一手維持原來的組數。剛才 54s 還領先 A5o 將近六個百分點，現在反而落後約 0.63 個百分點。',
      '下次看到對手喜歡把 AK 直接推完，記得回頭重看剩下的 4bet 範圍。這裡只調整被跟注的部分，對手棄牌的比例、你手上的 A 還能擋掉多少跟注，也要另外算。'
    ],chart:chart('CO 跟注的範圍裡有沒有 AK，影響大盲哪一手最多？',()=>
      ['54s','A5o'].flatMap(h=>[[h+' · 原範圍',percent(whenCalled(h).eq)],[h+' · 移除 AK',equityWithout(whenCalled(h),['AKo','AKs'])]]),
      '只用有回應的牌重新估算單挑權益。兩手的權益高低互換，全下的 EV 排序仍要看 CO 會棄哪些牌。')},
    {title:'拿 54s，兩種結果合起來算一次',paragraphs:[
      '從大盲現在的決定開始算。CO 棄牌，你相對於自己棄牌多拿 24bb。CO 跟注，你平均分回底池的 34.03%。拿 61.5bb 乘上這個比例，再扣掉要投入的 22.5bb，約少了 1.57bb。',
      '這兩種結果各乘上 31.52% 和 68.48%，加起來約多 6.49bb。這筆籌碼的來源很清楚，一部分來自對手棄牌，另一部分靠被跟時還能分回不少底池，才讓輸的那一項這麼小。'
    ],chart:chart('固定這桌的範圍，54s 推回去比棄牌多拿多少籌碼？',()=>
      [['對手棄牌',nodes[toFifteen].pot],['對手跟注',round(chipResult('54s'))],['合計期望',round(net('54s'))]],
      '用未四捨五入的數字加權。接下來要比較會不會出局，就回到原解的獎金 EV。',null,'bb')},
    {title:'為什麼 A5o 有時推，A4o 卻每次都棄？',paragraphs:[
      'A5o 和 A4o 幾乎打掉相同的牌，差別在被跟注後，A5o 約多半個百分點的權益。看獎金 EV，A5o 全下和棄牌的 EV 很接近，A4o 則再差了一點。A5o 的全下頻率可能受收斂誤差影響，這個邊界比精確比例更值得記。',
      '再往上看，KJo、QJo 主要靠阻擋對手的跟注範圍。拿 54s、87s 時，CO 棄牌的比例較低，可是一旦被跟注，兩手都還有三成多權益。這兩類牌都會推，適合推的原因卻不同。'
    ],chart:chart('大盲遇到 15bb，推回去比棄牌多多少獎金 EV？',()=>
      perHand(['54s','87s','KJo','QJo','A5o','A4o'],h=>afterFifteen(h,'R30')),
      '比較的是已經 3bet 到 7.5bb 的那一小部分。若一開始就多加注，走到這裡的範圍也會改變。','jam',ev)},
    {title:'最後回來看 55',paragraphs:[
      'CO 推 30bb，55 對他的範圍有約 45% 的單挑權益，報酬夠補跟注的籌碼成本。可是拿自己的比賽生命去跟，獎金 EV 還是比棄牌低。',
      'CO 只加到 15bb，你推回去就能打掉 ATo、KQo 和 A9o。這三手的兩張底牌都比 5 大。讓它們棄牌，你就能直接拿下底池，還少冒一次被淘汰的風險。'
    ],chart:chart('大盲拿 55，兩個決定各比棄牌多多少獎金 EV？',()=>
      [['對 15 · 推',afterFifteen('55','R30')],['對 30 · 跟',gap(all,'55','C','F')]],
      '這一手跟注開池超過 99%，拿來說明兩種決定的差異就好。',['jam','call'],ev)}
  ],
  transfer:'對手見過你推 54s，下一次連 ATo 都會跟，你拿 54s 還能照樣推嗎？',
  resolution:'假設其他牌沒變，你少了約九組棄牌。54s 對 ATo 有機會贏，可是原本這些情況可以直接拿到 24bb，現在還可能被淘汰。先重算全下的價值，再決定要保留哪些牌。',
  rule:'決定拿哪手牌全下，先看能打掉誰，再看被誰跟、跟了還有多少權益。最後回頭確認一開始有幾組值得 3bet。'
};

export const cutoffHalf=[half,last,five];
export const cutoffEvenBubble=[eight,ten];
