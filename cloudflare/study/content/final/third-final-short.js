import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {jointFolds} from '../preflop/joint-folds.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {comboWeight,rate} from '../../third-weights.js';

const ft='cold-17636-',pko='cold-17128-',bubble='cold-11601-';
const utg='t17636-UTG',co='t17636-CO',btn='t17636-BTN';
const round=x=>+x.toFixed(2);
const pct=p=>round(100*p);
const ev=' GTOW EV';

function combos(id,code,hands){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return round(Object.entries(n.hands).reduce((s,[h,r])=>s+(hands.test(h)?comboWeight(h,r,i):0),0));
}

const equity=(id,code,h)=>pct(opposition(nodes[id],h).find(g=>g.code===code).eq);
const premium=(id,seat)=>pct(pair(tables.find(t=>t.id===id),7,seat).rp);
const bbHands=['66','ATo','77','A9s'];

function sidePots(){
  const n=nodes[ft+'BTN-BB'],[sb,bb]=n.stacks.slice(-2);
  const side=2*(bb-sb),total=n.pot+(bb-1)+(bb-2);
  return [['BTN 蓋，輸',bb-sb],['兩池都輸',0],['只贏邊池',side],['兩池都贏',total]];
}

const bigPairOrAK=/^(?:AA|KK|QQ|JJ|TT|AK[so])$/;
const bigAce=/^A[KQJT][so]$/,lowAce=/^A[2-8][so]$/;

function subset(id,action,h,ranks,exclude=false){
  const group=opposition(nodes[id],h).find(g=>g.code===action);
  const rows=group.kept.filter(r=>ranks.test(r.name)!==exclude);
  const weight=rows.reduce((s,r)=>s+r.w,0);
  return {weight:round(weight),equity:pct(rows.reduce((s,r)=>s+r.eq*r.w,0)/weight)};
}

