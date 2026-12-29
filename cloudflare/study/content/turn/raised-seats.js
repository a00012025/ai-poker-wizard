import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {equity,faces,gain,pct,price,range,rate,rivers,riverShares,round,share,weightedEquity} from './seated-evidence.js';

const street=seat=>'c30-'+seat+'-Ks7d2h-X-vs-R1p15';
const lj=street('LJ'),btn=street('BTN');
const early=lj+'-vs-R3p8-C-9c',late=btn+'-vs-R3p8-C-9c';
const checks=[early+'-X',late+'-X'];
const leads=[early+'-vs-R7p3',late+'-vs-R7p3'];
const top='Kd8d',preflop=['c30-BB-LJ','c30-BB-BTN'];
const bets=checks.map(id=>id+'-vs-R7p3');
const [ljBet,btnBet]=bets;
const queens='QsQc',tens='ThTd';
const pockets=(ids,read)=>[queens,tens].flatMap(combo=>ids.map((id,i)=>[
  (i?'BTN ':'LJ ')+combo[0].repeat(2),read(id,combo)
]));

// Keep BB's response to 7.3bb fixed. In both lines the river is dealt
// without further betting. A turn jam can be called or folded immediately.
function passiveRiver(id,hero){
  const {fold,call,raise}=replyEquity(id,hero);
  const {due,final}=price(id),parent=nodes[id].parent;
  const pot=nodes[parent].pot,stack=24.1;
  const jam=Math.max(-due,raise.equity*(pot+2*stack)-stack);
  const bet=fold.share*pot+call.share*(call.equity*final-due)+raise.share*jam;
  return round(bet-equity(parent,hero)*pot);
}

function kingContribution(id,onePair){
  const rows=riverShares(id,top);
  const kept=rows.filter(r=>(r.key.includes('K')&&madeCategory(nodes[id].board,r.combo)===1)===onePair);
  return pct(weightedEquity(kept,rows));
}

