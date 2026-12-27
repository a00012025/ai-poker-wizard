import nodes from '../../data.js';
import {deck} from '../../board.js';
import {classSize,handClass,handFrequency} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {showdownHands} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

export const blindReplies=['UTG+1','CO','SB'].map(seat=>'quarter-SB-BB-push-'+seat);
const [early,flat,last]=blindReplies,paid=early+'-C';
const routes={FF:blindReplies,CF:[early,paid,paid+'-F'],FC:[early,flat,flat+'-C'],CC:[early,paid,paid+'-C']};
const histories=Object.keys(routes);
export const overcalls=[paid,...Object.values(routes).slice(1).map(line=>line[2])];

// Different branches round CO's QQ and SB's QTs or AKs slightly differently.
// Everyone already acted when the big blind pushed. Keep the same prior
// (the FF branch's reach), then use each branch's conditional frequencies.
function dealsAt(cards,id,code,base){
  const {hands,actions}=nodes[id],index=actions.findIndex(a=>a.code===code);
  const first=nodes[base].hands;
  const deals=[];
  for(let x=1;x<cards.length;x++)for(let y=0;y<x;y++){
    const h=handClass(cards[x]+cards[y]);
    if(!first[h]?.reach)continue;
    const all=first[h].reach/classSize(h);
    const move=all*handFrequency(h,hands[h])[index];
    deals.push({x,y,h,all,move});
  }
  return deals;
}

// Given the other two hands, remove every opener holding touching their
// four cards. An opener holding two of those cards was removed twice.
function unblocked(rows,key,n){
  const single=new Float64Array(n),both=new Float64Array(n*n);
  let total=0;
  for(const row of rows){
    const {x,y}=row,w=row[key];
    total+=w;
    single[x]+=w;
    single[y]+=w;
    both[x*n+y]=both[y*n+x]=w;
  }
  return (a,b,c,d)=>total-single[a]-single[b]-single[c]-single[d]+
    both[a*n+b]+both[a*n+c]+both[a*n+d]+both[b*n+c]+both[b*n+d]+both[c*n+d];
}

function eachPair(left,right,visit){
  for(const p of left)for(const q of right){
    if(p.x===q.x||p.x===q.y||p.y===q.x||p.y===q.y)continue;
    visit(p,q);
  }
}

function jointPath(holding,steps){
  const cards=deck.filter(c=>!holding.includes(c));
  if(holding.length!==4||cards.length!==50)throw Error('Expected two different cards');
  const [first,second,third]=steps.map(step=>dealsAt(cards,...step));
  const all=unblocked(first,'all',cards.length),move=unblocked(first,'move',cards.length);
  let total=0,one=0,two=0,three=0;
  eachPair(second,third,(p,q)=>{
    total+=all(p.x,p.y,q.x,q.y)*p.all*q.all;
    const w=move(p.x,p.y,q.x,q.y);
    one+=w*p.all*q.all;
    two+=w*p.move*q.all;
    three+=w*p.move*q.move;
  });
  return [one/total,two/total,three/total];
}

// Cumulative probabilities from the moment BB jams. FFC means UTG+1
// folds, CO also folds and only SB calls.
export function responsePath(holding,ids,codes){
  if(ids.length!==3||!/^[FC]{3}$/.test(codes))throw Error('Expected three responses');
  let line=nodes[early].line[0];
  const steps=ids.map((id,i)=>{
    const n=nodes[id],base=blindReplies[i];
    if(n.line[0]!==line||n.actor!==nodes[base].actor||!n.actions.some(a=>a.code===codes[i]))
      throw Error('Inconsistent response line '+id);
    line+='-'+codes[i];
    return [id,codes[i],base];
  });
  return jointPath(holding,steps);
}

export function callerCounts(holding){
  const rates=[0,0,0,0];
  for(const [prefix,ids] of Object.entries(routes)){
    const [,reach,call]=responsePath(holding,ids,prefix+'C');
    const callers=Number(prefix[0]==='C')+Number(prefix[1]==='C');
    rates[callers]+=reach-call;
    rates[callers+1]+=call;
  }
  return rates;
}

