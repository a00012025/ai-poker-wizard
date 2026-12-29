import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {answers} from './turn-responses.js';
import {equity,example,faces,gain,mass,pct,price,range,rate,rivers,round,share} from './seated-evidence.js';

const flop='f80-co-btn-7d6c5c',free=flop+'-X-X-9c',paid=flop+'-9c';
const shove=paid+'-B',half=free+'-vs-R22p25',lead=[flop,flop+'-B',flop+'-X'];
const queen='AhQc',ace='AcQh',topPair='Qd9d',draws=[queen,ace];
const category=(id,t)=>madeCategory(nodes[id].board,t.combo);

function payouts(c){
  const {fold,call}=replyEquity(shove,c);
  const {due,final}=price(shove);
  const name=boardText(c.includes('Ac')?'Ac':'Qc');
  return [[name+' 對手棄',round(fold.share*nodes[paid].pot)],
    [name+' 對手跟',round(call.share*(final*call.equity-due))]];
}

// Keep the relative weights within each group, adjusting only the share
// of unpaired hands. This sensitivity calculation does not re-solve CO.
function threshold(){
  const rows=range(shove,topPair);
  const rates=showdownRates(nodes[shove].board,topPair,rows.map(t=>t.combo));
  const groups=[{weight:0,points:0},{weight:0,points:0}];
  for(const [i,t] of rows.entries()){
    const group=groups[category(shove,t)===0?0:1];
    group.weight+=t.reach;
    group.points+=rates[i]*t.reach;
  }
  const [high,made]=groups.map(g=>g.points/g.weight);
  const {due,final}=price(shove);
  return [['對散牌',pct(high)],['對成牌',pct(made)],['散牌占比',pct(groups[0].weight/mass(rows))],
    ['打平所需占比',pct((due/final-made)/(high-made))]];
}

// Compare the two physical AQ selections before normalizing either range.
// The same BTN hand has the same policy in both cases, so shared rows cancel.
function distinctReplies(){
  const groups=draws.map(c=>answers(shove,c));
  return groups.flatMap((rows,i)=>{
    const other=new Set(groups[1-i].map(r=>r.combo));
    const unique=rows.filter(r=>!other.has(r.combo));
    return nodes[shove].actions.map(({code},j)=>{
      const weight=unique.reduce((s,t)=>s+t.reach*t.freq[j],0);
      return [boardText(draws[i])+(code==='F'?' 棄':' 跟'),round(weight)];
    });
  });
}

// Add the same small weight from CO's non-jam line without displacing any
// existing jam. Q9's original equity already accounts for the rare AT shove.
function extraBluff(){
  const {due,final}=price(shove);
  const total=mass(range(shove,topPair)),original=equity(shove,topPair);
  const extra=.024,choices=[ace,'AcTd'];
  const shares=showdownRates(nodes[shove].board,topPair,choices);
  const call=x=>round(final*x-due,3);
  return [['原解',call(original)],...choices.map((c,i)=>[
    '多推 '+boardText(c),call((total*original+extra*shares[i])/(total+extra)),
  ])];
}

