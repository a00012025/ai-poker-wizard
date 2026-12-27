import {sizes,range,count,round,equity,firstBets} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice,shoveCall} from './ring-single-study.js';
import {secondShot} from './ring-single-barrel.js';
import {raiseNow} from './ring-single-raise.js';
import {madeCategory} from '../../runout.js';
import {rankDraws} from '../../postcombo.js';

const pairLow=spot(40,'HJ','CO','pairLow','oop','matched');
const aceEight='Ah8d8c';
const boats=['As8s','As8h','Ad8h'];
const boatLabels=['黑桃 A8','黑桃 A 紅心 8','方塊 A 紅心 8'];
const rareJam=(h,f=0)=>shoveCall(pairLow,'CO',aceEight,h,5,r=>r.category===6?1:r.hand==='87s'?f:0);

export const tinyAces=lesson('tiny-aces',pairLow,'AA','A8o',['葫蘆','跟注全下','有效組合數'],{
  lead:{board:aceEight},holding:boats[0],
  title:'A88 拿 A8，跟錯一次少賺 29bb，攤回一千次下注卻只差 1.24bb？',
  intro:'40bb，前三家棄牌，你在 HJ 拿 A♠️8♠️ 開到 2.3bb，CO 平跟，後面都棄。底池 7.1bb，翻出 A❤️8🔷8☘️。你打 5bb，他推完 37.7bb。',
  question:'你已經有 8 滿 A，還需要擔心 AA 嗎？這桌 CO 拿 AA 有 99.5% 在翻前加注。',
  feedback:'剩下那 0.5% 並沒有消失。它平常影響很小。只有當你把對手其他能推的牌都排除，才會變成關鍵。',
  sections:[
    step('先看這一注 5bb 有多常出現',[
      '同一對 8，上面放 9❤️ 或 A❤️，HJ 的打法差得很遠。公對是低牌時，你平均約 39% 下注。9❤️8🔷8☘️ 卻約 90%，A❤️8🔷8☘️ 反而不到三成。',
      '你打 5bb 屬於超過四成底池的那一欄。這一欄在 988 約 79%，在 A88 只有約 15%。這是整段範圍，沒有指定 A8 要打哪個尺寸。'
    ],'輪到 HJ，988 和 A88 上各有多少打小注或打超過四成底池？',()=>sizes(pairLow,'988','A88'),
    '換掉這張 9，也讓對手能跟到翻牌、再做成葫蘆的手牌完全變了。','%','raise'),
    step('0.005 組怎麼來的？',[
      '拿著 A♠️8♠️ 看 988，CO 的 99 還有三組，每組約 75% 平跟。到了 A88，桌上一張 A，你自己拿一張，CO 只剩 A🔷A☘️。這手有 0.5% 平跟，折成 0.005 組。',
      '你手上有 8，對方不可能拿 88。CO 拿 A8o 全棄，A8s 約 40% 平跟。桌上的 A❤️ 和兩張 8 把紅心、方塊、梅花都去掉了，只剩你正拿著的黑桃 A8。'
    ],'HJ 拿黑桃 A8 時，CO 能有多少 99 或 AA？換成 A🔷8❤️ 後，還有多少 AA 和 A8？',
    ()=>[['988 的 99','9h8d8c',boats[0],'99'],['A88 的 AA',aceEight,boats[0],'AA'],
      ['換牌後 AA',aceEight,boats[2],'AA'],['換牌後 A8',aceEight,boats[2],'A8s']].map(([label,b,h,k])=>[
      label,count(range(pairLow,'CO',b,h),r=>r.hand===k)
    ]),
    'HJ 拿 A8o 也會開池。換成 A🔷8❤️，黑桃 A8 就能回到對手手上。',' 組'),
    step('試一次很極端的假設，CO 只有葫蘆才推，有就一定推',[
      '你要再補 32.7bb，兩人打光共 82.5bb，約需 39.64%。拿黑桃 A8，在這個假設下，看到全下等於確定對方拿 AA。你只剩最後一張 8 能救你。',
      '試著只換掉手裡的 8。拿 A♠️8❤️ 還是擋死了黑桃 A8。再改拿 A🔷8❤️，這才留下 0.4 組一定平分的牌，足足是 AA 的八十倍。'
    ],'A88 拿三種 A8 面對全下，權益夠不夠跟？',
    ()=>[...boats.map((h,i)=>[boatLabels[i],round(100*rareJam(h).equity)]),['跟注門檻',shovePrice(pairLow,5)]],
    '拿 A🔷8❤️，跟注約能多賺 8.09bb。就算沒有機會贏過另一手 A8，你也得把原本底池裡的一半拿回來。'),
    step('從看到全下，退回到剛打 5bb 的那一刻',[
      '你拿黑桃 A8，真看到這個全下時，跟錯一次少賺約 29.03bb。但你每次打 5bb，CO 手上能有約 117.24 組牌，按假設只有 0.005 組會推。',
      '0.005 除以 117.24，約十萬次才四次。把這個頻率乘回去，就算每次被推都跟，一千次打 5bb 合計也只少賺約 1.24bb。'
    ],'A88 跟注比棄牌多賺多少？分別算遇到全下一次，以及每打 5bb 一千次的總和',
    ()=>[0,2].flatMap(i=>{
      const x=rareJam(boats[i]),name=i?'留 A8 ':'擋 A8 ';
      return [[name+'被推一次',round(x.gain,3)],[name+'先打一千次',round(1000*x.average,3)]];
    }),
    '這裡每一次都固定你拿同一手、翻出同一張牌面。換成 A🔷8❤️，CO 有 0.405 組會推，遇到全下的機會多了很多。','bb'),
    step('真正該懷疑的是，對手三條一次都不推嗎？',[
      '回到 A♠️8♠️。CO 拿 87s 約 83% 平跟，扣掉你的牌，只剩 8❤️7❤️。對這手你發完轉河一定贏。讓這 0.825 組裡只有千分之四也推，就增加 0.0033 組。',
      '0.0033 組看起來微不足道，跟原本的 0.005 組 AA 放在一起，已經占所有全下約四成。'
    ],'CO 拿 AA 都推，拿 8❤️7❤️ 偶爾推。你拿黑桃 A8 遇到全下時，跟注比棄牌多賺多少？',
    ()=>[.0025,.0035,.004,.005].map(f=>['87s 推 '+round(100*f)+'%',round(rareJam(boats[0],f).gain,3)]),
    '不能把剛才那個棄牌當成一般建議。只差這麼一點點三條，跟注就已經有利。','bb'),
    river(['HJ','CO'],'Ah8d8c2d',boats[2],['AcAs','As8s','8s7s'],'2s',
      '拿 A🔷8❤️，最後一張 8 在哪裡？',[
        '轉 2🔷，碰到 A☘️A♠️，你還能靠 8♠️ 做四條。試著把對手換成 A♠️8♠️，那張河牌就不可能再發出來，剩下四十四張都平分。',
        '再換成 8♠️7♠️，最後一張 8 也在他手上。河牌發 7，他有 8 滿 7，你有 8 滿 A，還是你贏。'
      ],'轉牌只剩四十四分之一能追上 AA。翻牌當時還有兩次機會，在九百九十種轉河裡，四十四種會發到最後一張 8。')
  ],
  rule:'遇到極少見的全下，先按已經看到的動作算跟注，再按這個動作出現的頻率估整體損失。若只要一點點較弱的牌也會推，答案就反過來，先檢查自己把範圍限得有多窄。',
  transfer:'同樣轉 2🔷，你拿 A🔷8❤️，對手拿 8♠️7♠️。河牌如果又是一張 A，公牌有兩對，他能跟你平分嗎？',
  resolution:'不能。他有 8 滿 A，你能用手上的 A 做 A 滿 8。雖然兩個人都有 8，決定勝負的是誰能湊出三張 A。'
});

