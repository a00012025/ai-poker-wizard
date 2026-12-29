import nodes from '../../data.js';
import {madeCategory} from '../../runout.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {dealLesson} from '../../lesson-study.js';
import {step,duels} from '../flop/ring-single-study.js';
import {replyMass,shoveResult} from './turn-responses.js';
import {equity,faces,gain,pct,price,range,rate,riverShares,round,share,weightedEquity} from './seated-evidence.js';
import {tag,flop,bet,call,ace,checked,six,nine} from './blind-jack-lines.js';

const jam=nine+'-vs-RAI',king='KsJs',jacks=[king,'JsTs','JdTd'];
const route=[flop,bet,call,ace,checked];
const examples=['Ac6c','Ah7d','QdTd','Th9s'];
const groupNames=['一對 A','A7、A9','有 T 的牌','其他牌'];
function group(row){
  const pair=handClass(row.combo).slice(0,2);
  if(pair==='A7'||pair==='A9')return 1;
  if(pair.startsWith('A'))return 0;
  return pair.includes('T')?2:3;
}
function split(points){
  const all=riverShares(jam,king);
  return groupNames.map((name,i)=>{
    const keep=row=>group(row)===i;
    return [name,points?pct(weightedEquity(all.filter(keep),all)):share(all,keep)];
  });
}

// Vary only the caller's assessment of the SB shove. Do not rerun either
// player's earlier actions when removing individual bluffs.
function fewerBluffs(){
  const all=riverShares(jam,king),{due,final}=price(jam);
  return [
    ['原本的範圍',()=>true],['少 Q🔷T🔷',r=>r.combo!=='QdTd'],
    ['少所有 T9',r=>!handClass(r.combo).startsWith('T9')],
    ['少所有 QT',r=>!handClass(r.combo).startsWith('QT')]
  ].map(([label,accept])=>[label,round(weightedEquity(all.filter(accept))*final-due,3)]);
}

