import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';

const near=['s17657','i25a','t10246','t11623','t11617'];
const far=['s17636','t9572','t9524','t11588','t11601'];
const equal=['f7979','i25','t10237','t11594','i15'];
const small=[8011,9765,10246,11623,11617].map(t=>'od-'+t+'-UTG+1-SB');
const button=[8026,9572,9524,11588,11601].map(t=>'od-'+t+'-HJ-BTN');
const deep=['ap-7979-UTG+1-BB-R2',...equal.slice(1).map(t=>t+'-BB-UTG+1')];
const short=far.map(t=>t+'-BB-UTG+1');
const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const across=(ids,read)=>ids.map((id,i)=>[stages[i],read(id)]);
const ev=' GTOW EV';
const tags=['翻前','ICM','泡沫','UTG+1','3bet'];
const round=v=>+v.toFixed(2);
const pct=v=>round(100*v);
const raise=id=>nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R')).code;

// Each group is part of the 2bb open. Subsets are illustrative unless the
// entire opening range is retained. No caller or later fold is assumed.
function open(id,hand,include){
  const group=opposition(nodes[id],hand).find(a=>a.code==='R2');
  if(!include)return {mass:round(group.weight),eq:pct(group.eq)};
  const rows=group.kept.filter(r=>include(r.name));
  const mass=rows.reduce((s,r)=>s+r.w,0);
  return {mass:round(mass),eq:pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/mass)};
}

const bigHands=h=>['AA','KK','QQ','AKs','AKo'].includes(h);
const kickers=h=>['AJo','ATo','KQo'].includes(h);
const pairs=['55','77'];
const pocketSample=['AA','KK','QQ','JJ','TT','99','88','AKs','AKo','AQs','AQo','AJs'];

