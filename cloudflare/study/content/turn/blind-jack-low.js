import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {replyPercent} from '../../reply-equity.js';
import {dealLesson} from '../../lesson-study.js';
import {madeCategory} from '../../runout.js';
import {step,duels,matchups} from '../flop/ring-single-study.js';
import {equity,faces,gain,pct,price,rate,round} from './seated-evidence.js';
import {fixedReply,replyMass} from './turn-responses.js';
import {tag,afterEight,eights,twoFlops} from './blind-jack-lines.js';
import {routes} from './blind-turn-evidence.js';

const thirds=afterEight.map(id=>id+'-vs-R3'),[limped,opened]=thirds;
const small=thirds.map(id=>id+'-vs-R8p95');
const lowTwo='8h7s',straights=['KdTh','QdTh','Th8c'];
const both=(label,read)=>routes(label,small,read);
const ten=c=>c.includes('T');
const queenTen=c=>handClass(c).startsWith('QT');
const pair=c=>madeCategory(nodes[limped].board,c)===1;
function amongCalls(id,keep){
  const calls=fixedReply(id,lowTwo).call;
  return pct(replyMass(id,lowTwo,'C',keep)/calls.mass);
}

const bottomTwo=dealLesson(limped,lowTwo,[...twoFlops,...eights,...afterEight,opened,...small],{
  id:'blind-jack-bottom-two',title:'轉牌補到最小兩對，面對四分之一池，有時加注、有時每次都跟？',
  tags:[...tag,'87o','兩對','過牌加注'],
  focusByNode:{[twoFlops[1]]:'QTo',[afterEight[0]]:'QTo',[small[0]]:'QTo'},
  holding:'8h7s',
  intro:'30bb，你在小盲拿 8❤️7♠️，limp 後跟注大盲加到 3.5bb。翻牌 J❤️9🔷7☘️，你過牌跟了 2bb。轉牌 8♠️，底池 12bb。你又過牌，大盲打 3bb。',
  question:'再想另一桌。這次你翻前直接開到 3.5bb，大盲跟。翻牌和轉牌兩家的動作都一樣。現在你會拿這兩對加注嗎？',
  feedback:'同樣是大盲連打兩街，你可能覺得翻前主動加注的那個大盲比較強。但遇到這一注，更有用的線索是他拿 QT 的時候，會不會打 3bb。',
  rule:'拿兩對考慮加注，把對手會跟的一對和順子分開。更弱的一對雖然多了幾組，若順子增加得更快，加注後你的處境反而會變差。',
  transfer:'原本大盲的 3bb 裡幾乎沒有 QT。如果你發現他拿最大順也經常這樣打，面對加注又每次跟，先減少哪一種加注？',
  resolution:'先檢查 87 這種薄價值加注。它本來就需要不少一對願意跟。多出來的 QT 不會被你打掉，連河牌發 T 也沒辦法平分。',
  sections:[
    step('先固定大盲的下注，看看自己在兩桌各能贏多少',[
      '兩家各剩 24.5bb 才發轉牌。你拿 87，對手只要有一張 T 就能成順。J9、J8、98 也都比你大。你如果想加注，得靠更弱的牌願意跟注才有價值。',
      '第一桌你在小盲先 limp，再跟注大盲的加注。面對轉牌的 3bb，你有將近 60% 權益。第二桌改成你開到 3.5bb，大盲跟注。翻牌同樣過牌跟注 2bb，轉牌也過牌面對 3bb，這次還有 56% 多。兩桌的權益差不到 4%。'
    ],'面對大盲的 3bb，8❤️7♠️ 對整個下注範圍的權益',()=>
      routes('面對 3bb',thirds,id=>pct(equity(id,lowTwo))),
      '每列的 limp 或開池，都指小盲翻前的第一個動作。'),
    step('小盲開池那桌，87 的加注全部消失',[
      '你先 limp 那桌，這組 87 大概一半跟注，另外四成多會加到 8.95bb。換到小盲開池的那桌，每次都跟注。',
      '如果加到 8.95bb，大盲只要再補 5.95bb 就能看河牌。你會希望他拿一對 J，甚至只有一對 9 都跟進來。先看他打 3bb 的時候，到底有多少手是你不希望他拿的順子。'
    ],'小盲拿同一組 87，遇到 3bb 會怎麼做？',()=>[
      ...routes('跟注',thirds,id=>rate(id,lowTwo,'C')),
      ...routes('加到 8.95',thirds,id=>rate(id,lowTwo,'R8.95'))
    ],'小盲先 limp 的那桌，還有 3.8% 會加到 12.9bb。','%',['call','call','raise','raise']),
    step('為什麼同一注裡，最大順的數量會差這麼多？',[
      '換你坐大盲。你翻前隔離加注，翻牌打 2bb 被跟。轉牌過到你，拿 Q🔷T❤️ 這組最大順幾乎每次都過牌。換成小盲開池、大盲平跟的那桌，同一組 QT 卻有 97.6% 打 3bb。',
      'K🔷T❤️ 只能湊出 J 高順，兩桌都有拿來打 3bb。現在再回到小盲，假設你拿著 87 加到 8.95bb，這些順子會有多少繼續跟？'
    ],'大盲拿兩種順子，過到他有多常打 3bb？',()=>
      ['QdTh','KdTh'].flatMap(h=>routes(h[0]+'T',afterEight,id=>rate(id,h,'R3'))),
      '前兩列是 Q🔷T❤️，後兩列是 K🔷T❤️。標示的仍是小盲翻前的動作。','%','raise'),
    step('把不同花色都加回來，第二桌光是 QT 就多出四組半',[
      '扣掉公牌和 8❤️7♠️，大盲會打 3bb 又跟注 8.95bb 的 QT，第一桌只有約 0.02 組。第二桌卻超過 4.6 組。光這個差距就幾乎等於所有帶 T 的牌多出來的組數。',
      '不過，換桌以後大盲的下注範圍也變寬了。如果多的這幾組最大順，旁邊還多了更多一對跟注，你仍然可能想加注。下一步把分母一起放進來。'
    ],'如果小盲加到 8.95bb，大盲有多少組 QT 和所有 Tx 跟注？',()=>[
      ...both('QT',id=>round(replyMass(id,lowTwo,'C',queenTen),3)),
      ...both('所有 Tx',id=>round(replyMass(id,lowTwo,'C',ten),3))
    ],'所有 Tx 已包含 QT。開池桌的 87 實際都跟注，這裡用大盲對這個加注的原解，估算改成加注會遇到什麼。',' 組','call'),
    step('大盲願意跟注的一對，沒有跟著等比例增加',[
      '先看小盲 limp 的那桌。大盲跟注後有 38.5% 是一對，有 40.94% 是帶 T 的順子。這兩類牌的比例很接近。',
      '換小盲開池那桌。跟注的一對只占 29%，帶 T 的牌反而接近 47%。還得加上比你大的兩對和暗三條。'
    ],'只看大盲平跟 8.95bb 的部分，一對和 Tx 各占多少？',()=>[
      ...both('一對',id=>amongCalls(id,pair)),...both('Tx',id=>amongCalls(id,ten))
    ],'每一桌分別以大盲平跟的總組合為分母，沒有把他棄牌或再加注的牌算進來。'),
    {...step('同樣輸給順子，河牌發 T 有沒有救？',[
      '先固定大盲拿 K🔷T❤️。你能靠剩下兩張 8、兩張 7 補到葫蘆。河牌出 T，順子就在牌面上，另外三張 T 可以平分。',
      '換成 Q🔷T❤️，河牌出 T 對方還有 Q 高順。再試 T❤️8☘️。這次能平分，卻被對手拿走一張可以成葫蘆的 8。'
    ],'8❤️7♠️ 對上三組順子，各有多少權益？',()=>
      duels(nodes[limped].board,lowTwo,...straights),
      '先發 T♠️，切換三手順子。再選一張 7，看看勝負怎麼改變。'),
      riverStudy:{board:nodes[limped].board,seats:['SB','BB'],hands:[[lowTwo],straights],initial:'Ts'}},
    step('把會棄牌的對手移開，差距變大了',[
      '一開始兩桌的權益只差不到 4%。假設你加到 8.95bb 被平跟，第一桌還有約 49%，第二桌只剩約 40%。加注會把你原本能贏的一部分牌打掉，第二桌被留下來的順子又更多。',
      '這還不能直接當成加注損失的 EV。對手棄牌時你會直接拿走底池，他有時還會再推。被跟注後，河牌還有 15.55bb 能打。'
    ],'加到 8.95bb 被跟注，87 還能分到多少？',()=>
      both('被跟後',id=>replyPercent(fixedReply(id,lowTwo).call.equity)),
      '保留對手原本的跟注策略，逐一發完合法河牌。'),
    step('最後再看實戰要避免的錯誤',[
      '小盲先 limp 那桌，87 加到 8.95bb 和跟注幾乎沒差。雖然原解有四成多加注，不需要為了重現這個比例，刻意多找一些兩對來加注。',
      '比較有影響的是第二桌。把前一桌的打法直接搬過來，每次這樣加注會比跟注少賺近半個大盲。遇到四張牌能湊順的轉牌，別只看注碼小。對手拿最大順也經常打小，薄價值加注就得更挑對象。'
    ],'加到 8.95bb 比跟注多多少 EV？',()=>routes('加注與跟注',thirds,id=>gain(id,lowTwo,'R8.95','C',3)),
    '第一桌只有 0.015bb 的差距，可能受求解收斂誤差影響。第二桌的差距大得多。','bb')
  ]
});

