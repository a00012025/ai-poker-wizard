import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {comboWeight,rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';

const chip={utg:'cold-8011-UTG-SB',co:'as30-SB',btn:'cold-8011-BTN-SB',sq:'as30-SB-sq'};
const bubble={utg:'cold-11617-UTG-SB',co:'ai30-SB',btn:'cold-11617-BTN-SB',sq:'ai30-SB-sq'};
const chipBtn='as30-BTN',evenBtn='cold-11564-CO-BTN',bubbleBtn='ai30-BTN';
const facingSeven='ai30-CO-sq',coCall='ai30-CO-sq-jam',btnCall='ai30-BTN-sq-jam';
const ev=' GTOW EV';
const two=x=>+x.toFixed(2);
const percentage=p=>two(100*p);

function jamOverlap(){
  const {common,lost,added}=actionOverlap(nodes[chip.co],nodes[chip.btn],'jam');
  return [['兩邊都有',two(common)],['對 CO 多推',two(lost)],['對 BTN 多推',two(added)]];
}

// Against ATo each non-ten kicker retains three quarters of both its suited
// and offsuit combinations. Keep the original reach before rounding the sum.
function countAces(id,code,ranks=/^A[2-9]/){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const aces=Object.entries(n.hands).filter(([h])=>ranks.test(h));
  return two(aces.reduce((s,[h,r])=>s+.75*comboWeight(h,r,i),0));
}

function aces(seat){
  const id='t11617-'+seat;
  return [[seat+' A2～A9',countAces(id,'R2')],[seat+' AJ～AK',countAces(id,'R2',/^A[JQK]/)]];
}

function premium(){
  const t=tables.find(x=>x.id==='t11617'),even=tables.find(x=>x.id==='t11564');
  return [['對 UTG',t,0],['對 CO',t,4],['對 BTN',t,5],['對 BB',t,7],['對稱碼量對 BTN',even,5]]
    .map(([label,table,seat])=>[label,percentage(pair(table,6,seat).rp)]);
}

function againstCallers(){
  return [['CO',coCall],['BTN',btnCall]].flatMap(([seat,id])=>['KJs','KQo'].map(h=>{
    const call=opposition(nodes[id],h).find(g=>g.code==='C');
    return [h+' 對 '+seat,percentage(call.eq)];
  }));
}

export const thirdCoverLessons=[
  {
    id:'third-cover-overlap',title:'小盲對 CO 和 BTN 都推 8%，推的是同一批牌嗎？',
    focus:'99',tags:['翻前','Chip EV','非對稱碼量','30bb','SB','CO','BTN','3bet','99'],
    nodeIds:[chip.btn,chip.co,chip.utg,'s17657-UTG','s17657-CO','s17657-BTN',
      'cold-7979-CO-SB','cold-7979-CO-BB','cold-7979-CO-back',
      'cold-7979-BTN-SB','cold-7979-BTN-BB','cold-7979-BTN-back','cold-7979-BTN-catch',
      'cold-8011-CO-jam-BB','cold-8011-BTN-jam-BB','cold-8011-CO-jam-back','cold-8011-BTN-jam-back',
      'cold-8011-BTN-back'],
    thirdStudy:'third/8011/BTN-SB/99/opener/CO',
    intro:'8 人桌，你坐小盲有 36bb，大盲 34bb。前面棄牌到 CO，他有 24bb，開到 2bb，BTN 蓋。只算籌碼，你拿 99 直接推。下一手如牌桌所示，換成 32bb 的 BTN 開到 2bb。你同樣拿 99，這次幾乎都加到 6.5bb。',
    question:'對這兩家都拿約 8% 的牌推，怎麼會差了幾乎整手 99？',
    feedback:'換 BTN 開池，少推了將近六組 99，光是多推的 ATo 就補得回來。先看哪些牌在換，再看換錯的代價。',
    sections:[
      {title:'搶的都是 4.5bb，被跟注時要打多少？',paragraphs:[
        '先用 Chip EV 看每個選擇期望能多贏幾個大盲。小盲已經放了半個大盲，加上大盲、前注和對手開的 2bb，面前有 4.5bb。大盲還沒行動，他能跟的比開池方多。你加到 34bb，就能讓兩家都得拿整疊來跟。',
        '假設大盲棄牌，只剩開池方跟。對 CO 最多打 24bb，輸了還有 12bb。對 BTN 最多打 32bb，輸了只剩 4bb。這兩次贏下眼前底池的好處一樣，被跟要多押的籌碼卻差了 8bb。',
        '那就挑短的推？22bb 的 UTG 更短，卻只拿約 18% 的牌開到 2bb，CO 約 35%，BTN 接近一半。小盲拿 77 對 UTG 全部跟注，全下的 EV 比跟注低 0.109bb。換成後面兩家開池，77 都幾乎全部直接推。能讓多少有勝率的牌放棄，還得看對手一開始拿了什麼進來。',
      ],chart:chart('面對各位置開到 2bb，小盲整體的全下率',()=>[
        ['UTG 22bb',rate(chip.utg,'R34')],['CO 24bb',rate(chip.co,'R34')],['BTN 32bb',rate(chip.btn,'R34')],
      ],'從 UTG 換到 CO，全下率多了將近 6%。再換到 BTN，原始頻率差不到 0.05%。','jam','%',2)},
      {title:'把六組 99 拆開來算',paragraphs:[
        '99 有六種組合。對 CO 全部直接推，六組都算進去。對 BTN 只推約 4%，算成 0.24 組。兩邊共同推出去的部分是 0.24 組，剩下 5.76 組是對 CO 才多推的量。',
        '反過來看 ATo。十二組不同花的 AT，對 CO 推約 36%，對 BTN 推約 86%。光這一手就多了約六組。把 169 種手牌逐一算完，每手先取兩邊較少的組數，再把各自多出來的分開加總。',
        '兩邊總共都推約 108 組，其中約 80 組重疊。換句話說，各有超過四分之一的全下範圍對不上。這裡把混合頻率折成組數，不能從兩邊都推一半，就認定會挑到同一種花色。',
      ],chart:chart('小盲全下的組合，哪些重疊？',jamOverlap,
        '要還原對 CO 的範圍，把第一列和第二列相加。換成 BTN，保留第一列，改加第三列。',null,' 組',2)},
      {title:'BTN 開池，小盲拿 99 或 TT 直接推，哪個錯誤比較嚴重？',paragraphs:[
        '小盲想讓兩張高牌放棄，推到 34bb 能趕走 KQo 和 AJo 嗎？CO 開池時大盲約 8% 跟注，換 BTN 開約 10% 跟注。先走大盲棄牌的路，回到開池方。兩個位置的 KQo 和 AJo 竟然都幾乎每次都跟注，88 也每次都跟注。',
        '要往下找到 KJo、QJo，兩個位置才全部棄牌。換成小盲只加到 6.5bb，大盲也蓋了，BTN 這兩手全部跟注。拿 99 推，確實能讓一批握有兩張高牌的對手放棄追過你的機會，但要先看清楚是哪兩張。',
        '換成對手拿 88，小盲拿 99 很希望他繼續跟注。拿 TT 還多了 99 這一層。假設大盲棄牌，開池方跟到 6.5bb，底池都是 15bb。CO 背後剩 17.5bb，BTN 還有 25.5bb。翻出 7、4、2，如果對手願意拿小一號的口袋對跟兩次下注，留他看翻牌就很有價值。',
        '解裡 99 對 BTN 有 96% 加到 6.5bb，改推卻只少約千分之一個大盲。TT 對 BTN 同樣幾乎都加到 6.5bb，改推卻少了四分之一個大盲。兩手牌在範圍圖上看起來差不多，實戰中更該避免拿 TT 直接推。',
      ],chart:chart('小盲全下的 EV 減去加到 6.5bb 的 EV',()=>['99','TT'].flatMap(h=>[
        [h+' 對 CO',gap(chip.co,h,'R34','R6.5')],[h+' 對 BTN',gap(chip.btn,h,'R34','R6.5')],
      ]),'正值代表推較好。接近零時，混合比例也可能受解的收斂誤差影響。KJo、QJo 遇到全下都會蓋，光靠這一點還解釋不了 99 和 TT 的價差。',null,'bb',2)},
      {title:'A8s 願意平跟，A5s 為什麼繼續推？',paragraphs:[
        '對 CO，A8s 跟 A5s 都很常推。換 BTN 開池，A5s 繼續全部直接推，A8s 卻有八成五平跟。兩手都能擋掉部分 AA、AK，為什麼 A8s 願意讓大盲有機會便宜看牌？',
        'BTN 幾乎所有帶 A 的牌都開。自己拿一張 A，對手每種其他踢腳還有三張 A 配四張牌。拿 A8s，光 A2 到 A7 就約 72 組。拿 A5s，只剩 A2 到 A4 這 36 組踢腳比較小。發出 A、J、3，對手拿 A7 也中頂對，你拿哪一手會希望他跟注？',
        '小盲推、大盲蓋，BTN 的 A2 到 A6 和 A7o 全都蓋，只有 A7s 約三分之二跟注。A8s 很難再遇到這批較差的 A。A5s 原本就比較難靠踢腳拿價值，被跟還有湊成 A 到 5 順子的機會。回頭看 UTG，A5s 卻有超過 99% 平跟。對手開得緊，光靠一張 A 和順子潛力還不夠讓你想推。',
      ],chart:chart('同花 A 全下的 EV 減去平跟 EV',()=>['A8s','A5s'].flatMap(h=>[
        [h+' 對 CO',gap(chip.co,h,'R34','C')],[h+' 對 BTN',gap(chip.btn,h,'R34','C')],
      ]),'對 CO，A8s 雖然約 86% 全下，改平跟只少 0.0001bb。對 BTN，A8s 全下少賺約 0.06bb，A5s 全下反而多賺約 0.07bb。',null,'bb',2)},
      {title:'全桌改成 30bb，為什麼 99 又推回去了？',paragraphs:[
        'CO 和 BTN 還是開到 2bb。換成對稱碼量桌，小盲拿 99 對 CO 有約八成推，對 BTN 卻從剛才的 4% 變成 99% 推。換成 TT，面對 BTN 卻有超過 99% 加到 6bb。',
        '這桌小盲對兩家都加到 6bb。先別跳過大盲，CO 開、小盲加注後，大盲有約 9% 直接推。換 BTN 開，這個比例超過 12%。現在只走大盲棄牌這條路，換到開池方的位置，輪到他拿 99 或 TT。',
        '假設你是小盲，拿 TT。BTN 六組 99 裡有約 5.42 組會跟到翻牌。換你拿 99，對面只剩一組 99，而且打到攤牌還很可能平分。更麻煩的是，BTN 的六組 TT 都還在，其中超過五組會直接推回來。',
        '全桌改成對稱碼量，開池方的範圍、有效籌碼和小盲加注的價格都改了。能確認的是，這桌 99 對 BTN 直接推比加到 6bb 多 0.011bb，TT 卻是加到 6bb 多 0.016bb。分界很清楚，兩邊選錯的代價卻都遠小於前面那桌拿 TT 硬推。',
      ],chart:chart('大盲蓋後，開池方拿到這手牌，有多少會跟到 6bb？',()=>['99','TT'].flatMap(h=>[
        ['CO 拿 '+h,rate('cold-7979-CO-back','C',h)],['BTN 拿 '+h,rate('cold-7979-BTN-back','C',h)],
      ]),'看 BTN 那兩列。99 多半平跟，TT 的平跟剩下一成多。少掉的跟注幾乎全換成再推，兩手都沒棄牌。','call','%',2)},
    ],
    rule:'兩個位置的全下率相近，先找一手少推的口袋對和一手多推的高牌。再把全下和次佳打法的 EV 攤開來看，哪些值得分開記就清楚了。',
    transfer:'對稱碼量桌小盲拿 99 加到 6bb，大盲棄牌，BTN 推回來。知道他大部分的 TT 都會推，99 就要棄牌嗎？',
    resolution:'小盲的 99 只有 0.71% 加到 6bb，六組裡只剩 0.0426 組，這部分遇到反推每次都跟注。BTN 也推 33、44 和 AQo。小盲補 24bb，最後底池 62bb，約 38.7% 勝率就打平。扣掉和 99 撞牌的組合，用各手的全下比例加權，估計單挑勝率約 57.4%，沒推算其他人可能棄掉哪些牌。小盲很少拿 99 加到 6bb。可是他一旦這樣加了，遇到全下就很願意跟。',
  },
  {
    id:'third-cover-ace-ten',title:'泡沫期拿 ATo，為什麼對 CO 加注，對 BTN 反而平跟？',
    replayFrom:bubble.co,
    focus:'ATo',tags:['翻前','ICM','泡沫','非對稱碼量','SB','3bet','ATo','風險溢價'],
    nodeIds:[bubble.btn,chip.btn,bubble.co,bubble.utg,'t11617-UTG','t11617-CO','t11617-BTN',
      'i15-CO','cold-11564-CO-SB','cold-11564-CO-BB','cold-11564-CO-back',
      'cold-11617-CO-back','cold-11617-BTN-back','cold-11617-CO-catch','cold-11617-BTN-catch'],
    thirdStudy:'third/11617/BTN-SB/ATo/model/8011',
    intro:'千人賽剩 152 人，你在小盲拿 ATo，有 36bb。CO 只有 24bb，開到 2bb，BTN 蓋，你幾乎都加到 5bb。換成 32bb 的 BTN 開到 2bb，對手的範圍寬了一倍，這手卻全部跟注。',
    question:'如果跟注能賺的牌越來越多，哪一段反而該拿去 3bet？',
    feedback:'先算有多少比 AT 小的 A 願意開池。再把 T 換成 8，看平跟少賺的部分，能不能靠加注讓對手棄牌補回來。',
    sections:[
      {title:'對 UTG 很少繼續，怎麼還會加注？',paragraphs:[
        '從 22bb 的 UTG 開始。他只拿約 9.5% 的牌開到 2bb。你平跟要補 1.5bb，後面還有 34bb 的大盲能加注。假設他也跟注，翻出 A、8、3，面對 UTG 的 AJ 到 AK，這張頂對能打幾條街？',
        '解裡 ATo 對 UTG 完全不平跟，只在蓋牌和加到 4.5bb 之間選。手上的 A 擋掉一部分強 A，加注也可能讓大盲放棄。但加注只比棄牌多 0.00029 GTOW EV。這是解庫衡量獎金 EV 的單位，不能當成大盲數。',
        '換成 CO 開，ATo 平跟也已經比蓋牌好。加到 5bb 又比跟多 0.00579。到了 BTN，平跟第一次勝過非全下 3bet。這裡的加注也改成 7bb，一旦碰上再加注得放棄，代價就比對 CO 多了 2bb。',
      ],chart:chart('小盲拿 ATo，各自最常走的行動',()=>[
        ['對 UTG 蓋',rate(bubble.utg,'F','ATo')],['對 CO 加到 5',rate(bubble.co,'R5','ATo')],['對 BTN 跟',rate(bubble.btn,'C','ATo')],
      ],'三列各自以拿到 ATo、面對那一家開池為分母。對 UTG，剩下約三成半都選擇非全下 3bet。',['fold','raise','call'])},
      {title:'光是不同花小 A，就能改變平跟的價值',paragraphs:[
        'CO 開到 2bb 的牌接近兩成，BTN 超過四成。多出來的是哪些牌很重要。假設對手拿 KQ，翻牌來 A、8、3，你很難從他身上拿到三條街。換成 A7o，同一面牌兩個人都有頂對。',
        '把你手上的 A 跟 T 拿掉。對手的 A7 還有三組同花、九組不同花。CO 的 A7o 全部棄牌，BTN 卻全部開。每種踢腳依照這樣的剩餘組數，乘上各自開到 2bb 的比例，算到 A9 為止。',
        '小盲加到 7bb，大盲蓋，BTN 拿 A7o 有約 97% 棄牌，剩下全部再加到 14bb，一組都沒跟。拿 ATo 直接平跟，雖然給了大盲進來的機會，卻留得住 BTN 這批中頂對會輸給你的牌。',
      ],chart:chart('小盲拿 ATo，開池範圍裡剩幾組踢腳較差或較好的 A？',()=>[...aces('CO'),...aces('BTN')],
        'AJ、AQ、AK 在兩邊都是 36 組。踢腳較差的 A 卻從約 30 組變成 84 組。已排除 AA 和 AT，沒推算前面棄牌的暗牌。',null,' 組',2)},
      {title:'只把 T 換成 8，輪到哪手牌去搶底池？',paragraphs:[
        '固定 BTN 開池。A8o 能擋掉的 AA、AK 跟 ATo 一樣多，但是 A9、AT 現在都贏你。翻出 A、6、2，A8o 對 A9o 和 ATo 很難舒服地跟到底。現在加到 7bb，大盲蓋了以後，BTN 的 A9o 約 89% 蓋，ATo 也有約 93% 蓋。能逼走的剛好是踢腳比你好的牌。',
        '沿著踢腳往上看，A8o 全部加，A9o 已經有八成多平跟。A9o 兩個選擇只差 0.0005 GTOW EV，混合比例容易受收斂誤差影響。要找跟注邊界，可以先記這兩手之間的變化。',
        '再回到 8，改成 A♠️8♠️。翻牌 K♠️7♠️3🔷，即使 A high 現在落後一對，還能聽最大的同花。當大盲也跟進來，這些可以繼續打的牌面尤其有用。A8s 全部平跟，改加注的損失甚至比 ATo 大。',
      ],chart:chart('對 BTN 開池，加到 7bb 的 EV 減去平跟 EV',()=>['A8o','A9o','ATo','A8s'].map(h=>
        [h,gap(bubble.btn,h,'R7','C')]),
        'A8o 加注略好，A8s 平跟卻多約 0.047 GTOW EV。踢腳也不能一路往上套，到了 AKo，又全部加到 7bb。這時反而希望較差的 A 願意跟。',null,ev,2)},
      {title:'能淘汰 BTN，為什麼不乾脆推？',paragraphs:[
        '這桌按籌碼算，面對 BTN 開池，小盲拿 ATo 約 86% 直接推。改成按獎金算，ATo 一次都不推。你有 36bb 確實 cover  32bb 的 BTN，可是一旦輸給他，只剩 4bb。若大盲的 34bb 也進來，最壞只剩 2bb。',
        '風險溢價衡量兩家打光有效籌碼，考慮獎金後要比只算籌碼多多少勝率才打平。看小盲對 CO，門檻多不到 4%。換成對 BTN 就多了 7% 以上。若從 CO 的角度看小盲，反而要多將近 15%。先確認是誰在承擔出局風險。',
        '從小盲整體來看，對 BTN 的全下從約 8% 降到不到 0.1%，棄牌卻也從七成降到約六成七。平跟和非全下 3bet 都增加了。願意多打一些牌，和願意為這手牌押上多少籌碼，是兩個決定。',
      ],chart:chart('小盲對各家的風險溢價，最後一列換成全桌 30bb',premium,
        '前四列都在同一桌，最後一列是同樣剩 152 人的對稱碼量桌。這是兩家打光時的基準，不能直接加到平跟 1.5bb 的底池賠率上。',null,' 個百分點',2)},
      {title:'對稱碼量時，CO 的小 A 遇到加注怎麼辦？',paragraphs:[
        '大家都改成 30bb，CO 也是開到 2bb，BTN 蓋。CO 開池範圍從兩成擴到約 36%，你拿著 ATo，對面 A2 到 A9 加起來約 78 組。小盲現在拿 ATo 全部平跟，加到 7bb 則比跟少 0.0113 GTOW EV。',
        '如果偏要拿 ATo 加到 7bb 呢？面對這個尺寸，大盲整體約 94% 會蓋。沿著大盲蓋牌這條路看 CO 接下來的選擇。先保留他對小盲整段加注範圍的打法，再扣掉和 ATo 撞牌的組合。',
        '這批踢腳較差的 A，跟到翻牌的只剩六組多。反過來 AJ 到 AK 光平跟就有約 18 組。A9o 約三分之二放棄，其餘加到 14bb，A2s 甚至全部推。小 A 再多，遇到 3bet 以後也不見得會拿頂對跟注。',
      ],chart:chart('對稱碼量桌，小盲加到 7bb、大盲蓋，CO 的 A2 到 A9 去哪了？',()=>
        [['蓋牌','F'],['跟注','C'],['加到 14','R14'],['全下','R30']].map(([label,c])=>
          [label,countAces('cold-11564-CO-back',c)]),
        '前面 36bb 的小盲只加到 5bb。兩桌碼量、開池組成和加注價格都變了。這裡能確定 7bb 會篩走哪些牌，不能倒推 5bb 有一樣的效果。',['fold','call','raise','jam'],' 組',2)},
      {title:'小盲加到 5bb 或 7bb，能留下多少踢腳比 AT 小的 Ax？',paragraphs:[
        '拿回 ATo。對 CO 加到 5bb，大盲蓋，原本約三十組小 A，最後不到四組平跟。面對 BTN，假設你把原本平跟的 ATo 改成加到 7bb，能留下十組，卻會趕走約六十六組。直接平跟能保留多少被你壓住的牌，兩邊差很多。',
        'CO 如果推到 24bb，小盲再補 19bb 就能爭 50bb，ATo 卻全部棄牌。跟注的 EV 比棄牌低約 0.49 GTOW EV。加到 5bb 可以讓對方棄牌，也可能留下踢腳較差的 A 打翻牌。即使 cover CO，碰到全下仍然可以放棄。',
        '換回 BTN。小盲的 ATo 一開始就平跟，沒有加到 7bb 再碰到 32bb 的決定。真的這樣走的是 A8o。它能讓不少 A9o、ATo 放棄，碰到反推卻也全部棄牌。拿來加注的好牌和準備拿來跟注全下的好牌，可以差很遠。',
      ],chart:chart('扣掉小盲的 ATo，大盲蓋後開池方的 A2 到 A9 怎麼回應？',()=>['CO','BTN'].flatMap(seat=>
        [['蓋','F'],['跟','C']].map(([label,c])=>[seat+' '+label,countAces('cold-11617-'+seat+'-back',c)])),
        'CO 面對 5bb，BTN 面對 7bb。每列先算開到 2bb 的組數，再按回應分配。圖中沒列出的小 A 都用來再加注。兩家原本的開池範圍和價格都不同。',['fold','call','fold','call'],' 組',2)},
    ],
    rule:'想找非全下 3bet 的下緣，先找擋得住強牌、平跟又留不住太多價值的組合。會被較差踢腳跟注、有同花潛力的牌，先把平跟拿出來比較。',
    transfer:'回到小盲 36bb、CO 24bb 的那桌。你決定拿 ATo 加到 5bb。換成 AJo，還要一樣常加嗎？',
    resolution:'AJo 有約 64% 平跟。多贏一段 AT 以後，跟注和加到 5bb 的差距只剩 0.00008 GTOW EV。兩手都能加注，平跟的吸引力卻不同。別把「AT 可以加」一路往上背成更好的 A 通通要加。',
  },
  {
    id:'third-cover-king-jack',title:'面對小盲擠壓，為什麼 CO 拿 KJs 能推回去，卻不跟注全下？',
    focus:'KJs',tags:['翻前','ICM','泡沫','非對稱碼量','CO','BTN','SB','Squeeze','KJs'],
    nodeIds:[bubble.sq,chip.sq,bubbleBtn,evenBtn,chipBtn,facingSeven,coCall,btnCall,'t11617-CO',
      'cold-11564-sq-SB','cold-11564-sq-CO'],
    thirdStudy:'third/11617/sq-SB/KJs/model/8011',
    intro:'千人賽剩 152 人。CO 有 24bb，開到 2bb，32bb 的 BTN 跟。你在小盲有 36bb，拿 KJs，後面還有 34bb 的大盲。這裡直接推。換你坐 CO，看到小盲只加到 7bb、大盲蓋，你拿 KJs 也幾乎全部直接推。',
    question:'如果 CO 這麼願意打光，怎麼遇到小盲先推，拿 KJs 卻一組都不跟？',
    feedback:'小盲選不同尺寸，帶進來的牌就變了。CO 還有沒有機會讓那些牌放棄，也跟著變了。先回頭看讓這手變成三家攻防的那一聲跟注。',
    sections:[
      {title:'BTN 這聲跟，還留著哪些強牌？',paragraphs:[
        '前面有人開池、有人平跟，後面再 3bet 就是 squeeze。底池多了 2bb 很吸引人，可是平跟的這家還有權再加注。要估計小盲推完誰會最難受，得先找出 BTN 當初願意平跟的牌。',
        '在這組碼量只看 Chip EV，BTN 約有 250 組平跟。改成同桌泡沫期的獎金結構，只剩約 31 組。就算同樣剩 152 人，全桌 30bb 對稱碼量還有約 124 組。三桌 CO 都開到 2bb，BTN 這聲跟的意義差很多。',
        '看 KQo 和 AJo 就知道。對稱碼量桌的 KQo 約一半平跟，AJo 接近九成。換到這桌，兩手都幾乎全加到 4.5bb。留下來的反而還有一部分 AQs、TT。看到有人只跟 2bb，不能先把比較強的牌都劃掉。',
      ],chart:chart('CO 開到 2bb，BTN 整體有多少牌平跟？',()=>[
        ['同桌 Chip EV',rate(chipBtn,'C')],['泡沫對稱碼量',rate(evenBtn,'C')],['泡沫非對稱碼量',rate(bubbleBtn,'C')],
      ],'每列都從 BTN 面對開池的所有手牌起算。換成對稱碼量時，開池範圍和可選的加注尺寸也跟著改，無法單獨量出 cover 對手的效果。','call','%',2)},
      {title:'KJs 想推，KQo 卻偏好留後手',paragraphs:[
        '小盲面前有 6.5bb。跟只要補 1.5bb，加到 7bb 要再放 6.5bb。推到 34bb 就能逼每一家決定要不要打光。把推的收益先跟平跟比一次，再跟加到 7bb 比一次，就能看出哪手牌需要這個大尺寸。',
        'KJs 全部直接推。KQo 約八成三加到 7bb，這個選擇只比平跟多 0.00121 GTOW EV。雖然 KQo 能擋掉一部分 QQ、AQ，真把所有人都逼到跟注全下或蓋牌，反而比兩種留後手的選項都差。',
        '換回同一組籌碼的 Chip EV，KJs 仍比 KQo 常推，約七成對不到三成。不過這一桌的 squeeze 尺寸是 8bb，兩家前面的牌也不一樣。可以對照兩手牌的分工，別把那桌用大盲算的收益拿來跟這張圖相減。',
      ],chart:chart('泡沫期小盲全下，比另兩個選項多多少 EV？',()=>['KJs','KQo'].flatMap(h=>[
        [h+' 比跟',gap(bubble.sq,h,'R34','C')],[h+' 比加到 7',gap(bubble.sq,h,'R34','R7')],
      ]),'四列都用小盲推的 EV 減去另一個選項。KJs 改成 squeeze 到 7bb，甚至比直接棄牌還少 0.00338 GTOW EV。',null,ev)},
      {title:'被跟的時候，Q 還能算一張好牌嗎？',paragraphs:[
        '把 BTN 原本平跟的牌都攤開，小盲拿 KQo 跟這段牌單挑，估計有 45.8% 勝率，KJs 約 45.1%。但小盲推了以後，BTN 還願意拿這批牌再跟 30bb 嗎？',
        '先讓大盲棄牌，看 CO 拿什麼跟。假設 CO 也蓋了，才輪到 BTN。以 AQs 為例，四組裡有 41.84% 先平跟，這部分每次都跟注，算起來約 1.67 組。TT 有六組，卻只拿 27.7% 平跟，最後跟注全下的量也只有 1.66 組。把每手先平跟、後跟注全下的組合加起來，扣掉小盲底牌前一共約 3.88 組。',
        '對 AQs，KQo 就算中 Q，對手也一起中，還贏你踢腳。KJs 則有 K、J 兩種對子可以超車，還有同花的機會。拿 KQo 能讓 BTN 的跟注降到約 3.41 組，比拿 KJs 的 3.84 組少。確實擋到更多跟注，真的被跟以後卻比較難贏。',
      ],chart:chart('拿掉小盲的底牌，對各家跟注全下的範圍的單挑勝率',againstCallers,
        '扣掉和小盲撞牌的組合，再用每對手牌 25 萬次模擬的勝率加權。沒推算棄牌的暗牌，也沒算多人攤牌。下兩列還多了 CO 蓋牌這個條件。',null,'%',2)},
      {title:'小盲只加到 7bb，換 CO 拿 KJs',paragraphs:[
        '大盲棄牌，現在底池 13bb。CO 補 5bb 就能繼續，但 BTN 還沒決定。推到 24bb 要再放 22bb，能讓 BTN 和小盲都面對加注。如果兩家都蓋，這 13bb 直接歸你。',
        '小盲拿 AA、KK、QQ 都加到 7bb，也會拿快九成的 QTo 和幾乎全部的 Q9s 走同樣尺寸。CO 拿 KJs，這兩手合起來還有約 14.6 組。改拿 KQo，Q 也把它們削到剩約 11 組。如果這些牌碰到全下就會蓋，拿 Q 也擋到了希望對方有的牌。',
        '同時，Q 又擋掉三組 QQ。兩手對小盲加到 7bb 的整段牌，單挑勝率都在 41% 左右，推回去的收益卻一正一負。解裡看得到 CO 的選擇，不能因此指定小盲一定會拿 QTo 棄牌。',
        '換成全桌 30bb，仍是 CO 開、BTN 跟、小盲加到 7bb、大盲蓋。小盲加注裡的 QTo 和 Q9s 合計不到 0.04 組，CO 再推也得多押 6bb。這次 KJs 推只比跟多 0.00368 GTOW EV，約一半平跟、一半推。同樣的 13bb 底池，再推能逼退哪些牌、要投入多少籌碼都得重算。',
      ],chart:chart('小盲加到 7bb，CO 跟或推比現在蓋多多少？',()=>['KJs','KQo'].flatMap(h=>[
        [h+' 跟',gap(facingSeven,h,'C','F')],[h+' 推',gap(facingSeven,h,'R24','F')],
      ]),'CO 的 KJs 有近 98% 推回去，若只平跟，收益跟注或棄牌差不多。KQo 連平跟都虧，幾乎全部棄牌。',['call','jam','call','jam'],ev,2)},
      {title:'小盲先推，CO 就少了一種贏法',paragraphs:[
        '這次小盲推到 34bb，大盲棄牌，桌上有 40bb。CO 得再跟 22bb。假設 BTN 蓋，小盲多推的 10bb 退回，最後底池 52bb。只算籌碼，CO 要有約 42.3% 的攤牌勝率才打平。',
        '拿 KJs 對小盲的全下範圍，單挑勝率估計反而升到 48.8%。可是 CO 不能再讓小盲放棄，BTN 也還可能跟進來，輸了更會在泡沫期出局。直接看這個決策點的 ICM 解，KJs 跟注虧得很明顯。',
        '如果 CO 先蓋，現在換 BTN 補 30bb，只有小盲多出的 2bb 退回。最後底池 68bb，光是籌碼門檻就變成 44.1%。KJs 仍然全部棄牌。這兩個價格都已扣掉退回的籌碼，也都還沒替出局風險定價。',
      ],chart:chart('小盲先推，輪到這一家跟注全下的 EV 減掉蓋牌 EV',()=>['KJs','AQo'].flatMap(h=>[
        ['CO '+h,gap(coCall,h,'C','F')],['BTN '+h,gap(btnCall,h,'C','F')],
      ]),'CO 這兩列只確定大盲已蓋，BTN 兩列還要等 CO 也蓋。圖上用各自的獎金 EV 衡量跟或棄，並非多贏或少贏幾個大盲。',null,ev,2)},
    ],
    rule:'看到一手牌能推，先想它能把哪幾手牌趕走。換成跟注全下，這一段收益就消失了。再看對手留下什麼、後面有誰，以及跟注到底還要補多少。',
    transfer:'把 KJs 換成 AQo。CO 和 BTN 先前都只放了 2bb，面對小盲全下，能照同一個頻率跟注嗎？',
    resolution:'CO 的 AQo 約 39% 跟注。輪到已經平跟過的 BTN，手上的 AQo 只剩約 8% 跟注。兩邊是拿到 AQo 且走到這一步才算，不能把 8% 當成 BTN 從一開始拿到 AQo 就會跟到底的機率。',
  },
];
