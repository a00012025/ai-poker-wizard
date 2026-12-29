import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';

const times=['Chip EV','250 人','180 人','160 人','152 人'];
const tags=['翻前','CO','BB','Chip EV','ICM','泡沫','3bet'];
const ev=' GTOW EV';
const round=x=>+x.toFixed(2),pct=x=>round(100*x);
const stages=(ids,read)=>ids.map((id,i)=>[times[i],read(id,i)]);
const hands=(list,read)=>list.map(h=>[h,read(h)]);
const startWith=(ids,i)=>[ids[i],...ids.filter((_,j)=>i!==j)];

// Keep the exact response IDs available before loading any solver rows.
// At 34bb the covering BB puts CO all-in by raising to 24bb in both trees.
function line(keys,opening,sizes,cap){
  const reply=keys.map(k=>'fu-'+k+'-CO-BB-');
  const small=reply.map((id,i)=>id+'R'+sizes[i]);
  const jam=reply.map((id,i)=>id+(i===0&&cap!==24?'RAI':'R'+cap));
  const bb=opening.map(p=>p==='f7979'?'ap-7979-CO-BB-R2':p+'-BB-CO');
  const co=opening.map(p=>p+'-CO');
  return {small,jam,co,from:(ids,i)=>[...startWith(ids,i),...bb,...co]};
}
const even=line([7979,9648,10237,11594,11564],['f7979','i25','t10237','t11594','i15'],[7.5,7.5,8,8,10],30);
const near=line([8011,9765,10246,11623,11617],['s17657','i25a','t10246','t11623','t11617'],[7,7,6,7,6],24);
const far=line([8026,9572,9524,11588,11601],['s17636','t9572','t9524','t11588','t11601'],[5,5,4.5,5,4.5],15);
const {small:thirty,jam:thirtyIn}=even,{small:covered,jam:coveredIn}=near,{small:short,jam:shortIn}=far;
const premium=(i,h,v)=>pct(pair(tables.find(t=>t.id===['t9765','t10246'][i]),h,v).rp);
const wager=id=>nodes[id].line[0].split('-').at(-1);
const priceLabels=(ids,read)=>ids.map((id,i)=>[times[i]+' · '+wager(id).slice(1),read(id)]);
const strong=h=>['AA','KK','QQ','AKo','AKs'].includes(h);
const lowAce=h=>h[0]==='A'&&'234567'.includes(h[1])&&h[2]==='o';
const noAce=h=>h[0]!=='A'&&h[1]!==h[0];

function count(id,code,keep=()=>true){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const cells=Object.entries(n.hands).filter(([h])=>keep(h));
  return round(cells.reduce((s,[h,d])=>s+comboWeight(h,d,i),0));
}

// The denominator is the chosen BB action after removing CO's cards.
// The optional subset changes the equity denominator, not the denominator
// of its share of that action.
function versus(id,hero,keep=()=>true){
  const g=opposition(nodes[nodes[id].parent],hero).find(a=>a.code===wager(id));
  const part=g.kept.filter(r=>keep(r.name));
  const mass=part.reduce((s,r)=>s+r.w,0);
  return {mass:round(mass),share:pct(mass/g.weight),
    equity:mass?pct(part.reduce((s,r)=>s+r.w*r.eq,0)/mass):null};
}

