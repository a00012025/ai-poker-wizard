import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {answers,fixedReply} from './turn-responses.js';

const depths=[20,30,50];
const checked=id=>id+'-X';
const round=(n,d=2)=>+n.toFixed(d);
const pct=x=>Math.round(x*10000)/100;
const ends=ids=>[ids[0],ids[2]];
const byDepth=(ids,read)=>ids.map(id=>[nodes[id].depth+'bb',read(id)]);

// The older 30bb suffix -XB is a different price on this board.
function routes(board){
  const first=depths.map(d=>'c'+d+'-BTN-'+board);
  const bets=first.map((id,i)=>checked(id)+'-vs-R'+['1p1','1p15','1p2'][i]);
  const free=first.map(id=>id+'-X-X-9c'),paid=bets.map(id=>id+'-C-9c');
  return {bets,free,paid,delay:free.map(checked),barrel:paid.map(checked)};
}
const dry=routes('Ks7d2h'),mono=routes('Ks7s2s');
const overbet=dry.free[1]+'-vs-R7p1',large=dry.barrel[2]+'-vs-R10p6',second=mono.barrel[1]+'-vs-R4p4';

function lesson(combo,...ids){
  const nodeIds=[...new Set(ids)];
  return {tags:['Chip EV','20bb','30bb','50bb','BTN','BB','SRP','轉牌'],nodeIds,
    spectrum:nodeIds[0],focus:handClass(combo)};
}

const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const bet=(id,c)=>pct(1-suitDecision(id,c).freq[index(id,'X')]);
function gain(id,c,code){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,code)]-ev[index(id,'X')],3);
}

// Only the cards held by the actor are fixed. Weight every compatible
// opposing hand by its own reach, including the thin tail of check-backs.
function opponent(id,held){
  const other=jointDeal(id).find(r=>r.pos!==nodes[id].actor);
  return legalReplies(held,other.rows);
}
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const share=(rows,keep)=>pct(mass(rows.filter(keep))/mass(rows));
const pair=rank=>r=>r.key.includes(rank)&&!/[K972]/.test(r.key.replace(rank,''));
const paths=(ids,hand,read)=>ids.map((id,i)=>[(i?'小注':'雙過')+' '+hand,read(id)]);

function againstTopPair(hero){
  const call=index(large,'C'),loneKing=pair('K');
  const rows=answers(large,hero).filter(r=>loneKing({key:handClass(r.combo)}));
  const rates=showdownRates(nodes[large].board,hero,rows.map(r=>r.combo));
  const paid=rows.map(r=>r.reach*r.freq[call]);
  return pct(paid.reduce((s,w,i)=>s+w*rates[i],0)/paid.reduce((s,w)=>s+w,0));
}

function spr(id,wager=0){
  const {pot,seats}=planReplay(nodes[id]).steps.at(-1);
  const behind=seats.find(s=>s.name===nodes[id].actor).behind;
  return round((behind-wager)/(pot+2*wager));
}

