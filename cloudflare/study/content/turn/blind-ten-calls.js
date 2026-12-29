import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {duels,step} from '../flop/ring-single-study.js';
import {blank,called,paired} from './blind-ten-lines.js';
import {equity,faces,gain,pct,price,range,rate,share} from './seated-evidence.js';

const wager=blank+'-X',sevenWager=paired+'-X';
const raises=[wager+'-vs-R2',wager+'-vs-R5',sevenWager+'-vs-R5'];
const [two,five,seven]=raises.map(k=>k+'-vs-RAI');
const prices=[two,five],board=nodes[five].board;
const nineLow=['9h2d','9h3d'],aceSeven='Ad7h',beatTwo=[...nineLow,aceSeven];
const aceJack='AcJh',twoAces=[aceJack,aceSeven];
const underPair='8h6h',kingHigh='KdJc',kingTen='KdTc',lowSeven='7s6s';
const tags=['Chip EV','30bb','SB','BB','隔離加注','轉牌','過牌加注','跟注全下'];
const duel=(hands,v)=>faces(hands,h=>duels(board,h,v)[0][1]);
const threshold=id=>{
  const {due,final}=price(id);
  return pct(due/final);
};
const chance=(id,hands)=>[...faces(hands,h=>pct(equity(id,h))),['跟注門檻',threshold(id)]];
const paid=(id,hands)=>faces(hands,h=>gain(id,h,'C','F',3));

