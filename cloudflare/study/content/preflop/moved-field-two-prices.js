import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tags=['非對稱碼量','Chip EV','20bb','CO','BTN'];
const jam=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.jam).code;
const equity=(id,hero,code)=>percent(versus(id,hero,code).eq);
const against=(id,hero,code,villain)=>percent(versus(id,hero,code).kept.find(x=>x.name===villain).eq);
const replies=['LJ-HJ','LJ-CO','LJ-BTN','HJ-CO','HJ-BTN'];
const after=code=>replies.map(r=>'ft-8012-'+r+'-'+code);
const push=after('RAI'),min=after('R2'),btn=[push[2],push[4]];
const first=btn.map(id=>nodes[id].parent);
const high=['AA','AKs','AKo','AQs','AQo','AJs','AJo','ATs','ATo'],low=['22','33','44'];

export const nineNext={
  id:'moved-field-nine-next',title:'BTN 拿 A9s，為什麼跟 HJ 的 14bb，卻不跟 LJ 的 16bb？',
  focus:'A9s',holding:'As9s',tags:[...tags,'LJ','HJ','A9s','KJs'],
  nodeIds:[btn[0],btn[1],...push.filter(id=>!btn.includes(id)),...min,...first],
  intro:'前面兩家棄牌，LJ 推 16bb，HJ 和 CO 都棄。你在 BTN 拿 A♠️9♠️，有 26bb，後面小盲有 13bb，大盲有 18bb。',
  question:'你先算跟 16bb 要有幾成權益。若改成 LJ 棄牌，換 HJ 推 14bb，門檻只降不到 0.5%，你會改主意嗎？',
  feedback:'拿 A9s 面對 LJ 推 16bb，每次都棄牌。換成 HJ 推 14bb，約 98% 跟注，其餘推到 18bb。兩盲和自己的籌碼都沒動，先把多出來的兩個大盲和對方會推的手牌分開來看。',
  sections:[
    {title:'要跟，還是連大盲一起推？',paragraphs:[
      '你有 26bb，後面最多只跟得到 18bb。若想讓大盲也得拿全部籌碼決定，加到 18bb 就夠了。除非他也跟，超過前面那位玩家的部分會退回來。',
      '面對 LJ，跟或推都比棄牌少約 0.18bb。換 HJ 推，你只跟 14bb 或加到 18bb 都比棄牌多約 0.86bb。要不要打，兩次差了超過 1bb。決定打以後兩個動作倒是差不多。'
    ],chart:chart('BTN 拿 A9s，對兩位全下玩家跟或再推比棄牌多賺多少？',()=>
      btn.flatMap((id,i)=>[['C','跟'],[jam(id),'推']].map(([code,label])=>[nodes[first[i]].actor+' 推，你'+label,gap(id,'A9s',code,'F')])),
      '面對 HJ 時，原解約 98% 只跟，推到 18bb 只有約 2%。這兩個動作的 EV 只差約 0.001bb。',['call','jam','call','jam'],'bb')},
    {title:'兩個人都能只開到 2bb',paragraphs:[
      'LJ 輪到他第一個入池，有兩成的牌會打，但只有 3.55% 直接全下。HJ 有約四分之一的牌入池，直接推的部分卻擴大到 11.56%。',
      '挑口袋 33 看。LJ 會棄牌，HJ 反而每次推。再挑 A9s，LJ 自己拿到還有約六成會推，HJ 拿到卻只開到 2bb。不能直接把 LJ 的推牌抄下來，再替 HJ 多加幾手。'
    ],chart:chart('前面全棄時，LJ 和 HJ 分別拿多少牌開到 2bb 或推？',()=>
      first.flatMap(id=>[['R2','2bb'],['RAI','全下']].map(([c,label])=>[nodes[id].actor+' '+label,rate(id,c)])),
      '每一列的分母都是輪到該座位第一個入池的所有手牌。HJ 仍有將近 13% 只開 2bb。',['raise','jam','raise','jam'])},
    {title:'遇上大 A 的組數變多，機會卻變小',paragraphs:[
      '先拿掉你的 A♠️9♠️。兩家拿 AA 和 ATs 到 AKs 都只開到 2bb。LJ 直接推的大 A 只有 AJo 和 AQo，合計約 12.5 組。HJ 多了 ATo 和一部分 AKo，合計約 30 組。這樣碰到 HJ 全下，中 A 更容易輸踢腳嗎？',
      '再把分母放回去。LJ 約 42 組裡有 12.5 組，將近三成。HJ 約 129 組裡有 30 組，只占約 23%。連最小的三種口袋對，HJ 就多推了十一組以上。'
    ],chart:chart('拿掉 A9s，兩個全下範圍裡大 A 和小對各有幾組？',()=>
      first.flatMap(id=>[[undefined,'全部'],[high,'AA、AT+'],[low,'22 至 44']].map(([hands,label])=>
        [nodes[id].actor+' '+label,round(combinations(id,'RAI',hands,'A9s'),2)])),
      '這裡的 AT 以上含同花和不同花，另加 AA。組數只扣掉你的兩張牌，還沒利用前面幾家的棄牌資訊。',null,' 組')},
    {title:'輪到 HJ 推兩張高牌，哪一種最麻煩？',paragraphs:[
      'HJ 拿 AJo 和 KQo 都會直接推。想像翻牌 A❤️7🔷2☘️，對方若是 A☘️J♠️，你有頂對仍然落後。換成 K☘️Q♠️，連翻牌沒發 A 的時候，你本來也有機會靠 A 高牌贏。',
      '對 33 則接近一人一半。只知道對手會多推小對，還不知道 A9s 能不能跟，因為用 AJo、KQo 還是 33 補滿十組，結果差很多。'
    ],chart:chart('A9s 單挑 HJ 願意推的三種牌，從翻前打到河牌各分到多少？',()=>
      ['AJo','KQo','33'].map(h=>['對 '+h,against(first[1],'A9s','RAI',h)]),
      '圖中按合法花色估計平均攤牌權益。A9s 對 KQo 約六成，對 AJo 卻只剩約三成。')},
    {title:'算出兩邊都能跟，哪一步少算了人？',paragraphs:[
      '先假設兩盲一定棄牌。跟 LJ 是 16 除以 34.5，約需 46.38%。跟 HJ 是 14 除以 30.5，約需 45.90%。用剛才的全下範圍各算一次單挑權益，兩次都過關。',
      '尤其對 LJ，估計分到 47.23% 的 34.5bb 再扣 16bb，看起來還能多約 0.29bb。回到開頭，原解只跟反而虧約 0.18bb。單挑時不到 1% 的餘裕，放回整桌已經不夠。',
      '小盲可以跟進 13bb，大盲可以跟或推到 18bb。前面已經棄牌的人也會影響剩下的牌。光看這兩個結果，還不能把約 0.47bb 的落差全算到大盲身上。'
    ],chart:chart('先忽略旁人的動作，A9s 單挑兩個全下範圍各有多少權益？',()=>
      first.map(id=>['對 '+nodes[id].actor,equity(id,'A9s','RAI')]),
      '對 HJ，單挑權益超過跟注門檻約 4.89%。這裡算到攤牌，還沒有替兩盲決定跟棄。')},
    {title:'同樣跟 14bb，在 HJ 自己拿到 A9s 呢？',paragraphs:[
      'LJ 推 16bb，你若坐到 HJ 只剩 14bb。假設後面都棄，你跟 14bb 爭 30.5bb，跟剛才 BTN 面對 HJ 一分不差。可是這次全下的是 LJ，你身後還有 CO、BTN 和兩盲，原解每次都棄牌。',
      '坐到 CO 有 22bb，能跟滿 LJ，背後還有 26bb 的 BTN。兩個位置都跟不起。就算讓 LJ 棄牌，換 HJ 先推，CO 跟 14bb 能賺的也比 BTN 少約 0.27bb。'
    ],chart:chart('換三個座位拿 A9s，跟注全下比棄牌多多少 EV？',()=>
      push.map((id,i)=>[replies[i].replace('-',' 推給 '),gap(id,'A9s','C','F')]),
      '第一列和最後一列都只跟 14bb。中間兩列面對 LJ，要跟滿 16bb。','call','bb')},
    {title:'如果 LJ 或 HJ 都只開到 2bb',paragraphs:[
      'LJ 開到 2bb，HJ 拿 A9s 還有約 28% 平跟，跟棄只差約 0.004bb。換 CO 幾乎都跟，到了 BTN 每次都平跟。這三個位置都不會直接推。',
      '若 HJ 開到 2bb，CO 拿 A9s 約 43% 跟，其餘加到 5bb。等到 CO 棄、輪到 BTN，卻幾乎每次加到 18bb。剛才 HJ 先推 14bb，你大多只跟。對方只放 2bb 時，現在換你能逼他棄牌。'
    ],chart:chart('兩位短碼只開到 2bb，後面的人拿 A9s 會平跟或推多少？',()=>
      min.flatMap((id,i)=>[['C','跟'],[jam(id),'推']].map(([c,s])=>[replies[i].replace('-',' 開，')+' '+s,rate(id,c,'A9s')])),
      '左邊是開池位置，右邊是回應位置。HJ 開池、CO 拿 A9s 時，圖裡沒列的 57.30% 都加到 5bb。',min.flatMap(()=>['call','jam']))},
    {title:'把 A9s 換成 KJs，CO 還跟得起嗎？',paragraphs:[
      '再讓 HJ 推 14bb。CO 這次拿 K♠️J♠️，跟注比棄牌少約 0.089bb，原解每次都棄。讓 CO 棄牌，BTN 拿同一手跟反而能多約 0.042bb。',
      'BTN 這次還有將近四分之三推到 18bb。只跟和推的 EV 差不到 0.001bb，真正值得記的是哪個位置會打。'
    ],chart:chart('HJ 推 14bb，CO 和 BTN 拿 KJs 各跟或推幾成？',()=>
      push.slice(3).flatMap(id=>[['C','跟'],[jam(id),'推']].map(([c,s])=>[nodes[id].actor+' '+s,rate(id,c,'KJs')])),
      '兩組座位跟 HJ 都要放 14bb，CO 還有 BTN 沒行動。BTN 若再加，最多能向大盲收 18bb。',['call','jam','call','jam'])}
  ],
  transfer:'HJ 推 14bb，CO 棄牌。你在 BTN 把 A♠️9♠️ 換成 A♠️9☘️，跟注還賺嗎？',
  resolution:'換成 A9o，跟比棄少約 0.105bb，推也少約 0.106bb。少了同花的機會，光是同樣擋一張 A，守不住原本這個跟注。',
  rule:'對手直接推，先算自己最多跟多少，再看對手拿哪些牌只開到 2bb。單挑剛好過門檻時，再看後面還有幾家能跟進來。'
};

