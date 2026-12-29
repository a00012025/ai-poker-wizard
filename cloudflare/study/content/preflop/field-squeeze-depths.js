import nodes from '../../data.js';
import {squeezeOpening} from '../../coverage.js';
import {gap,handEV} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {handFrequency} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';
import {eitherPlayerHas} from './joint-folds.js';
import {percent} from '../core/defence-ranges.js';

const first='br-d50-UTG-UTG+1-2-C',button=first+'-F-F-F',blind=button+'-F-F';
const prior='br-d40-UTG-UTG+1-2-C-F-F-F',later='br-d50-UTG-LJ-2-C-F-F';
const depths=[30,35,40,50];
const kings=['sq30-CO-SB-BB','br-d35-CO-SB-2-C','br-d40-CO-SB-2-C','br-d50-CO-SB-2-C'];

// Seat triples survive ID changes and changing opening prices. Keep IDs
// here, never decoded hands. An unavailable action has no frequency.
function trios(){
  const rows=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!depths.includes(n.depth))continue;
    const start=squeezeOpening(n);
    if(!start)continue;
    const key=start.seats+'-'+n.actor;
    if(!rows.has(key))rows.set(key,{});
    rows.get(key)[n.depth]=id;
  }
  return Array.from(rows.values());
}

function menus(){
  const rows=trios();
  const offered=rows.filter(r=>nodes[r[50]].actions.some(a=>a.code==='C')).length;
  return [['能平跟',offered],['未提供',rows.length-offered]];
}

function falling(){
  const rows=trios(),jam=id=>nodes[id].actions.find(a=>a.jam).freq;
  return depths.slice(1).map((d,i)=>[depths[i]+' 到 '+d,rows.filter(r=>jam(r[d])<jam(r[depths[i]])).length]);
}

function tens(){
  const rows=trios();
  return depths.map(d=>[d+'bb',rows.filter(r=>{
    const n=nodes[r[d]],jam=n.actions.findIndex(a=>a.jam);
    return handFrequency('TT',n.hands.TT)[jam]>.5;
  }).length]);
}