const half=afterEight[1]+'-vs-R6',raised=half+'-vs-R13p9';
const low='6d5d',nuts='QdTh',straightGroup=[nuts,'KdTh',low];
const straightTable=read=>faces(straightGroup,read);
const bigBlind=['9s8d','KsTc','JsJd'];

// Hold both turn policies fixed. SB always calls a shove in this exercise.
// Net EV is measured when SB first faces the half-pot bet.
function stopOnRiver(hand){
  const {actions:[fold,call,jam]}=fixedReply(raised,hand);
  const {due,final}=price(half),called=price(raised).final;
  const raise=nodes[raised].pot-nodes[half].pot;
  const stack=24.5;
  return {
    flat:final*equity(half,hand)-due,
    raise:fold.share*nodes[half].pot+call.share*(called*call.equity-raise)
      +jam.share*((nodes[eights[1]].pot+2*stack)*jam.equity-stack)
  };
}

const nineHigh=dealLesson(half,low,[...twoFlops.slice(3),eights[1],afterEight[1],raised],{
  id:'blind-jack-nine-high',title:'65 加注被跟只剩 37% 權益，為什麼反而是最大順慢打？',
  tags:['Chip EV','30bb','SB','BB','轉牌','J97','65s','過牌加注','慢打'],
  focusByNode:{[raised]:'98o'},
  intro:'30bb 盲位戰。小盲開到 3.5bb，大盲跟注。翻牌 J❤️9🔷7☘️，小盲過牌，大盲打 2bb，小盲跟。轉牌 8♠️，底池 12bb，兩家各剩 24.5bb。小盲再過牌，大盲打 6bb。',
  question:'你在小盲拿 6🔷5🔷，剛好湊到最小的順子。如果你想加到 13.9bb，希望大盲拿什麼牌跟注？拿什麼牌棄牌？',
  feedback:'98 願意多跟 7.9bb，當然很好。但你沒擋到任何一張 T。大盲的跟注範圍裡，光是帶 T 的順子就占了將近六成。為什麼還要加注？',
  rule:'比較跟注跟加注，兩邊都要想一次河牌怎麼打。拿最大順，對手多打一槍常常是好事。拿最小順，同一槍可能讓你棄掉贏家，或再多輸一筆。',
  transfer:'假設轉牌打完，兩家在河牌一定過牌。大盲面對轉牌加注時，仍照原本的頻率跟注、棄牌或全下。哪一手最想改成在轉牌就把底池做大？',
  resolution:'QT。河牌不能再下注，小盲拿最大順在轉牌加注就比跟注多賺約 4.18bb。若大盲面對轉牌加注也改成很少跟注，這個差額就要重算。',
  sections:[
    step('先把三種順子由大排到小',[
      '這個牌面帶一張 T 就有 J 高順，QT 則有 Q 高順。你拿 65，剛好能從 5 連到 9，任何一手 Tx 都贏你。',
      '大盲打半池，三手牌對上他的下注範圍都有超過一半的權益。假如要挑兩手加注，你會先選哪兩手？'
    ],'大盲打 6bb，小盲各有多少權益？',()=>
      straightTable(h=>pct(equity(half,h))),
      '從上往下看，QT 幾乎不會輸，65 只比一半多 7%。'),
    step('最強的一手，剛好是唯一每次都跟注的',[
      '小盲的 KT 幾乎每次都加到 13.9bb，65 也一樣。反倒是手上有最大順的 QT，全部跟注。',
      '先把「最大順可以慢打」放一邊。KT 比較容易理解，對方的兩對會跟注，就算他也有一張 T，通常還能平分。65 有一樣的條件嗎？'
    ],'小盲有多常加到 13.9bb？',()=>
      straightTable(h=>rate(half,h,'R13.9')),
      '這三組牌都沒有直接全下。','%','raise'),
    step('65 一加注，原本領先的牌就少了一大截',[
      '先拿 65 加注。大盲原本下注的 Tx 一手也沒棄。等他跟到 13.9bb，跟注範圍裡有將近六成是 Tx，65 只剩下約 37% 權益。',
      '拿 QT 做同一個動作，那些 T 都變成你想收費的對象。現在要解釋的有兩件事。65 加注想賺什麼？QT 能向這麼多順子拿價值，為什麼不趁現在加？'
    ],'假設都加到 13.9bb，大盲平跟後小盲有多少權益？',()=>
      straightTable(h=>replyPercent(fixedReply(raised,h).call.equity)),
      'QT 實際都跟注。這一列假設小盲改成加注，固定大盲原本的回應來算。'),
    {...step('給大盲三手牌，先發一張 T 看看',[
      '拿 65 對上 K♠️T☘️，河牌出 6 或 5 都沒用。對方已經有 J 高順。剩下三張 T 可以讓兩家平分，這就是 3.41% 權益的來源。',
      '對上 9♠️8🔷 或 J♠️J🔷 則相反。轉牌是你領先，河牌一旦公對，暗三條一定反超你。兩對還得看配到哪個點數。'
    ],'小盲拿 6🔷5🔷，對上這三手牌可以分到多少？',()=>
      duels(nodes[half].board,low,...bigBlind),
      '先看 T♠️，再把河牌換成 7🔷。98 還是輸給順子，JJ 已經補到葫蘆。'),
      riverStudy:{board:nodes[half].board,seats:['SB','BB'],hands:[[low],bigBlind],initial:'Ts'}},
    step('被跟只是其中一種結果',[
      '你加注，大盲有三成多會直接棄牌。這些牌大多落後，但還有機會在河牌追上或平分。現在就打掉它們，你可以直接拿走桌上的 18bb。',
      '還有少數時候大盲會推回來。這個範圍裡有不少暗三條，65 對上全下反而有約 72% 權益。不能把大盲平跟時的 37% 套過來。'
    ],'小盲拿 65 加到 13.9bb，大盲怎麼回應？',()=>
      fixedReply(raised,low).actions.map((q,i)=>[['棄牌','跟注','全下'][i],replyPercent(q.share)]),
      '大盲如果全下，小盲還要補 10.6bb。下面的試算假設這三手順子都會跟注。'),
    step('先做一個假設，兩家打完轉牌，河牌都過牌',[
      '如果你跟注，底池是 24bb。拿 65 有 57.26% 權益，乘上 24bb，再扣掉跟注的 6bb，平均賺 7.74bb。',
      '如果你加注，大盲棄牌就賺 18bb。被跟注，用 36.93% 乘上 39.8bb，再扣掉 13.9bb。遇到全下並跟注，則用約 72% 乘上 61bb，扣掉 24.5bb。照上一張圖的比例加權，結果只有 7.14bb。'
    ],'河牌一定過牌，65 在轉牌怎麼打賺得多？',()=>{
      const {flat,raise}=stopOnRiver(low);
      return [['跟注',round(flat,3)],['加到 13.9bb',round(raise,3)]];
    },'從小盲面對 6bb 的當下起算。翻前跟翻牌已經投入的籌碼，兩條路都不用再扣。','bb'),
    step('換成最大順，這道算術題特別簡單',[
      'QT 加注被跟，還有將近 94% 權益。如果河牌保證沒人下注，你當然希望對手現在就多放 7.9bb 進來。這時三手順子裡，最該加注的就是 QT。',
      '前面卻看到剛好相反的結果。到目前為止，我們少算了什麼？'
    ],'固定大盲轉牌的打法，河牌都過牌，加注比跟注多賺多少？',()=>
      straightTable(h=>{const {flat,raise}=stopOnRiver(h);return round(raise-flat,3)}),
      '固定原本的下注跟回應，才能把河牌還能下注的影響單獨拿出來看。這個試算沒有重新求解。','bb'),
    step('讓兩家在河牌繼續下注，三手牌的順序就倒過來了',[
      '回到原解。65 加注比跟注多賺約 0.25bb。QT 反過來，跟注比加注多賺約 0.55bb。KT 的兩個選項只差 0.09bb，加注頻率很高，做錯的代價卻很小。',
      '小盲轉牌跟注，河牌底池 24bb，後手還有 18.5bb。加到 13.9bb 被跟以後，底池 39.8bb，後手只剩 10.6bb。這兩種局面，哪一手最想讓對手保留大一點的下注空間？'
    ],'原解裡，加到 13.9bb 比跟注多賺多少？',()=>
      straightTable(h=>gain(half,h,'R13.9','C',3)),
      '正值偏好加注，負值偏好跟注。','bb'),
    step('保留對方的詐唬，得先想好自己接下來跟不跟得下去',[
      'QT 跟注後，從剛才試算的 17.07bb 增加到 25.65bb。對方的兩對有機會繼續拿價值，詐唬也有機會再打一槍。只要河牌沒有改變雙方的牌力關係，這些都是你想遇到的下注。',
      '65 跟注後反而從 7.74bb 掉到 4.43bb。河牌沒有公對，你也可能同時面對 Tx 和詐唬。跟注碰到 Tx 就會再多輸一筆，棄牌碰到詐唬則會放棄整個底池。加注也會遇到這個問題，但受到的影響小一些。',
      '這幾個數字可以確認，河牌能繼續下注足以改變轉牌的選擇。至於大盲究竟在哪幾張河牌多打了多少詐唬，還得分別看那些河牌的解。'
    ],'同樣保留河牌下注，兩條路的 EV 各是多少？',()=>
      [nuts,low].flatMap(h=>[['跟注','C'],['加注','R13.9']].map(([label,code])=>
        [handClass(h)+' '+label,gain(half,h,code,'F',3)])),
      '原本能多賺 4.18bb 的 QT 加注，現在反而落後。下次拿到順子，先想對手跟注後剩什麼，再想他的河牌下注對你有利還是不利。','bb')
  ]
});

