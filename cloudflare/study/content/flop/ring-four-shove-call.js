import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {rate} from '../core/board-measures.js';
import {equity,faces,mass,price,range,round} from '../turn/seated-evidence.js';
import {against,blindFlop,left} from './ring-four-spot.js';
import {matchups,step} from './ring-single-study.js';

const five='f40-sb-bb-5h5d5c',red='f40-sb-bb-QhJh2d';
const paired=five+'-vs-RAI',suited=red+'-vs-RAI';
const nines=['Ah9d','Ad9c','Ad9h'],eights=['Th8d','Ts8h','Ts8d'];
const compare=read=>[paired,suited].flatMap(id=>nines.map(h=>
  [(id===paired?'555 ':'QJ2 ')+boardText(h),read(id,h)]));
const nine=r=>r.key==='A9o';
const king=r=>r.key==='AKs'||r.key==='AKo';

// Only the frequency of QQ moves. Every original shove retains its absolute
// weight, with the BB's two cards removed before mixing in the extra sets.
function callWithSets(h,frequency){
  const {final,due}=price(suited);
  const regular=mass(range(suited,h));
  const queens=jointDeal(red).find(p=>p.pos==='SB').rows.filter(r=>r.key==='QQ');
  const extra=legalReplies(h,queens);
  const scores=showdownRates(nodes[red].board,h,extra.map(r=>r.combo));
  const points=extra.reduce((s,r,i)=>s+scores[i]*r.reach,0);
  const share=(regular*equity(suited,h)+frequency*points)/(regular+frequency*mass(extra));
  return round(share*final-due,3);
}

function callEV(id,h){
  const {final,due}=price(id);
  return round(equity(id,h)*final-due,3);
}