export const seatedCutoff=[
  {
    id:'seated-turn-ace-queen',title:'CO 拿 A❤️Q☘️ 推 47.9bb，對手才棄 28%，怎麼算還有賺？',
    tags:['Chip EV','80bb','4bet','轉牌','CO','BTN','AQo','全下','半詐唬'],
    ...example(queen,paid,free,[...lead,paid+'-X',paid+'-X-vs-R16p7'],shove),
    focusByNode:{[flop+'-B']:'AJs',[flop+'-X']:'98s',[paid+'-X']:'Q9s',[shove]:'KK'},
    holding:'AhQc',
    intro:'80bb，CO 開 2.3bb，BTN 加到 8bb，CO 拿 A❤️Q☘️ 回加到 21bb，BTN 跟。翻牌 7🔷6☘️5☘️，CO 打 11.1bb 被跟。轉牌發 9☘️，底池 66.7bb，各剩 47.9bb。CO 把 A high 和一張 Q high 同花聽牌推進去。',
    question:'這筆全下若被跟就輸，需要對手棄將近 42%。現在對方連三成都不棄。先算推下去能拿回多少，再猜把梅花換到 A 上，會不會更常推。',
    feedback:'這手 AQ 全下約有 13.26bb，和過牌只差 0.016bb。換成 A☘️Q❤️ 能讓更多對手棄牌，被跟的權益也比較高，卻反而少推。把全下的收益拆成兩筆，就知道還缺哪一個數字。',
    sections:[
      {title:'如果翻牌雙過，手上還有多少錢？',followCombo:queen,paragraphs:[
        '翻前結束時底池 44.5bb，兩家各有 59bb。CO 拿 A❤️Q☘️ 約 28% 過牌，約 61% 打 11.1bb。先走過牌那條，BTN 也過，轉牌發 9☘️。如果現在推，得打超過 1.3 倍池。',
        '換成翻牌 11.1bb 被跟，再來一樣的轉牌，全下只剩約 72% 底池。先假設被跟注就拿不到底池，純詐唬打平需要對方棄 47.9 除以 114.6，約 41.8%。翻牌雙過那邊要 59 除以 103.5，約 57%。',
        '兩桌換的不只價格。拿 A❤️Q☘️ 對 BTN 目前的整體範圍，翻牌雙過還有 47% 攤牌權益，打過小注卻只剩 35.2%。越常先推的那一桌，免費攤牌能分到的比例反而比較低。',
      ],chart:chart('CO 拿 A❤️Q☘️，轉牌各有多常過牌或推？',()=>['X','RAI'].flatMap(code=>
        [free,paid].map((id,i)=>[(i?'打過':'雙過')+(code==='X'?' 過牌':' 全下'),rate(id,queen,code)])
      ),'圖中的雙過指翻牌沒人下注，輪到 CO 做第一個決定。把 59bb 推進 44.5bb 的收益，不能直接沿用另一路線的棄牌率來估。',['call','call','jam','jam'],'%',0)},
      {title:'Q☘️ 換成 A☘️，對手少了多少同花？',paragraphs:[
        '先確定 BTN 會拿同花聽牌跟注翻牌。A☘️J☘️ 和 K☘️7☘️ 面對 11.1bb 都平跟，轉牌立刻成花。CO 拿 A❤️Q☘️ 時，兩手都還在，而且遇到全下都會跟。',
        '把 CO 換成 A☘️Q❤️，BTN 失去所有兩張梅花裡帶 A 的組合，同時拿回原本和 Q☘️ 撞牌的那些組合。兩個方向都算，已經成花或更大的牌從 7.35% 降到 3.32%。',
        '固定各自的阻擋牌，BTN 的棄牌率從 27.81% 升到 35.49%。其中也有 A🔷J🔷 這種原本用 A high 就輸給 AQ 的牌。不能把每一次棄牌都說成打掉更好的牌。',
      ],chart:chart('翻牌被跟後，CO 換梅花，BTN 還有多少強牌？',()=>[
        ...draws.map(c=>[boardText(c)+' 對手成花',share(range(paid,c),t=>category(paid,t)>=5)]),
        ...draws.map(c=>[boardText(c)+' 對手棄',pct(replyEquity(shove,c).fold.share)]),
      ],'上兩列是 BTN 還沒面對全下時的牌型，下兩列是面對全下的選擇。固定手上的兩張牌，連同花以外的跟注也會改變。',[null,null,'fold','fold'])},
      {title:'被跟注一次，梅花放在哪張底牌上才有差？',paragraphs:[
        '讓 BTN 拿 K♠️K☘️。A❤️Q☘️ 會輸給更大的同花，連 A☘️ 都讓對方成花。只有兩張非梅花 A 能贏，另三張非梅花 8 讓公共牌成順，兩家平分。合計相當於贏 3.5 張。',
        '換成 A☘️Q❤️。這次能贏剩下八張梅花，另外三張 A 都能贏，三張 8 還能分。合計 12.5 張。光是對這組 KK，差距就有九張。',
        '但遇到 9🔷8🔷，兩手 AQ 都只有九張梅花能贏。對方用掉一張 8，餘下兩張非梅花 8 能平分，總共十份。對手已經成順又沒有梅花時，這兩個同花聽牌的大小沒有差別。',
      ],chart:chart('對同一手跟注，AQ 能從 44 張河牌拿回幾份？',()=>['KsKc','9d8d'].flatMap(other=>
        draws.map(c=>[boardText(c)+' 對 '+other[0]+other[2],rivers(paid,c,[other])[0][1]])
      ),'前兩列的 KK 固定帶一張 K☘️，後兩列的 98 固定兩張方塊。兩組對手翻牌都跟，轉牌都能跟注全下。',null,'份',0),
        riverStudy:{board:nodes[paid].board,seats:['CO','BTN'],hands:[['AhQc','AcQh'],['KsKc','9d8d','Qd9d']],initial:'8c'}},
      {title:'全下的第一筆收益來自棄牌，第二筆可能是負的',paragraphs:[
        '先拿 A❤️Q☘️。對手棄掉 27.81%，每次我們拿走原本的 66.7bb。乘起來約 18.55bb。這筆錢不含自己剛推出去又收回來的 47.9bb。',
        '被跟注時，這手 AQ 對跟注範圍只有 24.967% 權益。最後底池 162.5bb，乘上這個比例，再減 47.9bb，被跟注一次平均少約 7.33bb。乘上 72.19% 的被跟機率，這一段貢獻約負 5.29bb。',
        '兩筆相加約 13.26bb。改拿 A☘️Q❤️，棄牌貢獻 23.67bb，被跟有 27.518% 權益，虧損縮到約 2.05bb。相加約 21.62bb。到這裡，兩手牌推的收益都能對回原解。',
      ],chart:chart('把每個結果乘上機率，各貢獻多少 EV？',()=>draws.flatMap(payouts),
        '相同花色的兩列才相加。對手棄牌時拿整個舊底池，對手跟時才用攤牌權益分最後的底池，還要扣這次推出的錢。',null,'bb')},
      {title:'推得更賺，為什麼推的次數反而少？',paragraphs:[
        '把原本沒算的過牌放回來。A❤️Q☘️ 過牌約值 13.24bb，推多拿約 0.016bb。A☘️Q❤️ 過牌就有 21.68bb，推反而少約 0.06bb。後者只推 65.2%，前者推 97.8%。這麼小的差距要考慮解的收斂誤差。',
        '如果對手等 CO 過牌後打 16.7bb，兩手 AQ 都能過牌推回去。尤其 A☘️Q❤️，面對這筆下注推的 EV 約 20.68bb，跟注約 19.60bb。多保留一個讓對手先出錢的機會也有價值。',
        '最後把 Q☘️ 換成 Q🔷。同樣的 A high，直接推比過牌少約 6bb。這才是把所有不同花 AQ 都一起推出去時，最值得先修正的錯。',
        '同樣拿 A☘️，把另一張換成 Q🔷，全下頻率又升到約 98%。但 A☘️Q🔷 全下和過牌仍只差約 0.06bb。兩種花色的 Q 會改變一部分組合，實戰更值得留意的是完全沒有梅花時，還能不能用這個價格半詐唬。',
      ],chart:chart('直接全下比過牌多拿多少？',()=>[
        ['雙過 Q☘️',gain(free,queen,'RAI','X',3)],...faces([queen,ace,'AhQd'],c=>gain(paid,c,'RAI','X',3))
      ],'第一列是翻牌雙過的 A❤️Q☘️，後三列是翻牌下注被跟。每次都在同一個決定比較兩種打法，沒有跨底池相減。','jam','bb',0)},
      {title:'多打掉的牌，有多少是因為擋到同花？',paragraphs:[
        '讓 CO 在兩手 AQ 之間切換。先把兩邊 BTN 都拿得到的牌劃掉。像 K♠️K☘️ 兩邊都會跟，會改變 AQ 被跟注時的權益，卻解釋不了為什麼換成 A☘️ 以後，跟注的組合變少了。',
        'CO 拿 A❤️Q☘️ 時，BTN 才拿得到 A♠️A☘️ 和 A☘️J🔷，兩手都跟注。CO 改拿 A☘️Q❤️，這兩手消失了，卻放回 A❤️J☘️ 和 K❤️Q☘️，這兩手都棄。把所有換進換出的牌都算進去，跟注少了約 3.38 組，棄牌還多了約 1.88 組。',
        '光看同花，跟注只少了約 1.31 組。剩下約兩組來自超對、聽牌等其他牌。下次拿著 A☘️ 想推，可以試著各舉一手被擋掉的跟注和放回去的棄牌，再看過牌時 A☘️ 幫得上什麼忙。',
      ],chart:chart('扣掉兩邊都拿得到的牌，BTN 各多了幾組回應？',distinctReplies,
        '左邊的 AQ 是 CO 的手牌，棄或跟的是 BTN。這裡比較組合數，尚未除以各自的總範圍，所以兩列棄牌的差不能直接當作頻率差。',['fold','call','fold','call'],'組',1)},
    ],
    transfer:'同樣把梅花放在 A 上，只改成 A☘️Q🔷。會像紅心 Q 那手一樣只推約六成半嗎？',
    resolution:'這手有 98.2% 推，推與過仍只差約 0.06bb。兩手都能用 A☘️ 擋掉大同花，解卻分配不同的混合比例。實戰更值得先顧好沒梅花時的選擇。',
    rule:'有聽牌要推，先分開算對手棄牌和跟注全下各值多少，最後用同一手牌的過牌 EV 檢查。阻擋好、被跟贏面大，過牌時也都用得上。',
  },
  {
    id:'seated-turn-queen-nine',title:'Q9 在 9☘️ 中了頂對，對手多推多少散牌就能跟？',
    tags:['Chip EV','80bb','4bet','轉牌','CO','BTN','Q9s','跟注全下','頂對','抓詐'],
    ...example(topPair,shove,free,[...lead,paid,half,paid+'-X',free+'-X']),
    focusByNode:{[flop]:'AQo',[free]:'AA',[paid]:'AQo'},
    holding:'Qd9d',
    intro:'80bb，CO 開 2.3bb，BTN 拿 Q🔷9🔷 加到 8bb，CO 回加到 21bb，BTN 跟。翻牌 7🔷6☘️5☘️，CO 在 44.5bb 打 11.1bb，BTN 跟。轉牌 9☘️，CO 推剩下的 47.9bb。你有頂對，沒有梅花。',
    question:'先猜 CO 拿著順子、同花和超對的比例。若有人告訴你，這批全下裡找不到一手順子或同花，你就願意拿 Q9 跟嗎？',
    feedback:'固定 Q🔷9🔷，CO 真的沒有用順子或同花推，卻有約 68% 是超對。跟注仍差約 0.21bb 才打平。這手最有趣的地方，是只要把一小部分成牌換成散牌，就能讓原本虧損的跟注轉正。',
    sections:[
      {title:'先把全下和半池放在同一張紙上',followCombo:topPair,paragraphs:[
        'BTN 有 0.312 組 Q🔷9🔷 能走到翻牌。面對 11.1bb，這手牌有卡順和後門方塊，全部平跟。轉牌中頂對，若也跟注 47.9bb，最後底池 162.5bb。跟注需要的攤牌權益是 29.4769%。',
        '現在重發一次。翻牌雙過，轉牌還是 9☘️，CO 先打 22.25bb。BTN 跟完底池 89bb，若保證河牌沒人下注，打平只要 25%。但這次雙方各有 36.75bb 沒放進去，還可以繼續下注。',
        '原解對半池約 55% 跟、45% 推，只有 0.1% 棄。遇到全下，反而有 54.8% 棄。先別急著把差異歸給這 4% 以上的價格。',
      ],chart:chart('跟注以後若直接攤牌，兩個價格各需要多少權益？',()=>[half,shove].map((id,i)=>{
        const {due,final}=price(id);
        return [i?'跟注全下':'跟半池',pct(due/final)];
      }),'跟半池那邊，若改推還要考慮對手會不會棄。跟注全下這一邊才可以直接用最後的底池和攤牌權益算出跟注 EV。','call','%',0)},
      {title:'先別把手上有一張梅花的牌都叫作詐唬',paragraphs:[
        '兩條路都先排除拿到 Q🔷 或 9🔷 的對手。翻牌雙過後打半池，CO 還有 97 種可能的底牌，照前面每次選擇的比例加總約 1.40 組。全下那邊只有 45 種，分量卻有約 6.76 組。',
        '把這 45 種組合按目前的牌力分開。有 20 種只有高牌，全都帶一張梅花。其餘有 AA、KK、QQ、JJ、TT，也有踢腳較大的頂對 K9 和少量暗三條。後面這一批即使也帶梅花，現在就已經領先 Q9。',
        '按分量算，散牌占 28.14%。若用二十除以四十五，會得到 44.44%，把很偶爾走到這裡的牌算得和常推的牌一樣重。差這麼多，足以讓跟注的估值完全走樣。',
      ],chart:chart('BTN 拿 Q🔷9🔷，CO 的兩種範圍有什麼差別？',()=>[
        ...[half,shove].map((id,i)=>[i?'全下 散牌':'半池 散牌',share(range(id,topPair),t=>category(id,t)===0)]),
        ...[half,shove].map((id,i)=>[i?'全下 超對':'半池 超對',share(range(id,topPair),t=>['AA','KK','QQ','JJ','TT'].includes(t.key))]),
      ],'半池那段還有順子，卻留了更多只有高牌的組合。Q9 對半池有約 38.31% 攤牌權益，比面對全下高出近 9%。')},
      {title:'抓到 AQ 有多少好處？先看梅花在哪裡',paragraphs:[
        '對 A♠️A❤️，Q9 能靠三張 Q 變兩對、兩張 9 變三條，還有四張 8 用公共牌的順子平分。折合七張。換成 K❤️K☘️，Q☘️ 讓對手成花，8☘️ 也不能平分，少掉一張半。',
        '再看 A❤️Q☘️。這次換頂對領先，得躲九張梅花和兩張非梅花 A，另有三張 8 平分。44 張裡三十張獨贏、三張平分，折合 31.5 張。',
        '換成 A☘️Q❤️，同樣是九張梅花能反超，剩下的三張 A 卻都在梅花之外。少贏的那一張，是原本會被同花和中 A 重複算到的 A☘️。',
      ],chart:chart('CO 已經全下，Q🔷9🔷 在 44 張河牌能拿回幾份？',()=>rivers(
        shove,topPair,['AsAh','KhKc','AhQc','AcQh']
      ),'這四組牌都確實出現在全下範圍。若只把 AQ 當成被抓到就輸的純詐唬，會高估頂對能贏回的底池。',null,'份',0)},
      {title:'把 45 種底牌都放回來，別用跟注頻率代替利潤',paragraphs:[
        '每組牌都照剛才的方法數，再乘上它在全下裡的比重。Q🔷9🔷 拿回約 29.3491%，乘上 162.5bb，再扣 47.9bb，跟注比棄牌少約 0.208bb。',
        'Q❤️9❤️ 的攤牌權益稍好，約 29.4188%，跟注只少約 0.094bb。原解卻是方塊跟 45.2%，紅心跟 18%。兩手都很接近打平點，混合比例和 EV 排序可能因收斂誤差而不一致。',
        '把踢腳換成 K❤️，仍搭配 9❤️。固定這手，CO 的 KK 要刪掉所有帶 K❤️ 的組合，整個全下範圍裡散牌升到約 32.84%。跟注多贏約 3.19bb。換成 J🔷9🔷，跟注卻少約 1.59bb。',
        '要是翻牌照樣下注被跟，轉牌 CO 卻過牌，Q🔷9🔷 對這個過牌範圍有 51.9% equity，約 85% check back，直接全下比過牌少賺約 0.11bb。換成翻牌雙過、轉牌 CO 再過，BTN 拿這手牌則約 68% 打 11.1bb。願意跟注別人的全下，和自己想不想打光，要看兩種不同的範圍。',
      ],chart:chart('跟 47.9bb 相對棄牌的 EV 差',()=>faces(
        [topPair,'Qh9h','Kh9h','Jd9d'],c=>gain(shove,c,'C','F',3)
      ),'四手都是頂對。換踢腳既改變兩家能配到的牌，也改變河牌反超的方式。圖裡每一列都對該組手牌可遇到的全下範圍計算。','call','bb')},
      {title:'如果只改變散牌占比，差多少才夠？',paragraphs:[
        '做一個有意簡化的試算。把 CO 的牌拆成散牌和成牌兩群。每一群裡仍保留原本各手牌的相對比例，只改變這兩群在所有全下裡各占多少。Q🔷9🔷 對散牌有約 68.96% 權益，對成牌只有約 13.84%。',
        '把全下裡的散牌占比叫作 p。混合後的權益就是 13.84% 加上 p 乘以兩組權益差。要湊到 29.4769%，把門檻減去成牌權益，再除以兩組權益差，用未四捨五入的數字得到 p 約 28.37%。',
        '原本占 28.14%，只差約 0.23%。若在試算中提高 0.25%，跟注就會從少拿約 0.21bb 變成多拿約 0.02bb。這只是在量邊界有多窄，沒有重算整棵策略，也沒有假定實戰對手真的多推。',
      ],chart:chart('固定兩群內部的組成，散牌要占多少才打平？',threshold,
        '前兩列是 BTN 對不同對手牌的權益。後兩列才是 CO 的散牌占比。不能拿全下裡的散牌占比直接和跟注所需的權益比較。',null,'%',0)},
      {title:'多推的散牌換個踢腳，跟注還會轉正嗎？',paragraphs:[
        '先讓 CO 拿 A☘️Q❤️。河牌 8🔷 時，兩家都用公共牌上的順子。只把 Q❤️ 換成 T🔷，同一張 8🔷 卻讓 CO 用 T 接上更大的順子。三張非梅花 8 全都從平分變成輸，T❤️ 和 T♠️ 也能反超頂對。',
        '所以對 A☘️Q❤️，Q🔷9🔷 能分到相當於 30.5 張。對 A☘️T🔷 只剩 27 張。原解的 CO 拿後者只有 0.2% 會推，走到這裡只剩約 0.00023 組。實際遇到全下時，很少會看到這組 AT。',
        '現在保留原本的 6.76 組全下，分兩次試算，每次只從一手原先沒推的部分挪 0.024 組進來。兩次的散牌占比一樣，多推 AQ 時跟注略贏，多推 AT 時跟注卻還是略輸。這種小差距不值得拿來記打法。更有用的是先分辨對手多推的高張，哪些連公共牌成順都能繼續贏你。',
      ],chart:chart('同樣增加散牌，Q🔷9🔷 跟注全下賺還是虧？',extraBluff,
        '兩次都只在原來的全下範圍加 0.024 組，分母也跟著增加。圖裡每列都是跟相對棄的 EV。這個試算沒有讓兩家重新調整策略。','call','bb',1),
        riverStudy:{board:nodes[shove].board,seats:['BTN','CO'],hands:[['Qd9d','Kh9h'],['AcQh','AcTd','AhQc']],initial:'8d'}},
    ],
    transfer:'若對手剛好把全下改成過牌，Q🔷9🔷 對同一個人的權益會剩多少？還值得自己推嗎？',
    resolution:'翻牌打過、轉牌等到 CO 過，Q🔷9🔷 對過牌範圍約有 51.9% 權益，卻有約 85% 過牌。推比過牌少約 0.11bb。若翻牌也雙過，轉牌 CO 再過，這手則有約 68% 打 11.1bb。',
    rule:'接近跟棄邊界時，把全下按自己現在領先或落後分組。先算每群能拿回多少，再估相對比例要變多少才會翻轉決定。轉牌的半詐唬仍有一張河牌可以追。',
  },
];
