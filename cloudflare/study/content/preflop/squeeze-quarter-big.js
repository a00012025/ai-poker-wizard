import nodes from '../../data.js';
import proof from './squeeze-quarter.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus,shareOf} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {conditionalReply} from './joint-folds.js';

const open='sq25-BB-R8.1-UTG';
const hj=[open+'-F',open+'-C'],bb=hj.map(id=>id+'-RAI');
const afterFold=bb[1]+'-F',afterCall=bb[1]+'-C';
const finalIds=[bb[1],bb[0],...hj,open,afterCall];
const tags=['翻前','Chip EV','25bb','squeeze','UTG','HJ','BB','全下'];
const price=16.9;
const labels=['UTG 棄牌','UTG 跟注'];
const compare=read=>labels.map((k,i)=>[k,read(i)]);
const forHands=(hands,read)=>hands.flatMap(h=>labels.map((k,i)=>[h+' · '+k,read(i,h)]));
const count=(k,code,h,hero)=>round(combinations(k,code,[h],hero));
const gapCall=(i,h)=>gap(bb[i],h,'C','F');
const jam=(i,h)=>versus(hj[i],h,'RAI');
const utgCalls=cards=>percent(conditionalReply(hj[1],'RAI',afterCall,'C',cards));

const bigAce={
  id:'squeeze-quarter-big-ace',title:'大盲的 AQo 要跟嗎？先看 HJ 拿 AA 怎麼打',
  focus:'AQo',holding:'AsQd',tags:[...tags,'AQo','AQs','AA','KJs'],nodeIds:finalIds,
  intro:'UTG 開到 2.1bb，HJ 跟注。你在大盲拿 A♠️Q🔷 加到 8.1bb，UTG 跟了。原本只跟 2.1bb 的 HJ 現在推回 25bb，換你決定。',
  question:'假設 UTG 面對 8.1bb 的時候已經棄牌，HJ 一樣推 25bb。你覺得哪一種情況比較想拿 AQo 跟？',
  feedback:'先只改 UTG 的一個動作。你需要補的籌碼完全一樣，HJ 推的頻率也很接近，為什麼結果差這麼多？',
  sections:[
    {title:'UTG 多跟了 6bb，跟注的門檻降了多少？',paragraphs:[
      '你已經放了 8.1bb，還要跟 16.9bb。如果 UTG 棄牌，你跟完底池是 53.6bb，平均需要分回 31.53%。',
      '如果 UTG 先跟到 8.1bb，底池多了 6bb。假設他等一下會棄牌，你一樣只跟 16.9bb，就有機會拿到 59.6bb。'
    ],chart:chart('假設最後只有你和 HJ 攤牌，需要多少權益？',
      ()=>compare(i=>percent(price/(nodes[bb[i]].pot+price))),
      '圖裡的跟和棄，都是指 UTG 面對你加到 8.1bb 的那一次。下一步還要確認他會不會再跟 16.9bb。','call')},
    {title:'有人跟，HJ 會不會更少推？',paragraphs:[
      'UTG 棄，HJ 推約 11%。UTG 跟，HJ 反而推約 12%。單看這兩個數字，很容易覺得 HJ 推的牌應該差不多，甚至第二次可能更弱。',
      '這時候先挑一手你最怕的牌來看。你拿 AQo，HJ 如果有 AA，公牌就算來一張 A 也沒辦法讓你反超。這兩次全下裡面到底有多少 AA？'
    ],chart:chart('大盲加到 8.1bb，輪到 HJ 時直接推的比例',
      ()=>compare(i=>rate(hj[i],'RAI')),
      '兩次 HJ 在前面都先平跟了 2.1bb。接下來已經不能把他的牌當成一般 3bet 的範圍。','jam')},
    {title:'UTG 棄牌，HJ 拿 AA 會怎麼做？',paragraphs:[
      'HJ 面對 UTG 開池，AA 有將近 64% 平跟，約 3.83 組。你加到 8.1bb、UTG 棄牌，這些 AA 全部都只跟。剩下的 QQ、JJ 也都跟。',
      '想一下這個平跟替 AA 留住什麼。現在只剩你跟 HJ。你在大盲做 squeeze 的牌裡還有 A9o、Q9o 和一些小踢腳的 Ax，面對全下會棄掉很多，平跟就有機會讓你翻牌再下注。HJ 還有位置。'
    ],chart:chart('UTG 棄牌後，HJ 的大對子拿幾組跟、幾組推？',
      ()=>['AA','QQ','JJ'].flatMap(h=>[[h+' 跟注',count(hj[0],'C',h)],[h+' 推',count(hj[0],'RAI',h)]]),
      'KK 是這裡的例外。HJ 還有約 1.54 組 KK，這一次全部都推。不能因為 AA 只跟，就認為更小的對子也會只跟。',null,' 組')},
    {title:'UTG 跟注以後，同一批 AA 全推了',paragraphs:[
      '現在已經有兩個人各放了 8.1bb。HJ 再跟 6bb，三個人就會一起看翻牌。直接推則有機會向已經表示願意繼續的兩家拿價值。就算你棄牌，UTG 也還能跟。',
      '原本有些 99、AQo 可以靠全下打掉你的牌。現在還要過 UTG 這一關，兩手都不再推。多出來的全下裡光 AA 就有 3.83 組，QQ 也有約 1.24 組。'
    ],chart:chart('同樣是 HJ 全下，哪幾手牌換了位置？',
      ()=>forHands(['AA','99','AQo'],(i,h)=>count(hj[i],'RAI',h)),
      '先看 HJ 本身的加權組數，還沒扣掉大盲的 AQo。','jam',' 組')},
    {title:'大盲拿 AQo，最常碰到什麼？',paragraphs:[
      '你手上的 A 能擋 AA，Q 能擋 QQ，這部分沒有問題。但當 UTG 跟注，扣完牌的 HJ 全下範圍裡，TT 以上的對子還是超過四分之三。光 AA 就接近四分之一。',
      '反過來，UTG 棄牌時，HJ 推的牌有四成多也是 AQ。你常能跟對手平分底池，也可能碰到 99、TT，還有兩張高牌可以中。'
    ],chart:chart('大盲拿 AQo，HJ 全下的牌裡各占多少？',()=>
      [['TT 以上',['TT','JJ','QQ','KK','AA']],['AQ',['AQs','AQo']]].flatMap(([name,hands])=>
        labels.map((k,i)=>[name+' · '+k,shareOf(jam(i,'AQo'),hands)])),
      '兩組數字各以 HJ 實際全下的組合為分母，AQ 合計同花與不同花。')},
    {title:'只算 HJ，明明還是夠跟',paragraphs:[
      'UTG 棄牌時，AQo 對 HJ 推的牌約有 43.69% 權益。換成 UTG 跟注，這個數字掉到 31.28%。',
      '31.28% 還是比剛才的 28.36% 高。如果你只拿 HJ 的全下範圍跟自己的牌算一次，很可能就直接跟了。少算的那個人正是 UTG。'
    ],chart:chart('只跟 HJ 單挑，大盲有多少權益？',
      ()=>forHands(['AQo','AQs'],(i,h)=>percent(jam(i,h).eq)),
      '這裡先移除大盲持牌，按 HJ 的全下範圍加權。UTG 手上是哪兩張、他有沒有跟到底，這張圖都還沒考慮。')},
    {title:'你跟進去以後，UTG 會拿什麼再跟？',paragraphs:[
      'UTG 先跟 8.1bb 的時候，還有 AQo、JJ、QQ。HJ 全下，如果你棄牌，他拿這三手都會跟。你也跟進來，這三手全棄。',
      '大盲跟注全下後，UTG 只剩 AA 會跟。面對你加到 8.1bb，UTG 拿 AA 有 65% 只跟注，原本六組還留了 3.9 組。這些 AA 都有機會跟到最後。'
    ],chart:chart('大盲跟了全下，UTG 還會再跟幾組？',
      ()=>['AA','QQ','JJ','AQo'].map(h=>[h,count(afterCall,'C',h)]),
      '這時 UTG 的範圍有 21.752 組，跟注的 3.9 組全是 AA。這一步還沒扣掉你和 HJ 的牌。','call',' 組')},
    {title:'UTG 真的有這麼常拿 AA 嗎？',paragraphs:[
      '只看 UTG 自己的範圍，面對兩家全下約 18% 會跟。不過你知道自己有 A，還知道 HJ 已經推了，他也常常會拿走一張甚至兩張 A。',
      '把 HJ 的全下和 UTG 的牌一組一組配起來，去掉三家底牌重複的情況。大盲拿 AQo 時，估計 UTG 約 9% 會跟進來。'
    ],chart:chart('大盲跟注後，UTG 有多常也跟？',
      ()=>[['原解全範圍',rate(afterCall,'C')],...['AsQd','AsQs','KsJs'].map((h,i)=>[['AQo','AQs','KJs'][i],utgCalls(h)])],
      '後三列固定大盲的兩張牌，只按 HJ 和 UTG 的底牌權重計算，還沒推估前面五家棄掉什麼。','call')},
    {title:'這 9% 為什麼有差？',paragraphs:[
      '如果 UTG 會跟的是 JJ、TT，AQo 至少還有兩張高牌可以中。這裡跟進來的全是 AA。只中一張 Q 不夠，發 A 還讓對方中 set。就算 UTG 最後棄牌，他手裡的牌也不會出現在公牌上。',
      '回到原解，UTG 先跟 8.1bb 這桌，大盲 AQo 跟注少賺約 0.28bb，換成 AQs 卻多賺約 3bb。兩手碰到 UTG 再跟的比例很接近，差別在於 AQs 對 HJ 本來就多了 5% 以上的權益，遇到 AA 也多了靠同花反超的機會。'
    ],chart:chart('大盲跟注 HJ 的全下，相對棄牌多賺多少？',
      ()=>forHands(['AQo','AQs'],(i,h)=>gapCall(i,h)),
      '圖中比較原解裡大盲跟注比棄牌多賺多少。前面的估計只說明 UTG 有多常跟進來，還沒比較大盲在兩種底池裡能分到多少。','call','bb')},
    {title:'換成兩張同花的 KJ 或 KT 呢？',paragraphs:[
      '這兩手在 UTG 棄牌的時候都能跟。UTG 跟了以後，對 HJ 的單挑權益只剩約 29% 和 28%，跟需要的 28.36% 靠得很近。',
      '你手上又沒有 A 可以擋 UTG 的 AA。原解兩手都棄牌。同花確實有用，但要看它替這手牌多贏到的底池，夠不夠補回碰到兩家強牌時的損失。'
    ],chart:chart('做完 squeeze，大盲拿 KJs、KTs 跟注的 EV 差',
      ()=>forHands(['KJs','KTs'],(i,h)=>gapCall(i,h)),
      '如果 UTG 先跟到 8.1bb，你拿 KJs 再跟注全下，光是 UTG 也跟的機會就估計有 15% 左右。','call','bb')}
  ],
  transfer:'如果 UTG 拿 AA 一律先對你推，會怎麼影響大盲的 AQo？',
  resolution:'你至少不用再擔心 UTG 先跟到 8.1bb，最後突然拿 AA 跟進來。不過 HJ 如果知道這件事，也可能換牌推。再判斷一次 AQo，記得先更新 HJ 的全下範圍。',
  rule:'遇到先平跟再推的牌，先問他原本的強牌會不會只跟。多了一個人願意繼續，可能讓這些強牌從跟注換成全下。'
};

