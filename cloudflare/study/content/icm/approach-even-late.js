import nodes from '../../data.js';
import {actionShares} from '../../strategy-profile.js';
import {actionOverlap} from '../../action-overlap.js';
import {opposition} from '../../opposition.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {showdownRates} from '../../runout.js';

const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const buttonCO=['cold-7979-CO-BTN','od-9648-CO-BTN','od-10237-CO-BTN','od-11594-CO-BTN','cold-11564-CO-BTN'];
const blindCO=['cold-7979-CO-SB','cold-9648-CO-SB','od-10237-CO-SB','cold-11594-CO-SB','cold-11564-CO-SB'];
const blindBTN=['cold-7979-BTN-SB','cold-9648-BTN-SB','od-10237-BTN-SB','cold-11594-BTN-SB','cold-11564-BTN-SB'];
const squeeze=['cold-7979-sq-SB','cold-11564-sq-SB'];
const coFour='fu-9648-cold-CO',flatFour='fu-9648-cold-BTN-R11',faceJam='fu-9648-cold-BTN-R30';
const coVsSix='cold-9648-CO-back';
const coCalls=['cold-7979-CO-jam-back','cold-9648-CO-jam-back'];
const btnCalls=['cold-9648-BTN-jam-back','cold-10237-BTN-jam-back'];
const sbShort=['cold-9572-CO-SB','od-9524-CO-SB','cold-11588-CO-SB','cold-11601-CO-SB'];
const btnVsSix='cold-11564-BTN-back';
const coverCO=['cold-9765-CO-SB','od-10246-CO-SB'];
const round=x=>+x.toFixed(2);
const pct=x=>round(100*x);
function rate(id,kind,hand){
  const value=actionShares(nodes[id],hand)[kind];
  return value>0&&value<.0001?+(100*value).toFixed(4):pct(value);
}
const series=(ids,kind,hand)=>ids.map((id,i)=>[stages[i],rate(id,kind,hand)]);
const firstTwo=(ids,kind,hand,label=hand)=>[0,1].map(i=>[label+' · '+stages[i],rate(ids[i],kind,hand)]);
function exchange(ids,kind,i){
  const overlap=actionOverlap(nodes[ids[i]],nodes[ids[i+1]],kind);
  return [['保留',round(overlap.common)],['減少',round(overlap.lost)],['新增',round(overlap.added)]];
}

const opened=(id,hand)=>opposition(nodes[id],hand).find(a=>a.code==='R2');
const tight=['AA','KK','QQ','JJ','TT','AKs','AKo','AQs'];
// A hypothetical subset of the opening range, not a solved continuation.
function trial(id,hand,range){
  const kept=opened(id,hand).kept.filter(x=>range.includes(x.name));
  return pct(kept.reduce((s,x)=>s+x.eq*x.w,0)/kept.reduce((s,x)=>s+x.w,0));
}
// Use the opener's call after BB folded. The two-card removal
// estimates conditional showdown equity only, not a full-tree shove EV.
function whenCalled(ids,hands,labels){
  return hands.flatMap(h=>ids.map((id,i)=>{
    const response=opposition(nodes[id],h).find(a=>a.code==='C');
    return [h+' · '+labels[i],pct(response.eq)];
  }));
}
function switchedFolds(){
  const {rows}=actionOverlap(nodes[blindCO[4]],nodes[blindBTN[4]],'fold');
  return ['22','98s','87s','JTo','A8o'].map(hand=>{
    const {before,after}=rows.find(r=>r.hand===hand);
    return [hand,round(after-before)];
  });
}
function againstLateOpeners(read){
  return ['98s','JTo'].flatMap(hand=>['CO','BTN'].map(seat=>[
    hand+' 對 '+seat,read(opened('i15-'+seat,hand),hand)
  ]));
}