export const cutoffReturn=[
  {
    id:'cutoff-return-ten',title:'大盲加到 7.5bb，CO 為什麼拿 ATo 再加，ATs 卻全部跟注？',
    focus:'ATo',tags:[...tags,'對稱碼量','30bb','4bet','ATo','ATs'],
    approachStudy:'approach/equal/CO-reply-2-7.5/250/ATo/call/chip',
    pressurePreset:{track:'equal',remaining:250,hero:4,villain:7},
    nodeIds:even.from(thirty,1),
    holding:'AsTd',
    intro:'千人賽剩 250 人，八個位置都是 30bb。你在 CO 拿 A♠️T🔷 開到 2bb，BTN 和小盲都棄牌，大盲加到 7.5bb。只算籌碼的時候，這手全部平跟。把獎金級距算進來，最常出現的打法變成再加到 15bb。',
    question:'既然想讓大盲放棄，剩下這 15bb 留著做什麼？',
    feedback:'兩個加注都可能直接收下底池。差別在對手還想玩的時候，你能不能再選一次。先把三個價格算清楚，再看哪些牌值得把這個選擇留下來。',
    sections:[
      {title:'平跟、非全下 4bet 和全下，各要再放多少？',paragraphs:[
        '底池有 11bb，包含 CO 已經出的 2bb。平跟還要補 5.5bb，跟完底池 16.5bb，雙方都剩 22.5bb。翻後大盲先行動，你可以看他是過牌還是下注，再決定怎麼打。',
        '選擇 4bet 到 15bb，現在要多放 13bb。大盲若跟，底池會有 31.5bb，兩邊只剩 15bb。他若全下 30bb，你還有機會把這 15bb 留下。直接推則得一次再放 28bb。'
      ],chart:chart('剩 250 人，CO 拿 ATo 怎麼回應 7.5bb？',()=>[
        ['棄牌',rate(thirty[1],'F','ATo')],['跟注',rate(thirty[1],'C','ATo')],
        ['加到 15',rate(thirty[1],'R15','ATo')],['推 30',rate(thirty[1],'R30','ATo')]],
        'CO 拿 ATo 常再投入 13bb，卻從不一次推完 28bb。加到 15bb 已經能對大盲施壓，還能等他回應，再決定要不要把剩下的 15bb 也押上。',['fold','call','raise','jam'])},
      {title:'加到一半籌碼的範圍，由哪些牌撐住？',paragraphs:[
        '大盲拿一對 9，約有三組會先加到 7.5bb。對上 ATo 他還領先，碰到 QQ 卻只剩兩張 9 可以幫他翻出暗三條。你會拿這兩手加到同一個尺寸，大盲得估計自己有多常遇到比 99 大的口袋對。',
        'AA 還有另一種拿價值的方式。先跟，對手的小 A 和弱 K 能繼續看翻牌。對方若在 K 高牌面配到頂對，AA 仍然領先。看到 CO 只跟、沒有 4bet，別急著排除 AA。',
        '換成 A♠️T♠️，跟注後在兩張黑桃的翻牌還能用聽花半詐唬。假設你改用它 4bet，又打算遇到全下就棄牌，連看翻牌的機會也沒了。這桌 ATs 平跟的獎金 EV 比加到 15bb 高 0.07984。'
      ],chart:chart('CO 拿這手牌有多常 4bet 到 15bb？',()=>
        hands(['ATo','ATs','QQ','AKo','AA'],h=>rate(thirty[1],'R15',h)),
        'QQ 和 AKo 幾乎都走非全下 4bet，AA 卻全留在跟注。平跟裡同時有想便宜看牌的同花 A 和願意把底池造大的超強牌。','raise')},
      {title:'擋住強牌，也會擋住你想打掉的牌',paragraphs:[
        '先挑兩群來數。強牌取 AA、KK、QQ 和 AK，弱 A 只取 A2o 到 A7o。把每手能拿到的組數乘上大盲加到 7.5bb 的比例，再扣掉與 A♠️T🔷 衝突的組合。',
        '兩桌大盲拿這批強牌都會加到 7.5bb。你的一張 A 讓 AA 從六組變三組、AK 從十六組變十二組，KK 和 QQ 各留六組。弱 A 原本每手十二組，也都剩九組。',
        '從只算籌碼換到剩 250 人，大盲加到 7.5bb 的頻率由 9.23% 升到 11.68%。但他直接全下的次數少了，兩個尺寸合計的 3bet 率反而由 14.00% 降到 12.13%。大盲加到 7.5bb 的範圍裡確實多了弱 A。再看剩 250 人時，CO 加到 15bb 以後的回應，大盲拿 A2o、A3o、A4o 和 A6o 都會棄牌，A5o 卻有約三分之一會推回來。'
      ],chart:chart('拿 ATo 後，大盲加到 7.5bb 的兩群牌',()=>thirty.slice(0,2).flatMap((id,i)=>[
        [times[i]+' 強牌',versus(id,'ATo',strong).mass],[times[i]+' 弱 A',versus(id,'ATo',lowAce).mass]]),
        '同一張 A 對不同範圍的作用不同。兩次擋住的強牌一樣多，後一次卻連帶拿走更多弱 A，不能光數少掉幾組 AA。','raise',' 組')},
      {title:'最常 4bet，等於只跟注或棄牌就錯很多嗎？',paragraphs:[
        '回到剩 250 人。每個行動都減掉這一步棄牌的 EV，看多放籌碼能不能增加預期獎金。這裡用解庫的獎金單位，不能當成大盲數。',
        '非全下 4bet、平跟、棄牌擠在一起，混合頻率可能受求解收斂影響。實戰先把最嚴重的錯誤排除，拿 ATo 想回擊時，還有加到 15bb 的選擇，沒有必要為了省一次決策把 30bb 全部直接推。'
      ],chart:chart('ATo 各行動的 EV 減掉棄牌 EV',()=>[
        ['平跟',gap(thirty[1],'ATo','C','F')],['加到 15',gap(thirty[1],'ATo','R15','F')],
        ['推 30',gap(thirty[1],'ATo','R30','F')]],
        '4bet 到 15bb 的頻率最高，列出的 EV 甚至略低於棄牌。小差距不適合拿來排死順序，全下的落差才明顯。',null,ev)},
      {title:'剩 180 人，CO 只能跟注、全下或棄牌，ATo 怎麼調整？',paragraphs:[
        '剩 180 和 160 人時，大盲都加到 8bb，CO 只能棄、跟或全下。ATo 兩次都有一部分改成推，但最常做的還是跟注。兩次跟注 EV 都只比棄牌低 0.00011。',
        '剩 152 人時，大盲改加到 10bb。平跟要再補 8bb，跟完底池 21.5bb，後手剩 20bb。ATo 接近七成棄牌，ATs 卻幾乎全部直接推。這裡價格、兩邊的牌和獎金壓力一起變，不能把前一桌非全下 4bet 的頻率原封不動搬過來。'
      ],chart:chart('CO 拿 ATo 平跟率，列名末尾是大盲出價（bb）',()=>
        priceLabels(thirty,id=>rate(id,'C','ATo')),
        '先橫看兩次 7.5bb，再看兩次 8bb。即使跟注要補的籌碼一樣，對方拿什麼牌加注也會影響你值不值得跟。最後一列只有一次 10bb，適合另做一題。','call')},
    ],
    rule:'分開記平跟保留的翻後價值、非全下 4bet 留給自己的選擇，以及全下要承擔的風險。',
    transfer:'若剩 250 人，CO 拿 QQ 加到 15bb，大盲真的再推，跟注還要補多少？',
    resolution:'前面已經放了 15bb，再跟 15bb 就能爭 61.5bb。只算籌碼，跟注需要約 24.4% 的攤牌權益。再看大盲實際推回來的範圍和這桌的獎金壓力，QQ 每次都跟，ATo 每次都棄。後面會比較這 15bb 在籌碼和獎金上各值多少。',
  },
  {
    id:'cutoff-return-king',title:'大盲直接推 30bb，KQs 和 ATs 原本都會跟注全下，誰先退出？',
    focus:'KQs',tags:[...tags,'對稱碼量','30bb','跟注全下','KQs','ATs'],
    approachStudy:'approach/equal/CO-reply-2-30-jam/250/KQs/call/chip',
    pressurePreset:{track:'equal',remaining:250,hero:4,villain:7},
    nodeIds:even.from(thirtyIn,1),
    holding:'KhQh',
    intro:'同一桌千人賽剩 250 人，八家各有 30bb。CO 開到 2bb，BTN 和小盲都棄牌。這次大盲跳過 7.5bb，直接打光。你拿 K❤️Q❤️，兩張大牌、同花，又各擋住一個大對子。',
    question:'只算籌碼，這手跟注的 EV 比棄牌高約 1.56bb。換成獎金解，為什麼 KQs 全部棄牌，ATs 卻還有九成多會跟注全下？',
    feedback:'兩手的跟注成本一樣。對上 88，兩手各有兩張高牌可以反超。但如果大盲的推牌裡 88 幾乎消失，A3o 卻占了快三成，哪一手能靠踢腳贏？',
    sections:[
      {title:'大盲原來拿哪些牌推？',paragraphs:[
        '先不指定 CO 的兩張牌。口袋對有六組，同花牌四組，不同花十二組。把每手實際到達的組數乘上它直接推的比例，再把所有手牌加起來。',
        '只算籌碼，大盲的 77 和 88 都接近六組全部直接推，33 和 99 也各有五組多。剩 250 人，整批推牌只剩六組左右，光是 AQo、A3o、JTs 就占了約 5.42 組。',
        '最靠近錢圈的剩 152 人那桌，推的頻率只有 0.0079%。有一欄可以研究跟注全下，不代表這一步值得花最多時間。相較之下，大盲加到 10bb 的牌有接近 99 組。'
      ],chart:chart('CO 開到 2bb 後，大盲直接推 30bb 的組數',()=>
        stages(thirtyIn,id=>count(nodes[id].parent,wager(id))),
        '每一列都從輪到大盲的範圍數。剩 160 人還有約十五組，到了 152 人連一組都湊不滿。不能把這兩次跟注全下率接近，解讀成遇到同一群牌。','jam',' 組')},
      {title:'先不管獎金，兩手各能分回多少底池？',paragraphs:[
        'CO 已下 2bb，再補 28bb，跟完底池 61.5bb。只看籌碼，約 45.53% 就夠。現在扣掉與自己撞牌的組合，把大盲每手全下的組數當權重，用單挑模擬估計攤牌權益，也就是發完五張公共牌後平均能分回的底池比例，平手各分一半。',
        '這個試算和解庫的行動 EV 會有差距。例如純籌碼的 KQs，拿 47.05% 乘上 61.5bb 再減 28bb，約賺 0.94bb，解庫列出的卻是 1.56bb。試算沒有重建其他人蓋牌後的暗牌分布，適合拿來拆對局，不能用來取代原解。',
        'KQs 在剩 250 人那桌，攤牌權益仍高於 45.53%。可是它輸掉就出局，贏到 61.5bb 對預期獎金的幫助，未必補得回失去目前籌碼的代價。'
      ],chart:chart('扣掉 CO 底牌後，對大盲整段全下範圍的攤牌權益',()=>thirtyIn.slice(0,2).flatMap((id,i)=>
        ['KQs','ATs'].map(h=>[times[i]+' '+h,versus(id,h).equity])),
        '只算籌碼時相差不到 0.1%。換成剩 250 人的推牌，差距拉到 9% 以上。先找 ATs 遇到哪種牌時突然變成大幅領先。')},
      {title:'同樣碰到一張 A，踢腳的位置反過來了',paragraphs:[
        '剩 250 人時，大盲有約 1.77 組 A3o 直接推。對上它，KQs 如果只做到 K high，就輸給 A high。換成 ATs，兩邊一起中 A，多半輪到你的 T 拿價值。把 A2 和 A3 的同花、不同花都算進來看。',
        '如果對手拿 AQo，情況又變了。ATs 中 A 常敗給 Q 踢腳，KQs 中 Q 常敗給 A 踢腳。兩手都不希望遇到這一群。',
        '這裡還有個容易漏掉的細節。拿 ATs 會擋掉一部分你最喜歡的弱 A。移除底牌後，這批弱 A 約剩 1.58 組，拿 KQs 則有約 2.1 組。每組的優勢和實際能遇到的組數，兩件事都要算。'
      ],chart:chart('剩 250 人，拆開兩群全下牌看勝率',()=>
        [['弱 A',h=>['A2o','A3o','A2s','A3s'].includes(h)],['AQo',h=>h==='AQo']].flatMap(([label,keep])=>
          ['KQs','ATs'].map(h=>[h+' 對'+label,versus(thirtyIn[1],h,keep).equity])),
        'KQs 和 ATs 對 AQo 都只拿回三成左右。真正拉開差距的是弱 A，其中一手得追，另一手已經靠踢腳領先。')},
      {title:'KQs 的權益高過籌碼門檻，為什麼還要棄牌？',paragraphs:[
        '先不算死錢，假設 CO 和大盲各拿 30bb 打光。只算籌碼，打平需要 50% 勝率。計入剩 250 人時的名次獎金，就需要約 59.04%。多出來的 9.04% 叫風險溢價，不能直接加在剛才有死錢的 45.53% 上。',
        '要回答這一手，回到 CO 真的面對 30bb 的決策，分別用跟注 EV 減掉棄牌 EV。兩次 KQs 都落在負值，ATs 都在正值。兩張圖合在一起讀，才知道哪一手保留了足夠的攤牌價值。'
      ],chart:chart('各自在同一桌比較，跟注全下比棄牌多多少 EV？',()=>[1,3].flatMap(i=>
        ['KQs','ATs'].map(h=>[times[i]+' '+h,gap(thirtyIn[i],h,'C','F')])),
        '獎金單位只在同一決策內比較。兩桌 CO 拿 KQs 都棄牌，拿 ATs 跟注的頻率卻從 94.65% 降到 15.88%，不能從這四個數字直接回推出混合比例。',null,ev)},
      {title:'這麼少見的全下，跟注率能信到小數點後嗎？',paragraphs:[
        '換成 AQs。剩 160 人，大盲直接推的牌只占約 1.15%。CO 的 AQs 這時約四成跟，但列出的跟注 EV 比棄牌多 0.52481 個獎金單位。若兩個動作都在穩定混合，理論上兩者的價值應該很接近。',
        '碰到這種落差，要把解的頻率和列出的 EV 分開記錄。低頻決策的收斂精度可能影響結果，光看這兩欄也無法確定誤差來自哪一步。到剩 152 人，連上游推牌都只剩約 0.1 組，更不適合拿百分比訂一條僵硬的跟注規則。'
      ],chart:chart('真的碰到 30bb 全下時，CO 拿 AQs 的跟注全下率',()=>
        stages(thirtyIn,id=>rate(id,'C','AQs')),
        '這張圖先假設大盲已推，第一張圖才回答他推得多不多。複習時把兩張併著看，才不會對最少發生的情況練得最精細。','call')},
    ],
    rule:'只把對手直接推的牌拿來算。對上哪些牌能靠踢腳領先，哪些牌要追一個對子，會比手上有幾張大牌更有用。',
    transfer:'如果對手把 77、88 放回推牌，又把 A3o 移到普通加注，哪一手最值得重新估價？',
    resolution:'先重算 KQs 和 ATs 的差距。兩手碰到中對都還有兩張高牌，ATs 原本能靠大踢腳拿價值的機會卻少了。至於 KQs 能不能跟注全下，仍要看其餘推牌和當時的獎金風險。',
  },
  {
    id:'cutoff-return-wheel',title:'同樣能擋 AA，A5s 還常推，A4s 怎麼有一半會棄牌？',
    focus:'A4s',tags:[...tags,'非對稱碼量','24bb','A4s','A5s','阻擋牌'],
    approachStudy:'approach/near/CO-reply-2-6/152/A4s/call/180',
    pressurePreset:{track:'near',remaining:152,hero:4,villain:7},
    nodeIds:near.from(covered,4),
    holding:'As4s',
    intro:'千人賽剩 152 人，CO 有 24bb，開到 2bb。BTN 和小盲棄牌，34bb 的大盲加到 6bb。拿 A♠️4♠️，CO 約有一半會棄牌。把 4♠️ 換成 5♠️，卻有將近八成會全下。',
    question:'同樣能做堅果同花和最小的順子，也都拿走一張 A。只差一級的踢腳，怎麼影響到要不要打光？',
    feedback:'先把對方的 A4o 單獨挑出來。拿 A5s，你希望多看到幾組 A4o。拿 A4s，既少碰到這手，真的碰到時，踢腳又跟他一樣。',
    sections:[
      {title:'先找大盲兩次都加到 6bb 的桌子',paragraphs:[
        '八家籌碼從 UTG 開始依序是 22、26、28、38、24、32、36、34bb。剩 180 人和 152 人都能找到這個座位排列。兩次大盲加完，底池都是 9.5bb。CO 平跟補 4bb，跟完底池 13.5bb，翻後有位置，兩家有效後手 18bb。',
        '若要再加，兩次都有加到 12bb 和推到 24bb 兩個選項。CO 推完被跟注，輸了就出局。大盲輸了還有 10bb。先把牌價和誰能淘汰誰固定，再比較兩手牌。',
        '從剩 180 人到 152 人，CO 開到 2bb 的範圍由約 26.8% 收到 19.9%。這兩手依然各有約四組走到這一步。A4s 變少推，得回到面對加注的決策找原因。'
      ],chart:chart('大盲加到 6bb，CO 推 24bb 的頻率',()=>[2,4].flatMap(i=>
        ['A4s','A5s'].map(h=>[times[i]+' '+h,rate(covered[i],'R24',h)])),
        'A5s 兩次推的比例幾乎沒變。只看 A4s 會以為越接近錢圈，小同花 A 都要少推。相鄰這一手就能把問題縮小。','jam')},
      {title:'大盲多加了哪些不同花的 A？',paragraphs:[
        '接著換到大盲的位置。剩 180 人時，他約 8.6% 加到 6bb。剩 152 人反而超過一成。把每手牌選擇這個尺寸的組數攤開，AA、KK、QQ 兩次都各有六組，增加的空間主要得往其他地方找。',
        '單看不同花 A4 和 A5。每手原本各有十二組。剩 180 人時，大盲用兩手加注的量很接近。剩 152 人，A4o 幾乎全部用來加，A5o 卻只有不到兩組。'
      ],chart:chart('尚未指定 CO 底牌，BB 加到 6bb 的組數',()=>[2,4].flatMap(i=>
        ['A4o','A5o'].map(h=>[times[i]+' '+h,handCombos(nodes[covered[i]].parent,h,'R6')])),
        '大盲多出的 A4o 能讓 CO 用哪些牌佔到便宜？A5s 可以用更好的踢腳領先，拿 A4s 時，這個優勢就沒了。','raise',' 組')},
      {title:'把自己的兩張牌從牌堆裡拿掉',paragraphs:[
        '你拿 A♠️4♠️，牌堆裡還有三張 A 和三張 4。九種配法裡扣掉三種同花，剩六組 A4o。若改拿 A♠️5♠️，四張 4 都還在，三乘四再扣掉三組同花，剩九組。',
        '這是可以發出來的組數。再乘上大盲把 A4o 加到 6bb 的頻率，才是扣掉自己底牌後，這手牌在加注範圍裡的加權組數。A5o 的組合數恰好往反方向變化，但這手原本就很少加，影響小得多。',
        '即使兩邊都擋到一半的 AA，也不能把這兩張 A 當成作用完全相同。第二張底牌同時改了你遇到弱 A 的機會，以及攤牌時誰靠踢腳贏。'
      ],chart:chart('剩 152 人，扣掉 CO 底牌後還有幾組？',()=>
        ['A4o','A5o'].flatMap(h=>['A4s','A5s'].map(hero=>[hero+' 對 '+h,versus(covered[4],hero,k=>k===h).mass])),
        '從 A4s 換成 A5s，多遇到將近三組 A4o，少遇到的 A5o 卻不到半組。這張圖只數大盲拿來加注的牌。繼續看下去，剩 152 人時大盲拿 A4o 加到 6bb，遇到 CO 推 24bb 就全部棄牌。','raise',' 組')},
      {title:'多遇到弱牌，為什麼還要拿來推？',paragraphs:[
        '若大盲拿 A4o 加注後會棄牌，A5s 全下可以直接收走 9.5bb，少讓他用一張 4 反超。若只是平跟，將來兩人都中 A，你也可能靠踢腳優勢再拿一次價值。趕走弱牌和留住弱牌都有價值。',
        '扣掉 CO 底牌，按每手加到 6bb 的組數加權，A5s 對整段加注範圍的模擬攤牌權益約 51.2%，A4s 約 49.9%。這裡還沒考慮大盲願意拿哪些牌跟注全下。比較跟和推，得看兩個行動各自的 EV。',
        'A5s 的推與跟僅差 0.00003 個獎金單位，兩個選項都明顯優於蓋牌。A4s 的平跟已經貼近棄牌，推還稍差一點。值得先學的是 A5s 有兩個好去處，A4s 卻走到了要不要繼續的邊界。'
      ],chart:chart('剩 152 人，跟或推相對棄牌多出的 EV',()=>
        ['A4s','A5s'].flatMap(h=>[[h+' 跟',gap(covered[4],h,'C','F')],[h+' 推',gap(covered[4],h,'R24','F')]]),
        'A5s 接近八成推，仍不能說推遠好過跟。頻率差很多，EV 卻可以只差到求解精度附近。',null,ev)},
      {title:'也有 A4s 比 A5s 更常推的時候',paragraphs:[
        '把大盲的尺寸改看 7bb。平跟變成補 5bb，跟完底池 15.5bb，有效後手 17bb。這幾份解也沒有加到 12bb 的選項。純算籌碼，A4s、A5s 都平跟。',
        '千人賽剩 250 人，大盲沒拿 A4o 加到 7bb。這次 A4s 幾乎全部直接推，推比平跟多 0.00614 個獎金單位。剩 160 人，大盲用 A4o 加注的牌增加到約 8.7 組，A4s 反而將近一半棄牌。',
        '這是另一組同價對照。大盲的 Q4o、Q5o、口袋對也在重新分配，賽事壓力也變了，無法把所有差異都歸給 A4o。能直接帶上桌的是判斷的順序。先找你擋到的那一批牌，再想你希望它們留下還是離開。'
      ],chart:chart('改看大盲加到 7bb，CO 全下的頻率',()=>[1,3].flatMap(i=>
        ['A4s','A5s'].map(h=>[times[i]+' '+h,rate(covered[i],'R24',h)])),
        '同一個價格也會出現排序對調。想用小同花 A 當再加注候選，得先知道對方會用哪些小 A 和弱踢腳進攻。','jam')},
    ],
    rule:'看阻擋牌時，強牌和弱牌分開扣。若你擋到的是希望對手拿來加注再棄牌的牌，這個阻擋反而可能不利。',
    transfer:'你拿 A♠️4♠️，大盲把 A4o 全部改成平跟，還能說自己少碰到三組 A4o 嗎？',
    resolution:'面對加注時兩種底牌都碰不到 A4o。牌堆裡的組合差還在，乘上零加注率，對這一段範圍的影響就歸零了。',
  },
  {
    id:'cutoff-return-jack',title:'AJo 攤牌權益提高，CO 面對全下怎麼從每次都跟變成只跟兩成？',
    focus:'AJo',tags:[...tags,'非對稱碼量','24bb','跟注全下','AJo','ATs','風險溢價'],
    approachStudy:'approach/near/CO-reply-2-24-jam/180/AJo/call/250',
    pressurePreset:{track:'near',remaining:180,hero:4,villain:7},
    nodeIds:near.from(coveredIn,2),
    holding:'AsJd',
    intro:'千人賽剩 180 人。你有 24bb，在 CO 拿 A♠️J🔷 開到 2bb，BTN 和小盲都棄牌。大盲有 34bb，直接推到 24bb。固定這八個位置的碼量，剩 250 人時，這手牌每次都會跟注全下。現在還值得用 AJo 打光嗎？',
    question:'這次大盲更常推，AJo 對這批牌的估計權益還提高了 2.22%，CO 怎麼反而更常棄牌？',
    feedback:'想清楚這個問題，要算兩筆帳。第一筆是這副牌能分回多少籌碼。第二筆是贏到這些籌碼，能不能補回現在就出局的損失。',
    sections:[
      {title:'兩次都只差最後 22bb',paragraphs:[
        '大盲加到 24bb，自己還留著 10bb，卻已經讓 CO 面對全下。CO 若棄牌，保有 22bb。若跟注，最後底池有 49.5bb，裡面包括前注與已棄牌的小盲。純按籌碼，22 除以 49.5，約需 44.44% 的攤牌勝率。',
        '從只算籌碼到千人賽剩 152 人，五次 CO 的 AJo 都有十二組先開到 2bb。跟注全下次數大幅減少，原因得從後面的選擇找。大盲在剩 250 人時約 6.84% 推，剩 180 人時還升到約 7.45%。',
        '圖裡只看 CO 拿 AJo 開池，已經碰到大盲全下的時候。就算全下更常出現，CO 也不必跟著把跟注全下的手牌加回去。'
      ],chart:chart('大盲推到 24bb 後，CO 拿 AJo 的跟注全下率',()=>
        stages(coveredIn,id=>rate(id,'C','AJo')),
        '剩 180 人是第一次出現明顯的跟注或棄牌分界。拿最後兩次全部棄牌當起點，會錯過這手牌一開始怎麼從常規跟注掉到邊界。','call')},
      {title:'輸掉同一個底池，誰會出局？',paragraphs:[
        'CO 輸掉就領不到後面的獎金。大盲若輸，還有 10bb 可以挑下一手。即使都只拿 24bb 出來打，輸一次對兩家造成的損失也不同。',
        '風險溢價衡量兩人打光、不計底池死錢時，比單算籌碼還需要多高的額外勝率。從剩 250 人到剩 180 人，兩人的風險溢價都上升了。CO 在兩個階段相差約 4.68%，大盲只差約 1.15%。開池和前注已經在底池裡，不能把圖上的值直接加到 44.44%。',
        '扣掉 AJo，按大盲各手推牌組數加權，用同一套單挑攤牌模擬估算，攤牌權益從 52.4% 升到 54.62%。雖然分回籌碼的能力變好，CO 願意拿全部籌碼去換的條件也變了。'
      ],chart:chart('兩家打光，從各自座位看風險溢價',()=>[0,1].flatMap(i=>[
        [times[i+1]+' CO',premium(i,4,7)],[times[i+1]+' BB',premium(i,7,4)]]),
        '剩 250 人時，兩邊只差約 1.5%。剩 180 人，差距拉到 5% 以上。看大盲能拿哪些牌施壓時，還得考慮 CO 願意冒多大的風險跟注。',null,' 個百分點')},
      {title:'換成踢腳小一級的 ATs，反而能跟注全下',paragraphs:[
        '剩 180 人，大盲拿 AQo 幾乎全部直接推，另有約 2.34 組 AKo。AJo 和 ATs 都拿走一張 A，對上這兩手的組數相同。ATs 多了成花的機會，估計勝率約 30.6%，AJo 約 26.1%。',
        '再看 TT。你拿 ATs 時只會撞到約三組，AJo 卻能遇到將近六組。這裡有個反例，真的對上 TT，反而是 AJo 比較舒服。A 和 J 都是高張，估計有 43% 勝率。ATs 只剩 A 高過對手的對子，勝率約 35%。',
        '再往前看一桌。剩 250 人，大盲有將近十二組 AJo 推，扣掉你的 A♠️T♠️ 仍有約九組。ATs 常輸在踢腳，對它只拿到約 31% 的攤牌權益。剩 180 人，大盲連一組 AJo 也不推了。少撞上一整群比你大的 A，跟手上有沒有 T 又是兩件事。'
      ],chart:chart('剩 180 人，扣掉底牌後的大盲推牌組數',()=>
        [['TT',h=>h==='TT'],['AQo、AKo',h=>['AQo','AKo'].includes(h)]].flatMap(([label,keep])=>
          ['AJo','ATs'].map(hero=>[hero+' 對 '+label,versus(coveredIn[2],hero,keep).mass])),
        '拿掉一張 T，碰到 TT 的機會少了一半，但對大 A 的組數毫無幫助。先找真正有被擋到的區段，才知道哪個對局需要重算。','jam',' 組')},
      {title:'把所有牌放回去，哪手比較靠近棄牌？',paragraphs:[
        '對方也會推 KTs、QTs 和 JTs。ATs 遇到這批同花 T，估計有近七成勝率，AJo 則約六成一。把大盲推的所有牌都算進來，ATs 的估計勝率約 57%，AJo 約 54.6%。',
        '剩 180 人，ATs 的跟注全下 EV 比蓋牌多 0.3442 個獎金單位，AJo 則略低於棄牌。AJo 仍有約兩成跟注，這類混合邊界可能受求解收斂影響。複習時先把穩定能跟注全下的 ATs 留住，再處理 AJo 的少量跟注。'
      ],chart:chart('跟注全下 EV 減棄牌 EV，逐桌看正負號',()=>[1,2].flatMap(i=>
        ['AJo','ATs'].map(h=>[times[i]+' '+h,gap(coveredIn[i],h,'C','F')])),
        '剩 250 人，兩手都跟注全下，AJo 的優勢還大些。剩 180 人，兩手的順序反了。只按踢腳大小刪牌，反而會先錯刪 ATs。',null,ev)},
      {title:'再往錢圈走，大盲的推牌先縮了',paragraphs:[
        '剩 160 和 152 人，大盲直接推的頻率都降到約 0.55%。這兩桌 CO 拿 AJo 都會棄牌，真正值得並排的是 AQo 和 AQs。兩手在剩 160 人都常跟注，剩 152 人時 AQo 卻只剩約三分之一會跟注。',
        '拿 AQo，扣掉撞牌後，只算 44、55 和 TT，這三手占大盲全下範圍的比例就由約四成升到五成六。AQs 對這批口袋對能多靠同花反超。剩 152 人，它的跟注全下 EV 略高於棄牌，AQo 則低了約 0.278 個獎金單位。',
        '這兩桌大盲推到 24bb 的牌都只有七組多一點。這種低頻路線很適合練拆範圍，實戰中，如果 BB 把原本用來做非全下 3bet 的 AK 和大對子改成直接推，就要重新估計跟注全下需要多強的牌。'
      ],chart:chart('大盲仍推到 24bb，CO 兩種 AQ 的跟注全下率',()=>[3,4].flatMap(i=>
        ['AQo','AQs'].map(h=>[times[i]+' '+h,rate(coveredIn[i],'C',h)])),
        'CO 對大盲的風險溢價兩次都在 15% 附近。就算跟注成本和風險溢價都很接近，大盲的全下範圍還是可能改變。','call')},
    ],
    rule:'跟注全下前先認出誰會出局。再把對手的口袋對、大 A 和較弱高張分開，逐群檢查哪些對局被你的兩張牌改變。',
    transfer:'大盲籌碼有 34bb。CO 再跟 22bb 時，能把大盲身後的 10bb 也算進能贏的底池嗎？',
    resolution:'CO 最多只能和他各出 24bb。剩下 10bb 影響的是大盲輸掉後還能不能繼續參賽，沒有進入這次 49.5bb 的底池。',
  },
  {
    id:'cutoff-return-sevens',title:'大盲留 10.5bb，CO 拿 88 幾乎全部跟注，77 卻常推回去？',
    focus:'77',tags:[...tags,'非對稱碼量','15bb','40bb','77','88','口袋對'],
    approachStudy:'approach/far/CO-reply-2-4.5/152/77/call/180',
    pressurePreset:{track:'far',remaining:152,hero:4,villain:7},
    nodeIds:far.from(short,4),
    holding:'7s7d',
    intro:'千人賽剩 152 人。你在 CO 有 40bb，開到 2bb。20bb 的 BTN 和 10bb 的小盲都棄牌。大盲只有 15bb，卻只加到 4.5bb。拿 8♠️8🔷，你幾乎每次都跟。換成 7♠️7🔷，推到 15bb 反而占了將近八成。',
    question:'如果推回去只是想讓對手拿較差的牌來跟，為什麼牌力小一級，反而更常讓大盲面對全下？',
    feedback:'先挑一手大盲可能加注再放棄的牌。假設他拿 T8o，你若只跟，這手有多少機會反超 77？換成 88，能幫到他的牌還剩哪些？',
    sections:[
      {title:'差一級的兩手對子，排序還會對調',paragraphs:[
        '先算跟注。大盲加到 4.5bb，底池目前有 8bb。你再跟 2.5bb，底池就有 10.5bb，有效後手也正好 10.5bb。翻後你有位置，對手若直接推，只需一次下注就能打光。',
        '若現在加到 15bb，你要再放 13bb，大盲要補最後的 10.5bb 才能攤牌。兩個人都打滿，輸掉這手你還有 25bb。換成大盲輸，就得離開比賽。',
        '剩 180 人，這八家的籌碼和價格完全相同。77 和 88 各六組都從開到 2bb 開始，當時更常推的卻是 88。'
      ],chart:chart('面對 4.5bb，CO 推到 15bb 的頻率',()=>[2,4].flatMap(i=>
        ['88','77'].map(h=>[times[i]+' '+h,rate(short[i],'R15',h)])),
        '同價、同樣有位置、同一方能淘汰另一方，77 和 88 全下的頻率卻高低互換。大盲拿哪些牌加到 4.5bb？','jam')},
      {title:'只加到 4.5bb，大盲還剩多少 AA？',paragraphs:[
        '兩次大盲都把六組 AA 全部放進這個尺寸。剩 180 人，這段加注合計約 22 組。到了剩 152 人也只有約 23.5 組。拿中間對子遇到這條線，光是 AA 就占了約四分之一。',
        '再把沒有 A、也沒有成對的兩張牌挑出來。這群牌可以是 K7o，也有 T8o、98o，甚至 J2s。它們在剩 152 人時合計已經比六組 AA 還多。'
      ],chart:chart('尚未扣 CO 底牌，BB 加到 4.5bb 的兩群牌',()=>[2,4].flatMap(i=>{
        const id=nodes[short[i]].parent;
        return [[times[i]+' AA',count(id,'R4.5',h=>h==='AA')],[times[i]+' 無 A',count(id,'R4.5',noAce)]];
      }),'圖中的「無 A」只取未成對的牌，KK 和其他口袋對另計。大盲加到 4.5bb 的牌裡，有些很想打光，有些遇到全下就很難跟。','raise',' 組')},
      {title:'大盲若有 T8o 或 98o，你想不想讓他看翻牌？',paragraphs:[
        '剩 152 人，大盲把 T8o 和 98o 加到 4.5bb 的量合計約 2.20 組。你拿 77，這兩手的兩張牌都比 7 大。遇到你推 15bb，大盲拿這兩手都會棄牌。你也就不必擔心 T8o 中 T 或 8、98o 中 9 或 8 反超。',
        '換成 88，大盲手裡那張 8 即使配到一對，也同時讓你做成三條。你還拿走一半的 8，這兩手加注只剩約 1.10 組。拿 JJ，對方連 T 都比你的對子小，留給他中一對再跟注，反而有吸引力。',
        '下面固定這兩種不同花的牌，依各自的加注組數加權，估計發完五張公共牌能拿回多少底池。實際翻後還能下注，這個試算只是把「讓他多看牌有多危險」量出來。'
      ],chart:chart('只對上 T8o、98o，CO 各手牌的攤牌權益',()=>
        hands(['66','77','88','JJ'],h=>versus(short[4],h,k=>k==='T8o'||k==='98o').equity),
        '77 全下打掉這兩手，可以剝奪對方約四成六的攤牌權益。換成 JJ，對手放棄的權益不到兩成。這個差距要乘上實際遇到這兩手的比例，才知道對整體的影響。')},
      {title:'那 66 更怕高張，怎麼沒有一起推？',paragraphs:[
        '拿 66 對這兩手的勝率還要更低，結果它幾乎都平跟。只靠保護一對的理由，推不出完整策略。要是為了打掉 T8o、98o 而比平跟多放 10.5bb，對手那六組 AA 也會拿到把籌碼打光的機會。',
        '另一邊，大盲約有 3.28 組 A6o 加到 4.5bb。你拿 66 先擋掉其中一半，跟 77 面對的牌又不同。把剩餘整個加注範圍都放回來，66 的攤牌權益約 46.1%，77 約 48.3%，88 約 49.2%。',
        '把推的 EV 減掉跟的 EV，77 是這幾手中兩個選項最接近的。即使它多數時候在推，列出的平跟 EV 還稍高一些。這種混合解可能有收斂誤差，值得優先改掉的是把所有怕高張的小對子都推回去。'
      ],chart:chart('剩 152 人，推 15bb 比平跟多多少 EV？',()=>
        hands(['66','77','88','JJ'],h=>gap(short[4],h,'R15','C')),
        '四手都以跟注的 EV 略高。66 推出去比跟注少了約 0.07 個獎金單位，差距是 77 的十五倍多。練習時，先把 66 留在跟注會更有幫助。',null,ev)},
      {title:'多加半個大盲，跟完就不再剩一個底池',paragraphs:[
        '純算籌碼、剩 250 人和剩 160 人，大盲可以加到 5bb。CO 要再補 3bb，底池變成 11.5bb，有效後手只有 10bb。先前跟完還有一個底池，現在連一個都不到。',
        '只算籌碼的那份解，大盲加到 5bb 只有約 2.91 組。剩 250 人有約 48.49 組，剩 160 人約 34.10 組。後兩次 88 又回到八成以上推，77 則各有四成多推。只問「還剩幾個底池」也會漏掉範圍的改變。'
      ],chart:chart('大盲選非全下加注的頻率，列名末尾為出價（bb）',()=>
        priceLabels(short,id=>rate(nodes[id].parent,wager(id))),
        '先看大盲有多常用這個 3bet 尺寸，再判斷這手牌的打法有多常見。純籌碼的 5bb 路線很少走到，不能當成所有短碼局的起點。','raise')},
    ],
    rule:'想用推牌保護對子時，先找能逼掉、又有兩張高牌的對手，再把不會被逼走的強牌算回去。',
    transfer:'若大盲拿 T8o、98o 都只跟開池，遇到 4.5bb 加注時還能用這兩手解釋 77 想推嗎？',
    resolution:'這兩手已經不在加注範圍裡。要重新找其他可能放棄的高張，並檢查剩下的牌有多少願意跟到底。',
  },
  {
    id:'cutoff-return-volume',title:'大盲推 15bb，CO 跟注全下率一路降，為什麼跟注的牌還能變多？',
    focus:'A7s',tags:[...tags,'非對稱碼量','15bb','40bb','跟注全下','A7s','A9o','55'],
    approachStudy:'approach/far/CO-reply-2-15-jam/152/A7s/call/160',
    pressurePreset:{track:'far',remaining:152,hero:4,villain:7},
    nodeIds:far.from(shortIn,4),
    holding:'As7s',
    intro:'千人賽剩 152 人。你在 CO 有 40bb，拿 A♠️7♠️ 開到 2bb，BTN 和小盲棄牌，大盲推 15bb。剩 160 人時這手每次都跟注，現在卻全部棄牌。原本以為大碼越接近錢圈，面對短碼全下時就越敢跟注。',
    question:'大盲輸了會出局，你輸了還有 25bb。這麼好的條件，為什麼跟注全下率只剩兩成多？',
    feedback:'這裡有兩段不同的變化。前半段有更多牌開池，分母變大。後半段連大盲願意拿來推的牌都換了。先把跟注全下的百分比換回組數，分開看這兩件事。',
    sections:[
      {title:'這個百分比，從哪一步開始算？',paragraphs:[
        '固定八家籌碼，依序是 45、50、35、25、40、20、10、15bb。每次 CO 都是開到 2bb，等 BTN 和小盲蓋牌之後，才遇到大盲推 15bb。CO 再跟 13bb，底池就有 31.5bb。只按籌碼，約要 41.27% 的攤牌勝率。',
        '純算籌碼，CO 跟注全下將近 46%。從剩 250 人一路看到 152 人，這個比例每一次都下降。但分母只有走到這一步的牌，直接推到 20bb、或翻前就蓋的牌完全沒算進來。'
      ],chart:chart('已經開到 2bb，又碰到大盲全下，CO 有多常跟注？',()=>
        stages(shortIn,id=>rate(id,'C')),
        '五次跟注要補的籌碼一樣多。要看跟注全下的範圍究竟有沒有縮，還缺一個數字，CO 先拿多少組開到 2bb。','call')},
      {title:'跟注全下的頻率更低，卻多拿了五十多組來跟注',paragraphs:[
        '只算籌碼，CO 開到 2bb 的牌約占 19%，另外還有約 10.5% 直接推。剩 250 人時，開池升到約 30%，直接推只剩 0.25%。走到這一步的牌從約 252 組增加到 398 組。',
        '把 CO 每手走到這裡的組數乘上那手的跟注全下率，再把所有手牌加起來。這是從 CO 自己的牌去數，沒有先固定大盲拿哪兩張，也不是一千場比賽裡真的會遇到幾次。',
        '從剩 250 人再到 180 人，開池的牌又增加約 69 組，跟注全下的牌卻幾乎沒增減。分子都在 170 組附近，除以 398 和 467，結果自然會從約 43% 掉到 36%。'
      ],chart:chart('CO 拿來跟注 15bb 的加權組數',()=>stages(shortIn,id=>count(id,'C')),
        '從純籌碼到剩 250 人，跟注全下率下降，組數增加。再到剩 180 人，跟注全下率繼續降，組數持平。最後兩次，跟注全下的組數才跟著減少。','call',' 組')},
      {title:'同樣跟注 170 組，還是原來那些牌嗎？',paragraphs:[
        '剩 250 人，A7s 約 3.94 組開池，其中約 55% 跟注全下，相當於 2.17 組。A8o 有十二組開池，卻一組都不跟注。到了剩 180 人，四組 A7s 每次都跟注，A8o 還額外跟注全下約 3.66 組。',
        '再看 KQo 和 KTs。原先合計跟注全下約 7.21 組，後來只剩約 2.47 組。有部分差距發生在開池時，KQo 先開到 2bb 的牌已經從約 11.21 組降到 10.24 組，遇推時的跟注率也從約 29% 降到 6%。',
        '剩 180 人，大盲拿 A7o 和 A8o 推的份量合計多了約十二組。你拿 A8o，碰到這兩手常常領先或平分，換成 KQo 卻得從後面追。兩張清單看起來一樣長，裡面能靠高牌贏的手牌已經換了。'
      ],chart:chart('A7s 和 A8o、KQo 和 KTs，兩類各跟注幾組？',()=>[1,2].flatMap(i=>[
        [times[i]+' 兩手 A',count(shortIn[i],'C',h=>['A7s','A8o'].includes(h))],
        [times[i]+' 兩手 K',count(shortIn[i],'C',h=>['KQo','KTs'].includes(h))]]),
        'A 組多了約五組半，K 組少了將近五組。其他手牌也有進出，不能把全範圍總數接近當成策略不變。','call',' 組')},
      {title:'剩 152 人，大盲幾乎不再推沒 A 的非對子',paragraphs:[
        '把時間往後移。剩 160 人，大盲約 17% 直接推，剩 152 人降到約 14%。扣掉你的 A♠️7♠️，還能遇到的推牌從約 188 組降到 152 組。少掉的牌特別集中在沒 A、也沒有成對的手牌。',
        '大盲原本還推約 8.55 組 JTo。拿 A7s 對上它，兩邊都沒中對，你常能靠 A high 贏。到了剩 152 人，JTo 已經完全不推了。另一方面，A9o、ATo、AJo、AQo 和 AKo 兩次全部直接推，扣掉一張 A 都還有 45 組。',
        '大盲也多推了一些你能壓住的小 A。把全部牌照組數加權，A7s 的模擬攤牌權益仍從約 43.9% 降到 41.7%。只挑自己贏得多的 A2o 看，會漏掉另外兩大群牌的比重都變了。'
      ],chart:chart('拿 A7s 後，兩群牌各占大盲推牌的多少？',()=>[3,4].flatMap(i=>[
        [times[i]+' 無 A',versus(shortIn[i],'A7s',noAce).share],
        [times[i]+' 大 A',versus(shortIn[i],'A7s',h=>['A9o','ATo','AJo','AQo','AKo'].includes(h)).share]]),
        '「無 A」排除口袋對，「大 A」只數不同花的 A9 到 AK。大 A 不必增加一組，只要其他牌退出，它們在你面前就會更常出現。','jam')},
      {title:'能淘汰對手，還是會有無法跟注的時候',paragraphs:[
        '從剩 160 人到 152 人，CO 對大盲的風險溢價，也就是不計死錢打光時比純籌碼多要求的勝率，從約 2.11% 降到 1.90%。反過來看，大盲對 CO 卻從 16.41% 升到 17.57%。',
        'CO 承擔的風險略降，但 A7s 對這批推牌的攤牌權益也掉了 2% 以上。不能把兩個變化直接相減。真正做決定時，把跟注和蓋牌的獎金 EV 放在同一桌裡比，A7s 由正轉負，A9o 則還勉強留在零的上方。'
      ],chart:chart('跟注全下 EV 減棄牌 EV，哪一手跨過零？',()=>[3,4].flatMap(i=>
        ['A7s','A9o'].map(h=>[times[i]+' '+h,gap(shortIn[i],h,'C','F')])),
        '剩 152 人，A9o 仍約 95% 跟，卻只比棄牌多 0.00133 個獎金單位。踢腳好一點讓它暫時留在邊界，不能照著頻率推斷它贏得很多。',null,ev)},
      {title:'最後，找一手連跟注或棄牌都不必選的牌',paragraphs:[
        '剩 160 人，55 只有約一組走到這個決策，其餘早就直接推到 20bb。這一組遇到大盲推 15bb，每手都跟注全下。到了剩 152 人，六組 55 全部直接推，範圍圖裡因此找不到它。',
        '實戰複盤若只記得「55 面對大盲很少跟注」，容易把錯誤改在最後一步。先確認自己拿 55 有沒有開池，才知道要檢討的是起手尺寸，還是大盲全下後的跟注或棄牌。'
      ],chart:chart('回到 CO 第一次決定，55 開到 2bb 的頻率',()=>
        stages(far.co,id=>rate(id,'R2','55')),
        '最後一列的零是開到 2bb 的機率。沒有 55 走到跟注全下這一步，這手的跟注全下率就沒有分母，不能填成零。','raise')},
    ],
    rule:'遇到跟注全下率下降，先拆分母，再數真正跟注的組數。最後扣掉自己的牌，看對手還有哪些你能贏的全下牌。',
    transfer:'如果實戰大盲比這份解常拿 JTo、QJo 和 KQo 推，哪一手可以優先重新評估？',
    resolution:'先用 A7s 重算。這些牌讓它有機會靠 A high 贏，若它們取代了更好的 A，跟注條件會改善。改善多少要看替換的份量，不能因為看到一次 JTo 就固定每次都跟注。',
  },
];
