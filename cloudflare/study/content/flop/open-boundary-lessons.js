import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies,withThinReplies} from '../../reply-weights.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import outcomes from '../../reply-equity.json' with {type:'json'};
import thin from '../../thin-replies.json' with {type:'json'};

const king=['c30-LJ-Ks7d2h-X-vs-R1p15','c30-BTN-Ks7d2h-X-vs-R1p15'];
const queens=['c30-LJ-QhQd6h-X-vs-R1p15','c30-BTN-QhQd6h-X-vs-R1p15'];
const connected='c30-BTN-Jh9d7c-X-vs-R1p15',mono='c30-LJ-Ks7s2s-X-vs-R1p15';
const parent=id=>nodes[id].parent;
const opener=id=>nodes[parent(id)].actor;
const round=x=>+x.toFixed(2);
const pct=x=>round(100*x);
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const bySeat=(ids,label,read)=>ids.map(id=>[opener(id)+' '+label,read(id)]);
const ranks=r=>r.combo[0]+r.combo[2];
const noPair=(r,board)=>r.combo[0]!==r.combo[2]&&![...ranks(r)].some(x=>board.includes(x));

function example(id,combo,...others){
  const nodeIds=[id,...others].flatMap(k=>[parent(k),k]);
  return {nodeIds,focus:handClass(combo),spectrum:parent(id),replyStudy:{id,combo}};
}

// BB knows both of its cards. Each compatible betting hand keeps its own
// reach rather than its marginal probability against a random BB hand.
function bets(id,bb){
  return legalReplies(bb,jointDeal(id).find(p=>p.pos===opener(id)).rows);
}

function share(rows,match){
  return pct(mass(rows.filter(match))/mass(rows));
}

function action(id,row,code){
  return nodes[id].actions.reduce((s,a,i)=>s+(a.code.startsWith(code)?row.freq[i]:0),0);
}

function bbRate(id,combo,code){
  return pct(action(id,suitDecision(id,combo),code));
}

// When the bettor's cards are known, switch to BB's complete range and
// weight each hand by the probability of taking this response.
function replies(id,hero,code){
  const bb=withThinReplies(outcomes[id],suitDecisions(id),thin[id]);
  return legalReplies(hero,bb).map(r=>({combo:r.combo,reach:r.reach*action(id,r,code)}));
}