const nineTwo=dealLesson(five,nineLow[0],[called,blank,wager,raises[1],paired,sevenWager,raises[2],seven],{
  id:'blind-ten-nine-two',title:'同樣聽雙頭順，92 跟注全下能多賺 6bb，93 卻會虧 5bb？',
  tags:[...tags,'92o','93o','A7o','雙頭順'],
  focusByNode:Object.fromEntries([blank,paired,raises[1],raises[2]].map(id=>[id,'KJo'])),
  holding:'9h2d',
  intro:'30bb，小盲 limp，你在大盲拿 9❤️2🔷 加到 3.5bb，小盲跟。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟。轉牌 2♠️，小盲過牌，你打 5bb，他把剩下的 20.5bb 全推回來。',
  question:'你有底對加雙頭順。把 2🔷 換成 3🔷，一樣聽 6 和 J。一個對子，在對手的全下範圍裡到底有多少價值？',
  feedback:'拿一手 A🔷7❤️ 一起比較。三手牌裡面它的對子最大，卻不是最想跟注的那一手。先拿小盲會推的三種不同牌型，把能贏的河牌數一次。',
  sections:[
    step('這兩組不同花的 9，怎麼進來的？',[
      '把 9❤️2🔷 換成 9❤️3🔷，轉牌一樣聽 6 和 J，卻少了底對。先確認兩手都會走到這裡。小盲 limp，大盲這兩手有時會過牌，有時加到 3.5bb。加注被跟以後，翻牌遇到 6bb，兩手都會跟。',
      '轉牌補到一對 2，大盲拿 92，小盲過牌以後，有約 78% 會打 5bb。換成 93，還有四成多會用一樣的尺寸。這裡從已經打了 5bb、又被推回來的情況開始比較。'
    ],'兩手雙頭順，從翻牌跟注打到轉牌下注',()=>[
      ...faces(nineLow,h=>rate(called,h,'C')).map(([h,v])=>[h+' 跟 6bb',v]),
      ...faces(nineLow,h=>rate(wager,h,'R5')).map(([h,v])=>[h+' 打 5bb',v])
    ],'每一列只看輪到大盲決定的當下。翻前偶爾加注，不代表每次都會走到翻牌。','%',['call','call','raise','raise']),
    step('對上 K🔷J☘️，一對 2 馬上派得上用場',[
      '小盲拿 KJ 可以用 9 湊成順子。你拿 92，河牌發 9 雖然是兩對，還是會輸。河牌發 K，你也會輸。除此之外都能贏，連對方想補一對的 J，都會幫你湊成順子。',
      '換成 93，對手還是 KJ，現在卻輪到你要追。能贏的是四張 6、三張 J 和三張 3。44 張河牌裡面，能贏的從 38 張掉到 10 張。',
      'A7 也已經有一對，但河牌發 J 會輸給對手的一對 J。面對同一組 KJ，92 比 A7 更有利。'
    ],'小盲拿 K🔷J☘️，全下時三手牌各有多少勝率？',()=>duel(beatTwo,kingHigh),
      '有些詐唬原本就贏過你的聽牌。自己現在有沒有一對，會改變誰需要追。'),
    {...step('對手換成 8❤️6❤️，河牌中 9 也贏不了',[
      '小盲已經有一對 8。你拿 92，河牌發 9 會有兩對，但小盲用 6、7、8、9、T 湊成順子，你還是輸。',
      '這次還有四張 J，6 被小盲拿走一張，只剩三張。再加兩張能讓你湊成三條的 2，合計九張。換成 93 就只剩七張。前面底對多了二十八張能贏的牌，這回只多兩張 outs。',
      '輪到 A7。河牌來 A 或 7 能贏，一共五張。明明現在有一對 7，面對這手 86，反而是三手裡最不想跟的。'
    ],'小盲拿 8❤️6❤️，誰有最多機會反超？',()=>duel(beatTwo,underPair),
      '試試河牌 9☘️，再把小盲換成 K🔷J☘️。兩次都輸，對手湊出來的順子卻不一樣。'),
      riverStudy:{board,seats:['BB','SB'],hands:[beatTwo,[underPair,kingHigh,kingTen]],initial:'9c'}},
    step('對手拿 K🔷T☘️，三張 9 又能算回來',[
      '大盲拿 92，對手有頂對。換成這組 KT，對手沒有 J 也沒有 6。河牌發 9，大盲這次就真的能用兩對贏。',
      '四張 6 和四張 J 都在。再加兩張 2、三張 9，一共十三張。93 仍然可以靠八張能成順的牌反超，但河牌一張 9 或 3 都不夠。'
    ],'對手拿頂對，底對加雙頭順有多少勝率？',()=>duel(beatTwo,kingTen),
      '底對多出來的價值，對上 KJ、86 和 KT，分別是多贏二十八張、兩張和五張。'),
    step('把三種例子放回小盲的整個範圍',[
      '你拿 92，小盲推回來的牌裡，有約 18% 連一對都沒有。對上這些牌，92 有將近 85% 的勝率。換成 93，對上沒對子的牌卻只剩約 21%。',
      '小盲還有接近六成是只有一對。這部分 92 的勝率也比 93 高約 8%。最後把兩對和順子一起算進去，92 有約 36%，93 卻只剩 17%。',
      '打了 5bb 被推，現在還要補 15.5bb。最後底池有 61bb，需要 25.41% 才能打平。A7 有 23.8%，雖然比 93 好，還是差一點。'
    ],'大盲面對小盲過牌全下，誰達到跟注門檻？',()=>chance(five,beatTwo),
      '每換一組大盲的牌，都要從小盲的全下範圍重新扣掉重複花色的組合。'),
    step('明明只差一個點數，做錯決定會差多少？',[
      '拿 92 棄牌，少賺約 6.19bb。拿 93 跟注，多虧約 5.05bb。拿 A7 跟注則是虧約 0.98bb。',
      '所以不能把所有雙頭順放在一起，決定一律要跟或一律要棄。這裡 2 比 3 好的原因，要分成兩件事看。對上沒對子的牌，你可能已經領先。對上一對，你又多了一些湊成兩對或三條的河牌。'
    ],'跟注比棄牌多賺多少？',()=>paid(five,beatTwo),
      '用原解兩個動作的 EV 相減。已經打進去的 5bb，兩邊都不重複扣。','bb','call'),
    step('如果轉牌發 7♠️，這個差距還在嗎？',[
      '翻前和翻牌都不變，大盲轉牌仍然打 5bb 面對全下。現在 92 和 93 都只能用公牌的一對 7。兩手的勝率顯示出來剛好一樣，跟注都要虧約 4.93bb。',
      '反過來，原本離打平還差一點的 A7 現在是三條。再看一次這三手牌，就能看出剛才讓 92 比 93 更好跟的關鍵，是那一對 2 在特定對抗裡的作用。'
    ],'轉牌改成 7♠️，再算一次面對全下的勝率',()=>chance(seven,beatTwo),
      '兩張轉牌的跟注價格相同。改變的是自己和對手拿來打光的牌。')
  ],
  transfer:'實戰用 92 對上 86，河牌發 9。你中兩對，這張牌能讓你反超嗎？',
  resolution:'不能。對手拿 6，桌上有 7、8、9、T，已經能湊成順子。只有先確認這張 9 不會幫對方湊成更強的牌，才能把它算進去。',
  rule:'有對子的聽牌，先看現在能贏過哪些詐唬。再把對方的成牌分開，逐一查哪些兩對、三條真的能反超。'
});

