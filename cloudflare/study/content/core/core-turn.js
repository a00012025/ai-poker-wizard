import nodes from '../../data.js';
import {gap,pct} from '../../frequency.js';
import {boardText} from '../../notation.js';
import {chart as comparison} from '../../lesson-chart.js';
import {suitDecisions} from '../../suit-decisions.js';
import {margin,win} from './turn-measures.js';

const single='c30-BTN-7d6c5c';
const three='c30-BB3-7d6c5c';
const IP=single+'-X';
const facingBet=single+'-XB';
const turns=['2h','Kd','9c'].map(c=>[boardText(c),c]);
const afterChecks=turns.map(([,c])=>'xx-'+c);
const secondBarrel=turns.map(([,c])=>single+c+'-X');
const afterRaise=turns.map(([,c])=>'xr-'+c);
const turnTags=['轉牌','Chip EV','30bb','BTN','BB','SRP'];
const chart=(label,rows,unit='%')=>({label,rows,unit});
const check=a=>a.code==='X';
const bet=a=>a.code!=='X';
const byCard=(ids,value)=>turns.map(([name],i)=>[name,value(ids[i])]);

const probeCall='xx-2h-vs-R3p15';
const bigProbe='xx-2h-vs-R11p4';
const wetCall=single+'9c-X-vs-R3p15';
const facingShove='xr-2h-vs-RAI';

function riverPrice(id,combos,price,insight){
  return comparison('跟注比棄牌多賺多少？假設過牌到底和實際跟注的差別',()=>{
    const pot=nodes[id].pot+price;
    return combos.flatMap(c=>[
      [boardText(c)+' · 過牌到底',+(pot*win(id,c)/100-price).toFixed(3)],
      [boardText(c)+' · 跟注 EV',margin(id,c,'C','F')]
    ]);
  },insight,[null,'call',null,'call'],'bb');
}