const kingCall=dealLesson(jam,king,[...route,nine],{
  id:'blind-jack-king-call',title:'轉牌的 A 讓 KJ 只剩第二對。小盲過牌全下，還要跟嗎？',
  tags:[...tag,'KJs','JTs','抓詐','底池賠率'],
  focusByNode:Object.fromEntries([flop,call,ace,nine].map(id=>[id,'QTs'])),
  holding:'KsJs',
  intro:'30bb 盲注戰。小盲 limp，你拿 K♠️J♠️ 在大盲加到 3.5bb，小盲跟注。翻牌 J❤️9🔷7☘️，對手過牌跟了你 2bb。轉牌 A🔷，底池 12bb。小盲再過牌，你打 9bb，他把剩下的 24.5bb 全推了。',
  question:'如果他十次裡面有七次拿到 A，你會跟嗎？',
  feedback:'先把已經打進去的 9bb 留在底池。這手最容易估錯的地方有兩個。還要補多少？小盲沒拿到 A 的時候，KJ 有幾次能贏到最後？',
  rule:'面對過牌全下，先算還要補多少。拿一對抓詐，要分開看對手推哪些聽牌，還有自己碰到價值牌時能靠哪些河牌反超。',
  transfer:'小盲認為一對加聽牌已經夠好跟注，所以把所有 T9 都拿去跟 9bb。對手其他牌的打法不變，還能用 K♠️J♠️ 跟注全下嗎？',
  resolution:'應該棄牌。拿掉 T9 後，這手 KJ 對上全下的權益從 27.37% 降到約 24.79%，低於 25.41% 的門檻。',
  sections:[
    step('先分清楚兩個決定',[
      '回到轉牌剛發下來的時候。你有一對 J，小盲過牌，你可以讓 98、T9 或 QT 免費看河牌，也可以現在下注。這一組 KJ 有 94.3% 會打 9bb。',
      '小盲過牌後再加注全下，現在只看他會推的牌。KJ 雖然只剩第二對，面對全下仍有 99.1% 跟注。'
    ],'大盲拿 K♠️J♠️，兩次輪到自己會怎麼打？',()=>[
      ['過到你，打 9bb',rate(checked,king,'R9')],['被全下，跟注',rate(jam,king,'C')]
    ],'第二列只算你已經打了 9bb，對手再全下的情況。','%',['raise','call']),
    step('跟注要再放進去的是 15.5bb',[
      '轉牌原本有 12bb，加上你的 9bb 和他的 24.5bb，現在是 45.5bb。你再跟 15.5bb，兩個人就打光了。最後底池 61bb，你只要能分到 15.5 ÷ 61，大約 25.4%，跟注就划算。',
      'K♠️J♠️ 對上小盲實際全下的範圍有 27.37%。這中間只差了約 2%，哪幾手牌最可能讓跟注變成棄牌？'
    ],'離跟注門檻有多遠？',()=>{
      const {due,final}=price(jam);
      return [['跟注門檻',pct(due/final)],['K♠️J♠️ 的權益',pct(equity(jam,king))]];
    },'雙方打光後，勝率只取決於最後一張河牌。'),
    step('小盲的全下範圍裡，七成有 A，四成多只有一對 A',[
      '小盲有 A7 和 A9 這些兩對，還有 A2、A3、A4、A6 這些一對。為什麼這個差別重要？因為你拿 KJ，河牌再發 K，只能反超對手的一對 A。',
      '再看另外三成。把有 T 的牌單獨挑出來，光是這一組就占了全下範圍的兩成左右。QT 和 T9 都在裡面，跟注要賺的錢有很大一部分來自這裡。'
    ],'扣掉 K♠️J♠️ 以後，小盲全下的組合',()=>split(false),
    '每一組都按翻前到轉牌實際走這條路的頻率加權。最後一列包含 85 和 86 等聽牌。','%','jam'),
    {...step('碰到對手的詐唬，也要算他有幾張牌能反超',[
      '對 A☘️6☘️，三張 K 和兩張 J 都能贏。碰到 A❤️7🔷 只剩兩張 J。換成 Q🔷T🔷，你現在領先，卻有 17 張河牌會輸。方塊讓對手成花，K 或 8 讓他成順，Q 也能讓他贏。',
      '對手拿 T❤️9♠️ 全下，河牌同樣發 K 或 Q，這次還是你的底池。能反超的是三張 T、兩張 9 和四張 8。你比較希望他拿這一手。'
    ],'同一手 K♠️J♠️，面對四組底牌各有多少權益？',()=>
      duels(nodes[jam].board,king,...examples),
      '各看剩下 44 張河牌。對手有順子和同花聽牌時，能同時完成兩種牌型的河牌只算一次。'),
      riverStudy:{board:nodes[jam].board,seats:['BB','SB'],hands:[[king],examples],initial:'Kc'}},
    step('把每一組能贏回來的部分加在一起',[
      '拿所有一對 A 來看。碰到它們的機率約 44%，拿 KJ 還有約 11% 能反超。兩個比例相乘，折算成 KJ 對整個全下範圍的權益，約有 5% 來自這批牌。',
      '有 T 的組合只占對手全下範圍的兩成，但 KJ 對整個範圍的 27.37% 權益裡，光這批牌就貢獻了將近 15%。少掉其中幾手，可能就不夠跟了。'
    ],'KJ 的 27.37% 權益分別從哪裡來？',()=>split(true),
    '分母固定用對手全部的全下組合。每列四捨五入後相加會有些微差異。',' 個百分點'),
    step('實戰要觀察的是他會不會拿一對加聽牌推',[
      '假設他很常把純聽牌拿來推，卻覺得 T9 有一對，可以跟注看河牌。把全下範圍裡的 T9 全部拿掉，KJ 跟注就從賺 1.20bb 變成虧 0.38bb。',
      '再試另一種讀牌。只少 Q🔷T🔷 還跟得下去，所有 QT 都少了就該棄牌。與其籠統地說「他很敢打聽牌」，更值得記下他拿哪一類聽牌會這樣打。'
    ],'只改小盲的全下範圍，跟注比棄牌多多少 EV？',fewerBluffs,
    '每列從原解各自拿掉一組，其他牌的相對比例維持不變。這是估算對手偏離策略會有多大影響。','bb'),
    step('如果只看踢腳，反而會先棄掉比較適合跟的牌',[
      '把 K♠️ 換成 T♠️。你少了一些對手能拿來詐唬的 T，踢腳也變小了。好處是，對上他的 A2 或 A6，多了四張 8 可以讓你成順。就連對 A7 兩對，這四張也有用。',
      '再換成 J🔷T🔷。除了順子，你又多了同花聽牌。你的權益從 KJ 的 27% 提高到 46% 左右。'
    ],'同樣只有一對 J，對上小盲全下的權益',()=>
      faces(jacks,h=>pct(equity(jam,h))),'每次更換自己的底牌，都會重新扣掉對手不能拿到的組合。'),
    step('哪一手最需要讀準對手？',[
      '三手在原解裡都跟，跟錯或棄錯的代價卻差很多。K♠️J♠️ 需要對手拿足夠多較弱的牌推，J🔷T🔷 即使撞上 A 還有不少機會反超。',
      '下次拿一對被全下，先算還要補多少，再找出對手哪些牌推得比你預期少，最後才決定要不要把跟注範圍縮小。先從最靠近門檻、落後時又最難反超的牌開始調整。'
    ],'三手各自跟注比棄牌多多少 EV？',()=>faces(jacks,h=>gain(jam,h,'C','F',3)),
    '兩組 JT 很少走到這裡。這裡比較的是已經面對全下時的選擇，無法用來推算整體會看到幾次 JT。','bb','call')
  ]
});

