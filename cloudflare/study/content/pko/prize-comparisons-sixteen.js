import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {opponentGroup} from '../core/bubble-charts.js';
import {both,step,edge} from '../final/prize-open-evidence.js';
import {combos,ev,versus} from '../final/seat-evidence.js';
import {comparison,matchups} from './prize-comparisons-evidence.js';

const names=['一般','PKO'];
const threes=['A3o','Q3o'];
const lastCalls=['A2o','A3o','A4o','Q3o','AQs'];
const thin=['QTo','T9o','A5o','A6o'];

export function lastCall({two,eight,sbSixteen,last,smallJam,tags}){
  return comparison('limp-three','A3o','As3d',[last[1],last[0],...sbSixteen,...eight,...two,...smallJam],'fold',
    [...tags,'A3o','Q3o','16bb','4bet','跟注全下'],{
    title:'大盲拿 A3o 加到 16bb，對手再推，為什麼還能棄？',
    intro:'千人 PKO 剩 16 人。前面六家棄牌，36bb 的小盲補盲。你在大盲有 34bb，拿 A♠️3🔷 加到 3.5bb。他再加到 8bb，你加到 16bb，他推滿有效 34bb。你還有 18bb，這手每次都棄。',
    question:'既然遇到全下就要棄，為什麼 A3o 遇到 8bb 時還有約 85% 加到 16bb？手上若是 Q♠️3🔷 呢？',
    feedback:'前一次加注能讓小盲放棄爭奪 12.5bb。輪到你跟全下，只剩攤牌能贏。先查你分別有幾組 A3o 和 Q3o 願意加到 16bb，再看小盲推回來的牌。',
    focusByNode:{[sbSixteen[0]]:'KQs',[sbSixteen[1]]:'KQs'},
    sections:[
      step('A3o 加到 16bb 的比例接近 Q3o 的兩倍，組數卻差不多',[
        '八家從 UTG 起有 22、26、28、38、24、32、36、34bb。PKO 的 A3o 只有約 27% 先加到 3.5bb，十二組裡留下約 3.27 組。遇到 8bb，再乘上 84.6%，最後約 2.76 組加到 16bb。',
        'Q3o 有約 6.20 組先加到 3.5bb。面對 8bb 雖然只有約 45% 加到 16bb，乘完仍有約 2.77 組。一般賽兩手加到 16bb 的比例都不到四成，Q3o 最後比 A3o 多約 1.49 組。'
      ],'大盲先加到 3.5bb，再加到 16bb，各剩幾組？',
      ()=>[['3.5',two,'R3.5'],['16',eight,'R16']].flatMap(([size,ids,c])=>
        threes.flatMap(h=>ids.map((id,i)=>[names[i]+' '+h+' 到 '+size,handCombos(id,h,c)]))),
      '前四列從十二組起算，後四列再乘上大盲遇到 8bb 時的加注率。全程沒有乘上小盲選擇補盲或加注的機率。',combos,'raise'),
      step('把 16bb 換成直接推，會犧牲什麼？',[
        '小盲加到 8bb 時，桌上有 12.5bb。你加到 16bb 要多投 12.5bb，他若再推，你仍可以棄牌，留下 18bb。若改成一次推到 34bb，你要多投 30.5bb。',
        'PKO 的 A3o 加到 16bb 比棄牌多 0.01288 個獎金 EV 單位。Q3o 則比棄牌少 0.00086，這點微差可能有收斂誤差。真要避免的是把 Q3o 直接推滿，這樣比棄牌少 0.39839。'
      ],'大盲面對 8bb，加到 16bb 或直接推的獎金 EV 減去棄牌',
      ()=>[['16','R16'],['34','R34']].flatMap(([size,c])=>threes.flatMap(h=>
        eight.map((id,i)=>[names[i]+' '+h+' 到 '+size,edge(c)(id,h)]))),
      '每手都用當下棄牌的價值作比較。一般賽拿 Q3o 直接推的損失也遠大於拿 A3o 直接推。',ev),
      step('A3o 擋掉更多全下，怎麼小盲的棄牌率沒提高？',[
        '固定大盲拿 A♠️3🔷。PKO 小盲會推的 AQs 和 AKs 各少一種花色，合計少約一組。換成 Q♠️3🔷，你仍擋到 A♠️Q♠️，四種花色的 AKs 卻都還在。',
        '把其他牌也扣完，拿 A3o 約剩 9.09 組全下，拿 Q3o 則有 9.64 組。可是小盲面對 16bb 後會棄的 A6o、A4o 也被你手上的 A 擋掉一部分。拿 A3o 約遇到 11.82 組棄牌，拿 Q3o 則有 13.02 組。'
      ],'指定大盲底牌，估計小盲面對 16bb 會多常棄牌或推滿？',
      ()=>[['棄','F'],['推','R34']].flatMap(([tag,c])=>threes.flatMap(h=>
        sbSixteen.map((id,i)=>[names[i]+' '+h+' '+tag,versus(id,h,c,'share')]))),
      '分母還包括只跟到 16bb 的牌。只看有逐手回應的組合，在 PKO 拿這兩手都約有 54% 的機會讓小盲棄牌，小幅差異不宜當成固定順序。','%',
      ['fold','fold','fold','fold','jam','jam','jam','jam']),
      step('小盲的 KQs 推回來，換一張高牌差多少？',[
        '小盲的 KQs 約有 0.99 組加到 8bb，遇到 16bb 又幾乎全推。你的 A3o 對它還有約 55% 權益。Q3o 雖然少碰到四分之一的 KQs，遇到時卻只有約 23%。',
        '再看 QQ。你拿 Q3o，對方六種花色組合只剩三種。例如你拿 Q♠️3🔷 對上 Q🔷Q☘️，翻牌 Q❤️8♠️2☘️ 讓你中頂對，對方卻中暗三條。若對方是 ATo，反而是 A3o 踢腳吃虧，權益比 Q3o 略低。'
      ],'PKO 大盲的 A3o 和 Q3o 對上小盲三手反推牌',
      matchups(sbSixteen[1],'R34',threes,['KQs','QQ','ATo']),
      '每列都假設小盲已經拿到指定的牌。Q3o 雖然讓你比較少遇到 QQ，一旦遇上，估計權益卻只有約 6%。'),
      step('最後補 18bb 爭 69bb，約四分之一就夠嗎？',[
        '小盲推完，桌上有你的 16bb、對方的 34bb 和 1bb 前注。你補 18bb 爭 69bb，只算籌碼要有約 26.09% 權益。棄牌還有 18bb，跟輸出局。你贏了小盲仍有 2bb，領不到他的賞金。',
        '按小盲有明細的反推組合加權，兩場的 A3o 和 Q3o 估計都超過 26.09%。一般賽的 Q3o 只高出一點點。即使是 PKO 估計約有 31% 權益的 A3o，原解也沒有一次跟注。'
      ],'只算小盲推回 34bb 的牌，大盲跟到底的估計攤牌權益',
      both(sbSixteen,lastCalls,(id,h)=>versus(id,h,'R34','eq')),
      '每種對戰按合法花色與公牌抽樣 25 萬次，平手各半。未重建前六家的棄牌，不能單憑這個估計算出跟注的獎金 EV。一般賽另約 0.003 組、PKO 約 0.18 組小盲加到 8bb 的牌未列最後回應。'),
      step('先前能加注的牌，現在要重新比較跟和棄',[
        'PKO 面對最後的全下，A3o 跟比棄少 0.25927 個獎金 EV 單位，Q3o 少 1.27541。剛才加到 16bb 和棄牌的 EV 很接近，最後這次跟注的損失卻大得多。',
        '換成 PKO 大盲的 ATo，約有 10.76 組先加到 3.5bb，其中只有 3.14% 加到 16bb，留下 0.3384 組。遇到反推，這些 ATo 每次都跟，跟比棄多 0.59748。'
      ],'大盲最後跟 18bb 的獎金 EV 減去棄牌',
      both(last,lastCalls,edge('C')),
      '這四手不同花牌在兩場都棄，AQs 兩場都跟。一般賽大盲的 ATo 沒加到 16bb，不能拿它當成到這裡再棄。',ev),
      step('坐回小盲，看到大盲棄牌，有多常是這兩手？',[
        '先不指定小盲拿什麼。PKO 大盲在最後一步整體約 30% 棄牌。有明細的棄牌共約 10.26 組，A3o 和 Q3o 合計約 5.53 組，占一半以上。一般賽兩手約 2.79 組，只占已知棄牌的六分之一。',
        '現在換你拿 K♠️Q♠️ 從小盲推，A3o 都還在，Q3o 卻從十二種花色組合少掉三種。扣完底牌，這兩手在大盲棄牌裡的占比就不同了。'
      ],'大盲加到 16bb 再棄牌，四手各有幾組？',
      both(last,['A2o','A3o','A4o','Q3o'],(id,h)=>handCombos(id,h,'F')),
      '一般賽有 27 種手牌留下最後的逐手明細，PKO 有 24 種。按前一次加注往回算，各另有約 0.08 和 0.20 組沒有最後的跟棄明細。',combos,'fold')
    ],
    transfer:'大盲拿 A♠️3🔷。小盲若在你加到 3.5bb 後就推 34bb，還是補 18bb 嗎？',
    resolution:'你只放了 3.5bb，這次得補 30.5bb，單算籌碼要約 44.20% 才打平。小盲直接反推的牌也不同。PKO 的 A3o 仍然全棄，這次跟比棄少 2.22638 個獎金 EV 單位。',
    rule:'事先決定哪一批牌遇到反推要棄。真的遇到時，用剩下要補的籌碼和對方最後推的牌重算，別讓前一次的加注綁住你。'
  });
}

