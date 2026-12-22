import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';

const topic='turn_bc';
const shared=['轉牌','ChipEV','下注被跟'];
const sizes=[20,30,50];
const third=['c20-BTN-Ad6s2h-XB-C-9c-X','c30-BTN-Ad6s2h9c-X','c50-BTN-Ad6s2h-XB-C-9c-X'];
const seats=[third[1],'c30-LJ-Ad6s2h9c-X'];
const prices=seats.map(id=>id+'-vs-R7p9');
const byStack=read=>third.map((id,i)=>[sizes[i]+'bb',read(id)]);
const bySeat=(ids,read)=>ids.map((id,i)=>[nodes[seats[i]].actor,read(id)]);
const pairExamples=[['Q🔷Q❤️','QdQh'],['J🔷J❤️','JdJh'],['T🔷T❤️','TdTh']];
const bet=a=>a.code!=='X';
const call=a=>a.code==='C';
const raise=a=>a.code.startsWith('R');
const freq=x=>+(100*x).toFixed(1);
const share=(id,side,choose)=>freq(jointDeal(id)[side].rows.reduce((s,row)=>s+(choose(row)?row.weight:0),0));
const idx=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>freq(suitDecision(id,c).freq[idx(id,code)]);
const ev=(id,c,take,alt)=>{
  const h=suitDecision(id,c);
  return +(h.ev[idx(id,take)]-h.ev[idx(id,alt)]).toFixed(3);
};