const nineCall=blindFlop('red-nine',suited,nines[0],[paired,red,five,nodes[five].parent],{
  title:'盲戰 40bb，大盲拿 A9 接近跟注全下的邊界，為什麼怕手裡那張 9❤️？',
  tags:['A9o','跟注全下','阻擋牌','平分底池'],focusByNode:{[red]:'A9o',[five]:'A9o'},
  intro:'40bb，你在大盲拿 A❤️9🔷。小盲開到 3.5bb，你加到 9bb，再跟他的 17bb。翻牌 Q❤️J❤️2🔷，底池 35bb，小盲推 23bb。你只拿 A 高，知道對手很少推。把兩張牌的花色對調，拿 A🔷9❤️，跟注會差多少？',
  question:'兩手都留著一張紅心，都有機會靠連續兩張紅心做成同花。把紅心放在 A 還是 9 上，會讓你更想跟？',
  feedback:'拿 A❤️9🔷，跟注比棄牌約高 0.20bb，拿 A🔷9❤️ 卻低約 7.26bb。最大的差別藏在小盲拿哪幾手 A9 推，以及他拿 AK 推的時候，你手上到底擋住幾組。',
  transfer:'小盲只用 A 配 9❤️ 的三種 A9o 推，現在你拿 A🔷9☘️。小盲還能有哪幾種 A9？如果你把 9☘️ 換成 9❤️ 呢？',
  resolution:'你拿 A🔷，小盲只剩 A♠️9❤️ 和 A☘️9❤️。再拿走 9❤️，這兩種一起消失。你雖然多了後門同花，卻少掉兩手很有機會平分的對手。',
  rule:'要用 A 高跟注全下，別只查自己有沒有擋到 AK。也要查手上的小牌會不會擋掉對手願意推、而你常能平分的牌。',
  sections:[
    step('都是補 23bb，先算要拿回多少',[
      '小盲推完，底池 58bb。你補 23bb，最後總共 81bb。兩家再也不會下注，跟注門檻就是 23 除以 81，約 28.40%。',
      '先試一張不同的翻牌。若小盲在 5❤️5🔷5☘️ 推 23bb，這三手 A9 的權益都約 28.45%，跟注只差幾百分之一個大盲。換到 QJ2，三手牌卻會差到七個多大盲。',
      'QJ2 上，A🔷9☘️ 完全沒有紅心，跟注約少 4.08bb。你把 9 換成紅心，竟然還要再少約 3.18bb。'
    ],'小盲直接推 23bb，大盲三種 A9 跟注比棄牌多多少 EV',()=>compare(callEV),
    '兩張翻牌都按小盲真的會推的組合算。把你能分到的底池份額乘上 81bb，再扣掉跟注的 23bb。','bb'),
    step('把 9❤️ 留在對手手裡',[
      'QJ2 上，小盲會推的 A9o 只有 A♠️9❤️、A☘️9❤️ 和 A🔷9❤️，合計約 0.115 組。他會推的 AK 也沒有 A❤️。你拿 A❤️9🔷，剛好讓他這兩類都能全數保留。',
      '換成 A🔷9☘️，拿掉了他的 A🔷9❤️，另外兩手還在。再換成 A🔷9❤️，剩下兩手也全沒了。小盲拿 AK 推的組數和你拿 A🔷9☘️ 時完全一樣，卻已經占了他全下的約 92%。'
    ],'QJ2 上大盲亮牌後，小盲全下的 A9o 和 AK 還有幾組',()=>nines.flatMap(h=>
      [[boardText(h)+' 對方 A9o',left(suited,h,nine)],[boardText(h)+' 對方 AK',left(suited,h,king)]]),
    '每兩列固定大盲手裡的牌。AK 包含同花和不同花。另有一小部分 A2o 和 A3o 全下，沒有列在圖裡。',' 組'),
    step('把小盲的 A9o 全部拿掉，再試一次',[
      '假設小盲從來不用 A9o 推，其他牌照舊。手裡的 A 都是方塊，拿紅心 9 對剩下的牌有約 19.43% 權益，拿梅花 9 卻只有 14.94%。多了後門花，確實能多贏一些牌。',
      '把小盲的 A9o 放回來，你拿 A🔷9☘️ 的權益就升到 23.36%。拿 A🔷9❤️ 卻沒多出任何一手對手，仍然只有 19.43%。剛才紅心 9 帶來的好處，就這樣被擋掉兩手 A9 的壞處蓋過去。',
      '拿 A❤️9🔷 時，光是對那批 A9o 就能分到約 51.72%。這些牌占他全下的約 29%，讓你對整體的權益從約 19.39% 推升到 28.64%。'
    ],'大盲跟注後的權益，保留原解或假設小盲不推 A9o',()=>nines.flatMap(h=>[
      [boardText(h)+' 原解',against(suited,h,()=>true)],[boardText(h)+' 拿掉 A9o',against(suited,h,r=>!nine(r))]]),
    '假設只刪掉小盲的 A9o，其他手牌都保留原先的全下組數，再對剩下的對手重新加權。'),
    {...step('回到三張 5，轉牌 9☘️ 能救你嗎？',[
      '你還是拿 A❤️9🔷。555 上，小盲拿 A♠️9❤️ 可以推，換成另外幾種 A9o 也都會推。兩家都是 A9o，沒有誰能做出同花，翻牌就知道必定平分。',
      '若他是 A♠️K♠️，轉牌來 9☘️ 讓你反超。你有葫蘆，他只有三條。河牌除了三張 K 會讓你輸、兩張 A 和 5♠️ 平分之外，另外 38 張都贏。',
      '若他拿 T♠️T☘️，轉牌 9☘️ 後他的葫蘆還是比較大。河牌要來三張 A、兩張 9 或 5♠️，你才能獨贏。試試 5♠️，這次四條的 A 踢腳只有你有。'
    ],'桌面 5❤️5🔷5☘️9☘️，大盲 A❤️9🔷 對三手全下牌的河牌權益',()=>matchups('5h5d5c9c',[nines[0]],'AsKs','TsTc','As9h'),
    '選同一張 5♠️，分別對上 A♠️K♠️ 和 T♠️T☘️。前者兩家都有 A，後者只有大盲有 A。'),
    riverStudy:{board:'5h5d5c9c',seats:['BB','SB'],hands:[[nines[0]],['AsKs','TsTc','As9h']],initial:'5s'}},
    step('權益過線，原解有多常跟？',[
      '555 上，拿 A❤️9🔷 約 9% 跟注。QJ2 上也只有約 3% 跟注。換成另外九種沒有紅心 A 的 A9o，遇到 QJ2 全下則全部棄牌。',
      '前面算的跟注 EV 略高，原解卻很少跟。這裡小盲本來就很少全下，低頻決策可能有收斂誤差。實戰上最危險的是看到 A❤️9🔷 勉強夠，就把 A🔷9❤️ 也當成可以跟。'
    ],'同樣面對小盲推 23bb，大盲拿這三手 A9 有多常跟注',()=>compare((id,h)=>rate(id,'C',h)),
    '圖裡是原解採用跟注的頻率。第一張圖才是固定對手的全下範圍，跟注與棄牌的 EV 差。','%','call'),
    step('如果小盲拿 QQ 偶爾也推呢？',[
      '先問他多常改變。QJ2 原解裡，小盲有 1.818 組 QQ，每次只打 3.5bb。假設每兩百次拿 QQ，有一次改推 23bb，其他牌完全不變。這只多了 0.00909 組全下。',
      '你拿 A❤️9🔷，原本面對約 0.402 組全下。多出來的 QQ 就能占新範圍約 2.2%，而你對這些暗三條只能分到約 6.67%。跟注從多約 0.20bb 變成少約 0.19bb。',
      '所以在這一桌，看到對手偶爾用最大暗三條推，值得重新檢查的就是這種卡在門檻旁邊的 A 高。'
    ],'QJ2 上小盲拿 QQ 改推的頻率，和大盲 A❤️9🔷 跟注的 EV 差',()=>[0,.002,.005,.01].map(f=>
      ['QQ 推 '+round(f*100,1)+'%',callWithSets(nines[0],f)]),
    '第一列是原解。後三列只改 QQ 之中拿來全下的比例，圖中正數代表大盲跟注比棄牌好。','bb'),
  ],
});

