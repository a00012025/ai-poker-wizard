import nodes from '../../data.js';
import {squeezeOpening} from '../../coverage.js';
import {gap} from '../../frequency.js';
import {classes} from '../../hand-classes.js';
import {percent} from '../core/defence-ranges.js';
import {onFlop} from './flop-showdown.js';
import {eitherPlayerHas,holdingShares} from './joint-folds.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const depths=[30,35,40,50,60,80,100];
const last=['sq30-BTN-SB-BB',...depths.slice(1).map(d=>d===50?'sq50-BTN-SB-BB':'br-d'+d+'-BTN-SB-2-C')];
const response='br-c100-BB-BTN-R11.5';
const lastBlind=last.at(-1),headsUp='c100-BB-BTN',open='c100-BTN',flat='d100-BTN-SB-2';
const pairSeats=['','-F','-F-F','-F-F-F','-F-F-F-F'].map(s=>'br-d100-UTG-LJ-2-C'+s);
const first=pairSeats[0];
const middle=d=>['-F','-F-F','-F-F-F'].map(s=>'br-d'+d+'-UTG+1-HJ-2-C'+s);
const current=middle(100),prior=middle(80),big=current[2],cutoff='br-d100-CO-SB-2-C';
const closes=[big,cutoff,lastBlind];
const callers=['LJ','BTN','SB'];
const defending=[pairSeats.at(-1),'br-d100-UTG-BTN-2-C-F','br-d100-UTG-SB-2-C'];
const low=['sq30-UTG-SB-BB',...depths.slice(1).map(d=>'br-d'+d+'-UTG-SB-2-C')];
const squeeze=['sq30-UTG+1-LJ-SB',...depths.slice(1).map(d=>'br-d'+d+'-UTG+1-LJ-2-C-F-F-F')];
const small=squeeze.at(-1),earlier='d100-UTG+1-LJ-2';
const raiseCode=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const byDepth=(ids,read)=>ids.map(id=>[nodes[id].depth+'bb',read(id)]);
const bySeat=(ids,read)=>ids.map(id=>[nodes[id].actor,read(id)]);
const callEV=(id,h)=>gap(id,h,'C','F');
const extra=(id,h)=>gap(id,h,raiseCode(id),'C');
const versus=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const callRaiseColors=['call','raise','call','raise','call','raise'];

// A missing flat has no value to compare. Match seats independently of
// the chosen opening and squeeze sizes, keeping only IDs on the page.
const groupsByDepth=new Map();
function squeezes(depth){
  if(groupsByDepth.has(depth))return groupsByDepth.get(depth);
  const row=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(n.depth!==depth)continue;
    const start=squeezeOpening(n);
    if(start)row.set(start.seats+'-'+n.actor,id);
  }
  if(row.size!==56)throw Error('Incomplete '+depth+'bb squeeze tree');
  groupsByDepth.set(depth,row);
  return row;
}
const canCall=id=>nodes[id].actions.some(a=>a.code==='C');
function pureCalls(){
  const spots=[...squeezes(100).values()].filter(canCall);
  return ['22','33','44','55','66','77'].map(h=>[h,spots.filter(id=>rate(id,'C',h)===100).length]);
}

function moreEights(){
  const before=squeezes(80),groups=[[],[],[]];
  for(const [key,id] of squeezes(100)){
    const a=before.get(key);
    if(!canCall(id)||!canCall(a))continue;
    const index=nodes[id].actor==='BB'?2:nodes[id].actor==='SB'?1:0;
    groups[index].push(rate(id,raiseCode(id),'88')>rate(a,raiseCode(a),'88'));
  }
  return groups.map((items,i)=>[['非盲位','小盲','大盲'][i]+' 共 '+items.length+' 桌',items.filter(Boolean).length]);
}

function equity(id,h,code){
  return round(100*versus(id,h,code).eq,2);
}
function density(id,h,keys){
  return round(100*combinations(id,'C',keys,h)/combinations(id,'C',classes,h),2);
}

// Count seat orders, not the fraction of hands played in the whole field.
function suitedSeven(){
  const bigs=[...squeezes(100).values()].filter(id=>nodes[id].actor==='BB');
  const fromSmall=id=>{
    const n=nodes[id],caller=squeezeOpening(n).seats.split('-')[1];
    return n.positions[caller]==='SB';
  };
  return [
    ['非盲位跟，72s 全部棄牌',bigs.filter(id=>!fromSmall(id)&&rate(id,'F','72s')===100).length],
    ['小盲跟，72s 全部跟注',bigs.filter(id=>fromSmall(id)&&rate(id,'C','72s')===100).length]
  ];
}

function higherAce(hero){
  const {opener,response,both,either}=holdingShares(flat,hero,h=>/^A[KQJT9876]/.test(h));
  return [opener,response,both,either].map(percent);
}

// SB shoves. BB and the initial raiser fold, leaving LJ to close the action.
function callAgainstShove(eq){
  const n=nodes[small],due=n.depth-squeezeOpening(n).price;
  return round((n.pot+n.depth-.5+due)*eq-due);
}
function changeQueens(){
  const {kept,won,weight}=versus(small,'JJ','RAI');
  const queen=kept.find(c=>c.name==='QQ');
  return [['少 0.1 組',-.1],['原本',0],['多 0.1 組',.1]].map(([label,move])=>[
    label,callAgainstShove((won+move*queen.eq)/(weight+move))
  ]);
}

function shovingSeats(){
  const tables=[...squeezes(100).values()].filter(id=>nodes[id].actions.some(a=>a.jam&&a.freq>0));
  const seat=id=>['SB','BB'].includes(nodes[id].actor)?nodes[id].actor:'非盲位';
  return ['非盲位','SB','BB'].map(p=>[p,tables.filter(id=>seat(id)===p).length]);
}

