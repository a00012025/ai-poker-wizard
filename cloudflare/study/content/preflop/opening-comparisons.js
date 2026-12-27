import {classes,classSize,handFrequency} from '../../hand-classes.js';
import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';

function calledByNineSix(depth,hero){
  const id='c'+depth+'-BB-UTG';
  const action=depth===3?'C':'F';
  const holding=versus(id,hero,action).kept.find(h=>h.name==='96o');
  const pot=nodes[id].pot+depth-1;
  return +(holding.eq*pot-depth).toFixed(2);
}

export const nineSix={
  title:'如果知道大盲剛好拿 96o，還想讓他跟嗎？',
  paragraphs:[
    '換個問法。對手直接棄牌，你收走 2.5bb。假設有人願意告訴你，大盲手上就是 96o。你拿 98s 推 4bb，等他跟完要分到多少，才會比他直接棄牌更划算？',
    '被跟注時，先拿回自己的 4bb，再多贏 2.5bb，合計要從 9.5bb 裡拿回 6.5bb。換算成所需權益是 68.42%。用兩手牌所有相容的花色配對模擬發完公共牌，平手各分一半，98s 對 96o 竟然也剛好在 68.4% 左右。',
    '把碼量降到 3bb，打贏攤牌能分的底池小了，現在要 5.5 ÷ 7.5 ≈ 73.3% 才能多賺。98s 一樣壓著 96o，這次卻更希望他棄牌。回到 4bb，把 98s 換成 T9s，對 96o 有約 74% 權益，才真正想讓它跟注。',
    '要注意，4bb 的 96o 實際上全部棄牌，UTG 的 98s 也沒推。這幾個數字只回答碰巧兩家拿到指定手牌、其餘六家都棄牌的假設。模擬本身有誤差，兩個數字都約 68.4%，只能說對手跟注或棄牌對你來說收益很接近。',
  ],
  chart:chart('只讓大盲拿 96o 跟注全下，UTG 平均多拿回多少？',()=>[
    ['3bb · 98s',calledByNineSix(3,'98s')],
    ...['98s','T9s','98o'].map(h=>['4bb · '+h,calledByNineSix(4,h)]),
  ],'每格都已扣掉自己推的籌碼，對照的是對方直接棄牌時能收走的 2.5bb。權益超過一半，只保證兩人投入相同金額的那部分有利。',null,'bb'),
};

export const kingKicker={
  title:'大盲已經棄牌了快四分之三，K9o 怎麼還推不出去？',
  paragraphs:[
    '先假設 BTN 和 SB 都棄牌。CO 拿 K9o 推 6bb，扣掉手上的 K 和 9，大盲約有 37% 會跟注。雙方打光總池 13.5bb，CO 得分到 6 ÷ 13.5 ≈ 44.4%，這次被跟注才不會虧。',
    '按大盲每手牌跟注全下的組數加權，K9o 被跟注時約有 45% 攤牌權益，勉強拿得回 6bb。改推 10bb，大盲只剩約 26% 會跟注，K9o 卻只能分到 21.5 × 37.55% ≈ 8.07bb。每次被跟注平均少了約 1.93bb。',
    '把 9 換成 J。有趣的是，推 10bb 被大盲跟注全下，KJo 平均也拿不回 10bb，約少 0.81bb。KJo 的好處是每次被跟注少虧一個多盲，還保留了對手棄牌能贏的 2.5bb。',
    '回去檢查題目。假設 BTN 和 SB 永遠棄牌，K9o 推 10bb 光對大盲，試算還有 74% × 2.5 − 26% × 1.93，約賺 1.35bb。原解在 CO 推卻虧 0.094bb。前面的試算漏了 BTN、小盲先跟注全下和多人攤牌，也沒模擬其他人棄掉哪些牌。把最後一道關卡單獨算完，還不能替 CO 決定該不該推。',
  ],
  chart:chart('BTN、小盲都棄牌，CO 對大盲跟注全下的範圍的估計勝率',()=>
    ['K9o','KJo'].flatMap(h=>[6,10].map(d=>[
      h+' · '+d+'bb',percent(versus('c'+d+'-BB-CO',h,'C').eq)
    ])),
    '兩手從 6bb 到 10bb，被跟注時的勝率都掉了約 7%。10bb 打光要能分到 46.5% 才拿得回投入的籌碼，兩手都得靠一部分對手棄牌。'),
};

