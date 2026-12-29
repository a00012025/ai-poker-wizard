import {evidence,lesson,range,replyCounts,share} from './comparison.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';

const unit='core-icm-threebet';
const depth=['fu-9648-UTG+1-back','fu-9648-HJ-back','fu-10237-UTG+1-back','fu-10237-HJ-back'];
const positions=lesson(unit,'field-return-queen-position',['@field-return-queen-position','field-return-jack-suited','field-return-tens-small','field-return-ten-short','field-return-which-push'],depth[3],'QsJs',{
  title:'前位和中位開池，面對 SB 的 3bet，哪些同花牌值得留下來？',
  intro:'八人桌，UTG+1 和 HJ 分別開到 2bb，輪到 SB 加注，BB 棄牌。只差兩個位置，QJs 卻能從四分之三棄牌，變成幾乎每次跟注。先固定為 30bb 對稱碼量，找出開池位置的影響，再換成長短碼混在一起的桌子。',
  evidence:['cold-9765-UTG-catch','cold-10246-UTG-catch','cold-9572-UTG-back','fu-9572-LJ-back'],
  sections:[
    {title:'剩 180 人，SB 都加到 6bb',paragraphs:[
      'UTG+1 先開，SB 對這個位置約有 6.6% 選擇加注到 6bb。換 HJ 開，增加到約 9%。QJs 兩邊都只需要再補 4bb，UTG+1 只有約四分之一跟，HJ 卻有約 98% 跟。',
      '跟注相對棄牌的獎金 EV，UTG+1 約少 0.003，HJ 約多 0.004。跟注頻率相差約 73%，兩個位置的 QJs 卻都在跟注邊界。這麼小的 EV 差也可能受收斂誤差影響。',
    ],range:range('固定全桌 30bb，對照兩個開池位置的 QJs',depth,['250 人前位','250 人 HJ','180 人前位','180 人 HJ'],'QJs')},
    {title:'SB 多加了哪些 Qx？',paragraphs:[
      '把對手的範圍打開。面對 UTG+1，SB 拿 Q9s 加到 6bb 的頻率不到 1%，換 HJ 開池卻有 63%。翻牌是 Q 高，雙方都中頂對，QJs 終於多了一些能向對手拿價值的機會。',
      '同時，SB 拿 AQs 這樣加的頻率也從零變成 97%。QJs 能在有位置時利用順子、同花聽牌繼續，但碰到 AQ、KQ，中頂對還是可能多跟一兩次。看到對方 3bet 變寬，要一起看哪些新加入的牌會壓制自己。',
    ],range:range('剩 180 人，對照 SB 如何處理兩手同花 Qx',['od-10237-UTG+1-SB','od-10237-HJ-SB'],['UTG+1 開池','HJ 開池'],'Q9s')},
    {title:'剩 250 人，QJs 和 JJ 都比較常推',explains:['field-return-two-jacks'],paragraphs:[
      '往前一個階段，SB 用 6.5bb。UTG+1 的 QJs 約 48% 推，HJ 約 75% 推。JJ 則分別約 95% 和接近 100% 推。到了剩 180 人，SB 改成 6bb，兩個位置的 JJ 多半改成平跟。',
      '這次跟注便宜半個大盲，可以留下較差的口袋對和 suited broadway。不只 QJs 這種中等牌受影響，連 JJ 平跟看到有高張的翻牌，仍然可能比直接把較弱的牌都打掉更好。比較不同獎金階段，要連 SB 給的價格一起記。',
    ],chart:evidence('field-return-two-jacks',1,'SB 加注後，原開池者的 JJ 有多常平跟？',
      '前兩個階段的尺寸分別為 6.5bb、6bb。加注到 30bb 的頻率減少，很多組合回到平跟。')},
    {title:'換成 UTG 22bb，SB 多了很多 AJo',paragraphs:[
      '另一張桌子，UTG 22bb 對 SB 36bb。剩 250 人 SB 加到 7bb，剩 180 人只加到 5bb。SB 的 AJo 從約 3% 這樣加，增加到 83%。UTG 的 AJs 兩次都開池，遇到加注的平跟卻從約 6% 增加到 77%。',
      '同樣中一對 A，AJs 和 AJo 的踢腳相同，AJs 還多了用兩張底牌做成同花的機會。對上 AQ、AK，AJs 就得擔心踢腳比對方小。面對多了低成本加注的範圍，AJs 越來越常用位置看翻牌。',
    ],range:range('固定 UTG 22bb，SB 36bb 給了兩個不同價格',['cold-9765-UTG-back','cold-10246-UTG-back'],['250 人 · 7bb','180 人 · 5bb'],'AJs')},
    {title:'如果 UTG 改推 22bb，SB 的 AJo 會跟嗎？',paragraphs:[
      '剩 180 人，SB 先加到 5bb，拿 TT 面對全下估計有約 49% 勝率，每次都跟。換成 AJo，勝率約 36%，每次都棄。AJo 能擋住 AA、AK 和 JJ，適合用來 3bet，碰到願意打光的強 A 卻很吃虧。',
      '剩 250 人，SB 原先加到 7bb，連 99 都會跟到底。前一步多放了 2bb，跟注要補的籌碼更少，離泡沫也比較遠。換到另一個獎金階段，不能直接照搬這個跟注下限。',
    ],range:range('UTG 推回 22bb，SB 會用哪些 3bet 組合跟注？',['cold-9765-UTG-catch','cold-10246-UTG-catch'],['250 人 · 已加到 7bb','180 人 · 已加到 5bb'],'AJo')},
    {title:'換成 HJ 38bb，76s 的平跟率少了，跟注組數反而更多',paragraphs:[
      '這桌 SB 有 36bb。剩 250 人，HJ 的 76s 只有約 0.29 組開到 2bb。遇到 SB 加到 7.5bb，約 98% 平跟。到了剩 160 人，SB 加到 8bb，76s 只剩約 34% 跟，卻已經有接近四組先開池。',
      '把開池組數乘上平跟比例，第一桌約 0.29 組，第二桌反而有 1.37 組。換成 QTs，兩個階段都先開滿四組，這時平跟率從 34% 升到 95%，才直接代表跟注組數增加。比較兩個階段的防守範圍，先確認拿到這手牌的時候，有多常會走到這一步。',
    ],range:range('HJ 已經開到 2bb，面對 SB 的 3bet，看 76s 和 QTs',['fu-9765-HJ-back','fu-11623-HJ-back'],['250 人 · 7.5bb','160 人 · 8bb'],'76s'),
    chart:evidence('field-return-seven-six',2,'原本四組 76s 裡，有幾組開池後會平跟？','只看小盲使用該桌 3bet 尺寸，其他家都棄牌的情況。還沒有乘上小盲加注的比例。',1)},
    {title:'SB 直接推，原本能利用的位置優勢就消失了',explains:['field-return-ten-short'],paragraphs:[
      'SB 只剩 10bb 時，UTG 45bb 和 LJ 35bb 都蓋住他。剩 250 人，UTG 的 A9o 面對全下直接棄牌，LJ 卻幾乎每次跟。開池位置往後移，範圍更寬，SB 相對也能拿更多弱牌推。只看開池者自己還有幾個盲注，會漏掉對手的變化。',
      '換回全桌 30bb，剩 160 人，SB 直接全下。CO 的 AQo 約 46% 跟，UTG 的 AQo 完全不跟。連同樣的 30bb，都要先看 SB 在對付哪個開池位置，才能判斷這手牌有沒有足夠的攤牌價值。',
    ],range:range('剩 160 人，SB 推 30bb，BB 棄牌，換開池者拿 AQo',['cold-11594-UTG-jam-back','cold-11594-CO-jam-back'],['UTG','CO'],'AQo')},
  ],
  rule:'從前位換到中位開池，先查對手多拿哪些牌 3bet、自己跟注還要補多少。還能看翻牌，就保留位置和同花潛力的價值。已經全下，則直接回到兩段範圍的攤牌表現。',
});

