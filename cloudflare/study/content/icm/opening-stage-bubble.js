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
  title:'200 人賽剩 33 人，QJo 比 KTo 先進開池範圍？',
  intro:'一般獎金賽，200 人剩 33 人，進入泡沫期。這桌八家各有 20bb。你在 UTG 拿 Q♠️J🔷，可以開到 2bb，也可以直接推 20bb。',
  question:'棄到哪一個位置，QJo 才有一半以上會開？換成 K♠️T🔷，多一張 K 能擋住 KK，會更早開始開嗎？',
  feedback:'QJo 到 LJ 已開八成多，KTo 卻只開一成多。把這兩手放回 20bb 的同一份解，會發現身後人數減少，大盲用來施壓的高牌也在換。',
  sections:[
    {title:'從七個人還能反擊，走到只剩四個',paragraphs:[
      '前四個位置都有 20bb，開 2bb 後還有 18bb。大家一樣深，誰和你單挑打光，都有機會淘汰你。你從 UTG 換到 HJ，改變的是已有三家棄牌。',
      '這四個位置都幾乎不用直接推，主要比較開小注和棄。UTG 開 15.98%，到 HJ 開 20.35%。多出來約 4.37%，若按 1,326 組粗估，約多 58 組。'
    ],chart:chart('各自棄到前四個位置，先開到 2bb 的比例',()=>across(field,x=>frequency(x)),
      '這是已經輪到你時的開池頻率。牌局還沒開始前，能不能一路棄到 HJ 是另一件事。','raise')},
    {title:'十二組 QJo，先從哪一家進來？',paragraphs:[
      'UTG 拿 QJo 每次都棄。UTG+1 開 31.51%，相當於約 3.78 組。LJ 已開 82.87%，約 9.94 組。到了 HJ 才十二組全開。',
      '若只剩大盲跟，你拿 Q♠️J🔷，翻牌 T❤️9☘️8🔷，已經是 Q 高順。換 K♠️T🔷 就只有一對 T。兩手牌能贏大底池的方式本來就不同。'
    ],chart:chart('把範圍縮到 QJo，開到 2bb 的比例',()=>across(field,x=>frequency(x,'QJo')),
      '從 UTG+1 移到 LJ，光是 QJo 就增加超過六組。','raise')},
    {title:'隔兩個點數的 KTo，還差一個座位',paragraphs:[
      'KTo 在 LJ 只有 13.43% 開，到了 HJ 卻有 98.45%。同一張 K 能擋掉三組 KK，這件事從 UTG 開始就成立，開池次數仍然差很遠。',
      '反過來，翻牌若是 K❤️7☘️2🔷，KTo 確實能中頂對。大盲拿 K🔷Q☘️ 卻會贏你踢腳。這四個位置開到 2bb，大盲拿 KQo 都是每次跟注。'
    ],chart:chart('同樣的前四個位置，KTo 開 2bb 的比例',()=>across(field,x=>frequency(x,'KTo')),
      'UTG+1 那一格只有 0.01%。實戰不用為這一點頻率指定要開哪個花色。','raise')},
    {title:'大盲有 KJs，遇到誰最常推？',paragraphs:[
      '你開 2bb，假設中間的人都棄到大盲。大盲拿 KJs 面對 UTG 時有 92.98% 推，面對 LJ 降到 0.01%，對 HJ 就每次平跟。四桌他都還能加到 6bb。',
      '你拿 Q♠️J🔷，少一組 K🔷J🔷。改拿 K♠️T🔷，少一組 K♠️J♠️。兩手都只剩三組 KJs 能發給大盲，卻因為你從不同位置開池，會遇到很不同的打法。'
    ],chart:chart('大盲拿 KJs，面對 2bb 直接推 20bb 的比例',()=>across(field,x=>rate(x.bb,'RAI','KJs')),
      'UTG 本來不開 QJo。這一列是大盲對 UTG 整個開池範圍的反應，沒有假設他看得到你的牌。','jam')},
    {title:'QJs 也在 UTG 推最多嗎？',paragraphs:[
      '換 QJs，面對 UTG 有 58.29% 推。面對 UTG+1 反而多到 64.59%，到 LJ 才掉到 2.68%。這兩手高牌的推牌比例沒有完全同步。',
      '大盲整體推牌則分別是 4.79%、4.99%、4.75%、4.51%。總量幾乎沒變，並不代表每手牌都差不多。前面 CO、BTN 和小盲的反應，也還沒算在內。'
    ],chart:chart('大盲改拿 QJs，面對各位置開池直接全下的比例',()=>across(field,x=>rate(x.bb,'RAI','QJs')),
      'QJo 能同時擋住 Q 和 J，但兩張不同花，四組 QJs 仍然有兩組能發給對方。','jam')},
    {title:'回到 UTG，差一個花色比差一個點數重要嗎？',paragraphs:[
      'UTG 拿 QJo 開池比棄少 0.00095，換成 KTo 少 0.01317。兩手都不開，偶爾誤開 KTo 的損失大得多。',
      '若把 J🔷 換成 J♠️，QJs 每次都開，比棄多 0.02791。即使是牌面較大的 KJo，雖然也每次開，收益差仍然比較小。'
    ],chart:chart('剩 33 人，UTG 各拿四手高牌開 2bb 減棄牌的 EV',()=>byHand(['QJo','KTo','QJs','KJo'],h=>difference(field[0],h)),
      '這是 200 人賽泡沫期的獎金解，保留各動作的 GTOW EV，不能把數值當作幾個大盲。','raise',prize)}
  ],
  transfer:'LJ 拿 QJo 開 82.87%，KTo 只開 13.43%。在這一家把兩手都改棄，損失有差到幾十倍嗎？',
  resolution:'開比棄分別多 0.0002、0.00002，都非常接近打平。收斂和四捨五入就可能影響這種微小差距，不宜拿倍數排重要性。',
  rule:'前位換一張高牌，先看能做什麼順子、中對後會輸給哪些踢腳，再看對手的再加注組成。比較收益，記得固定是誰先開。'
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
    ],chart:chart('CO 先推，棄到大盲，幾手邊界牌各跟多少？',()=>byHand(['77','88','99','TT','AQo','AKo'],h=>rate(reply,'C',h)),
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
