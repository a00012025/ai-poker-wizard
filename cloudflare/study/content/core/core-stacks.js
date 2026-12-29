import nodes from '../../data.js';
import {pct} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart as lazyChart} from '../../lesson-chart.js';

const jam = a => a.jam && a.code.startsWith('R');
const minraise = a => a.code === 'R2';
const chart = (label, rows, unit='%') => ({label, rows, unit});
const tags = ['翻前', 'Chip EV', '非對稱'];
const btnShortBlinds = 's17636-BTN';
const btnDeepSB = 's17687-BTN';

function gap(id, hand, action, baseline) {
  const n = nodes[id];
  const ev = code => n.hands[hand].ev[n.actions.findIndex(a => a.code === code)];
  const delta=ev(action)-ev(baseline);
  return Math.abs(delta)<.005?0:+delta.toFixed(2);
}

const rfi = {
  topic:'chip_rfi', id:'core-chip-rfi',
  title:'開池前，先算身後每一家的有效籌碼',
  aim:'固定 BTN 的籌碼，看哪些牌會隨兩盲的碼量改變尺寸',
  tags:[...tags,'RFI','BTN','20bb'],
  focus:'66', nodeIds:[btnShortBlinds,btnDeepSB,'s17636-BB-BTN','s17636-BB-BTN-jam','s17636-CO','s17687-BB-BTN-jam'],
  intro:'棄牌到 BTN，你有 20bb，拿到 66。第一桌的小盲有 10bb，大盲有 15bb。第二桌的小盲有 26bb，大盲有 17bb。兩桌平均都是 30bb，你會選同一個尺寸嗎？',
  question:'坐在同一個 BTN，推輸了會剩多少？',
  feedback:'第一桌就算兩家都跟，最多也只輸 15bb，還留著 5bb。第二桌只要小盲跟注全下，他就有機會把你的 20bb 全部贏走。',
  sections:[
    {
      title:'一手牌可以有兩個有效籌碼',
      paragraphs:[
        '如果全桌各有 20bb，碰到誰都最多打 20bb。現在改成非對稱碼量，各家能跟你打的深度就不同了。要算跟哪一家單挑的有效籌碼，就取你和他兩人當中比較短的那一邊。',
        '第一桌對 SB 只打 10bb，對 BB 打 15bb。這也是為什麼解裡看得到 BTN 加到 15bb。雖然自己還有 5bb，兩盲都不可能再加，效果等同直接推。第二桌對 SB 能打到 20bb，對 BB 只打到 17bb。',
        '兩桌都用 Chip EV 衡量得失，直接偷到盲注都賺 2.5bb。換到第二桌，SB 一旦跟注，你就得拿更多籌碼跟他打光。',
        '把決定往前移到第一桌的 CO。自己有 40bb，還有 20bb 的 BTN 沒行動，這次要加到 20bb 才能讓後面三家都面對全下。CO 拿 22 直接加到 20bb，比棄牌多賺 0.106bb。若 BTN 棄牌，自己對兩盲最多仍只打 15bb。',
      ],
      chart:chart('BTN 直接推的比例，依 SB／BB 碼量分組',[
        ['10／15bb',pct(btnShortBlinds,jam)],['26／17bb',pct(btnDeepSB,jam)],
      ]),
    },
    {
      title:'推得少了，哪些牌改成開 2bb？',
      paragraphs:[
        '把這兩桌的直接推和開池加在一起。第二桌雖然少推了很多，整體開池反而從約 37% 增到 41%。要看懂這件事，可以從幾手口袋對開始。',
        '第一桌 66 全部直接推，到了第二桌全部開到 2bb。回頭看第一桌的大盲，面對開池，87s 會補 1bb 看翻牌，面對全下就會棄牌。假設兩家一路攤牌，87s 對 66 估計能分到約 49% 的底池。讓這兩張高牌棄牌，對 66 很有價值。問題是，值得為了這件事冒多大的風險？',
        '把同一桌的兩個選項相減。第一桌推比開池只多賺約 0.03bb。到了第二桌，推反而少賺約 0.12bb。兩盲的回應範圍也會變，這個差距包含了後面整條行動線的影響。',
        '再把兩桌的推牌攤開。66、77 移去開池以後，22 到 44 還留在原地。兩張高牌也有類似的分工。第二桌的 AJo 都開池，ATo 幾乎都開池，KJo 卻照推。推得少了，裡面有些牌反而比原來弱。',
      ],
      chart:chart('BTN 直接推的 EV 減去開池的 EV',[
        ['44 · 第一桌',gap(btnShortBlinds,'44','R15','R2')],
        ['44 · 第二桌',gap(btnDeepSB,'44','RAI','R2')],
        ['66 · 第一桌',gap(btnShortBlinds,'66','R15','R2')],
        ['66 · 第二桌',gap(btnDeepSB,'66','RAI','R2')],
      ],'bb'),
    },
    {
      title:'口袋對換到哪裡，才開始想讓大盲跟？',
      paragraphs:[
        '44 在兩桌都推。像第一桌的 BB 拿 65o，碰到開池就跟。翻牌配到一張 5 或 6，都可能反超 44。換成 66，對手只中一張 5 還落後，來一張 6 甚至幫你做出三條。',
        '固定第一桌，從 77 開始把口袋對往上換。這次想知道讓大盲便宜看翻牌有多少好處，所以改用開池的 EV 減掉推的 EV。哪一手開始願意留人？',
        '再拿 BB 的 87s 來想。遇到你的 77，大盲只要配到一張 8 就有機會反超。面對 99，翻到一對 8 都還落後，卻可能願意再跟一街。換成 AA，連翻牌出 K 或 Q 也不用擔心對方光靠一對就贏你。',
        '換到 BB 驗算。兩桌都是小盲棄牌，QJo 跟注全下原本比棄牌多賺 0.28bb，換桌後幾乎和棄牌打平。JTs 兩桌都跟注全下，跟注全下的價值卻從 0.28bb 增到 0.78bb。第二桌少碰到會壓住 JT 踢腳的 AJo、ATo，也少了兩張都比 QJ 小的 98s、87s。把移走的牌列出來，再問自己少打的是好對局還是壞對局，才知道要往哪裡找分界。',
      ],
      chart:{
        label:'第一桌，BTN 開 2bb 比推 15bb 多賺多少？',unit:'bb',after:1,
        rows:['77','88','99','TT','AA'].map(h=>[h,gap(btnShortBlinds,h,'R2','R15')]),
        insight:'88 的兩種尺寸只差不到 0.001bb，取到小數第二位就顯示為零。從 99 往上看，開池的好處逐漸明顯。復盤時，比起 88 混幾成，更值得檢查 AA 有沒有推得太快。'
      },
    },
  ],
  rule:'輪到你開池，先分別算跟每一家能打多大。再挑一手願意便宜看翻牌、卻不跟注全下的牌，想想你希望它留下還是棄牌。',
  transfer:'第一桌改成前面棄牌到 CO。你有 40bb，身後是 BTN 20bb、SB 10bb、BB 15bb。全下有效籌碼要加到多少？',
  resolution:'加到 20bb，身後三家都只能跟注全下或棄牌。如果 BTN 棄牌，對兩盲最多仍只打到 15bb。CO 雖然有 40bb，這個解裡 22 還是直接推到 20bb。',
};

