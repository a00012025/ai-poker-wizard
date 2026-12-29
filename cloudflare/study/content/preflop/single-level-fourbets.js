import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {byHand,callEV,openRate,size} from '../core/rfi-evidence.js';
import {againstCall,share,shove} from './moved-big-evidence.js';
import {step} from './jam-small-evidence.js';
import {level} from './single-level-evidence.js';

const digits=(value,d)=>+value.toFixed(d);
const calls=(id,hands)=>byHand(hands,h=>share(id,h));
const callEdges=(id,hands)=>byHand(hands,h=>callEV(id,h));
const pushEdges=(id,hands)=>byHand(hands,h=>againstCall(id,h));
const both=(id,hands)=>hands.flatMap(h=>[
  [h+' 跟',callEV(id,h)],[h+' 推',gap(id,h,shove(id),'F')],
]);

// At the smaller four-bet sizes even the heaviest hand can round to 0.01 combos.
function smallRaises(id,hands){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===size(id));
  return byHand(hands,h=>digits(comboWeight(h,n.hands[h],index),4));
}
function left(id,code,holders,hands,digitsAfter=2){
  const ranges=holders.map(h=>[h,versus(id,h,code).kept]);
  return hands.flatMap(k=>ranges.map(([h,kept])=>[
    h+' 對 '+k,digits(kept.find(t=>t.name===k)?.w??0,digitsAfter),
  ]));
}

