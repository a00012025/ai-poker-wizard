import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from './field-squeeze-evidence.js';

const seats=['UTG+1','LJ','HJ'];
const replies=seats.map(s=>'response-7979-SB-'+s);
const opens=replies.map(id=>nodes[id].parent);
const blinds=opens.map(id=>nodes[nodes[id].parent].parent);
const tags=['翻前','Chip EV','30bb','4bet jam','SB',...seats];
const queens=['AQo','AQs'],catches=['AJo','77'];
const bySeat=(hands,read)=>seats.flatMap((s,i)=>hands.map(h=>[s+' '+h,read(i,h)]));
const update=(i,h,c)=>versus(replies[i],h,c);
const weight=(i,h,code,other)=>round(update(i,h,code).kept.find(k=>k.name===other)?.w??0);
const flat=(i,h)=>gap(opens[i],h,'C','F');

// The original raiser has put in 2bb. After the SB calls the rest, each
// player contributes 30bb and the folded BB leaves 1bb plus the ante.
function compare(i,h){
  const called=update(i,h,'C'),fold=update(i,h,'F');
  const now=nodes[opens[i]].pot;
  const whenCalled=called.eq*62-28;
  return {
    tie:percent((flat(i,h)-whenCalled)/(now-whenCalled)),
    jam:round(fold.share*now+called.share*whenCalled)
  };
}

const hijack=hands=>hands.flatMap(h=>[
  [h+' 推，試算',compare(2,h).jam],
  [h+' 推，原解',gap(opens[2],h,'RAI','F')],
  [h+' 跟，原解',flat(2,h)]
]);
const choices=['jam','jam','call','jam','jam','call'];

