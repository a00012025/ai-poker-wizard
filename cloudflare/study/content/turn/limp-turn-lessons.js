import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {answers} from './turn-responses.js';

const dry='limp-Ad6s2h',quiet=dry+'-X-X-9c',lead=dry+'-vs-R1-C-9c';
const iso='iso-Ad6s2h',defend=iso+'-X-vs-R2',barrel=defend+'-C-9c-X';
const low='limp-7d6c5c',raised='iso-7d6c5c';
const small=low+'-X-vs-R2-C-9c',large=raised+'-vs-R6-C-9c';
const overbet=lead+'-vs-R7p5',half=barrel+'-vs-R6',shove=large+'-vs-RAI';
const pairs=['KsKh','QsQh','JsJh','TsTh'],kings=['Kd8h','Kc8h'];
const round=(v,d=2)=>+v.toFixed(d);
const pct=v=>round(v*100);
const tags=['Chip EV','30bb','SB','BB','BvB','轉牌'];
const cards=(combos,fn)=>combos.map(c=>[boardText(c),fn(c)]);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const move=(id,c,code)=>suitDecision(id,c).freq[index(id,code)];
const rate=(id,c,code)=>pct(move(id,c,code));
const value=(id,c,code)=>suitDecision(id,c).ev[index(id,code)];
const gain=(id,c,code)=>round(value(id,c,code)-value(id,c,'X'),3);

// Condition on the exact hand before measuring the opponent. The remaining
// denominator includes every legal positive reach, even below the chart cutoff.
function share(id,hero,accept){
  const opponent=jointDeal(id).find(p=>p.pos!==nodes[id].actor);
  const rows=legalReplies(hero,opponent.rows);
  let total=0,kept=0;
  for(const {combo,reach} of rows){
    total+=reach;
    if(accept(combo))kept+=reach;
  }
  return pct(kept/total);
}

function duel(id,hero,other){
  return pct(showdownRates(nodes[id].board,hero,[other])[0]);
}

function plainPair(id,hero,rank){
  return share(id,hero,c=>c.includes(rank)&&onePair(c));
}

const onePair=c=>c[0]!==c[2]&&c.match(/[A962]/g)?.length===1;
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
function callers(id,hero){
  const call=index(id,'C');
  return answers(id,hero).map(({combo,reach,freq})=>({combo,reach:reach*freq[call]})).filter(r=>r.reach);
}

function calledEquity(hero,rows){
  const eq=showdownRates(nodes[large].board,hero,rows.map(r=>r.combo));
  return pct(rows.reduce((s,r,i)=>s+r.reach*eq[i],0)/mass(rows));
}

// On A-6-2-9 rainbow an unpaired opponent cannot flush. Count only the
// higher ranks which can pair, excluding straight outs and every made pair.
function threats(hero){
  const above='KQJT'.slice(0,'KQJT'.indexOf(hero[0]));
  return share(barrel,hero,c=>c[0]!==c[2]&&!/[A962]/.test(c)&&
    (above.includes(c[0])||above.includes(c[2])));
}