const shortRfi = {
  topic:'chip_short_rfi', id:'core-chip-short-rfi',
  title:'短碼開池，兩盲付的價格不一樣',
  aim:'面對一長一短的兩盲，分清哪些牌能推，哪些適合小額開池，哪些該棄牌',
  tags:[...tags,'短碼 RFI','BTN','SB','BB','12bb'],
  focus:'A5s', nodeIds:['as20-BTN','as20-SB-jam','as20-BB-jam','as20-SB-open','as20-BB-open','as20-CO','as20-HJ'],
  intro:'8 人桌平均 20bb。棄牌到你坐的 BTN，你只有 12bb。小盲有 14bb，大盲剩 4bb。同樣是推，兩盲跟注時你要冒的風險差了整整 8bb。',
  question:'大盲常跟注全下，對 BTN 有多大威脅？',
  feedback:'先假設小盲棄牌。BB 只能跟到 4bb，你多放的 8bb 會退回。兩家各出 4bb，加上小盲 0.5bb 和前注 1bb，爭的是 9.5bb。對手常跟注全下，和被跟注會輸很多，是兩件事。',
  sections:[
    {
      title:'兩盲都很短，卻有一家能讓你出局',
      potStudy:{id:'as20-BTN',calls:['BB']},
      paragraphs:[
        '從 HJ 開始看。HJ 有 24bb，後面最深的是 CO 的 16bb。換到 CO，後面最深的是 SB 的 14bb。再棄牌到 BTN，輪到你自己成為跟小盲交手時比較短的那一家。',
        '所以圖上的 CO 雖然有 16bb，直接推其實只要加到 14bb。假設只有 BTN 跟注，兩個盲位都棄牌，CO 輸了還有 4bb。看到別人推了多少，還得看最後是誰跟注全下。',
        '現在回到 BTN。假設兩盲都跟，三人各出 4bb，加上前注，大盲最多能贏 13bb。你跟小盲各多放的 8bb 另算。就算 BB 的牌最大，只要你贏過 SB，光是邊池的 16bb 就比你開局時的 12bb 還多。',
      ],
      chart:chart('前面都蓋牌，直接推占全部手牌的比例',[
        ['HJ 24bb',pct('as20-HJ',jam)],['CO 16bb',pct('as20-CO',jam)],['BTN 12bb',pct('as20-BTN',jam)],
      ]),
    },
    {
      title:'大盲跟注全下的範圍越寬，BTN 就一定越不想推嗎？',
      paragraphs:[
        'BTN 推 12bb，先輪到 SB。小盲要再補 11.5bb 才能跟，身後的 BB 還沒行動。現在假設小盲棄牌，換大盲決定。',
        'BB 只有 4bb，BTN 多推出去的 8bb 沒人能跟注全下，得退回去。兩家各出 4bb，再加上小盲的 0.5bb 和 1bb 前注，最後能爭 9.5bb。BB 已放了 1bb，只要再補 3bb，打平需要約 32% 的權益。',
        '假設 BTN 拿 A5s。BB 願意拿 K5o、ATo 跟注全下。前者中一對 5 會輸給你的 A 踢腳，後者跟你一起中 A 卻是你輸。換到 SB，這兩手只有 ATo 會跟注全下。',
        '對 BTN 來說，單獨被 BB 跟注全下，輸了還有 8bb。被 SB 跟注全下，輸了就出局。想評估這一推，除了被跟注的機會，還要看每家願意拿哪些牌跟注全下、各自的跟注全下頻率，以及兩家一起跟注全下會怎樣。',
        '分別讓兩個盲位拿 22，比較輪到各自跟注時的情況。SB 跟注全下比棄牌少賺約 0.06bb，換成 BB 反而多 1.41bb。SB 只要從 22 升到 33，跟注就已經多賺將近半個盲。這裡最難決定的是小盲拿最小的口袋對，不是只剩 4bb 的大盲。',
      ],
      chart:{
        label:'BTN 推 12bb，輪到各盲位時的跟注全下率',unit:'%',colors:'call',after:1,
        rows:[['SB 跟注全下',pct('as20-SB-jam',a=>a.code==='C')],['SB 棄牌，BB 跟注全下',pct('as20-BB-jam',a=>a.code==='C')]],
        insight:'SB 拿 22 會棄牌，BB 連 96o 都會跟注全下。第二列只看 SB 已經棄牌的情況。不能把這兩列相加，當成 BTN 推出去被跟的機率。'
      },
    },
    {
      title:'從直接推的範圍往外找，先碰到哪些牌？',
      paragraphs:[
        'A5s 全部直接推。改成 K5o，直接推已經虧損，但開 2bb 還能勉強打平。開池只要先放兩個盲，保留遇到 SB 反推就放棄的選擇。這裡 SB 的 66、ATo、A5s 碰到開池都會推回來。',
        '再看同花連張。98s 開池還有一點利潤，直接推卻比棄牌差。退到 87s，連開池都虧。大盲面對 2bb 開池只棄牌約 5%，就算能靠位置在翻後多拿一點價值，對手跟到 2bb 也只剩 2bb，能多贏的有限。',
        '那 BTN 自己的口袋對可以從 22 一路推到 66 嗎？當中偏偏有一手 44 幾乎都開池，左右兩邊的 33 和 55 反而常推。把 44 的兩個 EV 並排看，差不到 0.002bb。很難靠這麼小的差距歸納出 4 有什麼特殊的阻擋效應。相較之下，拿 K5o 直接推，跟開到 2bb 比起來，一次就少賺約 0.17bb。',
      ],
      chart:chart('BTN 直接推 12bb，相對於蓋牌的 EV',[
        ['A5s',gap('as20-BTN','A5s','RAI','F')],['K5o',gap('as20-BTN','K5o','RAI','F')],
        ['98s',gap('as20-BTN','98s','RAI','F')],['87s',gap('as20-BTN','87s','RAI','F')],
      ],'bb'),
    },
  ],
  rule:'身後有極短碼時，先分清誰的跟注全下範圍寬、誰能跟你打大池。直接推會虧的牌，再回頭查開池能不能保留價值。',
  transfer:'如果 SB 也跟注 12bb 全下，BB 還是只有 4bb。現在 BB 補完 3bb 能爭的底池有多大？',
  resolution:'三家各出 4bb，加上 1bb 前注，BB 能爭的是 13bb 的主池。BTN 和 SB 多放的 8bb 各自留在另一個底池，叫做邊池。BB 拿不到這 16bb，而且得同時贏過兩家才有辦法獨得主池。',
};

