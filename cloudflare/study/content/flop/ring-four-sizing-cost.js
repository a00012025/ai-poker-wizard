import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';
import {suitDecision} from '../../suit-decisions.js';
import {showdownRates} from '../../runout.js';
import {answers,shoveResult,fixedReply} from '../turn/turn-responses.js';
import {rate} from '../core/board-measures.js';
import {faces,round} from '../turn/seated-evidence.js';
import {blindFlop} from './ring-four-spot.js';
import {matchups,step} from './ring-single-study.js';

const five='f40-sb-bb-5h5d5c',red='f40-sb-bb-QhJh2d';
const quarter=five+'-vs-R8p75',push=five+'-vs-RAI',tiny=red+'-vs-R3p5',redPush=red+'-vs-RAI';
const flat=nodes[red].parent,raise=nodes[flat].parent;
const sum=(rows,measure)=>rows.reduce((s,r)=>s+measure(r),0);
const grouped=['AKs','A9o','A2o','AKo','A3o'];
const byPush=r=>r.p*r.freq[3];
const better=r=>Math.max(r.ev[1],r.ev[2])-r.ev[3];

// Use raw SB reach for the strategy table. Use the marginal across legal
// pairs when measuring the value of an actual deal. A missing action table
// is never a check, a fold, or a zero EV.
function plays(id){
  if(nodes[id].actions.map(a=>a.code).join('/')!=='X/R3.5/R8.75/RAI')throw Error('Unexpected sizes '+id);
  return jointDeal(id).find(p=>p.pos==='SB').rows.flatMap(({combo,key,p})=>{
    const row=suitDecision(id,combo);
    return row?[{key,p,...row}]:[];
  });
}

function pushes(measure){
  const rows=plays(red).filter(r=>r.freq[3]>0);
  return grouped.map(k=>[k,round(measure(rows.filter(r=>r.key===k)),4)]);
}

