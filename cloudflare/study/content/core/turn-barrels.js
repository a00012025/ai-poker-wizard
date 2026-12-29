import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {replyEquity} from '../../reply-equity.js';
import {jointDeal} from '../../deal-mass.js';
import {percent as precise} from './board-measures.js';
import {bets,margin,percent,rate,share,win} from './turn-measures.js';

const topic='turn_bc';
const shared=['轉牌','Chip EV','下注被跟'];
const sizes=[20,30,50];
const third=['c20-BTN-Ad6s2h-XB-C-9c-X','c30-BTN-Ad6s2h9c-X','c50-BTN-Ad6s2h-XB-C-9c-X'];
const seats=[third[1],'c30-LJ-Ad6s2h9c-X'];
const prices=seats.map(id=>id+'-vs-R7p9');
const raised=prices.map(id=>id+'-vs-R16p25');
const byStack=read=>third.map((id,i)=>[sizes[i]+'bb',read(id)]);
const bySeat=(ids,read)=>ids.map((id,i)=>[nodes[seats[i]].actor,read(id)]);
const pairExamples=[['Q❤️Q🔷','QhQd'],['J🔷J❤️','JdJh'],['T🔷T❤️','TdTh']];
const call=a=>a.code==='C';
const raise=a=>a.code.startsWith('R');
const depth={
  id:'core-turn-barrel-depth',topic,title:'轉牌同樣低於 A，為什麼 TT 一直打，QQ 卻停下來？',
  aim:'把翻牌下注固定在 33% 底池，找出 20、30、50bb 第二槍先少掉哪些牌',
  tags:[...shared,'20bb','30bb','50bb','BTN','BB','SRP'],focus:'QQ',spectrum:third[2],
  nodeIds:[...third,prices[0],...third.map(id=>nodes[nodes[id].parent].parent)],
  focusByNode:Object.fromEntries([prices[0],...third.map(id=>nodes[nodes[id].parent].parent)].map(id=>[id,'Q6o'])),
  intro:'BTN 開池，BB 跟注。翻牌 A🔷6♠️2❤️，BB 過牌，BTN 打 33% 底池，BB 跟。轉牌 9☘️，BB 又過牌。你拿 QQ，公共牌四個點數裡只有 A 比你大，這手牌還要不要打？',
  question:'把 QQ 降成 TT，會更想過牌嗎？',
  feedback:'先把最容易想到的答案寫完整。假如只打算讓比較差的牌跟，QQ 應該比 TT 更放心。可是現在還有一張河牌。今天多算進一件事，哪些牌你希望它現在就棄牌？',
  sections:[
    {
      title:'轉牌同樣打三分之一池，河牌後手還有幾倍底池？',
      paragraphs:[
        '20bb 時開 2bb，翻牌打 1.8bb，轉牌底池 9.1bb，手上還有 16.2bb。30bb 時開 2.1bb，打 1.9bb，底池 9.5bb，剩 26bb。50bb 時開 2.3bb，打 2bb，底池 10.1bb，剩 45.7bb。',
        '如果在最淺那桌打 7.55bb，大盲跟進來，河牌只剩 8.65bb 可以放進 24.2bb。換到最深那桌，打差不多比例的 8.4bb，河牌還有 37.3bb 可以打進 26.9bb。',
        '兩邊發的公共牌一模一樣，轉牌打完以後，深碼那桌承受的河牌壓力卻大得多。先看 BTN 的整段範圍怎麼調整。'
      ],
      chart:chart('BB 再過牌，BTN 在 9☘️ 打第二槍的比例',()=>byStack(id=>pct(id,bets)),
        '20bb 時四手約打三手。50bb 時只略多於一半，還有 14.5% 拿去打 12.6bb 的超池下注。','raise')
    },
    {
      title:'少掉的第二槍，從哪裡來？',
      paragraphs:[
        '先找最上面。三桌的 AKo 和 AJo 在這條線上幾乎都繼續打。再找另一端，KQo 三桌都幾乎全過。真正有變化的是中間這一段。',
        '以 QQ 為例。它贏過一對 9、6、2 和沒中三條、點數比它小的口袋對，但會輸給任何一張 A。對手有時過牌跟注，有時過牌加注。後手越深，拿這種牌把底池造大，越需要先想好遇到加注或河牌再下注，自己願意跟到多大。',
        '把相同條件換成 JJ，三格分別打 99.8%、95.7%、44.1%。再降到 TT，三格卻都打到接近 100%。這一段沒有照著牌力從弱到強依序拿掉。'
      ],
      chart:chart('BTN 的 QQ 打第二槍的頻率',()=>byStack(id=>pct(id,bets,'QQ')),
        '50bb 的 QQ 幾乎全部過牌。若只看 TT 這一手，很容易以為口袋對到了 9☘️ 都應該繼續拿價值。','raise')
    },
    {
      title:'勝率差多少？先把花色固定',followCombo:'QhQd',
      paragraphs:[
        '在 50bb 的轉牌，先拿 Q❤️Q🔷，再拿 J🔷J❤️ 和 T🔷T❤️。現在沒有任何同花能完成。只要兩家一路過牌到攤牌，這三手對大盲剩餘範圍的勝率其實非常接近。',
        '想像大盲有 K♠️J☘️。你拿 TT，讓對方免費看河牌，三張 K 和三張 J 都會讓他反超。拿 QQ 呢？發 J 他還是輸，剩下三張 K 能救他。',
        '再換成 Q♠️J☘️。如果你拿 TT，對手還有三張 Q 和三張 J 能反超你。改拿 QQ，河牌來 Q 會讓你中暗三條，來 J 也還是你的 QQ 領先。讓對手棄牌能省下幾張不想看到的河牌，得看你拿的是哪一對、想打掉的又是哪兩張牌。'
      ],
      chart:chart('50bb 這三手牌在轉牌的攤牌權益',()=>pairExamples.map(([name,c])=>
        [name,win(third[2],c)]),
        '三手的權益最多只差 0.4%。對手拿兩張高牌棄牌時，TT 和 QQ 省下的反超機會卻差很多。')
    },
    {
      title:'哪些高牌會棄牌，哪些較弱的牌願意跟注？',
      paragraphs:[
        '回頭看有實際回應資料的價格。30bb，BTN 打 7.9bb。大盲的 KQo、KJo 和 KTo 都放棄，另一批拿一對 6 的手牌卻願意跟注。',
        '這些跟注也有差別。碰上 Q6，TT 要防三張 Q 和兩張 6。換成 QQ，除了拿走對方一部分 Q6，連留在對面手上的 Q6，河牌出 Q 都贏不了你。',
        '反過來，TT 會擋住大盲相當願意跟的 T6。這是 TT 下注的一個缺點。單靠一個阻擋效應，推不出三手牌的完整排序。這也是為什麼需要把對手會棄牌和會跟的牌都列出來。'
      ],
      chart:chart('30bb 大盲面對 7.9bb，這些手牌的跟注率',()=>['KJo','Q6o','J6o','T6o'].map(h=>
        [h,pct(prices[0],call,h)]),
        '這張圖只看 30bb 的 7.9bb。這一注既有機會讓一對 6 跟注，也能打掉兩張高牌。50bb 換了範圍和價格，要另外查。','call')
    },
    {
      title:'最後回到 50bb，估一下選錯的代價',
      paragraphs:[
        '比較相同尺寸。50bb，在 10.1bb 裡打 8.4bb，和直接過牌相比，哪一個結果比較好？現在才把河牌所有可能的後續一起算回來。',
        'J🔷J❤️ 幾乎沒差，牌桌上偶爾換個打法影響很小。Q❤️Q🔷 這裡打多了會有代價，T🔷T❤️ 則剛好相反。兩個數字都遠小於下注本身的 8.4bb。',
        '把剛才的例子串起來，牌越小，有些棄牌的高牌本來有更多勝率。牌越大，免費發牌的代價變小，也更適合在對手河牌主動下注時抓到一部分詐唬。這個解釋能對上方向，至於每一項各貢獻多少 EV，要改變對方策略重新求解才看得出來。'
      ],
      chart:chart('50bb 打 8.4bb 的 EV 減掉過牌 EV',()=>pairExamples.map(([name,c])=>
        [name,margin(third[2],c,'R8.4','X')]),
        '三手牌中間的 JJ 正落在兩個行動的交界。千分之一個大盲的差距也可能來自求解精度。','raise','bb')
    }
  ],
  transfer:'如果轉牌換成 6☘️，上面那套保護 TT 的理由還有多少能沿用？',
  resolution:'兩張高牌還是可能反超 TT。但剛才願意跟注的一對 6 現在是三條了，對方跟注的組成先變了一大塊。不能保留「趕走高牌」這一半，卻照搬原本向一對 6 拿價值的打法。',
  rule:'轉牌拿中等口袋對，分兩次問。下注能留下哪些更差的成牌？那些被你打掉的高牌，如果免費看河牌，有幾張能反超你？'
};

