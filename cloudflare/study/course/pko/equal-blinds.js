import {evidence,rates} from './figures.js';

const unit='core-pko';
const stages=['Chip EV','一般賽','PKO'];
const sb=['c20-SB','t3295-SB','k3226-SB'];
const calls=['bc20-RAI','t3295-BB-SB-jam','k3226-BB-SB-jam'];
const big=['k3226-BB-limp','k3226-BB-SB'];

export const blindJam={
  nodeIds:['k3226-SB'],focus:'AJo',holding:'AsJd',
  id:'core-pko-equal-blinds',unit,sources:['ko-equal-catch','@compact-field-eight-blind'],
  title:'20bb 盲戰，小盲推得更少，大盲為什麼跟得更多？',
  intro:'200 人剩 33 人，桌上八家各 20bb，棄牌到 SB。一般賽的 SB 拿 AJo 每次推，換成 PKO 只剩一成多。BB 拿 44，原本遇到全下都棄牌，現在卻願意每次都跟。要判斷 44 能不能跟，先找出 SB 的 22 和 33 去了哪裡。',
  sections:[
    {title:'一般賽的小盲，最想利用大盲不敢跟的那一段',paragraphs:[
      '只看 Chip EV，SB 直接推約 10%。換成一般賽剩 33 人，直接推約 31%。再看 PKO，只剩約 10%。兩場都剩 33 人，光是換了賽制和場外的籌碼分布，SB 的全下頻率就差了兩成。',
      '先看 BB 怎麼回應。Chip EV 裡，BB 約 23% 跟注。一般賽只跟不到 10%。BB 不能靠跟注讓 SB 棄牌，輸掉會直接出局。這時 SB 就能拿很多不想在沒位置時打翻後的牌，把決定交給 BB。',
      'PKO 裡 BB 跟回約 16%。SB 的 3bb 開池從一般賽的 14.5% 增到 23.8%，limp 從 42.3% 增到 46.7%，棄牌也從 12.8% 增到 19.9%。少掉的全下，一部分改成較便宜的入池方式，另一部分直接棄牌。',
    ],range:{label:'對稱碼量 20bb，棄牌到 SB，三種解怎麼入池？',ids:sb,labels:stages,hand:'AJo',after:0},
    comparison:rates('20bb 盲戰，先看 SB 推多少，再看 BB 跟多少',sb,stages,
      [['SB 直接推','jam'],['BB 跟注','C',null,calls]],'第一列以輪到 SB 的所有牌為分母，第二列只看已經遇到 SB 全下的 BB。',1)},
    {title:'推牌範圍縮小，22、33 和 A9o 卻還在裡面',paragraphs:[
      '一般賽和 PKO，SB 的 22 和 33 都每次推。44 從每次推變成約六成推，77 以 limp 為主。拿小對子，很多翻牌都會出現兩三張高牌，還得在沒位置的情況下決定要不要繼續。直接推，能讓一部分原本有機會反超的高牌棄牌。',
      '再把 A9o 和 AJo 並排。一般賽的 SB 拿 AJo 每次推，A9o 約一半推。PKO 剛好相反，A9o 每次推，AJo 只推約 12%。AJo 能壓制較弱的 Ax、Jx，面對 BB 的平跟更有機會拿價值，也有條件把一部分放進 limp。換成 A9o，翻牌中 A 反而要擔心 BB 手上更大的踢腳。',
      'BB 拿 44，兩場比賽都還會遇到十二組 22 和 33。只看推得少了，就認定對手剩下大對子和 AK，會漏算這一整段自己大幅領先的牌。',
    ],comparison:rates('SB 拿到指定手牌，open jam 20bb 的頻率',sb.slice(1),stages.slice(1),
      ['22','33','44','A9o','AJo','AKo'].map(h=>[h,'jam',h]),'兩桌都有 limp 和開到 3bb。全下頻率下降的牌，也可能改用這兩個選項。')},
    {title:'大盲的 44 在兩個賽制，勝率其實很接近',paragraphs:[
      '按照 SB 推牌的範圍估算，BB 拿 44 在一般賽約有 57.9% equity，PKO 約 57.0%。換成 PKO，勝率甚至低一點。這兩個數字解釋不了跟注的差別，還要看贏下這次全下的回報和輸掉的代價。',
      'BB 已經放了 1bb，再補 19bb，最後底池 41bb。只算籌碼，19 除以 41 約 46.3%。這桌 PKO 淘汰 SB 的賞金折合約 2.84bb。先忽略平分，把賞金的折算值加進分母，門檻約降到 43.3%。ICM 還會改變輸贏籌碼的價值，不能拿 43.3% 當作精確跟注線。',
      '完整的獎金 EV 才能解釋為什麼一般賽即使接近 58% equity 還要棄牌。一般賽 44 跟注比棄牌少約 0.97，PKO 卻多約 0.44。再往下的 33 在 PKO 仍少約 0.20，因為對手拿 33 時多半要平分，能壓制的對子只剩 22。',
    ],range:{label:'同樣遇到 SB 推 20bb，BB 拿哪些牌跟注？',ids:calls,labels:stages,hand:'44',after:0},
    chart:evidence('ko-equal-catch',3,'PKO，BB 拿小對子跟注 SB 全下，相對棄牌的獎金 EV','當下輪到 BB 再補 19bb。兩人都有機會淘汰對手，獎金 EV 已反映這組籌碼與賞金。',1)},
    {title:'同樣拿 88，SB 先補和開到 3bb 要分開想',paragraphs:[
      'SB 已經 limp，BB 可以免費看翻牌。PKO 的 BB 拿 77 約 96% 推，88 卻約 98% 加到 3bb，99 也每次加到 3bb。',
      '拿 88 加到 3bb，比直接推只多 0.00076 獎金 EV，混合頻率可能受收斂誤差影響。到了 99，加到 3bb 卻比推多約 0.099。若你習慣用一整段中對直接推，最該先調整的是 99。',
      'SB 先開到 3bb，底池已經有 5bb。這次 BB 拿 88 約 98% 推，和剛才完全不同。放棄的是要補 2bb 的平跟，推成功時能直接拿下的底池也從 3bb 變成 5bb。',
      '再換回一般賽面對 3bb。兩種賽制 BB 的整體全下率都約 10.5%，但一般賽拿 88 都不推，AKo 幾乎都推。PKO 的 AKo 卻每次加到 6bb。範圍占比幾乎沒動，拿來全下的兩段牌已經換過。',
    ],range:{label:'PKO 的 BB 拿 88，對照 SB 兩種入池方式',ids:big,labels:['SB limp','SB 開到 3bb'],hand:'88',after:0},
    comparison:rates('SB 開到 3bb，BB 推 20bb 的頻率',['t3295-BB-SB',big[1]],stages.slice(1),
      [['全範圍','jam'],['88','jam','88'],['AKo','jam','AKo'],['A2s','jam','A2s']],'AKo 和 A2s 在一般賽都很常推。PKO 留下更多其他打法，88 則開始推。',2)},
    {title:'回到 SB limp，為什麼 77 想打掉的牌，99 卻想留著？',paragraphs:[
      '看小盲的 98o。遇到 3bb 每次都跟，遇到 20bb 卻全部棄牌。BB 拿 77，對手只要中一張 9 或 8 就可能反超。換成 BB 拿 99，對手單中一張 8 還落後，中了 9 卻讓 BB 成了暗三條。現在更願意讓他補 2bb 進來。',
      '再看 SB 的口袋對。先補盲的 77 約有 5.14 組，遇到 3bb 會有約 4.75 組平跟。88 只有 3.16 組先補，面對 3bb 卻有 93.4% 直接推回來。兩手遇到 BB 推 20bb 也都跟。',
      '所以拿 99 加到 3bb，除了向 98o 收費，還能讓一部分較小的對子主動推。直接推雖然也能得到 77、88 跟注，卻把 98o 這些願意多投 2bb 的牌打掉了。'
    ],range:{label:'PKO 的 SB 先 limp，對照 BB 兩種加注',ids:['course-pko20-limp-3','course-pko20-limp-jam'],labels:['BB 加到 3bb','BB 推 20bb'],hand:'98o',after:0}},
  ],
  rule:'先看 BB 願意多常冒出局風險，再看 SB 是哪些牌減少了全下。BB 拿口袋對，特別找比自己小的對子還在不在。SB 改成 limp 或開到 3bb，底池、平跟成本、對手的範圍都要重算。',
};

