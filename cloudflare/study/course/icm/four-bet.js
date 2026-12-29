import {callGroups,evidence,lesson,range} from './comparison.js';

const unit='core-icm-threebet';
const against=['ap-9765-BTN-BB-R2-R8-R16','ap-10246-BTN-BB-R2-R8-R16'];
const quarter=['剩 250 人','剩 180 人'];
const last=lesson(unit,'approach-five-ace-ten',['@approach-four-jacks','@approach-five-ace-ten'],against[1]+'-R32','AsTd',{
  title:'BTN 已經加到 16bb，面對 BB 最後一推，為什麼 ATo 還能棄牌？',
  intro:'BTN 32bb，BB 34bb。BTN 開到 2bb，BB 加到 8bb，BTN 再加到 16bb。BB 推到有效 32bb，BTN 只差 16bb 就能看到攤牌。剩 180 人，ATo 估計有約 34% 勝率，明顯高於籌碼打平門檻的 24.4%，卻每次棄牌。先從 BB 哪些牌願意再推開始。',
  evidence:['ap-11594-BTN-BB-R2-R8-R30','ai15-4bet'],
  sections:[
    {title:'BB 推 32bb，能直接贏 25.5bb',paragraphs:[
      'BB 已經放了 8bb，面前有 BTN 的 16bb、自己的 8bb、小盲和前注。再放 24bb，BTN 一棄牌，BB 就拿下 25.5bb。這個機會讓部分拿來 3bet 的弱牌，也能考慮再推。',
      '從剩 250 人到剩 180 人，BB 面對 16bb 的整體全下率都在四成左右。但拿 A5o 加到 8bb 後，遇到 16bb 推回去的比例從約 29% 提高到約 98%。AQo、QQ 這些牌也會推，BTN 不能看到 A5o 就把其他弱 A 都拿去跟。',
      '也別把阻擋效應當成唯一的選牌標準。剩 180 人，BB 的 K5o 和 K6o 都能擋住 KK，前者約 35% 推，後者卻幾乎全推。推相對於棄牌的獎金 EV，K5o 約少 0.013，K6o 約多 0.043。拿來比較的兩手牌，有時就在推與棄的邊界兩側。',
    ],range:range('BB 已加到 8bb，BTN 選擇 4bet 到一半',against,quarter,'A5o')},
    {title:'BTN 原本拿哪些 A 加到一半？',explains:['approach-five-folds'],paragraphs:[
      '先看 Chip EV。BTN 拿 ATo 面對 8bb，約 77% 直接推，只有 0.03% 加到 16bb。約 12 組 ATo 只剩 0.0036 組走到下一步。這時即使看到 BTN 整體跟注全下的頻率是 100%，也沒辦法從這張表讀出 ATo 怎麼打。',
      '剩 250 人，BTN 有約 7.3% 的開池範圍加到 16bb，剩 180 人只剩約 5.7%。乘回前一步，A9o 從約 6.7 組減到約四組，ATo 卻一直都有約五組會這樣打。遇到 BB 推，BTN 整體棄牌從約 32% 提高到 40%。',
      '把實際的組合攤開，會棄的牌從約 13.8 組減到約 12.7 組，能跟的牌卻從約 30 組縮到約 19 組。BB 估計對手會不會棄牌，要用已經看到 16bb 的那一刻當分母。',
    ],chart:evidence('approach-five-folds',2,'BTN 已經加到 16bb，遇到最後一次全下，還有哪些組合？',
      '加權組數先算 BTN 開池，再算 4bet 到 16bb，最後分成跟注和棄牌。')},
    {title:'ATo 的勝率提高，手上最後 16bb 的價值也提高',paragraphs:[
      'BTN 補 16bb 爭 65.5bb，籌碼打平點約 24.4%。ATo 對 BB 的估計勝率從約 30% 提高到 34%。但是 BTN 對 BB 的風險溢價也從約 9.3% 增加到 12.8%。這是開局前的對位資料，不能直接拿來替這一步算出精準的門檻。',
      '最後的選擇是保留 16bb 或冒出局風險。兩個階段 ATo 都幾乎每次棄牌，JJ 每次跟。剩 180 人，ATo 跟注比棄牌少約 0.22 獎金 EV。回到面對 8bb 的那一步，ATo 平跟或加到 16bb 卻都比直接棄牌略好。主動加注還能讓 BB 棄牌，最後跟注已經沒有這個機會。',
    ],range:range('BB 推回來了，BTN 的最後一次選擇',against.map(id=>id+'-R32'),quarter,'ATo')},
    {title:'剩 160 人，為什麼 16bb 的選項消失了？',paragraphs:[
      '同樣的 32bb 對 34bb，BB 改成從 2bb 加到 10bb，增加了 8bb。BTN 如果還有足夠籌碼，下一次至少也要再加 8bb，所以最小的 4bet 是 18bb。',
      '這份解只提供棄牌、跟注和全下。BTN 沒有先加到一半再棄牌的路，BB 也就沒有再推一次讓對手棄牌的空間。比較不同階段的 5bet 頻率前，先確認還有沒有這個選項。',
    ],range:range('同一桌 BTN 32bb，面對 BB 加到 8bb 或 10bb',['i25a-BTN-BB3','t10246-BTN-BB3','t11623-BTN-BB3','t11617-BTN-BB3'],['250 人 · 8bb','180 人 · 8bb','160 人 · 10bb','152 人 · 10bb'],'ATo')},
    {title:'換 BB 面對直接全下，先回到自己的 3bet 範圍',explains:['approach-four-jacks','approach-four-short'],
      paragraphs:[
      '全桌 30bb，BTN 直接推回來，BB 已經 3bet 的牌從 Chip EV 約 56% 跟，到剩 160 人只跟約 29%。JJ 在剩 160 人到這裡仍然會跟，卻只剩約半組先加到 8bb。剩 152 人，JJ 甚至幾乎都沒先加到 10bb。',
      '再看 BB 只有 15bb、BTN 20bb 的桌子。K5o 先加到 4.5bb 再遇到推，剩 152 人估計已經有約 40% 勝率，還是棄牌。保留下來的 10.5bb 仍有機會撐進錢圈。換 TT，面對全下每次跟，但只有約 6% 先加到 4.5bb，約 92% 面對 2bb 就直接推了。',
    ],chart:evidence('approach-four-jacks',1,'全桌 30bb，BB 拿 JJ 對 BTN 選擇 3bet 且沒有直接全下的組數',
      'JJ 總共六組。到最後一個階段幾乎沒有走這條線，不能把缺少後續決定解讀成全棄。')},
  ],
  rule:'加注到一半，還有足夠籌碼可以棄牌繼續打。先估對手有多少組真的會再推，再比較跟注和留住剩餘籌碼的獎金價值。不能拿前面已經投入多少替最後一步做決定。',
});

