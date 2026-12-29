import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';
import {round} from './short-report-study.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,blindFlop,facingCheck,left,value} from './ring-four-spot.js';

const kings=['f35-sb-bb-AhKh8h','f40-sb-bb-AhKh8h'];
const [short,deep]=kings;
const kk='KsKd',ak='AsKs',aa='AdAc';
const top=[kk,ak];
const aces=r=>r.key==='AA';
const label=id=>nodes[id].depth+'bb ';
const tenth=id=>nodes[id].depth===35?'R3.1':'R3.5';
const before=ids=>ids.flatMap(id=>{
  const flat=nodes[id].parent;
  return [flat,nodes[flat].parent];
});

const highKing=blindFlop('high-king',deep,kk,[short,...before(kings)],{
  title:'盲戰 40bb，A 高同花面上，暗三條 K 怎麼會比頂兩對少分？',
  tags:['35bb','暗三條','頂兩對','阻擋牌','同花面'],
  focusByNode:Object.fromEntries(before(kings).map((id,i)=>[id,i%2?'KK':'AA'])),
  intro:'40bb，你在小盲拿 K♠️K🔷 開到 3.5bb，大盲加到 9bb，你再加到 17bb，他跟注。翻牌 A❤️K❤️8❤️，底池 35bb，後手 23bb。你有暗三條。把手上的方塊 K 換成黑桃 A，牌力降到頂兩對，對大盲跟注範圍的權益卻從 74.96% 升到 76.12%。',
  question:'兩手都沒紅心。如果大盲已經有同花，暗三條補葫蘆的機會還多一些。頂兩對究竟少碰上了哪一手牌？',
  feedback:'大盲沒有同花。先看他能有多少 AA。桌上的 A❤️ 拿掉一張，你再拿走 A♠️，三種配法只剩一種。這張 A 讓你少遇到的，正是兩手都很難反超的最大暗三條。',
  transfer:'翻牌仍是 A❤️K❤️8❤️。你拿 K♠️K🔷，大盲亮出 A🔷A☘️。這次轉牌發 Q❤️，河牌要發哪幾張你才能分到底池？',
  resolution:'K☘️ 讓你做出四條，獨贏。還有九張紅心，發哪一張兩家都用桌面的同花平分。44 張裡一勝九平，權益是 12.5%。如果改拿 A♠️K♠️，九張平分還在，卻沒有一張能獨贏。',
  rule:'比較兩手牌，先看它們各會遇到哪些對手牌，再看每一種對局能分到多少。決定下注尺寸時，改拿同一手牌的行動 EV 來比。',
  sections:[
    {title:'三張紅心，先找誰能拿到另外兩張',paragraphs:[
      '小盲這次加到 17bb，能留下的同花手牌只有 AKs、AJs 和 KJs。大盲跟到 17bb 的同花手牌只有 AQs、AJs 和 ATs。每一手要湊到兩張紅心，都得用到 A❤️ 或 K❤️。這兩張已經在桌上了。',
      '換成 35bb，前兩次加注一樣，小盲只加到 15bb，大盲跟注，底池 31bb，後手 20bb。兩家仍然沒有同花。這次 K♠️K🔷 有 81% 權益，A♠️K♠️ 有 78.42%，暗三條又領先了。',
      '兩桌都不必怕對手已經成花。真正要查的是，翻前加到 9bb 的那一步，大盲拿 AA 做了什麼。'
    ],chart:chart('A❤️K❤️8❤️，小盲兩手牌對大盲所有翻前跟注的權益',()=>kings.flatMap(id=>
      top.map((h,i)=>[label(id)+(i?'頂兩對':'暗三條 K'),percent(dealEquity(id,h))])),
      '每次固定小盲的花色，排除大盲拿不到的牌，再依剩下的組合權重算到攤牌。')},
    {title:'大盲兩次都跟，40bb 的 AA 怎麼是 35bb 的近三倍？',paragraphs:[
      '35bb，大盲拿 AA 面對 3.5bb，約三分之一加到 9bb。其餘只跟注，這些 AA 不會出現在這個 4bet 底池。到了 40bb，大盲有 96.6% 加到 9bb。先走到這一步的 AA，面對你再加到 15bb 或 17bb 都會跟注。',
      '所以在 40bb，六種 AA 每種帶到翻牌的權重是 0.966 組。桌上的 A❤️ 先排除三種。你拿 K♠️K🔷，黑桃 A 還能配方塊 A 或梅花 A，再加上 A🔷A☘️，總共 2.898 組。',
      '你改拿 A♠️K♠️，就只剩 A🔷A☘️ 這 0.966 組。你也擋掉一些原本打得贏的牌，像 A♠️9🔷。扣完牌，大盲能拿到的牌從約 20.09 組縮到 16.91 組。分別用 AA 的組數除以這兩個總數，遇到 AA 的機會從 14.43% 降到 5.71%。'
    ],chart:mass('固定翻牌，對小盲的暗三條或頂兩對，大盲各剩多少 AA',()=>kings.flatMap(id=>
      top.map((h,i)=>[label(id)+(i?'對 AK':'對 KK'),left(id,h,aces)])),
      '35bb 每種 AA 只有 0.326 組到達。扣牌方式完全一樣，兩種小盲底牌造成的組數差距卻小得多。')},
    {title:'大盲真的有 AA，你會選哪一手？',paragraphs:[
      '固定大盲拿 A🔷A☘️。你拿 K♠️K🔷，轉牌來 K☘️ 就做出四條。河牌還得躲 A♠️。你改拿 A♠️K♠️，轉牌同樣來 K☘️，你的 K 滿 A 還輸給他的 A 滿 K。這次要再發 K🔷 才能獨贏。',
      '回到翻牌，45 張未知牌能發出 990 種轉河。拿 KK，包含 K☘️ 的有 44 種，其中一種同時發出 A♠️，所以能贏 43 種。拿 AK，只贏剩下兩張 K 一起發出的那一種。',
      '別忘了十張紅心裡任選兩張，還有 45 種轉河兩家平分。平分算一半，KK 能分到 6.62%，AK 只有 2.37%。碰上 AA，暗三條確實比較好追。',
      '轉牌 Q❤️，拿 K♠️K🔷 對 A🔷A☘️。河牌 K☘️ 讓你中四條，剩下九張紅心都讓兩人用公共牌的同花平分。四十四張裡一勝九平，equity 是 12.5%。換成 A♠️K♠️，九張平手都還在，卻沒有一張能獨贏。'
    ],chart:chart('大盲拿 A🔷A☘️，翻牌和轉牌 K☘️ 以後小盲的權益',()=>['AhKh8h','AhKh8hKc'].flatMap((b,j)=>
      top.map((h,i)=>[(j?'轉牌 ':'翻牌 ')+(i?'AK':'KK'),share(b,h,aa)])),
      '下圖先發河牌 2🔷，換一次小盲的底牌。兩手都等到了轉牌 K☘️，只有一手能用四條贏。'),
      riverStudy:{board:'AhKh8hKc',seats:['SB','BB'],hands:[top,[aa]],initial:'2d'}},
    {title:'先把 AA 拿開，再放回原來的比例',paragraphs:[
      '只做一個試算。固定 40bb，暫時拿掉大盲的 AA，其他跟注都照原來的比例發。你拿 KK 能分 86.48%，拿 AK 是 80.59%。暗三條在這批對局也比較有利。',
      '把 AA 放回去。拿 KK 時，你有 14.43% 碰到只能分 6.62% 的對局，剩下 85.57% 能分 86.48%。兩項加權後約 74.96%。拿 AK 時，只有 5.71% 會落到幾乎追不回來的那一邊，加權後還有 76.12%。',
      '這就是為什麼把對手分成有 AA 和沒有 AA 兩批，KK 在每批都贏得比較多，合起來卻輸給 AK。換回 35bb，兩手碰到 AA 的機會只有 6.97% 和 2.75%，這次差距還不足以讓兩手交換名次。'
    ],chart:chart('40bb，保留或移除大盲的 AA，小盲各能分到多少',()=>top.flatMap((h,i)=>[
      [(i?'AK':'KK')+' 原跟注範圍',percent(dealEquity(deep,h))],
      [(i?'AK':'KK')+' 拿掉 AA',against(deep,h,r=>!aces(r))]
    ]),'拿掉 AA 後，只重算其餘牌的攤牌份額。大盲沒有改打另一套翻前策略，小盲也還沒下注。')},
    {title:'回到小盲行動，誰比較常過牌？',paragraphs:[
      '40bb，大盲還沒亮牌。你拿 K♠️K🔷 有 64.1% 過牌，另 35.9% 打 3.5bb。換成 A♠️K♠️，只剩 7.7% 過牌，80.2% 打 3.5bb，還有 8.4% 打 8.75bb、3.7% 推 23bb。',
      '如果你擔心自己忘了拿 KK 過牌，先看兩個選項的 EV。打 3.5bb 約 33.243bb，過牌約 33.235bb。原解更常過牌，打小注的 EV 卻多了約 0.008bb。這麼小的差距可能有收斂誤差。'
    ],chart:chart('40bb，兩手牌各有多常過牌或打十分之一底池',()=>top.flatMap((h,i)=>
      ['X','R3.5'].map((a,j)=>[(i?'AK':'KK')+(j?' 小注':' 過牌'),rate(deep,a,h)])),
      'KK 在圖中的兩種行動合計 100%。AK 另有 12.1% 會打更大的尺寸。',['call','raise','call','raise'])},
    {title:'如果你想趁還沒多一張紅心就推呢？',paragraphs:[
      '同一手 KK，40bb 直接推的 EV 約 32.547bb，比打 3.5bb 少了近 0.70bb。頂兩對直接推卻只比打 3.5bb 少約 0.017bb。怕下一張紅心，兩手都推，主要會在暗三條這手少賺。',
      '35bb 的小盲在這張翻牌從不過牌。KK 有 25.9% 直接推，AK 有 13.6% 推。兩手改成推 20bb，損失都不到 0.04bb。這桌小盲面對 9bb，只有約 0.59% 加到 15bb。4bet 尺寸和留下來的牌都變了，沒辦法用多出的 5bb 單獨解釋。',
      '下次遇到三張同花，先查對手有沒有兩張同花色的底牌。再把會讓你幾乎沒機會贏的那手牌挑出來，看看自己的底牌讓你多常碰上它。最後才比較下注尺寸。'
    ],chart:chips('小盲改成全下，比打十分之一底池少多少 EV',()=>kings.flatMap(id=>
      top.map((h,i)=>[label(id)+(i?'AK':'KK'),round(value(id,h,tenth(id))-value(id,h,'RAI'),3)])),
      '35bb 比較推 20bb 和打 3.1bb，40bb 比較推 23bb 和打 3.5bb。每一列都固定同一桌、同一手底牌。','jam')},
  ],
});

