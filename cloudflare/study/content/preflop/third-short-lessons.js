import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {gap,pct} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {comboWeight} from '../../third-weights.js';
import {versus} from '../core/defence-ranges.js';
import {jointFolds} from './joint-folds.js';

const chip='s17636',bubble='t11601';
const positions=['UTG','CO','BTN'];
const tags=['Chip EV','ICM','非對稱碼量','泡沫期','CO','BTN','SB','BB','10bb','15bb'];
const branch=(table,seat,step)=>'cold-'+table+'-'+seat+'-'+step;
const against=(seat,table=11601)=>branch(table,seat,'SB');
const afterPush=(table,seat)=>[branch(table,seat,'BB'),branch(table,seat,'back')];
const small=a=>a.code==='R2';
const jam=a=>a.jam;
const unit=' GTOW EV';
const round=n=>+n.toFixed(2);
const percent=n=>round(n*100);
const throughBlinds=['cold-11601-CO-BTN',against('CO'),bubble+'-BB-CO'];
const side=['BTN','SB','BB'];
const eachSeat=read=>positions.map(pos=>['對 '+pos,read(against(pos))]);

function opening(id){
  return [['開池',small],['推',jam]].map(([name,keep])=>[nodes[id].actor+' '+name,pct(id,keep)]);
}

// A two-player projection of the opener's 2bb branch. The 169-class equity
// table and card removal do not model the other live seat or earlier folds.
const minOpen=(pos,hero)=>opposition(nodes[chip+'-'+pos],hero).find(g=>g.code==='R2');
const mass=rows=>rows.reduce((sum,r)=>sum+r.w,0);
function kickerShare(pos,hero,rank){
  const g=minOpen(pos,hero);
  const high=g.kept.filter(({name})=>'AKQ'.includes(name[0])&&name[1]===rank);
  return percent(mass(high)/g.weight);
}

function whenCalled(){
  return ['CO','BTN'].flatMap(seat=>['JTs','T9s'].map(hand=>{
    const call=versus(branch(8026,seat,'back'),hand,'C');
    return [seat+' · '+hand,+(call.eq*100).toFixed(1)];
  }));
}

