import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {matchups} from './turn-responses.js';
import {checkDown,compare,equity,example,faces,pct,price,range,rate,rivers,share} from './seated-evidence.js';

const flop='hj3-7d6c5c',call=flop+'-X-vs-R3p8';
const free=flop+'-X-X-9c',paid=call+'-C-9c';
const behind=[free+'-X',paid+'-X'],delay=free+'-X-vs-R3p8',barrel=paid+'-X-vs-R5p7';
const first=[flop,flop+'-X',call];
const draw='AdTc',pair='Ah9d',dry='AdTd';
const both=(ids,label,c,filter)=>compare(ids,label,id=>share(range(id,c),filter));
const over=({key})=>['AA','KK','QQ','JJ','TT'].includes(key);

function afterShove(){
  const {seats,pot}=planReplay(nodes[behind[1]]).steps.at(-1);
  const stack=seats.find(s=>s.name==='BTN').behind;
  const {due}=price(barrel);
  const jam=replyEquity(barrel,draw).actions.find(a=>a.code==='RAI');
  return [['跟注門檻',pct((stack-due)/(pot+2*stack))],['對全下權益',pct(jam.equity)]];
}

export const seatedSeven=[
  {
    id:'seated-turn-button',title:'765 轉出 9☘️，BTN 拿 A high 和頂對，怎麼剛好對調？',
    tags:['Chip EV','30bb','3bet','轉牌','HJ','BTN','ATo','A9o','半詐唬'],
    ...example(draw,behind[1],behind[0],[...first,free,paid,delay],barrel),
    holding:draw,
    focusByNode:{[flop]:'KQo',[call]:'KQo',[free]:'KQo',[paid]:'T8s',[delay]:'KQo',[barrel]:'AJo'},
    intro:'30bb，HJ 開到 2.1bb，BTN 拿 A🔷T☘️ 加到 6.3bb，HJ 跟。翻牌 7🔷6☘️5☘️，HJ 過牌，BTN 打 3.8bb 被跟。轉牌 9☘️，HJ 再過。BTN 拿這手 AT 有 93.4% 會再打 5.7bb。把翻牌改成雙方過牌，同樣轉 9☘️，HJ 再過，BTN 卻有 94.3% 會過牌。兩次都還有機會補成順子或同花，為什麼一次想下注，另一次想免費看河牌？',
    question:'手上有 A🔷T☘️ 和 A❤️9🔷 兩個選擇。先替兩條翻牌路線各挑一手來打。若挑的是頂對，能不能說出一手原本會被它打走、現在卻不在對方手上的牌？',
    feedback:'翻牌雙過，BTN 拿 A❤️9🔷 打 25% 底池超過八成。翻牌已打過，被選中開第二槍的卻是 A🔷T☘️。回到 HJ 手裡的一組 K high，就能看到兩手牌為什麼想要不同的結果。',
    sections:[
      {title:'先確定兩手牌都有機會走完這兩條路',paragraphs:[
        'BTN 翻前拿 A🔷T☘️ 有 16% 加到 6.3bb。翻牌面對過牌，67% 過牌，25.4% 打 3.8bb。乘回去，兩條路各留下 0.107 和 0.041 組。後者不到前者一半，但都可以拿來比較。',
        'A❤️9🔷 翻牌聽一張 8 成順，過 62%，打 3.8bb 約 17%。9☘️ 到了，這手變頂對。A🔷T☘️ 則沒中對，但再來梅花可以成花，來 8 還能接上比公共牌更大的順子。',
        '翻牌沒打那桌，轉牌的 25% 底池是 3.8bb。翻牌打過，底池從 15.1bb 變 22.7bb，25% 底池也跟著長到 5.7bb。圖裡只比較這個底池比例接近的尺寸。',
      ],chart:chart('輪到 BTN，哪一手會打 25% 底池？',()=>[draw,pair].flatMap(c=>[
        ['雙過 '+(c===draw?'AT':'A9'),rate(behind[0],c,'R3.8')],
        ['打過 '+(c===draw?'AT':'A9'),rate(behind[1],c,'R5.7')],
      ]),'A9 的兩列相差約 80%。看 AT 要往相反方向讀，翻牌放過對手一次，轉牌幾乎不再用這個尺寸。','raise','%',0)},
      {title:'假設有人願意免費發完，誰比較高興？',followCombo:draw,paragraphs:[
        '翻牌雙過，轉牌 HJ 又過，A🔷T☘️ 還能拿到約 53.4% 的底池。BTN 在有位置的一邊，此時過牌就一定能看河牌。即使沒補到，還有機會拿 A high 攤贏。',
        '若翻牌打 3.8bb 被跟，這手牌對同樣過牌的 HJ 只剩約 33.8%。頂對也從約 64% 掉到 53%。兩手的權益都下降，下注頻率卻往不同方向走。換句話說，光看對手跟注一注後變強了，仍分不出要把哪一手留給河牌。',
        '拿 HJ 的 K❤️Q♠️ 來看。翻牌雙過，這手還在 HJ 的範圍裡，轉牌有 96.7% 會再過。若 BTN 翻牌打 3.8bb，HJ 拿這組 KQ 每次都會棄牌。如果兩家都沒打，把同一注留到轉牌再打，這手 KQ 仍有 99.8% 會棄。BTN 用哪一手打掉它，差別在哪裡？',
      ],chart:chart('HJ 在 9☘️ 過牌，BTN 對整個範圍的攤牌權益',()=>[draw,pair].flatMap(c=>
        compare(behind,c===draw?'AT':'A9',id=>pct(suitDecision(id,c).equity))
      ),'分母已經排除拿不到的底牌。若先看 HJ 會跟哪些牌才算勝率，就看不見過牌能保留多少價值。')},
      {title:'K❤️Q♠️ 棄掉時，哪一手多拿得比較多？',paragraphs:[
        '對 A❤️9🔷，KQ 有三張 K 和三張 Q 能反超。四張 8 會讓公共牌成順，兩邊都只能平分。若打掉它，頂對就省去六張會輸、四張要分的河牌，相當於 44 張裡多贏 8 張，因為每次平分只算半張。',
        '對 A🔷T☘️，K☘️ 和 Q☘️ 反而讓 BTN 成花。四張 8 也都由 BTN 獨贏。讓這手 KQ 棄掉，AT 只省下四張會輸的河牌。光看這一組，保護頂對的好處是保護 A 高的兩倍。',
        '把河牌停在 8☘️，先讓 HJ 拿 K❤️Q♠️。BTN 拿 A❤️9🔷 只能跟對方一起用公共牌，換成 A🔷T☘️ 就能用 T☘️ 成花獨贏。現在 HJ 只要把 Q♠️ 換成 Q☘️，這張 8☘️ 就改由 HJ 收走整池。',
        '翻牌打過就找不到這一組 KQ 了。固定 BTN 的 A🔷T☘️ 再數一次，HJ 沒中對、沒順子也沒梅花的散牌，從轉牌過牌範圍的 45.6% 掉到 12.3%。',
      ],chart:chart('BTN 拿 A🔷T☘️，HJ 轉牌過牌後還有什麼？',()=>{
        const type=t=>madeCategory(nodes[paid].board,t.combo);
        return [...both(behind,'無梅花散牌',draw,t=>!t.combo.includes('c')&&type(t)===0),
          ...both(behind,'順以上',draw,t=>type(t)>=4)];
      },'散牌那兩列排除了有一張梅花的高牌。篩掉很多原本能輕鬆打掉的牌以後，第二槍還要能承受對手繼續放錢。',null,'%',0),
        riverStudy:{board:nodes[behind[0]].board,seats:['BTN','HJ'],hands:[['AdTc','Ah9d'],['KhQs','KhQc']],initial:'8c'}},
      {title:'AT 第二槍打掉的牌，有多少原本就贏它？',paragraphs:[
        '翻牌打過，現在 BTN 用 A🔷T☘️ 打 5.7bb，HJ 會棄約 25%。只看這批棄牌，假設直接攤牌，BTN 竟然只能拿約 44.6%。這代表底池超過一半的份額原本會分給對手。',
        '例如 A❤️J♠️ 現在用 J 踢腳贏過 T，卻會棄掉。換成 A☘️J❤️ 就全部直接推。BTN 就算再來梅花也輸，能靠三張 T 和三張非梅花的 8 獨贏，44 張裡只剩六張。',
        '但換成 T❤️8❤️ 推回來，BTN 還有九張梅花可以成花，另兩張非梅花的 8 能平分。對手現在有順子的那一組，反而比較容易追回來。',
      ],chart:chart('翻牌跟注 3.8bb 的 HJ，面對第二槍怎麼回？',()=>{
        const {fold,call,raise}=replyEquity(barrel,draw);
        return [['棄牌',pct(fold.share)],['跟注',pct(call.share)],['全下',pct(raise.share)]];
      },'只固定 BTN 的底牌，再將 HJ 每組能走到這裡的分量乘上行動比例。這三列是對手的反應，和 BTN 有多常打 5.7bb 要分開看。',['fold','call','jam'],'%',0)},
      {title:'遇到最不想看的全下，先把已經打的扣掉',paragraphs:[
        '兩家翻牌後各剩 19.9bb。BTN 打了 5.7bb，HJ 過牌全下，現在只差 14.2bb，跟完底池 62.5bb。跟注門檻是 22.72%，用整筆 19.9bb 去除會多算 9%。',
        'A🔷T☘️ 對這批全下約有 30.08% 攤牌權益，乘上 62.5bb 再減 14.2bb，跟注比棄牌多約 4.6bb。這只有走到被推的時候才成立。',
        '回到 BTN 還能選擇過牌時，打 5.7bb 比過牌多約 0.43bb。A❤️9🔷 打同一注卻少約 0.08bb。後者差距很小，值得記住的是前者壓得走贏自己的牌，碰到反擊也付得起。',
        '改拿 A☘️T🔷，翻牌也打 3.8bb 被跟，轉牌約 77% 打 5.7bb，另有約 20% 打 11.35bb。先打 5.7bb 遇到全下，仍有約 37.5% equity。從 T☘️ 換成 A☘️，除了能追更大的同花，也拿走了 HJ 原本能用 A☘️ 半詐唬的組合。',
      ],chart:chart('A🔷T☘️ 面對 HJ 過牌全下，要不要跟注全下？',afterShove,
        '門檻只算這次跟注還要補的籌碼。對手有些聽牌讓 T☘️ 失效，仍要把其他會推的順子、暗三條和半詐唬一起放回來。',[null,'call'])},
      {title:'同樣能被頂對打敗，哪一組 KQ 願意棄？',paragraphs:[
        '回到翻牌雙過那桌。K❤️Q♠️ 和 K❤️Q☘️ 都還沒中對。後者對 A❤️9🔷 有十四張能贏，另外三張能分。打掉它的好處大得多，但你打 3.8bb，它真的會走嗎？',
        'K❤️Q☘️ 在 9☘️ 只有約 16% 過牌。這一小部分遇到 3.8bb，約 42% 跟，57% 加到 11.3bb，剩下也會加注，幾乎沒有一手讓你直接收池。Q☘️ 讓它有機會在河牌成花，又擋掉 BTN 一部分已經成花的牌。',
        '再看 HJ 過牌後面對這一注的全部 KQ。九組沒梅花的至少棄 99%，七組帶梅花的最多棄 0.1%。下次想保護頂對，先分開算。前一批能打掉，值得算省下哪幾張河牌。後一批會繼續，得接著想被跟或被加注後還能拿回多少。',
      ],chart:chart('HJ 面對 3.8bb，兩組 KQ 在哪一街棄牌？',()=>['KhQs','KhQc'].flatMap(c=>{
        const label=c==='KhQs'?'無梅花':'帶 Q☘️';
        return [['翻牌 '+label,rate(call,c,'F')],['轉牌 '+label,rate(delay,c,'F')]];
      }),'兩次都是第一槍。轉牌那兩列限翻牌雙過、HJ 又過的情況，不能把翻牌的棄牌率乘進來。','fold','%',0)},
    ],
    transfer:'把梅花從 T 換到 A，改拿 A☘️T🔷。翻牌打過 3.8bb，轉牌仍然適合打 5.7bb 嗎？',
    resolution:'這手約 77% 打 5.7bb，另約 20% 打 11.35bb。打小的遇到全下還有約 37.5% 權益。換張梅花也會移除原本能拿 A☘️ 半詐唬的對手。',
    rule:'準備用 A high 開第二槍，先找一手現在贏你卻會棄的牌，再挑兩手會推的牌數河牌。拿頂對想保護時，先檢查想打掉的高張有沒有跟過翻牌。',
  },
  {
    id:'seated-turn-ace-ten',title:'同樣面對 25% 底池的下注，A🔷T🔷 有 24.7% 權益還要棄？',
    tags:['Chip EV','30bb','3bet','轉牌','HJ','BTN','ATs','底池賠率','權益實現'],
    ...example(dry,barrel,free,[...first,paid,...behind,delay]),
    focusByNode:{[flop+'-X']:'KQo',[behind[0]]:'KQo',[behind[1]]:'QQ'},
    holding:'AdTd',
    intro:'8 人桌 30bb，HJ 拿 A🔷T🔷 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 7🔷6☘️5☘️ 過牌，BTN 打 3.8bb，HJ 跟。轉牌 9☘️，HJ 過牌，BTN 再打 5.7bb。',
    question:'跟注 5.7bb 後，底池是 34.1bb。你只要分到約 16.7% 就夠了，手上的 A high 還聽一張 8 成順。跟注會在哪裡出問題？',
    feedback:'HJ 拿這組 AT 每次都棄牌，跟注會少賺約 0.80bb。如果翻牌雙過，同樣的轉牌接近 25% 底池，這組 AT 卻有 97.9% 跟注。先確認兩次發到河牌時，能用哪幾張牌贏過對方最常打的牌。',
    sections:[
      {title:'先把自己曾經選過的動作補回來',followCombo:dry,paragraphs:[
        'A🔷T🔷 翻牌有後門方塊，面對 3.8bb 有 99.7% 只跟。9☘️ 切斷了同花的機會，但河牌只要發 8，就能拿 T 接上 6 到 T 的順子。HJ 約 97.6% 再過，接著才面對這筆 5.7bb。',
        '換成翻牌雙過，9☘️ 一來，HJ 自己就有約一半先打 3.8bb，只有 30.8% 過牌。現在研究的是這三成裡面，再遇到 BTN 打 3.8bb 時該怎麼回。',
        '拿這兩個決定直接比，才不會把「HJ 自己先打」和「HJ 想跟 BTN 的下注」混在一起。再放一手只有 T 是梅花的 AT 在旁邊。這手兩次都幾乎每次都跟注。',
        '再拿 A❤️T♠️ 比較。同樣沒有梅花，這手翻牌連後門同花都沒有，面對 3.8bb 已經有 93.7% 棄牌。少數跟到轉牌的組合遇到 5.7bb 也會全部棄牌。兩種 AT 在轉牌的決定相同，留下來面對第二槍的數量卻很不一樣。',
      ],chart:chart('HJ 轉牌過牌，面對 BTN 25% 底池會跟多少？',()=>[dry,draw].flatMap(c=>
        compare([delay,barrel],c===dry?'方塊':'帶 T☘️',id=>rate(id,c,'C'))
      ),'先固定 BTN 已經下注。第一組 AT 少了同花聽牌，面對第二槍時，跟注賺不賺就特別依賴對手留下的高牌。','call','%',0)},
      {title:'為什麼第一槍比較抓得到 K high？',paragraphs:[
        '找 BTN 會拿來打的 K❤️Q♠️。翻前約 9.2% 走 3bet。翻牌遇到過牌，有 96.2% 過牌，轉牌等 HJ 再過，66.6% 打 3.8bb。三個比例相乘，在 delayed c-bet 裡留下約 0.059 組。',
        '同一手 KQ 翻牌只有 1.9% 打 3.8bb。就算每次都繼續開第二槍，也只帶得來約 0.00175 組。實際走到 5.7bb 這裡，約 0.0016 組。光看願不願意開第二槍，容易漏掉第一槍已經把它篩光了。',
        '拿 A🔷T🔷 排除撞牌，把不同花 KQ 全部加起來，delayed c-bet 有 9.74%，第二槍只剩 1.24%。另一邊，超對從大約六分之一增加到四成多，尤其集中在有一張梅花的組合。',
      ],chart:chart('固定 A🔷T🔷，BTN 下注範圍裡有多少超對？',()=>{
        const ids=[delay,barrel];
        return [...both(ids,'超對',dry,over),...both(ids,'帶梅花',dry,t=>over(t)&&t.combo.includes('c'))];
      },'超對包含 TT 到 AA。後兩列也除以全部下注組合，已包含在前兩列裡。例如第二槍有 42.31% 是超對，其中 39.44% 帶一張梅花。')},
      {title:'KQ 帶一張梅花，會讓 AT 少贏整整八張',paragraphs:[
        '先對 K❤️Q♠️。A high 現在贏，只要躲開三張 K 和三張 Q 就能收池。來 8 時還能拿 T 做出更高的順子。44 張裡贏 38 張。',
        '把 Q 換成 Q☘️。這次先扣掉九張梅花，再扣兩張非梅花 K 和三張剩下的 Q。K☘️ 已經算在九張裡，不能再扣一次。對手總共能贏十四張，AT 剩三十張。',
        '再對 Q♠️Q❤️，AT 落後，三張 A 和四張 8 能反超。換成 Q♠️Q☘️，A☘️ 和 8☘️ 都不行，剩五張。兩次換牌都拿走一張能救命的 8☘️，影響最大的卻是原本領先 K high 時失去的那些 blank river。',
      ],chart:chart('指定 BTN 拿 KQ 或 QQ，A🔷T🔷 能贏的河牌張數',()=>rivers(
        barrel,dry,['KhQs','KhQc','QsQh','QsQc']
      ),'KQ 那兩列在算領先時要躲多少牌。QQ 那兩列在算落後時能追多少牌。兩種問題若都只數順子聽牌的 8，算出的價值會差很多。',null,'張',0)},
      {title:'能分到四分之一，為什麼投入六分之一底池仍然虧？',paragraphs:[
        '現在看第二槍全部組合。AT 約有 24.67% 攤牌權益。如果 BTN 答應接下來不再下注，HJ 也不再打，跟完的 34.1bb 乘上這個比例，扣掉 5.7bb，還能多拿約 2.71bb。',
        '但兩家還有 14.2bb。假設河牌 2🔷，HJ 過牌後 BTN 推，這次再跟注能拿回 14.2 除以 62.5，也就是 22.72%。K high 如果過牌，我們贏。如果它推了而我們棄牌，這個原本能分到的底池就拿不到了。',
        '這個河牌例子只是試算。資料能核對的是原解轉牌跟注比棄牌少約 0.80bb，和強制攤牌的估計相差約 3.51bb。無法光憑差額說對方在 2🔷 有多常推。',
      ],chart:chart('固定轉牌下注範圍，兩種跟注算法相差多少？',()=>checkDown([delay,barrel],dry),
        'delayed c-bet 那一桌，跟注的好處也從 3.38bb 縮到約 0.28bb，還留在正值。這個差額同時包含未來輸贏的錢，以及有人棄牌時放掉的份額。','call','bb')},
      {title:'換張梅花，這手 AT 又能跟注了',paragraphs:[
        '先換成 A🔷T☘️。如果對手是 Q♠️Q☘️，河牌再發梅花仍然輸，和兩張方塊一樣只剩五張贏牌。可是對 Q♠️Q❤️，這一次能贏十四張。判斷一張 T☘️ 的用處，得先看對方是哪一組 QQ。',
        '改拿 A☘️T🔷。對上 Q♠️Q☘️，第四張梅花能贏，還有三張 A 和三張非梅花的 8。梅花只剩八張，合計十四張。這手 AT 對整個第二槍超過四成權益，跟注比棄牌多約 8.02bb。',
        '回到 T☘️ 那手。它對整個第二槍約 31.78%，和兩張方塊面對 delayed c-bet 時的 31.63% 幾乎一樣，跟注卻能多拿約 1.19bb。底池大小和能安心攤牌的河牌都換了，不能照兩個百分比直接換算。',
      ],chart:chart('同樣面對 5.7bb，三組 AT 的攤牌權益',()=>faces(
        [dry,draw,'AcTd'],c=>pct(equity(barrel,c))
      ),'換一張梅花也會擋掉對手原本能拿的詐唬。這三列已各自扣掉撞牌，再按剩餘的下注組合重算。',null,'%',0)},
      {title:'QQ 有六種花色搭配，帶梅花的真的只占一半嗎？',paragraphs:[
        '六組 QQ 裡，三組有 Q☘️。假設它們一路都打得一樣多，A🔷T☘️ 遇到 QQ，一半能贏十四張，一半只贏五張，平均是 9.5 張。',
        '可是翻牌打過、轉牌又打 5.7bb 的 QQ 裡，帶 Q☘️ 的占了 88.5%。拿十四張乘 11.5%，再加上五張乘 88.5%，平均只贏約六張。A🔷T🔷 原本就能贏約 5.2 張。把 T🔷 換成 T☘️，對這批 QQ 平均多贏不到一張。',
        '換成 A☘️T🔷，河牌再來梅花就不用怕 Q☘️。面對同一批 QQ，平均能贏約十四張。先看對方願意連打兩槍的是哪種花色，接下來才知道手上的同花聽牌值多少。',
      ],chart:chart('只對 BTN 願意連打兩槍的 QQ，三手 AT 能分多少？',()=>
        matchups(barrel,[dry,draw,'AcTd'],[['QQ',c=>c[0]==='Q'&&c[2]==='Q']]),
        '每組 QQ 都按走到第二槍的分量計算。這裡只留下 QQ，所以三手的權益都跟上一張看完整範圍的圖不同。',null,'%',1),
        riverStudy:{board:nodes[barrel].board,seats:['HJ','BTN'],hands:[['AdTd','AdTc','AcTd'],['QsQh','QsQc']],initial:'8c'}},
    ],
    transfer:'改拿 A❤️T♠️，還是兩張都沒梅花。翻牌沒後門方塊，走到轉牌第二槍的機會一樣嗎？',
    resolution:'它翻牌面對 3.8bb 就有 93.7% 棄牌。即使翻牌跟注，轉牌 9☘️ 過牌後遇到 5.7bb，HJ 也每次都棄牌。兩手轉牌答案一樣，差別早在前一街就出現了。',
    rule:'面對小注，先挑出一組你現在能贏的散牌，查它有多常在上一街下注。還有後手時，把保證攤牌的試算和跟完還得再做一次決定的價值分開。',
  },
];