export const squeezeHundred=[
  {
    id:'hundred-squeeze-deuces',focus:'22',tags:['100bb','小對子','暗三條','22','66','AJo','HJ','BB'],
    nodeIds:[...pairSeats,'c100-UTG','d100-UTG-LJ-2','br-d100-UTG-UTG+1-2-C-F',...last],
    focusByNode:{'c100-UTG':'AKo','d100-UTG-LJ-2':'AQo'},
    title:'100bb，前面一開一跟，22 可以每次都跟進去嗎？',
    holding:'2s2d',
    intro:'8 人桌，UTG 開到 2.3bb，LJ 跟。輪到 HJ，手上 2♠️2🔷。你後面還有四家，連翻牌能不能看到都不知道。這時候把 22 換成 AJo，會比較想入池嗎？',
    question:'假設這手原本打算只跟。換成哪一對，才會開始有人想再加注？',
    feedback:'在這個位置，AJo 全部棄牌，22 到 55 全部跟注。拿到 66，才開始有一部分加注。有趣的是，前面一開一跟，只要這桌的解有提供平跟，前面那四手在 100bb 的打法就沒有變過。',
    sections:[
      {title:'先確認這個規律能用在哪幾桌',paragraphs:[
        '八家依序行動，選一個開池方，選一個跟注方，再選一個輪到他決定的人。中間其他人都棄牌，總共能排出 56 組。這裡的擠壓，指第三家在一開一跟之後再加注。',
        '有兩組需要先拿掉。UTG 開、UTG+1 跟，輪到 LJ 或前面再棄牌到 HJ，這兩個位置都只提供棄牌、加到 8.5bb 和全下。22 只好棄牌。實戰可以平跟，這兩份解都沒有算跟注的 EV。',
        '剩下 54 組，22、33、44、55 每一組都只跟。沿著對角線往上，到了 66 就剩下 41 組只跟，77 則剩 34 組。這時候再來分座位才有意思。'
      ],chart:chart('有平跟可選的 54 桌，哪幾手一直只跟？',pureCalls,
        '每一桌算一次。沒有按實戰出現的次數加權，圖上也沒有把少算跟注的兩桌當成策略性棄牌。','call',' 桌',2)},
      {title:'都選平跟，跟錯一次的代價一樣嗎？',paragraphs:[
        '固定 UTG 開、LJ 跟，讓 22 分別出現在後面五個位置。HJ 跟注比棄牌多約 0.08bb。只要前面再多一家棄牌，換到 CO 就有約 0.31bb，BTN 則接近 0.58bb。',
        '到了小盲，只要補 1.8bb，跟注價值反而低於 BTN。雖然身後只剩大盲，真的看到翻牌，第一個行動的卻是自己。再換到大盲，只補 1.3bb，跟了也確定不會再被擠壓。',
        '所以這五張範圍圖裡的 22 都是綠色，最值得回去檢查的卻是 HJ。桌上如果有特別愛擠壓的人，先看他是不是剛好坐在你後面。'
      ],chart:chart('同一組前位開池和平跟，22 跟注比棄牌多多少 EV？',()=>bySeat(pairSeats,id=>callEV(id,'22')),
        '圖上的差額從每個位置輪到自己決定時算起。已經投入的大小盲不需要再補一次。','call','bb')},
      {title:'拿 22 就只等一張 2，靠現在的底池夠不夠？',paragraphs:[
        '先做一個很有利的假設。HJ 跟 2.3bb，後面四家都棄牌。假設這筆跟注只有在前三張公共牌出現 2 時才有回收，而且只要中了就一定贏。暫時不從對手的動作推測他們拿走了哪些牌。',
        '剩下 50 張牌，一共有 19,600 種翻牌。恰好一張 2 有 2,256 種，兩張都來有 48 種，合計約 11.76%。先假設沒中就棄牌，中三條或四條時每次都贏，而且對手不再投入籌碼。這樣只能贏到跟注後的 9.4bb，平均每次跟注拿回約 1.11bb。',
        '要讓 2.3bb 的跟注打平，每次中獎得從底池拿回約 19.57bb，也就是扣掉自己後續投入的籌碼，還要有對手平均再投入約 10.17bb。100bb 只是讓對手有足夠後手繼續跟注。'
      ],chart:chart('只靠翻出 2 才能贏，贏一次需要收回多少？',()=>{
        const n=nodes[first],due=squeezeOpening(n).price;
        return [['只收現有底池',round(n.pot+due,2)],['打平所需',round(due*19600/2304,2)]];
      },'實際上會有沒中暗三條也贏的牌局，也可能中暗三條輸給更大的牌。這是檢查假設的試算，沒有替代前一張圖的 EV。',null,'bb',2)},
      {title:'那 AJo 不是更容易翻到一對嗎？',paragraphs:[
        '分兩次算單挑攤牌勝率，一次只對 UTG 的開池，一次只對 LJ 的平跟。AJo 兩次都贏過 22。可是 HJ 拿 AJo 只跟，EV 比棄牌低約 0.20bb。',
        '問題在於中了一對 A，對面還有多少手踢腳比你好？扣掉手上的 A 和 J，UTG 開池裡還有 24 組 AK、AQ。LJ 拿 AK、AQ 有些會先加注，留在平跟裡的仍有約 10.8 組。',
        '比較兩手牌，先看領先時能不能向較弱的牌拿價值，落後時又有多容易少輸。AJo 在 A 高牌面中了頂對，卻可能跟注到河牌才發現自己輸踢腳。22 如果等到暗三條，反而希望有 AK、AQ 願意再跟注。'
      ],chart:chart('分別面對已經入池的兩家，估計單挑攤牌權益',()=>[['c100-UTG','UTG','R2.3'],['d100-UTG-LJ-2','LJ','C']].flatMap(
        ([id,seat,code])=>['22','AJo'].map(h=>[h+' 對 '+seat,equity(id,h,code)])),
        '每次只扣自己的兩張牌，按對手入池的組合數加權。兩個單挑勝率不能相乘當成三人池的勝率。')},
      {title:'從 22 往上，什麼時候值得加到 8.5bb？',paragraphs:[
        '回到 HJ。22 加到 8.5bb，比只跟少將近半個大盲。55 還少約 0.018bb，66 和 77 卻都只差約 0.001bb，已經小到收斂誤差也會影響排序。',
        '比較 22 和 66 遇到 LJ 的 33、44、55。這三手分別有 48%、49.5%、60.5% 平跟，合計約 9.48 組。拿 22，對這幾組全部落後。換成 66，現在反而希望有比自己小的口袋對願意再跟注。',
        '還有另一種好處。對方若棄掉兩張高牌，而其他人也都棄牌了，66 直接收下底池，讓這些本來還有不錯勝率的牌失去反超的機會。圖上能確定的是再加注和跟注愈來愈接近，還不能從這裡讀出 LJ 會拿哪幾組繼續。'
      ],chart:chart('HJ 加到 8.5bb 比平跟多賺多少？',()=>['22','55','66','77'].map(h=>[h,extra(first,h)]),
        '66 約 18% 擠壓，77 約 22.5%。先記得這兩手能開始加注，精細的比例留到復盤再查。','raise','bb')},
      {title:'縮到 30bb，還能拿 22 每次都跟嗎？',paragraphs:[
        'BTN 開、小盲跟，換成大盲拿 22。30bb 和 35bb 都是全部直接推，40bb 還有 17% 推，到 50bb 就全部跟。這次沒有人在身後，少的是自己後手的籌碼。',
        '面對兩個比較寬的範圍，許多兩張高牌跟你都有一戰之力。短碼全下有機會讓兩家一起放棄。到 100bb，要為同一件事多押很多，跟注還是只要再補 1.3bb。'
      ],chart:chart('BTN 開、小盲跟，大盲的 22 推比跟多賺多少？',()=>byDepth(last,id=>gap(id,'22','RAI','C')),
        '80bb 到 100bb，推的劣勢反而縮小。兩桌都沒有一手牌實際選擇全下，別把這個差距解讀成愈深又愈想推。','jam','bb')},
      {title:'22 中了暗三條，最希望旁邊發哪張高牌？',paragraphs:[
        '再回到 UTG 開池、LJ 跟注，HJ 拿 2♠️2🔷。假設後面的人都棄牌。翻牌發 A❤️7☘️2❤️，或是 J❤️7☘️2❤️。兩次都中最小的暗三條，哪一次更容易找到一手願意跟注的頂對？',
        '拿掉自己的兩張牌和三張翻牌，把 UTG 會開的底牌和 LJ 會跟的底牌配在一起，兩家不能用到同一張牌。先數至少一家剛好有頂對的情況。前一桌的 AK、AQ 都算，A7 已經是兩對，AA 是更大的暗三條，要分開看。',
        '換成 J high，AK、AQ 都還沒中，AJ、KJ 這些頂對才補進來。UTG 有 JJ 的機會，跟他在 A high 有 AA 的機會差不多。差別在 LJ，AA 全部拿去 3bet，JJ 卻有 47.5% 會留下來跟。'
      ],chart:chart('HJ 拿 22，UTG 和 LJ 至少一家有這類牌的機率',()=>
        [true,false].flatMap(pair=>['A','J'].map(top=>[top+' 高 · '+(pair?'頂對':'更大三條'),
          percent(eitherPlayerHas('d100-UTG-LJ-2','2s2d'+top+'h7c2h',h=>pair?
            h.length===3&&h.includes(top)&&!/[72]/.test(h):h===top+top||h==='77'))])),
        'A high 中暗三條，約一半會遇到頂對。J high 只剩兩成多，遇到更大暗三條的機會還高一點。這兩欄可以同時發生。UTG 拿頂對、LJ 拿暗三條就各算一次。這裡只算到翻牌出現時的組成，沒有假定頂對會跟注幾街。',null,'%',2)}
    ],
    transfer:'同樣 100bb，UTG 開、UTG+1 跟，HJ 的 22 是不是應該因為前面兩家太強就全部棄牌？',
    resolution:'這條線沒有算平跟，只能說兩種加注都不如棄牌。把跟注方換成 LJ，HJ 又可以跟，而且只比棄牌多約 0.08bb。兩桌同時換了跟注方和可選動作。',
    rule:'先看有沒有跟注的選項，再看後面還有幾個人能加注。如果拿小對子的理由只剩等暗三條，算一次中暗三條後還要從對手身上拿到多少籌碼，也要確認有沒有對手願意繼續跟注。'
  },
  {
    id:'hundred-squeeze-eights',focus:'88',tags:['100bb','80bb','CO','BTN','SB','BB','88','99','TT','位置'],
    nodeIds:[...current,...prior,...closes.slice(1),'br-d80-HJ-CO-2-C-F','br-d100-HJ-CO-2-C-F',
      'd100-UTG+1-HJ-2','d100-CO-SB-2',flat],
    title:'同一手 88，加深到 100bb，BTN 擠壓變多，大盲怎麼沒變？',
    holding:'8s8c',
    intro:'UTG+1 開 2.3bb，HJ 跟，CO 棄牌。BTN 拿 8♠️8☘️。80bb 會有約六分之一加注，100bb 卻超過三分之一。要是只記得深碼小對子有空間等暗三條，這個變化就有點難解釋。',
    question:'換成大盲，已經投入一個盲注，跟注和加注都便宜一些。88 會不會加得更多？',
    feedback:'80bb、100bb 都只跟。大盲確實少補 1bb 就能跟注。可是想擠壓，反而要比 BTN 放進更多籌碼。光看桌上已經付過的盲注，容易把兩個選項一起想便宜了。',
    sections:[
      {title:'先讓 88 依次坐到 BTN、SB、BB',paragraphs:[
        '每次都固定前面那兩家，假設中間的人全部棄牌。BTN 從 16.6% 加到 37%，小盲從 3.4% 加到 13%。到了大盲，兩桌的 88 都沒有一組加注。',
        '如果這個差距來自 100bb 願意拿更多中對子把底池造大，應該還能在其他組位置看到。除了這桌，先把另外 55 組都找出來，對應到 80bb 完全相同的開池、平跟和擠壓位置。'
      ],chart:chart('UTG+1 開、HJ 跟，輪到哪個位置拿 88？',()=>current.flatMap((id,i)=>[prior[i],id].map(k=>[
        nodes[k].actor+' '+nodes[k].depth+'bb',rate(k,raiseCode(k),'88')])),
        '每一根是拿到 88 時選擇非全下加注的比例。這三個位置的 88 都沒有直接推。','raise')},
      {title:'把少算平跟的解拿掉，剩下 43 組',paragraphs:[
        '這裡只比兩個深度都有平跟選項的座位。少了平跟，有些牌只能在棄牌和加注之間選，會讓加注頻率的變化很難讀。',
        '篩完以後，第三家在非盲位的十組，88 在 100bb 全部都比 80bb 更常擠壓。第三家在大盲的 21 組，一組都沒有增加。其中 18 組沒變，另外三組減少。',
        '小盲在中間，十二組裡有九組增加。回到 HJ 開、CO 跟那桌，小盲反而從 42.5% 降到 25.5%。同樣加深碼量，小盲的 squeeze 頻率會上升還是下降，還要看前面誰開池、誰平跟。'
      ],chart:chart('80bb 到 100bb，88 的擠壓頻率增加了幾桌？',moreEights,
        '只看增加還是減少，沒有把 1% 的變化當成大幅調整。三組分母依序是 10、12、21 桌。','raise',' 桌')},
      {title:'再看每個人到底要從手上拿多少籌碼',paragraphs:[
        '回到 UTG+1 和 HJ。BTN 原本加到 9.2bb，100bb 只加到 8.5bb。對方若想跟，還要補 6.2bb。假設只有開池方跟進來，翻牌底池有 21.8bb，後手還有 91.5bb，BTN 最後行動。',
        '同樣 100bb，大盲卻要加到 11.9bb，扣掉已下的 1bb，還要拿出 10.9bb。如果只有開池方跟，底池是 27.6bb，剩 88.1bb，翻牌大盲第一個講話。',
        '先把擠壓尺寸視為這套解提供的條件。對手的位置、手上的牌和後手也都在變。如果要知道把 BTN 的尺寸調小會不會多擠壓，還得固定同一桌，只換尺寸再解一次。'
      ],chart:chart('兩家都放了 2.3bb，要再拿多少出來擠壓？',()=>current.flatMap((id,i)=>[prior[i],id].map(k=>{
        const n=nodes[k],paid={BTN:0,SB:.5,BB:1}[n.actor];
        return [n.actor+' '+n.depth+'bb',round(Number(raiseCode(k).slice(1))-paid,1)];
      })),'大盲平跟只要補 1.3bb，而且能直接結束翻前行動。從這個選擇改成加注，還得多放 9.6bb。','raise','bb')},
      {title:'把平跟也當成一個有價值的選項',paragraphs:[
        '大盲加到 11.9bb，88 平均還能賺將近 2bb。這手幾乎沒有加注，原因卻是平跟有 2.286bb。只比加注和棄牌，就會看不出少賺了這 0.292bb。',
        '換回 BTN，兩個選擇的 EV 都約 1.59bb。只跟的話，還可能被身後的兩盲 squeeze。自己先加注，有機會直接拿下底池，也能打掉兩盲原本願意跟到 2.3bb 的一些高牌。'
      ],chart:chart('100bb，88 在各自的位置跟或加，比棄牌多多少？',()=>current.flatMap(id=>[
        [nodes[id].actor+' 跟',callEV(id,'88')],[nodes[id].actor+' 加',gap(id,'88',raiseCode(id),'F')]
      ]),'BTN 和小盲兩個選擇都很接近，先學會認出能混合的牌。大盲的落差更值得花時間修正。',callRaiseColors,'bb')},
      {title:'再把大盲的 88 一格一格往上移',paragraphs:[
        '77 加注比跟少約 0.60bb，88 少約 0.29bb，到 99 只少約 0.004bb，卻還是全部跟注。換成 TT，兩個選項只差 0.002bb，這次恰好各一半。',
        '為什麼這幾手不能一起處理？HJ 拿到 99 有 61% 會先平跟。自己拿 88，碰到這部分大幅落後。拿 TT 同樣沒擋到 99，現在反而大幅領先。遇到兩張高牌時，TT 還少怕兩個點數。'
      ],chart:chart('大盲加到 11.9bb 比平跟多賺多少？',()=>['77','88','99','TT'].map(h=>[h,extra(big,h)]),
        '99 和 TT 的加注率差了 50%，EV 差卻只移動 0.006bb。這個量級也可能受收斂誤差影響。','raise','bb')},
      {title:'再換前面兩家，大盲也有很想加注的 88',paragraphs:[
        '把 UTG+1 開、HJ 跟，換成 CO 開、小盲跟，再換成 BTN 開、小盲跟。同樣拿 88，先算第一個平跟的人有多少 99 以上的對子。',
        'BTN 開的那桌，小盲拿 JJ 以上都加注，TT 只留約 1.17 組，99 留約 3.18 組。自己拿 88，這些大對子一組都沒擋到。可是小盲會跟進的牌有將近 190 組，大對子只占約 2.3%。'
      ],chart:chart('扣掉 88，跟注方的 99 到 AA 占他的平跟範圍多少？',
        ()=>['d100-UTG+1-HJ-2','d100-CO-SB-2',flat].map((id,i)=>[
          ['UTG+1 開，HJ 跟','CO 開，SB 跟','BTN 開，SB 跟'][i],density(id,'88',['99','TT','JJ','QQ','KK','AA'])
        ]),'只看那個已經跟注的人。開池方手裡還有 AA，也不能把所有平跟都算成會跟注擠壓的牌。','call')},
      {title:'最後把開池方也放回來',paragraphs:[
        'CO 開、小盲跟，88 約 39% 加到 12bb。BTN 開、小盲跟，同樣加到 12bb，這次全加。兩桌都是小盲跟進來，大盲從平跟換到擠壓的代價也相同。',
        '差別在於 BTN 本來就開得更寬。再看小盲，扣掉 88，拿 A8o 或 A9o 先跟進來的合計仍約有十六組。88 擋到一部分 A8o，卻不擋 A9o。遇到 A9o 放棄，少給兩張高牌反超的機會。要是對方繼續，還得確認哪些是較小的對子和現在落後的高牌。'
      ],chart:chart('換三組對手，大盲拿 88 擠壓比只跟多賺多少？',()=>closes.map((id,i)=>[
        ['UTG+1 開，HJ 跟','CO 開，SB 跟','BTN 開，SB 跟'][i],extra(id,'88')
      ]),'從第一桌到最後一桌，差額移動約 0.8bb。只記得大盲 88 習慣平跟，會漏掉最後一桌。','raise','bb')},
      {title:'假設三桌都只跟，88 在同一張低牌面有多安全？',paragraphs:[
        '讓 BB 都拿 8♠️8☘️ 補到 2.3bb，翻牌都來 7❤️4☘️2🔷。這次連 BTN 開、SB 跟那桌也先假設只跟。牌面沒有任何一張高過 8，還怕誰？',
        '先把 99 到 AA 列出來，逐組配對開池和第一家平跟的底牌。兩家只要有一家拿到這六種口袋對就算一次。如果開池的是 UTG+1，光是他就約有 15.7%。HJ 約有 13.0%，兩家都有約 2.0%，所以合起來約 26.7%。',
        '換成 BTN 開、SB 跟，兩人有更大對子的機會各剩約 5.7% 和 2.5%。兩邊都變了。要是只看小盲，會漏掉開池方手上那一大段差異。'
      ],chart:chart('翻牌 7、4、2，兩家至少一家拿 99 到 AA 的機率',()=>
        [['UTG+1','HJ'],['CO','SB'],['BTN','SB']].map(([o,c])=>[o+' 開 '+c+' 跟',
          percent(eitherPlayerHas('d100-'+o+'-'+c+'-2','8s8c7h4c2d',h=>['99','TT','JJ','QQ','KK','AA'].includes(h)))]),
        '最後一桌約 8%。88 在這裡較少撞上更大的口袋對，翻前也更有餘地加注。圖中仍是兩家原本入池的牌，沒有把對手遇到 12bb 以後的範圍當成一樣。暗三條和兩對另外算，8% 也不能拿來當作 88 的落後機率。',null,'%',2)}
    ],
    transfer:'BTN 開、小盲跟，換大盲拿 77。還能照 88 全部加到 12bb 嗎？',
    resolution:'這手改成全部跟注。77 加注比平跟少約 0.067bb。小盲的 88 原本跟進約 2.52 組，換成 77 就全部可能出現，而且都比自己大。',
    rule:'面對一開一跟，先看自己如果只跟還有沒有人能加，再算擠壓要多投多少。找到能開始加注的中對子後，把跟注方比你大的口袋對也數一遍。'
  },
  {
    id:'hundred-squeeze-seven',focus:'72s',tags:['100bb','BB','SB','UTG','72s','32s','跟注成本','同花'],
    nodeIds:[defending[2],...defending.slice(0,2),...callers.map(s=>'d100-UTG-'+s+'-2'),...low.slice(0,-1),lastBlind],
    focusByNode:Object.fromEntries(callers.map(s=>['d100-UTG-'+s+'-2','AKo'])),
    title:'同樣補 1.3bb，為什麼大盲的 72s 反而挑底池比較小的那桌跟？',
    holding:'7s2s',
    intro:'100bb，UTG 開到 2.3bb，小盲跟。大盲拿 7♠️2♠️，solver 全部跟注。把平跟的人換成 BTN，這次小盲棄牌，大盲的 72s 卻全部棄牌了。',
    question:'BTN 平跟那一桌，還多了小盲棄牌留下的半個盲注。跟注的價格應該更好吧？',
    feedback:'確實比較好。先把這半個盲注算進去，再檢查跟注方會帶什麼牌入池。最容易漏掉的，是翻牌之後這個人坐在大盲的前面還是後面。',
    sections:[
      {title:'先把所有開池位置換一遍',paragraphs:[
        '前面一開一跟，其他人都棄牌，輪到大盲。讓開池的人從 UTG 一路換到 BTN，平跟的人可以坐在他後面任何一個位置。光是這個問題，100bb 就有 21 組可以看。',
        '其中六組是小盲跟，大盲的 72s 六組全部跟注。剩下十五組，小盲都已經棄牌了。換成前面任何一位平跟，72s 竟然全部棄牌。',
        '這個規律可以幫你記住分界的位置，還要看離分界有多遠。小盲跟，BTN 開那桌跟注比棄牌多約 0.205bb，UTG 開卻只多 0.002bb。頻率都寫全部跟注，後面那桌幾乎打平。'
      ],chart:chart('100bb，大盲拿 72s，哪幾組的打法相同？',suitedSeven,
        '每一桌都把開池位置和平跟位置固定。這裡算的是座位組合，沒有估計哪一種牌局在比賽裡出現得多。',['fold','call'],' 桌')},
      {title:'換成 BTN 跟，多半個盲的底池差多少？',paragraphs:[
        'UTG 開，BTN 跟，小盲棄牌。2.3bb 加 2.3bb，另外有大小盲和合計 1bb 的前注。大盲眼前是 7.1bb，補 1.3bb，最後共 8.4bb。',
        'UTG 開，小盲跟。這次小盲本來就放了 0.5bb，他只要再投 1.8bb 就算跟足。眼前的錢變成 6.6bb，大盲再補 1.3bb，最後共 7.9bb。',
        '假如之後沒人再下注，兩桌分別需要拿回約 15.48% 和 16.46% 的底池才打平。前一桌占了將近 1% 的便宜。可是後手還有 97.7bb，這手不會每次都免費發完五張牌。'
      ],chart:chart('假設跟完不再投錢，需要分到多少底池？',()=>defending.slice(1).map((id,i)=>{
        const n=nodes[id],due=squeezeOpening(n).price-1;
        return [i?'小盲跟':'BTN 跟',round(100*due/(n.pot+due),2)];
      }),'兩桌都沒有再加注的人了。把這個價格記下來，下一步要看能不能順利把勝率換成籌碼。')},
      {title:'小盲原本就跟得比較寬嗎？',paragraphs:[
        'UTG 開池，BTN 約 18.2% 平跟，小盲約 14.1% 平跟，反而是 BTN 比較寬。再多放一個早一點的位置 LJ，跟注只有約 6.8%。',
        '看 QQ 以上和 AK。LJ 跟進來約 9.87 組，BTN 有 11.67 組。照組數看，BTN 的強牌還比較多。但除以各自跟到這裡的牌，LJ 這批強牌占比卻超過 BTN 兩倍。',
        '小盲拿 KK 以上和 AKs 全加注，AKo 約 35% 跟，QQ 約 18% 跟，合計只留下 5.28 組。扣掉 72s，最上面這批強牌只占約 3%。再往下一格一格看到 88，結果就有點不同。'
      ],chart:chart('扣掉 72s，這兩批牌各占平跟範圍多少？',()=>callers.flatMap(s=>{
        const id='d100-UTG-'+s+'-2';
        return [[s+' 的 QQ 以上和 AK',density(id,'72s',['AA','KK','QQ','AKs','AKo'])],
          [s+' 的 88 到 JJ',density(id,'72s',['88','99','TT','JJ'])]];
      }),'72s 沒有擋到這兩批牌，但會擋掉 77、22 和部分同花牌，所以每一家的分母都要重算。','call','%',2)},
      {title:'只算攤牌勝率，仍然會選到另一桌',paragraphs:[
        '拿 72s 遇到 88，兩張底牌都比人家的口袋對小。現在看 88 到 JJ，小盲的平跟裡約占 9.78%，比 BTN 的 6.77% 還多。單獨對上 BTN 的平跟，72s 約有 33.47% 權益。換成只對小盲，反而降到 32.38%。',
        '同樣拿一張 2，把另一張換成 3，32s 對這兩家的攤牌權益都再低一點。可是回到完整牌局，32s 在這兩桌都值得跟，連最早的 LJ 平跟也一樣。'
      ],chart:chart('暫時只對平跟那一家，兩手牌的單挑攤牌權益',()=>callers.flatMap(s=>['72s','32s'].map(h=>[
        h+' 對 '+s,equity('d100-UTG-'+s+'-2',h,'C')
      ])),'這是扣掉自己手牌後的單挑試算。前面還有 UTG，不能拿這兩個人的勝率直接去比上一張跟注成本。')},
      {title:'都只補 1.3bb，32s 還多買到什麼？',paragraphs:[
        'BTN 平跟，大盲對兩家都沒位置。小盲平跟，大盲對其中一家有位置。現在回頭看 72s，雖然所需勝率高了將近 1%，單挑小盲的權益又比較少，跟注的 EV 還是比較好。要算其中多少來自位置，得把範圍固定再解一次。',
        '再看 32s。從 A 排到 5，從 2 排到 6，兩種順子都能同時用到 3 和 2。換成 72s，從 2 數到 7 已經有六個點數，兩張牌無法同時用在一條順子裡。想要把一張小牌留在跟注範圍，多出來的成順機會也值得算進去。'
      ],chart:chart('回到原來的牌局，大盲跟注比棄牌多賺多少？',()=>defending.flatMap((id,i)=>['72s','32s'].map(h=>[
        callers[i]+' 跟，'+h,callEV(id,h)
      ])),'兩手都可能做出小同花。比較額外能做成的強牌，就比較容易理解為什麼原本攤牌勝率少了一點，反而更值得跟注看翻牌。','call','bb')},
      {title:'同樣是 UTG 開、小盲跟，改成 80bb 呢？',paragraphs:[
        '這次 72s 約 91% 棄牌，跟注 EV 卻只從 100bb 的 0.002bb 變成接近零。50bb、60bb、80bb 和 100bb 這四桌，平跟和棄牌的差距都在 0.002bb 左右或更小。',
        '如果對手不太拿中等牌力在小盲跟，先回去看他的平跟範圍裡剩下多少強牌。這種本來就打平的 72s 可以優先檢討。換成 32s，100bb 那桌跟注還有約 0.18bb，不必跟著一起放掉。'
      ],chart:chart('UTG 開、小盲跟，大盲 72s 跟注相對棄牌的 EV',()=>byDepth(low,id=>callEV(id,'72s')),
        '30bb 開 2.1bb，35bb 開 2.2bb，之後開 2.3bb。短碼跟注需要補的籌碼也較少。接近零的行動頻率會受收斂誤差影響。','call','bb')},
      {title:'最上面那張牌從 K 換成 7，哪一手追了回來？',paragraphs:[
        '回到 UTG 開、小盲先跟。要看清楚 3♠️2♠️ 多了哪一條贏法，先只拿小盲的平跟範圍來對照。翻牌 K🔷5❤️4☘️，拿 7♠️2♠️，下一張就算來 3，還是缺 A 或 6。拿 3♠️2♠️，下一張 A 或 6 都能直接成順。',
        '把 K 換成 7。32 還是雙頭順聽牌，72 卻有頂對了。對手拿 AQ，原本兩手都要想辦法追過 A high，現在 72 可以靠這一對直接贏。'
      ],chart:chart('只對小盲的平跟範圍，大盲在兩張翻牌各有多少攤牌權益？',()=>
        ['K','7'].flatMap(r=>['7','3'].map(h=>[r+' 高 · '+h+'2s',
          onFlop('d100-UTG-SB-2','C',r+'d5h4c',h+'s2s')])),
        '32 在這兩張牌面都約有三成六到三成八。72 沒中對時只剩約 16%，換成頂對卻有約 59%。先按小盲平跟比例分配花色，移除已知牌再發完轉河。這是拆開看其中一家，沒有算 UTG 的牌，也沒有假設自己一定能便宜看到河牌。',null,'%',1)}
    ],
    transfer:'如果拿到的是 7♠️2🔷，還能在小盲平跟時一起防守嗎？',
    resolution:'100bb，UTG 開、小盲跟，72o 跟注比棄牌少約 0.24bb。兩張底牌無法一起用來成花，原本就少的強牌機會又少了一段。',
    rule:'大盲要把先前的跟注分成兩類。小盲跟，少了半個盲的死錢，卻能先看到一家行動。最弱的同花牌要留到哪裡，再看是哪一家開和跟注還能賺多少。'
  },
  {
    id:'hundred-squeeze-wheel',focus:'A5s',tags:['100bb','BTN','SB','BB','A5s','A5o','阻擋','踢腳'],
    nodeIds:[lastBlind,headsUp,open,flat,response,...last.slice(0,-1)],
    focusByNode:{[flat]:'A9o',[response]:'A9o'},
    title:'小盲多跟一手，大盲的 A5s 不加了，A5o 反而開始擠壓？',
    holding:'As5s',
    intro:'BTN 開到 2.3bb，大家都有 100bb。小盲棄牌，大盲拿 A♠️5♠️ 幾乎每次加到 11.5bb。小盲如果跟了，輪到大盲，這手卻只補 1.3bb。',
    question:'如果是多了一個人，怕加注被跟注以後不好打，A♠️5🔷 應該更不想加吧？',
    feedback:'把小盲從棄牌換成跟注，A5o 的加注反而從 5.5% 變成 52%。手上的 A 同樣能擋 AA 和 AK。要解釋這個差距，得回去問多了那一張黑桃，平跟的價值多了多少。',
    sections:[
      {title:'先從四組同花和十二組不同花算起',paragraphs:[
        '先算小盲棄牌的情況。A5s 四組，99.5% 加注，約 3.98 組。A5o 十二組，5.5% 加注，約 0.66 組。兩手合起來有 4.64 組加注，大多帶著兩張同花。',
        '換成小盲跟，A5s 四組全部留下來平跟。A5o 卻有十二組乘 52%，大約 6.24 組加到 12bb。只查 A5s 這一格，會以為 solver 碰到小盲跟，就不太想拿 A5 加。兩種花色一起算，反而更多。'
      ],chart:chart('BTN 開池，大盲拿 A5 加注的比例',()=>[[headsUp,'小盲棄牌'],[lastBlind,'小盲跟']].flatMap(
        ([id,where])=>['A5s','A5o'].map(h=>[where+' '+h,rate(id,raiseCode(id),h)])),
        '分母各自是拿到這種 A5 的次數。要知道整段加注範圍有多少 A5，再乘上四組和十二組。','raise')},
      {title:'A5s 全部跟注，是因為加注不獲利嗎？',paragraphs:[
        '小盲跟進來，眼前底池有 6.6bb。大盲如果加到 12bb，還要放 11bb 進去。BTN 和小盲都放棄，當下就收下底池。要是只跟，花 1.3bb 就能保證看到翻牌。',
        '拿 A5s 加到 12bb，比棄牌多賺 1.668bb。只跟多賺 1.673bb。A5o 兩個選項都不到 0.6bb，卻也很接近。兩手都帶 A，拿 5 的花色去換掉一部分同花機會，光是跟注就少了約 1.09bb。',
        '不過，加注也同時少賺約 1.08bb。多出來的同花機會兩邊都用得到。想知道值不值得改成加注，還得比同一手牌跟與加各賺多少。'
      ],chart:chart('小盲已跟，兩手牌各自跟或加的 EV',()=>['A5s','A5o'].flatMap(h=>[
        [h+' 跟',callEV(lastBlind,h)],[h+' 加',gap(lastBlind,h,raiseCode(lastBlind),'F')]
      ]),'A5s 每次都跟，A5o 有 52% 加注。比較跟注和加注的 EV，A5s 只差 0.005bb，A5o 只差 0.001bb。這種微差會受收斂誤差影響。',['call','raise','call','raise'],'bb')},
      {title:'先把小盲手上的 A 攤開來看',paragraphs:[
        '面對 BTN 開池，小盲拿 AA 和 AK 全部先加了。看到他只跟，第一個想法可能是自己拿 A，碰上另一張 A 的時候麻煩少很多。',
        '但是小盲的 AQo 還有 58% 跟，A9o 跟了 85%，A8o 甚至跟了 94%。每一手不同花原本有十二組。就算你拿走一張 A，對方每手仍有九組，乘回平跟比例，這三手還有約 21.3 組。'
      ],chart:chart('BTN 開 2.3bb，小盲自己拿到這手牌會跟幾次？',()=>['AA','AKo','AQo','A9o','A8o'].map(h=>[h,rate(flat,'C',h)]),
        '這批是小盲原本跟進來的牌。若大盲加到 12bb，還要再經過 BTN 和小盲各自的反應，不能說這些牌全會棄牌。','call')},
      {title:'兩家裡面有一家拿到比你大的 A，機會有多高？',paragraphs:[
        '先把「比你大的 A」定義清楚。對方也是一張 A，另一張從 6 到 K，不含口袋 AA。固定自己拿 A♠️5♠️，扣掉這兩張牌，剩下的每一組手牌，一邊按 BTN 開池的比例算，一邊按小盲跟注的比例算。',
        '接著把兩家放在一起。BTN 拿 A❤️Q☘️，小盲就不可能拿 A❤️9☘️。換成 A🔷9☘️ 這個組合才成立。兩手牌只要撞到一張，就不列入分母。',
        '這樣算完，BTN 約 13.95% 有較大的 A，小盲反而有 16.81%。兩家都有的 1.76% 重複算了，扣掉以後，至少一個人有較大的 A 約 29%。換成 A♠️5🔷 再配一次，約 28.98%，幾乎一樣。'
      ],chart:chart('BTN 開、小盲跟，兩家有沒有 A6 到 AK？',()=>{
        const suited=higherAce('As5s'),offsuit=higherAce('As5d');
        return [...suited,offsuit[3]].map((v,i)=>[
          ['A5s 對 BTN','A5s 對小盲','A5s 兩家都有','A5s 至少一家','A5o 至少一家'][i],v
        ]);
      },'把同一牌型的花色視為等頻，沒有回推前面五家棄掉的牌。兩手 A5 擋到的高踢腳幾乎一樣，單靠阻擋很難解釋加注率差這麼多。',null,'%',2)},
      {title:'回到小盲棄牌的那桌，找出加注真能趕走哪些牌',paragraphs:[
        '沒有小盲平跟，這次可以直接查 BTN 如何回應大盲的 11.5bb。拿 A♠️5♠️，BTN 的 A9o 原本十二組，扣到剩九組，其中 86% 會棄牌。約 7.74 組踢腳比你好，卻能被加注打掉。剩下 14% 也沒跟，反而加回來到 24bb。',
        '如果 BTN 拿到同花的 A9 呢？剩下三組 A9s 全部跟。AQo 也沒棄牌。反過來，Q9o 雖然還沒贏 A5，兩張都比 5 大，現在十二組一起放棄，讓它們失去反超的機會。',
        '這才是這桌加注能收到的好處。多了小盲，除了尺寸改成 12bb，BTN 身後還有其他人可以跟注。不能把剛才的 86% 棄牌直接搬過去，更不能當成兩家一起棄牌的機會。'
      ],chart:chart('小盲已棄牌，大盲拿 A5s 加到 11.5bb，BTN 棄掉幾組？',()=>['A9o','A9s','Q9o','AQo'].map(h=>[
        h,round(combinations(response,'F',[h],'A5s'),2)
      ]),'用已經開池的組數扣掉大盲兩張牌，再乘上對這個尺寸的棄牌率。只看這四手，沒有把它們當作整段棄牌。','fold',' 組')},
      {title:'加深到 100bb，加注和平跟的差距反而縮小了',paragraphs:[
        '同樣 BTN 開、小盲跟。50bb 大盲的 A5s 加到 10.3bb，比平跟少 0.292bb。到 80bb 還少約 0.15bb，100bb 卻只差 0.005bb。四桌都選全部跟注，犯錯的代價卻差很多。',
        '再往下看 30bb，A5s 和 A5o 都直接推。那桌拿 A5s 直接推比只跟多約 0.10bb，A5o 也多約 0.09bb。對照 100bb 的微小差距，這裡才有理由把兩手一起改成全下。'
      ],chart:chart('大盲的 A5s，非 squeeze jam 比只跟多賺多少？',()=>byDepth(last.slice(3),id=>extra(id,'A5s')),
        '都在零以下。從 50bb 到 100bb，開池一樣是 2.3bb，擠壓的尺寸和兩家原本的範圍也在變。','raise','bb')},
      {title:'同花多賺的那一個盲注，只有中 A 時才看得到嗎？',paragraphs:[
        '大盲先跟。把 A♠️5♠️ 跟 A♠️5🔷 各自拿去對小盲的平跟範圍。翻牌 A☘️8♠️4♠️，兩手都中頂對。前者有九張還沒看見的黑桃，下一張就有機會補成最大同花。後者要轉河都來黑桃。',
        '再把 A☘️ 換成 K☘️，兩手都只剩 A high。假設小盲拿 KQ，碰上一張 5 還是落後。此時能用一張牌補到同花，跟需要兩張的差距就更明顯了。'
      ],chart:chart('只對小盲的平跟範圍，兩手 A5 的攤牌權益',()=>
        ['A','K'].flatMap(r=>['s','d'].map(s=>[r+' 高 · A5'+(s==='s'?'s':'o'),
          onFlop(flat,'C',r+'c8s4s','As5'+s)])),
        '扣掉已知牌，再按小盲平跟的組數逐一算完轉河。兩手都中 A 時，A5s 的權益高了 7.87%。兩手都沒中對的 K 高翻牌上，差距擴到 20.75%。這裡還沒算進 BTN。無論大盲平跟，或加到 12bb 後有人跟注，A5s 都有機會靠同花反超。',null,'%',1)}
    ],
    transfer:'換成小盲棄牌，還能說 A5o 比 A5s 適合加嗎？',
    resolution:'BTN 單獨開，大盲的加注重心又回到 A5s。A5o 加或跟的 EV 在這桌也幾乎一樣，不能把混合的方向當成哪一手一定要加。',
    rule:'同一組點數，先比較兩種花色各自跟和加的價值，再把四組與十二組加回範圍。遇到小盲跟，就把他沒拿去 3bet 的中等踢腳留下來算一次。'
  },
  {
    id:'hundred-squeeze-ace-king',focus:'AKo',tags:['100bb','UTG+1','LJ','SB','AKo','QQ','JJ','squeeze jam','跟注門檻'],
    nodeIds:[small,'c100-UTG+1',earlier,...squeeze.slice(0,-1),'br-d100-UTG-UTG+1-2-C-F-F-F-F','br-d100-CO-BTN-2-C'],
    title:'小盲推 100bb，為什麼留下 AKo 和 QQ，卻沒有 AKs？',
    holding:'AsKd',
    intro:'UTG+1 開 2.3bb，LJ 跟，接著都棄牌到小盲。小盲有 100bb，拿 A♠️K🔷，約三分之一直接推滿。同花的 A♠️K♠️ 卻全部只加到 11.5bb。',
    question:'如果換成 LJ 拿 JJ，小盲真的推了 100bb，你會覺得他是拿什麼牌讓你這麼難跟注全下？',
    feedback:'這一桌小盲的全下只有 AKo 和 QQ。拿 JJ 跟注全下，對前者有一點領先，遇到後者卻落後很多。先找出這個全下到底多常出現，再把每手牌真的占幾組算進去。',
    sections:[
      {title:'推三分之一，和幾乎看不到全下，可以同時成立',paragraphs:[
        '一副牌有 1,326 組手牌。AKo 十二組，33% 全下，等於 3.96 組。QQ 六組，19.5% 全下，等於 1.17 組。合起來約 5.13 組，整段手牌只占約 0.39%。',
        '而且這還是 100bb 的 56 組一開一跟裡，squeeze jam 比例最高的一桌。41 組完全沒推。另十五組有推，全部在盲位，其中六組連千分之一都不到。',
        '前兩家換成 CO 和 BTN，小盲的 AKo 就只加到 11.5bb，直接推會少賺約 0.44bb。把最特別的一桌拿來當成 100bb 的標準做法，就會剛好學反。'
      ],chart:chart('100bb，哪些位置還有 squeeze jam？',shovingSeats,
        '每組位置只問有沒有任何全下。非盲位共 20 組、小盲 15 組、大盲 21 組，各組出現的機會不同。','jam',' 桌')},
      {title:'退回 80bb，AKo 反而只推了不到一成',paragraphs:[
        '固定 UTG+1 開、LJ 跟、小盲拿 AKo。30bb 全部直接推，50bb 約七成，60bb 剩四成多，80bb 到了 8.6%。再多二十個大盲，卻回到 33%。',
        '先看另外一條路。80bb 只能棄牌、加到 10.7bb 或直接推。100bb 可以加到 11.5bb，也可以平跟。100bb 的 AKo 仍然沒有平跟，不過兩套解允許整段範圍走的路已經不同。'
      ],chart:chart('同一組位置，小盲拿 AKo 的全下率',()=>byDepth(squeeze,id=>rate(id,'RAI','AKo')),
        '60bb 和 80bb 沒有提供平跟。短碼的開池尺寸也有變動，別把最後兩點的反彈全歸給籌碼變多。','jam')},
      {title:'強一點和弱一點的牌，為什麼都想留下後手？',paragraphs:[
        '100bb 拿 AKo 推，比加到 11.5bb 少約 0.003bb。QQ 少約 0.008bb。這種差距很小，頻率可能受收斂誤差影響。AKs 推則少約 0.29bb，AA 更少將近 4bb。',
        '拿 AA，很希望有人用 QQ 或 AK 繼續加，也希望 AQs、KQs 有機會留下來跟注。拿 AKs 就算只加到 11.5bb 被跟，兩張同花還能一起做出最大的同花。推滿等於先放棄跟對方在後面幾街繼續拿價值的機會。',
        '往下換 JJ，與其推還不如只加，差了約 2.54bb。它既沒有 A 和 K 去擋 AA、KK，遇到 QQ 也很難反超。AA、KK 加到 11.5bb，往下的 JJ 也加到 11.5bb。夾在中間的 QQ 和 AKo 才會拿來推。把全下範圍和另兩邊放在一起，就能看出它去極化的特徵。'
      ],chart:chart('小盲從加到 11.5bb 改成直接推，EV 怎麼變？',()=>['AKo','QQ','AKs','JJ','AA'].map(h=>[
        h,gap(small,h,'RAI',raiseCode(small))
      ]),'AA 全下仍然比棄牌多賺約 20.38bb。這裡的負值代表改成加到 11.5bb，還能多賺將近 4bb。','jam','bb')},
      {title:'拿 AKo 和拿 QQ，想讓誰跟，想讓誰棄牌？',paragraphs:[
        '先看開池方。UTG+1 的 AA、KK 原本各六組。小盲拿走一張 A 和一張 K，剩下各三組。換成小盲拿 QQ，這十二組一組都沒少。',
        '再看 LJ。拿到 88、99、TT，分別有 64%、61%、49% 平跟。合計約 10.44 組，小盲無論拿 AKo 還是 QQ 都沒擋到。這一段，才是兩手牌想要不同結果的地方。',
        '假設只剩 LJ 一個人考慮跟不跟。拿 AKo，對方把原本還稍微領先的口袋對棄牌，當然很划算。換成 QQ，很希望同一手牌跟。兩手牌混在一起推，LJ 能不能跟，就要看碰到 QQ 的機會有多大。'
      ],chart:chart('扣掉小盲的牌，兩家各自還有幾組口袋對？',()=>[
        ['c100-UTG+1','R2.3','UTG+1 的 AA、KK',['AA','KK']],
        [earlier,'C','LJ 的 88 到 TT',['88','99','TT']]
      ].flatMap(([id,action,label,pairs])=>['AKo','QQ'].map(h=>[
        h+' 對 '+label,round(combinations(id,action,pairs,h),2)
      ])),'分別按開池和平跟的頻率加權。兩家分開算，沒有把原本肯花 2.3bb 的口袋對都當成願意跟 100bb。',null,' 組')},
      {title:'現在讓大盲和開池方都棄牌，換到 LJ',paragraphs:[
        '假設你在 LJ 拿 JJ，對手的 AKo、QQ 都沒擋到。十二組 AKo 乘上 33%，還有 3.96 組。改拿 A♠️K🔷，對面現在有幾組 AKo？',
        '三張 A 配三張 K 共九組。A❤️K❤️、A☘️K☘️ 兩組同花要拿掉，剩七組不同花。再乘上 33%，結果只有 2.31 組。QQ 卻仍然是 1.17 組。'
      ],chart:chart('LJ 拿不同底牌，小盲還有幾組全下？',()=>['JJ','AKo'].flatMap(h=>['AKo','QQ'].map(k=>[
        h+' 對 '+k,round(combinations(small,'RAI',[k],h),3)
      ])),'拿 JJ，對面約 23% 是 QQ。自己拿 AKo，這個比例上升到約 34%。你擋掉了不少同樣拿 AKo、經常和自己平分底池的組合。','jam',' 組')},
      {title:'先看 LJ 哪些牌會走到這裡',paragraphs:[
        'LJ 第一輪面對 2.3bb，拿 AKo 約 45% 平跟，JJ 約 47%，TT 約 49%。這幾手都可能坐在這裡。AKs 卻全加到 8bb，不能因為它跟注全下的勝率看起來好，就把它算成 LJ 平跟後可以跟注全下的牌。',
        '現在大盲已棄牌，UTG+1 也棄牌。自己補 97.7bb 就能單挑，最後兩家各放 100bb，另外有 UTG+1 的 2.3bb、大盲的 1bb 和全桌 1bb 前注。合計 204.3bb，打平門檻約 47.82%。'
      ],chart:chart('UTG+1 開到 2.3bb，LJ 各手牌第一次平跟的比例',()=>['AKo','AKs','JJ','TT'].map(h=>[
        h,rate(earlier,'C',h)
      ]),'這張圖只確認跟到這裡的可能性。小盲推滿以後，LJ 要不要再跟 97.7bb 是另一個問題。','call')},
      {title:'拿 JJ、TT 和 AKo，各算一次跟注全下勝率',paragraphs:[
        '用小盲的全下範圍做單挑試算。JJ 對 AKo 估計有 56.81%，對 QQ 只有 18.03%。一邊乘上 3.96，另一邊乘上 1.17，加起來再除以 5.13，約有 47.97%。',
        'TT 約 48.11%，AKo 約 47.68%，三手都貼著打平門檻。QQ 就不同了。自己拿走兩張 Q，小盲的 QQ 只剩一組，乘回推的頻率剩 0.195 組，大部分時間都能對上 AKo，權益一下子升到約 56.57%。'
      ],chart:chart('LJ 補 97.7bb，比棄牌多賺或少賺多少？',()=>['99','TT','JJ','AKo'].map(h=>{
        const eq=versus(small,h,'RAI').eq;
        return [h+'（'+round(eq*100,2)+'%）',callAgainstShove(eq)];
      }),'正值代表跟注比棄牌多賺。每對牌型用 25 萬次模擬估計，沒有回推棄牌者手上的牌。差距小到一兩個千分點時，抽樣誤差就值得考慮。這裡沒有 LJ 的實際跟注全下解。','call','bb')},
      {title:'對方拿 QQ 多推一點點，夠不夠改變 JJ 的決定？',paragraphs:[
        '把其他條件固定，只把小盲的 QQ 從 1.17 組改成 1.27 組。六組 QQ 各多推約 1.67% 而已。用新的權益乘上 204.3bb，扣掉 97.7bb，JJ 跟注全下的試算從多約 0.29bb 變成少約 0.88bb。',
        '所以碰到這個全下，最值得追問的是他會把哪些大對子放在這裡。換成 UTG 開、UTG+1 跟，小盲那一小段全下甚至是 AKo 和 KK，已經不能沿用前一桌的兩手牌了。'
      ],chart:chart('小盲只改動 QQ，LJ 拿 JJ 跟注比棄牌多多少？',changeQueens,
        '每次都固定 AKo 的 3.96 組，再把兩種牌的比例重新算過。這是調整對手打法的試算，沒有讓其他人一起重新求解。','call','bb')}
    ],
    transfer:'如果開池的 UTG+1 已經跟注小盲的全下，還能拿 47.82% 當成 LJ 的門檻嗎？',
    resolution:'不行。底池和對手都變了，還需要知道 UTG+1 用哪些牌跟進來。原本針對小盲一家的單挑權益不能再用。',
    rule:'遇到很少出現的大額全下，先查自己的牌能不能走到這一步。接著扣掉手上的牌，找出哪一手大對子多推一點，就足以改變跟注的價值。'
  }
].map(lesson=>withSqueezeStudy({...lesson,tags:['Chip EV','擠壓','squeeze',...lesson.tags]}));
