import nodes from '../../data.js';
import {gap,handCombos,pct} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {afterFlat,moreThrees,nineOrEight,exchangeBroadways,blindTraps,jackKicker,queenSuits,aceOfSpades} from './threebet-experiments.js';

const ev=(id,h,a)=>gap(id,h,a,'F');
const rate=(id,action,hand)=>pct(id,a=>a.code===action,hand);
const byDepth=(ids,value)=>ids.map(id=>[nodes[id].depth+'bb',value(id)]);
const percent=x=>+(100*x).toFixed(2);

// In these hands the two active players are the original opener and the
// 3-bettor. Only the call of an all-in fixes the final pot and closes play.
function potShare(id,hand){
  const n=nodes[id];
  const [prior,raise]=n.line[0].split('-').filter(code=>code.startsWith('R')).slice(-2);
  const cost=(raise==='RAI'?n.depth:Number(raise.slice(1)))-Number(prior.slice(1));
  if(hand&&!n.actions.some(a=>a.code==='C'&&a.jam))throw new Error('Nonterminal call: '+id);
  return percent((cost+(hand?ev(id,hand,'C'):0))/(n.pot+cost));
}

const shortOpens=['c10-BTN','c12-BTN','c14-BTN','c17-BTN'];
const shortJams=['br-d10-BTN-BB-2-RAI','br-c12-BB-BTN-RAI','br-c14-BB-BTN-RAI','br-c17-BB-BTN-RAI'];
const bigBlind=['c30-BB-BTN','c35-BB-BTN','c50-BB-BTN'];
const facingEight='br-c35-BB-BTN-R8.8';
const buttonCalls=['br-c35-BB-BTN-RAI','d50-BTN-BB-3jam'];
const hijack=['br-d35-HJ-SB-2-R8.3-F','br-d40-HJ-SB-2-R7.8-F','d50-HJ-SB-3'];
const smallBlind=['d35-HJ-SB-2','d40-HJ-SB-2'];
const sizes=['br-c40-BB-HJ-R9.3','br-c40-BB-HJ-R14'];
const sizeNames=['9.3bb','14bb'];
const seats=['HJ','CO','BTN'];
const inPosition=seats.map(seat=>'d100-LJ-'+seat+'-2');
const lojack=['br-d100-LJ-HJ-2-R8-F-F-F-F','br-d100-LJ-CO-2-R8-F-F-F','br-d100-LJ-BTN-2-R8-F-F'];
const facingFour=lojack.map(id=>id+'-R21');
const samples=['KQo','KQs','AJo','77'];
const versusLJ=samples.map(h=>opposition(nodes[lojack[0]],h).find(g=>g.code==='R21'));

// Independently simulated showdown matchups, weighted only after removing
// combinations that conflict with the selected hand.
function versusBroadways(){
  const facing=['JTs','KQs'].map(h=>opposition(nodes[bigBlind[2]],h).find(g=>g.code==='RAI'));
  return ['AJo','AQo'].flatMap(villain=>facing.map((g,i)=>[
    ['JTs','KQs'][i]+' 對 '+villain,percent(g.kept.find(k=>k.name===villain).eq),
  ]));
}

