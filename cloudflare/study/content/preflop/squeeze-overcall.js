import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from './field-squeeze-evidence.js';
import {bb,jam,flat,lastCall,tags,byHand,value} from './squeeze-blinds.js';
import results from './squeeze-overcall.json' with {type:'json'};

const kings=['K8s','K9s','KTs'];
const both=['K9s','KTs'];
const cost=18;
const response=h=>results.blockers[h].callKnown;
const share=(h,k,mode='base')=>results.lines[k].hands[h][mode].main;
const profit=(h,k)=>results.lines[k].mainPot*share(h,k)-cost;
const combined=h=>profit(h,'F')+(profit(h,'C')-profit(h,'F'))*response(h);
const crossover=h=>profit(h,'F')/(profit(h,'F')-profit(h,'C'));
const callRates=hands=>byHand(hands,h=>percent(response(h)));
const conditional=hands=>hands.flatMap(h=>[
  [h+' 單挑',round(profit(h,'F'))],[h+' 三家',round(profit(h,'C'))]
]);
const deadCards=h=>['F','C'].flatMap(k=>{
  const label=k==='F'?'單挑':'三家';
  return [[label+'，兩盲',percent(share(h,k))],[label+'，全桌',percent(share(h,k,'folded'))]];
});
const source={nodeIds:[jam,bb,flat,lastCall],focusByNode:{[bb]:'A9o',[flat]:'AA',[lastCall]:'QJs'}};