export const kingTurnLessons=[
  {
    id:'king-turn-eight',title:'大盲拿 T8 聽兩頭，什麼時候可以直接打超池？',
    aim:'從彩虹面雙過與小注被跟的差別，判斷哪一手聽牌適合領打。',
    ...lesson('Th8c',dry.free[1],...dry.free,...dry.paid,...dry.bets,...mono.free,...mono.paid,...mono.bets,overbet),
    holding:'Th8c',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 T❤️8☘️ 跟注。翻牌 K♠️7🔷2❤️，BB 過牌。先看 BTN 過牌，再看 BTN 打 1.15bb、BB 跟注。兩次轉牌都是 9☘️。',
    question:'河牌來 6 或 J 都能成順。兩條線上，BB 這手牌直接看到攤牌的權益都在 28% 左右，為什麼只有一條線積極下注？',
    feedback:'先看 BTN 的強 K 都走哪條路，再看弱牌裡有多少手雖然領先 T high，面對大注卻很難跟注。光數自己還有幾張牌能贏，少算了現在就能拿到底池的機會。',
    sections:[
      {title:'同一組 T8，翻牌有沒有跟注，差別很大',followCombo:'Th8c',paragraphs:[
        '翻牌雙過，底池還是 5.7bb。這組 T8 幾乎都打超過一個底池，光是 7.1bb 就占 94.6%。翻牌跟注小注，底池來到 8bb，反而幾乎都過。',
        '圖上前兩列假設不再放錢，直接發完河牌。後兩列才是 BB 現在下注的比例。跟注小注後，除了全下只開放打 1.6bb 和 4bb，不能推算這條線如果也打超池值多少。',
      ],chart:chart('T❤️8☘️ 在 9☘️ 的攤牌權益與主動下注頻率',()=>{
        const ids=[dry.free[1],dry.paid[1]];
        return [...paths(ids,'權益',id=>pct(suitDecision(id,'Th8c').equity)),
          ...paths(ids,'下注',id=>bet(id,'Th8c'))];
      },'在兩人都沒下注的那條線，BB 整體只打約 37%。T8 是特別適合挑出來打的牌，不能把它的頻率套到所有沒中的牌。',[null,null,'raise','raise'])},
      {title:'先別為了等一張 9 就在翻牌跟注',paragraphs:[
        '回到 K♠️7🔷2❤️。T❤️8☘️ 要連中兩張才有順子，連後門花都沒有。面對 1.15bb，它有 94.5% 直接棄牌，跟注只有 4.1%，其餘拿去加注。',
        '20、30、50bb，BTN 依序開 2、2.1、2.3bb，翻牌最常打的都是約 20% 底池，分別是 1.1、1.15、1.2bb。這個尺寸的使用率從約 86%、80% 降到 57%，50bb 還有約 38% 打 33% 底池。',
        '50bb 這手牌翻前只留了 76%，再乘上面對小注的跟注率，轉牌留下約 0.224 組。這還沒算 BTN 選小注、下一張又剛好是 9☘️ 的機會。',
        '若翻牌雙過，這手牌三桌轉牌都打。打多大才有差。20bb 只有約一半打超池，30bb 和 50bb 則至少有 98%。',
      ],chart:chart('翻牌面對 20% 底池，BB 拿 T❤️8☘️ 的跟注率',()=>byDepth(dry.bets,id=>rate(id,'Th8c','C')),
        '跟注小注後，這手牌三桌轉牌都至少過 99%。深碼多了一些翻牌跟注，轉牌主動下注的意願卻沒有隨之增加。','call')},
      {title:'翻牌過回來，哪些領先 T 高的牌還在？',paragraphs:[
        '固定 30bb，扣掉公共牌和 BB 手上的 T❤️8☘️，把 BTN 每組牌沿路走到這裡的比例加總。雙過後剩 52.90 組，小注後有 403.09 組。各自除以自己的總數，才知道每次面對的範圍長什麼樣子。',
        '雙過後，光 Q high 就超過兩成。像 Q🔷8🔷 現在贏我們，河牌發 8 也還是它贏。它面對 7.1bb 每次都棄牌。原本大多數河牌得輸掉的底池，現在直接拿到了。反過來，對上 K🔷J🔷，連原先期待的四張 J 都被拿走一張。',
        '圖裡的強牌只數 AA、AK、KQ、KJ。雙過後還有約 0.166 組，很多組合走到這裡的比例連 0.5% 都不到，這裡全部算進去。這四種牌雖少，對手還可以慢打暗三條，也可能剛中兩對。',
      ],chart:chart('BB 拿 T❤️8☘️，兩群牌各占 BTN 範圍多少？',()=>{
        const groups=[dry.free[1],dry.paid[1]].map(id=>opponent(id,'Th8c'));
        return [...paths(groups,'Q high',rows=>share(rows,r=>r.key[0]==='Q'&&!'Q972'.includes(r.key[1]))),
          ...paths(groups,'強牌',rows=>share(rows,r=>['AA','AK','KQ','KJ'].includes(r.key.slice(0,2))))];
      },'小注後，Q 高的組合數其實更多。可是跟它一起下注的好牌也多了，Q high 在整體範圍的占比反而只剩一半左右。',null,'%',1)},
      {title:'超池下注要搭配哪一類價值牌？',paragraphs:[
        '只看雙過這一桌。BB 拿 K☘️T❤️ 可以向更弱的 K、9 和口袋對收費。要是所有詐唬被跟注就輸，打 7.1bb 搶 5.7bb，得讓對手棄掉約 55% 才打平。就算所有 Q high 都棄牌也遠遠不夠。',
        '換 T❤️8☘️ 來搭配，對手用一對抓詐，即使抓到詐唬，也還有機會被反超。剛才算的 55% 只適用於被跟必輸又不再下注的假設，還沒拿過牌的收益來比較。',
        '例如對上 6♠️6☘️，能成順的 6 只剩兩張，但還有四張 J、三張 T 和三張 8，合計 12 張能贏。換成 Q♠️Q❤️，T 和 8 都沒用了，只剩八張順子牌。',
        '9♠️8❤️ 本來就贏 Q high。打掉這批高牌，留下來的對手反而更常領先你。換成 6♠️4♠️，打掉 Q high 的好處大，但一旦被跟，最後一張河牌也湊不出順子或同花。這兩手都不適合照著 T8 打超池。',
      ],chart:chart('30bb 雙過後，打 7.1bb 比過牌多賺多少？',()=>['KcTh','Th8c','9s8h','6s4s'].map(c=>
        [boardText(c),gain(dry.free[1],c,'R7.1')]),
        'T8 打 4.75bb 和 7.1bb 的 EV 只差約 0.002bb，可能有收斂誤差。真正值得學的是打出去相對過牌有明顯收益，別把尺寸排得太死。',null,'bb'),
        riverStudy:{board:nodes[dry.free[1]].board,seats:['BB','BTN'],hands:[['Th8c','KcTh'],['Qd8d','QhJs','6s6c']],initial:'Td'}},
      {title:'改成三張黑桃，先確定 T8 怎麼來到轉牌',paragraphs:[
        '翻牌換成 K♠️7♠️2♠️。30bb 面對同樣的 1.15bb，T❤️8☘️ 這次沒有跟注。雙過後仍看得到它，但要研究跟過小注的牌，就改拿有同花聽牌的 T♠️8☘️，翻牌有 66.1% 跟注。',
        'T♠️8☘️ 在 20、30、50bb 雙過後，轉牌出手率依序是 53.5%、99.8%、75%，每桌都比跟注小注後更常打。30bb 這次最常打 4.75bb，已經不到一個池。',
        '手上有 T♠️ 能蓋過小黑桃，卻不能把 6♠️ 和 J♠️ 一律當作乾淨的順子牌，對手拿 Q♠️ 就能做出更大同花。',
      ],chart:chart('同花面跟過小注，T♠️8☘️ 在 9☘️ 的主動下注頻率',()=>byDepth(mono.paid,id=>bet(id,'Ts8c')),
        '30bb 反而比兩旁常打，但打 1.6bb 或 4bb 和過牌的 EV 差都不到 0.01bb。別把這個高點當成 30bb 就得多打的理由。','raise','%',0)},
      {title:'回到彩虹面，大盲打超池，Q high 反而比 66 常跟？',paragraphs:[
        '先站到 BTN 這邊。Q🔷8🔷 每次都棄牌，換成 Q❤️J♠️ 卻有九成多會跟。再拿一手已經成對的 6♠️6☘️，同樣面對 7.1bb，怎麼反而只跟約 8%？',
        '先讓大盲拿剛才的 T❤️8☘️，發一張 T🔷。大盲雖然中了一對，卻幫 QJ 做成 K high 順。換成 66 就得把整池讓給那對 T。數完 44 張，QJ 反而比 66 多贏兩張。',
        '如果大盲這次拿 K☘️T❤️ 打價值，QJ 還有三張 T 能贏，66 只剩兩張 6。這能解釋為什麼一手還沒成對的牌有資格考慮跟注。至於頻率，QJ 跟注比棄牌少約 0.004bb，66 也只少約 0.01bb，都很接近打平，可能受收斂影響。',
        '把 BTN 全部手牌放回去，固定 BB 的 T❤️8☘️，這筆超池約有 53% 能直接收下，被跟還有約 23% 攤牌勝率。所以下次看到對手有很多 Q high，可以再問一步，裡面有幾手像 Q8，有幾手像 QJ？',
        'T❤️8☘️ 遇上 6🔷6☘️，只剩兩張 6 和四張 J 能成順，卻還有三張 T、三張 8 中一對也能贏，合計十二張。換成 Q♠️Q❤️，八張補順的牌都在，中一對卻贏不了。對方拿走兩張能成順的牌，反而讓 T8 多贏四張河牌。',
      ],chart:chart('30bb 翻牌雙過，BTN 面對 7.1bb 的平跟率',()=>['Qd8d','QhJs','6s6c','QsQh'].map(c=>[
        boardText(c),rate(overbet,c,'C')
      ]),'每手牌都面對 BB 整個超池下注範圍。指定 T8 和 KT 是為了逐張看河牌，這兩手還不能代表 BB 所有詐唬和價值牌。','call','%',0)},
    ],
    rule:'想用聽牌打大，先找會被施壓的領先牌，再挑被跟後還有出路、過牌又不容易贏的組合。',
    transfer:'30bb，翻牌 K♠️7🔷2❤️ 雙過，轉牌 9☘️。你拿 T❤️8☘️，遇上 BTN 的 6🔷6☘️ 和 Q♠️Q❤️，哪一手拿走兩張能補順的牌，反而讓你多贏四張河牌？',
    resolution:'對上 66，只剩兩張 6 和四張 J 能成順，但三張 T、三張 8 中對也能贏，合計十二張。對上 QQ，八張補順的牌都在，中對卻不夠大，只贏八張。數完聽牌，還要看兩張底牌有沒有機會靠中對反超。',
  },
  {
    id:'king-turn-value',title:'20bb 慢打 77、快打 K3，50bb 為什麼反過來？',
    aim:'從 SPR 和對手願意跟注的牌，判斷拿暗三條能打幾街價值注。',
    ...lesson('7h7c',dry.barrel[2],...dry.barrel,...dry.delay,...dry.paid,...dry.free,large),
    focusByNode:Object.fromEntries([...dry.paid,...dry.free,large].map(id=>[id,'K4o'])),
    holding:'7h7c',
    intro:'BTN 開池，BB 跟注。翻牌 K♠️7🔷2❤️，BB 過牌跟了約 20% 底池。轉牌 9☘️，BB 再過。現在換到 BTN，分別拿 7❤️7☘️ 和 K☘️3☘️。',
    question:'兩手牌都想跟比較差的牌收費。哪一手可以先讓對手免費看河牌，哪一手更需要趁現在收？',
    feedback:'先看 20bb，暗三條幾乎全過，最弱的頂對反而都打。到了 50bb，兩手的分工剛好對調。要理解這個變化，得把河牌還剩多少錢，以及對方有哪些牌能跟注，一起算進來。',
    sections:[
      {title:'碼量變深，兩手牌的攤牌權益都沒掉',followCombo:'7h7c',paragraphs:[
        '20bb 開到 2bb、翻牌打 1.1bb。50bb 開到 2.3bb、翻牌打 1.2bb。兩桌 BB 都跟進去，到了轉牌幾乎整個範圍都過牌，留給 BTN 決定要不要再打。',
        '7❤️7☘️ 的權益從 97.6% 到 97.9%，K☘️3☘️ 從 82.2% 到 83.6%。如果只問一路過到攤牌能贏多少，找不到弱 K 停下來的理由。',
        '這裡的 K3 是最小的一對 K。K2 已經兩對，K4 的 4 在轉牌還能當最後一張踢腳贏你。河牌再多一張公共牌，這張 4 就不一定用得上了。要靠一對 K 拿到價值，大多得讓 9、7 或口袋對跟注。',
      ],chart:chart('翻牌小注被跟後，BTN 在 9☘️ 的過牌率',()=>['7h7c','Kc3c'].flatMap(c=>
        ends(dry.barrel).map(id=>[nodes[id].depth+'bb '+handClass(c),rate(id,c,'X')])),
        '每列只看指定的那組花色。30bb 正好是個反例，77 過 16.2%、K3 過 28.1%。兩手都還常下注，沒有哪一手非慢打不可。','call')},
      {title:'轉牌過牌，河牌要打多大才能打完？',paragraphs:[
        '把有效剩餘籌碼除以底池就是 SPR。如果現在 check back，這個倍數也告訴你，河牌要一次打光還得下幾倍池。20bb 這桌剩 16.9bb，底池 7.7bb。50bb 剩 46.5bb，底池只長到 8.5bb。',
        '試算兩筆下注都被跟的情況。20bb 打 6.4bb，河牌剩 10.5bb，底池 20.5bb。50bb 即使打到 10.6bb，河牌還剩 35.9bb，底池 29.7bb。',
        '深碼過一街，最強的牌就少了一次把底池造大的機會。弱 K 比較怕的是現在多放一筆，到了河牌還有一個大注要面對，偏偏能在大底池裡繼續跟注的 K 幾乎都贏自己。',
      ],chart:chart('轉牌 check back，或下注被跟後的河牌 SPR',()=>[
        ...byDepth(dry.barrel,id=>spr(id)),['20 打 6.4',spr(dry.barrel[0],6.4)],['50 打 10.6',spr(dry.barrel[2],10.6)],
      ],'前三列假設雙方過牌，後兩列用解裡實際有的尺寸試算。20bb 過牌也還剩兩倍多池，慢打得有別的好處，不能只說淺碼隨時能打完。',null,'倍')},
      {title:'拿走兩張 7，少掉哪些能跟注的對子？',paragraphs:[
        '20bb，BB 跟過小注的牌裡有 T♠️7❤️、8♠️7❤️、Q♠️7☘️。拿 K☘️3☘️ 時這些牌都在，可是拿 7❤️7☘️ 時，桌上又已經有一張 7🔷，對手只剩 7♠️ 能配。',
        'K3 現在能找這些 7 收費。如果免費發出一張 Q，Q7 反超，T7 也多了一張高於 7 的公共牌要擔心。手上是暗三條，這張 Q 卻可能剛好讓一手 Q high 改善到願意跟注。',
        '到了 50bb，改問能不能連續兩街向一對 K 收費。BB 範圍內還有 K❤️3🔷、K🔷4❤️ 這些頂對。77 沒拿走任何 K，K3 卻擋住一張，對上這兩手也只能一手平分、一手落後。',
      ],chart:chart('扣掉 BTN 兩張牌，BB 剛好一對的占比',()=>{
        const targets=(id,r)=>['Kc3c','7h7c'].map(c=>[handClass(c)+' 對 '+r,share(opponent(id,c),pair(r))]);
        return [...targets(dry.barrel[0],'7'),...targets(dry.barrel[2],'K')];
      },'前兩列數 20bb 的一對 7，後兩列數 50bb 的一對 K。這些是已跟翻牌、轉牌過牌的候選組合，對手願意再跟幾街，還取決於你打多大。',null,'%',0),
        riverStudy:{board:nodes[dry.barrel[2]].board,seats:['BTN','BB'],hands:[['Kc3c','KcQc','7h7c'],['Kd4h','Kh3d','Ah9h']],initial:'Qh'}},
      {title:'固定打八成三，直接看打錯要付多少',paragraphs:[
        '20bb 打 6.4bb，50bb 打 7.05bb，兩個價格都約八成三池。各自拿下注的 EV 減掉同一手牌在同一桌過牌的 EV。正數代表多打這一筆有利。',
        '拿 77，20bb 硬打這個價格少了半個大盲以上，50bb 卻多賺約四分之一個大盲。深碼時常打到 10.6bb，但光是把過牌換成 7.05bb，就能看見先把底池造大的價值。',
        'K3 的變化方向相反。再把 50bb 手上的 3☘️ 換成 Q☘️，同樣打 7.05bb，相對過牌又多約 0.23bb。KQ 還有機會向 KJ、KT 收費，不必拿到一對 K 就想著控制底池。',
      ],chart:chart('打約八成三池，相對過牌的 EV 差',()=>['7h7c','Kc3c'].flatMap(c=>
        ends(dry.barrel).map((id,i)=>[nodes[id].depth+'bb '+handClass(c),gain(id,c,i?'R7.05':'R6.4')])),
        '判斷弱頂對能不能打，先找一組更弱的頂對，再試著找願意跟的中對。兩邊都找不到時，權益再高也要想想過牌能保留多少價值。',null,'bb',0)},
      {title:'最大的暗三條反而更值得等',paragraphs:[
        '30bb 改拿 K❤️K🔷。翻牌打 1.15bb 被跟，轉牌有 92.2% 過牌。公共牌一張 K，自己再拿兩張，對手只能用 K☘️ 組成頂對。手上換成 77，三張 K 都還在。',
        '同樣是 K❤️K🔷，若翻牌已經雙過，BB 轉牌再過，BTN 在三種深度都幾乎全打。30bb 此時底池還是 5.7bb，再過牌就只剩河牌一次下注機會。',
        '50bb 要特別留意，這組 KK 在翻牌只過 2.2%。圖裡的 100% 是已經走到 delayed c-bet 這一步才算的，不能回頭說翻牌就該等。',
      ],chart:chart('K❤️K🔷 翻牌雙過或打小注被跟，轉牌下注頻率',()=>[
        ...dry.delay.map(id=>[nodes[id].depth+' 雙過',bet(id,'KhKd')]),['30 小注',bet(dry.barrel[1],'KhKd')],
      ],'先看 30bb 兩列。兩次都拿 KK，擋掉的 K 一樣多。翻牌先打過一注被跟，和翻牌雙方過牌，轉牌的下注頻率卻很不同。只看阻擋牌，還決定不了哪一手適合慢打。','raise')},
      {title:'50bb，大盲拿 K4 願意跟大注，BTN 拿 K3 能向他拿價值嗎？',paragraphs:[
        '拿 50bb 那桌的 10.6bb 來看。BB 拿 K🔷4❤️ 有 99.9% 平跟，K❤️3🔷 也有 99.8%。它們願意跟注，接下來才是 BTN 自己拿什麼牌的問題。',
        '在前面那張河牌圖選 K☘️3☘️ 對 K🔷4❤️。只要發一張 Q，兩家最好的五張牌都是一對 K 加 Q、9、7。河牌補到 3，我們兩對贏。補到 4，換對手贏。其他 38 張全都平分。轉牌明明輸踢腳，算上平分後，你剛好能拿回一半底池。',
        '換成 K☘️Q☘️，對這手 K4 除了三張 4，其他 41 張都能拿走整池。再把對方換成所有會跟 10.6bb 的一對 K，弱 K 只能分到約四成，KQ 卻能分到九成多。暗三條 77 更是一張都不怕。',
        '原解 K☘️3☘️ 沒打這個價格。把它放進來試算，正好可以看出為什麼弱 K 有攤牌價值，卻未必適合跟 77 一起打大。看見 BB 願意拿小 K 跟大注，要先確認自己的踢腳到了河牌還算不算數。',
      ],chart:chart('只看 BB 平跟 10.6bb 的一對 K，BTN 有多少攤牌權益？',()=>['Kc3c','KcQc','7h7c'].map(c=>[
        boardText(c),againstTopPair(c)
      ]),'每次都扣掉 BTN 的兩張牌，再按 BB 每手牌的平跟比例加權。只算剛好一對 K 的牌，像 K9、K7 這些兩對另計。')},
    ],
    rule:'慢打前先數自己擋掉幾手願意跟注的牌，再算留到河牌要下幾倍池。兩件事可能指向不同方向。',
    transfer:'50bb 這桌，假如大盲會拿 K4 跟 10.6bb，你把 K3 換成 KQ，多了哪些能拿價值的河牌？',
    resolution:'原本 38 張平分的河牌，換成 KQ 之後全都獨贏。這是彩虹翻牌、大盲跟了小注的例子。若翻牌有三張黑桃，還得看雙方的黑桃有多大，不能照搬這 38 張。',
  },
  {
    id:'king-turn-spade',title:'同花面第二槍，為什麼中對常打，TT 卻常過？',
    aim:'比較一對碰上不同同花聽牌的勝算，找出值得用小注保護的牌。',
    ...lesson('ThTd',mono.barrel[1],...mono.barrel,...mono.delay,...dry.barrel,...mono.bets,second),
    replayFrom:mono.delay[1],holding:'ThTd',
    focusByNode:Object.fromEntries([...mono.bets,second].map(id=>[id,'QJo'])),
    intro:'30bb，BTN 拿 T❤️T🔷 開到 2.1bb，BB 跟注。翻牌 K♠️7♠️2♠️，BB 過牌。先看 BTN 過牌，再換成 BTN 打 1.15bb 被跟。轉牌 9☘️，BB 再過。',
    question:'BTN 拿 T❤️T🔷 或 9🔷6🔷，兩手都沒有黑桃。翻牌小注被跟後，哪一手更需要趁現在收費？',
    feedback:'TT 攤牌權益比較高，兩條線都是如此。可是翻牌小注被跟後，積極下注的反而是剛拿到中對的 96。先看對方留下哪些聽牌，再看免費發河牌對這兩手各有什麼影響。',
    sections:[
      {title:'先分清楚，這是第一筆還是第二筆下注',followCombo:'ThTd',paragraphs:[
        '翻牌雙過，轉牌底池 5.7bb。TT 最常打 3.15bb，96 多半過。翻牌小注被跟，轉牌底池 8bb，TT 開始常過，96 卻有 84.5% 打 2.65bb。',
        '同樣面對 BB 過牌，TT 的攤牌權益從 73.4% 降到 58.3%，96 從 69.1% 降到 56.1%。兩手都變得比較難贏，下注頻率卻往相反方向走。',
        '留意 96 真正選的價格。底池變大了，它打的金額反而比前一桌 TT 小。想向更弱的牌收費，可以先找一對 7 願意跟注的尺寸。想讓頂對難以跟注，這個尺寸就可能太小。',
      ],chart:chart('30bb 同花面，兩手無黑桃的轉牌下注頻率',()=>['ThTd','9d6d'].flatMap(c=>
        paths([mono.delay[1],mono.barrel[1]],handClass(c),id=>bet(id,c))),
        '先沿著同一手牌讀兩列，才看得見翻牌行動的影響。若把兩條線合併，兩手都可能看起來有打有過，實戰卻完全不知道該在哪裡打。','raise','%',0)},
      {title:'跟過小注，BB 少掉多少無黑桃的散牌？',paragraphs:[
        '固定 BTN 拿 T❤️T🔷，把 BB 轉牌過牌後的範圍分兩群來看。第一群沒中對、沒有口袋對也沒有黑桃，第二群剛好有一張黑桃，包含已經中對的牌。兩群加起來不會是全部。',
        '翻牌雙過後，第一群超過三分之一。像 A☘️6🔷，免費看河牌還能靠三張 A 反超。若大盲翻牌已經跟過一注，這類牌就少了很多。反而像 Q♠️J❤️ 這種能追同花、順子又有兩張高牌的組合仍在。',
        '小注線的單張黑桃接近一半。這些牌未必怕你再打一筆。要估算讓對手棄牌值多少，除了問他有沒有機會反超，也得問有機會反超的那群人會不會願意繼續。',
      ],chart:chart('拿 T❤️T🔷，這兩群牌占 BB 過牌範圍多少？',()=>{
        const groups=[mono.delay[1],mono.barrel[1]].map(id=>opponent(id,'ThTd'));
        return [
          ...paths(groups,'散牌',rows=>share(rows,r=>r.key[0]!==r.key[1]&&!/[K972s]/.test(r.combo))),
          ...paths(groups,'單黑桃',rows=>share(rows,r=>(r.combo[1]==='s')!==(r.combo[3]==='s'))),
        ];
      },'圖裡每一列的分母都扣掉 T❤️ 和 T🔷，也算進低頻跟注。這張轉牌沒補花，單張黑桃還要再等一張，手上有兩張黑桃的牌則從翻牌就已經成花。',null,'%',0)},
      {title:'把一張 T 換成黑桃，看哪幾張河牌真的翻盤',paragraphs:[
        '先讓 BB 拿 K🔷4♠️。T❤️T🔷 只有 T☘️ 能贏，發 T♠️ 雖然中暗三條，對手卻成花。改成 T♠️T❤️，兩張沒出現的 T 都能贏，剩下的八張黑桃也都能蓋過 4♠️。',
        '換 BB 拿 Q♠️J❤️，結果完全不同。拿 T❤️T🔷 時會輸給九張黑桃、五張非黑桃的 Q 或 J，還有一張 T☘️ 讓對手湊成 9 到 K 的順子。一共輸十五張。',
        '手上多拿 T♠️，雖然河牌少了一張黑桃，卻把 T🔷 放回去讓對手成順。還是輸十五張。這次你的黑桃比對手小，黑桃來了也拿不到底池。',
      ],chart:chart('固定兩人底牌，44 張河牌中 TT 能贏多少？',()=>['Kd4s','QsJh'].flatMap(other=>
        ['ThTd','TsTh'].map(c=>[(c.includes('s')?'有':'無')+'♠️ 對 '+boardText(other),
          pct(showdownRates(nodes[mono.barrel[1]].board,c,[other])[0])])),
        '這兩組對手牌在實際跟注線都有出現。對頂對加小黑桃，手上的 T♠️ 多救回九張河牌。對更大的同花聽牌加卡順，兩手 TT 同樣贏 29 張。',null,'%',0),
        riverStudy:{board:nodes[mono.barrel[1]].board,seats:['BTN','BB'],hands:[['ThTd','TsTh','9d6d'],['Kd4s','QsJh']],initial:'Tc'}},
      {title:'哪些河牌會讓 96 落後，TT 卻還領先？',paragraphs:[
        '回到兩手都沒有黑桃的比較。BB 拿 J❤️T♠️ 時，河牌一張 T 就能靠一對贏 96。對 TT 卻沒有這種好處，還少了兩張 T 能發。算完全部河牌，96 贏 24 張，TT 贏 27 張。',
        '96 也沒擋到 BB 的 T🔷5♠️、T❤️5♠️。對手若棄牌，放棄了追花跟中 T 的機會。若願意跟注小注，96 對這兩手還有 75% 權益。這樣的牌才是小注能爭取的對象。',
        '但 2.65bb 和過牌的 EV 差，兩手都不到 0.01bb。這種接近無差異的地方，混合頻率和 EV 排序可能受收斂影響。把小注改成 6.65bb，代價就大得多。',
      ],chart:chart('翻牌小注被跟，轉牌改打不同價格比過牌多賺多少？',()=>['ThTd','9d6d'].flatMap(c=>
        ['2.65','6.65'].map(s=>[handClass(c)+' 打 '+s,gain(mono.barrel[1],c,'R'+s)])),
        '兩手打大都比過牌少約 0.35bb。96 雖然很常出手，實戰若只準備了 80% 底池這個尺寸，寧可過牌，也不要照抄小注的頻率。',null,'bb')},
      {title:'實戰先檢查花色，再套用碼量的調整',paragraphs:[
        '把翻牌改回 K♠️7🔷2❤️，仍是 30bb 打 1.15bb 被跟，9☘️ 之後 BB 過牌。這時 T❤️T🔷 反而有 87.6% 再打，9🔷6🔷 只剩 24.4%。拿掉同花聽牌，兩手的順序又換回來了。',
        '回到三張黑桃。20bb、50bb，翻牌雙過後，TT 轉牌都打九成以上。跟過小注那條線則連三成都不到。各桌翻牌小注仍是約 20% 底池，從 1.1bb 到 1.2bb。',
        '拿 50bb 再做一次對照。雙過後，TT 打 93.6%、96 只打 6.6%。小注被跟後，TT 降到 9.2%，96 卻有 71.3% 出手，最常打的還是 33% 底池。兩個深度都看得到這個反轉，實戰可以先把兩條線分清楚。',
      ],chart:chart('同花面 T❤️T🔷 的轉牌下注頻率',()=>[
        ...mono.barrel.map(id=>[nodes[id].depth+' 小注',bet(id,'ThTd')]),
        ...ends(mono.delay).map(id=>[nodes[id].depth+' 雙過',bet(id,'ThTd')]),
      ],
        '圖裡只追沒有黑桃的 TT。若改拿 T♠️T❤️，小注被跟後，30bb 和 50bb 都有約 42% 再打。只要換掉一張牌，兩種碼量的差距就小多了。','raise','%',1)},
      {title:'同一張 T♠️，還會改變你被推以後能不能跟',paragraphs:[
        '回到 30bb，底池 8bb。現在改看另一個尺寸，BTN 打 4.4bb。前面提到的 T🔷5♠️、T❤️5♠️ 這次都會棄牌，Q♠️J❤️ 卻跟了將近 99%。同樣有一張黑桃，對手願意跟注的尺寸很不一樣。',
        '更麻煩的是 J❤️T♠️，除了同花聽牌，8 和 Q 都能做成順子。它有約 62% 直接推。BTN 手上如果有 T♠️，這手牌當然就不會出現。自己多了同花聽牌的機會，也跟著擋掉一些對方能拿來推的聽牌。',
        '現在還要補 22.35bb，跟完總池 61.5bb，至少要拿回 36.34%。用 BB 每一手推的比例加權，沒黑桃的 TT 只有約 23%，帶 T♠️ 那手卻接近打平。兩者只差一張黑桃，跟注相對棄牌的損失就從約 8bb 縮到 0.20bb。',
        '注意這裡的價格。T❤️T🔷 只有 0.5% 打 4.4bb，9🔷6🔷 只有 2.7%。原先最常拿 96 打的是 2.65bb。判斷小注被加注能不能跟，要用那個尺寸下的回應重新算。',
      ],chart:chart('面對 BB 過牌全下，BTN 的勝率離跟注門檻多遠？',()=>{
        const {pot,seats}=planReplay(nodes[mono.barrel[1]]).steps.at(-1);
        const left=seats.find(s=>s.name==='BTN').behind;
        const hands=['9d6d','ThTd','TsTh'].map(c=>[boardText(c),pct(fixedReply(second,c).actions.find(a=>a.code==='RAI').equity)]);
        return [...hands,['跟注門檻',pct((left-4.4)/(pot+2*left))]];
      },'這裡只算 BB 直接推完的牌。加到 9.95bb、13.65bb 都還有後手，價格和留下來的牌也會不同。',['jam','jam','jam','call'])},
    ],
    rule:'有一張黑桃，先看對手的黑桃比你大還是小。能不能拿到價值，取決於哪些落後的牌還願意跟注這個尺寸。',
    transfer:'把河牌分成黑桃、非黑桃的高張和其餘牌。對著對手一手頂對、一手高黑桃聽牌分別算，別把同一張河牌同時計入成花和成順的張數。',
    resolution:'96 比 TT 更需要防一些免費反超的河牌，所以會出現小額下注的機會。當價格大到弱牌很難參與，兩手都得重新衡量下注還能留下什麼。',
  },
];