export const openBoundaryLessons=[
  {
    id:'open-boundary-k72',title:'K72 彩虹面，AJ 被跟注後的勝率為什麼差了 12%？',
    tags:['Chip EV','30bb','SRP','LJ','BTN','BB','A high','中對','過牌加注'],
    ...example(king[1],'AhJh',king[0],connected),
    holding:'AhJh',
    intro:'30bb，拿 A❤️J❤️ 開到 2.1bb，只有大盲跟。翻牌 K♠️7🔷2❤️，大盲過牌，底池 5.7bb。從 LJ 開，這手牌有 85% 打 1.15bb。換到 BTN，也有 87% 打一樣大。',
    question:'大盲跟了。從哪個位置開池，這手 A 高的攤牌勝率比較高？',
    feedback:'從 BTN 開，被跟以後還有過半的攤牌勝率。從 LJ 開，卻只剩四成。要搞清楚原因，先看看大盲會把哪些 A high 留在跟注，還有哪些已經贏 AJ 的牌跑去加注了。',
    sections:[
      {title:'先把跟注和加注分開看',followCombo:'AhJh',paragraphs:[
        '固定開池方拿 A❤️J❤️，先拿掉大盲不可能同時持有的牌。對每一組能跟注的底牌，算完轉牌、河牌的 990 種組合，平手各分一半。再按照這手牌走到這裡的比重和跟注頻率，算出加權平均。加注也用同樣的方法，合併所有尺寸。',
        '如果只看大盲多常跟，兩邊分別約 35% 跟 34%，差距很小。可是 LJ 拿 AJ，遇到加注的攤牌勝率居然還比遇到跟注高一點。換到 BTN，跟注這一欄卻比加注高了 7%。',
        '這裡假設後面能直接看到底。真碰到加注，還得再跟注，轉牌可能又要面對一槍。先用這張圖辨認留下來的牌有多強，能不能繼續跟則是下一個問題。',
      ],chart:chart('A❤️J❤️ 打 1.15bb，大盲回應後還有多少攤牌勝率？',()=>[
        ...bySeat(king,'被跟',id=>pct(replyEquity(id,'AhJh').call.equity)),
        ...bySeat(king,'被加注',id=>pct(replyEquity(id,'AhJh').raise.equity)),
      ],'如果大盲把不少沒成對的牌拿去加注，跟注反而會留下更多一對。遇到加注時底池變大，對手的牌卻不一定比較常贏 AJ。',null,'%',0)},
      {title:'坐到大盲，拿 A♠️5♠️ 能抓到誰？',paragraphs:[
        '現在看不到對手的底牌了。LJ 翻前開約 25%，BTN 開約 49%。從各自開池的牌裡，只留下有打這一注的部分，扣掉用到 A♠️ 或 5♠️ 的組合。先挑兩群看，一群是踢腳比 5 大、還沒中對的 A high，另一群是 Q high 以下的散牌。',
        '更好的 A high 其實從 45 組增加到 62 組。可是整個小注範圍從 207 組擴到 421 組，Q high 以下的散牌就多了約 116 組。面對 BTN，大盲光靠這張 A 就能領先更多牌，A♠️5♠️ 的攤牌勝率從 34.6% 上升到 44.3%。',
        '碰到 LJ，跟注後補到 A 也常要擔心踢腳。加注至少有機會讓更好的 A high 棄牌。就算被跟，轉牌來 3♠️，河牌再發一張黑桃可以成花，來一張 4 也能成順。這條後路讓它適合拿來半詐唬。究竟能逼走哪幾組 A high，還得看對手面對加注的解。',
      ],chart:chart('大盲拿 A♠️5♠️，兩群牌各占小注範圍多少？',()=>[
        ...bySeat(king,'更好 A high',id=>share(bets(id,'As5s'),r=>/^A[QJT986]$/.test(ranks(r)))),
        ...bySeat(king,'Q high 以下',id=>share(bets(id,'As5s'),r=>noPair(r,'AK72'))),
      ],'像 A9、AT 會壓住 A5，A7 已經中對，另外計算。兩欄都只比較散牌，能直接看出 A5 靠踢腳輸掉的牌和靠 A 贏下的牌各有多少。',null,'%',0)},
      {title:'A5 少加了，大盲拿什麼牌補上？',paragraphs:[
        '大盲整體對 LJ 約有 23% 加注，對 BTN 增到 28%。單看 A♠️5♠️ 卻完全相反。再挑一手 8❤️7❤️，已經有中對，面對 AJ 或 QT 時都領先，卻也都可能被一張轉牌反超。',
        '直覺會覺得 BTN 的小注裡，兩張高牌占比更高。實際扣掉 8❤️7❤️ 再數，兩張都比 8 大、沒配對也沒中 K 的牌，從 LJ 的 43% 降到 BTN 的 30%。更值得注意的是，眼下能贏這對 7 的牌也從 35% 降到 28%。加注可以保護這對 7，對手手上也比較少有能壓住它的成牌。',
        '還要回頭看翻前。8❤️7❤️ 對 LJ 全部跟注，對 BTN 只有 64% 跟，其餘加到 8.2bb。所以對 BTN 的 72% 加注，折回最初拿到這手牌時，大約只貢獻 0.46 組。出現得少，出現後卻打得很積極。',
        '看另一張同樣只打 1.15bb 的翻牌。J❤️9🔷7☘️ 上，大盲的 8❤️7❤️ 多了補 T 成順的機會，卻有約 99.5% 跟注。這次 7 是底對，對方不只有 Jx、9x，還有 T8 已經成順。BTN 也只用約四分之一的範圍打這個尺寸，不能沿用 K72 的加注頻率。',
      ],chart:chart('大盲面對 1.15bb，兩手牌各有多常過牌加注？',()=>[
        ...['As5s','8h7h'].flatMap(bb=>king.map(id=>[boardText(bb)+' 對 '+opener(id),bbRate(id,bb,'R')])),
      ],'A♠️5♠️ 對 BTN 有九成跟注，但跟注和加到 3.8bb 的 EV 相差不到 0.002bb。最常用的選項反而略少一點 EV，可能來自解算收斂誤差。','raise','%',0)},
      {title:'回到 AJ，數一遍大盲實際跟了哪些牌',paragraphs:[
        '再固定開池方拿 A❤️J❤️。如果大盲一手牌只有六成走到翻牌，又只有一半願意跟這筆小注，就算 0.3 組。把口袋對和有中 K、7、2 的牌放一邊，其餘散牌放另一邊。',
        '兩邊跟注的總量都在 245 組附近，裡面的散牌卻從三成變成將近一半。光是 AJ 現在壓住的 A6、A5、A4、A3，就從約 5 組增到 28 組。這才看得出同樣被跟，兩手 AJ 到轉牌時面對的考驗差在哪裡。',
        '被跟注時更常領先，下注就更划算嗎？從 LJ 打這筆小注比過牌多約 0.055bb，從 BTN 打只多 0.021bb。BTN 過牌本身就值 3.14bb，高於 LJ 的 2.83bb。下注後還更常被加注。拿被跟注時的勝率來選打法，會漏掉這兩件事。',
      ],chart:chart('A❤️J❤️ 被跟注時，大盲有多少組成牌和散牌？',()=>{
        const calls=king.map(id=>replies(id,'AhJh','C'));
        return [false,true].flatMap(loose=>calls.map((rows,i)=>[
          opener(king[i])+(loose?' 散牌':' 至少一對'),round(mass(rows.filter(r=>noPair(r,'K72')===loose)))
        ]));
      },'大盲跟注的牌裡，單純一對 7 從約 66 組降到 56 組。AJ 少碰到十組現在贏它的牌，還多碰到一批踢腳比它差的 A high。','call','組',0)},
    ],
    rule:'面對小注，先找跟注就能贏的散牌，再看自己的中對加注時，對方有多少更好的成牌能跟注。兩群牌可能朝相反方向調整。',
    transfer:'同樣面對 BTN 打 1.15bb，大盲拿 8❤️7❤️，翻牌改成 J❤️9🔷7☘️。除了配到 7，還多了來一張 T 就成順的機會，也要積極加注嗎？',
    resolution:'這裡有 99.5% 跟注。7 已經變成底對，J 和 9 都領先你，T8 甚至早就成順。BTN 也只用約四分之一的範圍打這個尺寸。比起數自己多了幾張 outs，先認清面對的是哪一群下注，才能判斷這對 7 有沒有本錢把底池造大。',
  },
  {
    id:'open-boundary-qq6',title:'QQ6 上拿 A4，怎麼從棄牌換成跟注，又從跟注換成加注？',
    tags:['Chip EV','30bb','SRP','LJ','BTN','BB','公對','後門花','阻擋'],
    ...example(queens[0],'TsTc',queens[1],mono),
    intro:'30bb，大盲跟了 2.1bb 的開池。翻牌 Q❤️Q🔷6❤️，大盲過牌，對手在 5.7bb 的底池打 1.15bb。從 LJ 開池和從 BTN 開池的人，到了這裡都有約 88% 選這個尺寸。',
    question:'一樣只收 20% 底池，手上的 A4 又都有一張紅心，哪些細節會讓大盲連著換兩次打法？',
    feedback:'先固定 A♠️4❤️，只改開池位置。再固定開池位置，把紅心從 4 換到 A 上。前一次改變你能贏哪些牌，後一次還會改變你希望看到哪些轉牌。',
    sections:[
      {title:'先看哪一種 A4 願意跟這 1.15bb',paragraphs:[
        '兩手牌現在都用公共牌的一對 Q，靠 A 當最大踢腳。公共牌只有兩張紅心，自己又只有一張，得轉牌和河牌連續出紅心才有同花。把它們都叫做「A high 有後門花」，很容易忽略下面的差異。',
        'A♠️4❤️ 面對 LJ，跟注的 EV 比棄牌低 0.123bb。面對 BTN，跟注反而多 0.228bb。把紅心換到 A，連面對 LJ 跟注都有正收益，還可以進一步考慮加注。',
        '這些比例只算大盲已經跟到翻牌的時候。翻前 A4o 對 LJ 約有 65% 跟，對 BTN 卻只跟 22%，有七成直接全下。對 BTN 這一格留在翻牌的牌少，留下來以後防守得更積極。',
      ],chart:chart('大盲拿到這兩種 A4，最常採取哪個行動？',()=>[
        ['4❤️ 對 LJ 棄牌',bbRate(queens[0],'As4h','F')],
        ['4❤️ 對 BTN 跟注',bbRate(queens[1],'As4h','C')],
        ...queens.map(id=>['A❤️ 對 '+opener(id)+' 加注',bbRate(id,'Ah4s','R')]),
      ],'前兩列都是 A♠️4❤️。換成 A❤️4♠️ 看後兩列，面對兩個位置的加注率都超過九成。表裡的加注合併所有尺寸。',['fold','call','raise','raise'],'%',0)},
      {title:'一樣有八成八打小注，口袋對占多少？',paragraphs:[
        '先坐回大盲拿 A♠️4❤️。對方有 55，你雖然有一張 A，仍然輸給 Q 和 5 兩對。對方有 KJ，現在就贏他。算完這兩群，才知道這張 A 有多少攤牌價值。',
        '兩個位置下注的口袋對都在 48 組附近，差距不到兩組。但扣掉你手上的牌，LJ 總共約有 225 組打小注，BTN 則有 448 組。面對 BTN，光靠 A 踢腳就領先的那群牌占了快一半。',
        '假設再投入 1.15bb 就能攤牌分 8bb，只要 14.4% 勝率便打平。面對 LJ，A♠️4❤️ 有 36.1% 勝率，照這樣算能賺 1.74bb，實際平跟卻虧。關鍵在於還有 26.75bb 後手。對方繼續打，大盲有時得放棄領先的 A high，繼續跟注又可能輸給更強的牌。',
      ],chart:chart('大盲拿 A♠️4❤️，開池方的 1.15bb 裡有什麼牌？',()=>[
        ...bySeat(queens,'口袋對',id=>share(bets(id,'As4h'),r=>r.combo[0]===r.combo[2]&&r.combo[0]!=='Q')),
        ...bySeat(queens,'K 踢腳以下',id=>share(bets(id,'As4h'),r=>noPair(r,'AQ6'))),
      ],'口袋對這欄含 66，四條 QQ 另計。另一欄只數沒口袋對、沒拿到 Q 或 6，也沒有 A 的牌。像 KJ、T9 都在裡面。',null,'%',0)},
      {title:'換成 A❤️4♠️，哪些同花聽牌會消失？',paragraphs:[
        '固定對手位置，逐組數下注者拿兩張紅心的牌。手裡有 A❤️，就排除 A❤️K❤️、A❤️J❤️ 這類現在只差一張就能做成最大同花的牌。可是把 4❤️ 換走，原先被它擋住的組合也得放回去。',
        '對 LJ，拿掉 A❤️ 開頭的 7.87 組之後，沒有一組帶 4❤️ 的雙紅心能補回來。對 BTN，雖然拿掉了 8.12 組，卻放回 K❤️4❤️、J❤️4❤️、T❤️4❤️、5❤️4❤️ 合計約 3.46 組，淨減少的反而比較少。',
        '再看被跟以後的出路。假設對手拿 K❤️T❤️，轉牌 J❤️ 就已經成花。河牌再來 2❤️，你拿 A❤️4♠️ 能用 A 反超，拿 A♠️4❤️ 卻還是輸。公對面仍可能有葫蘆和四條，但兩手 A4 的後門花值多少，光這條發牌就看得出差別。',
        '同樣面對 LJ 打 1.15bb，翻牌改成 K♠️7♠️2♠️。兩手 A4 都有同花聽牌，A♠️4❤️ 約 92% 加注，A❤️4♠️ 卻約 99% 跟注。拿 A♠️ 可以往最大同花發展，拿 4♠️ 就算補花也常常輸給更大的黑桃。',
      ],chart:chart('大盲交換花色，對手小注裡還剩多少雙紅心？',()=>queens.flatMap(id=>['As4h','Ah4s'].map(bb=>[
        opener(id)+(bb==='As4h'?' 對 4❤️':' 對 A❤️'),
        round(mass(bets(id,bb).filter(r=>r.combo[1]==='h'&&r.combo[3]==='h')))
      ])),'兩邊拿 A❤️ 都更常加注，卻擋掉不同數量的同花聽牌。光數少了幾組，還解釋不了哪手更適合加注，得把自己的後續勝算也放進來。',null,'組',0)},
      {title:'換成下注者拿 TT，大盲加得多就更危險嗎？',followCombo:'TsTc',paragraphs:[
        '現在固定開池方拿 T♠️T☘️ 打 1.15bb。兩張 T 都沒擋紅心，大盲拿 Q 當然領先，只有一對 6 加上公對就落後。從 LJ 開會碰到約 27% 加注，從 BTN 開卻碰到約 35%。大盲加得更勤，拿 Q 的比重也增加了嗎？',
        '大盲拿 Q 加注的有效組合約從 47 組增到 57 組，可是加注總量從 186 組增到 246 組，拿 Q 的比例反而下降。增加得快的是只帶一張紅心、沒有口袋對也沒中 Q 或 6 的牌。像 K❤️3☘️ 對 BTN 有 94% 加注，花色換成 K☘️3❤️ 卻有 99.5% 棄牌。',
        '面對這整群加注，TT 的攤牌勝率從 60% 上升到 64%。別急著拿這個數字決定要不要再加回去。假如再加會讓 K❤️3☘️ 這類落後的牌跑掉，卻留下大量三條，TT 繼續碰到的對手就完全不同了。要算下一步的 EV，還要分別看大盲加到多大、哪些牌肯繼續。',
      ],chart:chart('T♠️T☘️ 遇到過牌加注，這兩群牌各占多少？',()=>{
        const raises=queens.map(id=>replies(id,'TsTc','R'));
        return [
          ...raises.map((rows,i)=>[opener(queens[i])+' 遇到 Q',share(rows,r=>r.combo.includes('Q'))]),
          ...raises.map((rows,i)=>[opener(queens[i])+' 遇單紅心',share(rows,r=>noPair(r,'Q6')&&r.combo.includes('h')&&!(r.combo[1]==='h'&&r.combo[3]==='h'))])
        ];
      },'拿 Q 的牌含 Q6 與 QQ。單紅心這一欄排除口袋對和碰到 Q、6 的牌，像 A❤️4♠️ 就算在這裡。兩張紅心已經有同花聽牌，另外計算。',null,'%',0)},
    ],
    rule:'先用對方下注範圍估算跟注值多少，再看換一張花色會擋住和放回哪些牌。最後想一張自己能繼續打的轉牌，檢查加注被跟後還有什麼出路。',
    transfer:'還是大盲面對 LJ 打 1.15bb。換成 K♠️7♠️2♠️，A♠️4❤️ 和 A❤️4♠️ 各自想怎麼打？',
    resolution:'現在只差一張黑桃就能成花。A♠️4❤️ 有約 92% 加注，A❤️4♠️ 有約 99% 跟注。前一手能往最大同花發展，後一手補到花也可能輸給更大的黑桃。原本在 QQ6 幾乎全棄的那手，換個牌面就成了主要的半詐唬候選。',
  },
];