const early=['fu-11617-LJ-back','fu-11617-HJ-back'];
const places=['LJ 28bb','HJ 38bb'];
const seven='od-11617-LJ-SB';
const fourteen='pair-fu-11617-LJ-back-SB-R14',direct='pair-fu-11617-LJ-back-SB-R28';
const closing='pair-pair-fu-11617-LJ-back-SB-R14-LJ-R28';
const unequal=lesson(unit,'bubble-seven-kings',['@bubble-seven-jack','@bubble-seven-deuce'],early[0],'KsJs',{
  title:'LJ 28bb 被 SB 蓋住，HJ 38bb 蓋住 SB，4bet 的用途怎麼換？',
  intro:'千人賽剩 152 人。LJ 28bb 開到 2bb，SB 36bb 加到 7bb，BB 棄牌。換 HJ 38bb 開到 2bb，SB 加到 8bb。KJs 在 LJ 約七成推，到了 HJ 反而每次平跟。蓋住對手不代表所有能推的牌都要推，先想自己跟注後還能怎麼打。',
  evidence:[seven,direct],
  sections:[
    {title:'HJ 跟注多補 1bb，翻後卻還能多打 7bb',paragraphs:[
      'LJ 跟到 7bb，翻牌底池 16bb，剩 21bb。HJ 跟到 8bb，翻牌底池 18bb，雙方還有 28bb 可以打。LJ 輸給 SB 就出局，HJ 跟 SB 打光輸了還有 2bb。兩邊的獎金壓力、範圍和翻後籌碼都不同。',
      'LJ 只平跟約 2%，直接推超過三成。HJ 平跟約 24%，直接推約 14%。KJs 在 HJ 每次平跟，TT 也每次跟。LJ 的 TT 幾乎每次推，KJs 大部分也推。再點一下 HJ 的 KQs，幾乎每次都推。兩手只差一個點數，選擇卻剛好相反。',
      '實戰先記 HJ 拿 KJs 平跟。把這手也拿去推，獎金 EV 會少約 0.037。KQs 改平跟約少 0.011。相較之下，LJ 的 KJs 推、跟、棄三個選項相差不到 0.002，不需要硬背那七成。',
    ],range:range('兩個位置面對同一位 SB 36bb，對照 KJs 和 TT',early,places,'KJs')},
    {title:'拿 AA 只加到 14bb，能多向哪些牌拿價值？',explains:['bubble-seven-aces'],paragraphs:[
      '只算 Chip EV，兩個位置的 AA 幾乎都先平跟。剩 152 人，LJ 約九成加到 14bb，HJ 約四分之三加到 16bb。假設你在 LJ 拿 AA，想讓 SB 的 JJ 跟你打光，直接推 28bb 就可以了。差別要看 SB 的弱牌。',
      'SB 拿 A2s、A2o 或 K2s，面對 LJ 開池幾乎每次都加到 7bb。LJ 再加到 14bb，三手裡只有 A2s 會加到 28bb。A2s 和 A2o 都能擋掉三組 AA，真被跟注時，A2s 還有約 19% 勝率，A2o 卻只有約 14%。',
      '換回 LJ 的角度。你拿走兩張 A，SB 還有兩組 A2s，面對 14bb 都會再推，面對 28bb 卻都棄牌。把 SB 的所有牌一起算，直接推有約 27.1 組會跟，先加到 14bb 卻有約 33.7 組會主動打到 28bb。這就是 AA 想留下對方再推機會的原因。',
      'LJ 拿 AA 加到 14bb 比直接推多約 0.28 獎金 EV，和平跟只差約 0.003。換到 HJ，先加到 16bb，連 SB 拿 76s 加到 8bb 的那部分，也有約 87% 會再推。HJ 直接加到 36bb，76s 卻全部棄牌。',
    ],range:range('SB 先 3bet，面對 LJ 和 HJ 的 4bet 怎麼選？',[fourteen,'pair-fu-11617-HJ-back-SB-R16'],['LJ 加到 14bb','HJ 加到 16bb'],'A2s',0),
      comparison:comparison('先用來 3bet 的牌，下一步還願意打到 28bb 嗎？',['SB 手牌','先加到 7bb','再推到 28bb','跟注全下'],()=>
        ['A2s','A2o','K2s','JJ'].map(h=>[h,[share(seven,'raise',h),share(fourteen,'jam',h),share(direct,'call',h)]]),
        '第一欄是面對 LJ 開到 2bb。後兩欄都從 SB 已加到 7bb、BB 棄牌開始，分別看 LJ 加到 14bb 或直接推 28bb 時，SB 會怎麼回應。',{columnColors:['raise','jam','call'],after:1})},
    {title:'換成 SB 拿 KK，LJ 有多常是 AA？',paragraphs:[
      '剛才說 LJ 拿 AA 約九成會加到 14bb，那看到 14bb 時有多常會遇到 AA？扣掉 SB 的兩張 K，把 LJ 從開池到 4bet 的頻率都算進來，約 11.6 組裡有 5.4 組 AA，占 46%。',
      'SB 再加到 28bb，已經能讓 LJ 出局，自己卻還有 8bb。這時 LJ 的 AQo、AJo 都棄牌。願意跟的 AKs 和 AJs 加起來只有約 1.4 組，AA 已經占跟注範圍的 79%。KK 被跟注時只有約 28% 勝率，為什麼還每次都加到 28bb？',
      '因為另外約四成的時候，SB 直接贏下現在這個 23bb 的底池。AQo 在翻牌前落後 KK，仍有機會翻到 A。加注既能讓這些牌放棄勝率，也能向剩下的 AKs、AJs 拿價值。算進兩種結果，加到 28bb 比只跟到 14bb 多約 0.16 獎金 EV。',
    ],comparison:replyCounts('SB 拿 KK 再加到 28bb，LJ 拿什麼跟？','KK',['AA','AKs','AJs','AQo','AJo'],
      [['棄牌',closing,'F'],['跟到 28bb',closing,'C']],
      '只列 LJ 已加到 14bb 的主要牌型。已扣掉 KK，按每手牌從開池到最後跟注或棄牌的頻率加權。',1)},
    {title:'能拿 76s 推，卻不能拿 AQo 跟，差別在哪裡？',explains:['bubble-seven-last-jack'],paragraphs:[
      'SB 面對 HJ 直接推到 36bb，AQo 估計有約 51% 勝率，幾乎每次都棄牌。AQs 約 53%，每次跟。兩手都還要補 28bb，跟輸都會出局。對手推牌裡有大量 A2s 到 A7s，這些牌確實被 AQ 壓制，卻不保證 AQo 已經足夠。',
      '76s 面對 16bb 可以再推，這次 HJ 還有機會棄牌。76s 不會擋到 AJo 這類加注後願意棄牌的組合，被強 A 跟注時還有機會做成順子或同花。直接面對全下，76s 就每次棄牌。兩個決定用的是不同的獲利來源。',
    ],range:range('SB 已加到 8bb，HJ 選 16bb 或 36bb',['pair-fu-11617-HJ-back-SB-R16','pair-fu-11617-HJ-back-SB-R36'],['加到 16bb','直接推 36bb'],'AQo')},
    {title:'AJo 已經投了 14bb 或 16bb，還能不能棄？',paragraphs:[
      'LJ 的 AJo 約 4% 先加到 14bb，HJ 的 AJo 約 6% 先加到 16bb。真的遇到 SB 再推，兩手都棄牌。LJ 補 14bb 爭 58bb，HJ 補 20bb 爭 74bb，籌碼打平點約 24% 和 27%。',
      'AJo 對兩段全下都有約 38% 勝率，算籌碼會很想跟。可是 LJ 棄牌還有 14bb，HJ 還有 22bb。兩個人都保有很好的進錢圈機會。這些能先加注、遇到全下再放掉的組合，同時解釋了前一步為什麼 SB 有空間推弱牌。',
    ],range:range('LJ 和 HJ 先 4bet，最後輪到自己跟注全下',[closing,'pair-pair-fu-11617-HJ-back-SB-R16-HJ-R36'],places,'AJo')},
  ],
  rule:'比較 4bet，先看平跟能留下多深的翻後空間，再看哪一方輸了會出局。AA 願意留下對手再推的機會，AJo 可以利用阻擋效應先加後棄。如果兩手都直接全下，會同時失去兩種不同的用途。',
});