const limp=['t3316-BB-limp','k3185-BB-limp'];
const bvb=['t3316-BB-SB','k3185-BB-SB'];
export const blindLimp={
  nodeIds:['k3185-BB-limp'],focus:'A5s',holding:'As5s',
  id:'ko-equal-iso',unit,sources:['ko-equal-fours','compact-field-jack-blind','bubble-pairs','ft-blinds'],
  title:'30bb 盲戰，小盲 limp 變少，大盲該用哪些牌加注？',
  intro:'200 人剩 33 人，對稱碼量 30bb。一般賽棄牌到 SB，他約 83% limp，PKO 只剩 51%。BB 面對 limp 的加注反而從約三成增加到四成。值得研究的地方是，A5s 從幾乎每次加注變成幾乎每次過牌，AJo 卻往另一個方向走。',
  sections:[
    {title:'小盲把最強的牌放在哪裡？',explains:['ft-blinds'],paragraphs:[
      '一般賽的 SB 約 7% 開到 3bb，PKO 約 30% 開到 3.5bb。先翻到 AA 和 QQ 兩格。一般賽的 limp 裡，AA 平均有 5.22 組，QQ 有 5.85 組。到 PKO，只剩約 0.44 組 AA 和 0.57 組 QQ。',
      '所以 SB 的 limp 雖然少很多，留下來的牌卻不一定比較強。最上面這段大對子，大部分改成直接開池。BB 想拿好牌主動加注，得先看對方有多少更好的牌也在等著再加回來。',
      '再看 AJo。PKO 的 SB 約 86% 放進 limp，AKo 卻只有約 8%。同樣是 Ax，大踢腳和中等踢腳的比例已經變了。這是 BB 要挑哪些 A 加注時，真正想知道的資訊。',
      '再對照千人一般賽的決賽桌。同樣全桌 30bb，SB 約 85% limp，AA 卻全部開到 4.5bb。六組 KK、接近六組 QQ 都還在 limp 裡，BB 面對這段範圍拿 TT 約 99.9% 過牌。看不到 AA，別把其他大對子一起排除。',
    ],range:{label:'30bb 的 SB，先找哪些牌從 limp 移到開池',ids:['t3316-SB','k3185-SB','ift-SB'],labels:[...stages.slice(1),'一般賽 FT'],hand:'AA',after:0}},
    {title:'為什麼牌力只差一點，加注率卻差這麼多？',paragraphs:[
      'BB 面對 PKO 的 SB limp，拿 A5s 對整段範圍約有 60% equity，AJo 約 64%。前者只約 4% 加到 3.5bb，後者幾乎每次加。把對手的 Ax 依踢腳分組，就容易看出差別。',
      '對上 SB 的 A6 到 AT，A5s 估計只有約 40% equity，AJo 卻有約 72%。AJo 中 A 可以向這些踢腳較差的牌拿價值，A5s 中 A 反而有反向隱含賠率。A5s 過牌還可以免費看翻牌，保留做成最大同花的機會。',
      '一般賽的 BB 拿 A5s 卻有約 99% 加到 3bb。兩邊的加注尺寸、對手的 limp 範圍和賽制都不同，不能說是少了幾組 AA 就讓 A5s 改過牌。先記 PKO 的 AJo 加注比過牌多約 0.11 獎金 EV，A5s 的差距只有約 0.002。',
    ],range:{label:'SB limp，BB 的 Ax 怎麼分配？',ids:limp,labels:['一般賽 3bb','PKO 3.5bb'],hand:'A5s',after:0},
    chart:evidence('ko-equal-iso',4,'PKO，BB 加到 3.5bb 相對過牌的獎金 EV','AJo 往上到 AQo、AKo，越來越有理由把底池打大。A5s 留在過牌裡的代價很低。',1)},
    {title:'BB 加到 3.5bb，較弱的 A 還會跟嗎？',paragraphs:[
      'BB 拿 AJo 或 A5s 都會擋掉一張 A。扣掉這張 A，SB 拿 A6 到 AT 補盲的約 28.57 組裡，還有約 19.74 組會跟到 3.5bb。光看這一段，AJo 加注能留下不少被自己壓制的牌。',
      '例如 SB 拿 A8o 補盲，面對 3.5bb 有 93.5% 平跟。翻牌 A♠️7🔷2☘️，BB 拿 AJo 可以向 A8o 拿價值，換成 A5s 卻是自己被壓制。',
      '就連口袋對，願意繼續的方式也不一樣。SB 拿 44、55、66 補盲，面對 3.5bb 都有九成八以上平跟。33 反而約 77% 直接推回來。換到 BB 拿 77，加注有機會向這幾手拿價值。拿 44 就少了很多這樣的機會。',
    ],range:{label:'PKO 的 SB 先補盲，面對 BB 加到 3.5bb',ids:['course-pko30-limp-3p5'],labels:['SB 面對 3.5bb'],hand:'A8o',after:0}},
    {title:'口袋對有沒有必要立刻打掉兩張高牌？',explains:['bubble-pairs','ko-equal-fours'],
      paragraphs:[
      '只看 Chip EV，BB 拿 44 面對 SB limp，推 30bb 比過牌多約 0.25bb。SB 拿 98s，面對加到 3.5bb 不會棄牌，遇到全下卻都棄牌。這樣 44 就不用再擔心翻牌出 9 或 8，或是讓對手做成順子、同花。',
      '到了剩 33 人，44 對 SB limp 範圍的 equity 在一般賽和 PKO 都接近 56%，兩邊卻都不想推。PKO 直接推比過牌低約 0.13 獎金 EV，連加到 3.5bb 都低約 0.027。換成 88，加到 3.5bb 已經比過牌多約 0.076。',
      '這個現象在其他泡沫對抗也看得到。另一組千人一般賽對稱碼量 30bb，BTN 開到 2bb，BB 拿 22，從剩 250 人時幾乎每次推，到剩 152 人時每次平跟。對上 limp 可以過牌，對上最小加注只要補 1bb。少了全下，兩手仍然都有很便宜的方式看翻牌。',
    ],chart:evidence('ko-equal-fours',4,'PKO 剩 33 人，BB 面對 limp，加到 3.5bb 相對過牌的獎金 EV','55、66 都接近打平。離開這段小對子到 88，加注才有較明顯的優勢。',1)},
    {title:'SB 改開到 3.5bb，輪到 AJo 選擇尺寸',paragraphs:[
      '在 PKO 這一桌，SB 開到 3.5bb 的範圍已經有三成。BB 拿 AJo 約 72% 推，其他時候加到 7bb。換成 AJs，約 97% 加到 7bb。手上是 KJo 又更不一樣，約 94% 只跟。',
      'AJo 推，可以讓一部分兩張活牌放棄看翻牌的機會，手上的 A 還會擋掉一些 AA、AK。AJs 加到 7bb 被跟，翻後多了同花的可能。回頭看 EV，AJo 推只比跟多約 0.004，AJs 推卻比加到 7bb 少約 0.098。兩手需要優先修正的地方不同。',
      '拿 AJs 加到 7bb，SB 跟注後底池有 15bb，兩家還各有 23bb。翻牌中了同花聽牌，可以依牌面繼續下注或過牌看轉牌。直接推到 30bb，就放棄了這些有位置的選擇。',
    ],range:{label:'大盲遇到 SB 直接開池，留意兩邊的尺寸不同',ids:bvb,labels:['一般賽 3bb','PKO 3.5bb'],hand:'AJo',after:0}},
  ],
  rule:'對上 limp，先找大對子和大 Ax 留了多少，再看自己的踢腳能向誰拿價值。拿小對子，別忘記免費看翻牌也是一個選項。SB 改成開池，才重新估算直接推能打掉哪些牌。',
};
