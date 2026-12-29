import {actionsTable,callGroups,evidence,handsTable,lesson,line,mixed,range,short,stages} from './comparison.js';

const unit='core-icm-bb';
const evenHJ=['ap-7979-HJ-BB-R2','i25-BB-HJ','t10237-BB-HJ','t11594-BB-HJ','i15-BB-HJ'];

const one=lesson(unit,'core-bubble-one-blind',['approach-blind-nine','bubble-defend','approach-boundaries-king'],'t11601-BB-HJ','Ts9s',{
  title:'HJ 都開了 29%，大盲為什麼一桌平跟七成，另一桌只跟一成？',
  intro:'千人賽剩 152 人，HJ 開到 2bb，CO、BTN 和 SB 都棄牌。第一桌八人都是 30bb，HJ 開約 28.8%。第二桌 HJ 有 25bb、BB 有 15bb，HJ 開約 28.6%。兩桌大盲補 1bb 就能看翻牌，為什麼防守範圍卻差這麼多？',
  sections:[
    {title:'從 Chip EV 往後找，什麼時候開始差這麼多？',paragraphs:[
      '只算籌碼，兩桌 BB 都有約七成平跟。剩 250 人，兩桌都降到五成左右。到了剩 180 人，30bb 桌開始多跟，15bb 大盲卻降到約 22%。剩 152 人時，全桌 30bb 的大盲平跟約 69%，15bb 的大盲只剩約 11%。',
      '先看跟完後的籌碼。翻牌底池都是 5.5bb。第一桌有效後手 28bb，第二桌只有 13bb，差不多是底池的 2.4 倍。第二桌只要打兩次比較大的下注，就容易把剩下的籌碼放完。大盲沒位置，遇到壓力不一定有機會把原本的 equity 都實現出來。',
    ],comparison:actionsTable('固定 HJ 開到 2bb，BB 15bb 從哪裡開始少跟？',line(short,'BB-HJ'),stages,
      [['平跟','call'],['3bet','raise'],['全下','jam'],['棄牌','fold']],'這張表只看盲位短碼的桌子，HJ 固定 25bb。')},
    {title:'打光的代價，兩桌也不一樣',paragraphs:[
      '全桌 30bb，兩家打光的風險溢價都約 13.9%。第二桌 BB 對 HJ 約 17.6%，HJ 對 BB 卻只有 3.6%。HJ 輸了還剩 10bb，BB 輸了就出局。小盲也只剩 10bb，現在把 15bb 拿去冒險，可能比他更早出局。風險溢價衡量的是兩家打光時，計入獎金後打平所需的 equity 比只算籌碼時高多少。補 1bb 後還能再決定，不能把 17.6% 直接加在 18.2% 上。',
      '從實際範圍看，對稱碼量時 JTo、T9o、K9o 都能平跟。換成 15bb，三手幾乎全棄。T9s 還能跟，JTs 則約 99% 直接推。光看 JTo、T9o、T9s 和 JTs，原本四手都平跟，現在卻有的棄、有的跟、有的推。',
      '看平跟本身的價值。15bb 的 T9o 平跟比棄牌少約 0.055 GTOW EV，T9s 卻多約 0.031。JTs 平跟和推都多約 0.090，兩者只差約 0.0005，可能有收斂誤差。推的頻率雖然很高，改成平跟也沒少賺多少。',
    ],range:range('剩 152 人，兩桌 HJ 都開約 29%，BB 怎麼回應？',['i15-BB-HJ','t11601-BB-HJ'],['BB 30bb','BB 15bb'],'T9s')},
    {title:'對稱碼量能跟回來，連 96o 都有機會',explains:['approach-boundaries-king'],paragraphs:[
      '30bb 桌剩 160 人和 152 人，BB 較小的 3bet 都是 10bb。96o 從平跟比棄牌少約 0.0046，變成多約 0.0013 GTOW EV。到剩 152 人時，它有約 77% 平跟，還有約 23% 加到 10bb。兩個選項其實只差約 0.00005。',
      '這手很接近分界，換成 LJ 開池就不再平跟。反過來，65o 對這兩個位置都是全跟。96o 的兩張牌都比較大，卻比 65o 難連成順子，還容易在中 9 時遇到更好的踢腳。光靠點數大小沒辦法畫出 BB 的防守下緣。',
      '回到 15bb 的大盲。面對 UTG+1 開到 2bb，87s 的攤牌勝率比 K9o 低，卻能用兩張底牌一起做順子或同花。87s 每次都平跟，比棄牌多約 0.014 GTOW EV。換成 K9o，平跟反而少約 0.037，每次都棄牌。',
    ],range:range('固定 30bb，BB 對 HJ 的 96o 從什麼時候能跟？',evenHJ,stages,'96o')},
    {title:'15bb 少了這麼多平跟，全下也會一起變少嗎？',explains:['bubble-defend'],paragraphs:[
      '把開池者換成 UTG 45bb。剩 152 人，BB 平跟只剩約 10%，直接全下卻還有約 8%，和 Chip EV 幾乎一樣。看裡面的牌就有差別了。44 從剩 180 人每次都推，到剩 152 人每次都跟。TT 仍然每次都推。',
      '拿 44 或 TT 推，估計 UTG 都有約七成二會棄牌。被跟的時候，TT 卻還有約五成 equity，44 只剩約 36%。兩手都能讓 UTG 以相近的頻率棄牌，被跟注後出局的風險卻不一樣。越靠近泡沫，這個差距越難忽略。',
    ],chart:evidence('bubble-defend',5,'BB 15bb 推回去，UTG 會棄多少？跟注時 BB 還有多少 equity？',
      '前兩條看 UTG 開池後有多常棄牌。後兩條只看 UTG 跟注時，BB 還有多少 equity。')},
  ],
  rule:'開池率和跟注價格相同，還要看跟完剩幾倍底池、誰能讓誰出局。先從不同花的邊緣牌減少平跟，再把原本會推的牌依被跟時的 equity 分開。不能用整體平跟的降幅直接縮減全下範圍。',
});

