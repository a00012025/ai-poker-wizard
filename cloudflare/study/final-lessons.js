import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {gap,handCombos,pct} from './frequency.js';
import {opposition} from './opposition.js';

const btn='t17636-BTN',bb='t17636-BB-BTN',vsJam=bb+'-jam',four=btn+'-BB3';
const sb='t17636-SB',blind='t17636-BB-SB';
const chart=(label,rows,unit='%')=>({label,rows,unit});
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
function premiums(pairs){
  const t=pressure.find(t=>t.id==='t17636');
  const index=seat=>nodes[btn].positions.indexOf(seat);
  return chart('風險溢價（RP），左邊是做決策的位置',pairs.map(([a,b])=>[
    a+' 對 '+b,+(100*t.rp[8*index(a)+index(b)]).toFixed(2)
  ]),' 個百分點');
}
function share(label,id,hands,action=jam){
  return chart(label,hands.map(h=>[h,pct(id,action,h)]));
}
const [small,big]=nodes[btn].stacks.slice(-2),ante=nodes[btn].pot-1.5;
const against=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const equity=(id,h,code)=>+(100*against(id,h,code).eq).toFixed(2);
const pairs=['22','55','66','TT'];
const reraises=['AQo','AKo','TT','QQ','AA'];
const tables=[['20 / 10 / 15','t17636'],['30 / 30 / 30','ift'],['32 / 36 / 34','t17657']];
const tags=['決賽桌','ICM','BTN','SB','BB'];

