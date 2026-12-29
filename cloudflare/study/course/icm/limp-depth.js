import {versus} from '../../content/core/defence-ranges.js';
import {comparison} from '../../lesson-comparison.js';
import {defence,depthGuide,opening} from './native-depth.js';
import {range,share,handsTable} from './comparison.js';

const games=[25,50].flatMap(d=>[3,4].map(i=>({
  sb:opening(d,'SB')[i],
  iso:defence(d,'SB','C')[i],
  raised:defence(d,'SB',d===50?'R2p5':'R3')[i],
})));
const sb=games.map(g=>g.sb),iso=games.map(g=>g.iso);
const raised=games.map(g=>g.raised),back=iso.map(k=>k+'-R3');
const labels=['25bb · 16%','25bb · 15.2%','50bb · 16%','50bb · 15.2%'];
const last=ids=>[ids[1],ids[3]];
const replies=back.map((id,i)=>id+'-R'+['6','7p5','12','12'][i]);
const jams=[back[0]+'-R25',back[1]+'-R25',back[3]+'-R50'];
const pay=[replies[1]+'-R25',replies[3]+'-R24',replies[3]+'-R50'];

function shoveCost(hand){
  return [hand,[versus(pay[0],hand,'F').share,versus(pay[0],hand,'C').eq]];
}