function pairsAgainstEights(){
  const groups=opposition(nodes['as30-SB'],'88');
  const share=(code,ranks)=>{
    const g=groups.find(a=>a.code===code);
    const pairs=g.kept.filter(h=>h.name.length===2&&ranks.includes(h.name[0]));
    return +(100*pairs.reduce((sum,h)=>sum+h.w,0)/g.weight).toFixed(1);
  };
  return [
    ['6.5bb · 99 以上',share('R6.5','9TJQKA')],['推 · 99 以上',share('R34','9TJQKA')],
    ['6.5bb · 77 以下',share('R6.5','234567')],['推 · 77 以下',share('R34','234567')],
  ];
}

const facingOpen = {
  topic:'chip_open', id:'core-chip-open',
  title:'面對同一個開池，先看身後誰能再加注',
  aim:'把開池方和後面玩家分開看，比較平跟、非全下 3bet 和直接推',
  tags:[...tags,'Facing Open','CO','BTN','SB','3bet','24bb'],
  focus:'A5s', nodeIds:['as30-BTN','as30-SB','s17657-CO','cold-8011-CO-back','cold-8011-CO-jam-back'],
  focusByNode:{'cold-8011-CO-back':'88','cold-8011-CO-jam-back':'88'},
  intro:'CO 有 24bb，開到 2bb。BTN 有 32bb，SB 有 36bb，BB 有 34bb。你在 BTN 拿到 A5s。再換個位置，假設 BTN 棄牌，你在 SB 拿到 A5s。兩次對 CO 都是有效 24bb，會用一樣的方式防守嗎？',
  question:'CO 只有 24bb，為什麼 SB 可以推到 34bb？',
  feedback:'假設只加到 24bb，後面的 BB 還能推到 34bb。這桌小盲能選的加注尺寸是 6.5bb 和 34bb。直接推到 34bb，BB 就只能跟注全下或棄牌。要是 BB 棄牌、只有 CO 跟注，SB 多放的 10bb 會退回。',
  sections:[
    {
      title:'BTN 和 SB 各自用什麼代價換一張翻牌？',
      paragraphs:[
        'BTN 要放 2bb，後面還有兩家能再加注。如果沒人加，翻後 BTN 最後行動。拿 A5s 翻到一張 A，看到 CO 過牌，還能考慮 check back，把底池留小一點。',
        'SB 只要補 1.5bb，身後也只剩一家。不過一旦平跟，BB 可以再補 1bb 就看翻牌。翻後 SB 最先行動，拿到小踢腳的頂對，決定要不要下注時，還不知道後面兩家有什麼打算。',
        '再從 BB 看一次。CO 開到 2bb，連同兩盲和前注，底池有 4.5bb。SB 補完變成 6bb。這時 BB 只要拿 1bb 就能爭 7bb，手上兩張小同花牌也有理由跟進來。',
        '如果平跟是為了便宜看牌，AA 怎麼辦？BTN 的 AA 有 87.5% 平跟，SB 的 AA 卻只有 7.7%。BTN 跟完，SB 和 BB 都還可以拿一手不想多人看翻牌的牌擠壓。只要有盲位再加注，CO 就得先回應，BTN 可以看完再決定要不要打光。',
      ],
      chart:chart('面對 CO 開到 2bb，兩個位置的平跟與全下',[
        ['BTN 平跟',pct('as30-BTN',a=>a.code==='C')],['SB 平跟',pct('as30-SB',a=>a.code==='C')],
        ['BTN 推',pct('as30-BTN',jam)],['SB 推',pct('as30-SB',jam)],
      ]),
    },
    {
      title:'A5s 的打法翻過來，代價有多大？',
      paragraphs:[
        'A5s 在 BTN 幾乎都跟，換到 SB 幾乎都推。兩邊拿著一張 A，都能把 CO 的 AA 從六組減到三組。要解釋打法的差別，還得比較放棄平跟會少賺多少、直接推又能阻止誰繼續。',
        '把直接推的 EV 減掉平跟的 EV。A5s 在兩個位置都只差一點點。換成 AQo，差距就明顯了。SB 平跟會留 BB 便宜入池，AQo 對上 CO 範圍裡的 AJ、AT 雖然有踢腳優勢，卻未必能讓這兩手牌都在翻後跟注。主動加注也有機會直接拿走底池。',
      ],
      chart:chart('同一位置，直接推比平跟多賺多少',[
        ['BTN · A5s',gap('as30-BTN','A5s','RAI','C')],
        ['SB · A5s',gap('as30-SB','A5s','R34','C')],
        ['BTN · AQo',gap('as30-BTN','AQo','RAI','C')],
        ['SB · AQo',gap('as30-SB','AQo','R34','C')],
      ],'bb'),
    },
    {
      title:'留下非全下 3bet，哪些牌用得上？',
      paragraphs:[
        '剛才的 AQo 推比跟多賺約 0.72bb。這能回答要不要主動加注，卻還沒回答一定要加到 34bb 嗎？把第三個選項放回來，假設只加到 6.5bb，哪些牌會更喜歡這個尺寸？',
        'SB 拿 QQ 全部加到 6.5bb。假設 BB 棄牌，CO 還有機會跟進來，或者自己推回 24bb。留著後手，QQ 就有機會向 CO 願意繼續的較弱手牌拿價值。',
        '再看 KJo。雖然加到 6.5bb 比推好，跟注的 EV 卻幾乎和加到 6.5bb 相同。KJo 可以擋掉 KK、JJ，但假設對手拿 AK、KQ、AJ 跟注全下，常常兩家一起中對，自己卻輸踢腳。這桌 KJo 以平跟為主，偶爾用非全下 3bet，完全不推。',
        '再看 99，SB 每次推，改成平跟比推少賺約 0.36bb，加到 6.5bb 只少約 0.05bb。先看出主動加注比平跟好，再考慮加到多少。TT 有些推、有些加到 6.5bb，JJ 則全部加到 6.5bb。小尺寸裡同時看得到 JJ 以上和一部分 KJo，中間卻有整手 99 跳過去推。現在換你坐 CO 拿 88，看到哪個尺寸比較容易撞到大對子？',
      ],
      chart:{
        label:'CO 開池，SB 加到 6.5bb 比推到 34bb 多賺多少？',unit:'bb',
        rows:['KJo','QQ','AQo'].map(h=>[h,gap('as30-SB',h,'R6.5','R34')]),
        insight:'AQo 改用非全下 3bet，跟直接推只差約 0.1bb，比改平跟少損失很多。QQ 則是反過來，只要讓對手還有再加注的空間，就比自己先推更賺。'
      },
    },
    {
      title:'拿 88，看到 6.5bb 反而更常遇到大對子',
      paragraphs:[
        '先固定手上的兩張 8。小盲的 88 從六組剩一組，A8s 從四組剩兩組。把每手剩下的組合乘上它選這個尺寸的頻率，加起來，約有 100 組加到 6.5bb，推約有 101 組。兩邊總數很接近。',
        '只看比 88 大的口袋對。加到 6.5bb 的有 JJ、QQ、幾乎全部的 KK 和大部分的 AA，再加上一部分 TT，合計約 26 組。換成直接推，只剩六組 99 和不到四組 TT。再往下看，77 和 66 又幾乎都跑到全下那邊去了。',
        '假設 BB 棄牌。遇到 6.5bb，CO 的 88 約 92% 平跟，花 4.5bb 看翻牌。遇到 34bb，先退回小盲多出的 10bb。CO 補 22bb 爭 50bb，只需要 44% 權益。小對子多、大對子少，這手全部跟，跟注比棄牌多賺約 5.11bb。',
        '這張圖只扣掉手上的兩張 8，方便比較兩種尺寸的組成，沒有再按其他人的棄牌調整。跟注的 EV 則直接看大盲棄牌後，輪到 CO 決定的解。',
      ],
      chart:lazyChart('CO 拿 88，99 到 AA 和 22 到 77 各占小盲這個尺寸的幾成？',
        pairsAgainstEights,'每一列都除以該尺寸的全部組合。看到 6.5bb，約四手就有一手是更大的口袋對。看到全下，約十手才有一手。',['raise','jam','raise','jam'],'%',2),
    },
  ],
  rule:'面對開池，先看平跟能換到什麼位置和價格，再看非全下 3bet 能留住哪些較差的牌。評估直接推時，連還沒行動的人也要算進去。',
  transfer:'SB 拿 99，原本打算直接推。改成平跟或加到 6.5bb，哪個改動損失比較大？',
  resolution:'平跟少賺約 0.36bb，改成加到 6.5bb 只少約 0.05bb。這手牌的重點是先看出主動加注的價值，接著才是選哪個尺寸。',
};