const cutTables=['8012','8003','7992','7972'];
const large=cutTables.map((t,i)=>'ft-'+t+'-CO-BTN-'+['RAI','RAI','R23','R14'][i]);
const small=cutTables.map(t=>'ft-'+t+'-CO-BTN-R2');
const cut=large.map(id=>nodes[id].parent);
const cap=large.map((id,i)=>Math.min(nodes[id].depth,nodes[cut[i]].depth));
const tableRows=read=>large.map((id,i)=>['跟 '+cap[i]+'bb',read(id,i)]);
const kings=['KQo','KQs'],pairs=['66','77','88','99','TT','JJ','QQ','KK','AA'];

export const kingStack={
  id:'moved-field-king-stack',title:'CO 推 22bb，BTN 拿 KQo 會跟，換 17bb 反而棄？',
  focus:'KQo',holding:'KsQc',tags:[...tags,'KQo','KQs','55'],
  nodeIds:[...large,...small,...cut],
  intro:'你在 BTN 拿 K♠️Q☘️，有 26bb。前面都棄，CO 直接推 22bb。你蓋過 CO，但兩盲分別只有 13bb 和 18bb，都跟不滿 22bb，所以你只能跟注或棄牌。',
  question:'你若願意跟，有沒有把握換成另一桌，CO 推 17bb，你也會跟？',
  feedback:'第一桌約 56% 跟，第二桌卻幾乎每次都棄。再換兩張平均同樣是 20bb 的桌子，把 KQo 和 55 一起試過，看看什麼時候跟得少反而賺得少。',
  sections:[
    {title:'先找出自己到底要放幾個大盲',paragraphs:[
      '第二桌 CO 推 17bb，你有 23bb，兩盲 11、26bb。要跟只要 17bb，還可以推 23bb 讓大盲跟滿。KQo 只跟比棄少約 0.049bb，推也差不多。',
      '第三桌 CO 有 32bb，小盲 23bb 是身後最多的，所以 CO 加到 23bb 就能讓後面每個人面對全下。你只有 14bb，大盲 11bb。第四桌 CO 有 16bb，加到 14bb 才能讓小盲打光。你有 12bb，大盲只剩 4bb。',
      '第三、四桌你各跟 14、12bb 就打光，原解 KQo 都幾乎每次跟。回到第一桌，KQo 有 55.78% 跟注，但跟注只比棄牌多約 0.0005bb，兩種打法的 EV 幾乎相同。'
    ],chart:chart('四桌依實際跟注額排序，KQo 只跟比棄牌多多少 EV？',()=>
      tableRows(id=>gap(id,'KQo','C','F')),
      '第三桌桌上看到的是 23bb，第四桌是 14bb。圖中用的是你放得進去的籌碼。','call','bb')},
    {title:'兩盲都棄，便宜了多少？',paragraphs:[
      '第四桌如果你跟了 12bb，兩盲都棄，CO 多加的 2bb 拿回去。最後底池是 12 加 12，再加 2.5bb 的盲注和前注。跟注打平只要 45.28%。',
      '第一桌卻要 22 除以 46.5，約 47.31%。四桌的單挑門檻最多差約 2%。同樣換桌時，你還會碰到四種不同的推牌。'
    ],chart:chart('假設兩盲都棄，BTN 需要分到幾成底池才回本？',()=>
      tableRows((id,i)=>percent(cap[i]/(2*cap[i]+2.5))),
      '這個算法只適用於兩個人打進相同金額、其餘玩家都棄牌的情況。第二桌若大盲推回來，還得再決定一次。')},
    {title:'拿 KQo 單挑，四桌其實都高過門檻',paragraphs:[
      '先把旁人的動作放在一邊。每桌只留 CO 直接推的牌，扣掉你的 K 和 Q，估計打到攤牌能分多少。KQo 前兩桌分別有 47.64% 和 47.43%，第二桌甚至超過門檻更多。',
      '所以不能用這張圖解釋為什麼第二桌棄牌。四桌對手的範圍、手上籌碼、能參與主池的人和金額都變了。尤其第二桌，大盲蓋得住你。跟了 17bb，若他推，你還有 6bb 要處理。'
    ],chart:chart('只對 CO 的全下範圍，KQo 和 KQs 各有多少單挑權益？',()=>
      cut.flatMap((id,i)=>kings.map(h=>[cap[i]+'bb '+h,equity(id,h,jam(id))])),
      '每兩列看同一桌。合法組合和攤牌結果都隨花色改變，換成同花 KQ，四桌都多約 2.6% 至 2.7%。')},
    {title:'如果那張 Q 也是黑桃',paragraphs:[
      '拿 K♠️Q♠️，想像 CO 拿 A☘️J🔷，五張公共牌發 9♠️7♠️2❤️5☘️3♠️。你多一個能贏過 A 高牌的黑桃同花。換成 K♠️Q☘️ 就沒了。',
      '實際回到四桌，KQs 只跟都比棄牌多至少 1bb。第二桌也不再需要考慮棄，原解約 44% 跟 17bb、56% 加到 23bb，兩個動作只差約 0.0006bb。'
    ],chart:chart('兩盲還沒行動，KQs 跟注 CO 的全下比棄牌多多少 EV？',()=>
      tableRows(id=>gap(id,'KQs','C','F')),
      '第一桌補進 22bb，單是 KQo 換 KQs，跟注就從幾乎打平變成多賺約 1.29bb。','call','bb')},
    {title:'第四桌跟最少，拿 55 卻最怕這桌的對子',paragraphs:[
      '改拿 5♠️5☘️。遇到 33，對方手上兩張都比你小，單挑約有八成權益。換成 66，你只剩約兩成。兩種對子各發生幾次，對 55 的影響遠比對 KQo 大。',
      '看第一桌，CO 平常有約 27% 開到 2bb，只有約 2% 直接推。拿掉你的 55，這段全下範圍裡，比你大的口袋對合計還不到四分之一組。到了第四桌，這種對子就有將近二十組。'
    ],chart:chart('BTN 拿 55，各桌 CO 直接推的對子有幾組比你小、幾組比你大？',()=>
      cut.flatMap((id,i)=>[[low,'22 至 44'],[pairs,'66 至 AA']].map(([hands,label])=>
        [cap[i]+'bb '+label,round(combinations(id,jam(id),hands,'55'),2)])),
      '先扣掉兩張 5，再把每種口袋對的六組乘上推牌比例。容易平分的另一組 55 沒列在圖裡。',null,' 組')},
    {title:'大對變多，也得問一共推了幾組',paragraphs:[
      '第一桌 CO 能推約 25 組，當中 66 以上不到 1%。第四桌推約 185 組，66 以上占了將近 11%。把其他手牌也放回去，55 的單挑權益從 58.29% 降到 51.88%。',
      'KQo 反而從 47.64% 升到 49.47%。你拿 55 怕的 66，換 KQo 單挑還有約 46%。可是 55 對 AJo 有約 54%，KQo 對 AJo 只剩約 40%。兩手牌擔心的對象不一樣。'
    ],chart:chart('把 CO 的其他全下手牌也算進來，55 單挑能分多少？',()=>
      tableRows((id,i)=>equity(cut[i],'55',jam(cut[i]))),
      '第四桌雖然最常直接推，拿 55 對他反而只有約 52%。換成 KQo，這桌的單挑權益才是四桌最高。')},
    {title:'四桌都要打，那還有什麼好分？',paragraphs:[
      '在第一桌，拿 55 只跟比棄多賺約 3.12bb。到了第四桌，拿 55 仍然每次都跟，棄牌卻只少約 0.55bb。多跟 10bb 的那桌，錯棄一手 55，損失反而多約 2.57bb。',
      '除了前面算的權益差，底池大小也有影響。第一桌若單挑，權益每多 1%，就多分 0.465bb。第四桌同樣 1%，只多 0.265bb。'
    ],chart:chart('同一手 55，四桌只跟比棄牌多賺多少？',()=>
      tableRows(id=>gap(id,'55','C','F')),
      '第二桌拿 55 約一半只跟，另一半推到 23bb。這裡比較的是四個位置都能選的跟注。','call','bb')},
    {title:'CO 只開到 2bb，兩手牌還是一起推嗎？',paragraphs:[
      '把同四桌的開池尺寸都縮回 2bb。第一桌 CO 有 22bb，BTN 拿 KQo 約三分之二直接推到 22bb，拿 55 卻有將近 95% 平跟。就算原本很樂意跟注全下，現在也不必自己把底池打到最大。',
      '第三、四桌 BTN 只有 14、12bb，兩手幾乎都推。把第一桌的 55 拿到這裡照樣平跟，第三桌比推少約 0.052bb，第四桌少約 0.017bb。'
    ],chart:chart('CO 只開到 2bb，BTN 拿 KQo 或 55 會多常推？',()=>
      small.flatMap(id=>['KQo','55'].map(h=>['BTN '+nodes[id].depth+' '+h,rate(id,jam(id),h)])),
      '這張圖的數字標的是 BTN 起手有幾個大盲。第一桌自己雖然有 26bb，推到 22bb 就夠。','jam')}
  ],
  transfer:'第一桌的 CO 推 22bb，KQo 只跟大致打平，55 跟了很賺。如果他只開到 2bb，你在 BTN 拿哪一手平跟的 EV 更高？',
  resolution:'KQo 平跟比棄牌多約 0.53bb，55 多約 0.42bb。換了下注額，CO 願意這樣開池的牌也換了。原本適合跟注全下的 55，平跟小注仍有利可圖，卻沒有 KQo 賺得多。',
  rule:'先按自己能跟的金額算底池。再問對手全下的哪些牌最讓你頭痛，它們占了幾成，後面還有誰能加注。'
};

