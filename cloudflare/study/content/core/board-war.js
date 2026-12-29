import {replyEquity} from '../../reply-equity.js';
import {chart} from '../../lesson-chart.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision} from '../../suit-decisions.js';
import {percent,portion,rate,scene} from './board-measures.js';

const lines=[['limp 過牌','limp-'],['limp-call','iso-'],['直接開池','c30-SB-']];
const jack='Jh8h8d',queen='QhQd6h';
const first='iso-'+jack,second='iso-'+queen;
const branches=board=>lines.map(([label,prefix])=>[label,rate(prefix+board,'bet')]);

function blindPairs(){
  return scene('bvb','blind-pairs',first,'9s8s',[
    second,'limp-'+jack,'limp-'+queen,'c30-SB-'+jack,'c30-SB-'+queen,first+'-vs-R2',second+'-vs-R2'
  ],{
    title:'小盲 limp 再跟，為什麼 J88 搶著打，QQ6 卻幾乎都過？',
    aim:'沿著 limp、隔離加注和直接開池，找出三條的踢腳和過牌後的價值',
    tags:['30bb','SB','BB','BvB','limp','隔離加注','高疊牌面','低疊牌面'],
    focusByNode:{[second]:'Q9s',['limp-'+queen]:'Q9s',['c30-SB-'+jack]:'A8o',['c30-SB-'+queen]:'AQo',
      [first+'-vs-R2']:'AKo',[second+'-vs-R2']:'AKo'},
    holding:'9s8s',
    intro:'30bb，棄牌到小盲，他補到 1bb，BB 加到 3.5bb，SB 跟。底池 8bb，後手各 26.5bb。翻牌 J❤️8❤️8🔷，SB 拿 9♠️8♠️ 已經有三條，這手約八成會先打 2bb。',
    question:'如果改成 Q❤️Q🔷6❤️，SB 拿 Q♠️9♠️，也有三條，牌面也有兩張紅心，還想領打嗎？',
    feedback:'這次只有約 3% 會打。要理解差距，回到翻前，看看 BB 拿哪些牌隔離加注，哪些牌會過牌看翻牌。',
    sections:[
      {title:'先把小盲入池的三種方式排在一起',paragraphs:[
        '第一條，SB limp，BB 過牌，兩家各投入 1bb，加上前注，翻牌底池 3bb。第二條，SB limp，BB 隔離加注到 3.5bb，SB 跟。第三條，SB 直接開到 3.5bb，BB 跟。後兩條都是 8bb。',
        '在 J❤️8❤️8🔷，BB 過牌看翻牌時，SB 幾乎都過。BB 翻前加注時，SB 反而有將近一半先打。這時 BB 的範圍裡明明有 AA、KK 和踢腳大的 Jx，為什麼 SB 反而更常領打？',
        '先數一手 98。拿 9♠️8♠️，在 limp 過牌的底池，SB 只打約 14%。如果 BB 加到 3.5bb，這手 limp 後跟進來，翻牌卻打約 82%。兩次權益都是約 92%，所以只看手牌有多強還不夠。'
      ],chart:chart('J❤️8❤️8🔷，三條翻前行動後 SB 的先下注頻率',()=>branches(jack),
        'limp 後的兩種結果差了約 41%。最後一列則換成 SB 翻前主動加注。','raise')},
      {title:'換 QQ6，剛才的方向反過來了',paragraphs:[
        'BB 面對 limp 拿 AQ，在這個解幾乎都加到 3.5bb。翻到 Q❤️Q🔷6❤️，BB 如果翻前只過牌，範圍裡就沒有 AQ 了。此時 SB 自己還能有 limp 的 AQ，對方有 Q 也很難拿著更好的踢腳。',
        '如果 BB 翻前有加注，角色就對調了。SB 原本拿 AQ limp，面對加注沒有選擇跟進來的組合。Q❤️Q🔷6❤️ 上，BB 卻留下接近八組 AQ。牌堆裡只剩兩張 Q，搭四張 A，八組幾乎就是全部。',
        'SB 雖然有不少三條，踢腳最好的 AQ 卻集中在 BB。拿 Q9 主動把底池造大，可能遇上踢腳更好的三條。過牌還能讓 BB 拿沒中的牌詐唬。',
        '再看小盲直接開池、大盲跟注的情況。底池同樣是 8bb，這次小盲約有 3.8 組 AQ，大盲的 AQ 卻有不少會在翻前 3bet。小盲又能拿頂踢腳三條主動打，整體下注也從約 1% 回到七成。'
      ],chart:chart('Q❤️Q🔷6❤️，SB 的先下注頻率',()=>branches(queen),
        '先看後兩列，同樣 8bb，SB 從跟注方換成開池方，下注頻率從約 1% 來到七成。','raise')},
      {title:'有三條的比例，和權益很高的比例',paragraphs:[
        '固定 limp、BB 加注、SB 跟。J88 上 SB 拿到至少一張 8 的機會約 12%，BB 約 7%。換 QQ6，SB 有 Q 約 12%，BB 約 8%。兩張翻牌，SB 都有較高的比例拿到三條以上的牌。',
        '但仔細看勝率圖右邊，差距就出來了。J88 上 BB 拿 A🔷8♠️ 對 SB 的範圍約有 88% 權益。QQ6 上 BB 換成 A♠️Q☘️，權益約 93%。選九成這條線，剛好能把差別放大來看。',
        '八成八也已經很強。圖上 1% 多的意思是超過這個門檻的牌很少，不代表 BB 只有 1% 的牌能跟。換門檻時，先回頭看看哪些組合剛好在附近。'
      ],chart:chart('limp 跟加注後，雙方權益至少 90% 的牌',()=>[
        ['J88 小盲',portion(first,'SB',r=>r.equity>=.9)],['J88 大盲',portion(first,'BB',r=>r.equity>=.9)],
        ['QQ6 小盲',portion(second,'SB',r=>r.equity>=.9)],['QQ6 大盲',portion(second,'BB',r=>r.equity>=.9)]],
        'SB 的比例差不多，變化大的是 BB。這四個比例都在翻牌剛發出、還沒有人行動時算。',null,'%',2)},
      {title:'過牌之後，誰會幫忙把底池造大？',paragraphs:[
        'BB 在 J88 遇到過牌，只打約 46%。SB 拿三條，如果不想讓 BB 超過一半的範圍免費看轉牌，就可以自己先打 2bb。對方翻前加注留下的超對、Jx 和兩張高牌，都有可能跟這個尺寸。',
        '換成 QQ6，BB 看到過牌會打約 62%。SB 拿 Q♠️9♠️ 還是有約 94% 權益，對手卻更可能幫忙下注。先過牌既能讓沒中的牌詐唬，也能讓自己的跟注範圍保留足夠的三條。',
        '兩邊的過牌本身也篩過不同的牌。這個比較能幫忙估計過牌的機會成本，並不能直接算出拿著特定一手 Q9 時，BB 也一定打 62%。'
      ],chart:chart('SB limp-call 又過牌，BB 的延續下注頻率',()=>[
        ['J❤️8❤️8🔷',rate(first+'-X','bet')],['Q❤️Q🔷6❤️',rate(second+'-X','bet')]],
        'QQ6 上，小盲過牌後，比較有機會等到大盲下注。','raise')},
      {title:'Q9 很少自己打，會不會是怕被加注？',paragraphs:[
        '回到開頭兩手三條。這次假設 SB 都先打 2bb。拿 9♠️8♠️ 在 J88 上打，被加注約 11%。換成 Q♠️9♠️ 在 QQ6 打，被加注的機會卻有約 27%。光看這個數字，好像真的應該擔心 Q9。',
        '先看 BB 用什麼牌加注。A♠️Q☘️ 在 QQ6 上約一半加注，的確是 Q9 不想碰到的牌。可是 A♠️K🔷 連公共牌都沒配到，也有約 38% 加注。在 J88 上，這手 AK 面對同樣的 2bb，卻幾乎都跟。',
        '所以拿 Q9 遇到加注，對整段加注範圍還有九成以上權益。回頭看 EV，先打 2bb 也只比過牌少約 0.006bb，差距可能來自收斂誤差。這手有條件等對方自己下注，也有能力在遇到加注時繼續。'
      ],chart:chart('小盲打 2bb，三條對大盲加注範圍的權益',()=>[
        ['J88 的 9♠️8♠️',percent(replyEquity(first+'-vs-R2','9s8s').raise.equity)],
        ['QQ6 的 Q♠️9♠️',percent(replyEquity(second+'-vs-R2','Qs9s').raise.equity)]],
        '每一列先扣掉小盲手裡的兩張牌，再只留下大盲面對這筆下注會加注的組合。')}
    ],
    rule:'BvB 看到疊牌面，先找最高踢腳的三條在翻前走了哪一條路。再看過牌能等到多少下注，決定要自己打還是讓對方先打。',
    transfer:'換成 SB 直接開池呢？QQ6 上還是幾乎都過嗎？',
    resolution:'SB 直接開池後，AQ 又有約 3.8 組走到 QQ6。BB 面對開池的 AQ 沒有只跟，這次輪到 SB 能代表更多頂踢腳三條，先下注的比例也回到七成。'
  });
}