const defense = {
  topic:'chip_bb', id:'core-chip-bb',
  title:'大盲防守，先拆開開池和全下的範圍',
  aim:'從對方保留在哪個尺寸的牌，判斷大盲該跟、推還是蓋',
  tags:[...tags,'BB 防守','UTG','BTN','15bb'],
  focus:'96o', replayFrom:'s17636-BB-UTG', nodeIds:['s17636-BB-BTN','s17636-BB-UTG',btnShortBlinds,'s17636-UTG','s17636-BB-BTN-jam','s17636-BTN-BB3-jam'],
  intro:'回到 BTN 有 20bb、SB 有 10bb 的那一桌。這次你坐 BB，只有 15bb。先假設 UTG 45bb 開到 2bb，其他人都棄牌。再換成 BTN 開到 2bb，SB 棄牌。兩次都只要補 1bb。',
  question:'對 BTN 的開池，BB 反而蓋得更多',
  feedback:'面對 UTG，BB 約四手蓋一手。換成 BTN，卻接近三手就蓋一手。要解釋這個差別，先把開池方拿去直接推的牌移開，再看留下的是哪些。',
  sections:[
    {
      title:'對方開得很寬，看到的卻只有其中一段',
      paragraphs:[
        'UTG 的開池幾乎都用 2bb。BTN 進攻的頻率雖然高得多，但約四分之一的手牌會直接推。你實際看到 BTN 放進 2bb 時，就要從他的入池範圍扣掉 open jam 的組合。',
        '例如 BTN 的 22 到 77 全部直接推，99 到 AA 卻全部留在開池。88 兩種尺寸都用，只能扣掉拿去推的那一部分。',
        '先不考慮 BB 手上的牌。99 到 AA 一共六種口袋對，各有六組。兩個位置的開池都保留了約 36 組，除以各自用 2bb 開池的組合數，這些大對子就占了 UTG 開池的 16.6%、BTN 開池的 21.3%。',
      ],
      chart:chart('拿到任意手牌時，開到 2bb 的比例',[
        ['UTG 45bb',pct('s17636-UTG',minraise)],['BTN 20bb',pct(btnShortBlinds,minraise)],
      ]),
    },
    {
      title:'把 96o 放進這兩個範圍試一次',
      paragraphs:[
        '假設翻牌是 9、5、2 彩虹面。面對 UTG 的 66、77 或沒中的 ATo，96o 的頂對都還領先。BTN 卻已經把這三手牌全拿去推。留下來的開池裡，Q9o 會用更好的踢腳贏你，TT 以上的大對也沒走。',
        '這只是其中一張翻牌。把所有後續行動都算進去，96o 對 UTG 補這個盲有賺，對 BTN 就虧了。兩次都是補 1bb 去爭 5.5bb，單看底池賠率分不出來。',
        '同樣面對 BTN 開到 2bb，把 96o 換成 65o，大盲跟注卻比棄牌多賺約 0.065bb。同樣一張 6，翻牌發 8、7、2，65 和 96 都聽雙頭順。換成 4、3、Q，65 仍有 2 或 7 可以做順子，96 連一張能馬上成順的牌都沒有。少了一張高牌，換來的是更多種翻牌能繼續打。這兩個例子能解釋差別的一部分，最後還是要比較整手牌的 EV。',
        '換成 BTN 直接推到 15bb、SB 棄牌，大盲要補 14bb 爭 31.5bb，打平約需 44.4% 勝率。BTN 原先沒放在 2bb 裡的 66 和 77，這次都要算回來。96o 遇到全下就棄牌。',
      ],
      chart:chart('BB 拿 96o，跟注比棄牌多賺多少？',[
        ['對 UTG',gap('s17636-BB-UTG','96o','C','F')],
        ['對 BTN',gap('s17636-BB-BTN','96o','C','F')],
      ],'bb'),
    },
    {
      title:'大盲為什麼棄牌和推的頻率一起提高？',
      paragraphs:[
        '對 BTN，大盲連 96o 都要棄牌。那剩下的牌也要少加注嗎？固定都是有人開 2bb、其他人都棄牌，先把大盲的棄牌和直接推分開來看。',
        '拿 ATo 看差別。面對 UTG，大盲以跟為主，跟和推的 EV 幾乎打平。面對 BTN 卻全部推，推比跟多賺約 0.25bb。想知道 ATo 為什麼不怕打光，可以先找對手那些踢腳更大的 A。',
        'BTN 拿 AJo、AQo 直接全下，AA 卻留在最小加注的範圍裡。手上一張 A 又能把對方的 AA 從六組減到三組。要評估這個阻擋效應，得先確定哪些 Ax 還走得到這裡。',
        '讓 BTN 回應一次就看得更清楚。BB 推到 15bb，BTN 拿 Q9o、K8o 都會棄牌，QJs 卻能跟注全下。三手都有兩張活牌可以反超 ATo，前兩手直接放棄這個機會，最後一手還願意用落後的高牌跟你打光。想判斷推能不能多賺，可以同時找出這兩種對手。',
      ],
      chart:{
        label:'開池方換到 BTN，大盲哪些行動變多？',unit:'%',colors:['fold','fold','jam','jam'],
        rows:[['對 UTG 蓋',pct('s17636-BB-UTG',a=>a.code==='F')],['對 BTN 蓋',pct('s17636-BB-BTN',a=>a.code==='F')],
          ['對 UTG 推',pct('s17636-BB-UTG',jam)],['對 BTN 推',pct('s17636-BB-BTN',jam)]],
        insight:'對 BTN，棄牌率提高約 7%，直接推的頻率也翻了一倍。兩邊都能增加，因為平跟從約 68% 降到 49%。把每一手都往保守的方向調，會漏掉原本值得推的牌。'
      },
    },
  ],
  rule:'大盲遇到開池，先從對方的開池範圍扣掉直接推的牌。再分別找出哪些牌不值得 limp、哪些牌有理由主動打光。',
  transfer:'如果 BTN 直接推到 15bb，SB 蓋。你在 BB 拿 96o 要補多少？打平需要多少勝率？',
  resolution:'面對推要再補 14bb，最後底池 31.5bb，得有約 44.4% 的攤牌權益才打平。這次要拿 96o 去對照 BTN 直接推的整段範圍，剛才從開池扣掉的 66、77 都要算進來。這裡 96o 會蓋。',
};