const eachPrice=read=>twoAces.flatMap(h=>prices.map((id,i)=>[
  boardText(h)+(i?' 打 5bb':' 打 2bb'),read(id,h)
]));
const aceCall=dealLesson(two,aceJack,[called,blank,wager,raises[0],raises[1],five],{
  id:'blind-ten-ace-jack-call',title:'一對 7 要棄，A high 卻跟得了全下？',
  tags:[...tags,'AJo','A7o','卡順','阻擋效應'],
  focusByNode:{[blank]:'76s',[raises[0]]:'76s',[raises[1]]:'76s'},
  holding:'AcJh',
  intro:'30bb 盲戰。小盲 limp，你拿 A☘️J❤️ 在大盲加到 3.5bb，小盲跟。翻牌 T❤️8🔷7☘️，小盲先打 6bb，你跟。轉牌 2♠️，小盲過牌，你在 20bb 的底池只打 2bb，小盲全下 20.5bb。',
  question:'你的牌還是 A high。假設你拿的是 A🔷7❤️，已經有一對 7。看到小盲全下，哪一手比較想跟？',
  feedback:'這兩手面對小盲的過牌，都是過牌和下注混合。先看已經打了 2bb 的情況，再把同一手牌放到打 5bb 被推回來的局面。只差 3bb，跟注門檻和對手拿來推的牌都會變。',
  sections:[
    step('只打 2bb，遇到全下反而需要更高勝率',[
      '小盲推回來，跟到底的底池都是 61bb。如果你剛才打了 2bb，還差 18.5bb。打了 5bb，只差 15.5bb。',
      '所以碰到同樣大的全下，先打小注的那一次，跟注需要的勝率接近 30.33%。打 5bb 則只要 25.41%。這是看完對方全下才需要的價格，還不能拿它決定一開始該打多少。'
    ],'與其只看小盲推多少，先看大盲還要補多少',()=>
      prices.map((id,i)=>[i?'先打 5bb':'先打 2bb',threshold(id)]),
      '每一列都用還要補的金額除以 61bb。'),
    step('對手推回來，AJ 有兩次都比 A7 好跟',[
      '大盲打 2bb，AJ 對小盲全下的勝率是 30.56%，只比門檻高一點。A7 則只有 28.49%，要棄牌。',
      '把下注換成 5bb，AJ 降到 28.11%，A7 剩 23.80%。兩手牌的勝率都下降，AJ 仍然跟得下來，A7 還是要棄牌。',
      '要看懂 AJ 的優勢，先找一手會推的成牌，看看 AJ 和 A7 哪一手比較有機會反超。'
    ],'看到小盲全下，這兩手牌各有多少勝率？',()=>eachPrice((id,h)=>pct(equity(id,h))),
      '每一組都是對應那個下注尺寸，小盲真正推回來的範圍。'),
    {...step('對手的 8 和 T 都比 7 大',[
      '固定小盲拿 8❤️6❤️。大盲拿 A7，河牌三張 A 或兩張 7 可以反超，合計五張。換成 AJ，三張 A、三張 J 和四張 9 都能贏，一共有十張。',
      '為什麼四張 9 都能算？小盲的 6 能用 9 湊成 T 高順，可是大盲有 J，能組成更大的 J 高順。',
      '小盲換成 K🔷T☘️。你拿 A7 仍然只有五張，AJ 也還是十張。面對這兩手一對，A7 雖然比 AJ 目前強，真正打光以後卻只剩一半勝率。'
    ],'小盲拿 86 或 KT 推，大盲 AJ 和 A7 各有多少勝率？',()=>
      [underPair,kingTen].flatMap(v=>duel(twoAces,v).map(([h,x])=>[h+' 對 '+v[0]+v[2],x])),
      '試著把河牌換成 J♠️、7🔷 和 9☘️，看看哪一手可以把底池留下來。'),
      riverStudy:{board,seats:['BB','SB'],hands:[twoAces,[underPair,kingTen]],initial:'9c'}},
    step('有一手一對，A7 很希望碰到',[
      '讓小盲改拿 7♠️6♠️，情況又反過來了。大盲拿 AJ，還是要靠兩張高牌或卡順反超。大盲拿 A7，現在已經是同一對，而且踢腳更大。',
      '河牌不出 6 或 9，A7 就可以贏。剩下三張 6 會讓對手湊兩對，四張 9 則讓對手成順。其餘三十七張都是 A7 贏。'
    ],'小盲拿 7♠️6♠️ 推，大盲的兩手牌誰比較想跟？',()=>duel(twoAces,lowSeven),
      '都是一對 7，自己拿的 A 從一張高牌變成能直接決定輸贏的踢腳。'),
    step('打得多一點，反而把最想遇到的 76 留在跟注範圍',[
      '再看小盲有多常拿 76 推。大盲拿 A7 打 2bb，看到全下的時候，小盲有約 6% 是 76。打 5bb 再被推，這個比例只剩約 0.3%。',
      '這裡有兩件事。第一，A7 自己就拿走一張 7，比 AJ 少碰到一些 76。第二，小盲的 76 遇到 5bb 更願意直接跟注。你打到 5bb 再看到對手推回來，能靠踢腳贏的這一群就少了很多。',
      '小盲還能換別的牌推，不能只用 76 推算全部的落差。不過這次，A7 的勝率少了快 5%，剛好把價格變好的部分抵掉了。'
    ],'大盲打了多少，會改變小盲全下範圍中 76 的比例',()=>
      eachPrice((id,h)=>share(range(id,h),r=>r.key.startsWith('76'))),
      '這裡問的是已經看到全下，小盲有多少是 76。每列都重新扣掉大盲的手牌。'),
    step('哪一次跟注比較值得花時間想？',[
      'AJ 打 2bb，跟注只比棄牌多賺約 0.14bb。對手如果少拿一些沒對子的牌過牌加注，這種接近打平的跟注就會先受到影響。',
      'AJ 打了 5bb 以後雖然勝率更低，跟注卻比棄牌多賺約 1.65bb。A7 兩次跟注都要虧約 1bb。看到一手有對子、一手沒有，還不能判斷誰比較適合跟注全下。'
    ],'大盲如果選擇跟注，比棄牌多賺多少？',()=>eachPrice((id,h)=>gain(id,h,'C','F',3)),
      '前兩列拿 AJ，後兩列拿 A7。兩個下注尺寸各自對應不同的全下範圍。','bb','call')
  ],
  transfer:'如果對方很少拿 76 推，改拿更多 KT 推，對你的 AJ 和 A7 影響會一樣嗎？',
  resolution:'固定剛才的花色和被換掉的組合數。AJ 對這兩手都是十張 outs，勝率一樣。A7 從領先 76 變成落後 KT，影響大得多。',
  rule:'比較 A high 和小對子，先看小對子能贏過對方哪些一對。遇到兩手都落後的情況，再看誰有更多真的能贏的河牌。'
});

export const blindTenCalls=[nineTwo,aceCall];