export const finalLessons=[
  {
    id:'ft-cover',title:'決賽桌 BTN 有 20bb，怎麼推的是 15bb？',
    tags:[...tags,'20bb','15bb','非等碼'],
    nodeIds:[btn,vsJam,sb,bb,'t17636-CO'],focus:'22',
    intro:'千人賽剩最後八人。從 UTG 開始往後排，大家各有 45、50、35、25、40、20、10、15bb。前面都蓋到 BTN，剛好整桌唯一兩個比 BTN 短的人都坐在盲位。',
    question:'BTN 拿 22 開到 15bb，SB 蓋，BB 跟。BTN 輸掉以後還有幾個盲？',
    feedback:'圖上的籌碼已經扣過 ante。SB 只有 10bb，BB 有 15bb。BTN 加到 15bb，兩家不論誰跟都得把籌碼放完，這就是有效全下。BB 跟注，BTN 輸了還有 5bb。如果只有 SB 跟，BTN 輸了還剩 10bb。',
    sections:[
      {title:'BTN 跟大盲冒的風險一樣嗎？',paragraphs:[
        'ICM 用各家的籌碼和獎金表估算每個人的獎金期望。假設輸贏的籌碼一樣多，把輸牌減少的獎金期望除以贏牌增加的獎金期望，就得到泡沫因子（bubble factor，簡稱 BF）。',
        '這桌 BTN 對 BB 的 BF 約 1.34，反過來 BB 對 BTN 約 1.45。SB 還有 10bb，比 BB 更短，但 BB 接輸就直接拿第八名。BTN 輸了雖然只剩 5bb，至少還有下一手。',
        '用 1.45 來算，等額輸贏要 1.45 ÷ (1 + 1.45) ≈ 59.2% 才打平。比五成多出來的部分叫風險溢價（risk premium，簡稱 RP）。它有方向，也只是一個基準。實際底池裡還有死錢，SB 也可能參與，不能把 59.2% 當成 BB 的跟注門檻。',
      ],chart:{...premiums([['BTN','SB'],['BTN','BB'],['BB','BTN']]),after:2}},
      {title:'BTN 哪些牌適合直接打光？',paragraphs:[
        'BTN 整體有 18.4% 開 2bb、24.6% 直接推。22 全推，小開的 EV 比蓋還少 0.0024，推卻多 0.10156。這裡用的是同一個決策點的 GTOW EV 單位，不能當成 bb。',
        '看 BB 的 KJo 就能理解兩種尺寸的差別。面對全下，KJo 會蓋。BTN 拿 22 能讓兩張高牌放棄攤牌機會，直接收下 2.5bb。換成 AA，反而有理由留住 KJo。如果 K 高的翻牌讓對手中頂對，AA 就有機會多收一筆。解裡 AA 全開 2bb。至於 66，兩個尺寸的 EV 差不到 0.001，選錯尺寸的代價小得多。',
      ],chart:share('BTN 各手牌直接開到 15bb',btn,['22','66','TT','AA'])},
      {title:'兩家都跟，SB 贏了，BTN 一定只剩 5bb 嗎？',paragraphs:[
        '試著把底池分開算。只有 SB 跟，兩人各放 10bb，另有大盲和前注各 1bb。只有 BB 跟，兩人各放 15bb，另有小盲 0.5bb 和前注 1bb。兩家一起跟，SB 最多只能跟到 10bb，多出來的籌碼要另外算。',
        '三個人各出 10bb，加上前注，主池共 31bb。BTN 跟 BB 各多出的 5bb 放進邊池，只有這兩人能贏。假設攤牌時 SB 最大、BTN 第二，SB 拿主池，BTN 拿邊池，加上沒押出去的 5bb，手上還有 15bb。BB 一個籌碼也拿不回來，直接出局。',
        '換成 BB 第二，BTN 就只剩 5bb，三人都還在。兩次主池都由 SB 贏走，下一手有幾人、誰能拿到更高名次卻不一樣。這也說明為什麼兩家各自對 BTN 的風險溢價，不能相加拿來算三人打光的代價。',
      ],chart:{...chart('BTN 推到 15bb，按跟注人數試算各池大小',[
        ['只 SB 跟',2*small+1+ante],['只 BB 跟',2*big+.5+ante],
        ['都跟・主池',3*small+ante],['都跟・邊池',2*(big-small)]
      ],'bb'),colors:null,
        insight:'兩家都跟，BTN 不用贏過 SB 就可能拿回 10bb。先分清楚每個人能贏哪一池，才知道輸給短碼和輸給大盲各會留下多少籌碼。'}},
    ],
    rule:'先把後面每個人的籌碼寫下來。最大能輸多少、輸了還能不能打下一手，兩個問題分開算。',
    transfer:'換到 40bb 的 CO，後面還有 BTN 20bb，這次有效全下會是多少？',
    resolution:'後面三家裡，BTN 的 20bb 最多。CO 推到 20bb 就能讓三家都面對全下。雖然 CO 也能覆蓋所有對手，但得多過一個人，直接推只佔約 3.1%。',
  },
  {
    id:'ft-defend',title:'大盲 15bb，拿 22 幾乎全推，66 卻只想跟？',
    tags:[...tags,'15bb','3bet jam','Flat'],
    nodeIds:[bb,vsJam,btn,four+'-jam'],focus:'66',
    intro:'BTN 有 20bb，開到 2bb，10bb 的 SB 蓋。BB 已經放了 1bb，拿到 22。桌上還有比 BB 更短的 SB，這時直接推 15bb 會不會太冒險？',
    question:'照這個決賽桌的解，哪手牌面對小開最常推回去？',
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
      {title:'BB 推完被跟，TT 比 66 多贏在哪裡？',paragraphs:[
        '回到 BTN 小開的情況。這次先假設 BB 推了，而且 BTN 願意接。照 BTN 小開再跟的組合數加權，扣掉 BB 手上的兩張牌，估一次雙方一路發到河牌的勝率。混合頻率有取整，也沒辦法知道前面幾家蓋了哪些牌。',
        'BB 拿 66，被跟時還是很常碰到更大的口袋對。換成 TT，光是 77 就有完整六組從領先變成落後，另外還有約 2.43 組 88、0.52 組 99。三手合起來將近九組，比只盯著那 0.43 組 66 更能看出差別。',
        'TT 被接時勝率仍不到一半，推卻比跟多約 0.071。能收下 BTN 蓋牌時的 4.5bb，偶爾被跟也有機會遇到小對子，兩部分都要算。22 被接時少了這批好對局，對手願不願意蓋牌就更重要。',
      ],chart:{...chart('BB 推 15bb，對 BTN 小開再跟範圍的估算勝率',
        pairs.map(h=>[h,equity(four+'-jam',h,'C')])),colors:null,
        insight:'66 和 22 被跟時只差不到兩個百分點。TT 才真正跨過 BTN 會小開再接的幾手口袋對，被跟時比 66 多約十一個百分點。'}},
      {title:'BTN 直接推，為什麼 55 看起來領先還得蓋？',paragraphs:[
        '把對手換成一開始就推的那批牌，再算一次。55 對這個範圍有約 55% 勝率。假設只看籌碼，補 14bb 爭 31.5bb，平均大約能多拿 3.3bb。手牌沒有變，換一批對手，勝率卻比上一張圖高了近二十個百分點。',
        '現在輸了就拿第八名。留著 14bb 等下一手，還有機會等到 10bb 的小盲先出局。這份機會也有價值，足以讓 55 放掉看起來很划算的底池。換到 66，勝率多了約 2.3 個百分點就夠接。這個分界用解裡的跟注 EV 確認，估算勝率只用來看為什麼兩手這麼接近。',
      ],chart:{...chart('BTN 首入池就推，BB 對這段範圍的估算勝率',
        pairs.map(h=>[h,equity(btn,h,'R15')])),colors:null,
        insight:'四手按籌碼算都夠接，決賽桌卻要到 66 才能跟。面對全下，先用底池賠率算一遍，再看哪些牌承受得起出局的代價。'}},
    ],
    rule:'小對子推的時候，對手蓋牌能提供價值。接的時候，只剩攤牌跟被淘汰的代價。兩張表分開記。',
    transfer:'大盲面對小開拿 AA，會跟 66 一起平跟嗎？',
    resolution:'AA 走第三條路，全部加到 4bb。這樣可以先把底池打大，又把跟注和推回來的選擇留給 BTN。',
  },
  {
    id:'ft-four',title:'BB 只加到 4bb，BTN 的 AQo 全推，AA 卻全跟？',
    tags:[...tags,'20bb','15bb','4bet jam'],
    nodeIds:[four,bb,btn,'t17636-BB-BTN4-jam'],focus:'AQo',
    intro:'BTN 有 20bb，開到 2bb，SB 蓋，15bb 的大盲加到 4bb。BTN 只要補 2bb 就能看翻牌。拿到強牌，還有必要直接推回去嗎？',
    question:'在這條已經小開、又碰到小 3bet 的線上，哪一手 4bet jam 的比例最高？',
    feedback:'先小開又遇到 3bet 的 AQo 全推，QQ 只推 26.3%，AA 則是全跟。這裡要留意，分母只算一開始選擇小開的那部分手牌。',
    sections:[
      {title:'BTN 只跟，翻後還有多少空間？',paragraphs:[
        'BTN 補完 2bb，底池 9.5bb，BB 剩 11bb，有效後手除以底池只剩 1.16。AA 就算翻前不再加注，翻後也只需略超過一個底池的下注就能打光。AQo 如果碰到 852 這種翻牌，面對大盲全下，決定就難得多。',
        'BTN 推到 15bb，BB 整體會蓋約 57%。AQo 推比跟多 0.08260，AA 反而是跟比推多 0.24248。AA 平跟的好處之一，是能留下部分面對全下會蓋、翻後卻可能再下注的牌。指定 BTN 拿 AA，BB 可用的組合也會改變，不能直接套用整體的 57%。',
      ],chart:share('BB 加到 4bb，BTN 推到 15bb 的比例',four,reraises)},
      {title:'拿 AQo 就該先小開，等 BB 加注再推嗎？',paragraphs:[
        '回到第一個決策，AQo 已經有 97.6% 直接開到 15bb。原本 12 組，選擇小開的只剩大約 0.29 組。AKo 遇到 3bet 也全推，卻還有約 10.60 組。兩個 100% 背後的組合數差了三十幾倍。',
        '這裡只根據 BTN 先前選擇小開的頻率，換算有多少組牌能走到下一步。要算實戰中多久會看到這條線，還得考慮 SB 蓋牌、BB 加到 4bb 的機率，以及各自手牌擋住的組合。',
      ],chart:chart('BTN 在這個節點的等效組數',reraises.map(h=>[h,+nodes[four].hands[h].reach.toFixed(3)]),' 組')},
      {title:'從 BB 的角度，哪手牌最常推回來？',paragraphs:[
        '先只算圖上這五手。拿 TT 當例子，六組都小開，碰到 4bb 再拿約七成三推，最後剩約 4.37 組。QQ 也是六組都小開，遇到加注卻有將近四分之三只跟，留給全下的不到兩組。',
        '還沒看 BB 的底牌，這五手裡光是 AKo 就比另外四手加起來多。假設 BB 拿一張 K，原本十二種不同花 AK 會少三種。按同樣的小開比例估算，10.60 組就剩約 7.95 組。如果 BB 拿的是兩張 T，AKo 不受影響，BTN 的 TT 卻只剩最後一種花色組合可拿。',
      ],chart:{...chart('BTN 先小開再推，尚未扣掉 BB 底牌的組數',
        reraises.map(h=>[h,handCombos(four,h,'R15')]),' 組'),colors:'jam',
        insight:'AQo 遇到 4bb 時比 TT 更常推，算回組數卻遠少於 TT。估計大盲接推會看到什麼，得把兩次決策的頻率乘起來。'}},
      {title:'換回 BTN，拿哪張高牌最能減少被跟？',paragraphs:[
        '這次固定大盲先加到 4bb，看其中願意接推的牌。BB 這樣打的 KK 約有 5.76 組。BTN 拿 AQo，一組 KK 都沒擋到。把 Q 換成 K，這批牌就少了一半。兩手都擋掉三組 AA，所以差別要從另一張牌找。',
        'AKo 推完被跟，對這批牌的估算勝率約 42%，AQo 只有約 32%。AKo 同時減少強牌跟注，又改善了被跟時的處境。但要推還是跟，還得看留在底池裡的牌能值多少。AA 讓對方能接的組數更少，反而很願意只跟，讓沒機會接推的牌繼續打。',
        '這裡的組數用 BB 先小加再接推的頻率估算。要換成接推機率，分母也得扣掉被擋住的小加注牌，不能只拿這張圖相除。',
      ],chart:{...chart('扣掉 BTN 這手牌後，BB 小加再接推的估算組數',
        reraises.map(h=>[h,+against('t17636-BB-BTN4-jam',h,'C').weight.toFixed(2)]),' 組'),colors:'call',
        insight:'AQo 和 AKo 都擋到 AA，但 AKo 還能擋到 KK。看阻擋時，先把同樣有的那張 A 拿掉，才看得出第二張牌的作用。'}},
    ],
    rule:'看到一手牌純推，先回頭查它有多少組會走到這裡。像 AQo，實戰最常見的打法仍是一開始就推。',
    transfer:'如果 BB 拿 TT 面對 BTN 推回來，這裡純跟，是否代表常看到 TT 這樣打？',
    resolution:'BB 拿 TT 面對小開時大多直接推，先加到 4bb 的只剩約 0.10 組。即使這 0.10 組遇到全下都跟，實戰仍很少看到這條線。',
  },
  {
    id:'ft-short',title:'SB 還有 10bb，為什麼他蓋了，BB 反而更難接推？',
    tags:[...tags,'10bb','15bb','BvB'],
    nodeIds:[blind+'-jam',vsJam,sb,blind,'t17636-BB-limp',btn],focus:'JTs',
    intro:'固定 BB 15bb，手上拿 JTs。比較兩種情況。第一種是 BTN 推 15bb，小盲蓋。第二種是前面都蓋到小盲，他推 10bb。BB 跟注的代價差在哪裡？',
    question:'BB 拿 JTs，哪一種情況適合接？',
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
      {title:'同樣是同花連張，87s 也能跟著 JTs 接嗎？',paragraphs:[
        '從兩個位置的全下範圍，扣掉 BB 拿到的兩張牌，按剩下的組合估算攤牌勝率。JTs 換成接 SB，多了約五個百分點。87s 遇到同一個變化，多出來的勝率卻只有約一個半百分點。',
        '看 SB 多推了什麼。像 J9o、T8o 這類牌，在 BTN 的推牌範圍裡幾乎看不到。BB 拿 JTs，兩邊若同時中 J 或同時中 T，經常是 BB 的踢腳比較大。換成 87s 對 T8o，兩家一起中 8，反而是自己踢腳落後。',
        '87s 對 SB 的估算勝率連籌碼所需的 42.9% 都還差一點，解裡跟比蓋少 0.51937。遇到更寬的全下，先找自己壓制了哪些新進來的牌，別看到同花又相連就一起放寬。',
      ],chart:{...chart('固定 BB 的牌，估算面對兩個全下範圍的勝率',
        ['JTs','87s'].flatMap(h=>[[h+' 對 BTN',equity(btn,h,'R15')],[h+' 對 SB',equity(sb,h,'R10')]])),colors:null,
        insight:'SB 多推的幾手弱 J 和弱 T，讓 JTs 多了不少踢腳領先的機會。87s 即使也能做順子、同花，碰到這批牌時待遇不同。'}},
      {title:'最小的口袋對差在哪裡？',paragraphs:[
        '假設 SB 推 A3o，翻牌發出 K83。BB 拿 22，對方只中小的那一張就領先了。換成 33，同一張 3 卻讓 BB 做成三條。再看 SB 拿 22 的情況，BB 從 22 換成 33，對手能拿的 22 從一組變六組，而且這六組都遠遠落後。',
        '對 SB 這批全下，22 的估算勝率約 49.5%，33 約 51.5%。更值得看的是跟注和蓋牌的價值差。22 一到分界就只差 0.0002，求解誤差也可能影響排序。33 卻已明顯值得跟，若兩手都求穩蓋掉，主要損失會出在 33。',
      ],chart:{...chart('BB 遇到 SB 推 10bb，跟注 EV 減蓋牌 EV',
        ['22','33','44','55'].map(h=>[h,gap(blind+'-jam',h,'C','F')]),' GTOW EV'),colors:null,
        insight:'只有 22 還接近打平。要簡化這幾手的打法，可以先確認從 33 開始都跟得下來，再考慮最小口袋對的混合比例。'}},
    ],
    rule:'桌上有短碼，先看他已經蓋牌，還是正跟你爭底池。換一個人推，可能出局的就換了人。',
    transfer:'如果 BB 拿 22 面對 SB 推，輸了不會出局，是否可以放心全接？',
    resolution:'解裡只接約 38%，接跟蓋的 EV 差約 0.0002。還有 5bb 能打，不代表輸掉這 10bb 沒有獎金代價。',
  },
  {
    id:'ft-tables',title:'三張決賽桌 BTN 都玩 43%，大盲卻從蓋一半變成只蓋兩成？',
    tags:[...tags,'ChipEV','20bb','30bb','32bb','等碼','非等碼'],
    nodeIds:[bb,'ift-BB-BTN','t17657-BB-BTN',btn,'ift-BTN','t17657-BTN','s17636-BTN','s17636-BB-BTN'],focus:'K5o',
    intro:'千人賽剩最後八人，挑三組不同的決賽桌配置來看。BTN、SB、BB 依序是 20、10、15bb，三家各 30bb，以及 32、36、34bb。三桌 BTN 首入池都玩約 43% 的牌，BB 面對小開也能用同一套範圍防守嗎？',
    question:'固定 BTN 只開 2bb，小盲蓋。在這三張桌子，哪一張大盲蓋最多？',
    feedback:'三桌分別蓋 51.7%、27.5%、20.8%。只記住 BTN 玩 43%，面對同一個 2bb 的開池，BB 蓋牌率就可能估錯三十幾個百分點。',
    sections:[
      {title:'先把 43% 拆開來',paragraphs:[
        '20bb 的 BTN 進池時，超過一半直接推，只有整個範圍的 18.4% 開到 2bb。另外兩桌 BTN 進池都開 2bb。大盲同樣只要補 1bb，面對的已經是三個不同範圍。',
        '拿 66 來看，20bb BTN 有 92.8% 直接推，30bb 等碼就全部小開。只看有沒有入池，兩張表都會把 66 塗滿。但 BB 看到小開時，第一桌的 66 已經少了九成多，第二桌卻還有完整六組。',
      ],chart:chart('BTN 首入池，合計小開和推',tables.map(([label,id])=>[label,pct(id+'-BTN',a=>a.code!=='F')]))},
      {title:'碼量越接近，大盲就越沒壓力嗎？',paragraphs:[
        '32 / 36 / 34 這桌，BB 對 BTN 的風險溢價約 13.38 個百分點，比 20 / 10 / 15 那桌的 9.18 還高。BB 看到小開，卻有 67.5% 跟、只有 1.8% 推。面對很寬的小開範圍，補 1bb 看翻牌跟打光後可能只剩 2bb，風險相差很大。',
        'BB 拿 66 在三桌都選擇平跟。可以先找這類三桌打法相近的牌，再往下找哪些牌碰到較緊的開池範圍就要放棄。換桌時八家籌碼都可能改變，還不能把三桌的差距全歸給 ICM。',
      ],chart:chart('固定 BTN 開到 2bb，BB 蓋牌',tables.map(([label,id])=>[label,pct(id+'-BB-BTN',a=>a.code==='F')]))},
      {title:'固定八家碼量，比較 ChipEV 跟決賽桌',paragraphs:[
        '回到 45、50、35、25、40、20、10、15bb。BTN 直接推的比例，ChipEV 是 24.7%，決賽桌是 24.6%。多出來的入池幾乎都在小開，從 12.8% 變成 18.4%。BTN 有能力讓兩盲打光，實際增加的卻是先用 2bb 試著拿下底池的機會。',
        'BB 面對 2bb，ChipEV 跟 48.9%，決賽桌只跟 31.6%。拿 66，ChipEV 平跟、加到 5bb、推三個選項只差 0.00035bb。決賽桌小加注換成 4bb，66 幾乎只跟。這次固定了碼量和開池價格，BB 能用的加注尺寸和 BTN 小開的牌仍有差。',
      ],chart:chart('先比 BTN 首入池，再比 BB 面對 2bb 的平跟率',[
        ['Chip · 小開',pct('s17636-BTN',a=>a.code==='R2')],['FT · 小開',pct(btn,a=>a.code==='R2')],
        ['Chip · 推',pct('s17636-BTN',jam)],['FT · 推',pct(btn,jam)],
        ['Chip · BB 跟',pct('s17636-BB-BTN',call)],['FT · BB 跟',pct(bb,call)]
      ])},
      {title:'同一手 K5o，三桌都只要補 1bb',paragraphs:[
        '先看第一桌 15bb 的 BB。K5o 平跟比蓋少 0.00695，加到 4bb 卻只差約 0.001。這手牌有一張 K，能擋掉部分 KK 和 AK。當它留在底池容易被更好的 K 壓制，偶爾用小加注爭取直接收池，也就有了理由。',
        '等碼 30bb 時，K5o 加到 7bb 還能賺，平跟卻已略高於小加。到了第三桌，K5o 每次都跟。三張桌子的 K 都一樣能擋牌，差在後面兩桌的小開範圍寬得多，打中一對以後比較有機會領先。把第一桌的 K5o 直接拿去當其他桌的小加注候選，會漏掉平跟已經值得保留這件事。',
      ],chart:{...chart('同樣面對 BTN 開到 2bb，BB 拿 K5o 平跟',
        tables.map(([label,id])=>[label,pct(id+'-BB-BTN',call,'K5o')])),colors:'call',
        insight:'第一桌完全不跟，仍有約兩成會加注。看到某手牌從平跟範圍消失，先查它去了哪一欄，才知道該不該放棄防守。'}},
    ],
    rule:'比較不同桌況，先固定行動線，再找相同碼量的 ChipEV 解對照。遇到策略差異，記得檢查前一家的範圍與後續可用的尺寸。',
    transfer:'如果只拿等碼 30bb 的 ChipEV 解當這張 20 / 10 / 15 桌的基準，最先會漏掉什麼？',
    resolution:'會把 BTN 可以用 15bb 讓兩盲都打光、自己卻保留 5bb 這件事一起拿掉。相同籌碼的 ChipEV 解本來就有約四分之一直接推，不能把看到的推全算在獎金壓力上。',
  },
];
