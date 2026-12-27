import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {callEV} from '../core/rfi-evidence.js';
import {compare,step} from './jam-small-evidence.js';
import {duels,estimates,grid,round,start} from './tiny-blinds-evidence.js';
import two from './tiny-blinds-two.json' with {type:'json'};
import three from './tiny-blinds-three.json' with {type:'json'};

const pushers=['UTG+1','CO'];
const small=grid([3],['UTG',...pushers],'SB');
const connectors=['87o','T7o'];
const overcards=['K7o','K8o','Q8o','J8o'];

function tables(depth,data){
  return grid([depth],pushers,'BB').map(bb=>{
    const sample=data[bb.jam];
    const sb={...bb,seat:'SB',id:sample.small};
    const after={...bb,id:'tiny-'+depth+'-'+bb.pusher+'-sb-call-BB'};
    return {bb,sb,after,sample};
  });
}

const atTwo=tables(2,two),atThree=tables(3,three);
const spots=rows=>rows.flatMap(({bb,sb,after})=>[sb,bb,after]);
const rates=rows=>rows.flatMap(({bb,after})=>[
  [bb.pusher+' 推，小盲棄',rate(bb.id,'C')],
  [bb.pusher+' 推，小盲跟',rate(after.id,'C')],
]);

const seven={
  ...start('seven','8s7d',small[1],[small[0],...spots(atThree)],['T7o','87s','K4o']),
  title:'小盲的 87o 跟 UTG+1 推 3bb，換成 CO 推卻跟 T7o',
  intro:'八人桌，每人 3bb。UTG+1 全下，棄到你的小盲。8♠️7🔷 夠跟，T♠️7🔷 先放掉。把全下的人換到 CO，他推得更寬，這兩手的跟棄卻對調了。',
  question:'對手多推 K8o、Q8o 和 J8o，你寧可拿 8 去擋，還是拿 T 跟他攤牌？',
  feedback:'你拿 8 確實少碰到幾組，但碰到時更常被踢腳壓住。再看大盲多常跟進來，才能判斷小盲的價格。',
  sections:[
    step('兩手牌都只差一點',[
      'UTG 約 30.02% 推。你在小盲拿這兩手都棄，87o 跟一次也只少 0.002bb。UTG+1 約 32.88% 推，87o 跟注多賺 0.023bb，T7o 跟注還少 0.015bb。',
      'CO 約 43.77% 推。這次 87o 跟一次少 0.011bb，T7o 卻能多賺 0.024bb。三個位置都先看跟注和棄牌差多少，只差 0.002bb，對手多推幾手牌就可能改變結果。',
    ],'每人 3bb，輪到小盲時跟注比棄牌多賺多少？',
    ()=>compare(small,connectors),
    '每桌都假設開池的人直接全下，其餘人已棄到小盲，大盲還沒行動。只算籌碼。','bb','call'),
    step('CO 多推的牌，有些會讓你中對還落後',[
      'UTG 和 UTG+1 都不推 K7o、K8o、Q8o、J8o，CO 四手全推。先拿 K8o 算。你手裡有 8♠️，對手還有三張 8，每張都能搭三張不同花的 K，剩九組。',
      '換拿 T♠️7🔷，十二組 K8o 都還在。對手能多拿到三組，可是翻牌來 8 和來 T 對這兩手的意義差很多。',
    ],'還沒扣掉小盲手牌，三個位置拿到哪幾手會直接推？',
    ()=>compare(small,overcards,(s,h)=>rate(s.jam,'RAI',h)),
    '兩手都拿著 7🔷，K7o 同樣只剩九組。先把這種兩邊都擋到的牌分開。','%','jam'),
    step('少碰到 K8o，也少了靠一張 T 反超的機會',[
      '假設 CO 拿 K❤️8☘️，公牌是 T🔷8❤️4☘️3♠️2🔷。你拿 87o 也是一對 8，輸在 K 踢腳。改拿 T7o，同一副牌靠一對 T 贏。',
      '單挑 K8o，87o 約有 30% 權益，T7o 約有 38%。換成 Q8o、J8o，87o 約有 29%，T7o 各有約 37% 和 36%。反例是 K7o，兩手都被壓住 7，反而是 87o 還有約 31%，比 T7o 好一點。',
    ],'先假設大盲棄牌，小盲單挑 CO 這四種牌能分回多少？',
    duels(small[2],connectors,overcards),
    '每種對戰按合法花色和公牌抽樣 25 萬次，平手算一半。這四手只能解釋碰到它們的差別。','%'),
    step('把 CO 其他牌也算回來，單挑仍是 87o 多一點',[
      '按 CO 每手牌能推的組數加權，先不計其他人的底牌，87o 約有 36.14%，T7o 約有 35.71%。前面挑出來的三種 8，還不足以讓整個單挑結果反過來。',
      '小盲補 2.5bb，若大盲棄牌就爭 8bb，打平只要 31.25%。只照這筆帳，兩手對三個位置全都會跟，卻連 UTG 推的那桌都答錯。',
    ],'只扣掉小盲手牌，和各位置整個全下範圍單挑的估計權益',
    estimates(small,connectors),
    '這裡暫時沒用其他玩家的棄牌資訊，也沒考慮大盲跟注。兩張牌單挑的順序，未必等於小盲跟注 EV 的順序。','%'),
    step('你跟完，大盲還有八成多會跟',[
      '你跟 UTG+1 的全下，大盲約 85.85% 跟進來。你跟 CO 的全下，大盲約 87.28% 跟。這兩桌絕大多數時候都要贏過兩家，才拿得走整池。',
      '三人攤牌，底池變成 10bb。小盲補的是 2.5bb，得分回 25%。大盲只補 2bb，分回 20% 就夠。同樣是跟到 3bb，小盲得再多補半個大盲。',
    ],'小盲先棄或先跟，大盲接著跟注全下的整體頻率',
    ()=>rates(atThree),
    '圖上還沒指定小盲有 87o 或 T7o。想把兩手的差距拆到每一分，還得分別扣掉它們，重算大盲跟棄和三人攤牌。','%','call'),
    step('挑一手比較不必猜的牌',[
      '如果對手比你想的少推幾種 8，T7o 靠 T 反超那幾手牌的機會也會變少。別把 T7o 跟 CO 這一點好處，當成小盲永遠能跟到 T 高。',
      '換成 8♠️7♠️，三次都跟，每次都至少多賺 0.34bb。再看 K4o，對 UTG 跟或棄只差 0.001bb，對 CO 跟一次卻多 0.17bb。先分清楚哪些手牌棄掉真的可惜。',
    ],'小盲換拿 K4o 或 87s，跟注相對棄牌的 EV',
    ()=>compare(small,['K4o','87s']),
    '87o 對 UTG 和 CO 都棄，87s 卻有很大的跟注空間。下次看小盲的牌，別漏掉花色。','bb','call'),
  ],
  transfer:'CO 推 3bb。小盲的兩手牌，單挑分別有 36% 和 35%，可以直接把 36% 那手排前面嗎？',
  resolution:'還不夠。大盲若棄牌，兩手都超過 31.25%。但大盲很常跟，得再看兩手各自遇到他跟進來時能否分回 25%，以及這種情形各有多常見。',
  rule:'面對全下，小盲要先看身後的大盲會不會補。只挑幾手被壓住踢腳的對戰，很容易把兩手接近的牌排錯。',
};