const checkedThrough={
  id:'core-turn-xx',topic:'turn_xx',title:'翻牌雙方過牌，轉牌誰有利？',
  aim:'找出過牌後還剩哪些強牌，再決定大盲能不能先打',
  tags:[...turnTags,'雙方過牌'],nodeIds:[...afterChecks,IP,'xx-Kd-X','xx-2h-X',probeCall,bigProbe],focus:'KQo',
  replayFrom:IP,holding:'9s8h',
  focusByNode:{[IP]:'98o',[probeCall]:'KQo',[bigProbe]:'K8s'},
  intro:'想比較三種翻牌打法，先把位置、碼量和牌面固定下來。30bb，BTN 開到 2.1bb，BB 跟注，翻牌 7🔷6☘️5☘️，BB 過牌。BTN 拿 9♠️8❤️ 已經是最大順，這手牌有多常 check back？先看 BTN 過牌後還剩哪些強牌，再決定轉牌怎麼打。',
  question:'翻牌有十二組 98o，怎麼雙方過牌後反而是 77 比較多？',
  feedback:'BTN 的 77 原本只有三組，約有一組半 check back。98o 幾乎都下注，十二組加起來只剩約 0.01 組。現在換 BB 考慮要不要先打，得從這些實際留下的牌開始。',
  sections:[
    {
      title:'先把翻牌會下注的牌扣掉',
      paragraphs:[
        '假設 BTN 拿 9♠️8❤️，BB 拿 87。轉牌來一張 9，BB 也能排出 56789，原本領先的 98 就可能要分池。換成 BB 拿兩張梅花，再來一張梅花就能反超。現在手上是最大的順子，仍有理由趁對方還願意跟注時先拿價值。',
        '換成 77，拿走兩張 7，對方能拿頂對來跟注的組合就少了很多。就算 BB 已經有順子，轉牌再掉一張 5 或 6，77 還能做成葫蘆。這些差別有助於理解，為什麼 77 比 98o 更常留在過牌範圍裡。',
        '要把這些比例帶到下一街，還得扣掉和轉牌重複的組合。轉牌是 2❤️，十二組 KQo 都還有機會出現。轉牌是 K🔷，光是公共牌就用掉三組帶 K🔷 的 KQo。'
      ],
      chart:chart('BB 過牌後，BTN check back 的比例',['98o','77','KQo'].map(h=>[h,pct(IP,check,h)]))
    },
    {
      title:'換一張轉牌，原本沒中的高牌追上了嗎？',
      paragraphs:[
        '翻牌雙方過牌，底池還是 5.7bb。轉牌發 2❤️，大盲拿什麼牌 probe？剛才那些 KQo 還是 K high，BB 拿 A7 仍是頂對，可以向聽牌拿價值，也可以讓兩張高牌放棄反超的機會。',
        '換成 K🔷，KQ 已經贏了 A7。BB 再過牌的話，BTN 還有將近九組 KQo 可以決定要不要補打第一槍。所以要估計 BTN 在 K🔷 上有多少頂對能延遲 c-bet，得先看他翻牌拿 KQ 有多常 check back。',
        '9☘️ 又不一樣。KQo 還是沒中對子。5、6、7、9 中間剛好缺一張 8，對手只要有一張 8 就有順子，拿兩張梅花也已經成花。判斷 BB 要不要先打，除了高牌有沒有中對，還要看先前免費看牌的聽牌完成了多少。'
      ],
      chart:chart('雙方過牌後，BB 在轉牌主動下注的比例',byCard(afterChecks,id=>pct(id,bet)))
    },
    {
      title:'頂對打兩倍池，最大順反而打得小',
      paragraphs:[
        '回到 2❤️，BB 拿 A7o 約 99% 打 11.4bb，正好是兩倍底池。這時候 BTN 拿 K❤️Q🔷 如果棄牌，就放棄了靠三張 K 和三張 Q 反超的機會。換成 BB 拿 98o，河牌發 K 或 Q 都贏，反而希望他留下來。',
        '可是，小注也有機會讓 KQ 放棄。想看把注碼加大值多少，可以把 3.15bb 當成起點，再比較打到 11.4bb 的收益。這次多放了 8.25bb，得讓對手更常棄牌，或讓他拿聽牌跟注更大的尺寸，才值得。',
        '把兩家的牌攤開試算一次。BB 拿 A♠️7❤️，BTN 拿 K❤️Q🔷，44 張河牌裡只有 6 張能讓 KQ 反超，BTN 的權益是 13.6%。換成 K❤️8❤️，三張 K、三張 8 能配對反超，還有八張 4 或 9 能成順，權益升到 31.8%。',
        '如果跟完就攤牌，跟 3.15bb 需要 26.3% 的勝率，跟 11.4bb 需要 40%。對著這手 A7，KQ 連小注都跟不起，K8 則是小注夠跟、大注不夠。實戰中 BTN 看不到你的底牌，他該比較的是對整段下注範圍的勝率。'
      ],
      chart:{label:'BB 打兩倍池，比打 3.15bb 多賺多少',unit:'bb',after:1,
        rows:['A7o','87s','98o'].map(hand=>[hand,+gap('xx-2h',hand,'R11.4','R3.15').toFixed(3)]),
        insight:'87s 和 A7o 目前都只是一對 7，但改打兩倍池，87s 多賺約 0.21bb，A7o 只多約 0.09bb。遇到更好的 7，87s 還能補順。98o 已是最大順，跟著打大反而少賺約 0.77bb。'
      }
    },
    {
      title:'換到 BTN，K high 有三成四的權益，跟下去能賺多少？',
      paragraphs:[
        '剛才知道對手是 A♠️7❤️。現在把他的牌蓋起來，只知道他打 3.15bb。先查一件事，剛才那手 A♠️7❤️ 有多常出這個尺寸？在這組解裡，一次也沒有。原來拿來算反超機會的那手牌，到了這裡得先拿掉。',
        '面對大盲實際打 3.15bb 的範圍，K❤️Q🔷 的權益從對 A7 的 13.6% 變成 34.2%。跟完底池 12bb，假設河牌不再下注，跟注就能賺 12 × 34.2% − 3.15，約 0.95bb。',
        '可是 K❤️Q🔷 在解裡棄牌了八成，跟注只比棄牌多 0.008bb。少掉的錢怎麼來的？假設河牌是 2🔷，兩家都用公共牌上的一對 2。大盲拿 T❤️8♠️ 有四成會打剛才的 3.15bb，河牌沒成順，你原本贏他。假如他再打一次，你能不能靠 K 這張踢腳跟下去？如果棄牌，原來算給你的那部分底池就拿不到了。',
        '換成 K❤️8❤️。出 4 或 9 就有順子，遇到下注經常還能繼續。這手有 89.2% 平跟，剩下的拿去加注。圖裡的差額包含河牌所有下注與應對，不能全算成被詐唬掉的錢。'
      ],
      chart:riverPrice(probeCall,['KhQd','Kh8h'],3.15,
        '兩手牌的權益都高過 26.3% 的門檻。實際跟注以後，KQ 幾乎打平，K8 還能多賺約一個大盲。')
    },
    {
      title:'打到兩倍池，K❤️8❤️ 還有九成會跟注',
      paragraphs:[
        '換 BB 打 11.4bb。K❤️Q🔷 每次都棄牌，跟注會少賺 2.28bb。K❤️8❤️ 對這一整段下注範圍有 46% 勝率，比剛才單獨對 A♠️7❤️ 時的 31.8% 高得多。這手有 92% 跟注，剩下的全下。',
        '同樣拿一張 8，8♠️5♠️ 還多了一對 5。面對 3.15bb，這手有 62% 跟注。換成 11.4bb，每次都全下，比跟注多賺 0.48bb。加大下注確實能打掉更多沒中的高牌，但也讓部分聽牌改成直接推回來。',
        'BB 拿 A♠️7❤️ 打 11.4bb，遇到 BTN 全下，仍有約 58% 勝率。對方除了 QQ、KK，還有較弱的 7x 和剛才那批 85s。補 16.5bb 爭 61.5bb 只需要約 27%，這手頂對有足夠的勝率跟注全下。'
      ]
    }
  ],
  transfer:'BB 再過牌，輪到 BTN 拿 KQo。在 2❤️ 和 K🔷 上都值得補打嗎？',
  resolution:'2❤️ 上 KQo 幾乎全部過牌，到 K🔷 約六成會下注。原本只贏部分沒中的牌，現在能向一對 7 或 6 拿價值。再回頭想，假如 BTN 在翻牌就先下注，還有這麼多 KQo 能走到這裡嗎？',
  rule:'先想翻牌有哪些強牌和沒中的牌 check back，再看轉牌讓誰追上。準備下注時，先舉一手想讓對方跟注的牌，再找一手想打掉的牌。'
};

