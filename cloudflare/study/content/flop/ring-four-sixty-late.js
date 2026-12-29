import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {larger,sample} from './short-report-study.js';
import {has,mass,share,table} from './ring-four-table.js';

const cutoff=table(60,'CO','BB','gap1');
const gap={...cutoff.matchup,spread:'matched'};
const pick=sample(gap);
const {peer:jack,item:king}=pick;
const before=nodes[cutoff.raise].parent;
const redNine='9h7h';
const opponents=['AhKh','Ah2h','QsQc'];
const redTurn=card=>({
  board:jack.board+card,seats:['BB','CO'],hands:[[redNine],opponents],initial:card==='8h'?'Qh':'8h',
});
const caption=['對紅心 AK','對紅心 A2','對黑色 QQ'];
const straight=row=>row.category===4;
const set=row=>row.category===3;

export const twoFlushes=cutoff.lesson('two-flushes','97s','AKs',{
  title:'60bb，JT8 拿 97 補到同花順，為什麼還怕一張 Q？',
  tags:['同花順','皇家同花順','領打','97s','AQs'],spread:'matched',extra:[before],
  lead:{board:jack.board},holding:redNine,
  intro:'60bb，CO 開到 2.3bb，棄牌到你。你在大盲拿 9❤️7❤️ 加到 10.3bb，CO 加到 20bb，你跟注。底池 41.5bb，後手 40bb。翻牌 J❤️T❤️8🔷。你已經有順子，理論上還有一手 Q9 比你大。這手牌能不能出現在這裡？',
  question:'假如對方沒有 Q9，轉牌又發出 8❤️。你已經能用五張紅心排出 7 到 J。剩下一張河牌，誰還有機會贏你？',
  feedback:'CO 的 Q9s 面對 10.3bb 都跟注，Q9o 都棄牌，沒有加到 20bb 的 Q9。你翻牌已經領先。可是他有可能拿 A❤️K❤️。轉牌你做成同花順，河牌只要來 Q❤️，他就能反超。',
  transfer:'把 CO 的底牌換成 A❤️2❤️。還是先發 8❤️，再發 Q❤️。你和他各用哪五張紅心？',
  resolution:'你的紅心有 7、8、9、T、J、Q，用 8 到 Q 五張。對方只能用 A、Q、J、T、8，少了你手上的 9，也沒有 K，湊不成同花順。',
  rule:'看到同花順也要檢查最高一端。新發的牌可能讓兩家同時往上接。再回去看對手翻前留下哪幾種同花牌，才知道要怕哪一張。',
  sections:[
    {title:'這一手有多難遇到？',paragraphs:[
      'CO 面對 10.3bb，約 6.53% 直接推，只有約 0.11% 加到 20bb。在加到 20bb 的牌裡，KK 有 0.12 組，AKs 有 0.10 組。把 QQ、KQo、AJo、TT、A2s 都加進來，總共也只有 0.48 組。',
      '換到你這邊。97s 四組先拿 36% 加到 10.3bb，再拿其中約 16% 跟 20bb。最後 0.232 組，紅心這一種占約 0.058 組。跟注的 EV 還低於棄牌約 0.046bb，這種少見的局面可能受收斂誤差影響。',
      '你在 JT8 上有沒有 Q9？Q9s 確實有 1.2 組加到 10.3bb，但面對 20bb 全棄。Q9o 第一輪就只跟 2.3bb。於是兩家都沒有最大順，只有你能有下一手 97。'
    ],chart:mass('大盲的 97s 和 Q9s 分兩步剩下幾組',()=>['97s','Q9s'].flatMap(h=>[
      [h+' 加到 10.3bb',handCombos(before,h,'R10.3')],[h+' 跟到 20bb',handCombos(cutoff.flat,h,'C')]]),
      '同一手牌先看加注，接著看跟注。CO 加到 20bb 的比例很低，不能拿這張翻牌當成平常在大盲多跟 97s 的理由。',['raise','call','raise','call'])},
    {title:'兩種比你大的同花聽牌，差一張 K',paragraphs:[
      '你在 J❤️T❤️8🔷 拿紅心 97。對方能有哪兩張紅心？KQo 和 AJo 都是不同花，QQ 最多拿一張。只剩 A❤️K❤️ 和 A❤️2❤️，分別是 0.025 和 0.005 組。',
      '兩手成花都比你大。可是 A❤️K❤️ 還能用一張 Q 連成 A 高順，A❤️2❤️ 做不到。對上紅心 AK，你的權益比對上紅心 A2 少了約 9.65%。',
      '兩手加起來只有 0.03 組。這張翻牌扣掉部分 AJo 和 TT 後，CO 還有 0.45 組。換句話說，你拿紅心 97 碰到這兩手更大同花聽牌的比例，只有約 6.67%。'
    ],chart:chart('大盲拿紅心 97 在 JT8 能分到多少',()=>[
      ...opponents.map((v,i)=>[caption[i],share(jack.board,redNine,v)]),['對全部',cutoff.open.vs(redNine,undefined,jack.board)]],
      '黑色 QQ 有四張 9 可以成順嗎？你手上已經有一張 9，剩三張。再發一張牌後，你還可能反超回來。')},
    {title:'先發 8❤️，你贏四十三張，輸一張',paragraphs:[
      '桌上是 J❤️T❤️8🔷8❤️。你用 7❤️、8❤️、9❤️、T❤️、J❤️。對手拿 A❤️K❤️，現在只是 A 高同花。要贏你，他自己也得做出同花順。',
      '河牌 Q❤️。你把 7❤️ 換掉，做成 Q 高同花順。他卻能把 8❤️ 換掉，用 T、J、Q、K、A 做成皇家同花順。這是四十四張裡面唯一輸的一張。',
      '把 K❤️ 換成 2❤️。你手上的 9❤️ 擋住他從 8❤️ 往上連。他想從 T❤️ 往上連，還缺 Q❤️ 和 K❤️ 兩張，這一次沒有河牌能救他。'
    ],chart:chart('轉牌 8❤️，大盲拿同花順能分到多少',()=>opponents.map((v,i)=>[
      caption[i],share(redTurn('8h').board,redNine,v)]),
      '先選 Q❤️，再試河牌 Q🔷。對方拿黑色 QQ 時，這張 Q 能幫他做出葫蘆，還是贏不了你。'),
      riverStudy:redTurn('8h')},
    {title:'先發 Q❤️，再看你還想不想要 8❤️',paragraphs:[
      '如果轉牌先發 Q❤️，對上 A❤️K❤️ 已經沒救。對上 A❤️2❤️，反倒換你要等最後一張 8❤️。其他河牌都會讓他的 A 高同花贏。',
      '再讓對方拿 Q♠️Q☘️。你有 Q 高同花，他有暗三條。桌上四個點數中，再來一張 J、T 或 8 各有三種花色，另有最後一張 Q🔷。看起來十張河牌能讓他反超。',
      '但他不能把 8❤️ 算進去。他有葫蘆，你有同花順。十張變成九張，你能贏三十五張。'
    ],chart:chart('轉牌 Q❤️，同一手紅心 97 碰到剛才三手牌',()=>opponents.map((v,i)=>[
      caption[i],share(redTurn('Qh').board,redNine,v)]),
      '同一張 8❤️ 對皇家同花順沒有用，卻能打敗 A 高同花和葫蘆。'),
      riverStudy:redTurn('Qh')},
    {title:'翻牌把 8🔷 換成 K🔷，現在誰更常有順子？',paragraphs:[
      '回到 J❤️T❤️8🔷。你有順子，其他大部分大盲手牌卻沒有。那 0.232 組 97s 只占大盲的 0.48%。倒是 JJ、TT、88 做成的暗三條有 4.662 組，占 9.63%。',
      '換成 K🔷J❤️T❤️，大盲在翻前跟到 20bb 的 9.168 組 AQo 加上 1.44 組 AQs，現在全都做成最大順。CO 拿 AQs 只跟 10.3bb，AQo 有跟有推，也沒有加到 20bb 的 AQ。',
      '但 CO 的 KK 從超對變成暗三條。加上 TT，合計 0.075 組，占他剩下 0.35 組牌的 21.43%。兩次都只有大盲能有順子，對手拿到暗三條的機會卻差了六倍多。'
    ],chart:chart('兩張翻牌都有紅心 JT，大盲的順子和 CO 的暗三條各占多少',()=>[
      [cutoff.call,straight,'BB 順子'],[cutoff.open,set,'CO 三條']].flatMap(([seat,keep,label])=>
      [jack,king].map(({board},i)=>[(i?'KJT ':'JT8 ')+label,seat.pct(keep,board)])),
      '每一列都除以同一家扣掉翻牌後的組數。CO 的 0.075 組暗三條占比不低，因為這次 4bet 用的牌本來就很少。')},
    {title:'你想拿哪一手紅心牌向 KK 拿價值？',paragraphs:[
      '拿 9❤️7❤️ 在 JT8 碰到 KK，你有 94.24% 權益。換成 KJT，你沒有一對，碰上 KK 又得防他在你成花後補葫蘆，權益只剩 38.82%。',
      '拿 A❤️Q❤️ 則相反。你在 JT8 還在追順子和同花，對 KK 有 55.86%。到 KJT，已經是最大順，你對三條 K 還有 66.58%。',
      '把對手其他牌都算進去。雖然大盲有兩成多的牌在 KJT 成順，整體權益卻從 JT8 的 46.27% 降到 41.62%。你拿那批 AQ 有多強，代表不了其他近八成的牌。'
    ],chart:chart('大盲的紅心 97 和紅心 AQ，對上 CO 加到 20bb 的所有牌',()=>[redNine,'AhQh'].flatMap((h,j)=>
      [jack,king].map(({board},i)=>[(j?'AQ':'97')+(i?' 在 KJT':' 在 JT8'),cutoff.open.vs(h,undefined,board)])),
      '兩張翻牌都能聽同花。從 JT8 換到 KJT，97 少掉順子，AQ 卻有了最大順。')},
    {title:'多了十組順子，領打反而幾乎不見了',paragraphs:[
      '大盲在這類單缺口牌面平均先打 11.96%。Q❤️J❤️9🔷 很接近平均，先打 12.27%，其中 11.84% 是超過四成底池的下注。',
      'JT8 上，大盲拿 51.60% 的牌先打，幾乎都超過四成底池。換成 KJT，領打降到 2.94%，又幾乎都用小注。你想拿最大順向對手的三條收費，還有一個機會。大盲過牌以後，CO 在 KJT 有約 79% 會下注。',
      '這裡能看到的是兩家整體的選擇。底池 41.5bb，後手 40bb，超過四成底池只告訴你比 16.6bb 大。無法從這個數字認定大盲拿 97 就會直接推。'
    ],chart:chart('每一百次翻牌，大盲有幾次領打超過四成底池',()=>[
      ['這組平均',larger(cutoff.g())],['QJ9',larger(pick.rows.mean)],['JT8',larger(jack)],['KJT',larger(king)]],
      '每一列都用總下注比例扣掉小注比例。分母包含過牌，不能把 JT8 的 50.67% 讀成只有一半的下注超過四成底池。','raise')},
  ],
});

