import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {hitByBlocked,hitOnFlop} from './moved-field-flop-pair.js';

const seats=['UTG+1','LJ','HJ'],back=seats.map(s=>'fu-7979-'+s+'-back');
const big=back.map(id=>nodes[id].parent),small=big.map(id=>nodes[id].parent);
const first=small.map(id=>nodes[id].parent);
const tags=['翻前','Chip EV','30bb','4bet','SB',...seats];
const queens=['AQo','AQs'],pairs=['55','77'];
const handRows=(hands,read)=>back.flatMap((id,i)=>hands.map(h=>[seats[i]+' '+h,read(id,h,i)]));
const show=(id,hand)=>versus(id,hand,'R6.5');
const raised=['AA','KK','QQ','AKo','AKs'];
const called=4.5,behind=23.5;
const hit=(i,h)=>hitOnFlop(small[i],h,'R6.5');
const setOnly=(id,h,i)=>round(hit(i,h)*(nodes[id].pot+called+behind)-called);
const foldForTie=(id,h)=>{
  const pot=nodes[id].pot;
  const calledEV=.35*(pot+28+behind)-28;
  return percent((gap(id,h,'C','F')-calledEV)/(pot-calledEV));
};

export const queenBack={
  id:'moved-field-queen-back',title:'30bb 開到 2bb，小盲加到 6.5bb，為什麼拿 AQo 推，AQs 卻只跟？',
  focus:'AQo',holding:'AsQc',tags:[...tags,'AQo','AQs','AJo'],
  nodeIds:[...back,...small,...big,...first],
  focusByNode:Object.fromEntries(small.map(id=>[id,'AKo'])),
  intro:'8 人桌，每人 30bb。UTG 棄牌，你在 UTG+1 拿 A♠️Q☘️ 開到 2bb，後面一路棄到小盲。他加到 6.5bb，大盲棄牌，現在換你。',
  question:'補 4.5bb，跟進一個 15bb 的底池。或是直接推 30bb，讓小盲再決定一次。若你願意拿這手推，Q 也換成黑桃會不會更想推？',
  feedback:'UTG+1 拿 AQo 有約 46% 推，拿 AQs 卻只跟。再換 LJ、HJ 開池，小盲加的金額一樣，AQo 越來越常推，AQs 還是每次都跟。先弄清楚跟進去有多好。',
  sections:[
    {title:'先跟小盲確認，他是加到 6.5bb',paragraphs:[
      '這三個位置都用同一套尺寸。你開到 2bb，小盲可以直接推，若要加注又不打光，就只能加到 6.5bb。這次他選了 6.5bb，大盲棄，桌上連前注共 10.5bb。',
      '輪回來你也有選擇。跟進去兩人各剩 23.5bb，翻後你有位置。要 4bet 還能加到 13bb 或直接推。若加到 13bb 而他跟，底池 28bb，兩人各剩 17bb。'
    ],chart:chart('面對小盲加到 6.5bb，三個開池位置的 AQo 各怎麼繼續？',()=>
      back.flatMap((id,i)=>[['C','跟'],['R13','加到 13'],['RAI','推']].map(([c,label])=>[seats[i]+' '+label,rate(id,c,'AQo')])),
      '三個位置拿 AQo 都不棄。加到 13bb 的比例都不到 0.2%，原解最常在跟和全下之間選。',back.flatMap(()=>['call','raise','jam']))},
    {title:'HJ 推得多，分母到底是哪一手牌？',paragraphs:[
      'HJ 拿 AQo 對 6.5bb 幾乎全推，拿全部開池牌一起算卻只推約 15%。指的是已經開到 2bb 又遇上小盲這個加注，大盲也已經棄牌的決定。',
      '重新數一次。UTG+1 開到 2bb 約 282 組，其中約 38 組會在這裡推。到了 HJ，能開到 2bb 的約 386 組，裡面約 57 組推。單是 AQo，三個位置拿來推的量就從約 5.51 組增到 9.29、11.98 組。'
    ],chart:chart('已經用 2bb 開池的組合裡，遇小盲加到 6.5bb 願意推幾組？',()=>
      back.flatMap((id,i)=>{
        const hands=nodes[id].hands;
        return [[seats[i]+' 已開池',round(Object.values(hands).reduce((sum,h)=>sum+h.reach,0),2)],
          [seats[i]+' 會推',round(combinations(id,'RAI',Object.keys(hands)),2)]];
      }),
      '第一列起，每兩列看同一位開池者。用每手已經開到 2bb 的組數乘上推的比例，別再乘一次開池率。這裡還沒指定小盲的底牌。',null,' 組')},
    {title:'同樣加到 6.5bb，小盲手上也換牌了',paragraphs:[
      '小盲對 UTG+1 開池，加到 6.5bb 約 6.75%，另有約 2.32% 直接推。換 HJ 開池，這兩種加注都變多。',
      '挑一手 AQo 走到對面看。小盲對 UTG+1 有約 44% 加到 6.5bb，剩下全推。對 LJ 只剩約 15% 加到 6.5bb，對 HJ 一次也不這樣加。輪到 HJ 決定是否 4bet，已經碰不到小盲的 AQo。'
    ],chart:chart('面對三種開池位置，小盲用多少牌加到 6.5bb 或直接推？',()=>
      small.flatMap((id,i)=>[['R6.5','6.5bb'],['RAI','推']].map(([c,label])=>['對 '+seats[i]+' '+label,rate(id,c)])),
      '這次換成小盲所有手牌當分母。第二列的全下另成一種局面，後面比較你的 4bet 時，這些牌都要扣掉。',small.flatMap(()=>['raise','jam']))},
    {title:'兩種 AQ 都能擋 AA、QQ 和 AK',paragraphs:[
      '你拿 A♠️Q☘️，AA 和 QQ 各剩三組，KK 還有六組。AK 剩三組同花、九組不同花。對 UTG+1，小盲用 AA、KK、QQ 和 AKs 都加到 6.5bb，AKo 卻只有約 29% 這樣加。',
      '所以四種大牌合計約 17.58 組。把 Q☘️ 換 Q♠️，這些數字一個都沒改。連另外兩個位置也一樣，兩種 AQ 擋到的小盲強牌一樣多。',
      '但你拿 A♠️Q☘️ 同時擋住兩組 AQs，拿 A♠️Q♠️ 卻只擋一組。小盲對 HJ 的 AQo 已經全推，AQs 都加到 6.5bb。因此輪回 HJ 時，對手仍有兩組或三組 AQs。'
    ],chart:chart('拿 AQo 和 AQs，小盲加到 6.5bb 的 AA、KK、QQ 和 AK 還有幾組？',()=>
      handRows(queens,(_,h,i)=>round(combinations(small[i],'R6.5',raised,h),2)),
      '這裡數的是小盲已經加到 6.5bb 的牌。小盲遇到 4bet 願意再放多少，要另外看。',null,' 組')},
    {title:'中 A 以外，你還想看到什麼翻牌？',paragraphs:[
      '假設小盲有 A🔷K☘️，翻牌 J♠️7♠️2❤️。A♠️Q♠️ 現在可以追最大同花，A♠️Q☘️ 需要連來兩張黑桃才有同花。要是只來一張 A，常常還會輸踢腳。',
      '把小盲加到 6.5bb 的整段牌放回來。先忽略旁人棄牌，也不再下注，直接發完五張。兩種 AQ 的單挑權益都超過一半，同花的勝率較高，兩手相差超過 2%。'
    ],chart:chart('若小盲加到 6.5bb 的牌都打到攤牌，你的兩種 AQ 平均分回幾成？',()=>
      handRows(queens,(_,h,i)=>percent(show(small[i],h).eq)),
      '這裡還包括你推以後，小盲可能棄掉的牌。也沒把翻後你有位置能做的選擇算進去。')},
    {title:'AQo 推到七成多，真的比跟賺嗎？',paragraphs:[
      '先只看不同花。UTG+1 平跟和推都比棄牌多約 1.94bb。LJ 都多約 2.78bb，推的比例雖然已經超過四分之三，EV 甚至比跟略低約 0.001bb。',
      'HJ 才看出差別。跟比棄多約 3.79bb，推多約 3.93bb。連加到 13bb 也有約 3.86bb，雖然比跟好，還是輸給直接推。'
    ],chart:chart('拿 AQo，三個位置只跟或推比棄牌多多少 EV？',()=>
      back.flatMap((id,i)=>[['C','跟'],['RAI','推']].map(([c,label])=>[seats[i]+' '+label,gap(id,'AQo',c,'F')])),
      '前兩個位置，跟或推的差距可能只有收斂誤差。到了 HJ，改成只跟約少賺 0.14bb。',back.flatMap(()=>['call','jam']),'bb')},
    {title:'AQs 推比 AQo 推更賺，怎麼反而選擇平跟？',paragraphs:[
      'UTG+1 拿 AQs 推，能比棄牌多約 3.01bb，遠超過 AQo 的 1.94bb。但若平跟，AQs 多賺約 3.35bb。這時選推，會放掉原本還能多賺的 0.34bb。',
      '到 HJ，AQs 跟約賺 5.01bb，推約賺 4.88bb。AQo 直接推多賺的那 0.14bb，放到 AQs 身上幾乎整個反過來。三個位置拿 AQs 面對 6.5bb 都每次平跟。'
    ],chart:chart('固定自己的牌，推 30bb 比跟到 6.5bb 多賺多少？',()=>
      handRows(queens,(id,h)=>gap(id,h,'RAI','C')),
      '負值代表只跟更賺。兩種 AQ 都能擋一張 A 和一張 Q，光數這些阻擋牌，解釋不了這三次的差別。',null,'bb')},
    {title:'假設被跟有 35%，你希望小盲多常棄牌？',paragraphs:[
      '先假設拿兩種 AQ 推，被跟注時都能分到 35%。你已經開到 2bb，現在再推 28bb。小盲棄牌，你比直接棄多拿桌上的 10.5bb。他跟，兩家共 60bb，加大盲和前注共 62bb，你平均拿回 21.7bb，扣 28bb 是負 6.3bb。',
      'HJ 拿 AQo，平跟多賺約 3.79bb。要讓推和平跟一樣賺，得從負 6.3bb 往上補約 10.09bb。小盲若棄牌，你就從虧 6.3bb 變成贏 10.5bb，相差 16.8bb。用 10.09 除以 16.8，算出他得棄牌約六成。換 AQs，平跟本來能賺更多，這個門檻便超過 67%。',
      '這只是把被跟時的權益先固定，專心看放棄平跟的影響。真的換花色，對手能跟的組合和你的攤牌權益都可能改變。',
      '換到小盲看同一手牌，已經投入 6.5bb，跟注再補 23.5bb，最後爭 62bb，打平約需 37.9% 勝率。前面的 35% 是估算開池者推完被跟注時的勝率，兩個數字分別來自不同玩家的決定。'
    ],chart:chart('假設被跟有 35% 權益，推要追平只跟，小盲需棄牌幾成？',()=>
      handRows(queens,foldForTie),
      '35% 是練習假設。這裡算出小盲至少要棄幾成，你才願意放棄平跟。後面再用他的跟注範圍重算，看看這個假設差多遠。')},
    {title:'換成 AJo，直接推更需要靠對手棄牌來獲利嗎？',paragraphs:[
      '小盲面前同樣是 6.5bb。你拿 AJo，UTG+1 和 LJ 都有 99.98% 只跟。最前面那一席直接推比棄還少約 0.28bb，跟反而比棄多約 0.11bb。',
      '到了 HJ，原解有 15.75% 推，其餘平跟。兩個動作相差約 0.005bb，仍是平跟略好。剛才 HJ 拿 AQo 幾乎全推，換低一級的踢腳就不能照做。'
    ],chart:chart('拿 AJo，推比平跟多賺或少賺多少？',()=>
      back.map((id,i)=>[seats[i],gap(id,'AJo','RAI','C')]),
      '三列都在比較推和跟。LJ 拿 AJo 推比棄牌多約 0.74bb，卻還是比跟少約 0.11bb。',null,'bb')}
  ],
  transfer:'HJ 開到 2bb，小盲加到 6.5bb，大盲棄。你推到 30bb。這次換你坐小盲，若只看已經投入多少，要多少權益才能跟？',
  resolution:'小盲已經放 6.5bb，再補 23.5bb 就能爭 62bb，約需 37.90%。那是小盲的跟注門檻。剛才的 35% 則是替開池者假設的被跟權益，兩者在回答不同問題。',
  rule:'拿兩種 AQ 遇到同一個 3bet，先看能擋到的強牌，再比各自跟注和推的 EV。換同花增加的好處，有可能留到翻後才最有價值。'
};

