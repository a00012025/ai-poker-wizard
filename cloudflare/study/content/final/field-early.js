import {changesByHand,openingChanges} from './field-evidence.js';
import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {opening,versus,ev,combos} from './seat-evidence.js';

const chip='f8048-UTG+1',large='t17468-UTG+1',small='ft-18776-UTG+1';
const min='t17468-BB-UTG+1',jam=min+'-jam',button='ft-17468-UTG+1-BTN-R2';
const tags=['200 人賽','千人賽','對稱碼量','BB','阻擋'];

// Move only the folded fraction of the chosen pairs into calls. Both groups
// already account for card removal and fractional decisions in the original solve.
function widerCalls(hand,pairs){
  const groups=opposition(nodes[jam],hand);
  const {kept}=groups.find(g=>g.code==='F');
  let {weight,won}=groups.find(g=>g.code==='C');
  for(const {name,w,eq} of kept){
    if(!pairs.includes(name))continue;
    weight+=w;
    won+=w*eq;
  }
  return +(100*won/weight).toFixed(2);
}

const wheel={
  id:'ft-depth-wheel',title:'15bb 前位推 A5s，88 卻全部棄牌。哪一手被跟的時候勝率比較高？',
  ...opening(18776,1,7,'A5s','jam',[...tags,'15bb','88','A9s','跟注全下','小同花 A'],
    [small,chip,large,jam,min,button],{[jam]:'AQo',[min]:'KQs',[button]:'KQs'}),
  holding:'As5s',
  intro:'200 人賽剩最後八人，每人 15bb。UTG 棄牌，你在 UTG+1 拿 A♠️5♠️，約八成直接推。換成 8🔷8☘️，一次都不開。換到千人決賽桌，88 還是全部棄牌，A5s 幾乎每次都推。',
  question:'假如推了只被大盲跟注全下，A5s 的處境會比 88 好嗎？',
  feedback:'只對千人賽大盲願意跟的那段牌，88 估計有 36% 勝率，A5s 只有 31%。先保留這個差距。還有一件事會影響你願不願意推，就是對方能拿出幾組牌跟你打。',
  sections:[
    {
      title:'原本兩手都開到 2bb',
      paragraphs:[
        '把八份籌碼留在原位，先只算籌碼 EV（Chip EV）。88 幾乎每次都開到 2bb，這樣打比蓋牌多約 1.02bb。A5s 也全開到 2bb，比蓋牌多約 0.07bb。',
        '進了決賽桌，兩手都很少開池，接下來卻往不同的方向走。88 回到棄牌，A5s 則把對手逼到要決定願不願意拿整疊來跟。'
      ],
      chart:chart('UTG+1 拿這手牌，開到 2bb 的比例',()=>['88','A5s'].flatMap(h=>[
        ['籌碼 '+h,rate(chip,'R2',h)],['千人 '+h,rate(large,'R2',h)],['200 人 '+h,rate(small,'R2',h)]
      ]),'200 人賽還可以開到 10bb。A5s 約 13% 開池、8% 開到 10bb、79% 直接推。最後兩個尺寸要分開看。','raise')
    },
    {
      title:'大盲會拿什麼跟這個 15bb？',
      paragraphs:[
        '接下來先固定千人賽。你從 UTG+1 推 15bb，後面五家都棄牌到大盲。大盲拿 TT 以上的口袋對、AK、AQs 都跟注全下，AQo 約七成跟注全下。到了 99，大盲沒有任何組合跟注全下。',
        '這樣就能看出 88 的好處。碰到 AK、AQ，你還有一對領先。A5s 面對這兩手都會被較大的踢腳壓制，翻牌有一張 A 也未必幫得上忙。'
      ],
      chart:chart('假設用這手牌推，對上大盲跟注範圍的估計攤牌勝率',()=>['88','A5s','A9s','A5o'].map(h=>[
        h,versus(jam,h,'C','eq')
      ]),'固定大盲的打法，扣掉手上的牌，照每一組實際跟注的比例加權，平手各半。這裡沒有推算前面棄掉哪些牌，也沒有把其他五家跟注的結果算進來。')
    },
    {
      title:'少遇到的十組牌在哪裡？',
      paragraphs:[
        '先拿 88。大盲的 AA 到 TT 各六組，共三十組。AK 有十六組，AQs 四組。AQo 原有十二組，乘上約 71% 的跟注率，還有八組半。加起來約 58.5 組。',
        '換成 A5s。AA 少三組，AK 少四組，AQs 少一組，AQo 再少三組乘上 71%。你手裡的 A 讓對方少了約十組跟注，5 沒有擋到其中任何一手。'
      ],
      chart:chart('扣掉兩張底牌，大盲還能拿幾組牌跟注全下？',()=>['88','A5s','A9s','A5o'].map(h=>[
        h,versus(jam,h,'C','weight')
      ]),'對手從剩下的 1,225 組裡挑牌。拿 88 時約有 4.78% 會跟注全下，拿 A5s 時約 3.95%。這只是一家的差距，不能直接乘上後面的人數。','call',combos)
    },
    {
      title:'只開到 2bb，會讓哪些牌留下來？',
      paragraphs:[
        '拿 A5s 開池，大盲的 AJo 約 95% 平跟。翻出 A、8、2，你中頂對，踢腳卻輸給他。大盲拿 99 每次都跟注，拿 KQs 則有九成多會反推，這時就得決定要不要跟注全下。',
        '直接推 15bb，大盲拿這三手都會棄牌。AJo 原本領先你，KQs 雖然還沒成對，兩張高牌仍有機會反超。能讓這兩種牌都棄牌，對這手小同花 A 很有價值。'
      ],
      chart:chart('面對 2bb，同一個千人賽裡哪些牌會繼續？',()=>[
        ['BB 跟 AJo',rate(min,'C','AJo')],['BB 跟 99',rate(min,'C','99')],
        ['BB 推 KQs',rate(min,'R15','KQs')],['BTN 推 KQs',rate(button,'R15','KQs')]
      ],'最後一列換到 BTN。輪到 BTN 時，兩盲還沒表態，他拿 KQs 也會反推。這是兩個不同的決策，頻率不能加在一起。',['call','call','jam','jam'])
    },
    {
      title:'既然同樣擋十組，A9s 怎麼全開池？',
      paragraphs:[
        '回頭看大盲平跟的牌。A8s 約 97% 會跟，A9s 很希望讓它進來。換成 A5s，對上同樣的 A8s，變成你的小踢腳吃虧。',
        '現在把價格提高到 15bb。A8s 不會跟注全下，88、77 也都不會跟注全下。對方最小的一對是 TT，踢腳從 5 換成 9，配到一張 9 還是輸。反過來，A5s 可以用到兩張底牌，搭上 2、3、4 湊成順子。'
      ],
      chart:chart('哪一手對大盲留下來的牌比較有利？',()=>[min,jam].flatMap(k=>['A5s','A9s'].map(h=>[
        (k===min?'平跟・':'跟注全下・')+h,versus(k,h,'C','eq')
      ])),'開池被平跟，A9s 的攤牌勝率高約 3%。推了被跟，A5s 反而高約 1.5%。開池之後還有三條街，這張圖先把後續下注擱在一旁。')
    },
    {
      title:'如果大盲連 88 都願意跟注全下呢？',
      paragraphs:[
        '把原本會棄牌的六組 88 全加進跟注全下的範圍，其他牌都不動。A9s 對 88 有約 46% 勝率，A5s 只有約 34%。光是多這六組，兩手牌被跟以後的差距就快沒了。',
        '再加六組 77，順序就換過來了。多進來的牌如果是大你一個踢腳的 A，或是你有兩張高牌可以追的小對子，對同一手牌的影響會差很多。'
      ],
      chart:chart('假設大盲往下多跟注一對、兩對，重新算被跟注時的勝率',()=>[
        ['原本',[]],['加 88',['88']],['再加 77',['88','77']]
      ].flatMap(([label,pairs])=>['A5s','A9s'].map(h=>[label+' '+h,widerCalls(h,pairs)])),
      '這是自己改動跟注範圍的試算。兩手牌被跟注時的勝率都提高了，但對手也更少棄牌。光看前者，還不能決定要不要多推。')
    },
    {
      title:'拿 88 少推就好，為什麼連 2bb 都不開？',
      paragraphs:[
        '大盲只平跟時，88 對他的牌估計有 62% 勝率。問題在於先放進 2bb，還不能指定只有大盲平跟。光是 BTN 拿 KQs，就有辦法把價格從 2bb 拉到 15bb。',
        '這時最直接的檢查，是把開池和推各自跟蓋牌比。開池已經賠了，再改成推賠得更多。88 在 Chip EV 裡能賺的那一個大盲，換算名次獎金後，並沒有保住開池的理由。'
      ],
      chart:chart('千人賽 UTG+1，這個動作比蓋牌多多少 EV？',()=>['A5s','88'].flatMap(h=>[
        [h+' 開池',gap(large,h,'R2','F')],[h+' 推',gap(large,h,'R15','F')]
      ]),'兩手都用這場獎金解的 EV 單位。A5s 開池與推都賺，88 兩種打法都虧。',['raise','jam','raise','jam'],ev)
    },
    {
      title:'最後換回 200 人賽，哪些結論還能留？',
      paragraphs:[
        '對稱碼量單挑打光，200 人賽的風險溢價約 13.74%，千人賽約 13.13。兩套獎金結構不同，200 人賽還多了開到 10bb 的選項。一起換掉這些條件，A5s 仍以全下為主，A9s 幾乎全開 2bb，88 還是全部棄牌。',
        '可以再拿 A5o 檢查一次。這一手也擋同樣的十組牌，卻少掉同花機會。兩場都只在開池跟蓋牌之間選，沒有跟著 A5s 推。'
      ],
      chart:chart('各自在同一桌比，推 15bb 的 EV 減掉開到 2bb 的 EV',()=>['A5s','A9s'].flatMap(h=>[
        ['千人 '+h,gap(large,h,'R15','R2')],['200 人 '+h,gap(small,h,'R15','R2')]
      ]),'正值偏向推，負值偏向開池。看兩場各自的方向。200 人賽 A5s 約 8% 開到 10bb，但這個動作的 EV 比蓋牌少約 0.10，可能有收斂誤差。',null,ev)
    },
    {
      title:'A5o 在 Chip EV 每次都棄牌，怎麼到了決賽桌反而能開？',
      paragraphs:[
        '只算籌碼，88 能多賺一個大盲，A5o 開到 2bb 卻比蓋牌少約 0.087bb。打到決賽桌，88 兩場都退出開池，A5o 卻都加進來。',
        '先看千人賽的大盲。你開到 2bb，拿 88 約會碰到 129 組加注，拿 A5o 只剩約 110 組。平跟的兩邊都在 237 組左右。少遇到的十九組加注，幾乎都變成多遇到的棄牌。當然，後面還有五家，不會每次都棄牌到大盲。'
      ],
      chart:chart('15bb，UTG+1 拿不同花小 A 開到 2bb 的比例',()=>['A5o','A4o'].flatMap(h=>[
        ['籌碼 '+h,rate(chip,'R2',h)],['千人 '+h,rate(large,'R2',h)],['200 人 '+h,rate(small,'R2',h)]
      ]),'兩場 A5o 開池比棄牌只多約 0.0004 和 0.0001。A4o 已經少開很多，再往下的 A3o 兩場都棄牌。獎金壓力會讓一部分牌退出，也能讓另一部分牌進來。','raise')
    }
  ],
  transfer:'如果大盲多跟注全下的是 AJo，還能用剛才加 88 和 77 的結果嗎？',
  resolution:'換成只多跟注全下 AJo。扣掉手上的 A，對方多九組跟注。照同一個算法，A5s 被跟注時的勝率約 31.49%，A9s 約 29.86%，順序沒有換過來。對上 77，A 和 9 都是高牌。對上 AJo，A 卻是對手最希望你也配到的那張牌。',
  rule:'推之前分開看兩件事。手上的牌讓對手少幾組牌跟注全下？真的被跟注時，多出來的點數能不能讓你反超？即使兩手牌擋掉一樣多的跟注組合，被跟時的勝率仍可能讓一手值得推、另一手該棄牌。'
};



