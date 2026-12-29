import {chart} from '../../lesson-chart.js';
import {tags,rate,value,delta} from './asym-metrics.js';

const buttons=['s17636-BTN','s17687-BTN','s17657-BTN'];
const bigs=['s17636-BB-BTN','s17687-BB-BTN','s17657-BB-BTN'];
const reraised=buttons.map(id=>id+'-BB3');
const catchFour=bigs.map(id=>id+'4-jam');
const jamSizes=['R15','R17','RAI'];
const atDepth=(ids,measure)=>ids.map((id,i)=>[[15,17,32][i]+'bb',measure(id,i)]);

const buttonFourBet={
  topic:'chip_threebet',id:'core-asym-button-four-bet',
  title:'大盲 3bet 到 5、6、8bb，BTN 的 AJs 哪一次該跟？',
  aim:'把開池、面對非全下 3bet 和大盲跟注 4bet 三步串起來，看短碼時保留跟注的理由',
  tags:[...tags,'BTN','BB','15bb','17bb','32bb','3bet','4bet'],
  focus:'AJs',nodeIds:[...reraised,...buttons,...bigs,...catchFour],
  focusByNode:Object.fromEntries([...bigs,...catchFour].map(id=>[id,'55'])),
  intro:'你在 BTN 拿 AJs，開 2bb，小盲棄牌。第一桌你有 20bb，BB 15bb 加到 5bb。第二桌你一樣有 20bb，BB 17bb 加到 6bb。第三桌你有 32bb，BB 34bb 加到 8bb。',
  question:'你有位置，也有一手很適合看翻牌的 suited broadway。三次都平跟會差很多嗎？',
  feedback:'三次平跟都賺。前兩次推回去更好，最後一次反而該把牌留到翻後。先從你能讓大盲棄掉多少手牌開始看。',
  sections:[
    {
      title:'大盲選非全下 3bet，先看他還能直接推多少牌',
      paragraphs:[
        '第一桌的 SB 只有 10bb，第二桌有 26bb。雖然兩桌都是小盲棄牌後才輪到大盲，BTN 一開始還是得把小盲算進去。所以前兩桌 BTN 都有 20bb，開 2bb 的比例卻是約 13% 和 32%。第三桌兩個盲位都比你深，接近一半的牌用 2bb 開池。',
        '看到不一樣的開池範圍，BB 的 3bet 也會跟著變。前兩桌他直接推約 16% 和 18%，第三桌只推約 7%，更多牌被放進還能繼續加注的尺寸。',
        '例如 55。大盲 15bb 時約 12% 加到 5bb，其餘幾乎都推。第三桌接近一半會選擇加到 8bb。接下來要對付的是這一部分的 55。',
      ],
      chart:chart('各自輪到大盲時，採用非全下 3bet 的比例',()=>[
        ['15bb 加到 5',rate(bigs[0],'R5')],['17bb 加到 6',rate(bigs[1],'R6')],
        ['32bb 加到 8',rate(bigs[2],'R8')],
      ],'列首都是 BTN 和 BB 能打到的有效籌碼。第三桌的大盲雖有 34bb，跟 BTN 最多只能打到 32bb。','raise'),
    },
    {
      title:'只差兩個大盲，平跟的價格差多少？',
      paragraphs:[
        '第一桌你再補 3bb，底池 11.5bb，還能和 BB 打 10bb。第二桌再補 4bb，底池 13.5bb，還能打 11bb。第三桌補 6bb，底池 17.5bb，還能打 24bb。',
        '先看一手靠便宜看翻牌的 76s。第一桌平跟賺一點，第二桌卻到棄牌邊界，第三桌又有利潤。它希望用便宜的價格看牌，或是成牌時，後面還有足夠的籌碼能收。',
        '這三次不只價格不同，雙方走到這一步的範圍也都換了。第一桌 BTN 一開始只拿約 36% 的 76s 開 2bb，這部分遇到 3bet 幾乎都跟。不能反過來說第一桌拿到 76s 都要開了再跟。',
      ],
      chart:chart('已經開到 2bb，76s 平跟非全下 3bet 的 EV',
        ()=>atDepth(reraised,id=>value(id,'76s','C')),
        '中間那桌平跟幾乎打平。玩不玩這手牌，不能只把有效籌碼從短到深排一次就決定。',null,'bb'),
    },
    {
      title:'把 76s 換成 AJs，主動推回去多了什麼？',
      paragraphs:[
        'AJs 拿著一張 A，對手能有的 AA、AK、AQ 都減少。被 55 跟注全下還有兩張高牌可以追。BB 拿高張加注後又棄牌，你可以直接拿走底池，還能避免翻牌沒中時面對下一次下注。',
        '但 AJs 有個很好的替代方案。它在有位置時能跟到翻牌，中 A 或 J 有機會讓較弱的對子繼續跟注，也能做成最大的同花。第三桌推回去要再放 30bb，平跟只用 6bb，就保留了這些機會。',
        '這次把推和平跟相減。圖裡的 15bb 和 17bb 代表你只需加到那個數字，大盲就已經要用全部籌碼做決定。',
      ],
      chart:chart('BTN 拿 AJs，推回去比跟注多賺多少？',
        ()=>atDepth(reraised,(id,i)=>delta(id,'AJs',jamSizes[i],'C')),
        '前兩桌多賺約 0.15 和 0.08bb。第三桌改成平跟多賺約 0.13bb，兩個選項本身都還很賺。',null,'bb'),
    },
    {
      title:'整個範圍推得最多，對手就最常棄牌嗎？',
      paragraphs:[
        '看完 AJs，回到所有已經開池、面對大盲非全下 3bet 的牌。第二桌有將近三成會推回去，第一桌只有一成半。直覺可能會覺得，第二桌大盲 3bet 之後應該特別常棄牌。',
        '但第二桌拿 99，BTN 約 95% 會推，AA 卻全部平跟。例如大盲有約 5.41 組 T5o 加到 6bb，遇到反推就棄牌。要是讓它一路攤牌，對 99 估計能分到約 28% 的底池，對 AA 卻只有約 13%。拿 AA 讓它看翻牌，較不怕被反超，還有機會讓它繼續下注。',
        '不要把第二桌那張表當成從 AA 往下選的線性範圍。連 99 在第一桌也只推約四成，平跟和推差不到 0.01bb，精確頻率不必當成硬界線。',
      ],
      chart:chart('BTN 已開池並遇到非全下 3bet，直接推回去的比例',
        ()=>atDepth(reraised,(id,i)=>rate(id,jamSizes[i])),
        '第二桌推得最多，第三桌平跟約 37%，另加到 16bb 的牌不到千分之一。主要還是比較平跟和直接推。','jam'),
    },
    {
      title:'回頭看大盲接下來要補多少才能跟注',
      paragraphs:[
        '第二桌 BB 已經放了 6bb，再補 11bb 打 35.5bb，約 31% 就回本。第三桌已經放 8bb，還要再給 24bb 打 65.5bb，門檻提高到約 37%。',
        '實際看 BB 的選擇，第二桌反而最常跟。剛才先用較小尺寸 3bet 的 55，三桌碰到 BTN 推都會跟注全下。這就是為什麼評估 AJs，還要把被跟注時的攤牌勝率算進去。',
        '第三桌大盲棄得更多，AJs 卻喜歡平跟。能逼出棄牌的機會增加，並沒有完全補回全下要冒的風險和放棄的翻後價值。',
        '第三桌 BTN 換成 AKo，直接推約賺 7.74bb，平跟約賺 7.52bb。手上的 A 和 K 分別擋掉三組 AA、KK，遇到 AQ 跟注又有踢腳優勢。和 AJs 相比，這手更適合趁翻前就讓對手決定要不要打光。'
      ],
      chart:chart('BB 已經非全下 3bet，面對 BTN 再推的跟注率',
        ()=>atDepth(catchFour,id=>rate(id,'C')),
        '分母只剩 BB 先前選擇非全下 3bet 的牌。第二桌 BTN 推的比例最高，BB 願意跟的比例也最高。','call'),
    },
  ],
  rule:'面對非全下 3bet，先算跟完剩多少，再看你推回去時，對手願意拿哪些牌跟注全下。自己能靠位置和同花性多贏多少，也要放進比較。',
  transfer:'第三桌如果把 AJs 升成 AKo，還是平跟比較好嗎？',
  resolution:'AKo 推約賺 7.74bb，跟約賺 7.52bb，解幾乎全部推。它同時擋住 AA 和 KK，被 AQ 等牌跟注全下還有踢腳優勢。和 AJs 相比，少了同花性，卻多了現在就把籌碼打進去的理由。',
};