const gutter={
  id:'limp-turn-gutter',title:'小盲都過六成五，為什麼 54 打超池的頻率從 5% 變成 83%？',
  tags:[...tags,'limp pot','超池下注','卡順'],
  spectrum:lead,focus:'54o',nodeIds:[lead,quiet,dry,dry+'-X',dry+'-vs-R1',lead+'-X',overbet],
  holding:'5c4h',
  intro:'30bb，SB 拿 5☘️4❤️ 補到 1bb，BB 過牌。翻牌 A🔷6♠️2❤️，底池 3bb，小盲下注 1bb 被跟。轉牌 9☘️，底池 5bb，手上的 5 高還是只聽一張 3。',
  question:'這手牌有八成多會打 7.5bb。如果翻牌雙方都過牌，現在底池 3bb，換算成同樣的比例，還想打 4.5bb 嗎？',
  feedback:'這次只剩 5.4%。有趣的是兩次的攤牌勝率只差 0.1%，連小盲整體的過牌率都幾乎一樣。先看 BB 在翻牌拿哪些牌跟注 1bb。',
  sections:[
    {title:'兩邊都剩三成多的牌會打，錢放在哪裡？',followCombo:'5c4h',paragraphs:[
      '翻牌雙過，SB 轉牌過牌 65.1%。翻牌下注 1bb 被跟注，轉牌過牌 64.9%。如果只記這一項，實戰看見 9☘️，很容易把兩個底池當成同一題。',
      '把下注尺寸攤開。雙過後最常見的是打 2bb，5☘️4❤️ 也有 44.4% 走這個尺寸。翻牌被跟以後，光是打到一倍半底池，就占了小盲一半左右的下注。',
      '回到翻牌，這手 54 有 28.4% 先過，39.1% 打 1bb。兩條路都常走得到，正好可以固定兩張底牌，看是哪一邊的範圍變了。',
    ],chart:chart('轉牌打到一倍半底池的頻率',()=>[
      ['雙過 · 全部',pct(nodes[quiet].actions[index(quiet,'R4.5')].freq)],
      ['被跟 · 全部',pct(nodes[lead].actions[index(lead,'R7.5')].freq)],
      ['雙過 · 54',rate(quiet,'5c4h','R4.5')],['被跟 · 54',rate(lead,'5c4h','R7.5')]],
      '整體多打約 11% 的超池，這組 54 卻多了近 78%。想練習簡化策略，先找出哪些牌最常被分去打大。','raise')},
    {title:'跟注 1bb 的大盲，有多少連一對都沒有？',paragraphs:[
      '小盲翻牌打 1bb，大盲只要補 1bb 就能爭 5bb。假設發到底只需兩成勝率，實際還有兩街要打。看看原解，K♠️8❤️ 一次都沒棄牌，Q❤️T🔷 也幾乎都平跟。',
      '另一頭，K❤️6☘️ 中了一對 6 卻只有約三分之二平跟。剩下那一段加到 3.5bb。大盲把一些不錯的成牌拿去加注，平跟裡便同時留著很多高牌和部分能撐大底池的 A。',
      '現在固定小盲的 5☘️4❤️，移除大盲會撞牌的組合。到 9☘️ 這一刻，大盲仍有 50.7% 沒成對，翻牌雙過則有 63.6%。面前的空氣變少了，為什麼反而值得挑 54 打這麼大？',
    ],chart:chart('翻牌面對 1bb，BB 選擇平跟的頻率',()=>cards(['Ks8h','QhTd','Kh6c','As3c'],c=>rate(dry+'-vs-R1',c,'C')),
      '這裡的 K8 跟得比 K6 勤。看到跟注先把加注拿走的牌扣掉，才知道轉牌真正剩下哪些對手。','call')},
    {title:'大盲如果棄牌 K high，誰最開心？',paragraphs:[
      '小盲還有另一手翻牌會打 1bb 的 K☘️Q❤️。先假設大盲真的拿 K♠️8❤️。兩家底牌都知道，剩 44 張河牌。54 靠四張 3、三張 5 和三張 4 贏。KQ 則只怕三張 8。',
      '小盲下注 7.5bb，K♠️8❤️ 每次都棄牌。拿 54 打掉 K8，可以拿到原本大多會輸掉的底池。換成 KQ，K8 就算留下來也幾乎追不上。小盲過牌時，大盲這組 K8 會過牌，KQ 有機會免費把優勢帶到河牌。',
      '再把大盲換成 K❤️6☘️。它每次都跟。這次 54 補到一對還不夠，得靠 3 做成 6 高順。KQ 補到 K 則撞上兩對，只剩三張 Q 能贏。遇到願意跟注大注的牌，兩手牌的勝率順序反過來了。',
    ],chart:chart('固定大盲底牌，發完 44 張河牌後小盲的攤牌權益',()=>['Ks8h','Kh6c'].flatMap(other=>
      ['5c4h','KcQh'].map(c=>[c[0]+c[2]+' 對 '+other[0]+other[2],duel(lead,c,other)])),
      '54 對 K8 只拿得到約兩成，正適合拿它來試算偷池的價值。這裡比較的是兩組指定底牌。小盲的 K☘️Q❤️ 在原解裡不打這個超池，拿它來打是假設。'),
        riverStudy:{board:nodes[lead].board,seats:['SB','BB'],hands:[['5c4h','KcQh'],['Ks8h','Kh6c']],initial:'5d'}},
    {title:'打 7.5bb 的價值牌，為什麼 AJ 比兩對積極？',paragraphs:[
      '小盲 A❤️J♠️ 有 90.5% 勝率，99.6% 打超池。9♠️6❤️ 有 92.7%，打這麼大的頻率卻只有 15.2%。先假設我們希望一對 9 或一對 6 拿來抓詐，哪一手比較容易遇到它們？',
      '把小盲的底牌各扣一次，只算剛好一對的牌。拿 AJ 時這兩群合起來有 25.8%，拿 96 剩 18.5%。拿 96 能贏所有一對 A，卻也把其他可能跟注的牌各擋掉一張。',
      '這個算法還沒考慮對手拿哪一對才會跟注 7.5bb。如果實戰對手只有 A 才肯跟大注，96 沒拿 A 的好處就更值錢。看阻擋效應以前，要先說清楚自己想向哪一群牌拿價值。',
    ],chart:chart('固定小盲底牌，BB 在轉牌只中一對 9 或 6 的占比',()=>['AhJs','9s6h'].flatMap(c=>
      ['9','6'].map(r=>[c[0]+c[2]+' 對到 '+r,plainPair(lead,c,r)])),
      '兩對、三條和口袋對都不算在這裡。數到的是有機會跟注的組合，實際跟注頻率還要看下注尺寸。')},
    {title:'實戰先避開哪一個錯誤？',paragraphs:[
      '如果完全沒有勝率，打 7.5bb 搶 5bb，要對手棄牌六成才能回本。54 被跟還可能補順，過牌本身也有收益。單靠六成這個數字，判斷不了超池和過牌哪個好。',
      '看原解的行動 EV，54 打超池和過牌只差約 0.006bb。這種小差距可能受收斂誤差影響。換成 K☘️Q❤️，照著打超池就比過牌少賺 0.56bb 左右。',
      '翻牌雙過時，這手 KQ 還有 99.4% 願意打 1bb。翻牌小注被跟注後，卻有 99.9% 過牌。實戰遇到類似的卡順和高牌，先想對手最可能棄掉哪一手，再問自己過牌原本就能贏它幾次。',
      '5☘️4❤️ 還能選擇全下 28bb，但 EV 約為負 0.54bb，比過牌少 1.53bb。先不算這手牌補順的機會，往 5bb 的底池打 7.5bb，純靠棄牌獲利要讓大盲棄牌 60%，推 28bb 則需要約 85%。想多打掉幾手一對 6，得先想這些牌值不值得多冒 20.5bb 的風險。',
    ],chart:chart('小注被跟後，小盲轉牌各行動的 EV',()=>['5c4h','KcQh'].flatMap(c=>
      ['X','R7.5'].map(code=>[c[0]+c[2]+(code==='X'?' 過牌':' 打 7.5'),round(value(lead,c,code),3)])),
      '少打一次 54 的代價很小。把能贏對手許多棄牌的 KQ 一起拿去打大，才容易付出明顯的代價。',null,'bb')},
    {title:'真的付了 7.5bb 的那批牌，有幾成只是一對 9 或 6？',paragraphs:[
      '固定小盲的 5☘️4❤️，大盲會棄約 58%，平跟約 42%，沒有加注。被跟注時 54 還有約 12% 攤牌勝率。現在再回到價值牌，看看同一筆超池，是從誰手上拿到價值。',
      '拿 A❤️J♠️，把大盲每一手走到轉牌的比例乘上跟注率。剛好一對 9 或一對 6 的牌還有約 97 組。原本只占對手轉牌範圍四分之一，現在卻占了跟注那群人的一半以上。',
      '換成 9♠️6❤️，這批牌只剩約 67 組。沒擋住 A 確實有好處，願意跟注的一對 A 從約 18.4 組增加到 27.6 組。但願意跟注的中對少了將近 30 組，頂對只多了約 9 組。兩者加起來，能拿價值的對象還是少了。',
      '所以想找出哪些兩對可以偶爾打小，先看對手有沒有拿中對跟注超池。他愈願意跟注，中對在他跟注範圍裡分量愈重，自己拿掉一張 9 和一張 6 的影響就愈值得考慮。',
    ],chart:chart('大盲跟了 7.5bb，哪些一對留下來？',()=>['AhJs','9s6h'].flatMap(hero=>{
      const rows=callers(overbet,hero);
      const group=rank=>pct(mass(rows.filter(r=>onePair(r.combo)&&rank.test(r.combo)))/mass(rows));
      return [[hero[0]+hero[2]+' 對 9 或 6',group(/[96]/)],[hero[0]+hero[2]+' 對 A',group(/A/)]];
    }),'分母換成大盲的平跟範圍。小盲持 AJ 時約 187 組，持 96 時約 163 組。兩列合計之外，還有聽牌、兩對等其他手牌。','call')},
  ],
  transfer:'如果目的是讓一對 6 都很難跟，5☘️4❤️ 要不要乾脆全下？',
  resolution:'底池才 5bb，小盲還有 28bb。全下的 EV 約負 0.54bb，比過牌少 1.53bb。先假設被跟就輸，打 7.5bb 要讓大盲棄牌 60% 才能打平，推 28bb 就得逼他棄牌約 85%。這只是零勝率詐唬的試算，54 實際上還能補到順子。',
  rule:'挑超池詐唬，先找一手自己過牌很難贏、對手又可能放棄的牌。再確認被跟之後還能靠哪些河牌反超。',
};

