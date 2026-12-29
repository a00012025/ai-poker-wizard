import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {chart} from '../../lesson-chart.js';
import {percent,rate} from '../core/board-measures.js';
import {chips,mass,share} from './ring-four-table.js';
import {checkedAKT} from './ring-four-checks.js';
import {against,blindFlop,facingCheck,fraction,left,value} from './ring-four-spot.js';

const [broad35,broad40]=checkedAKT;
const lines=['f35-sb-bb-AhTh5d-X','f40-sb-bb-AhTh5d-X',broad35,broad40];
const set='TsTd';
const pair=[set,'AsAc'];
const level=(id,i)=>nodes[id].depth+'bb '+(i<2?'AT5':'AKT');
const before=nodes[broad40].parent;

function legalDeals(id){
  const bb=jointDeal(id).find(seat=>seat.pos==='BB');
  return bb.rows.reduce((sum,r)=>sum+r.reach*r.available,0);
}

export const pairedDenominator=blindFlop('paired-denominator',broad40,set,[broad35,...lines.slice(0,2),before],{
  title:'盲戰 40bb，大盲拿 TT 翻出暗三條，兩家過牌的機會有多高？',
  tags:['35bb','暗三條','過牌後下注','阻擋牌','TT'],focusByNode:{[before]:'KK'},
  intro:'40bb，你在大盲拿 T♠️T🔷。小盲開到 3.5bb，你加到 9bb，再跟他的 17bb。翻牌 A❤️K🔷T☘️，底池 35bb，小盲過牌。你有暗三條。回想那張翻牌剛發出來，兩家都過牌、免費發出轉牌的機會有多高？',
  question:'小盲整體過牌約 55%，大盲遇到過牌約 46% 跟著過。乘起來約 25%。你已經知道自己的兩張牌，還能直接用這個答案嗎？',
  feedback:'要換兩個數字。你拿走兩張 T，小盲能過牌的牌變了。真的輪到你，你拿 TT 的過牌頻率也跟大盲整體不同。兩次都重算，約 23% 能免費看到轉牌。',
  transfer:'如果你拿 T♠️T🔷，小盲有 K♠️K☘️。翻牌 A❤️K🔷T☘️，轉牌先發 Q❤️，河牌哪幾張讓你至少能平分底池？',
  resolution:'T❤️ 讓你做成四條，四張 J 則都讓公共牌做成 A 高順子。44 張裡贏一張，平分四張，平均分到 3 份底池，約 6.82%。',
  rule:'有了確定的底牌，先用能和它同時出現的牌重算對手過牌率，再乘上自己這手牌的過牌率。看整體報表，只能估算兩個位置平常多常過牌。',
  sections:[
    {title:'同一張 AKT，為什麼可以有四個小盲過牌率？',paragraphs:[
      '先看小盲自己能帶到翻牌的所有牌。約 15.32 組裡有 8.36 組過牌，除起來是報表上的 54.57%。假如你坐大盲，這個數字還沒用到你手上的牌。',
      '接著讓每手小盲的牌，逐一配上所有不撞牌的大盲底牌。兩家的翻前組數相乘加權，再從所有能配成的對局裡算過牌的比例，得到 56.68%。這是在發出 AKT、還沒指定大盲底牌的時候。',
      '現在你看過自己的底牌了。T♠️T🔷 能配到 14.334 組小盲的牌，其中約 7.750 組過牌，比例是 54.07%。你若拿 A♠️A☘️，只剩 10.42 組，其中約 6.83 組過牌，比例反而增到 65.54%。'
    ],chart:chart('40bb 翻出 AKT，小盲有多常過牌',()=>[
      ['只看小盲',rate(before,'X')],['配上大盲全部牌',percent(legalDeals(broad40)/legalDeals(before))],
      ...pair.map((h,i)=>[i?'大盲固定 AA':'大盲固定 TT',facingCheck(broad40,h).chance])],
      '前兩列沒指定你的牌。第三、四列只算能配上這兩張底牌的對局。比例大不代表剩下的組數也大。','call')},
    {title:'拿走兩張 A 和拿走兩張 T，差在哪裡？',paragraphs:[
      '你拿 T♠️T🔷，小盲有兩種 AKs 能拿到頂兩對，A♠️K♠️ 和 A☘️K☘️，合計約 1.67 組。你改拿 A♠️A☘️，兩手都消失。唯一還沒出現的 A🔷，配不到已經發在桌上的 K🔷。',
      '小盲的 A9o 也從 2.376 組降到 0.792 組。這批原本就常下注，約 2.38 組裡只有約 0.145 組過牌。你擋掉很多這樣的牌，留下的範圍就比較常過牌。',
      '同時，你把兩張 T 放回去。小盲這次能有約 0.516 組 TT，裡面約 0.495 組會過牌。剛才換成 AA，多擋了一批想打的牌，又放回一手幾乎都過牌的暗三條。'
    ],chart:mass('大盲翻出三條 T 或三條 A，小盲的 AKs 還剩多少',()=>[before,broad40].flatMap((id,j)=>
      pair.map((h,i)=>[(i?'大盲 AA':'大盲 TT')+(j?' 過牌後':' 過牌前'),left(id,h,r=>r.key==='AKs','SB')])),
      'AKs 用完了，AKo 還有機會拿到。這張圖沒有把不同花的 AK 算進去。')},
    {title:'換一張翻牌，同一手 KK 可以從落後變領先',paragraphs:[
      '拿回 T♠️T🔷。40bb 的 AKT 上，小盲過牌之後仍有約 1.27 組 KK，占你能遇到的牌約 16%。你只有三條 T，對著三條 K 要怎麼追？',
      '翻牌之後還有 45 張沒出現。最後一張 T 能和其他 44 張各配一次，再扣掉對方也拿到最後一張 K 的那一次，你能贏 43 種。轉河剛好一張 Q、一張 J，有 16 種發法讓公共牌成順。',
      '所以你只分到 51 份底池，除以 990 約 5.15%。如果翻牌改成 A❤️T❤️5🔷，你還是三條 T，小盲的 KK 只剩一對。對願意先過牌的 KK，現在你能分到約 87%。',
      'A❤️K🔷T☘️，轉牌 Q❤️。大盲拿 T♠️T🔷 碰到小盲的 K♠️K☘️，河牌只有 T❤️ 能獨贏，四張 J 都會讓公共牌排出 A 高順，兩家平分。四十四張牌只拿回三份底池，約 6.8% equity。'
    ],chart:chart('大盲固定黑桃 T 和方塊 T，對小盲過牌的 KK 還有多少權益',()=>lines.map((id,i)=>[
      level(id,i),against(id,set,r=>r.key==='KK')]),
      '都是小盲開到 3.5bb、大盲加到 9bb。35bb 小盲再加到 15bb，40bb 則加到 17bb。下圖用 AKT 先發 Q❤️，試試河牌 J。'),
      riverStudy:{board:'AhKdTcQh',seats:['BB','SB'],hands:[[set],['KsKc']],initial:'Jh'}},
    {title:'小盲過牌後，你有多少次跟著過？',paragraphs:[
      '40bb 的 AKT 面對過牌，這手 TT 約 43% 過牌，57% 打 3.5bb。兩個選項的 EV 約 31.37bb 和 31.34bb。用得多的小注，EV 還稍低一點，可能有收斂誤差。',
      '換成 35bb，一樣翻出 AKT，你有 99% check back。這時小盲過牌只留下約 0.019 組能配到你手上的 TT，其中超過一半是 88。你對這批 88 已經有約 99% 的權益。若直接推 20bb，六種花色的 88 都會棄牌，留在跟注範圍裡的 KK 卻有約 0.0039 組，比其餘跟注的牌加起來還多。',
      'AT5 的方向又不同。35bb 時你有 61.9% 過牌，40bb 降到 40.8%。這一張翻牌上兩桌的小盲都沒有更大的暗三條，因為 AA 都只跟 9bb。'
    ],chart:chart('已經輪到大盲，同一手暗三條多常過牌',()=>lines.map((id,i)=>[
      level(id,i),rate(id,'X',set)]),
      '分母只算你遇到小盲過牌的那些次數。35bb 的 AKT 上，小盲很少過牌，不能把這手的 99% 套到他下注的時候。','call')},
    {title:'從翻出這三張牌開始，再乘一次',paragraphs:[
      '40bb 的 AKT，你拿這兩張 T，54.07% 遇到過牌，當中有 42.8% 也過牌。乘起來約 23.14%。沒指定你手上的牌、直接把兩段報表相乘，才是前面估的 25.05%。',
      '35bb 的 AKT 呢？你幾乎每次都跟著過，卻只有約 1.35% 會遇到對方過牌，結果只有 1.33% 兩家都過。',
      'AT5 則剛好從約 23% 降到約 4%。比較 35bb 的兩張翻牌，AKT 的 TT 比 AT5 更常 check back，兩家都過的機會卻低得多。先數出小盲給你的機會，再看你用了幾次。'
    ],chart:chart('大盲固定 T♠️T🔷，每一百次這張翻牌有幾次兩家都過牌',()=>lines.map((id,i)=>[
      level(id,i),facingCheck(id,set).through]),
      '每列先用沒四捨五入的組數算出小盲過牌率，再乘指定兩張 T 的過牌率。','call')},
  ],
});