const jacks='JsJd',big=nodes[early].parent;
const higher=['AA','KK','QQ'];
const names=['兩家棄','UTG+1 跟','CO 跟','兩家跟'];
const compare=read=>histories.map((key,i)=>[names[i],read(routes[key][2])]);
const delta=(id,h)=>gap(id,h,'C','F');
const pot=id=>nodes[id].pot+17.9;

// SB already knows its two cards and saw BB jam. Keep only live BB
// hands. A folded seat still affects the joint deal but never counts as
// a live QQ+ or AA. Count each union once, even on KK versus AA.
function oppositionPairs(holding){
  const cards=deck.filter(c=>!holding.includes(c));
  const jam=dealsAt(cards,big,'RAI',big).filter(r=>r.move);
  return histories.map(prefix=>{
    const [opener,co]=routes[prefix];
    const start=dealsAt(cards,opener,prefix[0],early);
    const openMass=unblocked(start,'move',cards.length);
    const eligible=prefix[0]==='C'?start:[];
    const openHigh=unblocked(eligible.filter(r=>higher.includes(r.h)),'move',cards.length);
    const openAce=unblocked(eligible.filter(r=>r.h==='AA'),'move',cards.length);
    const lastHands=dealsAt(cards,co,prefix[1],flat).filter(r=>r.move);
    let total=0,high=0,aces=0;
    eachPair(lastHands,jam,(p,q)=>{
      const first=openMass(p.x,p.y,q.x,q.y),w=p.move*q.move;
      const caller=prefix[1]==='C'?p.h:null;
      total+=w*first;
      high+=w*(higher.includes(q.h)||higher.includes(caller)?first:openHigh(p.x,p.y,q.x,q.y));
      aces+=w*(q.h==='AA'||caller==='AA'?first:openAce(p.x,p.y,q.x,q.y));
    });
    return {high:percent(high/total),aces:percent(aces/total)};
  });
}

function winningRivers(SB,CO){
  const table='9s5d2hQc',hands={SB,CO,BB:'AsAd'},used=table+Object.values(hands).join('');
  return deck.filter(card=>{
    if(used.includes(card))return false;
    const result=showdownHands(table+card,hands);
    return result.SB.value>Math.max(result.CO.value,result.BB.value);
  }).length;
}

