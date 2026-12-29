import {reportExample} from './short-report-study.js';
import reports from '../../matchups.json' with {type:'json'};
import nodes from '../../data.js';
import {lookup} from '../../matchups.js';
import {chart} from '../../lesson-chart.js';
import {pct,handCombos,gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {classSize} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {suitDecision} from '../../suit-decisions.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';

const spot=(opener,defender,role,family)=>({depth:80,pot:'4bet',opener,defender,role,family});
const plusCo=spot('UTG+1','CO','ip','jack'),plusBtn=spot('UTG+1','BTN','oop','run');
const ljHj=spot('LJ','HJ','oop','jack'),ljCo=spot('LJ','CO','oop','broad');
const ljBtn=spot('LJ','BTN','oop','pairLow'),hjCo=spot('HJ','CO','ip','aceDry');
const hjBtn=spot('HJ','BTN','oop','small'),coBtn=spot('CO','BTN','oop','run');
const decision=(m,step=4)=>'d80-'+m.opener+'-'+m.defender+'-'+step;
const table=m=>lookup(reports,m.depth,m.pot,m.opener,m.defender);
const cell=(m,family=m.family,role=m.role)=>table(m)[role].groups[family];
const round=(n,places=2)=>+n.toFixed(places);
const large=g=>round(g.bet-g.small);
const flat=(m,hand)=>handCombos(decision(m),hand,'C');
const size=m=>nodes[decision(m)].line[0].split('-').at(-1);
const raise=(m,hand)=>handCombos(decision(m,3),hand,size(m));

// Keep all digits until after removing the illustrated flop's blocked suits.
function remaining(m,hand,available){
  const n=nodes[decision(m)],i=n.actions.findIndex(a=>a.code==='C');
  return round(comboWeight(hand,n.hands[hand],i)*available/classSize(hand),3);
}

const connected='f80-co-btn-7d6c5c',response=connected+'-B';
const kingQueens=['KhQs','KcQd','KdQc','KhQc'];
function facedPairs(hand,pair){
  const bettor=jointDeal(response).find(r=>r.pos==='CO');
  const rows=legalReplies(hand,bettor.rows).filter(r=>r.key===pair);
  return round(rows.reduce((s,r)=>s+r.reach,0),3);
}

function lesson(slug,matchup,focus,{tags,nodeIds,...body}){
  return {
    id:'fourbet-position-'+slug,matchup,focus,
    tags:['Chip EV','80bb','4bet',matchup.opener,matchup.defender,...tags],
    nodeIds:[decision(matchup),...nodeIds],...reportExample(matchup,body)
  };
}

export const fourbetPositionLessons=[
  lesson('aces',plusCo,'AA',{
    title:'CO 跟完 4bet，AA 怎麼比 KK 多這麼多？',
    tags:['慢打','過牌後下注','單 J 或 T'],nodeIds:[decision(plusCo,3)],
    intro:'80bb，UTG+1 開到 2.3bb，CO 加到 8bb，BTN 和兩個盲位都棄牌了，UTG+1 再加到 20.9bb。假設 CO 拿 AA 有時候只跟，想讓對方在翻牌繼續打，接下來 KK 和 QQ 要怎麼放？',
    question:'如果把 CO 的牌照大小排一遍，從哪一手開始改成平跟？',
    feedback:'會很難畫出一條線。AA 大部分跟，KK 幾乎全部推，到了 QQ 又變成大部分跟。這樣分下來，翻牌即使看到 CO 只是跟進來，也要把六組 AA 裡的五組多算回去。',
    sections:[
      {title:'先看有幾組真的跟進來',paragraphs:[
        '三種口袋對都各有六組。CO 拿 AA 和 KK 都會加到 8bb，輪到他決定要不要再補 12.9bb 時，兩手牌的起點一樣。AA 跟 88%，KK 卻只跟 0.6%。這個差距幾乎全出在最後一次決定。',
        'QQ 的情況又不一樣。拿到 QQ 時，CO 只有 47.6% 加到 8bb，等於先留下 2.856 組。這些牌再跟約 98%，最後還不到三組。直接把 98% 乘上六，會把早就在前一輪平跟的 QQ 也一起算進來。',
        '圖裡的組數把同一家前面的選擇都算進去，還沒發公共牌，也沒指定 UTG+1 的底牌。這樣最適合回答「哪一步少掉了哪些牌」。'
      ],chart:chart('CO 跟到 20.9bb 的口袋對',()=>['AA','KK','QQ'].map(h=>[h,flat(plusCo,h)]),
        'AA 的跟注率低於 QQ，實際帶進來卻快兩倍。遇到兩手牌的跟注率很接近，值得先查上一輪誰有機會拿到六組。','call',' 組')},
      {title:'把跟注改成全下，代價有多大？',paragraphs:[
        'CO 如果跟，底池會有 44.3bb，雙方還剩 59.1bb。這種底池就算翻牌只打一小筆，後面兩條街也放得完。拿 AA 不必急著現在全下。打小一點，還能讓原本會棄牌的對手跟注。',
        '那 KK 幾乎每次都推，平跟到底會損失多少？同一手牌用全下 EV 減掉跟注 EV，正值代表推比較好。KK 只差 0.013bb，AA 則在原表顯示的精度內打平。這麼小的差距還可能受收斂誤差影響。',
        '再多看一手 AKs。它也幾乎不留在跟注範圍，但兩條路差到約 0.09bb。複盤要估同一個簡化有多少代價，就得逐手看差值。即使兩手的行動頻率都貼近 100%，選錯的成本還是有差。'
      ],chart:chart('CO 面對 4bet，全下 EV 減跟注 EV',()=>['AA','KK','QQ','AKs'].map(h=>[h,gap(decision(plusCo),h,'RAI','C')]),
        '若把幾乎都推的 KK 和 AKs 一起拿去平跟，這份解裡單次代價較高的是 AKs。這只算對手維持原策略時的差值。',null,'bb')},
      {title:'AA 和 KK 希望對方留下什麼？',paragraphs:[
        '換到 UTG+1 那邊，他用全部六組 AA、約四組半 KK 和六組多 AK 加到 20.9bb。現在假設 CO 拿 A♠️A❤️，光是那六組 AA 就只剩一組。四組 AKs 也只剩兩組，KK 卻一組都沒少。',
        '換成 K♠️K❤️，AKs 同樣剩兩組，對方六組 AA 卻都還在。更值得注意的是 UTG+1 還會拿約六組 AQo 加到這裡。你拿 KK，連一組 AQo 都沒擋掉。讓這些牌看翻牌，一張 A 就有機會反超。',
        '假設 AQo 遇到推會棄牌，KK 能讓這些牌放棄追到 A 的機會。AA 反而希望它留下來中一對 A。這是兩手牌考慮慢打時不同的誘因。AQo 實際跟注全下多少，還得另外查全下後的決策。'
      ],chart:chart('UTG+1 加到 20.9bb，尚未扣 CO 底牌',()=>['AA','KK','AKs','AKo'].map(h=>[h,raise(plusCo,h)]),
        '把 A 換成 K，擋到的 AKs 數量一樣，留下的口袋對卻完全不同。判斷慢打的好處時，還得看對方能用什麼較差的牌繼續。','raise',' 組')},
      {title:'到了翻牌，CO 拿 QQ 能向哪些牌拿價值？',paragraphs:[
        '先固定 UTG+1 已經過牌。假設是 J🔷5❤️3☘️，CO 的 QQ 領先頂對，對方加到 20.9bb 的牌裡確實有 KJs，也有 TT。若只想從這兩類牌多拿一些價值，小注就值得考慮。',
        '把 J🔷 換成 K🔷，原本沒中的 AK 變成頂對，QQ 面對同一筆跟注，落後的對象多了不少。就算兩張 Q 會擋掉 KQ，也擋不到 AK。這時過牌還能確定多看一張，保留對手拿 AQ 在轉牌打出來的可能。',
        '報表把單 K 或 Q、單 J 或 T 分成兩組。兩組都排除了成對、同花面和已經可能成順的牌面。輪到 CO 時，後一組下注多出將近 17%，增加的幾乎都在 40% 底池以內。這是整個範圍的平均，QQ 的例子用來找可能跟注的牌。',
        '換到 UTG+1 拿 AKo，翻出一張 K。手上的 A 可以把 CO 的 AA 從六種配法減成三種，按翻前跟注比例仍然有約 2.64 組。想用頂對頂踢腳連打幾街，還要查這些 AA 面對第一注會跟多少、加注多少。'
      ],chart:chart('UTG+1 過牌後，CO 的下注頻率與其中的小注',()=>[
        ['單 K／Q',cell(plusCo,'king').bet],['單 J／T',cell(plusCo).bet],
        ['K／Q 小注',cell(plusCo,'king').small],['J／T 小注',cell(plusCo).small]],
        '單 J 或 T 上，CO 有約六成一打小。分母是輪到 CO 的整段範圍，沒有再按前家多常過牌調整，也看不出 QQ 單手的頻率。','raise')},
    ],
    transfer:'如果自己是 UTG+1，拿 AKo 在 K high 翻牌打小，被 CO 跟了，哪些牌還不能排除？',
    resolution:'CO 進翻牌前保留很多 AA。手裡拿一張 A 只把六種 AA 搭配減成三種。依翻前權重還能留下約 2.64 組，至於這些 AA 有多少在翻牌跟、有多少加注，得再看你選的確切尺寸。',
    rule:'有位置跟 4bet 的範圍可以留下 AA，卻把幾乎所有 KK 拿去推。估對手的強牌，先把每一對分開追到翻牌，再扣手裡的牌。'
  }),
  lesson('connectors',plusBtn,'76s',{
    title:'76s 都跟 4bet，為什麼 BTN 帶到翻牌的組數約是 CO 的五倍？',
    tags:['CO','同花連張','三連','三條'],
    nodeIds:[decision(plusCo),decision(plusBtn,2),decision(plusCo,2)],
    lead:{board:'7d6c5c',hero:'BTN'},
    intro:'80bb，UTG+1 開到 2.3bb，BTN 加到 8bb，UTG+1 4bet 到 20.9bb，BTN 跟注。翻牌 7🔷6☘️5☘️，UTG+1 的 AA 還是超對。BTN 拿 76s 翻到兩對的機會有多大？把 BTN 換成 CO，差別又在哪裡？',
    question:'把跟注方從 CO 換到 BTN。兩個位置拿 76s 面對 20.9bb 全部跟注，翻到這手兩對的機會也一樣嗎？',
    feedback:'多數 76s 早在 2.3bb 那一輪就走了別條路。這兩手牌到了 4bet 底池，只剩原來四組裡的一小部分，而且兩個位置差非常多。',
    sections:[
      {title:'面對開池，加到 8bb 的是哪幾手？',paragraphs:[
        'CO 後面還有 BTN 和兩個盲位，BTN 身後只剩兩盲。兩人雖然都對 UTG+1 有位置，決定要不要加注時，還沒行動的玩家不同。如果平跟，後面有人再加，自己也未必見得到翻牌。',
        '這兩份解裡，BTN 拿 76s 加到 8bb 的比例是 CO 的五倍左右。如果直覺是愈靠後面愈能拿這類同花連張加注，那往上換一級，拿 87s 也會看到同一個結果嗎？',
        '87s 的順序剛好相反。差距小了很多，至少足以提醒一件事。多出一點空間時，solver 可以把某一手從平跟分去加注，再把另一手留下來，沒必要讓整排同花連張一起變動。'
      ],chart:chart('面對 UTG+1 開池，手上這一類牌加到 8bb',()=>['76s','87s'].flatMap(h=>[plusCo,plusBtn].map(m=>[
        m.defender+' '+h,pct(decision(m,2),a=>a.code==='R8',h)
      ])),'把 76s 的位置差套到 87s，連方向都會估錯。若要知道翻牌可能撞到哪些兩對，得把那兩個點數挑出來看。','raise')},
      {title:'再過一關，98s 反而從另一邊消失',paragraphs:[
        'UTG+1 再加到 20.9bb，CO 和 BTN 在各自那桌都得再補 12.9bb 才能看翻牌。76s 在 CO 這邊只剩 0.208 組，BTN 還有 1.048 組。這些數字是把原本四種花色各自走到這裡的機率加起來。兩桌的 76s 都跟，所以 3bet 時相差的倍數也保留到翻牌。',
        '同樣算一次 98s，故事又不一樣。CO 已經有 0.448 組做到 8bb，比 BTN 的 0.312 組還多。結果 CO 全部棄牌，BTN 卻跟了約八成二。多數牌在哪一輪離開，會直接改變我們對順子的估計。',
        'BTN 拿 98s 跟注比棄牌只多約 0.006bb，CO 跟注則少約 0.10bb。前一個差距很靠近混合邊界，換解或提高收斂精度都有可能改變比例。複盤真正該留意的是自己有沒有把兩邊的 98s 都排除。'
      ],chart:chart('跟完 20.9bb，還沒扣公共牌的組數',()=>['76s','98s'].flatMap(h=>[plusCo,plusBtn].map(m=>[
        m.defender+' '+h,flat(m,h)
      ])),'76s 的差距來自 3bet，98s 卻是最後一輪才換邊。只看翻前最後一張表，會錯過兩種完全不同的篩選過程。','call',' 組')},
      {title:'攤開 7🔷6☘️5☘️，逐個花色扣',paragraphs:[
        '假設 UTG+1 拿 A♠️A❤️。兩張 A 都沒占到 7、6、5 或 8、9。76s 原本有四種花色，方塊的 7、梅花的 6 已在桌上，還能有黑桃和紅心。翻前四個花色對稱，兩邊的權重各乘二分之一。',
        '87s 只被擋掉方塊。剩下三種都是頂對加雙頭順，8☘️7☘️ 還多了同花聽牌。CO 翻前有 0.616 組 87s 加到 8bb，約五成五繼續跟，最後再乘四分之三，只剩約四分之一組。',
        '至於已經成順的 98s，桌上沒出 9 或 8，BTN 帶進來的約 0.26 組都還有機會在。這一步只計算某一手牌留下的份量。要換成對手有兩對或順子的機率，還得把他的其他手牌逐一排卡後算分母。',
        '把 7🔷6☘️5☘️ 換成 7☘️6☘️5🔷。兩張牌面都是三連張、兩張梅花，這次 7 和 6 擋掉的卻是同一種花色，還有三種 76s 能中兩對。BTN 因此有 0.786 組，CO 有 0.156 組。比例仍是五倍左右，兩邊的兩對都多了五成。'
      ],chart:chart('7🔷6☘️5☘️，排除公共牌後的組數',()=>[
        ['CO 兩對',remaining(plusCo,'76s',2)],['BTN 兩對',remaining(plusBtn,'76s',2)],
        ['CO 87s',remaining(plusCo,'87s',3)],['BTN 87s',remaining(plusBtn,'87s',3)]
      ],'圖中的兩對只數 76s。87s 在 CO 更常加到 8bb，卻在 4bet 後被 BTN 反超。兩對和強聽牌都得追到最後一次跟注。','call',' 組')},
      {title:'單一張 765 能解釋整組三連嗎？',paragraphs:[
        '回到 UTG+1 先行動的翻牌報表。三連這組排除同花面，按花色還原後有 720 種翻牌。面對 BTN 確實比較常過牌。拿 AA 想打大時，BTN 比 CO 多出來的兩對、成順和有機會反加的強聽牌，都值得算進去。',
        '不過，報表挑出最靠近 BTN 這組平均下注頻率的例子是 J🔷T❤️9❤️。這裡的 76s 連一對都沒有，87s 卻已成順。光靠上一張圖無法解釋整組差距，更不能把家族平均當成 AA 在 765 上該打幾次。',
        '再對照三張同點數的翻牌，結果反過來。像 8❤️8🔷8☘️，AA 是葫蘆，連 7❤️6❤️ 都得靠後面兩張湊出同花順才有機會反超。三條面只有 52 種，出現次數遠少於三連，但很適合拿來測試剛才那條位置規律。'
      ],chart:chart('UTG+1 先行動，對不同跟注方的下注頻率',()=>['run','trips'].flatMap((f,i)=>[plusCo,plusBtn].map(m=>[
        (i?'三條':'三連')+' 對 '+m.defender,cell(m,f,'oop').bet
      ])),'換到 BTN，UTG+1 在三連上少打約 7%，三條面卻多打將近 7%。對手仍是同一段翻前範圍，能把底池造大的牌換了。','raise')},
    ],
    transfer:'如果 7🔷6☘️5☘️ 換成 7☘️6☘️5🔷，76s 還剩一半嗎？',
    resolution:'現在 7 和 6 擋到的是同一種花色，三種 76s 都還在。BTN 留下約 0.786 組，CO 剩約 0.156 組。兩張翻牌都歸在三連，連聽花面這項條件也一樣，兩對的份量卻增加五成。',
    rule:'同花連張先追兩次翻前決定，再看公共牌擋到幾種花色。兩個點數都出現，也可能只擋掉一種搭配。'
  }),
  lesson('jacks',ljHj,'KJs',{
    title:'LJ 對 HJ，翻出一張 J 或 T 比翻出 A 更常打？',
    tags:['BTN','單 J 或 T','單 A 聽花面','KJs'],
    nodeIds:[decision(ljHj,3),decision(ljBtn),decision(ljBtn,3)],
    intro:'80bb，LJ 開 2.3bb，HJ 加到 8bb，其他人都棄牌了。LJ 再加到 20bb，HJ 跟注，底池 42.5bb。兩家都可能拿 AA 和 AK，翻出一張 A，直覺上應該很好延續攻勢。',
    question:'假設旁邊兩張都是小牌，翻牌也都有兩張同花。把最大的牌從 A 換成 T，LJ 有哪些牌反而能放心下注？',
    feedback:'先拿 KK 想一次。A high 時，HJ 手裡不少用來跟 4bet 的 AQ 已經超過 KK。T high 時，同一批 AQ 大部分還在等一對，這才是 KK 想問它願意花多少錢看下一張的時候。',
    sections:[
      {title:'差了 30% 以上，勝率卻差不到一點',paragraphs:[
        '先把牌面分開看。單 J 或 T 這組，LJ 的平均攤牌勝率是 54.17%。單 A 聽花面反而有 54.61%。兩邊都略占優勢，真正下注的次數卻差很多。',
        '報表裡，T❤️8🔷5❤️ 和 A❤️9❤️4🔷 剛好都很接近各自那一組的平均。前一張 LJ 幾乎每次都下，後一張有四成多過牌。兩張翻牌的第二、三張也都不同，不能把全部差距算在最大的那張牌上。',
        '尤其單 J 或 T 這組還包含彩虹面。想從這兩張牌找出能用的判斷，可以先固定自己一手 KK，再去翻前查對方有哪幾類 Ax、哪些口袋對、多少組 suited broadway。'
      ],chart:chart('LJ 先行動，家族平均與報表裡的實例',()=>[
        ['單 J／T',cell(ljHj).bet],['單 A 聽花面',cell(ljHj,'aceWet').bet],
        ...['jack','aceWet'].map(f=>[boardText(cell(ljHj,f).board),cell(ljHj,f).exampleBet])
      ],'即使同時看下注頻率和平均勝率，仍看不出哪批牌能向對手拿價值。KK 在 T high 與 A 高的位置完全不同，一個平均數會把這件事藏起來。','raise')},
      {title:'先把 LJ 自己的頂對找出來',paragraphs:[
        '翻回 LJ 面對 8bb 的決定。KJs 四組都開池，其中 66% 加到 20bb，留下 2.64 組。ATs 有 53% 走這條路。加上約 2.46 組 KTs，翻出一張 J 或 T 時，除了超對，LJ 還有一些能向較差頂對拿價值的牌。',
        '現在把 HJ 換成 BTN。LJ 仍開 2.3bb，仍面對 8bb，但回加尺寸變成 21bb。這次 KJs 全部平跟，ATs 也只剩 9% 加注。要是把上一桌的範圍直接搬過來，會憑空多出不少能中頂對的組合。',
        '另一個容易忽略的細節是，LJ 的 KTs 在這裡仍然有 60% 回加。只差一級的 KJs 和 KTs，翻前就分開走了。用「suited broadway 都能拿來 4bet」來記，很難還原這兩桌。'
      ],chart:chart('LJ 的非全下 4bet，尚未扣公共牌',()=>['KJs','ATs'].flatMap(h=>[ljHj,ljBtn].map(m=>[
        h+' 對 '+m.defender,raise(m,h)
      ])),'同樣的開池和 3bet 價格，換對手後 LJ 自己先換了一批牌。兩桌 4bet 還差 1bb，後面看到的差距也包含這個條件。','raise',' 組')},
      {title:'拿 K♠️J♠️，誰願意跟你看轉牌？',paragraphs:[
        '用 J🔷5❤️3❤️ 試一次。HJ 有 1.48 組 QJs 跟完 4bet。J🔷 擋掉方塊，手上的 J♠️ 又擋掉黑桃，剩下 Q❤️J❤️ 和 Q☘️J☘️，合計約 0.74 組。兩手都是踢腳落後的頂對，其中一手還能追同花。',
        '若 LJ 拿 K❤️J❤️，能自己追同花，對手最容易再跟注的 Q❤️J❤️ 卻也跟著消失。這手牌多出往後打的本錢，同時少了一個理想的跟注對象。兩件事可以一起發生。',
        '換到 A high，HJ 光是 AQo 就有 7.704 組跟進來。假設自己是 KK，桌上只有一張 A，沒有 Q，約有 5.78 組 AQo 已經領先。拿同一手 KK 延續下注，原本想趕走的兩張高牌，有些已經變成想跟你打下去的頂對。'
      ],chart:chart('兩位 3bet 者跟完 4bet 的牌量',()=>['QJs','AQo'].flatMap(h=>[ljHj,ljBtn].map(m=>[
        m.defender+' '+h,flat(m,h)
      ])),'對 BTN 時，QJs 只帶進約 0.06 組。拿 KJ 想找更差的 J 來跟，得先確認自己的 KJ 和對手的 QJ 會不會一起出現在這個底池。','call',' 組')},
      {title:'翻前簡化，哪一手跟注較容易虧損？',paragraphs:[
        '假設只想把這兩手記成「遇到 8bb 就用固定比例 4bet」。可以把非全下 4bet 的 EV 減掉平跟 EV，檢查每次把一手牌從跟注改成加注會差多少。',
        'KJs 面對 HJ 的兩個選擇只差 0.002bb。到了 BTN 那一桌，平跟已經多出約 0.14bb。KTs 在兩桌的差距都不到 0.003bb，落在原表精度和收斂誤差都可能影響排序的範圍。',
        '這就提供了一個實際的複盤順序。如果常在這裡把 KJs 和 KTs 一起加回去，先查對 BTN 的 KJs。接著再看自己打到 J high 翻牌時，有沒有把原本留在平跟底池的 KJ 算了進來。',
        '把跟注 4bet 的位置往後移到 BTN，兩類翻牌的順序就反過來了。LJ 在單 J 或 T 約 67% 下注，單 A 聽花面卻接近 80%。KJs 和 AQo 能解釋部分頂對的去向，還有其他不同花牌、口袋對和 4bet 價格一起改變。'
      ],chart:chart('LJ 非全下 4bet EV 減平跟 EV',()=>['KJs','KTs'].flatMap(h=>[ljHj,ljBtn].map(m=>[
        h+' 對 '+m.defender,gap(decision(m,3),h,size(m),'C')
      ])),'四個比較裡，對 BTN 的 KJs 最值得單獨記。這是翻前兩條路的價差，無法拿來估算翻牌少打一槍會損失多少。',null,'bb')},
    ],
    transfer:'對 BTN 時，單 J 或 T 和單 A 聽花面的下注順序還一樣嗎？',
    resolution:'反過來了。LJ 對 BTN 在單 J 或 T 下約 67%，單 A 聽花面則接近 80%。剛才拆出的 KJs 和 AQo 能說明哪些對抗換了位置。還有其他口袋對、不同花牌和 4bet 價格都隨之改變，無法只用這兩手解釋整個反轉。',
    rule:'看到高牌先想原本的超對還領先誰，再找出雙方實際帶進來的頂對。比較兩個位置時，連自己願意 4bet 的牌也要跟著換。'
  }),
  lesson('price',ljCo,'QQ',{
    title:'多高張面都打九成四，差別藏在哪個尺寸？',
    tags:['BTN','UTG+1','HJ','多高張','尺寸','SPR'],
    nodeIds:[decision(ljBtn),decision(plusCo),decision(plusBtn),decision(hjCo),decision(hjBtn)],
    lead:{board:'QhJh2d',hero:'CO'},
    intro:'80bb，LJ 開池 2.3bb，CO 加到 8bb，LJ 回到 21bb，CO 跟注。翻出 Q❤️J❤️2🔷，底池 44.5bb，兩家各剩 59bb。現在只把 CO 換成 BTN，翻前每次加注的尺寸都不變。',
    question:'兩桌的平均勝率和下注頻率幾乎一樣，能不能連下注尺寸都用同一套？',
    feedback:'如果複盤只檢查自己有沒有延續下注，幾乎看不出問題。把下注拆成 40% 底池以內和超過 40% 底池，對 BTN 時，每一百次決策裡就多出約十二次較大的下注。',
    sections:[
      {title:'先找一組條件很接近的對照',paragraphs:[
        '報表裡的多高張，是指有兩張以上的牌在 T 到 A 之間，已排除成對、同花面和可能成順的翻牌。像 Q❤️J❤️2🔷 在裡面，Q❤️J❤️9🔷 就不算，因為 KT 已經成順。按花色展開後，這組一共有 4,200 種翻牌。',
        '每張翻牌都取 LJ 先行動的完整範圍。先按牌面本身能發出的組合數加權，得到兩桌的平均勝率，差距只有 0.05%。再看下注頻率，也只差 0.22%。',
        '假如先把兩桌都簡化成常常下注，方向抓得很接近。剩下的問題是，用一個小注去執行，會把哪些原來想打大的牌一起帶走？'
      ],chart:chart('多高張面，LJ 的下注頻率與攤牌勝率',()=>[
        ['對 CO 下注',cell(ljCo).bet],['對 BTN 下注',cell(ljBtn,'broad').bet],
        ['對 CO 勝率',cell(ljCo).eq],['對 BTN 勝率',cell(ljBtn,'broad').eq]
      ],'這兩項指標都幾乎打平。即使底池、後手也相同，仍要知道強牌能讓哪些較弱牌跟注，才能決定下注多少。',['raise','raise',null,null])},
      {title:'差距來自原本會打小的那一段',paragraphs:[
        '40% 底池是 17.8bb。LJ 對 CO 時，每一百次輪到他，大約有七十五次下注落在這條線以內，十九次超過。剩下六次左右過牌。對 BTN 時，過牌的部分幾乎沒變，小注只剩六十四次。',
        '回到 Q❤️J❤️2🔷，假設 LJ 拿 A♠️Q☘️。對手若有 K❤️T❤️，已經有雙頭順加同花聽牌，小注很難讓這類牌難受。換成沒有紅心的 TT，面對 25% 底池，還有機會抓到拿 AK 打出來的半詐唬。遇到半池，還要考慮轉牌能不能再跟一街。',
        '這正是頂對選價的兩難。打大能讓強聽牌多跟注，但若 TT 從願意跟變成棄牌，少收的一筆也是真實成本。圖裡能核對到的是整個範圍的尺寸變化，AQ 和 TT 的互動是拿來推演的例子。'
      ],chart:chart('兩種尺寸各占 LJ 全範圍多少',()=>[
        ['對 CO 小注',cell(ljCo).small],['對 BTN 小注',cell(ljBtn,'broad').small],
        ['對 CO 較大',large(cell(ljCo))],['對 BTN 較大',large(cell(ljBtn,'broad'))]
      ],'較大的下注從 18.8% 增加到 30.48%，分母都包含過牌。這裡沒有逐手配對，無法直接指出是哪十二手從小注搬到大注。','raise')},
      {title:'BTN 真的比較少強牌嗎？',paragraphs:[
        '最簡單的猜測是 BTN 平跟時留下的強牌比較少，所以 LJ 願意打大。先查兩手就會發現這個理由不夠。CO 和 BTN 都拿五組多 AA 跟進來，QQ 反而是 BTN 留得更多。',
        '兩人拿 QQ 加到 8bb 的量都在 3.8 組附近。面對 21bb，CO 平跟約一半，BTN 平跟約七成三，其餘都推。碰到 Q high 翻牌，要是雙方都沒擋到其他 Q，這些 QQ 的組數各剩一半。',
        '再把手中的 A♠️Q☘️ 放回來。桌上 Q❤️，手上 Q☘️，對手只剩 Q♠️Q🔷 一種搭配。照翻前權重，CO 約有 0.31 組，BTN 約 0.46 組。AA 則只被擋一張，各自留下約 2.8 組。自己同時擋到暗三條和超對，卻一張 K、T 都沒擋到。'
      ],chart:chart('跟到 21bb，尚未扣掉公共牌與 LJ 的底牌',()=>['QQ','AA'].flatMap(h=>[ljCo,ljBtn].map(m=>[
        m.defender+' '+h,flat(m,h)
      ])),'BTN 的 QQ 比 CO 多，但拿到 AQ 再看，雙方能有的暗三條差距已經縮小。比較對手的強牌時，還要扣掉自己兩張牌擋住的組合。','call',' 組')},
      {title:'翻牌從四分之一池改打半池，轉牌全下要打多大？',paragraphs:[
        '用理想化的 25% 底池和半池各算一次，假設對手都跟，先不管下注單位的取整。小的那條線，底池增加到 66.75bb，後手約 47.88bb。大的那條線，底池已經 89bb，後手只有 36.75bb。',
        '這時如果轉牌打完，前一桌要推將近七成二，後一桌只需四成一。拿 AQ 在安全轉牌想繼續向 KQ 拿價值，只推四成一看起來比較容易讓 KQ 跟注。但還要先確認，對手拿 KQ 會不會跟翻牌那一注半池。',
        '查翻前會發現兩家 KQo 面對 21bb 都直接棄牌，只能從 KQs 找這個跟注對象。就算想好兩街如何向較弱牌拿價值，遇到根本沒跟進底池的牌也沒有用。'
      ],chart:chart('試算翻牌被跟後，轉牌全下占底池多少',()=>[.25,.5].map(f=>{
        const pot=table(ljCo).potBb,bet=f*pot;
        return [f===.25?'先打四分之一':'先打半池',round(100*(80-Number(size(ljCo).slice(1))-bet)/(pot+2*bet))];
      }),'兩條路都能在轉牌打完。打大先把壓力放在翻牌，打小則讓對方留到轉牌再決定，要比較哪一街還有更差的牌願意跟注。','jam')},
      {title:'換兩個開池位置再驗一次',paragraphs:[
        '固定開池方，讓跟注方從 CO 換到 BTN。UTG+1 兩桌都加到 20.9bb，LJ 都是 21bb。HJ 比較特別，對 CO 加到 21.8bb，對 BTN 只加到 20.7bb。最後一組的底池和後手也變了。',
        '三次對照裡，多高張面總下注頻率最大的差距只有 0.51%。超過 40% 底池的部分卻每次都增加，連 HJ 用較小的翻前尺寸打到 BTN 那桌也一樣。',
        '如果對手換到 BTN，就先把「多打幾次」和「原本要打的牌，哪些值得加大」拆開。這三組資料更值得花時間研究後者。',
        '把 Q❤️J❤️2🔷 換成 J🔷T❤️9❤️，翻牌已經能成順。看整組三連張，LJ 對 CO 約 31% 打超過四成池，對 BTN 卻只剩約 28%。多高張面上對 BTN 常把尺寸放大的規律，到了三連張就不適用。'
      ],chart:chart('換成 BTN 跟，超過 40% 底池的頻率變化',()=>[[plusCo,plusBtn],[ljCo,ljBtn],[hjCo,hjBtn]].map(([a,b])=>[
        a.opener,round(large(cell(b,'broad','oop'))-large(cell(a,'broad','oop')))
      ]),'圖裡三個位置都是同方向，前兩組還能固定翻前價格。這條規律先留在 80bb 非盲位 4bet 的多高張面，換成三連就要重新驗。','raise',' 個百分點')},
    ],
    transfer:'如果把 Q❤️J❤️2🔷 換成 J🔷T❤️9❤️，對 BTN 也要保留更多較大的下注嗎？',
    resolution:'LJ 在三連這一整組，對 CO 有 31.02% 打超過 40% 底池，對 BTN 反而剩 28.24%。能直接成順之後，連張的角色不同，剛才多高張面的規律到這裡就不能照搬了。',
    rule:'同價比較時，把下注頻率拆開看。多高張面遇到 BTN 跟進來，先檢查有沒有把太多牌一律打小，再用可能再跟注一次的牌回推尺寸。'
  }),
  lesson('low-pair',ljBtn,'77',{
    title:'973 變成 773，跟注方多了三條，為什麼 LJ 更敢打？',
    tags:['低疊牌面','低張散面','牌張移除'],
    nodeIds:[decision(ljBtn,3),decision(plusCo),decision(plusBtn),decision(ljHj),decision(ljCo),decision(hjCo),decision(hjBtn),decision(coBtn)],
    lead:{board:'9c7h3d',hero:'LJ'},holding:'AsAh',
    intro:'80bb，LJ 開到 2.3bb，BTN 加到 8bb，兩盲棄牌。LJ 回到 21bb，BTN 跟注。想像自己拿 A♠️A❤️，翻出 9☘️7❤️3🔷。如果把 9☘️ 換成 7☘️，BTN 原本拿一對 7 的手牌都變成三條了。',
    question:'這樣改一張牌，AA 想下注的理由多了，還是少了？',
    feedback:'先把多出來的三條留著，同時把不見的暗三條和頂對找回來。這兩邊的變化都會影響 AA 能向哪些較弱牌拿價值，也會影響 AK 沒中對時值不值得打小注。',
    sections:[
      {title:'疊牌面之後，LJ 整體更常打',paragraphs:[
        '先看 LJ 的整段範圍。低張散面只收九以下、沒成對、沒同花面、也還不能成順的翻牌。低疊牌面則是成對的點數在九以下，旁邊可以配一張高牌，像 A🔷7❤️7☘️ 也算在裡面。',
        '從低張散面換到低疊牌面，LJ 的平均下注頻率從六成四左右升到八成三。再換成 T 以上成對，會超過九成。這三組共用同一條翻前行動線，後手和底池都沒變。',
        '比較時還有一個限制。低疊牌面整組多了可以搭高牌的翻牌。要單獨想清楚疊到 7 有什麼影響，接下來先用 973 和 773 做一次手算，兩張都是彩虹，其他兩張牌也固定。'
      ],chart:chart('LJ 對 BTN，三組翻牌的平均下注頻率',()=>[
        ['低張散面',cell(ljBtn,'small').bet],['低疊牌面',cell(ljBtn).bet],['高疊牌面',cell(ljBtn,'pairHigh').bet]
      ],'低疊牌面比低張散面多打 19.27%。這個差距描述兩大類翻牌，無法直接套在指定的兩張彩虹面，更不能當成 AA 的個別策略。','raise')},
      {title:'翻前留下的每一組 7，碰上的機率都一樣嗎？',paragraphs:[
        '先回頭看 BTN 跟到 21bb 的牌。99 和 77 在面對 4bet 時都會跟。可是前面拿 99 比較常加到 8bb，所以進到翻牌，99 的份量是 77 的兩倍多。',
        '76s 又是另一種情況。它原本只有四個花色，拿來 3bet 的比例卻有 28%，遇到 4bet 繼續跟，留下 1.12 組。即使兩張 7 出現在桌上，這一手也還有機會。',
        '再看 A9s，原本跟進來的量甚至多過 99。當翻牌最大的 9 消失，這些牌都會從頂對頂踢腳變成拿 A high 搭桌面那對 7。拿 AA 希望對手用什麼跟，已經很不一樣。'
      ],chart:chart('BTN 平跟 4bet，先不指定底牌與公共牌',()=>['99','77','76s','A9s'].map(h=>[h,flat(ljBtn,h)]),
        '同樣能在 973 擊中一對，A9s 比 76s 多了約 0.70 組。9 換成 7，除了 76s 升級，還要考慮原本最容易跟注的 A9s 去了哪裡。','call',' 組')},
      {title:'桌上的第二張 7 也把一些強牌擋掉了',paragraphs:[
        '9☘️7❤️3🔷 上，99 和 77 都能用剩餘三張同點數牌湊出三組暗三條。還原 BTN 翻前的權重，這兩手合計約 1.18 組。手上拿 A♠️A❤️，這兩個口袋對都沒被擋到。',
        '換成 7☘️7❤️3🔷，99 六種搭配都還能有，卻全部落後 AA。77 只剩 7♠️7🔷 一種搭配，成了四條，按權重算約 0.11 組。至於 76s，原本只擋到紅心，現在連梅花也不能有，剩下的兩種各自成了三條。',
        '要是只列出升級的牌，會覺得對手突然多了很多三條。把消失的暗三條也算回去，就能看到 AA 一方面多了能領先的 99，另一方面又少了原本落後自己的 A9 頂對。這裡只拆幾手，其他 7x 和可能的葫蘆仍得分開查。'
      ],chart:chart('固定 A♠️A❤️，BTN 部分強牌還剩幾組',()=>[
        ['973 的 99',remaining(ljBtn,'99',3)],['973 的 77',remaining(ljBtn,'77',3)],
        ['773 的 77',remaining(ljBtn,'77',1)],['773 的 76s',remaining(ljBtn,'76s',2)]
      ],'一手 76s 的兩種花色合計約 0.56 組，已經多過四條。讀到四條仍在，不代表它比其他強牌更常出現。','call',' 組')},
      {title:'換成沒中的 AK，小注想逼哪一手選邊？',paragraphs:[
        '改拿 A♠️K❤️。遇上 99，兩張翻牌的處境差很多。在 973 上對方是暗三條，轉牌補一張 A 或 K 都還落後。到了 773，補一張 A 或 K 就能反超原本領先自己的 99。',
        '如果 BTN 用 99 跟小注，LJ 的 AA 能向較弱的口袋對拿價值，AK 也還有機會在後面兩條街反超。換成 BTN 手裡的 AQ，現在即使領先 LJ 一些拿來下注的同花牌，也得考慮自己還落後多少 AK 和口袋對。這類拿兩張高牌的選擇，往往才是小注想製造的難題。',
        '把報表的尺寸拆開看，LJ 在低疊牌面多出的下注全部來自 40% 底池以內。超過 40% 底池的頻率反而降了一點。實戰複盤可以先檢查，自己拿 AK 沒中對時會不會太常放棄，再看拿 AA 時有沒有用同樣的小注拿價值。',
        '再把位置換掉。80bb 從 UTG+1 對 CO 到 CO 對 BTN，這八桌的 4bet 開池者都在低疊牌面比低張散面更常下注。差距最小是 LJ 對 HJ，約 5%，最大是 HJ 對 CO，約 21%。位置和 4bet 價格都會改變，值得記住的是調整方向。'
      ],chart:chart('LJ 的全範圍行動，按 40% 底池分開',()=>[
        ['散面小注',cell(ljBtn,'small').small],['疊牌面小注',cell(ljBtn).small],
        ['散面較大',large(cell(ljBtn,'small'))],['疊牌面較大',large(cell(ljBtn))]
      ],'小注多出 20.81%，較大的下注少了 1.54%。整體多打和更常打大，在這組牌面走了相反方向。','raise')},
    ],
    transfer:'把開池方和跟注方一起換掉，低疊牌面還是比低張散面常打嗎？',
    resolution:'這組 80bb 的八桌，從 UTG+1 對 CO 一路到 CO 對 BTN，八桌都如此。差距從 LJ 對 HJ 的 5.16% 到 HJ 對 CO 的 20.72%。位置和部分 4bet 價格也變了，方向比幅度更適合拿來複習。',
    rule:'看到低疊牌面，先查少掉哪些暗三條，還有多少口袋對變成能向它拿價值的第二好牌。再想沒中的兩張高牌能不能共用一個小尺寸。'
  }),
  lesson('ace-kick',hjCo,'AKs',{
    title:'BTN 留下更多 AK，遇到 HJ 過牌反而少打？',
    tags:['BTN','單 A 彩虹','頂對','AKs'],
    nodeIds:[decision(hjBtn),decision(hjCo,3),decision(hjBtn,3),decision(plusCo),decision(plusBtn),decision(ljHj),decision(ljCo),decision(ljBtn),decision(coBtn)],
    holding:'AsKs',
    intro:'80bb，HJ 開到 2.3bb，CO 或 BTN 加到 8bb，其他人都棄牌。假設自己拿的是 A♠️K♠️，HJ 再加注。面對 CO，HJ 開的價是 21.8bb。換成 BTN，價格降到 20.7bb。',
    question:'如果 BTN 翻前更常用 AKs 平跟，翻牌出一張 A，等到 HJ 過牌時，整個 BTN 範圍也會更積極嗎？',
    feedback:'先分清楚兩個問題。跟到翻牌的 AK 有多少，可以從翻前兩次決定算出來。等到 HJ 過牌，這些 AK 面對什麼範圍、身邊還有哪些牌一起行動，才決定整體會有多常下注。',
    sections:[
      {title:'兩桌只差 1.1bb，先算跟注的價格',paragraphs:[
        'CO 已經放進 8bb，所以現在要再跟注 13.8bb。算上兩個盲位和全桌共 1bb 的前注，跟完底池是 46.1bb。假設從這裡直接攤牌，要拿回 13.8 除以 46.1，約 30% 底池，這筆跟注才打平。',
        'BTN 則要再跟注 12.7bb，跟完底池 43.9bb。用相同方式算，打平所需的勝率只低約 1%。接下來還有三條街，位置能幫自己多看牌，遇上強牌也可能繼續跟注。',
        '特別是拿 AKs 時，真正要比較的常常是平跟和全下。兩個選擇都可能比棄牌好，單純把攤牌勝率拿來跟這條線比，還選不出來。'
      ],chart:chart('假設跟完直接攤牌，跟注需要的勝率',()=>[hjCo,hjBtn].map(m=>[
        m.defender+' 面對 '+size(m).slice(1),round(100*(Number(size(m).slice(1))-8)/table(m).potBb)
      ]),'21.8bb 和 20.7bb 是加到的總額。兩桌都已投入 8bb，估算跟注成本時只計算還沒投入的部分。對手範圍也會隨位置改變，價格只解釋其中一項條件。')},
      {title:'把 AKs 和 AKo 拆開，差距集中在哪一邊？',paragraphs:[
        '兩桌各有完整四組 AKs 先加到 8bb。CO 只有 6% 接著平跟，BTN 卻有 57%。從四組出發，差距一下就到了兩組多。但換成 AKo，兩桌平跟的量幾乎一模一樣。',
        '看 AKs 的 EV，CO 全下比跟注多約 0.009bb。到了 BTN，反而是跟注多約 0.003bb。兩桌都非常接近，這類混合比例可能對收斂誤差很敏感。用這份解還原範圍需要保留差距，檢討單次選擇時卻得把 EV 的量級一起帶著。',
        '另一手值得一起查的是 QQ。CO 只有約半組 QQ 平跟，BTN 卻有 2.64 組。BTN 多帶了頂對頂踢腳進來，也多帶了不少在 A 高牌面已經低於頂對的口袋對。'
      ],chart:chart('平跟 4bet、還能看到翻牌的 AK',()=>['AKs','AKo'].flatMap(h=>[hjCo,hjBtn].map(m=>[
        m.defender+' '+h,flat(m,h)
      ])),'BTN 多出的幾乎全是 AKs。要是把兩種 AK 一起記成「大多直接推」，會漏掉這兩個位置最清楚的分界。','call',' 組')},
      {title:'輪到 HJ，他會用哪些更差的 A 跟注？',paragraphs:[
        '固定翻牌 A❤️6🔷5☘️，手上拿 A♠️K♠️。這時拿 AQ 跟你打頂對的牌最值得先算。兩桌 HJ 的 AQs 面對 8bb 都直接跟，進到 4bet 底池的 AQ 來自不同花。',
        '原本十二種 AQo 搭配，A❤️ 和 A♠️ 各擋三種，只剩六種。翻前 HJ 對 CO 用 5.58 組 AQo 回加，扣牌後剩約 2.79 組。對 BTN 從 7.68 組變成 3.84 組。這些頂對都輸給自己的 K 踢腳。',
        '再看目前跟自己打平的 AK。兩張 A 和一張 K 已經看得見，對手還有兩張 A 可以各搭三張 K。六種搭配先抽掉兩種同花，剩四種 AKo。HJ 對 CO 的 10.5 組因此只剩 3.5 組，對 BTN 只剩約 2.74 組。',
        '這一步還沒篩掉 HJ 直接下注的部分。若 HJ 拿這些較弱的頂對先下注，留給自己主動下注拿價值的機會就會減少。要估過牌之後還有幾組願意跟，還需要 HJ 在這張牌面的逐手過牌率和面對實際尺寸的回應。',
        '同樣是 HJ 先行，單 A 彩虹換成聽花面，對 CO 少打約 12%，對 BTN 少打約 13%。這組八桌比較裡，4bet 的人都在單 A 聽花面少打，差距介於 5% 到 14%。從跟注方看，會有更多機會等到過牌。'
      ],chart:chart('HJ 翻前 4bet 的offsuit broadway，還沒扣掉底牌',()=>['AKo','AQo'].flatMap(h=>[hjCo,hjBtn].map(m=>[
        h+' 對 '+m.defender,raise(m,h)
      ])),'對方把一部分 AKo 換成 AQo，對拿 AK 的你可能是好事。若改拿 AJ，這兩手仍然都比你強，同一個範圍變化就不那麼有利。','raise',' 組')},
      {title:'等到前家過牌，還能沿用剛才的結論嗎？',paragraphs:[
        '把自己的 A♠️K♠️ 也放回範圍。單 A 彩虹這一組，CO 看到 HJ 過牌，整體約有一半會下注。換到 BTN，下注頻率卻不到四成。這是有位置的一方輪到自己時，用所有能走到這裡的手牌作決定。',
        '另外看同一個節點的勝率，BTN 也比 CO 低。拿 AK 能多找幾組 AQ 拿價值，跟整個 BTN 範圍都能靠下注獲利，是兩種不同的判斷。只有前者可以從剛才挑出來的幾手牌開始估。',
        '實際檢討時，假設手上換成 QQ，最想知道的是小注能不能留下 JJ、TT，以及被一手更差的牌加注後會不會被迫放棄。如果找不到足夠多的弱牌跟注，利用位置直接再看一張的價值也要列進來。'
      ],chart:chart('單 A 彩虹，HJ 過牌後才輪到這兩家',()=>[
        ['CO 勝率',cell(hjCo).eq],['BTN 勝率',cell(hjBtn,'aceDry','ip').eq],
        ['CO 下注',cell(hjCo).bet],['BTN 下注',cell(hjBtn,'aceDry','ip').bet]
      ],'兩組都按 528 種單 A 彩虹翻牌加權，沒再乘上 HJ 各牌面的過牌率。這張圖能比較輪到自己時的策略，無法據此算出 BTN 拿 AK 時會打幾次。',[null,null,'raise','raise'])},
    ],
    transfer:'如果把單 A 彩虹換成聽花面，前面的 HJ 還會一樣常下注嗎？',
    resolution:'回到 HJ 先行動的報表。換成聽花面，對 CO 少打 12.05%，對 BTN 少打 13.01%。這個系列的八桌，4bet 的一方都在單 A 聽花面少打，幅度從約 5% 到 14%。換牌面時，先把前家可能留下的聽牌算進來，再去估輪到自己的頂對能讓哪些較弱牌跟注。',
    rule:'分三次估。先看翻前帶來幾組頂對，再扣桌面和底牌，最後才篩前家的過牌。少了最後一步，能說明的是原本有哪些對象，還不能說他現在一定留了多少。'
  }),
  lesson('eights',hjBtn,'88',{
    title:'改由 BTN 跟，HJ 在哪些低牌面更常打？',
    tags:['CO','低張散面','雙缺口','暗三條'],
    nodeIds:[decision(hjBtn,3),decision(hjCo),decision(hjCo,3)],
    intro:'80bb，HJ 開池 2.3bb，後面一家加到 8bb。面對 CO，HJ 加到 21.8bb 被跟。對手換成 BTN，HJ 則加到 20.7bb 被跟。翻出三張低牌，自己拿 AA，有沒有必要先過牌看看？',
    question:'BTN 明明能跟進來更多 76s、98s，為什麼 HJ 在低張散面反而更常打？',
    feedback:'想像 8❤️6🔷3☘️ 和 7❤️6❤️3🔷。這兩張翻牌都能讓 76s 中牌，第一張只是一對 6，第二張卻是兩對。再把 54s 放進來看，就能發現「會跟很多連張」還少了一個條件。',
    sections:[
      {title:'先找出哪三張低牌真的容許成順',paragraphs:[
        '8、6、3 從頭到尾跨六個點數，就算補兩張底牌也湊不出順子。7、6、3 只跨五個，恰好缺 4 和 5。後者在網站歸到雙缺口，這家族也包含帶高張的牌面。兩個例子還有彩虹跟聽花面的差別。',
        '先看整個家族。低張散面裡，HJ 面對 CO 的下注頻率約 67%，對 BTN 變成 81%。換成雙缺口，對 CO 打約 76%，對 BTN 反而只打 73%。拿低張散面的經驗去處理所有低牌，就會把後一組的方向估反。',
        '兩桌 HJ 的 4bet 尺寸有差，對 CO 時底池 46.1bb，對 BTN 時只有 43.9bb。拿同一組人換牌面，至少可以先把價格固定，再問自己怕的是籌碼放太快，還是強牌的分布變了。'
      ],chart:chart('HJ 先行動，同一跟注方換牌面',()=>['small','gap2'].flatMap((f,i)=>[hjCo,hjBtn].map(m=>[
        (i?'雙缺口':'低張')+' 對 '+m.defender,cell(m,f,'oop').bet
      ])),'對 BTN 時，低張散面多打 14.33%，雙缺口少打 2.75%。這裡比較的是兩組平均值，沒有把 863 和 763 當成只改一張牌的實驗。','raise')},
      {title:'先數 863 上最讓超對頭痛的兩手牌',paragraphs:[
        '如果擔心對方有暗三條，先看他能帶進來多少 88、66。兩手牌在 CO 和 BTN 面對 4bet 都會跟。真正的分界在更前面，CO 比 BTN 更常用這兩個口袋對加到 8bb。',
        '發出 8❤️6🔷3☘️，每一對都因為少掉一張同點數牌，從六種搭配縮成三種。對手拿這兩手暗三條的合計權重，CO 從 2.856 組降到約 1.43 組，BTN 則從 2.196 組降到約 1.10 組。',
        '換成手上拿 8♠️8☘️，桌面又有 8❤️，對手只剩一張 8，不可能再有 88。和自己拿 AA 相比，同樣是想把底池造大，能向哪些牌拿價值已經不同。現在更想讓超對、66 和強聽牌跟注。'
      ],chart:chart('3bet 者跟完 4bet，未扣牌的口袋對',()=>['88','66'].flatMap(h=>[hjCo,hjBtn].map(m=>[
        m.defender+' '+h,flat(m,h)
      ])),'把 88 和 66 各砍一半，這兩手暗三條的差距只剩約三分之一組。光靠它們，很難解釋 HJ 整個範圍多出的 14%。','call',' 組')},
      {title:'自己能不能拿到 88，也值得回頭查',paragraphs:[
        'HJ 面對 CO 的 8bb 時，88 全部平跟。對 BTN 卻有 6% 會加到 20.7bb。所以上一段那手 8♠️8☘️ 在對 BTN 的 4bet 底池能出現，換成對 CO 的同一條路就碰不到。',
        '即使對 BTN，這 6% 換成組數也只有 0.36 組，發出一張 8 之後只剩 0.18 組。反過來看 AA、KK 和 QQ，在這兩桌 HJ 都是六組全部走非全下 4bet。三種超對合計十八組，這才是這張翻牌上反覆碰到的價值牌。',
        '實戰拿 QQ 想下注，先找 BTN 翻前平跟進來的 JJ、TT、99。只要他有一部分願意跟注，QQ 就有機會拿到價值。如果他拿兩張高牌直接棄牌，也少了被 A 或 K 反超的機會。同一筆注可以同時做到兩件事。'
      ],chart:chart('HJ 加回去但沒有全下的口袋對',()=>['99','88'].flatMap(h=>[hjCo,hjBtn].map(m=>[
        h+' 對 '+m.defender,raise(m,h)
      ])),'把 88 全拿去平跟，會讓 HJ 在這條線少掉一點暗三條。若以為少了這手就不能下注，卻會連原本能向小一級口袋對拿價值的大量超對也一起過掉。','raise',' 組')},
      {title:'54s 原本在追順，現在換你得追牌',paragraphs:[
        '把視線移到 BTN。54s 在 8❤️6🔷3☘️ 是雙頭順聽牌，拿到 2 或 7 就能成順。換成 7❤️6❤️3🔷，現在已經成順。四種 54s 都沒被桌上的牌擋掉，5❤️4❤️ 還可以靠 3❤️ 或 8❤️ 升級成同花順。',
        '76s 在這張 763 也有個細節。7 和 6 同樣是紅心，兩張合起來只排除一種同花 76。原本的 1.36 組乘四分之三，還有 1.02 組兩對。換成 98s，則從 863 的一對 8 變成能等 5 或 T 的雙頭順。',
        '這些牌面對大注各有不同的打算。拿 AA 想讓聽牌跟注時，也得替自己預留一個問題。若對方加回來，範圍裡有哪些牌是自己仍然領先、願意用這個價格繼續的？不能只把他跟進來的連張全部當成還在追。',
        '單看 HJ 對 BTN，8❤️6🔷3☘️ 上 HJ 約 82% 下注，7❤️6❤️3🔷 則約 73%。這裡連花色也換了。前一個數字只適用於 863 彩虹面，不能連兩張紅心的 863 也算在裡面。'
      ],chart:chart('BTN 跟到 20.7bb，翻牌前的同花連張',()=>['54s','76s','T9s','98s'].map(h=>[h,flat(hjBtn,h)]),
        '在 763 上，54s 和 76s 都已經領先 AA，T9s 還得靠一張 8 才能補順。會跟注你價值下注的那一段，和可能反過來加注價值下注的那一段，要分開估。','call',' 組')},
    ],
    transfer:'拿 HJ 對 BTN 的這兩張實例核對，下注頻率是不是也分開了？',
    resolution:'原報表在 8❤️6🔷3☘️ 是 82.07%，7❤️6❤️3🔷 是 72.56%。這是整個 HJ 範圍的單牌面數字。換成 8❤️6❤️3🔷，連花色條件也要重查，不能借用前一張的比率。',
    rule:'看三張低牌，先確認翻前跟注的同花連張能不能直接成順。863 上的 54s 還在聽順，AA 下注希望它跟。換成 763，同樣的 54s 已經是最大順，輪到 AA 要小心。'
  }),
  lesson('offsuit',coBtn,'KQo',{
    title:'BTN 的 KQo 跟到 21bb，翻出 765 還能跟嗎？',
    tags:['LJ','三連','後門花','阻擋效應'],
    nodeIds:[decision(ljBtn),connected,response],spectrum:response,
    intro:'80bb，CO 開 2.3bb，BTN 加到 8bb。兩個盲位都棄牌了，CO 再加到 21bb。BTN 拿 KQo，十二種花色裡有一部分做了這次 3bet。現在輪到這些牌，幾乎沒有猶豫，全部跟注。',
    question:'翻出 7🔷6☘️5☘️，CO 在 44.5bb 的底池下注 11.1bb。手裡只有兩張高牌，還有什麼理由繼續跟注？',
    feedback:'先確定 KQo 真的能走到這張牌面，再把花色攤開。這裡有一條很好用的分界，還有一條看起來差更多、實際上選錯代價卻小很多的分界。',
    sections:[
      {title:'如果開池的是 LJ，這個問題根本不會出現',paragraphs:[
        '從 LJ 換到 CO，開池、3bet、4bet 都是 2.3、8、21bb。BTN 對 LJ 已經用約 2.45 組 KQo 加到 8bb，對 CO 則有約五組。接著要不要再補 13bb，兩桌的決定完全不同。',
        '對 LJ，KQo 平跟比棄牌少 0.194bb，全部棄牌。對 CO，平跟反而多 0.273bb，全部跟注。價格相同，對手卻換了一個人。CO 會把 KJo、ATo 分別放進約 3.54 和 4.62 組非全下 4bet。LJ 對 BTN 時，這兩手分別只有 0.6 組和零組。',
        '拿 KQ 遇到 KJ，兩邊都中 K，自己還有踢腳優勢。遇到 ATo，現在落後，卻有兩張能追過 A 高的活牌。把對手可能帶來的這些牌逐一放回去，比只盯著那 13bb 更能理解 KQo 為什麼值得重新估。'
      ],chart:chart('BTN 跟到 21bb，開池位置改變後留下幾組',()=>['KQo','AJo'].flatMap(h=>[ljBtn,coBtn].map(m=>[
        h+' 對 '+m.opener,flat(m,h)
      ])),'AJo 也在換位置後多跟了約五組。兩張不同花高牌能不能進 4bet 底池，跟對方手裡有多少被你壓住的高張很有關係。','call',' 組')},
      {title:'先把 CO 打 11.1bb 的那批牌分出來',paragraphs:[
        'CO 對 BTN 在三連上平均下約八成。把範圍縮到這張 7🔷6☘️5☘️，CO 約七成一會下注，其中用 11.1bb 的部分占整段範圍 39.03%。接下來就只看這批下注，其他尺寸的手牌先放到一旁。',
        '跟注要再跟注 11.1bb，跟完會有 66.7bb。如果後面兩張牌都能免費看完，打平需要的攤牌勝率是 16.64%。K❤️Q♠️ 對這批下注約有 20.8%，看起來綽綽有餘。',
        '問題是，跟注這一筆只保證見到轉牌。雙方還剩 47.9bb，對手能再下注。就算轉牌補到一張 K，也要分辨對面的 AK、AA 和仍落後自己的 AQ。翻牌拿到的價格，還沒把後面可能放棄的勝率算進去。'
      ],chart:chart('CO 的全範圍，從三連平均縮到 7🔷6☘️5☘️',()=>[
        ['三連下注',cell(coBtn).bet],['765 下注',round(100-rate(connected,'X'))],
        ['其中 11.1bb',rate(connected,'R11.1')]
      ],'39.03% 已包含在 765 的總下注裡。若想知道 BTN 面對多少壓力，要拿這個尺寸的下注範圍來算，不能拿所有下注混在一起。','raise')},
      {title:'先分手上有沒有一張梅花',followCombo:'KhQc',paragraphs:[
        '先保留 K❤️，把 Q♠️ 換成 Q☘️。第一手連跑兩張梅花也做不成花，第二手卻能靠兩張梅花補成 Q high 或更好的同花。到了轉牌只要再出一張梅花，第二手就有機會再跟一街。',
        '十二種 KQo 裡，剛好六種沒有梅花。面對這個價，這六種全部棄牌。另外六種各有一張梅花，全部都有跟注。K☘️Q🔷 有約三分之二跟，K❤️Q☘️ 更有八成多。',
        '可是 K🔷Q☘️ 也有同一張 Q☘️，跟注卻不到兩成。原解給這兩手的攤牌勝率是 23.8% 和 23.9%，只差 0.1%。到底要花多少力氣記住這個花色差異？'
      ],chart:chart('BTN 面對 11.1bb，各自的跟注率',()=>{
        const i=nodes[response].actions.findIndex(a=>a.code==='C');
        return kingQueens.map(c=>[boardText(c),round(100*suitDecision(response,c).freq[i])]);
      },'沒梅花和有梅花先分成兩群。同樣有 Q☘️，換一張 K 就差 68.8%。接下來得檢查的是對手少了哪些牌，以及改選另一條路要投入多少籌碼。','call')},
      {title:'扣掉手上的 Q，對手的 QQ 真的有差',paragraphs:[
        '先固定 K❤️。自己拿 Q♠️ 或 Q☘️，對手剩下的 Q 都只有三張，照理說各能湊出三組 QQ。可是 CO 不會拿每種 QQ 都用相同比例下注 11.1bb。',
        '把 CO 走到這個尺寸的每一組 QQ 列出來，刪掉和自己兩張牌衝突的組合，再將餘下的權重相加。拿 Q♠️ 時還有約 0.81 組 QQ，改拿 Q☘️ 卻只剩約 0.11 組。這張 Q 同時帶來後門花，也擋住不少對方願意用這個價格下注的超對。',
        '現在固定 Q☘️，換手中的 K。拿 K❤️ 碰到的 KK 比拿 K🔷 少約 0.27 組。這個差異確實存在，但其他牌也一起變了。只靠 KK 的變化就想解釋兩手將近七成的跟注率落差，證據還不夠。'
      ],chart:chart('CO 已打 11.1bb，扣掉 BTN 底牌後的超對',()=>[
        ['Q♠️ 擋 QQ',facedPairs('KhQs','QQ')],['Q☘️ 擋 QQ',facedPairs('KhQc','QQ')],
        ['K🔷 擋 KK',facedPairs('KdQc','KK')],['K❤️ 擋 KK',facedPairs('KhQc','KK')]
      ],'第一對固定 K❤️，中對固定 Q☘️。圖上是還能遇到的加權組數。若要換算成機率，還得分別除以各自排卡後的全部下注權重。','raise',' 組')},
      {title:'最後用 EV 分辨哪個錯更值得修',paragraphs:[
        'K❤️Q♠️ 雖然有兩成以上的攤牌勝率，跟注相對棄牌卻少約 0.93bb。這個例子很適合拿來檢查自己是不是常把「勝率超過底池賠率」直接用在還要打兩條街的牌局。',
        '另外三手的跟棄差都在 0.05bb 內。尤其 K❤️Q☘️，跟注率高達 86.3%，表上的跟注 EV 卻比棄牌低約 0.025bb。混合行動附近可能有收斂誤差，這種細小反號只需要備註。',
        '因此實戰想簡化，可以先把沒梅花的 KQo 放進棄牌。有一張梅花時，再看自己擋到哪些超對、碰到哪幾張轉牌能繼續。不要把「有梅花」直接記成必跟，也不需要為了 K 的花色把兩手分成一定跟和一定棄牌。'
      ],chart:chart('同一手 KQo，跟注 EV 減棄牌 EV',()=>{
        const {actions}=nodes[response],call=actions.findIndex(a=>a.code==='C'),fold=actions.findIndex(a=>a.code==='F');
        return kingQueens.map(c=>{
          const {ev}=suitDecision(response,c);
          return [boardText(c),round(ev[call]-ev[fold],3)];
        });
      },'最值得先修的是 K❤️Q♠️ 跟下去的代價。兩手都有 Q☘️ 的跟注率差很遠，跟注和棄牌的 EV 差卻都只有 0.02bb 左右。',null,'bb')},
    ],
    transfer:'如果轉牌發 9☘️，手上有一張 Q☘️，現在成花了嗎？',
    resolution:'桌上只有三張梅花，加上手裡一張還差一張。對手若拿兩張梅花已經成花，任何一張 8 也能在這裡成順。翻牌留著後門的價值，是有些轉牌還能繼續評估，沒有保證下一街都得跟注。',
    rule:'先看有沒有人拿這手跟進來，再用實際下注尺寸隔出對手的牌。最後拆花色、看跟棄差，把最容易損失大量 EV 的那個錯先修掉。'
  }),
];