const queenGain=(id,size,digits)=>+gap(id,'QQ',size,'X').toFixed(digits);

const betCalled={
  id:'core-turn-bc',topic:'turn_bc',title:'翻牌下注被跟，第二槍打多大？',
  aim:'分開判斷整體下注頻率和一手牌適合的尺寸',
  tags:[...turnTags,'下注被跟'],nodeIds:[...secondBarrel,IP,facingBet,wetCall],focus:'QQ',
  focusByNode:{[wetCall]:'A7o',[facingBet]:'A7o'},
  intro:'同樣 30bb，BTN 開到 2.1bb，BB 跟注。7🔷6☘️5☘️ 上 BB 過牌，這次 BTN 打 1.9bb，BB 跟注。轉牌底池 9.5bb，BB 再過牌，BTN 拿 QQ。',
  question:'QQ 想向 A7o 拿價值，2❤️ 和 9☘️ 上該打多大？',
  feedback:'2❤️ 上，BTN 拿 QQ 還可以打到 7.9bb。到了 9☘️，整個範圍打第二槍的比例反而更高，QQ 卻得把尺寸縮小。差別要從 BB 願意跟注看轉牌的範圍找起。',
  sections:[
    {
      title:'跟注留下的牌，跟雙方過牌差在哪？',
      paragraphs:[
        '在這張翻牌，BTN 拿 KQo 幾乎都 check back，自然沒幾組會打 1.9bb。到了 K🔷，BB 再過牌，BTN 的 KQo 只剩相當於 0.03 組。看到 K 就把翻牌雙方過牌後的八、九組 KQo 全算進來，會高估這條線上的頂對。',
        '反過來看 BB。翻牌面對這一注，QJo 幾乎都棄牌，A6o 幾乎都跟，拿到最大順子的 98o 也有四分之三左右只跟。跟注範圍裡少了很多沒中的高牌，卻同時留下願意跟注的一對和領先 QQ 的順子。'
      ]
    },
    {
      title:'K🔷 和 9☘️ 的第二槍差不到 2%',
      paragraphs:[
        'K🔷 上，BTN 拿 AKo 變成頂對，QQ 卻多了一批打不贏的 Kx。這兩手一個幾乎全打，一個幾乎全過。整體頻率回答不了其中一手牌該怎麼做。',
        '9☘️ 上，QQ 仍然領先只中一對的 A7o 和 A6o，卻輸給兩張梅花或任何一張 8。打小一點，還有機會讓較差的一對或單張梅花的聽牌跟注。打大以後，要再問一次，哪些輸給 QQ 的牌還願意跟注？',
        '試著把那手 A7 拆開。BB 在翻牌拿 A❤️7♠️ 和 A☘️7♠️ 都會跟到這裡。假設 BTN 是 Q♠️Q❤️，逐張發完河牌，平手各分一半，前者分到 15.9% 的底池，後者靠一張梅花就能成花，分到 33%。'
      ],
      chart:chart('BB 再過牌，BTN 全範圍打第二槍的比例',byCard(secondBarrel,id=>pct(id,bet)))
    },
    {
      title:'把「想打」和「想打多大」分開驗證',
      paragraphs:[
        '轉牌如果是 2❤️，BB 的 8♠️6♠️ 還在等河牌補順、兩對或三條。這手翻牌有 87.7% 跟，到了 2❤️ 有 94.1% 過牌。它和 K☘️J☘️ 這類聽花的牌，都給了 QQ 趁還領先時拿價值的理由。打 5.2bb 和 7.9bb 的 EV 幾乎相同，兩者都比過牌多賺約 0.29bb。',
        '到了 9☘️，打同樣的 7.9bb 就比過牌少賺約 0.44bb。先別急著把 QQ 放進過牌範圍，還有一個問題沒算過。把這筆下注縮到 33% 底池，輸給 QQ 的牌還肯不肯跟注？',
        '先假設河牌都過牌。跟 3.15bb 需要約 20% 的權益，跟 7.9bb 要 31.2%。對上這手 QQ，帶 A☘️ 的那組連跟大注所需的權益都有，沒梅花的那組連跟小注的門檻都達不到。真打起來還有詐唬和河牌下注，所以這筆試算只用來分辨哪些一對有本錢繼續，跟注率還得另外查。',
        '兩家各剩 26bb。轉牌打 7.9bb 被跟，河牌只剩 18.1bb，底池有 25.3bb，全下約七成池。轉牌改打 3.15bb 被跟，河牌剩 22.85bb，底池卻只有 15.8bb，得推將近一倍半底池。想讓對方拿一對連跟兩次，轉牌的尺寸會決定河牌能不能用合理的價格打光。'
      ],
      chart:chart('BTN 拿 QQ，打 7.9bb 相對過牌的 EV 差',byCard(secondBarrel,id=>queenGain(id,'R7.9',2)),'bb')
    },
    {
      title:'縮到 33% 底池，哪張轉牌讓你又能做價值下注？',
      paragraphs:[
        '把過牌當成同一個基準，這次改打 3.15bb。先沿著 9☘️ 比兩張圖，再回到 K🔷，看看同樣的調整有沒有效。',
        '在 9☘️，QQ 有約 87% 打 3.15bb。這筆小注只比過牌多賺約 0.055bb，卻比硬打 7.9bb 多賺約 0.49bb。復盤時先抓出錯用大注的牌，往往比細分哪些 QQ 能過牌更有幫助。'
      ],
      chart:{label:'BTN 拿 QQ，打 3.15bb 相對過牌的 EV 差',unit:'bb',
        rows:byCard(secondBarrel,id=>queenGain(id,'R3.15',3)),
        insight:'K🔷 和 9☘️ 的大注都輸給過牌，改打小注，卻只有 9☘️ 轉正。K🔷 讓 Kx 反超了 QQ，降價也無法讓這些頂對又成了願意跟注的弱牌。'
      }
    },
    {
      title:'同樣是 A7，哪一手會跟注 3.15bb？',
      paragraphs:[
        '9☘️ 上輪到大盲。先把 BTN 可能打小注的所有牌都放回來。A❤️7♠️ 對 Q♠️Q❤️ 只有 15.9%，對整段小注卻有 34.3% 的權益。照剛才的算法，跟完底池 15.8bb，兩家一路過牌，跟一次應該能賺約 2.27bb。',
        '實際上 A❤️7♠️ 跟注比棄牌少賺 0.114bb，有 99.5% 直接棄牌。換成 A☘️7♠️，跟了 99.9%。兩張底牌只換了一個花色，怎麼連能不能跟都反過來了？',
        '想像河牌發 2☘️。A☘️7♠️ 做成 A high 同花，有機會向較小的同花拿價值。不過 BTN 若拿 8☘️7☘️，早在轉牌就成了同花順，仍然贏你。拿 A❤️7♠️ 卻連一張梅花都沒有，碰到對手再打一次，多半很難把這一對帶到攤牌。A☘️ 還排除了對手能拿到的所有 A☘️ 組合，兩次面對的下注範圍也有差別。',
        '回到 BTN 的 QQ。打小一點確實能留下部分一對，但願意跟的那批 A7，剛好也是追上你的機會比較多的。所以估算 QQ 能拿多少價值，除了看 A7 有多常跟注，還得看跟注的 A7 有幾張 outs。'
      ],
      chart:riverPrice(wetCall,['Ah7s','Ac7s'],3.15,
        'A☘️7♠️ 對小注範圍有 52.1% 的權益，跟注 EV 很接近雙方過牌到底的試算。換成紅心 A，河牌還能再下注，連跟注值不值得都變了。')
    }
  ],
  transfer:'現在雙方各剩 26bb。打 7.9bb 被跟，和改打 3.15bb 被跟，河牌全下各是多大一注？',
  resolution:'前者剩 18.1bb，底池 25.3bb，推進去約 70% 底池。後者剩 22.85bb，底池 15.8bb，全下接近一倍半底池。試著把加注提前到翻牌。底池又大一截，轉牌再推，對方需要多少勝率才能跟？',
  rule:'先從翻牌實際的下注尺寸重建跟注範圍，再分開比較過牌、小注和大注。同一手超對可以在兩張轉牌上都想下注，卻只有一張適合打大。'
};