export function overcallJacks(tags){
  const small=nodes[big].parent;
  return {
    id:'squeeze-quarter-paid-small-jacks',focus:'JJ',holding:jacks,
    title:'大盲推，前位跟或 CO 跟，小盲的 JJ 為什麼一桌跟、一桌棄？',
    tags:[...tags,'跟注全下','多人池','JJ','AKs'],
    nodeIds:[routes.CF[2],routes.FC[2],last,early,flat,paid,routes.CC[2],big,small],
    focusByNode:{[early]:'AKo',[paid]:'QQ',[routes.CC[2]]:'AKs',[big]:'AA'},
    intro:'8 人桌，每人 25bb。UTG+1 開到 2.1bb，CO 跟注，BTN 棄牌。你在小盲拿 J♠️J🔷 加到 7.1bb。大盲推到 25bb，UTG+1 跟注，CO 棄牌。底池 60.2bb，你再跟 17.9bb 就能攤牌。',
    question:'把前兩家的決定對調。UTG+1 棄牌，原本平跟的 CO 跟了大盲的全下。底池一樣大，你的 JJ 還要跟嗎？',
    feedback:'前一桌跟注比棄牌多賺 1.091bb，後一桌卻少賺 4.948bb。先數原本平跟的 CO 還能有幾組 AA，再問他能不能拿 AK 跟到最後。',
    sections:[
      {title:'換了跟注的人，為什麼都還差 17.9bb？',paragraphs:[
        '小盲拿 JJ，約 79% 一開始就推，只有 21% 加到 7.1bb。所以六組裡只有 1.26 組還要決定跟不跟。',
        '大盲推完底池有 37.3bb。UTG+1 和 CO 都放了 2.1bb，只要其中一家再跟 22.9bb，底池就變成 60.2bb。加上你再跟的 17.9bb，三個人爭 78.1bb，打平都要分回 22.92%。',
        '若兩家都棄牌，跟完只剩 55.2bb，打平需要 32.43%。所以多一家跟，你需要的比例少了約 9.5 個百分點。可是多一個對手，自己還分得到多少？'
      ],chart:chart('小盲補 17.9bb 跟注大盲的全下，平均要分回多少才打平？',()=>
        compare(id=>percent(17.9/pot(id))),
        '中間兩列只有一家先跟。最後一列是 UTG+1 和 CO 都已經跟了，若你也跟，四個人爭 101bb。','call')},
      {title:'先跟全下的那一家，有沒有可能拿 AK？',paragraphs:[
        '只看 UTG+1。他拿四組 AKs 都跟，十二組 AKo 有一半跟，合計十組。AA、KK、QQ 各六組。JJ 原本六組，扣掉你的 J♠️J🔷，只剩 J❤️J☘️。這一組有 97% 跟。',
        '另一桌是 UTG+1 棄牌，CO 跟注。CO 的 AK 在第一圈都加注，沒有平跟到 2.1bb。他拿來跟大盲全下的，只有 AA、KK、QQ 和 JJ。你拿著兩張 J，對手的 JJ 從 2.256 組剩下六分之一，只有 0.376 組。',
        'UTG+1 的六組 AA 占他會跟的 28.97 組約兩成。CO 雖然只有 4.92 組 AA，卻占了他會跟的 10.108 組將近一半。'
      ],chart:chart('只扣你手上的兩張 J，UTG+1 和 CO 各用幾組牌跟注全下？',()=>
        [['QQ 以上',higher],['AK',['AKs','AKo']],['JJ',['JJ']]].flatMap(([label,hands])=>
          [early,flat].map(id=>[nodes[id].actor+' · '+label,
            round(combinations(id,'C',hands.filter(h=>nodes[id].hands[h]),'JJ'))])),
        '每兩列比較同一批牌。先看 UTG+1 跟注，再看他棄牌後由 CO 跟注。此時還沒扣掉大盲的牌。','call',' 組')},
      {title:'大盲自己也可能有 QQ 以上，該怎麼算進去？',paragraphs:[
        '先假設大盲是 A♠️K🔷。這一組會推，但它拿走了一張 A 和一張 K。原本 UTG+1 可以拿來跟的 AA 和 KK 現在各剩三組，QQ 還有六組。換成大盲拿 99 推，這十八組大對子就全都留著。',
        '固定一組大盲會推的牌，再列出 UTG+1 和 CO 能配到的底牌。一張牌只能發一次。三家分別按全下、跟注或棄牌的頻率加權。若大盲拿 KK、跟注者拿 AA，算一局。棄牌的人拿走哪些牌也得算進去，但只算仍在爭底池的人有幾組大對子。',
        '你拿 JJ，UTG+1 跟、CO 棄時，估計至少一個對手有 QQ 以上的機率約 75.40%。換成 CO 跟、UTG+1 棄，升到 96.75%。光是 AA 就從 26.24% 升到 48.64%。'
      ],chart:chart('小盲拿 JJ，仍在爭底池的人裡，至少一家有更大口袋對的機率',()=>{
        const data=oppositionPairs(jacks);
        return [['QQ 以上','high'],['AA','aces']].flatMap(([h,key])=>data.map((pair,j)=>[h+' · '+names[j],pair[key]]));
      },'AA 已包含在 QQ 以上，兩個比例不能相加。四桌採用同一批起始組數。大盲推以前已有四家棄牌，這裡沒有估計那四家拿走的牌。')},
      {title:'回到小盲的 JJ，跟哪一家才分得到 22.92%？',paragraphs:[
        '跟大盲單挑，原解顯示 JJ 跟注比棄牌多賺 8.484bb。加上要跟的 17.9bb，再除以 55.2bb，平均分回約 47.80%。',
        '只有 UTG+1 先跟，你再跟多賺 1.091bb。算成 (17.9 + 1.091) ÷ 78.1，約 24.32%，仍超過要打平的 22.92%。原解 JJ 約 91.43% 跟。換 CO 先跟，跟注少賺 4.948bb，只相當於約 16.58%，這次都棄牌。'
      ],chart:chart('前面跟注的人換了，小盲的 JJ 跟注比棄牌多賺多少？',()=>
        compare(id=>delta(id,'JJ')),
        '只有 UTG+1 跟的那桌，JJ 有跟有棄，兩個動作的 EV 卻差了 1.091bb。可能有收斂誤差。別把 91.43% 當作實戰必須維持的比例。','call','bb')},
      {title:'CO 跟進來，怎麼連 66 都比 JJ 少虧？',paragraphs:[
        '這回固定 UTG+1 棄牌、CO 跟注。小盲的 JJ 跟注少賺 4.948bb，換成 TT 少賺 4.808bb，換成 66 卻只少賺 3.596bb。你確實能拿 66 走到這裡，但先加到 7.1bb 的只有約 0.06 組。',
        'CO 願意跟大盲全下的最小口袋對是 JJ。你拿 66，對方的 2.256 組 JJ 全都在。你自己拿 JJ，偏偏擋到對方最弱的那一對。只算跟注的 CO，QQ 以上就從約 81.18% 升到 96.28%。',
        '不過，拿 66 還是輸給 CO 的 JJ。留下這些牌，怎麼會有好處？要一起看大盲的牌，還有自己能靠哪幾張牌反超。'
      ],chart:chart('換小盲的口袋對，跟進三人池比棄牌多賺多少？',()=>
        ['JJ','TT','66'].flatMap(h=>[routes.CF[2],routes.FC[2]].map((id,i)=>
          [h+' · '+names[i+1],delta(id,h)])),
        '同一手牌先看 UTG+1 跟，後看 CO 跟。只有第一列值得跟注。少虧一點，仍然是棄牌比較好。','call','bb')},
      {title:'攤開三家底牌，四十二張河牌裡還有幾張能贏？',paragraphs:[
        '假設你跟了。大盲拿 A♠️A🔷，CO 拿 J❤️J☘️，公共牌發到 9♠️5🔷2❤️Q☘️。你手上是 J♠️J🔷。四張 J 都在玩家手上，最後一張牌也湊不成順子或同花。大盲的 AA 一定贏。',
        '只把你的手牌換成 6♠️6🔷。現在兩家都領先你，可是 6❤️ 和 6☘️ 都能讓你湊成三條 6 獨贏。換成 CO 拿 K❤️K☘️，你拿 JJ 時也能靠 J❤️ 或 J☘️ 反超了。',
        '遇到最後一組 JJ，兩人都沒辦法靠一張 J 擊敗更大的對子。這個例子只說明其中一個原因，整體 EV 還取決於其他底牌和公共牌。'
      ],chart:chart('9♠️5🔷2❤️Q☘️，大盲有 AA，小盲能獨贏幾張河牌？',()=>
        ['JhJc','KhKc'].flatMap((co,i)=>[jacks,'6s6d'].map((hero,j)=>
          [(i?'CO 拿 KK':'CO 拿 JJ')+' · '+(j?'你拿 66':'你拿 JJ'),winningRivers(hero,co)])),
        '只扣六張底牌和四張公共牌，逐一比較剩下四十二張河牌。這四種配法都沒有平手。小盲拿 JJ 或 66 原本都會棄牌，這裡假設他跟注。',null,' 張')},
      {title:'回到 CO，UTG+1 先跟了，JJ 還會進來嗎？',paragraphs:[
        '換個位置。你在 CO 拿 JJ，先平跟到 2.1bb。小盲加到 7.1bb，大盲全下。UTG+1 如果棄牌，你跟注多賺 0.758bb。如果 UTG+1 先跟，你跟注反而少賺 4.72bb。兩次你都要再補 22.9bb，小盲還能跟進來。',
        '後一桌 CO 願意跟的牌從 QQ 才開始。直接看這次決定，約 2.664 組 QQ 走到這裡，約 98.65% 跟，留下約 2.628 組。再加上 KK 和 AA，合計約 9.684 組。這也是前面兩家都跟時，小盲拿 JJ 一定碰上更大口袋對的理由。'
      ],chart:chart('現在由 CO 決定，UTG+1 的動作讓 CO 的跟棄差怎麼變？',()=>
        ['JJ','QQ','KK'].flatMap(h=>[flat,paid].map((id,i)=>[h+' · 前位'+(i?'跟':'棄'),delta(id,h)])),
        'UTG+1 先跟時，CO 拿 QQ 跟注仍多賺 1.394bb，卻有少量棄牌。這裡也可能有收斂誤差。','call','bb')},
      {title:'小盲改拿 AKs，還能跟進四人池嗎？',paragraphs:[
        '你在小盲拿 A♠️K♠️。AKs 大多已經直接推，只有約 11.5% 先加到 7.1bb。現在若有一家先跟，大盲和跟注者都可能拿 QQ 或 JJ。對上這兩手，你有兩張高牌可以反超。',
        'UTG+1 先跟，AKs 再跟多賺 3.278bb。換 CO 先跟，也多賺 1.77bb。可是前兩家都跟，原解就棄掉 AKs。此時 CO 至少是 QQ，UTG+1 還有可能拿 AA 或 KK，另外也別漏掉先推的大盲。'
      ],chart:chart('小盲改拿 AKs，再跟 17.9bb 比棄牌多賺多少？',()=>
        compare(id=>delta(id,'AKs')),
        '小盲的 AKs 還有約 0.46 組能走到這裡。只有最後一列有三位對手等著你。','call','bb')},
      {title:'四個人爭 101bb，拿什麼牌才夠？',paragraphs:[
        '前兩家都跟，現在底池有 83.1bb。補 17.9bb 只要分回約 17.72% 就打平。AKs 跟注少賺 1.643bb，相當於分回約 16.10%。JJ 更只分回 14.10%。',
        '小盲最後只拿 AA 和大部分 KK 跟。KK 跟注多賺 3.814bb，約分回 21.50%。雖然原解拿 KK 有約 2.42% 棄牌，跟注的優勢卻不小，這個混合比例尤其不適合照抄。拿 QQ 呢？小盲翻前遇到一開一跟，QQ 已經直接推，根本不會先加到 7.1bb。'
      ],chart:chart('UTG+1 和 CO 都已跟注，小盲跟進後各手牌平均分回多少？',()=>
        ['JJ','AKs','KK','AA'].map(h=>{
          const lastSeat=routes.CC[2];
          return [h,percent((17.9+delta(lastSeat,h))/pot(lastSeat))];
        }),'小盲最後行動，從跟注相對棄牌的 EV 換算，平分時只含自己分到的部分。四手牌打平都需要約 17.72%。')},
      {title:'小盲拿走一張 A，怎麼還這麼常碰到 AA？',paragraphs:[
        '回到你拿 A♠️K♠️ 的情況。對手的 AA 從六種配法減到三種。CO 若看到 UTG+1 先跟，還願意跟的只有 QQ、KK 和 AA。你手上的 K♠️ 把他的 KK 也擋掉一半。',
        '只看這個 CO，原本約 4.92 組 AA 剩 2.46 組，KK 剩 1.068 組，QQ 還有約 2.628 組。AA 約占四成。把大盲、UTG+1 也算進去，三位對手至少一家有 AA 的機會約 47.91%。',
        '只有 CO 先跟那桌，同樣的估計約 28.30%。從三人池換成四人池，打平門檻從 22.92% 降到 17.72%，但撞上 AA 的機會也高了將近二十個百分點。'
      ],chart:chart('小盲拿 A♠️K♠️，攤牌時至少一位對手有 AA 的機率',()=>
        oppositionPairs('AsKs').map(({aces},i)=>[names[i],aces]),
        '同樣把三家的牌配在一起，只計還在爭底池的 AA。要判斷跟注，還得看對手其他牌，以及你平均能分回多少。')},
    ],
    rule:'先問是哪一家跟注。他前面若有平跟過，先查 AK 到底有沒有走到這裡。自己剛好擋到他願意跟的最小口袋對時，還要另外數更大的對子占多少。',
    transfer:'你拿 JJ 加到 7.1bb，大盲推。UTG+1 棄牌，CO 跟注。有人說你只需要 22.92% 就能跟，他算錯了嗎？',
    resolution:'門檻算對了。這桌 CO 跟注時沒有 AK，只有 JJ 以上。原解換算你平均只分回約 16.58%，所以要棄牌。同樣的價格，換開池的 UTG+1 跟，才值得跟進去。'
  };
}
