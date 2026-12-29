import {combinations} from '../../content/preflop/field-squeeze-evidence.js';
import {classes} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {lesson,range} from './comparison.js';

const blind=['t11617-BB-LJ','t11617-BB-HJ'];
const open=['t11617-LJ','t11617-HJ'];
const replies=['fu-11617-LJ-BB-R8','fu-11617-HJ-BB-R8'];
const afterEight=[replies[0]+'-R28',replies[1]+'-R16',replies[1]+'-R34'];
const labels=['LJ 28bb','HJ 38bb'];
const lowerSuited=classes.filter(h=>h.endsWith('s')&&!/^[AK]/.test(h));
const steps=['剩 180 人','剩 160 人','剩 152 人'];
const shoves=['10246','11623','11617'].map(t=>'fu-'+t+'-HJ-BB-R34');

export const coverThree=lesson('core-icm-threebet','icm-cover-threebet',[],replies[1],'AsQd',{
  additional:true,
  tags:['ICM','千人賽','非對稱碼量','泡沫期','28bb','34bb','38bb','LJ','HJ','BB','3bet','4bet','AQo','T9s','風險溢價'],
  exploreStages:{path:'approach/near/HJ-reply-2-8/152/AQo/call/chip',label:'看 HJ 拿 AQo 遇到 8bb 的完整回應'},
  title:'泡沫前遇到同樣的 8bb，為什麼 LJ 拿 AQo 有時要棄，HJ 卻連 T9s 都跟？',
  intro:'千人賽剩 152 人。LJ 28bb 開到 2bb，其他人棄牌，BB 34bb 約 7% 會加到 8bb。同一桌換 HJ 38bb 開到 2bb，BB 約 6.7% 會加到 8bb。對手加注的頻率接近，同樣要再跟 6bb，兩位開池者想跟的牌會差多少？',
  sections:[
    {title:'LJ 的開池範圍不到 HJ 的一半',paragraphs:[
      'LJ 開到 2bb 約 16%，HJ 卻開到將近 39%。看一下兩人身後的碼量。LJ 後面的 HJ、BTN、SB、BB 都能讓他出局。輪到 HJ，他的 38bb 卻比身後每一家都深。',
      '再跟 6bb，翻牌底池是 17.5bb。坐在 LJ，後手剩 20bb，和 BB 打光輸了就出局。坐在 HJ，後手還有 30bb，BB 卻只剩 26bb，打光輸了還有 4bb。',
      'LJ 對 BB 打光的風險溢價約 14.2%，BB 對 LJ 卻只有 5.8%。換成 HJ，兩家分別約 7.2% 和 13.3%。這裡用風險溢價來看誰比較怕打光。現在只要考慮要不要跟 6bb，不能直接把它加在底池賠率上。',
    ],range:range('同一桌，先看兩位開池者原本有哪些牌',open,labels,'AQo')},
    {title:'兩次都加到 8bb，BB 用了多少弱 A 和弱 K？',paragraphs:[
      '先看 A2o。面對 LJ，BB 約 97% 加到 8bb。面對 HJ，只剩約 22%。拿一張 A 一樣能把 AA 從六組減到三組，AK 從十六組減到十二組。為什麼加注頻率差了這麼多？',
      '把 A2o 到 A5o 和 K2o 到 K5o 一起算。對 LJ，大盲加到 8bb 約九十三組，這八手就有將近四十組。對 HJ，整體還是有約八十九組，這八手卻只剩十八組多。AA、KK 兩次都還是十二組。',
      '少用這些小 Axo 和 Kxo 加注，多了哪些牌？往範圍圖的右下角看。面對 LJ，BB 用來加注的同花牌每一手都帶 A 或 K。面對 HJ，光是不帶 A、K 的同花牌就多了約 7.5 組，連 76s 都有約 37% 加注。TT 卻仍然有九成多會平跟。',
      '扣掉 BB 手上的 A2o，LJ 遇到 8bb 約 56.3% 會棄牌，HJ 約 52.2%。面對 LJ，加注比較容易讓對手棄牌。面對 HJ 這麼寬的範圍，連補 1bb 看翻牌都比棄牌多約 0.053 獎金 EV，對 LJ 卻只有約 0.035。',
      '兩次 A2o 平跟和加注的 EV 都差不到 0.001，頻率可能受收斂誤差影響。與其記 97% 和 22%，先比較對方多常棄牌，再算平跟本身能賺多少。',
    ],range:range('BB 面對兩位開池者，先看 A2o，再看 QQ',blind,labels,'A2o'),
      comparison:comparison('BB 加到 8bb，哪些組合的數量差最多？',['手牌',...labels],()=>[
        ['A2o 到 A5o',['A2o','A3o','A4o','A5o']],['K2o 到 K5o',['K2o','K3o','K4o','K5o']],
        ['無 A、K 同花牌',lowerSuited],['AA、KK',['AA','KK']],
      ].map(([band,hands])=>[band,blind.map(id=>combinations(id,'R8',hands))]),
        '只看加到 8bb 的牌。這裡還沒扣掉開池者手上的底牌。',{unit:'組',after:1})},
    {title:'LJ 和 HJ 都拿 AQo，誰比較想跟？',paragraphs:[
      '拿著 AQo，對手的 A2o 原本十二組，現在只剩九組。乘上加注到 8bb 的頻率，LJ 會遇到約 8.8 組，HJ 只會遇到約兩組。翻牌出一張 A，AQo 就有機會向較弱的頂對拿價值。',
      '把整段 3bet 算進去，LJ 拿 AQo 估計有 56.4% 勝率，HJ 只有 53.4%。這裡扣掉開池者的底牌，沒有推估其他人棄了什麼。只看勝率，會以為 LJ 比較想跟注。',
      '實際上，LJ 拿 AQo 約一半棄牌、48% 平跟、2% 直接推，跟注和棄牌只差不到 0.001 獎金 EV。HJ 每次都跟，比棄牌多約 0.176，比再加到 34bb 多約 0.146。平跟能讓大盲的弱 A 留到翻後，HJ 還有位置。',
    ],range:range('LJ 和 HJ 各自拿 AQo，遇到 BB 加到 8bb',replies,labels,'AQo',1)},
    {title:'換成 T9s，兩次都約 42% 勝率',paragraphs:[
      'T9s 對這兩段 3bet 範圍的估計勝率都是 41.7%。兩家跟注後都有位置，不過 LJ 和 BB 最多再打 20bb，HJ 可以再打 26bb。T9s 這種有機會做成順子、同花的牌，要考慮成牌以後還能贏多少，以及自己聽牌時願意冒多少風險看下一張。',
      'LJ 拿 T9s 約九成會開池，可是遇到 8bb 每次都棄牌，跟注比棄牌少約 0.063 獎金 EV。HJ 拿 T9s 每次都跟，比棄牌多約 0.065。這兩個位置一起看，LJ 連 AQo 都在跟注邊緣，HJ 拿 T9s 卻有明確的跟注理由。',
    ],range:range('對照 T9s 和 AQo，兩手牌要怎麼繼續？',replies,labels,'T9s')},
    {title:'回到 BB，QQ 加到 8bb 想向誰拿價值？',paragraphs:[
      '遇到 8bb，LJ 約 24% 平跟，HJ 卻有約 42% 平跟。再加上 HJ 原本就開得寬，BB 拿 QQ 加注，對 HJ 的確能留下更多自己領先的牌。例如 AQ 和 KQ，扣掉 QQ，LJ 平跟不到五組，HJ 有十五組多。',
      '再看 99、TT、JJ。LJ 約七組會平跟，HJ 十八組全都跟。光看這一列，BB 拿 QQ 對 HJ 應該更想加注。可是 LJ 還有約十組會直接推到 28bb。把這些算進來，LJ 和 HJ 願意繼續的組數其實只差一組。',
      '對 LJ，BB 拿 QQ 加到 8bb 比平跟多約 0.023 獎金 EV。對 HJ，兩者只差約 0.0001。看完誰會跟注，再看誰會直接推，就比較知道 QQ 的價值會在翻前拿到，還是要等到翻後。',
    ],comparison:comparison('BB 拿 QQ 加到 8bb，哪些牌願意平跟？',['手牌',...labels],()=>[
        ['99 到 JJ',['99','TT','JJ']],['AQ、KQ',['AQs','AQo','KQs','KQo']],['AA、KK',['AA','KK']],
      ].map(([band,hands])=>[band,replies.map(id=>combinations(id,'C',hands,'QQ')),'call']),
        '先扣掉 BB 的 QQ，再按每手實際開到 2bb 並跟到 8bb 的頻率計算。沒有推估前面幾家棄了什麼。',{unit:'組',after:1})},
    {title:'BB 拿 QQ，遇到 16bb 和 34bb 哪邊的勝率更高？',paragraphs:[
      'LJ 推 28bb 時，BB 只要再跟 20bb。剛才的 99 到 JJ 還有十組左右，QQ 對整段全下的估計勝率約 59%，每次都跟。',
      '換成 HJ，他還能加到 16bb。扣掉 BB 的 QQ，HJ 加到 16bb 的約十五組裡，AA 和 KK 合計約 4.4 組。反而是加到 34bb 時，這兩手一組都沒有，還多了約 4.7 組 33、44。QQ 對前者約 51% 勝率，對後者卻有 64%。',
      '面對 16bb，BB 的 QQ 約 98% 再推。面對 34bb，QQ 每次都跟。所以遇到大尺寸，先確認對手拿最強的牌會加到哪裡。這一桌，HJ 想讓 BB 主動打光的 AA 和 KK 都留在較小的尺寸或平跟裡。',
    ],range:range('BB 已加到 8bb，QQ 面對不同的 4bet 怎麼打？',afterEight,['LJ 推 28bb','HJ 加到 16bb','HJ 加到 34bb'],'QQ',1)},
    {title:'最後換 BB 直接推 34bb，HJ 輸了還有 4bb 就能放心跟嗎？',paragraphs:[
      '從剩 180 人到 160 人、152 人，BB 面對 HJ 開到 2bb，直接全下的頻率分別約 0.58%、0.76%、0.35%。這是輪到大盲時的頻率。這條線很少遇到，適合拿來檢查跟注的理由，不值得背混合比例。',
      'HJ 還要跟 32bb，最後底池 69.5bb，光以籌碼算需要約 46% 勝率。這三次 HJ 對 BB 打光的風險溢價從 10.4% 降到 9.1%，再降到 7.2%。但拿 AQo 對 BB 全下範圍的估計勝率，也從 52.9% 降到 50.1%，再降到 48.8%。',
      '剩 152 人，扣掉 HJ 的 AQo，BB 願意推的牌合計約 3.8 組，光 AKo 就有 1.5 組。換成 TT，遇到 AKo 仍然領先。三個階段，TT 和 AKo 幾乎每次都能跟，AQo 卻幾乎全部棄牌，跟注比棄牌分別少約 0.49、1.08 和 0.89 獎金 EV。',
      '同樣是 HJ 拿 AQo，面對 8bb，平跟能把弱 Ax 留到翻後。要跟到 34bb，就得拿 32bb 去冒只剩 4bb 的風險，對手卻已經換成另一批牌。',
    ],range:range('HJ 開到 2bb，BB 直接推 34bb',shoves,steps,'AQo',1)},
  ],
  rule:'比較相同尺寸的 3bet，先看誰能讓誰出局，再拆開兩邊的範圍。拿 AQo，想知道平跟能留下多少被自己壓制的 Ax。拿 QQ 想加注，回去找較弱的口袋對和大牌，看看它們有多少組願意跟這個尺寸。幾乎一樣的 3bet 頻率，裡面可能是很不一樣的牌。',
});
