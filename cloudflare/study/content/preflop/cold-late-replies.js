import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {byHand} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {matchPrice,reraiser} from './cold-field-lines.js';
import {jointFolds} from './joint-folds.js';
import {breakEven,quarterReply,thirtyButton,thirtyBlind} from './cold-replies.js';

const {third:btn,lj,co}=quarterReply;
const broadways=['KQs','AQo','AJs'];
const tags=['翻前','Chip EV','冷 4b','LJ','CO','BTN'];
const calls=(id,h)=>versus(id,h,'C');
const precise=n=>+n.toFixed(3);

// Estimate a BTN shove assuming the blinds and LJ always fold. CO keeps
// the original response. BTN has no previously invested blind to subtract.
function isolatedShove({third,co},hand){
  const {pot,depth}=nodes[third],last=calls(co,hand);
  const profit=matchPrice(co).pot*last.eq-depth;
  return precise(pot*(1-last.share)+profit*last.share);
}

const folds={
  id:'cold-quarter-folds',focus:'KQs',tags:[...tags,'25bb',...broadways],
  nodeIds:[btn,lj,co,reraiser(25)],
  title:'BTN 推 25bb，KQs 被跟後比 AQo 差，憑什麼更常推？',
  holding:'KsQs',
  intro:'你在 BTN 拿 K♠️Q♠️，LJ 開到 2.1bb，CO 加到 6.1bb。你考慮推 25bb。有人說拿 A♠️Q🔷 比較好，起碼擋住一半 AA。這句話對兩位加注的人都一樣管用嗎？',
  question:'先讓兩盲棄牌。你換成 AQo 以後，LJ 會少跟幾組？如果 LJ 也棄牌，CO 呢？',
  feedback:'K 換成 A，拿走三組 AA 的同時，先把三組 KK 放回去。拿到大對子後，兩個位置先前的打法不一樣。',
  sections:[
    {title:'LJ 願意跟的牌，竟然一組也沒少',paragraphs:[
      '兩盲棄牌，輪到 LJ。他要補 22.9bb，還得留意後面的 CO。QQ、KK、AA 和 AKs 每次都跟。AKo 約跟一半，六組 JJ 只有 0.42 組跟注。',
      '你拿 KQs，對面剩六組 AA、三組 KK、三組 QQ。換成 AQo，變成三組 AA、六組 KK、三組 QQ。都是十二組。兩次也都只擋掉一張能配 AK 的牌，留下三組 AKs 和約 4.73 組會跟注的 AKo。',
      '兩次合計都是 20.145 組。可是你拿 AQo，連會開池後棄牌的 ATo、AJo 也各少三組。算進所有開池牌，LJ 跟注占比反而從 7.52% 微升到 7.74%。',
    ],chart:chart('兩盲棄牌，BTN 拿這三手推，LJ 還有幾組會跟？',()=>byHand(broadways,h=>precise(calls(lj,h).weight)),
      'AJs 擋到 AA 和 JJ，卻完整留下 KK 和 QQ。LJ 會跟的 JJ 原本就不到半組。','call',' 組')},
    {title:'CO 早就把四分之三的 AA 拿去平跟了',paragraphs:[
      '現在 LJ 也棄牌。回頭看 CO 第一次決定。拿 AA，他有 75.5% 平跟，只有約 1.47 組加到 6.1bb。拿 KK 卻有六成多加注，約 3.63 組。兩手加完遇到 BTN 推，原解都跟到底。',
      '你拿 KQs，能擋掉約 1.82 組 KK。換成 AQo，只擋掉約 0.74 組 AA。拿走一張 A 的代價是讓對面多了一組多大對子可以跟。這還沒把其他牌算進去。',
      'AQo 也有一個好處。你手上的 A♠️ 和 Q🔷 是不同花色，能擋掉兩組同花 AQ。K♠️Q♠️ 只擋掉一組。乘上 CO 原來加注的 36%，AQo 又比 KQs 多擋 0.36 組跟注。合計起來，拿 AQo 讓 CO 多留了 0.72 組會跟的牌。',
    ],chart:chart('LJ 棄牌，CO 先前加到 6.1bb 的牌有多少會跟注？',()=>byHand(broadways,h=>percent(calls(co,h).share)),
      '先扣 BTN 自己的兩張牌。KQs 留下約 13.09 組跟注，AQo 留下約 13.81 組。分母也跟著底牌改變。','call')},
    {title:'你推走的 ATo 和 AJo，原本有多好？',paragraphs:[
      '拿 KQs，CO 能加注到 6.1bb 又棄牌的 ATo 和 AJo 合計約 7.46 組，對你各有 56% 多權益。你推走這兩手，兩家都沒中對、對方靠 A 高贏池的機會也沒了。',
      '換成 AQo，先少掉四分之一的 ATo 和 AJo。剩下約 5.6 組全都棄牌。這次它們對你只有 26% 左右權益。要是兩人都中 A，反而是你很希望他們多跟幾次。',
      '把其他會棄牌的組合加進來，結果一樣明顯。拿 KQs，CO 棄掉的牌平均還能贏你一半左右的底池。換成 AQo，這批牌平均分不到三成。',
    ],chart:chart('假如 CO 拿棄掉的牌和你攤牌，CO 平均能分到多少？',()=>byHand(broadways,h=>percent(1-versus(co,h,'F').eq)),
      '固定 LJ 棄牌。這裡是對方放棄的單挑權益，沒有把它再加進全下的 EV。')},
    {title:'被跟注才來比較，KQs 排最後',paragraphs:[
      '只留下願意跟注的 CO。你拿 KQs，碰到他的 AKs 或 AQs，兩手都只分到約 28.5%。拿 AQo 碰到 AQs，雖然對面有同花優勢，兩家卻常常能平分。',
      '拿 AJs 遇到這兩手也不好過，但你對 KK 和 QQ 都還有約 32% 權益。KQs 對 KK 卻只剩 13.9%。',
      '全部加權後，KQs 比另外兩手都略低。你可能會想，既然推完希望對手棄牌，比較常被跟的 AQo，這點優勢夠不夠補回來？',
    ],chart:chart('CO 跟了，現在換成 BTN 估計能分到多少？',()=>byHand(broadways,h=>percent(calls(co,h).eq)),
      '這張看你的權益，上一張看對手的權益。兩張圖用的是 CO 不同的牌。')},
    {title:'把最後一家的跟注機率乘回去',paragraphs:[
      '假設你推的時候就知道兩盲和 LJ 都一定棄牌，只剩 CO 會照原解回應。CO 也棄牌，你贏 10.7bb。CO 跟注，底池 54.6bb，扣掉你放的 25bb 才是淨利。',
      '拿 KQs，被跟那次平均虧 25 − 54.6 × 31.89%，約 7.59bb。乘上 52.48% 的跟注率，約虧 3.98bb。另有 47.52% 直接贏底池，貢獻約 5.08bb。兩種結果合起來，平均賺約 1.1bb。',
      '拿 AQo，被跟時平均只少虧了約 0.13bb。對手卻更常跟，跟注率相差約 3.28%。這些原本直接贏 10.7bb 的牌局，現在平均虧約 7.46bb。換算下來，這次多被跟注的代價約 0.6bb。',
    ],chart:chart('假設只有 CO 能跟，從 BTN 還沒推開始估算',()=>byHand(broadways,h=>isolatedShove(quarterReply,h)),
      '只依 BTN 手牌扣除衝突組合。假設 CO 面對全下的打法不變，未按其他玩家的棄牌重新調整牌張分布。',null,'bb')},
    {title:'把兩盲和 LJ 放回牌局',paragraphs:[
      '回到真正要推的時候。兩盲都沒做決定，LJ 也能拿 AK 或大對子跟。光對上 LJ 會跟注的牌，KQs 和 AQo 單挑都只剩約四分之一權益，還可能遇到兩家一起跟。',
      '完整決策裡，KQs 推只比棄牌多賺 0.002bb，原解推約 74%。AQo 和 AJs 卻各少賺約三分之二個大盲。第一手的跟注、棄牌和全下都太近，還有收斂誤差。後兩手拿來跟著推，差距就值得先修。',
      '拿掉 KQs 的同花機會，結果也會變。KQo 同樣擋掉部分 KK、QQ，卻只有約 28% 勝率對抗 CO 的跟注，遇到 LJ 跟注更只剩約 20%。推比棄牌少賺約 1.20bb。',
    ],chart:chart('BTN 推 25bb 比棄牌多賺多少？',()=>byHand(broadways,h=>gap(btn,h,'RAI','F')),
      '用 BTN 面對 6.1bb 的全下 EV。這裡包括兩盲和 LJ 能繼續的結果。',null,'bb')},
  ],
  rule:'比較兩手全下牌，先把對手會跟和會棄的組合都列出來。被跟注以後才多贏一點，未必抵得過更常被跟注。',
  transfer:'把 K♠️Q♠️ 換成 K♠️Q🔷。一樣擋到 KK 和 QQ，可以照推嗎？',
  resolution:'KQo 留給 CO 的跟注仍是約 13.09 組，但被 CO 跟注只剩約 28.06% 權益，遇到 LJ 的跟注更只剩約 20.24%。原解全下少賺 1.203bb，全部棄牌。',
};