export const queenReturn={
  id:'moved-field-queen-return',title:'30bb 拿 AQo 推，小盲棄不到一半，為什麼 HJ 還想推？',
  focus:'AQo',holding:'AsQc',tags:[...tags,...queens,'AJo','77'],
  nodeIds:[opens[2],...opens.slice(0,2),...replies,...blinds],
  focusByNode:Object.fromEntries([...replies,...blinds].map(id=>[id,'AJo'])),
  intro:'每人 30bb，你在 HJ 拿 A♠️Q☘️ 開到 2bb，CO 和 BTN 棄牌，小盲加到 6.5bb，大盲也棄。你可以補 4.5bb，也能加到 13bb，或把剩下的 28bb 全推。',
  question:'假設被跟只有 35% 權益，若要讓全下和平跟一樣賺，得讓小盲棄牌約六成。現在他連一半都沒棄，你還推嗎？',
  feedback:'HJ 的 AQo 有 99.88% 推。你若知道小盲拿 AJo 每次都跟，就會想再算一次被跟時能贏多少。把開池位置換到 UTG+1，小盲拿 AJo 又會全部棄掉。',
  sections:[
    {title:'他拿 AJo 加到 6.5bb，最後跟不跟？',paragraphs:[
      '你拿走 A♠️，小盲還有九組 AJo。對 HJ，他有 54.76% 加到 6.5bb，44.14% 直接推，剩下 1.10% 平跟。前面直接推的那些，輪不到你拿 AQo 推回去。',
      '只看加到 6.5bb 的部分，九組乘 54.76%，約有 4.93 組。你推，小盲會拿這些 AJo 全部跟。AQo 單挑 AJo 約有 73.88% 權益，你很樂意看他跟。',
      'HJ 拿 AQo 推，SB 用 AJo 跟注。亮牌後 AQo 對 AJo 平均約有 74% 勝率，卻不能據此判斷小盲跟錯。SB 補 23.5bb 時看不到那張 Q，應該拿 AJo 和 HJ 的整個全下範圍比較。'
    ],chart:chart('你在三個位置拿 AQo 推，小盲最後有幾組 AJo 跟注？',()=>
      seats.map((s,i)=>[s+' 開池',weight(i,'AQo','C','AJo')]),
      '對 UTG+1，小盲約有 5.50 組 AJo 加到 6.5bb，遇到全下卻每次都棄牌。對 LJ，他拿 AJo 跟 45.05%，約留下 1.97 組。',null,' 組')},
    {title:'你想留下的 ATo，他卻棄了',paragraphs:[
      '回到 HJ。小盲拿 AJo 跟，換成 ATo 就一組都不跟。扣掉你的 A，仍有約 6.79 組 ATo 加到 6.5bb，現在全被你打掉。你本來對這手約有 73.64% 權益。',
      '換一手 K❤️J🔷。假設你只跟，翻牌 K♠️8🔷2☘️，對手有頂對，你沒中。翻前 AQo 對 KJo 有約 62.86% 權益，對方能分到約 37.14%。讓他棄牌，就不必再過這一關。'
    ],chart:chart('HJ 拿 AQo 推，小盲加到 6.5bb 又棄牌的三種手牌各有幾組？',()=>
      ['ATo','KJo','KQo'].map(h=>[h,weight(2,'AQo','F',h)]),
      'KJo 和 KQo 都棄，但 AQo 對 KQo 原本約有 74.59% 權益。想知道打掉哪一手比較可惜，還得看你平跟以後有機會贏多少。',null,' 組')},
    {title:'換成同花，少擋了哪一組？',paragraphs:[
      '你拿 A♠️Q☘️，小盲的 AQs 剩紅心和方塊。他對 HJ 會拿 AQs 加到 6.5bb，遇到你推也跟。現在只把 Q☘️ 換成 Q♠️，對方手上就能多出 A☘️Q☘️。',
      '小盲的 AQo 呢？他對 HJ 拿 AQo 翻前直接推，這一輪已經沒有 AQo。兩種花色的差別恰好就剩那一組會跟到底的 AQs。'
    ],chart:chart('固定 HJ 開池，拿兩種 AQ 推，小盲跟注和棄牌各有幾組？',()=>
      queens.flatMap(h=>[['C','跟'],['F','棄']].map(([code,label])=>[h+'，小盲'+label,round(update(2,h,code).weight)])),
      '這裡把 AQs 改成推，沿用小盲面對 HJ 全下時的回應。HJ 自己拿 AQs 原本每次只跟 6.5bb，所以這是假設改打法。',null,' 組')},
    {title:'全下以後，棄牌比例怎麼算？',paragraphs:[
      '拿 AQo，小盲約 39.39 組棄，49.43 組跟。把 39.39 除以兩者合計約 88.83 組，棄牌約 44.35%。換成 AQs，他還是棄掉同一批牌，分母卻多了一組，棄牌約 43.86%。',
      '換到 UTG+1，小盲會拿部分 AQo 加到 6.5bb 再跟注全下。你從 AQo 換成 AQs，對手多一組同花，卻少一組不同花。不同花只有 44.15% 先加到 6.5bb，合計多約 0.56 組跟注。'
    ],chart:chart('對三個開池位置，扣掉你手上的 AQ 後，小盲面對全下的棄牌率',()=>
      bySeat(queens,(i,h)=>percent(update(i,h,'F').share)),
      '三桌都是拿同花時，小盲稍微少棄一點。這是依兩家底牌和行動估算，尚未考慮其他人先前棄牌透露的資訊。','fold')},
    {title:'被跟時，35% 到底差多遠？',paragraphs:[
      '被跟以後，兩家各投入 30bb，加上大盲和前注，共爭 62bb。你已經開到 2bb，這輪推要再投入 28bb。若每次都被跟，要分回約 45.16% 才能打平。',
      '你在 UTG+1 拿 AQo，純看小盲肯跟到底的牌，約有 35.27% 權益。換到 HJ，剛才那批 AJo 和三組 AJs 都肯跟，整體升到約 42.17%。如果還用 35% 去算，每次被跟就少估約 4.4bb。'
    ],chart:chart('你推 30bb 又被小盲跟注，兩種 AQ 平均能分到多少底池？',()=>
      bySeat(queens,(i,h)=>percent(update(i,h,'C').eq)),
      '按小盲跟注的組數加權，各種對戰抽樣 25 萬次，平手各半。HJ 的 AQs 約有 45.23%，光看被跟這部分，和打平已經非常接近。')},
    {title:'全下要賺到平跟的 EV，小盲得棄幾成？',paragraphs:[
      '你拿 AQo 在 HJ，補 4.5bb 的原解 EV 比棄牌多約 3.79bb。若推了被跟，62bb 乘約 42.17%，再扣 28bb，平均少約 1.86bb。小盲棄牌，你就直接多拿 10.5bb。',
      '從虧 1.86bb 到贏 3.79bb，還差約 5.65bb。每次把被跟換成小盲棄牌，能多拿約 12.36bb。兩者相除，得到約 45.73%。先前假設被跟只有 35%，同一題才會算出 60.08%。',
      '換 AQs，被跟已經幾乎打平，為什麼還需要更多人棄牌？因為你選擇推，就放棄了原本平跟能多賺的約 5.01bb。'
    ],chart:chart('用各自被跟時的權益試算，想讓推和平跟一樣賺，小盲至少得多常棄牌？',()=>
      bySeat(queens,(i,h)=>compare(i,h).tie),
      '先把被跟時的權益固定，只改小盲棄牌的次數。這是打平所需的比例。真換掉某一手跟注牌，連你的被跟權益都會動。')},
    {title:'只差一點，為什麼算出相反的選擇？',paragraphs:[
      '拿 AQo，用剛才估計的 44.35% 乘上 10.5bb，再扣掉其餘約 55.65% 被跟時平均虧的 1.86bb。用未取整的數字算，推約賺 3.62bb，比平跟的 3.79bb 少約 0.17bb。',
      '但 HJ 原解推約賺 3.93bb，反而比平跟多約 0.14bb。兩家估算只用了你和小盲的底牌。這手有六家先棄，他們比較常棄哪些牌，會改變小盲可能拿到的牌和接下來的公共牌。',
      '組數和頻率也有取整，單挑權益來自抽樣。不能把約 0.31bb 的差距全歸給其中一項。當試算和原解連方向都不同，以同一個決定裡的原解 EV 比較動作。'
    ],chart:chart('HJ 拿兩種 AQ，試算推、原解推和原解平跟，分別比棄牌多賺多少？',()=>
      hijack(queens),
      'AQs 的試算和原解都顯示平跟較好。AQo 卻會因試算低估推的收益而選錯，兩手不能一起下結論。',choices,'bb')},
    {title:'換成 77，試算也會把全下算得太低嗎？',paragraphs:[
      '還在 HJ。換成 A♠️J☘️，被跟約有 34.98% 權益，這次 35% 倒是很貼近。只看兩家，估計推能多賺 1.34bb，原解推約 1.59bb，跟約 1.60bb。',
      '把兩張牌換成 7♠️7☘️。被跟約有 35.59% 權益，小盲約 44.08% 棄牌，推估計多賺 1.31bb。原解卻只有約 0.73bb，平跟還有約 0.75bb。這一次，試算把推的收益估得太高。'
    ],chart:chart('同樣 HJ 開池，改拿 AJo 或 77，相對棄牌的 EV',()=>
      hijack(['AJo','77']),
      '原解兩手都是平跟略好，差距都不到 0.02bb，可能受求解收斂影響。別用剛才 AQo 的落差去修正其他牌。',choices,'bb')}
  ],
  transfer:'HJ 拿 A♠️Q☘️ 推，小盲拿 A❤️J🔷 跟。攤牌時你看見他的底牌，也記得 AQo 對 AJo 各種花色平均約有 73.88% 權益。能說小盲跟錯了嗎？',
  resolution:'不能。小盲做決定時只看到你推，還看不到 Q☘️。他要拿 AJo 對你所有的全下牌一起算，再看補 23.5bb 夠不夠賺。這次對上 AQo 踢腳落後，並不表示跟整個範圍也會輸錢。',
  rule:'先看小盲願意拿哪些比較弱的牌跟，再算被跟時能分回多少。最後拿推的 EV 跟原本能選的平跟比，別把試算的棄牌門檻當成對手實際的棄牌率。'
};

