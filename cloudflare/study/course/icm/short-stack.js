import {actionsTable,bubble,edge,evidence,handsTable,lesson,line,range,share,short} from './comparison.js';
import {comparison} from '../../lesson-comparison.js';

const unit='core-icm-short-rfi';
const last=short.slice(-2);
const price=line(last,'BB-CO');
const shove=line(last,'BB-CO-jam');
const bigOpen=['as20-BB-open','ai20-BB-open'];

const primer=lesson(unit,unit,['approach-short-cutoff','core-bubble-nine','bubble-blind-switch'],
  't11601-BB-CO','As9d',{
  title:'泡沫期的短碼怎麼打？先看誰有機會讓對手棄牌',
  intro:'千人一般賽剩 152 人，已經接近泡沫。你在 BB 剩 15bb，手上是 A9o。CO 有 40bb，BTN 有 20bb，SB 只剩 10bb。CO 開到 2bb，後面兩家棄牌，這手 A9o 會直接全下。CO 改成加到 20bb，後面同樣兩家棄牌，這次 A9o 卻連跟都不能跟。兩手牌最多都只會輸掉 15bb，差別在哪裡？',
  evidence:['t11601-BB-BTN-jam','t11601-BB-SB-jam','t11601-BTN','t11601-SB','ai20-SB-open','ai20-SB-jam','ai20-BB-jam'],
  sections:[
    {title:'先看 CO 把哪些牌放進兩個尺寸',paragraphs:[
      'CO 加到 20bb，剛好能讓身後三家都面對全下。加注後 CO 還有 20bb。只剩 BB 跟注時，超出 BB 碼量的 5bb 要退回，CO 即使輸掉也還有 25bb。你一旦跟注，輸掉就出局。即使兩家都拿到同一種牌，能承擔的風險也不同。',
      '剩 152 人，CO 約 47% 開到 2bb，約 20% 直接加到 20bb。A9o、ATo、99 幾乎都留在 2bb，55、A2s、QJs 卻都加到 20bb。這兩段範圍從一開始就不同。只知道 CO 有三分之二的牌會入池，還不足以挑出 BB 該防守的牌。',
    ],range:range('CO 有 40bb，身後最多只能跟到 20bb',line(last,'CO'),edge,'A9o')},
    {title:'拿 A9o 推 15bb，希望誰棄牌？',paragraphs:[
      'CO 開到 2bb，底池有 4.5bb。你推 15bb，CO 可以棄牌。剩 152 人，CO 在這一步會放掉約 77% 的開池範圍，包括 KQo、KJo、A8o。KQo 配到 K 或 Q 都可能反超 A9o。兩手單挑模擬 25 萬次，KQo 還有約 42% equity。直接打掉它，就不必讓它看到公共牌。',
      '大盲改拿 A8o，一樣能擋住 AA 和 AK。差別在 CO 的 A9o。這手牌面對大盲推 15bb，約 95% 會跟。大盲拿 A8o，CO 還有九組 A9o，平均約 8.5 組會跟。大盲也拿 A9o，就多擋掉兩組，平均只會遇到約 6.6 組 A9o 跟注。',
      '更重要的是，被這手 A9o 跟注，拿 A8o 得擔心踢腳，拿 A9o 卻很常平分底池。回到大盲的選擇，A8o 約九成平跟，A9o 則每次都推。',
      '再看口袋對。77、88 面對最小加注幾乎都推，KQs、KJs 卻都平跟。KQs、KJs 補 1bb 就能進入翻牌，即使有能力打光，也要衡量放棄平跟有多可惜。',
    ],range:range('BTN、SB 棄牌，BB 面對 CO 最小加注',price,edge,'A9o')},
    {title:'CO 更常棄牌，為什麼 BB 的 A8o 反而少推了？',paragraphs:[
      '同一桌從剩 160 人打到 152 人。CO 開到 2bb，遇到 BB 推 15bb，棄牌從 71% 增加到 77%。看一下 CO 的不同花 A。A8o 還會跟注約 27%，後來全部棄牌。A9o 卻一路留在跟注範圍裡。',
      '再把兩張圖對起來看。BB 拿 A8o 推回去，原本還有機會碰到同樣的 A8o 跟注，現在願意跟的不同花 A 幾乎都比自己大。CO 棄得更多，剩下來的那段牌也更難打。BB 拿 A8o 全下的頻率從 79% 降到 12%，整體全下也從 17% 降到 14%。',
      '要不要把 A8o 跟 A9o 一起推，可以直接比較全下和平跟。剩 152 人，BB 拿 A9o 推比跟多約 0.037 GTOW EV。換成 A8o，全下和平跟只差 0.00076，上一階段更只差 0.00006。這麼小的差距可能在收斂誤差內，實戰把 A8o 當作平跟與全下的邊界就夠了。',
    ],range:range('CO 開到 2bb，面對 BB 推 15bb',['fu-11588-CO-BB-R15','fu-11601-CO-BB-R15'],edge,'A8o')},
    {title:'對手加到 20bb，你的 15bb 能爭多大的底池？',paragraphs:[
      'CO 已經加到 20bb，BB 手上只剩 14bb。你跟了，CO 多出的 5bb 要退回去，能爭的底池是兩家各 15bb、小盲 0.5bb 和前注 1bb，合計 31.5bb。只算籌碼，打平需要 14 ÷ 31.5，約 44.4% 的 equity。',
      '再看獎金。這一桌 BB 對 CO 的泡泡係數約 2.08，意思是打光輸掉的獎金 EV，大約是贏了能增加的兩倍。換 CO 看 BB 卻只有 1.08。桌上已經有盲注和前注，不能直接把風險溢價加在剛才的 44.4% 上。',
      '這次無法再讓 CO 棄牌。BB 拿 A9o 會棄牌，ATo 才跟。口袋對從 88 開始跟。剛才幾乎每次都推的 77，現在跟注比棄牌少 0.209 GTOW EV。這裡的單位是原解的獎金 EV。',
    ],range:range('CO 加到 20bb，BB 最多只能跟到 15bb',shove,edge,'77',1)},
    {title:'CO 加到 20bb 的範圍變寬了，BB 也能多跟嗎？',explains:['approach-short-cutoff'],paragraphs:[
      '回到同樣的八人桌，把賽程從剩 160 人推進到 152 人。CO 加到 20bb 的頻率從約 9.6% 增加到 20%，BB 跟注卻從 9.8% 下降到 9.1%。KQo 從每次都跟變成全部棄牌，KJs 反而從幾乎不跟變成跟一半以上。',
      'CO 的 T9s 在兩個階段都直接加到 20bb。真正新增的是 87s、76s 和 A5o。三手原本都不會加到 20bb，現在 87s、76s 每次都加到 20bb，A5o 也有約 96%。KJs 和 KQo 都擋不到這些牌。兩手都可能靠高牌贏，KJs 還有同花的機會。另一方面，BB 對 CO 的風險溢價從約 16.4% 增加到 17.6%。CO 雖然多拿弱牌加到 20bb，BB 跟輸出局的代價也提高了。',
      '看 EV 會更容易記。剩 152 人，KJs 跟或棄只差 0.00047，可能在收斂誤差內。換成 KJo，跟注比棄牌少約 0.26。實戰先避免把這一排不同花 K 都跟進去。',
    ],comparison:handsTable('CO 加到 20bb，BB 有多常跟到 15bb？',shove,edge,['A9o','ATo','77','88','KQo','KJs','KJo'],'call',
      '每列的分母是 BB 在這個決策拿到該手牌的次數。兩次 BB 都要再補 14bb。')},
    {title:'換個位置開池，BB 跟輸還剩多少？',explains:['core-bubble-nine','bubble-blind-switch'],
      paragraphs:[
      '還是剩 152 人，這次 CO 棄牌，BTN 加到 15bb。BB 同樣補 14bb 爭 31.5bb，A9o 卻變成每次都跟。BTN 有約 36% 的牌會加到 15bb，包括 76s、Q9s、JTo。換開池位置，價格相同也要重看對方的牌。',
      '再往後，SB 直接推 10bb。BB 只要補 9bb，輸了還有 5bb，剛才對 CO、BTN 都不能跟的 77，這裡每次都跟。BB 是這張桌的短碼之一，單獨對上 SB 卻是可以淘汰對方的一家。',
      '拿 A5s 會看得更清楚。只算單挑，對 BTN 加到 15bb 的範圍估計約有 59% equity，對 SB 的全下範圍卻只有約 53%。大盲對 BTN 的風險溢價高達 17.55%，對 SB 則是 6.54%。把輸了出局和還剩 5bb 的差別算回來，A5s 反而是對 BTN 棄牌，對 SB 跟注。',
      '同桌有一人比你短，不代表全場只有這一人更短。這幾個解能告訴我們的，是固定賽事設定和桌上籌碼後，面對哪一家時比較值得跟注。實戰還要把其他桌已知的短碼和距離錢圈的人數一起考慮。',
    ],comparison:handsTable('剩 152 人，BB 最後一家跟注全下',
      ['t11601-BB-CO-jam','t11601-BB-BTN-jam','t11601-BB-SB-jam'],['CO 20bb','BTN 15bb','SB 10bb'],['A9o','A5s','77','88','KQo'],'call',
      '三欄標的是開池尺寸。CO 和 BTN 都留了後手，BB 跟輸就出局。SB 全下 10bb，BB 跟輸還有 5bb。')},
    {title:'換成自己先開池，能讓哪一家棄牌？',paragraphs:[
      '同樣剩 152 人，換到另一桌。BTN 有 12bb，SB 有 14bb，BB 只有 4bb。棄牌到 BTN，拿 44 每次都推，TT 卻有約 96% 只開到 2bb。',
      '看 SB 的 55。BTN 開到 2bb，SB 每次都推。BTN 直接推 12bb，SB 每次都棄。拿 44 可以打掉一手比自己大的對子，拿 TT 卻很歡迎 55 推回來。',
      '即使 BB 拿 55 願意跟注，BTN 輸了還有 8bb。能打掉哪一家手上的牌，跟被哪一家跟注時可能出局，要放在一起看。',
    ],range:range('BTN 12bb，從 44 往上看到 TT',['ai20-BTN'],['盲位 14bb 和 4bb'],'44'),
    comparison:comparison('SB 的對子有多常跟 BTN 打光？',['手牌','對 2bb 直接推','跟注 12bb'],()=>
      ['55','77','99'].map(h=>[h,[share('ai20-SB-open','jam',h),share('ai20-SB-jam','call',h)]]),
      '左邊只算 SB 直接推到 12bb，右邊是 BTN 已經全下時 SB 的跟注率。',{after:1,columnColors:['jam','call']})},
  ],
  rule:'泡沫期只剩十幾個大盲，面對最小加注，先找出全下能打掉哪些牌，再比較全下和平跟的 EV。面對全下就看能爭的底池、對手推的牌和輸掉的代價。最後一項要逐家重算，不能只記自己剩幾個大盲。',
});