const sameSuit=spot(60,'HJ','CO','mono','ip','matched');
const threeHearts=['6h5h2h','Ah6h2h'];
const straightFlushDraw='8h7h';
const pocketSet=r=>r.category===3;
const flush=r=>r.category>=5;
const raiseRed=r=>pocketSet(r)||flush(r);
const redName=i=>i?'A62 ':'652 ';

export const onlyTwoHearts=lesson('only-two-hearts',sameSuit,'87s','54s',['同花順','過牌加注','暗三條'],{
  lead:{board:threeHearts[0]},holding:straightFlushDraw,
  title:'兩張牌能補同花順，反而不夠跟。紅心 87 在等對手拿什麼牌？',
  intro:'60bb，HJ 開到 2.3bb，你在 CO 拿 8❤️7❤️ 平跟，其他人都棄。底池 7.1bb，翻出 6❤️5❤️2❤️。HJ 過牌，你打 2bb，他加到 9bb。',
  question:'他如果只拿同花和暗三條加注，你要再補 7bb 嗎？把 5❤️ 換成 A❤️，你連一張就能補成同花順的機會都沒有了，還值得跟嗎？',
  feedback:'兩次你最希望他拿的都是暗三條。他拿到這九組牌的機會，得看旁邊還有多少組同花。',
  sections:[
    step('打 2bb 在兩張翻牌上有多常見？',[
      '三張同花色的翻牌，過到 CO 平均打約 41%。6❤️5❤️2❤️ 卻約 72%，幾乎都用四成底池以內的小注。A❤️6❤️2❤️ 只打約 24%，其中多半超過四成底池。',
      '所以後一張翻牌打小注的機會不到 7%。練習裡把兩次下注固定成一樣大，讓你用同一個價格面對加注。'
    ],'HJ 過牌後，CO 有多少打小注或超過四成底池？',()=>sizes(sameSuit,'652','A62'),
    'HJ 在 652 約 1% 先打，在 A62 約 15% 先打。這也提醒你，兩次過牌後，他未必都留著所有強牌。','%','raise'),
    step('先讓他把同花和暗三條都留到過牌加注',[
      '你拿 87s 約 66% 平跟。翻出 652，8❤️7❤️ 比 HJ 的每一手同花都小。看似更小的 4❤️3❤️，HJ 翻前根本沒開。',
      '換成 A62，他少了七組以 A❤️ 開頭的同花，卻能多拿 K❤️5❤️，還有翻前只開 10% 的 5❤️4❤️。後者就是你能贏的那一手。'
    ],'已知 CO 拿 8❤️7❤️，HJ 可用來加注的暗三條和同花各有幾組？',
    ()=>threeHearts.flatMap((b,i)=>[pocketSet,flush].map((f,j)=>[
      redName(i)+(j?'同花':'暗三條'),count(range(sameSuit,'HJ',b,straightFlushDraw),f)
    ])),
    '兩次都有九組暗三條。第一次占加注的三分之一，第二次卻接近 43%。',' 組'),
    step('有兩張紅心讓你從最小翻到最大',[
      '652 拿紅心 87，4❤️ 和 9❤️ 都能讓你做出同花順。當對手拿 K❤️Q❤️，兩張都在。遇到 K❤️4❤️ 或 K❤️9❤️，就只剩一張。',
      'A62 則沒有一張轉牌能讓你直接補成同花順。對上他的同花，全部轉河算完，你分到的連 1% 都不到。'
    ],'對暗三條和對同花分開算，你各有多少權益？',
    ()=>threeHearts.flatMap((b,i)=>[pocketSet,flush].map((f,j)=>[
      redName(i)+(j?'對同花':'對暗三條'),equity(sameSuit,'HJ',b,straightFlushDraw,f)
    ])),
    '即使在 652，對同花也只有約 7%。能把整體權益拉過跟注門檻的，還是那九組你原本就領先的暗三條。'),
    step('跟注門檻約 27.89%，兩次剛好一低一高',[
      '先讓翻牌跟注後直接攤牌。652 的十八組同花雖然還能追，數量卻是暗三條的兩倍。加權後，你只有約 27.26%。A62 反而有約 28.52%。',
      '回想開頭，A62 是 HJ 比較常先打的翻牌。如果他拿 6♠️6☘️ 先打，不把這一組暗三條留給過牌加注，剛才的跟注還夠嗎？'
    ],'紅心 87 對兩種過牌加注的權益。末列從 A62 拿掉一組 66',
    ()=>[...threeHearts.map((b,i)=>[redName(i).trim(),equity(sameSuit,'HJ',b,straightFlushDraw,raiseRed)]),
      ['跟注門檻',round(100*7/25.1)],['A62 少一組',equity(sameSuit,'HJ',threeHearts[1],straightFlushDraw,
        r=>raiseRed(r)&&!(r.combo.includes('6s')&&r.combo.includes('6c'))) ]],
    '少一組 66 就只剩約 26.68%。即使他手上還是有八組暗三條，這個價格也跟不起。'),
    step('如果轉牌還會再打，兩張翻牌怎麼選？',[
      '先放回那一組 66。現在 HJ 轉牌只要有同花以上就再打 14bb。你選跟或棄，沒有下一注。對手沒打，兩人過到攤牌。',
      '652 你只在轉牌直接做出同花順時跟。A62 則沒有一張轉牌值得跟第二槍。這不表示你第一次跟注就必然虧錢，很多沒補到葫蘆的暗三條會停手。'
    ],'面對翻牌加到 9bb，跟比棄多賺多少？',
    ()=>threeHearts.flatMap((b,i)=>{
      const x=secondShot(sameSuit,'HJ',b,straightFlushDraw,9,raiseRed,14,(r,t)=>madeCategory(t,r.combo)>=5);
      return [[redName(i)+'只打一街',round(x.once+2,3)],[redName(i)+'可打兩街',round(x.twice+2,3)]];
    }),
    'A62 第一次跟注還剩約 0.02bb 的好處。對手只要有些暗三條不照練習這樣玩，這點差距就可能消失。','bb'),
    river(['CO','HJ'],'Ah6h2h5h',straightFlushDraw,['KhQh','Kh4h','Kh9h','AcAs','6c6s'],'4h',
      'A62 轉 5❤️，也開始有兩張牌能做同花順',[
        '換成 A❤️6❤️2❤️5❤️，對 K❤️Q❤️ 只剩 4❤️ 或 9❤️ 能贏。對手拿 K❤️4❤️，選 9❤️ 才會贏。對 K❤️9❤️，則只剩 4❤️。',
        '現在再選 A☘️A♠️。你能贏三十四張。偏偏這就是練習裡不會在這張轉牌打第二槍的牌。'
      ],'能贏多少張，還要看對手做了什麼。遇到第二槍，別再把剛才會過牌的暗三條算進去。')
  ],
  rule:'聽同花順只是讓你對大同花多幾張能贏。面對加注，先估會拿暗三條加注的組數，再看轉牌有多少暗三條願意停手，兩次分開判斷。',
  transfer:'還是 A62 轉 5❤️。為什麼碰到 A☘️A♠️ 或 6☘️6♠️，都是贏三十四張？',
  resolution:'對手那個點數只剩一張，另外三個公牌點數各剩三張。合計十張讓他做出葫蘆或四條，都沒跟 4❤️、9❤️ 重疊。四十四張減十張，你贏三十四張。'
});