const kingsLesson={
  id:'limp-turn-kings',title:'A high 牌面打第二槍，為什麼輪到 QQ 打，KK 反而停？',
  tags:[...tags,'隔離加注','口袋對','保護'],
  spectrum:barrel,focus:'QQ',nodeIds:[barrel,defend+'-C-9c',defend,iso+'-X',iso,half],
  focusByNode:Object.fromEntries([defend+'-C-9c',defend,iso,half].map(id=>[id,'KJo'])),
  holding:'QsQh',
  intro:'30bb，SB 補盲，BB 拿 Q♠️Q❤️ 加到 3.5bb，小盲跟。翻牌 A🔷6♠️2❤️，小盲過牌，大盲打 2bb 被跟。轉牌 9☘️，小盲再過，底池 12bb，兩家各剩 24.5bb。',
  question:'大盲的 QQ 有 79.2% 勝率，約 87% 打 6bb。把底牌往上換一級，K♠️K❤️ 有 80% 勝率，怎麼卻有 98% 過牌？',
  feedback:'不妨先替小盲找一手翻牌會跟、轉牌還沒中對的牌。讓它免費看一張河牌，對這兩手口袋對的威脅差多少？',
  sections:[
    {title:'翻牌兩手都愛打 25% 底池',followCombo:'QsQh',paragraphs:[
      '大盲翻前加注，翻牌整體有 78% 打 2bb。兩手口袋對都比平均更常打這個尺寸。到了轉牌，小盲把行動讓回來，兩手牌才分開走。',
      '這裡有條容易誤判的行動線。想看看「翻牌沒打，轉牌再打」的效果，得先看大盲翻牌有多少牌會過。這個解只有約萬分之二。到了 9☘️，大盲沒有一手組合的到達權重達到 0.005。',
      '這麼薄的分支，拿來推估實戰對手沒打第一槍時會剩哪些牌，很容易偏掉。先把比較放在兩手牌都常走的路線，翻牌打 2bb，被跟後再決定第二槍。',
    ],chart:chart('大盲翻牌打 2bb、轉牌打 6bb 的頻率',()=>[
      ...pairs.slice(0,2).map(c=>[c[0].repeat(2)+' 翻牌',rate(iso+'-X',c,'R2')]),
      ...pairs.slice(0,2).map(c=>[c[0].repeat(2)+' 轉牌',rate(barrel,c,'R6')])],
      '轉牌 KK 打半池的頻率為零。它也很少改打其他尺寸，幾乎都把決定留給河牌。','raise')},
    {title:'小盲拿 K high，跟得過 2bb 嗎？',paragraphs:[
      '先站到小盲這邊。跟 2bb 之後是 12bb 的底池。大盲的小注帶著大量沒中對的牌，K🔷J☘️ 即使一路都沒進步，也有機會抓到比自己小的高牌。',
      '原解這手 KJ 有 91.4% 跟。K❤️T🔷 也跟了近 95%，往下換成 K♠️8🔷，卻有 98.7% 直接棄牌。光計算 K high 翻前有幾組，會把不少踢腳太弱的牌一起算進來。',
      '另一個常漏掉的地方是頂對。A♠️3☘️ 只有 17.1% 平跟，有 82% 加到 5.95bb。這部分 A 已經先拿去把底池造大了，KJ、KT 卻大多留到轉牌。',
    ],chart:chart('隔離底池裡，SB 面對翻牌 2bb 的平跟頻率',()=>cards(['KdJc','KhTd','Ks8d','As3c'],c=>rate(defend,c,'C')),
      'K8 和 A3 都少平跟，原因剛好相反。要推下一街的範圍，還得回頭看它們去了棄牌還是加注。','call')},
    {title:'河牌發 K，誰需要擔心？',paragraphs:[
      '固定小盲 K🔷J☘️。轉牌他有 99.9% 過牌。大盲如果過牌，就能確定看到河牌。這時四種花色都在桌上，沒有同花可追，KJ 也沒辦法靠最後一張做順。',
      '面對 K♠️K❤️，河牌掉 K 會送給大盲三條，掉 J 還是輸。換成 Q♠️Q❤️，三張 K 都能讓小盲反超。再換成 T♠️T❤️，連三張 J 也算了。',
      '把這手 KJ 打掉，KK 在這 44 張河牌裡一張都沒多贏。如果小盲河牌偶爾還會拿沒中的 KJ 詐唬，KK 留在過牌範圍也有機會跟注那筆下注。',
    ],chart:chart('小盲拿 K🔷J☘️，直接攤牌時大盲能贏幾成？',()=>cards(pairs,c=>duel(barrel,c,'KdJc')),
      'QQ 和 JJ 都只怕三張 K。JJ 的對手如果改拿 Q high，下一張 Q 才會讓這兩手口袋對拉開。'),
        riverStudy:{board:nodes[barrel].board,seats:['BB','SB'],hands:[['QsQh','KsKh'],['KdJc','7h6h']],initial:'Kc'}},
    {title:'把一手 KJ 換成小盲的整個範圍',paragraphs:[
      '知道大盲拿了哪兩張牌，先排掉小盲所有撞牌的組合，再依每一手走到這裡的權重計算。這次只挑小盲還沒成對、但河牌配到一張就能超車的高牌。',
      'QQ 要找 K high，JJ 要找 K high 跟 Q high，TT 再多算一批 J high。以 QQ 為例，小盲整個過牌範圍裡有 30.85% 屬於這類 K high。每手都剩三張 K，44 張河牌中占了 6.82%。',
      '兩個機率相乘，約有 2.1% 的底池可能光靠這三張 K 易手。乘上 12bb 是 0.25bb 左右。這是假設雙方之後都不再下注，只估這一種反超，還沒計入 K high 願意跟注的代價或河牌帶來的收益。',
    ],chart:chart('小盲過牌後，沒成對且能配到更大一對的占比',()=>cards(pairs,threats),
      '每組底牌只算一次。比方說 KJ 對 TT 有六張反超牌，在圖裡和只有三張反超牌的 K8 一樣，都只占自己那組的權重。')},
    {title:'拿 TT 更需要保護，那就直接打滿嗎？',paragraphs:[
      '從 KK 一路往下換到 TT，每次都先比較打 6bb 和過牌。QQ 剛跨過分界，多賺約 0.07bb。換成 JJ、TT，有機會向一對 9 或 6 收費，還能讓更多高牌付費看下一張。',
      '不過 T♠️T❤️ 最常見的尺寸其實是 9bb，約六成。打 6bb 的 EV 為 11.819bb，打 9bb 是 11.798bb，兩者非常接近，排序可能受求解收斂影響。相比之下，過牌只剩 11.464bb。',
      '實戰先判斷對手面對翻牌小注會不會放掉 KT、KJ。對手連這些牌都常棄牌，QQ 靠打掉 K high 得到的好處便會縮水。再看對手是否會用一對 6 或 9 跟第二槍，再決定哪些牌適合薄價值下注。',
    ],chart:chart('同樣打半池，比過牌多賺多少？',()=>cards(pairs,c=>gain(barrel,c,'R6')),
      '這裡量的是原解裡整條後續行動的 EV 差。保護只是其中一項，還有較弱牌跟注、被加注和河牌再下注的價值。',null,'bb')},
    {title:'打半池以後，那三張 K 真的都不用怕了嗎？',paragraphs:[
      '只看小盲沒有成對的 K high。大盲拿 Q♠️Q❤️ 打 6bb，對方的 K🔷8🔷 有 98.6% 會棄牌，K🔷J☘️ 反而有 62.2% 平跟。面對 QQ，兩手牌都只剩三張 K。換成大盲整個下注範圍，兩手的跟注 EV 分別約 −0.015bb 和 ＋0.017bb，剛好落在棄牌這條線的兩側。頻率差這麼多，實際得失卻很接近。',
      '加總小盲手上的 K high，約七成會被打掉。把上一張圖的 0.25bb 乘上這個比例，約有 0.18bb 是靠對手棄牌就能保住的。這一步只算原本 12bb 的底池，也假設過牌後雙方一路攤牌。',
      '剩下來的 KJ 呢？它跟了 6bb，QQ 對這一手還有 41 張河牌能贏。大盲拿 QQ 下注，打掉 K8 能避免對手反超，讓 KJ 跟注又能拿價值。換成 7❤️6❤️ 則每次都跟，連 KK 都得讓它看五張能反超的河牌。',
    ],chart:chart('大盲拿 Q♠️Q❤️ 打半池，小盲的 K high 怎麼分？',()=>{
      const high=answers(half,'QsQh').filter(({combo:c})=>c[0]!==c[2]&&c.includes('K')&&!/[A962]/.test(c));
      const [fold,call]=['F','C'].map(code=>high.reduce((s,r)=>s+r.reach*r.freq[index(half,code)],0));
      return [['棄牌',pct(fold/mass(high))],['平跟',pct(call/mass(high))],['加注',pct(1-(fold+call)/mass(high))]];
    },'只在 K high 這一群裡比較。這裡有七成棄牌，換回小盲整個過牌範圍，棄牌率約為 37%。',['fold','call','raise'],'%',0)},
  ],
  transfer:'小盲如果拿 7❤️6❤️，哪一手口袋對最怕送他一張河牌？',
  resolution:'這手 76 翻牌有 92.5% 平跟。轉牌面對 KK、QQ、JJ、TT，能翻贏的都是兩張 6 和三張 7。對手主要剩這種小對子時，四手牌需要保護的差距就小了。',
  rule:'把對手沒中對的高牌分開數。比你的口袋對小一級，可能一張都追不上。換成大一級，光是這張高牌就多三個機會。',
};

