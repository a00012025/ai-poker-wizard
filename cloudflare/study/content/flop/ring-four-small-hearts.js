import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealEquity,rate,percent} from '../core/board-measures.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,blindFlop,left,value} from './ring-four-spot.js';

const small='f35-sb-bb-AhTh5d';
const deep='f40-sb-bb-AhTh5d';
const kings=['KsKc','KhKc'];
const bb=nodes[small].parent;
const label=i=>i?'紅心 K':'黑桃 K';
const turn='AhTh5dQh';

export const backdoorKing=blindFlop('backdoor-king',small,kings[1],[deep,bb,nodes[bb].parent],{
  title:'盲戰 35bb，AT5 上的 KK，拿到紅心 K 怎麼反而少打？',
  tags:['40bb','後門花','阻擋牌','過牌'],focusByNode:{[bb]:'A6o'},
  intro:'35bb，你在小盲拿 K❤️K☘️ 開到 3.5bb。大盲加到 9bb，你 4bet 到 15bb，他跟注。翻牌 A❤️T❤️5🔷，底池 31bb，你還有 20bb。如果要在過牌和下注 3.1bb 之間選一個，你會不會因為有張紅心 K，更想打這個小注？',
  question:'你手上的 K❤️ 擋到大盲哪幾組同花聽牌？',
  feedback:'一組都沒擋到。這一桌大盲能跟到 15bb 的同花牌只有 AQs，紅心 A 已經在桌上。你擋到的是對方一部分後門花，自己也有機會靠兩張紅心反超頂對。',
  transfer:'你拿 K❤️K☘️，桌上 A❤️T❤️5🔷Q❤️。如果大盲的底牌從 A♠️6❤️ 換成 A☘️A🔷，河牌 5❤️ 還能讓你贏嗎？',
  resolution:'不能。你還是做成 A 高同花，但桌上兩張 5 讓大盲做成三張 A 帶兩張 5 的葫蘆。要靠紅心反超，這張會疊到公共牌的 5 得先扣掉。',
  rule:'手上有一張和牌面同花色的高牌時，先看對手能不能有兩張同花底牌。再看自己多了多少反超機會，最後比較下注和過牌的 EV 差距，分清楚哪個選擇錯得比較多。',
  sections:[
    {title:'手上的牌變好了，過牌也跟著變好',paragraphs:[
      '先把 K☘️ 留著，只換另外一張。你拿 K♠️K☘️，對大盲翻前跟注的權益是 38.37%。換成 K❤️K☘️ 後增到 41.90%。',
      '這兩手牌在原解裡都只用兩個選項，過牌或打 3.1bb。你拿黑桃 K 時打小注 68.6%，換成紅心 K 只打 54.4%。就算你有時會把 KK 歸在同一類牌，這兩個百分比的差距也不小。',
      '先把這個差別記下來。想知道照著同一種方式打，究竟會少賺多少，還得把兩個行動的 EV 列出來。'
    ],chart:chart('同一張 A❤️T❤️5🔷，小盲 KK 的權益和小注頻率',()=>[
      ...kings.map((h,i)=>[label(i)+' 權益',percent(dealEquity(small,h))]),
      ...kings.map((h,i)=>[label(i)+' 小注',rate(small,'R3.1',h)])],
      '前兩列把雙方手牌配成合法組合，計算小盲的攤牌權益。後兩列看指定兩張 K 的下注決定。',[null,null,'raise','raise'])},
    {title:'桌上的 A❤️ 先擋掉了什麼？',paragraphs:[
      '大盲的四種 AQs 約有 0.52 組跟到 15bb。翻牌用了紅心 A，剩下約 0.39 組，沒有一手是兩張紅心。他的 AJs 若加到 9bb，遇到 15bb 都直接推。再找其他同花牌，也沒有兩張紅心能跟到這裡。',
      '拿 K♠️K☘️ 時，對手還有 K❤️9♠️、K❤️5☘️、K❤️4🔷 之類的後門花。你改拿 K❤️K☘️，這些牌消失，有些帶 K♠️ 的組合又回來了。',
      '兩次大盲可以配給你的全部手牌都約有 12.71 組。裡面帶一張紅心的，從約 3.77 組降到 3.59 組。別忘了你自己也能用紅心 K 追後門花，這個改變會影響到對方連一張紅心都沒有的牌。'
    ],chart:mass('扣掉小盲的 KK，大盲的手牌能有幾張紅心',()=>[2,1].flatMap(n=>
      kings.map((h,i)=>[label(i)+' 對'+(n===2?'兩張':'一張'),left(small,h,r=>r.combo.split('h').length===n+1)])),
      '兩種 KK 都沒有擋到真正的同花聽牌。只有一張紅心的牌要連發兩張紅心才會成花。')},
    {title:'如果大盲亮出 A♠️6❤️，先發一張 Q❤️',paragraphs:[
      '你拿兩張黑色的 K。大盲現在有頂對，河牌來一張 J，你就能排出最大順。但是 J❤️ 會讓對方成花，所以只剩三張 J 能贏。兩張 K 也是同樣的道理，K❤️ 讓對方成花，只有 K🔷 能贏。',
      '改拿 K❤️K☘️。剩餘的八張紅心都能贏，當中 J❤️ 還讓你做成皇家同花順。另外三張 J 和剩下的兩張 K 也能贏。光是這一張轉牌，兩手 KK 就差了九張能反超的河牌。',
      '這只是其中一張轉牌。回到翻牌，你拿兩張黑色 K 對這手 A6 有 9.49% 權益，換成帶紅心 K 還是只有 13.94%。不能預先把那張 Q❤️ 當成已經發出來。'
    ],chart:chart('大盲固定拿 A♠️6❤️，KK 在翻牌和轉牌各有多少權益',()=>[nodes[small].board,turn].flatMap((b,j)=>
      kings.map((h,i)=>[label(i)+(j?' 轉牌':' 翻牌'),share(b,h,'As6h')])),
      '先選河牌 J❤️。大盲的 6❤️ 這次能不能成花？再把小盲的黑桃 K 換成紅心 K。最後可以讓大盲改拿 AA，看看 5❤️ 的差別。'),
      riverStudy:{board:turn,seats:['SB','BB'],hands:[kings,['As6h','AcAd']],initial:'Jh'}},
    {title:'如果忘了換花色，EV 差多少？',paragraphs:[
      '在實際的翻牌決定，黑桃 K 這手打 3.1bb 的 EV 比過牌高約 0.0008bb。你拿紅心 K，換成過牌高約 0.0023bb。這麼小的 EV 差可能有收斂誤差，紅心 K 這手較常打小注，過牌的 EV 卻略高。',
      '比較有用的檢查，是你有沒有拿這手牌直接推 20bb。紅心 K 那手推的 EV 約 4.96bb，過牌約 6.42bb。這次差約 1.47bb，比你把小注和過牌的比例記反大得多。',
      '大盲能拿到的手牌裡，約一半帶 A，你沒有一張 A 能擋掉這批牌。看到紅心 K 的好處就想把底池打到最大，會忽略對方仍然有很多牌領先你。'
    ],chart:chips('小盲兩種 KK，過牌和下注 3.1bb 的 EV',()=>kings.flatMap((h,i)=>
      ['X','R3.1'].map((a,j)=>[label(i)+(j?' 小注':' 過牌'),value(small,h,a)])),
      '同一手牌的兩個選項只差幾個千分之一個大盲。兩手牌彼此的 EV 差距，不能當成你選錯行動的損失。',['call','raise','call','raise'])},
    {title:'40bb 也把同一張紅心 K 換一次',paragraphs:[
      '這次小盲加到 17bb，大盲跟注。翻牌還是 AT5，底池 35bb，後手 23bb。小注一樣只打十分之一底池，也就是 3.5bb。',
      '黑桃 K 和梅花 K 這手打小注 89.2%，紅心 K 和梅花 K 打 82.4%。兩手都比 35bb 更常打，換花色還是同一個方向。這次小注的 EV 各比過牌高約 0.07bb 和 0.06bb。',
      '回頭看你自己的手牌。要是忘了 35bb 帶紅心的 KK 應該混多少小注，從 EV 看不值得糾結。要是以為自己已經有堅果同花聽牌，直接把 20bb 都推進去，就該先練習數清楚還差幾張紅心。'
    ],chart:chart('同一張 AT5，兩桌都用一成底池的小注',()=>[small,deep].flatMap((id,j)=>
      kings.map((h,i)=>[nodes[id].depth+'bb '+label(i),rate(id,j?'R3.5':'R3.1',h)])),
      '翻前 4bet 的大小跟兩邊留下的牌都一起改變。兩桌在這張翻牌的差異，不能推廣到所有 A 高翻牌。','raise')},
  ],
});

