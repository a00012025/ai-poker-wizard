import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {handCombos,pct} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {compose} from '../../composition.js';
import {comboWeight,rate} from '../../third-weights.js';
import {opposition} from '../../opposition.js';

const tags=['ICM','泡沫期','非對稱'];
const minraise=a=>a.code==='R2';
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
const reraise=a=>a.code.startsWith('R');
const near=tables.find(t=>t.id==='t11617');
const btn='t11601-BTN',bb='t11601-BB-BTN',small3=btn+'-BB3',all3=small3+'-jam';
const sb='t11617-SB',limp='t11617-BB-limp',raise='t11617-BB-SB';

function equity(id,hand,code){
  const group=opposition(nodes[id],hand).find(g=>g.code===code);
  return +(100*group.eq).toFixed(1);
}

function prizeGap(id,hand,action,baseline){
  const n=nodes[id];
  const value=code=>n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
  return +(value(action)-value(baseline)).toFixed(3);
}

const approachStages=[['i25a','25%'],['t10246','18%'],['t11623','16%'],['t11617','15.2%']];
const phaseRows=(ids,read)=>ids.map((id,i)=>[i?'剩 '+approachStages[i-1][1]:'Chip EV',read(id)]);
const openingSteps=hand=>approachStages.flatMap(([id,label])=>['HJ','CO'].map(seat=>[
  label+' · '+seat,pct(id+'-'+seat,minraise,hand)
]));

const rfi={
  approachStudy:'approach/near/HJ/250/Q9o/raise/chip',
  topic:'icm_rfi',id:'core-icm-rfi',title:'剩 25% 就要收緊嗎？從 HJ 和 CO 的開池看起',
  aim:'從 Chip EV 走到剩 25%、18%、16% 和 15.2%，看懂誰能放寬開池範圍',
  tags:[...tags,'Chip EV','RFI','HJ','CO','25% left','18%','16%','15.2%'],focus:'Q9o',
  replayFrom:'i25a-HJ',
  nodeIds:['t11617-HJ','t11617-CO','s17657-HJ','s17657-CO',
    ...approachStages.slice(0,-1).flatMap(([p])=>[p+'-HJ',p+'-CO']),'t11617-BB-HJ','t11617-BB-CO'],
  pressurePreset:{track:'near',remaining:250,hero:3,villain:7},
  intro:'千人賽剩 250 人。棄牌到 HJ，你有 38bb，左手邊依序是 CO 24bb、BTN 32bb、SB 36bb、BB 34bb。在 HJ 拿 Q9o 會想棄牌。那麼，越接近錢圈，這手牌還有可能變成可以開的牌嗎？',
  question:'只剩 152 人時，為什麼 HJ 可以開池，位置更好的 CO 卻該棄牌？',
  feedback:'只看籌碼，這桌的 Q9o 在 HJ 棄牌、CO 開池。到了泡沫期，兩個位置的決定剛好對調。我們先看兩個端點，再一步一步往中間找，看看是哪一邊先改變打法。',
  sections:[
    {title:'兩個人都輸掉 24bb，代價一樣嗎？',paragraphs:[
      'HJ 輸掉 24bb，還有 14bb。CO 輸掉同樣多的籌碼，就在快進錢圈的時候出局了。反過來，CO 就算翻倍，也還要跟其他人競爭後面的名次。',
      '獨立籌碼模型（ICM）根據各家的籌碼，估算每個人拿到各個名次的機率。把機率乘上各名次的獎金，再全部加起來，就是當下的獎金 EV。這也解釋了為什麼贏 24bb 帶來的好處，可能抵不過輸 24bb 的代價。',
      '固定八家的籌碼，先看兩套解各自有多少牌開到 2bb。HJ 能淘汰後面每一家，CO 卻可能被後面任何一家淘汰。整段開池範圍的寬窄順序也跟著翻轉。'
    ],chart:{label:'同一桌，全範圍開到 2bb 的比例',unit:'%',after:1,rows:[
      ['HJ 籌碼',pct('s17657-HJ',minraise)],['HJ 泡沫',pct('t11617-HJ',minraise)],
      ['CO 籌碼',pct('s17657-CO',minraise)],['CO 泡沫',pct('t11617-CO',minraise)]
    ]}},
    {title:'還剩四分之一的選手，哪一家先收緊？',paragraphs:[
      '25% left 指的是一千人還剩 250 人。這時 HJ 從 Chip EV 的 29.2% 開到 28.9%，幾乎一樣。CO 從 35.2% 縮到 31.4%。兩家都少開，CO 還是開得比較多。',
      '再淘汰七十個人。剩 18% 時，HJ 已經開到 32.1%，CO 卻只開 26.8%。既然 HJ 還多一道關卡，為什麼他反而能先放寬？',
      '想像 HJ 開到 2bb，CO 很想用 24bb 直接推回來。HJ 一旦跟注，CO 就得拿整場比賽去冒險。換成 CO 開池，後面三家都能讓 CO 出局，卻沒有一家需要拿全部的籌碼跟他對賭。兩家都想偷走同樣的 2.5bb，碰到的阻力差很多。',
      '八個位置的籌碼和開池尺寸都固定。其他桌有多少短碼、離下一次獎金級距多遠，也會隨賽事設定改變。這五組解可以拿來看方向，實戰不必等到剛好剩 18% 才調整。'
    ],chart:{label:'同樣開到 2bb，HJ 和 CO 哪一邊先變寬？',unit:'%',after:1,rows:openingSteps(),colors:'raise',
      insight:'從剩 250 人到剩 180 人，兩個位置的寬窄順序對調。到剩 152 人，HJ 比 CO 多開了約 19%。'}},
    {title:'範圍已經交叉，Q9o 也跟著換位置了嗎？',paragraphs:[
      '如果只看兩邊開多少，很容易猜剩 180 人時 Q9o 就換到 HJ 開。把這一手單獨拉出來看。',
      'Chip EV 下，CO 的 Q9o 全開。剩 250 人，開到 2bb 的 EV 跟蓋牌只差 0.00017 個 GTOW EV 單位，約開 45%。剩 180 人，兩家卻全部棄牌。先發生的是 CO 放棄這手牌。',
      '直到剩 160 人，HJ 才開始用 Q9o 開池，這時開池和棄牌的 EV 只差 0.00007。這種差距可能受收斂誤差影響。再淘汰八人，HJ 才全部開到 2bb。比較 EV 時，每次都用同一份解裡的蓋牌當基準。',
      '假設 CO 拿 Q9o 開池，後面有人用 KQ、QJ 跟進來。翻到 Q，CO 有了頂對卻輸踢腳，還可能多跟注一兩次。當 CO 需要少開幾手，這類不同花的 Q 就容易先被刪掉。接下來看同一個大盲怎麼對付兩家。'
    ],chart:{label:'只看 Q9o，兩個位置各開多少？',unit:'%',after:0,rows:openingSteps('Q9o'),colors:'raise',
      insight:'剩 18% 時，兩家都不開 Q9o。總頻率能告訴你誰變寬，要挑出多玩的牌，還得檢查對手會拿什麼繼續。'}},
    {title:'把座位換到 BB，再算一次',paragraphs:[
      '假設 CO 跟 BB 打光，先忽略盲注和底池裡的死錢。CO 輸掉的獎金 EV，是贏牌能多拿到的約 1.85 倍。這個比值叫泡泡係數（BF）。',
      '把贏牌的好處當成 1，輸牌的代價就是 1.85。先忽略平手，贏的次數要有輸的 1.85 倍，才能打平。換算成勝率就是 1.85 ÷ 2.85，約 65%。比等額賭籌碼的五成多了約 15%，多出來的部分叫風險溢價（RP）。',
      'BB 輸給 CO 還剩 10bb，換他看 CO，風險溢價只有約 4%。遇到 HJ 就不同了，BB 也得擔心自己出局。下圖每一列都從左邊那家看過去。'
    ],chart:{label:'單挑打光的風險溢價',unit:'%' ,after:1,rows:[[3,7],[7,3],[4,7],[7,4]].map(([a,b])=>[
      nodes['t11617-HJ'].positions[a]+' 對 '+nodes['t11617-HJ'].positions[b],+(100*near.rp[a*8+b]).toFixed(1)
    ])}},
    {title:'回到只要放 2bb 的決定',paragraphs:[
      '開到 2bb，遇到再加注還能棄牌。剛才算的 65% 用在假設的等額打光，不能拿來篩選開池手牌。現在要問的是，後面幾家多常會全部棄牌？遇到反擊，還有哪些牌可以繼續？',
      '先只換開池方。分別讓 HJ 和 CO 開到 2bb，其他人都棄牌，輪到同一個 34bb 的大盲。從大盲的角度，對手開池的範圍比較強，就一定得多蓋牌嗎？',
      '開池方還得考慮自己和大盲之間的幾家會不會跟注或加注，不能把大盲的棄牌率當成開池直接拿下底池的機率。這兩個情況連 BB 能選的再加注尺寸都不同，對 HJ 加到 8bb，對 CO 只要 6bb。',
      '多防守的牌裡，有些只是剛好跟得起。BB 拿 96o，對 HJ 補 1bb 的 EV 低於蓋牌，對 CO 則略高。那麼，多出來的加注也是從這種勉強能跟的牌裡挑嗎？',
      '翻開 BB 對 CO 的 3bet。JJ、QQ 每次都加到 6bb，66 到 88 卻都平跟。再往下找，K5o 有 42.7% 加到 6bb，K8o 反而只跟。兩手都擋到 KK，中了 8 卻能贏 66、77，中了 5 就不行。K8o 平跟的好處較多，K5o 跟或加幾乎打平，才有一部分跟著大對子去加注。',
      '最後做個對照。剩 152 人時，CO 雖然已經不開 Q9o，A5s 卻還是全部開。A5s 能擋掉部分 AA、AK，對方平跟之後，還有機會做出最大的同花。碰到壓力要少開，這兩手牌保留下來的理由就差在這裡。',
      'HJ 能開 Q9o，也不代表只要手裡有張 K 就能開。剩 152 人，HJ 的 K5o 開池比棄牌少約 0.016 GTOW EV。身後 SB 有 36bb，雖然輸給他不至於出局，卻只會剩下 2bb。'
    ],chart:{
      label:'泡沫期，BB 面對 2bb 開池的棄牌和再加注率',unit:'%',after:1,
      colors:['fold','fold','raise','raise'],
      rows:[['對 HJ 蓋',pct('t11617-BB-HJ',a=>a.code==='F')],['對 CO 蓋',pct('t11617-BB-CO',a=>a.code==='F')],
        ['對 HJ 再加',pct('t11617-BB-HJ',reraise)],['對 CO 再加',pct('t11617-BB-CO',reraise)]],
      insight:'CO 開得比 HJ 緊，BB 卻蓋得更少，還更常再加注。想想剛才打光的結果，遇到反擊，CO 有出局的風險，BB 最多只會輸掉 24bb。'
    }}
  ],
  transfer:'既然 HJ 連 Q9o 都開，換成有一張 K 能擋掉 KK、AK 的 K5o 呢？',
  resolution:'這桌 HJ 拿 K5o，開到 2bb 的獎金 EV 已低於蓋牌。SB 有 36bb，HJ 輸給他只剩 2bb。能淘汰對手，仍得看輸了之後手上還有多少籌碼。',
  rule:'看完位置，再逐一算出跟後面每一家打光後，輸了還剩多少籌碼。雙方的代價差得越大，越值得重新檢查平常剛好能開的那一段牌。'
};

