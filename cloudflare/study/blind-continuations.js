import nodes from './data.js';
import {gap,handCombos,pct} from './frequency.js';

const ev=(id,hand,action)=>gap(id,hand,action,'F');
const rate=(id,code,hand)=>pct(id,a=>a.code===code,hand);
const depthRows=(ids,value)=>ids.map(id=>[nodes[id].depth+'bb',value(id)]);

function shoveEdge(id,hand){
  const others=nodes[id].actions.filter(a=>a.code!=='RAI'&&a.code!=='F');
  return Math.min(...others.map(a=>gap(id,hand,'RAI',a.code)));
}

// These SB calls close a heads-up ChipEV pot after six folds. A nonterminal
// call also has postflop EV, so its price cannot recover showdown equity.
function showdown(id,hand){
  const n=nodes[id];
  const line=n.line[0].split('-');
  const call=n.depth-Number(line.at(-2).slice(1));
  const pot=n.pot+call;
  if(n.mode!=='ChipEV'||n.actor!=='SB'||line.at(-1)!=='RAI'||pot!==2*n.depth+1||
     !n.actions.some(a=>a.code==='C'&&a.jam))throw new Error('Expected a blind all-in: '+id);
  return +(100*(call+(hand?ev(id,hand,'C'):0))/pot).toFixed(2);
}

function comparePrices(ids,hand){
  return ids.flatMap(id=>{
    const depth=nodes[id].depth+'bb';
    return [[depth+' 門檻',showdown(id)],[depth+' 勝率',showdown(id,hand)]];
  });
}

const iso25=['bc25-C-R3','bc25-C-R5','bc25-C-R7'];
const versusJam25=['br-bc25-C-R3-RAI','br-bc25-C-R5-RAI','br-bc25-C-R7-RAI'];
const iso=['br-c35-SB-C-R3.5','br-c40-SB-C-R3.5','bc50-C-R3.5',
  'br-c60-SB-C-R3.5','bc80-C-R3.5','br-c100-SB-C-R3.5'];
const bigBlind=['br-c60-SB-C-R3.5-R10','bc80-C-R3.5-R11','br-c100-SB-C-R3.5-R11'];
const smallFour=['br-c60-SB-C-R3.5-R10-R19','bc80-C-R3.5-R11-R25','br-c100-SB-C-R3.5-R11-R25'];
const shoved=bigBlind.map(id=>id+'-RAI');
const aceQueen=['br-c60-SB-R4-R11-R20-RAI','bc80-R4-R12-R26-RAI','br-c100-SB-R4-R12-R27-RAI'];
const versusFour=['br-c60-SB-R4-R11-R20','d80-SB-BB-4','br-c100-SB-R4-R12-R27'];
const versusNine=['br-c40-SB-R3.5-R9','d50-SB-BB-3'];
const kingJack=['br-c40-SB-R3.5-R9-R17-RAI','bc50-R3.5-R9-R17-RAI'];
const fortyTwo='br-c100-SB-C-R3.5-R11-R25-R42';
const lastCall=fortyTwo+'-RAI';
const facingSixBet=['K6s','KQo','AJo','AQs'];