const vsCO='fu-7979-cold-BTN-RAI',co=nodes[vsCO].parent,button='cold-7979-CO-BTN';
const edge=['A9o','ATo','AJo','KQo','A4s','55'];
const tenCall=level('ten-call','AsTd',[vsCO,co,button],['CO','3bet','4bet jam','跟注全下','KQo','A9o','55'],{
  focusByNode:{[co]:'A6s'},
  title:'30bb，BTN 的 ATo 有九成跟注全下，KQo 怎麼只跟一半？',
  intro:'8 人桌，每人 30bb。CO 開到 2bb，你在 BTN 拿 A♠️T🔷 加到 5.5bb。兩盲都棄，CO 把 30bb 全推回來。你看著這手 ATo，對方的 AK 和 AQ 都壓著你，還真有點不想跟。',
  question:'ATo 跟注約 94%，KQo 約 47%。兩手拿去跟，哪一手賺得比較多？',
  feedback:'相差約 0.0014bb。兩手都剛好夠跟，真正差得多的是 A 的踢腳從 T 換成 9 或 J。',
  sections:[
    step('有多少手牌是你自己先加到 5.5bb 的？',[
      '先倒回去看 CO 開到 2bb，你還沒行動的時候。BTN 的 ATo 約六次才有一次加到 5.5bb，其餘平跟。十二組乘上 16.65%，約兩組會走到這條線。',
      '換 A9o，約有 7.55 組會加到 5.5bb。AJo 反而只剩約 0.17 組。KQo 還有約 6% 直接推，這些已經全下的組合不會再面對跟注的決定。',
    ],'CO 開池，BTN 拿到這六手牌時，各有多常加到 5.5bb？',
    ()=>byHand(edge,h=>openRate(button,h)),'55 和 AJo 多半平跟，在接下來的決定裡很少出現。','%','raise'),
    step('輪到 CO 推回來，換一個分母',[
      '兩盲棄牌，CO 面對這次 3bet 約 22% 會推 30bb。現在換你決定，手裡一定是剛才加到 5.5bb 的那批牌。A9o 一組都不跟。AJo 和 55 雖然來得少，來了卻都跟到底。',
      '卡在中間的是 ATo 和 KQo。ATo 跟得勤，KQo 大約跟一半。先別用頻率判斷兩手的差距，把已放進去的籌碼留在底池裡，算現在要再補多少。',
    ],'已經加到 5.5bb，面對 CO 全下，BTN 有多常跟？',
    ()=>byHand(edge,h=>rate(vsCO,'C',h)),'每一列的分母都是這手已加到 5.5bb 又面對全下的次數。','%','call'),
    step('要補 24.5bb，打平要分回 39.2%',[
      '兩人各放到 30bb，加上兩盲 1.5bb 和前注 1bb，總共 62.5bb。你還要補 24.5bb。用 24.5 除以 62.5，算入平分底池，平均分回 39.2% 才打平。',
      'ATo 跟注比棄牌多 0.02124bb。把這筆加回 24.5bb，再除以 62.5bb，約 39.23%。KQo 多 0.01984bb，換算到小數第二位也是 39.23%。兩手都有混合，這點差距可能受收斂影響。',
      'A9o 只分回約 36.74%，跟一次平均少約 1.54bb。AJo 能分回約 41.65%，棄一次就放掉約 1.53bb。這兩個錯誤都比 ATo 和 KQo 互換跟注頻率嚴重。',
    ],'由 BTN 跟注相對棄牌的 EV，反推平均分回的底池比例',
    ()=>calls(vsCO,edge),'跟注結束行動，最終底池固定在 62.5bb，打平線是 39.2%。','%'),
    step('都擋住 AK 和 AQ，還有什麼不同？',[
      '拿 ATo，四張 A 只剩三張。CO 推的 AKo 和 AQo 各剩約九組。改拿 KQo，少掉的是 K 和 Q，兩手不同花的強 A 一樣各剩約九組。',
      '但 ATo 能把 TT 從六組砍到三組，KQo 則把 KK 和 QQ 各擋掉約一半。CO 的 AA 約 98% 用來平跟，其餘加到 11bb，這次直接推的範圍裡沒有 AA。手上有 A，在這裡用不到擋 AA 的好處。',
    ],'扣掉 BTN 的 ATo 或 KQo，CO 還有幾組強牌推回來？',
    ()=>left(co,'RAI',['ATo','KQo'],['AKo','AQo','AJo','TT','KK','QQ']),
    '左邊是 BTN 底牌，右邊是 CO 全下的手牌。每種組合按 CO 開池後直接推的比例計算。',' 組','jam'),
    step('再看你其實希望對方拿到的牌',[
      '拿 ATo，很希望 CO 拿的是 A7s、A6s、A5s。這三手就算扣掉一張 A 仍合計推約七組。單獨碰上其中一手，ATo 約有 66% 到 67% 權益。換成 KQo，三手加起來約 9.33 組，你對每一手卻只剩約四成權益。',
      '遇到 KJs 又反過來。ATo 對 KJs 約有 56% 權益。KQo 雖然擋掉約一組 KJs，真碰到還有約七成權益。要看的是擋掉的牌有多想遇到，以及留下來的牌對你有多難打。',
    ],'換了 BTN 的兩張底牌，CO 推的同花 A 和 KJs 還剩幾組？',
    ()=>left(co,'RAI',['ATo','KQo'],['A7s','A6s','A5s','KJs']),
    '同花的四組只要擋掉一張，就先少一組，再乘上 CO 的全下比例。',' 組','jam'),
    step('自己用範圍算一次，為什麼看起來兩手都不夠跟？',[
      '只扣掉 BTN 的牌，拿 CO 的全下組合逐手乘單挑權益再加權平均。ATo 約 38.59%，KQo 約 38.68%，兩手都略低於 39.2%。如果只看這個試算，你可能把兩手都棄掉。',
      '這種算法沒算前面各家棄牌透露的資訊。例如小盲和大盲都沒有冷 4b，剩下每張牌的機會不見得一樣。還有原解和公開頻率的精度差異，光看差值無法分辨各項影響有多大。',
      '拿 55 再試，單挑估計反而比原解反推的比例高。想核對這桌的判斷，保留原解的跟注 EV。想研究對手少推幾手會怎樣，才換成同一種試算方法，比較改範圍前後的變化。',
    ],'直接拿兩家牌算的權益，和從原解跟注 EV 反推的比例',
    ()=>['ATo','KQo','A9o','55'].flatMap(h=>[
      [h+' 單挑試算',percent(versus(co,h,'RAI').eq)],[h+' 原解反推',share(vsCO,h)],
    ]),'兩個算法可能差到足以改變邊緣牌的決定。','%'),
    step('回到十二組 ATo，到底有幾組會跟？',[
      '約兩組先加到 5.5bb，再乘上 93.9%，等於約 1.88 組。KQo 約 0.75 組加到 5.5bb，再取約 47%，只剩約 0.36 組。這裡還沒指定 CO 的兩張底牌。',
      '55 每次都跟，總共卻只有約 0.09 組。如果你坐在 CO 拿兩張大牌，看到 BTN 拿 55 每次都跟注全下，也別把整整六組 55 都算進他的跟注範圍。',
      '再看 A4s。它有約一半會先加到 5.5bb，比 ATo 更常 3bet。等 CO 推回來，A4s 卻每次都棄牌，跟注平均虧約 1.65bb。只看哪手牌更常 3bet，還看不出誰能跟注全下。'
    ],'按 BTN 前一次加注和這一次跟注的比例，還剩幾組跟到底？',
    ()=>byHand(edge,h=>handCombos(vsCO,h,'C')),'組數反映 BTN 自己兩次行動的篩選。',' 組','call'),
  ],
  transfer:'換成 A♠️4♠️。這手約一半會先加到 5.5bb，比 ATo 更常這樣打，面對全下值得跟嗎？',
  resolution:'A4s 每次都棄。跟注全下一次少約 1.65bb，還比 A9o 更傷。自己常拿來 3bet 的牌，對手全下之後未必能繼續。',
  rule:'先按 3bet 比例算有幾組走到這裡，再用跟注成本和最終底池找門檻。判斷哪一手錯得重，看跟注相對棄牌的 EV。',
});