const shortBtn='ai20-BTN',shortBb='ai20-BB-jam';
const shortRfi={
  topic:'icm_short_rfi',id:'core-icm-short-rfi',title:'BTN 剩 12bb，哪些牌開到 2bb，哪些直接推？',
  aim:'看兩盲能跟多少籌碼，找出值得先推的牌',
  tags:[...tags,'短碼 RFI','BTN','12bb','20bb'],focus:'44',
  nodeIds:[shortBtn,shortBb,'ai20-SB-jam','ai20-SB-open','ai20-BB-open','as20-BTN','as20-BB-jam',
    'as20-SB-jam','as20-SB-open'],
  intro:'千人賽剩 152 人，這桌平均 20bb。輪到 BTN 第一家入池，你只剩 12bb。SB 有 14bb，BB 只有 4bb。先看其中一條行動線，BTN 推出去，小盲棄牌了，輪到大盲。',
  question:'大盲跟注全下的頻率降了這麼多，BTN 可以多推多少？',
  feedback:'跟同一桌的 Chip EV 解比，BB 跟注全下的比例從八成降到約兩成。BTN 直接推的比例卻幾乎沒變。要看懂這一點，得把兩盲各自能贏走的籌碼算回來。',
  sections:[
    {title:'同樣推 12bb，BTN 有時只會輸 4bb',paragraphs:[
      '假設 SB 棄牌了，BB 最多只能拿出 4bb。BTN 多推的 8bb 會退回去。BB 早已下了 1bb，只要再補 3bb，就能爭兩家各 4bb、小盲的 0.5bb 和全桌 ante 合計的 9.5bb。按籌碼算，約有 32% 勝率就夠了。',
      '這時 BB 拿 JTs，Chip EV 會直接跟注全下，泡沫期卻棄牌了。跟輸立刻出局，跟贏也還沒進錢圈。全下的價格很便宜，跟輸的代價卻很重。兩種解的 BTN 推牌組成也不同，還得一起看。',
      '同樣輪到這個 4bb 的 BB，QJo 也無法跟注全下，QJs 卻每次都跟注全下。如果把 J 留著，換一張不同花的 K，KJo 也能跟注全下。這幾手都有兩張大牌，剛好在損益兩側，差一點同花的機會或多壓住一些 Jx 就可能過線。',
    ],chart:{label:'BTN 推、SB 蓋之後，BB 跟注全下的比例',unit:'%',rows:[
      ['Chip EV',pct('as20-BB-jam',call)],['泡沫期',pct(shortBb,call)]
    ]}},
    {title:'坐回 BTN，SB 還沒表態',paragraphs:[
      'BTN 做決定時，14bb 的 SB 還在後面。他約用一成的牌跟注全下。遇到他跟注全下，BTN 就可能把全部 12bb 都輸掉。剛才算的是越過 SB 之後的結果，不能把 BB 的棄牌率當作偷盲成功率。',
      '再把開池拆成兩個尺寸。兩個階段的入池率差約 5%。BTN 在泡沫期多玩的牌，幾乎都開到 2bb。開池遇到 SB 推，還有機會放棄這個底池，留下 10bb。',
      '兩盲各自從多大的對子開始跟注全下？BB 用 44 棄牌、用 55 跟注全下，SB 連 66 都得放掉，77 只有 1.9% 跟注全下，到 88 才每次都跟注全下。如果 SB 跟注、大盲棄牌，SB 輸給 BTN 就只剩 2bb，連已下盲注還剩 3bb 的大盲都比他多。決定推不推之前，先認出哪一家能讓你出局，再看他願不願意拿這些中對跟注全下。',
    ],chart:{label:'BTN 整個起手範圍，各有多少走這個尺寸？',unit:'%',rows:[
      ['籌碼 開池',pct('as20-BTN',minraise)],['泡沫 開池',pct(shortBtn,minraise)],
      ['籌碼 全下',pct('as20-BTN',jam)],['泡沫 全下',pct(shortBtn,jam)]
    ]}},
    {title:'拿 44 主動推，可以讓誰放棄？',paragraphs:[
      '先把 BTN 的 44 和 SB 的 JTs 放在一起看。只算籌碼，44 幾乎每次都開到 2bb。就算改推 12bb，SB 拿 JTs 也會跟，趕不走這兩張高牌。換成剩 152 人，44 全部直接推，JTs 全部棄牌。大盲拿 JTs，輪到他單挑也會棄牌。',
      '如果 BTN 只開 2bb，SB 拿 JTs 在兩份解裡卻都會推回來。這時他有機會讓 BTN 蓋牌。小盲手上的牌沒變，誰先推，決定了誰還有機會不用攤牌就收下底池。',
      '回到這桌的獎金解。44 直接推比開池多約 0.095 個 GTOW EV 單位。換成 AA，翻出一張 J 還是領先，反而很樂意讓 JTs 主動推回來。AA 全開 2bb。只用這一組對抗就能看出兩手想法的差別，算 EV 還得把兩盲其他可能的牌都放回去。'
    ],chart:chart('BTN 拿 44 推 12bb，和 SB 拿 JTs 跟注這次全下的頻率',()=>[
      ['44 籌碼',rate('as20-BTN','RAI','44')],['44 泡沫',rate(shortBtn,'R12','44')],
      ['JTs 籌碼',pct('as20-SB-jam',call,'JTs')],['JTs 泡沫',pct('ai20-SB-jam',call,'JTs')],
    ],'前兩列固定 BTN 的牌，後兩列固定 SB 的牌。小盲看到的是 BTN 整段全下範圍，做決定時不會知道對面拿 44。',['jam','jam','call','call'])},
    {title:'推的總量差不多，哪兩手牌換了打法？',paragraphs:[
      '回到最初的問題。BTN 整體的直接推比例幾乎沒變，那每一手牌也是照原本的方式打嗎？這次分別拿 98s 和 AKo，比較同樣籌碼下的兩套解。',
      '兩手被跟注時，處境很不同。假設對方拿 AQ，98s 得靠公共牌反超，AKo 卻能壓制它。評估開池時，可以先想想對方哪幾手牌願意主動把底池造大，自己想不想讓它們留下來。',
      '拿到邊緣牌，再比較同一步的 EV。獎金解的 EV 沿用 GTO Wizard 的單位，不能當成 bb。比如 AQo 大多開池，全下跟開池的 EV 卻只差不到 0.001。這種差距可能受收斂誤差影響，先掌握哪些牌應該入池就好。',
      '同樣有一張 A，這桌 ATo 每次推 12bb，ATs 卻幾乎每次開到 2bb。ATo 全下比開池多約 0.014 GTOW EV，ATs 則是開池多約 0.021。ATs 留住較弱的牌，翻後還多了做成最大同花的機會。'
    ],chart:{
      label:'BTN 拿到這一手牌，有多少會直接推 12bb？',unit:'%',after:0,colors:'jam',
      rows:['98s','AKo'].flatMap(h=>[[h+' 籌碼',pct('as20-BTN',jam,h)],[h+' 泡沫',pct(shortBtn,jam,h)]]),
      insight:'98s 從全開 2bb 改成全部直接推，AKo 則從超過一半直接推改成全開 2bb。只看整體頻率會漏掉這個變化。兩手牌各有四組和十二組，調整的幅度也不能直接抵銷。'
    }}
  ],
  transfer:'如果把 ATo 換成 ATs，都是一張 A 擋住對手的強牌，還要照樣全部直接推嗎？',
  resolution:'這桌 ATo 全部直接推，ATs 幾乎全部開 2bb。兩手都能擋掉 AA，ATs 讓對手跟進來，還多了做成最大同花的機會。原解裡，ATs 開池的 EV 高於直接推，ATo 剛好相反。',
  rule:'短碼想推，先分別算被哪一家跟會出局。再看開池能保留多少價值，特別是能從較差的牌拿到跟注的那一段。'
};