const button=table(60,'BTN','BB','pairHigh');
const pairedKings={...button.matchup,spread:'matched'};
const {peer:ace,item:queen}=sample(pairedKings);
const blackKQ='KsQs',redKing='KhQs';
const queens='QdQc',ak='AsKs',hearts='AhKh';
const open=nodes[button.raise].parent;
const left=(board,hero,key)=>['AKs','QQ'].map(h=>[
  key+' 留 '+h,button.open.n(has(h),board,hero)]);

export const lastKing=button.lesson('last-king','KQs','AKs',{
  title:'60bb，AKK 上拿 KQ，哪一張 K 能讓你確定對方是 QQ？',
  tags:['疊牌面','阻擋','三條','葫蘆','KQs','KQo'],spread:'matched',extra:[open],
  lead:{board:ace.board},holding:blackKQ,
  intro:'60bb，BTN 開到 2.3bb，小盲棄牌。你在大盲拿 K♠️Q♠️ 加到 10.3bb，BTN 加到 20bb，你跟注。翻牌 A❤️K🔷K☘️，底池 41.5bb，後手 40bb。假如 BTN 照這份解打，你已經知道他拿哪一手牌了。',
  question:'已知 BTN 只有 QQ 和 AKs 會加到 20bb。桌上兩張 K，你手上又有一張，還有一張 K 沒看到。為什麼可以排除 AK？',
  feedback:'最後一張是 K❤️，只能配 A❤️ 才有同花 AK。A❤️ 在桌上，所以對手必定是 QQ。把你手上的黑桃 K 換成紅心 K，這次留給對手的是 A♠️K♠️，他就可能有葫蘆。',
  transfer:'你還是拿 K♠️Q♠️。翻牌改成 K❤️Q🔷Q☘️，BTN 現在還能拿 QQ 嗎？',
  resolution:'四張 Q 有三張已經看見了，BTN 只可能拿 AKs。紅心和黑桃的 K 都用掉了，剩下方塊和梅花兩種同花 AK。你有三張 Q 帶一對 K 的葫蘆，對這兩手牌有約 97% 權益。',
  rule:'對手剩下的牌越少，越值得一張一張扣。先數他每種手牌走到這裡的組數，再看你拿走的是哪個花色。只有兩手牌會選這個尺寸的前提一變，原本可以排除的牌也要重新算。',
  sections:[
    {title:'先確認這個 20bb 有多罕見',paragraphs:[
      '面對大盲的 10.3bb，BTN 約 7.28% 全下，只有 0.0065% 加到 20bb，大約三萬次裡兩次。這裡假設剛好遇到了。平常打牌，不能看到 BTN 這樣加注就認定他只有兩手牌。',
      'QQ 六組有 0.4% 加到 20bb，AKs 四組有 0.6% 這樣打。兩邊各留下 0.024 組。QQ 大多跟注，AKs 大多推，跟這個小一點的加注比起來，EV 分別只高 0.003bb 和 0.010bb，可能有收斂誤差。',
      '大盲拿 KQs 每次都加到 10.3bb，遇到 20bb 有 43.4% 跟注。換成 KQo，還有約 5.90 組先加注，之後幾乎全部跟。接下來只換 K 的花色，兩種底牌都走得到這裡。'
    ],chart:mass('大盲的 KQs 和 KQo 各拿多少組先加注，再跟 20bb',()=>['KQs','KQo'].flatMap(h=>[
      [h+' 加到 10.3bb',handCombos(open,h,'R10.3')],[h+' 跟到 20bb',handCombos(button.flat,h,'C')]]),
      'BTN 在這裡拿 AA、KK 都只跟 10.3bb，拿 AKo 都全下。這三種牌都不在加到 20bb 的那一批裡。',['raise','call','raise','call'])},
    {title:'兩手原來各占一半，翻出 AKK 還剩多少？',paragraphs:[
      '先不看你的底牌。A❤️ 拿走一種 AKs，K🔷 和 K☘️ 各拿走一種。原來 0.024 組同花 AK，剩下四分之一，也就是 0.006 組。',
      '這張翻牌沒有 Q。你還沒扣掉自己那張 Q 之前，對手六種 QQ 都在。0.024 組跟 0.006 組放在一起，QQ 占八成，AKs 只占兩成。',
      '把 A❤️ 換成 Q❤️，翻牌變成 K🔷K☘️Q❤️。AKs 剩兩種花色，QQ 剩下三種配法。每種 AKs 算 0.006 組，每種 QQ 只有 0.004 組。兩種和三種加權後又打平了。'
    ],chart:mass('BTN 的 AKs 和 QQ 只扣翻牌，先不看大盲的牌',()=>[
      ...left(ace.board,'','AKK'),...left(queen.board,'','KKQ')],
      '每一手都用原有的組數乘加到 20bb 的比例。光是把剩餘的花色數相加，會把 KKQ 上的 QQ 算得太多。')},
    {title:'拿回黑桃 Q，再決定拿哪一張 K',paragraphs:[
      '回到 A❤️K🔷K☘️。你拿 Q♠️，剩三張 Q，任選兩張有三種。對手的 QQ 只剩 0.012 組。不管你拿紅心 K 或黑桃 K，QQ 都是這麼多。',
      '如果你拿 K♠️，對手就沒有別的牌。改拿 K❤️，對手的 0.006 組黑桃 AK 還在，現在占 0.018 組裡的三分之一。',
      '你拿 K❤️Q♠️ 對上 A♠️K♠️，已經沒有任何反超或平分的辦法。最後兩張 K 都在你們手裡。就算轉河連來兩張 Q，你用 KKKQQ，他還是可以用 KKKAA 贏。'
    ],chart:mass('大盲拿同一張黑桃 Q，只換一張 K，BTN 還能拿什麼',()=>[
      ...left(ace.board,blackKQ,'黑桃 K'),...left(ace.board,redKing,'紅心 K')],
      '你拿紅心 K 時，若只看一種 AK 和三種 QQ，會把碰到 AK 的機會誤算成四分之一。')},
    {title:'已經知道是 QQ，怎麼還分不到整個底池？',paragraphs:[
      '你拿 K♠️Q♠️，對方翻開 Q🔷Q☘️。轉河一張 J、一張 T，兩家都用手上的 Q 連成 A 高順。四張 J 配四張 T，共十六種。',
      '另一條路是連發兩張 A。桌上有三張 A 和一對 K。你能做成三張 K 帶一對 A，但那一手比桌上的葫蘆小。兩家都用公共牌平分。',
      '三張沒發的 A 取兩張有三種。合計十九種平分，其他九百七十一種你全贏。把平分的算半份，拿 980.5 份底池除以 990，權益約 99.04%。'
    ],chart:chart('黑桃 KQ 對方塊和梅花 QQ，兩種轉牌各剩多少權益',()=>['','Jd','Ad'].map((t,i)=>[
      ['翻牌 AKK','轉牌 J🔷','轉牌 A🔷'][i],share(ace.board+t,blackKQ,queens)]),
      '先發 J🔷，看看四張 T。如果換成河牌 Q❤️，兩家都做成葫蘆。對方有三張 Q 帶一對 K，你的三張 K 帶一對 Q 比他大。'),
      riverStudy:{board:ace.board+'Jd',seats:['BB','BTN'],hands:[[blackKQ],[queens]],initial:'Th'}},
    {title:'換成 KKQ，你拿哪一張 K 都擋不完 AK',paragraphs:[
      '翻牌 K🔷K☘️Q❤️。你拿 K♠️Q♠️，對手可以拿 A❤️K❤️。你拿 K❤️Q♠️，對手改拿 A♠️K♠️。兩次都有一種同花 AK，另有一種 Q🔷Q☘️。',
      '現在你的葫蘆是三張 K 帶一對 Q。碰到 QQ，四張 Q 都用完了，對方翻牌就沒有機會贏或平分。碰到 AK，你也還領先。不像在 AKK，對方只要拿到 AK 就已經穩贏。',
      '同樣把黑桃 K 換成紅心 K，在 AKK 你的權益從 99.04% 掉到約 66%。改到 KKQ，兩手都接近 90%。仔細看，這次是紅心 K 多了一點點。',
      '把 K🔷K☘️Q❤️ 換成 K❤️Q🔷Q☘️。大盲拿 K♠️Q♠️，外面只剩一張 Q，這條線上的 BTN 因此只剩 A🔷K🔷 和 A☘️K☘️。你拿三條 Q 配一對 K，對上這兩組 AK，權益約 97%。'
    ],chart:chart('兩種 KQ 對 BTN 所有加到 20bb 的牌',()=>[ace,queen].flatMap(({board},i)=>
      [blackKQ,redKing].map((h,j)=>[(i?'KKQ ':'AKK ')+(j?'紅心 K':'黑桃 K'),button.open.vs(h,undefined,board)])),
      '在 KKQ，對手只剩兩種底牌，仍要照 0.006 組 AKs、0.004 組 QQ 來算。對 AKs 的結果占六成。')},
    {title:'兩種葫蘆只差一種轉河',paragraphs:[
      '桌上的 Q 是紅心。你拿黑桃 K，對手拿紅心 AK，還有一種機會讓他不用葫蘆反超。轉河發 J❤️ 和 T❤️，他會做成皇家同花順。',
      '換你拿紅心 K，對手拿黑桃 AK。Q❤️ 又不會跟著變成黑桃，他最多只有四張黑桃。前一手會輸的那一種轉河，現在你穩贏。',
      '對紅心 AK，990 種轉河你贏 780 種、平分 80 種。對黑桃 AK，多贏一種，權益提高約 0.10%。對手有六成拿 AKs，所以兩種 KQ 對整體的權益只差約 0.06%。'
    ],chart:chart('在 KKQ 對上唯一能有的 AKs，轉牌 J❤️ 還剩多少權益',()=>['','Jh'].flatMap((t,i)=>
      [blackKQ,redKing].map((h,j)=>[(i?'轉牌 ':'翻牌 ')+(j?'對黑桃 AK':'對紅心 AK'),
        share(queen.board+t,h,j?ak:hearts)])),
      '你拿黑桃 KQ。先讓對手拿紅心 AK，試試 T❤️、A🔷 和 Q🔷。再把對手換成 QQ，看看還能不能輸。'),
      riverStudy:{board:queen.board+'Jh',seats:['BB','BTN'],hands:[[blackKQ],[hearts,queens]],initial:'Th'}},
    {title:'你拿葫蘆那一次，大盲反而幾乎都過牌',paragraphs:[
      '把你的底牌放回去。大盲在高張疊牌面平均領打 11.55%。練習題的 K❤️Q🔷Q☘️ 很接近平均，領打 12.59%。',
      'AKK 上，BTN 有八成的牌是 QQ。大盲的 AA、各種 Ax 和 Kx 都領先這一手，整體權益有 41.36%，領打 69.21%。',
      '到 KKQ，BTN 有一半是三條 K，另一半已經有葫蘆。大盲就算拿 AA 都只是兩對，對方兩種牌都贏你。大盲整體權益只剩 7.56%，領打降到 0.06%。你的 KQ 剛好是少數大幅領先的牌。'
    ],chart:chart('大盲跟了 BTN 的 20bb，翻出一對高牌時多常領打',()=>[
      ['這組平均',button.g().bet],['KQQ',button.g().exampleBet],['AKK',ace.bet],['KKQ',queen.bet]],
      '這裡比較大盲所有手牌。你拿 KQ 能分到約九成的那張 KKQ，對大盲的其他牌很不利。','raise')},
  ],
});