// BB faces a closed pot. Keep the SB's two cards in the deal on both branches.
function stages({sample},label,h){
  return ['F','C'].flatMap(a=>{
    const side=label+(a==='C'?' 小盲跟':' 小盲棄');
    const {base,folded}=sample.lines[a].hands[h];
    return [[side+' 先算三家',percent(base.main)],[side+' 加五家棄牌',percent(folded.main)]];
  });
}

function checkEV({sample,after,bb},h,a,label){
  const {pot,hands}=sample.lines[a];
  return [
    [label+' 試算',round(pot*hands[h].folded.main-sample.call)],
    [label+' 原解',callEV(a==='C'?after.id:bb.id,h)],
  ];
}

const low=['52o','82o','32o'];
const cutoff=atThree[1];
const fiveTwo={
  ...start('five-two','5s2d',cutoff.after,spots(atThree),['82o','32o','87o','棄牌效應']),
  title:'大盲拿 52o 面對 3bb 全下，小盲一跟，價格更好怎麼反而要棄？',
  intro:'每人 3bb 的八人桌。CO 全下，BTN 棄牌，小盲跟。你在大盲拿 5♠️2🔷，補 2bb 能爭 10bb，最後卻該棄牌。如果剛才小盲先棄，你只能爭 7.5bb，反而夠跟。',
  question:'小盲多放 2.5bb，讓你的打平門檻從 26.67% 降到 20%。52o 平均能分回的比例掉了多少？',
  feedback:'用同一手 52o 分兩次發牌。小盲棄的時候，他的牌仍在牌堆外。小盲跟的時候，還得把他一起排進去比大小。',
  sections:[
    step('先讓小盲棄牌，52o 比 82o 好跟',[
      '底池裡有 CO 的 3bb、小盲的 0.5bb、你的 1bb 和全桌的 1bb 前注。你再補 2bb，最後是 7.5bb，打平要拿回 26.67%。',
      '對 CO 的全下，52o 跟一次比棄多 0.037bb。82o 少 0.007bb，跟注只有 0.5%。換成 UTG+1 推，兩手都過得了這一關。再往下試 32o，兩家推都該棄。',
    ],'小盲棄牌，大盲補 2bb 單挑，跟注相對棄牌的 EV',
    ()=>compare(atThree.map(t=>t.bb),low),
    '52o 和 82o 對 CO 都很接近打平。能不能穩定地跟，要看他用哪些牌推。','bb','call'),
    step('52o 既能湊小順子，也會輸給更大的 5',[
      '假設 CO 拿 A❤️K☘️，公牌 A☘️3❤️4🔷J☘️9♠️。你拿 5♠️2🔷，A 到 5 的順子贏一對 A。換成 8♠️2🔷 沒成順子，連一對都沒有。',
      '更常牽動勝負的還有踢腳。對上 K8o，82o 只有約 24% 權益，52o 約有 35%。換成 A5o，這次只剩約 25% 的就變成 52o。',
    ],'大盲單挑 CO 三手會推的牌，52o 和 82o 各有多少權益？',
    duels(cutoff.bb,['52o','82o'],['AKo','K8o','A5o']),
    '各按合法花色和公牌抽樣 25 萬次，平分算一半。這裡沒用到其他人的底牌。','%'),
    step('小盲跟進來，52o、82o、32o 全都棄',[
      '小盲也放滿 3bb。你只要再補 2bb 就打光了，三人各 3bb，加上 1bb 前注，一起爭 10bb，沒有邊池。',
      '現在跟 CO 的全下，52o 平均少拿 0.080bb。加回你要補的 2bb，平均分回 1.92bb，也就是 19.20%。換成 UTG+1 推，跟一次還是少 0.065bb。',
    ],'小盲跟注以後，大盲補 2bb 加入三人底池，跟注相對棄牌的 EV',
    ()=>compare(atThree.map(t=>t.after),low),
    '這三手都不夠跟。52o 依然是其中最接近打平的一手。','bb','call'),
    step('只算 CO 和兩盲，會把 52o 算成跟注',[
      '把 52o 留在你手裡。先按 CO 全下和小盲跟注的頻率抽兩家的底牌，排除撞牌，再發五張公牌。平均分回 21.42%，比打平要的 20% 還多。',
      '這樣少用了一個線索。CO 推以前，UTG 到 HJ 連四家都棄。CO 推完，BTN 也棄了。改按這五個位置各自的棄牌頻率發出他們的牌，重新算你會遇到的兩手牌和五張公牌，52o 只剩 19.22%。',
      '小盲棄牌也重算一次。照樣發給他兩張牌，改用他會棄的比例，攤牌時不比他的牌。五家棄牌也算進來，你能分回 27.24%。小盲跟進來，你從 27.24% 降到 19.22%，比打平門檻從 26.67% 降到 20% 的幅度更大。',
    ],'大盲 52o，先算推的人和兩盲，再計入其餘五家的棄牌，平均分回多少？',
    ()=>atThree.flatMap(t=>stages(t,t.bb.pusher,'52o')),
    '每列抽樣 200 萬次。另換一組亂數重算核對。單列權益的 95% 抽樣誤差約正負 0.06 個百分點，只涵蓋抽樣波動。','%'),
    step('三人攤牌的平手，不見得拿一半',[
      '面對 CO 推、小盲跟，52o 約有 18.86% 能獨贏，另有 0.91% 能跟別人分。你和其中一家並列第一，只拿 5bb。三家同大，每人拿 10bb 的三分之一。',
      '換成 8♠️7🔷，光是獨贏就有 23.17%，已經夠跟。把分池算回來，平均能拿回 23.79%，大約是 2.38bb。',
    ],'CO 推、小盲跟，計入五家棄牌後，大盲獨贏、平分的機率和平均分回的比例',
    ()=>['52o','87o'].flatMap(h=>{
      const row=cutoff.sample.lines.C.hands[h].folded;
      return [['獨贏',row.win],['平分',row.split],['平均分回',row.main]].map(([label,v])=>[h+' '+label,percent(v)]);
    }),
    '每手前兩列是互斥的結果。每手的第三列已經把平分的部分按贏家人數拆好，不能把三列相加。','%'),
    step('把比例換回大盲，跟原解核一次',[
      'CO 推、小盲跟，52o 試算是 10bb 乘 19.22% 再減 2bb，約少 0.078bb。原解少 0.080bb。小盲改棄牌，試算多 0.043bb，原解多 0.037bb。',
      '32o 在三人底池差得更多，試算少 0.180bb，原解少 0.196bb。兩邊都會棄，差額卻超過單次抽樣誤差能解釋的程度。這只能核對跟棄的方向，不能當成還原了原解每一筆收益。',
    ],'都是 CO 推 3bb，大盲跟注比棄牌多拿多少？',
    ()=>[...checkEV(cutoff,'52o','F','52o 小盲棄'),...['52o','32o','87o']
      .flatMap(h=>checkEV(cutoff,h,'C',h+' 小盲跟'))],
    '先確認小盲有沒有跟，再選 7.5bb 或 10bb 當分母。兩種情況你都只補 2bb。','bb','call'),
  ],
  transfer:'同一桌改拿 87o。CO 推 3bb、小盲跟，大盲要分回多少籌碼？原解能拿回多少？',
  resolution:'補 2bb 就打光，分回 2bb 打平。跟注比棄牌多 0.373bb，所以平均分回 2.373bb。這手多出來的餘裕，比 52o 在單挑底池裡大得多。',
  rule:'多一個人跟全下，先換掉打平要的比例，再把他會跟的牌和其餘人的棄牌放回去。兩邊降了多少，才決定你能不能多跟一手。',
};

