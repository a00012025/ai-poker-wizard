import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combos} from './seat-evidence.js';
import {step} from './prize-open-evidence.js';
import afterOpen from './cutoff-forty-folds.json' with {type:'json'};
import afterJam from './cutoff-forty-blind.json' with {type:'json'};

const {decision,jam,open,folds,hands,pot,call}=afterOpen;
const common=['翻前','決賽桌','均碼 40bb','非對稱碼量','Chip EV','CO','BB','3bet jam','30bb','45bb','跟注全下','bunching effect'];
const connectors=['JTs','QJs','T9s'],edge=[...connectors,'KQs'];
const triple=['只算兩家','四家棄','六家棄'];
const round=(x,d=2)=>+x.toFixed(d);
const callRates=names=>()=>names.map(h=>[h,rate(decision,'C',h)]);
const cards=(h,k)=>versus(jam,h,'R30').kept.find(t=>t.name===k);
const against=key=>()=>connectors.flatMap(h=>['AQo','99'].map(k=>{
  const t=cards(h,k);
  return [h+' 對 '+k,key==='w'?round(t.w):percent(t.eq)];
}));
const six=h=>hands[h].steps[1];
const conditioning=names=>()=>names.flatMap(h=>{
  const row=hands[h];
  return [row.base,...row.steps.map(s=>s.equity)].map((x,i)=>[h+' '+triple[i],percent(x)]);
});