const paired=['f35-sb-bb-AdAc8h','f40-sb-bb-AdAc8h'];
const [shortPair,deepPair]=paired;
const boat='8s8c',bigBoat='As8d';
const made=[boat,ak],pairedNames=['88','AK','A8','A9'];
const sizes=[...made,bigBoat,'As9d'];
const singleAce=r=>r.key.startsWith('A')&&!aces(r);
const turn='AdAc8h2c';

const highBoat=blindFlop('high-boat',deepPair,boat,[shortPair,...before(paired)],{
  title:'盲戰 40bb，AA8 上小葫蘆的權益，為什麼比三條低 11%？',
  tags:['35bb','葫蘆','三條','四條','後門同花','阻擋牌'],
  focusByNode:Object.fromEntries(before(paired).map((id,i)=>[id,i%2?'88':'AA'])),
  intro:'40bb，你在小盲拿 8♠️8☘️ 開到 3.5bb，大盲加到 9bb，你加到 17bb，他跟注。翻牌 A🔷A☘️8❤️，底池 35bb，後手 23bb。你現在有三張 8 帶兩張 A。這手葫蘆當然贏三條。可是對大盲的跟注範圍，你有 82.23% 權益。把底牌換成 A♠️K♠️，只剩三條 A，權益卻有 93.41%。',
  question:'拿 88 還得擔心大盲有四條 A，拿 AK 可以排除四條。把大盲的 AA 拿掉，兩手的權益就會換回來嗎？',
  feedback:'不會。假設拿掉 AA，你的 88 升到 87.12%，還是低於 AK 的 93.41%。大盲只拿一張 A 也有機會補出比你大的葫蘆。有時候他連踢腳都不用中，轉河自己發一對就夠了。',
  transfer:'翻牌 A🔷A☘️8❤️，轉牌 2☘️。大盲這次拿 9♠️9🔷，沒有 A。你拿 8♠️8☘️，河牌再發 A❤️，原本的小葫蘆變成 A 滿 8，你還贏嗎？',
  resolution:'輸了。桌上三張 A 誰都能用，大盲的 A 滿 9 比你的 A 滿 8 大。你如果拿 A♠️K♠️，這張 A❤️ 反而讓你做出四條。對手沒有 A，也值得想一遍下一張 A 幫了誰。',
  rule:'疊牌面先比現在的五張牌，再看哪幾種轉河會換掉葫蘆裡的三條。要比較兩手牌對整個範圍的權益，還得分別重算對手有一張、兩張或沒有 A 的機會。',
  sections:[
    {title:'先換回 35bb，為什麼兩手的差距還在？',paragraphs:[
      '開池和 3bet 一樣，小盲改加到 15bb，大盲跟注。翻出同一張 AA8，底池 31bb，後手 20bb。你拿 8♠️8☘️ 有 82.40% 權益，改拿 A♠️K♠️ 有 92.55%。換一個深度，還是差 10% 左右。',
      '兩桌大盲翻前都沒有拿 A8 或 88 跟到這一步。你有 88 時，唯一已經贏你的牌就是 A❤️A♠️。你拿 AK，大盲連這一手也拿不到。這是第一個差別，接著算算它能解釋多少。'
    ],chart:chart('AA8，小盲的葫蘆和三條各能分到多少底池',()=>paired.flatMap(id=>
      made.map((h,i)=>[label(id)+pairedNames[i],percent(dealEquity(id,h))])),
      '同一桌換兩次小盲底牌，各自面對能配上的大盲跟注範圍，兩家都直接發到攤牌。')},
    {title:'你拿走一張 A，還順手擋掉哪些牌？',paragraphs:[
      '回到 40bb。大盲拿 AA 有 96.6% 加到 9bb，這些牌面對 17bb 都跟注。你拿 88 時，A❤️A♠️ 這一種配法有 0.966 組，占大盲剩下 17.214 組牌的 5.61%。',
      '再看大盲只拿一張 A 的情況。他能用 A♠️，也能用 A❤️，有 4.56 組三條。你改拿 A♠️K♠️，四條消失，三條也剩下 2.28 組。大盲整個範圍縮到 14.706 組，三條的比例從 26.49% 降到 15.50%。',
      '做一次假設。你還拿著 88，先把四條移出計算，大盲其他手牌的權重不變。再把剩下的份額換算成百分比，88 的權益只有 87.12%。那超過 6% 的差距，還得看其他對局。'
    ],chart:mass('40bb，兩手小盲底牌各給大盲留下幾組四條和三條',()=>[aces,singleAce].flatMap((keep,j)=>
      made.map((h,i)=>[pairedNames[i]+(j?' 對三條':' 對四條'),left(deepPair,h,keep)])),
      '看三條那兩列。你換成 AK，大盲原本能用 A♠️ 配踢腳的組合都消失了，還能用 A❤️ 的組合則留了下來。')},
    {title:'大盲沒有 A，小葫蘆就穩了嗎？',paragraphs:[
      '把剛才拿掉的四條放回去。你拿 88，約 5.61% 會碰到完全贏不了的四條。另有 26.49% 碰到三條，你能分到 77.07%。剩下約 67.90% 對手沒有 A，你能分 91.04%。三批照各自比例加總，回到 82.23%。',
      '你拿 AK，對三條平均能分 79.38%，對沒有 A 的牌能分 95.99%。你碰上後面這批牌的機會還升到約 84.50%，合起來就有 93.41%。',
      '大盲拿 99，轉牌是 2☘️，河牌除了補 9，還有機會靠 A 反超 88。這時公牌上有三張 A，99 做成 A 葫蘆帶 9，贏過 88 的 A 葫蘆帶 8，卻輸給 AK 的四條 A。'
    ],chart:chart('40bb，分開看大盲有一張 A 和沒有 A 時的小盲權益',()=>[singleAce,r=>!r.key.startsWith('A')].flatMap((keep,j)=>
      made.map((h,i)=>[pairedNames[i]+(j?' 對無 A':' 對三條'),against(deepPair,h,keep)])),
      '每一列只和指定的那批牌比。你拿 88 時，圖外還有一手大盲的四條會把底池全部拿走。')},
    {title:'河牌只多一張 2，輸、平、贏都可能',paragraphs:[
      '現在大盲拿 A❤️9🔷。轉牌固定 2☘️，先不管兩家怎麼下注。你拿 8♠️8☘️，怕三張 9、三張 2 和最後一張 A。河牌 2🔷，你仍是三張 8 帶兩張 A，大盲卻用三張 A 帶兩張 2 超過你。',
      '你拿 A♠️K♠️，這張 2🔷 讓兩家都用三張 A 配一對 2。三張 8 也會平分，只有三張 9 讓你輸。44 張河牌裡直接贏 35 張，平分 6 張，權益是 38 除以 44，約 86.36%。',
      '把小盲的牌換成 A♠️8🔷。同樣叫葫蘆，你現在是 A 滿 8。大盲補到 A 滿 2 已經追不上了。再發一張 8 才會跟你平分。'
    ],chart:chart('轉牌 2☘️，大盲固定 A❤️9🔷，三手小盲底牌的權益',()=>[...made,bigBoat].map((h,i)=>
      [pairedNames[i],share(turn,h,'Ah9d')]),
      '下圖先固定河牌 2🔷，換過三手小盲的牌。再讓大盲改拿 99，試試最後一張牌改成 A❤️。'),
      riverStudy:{board:turn,seats:['SB','BB'],hands:[[...made,bigBoat],['Ah9d','9s9d']],initial:'2d'}},
    {title:'只換大盲的 J，這次反而想拿 88',paragraphs:[
      '回到翻牌。大盲拿 A❤️J🔷，你拿 88 有 77.07% 權益，拿黑桃 AK 有 79.55%。把大盲的方塊 J 換成 J❤️。這兩手他翻前都有一部分跟到 17bb，現在紅心 AJ 多了後門同花。',
      '桌上有 8❤️，大盲拿兩張紅心，還有十張紅心能發。只要其中一張是 K❤️，你拿 AK 就有 A 滿 K，贏他的同花。先扣掉 K❤️，剩下九張紅心，任取兩張有 36 種配法。',
      '這 36 種轉河都把 AK 原本能贏的底池交給同花。990 種裡少贏 36 種，從 79.55% 降到 75.91%。你拿 88 本來就有葫蘆，對上 A❤️J❤️ 仍有 77.07%。'
    ],chart:chart('大盲的三條能不能補花，小盲 88 和 AK 的權益怎麼變',()=>['AhJd','AhJh'].flatMap((v,j)=>
      made.map((h,i)=>[pairedNames[i]+(j?' 對紅心 AJ':' 對不同花 AJ'),share('AdAc8h',h,v)])),
      '兩次都固定大盲拿 A❤️。他需要轉牌、河牌連發紅心才有同花，小盲若有葫蘆就不怕這條路。')},
    {title:'你在小盲先打，三條和兩種葫蘆要下多大？',paragraphs:[
      '35bb 在這張 AA8，小盲所有牌都打 3.1bb。40bb 時，小盲約 64.77% 打 3.5bb，35.23% 打 8.75bb。兩個數字看起來剛好加到 100%，其實是四捨五入的結果。這桌還有約 0.0081% 過牌。',
      '你拿 8♠️8☘️ 每次都打 3.5bb。換成 A♠️8🔷，99.6% 打 3.5bb，另外 0.4% 過牌。這手本來只有 0.01 組能走到這裡，偶爾過牌不值得拿來規劃慢打。',
      '哪一手真的會用到 8.75bb？A♠️K♠️ 有 27.8% 打這一注。換成 A♠️9🔷，踢腳變小，頻率卻升到 45.4%。'
    ],chart:chart('40bb，小盲各有多常打四分之一底池',()=>sizes.map((h,i)=>
      [pairedNames[i],rate(deepPair,'R8.75',h)]),
      '兩手葫蘆都沒用這個尺寸。黑桃 AK 和黑桃 A 配方塊 9 則會打 8.75bb，剩下的時候都打 3.5bb。','raise')},
    {title:'如果把兩種葫蘆都改打 8.75bb 呢？',paragraphs:[
      '拿 88 打 3.5bb 的 EV 約 34.439bb，改打 8.75bb 剩 34.184bb，少約 0.25bb。你拿 A♠️8🔷，又有大葫蘆又擋掉四條，當下沒人能贏你，改打 8.75bb 卻少了約 0.51bb。',
      '你拿 AK 或 A9，這兩種尺寸卻只差約 0.004bb 和 0.013bb，差距小到可能受收斂誤差影響。你若把強牌都打成四分之一池，這裡比較嚴重的錯誤會出在葫蘆。',
      '從翻牌的權益看，頂踢腳的三條超過小葫蘆。從選錯尺寸的損失看，反而是葫蘆更需要你把第一注打小。這兩個問題分開算，才看得出哪個決定值得多練。'
    ],chart:chips('40bb，同一手牌從 3.5bb 改打 8.75bb，EV 少多少',()=>sizes.map((h,i)=>
      [pairedNames[i],round(value(deepPair,h,'R3.5')-value(deepPair,h,'R8.75'),3)]),
      '每一列只改小盲第一注的尺寸，後續依各自行動的原解計算。從這張圖無法單獨得知大盲會拿哪手牌棄牌。','raise')},
  ],
});