const twoBlinds={
  ...start('two','8s2d',atTwo[1].sb,[...spots(atTwo),...spots(atThree)],['32o','J2o','54o','72s','22','棄牌效應']),
  title:'只剩 2bb，82o 在小盲要棄，換到大盲卻連兩家都跟',
  intro:'八人桌，每人 2bb，CO 全下，BTN 棄牌。小盲的 8♠️2🔷 還是要棄。如果改坐大盲，即使小盲已經跟了，你拿同一手牌也能再跟進去。',
  question:'兩個人起手都有 2bb。小盲和大盲只差先放了半個盲注，為什麼結果差這麼多？',
  feedback:'先算三人都打光的 7bb 底池。小盲要補 1.5bb，大盲只補 1bb。再看真正能分回的比例落在哪裡。',
  sections:[
    step('小盲跟到八成，還是有些牌放掉比較好',[
      '每人 2bb，UTG+1 約 38.04% 推，CO 約 50.32% 推。其餘人棄到小盲，對這兩個位置，小盲分別跟 80.92% 和 82.44%。',
      '82o 和 32o 都在該棄的那一側。對 CO 推，82o 跟一次少 0.244bb，已經超過起手籌碼的一成。J2o 跟一次卻能多拿 0.024bb，換成 UTG+1 推又略低於打平。',
    ],'2bb 小盲面對兩個位置全下，跟注相對棄牌的 EV',
    ()=>compare(atTwo.map(t=>t.sb),['82o','32o','J2o','54o']),
    '54o 對 UTG+1 推，跟一次只多 0.003bb。這手和 32o 都是小連張，棄掉的代價卻不一樣。','bb','call'),
    step('輪到大盲，82o 和 32o 都夠跟',[
      '小盲若棄牌，大盲把最後 1bb 補上去，和對手各放 2bb，另有小盲的 0.5bb 和 1bb 前注，最後爭 5.5bb。分回 18.18% 就打平。',
      '小盲若跟，最後是 7bb，大盲只要拿回 14.29%。小盲要補的是 1.5bb，同一個底池要拿回 21.43% 才打平。小盲也有可能單挑，大盲若棄牌，小盲補 1.5bb 爭 6bb，門檻是 25%。',
    ],'大盲拿 82o 或 32o，小盲先棄或先跟，大盲跟一次比棄多拿多少？',
    ()=>atTwo.flatMap(({bb,after})=>[[bb,'小盲棄'],[after,'小盲跟']].flatMap(([s,label])=>
      ['82o','32o'].map(h=>[s.pusher+' '+label+' '+h,callEV(s.id,h)]))),
    '這裡四種情況大盲都能跟。小盲多補 0.5bb，而且還要等大盲決定。兩個位置的對手和價格都不同。','bb','call'),
    step('小盲能指望大盲棄牌嗎？',[
      '你在小盲跟 CO 推的 2bb，大盲約 99.71% 跟進來。換成 UTG+1 推，你跟完，大盲約 99.94% 跟。小盲得先有打三人底池的準備。',
      '大盲拿 82o 面對 CO 推，小盲棄或跟，大盲兩次都跟 99.5%。跟了分別多 0.439bb 和 0.250bb。這裡那一點點棄牌，不能解讀成有一種花色值得特別丟掉。',
    ],'2bb 大盲，面對全下與小盲兩種行動，整體跟注有多常見？',
    ()=>rates(atTwo),
    '圖用大盲當下所有手牌。99.5% 才是單看 82o 的結果，十二種不同花搭配合在一起。','%','call'),
    step('把每家從 2bb 加到 3bb，三人攤牌仍然分回約 18%',[
      'CO 推 2bb，小盲跟。先固定大盲拿 82o，按這兩家的實際全下和跟注頻率抽底牌。發到河牌，大盲平均約拿回 19.98%。把前面四家和 BTN 各自會棄掉的牌也發出去，降到 17.95%。',
      '每人改成 3bb。CO 推、小盲跟的牌都變了，同樣把五家棄牌算進來，大盲分回約 17.72%。兩個結果相差很小，偏偏 2bb 時補 1bb 爭 7bb，3bb 時要補 2bb 爭 10bb。',
    ],'CO 推，大盲拿 82o，改變小盲的行動和每人籌碼，估計能分回多少？',
    ()=>[atTwo[1],atThree[1]].flatMap(t=>stages(t,t.bb.depth,'82o')),
    '每列抽樣 200 萬次，平分按贏家人數拆。小盲若棄，仍會抽出他的底牌，只在另兩家之間比大小。','%'),
    step('多 1bb，跟注從多拿 0.25bb 變成少拿 0.23bb',[
      '小盲已跟 CO 推的 2bb，大盲 82o 用 7bb 乘 17.95%，扣掉要補的 1bb，約多 0.257bb。原解多 0.250bb。',
      '每人 3bb，換成 10bb 乘 17.72%，扣掉 2bb，約少 0.228bb，原解少 0.227bb。把 CO 換成 UTG+1，也是一樣從跟注變成棄牌。',
    ],'小盲已跟，大盲 82o 跟注相對棄牌的籌碼收益',
    ()=>[...atTwo,...atThree].flatMap(t=>checkEV(t,'82o','C',t.bb.depth+' '+t.bb.pusher)),
    '試算用未四捨五入的權益。3bb 時棄牌能留下 2bb，2bb 時棄牌只留下 1bb，別把兩桌剩下的籌碼混在一起。','bb','call'),
    step('回到小盲，最小的口袋對子也可以放心跟',[
      '每人 2bb。你在小盲拿 72s，面對 CO 推，跟注只有 52%，跟和棄相差 0.001bb。改拿 22，雖然兩張都是最小的 2，跟一次卻多賺 0.436bb。',
      '就算是推得比較少的 UTG+1，22 也能多賺 0.415bb。小盲把 82o 跟進去或把 22 丟掉，一次損失就比 72s 多跟幾次大得多。',
    ],'2bb 小盲拿 72s 或 22，跟一次比棄牌多拿多少？',
    ()=>compare(atTwo.map(t=>t.sb),['72s','22']),
    '小盲補的 1.5bb 是起手籌碼的四分之三。只剩 2bb，仍要算這一筆值不值得跟。','bb','call'),
  ],
  transfer:'大盲跟進三人底池。假設兩桌都能分回 18%，2bb 和 3bb 各賺多少？',
  resolution:'2bb 時 7bb 乘 18% 減 1bb，平均多拿 0.26bb。3bb 時 10bb 乘 18% 減 2bb，變成少拿 0.20bb。只換價格，不改權益，就足以改變跟棄。',
  rule:'籌碼越短，先放的半個或一個盲注占比越高。先算你還得補多少，再看有幾家能跟你分這個池。',
};

export function lastBlindLessons(){
  return [seven,fiveTwo,twoBlinds];
}
