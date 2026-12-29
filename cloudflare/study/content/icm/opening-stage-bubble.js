import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {versus,percent} from '../core/defence-ranges.js';
import {stages,opening,across,byHand,frequency,difference,prize} from './opening-stage-evidence.js';

const field=stages(['t3295'],['UTG','UTG+1','LJ','HJ']);
const [cutoff]=stages(['t3295'],['CO']);
const reply=cutoff.bb+'-jam',choices=['55','KQs','AQo','AKo'];
const called=h=>versus(reply,h,'C');

export const bubbleJack=opening('bubble-jack','QsJd',field,['泡沫','20bb','200 人賽','KTo','KJs'],{
  title:'200 人賽剩 33 人，QJo 為什麼比 KTo 早一個位置開池？',
  intro:'泡沫期，八人桌，對稱碼量 20bb。你在 UTG 拿 Q♠️J🔷，這手牌每次都棄。前面兩家棄牌，換你在 LJ 拿到同一手牌，開池頻率已經超過八成。K♠️T🔷 能擋掉部分 KK 和 AK，在 LJ 卻只開一成多。差在哪裡？',
  question:'如果只能記一個位置，LJ 的 QJo 和 KTo 要怎麼分？',
  feedback:'先看大盲用什麼牌跟注和 3bet，再比較兩手牌開池和棄牌的 EV 差距。',
  sections:[
    {title:'從 UTG 到 HJ，多開的 58 組是哪些牌？',paragraphs:[
      'UTG 開池，後面七家都還沒行動。換成 HJ，只剩 CO、BTN 和兩盲。每個人都有 20bb，誰跟你打光都可能讓你出局，差別在於還有幾家有機會拿到強牌。',
      '這四個位置都沒有 open jam，只要比較最小加注和棄牌。把 1,326 組底牌乘上開池頻率，UTG 開 15.98%，約 212 組。HJ 開 20.35%，約 270 組。兩個位置相差約 58 組。光是 QJo 就從 UTG 全部棄牌，變成 HJ 的 12 組都開池。'
    ],chart:chart('前面都棄牌，輪到各位置時開到 2bb 的頻率',()=>across(field,x=>frequency(x)),
      '每往後一個位置，開池範圍都多了一些牌。同一類牌也可能分好幾個位置才加進來。','raise')},
    {title:'同樣是不同花大牌，先看 QJo',paragraphs:[
      'UTG 不開 QJo。往後一個位置，UTG+1 開 31.51%，約 3.78 組。到了 LJ，82.87% 相當於 9.94 組。再往後到 HJ，12 組就全部開池了。',
      '假設 LJ 開池，只有大盲跟注。翻牌 T❤️9☘️8🔷，Q♠️J🔷 已經是最大的順子，K♠️T🔷 只有頂對。兩張底牌都用上時，QJ 可以在 AKT、KT9、T98 成順。KT 則需要 AQJ 或 QJ9。'
    ],chart:chart('QJo 在哪裡開始常常開池？',()=>across(field,x=>frequency(x,'QJo')),
      '從 UTG+1 換到 LJ，光是 QJo 就多開了六組左右。','raise','%',0),
    range:{label:'固定一個位置，切換 QJo 和 KTo 看開池頻率',ids:field.map(x=>x.id),labels:field.map(x=>x.seat),hand:'QJo',after:1}},
    {title:'為什麼拿到 K，還要再等一個位置？',paragraphs:[
      'KTo 在 LJ 只有 13.43% 開池，到了 HJ 卻有 98.45%。手上的 K 在兩個位置都能擋掉三組 KK，光看這個阻擋效果，很難解釋為什麼開池頻率會差這麼多。',
      '再看大盲跟進來的牌。LJ 開池，大盲拿 KQo、KJo 都會跟注。你拿 K♠️T🔷，少了一張 K，對手的 KQo、KJo 還是各有九組。翻牌 K❤️7☘️2🔷，這 18 組都跟你一樣中頂對，踢腳卻比你好。這就是開池前要考慮的反向隱含賠率。',
      '當然，QJo 中 Q 也可能輸給 KQ。要比較兩手牌，還得看跟注以外，你會碰到什麼樣的 3bet。'
    ],chart:chart('KTo 開到 2bb 的頻率',()=>across(field,x=>frequency(x,'KTo')),
      'LJ 還常棄 KTo，HJ 已經幾乎每次都開。','raise')},
    {title:'大盲同樣拿 KJs，對 UTG 推，對 LJ 卻跟注',paragraphs:[
      '開到 2bb，其他人都棄牌，輪到大盲。大盲拿 KJs，面對 UTG 有 92.98% 推 20bb，面對 LJ 幾乎每次都跟注。換成 HJ 開池，KJs 就每次都跟注了。',
      '你拿 Q♠️J🔷，擋住 K🔷J🔷。換 K♠️T🔷，擋住的是 K♠️J♠️。兩手都讓大盲少一組 KJs。可是當大盲把 KJs 留在平跟範圍，擋住它就很少能幫你避開全下了。'
    ],chart:chart('面對各位置開池，大盲拿 KJs 直接全下的頻率',()=>across(field,x=>rate(x.bb,'RAI','KJs')),
      '這裡比較的是大盲面對整段開池範圍的回應。UTG 本身不開 QJo。','jam','%',0),
    range:{label:'大盲面對 2bb 開池，KJs 和 QJs 都改成平跟嗎？',ids:field.map(x=>x.bb),labels:field.map(x=>'對 '+x.seat),hand:'KJs',after:1}},
    {title:'大盲換了全下的牌，整體全下率卻很接近',paragraphs:[
      '換成 QJs，對 UTG 有 58.29% 直接推，對 UTG+1 反而增加到 64.59%，對 LJ 才降到 2.68%。KJs 和 QJs 並沒有一起減少全下。',
      '大盲對這四個位置的全下率依序是 4.79%、4.99%、4.75%、4.51%。如果只看這四個數字，很容易以為手上那張 J 在哪裡都能擋掉差不多的全下組合。實際上，你要先知道對手拿哪些 Jx 推，才能估計自己少遇到多少次全下。'
    ],chart:chart('面對各位置開池，大盲拿 QJs 直接全下的頻率',()=>across(field,x=>rate(x.bb,'RAI','QJs')),
      '拿 Q♠️J🔷 時，大盲還能拿到 Q❤️J❤️ 和 Q☘️J☘️。擋掉兩組，要再乘上對應位置的全下頻率。','jam')},
    {title:'回到 UTG，換成同花差多少？',paragraphs:[
      'UTG 拿 QJo 開池比棄牌少 0.00095 獎金 EV，KTo 則少 0.01317。兩手都棄，但誤開 KTo 的損失明顯大得多。',
      '把 J🔷 換成 J♠️，Q♠️J♠️ 每次都開。除了兩張牌連在一起，現在還多了成同花的機會。QJs 開池比棄牌多 0.02791，甚至高過同樣每次都開的 KJo。'
    ],chart:chart('UTG 開到 2bb 比棄牌多多少獎金 EV？',()=>byHand(['QJo','KTo','QJs','KJo'],h=>difference(field[0],h)),
      '數字沿用這場比賽的獎金 EV 單位，不能直接當成 bb。','raise',prize)},
    {title:'在 LJ 把兩手都棄掉，損失會差很多嗎？',paragraphs:[
      'LJ 拿 QJo 有八成多開池，KTo 只有一成多。但把這兩手各自的開池 EV 減掉棄牌 EV，差距都非常接近零。這麼小的差異，求解時的收斂誤差或四捨五入就可能影響比較。',
      '往後到 HJ，QJo 和 KTo 幾乎都開，開池能多賺的獎金 EV 卻又拉開了。實戰可以先記 LJ 常開 QJo、少開 KTo，到了 HJ 兩手都開。檢討一手牌時，再看選錯行動會損失多少 EV。'
    ],chart:chart('固定位置，各自比較開池和棄牌的獎金 EV',()=>field.slice(2).flatMap(x=>
      ['QJo','KTo'].map(h=>[x.seat+' '+h,difference(x,h)])),
      'LJ 的兩手牌都接近打平。到了 HJ，棄掉 QJo 的損失比棄掉 KTo 大。','raise',prize)}
  ],
  transfer:'往後換一個位置，KJs 還在大盲的全下範圍裡嗎？',
  resolution:'面對 LJ，KJs 幾乎都平跟。這時手上的 J 主要擋到平跟。',
  rule:'評估阻擋效果，先看你擋到的牌會平跟、3bet 還是全下。對手多半跟注時，還要比較翻後中頂對會被哪些牌壓制，以及兩張底牌一起成強牌的機會。'
});