const connectors={
  id:'third-short-connectors',title:'小盲 10bb，為什麼對 CO 兩手都跟，對 BTN 卻推 JTs、棄牌 T9s？',
  thirdStudy:'third/8026/CO-SB/JTs/opener/BTN',focus:'JTs',tags:[...tags,'UTG','同花連張','阻擋效應'],
  nodeIds:[against('CO',8026),against('BTN',8026),against('UTG',8026),
    ...positions.map(p=>chip+'-'+p),...positions.map(p=>against(p)),
    ...[8026,11601].flatMap(t=>['CO','BTN'].flatMap(p=>afterPush(t,p)))],
  intro:'8 人桌，CO 有 40bb，BTN 有 20bb，小盲剩 10bb，大盲有 15bb。CO 開到 2bb，BTN 棄牌，換小盲。只看籌碼 EV 的 Chip EV 解，JTs 和 T9s 全部跟注。',
  question:'改成棄牌到 BTN，由他開一樣的 2bb。JTs 現在全部直接推，T9s 卻有 99.4% 棄牌。對手的位置更晚，這兩手往不同方向走，要從哪裡看起？',
  feedback:'先把 2bb 的開池範圍單獨拉出來，再比較這兩手如果平跟、如果推，分別會遇到什麼問題。這裡用同一張非對稱碼量桌的 Single Size 解。小盲做決定時，15bb 的大盲還沒有動。',
  sections:[
    {title:'要省下的是哪一筆錢？',paragraphs:[
      '底池有 4.5bb。小盲已經投入 0.5bb，跟到 2bb 還要補 1.5bb，推到 10bb 則得再放 9.5bb。平跟以後，大盲補 1bb 就能看翻牌，也可以再加注。要是他推了，小盲可能連翻牌都看不到就得把這 1.5bb 放掉。',
      '面對 CO，T9s 平跟比棄牌多賺 0.264bb，直接推卻比棄牌少賺 0.684bb。所以原本該平跟的一手牌改成推，一次就少賺 0.948bb。',
      '對 BTN，T9s 平跟只比棄牌少約 0.004bb，差距很薄。這時候直接推還是會虧 0.329bb。JTs 就不一樣了，平跟本來有 0.406bb，推牌更有 0.552bb。只看兩手都不跟，會漏掉一手是推得更好，另一手連跟都開始勉強。',
    ],chart:chart('小盲推到 10bb，比平跟多賺多少？',()=>['CO','BTN'].flatMap(p=>['JTs','T9s'].map(h=>
      [p+' · '+h,gap(against(p,8026),h,'RAI','C')])),
      '圖上零點是平跟。面對 BTN 的 T9s，推和平跟都在棄牌之下。判斷該不該入池，還要把棄牌放回來比。',null,'bb')},
    {title:'BTN 整體入池更寬，開到 2bb 的牌卻更少',paragraphs:[
      '前面四家都棄牌，CO 後面最大的是 20bb 的 BTN，所以 CO 推到 20bb 就能讓所有人面對全下。換成 BTN 第一家入池，後面最大的是 15bb 的大盲。他只要推到 15bb 就有同樣效果。',
      '把兩條線相加，CO 約 29.5% 入池，BTN 約 37.4%。只留開到 2bb，BTN 卻剩 12.8%，連最前位 UTG 的 16.4% 都不到。小盲看到這個尺寸，已經可以拿掉許多 BTN 會直接推的牌。',
      '面對 45bb 的 UTG 開到 2bb，小盲的 JTs、T9s 又全部跟注。要知道哪一手適合跟，還得看對手把哪些牌留在開池裡。',
    ],chart:chart('輪到自己第一家入池，兩種尺寸各占全部手牌多少？',()=>[
      ['UTG 開池',pct(chip+'-UTG',small)],...opening(chip+'-CO'),...opening(chip+'-BTN')],
      'BTN 的 KJo、QJo 都直接推，K9o 卻全開池。看到 2bb 可以排除兩種踢腳比 JTs 好的 J，T9s 還得面對 K9o。',['raise','raise','jam','raise','jam'])},
    {title:'翻牌中一張 J，和中一張 9，差多少？',paragraphs:[
      '假設手裡有 J♠️T♠️，在 J high 翻牌遇到 AJ、KJ 或 QJ，兩邊都只中一對 J 時，你輸踢腳。把手牌換成 T♠️9♠️，照樣挑 A9、K9、Q9 這三類來比，看看哪一邊較常碰到同樣的麻煩。',
      'BTN 的 Q9o 有 95.1% 開池。T♠️9♠️ 拿走三組 Q9o，還剩九組，乘上開池頻率大約有 8.56 組。反過來，J♠️T♠️ 也拿走三組 QJo，可是 BTN 的 QJo 早就直接推了。擋到三組沒有出現在 2bb 裡的牌，對這條線沒有幫助。',
      '這張圖把同花和不同花都算進去。固定小盲的牌，扣掉撞牌的組合，依開到 2bb 的頻率加權，再除以該位置剩下的全部開池組合。先不估前面幾家棄牌的影響。',
    ],chart:chart('開池範圍裡，有 A、K 或 Q 當踢腳的同點數牌占多少？',()=>['CO','BTN'].flatMap(p=>[['JTs','J'],['T9s','9']].map(([h,r])=>
      [p+' · '+r+'x',kickerShare(p,h,r)])),
      '對 CO，這三種更好的 J 比更好的 9 常見。對 BTN 剛好反過來。這只比較一種中對情境，沒有算中 T、碰到超對或大盲加入後的結果。')},
    {title:'小盲推了，哪一家的 K9o 會跟注？',paragraphs:[
      '先等 BB。小盲推到 10bb，這套解給 BB 的選擇是棄牌或推到 15bb。CO 開的時候 BB 約 10% 推，換 BTN 開反而升到 13.6%。不能把小盲更常推，解讀成後面的大盲更好欺負。',
      '現在只走 BB 棄牌的那條線。CO 開到 2bb 的牌約九成會跟注，BTN 約 76%。注意 K9o，CO 開池的部分全部棄牌，BTN 卻每次都跟注全下。碰到 K9o，JTs 兩張都比 9 大，單挑攤牌權益約 46.6%。T9s 跟對方共用一個 9，踢腳輸 K，只剩 33.3%。',
      '把開池後留下的組合乘上跟注全下比例，扣掉小盲手上的牌，再按剩下的組合數平均單挑權益，平分各算一半。若小盲改拿 T9s 推，對 BTN 跟注全下的範圍的權益比 JTs 少約 4.6%。T9s 本身在原解沒有推。',
    ],chart:chart('BB 棄牌、開池方跟注全下，小盲的估計攤牌權益',whenCalled,
      '只算已收錄的跟注組合。以 BTN 的 AKo 為例，只有 0.43% 開到 2bb，低於逐手明細的 0.5% 門檻，這裡無法判斷它會不會跟。圖中也沒算其他人的棄牌資訊、直接收池或 BB 再推。')},
    {title:'快進錢圈，JTs 對 CO 還會跟嗎？',paragraphs:[
      '從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。改看千人一般賽剩 152 人，用 ICM 衡量名次獎金 EV。對 UTG 開池，兩手都棄牌。CO 開池，T9s 棄牌，JTs 約七成直接推。BTN 開池，JTs 幾乎全部直接推，T9s 仍然棄牌。',
      '小盲推了，CO 和 BTN 這兩條線的大盲都只用約 6.6% 再推。大盲棄牌了，CO 只跟開池範圍的 31%，BTN 只跟 27%。剛才會跟注的 BTN K9o 也棄牌了。小盲更有機會直接拿走 4.5bb。',
      '這些都是各自輪到時的整體比例，沒指定小盲拿哪手牌。開池範圍也變了，兩家都能讓小盲出局。對 CO 的 JTs 推比棄牌只多 0.00248 個 GTOW EV 單位，不能光看對方棄牌很多，就把旁邊的 T9s 一起推出去。',
    ],chart:chart('剩 152 人，小盲推牌相對棄牌的 EV',()=>['JTs','T9s'].flatMap((h,i)=>
      positions.slice(i).map(p=>[p+' · '+h,gap(against(p),h,'R10','F')])),
      '這裡的零點換成棄牌，單位沿用一般賽原解，不能和第一張圖的 bb 相減。對 CO 的 JTs 差距很小，頻率與行動排序也可能受收斂誤差影響。',null,unit)},
    {title:'同樣拿 JTs 推，能直接收下幾次？',paragraphs:[
      '假設小盲拿 J♠️T♠️ 推到 10bb，想不攤牌就收池，大盲和開池的人得先後棄牌。把大盲可能拿到的底牌逐一配給開池那家，扣掉和小盲或彼此撞牌的組合，再乘上兩家各自走到這一步和棄牌的比例。',
      '只算籌碼時，對著 CO 推，十次大概只能直接贏一次。換成 BTN，可以直接贏兩次以上。回想前面被跟注時的數字，JTs 對 CO 和 BTN 都有約 41% 權益。兩桌先拉開距離的地方，是有多少次根本不用發牌。',
      '到了泡沫，兩家都更常棄牌。拿 T♠️9♠️ 對 BTN 試推，假設對手策略不變，估計也能直接拿池約 68.3%。這已經跟 JTs 很接近，原解的 T9s 還是棄牌。看看 BTN 的 A9o。它會跟注，翻出一張 9，T9s 也跟著中對卻輸踢腳。只對 BTN 跟注全下的牌估攤牌權益，JTs 約有 37.3%，T9s 約 35.4%。'
    ],chart:chart('J♠️T♠️ 推到 10bb，大盲和開池方都棄牌的機率',()=>
      [8026,11601].flatMap((k,i)=>['CO','BTN'].map(seat=>
        [(i?'泡沫 ':'籌碼 ')+seat,percent(jointFolds(...afterPush(k,seat),['Js','Ts']))])),
      '只計有後續明細的組合，忽略先前其他人的棄牌資訊。估計直接贏幾次以後，還要分開看大盲再推、開池方跟注全下，以及不推時平跟值多少。',null,'%',2)},
  ],
  transfer:'要是對手把 KJo、QJo 從直接推改成開 2bb，JTs 還要照推嗎？',
  resolution:'先查這兩手加進來以後會不會跟注全下。若都開池後棄牌，推牌多了直接收池的機會。若連跟注全下也增加，JTs 被跟注時會碰到更多壓制自己的 J。還要把大盲的回應一起放回來，才知道推和平跟的差距往哪裡變。',
  rule:'從實際開池尺寸重建範圍。先看平跟中一對時常輸給誰，再分清楚全下能打掉哪些牌、哪些牌會跟注全下。最後看後面是否還有一家能改變價格。',
};