export const approachEvenLate=[
  {
    id:'approach-even-late-queen-jack',title:'CO 開 2bb，BTN 為什麼拿 QJo 加、拿 QJs 跟？',
    focus:'QJo',tags:['ICM','全桌對稱碼量','30bb','BTN','CO','3bet','QJo','QJs'],
    approachStudy:'approach/equal/BTN-CO/250/QJo/raise/chip',
    pressurePreset:{track:'equal',remaining:250,hero:5,villain:4},
    nodeIds:[buttonCO[1],buttonCO[0],...buttonCO.slice(2),'i25-CO','f7979-CO',coFour,flatFour,faceJam],
    focusByNode:{[coFour]:'AJo',[flatFour]:'QJs',[faceJam]:'QJs'},
    intro:'千人賽剩 250 人，八家都是 30bb。前面棄牌到 CO，他開 2bb，你在 BTN 拿 QJo，兩個盲位還沒動。想看翻牌，有位置就值得花這 2bb 嗎？',
    question:'如果改拿 QJs，多了一個做成同花的機會，你會更想加到 5.5bb 嗎？',
    feedback:'剩 25% 時，QJo 有 99.91% 加到 5.5bb，QJs 卻有 86.77% 平跟。這兩手都能擋掉一半的 QQ 和 JJ。要解釋差別，得比較每手牌放棄平跟時，究竟放棄了多少價值。',
    sections:[
      {title:'BTN 平跟後，還有誰能再加注？',paragraphs:[
        'CO 開完，底池 4.5bb。你跟注 2bb，假設兩盲都棄牌，只要拿回 6.5bb 的三成一就打平。可是在大盲還沒表態之前，你買到的只有繼續參與這手牌的權利。',
        '例如你平跟，小盲再加注，大盲棄牌，先輪到 CO。等他決定要棄牌、跟注或再加注，你才知道跟注還得補多少。另一種結果是兩盲都跟，翻後你最後行動，卻得拿一對 Q 去對付三家。',
        '把翻前選項固定成跟 2bb、加到 5.5bb 或推 30bb，先比較只算籌碼的 Chip EV 跟剩 25%。BTN 原本有一成四平跟，後來只剩約 4%。'
      ],chart:chart('BTN 面對 CO 開到 2bb，整體平跟率',()=>series(buttonCO,'call'),
        '這五次都能花 2bb 跟注。前兩次連 3bet 的價格也一樣，少跟的牌要分開找，有些蓋了，有些反而出錢加注。','call','%',2)},
      {title:'加到 5.5bb 之前，先替平跟估價',paragraphs:[
        'Chip EV 裡，QJo 平跟的 EV 比棄牌高 0.17902bb，加到 5.5bb 的 EV 比棄牌高 0.17910bb。兩邊幾乎打平，所以一半跟、一半加很好理解。',
        '剩 250 人，改在同一份獎金解裡把蓋牌當零點。QJo 跟注已經是負值，加到 5.5bb 卻接近打平。QJs 則是兩條路都有利可圖。',
        '換成不同花 A，剩 250 人的 BTN 拿 ATo 每次加到 5.5bb，AJo 卻還有約 45% 平跟。前者平跟比棄牌少約 0.011 GTOW EV，後者多約 0.019。踢腳只差一級，平跟就重新成為選項。'
      ],chart:chart('剩 25% · BTN 各行動相對蓋牌的 EV',()=>['QJo','QJs'].flatMap(h=>[
        [h+' 平跟',gap(buttonCO[1],h,'C','F')],[h+' 加注',gap(buttonCO[1],h,'R5.5','F')]
      ]),'QJs 兩個選項只差 0.00019 個獎金解單位，可能受收斂誤差影響。更有把握的判斷是 QJo 已經不想平跟。',['call','raise','call','raise'],' EV')},
      {title:'點數一樣，擋到的牌真的都一樣嗎？',paragraphs:[
        'CO 此時有約 34% 開池。拿 Q 或 J，會讓對手的 AQ、AJ 各從十六組變成十二組。拿 Q♠️J♠️，對手還能有三組同花 QJ。換成 Q♠️J🔷，兩個花色都被用掉，只剩兩組。',
        'CO 的兩種 QJ 都全開，少掉的那組同花，會由一組不同花補回來。依照開池頻率扣掉撞牌，兩次都剩約 404 組。下面用各組對戰的攤牌勝率加權，沒去猜前面四家棄掉哪些牌。'
      ],chart:chart('剩 25% · 對 CO 整段開池範圍的單挑勝率',()=>['QJo','QJs','QTo'].map(h=>[h,pct(opened('i25-CO',h).eq)]),
        '同花多出的勝率是一部分。像翻牌 K♠️8♠️3❤️，Q♠️J♠️ 已經能聽花，Q♠️J🔷 還得連來兩張黑桃。後者更容易在攤牌前就被打走。')},
      {title:'哪些牌值得花 5.5bb 先爭一次底池？',paragraphs:[
        '加注有機會直接拿下 4.5bb，也讓盲位不能再用原價補進來。如果 CO 願意棄掉 A8o，QJo 就讓一手目前領先自己的 A high 棄牌。代價是碰到更好的 Q，可能投入 5.5bb 連翻牌都看不到。先看這批加注的牌從哪裡來。',
        '把所有手牌拆成組數。十二組 QJo，原來有約 5.72 組加注，現在接近十二組。ATo 也從兩組加到十二組。逐手比較兩邊，取比較少的算保留，多出或少掉的部分另外算。'
      ],chart:chart('Chip EV 到剩 25% · BTN 加到 5.5bb 的組成',()=>exchange(buttonCO,'raise',0),
        '淨增約 46 組，實際換進超過 82 組。AA、KK 仍在加注，AJs 卻全部跟注。看到 QJo 加得多，不能照牌力把中間每一手都補進去。','raise',' 組')},
      {title:'從 J 換成 T，還能靠一張 Q 加嗎？',paragraphs:[
        'QTo 一樣擋 QQ，卻擋不到 JJ、AJ，碰上 QJ 還少了一級踢腳。剩 250 人，QTo 有 96.91% 棄牌。再看 QJo，這次幾乎全加的打法，也只出現在一個階段。',
        '剩 180 人和 160 人，能加到 5bb，最後一次是 6bb。這幾次 QJo 棄牌都超過六成。對手的開池範圍、你要拿出多少錢和打光的代價同時在變。'
      ],chart:chart('BTN 拿 QJo，選非全下 3bet 的比例',()=>series(buttonCO,'raise','QJo'),
        '實戰遇到兩盲愛擠壓，先少跟那些被加就難繼續的牌。如果 CO 面對 3bet 又很少棄牌，QJo 可以直接棄牌，省下為了搶池多投入的籌碼。','raise')},
      {title:'兩盲都棄牌以後，CO 真的會放掉 A high 嗎？',paragraphs:[
        '回到剩 250 人。你在 BTN 加到 5.5bb，SB 和 BB 依序棄牌。這時才輪到 CO。他原本開池的牌裡，約 64% 直接棄牌、不到 1% 平跟，其他幾乎都加到 11bb 或直接推。',
        '剛才猜的 A8o，有 96.53% 棄牌。再往上看，連 AJo 都有 99.05% 會棄牌。這手特別值得找，因為翻出一張 J，你的 QJo 也中頂對，可能一路跟注到河牌才發現輸了踢腳。',
        '把 AJo 換成 AQo，情況一下就變了。CO 有 98.06% 直接推。QJo 手上的 Q，剛好擋掉三組這種不同花 AQ。不過手裡那張 J，也擋掉三組本來很想讓他棄牌的不同花 AJ。算阻擋效應，兩邊都要扣。'
      ],chart:chart('兩盲都蓋，CO 拿到這手牌，面對 5.5bb 有多常棄牌？',()=>['A8o','AJo','KJo','KQo','AQo'].map(h=>[
        h,rate(coFour,'fold',h)
      ]),'同樣能壓住 QJo，AJo 和 KJo 幾乎全部棄牌，KQo 卻常推回來。64% 是輪到 CO 時的棄牌率，前面還有兩盲可能加注。','fold','%',2)},
      {title:'CO 加到 11bb，為什麼同花又有用了？',paragraphs:[
        '底池已經有 19bb，你再跟 5.5bb，底池就有 24.5bb。如果現在就發到河牌，單算籌碼拿回約 22.45% 就夠。但兩家各剩 19bb，CO 翻後還能先下注。',
        '只看有加到 5.5bb 的 QJ。十二組 QJo 幾乎都走到這一關，現在全部棄牌。四組 QJs 只有 13.23% 走這條路，合計約 0.53 組。這約半組牌遇到 11bb 卻全部跟注，還能靠同花和順子聽牌繼續。',
        '如果 CO 直接推，BTN 要再補 24.5bb。這次同花多出的勝率補不回價格的差距，兩種 QJ 都棄牌。碰到會用兩個尺寸 4bet 的對手，決定自己要拿哪些牌 3bet 之前，先想好面對兩種 4bet 尺寸分別要怎麼回應。'
      ],chart:chart('CO 加到 11bb，BTN 再跟比現在蓋牌多多少 EV？',()=>['QJo','QJs'].map(h=>[
        h,gap(flatFour,h,'C','F')
      ]),'這裡的零點是已經放進 5.5bb 後選擇蓋牌。不能再扣一次那 5.5bb。','call',' EV')},
    ],
    rule:'先看這手牌跟注能賺多少，再問加注能逼走誰。兩條路都接近零時，對手多跟或多加注幾組，就可能改變最賺的打法。',
    transfer:'剩 250 人，同樣都用 A 擋住 AA，BTN 拿 ATo、AJo 都會每次加到 5.5bb 嗎？',
    resolution:'BTN 拿 ATo 每次都加到 5.5bb，拿 AJo 還有 44.83% 平跟，跟注的 EV 比棄牌高 0.01873 個獎金解單位。ATo 平跟卻少 0.01145。多一級踢腳，讓平跟重新成為選項。'
  },
  {
    id:'approach-even-late-king-queen',title:'小盲的 KQ，怎麼從不同花推，變成同花才推？',
    focus:'KQs',tags:['ICM','全桌對稱碼量','30bb','SB','CO','3bet jam','KQs','KQo'],
    approachStudy:'approach/equal/SB-CO/250/KQs/jam/chip',
    pressurePreset:{track:'equal',remaining:250,hero:6,villain:4},
    nodeIds:[blindCO[1],blindCO[0],...blindCO.slice(2),'i25-CO','f7979-CO',coVsSix,...coCalls,...coverCO],
    focusByNode:{[coVsSix]:'AJo',[coCalls[1]]:'AJo'},
    intro:'千人賽剩 250 人，八家都是 30bb。CO 開 2bb，BTN 棄牌，你在 SB 拿 KQs，後面還有大盲。補 1.5bb 可以保留不少被你壓制的 K、Q，為什麼要一次把 30bb 推進去？',
    question:'如果同花比較好打翻後，想搶池的那一手，交給 KQo 會不會更划算？',
    feedback:'只看 Chip EV，這個想法很接近原解。換成剩 25%，小盲同樣能加到 6bb，卻改拿 KQs 推，KQo 一次也沒推。把對手會蓋的牌跟會跟注的牌分開想，就知道同花的價值有兩個地方可以用。',
    sections:[
      {title:'兩手交換工作，少推了幾組？',paragraphs:[
        'KQo 有十二組，KQs 只有四組。Chip EV 裡，前者約 11.22 組全下，後者不到 0.06 組。其餘 KQs 大約四成跟、六成加到 6bb。兩種打法都還有機會跟較差的 KJ、QJ 一起看翻牌。',
        '剩 25%，CO 的開池頻率從 36.31% 降到 34.13%。KQs 幾乎四組都改推，KQo 則有 52.97% 平跟，其餘加到 6bb。合起來少推七組多。'
      ],chart:chart('SB 面對 CO，兩種 KQ 直接推 30bb 的比例',()=>['KQs','KQo'].flatMap(h=>firstTwo(blindCO,'jam',h)),
        '只挑兩條最長的色條看，剩 25% 的 KQs 比 Chip EV 的 KQo 更常推。換成組數，光是原本的 KQo 就有現在 KQs 的近三倍。','jam')},
      {title:'把全下的牌攤開，看它想逼走誰',paragraphs:[
        '剩 250 人，除了 KQs、KJs、KTs，還看得到 AQo 和一部分小對子直接推。AA、KK、QQ 卻都加到 6bb。對手願意跟得寬或拿差牌再加，最強的牌都有機會拿到更多價值。',
        '站在 KQs 這邊，CO 開池的 AJo 有十二組，一組都沒被你擋住。打到攤牌，KQs 對 AJo 只有約 44% 勝率。若能讓它棄牌，就把一手能分走一半以上底池的牌請出去了。'
      ],chart:chart('固定 CO 開到 2bb，SB 整體直接推的比例',()=>series(blindCO,'jam'),
        '到剩 152 人，全下只剩 0.0008%，仍是合法選項。3bet 尺寸也從 6bb 改成 7bb，不能只靠離泡沫多近，推算全下率。','jam')},
      {title:'假設只剩大牌願意跟注，同花能多拿多少？',paragraphs:[
        '先做一個試算。假設大盲棄牌，CO 只用 TT 以上、所有 AK 和 AQs 跟注全下。這是刻意挑出的強牌，方便比較兩種 KQ，被跟注的實際範圍還要另外看。',
        '拿走一張 K 和一張 Q，KK、QQ 各剩三組。再加十八組 AA、JJ、TT，十二組 AK 和三組 AQs，合計三十九組。兩種 KQ 都擋掉同樣多的牌，對著這些牌打到底，同花卻很值錢。'
      ],chart:chart('剩 25% · 對 CO 全部開池牌和假設跟注全下牌的攤牌勝率',()=>['KQs','KQo'].flatMap(h=>[
        [h+' 對全部',pct(opened('i25-CO',h).eq)],[h+' 對強牌',trial('i25-CO',h,tight)]
      ]),'遇到 AK、AQ，光中一對常常還是輸。同花多出的近 4%，放在最後 62bb 的單挑底池裡，平均能多分兩個多大盲。這裡只換算籌碼。')},
      {title:'有了被跟注的勝率，還要跟哪個選項比？',paragraphs:[
        '小盲已有 0.5bb 在池裡。推了兩家都棄牌，從現在算多拿 4.5bb。若只有 CO 跟注，小盲全下要再投入 29.5bb，開池方跟注要補 28bb。剛才的勝率只算到這一種結果，還少了大盲可能先跟注和輸掉會出局的代價。',
        '回到這桌的獎金解，把平跟當零點。KQs 全下的 EV 比跟注高 0.00294，但加到 6bb 反而少 0.07696。換成 KQo，全下的 EV 比跟注低 0.02909，平跟與加到 6bb 的 EV 幾乎一樣。'
      ],chart:chart('剩 25% · SB 加到 6bb 或全下，比平跟多多少 EV？',()=>['KQs','KQo'].flatMap(h=>[
        [h+' 加注',gap(blindCO[1],h,'R6','C')],[h+' 全下',gap(blindCO[1],h,'R30','C')]
      ]),'KQo 加和跟只差 0.00004，細微排序可能受收斂影響。面對常跟注全下的玩家，先確認多跟注的是會壓制你的 AQ，還是你很樂意碰到的 KJ。',['raise','jam','raise','jam'],' EV')},
      {title:'如果同花是關鍵，KJs 也一起停推嗎？',paragraphs:[
        '剩 180 人，KQs 平跟已經回到 72.93%，KJs 卻還全部直接推。兩手都擋掉一半 KK，KQs 能擋 QQ，KJs 改擋 JJ。假設小盲平跟 CO 的 2bb 開池，翻牌 K 高，拿 KJs 中頂對時，除了 AK 還會輸給 KQ。',
        '拿全下 EV 減去平跟 EV。這時 KQs 全下少 0.00771，KJs 全下反而多 0.01547。後者留著對手的 KQ 打翻後沒那麼舒服，現在就逼它做決定更有吸引力。'
      ],chart:chart('SB 拿 KJs，面對 CO 開池的全下率',()=>series(blindCO,'jam','KJs'),
        '再往後到剩 160 人，KJs 仍有過半推，KQs 只剩一成左右。牌越好，平跟能留下的價值也可能越大。','jam')},
      {title:'CO 拿 AJo，6bb 能逼他棄牌嗎？',paragraphs:[
        '固定剩 250 人，兩次都讓大盲先棄牌。小盲加到 6bb，CO 拿 AJo 只要再跟 4bb 就能看翻牌，還有位置優勢。他有 63.01% 跟，其餘加到 12bb 或推。這手牌一組都沒棄牌。',
        '改成小盲推 30bb，CO 跟注要補 28bb。現在十二組 AJo 約有 10.57 組放棄。原本 KQs 對這手牌不到一半勝率，直接收池就能把這部分權益拿走。',
        '換成被 KQs 壓制的 KJo，對 6bb 還有約 14% 會跟，對全下卻每一組都棄牌了。所以直接推也有損失，你讓較差的 K 失去跟注的機會。'
      ],chart:chart('剩 25% · 大盲棄牌後，CO 會放棄多少？',()=>['AJo','KJo'].flatMap(h=>[
        [h+' 對 6bb',rate(coVsSix,'fold',h)],[h+' 對全下',rate(coCalls[1],'fold',h)]
      ]),'AJo 對全下仍有 11.93% 會跟注，跟注和棄牌的 EV 只差 0.0036 個獎金解單位。對手若多拿幾組牌跟注，你拿 KQs 推的收益就得重估。','fold','%',2)},
      {title:'剛才假設有 39 組跟注全下，原解有幾組？',paragraphs:[
        '把剩 25% 的 CO 跟注全下的範圍整段放進來。除了剛才的強牌，還有 AQo、99 和大部分 88。扣掉小盲自己手上的 K 和 Q，再按照開池和跟注全下頻率加權，兩種 KQ 都會碰到約 65.36 組。',
        '同樣先讓 BB 棄牌，假設 CO 仍按這張表跟注全下。KQs 被跟注時約有 35.30% 勝率，KQo 剩 31.68%。被跟注時都很辛苦，同花卻能多分約 3.62%，換算 62bb 的底池約差 2.24bb。',
        '兩次被跟注的組數幾乎一樣，差別出在攤牌。KQo 在這一桌沒拿去推，這裡是固定對手策略替它試算。還沒算其他人棄牌的底牌，也不能把 2.24bb 直接當成全下比平跟多賺的錢。'
      ],chart:chart('大盲蓋，對 CO 跟注全下的範圍的單挑攤牌勝率',()=>whenCalled(coCalls,['KQs','KQo'],stages),
        '從 Chip EV 換成剩 25%，兩種 KQ 被跟注時的勝率都下降。要不要推，還要看 CO 增加了多少棄牌，以及自己放棄平跟的成本。',null,'%',2)},
      {title:'剩下的人越少，小盲都會把 KQs 留著跟嗎？',paragraphs:[
        '先在 30bb 對稱碼量桌往後看。剩 180 人，面對 CO 開到 2bb，小盲一樣可以加到 6bb。KQs 平跟卻從不到 1% 變成約 73%。平跟的 EV 比全下高 0.00771，方向和剩 250 人時相反。',
        '換成 CO 有 24bb、小盲 36bb、大盲 34bb 的桌子。剩 250 人，小盲拿 KQs 約 94% 加到 6.5bb。剩 180 人，3bet 尺寸改成 5bb，這一次 KQs 幾乎全部直接推。大盲如果棄牌，CO 最多只能跟注 24bb 全下。'
      ],chart:chart('都是 CO 開到 2bb，小盲 KQs 的全下率',()=>
        [1,2].flatMap(i=>[[stages[i]+' 對稱碼量',rate(blindCO[i],'jam','KQs')],
          [stages[i]+' 非對稱碼量',rate(coverCO[i-1],'jam','KQs')]]),
        '對稱碼量時，KQs 從全下改為平跟。換成非對稱碼量，KQs 卻從加到 6.5bb 改為全下。後一桌對 CO 打光輸了還有 12bb，對大盲打光卻只剩 2bb。先問哪一家付得起多少，再去看剩餘人數。','jam')},
    ],
    rule:'同花既能幫助翻後，也能改善被跟注時的勝率。判斷要用在哪裡，先分出對手可能棄牌的好牌、會跟注的強牌，以及平跟能留下的差牌。',
    transfer:'剩 250 人，若 CO 拿 KJo，推走它和推走 AJo 對 KQs 有什麼不同？',
    resolution:'KQs 對 KJo 約有 75% 勝率。逼它蓋牌可以省掉被反超的機會，卻也可能錯過兩家都中 K 時向它拿價值的機會。AJo 目前還領先 KQs，逼走它能拿掉更多權益。'
  },
  {
    id:'approach-even-late-nines',title:'離錢圈更近，小盲怎麼開始推 99，卻把 88 留下來？',
    focus:'99',tags:['ICM','全桌對稱碼量','30bb','SB','BTN','3bet jam','99','88'],
    approachStudy:'approach/equal/SB-BTN/180/99/jam/250',
    pressurePreset:{track:'equal',remaining:180,hero:6,villain:5},
    nodeIds:[blindBTN[2],blindBTN[1],blindBTN[0],...blindBTN.slice(3),'t10237-BTN','i25-BTN',...btnCalls],
    focusByNode:{[btnCalls[0]]:'88',[btnCalls[1]]:'88'},
    intro:'千人賽剩 180 人，八家各有 30bb。棄牌到 BTN，他開到 2bb。你在 SB 拿 99，大盲還沒動。剩 250 人時，這手幾乎都加到 6bb。現在離錢圈更近，輸掉一個全下底池就出局，還要不要再加？',
    question:'把 99 和 88 放在一起看，壓力變大時，哪一手比較想把三十個大盲一次推完？',
    feedback:'剩 250 人，小盲常推的是 88。剩 180 人，88 不推了，99 卻變成約三分之二推。兩桌可以用的尺寸完全相同。要看懂這個交換，先找出誰離開了全下範圍，又有誰進來。',
    sections:[
      {title:'要冒的風險變大，為什麼全下反而增加？',paragraphs:[
        '只算籌碼，SB 對 BTN 有 11.66% 直接推。剩 25% 時，非全下 3bet 從 9.55% 增到 14.42%，全下則少掉一半以上。SB 少冒一些風險就能向 BTN 施壓，遇到 4bet 還可以棄牌。',
        '再淘汰七十人，兩家打光的風險溢價從 9.04 升到 12.67%。意思是兩人等額對押、不算死錢時，要比純算籌碼多這麼多勝率才能打平。兩邊一樣深，BTN 也承受同樣的壓力。'
      ],chart:chart('SB 面對 BTN 開 2bb，整體直接推 30bb 的比例',()=>series(blindBTN,'jam'),
        '剩 18% 時，全下率多了將近 2%。BTN 反而從開 44.76% 縮到 43.41%，這一段不能用「BTN 偷得更寬」解釋。','jam')},
      {title:'多推的牌，比帳面看到的還多',paragraphs:[
        '把兩張表都拆成實際組數。拿到 AQo，十二組裡原本推約六組，後來幾乎十二組都推。KQo 剛好相反，從推八組多縮到不到三組。只看兩手加起來有多少，很容易漏掉整段交換。',
        '再看 A3s。它在剩 25% 有 97.3% 加到 6bb，到剩 18% 卻全部直接推。手上一張 A，可以把 AA 從六組減到三組、AK 從十六組減到十二組。這份阻擋對尚未表態的大盲也有用。'
      ],chart:chart('剩 25% 到 18% · SB 推牌的重疊與增減',()=>exchange(blindBTN,'jam',1),
        '先保留每手兩邊都推的部分，其餘分開加總。新增約 42 組，再減去退出的約 16 組，才是整體多推的 26 組左右。','jam',' 組')},
      {title:'88 能留下的牌，44 不一定留得住',paragraphs:[
        '剩 180 人，BTN 拿 65s 開池，遇到小盲全下、大盲蓋牌，他會全部棄牌。這手跟 44 打到底，還能分走接近一半底池，對 88 卻只剩約兩成。44 打掉 65s，能讓對手放棄將近一半的勝率。88 讓 65s 留下來，翻牌 7、5、2 還有機會向一對 5 拿價值。',
        '這能說明小對子想讓人棄牌的理由。剩 180 人，44 有 84.18% 推，88 有 94.31% 平跟。不過同樣的理由拿來解釋 99 就不夠了。',
        '看到 44、99 都會推，還要回頭檢查中間的牌。剩 180 人，77 約 85% 平跟，88 約 94% 平跟。再往上看，TT 又有約 77% 加到 6bb。把 44 到 99 全部記成全下，就會錯過中間不少能平跟的牌。'
      ],chart:chart('同樣能加到 6bb，99 與 88 選全下的比例',()=>['99','88'].flatMap(h=>[1,2].map(i=>[
        h+' · '+stages[i],rate(blindBTN[i],'jam',h)
      ])),'從 88 換到 99，又多壓住一級高張。如果全下只為了逼走有機會反超的牌，99 沒有特別的理由突然多推。再把被跟注的結果加進來。','jam')},
      {title:'跟注全下的範圍多出哪六組，會讓 99 很開心？',paragraphs:[
        '做個單挑試算，先讓 BB 棄牌。假設 BTN 用 TT 以上、所有 AK 和 AQs 跟注，共五十組。99 和 88 都打不贏這些大對子，碰上兩高張還有得拚，兩手勝率很接近。',
        '現在只改一件事，讓 BTN 加入 99、88。你拿 99，對方的 99 只剩一組，兩邊攤牌權益各半，卻多了六組被你壓制的 88。換你拿 88，就要面對六組 99。兩次都多七組，效果完全相反。'
      ],chart:chart('兩種假設跟注全下的範圍下，小盲的攤牌勝率',()=>['99','88'].flatMap(h=>[
        [h+' 對 50 組',trial('t10237-BTN',h,tight)],
        [h+' 對 57 組',trial('t10237-BTN',h,[...tight,'99','88'])]
      ]),'這個試算用來找敏感的邊界。實戰要觀察對手用哪一級口袋對跟注，不能從 99 推得多，倒推 BTN 一定用 88 跟注。')},
      {title:'99 的三種打法，真的差很多嗎？',paragraphs:[
        '回到剩 180 人的原解。99 平跟、加到 6bb 和推，三者的獎金解 EV 依序是 0.17457、0.17488、0.17559。推比加到 6bb只多 0.00071。88 推比平跟少 0.01990，這個差就清楚多了。',
        '如果後面大盲常趁你平跟再加，得把「跟完還要再做一次決定」的成本算進來。若他很少動、BTN 又會在低張面多打，保留 99 去跟注他的下注也很有吸引力。'
      ],chart:chart('SB 的六組 99，有多少比例直接推？',()=>series(blindBTN,'jam','99'),
        '剩 16% 又改成以平跟為主。三個選項很接近的階段，細小差距可能受求解收斂影響，優先找出哪一手推了會明顯吃虧。','jam')},
      {title:'回去查 BTN，真的多讓 88 跟注全下了嗎？',paragraphs:[
        '現在把假設拿掉。小盲推，大盲棄牌。兩次都輪到 BTN 補 28bb，跟完底池 62bb。剩 250 人，BTN 拿 88 每次都跟注，連 77 都跟注全下八成多。當時小盲拿 99 幾乎一次都沒推。',
        '剩 180 人，BTN 拿 77 全部棄牌，88 也只有 7.07% 會跟注全下。這時小盲拿 99，六組 88 裡只有 6 × 7.07%，約 0.42 組會跟注。小盲多推 99 的這一桌，反而比較少遇到 88 來跟注。',
        '那推的好處在哪裡？大盲棄牌以後，BTN 對小盲整段全下的棄牌率從 82.80% 提高到 87.41%。這一關直接收走 4.5bb 的機會變多了，代價是被跟注時更難碰到小對子。還不能把這個比例當成兩家都棄牌的機率。'
      ],chart:chart('SB 推 30bb、BB 蓋，BTN 的口袋對有多常跟注？',()=>['77','88'].flatMap(h=>btnCalls.map((id,i)=>[
        h+' · '+stages[i+1],rate(id,'call',h)
      ])),'是 BTN 拿到這一手、開完池、又遇到全下時的跟注率。這裡還沒指定小盲手上的牌。','call','%',2)},
      {title:'對方不太跟注 88，拿 99 還差在哪裡？',paragraphs:[
        '把小盲的牌指定成 99。剩 180 人，BTN 拿 99 每組都會跟注，可是剩下兩張 9 只湊得出一組。你改拿 88，這時擋到的是本來就很少跟注的牌，六組 99 反而都在。',
        '按 BTN 實際開池和跟注全下的頻率加權，只扣掉小盲手上的兩張牌。拿 99 對到約 67.46 組跟注全下，換成 88 會對到約 72.10 組。多出來的主要是壓住你的 99。',
        '所以 99 有兩層好處。它拿掉了對手願意跟注的牌，真的被跟注時也稍微多贏一點。回到小盲自己，99 推和加到 6bb 仍然很接近。這時比較值得記的是 88 為什麼不跟著推。'
      ],chart:chart('固定 BTN 的跟注打法，被跟注時小盲能分多少底池？',()=>whenCalled(btnCalls,['99','88'],stages.slice(1)),
        '剩 18% 的 88 沒有推。這一格用相同的跟注全下的範圍試算，沒有重建大盲棄牌的牌，也沒有讓對手重新調整。',null,'%',2)},
    ],
    rule:'小對子在意逼走幾張高牌，中對子還得看被跟注時能不能碰到更小的對子。跟注全下率相同，跟注的牌不同，最適合推的那一級就會變。',
    transfer:'剩 180 人，看到 44 推、99 也推，能把中間全部補成全下嗎？',
    resolution:'不能。77 有 84.55% 平跟，88 更常跟。再往上看，TT 還有 76.63% 加到 6bb。把全下範圍畫成一段連續的口袋對，會同時錯過平跟和加到 6bb的價值。'
  },
  {
    id:'approach-even-late-deuces',title:'同樣拿 22 對 CO，小盲願意跟，有位置的 BTN 卻全部棄牌？',
    focus:'22',tags:['ICM','全桌對稱碼量','30bb','CO','BTN','SB','平跟','22'],
    approachStudy:'approach/equal/SB-CO/152/22/call/250',
    pressurePreset:{track:'equal',remaining:152,hero:6,villain:4},
    nodeIds:[blindCO[4],blindCO[1],blindCO[0],blindCO[2],blindCO[3],...buttonCO,...squeeze,'i15-CO',blindBTN[4],
      'ai30-SB',...sbShort],
    intro:'千人賽剩 152 人，八家各有 30bb。CO 開 2bb，BTN 棄牌，你在小盲拿 22，這裡有 98% 平跟。假如剛才拿到 22 的人是 BTN，他卻一組都不會跟。',
    question:'小盲翻後沒位置，這手牌沒中暗三條就很難繼續，為什麼翻前還能跟注？',
    feedback:'BTN 翻後有位置。可是翻前平跟要多補半個大盲，身後還多一家能加注。先把這兩個成本拆開，再看 22 要怎麼打才能補回來。',
    sections:[
      {title:'同一個開池價，每人拿到的賠率不同',paragraphs:[
        'CO 開完，底池是 4.5bb。先假設後面都棄牌。BTN 投入 2bb，最後分 6.5bb，拿回約 30.8% 才打平。SB 已經放了 0.5bb，只要再投入 1.5bb 分 6bb，門檻是 25%。這裡只算籌碼，也先假設能一路看到攤牌。',
        '看 Chip EV，兩家 22 都幾乎全部跟注。換到剩 250 人，CO 仍開 2bb，BTN 同樣能加到 5.5bb，SB 同樣能加到 6bb。這次 BTN 已經全部棄牌，小盲還留著四分之一左右的平跟。'
      ],chart:chart('CO 開池，兩個位置拿 22 平跟的比例',()=>[
        ...firstTwo(buttonCO,'call','22','BTN'),...firstTwo(blindCO,'call','22','SB')
      ],'兩個位置和 CO 都是對稱碼量，剩 25% 時，兩人各自對 CO 的風險溢價都是 9.04%。只靠打光的代價，分不出誰該先棄牌。','call')},
      {title:'如果只靠中三條，一次要贏多少？',paragraphs:[
        '先不猜別人的底牌。拿 22，五十張未知牌裡還有兩張 2。翻牌三張都沒中的機率是 48/50 × 47/49 × 46/48，所以翻牌至少再來一張 2 的機率約為 11.76%。',
        '假設沒中就放棄，每中一次，平均要補回約 7.51 次沒中的成本。BTN 得淨賺約 15bb，SB 只要約 11.26bb。眼前已有 4.5bb，還差的部分得靠對手翻後下注或跟注。撞上更大的三條，損失也得算進中牌時的平均。',
        '回到 Chip EV，兩家拿 22 平跟都比蓋牌好。BTN 只多賺約 0.05bb，原本就沒有多少餘裕。換成剩 250 人的獎金解，BTN 平跟反而比蓋牌少 0.02596 GTOW EV。兩種單位不同，先看跟注在各自的解裡有沒有贏過蓋牌。'
      ],chart:chart('Chip EV · 同一手在 BTN、SB 平跟的 EV 比棄牌高多少',()=>['22','66'].flatMap(h=>[
        [h+' · BTN',gap(buttonCO[0],h,'C','F')],[h+' · SB',gap(blindCO[0],h,'C','F')]
      ]),'66 中三條的機會跟 22 一樣。EV 卻高出一截，代表還得考慮沒中三條時，能不能繼續贏底池。','call','bb',2)},
      {title:'BTN 剛平跟，小盲還沒選',paragraphs:[
        'CO 開、BTN 跟，單看 SB 這一關。小盲可以趁底池多了 2bb 再加注，這個動作叫擠壓。即使最後 BTN 有位置，也可能在看到翻牌以前就得放掉一手小對子。',
        '先看整段平跟範圍遭遇的壓力。只算籌碼，小盲加到 7.5bb 或推的比例合計約 14.14%。剩 152 人時，3bet 尺寸改成 7bb，直接推少了，兩種加起來卻還有 14.24% 左右。'
      ],chart:chart('CO 開 2bb、BTN 跟之後，SB 的再加注率',()=>squeeze.flatMap((id,i)=>[
        [i?'152 人 加':'Chip EV 加',rate(id,'raise')],[i?'152 人 推':'Chip EV 推',rate(id,'jam')]
      ]),'這是 SB 面對整段牌的選擇。剩 152 人，BTN 的 22 早就蓋了。不能說它平跟後真的遇到多少次擠壓，也還沒算 BB 的行動。',['raise','jam','raise','jam'])},
      {title:'到了小盲，還有大盲這一關',paragraphs:[
        'CO 開到 2bb，BTN 棄牌了。你在小盲再補 1.5bb 跟到 2bb，大盲可以再加，也能只補 1bb 跟進來。大盲跟時底池變成 7bb，翻牌你先動。中暗三條有兩個對象可以拿價值，也更容易撞上順子、同花或更大的三條。',
        '固定這條線，22 的平跟率也沒有一路下降。剩 180 人，跟注的 EV 比棄牌低 0.00829 個獎金解單位。剩 152 人變成多 0.00820。各自跟當下蓋牌的 EV 比，就知道跟注跨過了損益兩平點。'
      ],chart:chart('BTN 棄牌後，SB 拿 22 平跟 CO 的比例',()=>series(blindCO,'call','22'),
        '最後一次 3bet 尺寸從 6bb 改成 7bb，平跟仍只補 1.5bb。兩個價格要分開記。看到跟注回升，還得看 CO 開哪些牌、BB 怎麼利用最後一次加注的機會。','call')},
      {title:'22 換成 66，沒中暗三條時會差多少？',paragraphs:[
        '假設大盲棄牌了，翻牌發出 8♠️5❤️3🔷。先看 CO 拿 A5s 的情況。你拿 22 已經落後，拿 66 就還贏一對 5。如果對手拿 44，同樣是 22 落後、66 領先。換成 55，公共牌那張 5 已經讓對手中了暗三條。',
        '把花色固定下來。你拿 2❤️2☘️ 或 6❤️6☘️，對手拿 4♠️4🔷 或 5♠️5🔷。先假設雙方一路過牌到底，扣掉已知的七張牌，剩下 45 張有 990 種轉牌和河牌的組合。平分底池算一半。'
      ],chart:chart('8♠️5❤️3🔷 · 不再下注時能分到多少底池',()=>['4s4d','5s5d'].flatMap(villain=>
        ['2h2c','6h6c'].map(hero=>[hero[0].repeat(2)+' 對 '+villain[0].repeat(2),
          pct(showdownRates('8s5h3d',hero,[villain])[0])])
      ),'拿 66 對 44，現在領先，攤牌權益有 90%。對上 55 就只有 13.74%。這裡算的是四組指定底牌的勝率與平分，不含後續下注。','call','%',1)},
      {title:'知道 66 可以贏哪些牌，怎麼找平跟的分界？',paragraphs:[
        'A5s、44、55 在剩 152 人的 CO 都會開到 2bb。要替小對子估價，先數有多少手像 A5s、44 一樣能讓 66 在沒中三條時仍然領先。對方要是拿這些牌一路過牌，你拿 66 有機會免費贏到底。拿 22，光是 check back 就難贏得多。',
        '回到 BTN。這一桌 44 和 55 只差一級，平跟率卻差了 60% 以上。55 仍然有兩成多棄牌，跟注的 EV 比棄牌只高 0.00011 個獎金解單位，這種位置很容易受收斂誤差和對手習慣影響。'
      ],chart:chart('剩 152 人 · BTN 對 CO 平跟的小對子',()=>['22','33','44','55','66'].map(h=>[h,rate(buttonCO[4],'call',h)]),
        '兩盲愛擠壓時，先看 55 這種平跟剛好打平的牌。對手翻後又常拿一對打很多，才有理由提高對中三條以後能收多少的估計。','call')},
      {title:'同樣剩 152 人，補 1.5bb 還有一樣便宜嗎？',paragraphs:[
        '現在把你放回小盲，CO 開到 2bb，BTN 棄牌。換一張桌，CO 有 24bb，你有 36bb，大盲 34bb。你的碼量比兩位對手都多，但拿 22 的平跟率反而從 98% 降到 62% 左右。',
        '這次跟注相對蓋牌只多 0.00009 個獎金解單位，兩個選擇幾乎打平。先想想翻後還有多少籌碼能贏。若只有 CO 跟你打，原來兩家跟完各剩 28bb，換桌後你自己有 34bb，CO 卻只剩 22bb 能繼續打。',
        '再換一桌。CO 有 40bb，你只有 10bb，大盲 15bb。這次兩個人都能讓你出局。你補完剩 8bb，哪怕大盲棄牌，你中了暗三條、CO 願意跟到底，最多也只能再從他手上贏 8bb。'
      ],chart:chart('剩 15.2% · 固定 CO 開 2bb，三桌 SB 拿 22 的平跟率',()=>[blindCO[4],'ai30-SB',sbShort[3]].map(id=>[
        '小盲 '+nodes[id].depth+'bb',rate(id,'call','22')
      ]),'最短那桌，單挑中牌後最多淨贏眼前 4.5bb 加後手 8bb。離前面粗估的 11.26bb 沒多遠，還得從對手那裡贏到幾乎全部後手。', 'call','%',2)},
      {title:'10bb 的 22 不跟，改推就好嗎？',paragraphs:[
        '固定最後那張桌，CO 40bb、小盲 10bb、大盲 15bb。只把賽程往前移，剩 250 人拿 22 全部直接推，剩 180 人還推將近 99%。原本跟進去不好拿價值，推了卻有機會直接拿走 4.5bb。',
        '到剩 160 人，先看清楚可以加到哪裡。全下 10bb 只剩 14.84%，另外有 10.52% 加到 9.9bb，留 0.1bb。兩個選項投入的籌碼很接近，都拿來算，也才大約四分之一。',
        '剩 152 人只剩加到 4bb 和直接推兩種加注。22 直接全下的 EV 比棄牌少 0.02059 個獎金解單位，最後全部棄牌。跟不下去的理由和剛才一樣，但要不要推，還得算出局的代價。'
      ],chart:chart('10bb 小盲拿 22，有多少直接全下？',()=>sbShort.map((id,i)=>[stages[i+1],rate(id,'jam','22')]),
        '這裡只算真正全下。剩 160 人兩個大尺寸的 EV 都貼近蓋牌，細微差距可能受收斂影響。', 'jam','%',2)},
    ],
    rule:'小對子要算三筆帳，現在得補多少、後面誰可能加注逼你棄牌，以及沒中三條時，對方還有哪些牌會輸給你。',
    transfer:'剩 152 人，同樣拿 22 在小盲，這次改成 BTN 開 2bb。還是只補 1.5bb，還能照樣跟嗎？',
    resolution:'這次有 93.49% 棄牌。平跟一樣要補 1.5bb，身後也一樣只剩大盲，換的是開池方。小盲平跟相對蓋牌的 EV 變成負值，不能把對 CO 的解當成小盲對所有後位的通則。'
  },
  {
    id:'approach-even-late-nine-eight',title:'小盲兩邊都蓋約七成二，98s 怎麼從幾乎全部跟注變成幾乎全部棄牌？',
    focus:'98s',tags:['ICM','泡沫','全桌對稱碼量','30bb','SB','CO','BTN','98s','JTo'],
    approachStudy:'approach/equal/SB-CO/152/98s/call/160',
    pressurePreset:{track:'equal',remaining:152,hero:6,villain:4},
    nodeIds:[blindCO[4],blindCO[3],...blindCO.slice(0,3),...blindBTN,'i15-CO','i15-BTN',btnVsSix],
    focusByNode:{[btnVsSix]:'T8o'},
    holding:'9s8s',
    intro:'千人賽剩 152 人，八家都是 30bb，你在 SB 拿 9♠️8♠️。第一桌 CO 開 2bb，BTN 棄牌。第二桌 CO 棄牌，BTN 開 2bb。兩桌都只差 1.5bb 跟注，後面也都還有大盲。',
    question:'如果對 CO 願意跟，換成開得更寬的 BTN，有什麼理由反而棄牌？',
    feedback:'面對 CO，98s 平跟 99.99%。換成 BTN，卻蓋了 97.73%。而且對 BTN 的攤牌勝率真的比較高。要找出差別，得看看對手多開的牌，碰到你最常中的那一對時，誰的踢腳比較好。',
    sections:[
      {title:'兩份範圍看起來一樣寬，是怎麼湊出來的？',paragraphs:[
        '先看 Chip EV 和剩 25%。面對這兩個開池位置，小盲都能加到 6bb 或全下 30bb。BTN 開得寬，小盲對他卻比較少跟。剩 25% 時，對 CO 加到 6bb 約占一成二，對 BTN 多了 2% 以上，直接推也比較多。',
        '到剩 152 人，SB 對 CO 棄牌 71.79%，對 BTN 棄牌 71.84%。對 CO 有 18.10% 平跟，幾乎不推。對 BTN 則只有 10.93% 平跟，3.30% 直接推，其餘願意繼續的牌都加到 6bb。'
      ],chart:chart('小盲面對兩個後位開 2bb，整體平跟率',()=>[
        ...firstTwo(blindCO,'call',undefined,'對 CO'),...firstTwo(blindBTN,'call',undefined,'對 BTN')
      ],'前兩次的 3bet 尺寸相同。到剩 152 人，對 CO 可以加到 7bb，對 BTN 是 6bb。最後這一組同時換了對手和加注價格。','call')},
      {title:'從 CO 換成 BTN，少跟的牌都拿去加了嗎？',paragraphs:[
        '像 AQo，對 CO 約七成二平跟，對 BTN 卻有 98.14% 全下。這一手確實更積極。可是 98s 原本幾乎全部跟注，現在直接放棄。光這四組，就多棄掉約 3.91 組。',
        '再找一手反過來的。JTo 對 CO 超過九成棄牌，對 BTN 卻能跟約四分之一、加到 6bb 超過六成。不同花有十二組，光是 JTo 少棄掉的牌，就夠補上 98s 和 87s 兩手多棄牌的量。'
      ],chart:chart('剩 152 人 · 開池方換成 BTN，SB 棄牌增減的組數',switchedFolds,
        '正值表示多蓋，負值表示少蓋。把 169 類全部算進來，多蓋約 22.33 組，少蓋約 21.69 組。淨差不到一組，不代表能沿用原本的牌表。',null,' 組')},
      {title:'對更寬的範圍，98s 也確實多贏了一點',paragraphs:[
        '剩 152 人，CO 開 36.47%，BTN 開 48.92%。扣掉跟自己撞牌的組合，依各手實際開池的權重加總。假設只有我們兩家，一路發到河牌，98s 對 BTN 的勝率約多 1%。JTo 則多了 3% 以上。',
        '可是平跟之後還有籌碼，BB 也還能進場。翻牌 8、5、2，手上拿 98s 中頂對，願意出幾次錢？若對方也有 8，有多少手是我們壓得住的？'
      ],chart:chart('只扣自己的底牌，對完整開池範圍的單挑攤牌勝率',()=>againstLateOpeners(group=>pct(group.eq)),
        '這裡沒模擬盲位的後續選擇，也沒把前面各家的棄牌資訊算進去。多出來的一點攤牌勝率，未必補得回中途被迫棄牌或落後時多跟注幾次的損失。')},
      {title:'把對手多開的 T8o 放進兩種翻牌',paragraphs:[
        '剩 152 人，CO 不開 T8o，BTN 卻全開。你拿 98s，翻牌 8、5、2，對 T8o 踢腳落後。換你拿 JTo，翻牌 T、5、2，同一手 T8o 也中頂對，這次換你有機會向它拿價值。',
        '先替 98s 數對手的 A8、K8、Q8、J8、T8，同花和不同花都算。你拿走一張 8，每種剩十二組。BTN 五種全開，共六十組，約占扣牌後開池範圍的一成。CO 只有約二十七組，占 6% 左右。',
        '替 JTo 改數自己能壓住的 J9、J8、T9、T8。對 CO 約占 5.5%，對 BTN 增到 8.2%。這次開得越寬，越容易有差踢腳陪你中頂對。'
      ],chart:chart('開池方手上，能壓住 98s 的 8 或被 JTo 壓住的 J、T',()=>againstLateOpeners(({kept},hand)=>{
        const ranks=hand==='98s'?['A8','K8','Q8','J8','T8']:['J9','J8','T9','T8'];
        return round(kept.filter(x=>ranks.includes(x.name.slice(0,2))).reduce((sum,x)=>sum+x.w,0));
      }),'圖上是翻牌發出以前的組數，前兩列怕碰到，後兩列樂見。這只解釋一部分一對的處境，還沒算實際翻出這些牌面的機率。',null,' 組',2)},
      {title:'估錯一點，影響最大的是哪一手？',paragraphs:[
        '剩 152 人，98s 對 CO 平跟的 EV 比棄牌高 0.00286 個獎金解單位，對 BTN 卻少 0.00180。頻率幾乎走到兩個極端，兩邊的 EV 卻都靠近零。',
        '若實戰 BTN 雖然開得寬，翻後卻常常過牌，讓你免費看到轉牌和河牌，98s 有機會多實現一些勝率。反過來，大盲愛擠壓、開池方又會用三條街施壓，跟進去能收到的錢就得重新估。',
        '同樣面對 BTN，把 98s 往上換成 T9s。小盲約 64% 平跟、36% 加到 6bb，兩種打法都比棄牌多約 0.025 GTOW EV。即使很難分辨平跟和加注哪個比較賺，至少可以確定 T9s 值得繼續。'
      ],chart:chart('固定 CO 開 2bb，SB 的 98s 平跟率',()=>series(blindCO,'call','98s'),
        '剩 25% 和 18% 全部棄牌。就算只換時間，原本值得跟的一手也會進出防守範圍。兩個位置的差別，得連剩餘人數一起記。','call')},
      {title:'小盲把 JTo 加到 6bb，還找得到剛才那手 T8o 嗎？',paragraphs:[
        '剛才把 T8o 算進去，前提是 BTN 開完，你在小盲只補到 2bb。可是 JTo 對 BTN 還有 61.67% 加到 6bb。這條路線上的踢腳優勢，得重新數一次。',
        '先讓大盲棄牌。BTN 拿 T8o、T9o 面對 6bb 全部棄牌，換成 T8s 有 57.87% 跟，T9s 全部跟注。拿走你手裡那張 T，剩下三組 T8s，真能陪你看翻牌的只有約 1.74 組。原本另有九組不同花 T8，這次一組都不在。',
        '再看你怕碰到的 AJo。面對 6bb，BTN 拿 AJo 全部跟注。你把 T8o 打掉，能直接收池，但如果被跟，翻到一張 J 時，得回頭看留下了哪些更好的 J。這兩種收益不能一起算給同一次加注。'
      ],chart:chart('剩 152 人 · 小盲加到 6bb、大盲蓋，BTN 會跟幾成？',()=>['T8o','T8s','T9o','T9s','AJo'].map(h=>[
        h,rate(btnVsSix,'call',h)
      ]),'這五手在 BTN 都會開到 2bb。比較小盲平跟和 3bet 的價值時，各自放回能走到翻牌的對手。','call','%',2)},
    ],
    rule:'開池範圍變寬，先挑出多進來的幾手。想像你們同中一對的翻牌，分清楚是你多了一批會跟注的對手，還是對手多了一批好踢腳。',
    transfer:'同一桌再把 98s 換成 T9s。BTN 開池，小盲還是幾乎全部棄牌嗎？',
    resolution:'T9s 有 64.12% 平跟，35.88% 加到 6bb。平跟和加注都比蓋牌多約 0.025 個獎金解單位。兩個積極選項的排序可能受收斂誤差影響，但保留這手的理由清楚得多。'
  },
];