const shortStages=['s17636','t9572','t9524','t11588','t11601'];
const shortOpens=shortStages.map(id=>id+'-BTN');
const bigBlind={
  topic:'icm_bb',id:'core-icm-bb',title:'大盲防守，分清楚開池和全下',
  aim:'算出平跟的價格，分辨反推和跟注全下各自需要的條件',
  tags:[...tags,'BB','BTN','15bb','BB Defense'],focus:'77',
  approachStudy:'approach/far/BB-BTN-jam/152/77/call/180',
  nodeIds:[bb,bb+'-jam',btn,all3,...shortOpens.slice(0,-1),
    ...shortStages.slice(0,-1).map(k=>k+'-BB-BTN-jam')],
  intro:'千人賽剩 152 人。BTN 有 20bb，SB 有 10bb，你是 BB，起手 15bb。BTN 第一家入池，SB 棄牌了。你手裡的 77，要先看 BTN 放進去多少籌碼。',
  question:'同樣拿 77，補 1bb 跟補 14bb 的差別',
  feedback:'面對 BTN 開到 2bb，77 每次都跟。換成 BTN 直接推到 15bb，77 卻全部棄牌。這裡兩盲最多只有 15bb，BTN 推到這個數字就能讓兩家打光，自己還留著 5bb。',
  sections:[
    {title:'對方開到 2bb，先算只跟有什麼好處',paragraphs:[
      'BB 補 1bb 就能結束翻前行動。底池會有 5.5bb，自己還留著 13bb。翻牌如果很難繼續，還能選擇不再投入籌碼。拿 77 看到像 9、5、3 這種牌面，還能贏一些中 5 或中 3 的牌。',
      '換成 44，連一對 5 都贏不了。大盲直接推到 15bb，BTN 開到 2bb 的 A9o 就會全部棄牌。假如一路攤牌，A9o 對 44 還能分到約 46% 的底池。這桌 44 幾乎全部直接推，66 和 77 都平跟。小對子跟進去比較難打，放棄平跟也就沒那麼可惜。',
      '這個理由可以一路用到 TT 嗎？BB 的 66 到 99 都留在平跟，TT 反而九成以上直接推。翻到一張高牌時，TT 比 44 更容易繼續，推的好處就得從另一邊找。看 BTN 跟注全下的牌，77、88、99 都會跟。拿 44 把兩張高牌趕走有利，拿 TT 則連碰到願意跟到底的對子都可能大幅領先。',
      '接下來把 BTN 開到 2bb 改成直接推滿 15bb。下方的範圍圖從這一刻開始，輪到大盲決定要不要跟著打光。',
      '把大盲手上的 77 換成 AA，面對 BTN 開到 2bb，AA 每次加到 4.5bb。這個尺寸先把底池做大，又讓 BTN 可以拿較弱的牌跟注，或是主動推回來。'
    ],chart:{label:'BTN 開 2bb，BB 拿口袋對直接推的比例',unit:'%',
      rows:['44','55','66','77'].map(h=>[h,pct(bb,jam,h)])}},
    {title:'對方直接推，還有沒有讓他蓋牌的機會？',paragraphs:[
      '現在 BTN 直接推到 15bb，BB 跟了就一定攤牌。補 14bb 爭 31.5bb 的底池，按籌碼算，打平約需 44% 勝率。把 BTN 用來全下的牌單獨拿出來，連 77 都估計有六成以上的攤牌勝率。',
      'BB 蓋牌還有 14bb，桌上還有一家比自己更短。跟注全下輸了會直接出局，贏了會拿到 31.5bb，平手分到 15.75bb。這幾種結果各自值多少獎金？從蓋牌的 14bb 算起，贏能多拿 17.5bb，輸只少 14bb。兩邊的籌碼不一樣，不能把等額對押的風險溢價直接加在底池賠率上。',
      '圖中的攤牌勝率來自單挑模擬。移除 BB 底牌後，把 BTN 的 169 種手牌逐一按剩餘組合數乘上全下頻率，拿這個權重算平均，平手各算一半。這裡沒推估其他人棄掉了哪些牌。是否值得跟注全下，最後仍要看原解的獎金 EV。'
    ],chart:{label:'BB 跟注全下的籌碼門檻與兩手牌的估計攤牌勝率',unit:'%',rows:[
      ['籌碼門檻',+(100*14/31.5).toFixed(1)],['77',equity(btn,'77','R15')],['88',equity(btn,'88','R15')]
    ]}},
    {title:'對全下的勝率提高了，77 怎麼反而不能跟注全下？',paragraphs:[
      '把 BTN 20bb、兩盲 10bb 和 15bb 固定住。剩 250 人，BB 拿 77 每次都跟注全下。到剩 180 人，面對 15bb 還是每次都跟注全下。這一次 BTN 還能加到 14.9bb，大盲只跟就還有 0.1bb，這條線要分開算。',
      '剩 160 人，BTN 已經用將近 27% 的牌直接推，剩 152 人更推到約 36%。只扣掉自己手裡兩張 7，對這兩批牌的估計攤牌權益一路上升，兩次卻全部棄牌。跟注比棄牌各少約 0.067 和 0.142 個獎金 EV 單位。',
      '你一旦跟輸，桌上原本比你還短的小盲也能再往前一名。反過來，贏了這一手，拿到 31.5bb，仍然要繼續打。從剩 18% 到剩 15.2%，77 的估計勝率從 59.2% 升到 63.7%，還是補不回現在出局的代價。'
    ],chart:chart('BB 的 77 對 BTN 推滿 15bb 的估計勝率',()=>phaseRows(shortOpens,id=>equity(id,'77','R15')),
      '每次都只算 BTN 直接推滿、大盲要補 14bb 的情況。剩 18% 時約 59% 勝率仍會跟注全下，剩 15.2% 時約 64% 勝率卻棄牌。把勝率和實際跟棄對照，才能看見這個轉折。')},
    {title:'找出剛好跨過門檻的那一手',paragraphs:[
      '回到剩 152 人，固定 BB 面對這一次全下，把口袋對從 66 換到 99。每一手各自拿跟注的獎金 EV 減掉蓋牌的獎金 EV。圖裡的零，代表跟注和棄牌的獎金 EV 相同。',
      'BTN 拿 22 到 66 都直接推，AA、KK 卻全都開到 2bb。只算兩家，77 對這段全下有約 63.7% 的 equity，A9o 只有約 60.9%，原解卻是 77 棄牌、A9o 跟注。前面六家棄掉的牌偏小，牌堆裡的高牌變多，會讓一部分對子更容易被反超。用六家的棄牌範圍重算，77 的 equity 降到約 60.86%，連 A7s 都有約 61.27%。',
      '換兩張大牌試試。BB 拿 KJo 棄牌、KJs 跟注全下，KQo 卻卡在中間，跟注率 67.9%，跟注和棄牌的 EV 只差約 0.001 個 GTOW EV 單位。BTN 的 QJo、JTs 都拿去推，KJs 中 J 時有機會贏對方的踢腳，也能做出同花。實戰拿不準 KQo，先把穩定能跟注全下的 KQs 和跟注全下會虧的 KJo 分清楚。',
    ],chart:{
      label:'BB 跟注全下比蓋牌多多少獎金 EV？',unit:' GTOW EV',
      rows:['66','77','88','99'].map(h=>[h,prizeGap(bb+'-jam',h,'C','F')]),
      insight:'77 和 88 對全下範圍的估計勝率只差約 2%，卻正好跨過獎金 EV 的損益分界。這桌要從 88 才開始跟注全下，換一種碼量分布得重新找。'
    }}
  ],
  transfer:'如果 BTN 開到 2bb，BB 拿到 AA，也跟 77 一起平跟嗎？',
  resolution:'AA 全部加到 4.5bb。先把底池造大，還能讓 BTN 繼續跟或推回來。換到 BTN 的座位，就能看出這個尺寸留給他哪些選擇。',
  rule:'開池面前，平跟能保留後手，反推還可能讓對手蓋牌。遇到全下，把跟注全下後贏、平手和輸各自能留下的籌碼換成獎金 EV，再跟蓋牌比較。'
};