const low='c30-SB-7d6c5c',small=low+'-B',full=low+'-vs-R8';
const prices=[['打 2bb',small],['打 8bb',full]];
const aces='AsAd';

function monsters(id){
  const legal=legalReplies(aces,jointDeal(id).find(p=>p.pos==='SB').rows);
  const strong=legal.filter(r=>/^(98|84|43|77|66|55|76|75|65)/.test(r.key));
  const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
  return percent(mass(strong)/mass(legal));
}

function blindSize(){
  return scene('bvb','blind-size',full,aces,[small,low],{
    title:'大盲慢打 AA，碰到小盲打滿池怎麼反而更有把握？',
    aim:'把不同尺寸的下注範圍分開，從底池價格、阻擋牌和有效後手決定回應',
    tags:['30bb','SRP','SB','BB','BvB','三連','大注','全下'],
    matchup:{depth:30,pot:'SRP',opener:'SB',defender:'BB',role:'ip',family:'run'},
    focusByNode:{[low]:'99'},
    holding:'AsAd',
    intro:'SB 開到 3.5bb，BB 拿 A♠️A🔷 只跟。30bb 起手，翻牌底池 8bb，兩邊各剩 26.5bb。桌面是 7🔷6☘️5☘️，SB 下注。這手 AA 沒有梅花，也沒擋住任何一種順子。',
    question:'如果 SB 打 2bb 和打 8bb，哪一個尺寸比較有機會遇到順子？',
    feedback:'對方打得大，BB 需要的權益上升了，AA 自己的權益也上升了。文末的三連面報表可以對照另一條路。SB 過牌時，BB 平均約 45% 主動下注。接下來只看 SB 已經下注的情況。',
    sections:[
      {title:'先看 2bb 和 8bb 這兩條路有多常出現',paragraphs:[
        'SB 開到 3.5bb，BB 只跟，翻到三連聽花面。SB 約 65% 過牌，剩下的牌會分配在好幾個尺寸。這裡只挑 25% 底池和整池，還有直接推 26.5bb 的牌要另外看。',
        '選 2bb 的機會還不到 2%，所以這條路適合拿來研究哪些強牌會選小注。這份解最常選的下注尺寸是 8bb，學會怎麼回應這一注更重要。',
        '面對 2bb，跟完底池有 12bb，跟注成本占六分之一。面對 8bb，跟完底池有 24bb，跟注成本占三分之一，後手還有 18.5bb。也就是說，轉牌全下只要再下注約 77% 底池。'
      ],chart:chart('7🔷6☘️5☘️，SB 選擇各尺寸的比例',()=>[
        ['2bb',rate(low,'R2')],['8bb',rate(low,'R8')],['全下',rate(low,'RAI')]],
        '三列都除以 SB 的整個範圍。還有過牌和其他下注尺寸，三列不會加起來等於一百。',['raise','raise','jam'])},
      {title:'打滿池的是哪一種強牌？',paragraphs:[
        '先找能贏 AA 的成牌。順子有 98、84、43，暗三條有 77、66、55，兩對有 76、75、65。BB 拿著兩張 A，這些牌一組也沒擋住。',
        '把 SB 翻前真的開到 3.5bb、翻牌又選這個尺寸的比例乘進去。打 2bb 的牌很少，裡面卻有 98o 和 84s。打 8bb 的範圍裡，這份解裡卻看不到上述九類牌。',
        '那 8bb 裡面有哪些牌？拿 9♠️9☘️，大約 78% 選這個尺寸。它擋住一部分 98，願意讓對手的一對加聽牌跟注，也想把 KQ 這種兩張高牌打掉。5♠️4♠️ 這種底對帶雙頭順，也會打滿池。'
      ],chart:chart('扣掉 BB 的 A♠️A🔷，SB 下注中兩對以上的比例',()=>prices.map(([tag,id])=>
        [tag,monsters(id)]),
        '只算現在已經做好的兩對、暗三條或順子。聽順和聽花即使權益很高，也沒有算進去。',null,'%',2)},
      {title:'跟注成本提高了，AA 的權益怎麼也跟著提高？',paragraphs:[
        'BB 看不到 SB 的手牌，但可以把 SB 用這個尺寸下注的所有牌放回來一起算。拿 A♠️A🔷，對小注約 63% 權益，對大注升到約 76%。這就是前面那些兩對、暗三條和順子被挑走的影響。',
        '這裡還有一個容易誤解的地方。現在領先的牌多，不代表河牌一定贏。對 5♠️4♠️，轉牌來 3 或 8 就已經落後順子，來 4 或 5 也會被反超。SB 已經下了滿池，BB 如果現在全下，這些有機會反超的牌就得再跟注 18.5bb 才能看完轉牌和河牌。',
        '反過來，面對 2bb，AA 約 91% 只跟。跟進去底池還小，能留住一批中間牌，也避免馬上把底池造大去對付已經贏自己的那些強牌。'
      ],chart:chart('A♠️A🔷 對 SB 兩種下注範圍的權益',()=>prices.map(([tag,id])=>
        [tag,percent(suitDecision(id,aces).equity)]),
        '兩張 A 都沒換。這裡重新計算的是看到尺寸以後，對手的牌如何分布。')},
      {title:'遇到 8bb，直接推還是留到轉牌？',paragraphs:[
        '面對滿池，BB 的 A♠️A🔷 約 84% 全下。對方已經放了 8bb，現在要再跟 18.5bb，最後底池 61bb。那些有一對又有順子機會的牌，跟注至少需要約三成的勝率。',
        '拿 8♠️7♠️，現在是頂對加雙頭順。落後 QQ 時，還能靠 4、9 做順，或靠 7、8 反超，這手也全部推。拿 9❤️8♠️ 已經是最大順，碰上同一注卻全部只跟。讓對手把最後的 18.5bb 在下一街自己推出來，也是把籌碼打完的方法。',
        'A♠️A🔷 的跟注和全下都約值 18.16bb，差距小到可能落在收斂誤差內。值得記住的是這手能很積極地繼續，和一看到滿池就先擔心順子的直覺差很多。'
      ],chart:chart('SB 打 8bb，BB 直接推 26.5bb 的比例',()=>[
        ['A♠️A🔷',rate(full,'RAI',aces)],['8♠️7♠️',rate(full,'RAI','8s7s')],['9❤️8♠️',rate(full,'RAI','9h8s')]],
        '這個全下率要連同對手選擇的尺寸一起記。最大順在這個底池只跟，轉牌仍然有機會打光。','jam')},
      {title:'如果把一張 A 換成 A☘️ 呢？',paragraphs:[
        '牌面還是 7🔷6☘️5☘️，小盲還是打 8bb。把 A♠️A🔷 換成 A☘️A🔷，大盲的權益升到約 79%，卻從八成多全下變成全部只跟。這次先想想，手上那張梅花 A 拿掉了哪幾手牌。',
        '第一個想到的可能是 A☘️Q☘️ 這種聽花。可是回頭看小盲，拿 A☘️Q☘️ 約 84% 過牌，剩下的也沒選 8bb。真正從滿池下注裡消失的，反而有 A☘️4♠️ 和 A☘️9❤️，前者約 87% 打滿池，後者超過九成。',
        '再假設小盲拿 Q☘️Q♠️。轉牌發梅花，他就多了河牌成花的機會。換成大盲自己有 A☘️，兩張梅花連著來，做成的同花還是自己比較大。同樣是轉牌發梅花，這次就比較不怕對手跟著改善。',
        '拿 A☘️A🔷 跟注比全下多約 0.11bb。換成 A☘️A❤️，兩者卻只差約 0.002bb，可能在收斂誤差內。實戰可以先把帶 A☘️ 的超對留給跟注，別把每一組的全下率都當成很大的 EV 差。'
      ],chart:chart('小盲打 8bb，大盲不同花色的 AA 有多常推？',()=>[
        ['A♠️A🔷','AsAd'],['A♠️A❤️','AsAh'],['A☘️A🔷','AcAd'],['A☘️A❤️','AcAh']
      ].map(([tag,h])=>[tag,rate(full,'RAI',h)]),
        '前兩手沒有梅花，後兩手都拿著 A☘️。換的是同一張牌的花色，手牌表仍然是同一格。','jam','%',2)}
    ],
    rule:'對手加大下注尺寸時，先重算跟注門檻，再估自己對這個尺寸的下注範圍有多少權益。尤其要留意強牌是否被分到小注、過牌或其他大尺寸。',
    transfer:'如果對手習慣拿所有順子都打滿池，AA 還能照這份解推嗎？',
    resolution:'原先支持全下的條件已經改變。對方多放多少順子、用什麼牌跟注全下，都會影響結果。先把這些順子加回去估值，這裡的 84% 不能直接沿用。'
  });
}

export function warLessons(){
  return [blindPairs(),blindSize()];
}