const depth={
  id:'core-turn-barrel-depth',topic,title:'轉牌同樣低於 A，為什麼 TT 一直打，QQ 卻停下來？',
  aim:'把翻牌下注固定在三分之一池，找出 20、30、50bb 第二槍先少掉哪些牌',
  tags:[...shared,'20bb','30bb','50bb','BTN','BB','SRP'],focus:'QQ',spectrum:third[2],
  nodeIds:[...third,prices[0],...third.map(id=>nodes[nodes[id].parent].parent)],
  intro:'BTN 開池，BB 跟注。翻牌 A🔷6♠️2❤️，BB 過牌，BTN 打三分之一池，BB 跟。轉牌 9☘️，BB 又過牌。你拿 QQ，公共牌四個點數裡只有 A 比你大，這手牌還要不要打？',
  question:'把 QQ 降成 TT，會更想過牌嗎？',
  feedback:'先把最容易想到的答案寫完整。假如只打算讓比較差的牌跟，QQ 應該比 TT 更放心。可是現在還有一張河牌。今天多算進一件事，哪些牌你希望它現在就蓋？',
  sections:[
    {
      title:'同樣打三分之一，後面還有幾注？',
      paragraphs:[
        '20bb 時開 2bb，翻牌打 1.8bb，轉牌底池 9.1bb，手上還有 16.2bb。30bb 時開 2.1bb，打 1.9bb，底池 9.5bb，剩 26bb。50bb 時開 2.3bb，打 2bb，底池 10.1bb，剩 45.7bb。',
        '如果在最淺那桌打 7.55bb，大盲跟進來，河牌只剩 8.65bb 可以放進 24.2bb。換到最深那桌，打差不多比例的 8.4bb，河牌還有 37.3bb 可以打進 26.9bb。',
        '兩邊發的公牌一模一樣，轉牌打完以後，深碼那桌承受的河牌壓力卻大得多。先看 BTN 的整段範圍怎麼調整。'
      ],
      chart:chart('BB 再過牌，BTN 在 9☘️ 打第二槍的比例',()=>byStack(id=>pct(id,bet)),
        '20bb 時四手約打三手。50bb 時只略多於一半，還有 14.5% 拿去打 12.6bb 的超池下注。','raise')
    },
    {
      title:'少掉的第二槍，從哪裡來？',
      paragraphs:[
        '先找最上面。三桌的 AKo 和 AJo 在這條線上幾乎都繼續打。再找另一端，KQo 三桌都幾乎全過。真正有變化的是中間這一段。',
        '以 QQ 為例。它贏過一對 9、6、2 和沒中三條、點數比它小的口袋對，但會輸給任何一張 A。對手有時過牌跟注，有時過牌加注。後手越深，拿這種牌把底池做大，越需要先想好自己肯付多少錢到攤牌。',
        '把相同條件換成 JJ，三格分別打 99.8%、95.7%、44.1%。再降到 TT，三格卻都打到接近 100%。這一段沒有照著牌力從弱到強依序拿掉。'
      ],
      chart:chart('BTN 的 QQ 打第二槍的頻率',()=>byStack(id=>pct(id,bet,'QQ')),
        '50bb 的 QQ 幾乎全部過牌。若只看 TT 這一手，很容易以為口袋對到了 9☘️ 都應該繼續收錢。','raise')
    },
    {
      title:'勝率差多少？先把花色固定',followCombo:'QdQh',
      paragraphs:[
        '在 50bb 的轉牌，先拿 Q🔷Q❤️，再拿 J🔷J❤️ 和 T🔷T❤️。現在沒有任何同花能完成。只要兩家一路過牌到攤牌，這三手對大盲剩餘範圍的勝率其實非常接近。',
        '想像大盲有 K♠️J☘️。你拿 TT，讓對方免費看河牌，三張 K 和三張 J 都會讓他反超。拿 QQ 呢？發 J 他還是輸，剩下三張 K 能救他。',
        '再換成 Q♠️J☘️。面對 TT，六張牌都還有用。面對 QQ，出 Q 讓你拿到三條，出 J 還是你比較大。剝奪權益這件事，得看你拿的是哪一對、想趕走的剛好又是哪兩張牌。'
      ],
      chart:chart('50bb 這三手牌在轉牌的攤牌權益',()=>pairExamples.map(([name,c])=>
        [name,freq(suitDecision(third[2],c).equity)]),
        '平均只差不到半個百分點。藏在平均裡的是每一手對手蓋牌時，TT 和 QQ 各自省下了多少被反超的機會。')
    },
    {
      title:'高牌願意蓋，誰還肯付錢？',
      paragraphs:[
        '回頭看有實際回應資料的價格。30bb，BTN 打 7.9bb。大盲的 KQo、KJo 和 KTo 都放棄，另一批拿一對 6 的手牌卻願意付錢。',
        '這些跟注也有差別。碰上 Q6，TT 要防三張 Q 和兩張 6。換成 QQ，除了拿走對方一部分 Q6，連留在對面手上的 Q6，河牌出 Q 都贏不了你。',
        '反過來，TT 會擋住大盲相當願意跟的 T6。這是 TT 下注的一個缺點。單靠一個阻擋效果，推不出三手牌的完整排序。這也是為什麼需要把對手會蓋和會跟的牌都列出來。'
      ],
      chart:chart('30bb 大盲面對 7.9bb，這些手牌的跟注率',()=>['KJo','Q6o','J6o','T6o'].map(h=>
        [h,pct(prices[0],call,h)]),
        '這張圖只看 30bb 的 7.9bb。它能證明同一注有機會收一對 6 的錢、又趕走兩張高牌。50bb 換了範圍和價格，要另外查。','call')
    },
    {
      title:'最後回到 50bb，估一下選錯的代價',
      paragraphs:[
        '比較相同尺寸。50bb，在 10.1bb 裡打 8.4bb，和直接過牌相比，哪一個結果比較好？現在才把河牌所有可能的後續一起算回來。',
        'J🔷J❤️ 幾乎沒差，牌桌上偶爾換個打法影響很小。Q🔷Q❤️ 這裡打多了會有代價，T🔷T❤️ 則剛好相反。兩個數字都遠小於下注本身的 8.4bb。',
        '把剛才的例子串起來，牌越小，有些蓋掉的高牌本來有更多勝率。牌越大，免費發牌的代價變小，也更適合在對手河牌主動下注時接住一部分詐唬。這個解釋能對上方向，至於每一項各貢獻多少 EV，要改變對方策略重新求解才看得出來。'
      ],
      chart:chart('50bb 打 8.4bb 的 EV 減掉過牌 EV',()=>pairExamples.map(([name,c])=>
        [name,ev(third[2],c,'R8.4','X')]),
        '三手牌中間的 JJ 正落在兩個行動的交界。千分之一個大盲的差距也可能來自求解精度。','raise','bb')
    }
  ],
  transfer:'如果轉牌換成 6☘️，上面那套保護 TT 的理由還有多少能沿用？',
  resolution:'兩張高牌還是可能反超 TT。但剛才願意付錢的一對 6 現在是三條了，對方跟注的組成先變了一大塊。不能保留「趕走高牌」這一半，卻照搬原本對一對 6 收錢的那一半。',
  rule:'轉牌拿中等口袋對，分兩次問。下注能留下哪些更差的成牌？那些被你打掉的高牌，如果免費看河牌，有幾張能反超你？'
};