const smallThree=a=>a.code==='R4';
const samples=[
  ['AA',['AA']],
  ['KK 到 TT',['KK','QQ','JJ','TT']],
  ['AT 和 A9',['ATo','ATs','A9o','A9s']],
  ['A2o 到 A6o',['A2o','A3o','A4o','A5o','A6o']],
];

function fourCombos(){
  const n=nodes[against('CO')],index=n.actions.findIndex(smallThree);
  return samples.map(([label,keys])=>[label,round(keys.reduce((s,key)=>{
    return s+comboWeight(key,n.hands[key],index);
  },0))]);
}

function acesInFour(hero){
  const n=nodes[against('CO')];
  if(!hero){
    const index=n.actions.findIndex(smallThree);
    const weight=h=>comboWeight(h,n.hands[h],index);
    return percent(weight('AA')/Object.keys(n.hands).reduce((s,h)=>s+weight(h),0));
  }
  const group=opposition(n,hero).find(smallThree);
  return percent(group.kept.find(r=>r.name==='AA').w/group.weight);
}

const four={
  id:'third-short-four',title:'10bb 拿 AA 幾乎都加到 4bb，看到 4bb 有多常是 AA？',
  thirdStudy:'third/11601/CO-SB/AA/model/8026',focus:'AA',tags:[...tags,'UTG','AA','非全下 3bet','組合數'],
  nodeIds:[against('CO'),against('CO',8026),against('UTG'),against('BTN'),
    against('UTG',8026),against('BTN',8026),bubble+'-CO',bubble+'-BTN',...afterPush(11601,'BTN')],
  intro:'千人一般賽剩 152 人。CO 有 40bb，開到 2bb，BTN 的 20bb 棄牌。小盲拿 AA，起始 10bb，大盲還有 15bb 沒動。只看籌碼 EV，AA 幾乎每次推。換成考慮名次獎金的 ICM，AA 有 99.99% 只加到 4bb。',
  question:'換成 CO，看到 10bb 的小盲只加到 4bb，他有多常拿 AA？',
  feedback:'先算小盲拿到 AA 以後怎麼打，再把所有會加到 4bb 的牌排在一起。前一個問題只需要六組 AA，後一個問題還得把平常幾乎都棄牌的弱 A 找回來。',
  sections:[
    {title:'先算加到 4bb 後還有幾家能行動',paragraphs:[
      '底池有 4.5bb，小盲補 3.5bb 加到 4bb，自己留 6bb。BB 若棄牌，CO 再補 2bb 就能看翻牌，底池變成 10bb。小盲的後手只有底池六成，翻牌只打一注就能全下。',
      'BB 若跟到 4bb，CO 也只跟，翻牌會有 13bb。BB 若直接推到 15bb，CO 跟了，小盲也跟，超過小盲的 5bb 兩人各出一份，另外形成 10bb 的邊池。CO 想繼續，還得把大盲可能做的事考慮進去。',
      '把開池方換成 45bb 的 UTG，或 20bb 的 BTN，中間都沒人入池。三次 AA 都有超過 99.9% 加到 4bb，可是小盲整體用這個尺寸的機會都不到 2.3%。',
    ],chart:chart('面對 2bb 開池，小盲整個範圍加到 4bb 的頻率',()=>eachSeat(id=>pct(id,smallThree)),
      '對 BTN 最常加到 4bb，仍只有約五十次遇到一次。AA 的六組已經幾乎全用了，多出來的部分一定要到其他手牌裡找。','raise')},
    {title:'想留住對手，為什麼還要加注？',paragraphs:[
      '只跟到 2bb，BB 補 1bb 就能進來。小盲留下 8bb，三家都跟進去的底池只有 7bb。想多拿一些價值，還要先決定翻後由誰下注，以及哪些牌看完翻牌還願意跟。',
      '回到 CO 開池。AA 加到 4bb 的 EV，比直接推高 0.09595，也比只跟高 0.02606。這裡用解庫的 GTOW EV，比的是同一手牌在同一個決定的獎金 EV 差，不能直接換成 bb。',
      '面對 UTG，加到 4bb 和推的差距只有約 0.008。換成 BTN，差距擴大到約 0.156。這三次 AA 的最高頻動作幾乎一模一樣，但把加到 4bb 簡化成直接推，代價相差很大。',
    ],chart:chart('小盲拿 AA，加到 4bb 比直接推多賺多少？',()=>eachSeat(id=>gap(id,'AA','R4','R10')),
      '三次都只對同一個開池方比較兩種行動。這個差額包含 BB 和開池方的後續決定，不能全部算成多誘到一次反推的收益。',null,unit)},
    {title:'把五種看起來很少用的弱 A 加起來',paragraphs:[
      '固定 CO 開，BTN 棄牌。A6o 有十二組，其中 16.4% 加到 4bb，換算成 1.97 組。A3o 更少用，只有約 8.7%，乘上十二組，還是貢獻了一組多。',
      '現在把 A2o 到 A6o 都算進去。每種牌用走到這裡的組合數乘上加到 4bb 的頻率，加起來竟然比六組 AA 多一點。再把大對子和比較好的 A 放回來，總共約 17.96 組。',
      '為什麼挑到一些弱 A？A6o 帶走一張 A，對手的 AA 從六組剩三組，AK 從十六組剩十二組。它能先排除一些不想碰到的強牌。不過 A5o 也擋住同樣多的 AA 和 AK，卻只用約 3% 加到 4bb，光靠這兩種阻擋還無法排出整組弱 A 的順序。',
    ],chart:chart('CO 開池，小盲加到 4bb 的組合從哪來？',fourCombos,
      'A9、AT 同時包含同花和不同花。最下面五種不同花 A 合計占約 34.5%，每一種單獨看都很容易被略過。',null,' 組')},
    {title:'站到 CO，手上這兩張牌也要扣掉',paragraphs:[
      '先不指定 CO 底牌，加到 4bb 的範圍裡約三分之一是 AA。現在指定 CO 拿 Q4o。AA 一組都沒少，反倒是 QQ 和 A4o 被擋掉一部分，AA 的占比還會略微升高。',
      '改拿 AKo，AA 剩三組。但分母也跟著變小了，像 A6o、A9o 和 KK 都少了。用還能發出的每個組合乘上小盲加到 4bb 的頻率，整批從約 17.96 組變成 12.18 組，AA 的比例降到約四分之一。',
      '若 CO 自己也拿 AA，剩下兩張 A 仍然能組成一手 AA。小盲加到 4bb 的約 8.16 組裡，它還占一成多。這個試算只扣 CO 明確拿走的牌，沒有估算前面幾家棄牌後，剩下的牌怎麼分布（bunching effect）。',
    ],chart:chart('已知 CO 的底牌，小盲加到 4bb 有多少是 AA？',()=>['','Q4o','AKo','AA'].map(h=>
      [h?'拿 '+h:'未指定',acesInFour(h)]),
      '這裡停在小盲剛加注完。BB 還沒有做決定。等 BB 推了或棄牌了，CO 真正要回應時，看到的分布還可能再變。')},
    {title:'把 AA 換成 QQ，還想留兩家嗎？',paragraphs:[
      '換成 BTN 開到 2bb，輪到小盲，後面只有 BB。小盲的 AA 和 KK 幾乎都加到 4bb，QQ 卻每次都推。從 KK 往下移一格，想讓人便宜進來的意願就變了。',
      '先確認推牌能讓誰棄牌。小盲推到 10bb，BB 再推的範圍包含 AJo，卻沒有 KJo。只看 BB 棄牌的那條線，BTN 拿 AJo 每次都跟注全下，拿 KJo 則全部棄牌。KJo 原本就有九成多直接推到 15bb，留在 2bb 這裡的只剩約一組。',
      '因此 QQ 推了能讓一部分帶 K 的牌放棄翻 K 反超的機會，卻還能讓 AJo 跟注。AA 不怕對手單獨中一對 K，留住高張的代價比較低。至於加到 4bb 能多留住多少 KJo，得看另一條線，不能拿剛才的跟注全下表推算。',
      '再往下看 AKs。它也會加到 4bb，但六成直接推。加到 4bb 的 EV 只高 0.00174，頻率較高的動作在數字上反而略低，可能是求解收斂誤差。先保留 QQ 和 AA 的打法差異，會比調整 AKs 的混合比例有用。',
    ],chart:chart('BTN 開池，小盲加到 4bb 相對全下的 EV',()=>['AA','KK','QQ','AKs'].map(h=>
      [h,gap(against('BTN'),h,'R4','R10')]),
      '看到 QQ 的負值，要把比較方向轉回來。這裡改推比加到 4bb 多約 0.097 個 GTOW EV 單位，和 AA 的取捨正好相反。',null,unit)},
    {title:'AA 想留住對手，自己卻先擋掉了哪些跟注全下牌？',paragraphs:[
      '固定在 BTN 開到 2bb 的泡沫桌。拿 AA 推 10bb，如果剛才願意跟注的是 AJo，自己已經把十二組 AJo 擋成六組。換成 QQ，AJo 一組都沒少。對 AA 來說，能贏不少的牌，偏偏很難遇到。',
      '先把大盲和 BTN 走到這裡的底牌一組一組配好，扣掉相撞的牌，估兩家先後棄牌的機率。再只看大盲已棄牌、BTN 跟注全下時的單挑攤牌，依照 BTN 開池後跟注全下的組合數加權，平手各算一半。'
    ],chart:chart('小盲推 10bb，能直接贏幾次？只剩 BTN 跟注全下時能分回多少？',()=>{
      const [bb,back]=afterPush(11601,'BTN');
      return [
        ...['A','Q'].map(r=>[r+r+' 都棄牌',percent(jointFolds(bb,back,[r+'s',r+'h']))]),
        ...['AA','QQ'].map(h=>[h+' 對 BTN',percent(versus(back,h,'C').eq)])
      ];
    },'AA 被跟注能分回約八成六，推下去卻有超過四分之三的情況能直接收池。這時很值得拿小尺寸留人。QQ 推出去更常有牌願意跟注，又能打掉部分高張。這兩欄分母不同，第二項不含大盲的牌張資訊。圖中只試算推 10bb，沒有假設 BTN 看到 4bb 一定多跟哪些牌。',null,'%',1)},
  ],
  transfer:'回到 CO 開池。只看小盲拿 A3o 加到 4bb，能推論他準備碰到全下就棄牌嗎？',
  resolution:'A3o 加到 4bb 比棄牌少賺約 0.00012 個 GTOW EV 單位，兩者幾乎打平。要決定後面怎麼做，得另外看是 BB 先推，還是 BB 棄牌了以後 CO 推，小盲要補多少，兩家的推牌又各有哪些。',
  rule:'看到一個少見的尺寸，先數最強牌有幾組，再把低頻牌逐一乘回組合數。輪到自己時扣掉手牌，才知道原本擔心的那一段還剩多少。',
};

