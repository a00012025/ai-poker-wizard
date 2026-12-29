import nodes from '../../data.js';
import {gap,handEV} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {jointFolds} from './joint-folds.js';
import {onFlop} from './flop-showdown.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const ten='sq50-LJ-HJ-BTN',ten40='br-d40-LJ-HJ-2-C-F';
const suited='sq50-UTG+1-CO-BB',suited40='br-d40-UTG+1-CO-2-C-F-F';
const small='sq50-CO-BTN-SB',big='sq50-CO-BTN-BB';
const ace='sq50-BTN-SB-BB';
const replies=id=>[id+'-raise',id+'-raise-F',id+'-jam',id+'-jam-F'];
const both=(id,branch,read)=>[id+'-'+branch,id+'-'+branch+'-F'].map(n=>[nodes[n].actor,read(n)]);
const equity=(id,hero)=>percent(versus(id,hero,'C').eq);
const bothFold=(id,hero)=>percent(jointFolds(id,id+'-F',hero));
const compare=(id,list,branch,read)=>list.flatMap(h=>
  both(id,branch,n=>read(n,h)).map(([seat,v])=>[seat+' '+h,v]));

export const squeezeReplies=[
  {
    id:'field-squeeze-ten',title:'BTN 拿 T9s 擠到 8.1bb，原本平跟的 HJ 怎麼只棄牌一成？',
    focus:'T9s',tags:['Chip EV','50bb','40bb','擠壓','squeeze','LJ','HJ','BTN','T9s','98s'],
    nodeIds:[ten,ten40,'d50-LJ-HJ-2',...replies(ten)],
    focusByNode:{[ten+'-raise']:'KQo',[ten+'-raise-F']:'22'},
    holding:'Ts9s',
    intro:'各 50bb，LJ 開到 2.3bb，HJ 跟，CO 棄牌。你在 BTN 拿 T♠️9♠️，原解將近一半加到 8.1bb。若你挑這手來擠壓，最想讓誰棄牌？先各挑一手，猜猜哪家拿 KQo 會棄牌，哪家拿 22 會跟。',
    question:'小盲、大盲和開池方都棄牌了，最後那個起初只跟的 HJ，還有多少牌會跟你看翻牌？',
    feedback:'HJ 在這一步有 79.75% 再跟，只有 12.07% 棄牌。BTN 的 T9s 加注仍有正收益。要理解這兩件事怎麼同時成立，先把開池方和跟注方拆開。',
    sections:[
      {title:'拿 8.1bb 去搶 7.1bb，先找另一個可以比較的動作',paragraphs:[
        '原本底池是 7.1bb。假設加完只要有人不棄牌，這 8.1bb 就全部輸給他。那麼你必須有 8.1 除以 15.2，約 53.3% 的時候讓四家全部棄牌，才剛好打平。',
        '現在把 T9s 的牌力和位置放回去。原解平跟 52.2%，加到 8.1bb 占 47.8%。跟注能賺 0.160bb，加注有 0.161bb。前面假設只要有人繼續，BTN 就輸掉整筆加注，低估了 T9s 能利用位置在翻後拿回的價值。',
        '把四家都縮到 40bb，開池價和擠壓尺寸剛好相同。T9s 仍然有接近四成加注，收益和跟也只差 0.001bb。兩個深度的小差距都可能來自求解收斂或取整，值得追的是這手加注之後到底會打到什麼牌。'
      ],chart:chart('LJ 開池、HJ 平跟，BTN 拿 T9s 平跟和加到 8.1bb 的 EV',()=>[ten40,ten].flatMap(id=>
        [['跟','C'],['加','R8.1']].map(([label,c])=>[nodes[id].depth+'bb '+label,handEV(id,'T9s',c)])),
        '兩桌加到 8.1bb 和平跟都差不到 0.002bb。接下來固定 50bb，假設 BTN 加到 8.1bb，兩盲都棄牌。',['call','raise','call','raise'],'bb')},
      {title:'先過開池方這一關',paragraphs:[
        '你加到 8.1bb，兩盲都棄牌。輪到 LJ，底池有 15.2bb，他要再跟 5.8bb。現在 LJ 有 67.70% 棄牌，15.22% 跟注，另有加到 17bb 或直接推的選擇。後兩種都會把行動再交回 BTN，合起來約 17%。',
        '假設 LJ 棄牌，輪到 HJ。HJ 同樣要再跟 5.8bb，跟完後底池是 21bb。但 HJ 跟注後就會發翻牌；LJ 跟注後，還得面對 HJ 可能再加注。兩人原先帶進這一步的手牌也不同。',
        '這時 HJ 的跟注率比 LJ 高 60% 以上。79.75% 的分母是兩盲和 LJ 都棄牌後，輪到 HJ 時的範圍。若要算一開始加到 8.1bb 能多常直接贏，還得納入兩盲的反應和各家底牌之間的關係。'
      ],chart:chart('面對 8.1bb，先看 LJ，再看 LJ 棄牌後的 HJ',()=>[['棄牌','F'],['跟注','C']].flatMap(([label,code])=>
        both(ten,'raise',id=>rate(id,code)).map(([seat,v])=>[seat+' '+label,v])),
        '兩家各自的棄牌和跟注加起來都不到百分之百。少掉的部分有人再加，不能通通算成翻牌見。',['fold','fold','call','call'])},
      {title:'KQo 和 AJo 會讓，22 卻全部再跟一次',paragraphs:[
        '回到 LJ。拿 AJo 會全部棄牌，拿 KQo 約有 98% 棄牌。假如 LJ 已經棄牌，HJ 先前跟進來的 AJo 和 KQo 也各有七成多棄牌。BTN 加到 8.1bb，確實能打掉一些有兩張高牌的組合。',
        '把兩家手上的牌換成 22。LJ 拿 22 全部棄牌，HJ 拿 22 卻全部跟注。HJ 第一次面對 LJ 只留 60% 的 22 平跟，六組裡帶了 3.6 組進來，T♠️9♠️ 一組都沒擋到。這才是會用 22 陪你看翻牌的數量。',
        '兩家拿 22 都已經投入 2.3bb。在這一步，LJ 跟注比棄牌少賺 0.011bb，HJ 跟注卻多賺 0.759bb。原解這兩格的棄牌 EV 都顯示 0.005bb，做比較時先扣掉這個基準。'
      ],chart:chart('同樣補 5.8bb，兩家分別有多少比例棄牌？',()=>compare(ten,['KQo','AJo','22'],'raise',(id,h)=>rate(id,'F',h)),
        '若只記得跟注方會保護很多牌，容易錯把 KQo 和 AJo 也算成幾乎都跟。這兩手正好在棄牌那一端。','fold')},
      {title:'一張 T 和一張 8，各擋了哪一段跟注？',paragraphs:[
        '換回 BTN。先注意 HJ 拿 TT 會分成平跟和反推，拿 99、88 在這一步都只跟。拿 T9s，HJ 的 99 和 TT 各少一半。換成 98s，同樣擋一半 99，另外擋到的卻是 88。這次可以直接看 HJ 真正再跟到 8.1bb 的那批牌。',
        'HJ 原本平跟的 TT 有 4.212 組，遇到擠壓約 74.64% 再跟。先乘完得到約 3.14 組，再扣掉你手上的一張 T，剩約 1.57 組。拿 98s 就會把這批 TT 全部留下來。',
        '反過來，拿 98s 也少碰到一半 88。若你是 T9s，對上 88 有兩張高牌，跑到底的單挑權益約 49%。對上 TT，卻只剩約 18%。一張 T 既能少遇到難打的 TT，也讓你遇到剩下的 88 時多一張可以中對反超的牌。'
      ],chart:chart('LJ 棄牌後，HJ 願意再跟的口袋對還各有幾組？',()=>['TT','99','88'].flatMap(h=>['T9s','98s'].map(hero=>
        [hero+' 對 '+h,round(combinations(ten+'-raise-F','C',[h],hero))])),
        '只選真的跟到 8.1bb 的部分。已經拿 TT 推回去的那一段，不能再算一次跟注。','call',' 組')},
      {title:'加到 8.1bb 常被跟注，改推 50bb 會比較賺嗎？',paragraphs:[
        '直接推 50bb，照樣先讓兩盲棄牌，LJ 的棄牌率升到 84.87%。LJ 棄牌後，HJ 也有 81.65% 會棄牌。原本那批 22 這次全部棄牌，留下來的口袋對強了不少。',
        '用每手的行動比例和到達組數加權，扣掉 T9s，分別模擬單挑到攤牌。遇到 LJ 跟注全下，你的權益約 28%。遇到 LJ 棄牌、HJ 跟注全下，則約 35%。加到 8.1bb，還有機會跟相對弱的牌打翻後。直接推卻要拿 50bb 去碰最後留下的強牌。原解裡 T9s 直接推虧了 1.23bb。'
      ],chart:chart('T9s 對各家跟注範圍，單挑發到底的估計權益',()=>replies(ten).map((id,i)=>
        [nodes[id].actor+(i<2?' 跟 8.1bb':' 跟注全下'),equity(id,'T9s')]),
        'LJ 那格單獨拿他會跟的牌來比，沒有假設 HJ 一定棄牌。這是兩手牌的模擬權益，沒有計算翻後下注或第三家。')},
      {title:'兩盲都棄牌了，原本入池的兩家會一起棄牌幾次？',paragraphs:[
        '假設有人跟注就會損失整筆加注，BTN 要拿 8.1bb 去爭 7.1bb，得有約 53% 的機率直接贏下來才打平。現在把 T♠️9♠️ 拿走，配對 LJ 開池和 HJ 跟注的組合，排除重複發到的牌。先套用 LJ 的棄牌率，再看 LJ 棄牌後 HJ 的棄牌率。',
        '加到 8.1bb，兩家都棄牌的機率約 8%。換成推 50bb，一下升到七成出頭。直接拿下底池的機會變成將近九倍，為什麼還是虧錢？'
      ],chart:chart('先假設兩盲都棄牌，兩家都要棄牌多少才夠？',()=>
        [['8.1bb','raise',8.1],['50bb','jam',50]].flatMap(([size,k,risk])=>[
          [size+' 打平',percent(risk/(risk+nodes[ten].pot))],
          [size+' 估計',bothFold(ten+'-'+k,['Ts','9s'])],
        ]),'如果被跟就一定輸，推 50bb 需要約 88% 的棄牌率。圖中估計未計入其他位置拿走的牌。加到 8.1bb 也遠不到打平所需的 53%，它還能獲利，得看被跟注後 T9s 能怎麼打。')},
      {title:'HJ 跟了，T9s 翻到哪張頂對比較好？',paragraphs:[
        'BTN 加到 8.1bb，兩盲和 LJ 都棄牌，HJ 再跟。翻牌 T☘️7🔷2❤️。你拿 T♠️9♠️，面對 HJ 留下的 ATs、KTs、QTs、JTs，每一手踢腳都輸。扣掉手牌和公共牌，這四手還有約 5.36 組。',
        '把 T☘️ 換成 9☘️。你還是頂對，對面這四手反而都沒中一對。沒有公共牌的 T 擋著，現在 HJ 甚至有約 8.03 組。這次是你比較想見到他們。'
      ],chart:chart('對 HJ 再跟 8.1bb 的範圍，T9s 假設發完轉河的權益',()=>
        [['T72','Tc7d2h'],['972','9c7d2h']].flatMap(([name,b])=>[
          [name+' 原本',onFlop(ten+'-raise-F','C',b,'Ts9s')],
          [name+' 少四手',onFlop(ten+'-raise-F','C',b,'Ts9s',['ATs','KTs','QTs','JTs'])],
        ]),'拿掉這四手同花 T，T 高面上你的權益多了 4.38%，9 高面卻少了 0.49%。這次對手確實只有 HJ 一家，試算把同一手牌的花色均分，不含翻後下注和其他人的棄牌資訊。')},
    ],
    transfer:'BTN 改拿 98s，也會有將近一半的機會加到 8.1bb 嗎？',
    resolution:'98s 只有 6.4% 加到 8.1bb。平跟 2.3bb 和棄牌的 EV 都是 0，加到 8.1bb 的 EV 是負 0.004bb。先分清楚 T9s 本來就有獲利的平跟，98s 已經踩到進不入池的分界。',
    rule:'擠壓不必只靠當下拿走底池。先看能趕走哪些高張，再看最後一個跟注方留下什麼牌，你有沒位置和足夠的翻後機會。'
  },
  {
    id:'field-squeeze-suited',title:'大盲推 50bb，QJs 想趕走的 AQ 和 KJ 真的會棄牌嗎？',
    focus:'QJs',tags:['Chip EV','50bb','40bb','擠壓','squeeze','UTG+1','CO','BB','QJs','KJs','阻擋牌'],
    nodeIds:[suited,suited40,'d50-UTG+1-CO-2',...replies(suited)],
    focusByNode:Object.fromEntries(replies(suited).map(id=>[id,'AQo'])),
    holding:'QsJs',
    intro:'50bb，UTG+1 開到 2.3bb，CO 跟，BTN 和小盲都棄牌。你在大盲拿 Q♠️J♠️。補 1.3bb 就能看翻牌，原解卻把這四組全部推完。若把 Q 換成 K，多擋到 KK 和 AK，會不會更適合推？',
    question:'若你拿 QJs，對手手上的 AQo、AJs、KQs、KJs，有哪一手在你加到 10.4bb 時就願意棄牌？',
    feedback:'先看開池的 UTG+1，這四手碰到 10.4bb 全都繼續，遇到 50bb 卻全部棄牌。等他棄牌了再看 CO，四手裡還有一部分 AQo 願意跟注全下。這個差別值得算成組合。',
    sections:[
      {title:'同樣給 10.4bb 這個尺寸，推的牌先少掉一半',paragraphs:[
        '先看 40bb。前面兩家都放了 2.3bb，輪到大盲，眼前有 7.1bb。KJs 和 QJs 都推。大盲的整體全下率約 3.02%，這兩手一共八組，全在其中。',
        '到 50bb，開池價和非全下尺寸都沒變，大盲整體只推 1.33%。KJs 拆成 44% 平跟和 56% 加到 10.4bb。QJs 的四組全留下來推。',
        '先試一個解釋，推的牌是不是比較能擋到會跟注的大對？QJs 拿走一張 Q 和一張 J，QQ 和 JJ 都從六組變三組。可是 KJs 一樣少掉三組 JJ，另外還能少三組 KK。除了口袋對，還要看手上的牌擋掉哪些高張。'
      ],chart:chart('UTG+1 開、CO 跟，大盲拿 KJs、QJs 的全下率',()=>['KJs','QJs'].flatMap(h=>[suited40,suited].map(id=>
        [nodes[id].depth+'bb '+h,rate(id,'RAI',h)])),'兩桌都能平跟、加到 10.4bb 或直接推。碼量加深後，UTG+1 和 CO 第一輪入池的範圍也會跟著改。','jam')},
      {title:'QJs 推 50bb 比平跟多賺 0.179bb，卻只比加到 10.4bb 多賺 0.009bb',paragraphs:[
        '50bb 的 QJs，跟注賺 0.704bb，推賺 0.883bb。若只在這兩條路之間選，推多 0.179bb。加到 10.4bb 卻已經有 0.874bb，和推只差 0.009bb。',
        '換 KJs，推有 0.905bb，比 QJs 還多。可是它不論跟或加到 10.4bb 都值 0.913bb。兩個尺寸比起來，從 KJs 的負 0.008bb 變成 QJs 的正 0.009bb，就能讓紫色從零跳到整格。',
        '這麼小的差距要留意求解收斂和取整。這一桌最能確定的是，拿 QJs 直接選最便宜的跟注，會放掉兩條更有利的加注路線。接著換到對手的位置，看看多推近 40bb，究竟多趕走了誰。'
      ],chart:chart('大盲推 50bb，分別比平跟和加到 10.4bb 多賺多少？',()=>['KJs','QJs'].flatMap(h=>
        [['平跟','C'],['10.4bb','R10.4']].map(([label,code])=>[h+' 比 '+label,gap(suited,h,'RAI',code)])),
        'KJs 的全下本身可以賺更多，放回自己的所有選項裡卻排最後。這就是比較兩手牌時要先扣掉各自備案的原因。','jam','bb')},
      {title:'先翻開 UTG+1 的牌',paragraphs:[
        '假設大盲只加到 10.4bb。UTG+1 的 AQo 有 59.5% 跟，40.5% 再推。AJs、KQs 和 KJs 都只跟。若翻牌是 Q❤️7🔷3☘️，大盲拿 Q♠️J♠️ 中頂對，AQ 和 KQ 都贏你的踢腳。J 高的牌面又可能碰到 AJ 或 KJ。',
        '這次讓大盲直接推，UTG+1 剛才那四手全部放棄。裡面最接近能跟的 AQo，跟注仍比棄牌少賺 0.324bb。換成 AQs，跟注全下就比棄牌多賺 2.661bb。',
        '扣掉 Q♠️，對方還能有九組 AQo、三組 AQs。同樣兩張高牌，前九組真的會被推走，後三組還是會跟。只說「全下打掉 AQ」，會少算這三組能壓住你頂對的強牌。'
      ],chart:chart('大盲推 50bb，UTG+1 拿這四手跟注相對於棄牌的 EV',()=>['AQo','AJs','KQs','KJs'].map(h=>
        [h,gap(suited+'-jam',h,'C','F')]),'CO 還沒行動。以 UTG+1 棄牌的 EV（0.005bb）為基準，負值代表跟注比棄牌少賺。','call','bb')},
      {title:'輪到 CO，打掉的 AQo 怎麼又回來了？',paragraphs:[
        '現在 UTG+1 已棄牌。CO 原本拿 AQo，第一輪有 46% 平跟，十二組只帶了 5.52 組進來。Q♠️ 再拿走四分之一，剩 4.14 組。若你只加到 10.4bb，這手仍然會跟或推，沒有棄牌。',
        '大盲推 50bb，CO 拿這批 AQo 有 70% 棄牌、30% 跟注全下。約 2.90 組棄牌，另有 1.24 組留下。原解跟注全下比棄牌少 0.049bb，這個混合比例和顯示的 EV 沒有完全對齊，實戰不必為了這個三成精確配牌。',
        '另外三手 AJs、KQs、KJs，這次連 CO 都會棄牌。你想用 QJs 逼退一些較好的同花高牌，這條路確實走得到。只要把開池方換成先跟進來的人，能被打掉的組合就要重新算。'
      ],chart:chart('已知大盲拿 QJs，面對 50bb 全下，各家會棄掉幾組牌？',()=>compare(suited,['AQo','AJs','KQs','KJs'],'jam',
        (id,h)=>round(combinations(id,'F',[h],'QJs'))),
        'UTG+1 先決定。CO 那列只在 UTG+1 已棄牌時成立。用各自走到這一步的組合算一次，不能再乘一遍最初的開池或平跟率。','fold',' 組')},
      {title:'沒打掉的牌，哪一手比較好追？',paragraphs:[
        '先看剩下的 AK。面對 AKo，KJs 若只翻到一張 K，兩人都中對，你還輸踢腳。QJs 翻到 Q 或 J 都有機會反超。單挑發到底，KJs 約 30% 權益，QJs 卻約 39%。遇到 AQs，反而是 KJs 較好。',
        '先看 UTG+1 願意拿哪些牌跟注全下，TT 以上三十組，AK 十六組，AQs 四組。拿 QJs，QQ、JJ 各少三組，再少一組 AQs，剩四十三組。拿 KJs，KK、JJ 各少三組，AK 還少四組，只剩四十組。KJs 確實多擋幾組，可是擋完以後，還要看自己對剩下的牌有多少權益。',
        '先扣掉自己的兩張牌，再把對手每手牌剩下的組數乘上跟注全下的頻率。假設只和 UTG+1 攤牌，模擬出來的權益是 QJs 約 31.83%，KJs 約 30.83%。換成 UTG+1 棄牌、CO 跟注全下，兩手對 CO 都有四成多權益。'
      ],chart:chart('只和 UTG+1 或 CO 其中一家攤牌，三手同花牌各有多少權益？',()=>compare(suited,['KJs','QJs','JTs'],'jam',equity),
        '各列分開模擬，沒有計算兩家都跟注全下的底池。QJs 少擋了 AK，碰到剩下的 AK 卻比較有機會追上。這兩個效果得一起看。',null,'%',2)},
      {title:'多擋四組 AK，收池的機會差多少？',paragraphs:[
        '把 UTG+1 跟 CO 依原本開池、平跟比例排在一起，扣掉大盲的牌。同一張牌不能同時在兩家手上。要讓大盲直接贏下 7.1bb，得先讓開池方棄牌，再讓還沒動的 CO 也棄牌。',
        'KJs 比 QJs 多擋四組 AK，卻也讓 UTG+1 多留一組 AQs。CO 的 AQo 還有三成會跟注。拿著一張 Q，會同時減少他原本會跟注和會棄牌的部分。兩個位置一起算，差距會有多大？'
      ],chart:chart('大盲推 50bb，兩家都棄牌的估計機率',()=>
        ['QJ','KJ','JT'].map(h=>[h+'s',bothFold(suited+'-jam',[h[0]+'s',h[1]+'s'])]),
        'KJs 確實稍微更常直接贏下底池，三手的機率卻都在 69% 附近。這個估計沒有用前面棄牌的資訊。三手在原解裡只有 QJs 直接推，還要看另一條路，對手沒有棄牌的時候呢？')},
      {title:'把 UTG+1 的 AK 全拿掉，哪一手最不開心？',paragraphs:[
        '只拿 UTG+1 願意跟注全下的牌比較。QJs 碰到不同花 AK 約有 39% 權益，對同花 AK 也有約 36%。這兩個數字看起來都輸錢。可是放回對手整段跟注全下的牌，好不好得換個比較對象。',
        '如果這十六組 AK 都不在，QJs 主要就要去打 TT 以上的口袋對和 AQs。手上還能用兩張不同點數去追的 AK，反而是相對好打的部分。換成 KJs，對 AK 同中 K 還要輸踢腳。'
      ],chart:chart('只對開池方的跟注全下的範圍攤牌，保留和拿掉 AK 的估計權益',()=>
        ['QJs','KJs'].flatMap(h=>{
          const g=versus(suited+'-jam',h,'C');
          return [[h+' 原本',percent(g.eq)],[h+' 少 AK',equityWithout(g,['AKs','AKo'])]];
        }),'原本 QJs 領先，拿掉 AK 就換 KJs 領先。這裡只改變已經被跟注之後的組成，沒有算 AK 改棄牌帶來的收池價值，也沒有排除 CO 還可能跟進來。')},
    ],
    transfer:'換 JTs，兩張也都不跟 AK 撞點數，照樣推嗎？',
    resolution:'JTs 推只值 0.249bb，加到 10.4bb 有 0.665bb。碰到 TT，JTs 約 39% 權益，QJs 還有兩張高牌，約 47%。UTG+1 願意拿 TT 全部跟注全下，這六組裡，JTs 擋掉三組，QJs 一組也沒擋到。能對付 AK 只通過其中一關。',
    rule:'把希望打掉的牌列出來，逐一查兩個尺寸。接著分開看開池方和跟注方的跟注全下的範圍，最後才比較自己放棄了哪個更便宜的選項。'
  },
  {
    id:'field-squeeze-king',title:'CO 開、BTN 跟，KJs 坐小盲全部直接推，坐大盲只剩 15% 推？',
    focus:'KJs',tags:['Chip EV','50bb','擠壓','squeeze','CO','BTN','SB','BB','KJs','KTs','AJo'],
    nodeIds:[small,big,'d50-CO-BTN-2',...replies(small),...replies(big)],
    focusByNode:{[small+'-jam']:'AJo',[small+'-jam-F']:'AJo',[big+'-raise']:'KTs',[small+'-raise']:'KTs'},
    holding:'KhJh',
    intro:'8 人桌各 50bb，CO 開到 2.3bb，BTN 平跟。你拿 K❤️J❤️，先坐小盲，再假設小盲棄牌換你坐大盲。兩次翻後都得比 CO、BTN 先動，為什麼一邊全部直接推，另一邊卻有八成多平跟？',
    question:'如果原因只是大盲跟注比較便宜，踢腳降一格變 KTs，應該也更願意在大盲平跟吧？',
    feedback:'KTs 在兩盲都推。要找出 KJs 在哪裡多了一個好選項，先比較兩手的平跟價值，再查 CO 拿什麼牌打回來。最後回到一手會壓著 J 的 AJo。',
    sections:[
      {title:'大盲少補半個盲，跟完就能看翻牌',paragraphs:[
        '兩次你眼前都有 7.1bb。坐小盲再補 1.8bb，大盲還可以加注。坐大盲只需要補 1.3bb，跟完就看牌。小盲推 50bb 要多放 49.5bb，大盲已經放了 1bb，只要再放 49bb。',
        'KJs 在小盲跟值 0.817bb，推有 0.937bb。移到大盲，跟注漲到 1.816bb，全下漲到 1.812bb。兩條路都有進步，平跟多拿回接近一個大盲，最後追上了全下。',
        '換 KTs，在小盲推比跟多 0.171bb，到了大盲反而多 0.325bb。它跟注一樣變便宜，原本兩個踢腳之間的差距卻變大。現在值得問的是，KJs 保留手上的 J 到翻後，可以從哪些牌獲利？'
      ],chart:chart('兩盲各拿 KJs 和 KTs，推 50bb 比平跟多賺多少？',()=>['KJs','KTs'].flatMap(h=>[small,big].map(id=>
        [nodes[id].actor+' '+h,gap(id,h,'RAI','C')])),
        '大盲 KJs 的兩個選項只差 0.004bb。真正拉開的是同樣坐大盲，KTs 的平跟離全下還有一段。','jam','bb')},
      {title:'如果只做非全下加注，較差的 K 會跟注嗎？',paragraphs:[
        '你拿 K❤️J❤️，希望有人也拿 K，踢腳卻只有 T。假設翻牌 K♠️6☘️3🔷，這兩手都中了頂對。翻前若能留下 KTs，翻後你就有機會向這手牌拿價值。',
        '坐小盲加到 9.8bb，先讓大盲棄牌。回到翻牌還沒發的時候，CO 有四組 KTs 開池，扣掉你手上的 K❤️ 剩三組。這手一組都不棄牌，卻有 62.2% 直接推回來。真正願意先跟你看翻牌的，約只有 1.13 組。',
        '換成大盲加到 10.4bb，CO 的三組 KTs 全部跟，KJs 也全部跟注。原來願意跟到比較大尺寸的牌反而更多。這兩次加注來自不同盲位、範圍也不同，不能把結果當成加大 0.6bb 就能阻止反推。'
      ],chart:chart('CO 面對兩個盲位的非 squeeze jam，拿這兩手推回來的比例',()=>['KJs','KTs'].flatMap(h=>[small,big].map(id=>
        [nodes[id].actor+' 擠 '+h,rate(id+'-raise','RAI',h)])),
        '小盲擠壓那桌，大盲已經棄牌了才輪到 CO。圖上的 KJs 和 KTs 是 CO 拿的牌，跟注以後還要等 BTN 決定。','jam','%',2)},
      {title:'改推 50bb，兩家會不會連 KQ 都放棄？',paragraphs:[
        '回到小盲，這次直接推。先假設大盲棄牌，CO 的 KQo 全部棄牌，KQs 每次都跟注全下。若 CO 也棄牌，原先平跟的 BTN 同樣是 KQo 全部棄牌、KQs 每次都跟注全下。這個尺寸確實能打掉一批踢腳比 J 好的 K。',
        '把牌換成 AJo。若你和他一起中 J，你的 K 踢腳會輸給 A。這手在 CO 有 99.4% 棄牌。輪到 BTN，AJo 卻有 97.83% 跟注全下。要用「推能打掉 AJ」來解釋，得說清楚 AJ 在哪個位置。',
        '77 也有類似的差異。CO 全部棄牌，等他棄牌了，BTN 的 77 幾乎都跟注全下。兩家都要再補 47.7bb。CO 跟了後面還有人，BTN 在這條路上已經是最後決定的人，跟完就能發五張牌。'
      ],chart:chart('小盲推、大盲棄牌，CO 或 CO 棄牌後的 BTN 跟注全下率',()=>compare(small,['KQo','KQs','AJo','77'],'jam',(id,h)=>rate(id,'C',h)),
        '兩家拿 AJo 跟注全下的頻率差很大，但跟注和棄牌的 EV 差卻分別只有負 0.017bb 和正 0.070bb。這類邊界容易受策略與求解精度影響。','call')},
      {title:'原來 BTN 願意跟注全下的 AJo，自己就能擋掉一部分',paragraphs:[
        'BTN 面對 CO，最初有 55.2% 的 AJo 平跟。十二組折成 6.624 組。拿 K❤️J❤️ 的你，占走對方一張 J。只剩九種不同花 AJ 可配，這批平跟先縮到 4.968 組。',
        '已經算過第一次平跟，接著只乘上剛才的 97.83%，約有 4.86 組跟注小盲的全下。換拿 K❤️T❤️，沒少掉任何 AJo，會跟注的就有約 6.48 組。單看能擋掉幾組跟注全下，KJs 好像很佔便宜。',
        '但對方若真的亮出 AJo，單挑跑到底，KJs 約 30% 權益，KTs 反而約 41%。中 J 的時候 AJo 也中，換成中 T 則有機會直接領先。少碰到和碰到了能贏多少，剛好往不同方向走。'
      ],chart:chart('小盲拿這兩手推，兩家的 AJo 分別還有幾組會跟注？',()=>compare(small,['KJs','KTs'],'jam',
        (id,h)=>round(combinations(id,'C',['AJo'],h))),
        'CO 的 AJo 全部開池，剩下願意跟注全下的卻不到十分之一組。BTN 一開始只跟了一半多，最後反而是要認真算的那一家。','call',' 組')},
      {title:'換了盲位，遇到整段跟注全下牌的勝率差多少？',paragraphs:[
        '這次把對手願意跟注全下的牌全部放回來，依各組到達這一步的數量和跟注全下比例加權，扣掉 K❤️J❤️，分開估兩家單挑攤牌的權益。兩次碰到 CO 都約 35%，碰到 CO 棄牌後的 BTN 都約 40%。',
        '這樣看，從小盲全部直接推改成大盲只推 15.2%，很難單靠被跟注以後的勝率解釋。回去看一開始的跟注，大盲既便宜又能結束翻前行動。願意把一手好打的同花 K 留在這裡，幾乎不用犧牲收益。'
      ],chart:chart('KJs 在兩盲推，對各家跟注全下的範圍的單挑攤牌權益',()=>[small,big].flatMap(id=>
        both(id,'jam',n=>equity(n,'KJs')).map(([seat,v])=>[nodes[id].actor+' 對 '+seat,v])),
        '只模擬兩人發到底。小盲推時大盲也能跟注全下，CO 跟注全下後 BTN 還能再跟，這些結果都不能從四個百分比讀出來。')},
      {title:'小盲比大盲多推這麼多，兩家就會比較常棄牌嗎？',paragraphs:[
        '先讓小盲推的那一桌，後面的大盲也棄牌。現在兩桌都只剩 CO 和 BTN。拿 K❤️J❤️，按兩家的開池和平跟比例排出所有不撞牌的配法，先讓 CO 回應。只有他棄牌了，才繼續看 BTN 願不願意單獨跟注全下。',
        '再把踢腳換 T。KTs 在兩個盲位全部直接推，乍看像是更容易讓前面兩家棄牌的牌。先用同一個算法驗證。'
      ],chart:chart('假設另一個盲位已經棄牌，CO 和 BTN 都棄牌的估計機率',()=>
        ['J','T'].flatMap(k=>[small,big].map(id=>
          [nodes[id].actor+' · K'+k+'s',bothFold(id+'-jam',['Kh',k+'h'])])),
        '兩桌拿 KTs 都略少收池。換到 BB，KJs 平跟賺 1.816bb，KTs 只剩 1.454bb。比較想推的那手，放棄平跟的代價比較小。這裡沒有把 SB 推時 BB 也跟注全下的可能算進去。')},
    ],
    transfer:'小盲拿 KJs，如果不推，加到 9.8bb 能比平跟多賺多少？',
    resolution:'加到 9.8bb 的 EV 是 0.834bb，只比平跟多 0.017bb，仍比全下少 0.103bb。相同的 KJs 移到大盲，三種入池方式的差距才都縮到 0.01bb 以內。',
    rule:'兩盲都沒位置，卻只有大盲補完就能看翻牌。拿 KJs 比較兩個位置時，還要看 CO 拿較弱的 KTs 面對小盲加到 9.8bb、大盲加到 10.4bb 各有多常反推，哪些組合會平跟。'
  },
  {
    id:'field-squeeze-offsuit',title:'BTN 開、小盲跟，大盲的 AJo 推 50bb，真的有更差的 A 會跟注？',
    focus:'AJo',tags:['Chip EV','50bb','擠壓','squeeze','BTN','SB','BB','AJo','AJs','ATo','價值加注'],
    nodeIds:[ace,'c50-BTN','d50-BTN-SB-2',...replies(ace)],
    focusByNode:{'d50-BTN-SB-2':'ATo',[ace+'-raise']:'ATo',[ace+'-raise-F']:'ATo',[ace+'-jam']:'A9s',[ace+'-jam-F']:'A9s'},
    holding:'AsJd',
    intro:'各 50bb，BTN 開到 2.3bb，小盲補到 2.3bb，大盲拿 A♠️J🔷。底池有 6.6bb，大盲後手還有 49bb。如果直接推，對手願不願意拿踢腳比 J 差的 A 來跟注全下？',
    question:'先看 ATo 和 A9s。BTN 開池後願意拿哪一手跟注全下？若他棄牌，原本只跟的小盲又會怎麼選？',
    feedback:'兩家都會拿 ATo 和 A9s 跟注全下。不過，BTN 開池和小盲平跟之後，兩家還能拿來跟注全下的 ATo 差了好幾倍。要知道大盲用 AJo 推能向誰拿價值，得先算清楚這些組合。',
    sections:[
      {title:'從 A9o 往上，哪一手開始值得直接推？',paragraphs:[
        'BTN 在這桌開到 2.3bb 的比例有 54.04%，A9o、ATo、AJo 都在裡面。小盲有 15.63% 跟。輪到大盲時，原解提供補 1.3bb、加到 10.3bb、直接推，當然也能棄牌。',
        '拿 A9o，加到 10.3bb 能賺 1.260bb，跟也有 1.259bb，推剩 1.166bb。換成 ATo，直接推和加到 10.3bb 幾乎一樣賺。到了 AJo，加到 10.3bb 有 4.997bb，直接推還多賺 0.090bb，十二組全部推。',
        '這時把 J🔷 換成 J♠️，AJs 推能賺 5.809bb，比 AJo 的推還多。可是加到 10.3bb 的 EV 高達 6.119bb，四組都選這個尺寸。AJs 明明比 AJo 更適合跟對手打光，為什麼反而更想留籌碼打翻後？'
      ],chart:chart('大盲拿這四手，推 50bb 比加到 10.3bb 多賺多少？',()=>['A9o','ATo','AJo','AJs'].map(h=>[h,gap(ace,h,'RAI','R10.3')]),
        'ATo 的差距僅 0.002bb，接近求解收斂或取整誤差。AJo 和 AJs 才真正分別偏向不同的尺寸。','jam','bb')},
      {title:'BTN 先決定，小盲等 BTN 棄牌了再決定',paragraphs:[
        '大盲推，底池已經有 55.6bb。BTN 要再補 47.7bb。假設小盲一定會棄牌，最後總共 103.3bb，單看這個單挑結果，要拿回約 46.2% 才打平。實際上小盲還能跟，先看看 BTN 怎麼選。',
        'BTN 的 A9o 全部棄牌，A9s 和 ATo 卻都跟注全下。A9s 若跟注全下比棄牌多 0.177bb。ATo 更明顯，跟注全下比棄牌多 1.164bb。大盲拿 AJo，正好能壓制這兩手，當然希望 BTN 跟注。',
        '若 BTN 棄牌了，換小盲。他再補 47.7bb 就能和大盲單挑。小盲的 ATo 一樣每次都跟注全下，A9s 則只跟注全下 33%。這一步他面對的是大盲整個全下範圍，並不知道這一次是 AJo。'
      ],chart:chart('面對大盲全下，BTN 或 BTN 棄牌後的小盲有多常跟注全下？',()=>compare(ace,['A9o','A9s','ATo','AJo'],'jam',(id,h)=>rate(id,'C',h)),
        'ATo 在兩家都是 100%，代表走到這一步的 ATo 都跟注全下。分母還要回到他們各自的第一輪動作去找。','call')},
      {title:'都說 ATo 每次都跟注全下，一邊九組，另一邊不到兩組',paragraphs:[
        'BTN 十二組 ATo 都開。你拿走 A♠️，對方剩三張 A，每張可配三張不同花的 T，所以還有九組 ATo 會跟注。若你改拿 A♠️T🔷，又會少掉兩組，而且遇到剩下的 ATo 大多分池。',
        '小盲第一次拿 ATo，只用約 17.5% 跟到 2.3bb，大部分早就加到 9.2bb。沿著實際跟注全下的分支，他帶到這一步的 ATo 約 2.11 組。扣掉一張 A，乘上四分之三，只剩約 1.58 組會跟注。',
        '同花 AT 剛好相反，小盲第一輪四組都跟。你手上的 A♠️ 拿走一組，還有三組 ATs 會跟注。那十二組不同花 AT，最後留下來的居然比四組同花 AT 還少。'
      ],chart:chart('大盲拿 AJo，兩家真正留到跟注全下的組合',()=>compare(ace,['ATo','ATs','AJo'],'jam',
        (id,h)=>round(combinations(id,'C',[h],'AJo'))),
        '直接用跟注全下時的到達組數，避免把第一輪跟注率多乘一次。先前顯示的比例有取整，反推可能差零點零幾組。','call',' 組',2)},
      {title:'大盲推的是不是價值牌，要看哪一家跟注全下',paragraphs:[
        '單獨拿 AJo 對 ATo，發到底約有 73% 權益。可是 BTN 的 AK、AQ 也會跟注。扣掉大盲的底牌，把 BTN 每手牌走到這裡的組數乘上跟注率。用整段跟注範圍做單挑模擬，AJo 對 BTN 只剩約 44% 權益。',
        '等 BTN 棄牌，換小盲跟注全下，AJo 卻有約 55% 權益。小盲拿 AJs 在第一輪就全數加注，ATs 卻留著平跟。相同一手牌推下去，遇到一邊可以在被跟注時領先，遇到另一邊則還需要對手棄牌帶來的收益。',
        '用大盲自己的角度驗算。若恰好只被一家跟注全下，現在再冒 49bb 風險，底池最後 103.3bb，需要約 47.4% 權益。這只是單挑那一次的收支，不包含直接收下 6.6bb 或兩家一起跟的結果。'
      ],chart:chart('大盲各手牌對 BTN、對小盲跟注全下的範圍的單挑攤牌權益',()=>compare(ace,['A9o','ATo','AJo'],'jam',equity),
        '從 ATo 升到 AJo，對小盲的權益增加將近 11%。兩列各自估算，沒有把 BTN 棄牌的暗牌分布帶進小盲那列。')},
      {title:'只加到 10.3bb，能留下哪些原本也願意跟注的牌？',paragraphs:[
        '大盲加到 10.3bb，BTN 的 ATo 有 99% 跟、1% 推回來。若 BTN 棄牌，輪到小盲，他的 ATo 卻全部直接推。AJo 在這兩條路上也都會反推。原本想留較差的 A 看翻牌，遇到不同位置，接下來的底池可能差很多。',
        '再看 A9s。BTN 全部跟注，等他棄牌了，小盲的 A9s 有 62.5% 跟，其餘推。你拿 AJo，若有人拿 A9 跟進來，在 A 高牌面就有機會贏踢腳。單看翻前的 EV，還無法分別算出每一項貢獻多少。'
      ],chart:chart('大盲加到 10.3bb，兩家各拿多少比例反推？',()=>compare(ace,['ATo','AJo','A9s'],'raise',(id,h)=>rate(id,'RAI',h)),
        'BTN 的 ATo 絕大多數願意跟你看翻牌，小盲留下的 ATo 則直接把決定丟回來。這裡看的是誰先推，和上一張跟注全下圖的問題不同。','jam')},
      {title:'如果兩家都不拿 ATo 跟注全下，AJo 會少贏多少？',paragraphs:[
        '先讓 BTN 那九組 ATo 全部退出。你拿 A♠️J🔷，原本對 BTN 的跟注全下的範圍約有 44% 權益，現在只剩約 41.5%。如果輪到 SB 單獨跟注全下，原本 ATo 只有約 1.58 組，拿掉以後還有五成以上。',
        '影響不只取決於 ATo 有幾組。BTN 跟注全下的牌約有 112 組，小盲只有約 21 組。兩邊 ATo 占的比例其實都接近 8%。為什麼移除它，損失比較大的還是對 BTN 那一邊？'
      ],chart:chart('大盲拿 AJo，把兩家的跟注全下牌各拿掉 ATo，單挑估計權益',()=>
        [ace+'-jam',ace+'-jam-F'].flatMap(id=>{
          const seat=nodes[id].actor,g=versus(id,'AJo','C');
          return [[seat+' 原本',percent(g.eq)],[seat+' 少 ATo',equityWithout(g,['ATo'])]];
        }),'你對 ATo 有約七成權益。拿掉它，換去打剩下那批牌，對 BTN 只剩四成多，對 SB 還有五成多。同樣少約 8% 的弱牌，要看剩下誰來補這個比例。這裡還沒算對方改棄牌的收益。')},
      {title:'那把 J 也換成黑桃，應該更想推嗎？',paragraphs:[
        '大盲換 A♠️J♠️，全下可以賺 5.809bb，比 AJo 推多了 0.722bb。再看兩手都加到 10.3bb 的情況。AJo 值 4.997bb，AJs 則有 6.119bb，這一次同花多賺了 1.122bb。',
        '想像 BTN 跟，手上還留著剛才的 ATo。翻牌 A high 時，兩手同樣有機會用踢腳贏錢。換成兩張黑桃又沒中一對的牌面，A♠️J♠️ 多了能聽最大同花的機會。保留後手，可以讓這些牌面繼續有下注和反擊的空間。'
      ],chart:chart('大盲面對 BTN 開、SB 跟，全下比加到 10.3bb 多賺多少？',()=>
        ['AJo','AJs'].map(h=>[h,gap(ace,h,'RAI','R10.3')]),
        'AJs 直接推比 AJo 更賺，但加到 10.3bb 的收益增加得更多。大盲拿 AJo 每次都推，換成 AJs 卻每次都加到 10.3bb，保留後手打翻後。',null,'bb')},
    ],
    transfer:'實戰如果小盲會把 ATo 全部先加走，大盲的 AJo 還有同樣多的價值對象嗎？',
    resolution:'在小盲跟進來這條路，先少約 1.58 組原本會跟注到底的 ATo。BTN 的九組還在。要知道大盲拿 AJo 推還是加到 10.3bb 較好，還要看小盲補進什麼牌，再用新策略重算。',
    rule:'問一手牌是不是為了價值推，先把兩個對手分開。逐家找出哪些較弱的牌會跟注全下，算出還剩幾組，再用各自的完整跟注範圍檢查單挑權益。'
  },
].map(withSqueezeStudy);