const vsFifteen='ap-7979-BTN-BB-R2-R7.5-R15',vsThirty='ap-7979-BTN-BB-R2-R7.5-RAI';
const btn=nodes[vsFifteen].parent,bb=nodes[btn].parent;
const handsAtThirty=['JTs','T9s','98s','QJo','A9o','55'];

const fifteen=level('fifteen','JcTc',[vsFifteen,vsThirty,btn,bb],['BTN','3bet','4bet','15bb','AQs','QJo','55'],{
  focusByNode:{[btn]:'AQs'},
  title:'30bb，JTs 跟得起 BTN 全下，對手只加到 15bb 呢？',
  intro:'每人 30bb，BTN 開到 2bb，小盲棄牌。你在大盲拿 J☘️T☘️ 加到 7.5bb，BTN 只加到 15bb，把一半籌碼留在後面。原解面對這個尺寸，JTs 幾乎每次都跟。',
  question:'如果對手把剩下的 15bb 也一起推進來，同樣跟注，這兩個答案有多可靠？',
  feedback:'面對 30bb 全下，可以直接算出 JTs 跟注的收益。只加到 15bb 的情況卻極少出現，先看這個尺寸在原解到底有幾組牌。',
  sections:[
    step('先確定你是怎麼加到 7.5bb 的',[
      'BTN 開到 2bb，JTs 約 62% 加到 7.5bb，其餘平跟。四組裡約 2.49 組會再遇到 BTN 的決定。T9s 稍少，約 1.92 組。QJo 十二組裡只約 1.13 組加到這裡。',
      '換成 55，大盲約 41% 加到 7.5bb，其餘都直接推 30bb。一開始就全下的組合不用再考慮 BTN 怎麼 4bet。',
    ],'BTN 開到 2bb，大盲拿這幾手有多常加到 7.5bb？',
    ()=>byHand(['JTs','T9s','QJo','A9o','55'],h=>openRate(bb,h)),
    '先按這個比例留下手牌，才有下一次決定。','%','raise'),
    step('加到 15bb 的牌，連 0.02 組都不到',[
      '輪到 BTN，原解約 47.39% 棄、39.51% 跟、13.09% 推 30bb。只加到 15bb 約占 0.0017%，也就是每一百萬次碰上大盲這個 3bet，才大約會出現 17 次。',
      '按公開的手牌明細加總，加到 15bb 的牌約 0.0108 組。光是 AQs 就約 0.0072 組。AA、KK 這兩手在 BTN 都平跟，連一組也沒加到 15bb。',
      '你若在牌桌上碰到一位拿 AA、KK 常常加到 15bb 的對手，他的範圍已經和這份解相差很遠。先把這個極少用的尺寸當成價格練習，不能從零星的組合推斷對手有三分之二機會拿 AQs。',
    ],'BTN 拿哪些牌把 7.5bb 加到 15bb？',
    ()=>smallRaises(btn,['AQs','AKs','44','JJ','KQs','QJs']),
    '未扣大盲底牌。因為各手都不到 0.01 組，這裡多保留兩位小數。',' 組','raise'),
    step('先算更常遇到的全下',[
      '假設 BTN 把 30bb 全部推進來。你已放 7.5bb，再補 22.5bb，兩人各 30bb 加上小盲和前注，合計 61.5bb。打平要平均分回 36.59%。',
      'JTs 由跟注 EV 反推約分回 39.89%。QJo 只有約 35.33%。即使 Q 比 J 大，這裡也是 JTs 每次都跟，QJo 每次都棄。',
      '例如 BTN 推的牌裡有約十二組 AQo，也有約兩組 AQs，尚未扣大盲底牌。只看 AQs 這種對局，JTs 對它有約 38% 權益，QJo 卻只約 26%，配到一張 Q 還受踢腳壓制。',
    ],'BTN 推滿 30bb，大盲從原解跟注 EV 反推的底池份額',
    ()=>calls(vsThirty,handsAtThirty),'打平要 36.59%。這一次跟注以後沒有下一輪下注。','%'),
    step('只加到 15bb，補 7.5bb 之後還有籌碼',[
      '底池目前 24bb。補 7.5bb 之後，底池有 31.5bb，兩家都剩 15bb。7.5 除以 31.5 約為 23.81%，只有假設之後都過牌到攤牌，才可以直接拿這個數字對照攤牌權益。',
      '如果現在推到 30bb，就一次多放 22.5bb。BTN 可以棄牌，也可以再補 15bb 打 61.5bb 的底池。你要跟 7.5bb、你要推 22.5bb、對手要補 15bb，是三個不同的決定。',
      '這條罕見的線裡，JTs 跟比棄多約 1.82bb，推多約 0.56bb。QJo 跟比棄多約 0.57bb，推則少約 0.47bb。兩手都傾向跟，不能因為剩不到半池就把推和跟當成同一件事。',
    ],'BTN 加到 15bb，大盲跟注或直接推各自相對棄牌的 EV',
    ()=>both(vsFifteen,['JTs','T9s','98s','QJo']),'同一手比較兩個動作。換到對手全下的情況，要用上一張圖的價格。'),
    step('再找幾手頻率和收益不太合的牌',[
      '55 約 83% 用跟注，推的 EV 卻比跟高約 0.07bb。66 也約六成跟，推比跟高約 0.15bb。這裡最常採取的動作和 EV 最高的動作不同，可能受收斂誤差影響。',
      'A9o 平跟比棄牌多約 0.42bb，卻仍約 11% 棄牌。A5o 跟注比棄牌少約 0.077bb，還有約 43% 會跟。極少走到的行動，數字可能受收斂和記錄精度影響。只靠這些對照不能確定誤差的來源。',
    ],'BTN 加到 15bb，大盲反推比跟注多賺多少？',
    ()=>pushEdges(vsFifteen,['55','66','A9o','A5o']),
    '55 和 66 的正數只表示這份解裡推的 EV 較高。對手改用另一批牌加到 15bb，還要重算。'),
    step('實戰先抓做錯會常常少賺的地方',[
      '回到 BTN 直接推 30bb 的情況。JTs 每次都棄，碰到這一手就少約 2.03bb。QJo 每次都跟，則少約 0.77bb。兩個動作的跟注成本完全相同，還是需要分開處理。',
      '如果 BTN 拿 AA、KK 經常加到 15bb，還要看他會用多少比較弱的牌加到同一個尺寸。JTs 面對原解的全下能賺 2.03bb，面對 15bb 卻會遇到另一個範圍。',
      '把 JTs 換成 98s。BTN 直接推 30bb，BB 跟注多賺約 1.26bb。若 BTN 只加到 15bb，98s 平跟也約賺 1.25bb，自己推卻虧約 0.98bb。對方用這兩個尺寸的範圍不同，拿同一手牌可以跟注全下，卻不值得主動全下。'
    ],'換回 BTN 推 30bb，大盲補 22.5bb 相對棄牌的 EV',
    ()=>callEdges(vsThirty,handsAtThirty),'55 如果已經加到 7.5bb，再碰到全下，棄牌會放掉約 8.64bb。'),
  ],
  transfer:'你改拿 9☘️8☘️。BTN 加到 15bb，原解平跟有正收益。如果他改成全下，你也想跟，能推論自己碰到 15bb 就該推嗎？',
  resolution:'不能。跟 30bb 全下多約 1.26bb，但對 15bb 再推的 EV 比棄牌低約 0.98bb。對手兩個尺寸用的牌不同，後者他還有機會再決定跟或棄。',
  rule:'看到奇怪的 4bet 尺寸，先回頭查對手多久用一次。再數跟完剩多少籌碼，只有跟注結束下注時，才能直接把成本除以最終底池當作所需權益。',
});