const seats=['HJ','CO','BTN'],backs=['8003','7992'].map(t=>seats.map(s=>'ft-'+t+'-LJ-'+s+'-R2'));
const [outside,middle]=backs;
const hijack=seats.slice(1).map(s=>'ft-7992-HJ-'+s+'-R2');
const hero=middle[1],raises=[hero,hijack[0],middle[2],hijack[1]];
const open=[hero,hijack[0],outside[1]].map(id=>nodes[id].parent);
const twoPairs=['TT','JJ'],three=[['C','平跟'],['R5.5','加到 5.5'],[jam(hero),'推']];
const twoSizes=read=>twoPairs.flatMap(h=>three.map(([c,label])=>[h+' '+label,read(h,c)]));
const who=id=>nodes[nodes[id].parent].actor+' 對 '+nodes[id].actor;
const shoveRows=(ids,label)=>ids.flatMap(id=>twoPairs.map(h=>[label(id)+' '+h,rate(id,jam(id),h)]));

export const jacksMore={
  id:'moved-field-jacks-more',title:'CO 拿 TT 能推 29bb，換成 JJ 卻幾乎只加到 5.5bb？',
  focus:'JJ',holding:'JsJc',tags:[...tags,'LJ','HJ','TT','JJ'],
  nodeIds:[hero,...middle.filter(id=>id!==hero),...hijack,...outside,...open,'course-7992-lj-vs-55','course-7992-lj-vs-29'],
  intro:'前兩家棄牌，LJ 有 29bb，開到 2bb。HJ 棄牌，你在 CO 拿 J♠️J☘️，有 32bb。身後 BTN 和兩盲各有 14、23、11bb。',
  question:'你知道拿 TT 有大約三分之一的機會直接推到 29bb。現在對子大一級，你會更想推，還是更願意讓對方跟進來？',
  feedback:'推 JJ 其實很賺，比推 TT 還多賺約 1.21bb。可是這一桌，JJ 加到 5.5bb 比推又多約 0.20bb。先找出是哪個打法把差距拉開。',
  sections:[
    {title:'加到 5.5bb 以後，誰還有多少？',paragraphs:[
      '這裡加到 29bb，LJ 和身後三家就都得決定要不要打光。你最後 3bb 沒有人能跟。若只加到 5.5bb，後面都棄，LJ 平跟，底池變成 13.5bb，他還有 23.5bb 能跟你打。',
      '兩種口袋對都很常加到 5.5bb。TT 約一成只跟，剩下三成多直接推。JJ 卻有約 98% 加到 5.5bb，其餘只跟，完全不推。'
    ],chart:chart('LJ 開 2bb，CO 拿 TT 或 JJ，三種繼續方式各占多少？',()=>
      twoSizes((h,c)=>rate(hero,c,h)),
      '原解這兩手都不棄。TT 加到 5.5bb 的次數還是比直接推多。',['call','raise','jam','call','raise','jam'])},
    {title:'推大一級的對子，多賺的夠不夠？',paragraphs:[
      '先把棄牌當零。TT 三種打法都多約 2.45bb，最好和最差只差不到 0.004bb。拿到 JJ，推比棄牌多賺約 3.66bb，平跟或加到 5.5bb 都能多賺約 3.85bb。',
      '把 TT 換成 JJ，直接推的 EV 提高約 1.21bb，加到 5.5bb 卻提高約 1.41bb。兩手牌直接推都能賺錢，但拿 JJ 時，推比加到 5.5bb 少賺了將近 0.20bb。'
    ],chart:chart('固定 CO 和這位 LJ，TT 或 JJ 的各個動作比棄牌多多少 EV？',()=>
      twoSizes((h,c)=>gap(hero,h,c,'F')),
      '從 5.5bb 改成推，TT 多約 0.001bb，JJ 減少約 0.20bb。TT 這點落差可能只是收斂誤差。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'LJ 有哪些牌，看到 JJ 只剩一張高牌？',paragraphs:[
      '假設 LJ 拿 A❤️J🔷，翻牌 J❤️7♠️2☘️。你拿 T♠️T☘️，已被他的頂對超過。換成 J♠️J☘️，你反而拿到暗三條。翻牌前，這手 AJo 對 TT 有兩張牌高過對子，對 JJ 只剩 A。',
      '換對手拿 KQo，兩種對子面對的都是兩張高牌，單挑權益幾乎一樣。再試 JTs，只有一張 J 高過 TT，碰到 JJ 更是連一張都沒有。',
      'BTN 和兩盲都棄牌，LJ 拿這三手都不跟 29bb。只加到 5.5bb，你拿 TT，LJ 約有 7.28 組 AJo 平跟。拿 JJ 還有約 3.64 組。JTs 都會跟，但 TT 擋掉兩張 T，JJ 擋掉兩張 J，兩次都只剩兩組。'
    ],chart:chart('如果 LJ 只拿其中一手打到底，TT 和 JJ 各分到幾成？',()=>
      ['AJo','KQo','JTs'].flatMap(v=>twoPairs.map(h=>[h+' 對 '+v,against(open[0],h,'R2',v)])),
      '圖上分別指定 LJ 一手牌，依合法花色取平均。三手跟注的組數不同，不能把三列平均當成對整個範圍的勝率。')},
    {title:'手上有兩張 J，對方的 AJ 也會變少',paragraphs:[
      '把 AJ、KJ、QJ 放一起看，含同花和不同花。這位 LJ 全部用 2bb 開池。你拿 TT，他還有四十八組。換成 JJ，能配上一張 J 的組合只剩二十四組。',
      '同樣算 AT、KT、QT，方向剛好相反。這幾手有些只開一部分，拿 TT 對方能開約二十二組，拿 JJ 卻有約四十三組。不能只看見自己不怕對方中 J，忘了對方更容易拿到 T。'
    ],chart:chart('拿掉 CO 的對子，LJ 開到 2bb 的兩組高牌各剩幾組？',()=>
      twoPairs.flatMap(h=>['J','T'].map(k=>[h+' 對 '+k+' 踢腳',round(combinations(open[0],'R2',
        ['A','K','Q'].flatMap(a=>[a+k+'o',a+k+'s']),h),2)])),
      '拿 TT，最先減少的是 AT、KT、QT。拿 JJ，才輪到 AJ、KJ、QJ 一起減半。',null,' 組')},
    {title:'開池改成 HJ，換另一桌再試一次 LJ',paragraphs:[
      '第一桌改成 LJ 棄牌，HJ 帶 26bb 開到 2bb。接著換第二桌，讓 LJ 一樣有 29bb，開到 2bb。這桌 HJ、CO、BTN 和兩盲的籌碼依序是 8、17、23、11、26bb。',
      '只對開池範圍打到攤牌，三次 JJ 都比 TT 多 4% 以上。這種算法只扣你的兩張牌。若你推，對方會先棄掉一部分，旁人也可能跟，不能拿這張圖預測推的收益。'
    ],chart:chart('第一桌的 LJ、HJ 和第二桌的 LJ，只用開池範圍對 TT 和 JJ，對子各有多少權益？',()=>
      open.flatMap((id,i)=>twoPairs.map(h=>[(i===2?'乙':'甲')+nodes[id].actor+' '+h,equity(id,h,'R2')])),
      '兩個 LJ 都有 29bb，開到 2bb 的頻率都接近 21%。TT 對兩段範圍的單挑權益只差約 0.5%。')},
    {title:'先留在第一桌，CO 跟 BTN 都試一次',paragraphs:[
      'CO 有 32bb，面對 HJ 的 2bb，這次推到 26bb 就夠。TT 約七成推，剩下加到 5.5bb，兩個動作仍只差不到 0.001bb。JJ 每次都加到 5.5bb，比推多約 0.12bb。',
      '現在輪到 CO 也棄，BTN 拿這兩種對子都只有 14bb。不論是 LJ 還是 HJ 開池，TT、JJ 都直接推，沒有留下 5.5bb 這個尺寸。原解還可選加到 4bb，拿這兩手都用不到。'
    ],chart:chart('第一桌由 LJ 或 HJ 開池，CO 與 BTN 各推多少 TT 和 JJ？',()=>
      shoveRows(raises,who),
      '左邊開池，右邊拿口袋對。換到 BTN 不只少一個人還沒行動，自己也從 32bb 變成 14bb。','jam')},
    {title:'換到第二桌，LJ 一樣有 29bb',paragraphs:[
      '第二桌從 HJ 到 BTN 分別只有 8、17、23bb。LJ 開到 2bb，TT 三家都推，JJ 到了 BTN 也有 77% 推。看看兩桌拿 JJ 的 CO，一位幾乎每次推，一位一次也不推。兩位 LJ 的開池頻率卻只差不到 1%。',
      '別急著說 23bb 往下，JJ 就該推。第二桌 BTN 推比加到 5bb 只多約 0.001bb。前面的 HJ 只有 8bb，這組解沒有提供非全下 3bet，想繼續就要在平跟和全下之間選。'
    ],chart:chart('固定 LJ 有 29bb，兩桌各取後面三個位置，拿對子會多常推？',()=>
      backs.flatMap(ids=>shoveRows(ids,id=>nodes[id].actor+' '+nodes[id].depth)),
      '前六列是第二桌，後六列是第一桌，座位旁是自己的籌碼，單位 bb。第二桌 HJ 直接推 8bb，JJ 比平跟多賺約 0.38bb。','jam')},
    {title:'回到原來的位置，再把對子換成 AA',paragraphs:[
      '第一桌 LJ 開到 2bb，你有 32bb。拿 AA 推到 29bb，比棄牌多賺約 9.78bb。你可能覺得多賺這麼多，哪裡需要擔心？',
      '改成加到 5.5bb，卻能多賺約 11.94bb。一次推太大，少了約 2.15bb。這個差額已經算進其他人可能跟到 5.5bb 或再加注的情況。要算當中有多少來自某一手牌，還得知道拿那手牌的對手後來怎麼打。'
    ],chart:chart('CO 面對 LJ，從加到 5.5bb 改成推到 29bb，EV 怎麼變？',()=>
      [...twoPairs,'AA'].map(h=>[h,gap(hero,h,jam(hero),'R5.5')]),
      '三手裡直接推的 EV 以 AA 最高，但跟加到 5.5bb 比，直接推少賺最多的也是 AA。',null,'bb')}
  ],
  transfer:'第一桌的 CO 拿 JJ，面對 LJ 開到 2bb。若你想避免直接全下，改平跟會比推差嗎？',
  resolution:'平跟比推還多約 0.19bb。跟加到 5.5bb 比只少約 0.013bb。這三個動作裡，真正需要先改的是每次都推。',
  rule:'大對子遇到同一段開池範圍，適合把對手留到後面打的牌也會變。要判斷推多大，先把直接推跟另外兩種繼續方式放在一起比。'
};
