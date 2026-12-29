import {gap} from '../../frequency.js';
import {percent,versus,shareOf} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {holdingShares} from './joint-folds.js';
import {lesson} from './short-price-evidence.js';

const utg='d10-UTG-CO-2',lj='d10-LJ-CO-2',middle='d10-LJ-HJ-2';
const pair='x-MTTMRonlyGeneral-10.0-F-F-R2-C';
const lines=[['UTG 開',utg],['LJ 開',lj],['LJ 開、HJ 跟',pair]];
const last=[['UTG','br-d10-UTG-CO-2-RAI-F-F-F'],['LJ','br-d10-LJ-CO-2-RAI-F-F-F']];
const block=(id,h,c,v)=>+(versus(id,h,c).kept.find(k=>k.name===v)?.w??0).toFixed(3);
export const wheel=lesson('wheel','As4s',[lj,utg,pair,'c10-LJ','c10-UTG',middle,...last.map(r=>r[1])],
  ['10bb','CO','LJ','HJ','擠壓','A5s'],{
  title:'拿 A4s 可以推 10bb，HJ 多跟了 2bb，怎麼反而要棄牌？',
  intro:'每人 10bb，LJ 開到 2bb，HJ 棄牌。你在 CO 拿 A♠️4♠️，後面還有 BTN 和兩盲。現在推能贏到桌上的 4.5bb。若 HJ 平跟，底池變成 6.5bb，還要不要推？',
  question:'先把 HJ 的跟注拿掉。只換成 UTG 開同樣的 2bb，其他人都棄到你，還能用 A4s 推嗎？',
  feedback:'先換掉開池者，再固定 LJ，讓 HJ 跟進來。這兩種改動都會讓你放棄原本有利的全下，理由卻不相同。',
  focusByNode:{[middle]:'AA',[last[0][1]]:'KK',[last[1][1]]:'KK'},
  sections:[
    step('三張桌子，先把全下和棄牌比較',[
      '從 UTG 開池開始，你拿 A4s 跟注少 0.088bb，推少 0.061bb，棄牌最好。改成 LJ 開，跟注已經多 0.046bb，全下則多 0.211bb。後面還是同樣三家，現在推比跟多 0.165bb。',
      '回到你想贏的那個大底池。LJ 開、HJ 跟，原本推可以多賺的 0.211bb 變成少賺 0.282bb。平跟也救不了，跟到 2bb 比棄牌少 0.372bb。先別急著把多出的 2bb 都當成你能直接贏到的籌碼。',
    ],'CO 拿 A4s 推 10bb，和在同一桌棄牌相比',()=>lines.map(([label,id])=>[label,gap(id,'A4s','RAI','F')]),
    '第一、二列換開池的人，第二、三列只把 HJ 的棄牌換成平跟。'),
    step('把 4 換成 5，哪張桌子的決定改變？',[
      '現在你拿 A♠️5♠️。對 UTG 開池，推比棄牌多 0.11bb。這次你可以推。對 LJ 開池也可以推，但只多改善 0.032bb。',
      '多了 HJ 平跟，A5s 推仍比棄少 0.185bb。兩手都有一張 A，都會把對手的 AA 從六組減到三組。僅憑擋住 AA，分不出第一桌哪一手能推，更不能保證第三桌兩手都能推。',
    ],'同樣三桌改拿 A5s，全下相對棄牌的 EV',()=>lines.map(([label,id])=>[label,gap(id,'A5s','RAI','F')]),
    'A5s 跟注分別比棄牌少 0.046、多 0.095、少 0.332bb。三桌都沒有平跟最賺的情形。'),
    step('開得少的那一家，2bb 裡的大對子也比較多嗎？',[
      '10bb 的 UTG 約有 3.56% 開到 2bb，LJ 反而只有 2.60%。兩家都能另外選直接推。現在你已經看到 2bb，要看哪些牌真的選了這個尺寸。',
      '扣掉 A♠️4♠️，UTG 以這個價開池的牌約有 39.10 組，當中六組 KK 都在，QQ 約 3.81 組。LJ 約有 27.96 組開池，KK 只剩 2.16 組，QQ 約 1.65 組。更少開到 2bb 的 LJ 沒有按同樣比例保留這些大對子。',
    ],'只扣主角的 A4s，兩家開到 2bb 的三種大對子各有幾組？',()=>['AA','KK','QQ'].flatMap(h=>
      ['UTG','LJ'].map(p=>[p+' '+h,block('c10-'+p,'A4s','R2',h)])),
    '開池範圍按 2bb 的頻率加權。兩家拿 AA 都選這個尺寸，KK 和 QQ 的去向不同。',' 組','raise'),
    step('如果 CO 推，後面三家都棄牌',[
      '現在才輪到原本開到 2bb 的人再做決定。只扣你的 A4s，估計 UTG 棄掉約 44.46%，LJ 約 47.45%。這些是行動回來時各自棄的比例。你剛推的那一刻，還不知道 BTN 和兩盲會怎麼做。',
      'UTG 的六組 KK 都會跟注全下。LJ 也會拿那 2.16 組 KK 跟，但還有約 1.74 組 22。單挑所有願意跟的牌，A4s 對 UTG 估計分到 30.83%，對 LJ 約 33.32%。這次你既比較有機會讓 LJ 棄牌，被他跟時也能多分回一些。',
      '例如 LJ 原本開到 2bb 的 KTo，在這裡都會棄。你對他有 A 高，還是能靠全下避免他翻出 K 或 T 反超。開池者棄掉的牌不見得每手都領先你。',
    ],'後面三家棄牌後，開池者跟注時 A4s 的單挑權益',()=>last.map(([p,id])=>[p+' 跟注',percent(versus(id,'A4s','C').eq)]),
    '改用最後跟或棄的組合明細，平分各算一半。兩次決策的加權組數可能因精度略有差異。','%'),
    step('讓 HJ 跟進來，先看 AA 和 KK',[
      'LJ 開到 2bb，HJ 平跟約 1.84%。翻開 HJ 的牌看，AA 有 85.5% 平跟，KK 全部推。拿 A♠️4♠️ 擋掉一半 AA 之後，三組乘 85.5%，仍有約 2.565 組在平跟裡。',
      '這時只扣你的兩張牌，HJ 整段平跟才約 20.01 組。約每八組就有一組 AA。你還要面對本來開池的 LJ，推下去得讓更多人都棄牌才有辦法直接拿下底池。',
      '這裡數的是 HJ 第一次平跟的牌。不能把平跟都當成會棄，也不能直接認定他拿著這些牌都會跟你全下。要知道哪些人留下來，還得依序看 LJ 和 HJ 面對全下的決定。',
    ],'LJ 開池、HJ 平跟，扣掉 CO 的 A4s 後還剩哪些牌？',()=>['AA','KK','TT','ATo','KJs','QJs'].map(h=>
      [h,block(middle,'A4s','C',h)]),
    '列出六種牌，未列出的平跟牌也算在約 20.01 組裡。',' 組','call'),
    step('兩家合起來，有多常至少一家拿到 AA？',[
      '剛才分開看，HJ 的平跟裡 AA 約占 2.565 除以 20.01，也就是 12.82%。把 LJ 開到 2bb 的範圍放回來，HJ 拿 AA 的估計比例反而降到 10.37%。原因是他不能拿走已在 LJ 手裡的牌。',
      '例如你拿 A♠️4♠️，LJ 拿 A❤️A🔷，就只剩一張 A☘️，HJ 不可能再拿 AA。把所有不撞牌的搭配按 LJ 開池、HJ 跟注的比例加權，估計 LJ 拿 AA 占 8.87%。兩件事不會同時發生，合計約 19.24%。',
      '改拿 2♠️2🔷，四張 A 都還在。LJ 拿 A❤️A🔷，HJ 就可能拿 A♠️A☘️。這時把兩家各自有 AA 的比例相加，還要減掉兩人同時拿 AA 的約 0.77%，才是至少一家有 AA 的機率。',
    ],'LJ 開、HJ 跟到 2bb，換 CO 的手牌，兩家有多常拿 AA？',()=>[['A4s','As4s'],['22','2s2d']].flatMap(([label,hero])=>{
      const v=holdingShares(middle,hero,h=>h==='AA');
      return [[label+'，LJ',percent(v.opener)],[label+'，HJ',percent(v.response)],[label+'，至少一家',percent(v.either)]];
    }),'只根據兩家入池的牌和自己的底牌估計，不計前面玩家的棄牌資訊。兩人手上的牌不能重複使用。','%'),
  ],
  transfer:'若手上改成 A♠️3♠️，對 LJ 單開還推嗎？多了 HJ 跟注呢？',
  resolution:'對 LJ 單開，推多 0.116bb，跟只多 0.019bb。多了 HJ 平跟，推反而少 0.399bb，平跟也少 0.401bb，兩種入池方法都比不上棄牌。',
  rule:'把多出來的籌碼和多出來的對手一起算。先看平跟裡究竟有幾組強牌，再決定多贏 2bb 的機會值不值得冒險。',
});