export const raisedSeats=[
  {
    id:'raised-turn-queens',title:'拿 QQ 跟注翻牌加注，為什麼移到 BTN 就幾乎不打了？',
    tags:['Chip EV','30bb','LJ','BTN','BB','轉牌','過牌加注','QQ','TT','薄價值'],
    focus:'QQ',spectrum:checks[0],replyStudy:{id:ljBet,combo:queens},
    nodeIds:[checks[0],ljBet,checks[1],btnBet,lj,btn,early,late],
    focusByNode:{[ljBet]:'Q7o',[btnBet]:'T9o',[lj]:'T9o',[btn]:'T9o',[early]:'K8o',[late]:'K8o'},
    holding:'QsQc',
    intro:'30bb，LJ 拿 Q♠️Q☘️ 開到 2.1bb，大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，LJ 打 1.15bb，大盲加到 3.8bb，LJ 跟。轉牌發 9☘️，底池 13.3bb，大盲過牌。輪到你，有沒有比 QQ 弱的牌願意再跟注 7.3bb？',
    question:'把這手牌重打一次，改由 BTN 開池。兩家各剩 24.1bb，牌面和動作都照舊。哪一桌比較想要這筆薄價值？再把手牌換成 T❤️T🔷，答案還一樣嗎？',
    feedback:'同樣打 7.3bb，這組 QQ 在 LJ 有九成多，到了 BTN 只剩 1.7%。TT 剛好反過來。先把大盲走到過牌的手牌找出來，再看看這麼大的頻率差，究竟值幾個大盲。',
    sections:[
      {title:'把一組口袋對從翻牌一路帶過來',followCombo:queens,paragraphs:[
        '這裡說的薄價值，是手上這對 Q 還有機會向較弱的牌拿價值，卻也常常被一對 K 跟住。要算這筆下注值多少，先回到翻牌被加注的那一步。大盲加到 3.8bb，LJ 已經出了 1.15bb，還差 2.65bb 才能看轉牌。',
        'Q♠️Q☘️ 在 LJ 有 92.3% 願意補，剩下加回去。坐 BTN 有 99.8% 願意補。再拿 T❤️T🔷 做一次，兩邊分別有 97.3% 和 99.6% 跟注。這四種情況都真的會遇到轉牌過牌。',
        '來到這一步，LJ 的 QQ 對大盲有約 64% 攤牌權益，BTN 卻超過 70%。光看這一欄，容易以為 BTN 更該打。這一欄連等一下馬上棄牌的對手都算進去了。',
      ],chart:chart('按位置分開看，哪一對會打 7.3bb？',()=>pockets(checks,(id,c)=>rate(id,c,'R7.3')),
        '每列都固定同一組花色。LJ 偏好拿 QQ 打，BTN 偏好拿 TT 打。兩手牌在各自的位置上，對過牌範圍的權益只差不到 1%。','raise')},
      {title:'大盲的 T♠️9❤️ 從哪裡來？',paragraphs:[
        '先看翻牌。大盲拿 T♠️9❤️ 面對 LJ 那筆小注，84.1% 直接棄，只有 9.5% 過牌加到 3.8bb。面對 BTN，光是這個加注尺寸就有 67.1%。這手牌轉到一對 9，兩邊都有九成多會過。',
        '把大盲所有不同花 T9 都找出來，扣掉兩家用掉的牌。對手固定拿 Q♠️Q☘️，每一組乘上它從翻前走到現在的比例。面對 LJ 還有約 0.46 組，面對 BTN 則有約 5.12 組。只問牌譜上有沒有 T9，會看不出這十幾倍的差距。',
        '換一手 K☘️8❤️。大盲面對 LJ 有 51.6% 在轉牌過牌，面對 BTN 只剩 0.1%。結果往兩個方向走。BTN 多遇到自己打得贏的 9，少遇到壓著自己的 K。',
      ],chart:chart('固定 Q♠️Q☘️，大盲過牌裡有多少單對 K 和單對 9？',()=>['K','9'].flatMap(rank=>
        checks.map((id,i)=>[(i?'對 BTN ':'對 LJ ')+rank,share(range(id,queens),r=>
          r.key.includes(rank)&&madeCategory(nodes[id].board,r.combo)===1)])
      ),'兩對和三條先另外放。單對 7 在兩桌都占三成左右。兩桌的差異，不能只靠「前面位置開得緊」這句話猜。')},
      {title:'擋到跟注，也會擋到對手的 outs',paragraphs:[
        '拿 T❤️T🔷，大盲所有帶紅心 T 或方塊 T 的 T9 都要刪掉。大盲對 BTN 過牌時留下的不同花 T9 從 5.12 組減成 2.73 組。相反地，原本拿 QQ 擋著的不同花 Q7，又從 1.92 組回到 3.45 組。',
        '剩下的 T♠️9❤️ 若碰到 QQ，河牌發 T 可以變兩對，發 9 可以變三條，共五張。若碰到 TT，發 T 讓對方變成三條，能救自己的只剩兩張 9。Q🔷7❤️ 碰到兩手口袋對，情況正好交換。',
        '所以拿 TT 擋掉幾組 T9，只算了第一步。剩下那些一對 9 配什麼踢腳？哪些願意跟？跟了以後，還有幾張河牌能反超 TT？',
      ],chart:chart('固定大盲的牌，口袋對能贏幾張河牌？',()=>['Ts9h','Qd7h'].flatMap(other=>
        [queens,tens].map(c=>[c[0].repeat(2)+' 對 '+boardText(other),rivers(early,c,[other])[0][1]])
      ),'兩手牌和四張公共牌都已知，餘下四十四張。這裡先逐組數贏面，把對方實際上會不會跟留給下一步。',null,'張',0),
        riverStudy:{board:nodes[checks[0]].board,seats:['LJ','BB'],hands:[['QsQc','ThTd'],['Ts9h','Qd7h','Ah5d']],initial:'Tc'}},
      {title:'把願意跟的人留下來',paragraphs:[
        'T♠️9❤️ 會跟注這筆下注嗎？對 LJ 和 BTN，這手都是超過 99% 平跟。Q🔷7❤️ 遇到 LJ 幾乎都跟，碰上 BTN 則會棄掉約 29%。再換成 A🔷7❤️，對 LJ 只跟約 36%，對 BTN 卻有約 61%。',
        '把大盲所有平跟都放回來。LJ 拿 QQ 和 TT，被跟後的攤牌權益都只剩約 44%。同樣兩手移到 BTN，則都還有接近 59%。有人看到這裡會想，LJ 打這筆錢怎麼可能有價值？',
        '先看大盲棄了什麼。LJ 拿 Q♠️Q☘️ 下注，大盲棄掉約 43%，其中就有 A❤️5🔷。如果讓這手免費看河牌，還有三張 A 能反超 QQ。大盲一棄牌，這三張的威脅就消失了。',
      ],chart:chart('打 7.3bb 被跟以後，這對牌還剩多少攤牌權益？',()=>pockets(bets,(id,c)=>
        pct(replyEquity(id,c).call.equity)
      ),'固定下注者的底牌，只留下大盲平跟的那部分。這裡不包括大盲棄牌、加注，也沒把河牌的下注收益算進去。',null,'%',0)},
      {title:'大盲突然推了，這對牌還能再跟注一次嗎？',paragraphs:[
        'LJ 打 7.3bb，大盲全下到 24.1bb。已經放出去的 7.3bb 沒辦法收回，還差 16.8bb 就能看完河牌。最後底池 61.5bb，所以跟注要有約 27.32% 的權益。',
        '這時兩手牌分開了。Q♠️Q☘️ 對全下有約 27.53%，剛好越過門檻。T❤️T🔷 約 25.81%，差了約 0.93bb 才夠跟注全下。把大盲推進來的不同花 KQ 挑出來，前者擋到只剩約半組，後者還有約 1.14 組。',
        '換到 BTN，大盲推回來時，兩手都在 26.22% 附近。這批全下只占回應的一小部分，但若要比較兩次下注，不能把大盲除了跟注以外的動作都省掉。',
        '這筆帳還有個容易多算的地方。LJ 的 QQ 跟注全下時大約多拿 0.13bb，不能每次下注就替自己多記 0.13bb。大盲只有約 7% 會推，乘完只剩約 0.009bb。算到這麼小還值得看，是因為這手下注和過牌本來就只差一點點。',
        'BTN 的 QQ 也要單獨算。換一個位置，跟注全下平均少拿約 0.67bb。若早就決定遇到全下每次都跟注，這一下會把原本考慮的薄價值吃掉不少。',
      ],chart:chart('打 7.3bb 被大盲全下，兩手牌還有多少權益？',()=>pockets(bets,(id,c)=>
        pct(replyEquity(id,c).raise.equity)
      ),'大盲在這兩個節點都只有全下一種加注。這回確定能看完河牌，才可以直接拿攤牌權益跟打平門檻比較。',null,'%',0)},
      {title:'把頻率換成錢來看，這個差距有多大？',paragraphs:[
        '回到 Q♠️Q☘️。在 LJ 過牌約值 7.74bb，打 7.3bb 約值 7.76bb。到了 BTN，過牌約 9.68bb，同一筆下注約 9.66bb。每次都只拿同一桌的過牌當基準。',
        '原解已經把後續的河牌決策算進去。兩個選項只差百分之幾個大盲，還可能受收斂誤差影響。即使實戰中少下注幾次，這裡漏掉的價值也很有限。',
        '更值得檢查的是下注尺寸。LJ 的 QQ 雖然常下注，如果把尺寸放大到 11.05bb，和過牌相比就會少約 0.76bb。直接全下則少約 3.24bb。這兩種打法的代價，都遠超過原本薄價值下注能多賺的錢。',
        '練習時，先比較過牌和打 7.3bb。大盲有哪些一對 7 會跟？試著列出兩手，再回頭看更大的尺寸，從哪裡開始吃虧？',
        '再看介於 QQ 和 TT 之間的 J❤️J🔷。LJ 只有 24.7% 打 7.3bb，BTN 則有 42.6%。兩桌都是過牌 EV 略高，差距不到 0.03bb。換成 JJ，同時擋掉大盲的一部分 J9、J7 和順子聽牌，不能把 QQ 和 TT 的下注頻率取平均來代替。',
      ],chart:chart('打 7.3bb 相對過牌的 EV 差多少？',()=>pockets(checks,(id,c)=>gain(id,c,'R7.3','X',3)),
        '看第二組 TT，兩個位置的正負號也對調。把頻率表換成每次決定的收益，才看得出簡化策略最該守住的是哪一筆錢。','raise','bb',0)},
      {title:'如果河牌兩家都不能下注，QQ 還會想打嗎？',paragraphs:[
        '做個假設。大盲對 7.3bb 的回應都照舊，遇到全下仍能選擇跟注全下或棄牌。只改一件事，兩家只要走到河牌就直接攤牌。這樣可以先把眼前這筆錢算清楚。',
        '拿 LJ 的 QQ 來看。大盲棄牌，我們拿 13.3bb。大盲跟注，拿 27.9bb 乘上 43.61%，再扣掉 7.3bb。大盲推回來，跟注全下的收益約比棄牌多 0.13bb，但前面仍然投入了 7.3bb。三種結果各乘上出現的機率，加起來約 7.65bb。',
        '同樣假設下，過牌後直接攤牌有 8.46bb，下注少拿約 0.81bb。回到真正能打河牌的解，過牌只值 7.74bb，下注卻有 7.76bb。差別主要出在過牌後拿不回原本的攤牌權益。只看大盲願不願意拿弱牌跟，還會漏掉這一段。',
      ],chart:chart('假設河牌雙過，打 7.3bb 比過牌多拿多少？',()=>pockets(bets,passiveRiver),
        '每列都和同一手牌過到攤牌比較。這次固定轉牌回應，沒有重新求解，也不能從差額判斷大盲在哪張河牌會詐唬。',null,'bb',1)},
    ],
    transfer:'若兩手差這麼多，夾在中間的 J❤️J🔷 會不會剛好各打一半？',
    resolution:'LJ 打 7.3bb 有 24.7%，BTN 有 42.6%。兩桌的過牌 EV 都略高，差距在 0.03bb 內。換一對 J，隨之改變的是大盲能留下的 J9、J7 和各種聽牌，沒有理由把另外兩手的頻率直接取平均。',
    rule:'拿一對想再下一街價值注，先找幾手對方願意跟的更差的牌，再看自己擋掉多少。若下注和過牌的 EV 很接近，接著比較更大的尺寸，找出從哪裡開始吃虧。',
  },
  {
    id:'raised-turn-twos',title:'同樣拿 K🔷8🔷 面對第二槍，坐 LJ 才會撞到暗三條 2？',
    tags:['Chip EV','30bb','LJ','BTN','BB','轉牌','過牌加注','22','K8s','頂對'],
    focus:'K8s',spectrum:leads[0],
    nodeIds:[...leads,...preflop,lj,btn,early,late,lj+'-vs-R3p8',btn+'-vs-R3p8'],
    focusByNode:{[preflop[0]]:'22',[preflop[1]]:'22',[lj]:'22',[btn]:'K8o',[early]:'22',[late]:'K8o'},
    holding:'Kd8d',
    intro:'30bb，LJ 拿 K🔷8🔷 開到 2.1bb，大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，LJ 打 1.15bb，大盲加到 3.8bb，LJ 跟。轉牌 9☘️，底池 13.3bb，大盲打 7.3bb。你有頂對，手上還有 24.1bb。',
    question:'在你覺得對手可能有的暗三條裡，先挑一手最想從他範圍移走的牌。現在把開池方從 LJ 換到 BTN，做一模一樣的動作。這手暗三條還會出現嗎？',
    feedback:'先看大盲翻前怎麼防守。兩桌的開池和翻牌下注尺寸都一樣，大盲拿到 22 卻選了兩條不同的路。到了轉牌，這個差別還會影響 K8 面對第二槍時，值不值得加回去。',
    sections:[
      {title:'先把公共牌蓋住，看大盲拿到兩張 2 怎麼辦',followCombo:top,paragraphs:[
        '大盲面對 LJ 的 2.1bb，22 每次都跟注。面對 BTN 同樣大小的開池，六組 22 全部推。假設對手完全照這份解打，BTN 一旦看到大盲只是跟住，就已經能把 22 畫掉。',
        '那為什麼不乾脆兩邊都跟？把大盲已經放的 1bb 當作沉沒成本，面對 BTN，跟注約值 0.96bb，推約值 1.42bb。面對 LJ，跟注同樣有約 0.96bb，推只剩約 0.86bb。兩桌翻前平跟的價值很接近，換掉的是全下這個選項。',
        '現在才把 K♠️7🔷2❤️ 翻開。公共牌上有一張 2，餘下三張 2 任選兩張，算出三組暗三條。這個算法只能告訴我們牌堆容許幾種組合。還要有人願意拿著這兩張牌看翻牌。',
      ],chart:chart('大盲拿 22，對不同開池位置怎麼防守？',()=>preflop.flatMap((id,i)=>{
        const n=nodes[id];
        return ['C','RAI'].map(code=>[(i?'對 BTN ':'對 LJ ')+(code==='C'?' 跟':' 推'),
          pct(n.hands['22'].freq[n.actions.findIndex(a=>a.code===code)])]);
      }),'兩桌都是 30bb，只有開池位置不同。從大盲的角度看，這手小對子最早的岔路出現在任何公共牌發出之前。',['call','jam','call','jam'],'%',0)},
      {title:'三組暗三條走到第二槍，還剩幾組？',paragraphs:[
        '把位置留在 LJ。拿 2♠️2🔷 當例子，大盲幾乎都先過牌，看到 1.15bb 有 90.9% 加到 3.8bb。換成 2♠️2☘️，這個加注只有 72.1%，另有約 13% 直接跟。',
        '三手一路乘下來，到了轉牌還有約 2.39 組。接著每組都超過九成打 7.3bb。所以即使只有三種花色，這一小群牌在下注範圍裡還是很重。',
        '反過來看 BTN 那桌，連「大盲拿 22 會有幾成打 7.3bb」這個問題都答不了。這手早就沒了。可以說下注範圍含零組 22，卻不能說拿到 22 會全部過牌。',
      ],chart:chart('面對 LJ，三種暗三條 2 各有多常打 7.3bb？',()=>faces(
        ['2d2c','2s2d','2s2c'],c=>rate(early,c,'R7.3')
      ),'這裡的分母是各自走到轉牌的牌。2♠️2☘️ 在這一步下注最積極，翻牌被選來加到 3.8bb 的比例卻最低。','raise')},
      {title:'大盲有 KQ，河牌再來一張 K 能救 K8 嗎？',paragraphs:[
        '先讓大盲拿 K☘️Q♠️。河牌發 K，兩家都中三條，還是對手踢腳大。發 7、9 或 2，兩家都用一對 K 搭配公牌那一對，最後一張比踢腳，仍然是 Q 贏。只剩三張 8 能讓 K🔷8🔷 反超。',
        '對 2♠️2🔷 更慘。發 8 湊成兩對也贏不了三條。發 K，自己變三條，對手卻能用一對 K 和三張 2 湊成葫蘆。這手連一張能贏的河牌都沒有。',
        '手上的 8🔷 也有好處。遇到 J❤️T❤️，對方本來想等 8 或 Q 成順，現在只剩七張。對 8♠️6♠️，對方要的卻是 5 和 T，手上的方塊 8 一張也沒拿走。',
      ],chart:chart('LJ 拿 K🔷8🔷，對這四手下注能贏幾張？',()=>rivers(
        early,top,['2s2d','KcQs','JhTh','8s6s']
      ),'每組只算已知八張牌後的四十四張河牌。看到對方也拿一張 8，還要看他成順缺哪個點數。',null,'張')},
      {title:'把牌蓋回去，重新算頂對的贏面',paragraphs:[
        '先固定 K🔷8🔷。LJ 在翻牌看到過牌加注，有 87.4% 會跟，BTN 則有 99%。走到轉牌這一筆 7.3bb，LJ 看到的兩對以上占 12.30%，光是那三種暗三條 2 就有約 2.26 組，占 9.64%。',
        'BTN 這邊，兩對以上只占約 0.11%。不只 22 消失，連和自己一樣的 K8 都從 1.30% 增加到 10.25%。原本比較難對付的 KQ，則從約 10% 降到約 2%。',
        '所以兩手看起來都是頂對，對 LJ 這一桌的下注只有約 52% 權益，換到 BTN 卻有 64%。兩邊的純高牌其實都有五成左右。差異很大一部分藏在已經成牌的那半邊。',
        '有個辦法能試出光拿走 22 差多少。假設 LJ 那桌其他牌照舊，只把三組 22 都刪掉。原來那批下注當作一百份，現在剩 90.36 份。因為遇到 22 根本沒機會贏，原來能拿的 52.01 份一點也沒少。重算是 52.01 除以 90.36，約 57.56%。離 BTN 的 64% 還有一段路。',
        '再回到 BTN。大盲這次拿 K☘️6🔷，河牌來 6 能用兩對反超。來 7 或 2 呢？兩家都湊兩對，最後一張都用公共牌的 9，六張平分。剩下三十五張才是 K🔷8🔷 全拿。對上原本很少碰到的弱 K，現在能收不少錢。',
        '把這些牌加回去就知道，光刪掉同一種暗三條，頂對的權益會提高，卻還變不出 BTN 這桌的對手。那個試算只動了一種牌的比重，實際上兩邊從翻前就一路打得不一樣。',
      ],chart:chart('大盲打 7.3bb，K🔷8🔷 看到多少強牌？',()=>[
        ...leads.map((id,i)=>[(i?'BTN':'LJ')+' 遇兩對以上',share(range(id,top),r=>madeCategory(nodes[id].board,r.combo)>=2)]),
        ...leads.map((id,i)=>[(i?'BTN':'LJ')+' 權益',pct(equity(id,top))]),
      ],'前兩列是大盲的牌型占比，後兩列是開池方的攤牌權益。兩邊都要先扣掉 K🔷 和 8🔷。',null,'%',0)},
      {title:'打得贏不少牌，跟注和加注還要分開',paragraphs:[
        'LJ 拿 K🔷8🔷 平跟約值 3.89bb，推約值 3.17bb，原解全部平跟。BTN 平跟約值 10.68bb，推約 10.61bb，雖然還是有 98% 平跟，兩個動作的差距已經小很多。',
        '如果 K8 跟完就能攤牌呢？LJ 用 52.01% 乘上 27.9bb，扣掉跟注的 7.3bb，約值 7.21bb。BTN 用同樣的算法約值 10.56bb，跟原解很接近。兩桌明明都還有 16.8bb 能打，忽略河牌下注，LJ 這桌高估了約 3.32bb，BTN 那桌卻低估了約 0.12bb。剛才拿掉 22 的試算只改變了攤牌權益，不能直接用來推算跟注的收益。',
        '把踢腳換成 A，保留 K🔷。LJ 拿 A🔷K🔷 有約 44% 推，BTN 拿同一手有約 90% 推。現在像 KQ、KJ 這些會讓 K8 很頭痛的對手，反而成了我們想找的對象。',
        '只盯著 22，還是很難決定哪一手要加注。LJ 的 AK 推和跟在顯示到小數第三位時都是 19.389bb。真正值得記的是 K8 在兩桌雖然幾乎都跟，隨手把它加回去的成本卻不一樣。',
      ],chart:chart('K🔷8🔷 把剩下的錢全部直接推，和跟注差多少？',()=>leads.map((id,i)=>[
        i?'BTN':'LJ',gain(id,top,'RAI','C')
      ]),'把已經放進去的翻前和翻牌籌碼留在原地。跟注要 7.3bb，全下要 24.1bb，兩個選項都是在大盲這一筆下注之後比較。','jam','bb')},
      {title:'換到 BTN 多拿的 12%，從哪裡來？',paragraphs:[
        '讓 BTN 拿 K🔷8🔷，發一張 7♠️。對 K☘️6🔷 平分，對 K❤️8❤️ 也平分，遇到 K❤️T❤️ 卻輸。若把 7♠️ 換成 9♠️，第一組對手輸給我們的 8 踢腳，第二組還是平分，第三組仍然贏。這些頂對看起來差不多，河牌卻差很多。',
        '把 BB 的單對 K 放在一起。BTN 這桌，踢腳較弱的 K 占整筆下注的 8.52%。對這一批，K8 平均贏三十五張、平分六張，折合三十八份。8.52% 乘以 38 除以 44，光這一群就貢獻 7.36%。撞到同樣的 K8，還能再分到 5.12%。',
        '把較大的踢腳也算回來，單對 K 的貢獻從 LJ 的 3.36 增加到 BTN 的 14.06%。其他所有牌合起來只差約 1.31%。這個分法和前面刪掉 22 的試算回答不同問題，後者會重算分母，兩個差距不能再相加。',
      ],chart:chart('K8 的攤牌權益有多少來自對手的單對 K？',()=>[true,false].flatMap(single=>
        leads.map((id,i)=>[(i?'BTN ':'LJ ')+(single?'單對 K':'其餘'),kingContribution(id,single)])),
        '一次只看 BB 手上的單對 K 或其他牌，分母都保留全部下注。同一位置的兩列相加，就是 K8 能分到的底池占比。',null,'%',1),
        riverStudy:{board:nodes[leads[1]].board,seats:['BTN','BB'],hands:[['Kd8d','AdKd'],['Kc6d','Kh8h','KhTh']],initial:'7s'}},
    ],
    transfer:'如果對手平常會在大盲拿 22 跟 BTN 的開池，這一整篇還能照搬嗎？',
    resolution:'翻牌就要把暗三條 2 放回候選。明確改變的是原本不可能出現的組合，至於他多常用來加注、轉牌打多少，仍然要另找證據。直接把對 LJ 的 2.26 組搬過來，也等於替他決定了後面兩街。要是他把暗三條全都留在翻牌平跟的範圍，這一條過牌加注裡照樣看不到。',
    rule:'拿頂對想加回去，先找對手真正能帶到這裡的暗三條。數完公共牌上還有幾張，再往前問一次，誰會拿這手口袋對平跟開池？',
  },
];