const trap=proof.backjam;
const pockets=['77','88','99'];
const byPocket=read=>pockets.map(h=>[h,read(h)]);
const atEnd=(h,code)=>trap.lines[code].hands[h].folded.main;
const allInValue=(h,code)=>trap.lines[code].mainPot*atEnd(h,code)-trap.price;
const lateRate=h=>trap.foldedBlockers.hands[h].callKnown;
const computed=(h,kind)=>round(trap.prices[h][kind].known);
const ninesValueAt=rate=>round((1-rate)*allInValue('99','F')+rate*allInValue('99','C'));

const bigNines={
  id:'squeeze-quarter-big-nines',title:'大盲拿 88 跟注 88%，換成 99 怎麼只跟 6%？',
  focus:'99',holding:'9s9d',tags:[...tags,'77','88','99','阻擋效應'],
  nodeIds:[bb[1],afterCall,hj[1],open,trap.keys[7],afterFold],
  intro:'25bb，UTG 開到 2.1bb，HJ 平跟。你在大盲拿 9♠️9🔷 加到 8.1bb，UTG 跟注，HJ 現在全下。你要再補 16.9bb。就算你跟了，UTG 還能再跟。',
  question:'如果這裡拿 77 和 88 大部分都會跟，拿 99 應該更想跟吧？',
  feedback:'這手最值得看的地方是，換成兩張 9，既不擋 HJ 的全下，也沒擋到 UTG 最想跟的牌。可是 UTG 跟進來的機率還是變了。',
  sections:[
    {title:'這些 88 和 99 已經加到 8.1bb',paragraphs:[
      '固定前面所有動作，只換大盲的口袋對。77 和 88 大概十次會跟九次，99 卻十次裡面連一次都不到。',
      '這裡有個前提。你已經先把這手牌加到 8.1bb。原解裡會這樣打的 88 只有約半組，99 有約兩組半。這張圖只比較走到這裡的牌，不能從圖上推論 88 比 99 更常做 squeeze。'
    ],chart:chart('大盲面對 HJ 全下，各有多常跟注？',
      ()=>byPocket(h=>rate(bb[1],'C',h)),
      '77 到最後列出約 0.26 組，從第一次加注推算則約 0.28 組。以下各用當下決定列出的手牌權重。','call')},
    {title:'88 棄牌和 99 跟注，哪個錯誤比較嚴重？',paragraphs:[
      '原解裡，99 的跟注 EV 是 −0.033bb，棄牌 EV 是 +0.044bb。兩個相減，跟注比棄牌少賺 0.077bb。換成 88，跟注 EV 是 +0.291bb，棄牌 EV 一樣是 +0.044bb，棄錯一次會少賺 0.247bb。',
      '先看 HJ 會拿哪些牌全下。從 88 換成 99，有沒有多贏哪一手？會不會反而擋到 HJ 拿來推的弱牌？'
    ],chart:chart('原解裡跟注相對棄牌的 EV',
      ()=>byPocket(h=>gapCall(1,h)),
      '比較的是這次拿到該手牌的損益。若要算整套策略的損失，還要乘上每一手牌走到這一步的機率。','call','bb')},
    {title:'把 HJ 推的牌全部列出來',paragraphs:[
      'HJ 只拿 TT 以上的口袋對和 AQs 推。77、88、99 都沒有擋到其中任何一組，也都沒有領先任何一手口袋對。',
      'HJ 有近五組 88 平跟 UTG 開池。大盲加注、UTG 跟注後，這些 88 全部棄牌。光看 HJ 第一次平跟的範圍，會高估 99 能贏的對子有多少。'
    ],chart:chart('UTG 跟到 8.1bb 之後，HJ 全下的加權組數',
      ()=>['AA','KK','QQ','JJ','TT','AQs'].map(h=>[h,count(hj[1],'RAI',h)]),
      '加起來約 12.12 組。TT 以上占約七成，另外三成是 AQs。','jam',' 組')},
    {title:'如果只跟 HJ 打，差距有多大？',paragraphs:[
      '拿 HJ 這些牌跟大盲單挑，三手都只有約 29% 的權益。99 對 AQs 其實比 88 稍好，對 TT 卻稍差。一邊好一些，另一邊差一些，加總起來很接近。',
      '但是 UTG 剛剛也跟到 8.1bb。如果你跟注，他還能再決定一次。我們知道他會拿 AA 跟到底。77、88、99 都不擋 AA，怎麼會有差別？'
    ],chart:chart('只用 HJ 全下的範圍估計大盲的單挑權益',
      ()=>byPocket(h=>percent(jam(1,h).eq)),
      '先不考慮 UTG 和五家棄掉的牌。對單一手牌的權益依各種花色取平均。')},
    {title:'你也會擋掉對手準備棄牌的組合',paragraphs:[
      'UTG 拿 99 有 28.2% 跟到 8.1bb，六組乘完還有 1.692 組。你拿 9♠️9🔷，他就只能拿 9❤️9☘️。六種花色搭配少了五種，加權後剩 0.282 組。',
      '換成 88。UTG 拿 88 只有 4.8% 跟到 8.1bb，六組乘完是 0.288 組。你拿走兩張 8，剩下 0.048 組。兩手都擋掉對方五種花色搭配，擋掉的實際權重卻差了將近六倍。'
    ],chart:chart('UTG 先跟到 8.1bb、後面會棄的同一種口袋對，還有幾組？',
      ()=>['88','99'].flatMap(h=>[[h+' 原本',count(afterCall,'F',h)],[h+' 你也拿 '+h,count(afterCall,'F',h,h)]]),
      '固定 HJ 推、大盲跟，UTG 剩下的 88、99 都會棄牌。這一步只扣大盲的牌。','fold',' 組')},
    {title:'願意跟的 AA 沒少，會棄的牌卻少了',paragraphs:[
      '把 HJ 全下的牌和 UTG 先跟到 8.1bb 的牌放在一起。兩家可能同時拿 A，所以除了移除你手上的兩張，還要刪掉 HJ 跟 UTG 用到同一張牌的情況。',
      '配完以後，三手遇到 UTG 用 AA 跟的加權組合一樣多。拿 99 時遇到 UTG 棄牌的組合卻比較少。所以即使你沒有 A，還是能影響 UTG 跟注的機會。'
    ],chart:chart('大盲跟了，UTG 有多常跟進來？',
      ()=>byPocket(h=>percent(trap.blockers[h].callKnown)),
      '大盲跟注後，UTG 只拿 AA 跟。這裡依各家範圍計算能同時發出的底牌，還沒考慮前面五家棄掉哪些牌。','call')},
    {title:'再把其他五家放回來',paragraphs:[
      'UTG 後面還有 UTG+1、LJ 棄牌，HJ 跟注以後 CO、BTN、小盲也都棄牌。這五家手裡一共十張牌，不會再發給 HJ、UTG，也不會發上桌。',
      '依各位置原本會棄哪些牌，抽出不會重複的十張牌，再重新估 UTG 跟注的比例。三手都稍微提高，99 比 88 還是多約 1%。'
    ],chart:chart('加上前面五家棄牌的資訊，再估一次 UTG 跟注率',
      ()=>byPocket(h=>percent(lateRate(h))),
      '固定各位置已知的策略，每手抽樣 400 萬次。這裡只估底牌的分布，還沒算誰贏。','call')},
    {title:'多遇到一次 AA，到底差多少？',paragraphs:[
      '先把兩種結果分開。UTG 棄牌，你跟 HJ 爭 59.6bb。UTG 也跟，你還要再贏一手 AA，三個人爭 76.5bb。',
      '兩種情況各抽樣 400 萬次，平手時按實際分回的比例計算。拿 99 時，第一種情況約分回 29.58%，第二種只剩 16.97%。'
    ],chart:chart('把其他棄牌都算進來，大盲各能分回多少？',
      ()=>pockets.flatMap(h=>[[h+' 單挑',percent(atEnd(h,'F'))],[h+' 三家',percent(atEnd(h,'C'))]]),
      '即使 UTG 棄牌，也會依他先跟再棄的牌抽出兩張，發公牌時不能再用。')},
    {title:'把兩種結果換回 bb',paragraphs:[
      '大盲拿 99，單挑平均分回的比例乘 59.6bb，再扣掉要跟的 16.9bb，約多賺 0.73bb。如果 UTG 跟，同樣拿平均分回的比例乘 76.5bb，再減掉 16.9bb，反而少賺約 3.92bb。',
      '兩種結果差約 4.64bb。每一百次多一次從單挑變成三家，平均就會少賺約 0.046bb。'
    ],chart:chart('固定大盲拿 99，跟注比棄牌多賺多少？',
      ()=>[['UTG 棄牌',round(allInValue('99','F'))],['UTG 跟注',round(allInValue('99','C'))]],
      '這兩列是各分支的估計值。做決定時還不知道 UTG 會怎麼選，要依他跟或棄的機率加權。','call','bb')},
    {title:'只換跟進來的機率，能解釋多少？',paragraphs:[
      '先固定 99 在兩種底池的攤牌結果。用大盲拿 88 時 UTG 跟注的機率 14.54% 加權，99 跟注多賺約 0.05bb。改用大盲拿 99 時的 15.59%，跟注幾乎打平。',
      '這個試算裡，UTG 更常跟注讓 99 少賺約 0.05bb。可是原解裡，88 和 99 差了 0.324bb。光是多碰到幾次 AA，解釋不了這麼大的差距。'
    ],chart:chart('都是 99 的攤牌結果，改套各手牌遇到的 UTG 跟注率',
      ()=>byPocket(h=>ninesValueAt(lateRate(h))),
      '前兩列只改一個條件，沒有讓對手重新調整打法。','call','bb')},
    {title:'換掉你的牌，能發出的公牌也會改變',paragraphs:[
      '你拿 99，UTG 剛好把另外兩張 9 都棄掉。現在只要跟 HJ 單挑，可是牌堆裡一張 9 都不剩，已經沒辦法靠中 set 反超 HJ 的大對子。',
      '另外按每家的行動重新配牌，每手抽樣 5.12 億次。固定大盲走到這裡並跟注，拿 99 約每 58 次就有一次遇到 UTG 棄掉另一對 9，拿 88 則約每 373 次才有一次。前面看到 UTG 更常拿 99 跟到 8.1bb，到這裡連大盲能不能中 set 都會受到影響。',
      '其他五家的棄牌也有類似的影響。用同樣的 HJ 全下範圍、UTG 跟棄策略，分別在有、沒有考慮這十張牌時抽樣。三手跟注的估計收益都往下修。'
    ],chart:chart('估計跟注 EV 時，另五家棄掉的十張牌有多少影響？',
      ()=>pockets.flatMap(h=>[[h+' 只算三家',computed(h,'base')],[h+' 加入棄牌',computed(h,'folded')]]),
      '圖中沿用前面每個分支 400 萬次的試算。兩次都扣掉 UTG 的底牌，第二次再考慮另外五個位置各自會棄哪些牌。','call','bb')},
    {title:'跟原解比一次，哪些地方對得上？',paragraphs:[
      '把三手各自遇到 UTG 跟或棄的機會，乘上各自分回底池後的損益。估計 88 跟注多賺約 0.23bb，99 接近打平。跟原解一樣，88 都比 99 好跟。',
      '差距在 77 和 99 上特別明顯。77 估計多賺約 0.20bb，原解只有 0.078bb。99 每個分支抽 400 萬次，估計多賺 0.003bb，95% 抽樣誤差約為正負 0.023bb。',
      '再看前面每手抽樣 5.12 億次的結果。88 跟注多賺 0.216bb，99 多賺 0.016bb，兩手差了 0.20bb。原解裡兩手卻差了 0.324bb，99 還從接近打平變成跟注虧損。兩手都要補同樣的 16.9bb，單改跟注成本也解釋不了為什麼差距會變大。'
    ],chart:chart('大盲跟注相對棄牌，重新發牌的估計和原解差多少？',
      ()=>pockets.flatMap(h=>[[h+' 估計',computed(h,'folded')],[h+' 原解',gapCall(1,h)]]),
      '每手第一列按公開範圍重新配牌，每個分支抽樣 400 萬次。第二列取原解的 EV 差。試算能幫助解釋方向，不能倒推出原解為什麼剛好跟 6.22%。','call','bb')},
    {title:'換到 UTG，77 為什麼從每次跟注變成全部棄牌？',paragraphs:[
      '回到原解。UTG 拿 77 面對大盲的 8.1bb，只有 0.4% 跟注。六組加權後只剩 0.024 組。已經跟到這裡，看到 HJ 再全下，77 還有沒有辦法跟？',
      '大盲棄牌，UTG 再補 16.9bb 跟 HJ 爭 59.6bb，打平只需要 28.36%。77 每次都跟，跟注多賺 0.948bb，平均能分回（16.9 ＋ 0.948）÷ 59.6，約 29.95%。',
      '大盲跟注，UTG 補同樣的 16.9bb，最後底池有 76.5bb，只要分回 22.09% 就打平。可是大盲先加注又跟了全下，範圍裡有很多比 77 大的對子。77 平均只能分回 20.25%，跟注少賺 1.406bb，這裡全部棄牌。',
      '對已經跟到 8.1bb 的 UTG 來說，這次拿 77 跟錯會少賺 1.406bb。可是回到大盲，你拿 99 幾乎遇不到 UTG 的 77。用同一批底牌和公牌試算，計入這 0.024 組 77，對大盲跟注 EV 的影響不到 0.001bb。要分清楚一手牌跟錯有多嚴重，和對手有多常拿著這手牌走到這裡。'
    ],chart:chart('UTG 跟注全下，打平需要多少權益？77 實際能分回多少？',
      ()=>[afterFold,afterCall].flatMap((id,i)=>{
        const seat=i?'大盲跟':'大盲棄',pot=nodes[id].pot+price;
        return [[seat+' · 打平',percent(price/pot)],[seat+' · 77',percent((price+gap(id,'77','C','F'))/pot)]];
      }),
      'UTG 最後行動，沒有邊池。用原解的跟注與棄牌 EV 差加回跟注成本，再除以最後底池。',null,'%',2)}
  ],
  transfer:'如果 UTG 先跟到 8.1bb，最後還會拿 QQ 跟，這篇哪個假設會先失效？',
  resolution:'要先把第三家跟注的範圍改掉，不能再當作只會碰到 AA。再看這些 QQ 擋到 HJ 多少 QQ、AQs，重算兩家和三家的權益。',
  rule:'先看對手拿來全下的對子最小是哪一手。這桌 HJ 只推 TT 以上和 AQs，88 和 99 都打不贏他的對子。遇到會拿 88 這樣推的對手，99 多贏一批對子，跟注的順序就可能改變。'
};

export const quarterBig=[bigAce,bigNines];
