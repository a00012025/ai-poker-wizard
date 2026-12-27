import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {callAudit} from '../all-in-arithmetic.js';
import {rate,round} from '../turn/seated-evidence.js';
import {step} from './ring-single-study.js';

const pair=tail=>['lj','hj'].map(s=>'srp35-'+s+'-bb-'+tail+'-vs-RAI');
const ids=[...pair('7h5d4c-vs-R1p95-vs-R7p35'),...pair('9h7h3d-X-vs-R3p25-vs-R7p35')];
const [sevenLJ,sevenHJ,nineLJ,nineHJ]=ids;
const labels=['754，LJ','754，HJ','973，對 LJ','973，對 HJ'];
const example=(id,h)=>callAudit(id).rows.find(r=>r.combo===h);

// Each row compares the same caller, holding and all-in decision.
export function priceRows(cases){
  return cases.flatMap(([id,h])=>{
    const {shown,reported}=example(id,h);
    return [[boardText(h)+' 牌桌試算',round(shown,4)],[boardText(h)+' 原解',round(reported,4)]];
  });
}

const byTable=measure=>ids.map((id,i)=>[labels[i],measure(callAudit(id).rows)]);
const opposite=r=>r.shown*r.reported<0;
const largest=rows=>rows.filter(opposite).reduce((a,r)=>r.reported<a.reported?r:a);
const kickers=[[sevenLJ,'Kd8d'],[sevenHJ,'As8c'],[nineLJ,'Jd9c'],[nineHJ,'Jd9c']];

