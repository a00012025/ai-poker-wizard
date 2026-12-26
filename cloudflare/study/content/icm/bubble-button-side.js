import {gap} from '../../frequency.js';
import nodes from '../../data.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {combos,ev,versus} from '../final/seat-evidence.js';

const open='t11618-BTN',sb='br-t11618-BTN-R2',bb='bub-11618-BTN-BB-R2';
const four=sb+'-R4-F',fourHalf=sb+'-F-R4p5',sbCall=four+'-R12',bbCall=fourHalf+'-R12';
const fourteen=sb+'-R14-F',twelve=sb+'-F-R12';
const tags=['ICM','泡沫前','非對稱碼量','15.2%','BTN','SB','BB','12bb','3bet'];
const pressurePreset={id:'t11618',hero:5,villain:6,pressureMetric:'rp'};
const withHands=(hands,read,label)=>hands.map(h=>[label+' · '+h,read(h)]);
const both=(hands,read)=>[...withHands(hands,h=>read(h,true),'小盲'),...withHands(hands,h=>read(h,false),'大盲')];
const blockers=['A9o','K5s'],aces=['ATs','AJs'];

const kingFive={
  id:'bubble-button-king-five',title:'底池都是 8bb，怎麼換成小盲 3bet，就輪到 K5s 推了？',
  focus:'K5s',holding:'Ks5s',tags:[...tags,'A9o','K5s','4bet jam','阻擋效應'],
  pressurePreset,nodeIds:[four,fourHalf,open,sb,bb,sbCall,bbCall],
  focusByNode:{[sbCall]:'A9o',[bbCall]:'K3o',[bb]:'K3o'},
  intro:'千人賽剩 152 人，CO 只剩 4bb，已經棄牌。你在 BTN 有 12bb，拿 K♠️5♠️ 開到 2bb。14bb 的小盲加到 4bb，16bb 的大盲棄牌。換個情況，小盲棄牌，大盲加到 4.5bb。',
  question:'兩種情況輪回你，底池剛好都是 8bb。你推回去，都得再放 10bb。拿 K5s 推，哪一家比較容易棄牌？如果換成 A9o 呢？',
  feedback:'K5s 比較能讓小盲棄牌，A9o 則比較能讓大盲棄牌。把兩家原本要 3bet 再棄牌的範圍攤開，會發現你最想拿來擋強牌的那張 A，有時剛好也擋掉一大堆希望對手拿到的牌。',
  transfer:'假如小盲拿 A9o、A8o 都直接棄牌，少掉的 3bet 全部改由弱 Kx 補上，這些 Kx 遇到全下也都會棄牌。還能照原本的比例拿 K5s 推嗎？',
  resolution:'這樣拿 K 的代價會變高。原本拿 K5s，小盲還有很多弱 Ax 可以 3bet 再棄牌。現在你手上的 K 會擋到更多要棄牌的組合。即使小盲的 3bet 頻率完全一樣，還是得重新比較拿 K 跟拿 A 各能打掉多少牌。',
  rule:'要選一手牌 4bet jam，先把對手的 3bet 分成會跟和會棄兩段。你手上的牌如果兩邊都擋到，要算最後剩下的比例。接著再比被跟注的勝率，以及你放棄平跟損失了多少 EV。',
  sections:[
    {title:'先固定 2bb 這個開池尺寸',paragraphs:[
      'BTN 拿 K5s 大約有 89% 開到 2bb，拿 A9o 卻只有 6% 左右，其餘的 A9o 一開始就加到 11.9bb 或直接全下。先只看開到 2bb 又被 3bet 的這部分。',
      '對大盲，A9o 有七成推回去，K5s 幾乎都棄牌。換成小盲，A9o 反而幾乎都棄牌，K5s 有四成推回去。這個差異連方向都反了。',
      '小盲加到 4bb，跟注只要補 2bb。大盲加到 4.5bb，跟注得補 2.5bb。價格可以幫忙解釋 K5s 為什麼對小盲還會跟注，卻解釋不了為什麼面對比較便宜的價格，A9o 反而直接棄牌。'
    ],chart:chart('BTN 面對哪一家 3bet，會拿這手牌推 12bb？',()=>both(blockers,(h,s)=>rate(s?four:fourHalf,'R12',h)),
      '前兩列是小盲加到 4bb、大盲棄牌。後兩列是小盲棄牌、大盲加到 4.5bb。','jam')},
    {title:'小盲還有大盲要顧，會拿什麼牌加到 4bb？',paragraphs:[
      'BTN 開到 2bb，小盲很少平跟。光是平跟，他就得再補 1.5bb，後面還有一個可以再加注、籌碼比他多的大盲。大盲如果前面只剩 BTN，補 1bb 就能看翻牌。',
      '小盲直接全下不少，留給加到 4bb 的卻只有 4.6%。AA、KK 幾乎全部放在這裡，AQo 和大部分 AJo 則直接推。再往下找，會看到約一半的 A9o 和 KJo 又回來加到 4bb。這部分的 3bet 很極化。',
      '大盲的 4.5bb 卻有 14% 多。AQo、AJo 幾乎都在，另一端有 K3o、Q5o。小盲愛拿來加到 4bb 的 A9o，大盲則完全不拿來加到 4.5bb。'
    ],chart:chart('同樣面對 BTN 開到 2bb，兩家怎麼分配 3bet？',()=>[
      ['小盲 · 4bb',rate(sb,'R4')],['大盲 · 4.5bb',rate(bb,'R4.5')],
      ['小盲 · 全下',rate(sb,'R14')],['大盲 · 全下',rate(bb,'R12')]],
      '分母是各自輪到行動時的整個範圍。大盲這兩列限定小盲先棄牌。',['raise','raise','jam','jam'])},
    {title:'你拿 A9o，小盲自己的 A9o 還剩多少？',paragraphs:[
      '假設你拿 A♠️9🔷。四張 A 剩三張，四張 9 也剩三張。九種搭配裡，A❤️9❤️ 和 A☘️9☘️ 是同花，所以小盲最多剩七組 A9o。',
      '小盲約一半的 A9o 會加到 4bb，碰到你全下時全部棄牌。你拿 K5s，他大約有六組 A9o 走這條線。你自己拿 A9o，就只剩三組半。再加上 A8o、ATo 裡會棄牌的部分，手上這張 A 會擋掉很多你想打掉的牌。',
      '你確實也把小盲的 AA 擋掉了一半。不過換成 K5s，一樣能把 KK 擋掉一半。最後拿 A9o 比拿 K5s 少碰到一組多會跟注的牌，卻少了四組多會棄牌的牌。'
    ],chart:chart('小盲已經加到 4bb，你推回去還剩幾組？',()=>[
      ...withHands(blockers,h=>versus(sbCall,h,'F','weight'),'棄牌'),
      ...withHands(blockers,h=>versus(sbCall,h,'C','weight'),'跟注')],
      '每一列都先扣掉 BTN 的底牌，再按小盲加到 4bb 以後各手牌跟注或棄牌的頻率計算。',['fold','fold','call','call'],combos)},
    {title:'換成大盲，你的 K 和 5 又剛好擋到哪些牌？',paragraphs:[
      '你拿 K♠️5♠️，大盲的 K3o 和 Q5o 原本各有十二組，現在都只剩九組。這兩手只要加到 4.5bb，後面對全下就會棄牌。',
      '換成 A9o，K3o 和 Q5o 都沒擋到。反而是 AQo 和 AJo 這兩手大盲很常加到 4.5bb 再跟注的牌，各少了三組。現在輪到 A9o 比較容易讓對手棄牌。',
      '所以拿 A9o 推，對小盲估計有 58% 能直接拿下底池，對大盲則有 63%。拿 K5s 推，這兩個數字變成 60% 和 58%。'
    ],chart:chart('扣掉 BTN 手上的牌，哪一家比較常棄牌？',()=>both(blockers,(h,s)=>versus(s?sbCall:bbCall,h,'F','share')),
      '用各自已經 3bet 的組數作分母。這裡只扣自己的兩張牌，沒算前面幾家可能棄掉哪些牌。','fold')},
    {title:'K5s 有個容易看錯的地方',paragraphs:[
      '假設有人跟注，你拿 K5s，碰到大盲反而有接近 33% 勝率。換成小盲，只剩 25%。明明被大盲跟注比較好，怎麼 K5s 只對小盲推？',
      '這裡可以先看對手要再放多少。小盲要補 8bb，輸了只剩 2bb。大盲只要補 7.5bb，輸了還有 4bb。小盲面對你推回去，會把 A9o、KJo 都棄掉，留下來的 AA、KK、AKs 佔了很大的比例。',
      '如果讓這些原本要棄的牌都攤牌，K5s 對小盲這一段只有約 39% 勝率，對大盲那一段卻有約 61%。對小盲推，能打掉很多原本就領先你的牌。但光是知道打掉哪些牌，還不足以判斷哪一次全下的獎金 EV 比較好。'
    ],chart:chart('只看會跟注全下的牌，BTN 有多少勝率？',()=>both(blockers,(h,s)=>versus(s?sbCall:bbCall,h,'C','eq')),
      '每一列只算一對一攤牌。平手各算一半。上一張圖算能不能打掉對手，這張算沒打掉以後的結果。')},
    {title:'最後比較推回去值不值得',paragraphs:[
      'K5s 對大盲推，獎金 EV 比棄牌少約 0.097。對小盲推則多約 0.022。不過對小盲平跟也多約 0.011，三種行動的差距其實很小。',
      'A9o 對大盲推和跟也只差約 0.004。頻率容易受收斂誤差影響，不需要硬背哪一手推四成或七成。相對清楚的差別在於，對小盲推 A9o、對大盲推 K5s，兩邊的 EV 都低於棄牌。',
      '下次碰到很會拿弱 Ax 來 3bet 的對手，先看他被推以後會把那些 Ax 怎麼打。如果大部分都會棄牌，你拿著 A 再加注，阻擋效應就沒有想像中那麼好。'
    ],chart:chart('BTN 直接推，比棄牌多多少獎金 EV？',()=>both(blockers,(h,s)=>gap(s?four:fourHalf,h,'R12','F')),
      '來自兩家各自的原解。除了對手範圍不同，3bet 尺寸和雙方打輸後剩下的籌碼也不同，無法只歸給阻擋效應。',null,ev)},
  ],
};

