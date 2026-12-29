import {chart} from '../../lesson-chart.js';
import {pct} from '../../frequency.js';
import {replyEquity} from '../../reply-equity.js';
import {family,percent,portion,rate,remaining,scene} from './board-measures.js';
import {margin} from './turn-measures.js';

const connected='c30-BB3-Th8d7c',low='c30-BB3-9h7h3d',facing=connected+'-X-vs-R4p5';
const quarterPot=connected+'-vs-R4p5';
const blind={depth:30,pot:'3bet',opener:'BTN',defender:'BB',role:'oop',family:'gap1'};
const sets=(id,seat)=>portion(id,seat,r=>['TT','88','77'].includes(r.key));
const top=(id,seat)=>portion(id,seat,r=>r.equity>=.8);

function missedSets(){
  return scene('three_oop','missed-sets',connected,'QsQc',[low,facing,quarterPot],{
    focusByNode:{[quarterPot]:'T9s'},
    title:'BB 加到 8.2bb，怎麼連一組 T87 的暗三條都沒有？',
    aim:'把翻前全下的口袋對扣掉，找出最不適合用整段範圍打小注的翻牌',
    tags:['20bb','30bb','50bb','80bb','3bet','BTN','BB','單缺口','低張散面'],
    matchup:blind,
    intro:'30bb，BTN 開到 2.1bb，BB 加到 8.2bb，BTN 跟。翻牌底池 17.9bb，後手 21.8bb。翻到 9❤️7❤️3🔷，BB 約 88% 會打。換 T❤️8🔷7☘️，卻只剩 38%。',
    question:'大盲還有 AA、KK、QQ，翻到 T87 怎麼有 62% 的牌要過牌？',
    feedback:'這一次先沿著 BB 的角度往前找。哪些牌會再加注，哪些牌再加注以後還有機會看翻牌，是兩個不同的範圍。',
    sections:[
      {title:'單缺口這組，碼量加深後怎麼打？',paragraphs:[
        '把 T87 的 9 補回去，7、8、9、T 就連起來了。這類缺了中間一張、拿兩張手牌就有機會做順的翻牌，放在單缺口這一組。先看 BB 做最後一次加注，BTN 跟進來的 3bet 底池。',
        '20bb 時 BB 加到 6bb，30bb 加到 8.2bb，50bb 和 80bb 則分別加到 9.8bb 和 10.2bb。後手越深，這組平均下注越少。加深也換了翻前的價格和選牌，所以先把它當成找題目的方向。',
        '回頭挑 30bb。這組平均打約 72%，但 T❤️8🔷7☘️ 只打約 38%。同一組裡面，這張牌剛好碰到 BB 翻前範圍少了一整段口袋對的地方。',
        '到了 80bb，低張又不相連的翻牌，大盲平均還打七成左右，比單缺口高約 9%。碼量加深後，會不會少打，跟翻牌是否讓跟注方補到順子也有關。'
      ],chart:chart('BTN 跟 3bet，BB 在單缺口牌面的平均下注頻率',()=>[20,30,50,80].map(depth=>
        [depth+'bb',family({...blind,depth}).bet]),
        '這些都是 BB 加注後還留有籌碼的情況。翻前推完的手牌不會再做翻牌決定。','raise')},
      {title:'TT、88、77 去哪裡了？',paragraphs:[
        '30bb，BB 拿這三手面對 BTN 開池，全部直接推。像 88 很樂意讓兩張高牌現在就棄牌，對方真的跟注，也有機會跟沒中的大牌跑完五張公共牌。代價是選 8.2bb 這條路線時，一組 88 都沒留下來。',
        '換到 BTN，拿 TT、88、77 面對 8.2bb 卻全部跟。T、8、7 各占掉一張，每個口袋對剩三組，合計九組暗三條。翻前也是 J9s，BB 選平跟，BTN 卻能在被 3bet 後跟進來，另外留下四組最大順。',
        'BB 有沒有兩對？有。87s 一部分走 8.2bb，翻牌加權還有約 0.72 組。只是對照另一邊的九組暗三條、四組順子，想往大底池走時就得小心。'
      ],chart:chart('T❤️8🔷7☘️，雙方拿到暗三條的比例',()=>[
        ['BB',sets(connected,'BB')],['BTN',sets(connected,'BTN')]],
        '這是翻前行動篩完後的結果。BB 拿 TT、88、77 都已經在翻前推完了，翻牌不再有下注的選擇。')},
      {title:'9 高面也沒有 99，為什麼反而打得多？',paragraphs:[
        '9❤️7❤️3🔷 上，BB 同樣沒有 99、77、33。可是 BTN 平跟也只留下三組 99、三組 77，沒有 33。再來，這裡沒有現成順子。BB 的 A♠️A🔷 從 T high 面約 73% 權益升到 83%。',
        '把雙方每手牌放回勝率圖。9 高面仍有約一成的 BB 範圍跨過八成權益，像 AA 就能做到。T high 面卻沒有一手 BB 的權益達到這條線，反而是 BTN 有一成以上。',
        '這也說明為什麼不能只看有沒有暗三條。對手能拿到的更強牌變少，原本的超對就有機會變成最適合做價值下注的牌。'
      ],chart:chart('兩張翻牌，權益至少 80% 的手牌比例',()=>[
        ['973 大盲',top(low,'BB')],['973 BTN',top(low,'BTN')],['T87 大盲',top(connected,'BB')],['T87 BTN',top(connected,'BTN')]],
        '門檻固定，兩個位置的高權益手牌卻換了邊。')},
      {title:'整個範圍打少一點，QQ 還要打嗎？',paragraphs:[
        '9❤️7❤️3🔷，BB 拿 Q♠️Q☘️ 約 98% 會打 4.5bb。到了 T❤️8🔷7☘️，選這個價格卻只剩約 3%。一部分改成過牌，更多改打半池、75% 底池或全下。',
        '看一次實際的選擇。對手有 AT、KT，也有 K9s 在聽雙頭順。QQ 贏這些一對和沒中的聽牌，卻很怕轉牌發出高張或讓公共牌更連。AA 不怕發 A 或 K，留給對手再打一注的空間就比較大。',
        '如果 BB 這次拿 QQ 過牌，BTN 打 4.5bb，剩在過牌裡的 Q♠️Q☘️ 約 99% 直接推。換成同樣過牌過來的 A♠️A🔷，約 46% 推，另外還有跟注和小一點的加注。'
      ],chart:chart('T❤️8🔷7☘️，BB 先過牌的比例',()=>[
        ['A♠️A🔷',rate(connected,'X','AsAd')],['Q♠️Q☘️',rate(connected,'X','QsQc')],['A♠️K❤️',rate(connected,'X','AsKh')]],
        'QQ 很少打 25% 底池，並不等於大部分過牌。把尺寸攤開看，就能看出它還有很多大注。','call')},
      {title:'如果是 BB 先打 4.5bb，BTN 加注就一定比跟注強嗎？',paragraphs:[
        '接著換一條路。T❤️8🔷7☘️，這次 BB 拿同一手 Q♠️Q☘️，先打 4.5bb。雖然這手很少選這個尺寸，整個 BB 範圍仍有約 14% 會選，正好拿來看 BTN 怎麼分配強牌。',
        '把最擔心的幾手攤開來。BTN 拿 J♠️9♠️、T♠️T☘️、8♠️8☘️、7♠️7🔷，全部只跟。跟了底池 26.9bb，兩家各剩 17.3bb。現在留住 BB 沒中的高牌，下一街還是來得及打光。',
        '換成 T♠️9♠️ 或 9♠️8♠️，有一對加雙頭順，卻都直接推。讓兩張高牌現在就棄牌有價值，就算被超對跟住，也有機會靠 6 或 J 做順。結果 QQ 對上加注範圍，權益反而比對上跟注範圍多了約 10%。',
        '轉牌如果來一張不太改變牌力的 2，別因為 BTN 沒加注就把 J9 和暗三條刪掉。翻前先追口袋對走了哪一條線，翻牌也要再追一次。'
      ],chart:chart('BB 拿 Q♠️Q☘️ 打 4.5bb，對 BTN 回應範圍的權益',()=>{
        const reply=replyEquity(quarterPot,'QsQc');
        return [['BTN 跟注',percent(reply.call.equity)],['BTN 加注',percent(reply.raise.equity)]];
      },'兩列都扣掉了 BB 的兩張 Q。加注包括加到 13.4bb 和全下，實際跟注還得分開看價格。',null,'%',2)}
    ],
    rule:'遇到中張連面，先把翻前直接推的口袋對劃掉，再數對方平跟留下的暗三條和順子。整個範圍要收斂時，另外挑出怕轉牌的超對，單獨決定它要收多少。',
    transfer:'同樣 BTN 對 BB，換成 80bb，低張散面也只剩六成左右下注嗎？',
    resolution:'這組平均還有約七成，比單缺口多約 9%。要估一張具體翻牌，仍要先回去查 80bb 的翻前範圍，30bb 那幾手全部推的口袋對不能直接套用。'
  });
}

