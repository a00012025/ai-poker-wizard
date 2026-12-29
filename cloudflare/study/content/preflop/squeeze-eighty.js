import nodes from '../../data.js';
import {squeezeOpening} from '../../coverage.js';
import {gap,handEV} from '../../frequency.js';
import {available,classes,ranks} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const early=['','-F','-F-F','-F-F-F'].map(tail=>'br-d80-UTG-UTG+1-2-C'+tail);
const firstCall='d80-UTG-UTG+1-2';
const earlyButton=[50,60,80].map(d=>'br-d'+d+'-UTG-UTG+1-2-C-F-F-F');
const later=['','-F','-F-F'].map(tail=>'br-d80-HJ-CO-2-C'+tail);
const laterBlind=[50,60,80].map(d=>'br-d'+d+'-HJ-CO-2-C-F-F');
const nines=['K9s','Q9s','J9s','T9s','98s'];
const earlyBlind=[50,60,80].map(d=>'br-d'+d+'-LJ-HJ-2-C-F-F-F');
const callers=['HJ','CO','BTN'];
const overcalls=['HJ-2-C-F-F-F','CO-2-C-F-F','BTN-2-C-F'].map(tail=>'br-d80-LJ-'+tail);
const highAces=classes.filter(h=>h[0]==='A'&&'KQJT9876'.includes(h[1]));
const premium=['AA','KK','QQ','AKs','AKo'];
const last='br-d80-CO-BTN-2-C-F',closed='sq50-CO-BTN-BB-jam-F';
const closeHands=['AQo','AJs','KQs','99'];
const closePrice=77.7,closedPot=163.8;
const raised=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const value=(id,h)=>handEV(id,h,raised(id));
const equity=(id,h,code)=>opposition(nodes[id],h).find(row=>row.code===code);
const bySeat=(ids,read,h)=>ids.map(id=>[(h?h+' ':'')+nodes[id].actor,read(id)]);
const byDepth=(ids,read,h)=>ids.map(id=>[(h?h+' ':'')+nodes[id].depth+'bb',read(id)]);

// Count ordered flops by rank, discounting occupied suits, then remove
// order. The straight must use both hole cards and be incomplete on the flop.
function twoRanks(h){
  const runs=Array.from({length:10},(_,i)=>(ranks+'A').slice(i,i+5))
    .filter(s=>s.includes(h[0])&&s.includes(h[1]))
    .map(s=>[...s].filter(r=>!h.includes(r)));
  const copies=rank=>4-Number(h.includes(rank));
  let count=0;
  for(const a of ranks)for(const b of ranks)for(const c of ranks){
    const flop=a+b+c;
    const missing=runs.map(s=>s.filter(r=>!flop.includes(r)));
    if(missing.some(row=>row.length===0))continue;
    const ends=new Set(missing.filter(row=>row.length===1).map(row=>row[0]));
    if(ends.size<2)continue;
    count+=copies(a)*(copies(b)-Number(b===a))*(copies(c)-Number(c===a)-Number(c===b));
  }
  return count/6;
}

function movedFlats(){
  const [,a,b]=earlyBlind;
  const change=(code,hands)=>combinations(b,code,hands)-combinations(a,code,hands);
  const fold=type=>round(change('F',classes.filter(h=>(h[2]??'pair')===type)));
  const raises=id=>combinations(id,raised(id))+combinations(id,'RAI');
  return [['同花多棄牌',fold('s')],['不同花多棄牌',fold('o')],['口袋對多棄牌',fold('pair')],['加注增加',round(raises(b)-raises(a))]];
}

function shoveCounts(){
  const counts=[0,0,0,0];
  for(const n of Object.values(nodes)){
    if(n.depth!==80||!squeezeOpening(n))continue;
    const rate=n.actions.find(a=>a.jam).freq;
    counts[rate===0?0:rate<.001?1:rate<.005?2:3]++;
  }
  if(counts.reduce((s,x)=>s+x)!==56)throw Error('Incomplete 80bb squeeze sample');
  return ['沒有全下','有推，未滿 0.1%','0.1% 到未滿 0.5%','至少 0.5%'].map((label,i)=>[label,counts[i]]);
}

// AKo has twice as many raw combinations as TT. Keep the total shove
// weight fixed before the button's two cards are known, then condition again.
function changedMix(){
  return ['KQs','99'].flatMap(h=>{
    const {kept,weight,won}=equity(last,h,'RAI');
    const oneAK=kept.find(row=>row.name==='AKo').eq;
    const oneTT=kept.find(row=>row.name==='TT').eq;
    return [[-.10,'多 TT'],[0,'原分配'],[.10,'多 AKo']].map(([step,label])=>{
      const ak=step*available(h,'AKo'),tt=-2*step*available(h,'TT');
      const share=(won+ak*oneAK+tt*oneTT)/(weight+ak+tt);
      return [h+' '+label,round(share*closedPot-closePrice)];
    });
  });
}