const raised={
  id:'core-turn-xrc',topic:'turn_xrc',title:'翻牌過牌加注被跟，轉牌該打光嗎？',
  aim:'算出加注後還有多少後手，分清楚誰想推、誰能慢打',
  tags:[...turnTags,'過牌加注被跟'],focus:'A7o',
  nodeIds:[...afterRaise,'xr-call','xr-2h-X',facingBet,afterChecks[0],single+'2h',facingShove],
  focusByNode:{[facingShove]:'T8s'},
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。7🔷6☘️5☘️ 上 BB 過牌，BTN 打 1.9bb。這次 BB 加到 7.1bb，BTN 跟注。光是翻牌這一街，兩家就各放了將近四分之一的起始籌碼。',
  question:'兩家都剩下約一個底池，為什麼拿兩對反而比順子更急著推？',
  feedback:'轉牌發 2❤️，BB 的 76s 幾乎全部直接推，98o 卻幾乎全過牌。先回到翻牌，從 BTN 跟這筆加注的價格，看看他可能拿哪些牌走到這裡。',
  sections:[
    {
      title:'加到 7.1bb，BTN 還要補多少？',
      paragraphs:[
        'BTN 已經放了 1.9bb，所以再補 5.2bb 就能跟。跟完底池是 5.7 加上兩份 7.1，合計 19.9bb。假設現在就攤牌，跟注要分到 5.2 ÷ 19.9，約 26% 的底池。實際上，兩人各還有 20.8bb，拿一手邊緣牌跟進去，轉牌可能得面對滿池下注。',
        '打開 BTN 面對加注的策略。AKo 幾乎全部棄牌，88 則幾乎都再推回去。QQ 和 77 幾乎全部跟注，連 98o 也超過九成平跟。只看 BTN 沒有再加注，就把最大的順子排除掉，會低估 BB 推進去時可能碰到的牌。'
      ]
    },
    {
      title:'兩對想推，順子為什麼能等？',
      paragraphs:[
        '在 2❤️，假設 BB 拿 7❤️6❤️，BTN 拿 Q♠️Q❤️。河牌發 5，BB 最好的兩對還是 7 和 6，BTN 卻能用 Q 和 5 反超。發 2 也一樣，這次 BTN 用的是 Q 和 2。BB 現在推，QQ 若棄牌，這些反超機會就消失了。QQ 若跟，BB 在領先時把籌碼放了進去。',
        '換成 BB 拿 98o，同樣的 QQ 已經沒有牌能反超。讓 QQ 在轉牌自己下注，或等到河牌再拿價值，都有吸引力。BB 過牌後，BTN 全範圍仍有約三分之二會打。這裡 BB 拿 98o 直接推，平均比過牌少了約 1.07bb。',
        '從 BTN 的位置看，T♠️8♠️ 在翻牌面對 7.1bb 幾乎都跟。轉牌碰上 7❤️6❤️ 推進來，只有 18.2% 權益。可是 BB 拿 T☘️8☘️，順子和同花都還沒補到，也有超過九成九全下。這次 T♠️8♠️ 一張能獨贏的河牌都沒有，怎麼還能分到 39.8%？九張梅花都讓對方成花，另外 35 張兩人平分，算下來是 35 ÷ 44 ÷ 2。',
        '補 20.8bb 爭最後的 61.5bb 需要 33.8%。面對兩對，跟注的價格太貴，面對剛才那手半詐唬卻夠跟。實戰看不到底牌，得把這兩類和其他推牌組合一起算進去。',
        '換成 9☘️，連 98o 也得重新算。假設對手拿 T8，現在就有更大的順子。拿兩張梅花也已經成花。要決定哪些牌適合繼續推，先回去查這些手牌有多少會在翻牌跟這筆加注。'
      ],
      chart:chart('過牌加注被跟後，BB 在轉牌直接推的比例',byCard(afterRaise,id=>pct(id,a=>a.jam)))
    },
    {
      title:'把三條線放在一起，回頭看大盲的 A7o',
      paragraphs:[
        '三次都發 2❤️，BB 也都拿頂對頂踢腳。翻牌雙方過牌，BTN 把很多 KQ 留在範圍裡，BB 可以主動打。翻牌 BB 過牌跟注，BTN 先打過一槍，範圍裡多了很多 98。這時 BB 拿 A7o 幾乎都再過牌。',
        '第三次，BB 翻牌加到 7.1bb 被跟，轉牌 A7o 全部直接推。看見最後一列的 100%，還得回頭問一句。翻牌有多少 A7o 願意這樣加注？'
      ],
      chart:chart('同一張 2❤️，BB 拿 A7o 主動下注的比例',[
        ['雙方過牌',pct(afterChecks[0],bet,'A7o')],
        ['過牌跟注',pct(single+'2h',bet,'A7o')],
        ['過牌加注',pct(afterRaise[0],bet,'A7o')]
      ])
    },
    {
      title:'把下注頻率換回實際能碰到的組合',
      paragraphs:[
        '翻牌面對 1.9bb，BB 只把約 4% 的 A7o 加到 7.1bb。把前面每次選這條路的比例乘回去，轉牌同樣發 2❤️，三個底池裡的 A7o 剩下多少？',
        '最後把後手也放回來。只跟翻牌那一注，轉牌全下等於拿 26bb 去爭 9.5bb 的底池。加注被跟後，推約一個底池就能讓聽牌決定要不要打光。'
      ],
      chart:{label:'2❤️ 剛發出，BB 各條線剩下的 A7o',unit:' 組',
        rows:[['雙方過牌',afterChecks[0]],['過牌跟注',single+'2h'],['過牌加注',afterRaise[0]]]
          .map(([name,id])=>[name,+nodes[id].hands.A7o.reach.toFixed(2)]),
        insight:'過牌跟注後，A7o 還有約 1.45 組，轉牌卻幾乎都不主動打。拿到頂對的組合多，和願意拿頂對繼續下注，得分開估。'
      }
    },
    {
      title:'面對全下，同樣是 T8，哪一手能跟注？',
      paragraphs:[
        '回到 2❤️。大盲推 20.8bb，BTN 拿 T♠️8♠️。剛才分別試過兩對和沒中的聽牌。把大盲會推的所有牌依照組合數和全下頻率放回去，這手只分到約 22.3%，差打平的 33.8% 還很遠。',
        '換成 T☘️8☘️，權益升到 35.7%，跟注反而多賺 1.17bb。這次跟注就能攤牌，對手沒辦法在河牌再把你打掉。拿不準時，可以把約 35.7% 乘上最後的 61.5bb，再扣掉要補的 20.8bb。',
        '先單獨拿 7❤️6❤️ 出來看。T☘️8☘️ 有八張 4 或 9 可以成順，也有九張梅花能成花。把重複的 4☘️ 和 9☘️ 扣掉，還有十五張。下面先發 7☘️，剛才算的牌有哪一張贏不了？',
        '7☘️ 讓你成花，也讓 7❤️6❤️ 組成三張 7 加兩張 6 的葫蘆，實際贏的只剩十四張。把大盲換成 A♠️7❤️，同一張河牌只幫他做成三條，剛才的十五張就都算數了。',
        '還有六張。對上兩對，河牌配到一張 T 或 8 仍然輸。對方只剩一對 7，三張 T 和三張 8 都能反超。兩張底牌都沒換，可以贏的河牌卻從十四張變成二十一張。所以只算自己能補幾張順子或同花，會漏掉對手拿一對全下時，光是配對就能贏的機會。'
      ],
      chart:comparison('大盲推 20.8bb，BTN 跟注相對棄牌的 EV',()=>['Ts8s','Tc8c','QsQh'].map(c=>
        [boardText(c),margin(facingShove,c,'C','F')]),
        'QQ 也會跟注。7❤️6❤️ 只是大盲可能拿的一手，對手還會推一對和聽牌。選定對手的手牌可以數反超牌，決定要不要跟注則要看整段全下。','call','bb'),
      riverStudy:{board:nodes[facingShove].board,seats:['BTN','BB'],hands:[['Tc8c','Ts8s'],['7h6h','As7h']],initial:'7c'}
    }
  ],
  transfer:'同樣是 BB 過牌加注被跟，轉牌換成 K🔷，還能拿 A7o 推嗎？',
  resolution:'這條線的 A7o 已經全過牌了。K🔷 讓一對 7 降成中對，BB 的 76s 卻還是兩對，仍然很常直接推。自己拿的牌怎麼變，和整體範圍怎麼變，要各看一次。',
  rule:'過牌加注後，先算還剩幾倍底池，再從對手的跟注範圍裡挑一手會被你打掉的牌。讓它看河牌，對你是多一次拿價值的機會，還是多一次被反超的風險？'
};