export const bubbleTwin=opening('bubble-twin','AsQd',[cutoff],['泡沫','20bb','200 人賽','CO','BB','AKo','KQs'],{
  refs:[reply],
  title:'擋掉一樣多的跟注組合，為什麼 CO 拿 AQo 直接推，AKo 卻多半開到 2bb？',
  intro:'200 人一般賽剩 33 人，八家各 20bb，前四家棄到你。你在 CO 拿 A♠️Q🔷，身後是 BTN 和兩盲。你可以開到 2bb，也能直接推 20bb。',
  question:'若你想讓大盲少跟一點，換成 A♠️K🔷 會不會更有效？這兩手哪一手反而更需要保留 2bb 的開池？',
  feedback:'兩手都擋掉大盲十七組跟注。CO 拿 AQo 每次都推，拿 AKo 卻有 92.13% 只開 2bb。手上有 K 或 Q，留下來的對局不同，其他開池方式能賺多少也不同。',
  sections:[
    {title:'先找出與小對子一起推的高牌',paragraphs:[
      '這個泡沫期，八家都是 20bb。CO 直接推的總量只有 2.6%，按原始底牌約有 34.5 組。光是十二組 AQo 就占了三成多。A5s 四組全加起來，也只有約 3.56 組拿去推。',
      '55 推 63.19%，另有 11.7% 加到 2bb，其他棄牌。KQs 推 66.54%，其餘都加到 2bb。兩手的全下頻率接近，KQs 剩下的組合都開池，55 沒推的部分卻有一大半直接棄牌。'
    ],chart:chart('前四家棄牌，CO 直接全下 20bb 的頻率',()=>byHand(['55','66','KQs','A5s','AQo','AKo'],h=>rate(cutoff.id,'RAI',h)),
      '最大的兩張不同花高牌 AKo 只推 7.87%，不代表它想退出底池。','jam')},
    {title:'BTN 和小盲都棄，大盲跟的是哪幾手？',paragraphs:[
      '大盲已經放了 1bb，要補 19bb，爭兩家各 20bb、小盲 0.5bb 和前注 1bb，共 41.5bb。只算籌碼需要 45.78% 權益。這一桌輸了就出局，原解的跟注還要顧慮獎金。',
      '先不扣你的手牌。大盲的 TT 到 AA 每次都跟，三十組。AK 和 AQ 不分花色也都跟，再三十二組。加上 99 的 56.87% 和 88 的 0.35%，總共約 65.43 組。'
    ],chart:chart('CO 先推，棄到大盲，幾手邊緣牌各跟多少？',()=>byHand(['77','88','99','TT','AQo','AKo'],h=>rate(reply,'C',h)),
      '大盲的 AJs 和 KQs 都不跟。先找出真正能跟的範圍，才知道手上的 Q 或 K 究竟擋住哪些牌。','call')},
    {title:'拿紙把那十七組劃掉',paragraphs:[
      '你拿 A♠️Q🔷。六組 AA 和六組 QQ 各剩三組，減六。AK 從十六組剩十二組，再減四。AQ 剩三張 A 配三張 Q，只剩九組，減七。合計正好十七組。',
      '換成 A♠️K🔷，口袋對改擋 AA 和 KK，也是六組。再擋掉七組 AK 和四組 AQ，一樣十七組。你若拿 55，一組能跟的牌都沒擋住，因為跟注範圍根本不用 5。'
    ],chart:chart('各拿一手牌推到 20bb，大盲能跟進來的加權組數',()=>byHand(choices,h=>+called(h).weight.toFixed(2)),
      'KQs 沒有 A，擋掉三組 KK、三組 QQ、四組 AK 和四組 AQ，共十四組。', 'call',' 組')},
    {title:'少掉十七組跟注，機會差了多少？',paragraphs:[
      '扣掉你的兩張牌，大盲還有 1,225 組底牌。48.43 除以 1,225，跟注機會約 3.95%。拿 55 時約 5.34%，兩者只差 1.39%。',
      '這個估算只用大盲的跟注策略和你的手牌，沒用前面幾家的棄牌再調整。如果 BTN 已經跟進來，大盲就面對兩個對手，不能再沿用這一張表。'
    ],chart:chart('假設輪到大盲單獨決定，扣掉 CO 底牌後的跟注機會',()=>byHand(choices,h=>percent(called(h).share)),
      '3.95% 是最後只剩大盲時的跟注機會。不能用一減這個數字，代表 CO 先推能直接贏下整桌的機會。','call')},
    {title:'組數相同，碰到的踢腳卻不一樣',paragraphs:[
      '你拿 AQo，對方還有十二組 AK 能壓你踢腳，另有九組 AQ 和你點數相同。你拿 AKo，對方卻有十二組 AQ 輸你踢腳，另有九組 AK 跟你一樣大。',
      '按跟注頻率與剩餘組數，把單挑攤牌權益加權平均，平分各算一半。AQo 只有 35.06%，AKo 卻有 48.87%。中間差了 13.81%。'
    ],chart:chart('若大盲跟注全下，CO 對他的跟注範圍有多少攤牌權益？',()=>byHand(choices,h=>percent(called(h).eq)),
      '剛才的 45.78% 是大盲跟注的籌碼門檻。CO 先推還有機會直接贏盲注，不能拿那個數字判他推錯。')},
    {title:'現在把另外兩家放回來',paragraphs:[
      '完整的獎金解包含 BTN 和小盲的回應，以及 CO 只開到 2bb 時還能怎麼打。兩種打法比，AQo 直接推多 0.02055，AKo 卻少 0.0052。即使 AKo 被大盲跟後比較好贏，留下籌碼仍然更賺。',
      'KQs 雖然推超過六成，推和只開 2bb 的差距卻只有 0.00001，收斂誤差就可能改變正負。這手牌不需要硬背精確的頻率。'
    ],chart:chart('CO 直接推 20bb 減開到 2bb 的 EV',()=>byHand(choices,h=>gap(cutoff.id,h,'RAI','R2')),
      '大盲那一段能說明阻擋和攤牌的差別。至於另外兩家各貢獻多少，這張總收益圖沒辦法分開。','jam',prize)}
  ],
  transfer:'把 A♠️Q🔷 換成 A♠️Q♠️。大盲的 AK 和 AQ 不分花色都跟。會少擋一組嗎？',
  resolution:'一樣擋十七組。可是 CO 拿 AQs 每次只開 2bb，改成推反而少 0.07089。相同的點數能擋住同樣多的跟注，沒有保證兩個動作的收益相同。',
  rule:'先算能少碰到幾組跟注，再看沒擋住的牌誰贏踢腳。要決定推不推，最後比較的是整桌的全下和其他可選動作。'
});
