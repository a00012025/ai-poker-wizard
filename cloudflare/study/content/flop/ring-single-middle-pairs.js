import {firstBets,range,count,topPair,round,equity} from './short-report-study.js';
import {secondShot} from './ring-single-barrel.js';
import {spot,lesson,step,river,shovePrice,lastBet} from './ring-single-study.js';
import {raiseNow} from './ring-single-raise.js';
import {rankDraws} from '../../postcombo.js';

const threeHigh=spot(40,'LJ','HJ','gap2','oop','matched');
const broadBoards=['AhJdTc','AhKdTc'];
const bottom='TsTd';
const twoOrMore=r=>r.category>=2;
const oneWithDraw=(r,b)=>r.category===1&&rankDraws(b,r.hand).next.length>0;
function broadPair(b,to,topOnly=false){
  return raiseNow(threeHigh,'HJ',b,bottom,5,to,r=>{
    if(r.category>=3)return 'jam';
    if(r.category===2&&(!topOnly||r.hand.startsWith(b[0]+b[2])))return 'call';
    return 'fold';
  },r=>twoOrMore(r)||oneWithDraw(r,b));
}

export const setToTen=lesson('set-to-ten',threeHigh,'KQo','TT',['暗三條','過牌加注','跟注全下'],{
  lead:{board:broadBoards[0]},holding:bottom,
  title:'TT 過牌加到 10bb，遇到全下會棄。改成 13bb 能跟，就值得加大嗎？',
  intro:'40bb，你在 LJ 拿 T♠️T🔷 開到 2.3bb，隔壁 HJ 平跟，其他人都棄。翻出 A❤️J🔷T☘️，底池 7.1bb。你過牌，他打 5bb。你有最小暗三條，打算加注。',
  question:'假如 HJ 的兩對能跟你加注，所有順子和暗三條都推回來，你會加到 10bb、13bb，還是先跟就好？',
  feedback:'把 J🔷 換成 K🔷 再選一次。你能開的順子仍是十六組，對手能從翻前跟到這裡的順子卻少了一大半。',
  sections:[
    step('兩張翻牌，LJ 都有五十二組兩對以上',[
      '在三張牌中間共缺兩張的家族裡，LJ 平均約打 21%。AJT 這一張，報表上的整體下注率卻是 0%。換成 A❤️K🔷T☘️，約有 37% 先打。',
      '把 HJ 算進來，兩次翻牌都約有六成打出第一注。AJT 全靠 HJ 打，AKT 卻較常是你先放籌碼。'
    ],'每發一百次翻牌，誰會打出第一注？',()=>firstBets(threeHigh),
    '你的兩對以上並沒少。先不扣自己的底牌，每次都能湊齊十六組順子、九組暗三條和二十七組兩對。',' 次','raise'),
    step('HJ 在 AJT 平跟得進來多少 KQ？',[
      'KQs 全跟，KQo 約 55% 跟。四加上十二乘 55%，共 10.6 組順子。到 AKT，換成 QJ 才能成順。HJ 的 QJo 翻前全棄，QJs 約 98% 跟，只剩 3.9 組。',
      '再加上 HJ 拿 AJs 全跟、AJo 約 42% 跟，換成 AK 卻只有不同花的約 37% 跟，兩對也跟著減少。'
    ],'只扣公牌，兩家翻前範圍各有幾組兩對以上？',
    ()=>broadBoards.flatMap((b,i)=>['LJ','HJ'].map(p=>[
      (i?'AKT ':'AJT ')+p,count(range(threeHigh,p,b),twoOrMore)
    ])),
    '還要除以各自的總組數。AJT 上 HJ 的兩對以上占約 24%，比 LJ 的約 19% 多。到了 AKT，HJ 掉到約 15%，LJ 仍有約 19%。',' 組'),
    step('拿起你的兩張 T，再來試加注',[
      '約定 HJ 拿兩對以上和一對兼聽順的牌打 5bb。你加注，他棄掉一對，跟兩對，暗三條以上就推。任何一方跟了就發完轉河。這只是讓兩種尺寸可以比較的練習。',
      '這時 T☘️ 在桌上，T♠️ 和 T🔷 在你手裡，對方不可能有 TT。HJ 拿 AA 全部在翻前加到 6.9bb，也沒有。AJT 上，除了 10.6 組順子會推，他還有三組按 30% 平跟的 JJ。AKT 則是 3.9 組順子加三組按 22% 平跟的 KK。'
    ],'HJ 打了 5bb，遇到 LJ 加注，各有幾組牌棄、跟或推？',
    ()=>broadBoards.flatMap((b,i)=>{
      const x=range(threeHigh,'HJ',b,bottom);
      return [r=>oneWithDraw(r,b),r=>r.category===2,r=>r.category>=3].map((keep,j)=>[
        (i?'AKT ':'AJT ')+['棄一對','跟兩對','推強牌'][j],count(x,keep)
      ]);
    }),
    '兩次第一注都約三十九組，遇到加注會再推的卻從 11.5 組降到 4.56 組。這比單看他常不常打第一注有用。',' 組'),
    step('你加得越大，他推回來就越容易跟',[
      '兩人打光最後都是 82.5bb。你加到 10bb，遇到推還要補 27.7bb，約需 33.58%。兩次都不夠。加到 11bb，AJT 就能跟了，AKT 加到 12bb 還不夠，13bb 才夠。',
      'AKT 遇到全下的機會少，為什麼反而更難跟？因為那 4.56 組裡，較大暗三條占了約 14%。AJT 的 11.5 組裡只有約 8%。你對順子還有約 35% 權益，對更大的暗三條只剩約 5%。'
    ],'兩次 TT 對全下的權益，以及先加到不同金額後的跟注門檻',
    ()=>[...broadBoards.map((b,i)=>[i?'AKT 權益':'AJT 權益',broadPair(b,10).jamEq]),
      ...[10,11,13].map(to=>['加到 '+to,shovePrice(threeHigh,to)])],
    '這只決定你已經加注以後怎麼辦。要不要多放那 3bb，還要回到對手剛打 5bb 的時候算。'),
    step('跟得起全下，仍可能一開始就不該加',[
      '在 AJT，先加到 13bb，再跟注全下，比面對全下棄牌多賺約 2.15bb。但若一開始只跟 5bb，EV 約 6.54bb。先加注再跟注全下只賺約 5.66bb，少了約 0.88bb。',
      'AKT 加到 10bb 遇到全下要棄，整體卻比只跟多約 1.40bb。因為對方約 78% 會棄給你的加注，這批一對聽順原本還能分到約 17%。'
    ],'加注後按價格跟或棄，整體比只跟 5bb 多賺多少？各自末列改成只有頂兩對肯跟',
    ()=>broadBoards.flatMap((b,i)=>[[10,false],[13,false],[24,false],[24,true]].map(([to,topOnly])=>[
      (i?'AKT ':'AJT ')+to+(topOnly?' 頂兩對':''),broadPair(b,to,topOnly).delta
    ])),
    'AJT 如果加到 24bb 還能讓每手兩對跟，終於能多賺約 0.20bb。對手只要改成只拿 AJ 跟，連這點好處也沒了。','bb'),
    river(['LJ','HJ'],'AhJdTcJh',bottom,['KsQc','AcJs','AdTh','JsJc','KhQh'],'As',
      'AJT 轉 J❤️，同樣是順子，怎麼只剩紅心 KQ 能贏？',[
        '你做出 T 滿 J，對方的 K♠️Q☘️ 再也追不到你。翻牌你希望他跟的 A☘️J♠️ 卻成了 J 滿 A，你只剩 T❤️ 能反超。',
        '碰到 J♠️J☘️，連 T❤️ 都沒用。兩邊做出四條，J 比 T 大。再試另一手順子 K❤️Q❤️，T❤️ 會讓他做成皇家同花順，照樣贏你的四條 T。'
      ],'牌面配對常讓你追回順子。但同一張牌，對上原本領先的兩對，可能正好讓他改成領先。')
  ],
  rule:'面對下注，先比較只跟和各個加注尺寸能賺多少。到了真的被推，再算這一刻的價格。把加注做大，雖然比較容易跟完，卻不保證整手更賺。',
  transfer:'AJT 轉 J❤️，對手是 A🔷T❤️。除了兩張 A，他還能靠哪兩張河牌贏你？',
  resolution:'還有 J♠️ 和 J☘️。公牌湊出三張 J，你配兩張 T，他卻能配兩張 A。四十四張河牌裡他贏四張，你還能拿走約 90.91%。'
});

