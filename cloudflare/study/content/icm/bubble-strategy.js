import nodes from '../../data.js';
import {utgTables} from './short-bb-tree.js';
import {handCombos,pct} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {against,five,opponentGroup,progression} from '../core/bubble-charts.js';
import {equityWithout,percent} from '../core/defence-ranges.js';

const complete=a=>a.code==='C';
const raise=a=>!a.jam&&a.code.startsWith('R');
const jam=a=>a.jam&&a.code.startsWith('R');
const mix=(label,line,action,hand)=>progression(label,line,id=>pct(id,action,hand));

const sb=five('equal','SB','c30-SB');
const co=five('near','CO');
const btn=five('far','BTN');
const bb=five('far','BB-UTG');
const defendJam=five('far','BB-BTN-jam');
const fields=[250,180,160,152];
const limpRaises=[
  ['250 人','i25-SB','i25-BB-limp','bi25-C-R3','R8.5'],
  ['152 人','i15-SB','i15-BB-limp','bi15-C-R3','R9'],
];
const facingSeven=[
  ['250 人','i25a-BB-CO','fu-9765-CO-BB-R7'],
  ['160 人','t11623-BB-CO','fu-11623-CO-BB-R7'],
];
const weakKings=[...'23456789'].map(k=>'K'+k+'o');
const utgPrices=[utgTables[0],utgTables.at(-1)];

function openValues(id,hands){
  const {actions,hands:range}=nodes[id];
  return hands.flatMap(hand=>actions.flatMap((a,i)=>{
    if(a.code==='F')return [];
    const label=a.jam?'推':'開到 '+a.code.slice(1)+'bb';
    return [[hand+' · '+label,range[hand].ev[i]]];
  }));
}
const flatRows=(track,depth,opener)=>five(track,'BB-'+opener).slice(1).map((id,i)=>[
  depth+' '+opener+' · '+fields[i],pct(id,complete)
]);