const buttonVsCo='ai30-BTN',sbVsCo='ai30-SB',sbVsTwo='ai30-SB-sq',bbVsTwo='ai30-BB-sq';
const buttonDefence=['as30-BTN','od-9765-CO-BTN','od-10246-CO-BTN','od-11623-CO-BTN',buttonVsCo];
const smallRaise=a=>reraise(a)&&!a.jam;
const open={
  topic:'icm_open',id:'core-icm-open',title:'有人開池，平跟和 3bet 怎麼選？',
  aim:'找出面對開池時還值得平跟的牌，再挑選非全下 3bet',
  tags:[...tags,'Facing Open','CO','BTN','SB','3bet'],focus:'AJs',
  approachStudy:'approach/near/BTN-CO/180/AJs/call/250',
  nodeIds:[buttonVsCo,'as30-BTN','t11617-CO','s17657-CO',sbVsCo,sbVsTwo,
    ...buttonDefence.slice(1,4),'i25a-CO','t10246-CO','t11623-CO','ai30-CO-sq-jam','ai30-BTN-sq-jam'],
  focusByNode:{'ai30-CO-sq-jam':'88','ai30-BTN-sq-jam':'88'},
  intro:'回到 CO 和 BTN 碼量不同的那桌。千人賽剩 152 人，CO 有 24bb，第一家開到 2bb。你在 BTN 有 32bb，後面兩盲分別有 36bb 和 34bb。拿 AJs，你每次都跟。可是把 169 種手牌攤開，BTN 只用約 2.4% 的牌平跟。',
  question:'這麼窄的平跟範圍，從什麼時候開始形成？',
  feedback:'退回剩 250 人看。這時 CO 還開三成多的牌，BTN 卻已經放棄大部分原本會平跟的組合。先看哪些牌離開，再看 AJs 怎麼留下來。',
  sections:[
    {title:'同樣都能加到 6bb，先少掉哪些平跟？',paragraphs:[
      '只算籌碼，CO 用約 35% 的牌開到 2bb，BTN 有將近 19% 平跟。到了剩 25%，CO 還開約 31%，BTN 的平跟卻只剩約 5%。兩次能用的非全下 3bet 都是 6bb，光是這一段的變化就很大。',
      '先拿 87s。只算籌碼時全部跟注，剩 250 人已經全部棄牌。它想花 2bb 看翻牌，但後面兩盲都能把 BTN 淘汰。有人再加，原本準備用位置打翻後的牌，可能連一張公共牌都看不到。',
      '換成 AJo。原本約 77% 平跟，現在只剩約 30%，其餘加到 6bb。拿一張 A 能少碰到三組 AA 和四組 AK，主動加注還有機會直接收池。但這一步加注跟平跟的獎金 EV 只差約 0.00025，分配可能受收斂誤差影響。'
    ],chart:chart('CO 開 2bb，BTN 所有手牌有多少平跟？',()=>phaseRows(buttonDefence,id=>pct(id,call)),
      '平跟最低點在剩 18%。再往泡沫走，CO 開得更緊，BTN 的平跟卻稍微回來一些。下面的範圍圖可以直接比較剩 25% 和 18% 的同一手牌。','call')},
    {title:'平跟少了，多少改加注，多少直接棄牌？',paragraphs:[
      '剩 250 人時，BTN 加到 6bb 的比例從只算籌碼的約 4% 增到約 11%。到了剩 180 人，解裡的非全下加注改為 4.5bb，最後兩次也一樣。後面三次 BTN 都用約 13% 的牌再加注。',
      '假設你加到 4.5bb，兩盲棄牌，CO 只需要再補 2.5bb。不過他若想把全部 24bb 推回來，輸了就出局。還沒輪到 CO 以前，你得先過兩盲這一關。這也是為什麼不能只看誰的碼量能蓋過開池方。',
      '現在把最前面的 Chip EV 和剩 152 人放在一起。下圖把非全下 3bet 和直接推合計，再跟平跟的變化對照。除了尺寸，對手的手牌也變了，這時 CO 只剩約兩成開池。'
    ],chart:{label:'CO 開 2bb，BTN 各用多少牌跟或加？',unit:'%',rows:[
      ['籌碼 平跟',pct('as30-BTN',call)],['泡沫 平跟',pct(buttonVsCo,call)],
      ['籌碼 再加',pct('as30-BTN',reraise)],['泡沫 再加',pct(buttonVsCo,reraise)]
    ]}},
    {title:'AJs 少跟了一組，平跟裡的 AJs 怎麼反而更多？',paragraphs:[
      '剩 250 人，四組 AJs 全部跟注。剩 180 人，約四分之一改加到 4.5bb，只剩三組多平跟。如果你是 CO，看到 BTN 跟進來，遇到 AJs 的機會也跟著變小嗎？',
      '把 BTN 每手的花色組數乘上平跟率，再全部加起來。這兩次的平跟從約七十組縮到約二十二組。四組除以七十組，只有約 6%。三組除以二十二組，反而有約 14%。',
      '到剩 152 人，AJs 又回到四組全部跟注。假設你在 CO 拿 K☘️J🔷，翻牌 J♠️8🔷3☘️。自己和牌面各占掉一張 J，對手還能拿 A❤️J❤️ 或 A☘️J☘️，兩手都壓著你的頂對。要算這兩組占多少，分母裡所有碰到這五張已知牌的組合也得一起扣掉。'
    ],chart:chart('只看 BTN 平跟的組合，AJs 占多少？',()=>phaseRows(buttonDefence,id=>{
      const n=nodes[id],i=n.actions.findIndex(call);
      return +(100*comboWeight('AJs',n.hands.AJs,i)/compose(n).actionMass[i]).toFixed(1);
    }),'這張圖從「已經看到 BTN 跟注」往回看。只按 BTN 的行動分配組合，尚未指定 CO 的底牌。分母也從所有手牌換成了這一小段平跟。')},
    {title:'AJ 從同花換成不同花，為什麼加注反而變多？',paragraphs:[
      '固定剩 152 人。AJs 和 AJo 都拿走一張 A 和一張 J，對方的 AA、JJ 都各從六組剩三組。這兩種阻擋效應完全一樣。想知道為什麼解裡一手跟、一手加，試著先比較把它們拿去加注，會放棄多少平跟的價值。',
      '想像 AJo 只跟，翻牌中 A，對上 AQ、AK 時，常常同時中頂對卻輸踢腳。AJs 也有這個問題，但多了聽最大同花、在沒中對時仍有機會繼續的牌面。這種翻後價值在有位置時特別值得保留。',
      '再多比一個選項。AJo 跟注的獎金 EV 仍比蓋牌高約 0.006 個 GTOW EV 單位。它幾乎都加到 4.5bb，是因為加注還能多賺一些。',
      '再看 KQ。BTN 拿 KQo 每次都加到 4.5bb，KQs 卻有七成多留在平跟。連同 AJs 一起看，會發現平跟只有 2.4%，裡面仍有不少能在高牌面中好頂對、在兩張同花的牌面繼續的組合。小盲想擠壓時，得考慮自己跟這些牌對上會怎麼樣。',
      '沿著不同花 A 往下看。ATo 平跟比棄牌少約 0.025 GTOW EV，加到 4.5bb 卻多約 0.011，幾乎每次都 3bet。換成 A9o，連加到 4.5bb 都只跟棄牌打平，有約 82% 直接棄牌。'
    ],chart:{
      label:'BTN 拿 AJ，平跟比加到 4.5bb 多多少獎金 EV？',unit:' GTOW EV',
      rows:['AJs','AJo'].map(h=>[h,prizeGap(buttonVsCo,h,'C','R4.5')]),
      insight:'AJs 和 AJo 都擋到 AA 和 JJ。比較平跟和加到 4.5bb，拿 AJs 平跟更賺，拿 AJo 則是加注更賺。'
    }},
    {title:'同一個開池，輪到 SB 還能照著打嗎？',paragraphs:[
      '假設 BTN 棄牌了。SB 有 36bb，桌上還沒蓋牌的兩家都比他短。平跟只需再補 1.5bb，也只剩 BB 一家可能擠壓。雖然翻後要先行動，SB 的整體平跟率仍比 BTN 高。',
      '把 66 放到這兩個位置。下面每一列都從拿到 66 的那一刻算起。把同一位置的平跟和再加注加起來，剩下的就是蓋牌。',
      '再翻到剛才的 AJo。BTN 幾乎都 3bet，換到 SB 卻有將近三分之二只跟。把 SB 的平跟和非全下 3bet 拿來比，獎金 EV 只差不到 0.001 個 GTOW EV 單位。這種微小的差距可能受收斂誤差影響。',
    ],chart:{
      label:'CO 開到 2bb，拿 66 在兩個位置怎麼繼續？',unit:'%',after:1,
      colors:['call','call','raise','raise'],
      rows:[['BTN 平跟',pct(buttonVsCo,call,'66')],['SB 平跟',pct(sbVsCo,call,'66')],
        ['BTN 再加',pct(buttonVsCo,reraise,'66')],['SB 再加',pct(sbVsCo,reraise,'66')]],
      insight:'BTN 拿 66 約七成棄牌，換到 SB 卻每次都平跟。SB 雖然翻後沒位置，但跟注可以少補 0.5bb，身後也沒有能淘汰自己的對手了。'
    }},
    {title:'BTN 跟進來，為什麼小盲拿 66 比 88 更想推？',paragraphs:[
      '回到 66，把剛才棄牌的 BTN 換成平跟。小盲還是只要補 1.5bb，跟進去卻多了一家要贏。原本每次都跟的 66，現在有 73.7% 直接推到 34bb。把口袋對一路往上換，到了 88，幾乎都不推了。',
      '先看一手你想趕走的牌。SB 推，大盲棄牌，CO 拿 88 全部棄牌。等到 CO 棄牌，剛才平跟的 BTN 拿 88 也全部棄牌。你拿 66，推有機會讓比自己大的對子放棄。要是三家一起看到 5、3、2，對上 88，雖然自己也有超對，還是得追。',
      '改拿 88。對手的 88 只剩一種拿法，66 和 77 卻一張都沒被擋掉。同一張 5、3、2 的翻牌，這次換你領先 77。再回到開池那一步，CO 的 77 六組都開，BTN 的 77 只有約 0.64 組會跟。平跟想留下的這手牌，主要在開池的人手裡。',
      '有一點要留意。66 雖然更常推，原解顯示推的 EV 卻比平跟低約 0.012 個獎金 EV 單位，可能受收斂誤差影響。這裡的 73.7% 只告訴你怎麼分配，不能拿來證明推比較賺。'
    ],chart:chart('CO 開到 2bb、BTN 平跟，SB 直接推 34bb 的比例',()=>['55','66','77','88'].map(h=>[h,rate(sbVsTwo,'R34',h)]),
      '從 55 到 88，口袋對越大，小盲越少推。再往上換成 99，解裡卻有約 98% 加到 7bb。少推的牌不一定都改平跟。','jam')}
  ],
  transfer:'BTN 拿到 ATo，跟 AJo 一樣擋到大 A。要不要便宜跟進去看一張翻牌？',
  resolution:'ATo 平跟的 EV 已低於棄牌，加到 4.5bb 卻有正值。解裡全部用非全下 3bet。再往下換成 A9o，連非全下 3bet 都只接近打平，八成以上直接棄牌。',
  rule:'先排除對上開池範圍太吃虧的牌。剩下有阻擋效應的牌，先看平跟能賺多少，再考慮值不值得改成非全下 3bet。'
};