const fourOpen=['f7965-CO','t11618-CO'];
const behind=['br-t11618-CO-R4','br-t11618-CO-R4-F','bub-11618-CO-BB-R4'];
const cutoff=lesson(unit,'bubble-two-nineteens',['bubble-four-steal'],'t11618-CO','As9d',{
  title:'泡沫期在 CO 只剩 4bb，棄牌到你還能推多寬？',
  intro:'千人一般賽剩 152 人，棄牌到 CO，只剩 4bb。後面三家依序是 BTN 12bb、SB 14bb、BB 16bb。盲注加前注有 2.5bb，偷到一次多了六成多的籌碼。三家也都能讓你出局。這時候拿 98s 和 A9o，哪一手更值得推？',
  sections:[
    {title:'同一桌從 Chip EV 換成泡沫期，哪些牌不能再推？',paragraphs:[
      '固定整桌的籌碼分布，在 Chip EV 解裡，CO 有 48.72% 的牌直接全下，98s、A9o 都在裡面。剩 152 人的 ICM 解只有 19%，右上角的同花連張少了整片，98s、T9s、JTs 都不再推，A9o 卻保留下來。',
      '看對角線，66 以上每次推，55 已經幾乎都棄牌。右上角還有整排同花 A、KTs 以上的同花 K、QTs 和 QJs。左下角最顯眼，除了 KJo、KQo，幾乎全是不同花 A，連 A5o、A6o 都有將近九成直接推。',
      '如果只背一個 19%，很容易想到深碼前位的開池範圍。但這裡全下以後，98s 做成順子也沒有後手可以再向較弱的牌拿價值。A9o 即使和更好的 A 一起中頂對，也不用再多跟注一兩次。翻前已經打光，就不再有靠後手拿價值的隱含賠率，也不用擔心被壓制時的反向隱含賠率。',
    ],range:range('CO 4bb，棄牌到你時的全下範圍',fourOpen,bubble,'98s')},
    {title:'只看 BTN 願意跟的牌，反而會選 98s',explains:['bubble-four-steal'],paragraphs:[
      'BTN 要先決定是否投入 4bb，後面還有兩家都能讓他出局。AJo 幾乎每次平跟，A9o 卻棄牌，KQs 也棄牌。面對這麼強的平跟範圍，拿 A9o 很容易碰上更大的 A，拿 98s 反而有兩張比較少被壓制的牌。',
      '把雙方會撞到的底牌扣掉，依 BTN 平跟的組合加權，98s 單挑約有 34.5% equity，A9o 只剩 29.4%。這是已經被 BTN 平跟時的比較，還沒算 BTN 有多常拿到這些牌，也沒算兩盲。',
    ],range:range('CO 推 4bb，前面的玩家都棄牌時，各家怎麼回應？',behind,['BTN','SB','BB'],'AJo')},
    {title:'一張 A 會同時影響身後三家',paragraphs:[
      '拿 9♠️8♠️，BTN 還有十二組 AJo。換成 A♠️9🔷，少了三組用 A♠️ 組成的 AJo，AA 也從六組剩三組。兩盲同樣少了一張可以拿到的 A。這些牌都在對手願意跟注或再加注的範圍裡。',
      '先扣掉 CO 的手牌，再依序發牌給後面三家，每發一手都排除前面用過的牌。只看 BTN，CO 拿 A9o 時對手更常棄牌，和拿 98s 時相差約 1.4%。等到三家都棄牌，差距擴大到約 4%。能從 4bb 直接變成 6.5bb，還不用冒當場出局的風險，是 A9o 的第一個優勢。',
    ],chart:evidence('bubble-four-steal',1,'從 BTN 開始，前面幾家都棄牌的估計機率',
      '第二組算到 SB，最後一組才是三家全部棄牌。計入手牌相衝，未重建前四家棄牌的資訊。')},
    {title:'最常單獨跟注你的是 BB',paragraphs:[
      '拿 A9o 時，BTN 和 SB 都棄牌約有 80.4%，三家都棄牌約有 49.9%。相減後，差不多每推一百次，就有三十次只碰到 BB 跟注。BTN 和 SB 先入池的次數加起來都沒這麼多。',
      'BB 補 3bb 可以爭 9.5bb，輸了還有 12bb。剛才 BTN 不跟的 A2o、K9o、T9o，BB 三手都跟。A9o 對 A2o 踢腳有優勢，和 K9o 或 T9o 同時中一對 9，也能靠 A 踢腳領先。98s 卻剛好被 K9o、T9o 壓制。',
      '改用 BB 的跟注範圍估計，A9o 有約 54.5% equity，98s 只有約 40.7%。這個順序和對 BTN 完全相反。對 A9o 最有幫助的，除了讓對手多棄牌，還有最常跟注的那一家會帶著不少更差的牌進來。',
    ],chart:evidence('bubble-four-steal',3,'只剩 BB 跟注時，CO 對整段跟注範圍的估計 equity',
      '估算單挑攤牌能分到多少底池。遇到多人跟注，或計入出局損失，還要另外算。',1)},
    {title:'有 A 也要看踢腳',paragraphs:[
      '換成 A2o，一樣能擋掉 AA、AK，但被 BB 拿另一張 A 跟注時，少了踢腳優勢。剩 152 人，A2o 全下比棄牌少約 0.087 GTOW EV，A9o 卻多約 0.306。到了 A5o、A6o 這一帶才接近不同花 A 的邊界。',
      '55 也在邊界，全下比棄牌低約 0.0013，差距很小。這次最有用的調整，是把原本可以推的同花連張整段拿掉，別為了只差一點的 55 忽略了 98s 全下會少掉約 0.35 的獎金 EV。',
    ],comparison:handsTable('同一桌 CO 4bb，哪些牌還能 open jam？',fourOpen,bubble,['A2o','A5o','A9o','55','66','98s'],'jam',
      '只用這組固定碼量的解比較。4bb 若在盲位，或者身後還有一位比你更短的人，要重新看誰能跟。')},
  ],
  rule:'短到只能推或棄時，先看身後最常跟注的玩家，再看你擋掉了哪些會跟的牌。比較被跟時的 equity，要按對手實際出現的機會判斷，不能只挑跟得最緊的那一家。',
});