const price=lesson(unit,'return-cover-refund',['@return-cover-refund','field-return-excess'],'cold-11617-CO-jam-back','9s9d',{
  title:'SB 加到 34bb，UTG 22bb、CO 24bb 和 BTN 32bb 各自在跟多少？',
  intro:'千人賽剩 152 人，SB 36bb，BB 34bb。前面一個人開到 2bb，SB 加到 34bb。還沒輪到 BB 時，這個尺寸可以讓 BB 出局。一旦 BB 棄牌，原開池者要付的價格卻會依自己的碼量改變。先把多出的籌碼退回去，再談哪些牌能跟。',
  sections:[
    {title:'CO 的 99，補的是 22bb',paragraphs:[
      'CO 24bb，SB 的 34bb 有 10bb 退回。兩家各出 24bb，還有棄牌的大盲和前注，最後底池 50bb。CO 已經放了 2bb，補 22bb 的籌碼打平點是 44%。',
      '換 UTG 22bb，SB 拿回 12bb，UTG 補 20bb 爭 46bb，打平要約 43.5%。BTN 32bb 則補 30bb 爭 66bb，打平要約 45.5%。這三個人一旦跟輸都出局，面對的 SB 卻會按開池位置推不同的牌。',
      '拿 99 來比，UTG 每次都棄，CO 約 36% 跟，BTN 約 77% 跟。但 CO 的 99 跟注比棄牌少約 0.10 獎金 EV。頻率和 EV 在這條很少發生的行動線上對不起來，可能有收斂誤差，不能把 36% 當成可靠的跟注目標。',
    ],range:range('剩 152 人，SB 加到 34bb，BB 棄牌，哪個位置能跟 99？',['cold-11617-UTG-jam-back','cold-11617-CO-jam-back','cold-11617-BTN-jam-back'],['UTG 22bb','CO 24bb','BTN 32bb'],'99',2),
      chart:chart('SB 加到 34bb，BB 棄牌。跟注要多少勝率才能打平籌碼？',()=>
        [['UTG',22],['CO',24],['BTN',32]].map(([seat,size])=>
          [seat+' '+size+'bb',+(100*(size-2)/(size*2+2)).toFixed(2)]),
        '開池方已經放了 2bb。最後的底池是兩份有效籌碼，加上大盲和前注各 1bb。這裡還沒有計入出局的代價。','call')},
    {title:'先看 SB 用什麼牌加到 34bb',paragraphs:[
      'SB 面對這三個位置，加到 34bb 的頻率都不到 1%。對 UTG，光是 AKo 就有約 5.9 組。對 CO，KJs 約有 3.5 組，還有 KTs 和 KQs。一樣拿到 AQ，你想對上哪一邊？',
      '遇到 AKo，兩家都只中一對 A 時，AQ 輸踢腳。換成 KJs，AQ 翻前靠 A high 領先。兩家都沒中對、也都沒做成順子或同花，AQ 就有機會直接贏。至於 SB 對 BTN，加到 34bb 的牌合計還不到一組。這些組合數只計入 SB 自己的加注頻率，還沒扣掉開池者的底牌。',
    ],range:range('同一位 SB 36bb，輪到他時哪幾手會加到 34bb？',['cold-11617-UTG-SB','ai30-SB','cold-11617-BTN-SB'],['UTG 開池','CO 開池','BTN 開池'],'KJs')},
    {title:'UTG 要補得最少，AQs 卻仍然棄牌',explains:['field-return-excess'],paragraphs:[
      '剩 152 人，SB 面對 UTG 開池直接加到 34bb，UTG 的 AQo、AQs 都不跟。換 CO 開池，同樣看到 34bb，AQo 約四分之三跟，AQs 幾乎每次跟。CO 遇到更多自己有機會壓制或領先的牌，這比兩邊的籌碼打平門檻只差約 0.5% 更值得注意。',
      '如果 SB 面對 UTG 只加到 4.5bb，UTG 的 AQs 約 98% 平跟，AQo 卻只有約 32% 平跟。往下一格，AJs 約 96% 平跟，AJo 全棄。這次不用承擔立即出局的風險，有位置和最大同花潛力都還能派上用場。',
    ],range:range('固定 UTG 22bb，對照 AQs 和 AQo',['cold-11617-UTG-back','cold-11617-UTG-jam-back'],['SB 加到 4.5bb','SB 加到 34bb'],'AQs')},
    {title:'BB 還沒棄，34bb 就是實際要面對的金額',paragraphs:[
      '往前到剩 160 人，BB 34bb 面對 SB 的 34bb。CO 開池，BB 拿 AQo 約 24% 跟。換 BTN 開池，BB 的 AQo 每次跟。如果原開池者也跟到底，這兩種情況最後能爭的主池跟邊池都不同。',
      'CO 只有 24bb，三家各出 24bb 加前注，主池 73bb，兩個盲位另爭 20bb。BTN 有 32bb，主池 97bb，邊池只剩 4bb。繼續之前還得看 SB 對誰推、開池者什麼牌會跟，不只是算 BB 對 SB 的單挑勝率。',
    ],range:range('剩 160 人，BB 先決定是否跟 SB 打光',['cold-11623-CO-jam-BB','cold-11623-BTN-jam-BB'],['CO 開池','BTN 開池'],'AQo')},
    {title:'SB 只加到 5bb，CO 的 99 反而很常推',paragraphs:[
      '回到剩 152 人，SB 只加到 5bb，CO 拿 99 約 85% 推回 24bb，其餘平跟，兩者的獎金 EV 相差不到 0.001。自己推還能讓 SB 棄牌，跟注全下就沒有這個機會。',
      '有哪些牌真的會棄？面對 CO 開池，從 Chip EV 到剩 152 人，SB 拿 KQo 加注但不全下的頻率從約 22% 提高到 49%。可是遇到 CO 推回 24bb，原本每次跟，接近泡沫卻幾乎都棄牌。它能擋住 KK、QQ、AK 和 AQ，卻不代表攤牌勝率足夠。',
      '再換 BTN 開池。SB 的 AJo 在剩 160 人約有九組先加注，其中不到兩組跟注全下。剩 152 人，先加注只剩約 2.7 組，卻幾乎全部能跟。要看實際會打光的牌，先把前一步選擇加注的比率乘回來。',
    ],range:range('剩 152 人，SB 先 3bet，面對 CO 或 BTN 推回來',['cold-11617-CO-catch','cold-11617-BTN-catch'],['CO 推 24bb','BTN 推 32bb'],'AJo')},
  ],
  rule:'看到超過自己碼量的加注，先等後面的人行動，再算退回多少、有沒有邊池。算完價格還要確認這個尺寸在對付誰，否則會把 UTG 和 BTN 面對的兩段全下當成一樣。',
});

export const againstSmall=[positions,unequal,price];