export const squeezeEighty=[
  {
    id:'deep-squeeze-seats',title:'從 LJ 換到 BTN，只多擠壓 8.5 組，QJs 就占了幾組？',
    tags:['Chip EV','80bb','60bb','50bb','UTG','UTG+1','LJ','HJ','CO','BTN','擠壓','QJs','AJo'],
    focus:'QJs',nodeIds:[early[3],...early.slice(0,3),firstCall,'c80-UTG',...earlyButton.slice(0,2)],
    holding:'QsJs',
    intro:'全桌有效籌碼 80bb。UTG 開到 2.3bb，UTG+1 平跟，輪到 LJ。你看了一下手裡的 Q♠️J♠️，原解每一次都棄牌。現在把這兩張牌放到 BTN，還是前面那兩家入池，輪到你以前其他人都棄牌了。這次有八成會擠壓到 9.2bb。',
    question:'三個人先棄牌，BTN 到底比 LJ 多打了多少牌？',
    feedback:'先猜個大概。如果一手原本全部棄牌的牌，往後坐三格就幾乎每次都加注，BTN 的範圍應該寬了不少吧？攤開全部 1,326 組，兩邊只差 8.5 組。',
    sections:[
      {title:'把前面兩家固定，從 LJ 一個位置一個位置往後坐',paragraphs:[
        '先讓 LJ 決定，再假設 LJ 棄牌，輪到 HJ。接著連 HJ 也棄牌，輪到 CO。最後再讓 CO 棄牌，就換 BTN。四次桌上都是 7.1bb，也都能加到 9.2bb。',
        '這四桌有一個共同的限制。輪到第三家時，原解只給了棄牌、加到 9.2bb 和全下。四個位置都沒用全下，也都沒有平跟可以選。所以這裡能比較的是，誰願意花 9.2bb 進來。若實戰想只跟 2.3bb，這四份解沒有直接回答它值多少。',
        'LJ 有約 6.15% 會加，BTN 約 6.79%。兩個百分比看起來很接近。換算回組數，從約 81.47 組到 89.97 組，差不多是多了兩手完整的同花牌。'
      ],chart:chart('UTG 開、UTG+1 跟，各位置加到 9.2bb 的組數',()=>bySeat(early,id=>round(combinations(id,'R9.2'))),
        '一手同花牌有四組，口袋對有六組。圖裡先把每一手加注的比例乘上它有幾組，再把所有牌加起來。','raise',' 組')},
      {title:'第一手要找的就是 QJs',paragraphs:[
        '從 LJ 換到 HJ，QJs 的加注只從零變成 8%。往後一格坐到 CO，增加到 34.5%。到了 BTN，又多了四成五。',
        '把四組 QJs 乘上 80%，這一手就多了 3.2 組。剛才多出來的 8.5 組裡面，光 QJs 就占了將近四成。',
        '再看一眼沒變的牌。TT 到 AA 有三十組，AK 有十六組，AQs、AJs、KQs、KJs 各四組。不論坐在哪一格，這六十二組全部都加。先把它們放好，才知道自己要花時間分辨的是剩下哪一段。',
        '先想像你坐 LJ 擠壓。後面依序還有 HJ、CO、BTN 和兩個盲位，五個人都有可能再加回來。輪到 BTN 才擠壓，剩下兩個盲位，而且只要有翻牌，自己就能最後行動。'
      ],chart:chart('手裡固定 QJs，輪到自己有多常擠壓？',()=>bySeat(early,id=>rate(id,'R9.2','QJs')),
        '四個位置都能加到 9.2bb。HJ、CO、BTN 的加注和棄牌各差不到 0.004bb，細部比例可能受求解收斂或四捨五入影響。','raise')},
      {title:'少了三個人，後面有人拿到大牌的機會差多少？',paragraphs:[
        '暫時只看你手裡的 Q♠️J♠️，先不管前面兩家拿什麼才入池。剩下五十張牌，任選兩張共有 1,225 組。其中 AA 和 KK 各六組，QQ 少了一張 Q，剩三組，再加上十六組 AK。任一位還沒看牌的玩家，拿到這 31 組的機率約 2.53%。',
        '假設這樣發一百次。你坐 LJ，後面五個人總共看五百手牌，平均會有約 12.65 手是 QQ 以上或 AK。BTN 後面只剩兩個人看兩百手，平均就剩 5.06 手。',
        '少了七手多，對本來就只能勉強加注的牌很有幫助。不過同一次發牌可能有兩個人一起拿到，拿到也不一定會再加。這裡數的是有幾手強牌會在後面出現，還不能說少被 4bet 七次。'
      ],chart:chart('先只扣 QJs，每發一百次，後面平均有幾手 QQ 以上和 AK？',()=>bySeat(early,id=>{
        const n=nodes[id],left=n.positions.length-n.positions.indexOf(n.actor)-1;
        return round(100*left*premium.reduce((sum,h)=>sum+available('QJs',h),0)/1225,2);
      }),'把後面每一家的期望次數相加，不需要假設彼此拿牌獨立。實戰已經看見前兩家入池，這個簡化試算還沒扣掉他們比較可能拿走的牌。',null,' 手')},
      {title:'剩下的五組，會不會是再補一手 JTs？',paragraphs:[
        '如果是因為有位置，拿同花連張比較容易看到轉牌和河牌，那比 QJs 小一級的 JTs 好像也能一起進來。結果 JTs 走到 BTN，擠壓還是比棄牌少 0.194bb，一組都沒加。',
        '真正加進來的有 KTs、AQo 和 99。KTs 從 43% 增到 85.5%，多了 1.7 組。AQo 只從 75.5% 到 88%，也有 1.5 組。99 多加了四分之一，剛好也是 1.5 組。',
        'KQo 反而少了 0.24 組。加注比例只變了 2%，乘上十二組就看得出差異。把各手牌增加和減少的組數都算進來，才得到最後的 8.5 組。'
      ],chart:chart('BTN 和 LJ 相比，這五手各多加幾組？',()=>['QJs','KTs','AQo','99','KQo'].map(h=>[h,
        round(combinations(early[3],'R9.2',[h])-combinations(early[0],'R9.2',[h]))]),
        '兩手牌都多加 1.5 組，AQo 只要多用八分之一，99 卻要多用四分之一。','raise',' 組')},
      {title:'那手上有 A，能多擋掉多少強牌？',paragraphs:[
        '先挑出 QQ 以上和 AK，UTG 這些牌全部都開。你拿 QJs，擋掉三組 QQ，還有 31 組。拿 AJo，擋掉三組 AA 和四組 AK，剩 27 組。算到這裡，AJo 確實比較容易避開這些牌。',
        '再算 UTG+1。AA 和 AKs 已經全拿去加注，KK 只留 32% 平跟，QQ 留了 66.5%，AKo 留了 71%。這次拿 A 主要擋到 AKo，拿 Q 則擋到 QQ。',
        '各自扣完，對著你的 QJs 還有 12.435 組，換成 AJo 則是 12.3 組。同一張 A 對開池方有影響，到了跟注方手裡，和擋掉一張 Q 的效果就接近多了。'
      ],chart:chart('手上拿哪一副，前面兩家各自還有幾組 QQ 以上和 AK？',()=>[
        ...['QJs','AJo','99'].map(h=>[h+' 對 UTG',round(combinations('c80-UTG','R2.3',premium,h))]),
        ...['QJs','AJo','99'].map(h=>[h+' 對 UTG+1',round(combinations(firstCall,'C',premium,h))])
      ],'先算開池和平跟各自留下多少組。沒有假設這些牌全部都會 4bet，也不能把兩列相加當成被反擊的機率。',null,' 組')},
      {title:'把平跟的牌全部攤開，AJo 還是領先',paragraphs:[
        '再換一個評估方式。只把 UTG+1 原本願意跟 2.3bb 的牌拿出來，和你發完五張公共牌。每一手照還能拿到的組數加權，平分底池算一半。',
        'AJo 大概能拿回 47.35%，QJs 卻只有 44.41%。拿著 AJo 多擋了一些開池方的大牌，對跟注方整段範圍的單挑權益也比較好。那為什麼還是輪不到它加注？'
      ],chart:chart('只對 UTG+1 原本的平跟範圍，單挑攤牌權益估計',()=>['QJs','AJo','AJs'].map(h=>
        [h,round(100*equity(firstCall,h,'C').eq,2)]),
        '先把 UTG 放在一旁，這裡也沒讓 UTG+1 看到 9.2bb 後重新選牌。下一步就把這兩件事放回去。')},
      {title:'加完 9.2bb，能走到翻牌的是誰？',paragraphs:[
        '假設兩個盲位都棄牌，UTG 跟，UTG+1 棄牌。原本想和他單挑的那一批牌已經棄牌。現在碰到 UTG 的 AQ 或 AK，翻牌來 A，自己拿 AJo 反而很容易用頂對再跟注一筆。',
        '再發一張 T♠️8♠️2🔷。Q♠️J♠️ 除了黑桃能成花，任何一張 9 也能成順。這一次如果對手拿 A high 繼續打，自己就有機會跟著看下一張，甚至可以再加一次。',
        '最直接的比較是把 A♠️J🔷 換成 A♠️J♠️。兩副都擋住一樣多的 AA 和 AK，到了 BTN，前者加注比棄牌少 0.243bb，後者多 0.292bb。這半個大盲的差距會把各家回應和後面所有牌面算進去。'
      ],chart:chart('A 和 J 都不換，只換花色，加到 9.2bb 比棄牌多賺多少？',()=>['AJo','AJs'].flatMap(h=>
        bySeat(early,id=>gap(id,h,'R9.2','F'),h)),
        '前兩手例子只是在想像對手留下來的方式。這張圖用每個位置自己的原解 EV，不用剛才假設的底牌代替回應範圍。','raise','bb')},
      {title:'如果改回 60bb，QJs 還在這條線上嗎？',paragraphs:[
        '固定最後的 BTN。50bb 加到 8.1bb，QJs 只比棄牌多 0.003bb。60bb 加到 8.2bb，這個優勢變成 0.117bb。等到 80bb 要加到 9.2bb，又只多了 0.003bb。',
        '99 走的方向卻不同。從 50bb 到 80bb，99 分別加到 8.1bb、8.2bb 和 9.2bb。碼量越深，加注比棄牌多賺的籌碼反而越少。要找能跨碼量通用的部分，先記住這兩手都要拿出來考慮，再依照這次能用的尺寸和前面兩家的範圍去調整。'
      ],chart:chart('BTN 擠壓，QJs 和 99 的非全下加注各比棄牌多多少？',()=>['QJs','99'].flatMap(h=>
        byDepth(earlyButton,id=>gap(id,h,raised(id),'F'),h)),
        '三桌 UTG 都開 2.3bb。跟進來的牌、能用的加注尺寸和剩餘籌碼一起變，無法把差額全歸給其中一項。','raise','bb')}
    ],
    transfer:'今天坐 BTN，想把 QJs 的八成加注簡化成每次都加，旁邊的 JTs 能跟著一起放進去嗎？',
    resolution:'80bb 的 QJs 兩個選項很接近。JTs 加到 9.2bb 卻少了將近 0.2bb，甚至比坐在 LJ 時的 QJs 還要差。',
    rule:'比較兩個位置，先把整段頻率換成多出的組數。再看哪些牌真的進來、相鄰的牌有沒有跟進，最後才拿每手牌的 EV 檢查能不能一起簡化。'
  },
  {
    id:'deep-squeeze-windows',title:'同樣是同花 9，為什麼大盲拿 J9s 常擠壓，Q9s 卻只跟？',
    tags:['Chip EV','80bb','60bb','50bb','HJ','CO','BTN','SB','BB','Q9s','J9s','擠壓','雙頭順','雙卡順'],
    focus:'J9s',nodeIds:[later[2],later[0],later[1],'d80-HJ-CO-2','c80-HJ',...laterBlind.slice(0,2)],
    replayFrom:later[0],holding:'Qh9h',focusByNode:{[later[0]]:'Q9s'},
    intro:'全桌有效籌碼 80bb。HJ 開到 2.3bb，CO 平跟，輪到你在 BTN 拿 Q❤️9❤️，原解有 56% 會加到 9.3bb。把 Q 換成 J，變成 56.5%。如果這兩手都算成一半跟、一半加，在這個位置其實差不了多少。',
    question:'現在前面還是 HJ 開、CO 跟，換你在大盲補最後 1.3bb。這兩手還可以一起打嗎？',
    feedback:'坐到大盲，Q9s 每次都跟，J9s 卻有 77% 加到 11.4bb。先把小盲也排進來，你會看到這兩手其實從更早就開始分開了。',
    sections:[
      {title:'到了盲位，哪一手先減少擠壓？',paragraphs:[
        '先看 Q9s。從 BTN 的 56% 擠壓，到小盲就已經完全不加。小盲有 93.5% 只跟，還有一點直接棄牌。到大盲，便宜了半個大盲，也沒有人可以再加，這次一組都不棄牌。',
        '再看 J9s。BTN 和小盲分別加 56.5% 和 57%，移到大盲又多加了兩成。這一手如果不加就跟，三個位置都沒有棄牌。',
        '但把所有牌加總起來，BTN、小盲、大盲做非 squeeze jam 的比例，分別是 9.87%、9.01%、9.27%。光看整段有多寬，很難猜到同花 9 裡面換了這幾組。'
      ],chart:chart('同樣兩家入池，各位置拿 Q9s 和 J9s 有多常做非全下 squeeze？',()=>['Q9s','J9s'].flatMap(h=>
        bySeat(later,id=>rate(id,raised(id),h),h)),
        'BTN 能加到 9.3bb，小盲到 11bb，大盲到 11.4bb。每一次都假設輪到你之前，除了 HJ 和 CO 以外的人都棄牌了。','raise')},
      {title:'換到大盲，多打進去的籌碼換到什麼？',paragraphs:[
        '假設擠壓以後，還沒講話的人都棄牌，HJ 跟，CO 也棄牌。從 BTN 加到 9.3bb，底池裡原有 7.1bb，自己放 9.3bb，HJ 再補 7bb。兩個人帶著 70.7bb 去打 23.4bb 的底池。',
        '換成大盲加到 11.4bb，自己已經放了 1bb，只多放 10.4bb。HJ 要補 9.1bb，跟完底池 26.6bb，兩家各剩 68.6bb。現在底池變大了，自己反而得在每一條街先行動。',
        '如果不擠壓呢？在 BTN 要花 2.3bb，還得等兩個盲位決定。大盲花 1.3bb，就可以確定看得到翻牌。比較擠壓划不划算，要連這個被放棄的選項一起換過去。'
      ],chart:chart('假設只有 HJ 跟擠壓，翻牌底池有多大？',()=>bySeat(later,id=>{
        const n=nodes[id],size=Number(raised(id).slice(1));
        const paid={BTN:0,SB:.5,BB:1}[n.actor];
        return round(n.pot+size-paid+size-squeezeOpening(n).price);
      }),'同一條假設下，翻牌剩餘籌碼除以底池，從 BTN 的約 3 倍，降到兩個盲位的約 2.6 倍。','raise','bb')},
      {title:'大盲拿 J9s，擠壓真的好很多嗎？',paragraphs:[
        '拿 J9s 算一次，跟注值 0.505bb，擠壓值 0.508bb。雖然四次有三次加，兩個選擇只差 0.003bb。小盲更接近，只有 0.001bb。這些差距可能落在求解收斂或四捨五入誤差裡。',
        'Q9s 則不同。大盲平跟有 0.468bb，加到 11.4bb 只剩 0.321bb。小盲從平跟換成擠壓，還會少更多。這兩手如果想用同一種簡化，全部拿去加注會先讓 Q9s 多投入籌碼。'
      ],chart:chart('擠壓比平跟多賺多少？',()=>['Q9s','J9s'].flatMap(h=>bySeat(later,id=>gap(id,h,raised(id),'C'),h)),
        '同一手牌都和自己在同個位置的平跟比。大盲的 Q9s 即使加注有賺，還是沒有理由放棄更好的平跟。','raise','bb')},
      {title:'先試一個最常用的解釋，誰擋住的強牌比較多？',paragraphs:[
        '只數 QQ 以上和 AK。HJ 全部開，拿 Q9s 擋掉三組 QQ，剩 31 組。拿 J9s 則是 34 組都在。如果想靠手上的牌讓對手比較難拿到大牌，Q9s 反而擋掉更多強牌。',
        '換到 CO，這一批牌大部分早就加到了 8bb。扣完 Q9s，原本平跟裡只剩約 1.41 組，J9s 是 1.62 組。多擋到的部分又更少了。'
      ],chart:chart('手裡都拿一張 9，HJ 開池和 CO 平跟各剩幾組 QQ 以上和 AK？',()=>[
        ...['K9s','Q9s','J9s'].map(h=>[h+' 對 HJ',round(combinations('c80-HJ','R2.3',premium,h))]),
        ...['K9s','Q9s','J9s'].map(h=>[h+' 對 CO',round(combinations('d80-HJ-CO-2','C',premium,h))])
      ],'改拿 K9s 能同時擋到 KK、AK，大盲也只加 9.5%。光靠這幾手牌的阻擋效應，還排不出擠壓順序。',null,' 組')},
      {title:'只看 CO 平跟的牌，J9s 的勝率比 Q9s 高嗎？',paragraphs:[
        '先假設不再下注，只和 CO 原本平跟的牌打到攤牌。Q9s 和 J9s 的勝率都在 43% 左右。如果大盲加注，CO 可以棄掉一部分牌。想知道他跟注後你還有多少勝率，得改用他願意再跟一次的範圍。',
        '現在假設你在大盲擠壓，只有 HJ 跟。翻牌發 T♠️8🔷2☘️。手裡是 Q❤️9❤️，下一張要成順只能等 J。把 Q 換成 J，轉牌來 7 或 Q 都能成順。'
      ],chart:chart('先只對 CO 原來平跟的牌，兩手單挑攤牌權益估計',()=>['Q9s','J9s'].map(h=>
        [h,round(100*equity('d80-HJ-CO-2',h,'C').eq,2)]),
        '把公共牌發到底，權益幾乎一樣。但翻牌還沒中對就遇到下注，兩手牌能不能繼續看下一張，可能很不一樣。')},
      {title:'有多少翻牌，拿兩張底牌一起聽順，可以等兩個點數？',paragraphs:[
        '先拿 Q9。手裡兩張都要用上，能做的順子只剩 8 到 Q，或 9 到 K。要兩邊都還能聽，翻牌得有 T 和 J，第三張又不能是 8 或 K，否則已經成順。',
        'T 和 J 各四張。第三張若和這兩張點數不同，扣掉所有 T、J、8、K，還有 34 張可選。四乘四再乘 34，有 544 種。另外兩張 T 搭一張 J 有 24 種，反過來也有 24 種。合計 592 種。',
        '換成 J9，除了 T、8 一起出現，也可以等到 T、Q 一起出現。還有一種很容易漏算。翻牌 K♠️T🔷7☘️，來 8 可以做 7 到 J，來 Q 可以做 9 到 K。中間各缺一張，這種叫雙卡順。光這個翻牌的花色就有 64 種。',
        '於是 J9 有兩份 592，再加上那 64 種，合計 1,248 種。只扣自己兩張底牌，所有翻牌有 19,600 種。剛才想像的一幕，從大約 3% 變成 6.37%。'
      ],chart:chart('19,600 種翻牌中，有幾種能用兩張底牌等至少兩個不同點數成順？',()=>nines.map(h=>[h,twoRanks(h)]),
        '排除翻牌已成順，只算轉牌一張能完成的順子。沒有扣對手的底牌，也沒有判定成順是否一定贏。',null,' 種',2)},
      {title:'多等一個點數，實戰差在哪裡？',paragraphs:[
        '大盲 squeeze，只有 HJ 跟注，底池 26.6bb。假設翻牌發 T♠️8🔷2☘️。你過牌，HJ 打 25% 底池，6.65bb。你跟完底池就有 39.9bb，所以得分回六分之一，跟注才打平。',
        '假設只買一張轉牌，成順就贏，沒成順就輸，兩邊都不用再放錢。只扣已知的五張牌，Q9s 有四張 J 可以等，J9s 有四張 7 和四張 Q。八張除以四十七，剛好比六分之一多一點。',
        '實戰還能中對、被更大的順子壓住，或者到了轉牌可能還得再跟注一次。這一張牌的算法不能直接決定要不要跟，但可以先看出，同樣還沒中對，哪一手更需要靠之後多贏一筆才划算。'
      ],chart:chart('面對 25% 底池，跟注要分回多少？只看下一張，成順的機會有多少？',()=>[
        ['跟注門檻',round(100*.25/1.5,2)],['Q9s 成順',round(100*4/47,2)],['J9s 成順',round(100*8/47,2)]
      ],'這次的下注是練習情境。只比較轉牌成順的機會，沒有把它當作翻後原解的勝率或行動頻率。')},
      {title:'照這個想法，98s 也應該常常加吧？',paragraphs:[
        'T9s 跟 98s 都有 1,904 種，只看剛才這一項，兩手完全打平。可是大盲拿 T9s 有 97.5% 加，98s 卻只加 32.5%。',
        '翻牌 T♠️7🔷2☘️，T9s 有頂對，98s 還在等 6 或 J。兩手就算聽順機會一樣，其他中對的牌面、擋住的高牌和本來平跟的價值都會變。大盲這兩手加注和平跟的 EV，分別只差 0.002bb 和 0bb。'
      ],chart:chart('回到 HJ 開、CO 跟，大盲實際加到 11.4bb 的頻率',()=>nines.map(h=>[h,rate(later[2],'R11.4',h)]),
        '聽順的算法幫你想像 J9s 比 Q9s 多了哪些可以繼續的翻牌。要把這些牌面換算成加注 EV，還得知道對手怎麼跟和翻後怎麼打。','raise')},
      {title:'最後把有效籌碼減少二十個大盲',paragraphs:[
        '60bb，兩手在大盲都更常平跟。這時 Q9s 並沒有完全放棄擠壓，J9s 也只加了約四分之一。再回到 50bb，兩手的加注頻率甚至反了過來。',
        '剛才數過的那些聽牌，從 50bb 到 80bb 一張都沒變。改變的是進翻牌前還要投入多少籌碼，還有看到翻牌以後，兩邊各剩多少籌碼可以下注。'
      ],chart:chart('同樣兩家先入池，大盲非 squeeze jam 的比例',()=>['Q9s','J9s'].flatMap(h=>
        byDepth(laterBlind,id=>rate(id,raised(id),h),h)),
        '三桌可加到 10.4bb、10.9bb 和 11.4bb。開池和平跟範圍也各有變化。50bb 兩手的非全下加注與平跟都在 0.003bb 以內。','raise')}
    ],
    transfer:'如果到實戰只記得 80bb 這一手有聽順的差別，遇到擠壓機會，哪個錯誤要先避免？',
    resolution:'先別把大盲的 Q9s 也跟著 J9s 常常加。Q9s 從跟改加約少 0.15bb。J9s 就算先簡化成平跟，原解顯示只差約 0.003bb。',
    rule:'先找兩手打到翻牌以後能做不同決定的地方，再找一手同樣能聽、卻用不同打法的牌，確認這個解釋適用到哪裡。'
  },
  {
    id:'deep-squeeze-weak-ace',title:'大盲少跟了 125 組，怎麼 A5o 先棄牌，65o 還留著？',
    tags:['Chip EV','50bb','60bb','80bb','LJ','HJ','CO','BTN','BB','A5o','65o','擠壓','平跟'],
    focus:'A5o',nodeIds:[earlyBlind[2],...earlyBlind.slice(0,2),...overcalls.slice(1),'c80-LJ','c60-LJ',
      'd50-LJ-HJ-2','d60-LJ-HJ-2','d80-LJ-HJ-2','d80-LJ-CO-2','d80-LJ-BTN-2'],
    intro:'8 人桌，LJ 開到 2.3bb，HJ 跟，後面一路棄牌到你在大盲。桌上 7.1bb，補 1.3bb 就可以看翻牌。全桌 60bb 的時候，大盲會拿 45% 的牌跟進去。改成 80bb，能跟的只剩 35.55%。',
    question:'同樣只要補 1.3bb，後面還多了 20bb 可以贏，怎麼反而少跟了快一成的手牌？',
    feedback:'先找那一百多組牌去了哪裡。手裡固定一張梅花 5，另一張分別配紅心 A 和紅心 6。哪一手有比較多勝率，和哪一手比較值得補 1.3bb，在這裡會得到不同的答案。',
    sections:[
      {title:'先把平跟的比例換成組數',paragraphs:[
        '如果把 50bb 也放進來，LJ 和 HJ 還是各投入 2.3bb，你還是最後一個決定的人。三桌跟完都會有 8.4bb，沒有其他人能再加一次。',
        '50bb 的大盲跟約 611 組，加深到 60bb，只少了十四組左右。接著換成 80bb，這次從約 597 組降到 471 組。兩桌相減，少了 125.288 組。',
        '如果你習慣先背一個大盲要防守多少的比例，這裡還得再算一步。原本平跟的牌，有沒有一部分改成擠壓了？'
      ],chart:chart('LJ 開、HJ 跟，大盲一共拿幾組跟到 2.3bb？',()=>byDepth(earlyBlind,id=>round(combinations(id,'C'))),
        '把每手的平跟率乘上原本有幾組。這裡比較的是決定輪到大盲時的範圍，沒有按場上發生次數加權。','call',' 組')},
      {title:'少跟的部分，最大的一批是不同花',paragraphs:[
        '把兩種加注放在一起看。60bb 加到 10.9bb 或推的牌，合計約 97.4 組。80bb 改成加到 11.5bb 或推，合計 103.544 組。只多了約六組。',
        '剩下約 119 組，就在棄牌裡面。不同花多棄牌了約 81 組，同花多棄牌約 39 組。口袋對多棄牌了幾組呢？一組都沒有。',
        '這裡有個很容易看錯的地方。四組同花牌全部從跟變成棄牌，攤開範圍圖很明顯。十二組不同花牌，只要少跟三分之一，影響就一樣大。'
      ],chart:chart('從 60bb 到 80bb，棄牌和加注各增加多少組？',movedFlats,
        '三種棄牌和加注的淨增加，合計剛好 125.288 組。個別手牌可能從加注換成跟注，這張圖沒有假設每一組只往一個方向移。',['fold','fold','fold','raise'],' 組')},
      {title:'同花小牌，先從一張 J 往下看',paragraphs:[
        '60bb 的 J5s、J4s、J3s、J2s 原本全部都跟。換成 80bb，J5s 還是幾乎每次都跟。J4s 的跟注頻率掉到四成，J3s 只剩一成多，J2s 則全部棄牌。',
        'J2s 的顏色從全部跟注換成全部棄牌，看起來變得最多。可是 60bb 原本只賺 0.02bb，80bb 跟注也只少 0.012bb。旁邊的 J3s、J4s 更接近零，混合比例還可能受到求解收斂和四捨五入的影響。',
        '所以實戰如果一時分不出 J3s 和 J4s 到底該跟幾成，先不用卡在這裡。真正要找的是，前面兩家留下的牌怎麼變了，讓整排在打平附近的牌往下掉。'
      ],chart:chart('80bb，大盲手上都是同花 J，跟到 2.3bb 的比例',()=>['J2s','J3s','J4s','J5s'].map(h=>[h,rate(earlyBlind[2],'C',h)]),
        '這四手在兩個深度都沒有拿去擠壓。剩下的部分可以直接讀成棄牌。','call')},
      {title:'兩家都進來，先拆開看各自留下什麼',paragraphs:[
        'LJ 在 60bb 開約 23.66%，到了 80bb 收到 22.84%。HJ 面對 LJ，平跟從 9.62% 降到 8.12%。換成實際組數，後面這一家的跟注從約 127 組縮到 108 組。',
        '再挑出 JJ 以上和 AK。HJ 的平跟雖然少了快二十組，這些強牌卻從 9.15 組增加到約 9.92 組。原本每一百組平跟裡面，這一段只占七組多，現在占到九組多。',
        '這是一個可以在牌桌上觀察的變化。遇到一個人很少平跟，先留意他少跟的是小對子，還是習慣把 AK 都拿去加注。兩個人都只跟一小段，讓你拿一對 A 願意打多大，差別可能就出在這裡。'
      ],chart:chart('HJ 平跟的牌裡，JJ 以上和 AK 加起來占多少？',()=>byDepth(earlyBlind,id=>{
        const call=nodes[id].parent;
        return round(100*combinations(call,'C',[...premium,'JJ'])/combinations(call,'C'),2);
      }),'每桌都用 HJ 自己的平跟總組數當分母。LJ 開池範圍、後手和可用的加注尺寸也一起變，這張圖只拆出其中一個差別。','call')},
      {title:'來試一手不同花的 A5',paragraphs:[
        '假設你拿 A❤️5☘️。先只跟 LJ 開池那批牌單挑，把五張公共牌發完，估計能分回 43.79%。改成單挑 HJ 的平跟範圍，還有 40.68%。',
        '把 A❤️ 換成 6❤️。兩次都只剩三成三左右。如果光看攤牌勝率，65o 怎麼排都應該先被淘汰。',
        '偏偏到了大盲，A5o 一組都不跟，65o 卻有 99.4% 願意補 1.3bb。這時要把剛才分開看的兩個人都請回來，再想一下，翻牌以後自己打算怎麼從底池拿回籌碼。'
      ],chart:chart('80bb，分別只跟一家攤牌，A5o 和 65o 能分回多少？',()=>[['LJ','c80-LJ','R2.3'],['HJ','d80-LJ-HJ-2','C']].flatMap(
        ([seat,id,code])=>['A5o','65o'].map(h=>[h+' 對 '+seat,round(100*equity(id,h,code).eq,2)])),
        '每次扣掉自己兩張牌，單獨估計對一家的攤牌權益。兩列不能相乘，也不能取平均來估三人池。')},
      {title:'同樣一對 A，會跟誰一起把底池造大？',paragraphs:[
        '翻出 A♠️7🔷3☘️。拿 A5o 當然常常領先。可是當你過牌，LJ 下注，HJ 又願意跟，這時候你最希望兩家各拿什麼？',
        '只看 HJ 入池前那批平跟，扣掉你的 A 和 5，A6 到 AK 大約還有 21.91 組。比你小的 A2、A3、A4 合計約 2.42 組。這還沒扣掉公共牌。真的發出來以後，原本踢腳比較小的 A3 也有機會中了兩對。等到兩家願意再放一筆錢，對手還會重新選擇行動。',
        '再翻一張 7♠️4🔷2☘️。這次拿 65o，來 3 或 8 都能成順。拿 A5o，來 3 也能成順，可是轉牌來 A，又回到剛才那個踢腳的問題。能贏小底池的牌，和想讓兩家都跟著放錢的牌，開始有了差別。'
      ],chart:chart('大盲兩手不同花的 5，各自只跟能賺多少？',()=>['A5o','65o'].flatMap(h=>
        byDepth(earlyBlind.slice(1),id=>handEV(id,h,'C'),h)),
        '65o 到 80bb 也只賺約 0.009bb。兩種翻牌用來看贏錢和跟注的方式，沒有把單一牌面當成整段 EV 的來源。','call','bb')},
      {title:'同樣有人跟，改成坐在 BTN 的人跟呢？',paragraphs:[
        '固定 80bb 和 LJ 開池。平跟的人依序換成 HJ、CO、BTN。還拿著 A5o，先把剛才的 A6 到 AK 在這三個位置各算一次。',
        'HJ 有約 22 組，到了 BTN 竟然變成約 35 組。可是 BTN 扣完你兩張底牌的平跟總共超過 205 組，HJ 只有約 96 組。真正看到人家跟的時候，裡面有多少牌會和你一起中 A，還得除回這個分母。'
      ],chart:chart('扣掉大盲的 A5o，跟注方剩下的牌有多少是 A6 到 AK？',()=>overcalls.map((id,i)=>{
        const call=nodes[id].parent;
        return [callers[i]+' 跟',round(100*combinations(call,'C',highAces,'A5o')/combinations(call,'C',classes,'A5o'),2)];
      }),'跟注牌裡比較大的 A 從 22.79% 降到 16.84%。這裡只扣底牌，沒有指定任何一張公共牌。')},
      {title:'最後再決定要不要補這 1.3bb',paragraphs:[
        '前面換成 CO 跟，A5o 已經回到打平附近，大概五次跟一次。BTN 跟的那一桌，平跟值 0.021bb，十二組全部都留下。',
        '這三桌進入翻牌時都是大盲先動，LJ 第二個，平跟的人最後動。跟注方換位置，原本拿來跟的口袋對、同花牌和高牌卻都可能不一樣。剛才拿大踢腳的 A 示範，只是教你怎麼從「這個人跟了多少」往前多看一步，找到剛好跟自己兩張牌有關的部分。'
      ],chart:chart('LJ 開、換一個位置平跟，大盲的 A5o 有多少會補進去？',()=>overcalls.map((id,i)=>[callers[i]+' 跟',rate(id,'C','A5o')]),
        '同樣只要補 1.3bb，不代表三桌可以照同一張防守表打。反過來看 65o，三桌卻幾乎都是全部跟注。','call')}
    ],
    transfer:'看到大盲從 60bb 到 80bb 少跟 125 組，可以直接把最小的口袋對先刪掉嗎？',
    resolution:'這兩桌連 22 都是每次跟，80bb 的跟注還值約 1.66bb。先拿 A5o 這一類中了頂對還擔心踢腳的牌，和 J2s 這些原本就只賺一點點的牌來比較。',
    rule:'大盲補得便宜，先想想自己容易在哪一種翻牌多補籌碼，最後輸給更好的牌。再看前面兩家各自留下多少這種組合，記得除回他這一次入池的範圍。'
  },
  {
    id:'deep-squeeze-balance',title:'大盲一樣推 1%，為什麼 99 想跟注全下，KQs 卻想棄牌？',
    tags:['Chip EV','80bb','50bb','CO','BTN','BB','擠壓','全下','KQs','99','JTs','跟注全下'],
    focus:'JTs',nodeIds:[last,'d80-CO-BTN-2','c80-CO','br-d80-CO-BTN-2-C','sq50-CO-BTN-BB',closed],
    focusByNode:{'d80-CO-BTN-2':'KQs',[closed]:'AJo'},
    holding:'JsTs',
    intro:'全桌有效籌碼 80bb，CO 開到 2.3bb，BTN 跟，小盲棄牌，你在大盲拿 J♠️T♠️。現在有兩個加注尺寸，一個到 11.4bb，另一個是直接推。原解這手有將近七成會推。',
    question:'如果有人跟你說，這桌大盲只拿 1% 的牌推，你在 BTN 會拿什麼跟注全下？',
    feedback:'先把這 1% 拆開，再把其中 1.2 組牌換掉。還沒扣掉 BTN 手上的兩張牌，這兩份範圍都是 13.84 組，坐在 BTN 拿 KQs 和 99，卻會想往不同方向調整。',
    sections:[
      {title:'80bb 的擠壓還有多少全下？',paragraphs:[
        '八個位置，先挑一個人開、一個人跟，再挑後面一個人考慮擠壓。這樣有 56 組不同的座位安排。把 80bb 這 56 組攤開，其中 36 組完全沒有全下，另外十組的全下率還不到千分之一。',
        '把全下頻率至少有 0.5% 的情境挑出來，就只剩下兩組，都是 CO 開池、BTN 平跟。輪到小盲，大約有 0.73% 全下。如果小盲棄牌，輪到大盲，則有約 1.04%。',
        '兩個位置只能先後做決定。接下來都讓小盲棄牌，專注在大盲這次怎麼選。'
      ],chart:chart('80bb 有人開池、有人平跟，56 組位置按第三家的全下率分類',shoveCounts,
        '每種位置只算一次。這裡的零是解庫顯示的頻率，沒有拿每桌在比賽中出現的次數再加權。',null,' 桌')},
      {title:'為什麼 1% 裡面會有 JTs？',paragraphs:[
        '第一個直覺可能是先找 AA 和 KK。這兩手加起來有十二組，再放進兩組 QQ，剛好很接近 1%。結果這一桌，連一組都沒猜中。三手全部加到 11.4bb。',
        '假如 AA 直接推，原解顯示比加到 11.4bb 少賺了將近 6.9bb。把最強的口袋對留在 11.4bb，可以等對手再加回來，也可能讓對手先跟一筆看翻牌。',
        '真正推的有 AKo、AQo、TT，另外三手是 KJs、QJs 和 JTs。把六手加起來只有 13.84 組。光 JTs 就有 2.74 組，看到大盲推，差不多五次會有一次是它。',
        '把 JTs 單獨拿出來，推值 1.414bb，加到 11.4bb 值 1.415bb。這一點差距可能只是求解收斂或四捨五入。連 QQ 都不推，JTs 全下靠什麼獲利？換到 BTN，把 JTs 和 AKo 一起放進對手的全下範圍，你就會發現有幾手牌特別難決定。'
      ],chart:chart('大盲全下的 13.84 組由哪些牌組成？',()=>['AKo','AQo','TT','KJs','QJs','JTs'].map(h=>
        [h,round(combinations(last,'RAI',[h]))]),
        '還沒指定 BTN 拿什麼。JTs 有四組，當中的 68.5% 拿來全下。它占全部直接推的比例要用 2.74 除以 13.84。','jam',' 組')},
      {title:'輪回 BTN，先確認哪幾手會走到這裡',paragraphs:[
        '假設 CO 已經棄牌，你在 BTN 拿 K♠️Q♠️。面對 CO 原來的開池，KQs 有 58.5% 平跟，剩下加到 8bb。能拿來考慮跟注全下的，只有一開始平跟的那一半多。',
        'AQo 有 66.5% 跟進來，AJs 有 74%，99 有 70.5%。所以接下來四手都值得看。假如你想再往上加一手 AKs，這桌的 AKs 第一輪就已經全拿去加注了。'
      ],chart:chart('CO 開到 2.3bb，BTN 這四手原先各有多常跟？',()=>closeHands.map(h=>[h,rate('d80-CO-BTN-2','C',h)]),
        '這是 BTN 第一次入池的選擇。接下來先假設他已經平跟，才會遇到大盲推、CO 棄牌的決定。','call')},
      {title:'三手不同的高牌，剛好都算到同一條線',paragraphs:[
        '大盲的 1bb 已經在底池裡，全下只再放入 79bb。加上原本的 7.1bb，BTN 還要補 77.7bb，跟完一共 163.8bb。所以你要分到 47.44% 左右才打平。',
        '拿著 K♠️Q♠️，對方原有十二組 AKo 剩九組，乘上推的 32%，變成 2.88 組。KJs 和 QJs 各少一組能拿到的同花牌，JTs 則四組都還能拿到。把全部組數算回去，大盲還有 11.545 組。',
        '各自扣牌再估一次攤牌權益，KQs 約 47.45%，AQo 約 47.55%，AJs 約 47.62%。這三手對到不同牌的勝率差很多，合起來卻都離打平不到 0.2%。',
        '這裡保留大盲的原始推牌比例，只扣自己手上兩張，沒有估計 CO 和前面的人棄掉哪些牌。這麼近的差距，單挑模擬和頻率四捨五入都可能改變方向，還不能拿來替 BTN 下結論。'
      ],chart:chart('CO 棄牌，BTN 單獨跟注全下的權益估計和打平線',()=>[
        ['打平需要',round(100*closePrice/closedPot,3)],
        ...closeHands.map(h=>[h,round(100*equity(last,h,'RAI').eq,3)])
      ],'三手高牌都在打平附近。99 估計有 48.84%，多出約 1.4%。下一步先挑 KQs 和 99 比。',null,'%',2)},
      {title:'同樣跟注大盲的全下，你希望他翻開哪一手？',paragraphs:[
        '大盲翻開 AKo。你拿 KQs，同樣中一對 K，踢腳輸，估計只有約三成權益。換成 99，你已經有一對，對方還要往後追，估計能分到五成五。',
        '如果他翻開 TT 呢？KQs 有兩張比 T 大的牌，還有約 46%。99 遇到大一級的口袋對，反而只剩約 18%。所以從 TT 換成 AKo，一邊希望看到，另一邊正好相反。',
        '再把最開始那手 JTs 放回來。KQs 對 JTs 有約 63% 權益。你如果怕碰上 AKo，拿 KQs 一律棄牌，大盲拿 JTs 推的時候，也能打掉這手領先他的牌。'
      ],chart:chart('BTN 對上 AKo 或 TT，各自有多少單挑權益？',()=>['KQs','99'].flatMap(h=>{
        const {kept}=equity(last,h,'RAI');
        return ['AKo','TT'].map(k=>[h+' 對 '+k,round(100*kept.find(x=>x.name===k).eq,2)]);
      }),'這裡單獨翻開一手。實戰決定要不要跟注全下的時候，還得把看不到的其他五手加回來。')},
      {title:'總共還是 13.84 組，換掉其中 1.2 組',paragraphs:[
        '原本 TT 和 AKo 都拿 32% 去推。第一個人比較愛推 AKo，把 AKo 提到 42%，TT 降到 12%。十二組 AKo 多推一成，六組 TT 少推兩成，剛好多出、減掉各 1.2 組。',
        '你拿 99，沒有擋到這兩手。把權益乘上 163.8bb，再扣掉跟注需要補的 77.7bb，原本估計多賺 2.29bb，現在多賺 7.57bb。換成 KQs，卻從接近打平，變成跟注全下比棄牌少約 2.08bb。',
        '這裡還有一個小地方。拿 KQs 以後，對方只剩九組 AKo。把全下比例提高一成，實際只加進 0.9 組，TT 還是減掉 1.2 組。所以計算 KQs 時要重新除以 11.245 組，不能沿用先前的 11.545。',
        '第二個人反過來，把 TT 提到 52%，AKo 降到 22%。這次 KQs 跟注全下了多約 2.02bb，99 卻少約 2.98bb。你如果只比較他們各拿全部 1,326 組裡的幾組推，兩個人看起來完全一樣。'
      ],chart:chart('兩個人都只換 1.2 組，BTN 跟注比棄牌多賺多少？',changedMix,
        '「多 TT」用 52% 的 TT 和 22% 的 AKo。「多 AKo」用 12% 的 TT 和 42% 的 AKo。其餘四手都固定，這是試算，沒有重新求解。','call','bb',2)},
      {title:'回到 50bb，可以直接看 BTN 真的怎麼跟注全下',paragraphs:[
        '同樣 CO 開到 2.3bb、BTN 跟、大盲推、CO 棄牌。這桌有 BTN 跟注全下的後續。剛才四手只要第一輪有跟到，這時全都跟注全下。甚至換成 AJo，跟注全下也比棄牌多約 0.07bb。',
        '能直接沿用到 80bb 嗎？50bb 的大盲有約 5% 全下，連 AJo 都有 98% 在推。加深以後，這批 AJo 一組都沒有。要看一個人打得跟平常有什麼不同，光是看到他翻出過一次 JTs 還不夠，兩桌本來都會有這一手。'
      ],chart:chart('50bb 的原解，BTN 最後一個跟注全下比棄牌多賺多少？',()=>[...closeHands,'AJo'].map(h=>[h,gap(closed,h,'C','F')]),
        '只有這張圖用的是 50bb BTN 真的跟注全下時的 EV。前面 80bb 的 BTN 估計用的是大盲全下範圍和打平價格。','call','bb')}
    ],
    transfer:'如果對手習慣把 TT 留在小尺寸，反而更常拿 AKo 推，還適合把 99 和 KQs 一起往棄牌調嗎？',
    resolution:'在其他牌不動的假設下，99 少碰到壓住自己的 TT，而且更多時候領先兩張高牌。KQs 碰到更多 AKo，反而應該更小心。',
    rule:'觀察對手偏差時，先找一對可能互換打法的牌。把自己跟注全下的牌放到兩邊各比一次，才知道這個偏差對哪一手有利。'
  },
].map(withSqueezeStudy);