const raise=six+'-vs-R13p9',back=raise+'-vs-RAI';
const straights=['Tc8h','Td8h','Tc8d'],draws=['Ac2c','As7h','Td6d','8d6d','8d5d'];
const diamonds=c=>c[1]==='d'&&c[3]==='d';
const eachStraight=(label,read)=>straights.map(h=>[boardText(h)+' '+label,read(h)]);

const diamondEight=dealLesson(raise,'Tc8d',[...route,six,back],{
  id:'blind-jack-diamond-eight',title:'拿到最大順，小盲又加注了。手裡那張 8🔷 會讓你想慢打嗎？',
  tags:[...tag,'T8o','最大順','同花聽牌','慢打'],
  focusByNode:{[back]:'A2s'},
  holding:'Tc8d',
  intro:'30bb 盲注戰，小盲 limp，你在大盲隔離加注到 3.5bb，他跟注。翻牌 J❤️9🔷7☘️，你拿 T☘️8🔷 打 2bb，小盲過牌跟注。轉牌 A🔷，底池 12bb，對手過牌，你打 6bb，他加到 13.9bb。',
  question:'小盲加完只剩 10.6bb。牌面多了同花聽牌，現在推，會有多少比你弱的牌願意跟到底？',
  feedback:'對手一對 A 都可能跟注全下。這會讓人很想推。偏偏這組最大順每次都只跟 7.9bb。先弄清楚手上那張方塊擋掉了誰，再比立即全下和留到河牌的差別。',
  rule:'拿最大順考慮慢打時，把對手願意跟注全下的牌分成兩類。哪些幾乎不可能贏你，哪些現在願意跟，河牌沒中就可能棄牌？',
  transfer:'把 8🔷 換成 8❤️，小盲拿 A☘️2☘️ 跟注全下的意願會變嗎？',
  resolution:'他看不到你的牌。面對同一條行動線，這組 A2 的跟注策略一樣。改變的是他現在還能拿到 8🔷6🔷 和 8🔷5🔷，兩手都很願意跟注。',
  sections:[
    step('先看這個加注代表哪些牌',[
      '如果只想到 A7 這種兩對，會低估小盲同時有多少一對和聽牌。面對半池，A☘️2☘️ 有八成多會加到 13.9bb，跟拿 8🔷5🔷 的頻率非常接近。',
      '拿 T☘️8🔷 當然不可能遇到 8🔷5🔷。但把自己的 8 換成別的花色，這手牌就會出現。先把三種花色分開來看。'
    ],'小盲面對 6bb，會有多常加到 13.9bb？',()=>
      faces(draws,h=>rate(six,h,'R13.9')),
      '先看小盲每一組牌自己的打法。下一步才扣掉大盲手裡拿著的兩張牌。','%','raise'),
    step('牌力一樣，面對加注的權益卻差了 1.5%',[
      'T☘️8❤️ 對加注範圍有 93.74% 權益。只換一張牌的花色，拿 T☘️8🔷 就有 95.25%。自己手裡只有一張方塊，河牌就算再發一張，還是沒辦法湊成同花。',
      '差別要到小盲那邊找。河牌出方塊，對手哪些牌能從落後變成領先？'
    ],'大盲三組最大順，面對同一個加注的權益',()=>
      faces(straights,h=>pct(equity(raise,h))),'三手都可以選擇跟注或直接全下。'),
    step('T🔷 和 8🔷 各擋到哪些聽牌？',[
      '拿著 T🔷，小盲就少了 T🔷6🔷、Q🔷T🔷。拿著 8🔷，另一批 8🔷6🔷、8🔷5🔷 也不能再算進來。兩張底牌都沒有方塊時，小盲的加注裡大約每六手就有一手同花聽牌。',
      '換成 8🔷，這部分只剩不到 8%。你等到河牌才打光的風險變小了，現在就能向聽牌收費的機會也少了。'
    ],'小盲加到 13.9bb 的範圍，有多少是兩張方塊？',()=>
      faces(straights,h=>share(range(raise,h),r=>diamonds(r.combo))),
      '分母是各自扣掉大盲底牌後，小盲加到 13.9bb 的全部組合。'),
    step('被你擋住的，恰好都是現在就願意跟的牌',[
      '假設大盲推到 24.5bb，小盲要再補 10.6bb，跟完有 61bb。前面提到的那幾組方塊聽牌，面對全下每次都跟。你會希望他們現在就放進最後的 10.6bb。',
      '再看 A2、A3、A4 和 A6。換三次花色，願意跟注的這四種 Ax 加起來都是約 3.73 組。你拿走 8🔷，主要少掉的是同花聽牌，沒有多出一批 Ax 可以補回來。'
    ],'小盲有多少組方塊聽牌和較弱的 Ax 願意跟注全下？',()=>[
      ...eachStraight('方塊',h=>round(replyMass(back,h,'C',diamonds),3)),
      ...eachStraight('弱 A',h=>round(replyMass(back,h,'C',c=>/^A[2346]/.test(handClass(c))),3))
    ],'固定小盲面對全下的回應，分別帶入三組 T8。即使某一組 T8 沒有全下，也可以估算這個選項。',' 組','call'),
    step('拿 8🔷 推，被跟注時勝率更高，卻比較難被跟',[
      '先拿 T☘️8❤️。大約 88% 會被跟注，對上這些跟注有 93% 多的權益。換成 T☘️8🔷，被跟注時更安全，跟注率卻少了約 3%。',
      '所以光看到對手跟得比較少，還不能決定要慢打。被跟注時贏得更多，也有可能抵掉這個差距。還要把平跟、留到河牌再打的 EV 一起拿出來。'
    ],'前三列是小盲跟注率，後三列是大盲被跟注時的權益',()=>[
      ...eachStraight('被跟',h=>pct(shoveResult(back,h).call.share)),
      ...eachStraight('權益',h=>pct(shoveResult(back,h).call.equity))
    ],'小盲是跟注的人。後三列只看小盲願意跟注全下的牌。','%',['call','call','call','jam','jam','jam']),
    step('只跟注，河牌要再打光其實很容易',[
      '你現在跟 7.9bb，河牌底池有 39.8bb，後手只剩 10.6bb。小盲只要再跟約四分之一池，你還是能拿到全部籌碼。遇上會自己再詐唬的牌，還可以多給他一次機會。',
      '先看全下。三組牌被跟注時的權益有差，全下的 EV 卻都在 38bb 左右。再看平跟，帶方塊的兩組都接近 39bb。'
    ],'留到河牌和現在全下，從這一步開始各能賺多少？',()=>[
      ...eachStraight('平跟',h=>gain(raise,h,'C','F',3)),
      ...eachStraight('全下',h=>gain(raise,h,'RAI','F',3))
    ],'平跟的 EV 已經包含河牌雙方後續的行動。這裡沒有假設河牌一定有人全下。','bb',
    ['call','call','call','jam','jam','jam']),
    step('把三種花色都拿去推，哪次損失最多？',[
      '沒方塊的這組，推和平跟只差 0.034bb。原解平跟 93.2%，卻是推的 EV 略高。這麼小的差距可能受求解收斂誤差影響，不需要硬背混合比例。',
      '比較清楚的是拿著 8🔷 這一次。你擋到願意跟注的聽牌，等到河牌也比較安全，平跟比推多約 0.56bb。下次拿最大順遇到加注，先檢查手上那張花色擋到的是不是這一批牌。'
    ],'全下比平跟多多少 EV？',()=>faces(straights,h=>gain(raise,h,'RAI','C',3)),
    '只換大盲的花色。底池、有效籌碼與加注尺寸都相同，負值代表平跟較好。','bb')
  ]
});