const buttons=[quarterReply,thirtyButton];
const stack=spot=>nodes[spot.third].depth+'bb';
const comparePairs=read=>buttons.flatMap(spot=>['55','99'].map(h=>[stack(spot)+' '+h,read(spot,h)]));

const fives={
  id:'cold-late-fives',focus:'55',tags:[...tags,'25bb','30bb','55','99'],
  nodeIds:[thirtyButton.third,thirtyButton.lj,thirtyButton.co,btn,lj,co,reraiser(25),reraiser(30)],
  title:'BTN 拿 55 推 30bb 接近打平，怎麼縮到 25bb 反而虧一個大盲？',
  holding:'5s5d',
  intro:'LJ 開到 2.1bb，CO 加到 6.3bb。你在 BTN 拿 5♠️5🔷，後手 30bb。原解偶爾全下。下一次你只剩 25bb，前面一樣是 LJ 開、CO 加，這次加到 6.1bb。你還想推嗎？',
  question:'多放 5bb，能讓哪幾手本來領先你的牌改成棄牌？如果你拿的是 99，會不會也希望這些牌棄牌？',
  feedback:'先把兩盲和 LJ 都棄牌的情況單獨拿出來。想像 CO 手上有一對 8。這兩桌都會讓你看到他拿 88 加注，最後處理的方式很不一樣。',
  sections:[
    {title:'先看你自己的牌有沒有換過',paragraphs:[
      'BTN 在這兩桌全下的頻率只差約 0.01%。25bb 的時候，最小的口袋對是 TT，已經拿了 5.28 組推。到了 30bb，TT 只剩約 3.98 組推，卻多了 55 和 66。',
      '你拿 55 的六組，有 5.4% 推，約 0.32 組。66 有 6.4% 推。中間的 77、88、99 都沒有推。光看兩桌加起來各推約 52 組，很難猜到會有這個缺口。',
      '這兩桌也換了求解設定。25bb 用短碼解，30bb 用一般解，連 CO 的加注尺寸都不同。接下來看哪些牌真的換了打法，不能把所有差異都算在多出的 5bb 上。',
    ],chart:chart('LJ 開到 2.1bb，CO 再加注，BTN 有多常推？',()=>buttons.map(spot=>[stack(spot),rate(spot.third,'RAI')]),
      '只看 CO 加到 6.1bb 或 6.3bb。CO 直接全下，BTN 就沒有再加注的機會。','jam')},
    {title:'CO 拿 88，加得更多，跟得更少',paragraphs:[
      '兩盲和 LJ 都棄牌。25bb 的 CO 拿 88，原本六組只用 2% 加到 6.1bb。這 0.12 組遇到 BTN 全下，每次都跟。你拿 55，對這些 88 約有 19% 權益。拿 99 卻有約 82%。',
      '到了 30bb，CO 拿 88 有 22.6% 加到 6.3bb，整整多了十倍以上。可是這 1.356 組碰到 BTN 全下只跟約 0.89%，真正跟注的剩 0.012 組。原本就很少遇到的對手，現在又少了九成。',
      '再加上 66、77 和 99，CO 如果要和你的 55 攤牌，這四手從約 1.99 組減成約 0.34 組。其中 66 第一次就拿去平跟，99 是先加注，看到你全下才棄牌。',
    ],chart:chart('你拿 55 推，CO 剩幾組會跟注的中對子？',()=>['66','77','88','99'].flatMap(h=>buttons.map(spot=>{
      const pair=calls(spot.co,'55').kept.find(k=>k.name===h);
      return [stack(spot)+' '+h,precise(pair?.w??0)];
    })),'兩桌都讓 LJ 先棄牌。CO 的 66 到 99 不會被你手上的 55 擋住。','call',' 組')},
    {title:'被跟以後，兩手差距剩不到 1%',paragraphs:[
      '25bb 的 99 特別想遇到 66、77、88。這三手合計有 1.38 組，還把對面的 99 擋掉六分之五。對上 CO 所有會跟的牌，99 比 55 多拿約 5.39%。',
      '30bb 少了那些小對子，卻多出約 4.46 組 AKo。CO 之前 25bb 拿 AKo 每次直接推，現在有 37.2% 先加到 6.3bb，再跟注你的全下。55 對 AKo 約有 54.63%，99 約有 55.24%，幾乎沒有差別。',
      '把所有會跟的組合算進來，兩手只差約 0.66%。就算被跟以後的 99 還是好一些，最後底池 64.6bb，這點優勢也只值約 0.43bb。',
    ],chart:chart('假如只有 CO 跟注，BTN 單挑能分到多少？',()=>comparePairs((spot,h)=>percent(calls(spot.co,h).eq)),
      '先扣 BTN 的兩張牌，依 CO 跟注的組合加權。沒有用其他玩家的棄牌修正剩餘牌張。')},
    {title:'那兩張 9，剛好擋掉 CO 願意棄牌的組合',paragraphs:[
      '現在只看 30bb。你拿 55，CO 的 0.84 組 99 全部棄牌。要是你拿 99，那批棄牌只剩 0.14 組。光這裡就減少 0.7 組。',
      '看同花帶 9 的牌。A9s、K9s、Q9s、J9s 和 T9s 合計約 5.9 組加到 6.3bb 再棄牌。你拿兩張 9 正好擋掉一半，又少約 2.95 組。你拿 55 卻全都留著。',
      '兩手都讓 CO 留下約 28.30 組跟注。換成 99，少了 3.65 組棄牌，CO 跟注的占比從約 47.1% 上升到約 50.15%。拿更大的口袋對，反而比較難直接拿走底池。',
    ],chart:chart('BTN 全下，LJ 棄牌，CO 有幾組會棄牌？',()=>comparePairs((spot,h)=>precise(versus(spot.co,h,'F').weight)),
      '兩桌的 CO 棄牌都被 99 擋到。30bb 這桌，還能讓 CO 棄掉所有加到 6.3bb 的 99。','fold',' 組')},
    {title:'每百次多被跟三次，換被跟時多賺 0.43bb，划算嗎？',paragraphs:[
      '假設兩盲和 LJ 都一定棄牌。30bb 拿 55 推，CO 棄牌你就賺 10.9bb。CO 跟注，約拿回 64.6 × 31.33%，扣掉投入的 30bb，平均虧約 9.76bb。兩種結果差 20.66bb。',
      '現在換成 99。每一百次裡約多三次被跟，先按 55 的損益算，每次全下平均要少賺約 0.63bb。再把被跟時改善的 0.43bb 乘上約一半的跟注機率，只補回約 0.21bb。',
      '回到 25bb，被跟以後的 99 每次比 55 多拿約 2.94bb，優勢大得多。即使這一桌拿 99 也更常被跟，兩個結果算回來，反而是 99 多賺約 1.32bb。',
    ],chart:chart('先假設只有 CO 能跟，BTN 推比棄牌多賺多少？',()=>comparePairs(isolatedShove),
      '每列都從 BTN 尚未放籌碼開始。假設 CO 照舊回應，這一步還沒有把 LJ 和兩盲跟注的風險算進來。',null,'bb')},
    {title:'LJ 不一定棄牌，剛才多出的三次還在嗎？',paragraphs:[
      '先只讓兩盲棄牌，把 LJ 放回來。拿 JJ 的 LJ 在 25bb 跟 7%，到 30bb 跟約 47%。拿 AKo 也從跟一半左右變成跟超過八成。現在需要兩位加注的人一起棄牌，你才能直接贏池。',
      '以 30bb 的 5♠️5🔷 為例。單獨看 LJ 約棄牌 89.35%，CO 約棄牌 52.9%。直接相乘是 47.27%。但如果 LJ 拿了 A♠️K♠️，CO 也配到這兩張牌的情形就不可能發生。',
      '逐組扣掉這些衝突，兩家都棄牌的估計升到 48.07%。換成 9♠️9🔷 是 45.05%。兩家牌不能重複，重新算過以後，55 仍然能多贏約三次。',
    ],chart:chart('兩盲棄牌，LJ 和 CO 都棄牌的機率有多少？',()=>comparePairs((spot,h)=>
      percent(jointFolds(spot.lj,spot.co,h[0]+'s'+h[1]+'d'))),
      '分母是 LJ 開池、CO 加注後，兩家和 BTN 沒有重複底牌的加權組合。分子再乘上兩家依序棄牌的比例。未重建其他玩家棄掉的牌。','fold')},
    {title:'最後看看兩盲還沒決定時，這個全下值多少',paragraphs:[
      '用包含所有人回應的原解，25bb 拿 55 全下比棄牌少賺 1.105bb，拿 99 只少賺 0.115bb。30bb 的 55 卻只少賺 0.015bb，99 反而少賺 0.463bb。',
      '30bb 的 55 還有少量全下，這麼接近打平要留意收斂誤差。實戰先練別把這次偶爾能推的 55，帶到 25bb 那桌照推。',
    ],chart:chart('回到 BTN 原本的決策，全下相對棄牌的 EV',()=>comparePairs((spot,h)=>gap(spot.third,h,'RAI','F')),
      '把兩盲也能繼續、LJ 和 CO 可能同時跟注的結果都算進去。BTN 兩桌都沒拿 99 全下。',null,'bb')},
  ],
  rule:'想推小口袋對，先看較大的口袋對能不能被打掉。只看 CO 加注時有多少組 88，這兩桌會得到相反的印象。',
  transfer:'你拿 55，CO 也拿 55。兩桌哪一桌可能這樣打到全下？',
  resolution:'兩桌都不會。LJ 開池時，CO 拿 55 都選平跟，根本不會先加到 6.1bb 或 6.3bb。這也是拿 55 推不用擔心擋掉 CO 自己那對 5 的原因。',
};