export const thirdFinalShort=[
  {
    id:'third-final-short-button',title:'小盲 KTo 勝率比 22 高，為什麼推 22、蓋 KTo？',
    tags:['翻前','決賽桌','ICM','10bb','UTG','BTN','SB','3bet','KTo'],
    focus:'KTo',thirdStudy:'third/17636/BTN-SB/KTo/opener/UTG',
    nodeIds:[ft+'BTN-SB',ft+'UTG-SB',utg,co,btn,ft+'BTN-BB',ft+'BTN-back',ft+'UTG-back'],
    intro:'八人決賽桌。你有 10bb，坐在小盲，是全桌最短的一家。前面有人開到 2bb，中間都蓋到你。假設只知道兩件事，一個人會拿 20% 的牌開這個尺寸，另一個只拿 18%。你會想拿 KTo 推哪一個人？',
    question:'如果把位置補上來，20% 的是 UTG，18% 的是 BTN，你的答案會改嗎？',
    feedback:'兩個人都還有別的尺寸可以選。先看看那些剛好能壓住 KTo 的牌，有多少根本走不到眼前這條線。',
    sections:[
      {title:'先把直接推的牌分出去',paragraphs:[
        '這桌 UTG 有 45bb，後面還有 50bb 的玩家，開池幾乎都選 2bb。輪到 40bb 的 CO，後面最深的 BTN 只剩 20bb，CO 已經開始拿一小部分牌直接推。到了 BTN，兩個盲位分別只剩 10bb 和 15bb。',
        'BTN 有 20bb，最多推到 15bb 就能讓兩家都打光。把開池和推加起來，他大約玩 43% 的牌，比 UTG 多一倍。可是現在看見的是 2bb，那些直接推的牌全都得先拿掉。',
        '剩下這 18% 要怎麼想？如果從一張由強排到弱的手牌表，直接把前 18% 圈起來，KTo 後續判斷就會差很多。',
      ],chart:chart('沒人入池時，這個開池尺寸占所有手牌多少？',()=>[
        ['UTG 開 2bb',rate(utg,'R2')],['CO 開 2bb',rate(co,'R2')],
        ['BTN 開 2bb',rate(btn,'R2')],['BTN 推 15bb',rate(btn,'R15')],
      ],'前三列各看一個位置。只有最後兩列是同一個人的兩種開法，可以加起來看 BTN 總共玩多少牌。',['raise','raise','raise','jam'])},
      {title:'KQ 消失了，K9o 卻留了下來',paragraphs:[
        '先找 KTo 最怕碰到的 KQ 和 KJ。翻牌來 K、7、2，你已經中頂對，對方也中 K，踢腳還比你的 T 大。UTG 拿到這兩手幾乎都開 2bb，BTN 卻連同花、不同花都直接推。',
        '範圍再放大一點。從 K、Q、J、T 選兩個不同點數，一共有六種搭配，算上花色就是 96 組。BTN 把它們全部拿去推。換成其中一張配 9 以下的不同花牌，反而留下 K9o、K8o、Q9o、J9o 這些組合開池。',
        '再往上看，TT 以上口袋對加上 AK，UTG 開池約 46 組，BTN 還有約 45 組。最強的牌沒有跟著 KQ 一起走。BTN 這段開池很兩極，一邊能等盲位推回來，一邊只花 2bb 就有機會收下盲注和前注。',
      ],chart:chart('開到 2bb 的牌裡，這兩類各剩幾組？',()=>[
        ['UTG 兩張大牌',combos(utg,'R2',/^[KQJT][QJT][so]$/)],['BTN 兩張大牌',combos(btn,'R2',/^[KQJT][QJT][so]$/)],
        ['UTG 大帶小',combos(utg,'R2',/^[KQJT][2-9]o$/)],['BTN 大帶小',combos(btn,'R2',/^[KQJT][2-9]o$/)],
      ],'兩張大牌只算 K 到 T 的非對子。大帶小限定同一批高牌配 2 到 9 的不同花牌。每手按開到 2bb 的比例加權，還沒扣掉你手上的牌。',null,' 組',2)},
      {title:'同一段牌換了成分，KTo 和 22 差多少？',paragraphs:[
        '現在才把小盲的 KTo 拿起來。原本怕被 KJ 壓著打，換成 K9o，變成對方中 K 還要擔心踢腳。你手上的 K 也會擋到一部分 AK 和 KK，同時擋掉一些很希望遇見的 K9o。',
        '假設只剩兩個人，對方開池的牌一手都不蓋，直接把五張公共牌發完。KTo 對 BTN 的勝率多了約 12%，換成 22 卻只多一點半。對 22 來說，KJ 和 K9 都是兩張高牌，換掉第二張的影響小得多。',
        '這個試算只能解釋兩手牌對範圍變化有多敏感。實戰你推了，K9o 要是棄牌，你靠它贏的是眼前的底池，沒機會真的跟它攤牌。',
      ],chart:chart('小盲對上整段 2bb 開池範圍的估計單挑勝率',()=>['KTo','22'].flatMap(h=>[
        [h+' 對 UTG',equity(utg,'R2',h)],[h+' 對 BTN',equity(btn,'R2',h)],
      ]),'先扣除和小盲手牌衝突的組合，再按剩下的權重加總。每對手牌模擬 25 萬次，沒有重建其他人棄牌的牌，也沒算大盲跟進來的情況。')},
      {title:'小盲真的推了，K9o 會跟注全下嗎？',paragraphs:[
        '你推 10bb。先沿著大盲棄牌這條線看，現在底池 14bb，BTN 要補 8bb。K9o 和 K8o 全部棄牌，連 Q9o 和 J9o 也一起消失。剛才 KTo 贏很多的牌，到了真的能打光時，一手都沒留下。',
        '只看 BTN 願意再補 8bb 的那批牌，KTo 的勝率掉到三成四左右。最多的幾手裡面有 AK，也有 A7o。KTo 對 AK 中 K 還是輸，碰到 A7o 則得想辦法超過 A high。',
        '22 怕的是比它大的口袋對。碰到 A7o，或是剛才讓 KTo 很難受的 AK，22 都還暫時領先。結果換了分母，原本對整段開池勝率落後的 22，現在反而領先 KTo。',
      ],chart:chart('大盲棄牌，只對上開池方跟注 10bb 全下 的牌',()=>['KTo','22'].flatMap(h=>[
        [h+' 對 UTG',equity(ft+'UTG-back','C',h)],[h+' 對 BTN',equity(ft+'BTN-back','C',h)],
      ]),'條件改成開池方已經跟注，估計方式跟上一張圖相同。KTo 對兩個位置的差距縮到不到 2%。')},
      {title:'KTo 能讓五成多的牌棄牌，還不夠嗎？',paragraphs:[
        '拿掉手裡的 K 和 T，BTN 開池後約有 56% 會棄牌。你手上的 K 擋掉三組 KK，卻也分別擋掉三組本來會蓋的 K9o 和 K8o。要是只記得 K 能擋強牌，就很容易高估這次全下能直接拿走底池的機會。',
        '而且這五成六還有一個前提，大盲得先蓋。拿掉你手上的 KTo，大盲約有 8% 會再推到 15bb。兩家都比你深，輸給其中任何一家就可能第八名出局。把兩人的行動和名次獎金都算進來，KTo 不管推或平跟，EV 都低於蓋牌。',
        '只改一個條件，換成同花的 KTs。對 BTN 跟注全下的範圍，估計勝率從 34.4% 升到 37.9% 左右。遇到 AK 或大對子，還有機會靠同花反超。兩張牌的點數一樣，這次卻全部推。',
      ],chart:chart('BTN 開 2bb，小盲推 10bb 的 EV 減去棄牌 EV',()=>['KTo','22','KTs','QJo'].map(h=>[
        h,gap(ft+'BTN-SB',h,'R10','F'),
      ]),'GTOW EV 是解庫的獎金 EV 單位。QJo 雖然也幾乎都推，跟蓋牌的差距比 KTs 小很多。',null,ev,2)},
      {title:'大盲也算進來，哪一手最常讓對手棄牌、直接拿下底池？',paragraphs:[
        '把 K♠️T❤️ 和 K♠️T♠️ 放在一起。兩手都用 K 擋了 KK、K9o，也都拿走一張 T。花色會影響能配到哪些同花牌，但這一次算到小數點後兩位，兩家都蓋的機率竟然一樣。',
        '試算時，先拿掉自己的牌，把大盲的兩張牌逐一配給他。剩下四十八張再配給 BTN，按 BTN 開到 2bb 的比例加權。只有大盲先棄牌、BTN 也棄牌，才算小盲讓對手棄牌、直接拿下底池。前面已棄牌的五家拿了什麼，這裡先忽略。',
        '22 讓對手棄牌、直接拿下底池的機會比 KTo 還少一點，但前面已經看到，被 BTN 跟注全下時反而多了近 5% 的攤牌權益。KTs 能推、KTo 不能推，這次要找的差別也在有人繼續打之後。',
      ],chart:chart('小盲推到 10bb，大盲和 BTN 都棄牌的機率試算',()=>[
        ['KTo',['Ks','Th']],['KTs',['Ks','Ts']],['22',['2s','2h']],['ATo',['As','Th']],
      ].map(([h,cards])=>[h,pct(jointFolds(ft+'BTN-BB',ft+'BTN-back',cards))]),
        'ATo 拿走一張 A，兩家都少了幾組會跟注全下的 AA、AK，直接拿下的機率約 57%。KTo 原本看到的 56% 只算 BTN，現在把大盲也算進來只剩約 51%。','fold')},
    ],
    rule:'看到後位開池，先找哪些大牌早已直接推掉。再把開池後會棄牌和會跟注全下分開，分別問自己擋掉哪些棄牌、被跟注後還剩多少勝率。',
    transfer:'假設對手習慣用 KQ 和 KJ 開池，推回去他也願意跟注全下。小盲要先重新檢查 KTo 還是 22？',
    resolution:'先檢查 KTo。這兩手都會壓住它的 K，對 22 則只是多了兩種高牌。至於對手多開池以後總共會蓋多少，還得看他把哪些牌移走，不能沿用原來的五成六。',
  },
  {
    id:'third-final-short-side',title:'大盲 15bb，為什麼敢拿 ATo 推，66 卻棄牌？',
    tags:['翻前','決賽桌','ICM','泡沫','BTN','SB','BB','邊池','4bet','ATo','66'],
    focus:'ATo',thirdStudy:'third/17636/BTN-BB/ATo/model/11601',
    nodeIds:[ft+'BTN-BB',bubble+'BTN-BB',ft+'BTN-SB',bubble+'BTN-SB',btn,'t11601-BTN'],
    intro:'八人決賽桌，BTN 有 20bb，開到 2bb。小盲推 10bb，你坐大盲有 15bb。手上拿 66，估計對小盲有 53% 的勝率，換成 ATo 還稍微低一點。結果 66 全部棄牌，ATo 卻全部再推回去。',
    question:'如果是要把小盲淘汰，為什麼選單挑勝率比較低的那一手？',
    feedback:'輪到你時，BTN 桌上還有 18bb。你推到 15bb，他只要再放 13bb 就能一起打。這多出來的 5bb，誰能贏、誰有可能輸光？',
    sections:[
      {title:'先試算一個只跟小盲攤牌的版本',paragraphs:[
        '小盲這次拿約 24% 的牌推。22 到 AA 通通在裡面，還有 A3o、A4o、A5o 這些踢腳很小的 A。你拿 66，碰到低一點的口袋對領先很多，對上這幾手 A 也只怕一張高牌。',
        'ATo 同樣很喜歡這幾手小 A。對上 A5o，就算兩個人都中 A，還是你踢腳大。遇到 55 則要從後面追，66 在這裡就輕鬆得多。把小盲推的牌全部加總，66 略勝 ATo，但差距連 0.5% 都不到。',
        '假設 BTN 每次都蓋，你只需要再出 9bb，就能爭最後的 23bb。只算籌碼，勝率約 39.1% 就打平。圖上四手牌都高出一大截，怎麼會還有兩手不值得推？',
      ],chart:chart('大盲這四手牌對小盲推 10bb 的估計單挑勝率',()=>bbHands.map(h=>[
        h,equity(ft+'BTN-SB','R10',h),
      ]),'每對手牌模擬 25 萬次，扣掉大盲手牌衝突後再加權。先忽略其他人持牌的資訊，沒有算進 BTN 一起攤牌時的勝率。')},
      {title:'同樣推到 15bb，有時只輸到 10bb',paragraphs:[
        '這組解裡大盲只能棄牌或推到 15bb，沒有平跟選項。假如 BTN 棄牌，最後那 5bb 沒人跟，會退還給你。輸給小盲還有 5bb 可以繼續打。',
        '要是 BTN 跟了，三個人各有 10bb 進主池，加上 1bb 前注，主池一共 31bb。你和 BTN 各多放的 5bb 另外形成 10bb 的邊池。小盲就算拿到全桌最大的牌，也沒辦法贏這 10bb。',
        '假設小盲拿 AA，你拿 66，BTN 拿 AK。五張公共牌都沒幫任何人改善，你只能贏 BTN，還能把邊池拿回來。要是河牌來一張 K，讓 BTN 也超過你，這次就真的一顆籌碼都不剩了。',
      ],chart:chart('大盲推完，這手結束還有多少籌碼？',sidePots,
        '第一列是 BTN 已經棄牌，大盲輸給小盲。後三列都假設 BTN 跟到底，先不考慮平分。金額包含拿回來的本金。',null,'bb',2)},
      {title:'誰能讓大盲出局，差多少？',paragraphs:[
        '把同樣八疊籌碼擺回千人賽剩 152 人的泡沫期。當時你還是比小盲深、比 BTN 短。如果只看兩家拿有效籌碼打光，用 ICM 把籌碼換成預期獎金，相較於只算籌碼，打平需要多出的勝率叫風險溢價。',
        '泡沫期大盲對 BTN 的風險溢價，比對小盲多了約 11%。到了決賽桌，這個差距縮到 4% 以上。兩個時候你都能淘汰小盲，但跟他打光和跟 BTN 打光的代價差很多。',
        '在剩 152 人這桌，大盲連 77 和 ATo 全部棄牌。到了決賽桌，兩手都推。除了打光的代價變了，小盲直接推的牌也從約 15% 增加到 24%。ATo 對這段範圍的估計勝率跟著從 49.4% 升到 52.8%，不能把整個變化都算在名次獎金上。',
      ],chart:chart('大盲分別和兩家打光，風險溢價相差多少？',()=>[
        ['152 人對 SB',premium('t11601',6)],['決賽桌對 SB',premium('t17636',6)],
        ['152 人對 BTN',premium('t11601',5)],['決賽桌對 BTN',premium('t17636',5)],
      ],'每列只看兩家，左邊的決策者都是大盲。不能把其中一個數字直接加到 39.1%，當成三人池的跟注門檻。',null,' 個百分點',2)},
      {title:'多出來的 5bb，ATo 擋住哪些對手？',paragraphs:[
        '回到決賽桌。BTN 開到 2bb 時，TT 以上的口袋對幾乎都在，AK 也有大半留在這裡。先把這批強牌單獨挑出來，看看你拿不同的牌，對方最多還能有幾組。',
        '大盲拿 66，這些牌一組也沒擋到。換成 ATo，AA 和 TT 各從六組減到三組，AK 還少了約 3.65 組。你拿 A9s 也有一張 A，卻少擋了三組 TT。',
        'ATo 還擋到 A7o 這類很希望碰到的牌。假設 BTN 會拿 A7o 跟注全下，這部分就要扣回去。手上只有 BTN 開池的解，和大盲棄牌以後他對小盲的回應，沒有他面對大盲推到 15bb 的解。不能直接把兩個價錢的跟注範圍畫成一樣。',
      ],chart:chart('扣掉大盲手牌，BTN 開池的 TT 以上口袋對和 AK',()=>['66','ATo','A9s','77'].map(h=>[
        '大盲拿 '+h,subset(btn,'R2',h,bigPairOrAK).weight,
      ]),'每手按 BTN 開到 2bb 的比例加權。這裡數的是開池時還可能出現的強牌，沒有假設它們全都會跟。',null,' 組',2)},
      {title:'既然 77 也沒擋到大牌，為什麼可以推？',paragraphs:[
        '66 跟 77 都沒擋到剛才挑的那一批牌。可是你拿 66 時，小盲的六組 77 都壓著你打。換成你拿 77，對方只剩一組 77，六組 66 反而全落在你後面。碰到 A7o，也從要閃兩張高牌，變成主要只怕一張 A。',
        '直接查大盲的決策，77 推的 EV 剛超過蓋牌，66 還差一段。拿 ATo 則靠另一種組合，對小盲已經有過半勝率，又能減少 BTN 有大牌的機會。兩手都值得推，理由卻不太一樣。',
        '實戰如果 BTN 很少放棄，先看他多跟了什麼。多跟 A7o，ATo 能壓住它，66 卻得閃 A 和 7。多跟的是 AJ，ATo 反而落入踢腳劣勢。兩種對手都可能讓你更常打三家，受影響的牌卻不一樣。',
      ],chart:chart('決賽桌大盲推到 15bb 的 EV 減去棄牌 EV',()=>bbHands.map(h=>[
        h,gap(ft+'BTN-BB',h,'R15','F'),
      ]),'GTOW EV 是解庫的獎金 EV 單位。這裡比較同一次決策的兩個選項，包含小盲已全下、BTN 還能行動的影響。',null,ev)},
      {title:'小盲推的兩批 A，剛好讓 66 和 ATo 各有優勢',paragraphs:[
        '先假設 BTN 蓋了，只看已經全下的小盲。拿 ATo，能壓住他所有 A2 到 A9。拿 66，卻要閃 A7、A8、A9 的兩張高牌。換成小盲拿 AJ，這次 ATo 的 T 不夠大，66 反而能稍微領先。',
        '拿 ATo 時，小盲推下來的 AT 到 AK 約有 45 組。自己沒有 A 和 T，換成 66，這一批就有 64 組。這些牌數量多了，66 卻不怕，多數時候仍有超過一半的機會保住這一對。',
        '所以如果小盲開始少推不同花小 A，大盲的 ATo 先少了一批能壓住的牌。至於 66，還要看少掉的是 A2 還是 A9。再把 BTN 加回來，手上這張 A 對他可能跟進來的大牌又有另一層作用。',
      ],chart:chart('只對小盲推的這一類牌，大盲有多少單挑權益？',()=>[/^A[2-9][so]$/,bigAce].flatMap((r,i)=>
        ['ATo','66'].map(h=>[h+(i?' 對 AT～AK':' 對 A2～A9'),subset(ft+'BTN-SB','R10',h,r).equity])),
        '這四列用同一桌、同一個推注尺寸，分別扣除自己擋掉的牌。兩手對小盲整體都接近 53%，拆開後才看得出最怕他改推哪一批牌。')},
    ],
    rule:'有人先推、後面還有一家更深，先算只有短碼跟你打時會退多少，再算長碼進來後誰能贏邊池。單挑勝率很接近時，換一手牌重數一次後面那家的強牌。',
    transfer:'打回剩 152 人的泡沫期。大盲拿到比 77 更大的 88，能照決賽桌的打法推嗎？',
    resolution:'不能。這時 88 對小盲單挑仍有約 55% 勝率，大盲卻全部棄牌。多了一家能讓你出局的 BTN，推比棄牌少 0.13466 GTOW EV。比手上的牌大了一級更重要的，是誰還能跟、輸給他要付出多少代價。',
  },
  {
    id:'third-final-short-kicker',title:'決賽桌有賞金，為什麼 UTG 拿 A5s 跟注全下，A9o 卻棄牌？',
    tags:['翻前','決賽桌','PKO','ICM','UTG','CO','SB','3bet','A5s','A9o'],
    focus:'A5s',thirdStudy:'third/17128/UTG-back/A5s/model/17636',
    nodeIds:[pko+'UTG-back',ft+'UTG-back',pko+'UTG-SB',ft+'UTG-SB',pko+'CO-SB',pko+'CO-back',
      'k17128-UTG',utg,'k17128-CO'],
    intro:'累進賞金賽（PKO）打到最後八人。你在 UTG 有 45bb，拿 A5s 開到 2bb，小盲 10bb 全下，15bb 的大盲棄牌。你跟了。過幾手同樣的情況，換成 A9o，你卻把牌蓋了。',
    question:'對手只剩 10bb，又有賞金可以拿，9 的踢腳到底差在哪裡？',
    feedback:'先想想，A9o 最希望小盲推哪些牌。再看看 UTG 開池的時候，那些牌真的有推進來嗎？',
    sections:[
      {title:'小盲還有另一個加注尺寸',paragraphs:[
        '先拿同樣八疊籌碼的一般賽決賽桌來比。UTG 都開 2bb，其他人都棄牌到小盲。一般賽裡，小盲要加注就只能推到 10bb。換成 PKO，他還能加到 7bb，留 3bb 在手上。',
        '這個差別值得特別看。小盲拿 AA 約六成加到 7bb，拿 99 更有八成左右這樣打。換成小盲拿 AKo，卻幾乎都直接推。把選擇加到 7bb 的牌和全下 10bb 的牌合在一起，就會多算不少口袋對。',
        '小盲比 UTG 和大盲都短，不管贏哪一家都拿不到賞金。輪到 UTG，情況剛好相反。你補 8bb，輸了還有 35bb，贏了除了收下底池，還能淘汰小盲。',
      ],chart:chart('UTG 開 2bb，小盲拿多少手牌再加注？',()=>[
        ['一般賽推 10',rate(ft+'UTG-SB','R10')],['PKO 加到 7',rate(pko+'UTG-SB','R7')],
        ['PKO 推 10',rate(pko+'UTG-SB','R10')],
      ],'金額以 bb 計。後面都只看直接推 10bb 的回應。兩桌的加注選項也有差異，頻率變化不能完全歸因於賞金。',['jam','raise','jam'])},
      {title:'碰到 AT 以上，踢腳 9 和 5 都不夠大',paragraphs:[
        '拿 A9o，假設小盲推的是 A8o，你們都中 A 時，他得想辦法贏過你的 9。要是他拿的是 AT，這個麻煩就換成你的了。偏偏面對 UTG，小盲連 A8o 都沒有拿來推。',
        '把小盲所有 AK、AQ、AJ 和 AT 挑出來。扣掉你手上的 A，還有約 40 組，占他全下範圍四成左右。對上這批牌，A9o 和 A5s 的踢腳都輸。A5s 至少多了兩張同花的配合，還能用手上的 A 和 5 配出 2、3、4 的順子。',
        'A9o 當然有贏回來的地方。碰到 66，A 和 9 都能幫你中更大的對，A5s 卻只剩 A 這張高牌。只是小盲這次推進來的牌裡，大 A 比這些中小對子多得多。',
      ],chart:chart('PKO 裡，UTG 對小盲全下範圍的估計勝率',()=>[
        ...['A9o','A5s'].map(h=>[h+' 對大 A',subset(pko+'UTG-SB','R10',h,bigAce).equity]),
        ...['A9o','A5s'].map(h=>[h+' 對全部',equity(pko+'UTG-SB','R10',h)]),
      ],'大 A 限定 AT 到 AK，含同花與不同花。扣除手牌衝突後按全下組數加權，每對手牌模擬 25 萬次。沒重建其他人棄牌的底牌。',null,'%',2)},
      {title:'需要補 8bb，光算底池夠不夠？',paragraphs:[
        '底池有 14bb，補完變成 22bb。先不算獎金，只算籌碼，打平需要 8 除以 22，大約 36.4%。A5s 對 PKO 小盲的估計勝率很接近這條線，A9o 還差一點。',
        '換到一般賽，A5s 對小盲的估計勝率反而有 38.3%，結果全部棄牌。決賽桌要考慮名次獎金，贏到的籌碼和輸掉的籌碼對預期獎金的影響不對稱。到了 PKO，淘汰小盲還有額外獎勵。即使碰上的範圍更難打，這組解裡 A5s 跟注仍然有利。',
        '解庫把小盲的賞金折算成 1.429bb。這是賞金價值的標示，不會有 1.429bb 的籌碼跟著入池。想知道這筆獎勵夠不夠，直接看同一桌跟注相對於蓋牌的 EV，A9o 還是過不了。',
      ],chart:chart('大盲已蓋，UTG 跟 8bb 的 EV 減去棄牌 EV',()=>['A5s','A9o'].flatMap(h=>[
        ['一般賽 '+h,gap(ft+'UTG-back',h,'C','F')],['PKO '+h,gap(pko+'UTG-back',h,'C','F')],
      ]),'四組 A5s 和十二組 A9o 都有開到 2bb。GTOW EV 是解庫的獎金 EV 單位，只比較各列的正負，不能跨賽制相減來替賞金定價。',null,ev,2)},
      {title:'同一桌換 CO 開池，小盲多推了哪些 A？',paragraphs:[
        '這次棄牌到 40bb 的 CO，一樣開 2bb，BTN 棄牌。小盲直接推 10bb，大盲也棄牌。要補的錢一樣，能拿到的賞金也一樣。A9o 這次每次都跟注全下，跟注全下相對於棄牌的 EV 還超過 A5s。',
        '先查剛才壓住你的 AT 到 AK。你手上有 A9o，這批牌只比面對 UTG 時少了一組多。差別最大的是踢腳比 9 小的 A，原來連三組都不到，現在光是 A8o 和 A7o 就能找到十幾組。',
        '為什麼換到 CO 差這麼多？UTG 約拿 21% 開到 2bb，CO 約 39%。小盲拿 A8o 面對 CO，不只擋到強 A，遇到願意補 8bb 的 A6o、A5o 也能領先。面對 UTG，連踢腳比它大的 A9o 都選擇棄牌。',
      ],chart:chart('開池方拿 A9o，小盲推 10bb 的牌裡還有幾組 A？',()=>[
        ...[bigAce,lowAce].flatMap((r,i)=>['UTG','CO'].map(p=>[
          p+(i?' 遇 A2～A8':' 遇 AT～AK'),subset(pko+p+'-SB','R10','A9o',r).weight,
        ])),
      ],'兩組都含同花與不同花。開池位置和碼量一起變了，這裡比較兩家實際遇到的牌，沒有單獨量出位置的影響。',null,' 組',2)},
      {title:'把這批小 A 拿走，A9o 還會贏嗎？',paragraphs:[
        '用同一份 CO 開池以後小盲推 10bb 的範圍，做個小實驗。先算 A9o 和 A5s 各自的單挑勝率。接著只把小盲所有 A2 到 A8 移掉，其他牌的相對比例都維持原樣，再算一次。',
        '一開始 A9o 多了 3% 以上。移掉小 A 以後，反而輸給 A5s。拿 A9o，這批被移走的牌每一手都被你的踢腳壓住。拿 A5s，裡面還包含原本會壓住你的 A6、A7、A8。移掉同樣一批牌，兩手的損失就差很多。',
        '實戰碰到很少拿弱 A 推的短碼，先重新檢查 A9o。若他少推 A8o，卻多推 66、77，9 又能發揮高牌的作用。還是得看他把哪一批牌換進來。',
      ],chart:chart('CO 對小盲全下的估計勝率，只改小 A 這一項',()=>[
        ...['A9o','A5s'].map(h=>[h+' 原範圍',equity(pko+'CO-SB','R10',h)]),
        ...['A9o','A5s'].map(h=>[h+' 移除後',subset(pko+'CO-SB','R10',h,lowAce,true).equity]),
      ],'移除後，分母改成剩下的加權組數。這是固定其餘牌做的勝率試算，沒有讓其他玩家重新調整，也沒有重算跟注 EV。')},
      {title:'回到 UTG，把 5 往上換成 6，怎麼又不能每次都跟？',paragraphs:[
        '先只看小盲推下來的 AT 到 AK。拿 A4s、A5s、A6s 或 A7s，都擋掉一張 A，這一批各剩約 40.27 組。四手都是同花，也都被對方的踢腳壓住。只論踢腳，7 比 5 大，攤牌權益卻是 A5s 較高。',
        '試著發出 2♠️ 3🔷 4❤️ K☘️ Q♠️。手上有 A5 就湊齊最小的順子，A6 還缺一張 5。換成公共牌自己發出 2、3、4、5，A6 可以用手上的 6 湊出更大的順子，但這次得等到四張公共牌配合。',
        '把口袋對加回來，A6s 對 55 約有 46% 權益，A5s 只有約 37%，6 終於派上用場。可是面對小盲的整段全下範圍，A6s 仍只有約 35.5% 權益，A5s 則約 36.3%。原解裡 A5s 每次都跟注全下，A6s 約 38% 跟注，A7s 則幾乎每次都跟注。A6s 跟注比棄牌多 0.00145 個獎金期望單位，這段混合要留意收斂精度。',
      ],chart:chart('面對同樣約 40 組 AT 到 AK，UTG 的單挑權益',()=>['A4s','A5s','A6s','A7s'].map(h=>
        [h,subset(pko+'UTG-SB','R10',h,bigAce).equity]),
        '這批大 A 裡，A5s 多爭到一點順子的機會。這張圖只隔出同一批對手，完整的跟棄仍要把其他手牌、賞金跟價格放回來。')},
    ],
    rule:'問一手不同花 A 的踢腳值多少，先數全下範圍裡有幾組 A 是你壓得住的。對手只推大 A，就再看同花和順子的機會能不能補回來。',
    transfer:'回到 UTG，A5s 會跟注全下，A4s 和 A3s 也照跟嗎？',
    resolution:'A4s 幾乎每次都跟注全下，A3s 只有約三成會跟注全下；跟注和棄牌的 EV 只差 0.00006 GTOW EV，混合比例也可能受收斂誤差影響。把 A3s 當成需要看對手的交界，比硬背比例實用。',
  },
];