const fourBet='ai15-4bet';
const callVsNine=opposition(nodes[fourBet],'A9o').find(g=>g.code==='C');
const threebet={
  topic:'icm_threebet',id:'core-icm-threebet',title:'開池遇到 3bet，先看對手還能不能棄牌',
  aim:'比較非全下 3bet 和全下，決定哪些牌平跟、再推或放棄',
  tags:[...tags,'Facing 3bet','4bet jam','BTN','BB'],focus:'A9o',
  approachStudy:'approach/far/BTN-BB3/152/A9o/jam/160',
  nodeIds:[small3,all3,btn,bb,fourBet,'t11588-BTN-BB3',...shortOpens.slice(0,-1)],
  intro:'這次坐在被大盲加注的 BTN。千人賽剩 152 人，你有 20bb，拿 A9o 開到 2bb。10bb 的 SB 棄牌了，15bb 的 BB 可以加到 4.5bb，也能直接推。',
  question:'BB 能用 K5o 加注，BTN 的 A9o 該怎麼回應？',
  feedback:'BB 加到 4.5bb，BTN 拿 A9o 最常推回去。BB 先推到 15bb，BTN 卻會棄牌。兩種情況最多都要再投入 13bb，只有自己先推時，還有機會讓對手放棄。',
  sections:[
    {title:'先分出兩段 3bet 範圍',paragraphs:[
      '加到 4.5bb 的 BB 可能拿著 AA，但也有 K5o、K8o 這類面對反擊會放棄的牌。直接推到 15bb 的範圍裡，則有很多 AJo、AQo。A9o 碰到後兩手，一起中 A 會輸踢腳。',
      '把 BB 的牌按各自的 3bet 尺寸分組，扣掉跟 A9o 衝突的組合，再按比重估算單挑攤牌勝率。這只是觀察兩段範圍強弱的方法。模型讓兩家一路攤牌，沒有計入翻後下注。'
    ],chart:{label:'BTN 拿 A9o，對 BB 兩段範圍的估計攤牌勝率',unit:'%',rows:[
      ['對 4.5bb',equity(bb,'A9o','R4.5')],['對 15bb',equity(bb,'A9o','R15')]
    ]}},
    {title:'推回去以後，BB 還會拿哪些牌跟？',paragraphs:[
      'BTN 推到 15bb，BB 拿 K5o 全部棄牌，拿 AA、KK、AKs 都會跟注全下。大盲還有少量 TT 和 AJs 先加到 4.5bb，走到這裡也都會跟。這時 BTN 手牌裡的 A 把六組 AA 減到三組，四組 AKs 減到三組。也別忘了，像 A6o 這種原本會棄牌的組合也變少了。',
      '把兩邊都算進來，估計 BB 跟注全下的比例從約三分之一降到三成。被跟注時，A9o 對剩下那段的估計勝率只有約 23%。這就是為什麼上一張圖的五成多，不能拿來當被跟注之後的勝率。',
      '推的價值有一大部分來自 BB 放棄底池。BB 蓋牌時還能留下 10.5bb，跟輸卻會出局。BTN 就算輸了還剩 5bb。把這個差別也算進去，原解 A9o 約九成推回去，反推和平跟的 EV 差則不到 0.01 個 GTOW EV 單位。',
      '換成 KQo，一樣能擋到 KK、QQ，這次平跟卻比推多約 0.022 個 GTOW EV 單位。BB 加進來的 K5o、K8o 會對全下蓋牌，翻牌中 K 後卻可能跟注。假如翻牌是 K、7、2，這兩手就都領先 A9o，卻都輸給 KQo。想把哪些牌逼走，得看留到翻後是誰比較容易贏到對方的籌碼。',
      'BTN 拿 AA 卻每次只跟到 4.5bb。補完 2.5bb，底池有 10.5bb，BB 也只剩 10.5bb。翻後只要一個底池大小的下注就能打光，還能把 K5o 這些原本可能棄牌的牌留下來。'
    ],chart:{label:'BB 已加到 4.5bb，面對再推的估計跟注率',unit:'%',rows:[
      ['移除前',+(100*callVsNine.baseShare).toFixed(1)],['扣掉 A9o',+(100*callVsNine.share).toFixed(1)]
    ]}},
    {title:'回到開池那一步，十二組 A9o 有幾組先開到 2bb？',paragraphs:[
      '只算籌碼、剩 250 人，BTN 的 A9o 都先推到 15bb。剩 180 人時也沒有開到 2bb，約一半加到 14.9bb，另一半推滿。這三次都走不到「先開 2bb，遇到大盲 3bet」的決定。看不到回應，不能把它當成棄牌。',
      '到了剩 160 人，十二組 A9o 裡約 9.56 組開池。假設每次都遇到大盲加到 4.5bb，其中約 58% 再推，算下來有 5.57 組。剩 152 人，幾乎十二組都開池，碰到同一個 4.5bb，約 93% 再推。',
      '有趣的是，從大盲看過去，BTN 整段範圍遇到 4.5bb 的反推率從約 38% 降到 29%。A9o 這一手反而多推。剩 160 人時，A9o 跟注和反推只差 0.00003 個獎金解 EV 單位，別把這個比例當成必須精確執行的分配。'
    ],chart:chart('BTN 拿 A9o，先開池和遇到 4.5bb 再推的組數',()=>['t11588-BTN-BB3',small3].flatMap((id,i)=>{
      const field=i?'152 人':'160 人';
      return [[field+' 開池',+nodes[id].hands.A9o.reach.toFixed(2)],[field+' 再推',handCombos(id,'A9o','R15')]];
    }),'每組第二列是第一列的一部分。這裡只算 BTN 自己的兩次動作，還沒乘上大盲真的加到 4.5bb 的機率。',['raise','jam','raise','jam'],' 組')},
    {title:'如果是 BB 先推，還有哪一筆能賺？',paragraphs:[
      '回到剩 152 人。這次大盲直接推到 15bb，BTN 補 13bb 爭 31.5bb。以籌碼算需要約 41% 勝率，A9o 對這段約有 45%。可是跟輸只剩 5bb，蓋牌還有 18bb。進一步考慮獎金，跟注的 EV 比蓋牌低約 0.42 個 GTOW EV 單位。',
      '把 A 留在手裡，踢腳從 9 換到 T，再換成 J。對上 BB 拿來推的 ATo，A9o 被壓制，ATo 多半平分，AJo 卻能壓制它。對手已經推了，踢腳能多贏哪些牌尤其重要。',
      'ATo 在解裡大約六成會跟，跟注的獎金 EV 卻略低於蓋牌。跟注和棄牌的 EV 幾乎打平，兩者的微小差異可能來自收斂誤差。先記住它落在 A9o 和 AJo 之間，再看哪一側的錯誤代價較高。',
      '如果保留 T 踢腳，把 ATo 換成 ATs，多了成花的機會，這桌就每次都跟注全下。現在保留同花，把 T 降成 9，遇到對手的 ATo 又會被壓制。這手 A9s 反而全部棄牌。',
    ],chart:{
      label:'BB 已經推 15bb，BTN 跟注全下相對蓋牌的獎金 EV',unit:' GTOW EV',after:1,
      rows:['A9o','ATo','AJo','A9s','ATs'].map(h=>[h,prizeGap(all3,h,'C','F')]),
      insight:'把這五手牌全部跟注全下，最吃虧的是 A9o。全部棄牌，錯過的則是 AJo。真正需要仔細比較的 ATo，選錯一次的代價反而最小。'
    }}
  ],
  transfer:'面對 4.5bb 的 3bet，如果 BTN 拿 AA，還會希望 BB 把 K5o 棄牌嗎？',
  resolution:'AA 全部平跟。補完 2.5bb 後底池有 10.5bb，BB 也只剩 10.5bb。就算現在沒有推，翻後一個底池大小的下注也能打光，還能把 K5o 這些牌留在裡面。',
  rule:'遇到非全下 3bet，分別看對方會棄掉的牌、跟注全下的牌，以及自己平跟的價值。對手已經全下，就直接比較跟贏、跟輸和蓋牌各自的獎金 EV。'
};