const thirty=[thirtyButton,thirtyBlind];

// CO holds AsQd. Of the nine remaining ways to pair an ace with a queen,
// two are suited. Set the offsuit mass directly to avoid rounding from reach.
function aceQueenRows(skipAJ){
  let weight=0,won=0;
  for(const {name,w,eq} of versus(thirtyBlind.third,'AQo','RAI').kept){
    if(name==='AQo'||(skipAJ&&name==='AJs'))continue;
    weight+=w;
    won+=w*eq;
  }
  return [0,3.5,7].map(n=>['推 '+n+' 組 AQo',percent((won+n/2)/(weight+n))]);
}

const queen={
  id:'cold-late-queen',focus:'AQo',tags:[...tags,'30bb','BB','AQo','AJs','KQs'],
  nodeIds:[thirtyBlind.co,thirtyBlind.lj,thirtyBlind.third,thirtyButton.co,thirtyButton.lj,thirtyButton.third,reraiser(30)],
  title:'兩家都是 AQo，大盲肯推幾組，你在 CO 才夠跟？',
  holding:'AsQd',
  intro:'30bb，LJ 開到 2.1bb，你拿 A♠️Q🔷 在 CO 加到 6.3bb。BTN 和小盲棄牌，大盲全下，LJ 棄牌。你知道他願意拿 AQo 推。聽到這裡，你比較想跟，還是比較想棄牌？',
  question:'假設大盲原本拿 AQo 只推一半，改成每次都推，但同時把 AJs 全拿去跟注。對你來說，這一換值得多跟嗎？',
  feedback:'兩家都是 AQo，單挑平均各分一半。先看你需要分到多少才打平，再看遇到 AJs 會多分多少。',
  sections:[
    {title:'只要分到 37.26%，一半已經很多',paragraphs:[
      '你要補 23.7bb。兩人各放 30bb，還有 LJ 的 2.1bb、小盲的 0.5bb 和前注 1bb，一共 63.6bb。打平要約 37.26%。',
      '如果大盲也是 AQo，你平均拿回 31.8bb，扣掉剛補進去的 23.7bb，多賺 8.1bb。兩家多數時候平分，偶爾一方靠花色獨贏。對一手同樣大的牌，跟注的好處是把已經放進底池的籌碼一起分回來。',
      '換成 BTN 推，盲位和 LJ 都棄牌，還會多留下大盲那 1bb。輪到你決定，門檻降到約 36.69%。可是 BTN 的 AQo 從來不推。',
    ],chart:chart('LJ 棄牌，CO 跟注 30bb 全下需要多少權益？',()=>thirty.map(spot=>[spot.seat+' 推',breakEven(spot.co)]),
      '只換推的座位。你兩次都已經放了 6.3bb。')},
    {title:'你手上那一張 A 和一張 Q，擋掉幾組？',paragraphs:[
      '你有 A♠️Q🔷，剩三張 A、三張 Q，能配出九種 AQ。紅心和梅花各一種同花，剩下七種不同花。大盲拿 AQo 約 77% 推，換算約 5.4 組。',
      '碰到同花 AQ，你雖然也常常平分，平均只分到約 47.47%。這兩組 BTN 和大盲都會推。換成 KQs，你約有 70.48% 權益，扣掉 Q🔷，BTN 和大盲也都還有將近三組推。',
      '把所有全下的牌加回來，對 BTN 的估計權益只有 34.52%，對大盲卻有 37.53%。差了 3% 左右。除了 AQo，大盲還有約一組 AJs 全下，這一手也值得單獨看。',
    ],chart:chart('拿 A♠️Q🔷 單挑，兩個全下範圍各讓你分到多少？',()=>thirty.map(spot=>[spot.seat+' 推',percent(versus(spot.third,'AQo','RAI').eq)]),
      '扣掉 CO 的底牌，依原來的全下組合加權。先不還原 LJ 等人棄掉的牌。')},
    {title:'推一半和全部推，跟注差多少？',paragraphs:[
      '先把大盲的 AQo 暫時放一邊。剩下約 45.97 組全下，你能分到約 36.07%。如果他真的從不推 AQo，這個算法下，跟注平均差約 0.76bb 才打平。',
      '要用平分的牌補這個差距。每遇到一次 AQo，多賺 8.1bb。把 45.97 組各少賺的約 0.76bb 加起來，再除以 8.1bb，大約需要 4.3 組 AQo。七種能拿到的花色裡，得有六成多拿去推。',
      '假設大盲只推一半，也就是 3.5 組。加權以後約有 37.05% 權益，還少約 0.14bb。七組都推，約有 37.91%，換成多賺約 0.41bb。',
    ],chart:chart('大盲其他手牌都照舊，只改 AQo 推幾組',()=>aceQueenRows(false),
      '所有不同花 AQ 都按權益各半算。把既有的 AQo 拿掉，再分別放回零組、三組半和七組。')},
    {title:'如果這七組換掉了 AJs 呢？',paragraphs:[
      '大盲的 AJs 原本約 35% 推。少了黑桃，三種花色合計約 1.06 組。你遇到它，有約 69.63% 權益，跟注多賺約 20.58bb。拿一組 AJs 換一組 AQo，你就少賺約 12.48bb。',
      '如果大盲把 AJs 全拿去跟注，AQo 卻七組都推，估計你能分到約 37.26%。這就和打平門檻幾乎重疊。回到開頭的假設，從推一半 AQo 變成全部推，卻少掉約一組 AJs，對你只改善約 0.14bb。',
      '這裡連 0.01% 都不適合拿來下結論。其他玩家棄掉哪些牌、公開組數的精度，影響都可能比剛才離門檻那一點點更大。',
    ],chart:chart('大盲完全不推 AJs，再看 AQo 推幾組',()=>aceQueenRows(true),
      '橫向比較請對照上一張圖同一列。兩張圖的差別只有大盲原本會推的 AJs。')},
    {title:'輪到 CO 和輪到 LJ，能跟的 AQo 差多少？',paragraphs:[
      '回到原解。你拿 AQo 在 CO 面對開池，約 16% 加到 6.3bb。看到大盲全下，能繼續決定的約 1.87 組裡，有一半跟注，約 0.94 組。跟注只多賺 0.009bb，有收斂誤差。',
      '用剛才 37.53% 的單挑估計，約會多賺 0.17bb，已經和原解差了約 0.16bb。第二張圖可以拿來辨認哪些牌值得注意，第三張算的六成多不能當作精準的跟注標準。',
      '拿同一手 AQo 換到 LJ，還要補 27.9bb，後面 CO 也可能跟進來。對大盲跟注會少賺 5.259bb，十二組全部棄牌。這才是練習時先要分清楚的差別。',
    ],chart:chart('拿 AQo，跟注 30bb 全下相對棄牌的 EV',()=>['lj','co'].flatMap(actor=>thirty.map(spot=>[
      actor.toUpperCase()+' 對 '+spot.seat,gap(spot[actor],'AQo','C','F')])),
      'LJ 先做決定。後兩列給 CO，前提是 LJ 已經棄牌。',null,'bb')},
    {title:'換你坐到大盲，拿 AQo 會留下哪些跟注？',paragraphs:[
      '你推 AQo，假設 LJ 棄牌。CO 會跟的約 0.94 組 AQo，再扣掉你的底牌，十二種花色同樣剩七種，實際約剩 0.55 組。若你改拿 AJs，對面的 AQo 剩九種花色，約 0.7 組能跟，還有踢腳優勢。',
      '不過 CO 的 AJo 面對大盲全下全部棄牌。你拿 AQo，還能打掉約 3.37 組 AJo。拿 AJs 多擋一張 J，只剩約 2.24 組。把所有牌算進去，兩家一起棄牌的估計也跟著變低。',
    ],chart:chart('大盲推 30bb，LJ 和 CO 都棄牌的估計機率',()=>[['AQo','AsQd'],['AJs','AsJs']].map(([h,cards])=>[
      h,percent(jointFolds(thirtyBlind.lj,thirtyBlind.co,cards))]),
      '先排除兩家與你底牌重複的組合，兩家之間也不能拿到同一張牌。不推算其他人棄掉的暗牌。','fold')},
  ],
  rule:'跟注全下需要的權益低於一半時，對面和你平分的牌也有價值。還得看他為了多推這些牌，少推了哪些你能壓制的牌。',
  transfer:'你在大盲拿 AQo，原解推七成多。假如全改成跟注，這一次會少賺很多嗎？',
  resolution:'原解推比棄牌多賺 0.003bb，跟注也多賺 0.001bb，只差 0.002bb。單次選擇差得很少，卻不能假定長期都不推 AQo，CO 仍會照原來的方式跟你。',
};

export const coldLateReplies=[folds,fives,queen];