const low='t17574-LJ',high='t17190-LJ';
const lowBig='t17574-BB-LJ',highBig='t17190-BB-LJ';
const localLJ='ft-19083-LJ',otherLJ='ft-19420-LJ',chipsLJ='ft-7930-LJ',chipsDeep='ft-7798-LJ';
const lojack={
  id:'ft-depth-lojack',title:'兩桌 LJ 都開 21.04%，把 25bb 的範圍搬到 35bb，會拿錯哪些牌？',
  ...opening(17574,2,7,'A5o','raise',[...tags,'25bb','35bb','T9s','55','同花連張','口袋對'],
    [low,high,lowBig,highBig,localLJ,otherLJ,chipsLJ,chipsDeep],{[high]:'55',[lowBig]:'A5s',[highBig]:'A5s'}),
  holding:'As5d',
  intro:'千人賽決賽桌剩八人。UTG 和 UTG+1 都棄牌了，你在 LJ 拿 A♠️5🔷。全桌 25bb 時，這手每次都開 2bb。換成全桌 35bb，只剩三成會開。這兩桌的 LJ 總共開多少？四捨五入到小數點後兩位，剛好都是 21.04%。',
  question:'光是 A5o 就少開八組多，哪幾手牌把這八組補回來？',
  feedback:'先看 55，從幾乎全部棄牌變成幾乎全開，補了六組。再看 T9s，多開三組多。這兩手加起來已經補過頭了。要把整張範圍對回去，還有哪些牌也少開了？',
  sections:[
    {
      title:'同樣開兩百七十九組，先圈出兩桌不同的部分',
      paragraphs:[
        '兩桌都只用 2bb 開池。把每一格的開池頻率乘上那手牌的組數，再逐格相減。拿 T9s 來算，25bb 時四組開約 17%，不到一組。35bb 幾乎四組都開，所以多了約 3.31 組。',
        '做完 169 格，兩邊各自加總。淨差不到十分之一組，實際上卻有接近二十二組換牌。'
      ],
      chart:chart('從 25bb 換到 35bb，分開算少開和多開的組數',()=>openingChanges(low,high),
        '有時一手牌原本開八成，現在只開三成。少掉的五成也要算進退出開池的那一邊。',['fold','raise'],combos)
    },
    {
      title:'再找一手跟著 A5o 縮回去的牌',
      paragraphs:[
        '往上移到 A8o，從幾乎全開變成只開約 45%。A5o 和 A8o 兩手合起來少了接近十五組，已經解釋了少開那一側的三分之二。',
        '多開的那一側比較分散。55 和 T9s 之外，T8s 從完全不開變成開九成多。三手加起來還補不滿前面兩手不同花 A。'
      ],
      chart:chart('35bb 的 LJ 比 25bb 多開幾組？',()=>changesByHand(low,high,'raise',['A5o','A8o','55','T9s','T8s']),
        '一手不同花有十二組。把 A5o 的開池頻率減少三分之一，光這一格就能換進整手同花牌。',['fold','fold','raise','raise','raise'],combos)
    },
    {
      title:'25bb 的 A5o，有什麼是 55 和 T9s 做不到的？',
      paragraphs:[
        '假設 LJ 開 2bb，後面四家棄牌到大盲。25bb 的大盲有一段牌直接反推。裡面有 AKo，也有 A5s 到 A2s，連 A4o、A3o 都推超過一半。',
        '拿著一張 A，這幾手牌都會少掉一部分。換成 55，能擋到的只剩一小部分跟 5 有關的牌。拿 T9s，這桌大盲的反推一組都沒少。'
      ],
      chart:chart('大盲能推 25bb 的牌，扣掉 LJ 底牌後還剩幾組？',()=>[
        ['還沒扣牌',+opposition(nodes[lowBig],'A5o').find(g=>g.code==='R25').raw.toFixed(2)],...['A5o','55','T9s'].map(h=>[h,versus(lowBig,h,'R25','weight')])
      ],'比較後三列，都是從剩下的 1,225 組裡挑。A5o 對上的反推比 T9s 少約十二組，相當於少碰到約 1% 的反推。','jam',combos)
    },
    {
      title:'多給每人 10bb，這張 A 還能擋到什麼？',
      paragraphs:[
        '35bb 的大盲幾乎不直接推了。原本會推的 A5s、A4s 現在全部跟注。A4o 有六成多改加到 9bb。手上的 A 仍然能擋到一些 3bet，只是擋到的動作和以前不一樣。',
        '同時，大盲面對 LJ 開到 2bb 時，棄牌率從約 51% 降到約 44%。35bb 的開池方更常得去看翻牌。你願不願意拿這手牌去打後面三條街，分量就更重了。'
      ],
      chart:chart('大盲面對 LJ 開到 2bb，有多少牌選擇平跟？',()=>[
        ['25bb 整體',rate(lowBig,'C')],['35bb 整體',rate(highBig,'C')],
        ['25bb A5s',rate(lowBig,'C','A5s')],['35bb A5s',rate(highBig,'C','A5s')]
      ],'原本的 A5s 接近每次都反推，現在接近每次都平跟。拿 A5o 少碰到一次全下，跟少碰到一次平跟，價值相差很大。','call')
    },
    {
      title:'大盲多跟的牌，T9s 喜不喜歡？',
      paragraphs:[
        '25bb 時，大盲的 T8o 不到 1% 會跟，J9o 也不到 5%。35bb 時，兩手都超過九成跟。你拿 T9s 很希望碰到 T8o。兩人都中一對 T，踢腳大的那個是你。',
        '對上 J9o，中一對 9 的時候，反而輪到對方有比較好的踢腳。再換成 98o，9 下面那張又比你小。',
        '把手上的 T9s 降一級到 98s，對手同樣拿 T8o。兩人都中 8 時，你的 9 踢腳輸給他的 T。只對這一手牌，T9s 約有 71% 勝率，98s 只剩約 32%。35bb 的 LJ 幾乎每次都開 T9s，98s 卻只開 21%。同花連張只差一階，能向大盲平跟範圍裡哪些牌拿價值也會跟著變。'
      ],
      chart:chart('35bb，假設對手平跟的是這一手，T9s 的估計攤牌勝率',()=>{
        const {kept}=opposition(nodes[highBig],'T9s').find(g=>g.code==='C');
        return ['J9o','98o','T8o'].map(h=>[h,+(100*kept.find(r=>r.name===h).eq).toFixed(2)]);
      },'同樣是大盲這次多跟的不同花牌，面對其中一手，T9s 只剩三成多。要知道整體怎麼變，得把所有跟注照組數放回來。')
    },
    {
      title:'整段算完，A5o 的勝率還是比 T9s 高',
      paragraphs:[
        '把大盲平跟的牌放在一起，扣掉手上兩張，平手各半。35bb 時 A5o 有約 52% 勝率，T9s 連五成都不到。為什麼更常開的是 T9s？',
        '想像你拿 T♠️9♠️，翻牌是 8♠️7🔷2♠️。四張 J 和四張 6 能成順，另外有九張黑桃能成同花。扣掉重複的 J♠️ 和 6♠️，下一張就有十五張能完成其中一種。換成 A♠️5🔷，連同花都得連來兩張黑桃。'
      ],
      chart:chart('只對大盲平跟的範圍，不再下注一路攤牌的估計勝率',()=>[lowBig,highBig].flatMap(k=>['A5o','T9s'].map(h=>[
        nodes[k].depth+'bb '+h,versus(k,h,'C','eq')
      ])),'十五張能成牌的轉牌也可能讓對手成更大的牌。這個例子說明 T9s 能繼續下注的機會，沒有估算整批翻牌替它賺了多少 EV。')
    },
    {
      title:'55 值得加回來，能不能連 44 一起開？',
      paragraphs:[
        '大盲平跟後底池 5.5bb。25bb 開池還剩 23bb，35bb 開池還剩 33bb。後手除以底池叫 SPR，這兩桌約是 4.2 和 6。翻到暗三條時，有機會從對手手裡多贏一些。',
        '但 44 和 55 翻到暗三條的機會一樣，沒中時還是差一級。假設大盲拿 44 平跟，翻出 9、6、2，55 還領先。要決定哪一對值得開，得把沒中暗三條的那些局也放回來。'
      ],
      chart:chart('LJ 開 2bb 的 EV 減掉蓋牌 EV',()=>[low,high].flatMap(k=>['44','55','66'].map(h=>[
        nodes[k].depth+'bb '+h,gap(k,h,'R2','F')
      ])),'25bb 的 66、35bb 的 44 都很接近打平。35bb 的 55 幾乎全開，44 還只有約兩成開。各自在桌內比較，數字是獎金解的單位。','raise',ev)
    },
    {
      title:'兩手牌在 Chip EV 裡，剛好反過來',
      paragraphs:[
        '回到 25bb，不算名次獎金。55 全開，A5o 每次棄牌，硬要開還會少約 0.056bb。換成千人賽決賽桌，兩手的選擇整個對調。',
        '如果只有這一桌如此，還很難知道這個例子值不值得記。再換成 200 人賽的獎金結構，也開到 2bb。A5o 一樣全開，55 一樣幾乎都棄牌。'
      ],
      chart:chart('全桌各 25bb，LJ 開到 2bb 的比例',()=>['A5o','55'].flatMap(h=>[
        ['籌碼 '+h,rate(chipsLJ,'R2',h)],['千人 '+h,rate(low,'R2',h)],['200 人 '+h,rate(localLJ,'R2',h)]
      ]),'200 人賽的兩家打光，風險溢價約 13.74%。大盲推哪些牌只查了千人賽。這裡可以核對的是兩場的開池選擇。','raise')
    },
    {
      title:'加深到 35bb，有一手兩場差了 76%',
      paragraphs:[
        '200 人賽的 A5o 降到不到一半開，55 回到八成開，跟千人賽方向相同。只算籌碼時，這兩手從 25bb 到 35bb 根本不用換，A5o 還是全部棄牌，55 還是全開。',
        '有趣的是 T8s。兩場在 25bb 都棄牌，到了 35bb，千人賽幾乎整手加回來，200 人賽卻只開約兩成。翻到各桌的 EV，前者開池比棄牌多 0.00053，後者少 0.00009。兩桌都很接近打平。'
      ],
      chart:chart('同樣是 35bb，兩套獎金下的 LJ 各開多少？',()=>['A5o','55','T8s'].flatMap(h=>[
        [h+' 千人',rate(high,'R2',h)],[h+' 200 人',rate(otherLJ,'R2',h)]
      ]),'T8s 這一格差很多，兩場也只差約三組牌。先把兩場都會做的 A5o 和 55 學會，再決定同花牌往下多開幾手。','raise')
    }
  ],
  transfer:'到了 35bb，能不能把 A5o 整手刪掉，換成所有同花連張？',
  resolution:'T9s 幾乎全開，98s 卻只開約兩成。光看大盲的 T8o 就能想到一個差別。拿 T9s 配到 T，你的 9 贏他的 8。拿 98s 配到 8，卻換成他的 T 贏你的 9。對同一手 T8o，T9s 約有 71% 權益，98s 只剩約 32%。',
  rule:'開池頻率相同，先把不同花 A、小對子和同花連張各挑一手。比較能擋掉多少反推，再比較被平跟以後的打法。這三手就能看出該不該共用一張表。'
};

export const earlyFields=[wheel,lojack];