export const approachBoundaries=[
  {
    id:'approach-boundaries-aq',title:'小盲對 UTG+1，為什麼 AQs 幾乎全部跟注，AQo 卻常加到 5bb？',
    focus:'AQs',tags:[...tags,'非對稱碼量','SB','AQs','AQo','平跟'],
    approachStudy:'approach/near/SB-UTG+1/180/AQs/call/250',
    pressurePreset:{track:'near',remaining:180,hero:6,villain:1},
    replayFrom:small[2],nodeIds:[...small,...near.map(t=>t+'-UTG+1')],
    holding:'AsQs',
    intro:'千人賽剩 180 人。UTG 棄牌，26bb 的 UTG+1 開到 2bb，棄牌到小盲。你有 36bb，拿 A♠️Q♠️，後面大盲有 34bb。這桌小盲的 AQs 幾乎每次都只補到 2bb。',
    question:'如果把 Q♠️ 換成 Q🔷，怎麼反而有六成會加到 5bb？',
    feedback:'兩手都擋到 AA 和 AK。要拆出差別，可以先假設加注真的能讓對方少看幾張公共牌，再問一句，你自己會不會也很想看？',
    sections:[
      {title:'先跟著同一手 AQs 走過五個階段',paragraphs:[
        '這桌從 UTG 到大盲依序有 22、26、28、38、24、32、36、34bb。固定八家籌碼，先只算籌碼 EV（Chip EV），再換成ICM估算獎金。開池都到 2bb，但小盲能加的尺寸有變。',
        '純算籌碼，AQs 全部加到 7bb。千人賽剩 250 人時，還有約 98% 這樣打。剩 180 人，能加到 5bb，反而幾乎都平跟。接下來兩次分別能加到 6bb 和 5bb，AQs 都留在跟注。',
        '小盲已放了 0.5bb，平跟還要補 1.5bb。若大盲也棄牌，底池是 6bb。加到 5bb，大盲棄牌、開池方跟，底池就有 12bb，對方剩 21bb。接下來每一街，還是你先行動。'
      ],chart:chart('UTG+1 開到 2bb，小盲拿 AQs 平跟的頻率',()=>
        across(small,id=>rate(id,'C','AQs')),
        '從剩 25% 到 18%，價格和獎金壓力一起變動。可以再找兩次都能加到 5bb 的局面，看同花和不同花的 AQ 是否還會分開。','call')},
      {title:'同樣加到 5bb，哪一手放棄平跟的代價高？',paragraphs:[
        '剩 180 人和 152 人都能加到 5bb。AQo 先後有 61% 和 71% 選擇加注。AQs 兩次都幾乎每次平跟。把同一個決定裡加注的獎金 EV 減去平跟，可以看出這兩種頻率差異有多少實戰意義。',
        'AQo 的兩個行動幾乎打平。這樣的差距可能受求解收斂影響，實戰把 61% 打成七成，通常不值得優先檢討。更值得留意的是，若因為 AQo 可以加，就習慣把 AQs 也加進去，兩次都會少賺一截。',
        '補 1.5bb 還不能保證看到翻牌。BB 補 1bb，三人一起爭 7bb 的底池。BB 如果再加注，SB 還得決定要不要繼續。單挑 UTG+1 最多輸 26bb，對上 BB 卻可能輸 34bb。'
      ],chart:chart('小盲加到 5bb，比平跟多多少 EV？',()=>[2,4].flatMap(i=>['AQo','AQs'].map(h=>
        [stages[i]+' '+h,gap(small[i],h,'R5','C')])),
        '負值代表平跟較好。兩張表各用自己的獎金單位，只在同一個決定裡比。拿 AQo 直接推到 34bb，才會明顯損失獎金 EV。',null,ev)},
      {title:'先數最怕撞到的牌，再數想留下來的牌',paragraphs:[
        '你按住一張 A 和一張 Q，AA 剩三組，QQ 剩三組，KK 還有六組。AK 的四張 K 都在，配三張 A 共十二組。合計二十四組。兩次 UTG+1 都把這些牌開到 2bb，你的 AQ 同不同花都一樣。',
        '再挑三手容易靠踢腳拿價值的牌。你拿 AQ，對方的 AJo、ATo、KQo 各剩九組。剩 180 人，他三手全開。剩 152 人，ATo 只開約 5.5%，原本的九組就只剩半組。'
      ],chart:chart('扣掉 AQ，UTG+1 開到 2bb 的組數',()=>[2,4].flatMap(i=>{
        const id=near[i]+'-UTG+1';
        return [[stages[i]+' 強牌',open(id,'AQo',bigHands).mass],[stages[i]+' 較弱',open(id,'AQo',kickers).mass]];
      }),'強牌只數 AA、KK、QQ 和 AK。較弱只數 AJo、ATo、KQo。兩組都只是開池範圍的一部分，還沒假設加到 5bb 會讓誰蓋牌。','raise',' 組')},
      {title:'逼走一手牌，省掉多少麻煩？',paragraphs:[
        '回到剩 180 人。假如加注能讓 TT 放棄，AQo 就趕走一手單挑攤牌時自己約只有 43% 勝率的牌。換成把 AJo 趕走，AQo 原本約有 74% 勝率，還少了一個可能在 A high 翻牌用較小踢腳跟注的人。',
        '把剛才兩群牌分開估。每一對手牌用 25 萬次模擬算單挑攤牌勝率，平手分半，再按扣掉撞牌後的開池組數加權。沒推測其他人棄掉什麼，也沒把大盲算進單挑。'
      ],chart:chart('面對這一群開池牌，AQ 能分到多少底池？',()=>[kickers,bigHands].flatMap(keep=>
        ['AQo','AQs'].map(h=>[h+(keep===kickers?' 對較弱':' 對強牌'),open('t10246-UTG+1',h,keep).eq])),
        '兩手對較弱那群都拿到約四分之三。換成只對強牌，同花多出的勝率反而更明顯。這還不代表對手真會拿這二十四組牌繼續。')},
      {title:'同樣沒有中對，哪一手比較容易看到河牌？',paragraphs:[
        '假設大盲棄牌，UTG+1 拿 T❤️T☘️。翻牌 9♠️6♠️2❤️。你拿 A♠️Q♠️，轉牌或河牌再來一張黑桃就成花。換 A♠️Q🔷，得連來兩張黑桃。這是拿兩手牌做發牌試算，沒有指定翻後的下注策略。',
        '兩手底牌和翻牌都固定，剩四十五張。AQs 還有九張黑桃，先算兩張都沒來的機會，再從一扣掉。AQo 還有十張黑桃，但要連中，就得把 10 除以 45 再乘 9 除以 44。'
      ],chart:chart('這個翻牌一路發到河牌，做成黑桃同花的機會',()=>[
        ['AQo',pct(10/45*9/44)],['AQs',pct(1-36/45*35/44)]],
        '成花率和贏牌率不同。兩手還可能靠 A 或 Q 反超，對手也可能做成葫蘆。多了直接聽花的機會，AQs 過牌遇到下注時就多一個繼續的理由。')},
    ],
    rule:'拿同一組點數比較加注和跟注，先找兩手共同擋住的強牌。再看加注會不會趕走能跟注的弱牌，平跟沒中對時又靠什麼繼續。',
    transfer:'如果大盲很常再加注，平跟還保證能花 1.5bb 看翻牌嗎？',
    resolution:'大盲仍能把價格抬高。即使只跟，他補 1bb 就能一起看 7bb 的三人池。若打到全下，單挑 UTG+1 最多輸 26bb，碰上大盲卻可能輸 34bb。兩種後果得分開估。',
  },
  {
    id:'approach-boundaries-fives',title:'HJ 開到 2bb，BTN 的 55 幾乎全部直接推，77 怎麼反而棄牌八成？',
    focus:'55',tags:['翻前','ICM','泡沫','盲位短碼','BTN','HJ','55','77','20bb','全下'],
    approachStudy:'approach/far/BTN-HJ/160/55/jam/180',
    pressurePreset:{track:'far',remaining:160,hero:5,villain:3},
    replayFrom:button[3],nodeIds:[...button,...far.map(t=>t+'-HJ')],
    holding:'5s5d',
    intro:'千人賽剩 160 人。HJ 有 25bb，開到 2bb，CO 蓋牌。你在 BTN 有 20bb，拿 5♠️5🔷。小盲和大盲各有 10bb、15bb。這裡的 55 有 99% 推，換成 77 只剩 15%。',
    question:'如果拿到 55 就敢推，拿到 77 還有什麼好怕的？',
    feedback:'有一批牌能讓 77 比 55 好打很多，卻可能一張都看不到攤牌。先找出這批牌，再試試對手真的拿它們跟注全下，結論會怎麼變。',
    sections:[
      {title:'只退回二十個人，推牌的順序就顛倒了',paragraphs:[
        '把八家籌碼固定在 45、50、35、25、40、20、10、15bb。只算籌碼的 Chip EV 解裡，55 幾乎都跟。開始用 ICM 把籌碼換成預期獎金，千人賽剩 250 人就有四分之三推。',
        '剩 180 人，55 約 96% 蓋牌，77 卻約 91% 推。再淘汰二十人，輪到 55 幾乎全部直接推、77 約 83% 蓋牌。兩次都是 HJ 開到 2bb，BTN 都能跟或推 20bb。中間還有一種選擇，剩 180 人可以加到 5bb，剩 160 人則是 4.5bb。'
      ],chart:chart('BTN 拿 55，直接推 20bb 的頻率',()=>
        across(button,id=>rate(id,nodes[id].actions.find(a=>a.jam).code,'55')),
        '只有剩 180 人時能 3bet 到 5bb。55 平跟或加到 5bb 的 EV 都低於棄牌，原本會推的部分幾乎都改成棄牌。','jam')},
      {title:'全下頻率差了 80% 以上，選錯會損失多少？',paragraphs:[
        '剩 160 人，兩手拿來推，桌上同樣有 4.5bb 可以直接拿走。若你推 20bb，兩盲都棄牌，HJ 再補 18bb 跟注全下，最後底池有 42.5bb。贏了可以翻倍還多一點，輸了就出局。先用各自的原解，比全下和棄牌的獎金 EV。',
        '剩 180 人時，55 全下的 EV 比棄牌少 0.00245，77 則多 0.00359。到了剩 160 人，77 又落在零以下一點點。這種邊界很容易受求解收斂影響。只看 77 棄牌了八成多，容易高估實戰推錯一次的代價。'
      ],chart:chart('BTN 推 20bb 的 EV 減去棄牌 EV',()=>[2,3].flatMap(i=>pairs.map(h=>
        [stages[i]+' '+h,gap(button[i],h,'R20','F')])),
        '只在同一次決定裡讀正負。剩 160 人，66 全下的 EV 比棄牌多 0.00518，88 也多 0.00591。單獨掉下去的是 77，值得檢查用點數排順序漏了什麼。',null,ev)},
      {title:'77 的優勢，集中在哪幾手牌？',paragraphs:[
        '只看剩 160 人。假設 BTN 跟 HJ 單挑，把 HJ 每手開到 2bb 的比例乘上能發出的組數，再用每對手牌 25 萬次模擬的攤牌勝率加權，平手各分一半。這樣算，77 對整個開池範圍約有 53%，確實領先 55 的 49%。',
        '特別拿出 HJ 的 55、66、77。HJ 只開約 41% 的 55，另兩手全開。你拿 77，碰到對方的 77 只剩一組，另有六組 66 和約 2.46 組 55，幾乎全是你喜歡碰到的小對子。',
        '改拿 55，對方剩下那一組 55 還得乘上開池頻率，只有約 0.41 組。六組 66 和六組 77 倒是一組都沒少，變成你通常得靠補到 5 才好贏。'
      ],chart:chart('對 HJ 全部開池，或只對其中的 55、66、77',()=>[
        ...pairs.map(h=>[h+' 對全部',open('t11588-HJ',h).eq]),
        ...pairs.map(h=>[h+' 對三手',open('t11588-HJ',h,k=>['55','66','77'].includes(k)).eq])],
        '後兩列的權益差了將近 60%。如果加到 20bb 能逼掉這些牌，55 很高興，77 卻少了不少可能拿價值的對手。',null,'%',2)},
      {title:'假設 HJ 跟注全下範圍只到 88，兩手被跟注時的勝率還差多少？',paragraphs:[
        '假設 BTN 推 20bb，兩盲都棄牌，輪回 HJ。先讓他用 88 以上的口袋對跟注，共四十二組，再加上 AK、AQ 各十六組和 AJs 四組，合計七十八組。拿 55 或 77 都完全沒擋到它們。',
        '現在兩手被跟注時都只有約 35% 勝率，差距小到模擬分不出高下。扣完底牌，HJ 的開池量對 55 約有 335 組，對 77 約有 331 組，同樣拿七十八組跟注，前者還能多拿到一點點棄牌。',
        '現在假設 HJ 也會拿 77 和 66 跟注。你拿 55，這次多撞十二組大對子。你拿 77，卻只多撞一組 77，還多了六組你很想遇到的 66。'
      ],chart:chart('兩盲棄牌，BTN 被 HJ 跟注全下時的單挑權益',()=>[false,true].flatMap(extra=>
        pairs.map(h=>[h+(extra?' 對 66+':' 對 88+'),
          open('t11588-HJ',h,k=>pocketSample.includes(k)||(extra&&['77','66'].includes(k))).eq])),
        '66+ 和 88+ 分別代表 HJ 從 66 或 88 開始跟注全下，AK、AQ 和 AJs 兩次都跟。第一組假設能解釋為何兩手被跟注時很接近，第二組顯示實戰對手若會跟到 66，就不適合照搬 77 大量棄牌的比例。',null,'%',2)},
      {title:'後面兩個短碼跟進來，價格也換了',paragraphs:[
        '如果只有小盲跟注全下，你推出去的 20bb 有一半退回。小盲和你各出 10bb，另有 HJ 留下的 2bb、大盲的 1bb 和 1bb 前注，底池共 24bb。改成只有大盲跟注，退給你的只剩 5bb，最後分 33.5bb。',
        '這裡各自拿真正可能輸掉的籌碼除以最終底池，只算已有一家跟的情形。只有 HJ 跟注，才會一次賭上你全部的 20bb。小盲和大盲還沒行動時，前面的單挑試算不能代替整個全下決策。',
        '到了剩 152 人，BTN 的 77 約 42% 棄牌、30% 平跟、20% 全下、8% 加到 4.5bb。平跟、全下、棄牌三者的 EV 最多只差約 0.00033 GTOW EV。遇到這麼接近的選擇，HJ 會不會拿 66 跟注全下，比記住四個比例更值得留意。'
      ],chart:chart('假設只有一家跟注，BTN 要多少勝率才打平籌碼？',()=>{
        const n=nodes[button[3]],[hj,,btn,sb,bb]=n.stacks.slice(3);
        return [['小盲跟注',sb,.5],['大盲跟注',bb,1],['HJ 跟注',hj,2]].map(([name,stack,paid])=>{
          const cost=Math.min(btn,stack);
          return [name,pct(cost/(2*cost+n.pot-paid))];
        });
      },'這三列都沒算獎金，也沒算全部棄牌的收益。多家跟時還得分主池和邊池。兩手對 HJ 的單挑勝率接近，無法單靠這一點證明 55 一定更好推。')},
    ],
    rule:'兩手口袋對的推牌頻率倒過來時，先找出夾在中間的對子。它們如果都棄牌，高一級的對子就少了被小對子跟注的機會。若有人願意跟注全下，就要把這份優勢算回來。',
    transfer:'再少八個人，77 不想推的部分還會全部跑去棄牌嗎？',
    resolution:'剩 152 人，77 約 20% 推、30% 跟、42% 蓋，另外約 8% 加到 4.5bb。平跟、推和蓋牌的 EV 最大只差 0.00033。比起分得多細，更重要的是對手拿 66 會不會跟注全下。',
  },
  {
    id:'approach-boundaries-deuce',title:'大盲拿 A2o 幾乎全加到 10bb，為什麼 A5o 卻只跟？',
    focus:'A2o',tags:[...tags,'對稱碼量','BB','30bb','A2o','A5o','阻擋'],
    approachStudy:'approach/equal/BB-UTG+1/160/A2o/raise/152',
    pressurePreset:{track:'equal',remaining:160,hero:7,villain:1},
    replayFrom:deep[3],nodeIds:[...deep,...equal.map(t=>t+'-UTG+1')],
    holding:'As2d',
    intro:'千人賽剩 160 人，八家各有 30bb。UTG+1 開到 2bb，其他人全部棄牌。你在大盲拿 A♠️2🔷，只差 1bb 就能看翻牌，解裡卻有將近 99% 會加到 10bb。',
    question:'換成一樣帶著 A 的 A5o，怎麼幾乎每次只跟？',
    feedback:'拿 A 擋掉一些大牌，兩手都做得到。比較有意思的是，當你願意把底池造大，就放棄了只補 1bb 看翻牌的機會。這個機會在兩手牌上各值多少？',
    sections:[
      {title:'從幾乎不能防守，到幾乎每次都加注',paragraphs:[
        '純算籌碼時，大盲拿 A2o 約 87% 平跟。把籌碼換成預期獎金後，剩 250 人就變成全部棄牌。兩次都是 UTG+1 開到 2bb、你可以加到 7.5bb，連價格都沒變。',
        '剩 180 人，解裡可以加到 8bb，A2o 約三分之一這樣打，其餘棄牌。剩 160 人，A2o 幾乎每次都加到 10bb。剩 152 人，3bet 尺寸改成 7bb，A2o 卻約九成平跟。',
        '這幾次都是大盲最後行動。大盲跟注就確定單挑，但翻後每一街都得先行動。加到 7bb 或 10bb 是不同階段各自提供的選項，沒有一次能在這兩個尺寸之間自由挑。'
      ],chart:chart('UTG+1 開 2bb，大盲的 A2o 多常做非全下加注？',()=>
        across(deep,id=>rate(id,raise(id),'A2o')),
        '剩 25% 和 15.2% 都少加注。前一次平跟也比蓋牌差，後一次平跟卻比蓋牌多 0.01432。只看加注率會把全部棄牌和繼續防守看成同一件事。','raise')},
      {title:'A2o 一手就有 AA 加 KK 那麼多？',paragraphs:[
        '先看剩 160 人。AA 六組、KK 六組，兩手各自全加到 10bb。A2o 不同花，四張 A 都能配三張不同花的 2。十二組乘上 98.73%，約有 11.85 組。',
        '把大盲所有手牌都照這樣加總，加到 10bb 約有 51.8 組。光是 A2o 就占了將近 23%。假設實戰只記得 AA、KK 要加，所有小 A 都省略，對手遇到你加注時，看到大牌的比例就會高出很多。'
      ],chart:chart('還沒看開池方的底牌，大盲用這兩群牌加了幾組？',()=>[3,4].flatMap(i=>{
        const id=deep[i],code=raise(id);
        return [[stages[i]+' A2o',handCombos(id,'A2o',code)],
          [stages[i]+' AA、KK',round(handCombos(id,'AA',code)+handCombos(id,'KK',code))]];
      }),'剩 152 人改加到 7bb。A2o 只剩約一組，KK 也有接近兩組拿去跟了。大盲非全下 3bet 的比例同樣約 4%，用的牌卻差很多。','raise',' 組')},
      {title:'A2o 真的比 A5o 更能擋到大牌嗎？',paragraphs:[
        '固定剩 160 人。先挑 UTG+1 開池裡的 AA、KK、QQ、AK 和 AQ。原本五十組。大盲拿走一張 A，少三組 AA、四組 AK、四組 AQ，剩三十九組。第二張拿 2 或 5，這份清單都不會再少。',
        '差別在別的地方。拿 A2o，對方還有六組 55。拿 A5o，對方只剩三組。假設對方看到 10bb 就把 55 棄牌，你拿 A2o 可以趕走六組很不想碰上的牌。真打到攤牌，A2o 對 55 只有約三成勝率。',
        '如果 UTG+1 反而常拿 55 繼續，擋到三組 55 就有好處了。阻擋哪一手牌是好是壞，得先說清楚預期那手牌會做什麼。'
      ],chart:chart('對 UTG+1 全部開池，或只對那三十九組強牌',()=>[false,true].flatMap(restrict=>
        ['A2o','A5o'].map(h=>[h+(restrict?' 對強牌':' 對全部'),
          open('t11594-UTG+1',h,restrict?k=>bigHands(k)||k.startsWith('AQ'):null).eq])),
        '移除撞牌後，按開到 2bb 的組數加權。每對手牌用 25 萬次模擬估計單挑勝率，平手各半。前後兩種算法都是 A5o 較高，後兩列只是試算。',null,'%',2)},
      {title:'從 10bb 改成 7bb，要求對手蓋多少才划算？',paragraphs:[
        '先把牌力拿掉，假設只要遇到抵抗，大盲就分不到底池。對手一蓋，你收下桌上的 4.5bb。加到 10bb，原本的 1bb 已經在桌上，要再拿出 9bb。偷到兩次，剛好付得起一次失敗。',
        '加到 7bb，這次要再投入 6bb。用 6 除以（6＋4.5），對手的棄牌率要達到約 57% 才能打平。你省了籌碼，對手跟注的成本也降低了。UTG+1 面對 10bb 要再補 8bb，跟完是 21.5bb。面對 7bb 只要再補 5bb，跟完是 15.5bb。'
      ],chart:chart('假設遇到抵抗就輸掉這次加注，打平籌碼要多少棄牌？',()=>deep.slice(3).map(id=>{
        const price=Number(raise(id).slice(1)),cost=price-1;
        return ['加到 '+price+'bb',pct(cost/(cost+nodes[id].pot))];
      }),'實際上 A2o 還能贏牌，兩家也有獎金壓力。圖上算的是只靠對方棄牌能不能賺回成本，不能當成 UTG+1 的解庫棄牌率。')},
      {title:'比較加注之前，先把自己能跟的價值算進去',paragraphs:[
        '回到剩 160 人。A2o 跟注的 EV 比棄牌高 0.00410，加到 10bb 的 EV 則高 0.00653。A5o 加到 10bb 比棄牌高了 0.02712，明明比 A2o 更有利，卻還是留給平跟。因為只補 1bb 就能多拿 0.03257。',
        '比如對手拿 A❤️4❤️，翻牌 A🔷8☘️3❤️。你拿 A♠️5🔷，這一刻踢腳比他大。換 A♠️2🔷，同樣中了頂對，卻輪到你落後。回到翻前，把可發的花色都算進去，兩手對 A4s 的單挑估計勝率分別約 53% 和 44%。這就是平跟把小 A 留下來時，兩手不同的地方。'
      ],chart:chart('各自用加注 EV 減平跟 EV',()=>[3,4].flatMap(i=>['A2o','A5o'].map(h=>
        [stages[i]+' '+h,gap(deep[i],h,raise(deep[i]),'C')])),
        '剩 152 人，A2o 和 A5o 的兩個選項都很接近。解裡這次反而是 A5o 加得較多。微小差距可能受求解收斂影響，不需要固定只挑其中一手加注。',null,ev)},
    ],
    rule:'一手牌能靠加注獲利，還得跟保留平跟的收益比。想找適合加注的小 A，除了數擋掉的強牌，也值得找出哪些牌只跟就已經夠賺。',
    transfer:'如果不想處理加完又被推的情況，剩 160 人乾脆直接用 A2o 推 30bb 呢？',
    resolution:'這次全下的 EV 比棄牌少 0.32492 GTOW EV。加到 10bb 是多押 9bb，還能視對方反應保住餘下 20bb。直接推是再押 29bb，對稱碼量桌上只要被跟注，輸了就出局。',
  },
  {
    id:'approach-boundaries-king',title:'UTG+1 多開了二十幾組小 K，大盲的 K9o 怎麼從全部跟注變全部棄牌？',
    focus:'K9o',tags:[...tags,'盲位短碼','BB','15bb','K9o','KTo','風險溢價'],
    approachStudy:'approach/far/BB-UTG+1/152/K9o/fold/250',
    pressurePreset:{track:'far',remaining:152,hero:7,villain:1},
    replayFrom:short[4],nodeIds:[...short,...far.map(t=>t+'-UTG+1'),
      'i15-BB-UTG+1','i15-UTG+1','t11617-BB-UTG+1','t11617-UTG+1'],
    holding:'Ks9d',
    intro:'千人賽剩 152 人，50bb 的 UTG+1 開到 2bb，棄牌到大盲。你有 15bb，拿 K♠️9🔷。前位這次開到將近 35%，連 K8o 都開了近一半，你只需要補 1bb，解裡卻是全部棄牌。',
    question:'同樣的八家籌碼，剩 250 人時 UTG+1 開不到兩成，你拿 K9o 還全部跟注。多出來這麼多自己能贏的牌，為什麼反而不守了？',
    feedback:'先把你最想看到的一種翻牌挑出來。兩個人一起中一對 K，對方究竟有多少手踢腳比你小？如果這個答案對你有利，再往下看還有什麼代價沒算到。',
    sections:[
      {title:'真正少掉的，是大盲花 1bb 看翻牌的次數',paragraphs:[
        '八家籌碼依序是 45、50、35、25、40、20、10、15bb。小盲比你短，這手已經棄牌。你再補 1bb 就能看到 5.5bb 的底池，沒有人能擠壓，但翻牌後要先行動。',
        '只算籌碼時，大盲整體跟了將近 69%，全下約 9.5%。到了千人賽剩 152 人，跟注只剩約 13%，全下卻還有將近 12%。口袋對 88、99 兩次都推，K9o 少跟的部分最後都變成棄牌。'
      ],chart:chart('面對 UTG+1 開 2bb，大盲拿 K9o 的棄牌率',()=>
        across(short,id=>rate(id,'F','K9o')),
        '剩 180 人時還有約一半會跟，那次可以加到 4.5bb。第一站、剩 250、160 和 152 人，能加的都是 5bb，兩端的跟注或棄牌差異仍在。','fold')},
      {title:'兩家同中一對 K，現在能向誰拿價值？',paragraphs:[
        '手上拿走一張 K，對方的 AK、KQ、KJ、KT 各剩十二組。從剩 250 人到剩 152 人，UTG+1 一直把這四十八組全開。如果翻出 K🔷6☘️2❤️，碰到這些牌你都輸踢腳。',
        '再看 K2 到 K8。剩 250 人，只剩約兩組 K8s 在開池裡。剩 152 人，光是這七種同花 K，每手三組，就有二十一組。再加上九組 K8o 約有一半會開，整群已經超過二十五組。'
      ],chart:chart('扣掉 K9o，UTG+1 開到 2bb 的大 K 和小 K',()=>[1,4].flatMap(i=>{
        const id=far[i]+'-UTG+1';
        return [[stages[i]+' 大 K',open(id,'K9o',h=>/^(AK|K[QJT])/.test(h)).mass],
          [stages[i]+' 小 K',open(id,'K9o',h=>/^K[2-8]/.test(h)).mass]];
      }),'組數算在翻牌前。剛才那張 K high 翻牌還會移除一張 K，K6 和 K2 也會變兩對。踢腳較小只能指出潛在能讓你拿價值的牌，不能先當作都會跟注。','raise',' 組')},
      {title:'如果只要看完五張公共牌，這手真的變好打了',paragraphs:[
        '把所有開池牌放回來。扣除跟 K♠️9🔷 撞牌的組合，按每手開到 2bb 的比例加權。用每對手牌 25 萬次模擬估計單挑攤牌勝率，平手各半，沒有猜前面棄牌的牌。',
        '從剩 250 人到剩 152 人，K9o 的估計勝率多了 7% 以上。可是兩次原解的跟注 EV 相對棄牌，前一次為正，後一次為負。把 1bb 除以 5.5bb 算出 18.18%，只能回答以後都不下注、只看籌碼時要分回多少才打平。'
      ],chart:chart('K9o 對 UTG+1 整段開池的估計單挑勝率',()=>
        across(far,t=>open(t+'-UTG+1','K9o').eq),
        '對方開得更寬，權益確實上升。但補完以後你還有 13bb。遇到延續下注，有些原本發到河牌能贏的牌，會在翻牌或轉牌先棄牌。')},
      {title:'兩人都能贏 15bb，輸掉以後還剩多少？',paragraphs:[
        '如果這手打光，UTG+1 輸了還有 35bb，換大盲輸就出局。還有一個只剩 10bb 的小盲在場。越靠近錢圈，值得把自己跟對手的風險分開算。',
        '風險溢價（RP）衡量兩家單挑打光有效籌碼、不另外放死錢時，考慮獎金後，要比五成多出多少勝率才打平。千人賽剩 152 人，大盲對 UTG+1 的風險溢價已接近 18%，反過來只有約 1.5%。'
      ],chart:chart('同一桌，分別從大盲和 UTG+1 看打光的風險溢價',()=>[1,4].flatMap(i=>{
        const t=tables.find(t=>t.id===far[i]);
        return [[stages[i]+' BB',pct(pair(t,7,1).rp)],[stages[i]+' UTG+1',pct(pair(t,1,7).rp)]];
      }),'UTG+1 已開到 2bb。大盲跟注後還有 13bb，翻後仍能決定要投入多少。風險溢價衡量的是兩家打光的壓力，不能直接加在補 1bb 的門檻上。',null,' 個百分點')},
      {title:'剩 152 人，碰到開得更緊的 UTG+1 呢？',paragraphs:[
        '第一桌大盲有 34bb，開池的 UTG+1 有 26bb，開約 13%。大盲拿 K9o 對這段開池只有約 34% 勝率，卻幾乎每次都跟。第二桌兩家各有 30bb，開池約 20%，大盲也有九成多跟。',
        '第三桌就是剛才的 15bb 對 50bb。對手的開池範圍最寬，你對這個範圍的勝率也最高。偏偏只有在這桌，你每次都要棄牌。前兩桌能加到 7bb，第三桌是 5bb。籌碼、翻後能再打多少和被淘汰的風險一起變動，不能把全部差距歸給同一個因素。'
      ],chart:chart('固定剩 152 人與開池位置，BB 拿 K9o 的跟注率',()=>[
        ['34 對 26',rate('t11617-BB-UTG+1','C','K9o')],
        ['30 對 30',rate('i15-BB-UTG+1','C','K9o')],
        ['15 對 50',rate(short[4],'C','K9o')]],
        '前一個數字是大盲的碼量，後一個是 UTG+1 的碼量。第一桌輸掉整個有效籌碼還有 8bb。第二桌也會出局，但兩家承受的風險對稱。','call')},
      {title:'保留哪一張 K 才能繼續跟？',paragraphs:[
        '回到 15bb 那桌。換成 KTo，UTG+1 的 K9 兩種花色類型都全開。你拿走一張 K 還有十二組 K9，從原本兩家多半平分，變成你有約 71% 單挑勝率。',
        '還有沒中對的時候。翻牌 Q☘️J♠️4🔷，KTo 下一張來 A 或 9 就能成順，K9o 只能等 T。再換成 K♠️9♠️，這張翻牌多了後門黑桃的機會，得再來兩張黑桃才能成花。'
      ],chart:chart('剩 152 人，15bb 的大盲補 1bb 比棄牌多多少 EV？',()=>
        ['K9o','KTo','K9s'].map(h=>[h,gap(short[4],h,'C','F')]),
        'KTo 跟注只略好於蓋牌。K9s 保住更多 EV。翻牌例子只用來辨認能繼續的牌面，沒有假設對手一定在那張翻牌下注。',null,ev)},
    ],
    rule:'大盲的價格便宜，仍要看後手能承受幾次下注。若開池方遠比你深，先檢查不同花、踢腳偏小、沒中對又缺少聽牌機會的手牌。',
    transfer:'留在這桌，剩 152 人，拿到 87s 對 UTG+1 估計只有 39% 勝率，會先把它棄牌嗎？',
    resolution:'87s 全部跟注，跟注的 EV 比棄牌高 0.01364 GTOW EV。它對開池的攤牌勝率低於 K9o，能靠兩張底牌一起做順、做花的機會卻多得多。',
  },
];
