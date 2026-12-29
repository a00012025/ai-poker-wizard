import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {five,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','SB','BB','BvB','limp','25% left','18%','16%','15.2%'];
const even=five('equal','SB'),sb=even.at(-1);
const complete='bi15-C-R3',back='bi15-R3.5-R8',catchJam='bi15-R3.5-R30';

const traps={
  topic:'icm_bvb_preflop',id:'core-bubble-traps',title:'全桌 30bb，小盲連 AA 都 limp，大盲加注以後呢？',
  aim:'從同一手牌出發，沿 limp 與直接加注兩條路追蹤平跟、再加注與全下',
  tags:[...tags,'對稱碼量','30bb','limp raise'],focus:'AA',
  approachStudy:'approach/equal/SB/152/AA/call/chip',
  pressurePreset:{track:'equal',remaining:152,hero:6,villain:7},
  nodeIds:[sb,...even.slice(0,-1),'i15-BB-limp',complete,'i15-BB-SB',back,catchJam],
  focusByNode:{'i15-BB-limp':'Q3o','i15-BB-SB':'A2o',[back]:'T9s',[catchJam]:'T9s'},
  intro:'千人賽剩 152 人，八家都是 30bb，前面都蓋，小盲拿 AA。只要再補半個大盲就可以讓大盲決定要不要加注。萬一他看都不看就過牌，帶著 AA 打一個才 3bb 的底池，會不會太可惜？',
  question:'如果大盲六成以上會過牌，為什麼小盲還願意把幾乎每一組 AA 都留在 limp 裡？',
  feedback:'先從小盲所有想玩的牌看。這桌有超過八成的牌要 limp，裡面有很多遇到加注會想棄牌的牌。再換大盲拿一手 Q3o，想想看到這個 limp，會不會想先加一次。',
  sections:[
    {title:'從剩 25% 到泡沫期，多補的是哪些牌？',paragraphs:[
      '只算籌碼，小盲約 55% limp，27% 加到 3bb，另外有少量直接推。剩 250 人，limp 只多一點。從 180 人到 160 人，limp 一次增加了將近 14%。',
      '這兩次小盲能選的非全下加注都是 4.5bb。剩 180 人約 18% 會開這個尺寸，到了 160 人只剩約 8%。蓋牌也從約 15% 降到 11%。一邊少加注，另一邊少蓋，兩邊都有牌走進 limp。',
      '小盲只要再放半個大盲就能補到 1bb，大盲過牌就能看翻牌。如果加到 4.5bb，要先多放 4bb，碰到再加注，能直接放掉這筆錢的牌就沒那麼多。這正是小盲為什麼需要先想好 limp 以後的計畫。'
    ],chart:progression('全桌 30bb，棄牌到 SB 時 limp 的比例',even,id=>rate(id,'C'),
      '剩 18% 跟 16% 兩次加注尺寸相同，limp 卻明顯增加。最後改成能開 3.5bb，limp 依然超過八成。','call')},
    {title:'小盲願意補，大盲就能隨便加嗎？',paragraphs:[
      '剩 152 人，小盲 limp 後，大盲可以免費看翻牌，也能再出 2bb 加到 3bb。拿到 Q3o，原解約四成會加。如果小盲棄牌，大盲就不用拿 Q high 打到攤牌。',
      '把位置換回來。小盲拿 Q3o 每次都 limp，大盲加到 3bb 就每次都棄牌。要是每一手 limp 都這麼容易趕走，拿到大盲自然會很想加。真正碰到 3bb，小盲卻只蓋約 37%，剩下有平跟也有反擊。',
      'AA 就是很適合留下來反擊的牌。對手過牌，翻出 K 或 Q，你手上的 AA 還是超對。對手加注，連原本面對 3.5bb 會直接棄牌的 Q3o，都有機會先多放進 2bb。',
      '回頭看 AA limp 和開到 3.5bb 的 EV。兩者只差約 0.001 個獎金 EV 單位。接近全補是這份解的分配，實戰真正值得注意的是 limp 裡保留了多少能承受加注的強牌。'
    ],chart:progression('只拿 AA，小盲 limp 的比例',even,id=>rate(id,'C','AA'),
      '剩 25% 幾乎都加注，剩 18% 已經八成以上 limp。小盲的 limp 範圍變寬，同時也加進了最強的口袋對。','call')},
    {title:'limp 再加到 9bb，除了 AA 還有誰？',paragraphs:[
      '固定在剩 152 人。小盲先補，大盲加到 3bb，輪回小盲。再跟 2bb，底池就有 7bb，兩家各剩 27bb。如果加到 9bb 被跟，底池就變 19bb，兩家各剩 21bb。',
      '六組 AA 裡約 5.72 組先 limp。遇到 3bb，這些 AA 幾乎全部加到 9bb。QQ 也有約五組先補，碰到一樣的加注，這批 QQ 卻幾乎都跟。平跟的範圍裡還是能出現很大的對子。',
      '再看 K5o。十二組裡約 11.7 組先補，再加到 9bb 的約有 4.4 組。手上一張 K，能減少大盲的 KK 和 AK，只跟的話，翻牌中一對 K 又怕輸踢腳。原解跟和再加只差約 0.0001，這一手比較適合拿來理解為什麼弱牌也能選再加注。'
    ],chart:chart('假設大盲加到 3bb，小盲原先 limp 的牌有幾組再加到 9bb？',()=>['AA','QQ','K5o','T9s'].map(h=>[
      h,handCombos(complete,h,'R9')]),
      'K5o 只用一部分再加，組合數卻快追上 AA。這裡先用 limp 比例篩一次，再乘上遇到 3bb 的再加注比例。','raise',' 組')},
    {title:'同一手 T9s，先補和先加的計畫不同',paragraphs:[
      '小盲拿 T9s，四組裡約 3.18 組先補。大盲加到 3bb，這批 T9s 幾乎全部跟。能用 2bb 繼續看翻牌，沒有必要每次都把對手趕走。',
      '剩下約 0.82 組，第一步就加到 3.5bb。現在大盲加到 8bb，T9s 卻幾乎全部推 30bb。大盲拿 A2o 面對 3.5bb 約九成九會加到 8bb，這段範圍裡確實有不少目前領先 T high、卻可能經不起再加注的牌。',
      '如果大盲面對 3.5bb 就直接推 30bb，T9s 全部棄牌。兩個動作都叫 3bet，碰到前者還能讓對方放棄，後者就只剩拿勝率去換這個底池。不要把願意反推的牌直接收進跟注全下表。',
      '最後把分母還原。原本四組 T9s，只有約五分之一先加到 3.5bb。還要碰到大盲真的加到 8bb，才會看到剛才那個接近全部直接推的決定。'
    ],chart:chart('T9s 的四組牌，沿著兩條路各留了多少？',()=>[
      ['先 limp',handCombos(sb,'T9s','C')],['先開 3.5',handCombos(sb,'T9s','R3.5')],['遇 8 再推',handCombos(back,'T9s','R30')]],
      '前兩列合起來是四組。最後一列從第二列繼續往下看，假設大盲已加到 8bb，不能再加回前兩列。',['call','raise','jam'],' 組')},
  ],
  transfer:'對手過牌很多，只有拿到大牌才會對 limp 加注，你會先回頭看哪兩手？',
  resolution:'AA 引出弱牌加注的機會變少，直接把底池造大的價值相對增加。K5o 遇到加注時能打掉的牌也變少，先檢查還要不要再加到 9bb。兩手原本都能 limp-raise，受到影響的原因卻不同。',
  rule:'小盲先決定哪些牌願意補，再比較大盲過牌、加注後保留籌碼和直接全下的範圍。每次比較，都只從上一步留下來的牌開始。'
};

const short=five('far','SB'),calls=five('far','BB-SB-jam');
const raised='t11601-BB-SB',half='fu-11601-SB-R2.25-R4.5',all='fu-11601-SB-R2.25-R10';
const iso='as10-limp-iso',pushed='as10-limp-jam';

const shortBlind={
  topic:'icm_bvb_preflop',id:'core-bubble-short-blind',title:'小盲 10bb，大盲 15bb，為什麼幾乎不再 limp？',
  aim:'對照 Chip EV 的 limp 反推，跟泡沫前開池後跟注全下或蓋牌的不同計畫',
  tags:[...tags,'非對稱','10bb','15bb','limp jam','raise call'],focus:'AA',
  approachStudy:'approach/far/SB/152/AA/call/chip',
  pressurePreset:{track:'far',remaining:152,hero:6,villain:7},
  nodeIds:[...short,'s17636-BB-limp',iso,pushed,...calls,raised,half,all],
  focusByNode:{[iso]:'99',[pushed]:'Q3o',[raised]:'K5o',[half]:'K5o',[all]:'K5o',[calls.at(-1)]:'K5o'},
  intro:'千人賽，棄牌到小盲。你有 10bb，大盲有 15bb。剛才全桌 30bb 的時候，小盲越靠近錢圈越常 limp。現在只剩對手的三分之二，想少花一點錢看翻牌，limp 應該更有吸引力吧？',
  question:'連 AA 都很少 limp，原本打算 limp 後再推的牌要改怎麼打？',
  feedback:'只算籌碼，這桌約四分之一的牌 limp。剩 250 人就降到不到百分之一。剩 152 人，99 每次都推，AA 卻有 99.94% 開到 2.25bb 等大盲反擊，只有 0.06% 先 limp。另外還有一些牌，開池以後是準備棄牌的。',
  sections:[
    {title:'先看 limp 從哪一步開始變少',paragraphs:[
      '只算籌碼，SB limp 26.2%，開到 2bb 不到 1%，直接推約一半。剩 250 人，開到 2bb 變成 14%，推約 54%，棄牌率從約 23% 升到 31%。少補的牌分別去了三個地方。',
      '跟全桌 30bb 有什麼不同？先忽略盲注。這桌小盲只要輸掉有效籌碼就出局，大盲輸了還有 5bb。小盲可以只補 0.5bb，但要等大盲過牌，才確定能用 0.5bb 看翻牌。',
      '越靠近錢圈，大盲越有條件讓你用全部籌碼做決定。剩 152 人，小盲對大盲的風險溢價約 19.7%，反過來大盲對小盲只有 6.5%。這兩個數字是拿來比較打光的壓力，不能直接解釋半個大盲值多少。'
    ],chart:progression('小盲 10bb，大盲 15bb，棄牌到小盲時 limp 的比例',short,id=>rate(id,'C'),
      '先注意轉折發生在 Chip EV 換成剩 25% 時。到了泡沫期，limp 後的打法只適用在非常少見的情況。','call')},
    {title:'回到只算籌碼，看看哪些牌原本想 limp-jam',paragraphs:[
      '先固定 Chip EV。小盲 limp，大盲可以過牌、加到 2.5bb、加到 4bb，或直接放到 10bb。只看大盲加到 2.5bb 這一條，小盲再跟 1.5bb 就能看翻牌。',
      '99 原本有約 96% 先補，遇到 2.5bb 幾乎全部推回去。能讓對手先把一部分籌碼放進來，再逼兩張高牌決定願不願意跟注全下。AA 則有一半左右平跟，讓對手翻牌還有機會再下注。',
      'Q3o 也有約四分之一會反推，是不是代表它也有辦法跟注 10bb？直接換到大盲第一步就放滿的情況，Q3o 全部棄牌。T9s 剛好反過來，遇到 2.5bb 幾乎都只跟，遇到 10bb 也跟。同樣把 10bb 放進去，先推可以讓對方放棄，跟注只剩攤牌這一個贏法。'
    ],chart:chart('Chip EV，已經 limp，遇到大盲加到 2.5bb，SB 再推 10bb 的比例',()=>['AA','99','T9s','Q3o'].map(h=>[
      h,rate(iso,'RAI',h)]),
      '從 99 往下看，Q3o 比 T9s 更常反推。遇到大盲先全下，這兩手的跟注順序卻反過來。','jam')},
    {title:'剩 152 人，什麼牌可以直接推？',paragraphs:[
      '大盲跟注 10bb 的比例從 Chip EV 約 45% 一路降到 17%。只算籌碼時，SB 直接推，大盲會拿 66、T9s 跟。剩 152 人，這兩手都棄牌，77 卻還會跟注。小盲拿 99 直接推，能向 77 拿價值，還能讓 JTo 棄牌。假如看到攤牌，JTo 對 99 約能分到 46% 的底池。',
      '再看原本的 54s。剩 180 人還是全部直接推，剩 160 人部分改開 2.25bb，到 152 人幾乎全部棄牌。大盲明明越來越常放棄，小盲的 54s 卻不敢再推，原因在哪裡？',
      '被跟注時，小盲冒的是整場比賽的風險，54s 又擋不到 AA、AK，還常常要追著大對子跑。看到對手少跟注，還得同時檢查剩下哪些牌會跟注，以及自己輸掉以後會失去多少。'
    ],chart:progression('SB 先推 10bb，BB 的跟注率',calls,id=>rate(id,'C'),
      '圖裡每一列都是大盲的決定。對方越來越常蓋，並沒有讓小盲可以一路把全下範圍放寬。','call')},
    {title:'大盲也有一手想先推、不想跟注的 K5o',paragraphs:[
      '現在小盲直接開到 2.25bb。大盲拿 K5o 面對這個尺寸，約 96% 加到 10bb。小盲如果先推，大盲拿完全一樣的牌卻每次都棄牌。T9s 也有類似情況。',
      '從大盲看，小盲拿 Q8o 或 K5o 都可能先加到 2.25bb，遇到全下卻幾乎全部棄牌。大盲這一次可以讓對方放棄已經投入的 2.25bb。若是小盲先推，K5o 跟注了只能靠攤牌去贏。',
      '再換小盲拿 AA，這正是想把價格留在 2.25bb 的理由。直接推，大盲的 K5o 跟 T9s 都會棄牌。只加到 2.25bb，有些對手卻會自己把籌碼放到 10bb。'
    ],chart:chart('剩 15.2%，大盲面對開池選擇全下，或面對全下選擇跟注',()=>['T9s','K5o'].flatMap(h=>[
      [h+' 先推',rate(raised,'R10',h)],[h+' 跟注全下',rate(calls.at(-1),'C',h)]]),
      '同一手每兩列一起看。前者有機會讓小盲蓋牌，後者沒有。兩次拿到的對手範圍也不同。',['jam','call','jam','call'])},
    {title:'回到小盲，開到 2.25bb 前就要知道怎麼收尾',paragraphs:[
      '小盲自己的 K5o 約 44% 先加到 2.25bb，約 56% 直接推。只看開池的這一段。大盲推回來，還得補 7.75bb 才能爭 21bb。小盲的 K5o 全部棄牌，AA、KK、QQ 都跟注。',
      '如果大盲只加到 4.5bb，小盲的 K5o 約三分之二會放掉，還有一部分可以反推。反推比棄牌低約 0.0016 個獎金 EV 單位，混合比例要留意收斂誤差。大盲直接放滿時，K5o 跟注比棄牌低約 1.15，這一次的差距就大多了。',
      '實戰先記 AA 和 K5o。你在小盲開到 2.25bb，大盲若拿原本不願跟 10bb 全下的牌推回來，你拿 AA 就能跟注。換成 K5o，棄牌還能留下 7.75bb。',
      '如果大盲很少推回來，先看他多出的是平跟還是棄牌。多平跟，AA 靠對手再推拿到的價值會減少，K5o 偷盲又不容易成功，翻後還得先行動。多棄牌，K5o 才真正多了直接贏下底池的機會。'
    ],chart:chart('SB 開到 2.25bb，BB 放到 10bb，SB 開過的牌會跟多少？',()=>['AA','QQ','K5o','Q8o'].map(h=>[
      h,rate(all,'C',h)]),
      '同一個開池裡，保留了能跟注全下的強牌，也有一些只想先拿下底池的牌。先分清這兩批，再決定要怎麼調整。','call')},
  ],
  transfer:'碰到一位大盲，對開池很少反推，卻很愛跟進來看翻牌，哪些理由會變弱？',
  resolution:'AA 靠誘推賺到的部分變少，還要看他翻後會不會繼續跟注。K5o 當下拿走底池的機會也變少，翻後又得先行動。對手少推的那些牌去了跟注還是蓋牌，才決定開池能不能再加幾手。',
  rule:'BvB 先看誰能淘汰誰。limp、開池、直接推分開規劃，再把能反推跟能跟注全下的牌各自挑一次。'
};

export const bubbleBlinds=[traps,shortBlind];