const middleSet=spot(60,'LJ','HJ','broad','oop','matched');
const queenBoards=['KhQd8c','AhQd8c'];
const blackQueens='QsQc';
const potCall=(r,b)=>twoOrMore(r)||topPair(r,b);
const setBets=(b,h,add)=>[
  lastBet(middleSet,'HJ',b,h,2.3,(r,b)=>r.category>=1||rankDraws(b,r.hand).next.length>0),
  lastBet(middleSet,'HJ',b,h,7.1,potCall),
  lastBet(middleSet,'HJ',b,h,7.1,(r,b)=>potCall(r,b)||add(r))
];

export const priceOfJackTen=lesson('price-of-jack-ten',middleSet,'JTs','QQ',['下注尺寸','暗三條','雙卡順'],{
  lead:{board:queenBoards[1]},holding:blackQueens,
  title:'AQ8 拿 QQ，想打一整池，要看他拿 JT 跟多少',
  intro:'60bb，前兩家棄牌，你在 LJ 拿 Q♠️Q☘️ 開到 2.3bb，HJ 平跟，後面都棄。底池 7.1bb，翻出 A❤️Q🔷8☘️。你很希望 HJ 拿著一張 A。',
  question:'如果他拿任何 A 都肯跟一個底池，打滿 7.1bb 就一定比打 2.3bb 賺嗎？',
  feedback:'先想想他拿什麼牌只會跟小注。還有一手 JTs，這裡連一對都沒有，卻有八張牌能讓他在轉牌成順。',
  sections:[
    step('A 換成 K，你的整段範圍反而常打很多',[
      '同樣兩張大牌配一張 8，LJ 在 A❤️Q🔷8☘️ 打約 51%，K❤️Q🔷8☘️ 卻約 84%。這一類翻牌平均才約 47%。',
      '先不看手裡的牌，兩邊 LJ 都有二十二組兩對以上，HJ 都有八組多。光是數強牌，很難猜中這兩張翻牌有這麼大的差距。'
    ],'把兩種翻牌各發一百次，誰打第一注？',()=>firstBets(middleSet),
    '現在只看你的 QQ。兩次理論上都輸給最大的暗三條，可是這桌 HJ 拿 AA 和 KK 翻前都會加到 7.5bb。只跟進來，兩次都還沒人能贏你。',' 次','raise'),
    step('他跟進來的 A 比 K 多多少？',[
      '看不同花的 AJ 和 KJ 就知道差在哪裡。AJ 約 44% 平跟，KJ 只有約 18%。再往下，他還會跟一些 A7s、A5s、A4s、A3s。相同踢腳換成 K，這桌就沒跟了。',
      '扣掉你的兩張 Q，桌上又有一張 Q，他能有的頂兩對很少。反而是只有頂對的牌，從 KQ8 的約十組增加到 AQ8 的約二十二組。'
    ],'你拿兩張黑 Q，HJ 有多少能跟大注的成牌？',
    ()=>queenBoards.flatMap((b,i)=>[twoOrMore,topPair].map((keep,j)=>[
      (i?'AQ8 ':'KQ8 ')+(j?'只有頂對':'兩對以上'),count(range(middleSet,'HJ',b,blackQueens),r=>keep(r,b))
    ])),
    '同樣拿著最好的牌，能讓你多賺一注的頂對，兩次相差一倍以上。',' 組'),
    step('把尺寸拉到三倍，跟注還剩多少？',[
      '先做個只打這一注的練習。你打 2.3bb，HJ 拿一對以上或任何聽順都跟。你打 7.1bb，他只拿頂對以上跟。沒人再加注，跟完就發到底，過牌也直接攤牌。',
      'KQ8 一打滿，跟注從約 88% 掉到 14%。AQ8 打滿也會少很多，但留下的還有約 27%。'
    ],'HJ 面對兩種尺寸，各有多少會跟？',
    ()=>queenBoards.flatMap((b,i)=>setBets(b,blackQueens,()=>false).slice(0,2).map((x,j)=>[
      (i?'AQ8 ':'KQ8 ')+(j?'打 7.1':'打 2.3'),x.frequency
    ])),
    'AQ8 的兩種尺寸被跟時，你的權益剛好都約 95%。大注多打的金額，幾乎就能補回少掉的跟注。','%','call'),
    step('JTs 跟一半，兩種尺寸幾乎打平',[
      'HJ 的 JTo 翻前全棄，JTs 約 86% 跟，有 3.42 組。AQ8 上，9 讓他用 8 到 Q 成順，K 讓他用 T 到 A 成順。兩頭各缺一張中間的牌，這叫雙卡順。',
      '如果 JTs 都不跟大注，AQ8 打滿比小注少賺約 0.024bb。若他全跟，反而多賺約 0.024bb。每種花色各跟一半，差距就小到這張圖幾乎看不出來。'
    ],'比兩家過牌多賺幾個大盲？末列讓所有 JTs 也跟一池',
    ()=>queenBoards.flatMap((b,i)=>setBets(b,blackQueens,r=>r.hand==='JTs').map((x,j)=>[
      (i?'AQ8 ':'KQ8 ')+['小注','一池','再跟 JT'][j],x.gain
    ])),
    'KQ8 上 JT 也有八張牌能成順，可是全跟仍補不回少掉的頂對。兩個尺寸還差約半個大盲。','bb'),
    step('你把梅花 Q 換成紅心 Q，留下哪一手 AQ？',[
      'AQ8 上你原本只留 Q❤️，偏偏 A❤️ 在桌上，三組 AQ 都不同花。HJ 拿 AQo 約 41% 跟，折成 1.215 組。',
      '改拿 Q❤️Q♠️，留下 Q☘️。三組 AQ 裡多了 A☘️Q☘️，這手翻前全跟。兩組不同花加一組同花，共 1.81 組。'
    ],'AQ8 只讓 J🔷T🔷 額外跟一池，兩手 QQ 下注比過牌多賺多少？',
    ()=>[blackQueens,'QhQs'].flatMap((h,i)=>setBets(queenBoards[1],h,r=>r.hand==='JTs'&&r.combo.includes('Jd')).map((x,j)=>[
      (i?'紅黑 ':'雙黑 ')+['小注','一池','加方塊 JT'][j],x.gain
    ])),
    '換了花色，只要多一種 JTs 能跟，大注就略高。但兩邊相差都不到 0.02bb，連一手 AQ 怎麼玩都足以動搖排序。','bb'),
    river(['LJ','HJ'],'AhQd8c9d',blackQueens,['JdTd','JsTs','8s8h'],'8d',
      '轉 9🔷，你有十張牌能靠公牌配對追回來嗎？',[
        '對上 J♠️T♠️，有三張 A、三張 9、三張 8 和最後一張 Q。對上 J🔷T🔷，同樣十張都能讓你補成葫蘆或四條。',
        '先翻 8🔷。你的葫蘆贏過黑桃 JT，卻輸給方塊 JT 的 Q 高同花順。換成他拿 8♠️8❤️，這張牌更是他唯一能贏的河牌。',
        '換成轉牌 K❤️、HJ 拿 J❤️T❤️。你拿 Q♠️Q☘️，河牌發 Q❤️ 會補成四條，卻也讓對手做成皇家同花順。這次原本能補成葫蘆或四條的十張裡，只能算九張。'
      ],'跟注表裡 JTs 只占一列。真到轉牌，四種花色已經不能一起數。')
  ],
  rule:'拿暗三條想打大，先查對手有多少頂對會跟，再找那些面對兩種尺寸會改變決定的聽牌。差距小到一種花色就能翻過去時，別把尺寸的先後當成固定打法。',
  transfer:'AQ8 轉 K❤️，HJ 拿 J❤️T❤️ 成順。河牌有哪一張讓你補成四條還是輸？',
  resolution:'Q❤️。你湊齊四張 Q，他卻有皇家同花順。原本十張能讓公牌配對的牌，這次也只剩九張能讓你獨贏。'
});

