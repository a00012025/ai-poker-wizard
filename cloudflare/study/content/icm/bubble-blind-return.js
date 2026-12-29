import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {ev,premium,versus} from '../final/seat-evidence.js';

const tables=[9572,9524,11588,11601],left=[250,180,160,152];
const prices=['R5','R4.5','R4.5','R5'];
const bb=tables.map(t=>'t'+t+'-BB-HJ');
const hj=tables.map((t,i)=>'fu-'+t+'-HJ-BB-'+prices[i]);
const end=hj.map(id=>id+'-R15');
const first='s17636-BB-HJ',last=end[3],raise=bb[3],respond=hj[3];
const direct='fu-11601-HJ-BB-R15';
const stage=read=>left.map((n,i)=>[n+' 人',read(i)]);
const tags=['千人賽','ICM','泡沫前','非對稱碼量','25bb','15bb','HJ','BB','3bet','4bet jam'];
const heroEquity=(i,h)=>versus(hj[i],h,'R15','eq');
const afterJam=(h,action)=>versus(last,h,action,'eq');
const order=[3,0,1,2];
const endpoints=(hands,read)=>hands.flatMap(h=>[0,3].map(i=>[h+" · "+left[i]+" 人",read(i,h)]));

export const bubbleBlindReturn=[
  {
    id:'bubble-blind-return',title:'泡沫前，BB 拿 AJs 加到 5bb，還要跟注全下嗎？',
    approachStudy:'approach/far/BB-HJ/152/AJs/jam/250',
    pressurePreset:{track:'far',remaining:152,hero:7,villain:3},
    focus:'AJs',tags:[...tags,'AJs','ATo','風險溢價'],
    nodeIds:[...order.map(i=>end[i]),...bb,...hj,first,direct],
    holding:'AsJs',focusByNode:{[direct]:'T9s',[respond]:'T9s'},
    intro:'千人賽剩 152 人。HJ 有 25bb，開到 2bb。你在大盲有 15bb，拿 A♠️J♠️ 加到 5bb，HJ 推到有效籌碼 15bb。小盲只有 10bb，已經棄牌。這時候跟注，輸了就會比他早出局。',
    question:'如果你打算拿 AJs 跟注全下，為什麼一開始還要加到 5bb，讓 HJ 有機會推回來？',
    feedback:'走到這裡的 AJs 每次都跟。不過你拿到 AJs 的時候，大部分會先把 15bb 推出去。這兩個決定要分開看，才知道到底哪些牌在承擔出局的風險。',
    transfer:'如果翻開大盲的跟注範圍，發現 AKs 和 AJs 都是 100% 跟注，碰到哪一手的機會比較大？',
    resolution:'這條線上 AJs 有約 1.09 組，AKs 只剩約 0.05 組。兩手原本都是四組，但 AKs 幾乎都在前一步直接推了。站在 HJ 的角度，還要再扣掉與自己底牌衝突的組合。',
    rule:'泡沫前面對再加注，先算棄牌能留多少籌碼。想知道誰會被淘汰，還得看每手牌有幾組真的會走到這一步。',
    sections:[
      {title:'四組 AJs，有幾組會遇到這個決定？',paragraphs:[
        '先回到 HJ 剛開池的時候。固定這桌八個位置的籌碼，從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。假設只看 Chip EV，你拿到 AJs 幾乎都直接全下。',
        '剩 152 人時，有 27.28% 會先加到 5bb，另外 72.72% 直接全下。四組 AJs 乘上 27.28%，只剩約 1.09 組留在這條線上等 HJ 回應。',
        '這也解釋了為什麼你在跟注表裡可以看到 100%，回頭看第一個決定卻只看到 27%。前者看已經加到 5bb 的 AJs 怎麼回應，後者看拿到 AJs 時有多常先加到這個尺寸。'
      ],chart:chart('大盲拿 AJs，面對 HJ 開池直接推 15bb 的頻率',()=>[
        ['Chip EV',rate(first,'RAI','AJs')],...stage(i=>rate(bb[i],'R15','AJs'))],
        '剩 160 人時，約一半直接推。再少八個人，直接推又回到七成以上。中間兩桌的 3bet 尺寸也變了。','jam',undefined,0)},
      {title:'兩次都是全下 15bb，跟注的價格會一樣嗎？',paragraphs:[
        '剩 250 人和 152 人，大盲都加到 5bb。HJ 推回來，底池裡有兩家投入的 20bb、小盲的 0.5bb 和 1bb 的 ante。你要補 10bb，跟完的底池是 31.5bb，只看籌碼要有 31.75% 的勝率。',
        '剩 180 和 160 人時，這桌大盲加到 4.5bb。最後的底池沒變，卻要再補 10.5bb，換成 33.33%。比較四個階段時，這半個大盲也要算進去。',
        '不管是哪種價格，走到最後的 AJs 都跟注。下面這張圖先把其他牌一起算進來。剩 152 人的整段範圍只跟了約 45%。哪些牌讓這個數字掉到一半以下？'
      ],chart:chart('大盲做過非全下 3bet，面對 HJ 推回來的整體跟注率',()=>stage(i=>rate(end[i],'C')),
        '只比同樣加到 5bb 的兩端，從 58.01% 降到 44.93%。中間兩桌則是從 4.5bb 開始算。','call')},
      {title:'把全下範圍攤開，先找出 AJs 贏誰',paragraphs:[
        'HJ 當然會推 AQo、AKo。拿 AJs 擋掉一張 A 之後，這兩手加起來仍然接近 18 組。只想到這裡，跟注確實會覺得很勉強。',
        '但 HJ 也會拿 A3o 推，四組 T9s 更是全部推。拿 AJs 遇到 A3o，兩家都中 A 的時候你有更好的踢腳。換成 T9s，對手連一張比你的 J 大的牌都沒有。這些對局都得算進去。',
        '先扣掉和你底牌衝突的組合，再按 HJ 各手牌推到 15bb 的組數加權，平手各分一半。AJs 對這段全下範圍約有 54% 權益。對照剩 250 人，同樣是加到 5bb 再面對全下，這個數字還不到 48%。'
      ],chart:chart('大盲拿 AJs，對 HJ 全下範圍的估計勝率',()=>stage(i=>heroEquity(i,'AJs')),
        '依翻前各牌型的對戰勝率和組合數加權。HJ 整體推得更少，留下來的牌卻讓 AJs 更好打。')},
      {title:'如果大盲一開始就推，還會遇到 T9s 嗎？',paragraphs:[
        '把剛才的決定倒回去。你拿 AJs，這次直接推 15bb。HJ 拿 T9s 就只剩跟注或棄牌，沒辦法再讓你棄牌。剛才會主動全下的四組 T9s，現在全部棄牌。',
        'A3o 也一樣。你只加到 5bb，HJ 拿 A3o 有將近一半的機會推回來，能打掉你範圍裡的 A9o、A5o。你直接推，裡面沒有 A9o 和 A5o，卻有每一組 AJo。這時 HJ 拿 A3o 跟注，只能靠發出來的牌贏你。原解裡 A3o 面對 5bb 時全下和棄牌的 EV 很接近，混合比例可能受求解誤差影響。',
        '所以你直接推，AJs 被跟注時對 HJ 只剩約 38% 勝率。先加到 5bb 再跟注全下，則有約 54%。但直接推也會讓 HJ 約四分之三的開池範圍棄牌，當場贏走底池。只比打光後的勝率，就會漏掉這部分價值。'
      ],chart:chart('剩 152 人，HJ 拿哪幾手牌願意跟大盲打光？',()=>['T9s','A3o'].flatMap(h=>[
        [h+' · 跟注 15bb',rate(direct,'C',h)],[h+' · 面對 5bb 推回去',rate(respond,'R15',h)]]),
        '兩條線最後都要投入 15bb。差別在於輪到 HJ 時，HJ 還有沒有機會讓大盲棄牌。',['call','jam','call','jam'])},
      {title:'換成 ATo，勝率也變高了，怎麼反而要棄牌？',paragraphs:[
        '剩 250 人，ATo 對 HJ 的全下範圍約有 40% 勝率，這條線上的 ATo 會跟。剩 152 人，勝率提高到約 49%，走到這裡的 ATo 卻全部棄牌。',
        '如果現在棄牌，你還有 10bb。小盲原本有 10bb，這手已經放了半個大盲，剩下 9.5bb。你跟注贏了能變成 31.5bb，輸了卻會比小盲早出局。越接近泡沫，保住這 10bb 的獎金價值就越不能忽略。',
        '開打前，大盲對 HJ 的風險溢價從約 5.9% 升到 17.6%。這是整桌籌碼尚未投入時的對位資料。已經加到 5bb 之後，棄牌能留下的籌碼變了，直接把這個數字加到 31.75% 上會算錯。'
      ],chart:chart('同一組籌碼，大盲面對 HJ 的風險溢價',()=>stage(i=>premium(tables[i],7,3)),
        '看大盲輸給 HJ 的方向。反過來是 HJ 輸了仍有 10bb，兩家承擔的風險不一樣。')},
      {title:'回到牌桌，哪幾手要在加注前先想好？',paragraphs:[
        '現在直接看剩 152 人這手牌。ATo 跟注全下的 EV 比棄牌低，AJs 則明顯高於棄牌。兩手都拿著 A，碰到 HJ 的 AJo 卻差很多。ATo 常被踢腳壓制，AJs 對 AJo 則有相同點數，還多了同花的機會。',
        '實戰先把 AJs 放進「加到 5bb 後願意跟注」的那一邊。ATo 在這桌約 96% 直接平跟開池，偶爾加到 5bb，遇到全下要能放掉。不要因為兩手都擋住 AA 和 AK，就替它們安排相同的後續行動。',
        '最後回到最初的問題。AJs 直接推和加到 5bb 的 EV 只差 0.00068，可能受收斂誤差影響。兩種打法都能用。真正影響這手牌的，是你選了 5bb，遇到全下又把原本應該跟的 AJs 棄掉。'
      ],chart:chart('剩 152 人，大盲跟注全下比棄牌多多少 EV？',()=>['A9o','ATo','AJs','AQs'].map(h=>[h,gap(last,h,'C','F')]),
        '單位沿用同一桌的獎金解。ATo 和 AJs 分在零的兩側，不能只憑底池賠率決定。',null,ev,0)},
    ],
  },
  {
    id:'bubble-kings-flat',title:'HJ 面對大盲 3bet，為什麼 T9s 推，KK 卻跟注？',
    tags:[...tags,'T9s','KK','KQo','極化'],focus:'KK',
    nodeIds:[respond,hj[0],raise,bb[0],last,end[0],'fu-11601-HJ-BB-R15'],
    focusByNode:{[last]:'AA',[end[0]]:'QQ'},
    pressurePreset:{track:'far',remaining:152,hero:3,villain:7},
    holding:'KsKh',
    intro:'換你坐在 HJ。千人賽剩 152 人，你有 25bb，開到 2bb。小盲只剩 10bb，已經棄牌。大盲有 15bb，加到 5bb。你手上是 K♠️K❤️。如果大盲直接推 15bb，跟注很容易。現在他只加到 5bb，你會只補 3bb，還是再放 13bb，讓大盲決定剩下的 10bb 要不要跟？',
    question:'把手牌換成 T♠️9♠️，有沒有可能反而更想全下？',
    feedback:'這桌的 KK 幾乎都跟，T9s 卻每次都推。想知道為什麼，先看大盲最強的幾手牌，在加到 5bb 以前做了什麼選擇。',
    transfer:'如果把 KQo 換成 KQs，面對 5bb 會不會跟 T9s 一樣推回去？',
    resolution:'KQs 約 99.8% 平跟。多了同花機會，平跟看翻牌就有價值。即使推回去能讓大盲棄牌約 55%，被跟注時的估計勝率仍只有約 21%，全下的 EV 低於平跟。',
    rule:'想拿大對子推回去，先找到願意跟注的較弱牌。想拿同花連張詐唬，再看能打掉哪些領先自己的牌，以及平跟本來值多少。',
    sections:[
      {title:'先退回剩 250 人，看看原本怎麼打',paragraphs:[
        '兩桌都讓 HJ 拿 25bb，大盲拿 15bb。其他六個位置的籌碼也固定，從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。HJ 都開到 2bb，大盲都加到 5bb。',
        '剩 250 人時，HJ 拿 KK 每次都推到 15bb，拿 T9s 則約八成棄牌、兩成跟注。再看剩 152 人，這兩手的全下頻率幾乎對調了。位置、價格和有效碼量完全一樣，先別急著把它記成泡沫前要慢打 KK。',
        '接下來有兩個問題。第一個是 KK 推了之後，原本願意跟注的牌去了哪裡。第二個是 T9s 推出去，到底能打掉哪些牌。'
      ],chart:chart('HJ 開池後遇到 5bb 的 3bet，哪些牌會推回去？',()=>endpoints(['KK','T9s'],(i,h)=>rate(hj[i],'R15',h)),
        '只比較同一個開池位置、同一組籌碼和同一個 3bet 尺寸。','jam',undefined,0)},
      {title:'大盲拿 QQ，還會先加到 5bb 嗎？',paragraphs:[
        '剩 250 人，大盲的 QQ 有約 54% 加到 5bb，AQs 也有七成。這兩手加完，遇到 HJ 推回來都會跟。你拿 KK 當然希望它們留下來。',
        '剩 152 人，QQ 每次都直接推，AQs 也有將近 98% 直接推。只要你看到的是 5bb，原本很想打光的對象就先少了這兩手的絕大部分。',
        '反過來，AA 還是六組全在。大盲加到 5bb 的範圍變得很極化，強的一邊集中在 AA，另一邊有 A9o、A5o、A4o 等準備遇到全下就棄牌的牌。看到這個尺寸，不能把直接推 15bb 的強牌也算進來。'
      ],chart:chart('大盲面對開池，選擇加到 5bb 的頻率',()=>endpoints(['KK','QQ','AQs'],(i,h)=>rate(bb[i],'R5',h)),
        '剩 152 人，大盲拿 KK 約 95% 直接推，拿 QQ 每次都直接推。AA 在這兩桌則都只加到 5bb。','raise')},
      {title:'KK 被跟注時，六組 AA 占了多少？',paragraphs:[
        '你拿 KK，擋不住任何一組 AA。扣掉兩張 K，估計大盲還會跟注全下的牌只剩約 7.2 組，裡面就有六組 AA。其餘的牌大多是 AJs。',
        '把平手分到的那一半也算進去，KK 推了被跟注，估計只剩 26% 權益。換成 T9s，被跟注時也有約 25%。這兩手的起手牌強度差很多，對這麼集中的跟注範圍，結果卻很接近。',
        '現在回頭看 KK 平跟會如何。只要再放 3bb 就能帶著位置看翻牌，讓大盲的 A9o 和 A5o 都留在底池裡。翻出 9、6、2，你還有機會向一對 9 拿價值。代價是偶爾翻出 A，讓原本應該棄牌的 Ax 反超。'
      ],chart:chart('HJ 推到 15bb，被大盲跟注後的估計勝率',()=>endpoints(['KK','T9s'],(i,h)=>versus(end[i],h,'C','eq')),
        '固定 HJ 的牌，扣除衝突組合，再以大盲每手先加注、再跟注的比重估算。')},
      {title:'同樣能打掉 A9o，哪一手更需要它棄牌？',paragraphs:[
        'T9s 看到 A9o 棄牌會很高興。兩手都有 9，單靠配到 9 通常贏不了。對手換成 A5o，T 和 9 都有機會幫你反超，但現在領先的仍是對方。',
        '把大盲遇到全下會棄的牌放在一起。假設雙方一路看到河牌，T9s 對它們大約只有 44% 勝率。你全下打掉的這段範圍，平均還比你強。KK 對同一類會棄牌的對手卻有約 71% 勝率。',
        '這就是兩手的差別。KK 可以讓許多比自己弱的牌留下來，T9s 則有機會把一批目前領先自己的牌打掉。兩手推了被跟注都不好受，但選擇平跟所能保留的價值差很多。'
      ],chart:chart('假設大盲會棄的牌也看到河牌，HJ 有多少勝率？',()=>['KK','T9s'].map(h=>[h,afterJam(h,'F')]),
        '這裡只算攤牌勝率。平跟還有翻後決策，不能把這個數字直接當成平跟 EV。')},
      {title:'這麼說，KQo 也能拿來推嗎？',paragraphs:[
        'KQo 一樣能打掉比自己好的 Ax，而且估計可以讓大盲棄牌約 55%，甚至比 T9s 多一點。但它被跟注後只剩不到 17% 勝率。對手最常翻出 AA，你湊到一對 K 或一對 Q 都還不夠。',
        'T9s 對 AA 也落後，不過兩張牌同花，又有多種成順方式。KQo 對同一段範圍少了將近 8% 的勝率，這一桌面對 5bb 全部棄牌。',
        '所以實戰遇到只剩 15bb 卻不直接推的對手，先回想他拿 QQ、AK 會用哪個尺寸。如果他也會把 QQ 放在 5bb 裡，還願意跟注全下，KK 直接推能拿到的價值就會增加。至於 T9s，要先確認他會不會拿足夠多的弱 Ax 加到 5bb。少了那些會棄牌的組合，照著這桌推就很危險。'
      ],chart:chart('剩 152 人，HJ 推了被跟注後的估計勝率',()=>['KQo','T9s','KK'].map(h=>[h,afterJam(h,'C')]),
        'KQo 雖然沒有實際推，仍可固定這手牌，拿大盲在這個價位的跟注範圍來對照。')},
    ],
  },
];