const position={
  id:'core-turn-barrel-position',topic,title:'兩邊都打六成第二槍，大盲可以用同一段範圍跟注嗎？',
  aim:'保留 30bb 和 7.9bb 的價格，拆開 LJ、BTN 留在這個尺寸的 A 和兩張高牌',
  tags:[...shared,'30bb','LJ','BTN','BB','SRP'],focus:'A8s',spectrum:seats[0],
  nodeIds:[...seats,...prices,...raised,...seats.map(id=>nodes[nodes[id].parent].parent)],
  intro:'30bb，BTN 開 2.1bb，大盲跟注。翻牌 A🔷6♠️2❤️，大盲過牌，BTN 打 1.9bb，大盲跟。轉牌 9☘️，大盲再過牌，這次 BTN 打 7.9bb。第二手把開池方換成 LJ，翻前、翻牌和轉牌都用相同尺寸。',
  question:'你在 BB 拿 K☘️6❤️，兩邊都是一對 6，先從哪裡開始比較？',
  feedback:'要補 7.9bb，跟完底池是 25.3bb。如果直接發完河牌，至少要有 31.2% 才能跟。但跟完還有 18.1bb，所以除了對手現在打哪些牌，還要想哪些牌河牌能繼續施壓。',
  sections:[
    {
      title:'先分清楚「他會打」跟「他會打這麼大」',
      paragraphs:[
        '翻牌 BTN 和 LJ 都可能用不只一個尺寸下注。這一手已經知道他打了 1.9bb，轉牌 BB 過牌，先只拿走到這裡的範圍比較。',
        '到了 9☘️，兩個開池位置選擇下注的頻率只差 0.2%。你認為兩邊既然打得一樣常，接下來的手牌分布應該也很像嗎？',
        '把別的尺寸暫時拿掉。BTN 有 40.1% 的牌打 7.9bb，LJ 只有 28.8%。例如 A8s 在 BTN 每次都選這個大小，在 LJ 卻只有約 29%。大盲看到的是哪個尺寸，就該看哪些手牌真的會放進來。'
      ],
      chart:chart('9☘️ 大盲過牌後，開池方所有下注合計',()=>bySeat(seats,id=>pct(id,bets)),
        '兩家下注頻率幾乎相同，只看 7.9bb 這個尺寸卻差了 11.3%。拿所有下注的牌一起算，有些你在這一注根本碰不到。','raise')
    },
    {
      title:'留下來的牌，哪一家有比較多 A？',
      paragraphs:[
        '先數兩家各有多少 AKo 會繼續下注。BTN 走到 9☘️ 的 AKo 全部打 7.9bb，LJ 只拿約 56% 這樣打。大盲面對這個尺寸，究竟對哪個位置更常遇到 AKo？',
        'BTN 先前用那個翻牌尺寸留下的 AKo，此時只剩 0.83 組。LJ 卻還有 3.70 組。乘上剛才的下注頻率，光 AKo，LJ 就放了 2.06 組進來，比 BTN 全部拿來打還多。',
        '再看分母。BTN 放進 7.9bb 的牌合計約 63.8 組，LJ 是 31.9 組。用各自的行動權重來算，還沒指定大盲的兩張牌時，AK、AQ、AJ 合計在 BTN 占 10.5%，到 LJ 就變成 31.5%。'
      ],
      chart:chart('打到 7.9bb 的手牌裡，有 A 的比例',()=>bySeat(prices,id=>share(id,nodes[nodes[id].parent].actor,r=>r.key.includes('A'))),
        'LJ 這個尺寸有一半帶 A，BTN 約三分之一。這裡也包含兩對、三條等比較強的牌，不能直接讀成一對 A 的比例。')
    },
    {
      title:'同樣面對 7.9bb，大盲的 K6o 為什麼少跟這麼多？',
      paragraphs:[
        '轉牌底池 9.5bb。跟注 7.9bb 之後，底池變成 25.3bb。假設能直接攤牌，勝率只要有 7.9 ÷ 25.3，約 31.2%，跟注就能打平。',
        'K6o 的跟注率從接近七成掉到兩成多。可是換成 86o，面對 BTN 約 48.1% 跟注，面對 LJ 還有 44.3%。同樣是抓詐的一對 6，踢腳變高不保證更好跟。',
        '現在指定 K☘️6❤️。對 BTN 的 7.9bb，它有 42.0% 勝率，跟注比棄牌多 0.044bb。面對 LJ 還有 38.2%，跟注卻比棄牌少了 0.010bb。兩個頻率看起來差很多，位置換掉之後，EV 其實只跨過很小的一段。',
        '兩次的勝率都超過 31.2%，為什麼跟注 LJ 卻會虧？跟完兩家各剩 18.1bb，LJ 拿 AJ 還能在許多河牌繼續下注。大盲如果跟注，落後 AJ 時會多輸一筆。如果棄牌，遇到詐唬時又會放棄本來能贏的底池。'
      ],
      chart:chart('BB 拿 K6o 面對 7.9bb，只看跟注比例',()=>bySeat(prices,id=>pct(id,call,'K6o')),
        '把 86o 放回來，原本的順序會翻過去。跟注和棄牌的 EV 很接近，實戰先把它當成跟注範圍的邊界。','call')
    },
    {
      title:'如果拿的是 87s，最想讓對方做什麼？',
      paragraphs:[
        '大盲換成 87s。桌上已經有 6 和 9，河牌出 5 或 T 可以湊成順子。跟注以後，河牌補成順子，還有機會向大踢腳的 Ax 拿價值。加注的好處是現在就可能讓對手棄牌。',
        '對 BTN 和 LJ 兩邊都出現了加到 16.25bb 的選項，也都可以直接推到底。把這兩種加注放在一起看，和單純平跟分開。',
        '剛才看到 BTN 用這一注帶進了比較多中間牌。例如 QQ 約有 1.49 組，LJ 則不到 0.01 組。拿聽牌加注，這些只有一對、又小於 A 的牌，正是你希望讓它現在做艱難決定的對象。',
        '不過拿 87s 做決定，還得保留原來平跟的價值。對 LJ，跟相對棄牌多 0.065bb。對 BTN，幾個行動的 EV 都靠近零，收斂誤差也可能改變排列。'
      ],
      chart:chart('BB 的 87s，平跟和再加注各用了多少',()=>prices.flatMap((id,i)=>
        [['平跟',call],['加注',raise]].map(([label,take])=>[nodes[seats[i]].actor+' · '+label,pct(id,take,'87s')])),
        '對 BTN，加注的部分比跟注多。對 LJ，留下去看河牌的部分明顯增加。圖上沒列的部分是棄牌。',['call','raise','call','raise'])
    },
    {
      title:'加到 16.25bb，真的打掉 QQ 了嗎？',
      paragraphs:[
        '直接換到 BTN。打了 7.9bb 再面對這個加注，剛才那一組半的 QQ 全部棄牌，JJ 也全部棄牌。拿 QQ 硬跟，平均比放棄少了接近 1bb。',
        '那麼只有一對 9 的 K9s 應該也留不下來吧？這一手卻幾乎每次都推回去。同樣是 K9s，換成 LJ 才有八成多會棄牌。',
        '比較 QQ 和 K9 時，先把大盲加注的牌翻一手來看。遇到 A7，QQ 只能等兩張 Q。K9 可以靠三張 K 或兩張 9 反超，多了三張機會。換成 LJ 開池，如果大盲加注的牌也換了，就要把這些機會重算一次。'
      ],
      chart:chart('大盲加到 16.25bb，開池方在這一步棄牌的比例',()=>['QQ','JJ','K9s','K9s'].map((h,i)=>[
        (i===3?'LJ':'BTN')+' · '+h,pct(i===3?raised[1]:raised[0],a=>a.code==='F',h)]),
        '只算過牌後再加到 16.25bb 這條線。大盲若直接推，需要另外看一次對手的回應。','fold')
    }
  ],
  transfer:'同樣是 87s，如果這一注打到全下，還能靠加注把 QQ 打掉嗎？',
  resolution:'對手全下 26bb，就只剩跟注或棄牌。87s 沒有一對，對手只要有 A，剩下八張補順的牌全都乾淨也只有 8 ÷ 44，約 18.2%。跟完總池 61.5bb，卻得分到 42.3% 才夠。缺了把別人打掉的機會，這手聽牌的價值會完全不同。這是假設對手打光的試算。',
  rule:'同樣大小的第二槍，先看從翻前到翻牌每手還剩幾組，再乘上它打這個尺寸的比例。最後回到自己拿的兩張牌，分開比較跟注能贏誰、加注希望打掉誰。'
};