const six=['fu-10246-UTG-BB-R6','fu-11623-UTG-BB-R6','fu-11617-UTG-BB-R6'];
const strong=lesson(unit,'approach-cover-queens',['approach-cover-jack-ten','approach-blind-shove','approach-boundaries-deuce'],
  't11617-BB-UTG','QsQd',{
  title:'BB 蓋住開池者，為什麼 QQ 開始只跟，JTs 也不再推？',
  intro:'千人賽，BB 34bb。UTG 有 22bb，CO 有 24bb。不管是哪一位開到 2bb，BB 推回去都能讓他面臨出局。剩 180 人到剩 152 人，他們的出局壓力還越來越高。可是面對 UTG，QQ 開始常常只跟。面對 CO，原本拿去推的 JTs 也幾乎不推了。',
  sections:[
    {title:'對手怕打光，第一步就可能把弱牌棄掉了',paragraphs:[
      '跟 UTG 打光，BB 的風險溢價從約 6.9% 降到 3.7%，UTG 卻從約 12.6% 升到 15.4%。這時先看 UTG 的第一步。他在最前位，桌上其餘七家全比他深，能開的牌一路縮到約一成。',
      'BB 拿 QQ，先把兩張 Q 從對手的範圍扣掉。剩 180 人，AA、KK、AK 占 UTG 開池範圍約 17%，剩 152 人已接近 27%。AA、KK 本來就領先 QQ，AK 還有兩張高牌可以反超。UTG 的 88 原本每次都開，現在只開約 38%。QQ 加注想拿價值的牌，有些在輪到大盲前就已經棄掉了。',
    ],range:range('UTG 22bb 開到 2bb，固定 BB 34bb 看 QQ',line(mixed,'BB-UTG'),stages,'QQ')},
    {title:'QQ 多跟，邊界上的 K8o 也多跟',explains:['approach-cover-queens'],paragraphs:[
      'BB 的 QQ 從剩 180 人完全不平跟，到剩 152 人有約 76% 平跟。K8o 則從約 37% 平跟升到約 88%。同樣多跟，兩手的考量不同。',
      'QQ 跟注能留住自己領先的中對和大牌，避免一加注就讓對手的範圍更集中在最上面。K8o 則是跟注成本只有 1bb，即使打輸 22bb 還能留下 12bb。和自己一旦打輸就會出局的短碼大盲相比，比較有能力用便宜的價格看翻牌。',
      '這兩次 BB 都能加到 6bb。剩 180 人，拿 QQ 加注比平跟多約 0.073 獎金 EV。剩 152 人，兩個行動只差不到 0.001。想知道 QQ 加注的好處少在哪裡，要再回到 UTG，看他會用哪些牌繼續。',
    ],chart:evidence('approach-cover-queens',3,'BB 拿 QQ，對手開池裡有多少是 AA、KK、AK？',
      '先扣掉大盲手上的兩張 Q，再用各手的開池頻率加權。這張圖只看 UTG 已經開池的範圍。')},
    {title:'UTG 的平跟率提高了，QQ 能拿價值的牌卻變少了',paragraphs:[
      'BB 加到 6bb，UTG 補 4bb 就能看 13.5bb 的底池，後手還有 16bb。從剩 180 人到 152 人，UTG 整體平跟的頻率從 24% 升到 34%。照這樣看，QQ 似乎更有理由加注。',
      '先挑出 88。剩 180 人時，六組都開，遇到 6bb 約 28% 平跟，留下約 1.7 組。剩 152 人，88 的平跟率提高到 68%，但一開始只開 38%。六組乘上 38%，再乘上 68%，最後只剩約 1.6 組。平跟率變成兩倍多，組數反而少了一點。',
      '現在固定 BB 拿 QQ。扣掉這兩張 Q，UTG 原本會開到 2bb 的牌從約 168 組減到 105 組。平跟率從約 25% 增加到 32%，真正跟到 6bb 的牌卻從約 41 組減到 34 組。這裡面，88 到 JJ 少了兩組多，AA 和 KK 合計反而多了將近一組。QQ 對平跟範圍的估計勝率也從約 65% 降到 60%。',
      'AQ 和 AJ 合計都還有六組左右會跟，但最後那桌幾乎都是 AQs、AJs。AQo 有約 99% 棄牌，AJo 每次都棄。實戰遇到把不同花 AQ、AJ 也拿來跟注 3bet 的對手，QQ 加注才更有機會向這些較弱的牌拿價值。',
    ],range:range('UTG 開到 2bb，BB 加到 6bb。先看 88，再比較 AQo 和 AQs',six,['剩 180 人','剩 160 人','剩 152 人'],'88'),
      comparison:callGroups('BB 拿 QQ，UTG 有幾組牌會跟到 6bb？','QQ','階段',
        six.map((id,i)=>[['180 人','160 人','152 人'][i],id]),
        [['88 到 JJ',['88','99','TT','JJ']],['AQ、AJ',['AQs','AQo','AJs','AJo']],['AA、KK',['AA','KK']]],
        '扣掉 BB 的兩張 Q，按 UTG 先開池再平跟的頻率加權。最後一欄還包含其他平跟的牌，沒有計算 4bet。',1)},
    {title:'面對 CO，JTs 原本是可以直接推的',paragraphs:[
      '換成 CO 開池。剩 250 人和 180 人，BB 拿 JTs 幾乎每次都推到 24bb。到了剩 160 人和 152 人卻幾乎不推。特別比較剩 180 人和 152 人，兩次 BB 都可以加到 6bb，這次能把尺寸固定下來。',
      '扣掉 JTs，CO 開池裡的 TT 以上、AK、AQ 從約 18% 增到 24%。即使 CO 更怕出局，BB 要打掉的弱牌也可能在開池以前就已經少了。原解推比平跟從多約 0.014，變成少約 0.017 GTOW EV。看頻率像是從全推變成全跟，兩個行動的 EV 其實沒有差很多。',
    ],range:range('CO 24bb 開到 2bb，BB 的 JTs 有沒有繼續全下？',line(mixed,'BB-CO'),stages,'JTs')},
    {title:'這一推能打掉多少壓制自己的牌？',paragraphs:[
      'BB 拿 JTs，最想打掉的牌包括 QTo。兩家都中 T 時，Q 就比 J 大。剩 180 人，扣掉 BB 的 T，CO 還有九組 QTo 會開，遇到全下都棄。到了剩 152 人，CO 開池的 QTo 按頻率加權，已經不到半組。BB 推回去少了八組以上原本能打掉的牌。',
      '再看 CO 會跟的牌。拿 AQo，剩 180 人時每次都跟，剩 160 人約 94% 跟，剩 152 人只跟約 35%。大盲拿 JTs，被跟時估計的 equity 卻從約 34% 降到 32%。剩 152 人的 BB 只有 0.6% 直接推，這條線很少出現，CO 拿 AQo 跟注比棄牌少約 0.278 GTOW EV，混合頻率可能有收斂誤差。',
      '換回剩 180 人，T9s 有沒有一樣想推？T9s 和 JTs 都擋到三組 TT，卻只有 JTs 還能擋住三組 JJ。T9s 每次都平跟，推反而少約 0.006 GTOW EV。記得看同花連張擋掉哪些會跟注的口袋對，別直接把 JTs 的打法套到 T9s。',
    ],range:range('CO 開到 2bb，面對 BB 推到 24bb 的回應',['fu-10246-CO-BB-R24','fu-11623-CO-BB-R24','fu-11617-CO-BB-R24'],stages.slice(2),'AQo')},
    {title:'如果兩邊都 30bb，還要看換了哪些尺寸',explains:['approach-blind-shove','approach-boundaries-deuce'],paragraphs:[
      '對稱碼量那桌，剩 180 人到 160 人，BB 對 CO 的全下率從約 0.7% 增到 1.2%，對 BTN 卻從 3.7% 降到 0.8%。面對 BTN，TT 和 JTs 原本都常推，剩 160 人幾乎都不用全下。兩個開池位置不能套同一個變化方向。',
      '再看 UTG+1 開池，BB 的 A2o 到剩 160 人時約 99% 加到 10bb，剩 152 人這個尺寸改成 7bb，再加注只剩約一成。剩 160 人拿 A2o，加到 10bb 還能留下 20bb。若為了省去被再加注的麻煩而直接推，反而比棄牌少約 0.325 GTOW EV。想靠 A 的阻擋效應讓對手棄牌，也要選對尺寸。',
      '再看同一桌的 A5o。剩 160 人，拿它加到 10bb 比棄牌多約 0.027，還比 A2o 加注更賺，為什麼 A5o 卻只跟？因為平跟比棄牌多約 0.033，比加到 10bb 還多約 0.005。遇到 UTG+1 的 A4s，A5o 和 A2o 中了 A，踢腳剛好一手贏、一手輸。A5o 較有機會向小 A 拿價值，放棄平跟就比較可惜。',
    ],chart:evidence('approach-blind-shove',1,'全桌 30bb，BB 面對 CO 與 BTN 的直接全下率',
      '兩組都先看剩 180 人再看剩 160 人。這裡只列直接全下，還要回到範圍圖找較小的 3bet。')},
  ],
  rule:'大盲能讓對手出局，先看他的開池範圍已經縮了多少。拿 QQ，想知道有幾組比較小的對子會跟到 6bb，要把開池率和平跟率乘起來。拿 JTs 想推，先確認 QTo 這種能打掉的牌還有沒有開池。',
});