export const kingNine={
  id:'squeeze-return-king-nine',title:'K9s 單挑有 42% 勝率，跟注只需要 41.9%，為什麼還要棄牌？',
  ...source,focus:'K9s',holding:'Ks9s',tags:[...tags,'K9s','KTs','底池賠率'],
  intro:'8 人桌，對稱碼量 20bb。你在 BTN 拿 K♠️9♠️，開到 2bb，小盲平跟，大盲全下。算一下底池賠率，還要跟 18bb。小盲就算棄牌，那 2bb 也會留在底池裡。',
  question:'把兩家各 20bb、小盲的 2bb 和 1bb ante 加起來，一共 43bb。拿 18 除以 43，勝率只要 41.86% 就夠了。接下來要拿大盲的哪一段範圍來比？',
  feedback:'先看大盲直接全下的範圍。算完會發現 K9s 可以跟。這時候回頭看一下小盲，他還沒決定要不要再跟那 18bb。',
  sections:[
    {title:'先比較三手同花 Kx 對大盲的權益',paragraphs:[
      '大盲拿 88 每次都推，A9o、A8o 也會推。K9s 遇到 88 有兩張高牌，遇到 A9o 就少了拿 9 反超的機會。每種牌還有幾組、各有多常推，都會影響 K9s 跟注全下的 EV。',
      '從 K8s 往上看，K9s 是第一手超過 41.86% 的牌。用 42.45% 乘上 43bb，扣掉要跟的 18bb，平均多賺約 0.25bb。KTs 更舒服，光看這張圖兩手都該跟。',
      '這一步其實連小盲拿什麼牌平跟都還沒考慮。假如小盲棄掉一手帶 K 的牌，你期待翻出的 K 就少了一張。大盲手上能有哪些牌也會跟著變。'
    ],chart:chart('只扣掉 BTN 底牌，對大盲全下範圍的底池權益',()=>byHand(kings,h=>percent(versus(bb,h,'RAI').eq)),
      '假設只要贏過大盲，底池就是你的。先用這個簡化算式找出邊界。','call')},
    {title:'小盲真的棄牌時，K9s 還能賺多少？',paragraphs:[
      '小盲已經平跟過一次。現在只留下他看到你跟注以後會棄牌的組合。每次發完兩盲的底牌，就把小盲那兩張留在桌外，再發五張公牌。',
      'K9s 大約還有 42.13%。門檻一樣是 41.86%，換算下來只多賺 0.12bb。KTs 還有 0.81bb。兩手牌現在都能跟，可以承受的損失卻差了將近 0.7bb。',
      '所以先別急著拿「小盲很少跟」當結論。要看他多跟一次，會讓我們少拿多少。'
    ],chart:chart('固定小盲平跟再棄牌，BTN 對大盲的底池權益',()=>byHand(kings,h=>percent(share(h,'F'))),
      '每手模擬 400 萬次。這一步已排除三家底牌互相重複的組合，尚未計入前五家棄牌。','call')},
    {title:'小盲平跟的範圍裡，有些牌就是在等這一刻',paragraphs:[
      '小盲拿 AA 會有 48% 先平跟。大盲推、BTN 跟，他拿這些 AA 每次都會跟進來。QJs 和 KTs 走到這裡也都跟。反過來，原本平跟的牌有九成左右會棄牌。',
      '假設你亮出 K9s，兩盲就不能再拿到那兩張牌。再加上大盲選擇全下的資訊，算出小盲約有 8.41% 也會跟。你拿 KTs，這個數字還高一點。',
      '換成 A5o，小盲能拿到的 AA 從六組減成三組。這就很明顯了，他跟進來的機會降到 6.39%。不過等一下會看到，阻擋到 AA 也有它的極限。'
    ],chart:chart('大盲推、BTN 拿這手牌跟注，小盲有多常再跟？',()=>callRates([...kings,'A5o']),
      '依兩盲可能同時拿到的底牌逐組加權。已經選過一次平跟的牌，不會再乘一次平跟頻率。','call')},
    {title:'小盲再放 18bb，為什麼跟注會虧這麼多？',paragraphs:[
      '小盲也跟，最後變成 61bb。你只需要分到 29.51% 就保本。聽起來好像更划算，可是 K9s 要獨贏，得同時打敗兩家。把平手也算進去，平均只能分到約 23.36%。',
      '拿 61bb 乘上 23.36%，再扣掉 18bb，約虧 3.75bb。單挑多賺 0.12bb，平均要打超過三十次單挑，才補得回一次三家的損失。',
      'KTs 打三家也虧。關鍵在於它跟大盲單挑能賺得多，偶爾遇到小盲跟進來，比較有本錢承受這個結果。'
    ],chart:chart('同樣跟 18bb，兩種結果各比棄牌多賺多少？',()=>conditional(both),
      '單挑爭 43bb，三家爭 61bb。平分底池按實際分到的比例計算。',['call','jam','call','jam'],'bb')},
    {title:'把問題倒過來，小盲最多可以跟幾次？',paragraphs:[
      '先假設小盲跟和棄時，各自拿的牌照舊。K9s 單挑賺 0.117bb，三家虧 3.752bb。把一次單挑換成三家，就會少賺 3.869bb。',
      '拿 0.117 除以 3.869，約等於 3%。每一百次裡，只要有三次打成三家，K9s 單挑賺的幾乎都沒了。小盲實際上會跟八次左右，早就超過這個數字。',
      '同樣的方法算 KTs，小盲要跟到兩成以上才有問題。原本兩手都過了單挑的門檻，現在就分開了。'
    ],chart:chart('小盲跟注到多少時 BTN 剛好打平？',()=>both.flatMap(h=>[
      [h+' 打平',percent(crossover(h))],[h+' 估計跟注',percent(response(h))]
    ]),'這是固定兩種結果的試算。實戰若多跟的是不同牌型，兩個結果也要重算。',['fold','call','fold','call'])},
    {title:'回頭對照 solver，先找哪手牌該改動作',paragraphs:[
      '把單挑和三家的結果依小盲跟注機率加權。每次遇到大盲推，K9s 跟下去平均虧約 0.21bb，KTs 平均賺約 0.48bb。',
      '原解裡，K9s 每次都棄，KTs 每次都跟。兩盲和 BTN 的三家試算能解釋這個方向，再把前面五家棄牌的資訊算進去，K9s 跟注約虧 0.27bb，KTs 跟注約賺 0.59bb，和原解各差不到 0.02bb。',
      '遇到類似的牌，先問自己單挑有多少空間。剛好夠跟的那幾手，最值得回頭看平跟的那一家會拿什麼牌留下來。'
    ],chart:chart('BTN 跟注比棄牌多賺多少？',()=>both.flatMap(h=>[
      [h+' 試算',round(combined(h))],[h+' 原解',gap(jam,h,'C','F')]
    ]),'試算的 95% 抽樣誤差約為正負 0.02bb，不包含前五家棄牌和範圍頻率四捨五入的影響。',['fold','call','fold','call'],'bb')}
  ],
  transfer:'如果你很確定小盲會棄牌，K8s 也可以跟嗎？',
  resolution:'就算保留這裡小盲棄牌時的底牌分布，K8s 單挑也只有約 40.2%，仍低於 41.86%。它和 K9s 的問題出在不同地方。',
  rule:'如果單挑賺、打三家虧，先算單挑能賺多少，再看把一次單挑換成三家會少賺多少。前者除以後者，就能估計自己可以承受多高的跟注率。'
};