export const threebetContinuations=[
  {
    id:'three-button-price',title:'從 10bb 到 12bb，BTN 的 K8o 更常開池，為什麼卻不跟注全下了？',focus:'K8o',
    tags:['Chip EV','BTN','BB','3bet','跟注全下','10bb','12bb','14bb','17bb'],
    nodeIds:[shortJams[1],shortJams[0],...shortJams.slice(2),...shortOpens,'c12-BB-BTN','c14-BB-BTN'],
    intro:'8 人桌，棄牌到 BTN。拿 K8o 開到 2bb，小盲棄牌，大盲推了。10bb 還會跟注的牌，到了 12bb 改成全部棄牌。但回到最初開池的地方，反而是 12bb 更常拿 K8o 開到 2bb。',
    question:'打算被推就棄牌，為什麼還要拿 K8o 開池？',
    feedback:'BTN 開池時有機會直接拿下底池，也有機會帶著位置進翻牌。等到大盲真的推了，前兩種可能都消失了。這時要比較的只剩還要補多少籌碼，平均能拿回多少。',
    sections:[
      {
        title:'10bb 和 12bb 的開池，裡面各有幾組 K8o？',
        paragraphs:[
          '先算輪到 BTN 時，所有手牌有多少會加到 2bb。直接推的那一批，後來即使被跟，也不會再輪到自己做翻前決定。',
          '10bb 的 K8o 約 94.5% 直接推。十二組裡面先開到 2bb 的，只剩約 0.65 組。大盲推回來時，看到的跟注全下比例只適用於這麼少的牌。',
          '12bb 卻把十二組 K8o 都放進開池。直接推比棄牌少賺 0.154bb，開到 2bb 比棄牌多 0.029bb。用比較少的錢起手，遇到反擊還有退出的機會，這一手就能從略虧變成略賺。',
        ],
        chart:{
          label:'棄牌到 BTN，整體開到 2bb 的比例',unit:'%',colors:'raise',
          rows:byDepth(shortOpens,id=>rate(id,'R2')),
          insight:'10bb 的開池只占全部手牌約 1.4%。到 12bb，AA、KK 和 K8o 都會開池，輪到大盲時看見的 2bb，背後已經是一段寬得多的範圍。',
        },
      },
      {
        title:'跟注全下率下降，準備跟注全下的強牌也變少了嗎？',
        paragraphs:[
          '現在只看 BTN 開到 2bb、小盲棄牌、大盲全下的情況。分母從全部手牌縮成走到這一步的範圍。把它和上一張圖並排想，就能看出兩個比例為什麼反著走。',
          '以 KK 為例。10bb 遇到大盲全下，約有 3.34 組會跟注，12bb 則有完整六組。99 也從約 0.30 組增加到六組。兩手都更常準備開池再跟注全下，整體跟注全下率卻下降。',
          '再把多出來的弱牌放回去。12bb 除了十二組 K8o，還有約 9.24 組 Q9o 開池後會棄牌。光是兩手不同花的牌，就比六組 KK 和六組 99 加起來更多。這些組合數是 BTN 自己前一步的選牌權重。',
        ],
        chart:{
          label:'BTN 開池後遇到大盲全下，整體跟注全下率',unit:'%',colors:'call',
          rows:byDepth(shortJams,id=>rate(id,'C')),
          insight:'開池範圍擴大時，留給開池再棄牌的牌增加得更快。只看 59% 降到 47%，會以為 12bb 少了強牌。把 KK 和 99 換回組合數，方向恰好相反。',
        },
      },
      {
        title:'為什麼單看 K8o，也從能跟注全下變成要棄牌？',
        paragraphs:[
          '10bb 已經放進 2bb，還要補 8bb。兩家各出 10bb，小盲留下 0.5bb，前注合計 1bb，最後共 21.5bb。跟注打平需要拿回 8 除以 21.5，約 37.2%。',
          '12bb 改成再補 10bb 去分 25.5bb，門檻升到 39.22%。這次跟注比棄牌少賺 0.551bb，代表補了 10bb 平均只能分回 9.449bb。除以 25.5，就能反推包含平手在內的攤牌勝率。',
          '兩次 K8o 都能分到約 37%。變化主要在跟注成本。這裡能從 EV 倒算，是因為大盲已經全下，跟注以後再也沒有下注。',
        ],
        chart:{
          label:'K8o 跟注全下門檻和推算勝率',unit:'%',colors:null,
          rows:shortJams.slice(0,2).flatMap(id=>[
            [nodes[id].depth+'bb 門檻',potShare(id)],[nodes[id].depth+'bb 勝率',potShare(id,'K8o')],
          ]),
          insight:'10bb 拿 K8o 約 85% 會跟注，跟注全下和棄牌的 EV 在資料精度內相同。真正影響決策的是到 12bb 後的差距，這時兩個選項已經差了半個大盲以上。',
        },
      },
      {
        title:'再往深走，先開再棄牌的空間從哪裡來？',
        paragraphs:[
          '大盲除了推，也會只補 1bb 看翻牌。12bb 面對開池，大盲整體約四成平跟。到了 14bb，平跟已超過一半。例如 QJs 在 12bb 全部直接推，14bb 改成全部跟注。',
          '換回 BTN 的 K8o。大盲拿 QJs 只跟時，翻牌若是 K、7、2，K8o 已經有頂對，還能等對手先行動。若大盲全下，BTN 得在不知道翻牌的情況下先補完，無法再按牌面決定投入。',
        ],
        chart:{
          label:'BTN 拿 K8o 跟注大盲全下，相對於當下棄牌',unit:'bb',colors:'call',
          rows:byDepth(shortJams,id=>ev(id,'K8o','C')),
          insight:'17bb 跟注全下會少約 2bb，但開到 2bb 和一開始就棄牌幾乎打平。開池的價值還包含大盲不推的情況，不能只拿最難處理的分支替它打分數。',
        },
      },
      {
        title:'大盲拿 KJo 和 KJs，會想趕走 K8o 嗎？',
        paragraphs:[
          '12bb 兩手都壓住 K8o，KJo 卻約 97% 推，KJs 全部跟注。如果 BTN 還有 K8o，兩家同時中 K，大盲能靠踢腳拿價值。沒中 K 的時候，同花多了繼續打的機會。KJs 對翻後更有把握，願意讓對手留下來。',
          '可別把 KJo 推的理由全歸給 K8o。它也可以讓原本會開池的 Q9o 棄牌，讓對方連翻牌中 Q 或 9 的機會都沒有。拿 KJo 推比跟注只多 0.001bb，挑哪種牌留下才會影響這個分配。'
        ],
        chart:{
          label:'大盲面對 BTN 開池，先推比平跟多賺多少',unit:'bb',colors:null,
          rows:['QJs','KJo','KJs'].flatMap(h=>[12,14].map(d=>[
            h+' · '+d+'bb',gap('c'+d+'-BB-BTN',h,'RAI','C')
          ])),
          insight:'KJs 兩桌都想跟，QJs 到 14bb 才改跟。若大盲連 KJs 都拿去推，BTN 的弱 K 跟注全下時會遇到更多同點數的大踢腳。',
        },
      },
      nineOrEight,
    ],
    rule:'跟注全下率的分母只包括先加到 2bb 的牌。先看哪些牌從直接推改成開池，再用還要補的金額判斷哪些能跟注全下。',
    transfer:'12bb 如果把 K8o 換成 KJs，面對同一筆全下還要棄牌嗎？',
    resolution:'這次跟注比棄牌多賺 1.937bb。價格不變，踢腳和同花潛力都變了。別忘了 KJs 約四分之三在第一輪就推，只有先開到 2bb 的約 1.06 組會遇到這個選擇。',
  },
  {
    id:'three-pair-split',title:'大盲 3bet 之後，BTN 的 33 能推回去，卻不能跟注全下？',focus:'33',
    tags:['Chip EV','BTN','BB','3bet','4bet','30bb','35bb','50bb'],
    nodeIds:[facingEight,buttonCalls[0],...bigBlind,'c30-BTN-BB3','d50-BTN-BB-3','d30-BTN-BB-3jam',buttonCalls[1],facingEight+'-RAI'],
    intro:'35bb，BTN 開到 2.2bb，小盲棄牌。大盲若加到 8.8bb，BTN 拿 33 會直接推回去。大盲若直接推 35bb，同一手 33 卻要棄牌。最後再坐到大盲，看看拿 A9o 加到 8.8bb，遇到反推還願不願意跟注。',
    question:'兩家最後都可能放進 35bb，為什麼由誰先推，結果會差這麼多？',
    feedback:'大盲有兩個尺寸可選。大盲加到 8.8bb 和直接推，帶進來的牌不同。拿 33 面對較小的加注，還可以再讓對手做一次選擇。',
    sections:[
      {
        title:'大盲較少直接推，原本那批牌去哪裡了？',
        paragraphs:[
          '先從大盲看。固定 BTN 開池、小盲棄牌，30bb、35bb、50bb 分別開到 2.1、2.2、2.3bb。每個深度，大盲都能跟、加一個留有後手的尺寸，或直接推。',
          '把中間的 35bb 放回來比較。大盲約 11.7% 加到 8.8bb，約 7.2% 全下。兩種加注合計約 18.9%，和 30bb 的 18.6% 很接近。若只複習大盲推多少，會漏掉不少仍然願意主動加注的牌。',
          '以 AKo 為例。30bb 約一半推、一半加到 8.2bb。35bb 全部加到 8.8bb。再換成 AA，兩個深度都只選留有後手的尺寸。看到大盲沒推，仍需要替最強的幾手牌留位置。',
        ],
        chart:{
          label:'BTN 開池後，大盲兩種 3bet 各占多少？',unit:'%',colors:['raise','jam','raise','jam'],
          rows:[[bigBlind[0],'R8.2'],[bigBlind[2],'R9.8']].flatMap(([id,code])=>[
            [nodes[id].depth+'bb 加注',rate(id,code)],[nodes[id].depth+'bb 全下',rate(id,'RAI')],
          ]),
          insight:'50bb 還有約六分之一的牌會 3bet，其中多數改成加到 9.8bb。同一個深度的兩種加注都用大盲面對開池的全部手牌作分母，比例可以直接相加。',
        },
      },
      {
        title:'哪些口袋對比較早從全下改成一般 3bet？',
        paragraphs:[
          '從 TT 開始。30bb 面對 2.1bb，全下比加到 8.2bb 多 0.111bb。到了 35bb，TT 改成加到 8.8bb 更好。若 BTN 跟，底池會有 19.1bb，後手還有 26.2bb。',
          '假設翻牌是 9、5、2。TT 可以繼續向比較小的對子拿價值，77 卻已經要考慮對方有沒有 9。口袋對越小，翻牌上越容易出現比自己大的牌。能讓對手的兩張高牌直接棄牌，對 77 就更有吸引力。',
          '同樣在 35bb，99 混用兩個尺寸，兩邊都是 3.885bb。77 則全部推。到了 50bb，77 還有約 78% 會推，但推和加到 9.8bb 只差 0.003bb，已經接近收斂誤差。',
        ],
        chart:{
          label:'大盲加到 8.2bb 或 8.8bb，比直接推多賺多少？',unit:'bb',colors:null,
          rows:[['30bb TT',gap(bigBlind[0],'TT','R8.2','RAI')],
            ...['TT','99','77'].map(h=>['35bb '+h,gap(bigBlind[1],h,'R8.8','RAI')])],
          insight:'35bb 從 TT 往下看，先是加到 8.8bb 較好，接著兩邊打平，到了 77 則是推較好。這個順序能協助判斷大盲兩種尺寸各留下了哪些口袋對。',
        },
      },
      {
        title:'大盲加到 8.8bb，BTN 怎麼分成跟、推、棄牌？',
        paragraphs:[
          '換成 BTN。現在只要補 6.6bb 就能在有位置的情況下看翻牌。先把棄牌當成零，分別比較跟注和 4bet jam，看看是哪些手牌不想只跟。',
          '33 跟進去，翻牌若是 9、6、4，對手任一張配對都能反超。推回去能把一部分有機會反超的牌趕走。只跟注比棄牌少 0.258bb，推卻比棄牌略好，這是它會拿來再加的理由。',
          '98s 遇到不同牌面有更多方式繼續。例如翻出 T、7、2，兩頭都能補順，還能看大盲先做什麼。K8o 既少了同花和連張的可能，配到 K 又容易輸給更好的 K，直接棄牌。',
        ],
        chart:{
          label:'35bb 大盲加到 8.8bb，BTN 各行動比棄牌多多少？',unit:'bb',colors:['call','jam','call','jam','call'],
          rows:[['33','C'],['33','RAI'],['98s','C'],['98s','RAI'],['K8o','C']].map(
            ([h,a])=>[h+(a==='C'?' 跟':' 推'),ev(facingEight,h,a)]),
          insight:'33 推回去只比棄牌多 0.013bb，關鍵是別把平跟當成便宜的折衷。98s 恰好相反。K8o 即使改推也少賺 1.674bb，兩條路都不划算。',
        },
      },
      {
        title:'大盲若先推，哪幾手要改變計畫？',
        paragraphs:[
          '這次大盲直接推 35bb，BTN 還要補 32.8bb，跟完底池 71.5bb。BTN 沒有機會再讓大盲棄牌，打平就需要約 45.9% 的攤牌勝率。',
          '大盲推的牌裡，66、77、88 在這個深度都是完整六組。33 遇到這些牌很難反超。拿 AJo 則仍有兩張高牌可追，還能壓制大盲會推的 ATo。',
          '回頭對照 30bb 和 50bb。30bb 面對 8.2bb、50bb 面對 9.8bb，BTN 都棄牌近一半。平跟從約 36% 增加到 42%，全下就少了。若大盲直接推，BTN 能跟注全下的反而從約 28% 減到 18%。',
          '換成 22，大盲加到 8.8bb 時 BTN 約 94% 棄牌，直接推只比棄牌多 0.001bb。大盲直接推時，22 跟注卻虧約 5.17bb。跟 33 最相似的地方，是兩手平跟 8.8bb 都不划算，並非兩手都該反推。'
        ],
        chart:{
          label:'大盲直接推 35bb，BTN 跟注全下相對於棄牌',unit:'bb',colors:'call',
          rows:['33','98s','AJo'].map(h=>[h,ev(buttonCalls[0],h,'C')]),
          insight:'33 從能推回去變成不能跟注全下，98s 也失去便宜看翻牌的機會。AJo 卻可以跟注全下，面對 8.8bb 時也願意主動推，同一套判斷不會讓每手牌都換動作。',
        },
      },
      {
        title:'33 反推，能否讓大盲兩張高牌都棄牌？',
        paragraphs:[
          '大盲加到 8.8bb 後，BTN 推回去。大盲再補 26.2bb 分 71.5bb，門檻約 36.6%。現在 A9o、KJo 棄牌，ATo 和 KQo 卻會跟。四手對 33 都有兩張高牌，選擇的差別要看它們各自對上 BTN 整段全下範圍能分到多少。',
          '大盲原本挑了約 3.48 組 A9o 和 1.08 組 KJo 加注，33 一張都沒擋。若對手習慣用這兩手平跟，等他真的加到 8.8bb 時，33 能靠反推打掉的牌就少了約四組半。'
        ],
        chart:{
          label:'大盲加到 8.8bb 遇到反推，跟注比棄牌多賺多少？',unit:'bb',colors:null,
          rows:['A9o','ATo','KJo','KQo'].map(h=>[h,ev(facingEight+'-RAI',h,'C')]),
          insight:'這裡能讓部分兩張高牌棄牌，卻不能一概認為 A high 和 K high 都會棄牌。只差一級踢腳，決策就翻過來了。',
        },
      },
      moreThrees,
    ],
    rule:'看對方加到哪裡，先還原他選進這個尺寸的範圍。還能再加就把棄牌收益算進來，已經全下就只算跟注成本和攤牌勝率。',
    transfer:'把 33 降成 22，遇到 8.8bb 還要每次都推回去嗎？',
    resolution:'22 約九成四直接棄牌，推比棄牌僅多 0.001bb。兩手最一致的地方是平跟都不划算。若大盲先推，22 跟注比棄牌少了 5.171bb，更不該勉強跟注全下。',
  },
  {
    id:'three-jack-ten',jamStudy:'jam/50/BTN/BB/KQs/omit/AQo',title:'大盲推 50bb，為什麼 BTN 拿 JTs 跟注全下比 KQs 賺？',focus:'JTs',
    tags:['Chip EV','BTN','BB','3bet','阻擋牌','攤牌勝率','35bb','50bb'],
    nodeIds:[buttonCalls[1],buttonCalls[0],bigBlind[2],bigBlind[1]],
    intro:'50bb，BTN 開到 2.3bb，小盲棄牌，大盲全下。拿 KQs 和 JTs，兩手都是同花連張，KQs 的兩張牌還各高了兩級。遇到這一推，反而是 JTs 跟注全下時表現更好。',
    question:'什麼樣的全下範圍，會讓一手 J high 比 K high 更好跟注全下？',
    feedback:'要看高牌有沒有機會幫自己贏。對方拿 AJo，JTs 的 J 可能讓自己配到第二好的牌。換成對方拿 AQo，麻煩就落在 KQs 的 Q 上了。先確認這兩種對手各有多少。',
    sections:[
      {
        title:'先把兩手牌放在同一個價格下比較',
        paragraphs:[
          '35bb，BTN 開到 2.2bb，遇到大盲全下要補 32.8bb。換到 50bb，開到 2.3bb 之後要補 47.7bb。每個深度裡，兩手牌要補的籌碼完全一樣。',
          '50bb 最後底池是 101.5bb。拿 JTs 補 47.7bb，平均多賺 0.93bb，等於分回 48.63bb，推算勝率約 47.91%。KQs 平均分回 47.676bb，勝率約 46.97%，剛好在打平需要的 47% 附近。',
          '這裡有個容易看錯的地方。50bb 的 KQs 在解裡約 18% 仍會跟注，跟注卻比棄牌略差。兩者差距很小，可能受求解收斂誤差影響。這一手可以當成跟注全下邊界。',
        ],
        chart:{
          label:'BTN 面對大盲全下，跟注比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:buttonCalls.flatMap(id=>['JTs','KQs'].map(h=>[nodes[id].depth+'bb '+h,ev(id,h,'C')])),
          insight:'35bb 的 KQs 比 JTs 多賺約 1.74bb，到了 50bb 反而是 JTs 領先約 0.95bb。兩手在同一桌的跟注成本相同，名次互換要從對手的牌找原因。',
        },
      },
      {
        title:'大盲的全下範圍裡，少了哪些高牌？',
        paragraphs:[
          '大盲面對 BTN 開池，35bb 約 7.2% 直接推，50bb 剩約 2.1%。先不指定 BTN 手上的花色，從大盲自己的範圍看 AJo 和 AQo 各有幾組推。',
          '再加一手 ATo。35bb 大盲會拿約 8.22 組推，50bb 全部離開全下範圍。對 JTs 而言，遇到 AJo 配到 J 會受壓制，遇到 ATo 配到 T 也有一樣的問題。這兩批對手都少了。',
          '口袋對仍在。50bb 的 88、77 合計還有約 9.84 組推。JTs 和 KQs 對它們都有兩張高牌。K 高的優勢，在這些特定對局裡就沒那麼明顯。',
        ],
        chart:{
          label:'大盲拿來全下的 offsuit broadway，未扣 BTN 底牌',unit:' 組',colors:'jam',
          rows:['AJo','AQo'].flatMap(h=>bigBlind.slice(1).map(id=>[nodes[id].depth+'bb '+h,handCombos(id,h,'RAI')])),
          insight:'兩手都少推，但 AJo 從十二組降到約 1.9 組，AQo 還有五組以上。原本 JTs 容易被壓制的對局，到了 50bb 變得相對少見。',
        },
      },
      {
        title:'拿到 KQs，擋住一些 AQo 還不夠嗎？',
        paragraphs:[
          '十二種 AQo 裡，會用到你手上那張 Q 的有三種。拿 KQs 可以把大盲約 5.46 組推的 AQo 減到約 4.1 組。拿 JTs 擋不到 AQo，但配到 J 或 T 都有機會反超。',
          '把單一對局拿出來，扣掉不可能同時出現的底牌，再模擬發完五張公共牌。可以看到，少碰到一部分 AQo 是 KQs 的優勢，真碰到了卻是 JTs 優勢比較大。',
          '同樣的比較換到 AJo，JTs 會擋掉對方三種不同花的 AJ，碰到剩下那些時卻比較吃虧。阻擋效應改變遇到某手牌的次數，受壓制的程度則影響遇到時能拿回多少。',
        ],
        chart:{
          label:'只對上一種手牌時，BTN 的模擬攤牌勝率',unit:'%',colors:null,
          rows:versusBroadways(),
          insight:'對 AJo，KQs 多約 11%。換成對 AQo，JTs 反過來多約 11%。這是兩兩對局的模擬，整體跟注全下仍要回到第一張圖，連其他牌一起看。',
        },
      },
      {
        title:'換成大盲自己推，被跟注時需要領先嗎？',
        paragraphs:[
          '50bb，你在大盲拿 77，底池有 4.8bb。你推，BTN 棄牌，你就直接拿下底池。想知道 BTN 跟注時你能分到多少，先扣掉手上的兩張 7，再按 BTN 拿每手牌跟注全下的組合數加權。',
          '照這個方法估算，77 被跟注時大約能分到 43%。大盲還要放進 49bb，跟完底池 101.5bb。被跟注時平均只能拿回約 43.5bb，光靠這個結果不划算。把直接收池也算進來，原解裡的全下卻比棄牌多賺 2.279bb。',
          '換成 88，被跟注時多了一種能壓制的口袋對。BTN 的 77 每次都跟注全下。大盲自己也拿 77，對上這手牌平均只能分一半。大盲拿 88 能大幅領先，還一張 7 都沒擋到。',
        ],
        chart:{
          label:'50bb 大盲全下，BTN 跟注時大盲的估計勝率',unit:'%',colors:null,
          rows:['77','88','AQo'].map(h=>[h,percent(opposition(nodes[buttonCalls[1]],h).find(g=>g.code==='C').eq)]),
          insight:'這張圖只看 BTN 跟注的情況，按手牌組合的權重做獨立模擬，估算大盲的攤牌勝率。大盲拿 77 推的 EV 也算進了 BTN 棄牌時贏下的底池，所以不能只靠這個 EV 倒推勝率。',
        },
      },
      {
        title:'50bb 大盲的全下範圍，中間有個缺口',
        paragraphs:[
          '若大盲拿 77、88 推，又偶爾拿 22、33 推，中間的 55、66 呢？兩手都不推。66 約九成加到 9.8bb，55 卻約四分之三只跟。面對加深的籌碼，這兩手連離開全下範圍後的去處都不一樣。',
          'JTs 和 KQs 都沒擋到這些口袋對。對手若習慣把 55、66 也一起推，這兩手同花高牌都多出能靠兩張高牌反超的對局。還要看換掉的是哪些 Ax，才知道原本的排名會不會再反轉。'
        ],
        chart:{
          label:'大盲面對 BTN，拿這三對推的組數',unit:' 組',colors:'jam',
          rows:['33','66','77'].flatMap(h=>bigBlind.slice(1).map(id=>[
            h+' · '+nodes[id].depth+'bb',handCombos(id,h,'RAI')
          ])),
          insight:'35bb 圖裡三手都推滿六組，50bb 只剩兩端。看到對手偶爾推小對，不能順手把所有更大的對子填進去。'
        },
      },
      exchangeBroadways,
    ],
    rule:'比較兩手跟注全下牌，先找它們各自怕的對手，再看這些對局在全下範圍裡占多少。換成主動推的人，還要把直接收池的收益算進來。',
    transfer:'如果大盲在 50bb 也常拿 AJo、ATo 推，還能直接套用這裡的排名嗎？',
    resolution:'這兩手都更容易壓制 JTs。若它們取代原本推的 AQo，KQs 相對會改善。至於是否足以換回排名，得先知道多了幾組，又少了哪些牌。',
  },
  {
    id:'three-hijack-price',title:'小盲的 3bet 變便宜，HJ 拿 T9s 和 ATo 都能多跟嗎？',focus:'T9s',
    tags:['Chip EV','HJ','SB','3bet','4bet','同花連張','35bb','40bb','50bb'],
    nodeIds:[hijack[1],hijack[0],hijack[2],...smallBlind,'d50-HJ-SB-2',...hijack.slice(0,2).map(id=>id+'-RAI')],
    intro:'HJ 開池，CO 和 BTN 都棄牌，小盲 3bet，大盲也棄牌。35bb 的小盲加到 8.3bb，40bb 卻只加到 7.8bb。手上多了 5bb，看翻牌還變便宜了。',
    question:'HJ 的整體平跟率從約 38% 升到 51%，多出來的跟注是哪些牌？',
    feedback:'可以先找原本剛好能跟的牌。35bb 的 T9s 補 6.1bb 平跟和棄牌幾乎各半，40bb 則全部跟注。ATo 卻往相反方向走，從全部跟注變成一半棄牌。兩手看到的價格一樣，翻後想遇到的對手不同。',
    sections:[
      {
        title:'HJ 看翻牌便宜了多少？',
        paragraphs:[
          '35bb 開到 2.2bb，遇到 8.3bb 要補 6.1bb。此時底池 12.5bb，跟完 18.6bb。把 6.1 除以 18.6，這次補的籌碼占跟完底池約 32.8%。',
          '40bb 自己先開到 2.3bb，小盲卻只加到 7.8bb。這次補 5.5bb，跟完有 17.6bb。除了少補 0.6bb，兩家翻牌還各有 32.2bb，HJ 每一街又都能等小盲先行動。',
          '到了 50bb，小盲加到 9.2bb，這個比例又上升。這三組解各自只提供一個非全下的 3bet 尺寸，能看出 HJ 遇到不同價格時怎麼回應，無法判斷小盲同時有三個尺寸時最喜歡哪一個。',
        ],
        chart:{
          label:'HJ 這次補的錢，占跟完底池的比例',unit:'%',colors:null,
          rows:byDepth(hijack,id=>potShare(id)),
          insight:'40bb 的相對價格最低，跟完仍然要打翻牌。這個百分比可以比較入場成本，若直接把它當成攤牌勝率門檻，就漏算後面三條街還要做的決定。',
        },
      },
      {
        title:'同樣少補 0.6bb，哪一手真正受惠？',
        paragraphs:[
          '拿 T9s，先想像翻出 J、8、2。小盲如果過牌，HJ 可以跟著過，免費看一張有機會補順的轉牌，也可以下注，嘗試讓一些目前領先的高牌棄牌。',
          '換成 ATo，最直覺的改善是配到 A。可是一旦小盲的 3bet 範圍裡有很多 AJ、AQ、AK，翻到 A 時面對第二槍，反而有機會輸更多。踢腳的差距會一路影響後面的跟注。',
          '再看 98s。35bb 只有約 7% 會跟，40bb 全部跟注，乍看改變得比 T9s 還多。實際上兩次跟注相對棄牌分別只有負 0.001bb 和正 0.004bb，差距接近收斂誤差。',
        ],
        chart:{
          label:'HJ 跟小盲的 3bet，比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:['T9s','ATo'].flatMap(h=>hijack.slice(0,2).map(id=>[nodes[id].depth+'bb '+h,ev(id,h,'C')])),
          insight:'40bb 的 T9s 跟注能多賺約 0.21bb，ATo 卻回到跟、棄牌打平。看完價格，再查小盲原本會推的高牌，有哪些現在只加到 7.8bb。',
        },
      },
      {
        title:'小盲多帶了哪些會壓制 ATo 的牌？',
        paragraphs:[
          '先看 AQo。35bb 的小盲拿到 AQo 直接推，所以 HJ 遇到 8.3bb 時不會碰上這手牌。到了 40bb，小盲把三成 AQo 分到 7.8bb，十二組裡有 3.6 組進來了。',
          'AJo 也有類似變化。35bb 還分成跟注、加到 8.3bb 和推，40bb 已經不推，約有三分之二用 7.8bb。這會影響 HJ 拿 ATo 進翻牌後，配到 A 時能對多少較弱的牌拿價值。',
          'HJ 手上有一張 A，會把小盲可能的 AQo 從十二組減到九組。把三成的 3bet 比例乘回去，約有 2.7 組。擋掉一部分有幫助，剩下的仍比 35bb 的零組多。',
        ],
        chart:{
          label:'小盲選擇非全下 3bet 的組合，未扣 HJ 底牌',unit:' 組',colors:'raise',
          rows:['AJo','AQo'].flatMap(h=>smallBlind.map((id,i)=>[nodes[id].depth+'bb '+h,handCombos(id,h,['R8.3','R7.8'][i])])),
          insight:'兩手不同花大 A 合計從約 4.5 組變成 11.3 組。這提供一個便宜卻不利於 ATo 的具體原因。兩桌連碼量和其他手牌都在變，不能把全部差距歸給這兩手。',
        },
      },
      {
        title:'有一張 A，乾脆改成 4bet 呢？',
        paragraphs:[
          '40bb 的 HJ 還能加到 14bb 或直接推。先換一手 A5s，它同樣擋到部分大 A，有同花和小順子的機會。三個繼續玩的選項都拿來跟當下棄牌比較。',
          '加到 14bb，小盲只要再補 6.2bb 就能打 30bb 的底池。若 HJ 直接推，小盲卻得再放 32.2bb。拿 A5s 想打掉小盲更好的高牌，得先看這兩個尺寸給他的跟注價格差多少。',
        ],
        chart:{
          label:'40bb HJ 拿 A5s，面對小盲加到 7.8bb',unit:'bb',colors:['call','raise','jam'],
          rows:[['跟注','C'],['加到 14bb','R14'],['全下','RAI']].map(([label,a])=>[label,ev(hijack[1],'A5s',a)]),
          insight:'A5s 推和跟只差 0.004bb，加到 14bb 卻比棄牌還差。這個尺寸確實有納入求解，只是 HJ 整體都沒有使用。ATo 若直接推，同樣比棄牌少賺 0.374bb。',
        },
      },
      {
        title:'A5s 想讓更好的 A 棄牌，實際上能推走哪一手？',
        paragraphs:[
          '先把 ATo 和 AJo 分開。小盲拿 ATo 加到 8.3bb 或 7.8bb，遇推都棄牌。AJo 在 35bb 卻還願意跟注。到了 40bb 要補 32.2bb 打 82bb，小盲這才連 AJo 都棄牌。',
          '沿用 HJ 拿 A5s 的情況。扣掉一張 A，小盲還有九組 AJo，約 64.5% 會加到 7.8bb。這將近六組本來能靠踢腳壓住 A5s，現在可以直接讓對手棄牌。再往上到 AQo，剩下約 2.7 組卻都會跟注。'
        ],
        chart:{
          label:'小盲先做非全下 3bet，再跟注 HJ 的全下比棄牌多賺多少',unit:'bb',colors:null,
          rows:['AJo','ATo'].flatMap(h=>hijack.slice(0,2).map(id=>[
            h+' · '+nodes[id].depth+'bb',ev(id+'-RAI',h,'C')
          ])),
          insight:'AJo 很適合檢查這一推的前提。若小盲到 40bb 仍拿它跟注全下，A5s 少了棄牌收益，還得在落後的情況下攤牌。'
        },
      },
      afterFlat,
    ],
    rule:'3bet 變便宜時，先找有位置又能靠多種牌面改善的手。想多跟一手不同花高牌，還要查清楚對手新放進來的高牌會不會壓制它。',
    transfer:'50bb 再看 T9s。跟注占底池的比例已經比 35bb 高，應該退回一半跟、一半棄牌嗎？',
    resolution:'50bb 跟注仍比棄牌多賺 0.37bb，這裡全部跟注。兩家跟完各有 40.8bb，HJ 能在有位置的情況下繼續打。只拿入場價格排序，會把這手牌的順序排反。',
  },
  {
    id:'three-hijack-sizes',title:'40bb 大盲加到 14bb，HJ 原本會跟的牌去哪了？',focus:'JJ',
    tags:['Chip EV','HJ','BB','3bet','4bet','40bb','加注尺寸'],
    nodeIds:[sizes[1],sizes[0],'c40-BB-HJ',...sizes.map(id=>id+'-RAI')],
    intro:'這次把位置和籌碼都固定。40bb，HJ 開到 2.3bb，其他人都棄牌到大盲。同一組解裡，大盲約 5.9% 加到 9.3bb，約 4.1% 加到 14bb。兩個尺寸都常見，HJ 的應對卻差很多。',
    question:'大盲加得更大，HJ 的跟注少了將近 30%。都是因為價格太貴，乾脆棄牌嗎？',
    feedback:'一部分會棄牌，也有一部分索性推回去。拿 AJo、JJ 和 AA 各走一次，會看到三種完全不同的處理。先算大盲多加的 4.7bb 怎麼改變翻牌底池。',
    sections:[
      {
        title:'跟注之後，還有多少籌碼留到翻牌？',
        paragraphs:[
          '大盲加到 9.3bb，HJ 再補 7bb，兩人進翻牌時底池 20.1bb，後手各 30.7bb。換成大盲加到 14bb，HJ 要補 11.7bb，底池 29.5bb，後手卻只剩 26bb。',
          '這多出來的 4.7bb 有兩個效果。小對子和同花連張要花更多錢看翻牌，真中了，還能從對方身上贏到的額外籌碼也變少。跟到 14bb 的那一桌，翻牌甚至不用下注一個底池就能全下。',
          '先看 HJ 整體怎麼調。棄牌率從約 44.6% 增到 66.8%，多了約 22%。另有約 7% 進了全下。面對 9.3bb 還有不到 0.1% 加到 17bb，面對 14bb 只剩推這個回加選項。',
        ],
        chart:{
          label:'大盲 3bet 之後，HJ 整體跟注和全下的比例',unit:'%',colors:['call','call','jam','jam'],
          rows:[['跟','C'],['推','RAI']].flatMap(([label,code])=>sizes.map((id,i)=>[
            label+' · '+sizeNames[i],percent(nodes[id].actions.find(a=>a.code===code).freq),
          ])),
          insight:'對上 9.3bb，HJ 的平跟超過全下四倍。換成 14bb，全下已經比平跟更常見。要知道哪些牌值得主動推，先看大盲願意用哪一批牌加得這麼大。',
        },
      },
      {
        title:'大盲加到 14bb，最強的牌就更多嗎？',
        paragraphs:[
          '先找 AA 和 KK。這兩手都只加到 9.3bb，AKs 和 AQs 也是。再把 AK 和 AQ 改成不同花，卻有大半選了 14bb。光看尺寸很難猜到這樣的分配。',
          '以 AKo 為例，兩張高牌沒有配到翻牌時，大盲得先行動。在這組解裡，加大時 HJ 更常棄牌，被跟後也能在後手不到一個底池的情況下決定要不要把籌碼推完。',
          '換成 AKs，翻牌即使沒配到頂對，也有機會拿到最大的同花聽牌。後手深一點，還能在成牌時多拿一些價值。這是理解兩手打法差異的一個角度。AKo 加到兩個尺寸只差 0.001bb，解裡常用 14bb 不代表換小就損失很多。',
        ],
        chart:{
          label:'大盲拿來 3bet 的 offsuit broadway，未扣 HJ 底牌',unit:' 組',colors:'raise',
          rows:['AKo','AQo'].flatMap(h=>['R9.3','R14'].map((a,i)=>[h+' · '+sizeNames[i],handCombos('c40-BB-HJ',h,a)])),
          insight:'14bb 這邊光是 AKo 和 AQo 就超過二十組。要是 HJ 拿 AJo，翻到 A 時很容易碰上更好的踢腳。投入更多籌碼看翻牌，還更常碰上這兩手不同花大 A。',
        },
      },
      {
        title:'原本全部跟注的 AJo 和 T9s，為什麼都改棄牌？',
        paragraphs:[
          'AJo 在 9.3bb 那邊能碰到一些 ATo、A9o。大盲拿這兩手都不會加到 14bb。換大尺寸後，原本同樣配到 A 還能向較差踢腳拿價值的對局少了，剛才看到的 AK 和 AQ 卻很多。',
          'T9s 面對的是另一個問題。它常要靠聽牌繼續，若只配到一個 9，還可能撞上大盲加到 14bb 的 TT、JJ 或 QQ。現在翻牌底池已比後手大，很快就要決定是否補完剩下的 26bb。',
          '同花連張也不能整排拿掉。JTs 遇到 14bb 約兩成跟、八成推，跟和推都比棄牌多賺約 0.82bb。兩個動作只差 0.003bb。實戰拿 JTs，跟或推都可以，像 T9s 一樣直接棄牌才會損失一大截 EV。',
        ],
        chart:{
          label:'HJ 跟注比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:['AJo','T9s'].flatMap(h=>sizes.map((id,i)=>[h+' · '+sizeNames[i],ev(id,h,'C')])),
          insight:'面對 9.3bb，兩手都跟。換成 14bb，兩手跟注都跌到零以下。改推也救不回來，AJo 推比棄牌少 0.715bb，T9s 少 1.513bb。',
        },
      },
      {
        title:'為什麼 JJ 轉去推，AA 還是跟？',
        paragraphs:[
          '面對大盲的 AKo、AQo，JJ 目前領先，但任何一張 A 都可能讓它落後。直接推能先收池，或逼兩張高牌補完籌碼才看公共牌。換成 AA，兩張高牌配到一對也很難反超，反而有機會繼續跟注。',
          '再看大盲怎麼跟注全下。面對 HJ 全下，加到 14bb 的 AKo、AQo 都跟注全下，約 4.98 組 99 和 4.38 組 TT 也都跟注全下。換句話說，JJ 還能收到兩種更小對子的錢。',
          '換成 88，同樣這批 99 和 TT 卻全都壓著自己。跟到 14bb 仍比棄牌多賺 0.73bb，既能看翻牌，也保留了面對大盲再下注時棄牌的空間。',
        ],
        chart:{
          label:'HJ 從平跟改成直接推，EV 怎麼變？',unit:'bb',colors:null,
          rows:[['JJ · 9.3bb',gap(sizes[0],'JJ','RAI','C')],
            ...['JJ','88','AA'].map(h=>[h+' · 14bb',gap(sizes[1],h,'RAI','C')])],
          insight:'JJ 從幾乎全部跟注變成全部直接推，面對 14bb 改推多賺 0.763bb。AA、88 則仍然全部跟注，一手歡迎對手留下，一手更擔心把底池造大時遇到的口袋對。',
        },
      },
      {
        title:'對手會拿多少組比 JJ 小的口袋對跟注？',
        paragraphs:[
          '大盲的 99 和 TT 都會跟到全下，但先加到 9.3bb 的合計只有約 2.64 組，選 14bb 卻有 9.36 組。HJ 拿 JJ，這六組多的差距完整保留。換成 HJ 拿 TT，對手能拿的 TT 就只剩一組，碰上也多半分池。',
        ],
        chart:{
          label:'HJ 拿 JJ 反推，大盲從兩種尺寸各帶幾組跟注全下？',unit:' 組',colors:'call',
          rows:['99','TT','AQo'].flatMap(h=>sizes.map((id,i)=>[
            h+' · '+sizeNames[i],handCombos(id+'-RAI',h,'C')
          ])),
          insight:'面對較大的加注，JJ 有更多小對可以收，卻沒有多撞上 AA、KK。在這桌把尺寸大直接解讀為更強，反而會錯過價值。'
        },
      },
      blindTraps(sizes,sizeNames),
    ],
    rule:'看到大尺寸，先算跟完還剩多少，再把對手會用這個尺寸的牌分成高牌和口袋對。考慮從跟注改成全下，就再問一遍，對方願意跟到底的牌，有哪些是自己領先的？',
    transfer:'如果實戰對手習慣用 AA、KK 加到 14bb，JJ 還能照推嗎？',
    resolution:'這組解的 AA 和 KK 都在較小的尺寸。把它們放進 14bb，JJ 全下被跟注時會多碰到兩種更大的口袋對。還得看它們取代哪些牌，才知道是否值得改跟。',
  },
  {
    id:'three-lojack',title:'100bb 都加到 8bb，LJ 的 KJs 怎麼越碰到後位越少 4bet？',focus:'KJs',
    tags:['Chip EV','LJ','HJ','CO','BTN','3bet','4bet','阻擋牌','100bb'],
    nodeIds:[...lojack,...inPosition,facingFour[0],facingFour[2]],
    intro:'100bb，LJ 開到 2.3bb。分三桌看，第一桌是 HJ 加到 8bb，第二桌換 CO，第三桌輪到 BTN。其他人都棄牌回 LJ。三桌看翻牌都要補 5.7bb，翻後也都是 LJ 先行動。',
    question:'對手越靠近 BTN，LJ 整體越常加到 21bb，為什麼 KJs 卻越常只跟？',
    feedback:'把同一張策略表放大看，範圍和單一手牌可以往不同方向走。LJ 有更多牌能拿來回加，KJs 則更常留在平跟範圍裡。',
    sections:[
      {
        title:'同一個尺寸，KJs 有幾組繼續加？',
        paragraphs:[
          'LJ 開池的 KJs 有完整四組。面對 HJ 約有 2.9 組加到 21bb，面對 CO 剩 1.86 組，對上 BTN 只剩 1.06 組。其餘全部跟到 8bb，沒有哪一桌會把它棄牌。',
          '再把所有牌放回來。LJ 面對這三個位置，加到 21bb 的整體比例從約 14.7% 升到 15.8%，再到 16.2%。光是看整體變化，會很難預料 KJs 的走向。',
          '看看誰分走回加的角色。JTs 面對 HJ 約 17.5% 加到 21bb，對 CO 有 25.5%，對 BTN 則有 35.5%。同樣有一張 J，換張搭配的牌，分配方向就反過來了。',
        ],
        chart:{
          label:'LJ 拿 KJs，面對各位置 3bet 再加到 21bb 的比例',unit:'%',colors:'raise',
          rows:lojack.map((id,i)=>['對 '+seats[i],rate(id,'R21','KJs')]),
          insight:'從 HJ 換成 BTN，少了約 1.84 組 KJs 回加，這些牌全去了平跟。要解釋它為什麼更願意看翻牌，先檢查對手哪些牌會在 K high 和 J 高牌面壓著它。',
        },
      },
      {
        title:'對手 3bet 的比例明明差不多，牌也差不多嗎？',
        paragraphs:[
          'LJ 開池後，HJ 約 7.9% 加到 8bb，BTN 約 8.3%。相差不到 0.5%。先挑兩手比 KJs 踢腳更大的牌，看它們各自有多少會進入 3bet。',
          'HJ 平跟之後，後面還有 CO、BTN 和兩個盲位能再加注。BTN 平跟只剩兩個盲位，而且翻後一定最後行動。以 KQo 為例，HJ 平跟約 36%，BTN 約 72%。同一手牌能留在平跟裡，對方的 3bet 就少了一批較好的 K。',
          '再看兩邊的口袋對。AA、KK 都全加，QQ 到 55 的加注率隨牌力下降而逐級降低，這一段就很接近線性。可是一換成不同花高牌，HJ 拿 KQo 反而比 AJo 常加，不能用口袋對的順序去猜整段 3bet。',
        ],
        chart:{
          label:'對手加到 8bb 的手牌組合，未扣 LJ 底牌',unit:' 組',colors:'raise',
          rows:['KQo','AJo'].flatMap(h=>[0,2].map(i=>[seats[i]+' '+h,handCombos(inPosition[i],h,'R8')])),
          insight:'KQo 配到 K 會壓住 KJs，AJo 配到 J 也一樣。BTN 較少拿這兩手牌加注，卻有更多 87s 加到 8bb。差異藏在範圍內容裡。',
        },
      },
      {
        title:'少碰到高踢腳，平跟究竟多賺多少？',
        paragraphs:[
          '假設翻牌是 K、7、2，小盲和大盲都已經棄牌。LJ 拿 KJs 過牌，對手下注。若對手 KQ 和 AK 很多，翻牌和轉牌都跟注，容易輸掉兩筆下注。拿到頂對 K，要先看對手會拿哪些踢腳連打兩街。',
          '把所有可能的翻牌都算回來，KJs 跟 HJ 比棄牌多 0.963bb，跟 BTN 多 1.397bb。JTs 的跟注價值反而略降。剛才比較的兩類牌能解釋部分差異，另有口袋對、同花牌和翻後打法同時改變。',
          '還有一點。HJ 加到 8bb 後，LJ 拿 KJs 回到 21bb，比平跟多賺 0.001bb。面對 BTN 則少 0.003bb。兩桌的跟注和回加都非常接近。差距可能含收斂誤差，不必為了剛才的混合比例做過細的調整。',
        ],
        chart:{
          label:'LJ 跟到 8bb，相對於棄牌的 EV',unit:'bb',colors:'call',
          rows:['KJs','JTs'].flatMap(h=>[0,2].map(i=>[h+' 對 '+seats[i],ev(lojack[i],h,'C')])),
          insight:'同一筆跟注，換成對 BTN，KJs 增加 0.434bb，JTs 卻少了 0.058bb。要判斷手牌適合放進哪一邊，先看它留在跟注裡能得到什麼。',
        },
      },
      {
        title:'哪些差別值得直接改變決定？',
        paragraphs:[
          '換成 AJo。手上有 A，對方的 AA 就從六組減到三組。可是被跟進翻牌時，配到 A 還是可能輸給 AK 和 AQ，也沒有同花 A 的後續潛力。',
          '面對 HJ，AJo 不管跟或加到 21bb 都明顯不如棄牌。對上 BTN，這兩個選項才接近打平。即使如此，也只拿約一成跟、另一成回加，大部分仍然會棄牌。',
          '同樣在 LJ 面對 HJ 的 8bb，AJs 約 88% 平跟，剩下加到 21bb，沒有棄牌。跟注比棄牌多賺約 1.43bb。同樣是 AJ，多了同花潛力，要比較的是跟注或加注，已經不用考慮棄牌。'
        ],
        chart:{
          label:'LJ 拿 AJo，跟注或 4bet 比棄牌多多少？',unit:'bb',colors:['call','raise','call','raise'],
          rows:[0,2].flatMap(i=>[['對 '+seats[i]+' 跟',ev(lojack[i],'AJo','C')],['對 '+seats[i]+' 加',ev(lojack[i],'AJo','R21')]]),
          insight:'KJs 的問題是跟和加怎麼分，AJo 的問題是能不能繼續。對 HJ，拿 AJo 只因為擋到 AA 就回加，這一步仍會比棄牌少約 0.17bb。',
        },
      },
      {
        title:'回加到 21bb，能趕走多少踢腳比自己大的牌？',
        paragraphs:[
          'LJ 拿 KJs，HJ 加到 8bb 的 KQo 剩 7.68 × 9 ÷ 12 = 5.76 組。加上同樣扣過底牌的 AJo，共約 10.53 組。遇到 21bb 都棄牌。換 BTN，光是原本加注就只剩約 4.5 組，AJo 還有一部分會繼續。',
          'KJs 面對 HJ，不只跟進去更容易輸踢腳，回加還剛好能讓這些對手退出。對 BTN 這兩種誘因一起變小。如果實戰 HJ 已經少拿不同花高牌 3bet，就得回頭檢查這個差別還在不在。'
        ],
        chart:{
          label:'LJ 拿 KJs，回加到 21bb 後各讓幾組牌棄牌？',unit:' 組',colors:'fold',
          rows:['KQo','AJo'].flatMap(h=>[0,2].map(i=>{
            const n=nodes[facingFour[i]],r=n.hands[h];
            const fold=r.freq[n.actions.findIndex(a=>a.code==='F')];
            return [seats[i]+' '+h,+(r.reach*9/12*fold).toFixed(2)];
          })),
          insight:'兩手各剩九種合法花色。再乘上選 8bb 的比例和面對 21bb 的棄牌率，才能分開看到原本就沒加的牌和真的被迫棄牌的牌。'
        },
      },
      jackKicker(inPosition[0]),
    ],
    rule:'固定尺寸比較位置時，先查對手拿哪些牌加注，再看自己在平跟範圍裡的價值。最後用 EV 差決定哪些混合比例可以簡化。',
    transfer:'拿 AJs 對 HJ，是否也要像 AJo 那樣大多棄牌？',
    resolution:'AJs 跟到 8bb 仍比棄牌多 1.427bb，約 88% 會跟，剩下加到 21bb。同樣是 AJ，多了同花潛力，這次要分配的是跟與加，已經沒有棄牌。',
  },
  {
    id:'three-facing-twenty-one',title:'LJ 回加到 21bb，手上有 KQ 就值得繼續嗎？',focus:'KQo',
    tags:['Chip EV','LJ','HJ','CO','BTN','4bet','阻擋牌','100bb'],
    nodeIds:[...facingFour,...lojack,...inPosition,'br-d100-HJ-BTN-2-R8-F-F-R21','br-d100-CO-BTN-2-R8-F-F-R21',
      'br-d100-HJ-BTN-2-R8-F-F','br-d100-CO-BTN-2-R8-F-F'],
    intro:'100bb，LJ 開到 2.3bb，HJ 拿 KQo 加到 8bb，後面四家都棄牌，LJ 回加到 21bb。一張 K、一張 Q 各擋住一半的 KK、QQ，翻後還能等 LJ 先行動。這些理由夠跟嗎？',
    question:'擋到強牌，和自己能在這個底池裡贏多少，是同一件事嗎？',
    feedback:'先回想 HJ 為什麼會拿 KQo 加到 8bb。想讓其他人都棄牌，能減少對方手上的強牌組合是好事。現在 LJ 已經回加，得看他還有哪些牌，以及自己進翻牌後能怎麼打。',
    sections:[
      {
        title:'KQo 和 KQs，哪一手更常走到這裡？',
        paragraphs:[
          'LJ 開池後，HJ 拿 KQo 約 64% 會加到 8bb，KQs 卻只有 24.5%。再把組合乘回來，十二組不同花和四組同花的差別會更明顯。',
          'KQs 如果先平跟，即使後面又有人跟，還有機會做出很大的同花。KQo 則更希望讓後面幾家先棄牌，降低多人進翻牌的機會。這能幫助理解兩手選牌的差異。',
          '這些組合數只算到第一次 3bet，還沒乘上 LJ 回加的機率。下一步得換一個方向看，假設手上已經有這兩張牌，LJ 拿來回加的組合會剩多少？',
        ],
        chart:{
          label:'面對 LJ 開池，兩個位置加到 8bb 的 KQ',unit:' 組',colors:'raise',
          rows:[0,2].flatMap(i=>samples.slice(0,2).map(h=>[seats[i]+' '+h,handCombos(inPosition[i],h,'R8')])),
          insight:'兩個位置都拿更多不同花的 KQ 加注。這只能說明哪些牌會遇到 4bet，至於被回加後能不能跟，還得重新估算。',
        },
      },
      {
        title:'把兩張底牌扣掉，對方真的少了多少組？',
        paragraphs:[
          '回到 HJ。以 K♠️Q❤️ 和 K♠️Q♠️ 為例，兩手都拿走一張 K、一張 Q，讓 KK 和 QQ 各從六種組合降到三種。LJ 的六組 AA 卻一組都沒少。',
          '再乘上 LJ 的回加比例。他原本拿 3.69 組 KK 加到 21bb，兩手 KQ 都能擋掉其中約 1.85 組。差別出現在對方也拿 KQ 的時候，前者排除兩種同花 KQ，後者只排除黑桃這一種。',
          '拿 AJo 則可以直接讓 AA 少三組。77 幾乎沒擋到這些強牌。如果光看對方剩幾組，AJo 似乎更適合繼續。但先別急著把 77 棄牌。',
        ],
        chart:{
          label:'LJ 加到 21bb 的範圍，扣除 HJ 底牌前後的估計組合數',unit:' 組',colors:null,
          rows:[['未扣底牌',+versusLJ[0].raw.toFixed(2)],...versusLJ.map((g,i)=>['拿 '+samples[i],+g.weight.toFixed(2)])],
          insight:'扣掉 KQo 或 KQs，LJ 會加到 21bb 的範圍都剩不到 35 組。兩手擋掉的組數只差 0.03 組，換成同花能多贏多少更值得算。',
        },
      },
      {
        title:'只要有三成勝率，就是一個好跟注嗎？',
        paragraphs:[
          '桌上有 31.5bb，HJ 補 13bb，跟完底池 44.5bb。要補的錢占跟完底池約 29.2%。先假設後面三條街雙方過牌，直接發到河牌，估計每手牌能分回多少。',
          'AJo 和 77 如果一路過牌到攤牌，預計都能分回約 38%。但假設翻出 8、5、2，LJ 下注。77 已經領先 AK、AQ，AJo 對上這兩手牌還得追，而且就算配到 A 也很難贏。',
          '兩家後手還有 79bb，後續的下注會改變哪些牌能走到攤牌，還會改變最後贏輸多少。要判斷這次補 13bb 划不划算，得看把這些決定都算進去的跟注 EV。',
        ],
        chart:{
          label:'跟注占比與不再下注時的估計勝率',unit:'%',colors:null,
          rows:[['跟注占比',potShare(facingFour[0])],...versusLJ.map((g,i)=>[samples[i],percent(g.eq)])],
          insight:'這四手牌用單挑模擬估算的勝率都高過 29.2%。若接下來還要面對下注，就不能用這個數字保證跟注會賺。',
        },
      },
      {
        title:'回到翻前，四手牌各值得補這 13bb 嗎？',
        paragraphs:[
          '讓雙方照解裡的策略繼續打。HJ 拿 AJo 跟注比棄牌少 0.388bb，77 卻多 1.261bb。兩手一路過牌的勝率幾乎相同，實際要打三條街，差距才顯現出來。',
          '再看 KQ。假設翻出 J♠️6♠️2🔷，K♠️Q♠️ 有同花聽牌，接下來還有九張黑桃能補成同花。K♠️Q❤️ 則要轉牌、河牌連來兩張黑桃才有同花。兩手牌在翻前擋到的 KK 一樣多，在這種翻牌上卻有很不同的選擇。',
          '固定 LJ 回加的尺寸，換 CO 或 BTN 來跟，KQo 依然虧，KQs 都能多賺約 2bb。AJo 就不一樣了，跟注比棄牌分別少 0.088bb、0.003bb。到了 BTN 已經非常接近，這種小差距要把收斂誤差考慮進去。',
          '固定 BTN 拿 KQo 加到 8bb，面對 21bb，開池者從 LJ 換到 HJ，再到 CO，跟注從虧約 0.26bb 變成打平，最後略賺 0.025bb。未扣 BTN 底牌，三家都用六組 AA 加到 21bb，但整段 4bet 範圍從約 47 組增加到 82 組。AA 的比重從約 13% 降到 7%，這比只數有幾組 AA 更能看出三家的差異。'
        ],
        chart:{
          label:'HJ 跟到 21bb 比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:samples.map(h=>[h,ev(facingFour[0],h,'C')]),
          insight:'同花讓 KQ 多了一些可以承受下注的牌面。圖裡的差距包含所有牌面和後續行動，不能把兩手相差的 2.485bb 全算在做成同花這件事上。',
        },
      },
      {
        title:'如果 LJ 看到 HJ 只跟，能把最強的牌拿掉嗎？',
        paragraphs:[
          'AA 幾乎都跟，AKs 卻幾乎全部直接推。假設 HJ 拿 AA，LJ 能有的 AK 只剩八組。跟到 21bb，還有機會讓其他牌在翻牌後多跟注。拿 AKs 則能擋到部分 AA、KK，全下也可以保證看完五張。',
          '夾在中間的 KK 和 AKo 兩種打法都用，推和跟只差約 0.001bb。若拿 KQo 也推，卻比棄牌少賺 7.128bb。兩張高牌都能擋到強牌，不代表可以承受被跟的代價。'
        ],
        chart:{
          label:'LJ 加到 21bb，HJ 平跟的比例',unit:'%',colors:'call',
          rows:['AA','KK','AKo','AKs'].map(h=>[h,rate(facingFour[0],'C',h)]),
          insight:'AA 和 AKs 各有約 0.5% 改加到 37bb。遇到平跟仍得保留 AA，別因為缺了 AKs 就把跟注範圍的上限一起調低。'
        },
      },
      queenSuits(lojack[0]),
      aceOfSpades,
    ],
    rule:'手上擋到哪些牌，可以幫忙判斷對手還剩什麼。跟注進翻牌以前，再看自己會在什麼牌面繼續、哪些牌面容易把剩下的籌碼輸給更好的同類牌。',
    transfer:'換成 BTN 拿 KQo，固定先加到 8bb，被回加到 21bb。開池方從 LJ 往後移，結論還一樣嗎？',
    resolution:'對 LJ 跟注比棄牌少 0.256bb，對 HJ 幾乎打平，對 CO 多 0.025bb。三家都會拿六組 AA 回加。未扣 BTN 底牌，重建的 4bet 範圍從約 47 組增加到 82 組，AA 的占比從約 13% 降到 7%。',
  },
];
