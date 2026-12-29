import {chart} from '../../lesson-chart.js';
import {gap,handEV} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent,versus} from './defence-ranges.js';
import {jointFolds} from '../preflop/joint-folds.js';
import {hijack as hj,cutoff as co} from '../preflop/sb25-branches.js';

const smallPairs=['22','55'],suited=['T9s','98s'];
const compare=(hands,read)=>hands.flatMap(h=>[hj,co].map(line=>[h+' 對 '+line.opener,read(h,line)]));
function takeDown(hand,line){
  const cards=[hand[0]+'s',hand[1]+(hand.endsWith('s')?'s':'d')];
  return percent(jointFolds(line.jamBB,line.jam,cards));
}

const pairs={
  slug:'sb-pairs',title:'25bb，小盲平跟 CO 的開池，怎麼有 AA 卻沒有 55？',
  aim:'先看大盲還能做什麼，再比較 22 和 55 各自希望哪些牌跟注、哪些牌棄牌',
  tags:['20bb','25bb','30bb','40bb','50bb','HJ','CO','SB','BB','小對子','平跟','3bet','squeeze'],
  focus:'55',
  nodeIds:[hj.sb,co.sb,hj.flatBB,co.flatBB,hj.jamBB,co.jamBB,hj.jam,co.jam,
    co.raise,co.four,'d20-CO-SB-2','d30-CO-SB-2','d40-CO-SB-2','d50-CO-SB-2'],
  focusByNode:{[hj.flatBB]:'AA',[co.flatBB]:'T9s',[co.jamBB]:'T9s',[co.jam]:'44',
    [co.raise]:'44',[co.four]:'22'},
  holding:'5s5d',
  intro:'8 人桌，大家都有 25bb。HJ 開到 2.1bb，CO 和 BTN 蓋牌，小盲拿到 5♠️5🔷。再放 1.6bb 就有機會看到翻牌，運氣好翻到一張 5，可以贏一個大底池。',
  question:'如果 HJ 也棄牌，換 CO 開到 2.1bb，對手的牌平均弱了一點，55 是不是更適合跟？',
  feedback:'面對 HJ，小盲拿 55 還有 18% 平跟。換到 CO，55 全部推。連 22、33、44 都找不到一組平跟，反倒是 AA 還有 37.5% 只跟到 2.1bb。先看小盲把籌碼放進去之後，下一個輪到誰。',
  sections:[
    {title:'先把小對子從平跟範圍挑出來',paragraphs:[
      '面對 HJ，小盲有 10.74% 的手牌會平跟。22 六組裡平均有 4.56 組，用得最多。33 只有約 5% 會跟，44 又回到 22%。牌變大一點，平跟的比例可以先降再升。',
      '換到 CO，小盲平跟的比例還有 8.23%。翻開來看，22 到 55 都去加注了。22 主要直接推，也有 4% 加到 6.6bb。55 連這個小尺寸都沒用。'
    ],chart:chart('同一手牌換個開池位置，小盲平跟到 2.1bb 的比例',()=>
      compare(smallPairs,(h,line)=>rate(line.sb,'C',h)),
      '兩次都是付 1.6bb 去爭一樣大的底池。同樣的牌、同樣的價格，得看平跟能換到什麼。','call')},
    {title:'小盲補完 1.6bb，大盲只要再跟 1.1bb',paragraphs:[
      'CO 開、小盲跟。現在底池有 6.2bb，大盲再跟 1.1bb，底池就有 7.3bb。只要能分到約 15% 就回本，翻前又沒有人能再加注。連 K8o 都願意跟。',
      '這一局大盲有 60.3% 會跟進來，18.23% 直接推。想研究小盲單挑 CO 的翻牌報表，得先等大盲棄牌。到這一步的機會只有約五分之一。',
      '換成 HJ 開池，大盲比較常蓋，也多了加到 8.1bb 的選項。光看圖裡兩個平跟的結果，還不能把差距全部歸給開池位置。'
    ],chart:chart('大盲面對小盲的不同選擇，有多少牌直接棄牌？',()=>
      [['HJ 開，小盲跟',hj.flatBB],['CO 開，小盲跟',co.flatBB],['HJ 開，小盲推',hj.jamBB],['CO 開，小盲推',co.jamBB]]
        .map(([label,id])=>[label,rate(id,'F')]),
      '這張圖只問大盲。小盲推完，大盲就算棄牌，原先開池的人也還能跟。','fold')},
    {title:'如果大盲拿到 T9s，你希望他推進來嗎？',paragraphs:[
      '固定 CO 開池。小盲直接推，大盲的 T9s 全部棄牌。小盲平跟，大盲同一手 T9s 卻會直接推 25bb。前面有人開池、有人平跟，後面再加注，這個動作叫 squeeze。',
      '小盲拿 AA，當然很樂意給 T9s 這個機會。換成 55，單挑發完五張公共牌，對 T9s 只有約 47.6% 權益。原解拿 22、44、55 都不平跟。假設小盲破例拿這幾手平跟，大盲還是照原來的範圍推，哪幾手夠跟注全下？',
      '先假設 CO 退出。小盲還要補 22.9bb，跟完有兩份 25bb、CO 的 2.1bb 和 1bb 前注，合計 53.1bb。打平要約 43.1%。這個試算保留大盲原來的推牌，沒有推算 CO 在這裡會拿哪些牌棄牌。'
    ],chart:chart('小盲平跟後，對大盲 squeeze jam 範圍的單挑權益',()=>
      ['22','44','55','AA'].map(h=>[h,percent(versus(co.flatBB,h,'RAI').eq)]),
      '只扣已知底牌，按對手各手牌的推牌比例加權。22 低於剛算的門檻，55 高一些。若 CO 也跟，對手和價格都會改。',null,'%',2)},
    {title:'55 先推，能把哪些牌打掉？',paragraphs:[
      '回到小盲第一次決定。推 25bb，現在能直接拿到的底池是 4.6bb。CO 的 KJo 開池後面對全下每次都棄牌。如果讓 KJo 和 55 一路看到河牌，KJo 還能分到約 47% 的底池。這就是逼對手放棄權益的好處。',
      '只看開池方，大盲先蓋以後，HJ 棄牌 64.76%，CO 棄牌 65.57%。差不到 1%。剛才看到大盲面對 CO 這邊的小盲推牌，還會多跟一點。兩家真的更容易同時蓋嗎？'
    ],chart:chart('小盲全下，兩家都棄牌的估計機率',()=>compare(smallPairs,takeDown),
      '扣掉小盲兩張牌，再把大盲跟開池方能同時拿到的底牌逐一配對。沒有還原前面棄掉的牌。換到 CO，這兩手直接拿下底池的機會都沒有增加。','fold')},
    {title:'同樣多跟一手 44，22 和 55 的感受剛好相反',paragraphs:[
      '大盲棄牌。HJ 拿 44 會放棄，CO 卻有 47.5% 願意跟小盲的全下。六組乘上這個比例，平均約 2.85 組。換你拿 22，遇上這些 44 只有約 19% 權益。改拿 55，就變成約 82%。',
      '試著讓 CO 把 44 全部棄掉，其他手牌的跟注比例都先固定。現在只問一件事，假設已經被跟，對留下來的牌有多少權益？'
    ],chart:chart('只移除 CO 的 44，被 CO 跟住時的權益',()=>smallPairs.flatMap(h=>{
      const call=versus(co.jam,h,'C');
      return [[h+' 原本',percent(call.eq)],[h+' 拿掉 44',equityWithout(call,['44'])]];
    }),'移除 44，22 的權益升了，55 反而下降。這個試算只換跟注範圍。要算全下整體賺多少，還要加回多贏下的底池。')},
    {title:'既然願意推，為什麼還有 22 加到 6.6bb？',paragraphs:[
      '拿 22 先推，CO 願意用 44 跟注全下，對我們很不利。加到 6.6bb，CO 拿 44 有 25% 直接棄牌，另外 75% 只跟注。即使進了翻牌，也還有機會用後面的下注讓 44 放棄。',
      'CO 如果改拿 A4s，遇到直接推會棄牌，碰到 6.6bb 卻會全部反推。輪回小盲，只要補 18.4bb 去爭 52bb，打平需要約 35.4% 權益。走到這裡的 22 每次都跟注全下，跟注比棄牌多賺 2.484bb。'
    ],chart:chart('25bb 面對 CO，全下比另外兩種打法各多賺多少？',()=>smallPairs.flatMap(h=>[
      [h+' 推相對平跟',gap(co.sb,h,'RAI','C')],[h+' 推相對 6.6bb',gap(co.sb,h,'RAI','R6.6')]]),
      '22 在第一次決定時，加到 6.6bb 跟直接推都賺 0.217bb。後來跟注全下多賺的 2.484bb 只比較當下跟注和棄牌的 EV，不能再加到前面的 EV。','jam','bb')},
    {title:'多五個大盲，平跟範圍又換了一批牌',paragraphs:[
      '同樣是 CO 開到 2.1bb。到了 30bb，22 約 85% 平跟，55 約 66% 平跟，其他的 55 加到 7.5bb。剛才留在平跟裡的 AA，現在每次都加到 7.5bb。',
      '手上的錢多了，推完贏到的盲注和開池金額卻一樣。平跟有機會在中三條時多贏一筆，沒中又碰到壓力也可以少放一些。AA 可以先把底池造大，讓較弱的牌翻後跟注一兩次就有機會打光。'
    ],chart:chart('面對 CO，55 全下比平跟多賺多少？',()=>
      [20,25,30,40,50].map(d=>[d+'bb',gap('d'+d+'-CO-SB-2','55','RAI','C')]),
      '20bb 開到 2bb，小盲只能平跟、全下或棄牌。25、30bb 都開到 2.1bb，最適合直接比較。40 和 50bb 開到 2.3bb，繼續推的代價逐漸明顯。','jam','bb')}
  ],
  transfer:'復盤一手 25bb 的牌，看到小盲平跟 CO，翻牌來 5❤️4🔷2☘️。小盲有多少暗三條？',
  resolution:'三種可能都沒有。55、44、22 在翻前都已經加注了。換成 40bb，同樣面對 CO，這三手都平跟，扣掉公共牌，每種暗三條還有三組。同一張翻牌，小盲能拿到的強牌差了九組。',
  rule:'要看小盲平跟後有什麼牌，先找他把哪些口袋對拿去推，再看哪些大對留下來等大盲加注。'
};