// Count gross entries and exits before netting. A switch between raise
// sizes with unchanged participation does not add or remove a combo.
function turnover(){
  const first=nodes['c12-UTG+1'],last=nodes['c17-UTG+1'];
  const fold=n=>n.actions.findIndex(a=>a.code==='F');
  const from=fold(first),to=fold(last);
  const groups={口袋對減少:0,不同花減少:0,不同花增加:0,同花增加:0};
  for(const h of classes){
    const delta=classSize(h)*(handFrequency(h,first.hands[h])[from]-handFrequency(h,last.hands[h])[to]);
    if(!delta)continue;
    const kind=h.length===2?'口袋對':h.endsWith('s')?'同花':'不同花';
    const label=kind+(delta<0?'減少':'增加');
    groups[label]=(groups[label]??0)+delta;
  }
  return Object.entries(groups).map(([name,w])=>[name,+w.toFixed(2)]);
}

export const changedHands={
  title:'範圍只多了一組，實際上換了幾組牌？',
  paragraphs:[
    '這次把 169 格都比完。每手把開池和全下合起來，比較 12bb 跟 17bb 願意玩的比例，再乘上這手牌有幾個組合。比方 A9o 從 79% 降到 22%，少了 12 × 57% = 6.84 組，比 55 還多。',
    '退出的還有 44、KTo 和 QTo。合計口袋對少了 11.19 組，不同花少了 11.46 組。另一邊，QJo 反而從 54% 開到 98%，補回 5.28 組。再把 98s、J9s、T8s 這些同花牌的增加算進來，同花一共多了 18.48 組。',
    '所以入池手牌從約 233.10 組變成 234.21 組，表面只差 1.11 組，裡面卻有 22.65 組退出、23.76 組進來。這裡以每種手牌在 1,326 組裡的數量換算，個別混合頻率有四捨五入。',
    '哪些差別會影響翻後？假設 17bb 開到 2bb，翻牌是 Q、J、8，J9s 可以用一張 T 完成順子，T8s 則等 9 做順，兩手現在還各有一對。12bb 它們連翻前都沒入池。要比較兩個深度的翻牌範圍，最後還得把直接推的牌拿掉，再扣掉公共牌。',
  ],
  chart:chart('UTG+1 從 12bb 到 17bb，依牌型分開算進出',turnover,
    '減少和增加分開加總，才看得到 QJo 這個例外。只看不同花合計少了 6.18 組，很容易以為每一手都變緊。',null,' 組'),
};

export const newCallers={
  title:'KJo 也開始跟注全下，JTs 被跟注的勝率怎麼還上升？',
  paragraphs:[
    '回到 17bb。先假設只有大盲能跟，扣掉你手上的 J 和 T。你在 CO 推，大盲約有 193 組會跟。換你在 BTN 推，大盲會跟的牌增到 262 組。新增的約 69 組裡，KJo 只占 8.82 組。其他牌呢？',
    '光是 A5o、A6o 就各多十二組，A7o 也多了約十組。JTs 對這些牌有約 48% 到 49% 勝率，碰到 KJo 卻只有約 32%。再加上六組 22，對這些小對子，JTs 能分到超過一半。',
    '把這次多跟注全下的牌單獨拿出來，按組合數和增加的跟注比例試算，JTs 對它們約有 45.6% 勝率。原本只有 40.2%，加進這批牌，才拉到 41.6%。對方多拿來跟注全下的牌裡，有能壓制你的 KJo，也有好幾手你更想碰到的牌。',
    '先想想新增的 69 組是從哪裡來的。原本遇到 CO 推時，這些組數都算在大盲的棄牌範圍裡。大盲棄牌，你直接拿 2.5bb。被這批牌跟注全下，平均只能拿回 35.5 × 45.6% ≈ 16.2bb，還不夠補回自己推的 17bb。可見大盲多跟了這批牌，雖然你被跟時的平均勝率提高了，卻比他直接棄牌少賺。BTN 的 JTs 整體多賺，還得回頭看身後本來有幾個人可以跟注全下。',
  ],
  chart:chart('你拿 JTs 推 17bb，只有大盲跟注時，估計有多少攤牌權益？',()=>{
    const co=versus('d17-CO-BB-2jam','JTs','C'),btn=versus('d17-BTN-BB-2jam','JTs','C');
    return [['CO 推，BB 跟',percent(co.eq)],['BTN 推，BB 跟',percent(btn.eq)],
      ['只看新增',percent((btn.won-co.won)/(btn.weight-co.weight))],
      ['只對 KJo',percent(btn.kept.find(h=>h.name==='KJo').eq)]];
  },'大盲原本願意跟 CO 全下的每一手牌，換成 BTN 推，跟注率都沒有降低。因此能逐手相減，單獨估算多跟的部分。試算沒有計入其他人棄牌透露的資訊。'),
};

