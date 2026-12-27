import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byHand} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,calls,choose} from './moved-reply-evidence.js';

const big=['ft-17312-CO-BB-R2','ft-17469-CO-BB-R2'];
const [short,cover]=big;
const labels=['大盲 7bb','大盲 16bb'];
const shove=id=>id===short?'R7':'R13';
const pairs=['AA','KK','QQ','JJ','TT','99'];

export const blindDeuces=answer('blind-deuces','2s2d',17312,big,'BB-CO','jam',
['13bb','16bb','3bet','33','44','55','77','QQ','KK'],{
  title:'CO 有 13bb 開到 2bb，大盲拿 22 常推，55 怎麼反而只跟？',
  intro:'千人賽八人決賽桌，CO 有 13bb，開到 2bb。BTN 和小盲都棄牌。你在大盲有 7bb，拿 2♠️2🔷。換到另一桌，CO 一樣拿 13bb 開到 2bb，你變成 16bb。',
  question:'平跟都只要補 1bb。7bb 大盲會把 22 和 55 都推進去，換成 16bb 還是兩手一起推嗎？',
  feedback:'大盲 16bb 拿 22 約九成推，55 卻每次平跟。往上看到 QQ，也不會直接推。先看看兩桌的加注選擇有什麼差別。',
  sections:[
    step('平跟都是補 1bb，後面卻差 6bb',[
      '兩次你已投 1bb，補 1bb 看翻牌，底池都有 5.5bb。第一桌 CO 跟你各留 11bb 和 5bb，有效後手 5bb。第二桌你有 14bb，限制兩家的是 CO 的 11bb。',
      '7bb 大盲要加注，原解只能推滿 7bb。16bb 大盲可以推到對手的 13bb，自己留 3bb，另有一個加到 5bb 的選項。第二桌只看推牌和跟注，會漏掉約 7.68% 加到 5bb 的牌。',
    ],'大盲遇到 2bb 開池，兩桌各有多少跟注和直接推？',
    ()=>[['跟注','C'],['直接推',null]].flatMap(([name,code])=>big.map((id,i)=>[
      labels[i]+' '+name,rate(id,code||shove(id)),
    ])),
    '前兩列看兩桌的跟注，後兩列看直接推。加到 5bb 的牌另計。','%',['call','call','jam','jam']),
    step('從 22 數到 99，先找出突然不推的那一手',[
      '第一桌，22 到 99 全部推到 7bb。要是 CO 跟，補 5bb，兩家爭 15.5bb。第二桌你推到 13bb，他要補 11bb 爭 27.5bb。這一次跟輸就出局，第一桌跟輸還有 6bb。',
      '大盲在第二桌拿 22、33 都經常推。到了 44，推牌卻少到不到 1%，其他都跟。55 每次只跟，77 又約四成推，99 幾乎都跟。這段口袋對沒有拿去加到 5bb。',
    ],'CO 開到 2bb，大盲把有效籌碼推完的比例',
    choose(big,labels,['22','33','44','55','77','99'],(id,h)=>rate(id,shove(id),h)),
    '7bb 大盲推完自己手上的籌碼。16bb 大盲只要推到 13bb 就能讓 CO 打光。','%','jam'),
    step('CO 開到 2bb 的牌，兩桌也不一樣',[
      '第一桌 CO 約 8.72% 開到 2bb，合計約 116 組。口袋對只有 QQ、KK、AA。你拿 22 或 55 不會擋掉這三手，兩次都可能遇到這約十八組較大的對子。',
      '第二桌 CO 開到 2bb 的牌增加到約 174 組，TT 到 AA 全在這裡。往下找到 66、77、88，分別約有 2.29、0.46 和 0.91 組。中間 99 卻是零。不能用一條從 AA 往下排的界線，猜他會開哪些對子。',
    ],'兩桌 CO 用這幾手口袋對開到 2bb 的組數',
    choose(big,labels,['66','77','88','99','TT','JJ'],(id,h)=>handCombos(nodes[id].parent,h,'R2')),
    '先算 CO 自己開池的組數。跟到 7bb 或 13bb 的範圍，還要再看一次他的選擇。',combos,'raise'),
    step('22 和 55 都能跟得起，為什麼打法不同？',[
      '只看第二桌，22 平跟比棄牌多約 0.130，推到 13bb 又比平跟多約 0.003。55 平跟比棄牌多約 0.184，推到 13bb 卻比平跟少約 0.038。兩手的全下都比棄牌好，55 還有更好的選擇。',
      '兩手在翻牌前都會遇到兩張比自己大的牌。22 碰上 A4o 要躲兩張高牌，55 碰上 A4o 卻只怕對手的一張 A 比自己大。這桌 CO 約有 9.65 組 A4o 開到 2bb。手牌換了一對，讓這些牌留下看翻牌的代價也會變。',
    ],'大盲直接推到有效籌碼，減平跟到 2bb 的獎金 EV',
    choose(big,labels,['22','33','44','55','77'],(id,h)=>gap(id,h,shove(id),'C')),
    '各列只比同一桌的兩個動作。77 在第二桌推和跟非常接近，不必硬背那四成多。',ev),
    step('AA、KK 從全跟變成一次都不跟',[
      '7bb 大盲拿 AA、KK 每次跟，QQ、JJ 卻每次推。AA 只跟比推多約 0.065 個獎金 EV 單位。大盲平跟已經能在 5.5bb 底池裡留下 5bb 有效後手。',
      '16bb 大盲拿這四手都不跟。AA、KK、QQ 全部加到 5bb，JJ 卻全部推到 13bb。加到 5bb 若被跟，底池 11.5bb，有效後手 8bb，還能在翻牌後繼續打。',
    ],'換成 AA 到 JJ，兩桌大盲各有多常只跟？',
    choose(big,labels,['AA','KK','QQ','JJ'],calls),
    '平跟次數都降到零，也不代表這些牌都改成直接全下。','%','call'),
    step('16bb 大盲加到 5bb，在哪裡開始不如跟注？',[
      '第二桌拿 AA、KK、QQ，加到 5bb 都比跟注多約 0.12 到 0.13。JJ 加到 5bb 也比平跟多約 0.084，TT 兩個選項只差約 0.0015。換成 99，反而是平跟多約 0.080。',
      '到這裡已經知道不能把 99 和 QQ 一起加到 5bb。但還有一個選項沒跟這個尺寸比過，就是推到 13bb。',
    ],'16bb 大盲加到 5bb，減平跟的獎金 EV',
    ()=>byHand(pairs,h=>gap(cover,h,'R5','C')),
    '有利可圖的加注，仍要和同手另一個加注尺寸比較。',ev),
    step('推和加到 5bb 的分界在 QQ、JJ 之間',[
      '拿 QQ，加到 5bb 比推多約 0.022。拿 JJ 則是推比加到 5bb 多約 0.014。沿著這條界線看，TT 也偏向推，KK 和 AA 都偏向加到 5bb。',
      '最後再驗一次 99。推比加到 5bb 多約 0.073，可是比平跟少約 0.007。跳過平跟，會把這手原本約 95% 都跟的牌變成全下。',
    ],'16bb 大盲推到 13bb，減加到 5bb 的獎金 EV',
    ()=>byHand(pairs,h=>gap(cover,h,'R13','R5')),
    '這張只比兩種加注。要決定有沒有必要加注，還得搭配前一張圖。',ev),
  ],
  transfer:'大盲 16bb 拿 33，算出加到 5bb 比棄牌少約 0.013。可以直接把牌丟掉嗎？',
  resolution:'33 平跟比棄牌多約 0.142，推滿又比平跟多約 0.011。原解約 97% 推到 13bb。少掉一個加注選項，不代表所有打法都不划算。',
  rule:'遇到同價開池，算完平跟要補多少，還得看翻後留下多少。先讓各種加注和平跟比，才決定要用哪個尺寸。',
});