const connectors={
  slug:'sb-connectors',title:'25bb，小盲拿 T9s 幾乎全部直接推，98s 差在哪裡？',
  aim:'先數兩家會不會一起蓋，再拿掉三種口袋對，找出同花連張被跟注以後的差別',
  tags:['20bb','25bb','30bb','40bb','HJ','CO','SB','BB','同花連張','阻擋','3bet','4bet'],
  focus:'T9s',
  nodeIds:[co.sb,hj.sb,co.jamBB,co.jam,hj.jamBB,hj.jam,co.raise,co.four,
    'd20-CO-SB-2','d30-CO-SB-2','d40-CO-SB-2'],
  focusByNode:{[co.jamBB]:'99',[co.jam]:'99',[hj.jamBB]:'88',[hj.jam]:'88',[co.raise]:'88',[co.four]:'98s'},
  holding:'Ts9s',
  intro:'CO 開到 2.1bb，BTN 棄牌，輪到小盲。大家都有 25bb。拿 T♠️9♠️，大約 98% 直接推。把 T♠️ 換成 8♠️，還是同花連張，解卻變成九成多平跟，剩下加到 6.6bb，一次都不推。',
  question:'T9s 多擋了一張 T，推下去比較容易讓兩家都棄牌嗎？',
  feedback:'把大盲和 CO 的牌搭在一起算，拿 T9s 和 98s 推，約有 59% 可以直接收走底池。兩手只差 0.02%。真正值得比較的，是對手還能拿哪幾組口袋對跟注全下。',
  sections:[
    {title:'先往前挪一個位置',paragraphs:[
      '換 HJ 開到 2.1bb，CO 和 BTN 棄牌。小盲拿 T9s 只有約 14% 直接推。平跟、加到 6.6bb、全下，三種打法都賺 0.226bb。換回 CO 開池，全下有 0.284bb，平跟還有 0.273bb。',
      '所以 14% 和 98% 之間看起來差了很遠，兩次把 T9s 拿去平跟，最大代價只有 0.011bb。再看 98s，推給 HJ 會虧 0.020bb，推給 CO 也虧 0.024bb。兩次平跟都還有錢賺。'
    ],chart:chart('只換開池方，小盲拿同花連張全下的比例',()=>compare(suited,(h,line)=>rate(line.sb,'RAI',h)),
      '98s 兩次都不推。先找出它少了什麼，再判斷 T9s 這次有沒有值得全下的理由。','jam')},
    {title:'擋了一張 T，還有一張 8 放回去了',paragraphs:[
      '大盲棄牌，CO 拿 88、99、TT 都會跟注全下。小盲拿 T♠️9♠️，CO 可以有六組 88、三組 99、三組 TT。換 9♠️8♠️，變成三組 88、三組 99、六組 TT。',
      '加起來兩邊都是十二組。差別是 98s 留給 CO 六組 TT，T9s 留給對手的卻是六組 88。再把其他願意跟的牌放回來，大盲還要先決定一次，兩家一起蓋的機會如下。'
    ],chart:chart('大盲和開池方同時棄牌的估計機率',()=>compare(suited,takeDown),
      '固定小盲花色，按各自的翻前範圍和棄牌比例加權，排除兩家互相撞牌的配法。未還原先前其他座位的棄牌。面對 CO，T9s 連這一點點差距都沒占到便宜。','fold')},
    {title:'遇到 99，兩手都擋了一張 9',paragraphs:[
      '把對手的牌攤開。你拿 T♠️9♠️，他拿 9❤️9🔷。翻牌 T☘️5🔷2❤️，你靠那張 T 取得領先。換你拿 9♠️8♠️，翻牌也跟著降一級變成 8☘️5🔷2❤️。你一樣中頂對，卻還是輸給 99。',
      '再把對手換成 88。T9s 有兩張比 8 大的牌，98s 只剩一張 9 能靠中對超車。而且你拿 8，把自己對上 88 的機會從六組擋成三組，卻把更難打的 TT 多放回去三組。'
    ],chart:chart('只對上一種口袋對，發完五張公共牌的估計權益',()=>
      ['99','88'].flatMap(pair=>suited.map(h=>[h+' 對 '+pair,
        percent(versus(co.jam,h,'C').kept.find(k=>k.name===pair).eq)])),
      '遇上 99 差了約 21%。碰到 TT，兩手都很難只靠中一對贏，權益各只剩約 18%。')},
    {title:'把這十二組拿掉，結果會反過來嗎？',paragraphs:[
      '先固定大盲已經棄牌，拿兩手牌去對 CO 願意跟注全下的整段範圍。T9s 約有 37.2% 權益，98s 約 36.4%。剛才只看 99 差了兩成多，混進所有跟注全下的牌，剩不到 1%。',
      '現在先讓 CO 把 88、99、TT 都棄牌，其他牌的跟注比例照舊。只比較被跟以後的攤牌權益，這次輪到 98s 略占上風。',
      '為什麼其他牌會幫到 98s？舉 ATo 為例，T9s 雖然擋掉三組，真遇上剩下九組卻只有約 32% 權益。98s 一組都沒擋，兩張牌反而都有機會靠中對贏，權益約 41%。'
    ],chart:chart('大盲棄牌，小盲對 CO 跟注全下範圍的單挑權益',()=>{
      const calls=suited.map(h=>versus(co.jam,h,'C'));
      return [...calls.map((call,i)=>[suited[i]+' 原本',percent(call.eq)]),
        ...calls.map((call,i)=>[suited[i]+' 拿掉三對',equityWithout(call,['88','99','TT'])])];
    },'只變動跟注範圍，沒有重算策略。這個反轉能指出哪些牌影響攤牌，還不能解釋全下 EV 的全部差距。')},
    {title:'98s 不想先推，怎麼還會加到 6.6bb？',paragraphs:[
      '小盲拿 98s，約 8.5% 加到 6.6bb。這次大盲棄牌。CO 拿 AA，碰到小盲全下當然會跟注，面對 6.6bb 卻全部平跟。88 也有 93.5% 只跟。小盲就算被反推，也比較少碰到這兩手。',
      '多出來哪些牌？CO 拿 55 有 82.5% 推，A4s 更是從遇到全下就放棄，變成每次都推回來。98s 對 55 有兩張高牌，對 A4s 中一對也有機會領先。'
    ],chart:chart('小盲加到 6.6bb，大盲蓋牌，CO 推回 25bb 的頻率',()=>
      ['AA','88','55','A4s'].map(h=>[h,rate(co.raise,'RAI',h)]),
      '小盲面對的是 CO 選來反推的牌。翻前只跟 6.6bb 的那一大批強牌，會出現在另一個底池裡。','jam')},
    {title:'現在還要再放多少？',paragraphs:[
      '剛才小盲直接推，等於再放 24.5bb。這次已經加到 6.6bb，現在遇到推，只剩 18.4bb 要補。跟完同樣有 52bb，打平門檻降到約 35.4%。',
      '扣掉手上的兩張牌，98s 對 CO 反推範圍估計有 39.1% 權益。原解走到這裡的 98s 每次都跟注全下。換成 A9o，大約只剩 35.5%，剛好壓在門檻附近。'
    ],chart:chart('小盲加到 6.6bb 後面對 CO 全下，跟注比棄牌多賺多少？',()=>
      ['T9s','98s','A9o','QJo'].map(h=>[h,gap(co.four,h,'C','F')]),
      '這張圖用原解。前面的權益試算沒有重建其他人的棄牌範圍，不能直接乘上底池取代這張圖。A9o 有時跟注，有時棄牌，兩者的 EV 只差 0.003bb，可能受收斂誤差影響。','call','bb')},
    {title:'30bb 也要拿 T9s 推 CO 嗎？',paragraphs:[
      '再多五個大盲，CO 一樣開到 2.1bb。T9s 和 98s 現在都只平跟。小盲想直接拿走的仍然只有 4.6bb，被跟以後卻要把更多錢放進去。T9s 全下比平跟少賺 0.025bb。',
      '到了 40bb，CO 開到 2.3bb。T9s 推比跟少賺 0.217bb，98s 的差距更大，約 0.53bb。不過 98s 還有 44% 會加到 8.6bb，跟平跟的收入只差 0.002bb。想加注，已經有比直接推更合適的尺寸。'
    ],chart:chart('同樣面對 CO，小盲拿 T9s 全下比平跟多賺多少？',()=>
      [20,25,30,40].map(d=>[d+'bb',gap('d'+d+'-CO-SB-2','T9s','RAI','C')]),
      '20bb 開到 2bb，沒有非全下 3bet。20bb 和 25bb 雖然都常推，EV 跟平跟仍很接近。最值得先修正的是深了以後還在推。','jam','bb')}
  ],
  transfer:'下一次拿到同花連張，看到自己剛好擋住對手三組口袋對，還缺哪一步？',
  resolution:'把另一張牌也換回去算一次。這手如果擋到的是 88，卻多留下三組 TT，就算讓對手跟進來的總組數沒變，自己被跟注以後的處境也差很多。最後再比較直接推、平跟和非全下 3bet 的 EV。',
  rule:'擋掉多少組影響對手能不能跟，留下哪幾組影響被跟以後還能贏多少。'
};