export const facingDeuces={
  title:'大盲只改推一手 22，對 33 有多重要？',
  paragraphs:[
    '假設 CO 開了 33，BTN 和小盲都棄牌，大盲直接推。先拿 35bb 試算，已經放進去的 2.2bb 拿不回來，還要補 32.8bb 去分 71.5bb，打平要 45.9%。40bb 時則要補 37.7bb 去分 81.5bb，約需 46.3%。',
    '再來看大盲的推牌。扣掉 CO 手上的兩張 3，35bb 約有 51.25 組推，沒有 22。40bb 只剩 21.54 組，當中約 1.62 組是 22。這麼小的一段牌，竟然占了全部推牌的 7.5%。',
    '33 碰到 22 有約八成勝率，碰到 88、99 只剩約兩成。假設大盲把 40bb 的 22 全改成跟，其他牌照舊，用剩餘組合重算，33 對推牌的勝率從約 43% 掉回 40%。35bb 到 40bb 原本增加了約 6%，這一手就解釋了其中約 3%。',
    '即使有 22，打光也還差約 3% 才到門檻。這張圖只扣 CO 的兩張牌，按單挑模擬勝率加權，沒還原其他人的棄牌。要判斷一開始該不該開，還得乘回遇到大盲推的機率。40bb 拿 33，輪到大盲時估計只有約 1.8% 遇到這一推。',
  ],
  chart:chart('CO 拿 33，對大盲全下範圍的估計勝率',()=>
    [35,40].flatMap(d=>{
      const group=versus('c'+d+'-BB-CO','33','RAI');
      return [[d+'bb 原範圍',percent(group.eq)],[d+'bb 去掉 22',equityWithout(group,['22'])]];
    }),
    '35bb 的 22 已經全部跟注，拿掉前後完全一樣。40bb 這一格改動對整個策略很小，對那一小段會推的牌卻很大。'),
};

export const dominatedAces={
  title:'大盲少加注，最想留在平跟裡的 A 變多了嗎？',
  paragraphs:[
    '假設你用 A9o 開到 2.3bb，其他人都棄牌，大盲跟注。先不發翻牌，數數看他跟進來的 A 有多少比你大。100bb 的 LJ 實際上已經不開 A9o，這裡先假設照開，大盲沿用原來的策略。',
    '從 AQo 開始。拿走一張 A，本來十二組 AQo 剩九組。50bb 大盲只拿其中約 1.3 組跟，到了 100bb 卻拿約 7.6 組跟。光是 AQo 就多了六組左右。這就是少碰到 3bet 的另一面，強牌現在留在你想看的翻牌裡。',
    '把 AT、AJ、AQ、AK 同花和不同花一起算，約從 23 組變成 32 組。反過來，A2 到 A8 這些自己壓著的 A，從約 81 組略降到 78 組。大盲全部跟牌的分母從約 657 組變成 649 組，較好踢腳的 A 從約 3.6% 增加到 4.9%。',
    '那深碼碰到 A 高牌面就要少下注嗎？先別跳那麼遠。這裡連翻牌是哪張 A 都還沒決定，發出來以後要再扣一次牌，也得看別的兩張讓誰多了兩對或聽牌。這幾組數字提醒你，大盲平跟以後，不能直接劃掉 AQ。',
  ],
  chart:chart('LJ 拿 A9o，大盲平跟範圍裡比你大和比你小的 A',()=>
    [/^A[KQJT]/,/^A[2-8]/].flatMap((pattern,i)=>[50,100].map(d=>{
      const calls=versus('c'+d+'-BB-LJ','A9o','C').kept;
      const mass=calls.filter(h=>pattern.test(h.name)).reduce((sum,h)=>sum+h.w,0);
      return [(i?'A2–A8':'AT–AK')+' · '+d,+mass.toFixed(2)];
    })),
    '每格都扣了 LJ 手上的 A 和 9，再乘大盲平跟的比例。沒有算 AA、A9，也沒有把翻牌假設成已經有一張 A。',null,' 組'),
};

export const secondStraight={
  title:'真的翻到順子，還有幾組牌比我們大？',
  paragraphs:[
    '先固定 BTN 開到 2.3bb，小盲棄牌、大盲跟。翻牌 7♠️6🔷5❤️，你拿 43s。現在一張 8 還不夠，大盲要拿 84 或 98 才已經有更大的順子。這兩手有幾組能跟到翻牌？',
    '98s 翻前都加到 11.5bb，平跟裡一組也沒有。98o 卻十二組全部跟注。84o 全部棄牌，84s 全部跟注，扣掉你手上的 4 剩三組。合計十五組。剛才的 87o 呢？扣掉翻牌的 7♠️，大盲還有九組 87o。這些牌目前是頂對加雙頭順聽牌，不能算進已經贏你的十五組順子。',
    '再換成 53s，翻牌 7♠️6🔷4❤️。現在能贏你的是 85。你拿走一張 5，剩三組 85s 和九組 85o。乘上大盲平跟的 94.5% 和 47.5%，只剩 3 × 94.5% + 9 × 47.5% = 7.11 組。',
    '43s 跟 53s 同樣能排出三種順子，翻到七高順時，對面能拿出的更大順子卻差了一倍左右。當然，兩張翻牌也留下不同數量的兩對、暗三條和聽牌。真要決定下多少，下一步就要數那些被你打敗、又肯跟注的牌。',
  ],
  chart:chart('BTN 翻到順子，大盲平跟後已經領先的順子有幾組？',()=>
    [['43s','765',['84','98']],['53s','764',['85']],['54s','876',['95','T9']]].map(([hero,board,higher])=>{
      // All listed higher straights use two ranks absent from the rainbow board.
      const calls=versus('c100-BB-BTN',hero,'C').kept;
      const w=calls.filter(h=>higher.includes(h.name.slice(0,2))).reduce((sum,h)=>sum+h.w,0);
      return [hero+' · '+board,+w.toFixed(2)];
    }),
    '第三個例子是 54s 翻到 8❤️7🔷6☘️，大盲有 95s 和 T9o。三格都只數已經比你大的牌。要算落後機率，還得用各自扣完翻牌後的大盲全部跟注組數當分母。',null,' 組',2),
};