export const catchSeven={
  id:'moved-field-catch-seven',title:'小盲加到 6.5bb，原開池者推 30bb，為什麼 77 都跟，AJo 卻要看位置？',
  focus:'AJo',holding:'AsJc',tags:[...tags,...catches,'AKo','JTs'],
  nodeIds:[...replies,...opens,...blinds],
  intro:'8 人桌，每人 30bb。UTG 棄牌，UTG+1 開到 2bb，後面棄到你。你在小盲拿 A♠️J☘️ 加到 6.5bb，大盲棄牌。UTG+1 把剩下的 28bb 全推，現在輪到你。',
  question:'桌上已經有 38.5bb，補 23.5bb 就能看完五張公共牌。你手上有一張 A，擋到對方的 AK。若換成完全沒擋到 AK 的 7♠️7☘️，會更想棄嗎？',
  feedback:'面對 UTG+1 推回來，小盲拿 AJo 每次都棄，拿 77 卻每次都跟。把開池的人往後換兩個位置，來到 HJ，這兩手才都跟。先算清楚這 23.5bb 需要打贏哪些牌。',
  sections:[
    {title:'兩張高牌和小對子，都要分回 37.90%',paragraphs:[
      '你已經放了 6.5bb，對方放了 30bb。大盲棄牌，留下 1bb 大盲和 1bb 前注。你補完 23.5bb，底池就是 62bb。打平要分到 23.5 除以 62，約 37.90%。平手時分到的一半也算。',
      '讓 LJ 或 HJ 改當開池者。開池、3bet、全下的大小都不動，其他人也一樣棄牌。底池賠率沒變，小盲 AJo 的跟注比例卻從零變成 45.05%，再變成 100%。'
    ],chart:chart('誰開池再推？小盲已經加到 6.5bb，拿 AJo 或 77 跟注全下的比例',()=>
      bySeat(catches,(i,h)=>rate(replies[i],'C',h)),
      '每兩列是同一位開池者，牌名是小盲的底牌。三次 77 都跟，只指你已經加到 6.5bb 又遇到全下的時候。','call')},
    {title:'拿到 77，要先加到 6.5bb 嗎？',paragraphs:[
      '回到 UTG+1 開到 2bb 的那一刻。你在小盲拿 77，原解有 85.51% 平跟，14.49% 加到 6.5bb。六組乘 14.49%，只有約 0.87 組會碰到這次全下。',
      '換成 HJ 開池，77 有 37.53% 加到 6.5bb，另外 17.87% 是你直接推 30bb。你先推的那些，該決定跟不跟的人可能是大盲，也可能是 HJ。你補 23.5bb 的這一輪，已經不會再遇到這些情況。'
    ],chart:chart('面對不同位置開到 2bb，小盲原本各有幾組 AJo 和 77 加到 6.5bb？',()=>
      bySeat(catches,(i,h)=>round(nodes[replies[i]].hands[h].reach)),
      '這裡還沒指定開池者的兩張牌。對 UTG+1，小盲 AJo 共有十二組，61.15% 加到 6.5bb，帶來 7.338 組。',null,' 組')},
    {title:'對 LJ 的 AJo，偶爾跟一次會差多少？',paragraphs:[
      '對 UTG+1，AJo 跟比棄少約 0.68bb。換 LJ，跟只少約 0.023bb。原解這裡雖然混合跟和棄，兩邊收益很接近，這點差距可能受求解收斂影響。到了 HJ，跟反而多約 0.75bb。',
      '77 三次跟都比棄多賺至少 1.52bb。連面對 UTG+1，跟也多賺約 1.82bb。若你遇到前位全下總想先棄掉小對子，先用這一手檢查會漏掉多少收益。'
    ],chart:chart('小盲補 23.5bb 跟注，比現在棄牌多賺多少？',()=>
      bySeat(catches,(i,h)=>gap(replies[i],h,'C','F')),
      '這裡直接比較最後一次決定的 EV。投進去的 6.5bb 已在底池，跟和棄都不能把它拿回來重選。','call','bb')},
    {title:'你擋掉三組 AKo，留下來的還是很難打',paragraphs:[
      'UTG+1 拿 AKo 開到 2bb，走到你加 6.5bb、大盲棄牌這一步，每次都推。你拿 A♠️J☘️，A♠️ 配其他三種花色的 K 都不可能出現，剩下約九組。碰上 AKo，你只有約 25.90% 權益。',
      '換成 7♠️7☘️，對方能推的 AKo 回到約十二組。這次你原本就有一對，對 AKo 約有 54.97% 權益。反倒是遇到他推的 99 才只剩約 18.42%。',
      '把每手牌都算回來，你對 UTG+1 拿 77 約有 41.70%，拿 AJo 只有 36.40%。對 LJ 的 AJo 約 37.28%，離打平很近。只看兩家底牌的估計沒算旁人的棄牌資訊，別據此把原解裡有時跟注的 AJo 改成每次都棄。'
    ],chart:chart('小盲拿 AJo 或 77，對三個位置的全下範圍各能分到多少？',()=>
      bySeat(catches,(i,h)=>percent(versus(opens[i],h,'RAI').eq)),
      '依開到 2bb 的組數和全下頻率加權，排除雙方重複的牌。單挑每種對戰抽樣 25 萬次，平手各半。')},
    {title:'只讓 UTG+1 少推 AKo，誰會跌破門檻？',paragraphs:[
      '先假設他把所有 AKo 都改成跟到 6.5bb，其餘手牌照舊。等你真的看到他全下，拿 AJo 能遇到的全下牌從約 30.59 組減到 21.59 組。剛好少掉約九組大踢腳，權益升到約 40.78%。',
      '若你拿 77，少掉的是約十二組你原本稍微領先的牌。剩下約 26.33 組，99、TT、JJ、QQ 一組都沒少。77 掉到約 35.66%，反而低於需要的 37.90%。',
      '這只是調整對方一手牌的假設。若有人說這位對手很少推，還得問他少推的是哪一手。把 AKo 換回原來的打法，再試著只移走 QQ，77 的權益就會上升。'
    ],jamShift:{id:opens[0],code:'RAI',hero:catches,hands:['AKo','QQ','99','AQo','A5s']}},
    {title:'對 HJ，少推兩組 A7s 就夠了嗎？',paragraphs:[
      '現在換 HJ 開池再推。HJ 拿 A7s 有 66.83% 推。你拿 A♠️J☘️，還有三組 A7s 可以發，約兩組會推。碰上這批牌，這次是你踢腳大，約有 68.22% 權益。',
      '如果他不再推 A7s，小盲 AJo 的權益就從約 38.44% 降到 37.06%，剛好從門檻上方掉到下方。這種接近打平的估計，只適合提醒你哪一手值得多觀察。',
      '換回 7♠️7☘️，對方只能拿 A❤️7❤️ 和 A🔷7🔷，按頻率剩約 1.34 組。拿掉這批牌，77 也吃虧，卻還有約 42.81%，離門檻仍有一段距離。'
    ],jamShift:{id:opens[2],code:'RAI',hero:catches,hands:['A7s','88','A5s','AQo','KQs']}},
    {title:'換成 JTs，先看自己還有幾組',paragraphs:[
      '你在小盲拿 J♠️T♠️。面對 HJ 開到 2bb，原解有 98.90% 直接推。只有 1.04% 加到 6.5bb，四組乘上去，只剩 0.0416 組。',
      '對 UTG+1 或 LJ，反而各有約 0.42、0.47 組 JTs 走到這裡。若你想練加到 6.5bb 遇到全下，這兩位對手更值得先比較。'
    ],chart:chart('小盲拿 JTs 對三個開池位置，加到 6.5bb 的加權組數',()=>
      seats.map((s,i)=>[s+' 開池',round(nodes[replies[i]].hands.JTs.reach,4)]),
      '只看小盲拿到 JTs 時有多少會先這樣加注。還要碰上大盲棄牌、開池者推，才有最後一次決定。',null,' 組')},
    {title:'JT 同花，差四組 88 有什麼影響？',paragraphs:[
      'UTG+1 原本只有約 0.12 組 88 會推，LJ 卻有約 4.14 組。你拿 JTs 對 88 約有 49.59% 權益。相較之下，遇到 QQ 只剩約 18.29%，兩桌都有超過三組 QQ 推。',
      '把其他牌也放回去，JTs 對 UTG+1 約有 37.49%，原解每次棄。對 LJ 約有 38.36%，原解 99.98% 跟。多了四組 88 是一個差別，AQo 和 JJ 也都變了。',
      '換成 HJ 推過來，JTs 補 23.5bb 多賺約 0.80bb。不過如果你手上就是 J♠️T♠️，更常要練的決定還在前面。HJ 才開到 2bb，你要不要自己先推？'
    ],chart:chart('小盲已經用 JTs 加到 6.5bb，對手推 30bb，跟注比棄牌多賺多少？',()=>
      seats.map((s,i)=>[s+' 開池',gap(replies[i],'JTs','C','F')]),
      '收益最高的是 HJ 這桌，偏偏你最少拿 JTs 加到 6.5bb。不要因為最後跟注能賺，就跳過一開始可以直接推的選擇。','call','bb')}
  ],
  transfer:'對 UTG+1 先把 AKo 放回全下牌裡。假設改成只有 QQ 不再推，你拿 AJo 和 77 的單挑權益會往同一個方向走嗎？',
  resolution:'都會升。AJo 對 QQ 約 28.19%，77 對 QQ 約 19.07%，都比自己對整個全下範圍的權益低。拿掉 QQ 以後，AJo 約有 37.48%，仍略低於 37.90%。77 約有 44.01%。',
  rule:'確認對手少推哪手牌，先想這手原本對你有利還是有害，再數你手裡的兩張牌讓他剩幾組。最後回頭看自己的牌有多常走到這一次跟注。'
};