function riskPremium(){
  const t=tables.find(t=>t.id===bubble);
  const seats=nodes[bubble+'-CO'].positions;
  return [[5,4],[6,4],[7,4],[4,6]].map(([h,v])=>[
    seats[h]+' 對 '+seats[v],percent(pair(t,h,v).rp)]);
}

const queen={
  id:'third-short-queen',title:'CO 拿 Q4o，剩 160 人還棄牌，剩 152 人怎麼全開了？',
  thirdStudy:'third/11601/CO/Q4o/model/8026',focus:'Q4o',tags:[...tags,'開池','風險溢價','40bb','Q4o'],
  nodeIds:[bubble+'-CO',chip+'-CO','t11588-CO',...throughBlinds,chip+'-BB-CO',bubble+'-BB-CO-jam',
    ...afterPush(11601,'CO')],
  intro:'千人一般賽。從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。前面四家都棄牌，CO 拿到 Q4o。桌上有兩個人能讓你出局，剛好兩個人都已經把牌丟了。',
  question:'後面三家都比你短。快進錢圈，他們是不是連 QJo 都不太敢打？那拿 Q4o 開池，要開到多少才夠？',
  feedback:'先把 CO 的開池和直接推分開，再跟著行動順序走到 BB。把 QJo 依序放到三個位置，沿著各自的行動線，看看哪一家還願意跟注。',
  sections:[
    {title:'想拿走 2.5bb，要把 20bb 都推出去嗎？',paragraphs:[
      'CO 有 40bb，但後面最大的是 BTN 的 20bb。開到 20bb 已經能讓三家都面對全下。開到 2bb 也有機會收下盲注和前注，遇到反擊還能只損失 2bb 就退出。',
      '同一組八人籌碼，只看籌碼 EV，CO 約三成入池。Q4o 開到 2bb 比棄牌少 0.243bb，直接推還要少更多。換成剩 152 人、用 ICM 衡量名次獎金 EV 的解，CO 入池約三分之二。',
      '多出來的牌，大部分走 2bb。Q4o 就是其中一手。它每次都開池，直接推卻比棄牌少 0.03634 個 GTOW EV 單位。要知道為什麼可以用這麼小的尺寸，先看後面三個人各自在怕什麼。',
    ],chart:chart('CO 第一家入池，兩種開池尺寸各占全部手牌多少？',()=>[chip,bubble].flatMap((table,i)=>
      [['2bb',small],['20bb',jam]].map(([size,keep])=>[(i?'ICM ':'籌碼 ')+size,pct(table+'-CO',keep)])),
      '後面三家和有效籌碼都沒換。開池增加約 28%，直接推增加約 9%。能讓對手出局的籌碼，留在身後也能發揮作用。',['raise','jam','raise','jam'])},
    {title:'同樣打 10bb，誰比較輸不起？',paragraphs:[
      '假設只有 CO 和小盲兩人，各押 10bb，先不算死錢或平手。小盲輸了會出局，贏了還得繼續打。以這場比賽的籌碼和獎金分布，小盲輸一次減少的獎金 EV，是贏一次增加的 2.30 倍。',
      '把贏的好處當成 1，輸的代價是 2.30。小盲要有約 2.30 ÷ 3.30，也就是接近七成勝率才能打平。比籌碼打平要的五成多約 19.7%。這個差距叫風險溢價。',
      '把同一筆 10bb 換到 CO 的角度，輸了還有 30bb，風險溢價只有 1.25%。但現在 CO 只開到 2bb，小盲還可以棄牌、跟注、加到 4bb 或推 10bb，不能把剛才的數字直接加進底池賠率。',
    ],chart:chart('剩 152 人，左邊的位置對右邊打光的風險溢價',riskPremium,
      'SB 對 CO 的風險溢價最高，實際上最常棄牌的卻另有其人。要解釋差距，還得看輪到他時的價格與身後的位置。',null,' 個百分點')},
    {title:'CO 開到 2bb，誰最常讓路？',paragraphs:[
      'BTN 雖然有位置，跟注仍要補足 2bb，還得等兩個盲位決定要不要推。他棄牌了將近 85%。等他棄牌了才輪到小盲，小盲雖然已經投入半個大盲，後面仍有一個能讓他出局的 15bb。',
      '兩家都棄牌以後，大盲補 1bb 就能看翻牌，沒有人可以再加注。他棄牌約 54%，還有三成會平跟。回到只算籌碼的版本，同樣面對 2bb，大盲只棄牌約兩成。連最後這個拿到最好價格的人都多放掉不少牌。',
      '每一列都用當下輪到那一家時的完整範圍計算。還沒指定 CO 一定拿 Q4o，也沒扣掉這兩張牌擋住的組合。要算 Q4o 開池直接收走底池的機率，還得處理三家手牌彼此不能重疊的問題。',
    ],chart:chart('CO 開池，中間的人都棄牌後，各位置棄牌的頻率',()=>throughBlinds.map((id,i)=>
      [side[i],pct(id,a=>a.code==='F')]),
      'BB 的 54% 只適用於前兩家都棄牌。若 SB 推到 10bb，BB 跟注要補的籌碼變了，CO 也還可以再加注。','fold')},
    {title:'把同一手 QJo 發到三個位置',paragraphs:[
      '只算跟注後不再下注、其他人都棄牌的情況。BTN 花 2bb 分 6.5bb，打平要 30.8%。SB 花 1.5bb 分 6bb，要 25%。BB 花 1bb 分 5.5bb，只要 18.2%。這三個數字只用來比較籌碼價格。',
      '回到原解，BTN 的 QJo 有約 95% 棄牌，其餘加到 4.5bb。加到 4.5bb 和棄牌的 EV 很接近，跟進卻明顯比較差。SB 更乾脆，全部棄牌。輪到 BB，QJo 全部跟注。BB 翻後要先行動，但只補 1bb 就能確定看到翻牌。',
      '把 QJo 換成 44，BTN 仍然棄牌。等到小盲拿 44，卻每次都推。這一推，剛才願意補 1bb 的大盲 QJo 馬上棄牌。連 ATo 都棄牌，ATs 才有約 93% 推到 15bb。小對子有機會讓兩張都比自己大的牌棄牌。',
    ],chart:chart('輪到各位置拿 QJo，平跟相對棄牌的 EV',()=>throughBlinds.map((id,i)=>
      [side[i],gap(id,'QJo','C','F')]),
      '價格只是第一步。SB 雖然比 BTN 少補半個大盲，跟注反而比棄牌少賺更多。小盲要先行動，後面還有能淘汰他的大盲。',null,unit)},
    {title:'Q4o 全開，值得往下多開幾手嗎？',paragraphs:[
      '回到剩 160 人。相同座位和碼量，Q4o 開池比棄牌少 0.0048 個 GTOW EV 單位，全部棄牌。剩 152 人時，開池比棄牌多 0.00348，全開。兩次都貼著打平線，只要從略虧變成略賺，就可能從全部棄牌變全開。',
      '往下看 Q3o，九成開池，優勢只剩 0.00018。Q2o 全部棄牌。三手都把對方的 QQ 從六組擋到三組、KQ 從十六組擋到十二組。光靠這點還排不出分界，接近零的幾格也可能受收斂誤差影響。',
      '開得廣，遇到反推也要肯放。小盲推到 10bb、大盲棄牌，CO 的 Q4o 再補 8bb 比現在棄牌少 0.40805。連 A6o 都放掉，A7o 才跟注全下。能在這裡停下來，才有前面那個只花 2bb 的選項。',
      '這兩個賽段固定了桌上八家，其他桌的籌碼分布也會影響估值。GTOW EV 沿用解庫的獎金 EV 單位，各自跟當下棄牌比，不能當成 bb。',
    ],chart:chart('剩 152 人，CO 開到 2bb 相對棄牌的 EV',()=>['Q2o','Q3o','Q4o','Q5o'].map(h=>
      [h,gap(bubble+'-CO',h,'R2','F')]),
      '實戰遇到大盲明顯比這裡多防守，可以優先重看 Q3o、Q4o。要先分清楚他多跟還是多推，兩種打法留給 CO 的翻後機會不同。',null,unit)},
    {title:'開得起 Q4o，偶爾捨不得棄牌有多傷？',paragraphs:[
      '把同一桌剩 152 人的局面重複一百次。每次棄牌到 CO，拿 Q4o 開 2bb，後面照原解打。開池比棄牌多 0.00348 個單位，累計一百次是 0.348。',
      '現在只改一個決定。假設這一百次裡，有一次 BTN 棄牌、小盲推到 10bb、大盲棄牌，自己因為已經放了 2bb 就多跟一次。跟注比棄牌少 0.40805，這一筆就足以吃掉前面的 0.348。原本的 2bb 早已在底池裡，比較跟注全下和棄牌的時候不用再扣一次。',
      '換成 Q8o，原解在這裡一樣會棄牌。可是前面一百次開池合計能賺 2.035，後面多跟一次只少 0.267。同樣算錯一手牌，靠近開池邊緣的 Q4o 更禁不起這個失誤。'
    ],chart:chart('每開一百次多跟注一次小盲的全下，開池相對棄牌還剩多少收益？',()=>
      ['Q4o','Q5o','Q7o','Q8o'].map(h=>[h,+(100*gap(bubble+'-CO',h,'R2','F')+
        gap(branch(11601,'CO','back'),h,'C','F')).toFixed(5)]),
      '把一百次當成一組練習，固定對手也固定後續其他決定。這裡指定其中有一次多跟，沒有預測小盲只會推一次。要放寬到 Q4o，先把遇到反推能安心棄牌的那一段圈出來。',null,unit,2)},
  ],
  transfer:'大盲會用 QJo 跟 2bb。那 CO 拿 Q4o，何不直接推，逼他棄牌？',
  resolution:'同樣前兩家都棄牌，大盲遇到 20bb 的確會把 QJo 棄牌，整體也只跟約 9%。只是 CO 得拿更多籌碼去碰剩下那批強牌，輪到大盲前還有 BTN 和 SB 可能跟注全下。只確認一手比較好的牌會棄牌，還不足以支持放大尺寸。',
  rule:'先圈出還有資格反擊的籌碼，再按順序估每一家的價格與淘汰風險。越能用較低成本讓更多牌棄牌，越值得先檢查開池的邊界。',
};