const positions=['HJ','CO'],jacks=['JTs','JTo'];
const defend=seat=>'d40-'+seat+'-SB-2';
const blind=seat=>'br-'+defend(seat)+'-RAI';
const facing=seat=>blind(seat)+'-F';
const reply=(seat,k)=>versus(facing(seat),k,'C');
const across=fn=>positions.flatMap(seat=>jacks.map(h=>[h+' 對 '+seat,fn(seat,h)]));
const deep=[[35,'R8.3'],[40,'R8.6'],[60,'R9.8'],[100,'R10.5']];

// Counterfactual. Keep both dead blinds and the ante but remove the BB's
// right to call. This is deliberately compared with the actual SB decision.
function afterBlindFold(seat,h){
  const {share,eq}=reply(seat,h);
  return +((1-share)*4.8+share*(82*eq-39.5)).toFixed(3);
}

const jackTen={
  slug:'sb-jt',title:'40bb 小盲拿 JTo，算出推了賺 0.88bb，漏算了誰？',
  aim:'把開池方面對全下的回應，和小盲決定要不要推的那一刻分開',
  tags:['35bb','40bb','60bb','100bb','SB','BB','HJ','CO','3bet','阻擋效應'],
  focus:'JTs',nodeIds:[...positions.map(defend),...positions.map(blind),...positions.map(facing),
    ...positions.map(p=>'c40-'+p),...deep.filter(([d])=>d!==40).map(([d])=>'d'+d+'-CO-SB-2')],
  focusByNode:Object.fromEntries(positions.flatMap(p=>[[facing(p),'AJo'],[blind(p),'88']])),
  replayFrom:defend('CO'),holding:'JsTs',
  intro:'40bb，CO 開到 2.3bb，BTN 棄牌。你在小盲拿 J♠️T♠️，考慮推 40bb。先去查 CO 遇到全下的牌，再把自己被跟注時的勝率算進去。算完發現，連 J♠️T☘️ 這樣推好像都能賺。',
  question:'JTo 在這桌一次都沒推。剛才的算法，是哪一步開始出問題？',
  feedback:'大盲還沒決定。你查到 CO 怎麼跟注全下的時候，大盲已經蓋牌了。先照原本的想法算一遍，看看哪些步驟可以保留，最後再回到小盲真的要做決定的那一刻。',
  sections:[
    {title:'同花的 JT，面對 CO 跟面對 HJ 差很多',paragraphs:[
      '面對 CO 的 2.3bb，小盲拿 JTs 約七成直接推，19% 加到 8.6bb，不到一成平跟。換成 HJ 同樣開到 2.3bb，完全不推，約三分之二平跟，其餘加到 7.8bb。',
      '改成 JTo，兩桌都不推。面對 CO 還有 55.5% 平跟、29% 加到 8.6bb。面對 HJ，十二組全部棄牌。',
      '同樣擋住一張 J 和一張 T，有沒有同花會讓對手的棄牌率改變很多嗎？'
    ],chart:chart('40bb 小盲拿 JTs，跟注和全下各有多少？',()=>positions.flatMap(seat=>[
      ['對 '+seat+' 跟注',rate(defend(seat),'C','JTs')],['對 '+seat+' 全下',rate(defend(seat),'RAI','JTs')]
    ]),'兩桌剩下的都是非全下 3bet。接著只看小盲推了、大盲也蓋了以後，開池方會怎麼辦。',['call','jam','call','jam'])},
    {title:'手上有一張 J、一張 T，對手還有幾組 JT？',paragraphs:[
      'CO 的 JTs 和 JTo 都會開池，遇到小盲推、大盲蓋牌，這十六組全部棄牌。先把眼前的牌具體放進去。',
      '你拿 J♠️T♠️，剩三張 J 和三張 T。配對以後有九組 JT，其中三組同花、六組不同花。換成 J♠️T☘️，黑桃缺 J，梅花缺 T，只剩兩組同花和七組不同花。',
      '因為 CO 拿這兩種 JT 都會開池，面對全下又都棄牌，兩次剛好都留給對手九組可以棄掉的牌。如果換一桌只有同花 JT 會開，可就會差一組。'
    ],chart:chart('你拿一手 JT，CO 能開池再棄牌的 JT 還有幾組？',()=>jacks.flatMap(h=>{
      const {kept}=versus(facing('CO'),h,'F');
      return jacks.map(k=>['拿 '+h+' 留 '+k,kept.find(x=>x.name===k).w]);
    }),'同花和不同花的底牌，擋掉的組合內容可能不同。先看對面會不會把這兩種組合分開打。','fold',' 組')},
    {title:'CO 有更多組牌會跟注全下，怎麼反而更常棄牌？',paragraphs:[
      '先看 AJo 和 ATo。HJ 兩手都開，被推以後兩手都蓋。換成 CO，AJo 跟注八成，ATo 也會跟注一部分。',
      '你拿 JT，CO 原本十二組 AJo 少了三組。九組乘上八成，還有 7.2 組會跟注全下。ATo 也剩九組，乘上 12%，多 1.08 組會跟注全下。光這兩手就比 HJ 多了八組以上。',
      '把所有牌加起來，HJ 約有 84 組跟注全下，CO 約有 98 組跟注全下。到這裡還不能直接說 CO 跟注頻率比較高。'
    ],chart:chart('小盲推、大盲蓋，開池方拿 AJo 和 ATo 有多常跟注全下？',()=>positions.flatMap(seat=>
      ['AJo','ATo'].map(h=>[seat+' '+h,rate(facing(seat),'C',h)])),
      '這裡顯示拿到這一手時的跟注率。要換成會跟的組數，先扣掉你手裡的 J 或 T。','call')},
    {title:'多了十四組跟注全下，卻也多了八十組棄牌',paragraphs:[
      'HJ 開了約 29%，CO 開了約 37%。扣掉你手上的 JT，把原本開池的牌照比重重算，HJ 還有約 346 組，CO 有約 440 組。',
      'HJ 有 84 組跟注全下、262 組棄牌。CO 有 98 組跟注全下、342 組棄牌。各自除以開池組數，CO 的棄牌率反而更高。'
    ],chart:chart('已經過了大盲這一關，開池方有幾成蓋牌？',()=>across((p,h)=>percent(1-reply(p,h).share)),
      '這兩桌只扣掉你手上的 JT。大盲和其他棄牌者的牌沒有翻開，不另外猜他們各拿走哪些花色。','fold')},
    {title:'同花的價值，這次要看被跟注以後',paragraphs:[
      '對 HJ 會跟注全下的牌，JTs 有約 36% 攤牌權益，JTo 剩 33%。對 CO 也差 3% 以上。CO 會用更多牌跟注全下，裡面卻有剛才多出來的 AJo、ATo，對面中 J 或 T 時，你還有踢腳的麻煩。',
      '兩家都放了 40bb，大盲和前注還留在底池裡，合計 82bb。只算被跟注的時候，對 CO 多出來的 3.41% 權益，平均能多拿 82 × 3.41%，約 2.8bb。對手雖然只在兩成多的情況跟注，這一項還是很有分量。'
    ],chart:chart('假設只剩開池方跟注全下，小盲的攤牌權益',()=>across((p,h)=>percent(reply(p,h).eq)),
      '兩手拿到的棄牌率接近。真的打到攤牌，JTs 可以靠同一個花色的兩張底牌一起做成同花。')},
    {title:'先假設大盲每次都棄牌',paragraphs:[
      '小盲已經放了 0.5bb，推 40bb 還要放 39.5bb。所有人棄牌，比你現在放棄多拿 4.8bb，裡面也包含你剛才放下的半個盲。',
      '拿 JTo 對 CO。約 78% 直接贏 4.8bb。剩下約 22% 被跟注，82bb 乘上約 32.6%，能拿回約 26.7bb。扣掉多放進去的 39.5bb，被跟一次平均虧約 12.8bb。',
      '把賺的和虧的各乘上發生的機會，加起來約賺 0.88bb。換成 JTs，這個算法甚至會算到賺約 1.5bb。'
    ],chart:chart('把大盲當成已經棄牌，按開池方原來的回應估計小盲推的 EV',()=>across(afterBlindFold),
      '這是一個刻意簡化的試算。大盲的 1bb 還在底池裡。就算他拿到原本會跟注的強牌，這裡也算他棄牌。','jam','bb',2)},
    {title:'把大盲手上的兩張牌發回去',paragraphs:[
      'CO 開池，小盲推，大盲的 88 和 AJs 都跟注全下。換成 HJ 開池，大盲的 88 只有 53% 會跟注全下，AJs 則是全部棄牌。整段範圍加起來，兩桌大盲約有 7% 和 5% 會進來。',
      '現在先扣掉你手上的 JT，再讓大盲和開池方各拿兩張不重複的牌。每一種合法搭配都先看大盲是否棄牌。大盲棄牌，才看開池方會不會跟著棄牌。這樣重算，CO 那桌直接拿走底池的機會從剛才接近 78% 降到約 73%。',
      '少 5% 會差很多嗎？原本不必攤牌就能拿回 4.8bb，遇到大盲願意跟的牌，JTo 單獨對上只有約 31% 權益。偶爾少收 4.8bb，還可能另外虧十幾個大盲，兩邊加起來就很可觀。'
    ],chart:chart('小盲推 40bb，大盲和開池方都棄牌的機會',()=>across((p,h)=>
      takeDown(h,{jamBB:blind(p),jam:facing(p)})),
      '兩個人的底牌可能互相擋到，所以逐一扣除衝突的組合。更前面已經棄牌的人拿走什麼，這次沒有另外估計。','fold')},
    {title:'回到小盲現在要不要推',paragraphs:[
      '真正輪到小盲，JTo 對 CO 直接推，比棄牌少約 0.29bb。對 HJ 也少約 0.36bb。剛才兩個看起來能獲利的全下，回到有大盲的牌局就都虧了。',
      '大盲拿到大對子或 AK，也可能跟注全下。這時即使 CO 棄牌，你也不能直接贏下眼前的 4.8bb。CO 如果也跟，還得跟兩個對手一起攤牌。',
      '前面的試算只用開池方在大盲棄牌後的回應，還簡化了其他棄牌帶走的組合。兩張圖的差額提醒你這些條件有多重要，不能直接把它當作大盲某一手牌造成的損失。'
    ],chart:chart('保留大盲的決定，原解裡小盲推比棄牌多賺多少？',()=>across((p,h)=>gap(defend(p),h,'RAI','F')),
      '小盲拿 JTs，兩桌推都比棄牌好。要決定是否推，還得和平跟、非全下 3bet 比。','jam','bb',2)},
    {title:'既然 JTs 兩桌推都能賺，為什麼 HJ 那桌一次都沒推？',paragraphs:[
      '對 HJ，JTs 跟注和加到 7.8bb 都值 0.479bb，直接推值 0.471bb。三個選擇差距很小。對 CO，跟注值 0.523bb，加到 8.6bb 和推都在 0.524bb。這種小差距可能包含求解的收斂誤差。',
      '所以第一張圖看起來差了 70% 多，真正要改的是選牌。從 JTs 換成 JTo，不能再把全下沿用。再看 CO 那桌，把碼量加深，連 JTs 推和非全下 3bet 的差距也開始明顯了。',
      '如果 40bb 對 CO 拿 JTs 不確定要不要推，非全下 3bet 和平跟都接近。到了 100bb，選擇加到 10.5bb 和繼續推 100bb，一次就差 1.67bb。最值得花時間調整的是後面這種差距。'
    ],chart:chart('固定 CO 開池，小盲拿 JTs，直接推比非全下 3bet 多賺多少？',()=>deep.map(([d,c])=>
      [d+'bb',gap('d'+d+'-CO-SB-2','JTs','RAI',c)]),
      '35bb 加到 8.3bb，40bb 加到 8.6bb，60bb 加到 9.8bb，100bb 加到 10.5bb。負數表示用上面列的尺寸 3bet 更有利。',null,'bb',2)}
  ],
  transfer:'小盲拿 JTo 推，CO 會棄牌將近八成。能不能就說這次全下有將近八成機會直接拿走底池？',
  resolution:'那是大盲棄牌後，CO 也棄牌的機會。照兩家的行動順序，扣掉底牌衝突的組合，兩家都棄牌的機會估計約 73%。',
  rule:'復盤全下，先數還有幾個人沒決定，再看誰會跟注全下。最後把全下和其他能獲利的選擇比一次，才知道差距值不值得調整。'
};

export const smallBlindDefence=[pairs,connectors,jackTen];