const coVsJam='ai30-CO-sq-jam',btnVsJam='ai30-BTN-sq-jam';
const squeeze={
  topic:'icm_squeeze',id:'core-icm-squeeze',title:'開池後多一家跟注，怎麼挑擠壓的牌？',
  aim:'從兩家跟注全下的範圍，判斷哪些牌適合直接推',
  tags:[...tags,'Squeeze','CO','BTN','SB','BB'],focus:'JTs',
  thirdStudy:'third/11617/sq-SB/JTs/model/8011',
  replayFrom:sbVsCo,nodeIds:[sbVsTwo,sbVsCo,buttonVsCo,coVsJam,btnVsJam,'ai30-CO-sq',bbVsTwo,'as30-SB-sq','as30-SB','as30-BTN'],
  intro:'千人賽剩 152 人，CO 有 24bb，開到 2bb。你在 SB 有 36bb，後面 BB 有 34bb。先看 32bb 的 BTN 蓋牌，再把他的動作換成平跟。',
  question:'多一家平跟，SB 怎麼調整再加注的尺寸？',
  feedback:'BTN 跟進來，一方面讓底池多了 2bb，另一方面也多了一家可能跟注全下的對手。看小盲怎麼取捨，得把非全下 3bet 和直接推分開。',
  sections:[
    {title:'加注尺寸從 5bb 換到 7bb，直接推都要到 34bb',paragraphs:[
      'BTN 棄牌，SB 能加到 5bb。BTN 跟注，SB 的小尺寸換成 7bb。兩條路也都能直接推到 34bb，因為 BB 是剩下三家裡最深的。若最後只有 CO 跟注全下，SB 最多只會輸 24bb。換成 BB 跟注全下，輸了卻只剩 2bb。',
      'SB 拿 A9o，原本幾乎都加到 5bb，現在幾乎全部棄牌。JTs 則從全部平跟，變成幾乎全部直接推。要理解這個交換，得先看 BTN 多放進來的 2bb 代表哪些牌。'
    ],chart:{label:'SB 全範圍再加注，拆開看兩種尺寸',unit:'%',rows:[
      ['BTN 蓋 · 小',pct(sbVsCo,smallRaise)],['BTN 跟 · 小',pct(sbVsTwo,smallRaise)],
      ['BTN 蓋 · 推',pct(sbVsCo,jam)],['BTN 跟 · 推',pct(sbVsTwo,jam)]
    ]}},
    {title:'同樣多了 2bb，為什麼只算籌碼時 JTs 反而少推？',paragraphs:[
      '把位置和籌碼都留在原桌，換成 Chip EV。CO 開池，BTN 蓋牌，SB 拿 JTs 全部直接推。多了 BTN 平跟，直接推的比例卻只剩約 21%，最常用的打法改成加到 8bb。跟剩 152 人時的變化剛好相反。',
      '所以光說多了 2bb 值得搶，還少算了一件事。BTN 願意放這 2bb 的範圍，從只看籌碼的約 19% 變成泡沫期的約 2.4%。兩次看起來都是跟注，你得分清楚對方還有多少牌能跟注這個尺寸的全下。',
      '再看 SB 的 3bet 尺寸。只看 Chip EV，BTN 棄牌時 SB 能加到 6.5bb，BTN 平跟後則能加到 8bb。剩 152 人，兩個價格各變成 5bb 和 7bb。能確認的是同一手 JTs 在兩套解裡往相反方向移動，尺寸和兩家的範圍也一起變了。'
    ],chart:chart('SB 拿 JTs 直接推 34bb，BTN 平跟以後怎麼變？',()=>[
      ['籌碼 BTN 蓋',pct('as30-SB',jam,'JTs')],['籌碼 BTN 跟',pct('as30-SB-sq',jam,'JTs')],
      ['泡沫 BTN 蓋',pct(sbVsCo,jam,'JTs')],['泡沫 BTN 跟',pct(sbVsTwo,jam,'JTs')],
    ],'四次都是 CO 開到 2bb、大盲還沒行動。回到泡沫桌，沿著 BTN 平跟這一條路，看看是哪一批牌在小盲推完後會繼續。','jam')},
    {title:'先看 BTN 拿什麼牌平跟，再看他拿什麼牌跟注全下',paragraphs:[
      '前面學過，BTN 在這桌只用約 2.4% 的手牌平跟，AJs 就在裡面。先做個假設，讓 SB 分別拿 A9o 和 JTs，只和 BTN 這整段平跟範圍單挑攤牌，哪一手會分到比較多？',
      '現在讓 SB 推到 34bb。假設 BB 和 CO 都棄牌，BTN 的 AJs 也會棄牌，AQs 卻會跟注全下。A9o 遇到 AQs，中了 A 常常輸踢腳。JTs 還有兩張不同的點數能靠一對反超，也有成順的機會。',
      '還可以先從 BTN 的第一步排除幾手牌。他拿 KK、QQ 都已經加到 4.5bb，99、TT 卻都留了一部分平跟。小盲拿兩張高牌想推，少碰到大對子是好消息。接著就要看留下來的中對有多少願意跟到底。',
    ],chart:{
      label:'只對 BTN 原本的平跟範圍，SB 估計有多少攤牌權益？',unit:'%',
      rows:['A9o','JTs'].map(h=>[h,equity(buttonVsCo,h,'C')]),
      insight:'這一次 A9o 還比 JTs 多一點權益。可是 BTN 付得起 2bb 的牌，未必願意再補 30bb。要判斷誰適合推，下一步先把無法跟注全下的牌拿掉。'
    }},
    {title:'分別看被哪一家跟注全下，順序就反過來了',paragraphs:[
      '假設 BB 棄牌，先看 CO 會拿哪些牌跟注全下。再看 CO 也棄牌，輪到 BTN 時，哪些牌還會留下來。分別對這兩段估算，兩次都是 JTs 被跟注時的勝率比較高。手裡的 J 和 T 也把對手拿到 JJ、TT 的花色組合各從六種減為三種。',
      '這裡用單挑模擬，扣掉已知底牌，再依各手走到這裡、又跟注全下的組合數加權。前面棄掉的底牌未知，模擬中只扣掉對戰雙方的牌。看 CO 跟注全下的那一組時，BTN 仍有機會跟進。兩組估計各自用來看牌力，不能加起來當作整手牌的勝率。',
      '拿 99 看最清楚。CO 面對全下要再補 22bb，有 62.2% 會跟注全下。等到 CO 棄牌，BTN 同樣已經放了 2bb，卻要再補 30bb，99 只有 8.2% 會跟注全下。往上換 TT，兩個位置又每次都跟注全下。但 CO 的六組 TT 都先開到 2bb，BTN 拿 TT 卻只有 27.7% 先平跟，約 1.66 組。小盲拿 JTs，兩家的 TT 各減半，CO 剩三組，BTN 只剩約 0.83 組。',
      '還有一條路。SB 只加到 7bb，BB 棄牌，CO 拿 99 幾乎都推回來。若 SB 一開始就推，CO 拿 99 只會跟注全下約六成。兩種尺寸讓同一手牌有了不同選擇，拿去做非全下 3bet 前，要先想好被推怎麼辦。',
      '同樣是 CO 開池、BTN 平跟，如果 SB 棄牌，BB 拿 A9o 只要補 1bb 就確定能看到翻牌。這時約 76% 平跟、23% 加到 7.5bb。只換一個位置，跟注價格和身後還有沒有人能加注都跟著變了。'
    ],chart:{label:'SB 直接推，分別對兩家跟注全下的範圍的估計攤牌勝率',unit:'%',rows:[
      ['A9o 對 CO',equity(coVsJam,'A9o','C')],['JTs 對 CO',equity(coVsJam,'JTs','C')],
      ['A9o 對 BTN',equity(btnVsJam,'A9o','C')],['JTs 對 BTN',equity(btnVsJam,'JTs','C')]
    ]}}
  ],
  transfer:'如果 SB 也棄牌，換成 BB 拿 A9o。CO 開池、BTN 平跟，大盲還是得棄牌嗎？',
  resolution:'BB 跟注只要再補 1bb，而且一定能看到翻牌。解裡 A9o 約四分之三平跟，其餘多半加到 7.5bb。這個位置的跟注條件比 SB 好得多。',
  rule:'多一家平跟，先看能直接拿走多少，再分開看每一家跟注全下的範圍。對方願意平跟的牌，和願意拿整場比賽跟你打光的牌，可以差很多。'
};

