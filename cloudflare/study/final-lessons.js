import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {pct} from './frequency.js';

const btn='t17636-BTN',bb='t17636-BB-BTN',vsJam=bb+'-jam',four=btn+'-BB3';
const sb='t17636-SB',blind='t17636-BB-SB';
const chart=(label,rows,unit='%')=>({label,rows,unit});
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
function premiums(pairs){
  const t=pressure.find(t=>t.id==='t17636');
  const index=seat=>nodes[btn].positions.indexOf(seat);
  return chart('左邊的人對右邊的風險溢酬 RP',pairs.map(([a,b])=>[
    a+' 對 '+b,+(100*t.rp[8*index(a)+index(b)]).toFixed(2)
  ]),' 個百分點');
}
function share(label,id,hands,action=jam){
  return chart(label,hands.map(h=>[h,pct(id,action,h)]));
}
const pairs=['22','55','66','TT'];
const reraises=['AQo','AKo','TT','QQ','AA'];
const tables=[['20 / 10 / 15','t17636'],['30 / 30 / 30','ift'],['32 / 36 / 34','t17657']];
const tags=['決賽桌','ICM','BTN','SB','BB'];

export const finalLessons=[
  {
    id:'ft-cover',title:'決賽桌 BTN 有 20bb，怎麼推的是 15bb？',
    tags:[...tags,'20bb','15bb','非等碼'],
    nodeIds:[btn,vsJam,sb],
    intro:'千人賽剩最後八人。從 UTG 開始往後排，大家各有 45、50、35、25、40、20、10、15bb。前面都蓋到 BTN，剛好整桌唯一兩個比 BTN 短的人都坐在盲位。',
    question:'BTN 拿 22 開到 15bb，SB 蓋，BB 跟。BTN 輸掉以後還有幾個盲？',
    options:['出局','5bb','10bb'],answer:1,
    feedback:'圖上的籌碼已經扣過 ante。兩盲最多只能跟到 15bb，這個 R15 就是有效全下。BB 跟，BTN 輸了還有 5bb。如果只有 SB 跟，BTN 輸了還剩 10bb。',
    sections:[
      {title:'BTN 跟大盲冒的風險一樣嗎？',paragraphs:[
        'ICM 用各家的籌碼和獎金表估算每個人的獎金期望。假設輸贏的籌碼一樣多，把輸牌減少的獎金期望除以贏牌增加的獎金期望，就得到泡沫因子（bubble factor，簡稱 BF）。',
        '這桌 BTN 對 BB 的 BF 約 1.34，反過來 BB 對 BTN 約 1.45。SB 還有 10bb，比 BB 更短，但 BB 接輸就直接拿第八名。BTN 輸了雖然只剩 5bb，至少還有下一手。',
        '用 1.45 來算，等額輸贏要 1.45 ÷ (1 + 1.45) ≈ 59.2% 才打平。比五成多出來的部分叫風險溢價（risk premium，簡稱 RP）。它有方向，也只是一個基準。實際底池裡還有死錢，SB 也可能參與，不能把 59.2% 當成 BB 的跟注門檻。',
      ],chart:premiums([['BTN','SB'],['BTN','BB'],['BB','BTN']])},
      {title:'BTN 哪些牌適合直接打光？',paragraphs:[
        'BTN 整體有 18.4% 開 2bb、24.6% 直接推。22 全推，小開的 EV 比蓋還少 0.0024，推卻多 0.10156。這裡用的是同一個決策點的 GTOW EV 單位，不能當成 bb。',
        '看 BB 的 KJo 就能理解兩種尺寸的差別。面對全下，KJo 會蓋。BTN 拿 22 能讓兩張高牌放棄攤牌機會，直接收下 2.5bb。換成 AA，反而有理由留住 KJo，等對方中一張 K 再拿價值。解裡 AA 全開 2bb。至於 66，兩個尺寸的 EV 差不到 0.001，選錯尺寸的代價小得多。',
      ],chart:share('BTN 各手牌直接開到 15bb',btn,['22','66','TT','AA'])},
    ],
    rule:'先把後面每個人的籌碼寫下來。最大能輸多少、輸了還能不能打下一手，兩個問題分開算。',
    transfer:'換到 40bb 的 CO，後面還有 BTN 20bb，這次有效全下會是多少？',
    resolution:'最大對手變成 20bb，所以解裡是 R20。CO 能覆蓋後面三家，但多了一個人要過，直接推只佔約 3.1%。',
  },
  {
    id:'ft-defend',title:'大盲 15bb，拿 22 幾乎全推，66 卻只想跟？',
    tags:[...tags,'15bb','3bet jam','Flat'],
    nodeIds:[bb,vsJam,btn,four+'-jam'],
    intro:'BTN 有 20bb，開到 2bb，10bb 的 SB 蓋。BB 已經放了 1bb，拿到 22。桌上還有比 BB 更短的 SB，這時直接推 15bb 會不會太冒險？',
    question:'照這個決賽桌的解，哪手牌面對小開最常推回去？',
    options:['22','55','66'],answer:0,
    feedback:'22 約 97% 推，55 還有三分之二推，66 卻幾乎全跟。換成 TT 又有 98% 推。要理解這個順序，得看每手牌放棄平跟的代價。',
    sections:[
      {title:'同樣補 1bb 看翻牌，66 比 22 多贏哪些牌？',paragraphs:[
        'BB 有 31.6% 跟、3.9% 加到 4bb、12.8% 直接推。跟只要補 1bb，底池就有 5.5bb。假設翻牌 953，66 還贏一部分 5x、3x 跟小口袋對。換成 22，這些牌一手都贏不了。',
        '用推的 EV 減掉平跟的 EV，22 只差 0.00012，55 是 −0.00005，66 卻是 −0.03449。22 雖然很常推，改成平跟的代價很小。66 如果也跟著推，犧牲的平跟價值就大得多。',
        '那 TT 呢？先找 BTN 小開以後會接推的牌。像 66 確實會接，TT 可以從它拿到價值。但 BTN 的 66 大部分一開始就推了，走到小開被推這裡只剩約 0.43 組。光看這手，還不足以解釋 TT 為什麼這麼常推。',
      ],chart:share('BTN 小開，BB 直接推',bb,pairs)},
      {title:'如果 BTN 先推，BB 能接哪些口袋對？',paragraphs:[
        'BTN 小開遇到 BB 推，有 69.7% 會蓋。換成 BTN 直接推，BB 就沒機會讓對方蓋牌了。BB 跟注要補 14bb，按籌碼算打平要 14 ÷ 31.5 ≈ 44.4% 勝率。決賽桌接輸就出局，光達到這個數字還不夠。',
        '這次 55 跟比蓋少 0.17933，66 卻多 0.02426，跟注的分界落在這兩手之間。至於面對小開時最常推的 22，面對 BTN 直接推反而全蓋。',
      ],chart:share('BTN 直接推，BB 跟注',vsJam,pairs,call)},
    ],
    rule:'小對子推的時候，對手蓋牌能提供價值。接的時候，只剩攤牌跟被淘汰的代價。兩張表分開記。',
    transfer:'大盲面對小開拿 AA，會跟 66 一起平跟嗎？',
    resolution:'AA 走第三條路，全部加到 4bb。這樣可以先把底池打大，又把跟注和推回來的選擇留給 BTN。',
  },
  {
    id:'ft-four',title:'BB 只加到 4bb，BTN 的 AQo 全推，AA 卻全跟？',
    tags:[...tags,'20bb','15bb','4bet jam'],
    nodeIds:[four,bb,btn,'t17636-BB-BTN4-jam'],
    intro:'BTN 有 20bb，開到 2bb，SB 蓋，15bb 的大盲加到 4bb。BTN 只要補 2bb 就能看翻牌。拿到強牌，還有必要直接推回去嗎？',
    question:'在這條已經小開、又碰到小 3bet 的線上，哪一手 4bet jam 的比例最高？',
    options:['AQo','QQ','AA'],answer:0,
    feedback:'先小開又遇到 3bet 的 AQo 全推，QQ 只推 26.3%，AA 則是全跟。這裡要留意，分母只算一開始選擇小開的那部分手牌。',
    sections:[
      {title:'BTN 只跟，翻後還有多少空間？',paragraphs:[
        'BTN 補完 2bb，底池 9.5bb，BB 剩 11bb，有效後手除以底池只剩 1.16。AA 就算翻前不再加注，翻後也只需略超過一個底池的下注就能打光。AQo 如果碰到 852 這種翻牌，面對大盲全下，決定就難得多。',
        'BTN 推到 15bb，BB 整體會蓋約 57%。AQo 推比跟多 0.08260，AA 反而是跟比推多 0.24248。AA 平跟的好處之一，是能留下部分面對全下會蓋、翻後卻可能再下注的牌。指定 BTN 拿 AA，BB 可用的組合也會改變，不能直接套用整體的 57%。',
      ],chart:share('BTN 已小開，面對 R4 推到 15bb',four,reraises)},
      {title:'拿 AQo 就該先小開，等 BB 加注再推嗎？',paragraphs:[
        '回到第一個決策，AQo 已經有 97.6% 直接開到 15bb。原本 12 組，選擇小開的只剩大約 0.29 組。AKo 遇到 3bet 也全推，卻還有約 10.60 組。兩個 100% 背後的組合數差了三十幾倍。',
        '這裡只根據 BTN 先前選擇小開的頻率，換算有多少組牌能走到下一步。要算實戰中多久會看到這條線，還得考慮 SB 蓋牌、BB 加到 4bb 的機率，以及各自手牌擋住的組合。',
      ],chart:chart('BTN 在這個節點的等效組數',reraises.map(h=>[h,+nodes[four].hands[h].reach.toFixed(3)]),' 組')},
    ],
    rule:'看到一手牌純推，先回頭查它有多少組會走到這裡。像 AQo，實戰最常見的打法仍是一開始就推。',
    transfer:'如果 BB 拿 TT 面對 BTN 推回來，這裡純跟，是否代表常看到 TT 這樣打？',
    resolution:'BB 拿 TT 面對小開時大多直接推，先加到 4bb 的只剩約 0.10 組。即使這 0.10 組遇到全下都跟，實戰仍很少看到這條線。',
  },
  {
    id:'ft-short',title:'SB 還有 10bb，為什麼他蓋了，BB 反而更難接推？',
    tags:[...tags,'10bb','15bb','BvB'],
    nodeIds:[blind+'-jam',vsJam,sb,blind,'t17636-BB-limp'],
    intro:'固定 BB 15bb，手上拿 JTs。比較兩種情況。第一種是 BTN 推 15bb，小盲蓋。第二種是前面都蓋到小盲，他推 10bb。BB 跟注的代價差在哪裡？',
    question:'BB 拿 JTs，哪一種情況適合接？',
    options:['只接 BTN','只接 SB','兩手都接'],answer:1,
    feedback:'接 BTN 比蓋少 0.79702，接 SB 比蓋多 0.23368。先看最直觀的差別，這兩次如果輸掉，誰還坐在桌上？',
    sections:[
      {title:'兩條線上，誰有出局的風險？',paragraphs:[
        'BTN 推、小盲蓋，BB 接輸就拿第八名。SB 推，BB 接輸還有 5bb。如果 BB 贏了，SB 出局，BB 跟另外六家都至少能領第七名的獎金。BB 對 SB 的 BF 約 1.22，對 BTN 卻是 1.45。',
        '就算先不看獎金，跟注的價格也不同。SB 推 10bb，BB 補 9bb 爭 21bb，打平要 42.9% 勝率。BTN 推，BB 補 14bb 爭 31.5bb，要 44.4%。再看範圍，SB 直接推約 50%，BTN 只推 24.6%。出局風險、底池賠率和對手範圍一起變，不能把 JTs 從蓋變跟全歸因於短碼。',
      ],chart:premiums([['BB','SB'],['BB','BTN']])},
      {title:'換到 SB 只剩 10bb，可以簡化成全下或蓋牌嗎？',paragraphs:[
        'SB 有約 15.1% 只開到 2bb，補盲約 0.1%。AA 幾乎全小開，22 則全推。BB 面對全下有 32.5% 跟，面對小開卻有 71.9% 繼續，其中直接推回來的牌就占 BB 全範圍約 22.5%。',
        '例如 BB 拿 87s，面對推純蓋，面對小開卻跟進來。SB 拿 AA 小開可以留住這些牌。不過 BB 拿 AA 面對小開也會平跟，看到跟注不能排除最強的牌。至於 SB 補盲，這桌很少出現，不適合拿這條線的頻率當成所有決賽桌盲位戰的基準。',
      ],chart:chart('SB 開 2bb，BB 各行動佔整個範圍',[
        ['平跟',pct(blind,call)],['加到 4',pct(blind,a=>a.code==='R4')],['推到 10',pct(blind,jam)]
      ])},
    ],
    rule:'桌上有短碼，先看他已經蓋牌，還是正跟你爭底池。換一個人推，可能出局的就換了人。',
    transfer:'如果 BB 拿 22 面對 SB 推，輸了不會出局，是否可以放心全接？',
    resolution:'解裡只接約 38%，接跟蓋的 EV 差約 0.0002。還有 5bb 能打，不代表輸掉這 10bb 沒有獎金代價。',
  },
  {
    id:'ft-tables',title:'三張決賽桌 BTN 都玩 43%，大盲卻從蓋一半變成只蓋兩成？',
    tags:[...tags,'ChipEV','20bb','30bb','32bb','等碼','非等碼'],
    nodeIds:[bb,'ift-BB-BTN','t17657-BB-BTN',btn,'ift-BTN','t17657-BTN','s17636-BTN','s17636-BB-BTN'],
    intro:'千人賽剩最後八人，挑三組不同的決賽桌配置來看。BTN、SB、BB 依序是 20、10、15bb，三家各 30bb，以及 32、36、34bb。三桌 BTN 首入池都玩約 43% 的牌，BB 面對小開也能用同一套範圍防守嗎？',
    question:'固定 BTN 只開 2bb，小盲蓋。在這三張桌子，哪一張大盲蓋最多？',
    options:['20 / 10 / 15','30 / 30 / 30','32 / 36 / 34'],answer:0,
    feedback:'三桌分別蓋 51.7%、27.5%、20.8%。只記住 BTN 玩 43%，面對同一個 2bb 的開池，BB 蓋牌率就可能估錯三十幾個百分點。',
    sections:[
      {title:'先把 43% 拆開來',paragraphs:[
        '20bb 的 BTN 進池時，超過一半直接推，只有整個範圍的 18.4% 開到 2bb。另外兩桌 BTN 進池都開 2bb。大盲同樣只要補 1bb，面對的已經是三個不同範圍。',
        '拿 66 來看，20bb BTN 有 92.8% 直接推，30bb 等碼就全部小開。只看有沒有入池，兩張表都會把 66 塗滿。但 BB 看到小開時，第一桌的 66 已經少了九成多，第二桌卻還有完整六組。',
      ],chart:chart('BTN 首入池，合計小開和推',tables.map(([label,id])=>[label,pct(id+'-BTN',a=>a.code!=='F')]))},
      {title:'碼量越接近，大盲就越沒壓力嗎？',paragraphs:[
        '32 / 36 / 34 這桌，BB 對 BTN 的 RP 約 13.38 個百分點，比 20 / 10 / 15 那桌的 9.18 還高。BB 看到小開，卻有 67.5% 跟、只有 1.8% 推。面對很寬的小開範圍，補 1bb 看翻牌跟打光後可能只剩 2bb，風險相差很大。',
        '另外兩桌的 BB 拿 66 也都平跟。可以先找這類三桌打法相近的牌，再往下找哪些牌碰到較緊的開池範圍就要放棄。換桌時八家籌碼都可能改變，還不能把三桌的差距全歸給 ICM。',
      ],chart:chart('固定 BTN 開到 2bb，BB 蓋牌',tables.map(([label,id])=>[label,pct(id+'-BB-BTN',a=>a.code==='F')]))},
      {title:'固定八家碼量，比較 ChipEV 跟決賽桌',paragraphs:[
        '回到 45、50、35、25、40、20、10、15bb。BTN 直接推的比例，ChipEV 是 24.7%，決賽桌是 24.6%。多出來的入池幾乎都在小開，從 12.8% 變成 18.4%。BTN 有能力讓兩盲打光，實際增加的卻是先用 2bb 試著拿下底池的機會。',
        'BB 面對 2bb，ChipEV 跟 48.9%，決賽桌只跟 31.6%。拿 66，ChipEV 平跟、加到 5bb、推三個選項只差 0.00035bb。決賽桌小加注換成 4bb，66 幾乎只跟。這次固定了碼量和開池價格，BB 能用的加注尺寸和 BTN 小開的牌仍有差。',
      ],chart:chart('相同八家籌碼，ChipEV 和決賽桌逐項比較',[
        ['Chip · 小開',pct('s17636-BTN',a=>a.code==='R2')],['FT · 小開',pct(btn,a=>a.code==='R2')],
        ['Chip · 推',pct('s17636-BTN',jam)],['FT · 推',pct(btn,jam)],
        ['Chip · BB 跟',pct('s17636-BB-BTN',call)],['FT · BB 跟',pct(bb,call)]
      ])},
    ],
    rule:'比較不同桌況，先固定行動線，再找相同碼量的 ChipEV 解對照。遇到策略差異，記得檢查前一家的範圍與後續可用的尺寸。',
    transfer:'如果只拿等碼 30bb 的 ChipEV 解當這張 20 / 10 / 15 桌的基準，最先會漏掉什麼？',
    resolution:'會把 BTN 可以用 15bb 讓兩盲都打光、自己卻保留 5bb 這件事一起拿掉。相同籌碼的 ChipEV 解本來就有約四分之一直接推，不能把看到的推全算在獎金壓力上。',
  },
];