export const lastPrice=dealLesson(sevenLJ,'Kd8d',ids.slice(1),{
  id:'middle-deep-last-price',holding:'Kd8d',
  focusByNode:{[sevenHJ]:'A8o',[nineLJ]:'J9o',[nineHJ]:'J9o'},
  tags:['Chip EV','35bb','SRP','LJ','HJ','BB','754','973','K8s','Q9s','全下','跟注門檻'],
  title:'跟注算出賺 0.026bb，原解卻微虧？從 K8 驗算到四桌的 1,025 筆手牌',
  intro:'35bb，你在 LJ 拿 K🔷8🔷 開到 2.2bb，大盲跟。翻牌 7❤️5🔷4☘️，底池 5.9bb。大盲領打 1.95bb，你加到 7.35bb，他推到 32.8bb。你要補 25.45bb，跟完底池有 71.5bb。',
  question:'你對大盲全下的牌有約 35.6306% 權益。自己算跟注應該略賺，為什麼原解顯示比棄牌少約 0.003bb？',
  feedback:'兩個結果都能重算。只要把權益乘上牌桌顯示的最後底池，再扣掉跟注額，這手就略賺。原解的跟注 EV 卻吻合另一組金額。先保留你真的看到的價格，再查這個差距會不會改變打法。',
  transfer:'換到 9❤️7❤️3🔷，你是大盲，拿 J🔷9☘️，對 LJ 的全下有約 35.6340% 權益。如果只看到四捨五入的 35.63%，足夠判斷原解的跟注 EV 有沒有高過棄牌嗎？',
  resolution:'不夠。這批回傳 EV 對應的打平點約 35.6346%。J🔷9☘️ 在它下方一點點，原解跟注約少 0.00043bb。只看百分比的小數點後兩位，這個差距就消失了。',
  rule:'全下先按眼前底池和還差多少算。遇到驗算不合，把原解和試算並排，找出差距的大小、方向和影響的手牌。接近零的地方先保留彈性，別因此改動牌局金額。',
  sections:[
    step('先照牌桌算一次',[
      '本來的 5.9bb，加上大盲這一輪放的 32.8bb 和你放的 7.35bb，現在是 46.05bb。你還差 25.45bb，跟完正好 71.5bb。前面的 1.95bb 已經算進大盲的全下。',
      '把你拿到的平均底池份額，也就是攤牌權益，乘上 71.5bb。這手用明細裡的精確權益算，平均能分回約 25.47586bb，扣掉 25.45bb 約賺 0.02586bb。原解的跟注 EV 減去棄牌 EV，卻是負 0.00288bb。',
      '把手牌改成 K❤️8❤️，兩種算法都賺。牌桌試算約 0.12849bb，原解約 0.10003bb。這次雖然沒變號，兩個數字還是差了約 0.03bb。'
    ],'754，LJ 兩組 K8 的跟注 EV',()=>priceRows([[sevenLJ,'Kd8d'],[sevenLJ,'Kh8h']]),
      '兩種算法都從面對全下時開始，跟注和棄牌相比。權益已把平分的底池折半。','bb'),
    step('找另一種走到相同價格的打法',[
      '第一張翻牌是 7❤️5🔷4☘️。大盲先打，開池者加到 7.35bb，大盲推。開池者有兩個位置可以比，一桌 LJ，一桌 HJ。',
      '另一張翻牌是 9❤️7❤️3🔷。大盲過牌，開池者打 3.25bb，大盲加到 7.35bb，開池者推。這次輪到大盲跟或棄，對手同樣分 LJ 和 HJ。四桌最後都差 25.45bb。',
      '只取能同時查到原解行動 EV 和精確權益的花色組合，每桌每組算一筆。加起來是 1,025 筆。同一手在兩桌各出現一次，就算兩筆。'
    ],'四個跟注決定，各有幾筆可以逐手驗算？',()=>byTable(rs=>rs.length),
      '754 標跟注的開池者，973 標大盲面對的開池者。這裡沒有按照每手出現的頻率加權。',' 筆'),
    step('如果只是少扣一筆固定的籌碼呢？',[
      '先拿每手的原解跟注 EV 減去牌桌試算。若只是一邊多扣了固定的 0.03bb，每手應該都差同一個數字，方向也得一樣。',
      '看 LJ 的 754，J❤️T❤️ 原解比試算低約 0.048bb，8♠️8☘️ 卻高約 0.044bb。換成 973 上的大盲，6♠️6🔷 原解偏低，7♠️3♠️ 又偏高。',
      '這些手牌有一個共同規律。攤牌權益低於一半的牌，原解都較低。權益超過一半，方向就反過來了。'
    ],'同樣面對全下，原解減去牌桌試算',()=>[
      [sevenLJ,'JhTh'],[sevenLJ,'8s8c'],[nineLJ,'6s6d'],[nineLJ,'7s3s']
    ].map(([id,h])=>{
      const r=example(id,h);
      return [(id===sevenLJ?'754 ':'973 ')+boardText(h),round(r.reported-r.shown,4)];
    }),'只改跟注額，無法解釋同一桌出現正負兩種差值。這四手的開池者都是 LJ。','bb'),
    step('把最後底池和跟注額分開驗算',[
      '攤牌權益每多十個百分點，按 71.5bb 的底池算，跟注 EV 應該多 7.15bb。沿著這四桌的原解比較，同樣多十個百分點，增加的卻約是 7.17bb。',
      '試著用 71.7bb 乘上每手的權益，再減去 25.55bb。四桌 1,025 筆，這樣重算和原解相差最多約 0.000017bb。換句話說，比牌桌試算多算 0.2bb 的底池，同時多扣 0.1bb，剛好在一半權益時抵消。',
      '71.7bb 和 25.55bb 是從回傳數字反推的。為什麼會吻合，現有資料還無法確定。牌桌和回放仍是推到 32.8bb、要補 25.45bb，不能把反推的數字當成實際下注。'
    ],'沿用牌桌金額，每桌相差最多的一筆有多遠？',()=>byTable(rs=>round(Math.max(...rs.map(r=>Math.abs(r.reported-r.shown))),4)),
      '圖上取差距的絕對值。這個比較只涵蓋四個指定的全下決定。','bb'),
    step('只有很窄的一段權益會讓答案變號',[
      '按牌桌，25.45bb 除以 71.5bb，打平點約 35.5944%。按剛才反推的金額，25.55bb 除以 71.7bb，打平點約 35.6346%。兩者只相差約 0.0402 個百分點。',
      '回到 973，大盲面對 LJ。Q🔷9☘️ 兩邊都低於門檻，Q☘️9☘️ 則都略高。每一手的兩種算法雖然都相差約 0.03bb，還不至於一邊賺、一邊虧。',
      '換成 J🔷9☘️，權益約 35.6340%，剛好在兩個門檻之間。照牌桌算約賺 0.0283bb，原解卻比棄牌少不到 0.001bb。'
    ],'973，大盲三手頂對分別對上 LJ 的全下',()=>priceRows(['Qd9c','Qc9c','Jd9c'].map(h=>[nineLJ,h])),
      '兩列相鄰的數字比的是同一手。要看的是每手有沒有跨過零。','bb'),
    step('四桌加起來只有 19 筆變號',[
      '754 的兩桌各有 2 筆和 8 筆。LJ 是 K🔷8🔷 和 K☘️8☘️，HJ 則集中在 A8。973 的兩桌各有 5 筆和 4 筆，包括剛才的 J🔷9☘️。',
      '這 19 筆全是牌桌試算略賺、原解略虧。沒有一筆反過來。也有許多手牌兩種計算差得比這些例子更多，卻因為離打平點很遠，根本不會影響選擇。',
      '這裡不能把 19 除以 1,025 當成實戰會遇到的機率。還得看每手原先多常走到全下，連四個情境本身出現的次數也會不同。'
    ],'跟注 EV 一正一負的筆數',()=>byTable(rs=>rs.filter(opposite).length),
      '只計兩邊一正一負的手牌。差額很小、兩邊都賺或都虧的牌不算。',' 筆'),
    step('真照牌桌試算跟了，原解最多差多少？',[
      '在這 19 筆裡，挑出每桌原解最不想跟的一手。差最多的是 HJ 在 754 拿 A♠️8☘️。按牌桌幾乎剛好打平，原解是跟注比棄牌少 0.0286bb。',
      '對照一下，LJ 在 754 拿 K♠️8♠️ 跟錯會少約 1.87bb。大盲在 973 拿 6♠️6🔷 面對 LJ，跟錯會少約 5.23bb。這兩手都不在剛才的 19 筆裡。',
      '復盤時可以先把會明顯少賺的跟注挑出來。等這些手牌有把握了，再回來看極接近打平的花色。'
    ],'每桌只看變號的牌，按原解跟錯最多會少賺多少？',()=>ids.map((id,i)=>{
      const row=largest(callAudit(id).rows);
      return [labels[i]+' '+boardText(row.combo),round(-row.reported,4)];
    }),'用原解裡的棄牌 EV 減跟注 EV。這些數字沒有乘上各自出現的機率。','bb'),
    step('最後才回頭看跟注頻率',[
      '這手 K🔷8🔷 在 LJ 有約 27% 跟注，HJ 的 A♠️8☘️ 卻只有約 0.2%。再換到 973，大盲拿 J🔷9☘️，對 LJ 約 36% 跟，對 HJ 約 43% 跟。',
      '每一手都接近兩種算法分開的地方。光看頻率，容易把幾乎都棄和三成多跟當成截然不同的難題。把 EV 一起放回來，才知道這幾手選錯一次，代價其實都不到 0.03bb。'
    ],'四手接近打平的牌，原解有多常跟？',()=>kickers.map(([id,h],i)=>[
      labels[i]+' '+boardText(h),rate(id,h,'C')
    ]),'最後兩列固定大盲的同一手 J9，只換開池者的位置。','%','call')
  ]
});
