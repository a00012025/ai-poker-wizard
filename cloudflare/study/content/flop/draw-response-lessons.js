import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

const ace='c30-BTN-Ah6d4h-X-vs-R3p15',bigAce='c30-BTN-Ah6d4h-X-vs-R4p75';
const smallJack='c30-BTN-Jh9d7c-X-vs-R1p15',jack='c30-BTN-Jh9d7c-X-vs-R1p9';
const hearts='c30-BTN-Jd5h3h-X-vs-R1p15';
const sixFour=['6c4s','6h4s','6h4h','6d4d'];

const pct=(v,d=1)=>+(100*v).toFixed(d);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const ev=(id,c,code)=>+suitDecision(id,c).ev[index(id,code)].toFixed(3);
const faces=(cards,read)=>cards.map(c=>[boardText(c),read(c)]);
const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);

// With BB fixed, compatible BTN hands keep their own reach. The unconditional
// probability of each hand in a random deal would count removal twice.
const bets=(id,bb)=>legalReplies(bb,jointDeal(id).find(p=>p.pos==='BTN').rows);
function againstTwoPair(id,keep){
  const rows=bets(id,'6c4s');
  return pct(mass(rows.filter(r=>keep(r.key)))/mass(rows),2);
}

function raiseShare(code,ranks){
  const action=index(jack,code);
  const rows=legalReplies('AsJc',suitDecisions(jack)).filter(r=>ranks.includes(handClass(r.combo).slice(0,2)));
  const part=rows.reduce((sum,r)=>sum+r.reach*r.freq[action],0);
  const all=replyEquity(jack,'AsJc').actions[action].mass;
  return pct(part/all,2);
}

function example(id,combo,...others){
  const nodeIds=[...new Set([id,...others].flatMap(k=>[nodes[k].parent,k]))];
  return {nodeIds,focus:handClass(combo),spectrum:nodes[id].parent,replyStudy:{id,combo}};
}