// Track only the first missing decision for each BB hand. A hand unlisted
// against 8bb cannot be counted again when the big blind faces 34bb.
function unlisted(id,action,next,h){
  const hands=nodes[next].hands;
  return opponentGroup(id,h,action).kept.reduce((sum,{name,w})=>sum+(hands[name]?0:w),0);
}

function foldBounds({two,eight,last},h){
  const missing=unlisted(two[1],'R3.5',eight[1],h)+unlisted(eight[1],'R16',last[1],h);
  const folds=opponentGroup(last[1],h,'F').weight;
  const calls=opponentGroup(last[1],h,'C').weight;
  return [['下限',0],['上限',missing]].map(([label,w])=>
    [h+' '+label,+(100*(folds+w)/(folds+calls+missing)).toFixed(2)]);
}

export function thinShove({two,iso,eight,sbSixteen,last,tags}){
  return comparison('limp-queen-ten','QTo','QsTd',[sbSixteen[1],sbSixteen[0],...last,...eight,...iso,...two],
    'call',[...tags,'QTo','T9o','A5o','A6o','5bet'],{
    title:'小盲拿 QTo 擋掉一半 QQ，為什麼反而常跟到 16bb？',
    intro:'千人 PKO 剩 16 人，前面都棄牌。你在小盲有 36bb，拿 Q♠️T🔷 補盲。34bb 的大盲加到 3.5bb，你再加到 8bb，他又加到 16bb。一般賽這手幾乎全推，PKO 卻約 88% 平跟。',
    question:'你能淘汰大盲，又擋掉不少跟注。QTo 在 PKO 推回去還有利嗎？如果改拿 T♠️9🔷，最怕少擋到哪一批牌？',
    feedback:'先算有幾組 QTo 真的會從小盲加到 8bb，再看大盲願意用哪些牌跟到底。最後別忘了和補 8bb 看翻牌的價值比較。',
    focusByNode:Object.fromEntries([...last,...eight,...two].map(id=>[id,'Q3o'])),
    sections:[
      step('十二組 QTo，走到這裡不到三分之一組',[
        '兩場從 UTG 起都是 22、26、28、38、24、32、36、34bb。一般賽小盲約有 9.62 組 QTo 補盲，遇到 3.5bb 只有 2.93% 加到 8bb。這兩步相乘，只剩約 0.28 組。',
        'PKO 小盲只有 5.82 組 QTo 補盲。雖然加到 8bb 的比例稍高，最後只剩約 0.19 組。T9o 更少，7.12 組補盲後只有 0.89% 再加。'
      ],'小盲先補盲，再加到 8bb 的手牌組數',
      both(iso,thin,(id,h)=>handCombos(id,h,'R8')),
      '只乘上小盲自己的兩次行動頻率。PKO 小盲拿 A6o 加到 8bb 的組數，超過 QTo 的十二倍。',combos,'raise'),
      step('一般賽的 QTo 和 T9o 都常反推，PKO 呢？',[
        '輪到你時桌上有 25bb。你可以棄牌留下 28bb，或補 8bb 看翻牌，底池 33bb，有效後手 18bb，你先行動。若再推，要多冒 26bb 的風險。輸了只剩 2bb，對手跟注而你獨贏才能領他的賞金。',
        '一般賽到這裡的 QTo 和 T9o 都有九成五以上會推。換成 PKO，QTo 只推約 12%，相當於約 0.023 組。T9o 有約 93% 平跟，其餘棄牌，完全沒推。'
      ],'小盲面對 16bb，各手牌推到有效 34bb 的頻率',
      both(sbSixteen,thin,(id,h)=>rate(id,'R34',h)),
      '每列只看已經加到 8bb 的那一手。A5o 在 PKO 反而更常推，A6o 在兩場都沒推。','%','jam'),
      step('QTo 推比棄好，為何還要平跟？',[
        'PKO 的 QTo 推比棄多 0.20567 個獎金 EV 單位，平跟卻多 0.21961。每次把平跟改成推，差額是 0.01394。T9o 推比棄少 0.13915，平跟多 0.00662，選錯的代價大得多。',
        '反過來看一般賽的 A6o。推比跟多 0.00770，但兩者都輸給棄牌。QTo 和 T9o 則很少加到 8bb，微小的 EV 差距可能有收斂誤差，不宜照抄混合比例。'
      ],'小盲推滿的獎金 EV 減去平跟到 16bb 的 EV',
      both(sbSixteen,thin,edge('R34','C')),
      '每一場都在同一次決策比較。一般賽的 A6o 推比棄少 0.10182，跟比棄少 0.10952。',ev),
      step('拿 Q 還是 9，會讓大盲少幾組跟注？',[
        '先固定 PKO 大盲面對 34bb 的跟棄。沒看到小盲底牌時，有明細的跟注約 24.42 組。拿 Q♠️T🔷 會讓 QQ 從約六組剩三組，AQs 從 3.88 組剩 2.91 組，AQo 也少了約 0.18 組。',
        '換成 T♠️9🔷，QQ 和 AQ 全留下來，99 只少了約 0.02 組。大盲還能用超過 24 組牌跟注，比遇到 QTo 時多四組以上。'
      ],'假設小盲推到 34bb，扣掉兩張底牌後大盲還有幾組跟注？',
      both(last,thin,(id,h)=>versus(id,h,'C','weight')),
      '沿用大盲面對整個全下範圍的反應。PKO 的 T9o 和 A6o 都沒推，這兩列用來試算改推的後果。',combos,'call'),
      step('拿 QTo 也擋掉約 0.69 組準備棄牌的 Q3o',[
        'PKO 的大盲有約 2.77 組 Q3o 加到 16bb 再棄。小盲拿 Q♠️，這些棄牌少了四分之一，剩 2.08 組。Q9o 也少了約 0.30 組。換成 T9o，照樣擋到 Q9o，卻保留了所有 Q3o。',
        '拿 QTo 時，已知棄牌約 8.88 組，跟注約 20.07 組。用 8.88 除以兩者的總和，約有 31% 棄牌。換成 T9o，棄牌增加到 9.59 組，跟注卻增加得更多，棄牌率反而只剩約 28%。'
      ],'只計有明細的跟棄，小盲拿哪手推最容易讓大盲棄牌？',
      both(last,thin,(id,h)=>versus(id,h,'F','share')),
      '原解未指定小盲底牌的整體棄牌率是一般賽 32.05%、PKO 29.84%。圖中另扣掉小盲兩張牌，沒有重建前六家的棄牌。','%','fold'),
      step('若沒列到的 KK 也會跟，結果會翻過來嗎？',[
        'PKO 還有兩批大盲的牌得查。未扣小盲底牌前，約 0.18 組先加到 3.5bb，沒有遇到 8bb 的明細。另外約 0.20 組已知會加到 16bb，卻沒有最後的跟棄明細。像 KK 只有約 0.12% 加到 16bb，約 0.007 組，不能直接當成棄牌。',
        '扣掉小盲的 QTo，兩批最多合計約 0.36 組。就算全都加到 16bb 再跟，估計棄牌率還有 30.30%。改拿 T9o，就算所有缺明細的牌都加到 16bb 再棄，仍只有 29.11%。'
      ],'PKO 大盲面對反推，補回缺少的明細後，棄牌率可能落在哪裡？',
      ()=>thin.flatMap(h=>foldBounds({two,eight,last},h)),
      '下限假設這兩批全部走到底並跟注，上限假設全都走到最後再棄。只檢查缺明細的影響，未計公開頻率的四捨五入誤差。','%','fold'),
      step('A5o 和 A6o 擋掉一樣多，差別在哪裡？',[
        'PKO 的大盲用來跟注的 AKo 會從 6.98 組減至 5.24 組，準備棄牌的 A3o 也從 2.76 組減至 2.07 組。換 A5o 或 A6o，剩下的跟注都是 20.42 組，棄牌都是 9.25 組。',
        '但遇到 Q❤️Q☘️，A♠️5🔷 能在 2♠️3❤️4🔷K☘️9♠️ 湊成順子，A♠️6🔷 卻輸了。再用各種花色和公牌抽樣，A5o 對 QQ 約有 30% 權益，A6o 約 28%。對 AKo 也是 A5o 略高。'
      ],'假設小盲推滿而大盲跟注，四手牌各有多少攤牌權益？',
      both(last,thin,(id,h)=>versus(id,h,'C','eq')),
      '每種對戰按合法花色和公牌抽樣 25 萬次，平手各半。只看被跟注的結果，沒把大盲棄牌、賞金或平跟的價值算進來。')
    ],
    transfer:'PKO 的 A5o 有約 35% 反推。A6o 既然能讓大盲棄掉一樣多的牌，也可以照推嗎？',
    resolution:'A5o 推比棄多 0.02451，比跟注只少 0.00089，可能有收斂誤差。A6o 推比棄少 0.11232，平跟也比棄少 0.07908，原解全部棄牌。',
    rule:'先看你的牌擋掉多少跟注和棄牌，再看被跟時能分到多少底池。若還能平跟，最後要把這個選項也算進去。'
  });
}