// Both branches end preflop. Call EV is measured relative to the fold at this node.
function callEquity(id, hand, call) {
  const n = nodes[id];
  const pot = n.pot + call;
  const ev = n.hands[hand].ev[n.actions.findIndex(a => a.code === 'C')];
  const percent = value => +(100 * value / pot).toFixed(1);
  return [[call+2+'bb · 打平',percent(call)],[call+2+'bb · '+hand,percent(call+ev)]];
}

const reraised = {
  topic:'chip_threebet', id:'core-chip-threebet',
  title:'面對 3bet，跟完還有多少後手？',
  aim:'分清跟注全下的勝率門檻，和有後手時平跟、再加注的價值',
  tags:[...tags,'Facing 3bet','BTN','BB','15bb','32bb'],
  focus:'A5s', replayFrom:'s17636-BTN-BB3-jam', nodeIds:['s17657-BTN-BB3-jam','s17636-BTN-BB3-jam','s17657-BTN-BB3','s17636-BTN-BB3','s17657-BB-BTN','s17636-BB-BTN',btnShortBlinds,'s17657-BTN'],
  intro:'現在換你坐 BTN，拿 A5s 開到 2bb。SB 棄牌，BB 推回來。一桌你有 20bb，BB 推 15bb。另一桌你有 32bb，BB 有 34bb，推到 32bb 就能讓你打光。',
  question:'要跟注全下，先算自己還要補多少',
  feedback:'第一桌，BTN 原本有 20bb，已經開到 2bb，現在只要再補 13bb。手上剩下的 5bb 不參與這個底池。換到第二桌，BTN 則得把後手全部放進去。',
  sections:[
    {
      title:'把可以跟注全下的價格和實際勝率畫在一起',
      paragraphs:[
        '15bb 那桌，底池現在有 18.5bb，補完 13bb 變成 31.5bb。打平需要 13 ÷ 31.5，約 41%。換到 32bb 那桌，要補 30bb 爭 65.5bb，門檻提高到約 46%。',
        '兩家接下來都不用再下注，所以跟注相對於棄牌的 EV，等於攤牌權益乘上最終底池，再減去這次跟注的成本。反過來算，將跟注 EV 加回成本，除以最終底池，就能看出這手牌對全下範圍約有多少權益。',
        '15bb 那桌，BTN 拿 A5s 原本就有將近七成直接推，只有約 31% 開到 2bb。這一小部分遇到大盲推，跟注全下比棄牌多賺約 0.97bb。把 0.97 加回 13，再除以 31.5，結果約 44%。換到 32bb 那桌，要求的勝率提高，A5s 能拿到的權益卻下降了。',
      ],
      chart:chart('跟注全下的打平門檻與 A5s 的推算權益',[
        ...callEquity('s17636-BTN-BB3-jam','A5s',13),
        ...callEquity('s17657-BTN-BB3-jam','A5s',30),
      ]),
    },
    {
      title:'有一張 A，為什麼還不如 JTs？',
      paragraphs:[
        '兩桌的 BB 拿 AJo、ATo 都常推。A5s 對上這些牌，雙方都中 A，踢腳還是落後的。手上的 A 確實可以擋到部分大 A，但對手已經全下，沒有讓他棄牌的機會。這時候要算的是扣掉衝突的組合以後，剩下的對局能贏多少。',
        '到了 32bb，BB 拿 22 幾乎全部直接推，拿 66 也多半推。對上 66，JTs 的兩張底牌都比 6 大，A5s 只有一張。把整個全下範圍都算進去，JTs 還能勉強跟注全下，A5s 跟注卻會少掉兩個多大盲。',
        '換成下一手同花連張呢？T9s 跟注全下就比棄牌少賺約 0.43bb。去看 BB 的 99，有七成多走直接推，TT 卻都加到 8bb。對上 99，JTs 還有兩張高牌，T9s 只剩一張。手上的 9 同時讓對方的 99 從六組變三組，這一好一壞都要算進去。',
      ],
      chart:chart('有效 32bb，跟注全下相對於蓋牌的 EV',[
        ['A5s',gap('s17657-BTN-BB3-jam','A5s','C','F')],
        ['JTs',gap('s17657-BTN-BB3-jam','JTs','C','F')],
      ],'bb'),
    },
    {
      title:'如果 BB 只加到 8bb 呢？',
      paragraphs:[
        '還是有效 32bb。BTN 補 6bb，翻牌底池 17.5bb，兩家還能再打 24bb。這時候 A5s 可以跟。除了有位置，翻牌拿到同花聽牌時，有機會靠後續的下注讓更好的牌棄牌。一旦跟注全下，就沒有機會再靠下注讓對手棄牌。',
        '那拿 A5s 擋掉一些 AA、AK，直接推回去當詐唬呢？跟注和全下都比棄牌多賺 1bb 以上。要決定怎麼打，還得直接比較全下和平跟的收益。',
        '兩手都有一張 A，AKo 多擋了 KK，遇到 AQ 跟注時還能靠更好的踢腳領先。要用阻擋牌打 4bet，除了看能打掉哪些牌，也得把放棄平跟的代價算進去。',
        '再拿剛才棄牌的 T9s 試一次。這次面對 8bb，平跟比棄牌多賺 0.62bb。BB 連 TT、JJ 都放在這條線上，T9s 一樣跟得下來。T9s 能跟，關鍵在價格和位置。這次付 6bb 就能看翻牌，還能等看到公共牌再決定後面 24bb 要不要放。',
        '換回有效 15bb。BB 加到 5bb，連 QQ 也都用這個尺寸。BTN 拿 A5s 只需再補 3bb，有位置看翻牌，直接推反而比平跟少賺約 0.10bb。能跟 BB 直接全下，不代表面對 5bb 也該自己推。'
      ],
      chart:{
        label:'BB 加到 8bb，BTN 推 32bb 比平跟多賺多少？',unit:'bb',after:1,
        rows:['A5s','AKo'].map(h=>[h,gap('s17657-BTN-BB3',h,'RAI','C')]),
        insight:'A5s 推了能賺，卻比跟少賺 0.15bb。AKo 才是值得放棄平跟、把對手逼到只能跟注全下或棄牌的那一手。'
      },
    },
  ],
  rule:'遇到 3bet，先算跟完還有多少有效後手。跟注全下要比價格和權益，跟完還有籌碼，就得把位置、後續下注和主動 4bet 的價值一起比較。',
  transfer:'同樣是 A5s，15bb 那桌 BB 只加到 5bb。既然對方直接推都能跟注全下，這次是不是應該自己推回去？',
  resolution:'這次只要補 3bb 就能有位置看翻牌。BB 加到 5bb 的範圍也跟直接推不一樣，像 QQ 全部加到 5bb。這次 A5s 選擇平跟，直接推反而比跟少賺約 0.10bb。',
};