const vsSmall=['cold-8011-UTG-back','cold-8011-CO-back','cold-8011-BTN-back'];
const smalls=['cold-8011-UTG-SB','as30-SB','cold-8011-BTN-SB'];
const callAfterFour=vsSmall.map(id=>id.replace('-back','-catch'));
const vsPush=vsSmall.map(id=>id.replace('-back','-jam-back'));
const byOpener=(ids,measure)=>ids.map((id,i)=>[['UTG 22bb','CO 24bb','BTN 32bb'][i],measure(id,i)]);

const smallBlindReturn={
  topic:'chip_threebet',id:'core-asym-small-blind-return',
  title:'SB 3bet 之後，UTG、CO、BTN 誰最常推回去？',
  aim:'從開池方和小盲各走一次同一棵決策樹，拆開 4bet、平跟和面對直接推的防守',
  tags:[...tags,'SB','UTG','CO','BTN','22bb','24bb','32bb','3bet','4bet'],
  focus:'55',nodeIds:[...vsSmall,...smalls,...callAfterFour,...vsPush],
  focusByNode:Object.fromEntries([...smalls,...callAfterFour].map(id=>[id,'ATo'])),
  intro:'UTG 22bb、CO 24bb、BTN 32bb，三個位置輪流開到 2bb。小盲有 36bb，對 UTG 加到 7bb，對 CO 和 BTN 都加到 6.5bb。大盲 34bb 棄牌，行動回到開池的人。',
  question:'前位開得緊，小盲非全下 3bet 也比較少。和其他開池位置相比，UTG 面對小盲 3bet 會最少全下嗎？',
  feedback:'UTG 確實最常棄牌，但同時也最常直接推回去。少掉最多的是平跟。把三個位置的 55、AA 和 ATo 分開來看，這個結果就比較容易理解。',
  sections:[
    {
      title:'同樣看到小盲 3bet，先確認對手怎麼分尺寸',
      paragraphs:[
        '輪到開池者回應以前，SB 已做過一次選擇。對 UTG，約 2% 推到 34bb，7% 加到 7bb。對 CO，加到 6.5bb 和推到 34bb 都接近 8%。對 BTN，加到 6.5bb 約 12%，直接推約 8%。',
        'SB 為什麼能推到 34bb？輪到他時大盲還沒行動。如果 BB 最後棄牌，剩下兩人的有效籌碼才會變成 22、24 或 32bb。',
        '以 AJo 為例。對 UTG，小盲常拿它非全下 3bet，碰到 CO 和 BTN 卻大多直接推。你看見 6.5bb 的時候，不能把小盲所有願意加注的 AJo 都算在裡面。',
      ],
      chart:chart('SB 拿 AJo，面對各位置開池時直接推的比例',
        ()=>byOpener(smalls,id=>rate(id,'R34','AJo')),
        '面對前位開池，小盲拿 AJo 通常加到 7bb 或平跟。面對 CO 和 BTN 開池，小盲拿同一手卻大多直接推。這裡比較的是同一手牌選擇尺寸的頻率。','jam'),
    },
    {
      title:'UTG 棄牌率最高，為什麼全下頻率也最高？',
      paragraphs:[
        'UTG 已經開 2bb，平跟還要給 5bb，跟完後手 15bb，底池 16bb。CO 跟完還有 17.5bb，BTN 則有 25.5bb，後兩個位置的底池同樣是 15bb。',
        '三個位置跟注的比例依序是 15%、28%、43%。籌碼越深，越有機會先用位置看翻牌，再依牌面決定剩下的籌碼怎麼放。UTG 已經很接近跟完只剩一個底池，翻前先把強牌推回去很自然。',
        '另一個原因是分母。UTG 本來就開得少，強牌在已經開池的牌裡占比高。它可以一方面棄牌約 54%，另一方面把三成推回去。',
        '但最強的 AA 呢？UTG 也只推約兩成，CO 和 BTN 全部平跟。讓小盲原本面對全下會放棄的弱牌留下來，翻後還有機會多拿一些價值。CO 拿 AA 只跟，甚至比推多賺約 1bb。',
      ],
      chart:chart('已經開池、面對 SB 非全下 3bet，直接 4bet jam 的比例',
        ()=>byOpener(vsSmall,id=>rate(id,'RAI')),
        '這是已經開池的牌裡有多少推回去。要估計每次發牌看到這一幕的機會，還要乘上前面一路走到這裡的機會。','jam'),
    },
    {
      title:'55 在三個位置走了三條路',
      paragraphs:[
        'UTG 拿 55，平跟和全下各虧約四分之一個大盲，所以直接棄牌。它要對付的是小盲針對前位的非全下 3bet，很多更大的口袋對還在裡面。',
        'CO 拿 55 則幾乎都推，比平跟多賺約 0.044bb。小盲加到 6.5bb 的牌裡有 QTo、A8o。這兩手遇到 CO 推 24bb 都會棄牌，讓 55 直接收走 10.5bb，不用再躲兩張高牌。',
        'BTN 拿 55 卻有九成多平跟。這次跟和推其實只差約 0.006bb。值得記的是它有一個很好的跟注選項。即使平跟頻率高出很多，這裡推也幾乎不損失 EV。',
        '固定 CO 有 24bb，手上換成 A5s。小盲只加到 6.5bb，平跟約賺 0.35bb。小盲直接推到 34bb、大盲棄牌，兩家雖然最多只打到 24bb，跟注仍虧約 0.89bb。小盲的範圍變了，CO 也沒機會看完翻牌再決定要不要打光。'
      ],
      chart:chart('各位置拿 55 直接推，相對現在棄牌的 EV',
        ()=>byOpener(vsSmall,id=>value(id,'55','RAI')),
        'BTN 推的收益最高，實際上卻最常跟。決策還需要對照平跟，這一格約賺 0.84bb。',null,'bb'),
    },
    {
      title:'同樣是兩張高牌，為什麼 QTo 棄牌，KQo 卻跟注全下？',
      paragraphs:[
        '小盲已經放了 6.5bb，再補 17.5bb 就能爭 50bb，打平只要 35%。如果能看見 CO 手上的 55，QTo 和 KQo 都會想跟注全下。只算兩家底牌，隨機發完五張公共牌，QTo 有約 49% 權益，甚至比 KQo 的 47% 還高。',
        '但 CO 也會拿 JJ 推。對上 JJ，QTo 只剩一張高牌，權益降到約 29%。KQo 兩張都比 J 大，還有約 43%。再換成 CO 的 ATo，QTo 中 T 常常輸踢腳，KQo 中 K 或 Q 卻有機會反超。',
        '從跟注 EV 倒推，QTo 在這個 50bb 底池平均拿回約 17.11bb，少於要補的 17.5bb。KQo 平均拿回約 19.27bb，已經值得跟注全下。55 能讓有接近五成權益的 QTo 棄牌，靠的就是它跟一批強牌一起推。',
      ],
      chart:chart('SB 面對 CO 推 24bb，跟注比棄牌多拿多少？',
        ()=>['QTo','A8o','KQo','ATo'].map(h=>[h,value(callAfterFour[1],h,'C')]),
        'QTo、A8o 都棄牌，KQo、ATo 都跟注全下。跟注的價格完全相同，差在對 CO 整個全下範圍還能分回多少。',null,'bb',2),
    },
    {
      title:'換成另外兩個位置開池，小盲怎麼跟注全下？',
      paragraphs:[
        'SB 對 UTG 已經放了 7bb，再補 15bb 打 46bb，只需要約 33%。對 BTN 已經放了 6.5bb，還要補 25.5bb 打 66bb，門檻接近 39%。',
        '另一方面，SB 對 BTN 加到 6.5bb 的範圍更寬。AA 和 KK 兩邊都有，但對 BTN 還多了不少面對全下就得棄牌的弱牌。多出的弱牌和較高的跟注成本都會影響最後的跟注率。',
        '這裡的分母只包含小盲加到 6.5bb 或 7bb 的牌。直接推到 34bb 的那些牌不會再面臨跟注決定。',
      ],
      chart:chart('SB 非全下 3bet 後，面對開池方全下時的跟注率',
        ()=>byOpener(callAfterFour,id=>rate(id,'C')),
        '面對越後位、越深的開池方，SB 整體跟注全下的範圍越窄。但個別一手牌可能剛好相反。','call'),
    },
    {
      title:'跟注要補的籌碼更多，ATo 反而能跟注全下',
      paragraphs:[
        '剛才說 SB 對 UTG 願意跟注全下約八成，那剩下的兩成是哪些牌？ATo 就是其中一手。這手牌確實擋 A，卻容易撞到 AJ、AQ、AK。對手有很多大對子和好 A 的時候，便宜也不一定夠。',
        '換成 CO 或 BTN，有更多小對子、KQ 等牌也可能推回來。ATo 遇到前者還能追兩張高牌，遇到後者原本就領先。這裡的 ATo 雖然要補更多錢，跟注反而有清楚的利潤。',
        '注意，SB 對 BTN 拿到 ATo，本來約 86% 就直接推了。圖裡最後一格只回答少數先加到 6.5bb，後來又遇到 32bb 全下的情況。',
      ],
      chart:chart('SB 拿 ATo 3bet 後，面對 4bet jam 的跟注 EV',
        ()=>byOpener(callAfterFour,id=>value(id,'ATo','C')),
        '整體跟注率從八成降到五成多，ATo 卻由棄牌變成必跟。先算跟注成本，再看對手願意拿哪些牌跟注。',null,'bb'),
    },
  ],
  rule:'評估 4bet，先分清楚輪到誰做決定。開池者要比較平跟後還剩多少有效籌碼。小盲面對全下，則要在自己先前 3bet 的牌裡找出哪些能跟注。',
  transfer:'假如 SB 第一時間就推到 34bb，CO 24bb 拿 A5s，還能像面對非全下 3bet 一樣跟注嗎？',
  resolution:'面對 6.5bb，CO 的 A5s 平跟約賺 0.35bb。面對直接推，最多要打滿 24bb，跟下去約虧 0.89bb。對手選的牌已經不同，自己也失去看完翻牌再決定的機會。三個位置遇到直接推，拿這手都該棄牌。',
};