const position={
  id:'core-turn-barrel-position',topic,title:'兩邊都打六成第二槍，大盲可以用同一段牌接嗎？',
  aim:'保留 30bb 和 7.9bb 的價格，拆開 LJ、BTN 留在這個尺寸的 A 和兩張高牌',
  tags:[...shared,'30bb','LJ','BTN','BB','SRP'],focus:'A8s',spectrum:seats[0],
  nodeIds:[...seats,...prices,...seats.map(id=>nodes[nodes[id].parent].parent)],
  intro:'30bb，BTN 開 2.1bb，大盲跟注。翻牌 A🔷6♠️2❤️，大盲過牌，BTN 打 1.9bb，大盲跟。轉牌 9☘️，大盲再過牌，這次 BTN 打 7.9bb。第二手把開池者換成 LJ，前面的價錢一模一樣。',
  question:'你在 BB 拿 K☘️6❤️，兩邊都是一對 6，先從哪裡開始比較？',
  feedback:'要補 7.9bb，跟完底池是 25.3bb。如果直接發完河牌，至少要有 31.2% 才能跟。但跟完還有 18.1bb，所以除了對手現在打哪些牌，還要想哪些牌河牌能繼續施壓。',
  sections:[
    {
      title:'先分清楚「他會打」跟「他會打這麼大」',
      paragraphs:[
        '翻牌 BTN 和 LJ 都可能用不只一個尺寸下注。這一手已經知道他打了 1.9bb，轉牌 BB 過牌，先只拿走到這裡的範圍比較。',
        '到了 9☘️，兩個開池位置選擇下注的頻率，差不到一個百分點。你認為兩邊既然打得一樣常，接下來的手牌分布應該也很像嗎？',
        '把別的尺寸暫時拿掉。BTN 有 40.1% 的牌打 7.9bb，LJ 只有 28.8%。例如 A8s 在 BTN 每次都選這個大小，在 LJ 卻只有約 29%。大盲看到的是哪個尺寸，就該看哪些手牌真的會放進來。'
      ],
      chart:chart('9☘️ 大盲過牌後，開池者所有下注合計',()=>bySeat(seats,id=>pct(id,bet)),
        '兩家下注頻率幾乎相同，拆到 7.9bb 卻差了 11 個百分點以上。拿所有下注的牌一起算，有些你在這一注根本碰不到。','raise')
    },
    {
      title:'留下來的牌，哪一家有比較多 A？',
      paragraphs:[
        '先數 AKo。這道題容易猜反。BTN 走到 9☘️ 的 AKo 全部打 7.9bb，LJ 只拿約 56% 這樣打。如果大盲碰上這個尺寸，究竟哪一邊比較容易翻出 AKo？',
        'BTN 先前用那個翻牌尺寸留下的 AKo，此時只剩 0.83 組。LJ 卻還有 3.70 組。乘上剛才的下注頻率，光 AKo，LJ 就放了 2.06 組進來，比 BTN 全部拿來打還多。',
        '再看分母。BTN 放進 7.9bb 的牌合計約 63.8 組，LJ 是 31.9 組。用各自的行動權重來算，還沒指定大盲的兩張牌時，AK、AQ、AJ 合計在 BTN 占 10.5%，到 LJ 就變成 31.5%。'
      ],
      chart:chart('打到 7.9bb 的手牌裡，有 A 的比例',()=>bySeat(prices,id=>share(id,0,r=>r.key.includes('A'))),
        'LJ 這個尺寸有一半帶 A，BTN 約三分之一。這裡也包含兩對、三條等比較強的牌，不能直接讀成一對 A 的比例。')
    },
    {
      title:'現在才把大盲的 K 和 6 拿回來',
      paragraphs:[
        '先把沒有指定花色的 K6o 合在一起看。如果只怕對方有 A，可能以為換到 LJ，每個一對 6 都該減少差不多的跟注比例。',
        'K6o 的跟注率從接近七成掉到兩成多。可是換成 86o，面對 BTN 約 48.1% 跟注，面對 LJ 還有 44.3%。同樣是抓詐唬的一對 6，踢腳變高不保證更好跟。',
        '現在指定 K☘️6❤️。對 BTN 的 7.9bb，它有 42.0% 勝率，跟比蓋多 0.044bb。面對 LJ 還有 38.2%，跟注卻比蓋少了 0.010bb。兩個頻率看起來差很多，位置換掉之後，EV 其實只跨過很小的一段。',
        '為什麼一對 6 不能靠直接攤牌的 31.2% 做決定？對手拿著 AJ 之類的牌，可以在很多河牌上讓一對 6 再選一次。你的手牌常常得花更多錢，才能看到自己到底有沒有贏。'
      ],
      chart:chart('BB 拿 K6o 面對 7.9bb，只看跟注比例',()=>bySeat(prices,id=>pct(id,call,'K6o')),
        '把 86o 放回來，原本的順序會翻過去。這裡跟注省下的錢和賺到的錢都很薄，先學會把它放在邊界附近。','call')
    },
    {
      title:'如果拿的是 87s，最想讓對方做什麼？',
      paragraphs:[
        '大盲換成 87s。桌上已經有 6 和 9，河牌出 5 或 T 可以湊成順子。面對下注，跟注能保留中順子向一對大 A 收錢的機會，加注則多了一個現在就把對手打掉的方式。',
        '對 BTN 和 LJ 兩邊都出現了加到 16.25bb 的選項，也都可以直接推到底。把這兩種加注放在一起看，和單純平跟分開。',
        '剛才看到 BTN 用這一注帶進了比較多中間牌。例如 QQ 約有 1.49 組，LJ 則不到 0.01 組。拿聽牌加注，這些只有一對、又小於 A 的牌，正是你希望讓它現在做艱難決定的對象。',
        '要注意，這是從下注範圍找可能受壓的牌。這兩格沒有收錄對手面對這次加注的完整回應，不能直接說 QQ 都會蓋。對 LJ，87s 跟相對棄牌多 0.065bb。對 BTN，幾個行動的 EV 都靠近零，求解誤差也可能改變排列。'
      ],
      chart:chart('BB 的 87s，平跟和再加注各用了多少',()=>prices.flatMap((id,i)=>
        [['平跟',call],['加注',raise]].map(([label,take])=>[nodes[seats[i]].actor+' · '+label,pct(id,take,'87s')])),
        '對 BTN，加注的部分比跟注多。對 LJ，留下去看河牌的部分明顯增加。圖上沒列的部分是棄牌。',['call','raise','call','raise'])
    }
  ],
  transfer:'同樣是 87s，如果這一注打到全下，還能靠加注把 QQ 打掉嗎？',
  resolution:'對手推滿 26bb，就只剩跟或蓋。87s 沒有一對，對手只要有 A，剩下八張補順的牌全都乾淨也只有 8 ÷ 44，約 18.2%。跟完總池 61.5bb，卻得分到 42.3% 才夠。缺了把別人打掉的機會，這手聽牌的價值會完全不同。這是假設對手打光的試算。',
  rule:'同樣大小的第二槍，先看從翻前到翻牌每手還剩幾組，再乘上它打這個尺寸的比例。最後回到自己拿的兩張牌，分開比較跟注能贏誰、加注希望打掉誰。'
};

