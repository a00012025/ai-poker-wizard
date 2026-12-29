import {evidence} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {answers,replyMass} from '../../content/turn/turn-responses.js';

const flop='c30-BTN-Ks7s2s-X-';
const bet=flop+'vs-R1p15-C-';
const king='c30-BTN-KhTd5h-X-';
const small=king+'vs-R1p15-C-';
const lines=['翻牌雙過','小注被跟'];
const flushReplies=[bet+'As-X-vs-R1p6',bet+'As-X-vs-R6p65'];

function flushCalls(){
  const hero='QsJs';
  const groups=[
    ['有 T♠️',c=>c.includes('Ts')],
    ['只有 3♠️',c=>c.includes('3s')&&!c.replace('3s','').includes('s')],
    ['Ax 無黑桃',c=>c.includes('A')&&!c.includes('s')],
    ['所有無黑桃',c=>!c.includes('s')],
  ];
  return groups.map(([label,keep])=>[label,flushReplies.map(id=>{
    const total=answers(id,hero).reduce((sum,r)=>sum+(keep(r.combo)?r.reach:0),0);
    return replyMass(id,hero,'C',keep)/total;
  })]);
}

export const fourSpades=[{
  id:'branch-turn-suits-queen',unit:'core-turn-bc',
  sources:['branch-turn-suits-four','branch-turn-suits-seven'],
  title:'K72 同花面再來 A♠️，最大同花怎麼選尺寸？誰願意跟大注，誰會加注小注',
  focus:'QJs',holding:'QsJs',
  intro:'30bb，BTN 開到 2.1bb，大盲跟。翻牌 K♠️7♠️2♠️，BTN 打 1.15bb 被跟。轉 A♠️，底池 8bb。BTN 拿 Q♠️J♠️，在翻牌已經是同花。換成 Q♠️8☘️，轉牌才補到。兩手都有 Q♠️，在這個牌面上都拿到當下最大的同花。該用多大的尺寸向次大同花收費？',
  sections:[
    {title:'第四張黑桃讓誰手上的牌突然變成最大同花？',paragraphs:[
      '先把兩手牌放回翻牌。大盲跟注後，BTN 的 Q♠️J♠️ 約 96% equity，Q♠️8☘️ 只有約 53%。如果轉牌來 7☘️，大盲仍然可能有十四組左右帶 A♠️ 的牌，Q♠️J♠️ 甚至還要擔心對方補成葫蘆。',
      'A♠️ 出現在桌上，大盲不可能拿著它。這時 Q♠️8☘️ 和 Q♠️J♠️ 都只有自己能拿到 Q♠️，對大盲整個範圍約有 99.5% equity。剩下一張河牌，大盲還有機會用暗三條補成葫蘆或四條。',
      '大盲過牌後，Q♠️J♠️ 約 94% 打 1.6bb，Q♠️8☘️ 卻約 81% 打 6.65bb。已經如此接近穩贏，接下來要比較的是對手可以拿什麼牌跟注。',
    ],chart:evidence('branch-turn-suits-queen',0,'從翻牌被跟到轉 A♠️，兩手 Q♠️ 各有多少 equity？','第一手翻牌已經成花，第二手翻牌只有同花聽牌。轉牌兩手的 equity 幾乎相同。')},
    {title:'一張 J♠️ 剛好拿走最想被跟的那一段',paragraphs:[
      '固定 BTN 手上的 Q♠️8☘️，大盲過牌後的 J♠️ 還有約 11.9 組。換成 Q♠️J🔷，也有約 12.1 組。拿 Q♠️8☘️ 打 6.65bb，這 11.9 組幾乎每次都跟注。自己改拿 Q♠️J♠️，就少了這批願意跟大注的次大同花。',
      '再改成翻牌雙過。拿 Q♠️J🔷，轉牌大盲過牌後，同花占約 27%。翻牌跟過小注那桌卻有約 42%。同樣沒擋住 J♠️，BTN 用八成池左右的大注也從約 16% 增加到 53%。',
    ],range:{label:'BTN 拿 QJs、QJo 和 Q8o，對照兩條線的 A♠️',ids:[flop+'X-As-X',bet+'As-X'],labels:lines,index:1,hand:'QJs',after:0}},
    {title:'連 3♠️ 都願意跟大注，那打小注能多向誰拿價值？',paragraphs:[
      '固定 BTN 拿 Q♠️J♠️。先看大盲只有一張 3♠️ 的牌。就算打到 6.65bb，最小的同花也幾乎都跟。真正受尺寸影響的是沒帶黑桃的牌，尤其是剛在轉牌中頂對的 Ax。',
      '大盲過牌後約六成的牌沒有黑桃。打 6.65bb，這批牌只跟 17%。改打 1.6bb，就有 65% 會跟。單看沒帶黑桃的 Ax，跟注頻率更從約 35% 增加到 99%。',
      '再看 T♠️。面對小注只跟 59%，剩下的四成多幾乎都選擇加注。拿最大同花打小注，除了讓一對願意跟注，還有機會讓較小的同花主動把底池打大。',
    ],comparison:comparison('BTN 拿 Q♠️J♠️，大盲拿到各類牌會有多常跟注？',
      ['BB 手牌','對 1.6bb','對 6.65bb'],flushCalls,
      '每列只看該類牌的跟注頻率。沒帶黑桃的 Ax 也包含在最後一列，兩列不能相加。',{after:0,columnColors:['call','call']})},
    {title:'打小注時，哪些同花會主動加注？',paragraphs:[
      '換成一手具體的牌。大盲拿 9♠️8🔷，面對 1.6bb 約 95% 加到 5.3bb，面對 6.65bb 卻幾乎每次只跟。次大同花、會主動加注的同花和只願意跟小注的一對，對下注尺寸的反應都不一樣。',
      '把河牌的後續決策也算進來，Q♠️J♠️ 打 1.6bb 比打 6.65bb 多賺約 0.11bb。Q♠️8☘️ 雖然常選大注，兩個尺寸的 EV 卻差不到 0.01bb，可能有收斂誤差。實戰先看自己擋住哪些願意跟大注的牌，再看打小能讓誰多跟注或加注。',
    ],range:{label:'大盲面對 BTN 下注，從 98o 看跟注和加注如何分配',
      ids:flushReplies,labels:['對 1.6bb','對 6.65bb'],hand:'98o',after:0}},
    {title:'大盲只有 4♠️，能找到更小的同花嗎？',paragraphs:[
      '換大盲拿 J☘️4♠️。翻牌面對 1.15bb 大約 97% 跟注。轉 A♠️，約有 72% equity，卻幾乎每次過牌。大盲能贏的同花只剩拿 3♠️ 而沒有更大黑桃的牌，約占 BTN 的 1%。',
      '其他約 72% 沒有黑桃，約 27% 已經是更大同花。對 A🔷T☘️，大盲所有河牌都贏。即使牌面出現第五張黑桃，4♠️ 還是能換掉桌上的 2♠️。對 Q♠️J🔷，最後一張怎麼發都贏不了。想把低同花當價值牌打大，必須期待一批沒黑桃的牌願意拿一對跟。',
      '換 8♠️7🔷，已經領先更多小同花，約 88% 主動打 1.6bb。換到 J♠️3☘️，卻約 96% 過牌。這時除了 Q♠️，其他同花都比它小，等 BTN 下注再回應也有好處。拿到更大的黑桃，不一定要更常主動打。',
    ],chart:evidence('branch-turn-suits-four',1,'大盲拿 J☘️4♠️，轉 A♠️ 後 BTN 有多少更小的同花？','眼前贏面高，卻很難找到既輸給自己、又有同花可以跟的牌。'),
    range:{label:'翻牌跟過，大盲的 J4o 在 A♠️ 和 7☘️ 如何選？',ids:[bet+'As',bet+'7c'],labels:['A♠️','7☘️'],hand:'J4o',after:1}},
    {title:'轉 7☘️ 沒成花，J4 卻幾乎每次領打',explains:['branch-turn-suits-seven'],paragraphs:[
      '換成轉 7☘️，J☘️4♠️ 只有約 30% equity，卻約 97% 打 1.6bb。這次想讓部分更好的高牌棄牌，而大盲會拿很多三條打同樣的尺寸。',
      '翻牌大盲跟過小注，轉 7☘️ 約 17% 是三條，BTN 只有約 4%。但大盲拿 K☘️7🔷 在翻牌很少只跟，留下來的葫蘆和四條加起來僅約 0.01%。三條可以向 Kx 收費，卻還是輸給同花，打小注更容易讓較弱的一對留下來。',
      '如果翻牌雙過，大盲的三條只有約 9%，拿 A☘️7🔷 卻可以直接打 7.1bb 進 5.7bb。翻牌沒有用過牌加注把 K7 分出去，現在也還有葫蘆可以一起打大。這就是為什麼三條變多和大注變多，未必發生在同一桌。',
    ],chart:evidence('branch-turn-suits-seven',3,'同樣轉 7☘️，兩家各剩多少葫蘆或四條？','先看大盲在跟過小注後還剩多少，再對照翻牌雙過時的範圍。',1)},
  ],
  rule:'四張同花面拿最大同花，先看自己有沒有擋住次大同花。打小注能讓一對繼續跟注，還可能誘導較小的同花加注。拿小同花，則從自己往下找真正會跟注的牌。若轉牌配對，改成分開數三條和葫蘆，才能決定該讓一對跟小注，還是能用更大的尺寸收費。',
}];