const facing=['c30-BB-BTN','c30-BB-LJ'];
const flopPrice=seats.map(id=>nodes[nodes[id].parent].parent);
const switched=[[raised[0],'QhQd'],[raised[0],'Kh9h'],[raised[1],'Kh9h']];
const showHands=read=>switched.map(([id,h],i)=>[['BTN · Q❤️Q🔷','BTN · K❤️9❤️','LJ · K❤️9❤️'][i],read(id,h)]);
const nines={
  id:'core-turn-barrel-nines',topic,title:'QQ 要棄牌，K9 卻可以繼續。大盲加注的時候拿了什麼？',
  aim:'把一對、兩對分開發完 44 張河牌，找出拿比較小的對子反而更容易追上的條件',
  tags:[...shared,'30bb','BTN','LJ','BB','SRP','反超','兩對'],focus:'K9s',spectrum:raised[0],
  nodeIds:[...raised,...prices,...facing,flopPrice[1]],
  focusByNode:{[prices[0]]:'A7o',[prices[1]]:'96o',[facing[0]]:'66',[facing[1]]:'66',[flopPrice[1]]:'66'},
  intro:'30bb，BTN 開到 2.1bb，大盲跟注。翻牌 A🔷6♠️2❤️，大盲過牌跟了 1.9bb。轉牌 9☘️ 再過牌，我們打 7.9bb，大盲加到 16.25bb。先把這個畫面停在這裡。',
  question:'你想拿 Q❤️Q🔷 還是 K❤️9❤️ 繼續玩？',
  feedback:'如果大盲拿 TT，當然希望自己有 QQ。但這桌大盲的 TT 在翻前已經全部直接推了。想靠 QQ 的點數多贏一點，要先看對手加注裡面，有多少剛好比 K9 大又比 QQ 小的牌。',
  sections:[
    {
      title:'先從一個看起來不太合理的數字開始',followCombo:'Kh9h',
      paragraphs:[
        '對上大盲這一段加注，BTN 拿 QQ 約有 28.5% 權益，拿 K9 卻多了 3.3%。把開池位置換到 LJ，同一副 K9 的權益又掉回 29.5%。',
        '這裡每手都固定兩張底牌，先扣掉大盲不可能有的組合，再把大盲實際會加到這個尺寸的牌，按頻率一手一手算到攤牌。假設轉牌到這裡就不再下注，才會剛好拿到圖上的比例。'
      ],
      chart:chart('同樣面對 16.25bb，直接發完河牌可以分到多少底池？',()=>showHands(win),
        'BTN 打出這一注的 QQ 還有約 1.49 組。換成 LJ，QQ 的六種花色搭配合計只剩約 0.0062 組，沒有任何一組列出逐手明細。換位置時只比較 K❤️9❤️。')
    },
    {
      title:'假設大盲只有一對 A',
      paragraphs:[
        '翻開他的底牌，先放 A☘️7🔷。如果你拿 QQ，現在落後。想追上，剩兩張 Q。河牌發 K 沒有用，發一張 9 也沒用，你有 Q 和 9 兩對，對手有 A 和 9 兩對。',
        '換成 K❤️9❤️。現在河牌發 K 會變成 K 和 9 兩對，發 9 會變三條。三張 K 加兩張 9，原本只能贏兩張，現在可以贏五張。你在轉牌少了一點牌力，換到三張真的能反超的牌。',
        '拿 AK 當反例，發 K 也會讓對手補成更大的兩對。不過這兩桌大盲拿 AK 翻前就會 3bet 或全下，從不平跟。算實際能贏的河牌時，不要把這手 AK 放進對手的加注範圍。'
      ]
    },
    {
      title:'把大盲換成 9🔷6☘️，先發一張 A♠️',
      paragraphs:[
        '再看另一桌，開池位置從 BTN 換成 LJ。大盲這才會拿這組 96 過牌加到 16.25bb。先只比雙方底牌，假設你拿 QQ，河牌 A♠️ 一出，手裡是 AAQQ9。大盲原本有 9 和 6 兩對，攤牌卻只能用 AA996。輪到桌上的一對 A 把他比較小的那一對擠掉了。',
        '再試一張 2。這次你用 QQ22A，大盲還是 9966A。三張 A、三張 2，加上兩張 Q，一共八張能贏。剛才看到一對 A 的時候，明明還只剩兩張。',
        '換回 K9，三張 A 出來，兩家都有 A 和 9 兩對，我們贏在 K 踢腳。三張 K 也能贏。剩下那一張 9 呢？你會中三條，但他拿著 96，三條 9 配一對 6，已經是葫蘆了。'
      ],
      riverStudy:{board:'Ad6s2h9c',seats:['開池方','BB'],hands:[['QhQd','Kh9h'],['Ac7d','9d6c']],initial:'As'}
    },
    {
      title:'哪一桌比較常遇到剛才的 A7？',
      paragraphs:[
        '現在先不看這幾組指定花色。大盲面對 BTN 第二槍，A7o 幾乎都會加到 16.25bb，96o 卻都跟注。開池方換成 LJ，同一手 A7o 全部平跟，反而是 96o 有四分之一會加到這個尺寸。',
        '先想一下 A7 加注以後的處境。它希望打掉一部分仍然有機會反超的牌，也需要比它差的牌願意跟注。如果跟注的幾乎都是踢腳更大的 A，原本領先的牌又都棄牌了，加注反而容易多輸一筆。'
      ],
      chart:chart('大盲拿到這手牌，有多少會加到 16.25bb？',()=>['A7o','96o'].flatMap(h=>
        bySeat(prices,id=>pct(id,a=>a.code==='R16.25',h)).map(([name,x])=>['對 '+name+' · '+h,x])),
        '每一列都從大盲手上已經有這手牌開始算。要估自己到底會撞上多少 A，還差一步。','raise')
    },
    {
      title:'把問題倒過來。已經加了，裡面有多少是 A？',
      paragraphs:[
        '把每手走到轉牌的組數乘上剛才的加注頻率，再除以加注的總組數。大盲對 BTN 加完，將近七成有 A，光是 A7o 和 A8o 就是相當大的一塊。對 LJ 加完，拿 96 的快占一半。',
        '看回翻前還會發現一個差別。30bb 對 BTN，大盲的 66 直接推，到了翻牌連一組都沒有。對 LJ，66 有 82.6% 跟注。翻牌中了暗三條，其中 42.8% 過牌跟注，轉牌再拿一部分來加。',
        '所以第二桌還多了一段 66。拿 QQ 可以靠河牌出 Q 贏它。拿 K9，出 K 只有兩對，出 9 又會讓 66 做成葫蘆，已經沒牌能贏了。'
      ],
      chart:chart('大盲加注範圍裡，各有多少是這些牌？',()=>['有 A','拿 96'].flatMap((label,i)=>
        bySeat(raised,id=>share(id,'BB',r=>i?r.key.startsWith('96'):r.key.includes('A'))).map(([name,x])=>['對 '+name+' · '+label,x])),
        '這裡先看大盲自己的範圍。固定我們拿 K9 之後，還會再擋掉部分 96，不能把圖上的比例直接拿來算跟注。')
    },
    {
      title:'還差 8.35bb，能跟嗎？',
      paragraphs:[
        '底池 33.65bb，跟完 42bb。如果能直接攤牌，只要 8.35 ÷ 42，約 19.9% 就夠。那剛才三手明明都有 28% 以上，怎麼會有跟不了的？',
        '因為跟完還剩 9.75bb。河牌發一張沒幫助的牌，大盲再推，你得重新決定要不要拿這個對子跟注。轉牌還領先他的詐唬，到了河牌卻可能拿不到底池。好不容易追上，他也可以選擇過牌，讓你少一次拿價值的機會。',
        '把河牌的行動算進去，這三種情況裡，只有 BTN 的 K❤️9❤️ 跟注還賺。它也可以把剩下的 18.1bb 直接推回去。大盲約有兩成棄牌，連同被跟注的結果一起算，全下和平跟都比棄牌多賺約 0.71bb。'
      ],
      chart:chart('跟 8.35bb 相對直接棄牌，平均多拿多少？',()=>showHands((id,h)=>margin(id,h,'C','F')),
        '這裡已經把河牌的下注算進去。用底池賠率檢查門檻時，要先確認跟注能不能直接攤牌。','call','bb')
    }
  ],
  transfer:'如果對手從來不拿一對 A 在這裡加注呢？',
  resolution:'先找他補進來的牌。換成 96，K9 還有六張能追，QQ 卻從兩張變八張。碰上 66，K9 已經沒牌能贏，QQ 還能等兩張 Q。要是連聽順也都拿去跟注，兩手都少了原本就領先的對象。先改估加注範圍，再比較自己能追過哪些牌。',
  rule:'比較兩手抓詐的牌，先把對手最常見的價值牌翻開。各發一張讓公共牌成對的河牌，再發一張自己的踢腳，看看誰的最佳五張真的改變。'
};