const sb='f80-lj-sb-Th8d7c',king='f80-lj-sb-Ks7d2h',quarter=sb+'-vs-R11p5';
const four={depth:80,pot:'4bet',opener:'LJ',defender:'SB',role:'oop',family:'gap1'};

function fourLead(){
  return scene('fourbet','four-lead',sb,'9s9c',[king,quarter],{
    title:'4bet 底池只跟進來的小盲，為什麼在 T87 領打八成？',
    aim:'把兩次加注的比例乘回組數，找出小盲怎麼在翻牌取得強牌優勢',
    tags:['80bb','4bet','LJ','SB','領打','單缺口','翻前範圍'],
    matchup:four,focusByNode:{[quarter]:'QQ'},
    intro:'80bb，LJ 開到 2.3bb，SB 加到 10.3bb，LJ 再加到 22bb，SB 跟。翻牌底池 46bb，身後各剩 58bb。現在翻出 T❤️8🔷7☘️，第一個行動的人是 SB。',
    question:'小盲連 KK 都沒有跟進來，看到翻牌還是應該全部過牌給 LJ 嗎？',
    feedback:'這張翻牌 SB 反而有約 84% 先下注。同一條翻前行動換 K♠️7🔷2❤️，先下注就只剩不到 2%。想解釋這個落差，要回去看 LJ 的第二次加注先拿掉了哪些牌。',
    sections:[
      {title:'LJ 拿哪些口袋對會再加到 22bb？',paragraphs:[
        '面對 SB 加到 10.3bb，LJ 約 51% 跟注，只有約 3.6% 加到 22bb，另外約 3.4% 推。這三種繼續方式裡，只有 22bb 被跟會走到現在這個底池。',
        'TT 很適合拿來練習計算。LJ 拿 TT 約 97% 只跟，只有約 3.4% 會加到 22bb。翻到一張 T，三組乘上 3.4%，只剩約 0.10 組。88、77 在這裡全部跟注 10.3bb，後面看不到它們。',
        '小盲的 TT 卻有 73% 從一開始就加到 10.3bb，碰到 22bb 再全部跟注。現在三組乘上 73%，還有 2.19 組。同一手牌，在兩邊的差距已經超過二十倍。'
      ],chart:chart('LJ 拿到各口袋對，面對 10.3bb 再加到 22bb 的比例',()=>['AA','QQ','TT','88'].map(h=>
        [h,pct('d80-LJ-SB-3',a=>a.code==='R22',h)]),
        '加到 22bb 和直接推要分開。就算 AA 也有不少只跟，這裡只保留走到 22bb 的部分。','raise')},
      {title:'接著把兩邊的整個範圍放回來',paragraphs:[
        'SB 的 88 跟 77 分別還有約 0.68 和 0.10 組，連同 TT，合計約三組暗三條。LJ 這邊只有剛才那 0.10 組。不過 LJ 願意加到 22bb 的整個範圍也窄得多，不能拿三組除以 0.10 就說暗三條多三十倍。',
        '把兩邊合法手牌配起來再算，SB 的暗三條占約 9%，LJ 約 1%。還有雙頭順的 99，SB 加權約 2.53 組，LJ 這次完全沒有。公共牌上雖然有做順的可能，兩家卻連 J9 和 96 都沒留下來。',
        '換成 K♠️7🔷2❤️，LJ 那些 AA、KK、AK 就可以開始拿價值。這張翻牌上 LJ 約 43% 的範圍有八成以上權益，SB 連 1% 都不到。這才是熟悉的過牌給 4bet 方的情況。'
      ],chart:chart('T❤️8🔷7☘️，兩家拿到暗三條的比例',()=>[
        ['SB',sets(sb,'SB')],['LJ',sets(sb,'LJ')]],
        '過去兩步各自有多常加注、跟注，再加上現在公共牌擋掉的組合，缺一個都會算錯。')},
      {title:'有了暗三條，還能搭配哪些牌一起下注？',paragraphs:[
        '小盲最常打 11.5bb，剛好 25% 底池。拿頂暗三條希望 AA、KK 跟注，拿 9♠️9☘️ 也同樣常打。它目前就贏 AK、AQ，碰上超對還能靠 6 或 J 做順。',
        '即使兩家都知道 99 可能這樣打，LJ 也不能光用兩張高牌隨意加注。前面那些 TT、88 還在這一注裡。固定 11.5bb 被跟，9♠️9☘️ 對跟注的牌還有約 59% 權益。',
        '被跟後轉牌底池 69bb，身後只剩 46.5bb。翻牌只收四分之一，已經能讓轉牌用約 67% 底池全下，強牌也沒有一定要加大尺寸的壓力。'
      ],chart:chart('T❤️8🔷7☘️，SB 選 11.5bb 的比例',()=>[
        ['T♠️T☘️',rate(sb,'R11.5','TsTc')],['9♠️9☘️',rate(sb,'R11.5','9s9c')],['Q♠️Q☘️',rate(sb,'R11.5','QsQc')]],
        '99 權益約 61%，比只有約 52% 的這手 QQ 還高。落後更大的口袋對時，99 有額外的雙頭順。','raise')},
      {title:'LJ 面對小注，哪一手超對更想推？',paragraphs:[
        'LJ 拿 A♠️A🔷 全部跟注。碰到兩張高牌，不太怕轉牌讓對方中一對，平跟可以留住這些牌。拿 Q♠️Q☘️ 卻有約 95% 會推，讓 AK、AQ 這些牌先決定要不要跟注。',
        '再往下看 J♠️J☘️，反而約 98% 跟。它可以靠 9 做順，還擋住 SB 的一部分 JJ 和其他帶 J 的組合。QQ 跟注和全下的 EV 只差約 0.02bb，這個混合結果要留意收斂誤差。',
        '這個例子特別適合跟報表放在一起。LJ 對 SB 的 4bet 底池，單缺口這組 SB 平均只領打 28%。遇到 T87 上升到 84%，關鍵就是那幾手中對子有沒有留到翻牌。'
      ],chart:chart('小盲打 11.5bb，LJ 拿超對直接推的比例',()=>[
        ['A♠️A🔷',rate(quarter,'RAI','AsAd')],['Q♠️Q☘️',rate(quarter,'RAI','QsQc')],['J♠️J☘️',rate(quarter,'RAI','JsJc')]],
        '同樣是超對，害怕高張和手裡有沒有補順機會，會影響現在就收費的必要性。','jam')}
    ],
    rule:'4bet 底池先看加注者拿哪些牌只跟 3bet，再看跟注方有哪些牌遇到 4bet 會直接全下。兩邊各缺一段牌，翻牌正好打中哪一段，會讓先行者的打法完全不同。',
    transfer:'換成 CO 開池，BTN 3bet，CO 再加到 21bb，還能把 T87 的暗三條都算給跟注的人嗎？',
    resolution:'CO 的 TT、88、77 都有一部分會加到 21bb，翻牌合計約 1.5 組。這次先行的是 CO，接著看他怎麼用超對、頂對和聽牌去選全下。'
  });
}