const bigBlind=lesson(unit,'bubble-four-blinds',[],'ai20-BB-open','QsJd',{
  title:'BB 只剩 4bb，面對最小加注，還值得留 2bb 嗎？',
  intro:'千人一般賽剩 152 人，BTN 12bb 開到 2bb，SB 14bb 棄牌，輪到只剩 4bb 的 BB。你已經放了 1bb，手上是 QJo。直接把最後 3bb 推進去，還是只補 1bb？如果跟注和全下都能看到翻牌，為什麼這 2bb 值得留到翻牌再決定？',
  evidence:['ai20-BB-jam','br-ai20-CO-R2-F-F','br-ai20-CO-R14-F-F'],
  sections:[
    {title:'跟注一樣只要補 1bb，BB 怎麼從棄牌 5% 變成 71%？',paragraphs:[
      '兩家盲注和前注合計 2.5bb，加上 BTN 的 2bb，現在底池有 4.5bb。BB 跟 1bb，翻牌底池 5.5bb，自己還有 2bb。打 Chip EV，同桌 BB 只棄 4.91%，連 76s、98s、22 都能跟。',
      '到了泡沫期，BB 棄牌增加到 70.67%，平跟從 64% 降到 14%，直接全下也從 31% 降到 15%。跟注的價格沒變，變的是留下來的籌碼有多重要，以及 BTN 用來開到 2bb 的牌。',
    ],comparison:actionsTable('BTN 最小加注，SB 棄牌，BB 的整體回應',bigOpen,bubble,
      [['棄牌','fold'],['平跟','call'],['全下','jam']],'只計算前面已經發生這些動作、輪到 BB 做決定的情況。BTN 直接全下的牌不在裡面。')},
    {title:'QJo 可以跟，為什麼不把最後 2bb 一起推進去？',paragraphs:[
      'BB 全下到 4bb，BTN 只要再補 2bb 就能爭 9.5bb，輸了也還有 8bb。你雖然能再加注，但對手的跟注成本很低，不能預期他會像面對十幾個大盲的 3bet jam 那樣棄牌。',
      '如果只補 1bb，翻牌後有效後手和底池的比值剩 2 ÷ 5.5，約 0.36。你能先看到三張公共牌，遇到不利的牌面和下注時，仍有機會保留最後的 2bb。這裡用翻前 EV 比較兩個選擇，不指定翻牌後哪些牌面要棄。',
      '看差距會很清楚。Chip EV 的 QJo 每次都推，但推比跟只多 0.00138bb，幾乎打平。剩 152 人，平跟比棄牌多 0.08584 GTOW EV，全下反而比棄牌少 0.15222。前者只差一點，後者連正負都變了。兩種 EV 單位不同，要各自和同一桌的棄牌比。',
    ],range:range('4bb 的 BB，先沿著 offsuit broadway 找出平跟和全下的邊界',bigOpen,bubble,'QJo')},
    {title:'平跟的價值來自哪些對手？',paragraphs:[
      '先把焦點換到 BTN。泡沫期 BTN 的 22 到 99 幾乎都直接推，TT 以上多半開到 2bb。開到 2bb 的另一端還有大量 Q9o、J9o、Q7s。BB 拿 QJo 平跟，中一對 Q 或 J 時有機會贏過這些同樣中對的小踢腳。',
      '換成 KJo，原解把它放進全下。對上 K9o、K6o，兩家都中 K 會靠 J 踢腳領先，遇到 Q9o、Q7s 兩家都沒中對，K high 也能贏。KJo 全下比跟注多約 0.027 GTOW EV，至少比 QJo 更有理由在翻前打光。',
      '再往下看 JTo。這手只跟約 47%，其餘棄牌，跟注比棄牌只多 0.00234。照著「兩張大牌就推」去打，最嚴重的錯會出在 JTo，全下比棄牌少了 0.456。',
    ],range:range('BTN 12bb，BB 只剩 4bb 時，哪些牌開到 2bb？',['as20-BTN','ai20-BTN'],bubble,'Q9o')},
    {title:'拿口袋對檢查這條界線',paragraphs:[
      'AA 到 JJ 當然願意推，往下看到 TT 也幾乎都推。99 到 55 卻幾乎都只跟，44 到 22 全部棄牌。如果記成「碼量越短，有對子就推」，會同時錯過平跟和棄牌這兩段。',
      '口袋對翻牌沒中 set，仍有不少組合可能在前面。平跟能保留根據翻牌再決定的機會。可是一旦低到 22、33，幾乎每種翻牌都會出現比自己對子大的牌，只有一部分牌局能實現原本的攤牌 equity。這裡 22 連平跟都比棄牌少約 0.26 GTOW EV。',
    ],comparison:handsTable('BB 面對 2bb，拿到這手牌後有多常推到 4bb？',bigOpen,bubble,['KJo','QJo','JTo','TT','99','55'],'jam',
      '這張表只列全下。要區分少推的部分改成跟注還是棄牌，回到第一張範圍圖看同一手牌。')},
    {title:'換成 CO 開到 2bb，還能照用嗎？',paragraphs:[
      '仍然剩 152 人，這桌 CO 有 16bb。CO 開到 2bb，BTN、SB 都棄牌，BB 拿 QJo、Q9s 一樣都跟。甚至 QJo 全下比棄牌略好，卻仍低於平跟。QJo 推比棄牌多約 0.021 GTOW EV，平跟卻多約 0.113。只拿全下和棄牌比，就會漏掉平跟多賺的 0.092。',
      '如果一開始 BTN 就推 12bb，BB 面對的是另一段範圍，自己也沒辦法再留 2bb。這時 QJo 棄牌，QJs 卻跟注。CO 加到 14bb 讓後面三家都面對全下時，也有相同的差別。',
    ],range:range('同樣剩 4bb，BB 面對不同位置和尺寸',['br-ai20-CO-R2-F-F','br-ai20-CO-R14-F-F','ai20-BB-open','ai20-BB-jam'],['CO 2bb','CO 14bb','BTN 2bb','BTN 12bb'],'QJo')},
  ],
  rule:'極短碼面對最小加注，先算自己平跟能留多少，再算推回去對方只要補多少。對手很便宜就能跟，自己卻要冒出局風險，中間那段牌仍可能適合只跟 1bb。只有對手先推時，才直接用跟注全下的範圍做決定。',
});

export const shortest=[primer,cutoff,bigBlind];