export const fiveBack={
  id:'moved-field-five-back',title:'HJ 跟小盲的 6.5bb，只靠翻牌中 5，能賺到 55 原本的 EV 嗎？',
  focus:'55',holding:'5s5c',tags:[...tags,'55','77','暗三條','隱含賠率'],
  nodeIds:[back[2],...back.slice(0,2),...small,...big,...first],
  focusByNode:Object.fromEntries(small.map(id=>[id,'A5s'])),
  intro:'每人 30bb，前三家棄牌。你在 HJ 拿 5♠️5☘️ 開到 2bb，CO 和 BTN 都棄，小盲加到 6.5bb，大盲棄。你還有 28bb。',
  question:'補 4.5bb 以後，小盲身後還有 23.5bb。你想每次都跟，翻牌沒中 5 就棄。這樣能賺到跟原解一樣多嗎？',
  feedback:'先做一個很照顧你的假設。每次翻牌有 5，小盲都讓你贏光，而且你絕不被反超。算完再把同一個方法用在 77，看看少算了什麼。',
  sections:[
    {title:'只改開池的位置，55 的跟注率從四成升到十成',paragraphs:[
      '從 HJ 往前換到 LJ，再到 UTG+1。三次都是你拿 55 開到 2bb，其他人都棄，輪到小盲加到 6.5bb，大盲棄牌。跟進去你都有位置，底池都是 15bb，雙方剩下的籌碼也一樣。',
      '可是 UTG+1 拿 55 只有約四成跟，LJ 約 96% 跟，到了 HJ 每次跟。三個位置 55 都沒有拿去 4bet，剩下的就是棄牌。'
    ],chart:chart('小盲加到 6.5bb，你在哪個位置開池，拿 55 多常跟？',()=>
      back.map((id,i)=>[seats[i],rate(id,'C','55')]),
      '三次拿到六組 55 都先開到 2bb。UTG+1 這裡約跟 2.46 組，LJ 約 5.75 組，HJ 則六組都平跟。','call')},
    {title:'多跟三組，收益真的差很多嗎？',paragraphs:[
      'UTG+1 跟比棄少約 0.0025bb，LJ 跟多約 0.0021bb。多跟三組看起來差很多，每次跟注的得失卻都接近零。這麼細的差距，可能有收斂誤差。',
      '到了 HJ，跟就比棄多約 0.207bb。與其糾結 UTG+1 拿 55 怎麼湊四成，先看看為什麼 HJ 想把 55 留到翻後。這個位置推也接近打平，卻會少賺約 0.213bb。'
    ],chart:chart('55 跟或直接推，分別比棄牌多賺多少？',()=>
      back.flatMap((id,i)=>[['C','跟'],['RAI','推']].map(([c,label])=>[seats[i]+' '+label,gap(id,'55',c,'F')])),
      'HJ 直接推比棄少約 0.006bb。要和最好的做法比，還得加上放棄平跟少賺的 0.207bb。',back.flatMap(()=>['call','jam']),'bb')},
    {title:'跟 4.5bb 爭 15bb，四成權益還不夠？',paragraphs:[
      '假設從現在起都不再下注，跟注打平要分到 30%。把小盲真的會加到 6.5bb 的手牌拿出來，扣掉你的底牌，先忽略其他人的棄牌。三次 55 打到攤牌都有四成以上權益。',
      '以 HJ 為例，42.31% 乘 15bb 再扣 4.5bb，粗估能賺 1.85bb，遠超過原解跟注的 0.207bb。你能不能把只有一對 5 的牌一路留到河牌，會影響這張圖能說明多少。'
    ],chart:chart('如果兩人都不再下注，55 和 77 單挑小盲的 3bet 範圍各有多少權益？',()=>
      handRows(pairs,(_,h,i)=>percent(show(small[i],h).eq)),
      '這裡只看小盲加到 6.5bb 的牌，不含直接推 30bb 的部分。拿 77 也得面對後面三條街的下注。')},
    {title:'先翻開小盲的牌，看牌堆裡還有幾張 5',paragraphs:[
      '你拿 5♠️5☘️，小盲若拿 A🔷K❤️，兩家四張底牌以外還有四十八張，兩張是 5。翻牌至少一張 5 的機會約 12.23%，連一次來兩張 5 都算。',
      '他若拿 A❤️5❤️，只剩 5🔷，翻三張剛好抽到它的機會是 3 除以 48。假設他拿走最後兩張，機率就變成零。這桌小盲不會拿 55 加到 6.5bb，卻會拿部分 77 這樣加。所以我們拿 77，有可能碰到另外兩張 7 都在小盲手上。'
    ],chart:chart('只知道兩家底牌，對方拿了幾張和你對子同點數的牌，翻牌至少中一張的機會？',()=>
      hitByBlocked.map((q,i)=>['對方拿了 '+i+' 張',percent(q)]),
      '第一列可以反過來想。翻牌三張都沒中，機率是 46 除以 48，乘 45 除以 47，再乘 44 除以 46。用 1 減掉這個機率，就是至少中一張的機率。')},
    {title:'他原本有多少 5，會加到 6.5bb？',paragraphs:[
      '回到 HJ 的 55。把小盲拿 A5s、A5o 和 K5s 加到 6.5bb 的組數算進來。扣掉你的 5♠️5☘️，三種合計約 2.01 組。餘下約 108.66 組都沒有 5。',
      '用這兩組的占比，把 6.25% 和 12.23% 加權平均，約有 12.13% 的翻牌會來 5。換對子、換位置都再算過，六次都在 12.1% 附近。這裡沒用其他人棄牌透露的資訊修正牌堆。'
    ],chart:chart('按小盲每手牌加到 6.5bb 的組數加權，翻牌至少中一張 5 或 7 的機會',()=>
      handRows(pairs,(_,h,i)=>percent(hit(i,h))),
      '對手自己拿 77 時，兩張 7 都被拿走。你手中的 77 只剩一種合法的對手 77 花色，按那一組的加注頻率算。')},
    {title:'中暗三條後每次都贏下對方剩餘籌碼，平跟最多賺多少？',paragraphs:[
      '假設沒中就認輸，除了現在的 4.5bb 不再投入。中到就一定贏，還能把小盲剩下的 23.5bb 全部贏走。這個假設已經把中牌後少贏和反被逆轉的風險都拿掉。',
      '跟進去的 15bb 底池，外加對方還能再放的 23.5bb，共 38.5bb。你中牌後自己再放進去的錢會一起拿回，不能再多算一次。用中牌機率乘 38.5bb，再扣一開始補的 4.5bb。',
      'HJ 的 55 算完只多約 0.168bb，低於原解的 0.207bb。不過這兩次試算對前面棄牌的處理不同，這 0.039bb 的小差距先別當成精確結論。接著看 77。',
      '把條件放寬到只求回本，中牌時仍要平均從小盲再贏約 22.1bb，已經接近他剩下的 23.5bb。就算中牌每次都贏，但小盲平均只再跟注 20bb，35bb 乘上約 12.13%，扣掉翻前補的 4.5bb，平均仍虧約 0.26bb。'
    ],chart:chart('假設翻牌中就一定贏光，沒中立刻放棄，比現在棄牌多賺多少？',()=>
      handRows(pairs,setOnly),
      '在這個假設裡，HJ 的 77 只比 55 多約 0.005bb。兩手翻牌中三條或四條的機率實在太接近。',null,'bb')},
    {title:'拿 77，要怎麼靠中三條賺到 0.75bb？',paragraphs:[
      'HJ 拿 77，原解平跟比棄牌多約 0.747bb。照剛才的算法，即使中牌每次都贏下對方剩餘籌碼，也要約 13.63% 的機會翻到 7 才夠。只看兩家底牌，對方一張 7 都沒有也才約 12.23%。',
      '想像小盲拿 A🔷K❤️，翻牌 T☘️8♠️3🔷。你沒中 7，卻已經領先。就算一路過牌，轉河再來 2❤️、4♠️，也能靠原本那一對拿下底池。要檢查的，還有你能保住多少這樣的牌。'
    ],chart:chart('換 77 跟到 6.5bb，原解比棄牌多賺多少？',()=>
      back.map((id,i)=>[seats[i],gap(id,'77','C','F')]),
      'HJ 的 77 平跟多賺約 0.75bb，跟假設只靠翻牌中 7 的 0.17bb 差了一大截。這個例子只用來檢查假設，沒有指定翻後要怎麼打。','call','bb')},
    {title:'同樣只剩一對，哪幾手真的差很多？',paragraphs:[
      '換小盲拿 6❤️6🔷，剛才那五張公共牌完全不動。你拿 55 就輸，拿 77 會贏。這桌對 HJ，小盲約有 14% 的 66 會加到 6.5bb。這種牌輪得到你碰上，但還不到一組。',
      '回到翻前。小盲若拿 88，55 和 77 都落後，權益一起掉到兩成以下。換成 A8o，兩種對子都暫時領先，也都怕翻到 A 或 8。能贏 66 很有用，可是別只憑這不到一組來解釋全部 EV 差距。'
    ],chart:chart('固定 HJ 開池，55 和 77 單挑小盲的三種實際加注牌',()=>
      ['66','88','A8o'].flatMap(v=>pairs.map(h=>[h+' 對 '+v,percent(show(small[2],h).kept.find(x=>x.name===v).eq)])),
      '原解小盲對 HJ 會拿一部分 A8o 加到 6.5bb，對前面兩個位置就沒有這手 A8o。')},
    {title:'既然 77 比較好，直接推能不能省事？',paragraphs:[
      'UTG+1 和 LJ 的 77 都只跟。HJ 則有約 28% 推，其他時候平跟。推比棄多約 0.733bb，跟比棄多約 0.747bb。跟和推兩邊都能賺，差約 0.014bb。',
      '同位置的 55 推比棄還少一點，原解只選擇跟。下次翻牌沒中，先問自己還贏小盲哪些牌。若打算一律認輸，想靠中三條把損失補回來，得先算一次剛才的 38.5bb。'
    ],chart:chart('面對 6.5bb 的 3bet，兩種口袋對有多少直接推到 30bb？',()=>
      handRows(pairs,(id,h)=>rate(id,'RAI',h)),
      '前面兩個位置 55、77 都不推，卻只有 77 每次都跟。到了 HJ，77 才會推回去。接下來若換你坐小盲，記得把這批 77 算進 HJ 的全下範圍。','jam')}
  ],
  transfer:'回到 HJ 的 55。保留翻牌有 5 約 12.13% 的試算。假設中了一定贏，但小盲平均只多跟 20bb，其他時候你都棄，還能回本嗎？',
  resolution:'不行。15bb 加 20bb，乘約 12.13% 再扣 4.5bb，平均每次跟注少約 0.256bb。要剛好回本，中了以後平均得再贏約 22.11bb，已經很接近他剩下的 23.5bb。',
  rule:'拿口袋對平跟，先算只靠中暗三條能賺多少。若中牌每次都能贏下對方剩餘籌碼，仍不夠解釋平跟的收益，就回頭找沒中三條也有攤牌價值的牌面。'
};