export const aceFive={
  id:'squeeze-return-ace-five',title:'A5o 擋掉對手一半的 AA，為什麼跟注還比 K9s 差？',
  ...source,focus:'A5o',holding:'As5d',tags:[...tags,'A5o','K9s','阻擋效應','棄牌資訊'],
  intro:'一樣是 8 人桌，20bb。你在 BTN 拿 A♠️5🔷，開到 2bb。小盲平跟，大盲直接全下。假設你跟注，小盲有五種牌會繼續跟，當中占最多的是 AA 和 QJs。',
  question:'上一手拿 K9s，最不想看到的就是小盲也跟。現在手裡多了一張 A，可以擋掉不少 AA。這樣跟注有比較好嗎？',
  feedback:'先分成兩個問題。小盲是不是比較少跟？如果他真的棄牌了，A5o 跟大盲單挑又有多少勝率？',
  sections:[
    {title:'先確認手上這張 A 幫了多少忙',paragraphs:[
      '小盲拿到 AA，約有 48% 平跟。手上沒有 A 的時候，對手有六組 AA 可以拿來平跟，乘上 48% 剩 2.88 組。現在你有一張 A，對手剩三組，乘完只剩 1.44 組。',
      '至於 QJs，四組裡有一半左右先平跟，走到這裡全都跟注。你的 A 和 5 都沒擋到它。先只看小盲，原本跟進來的牌以 AA 最多，現在換成 QJs。',
      '再扣掉大盲可能拿去全下的牌。你拿 A5o，小盲大概每十六次才跟一次。確實比拿兩手同花 K 少。'
    ],chart:chart('BTN 跟注後，估計小盲會有多常跟進來？',()=>callRates(['A5o',...both]),
      '計入 BTN 底牌、兩盲的行動和彼此的阻擋。先把前面五個位置留到下一步。','call')},
    {title:'就算小盲棄牌，大盲那些 Ax 還在',paragraphs:[
      '想像大盲拿 A8o 推進來。你拿 K9s，K 和 9 都能讓你反超。換成 A5o，假設翻牌是 A❤️7♠️2☘️，兩家都中頂對，還是大盲的 8 贏過你的 5。',
      '這個例子在這桌特別重要。大盲的 A7o、A8o、ATo、AJo、AQo 都會直接推。你手上這張 A 能減少它們的組合數，也會擋到你原本領先的 A2o、A3o 和 A4o。',
      '看小盲棄牌那一列。A5o 分到 43bb 的 41.69%，跟注已經略虧。小盲再怎麼常棄牌，也只能讓你多碰到這個結果。'
    ],chart:chart('各跟 18bb，單挑和三家各比棄牌多賺多少？',()=>conditional(['A5o','K9s']),
      'A5o 打三家的損失也比較大。只比較被小盲跟進來的次數，會漏掉這兩件事。',['call','jam','call','jam'],'bb')},
    {title:'前面五家都棄牌，跟 A5o 有什麼關係？',paragraphs:[
      '如果你能看見那十張棄牌，而且裡面剛好有兩張 5，這手還有多少機會靠 5 反超 A8o？現在把棄牌蓋回去。雖然不知道是哪十張，還是可以從他們會拿什麼牌開池，反推什麼牌更常被棄掉。',
      '先替 UTG 到 CO 各發兩張牌，按照每家在這個位置的棄牌頻率加權。前面五家都棄牌，輪到 BTN 拿 A5o，兩盲再照原本的方式行動。每一手牌都要從同一副牌裡發出來。',
      '單挑時 A5o 少了約 0.31%，碰到小盲也跟的情況，少了接近 1%。光是後一項，底池 61bb 乘上這個差距，每次打三家平均就少分到約 0.60bb。'
    ],chart:chart('BTN 拿 A5o，多考慮前五家棄牌以後的底池權益',()=>deadCards('A5o'),
      '「兩盲」只計入 BTN 和兩盲的牌。「全桌」再計入前五家的棄牌資訊。兩種情境分開模擬，各 400 萬次。')},
    {title:'換成 K9s，單挑的結果幾乎沒有變',paragraphs:[
      '如果剛才只看到 A5o 的數字，可能會想，以後算單挑就少抓 0.3% 好了。現在換一手同桌、同一個位置、面對同一個尺寸的牌試試看。',
      '單挑時 K9s 從 42.13% 變成 42.09%。兩次模擬的差距還在抽樣誤差以內，光看這兩個數字，連影響的方向都很難確定。',
      '前面幾家棄掉哪些牌，會影響你還有幾張 outs，也會改變兩盲拿到各種手牌的機率。這次算出的結果是幾個因素加在一起的影響，不能把 A5o 少掉的權益全歸因於 5 被棄掉。'
    ],chart:chart('同樣的計算，改成 BTN 拿 K9s',()=>deadCards('K9s'),
      '單挑每次估計的 95% 抽樣誤差約為正負 0.05%。打三家則能看出較明顯的差距。')},
    {title:'最後比較，哪一手值得跟？',paragraphs:[
      '前面把小盲跟和棄拆開，分別比較勝率。要加回去算整手牌的 EV，連他有多常跟也要用同一副牌重算，不能把第一張圖的 6.39% 原封不動放回去。',
      '直接看原解。A5o 跟注比棄牌少 0.532bb，K9s 少 0.265bb。兩手都棄牌，硬要挑一手跟錯，A5o 的損失大約是 K9s 的兩倍。KTs 反而是這三手裡最常碰到小盲也跟，卻唯一值得跟的牌。',
      '當你想用一張 A 當跟注理由，記得回頭看大盲的推牌。那張 A 除了擋掉 AA，還擋掉哪些你想遇到的牌？會跟你打到攤牌的 Ax 裡，有多少踢腳贏你？'
    ],chart:chart('原解裡，BTN 跟注比棄牌多賺多少？',()=>value(jam,['A5o',...both]),
      '三手牌的跟注成本都是 18bb。底池權益受兩家範圍影響，不能只挑一種阻擋效果來比。','call','bb')}
  ],
  transfer:'假如大盲明顯少推 A2o 到 A4o，其他牌不動，A5o 跟大盲單挑會比較舒服嗎？',
  resolution:'這三手原本都被 A5o 主導。把它們拿掉，剩下的 Ax 會更常有比 5 大的踢腳。對手推得少了，A5o 跟注的理由也跟著少了。',
  rule:'先看你擋掉了誰的哪些牌。剩下的對手若更常拿能主導你的牌，擋掉一部分強牌也未必值得跟。'
};