export const facingIsolation={
  title:'如果等到加注又棄牌，剛才補的半個盲怎麼算？',
  paragraphs:[
    '大盲看到小盲 limp，約有 39% 加到 3.5bb。小盲拿 87s 每次都跟，跟注比現在棄牌多賺 0.671bb。若回到還沒補那半個盲的時候，這一次先補再跟，和一開始就棄牌相比，還多賺 0.171bb。',
    '換成 87o。面對 3.5bb，大約 54% 棄牌、46% 跟，兩個動作的 EV 都顯示為零。可是一開始補的 0.5bb 已經放進去，現在不管再補 2.5bb 跟注或棄牌，從小盲第一次做決定算，都比直接棄牌少了約 0.5bb。',
    '再看看 65s。只有先 limp 的那一部分會到這裡，面對 3.5bb 全部跟注，跟比現在棄牌多了 0.468bb。扣完前面補的錢還差 0.032bb。換 76s，已經能拿回整筆 limp，再多約 0.063bb。',
    '那 87o 為什麼還肯補？大盲也有約 58% 直接過牌，這時只花半個盲就能看翻牌。把過牌、3.5bb、其他尺寸和直接推全部算回去，87o limp 還能多賺 0.186bb。不能拿碰到加注的結果，替每一次 limp 算帳。',
  ],
  chart:chart('30bb 小盲先補進，遇到大盲加到 3.5bb，EV 比起一開始棄牌多多少？',()=>
    ['87s','87o','65s','76s'].map(h=>[h,+(gap('bc30-C-R3.5',h,'C','F')-0.5).toFixed(3)]),
    '補進去的半個盲會影響第一次決定。真的輪到你面對 3.5bb，它已經在底池裡，65s 現在棄牌反而會放棄 0.468bb。',null,'bb'),
};

export const findingAces={
  title:'現在換你在大盲拿 KJo，什麼時候最容易遇到 AA？',
  paragraphs:[
    '80bb，小盲拿 AA 有 56.5% 會 limp。反過來，你拿 KJo 看到他補，猜他有 AA，猜中的機率有多高？先扣掉你的 K 和 J。小盲約有 886 組會 limp，其中 6 × 56.5% ≈ 3.39 組是 AA，除完只有約 0.38%。',
    '大盲拿 KJo 有近四成加到 3.5bb。假設你這次真的加了，小盲再加到 11bb。扣掉 KJo，這條線剩約 49.11 組，AA 有 2.84 組。這時再猜 AA，機率已經接近 6%。',
    '如果他加到 18bb，會更常猜中嗎？剩下約 45.34 組，數量跟前面很接近，AA 卻只剩約 0.54 組。反而是 AKo 從 1.4 組增加到約 4.72 組，QQ 從 0.64 組增加到 3.23 組。KJo 就算中 K，遇上 AK 也還是輸。',
    '所以遇到 18bb，即使 AA 變少，KJo 也不會跟更多。現在得補 14.5bb，跟完 37bb。遇到 11bb 只補 7.5bb，跟完 23bb。跟注成本和對手其他強牌的組數都變了，只追 AA 這一手，就會把防守方向猜反。',
  ],
  chart:chart('大盲拿 KJo，看到小盲這個動作後，AA 占這段範圍多少？',()=>
    [['先 limp','c80-SB','C'],['跟 3.5','bc80-C-R3.5','C'],['加到 11','bc80-C-R3.5','R11'],
      ['加到 18','bc80-C-R3.5','R18']].map(([label,id,code])=>[label,shareOf(versus(id,'KJo',code),['AA'])]),
    '每一格都只看走到該動作的小盲手牌，扣掉 KJo，未還原前六家棄牌。面對 3.5bb，小盲的 AA 全都會再加注，平跟裡一組也沒有。'),
};