const tables=[broad35,broad40];
const nines='9s9c';
const eight=r=>r.key==='88';
const player=id=>jointDeal(id).find(s=>s.pos==='BB').rows.find(r=>r.combo===nines);
const turn='AhKdTcAd';

export const rareCheck=blindFlop('rare-check',broad35,nines,[broad40,nodes[broad35].parent,before],{
  title:'盲戰 35bb，AKT 三張都比 99 大，怎麼一過牌你就有六成權益？',
  tags:['40bb','口袋對','過牌後下注','99','88'],
  focusByNode:{[nodes[broad35].parent]:'88',[before]:'88'},
  intro:'35bb，你在大盲拿 9♠️9☘️。小盲開到 3.5bb，你加到 9bb，再跟到 15bb。底池 31bb，兩邊各剩 20bb。翻牌 A❤️K🔷T☘️。小盲還沒動作，你的攤牌權益只有約 25%。他一過牌，你已經能分到約 60%。',
  question:'你手上的 99 還打得贏哪一手小盲經常用來過牌的牌？',
  feedback:'88。小盲過牌以後，你遇到的 88 有五成多。奇怪的是，到了 40bb 他拿 88 每次都過牌，你反而很難遇到。',
  transfer:'你拿 9♠️9☘️，小盲拿 8🔷8☘️。翻牌 A❤️K🔷T☘️，轉牌 A🔷。河牌又發一張 A，兩家都做成葫蘆，會平分嗎？',
  resolution:'你贏。三張 A 是共用的，兩手口袋對現在都能用到。你的 AAA99 大於對方的 AAA88。換成河牌 K，公共牌就是兩對配 T，口袋對的兩個點數才都被擠掉。',
  rule:'遇上對手很少選的行動，先看那個行動究竟剩下幾組。拿走其中最常見的一手重算，能看出你的權益有多少靠它撐著。',
  sections:[
    {title:'先算有幾次真的會碰到過牌',paragraphs:[
      '35bb，在這張 AKT 上，小盲整體過牌 1.26%。你拿走兩張 9，扣掉一部分 A9，小盲還有 1.428 組底牌。其中過牌的只剩約 0.0193 組，約占 1.35%。',
      '換成 40bb，小盲再加到 17bb，你跟注。他能加到這個尺寸的手牌多得多。你拿同樣兩張 9，對方有約 14.27 組來到翻牌，約 8.27 組選擇過牌。每一百次裡接近 58 次換你先決定要不要打。',
      '這次看到過牌，你的權益只從 21.06% 升到 21.90%。兩桌都看見對方過牌，手上都還是 99，為什麼只有第一桌突然贏過對方一半？'
    ],chart:chart('大盲固定黑桃和梅花 9，對手過牌前後能分到多少',()=>tables.flatMap(id=>
      [nodes[id].parent,id].map((key,j)=>[nodes[id].depth+'bb '+(j?'過牌後':'行動前'),percent(player(key).equity)])),
      '這兩個時點還沒有發轉牌。改變的是小盲哪些底牌留下來過牌。')},
    {title:'六種 88，分開乘一次過牌率',paragraphs:[
      '35bb 小盲有 0.156 組 88。平均分到每一種花色是 0.026 組。8♠️8☘️ 過牌 14.3%，留下約 0.00372 組。8♠️8🔷 只過牌 0.6%，剩下約 0.00016 組。這些組合都很少，不能先把它們四捨五入到小數點後兩位再加總。',
      '六種花色搭配全加起來，約 0.01045 組。放在 0.0193 組裡，光 88 就占 54.16%。另外還有 KK 翻出三條 K，占 20.24%。',
      '40bb 小盲拿 88 來到翻牌有 0.108 組，全部過牌。過牌的 88 比 35bb 那桌多了十倍左右，放進他的 8.27 組過牌裡，卻只占 1.31%。最常見的口袋對變成領先你的 QQ，占約 31%。'
    ],chart:chart('你拿 99，小盲過牌的牌裡有多少 88 和 KK',()=>['88','KK'].flatMap(key=>
      tables.map(id=>[nodes[id].depth+'bb '+key,percent(fraction(id,nines,r=>r.key===key))])),
      '四列都包括過牌很少的各種花色。看起來這兩個 88 的數字差得很遠，分母也從不到 0.02 組增加到八組以上。')},
    {title:'99 的六成勝率，有多少來自這些 88？',paragraphs:[
      '把 88 單獨抽出來。你的 99 對這手有約 89.44% 權益。35bb 對其餘所有過牌的牌，只剩約 25.03%。',
      '用 54.16% 乘 89.44%，再把剩下的 45.84% 乘 25.03%，加在一起才回到 59.92%。只要小盲改變 88 的打法，你剛才看到的六成就會跟著變。',
      '同樣地試一次 40bb。拿走 88，只會把你的權益從 21.90% 降到約 21%。所以第一桌很值得查對手會不會拿 88 過牌，第二桌要先問的反而是他拿 QQ 會怎麼打。'
    ],chart:chart('過牌以後，大盲 99 對 88 和其餘手牌的權益',()=>tables.flatMap(id=>
      [eight,r=>!eight(r)].map((keep,i)=>[nodes[id].depth+'bb '+(i?'對其他':'對 88'),against(id,nines,keep)])),
      '每一桌都分兩次算，一次只和小盲過牌的 88 比，一次和其餘過牌的手牌比。')},
    {title:'遇到 88 還有哪幾張河牌不能贏？',paragraphs:[
      '先翻出 A🔷，小盲亮出 8🔷8☘️。兩張 8 能讓他反超，你都數得出來。再試一次 K❤️，看看最後攤牌還會不會用到 9。',
      '現在兩家都用 A、K 兩對帶 T。三張 K 都會平分。三張 T 也一樣，改成 A、T 兩對配 K。合計六張平分，兩張輸，其他三十六張都贏。',
      '再把小盲換成他也會過牌的 K♠️K☘️。轉牌 A🔷 讓他拿到三張 K 帶兩張 A。你就算也做出葫蘆，三張 9 配兩張 A 或三張 A 配一對 9 都不夠大。'
    ],chart:chart('轉牌 A🔷，小盲的 88 和 KK 分別能讓大盲拿回多少',()=>['8d8c','KsKc'].map((h,i)=>[
      i?'99 對 KK':'99 對 88',share(turn,nines,h)]),
      '遇到 KK，河牌即使是 A，小盲也能改用三張 A 配兩張 K 贏。'),
      riverStudy:{board:turn,seats:['BB','SB'],hands:[[nines],['8d8c','KsKc']],initial:'Kh'}},
    {title:'看到快六成，可以放心推 20bb 嗎？',paragraphs:[
      '先坐到小盲。跟 20bb 爭 71bb 需要 28.17% 勝率，拿 88 對大盲全下的範圍，六種花色只有 15.41% 到 18.32%。跟注比棄牌少賺 6.99 到 9.06bb。55 到 88 每手都棄，只剩 TT、KK 和 Ax 跟注。',
      '單看小盲過牌的牌，約 0.01941 組裡有 0.00674 組跟注，占 34.71%。現在回到大盲，固定拿 9♠️9☘️。你擋掉一半 A9o，分子和分母都要扣掉約 0.00011 組。重算後，跟注率是 34.34%。',
      '接著用小盲跟注的每一組牌算到河牌，99 的勝率只剩 3.44%。小盲棄牌的 65.66%，你直接贏 31bb。他跟注的 34.34%，你平均只能從 71bb 裡拿回約 2.44bb，扣掉自己投入的 20bb，平均虧 17.56bb。兩邊加權，這次全下的 EV 約 14.33bb。',
      '和解裡的四個選項比較。直接推確實是 14.33bb，過牌約 16.02bb，打 3.1bb 和 7.75bb 都在 16.5bb 左右。翻牌看到的六成勝率，大半來自小盲願意過牌、卻不肯跟注全下的 88。',
      '過牌出現約 47%，EV 卻比兩個小注低約半個大盲。小盲很少會走到這個局面，幾種行動的頻率和 EV 排序也沒對齊，得留意收斂程度。別因為這手 99 看起來還不錯，就把同一種打法套到所有小盲過牌的 AKT。'
    ],chart:chips('35bb 小盲過牌後，黑桃、梅花 99 的四個選項',()=>[
      ['過牌','X'],['打 3.1','R3.1'],['打 7.75','R7.75'],['推 20','RAI'],
    ].map(([label,code])=>[label,value(broad35,nines,code)]),
      '這四個 EV 都是輪到你以後才開始算。打光並不保證能拿到對小盲整個過牌範圍的六成。',['call','raise','raise','jam'])},
  ],
});