const buttons=['fu-11564-cold-BTN-R12','fu-11564-cold-BTN-R30'];
const callKings=['ap-11564-BTN-BB-R2-R10-R30','response-11564-cold-jam'];
const equal=lesson(unit,'bubble-cold-fives',['@bubble-cold-fives','third-fourbet-induce','third-fourbet-queen'],buttons[0],'5s5d',{
  title:'CO 開池、BTN 3bet，遇到 4bet，55 和 A4s 各靠什麼推回去？',
  intro:'千人賽剩 152 人，全桌 30bb。CO 開到 2bb，BTN 加到 6bb，兩盲都棄牌。CO 加到 12bb，BTN 的 55 和 A4s 幾乎每次推。CO 一開始就推 30bb，BTN 卻兩手都棄。兩條路要打光都得再放 24bb。除了 CO 用的範圍不同，還有一個關鍵差別，BTN 能不能讓 CO 棄牌？',
  evidence:['fu-9648-cold-BTN-R11','fu-11594-cold-BTN-R10','cold-11564-cold-CO'],
  sections:[
    {title:'先把 BTN 原本拿來加注的牌找出來',paragraphs:[
      'BTN 拿 55 只有約 12% 先加到 6bb，A4s 約 23%，AJo 約 13%，QQ 每次加。換成組合，55 約 0.74 組、A4s 約 0.91 組、AJo 約 1.58 組，QQ 有完整六組。',
      '所以真正能走到這裡的 55 和 A4s，加起來不到兩組。反過來，QQ 雖然遇到 12bb 只有約七成推，實際推的組合卻比它們多得多。先看這個差距，才不會把偶爾出現的全下當成主要策略。',
    ],range:range('BTN 第一次行動，哪些牌會加到 6bb？',['cold-11564-CO-BTN'],['CO 開 2bb'],'55')},
    {title:'A4s 擋住 AA，55 卻沒有擋到任何一組 AA',explains:['bubble-cold-pushed','third-fourbet-induce'],
      paragraphs:[
      'CO 加到 12bb，BTN 拿 A4s 推，CO 的 AA 從六組降到三組，AKs 從四組降到三組。算進所有會棄、會跟的牌，A4s 約能讓對手棄牌 61%，55 約 55%。這是 A4s 拿來詐唬的好處。',
      '可是被 CO 的強 A 跟注，A4s 通常踢腳落後。55 碰到 AK、AQ，還是已經有一對。CO 的 ATo、A9s 合計約 5.69 組會先加到 12bb 再棄。55 一組都沒擋到，讓這兩手棄牌，就能打掉兩張都有機會反超自己的高牌。',
    ],chart:evidence('bubble-cold-pushed',1,'BTN 用不同手牌推回 30bb，CO 估計有多常棄牌？',
      '每一列都扣掉 BTN 的兩張牌。棄牌率能解釋其中一部分，還要比較被跟時的表現與平跟的價值。')},
    {title:'真的遇到 CO 推滿，兩手都不跟',explains:['third-fourbet-queen'],paragraphs:[
      'CO 直接推到 30bb，BTN 補 24bb 爭 62.5bb。現在沒有機會再讓任何一手 A 棄牌，55 和 A4s 都放棄。QQ 卻每次跟。拿 55 或 A4s 跟注，比棄牌少超過 2 個獎金 EV 單位。AQo 雖然也有約四分之三棄牌，跟注卻比棄牌略高約 0.006，這個差距可能來自收斂誤差。',
      '同樣的比較，剩 250 人，BTN 先加到 5.5bb，CO 加到 11bb，A4s 約 82% 推，剩下平跟。剩 160 人，BTN 先加到 5bb，CO 再加到 10bb，AQo 約四分之三平跟，面對 30bb 則只跟約 18%。這些牌的共同點，是有位置、還能選擇再加注時，價值都比只能跟注全下高。',
    ],range:range('剩 152 人，BTN 加到 6bb 以後，CO 給兩種選擇',buttons,['CO 加到 12bb','CO 推 30bb'],'55')},
    {title:'同樣是 BTN 拿 KK 推 30bb，被跟注時怎麼只剩 37% 勝率？',paragraphs:[
      '先回想自己開池的情況。BTN 開到 2bb，BB 加到 10bb，BTN 拿 KK 全下。扣掉兩張 K，BB 還有約 4.6 組 QQ 和八組 AK 會跟。對上整段跟注範圍，KK 約有 57% 勝率。',
      '這手牌是 CO 先開到 2bb，BTN 加到 6bb，CO 再加到 12bb。CO 拿 QQ 幾乎都直接推了，AKo 也約九成直接推。願意先加到 12bb 再跟注全下的牌裡，AK 只剩約 2.6 組，AA 卻還是六組。這次 KK 被跟注，只剩約 37% 勝率。',
      '難道 KK 就不用推了嗎？CO 還是有約六成會棄牌，這時 BTN 直接贏下 20.5bb。剛才的 ATo、A9s 棄牌，KK 就不必擔心翻牌出 A。算進 CO 願意跟的 AK 和 AQ，推比平跟多約 0.031 獎金 EV，KK 約 98% 推。',
      '換成 AA，CO 只剩一組 AA。把所有會跟注的牌加起來，也只有約 4.2 組。BTN 這時反而有約 82% 只平跟。補 6bb 就能打 26.5bb 的底池，兩邊各剩 18bb。CO 拿 ATo、A9s 原本都會對全下棄牌。現在就算翻牌出 A，CO 中頂對，BTN 也中了暗三條，還有機會再拿價值。',
    ],range:range('BTN 推 30bb，對手分別是 BB 和 CO，先看 AKs',callKings,['BB 補 20bb','CO 補 18bb'],'AKs',0),
      comparison:callGroups('BTN 拿 KK，兩種情況下有幾組牌會跟？','KK','對手',
        [['BB',callKings[0]],['CO',callKings[1]]],[['AA',['AA']],['AK',['AKs','AKo']]],
        'BB 先 3bet 到 10bb，CO 則是先 4bet 到 12bb。兩列都扣掉 KK，最後一欄包含前兩欄和其他會跟注的牌。',1)},
    {title:'最後換 CO 拿 AQ，能不能擋掉足夠的強牌？',paragraphs:[
      'CO 已加到 12bb，BTN 推到 30bb。CO 的 AQs 每次跟，AQo 只約 3.5% 跟。扣掉各自手牌後，BTN 的 AA、KK、QQ、AKo、AKs 組數幾乎一樣。這一次差別很難用擋住哪幾手牌解釋。',
      '真正的差距還有同花潛力。兩手遇到 AK 都可能被壓制，AQs 多了靠最大同花反超的機會。再回到前一步，CO 約只有 1.15 組 AQs、0.77 組 AQo 先加到 12bb，不能直接用四組和十二組去估 BTN 被跟注的頻率。',
    ],range:range('CO 加到 12bb 後，面對 BTN 最後一次全下',['response-11564-cold-jam'],['CO 補 18bb'],'AQs')},
  ],
  rule:'A4s 靠阻擋效應讓對手多棄，55 被兩張高牌跟注還有不錯的攤牌價值。拿 KK 想打光，先查對手願意跟的 QQ 和 AK，有多少在前一步已經用別的尺寸全下了。即使最後都選擇推，能向較弱的牌拿多少價值也會很不一樣。',
});