const twelve='fu-8011-cold-BTN-R12',allIn='fu-8011-cold-BTN-RAI',short=nodes[twelve].parent;
const tests=['KK','JJ','TT','99','AJo','ATo','KQo'];
const last=['TT','99','AJo','ATo','A9o','K7s','K5s'];
const twelveBack=level('twelve','TsTh',[twelve,allIn,short,'as30-BTN','course-chip8011-co-24'],['CO','非對稱碼量','24bb','3bet','4bet','KK','99','AJo','ATo','K7s'],{
  focusByNode:{[short]:'AJs','course-chip8011-co-24':'ATo'},
  title:'CO 的 24bb 只放了一半，BTN 拿 TT 想讓他打光嗎？',
  intro:'8 人桌，CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 T♠️T❤️ 加到 6bb。小盲 36bb、大盲 34bb 都棄牌，CO 加到 12bb。你若直接推，最多還要多放多少？',
  question:'你比 CO 多出來的 8bb，會影響這一次推和跟的價格嗎？',
  feedback:'兩盲都棄了，對手只剩有 24bb 的 CO。跟注再補 6bb，推到有效的 24bb 則再放 18bb。即使輸掉這個全下，你也還有 8bb。',
  sections:[
    step('CO 先留了哪些牌加到 12bb？',[
      'BTN 拿 TT 約 72% 加到 6bb，其餘平跟。加注當下兩盲都有比你多的籌碼，直到他們棄牌，有效籌碼才確定只剩 CO 的 24bb。',
      'CO 面對這次 3bet，約 24% 直接全下，只有約 0.24% 會加到 12bb。把後面這批牌加起來，未扣 BTN 底牌時，約 1.11 組。AJs 就占約 0.36 組，另外還有一部分 KQo、ATo、JJ 和 AA。',
      '先分清楚對方在兩個尺寸各放了哪些牌。如果牌桌上這個人經常把一半籌碼放進來，只跟著這份極低頻的解打，會漏掉他額外加進來的手牌。',
    ],'CO 開到 2bb，再把 BTN 的 6bb 加到 12bb，其中幾手各占多少組？',
    ()=>smallRaises(short,['AJs','KQo','ATo','JJ','AA','TT']),
    '尚未扣掉 BTN 底牌。TT 只有少部分加到 12bb，CO 拿這手約 99% 直接推。',' 組','raise'),
    step('跟注結束翻前，全下才讓 CO 再做一次決定',[
      '目前底池 20.5bb。你跟到 12bb，底池變成 26.5bb，CO 剩 12bb，你剩 20bb。翻牌由 CO 先行動，你有位置。即使翻牌要打光，兩家還能各放的也只有 12bb。',
      '如果你推到 24bb，CO 再補 12bb 就能爭 50.5bb 的底池，只需約 23.8% 勝率。你多出的 8bb 會退回來。原解裡，CO 加到 12bb 的牌全部願意跟注全下。',
      '面對這個 12bb，TT 約 72% 會推。JJ 每次推，99 幾乎每次平跟，KK 則約一半平跟。手牌從 99 一路往上，推的比例沒有跟著一路增加。',
    ],'CO 加到 12bb，BTN 拿這七手各有多常推到有效的 24bb？',
    ()=>byHand(tests,h=>rate(twelve,shove(twelve),h)),
    '只看已經加到 6bb 的牌。TT 第一次 3bet 和第二次推的比例剛好都約七成，兩次分母不同。','%','jam'),
    step('TT 的七成推，和 KK 的一半推差在哪裡？',[
      '你拿 TT 推，CO 願意拿 AJs、KQo 跟。這兩手加起來約 0.55 組，TT 分別有約 54%、57% 勝率。遇到 ATo 還有約 69%，可是你手上的兩張 T 把願意跟的 ATo 從約 0.17 組擋到只剩 0.085 組。',
      '同時 CO 還有約 0.16 組 JJ 會跟，TT 對上它只有約 18% 勝率。能向前面幾手牌拿價值，不能單靠這一點就決定要推。TT 推比跟只多約 0.006bb，KK 也只多約 0.004bb。JJ 推比跟多約 0.059bb，差距才開始拉開。',
      '再降到 99，推比跟少約 0.242bb。原解走到這一步的 99 只有約 0.48 組，但只要手上是 99，決定要不要推，差距比 TT 大得多。',
      '換成 AJo 和 ATo 也有一道分界。AJo 幾乎全推，ATo 約 97% 平跟。先把對手的組合扣一遍，看同一個 A 搭配兩種踢腳，究竟遇到了哪些不同的牌。',
    ],'BTN 推到 24bb 相對平跟到 12bb 的 EV',
    ()=>pushEdges(twelve,tests),'負數代表平跟收益較高。接近零的幾手，精確比例可能受收斂影響。'),
    step('手上有 J，對手的 AJs 和 JJ 各剩多少？',[
      '假設你拿 A♠️J🔷。CO 的 AJs 只剩兩個花色，先除掉黑桃和方塊。乘上 9% 的加注率，只有 0.18 組。你還把 JJ 從六組扣到三組，乘上 2.69%，剩 0.0807 組。',
      '換成 A♠️T🔷，你只擋掉黑桃的 AJs，對手有約 0.27 組 AJs、0.1614 組 JJ。同時你對 AJs 的單挑權益從約 47% 降到 26%。兩次都擋一張 A，第二張牌決定了你面對多少組壓住你的 A。',
      '你也多擋掉半數的 TT，可是 CO 用 TT 加到 12bb 的部分只有約 0.04 組。先算他有多常這麼打，再問擋掉三組口袋對到底有多大影響。',
    ],'扣掉 BTN 的 AJo 或 ATo，CO 加到 12bb 的牌各剩多少組？',
    ()=>left(short,'R12',['AJo','ATo'],['AJs','JJ','ATo','TT'],4),
    '左邊是 BTN 底牌，右邊是 CO 的牌。這裡還沒算 CO 面對再推會不會跟。',' 組','raise'),
    step('能跟一半籌碼，不代表想讓他全下',[
      'K7s 跟到 12bb 比棄牌多約 1.13bb，推卻少約 1.07bb。K5s 也是跟有正收益，推有明顯損失。兩手都有位置，跟注後保留看到翻牌再決定剩下 12bb 要不要放進去的機會。',
      '反例是 A9o。約三分之一跟注，但跟的 EV 比棄牌低約 0.13bb。這裡整段 4bet 只有約一組，公開的頻率和收益不足以支持固定混合比例。實戰不要為了湊出那三分之一，忘了先看對方的 12bb 用的是哪些牌。',
    ],'這三手在 BTN 跟到 12bb 或推到 24bb，各自相對棄牌的 EV',
    ()=>both(twelve,['K7s','K5s','A9o']),
    '如果把平跟當成已經答應打光，K7s 和 K5s 兩手都會看錯。'),
    step('CO 自己推到 24bb，哪幾手要改成棄牌？',[
      '同一桌回到兩盲棄牌，換 CO 把 24bb 一次推進來。這次底池已有 32.5bb，BTN 再補 18bb，跟完只需攤牌。K7s 和 K5s 都要棄，跟注分別少約 0.83bb 和 1.13bb。',
      'TT 和 99 在這裡都是每次跟到底。剛才 99 面對 12bb 很少願意再推，現在卻完全不怕跟 24bb。兩個尺寸的範圍不同，對手這次也無法再挑哪些牌要和你打光。',
    ],'CO 直接推到 24bb，BTN 跟注相對棄牌的 EV',
    ()=>callEdges(allIn,last),'CO 拿 33、77 和 AKo 都幾乎全推。這些牌在加到 12bb 的範圍裡合計不到 0.002 組。'),
    step('24bb 的全下，拿哪一手對照 30bb？',[
      '用 18bb 除以 50.5bb，打平要平均分回約 35.64%。ATo 約能分回 36.55%，夠跟。A9o 只有約 34.01%，還是不夠。',
      '回到全桌 30bb，BTN 先加到 5.5bb，面對 CO 推 30bb 要分回 39.2%。ATo 在那桌約分回 39.23%，勉強打平。這桌 ATo 分回的比例較低，跟注卻有約 0.46bb 收益。要一起看對手範圍和自己還要補多少。',
      '同樣是 CO 有 24bb。面對 12bb，BTN 的 KQo 約 84% 平跟。面對全下則每次都跟，補 18bb，平均多賺約 0.87bb。前者保留翻後決定的空間，後者約有 37.37% 勝率，已超過補 18bb 爭 50.5bb 所需的 35.64%。'
    ],'CO 推滿 24bb，從 BTN 跟注 EV 反推平均分回的底池比例',
    ()=>calls(allIn,last),'跟注打平線約 35.64%。輸掉底池後仍有 8bb 留在 BTN 面前。','%'),
  ],
  transfer:'換成 K♠️Q🔷。CO 加到 12bb，你約 84% 平跟。如果他直接推滿 24bb，你跟嗎？',
  resolution:'每次跟。KQo 對全下約能分回 37.37%，補 18bb 平均比棄牌多約 0.87bb。面對一半籌碼常平跟的牌，有些碰到全下會棄，有些會跟到底。',
  rule:'先看還有哪些對手在底池裡，算你最多可能輸多少。再分清跟完只需攤牌、跟完還能看翻牌，以及自己再推讓對方挑牌跟注的差別。',
});

export const fourBetLevels=[tenCall,fifteen,twelveBack];