const bottom='Ad2s',nine='As9h',black='AsKs',queen='QsQc';
const rare=blindFlop('rare-shove',red,bottom,[raise,flat,redPush],{
  replyStudy:{id:redPush,combo:bottom},
  title:'盲戰 40bb，QJ2 上小盲偶爾會推，哪一手全下最賺？',
  tags:['A2o','A9o','AKs','低頻全下','EV'],focusByNode:{[raise]:'A2o',[flat]:'A9o'},
  intro:'40bb，你在小盲拿 A🔷2♠️。前面全棄，你開到 3.5bb，大盲加到 9bb，你再加到 17bb，他跟注。翻牌 Q❤️J❤️2🔷，底池 35bb，你拿底對，還有 23bb。小盲整體只有約 2.13% 全下。輪到這手底對，卻有約 37% 全下。',
  question:'假如今天只記一手適合推的牌，你會挑這一手，還是拿 A♠️K♠️ 的卡順？',
  feedback:'先記這手底對可以打 3.5bb。逐一比過會全下的 22 種花色組合，每一手都能找到 EV 更高的尺寸。要理解原解裡這約 2%，得先問兩件事。哪些牌真的常到這裡？改用別的尺寸會差多少？',
  transfer:'小盲拿 A♠️K♠️ 只推約 13%，拿 A🔷2♠️ 卻推約 37%。你還沒看到大盲的牌，只按小盲到達翻牌的組數來算，哪一手全下的組數較多？',
  resolution:'A♠️K♠️。翻前它有 0.836 組走到這裡，乘上 13.3% 約有 0.111 組全下。A🔷2♠️ 只帶來 0.018 組，乘上 36.7% 也只有約 0.0066 組全下。兩手的全下組數差了約 17 倍。',
  rule:'看到很少出現的全下，先把翻前留下的組數乘上這次的全下率，再逐手看換成其他尺寸會差多少 EV。不要把低頻混打當成每手都必須照做的比例。',
  sections:[
    step('底對比最大暗三條更常推',[
      '原解中，A🔷2♠️ 有約 53% 打 3.5bb、10% 打 8.75bb，剩下約 37% 全下。A♠️9❤️ 連一對都沒有也偶爾推。翻到最大暗三條的 Q♠️Q☘️，卻每次只打 3.5bb。',
      '先分清楚這兩個問題。剛才算的是拿到底對之後，你有多常全下。假如大盲看到你全下，回頭猜你最可能拿什麼，還要知道你翻前有多常用 A2o 再加到 17bb。'
    ],'翻牌 Q❤️J❤️2🔷，小盲手上已經有這兩張牌時的全下率',()=>faces([bottom,nine,black,queen],h=>rate(red,'RAI',h)),
    '每一列都只算拿到那兩張底牌的時候。拿最大暗三條不推，不代表小盲翻前沒有 QQ。','%','jam'),
    step('把翻前的組數乘回來',[
      '拿 A🔷2♠️ 走到這裡的機會很少。扣掉公共牌 2🔷，九種 A2o 每種只剩 0.018 組。把它們各自乘上全下率再相加，總共約 0.026 組。光 A♠️K♠️ 一手就有 0.111 組全下。',
      '把小盲會推的牌全部列出來，合計約 0.402 組，除以小盲到達翻牌的 18.896 組，就回到約 2.13%。只看這些全下的牌，AKs 和 A9o 加起來約占 85%。',
      '只比兩組具體的牌。A♠️K♠️ 約 13.3% 全下，A🔷2♠️ 約 36.7%。乘回翻前留下來的 0.836 組和 0.018 組，前者約 0.111 組全下，後者只有 0.0066 組。實際走到全下的 AK 反而約是 A2 的十七倍。'
    ],'小盲推 23bb 的牌裡，五種牌型各有幾組',()=>pushes(rows=>sum(rows,r=>r.reach*r.freq[3])),
    '這裡先照小盲自己的策略表計算。真的坐在大盲，還要扣掉你手裡兩張牌擋住的組合。',' 組','jam'),
    step('那批 A9o 全都有同一張 9',[
      '十二種不同花的 A9 裡，只有三種會全下。黑桃 A 和梅花 A 配紅心 9 都有約 17% 全下，方塊 A 配紅心 9 約 10%。如果大盲拿著 9❤️，這三種就全消失了。',
      '9❤️ 在這裡只給你後門同花。換成 A❤️9♠️，還有更大的後門同花，原解卻一次都不推。單看「多了一張紅心」還不能解釋你該不該推。'
    ],'小盲拿五種 A9o，全下率怎麼跟著紅心換',()=>faces([nine,'Ac9h','Ad9h','Ah9s','As9d'],h=>rate(red,'RAI',h)),
    '前三手都有 9❤️，後兩手分別把紅心換到 A 和拿掉紅心。','%','jam'),
    {...step('兩家都拿 A9，河牌 T❤️ 還會有人輸嗎？',[
      '假設你拿 A♠️9❤️，轉牌 K❤️。大盲若是 A☘️9🔷，剩下九張紅心都讓你獨贏，其他 35 張平分。河牌 T❤️ 時，他有 A 高順子，你用 9❤️ 做成 K 高同花順。',
      '他若拿 A❤️9🔷，八張紅心反而全都讓你輸，另外 36 張平分。再發一次 T❤️，你的牌沒變，他卻亮出皇家同花順。大盲拿 A9o 翻前約 35% 加到 9bb，之後全跟 17bb，兩種花色都可能出現。'
    ],'轉牌 K❤️，A♠️9❤️ 對兩種 A9 的河牌權益',()=>matchups('QhJh2dKh',[nine],'Ac9d','Ah9d'),
    '這裡假設兩家都看到河牌。若小盲在翻牌直接推，大盲拿 A☘️9🔷 每次都棄，拿 A❤️9🔷 約 2.6% 跟注。能把你比下去的皇家同花順，得先過這一關。'),
    riverStudy:{board:'QhJh2dKh',seats:['SB','BB'],hands:[[nine],['Ac9d','Ah9d']],initial:'Th'}},
    step('回到翻牌，給每手牌找一個替代尺寸',[
      'A🔷2♠️ 打 3.5bb 的 EV 約 11.65bb，推 23bb 約 11.44bb。A♠️9❤️ 也以打 3.5bb 比較好。上一節紅心 9 的後門同花雖然能幫你贏下原本平分的牌，仍不足以讓全下在這手牌上排第一。',
      '再看 A♠️K♠️、A🔷K♠️ 和 A♠️3❤️。這三手都能用 8.75bb 代替全下。把五種牌型裡會推的 22 種花色都算過，十種打 3.5bb 最好，十二種打 8.75bb 最好。沒有一種全下排第一。'
    ],'原本要推的這一次，改打較好的尺寸能多多少 EV',()=>faces([bottom,nine,black,'AdKs','As3h'],h=>
      round(better(suitDecision(red,h)),3)),
    '前兩手改打 3.5bb，後三手改打 8.75bb。只改你這次下注的選擇，大盲對每個尺寸的回應維持原解。','bb'),
    step('這 22 種都換掉，值得花多少時間練？',[
      '若你真的要推，改打剛才挑出的尺寸，平均約多 0.095bb。A2o 單次差得最多，卻很少能走到這裡。這次讓兩家都拿牌，扣掉不可能同時出現的組合，這批全下只占走到這張翻牌的對局約 1.96%。',
      '把兩個數字相乘，攤到每次走到這張翻牌，差距只剩約 0.0019bb。若你反而把 Q♠️Q☘️ 記成拿到強牌就推，光是碰到那一次便少約 1.15bb。',
      '低頻動作可能還有收斂誤差。你若從此不推，大盲又知道了，他也會改變跟注和加注的牌。這個估算能幫你排練習順序，無法保證對手調整後，你還能多賺這個數字。'
    ],'先固定大盲回應，小盲每次準備全下時改打較好尺寸的平均 EV 差',()=>pushes(rows=>
      sum(rows,r=>byPush(r)*better(r))/sum(rows,byPush)),
    '每一列只算這種牌真的推的時候。先按每手牌能配到多少合法的大盲手牌加權，再乘上這手的全下率。這和只看小盲策略表的 2.13% 用了不同分母。','bb'),
    step('拿底對推了，11.44bb 從哪裡來？',[
      '亮出你的 A🔷2♠️，大盲約 36.52% 會棄牌。這些時候你直接拿到 35bb，平均下來約貢獻 12.78bb。大盲跟注時，你只拿回約 25.79% 的 81bb，扣掉自己放進去的 23bb，平均每次被跟會少約 2.11bb。',
      '再乘上約 63.48% 的跟注率，被跟這一項是負 1.34bb。兩項合起來，正好就是前面看到的 11.44bb。這手底對全下主要靠對方棄牌。',
      '換成 A♠️K♠️，對方棄牌的機會略少，你被跟卻還有約 37.4% 權益。這次被跟也能帶來正的 EV。即使同樣都能改打其他尺寸，兩手推 23bb 的收入來源很不一樣。'
    ],'小盲推 23bb，棄牌與跟注分別貢獻多少 EV',()=>[bottom,nine,black].flatMap(h=>{
      const {won,showdown}=shoveResult(redPush,h);
      return [[boardText(h)+' 大盲棄牌',round(won)],[boardText(h)+' 大盲跟注',round(showdown)]];
    }),
    '每一列已經乘上大盲採取這個動作的比例。兩列相加是小盲全下的 EV，起點是翻牌輪到小盲時。','bb'),
  ],
});