const squeeze = {
  topic:'chip_squeeze', id:'core-chip-squeeze',
  title:'開池後有人跟，兩盲怎麼選擇擠壓的牌？',
  aim:'算清主池與邊池，再從開池方的回應判斷擠壓尺寸',
  tags:[...tags,'Squeeze','CO','BTN','SB','BB','24bb'],
  focus:'77', nodeIds:['as30-SB-sq','as30-BB-sq','as30-CO-sq','as30-BTN','as30-SB','s17657-CO'],
  intro:'CO 有 24bb，開到 2bb，這次 BTN 有 32bb，選擇平跟。你在 SB 有 36bb，後面的 BB 有 34bb。底池多了 2bb，想直接拿下這個底池也得多過一家。',
  question:'小盲推到 34bb，若大盲棄牌、CO 和 BTN 都跟，最後幾個大盲要跟誰爭？',
  feedback:'CO 最多只能跟到 24bb。小盲與 BTN 各多放的 8bb 另成邊池，這 16bb 只比他們兩人的牌。小盲推到 34bb，但再也沒人能跟過 32bb，所以最後 2bb 退回小盲。',
  sections:[
    {
      title:'小盲有 36bb，為什麼最後只要出 32bb？',
      potStudy:{id:'as30-SB-sq',calls:['CO','BTN']},
      paragraphs:[
        '先看剩下的三家，誰有最多籌碼可以跟注？大盲有 34bb，所以小盲推到 34bb 就夠了，手上還有 2bb。大盲如果棄牌，剩下最深的對手就換成有 32bb 的 BTN，桌上又有 2bb 要退給小盲。',
        '讓 CO 和 BTN 都跟。三家先各拿出 24bb，算上大盲棄牌的 1bb 和 1bb 前注，主池是 74bb。再看多出來的 16bb，只有你跟 BTN 能拿。假設 CO 拿 AA、BTN 拿 66，你拿 77，五張公共牌發完，三手都還是一對。主池歸 CO，你拿邊池，加上手上留下的 4bb，下一手還有 20bb。',
        '現在只改一件事，讓大盲也跟。四家各出 24bb，加上前注，主池變成 97bb。CO 的籌碼用完了，剩下三家各出 8bb，第一個邊池是 24bb。接著 BTN 也到頂了，兩盲各出的最後 2bb 另成一池。這 4bb 只看兩個盲位誰贏，前面兩家都拿 AA 也碰不到。'
      ]
    },
    {
      title:'多出這 2bb，小盲就更想擠壓嗎？',
      paragraphs:[
        '有人開池又有人跟，後面的人再加注，叫擠壓（squeeze）。想直接拿走這個 6.5bb 的底池，除了 BB 和 CO，還得讓已經跟過一次的 BTN 蓋牌。',
        '先回頭看 BTN 的平跟範圍。面對 CO 開池，BTN 拿 87s、98s 都平跟，但拿 AA 也有將近九成先跟。如果把 BTN 的平跟範圍都當成遇到再加注就會放棄的牌，很容易高估擠壓能直接拿下底池的機會。',
        '兩次直接推都要到 34bb。非全下的加注尺寸則從 6.5bb 提高到 8bb。除了多一道關卡，想用小尺寸買到對手的棄牌，也得多花 1.5bb。',
      ],
      chart:{
        label:'CO 開到 2bb，SB 非全下 3bet 和直接推的比例',unit:'%',after:1,
        colors:['raise','raise','jam','jam'],
        rows:[['BTN 蓋 · 小',pct('as30-SB',a=>a.code==='R6.5')],['BTN 跟 · 小',pct('as30-SB-sq',a=>a.code==='R8')],
          ['BTN 蓋 · 推',pct('as30-SB',jam)],['BTN 跟 · 推',pct('as30-SB-sq',jam)]],
        insight:'BTN 跟進來，小盲的兩種加注都變少了。增加的是底池裡的籌碼，同時也多了一家可能拿強牌跟到底。'
      },
    },
    {
      title:'同一桌拿 55、77、AA，三種尺寸都用得上',
      paragraphs:[
        '這次 SB 拿 55 全部平跟。補 1.5bb，假如 BB 只平跟或棄牌，還有機會用小對子翻到三條，從兩家的大對或頂對拿價值。直接推的話，CO 就算蓋牌，仍可能對上籌碼更深、剛才只跟注的 BTN。',
        '換成 77，直接推比平跟多約半個大盲。拿 77 多了壓住 55、66 的機會，也有理由希望兩家都棄掉能反超的高牌。至於 AA，推同樣比跟好，可是還有第三個選項。',
        '55 和 77 中間的 66 最有意思。坐 SB，平跟、加到 8bb 和推，三個 EV 連 0.004bb 都差不到。換成 SB 棄牌，你坐 BB 拿 66，還有 66.2% 會加到 8.5bb，卻完全不直接推。平跟只要補一個盲就能保證看到翻牌，現在放棄平跟去推，會少賺約 0.085bb。',
      ],
      chart:chart('小盲直接推，跟平跟相比的 EV 差',[
        ['55',gap('as30-SB-sq','55','R34','C')],
        ['77',gap('as30-SB-sq','77','R34','C')],
        ['AA',gap('as30-SB-sq','AA','R34','C')],
      ],'bb'),
    },
    {
      title:'坐回 CO，就知道 AA 為什麼只加到 8bb',
      paragraphs:[
        'SB 加到 8bb，BB 蓋。CO 拿 77 幾乎全部推回 24bb，AQo 也會推。SB 拿 AA 很樂意看到這種反應。算進所有後續分支，AA 加到 8bb 比直接推還多賺約 0.81bb。',
        '換到 CO 拿 55，只要再補 6bb，為什麼這裡卻得蓋牌？就算順利看到翻牌，跟 SB 能再打的只剩 16bb。而且 BTN 還在後面，現在補的 6bb 連看翻牌都不保證。和剛才 SB 的 55 相比，想中三條的機率差不多，付的價格和能多贏的籌碼卻差很多。',
        '這也解釋了為什麼 66 不能只貼一張「可以打光」的標籤。坐 CO 被擠壓，跟和再推只差約 0.005bb。坐 BB 自己發動擠壓，卻有更便宜的選擇。記這一手的時候，連同誰出價、誰還沒回應一起記。',
      ],
      chart:chart('小盲加到 8bb，CO 跟注相對於蓋牌的 EV',[
        ['55',gap('as30-CO-sq','55','C','F')],
        ['66',gap('as30-CO-sq','66','C','F')],
        ['77',gap('as30-CO-sq','77','C','F')],
      ],'bb'),
    },
  ],
  rule:'擠壓前，分別算開池方和跟注方能跟到多少。比較平跟、非全下 squeeze 和直接推時，記得把跟注範圍裡慢打的大牌放回去。',
  transfer:'CO 開、BTN 跟，這次 SB 棄牌，換 BB 34bb 決定。要推到多少？如果拿 55，便宜看翻牌的條件有什麼不同？',
  resolution:'只剩 BTN 能跟到 32bb，推到這裡就夠了。BB 拿 55 全部平跟，只要補 1bb，而且沒有人能再加注。原本的 SB 拿 55 也平跟，但要補 1.5bb，還得承擔 BB 擠壓的風險。',
};