const redAce=spot(100,'HJ','CO','aceWet','oop','matched');
const aceNine='Ah9d';
const redBoards=['Ad7h6h','Ad9h7h'];
const wetName=i=>i?'A97 ':'A76 ';
const doubleRed=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const firstFive=(r,b)=>r.category>=2||r.hand.includes('A')||doubleRed(r)||rankDraws(b,r.hand).next.length>=2;
const aceJack=r=>r.hand.startsWith('AJ');
function overSixteen(r,willing){
  if(r.category>=3)return 'jam';
  if(r.category===2||doubleRed(r)||/^A[KQ]/.test(r.hand)||willing.includes(r.hand))return 'call';
  return 'fold';
}
const extraAJ=[[],['AJs'],['AJo'],['AJs','AJo']];
const playA9=(b,h,i)=>raiseNow(redAce,'CO',b,h,5,16,
  r=>overSixteen(r,extraAJ[i]),r=>firstFive(r,b));

export const fourAcesJack=lesson('four-aces-jack',redAce,'AJo','A9o',['過牌加注','兩對','踢腳'],{
  lead:{board:redBoards[0]},holding:aceNine,
  title:'A9 過牌加到 16bb，對手那 4.72 組 AJ 會跟嗎？',
  intro:'100bb，前三家棄牌，你在 HJ 拿 A❤️9🔷 開到 2.3bb，只有 CO 平跟。翻出 A🔷7❤️6❤️，底池 7.1bb。你過牌，他打 5bb。',
  question:'如果你加到 16bb，對方拿 AQ 跟、AT 棄。光是 AJ 怎麼選，有沒有可能讓你改成只跟？',
  feedback:'在 A🔷9❤️7❤️ 再算一次。你手上和他手上的牌都一樣，這次你更希望他留下 AJ。看看兩次的差距各有多少。',
  sections:[
    step('過牌後，CO 在兩張翻牌上都約打 35%',[
      'A 最高、可以直接聽花的翻牌，HJ 平均約 13% 先打。A76 約 4%，A97 卻約 26%。只看 HJ 過牌之後，CO 打的比例分別約 34.59% 和 34.79%。',
      '這兩個比例只差 0.2 個百分點。若每張翻牌各看一百次，CO 真正能打第一注的次數卻差了七次多。'
    ],'各發一百次翻牌，兩個位置分別先打幾次？',()=>firstBets(redAce),
    '你想過牌加注，要先等到他下注。到了能選擇加注的那一刻，你自己的 A9 也已經從頂對變成頂兩對了。',' 次','raise'),
    step('HJ 拿不同花的 A9 全開，CO 卻全棄',[
      '先放下底牌，只數翻前範圍。HJ 拿 A6o、A7o 都不開。換成 A9o，這桌十二組全開。CO 在你後面，面對開池，三手不同花的 A 都不跟。',
      'A97 上，A🔷 和 9❤️ 扣完，A9 剩七組不同花、兩組同花。光是這七組不同花的頂兩對，就讓 HJ 在兩張翻牌上的強牌數量拉開。'
    ],'只扣公牌，兩家各有幾組兩對以上？',
    ()=>redBoards.flatMap((b,i)=>['HJ','CO'].map(p=>[wetName(i)+p,
      count(range(redAce,p,b),r=>r.category>=2)])),
    '你確定自己拿 A❤️9🔷，還得把對手拿得到的 A 限在 A♠️ 和 A☘️。',' 組'),
    step('把他面對加注時最難選的 AJ 先挑出來',[
      '練習讓 CO 拿頂對以上、聽花或能靠兩個不同點數成順的牌打 5bb。你加到 16bb，他暗三條就全下，兩對、聽花、AK 和 AQ 都跟。AJ 先放一旁，其餘棄牌。有人跟就發完轉河。',
      '他有兩組 AJs，翻前約 88% 平跟，折合 1.75 組。六組 AJo 各約一半平跟，合計 2.97 組。兩次都是 4.72 組。'
    ],'拿 A❤️9🔷，CO 打 5bb 的牌遇到加注怎麼分？',
    ()=>redBoards.flatMap((b,i)=>{
      const x=range(redAce,'CO',b,aceNine).filter(r=>firstFive(r,b));
      return ['jam','call','AJ','fold'].map((a,j)=>[
        wetName(i)+['推','跟','看 AJ','棄'][j],count(x,r=>(aceJack(r)?'AJ':overSixteen(r,[]))===a)
      ]);
    }),
    '你有 A❤️，AJ 不可能兼聽花。A76 還有 4.92 組暗三條會推，A97 因為你擋了一張 9，只剩 3.195 組。',' 組'),
    step('他的 AJ 如果跟，你希望他補那 11bb 嗎？',[
      '先把他原本會跟的牌和 AJ 分開。A76 你對原來的跟注約有 43% 權益，對 AJ 只剩約 22%。A97 你對原來的跟注約有 76%，換成 AJ 還能多拿約 9%。',
      '還得把遇到全下算回來。你要補 81.7bb，約需 40.35%，對暗三條兩次都不到兩成，所以練習裡都棄。'
    ],'A❤️9🔷 對 AJ 和原本跟加注的牌，各能分多少？',
    ()=>[true,false].flatMap(onlyAJ=>redBoards.map((b,i)=>[
      wetName(i)+(onlyAJ?'只對 AJ':'原本會跟'),onlyAJ?equity(redAce,'CO',b,aceNine,aceJack):playA9(b,aceNine,0).callEq
    ])),
    'AJ 棄牌，你直接拿下 12.1bb。AJ 跟，你和他各放 16bb，最後共 39.1bb。兩種回應值得分開比。'),
    step('A76 他拿所有 AJ 跟，過牌加注就不如只跟',[
      '先讓所有 AJ 棄牌，A76 加注比只跟多賺約 1.73bb。讓 AJs 跟，還多約 0.95bb。所有 AJ 都跟，反而少賺約 0.39bb。',
      '換成 A97，因為你領先 AJ，他跟得越多，加注就越好。這次就算他全棄，你也已經比只跟多賺約 2.21bb。'
    ],'只改 AJ 是否跟注，過牌加到 16bb 比跟 5bb 多賺多少？',
    ()=>redBoards.flatMap((b,i)=>extraAJ.map((_,j)=>[
      wetName(i)+['全棄','只跟同花','只跟不同花','全跟'][j],playA9(b,aceNine,j).delta
    ])),
    '兩次都是過牌加注。拿頂對時，想讓踢腳更好的 A 棄牌。拿頂兩對時，就想知道一對 A 能跟到多大。','bb'),
    step('如果沒有紅心 A 呢？',[
      '改拿 A♠️9🔷 回到 A76。現在對手只要拿著 A❤️J❤️，依照聽花都跟的約定就會跟。你不只少了後門花，他也多了不少頂對兼聽花。',
      '這時讓他再跟其餘 AJs，兩個選項只差約 0.02bb。你本來還有約 0.95bb 的好處，換一張 A 就幾乎消失。'
    ],'A76 的過牌加注比只跟多賺多少？先保留所有聽花，再逐步加進其他 AJ',
    ()=>[aceNine,'As9d'].flatMap((h,i)=>[0,1,3].map((n,j)=>[
      (i?'黑桃 A ':'紅心 A ')+['原本','加同花','全跟'][j],playA9(redBoards[0],h,n).delta
    ])),
    '這些數字量的是對手調整後，你的加注有多敏感。桌上真的會不會棄 AJ，還得看人。','bb'),
    river(['HJ','CO'],'Ad9h7h2h',aceNine,['AcJc','AsJh','KhQh','Ac7c','9s7s'],'Jh',
      'A97 轉 2❤️，遇到 AJ，對方拿著紅心 J 是好事嗎？',[
        '他拿 A☘️J☘️，只剩兩張 J 能贏。J❤️ 上桌，你有 A 高同花，仍然領先。他改成 A♠️J❤️，剩下三張 J 全能讓他反超。',
        '遇到 K❤️Q❤️，這次是你落後，卻還有七張紅心能做更大同花，另外兩張 A 和兩張 9 能做葫蘆。'
      ],'你拿著最大的一張紅心，對手多一張紅心反而多一張能贏的 J，原因是它不會再跑上桌。')
  ],
  rule:'想拿頂對過牌加注，先找出哪幾手更好的頂對會棄。若只有其中一手肯棄，先算它有幾組，再試它多跟一點，原本的好處還剩多少。',
  transfer:'還是 A97 轉 2❤️。對上 9♠️7♠️，河牌出 9 或 7，他都能成葫蘆。你在哪一種情況輸？',
  resolution:'出 7 會輸。他做出 7 滿 9，你只有 A 和 9 兩對，沒有葫蘆。出 9 則是你的 9 滿 A 贏他的 9 滿 7。'
});