function jamCombos(hero,hand){
  const jam=opposition(nodes[sb],hero).find(g=>g.code==='R14');
  return +jam.kept.find(row=>row.name===hand).w.toFixed(2);
}

const suitedTen={
  id:'bubble-button-suited-ten',title:'BTN 拿 ATs，為什麼對大盲全下會跟，對小盲反而棄牌？',
  focus:'ATs',holding:'AsTs',tags:[...tags,'ATs','AJs','3bet jam','跟注全下'],
  pressurePreset,nodeIds:[fourteen,twelve,open,sb,bb,sb+'-R4',sb+'-R14'],
  focusByNode:{[sb]:'AJo',[bb]:'AJo',[sb+'-R4']:'KQo',[sb+'-R14']:'KQo'},
  intro:'千人賽剩 152 人。前面都棄牌，你在 BTN 拿 A♠️T♠️，12bb 開到 2bb。小盲有 14bb，大盲有 16bb。兩個人都能讓你出局，這裡只看一個盲位全下、另一個棄牌的兩種情況。',
  question:'小盲推 14bb，大盲棄牌。另一種情況是小盲棄牌，大盲推到有效 12bb。兩次都要再跟 10bb，哪一次你拿 ATs 比較想跟？',
  feedback:'兩次的底池賠率很接近。對小盲還稍微便宜一點，ATs 卻只跟大盲的全下。先找出兩家是怎麼打 AJo 的，再把手上的 T 換成 J，就比較容易看出原因。',
  transfer:'假設大盲的全下頻率不變，多推一些 AQo、AJo，少推一些弱同花 Kx。拿 ATs 和 AJs，還能跟得一樣寬嗎？',
  resolution:'拿 ATs，原本很多領先的對局會變成踢腳被壓制。拿 AJs 則要分開看，碰到 AJo 很常平分底池，碰到 AQo 仍然很不舒服。兩手牌不需要一起往同一個方向調整相同幅度。',
  rule:'面對全下，先確認實際能贏多少，再看對手會不會把壓制你的牌拿去用其他尺寸。尤其是 Ax，對手把哪幾手大 A 改成非全下 3bet，常常比他的全下頻率更值得注意。',
  sections:[
    {title:'小盲多推的 2bb，你贏不到',paragraphs:[
      '小盲推了 14bb，大盲已經棄牌。你最多只能跟到 12bb，多出來的 2bb 退給小盲。兩家各出 12bb，加上大盲的 1bb 和前注 1bb，最後一共 26bb。你要再補 10bb，只看籌碼需要約 38.5% 勝率。',
      '換成大盲推，小盲棄牌留下的是 0.5bb。底池變成 25.5bb，同樣補 10bb，需要約 39.2%。光看價格，反而是跟小盲比較划算。',
      '但這桌的 ATs 只跟大盲，遇到小盲全下就棄牌。換成 AJs，兩家都跟。這裡只看已經開到 2bb 的部分，ATs 大約有 84% 會這樣開，AJs 只有約 18%。'
    ],chart:chart('BTN 已經開到 2bb，面對誰全下會跟注？',()=>both(aces,(h,s)=>rate(s?fourteen:twelve,'C',h)),
      '兩次都是單挑，BTN 跟注輸了都會被淘汰。38.5% 和 39.2% 只算籌碼，還沒有考慮 ICM。','call')},
    {title:'先別看全下有多寬，找 AQo、AJo 和 QQ 去了哪裡',paragraphs:[
      '面對同一個 2bb，小盲有 13% 直接推，大盲約 11.5%。如果只根據這兩個數字，小盲推得還比較多。可是小盲拿 AQo、AJo 和 QQ，幾乎每次都直接推。',
      '大盲拿這三手卻幾乎都加到 4.5bb。也就是說，當你看到大盲全下，AQo、AJo 和 QQ 幾乎已經不在他的範圍裡。取而代之的是很多像 A9o、K7s、K6s 這些 ATs 原本領先的牌。',
      '先看這兩個位置在行動順序上的差別。小盲後面還有一個 16bb 的大盲，拿 AJo 直接推，能打掉大盲的 KQo 和 66。假如只加到 4bb，大盲拿 KQo 約有 78% 推回來，拿 66 則幾乎每次都推。輪到大盲時只剩 BTN，拿 AJo 加到 4.5bb，不用擔心第三家再進來。'
    ],chart:chart('面對 BTN 開到 2bb，拿到這手牌會有多常直接推？',()=>both(['AQo','AJo','QQ'],(h,s)=>rate(s?sb:bb,s?'R14':'R12',h)),
      '這裡的分母是各自拿到該手牌的次數。大盲的決策限定小盲已經棄牌。','jam')},
    {title:'原本只差一個踢腳，怎麼對小盲差了將近四個百分點？',paragraphs:[
      'ATs 對大盲全下的範圍有約 61% 勝率。把 T 換成 J，只增加一個百分點左右。遇到大盲推 K7s、K6s，你原本就有 A 高，這張 J 的幫助有限。',
      '換成小盲，ATs 只剩約 53%，AJs 卻還有約 57%。面對小盲，換一張踢腳幾乎多了四個百分點。拿 AJs 固然也怕 AQ，但對上 AJo，這張 J 就特別重要。',
      '假設小盲拿 A❤️J🔷，翻牌 A☘️8♠️3🔷。你拿 A♠️T♠️，中了 A 還在後面。換成 A♠️J♠️，現在兩手牌一樣大，你還有後門同花。剩下 45 張牌裡有 10 張黑桃。990 種轉河組合裡，有 45 種會讓你獨贏，其他都平分。'
    ],chart:chart('只看盲位直接推的那批牌，BTN 對上它們的攤牌勝率是多少？',()=>both(aces,(h,s)=>versus(s?sb:bb,h,s?'R14':'R12','eq')),
      '扣掉自己的兩張牌，按對手採用全下的組數估算。平手各算一半，沒有納入其他玩家棄掉的牌。')},
    {title:'手上的 J 還能少碰到三組左右的 AJo',paragraphs:[
      '拿 A♠️T♠️，小盲剩三張 A，每張有三張不同花的 J 可以配，一共九組 AJo。換成 A♠️J♠️，剩下的 A 和 J 各三張，扣掉三組同花，只剩六組 AJo。',
      '把小盲推 AJo 的頻率乘進去，約從 8.7 組變成 5.8 組。兩手對 AQo 卻都是九組，因為你都只擋到一張 A，沒有擋到 Q。',
      '試著只把小盲的 AJo 改成完全不推。ATs 的勝率會從 53.3% 升到 54.8%，AJs 只從 57.2% 變成 57.4%。再換 AQo，兩手就都會明顯上升。這也是為什麼只說「擋到大 A」還不夠，要看原本碰到那手牌有多難打。'
    ],chart:chart('小盲還有多少組 AJo 和 AQo 會全下？',()=>[
      ...withHands(aces,h=>jamCombos(h,'AJo'),'對 AJo'),
      ...withHands(aces,h=>jamCombos(h,'AQo'),'對 AQo')],
      '左邊寫的是對手的牌，右邊是你在 BTN 的底牌。下方試算一次只改一手牌，觀察的是勝率變化，不會重新求解。','jam',combos),
      jamShift:{id:sb,code:'R14',hero:aces,hands:['AJo','AQo','QQ','A4o','KQo']}},
    {title:'有 53% 勝率，補 10bb 爭 26bb，怎麼還會棄牌？',paragraphs:[
      '先忽略另外六家棄牌的影響，只用兩家對戰的估計勝率算籌碼。53% 超過跟注 10bb 所需的 38.5%。可是 CO 只剩 4bb，這手已經棄牌。你現在棄牌還有 10bb，跟注輸了卻會比他更早出局。跟注贏了有 26bb，小盲還有 2bb，你也沒有因此直接進錢圈。',
      '在這桌開打前，BTN 對兩盲的風險溢價都約 16.4 個百分點。這個數字能幫忙判斷壓力有多大，直接把它加在剛才的 38.5% 上，卻會忽略已經投入的 2bb、平分底池和各家打完後剩下的籌碼。',
      '最後看原解的獎金 EV。ATs 對小盲跟注比棄牌少約 0.20，對大盲則多約 1.21。換成 AJs，對小盲跟注也多約 0.44。遇到這種邊界，先注意哪一家會把 AJo 放在全下，再決定 ATs 能不能跟。'
    ],chart:chart('跟注全下比棄牌多多少獎金 EV？',()=>both(aces,(h,s)=>gap(s?fourteen:twelve,h,'C','F')),
      '四列都用 BTN 面對全下當下的獎金 EV。前面的勝率和底池賠率用來拆解差異，沒有拿它們代替這四個決策。',null,ev)},
  ],
};

export const bubbleButtonSide=[kingFive,suitedTen];
