import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {handFrequency} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {pair} from '../../pressure-pair.js';

const before=['s17657-BTN-BB3','i25a-BTN-BB3','t10246-BTN-BB3'];
const shove=['ap-9765-BTN-BB-R2-R8-R16','ap-10246-BTN-BB-R2-R8-R16'];
const after=shove.map(id=>id+'-R32');
const chip='ap-8011-BTN-BB-R2-R8-R16-R32';
const equal='ap-9648-BTN-BB-R2-R7.5-R15-R30';
const points=['剩 25%','剩 18%'];
const ev=' GTOW EV';
const round=v=>+v.toFixed(2);
const percent=v=>round(100*v);
const compare=read=>points.map((name,i)=>[name,read(i)]);
const hands=(names,read)=>names.flatMap(h=>points.map((label,i)=>[h+' · '+label,read(i,h)]));
const small=hand=>before.map((id,i)=>{
  const n=nodes[id],index=n.actions.findIndex(a=>a.code==='R16');
  const rate=hand?handFrequency(hand,n.hands[hand])[index]:n.actions[index].freq;
  return [['Chip EV',...points][i],percent(rate)];
});
const push=(i,h)=>opposition(nodes[shove[i]],h).find(a=>a.jam);
const remaining=(i,h)=>round(nodes[after[i]].hands[h].reach);
const pressurePreset={track:'near',remaining:180,hero:5,villain:7};