const tens=spot(100,'LJ','HJ','pairHigh','ip','matched');
const tensBoard='TdTc9h';
const bottomBoats=['9s9c','9d9c'];
const boatLabel=['有黑桃 ','沒黑桃 '];
const checkRaise=r=>r.category>=6||r.hand==='ATs';
const keepBetting=(h,extra=false)=>secondShot(tens,'LJ',tensBoard,h,14,
  r=>checkRaise(r)||(extra&&r.combo.includes('As')&&r.combo.includes('Th')),20,()=>true);

export const missingNine=lesson('missing-nine',tens,'99','T9s',['葫蘆','過牌加注','第二槍'],{
  lead:{board:tensBoard},holding:bottomBoats[1],
  title:'TT9 翻到葫蘆，九成的轉牌都能跟，怎麼會想在翻牌棄？',
  intro:'100bb，前兩家棄牌，LJ 開到 2.3bb，你在 HJ 拿 9🔷9☘️ 平跟，後面都棄。T🔷T☘️9❤️，你有 9 滿 T。底池 7.1bb，LJ 過牌，你打 2.3bb，他加到 14bb。',
  question:'假如他只拿葫蘆以上和同花 AT 加注，每張轉牌再打 20bb，你要補這 11.7bb 嗎？',
  feedback:'這個假設故意把對手限得很緊。先找齊他能加注的四手牌，再把你的 9🔷 換成 9♠️，看看哪一手不見了。',
  sections:[
    step('先確認過牌加注有多少機會發生',[
      '公對是高牌的這一類翻牌，LJ 過牌後，HJ 平均約 44% 下注。T🔷T☘️9❤️ 高到約 56%，K❤️T🔷T☘️ 只約 21%。',
      'KTT 更特別的是，LJ 自己先打了約 99.5%。所以你在 HJ 真能先打出那一注的機會，平均一千次才約一次。'
    ],'從翻牌發出來算，每一百次有幾次能打出第一注？',()=>firstBets(tens),
    'TT9 就有將近十二次是 HJ 先打。報表到這裡能告訴你的是出手機會。以下假設對手既少加注，加完也不會在轉牌停手。',' 次','raise'),
    step('為什麼少一張黑桃，對手就多一手葫蘆？',[
      'HJ 拿 99 翻前約 67% 平跟。你手上兩張 9，桌上一張，LJ 湊不出另一手 99。他要有更大的葫蘆，只能拿 T9。',
      'LJ 的 T9o 全棄，T9s 全開。桌上已經擺著方塊 T、梅花 T 和紅心 9，四種花色就剩 T♠️9♠️。你拿兩張黑 9 的時候，這最後一組也不見了。'
    ],'只讓四條、葫蘆和 ATs 過牌加注，LJ 各剩幾組？',
    ()=>bottomBoats.flatMap((h,i)=>['T9s','TT','ATs'].map(k=>[
      boatLabel[i]+k,count(range(tens,'LJ',tensBoard,h),r=>r.hand===k)
    ])),
    '對上 T♠️9♠️，最後一張 9 就在他手裡，連補四條的機會都沒有。這一組加進來，對你和多一組四條一樣傷。',' 組'),
    step('只補 11.7bb 就能攤牌的話，兩手都會跟',[
      'A♠️T♠️ 和 A❤️T❤️ 這兩手都可能反超。把轉河發完，你對它們各能拿到約 77%。碰到另外兩手，則一點都分不到。',
      '你拿 9♠️9☘️，三組裡有兩組還能贏。換成 9🔷9☘️，變成四組贏得了兩組。把兩份約 77% 分別除以三和四，就是兩次的權益。'
    ],'兩手葫蘆對過牌加注的權益',
    ()=>bottomBoats.map((h,i)=>[boatLabel[i].trim(),equity(tens,'LJ',tensBoard,h,checkRaise)]),
    '跟完底池有 35.1bb，11.7 除以 35.1 正好三分之一。兩手都超過，但對手還有 83.7bb 在後面。'),
    step('轉牌打 20bb，只有 A 和 T 不能跟',[
      '假設你只選跟或棄，跟完轉牌就攤牌。這次跟 20bb，最後底池 75.1bb，要約 26.63%。先看你沒拿黑桃 9 的時候。',
      '轉 2♠️，你有約 42%，當然要跟。轉 A🔷，兩手 AT 都補成更大的葫蘆，你剩約 1%。轉 9♠️，你雖然補到四條，仍然有可能撞上四條 T。'
    ],'轉不同的牌，你對第二槍還有多少權益？',
    ()=>bottomBoats.flatMap((h,i)=>{
      const {cards}=keepBetting(h);
      return ['2s','Ad',i?'9s':'9d'].map(card=>[boatLabel[i]+'轉 '+card[0],cards.find(x=>x.card===card).equity]);
    }),
    '沒拿黑桃時，四組對手各配四十五張轉牌，共一百八十種。扣掉十七種 A 或 T，還能跟一百六十三種，超過九成。'),
    step('這九成跟注，合起來還值不到 11.7bb',[
      '9🔷9☘️ 轉 2♠️，跟 20bb 比棄牌多賺約 11.58bb。請留意，這只比當初要補的 11.7bb 少一點。其他大部分能跟的轉牌也一樣。雖然轉 9♠️ 多賺約 28.93bb，轉 A 或 T 卻一點都拿不回來。',
      '按每組牌真的能發到的轉牌加權，你在轉牌平均能拿回約 10.77bb。回到翻牌，為此補 11.7bb 就少了約 0.93bb。換成 9♠️9☘️，光是轉 2♠️ 就能多賺約 22.10bb，翻牌跟得很輕鬆。'
    ],'面對 14bb 加注，跟比棄多賺多少？末列再讓 LJ 拿 A♠️T❤️ 加注並繼續打',
    ()=>[...bottomBoats.flatMap((h,i)=>{
      const x=keepBetting(h);
      return [[boatLabel[i]+'停手',round(x.once+2.3,3)],[boatLabel[i]+'再打',round(x.twice+2.3,3)]];
    }),['沒黑桃 加 AT',round(keepBetting(bottomBoats[1],true).twice+2.3,3)]],
    'LJ 翻前也會開 ATo。只要六種不同花的 AT 多一種像這樣打到底，9🔷9☘️ 在翻牌就改成該跟。','bb'),
    river(['HJ','LJ'],'TdTc9h2s',bottomBoats[1],['AhTh','AsTs','ThTs','Ts9s'],'2d',
      '轉 2♠️，為什麼連另一張 2 都不能發？',[
        '試著把河牌換成 2🔷。你的牌還是 9 滿 T，A❤️T❤️ 卻能用公牌上的兩張 2，補成 T 滿 2。',
        '對上一手 AT，三張 A、三張 2 和最後一張 T 都讓你輸。其餘三十七張都贏。你對這兩組各有約 84%，合併另外兩組才剛好剩約 42%。'
      ],'追你的 AT 能用轉牌的點數配對。轉牌如果是 9，這條路就被你的四條堵住了。')
  ],
  rule:'算下一街能不能跟，除了數有幾張轉牌夠跟，也要算跟完能賺多少。兩件事一起帶回翻牌，才知道第一筆跟注值多少。',
  transfer:'假設你拿 9🔷9☘️，轉出 9♠️。這一張牌為什麼同時替你拿掉一組強牌，又沒讓你穩贏？',
  resolution:'9♠️ 上桌，LJ 不可能再拿 T♠️9♠️，四條 T 卻還在。另兩組 AT 各有最後一張 T 能反超。你拿兩份四十四分之四十三，除以三，合計約 65.15%。'
});