const flush=c=>c[1]==='c'&&c[3]==='c';
const sameStraight=c=>c.includes('8')&&!c.includes('T')&&!flush(c);

const eight={
  id:'limp-turn-eight',title:'9 高順還能追 K high 同花，怎麼反而不推了？',
  tags:[...tags,'limp pot','隔離加注','平分底池','順子'],
  spectrum:large,focus:'K8o',nodeIds:[large,small,raised,raised+'-vs-R6',large+'-X',low,low+'-X',low+'-X-vs-R2',raised+'-X-X-9c',shove],
  intro:'30bb，SB 補盲，再跟注 BB 加到 3.5bb 的隔離加注。翻牌 7🔷6☘️5☘️，小盲往 8bb 裡先打 6bb，大盲跟。轉牌 9☘️，底池 20bb，雙方各剩 20.5bb。',
  question:'小盲拿 K🔷8❤️，幾乎每次都把剩下的籌碼推進去。手上的 K 換成 K☘️，攤牌勝率從 70.7% 升到 82.2%，怎麼反而一次都沒推？',
  feedback:'先把兩條 BvB 路線擺在一起看。換到大盲翻前沒加注的底池，反而是有 K☘️ 的那組 K8 更常自己先打。關鍵在於這一注能不能直接結束後面的行動。',
  sections:[
    {title:'小盲同樣拿 K8，轉牌有兩種完全不同的價格',followCombo:'Kc8h',paragraphs:[
      '先看便宜那桌。小盲補到 1bb，大盲過牌。翻出相同的 7🔷6☘️5☘️，小盲過牌，大盲打 2bb。K☘️8❤️ 有 83.8% 平跟，K🔷8❤️ 則有約一半會加到 5.5bb。這次兩手都跟進來。',
      '9☘️ 掉下來，底池 7bb，還剩 27bb。K☘️8❤️ 約 94% 先打 1.4bb，K🔷8❤️ 則有一半以上先過。打完這個小注被跟，河牌還有超過兩倍半底池的籌碼。',
      '換回隔離加注那桌，小盲翻牌打 6bb 的頻率約 11%，大盲面對這一注只有約三分之一平跟。這是一條特定的行動線。到了轉牌，K🔷8❤️ 有 99.9% 全下，K☘️8❤️ 主要在打 5bb 和過牌之間選擇。',
    ],chart:chart('9☘️ 轉牌，小盲所有主動下注加總',()=>[small,large].flatMap(id=>kings.map(c=>[
      (id===small?'7bb · ':'20bb · ')+boardText(c),pct(1-move(id,c,'X'))])),
      '7bb 和 20bb 指轉牌底池。第一桌可以用很小的價格保留河牌，第二桌沒梅花的 K8 幾乎每次都直接打完。')},
    {title:'大盲也有一張 8，是怎麼走到這裡的？',paragraphs:[
      '大盲拿 8♠️4❤️，翻牌已經有 8 高順。拿 T☘️8🔷，當下只有雙頭順聽牌，掉 4 或 9 才會做成順子。小盲先過牌時，這兩手都常往 3bb 的底池打 2bb。',
      '換到隔離底池，面對小盲先打 6bb，這兩手每次都跟注。其他的 8 可不一定。像 A♠️8☘️，翻牌有 99.7% 直接推，幾乎沒留下來看這張轉牌。',
      '結果 9☘️ 一來，翻牌原本領先的 84，現在只跟我們平分。原本還在聽牌的 T8，卻做成更大的順子。只問「大盲有多少張 8」會漏掉這個差異。',
    ],chart:chart('翻牌面對過牌時打 2bb，或面對 6bb 時平跟的頻率',()=>['8s4h','Tc8d'].flatMap(c=>[
      [c[0]+c[2]+' 打 2',rate(low+'-X',c,'R2')],[c[0]+c[2]+' 跟 6',rate(raised+'-vs-R6',c,'C')]]),
      '兩個百分比來自兩桌，不是同一手牌連續做兩個動作。兩家的翻前範圍、翻牌主動下注的人和底池大小都變了。',['raise','call','raise','call'])},
    {title:'拿著同一條順子，有人還能獨贏',paragraphs:[
      '固定大盲 8♠️4❤️。小盲如果拿 K🔷8❤️，44 張河牌全部平分。換成 K☘️8❤️，桌面三張梅花加上手裡一張，剩九張梅花能讓小盲獨贏。其他 35 張還是平分。',
      '這就是常說的 freeroll。現有的成牌一樣大，一邊還能進步獨贏，另一邊最好只能平分。小盲能拿回的底池比例從一半變成了（9＋35 ÷ 2）÷ 44，約 60.2%。',
      '如果大盲拿的是 T☘️8🔷，就輪到我們落後。K🔷8❤️ 只剩三張 T 可以平分。拿 K☘️8❤️ 時，對手占了一張梅花，還有八張梅花能贏，加上三張平分，合計約 21.6% 權益。',
      '偏偏大盲改拿 8☘️4❤️，這八張梅花就不能全算了。河牌 7☘️ 會讓他湊出 5 到 9 的同花順。小盲拿 K☘️8❤️ 贏七張、輸一張、平分 36 張。連梅花是拿在 8 還是 T 都有差。',
    ],chart:chart('不再下注，K8 對指定大盲底牌的攤牌權益',()=>[
      ...['8s4h','Tc8d'].flatMap(other=>kings.map(c=>[
        boardText(c.slice(0,2))+' 對 '+boardText(other),duel(large,c,other)])),
      ['K☘️ 對 8☘️4❤️',duel(large,'Kc8h','8c4h')]],
      '小盲的 8 都是紅心。看最後一列，兩手雖然都能追同花，還得逐張檢查對手有沒有比 K high 花更大的牌。',null,'%',2),
        riverStudy:{board:nodes[large].board,seats:['SB','BB'],hands:[['Kd8h','Kc8h'],['8s4h','Tc8d','8c4h']],initial:'7c'}},
    {title:'把其他 8 和已經做成的同花放回來',paragraphs:[
      '回到 20bb 底池。固定小盲底牌，從大盲的翻牌跟注範圍裡移除衝突牌。拿著 8 又沒拿 T 的牌，得先扣掉兩張梅花都在手上的組合。這些牌已經是同花，不能算成跟我們平分。',
      '小盲拿 K☘️，會拿掉大盲手上 K 高的同花。遇上同花的比例從約 7.8% 降到 5.2%。碰到同一條 9 高順則還有一成多。這時只說「我擋住同花，應該更常全下」，就忽略了自己過牌也能賺的部分。',
      '小盲先過牌，大盲 8♠️4❤️ 有 99.3% 過牌，正好讓帶 K☘️ 的 K8 免費等河牌。把黑桃換成 8☘️，這手 84 反而有 99.3% 打 5bb。這時小盲若拿 K🔷8❤️，九張梅花都會讓原本的平分變成輸掉整池。',
    ],chart:chart('隔離底池，轉牌發出後大盲哪些牌還在？',()=>kings.flatMap(c=>[
      [boardText(c.slice(0,2))+' 對同順',share(large,c,sameStraight)],
      [boardText(c.slice(0,2))+' 對同花',share(large,c,flush)]]),
      '分母是轉牌已發出、還沒有人下注時的大盲範圍。T high 順另算。這裡不能把所有順子和同花直接當成全下會被跟的牌。')},
    {title:'拿更強的順子，也有理由等到河牌再拿價值',paragraphs:[
      '把全下跟過牌的 EV 放在一起。20bb 底池裡，沒有梅花的 K8 即使幾乎全部直接推，兩個選項也只差 0.07bb。帶 K☘️ 的那組硬推，反而比過牌少賺約 0.59bb。打 5bb 跟過牌的差距還不到 0.01bb。',
      '把小盲的牌再升級成 T☘️8❤️。現在連對手手上的 9 高順都被我們壓住，卻有 97.4% 先過牌。對著同一手 8♠️4❤️，河牌只剩三張 T 能讓它平分。保留對手自己下注的機會，代價就小得多。',
      '實戰先看後手。小底池打完 1.4bb 還有很多錢可以打，隔離底池推完就沒得選。再想想對手拿普通的 8 會不會自己打、拿著一張大梅花有沒有機會反超。這兩個問題能幫忙分辨哪一種順子更急著現在下注拿價值。',
      '假如前一街雙方過牌，底池只有 8bb，兩家都剩 26.5bb。小盲拿 K☘️8❤️，這次大盲只有 2.32% 已經成花。小盲有 51.6% 打 2bb、47.9% 打 4bb。這桌對手的同花更少，籌碼也更深，拿順子幾乎每次都會先下注。',
    ],chart:chart('小盲全下比過牌多賺多少？',()=>[small,large].flatMap(id=>kings.map(c=>[
      (id===small?'7bb · ':'20bb · ')+boardText(c),gain(id,c,'RAI')])),
      '先在同一個底池裡比較兩個花色。兩桌的全下各是 27bb 和 20.5bb，用相同的動作名稱，實際冒的風險差很多。',null,'bb')},
    {title:'如果兩手 K8 都推，誰被跟注時的勝率更好？',paragraphs:[
      '大盲拿 8♠️4❤️、8☘️4❤️ 或 T☘️8🔷，面對 20.5bb 都會跟注。把前面比較過的 44 張河牌換成整個跟注範圍，分開看兩件事。第一，對手有跟的時候能拿回多少。第二，如果兩家現在同樣是 9 高順，河牌還有誰能獨贏。',
      '沒梅花的 K8 對上同一條順子，平均只能分到約 44%。拿到 K☘️ 卻能分到約 59%。連大盲其他跟注的牌都算進來，帶 K☘️ 那手被跟後有七成勝率，推進去的收益也從 16.99bb 升到 21.28bb。',
      '可是 K☘️8❤️ 過牌就能拿到 21.87bb。原解這手牌一次都沒推。剛才是假設自己改推，大盲仍照原來的範圍跟注。就算全下本身很賺，還是得跟同一手牌能走的其他路比較。',
    ],chart:chart('小盲推 20.5bb 被跟，能分到多少底池？',()=>kings.flatMap(hero=>{
      const rows=callers(shove,hero);
      return [[boardText(hero)+' 全部',calledEquity(hero,rows)],
        [boardText(hero)+' 同順',calledEquity(hero,rows.filter(r=>sameStraight(r.combo)))]];
    }),'「同順」只看對手現在也拿 9 高順的牌，平分各算一半。K☘️8❤️ 這兩列試算的回應會扣掉這兩張手牌，沒有替大盲重新求解。')},
  ],
  transfer:'一樣是隔離底池，如果翻牌兩邊都過，K☘️8❤️ 還要常常過牌嗎？',
  resolution:'這次底池只有 8bb，兩家都剩 26.5bb。排掉小盲手上的 K☘️8❤️，大盲有同花的比例降到 2.32%。小盲有 51.6% 打 2bb、47.9% 打 4bb，幾乎每次都自己收費。',
  rule:'兩家有機會平分時，先分清楚誰還有機會獨贏。打完這一注能不能留錢到河牌，會影響現在值得下多大的注。',
};

export const limpTurnLessons=[gutter,kingsLesson,eight];