const co='f80-co-btn-Th8d7c',shove=co+'-vs-RAI';
const samples=[['Q♠️Q☘️','QsQc'],['A♠️T🔷','AsTd'],['A♠️J🔷','AsJd']];
const replies=read=>samples.map(([tag,h])=>[tag,read(replyEquity(shove,h))]);

function fourJam(){
  return scene('fourbet','four-jam',co,'AsTd',[shove,sb],{
    title:'4bet 底池推 59bb，頂對怎麼和 QQ 賺得差不多？',
    aim:'從兩張阻擋牌推到對手能跟的組合，把全下的兩種收入分開計算',
    tags:['80bb','4bet','CO','BTN','全下','阻擋效應','EV'],
    matchup:{...four,opener:'CO',defender:'BTN'},
    focusByNode:{[shove]:'AJo',[sb]:'99'},
    intro:'80bb，CO 開 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。翻牌 T❤️8🔷7☘️，底池 44.5bb，身後各剩 59bb。CO 有約 22% 的牌直接推。',
    question:'如果只看被跟的權益，QQ 比 AT 好。把對手會棄牌的牌也加進來，這筆全下哪一手比較賺？',
    feedback:'挑 Q♠️Q☘️、A♠️T🔷 和 A♠️J🔷。前兩手現在有一對，最後一手得靠 A high 或往後追。先把每手牌對手有多常棄牌、被跟又能拿回多少分開算。',
    sections:[
      {title:'同一個 T87，這次先行的人是誰？',paragraphs:[
        '同樣是 80bb 的 4bet 底池，先動的人可能拿著完全不同的範圍。假如 LJ 4bet 到 22bb、SB 跟注，翻牌由平跟的 SB 先決定要不要領打。這手換成 CO 4bet 到 21bb、BTN 跟注，先動的 CO 是翻前最後加注的人，可以直接做延續下注。',
        '面對 BTN 的 8bb，CO 約 15% 再加到 21bb。AA 到 QQ 全部選這個尺寸。BTN 被加到 21bb，拿 AA 也會全部跟注，這點很重要。跟注方能拿著完整六組 AA 走到這個翻牌。',
        'CO 拿 A♠️A🔷 幾乎不推，最有機會跟注的弱牌還能留到下一街。拿 A♠️T🔷，對手如果有 KQ，K 和 Q 都還有機會反超一對 T，就更有理由現在全下，讓 KQ 考慮棄牌。'
      ],chart:chart('CO 翻牌直接推 59bb 的比例',()=>[
        ['A♠️A🔷',rate(co,'RAI','AsAd')],...samples.map(([tag,h])=>[tag,rate(co,'RAI',h)])],
        'AA 幾乎都留給其他尺寸或過牌。推進去的除了超對和頂對，還有沒中對、只聽順的 AJ。','jam')},
      {title:'第一步，擋掉對手最可能跟注的牌',paragraphs:[
        '手上是 QQ，對手的六組 AA 都還在。換成 AT，手裡一張 A 把 AA 從六組減到三組。手裡一張 T 加上翻牌的 T，又讓 TT 從最多三組縮到一組。',
        '把 BTN 翻前 3bet、跟 4bet 的頻率算進去，QQ 面對約 1.04 組 TT，AT 面對約 0.35 組。這個變化連同擋掉的三組 AA，都是 AT 很想看到的結果。',
        '另一方面，QQ 會擋住一部分本來可能放棄的 AQ、KQ。以 AQ 為例，拿 QQ 對手剩約 3.4 組，拿 AT 卻還有約 5.2 組。要知道各種效果合起來多大，下一步就直接看棄牌率。'
      ],chart:chart('扣掉 CO 手牌後，BTN 到翻牌的 AA 和 TT 合計',()=>samples.map(([tag,h])=>
        [tag,remaining(shove,h,['AA','TT'])]),
        'AT 同時擋住 AA 和 TT。AJ 只拿掉 AA，還能讓我們分辨一張 T 的影響。',null,' 組')},
      {title:'第二步，計算直接收池的部分',paragraphs:[
        '固定每手牌推 59bb，把所有 BTN 願意棄牌的牌加起來。拿 QQ 對手只棄牌約 34%，換 AT 卻有約 42%。雖然 QQ 更大，推進去反而比較容易被跟。',
        '對方棄牌時，自己推進去的 59bb 會原封不動拿回來，淨賺的就是原本那 44.5bb。乘上棄牌率，QQ 光靠這些棄牌平均賺約 15.1bb，AT 約 18.5bb。這裡 AT 先多拿了約 3.4bb。',
        '再看 AJ。對手棄牌率和拿 AT 時差不到 1%。對方約 5.71 組 KQ 全部棄牌，AJ 原本就靠 A high 領先，現在可以省掉被追過的風險。另外還有約 4.76 組 AQ 會棄牌，這才是把原本領先自己的牌打掉。那剩下接近六成被跟的時候呢？'
      ],chart:chart('固定 CO 的手牌再推，BTN 的棄牌率',()=>replies(r=>percent(r.fold.share)),
        'BTN 對整個全下範圍平均棄牌約四成。用同一個平均代入每手牌，會漏掉 QQ 和 AT 的差距。','fold')},
      {title:'第三步，被跟注時還能拿回多少？',paragraphs:[
        '現在選出 BTN 願意跟的牌。底池有 44.5 加兩次 59，一共 162.5bb。拿 QQ 的權益約 47.8%，能拿回約 77.7bb，扣掉自己的 59bb，被跟這個結果平均還賺 18.7bb。',
        'AT 的權益約 45.8%，被跟平均賺 15.5bb。換 AJ，權益只剩約 30.6%，被跟反而要虧 9.3bb。這就是半詐唬會遇到的取捨，能逼對方放棄一部分贏自己的牌，但得承擔剩下的虧損。',
        '兩手成牌的權益都沒過五成，被跟卻還能賺。原因很簡單，原本就有 44.5bb 可以爭取，這時只要拿回 59 除以 162.5，約 36.3%，這一次放進去的錢就能回本。'
      ],chart:chart('CO 推完，只對 BTN 跟注範圍的權益',()=>replies(r=>percent(r.call.equity)),
        '被跟注時，QQ 的權益比 AT 高約 2%。把它換回籌碼，差距接近 3.2bb。')},
      {title:'最後把兩種結果放回同一筆決定',paragraphs:[
        'QQ 直接收池平均賺約 15.1bb，剩下約 66% 被跟，每次賺 18.7bb，加起來約 27.5bb。AT 直接收池多賺了一些，被跟的時候少賺了一些，加總也約 27.5bb。',
        'AJ 的算法一樣。對手約 41% 蓋牌，這一部分拿回約 18.1bb。剩下約 59% 被跟，平均每次虧 9.3bb，約扣掉 5.5bb。最後這一推還值 12.6bb。'
      ],chart:chart('全下 EV，棄牌和跟注兩種結果加權',()=>replies(r=>
        +(44.5*r.fold.share+r.call.share*(162.5*r.call.equity-59)).toFixed(2)),
        '金額從翻牌輪到 CO 決定時開始算。顯示到小數兩位，方便把兩筆收入核對回去。',null,'bb')},
      {title:'兩手全下都值 27.5bb，少推一次的代價也一樣嗎？',paragraphs:[
        '拿 QQ，過牌也約值 27.5bb。那兩張 Q 雖然擋掉對方一部分本來會棄牌的 KQ，自己如果過牌，同樣少碰到這些有機會反超的牌。對方拿 AJ，來一張 J 也還贏不了 QQ。',
        '換成 AT，雙方過牌，讓對方拿 AJ 免費看到一張 J，原本贏的牌就落後了。這手過牌約值 26.90bb，比全下少了約 0.63bb。不想直接全下，還可以打 33.4bb，EV 和全下差不到 0.001bb。',
        '再看 AJ。推進去約值 12.55bb，過牌也有 12.63bb。這點差距可能受收斂誤差影響。復盤如果只看自己放棄了一個能賺十幾個大盲的詐唬，很容易忘了過牌也能賺到幾乎一樣多。',
        'T87 上的 K♠️9♠️ 也能讓 BTN 棄掉約四成。多了雙頭順，被跟注時有約 35% equity，平均分回 56.8bb，比推進去的 59bb 少約 2.2bb。加上對手棄牌的部分，推一次值 16.76bb。這手牌被跟比 AJ 好得多，卻同樣不急著全下，因為過牌還有 16.86bb 的 EV。'
      ],chart:chart('同一手牌，全下比過牌多賺多少？',()=>
        samples.map(([name,combo])=>[name,margin(co,combo,'RAI','X')]),
        '拿 AT 過牌的代價比 QQ 大。先確認有沒有讓對手太容易免費看下一張，再決定要打 75% 底池還是全下。',null,'bb')},
    ],
    rule:'推完把牌分成兩群。對方蓋牌，拿現在的底池。對方跟注，拿最後底池乘權益，再扣這次投入。兩邊按發生機率加權，最後別忘了和自己過牌或小注的 EV 比。',
    transfer:'如果把 A♠️J🔷 換成 K♠️9♠️，兩手全下都能讓對手約四成的時候棄牌，還差在哪裡？',
    resolution:'K9 有雙頭順。被跟注時約 35% 權益，平均只虧約 2.2bb，因此推進去約值 16.76bb。過牌約值 16.86bb，兩個選擇只差約 0.10bb。比 AJ 更能承受被跟，過牌能保留的價值也更高。'
  });
}

export function outOfPositionLessons(){
  return [missedSets(),fourLead(),fourJam()];
}