const shortFlat='cold-8026-CO-BTN',shortSB='cold-8026-sq-SB',shortBB='cold-8026-sq-BB';
const shortCO='cold-8026-sq-CO',shortLast='cold-8026-sq-BTN';
const deepFlat='as30-BTN',deepSB='as30-SB-sq',deepBB='cold-8011-sq-BB';
const deepCO='as30-CO-sq',deepLast='cold-8011-sq-BTN';

const shortSqueeze={
  topic:'chip_squeeze',id:'core-asym-short-squeeze',
  title:'小盲 10bb 擠壓，為什麼輪回 BTN 時連 98s 都跟注全下？',
  aim:'跟著 CO、BTN、SB 和 BB 的行動順序，算清楚誰真的有機會讓跟注方棄牌',
  tags:[...tags,'CO','BTN','SB','BB','10bb','15bb','20bb','Squeeze'],
  focus:'98s',nodeIds:[shortFlat,shortSB,shortBB,shortCO,shortLast,deepLast,'s17636-CO',deepFlat],
  focusByNode:{[shortSB]:'ATo',[shortBB]:'ATo',[shortCO]:'88'},
  intro:'CO 40bb 開 2bb，你在 BTN 有 20bb，拿 98s 跟了。SB 剩 10bb，直接推，BB 15bb 和 CO 先後棄牌。現在再補 8bb，能不能跟注？',
  question:'前面已經有一個人開池、一個人跟注，SB 推進來，看起來很有力。BTN 的同花連張是不是第一批該放掉的牌？',
  feedback:'把這桌走到最後一步的牌攤開，BTN 剩下的牌全部跟注全下。要理解這件事，先回去看他原本願意平跟哪些牌。',
  sections:[
    {
      title:'第一步就篩掉不少牌了',
      paragraphs:[
        '這桌 CO 能 cover 身後三家。他約 19% 開到 2bb，另外約 11% 直接推到 20bb。當你看到 2bb，已經知道會遇到的只是其中一部分。',
        'BTN 身後有 10bb 和 15bb 兩個可能推回來的人，自己跟 CO 也最多打 20bb。面對開池，只拿約 9% 的牌跟。76s 幾乎不參與，98s 約三分之一跟，T9s 則幾乎全部跟注。',
        '98s 平跟比棄牌少賺約 0.002bb，差距小到可能受求解精度影響。這一步有時會棄牌，跟了之後碰到小盲推卻又願意跟注全下，兩者可以同時成立。',
      ],
      chart:chart('CO 開 2bb，BTN 拿同花連張先平跟的比例',()=>[
        ['76s',rate(shortFlat,'C','76s')],['98s',rate(shortFlat,'C','98s')],
        ['T9s',rate(shortFlat,'C','T9s')],['KQs',rate(shortFlat,'C','KQs')],
      ],'這是還沒看到小盲行動時的選擇。98s 四個組合中，大約只有 1.4 組會走到平跟。','call'),
    },
    {
      title:'先看小盲拿什麼推，再看大盲能做什麼',
      paragraphs:[
        '小盲推到 10bb 要再放 9.5bb。底池原本已經有 6.5bb，裡面包含兩家各放的 2bb。SB 推了約 15% 的牌，像 88、AQo、ATo 都幾乎全部推。QTs 卻繼續用平跟。',
        '輪到 BB，CO 和 BTN 都還沒回應，而且兩家的籌碼都比你的 15bb 多。這桌的解讓大盲在棄牌和直接推之間選，只有約 10% 的牌會推。',
        '有趣的是 ATo。小盲拿它推相當賺，輪到大盲拿它再推，卻只比棄牌好約 0.01bb。就算把 CO 和 BTN 都打掉，大盲也還要跟小盲攤牌。',
        '如果大盲推到 15bb，從 10bb 到 15bb 只多了 5bb，低於小盲上次加的 8bb。這次全下本身不夠一次完整加注。那 CO 還能加嗎？可以。CO 上次只放了 2bb，小盲從 2bb 加到 10bb 時，就已經讓他有權再加注了。',
      ],
      chart:chart('兩個位置都拿相同的牌，全下相對棄牌的 EV',()=>[
        ['SB　ATo',value(shortSB,'ATo','RAI')],['BB　ATo',value(shortBB,'ATo','RAI')],
        ['SB　KQo',value(shortSB,'KQo','RAI')],['BB　KQo',value(shortBB,'KQo','RAI')],
      ],'SB 比較的是自己先推，BB 比較的是看到小盲已經推了，再跟著推。後者的 KQo 已經不夠。',null,'bb'),
    },
    {
      title:'大盲蓋了，CO 為什麼還可以推到 20bb？',
      paragraphs:[
        'CO 雖然有 40bb，SB 已經全下，現在唯一還能繼續投入籌碼的是 20bb 的 BTN。CO 只要加到 20bb 就能把對方所有籌碼都放上檯面，多出的 20bb 留在自己面前。',
        '拿 88 來看，CO 跟到 10bb 和推到 20bb 都賺約 3.81bb。直接推，BTN 就得一次決定要不要補完 18bb。假如 CO 只跟，BTN 可以補 8bb 看翻牌，留 10bb 和 CO 打翻後，也可以現在就把 20bb 推進去。',
        'CO 也有弱的一端。像 K9o 跟和推都虧約 0.9bb，直接棄牌。要等這些牌真的離開，BTN 才能確定再跟 8bb 就能看到攤牌。',
      ],
      chart:chart('SB 推、BB 棄牌之後，CO 怎麼回應？',()=>[
        ['棄牌',rate(shortCO,'F')],['跟 10bb',rate(shortCO,'C')],['推到 20bb',rate(shortCO,'R20')],
      ],'大約一半的時間 CO 會先退出。下面只看這一條路，其他兩條還牽涉到 CO 和 BTN 能不能再打邊池。',['fold','call','jam']),
    },
    {
      title:'最後的 8bb，買到多少底池？',
      paragraphs:[
        'CO 的 2bb、BB 的 1bb 和前注 1bb 都留在底池裡。SB 放滿 10bb，BTN 原本放了 2bb，現在底池 16bb。再補 8bb，最後 24bb。回本只需要三分之一。',
        '小盲約 15% 的推牌裡，有不少 A high 和兩張大牌。98s 碰到這些牌還有機會靠中對、順子或同花反超。更重要的是，跟完不用再面對任何下注，一定可以把五張牌都看完。',
        '拿 98s 跟約賺 0.80bb。假設把這手改成直接棄牌，省下來的是 8bb，放棄的卻是它在 24bb 裡平均分得到的約 8.80bb。',
      ],
      chart:chart('BB 和 CO 都棄牌後，BTN 跟到 10bb 的 EV',()=>[
        ['98s',value(shortLast,'98s','C')],['T9s',value(shortLast,'T9s','C')],
        ['44',value(shortLast,'44','C')],['AA',value(shortLast,'AA','C')],
      ],'98s 和 AA 在這裡都是跟，但原因差很多。98s 是跟注的價格夠好，AA 則希望身後有人主動全下。','call','bb'),
    },
    {
      title:'假如 CO 推到 20bb，輸給小盲也有機會賺嗎？',
      paragraphs:[
        '同一桌，BB 一樣棄牌。這次 CO 推到 20bb。假設 BTN 跟注全下，先把三家各出的 10bb 放在一起，再加上大盲和前注各 1bb，主池是 32bb。CO 和 BTN 多補的 10bb 各自放到旁邊，這 20bb 只有他們兩家能爭。',
        '假設 BTN 拿 98s，攤牌時只贏 CO，卻輸給小盲。小盲拿走 32bb，BTN 拿走 20bb。跟注前手上還有 18bb，跟完反而多出 2bb。原本平跟的那 2bb，棄牌就拿不回來了。',
        '所以不能把 18bb 除以 52bb 當成要同時打贏兩家的門檻。要分開估算贏主池和贏邊池的機會。把兩個底池平均能拿回的錢加起來，超過 18bb 才值得跟。',
      ],
      chart:chart('假設 BTN 跟注 CO 的 20bb 全下，跟棄牌相比手上多了多少？',()=>[
        ['兩池都輸',-18],['只贏邊池',20-18],['兩池都贏',32+20-18],
      ],'這裡先忽略平分，列出三種攤牌結果。要判斷 98s 能不能跟注全下，還缺每種結果的機率。前面賺 0.80bb 的跟注只適用於 CO 已經棄牌。',null,'bb',2),
    },
    {
      title:'如果小盲只加到 8bb，跟起來更輕鬆嗎？',
      paragraphs:[
        '換一桌。CO 24bb、BTN 32bb、SB 36bb、BB 34bb。CO 一樣開 2bb，BTN 平跟，SB 加到 8bb，大盲和 CO 都棄牌。你在 BTN 只要再跟 6bb，卻留著 24bb 要打翻後。',
        '這次補完底池 20bb，眼前的價格只要三成，看起來更好。但 98s 平跟約虧 0.12bb，解直接棄牌。前面 BTN 願意平跟的範圍從約 9% 擴到約 19%，小盲也會把拿來 3bet 的牌分成直接全下和保留後手兩種打法。',
        '兩桌連一開始的範圍都換了，無法單獨估出還要打翻後值多少錢。可以確定的是，看到 6bb 比 8bb 便宜，不能直接下結論。',
      ],
      chart:chart('行動回到 BTN，兩桌各用多少牌繼續？',()=>[
        ['10bb　跟注全下',rate(shortLast,'C')],['8bb　平跟',rate(deepLast,'C')],
        ['8bb　再推',rate(deepLast,'RAI')],
      ],'第一桌只剩下跟注或棄牌，已經平跟進來的牌幾乎每次都跟注全下。第二桌還能再加，所有繼續的牌合起來只有約四成。',['call','call','jam']),
    },
  ],
  rule:'先跟後遇到擠壓，重新算一遍底池還有多少籌碼。雙方確定會把有效籌碼全部投入時，才可以直接拿攤牌勝率跟價格比較。',
  transfer:'BTN 拿 98s，既然願意跟注小盲全下，那第一步為什麼還會棄牌？',
  resolution:'第一次跟注 2bb 時，還不知道小盲會不會推、大盲會不會跟著推、CO 會不會再加到 20bb。得等小盲推、大盲和 CO 都棄牌，才知道能用這麼好的底池賠率跟小盲單挑。一開始就假設每次都能這樣跟，你在 BTN 平跟的範圍就會太寬。',
};