const co=['fu-9572-cold-CO','fu-9524-cold-CO','fu-11588-cold-CO','cold-11601-cold-CO'];
const order=['250 人','180 人','160 人','152 人'];
const pressure=lesson(unit,'core-coverage-king',['third-fourbet-cover','third-fourbet-nines','third-fourbet-ace-nine','@field-return-ace-seven'],co[3],'KsTd',{
  title:'CO 跟 BTN 誰蓋住誰，怎麼改變 4bet 和跟注全下的邊界？',
  intro:'先看 CO 40bb、BTN 20bb。CO 開到 2bb，BTN 加到 4.5bb，兩盲棄牌。剩 250 人，CO 的 KTo 每次棄牌。剩 152 人，走到這裡的 KTo 卻每次加到 20bb。再把兩家換成 CO 24bb、BTN 32bb，看原本能靠碼量施壓的牌還剩哪些。',
  sections:[
    {title:'KTo 每次開池，變的是尺寸',paragraphs:[
      '這桌 CO 有 40bb，身後 BTN 20bb、SB 10bb、BB 15bb。CO 只要開到 20bb，就能讓每個對手面臨全下。剩 250 人和 180 人時，KTo 十二組都開到 2bb。',
      '剩 160 人，開到 2bb 的 KTo 約 6.8 組，另 5.2 組開到 20bb。剩 152 人，這個分配改成 2.8 組和 9.2 組。只看第一種尺寸，會以為泡沫前 KTo 開始棄牌。兩個尺寸加起來，十二組從頭到尾都在開池範圍裡。',
    ],range:range('CO 40bb 第一次行動，對照 KTo 的兩種開池尺寸',['t9572-CO','t9524-CO','t11588-CO','t11601-CO'],order,'KTo')},
    {title:'只看開到 2bb 的 KTo，碰到 3bet 怎麼辦？',paragraphs:[
      '如果 BTN 加到 4.5bb，剩 250 人和 180 人時，CO 幾乎每次都棄掉 KTo。剩 160 人，卻有約 95% 會推到 20bb，剩 152 人更是每次都推。',
      'CO 打光輸了還有 20bb，換成 BTN 輸就會出局。從剩 250 人到 152 人，CO 對 BTN 的風險溢價從約 4.7% 降到 2.6%，BTN 對 CO 卻從約 7.2% 增加到 16%。KTo 擋住部分 KK、TT、AK，能再多打掉一些牌，但這兩個階段扣牌前後，對手的棄牌率都只差約 2%。光憑這點，解釋不了 KTo 從全棄變成全推。',
      '打掉的是哪些牌？剩 152 人，BTN 拿 KQo 約 72% 加到 4.5bb，A5s 約 67%，這兩手遇到 20bb 都棄牌。CO 用 KTo 能讓原本壓制自己的 KQo 棄牌。實戰如果對手很少用這些牌加注，看到他 3bet 就要重新評估直接贏下底池的機會。',
    ],range:range('固定 CO 40bb，BTN 都加到 4.5bb，觀察 KTo',co,order,'KTo')},
    {title:'CO 只加到 9bb，BTN 的 A9s 就有再推的機會',paragraphs:[
      '剩 152 人，CO 面對 4.5bb，約 16% 加到 9bb，約 19% 直接加到 20bb。BTN 的 A9s 遇到 20bb 每次棄牌，遇到 9bb 卻約九成推，剩下平跟。',
      'BTN 的 A9s 擋到部分強 A。遇到 9bb，再推還有機會打掉 CO 的弱牌，獎金 EV 比棄牌高約 0.044。遇到 20bb，只能跟注攤牌，跟注比棄牌少約 0.26。從對手亮出來的牌推估這個差別時，別忘了 4bet 後棄牌的組合根本不會攤牌。',
    ],range:range('BTN 20bb 的 A9s，面對 CO 40bb 兩種 4bet',['fu-11601-cold-BTN-R9','fu-11601-cold-BTN-R20'],['CO 加到 9bb','CO 加到 20bb'],'A9s')},
    {title:'換成 BTN 32bb 蓋住 CO 24bb，先比較 A7s',paragraphs:[
      '這一桌，剩 250 人 BTN 加到 6bb，CO 再加到 12bb。A7s 在走到這裡時約 96% 平跟，但原本只有約 0.27 組先加到 6bb。剩 180 人開始，BTN 加到 4.5bb，CO 再加到 9bb，A7s 約四組都先加注，面對 9bb 約 97% 推。',
      '換到剩 152 人，A7s 對 CO 的 9bb 估計只有約 33% 勝率，還是九成推。現在 BTN 推輸有 8bb 可以留，CO 卻要決定是否拿剩下的 15bb 冒出局風險。兩邊誰更能承擔最後一推，已經和前一桌相反。再看 JJ，剩 180 人幾乎每次推，剩 152 人平跟增加到 42%。這時候推比跟只多約 0.004 獎金 EV，而 AA 幾乎都平跟，留下 CO 的弱牌打翻後。',
    ],range:range('BTN 32bb 遇到 CO 再加注，對照 A7s',['fu-9765-cold-BTN-R12','fu-10246-cold-BTN-R9','fu-11623-cold-BTN-R9','fu-11617-cold-BTN-R9'],order,'A7s')},
    {title:'CO 直接推 24bb，BTN 的 99 為什麼還能跟？',explains:['third-fourbet-cover'],paragraphs:[
      '剩 180 到 152 人，BTN 已經 3bet 的 99 面對 24bb 都會跟。扣掉 99，CO 推牌裡比它小的對子從約 26 組減到 12 組，TT 以上的對子卻都約 24 組。這部分變化其實不利於 99。',
      '同一段時間 BTN 對 CO 的風險溢價從約 8.5% 降到 4.8%，CO 對 BTN 則升到約 15%。BTN 承擔的獎金壓力變小，整體跟注率反而從約 39% 降到 34%。回到前一步，BTN 的 99 拿來 3bet 的比例從約 93% 減到 48%。99 走到最後都會跟，能走到這裡的組合卻少了將近一半。只看跟注率，很容易誤以為 BTN 是因為獎金壓力增加才少跟。',
      '同桌從 Chip EV 換到剩 250 人，這個誤會更明顯。BTN 加到 6bb 的牌從約 58 組增加到 151 組。再遇到 CO 推 24bb，跟注率從約 72% 降到 54%，真正會跟的牌卻從約 41 組增加到 81 組。像 88 兩次都願意跟注全下，但原本大部分直接推，現在幾乎都先加到 6bb。光這一對就多了將近六組。',
    ],range:range('CO 24bb 直接全下，BTN 跟輸仍有 8bb',['fu-10246-cold-BTN-R24','fu-11623-cold-BTN-R24','fu-11617-cold-BTN-R24'],order.slice(1),'99')},
  ],
  rule:'碰到 CO、BTN 互相加注，先排出誰輸了會出局，再分清楚是自己可以推，還是只能跟。同樣看到 9bb，前一步有幾組進來、推輸還剩幾個盲注，都會改變那一格應該怎麼讀。',
});

export const fourBet=[last,equal,pressure];