function retainedStraights(id,name){
  const index=nodes[id].actions.findIndex(check);
  const suits=suitDecisions(id,'98s');
  return ['2h','9c','9d'].map(card=>{
    const total=suits.reduce((sum,h)=>h.combo.includes(card)?sum:sum+h.reach*h.freq[index],0);
    return [name+' · '+boardText(card),+total.toFixed(3)];
  });
}

const mixed={
  id:'core-mixed-flop',topic:'mixed_flop',title:'綜合翻牌，從翻前重建雙方範圍',
  aim:'固定位置和牌面，比較單次加注底池與 3bet 底池的打法',
  tags:['翻牌','Chip EV','30bb','BTN','BB','SRP','3bet pot'],focus:'98s',
  nodeIds:[IP,three+'-X',single,three],
  intro:'現在把翻前到轉牌串起來。兩次都是 30bb，BTN 開到 2.1bb。第一次 BB 跟注，第二次 BB 加到 8.2bb，BTN 跟注。翻牌都是 7🔷6☘️5☘️，BB 都過牌。這次你坐在 BTN，拿到 98s。',
  question:'翻前多一次加注，為什麼天順就能慢打？',
  feedback:'把四種花色的 98s 合起來看，BTN 在單次加注底池幾乎都打，在 3bet 底池卻大多 check back。先比較兩次 BB 的過牌各留下了哪些牌，再算分兩街下注，河牌要打多大才能打光。',
  sections:[
    {
      title:'兩次都輪到 BTN，前面的過牌有什麼不同？',
      paragraphs:[
        '第一次 BB 翻前跟注，BTN 仍是翻前最後加注的人。BB 過牌後，BTN 可以決定要不要延續下注。第二次 BB 才是翻前最後加注的人。他先放棄延續下注，BTN 才有機會出手。',
        '先看 3bet 底池。BB 拿 QQ 幾乎都先打，拿 AA 卻還有約兩成過牌。如果 BTN 拿 KK，看到對手過牌，原本能贏的 QQ 已經少了很多，輸給的 AA 卻還有一部分在。',
        '從 BB 的 K❤️Q❤️ 也能看出差別。單次加注底池面對 1.9bb 全部棄牌，勉強跟注比棄牌少賺 0.329bb。3bet pot 面對 4.5bb 卻跟了 66.2%，跟也只比棄牌多賺 0.012bb。後者跟注雖然要多補 2.6bb，對手的下注卻只占底池四分之一。換了翻前範圍和跟注成本，原本連小注都跟不起的 K high 就到了跟棄邊界。'
      ],
      chart:chart('同一張翻牌，BB 整個範圍的過牌率',[
        ['單次加注底池',pct(single,check)],['3bet pot',pct(three,check)]
      ])
    },
    {
      title:'過牌以後，只靠轉牌和河牌來得及嗎？',
      paragraphs:[
        '單次加注底池有 5.7bb，每人還有 27.9bb。假設翻牌都過牌，轉牌打滿池被跟，到河牌仍有 22.2bb，要打進 17.1bb 的底池。對方一路平跟的話，想打光就得有一街下超過底池。',
        '3bet 底池已經有 17.9bb，每人只剩 21.8bb。翻牌 check back，轉牌就算只打半池被跟，河牌剩 12.85bb，推進 35.8bb 的池裡只要再打約三成六。這時留著天順，讓對手有機會把沒中的牌變成一對，代價就小多了。',
        '回想 BTN 在這張翻牌拿的 88。這手也擋住對手的順子，但如果讓兩張高牌免費看到轉牌，中一對就可能反超。兩個底池裡，BTN 拿 88 幾乎每次都下注。慢打來得及，還得看這手牌多怕下一張。',
        '輪到 BTN 考慮用 88 打小注時，也別把對手過牌想成一排高牌等著棄牌。3bet pot BB 拿 A☘️Q☘️ 過牌後遇到 4.5bb，幾乎都加回來。這筆小注能讓一部分 K high 放棄，也得準備面對強聽牌反擊。',
        '這也是比較兩個範圍時值得一起挑 98s 和 88 的原因。兩手都很強，一手能等對手中一對再拿價值，另一手卻有理由現在就讓他棄牌。'
      ],
      chart:chart('BB 過牌後，BTN 全範圍和 98s 的過牌率',[
        ['全部 SRP',pct(IP,check)],['全部 3bet',pct(three+'-X',check)],
        ['98s SRP',pct(IP,check,'98s')],['98s 3bet',pct(three+'-X',check,'98s')]
      ])
    },
    {
      title:'下一次遇到陌生的翻牌，從哪裡開始？',
      paragraphs:[
        '假設翻牌兩家都過，轉牌同樣發 2❤️。BTN 翻前各帶進四組 98s，2❤️ 不會擋到任何一組。把四組乘上剛才的過牌率，就知道有多少組最大順跟著看到了轉牌。',
        '進階比較也可以這樣做。這次從單次加注底池換到 3bet 底池，後手和兩家的範圍一起變了。想研究碼量，先固定位置、翻前行動和牌面，觀察同一手 98s 隨後手加深，什麼時候該提早下注拿價值。'
      ],
      chart:{label:'翻牌雙方過牌，2❤️ 上 BTN 剩下的 98s',unit:' 組',
        rows:[['單次加注底池',IP],['3bet pot',three+'-X']].map(([name,id])=>{
          const n=nodes[id],hand=n.hands['98s'];
          return [name,+(hand.reach*hand.freq[n.actions.findIndex(check)]).toFixed(2)];
        }),
        insight:'身為 BB，看到 BTN check back，單次加注底池可以先扣掉幾乎所有 98s。換成 3bet pot，卻還有三組多要防。轉牌想主動打大，先重算會遇到的順子。'
      }
    },
    {
      title:'9☘️ 和 9🔷 都擋了一組，少掉的順子一樣多嗎？',
      paragraphs:[
        '回到單次加注底池，拆開那 0.12 組。9☘️8☘️ 在翻牌有最大順，也有同花聽牌。轉牌如果是 7☘️，甚至會變成同花順。四種花色裡，這一副有 11.5% 會過牌，另外三副各只過 0.1%。',
        '所以轉牌一發 9☘️，剛才最常慢打的那一副就不可能在對手手裡了。0.118 組裡面扣掉 0.115 組，只剩下 0.003 組。改發 9🔷，卻還有 0.117 組。',
        '換成 3bet 底池，四副 98s 都有將近八成或更多會過牌。所以不管轉牌發哪一張 9，剩下的 98s 組合數都很接近。',
        '換成 8☘️，單次加注底池裡 BTN 的 98s 也只剩約 0.003 組。它和 9☘️ 擋住的都是最常過牌的 9☘️8☘️。但 7658 只要拿一張 9 就能成順，下一步要重新數 9x，不能照搬 7659 上其餘 8x 的組數。'
      ],
      chart:comparison('BTN 翻牌 check back，看到這張轉牌還剩幾組 98s？',()=>[
        ...retainedStraights(IP,'SRP'),...retainedStraights(three+'-X','3bet')
      ],'這張圖只算 98s。轉牌發 9，拿一張 8 就有順子，T8 還能做成更大的順子。9☘️ 也讓兩張梅花成花。',null,' 組',2)
    }
  ],
  transfer:'單次加注底池裡，如果轉牌換成 8☘️，對手的 98s 還剩多少？',
  resolution:'同樣剩 0.003 組。8☘️ 和 9☘️ 擋到的是同一副 9☘️8☘️。不過這次換成拿一張 9 就有順子，所以還得重找對方有多少其他的 9。',
  rule:'先從翻前找出兩家能帶進來的牌，再看上一步行動留下多少組。把後手除以底池，估計還有幾條街能拿價值，最後才選手牌和下注尺寸。'
};

export const turnCourseCore=[checkedThrough,betCalled,raised,mixed];