const before=nodes[five].parent,first=nodes[nodes[before].parent].parent;
const eightCall=blindFlop('eight-of-hearts',suited,eights[0],[red,before,first],{
  title:'盲戰 40bb，QJ2 上拿 T8 跟全下，紅心在 T 還是 8 有差嗎？',
  tags:['T8o','後門同花','同花順','卡順'],focusByNode:{[red]:'AKs'},
  intro:'40bb，小盲開到 3.5bb，你在大盲拿 T❤️8🔷 加到 9bb，再跟到 17bb。翻牌 Q❤️J❤️2🔷，底池 35bb。小盲推 23bb。你還沒有一對，連順子也只聽一張 9，跟得下去嗎？',
  question:'原解拿 T8o 約一半跟注。若你想把十二種花色分開打，會先挑哪六種跟？',
  feedback:'先挑帶一張紅心的六種，全都跟注。紅心放在 T 或 8，遇到 A9 和 AK 各有好處。這兩張底牌的花色怎麼換，對手全下的組數都完全相同，正好能單獨比較轉河的贏法。',
  transfer:'轉牌 9☘️，小盲拿 A♠️K♠️，你拿 T♠️8❤️。河牌 T❤️ 跟轉牌 9❤️ 的時候一樣能贏嗎？',
  resolution:'這次輸了。桌上只有 Q❤️、J❤️、T❤️ 三張紅心，加上你的 8❤️ 還差一張。你只有 Q 高順子，輸給小盲的 A 高順子。把轉牌換成 9❤️，河牌同一張 T❤️ 就會讓你做成同花順。',
  rule:'兩手牌面對的全下範圍完全相同，還是能有不同的跟注 EV。除了看後門同花多大，也要查哪一張牌能讓對方成順，同時讓你升成同花順。',
  sections:[
    step('十二種 T8o 都會來到這張翻牌',[
      '你拿 T8s，翻前第一次輪到你就跟 3.5bb。T8o 卻有 32% 加到 9bb，其中約 18% 會再跟到 17bb。十二種花色各自留下 0.058 組，合計 0.696 組。',
      '小盲這次推的牌裡，沒有一張 T，也沒有一張 8。你不論拿哪種 T8o，面對的都是同樣 22 種花色，合計約 0.402 組。這一點跟拿 A9o 會擋住對方的 9❤️ 很不一樣。',
      '原解裡，六種帶紅心的 T8o 都跟。六種沒紅心的卻只跟 3.5% 或 3.7%。把十二種一起算，才會得到約 51.8% 跟注。'
    ],'QJ2 上面對小盲推 23bb，大盲三種 T8o 的跟注率',()=>faces(eights,h=>rate(suited,'C',h)),
    '前兩手各有一張紅心，轉河必須連發兩張紅心才能成花。第三手沒有紅心，翻牌剩下兩張要發，已經不可能做成同花。','%','call'),
    step('紅心放在大牌，權益一定比較高嗎？',[
      '先留小盲的 AKs。你拿紅心 8 約有 29.56% 權益，比拿紅心 T 多約 0.69 個百分點。換成小盲拿 A9o，結果卻倒過來。紅心 T 領先紅心 8 約三個半百分點。',
      '兩者相差在哪裡？他拿來推的同花 AK 只有黑桃、梅花和方塊。拿來推的 A9o 則每一手都有 9❤️，剛好比你的 8❤️ 大、比 T❤️ 小。'
    ],'大盲三手 T8o，分別對小盲全下的 AKs 和 A9o 有多少權益',()=>['AKs','A9o'].flatMap(k=>
      eights.map(h=>[boardText(h)+' 對 '+k,against(suited,h,r=>r.key===k)])),
    '只留下原解真的會全下的花色，按各自推進來的組數加權。小盲拿 A❤️K❤️ 每次都打 3.5bb，這裡不會遇到。'),
    {...step('對上 A♠️9❤️，轉牌 7❤️',[
      '拿 T❤️8🔷，剩下八張紅心都能贏。沒有紅心的河牌也有八張能贏，三張 9 補順子，三張 T 和兩張 8 讓你中對。合計 16 張。',
      '改拿 T♠️8❤️。原來那些紅心現在都輸，包括 T❤️。你和他都有 Q、J、T 三張大紅心，攤牌時他用 9❤️ 壓過你的 8❤️。只剩三張 9、兩張 T 和三張 8 能贏，合計八張。',
      '拿沒有紅心的 T♠️8🔷，又少一張，剩下七張。T❤️ 和 8❤️ 都還在牌堆裡，卻都會讓對手做成同花。'
    ],'桌面 Q❤️J❤️2🔷7❤️，大盲三手 T8o 對 A♠️9❤️ 的河牌權益',()=>matchups('QhJh2d7h',eights,'As9h'),
    '先固定河牌 8❤️ 看 T❤️8🔷，再換成河牌 T❤️ 看 T♠️8❤️。兩家都成花，能不能贏要比手裡那張紅心。'),
    riverStudy:{board:'QhJh2d7h',seats:['BB','SB'],hands:[eights,['As9h']],initial:'9s'}},
    {...step('對上 A♠️K♠️，轉牌改成 9❤️',[
      '轉牌那張 9 讓你有 Q 高順子。現在最不希望看到 T，因為 A♠️K♠️ 會做成 A 高順子。你拿 T❤️8🔷，河牌發剩下三張 T 都輸，另外 41 張全贏。',
      '把紅心放到 8，河牌 T❤️ 留在牌堆裡。那張牌確實讓對手成順，卻同時把桌上的 9❤️、T❤️、J❤️、Q❤️ 連起來。加上你手上那張 8❤️，正好是 Q 高同花順。你只輸 T🔷 和 T☘️。',
      '這也解釋了紅心 8 有時比紅心 T 更好。只拿更大的紅心，會讓這張能把對方的出路變成自己贏牌的 T❤️ 留在你手上。'
    ],'桌面 Q❤️J❤️2🔷9❤️，大盲三手 T8o 對 A♠️K♠️ 的河牌權益',()=>matchups('QhJh2d9h',eights,'AsKs'),
    '拿 T♠️8❤️ 先發 T❤️，再發 T☘️。小盲兩次都是 A 高順子，只有一次能贏。'),
    riverStudy:{board:'QhJh2d9h',seats:['BB','SB'],hands:[eights,['AsKs']],initial:'Tc'}},
    step('還沒看到轉牌，這個跟注值多少？',[
      '回到翻牌。小盲已全下，你補 23bb 就能爭 81bb，需要約 28.40% 權益。把他的 AKo、A2o 和 A3o 也加回去，紅心 T 能分到約 32.09%，紅心 8 能分到約 31.52%。兩手都足夠跟注。',
      '沒有紅心的 T♠️8🔷 也有約 28.74%，剛好多一點。照大盲面對的這批牌直接計算，跟注平均多 0.277bb，原解卻只跟 3.7%。小盲很少推，這個低頻局面可能仍有收斂誤差。'
    ],'翻牌 QJ2，大盲三手 T8o 跟注全下比棄牌多多少 EV',()=>faces(eights,h=>callEV(suited,h)),
    '每手都把權益乘上 81bb，再扣掉你新放的 23bb。這裡還不知道轉牌是紅心還是 9。','bb'),
    step('若他多推一點 QQ，哪一手先放棄？',[
      '假設小盲拿到 QQ，每一百次有一次把 3.5bb 換成全下。翻牌 QJ2 他能有 1.818 組 QQ，推進來 0.01818 組。原來全下總共才約 0.402 組，多出來的暗三條現在占了約 4.3%。',
      '有紅心的兩手都還能比棄牌多賺 2bb 以上。T♠️8🔷 卻從多 0.277bb 變成少約 0.192bb。實戰真的想跟到最邊緣，先確認對手會不會拿強牌用這個尺寸。'
    ],'保持其他全下不變，原解與假設小盲拿 QQ 推 1% 的跟注 EV',()=>eights.flatMap(h=>
      [[boardText(h)+' 原解',callWithSets(h,0)],[boardText(h)+' QQ 推 1%',callWithSets(h,.01)]]),
    '只把小盲一小部分 QQ 從小注挪到全下。雙方都打光，沒有後面兩街的下注假設。','bb'),
  ],
});

export const shoveCallers=[nineCall,eightCall];