const earlier=['c30-BB3-7d6c5c-B-C-9c','c30-BB3-7d6c5c9c'];
const allIn=earlier[0]+'-vs-RAI';
const histories=['BB 先打','BB 先過'];
const made=[['Q❤️9❤️','Qh9h'],['J❤️9❤️','Jh9h'],['T❤️9❤️','Th9h']];
const three={
  id:'core-turn-barrel-three',topic,title:'同樣剩 17.3bb，誰在翻牌先下注有差嗎？',
  aim:'在 3bet 底池區分兩種下注跟注，再從大盲的 AA 追到 BTN 要不要拿一對 9 接推',
  tags:[...shared,'3bet','30bb','BTN','BB'],focus:'AA',spectrum:earlier[0],
  nodeIds:[...earlier,allIn,...earlier.map(id=>nodes[id].parent)],
  intro:'BTN 開 2.1bb，大盲拿 AA 加到 8.2bb，BTN 跟。翻牌 7🔷6☘️5☘️，底池 17.9bb，兩個人各剩 21.8bb。第一手，大盲打 4.5bb，BTN 跟。第二手，大盲過牌，BTN 打 4.5bb，大盲跟。',
  question:'轉牌都發 9☘️。朋友只記得底池 26.9bb，不記得翻牌誰打的。這個資訊值得把牌譜找回來看嗎？',
  feedback:'值得。現在任何一張 8 都有順子，兩張梅花大多已經是同花。先把 AA 放在旁邊，回想一下 BTN 翻牌要怎麼玩一張 8，才會走到這兩個地方。',
  sections:[
    {
      title:'先把翻牌的下注者換掉',
      paragraphs:[
        '第一手，BTN 面對 4.5bb，拿 40.6% 的範圍跟注，另外約三成直接推了。拿到轉牌的牌，已經少掉一大批願意在翻牌打光的組合。',
        '第二手，大盲先過牌。BTN 可以直接看轉牌，也可以下注，其中打 4.5bb 的只有 15.2%。對這一注，大盲有 67.2% 的牌選擇跟注。這次挑牌打進底池的是 BTN。',
        '兩邊都花了 4.5bb，看一眼大盲到了 9☘️ 的下注頻率，差了將近四十個百分點。兩棵樹允許的小注尺寸也有差別，先只比較打或過，再去找手牌的差異。'
      ],
      chart:chart('轉牌 9☘️，大盲所有下注合計',()=>earlier.map((id,i)=>[histories[i],pct(id,bet)]),
        '翻牌主動下注被跟，大盲還會打四成。換成過牌跟注，到了轉牌幾乎整段都過。','raise')
    },
    {
      title:'誰讓 BTN 留下比較多的 8？',
      paragraphs:[
        '這次先看 BTN 帶到轉牌的牌，依照每一組實際走到這裡的權重計算，還沒指定大盲拿哪一副 AA。BTN 翻牌自己打 4.5bb 的那一手，有將近三分之一的牌帶 8。',
        '那是不是連同花也比較多？結果剛好相反。兩張梅花在第一手占 10.4%，第二手占 7.1%。8☘️ 也可以配另一張梅花，兩種比例有重疊，不能直接相加。',
        '這兩個變化加起來，對大盲的超對有什麼影響？先記得 8 沒有帶第二張梅花，也已經贏過一對 A。要等河牌的人，常常換成拿 AA 的那一方。'
      ],
      chart:chart('BTN 到轉牌的組合中，至少有一張 8 的比例',()=>earlier.map((id,i)=>
        [histories[i],share(id,0,r=>r.key.includes('8'))]),
        '同一個位置、同一個底池、同一張 9☘️。回到翻牌，把跟注換成主動小注，帶 8 的比例多了十三個百分點。')
    },
    {
      title:'多一張 A☘️，反而不太想推了',followCombo:'AsAh',
      paragraphs:[
        '先看大盲翻牌打、BTN 跟的那一手。A♠️A❤️ 在轉牌的勝率是 51.1%，換成 A☘️A❤️ 升到 67.7%。手裡有 A☘️，對手就不可能已經拿著 A 高同花。河牌再一張梅花，你也有機會反超順子。',
        '比較兩手牌最常用的尺寸。沒有梅花的 AA 直接推了約八成，有 A☘️ 的 AA 卻有 75.8% 打 6.7bb。對後者來說，讓對手跟進來看河牌的代價比較小。部分會讓另一副 AA 頭痛的河牌，現在反而希望它來。',
        '大盲翻牌先過再跟呢？兩副 AA 都超過 98% 過牌。前面一次行動對整段範圍的影響，足以蓋過剛才看到的花色差異。'
      ],
      chart:chart('大盲拿 AA，在 26.9bb 直接推 17.3bb',()=>earlier.flatMap((id,i)=>
        [['無梅花','AsAh'],['有 A☘️','AcAh']].map(([label,c])=>[histories[i]+' · '+label,rate(id,c,'RAI')])),
        '第一手 A♠️A❤️ 推和過的 EV 只差 0.028bb。少用尺寸的 EV 也有求解誤差，不需要照著頻率硬分每一副 AA。','jam')
    },
    {
      title:'換到 BTN，只差一個踢腳',
      paragraphs:[
        '現在回到第一手，大盲轉牌推了。在 BTN 看來，前面有 44.2bb，要補 17.3bb。跟完總共 61.5bb，至少要分到 28.1% 的底池。也沒有河牌被打掉的問題了。',
        '如果你拿一對 9，把踢腳從 Q 換成 J，再換成 T，哪一手的勝率比較高？',
        '三手都是頂對，沒有一張梅花。對大盲這次推進來的整段範圍，剛好只有 T 踢腳跨過跟注的門檻。'
      ],
      chart:chart('BTN 面對轉牌全下，這三手牌能分到多少底池',()=>made.map(([label,c])=>
        [label,freq(suitDecision(allIn,c).equity)]),
        'Q❤️9❤️ 和 J❤️9❤️ 都幾乎全蓋，T❤️9❤️ 卻全部跟。把對方的牌翻開一副，就能看出其中一個原因。')
    },
    {
      title:'把河牌的四張 8 一張一張發完',
      paragraphs:[
        '假設大盲真的有 A♠️A❤️。你拿 J🔷9🔷，河牌發一張 8，桌上是 5、6、7、8、9，兩個人都用公牌的順子，平分底池。連 8☘️ 也一樣，四張梅花還湊不出同花。',
        '換成 T🔷9🔷，同樣四張 8，現在你可以用自己的 T 排出 6 到 T 的順子。從分一半變成整池拿走。只看這副 AA，剩下 44 張牌，光這個差別就多了 4 ÷ 44 ÷ 2，約 4.5 個百分點。',
        '再回去看大盲實際會推的牌。像 Q♠️8☘️ 已經有順子，手裡還拿走了一張 8，河牌最多只能再發三張 8 當中的一張。對手拿什麼會改變我們能追上的牌數，所以最後還是回到整段推進來的牌看跟注 EV。這次把兩張紅心都換成方塊，剛才的結論也還在。'
      ],
      chart:chart('BTN 跟全下相對棄牌，能多拿幾個大盲',()=>[['J🔷9🔷','Jd9d'],['T🔷9🔷','Td9d']].map(([name,c])=>
        [name,ev(allIn,c,'C','F')]),
        '這裡的贏輸以整段全下範圍計算。分池變獨贏只是其中一種配對下能明確算出的差異。','call','bb')
    }
  ],
  transfer:'如果大盲是 A☘️A❤️，剛才算的四張 8 還能照用嗎？',
  resolution:'8☘️ 會讓大盲拿到 A 高同花，兩手 9 都輸。餘下三張 8 才有平分和獨贏的差別。換個花色就少一張，還沒算對方持有這副 AA 時，會不會真的推進來。',
  rule:'記住底池大小，也記住誰打誰跟。先用這兩個動作還原手牌，再把可能平分的河牌找出來，有時候小一點的踢腳反而能多贏半池。'
};

export const turnBarrels=[depth,position,three];
