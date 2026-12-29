import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {madeCategory} from '../../runout.js';
import {equity,example,faces,gain,pct,price,range,rate,rivers,riverShares,round,share,weightedEquity} from './seated-evidence.js';

const flop20='c20-BTN-Ks7d2h-X-vs-R1p1',flop50='c50-BTN-Ks7d2h-X-vs-R1p2';
const raises=[flop20+'-vs-R3p65',flop50+'-vs-R4'];
const [short,deep]=raises.map(id=>id+'-C-9c');
const leads=[short+'-vs-R4p2',deep+'-vs-R11p7'];
const afterChecks=[short+'-X-vs-R7p05',deep+'-X-vs-R11p7'];
const flat20=flop20+'-C-9c',flat50=flop50+'-C-9c';
const pair='AdAc',top='AdKd',weak='Kd8d',kings=[pair,top,weak];
const ace='Ad7h',queen='Qd7h',eight='8h7h',sevens=[ace,queen,eight];
const both=(ids,label,read)=>ids.map(id=>[nodes[id].depth+'bb '+label,read(id)]);

export const raisedDepth=[
  {
    id:'raised-turn-depth',title:'AA 面對第二槍，20bb 推光，50bb 加到 24.1bb？',
    tags:['Chip EV','20bb','50bb','BTN','BB','過牌加注','轉牌','AA','AKs','K8s','全下'],
    ...example(pair,leads[1],flat50,[leads[0],...raises,short,deep,flat50+'-X']),
    focusByNode:{[short]:'KTo',[deep]:'22',[flat50]:'KTo'},
    holding:'AdAc',
    intro:'50bb，BTN 拿 A🔷A☘️ 開到 2.3bb，大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，BTN 打 1.2bb，被加到 4bb，BTN 跟。轉牌 9☘️，底池 14.1bb，大盲打 11.7bb。你還有 43.7bb，這次投入多少籌碼？',
    question:'先從跟注、加到 24.1bb 和全下選一個。再把起手籌碼縮到 20bb，大盲只打 4.2bb，你會怎麼用剩下的 14.35bb？兩次想加注，理由相同嗎？',
    feedback:'短碼這組 AA 有超過 99% 直接推。深碼常用的加注是到 24.1bb，仍有將近二十個大盲在後面。把深碼也改成推，損失最明顯的其實是另一手牌。先看看大盲兩種第二槍各自留下什麼。',
    sections:[
      {title:'深碼那桌，翻牌就先分掉一半的 AA',followCombo:pair,paragraphs:[
        '先回到 20bb 的行動。BTN 開到 2bb，大盲跟，翻牌還是 K♠️7🔷2❤️。大盲過牌，BTN 打 1.1bb，大盲加到 3.65bb，BTN 再投入 2.55bb。這時底池 12.8bb，雙方各剩 14.35bb。',
        'A🔷A☘️ 面對翻牌加注全部平跟。到了 50bb，面對 4bb 的加注，只有 45% 平跟，約 53% 加回 8.65bb。別被這個比例嚇到。這次加回去跟平跟的 EV 只差約 0.002bb。',
        '所以在深碼這張轉牌上，手裡這組 AA 只剩約 0.23 組。A🔷K🔷 卻有約 0.63 組，因為它在翻牌幾乎都跟。這些組數能說明哪手牌更常走到轉牌。至於 BTN 拿 AA 要不要加注，還得先看大盲用什麼牌打第二槍。',
      ],chart:chart('BTN 被過牌加注，翻牌有多常平跟？',()=>[pair,top].flatMap(c=>
        both(raises,boardText(c),id=>rate(id,c,'C'))
      ),'兩桌都是大盲跟開池，翻牌再過牌加注。起手籌碼改變時，開池和翻牌加注的實際金額也有變，這裡比較的是兩條完整路線。','call')},
      {title:'看到大盲下注之前，有些兩對還在',paragraphs:[
        '現在兩桌都發 9☘️。先把大盲的牌翻成 K☘️2🔷，這手在翻牌就是兩對。到了 20bb 的轉牌，約 98% 先過，剩下打 2.55bb。輪到 BTN 看見 4.2bb，這手已經被排除了。',
        '改在 50bb，K☘️2🔷 約 40% 會打 11.7bb。還有一手更強的 2♠️2🔷，來到這裡有超過 98% 會打 11.7bb。另一邊，K☘️T❤️ 這種單對兩次都在，短碼約 74% 走 4.2bb，深碼約 96% 走 11.7bb。',
        '固定 BTN 的 A🔷A☘️，20bb 這筆下注在原解裡沒有兩對以上，單對 K 占約 55%。深碼兩對以上升到約 16%，單對 K 剩三分之一。這次看到大注，確實多出一批目前打贏 AA 的牌。',
      ],chart:chart('BTN 拿 AA，大盲下注裡有多少單對 K 和兩對以上？',()=>[false,true].flatMap(strong=>
        both(leads,strong?'兩對以上':'單對 K',id=>share(range(id,pair),r=>{
          const made=madeCategory(nodes[id].board,r.combo);
          return strong?made>=2:made===1&&r.key.includes('K');
        }))
      ),'先把兩張 A 拿掉，再依大盲走到這筆下注的比例數牌。20bb 的數字只適用於他已經打 4.2bb 的時候。')},
      {title:'換成 AK，有三張 A 能救你，還是兩張？',paragraphs:[
        '先固定大盲拿 K☘️T❤️，讓 BTN 分別拿 AA 和 AK。對上 AA，大盲河牌中 T 或 K 都能反超。對上 AK，中 T 一樣能贏，發 K 卻是兩家都有三條，大盲輸了踢腳。所以 AA 贏三十九張，AK 贏四十一張。',
        '大盲換成 K❤️9🔷，已經中兩對。AA 能靠剩下兩張 A 變三條，或者等 7、2 任一點數在河牌配對。這時你有 A 和 7 或 A 和 2 兩對，靠較大的一對 A 贏過對方的 K 和 9。兩張加六張，八張能贏。',
        '拿 A🔷K🔷，河牌發 7 或 2，對方還是可以選 K 和 9 兩對，贏我們的 K 和小對。發 K 更糟，對方變成葫蘆。只有三張 A 有用。換成 2♠️2🔷，連中 A 都追不上，這時才是 AA 的兩張 A 特別重要。',
      ],chart:chart('對深碼的三手第二槍，BTN 各能贏幾張河牌？',()=>['KcTh','Kh9d','2s2d'].flatMap(other=>
        [pair,top].map(c=>[c[0]+c[2]+' 對 '+other[0]+other[2],rivers(deep,c,[other])[0][1]])
      ),'這些都是大盲會打 11.7bb 的具體組合。最後一手是暗三條，AK 就算河牌成三條 K，對手也已經有葫蘆。',null,'張')},
      {title:'同樣說加注，大盲需要多補多少？',paragraphs:[
        '回到 20bb。大盲出 4.2bb，BTN 平跟，底池會有 21.2bb，河牌各剩 10.15bb。若 BTN 直接推到 14.35bb，大盲要補的也正好是 10.15bb，補完總共 41.5bb。這次真的只剩一個跟棄決定。',
        '深碼那桌，BTN 平跟 11.7bb，底池 37.5bb，河牌各剩 32bb。要是改加到 24.1bb，大盲補到這個數字只需要再放 12.4bb。假設他平跟，兩家各有 19.6bb，底池 62.3bb。大盲也還能現在就推回來。',
        '所以圖中 50bb 那組加注對大盲來說，跟注要投入的籌碼只比短碼多兩個多大盲。比較大的差別是，後面還有一筆將近二十個大盲的風險。',
        '再看大盲的 J🔷T☘️。這手在短碼約 97% 打 4.2bb，深碼約 95% 打 11.7bb。假設 BTN 亮出這組 AA，JT 只有四張 Q 和四張 8 能贏。短碼面對全下，靠這八張平均能拿回約 7.55bb，跟注卻得投入 10.15bb。就算河牌成順，也沒有籌碼能再收。',
        '深碼看見加到 24.1bb，若只靠成順贏錢，發出這八張能贏的河牌時，平均還要讓對手多跟多少？先把 12.4bb 乘四十四再除以八，得到 68.2bb。跟完底池已經有 62.3bb，還差 5.9bb。兩家都還有 19.6bb，對手有可能再跟這 5.9bb。',
        '如果大盲在翻牌只跟 1.2bb，轉 9☘️ 再過，底池就只有 8.5bb，兩家還剩 46.5bb。這次輪到 BTN 拿 A🔷A☘️ 自己選尺寸，約 99.7% 打 17bb，整整兩倍底池。少了翻牌的過牌加注，雙方的範圍和要在兩街打光的籌碼比例都變了。',
      ],chart:chart('兩桌各用一種加注，哪一手最常選它？',()=>[pair,top].flatMap(c=>
        [['20bb 推 '+c[0]+c[2],rate(leads[0],c,'RAI')],['50bb 加 '+c[0]+c[2],rate(leads[1],c,'R24.1')]]
      ),'短碼的兩列是全下，深碼的兩列是加到 24.1bb。深碼的 AK 反而比 AA 更常選這筆加注。',['jam','raise','jam','raise'],'%',0)},
      {title:'深碼拿 AA，平跟會錯過多少？',paragraphs:[
        '50bb 那組 AA 平跟約值 23.395bb，加到 24.1bb 約值 23.394bb。原解比較常選後者，但差距幾乎看不到。AK 這兩種打法相差約 0.008bb，同樣很接近。',
        '再把踢腳換成 8🔷。BTN 拿 K🔷8🔷 有約 91% 跟注，偶爾加到 24.1bb。加注只比跟注少賺約 0.018bb。但這兩個選項很接近，全下也一樣嗎？',
        '如果把這三手都改成全下呢？大盲原本只要補 12.4bb，現在得補 32bb。哪些牌還願意跟注全下，直接影響 BTN 能從棄牌拿到多少。跟完就能攤牌，可以直接算出大盲打平需要的權益，約是 32%。',
        '再拿剛才的 J🔷T☘️ 驗一次。對明牌的 AA，就算最後能分的是 101.5bb，乘八除以四十四也只回來約 18.45bb。如果他得跟注 32bb，他就沒有理由靠這八張跟注全下。實戰中大盲還得估計 BTN 有多常拿聽牌全下。這裡先固定對手拿 AA，才看得清楚價格改變的影響。',
      ],chart:chart('50bb，加到 24.1bb 和平跟的 EV 差',()=>faces(
        kings,c=>gain(leads[1],c,'R24.1','C',3)
      ),'小數點後面的微小差距要考慮求解精度。這張圖只比較兩個原解選項，還不能說把加注換成全下也一樣。','raise','bb',0)},
      {title:'考慮全下，先看踢腳較弱的那一手',paragraphs:[
        '20bb 的 AA 推比跟多約 0.004bb。到 50bb，直接推少約 0.165bb。差距有放大，不過拿 AA 來檢查這個簡化，還看不出它最容易出錯的地方。',
        '深碼拿 K🔷8🔷 平跟約值 3.74bb，推只剩約 2.10bb。這手對大盲下注原本還有 54% 左右的贏面，可是一旦自己推，大盲就有機會棄掉那些較弱的牌。這是推和跟的收益差，沒有把對手跟注全下的比例當成已知。',
        '要看 K8 為什麼差這麼多，先回到短碼那桌。大盲拿 K☘️4♠️ 打 4.2bb。河牌配對一張 7 或一張 9，BTN 的踢腳還有用嗎？',
      ],chart:chart('改成直接全下，和跟注差多少？',()=>kings.flatMap(c=>both(
        leads,c[0]+c[2],id=>gain(id,c,'RAI','C',3)
      )),'每一手都用同一桌的跟注作比較。50bb 拿 K🔷8🔷，全下 43.7bb 比加到 24.1bb 多放 19.6bb，EV 卻少約 1.63bb。','jam','bb'),
        riverStudy:{board:nodes[leads[0]].board,seats:['BTN','BB'],hands:[['Kd8d','AdAc','AdKd'],['Kc4s','KcTh']],initial:'7s'}},
      {title:'大盲少打了很多頂對，K8 怎麼反而更難受？',paragraphs:[
        'K🔷8🔷 對 K☘️4♠️，河牌發 7♠️，兩家都用 K、7 兩對，最大的踢腳是桌上的 9，平分。改發 9♠️，兩家都有 K、9 兩對，這次剩下的公共牌最大只有 7，手裡那張 8 剛好能贏。',
        '為什麼特別挑 K4？固定 K🔷8🔷，大盲會用 K3 到 K6 打 4.2bb，合計占整筆下注約 16%。這批牌都和 K4 一樣，讓我們贏 35 張、平分 6 張。光靠這四種較差的頂對，就拿到約 13.8% 的攤牌權益。到了 50bb 的 11.7bb 下注裡，這四手全都不見了。',
        '對上單對 K 以外的牌，深碼反而多拿了約 4.5%。可是從單對 K 拿到的份額少了約 16.6%，整體權益還是從 66% 掉到 54%。下次拿弱頂對，先找對手會拿來下注、踢腳又比你小的那幾手，再決定這一對值多少錢。',
      ],chart:chart('BTN 拿 K🔷8🔷，攤牌權益裡有多少來自單對 K？',()=>[true,false].flatMap(king=>
        both(leads,king?'單對 K':'其他牌',id=>{
          const rows=riverShares(id,weak);
          const group=rows.filter(r=>(r.key.includes('K')&&madeCategory(nodes[id].board,r.combo)===1)===king);
          return pct(weightedEquity(group,rows));
        })
      ),'每列都乘過這群對手占整筆下注的比例。把同一桌的兩列加起來，才是 K8 對上整筆下注的攤牌權益。',null,'%',1)},
    ],
    transfer:'50bb，大盲翻牌若只跟 1.2bb，轉牌 9☘️ 再過牌，BTN 拿 A🔷A☘️ 還會打小注嗎？',
    resolution:'底池是 8.5bb，兩邊各有 46.5bb。AA 約 99.7% 打 17bb，剛好兩倍池。這次換成 BTN 自己先定價，大盲也沒用翻牌加注篩過範圍。',
    rule:'比較兩個深度的加注，先算對手現在要補幾個大盲，跟完又剩多少。想把加注都簡化成全下，可以先拿這三手裡踢腳最弱的頂對，看看還剩哪些更差的牌願意跟。',
  },
  {
    id:'raised-turn-blind',title:'大盲拿 A🔷7❤️ 再過一次，20bb 幾乎都棄，50bb 卻跟九成？',
    tags:['Chip EV','20bb','50bb','BTN','BB','過牌加注','轉牌','A7o','87s','抓詐'],
    ...example(ace,afterChecks[0],flat20,[afterChecks[1],flop20,flop50,short,deep,short+'-X',deep+'-X',flat20+'-X-vs-R6p4']),
    focusByNode:{[short+'-X']:'ATo',[deep+'-X']:'97s'},
    holding:'Ad7h',
    intro:'20bb，BTN 開到 2bb，大盲拿 A🔷7❤️ 跟。翻牌 K♠️7🔷2❤️，大盲過牌，BTN 打 1.1bb，大盲加到 3.65bb，BTN 跟。轉牌 9☘️，大盲過牌，BTN 在 12.8bb 裡打 7.05bb。你手上剩 14.35bb。',
    question:'這次拿一對 7 跟嗎？如果起手改成 50bb，對手在 14.1bb 裡打 11.7bb，跟注需要更高的權益，你還想跟嗎？先寫下兩邊最怕對手拿的牌。',
    feedback:'原解這組 A7 在短碼只跟 3%，到了深碼跟 90.4%。如果你猜是深碼那桌跟了能賺很多，先別急著下結論。兩桌跟注比棄牌多的錢，都不到 0.02bb。真正有差的是手裡那張 A 換成什麼。',
    sections:[
      {title:'這一對 7 怎麼會在翻牌把底池造大？',followCombo:ace,paragraphs:[
        '先把 50bb 那桌交代清楚。BTN 開到 2.3bb，大盲跟。翻牌大盲過牌，BTN 打 1.2bb，大盲加到 4bb，BTN 跟。兩邊各剩 43.7bb，看同一張 9☘️。大盲過牌，BTN 打 11.7bb。',
        '回到翻牌，大盲拿 A🔷7❤️ 在短碼約有 91% 加到 3.65bb，深碼約有 69% 加到 4bb。這時候桌上只有一張比 7 大的公共牌。到了轉牌，9 又壓過我們，大盲兩桌都有九成以上先過。',
        '放兩個對照組。Q🔷7❤️ 同樣有一張高踢腳，8❤️7❤️ 的兩張點數卻都比 9 小。假如只按踢腳排序，手裡有 A 的那一列理應最常繼續。先看圖裡哪一桌打破這個猜法。',
      ],chart:chart('大盲過牌以後，這三手各有多常平跟？',()=>sevens.flatMap(c=>both(
        afterChecks,boardText(c),id=>rate(id,c,'C')
      )),'短碼的 Q7 跟得比 A7 多，深碼的 A7 最常跟。這裡只顯示平跟，省略的動作還有加注，不能把剩下的全部算成棄牌。','call')},
      {title:'先把跟注後的底池寫出來',paragraphs:[
        '跟注 7.05bb 後，底池是 26.9bb，河牌各有 7.3bb。先當作兩家會直接攤開，需要約 26.2% 權益。跟注 11.7bb 後，底池是 37.5bb，河牌各有 32bb，要有 31.2%。',
        '帶著 A🔷7❤️ 去看對手，短碼這筆下注裡只有高牌的組合占約 33%，深碼約 48%。兩對以上也從零變成約 19%。中間那一大段單對 K，從約 59% 掉到約 31%。',
        '原本容易拿來想像第二槍的 AA、AK，短碼合計約 14%，深碼只剩約 6%。反過來，JT 和 QJ 從約 6% 升到約 18%。看到更多詐唬，也別忘了這兩種都有可能在河牌成順。',
      ],chart:chart('大盲拿 A🔷7❤️，兩種下注裡各有多少大牌和聽牌？',()=>[['AA、AK',['AA','AK']],['JT、QJ',['JT','QJ']]].flatMap(([name,keys])=>
        both(afterChecks,name,id=>share(range(id,ace),r=>keys.includes(r.key.slice(0,2))))
      ),'這兩群只用來看變化，沒有把全部手牌分完。拿一對 7 面對大注，成牌和還在追的牌都有可能變多。')},
      {title:'A 能拿走強牌，也能拿走想抓的詐唬',paragraphs:[
        '在短碼那桌拿 Q🔷7❤️，BTN 下注裡 AA 占約 6.72%，AK 占約 12.05%。改拿 A🔷7❤️，對方的 AA 少了一半組合，AK 也少一張 A 可以搭。兩群占比分別降到約 3.72% 和 10.03%。',
        '同時，BTN 的 AT 從約 8.92% 降到 7.41%。大盲換掉 Q🔷，也讓對手多了一張 Q 可以配，KQ 從約 5.44% 增加到 8.28%。只說「我有 A，擋住他的 AK」，方向沒錯，漏算的牌卻不少。',
        '還有一個容易忽略的地方。若真的遇到 A☘️T❤️，自己拿 A7 只怕三張 T，發 A 會變成兩對。拿 Q7 還要多怕三張 A。用自己的 A 擋掉一手 AT，剛好也是減少自己最容易贏的一種對手。',
      ],chart:chart('只看 20bb，換踢腳後 BTN 的 AT 和 KQ 占多少？',()=>['AT','KQ'].flatMap(key=>
        [ace,queen].map(c=>[boardText(c)+' 遇 '+key,share(range(afterChecks[0],c),r=>r.key.startsWith(key))])
      ),'拿走一張牌，分子和分母都會改變。少掉一半 AA 的實體組合，不會剛好讓它在剩餘範圍裡的占比減半。')},
      {title:'深碼多出來的兩對，拿哪一張牌能反超？',paragraphs:[
        '把 50bb 的 BTN 固定成 K❤️8♠️。大盲拿 A🔷7❤️ 有三張 A、兩張 7 能贏。換成 8❤️7❤️，發 8 讓對手也有兩對，對方的 K 和 8 比我們的 8 和 7 大。只剩兩張 7。',
        '再看 K☘️9🔷。A7 仍有五張，因為來 A，較大的一對 A 能壓過 K。87 中 8 還是只能做成比較小的兩對。這兩組牌都是對手真會拿來打 11.7bb 的。',
        '如果對方是 9♠️7♠️ 呢？剩下那張 7 發出來，兩家都有三條 7，可是對手還有一對 9，成了葫蘆。A7 只剩三張 A，87 一張都不剩。這幾手牌比一句「A 踢腳比較大」更能說清楚這張 A 能做什麼。',
        '現在把這手 9♠️7♠️ 放回短碼那桌。牌還在，BTN 在轉牌面對過牌時每次都過牌。深碼同樣面對過牌，約 73% 會打 11.7bb。剛才那個中 7 還是輸的麻煩，在短碼根本沒進到這次決策裡。',
        '再選一個能讓結果反過來的對手。讓 BTN 拿 J🔷T🔷，只要你用 A7 跟注，他還能靠四張 Q、四張 8、三張 J 和三張 T 贏你。你改拿 8❤️7❤️，藏住一張 8，反而可以多贏一次。原本拿 87 覺得很糟的踢腳，在這裡剛好幫上忙。',
      ],chart:chart('面對 50bb 這批下注，兩組第三對能各贏幾張河牌？',()=>['Kh8s','Kc9d','9s7s'].flatMap(other=>
        [ace,eight].map(c=>[c[0]+c[2]+' 對 '+other[0]+other[2],rivers(deep,c,[other])[0][1]])
      ),'只看這三個對手，都是 A7 多三張機會。遇到其他牌，像是 AK，發 A 會讓對方中更大的兩對，不能再多算這三張。',null,'張'),
        riverStudy:{board:nodes[afterChecks[1]].board,seats:['BB','BTN'],hands:[['Ad7h','Qd7h','8h7h'],['Kc9d','9s7s','JdTd']],initial:'8s'}},
      {title:'兩桌的 A7，跟注究竟差了多少？',paragraphs:[
        '把大盲的牌固定好，短碼 A7 跟約值 0.018bb，深碼約 0.016bb。這兩個小數字都很接近零。短碼雖有 97% 棄，跟注 EV 卻略高，這種程度要容許求解收斂誤差。',
        '再看 8❤️7❤️。短碼跟注少約 0.018bb，到了深碼會少約 0.325bb。這次跟 A7 的攤牌權益明明只差不到 0.2%，跟注的 EV 卻差約 0.34bb。',
        '回頭看剛才的兩對，A7 有幾張河牌能反超，87 卻追不上。這有助於理解兩手的差距，但還不能把整個 0.34bb 都歸給那三張 A。河牌真的來 A，對手也未必會再跟注。',
        '回到 20bb。大盲拿 A🔷7❤️，翻牌只跟 1.1bb，轉 9☘️ 再過。BTN 往 7.7bb 裡打 6.4bb，比例比剛才更大，A7 卻有約 99% 跟注。對這次下注約有 43% equity，跟注多賺約 0.10bb。比較下注尺寸以前，先確認這一對 7 在翻牌有沒有先加注。',
      ],chart:chart('平跟比棄牌多拿多少？',()=>sevens.flatMap(c=>both(
        afterChecks,boardText(c),id=>gain(id,c,'C','F',3)
      )),'把第一張圖的跟注頻率換成收益，最顯眼的已經從 A7 換成深碼的 87。把兩手打成一樣，有成本的是後面這一組。','call','bb',0)},
      {title:'如果河牌真的不用再跟注',paragraphs:[
        '短碼拿 A7 有約 35% 攤牌權益，直接乘底池再扣跟注，約多 2.43bb。深碼有約 45%，算出來多約 5.04bb。兩次都比原解高，尤其是還留著 32bb 那一次。',
        '試著把兩邊都推到河牌最後的決定。假設對手剛好全下，第一桌再投入 7.3bb 就能分 41.5bb，第二桌卻得再跟 32bb 才能分 101.5bb。要跟所需的勝率從約 18% 變成約 32%。這只是假設兩個價格，沒有說他一定會推。',
        '回到對手。BTN 這組同花 JT 打 7.05bb，大盲約 43% 棄，還有約 16% 推回來。打 11.7bb 那桌，大盲約 48% 棄，直接推卻不到 2%。兩桌都有人會放掉一對 7，對 BTN 來說，立刻面對全下的機會卻差得很遠。即使兩邊自己都想靠那八張順子多追一張河牌，在短碼要先想好會不會願意再投入 7.3bb，在深碼還得考慮對手只加到 24.1bb 的情況。',
      ],chart:chart('A🔷7❤️ 跟完若能直接攤牌，比原解多估多少？',()=>both(afterChecks,'多估',id=>{
        const {due,final}=price(id);
        return round(equity(id,ace)*final-due-gain(id,ace,'C','F',4));
      }),'先算能免費看到底的結果，再減掉包含河牌行動的跟注收益。這個差額已經包括兩家的後續決策。',null,'bb')},
      {title:'三張 A 的好處，怎麼最後只剩不到 0.5%？',paragraphs:[
        '回到 50bb，固定 A🔷7❤️。BTN 的兩對以上占這筆下注 19.07%，我們對這一群還有 7.73% 權益。乘起來，整個底池約有 1.47% 能靠對上這群牌拿回來。換成 8❤️7❤️，只剩 0.38%。光看這裡，兩手差了超過 1%。',
        '再看另外兩群。對上高牌，87 多拿了 0.62%，對上單對還多了 0.31%。把三筆都算回來，A7 有 44.63% 權益，87 有 44.46%。把每一筆都乘上跟完的底池 37.5bb，看看原本能從兩對以上多拿的 0.41bb，還能剩下多少。',
        '如果跟完就攤牌，這 0.17% 乘上 37.5bb，大概只值 0.06bb。原解跟注的差距卻有 0.34bb。下次要查哪一手更適合抓詐，還得分開看河牌中兩對時能再收多少，沒中時又擋住哪些會繼續打的牌。',
      ],chart:chart('跟完直接攤牌，A7 比 87 多拿多少？',()=>{
        const id=afterChecks[1],{final}=price(id);
        const hands=[ace,eight].map(c=>riverShares(id,c));
        return [[2,'對兩對以上'],[1,'對單對'],[0,'對高牌'],[null,'全部加總']].map(([category,name])=>{
          const [a,b]=hands.map(rows=>{
            const group=category==null?rows:rows.filter(r=>Math.min(2,madeCategory(nodes[id].board,r.combo))===category);
            return weightedEquity(group,rows);
          });
          return [name,round((a-b)*final,3)];
        });
      },'每手都重新排除兩張底牌，再按 BTN 的下注組數加權。正數是 A7 多拿的錢，負數是 87 多拿的錢。',null,'bb',1)},
    ],
    transfer:'20bb 那桌，大盲翻牌若只跟 1.1bb，轉牌一樣過牌，BTN 打 6.4bb。A🔷7❤️ 還是幾乎都棄嗎？',
    resolution:'這次反而有約 99% 跟，原解比棄多約 0.10bb。那條路的轉牌底池只有 7.7bb，BTN 打的比例更大，A7 對這一批下注卻有約 43% 權益。不能省掉翻牌有沒有加注這個條件。',
    rule:'拿第三對抓詐，先看踢腳能反超哪幾手兩對，又擋掉哪些高牌詐唬。最後看同一個價格下跟和棄的 EV，再決定哪個差異值得改打法。',
  },
];