const openers=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const versus=(id,positions=openers)=>positions.map(p=>id+'-BB-'+p);
const midway=lesson(unit,'core-stage-one-more',['@field-defence-six-four','field-defence-eights','field-defence-jack'],
  't10200-BB-BTN','4s3d',{
  title:'賽事還有一半，大盲從哪裡開始少跟？換到後位開池，還能不能跟？',
  intro:'千人賽只打掉一半的人，全桌 30bb。BTN 開到 2bb，BB 的 74o 已經每次棄牌，點數更小的 43o 卻還能每次都跟。這些不同花小牌都只需要補 1bb，為什麼先放掉的會是 74o？再把 BB 換成 15bb，連面對哪一個位置該多守也會跟著變。',
  sections:[
    {title:'先把桌況固定，找到平跟開始不划算的地方',paragraphs:[
      '打 Chip EV，BB 對 BTN 的最小加注約 10% 棄牌。剩 750 人已經約 16%，剩 500 人約 19%，剩 250 人超過四分之一。74o 剛好在剩 750 人幾乎全跟，剩 500 人全棄。',
      '只看翻前攤牌，74o 對 BTN 開池範圍估計約 32.9% equity，43o 只有 32.4%。但 43o 點數相連，翻牌遇到 5、6 有機會兩頭聽順，遇到 A、2 也能靠 5 補順。74o 的兩張牌隔得比較遠，能一起參與的順子組合比較少。',
      '原解 43o 平跟比棄牌多約 0.013 GTOW EV，74o 少約 0.002。把 74o 換成 74s，平跟又多約 0.16。差距最明顯的是有沒有同花，點數稍微高一點，未必比較容易把原本的勝率打出來。',
    ],range:range('全桌 30bb，BB 面對 BTN 的 2bb',['ap-7979-BTN-BB-R2','t10261-BB-BTN','t10200-BB-BTN','i25-BB-BTN'],['Chip EV','剩 75%','剩 50%','剩 25%'],'74o')},
    {title:'同樣只跟 1bb，面對 CO 能跟，面對 BTN 卻不能跟',paragraphs:[
      '換一桌，CO 40bb、BTN 20bb、SB 10bb、BB 15bb。還剩 750 人，64o 面對 CO 每次都跟，面對 BTN 每次都棄。到了剩 500 人，這個差別還在。',
      'CO 可以直接加到 20bb，BTN 可以直接加到 15bb。剩 750 人，CO 的手牌裡約 8% 直接推、21% 開到 2bb。BTN 卻有約 24% 直接推，只剩約 14% 開到 2bb。扣掉 64o，TT 以上占這兩段最小加注的比例分別約 11% 和 16%。面對 BTN 的 2bb，真正要打的範圍反而更集中在強牌。',
    ],range:range('BB 15bb，比較剩 750 人和 500 人時的防守',['t10275-BB-CO','t10275-BB-BTN','t10260-BB-CO','t10260-BB-BTN'],['CO 75%','BTN 75%','CO 50%','BTN 50%'],'64o')},
    {title:'換成口袋對，還要看全下能打掉多少高牌',explains:['field-defence-sixes'],paragraphs:[
      '同一桌剩 750 人，BB 拿 66，對 UTG 45bb 開池幾乎都跟，換到 UTG+1 50bb 開池卻幾乎全推。對 UTG 推比跟少約 0.006，對 UTG+1 推比跟多約 0.073 GTOW EV，換成 LJ 或 HJ 差距又更大。',
      '換回對稱碼量 30bb，這次看 88。面對 UTG，推比跟少約 0.244，面對 HJ 接近打平，到了 CO 又是推多約 0.181。拿 88 時，99 以上占 HJ 開池約 10%，到 CO 降到約 8%。對手會用更多兩張高牌開池，能打掉這些牌，88 就省去了翻後被反超的風險。',
      '剩 500 人時，88 面對 UTG 開池，直接推比棄牌多約 0.275 GTOW EV，平跟卻比棄牌多約 0.460。所以 88 推雖然能賺，還是比平跟少約 0.185。',
    ],range:range('剩 750 人，30bb 對稱碼量，88 從哪一個位置開始常推？',versus('t10261',openers.slice(0,5)),openers.slice(0,5),'88')},
    {title:'輪到自己有 34bb，對手剩多少決定你推多大',explains:['field-defence-jack'],paragraphs:[
      '最後換 HJ 38bb、CO 24bb、BB 34bb 那桌。剩 750 人，BB 拿 AJo 對 HJ 開池約八成平跟，換成 CO 開池就每次推到 24bb。前者要冒 34bb 的風險，後者輸了還有 10bb。',
      '看推相對平跟的獎金 EV，對 HJ 少約 0.172，對 CO 多約 0.122。這桌 HJ 開約 28%，CO 開約 34%，加上這一推不用放進最後 10bb，兩個條件一起讓全下更有吸引力。等到對手能選 2bb 和直接全下兩段開池，就要像剛才的 64o 那樣，先把兩段分開。',
    ],comparison:handsTable('剩 750 人，BB 34bb 對兩個位置有多常直接推？',['t10277-BB-HJ','t10277-BB-CO'],['HJ 38bb','CO 24bb'],
      ['AJo','66','88','TT'],'jam','第一欄推滿 34bb，第二欄只需要加到 24bb。')},
  ],
  rule:'大盲用小牌補 1bb，先看翻後有多少機會繼續，再看對手把哪些牌拿去直接推，哪些留下來開到 2bb。換成口袋對或大 A，還要算推回去到底要冒幾個大盲的風險。',
});