const early='x-MTTMRonlyGeneral-10.0-F-R2-C-F-F-F',first='d10-UTG+1-SB-2';
const lojack='d10-UTG+1-LJ-2';
const later='x-MTTMRonlyGeneral-14.0-F-F-R2-F-F-C',single='d14-LJ-SB-2';
const button='d14-LJ-BTN-2';
const aces=['ATo','AJo','AQo'];
export const aceJack=lesson('ace-jack','AdJh',[early,first,lojack,later,single,button],
  ['小盲','UTG+1','10bb','14bb','ATo','AQo','KJs'],{
  title:'小盲拿 AJo，全下還比棄牌多賺，為什麼留下來跟？',
  intro:'每人 10bb，UTG+1 開到 2bb，LJ 跟，其他人棄牌到小盲。你拿 A🔷J❤️，桌上有 6.5bb。跟注要補 1.5bb，全下要再放 9.5bb。大盲還能跟或加注。',
  question:'如果算出全下比棄牌多 0.024bb，這手還有什麼理由不推？',
  feedback:'平跟可以多賺 0.124bb。只問推能不能贏，會漏掉有第三種選擇。把 J 換 T 或 Q，看看這個差距還在不在。',
  focusByNode:{[lojack]:'ATo',[button]:'AA',[later]:'KJs',[single]:'KJs'},
  sections:[
    step('先把 LJ 的平跟拿掉',[
      '如果 LJ 和後面幾家都棄牌，你只要面對 UTG+1 和大盲。小盲拿 ATo、AJo、AQo 全部直接推，分別比棄牌多 0.998、1.301、1.482bb。',
      '讓 LJ 平跟。三手裡，ATo 推比棄少 0.318bb，AJo 和 AQo 推都還比棄牌好。若你把三手分成一手棄和兩手推，會在後兩手一起損失 EV。',
    ],'10bb 小盲面對 UTG+1 開池，LJ 跟或不跟時，全下相對棄牌的 EV',()=>[[first,'單開'],[early,'LJ 跟']].flatMap(([id,p])=>
      aces.map(h=>[p+' '+h,gap(id,h,'RAI','F')])),
    '第二桌雖多了 2bb，還多了一位已經表明想看翻牌的玩家。全下都要再放 9.5bb。'),
    step('再把平跟加回來',[
      '小盲補 1.5bb，ATo 還是少賺 0.142bb，這手直接棄。AJo 跟注比全下多 0.1bb，AQo 也比全下多 0.061bb，兩手都改跟。',
      '只看眼前價格，補 1.5bb 之後底池有 8bb。但大盲還能加注，跟到翻牌後你也先行動。不能把 1.5 除以 8，當成只要有 18.75% 單挑權益就能跟。',
    ],'LJ 已平跟，改看小盲平跟比棄牌多賺多少',()=>aces.map(h=>[h,gap(early,h,'C','F')]),
    '比較跟注和全下時，要用同一桌、同一手。AQo 的 0.379bb 要和 0.318bb 比。'),
    step('LJ 會帶幾組更弱的 A 看翻牌？',[
      'LJ 拿 ATo 約有 42.5% 平跟開池。你拿 A🔷J❤️，擋掉三組含 A🔷 的 ATo。剩九組乘 42.5%，還有 3.825 組。真的只對他這手攤牌，你估計有 72.67% 權益。',
      '把自己的 J❤️ 換成 T❤️。剩下的 ATo 變七組搭配，約 2.975 組平跟，而且兩人點數相同。你也不再擋住對方的 J，LJ 可以有約 1.755 組 AJo 贏你踢腳。',
      '兩手都擋一張 A。LJ 在這裡拿 AA 每次都跟，所以兩邊都還要面對三組 AA。先把這三組固定，才看得出對較弱 A 的優勢差了多少。',
    ],'扣掉小盲的手牌後，LJ 的三種平跟各剩幾組？',()=>['ATo','AJo'].flatMap(h=>
      ['ATo','AJo','AA'].map(v=>['你 '+h+' 對 '+v,block(lojack,h,'C',v)])),
    '數的是 LJ 第一次跟到 2bb 的牌，不推論他遇到全下還會跟多少。',' 組','call'),
    step('把小盲移到另一張 14bb 的桌子',[
      '現在改成 LJ 開 2bb，BTN 跟。這次前面兩個位置和籌碼一起變了，不能說 10bb 和 14bb 的差別都是籌碼造成的。重新固定這桌，只比較 BTN 平跟或棄牌。',
      '你在小盲拿 KJs。若 BTN 棄牌，全下比平跟多 0.051bb。BTN 跟了，全下還是比棄牌多 0.248bb，但跟注能多 0.291bb。又遇到一手推會贏、平跟更賺的牌。',
      '換成 AJo，這次即使 BTN 跟，推仍比平跟多 0.28bb。剛才在 10bb 學到的比較方式可以照用，動作卻必須重算。',
    ],'14bb 的 LJ 開到 2bb，BTN 有沒有平跟，小盲該選推還是跟？',()=>[[single,'BTN 棄'],[later,'BTN 跟']].flatMap(([id,p])=>
      ['KJs','QJs'].map(h=>[p+' '+h,gap(id,h,'RAI','C')])),
    '這張圖以平跟為基準，正值代表推更賺，負值代表平跟更賺。BTN 先跟時，拿 QJs 兩個動作只差 0.008bb。'),
    step('跟進來的 BTN 會有幾組 AA？',[
      'BTN 面對 LJ 的 2bb，拿 AA 全部跟，KK 全部推。小盲拿 KJs 一張 A 都沒擋，BTN 可以有六組 AA。拿 AJo 只剩三組，拿 AA 則剩一組。',
      '不只 AA 變少，其他含 A 的平跟也會減少。把整段平跟都扣完牌，三種情況下 AA 各占約 15.50%、8.64%、3.17%。這些差異幫你理解兩手面對的風險，還不足以直接算出推牌的 EV，因為 LJ 和大盲也在場。',
    ],'14bb，換小盲的兩張牌，AA 占 BTN 平跟範圍的多少？',()=>['KJs','AJo','AA'].map(h=>
      ['小盲 '+h,shareOf(versus(button,h,'C'),['AA'])]),
    '分母是扣掉小盲手牌後 BTN 的全部平跟組合。還沒扣 LJ 的兩張牌。','%'),
  ],
  rule:'全下贏過棄牌時，別漏掉平跟。多一家先跟進來，先找平跟裡的強牌，再算自己還能領先多少弱踢腳。',
  transfer:'仍是 14bb，LJ 開、BTN 跟。小盲改拿 55，平跟和推值得混在一起打嗎？',
  resolution:'平跟多 0.395bb，推卻比棄少 0.127bb，兩種打法差了 0.522bb。只看 LJ 單開時，兩種打法原本只差 0.001bb。',
});