const buttonBack=branch(8026,'BTN','back');
const cutoffBack=branch(8026,'CO','back');
const nines=['K9o','Q9o','J9o','T9o'];
const shoveRange=(seat,hand)=>opposition(nodes[against(seat,8026)],hand).find(jam);
const isLowAce=h=>/^A[2-8]/.test(h);

function versusLowAces(){
  return nines.map(hand=>{
    const rows=shoveRange('BTN',hand).kept.filter(r=>isLowAce(r.name));
    return [hand,percent(rows.reduce((sum,r)=>sum+r.eq*r.w,0)/mass(rows))];
  });
}

function compareCalls(){
  return [['BTN',buttonBack,'J9o'],['CO',cutoffBack,'87s']].flatMap(([seat,id,hand])=>{
    const call=10-2,pot=nodes[id].pot+call;
    const estimate=shoveRange(seat,hand).eq*pot-call;
    return [[hand+' 試算',+estimate.toFixed(5)],[hand+' 原解',gap(id,hand,'C','F')]];
  });
}

const calls={
  id:'third-short-calls',title:'面對小盲推 10bb，為什麼 BTN 拿 T9o 會跟注，拿 Q9o、J9o 卻棄牌？',
  thirdStudy:'third/8026/BTN-back/T9o/model/11601',focus:'T9o',
  tags:[...tags,'跟注全下','20bb','T9o','Q8s'],
  nodeIds:[buttonBack,branch(11601,'BTN','back'),chip+'-BTN',against('BTN',8026),branch(8026,'BTN','BB'),
    cutoffBack,chip+'-CO',against('CO',8026),branch(8026,'CO','BB'),bubble+'-BTN'],
  intro:'8 人桌，棄牌到 20bb 的 BTN。你開到 2bb，小盲推到 10bb，15bb 的大盲棄牌。先看只算籌碼的 Chip EV 解。手上是 K9o，跟。換成 Q9o 或 J9o，棄牌。再往下換成 T9o，又可以跟了。',
  question:'同樣一張 9，踢腳越換越小，怎麼還有機會從棄牌變回跟注？',
  feedback:'先確認有多少 T9o 真的走到這裡。再把小盲的全下範圍拆開，分別看碰到一張 A、碰到兩張大牌會怎樣。最後用 CO 的同花牌檢查一次，哪些推論可以帶到下一手。',
  sections:[
    {title:'T9o 全部跟注，十二組都在裡面嗎？',paragraphs:[
      '把牌局往回倒一步。BTN 第一次拿到 T9o，有 64.43% 直接棄牌，只有 35.57% 開到 2bb。不同花的 T9 有十二組，乘上這個比例，平均只剩約 4.27 組可能遇到小盲推牌。',
      'Q9o 的情況正好相反。十二組裡有約 11.41 組先開池，現在卻一組都不跟注全下。所以「比較常拿來開」跟「開完比較常跟注全下」，會排出兩個不同的順序。',
      '還有一個容易跳過的人。BTN 開池、小盲推以後，大盲約 13.6% 會再推到 15bb，連 A9o 都推。走到那裡，BTN 還要多面對一家。這篇接下來只看大盲棄牌，輪回開池方補到 10bb。',
    ],chart:chart('BTN 的十二組不同花牌，有幾組先開到 2bb？',()=>nines.map(h=>
      [h,round(nodes[buttonBack].hands[h].reach)]),
      '圖上只乘入 BTN 先前開池的頻率。還沒乘小盲推、大盲棄牌的機率，也還沒扣掉撞牌。4.27 組描述的是 BTN 在這條線上留下的牌。',null,' 組')},
    {title:'同一個底池，小盲和 BTN 的價格不同',paragraphs:[
      '小盲推之前，底池 4.5bb。他已經投入 0.5bb，再放 9.5bb，現在有 14bb。你先前開的 2bb 都在裡面，還要補 8bb。跟了以後總共 22bb，單挑直接攤牌，平分算一半，權益要有 8 ÷ 22，也就是 36.36%。',
      '如果站回小盲，只看被 BTN 跟的情況，他是再出 9.5bb 分同一個 22bb，要 43.18% 才能靠這個結果打平。他還有兩家都棄牌、直接拿走 4.5bb 的機會。BTN 跟注以後，就沒有這個好處了。',
      '原解裡 T9o 跟注比棄牌只多約 0.025bb，K9o 卻多 0.38bb。遇到比這桌更緊的小盲，先回頭看 T9o 的邊界。要動到 K9o，得先知道小盲少推的是哪些牌。',
    ],chart:chart('大盲棄牌，BTN 補 8bb 相對棄牌的 EV',()=>nines.map(h=>
      [h,gap(buttonBack,h,'C','F')]),
      'Q9o 的代價比 J9o 還大。想把這四手簡化成一條規則，先把明顯能跟注全下的 K9o 挑出來，再處理靠近零的幾手。',null,'bb',2)},
    {title:'把小盲推的 112 組小 A 挑出來',paragraphs:[
      '這桌小盲從 A2 到 A8，同花、不同花全部推。每種踢腳十六組，七種一共 112 組。BTN 這四手都沒有 A，也沒有 2 到 8，剛好一組都沒擋掉。現在讓四手牌輪流跟完全相同的這批小 A 攤牌。',
      '對 A6，K9o 的 K 和 T9o 的 T 都比 6 大，也都比 A 小。只看成對，踢腳從 K 換成 T 少了什麼？再看順子。K 和 9 同時用上只有 9 到 K 這一種順子，T 和 9 卻能一起湊成 6 到 T、7 到 J、8 到 Q、9 到 K 四種。',
      '換到小盲推的 QJo，K9o 還沒中對就已經領先，攤牌權益約 57.6%。T9o 兩張都比較小，只剩 33.9%。這就能看出來，雖然 K9o 對小 A 的成績排在最後，碰到兩張都比 K 小的高牌時卻能把差距賺回來。',
    ],chart:chart('只對小盲推出的 A2 到 A8，BTN 的單挑權益',versusLowAces,
      '這 112 組約占 T9o 排卡後對手推牌的三分之一。若小盲把弱 A 拿去平跟，T9o 會少掉一批權益明顯高過跟注門檻的牌。')},
    {title:'CO 的 K8s 幾乎全部棄牌，Q8s 卻常常跟注全下',paragraphs:[
      '現在換 40bb 的 CO 開到 2bb，BTN 棄牌。小盲仍推 10bb，大盲也棄牌。CO 仍然補 8bb 分 22bb，但小盲的全下範圍從對 BTN 的 28.1% 縮到 18.9%。拿剛才那 112 組小 A 來看，A2o、A3o、A4o 已經都不推了。',
      'K8s 和 Q8s 各四組，全部開到 2bb。對手推的 KJo 會壓制 K8s，Q8s 卻還有兩張不同點數的牌可以中對。單挑 KJo，K8s 約 31.2%，Q8s 約 38.9%。再換成 KQo，兩手都被壓制，Q8s 就只剩約 28.7%。',
      '整批算完，K8s 幾乎都棄牌，Q8s 有約 74% 跟注全下，J8s、T8s 則每次都跟注全下。注意 Q8s 跟注的 EV 其實略低於棄牌，只差 0.00032bb。這種微小差距可能來自求解收斂誤差，把跟注和棄牌視為差不多就好。',
    ],chart:chart('同樣補 8bb，CO 跟注相對棄牌的 EV',()=>['K8s','Q8s','J8s','T8s','87s'].map(h=>
      [h,gap(cutoffBack,h,'C','F')]),
      '最後一手 87s 又棄牌了。它雖然更連，卻只有 3.3% 先開池，四組裡只有 0.132 組走到這裡。別為了極少走到的例外，改掉整排同花牌。',null,'bb',2)},
    {title:'自己把勝率乘回去，為什麼會算出應該跟？',paragraphs:[
      '用 BTN 的 J9o 試一次。從小盲的手牌移除一張 J、一張 9 擋住的組合，剩下的每組乘上推牌比例。用這些組合加權單挑權益表，約有 36.60%。乘上 22bb 再扣 8bb，試算比棄牌多約 0.05bb。',
      '可是原解少約 0.07bb。價格沒有算錯，少了其他人怎麼棄牌的資訊。例如大盲要棄牌才輪到你，他會把 A9o 推出去，卻把 Q9o 棄牌。知道他棄牌了，剩下的牌就未必跟隨機拿掉兩張一樣。',
      '這個試算只處理自己與小盲撞牌，用一般牌堆的單挑權益。即使有大盲的棄牌範圍，也不能從差額反推出原解如何處理餘牌，或把所有誤差歸給大盲。遇到跟棄牌翻轉，實戰先採用同條線的原解。',
    ],chart:chart('只用兩家估算，與原解的跟注 EV 比較',compareCalls,
      '87s 的差距更大。能湊順子只解釋了部分權益，不能取代整個決策。看這種低頻分支，先檢查有多少組走得到，再決定值得花多少時間。',null,'bb')},
    {title:'如果小盲少推一半的小 A，先放掉哪一手？',paragraphs:[
      '回到 BTN。假設你已經看過幾次，小盲拿 A2 到 A8 會留著跟注。先試著把這一整段的推牌比例都減半，其他牌不動。T9o 原本不擋這些小 A，112 組會少掉 56 組。對手推下來，剩下每一種牌的占比也都要重新算。',
      'T9o 遇到這些小 A，兩張底牌都能靠中對超過對方的小踢腳，還有機會用兩張牌成順。K9o 碰到小 A 卻沒有同樣多的順子。反過來，遇到 QJ，K9o 不用中對也有機會靠 K high 贏。'
    ],chart:chart('只用兩家底牌試算，BTN 補 8bb 比棄牌多賺多少？',()=>
      ['T9o','K9o'].flatMap(h=>[1,.5].map(share=>{
        const rows=shoveRange('BTN',h).kept.map(({name,w,eq})=>({eq,w:isLowAce(name)?w*share:w}));
        const equity=rows.reduce((s,r)=>s+r.eq*r.w,0)/mass(rows);
        return [h+(share===1?' 原本':' 小 A 減半'),+(equity*(nodes[buttonBack].pot+8)-8).toFixed(4)];
      })),
      '兩手跟注都變差，T9o 的估計值從正轉負，K9o 仍為正。和前一張圖一樣，這個算法看不見其他人的棄牌。它能幫你排出先檢查哪一手，無法算出對方少推到哪一組，原解就會改成棄牌。',null,'bb',1)},
  ],
  transfer:'同一組籌碼，改成千人一般賽剩 152 人，為什麼對照表沒有 BTN 拿 T9o 跟注全下的數字？',
  resolution:'這次 BTN 的 T9o 第一個決定就全推到 15bb，沒有開到 2bb 的組合。遇到空白，先回上一個決定檢查。完全沒走到、少量開池但沒有收錄後續、真的走到而且全部棄牌，是三種不同的情況。',
  rule:'先把到達這個尺寸的牌數清楚。遇到踢腳順序倒過來的例外，把對手最常推的牌分組，逐組比較中對、被壓制和做成順子的機會，最後用原解檢查是否真的跨過跟注門檻。',
};

export const thirdShortLessons=[connectors,four,queen,calls];