const checked=deep+'-X';
const aq='AsQs',aj='AsJs';
const kickers=[aq,aj],names=['AQ','AJ'];
const common=r=>!r.combo.includes('Qs')&&!r.combo.includes('Js');
const extraQueen=r=>r.key==='QQ'&&r.combo.includes('Qs');
const blank='AhKh8h2c';

const highKicker=blindFlop('high-kicker',checked,aq,[deep,short,...before([deep])],{
  title:'盲戰 40bb，小盲在 AK8 過牌，黑桃 AJ 的權益怎麼高過黑桃 AQ？',
  tags:['頂對','踢腳','同花面','阻擋牌','過牌後下注'],
  focusByNode:{[deep]:'QQ',[short]:'KK',[nodes[nodes[deep].parent].parent]:'QQ'},
  intro:'40bb，你在大盲拿 A♠️Q♠️。小盲開到 3.5bb，你加到 9bb，他再加到 17bb，你跟注。翻牌 A❤️K❤️8❤️，底池 35bb，後手 23bb。小盲過牌。你有頂對，對他過牌的範圍能分到 54.96%。如果拿的是 A♠️J♠️，踢腳小了一級，權益卻升到 59.83%。',
  question:'兩手都沒有紅心，也都擋不住小盲的 KK。你手上的 Q♠️ 還擋住了哪些你想遇到的牌？',
  feedback:'小盲有三種 QQ 會用到 Q♠️。其中兩種沒有紅心，想反超你的頂對並不容易，翻牌有將近三分之二會過牌。你拿黑桃 AJ，這三種都還在。拿黑桃 AQ，這三種一手也碰不到。',
  transfer:'小盲拿 Q❤️Q☘️，這次轉牌發 Q🔷。你拿 A♠️Q♠️ 有兩對，拿 A♠️J♠️ 只有一對。哪一手能靠比較多張河牌反超這副暗三條？',
  resolution:'黑桃 AJ 有三張。T♠️、T🔷、T☘️ 都讓你做出 A 高順，T❤️ 卻讓小盲成花。黑桃 AQ 用掉最後一張 Q，只能靠 A🔷 或 A☘️ 做出 A 滿 Q，贏他的 Q 滿 A。這次一對比兩對多一張能贏的河牌。',
  rule:'踢腳變大，可能把原本想遇到的弱牌擋掉。先用兩手都能遇到的同一批牌比一次，再把各自多出來的組合按對方實際過牌的頻率放回去。',
  sections:[
    {title:'這個差距是過牌以後才出現的嗎？',paragraphs:[
      '翻前遇到 17bb，大盲拿 AQs 約 8.6% 跟注，AJs 約 11.4% 跟注，其餘都直接推。現在只看選了跟注、兩張都是黑桃的這一次。',
      '還不知道小盲打不打，AQ 對他全部的 4bet 組合有 53.56% 權益，AJ 有 55.12%。兩手已經差了約 1.6%。小盲過牌後，兩手差距擴大到將近 5%。',
      '同樣是這張翻牌，35bb 小盲從不過牌。接下來只看 40bb。這桌小盲整體有約 33% 過牌，你要弄清楚他把哪些牌留在這三分之一裡。'
    ],chart:chart('固定大盲的黑桃 A，換踢腳後各能分到多少底池',()=>kickers.flatMap((h,i)=>[
      [names[i]+' 行動前',percent(facingCheck(checked,h).before)],
      [names[i]+' 過牌後',percent(dealEquity(checked,h))]
    ]),'小盲行動前，兩手比較的是各自能遇到的 4bet 組合。小盲一過牌，就要按每手牌的過牌頻率重新計算。')},
    {title:'先讓兩手頂對面對同一批牌',paragraphs:[
      '把小盲過牌的牌攤開。先扣掉你一定拿著的 A♠️，再把用到 Q♠️ 或 J♠️ 的組合都放到一旁，剩下約 4.162 組。現在你不論換上哪一張踢腳，對面都是同一批牌。',
      '在這批牌上，黑桃 AQ 的權益是 54.74%，AJ 是 53.88%。踢腳大一級，果然有些幫助。問題出在剛才放到一旁的那些牌。',
      '你決定拿 Q♠️，就能把含 J♠️ 的 JJ、KJ 放回去，合計只多約 0.036 組。你決定拿 J♠️，就能放回含 Q♠️ 的 QQ、KQ，卻多了約 0.997 組。'
    ],chart:chart('先固定小盲的過牌，再加回各自能多遇到的牌',()=>[
      ...kickers.map((h,i)=>[names[i]+' 同一批',against(checked,h,common)]),
      ...kickers.map((h,i)=>[names[i]+' 實際範圍',percent(dealEquity(checked,h))])
    ],'前兩列為了比較踢腳，把小盲用到黑桃 Q 或黑桃 J 的牌都拿掉。後兩列只扣除和你的底牌衝突的組合。')},
    {title:'同樣多一種 QQ，怎麼有的要算三倍？',paragraphs:[
      '你拿黑桃 AJ，小盲可以有 Q♠️Q☘️、Q♠️Q🔷 和 Q♠️Q❤️。翻前走到這一步，每種都有 0.606 組。若三種都用同一個過牌率，很容易低估沒有紅心的兩種。',
      '前兩手在翻牌都有 66.5% 過牌。每手用 0.606 乘上 66.5%，還有約 0.403 組。第三手拿著 Q❤️，下一張紅心就能補出最大同花，只有 21.4% 過牌，剩約 0.130 組。',
      '加起來約 0.936 組，已經占了剛才多出的 0.997 組的大部分。這三種 QQ 對你的頂對有多大威脅，還得看那張紅心。'
    ],chart:mass('大盲拿 A♠️J♠️，小盲各有幾組帶 Q♠️ 的 QQ 過牌',()=>
      ['QsQc','QsQd','QsQh'].map(combo=>[boardText(combo),left(checked,aj,r=>r.combo===combo)]),
      '三種翻前權重相同。翻牌過牌後，沒帶紅心的每一種都約是帶紅心那種的三倍。')},
    {title:'拿著 Q♠️，能少怕哪一張河牌？',paragraphs:[
      '回到兩手都能遇上的 QQ。假設你也過牌，轉牌是 2☘️。小盲有 Q🔷Q☘️ 時，你拿 A♠️J♠️ 只怕兩張 Q。你拿 A♠️Q♠️，就只怕最後的 Q❤️。',
      '讓小盲把 Q🔷 換成 Q❤️。現在你拿黑桃 AJ，除了兩張 Q，還要躲九張紅心。這十一張都讓對手反超你。你拿黑桃 AQ，仍然要躲九張紅心，但 Q 只剩一張。',
      '所以只在這兩種對局裡比，AQ 都多贏一張。換回翻牌，拿走 Q♠️ 的代價，卻是連剛才兩組常過牌、又沒有紅心的 QQ 都再也碰不到。'
    ],chart:chart('轉牌 2☘️，小盲沒有紅心或握有 Q❤️，大盲的權益',()=>['QdQc','QhQc'].flatMap((v,j)=>
      kickers.map((h,i)=>[names[i]+(j?' 對紅心 Q':' 對無紅心 QQ'),share(blank,h,v)])),
      '下圖先固定河牌 J❤️。把小盲的 Q🔷 換成 Q❤️，看看大盲拿 AJ 做成的兩對還能不能贏。'),
      riverStudy:{board:blank,seats:['BB','SB'],hands:[kickers,['QdQc','QhQc']],initial:'Jh'}},
    {title:'只拿掉這三種 QQ，夠不夠讓兩手換回來？',paragraphs:[
      '你拿黑桃 AJ，對小盲所有過牌的權益是 59.83%。剛才那三種 QQ 約占他過牌的 18.14%，你對它們能分到 84.96%。如果單獨拿掉這一批，其他牌都照原來的權重算，AJ 就只剩 54.27%。',
      '反過來看，約 18.14% 的時候能分 84.96%，其餘 81.86% 分 54.27%。用沒四捨五入的數字加權，回到 59.83%。你拿黑桃 AQ 原本就遇不到這一批，仍有 54.96%。',
      '再看小盲的暗三條 K。兩種踢腳都留下約 1.011 組 KK。你拿 AQ 時，小盲過牌的牌約有 4.197 組，KK 占 24.10%。你拿 AJ 時，分母變成 5.159 組，KK 只占 19.61%。你一張 K 都沒擋，遇到暗三條的機會卻跟著變了。'
    ],chart:chart('先保留黑桃 AQ 當對照，只改 AJ 會遇到的 QQ',()=>[
      ['AQ 原本的對手',percent(dealEquity(checked,aq))],
      ['AJ 扣三種 QQ',against(checked,aj,r=>!extraQueen(r))],
      ['AJ 原本的對手',percent(dealEquity(checked,aj))]
    ],'中間那列只移除小盲帶 Q♠️ 的三種 QQ。其他三種 QQ 仍在，小盲也沒有改變過牌策略。')},
    {title:'輪到大盲，哪一手更常免費看轉牌？',paragraphs:[
      '拿黑桃 AQ，你有 57.5% 跟著過牌，剩下 42.5% 打 3.5bb。拿黑桃 AJ，只有 2.7% 跟著過，61.9% 打 3.5bb，還有 35.4% 推 23bb。',
      '如果從發出這張翻牌算起，你拿 AQ 有 33.89% 遇到小盲過牌，再乘上自己過牌的 57.5%，約有 19.49% 兩家都過。拿 AJ 反而稍常遇到小盲過牌，約 36.21%。可是你自己很少過，兩家都過只有約 0.98%。'
    ],chart:chart('40bb，小盲已經過牌，黑桃 AQ 和 AJ 各怎麼打',()=>kickers.flatMap((h,i)=>
      ['X','R3.5','RAI'].slice(0,i?3:2).map((a,j)=>[names[i]+[' 過牌',' 打 3.5bb',' 全下'][j],rate(checked,a,h)])),
      '圖上五列都從大盲已經有機會下注算起。兩手都沒有打 8.75bb，黑桃 AQ 也沒有全下。',['call','raise','call','raise','jam'])},
    {title:'把 AJ 的全下搬到 AQ，會少賺多少？',paragraphs:[
      '你拿黑桃 AJ，打 3.5bb 的 EV 約 21.377bb，推 23bb 約 21.364bb，只差約 0.012bb。過牌也只差約 0.01bb。三個選項很近，頻率可能受收斂誤差影響。',
      '黑桃 AQ 的小注約 18.779bb，過牌約 18.746bb。這手也不用為了少打一次小注太煩惱。真正拉開差距的是全下，EV 掉到約 17.663bb，比打小注少了 1.116bb。',
      '所以你看到小盲過牌，先看看自己的踢腳擋掉多少落後頂對的口袋對。這能解釋兩手的攤牌權益為什麼不同。至於能不能直接推，還得比較全下和小注的 EV。光憑他拿 QQ 過牌，不能斷定他願意拿 QQ 跟注全下。'
    ],chart:chips('大盲原本打 3.5bb，改過牌或全下會少多少 EV',()=>kickers.flatMap((h,i)=>
      ['X','RAI'].map((a,j)=>[names[i]+(j?' 改推':' 改過牌'),round(value(checked,h,'R3.5')-value(checked,h,a),3)])),
      '兩手過牌的損失都很小，請比較另外兩列紫色的全下。圖上先相減再四捨五入。',['call','jam','call','jam'])},
  ],
});

export const ringFourHigh=[highKing,highBoat,highKicker];