const boards=[five,red],label=id=>id===five?'555':'QJ2';
const choices=['3.5bb','8.75bb','全下'];
const hands=['KsQd',queen,'As3h'];
const preferred=id=>id===five?2:1;
const mixed=r=>r.freq.reduce((s,f,i)=>s+f*r.ev[i],0);
const loss=(r,i)=>Math.max(...r.ev)-r.ev[i];
const mean=(rows,measure)=>sum(rows,r=>r.p*measure(r))/sum(rows,r=>r.p);

function oneSize(measure,places=4){
  return boards.flatMap(id=>{
    const rows=plays(id);
    return choices.map((size,i)=>[label(id)+' '+size,round(mean(rows,r=>measure(r,i+1)),places)]);
  });
}

const simple=blindFlop('one-size',five,hands[0],[red,raise,flat,quarter,push,tiny],{
  replyStudy:{id:quarter,combo:hands[0]},
  title:'盲戰 40bb，如果每張翻牌只練一個尺寸，555 和 QJ2 各留哪一個？',
  tags:['下注尺寸','KQo','A3o','EV'],focusByNode:{[raise]:'KQo',[flat]:'TT'},
  intro:'40bb，你在小盲拿 K♠️Q🔷，開到 3.5bb。大盲加到 9bb，你再加到 17bb，他跟注。翻牌 5❤️5🔷5☘️，底池 35bb，兩家各剩 23bb。現在輪流試打 555 和 Q❤️J❤️2🔷。每張只能保留一個下注尺寸，換底牌也不能換尺寸。',
  question:'555 上小盲最常全下，QJ2 上最常打 3.5bb。直接保留各自最常用的尺寸，損失就會最小嗎？',
  feedback:'先練 555 打 8.75bb，QJ2 打 3.5bb。在 555，小盲雖然只有約三成半打四分之一池，卻有一些 KQ 用這個尺寸比推 23bb 多賺近 0.2bb。這是一個把大盲回應固定的練習。對手知道你只用一個尺寸後，結果可能改變。',
  transfer:'假如你願意為 QJ2 多記一個例外，會挑每次都打 3.5bb 的 Q♠️Q☘️、約六成打 8.75bb 的 A♠️K♠️，還是 A♠️3❤️？',
  resolution:'先挑 A♠️3❤️。QQ 本來就打小注。A♠️K♠️ 打 8.75bb 雖然常見，比打 3.5bb 卻只高約 0.016bb。A♠️3❤️ 打 8.75bb 比小注高約 0.23bb。若你在練整體策略，也要記得這手 A3o 很少到達翻牌。',
  rule:'把同一個尺寸套到每手牌，分別看平均少多少 EV、損失最大的牌是哪幾手。只保留最常用的尺寸，有時會讓少數手牌吃很大的虧。',
  sections:[
    step('先用 K♠️Q🔷 試兩個尺寸',[
      '555 上，你只有桌上的三條和兩張大踢腳。大盲的 AA、TT 和 A9 都領先你。原解約 68% 打 8.75bb，其餘全下。若你把 8.75bb 改成 3.5bb，這一手就少約 0.92bb。',
      'QJ2 上，同一手牌成了頂對。TT 和 A9 都落後你，原解每次只打 3.5bb。再換 QQ，前後兩張翻牌偏好的尺寸一樣跟著換。換成 A♠️3❤️，打法卻沒有跟著變，兩張都打 8.75bb 比較好。'
    ],'同一手牌打 8.75bb，和打 3.5bb 差多少 EV',()=>hands.flatMap(h=>boards.map(id=>{
      const {ev}=suitDecision(id,h);
      return [label(id)+' '+boardText(h),round(ev[2]-ev[1],4)];
    })),
    '正數代表四分之一池較好，負數代表一成池較好。這張圖只比兩個尺寸，還沒把全下算進來。','bb'),
    step('原本會混打，改成固定打一種，差多少？',[
      '仍然拿 K♠️Q🔷。555 打 8.75bb 的 EV 約 7.52bb，全下約 7.33bb。照原來 67.9% 和 32.1% 的比例加權，平均約 7.46bb。整手牌改打 8.75bb，就比這個平均多約 0.062bb。',
      '現在試著把 555 全部打 8.75bb，QJ2 全部打 3.5bb。圖裡的 Q♠️Q☘️ 在 555 會少約 0.004bb，在 QJ2 沒有差。A♠️3❤️ 在 QJ2 卻少了超過 0.2bb。'
    ],'555 固定打 8.75bb，QJ2 固定打 3.5bb，和各手原本混打的 EV 差',()=>boards.flatMap(id=>
      hands.map(h=>{
        const r=suitDecision(id,h);
        return [label(id)+' '+boardText(h),round(r.ev[preferred(id)]-mixed(r),4)];
      })),
    '只換小盲這一注，沿用大盲面對各尺寸的原本打法和雙方之後的決定。正數代表改完比較高。','bb'),
    step('把能逐手驗算的牌全放回來',[
      '翻牌 555 能比較 164 種花色組合，QJ2 能比較 154 種。各有少數 KJs 缺逐手 EV，先放在一旁。小盲每手牌按翻前留下的組數，再乘上大盲所有不撞牌的組數。這樣比只列手牌名稱更接近你實際遇到的次數。',
      '555 若只打 8.75bb，平均比原來混打高約 0.0031bb。若只全下，平均低約 0.0055bb。這麼小的差距還可能有收斂誤差。更值得記的是只打 3.5bb，平均會低約 0.11bb。',
      'QJ2 只打 3.5bb，平均低約 0.0009bb。改成全部打 8.75bb 就低約 0.15bb，全部推則低約 0.37bb。拿到 QJ2，你更有理由先把小注練熟。'
    ],'每手都用同一個尺寸，和原策略相比的平均 EV 差',()=>oneSize((r,i)=>r.ev[i]-mixed(r)),
    '每張翻牌單獨算。有些牌改用固定尺寸賺得更多，另一些會少賺，圖裡顯示的是兩者相抵的結果。這些數字只適用於能比較三種下注的牌。','bb'),
    step('兩手牌分開算，哪一手真的少賺了？',[
      '再換一個比較基準。每手都挑 EV 最高的動作，然後計算只用一個尺寸會少多少。拿 555 的 K♠️Q🔷 來說，打 8.75bb 本來就最高，這次沒有損失。全下則少約 0.19bb。',
      '逐手相加，555 只留 8.75bb，平均離最高值約 0.0048bb。全下雖然是最常用的動作，差距卻到約 0.0134bb。到了 QJ2，最接近的是 3.5bb，平均只差約 0.0063bb。'
    ],'小盲只用一個尺寸，比每手各自最高的 EV 平均低多少',()=>oneSize(loss),
    '這次每一手的差距都至少是零，圖裡越短越好。最高值也是沿用原解的回應，無法預測大盲發現你改了策略之後會怎麼打。','bb'),
    step('哪些手牌會被犧牲掉？',[
      '先任選 0.1bb 當練習的分界，找出選錯尺寸會少賺超過 0.1bb 的牌。555 固定打 8.75bb，能逐手比較的牌裡沒有一手超過這條線。若改成每手全下，約 4% 會超過，包含剛才的 K♠️Q🔷。',
      '換到 QJ2，全下會讓將近三分之二的牌跨過這條線，3.5bb 則只剩約 0.34%。這些例外很容易認，三手都拿著同一張 3❤️。',
      'QJ2 上有個值得先練的例外。A♠️K♠️ 約六成打 8.75bb，比打 3.5bb 卻只多約 0.016bb。換成 A♠️3❤️，打 8.75bb 能多約 0.23bb。單次選錯尺寸，後者的代價更大，安排整體練習時間還要記得 A3o 很少走到這裡。'
    ],'只用這個尺寸，離各自最高 EV 超過 0.1bb 的牌占多少',()=>oneSize((r,i)=>loss(r,i)>.1?100:0,2),
    '百分比按合法配對加權。0.1bb 是這次自主練習挑的分界，你也可以從前兩張圖直接比較 EV。'),
    step('如果只替那三種 A3o 開個例外',[
      'QJ2 上，A♠️3❤️ 和 A☘️3❤️ 打 8.75bb 比打小注高約 0.23bb，A🔷3❤️ 則高約 0.225bb。三手都特別記下來，拿到它們就改打 8.75bb，其他牌還是打小注。',
      '把整個範圍放回去，平均差距從約 0.0063bb 降到 0.0056bb。你若剛好在複盤這手 A3o，值得記下來。如果還常常拿 QQ 直接全下，先改後者更有用。'
    ],'QJ2 只打小注，和多保留三手打 8.75bb，各離逐手最高 EV 多遠',()=>{
      const rows=plays(red);
      return [['全部打 3.5bb',round(mean(rows,r=>loss(r,1)),4)],
        ['A 配 3❤️ 打 8.75bb',round(mean(rows,r=>loss(r,r.combo.endsWith('3h')?2:1)),4)]];
    },'三手例外翻前到達的組數合計只有 0.066 組。圖裡分母包含其他能逐手驗算的牌。','bb'),
    step('還沒算進去的 KJs，最多能改變多少？',[
      '每種 KJs 只有 0.004 組走到這裡。555 有四種，QJ2 扣掉 J❤️ 後有三種。配上對手不撞牌的組合，分別占約 0.087% 和 0.070%。沒有這幾手的逐手 EV，就不能斷言 555 每一手打 8.75bb 都只差一點。',
      '兩家全下，最後底池是 81bb。把一個選擇從輸掉剩下的 23bb 一路換到贏得底池 35bb 加對手的 23bb，兩端最多差 81bb。就算每手漏算的 KJs 都遇到這個極端，乘上剛才的占比，影響也最多約 0.071bb 和 0.057bb。',
      '這個上限足以改變 555 打四分之一池和全下的先後，卻不足以把一成池推到前面。你可以先練四分之一池。若對手知道你只打一種尺寸，想進一步判斷他怎麼反制，就得在限制尺寸後重新求解。'
    ],'缺少逐手 EV 的 KJs，對兩個選擇之間的平均差距最多能貢獻多少',()=>boards.map(id=>
      [label(id),round(81*(1-sum(plays(id),r=>r.p)),4)]),
    '這裡算的是尚未計入的部分。要把前幾張圖的平均差距放回完整範圍，還要先乘回有逐手 EV 的比例。','bb'),
    step('回到你手裡的 K♠️Q🔷，兩張翻牌各想換到什麼？',[
      '在 555，你打 8.75bb，大盲約 36.79% 棄牌。如果能免費看到攤牌，這批牌原本平均能分走約 48.80% 底池。把兩個比例相乘，再乘上原本的 35bb，光是讓這些牌放棄攤牌，就多拿約 6.28bb。',
      '你若推 23bb，這一項只增加到約 6.36bb。比四分之一池多冒 14.25bb 的風險，光看大盲的棄牌，額外拿回的很少。大盲也不見得只跟，面對 8.75bb 時他有約 59% 直接推回來。',
      '換成 QJ2 打 3.5bb，這一項只有約 0.37bb。你已經是頂對，面對大盲願意跟小注的牌還有約 66% 權益。他用來跟注的牌裡有約 3.56 組 TT、2.45 組 A9o。這些都是你打小注能向他拿價值的牌。回到 555，同一手 A9o 卻比你大。'
    ],'小盲拿 K♠️Q🔷，讓大盲棄牌多拿了多少原底池',()=>[quarter,push,tiny].map(id=>{
      const {fold}=fixedReply(id,hands[0]);
      const before=nodes[nodes[id].parent].pot;
      return [label(nodes[id].parent)+' 打 '+(nodes[id].pot-before)+'bb',round(before*fold.share*(1-fold.equity))];
    }),
    '只算大盲棄牌，相對於雙方免費看到河牌，小盲多拿回多少。這個數字不能當作整筆下注的 EV。','bb'),
    step('打掉一手 A9，和打掉一手 K6，哪個更有用？',[
      '回到 5❤️5🔷5☘️。你拿 K♠️Q🔷 打 8.75bb，大盲棄掉約 9.904 組牌。其中 A9o、A4o 和 A6o 合計約 4.814 組，占棄牌的 48.60%。雙方都用桌上的三條 5，這些牌靠 A 踢腳已經贏你。剩下約 5.090 組都落後，像 K6o 得靠轉牌來 6 才能先用葫蘆反超你。',
      '如果讓雙方免費看到河牌，拿 A 踢腳的這批牌能分到約 74.68% 底池。它們占大盲全部 26.922 組的約 17.88%。拿 35bb 乘上這兩個比例，讓他放棄目前領先的牌，平均就能多拿約 4.67bb。',
      '另一批牌雖然稍多，原本卻只能分到約 24.32%。讓他放棄追上來的機會，平均多拿約 1.61bb。加起來就是前一張圖的 6.28bb，當中將近四分之三來自讓更好的牌棄掉。'
    ],'555 上小盲拿 K♠️Q🔷 打 8.75bb，兩批棄牌各讓你多拿多少原底池',()=>{
      const hero=hands[0],rows=answers(quarter,hero),total=sum(rows,r=>r.reach);
      const fold=nodes[quarter].actions.findIndex(a=>a.code==='F');
      const folded=rows.filter(r=>r.freq[fold]>0);
      const rates=showdownRates(nodes[five].board,hero,folded.map(r=>r.combo));
      // On 555 the only folds ahead of KQ are A9o, A4o and A6o.
      const deals=folded.map((r,i)=>({
        ace:r.combo.includes('A'),pot:nodes[five].pot*r.reach*r.freq[fold]/total,share:rates[i],
      }));
      return [true,false].flatMap(ace=>{
        const part=deals.filter(r=>r.ace===ace),who=ace?'大盲領先':'大盲落後';
        const won=sum(part,r=>r.pot),check=sum(part,r=>r.pot*r.share);
        return [[who+'，他棄牌',round(won,3)],[who+'，看攤牌',round(check,3)],[who+'，多拿',round(won-check,3)]];
      });
    },'每三列都從小盲看。第一列是大盲棄牌讓你拿到的原底池，第二列是免費攤牌原本能分到的部分，兩者相減是第三列。每列都已乘上這批牌占大盲全部手牌的比例。','bb'),
  ],
});

export const sizeCosts=[rare,simple];