const jackTen={
  id:'ft-forty-jack-ten',title:'CO 拿 JTs 跟注 30bb 全下，QJs 擋住更多 AQo 怎麼反而棄牌？',
  tags:[...common,...edge,'AQo','99','AJo','阻擋效應'],
  focus:'JTs',holding:'JsTs',nodeIds:[decision,jam,open,...folds],
  focusByNode:{[jam]:'AQo',...Object.fromEntries(folds.map(k=>[k,'72o']))},
  intro:'回到只算籌碼的那桌。前四家有 100、35、50、15bb，都棄牌。你在 CO 有 30bb，拿 J♠️T♠️ 開到 2bb。BTN 25bb 和小盲 20bb 都棄牌，45bb 的大盲推到 30bb。你要跟注，就得把最後 28bb 都放進去。',
  question:'大盲拿來推的牌裡，組數最多的是 AQo。你手上的 J 和 T 都沒擋到它，為什麼換成有一張 Q 的 QJs，反倒更不願意跟？',
  feedback:'QJs 讓你少碰到約兩組半 AQo，真的遇上它時，兩家若只中一對 Q，你卻落後。還要再查一次，那六家願意棄牌，會讓你更常撞上口袋對還是兩張大牌？',
  sections:[
    step('大盲推到 30bb，他還有 15bb，你要補多少？',[
      '桌上有你開池的 2bb、大盲的 30bb、小盲的 0.5bb 和前注 1bb，合計 33.5bb。他多出的 15bb 不在池裡。你跟 28bb，最後分 61.5bb。把 28 除以 61.5，打平要有約 45.53% 權益。',
      '這桌你拿 JTs、QJs、KQs 和 T9s 都會先開到 2bb。等大盲推完，JTs 全跟，QJs 和 T9s 全棄。KQs 約七成跟。回想剛才那桌 BTN 拿 QJs 主動反推的例子，這裡你已經沒有機會讓大盲棄牌。',
    ],'只算籌碼，CO 開到 2bb 再遇到大盲推 30bb 的跟注率',
    callRates(['JTs','QJs','KQs','T9s','AJo']),
    '大盲在這桌約有 3.21% 推。計入決賽桌名次獎金那桌只有約 0.31%，不能把這張跟注表拿去對付那一批牌。','%','call'),
    step('一張 Q 拿掉了幾組 AQo？',[
      '大盲約有 42.51 組會推。AQo 十二組，乘上約 84.29% 的全下頻率，約 10.11 組。你拿 J♠️T♠️，一組都沒擋到。改拿 Q♠️J♠️，對手的 Q♠️ 搭配另外三種花色的 A 都不能出現，剩下九組乘完約 7.59 組。',
      '再換成 T♠️9♠️，AQo 還是約 10.11 組。大盲的 99 卻從原本的六組剩三組，加權後約剩 2.51 組。兩手都能少碰到幾組自己怕的牌，原解卻都不跟。',
    ],'先不管其他六家棄了什麼，扣掉 CO 底牌後，大盲全下的加權組數',
    against('w'),'每兩列固定一手 CO 的底牌。只列大盲拿 AQo、99 的部分，兩列加起來不是全部的反推牌。',combos,'jam'),
    step('少遇到的好處，和遇到時的代價',[
      '假設大盲拿 A❤️Q🔷。你若拿 Q♠️J♠️，翻牌 Q☘️8🔷3❤️，兩家都是頂對，你的 J 踢腳落後。換你拿 J♠️T♠️，遇到同一手 AQo，你手上的 J 和 T 都有機會單獨配對領先。若翻牌 T☘️8🔷3❤️，你就領先了。',
      '翻前固定對 AQo，QJs 約有 31% 權益，JTs 有約 40%。看 99 更明顯。JTs 跟 QJs 各有兩張比 9 大的牌，T9s 只剩一張 T。你手上的 9 擋住了一半的 99，真的碰上時卻只分到約 39%。',
    ],'翻前單挑，指定 CO 和大盲各自的起手牌，CO 有多少權益？',
    against('eq'),'每種對戰抽樣 25 萬次合法花色和公牌，平手算一半。這裡沒有把剛才的兩個翻牌固定下來。'),
    step('如果只看兩家，T9s 看起來也夠跟',[
      '現在把大盲所有會推的牌加回去。先只發兩家底牌，扣掉不能同時出現的花色，每一種合法對戰都把剩下四十八張牌能發的 1,712,304 種公牌算完。JTs 約 46.64%，QJs 約 44.69%。拿 45.53% 當界線，一手跟、一手棄。',
      'T9s 卻有約 45.84%。如果算到這裡，你可能想把它也跟進去。可是前面六家拿 72o 都會棄牌，拿 AKo 卻沒有一家會棄牌。看到六次棄牌，剩下的牌就跟隨機拿走十二張有差別。這種現象叫 bunching effect。',
    ],'CO 對大盲整個反推範圍，計入六家棄牌前後的權益',
    ()=>connectors.flatMap(h=>[[h+' 兩家',percent(hands[h].base)],[h+' 六家棄',percent(six(h).equity)]]),
    '六家棄牌按每個位置當時的策略重新抽樣，每手約 1,024 萬次，含平分。這三手的 95% 信賴區間半寬都小於 0.01%。'),
    step('大盲還是照原本的方式推，怎麼口袋對變少了？',[
      '固定你拿 T♠️9♠️。只看兩家，大盲的反推裡有約 51% 是對子。計入六家棄牌，口袋對剩約 45%，AQ 和 AK 合計卻從約 28% 增加到 32%。即使大盲拿到 AQo 時還是用同樣的頻率推，拿到這手牌的機會已經不同。',
      '先只換對手拿牌的比例，你估計少約 0.52% 權益。公牌也要從六家拿完底牌之後剩的牌裡發，再少約 0.11%。兩筆合起來，你的 T9s 從約 45.84% 降到 45.21%，已經低於要跟的價格。',
    ],'CO 拿 T9s，大盲已經推了，口袋對和兩種大牌各占多少？',
    ()=>[['對子','pairs'],['AQ、AK','aqAk']].flatMap(([s,k])=>{
      const row=hands.T9s.groups[k];
      return [[s+' 兩家',percent(row.baseShare)],[s+' 六家棄',percent(row.share)]];
    }),'這裡的分母是大盲已經反推的全部組合。其餘還有 A2o、A3o、AJo 等牌。'),
    step('把分到的底池換回 bb，再查一次原解',[
      '用沒四捨五入的數字算。T9s 的權益乘 61.5，再扣掉 28，約少 0.193bb。原解跟比棄少約 0.208bb。JTs 則是兩種算法都多賺超過 0.8bb。這兩手都不需要用很細的混合頻率來記。',
      '看 KQs。重播估計跟比棄少約 0.042bb，原解卻多約 0.007bb，連正負都不同。重播用每手牌公布的行動比例，能檢查棄牌資訊的影響，不能重建原解所有細節。兩者相差約 0.049bb，比重播的 95% 信賴區間半寬約 0.003bb 大得多，別把它說成某一種跟法穩賺。',
    ],'CO 跟注比棄牌多多少籌碼？比較六家棄牌的重播與原解',
    ()=>edge.flatMap(h=>[[h+' 重播',round(six(h).equity*pot-call,3)],[h+' 原解',round(gap(decision,h,'C','F'),3)]]),
    '全部從 CO 剩下 28bb 的決定開始算。開池的 2bb 早就在底池，不再扣一次。','bb'),
    step('也有手牌只算兩家會錯過一次跟注',[
      '換成 A♠️J🔷。先只算兩家，約 45.03%，還不夠。計入 UTG 到 HJ 的四次棄牌，已經升到 46.12%。再加上 BTN 和小盲兩家，約 46.75%。這次跟注的原解比棄牌高約 0.781bb。',
      '這裡也有兩個方向。大盲推牌的組成改變，AJo 的權益少約 0.49%。但換成這六家棄牌以後的公牌分布，又多了約 2.21%。拿 T9s 時兩筆都往下，換 AJo 卻往不同方向走。',
    ],'先加前四家棄牌，再把 BTN 和小盲兩家放回來，CO 的權益怎麼變？',
    conditioning(['AJo','KQs']),
    '整條行動線都相同，只改估算時採用幾家的棄牌資訊。KQs 即使加完六家仍在價格附近，以原解的跟注和棄牌 EV 一起判斷。'),
  ],
  transfer:'把起手牌換成 J♠️9🔷。這桌只算籌碼，J9o 有約三分之二會開到 2bb，看到大盲推，能跟著 JTs 一起跟嗎？',
  resolution:'J9o 到這裡全部棄牌。跟比棄少約 2.74bb。開池接近打平的牌，遇到大盲真的推回來，可能很容易決定要放棄。',
  rule:'先看手上的牌擋掉哪些組合，再算對手真的拿到那些牌時你能分到多少。估計權益貼近底池賠率時，把前面幾家的棄牌也放回去檢查。',
};