const topTwo=['AsTc','TsTc'];
const pair=i=>i?'TT':'AT';
const monsters=r=>['AA','TT','ATo','ATs'].includes(r.key);
const more=r=>monsters(r)||r.key==='A9o';
const lowDiamond='AhTh5d2d';

export const similarEquity=blindFlop('similar-equity',deep,topTwo[0],
  [small,nodes[deep].parent,bb],{
  title:'盲戰 40bb，AT5 上的頂兩對和暗三條，怎麼剛好都能分到八成？',
  tags:['35bb','頂兩對','暗三條','小注','ATo'],
  intro:'40bb，你在小盲拿 A♠️T☘️ 開到 3.5bb。大盲加到 9bb，你加到 17bb，他跟。翻牌 A❤️T❤️5🔷，底池 35bb，剩 23bb。把手上的 A♠️ 換成 T♠️，你從頂兩對變成暗三條。願意換嗎？',
  question:'面對大盲所有跟到 17bb 的牌，換成三條會多出多少攤牌權益？',
  feedback:'反而少約 0.19 個百分點。你拿 TT 確實能贏對方的 AT，卻也放回了一張 A，大盲有更多 AA 能做成最大的暗三條。先別急著比較下注，沿著這張 A 一步步算。',
  transfer:'你拿 A♠️T☘️，大盲拿 A🔷T🔷，兩家都是頂兩對。翻牌還是 A❤️T❤️5🔷。如果轉牌先發 5❤️，河牌你還有機會獨贏嗎？',
  resolution:'沒有。轉牌沒來方塊，對手最多只能湊到四張方塊。你們兩個手上的 A 和 T 都不是紅心，河牌即使再發紅心，兩家也都沒辦法成花。剩下四十四張全部平分。',
  rule:'比較兩手強牌，先看一手換成另一手後，多放回幾組能贏你的牌。再問願意跟注的較弱牌夠不夠多，最後把原解的下注頻率和 EV 分開比較。',
  sections:[
    {title:'權益同樣約八成，小注頻率卻差了 32.6 個百分點',paragraphs:[
      '你拿 A♠️T☘️，權益是 80.26%。換成 T♠️T☘️，剩下 80.07%。這個數字都已經按你的兩張底牌扣掉大盲不能有的組合，兩手看到的對手牌會不同。',
      '現在打開小盲在這一張翻牌的決定。AT 有 98.7% 會打 3.5bb，TT 只有 66.1%。兩手都很強，TT 卻還有約三分之一先過牌。比較打小注和過牌的 EV，AT 打小注多約 0.057bb，TT 多約 0.064bb。兩手的下注頻率雖然差很多，改成過牌的代價卻很接近。',
      '實戰你如果想到「暗三條比兩對大，所以三條更該打」，這裡就有一個例外。第一個值得檢查的是你把 A♠️ 放回去以後，對手手上多了什麼。'
    ],chart:chart('40bb 的 AT5，小盲兩手牌的權益與小注頻率',()=>[
      ...topTwo.map((h,i)=>[pair(i)+' 權益',percent(dealEquity(deep,h))]),
      ...topTwo.map((h,i)=>[pair(i)+' 小注',rate(deep,'R3.5',h)])],
      'AT 指黑桃 A 和梅花 T，TT 指黑桃 T 和梅花 T。兩手的下注都是一成底池。',[null,null,'raise','raise'])},
    {title:'你拿了兩張 T，大盲才沒有 TT',paragraphs:[
      '桌上的 A❤️ 擋掉一半 AA，大盲還有約 2.90 組。你拿 A♠️，剩下的 AA 只能是 A🔷A☘️，分到約 0.97 組。大盲的 TT 也被你擋到，只剩 T♠️T🔷，約 0.67 組。',
      '你改拿 T♠️T☘️。大盲這次連一種 TT 都湊不出來，AA 卻從一種回到三種。這樣算完，能贏你三條的牌反而比能贏你兩對的牌多。',
      '再除以各自能遇到的整個範圍。你拿 AT，大盲有約 14.92 組牌，兩種暗三條占 10.95%。你拿 TT，他有 17.32 組，光是 AA 就占 16.73%。'
    ],chart:mass('小盲拿 AT 或 TT，大盲還能拿幾組 AA 和 TT',()=>['AA','TT'].flatMap(key=>
      topTwo.map((h,i)=>[pair(i)+' 對 '+key,left(deep,h,r=>r.key===key)])),
      '大盲的 55 沒有先加到 9bb。這裡也不會遇到順子或同花。')},
    {title:'先假設大盲只拿兩對以上跟注',paragraphs:[
      '你打小注，假設大盲只用 AA、TT 和 AT 跟，不加注，接下來也不再下注。你拿 AT，只能贏他一小部分底池，因為大多數時候撞到暗三條，其餘時候大多平分。你拿 TT，贏得了他的 AT，卻又常常撞上 AA。',
      '把這些牌各自發完轉河。你拿 AT 被跟注後的權益只有約 17%，拿 TT 也只有約 16%。看起來和剛才兩手都有八成差很多，因為我們假設大盲會棄掉所有落後的頂對。',
      '現在只多留 A9o。你拿 AT 時有 2.10 組 A9o 能跟，你拿 TT 時更多，有 3.15 組。這批牌都很難反超你。光是把它們加回來，你的兩手牌被跟注時就都能分到五成半左右。'
    ],chart:chart('小盲打 3.5bb，假設大盲願意跟哪些牌',()=>[monsters,more].flatMap((keep,i)=>
      topTwo.map((h,j)=>[pair(j)+(i?' 加 A9o':' 對兩對以上'),against(deep,h,keep)])),
      '對每種假設，只算被跟注時的攤牌權益。沒算對手棄牌帶來的收益，也沒有把這兩種假設定為原解。')},
    {title:'兩個人都拿 AT，還有誰能獨贏？',paragraphs:[
      '回到你拿 A♠️T☘️。桌面已經用掉 A❤️ 和 T❤️，所以對方的 A 只剩方塊和梅花，T 只剩黑桃和方塊。四種搭配剛好只有 A🔷T🔷 能追後門花。',
      '桌上有 5🔷，對方再拿走兩張方塊。剩餘十張方塊裡任取兩張有 45 種。這些轉河全都讓他獨贏，另外 945 種你們才平分。你分到的權益是 945 除以 990 再除以二，約 47.73%。',
      '但大盲拿 A🔷T🔷 的權重只有 0.026 組，另外三種合計 0.648 組。把四種 AT 放在一起看，你還是能分到約 49.91%。'
    ],chart:chart('小盲拿固定的 AT，大盲用哪兩種 AT 跟到翻牌',()=>['AdTd','AdTs'].flatMap((h,i)=>
      [nodes[deep].board,lowDiamond].map((b,j)=>[(i?'不同花':'方塊')+(j?' 轉牌':' 翻牌'),share(b,topTwo[0],h)])),
      '下圖先發出 2🔷。若大盲拿兩張方塊，九張方塊都讓他獨贏。把他的 T 換成黑桃，這些河牌就全都平分。'),
      riverStudy:{board:lowDiamond,seats:['SB','BB'],hands:[['AsTc'],['AdTd','AdTs']],initial:'Kd'}},
    {title:'坐回 35bb，先過牌的次數換誰比較多？',paragraphs:[
      '小盲這次加到 15bb，大盲跟注。底池變成 31bb，後手 20bb。原本幾乎每次都打的 A♠️T☘️，現在只打 43.2% 的 3.1bb 小注，連 T♠️T☘️ 的 51.6% 都比它高。',
      '先看你的底牌有沒有讓你遇到不同的牌。35bb 大盲的 AA 本來就比較少。你拿 TT，大盲能贏你的只有約 0.98 組 AA，占 9.12%。你拿 AT 時，大盲的 AA 和 TT 合計占 9.29%。這一桌暗三條終於比較不怕遇到更大的牌。',
      '不過 35bb 這手 AT 過牌和下注的 EV 相差約 0.007bb，TT 也只差約 0.014bb，可能有收斂誤差。值得帶回實戰的是先看大盲有多少 AA 跟到翻牌，再看 A9 這樣的頂對能不能留下來。'
    ],chart:chart('同一手牌換個深度，AT 和 TT 各有多常打一成底池',()=>[small,deep].flatMap((id,j)=>
      topTwo.map((h,i)=>[nodes[id].depth+'bb '+pair(i),rate(id,j?'R3.5':'R3.1',h)])),
      '深度和 4bet 尺寸一起變動。兩張底牌會同時擋掉你想留下的頂對和你不想遇到的暗三條。','raise')},
  ],
});
