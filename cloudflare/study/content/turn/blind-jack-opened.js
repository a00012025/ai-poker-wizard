import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {madeCategory} from '../../runout.js';
import {boardText} from '../../notation.js';
import {duels,step} from '../flop/ring-single-study.js';
import {equity,equityByRiverRank,faces,gain,pct,price,rate,riverShares,round,share,weightedEquity} from './seated-evidence.js';
import {opened,stab,match,openAce,openedCheck} from './blind-jack-lines.js';

const lead=openAce+'-vs-R6',second=openedCheck+'-vs-R6';
const route=[opened,stab,match,openAce],both=[lead,second];
const tag=['Chip EV','30bb','SB','BB','轉牌','J97','權益實現'];
const qNine='Qd9s',airHands=['8h5h','QhTc','3h2h'];
const facing=(label,read)=>both.map((id,i)=>[(i?'小盲':'大盲')+' '+label,read(id)]);
function breakdown(id,category,points){
  const all=riverShares(id,qNine);
  const keep=r=>Math.min(madeCategory(nodes[id].board,r.combo),2)===category;
  const subset=all.filter(keep);
  if(!points)return share(all,keep);
  return pct(weightedEquity(subset,points==='part'?all:subset));
}

const queenSeat=dealLesson(second,qNine,[...route,openedCheck,lead],{
  id:'blind-jack-queen-seat',title:'拿 Q9 面對半池，為什麼在大盲棄牌，換到小盲卻跟注？',
  replayFrom:lead,holding:qNine,
  tags:[...tag,'Q9o','極化','抓詐'],
  intro:'30bb，小盲開到 3.5bb，大盲跟注。翻牌 J❤️9🔷7☘️，小盲過牌，大盲打 2bb，小盲跟注。轉牌 A🔷，底池 12bb。先想像你在大盲拿 Q🔷9♠️，小盲主動打 6bb。',
  question:'換一個位置。你在小盲拿同一手 Q🔷9♠️，過牌後大盲打 6bb。這次會不會比較難跟？',
  feedback:'在小盲，跟注以後河牌還要先行動。直覺上比較難受。可是把兩邊的下注範圍拆開，反而是在小盲的時候，這手 9 比較有機會抓到詐唬。',
  rule:'比較同一手牌面對相同尺寸的防守，除了看對手有多少強牌，還要看他拿哪些牌詐唬。對上沒有聽牌的詐唬，中等牌力的價值可能比想像中高。',
  transfer:'同一張牌面，如果兩邊的詐唬一樣多，面對 8❤️5❤️ 和 3❤️2❤️，大盲或小盲拿 Q🔷9♠️ 比較希望對手是哪一手？',
  resolution:'3❤️2❤️。剩下一張河牌，這一手已經沒有機會反超。8❤️5❤️ 遇到 6 或 T 卻還能成順，一共有八張河牌能贏你。',
  sections:[
    step('先把會影響跟注門檻的條件固定',[
      '第一手你在大盲，面對小盲領打 6bb。第二手換你在小盲拿 Q🔷9♠️，過牌後大盲打 6bb。兩手都是小盲開池、大盲跟注，翻牌也都是大盲打 2bb、小盲跟注。',
      '兩次都要補 6bb，跟完底池都是 24bb。後手也一樣，各剩 18.5bb。要比較的是誰在下注、他會拿哪些牌下注，以及誰在河牌先行動。'
    ],'你拿 Q🔷9♠️，兩個位置分別面對多少籌碼？',()=>[
      ...facing('下注前底池',id=>price(id).final-2*price(id).due),
      ...facing('要跟',id=>price(id).due)
    ],'每列的位置都是拿 Q9，要決定是否跟注的人。','bb'),
    step('位置比較好的那一次，卻幾乎每次棄牌',[
      '坐在大盲，小盲先打，這組 Q9 有 99.8% 棄牌。換你在小盲過牌，大盲打半池，棄牌只剩 0.7%，大部分直接跟注。',
      '第一個猜測可能是大盲連打兩街，沒有小盲突然主動下注那麼強。先數兩對以上，結果卻相反。'
    ],'大盲和小盲拿 Q🔷9♠️，面對 6bb 的棄牌和跟注頻率',()=>[
      ...facing('棄牌',id=>rate(id,qNine,'F')),...facing('跟注',id=>rate(id,qNine,'C'))
    ],'其餘是加注。小盲還有約 5% 會加到 13.9bb。','%',['fold','fold','call','call']),
    step('跟得比較多的那次，反而碰到更多兩對和順子',[
      '你在大盲時，小盲打 6bb 的範圍裡，約兩成有兩對以上，接近一半只有一對。翻前他可以主動開池，翻牌過牌跟注以後，還有 A8、AQ 等牌在這張 A 上打半池。',
      '換你在小盲，大盲的第二槍有將近 36% 是兩對以上，一對卻只剩 26%。從中間少掉的那一批，一部分換成強牌，另一部分換成連一對都沒有的牌。這就是兩邊下注範圍極化程度的差異。'
    ],'你面對的 6bb 裡，對手有哪些成牌？',()=>[
      ...facing('遇到兩對以上',id=>breakdown(id,2)),
      ...facing('遇到一對',id=>breakdown(id,1)),
      ...facing('遇到高牌',id=>breakdown(id,0))
    ],'分別扣掉你手上的 Q🔷9♠️。小盲那列看大盲的下注，大盲那列看小盲的下注。'),
    step('把對手的高牌攤開，差異才明顯',[
      '小盲拿 8❤️5❤️ 或 Q❤️T☘️，兩手都常打 6bb。過給大盲，這兩手卻幾乎每次過牌。大盲可以讓下注停在這一街，保留自己的聽牌權益。',
      '那大盲拿什麼打？看看 3❤️2❤️。轉牌只剩一張河牌，兩張低牌很少有辦法直接贏。這一組卻有 94.3% 拿來打半池。大盲會拿來詐唬的牌，跟小盲很不一樣。'
    ],'改看下注的人，拿這幾手會有多常打 6bb？',()=>[
      ...airHands.slice(0,2).flatMap(h=>[openAce,openedCheck].map((id,i)=>[
        (i?'大盲':'小盲')+' '+boardText(h),rate(id,h,'R6')])),
      ['大盲 '+boardText('3h2h'),rate(openedCheck,'3h2h','R6')]
    ],'這張圖標的是下注者。小盲在轉牌先行動，大盲則已經看到小盲過牌。','%','raise'),
    {...step('一樣是詐唬，Q9 想碰到哪一種？',[
      '對手拿 8❤️5❤️，只要河牌來 6 或 T 就能完成順子。拿 Q❤️T☘️，除了 8 和 K 可以成順，河牌發 T 也能靠一對 T 贏你。',
      '換成 3❤️2❤️，河牌再來 3 或 2 還是輸給你的 9。只要能看到攤牌，這次 44 張河牌全部都是你的。'
    ],'你的 Q🔷9♠️ 對上這三組高牌，權益有多少？',()=>
      duels(nodes[second].board,qNine,...airHands),
      '試著把河牌換成 T♠️，接著換成 3♠️。這張圖只比較兩家的牌力。'),
      riverStudy:{board:nodes[second].board,seats:['SB','BB'],hands:[[qNine],airHands],initial:'Ts'}},
    step('對手多了 6% 的高牌，卻多給你 9% 的權益',[
      '你在大盲，對手只有高牌時，Q9 平均可以分到約 79% 底池。乘上這類牌在他下注範圍裡的比例，折算回整個下注範圍，光是對手拿高牌的情況，就讓 Q9 分到約 25% 的底池。',
      '換你在小盲，大盲打第二槍的高牌比較多，你對這些高牌的權益又提高到約 90%。兩個效果加在一起，折算回整個下注範圍，光是對手拿高牌的情況就能分到約 34% 的底池。'
    ],'前兩列只看高牌，後兩列把高牌出現的比例也算進去',()=>[
      ...facing('對高牌',id=>breakdown(id,0,'only')),
      ...facing('加權後',id=>breakdown(id,0,'part'))
    ],'後兩列是這些高牌對整體權益的貢獻。'),
    step('回頭看一開始擔心的兩對以上',[
      '你拿 Q9，對手拿一對 A，通常只有 Q 或 9 有機會反超。對手把一部分頂對換成兩對和順子，你當然更難贏，但原本能贏的就不多了。',
      '把所有牌都放回去算，對上大盲這個更極化的下注範圍，Q9 還是多了 7% 左右的權益。'
    ],'兩個位置分別對上整個下注範圍',()=>facing('Q9 權益',id=>pct(equity(id,qNine))),
    '兩邊都超過直接攤牌所需的 25%。還有 18.5bb 可以在河牌下注，所以算到這裡還不能直接決定跟注。'),
    step('要不要跟，最後回到河牌打完的結果',[
      '你在大盲，跟注比棄牌少賺 0.339bb。換成小盲，跟注多賺 0.161bb。兩邊都不適合只用現在的權益乘底池，因為河牌還有機會被打掉，或在落後時再跟一次。',
      '把這個例子搬回實戰，如果大盲拿 32 這類牌經常過牌放棄，拿到順子和兩對卻照樣打，原本讓 Q9 可以跟注的那批牌就變少了。下次先問他拿哪些高牌連打兩街，再考慮這手 9 能不能跟。'
    ],'把河牌策略算進來，跟注比棄牌多多少 EV？',()=>
      facing('跟注',id=>gain(id,qNine,'C','F',3)),
      '同樣 6bb，面對的是兩個不同位置的下注範圍。這裡也同時換了河牌行動順序。','bb')
  ]
});