const afterLimp='ai30-limp-iso',afterRaise='ai30-raise-3bet';
const blinds={
  topic:'icm_bvb_preflop',id:'core-icm-bvb-preflop',title:'泡沫期盲注戰，小盲先 limp 和先加注有什麼差別？',
  aim:'把兩盲的第一步和遇到反擊後的打法串起來',
  tags:[...tags,'BvB','SB','BB','Limp'],focus:'A5s',
  approachStudy:'approach/near/SB/152/A5s/call/250',
  nodeIds:[sb,limp,raise,afterLimp,afterRaise,'s17657-SB','i25a-SB','t10246-SB','t11623-SB',
    'i25a-BB-SB','bi25a-R3-R7.5'],
  intro:'千人賽剩 152 人。棄牌到 SB，你有 36bb，BB 有 34bb。只有一個對手，還比你短。拿到 A5s，想好要 limp 還是加注之前，先想想如果 BB 再加，你會怎麼做？',
  question:'小盲的 limp 範圍裡，為什麼還要留 AA？',
  feedback:'拿 AA 先補半個盲注，看起來少收了一筆，卻把第一次加注的機會交給了大盲。要看懂這個安排，得一起看大盲多常加注，以及小盲會拿哪些牌平跟或再加注。',
  sections:[
    {title:'只比對手多 2bb，能承受多大的底池？',paragraphs:[
      '這桌 SB 輸掉一個全下，雖然還沒出局，卻只剩 2bb。第一步 limp 只要再放半個盲，就有機會看翻牌。加到 4bb 則要再放 3.5bb，若遇到反擊才放棄，兩條路差了整整 3bb。',
      '面對 SB limp，BB 約六成三直接過牌，剩下的牌加到 3bb。SB 就算拿 AA 先 limp，仍有機會讓 BB 主動把底池造大。假設 SB 把強牌全放進加注，BB 再遇到 limp，也就比較不用擔心被強牌反加。',
      'AA 跟 KK 看起來分配得很不一樣，但各自 limp 和加到 4bb 的 EV 都差不到 0.001 個 GTOW EV 單位。實戰先記得 limp 範圍裡要留強牌就好。'
    ],chart:{label:'棄牌到 SB，先 limp 的比例',unit:'%',rows:[
      ['所有牌',pct(sb,call)],['AA',pct(sb,call,'AA')],['KK',pct(sb,call,'KK')]
    ]}},
    {title:'兩次都拿三組 A5s limp，剩下一組怎麼打？',paragraphs:[
      '剩 250 人和剩 152 人，四組 A5s 都有約三組先 limp。看中間兩次，剩 180 人、160 人，A5s 卻每次都 limp。那兩次要加就得加到 5bb，小盲拿 A5s 都沒先加注，也就看不出遇到大盲再加注時會怎麼回應。',
      '把有加注的兩次挑出來。剩 250 人，SB 加到 3bb，BB 再加到 7.5bb。這一路約 0.95 組 A5s，遇到再加幾乎都跟。到了剩 152 人，SB 加到 4bb，BB 再加到 9bb，原本那一組卻幾乎都推回去。',
      '前一次再補 4.5bb 就能打 16bb 的翻牌底池，後一次要補 5bb，跟完會有 19bb。加大底池的代價、對手拿什麼牌再加，都值得重看。不能因為第一步的 limp 率一樣，就沿用後面的跟注計畫。'
    ],chart:chart('棄牌到小盲，拿 A5s 先 limp 的頻率',()=>phaseRows(
      ['s17657-SB','i25a-SB','t10246-SB','t11623-SB',sb],id=>rate(id,'C','A5s')),
      '只算籌碼和剩 25% 都能加到 3bb，limp 率已相差約 57%。後三次的非全下尺寸依序是 5bb、5bb、4bb，兩個位置能選的價格也要一起看。','call')},
    {title:'坐在 BB 拿 A5s，先看 SB 選哪個尺寸',paragraphs:[
      '固定剩 152 人，換成 BB 拿 A5s。如果這次不加注，還有哪個選項能看到翻牌？SB limp，BB 可以過牌。SB 開到 4bb，BB 得補 3bb 跟注才行。',
      '所以第一種情況，要拿加到 3bb 跟過牌比較。第二種情況，則要拿加到 9bb 跟平跟比較。每次都只算同一個決策裡，多加這一筆能不能賺更多。',
      '回到 SB limp 的那條線。BB 加到 3bb，SB 拿 96o 會棄牌，拿 K5o 卻幾乎都跟。加注既能讓兩張活牌放棄，也能留下中一對 5 時會輸踢腳的牌。',
      '換成 SB 開到 4bb，BB 的 A5s 全部平跟。跟進去還有位置，也有做最大同花的機會。若再加到 9bb，遇到 SB 推回來，就得為了看翻牌冒更大的風險。',
      '大盲加到 9bb 的牌裡，一端是 QQ、KK、AA，另一端卻有連跟注都不太划算的 K5o。中間的 TT 幾乎不用加，平跟就很好。這就是極化的意思。K5o 有 60.2% 再加注，另一條常走的路是蓋牌。兩者 EV 極接近，這個比例不用背。',
    ],chart:{
      label:'BB 拿 A5s，主動加注多賺多少獎金 EV？',unit:' GTOW EV',after:1,
      rows:[['加注比過牌',prizeGap(limp,'A5s','R3','X')],['加注比跟注',prizeGap(raise,'A5s','R9','C')]],
      insight:'對 limp，加注只比過牌好一點。面對 4bb，再加注卻會放棄一個更有價值的平跟。同樣有一張 A 能擋強牌，兩次該拿來比較的選項不同。'
    }},
    {title:'同樣是 SB 拿 A5s，為什麼有時跟、有時再推？',paragraphs:[
      'A5s 一共四組，約四分之三先 limp，另外四分之一加到 4bb。先看 limp 那約三組。遇到 BB 加到 3bb，SB 拿 A5s 全部跟注。輪到拿 AA limp 的那一段，則全部再加到 10.5bb。',
      '再看一開始加到 4bb 的那約一組 A5s。碰到 BB 3bet 到 9bb，SB 反而幾乎全部推到 34bb。這時底池已有 14bb，拿 A 能少碰到幾組 AA、AK，對手棄牌時拿走的籌碼也多得多。',
      '再試著把 A5s 換成 AJo。面對同一個 9bb，AJo 全部跟注。翻到 A，BB 那少部分拿來加注的 A9o 會輸給 AJ，卻能贏 A5。兩手都擋到 AA，留下對手的弱 A 打翻後，處境可差得很遠。這裡只看到 SB 怎麼回應，若要說 BB 會拿哪些牌跟注全下，還要再看下一步的解。',
      '所以「A5s 幾乎全部直接推」得加上兩個條件。SB 要先加到 4bb，BB 還得選擇加到 9bb。把前面兩個動作拿掉，這句話就完全不能用了。',
      '仍然是 SB 開到 4bb、BB 加到 9bb。把 A5s 換成 AA，這手牌約 54% 平跟，其餘加到 18bb，沒有直接推到 34bb。所以 BB 看見 SB 平跟，仍然不能排除 AA。'
    ],chart:{label:'只算 SB 自己的第一步，四組 A5s 怎麼分？',unit:' 組',rows:[
      ['先 limp',+nodes[afterLimp].hands.A5s.reach.toFixed(2)],['先加注',+nodes[afterRaise].hands.A5s.reach.toFixed(2)]
    ]}}
  ],
  transfer:'SB 先加到 4bb，BB 再加到 9bb。這次如果 SB 拿 AA，也跟 A5s 一起推嗎？',
  resolution:'AA 沒有直接推，約一半跟注，其餘加到 18bb。翻前怎麼分配強牌，決定了各條路上有哪些牌能一起看到翻牌。下一步研究翻後，先把兩家各自留下的牌找出來。',
  rule:'盲注戰要把第一步和後續反擊連起來看。同樣一手牌從 limp 走進來，和先加注再遇到 3bet，底池大小與雙方範圍都不同。'
};

export const icmCourse=[rfi,shortRfi,open,bigBlind,threebet,squeeze,blinds];