const deepRun=lesson(unit,'field-defence-tens',['field-defence-ace-low','field-defence-deuce','field-defence-queen'],
  't12079-BB-UTG','TsTd',{
  title:'最後三桌，BB 的 TT 對 UTG 推，遇到開得更寬的 HJ 卻不推？',
  intro:'千人賽剩 24 人，BB 有 34bb。UTG 22bb 開到 2bb，TT 約 85% 直接推。換成 HJ 38bb 開到 2bb，卻有約三分之二平跟，另外三分之一只加到 8bb。對手開得更寬，為什麼反而不想把這一對打光？',
  sections:[
    {title:'先把四個不同的全下金額寫出來',explains:['field-defence-ace-low'],paragraphs:[
      'UTG 開池，大盲最多和他打 22bb。換成 UTG+1 是 26bb，LJ 是 28bb，到了 HJ 才是 34bb。每次能直接贏走的盲注、前注和開池金額都一樣。跟 UTG 打光輸了還有 12bb，跟 HJ 打光輸了就出局。',
      '比較 TT 推和平跟的獎金 EV。對 UTG 推多約 0.044，到 UTG+1 和 LJ 兩個選項已經接近打平，對 HJ 推則少約 0.042。後位多開了一些你領先的牌，卻也讓同一手 TT 必須承擔更大的代價才能全部打進去。',
      '只看誰更短也有例外。回到剩 100 人，同一桌大盲拿 A4s，對 26bb 的 UTG+1 只推約 6%，對 28bb 的 LJ 卻推約 62%。A4s 對 LJ 的開池範圍多一點勝率，推和平跟也只差約 0.0001 GTOW EV。即使要多冒 2bb 風險，推的頻率還是可能大幅增加。',
    ],range:range('剩 24 人，BB 34bb 的 TT 面對四種有效籌碼',versus('t12079',openers.slice(0,4)),['UTG 22bb','UTG+1 26bb','LJ 28bb','HJ 34bb'],'TT')},
    {title:'還要把另一個加注尺寸放回來',paragraphs:[
      '對 UTG，除了跟和推，BB 可以加到 6bb。這個選項也比平跟多約 0.043 GTOW EV，和推只差約 0.001。對 HJ，加到 8bb 和平跟相差不到 0.001，卻都比全下好得多。這裡最有價值的分界，是對 HJ 盡量避免直接推滿 34bb。',
      '再往後到剩 16 人，對 UTG 推只比平跟多約 0.002，對 UTG+1 已經少約 0.020。仍然同一組桌上籌碼，下一個獎金級距改變，能用 TT 積極打光的對手也跟著變少。',
    ],chart:evidence('field-defence-tens',1,'相同的 TT，推到有效籌碼比跟注多多少獎金 EV？',
      '每一列的有效籌碼跟著開池者變。剩 16 人只列 UTG、UTG+1、LJ，方便對照。')},
    {title:'拿掉碼量差，才看得出開池位置本身的影響',paragraphs:[
      '換到全桌 30bb、剩 100 人。A2o 對 UTG 開池每次都棄，到了 BTN 約四分之三直接推。這次有效籌碼不再改變。扣掉 A2o，AA、AK、AQ 占 UTG+1 開池約 12%，HJ 約 8%，CO 約 6%，BTN 不到 5%。',
      '大盲有 A 能擋住一部分強牌，BTN 又有更多原本可以偷盲、遇到全下卻很難跟的組合。即使只看平跟，A2o 對 UTG 比棄牌少約 0.010，對 BTN 卻多約 0.150 GTOW EV。這不代表遇到後位開池就該直接推。面對 HJ，A2o 約 66% 平跟、34% 加到 7.5bb，直接推只有 0.2%，推比平跟少約 0.003 GTOW EV。',
    ],range:range('剩 100 人，全桌 30bb，從 UTG 看到 BTN',versus('t10142'),openers,'A2o')},
    {title:'即使有兩張大牌，也不必把平跟當作退而求其次',paragraphs:[
      '仍然全桌 30bb，從剩 24 人走到 16 人。AQo 對 UTG 整段開池的估計 equity 都在 56% 到 57% 之間。可是 3bet 相對平跟，從幾乎打平變成少約 0.084 GTOW EV。',
      '這次 3bet 從 7bb 換到 8bb，跟注成本卻還是 1bb。AQo 有能力壓制不少較小的 A 和 Q，一旦加注把這些牌打掉，又讓對方能用很強的範圍反擊，付出的成本就更高。拿 AQo 對 UTG 每次都跟，遇到 BTN 呢？同樣剩 16 人，對 BTN 加到 7bb 或直接推，兩者都比平跟多約 0.163 GTOW EV。實戰準備時，比起微調兩種加注的比例，更重要的是別把對 UTG 的平跟一路用到 BTN。',
    ],range:range('BB 30bb，先固定 UTG 看階段，再固定 16 人換成 BTN',['t11871-BB-UTG','t12351-BB-UTG','t12351-BB-BTN'],['24 人 UTG','16 人 UTG','16 人 BTN'],'AQo')},
  ],
  rule:'換開池位置時，同時記下全下要冒多少籌碼、較小的 3bet 要付多少。有效籌碼不同，先看輸掉會不會出局。兩邊碼量一樣，再用對手開池裡的強牌比重，判斷哪些牌能開始施壓。',
});