const blinds = {
  topic:'chip_bvb_preflop', id:'core-chip-bvb-preflop',
  title:'BvB，從小盲 limp 一路看到再加注',
  aim:'依有效籌碼安排 limp 範圍，分清哪些牌要跟、要推或要放棄',
  tags:[...tags,'BvB','SB','BB','Limp','10bb','17bb','34bb'],
  focus:'QQ', nodeIds:['s17636-SB','s17636-BB-limp','as10-limp-iso','as10-limp-jam','s17687-SB','s17657-SB','s17657-BB-limp'],
  intro:'前面六家都棄牌，剩下你和 BB。你在 SB 有 10bb，對方有 15bb。拿到 QQ，想讓 BB 再放錢進來，除了直接加注，還可以怎麼安排？',
  question:'limp 之後只跟一注，QQ 還來得及打光嗎？',
  feedback:'假設 BB 加到 2.5bb，你跟注。翻牌底池含前注共 6bb。你剩 7.5bb，對方雖然還有 12.5bb，最多也只能再跟你打 7.5bb。',
  sections:[
    {
      title:'剩下兩家，終於能用一個數字描述這手牌',
      paragraphs:[
        'BTN 面對兩個盲位，兩家的有效籌碼要分開看。到了盲戰，只剩 SB 和 BB，取兩人中較短的碼量就夠了。下面三桌雖然平均都是 30bb，兩盲的有效籌碼卻從 10bb 到 34bb 都有。',
        '有效 10bb 時，小盲約一半的牌直接推。到了 34bb，直接推已經很少見，五成多的牌會 limp，還有三成會加到 3bb。搶的盲注一樣多，全下被跟卻得冒更大的風險。想入池時，也可以先補盲或小額加注。',
      ],
      chart:chart('輪到小盲，直接推占全部手牌的比例',[
        ['有效 10bb',pct('s17636-SB',jam)],['有效 17bb',pct('s17687-SB',jam)],
        ['有效 34bb',+(nodes['s17657-SB'].actions.find(jam).freq*100).toFixed(2)],
      ]),
    },
    {
      title:'只剩 10bb，limp 以後還能打光嗎？',
      paragraphs:[
        '小盲拿 QQ 約 98% 先 limp。假設 BB 加到 2.5bb，QQ 這時全部跟注。翻牌底池有 6bb，剩下的 7.5bb 一兩次下注就能放完。留住對手用來加注的弱牌，仍然來得及在翻後拿大底池。',
        '把 QQ 換成 99，還有一樣多的籌碼，為什麼現在就想推回去？先想像 BB 拿 KQo 加到 2.5bb。K 和 Q 任何一張配對都可能反超 99。換成 QQ，對手只配到一張 Q，反倒幫你做出三條。',
        '換成 96o，雖然一開始也常 limp，遇到 2.5bb 大多棄牌。如果 BB 直接推，96o 全部棄牌，QQ 和 99 則都跟。從同一個 limp 動作出發，就能走出棄牌、跟注、再推三種後續。',
        '回頭找 BB 有哪些牌會加到 2.5bb。BB 自己拿 96o 就有 54.7% 這樣打，加注跟過牌的 EV 差不到 0.001bb。假設你是 limp 的 SB，QQ 只跟，就能讓這類牌繼續留在底池裡。99 等到翻牌，也可能碰到剛才提過的 KQo，留下對手的代價就不一樣。',
        '小盲拿 A5s 第一次行動，約 31.5% limp，其餘直接推。只有前面這 31.5% 有機會遇到大盲加到 2.5bb。這時 A5s 每次都反推，推比跟注多賺約 0.21bb。'
      ],
      chart:{
        label:'SB limp 遇到 2.5bb，推回 10bb 比跟注多賺多少？',unit:'bb',after:1,
        rows:['99','QQ'].map(h=>[h,gap('as10-limp-iso',h,'RAI','C')]),
        insight:'99 先把籌碼推完比較好，QQ 多等一街卻更賺。只剩 10bb 也可以保留慢打的選項，關鍵是對手留下來以後，會不會常常反超。'
      },
    },
    {
      title:'換到 BB 拿 QQ，面對 limp 一定要加嗎？',
      paragraphs:[
        '先看 BB 的另一個選項。過牌不必再投入籌碼，翻後還有位置。有效 10bb 的 SB 把 AA、KK、QQ 大量留在 limp 裡。BB 拿 QQ 在這組解會過牌，加到 2.5bb 也只少約 0.04bb，直接推卻少了一個大盲以上。',
        '換到有效 34bb，SB 拿 AA、KK、QQ 幾乎都先加到 3bb。BB 看到 limp，對面的大對子少了，翻後要把底池造大還得多花幾次下注。這時 BB 拿 QQ 加到 3.25bb，比過牌多賺兩個大盲以上。這兩桌連可選的加注尺寸也不同，不能把差距全歸給碼量。',
        '另一個容易弄反的地方是 BB 的 K5o。10bb 這桌它直接推，換成同樣有一張 K 的 KQo，卻主要加到 2.5bb。KQo 只配到 K，還能贏不少更差的 Kx。K5o 少了這一層好處，現在讓對手棄牌的好處就更明顯。兩手都擋得到 KK，阻擋效應本身分不出該用哪個尺寸。',
      ],
      chart:chart('BB 拿 QQ，加注後保留籌碼比過牌多賺多少？',[
        ['10bb · 加到 2.5',gap('s17636-BB-limp','QQ','R2.5','X')],
        ['34bb · 加到 3.25',gap('s17657-BB-limp','QQ','R3.25','X')],
      ],'bb'),
    },
  ],
  rule:'小盲先想好 limp 後遇到加注怎麼辦。大盲則從免費看翻牌的價值出發，再決定要不要用加注把底池造大。',
  transfer:'10bb 那桌，SB 拿 A5s 如果選擇 limp，遇到 BB 加到 2.5bb 會全部推。這代表每次拿到 A5s 都應該先 limp 嗎？',
  resolution:'兩個問題的分母不同。拿到 A5s 時，大約三成先 limp，其餘直接推。只有前面這三成，後面才有機會看到 BB 加到 2.5bb。下一章會把同一張非對稱牌桌搬到泡沫期。到時除了能打多大，還要問一件事，輸掉這些籌碼，對兩家的獎金 EV 各有多大影響？',
};

export const stacksCourse = [rfi, shortRfi, facingOpen, defense, reraised, squeeze, blinds];