export const approachFive=[
  {
    id:'approach-five-ace-ten',title:'ATo 面對全下，權益多了 4%，怎麼還是得棄牌？',
    approachStudy:'approach/near/BTN-BB5-jam/180/ATo/call/250',
    focus:'ATo',tags:['ICM','非對稱碼量','泡沫','BTN','BB','5bet','ATo','ATs'],pressurePreset,
    nodeIds:[after[1],after[0],chip,...before,...shove,equal,'i25-BTN-BB3','ap-9648-BTN-BB-R2-R7.5-R15'],
    intro:'你在 BTN 有 32bb，拿 ATo 開到 2bb。小盲棄牌，34bb 的大盲加到 8bb。你再加到 16bb，大盲全下。現在底池有 49.5bb，你還有 16bb。已經投入一半的籌碼，還能棄牌嗎？',
    question:'如果連三成勝率都有，跟完能爭 65.5bb，為什麼原解仍選擇棄牌？',
    feedback:'先把已經放進去的 16bb 留在桌上。真正要比較的是手上剩下的 16bb，和跟注後可能得到的兩個結果。先算牌力，再來看離錢圈多遠。',
    sections:[
      {title:'先退回一步，ATo 為什麼還有 16bb？',paragraphs:[
        '固定八個位置的籌碼，先只看 Chip EV。大盲加到 8bb，ATo 有將近 77% 直接推到 32bb。這時對手得擔心要不要跟。換到千人賽剩 250 人，ATo 直接推只剩約 7%，有四成左右改成加到 16bb。',
        '為什麼只加到 16bb？大盲用來 3bet 的牌，有些面對 16bb 就會棄。對手願意推回來的牌強得多，這時你還有機會棄牌，留下 16bb。',
        '打 Chip EV，BTN 拿 ATo 只有 0.03% 會加到 16bb。約 12 組乘上 0.03%，只剩 0.0036 組。下一步的範圍圖顯示 0 組，無法判斷這手會不會跟注全下。要比較這個決定，來看剩 250 人和剩 180 人。'
      ],chart:chart('BTN 拿 ATo 面對 8bb，選擇加到 16bb 的頻率',()=>small('ATo'),
        '剩 250 人，BTN 約有 5.09 組 ATo 加到 16bb。大盲推回來時，只有這 5.09 組需要決定跟注或棄牌。','raise')},
      {title:'光算籌碼，這次跟注要多少權益？',paragraphs:[
        '前面放進去的 16bb 已算在底池裡，現在跟注只要補剩下的 16bb。跟完總池 65.5bb。只算籌碼，16 除以 65.5 約等於 24.43%。如果實際能分到的底池比這多，這個價格就夠好。',
        '拿已知兩張牌，扣掉大盲不能有的組合。再把每一手對 ATo 的單挑結果，按他從 8bb 反推到 32bb 的組數加權。平分底池算一半，就得到下面兩個權益估計。',
        '兩次都超過 24.43%。這個試算回答的是，如果大盲照這兩套獎金解推，而你只計算籌碼，跟注能不能賺。真正把整桌換回 Chip EV，大盲自己也會改策略。'
      ],chart:chart('ATo 對 BB 反推範圍的估計攤牌權益',()=>compare(i=>percent(push(i,'ATo').eq)),
        '跟注價格沒變，剩 180 人時的權益卻多了 4.08%。先找出大盲哪些牌變多，哪些牌變少。',null,'%',2)},
      {title:'大盲拿 A5o 推，跟拿 AQo 推，差別在哪？',paragraphs:[
        '兩手都擋住一部分你拿 AK 的機會。可是對 ATo 而言，遇到 AQo，翻一張 A 通常還是輸。遇到 A5o，沒人成對往往已經是你贏。兩種對局裡，ATo 從被壓制的一方變成壓制對方的那一手。',
        '剩 180 人，大盲推的 AQo 少了約 2.48 組，A5o 多了約 2.09 組。連能壓住你一對 T 的 TT，也從約 2.99 組掉到 0.76 組。這幾個變化都對 ATo 有利。',
        '不過大盲也還會拿九組 AKo 和六組 KK 推。就算多抓到幾手 A5o，也不代表自己已經領先這整段範圍。'
      ],chart:chart('BTN 拿著 ATo，大盲還有幾組會推？',()=>hands(['AQo','A5o','TT'],(i,h)=>
        round(push(i,'ATo').kept.find(k=>k.name===h).w)),
        '手上有一張 T，對手可拿到的 TT 本來就最多三組。圖上先扣掉撞牌，再按每一步的頻率加權。','jam',' 組',2)},
      {title:'棄牌還有 16bb，輸掉卻是直接出局',paragraphs:[
        '大盲比你多 2bb。棄牌能保留 16bb，跟注贏了有 65.5bb。你輸，連打下一手的機會都沒有。越接近錢圈，留著這 16bb 的獎金價值就越值得考慮。',
        '風險溢價（RP）衡量同桌兩人冒險對抗時，和純算籌碼相比，需要多出多少勝率。這裡看的是 BTN 對 BB 的方向。固定籌碼，剩 250 人時的泡泡係數約 1.46，剩 180 人已經升到 1.69。輸掉籌碼的獎金代價相對更高。',
        '這是整桌起手時的風險指標。我們現在已經加到 16bb，蓋牌能留下的籌碼也改變了。把這項差額直接加在 24.43% 上，算不出這手的跟注門檻。'
      ],chart:chart('BTN 對 BB 的風險溢價，以 % 表示',()=>compare(i=>
        percent(pair(tables.find(t=>t.id===['t9765','t10246'][i]),5,7).rp)),
        '如果改成大盲在做決定，輸了還有 2bb，風險就得反過來查。',null,' 個百分點',2)},
      {title:'所以最後這 16bb 到底要不要補？',paragraphs:[
        '看這個決定自己的 EV。剩 250 人，跟注已經比蓋牌差一點。再往錢圈靠近，雖然對手多推了一些你能壓制的牌，跟注仍然落後蓋牌，而且在這一份解裡差距更明顯。',
        '剩 250 人時，ATo 有 0.01% 跟注。這種極低頻率可能受求解精度影響，實戰把它當成棄牌即可。剩 180 人時，反而是 TT 留下了約一組，面對全下都跟。對手拿 76o、A5o 推，TT 不需要在牌面補上一對就能贏。',
        '兩張表都在各自的獎金模型裡把棄牌當基準。看同一個決策裡誰高誰低就好，別把兩份解的數字相減當成多虧了幾個大盲。'
      ],chart:chart('ATo 跟注全下相對於棄牌的 EV',()=>compare(i=>gap(after[i],'ATo','C','F')),
        '兩次都蓋。剩 180 人想少犯錯，前一步拿 ATo 跟 8bb 或加到 16bb 的 EV 只差 0.00132，最後補錯 16bb 的代價大得多。',null,ev)},
      {title:'把兩張牌換成同花，會差到能跟注全下嗎？',paragraphs:[
        '剛才那桌的 ATs 主要平跟或直接推，沒有走 16bb 這條線。要比較同花跟不同花，換到千人賽剩 250 人、全桌 30bb。BTN 開到 2bb，大盲加到 7.5bb，BTN 加到 15bb，再被推回來。這次兩手在同一個價格都有資料。',
        'ATs 同花時，除了配對和順子，還有機會用手上兩張牌做成堅果同花。面對同一套推牌，ATo 約有 29.5% 權益，ATs 約 33.4%。看最後這個決定，ATs 可以跟注全下，ATo 幾乎都蓋。',
        '但四組 ATs 只有約 0.04 組先加到 15bb。知道走到這裡怎麼回應，跟安排自己一開始怎麼打，是兩個不同的問題。'
      ],chart:chart('換到對稱碼量 30bb，跟最後 15bb 相對棄牌的 EV',()=>['ATo','ATs'].map(h=>[h,gap(equal,h,'C','F')]),
        '同桌、同價的比較。ATs 面對 7.5bb 有約 76% 平跟，約 23% 直接推，只有約 1% 加到 15bb。',null,ev,2)},
    ],
    rule:'考慮跟注全下，先算棄牌能留下多少碼，再看真的推回來的範圍。只算底池賠率會漏掉出局的代價。',
    transfer:'回到 32bb 那桌，剩 180 人。大盲反推時，ATo 有約 34% 權益還是得棄牌。那前一步面對 8bb，是不是也該直接棄牌？',
    resolution:'平跟和加到 16bb 的 EV 都略高於蓋牌。加到 16bb 時仍能讓對手棄牌，遇到反推還能留下 16bb。兩個決定要分開算。'
  },
  {
    id:'approach-five-folds',title:'BTN 的棄牌率從三成升到四成，棄牌的組合也變多了嗎？',
    holding:'As9d',
    approachStudy:'approach/near/BTN-BB5-jam/180/A9o/fold/250',
    focus:'A9o',tags:['ICM','非對稱碼量','泡沫','BTN','BB','4bet','5bet','A9o','KK'],pressurePreset,
    nodeIds:[after[1],after[0],...before,...shove,chip,'t11623-BTN-BB3','t11617-BTN-BB3'],
    intro:'千人賽剩 180 人。你在 BTN 有 32bb，拿 A♠️9🔷 開到 2bb。大盲有 34bb，加到 8bb，你再加到 16bb。大盲推到 32bb，你還得補 16bb，這時 A9o 每次都棄牌。從大盲的角度看，BTN 還有多少牌會先加到 16bb，遇到反推才棄牌？',
    question:'剩 250 人時他會蓋約三成，剩 180 人時會蓋四成。是哪些牌開始棄牌？',
    feedback:'先找出有多少牌會用到 16bb。把這些牌分成跟注全下和棄牌兩邊，會發現連棄掉的總組數都變少了。',
    sections:[
      {title:'同樣叫 4bet，先把直接推分出去',paragraphs:[
        '面對 8bb，BTN 有兩種辦法加注。全下 32bb，接下來是大盲要不要跟。加到 16bb，大盲還能再推，BTN 才有下一次跟注或棄牌的選擇。',
        '從 Chip EV 開始看。BTN 12.92% 直接推，只有約 0.05% 加到 16bb。大約每兩千次遇到 8bb 才會用一次。就算知道這時他跟注全下的頻率，對大部分 4bet 也派不上用場。',
        '換到剩 250 人，直接推還有約 12.11%，加到 16bb 的頻率卻增加到 7.26%。這時候把兩種 4bet 混在一起研究，很容易拿錯對手範圍。'
      ],chart:chart('面對 8bb，BTN 整段範圍加到 16bb 的比例',()=>small(),
        '固定大盲的加注尺寸。到剩 180 人，加到 16bb 的頻率已經下降。大盲面對這個尺寸時遇到的牌，也會跟著改變。','raise','%',2)},
      {title:'現在才輪到 5bet，先看棄牌率',paragraphs:[
        '固定 BTN 已經放了 16bb，大盲再加到有效的 32bb。這時 BTN 只有跟注或棄牌。假如他用同樣多的組合加到 16bb，棄牌率從三成二變四成，棄牌組合確實應該變多。',
        '但他加到 16bb 的頻率已經下降了。再往前一層，BTN 開到 2bb 的範圍也可能不一樣。要知道實際是哪一批牌，得把手牌一組一組加起來。'
      ],chart:chart('已加到 16bb 再被推，BTN 選擇棄牌',()=>compare(i=>percent(nodes[after[i]].actions[0].freq)),
        '這兩個數字描述 BTN 在這個決定的整體策略。指定大盲的兩張底牌以後，還會有阻擋效應。','fold')},
      {title:'棄掉的牌少了一組，跟注全下的牌卻少了將近十一組',paragraphs:[
        '拿 A9o 當例子。不同花有 12 組，剩 250 人時全都開池，遇到大盲 3bet 有 56.09% 加到 16bb，遇到反推全部棄牌。用 12 乘上 56.09%，這手就貢獻約 6.73 組棄牌。',
        '照樣把其他牌也加起來。剩 250 人，13.80 組蓋，29.71 組跟。把兩邊加起來約 43.5 組，再用 13.80 除以這個數字，得到約 32%。剩 180 人，棄牌少到 12.68 組，跟注卻只剩 19 組。再除一次就是四成。',
        '這裡在數 BTN 自己的組合，有按他先前各步的選擇加權，沒有再乘上大盲拿牌或反推的機會。這個算法適合拆他的範圍，不能拿來估一晚會遇到幾次 5bet。'
      ],chart:chart('同樣走到 16bb，面對反推各有幾組？',()=>['F','C'].flatMap((code,k)=>points.map((label,i)=>{
        const n=nodes[after[i]],j=n.actions.findIndex(a=>a.code===code);
        const count=Object.entries(n.hands).reduce((s,[h,v])=>s+v.reach*handFrequency(h,v)[j],0);
        return [(k?'跟注全下':'棄牌')+' · '+label,round(count)];
      })),'逐手加總可能漏掉極低頻組合。這兩個階段的結果都能核對回前一張圖的整體棄牌率。',
        ['fold','fold','call','call'],' 組',2)},
      {title:'原本用來小幅加注後棄牌的 A9o 跑去哪了？',paragraphs:[
        'A9o 到剩 180 人，只剩約四組加到 16bb。少掉的牌主要在大盲加到 8bb 時就蓋，因為這手平跟容易遇到更大踢腳。拿 A 擋住 AA 和 AK，不代表再跟 6bb 就好打。',
        'ATo 很不一樣。剩 180 人還有超過一半平跟，又保留將近五組加到 16bb。兩手都能擋 AK，但翻到一張 T，ATo 能做出比 99 大的一對。A9o 翻到一張 9，卻還落後 TT。',
        'A9o 減少了將近三組，總棄牌只少一組，因為也有新牌進來。剩 180 人，KJo 和 KQo 合計約 2.58 組先加到 16bb 再棄牌。它們各有一張 K 會擋 KK 跟 AK，遇到反推又很難再補 16bb。'
      ],chart:chart('有多少組弱踢腳 Ax 先加到 16bb？',()=>hands(['A9o','ATo'],remaining),
        'A9o 兩次遇到反推全部棄牌，ATo 也幾乎全部棄牌。兩邊用來加注再放手的牌，已經換了一部分。','raise',' 組')},
      {title:'少了那麼多跟注，最強的牌還在嗎？',paragraphs:[
        '剩 250 人，六組 QQ 幾乎都先小幅加注，再跟注全下。到剩 180 人，這裡只剩 0.13 組。KK 剛好反過來，從不到一組增加到五組半。兩手走到反推這一步都願意跟，真正改變發生在面對 8bb 的時候。',
        '還有一手很容易漏掉的牌。兩個階段的 AA 面對 8bb 都選平跟。它很少需要保護，兩張 A 又擋掉大盲很多願意繼續的 Ax，跟注能保留對手較弱的牌，也讓平跟範圍保有最強牌。',
        '所以加到 16bb 的範圍既有願意打光的大對子和 AK，也有準備蓋的 A9o、KJo。它有極化的特徵，最頂端的 AA 卻放在另一條線。實戰如果有人拿 AA、KK 都加到 16bb，卻很少拿弱 Ax 用這個尺寸，拿 K5o 反推前就得重新找棄牌的來源。'
      ],chart:chart('BTN 加到 16bb 的大對子，各有幾組？',()=>hands(['QQ','KK'],remaining),
        'AKo 也從約 12 組降到 7.71 組，JJ 從約三組降到 0.68 組。只看 KK 增加，會低估整段跟注全下的範圍縮得多快。','raise',' 組',2)},
    ],
    rule:'看到棄牌率增加，把棄牌和跟注各數一次。兩邊一起縮，只要跟注縮得更快，對手就會更常放棄。',
    transfer:'再往前走到剩 160 人，還能照這個比例估大盲推到 32bb 的棄牌率嗎？',
    resolution:'大盲已經改加到 10bb。從 2bb 加到 10bb，最小的完整再加注是 18bb。原來的 16bb 選項消失，這份解裡 BTN 只能棄牌、跟注或全下。大盲沒有機會再用 5bet 爭取棄牌。'
  },
];