const higher=opened+'-vs-R12p9';
const holdingT=['KdTh','Th8c'],blockerTest=['QdTs','Ts6s'];
const board=nodes[opened].board;
const eightTwo=c=>c.includes('8')&&madeCategory(board,c)===2;

function compareTx(group,read){
  return holdingT.map(h=>[handClass(h)+' '+group,read(h)]);
}

const highStraight=dealLesson(opened,holdingT[0],[...twoFlops.slice(3),eights[1],afterEight[1],small[1],higher],{
  id:'blind-jack-higher-straight',title:'同樣是 J 高順，為什麼 KT 幾乎都加注，T8 卻幾乎都跟？',
  tags:['Chip EV','30bb','SB','BB','轉牌','J97','KT','T8','阻擋效應'],
  intro:'30bb，小盲開到 3.5bb，大盲跟。翻牌 J❤️9🔷7☘️，小盲過牌跟注 2bb。轉牌 8♠️，底池 12bb，大盲在小盲過牌後打了 3bb。',
  question:'你在小盲拿 K🔷T❤️。把 K🔷 換成 8☘️，兩手都是 J 高順，都輸給 QT。過牌加注的理由會跟著變嗎？',
  feedback:'如果你只看目前誰贏誰輸，兩手牌看起來沒有差別。試著再做兩件事。發一張 Q，然後回到轉牌，把對手願意跟注的 98 和 87 攤開來看。',
  rule:'兩手牌現在一樣大，先看哪張河牌能把平分變成獨贏。再看第二張手牌擋到的，是對方的棄牌、跟注，還是願意跟你打光的牌。',
  transfer:'另一桌的大盲很少拿兩對跟過牌加注。換成這個對手，KT 比 T8 多出來的哪一項好處會縮小？',
  resolution:'KT 留給對方更多 98、87 可以跟注。對方一律棄掉這些牌，KT 能多拿的這部分價值就少了。不過，河牌發 Q 能超過其他 Tx 的好處還在。',
  sections:[
    step('第一眼看過去，連權益都差不多',[
      '大盲打四分之一池，小盲拿 KT 有 79% 權益，換成 T8 也有 78% 以上。兩手都有同一張 T❤️，都沒拿到 Q。',
      '你可能會想，既然這兩手牌都夠強，乾脆一起加注。先看小盲真的怎麼選。'
    ],'面對大盲的 3bb，兩手牌各有多少權益？',()=>
      faces(holdingT,h=>pct(equity(opened,h))),
      '分別拿掉小盲的兩張牌，再看大盲能拿哪些牌下注。'),
    step('換掉一張牌，跟注從 1% 增加到 97%',[
      'KT 幾乎每次都加注，最常加到 12.9bb，也經常加到 8.95bb。T8 有 97% 左右跟注，兩種加注加起來都不到 3%。',
      '如果這個差距讓你覺得 T8 加注一定錯得很嚴重，先記住這個直覺，最後再回頭看 EV。'
    ],'小盲有多常跟注？又有多常加到 12.9bb？',()=>[
      ...compareTx('跟注',h=>rate(opened,h,'C')),...compareTx('加到 12.9bb',h=>rate(opened,h,'R12.9'))
    ],'圖中省略了加到 8.95bb 和極低頻的其他選項。'),
    {...step('先讓對方也有 T，再發一張 Q',[
      '大盲拿 Q🔷T♠️ 時，轉牌是最大順。河牌如果是 Q☘️，KT 能湊出 K、Q、J、T、9，直接反超。換成 T8 就只能跟對手一起打 Q 高順。',
      '再把對手的 Q🔷 換成 6♠️。兩家轉牌都拿 J 高順。河牌還有四張 Q，每一張都讓 KT 獨贏，T8 則每一張都平分。'
    ],'大盲也有一張 T，小盲還有多少權益？',()=>
      matchups(board,holdingT,...blockerTest),
      '把 Q☘️ 換成 2☘️ 比較。對上 T6，KT 多出來的權益就是四次平分變獨贏。'),
      riverStudy:{board,seats:['SB','BB'],hands:[holdingT,blockerTest],initial:'Qc'}},
    step('回到轉牌。對手有哪些牌願意多跟 9.9bb？',[
      '小盲加到 12.9bb，大盲依然願意拿一些 98、87 跟注。你拿 T❤️8☘️，他就少了所有帶 8☘️ 的組合。換成 K🔷T❤️，這些兩對又能出現在他的跟注範圍裡。',
      '再看你最不想遇到的 QT。兩手都只擋到同一張 T❤️，大盲跟注的 QT 組數完全相同。'
    ],'小盲加到 12.9bb，大盲拿幾組帶 8 的兩對和 QT 平跟？',()=>[
      ...compareTx('對上兩對',h=>round(replyMass(higher,h,'C',eightTwo),3)),
      ...compareTx('對上 QT',h=>round(replyMass(higher,h,'C',queenTen),3))
    ],'這裡只算 J8、98、87 這三種兩對。每一組都乘上一路打到這裡的頻率以及最後的跟注頻率。',' 組'),
    step('不過，只要對手已經拿到 87，手上的 8 又有好處',[
      '把大盲的牌固定成 8❤️7♠️。你拿 KT，還有兩張 8、兩張 7 可以讓他補到葫蘆。你拿 T8，剩下的 8 只有一張。',
      '這兩件事可以同時成立。你拿 T8 比較少遇到 87。真的遇到了，87 也比較難反超。'
    ],'對手確定是 8❤️7♠️，小盲各有多少權益？',()=>
      matchups(board,holdingT,'8h7s'),
      '一張 8 占 44 張河牌的 1/44，這裡正好差了約 2.27%。'),
    step('過牌加注時，希望多一點跟注，還是多一點棄牌？',[
      '拿 KT 或 T8 加到 12.9bb，都打不掉大盲的任何一手 Tx。大盲願意棄的大多是你已經領先的牌。',
      '拿 KT，他比較常跟注，也比較常推回來。他可以拿兩對推，光是這一類牌，從你拿 T8 的約 0.86 組，增加到你拿 KT 的 1.07 組。'
    ],'面對 12.9bb，大盲三種回應各占多少？',()=>
      ['棄牌','跟注','全下'].flatMap((label,i)=>compareTx(label,h=>replyPercent(fixedReply(higher,h).actions[i].share))),
      '每列的手牌都在小盲。分母是扣除小盲這兩張牌後，大盲仍能拿來下注的所有組合。'),
    step('再把尺寸放進來。多加 3.95bb，誰還願意跟？',[
      '小盲只加到 8.95bb，拿 KT 時，大盲跟注的一對還有約 7.2 組。加到 12.9bb，一對剩約 4 組，QT 卻還是原本的 3.49 組。',
      '注碼變大，兩手順子被跟注後的權益都下降了。這也是為什麼不能光看對手會不會拿一對跟注。要看你加到這個大小，他還願意跟幾組。'
    ],'大盲平跟後，小盲各有多少權益？',()=>
      [small[1],higher].flatMap((id,i)=>compareTx(i?'加到 12.9bb':'加到 8.95bb',h=>replyPercent(fixedReply(id,h).call.equity))),
      '跟得越少，留下來的牌往往越強。單看跟注後的權益，還沒算到多跟的那幾個大盲。'),
    step('最後，把頻率很低跟損失很大分開',[
      'T8 幾乎都跟注，改成加到 8.95bb，EV 卻只差 0.002bb。這麼小的差距可能來自求解收斂誤差。真正開始吃虧的是繼續加大到 12.9bb。',
      'KT 則是兩個加注尺寸都比跟注多賺約 0.14bb。實戰中要找大一點的價值加注，可以優先選它。拿到 T8 也不用為了重現那 1% 的大加注，特別安排一套混合頻率。'
    ],'小盲選兩種加注，各比跟注多賺多少？',()=>
      ['R8.95','R12.9'].flatMap(code=>compareTx('加到 '+code.slice(1)+'bb',h=>gain(opened,h,code,'C',3))),
      '兩組牌面對的是同一注 3bb，分別跟自己平跟的 EV 比較。','bb')
  ]
});

export const lowStraights=[bottomTwo,nineHigh,highStraight];