const shoved=raised.map(id=>id+'-vs-RAI');
// Every 87 in both reraising ranges calls, including fractional combos.
// None shares a card with Kh9h. Only four fives and four tens beat it.
function withoutEightSeven(id){
  const {call}=replyEquity(id,'Kh9h');
  const draws=jointDeal(id).find(p=>p.pos==='BB').rows
    .reduce((n,r)=>r.key.startsWith('87')?n+r.reach:n,0);
  return precise((call.equity*call.mass-draws*36/44)/(call.mass-draws));
}

function jamResult(id){
  const {fold,call}=replyEquity(id,'Kh9h');
  const collected=nodes[nodes[id].parent].pot;
  const risk=nodes[id].pot-collected;
  const finalPot=nodes[id].pot+9.75;
  const cost=risk-finalPot*call.equity;
  return {fold,call,won:fold.share*collected,lost:-call.share*cost,required:cost/(collected+cost)};
}

const pairOfRows=read=>shoved.flatMap((id,i)=>{
  const label=nodes[seats[i]].actor+' · ';
  return read(jamResult(id)).map(([name,x])=>[label+name,+x.toFixed(3)]);
});
const shove={
  id:'core-turn-barrel-shove',topic,title:'K9 推回去，被跟只剩 16.5%，錢從哪裡來？',
  aim:'固定自己的兩張牌，把大盲棄牌、跟注兩種結果分開算，再和自己只跟注比較',
  tags:[...shared,'30bb','BTN','LJ','BB','SRP','全下','棄牌率'],focus:'K9s',
  nodeIds:[raised[0],shoved[0],raised[1],shoved[1],...prices],
  focusByNode:{[shoved[0]]:'87s',[shoved[1]]:'87s',[prices[0]]:'A7o',[prices[1]]:'96o'},
  spectrum:raised[0],replyStudy:{id:shoved[0],combo:'Kh9h'},
  holding:'Kh9h',
  intro:'30bb，BTN 開 2.1bb，大盲跟。翻牌 A🔷6♠️2❤️，我們打 1.9bb，大盲過牌跟注。轉牌 9☘️ 又過到我們，打了 7.9bb，大盲加到 16.25bb。手上 K❤️9❤️，後面還有 18.1bb。',
  question:'我們推回去，大盲只要再跟 9.75bb。他還會捨得蓋牌嗎？',
  feedback:'跟完總池 61.5bb，他只需要拿到 9.75 ÷ 61.5，約 15.9%。如果是你，拿一手聽順會想跟嗎？先看你可以拿幾張牌來追。',
  sections:[
    {
      title:'先看大盲已經加了，卻還會放棄多少',
      paragraphs:[
        '這裡我們拿著 K❤️9❤️，先刪掉大盲範圍裡所有用到 K❤️ 或 9❤️ 的組合。剩下的牌，要先經過翻前平跟、翻牌過牌跟注、轉牌過牌再加到 16.25bb，最後才輪到他決定要不要跟注全下。',
        '對 BTN，大盲還會放掉約五分之一。換成 LJ 開池，前面的下注跟加注金額完全不變，大盲卻較少棄牌。棄牌率相差 3%，對這個尺寸的下注有多大影響？'
      ],
      chart:chart('手上是 K❤️9❤️，反推後大盲的棄牌率是多少？',()=>bySeat(shoved,id=>percent(jamResult(id).fold.share)),
        '每一列都從該桌已經加到 16.25bb 的牌開始算。第一桌的大盲本來就比較常加注，兩排牌的組數不同。','fold')
    },
    {
      title:'雙頭順和卡順，哪一手有足夠的權益跟注？',
      paragraphs:[
        '換到大盲，對方是 BTN。拿 87s，5 和 T 都能讓你完成順子。假設對方就是這手 K9，八張都能贏，8 ÷ 44 約 18.2%，比剛才的 15.9% 多了一點。',
        '拿 43o，最想看到的是 5。河牌發 3 或 4，雖然配到一對，還是贏不了 K9。四張 5 只有 9.1%。換成 53o，能成順的也只有四張 4。',
        '當然，大盲看不到我們的底牌。把 BTN 整段全下範圍放回去，87s 跟這一注平均還能多賺 1.13bb，43o 跟了反而少掉 4.29bb。這兩手都能拿來加注，遇到反推卻要分開。'
      ],
      chart:chart('大盲加到 16.25bb 又遇到 BTN 再全下，跟注頻率是多少？',()=>['87s','43o','53o'].map(h=>
        [h,pct(shoved[0],call,h)]),'這三手都有一部分會走到最後的決策。圖上只算已經加注的那部分。','call')
    },
    {
      title:'全下打掉的，剛好都是我們原本就領先的牌',
      paragraphs:[
        '大盲加注後願意放棄的牌，發完河牌我們原本就能拿到接近九成。推回去可以讓這些聽牌直接失去追上的機會，卻沒有把 A7o 這種比我們大的牌打掉。A7o 面對這一推全部跟。',
        '所以不要一看到對手棄牌兩成，就以為這一推把很多更好的牌打掉了。大盲留下來的是 A、兩對、部分強聽牌。真正被跟的時候，我們只剩 16.5% 左右。',
        '換成 LJ 被跟，剩 15.9% 左右。這個數字剛好跟大盲需要的勝率很像，能直接拿來比較嗎？那是他補 9.75bb 的門檻，我們這次要推的是 18.1bb。'
      ],
      chart:chart('把大盲分成兩組，K❤️9❤️ 各能拿到多少權益？',()=>pairOfRows(({fold,call})=>[
        ['對棄牌',percent(fold.equity)],['對跟注',percent(call.equity)]]),
        '對棄牌的權益是假設對手沒有棄牌，兩家直接發完最後一張。實際上他一棄牌，我們就拿走整個底池。')
    },
    {
      title:'對手肯拿順子聽牌跟注，對我們有多重要？',
      paragraphs:[
        'K9 碰上一對 A7 有五張能追，碰上兩對 96 反而有六張。光看到大盲對 LJ 多了不少 96，還解釋不了為什麼被跟注時勝率會下降。',
        '再看一手我們很希望遇到的牌。對上 87，我們有 36 張河牌能贏，約 81.8%。大盲跟注 BTN 全下的範圍裡，87 占了 9.02%。換成跟注 LJ 的全下，這手只占 7.97%。只差 1.05%，能影響多少？',
        '先把兩桌的 87 都抽出來。K9 對剩下的跟注都只有一成左右的勝率，LJ 甚至稍微高一點。假設每一百次被跟，多一次碰上 87，這一次就能從分到一成底池變成八成多。平均下來，整體權益多約 0.7%，已經夠讓兩桌的高低對調了。'
      ],
      chart:chart('K❤️9❤️ 對大盲跟注範圍的攤牌權益',()=>[
        ...bySeat(shoved,id=>precise(replyEquity(id,'Kh9h').call.equity)),
        ...bySeat(shoved,withoutEightSeven).map(([name,value])=>[name+' · 扣掉 87',value])
      ],'只從已經跟注的牌裡扣掉 87s 和 87o，再用剩下的組數算平均。其他牌的打法都沒有改。',null,'%',2)
    },
    {
      title:'把兩種結果都換成 bb',
      paragraphs:[
        '從現在棄牌開始算。先前打進去的 7.9bb 已經在底池裡，不再算一次成本。大盲一棄牌，我們拿走 33.65bb。乘上約 20.83%，這邊平均貢獻 7.01bb。',
        '大盲跟注，總池變成 61.5bb。我們平均分到 61.5 × 16.49%，約 10.14bb。但剛才推了 18.1bb，每次被跟平均要付出 7.96bb。乘上被跟的 79.17%，這邊平均少 6.30bb。',
        '兩邊加在一起還剩 0.71bb。換成 LJ，光是大盲的棄牌率低了 3%，直接拿下底池的收入就少了約 1bb。剩下的牌更難打贏，也更常需要攤牌，原本賺的 0.71bb 還夠嗎？'
      ],
      chart:chart('每次選擇反推，兩種結果各貢獻多少？',()=>pairOfRows(({won,lost})=>[
        ['大盲棄牌',won],['大盲跟',lost]]),
        '同一位置的兩列相加，才是整手反推相對棄牌的 EV。用公開數字重算，尾數會受權益和頻率四捨五入影響。',null,'bb')
    },
    {
      title:'實戰不用重算整張表，只要估出分界',
      paragraphs:[
        '還在 BTN。被跟一次大概賠 8bb，成功一次拿 33.65bb。假設平均每五次有一次成功，拿到 33.65bb，另外四次各賠 8bb，還有一點剩。換句話說，對手大約要棄牌兩成。',
        '精確一點，拿被跟注時的平均損失，除以這個損失加上直接贏的底池。BTN 要 19.1%，實際有 20.8%。LJ 被跟注時更吃虧，門檻升到 19.8%，實際卻只有 17.8%。'
      ],
      chart:chart('同一手牌推回去，大盲要多常棄牌，這手全下才能打平？',()=>pairOfRows(({required,fold})=>[
        ['打平',percent(required)],['實際',percent(fold.share)]]),
        '這個分界固定了被跟注時的權益。如果大盲改用另一批牌來跟，連門檻也會變。',[null,'fold',null,'fold'])
    },
    {
      title:'過了分界，還有另一個選擇',
      paragraphs:[
        'BTN 也可以只跟 8.35bb，讓大盲拿 43 繼續打河牌。他偶爾會補到順子，也可能沒中卻再推一次。前者是推回去可以省下的損失，後者是只跟才有機會賺到的錢。',
        '把河牌的決策也算進去，K❤️9❤️ 平跟和反推都比棄牌多賺約 0.71bb。解裡幾乎都推，但兩個選擇相差不到 0.01bb。小到這個程度，求解收斂和數字精度都可能影響排序。',
        '開池位置換成 LJ 之後，兩種打法都比放棄差。這一手更值得記住的變化，是從兩個選項都能繼續，變成以棄牌為主。'
      ],
      chart:chart('K❤️9❤️ 面對加注，平跟與全下各比棄牌多賺多少？',()=>raised.flatMap((id,i)=>
        ['C','RAI'].map((a,j)=>[(i?'LJ':'BTN')+' · '+(j?'反推':'平跟'),margin(id,'Kh9h',a,'F')])),
        '每次都用同一桌的棄牌 EV 當基準。LJ 很少拿這手牌遇到轉牌加注，雖然以棄牌為主，仍偶爾跟注或全下。',['call','jam','call','jam'],'bb')
    }
  ],
  transfer:'如果對手會拿 87 加注，卻從來不拿 43、53 加注，你還想照樣推嗎？',
  resolution:'先把那幾手加完會棄牌的牌拿掉。原本要靠兩成棄牌撐起來的反推，少了最容易打掉的對象。再看他留下的 A 和兩對，估一下跟注後有哪些河牌能真正反超，連平跟也得重新檢查。',
  rule:'先算被跟一次要付出多少，才知道需要打掉幾手牌。會棄牌的牌原本就落後時，最後再問一次，留下它們打河牌能不能賺得更多。'
};