export const blindContinuations=[
  {
    id:'blind-jacks',title:'25bb 小盲補盲後，JJ 遇到哪個尺寸才推？',focus:'JJ',
    tags:['ChipEV','BvB','SB','BB','補盲','隔離加注','25bb'],
    nodeIds:[...iso25,'c25-BB-limp','br-bc25-C-R3-R8.5',...versusJam25,'br-bc25-C-R3-R8.5-RAI'],
    intro:'八人桌，前面六家都棄牌，兩個盲位各有 25bb。小盲拿 JJ 補到 1bb，大盲可能加到 3、5 或 7bb。對手先放進來的籌碼越多，小盲推過去就越划算嗎？',
    question:'為什麼大盲加到 5bb，JJ 直接全下，換成 7bb 卻平跟？',
    feedback:'要比較的是推比跟多賺多少。大盲把底池做得夠大，跟注也有機會在後面幾條街收完剩下的籌碼。先從最常遇到的 3bb 開始看，會比較容易理解留對手在池裡的好處。',
    sections:[
      {
        title:'面對 3bb，JJ 可以加到多少？',
        paragraphs:[
          'JJ 有六種花色組合。這組解先用其中約 0.70 組補盲，才會遇到現在的選擇。把這一步直接蓋掉的期望值設為零，圖上每一項都已經把大盲接下來的反應算進去。',
          '加到 8.5bb，大盲若跟，翻牌底池有 18bb，兩家各剩 16.5bb。假設翻牌出 8、5、2，JJ 仍是超對，下一次下注就有機會把籌碼放完。加小也能在翻牌打光籌碼。',
          '換成 66，同一張翻牌已經多一張高於口袋對的牌。66 比 JJ 更常需要在翻牌判斷對手有沒有反超。這手直接推有 1.824bb，加到 8.5bb 有 1.778bb，兩者順序剛好反過來。',
        ],
        chart:{
          label:'大盲加到 3bb，小盲 JJ 比棄牌多賺多少？',unit:'bb',colors:['call','raise','jam'],
          rows:[['跟注','C'],['加到 8.5bb','R8.5'],['全下','RAI']].map(([label,a])=>[label,ev(iso25[0],'JJ',a)]),
          insight:'JJ 推了也賺，但比小幅回加少了 0.24bb。先看大盲有哪些牌付得起 8.5bb，卻不願意一次付到 25bb。',
        },
      },
      {
        title:'大盲哪些牌會因為價格不同而留下來？',
        paragraphs:[
          '把視角換到大盲。拿 KJo 加到 3bb 後，對手回加到 8.5bb，只要再補 5.5bb。若對手直接推，要多付到 22bb。兩次跟注各自和當下棄牌比較。',
          '回到 JJ 這邊。KJo 只有一張高過 J 的 K，留它看翻牌有風險，但它也會在 J 高牌面拿頂對付錢。手上兩張 J 會減少對手的 KJ，所以這只是一種可能留下的牌，不能拿它解釋全部收益。',
          '另一種可能是大盲再推。此時 JJ 接下來比蓋多賺 14.785bb。小幅回加同時留住較弱的跟注，也有機會讓對手主動把剩下的籌碼推進來。',
        ],
        chart:{
          label:'大盲拿 KJo，跟注比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:[['面對 8.5bb',ev('br-bc25-C-R3-R8.5','KJo','C')],['面對全下',ev(versusJam25[0],'KJo','C')]],
          insight:'KJo 面對小回加都跟，面對全下都蓋。大盲判斷的是小盲整段回加範圍，實戰中他看不到這次剛好是 JJ。',
        },
      },
      {
        title:'起手加得更大，JJ 和 TT 為什麼分開走？',
        paragraphs:[
          '大盲改加到 5 或 7bb，這組解都只提供蓋、跟、推。現在可以固定選項，把全下的期望值減掉跟注。正值代表推更好，負值代表跟更好。',
          '跟到 5bb，翻牌還有 20bb 要放進 11bb 的底池。跟到 7bb，只剩 18bb 要放進 15bb。後者即使翻牌只下半池被跟，轉牌也只剩 10.5bb，底池卻已經有 30bb。',
          '拿 TT 仍要多顧慮一種 J 高的翻牌。面對 7bb，TT 推的優勢已經縮到 0.041bb，66 也只剩 0.107bb。保護較小口袋對的價值還在，但逐漸接近平跟。',
        ],
        chart:{
          label:'小盲全下減平跟的期望值',unit:'bb',colors:null,
          rows:['JJ','TT'].flatMap(h=>iso25.slice(1).map((id,i)=>[h+' 對 '+[5,7][i]+'bb',gap(id,h,'RAI','C')])),
          insight:'從 5bb 換到 7bb，兩手牌都更接近平跟。JJ 跨過零點，TT 仍微幅偏向全下。這個分界只適用於大盲各自選進這兩個尺寸的牌。',
        },
      },
      {
        title:'大盲先放得越多，被推後還會蓋多少？',
        paragraphs:[
          '假設小盲都推到 25bb。加上全桌共 1bb 的前注，跟完的總底池都是 51bb。大盲從先放 3bb 改成先放 7bb，還要補的錢就從 22bb 降到 18bb。',
          '大盲願意用哪些牌先加到各尺寸也有差。以 AA 為例，這裡全加到 3bb。即使另一個尺寸的跟注率更高，也不能推論大盲一開始加得越大就一定越強。',
          '實戰複習優先看 3bb。面對補盲，大盲約 34.9% 加到這裡，5bb 和 7bb 分別只有約 0.6% 和 1.4%。後兩組適合拿來練習比較價格，遇到慣用大尺寸的對手還得重估他的選牌。',
        ],
        chart:{
          label:'小盲推到 25bb，大盲整體接推率',unit:'%',colors:'call',
          rows:versusJam25.map((id,i)=>['先加到 '+[3,5,7][i]+'bb',rate(id,'C')]),
          insight:'先加到 7bb，大盲接推已經超過六成。小盲推了比較難直接拿下底池，拿強牌則可能收到更多跟注。還要看留下來的牌跟自己比有多強。',
        },
      },
    ],
    rule:'遇到補盲後的大加注，先算平跟後底池多大、還剩多少。能在翻後收完時，再衡量哪些較弱的牌值得留下。',
    transfer:'如果面對 5bb 也能再加一個小尺寸，能從這張圖判斷 JJ 仍該推嗎？',
    resolution:'這裡只能確認推比跟多 0.165bb。要知道加小會留下哪些牌、是否賺得更多，還需要一組允許小幅回加的解。',
  },
  {
    id:'blind-middle-pairs',title:'從 35bb 到 100bb，66 和 88 何時不再補盲後全下？',focus:'66',
    tags:['ChipEV','BvB','SB','BB','補盲','口袋對','35bb','40bb','50bb','60bb','80bb','100bb'],
    nodeIds:[iso[1],iso[0],...iso.slice(2),'br-c40-SB-C-R3.5-RAI','bc50-C-R3.5-RAI','br-c60-SB-C-R3.5-RAI'],
    intro:'小盲先補盲，大盲加到 3.5bb。拿 66 推 40bb 還常見，到了 50bb 就不推了。多出來的 10bb，為什麼足以讓一手牌整個換打法？',
    question:'如果 50bb 已經深到不適合用 66 推，88 也要一起拿掉嗎？',
    feedback:'先看全下在整段範圍裡占多少，再把兩手牌各自拿出來算。50bb 的小盲整體很少推，可是走到這裡的 88，接近五組全都推了。',
    sections:[
      {
        title:'全下變少，小盲開始任由大盲加注了嗎？',
        paragraphs:[
          '把大盲的加注尺寸固定在 3.5bb，只比較小盲已經補盲、又遇到這個尺寸的牌。這幾個深度都有提供全下的選項，圖上看的是小盲有多少牌真的會推。',
          '35bb 的小盲加到 10bb 只有約 0.8%，加上全下，共約 12.5% 會回加。到 60bb，同樣是加到 10bb 和推兩個選擇，前者升到 9.8%，合計仍有 12.5%。',
          '為什麼能縮小回加尺寸？60bb 回到 10bb 被跟，底池 21bb，還留有 50bb。小盲能先讓大盲的弱牌棄掉，遇到反擊再決定是否繼續。直接推則連這次選擇也一併放棄。',
        ],
        chart:{
          label:'小盲補盲遇到 3.5bb，整體全下率',unit:'%',colors:'jam',
          rows:depthRows(iso.slice(0,5),id=>rate(id,'RAI')),
          insight:'80bb 已經沒有人推，但加到 11bb 或 18bb 合計仍有約 11.3%。要判斷大盲加注有多常遇到抵抗，得把不同尺寸的回加一起算。',
        },
      },
      {
        title:'66 何時開始為了保護手牌付太多錢？',
        paragraphs:[
          '推過去能讓一些有兩張高牌的對手放棄看翻牌。代價是一旦被跟，就得拿全部籌碼去拚。把 66 全下的期望值，減掉平跟和各種小幅回加裡最好的那一個，就知道這份保護值不值得。',
          '40bb 拿 66，推和加到 10bb 只差 0.002bb。到了 50bb，推還比蓋多賺 1.418bb，但跟有 1.592bb。若只檢查推了有沒有賺，會漏掉這 0.174bb。',
          '再看大盲。小盲推 40bb 時，大盲拿 ATo 幾乎都會接。推 50bb 時，這手牌幾乎都蓋了，77 卻仍然全接。66 趕走了原本可以一搏的兩張高牌，面對壓著自己的口袋對反而得付更多。',
        ],
        chart:{
          label:'66 全下減掉最佳非全下打法',unit:'bb',colors:null,
          rows:depthRows(iso.slice(1),id=>shoveEdge(id,'66')),
          insight:'40bb 幾乎打平，50bb 開始平跟領先。到 100bb，66 推比蓋還差 0.153bb，比平跟更少了 2.006bb。三種打法的比較基準要分清楚。',
        },
      },
      {
        title:'換成 88，剛才大盲會接的 77 怎麼看？',
        paragraphs:[
          '同樣被 77 跟住，66 希望翻出剩下兩張 6 其中一張，88 卻已經領先。大盲越少拿散牌接，就越值得逐一檢查留下來的口袋對，哪些比自己大、哪些比自己小。',
          '口袋對本來有六組。60bb 的 88 約有 4.55 組先補盲，再乘上遇到 3.5bb 時約 73% 的推牌比例，真正用來推的約有 3.32 組。這是小盲自己的出牌權重，還沒乘上大盲加到這裡的機率。',
          '50bb 的 88 全推，看起來態度很明確。回頭比較，推有 2.877bb，加到 10bb 有 2.876bb。兩個選擇只差千分之一個大盲，不值得為了這個比例犧牲整套策略的可執行性。',
        ],
        chart:{
          label:'小盲補盲後，實際拿來全下的 88',unit:' 組',colors:'jam',
          rows:depthRows(iso.slice(0,5),id=>handCombos(id,'88','RAI')),
          insight:'從 35bb 到 50bb，整體全下越來越少，88 用來推的組合卻越來越多。這三個深度走到這一步的 88 都全推，差別出在第一輪有幾組先補盲。',
        },
      },
      {
        title:'99 到 40bb 突然少推，值得另外記一條嗎？',
        paragraphs:[
          '99 在 35bb 約七成會推，40bb 掉到一成以下，50bb 又回到將近六成。先保留這個疑問，改看每次放棄全下、採用最佳替代打法能省多少。',
          '前四組的差距都在 0.003bb 以內，混合策略的頻率也可能受求解收斂誤差影響。80bb 則不同，99 跟注仍有 3.433bb，推剩下 2.533bb，連加到 11bb 都比推好得多。',
        ],
        chart:{
          label:'99 全下減掉最佳非全下打法',unit:'bb',colors:null,
          rows:depthRows(iso.slice(0,5),id=>shoveEdge(id,'99')),
          insight:'99 真正值得記的改變出現在 80bb。前面幾個深度，推多少差很多，換成小幅回加的代價卻很接近。兩種尺寸在混用時，先看選錯會差多少。',
        },
      },
    ],
    rule:'想把一整排口袋對一起推，先找大盲還會接的較小口袋對，再檢查最弱的幾手改跟或回加能多賺多少。',
    transfer:'60bb 的 66 和 88 如果都改成加到 10bb，會有什麼差別？',
    resolution:'66 加到 10bb 比推多 0.36bb，和跟注幾乎相同。88 則只比推少 0.002bb。若要簡化打法，兩手都回加有數據可參考，兩手都推則會讓 66 付出明顯代價。',
  },
  {
    id:'blind-connectors',title:'87s 補盲再加，遇到大盲 4bet 還能跟嗎？',focus:'87s',
    tags:['ChipEV','BvB','SB','BB','補盲','4bet','同花連張','60bb','80bb','100bb'],
    nodeIds:[...smallFour,...shoved,...bigBlind,...iso.slice(3),'br-c100-SB-C-R3.5-R18','br-c100-SB-C-R3.5-R18-R34'],
    intro:'兩家各有 60bb。小盲拿 87s 補盲，大盲加到 3.5bb，小盲再加到 10bb。原本期待能讓大盲棄掉一些比八高更好的牌，沒想到大盲又加到 19bb。',
    question:'大盲加到 19bb 時，87s 為什麼可以跟，卻不適合推過去？',
    feedback:'小盲只要再付 9bb 就能看到翻牌，還有 41bb 可以等牌面出來再決定怎麼用。全下會把剩下的籌碼一次押上。要評估兩者的差別，先釐清大盲用什麼方式回加。',
    sections:[
      {
        title:'大盲再加一次，會留多少籌碼？',
        paragraphs:[
          '這裡的 4bet 指的是大盲加到 3.5bb、小盲回加後，大盲又加了一次。60bb 時小盲先回到 10bb，大盲可以選擇加到 19bb 或全下。80bb 和 100bb 則看小盲回到 11bb、大盲加到 25bb 或全下。',
          '以 AA 為例，60bb 的大盲面對 10bb，超過九成九會平跟。到 100bb 面對 11bb，有約 78% 會回到 25bb。深碼跟注後還有 89bb，先把底池做大，有助於後面幾街收進更多籌碼。',
          '看到小尺寸，不能就把大盲的強牌排除。反過來，60bb 大盲跟到 10bb 時，範圍裡仍要保留 AA。兩個深度裡，同一手強牌進了不同範圍。',
        ],
        chart:{
          label:'大盲面對小盲回加，整體再加但不全下的比例',unit:'%',colors:'raise',
          rows:depthRows(bigBlind,id=>pct(id,a=>a.code.startsWith('R')&&!a.jam)),
          insight:'60bb 加到 19bb 的分支只有約 0.4%，反而直接推有約 5.5%。到 100bb 再加到 25bb 更常見。練習時可以依這個順序分配時間。',
        },
      },
      {
        title:'同一手 87s，兩種跟注買到了什麼？',
        paragraphs:[
          '60bb 時，小盲先加到 10bb 的 87s 約有 1.75 組。若大盲回到 19bb，現在底池 30bb，補 9bb 後變成 39bb。若大盲直接推，要補的就變成 50bb，跟完也沒有任何下注決定。',
          '舉個翻牌的例子。87s 看見 9、6、2，有 5 或 T 能完成順子。看見 A、K、2 又沒同花聽牌，面對壓力就容易放棄。能選擇在哪些牌面繼續，才有機會把剩下的籌碼用在比較有利的地方。',
          '這也是為什麼不能把 9 除以 39，當成只要有約 23% 勝率就能跟的保證。翻後小盲先行動，可能被迫放棄還有機會反超的牌，也可能成牌後多贏一筆。圖上的跟注價值已經包含這些後續決策。',
        ],
        chart:{
          label:'小盲 87s 跟注比當下棄牌多賺多少？',unit:'bb',colors:'call',
          rows:smallFour.slice(0,2).flatMap((id,i)=>[
            [nodes[id].depth+'bb 對 '+[19,25][i]+'bb',ev(id,'87s','C')],
            [nodes[id].depth+'bb 對全下',ev(shoved[i],'87s','C')],
          ]),
          insight:'兩個深度都能跟小尺寸，接全下卻各少賺超過 5bb。面對 19bb，87s 自己推回去也比蓋少了 1.399bb，能跟的牌不一定值得再加。',
        },
      },
      {
        title:'大盲全下，拿八高接一定最差嗎？',
        paragraphs:[
          '換到 100bb。小盲加到 11bb，大盲直接推，現在必須補 89bb 才能分 201bb。把 87s 換成 98s，再換成有一張高牌的 K6s，看看誰最不想付這筆錢。',
          '大盲這裡有約兩成的 AKo 直接推。對上 AKo，K6s 即使碰到 K 也常被更好的踢腳壓著。87s 的兩張牌比較有機會各自配成活的對子。這能說明為何有 K 仍可能落後八高，實際差距還要對整段全下範圍計算。',
          '此時跟完就攤牌，用 87s 跟注少賺的 8.692bb 倒推，勝率約為（89 減 8.692）除以 201，也就是 40%。已經比 K6s 好，仍達不到約 44.3% 的跟注門檻。',
        ],
        chart:{
          label:'100bb 大盲全下，小盲接推相對於棄牌',unit:'bb',colors:'call',
          rows:['87s','98s','K6s'].map(h=>[h,ev(shoved[2],h,'C')]),
          insight:'這三手全都該蓋。比較損失大小，是為了看高牌受壓制的風險。大盲這條線只約 0.6% 直接推，不能把三手牌的排名套到一般的跟注底池。',
        },
      },
      {
        title:'同樣 100bb，怎麼連 34bb 也能跟？',
        paragraphs:[
          '還原前一步。小盲原本加到 11bb，遇到 25bb 要補 14bb，跟完底池 51bb。如果先加到 18bb，遇到 34bb 是補 16bb，跟完底池卻有 69bb。',
          '後者多付 2bb，占跟完底池的比例反而從約 27% 降到 23%。兩條線的大盲選牌也不同。前者大盲有不少 AA 加到 25bb，後者面對 18bb 的 AA 則全都跟，沒有加到 34bb。',
        ],
        chart:{
          label:'100bb 小盲拿 87s，各自在這一步跟注的價值',unit:'bb',colors:'call',
          rows:[['11 跟到 25',ev(smallFour[2],'87s','C')],['18 跟到 34',ev('br-c100-SB-C-R3.5-R18-R34','87s','C')]],
          insight:'兩個跟注都能賺，不能因為跟到 34bb 賺得比較多，就決定上一輪要加到 18bb。到了這一步，小盲已經先多放 7bb，兩次棄牌放棄的底池也不同。',
        },
      },
    ],
    rule:'看同花連張能不能接回加，先算這一步要補多少、跟完還能做幾次決定，最後才看大盲有哪些牌會用這個尺寸。',
    transfer:'若要決定小盲第一次遇到 3.5bb，87s 該先跟、加到 11bb 還是 18bb，哪一張表能回答？',
    resolution:'回到 100bb 大盲剛加到 3.5bb 的那一步。三個選項的期望值都是 0.822bb，後來某條線遇到大盲再加時更賺，並沒有讓那條線從一開始就領先。',
  },
  {
    id:'blind-ace-queen',title:'AQo 在 100bb 勝率更高，怎麼反而接不起全下？',focus:'AQo',
    tags:['ChipEV','BvB','SB','BB','4bet','跟全下','60bb','80bb','100bb'],
    nodeIds:[aceQueen[1],aceQueen[2],aceQueen[0],...versusFour,'br-c60-SB-R4-R11','d80-SB-BB-3','br-c100-SB-R4-R12'],
    intro:'小盲開到 4bb，大盲加到 12bb。拿 AQo 的小盲在 80bb 時再加到 26bb，在 100bb 時再加到 27bb。兩次大盲都推了。只看手牌對上全下範圍的勝率，100bb 還稍微好一點。',
    question:'大盲推了之後，AQo 到底要多常贏，跟注才划算？',
    feedback:'小盲一跟就會攤牌，現在能把勝率換成具體的籌碼。先算平均每次能拿回多少，平手時分回的一半也算在內，再跟這一步需要補的金額比較。',
    sections:[
      {
        title:'先不看 AQo，這筆跟注要拿回多少？',
        paragraphs:[
          '80bb 已經放了 26bb，還要補 54bb。雙方各放滿 80bb，加上全桌 1bb 前注，最後共 161bb。只要平均分到其中 54bb，也就是 33.54%，跟注就跟棄牌打平。',
          '100bb 的情況，小盲雖然多加了 1bb，還要補的錢卻多出 19bb。這次要拿回 73bb，最後共 201bb。73 除以 201，門檻升到 36.32%。',
          '圖裡的勝率則從跟注期望值反推。以 100bb 為例，跟比蓋少了 1.298bb，表示補了 73bb 平均只拿回 71.702bb。把這筆錢除以 201bb，就是 AQo 對上這段全下範圍能分回的比例。',
        ],
        chart:{
          label:'AQo 接全下需要的門檻與推算勝率',unit:'%',after:1,colors:[null,'call',null,'call'],
          rows:comparePrices(aceQueen.slice(1),'AQo'),
          insight:'AQo 的攤牌勝率只提高約 0.2 個百分點，跟注門檻卻提高約 2.8 個百分點。80bb 還有餘裕，到了 100bb 就差約 0.65 個百分點。',
        },
      },
      {
        title:'差不到一個百分點，值得在意嗎？',
        paragraphs:[
          '底池越大，同樣一個百分點會對應越多籌碼。201bb 的底池，每少分到 1% 就少拿 2.01bb。把看起來很小的百分比差距換回大盲，比較容易決定複習的優先順序。',
          '再往淺看一組。60bb 小盲也是開到 4bb，這次大盲加到 11bb，小盲回到 20bb。面對全下只要再補 40bb，最後底池 121bb，門檻約 33.1%，而 AQo 勝率約有 38%。',
          '60bb 接推多賺接近 6bb，80bb 剩下一半左右。兩組需要的勝率很接近，差別更多來自大盲推過來的牌，以及最後要分的底池大小。這跟 80bb 走到 100bb 的原因不一樣。',
        ],
        chart:{
          label:'小盲 AQo 接下大盲全下，比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:depthRows(aceQueen,id=>ev(id,'AQo','C')),
          insight:'60bb 到 80bb，主要是 AQo 對上全下的勝率下降。80bb 到 100bb，主要是跟注價格變差。兩段都在掉期望值，改善判斷的方法卻不同。',
        },
      },
      {
        title:'大盲也有 AQo，他會推嗎？',
        paragraphs:[
          '站到大盲的位置，先數自己加到 11bb 或 12bb 的 AQo，再乘上面對小盲回加時的全下比例。假如大盲很多 AQo 都推，小盲拿到同樣的牌時，就有較多機會碰到接近均分的對局。',
          '80bb 的大盲還有約 4.46 組 AQo 推，100bb 卻全跟。只看這一項，小盲少了不少可以分池的對手。但同時，對小盲 AQo 有利的 A5s，從約 1.38 組推增加到約 2.42 組推。',
          '再看壓制小盲的 AKo。這兩個深度，大盲自己原本的十二組都推。實際小盲拿走一張 A，對手可能的 AKo 組合會減少。要估對局勝率，每一類牌都得扣掉不可能出現的花色組合。',
        ],
        chart:{
          label:'大盲用來推的 AQo，尚未扣小盲底牌',unit:' 組',colors:'jam',
          rows:depthRows(versusFour,id=>handCombos(id,'AQo','RAI')),
          insight:'100bb 大盲的 AQo 改成跟到 27bb，並沒有讓小盲接推的勝率跟著下降。抽掉一種對手後，也要看哪些較弱的牌補進了全下範圍。',
        },
      },
      {
        title:'最後得蓋，前一步還值得加到 27bb 嗎？',
        paragraphs:[
          '回到 100bb，大盲才剛加到 12bb。這時小盲拿 AQo 再加，大盲有可能蓋、跟或反擊。遇到全下蓋掉的代價只會在其中一條路發生。',
          '大盲面對 27bb，整體約 44% 會蓋，約 38% 會跟。像 AJo 這類被 AQo 壓制的牌，在這一步會平跟。小盲有時直接收走底池，有時還能帶著優勢進翻牌。',
        ],
        chart:{
          label:'100bb 小盲 AQo 面對 12bb，各選項相對於棄牌',unit:'bb',colors:['call','raise','jam'],
          rows:[['跟到 12bb','C'],['加到 27bb','R27'],['全下','RAI']].map(([label,a])=>[label,ev('br-c100-SB-R4-R12','AQo',a)]),
          insight:'小盲約 38% 會加到 27bb，平跟與回加的期望值相同。預先知道被推要蓋，仍然可以採用這個尺寸。直接推反而少賺 0.222bb。',
        },
      },
    ],
    rule:'遇到最後一次全下，把跟注門檻和對上全下範圍的勝率分開估。檢討前一步則要回到當時，連對方蓋和跟的可能一起算。',
    transfer:'若 100bb 手上換成 AKo，面對同一筆全下，哪個數字會改？',
    resolution:'要補的 73bb 沒變，門檻仍是 36.32%。AKo 接推比蓋多賺 29.236bb，推算勝率約 50.9%。手牌影響大盲能拿到的組合，以及自己對上這些牌能分到多少。',
  },
  {
    id:'blind-seventeen',title:'小盲加到 17bb 之後，KJo 在 40bb 能接，50bb 卻要蓋',focus:'KJo',
    tags:['ChipEV','BvB','SB','BB','4bet','跟全下','40bb','50bb'],
    nodeIds:[...versusNine,...kingJack,'br-c40-SB-R3.5-R9-R17','d50-SB-BB-4'],
    intro:'小盲開到 3.5bb，大盲加到 9bb，小盲再加到 17bb。兩桌前面都一樣，差別只有一桌從 40bb 開始，另一桌從 50bb 開始。這次用 KJo 追完整條線，從選進 4bet 範圍一直看到接全下。',
    question:'如果知道 40bb 拿 KJo 加到 17bb 可以接推，是不是應該常拿它回加？',
    feedback:'先停在大盲加到 9bb 的那一刻。小盲可以選擇只補 5.5bb 看翻牌。即使往後某條線能接全下，也要跟這個選擇比過，才決定有多少 KJo 值得進入那條線。',
    sections:[
      {
        title:'小盲到底拿了幾組 KJo 加到 17bb？',
        paragraphs:[
          'KJo 原本有十二組。40bb 時，按小盲最初開到 3.5bb 的比例折算，剩 7.68 組面對大盲的 9bb。從這裡再拿約 1.56% 加到 17bb，就只剩下 0.12 組了。',
          '可以把 0.12 組想成十二組 KJo 各拿百分之一走這條線。實際上解先決定開池比例，再從開池的那一批決定要多少回加。這個數字還沒乘上對手真的加到 9bb 的機率。',
          '一張 K 會讓大盲能拿到的 KK 從六種花色降到三種，也會減少 AK。但 KJo 平跟已經有 1.388bb，加到 17bb 是 1.381bb。光是擋到強牌，還不足以讓它離開大部分都跟注的打法。',
        ],
        chart:{
          label:'小盲 KJo 從開池到 4bet 剩下幾組？',unit:' 組',colors:'raise',
          rows:versusNine.flatMap(id=>[
            [nodes[id].depth+'bb 開池',+nodes[id].hands.KJo.reach.toFixed(2)],
            [nodes[id].depth+'bb 回加',handCombos(id,'KJo','R17')],
          ]),
          insight:'兩桌回加的 KJo 都只剩約 0.12 組。50bb 先開池的 KJo 比較少，遇到 9bb 時卻有稍高的比例回加。只看最後一格會漏掉前面的差異。',
        },
      },
      {
        title:'已經加到 17bb，兩桌還差多少錢？',
        paragraphs:[
          '現在只討論真的拿 KJo 加到 17bb、又被大盲推的這一小部分。40bb 再付 23bb 就能分 81bb，50bb 要再付 33bb 才能分 101bb。多出來的 10bb 都還留在後手。',
          '40bb 的 KJo 跟注比蓋多 1.478bb，50bb 卻少了 1.092bb。兩邊都已經全下到只剩跟或蓋，可以把跟注期望值加回要補的錢，再除以最後底池，換成圖上的勝率。',
          '更有趣的是 50bb，換成 KQo 接推反而會少 1.622bb。大盲會拿 AQo 全下，對上這手牌，KQo 配到 Q 仍輸踢腳，KJo 配到 J 卻能暫時領先。這是一種會影響名次的對局，整體結果還包含其他組合。',
        ],
        chart:{
          label:'KJo 面對全下，跟注門檻與推算勝率',unit:'%',colors:[null,'call',null,'call'],
          rows:comparePrices(kingJack,'KJo'),
          insight:'50bb 的 KJo 勝率提高約 1.4 個百分點，跟注門檻卻升高約 4.3 個百分點。同樣已經放進 17bb，起始碼量仍會改變最後這次跟注的價格。',
        },
      },
      {
        title:'哪些牌更適合在 9bb 這一步主動回加？',
        paragraphs:[
          '回到大盲加到 9bb。試著把 KJo 換成 66。它沒有擋住 AK、AQ，卻願意主動把底池做大。要理解原因，可以拿另一手口袋對 99 當對照。',
          '翻牌如果是 8、7、2，66 要擔心大盲手上的 8 或 7，99 卻還是超對。回加能逼走對 66 有兩張高牌的手，對 99 而言，同一手牌可能連一張高牌都沒有，讓它留下也不太吃虧。',
          '66 也有能力接最後那一推。先加到 17bb，等大盲推，兩桌跟注都比蓋多賺 7bb 以上。反過來看 99，即使牌力更強，兩桌面對 9bb 都全部平跟。',
        ],
        chart:{
          label:'小盲加到 17bb，比跟到 9bb 多賺多少？',unit:'bb',colors:null,
          rows:versusNine.flatMap(id=>['66','99'].map(h=>[nodes[id].depth+'bb '+h,gap(id,h,'R17','C')])),
          insight:'兩個深度的 66 都偏好回加，99 更願意跟。50bb 的 99 差距只有 0.006bb。這張圖只比較加到 17bb 和平跟，66 另有直接全下的打法。',
        },
      },
      {
        title:'再往上看 AA，會不會一定拿來回加？',
        paragraphs:[
          '40bb 的小盲如果只跟到 9bb，翻牌底池已有 19bb，還剩 31bb。AA 有空間留住大盲較弱的牌。假設翻牌下注 7bb 被跟，轉牌剩 24bb，就能推進 33bb 的底池。',
          '換到 50bb，同樣跟到 9bb，後手還有 41bb。若改加到 17bb 被跟，底池變成 35bb，只剩 33bb。這個尺寸能讓 AA 在翻牌就有一次收完的機會。',
        ],
        chart:{
          label:'面對 9bb，小盲 AA 加到 17bb 的比例',unit:'%',colors:'raise',
          rows:depthRows(versusNine,id=>rate(id,'R17','AA')),
          insight:'40bb 的 AA 平跟比回加多 0.79bb。50bb 雖有約四分之三回加，兩個行動卻只差 0.002bb。接近收斂誤差的差距，不適合當成強制回加的理由。',
        },
      },
    ],
    rule:'先決定哪些牌跟到 9bb 已經很好，再挑回加後能從對手棄牌或跟注獲益的牌。最後才替真正加到 17bb 的部分安排接推範圍。',
    transfer:'50bb 拿 66，是否一定要加到 17bb 等大盲推？',
    resolution:'直接推和加到 17bb 都有 2.162bb。走小尺寸能留下對手跟注或再推的空間，直接推則立即決定是否攤牌。這一手兩條線都比只跟到 9bb 好。',
  },
  {
    id:'blind-forty-two',title:'100bb 補盲後一路加到 42bb，還能棄牌嗎？',focus:'K6s',
    tags:['ChipEV','BvB','SB','BB','補盲','5bet','跟全下','80bb','100bb'],
    nodeIds:[smallFour[2],fortyTwo,lastCall,smallFour[1]],
    intro:'兩家各有 100bb。小盲補盲，大盲加到 3.5bb，小盲回到 11bb，大盲再加到 25bb。先停在這裡看一手 K6s。除了平跟和推，還有一個看起來很難回頭的選項，加到 42bb。',
    question:'如果不打算接最後那一推，為什麼還會先放進將近一半的籌碼？',
    feedback:'從 11bb 加到 42bb，能讓大盲先做一次決定。大盲蓋掉，小盲就立刻收池。大盲跟注，兩家進翻牌。大盲全下，小盲再算接推。這三種結果要一起看。',
    sections:[
      {
        title:'想讓對手棄牌，需要一路推到 100bb 嗎？',
        paragraphs:[
          '小盲已經放了 11bb，現在底池有 37bb。加到 42bb 需要再放 31bb，直接推則要多放 89bb。如果大盲都蓋，兩個動作贏到的底池一樣大。',
          'K6s 其實約八成都是跟到 25bb。對手加到這裡時，小盲還有約 0.51 組 K6s，其中只有約 0.09 組會回到 42bb。回加和平跟的期望值只差 0.003bb，這種差距可能來自求解收斂誤差。',
          '同樣先從 11bb 遇到 25bb，80bb 的解只提供蓋、跟、推。K6s 平跟有 0.33bb，直接推卻比蓋少 0.823bb。能不能加到 42bb 是兩組解的選項差異，不能把這手牌在 80bb 的平跟解讀成排斥所有小尺寸。',
        ],
        chart:{
          label:'100bb 小盲 K6s 面對 25bb，各行動相對於棄牌',unit:'bb',colors:['call','raise','jam'],
          rows:[['跟到 25bb','C'],['加到 42bb','R42'],['全下','RAI']].map(([label,a])=>[label,ev(smallFour[2],'K6s',a)]),
          insight:'加到 42bb 和推到底，相差約 2.69bb。較小的尺寸保留一次退出的機會，還有可能只被跟注。把兩者都歸成「拿 K 擋牌去詐唬」，會漏掉這兩種結果。',
        },
      },
      {
        title:'大盲要蓋多少，光靠棄牌就夠了？',
        paragraphs:[
          '先做一個極端試算。假設小盲只要沒讓大盲棄牌，接下來就一定損失新放的 31bb。成功賺 37bb，失敗賠 31bb，打平需要對手蓋掉 31 除以 68，約 45.6%。',
          '這個試算刻意忽略翻後。大盲拿 AQo 全部跟到 42bb，拿 AKo 卻全部推。小盲遇到前者，底池來到 85bb，自己還有 58bb。就算現在只拿 K 高，仍可能在翻牌配到一對或同花聽牌。',
          '還要考慮手上的 K。原本大盲可以拿到十二種 AKo，扣掉這張 K，剩下九種。另一方面，原本會蓋的 KQo 也會少。要判斷阻擋效果有多大，得把跟、推、蓋三群都重新算過。',
        ],
        chart:{
          label:'大盲面對 42bb 的整體回應',unit:'%',colors:['fold','call','jam'],
          rows:[['棄牌','F'],['跟注','C'],['全下','RAI']].map(([label,a])=>[label,rate(fortyTwo,a)]),
          insight:'大盲整體蓋不到四成，和只靠棄牌打平的 45.6% 還有距離。這是未指定小盲手牌的頻率，不能直接代入 K6s 算它回加會賺多少。',
        },
      },
      {
        title:'大盲推了，已經放的 42bb 還要再算一次嗎？',
        paragraphs:[
          '現在把視線移到桌上的 143bb。小盲還有 58bb，跟完底池 201bb，打平需要 28.86% 的勝率。已經放的 42bb 算在底池裡了，無論跟或蓋都不能直接拿回來。',
          'K6s 接推比蓋少 8.167bb，代表付了 58bb 平均只分回約 49.83bb。就算前一步決定加到 42bb，現在仍值得把剩下的 58bb 留下來。',
          '換成 AJo，也還差約 1.39 個百分點。AQs 則能越過門檻，接推比蓋多賺 7.563bb。兩手都有一張 A，都會減少對手的 AA 和 AK，最後能否跟注仍然要看自己對整段全下範圍分得到多少。',
        ],
        chart:{
          label:'小盲接推的門檻與各手牌推算勝率',unit:'%',colors:[null,'call','call','call','call'],
          rows:[['打平門檻',showdown(lastCall)],...facingSixBet.map(h=>[h,showdown(lastCall,h)])],
          insight:'跟注門檻已經低於三成，K6s、KQo 和 AJo 仍然都差一截。這裡能從跟注價值反推勝率，是因為付完 58bb 後不會再有任何下注。',
        },
      },
      {
        title:'小盲這樣蓋，會不會讓大盲拿任何兩張牌推都賺？',
        paragraphs:[
          '只挑出三手會蓋的牌，很容易高估小盲放棄的比例。把每一手實際加到 42bb 的組合數也列進來，就知道大盲還得面對多少強牌。',
          '以 AA 為例，小盲面對 25bb 時有約 1.31 組，約 27.5% 加到 42bb，剩下的跟注。這一手就有 0.36 組準備接推，還沒加上 KK、QQ 和同花大牌。',
          '假設大盲被跟時完全沒勝算，再冒 75bb 的風險去贏 68bb，需要小盲蓋超過 52.4% 才能獲利。小盲整體只蓋約 23%，大盲想推還得算一下被跟後有多少勝率。',
        ],
        chart:{
          label:'小盲加到 42bb 後，挑五手看哪些蓋、哪些接',unit:' 組',colors:['fold','fold','fold','call','call'],
          rows:[...facingSixBet,'AA'].map(h=>[h+' '+(rate(lastCall,'C',h)?'跟':'蓋'),nodes[lastCall].hands[h].reach]),
          insight:'前三手棄牌加起來只有 0.284 組，比光是 AA 要接的部分還少。圖中只挑五手，整段範圍的接推率要回到原解看，約為 77.2%。',
        },
      },
    ],
    rule:'加到 42bb 之前，算大盲有幾種回應。真的遇到全下，再只算剩下 58bb 值不值得付。兩個問題用的底池和對手範圍都不同。',
    transfer:'這條線很少見，實戰該優先記住哪個決定？',
    resolution:'小盲面對 25bb，整體只有約 2.9% 會加到 42bb。先認清 K6s 主要平跟，直接推會損失不少。若真的走到 42bb 被推，仍然能棄牌，先前放進去的籌碼沒有讓下一次跟注自動划算。',
  },
];