const deepSqueeze={
  topic:'chip_squeeze',id:'core-asym-deep-squeeze',
  title:'同一個 8bb 擠壓，為什麼 AJo 在大盲棄牌，在 CO 和 BTN 卻再推？',
  aim:'把冷 4b、開池方回推和先跟再推按順序拆開，從後面還剩誰理解手牌價值',
  tags:[...tags,'CO','BTN','SB','BB','24bb','32bb','36bb','Squeeze','4bet'],
  focus:'AJo',nodeIds:[deepBB,deepCO,deepLast,deepFlat,deepSB,'as30-SB'],
  intro:'CO 有 24bb 開到 2bb，BTN 有 32bb 平跟。SB 36bb 加到 8bb，輪到 BB 34bb。把 AJo 分別發給 BB、CO、BTN，讓前面還沒回應的人依序蓋牌。結果會有多不一樣？',
  question:'底池都是 14bb，三家都有一張 A 可以擋住 AA 和 AK，為什麼 AJo 只在其中一個位置不想繼續？',
  feedback:'雖然桌面上還是那 14bb，大盲要先面對三個人。等輪到最後的 BTN，前面兩家已經蓋牌，連原本開池的 CO 都不會再回來了。',
  sections:[
    {
      title:'先看平跟的人，別急著把大牌刪掉',
      paragraphs:[
        'BTN 面對 CO 這個開池，約 19% 平跟。看到平跟，很容易把它想成小對子、同花連張和一些不夠強的高牌。那 AA 呢？',
        'BTN 拿 AA，竟然有接近九成用跟的。小盲、大盲都還有三十幾個大盲，後面一旦有人加注，BTN 一開始只放 2bb，回來卻可能打到 32bb。',
        '這桌 AA 平跟和加到 6bb 差不到 0.01bb，兩種都很好。重要的是平跟裡確實保留很多 AA。反過來，99 大部分一開始就推，留在這裡的反而比 AA 少很多。',
      ],
      chart:chart('CO 開 2bb，BTN 拿各對子平跟的比例',()=>[
        ['AA',rate(deepFlat,'C','AA')],['77',rate(deepFlat,'C','77')],['99',rate(deepFlat,'C','99')],
      ],'三種對子原本各六組。到了平跟這一步，AA 還有約 5.25 組，99 只剩約 0.85 組。','call'),
    },
    {
      title:'多了一個平跟，小盲想多推還是少推？',
      paragraphs:[
        '假設 BTN 棄牌，SB 面對 CO 可以加到 6.5bb 或推到 34bb。多一個人平跟，底池多了 2bb，小盲做 squeeze 的尺寸也從 6.5bb 提高到 8bb。',
        '但後面不只多了 2bb，也多了一個有機會拿 AA 的人。SB 的全下從約 8% 降到約 6.5%。拿 44 平跟反而更舒服，碰到多人有機會便宜看翻牌，中暗三條時也多一個人可能願意跟注。',
        '看看 ATo。原本有三成多直接推，現在幾乎全部改用 8bb 加注。它擋住一部分強 A，卻不一定想直接和兩個還能打二三十個大盲的人攤牌。兩種加注只差約 0.03bb，不需要把這個分配看得太絕對。',
      ],
      chart:chart('SB 拿 44 或 ATo，直接推到 34bb 的比例',()=>[
        ['沒跟　44',rate('as30-SB','R34','44')],['有跟　44',rate(deepSB,'R34','44')],
        ['沒跟　ATo',rate('as30-SB','R34','ATo')],['有跟　ATo',rate(deepSB,'R34','ATo')],
      ],'有人跟以後，44 退到平跟，ATo 改用較小的尺寸加注。同樣減少全下，牌卻流向兩個地方。','jam'),
    },
    {
      title:'大盲第一個回應，為什麼 AJo 不夠？',
      paragraphs:[
        'BB 之前只有被迫放進去的 1bb。現在直接再加注，通常叫冷 4b。這桌的大盲解提供棄牌、加到 16bb 和推 34bb，沒有平跟選項。大部分要繼續的牌都直接推。',
        'BB 必須同時擔心小盲的非全下 3bet、CO 還沒表態的大牌和 BTN 留下的強牌。AJo 擋了一部分 AA、JJ，遇到 AQ、AK 卻仍然經常被壓制。兩個加注選項都虧，直接棄牌。',
        '如果 BB 蓋了，CO 已經放了 2bb，最深只會打到自己的 24bb。再等 CO 棄牌，BTN 只剩一個還能跟注全下的人。把 AJo 分別放回三家，就能看到這些差別。',
      ],
      chart:chart('SB 加到 8bb，持 AJo 直接推的 EV',()=>[
        ['BB 推 34bb',value(deepBB,'AJo','RAI')],['CO 推 24bb',value(deepCO,'AJo','RAI')],
        ['BTN 推 32bb',value(deepLast,'AJo','RAI')],
      ],'每一格都是相對輪到自己時棄牌的 EV。位置、已投入的籌碼和剩下的對手都在變，不能把差額全當成位置的價值。',null,'bb'),
    },
    {
      title:'CO 跟到 8bb，還有誰能把他推走？',
      paragraphs:[
        'BB 棄牌，CO 補 6bb，底池就有 20bb，自己後面只剩 16bb。問題在於 BTN 還沒回應。他一開始平跟的範圍裡還有 AA、JJ 和 AJo。小盲從 2bb 加到 8bb，已經讓 BTN 有權再加。假如 BTN 推回來，CO 還要看小盲怎麼回應，才輪得到自己決定最後 16bb 要不要跟。',
        'CO 如果拿 AJo，現在推比只跟多賺約 0.43bb，還能讓 BTN 的兩張活牌考慮棄掉。整體只有約 4% 的 CO 開池牌在這裡平跟，約 24% 直接推。',
        '如果 CO 也棄牌，BTN 同樣是補 6bb 打 20bb，這次卻可以確定自己一跟就看翻牌，而且有位置。像 KQo 在這裡變成可以平跟，T9s 還是不夠。',
      ],
      chart:chart('CO 或 BTN 補 6bb，跟到 8bb 的 EV',()=>[
        ['CO　KQo',value(deepCO,'KQo','C')],['BTN　KQo',value(deepLast,'KQo','C')],
        ['CO　T9s',value(deepCO,'T9s','C')],['BTN　T9s',value(deepLast,'T9s','C')],
      ],'眼前的價格一樣，能不能用這筆錢確定看到翻牌，卻是兩回事。',null,'bb'),
    },
    {
      title:'最後的 BTN，怎麼反而不拿 AA 推？',
      paragraphs:[
        'CO 退出後，AJo 幾乎全部直接推，平跟也賺約 2.97bb，推約賺 3.12bb。它很喜歡讓一些還有機會反超的牌棄牌，也不希望翻出幾張高牌後，自己一直猜到底該不該跟注。',
        'AA 沒有這個需求。跟到 8bb，底池 20bb，還剩 24bb，BTN 有位置，剩餘籌碼只比底池大一點，翻後很容易打光。小盲如果用一手本來遇到全下就會棄牌的牌繼續下注，AA 就有機會向這些較弱的牌拿價值。',
        '最後拿 99 對照。看到這裡 99 幾乎都跟，記得回到第一張圖。它只代表一開始選擇平跟的少量 99，絕大部分 99 早在面對 CO 開池時就推了。',
      ],
      chart:chart('CO 也棄牌後，BTN 直接推比平跟多賺多少？',()=>[
        ['AJo',delta(deepLast,'AJo','RAI','C')],['JJ',delta(deepLast,'JJ','RAI','C')],
        ['99',delta(deepLast,'99','RAI','C')],['AA',delta(deepLast,'AA','RAI','C')],
      ],'AA 平跟多賺約半個大盲。看到有人先跟、再遇到擠壓又跟，仍要替對手留下最強的口袋對。',null,'bb'),
    },
  ],
  rule:'遇到擠壓，先逐家確認誰還能再動。能把行動收尾的人，才真的能用眼前的價格看翻牌。',
  transfer:'如果 BB 的 AJo 換成 AJs，還要棄牌嗎？',
  resolution:'這桌大盲的 AJs 推約賺 1.48bb，明顯比棄牌好。遇到更好的 A，靠同花反超多了一條路。這裡差一個同花性，就足以跨過大盲冷 4b 的門檻。',
};

export const reraises={buttonFourBet,smallBlindReturn,shortSqueeze,deepSqueeze};