const fullResponse=h=>results.foldedBlockers.hands[h].callKnown;
const fullProfit=(h,k)=>results.lines[k].mainPot*share(h,k,'folded')-cost;
const fullAverage=h=>fullProfit(h,'F')+(fullProfit(h,'C')-fullProfit(h,'F'))*fullResponse(h);
const compareEV=hands=>hands.flatMap(h=>[
  [h+' 重算',round(fullAverage(h))],[h+' 原解',gap(jam,h,'C','F')]
]);

export const fiveFolds={
  id:'squeeze-return-five-folds',title:'同一手 K9s，前面五家都棄牌，小盲反而更常跟進來？',
  ...source,focus:'K9s',holding:'Ks9s',tags:[...tags,'K9s','KTs','A5o','棄牌資訊'],
  intro:'8 人桌，對稱碼量 20bb。BTN 開到 2bb，小盲平跟，大盲推 20bb。如果 BTN 拿 K♠️9♠️ 跟，小盲有多常也跟？前面只看這三家的牌，算到約 8.4%。',
  question:'現在多考慮一件事。UTG、UTG+1、LJ、HJ、CO 都棄牌了。這五家都沒再投入籌碼，底池還是一樣大，為什麼會影響跟注？',
  feedback:'我們知道這五家有不少 Ax 會開池。五個人都沒開池，留在牌堆裡的 A 往往比較多。偏偏小盲最常先平跟、看到兩家打光又跟進來的牌之一，就是 AA。',
  sections:[
    {title:'把那十張棄牌放回計算裡',paragraphs:[
      '先想像一個極端例子。假如 UTG 只拿沒有 A 的牌棄牌，聽到他說 fold，就等於知道四張 A 都還在後面。換成實際的開池範圍，效果小一些，方向可以直接算。',
      '依每個位置的棄牌範圍抽出十張互不重複的牌，剩下的牌再看有幾種分法，能同時讓小盲先跟、大盲推。把每一輪能這樣打的組合按行動頻率加權。最後用小盲會再跟的組合數，除以他會跟或棄的組合總數。',
      'K9s 從 8.41% 增加到 9.08%，KTs 也有類似的變化。A5o 已經拿走一張 A，兩次計算的差距比較小。這裡同時改變了兩盲的配牌機會，不能把整個差距都算在 AA 上。'
    ],chart:chart('BTN 假設跟注，前五家的棄牌資訊讓小盲跟注率怎麼變？',()=>
      [...both,'A5o'].flatMap(h=>[[h+' 只看三家',percent(response(h))],[h+' 看全桌',percent(fullResponse(h))]]),
      '每手按前五家的棄牌範圍抽樣 400 萬次，再逐一計算兩盲合法的組合。',['fold','call','fold','call','fold','call'])},
    {title:'打三家的次數多一點，K9s 就少賺多少？',paragraphs:[
      '這次連兩種情況各能分到多少底池，也用全桌的棄牌資訊一起算。K9s 單挑只賺 0.10bb，三家虧 3.94bb。',
      '假設兩種結果固定，只把小盲跟注的機會從 8.41% 換成 9.08%。每多一次三家，少賺約 4.04bb。乘上多出來的 0.67%，平均每次決策就差約 0.027bb。',
      '一手很接近打平的牌，這個差距就可能重要。要是像 KTs 單挑還能賺將近 1bb，就不用為了這一點差距改變動作。'
    ],chart:chart('考慮前五家棄牌後，跟 18bb 相對棄牌的 EV',()=>both.flatMap(h=>[
      [h+' 單挑',round(fullProfit(h,'F'))],[h+' 三家',round(fullProfit(h,'C'))]
    ]),'每一手的單挑和三家都分開模擬。單挑時小盲的底牌仍然留在牌堆外。',['call','jam','call','jam'],'bb')},
    {title:'同樣更常打三家，為什麼 KTs 反而賺更多？',paragraphs:[
      '如果只多算小盲跟進來的次數，K9s 和 KTs 都應該少賺。現在把兩種結果本身的變化也加進來，方向卻分開了。',
      'KTs 單挑的底池權益從約 43.75% 提高到 44.13%。多出來的 0.38% 乘上 43bb，一次單挑就多分到約 0.16bb。何況十次裡面有九次左右是在單挑。',
      '所以 KTs 多遇到幾次三家，整體反而還是多賺了約 0.11bb。只要把次數和每次能賺多少拆開來看，就不會把所有變化都歸因到同一件事。'
    ],chart:chart('用各自的跟注機率和攤牌結果，重算 BTN 跟注 EV',()=>both.flatMap(h=>[
      [h+' 只看三家',round(combined(h))],[h+' 看全桌',round(fullAverage(h))]
    ]),'兩種算法都把小盲棄牌和跟注的結果加權。這裡只切換是否計入前五家棄牌。',['fold','call','fold','call'],'bb')},
    {title:'現在可以回頭看原解了',paragraphs:[
      '把 K9s 的兩種結果加起來。大約 91% 會打單挑，每次平均賺 0.10bb。剩下約 9% 打三家，每次平均虧 3.94bb。合起來每次跟注約虧 0.27bb。',
      '原解是負 0.265bb。KTs 試算約賺 0.59bb，原解賺 0.58bb。兩手的差距都還在這次抽樣誤差內。',
      '實戰不需要把這些乘法算完。比較有用的記法是，對上這個推牌範圍，K9s 單挑只有一點優勢。小盲就算十次只跟一次，也足以讓它變成棄牌。'
    ],chart:chart('BTN 跟注比棄牌多賺多少？比較全桌試算和原解',()=>compareEV(both),
      '每手試算的 95% 抽樣誤差約為正負 0.02bb。原解的數字直接取自跟注與棄牌的 EV 差。',['fold','call','fold','call'],'bb')},
    {title:'換兩手牌檢查，還會這麼接近嗎？',paragraphs:[
      'K8s 估計虧 1.17bb，原解虧 1.22bb。A5o 估計虧 0.55bb，原解虧 0.53bb。兩手的差距都比各自的抽樣誤差大，不能說已經完全重現原解。',
      '換一批牌重新模擬，兩手也都是負 EV。就這四手而言，跟或棄的方向很清楚。至於為什麼 K8s 還差約 0.05bb，目前無法只憑現有的範圍資料判定。',
      '遇到這種情況，可以拿重算的結果解釋哪一種因素影響比較大。假如手牌已經很接近打平，還是直接對照原解，比用估算的小數點決定跟棄可靠。'
    ],chart:chart('同一套算法，檢查 K8s 和 A5o 的跟注 EV',()=>compareEV(['K8s','A5o']),
      '抽樣誤差只衡量這批模擬本身的波動，無法保證使用的範圍與原始求解完全相同。',['fold','call','fold','call'],'bb')}
  ],
  transfer:'如果只知道小盲更常跟進來，能斷定 BTN 拿 KTs 跟注的 EV 一定下降嗎？',
  resolution:'要先確定單挑和三家時能分到的底池都沒變。這桌單挑的結果也跟著變好，而且單挑的次數最多，最後反而多賺。',
  rule:'當前面棄掉的牌會影響對手範圍，分開看每個結果有多常發生，以及每次能分到多少底池。兩者都算進去，再比較跟注 EV。'
};