export const kingTen=[{
  id:'branch-turn-suits-two',unit:'core-turn-xx',
  sources:['branch-turn-suits-heart','branch-turn-suits-five','@street-line-king-straight'],
  title:'KT5 翻牌雙過，轉牌補花、補順或發 A，小兩對和頂對什麼時候能打超池？',
  focus:'52s',holding:'5d2d',
  intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 K❤️T🔷5❤️。先看兩家都過，轉牌大盲拿 5🔷2🔷 補成兩對，再比較翻牌跟過 1.15bb 的同一手牌。轉牌都是 2❤️，小兩對的 equity 也都約 76%，卻有一桌約九成五打超池，另一桌幾乎全部過牌。',
  sections:[
    {title:'小兩對想被一對跟，哪一桌更適合自己先打？',paragraphs:[
      '翻牌雙過，底池 5.7bb。大盲拿 5🔷2🔷，BTN 約 9% 是一對 K，約 8% 是兩對以上。翻牌如果 BTN 打過 1.15bb 被跟，轉牌底池 8bb，BTN 的一對 K 升到約 16%，兩對以上也增到約 11%。',
      '主動下注後留下來的強牌多，過牌還有另一個好處。BTN 翻牌既然已經願意下注，就有機會再拿一些高牌打第二槍。大盲翻牌跟過，自己又少了許多原本能配合超池下注的高牌詐唬。大盲的高牌從雙過後的約 52% 降到跟注後的 29%。',
      '對 A🔷T☘️，52 有約 82% equity。換 J❤️T☘️，降到約 64%。拿 T 帶紅心有機會跟注，也還有一大批河牌能反超。翻牌雙過時，52 打 7.1bb 比過牌多賺約 0.11bb。翻牌跟過以後，轉牌自己先打 4bb 卻少賺約 0.10bb。',
    ],chart:evidence('branch-turn-suits-two',2,'大盲固定拿 5🔷2🔷，BTN 的一對 K 和兩對以上各有多少？','兩桌 5🔷2🔷 都有約 76% equity，BB 整體卻分別約 41% 和 53%。比較這手兩對時，還要看 BTN 留下哪些價值牌。'),
    range:{label:'轉 2❤️，大盲拿 52s 何時主動打？',ids:[king+'X-2h',small+'2h'],labels:lines,hand:'52s',after:1}},
    {title:'轉 9☘️，兩家都拿 QJ，為什麼只能分到四成？',explains:['street-line-king-straight'],paragraphs:[
      '改看大盲的 Q♠️J♠️。轉 9☘️ 正好拿到 K 高順。對方若是 Q❤️J❤️，還有九張紅心能讓他獨贏。其餘三十五張平分。黑桃 QJ 只能拿到 44 份裡的 17.5 份。',
      '如果對手是 9♠️9🔷，河牌配 K、T、5 或 9，對方能補成葫蘆或四條，QJ 還能贏三十四張。大盲翻牌雙過，Q♠️J♠️ 約八成過牌。翻牌過牌跟注，BTN 帶 K 的比例從約 13% 變 20%，大盲的 QJ 幾乎全過，留下對方拿 K 打價值的機會。',
      '換 BTN 拿 QJ，翻牌打過小注，面對大盲過牌。Q❤️J❤️ 約 96% 打 4.4bb，Q♠️J♠️ 卻只有三分之一用這個尺寸，還很常打到 6.65bb。紅心 QJ 對 T❤️8❤️ 四十四張全贏，黑桃卻會輸給九張紅心，較有理由趁現在收費。',
    ],range:{label:'9☘️ 上大盲過牌，BTN 的 QJs 要打幾成池？',ids:[king+'X-9c-X',small+'9c-X'],labels:lines,hand:'QJs',after:1},
    chart:evidence('street-line-second-hearts',3,'第二槍打 6.65bb 比 4.4bb 多賺多少？','兩個尺寸的 EV 接近。記住能否壓制對方聽牌，比硬記每個比例有用。',2)},
    {title:'轉 A♠️，BTN 拿 AQ 為什麼比最大的順子更常打超池？',explains:['branch-turn-suits-five','street-line-ace-or-nine'],paragraphs:[
      '翻牌雙過、大盲再過。轉 9☘️，BTN 拿 A❤️Q❤️ 每次過牌，還能免費追 J 和紅心。換 A♠️，大盲過牌裡仍有約 15% 帶 K、13% 帶 T，AQ 的 equity 從約 61% 升到 91%，約 76% 打 7.1bb。',
      '對 K🔷Q🔷，這手 AQ 在四十四張河牌裡能分到 40.5 份。遇到 Q♠️J♠️ 已成順，還有紅心和部分平分的 J。換 A☘️Q☘️，超池用到接近百分之百。Q❤️J❤️ 已經成順，卻常打 1.15bb，能讓更弱的一對留在底池。',
      '如果翻牌打過 1.15bb 被跟，轉 A♠️ 反而可以拿 9🔷5🔷 詐唬。原本贏的 QJ 已經成順，現在一對 T 占大盲過牌的約 27%。95 打 6.65bb 只有比過牌多約 0.03bb，主要想打掉的就是這類已經贏過自己的牌。',
    ],chart:evidence('street-line-ace-or-nine',3,'翻牌雙過，轉 A♠️，AQ 和 QJ 有多常打 7.1bb？','比較頂對和已經成順的牌，別漏掉手上有沒有壓住對方的紅心。')},
    {title:'第三張紅心一出，A6 用哪一張紅心打第二槍？',explains:['branch-turn-suits-heart'],paragraphs:[
      '回到 2❤️，翻牌小注被跟，大盲過。BTN 拿 A❤️6🔷，有 99.8% 打第二槍，換成 A🔷6❤️ 剩下 70.6%。大盲已經有同花的機會卻都在 5.6% 左右。差別在 A❤️ 拿走所有 A 高同花，也讓我們還能反超其他同花。',
      '對 Q❤️J❤️，A❤️6🔷 有七張紅心能反超，A🔷6❤️ 一張都沒有。對 Q❤️T☘️，前者有約 25% equity，後者只剩約 5%。兩手都能聽花，拿小紅心卻可能補到也贏不了。',
    ],chart:evidence('branch-turn-suits-heart',2,'兩手 A6 都聽花，對同花和一對帶紅心各能贏多少？','看過同花的總比例，還得知道對方拿的是哪一張紅心。')},
  ],
  rule:'牌面看起來很危險，先把對方的一對 K 和一對 T 放回來。雙過以後，小兩對和頂對仍有機會用大注向這些牌拿價值。決定要不要再打第二槍，換成看原先的高牌是否已經成順、自己的聽牌有沒有被壓制。',
}];