export const drawResponseLessons=[
  {
    id:'draw-aces',title:'大盲拿到兩對，為什麼對手打越大，越想跟注？',
    tags:['Chip EV','BTN','BB','30bb','SRP','兩對','過牌加注','後門花'],
    ...example(bigAce,'AdKd',ace,'c20-BTN-Ah6d4h-X-vs-R3','c50-BTN-Ah6d4h-X-vs-R2'),
    holding:'AdKd',
    intro:'30bb，BTN 拿 A🔷K🔷 開到 2.1bb，大盲跟注。翻牌 A❤️6🔷4❤️，大盲過牌，底池 5.7bb。這手牌打 3.15bb 和 4.75bb 都很常見，換算成底池比例，大約是 55% 跟 83%。',
    question:'假如你坐大盲，拿 6☘️4♠️ 中兩對。哪一個尺寸比較想加回去？',
    feedback:'面對 3.15bb，有 63.5% 加到 7.1bb。面對 4.75bb，卻有 99.9% 只跟。很容易把它解釋成「打大代表牌很強，所以少加」。把大注裡能贏你兩對的牌數一遍，會發現這個解釋有問題。',
    sections:[
      {title:'先從 AK 看，這筆大注把誰趕走了？',followCombo:'AdKd',paragraphs:[
        '先不指定 BTN 的手牌。對 3.15bb，大盲整體有 4.84% 過牌加注。換成 4.75bb，只剩 0.29%。現在固定 BTN 拿 A🔷K🔷，把大盲用到這兩張牌的組合拿掉，看看這手 AK 實際會遇到什麼。',
        '打大以後，對手棄牌從 52.4% 增到 60.1%，平跟卻只少了約 3%。原本會加注的牌，有一部分改去跟了。像 5❤️3❤️ 有雙頭順跟同花聽牌，對小一點的下注有七成會加，遇到大注全部跟。',
        '從 3.15bb 加到 4.75bb，下注額多 1.6bb。大盲願意跟注的牌也變強了，AK 被跟注時的攤牌權益從 75.6% 降到 72.6%。兩種下注的 EV 相差 0.00075bb，這點差距可能來自求解誤差。只看打大比較少被加注，還選不出贏家。',
      ],chart:chart('BTN 拿 A🔷K🔷，不同下注會遇到多少跟注和加注？',()=>[ace,bigAce].flatMap(id=>{
        const r=replyEquity(id,'AdKd'),size=id===ace?'3.15':'4.75';
        return [[size+' 遇跟',pct(r.call.share,2)],[size+' 遇加',pct(r.raise.share,2)]];
      }),'對手看到的只有下注金額。指定 AK，是為了算出你拿這兩張牌時會碰到的組合。',['call','raise','call','raise'])},
      {title:'換到大盲，重新數一次能贏 64 的牌',paragraphs:[
        '現在只知道自己拿 6☘️4♠️。BTN 有哪些牌目前領先？三條有 AA、66、44，兩對有 A6、A4。把牽涉到 6☘️ 或 4♠️ 的底牌刪掉，再按翻前入池和這次下注的比例計算。',
        '例如 BTN 的 A♠️A☘️ 約有 27% 打 3.15bb，打 4.75bb 的比例卻是零。光是知道 BTN 翻前有所有的 AA，就把每一組都算進大注，會高估很多。',
        '加總起來，前一筆下注約有 154.18 組，其中 6.41 組領先你。後一筆約 153.72 組，領先你的只剩 0.18 組。大注有更多一對 A，卻很少有更好的兩對或三條。大盲拿 6☘️4♠️ 的攤牌勝率反而從 79.5% 上升到 81.5%。',
      ],chart:chart('大盲拿 6☘️4♠️，這兩群牌各占 BTN 下注範圍多少？',()=>[
        ...[ace,bigAce].map((id,i)=>[(i?'4.75':'3.15')+' 領先 64',againstTwoPair(id,k=>/^(AA|66|44|A[64])/.test(k))]),
        ...[ace,bigAce].map((id,i)=>[(i?'4.75':'3.15')+' 一對 A',againstTwoPair(id,k=>/^A[^A64]/.test(k))]),
      ],'對一對 6 和對兩對 64 而言，多出來的 AK、AQ 意義剛好相反。先問自己輸給誰，再談對手打得強不強。')},
      {title:'只跟這一注，底池還夠不夠打光後手？',paragraphs:[
        '跟 3.15bb，轉牌底池 12bb，後手還有 24.75bb。跟 4.75bb，底池已經有 15.2bb，後手只剩 23.15bb。假設後面兩街都打半池、對手都跟，第二種情況可以收多少？',
        '轉牌打 7.6bb，跟完底池變 30.4bb，河牌只剩 15.55bb。兩街各半池左右就能打完。第一種情況照打半池，轉牌下注 6bb、河牌下注 12bb，還剩 6.75bb。大注已經幫兩對把底池造大了，跟注還能讓對手保留下一街繼續詐唬的機會。',
        '對 4.75bb，6☘️4♠️ 跟注比加到 9.75bb 多約 0.124bb。換成 6❤️4♠️，差距縮到 0.027bb。這張紅心擋掉部分對手的同花聽牌，自己還多一條連發兩張紅心的成花機會。這些條件一起改變，不能只從頻率拆出各自值多少。',
      ],chart:chart('同樣兩對，大盲面對兩種下注的主要加注頻率',()=>['6c4s','6h4s'].flatMap(c=>[
        [boardText(c)+' 對 3.15',rate(ace,c,'R7.1')],[boardText(c)+' 對 4.75',rate(bigAce,c,'R9.75')],
      ]),'各自加到 7.1bb、9.75bb。對 3.15bb，6☘️4♠️ 跟與加只差約 0.006bb，跟注和加注的微小差異可能來自解算收斂誤差。','raise')},
      {title:'兩對留在平跟，原本搭配加注的聽牌呢？',paragraphs:[
        '拿 7☘️3☘️，只差一張 5 成順。對 3.15bb，有約 77% 加注，對 4.75bb 卻幾乎全部棄牌。假設一加注就只靠對手棄牌獲利，冒 9.75bb 去搶 10.45bb，要對方棄牌超過 48% 才划算。這手有 outs 機會，實際門檻會不同。',
        '那平跟呢？付 4.75bb 爭 15.2bb，如果能直接攤牌，需要 31.25%。7☘️3☘️ 只有 25.8%。換 7🔷3🔷，雖然只有 29%，卻幾乎都跟。公共牌的 6🔷 讓兩張方塊多了後門花，轉牌再來方塊就多出一批能繼續的牌。',
        '這裡還能下注，直接攤牌的價格只能當起點。要驗證能不能繼續，回頭看此刻的跟注 EV。兩手同樣都沒達到 31.25%，結果卻一正一負。',
        '拿同一手 6❤️4☘️ 再試兩桌。20bb 開到 2bb，翻牌打 3bb，大盲全部跟注。50bb 開到 2.3bb，翻牌只打 2bb，大盲幾乎每次加注。這組對照同時換了下注比例和碼量，不能由此推論短碼兩對都該慢打。',
      ],chart:chart('跟注相對於現在棄牌，平均多拿幾個 bb？',()=>['7c3c','7d3d'].flatMap(c=>[
        [boardText(c)+' 對 3.15',ev(ace,c,'C')],[boardText(c)+' 對 4.75',ev(bigAce,c,'C')],
      ]),'這筆錢包含後兩街的打法。底池大小的試算能說明慢打的條件，沒有預測 BTN 在轉牌一定會再打。',null,'bb')},
    ],
    rule:'拿兩對面對大注，先數能贏你的牌，再算只跟注後要打多大才可能把後手打光。若對手很少繼續詐唬、卻常拿一對 A 跟加注，翻牌就有理由提早下注拿價值。',
    transfer:'換到別的碼量，看到這張 A high 牌面就可以省掉大盲的加注嗎？',
    resolution:'20bb 開到 2bb、翻牌打 3bb，大盲拿 6❤️4☘️ 每次都跟注。50bb 開到 2.3bb、翻牌打 2bb，同一手幾乎每次都加注。後手、開池範圍和下注比例都換了，不能把差異全算在碼量上。',
  },
  {
    id:'draw-jack',title:'J high 連張面，大盲加得越大，AJ 反而越常贏？',
    tags:['Chip EV','BTN','BB','30bb','SRP','頂對','過牌加注','卡順','阻擋'],
    ...example(jack,'AsJc',smallJack,'c20-BTN-Jh9d7c-X-vs-R1p8','c50-BTN-Jh9d7c-X-vs-R2'),
    holding:'AsJc',
    intro:'BTN 拿 A♠️J☘️，30bb 開到 2.1bb，大盲跟注。翻牌 J❤️9🔷7☘️，底池 5.7bb。大盲過牌，你打 1.9bb。對手如果加到 5.05bb 或 7.1bb，哪個範圍裡的順子比較密？',
    question:'手上有 T8 的時候會想把底池造大。那手上只有 J8 呢？',
    feedback:'大盲拿 T☘️8♠️，當下已經是最大的順子，卻只有 17.5% 加到 7.1bb。換成 J♠️8☘️，一對 J，反而有 98% 選了這個尺寸。先把兩手牌都放回大盲的範圍，看看這對 AJ 有什麼影響。',
    sections:[
      {title:'先算清楚，大盲要讓 BTN 多跟注多少',paragraphs:[
        '比較兩次延續下注。打 1.15bb，大盲主要能加到 3.8bb 或 5.55bb。打 1.9bb，對應的兩個尺寸變成 5.05bb 或 7.1bb。用「加到原注幾倍」記，很容易以為四種打法都不一樣。',
        '假設 BTN 打 1.15bb，被加到 3.8bb。再補 2.65bb，雙方跟到同額的底池是 5.7 加兩份 3.8，總共 13.3bb。補進去的錢約占 20%。改成打 1.9bb 被加到 5.05bb，再補 3.15bb 爭 15.8bb，一樣約 20%。',
        '兩個較大的加注，用同一個方法算，都是約 26%。大盲兩次都更常給這個較貴的價格。對只有兩張高牌或一個卡順的 BTN 來說，多出的跟注成本，還要考慮轉牌會不會再面對下注。',
        '同一張 J97，換成 20bb，BTN 開到 2bb，翻牌也打約三分之一池的 1.8bb。大盲加到 4.8bb 或 6.8bb 各約 7%。50bb 開到 2.3bb，翻牌打 2bb，大盲加到 5.35bb 約 2%，加到 7.55bb 卻接近 10%。兩種加注留給 BTN 的價格接近原來那兩檔，大盲選哪一種的比例卻會變。',
      ],chart:chart('從大盲的整個範圍看，分別多少會加到這裡？',()=>[
        [smallJack,'1.15','R3.8'],[smallJack,'1.15','R5.55'],[jack,'1.9','R5.05'],[jack,'1.9','R7.1'],
      ].map(([id,bet,code])=>[bet+' → '+code.slice(1),pct(nodes[id].actions[index(id,code)].freq,2)]),
      '左邊是 BTN 原注，右邊是大盲加到的總額。20% 和 26% 是跟注成本占跟完底池的比例，後面還有兩街。','raise')},
      {title:'同樣是頂對，8 踢腳多做了哪兩件事？',paragraphs:[
        '回到 BTN 打 1.9bb。大盲拿 J♠️8☘️，轉牌來 T 可以成順，手上的 8 還拿掉了部分對手的 T8。若拿 Q☘️J♠️，BTN 約有 5.56 組 T8 走到這筆下注。換成 J♠️8☘️ 剩 4.21 組，換 J♠️T☘️ 剩 4.11 組。',
        'BTN 用 K6 下注，若只花 1.9bb 就看到轉牌 K，會直接超過一對 J。大盲加大，這些牌得多跟注，或直接棄牌，放棄反超的機會。自己的 outs 也要打個折。J8 遇到 Q8，轉牌 T 雖然成順，對方卻是更大的 Q high 順。',
        'T☘️8♠️ 已經成順，不怕單獨一張 K 把 K high 變成一對。讓對手留在底池有機會再下注一次，所以有 51% 只跟。另外有 31.5% 會加到 5.05bb，讓對手再補 3.15bb 就能看轉牌。',
      ],chart:chart('面對 1.9bb，大盲用這幾手牌加到 7.1bb 的比例',()=>faces(['QcJs','JsTc','Js8c','Tc8s'],c=>rate(jack,c,'R7.1')),
      'J♠️8☘️ 用兩個加注尺寸的 EV 只差約 0.004bb，跟注卻比加到 5.05bb 少賺約 0.303bb。先記住這手牌適合加注，再比較兩個尺寸。','raise')},
      {title:'把 A♠️J☘️ 拿回來，兩個加注裡各有多少順子？',followCombo:'AsJc',paragraphs:[
        '現在從 BTN 看。先刪掉大盲用到 A♠️、J☘️ 的組合，再把每手到達這裡的權重乘上它選各尺寸的比例。以 T☘️8♠️ 為例，翻前每次都跟，翻牌每次都過牌。面對 1.9bb，約 31.5% 加到 5.05bb、17.5% 加到 7.1bb，各占 0.315 組和 0.175 組。',
        '所有花色加起來，加到 5.05bb 的範圍有約 3.79 組 T8，加到 7.1bb 則有 3.17 組。只差不到一組，但兩個範圍分別有 27.95、70.69 組。用各自的總數去除，才知道面對一次加注，有多大機會撞上順子。',
        '拿 A♠️J☘️ 對上 5.05bb 的加注範圍，有 60.7% equity。面對 7.1bb，反而有 65.1%。換回 BTN 打 1.15bb，遇到大盲加到 3.8bb 和 5.55bb，也分別有 62.6% 和 65.6%。兩次都是較大的加注比較常見，也比較有機會遇到自己領先的頂對。',
      ],chart:chart('BTN 拿 A♠️J☘️ 打 1.9bb，各類牌占這個加注範圍多少？',()=>[
        ['5.05 裡的 T8',raiseShare('R5.05',['T8'])],['7.1 裡的 T8',raiseShare('R7.1',['T8'])],
        ['5.05 裡的 JT、J8',raiseShare('R5.05',['JT','J8'])],['7.1 裡的 JT、J8',raiseShare('R7.1',['JT','J8'])],
      ],'對手只跟時，AJ 有 71.3% 攤牌勝率。加注仍然讓你面對更強的範圍。至於 AJ 要跟還是再加，還要看後續策略。')},
      {title:'加注的另一端，為什麼連 82 都有？',paragraphs:[
        '大盲拿 8❤️2❤️，除了擋 T8，轉牌發 T 自己也成順，發紅心又能多聽同花。換成 8♠️2♠️，翻牌沒有黑桃，後面兩張都發黑桃也湊不到五張。這時 8 的阻擋效應還在，能繼續的轉牌卻少了一群。',
        '對 1.15bb，兩手都會加大。對 1.9bb，紅心有 71% 加到 7.1bb，黑桃全部棄牌。紅心直接跟的 EV 約 0.142bb，加大約 0.145bb。黑桃連加大都比棄牌少 0.214bb，才是要認出來的分界。',
      ],chart:chart('大盲選擇較大的加注尺寸，平均比棄牌多賺多少？',()=>['8s2s','8h2h'].flatMap(c=>[
        [boardText(c)+' 加到 5.55',ev(smallJack,c,'R5.55')],[boardText(c)+' 加到 7.1',ev(jack,c,'R7.1')],
      ]),'只在相同原注下比較不同選擇。正值代表比棄牌好，不能直接據此判斷比平跟好。',null,'bb')},
    ],
    rule:'遇到大加注，先找對手有哪些成牌雖然輸給你，卻有理由加大尺寸拿價值。若對手連 J8、JT 都只跟，還得確認他有多少 82 這類半詐唬，才能沿用上面的勝率。',
    transfer:'都打 33% 底池，還能一直預期大盲偏好第二個加注尺寸嗎？',
    resolution:'20bb 開到 2bb，翻牌打 1.8bb，大盲加到 4.8bb 和 6.8bb 各約 7%。50bb 開到 2.3bb，打 2bb，才又看到 7.55bb 明顯多過 5.35bb。三個情境連翻前價格都不同，不能靠碼量排出單調的規律。',
  },
  {
    id:'draw-heart',title:'雙頭順再加同花聽牌，怎麼反而只想跟？',
    tags:['Chip EV','BTN','BB','20bb','30bb','50bb','SRP','同花聽牌','拒絕權益'],
    ...example(hearts,'8s6s',smallJack,'c20-BTN-Jd5h3h-X-vs-R1p1','c50-BTN-Jd5h3h-X-vs-R2'),
    holding:'8s6s',
    intro:'30bb，BTN 拿 8♠️6♠️ 開到 2.1bb，只有大盲跟注。翻牌 J🔷5❤️3❤️，底池 5.7bb，大盲過牌。BTN 用這手 8 高打 1.15bb，約 20% 底池。',
    question:'輪到大盲，拿 6❤️4♠️ 跟 6❤️4❤️，哪一手會更常過牌加注？',
    feedback:'兩手都聽 2 跟 7。只有一張紅心的 64，約 88% 加注。兩張紅心的 64，卻約 91% 只跟。要看懂這件事，先弄清楚大盲還有哪些牌願意用這個價格加注。',
    sections:[
      {title:'同樣 20% 底池，J 的踢腳突然很重要',paragraphs:[
        '先拿另一張翻牌 J❤️9🔷7☘️ 比較。兩邊都是 30bb，BTN 開到 2.1bb，大盲跟，過牌後面對 1.15bb。換成 J🔷5❤️3❤️，大盲加到 3.8bb 的比例從 4.72% 變成 14.66%，加到 5.55bb 的比例卻從 13.86% 降到 11.40%。',
        '把 J♠️8☘️ 挑出來。第一張翻牌，它擋到 T8，來 T 也能自己成順。第二張翻牌，根本還沒有人能成順，J8 也不可能在轉牌就做成順子。現在把底池造大，對上更好的 J，8 這個踢腳就麻煩了。',
        'J♠️T☘️ 在這裡也失去了卡順，卻還能壓住 J9、J8。這手仍有 72% 加到 5.55bb，J♠️8☘️ 則有將近四分之三平跟。原本都能加的頂對，換張翻牌就分開走了。',
      ],chart:chart('BTN 打 1.15bb，大盲拿同一手頂對加到 5.55bb 的比例',()=>['Js8c','JsTc'].flatMap(c=>[
        [boardText(c)+' 在 J97',rate(smallJack,c,'R5.55')],[boardText(c)+' 在 J53',rate(hearts,c,'R5.55')],
      ]),'J♠️8☘️ 在這兩張牌面的攤牌勝率分別約 71% 和 70%。勝率接近，遇到反擊之後能靠什麼繼續卻差很多。','raise')},
      {title:'把 64 一次只換一張花色',paragraphs:[
        '先看大盲的 6☘️4♠️。轉牌來 2 或 7 都能成順，共八張。若出 2❤️ 或 7❤️，對手兩張紅心也會成花。八張能改善牌力，不等於八張都能讓你領先。',
        '把 6☘️ 換成 6❤️。現在對手不可能再拿 K❤️6❤️，轉牌再一張紅心，自己也有機會在河牌補成同花。這手加到 3.8bb 的比例是 37.7%，加到 5.55bb 則有 50.1%。',
        '再把 4♠️ 換成 4❤️，九張紅心加上八張成順牌，扣掉重複的兩張，共十五張能在轉牌成順或成花。2❤️、7❤️ 更能直接成同花順。對上整個小注範圍，攤牌勝率從 42.8% 升到 60.8%。',
        '20bb 開到 2bb，翻牌打 1.1bb，大盲拿 6❤️4❤️ 幾乎每次都跟。50bb 開到 2.3bb，翻牌打 2bb，這手只跟約 34%，約 58% 加到 5.35bb，兩個動作的 EV 很接近。碼量和下注占底池的比例都換了，不能只靠數出十五張牌就決定要平跟。',
      ],chart:chart('大盲拿 64，兩個加注尺寸合計用了多少？',()=>faces(sixFour,c=>{
        const row=suitDecision(hearts,c);
        return pct(row.freq.reduce((sum,f,i)=>sum+(nodes[hearts].actions[i].code.startsWith('R')?f:0),0));
      }),'多一張紅心，從一半加到接近九成。再多一張，掉到一成以下。先看多了哪些轉牌，再看平跟能把這些機會留住多少。','raise')},
      {title:'如果只是因為擋到同花聽牌，方塊怎麼解釋？',paragraphs:[
        '把大盲的牌固定，從 BTN 打 1.15bb 的所有牌中，挑出兩張紅心，按到達這裡的比例加總。拿 6☘️4♠️ 時，有 18.4 組。換成 6❤️4♠️，減少了 3.45 組。換成 6❤️4❤️，又少了 1.75 組。',
        '如果只靠擋掉對手同花聽牌來選半詐唬，那擋最多的 6❤️4❤️ 應該加最多。再試一手 6🔷4🔷，它連一張紅心都沒擋到，卻全部加注。公共牌的 J🔷 讓它也有後門花，來方塊能多聽一門，來 2 或 7 直接成順。',
        '回頭看平跟的選項。雙紅心跟注 EV 約 7.397bb，加到 3.8bb 約 7.393bb，差不到 0.005bb。拿這手牌有很多轉牌可以繼續爭底池，對手再打也不一定得棄牌。平跟能保留他下一街繼續詐唬的機會，兩個選項的差距小到不宜硬分優劣。',
      ],chart:chart('扣掉大盲的底牌，BTN 小注範圍還有多少組兩張紅心？',()=>faces(sixFour,c=>
        +mass(bets(hearts,c).filter(r=>r.combo[1]==='h'&&r.combo[3]==='h')).toFixed(2)),
      '這裡數到的是已經下注的牌。哪些兩張紅心會跟加注、哪些會再加，要另看 BTN 之後的決策。',null,' 組')},
      {title:'換到 BTN，為什麼一手 8 高也願意打？',followCombo:'8s6s',paragraphs:[
        '回到開頭的 8♠️6♠️。大盲拿 K☘️2🔷、T☘️8🔷 都會棄牌，現在卻都贏你。把所有棄牌假設發到攤牌，大盲平均可以拿走 75.1%。這筆小注有機會讓你直接贏下本來多半會輸的底池。',
        '但大盲只棄牌 24.7%。被跟注時你只剩 23.5% 攤牌勝率，碰上加注更只剩約 20%。這手打 1.15bb 比過牌多不到 0.01bb，也常選過牌。不能看到能逼得較好的手牌棄牌，就把所有 8 高都拿去打。',
        '反過來拿 8❤️6❤️，下注被跟仍有約 51%。兩手都會用小注，一手很希望 K high 直接走，另一手被跟還有足夠的牌力繼續爭底池。',
      ],chart:chart('BTN 拿 86。大盲棄掉多少權益？大盲跟注時，BTN 還有多少權益？',()=>['8s6s','8h6h'].flatMap(c=>{
        const r=replyEquity(hearts,c);
        return [[boardText(c)+' 大盲棄牌的權益',pct(1-r.fold.equity)],[boardText(c)+' BTN 被跟後的權益',pct(r.call.equity)]];
      }),'每組 86 的第一列，假設大盲用原本會棄的牌打到攤牌，算他能分回多少。第二列只看大盲會跟的牌，改算 BTN 能分回多少。兩列分母不同，不能相加。')},
    ],
    rule:'挑聽牌加注，先找出只跟能保留哪些好轉牌。碰到很少棄牌的對手，能不能在被跟注時繼續爭底池，通常比擋到一兩組強聽牌更值得優先檢查。',
    transfer:'同時聽雙頭順跟同花，拿到就平跟可以嗎？',
    resolution:'20bb 開到 2bb、翻牌打 1.1bb，大盲拿 6❤️4❤️ 有 99.8% 平跟。50bb 開到 2.3bb、打 2bb，平跟只剩 34.4%，最常用的行動變成加到 5.35bb。兩次連原注占底池的比例都不同，這個例子提醒你先核對價格。',
  },
];