export const squeezeDepths=[
  {
    id:'field-squeeze-menu',title:'UTG 開、UTG+1 跟，BTN 的 99 為什麼到了 50bb 全部加注？',
    focus:'99',tags:['Chip EV','50bb','40bb','擠壓','squeeze','UTG','UTG+1','LJ','BTN','BB','99','解樹'],
    nodeIds:[button,prior,later,blind,'d50-UTG-UTG+1-2','d50-UTG-LJ-2',first,first+'-F',first+'-F-F',button+'-F',
      'c40-UTG','c50-UTG','d40-UTG-UTG+1-2'],
    holding:'9s9d',
    intro:'50bb，UTG 開到 2.3bb，UTG+1 跟，中間都棄牌。你在 BTN 拿 9♠️9🔷。40bb 的同一桌，99 有 81% 平跟。現在多了 10bb，原解突然每次都加到 8.1bb。若你想把這手記成「愈深愈該擠」，先找找平跟值多少。',
    question:'一手牌的範圍圖上沒有綠色，怎麼分辨是平跟不划算，還是根本沒有拿平跟來算？',
    feedback:'打開這手的可選動作，只有棄牌、加到 8.1bb 和全下。沒有平跟的 EV。可以說加到 8.1bb 贏過棄牌和推，單靠這桌沒辦法知道它能不能贏過跟注。',
    sections:[
      {title:'沿著前兩家的行動，逐一換到後面的座位',paragraphs:[
        '先看這桌到底解了哪些選擇。解樹就是求解時容許玩家採取的各種動作，以及每一步之後可以怎麼繼續。實戰規則允許的動作，未必每一份解都有放進去。',
        '固定 50bb、UTG 開、UTG+1 跟。接下來從 LJ、HJ、CO、BTN 到小盲，依序假設前面其他人都棄牌。這五個位置都只有棄牌和兩種加注。一直到大盲，才重新出現平跟。',
        '8 人桌一開一跟，輪到第三家作決定，總共能排出 56 組位置。逐一看過這 56 組，50bb 少了平跟選項的正是剛才五組。這組解裡，棄牌到非盲位時不能只下 1bb 入池，和有人開到 2.3bb 後可不可以跟，是兩件分開的事。'
      ],chart:chart('50bb 的 56 種位置，第三家有幾種情況能平跟？',menus,
        '每種位置只算一次。未提供的五組都集中在最早兩席先入池。這裡沒有資料可以判斷求解時為何採用這種限制。',null,' 種',2)},
      {title:'只能加注或棄牌，88、99 和 TT 要從哪裡開始加？',paragraphs:[
        '回到 BTN。99 加到 8.1bb 值 0.085bb，棄牌為零，直接推虧 0.860bb。只看這三個選項，加到 8.1bb 最賺。別看到一整格深紅色，就以為它能多賺一大筆。',
        '換成 88，約 22% 會加到 8.1bb，其餘棄牌。加到這個尺寸只比棄牌多賺 0.001bb，差距可能來自收斂或四捨五入。再看 TT，跟 99 一樣每次都加到 8.1bb，這次比棄牌多賺 0.959bb。',
        'TT 和 99 在範圍圖裡都是整格深紅，改成推 50bb 卻有很大差別。TT 還能賺 0.161bb，雖然比加到 8.1bb 少賺 0.798bb，仍贏過棄牌。99 直接推卻連棄牌都比不上。'
      ],chart:chart('只有兩種加注可選時，BTN 加到 8.1bb 比棄牌好多少？',()=>['22','ATs','88','99','TT'].map(h=>
        [h,gap(button,h,'R8.1','F')]),'ATs 加注已經是負值，所以這份解裡全部棄牌。它若能先跟 2.3bb 會怎麼打，仍是另一個問題。','raise','bb')},
      {title:'換到能平跟的兩桌，原本擠壓的牌怎麼分配？',paragraphs:[
        '先固定三個位置，把碼量調成 40bb。UTG 一樣開到 2.3bb，UTG+1 跟，BTN 這次可以平跟。99 平跟的 EV 是 1.058bb，略高於加到 8bb 的 1.052bb。',
        '再把碼量調回 50bb。UTG 開池，這次 UTG+1 棄牌、LJ 平跟。BTN 照樣可以擠到 8.1bb，也有 2.3bb 的平跟。99 有 77.6% 跟、22.4% 加，兩個 EV 都是 1.232bb。',
        '兩桌平跟都很賺，但第一桌少了 10bb，第二桌換了跟注方。即使看到這些平跟的 EV 都高過 0.085bb，也不能據此判斷原本 50bb 那桌平跟會比加到 8.1bb 好。'
      ],chart:chart('BTN 平跟的 EV，只列確實有平跟的兩桌',()=>['22','99','TT'].flatMap(h=>[prior,later].map(id=>
        [nodes[id].depth+'bb '+h,handEV(id,h,'C')])),
        '40bb 是 UTG+1 跟，50bb 是 LJ 跟。連最小的 22 在兩桌都能平跟，原題卻連這個選項的價值都沒算。','call','bb')},
      {title:'換了一個跟注方，究竟換了多少強牌？',paragraphs:[
        '都留在 50bb，回到 UTG 剛開完。UTG+1 拿 QQ 有 62% 跟，JJ 有 81.6% 跟。若他棄牌，LJ 拿 QQ 只跟 35.4%，JJ 跟 67%。把 KK 和 AA 一起算進來，前一位有約 9.86 組大對，後一位約 6.14 組。',
        '再看兩高張。UTG+1 的 AKo 有 75.2% 平跟，AKs 也留了一小部分。兩種 AK 合計 9.4 組。換成 LJ，AKs 全部先加走，AKo 約一半跟，合計約 6.05 組。BTN 的兩張 9 一組都擋不到。',
        '這幾手已經足以說明，換成 LJ 跟的那桌可以幫忙想問題，卻不能代替原題。連後面的人可以怎麼加、怎麼跟，都可能影響 UTG+1 願意先拿什麼牌進來。'
      ],chart:chart('50bb，兩位跟注方各自帶進來的 JJ 以上和 AK',()=>[['JJ 以上',['AA','KK','QQ','JJ']],['AK',['AKs','AKo']]].flatMap(([label,list])=>
        ['UTG+1','LJ'].map(s=>[s+' '+label,round(combinations('d50-UTG-'+s+'-2','C',list))])),
        '只看第一次平跟。這些是各家原先拿來跟注的組合數，尚未換算占整個範圍的比例，也沒有假設它們都跟注全下。','call',' 組')},
      {title:'同樣前兩家都沒換，大盲卻可以跟',paragraphs:[
        '回到 UTG 開、UTG+1 跟，現在棄牌到大盲。大盲拿 99 只要補 1.3bb，後面沒人能再加。這時約 99% 平跟，剩下加到 10.4bb。平跟的 EV 是 2.053bb，加到 10.4bb 有 2.021bb。',
        '22 更清楚。BTN 那三個選項裡，兩個加注都虧，所以棄牌。大盲的 22 卻能用跟注賺 1.626bb。先檢查有沒有這條路，再看走這條路的價格和翻後位置，才能分辨哪些條件會影響平跟和擠壓的取捨。'
      ],chart:chart('原本兩家入池，50bb 大盲各手牌的平跟 EV',()=>['22','88','99','TT'].map(h=>[h,handEV(blind,h,'C')]),
        '大盲是同一對開池方和跟注方之後，這個深度唯一能讀到平跟 EV 的位置。這些收益仍然不能填到 BTN。','call','bb')},
      {title:'如果覺得 99 變得比較強，能不能先用前兩家的牌驗算？',paragraphs:[
        '有一個解釋可以先檢查。也許 50bb 這一桌，UTG+1 常把大對加走，現在前面兩家比較少有人能拿著比 99 強的對子等你擠壓。',
        '固定自己手上的 9♠️9🔷，把 UTG 開池和 UTG+1 平跟的牌配在一起，排掉重複出現的底牌。只要有一家拿到 TT 以上就算一次，兩家同時拿到也只算一次。先比較同樣的位置從 40bb 加到 50bb，最後才換 LJ 跟。'
      ],chart:chart('BTN 拿 99，擠壓以前至少一家有 TT 以上的估計機率',()=>
        [[40,'UTG+1'],[50,'UTG+1'],[50,'LJ']].map(([d,c])=>[d+'bb · '+c+' 跟',
          percent(eitherPlayerHas('d'+d+'-UTG-'+c+'-2','9s9d',h=>['AA','KK','QQ','JJ','TT'].includes(h)))]),
        '同一組位置都接近四次遇到一次。換成 LJ 跟，這批大對反而略少，BTN 卻又以平跟為主。大對多少說不通這個轉折，回頭確認哪些動作有被放進解裡，才知道兩桌能比到哪裡。')},
    ],
    transfer:'如果賽後看到自己在原題跟了 99，可以照著這一格記成少賺 0.085bb 嗎？',
    resolution:'0.085bb 是加到 8.1bb 和棄牌的差。這手實際選的是跟，得找到同碼量、同位置而且有開放平跟的解，才能拿它和最佳行動比。',
    rule:'看見一手牌從混合變成純加注，先核對可選動作。未提供的路線沒有 EV，不能拿零代替，也不能把隔壁那桌的收益補進來。'
  },
  {
    id:'field-squeeze-depth',title:'56 種位置的全下率都降了，大盲的 KTs 卻從全部跟注變全部直接推',
    focus:'KTs',tags:['Chip EV','30bb','35bb','40bb','50bb','擠壓','squeeze','CO','SB','BB','KTs','TT'],
    nodeIds:[kings[3],kings[2],kings[1],kings[0],...depths.map(d=>'d'+d+'-CO-SB-2'),'c40-CO','c50-CO',
      ...[40,50].flatMap(d=>['co','sb-fold','sb-call'].map(s=>'course-sq'+d+'-'+s))],
    focusByNode:{'d40-CO-SB-2':'KJs','d50-CO-SB-2':'KJs'},
    holding:'KsTs',
    intro:'CO 開到 2.3bb，BTN 棄牌，小盲跟。你在大盲拿 K♠️T♠️，面前 6.6bb，補 1.3bb 就能看牌。40bb 原解全部平跟。多了 10bb，本來願意直接推的牌少了一大半，KTs 反而每次都推。這四組是怎麼擠進來的？',
    question:'若想把「籌碼加深，減少全下」當成復盤原則，從原本最常推的牌往下刪，會漏掉什麼？',
    feedback:'40bb 換到 50bb，8 人桌全部 56 種位置搭配的整體全下率都下降。可是全下範圍縮小的同時，也會換牌。先用 TT 看哪些位置少推，再看一個連平跟的 EV 都變好、卻改成全部直接推的例子。',
    sections:[
      {title:'先把三個座位一一對上',paragraphs:[
        '8 人桌選三個位置，按行動順序，第一個人開、第二個人跟、第三個人考慮擠壓，其餘已經輪過的人都棄牌。八個位置取三個，共有 56 種搭配。30、35、40、50bb 各看一次，合計 224 個翻前決定。',
        '每次只拿相同的三席互比。30bb 到 35bb，56 組裡有 51 組的全下比例下降。35bb 到 40bb 有 52 組下降。到了 40bb 換 50bb，這次一組例外都沒有。',
        '這裡看的是第三家整體拿多少牌推，每組位置只記一次上升或下降。實戰當然不會一樣常遇到這 56 種情況。從 30bb 到 40bb，開池尺寸依序是 2.1、2.2 和 2.3bb。40bb 和 50bb 雖然都開 2.3bb，能用的 squeeze 尺寸和有沒有平跟選項也不盡相同。'
      ],chart:chart('每次加深，56 組位置有幾組整體全下率下降？',falling,
        '50bb 有五組沒有平跟選項。只看其他 51 組，40bb 到 50bb 依然全部少推。這是已收錄的對稱碼量解，沒有拿現場出現次數加權。','jam',' 組',2)},
      {title:'拿 TT 追一次，少推的六組牌去了哪裡？',paragraphs:[
        '先挑一手容易一路套用的 TT。30bb 時，56 組裡有 52 組拿 TT 推的頻率超過一半。到了 50bb，只剩 13 組。先看各桌六組 TT 的打法，有超過三組拿來推，這一桌就算一次。',
        '挑出 CO 開、小盲跟、大盲決定。大盲的 TT 在 30bb 全部直接推，35bb 還有約 82% 推，40bb 有 66.5% 推。到了 50bb 全部加到 10.3bb，沒有一組平跟。',
        '若只記得少推，把 50bb 的 TT 改成補 1.3bb，跟注有 3.933bb，卻會放掉加到 10.3bb 的 7.285bb，差 3.352bb。就算這次仍照舊推，還有 7.020bb。這一桌，拿 TT 改成平跟，損失的 EV 比直接全下還多。'
      ],chart:chart('各深度的 56 組位置，TT 有幾組搭配過半直接推？',tens,
        '超過一半只是用來追蹤範圍變動的切點。跨過這條線不等於兩個尺寸的 EV 一定差很多。','jam',' 組')},
      {title:'同一桌，剛好有四組新的全下',paragraphs:[
        '固定 CO 開池、小盲平跟。大盲在這四個深度都能平跟、加注或全下。30bb 和 35bb 分別面對 2.1bb 和 2.2bb，40bb 和 50bb 都面對 2.3bb。選擇加注且保留後手，四桌依序能加到 8.1、8.9、9.7 和 10.3bb。',
        '從 40bb 走到 50bb，大盲的全下從 8.13% 降到 3.13%。剛才的 TT 全離開，AJs 也從 83.5% 推變成全加到 10.3bb。T9s 則有 67.2% 回到跟注。光是這三手，離開全下的牌就去了兩個地方。',
        'KTs 在前三桌都只跟。一直到全下範圍最窄的 50bb，四組 KTs 反而全部進去。假如你的作法是把 40bb 的推牌表縮到原來一半，不論從哪一端開始刪，都找不到這四組。'
      ],chart:chart('固定 CO 開、小盲跟，大盲整段範圍有多常全下？',()=>kings.map(id=>[nodes[id].depth+'bb',rate(id,'RAI')]),
        '大盲的整體全下範圍每次都縮小。單看最後一桌的 3.13%，很難看出裡面有 KTs，卻沒有一組 TT。','jam')},
      {title:'平跟沒有變差，為什麼還要推？',paragraphs:[
        '40bb 的 KTs 平跟有 1.455bb，推只有 1.239bb。50bb 平跟漲到 1.578bb，推卻漲到 1.663bb。兩桌相較，平跟多賺 0.123bb，全下的 EV 卻增加 0.424bb。',
        '再把加到 10.3bb 放回來，KTs 只賺 1.524bb，比直接推少 0.139bb。和剛才的 TT 放在一起看，兩手都值得加注，卻各自想用不同的尺寸。',
        '換成 KJs，推能賺 1.945bb，比 KTs 還多，但跟也有 1.948bb。原解有 95% 會跟，兩條路只差 0.003bb，可能只是收斂或取整誤差。再看 KQs，這手每次都加到 10.3bb，比直接推多賺 0.152bb。'
      ],chart:chart('大盲 KTs 直接推，比平跟多賺多少？',()=>kings.map(id=>[nodes[id].depth+'bb',gap(id,'KTs','RAI','C')]),
        '從 40bb 的負 0.216bb 走到 50bb 的正 0.085bb。跟和推的相對價值確實換了方向，這次不只是顏色換了。','jam','bb')},
      {title:'哪些原本會贏你踢腳的牌，這次更常先跟進來？',paragraphs:[
        '回到小盲。40bb 面對 CO，KJs 有 41% 直接推，另有 47.5% 平跟。到了 50bb，這手有 99.2% 先跟。你拿走 K♠️，剩三種花色。用開池後的平跟頻率估算，KJs 從約 1.43 組變成 2.98 組。',
        '把不同花 KJ 一起加進去，40bb 約 6.78 組，50bb 約 7.79 組。若翻牌 K🔷6☘️2❤️，KTs 會輸給這批牌。大盲全下後，CO 拿 KJs 在 40bb 每次跟，50bb 只剩約 5% 跟。CO 棄牌以後，小盲的 KJs 約從 86% 跟降到 2%。兩人的 KJo 在這兩種情況則都棄牌。',
        '再換成 KQs，兩人都不會棄。對小盲還要多想一步，前面是在 CO 棄牌後看他的決定。如果 CO 跟注，小盲拿 KQs 在 40 和 50bb 反而都會棄牌。要解釋大盲推 KTs 多賺的 0.424bb，不能只看能不能打掉 KJ，也要把其他組合與三個人都全下的情形一起算進去。'
      ],chart:chart('扣掉 KTs，小盲在兩個深度先跟進來的組合',()=>['KJ','KQ','AT'].flatMap(ranks=>[40,50].map(d=>
        [d+'bb '+ranks,round(combinations('d'+d+'-CO-SB-2','C',[ranks+'s',ranks+'o'],'KTs'))])),
        '圖裡已經扣掉自己的底牌，同花和不同花合計。這是小盲第一次平跟的組數，面對全下的跟注率要另外算。','call',' 組',2)},
      {title:'平跟進去中一張 K，真的愈深愈怕輸踢腳？',paragraphs:[
        '留在大盲，假設拿 K♠️T♠️ 跟，翻牌 K🔷6☘️2❤️。這次把 CO 和小盲兩家都算進來。先找 AK、KQ、KJ 這三種贏我們踢腳的牌，把同花和不同花都算進去。',
        '自己拿走一張 K，公共牌再用一張。兩位對手若剛好都拿 K，只能分到剩下那兩張。按開池和跟注的比例配出所有不重複的組合，再看至少有一人拿到上面三種牌的機率。'
      ],chart:chart('大盲平跟，翻牌 K62 至少一家拿著更好踢腳的 K',()=>
        [40,50].flatMap(d=>['T','9'].map(k=>{
          const better=k==='T'?['AK','KQ','KJ']:['AK','KQ','KJ','KT'];
          return [d+'bb · K'+k+'s',percent(eitherPlayerHas('d'+d+'-CO-SB-2','Ks'+k+'sKd6c2h',
            h=>better.includes(h.slice(0,2))))];
        })),'兩桌拿 KTs 都在 11% 左右。換成更容易輸踢腳的 K9s，50bb 卻是全部跟注。這裡只算踢腳，沒有算兩對或暗三條。想用推牌解決踢腳問題，得先看這一推能不能讓那些牌退出，以及自己被跟注時還能靠什麼贏。')},
    ],
    transfer:'同樣 50bb，KTs 全部直接推，KJs 多半跟，那 K9s 要不要一起推？',
    resolution:'K9s 跟有 1.114bb，推只剩 0.892bb，原解全部跟注。KTs 是這一桌的特定組合，沒辦法拿來畫一條所有更小同花 K 都能推的線。',
    rule:'比較兩張範圍圖，對離開全下的牌追問它改去哪裡，再反過來找新加入的牌。兩邊都用各行動的 EV 差驗證一次。'
  },
].map(withSqueezeStudy);