const end=['t9704','t9997','t12046','t12265'];
const finalStages=['100 人','50 人','24 人','16 人'];
const shallow=lesson(unit,'core-stage-queen',['@field-defence-ace-four','late-flat'],'t12046-BB-BTN','QsTs',{
  title:'進圈後 BB 15bb 怎麼守？從每次都跟的 QTs，看到最後三桌又要棄',
  intro:'千人賽，LJ 35bb、HJ 25bb、CO 40bb、BTN 20bb、SB 10bb、BB 15bb。這一桌進錢圈之後，大盲對 LJ 的最小加注從約一成平跟升到五成多。可是輪到 BTN 推到 15bb，QTs 只有在中間一段時間能跟，剩三桌又要棄牌。為什麼兩種防守不能一起增減？',
  sections:[
    {title:'先看補 1bb 這條路，泡沫過後多了哪些牌',explains:['late-flat'],paragraphs:[
      'LJ 開到 2bb，後面都棄牌。從剩 152 人到 100 人，BB 的平跟從約 11% 回到 54%。再到剩 50 人還有約 58%。進圈後已經確定有獎金。現在就算輸掉 15bb，也不會像泡沫期一樣空手出局，平跟看翻牌的代價就比較容易接受。',
      '66 卻沒有跟著一起多平跟。泡沫前幾乎不推，剩 100 和 50 人反而都推，剩三桌也還有約 97% 推。少了出局壓力，有些牌能重新便宜看翻牌，有些牌則是重新有能力直接打掉對手的高牌。',
    ],chart:evidence('late-flat',0,'BB 15bb 面對 LJ 35bb 的最小加注，平跟率怎麼變？',
      '從剩 250 人一路看到八人決賽桌。開池固定 2bb，桌上八家籌碼固定。')},
    {title:'現在換成 BTN 直接加到 15bb',paragraphs:[
      'BB 拿 QTs，剩 152 人棄牌，剩 100 人、50 人每次都跟，剩 24 人又每次都棄。BB 對 BTN 打光的風險溢價，從泡沫前的約 17.6% 降到剩 50 人的 3.2%，再升到剩 24 人的 4.8%。',
      '剩 24 人，QTs 對 BTN 全下範圍估計有 48.3% equity，QJs 約 49.6%，KJs 約 51.6%。三手都超過純籌碼的 44.4% 門檻，卻只有後面兩手能跟。補 1bb 還能看完翻牌再決定。對方已經全下，跟注就得一次拿出剩下的 14bb。',
    ],range:range('BTN 直接加到 15bb，BB 哪些 suited broadway 能跟？',line([...end,'t17636'],'BB-BTN-jam'),[...finalStages,'8 人'],'QTs')},
    {title:'剩 24 人，BTN 只開到 2bb，QTs 反而幾乎全推',paragraphs:[
      '這時 BB 推到 15bb，BTN 自己還要補 13bb。BTN 原本最小加注的牌約 63% 會棄。QJo 和 KJo 全部棄牌，QJs 和 A9s 卻都跟。QTs 能打掉同樣中 Q 時踢腳更大的 QJo，也能打掉目前靠 K high 領先的 KJo。',
      'BB 拿 QTs 約 99% 推，推比平跟其實只多約 0.004 GTOW EV。換 KJs，推反而少約 0.029。KJs 平跟能留下 QJo 這類 Jx，雙方都中 J 時，還有機會靠更大的踢腳拿價值。到了八人決賽桌，KJs 遇到 BTN 直接推已經每次都棄，KQs 還能跟。遇到 BTN 開到 2bb，KJs 卻每次都跟，QTs 仍有約 99.7% 會推。',
    ],range:range('BB 推到 15bb，輪到原本最小加注的 BTN',['t12046-BTN-BB3-jam'],['剩 24 人'],'QJo')},
    {title:'換成 Ax，先看對方還有沒有機會棄牌',explains:['field-defence-wheel'],paragraphs:[
      '同樣剩 24 人，CO 加到 20bb，BB 最多只能跟到 15bb。A4s 幾乎都跟，A8o 卻每次都棄。CO 用 20bb 的牌只占手牌約 1.6%，有 JTs、KQo、QJs 這些兩張大牌。A4s 對整段範圍估計約 49.2% equity，A8o 約 48.3%。在接近打平的地方，同花和小順子的機會已經足以改變結果。',
      '換成 BB 拿 ATs 面對最小加注。對 HJ 只跟，對 CO 卻用 5bb 和 15bb 各約一半。兩種加注對 CO 都比平跟多約 0.051 GTOW EV。與其記剛好各半，不如先記這手遇到 CO 的 2bb 值得加注，遇到 HJ 的 2bb 仍有很好的平跟。',
      '同一桌改成 UTG 開到 2bb，大盲拿 A5s。從剩 100 人到剩 16 人，打光的風險溢價從約 4.1% 增加到 5.6%，推的頻率卻從約兩成增加到幾乎每次。UTG 還有機會棄牌。這兩次直接推和平跟的差距都不到 0.007 GTOW EV，不能從跟注全下變難，直接推論主動全下也得變少。',
    ],range:range('剩 24 人，同一位 BB 對不同開池者與尺寸',['t12046-BB-HJ','t12046-BB-CO','t12046-BB-CO-jam','t12046-BB-BTN'],['HJ 2bb','CO 2bb','CO 20bb','BTN 2bb'],'ATs')},
  ],
  rule:'進錢圈先重新找回便宜跟注和主動全下的牌，越接近下一個獎金級距，再單獨重估跟注全下。像 QTs 這種能打掉更好踢腳的牌，可以很想先推，卻不願意跟對方同樣大小的全下。',
});

export const bigBlind=[one,strong,midway,deepRun,shallow];