const eight='8h5h',bothDraws='8d5d';
const calls=[qNine,eight,bothDraws],aces=['AsQs','Ah7h','Ac8c'];
const whenCalled=h=>{
  const {due,final}=price(lead);
  return equity(lead,h)*final-due;
};
const withRiver=(h,initial)=>({board:nodes[lead].board,seats:['BB','SB'],hands:[[h],aces],initial});
const twoGaps=dealLesson(lead,eight,[...route],{
  id:'blind-jack-two-gaps',title:'半池要 25% 才能跟。85 只有 21% 卻能跟，Q9 有 34% 反而棄牌？',
  tags:[...tag,'85s','Q9o','隱含賠率','雙卡順'],
  holding:'8h5h',
  intro:'小盲開到 3.5bb，你在大盲拿 8❤️5❤️ 跟注。兩家原本都是 30bb。翻牌 J❤️9🔷7☘️，小盲過牌，你打 2bb，他跟注。轉牌 A🔷，底池 12bb。這次小盲直接打 6bb。',
  question:'如果你認為面對半池，權益只有兩成的牌應該棄掉，那手上換成一對 9 呢？',
  feedback:'只拿兩手牌的權益跟 25% 比，答案剛好都跟原解相反。問題出在還有 18.5bb 留到河牌。看看 85 的勝率集中在哪幾張河牌，再想 Q9 的錢要怎麼贏到手。',
  rule:'面對還有後手的下注，除了算平均權益，再問自己兩件事。哪些河牌能讓我向更弱的牌拿價值？哪些河牌我明明還有機會贏，遇到大注卻很難跟到底？',
  transfer:'對手拿 A☘️8☘️。你拿 8❤️5❤️，河牌發 6♠️ 或 T♠️ 都有順子，哪一張比較好？',
  resolution:'6♠️。你有 9 高順，對手只有一對 A。換成 T♠️，兩家都能用手上的 8 和公牌組成 J 高順，要平分底池。',
  sections:[
    step('把 8 高和一對 9 放在一起',[
      '你拿 8❤️5❤️，順子可以靠兩種點數完成。6 能接成 5 到 9，T 能接成 7 到 J。現在是 8 高，面對小盲這一注，權益只有 20.71%。',
      '換成 Q🔷9♠️，至少已經有一對，對手拿沒成對的聽牌下注你都還領先。再挑一手 8🔷5🔷，轉牌多了同花聽牌，權益也來到 35% 左右。後面這兩手乍看很接近。'
    ],'大盲面對小盲打 6bb，三手各有多少權益？',()=>
      faces(calls,h=>pct(equity(lead,h))),
      '對手的範圍固定用他在這裡會打 6bb 的牌，每次都先扣掉大盲底牌。'),
    step('先假設跟完就攤牌',[
      '跟 6bb，最後底池 24bb。你分到四分之一就打平。用 8❤️5❤️ 的 20.71% 去乘 24bb，再扣掉 6bb，平均會虧約 1bb。',
      '反過來看，Q9 和方塊 85 都超過門檻。如果沒有人能再下注，兩手都值得跟，而且賺到的 EV 相差不到四分之一個大盲。'
    ],'河牌都過牌時，跟注比棄牌多多少 EV？',()=>faces(calls,h=>round(whenCalled(h),3)),
    '刻意把河牌下注拿掉，保留小盲現在的範圍。這個假設用來跟下一張圖比較。','bb'),
    step('把河牌下注加回去，原本該棄的那手卻能賺錢',[
      '紅心 85 改成賺 1.84bb，方塊 85 能賺到 5.93bb。Q9 卻從原本賺兩個多大盲，變成要虧約 0.34bb。大盲拿這兩組 85 每次都跟，Q9 幾乎每次棄牌。',
      '如果差別只在是不是有位置，三手都坐在大盲，解釋不通。接下來先看你和小盲各拿兩張固定的牌，哪些河牌會讓你想把剩下的籌碼也打進去？'
    ],'同一個跟注，雙方可以在河牌繼續下注時的 EV',()=>
      faces(calls,h=>gain(lead,h,'C','F',3)),
      '這次才是原解裡跟注與棄牌的差額，已包含雙方的河牌策略。','bb','call'),
    {...step('同樣補到順子，有時只拿回一半',[
      '先固定紅心 85。對手是 A♠️Q♠️，四張 6、四張 T 都贏。換成 A❤️7❤️ 兩對，八張也一樣能贏。',
      '換成 A☘️8☘️。河牌發 6，你能用手裡的 5 和 8 湊成順子。發 T，小盲也有一張 8，現在要跟他平分。原本能獨贏的八張裡，有四張只剩一半價值。'
    ],'8❤️5❤️ 面對小盲三種 Ax 的權益',()=>duels(nodes[lead].board,eight,...aces),
    '先選 A☘️8☘️，切換 T☘️ 和 6☘️，注意兩家最後用到哪五張牌。'),
      riverStudy:withRiver(eight,'Tc')},
    {...step('改拿方塊，連哪一張 7 都有差',[
      '你拿 8🔷5🔷，對手是 A♠️Q♠️。九張方塊和八張順子牌裡，6🔷 和 T🔷 算了兩次。扣掉重複的兩張，一共十五張能贏。',
      '對手換成 A❤️7❤️，河牌發 7🔷，你成花了，對方卻補成葫蘆。少贏這一張，權益就從 34.09% 變成 31.82%。'
    ],'8🔷5🔷 面對同樣三手牌的權益',()=>duels(nodes[lead].board,bothDraws,...aces),
    '選 7🔷，逐一替換小盲的兩張牌。對上 A☘️8☘️ 時，方塊 T 能讓你獨贏，另三張 T 還是平分。'),
      riverStudy:withRiver(bothDraws,'7d')},
    step('把每一張河牌放回小盲整個範圍',[
      '先看紅心 85。發 6 時，你對小盲打過 6bb 的牌平均有約 94% 權益。發 T 還有約 85%。換成一張 2 就只剩 4% 多。這手牌的權益很集中，補到順子能向一對 A、兩對這些牌拿價值，沒補到也很少需要勉強跟注。',
      'Q9 遇到 9 或 Q 也可能拿價值，但剩下的 9 只有兩張，Q 也只有三張。假如河牌發 2，你對小盲轉牌下注的範圍還有約 36% 權益。對手如果推剩下的 18.5bb，得重新看他拿什麼推。原本能在攤牌贏的部分，有些就得放棄了。'
    ],'指定河牌的點數，這手牌對轉牌下注範圍還有多少權益？',()=>[
      ...equityByRiverRank(lead,eight,['6','T','5','2']),
      ...equityByRiverRank(lead,qNine,['9','Q','2','T'])
    ],'對手每一組牌只計入還發得出的花色，平手算一半。這裡還沒有用河牌行動再篩選範圍。'),
    step('河牌還有後手，對哪一手幫助最大？',[
      '把最早假設不再下注的結果和原解相減。拿紅心 85 時，多一條街可以打，跟注的價值提高約 2.87bb。拿 Q9 則少了約 2.53bb。',
      '實戰拿到雙頭順或雙卡順，先問對手打這個尺寸以後還剩多少，再看自己補中能向哪些較弱的牌收費。遇到會拿一對跟你到底的人，這個問題特別重要。如果對手這一注半池已經是全下，25% 就能直接用來判斷能不能跟。'
    ],'能在河牌繼續下注，對跟注 EV 的影響',()=>
      faces(calls,h=>round(gain(lead,h,'C','F',6)-whenCalled(h),3)),
      '每列是原解跟注 EV 減去直接攤牌的估算。差額也包含後續棄牌和詐唬，無法全算成補中後多拿到的價值。','bb')
  ]
});

export const openedAces=[queenSeat,twoGaps];