export const limpDepth=depthGuide('icm-limp-depth',sb[3],'8s7s',{
  unit:'core-icm-bvb-preflop',
  title:'泡沫前從 160 人打到 152 人，為什麼 25bb 更常補盲，50bb 卻更常開池？',
  tags:['25bb','50bb','SB','BB','盲戰','limp','limp raise','limp jam','87s','QQ','22'],
  intro:'千人賽從剩 160 人打到 152 人，前 150 名有獎金。大家都棄牌，輪到 SB。全桌 25bb，SB 的補盲頻率從 73% 增加到 78%。全桌 50bb，卻從 68% 降到 49%。要判斷哪些牌還適合補盲，先看 BB 會讓你多常花 0.5bb 就看到翻牌。',
  sections:[
    {title:'補盲的牌少了，有多少改成開池？',paragraphs:[
      '先看 50bb。補盲少了約 19%，開到 2.5bb 多了約 12%，剩下的差別是棄牌增加了。SB 一邊多開，一邊多棄，整體入池率反而從 86% 降到約 80%。',
      '再看 25bb。SB 的棄牌率從約 12% 降到 10%，開到 3bb 的頻率也略降。願意玩的牌多了，那些原本可以直接加注的牌也有一部分改成補盲。',
      '兩種碼量的開池尺寸不同。接下來先各自在同樣的碼量下比兩個階段，再挑 BB 都加到 3bb 的牌局，看 SB 怎麼回應。',
    ],comparison:comparison('SB 第一次行動，三種選擇各佔多少？',['對稱碼量','棄牌','補盲','開池'],
      ()=>sb.map((id,i)=>[labels[i],[share(id,'fold'),share(id,'call'),share(id,'raise')]]),
      '25bb 開到 3bb，50bb 開到 2.5bb。表內沒有列出 open jam，四組都不到 0.5%。',{columnColors:['fold','call','raise']}),
    range:range('換碼量看 87s，先看補盲那一段少了多少',sb,labels,'87s',1)},

    {title:'花 0.5bb 補盲，能不能直接看到翻牌？',paragraphs:[
      '25bb 補盲以後，BB 過牌的頻率從 67% 增加到 69%。拿 22 這種翻後常會遇到好幾張高牌的手牌，能便宜看翻牌有價值。剩 152 人，SB 的 22 有將近 99% 先補盲。',
      '50bb 的 BB 則從約 40% 加到 3bb，增加到將近 50%。像 T4o，原本約六成加注，現在超過九成。用這麼弱的牌加注，想打掉的是誰？換到 SB 的回應，T4o 和 T6o 補盲後碰到 3bb 都會棄牌。',
      '這也是為什麼補盲愈來愈難賺的時候，要先回頭看那些準備補盲後棄牌的手牌。以 50bb 的 T4o 為例，剩 160 人還會每次補盲，剩 152 人有 43% 直接棄牌。',
    ],range:range('BB 面對補盲，先比 T4o 再比 87s',iso,labels,'T4o'),
    comparison:handsTable('SB 補盲後，BB 有多常加到 3bb？',iso,labels,
      ['T4o','87s','22','Q9o','AA'],'raise','BB 可以免費看翻牌。願意加注的手牌裡，同時有強牌和打算讓對手棄牌的弱牌。',1)},

    {title:'同花連張多半繼續，差在何時把底池做大',paragraphs:[
      '50bb 拿 87s，剩 160 人時有 95% 補盲，剩 152 人幾乎每次都開到 2.5bb。可以把這兩條路放在一起想。先補盲遇到 BB 加到 3bb，跟注就得再放 2bb。自己開到 2.5bb，BB 則有約 78% 只跟注，也有 13% 左右直接棄牌。',
      '當 BB 很常在補盲後加注，先補盲不一定能省多少。87s 有機會翻到順子、同花和強聽牌，開池被跟注也有不少牌面能繼續。即使如此，剩 152 人時 87s 的開池 EV 只比補盲多 0.00116，頻率跳得很大，代價卻很小。',
      '同一個 50bb 範圍裡，76s、T9s、JTs 也明顯多開。22 卻每次都補盲。87s 的兩張底牌能一起做順子或同花，22 就做不到。翻牌沒中 set，22 還得面對三張都比自己大的牌。',
      '再看 25bb。剩 160 人時，SB 拿 22 約 40% 補盲，46% 開到 3bb，另外 13.4% 直接全下。整段範圍只有約 0.26% 會推，集中到一手牌上卻很明顯。這手全下比補盲少約 0.052 獎金 EV，頻率和 EV 的落差可能來自收斂誤差，不需要刻意拿 22 混合全下。',
    ],comparison:handsTable('SB 開池頻率的變化',sb,labels,['22','76s','87s','98s','T9s','JTs'],'raise',
      '先在同一種碼量內比較。25bb 的 76s 和 98s 都很常補盲，87s 卻有約三成改成開池。',1),
    range:range('SB 直接開池以後，BB 願意跟到翻後的範圍',raised,labels,'87s',1)},

    {title:'補盲後遇到 3bb，先把 22、QQ 和 AA 分開',paragraphs:[
      '固定剩 152 人，25bb 和 50bb 都先補盲。BB 加到 3bb，SB 的 22 在兩種碼量幾乎都跟注。QQ 在 25bb 有 88% 先補盲，遇到 3bb 幾乎每次都跟。換成 50bb，QQ 直接開池，後面的補盲範圍裡就找不到它了。',
      '再看 AA。25bb 約四分之三先補盲，50bb 則約四成。這些補盲的 AA 遇到 3bb 幾乎都會再加注，分別加到 7.5bb 和 12bb。BB 會用 T4o 這些牌加注，SB 留一些強牌補盲，就能讓它們先多放 2bb。',
      '所以看到 QQ 平跟，不能直接把所有大對子都歸在一起。先查哪些牌一開始就開池了，再看留下來的牌裡，誰想跟注保留對手的弱牌，誰希望再加注拿價值。',
    ],range:range('SB 補盲後遇到 3bb，從 22 換到 AA',back,labels,'22'),
    comparison:handsTable('SB 一開始有多常補盲？',sb,labels,['22','QQ','KK','AA'],'call',
      '這張表每列的分母包含所有拿到該手牌的情況。上方圖裡的跟注與再加注，只算已選擇補盲的部分。',1)},

    {title:'有 A 擋住強牌，補盲後就適合推嗎？',paragraphs:[
      '剩 152 人，25bb 的 SB 補盲遇到 3bb，AQo 約 91% 直接全下，A4o 也有約 63% 直接全下。兩手都擋到 AA 和 AK，AQo 遇到 JJ、TT 還有兩張高牌可以追，A4o 只有一張。A4o 比較倚賴讓對手棄牌。A4o 跟注和全下的 EV 只差 0.00005，不需要把六成當成固定比例。',
      '把兩邊都換成 50bb，BB 還是只加到 3bb。SB 如果全下，要再放 49bb，現在底池卻跟 25bb 時一樣大。這時 AQo 大約七成跟注，其他大多加到 12bb，A4o 幾乎只跟注。AA、KK 仍然有再加注，讓 BB 很難只靠加注就拿走底池。',
    ],range:range('固定剩 152 人和 3bb，換碼量看 A4o',last(back),['25bb','50bb'],'A4o'),
    comparison:handsTable('補盲後遇到 BB 加到 3bb，SB 有多常直接全下？',last(back),['25bb','50bb'],
      ['AQo','A4o','A5o','22','AA'],'jam','連 A4o 和 A5o 的全下頻率也不同。實戰先抓住會分到全下的牌型，再看自己的跟注選項。')},
    {title:'同一手 AJo，為什麼有時跟注，有時直接棄牌？',paragraphs:[
      '換到大盲，固定剩 152 人、25bb。SB 補盲，你拿 AJo 加到 3bb。對方如果推 25bb，AJo 全部棄牌。如果只加到 7.5bb，AJo 卻幾乎每次都跟。對手只加到 7.5bb 時，你多花 4.5bb 就能打 16bb 的底池，還能利用位置，向比較弱的 Ax 拿價值。',
      '小盲拿兩張 A，當然希望留下 AJo。拿 A4o 卻剛好相反，對方用 AJo 跟注，自己翻到 A 反而有反向隱含賠率。直接全下能打掉 AJo、ATo 和 KQo。對方只用很強的牌跟注，大盲整體有約 85% 棄牌。',
      '同樣剩 152 人，籌碼加深到 50bb。面對 12bb，大盲仍然會拿 AJo 跟注。面對 50bb，連 AQo 都棄牌。即使能讓對手更常棄牌，SB 要冒的風險也大得多，所以回頭看 SB 的 A4o，只要補 2bb 的平跟就很有吸引力。',
    ],range:range('BB 加到 3bb，對照小盲再加注和直接全下',[...replies,...jams],
      ['25bb · 16% 加到 6','25bb · 15.2% 加到 7.5','50bb · 16% 加到 12','50bb · 15.2% 加到 12',
       '25bb · 16% 全下','25bb · 15.2% 全下','50bb · 15.2% 全下'],'AJo'),
    comparison:handsTable('剩 152 人，BB 先加到 3bb，面對不同尺寸有多常棄牌？',
      [replies[1],jams[1],replies[3],jams[2]],['加到 7.5bb','推 25bb','加到 12bb','推 50bb'],
      ['AQo','AJo','KQo','JTs','AA'],'fold','只算先加到 3bb 的牌。前兩種情況是 25bb，後兩種是 50bb。面對全下只能跟注或棄牌。',1)},
    {title:'JTs 會被全下打掉，為什麼自己反而想推？',paragraphs:[
      '回到 25bb。BB 拿 JTs，原本 4 組只有約 0.84 組會加到 3bb。這一小部分遇到 7.5bb，約 96% 全下。小盲直接推 25bb 時，JTs 卻全部棄牌。關鍵就在於誰有機會讓對手棄牌。',
      '大盲全下，小盲原本加到 7.5bb 的牌裡有七成左右要棄牌，主要拿 AA、KK、AK 和一些 AQ 跟注。AJo 擋到這些強牌，估計能讓對手更常棄牌，卻容易被 AK、AQ 壓制。JTs 被跟注還有接近三成勝率，AJo 只剩兩成左右。再加上 AJo 平跟本來就有價值，兩手牌才會選擇不同的打法。',
      '到 50bb，大盲拿 JTs 遇到 12bb，每次都平跟。大盲如果改拿 AA，反而每次加到 24bb。這個尺寸還能讓小盲拿 AQo 反推，直接全下 50bb 就會把 AQo 打掉。跟前面小盲拿 AA 留下 AJo 的道理一樣。',
    ],comparison:comparison('25bb，SB 加到 7.5bb，大盲拿哪些牌推最怕被跟注？',
      ['大盲手牌','小盲棄牌','被跟注時的勝率'],()=>['AJo','JTs','98s'].map(shoveCost),
      '用小盲已加到 7.5bb 的牌加權，扣掉大盲手牌。這裡只估計兩家底牌的影響，勝率包含平分底池的份額。',{after:1,columnColors:['fold','call']}),
    range:range('大盲再加注，輪到小盲怎麼選？',pay,['25bb 遇全下','50bb 遇 24bb','50bb 遇全下'],'AQo',2)},
  ],
  rule:'補盲之前先想好兩件事。BB 有多常讓你便宜看翻牌？他加到 3bb 時，你這手牌準備棄牌、平跟，還是再加注？用 22、87s 和 AA 各想一次，比只記整體補盲率好用。',
});