const bluffCatcher='Ac2c',responseExamples=['JsJd','Td8h','KdJd','TsTc','Jc2d'];
function kind({combo}){
  const made=madeCategory(nodes[back].board,combo);
  if(made>=3)return 0;
  if(made===1&&combo.includes('J'))return 1;
  if(handClass(combo)==='TT')return 2;
  return 3;
}
function vsDeuce(points){
  const all=riverShares(back,bluffCatcher);
  return ['三條和順子','一對 J','TT','其餘組合'].map((label,i)=>{
    const keep=r=>kind(r)===i;
    return [label,points?pct(weightedEquity(all.filter(keep),all)):share(all,keep)];
  });
}
function deuceCalls(ev){
  const all=riverShares(back,bluffCatcher),{final,due}=price(back);
  return ['原本的範圍','拿掉一對 J','再拿掉 TT'].map((label,i)=>{
    const rows=all.filter(r=>kind(r)===0||kind(r)>i);
    const eq=weightedEquity(rows);
    return [label,ev?round(eq*final-due,3):pct(eq)];
  });
}
const aceDeuce=dealLesson(back,bluffCatcher,[...route,six,raise],{
  id:'blind-jack-ace-deuce',title:'A2 對上最大順已經不可能贏，為什麼還要加注再跟注全下？',
  tags:[...tag,'A2s','過牌加注','抓詐'],
  focusByNode:{[bet]:'T8o',[checked]:'T8o',[raise]:'T8o'},
  holding:'Ac2c',
  intro:'30bb 小盲拿 A☘️2☘️，limp 後跟注大盲加到 3.5bb。翻牌 J❤️9🔷7☘️，你過牌跟了 2bb。轉牌 A🔷，你過牌，大盲打 6bb，你加到 13.9bb。他直接推到 24.5bb。',
  question:'你只剩 10.6bb。翻開他的牌，看到 T8 或 JJ，河牌發什麼你都贏不了。大盲還會拿什麼推？',
  feedback:'先算只要贏幾次就夠了。再看看跟注全下賺到的 EV，有多少來自大盲拿第二對推。',
  rule:'拿弱頂對面對全下時，先看對手會不會把較弱的成牌拿來推。只算沒有攤牌價值的詐唬，很容易低估自己能贏的組合。',
  transfer:'假設對手碰到你的加注，拿一對 J 就不推了，TT 仍照原來的頻率推。A2 要一起棄牌嗎？',
  resolution:'還是可以跟。剩下的全下範圍讓 A2 分到約 20.67% 底池，高於 17.38% 的門檻。如果連 TT 都不推，才會降到 13.41%。',
  sections:[
    step('你加注的時候，還留了多少籌碼？',[
      '轉牌開始時兩個人各剩 24.5bb。你加到 13.9bb，大盲推到 24.5bb。跟注只需要再補 10.6bb，最後底池有 61bb。每六次能贏一次多一點就夠了。',
      '但 A☘️2☘️ 對這個全下範圍有 44.14% 權益，超過門檻一倍以上。光靠底池賠率，解釋不了怎麼會這麼高。'
    ],'小盲拿 A☘️2☘️ 跟注全下需要多少權益？',()=>{
      const {due,final}=price(back);
      return [['跟注門檻',pct(due/final)],['實際權益',pct(equity(back,bluffCatcher))]];
    },'只計算已經加到 13.9bb 以後的跟注。前面要不要加注，是另一個決定。'),
    {...step('先把大盲的五手牌翻開',[
      'JJ 是三條，T8 是順子。你拿 A2，河牌再發 A，對手拿 JJ 就補成葫蘆。對手拿 T8，你的三條還是輸給順子。兩手都沒有一張河牌能讓你贏。',
      '換成 K🔷J🔷，你現在領先，但對手還有同花聽牌。換成 TT，對手主要靠兩張 T 或四張 8 反超。最有趣的是 J☘️2🔷，河牌就算發 2，兩家一起湊成兩對，還是你的 A 比較大。'
    ],'面對這五手，你的 A☘️2☘️ 分別有多少權益？',()=>
      duels(nodes[back].board,bluffCatcher,...responseExamples),
      '先試 2♠️，再試 8♠️。一次只換大盲的兩張牌，看看哪幾手會反超。'),
      riverStudy:{board:nodes[back].board,seats:['SB','BB'],hands:[[bluffCatcher],responseExamples],initial:'2s'}},
    step('現在退回大盲面對 13.9bb 的時候',[
      '拿 JJ 的大盲幾乎每次都推。拿 T🔷8❤️，反而整組留在平跟。明明已經是最大順，能等到河牌再拿價值，現在沒有非得打光的理由。',
      'K🔷J🔷 有一對加同花聽牌，推了被跟還有不少勝率。TT 和 J☘️2🔷 遇到 A2 就辛苦得多。但別忘了，小盲的加注還有 76、Q8 等牌。面對全下，當中有些會棄牌，大盲就不必再讓這些牌看河牌。'
    ],'小盲加到 13.9bb，大盲拿這五手牌多常全下？',()=>
      faces(responseExamples,h=>rate(raise,h,'RAI')),
      '這是各自手牌內的全下比例。要算大盲全下後多常有某一手，還要看他翻前到這裡有幾組。','%','jam'),
    step('被全下後，最常碰到的兩大類牌剛好相反',[
      '把小盲的 A☘️ 和 2☘️ 扣掉，再看大盲一路打到這裡的組合。三條和順子大約占 34%，一對 J 大約占 36%。你對前一組沒有勝率，對後一組卻大幅領先。',
      '再看 TT，即使 T♠️T☘️ 有七成多會推，最後也只占這個全下範圍的 6.4%。拿一組牌的下注頻率去估整個範圍，很容易把它算得太多。'
    ],'大盲全下的範圍裡，這四組各占多少？',()=>vsDeuce(false),
    '一對 J 包含帶同花聽牌的 Jx。兩對、Ax 和其餘聽牌歸到最後一列。','%','jam'),
    step('A2 的權益，有七成來自贏過一對 J',[
      '面對大盲只拿一對 J 時，你平均有約 86% 的權益。乘上它出現的比例，對整體權益的貢獻就有約 31%。其餘的牌全部加起來，也只有約 13%。',
      '這可以拿來檢查實戰讀牌。你覺得對手推得很緊，具體是哪些牌不推？如果他會拿帶方塊的 Jx 推，沒同花聽牌就跟注，跟他所有一對 J 都不推，影響會差很多。'
    ],'把 A2 的 44.14% 權益拆開來看',()=>vsDeuce(true),
    '各列都除以大盲全下的總組合數。這樣才能把不同牌型的貢獻加在一起。',' 個百分點'),
    step('即使拿掉所有一對 J，跟注仍然有利',[
      '原本對整個全下範圍有約 44% 權益，其中約 31% 來自對手拿一對 J 的情況。44% 減掉 31% 只剩 13%，為什麼圖上還有 20.67%？',
      '因為拿掉這些 Jx 以後，大盲全下的次數也變少了。剩下的權益要除以留下來的約 64% 組合。再假設他連 TT 也不推，權益才會掉到跟注門檻以下。'
    ],'假設其他牌的打法不變，小盲還有多少權益？',()=>deuceCalls(false),
    '第二列拿掉全部一對 J，第三列同時拿掉一對 J 和 TT。每列都用剩下的全下組合重算。'),
    step('實戰先看對手怎麼打一對',[
      '如果你碰過一個人願意拿 TT 打 6bb，遇到加注卻很習慣平跟，下一次還要再看他拿 Jx 怎麼打。這兩類牌同時從全下範圍消失，A2 跟注要損失約 2.42bb。',
      '這個結論只處理你已經加到 13.9bb、現在面對全下的那一刻。如果事先知道對手的打法不同，也要回頭問 A2 加注能向哪些較弱的牌拿價值。不能直接沿用前一個決定的頻率。'
    ],'三種假設下，跟注比棄牌多多少 EV？',()=>deuceCalls(true),
    '以跟注後的 61bb 乘上各自權益，扣掉這次要補的 10.6bb。後兩列是改變對手範圍的估算。','bb')
  ]
});

export const aceReturns=[kingCall,diamondEight,aceDeuce];