export const assumedCutoffCall=h=>/^(99|TT|JJ|QQ|KK|AA|A[KQ][so])$/.test(h);
const reshoves=['88','77','AQo'];
const replay=h=>afterJam.bb.hands[h];
const knownCalls=h=>versus(decision,h,'C');
const compare=read=>()=>reshoves.flatMap(h=>read(h).map(([s,v])=>[h+' '+s,v]));
const plainAndSix=(before,after)=>compare(h=>[
  ['兩家',percent(before(knownCalls(h)))],['六家棄',percent(after(replay(h)))],
]);
const estimatedGain=(share,equity)=>{
  const middle=nodes[jam].pot,putIn=nodes[decision].pot-middle;
  return round((1-share)*middle+share*(equity*pot-putIn),3);
};

const eightsCalled={
  id:'ft-forty-eights-called',title:'大盲拿 88 推到 30bb，CO 連 55 都會跟，怎麼推的收益還是沒那麼高？',
  tags:[...common,'44','55','66','77','88','AQo','小口袋對'],
  focus:'88',holding:'8s8d',nodeIds:[jam,decision,open,...folds],
  focusByNode:{[decision]:'55',[open]:'55',...Object.fromEntries(folds.map(k=>[k,'A4o']))},
  intro:'這桌只算籌碼。前四家棄牌，CO 有 30bb，開到 2bb，BTN 25bb 和小盲 20bb 都棄牌。你在大盲有 45bb，拿 8♠️8🔷 推到 30bb。先前假設 CO 只跟 99 以上、AK 和 AQ，估計你推一次賺約 2.60bb。',
  question:'知道 CO 其實還跟六組 77、部分 55 和 66，你會把 88 的估計收益往上調，還是往下調？',
  feedback:'先把真正的跟注牌放回去，確實會往上調。但還要考慮桌上另外六家已經棄牌。要算推一次賺多少，連對手跟不跟、跟了大盲能贏多少，都要再算。',
  sections:[
    step('先坐到 CO，拿 55 要不要再放 28bb？',[
      '這桌從 UTG 起依序有 100、35、50、15、30、25、20、45bb。你在 CO，這次先當作不知道大盲是哪兩張牌。開到 2bb 後，大盲推到 30bb，跟完爭 61.5bb。你拿 44 到 88 都會開池，卻只有 77、88 兩手每次都跟注全下。',
      '55 跟約 20%，66 約 56%。跟比棄分別少約 0.014bb 和 0.002bb，很接近打平，可能有收斂誤差。差距大的是兩端，44 跟比棄少約 1.44bb，77 卻多約 2.14bb。把六家棄牌都算進去重播，44 約有 43.18% 權益，77 約有 49.03%，剛好在打平門檻兩側。',
    ],'大盲已經推到 30bb，CO 拿各種口袋對的跟注率',
    callRates(['44','55','66','77','88']),
    '這是 CO 面對大盲整段反推範圍的原解。假設 CO 知道大盲恰好是 88，會變成另一個問題。','%','call'),
    step('只算前四家棄牌，會高估這兩手小對子',[
      '假設先只發給 CO 和大盲兩家。按大盲每手反推的組數加權，算完每一種合法對戰的公牌，55 約有 46.95% 權益。把先棄的 UTG 到 HJ 四家加回來，仍有約 46.01%。單看這兩個結果，都高於 28 除以 61.5 的 45.53%。',
      '再算上 BTN 和小盲。對 2bb 開池，他們拿 AKo 都不會棄牌，拿 72o 卻都棄。你知道兩家已經棄牌，剩下哪些牌能發給大盲、哪些可能發到公牌，機率都會改變。這次 55 估計只剩約 45.43%，66 也只剩 45.51%。以 55 來說，重播是跟注約虧 0.063bb，原解卻只少約 0.014bb。兩種算法都落在虧損那一側，差額仍值得留意。',
    ],'CO 拿 55、66，依序加回六家的棄牌資訊',
    conditioning(['55','66']),
    '每組第一列算完全部合法公牌，後兩列按各位置的策略重播約 1,024 萬次。兩手計入六家後，95% 信賴區間半寬都小於 0.01%。'),
    step('對手少拿對子推，怎麼 55 反而更難跟？',[
      '拿 55，只看兩家時，對方推的牌裡約 53% 是口袋對。計入六家棄牌，約剩 48%。如果只換大盲各種底牌出現的機率，公牌還照兩家底牌以外的四十八張來發，55 反而多約 0.56% 權益。',
      '可是公牌不能再用那十二張棄牌。這一步估計少約 2.08%，抵過前面的好處。以對上 AQ 或 AK 為例，55 原本約有 54% 權益，計入六家以後只剩約 51%。',
      '換 CO 拿 88，對方的 77 和 33 都比你小，對上各有八成左右的權益。現在大盲的口袋對占比減少，光換對手拿牌機率這一步，88 反而少了約 0.81%。',
    ],'CO 的權益變了多少？先換大盲的手牌比例，再換剩下的公牌',
    ()=>['55','66','88'].flatMap(h=>[[h+' 對手',percent(six(h).composition)],[h+' 公牌',percent(six(h).runout)]]),
    '同一手的兩個數字相加，是從只算兩家到計入六家棄牌的權益差。比較的是同一套反推打法。',' 個百分點'),
    step('換回大盲，翻開你自己的兩張 8',[
      '站在大盲這邊，約 440.40 組有明細的開池牌裡，CO 約有 122.47 組跟注。你拿 8♠️8🔷，對方的 88 只剩 8❤️8☘️ 一組。跟注牌少了五組，開池牌還要扣掉一些 A8、98 等組合。最後約 413.40 組開池，117.47 組跟。',
      '其中約六十八組是最早試算的 99 以上、AK 和 AQ。多出約 11.56 組口袋對，分別來自 55 約 1.20 組、66 約 3.36 組、77 六組和 88 一組。其他約 37.91 組包含 AJo、JTs 等牌。',
      '只算兩家，88 對原本那批牌有約 36% 權益，對多出來的口袋對約 79%，對其他新增的跟注約 53%。三批合起來，估計被跟時約有 45.52% 權益。',
    ],'扣掉大盲的 8♠️8🔷，CO 願意跟注全下的牌分成哪三批？',()=>{
      const parts=[0,0,0];
      for(const {name,w} of knownCalls('88').kept){
        const core=assumedCutoffCall(name);
        parts[core?0:name.length===2?1:2]+=w;
      }
      return ['原先假設','其餘對子','其餘非對子'].map((s,i)=>[s,round(parts[i])]);
    },'CO 有 73 種牌的回應明細，另有 A4o 約 0.0012 組開到 2bb，這一手沒列出後續，先從跟注和棄牌兩邊都排除。',combos,'call'),
    step('CO 的跟注率有三個數字，該用哪一個？',[
      '不指定大盲拿哪一手，原解顯示 CO 約 27.81% 跟。固定大盲是 88，只扣這兩張牌，用 117.47 除以 413.40，估計是 28.41%。再把六家棄牌都計入，估計約 29.86%。',
      '大盲換拿 77，光看兩家也會得到 28.41%。改成 A♠️Q🔷，擋掉三組 AA、三組 QQ，還少碰到幾組 AK、AJ。這手只算兩家約 26.42% 被跟，連六家一起算約 27.37%。',
    ],'固定大盲的一手反推牌，CO 有多常跟注？',
    plainAndSix(g=>g.share,g=>1-g.foldKnown),
    '重播分開估算 CO 跟和棄時，其他六家同時棄牌的機率，再按合法組數合併。大盲拿這三手時，CO 沒列出回應的 A4o 估計都不到開池範圍的 0.001%。','%','call'),
    step('少拿幾次盲注，能解釋多少差距？',[
      '拿 88，只算兩家時，CO 跟了，你平均拿回 61.5 乘 45.52%，約 28bb。你在繳了大盲後要再拿出 29bb，平均虧約 1bb。加上約 72% 直接拿走 4.5bb 的那些次數，估計推一次賺約 2.94bb。',
      '把被跟的比例改成 29.86%，先假設攤牌仍然只虧 1bb。推一次還能賺約 2.86bb。但計入六家棄牌，你被跟時的權益也從約 45.52% 降到 43.25%。現在每次被跟平均虧約 2.40bb，整筆推的收益便降到約 2.44bb。',
    ],'只看 CO 願意跟的牌，大盲被跟注後的估計權益',
    plainAndSix(g=>g.eq,g=>g.equityVsCalls),
    '拿 AQo 是反例。計入六家以後也更常被跟，但被跟的權益提高到約 48.41%，被跟時平均還能賺約 0.77bb。'),
    step('原解是 2.47bb，最後還有一點差距',[
      '88 那題從假設只跟六十八組時的 2.60bb，換成 CO 真的會跟的牌，估計約 2.94bb。再計入棄牌資訊，約 2.44bb。可以看出，先前低估跟注組數、又忽略六家棄牌，兩件事對估計的影響剛好相反。',
      '看 77、88 和 AQo，重播都比原解低約 0.03bb。即使把沒列明細的 A4o 全部當成對你最有利或最不利的結果，對這三手各自的影響也不到 0.001bb。重播用另一套抽樣方式核對過，仍無法從手上的資料確定差距的來源。',
      '這一點差距值得在意嗎？拿 88，原解直接推比加到 7.5bb 只高約 0.011bb。假如把重播的全下收益拿去跟原解的加注收益比，反而會選成加注。要排打法，回到同一份原解，把三個動作一起看。',
    ],'大盲推一次比直接棄牌多多少籌碼？依序看兩家、六家棄牌和原解',
    compare(h=>{
      const c=knownCalls(h),actual=replay(h);
      return [['兩家',estimatedGain(c.share,c.eq)],['六家棄',estimatedGain(1-actual.foldKnown,actual.equityVsCalls)],
        ['原解',round(gap(jam,h,'R30','F'),3)]];
    }),'兩家用各種對戰的攤牌權益抽樣加權。六家重播對每手的跟注、棄牌和未列明細三種情況各抽約 1,024 萬次。兩種估算都不改動任何玩家的策略。','bb'),
  ],
  transfer:'同一桌換你拿 6♠️6🔷。看到 CO 的 55 偶爾願意跟，現在就用 66 推到 30bb 嗎？',
  resolution:'原解的 66 沒有直接推。CO 的 55 只有約 1.20 組跟，光是 77 和 88 就各有六組願意跟。大盲拿 66 加到 7.5bb 或平跟，兩種打法都比推多賺約 0.03bb。',
  rule:'知道對手多跟幾組，先看自己對那些牌能分到多少。估算全下收益時，同時重算被跟的機率和被跟時的權益。最後比較兩個相近的動作，盡量用同一份解。',
};

export const cutoffFortyReplies=[jackTen,eightsCalled];