export const bubbleStrategy=[
  {
    id:'bubble-complete',focus:'K5o',title:'泡沫期在 SB 拿 K5o，原本加注的牌都跑去哪了？',
    tags:['ICM','泡沫','對稱碼量','30bb','SB','BB','Limp'],
    pressurePreset:{track:'equal',remaining:152,hero:6,villain:7},
    approachStudy:'approach/equal/SB/152/K5o/call/250',
    replayFrom:sb.at(-1),nodeIds:[...sb,'f7979-SB','c30-BB-limp','i15-BB-limp','c30-BB-SB','i15-BB-SB','bi15-C-R3','bi15-R3.5-R8',
      'i25-BB-limp','bi25-C-R3','bi25-C-R3-R8.5','bi25-C-R3-R8.5-R30','bi15-C-R3-R9'],
    intro:'千人賽八家各有 30bb，棄牌到 SB。剩 152 人，SB 和 BB 只要打光，輸家就出局。這時拿到平常會加到 3.5bb 的 K5o，還值得入池嗎？',
    question:'從 Chip EV 換成剩 152 人的 ICM 解，SB 加到 3.5bb 的比例從 29.7% 降到 6.2%。這時候 SB 整體的棄牌率是多少？',
    feedback:'加到 3.5bb 的頻率較低，前後相差約 23.5%，棄牌率也從 17.4% 降到 10.3%。原本會加注或棄牌的牌，有一部分都改成 limp 了。',
    sections:[
      {title:'從已經放進去的半個盲開始算',paragraphs:[
        'SB 已付半個盲，補 0.5bb 就能把選擇權交給 BB，加到 3.5bb 卻要再放 3bb。假設 BB 接著加注，SB 決定棄牌，兩條線損失的籌碼就差了 2.5bb。',
        'limp 比較便宜，可是有多少機會直接看到翻牌？BB 面對 limp，Chip EV 有 58.3% 過牌，剩 152 人有 63.3% 過牌。泡沫期 SB 反而更常只花半個盲就能看翻牌。兩套解裡 BB 能用的加注尺寸也有差，這 5% 的差距不能全歸因於 ICM。',
        '不過 BB 有三分之一以上會加注。如果把所有強牌先加到 3.5bb，limp 就只留下碰到反擊很難繼續的那批牌。要理解 K5o 為什麼也能補，等一下得把整個 limp 範圍攤開來看。'
      ],chart:mix('八家對稱碼量，SB 全範圍先 limp',sb,complete)},
      {title:'K5o 從加注改成 limp，EV 差多少？',paragraphs:[
        'Chip EV 的 K5o 約 73.6% 加到 3.5bb，limp 跟加注的 EV 顯示出來都是 0.252bb。剩 152 人，K5o 卻有 97.5% limp。這時原解的 limp EV 是 0.08049，加注是 0.08032，差距才 0.00017 個獎金解 EV 單位。',
        '兩套解的單位不同，行動 EV 要在同一個決策點內比較。剩 180 和 160 人時，SB 都能加到 4.5bb，K5o 分別有 63.7% 跟 96.4% limp。要把這套策略帶上牌桌，除了知道 K5o 怎麼打，還得挑出哪些強牌也要先 limp，才能在 BB 加注時繼續。'
      ],chart:mix('只留下 K5o，再看 limp 比例',sb,complete,'K5o')},
      {title:'大盲見到 limp，還能遇到幾組大對子？',paragraphs:[
        '先看 Chip EV。AA、KK、QQ 共十八組，這裡全部先加注。換成剩 152 人，SB 的 AA 有約 95% limp，六組乘上這個比例，就有約 5.72 組會走到 BB 可以選擇過牌的那一步。',
        '加上 KK 跟 QQ，十八組裡有將近十五組先 limp。AKo 也有將近八組。只看 AKo 的 limp 比例，它低於 AA。把原本的十二組算回來，會發現 BB 反而更常在 limp 範圍看到 AKo。這裡還沒扣掉 BB 自己手上的兩張牌。',
        '接著發生什麼事？BB 加到 3bb，SB 先補的 AA、KK 都再加到 9bb，QQ 留在平跟。K5o 也有 37.6% 加到 9bb，其餘幾乎都跟。光看到對方 limp 又加注，先想到的是 AA，很容易漏掉這些能擋住 KK、又沒那麼想平跟的牌。',
      ],chart:{label:'剩 152 人，SB 拿強牌先 limp 的組數',unit:' 組',colors:'call',
        rows:['AA','KK','QQ','AKo'].map(h=>[h,handCombos(sb.at(-1),h,'C')]),
        insight:'只看 K5o，容易以為 limp 的牌很怕加注。把大對子的組數加回去，大盲想加注偷池，還得過這一關。'}},
      {title:'那大盲拿什麼牌加注？',paragraphs:[
        '拿 44 試一次。Chip EV 面對 limp 直接推，剩 152 人卻有近六成過牌，其他大多加到 3bb。BB 已經下了 1bb 的盲注，過牌就能免費看翻牌。在對方還留了這麼多大對子的情況下，直接推 30bb 要冒的風險也跟著變了。',
        'A5s 卻從全部過牌改成幾乎全加到 3bb。拿著一張 A，對方能拿到的 AA 剩一半，AKo 也少四分之一。被跟還有位置和同花機會。要注意，這桌有了新的小尺寸，原本的 limp 組成也改變了，單靠阻擋還不能解釋全部差異。',
        '同樣讓 SB 拿 K5o，這次從開到 3.5bb 的少數幾次往下看。BB 加到 8bb，SB 幾乎全部棄牌。剛才先 limp，遇到加注只要再補 2bb 就能跟，現在跟注要補 4.5bb，對手也從攻擊 limp 換成 3bet。實戰要簡化，先把這兩條線分清楚，比背 K5o 補完盲多常再加注有用。',
      ],chart:{label:'SB limp，BB 用任一尺寸加注的比例',unit:'%',colors:'raise',
        rows:['44','A5s'].flatMap(h=>[['籌碼','c30-BB-limp'],['泡沫','i15-BB-limp']].map(([label,id])=>[h+' '+label,pct(id,a=>a.code!=='X',h)])),
        insight:'兩手的調整方向剛好相反。大盲整體多過牌，A5s 卻幾乎都加注。看完總頻率，再查一次哪些牌能用小尺寸進攻。'}},
      {title:'limp 後碰到 3bb，K5o 還有多少會再加注？',paragraphs:[
        '把時間往前拉到剩 250 人。這時 SB 拿 K5o 只有 25.5% limp，跟開頭那套 Chip EV 解很接近。這兩桌能加注的尺寸差了半個盲，稍後再把尺寸調成一樣來看。挑出 limp 後剛好遇到 BB 加到 3bb 的牌，裡面竟然有超過九成會再加注。',
        '先算平跟的價格。底池有 5bb，小盲再跟 2bb，兩人各剩 27bb。K5o 翻牌中 K，碰到 KQ、KJ，可能拿著踢腳較小的頂對再跟注一兩次。',
        '剩 250 人，加到 8.5bb，BB 前面加進來的 K7o、A2o 都蓋。這兩手翻前都領先 K5o。碰到 KJo 則完全相反，約 68.5% 直接推，其餘都跟。BB 推回來，小盲拿 K5o 就棄牌。比起只跟到 3bb，剛才加注多放的 5.5bb 也拿不回來了。',
        '剩 152 人，同樣要補 2bb，大約六成跟、四成加到 9bb。這時加注只比跟注少 0.00010 個獎金解 EV 單位。這次加到 9bb，連 BB 的 KJo 都幾乎全部棄牌。兩次再加注相差半個盲，混合頻率也可能受收斂誤差影響。'
      ],chart:chart('BB 加到 3bb 後，K5o 再加注但不全下的比例',
        ()=>limpRaises.map(([label,,,reply,code])=>[label,rate(reply,code,'K5o')]),
        '這張圖的分母很小。先排除 K5o 一開始就加注的牌，再排除 limp 後 BB 沒加到 3bb 的牌。','raise')},
      {title:'每拿到一百次 K5o，有幾次會先補盲再遇到加注？',paragraphs:[
        '假設前面六家都蓋，SB 拿到 K5o 一百次。剩 250 人時，約 25.5 次會先 limp。扣掉手上的 K 和 5，按 BB 各手牌的組數和加注率估算，約 41% 會加到 3bb。兩個數字相乘，只有約 10.46 次輪得到 SB 再決定。',
        '其中 95.1% 加到 8.5bb，換算約 9.95 次。剩 152 人，雖然 BB 加到 3bb 的機率降到約 36.5%，SB 卻有 97.5 次會先 limp，約 35.55 次能走到這一步。就算只挑 37.6% 再加注，也有 13.37 次。',
        '這裡扣掉了自己的底牌，沒有再推估前面六家蓋牌時棄掉哪些牌。實戰檢討若只看 limp 後反擊的比例，很容易漏看自己第一步就把 K5o 加出去了。'
      ],chart:chart('每 100 次輪到 SB 拿 K5o，這條線出現幾次？',()=>limpRaises.flatMap(([label,open,blind,reply,code])=>{
        const faced=rate(open,'C','K5o')*opponentGroup(blind,'K5o','R3').share;
        return [[label+' 遇 3bb',+faced.toFixed(2)],[label+' 再加注',+(faced*rate(reply,code,'K5o')/100).toFixed(2)]];
      }),'先 limp 的牌變多，足以抵銷後面兩次加注率的下降。從一開始的 K5o 算，limp-raise 反而多了約 3.4 次。',[null,'raise',null,'raise'],' 次')},
      {title:'兩桌都能開到 3bb，還看得出 limp 變多嗎？',paragraphs:[
        '把下方比較工具的基準切到 Chip EV。八家一樣是 30bb，工具用的解允許 SB 開到 3bb。K5o 有 57.8% limp，另外兩成加到 3bb、兩成直接推。limp、加注、全下三個選項的 EV 最大只差 0.00106bb，這個比例很容易受收斂誤差影響。',
        '先配成兩組。能開到 3bb 的兩桌，從 Chip EV 走到剩 250 人，小盲拿 K5o 反而更少補盲，兩者的頻率相差 32.3%。換成開頭能加到 3.5bb 的兩桌，從 Chip EV 走到剩 152 人，小盲才更常補盲，頻率相差 71.5%。',
        '剩 250 人，K5o 少 limp，大部分改成開到 3bb。整個 SB 範圍的 limp 率卻從 54.9% 略增到 56.4%。實戰在調整整段弱 K 時，先分清楚是哪個尺寸、離泡沫還有多遠，再看這手牌是不是剛好卡在兩個選項都能打的位置。'
      ],chart:chart('固定開池尺寸，K5o 有多少先 limp？',()=>[
        ['3bb · 籌碼','f7979-SB'],['3bb · 250 人',sb[1]],['3.5bb · 籌碼',sb[0]],['3.5bb · 152 人',sb[4]]
      ].map(([label,id])=>[label,rate(id,'C','K5o')]),
        '同樣是 K5o，剩四分之一選手時和泡沫前夕的調整方向相反。兩組只對齊了第一個尺寸，後續的加注選項也會影響結果。','call')},
    ],
    rule:'SB 少加注時，先看棄牌率和 limp 率各怎麼變，再查 limp 範圍裡留了哪些強牌。',
    transfer:'SB 少加注，會是因為 BB 更常 3bet jam 嗎？該比較哪兩個數字？',
    resolution:'固定 SB 加到 3.5bb。BB 直接推的比例從 Chip EV 約 6.4% 降到剩 152 人約 0.8%，方向正好相反。還得比較 BB 平跟、非全下 3bet，以及 SB 一開始就 limp 的價值。'
  },
  {
    id:'bubble-cutoff',focus:'55',title:'CO 有 24bb，後面三家都更深。44 先蓋，55 還能開嗎？',
    tags:['ICM','非對稱','泡沫','24bb','CO','BTN','SB','BB'],
    pressurePreset:{track:'near',remaining:152,hero:4,villain:7},
    approachStudy:'approach/near/CO/152/55/raise/250',
    replayFrom:co.at(-1),nodeIds:[...co,'s17657-BB-CO','t11617-BB-CO','ai30-BTN','ai30-SB',...facingSeven.flatMap(row=>row.slice(1)),
      'fu-10246-CO-BB-R6','fu-11617-CO-BB-R6'],
    intro:'千人賽，從 UTG 開始是 22、26、28、38、24、32、36、34bb。棄牌到 CO，只剩三家要過。位置已經很後面，為什麼還得特別留意這三家的籌碼？',
    question:'剩 152 人，CO 拿 44 跟 55，開到 2bb 的比例會差到多少？',
    feedback:'只算籌碼，這兩手每次都開池。剩 152 人，44 全部棄牌，55 卻還有 92% 開到 2bb。只差一個點數，頻率就跳了一大格。',
    sections:[
      {title:'先把已經棄牌的人劃掉',paragraphs:[
        '全桌只有 UTG 22bb 比 CO 短，這手他已經棄牌。剩下 BTN、SB、BB，CO 跟任何一家打光，輸了都會出局。反過來，CO 贏了，三家裡最短的 BTN 也還有 8bb。',
        'CO 對 BB 的風險溢價從剩 180 人約 12.75 升到剩 152 人約 14.93%。BB 對 CO 卻從 7.69 降到 4.19。CO 開池後，三家都能反擊。假設棄牌到 BB，他可以跟注結束翻前行動，也可以加注把決定權交回 CO。',
        '固定八家籌碼，Chip EV Single Size 解裡 CO 約 35.2% 開池。剩 152 人只有 19.9%。兩組都是開到 2bb，但後面三家能用的加注尺寸有差。換到另一張桌子，不能只看 CO 也有 24bb 就照樣少開 15%。'
      ],chart:mix('固定 CO 24bb，整個範圍開到 2bb',co,raise)},
      {title:'55 到底比 44 多贏在哪裡？',paragraphs:[
        '如果只看翻牌能不能中暗三條，44 跟 55 都剩兩張可以中。差別在於，碰到對方的 44，55 是更大的口袋對。換成 A4s，兩手翻前都領先，但拿 44 會讓對方的 A4s 少兩組。遇上 54s 這類牌，兩手又各擋了不同的組合。',
        '千人賽剩 250 人，44 還有 77.3% 開池。剩 180 人降到 50.4%，剩 160 人只開 8.6%，55 在這三個階段卻都 100% 開池。阻擋牌究竟有沒有幫助，要看後面三家會拿哪些牌反擊。先看能直接比較的 EV。剩 152 人，44 開池比棄牌低 0.01324 個獎金解 EV 單位，55 則只多 0.00003。44 開了有明顯損失，55 開池和棄牌幾乎打平。',
        '那麼，CO 拿 55，真有機會遇到 44 嗎？BTN 的 44 有 98.3% 棄牌，幾乎不用把他算進來。等到 BTN 棄牌，SB 拿 44 卻有 20.4% 推，其餘都跟。棄牌到 BB，也會看到跟和推。相差一級的對子能不能帶來價值，還要看誰願意帶著小的那一對入池。',
        'A9o 開到 2bb 的比例是 63.1%，跟蓋牌的 EV 差也接近零。想簡化開池範圍，優先拿掉像 44 這種開了明顯損失 EV 的牌，別只照頻率高低決定。'
      ],chart:mix('55 開到 2bb，分母只算這六組牌',co,raise,'55')},
      {title:'輪到 BB，整體很少推，44 卻比 66 常推？',paragraphs:[
        '假設 CO 開到 2bb，BTN 和 SB 都棄牌。剩 152 人，BB 直接推到 24bb 只占整個範圍約 0.57%。用 1,326 種起手組合粗估，總共才七、八組。光是 44 跟 55，兩手就合計約 2.48 組。',
        '回頭看 CO 的開池表。CO 拿 44 全部棄牌，55 卻還有約五組半開池。BB 若拿 66，只跟就可以留下不少比自己小的對子，碰到 932 這類翻牌還能領先 55。換成 44，這些 55 已經全都領先自己。BB 拿 66 平跟的 EV 比全下高 0.01541，44 卻是推多 0.00910。',
        '如果 BB 拿的是 55，CO 也沒多少機會拿到 55 了。兩張 5 都在你手上，對方的 55 只剩一組。換成 66，CO 的六組 55 全部可以出現。兩手都比 44 大，把比自己小的對子留在底池裡的好處，到了 66 才明顯看得出來。',
        '同樣約有一組多拿去推的 TT，全下和平跟卻只差 0.00014。在極少推的範圍裡，先用組數看有哪些牌，再用 EV 差判斷哪些手最需要保留這個選項。混合比例與微小價差有時會受求解精度影響。',
        '從 Chip EV 到剩 152 人，BB 直接推從約 9.5% 減到 0.6%，非全下 3bet 卻從約 6.6% 增至 10.6%，尺寸也從 7bb 換成 6bb。BB 雖然能淘汰 CO，面對的卻已經是 CO 收緊後的開池範圍。'
      ],chart:{label:'CO 開 2bb，BB 直接推到 24bb 的組數',unit:' 組',colors:'jam',
        rows:['44','55','66','TT'].map(h=>[h,handCombos('t11617-BB-CO',h,'R24')]),
        insight:'BB 拿 44 有約五分之一推，66 卻全部只跟。低頻的全下也會挑牌，先從對手還留著哪些小對子開始找理由。'}},
      {title:'55 都會先開，遇到同一個 3bet 呢？',paragraphs:[
        '挑剩 250 人和 160 人比較。兩次 CO 的 55、66 都會開到 2bb，BTN 和 SB 棄牌，BB 也都能加到 7bb。底池 10.5bb，跟注要補 5bb，跟完剩 17bb。全下要再押 22bb，換取 BB 現在就蓋牌的機會。',
        '剩 250 人，55 幾乎都推回去，66 卻有九成多只跟。拿 55，全下的 EV 比跟注高 0.01904 個獎金解 EV 單位。換成 66，跟注的 EV 比全下高 0.00462。把牌換強一級，放棄平跟的代價反而更大。',
        '為什麼？BB 會拿 A6o 加到 7bb。遇到這手，55 要躲兩張高牌，66 只要留意 A，而且已經擋掉一半的 A6o。拿 55 讓 A6o 現在就棄牌會很舒服。至於它遇到全下究竟棄牌幾成，光靠這張 3bet 表還不能確定。'
      ],chart:chart('BB 加到 7bb，CO 直接推回 24bb 的比例',()=>facingSeven.flatMap(([label,,reply])=>
        ['55','66'].map(h=>[label+' · '+h,rate(reply,'R24',h)])),
        '拿 55 從幾乎全部直接推變成幾乎不推。拿 66 看起來兩次都只推約 7%，但剩 160 人已有約 58% 棄牌。','jam')},
      {title:'剩 160 人，會是 BB 加注的牌變強了嗎？',paragraphs:[
        '把 CO 的兩張 5 拿掉，按 BB 每一手加到 7bb 的組數加權。假設兩家直接把五張公共牌發完，55 能分到底池的比例反而提高了。',
        'BB 的 TT 到 AA 原本三十組全都會加到 7bb，剩 160 人降到約 25.7 組。像 A4o 這種只有一張高過 5 的牌，卻從零組增加到約 8.7 組。55 對整段 3bet 範圍約有 54.4% 勝率，卻有 85.6% 選擇棄牌。',
        '跟注只保證看到翻牌，後面還有 17bb 能下注。全下又會把對手篩過一次。前面算的勝率，兩條線都不能直接套。這段時間，CO 對 BB 打光的風險溢價從 8.07 升到 14.91%，BB 對 CO 卻從 6.55 降到 5.57。',
        '再換一組價格驗證。剩 180 人和 152 人，BB 都加到 6bb。CO 拿 55 從約 59.6% 推，變成約 91.6% 棄牌。實戰決定拿 55 開池之前，可以先想好哪幾家加注時還值得打光。'
      ],chart:chart('CO 拿 55 對 BB 加到 7bb 的整段範圍，估計攤牌勝率',
        ()=>facingSeven.map(([label,blind])=>[label,against(blind,'55','R7')]),
        '55 能打贏更多拿來加注的牌，卻更少推回去。要評估全下，還得分開看 BB 棄牌的機率、跟注全下後的勝率和 CO 出局的代價。')},
    ],
    rule:'先數後面有多少家能淘汰 CO，再比較相鄰手牌的行動 EV。越接近開池範圍的下緣，越要留意像 55 這樣幾乎每次開池、其實跟棄牌差不多的牌。',
    transfer:'這桌 BB 對 CO 比較沒有出局壓力，會不會就更常直接推？',
    resolution:'BB 的直接推從 Chip EV 9.5% 降到剩 152 人的 0.6%，非全下 3bet 則從 6.6% 增到 10.6%。CO 已經先把開池範圍縮小，BB 看到的對手變了，非全下尺寸也從 7bb 換成 6bb。'
  },
  {
    id:'bubble-steal',focus:'76s',title:'BTN 有 20bb，76s 直接推，A9o 卻想開池？',
    tags:['ICM','非對稱','泡沫','BTN','SB','BB','20bb','Open jam'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:7},
    approachStudy:'approach/far/BTN/152/76s/jam/250',
    replayFrom:btn.at(-1),nodeIds:[...btn,...defendJam,'t11601-BB-BTN'],
    intro:'千人賽剩 152 人。BTN 有 20bb，後面只剩 10bb 的 SB 和 15bb 的 BB。推到 15bb 就能讓兩盲面對全下，自己輸了至少還有 5bb。',
    question:'兩盲都怕出局，哪些牌最值得拿來推？',
    feedback:'A9o 擋掉一部分會跟注全下的強 A，直接推也確實能獲利。可是這裡 A9o 幾乎都開池，反而是 76s 全部推。要解釋這個差別，先把兩手牌各自開池的價值算進來。',
    sections:[
      {title:'開池能留下什麼牌？',paragraphs:[
        '先固定在這一桌。以下用獎金解的 EV 比較兩個選項，棄牌記為零。每手牌只要看自己的兩條長條，哪一條比較長？',
        '看 BB 的 KJo 就很清楚。BTN 推，SB 棄牌，KJo 會跟著棄牌。換成開到 2bb，SB 一樣棄牌，KJo 幾乎每次都跟。',
        '76s 這手牌能讓 KJo 棄牌，少了兩張高牌在翻牌中一對的機會。A9o 翻前已經領先 KJo，開池反而能讓落後的牌跟注入池。這是一手可以幫我們理解差異的牌，整體 EV 還得計入其他回應。',
        '換成 BB 拿 98s。對上 2bb 仍然跟，對上全下就棄牌。想像翻牌是 9、6、2。拿 76s 對著一對 9，還要想辦法反超。拿 A9o，兩家一起中 9，反而有機會靠 A 踢腳多贏幾個盲。開池讓對手看翻牌，有時會被反超，有時也會讓他中一手願意跟注的次佳牌。',
      ],chart:{label:'BTN 剩 20bb，兩盲最多只能跟到 15bb · 獎金解 EV',unit:'',rows:openValues(btn.at(-1),['A9o','76s'])}},
      {title:'越靠近泡沫，BTN 會越常推嗎？',paragraphs:[
        '把兩手牌放回整個範圍。八個位置的籌碼都固定，只換比賽剩下的人數。Chip EV 是先不考慮獎金的對照組。',
        '剩 180 人多了一個很特別的尺寸。BTN 約 9.4% 加到 14.9bb，約 13.5% 推到 15bb。前者讓 BB 只跟還能留 0.1bb，後者讓 BB 跟注全下後輸掉直接出局。圖上只算後者。即使把兩個尺寸合計成約 22.9%，從剩 180 人到 160 人，再到 152 人，BTN 還是越推越多。'
      ],chart:mix('BTN 全範圍直接推到 15bb',btn,jam)},
      {title:'換到大盲，壓力變大就會越來越少跟注嗎？',paragraphs:[
        '只看 BTN 推到 15bb、SB 棄牌的這一條線。剩 160 人時，BB 對 BTN 的風險溢價約 16.38%。剩 152 人，又升到約 17.55%。',
        '找 BB 哪一手從棄牌變跟。剩 160 人，KQo 全部棄牌。剩 152 人，KQo 卻有約 68% 跟，十二組裡多了約八組跟注全下。跟注的 EV 比棄牌低約 0.001，接近打平，微小落差可能來自收斂誤差。',
        '為什麼挑 KQo？假設 BTN 多推一些 K5o，BB 拿 KQo 遇到 K high 翻牌，兩邊都中 K 時，BB 靠 Q 踢腳領先。若 BTN 多推的是 AQo，BB 中 Q 卻可能被更好的踢腳壓住。這兩批牌即使一樣多，對 KQo 的幫助也會剛好相反。',
        '剩 152 人，BB 對 BTN 直接推到 15bb 跟注約 11%，這是 SB 已經棄牌後的比例。不能把剩下的 89% 當成 BTN 偷盲成功率。除了 SB 也可能跟，BTN 手上的兩張牌還會改變兩盲能拿到哪些組合。'
      ],chart:mix('輪到 BB 跟注全下的比例',defendJam,complete)},
      {title:'先找一手從開池改成推的牌',paragraphs:[
        '剩 160 人，BTN 拿 K5o 幾乎都開到 2bb。剩 152 人，這手牌出現在全下範圍的機會有多高？',
        '約 67% 直接推。假設大盲拿 KQo，已經占掉一張 K，BTN 的 K5o 從十二組剩九組，按推牌比例估算，還有約六組能遇到。這只能解釋其中一小部分，其他新增的全下牌也要算。',
        '還有一個變化比多了幾組弱 K 更值得看。剩 160 人，BTN 拿 AQo 有 52.5% 直接推，剩 152 人全部開池。BB 拿著 KQo，少碰到的正是一起中 Q 還會輸的對局。這也提供一個檢查方法。KJs 遇到同一波調整，從全部棄牌變成每次都跟注，換 KJo 卻兩次都棄牌。多了些弱 K，還不足以讓所有大 K 都過線。',
        'K5o 開池和全下的 EV 各是 0.06280 和 0.06278。這手牌適合觀察對手會多遇到什麼。實戰想先修正選錯尺寸的損失，回頭看 76s，兩種打法的差距大得多。'
      ],chart:mix('只看 BTN 拿 K5o 直接推的比例',btn,jam,'K5o')},
      {title:'KQo 對整段全下範圍，多了多少勝率？',paragraphs:[
        '回到剩 250 人。BTN 此時拿 76s 幾乎都棄牌，A9o 全部直接推。剩 180 人，76s 約 46% 開到 2bb，其餘棄牌。剩 160 人，76s 突然有 94.7% 推，但只比開池多 0.00017。一直到剩 152 人，推才比開池多出 0.02283 個獎金解 EV 單位。',
        '把位置換到 BB，手上固定拿 KQo。先扣掉一張 K 和一張 Q，再把 BTN 每手牌剩下的組數乘上推到 15bb 的比例。每一組對 KQo 的單挑攤牌勝率不同，把它們加權平均，才能看出整批牌換掉的影響。',
        'BB 再跟 14bb，底池就有 31.5bb。只算籌碼，勝率超過約 44.4% 就能跟注全下。剩 160 人，估計約 56.5% 仍然全部棄牌。跟注全下後輸掉會出局，連原本還有機會等到 SB 先出局的 14bb 也一起失去了。'
      ],chart:chart('BB 拿 KQo 對 BTN 推到 15bb，估計攤牌勝率',()=>
        btn.slice(1).map((id,i)=>[fields[i]+' 人',against(id,'KQo','R15')]),
        '剩 180 人只取實際推到 15bb 的牌。這是兩家直接攤牌的估計，沒有再推估 SB 棄牌的底牌，也還沒把輸贏換算成獎金。')},
      {title:'把弱 K 拿掉，還會有這麼大的差別嗎？',paragraphs:[
        '先數 K2o 到 K9o。扣掉 KQo，剩 160 人有約 3.14 組會推，剩 152 人多到約 26.01 組。這一批牌看起來很像是 KQo 開始跟注全下的關鍵。',
        '把這八手從兩次全下範圍裡都拿掉，其他牌的組數固定，再重算一次勝率。剩 152 人，KQo 從 60.11% 降到 59.23%。少了將近二十六組，影響卻不到 1%。',
        '回頭看同一張表，剩 160 人還有約 4.73 組 AQo 會推，剩 152 人已經全不推。Q6o 卻多推約 7.54 組，兩邊一起中 Q，KQo 反而靠踢腳贏。J8o 跟 98o 也合計多了將近十五組。找一手牌可以想像對局，還要把所有組合放回去，才知道它能解釋多少。'
      ],chart:chart('固定其他牌，估計 KQo 的攤牌勝率',()=>btn.slice(-2).flatMap((id,i)=>{
        const label=fields[i+2]+' 人';
        const group=opponentGroup(id,'KQo','R15');
        return [[label+' 全部',percent(group.eq)],[label+' 去掉弱 K',equityWithout(group,weakKings)]];
      }),'兩次都去掉弱 K，勝率仍差約 2.9%。這個試算只看範圍組成，沒有讓兩家重新調整策略。')},
    ],
    rule:'判斷能不能推，先跟蓋牌比。判斷該不該推，再跟開池比。換到 BB，則要查 BTN 在這個階段會用哪些牌推。',
    transfer:'BB 面對 BTN 推會跟注 11%，可以說 BTN 這手直接偷到盲注的機會有 89% 嗎？',
    resolution:'還要先過 SB。這個 11% 是 SB 已經棄牌後 BB 的條件頻率。指定 BTN 拿 76s 或 A9o，兩盲能拿到的手牌組合也會跟著變。'
  },
  {
    id:'bubble-defend',focus:'44',title:'BB 對 UTG 蓋了八成，怎麼 3bet jam 還有 8%？',
    tags:['ICM','泡沫','非對稱','UTG','BB','15bb','3bet jam'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:0},
    approachStudy:'approach/far/BB-UTG/152/44/jam/250',
    replayFrom:bb.at(-1),nodeIds:[...bb,'s17636-UTG','t11601-UTG','t11601-BB-BTN','t11601-BTN','t11601-BTN-BB3-jam',
      't9572-BB-BTN','i25a-BB-UTG+1','t10246-BB-UTG+1','i25a-UTG+1','t10246-UTG+1',
      't9572-UTG',...utgPrices.flatMap(({small,shove})=>[small,shove])],
    intro:'從 UTG 到 BB 是 45、50、35、25、40、20、10、15bb。UTG 有 45bb，開到 2bb，中間都蓋。BB 再補 1bb 就能看翻牌，接近泡沫時，先減少的會是平跟還是直接推？',
    question:'從 Chip EV Single Size 解換成剩 152 人，BB 蓋牌從 24.1% 增加到 80.9%。直接推的比例掉了多少？',
    feedback:'原本平跟有 67.6%，剩 152 人只剩 9.8%。直接推卻從 8.2% 到 8.3%。如果只看 3bet jam 這一格，還會覺得策略沒什麼變。',
    sections:[
      {title:'補 1bb 就能看，為什麼不留下來？',paragraphs:[
        '底池已有 4.5bb，補 1bb 就有 5.5bb。假如翻前跟完就直接攤牌，Chip EV 打平只要 18.2% 勝率。可是 BB 跟完還剩 13bb，補這 1bb 只能保證看到翻牌。',
        '假設 BB 拿 K5o，翻牌 K high，中了頂對，UTG 卻在翻牌和轉牌連打兩槍。要繼續就得再跟注，棄牌又會放棄原本可能贏下的底池。只算 Chip EV，K5o 每次都跟。剩 152 人時，翻前就全部棄牌。',
        'UTG 開到 2bb 的比例反而從 16.4% 增到 25.3%，可見 BB 多蓋的原因不能歸給 UTG 開得更緊。SB 只剩 10bb，這手已經棄牌，BB 打光輸了會比他先出局。UTG 輸給 BB 卻還有 30bb。後面幾條街把底池造大，兩家要承擔的代價差很多。',
        '連常拿來防守的 offsuit broadway 也值得重排。對 UTG，BB 拿 KJo 還能跟，QJo 跟注或棄牌已經打平。遇到同樣開 2bb 的 BTN，這兩手全部跟注。拿 QJo 中了 J，UTG 開進來的 AJo、KJo 會讓你很難打，BTN 卻把九成以上的 KJo 放到直接推那邊去了。',
      ],chart:mix('BB 面對 UTG 2bb，整體直接推',bb,jam)},
      {title:'越接近泡沫，大盲就越該少跟嗎？',paragraphs:[
        '從 UTG 到 BTN 各開 2bb，其餘人棄牌到大盲。三種碼量各看六個位置，共 18 組。固定八家籌碼，比較剩 250、180、160、152 人時，大盲有多少牌選擇平跟。圖裡先挑四組來看。',
        '從剩 180 人往後看。八家各 30bb 和 BB 有 34bb 的兩張桌子上，12 組都出現相同的變化。越接近泡沫，BB 越常平跟、越少蓋。最有意思的是 BB 34bb 對 UTG 22bb。UTG 開池從 14.5% 縮到 9.5%，BB 平跟卻從 43.8% 增到 58.0%。即使後面打光，BB 輸了也還有 12bb。',
        '換回 BB 15bb、SB 10bb 這桌，先從剩 250 人看到 180 人。面對六個位置都少跟、多蓋。但再往後看，只有對 UTG、UTG+1、LJ、HJ 四家一路維持這個方向。對 UTG 45bb，平跟從 18.8% 降到 9.8%。但同樣能淘汰 BB 的 BTN 開到 2bb，BB 平跟卻從 31.9% 升到 44.6%。對 CO 則先從 24.0% 降到 23.1%，再回升到 30.3%。',
        '實戰先算打光輸了剩多少，再看對方把哪些牌留在開池範圍。剩 152 人，這桌 BTN 除了有 36.1% 直接推，還有 40.3% 開池。遇到這個 2bb，不能照搬對 UTG 的防守範圍。風險溢價（RP）衡量的是打光的代價，不能直接拿來當補 1bb 的勝率門檻。'
      ],chart:{label:'BB 面對 2bb 開池，剩餘人數怎麼影響平跟率？',unit:'%',rows:[
        ...flatRows('equal',30,'UTG'),...flatRows('near',34,'UTG'),...flatRows('far',15,'UTG'),...flatRows('far',15,'BTN')
      ]}},
      {title:'如果 3bet jam 的總量沒變，44 還能照推嗎？',paragraphs:[
        'Chip EV 的 44 有 75.7% 推，剩 250 人還有 78.3%。剩 180 人時幾乎每次都推，剩 160 人還推 66.8%，但全下和平跟的 EV 是 0.05975 和 0.05955，只差 0.00020。剩 152 人再比較這兩個行動，平跟有 0.02725，推只有 0.01396，44 改成純跟。',
        '那還有哪些牌會推？TT 在剩 160 和 152 人時都直接推。AA 在剩 152 人時反而全部加到 5bb。AA 擋住很多能跟注全下的 Ax，加到 5bb 能不能留住更多牌？等一下把 UTG 面對兩個尺寸的回應攤開來看。',
        '從 TT 往下排，這桌對 UTG 的 88 直接推，比平跟多約 0.044 個 GTOW EV 單位。退到 77 就全部跟注。對 BTN 則連 88 也全部跟注，平跟的 EV 比全下高約 0.038。若推回去，BTN 手裡能跟的有 77、99，會放棄的有 K8o、A9o。拿 88 有時很想把兩張高牌趕走，碰上 K8o 卻很樂意讓他留下來。翻牌出 8，對手中了一對，自己就有三條。',
        '如果只看 BB 有繼續的牌，Chip EV 裡直接推約占 8.2 ÷ 75.9，只有一成多。剩 152 人變成 8.3 ÷ 19.1，超過四成。原本看起來差不多的 8%，放到防守範圍裡，占比差了好幾倍。'
      ],chart:mix('固定 BB 拿 44，直接推到 15bb',bb,jam,'44')},
      {title:'平跟多了，蓋牌竟然也多了？',paragraphs:[
        '再看一手 34bb 的 BB。這次 UTG+1 有 26bb，開到 2bb。剩 250 人到 180 人，BB 平跟率從 47.59% 升到 47.84%，棄牌率也從 45.76% 升到 46.28%。兩邊多出來的牌從哪裡來？',
        '看 JJ。原本幾乎全加到 7.5bb，後來面對更緊的開池範圍，加注尺寸也換到 8bb，JJ 反而有 95.2% 只跟。這六組 JJ 就多了約 5.7 組走平跟。',
        '換 A6o，平跟從 49.1% 降到 7.0%，蓋牌從約 3% 增到 53.6%。A6o 有十二組，單是這一手就少了約 5.1 組平跟，幾乎抵銷 JJ 的增幅。兩次拿 A6o，棄牌、平跟和非全下 3bet 的 EV 都相差不到 0.001，細部比例可能受收斂誤差影響。',
        'UTG+1 的開池從 19.4% 縮到 16.6%。大盲拿 JJ，還能讓較小的對子和沒中翻牌的兩張高牌繼續跟注。換成 A6o，打到 A 高牌面卻得擔心更好的踢腳。下次看到平跟率差不多，先各挑一手強牌和邊緣牌來看。'
      ],chart:chart('BB 對 UTG+1 開池，兩手牌的平跟率',()=>['JJ','A6o'].flatMap(h=>
        ['i25a-BB-UTG+1','t10246-BB-UTG+1'].map((id,i)=>[h+' · '+fields[i]+' 人',rate(id,'C',h)])),
        '平跟率只差 0.25%，裡面卻多了大對子、少了弱 A。總防守頻率要看跟注加上所有加注，這次其實略降。','call')},
      {title:'15bb 的大盲拿 AA，加到 5bb 能向哪些牌拿價值？',paragraphs:[
        '固定 BB 拿 AA，先把兩張 A 從 UTG 的開池範圍扣掉。剩 152 人，假設 BB 直接推 15bb，讓 UTG 照原本的範圍跟注全下，約有 25.1% 會跟。改成加到 5bb，光是 UTG 主動推回來就有 28.9%，另外還有 22.9% 平跟。',
        '多出來的籌碼從哪裡來？UTG 拿 A5s 對 15bb 全部棄牌，面對 5bb 卻全部直接推。BB 有兩張 A，A5s 還有兩組。再看 T9s，四組都沒擋到，面對 5bb 也幾乎全部直接推。AA 直接推，對手拿這些牌最多只投入開池的 2bb。加到 5bb，卻有機會收進整份 15bb。',
        '往前回到剩 250 人。AA 加到 5bb，只遇到 33.4% 推回來，低於它直接推能拿到的 42.0% 跟注。這時候還要看平跟的 UTG 能在翻後付多少錢。AA 仍有約 55% 加到 5bb，其餘先跟，這兩個選項的 EV 只差 0.00025。'
      ],chart:chart('BB 拿 AA，UTG 願意在翻前放進 15bb 的比例',()=>utgPrices.flatMap(({label,small,shove})=>[
        [label+' · 推回',against(small,'AA','R15','share')],[label+' · 跟注全下',against(shove,'AA','C','share')]
      ]),'先固定大盲的底牌。紫色是 UTG 面對 5bb 主動推，綠色是面對 15bb 跟注全下。剩 152 人時，兩者的高低順序換了。',['jam','call','jam','call'])},
      {title:'TT 和 44 都能打掉七成的牌，為什麼只有 TT 推？',paragraphs:[
        '剩 152 人，假設 BB 拿 TT 推，UTG 的 QJs、KJs 都得棄牌。這兩手有兩張高牌，打掉它們可以直接收下底池，省去翻牌看到 J、Q、K 還得猜的麻煩。原解的 44 選擇平跟。假設它也推，UTG 仍照原來的範圍跟注全下，棄牌的比例甚至更高一點。',
        '差別出在對方跟注的那三成。把 TT 和 44 各自擋掉的牌扣掉，TT 對跟注全下的範圍有約 50% 攤牌勝率，44 只有 36%。44 遇到兩張高牌，勝負還接近五五波。碰上比它大的口袋對，就得靠剩下兩張 4 或少數特殊的公共牌反超。',
        '所以 44 雖然推比棄牌好，平跟的 EV 還比推高 0.01329。再看 TT，直接推比加到 5bb 多 0.03340。面對同一個開池範圍，先看能打掉哪些牌，再比較被跟之後的勝率，最後別忘了桌上還有其他選項。'
      ],chart:chart('BB 推到 15bb，先看 UTG 蓋牌，再看被跟注時的勝率',()=>{
        const {shove}=utgPrices[1];
        return [['F','share','對手棄牌'],['C','eq','被跟勝率']].flatMap(([code,field,label])=>
          ['TT','44'].map(h=>[h+' · '+label,against(shove,h,code,field)]));
      },'前兩條把所有開到 2bb 的牌當分母。後兩條只看願意再補 13bb 的牌。能打掉多少和被跟後能贏多少，要分開算。',['fold','fold','call','call'])},
    ],
    rule:'先看整個範圍怎麼分，接著只拿入池的牌當分母，最後挑一手邊緣牌比行動 EV。總量接近不代表用同一批牌。',
    transfer:'同一桌剩 152 人，換成 BTN 開到 2bb、SB 棄牌，BB 的棄牌率還有八成嗎？',
    resolution:'這次 BB 蓋約 40.9%，平跟約 44.6%。兩個開池方都能淘汰 BB，但 UTG 和 BTN 用來開池的範圍不同，BB 也得跟著調整。'
  }
];