const earlier=['c30-BB3-7d6c5c-B-C-9c','c30-BB3-7d6c5c9c'];
const allIn=earlier[0]+'-vs-RAI';
const little=['2p7','6p7'].map(s=>earlier[0]+'-vs-R'+s);
const histories=['BB 先打','BB 先過'];
const made=[['Q❤️9❤️','Qh9h'],['J❤️9❤️','Jh9h'],['T❤️9❤️','Th9h']];
const three={
  id:'core-turn-barrel-three',topic,title:'同樣剩 17.3bb，誰在翻牌先下注有差嗎？',
  aim:'在 3bet 底池區分兩種下注跟注，再從大盲的 AA 追到 BTN 要不要拿一對 9 跟注全下',
  tags:[...shared,'3bet','30bb','BTN','BB'],focus:'AA',spectrum:earlier[0],
  nodeIds:[...earlier,allIn,...little,...earlier.map(id=>nodes[id].parent)],
  intro:'BTN 開 2.1bb，大盲拿 AA 加到 8.2bb，BTN 跟。翻牌 7🔷6☘️5☘️，底池 17.9bb，兩個人各剩 21.8bb。第一手，大盲打 4.5bb，BTN 跟。第二手，大盲過牌，BTN 打 4.5bb，大盲跟。',
  question:'轉牌都發 9☘️。朋友只記得底池 26.9bb，不記得翻牌誰打的。這個資訊值得把牌譜找回來看嗎？',
  feedback:'值得。現在任何一張 8 都有順子，兩張梅花大多已經是同花。先把 AA 放在旁邊，回想一下 BTN 翻牌要怎麼玩一張 8，才會走到這兩個地方。',
  sections:[
    {
      title:'先把翻牌的下注者換掉',
      paragraphs:[
        '第一手，BTN 面對 4.5bb，拿 40.6% 的範圍跟注，另外約三成直接推了。拿到轉牌的牌，已經少掉一大批願意在翻牌打光的組合。',
        '第二手，大盲先過牌。BTN 可以直接看轉牌，也可以下注，其中打 4.5bb 的只有 15.2%。對這一注，大盲有 67.2% 的牌選擇跟注。這次挑牌打進底池的是 BTN。',
        '兩邊都放進 4.5bb，大盲到了 9☘️ 的下注頻率卻差了將近 40%。兩棵樹允許的小注尺寸也有差別，先只比較打或過，再去找手牌的差異。'
      ],
      chart:chart('轉牌 9☘️，大盲所有下注合計',()=>earlier.map((id,i)=>[histories[i],pct(id,bets)]),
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
        [histories[i],share(id,'BTN',r=>r.key.includes('8'))]),
        '同一個位置、同一個底池、同一張 9☘️。回到翻牌，把跟注換成主動小注，帶 8 的牌變多，兩個範圍的占比相差 13%。')
    },
    {
      title:'多一張 A☘️，反而不太想推了',followCombo:'AsAh',
      paragraphs:[
        '先看大盲翻牌打、BTN 跟的那一手。A♠️A❤️ 在轉牌的勝率是 51.1%，換成 A☘️A❤️ 升到 67.7%。手裡有 A☘️，對手就不可能已經拿著 A high 同花。河牌再一張梅花，你也有機會反超順子。',
        '比較兩手牌最常用的尺寸。沒有梅花的 AA 直接推了約八成，有 A☘️ 的 AA 卻有 75.8% 打 6.7bb。對後者來說，讓對手跟進來看河牌的代價比較小。部分會讓另一副 AA 頭痛的河牌，現在反而希望它來。',
        '大盲翻牌先過再跟呢？兩副 AA 都超過 98% 過牌。前面一次行動對整段範圍的影響，足以蓋過剛才看到的花色差異。'
      ],
      chart:chart('大盲拿 AA，在 26.9bb 直接推 17.3bb',()=>earlier.flatMap((id,i)=>
        [['無梅花','AsAh'],['有 A☘️','AcAh']].map(([label,c])=>[histories[i]+' · '+label,rate(id,c,'RAI')])),
        '第一手 A♠️A❤️ 推和過的 EV 只差 0.028bb。很少選的 2.7bb 反而比推多約 0.132bb。小差距可能受收斂精度影響，不需要照著頻率硬分每一副 AA。','jam')
    },
    {
      title:'換到 BTN，只差一個踢腳',
      paragraphs:[
        '現在回到第一手，大盲轉牌推了。在 BTN 看來，前面有 44.2bb，要補 17.3bb。跟完總共 61.5bb，至少要分到 28.1% 的底池。也沒有河牌被打掉的問題了。',
        '如果你拿一對 9，把踢腳從 Q 換成 J，再換成 T，哪一手的勝率比較高？',
        '三手都是頂對，沒有一張梅花。對大盲這次推進來的整段範圍，剛好只有 T 踢腳跨過跟注的門檻。'
      ],
      chart:chart('BTN 面對轉牌全下，這三手牌能分到多少底池',()=>made.map(([label,c])=>
        [label,win(allIn,c)]),
        'Q❤️9❤️ 和 J❤️9❤️ 都幾乎全部棄牌，T❤️9❤️ 卻全部跟。把對方的牌翻開一副，就能看出其中一個原因。')
    },
    {
      title:'把河牌的四張 8 一張一張發完',
      paragraphs:[
        '假設大盲真的有 A♠️A❤️。你拿 J🔷9🔷，河牌發一張 8，桌上是 5、6、7、8、9，兩個人都用公共牌的順子，平分底池。連 8☘️ 也一樣，四張梅花還湊不出同花。',
        '換成 T🔷9🔷，同樣四張 8，現在你可以用自己的 T 排出 6 到 T 的順子。從分一半變成整池拿走。只看這副 AA，剩下 44 張牌，光這個差別就多了 4 ÷ 44 ÷ 2，約 4.5%。',
        '再回去看大盲實際會推的牌。像 Q♠️8☘️ 已經有順子，手裡還拿走了一張 8，河牌最多只能再發三張 8 當中的一張。對手拿什麼會改變我們能追上的牌數，所以最後還是回到整段推進來的牌看跟注 EV。這次把兩張紅心都換成方塊，剛才的結論也還在。'
      ],
      chart:chart('BTN 跟注全下相對棄牌，能多拿幾個大盲',()=>[['J🔷9🔷','Jd9d'],['T🔷9🔷','Td9d']].map(([name,c])=>
        [name,margin(allIn,c,'C','F')]),
        '這裡的贏輸以整段全下範圍計算。分池變獨贏只是其中一種配對下能明確算出的差異。','call','bb')
    },
    {
      title:'改成小注，哪一張梅花開始重要？',
      riverStudy:{board:'7d6c5c9c',seats:['BTN','BB'],hands:[['JdJh','JcJd'],['AsAh','AcAh']],initial:'8c'},
      paragraphs:[
        '還是大盲在翻牌先打的這一桌。現在用 JJ 試一次。拿 J🔷J❤️，遇到轉牌 2.7bb，九成多會跟。把這一注換成 6.7bb，幾乎每次都棄牌。拿 J☘️J🔷，面對 6.7bb 反而全部跟。',
        '先看一張河牌就好。假設對手拿 A♠️A❤️，河牌出 3☘️。你拿 J🔷J❤️，兩家都還只有一對，AA 照樣贏。換成 J☘️J🔷，手上剛好多了完成同花的第五張。換一張 8☘️ 再試，連原本會平分的底池都變成你獨贏。',
        '對手也可能拿 A☘️。這次再出梅花，你反而可能拿較小的同花再跟注一次。所以把這些河牌逐張算進去時，還要按對面各種 AA 和其他牌出現的比例去算。'
      ],
      chart:chart('只換一張 J，BTN 遇到這兩種下注時平跟多少？',()=>['JdJh','JcJd'].flatMap((c,i)=>
        little.map((k,j)=>[(i?'J☘️J🔷':'J🔷J❤️')+' · '+(j?'6.7':'2.7')+'bb',rate(k,c,'C')])),
        '圖上只算跟注。大盲打 2.7bb 時，有些 JJ 也會推。這一注只占大盲整段行動約 4%，先抓花色帶來的差異。','call')
    }
  ],
  transfer:'如果大盲是 A☘️A❤️，剛才算的四張 8 還能照用嗎？',
  resolution:'8☘️ 會讓大盲拿到 A high 同花，兩手 9 都輸。餘下三張 8 才有平分和獨贏的差別。不過這是換牌試算。大盲拿 A☘️A❤️ 在這裡的全下率是 0%，真的碰到全下，不能把這手放進去。',
  rule:'記住底池大小，也記住誰打誰跟。先用這兩個動作還原手牌，再把可能平分的河牌找出來，有時候小一點的踢腳反而能多贏半池。'
};

export const turnBarrels=[depth,position,nines,shove,three];
