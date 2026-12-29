import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {fixedReply} from './turn-responses.js';

const aces=['hj-Ad6s2h','hj3-Ad6s2h'];
const low=['hj-7d6c5c','hj3-7d6c5c'];
const checked=id=>id+'-X';
const bothCheck=flop=>flop+'-X-X-9c';
const called=id=>id+'-C-9c';
const aceBets=['hj-Ad6s2h-X-vs-R1p35','hj3-Ad6s2h-X-vs-R1p5'];
const lowBets=['hj-7d6c5c-X-vs-R2p2','hj3-7d6c5c-X-vs-R3p8'];
const first=aces.map(bothCheck),barrels=aceBets.map(called).map(checked);
const leads=lowBets.map(called),behind=leads.map(checked);
const half=first[1]+'-vs-R7p55',shove=leads[1]+'-vs-RAI',quarter=behind[1]+'-vs-R5p7';
const round=(n,d=2)=>+n.toFixed(d);
const pct=n=>Math.round(n*10000)/100;
const potName=i=>i?'3bet':'平跟';
const compare=(ids,label,read)=>ids.map((id,i)=>[potName(i)+' '+label,read(id)]);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,combo,code)=>pct(suitDecision(id,combo).freq[index(id,code)]);
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const share=(rows,keep)=>pct(mass(rows.filter(keep))/mass(rows));
const clubs=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const straight=r=>!clubs(r)&&(r.combo.includes('8')||r.combo[0]+r.combo[2]==='43');
const set=r=>r.combo[0]===r.combo[2]&&'7659'.includes(r.combo[0]);

function lesson(combo,...nodeIds){
  return {nodeIds,spectrum:nodeIds[0],focus:handClass(combo)};
}

function gain(id,combo,code){
  const {ev}=suitDecision(id,combo);
  return round(ev[index(id,code)]-ev[index(id,'X')],3);
}

// The seat does not always face an action. In particular, compare HJ
// immediately before and after checking without switching the range to BTN.
function range(id,seat,held){
  return legalReplies(held,jointDeal(id).find(r=>r.pos===seat).rows);
}

function foldAndEquity(id,cards){
  return cards.flatMap(c=>{
    const {fold,call}=fixedReply(id,c);
    return [[boardText(c)+' 對手棄',pct(fold.share)],[boardText(c)+' 被跟後',pct(call.equity)]];
  });
}

function price(id){
  const {seats,pot}=planReplay(nodes[id]).steps.at(-1);
  return {pot,left:seats.find(s=>s.name===nodes[id].actor).behind};
}

function shoveMix(){
  const id=leads[1],jam=index(id,'RAI');
  const groups=['單梅花散牌','順子','暗三條','一對或兩對','同花以上'];
  const counts=groups.map(()=>0);
  for(const hand of suitDecisions(id)){
    const c=hand.combo;
    const unpaired=c[0]!==c[2]&&!/[56789]/.test(c)&&c.includes('c');
    const group=clubs(hand)?4:straight(hand)?1:set(hand)?2:unpaired?0:3;
    counts[group]+=hand.reach*hand.freq[jam];
  }
  return groups.map((name,i)=>[name,round(counts[i])]);
}

// All 44 rivers are equally likely for a fixed pair of live hands. The
// contribution of each group uses the entire compatible range as denominator.
function flushLosses(id){
  const hero='Kc7c',rows=range(id,'HJ',hero);
  const odds=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  const total=mass(rows);
  const cost=keep=>round(100*rows.reduce((s,r,i)=>s+(keep(r)?r.reach*(1-odds[i]):0),0)/total);
  return {higher:cost(r=>clubs(r)&&r.combo.includes('Ac')),set:cost(set)};
}

export const hijackTurnLessons=[
  {
    id:'hijack-turn-queen-high',title:'HJ 轉牌下注率都約 33%，怎麼拿 Q🔷T🔷 過牌的比例會從 0.8% 跳到 99%？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','轉牌','delayed c-bet'],
    ...lesson('QdTd',first[1],first[0],...aces,...aces.map(checked),...first.map(checked),
      ...aceBets,...aceBets.map(called),...barrels,half),
    focusByNode:{[checked(aces[1])]:'KK',[checked(first[1])]:'KK',[called(aceBets[1])]:'87s',[barrels[1]]:'KK',[half]:'KK'},
    intro:'8 人桌 30bb，HJ 開到 2.1bb，BTN 一桌平跟，另一桌加到 6.3bb，HJ 跟。兩桌都是單挑，翻牌 A🔷6♠️2❤️，雙方過牌。轉牌 9☘️，又輪到 HJ。',
    question:'同一張轉牌，HJ 整體過牌率相差不到 1%。手上拿 Q🔷T🔷，能不能也用同樣的打法？',
    feedback:'BTN 平跟那桌，HJ 拿這手牌只過 0.8%。換成 3bet 底池，過牌率跳到 99%。兩邊都錯過後門花，也都不可能靠一張河牌成順。先回頭看，剛才 check back 的 BTN 手上還有什麼。',
    sections:[
      {title:'先分開看整個範圍和手上這一組牌',followCombo:'QdTd',paragraphs:[
        '下文的平跟和 3bet 都指 BTN 翻前的選擇。平跟後底池 6.7bb，兩家各剩 27.9bb。3bet 被跟，底池 15.1bb，各剩 23.7bb。兩桌翻牌都沒再放錢。',
        '平跟那桌，HJ 拿 Q🔷T🔷 最常打的是 8.4bb，已經超過一個底池。假設被跟就一定輸，而且後面不再下注，要對手棄掉 8.4 除以 15.1，也就是約 56%，才剛好打平。',
        '這個試算能提醒你，光知道對手有一些 K high 還不夠。打這麼大希望哪幾種一對也會棄牌？如果對手 check back 的都是很難打掉的大對子，這手牌就得另外找出路。',
      ],chart:chart('翻牌雙過後，HJ 在 9☘️ 有多常過牌？',()=>[
        ...compare(first,'全範圍',id=>pct(nodes[id].actions.find(a=>a.code==='X').freq)),
        ...compare(first,'Q🔷T🔷',id=>rate(id,'QdTd','X')),
      ],'整體比例接近，只代表下注的總比重相似。這手 QT 在平跟局很常負責詐唬，到了 3bet 局就得回頭找別的候選牌。','call','%',0)},
      {title:'翻牌雙過後，BTN 留下的 KK 和 KJ 哪個多？',paragraphs:[
        '先站到 BTN 的位置。HJ 過牌後，平跟局的 BTN 用約 49% 範圍過牌。換成 3bet 底池，只有約 5%。挑 K♠️K🔷 和 K♠️J❤️ 來看，一手有攤牌價值，另一手連一對都沒有。',
        'K♠️J❤️ 翻前約 95% 平跟，之後約 81% 過牌。兩個比例相乘，這條線留下 0.77 組。走 3bet 那條線，先只剩 4.8%，再乘上翻牌過牌的 3.5%，只剩約 0.002 組。',
        'K♠️K🔷 翻前卻有 45.6% 走 3bet，翻牌還有 27.5% 會過。留下來約 0.125 組。這兩手都可以過到轉牌，實際遇到它們的機會已經差了七十幾倍。',
      ],chart:chart('面對 HJ 過牌，BTN 翻牌過牌的頻率',()=>[
        ...compare(aces,'KK',id=>rate(checked(id),'KsKd','X')),
        ...compare(aces,'KJ',id=>rate(checked(id),'KsJh','X')),
      ],'每列都以這組底牌已經走到翻牌為前提。要算它對轉牌範圍的貢獻，還要乘回翻前選擇這條路的比例。','call','%',0)},
      {title:'把 HJ 的 Q🔷T🔷 翻開，重新數一次 BTN 的牌',paragraphs:[
        '對手拿不到 Q🔷 或 T🔷。原本六組 QQ 先扣掉三組，KQ、KT 也要扣掉用到這兩張牌的部分。把剩下的組合照剛才的方法加總，平跟局有 96.23 組，3bet 局只有 1.63 組。',
        '拿掉一張 Q 以後，3bet 局的 AA、KK、QQ 加起來還占一半。對上 K♠️J❤️，QT 還能靠三張 Q、三張 T 反超。對上 K♠️K🔷，就算兩人直接過到攤牌，44 張河牌沒有一張能贏。',
        '這也是少見的過牌特別需要看完整資料的原因。3bet 那桌若只挑到達比例至少 0.5% 的手牌，剛才那批 KJ 很容易被略過，大對子占比也會從約 50% 被高估成 56%。',
      ],chart:chart('HJ 拿 Q🔷T🔷，這兩群牌占 BTN 轉牌範圍多少？',()=>{
        const rows=first.map(id=>range(id,'BTN','QdTd'));
        return [
          ...rows.map((r,i)=>[potName(i)+' QQ 以上',share(r,x=>['AA','KK','QQ'].includes(x.key))]),
          ...rows.map((r,i)=>[potName(i)+' K high',share(r,x=>x.key[0]==='K'&&!'K962'.includes(x.key[1]))])
        ];
      },'K high 只算沒碰到公共牌的散牌。兩群牌現在都贏 QT，但碰到河牌 Q 或 T，肯跟注的口袋對和沒中對的 K high 不能當成同一種對手。',null,'%',0),
        riverStudy:{board:nodes[first[1]].board,seats:['HJ','BTN'],hands:[['QdTd','8h7h'],['KsKd','KsJh','AsAh']],initial:'Ts'}},
      {title:'改拿 8❤️7❤️，哪些河牌還有用？',paragraphs:[
        '在 A🔷6♠️2❤️9☘️ 上，河牌一張 5 或 T 就能讓 87 成順。對上剛才的 KK，八張都能贏。就算 BTN 慢打 AA，河牌來這八張，暗三條也得輸。',
        '在 3bet 局，HJ 拿 8❤️7❤️ 有 99.2% 打半池的 7.55bb。把這一注換成 Q🔷T🔷 去打，原本比過牌多賺約 0.22bb，變成少賺約 0.87bb。遇到跟注後還剩哪些贏法，會直接影響這個選擇。',
        '平跟局卻寬鬆得多。QT 打 2.2bb 比過牌多約 0.023bb，打到 8.4bb 也只多約 0.017bb。即使大注是這手最常選的尺寸，也不必為了多打幾次大注，忽略換到另一桌後硬打半池的損失。',
      ],chart:chart('HJ 下注相對過牌多賺多少？',()=>first.flatMap((id,i)=>['QdTd','8h7h'].map(c=>[
        potName(i)+' '+handClass(c).slice(0,2),gain(id,c,i?'R7.55':'R2.2')
      ])),'平跟局比較 2.2bb，3bet 局比較 7.55bb。兩邊各自和過牌比。選的是當桌實際能用的尺寸，沒有假設差異只來自翻前行動。',null,'bb')},
      {title:'翻牌有人下注，剛才的規律還能用嗎？',paragraphs:[
        '換到 BTN 拿 K🔷T❤️。平跟局翻牌打 1.35bb 被跟，轉牌底池 9.4bb。3bet 局翻牌打 1.5bb 被跟，轉牌是 18.1bb。9☘️ 發下來，HJ 又過牌。現在該看的是他願意跟注一槍的牌。',
        '這次 3bet 局的對手反而留下很多小對子。拿到 33、44 或 55，看到一張 K 或 T 都可能從領先變落後。BTN 的 K high 就算打小注被這些牌跟，仍有機會靠河牌反超。',
        'K🔷T❤️ 在平跟局有 98% 過牌。在 3bet 局卻有約 96% 打 4.5bb，比過牌多賺約 0.29bb。換掉翻牌的行動，該研究的就從哪些強牌會過牌，變成哪些中小對子願意先便宜看一張。',
      ],chart:chart('BTN 拿 K🔷T❤️，HJ 跟注再過牌後留下多少？',()=>{
        const rows=barrels.map(id=>range(id,'HJ','KdTh'));
        return [
          ...rows.map((r,i)=>[potName(i)+' 小對子',share(r,x=>['33','44','55','77','88'].includes(x.key))]),
          ...rows.map((r,i)=>[potName(i)+' 帶 A',share(r,x=>x.combo.includes('A'))])
        ];
      },'第一群只數 33、44、55、77、88。66 已是暗三條，不能因為點數小就和需要躲兩張高牌的 55 算在一起。',null,'%',0)},
      {title:'回到翻牌雙過後，87 能多打掉哪些牌？',paragraphs:[
        '固定翻前 3bet、翻牌雙過。Q🔷T🔷 原本只有 0.4% 打半池。轉牌 HJ 打 7.55bb，BTN 拿 K♠️K🔷 有 92% 平跟，A♠️A❤️ 則每次都跟。現在換兩手牌試試看，哪一手比較常讓對手棄牌？',
        '拿 8❤️7❤️ 打，BTN 反而少棄了一點。兩手都只能打掉不到三成，真正拉開差距的是被跟以後，QT 只能拿回約 1% 的底池，87 卻還有約 18%。',
        '為什麼 QT 連原本那六張 outs 都快看不到了？扣掉 Q🔷 和 T🔷，BTN 跟注裡有約 63% 是 AA、KK、QQ。對這三種牌，河牌 Q 或 T 一張都沒用。把 QT 換成 87，八張成順的牌卻全都還在。',
        '所以挑半詐唬時，可以先排出對手最常跟的三種牌，逐手數被跟後還有幾張能贏。兩張高牌對上小對子可能有六張 outs，對上大對子，連一張都沒有也很常見。',
        '再看 3bet 底池的另一端。翻牌雙過，HJ 拿 A♠️A❤️ 轉牌有約 86% 過牌。BTN 的 KK 雖然多，願不願意連跟兩街還是另一回事。讓 BTN 先打也有機會拿價值，例如 Q❤️Q🔷 看到 HJ 再過，約七成會主動下注。',
      ],chart:chart('3bet 局打半池，先看 BTN 棄多少，再看 HJ 被跟後的勝率',()=>foldAndEquity(half,['QdTd','8h7h']),
        '用 BTN 原有的回應，逐組扣掉撞牌再算。被跟後的勝率假設直接攤牌，沒有把河牌再下注的收益算進去。',['fold','call','fold','call'],'%',0)},
    ],
    rule:'遇到兩桌整體下注頻率差不多，先挑一手你想打掉的牌，從翻前開始追到轉牌。再挑一手對方願意繼續的牌，數自己的河牌還有幾張能贏。',
    transfer:'回到翻牌雙過的 3bet 底池。如果 HJ 轉牌放棄用 QT 詐唬，最大暗三條就該全力收費嗎？',
    resolution:'A♠️A❤️ 也有約 86% 過牌。對手雖然有很多組 KK，卻未必肯拿它連跟兩街。讓 BTN 自己打也是一條路，像 Q❤️Q🔷 等到 HJ 再過，就有約七成會主動下注。',
  },
  {
    id:'hijack-turn-jam',title:'翻牌過牌跟注，9☘️ 一來，HJ 用什麼牌先推？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','轉牌','全下','半詐唬'],
    ...lesson('AhJc',leads[1],leads[0],...low,...low.map(checked),...lowBets,...low.map(bothCheck),shove),
    focusByNode:{[shove]:'QQ'},
    intro:'30bb，HJ 開到 2.1bb。一桌 BTN 平跟，另一桌 BTN 加到 6.3bb，HJ 跟注。兩桌翻牌都是 7🔷6☘️5☘️，HJ 先過牌。BTN 在平跟那桌打 2.2bb，在 3bet 那桌打 3.8bb，HJ 都跟注。轉牌 9☘️，現在有一張 8 就成順，兩張梅花就成花。',
    question:'HJ 在 3bet 局有約 14% 直接推。把這些全下的牌攤開，最常見的是同花、順子，還是沒中對的散牌？',
    feedback:'把手牌按翻前到現在的行動比例加總，只帶一張梅花的散牌跟順子各有四組半左右。反而已經做成同花的牌幾乎都不急著推。先算這筆全下給兩家什麼價格，再拆開看。',
    sections:[
      {title:'HJ 想讓人棄牌，BTN 想抓詐，兩邊怎麼算？',paragraphs:[
        '平跟局底池 11.1bb，HJ 還有 25.7bb，推下去要打兩倍池以上。3bet 局底池 22.7bb，只剩 19.9bb，推下去還不到一個底池。',
        '先假設 HJ 推了只要被跟就輸。3bet 局拿 19.9bb 去搶 22.7bb，對方要棄掉約 47% 才打平。換到 BTN，跟注是補 19.9bb 去爭最後的 62.5bb，只要約 32% 攤牌勝率就夠了。',
        '平跟局也能推，但 HJ 幾乎不用。純詐唬得讓對方棄牌近七成才能回本。換成順子想收費，BTN 跟注全下又需要約 41% 勝率。原本在 3bet 底池夠跟的牌，到了這裡可能就棄牌了。',
      ],chart:chart('假設 HJ 轉牌全下，兩家的打平門檻各是多少？',()=>{
        const pots=leads.map(price);
        return [
          ...pots.map(({pot,left},i)=>[potName(i)+' 需棄牌',pct(left/(pot+left))]),
          ...pots.map(({pot,left},i)=>[potName(i)+' 跟注勝率',pct(left/(pot+2*left))])
        ];
      },'前兩列是假設 HJ 被跟後拿不到半點底池，後兩列則是 BTN 補完牌價的門檻。四列都在算價格，沒有預測實際棄牌率。',null,'%',0)},
      {title:'把每手牌真正推下去的部分加起來',paragraphs:[
        '現在只看 3bet 局。HJ 拿 A❤️J☘️，約有 0.80 組走到轉牌，其中約 85% 全下，所以貢獻約 0.68 組。A❤️8❤️ 走到這裡約 0.74 組，約 90% 推，也貢獻了 0.66 組。',
        '圖裡約 11.36 組全下，快四成是帶一張梅花的散牌。對手拿一對，現在通常贏這群牌，但跟注以後還要躲一張河牌。另外接近四成是順子，讓同一手一對面對完全不同的考驗。',
        '還有像 3🔷3☘️ 這樣的小對子也推約 45%。它能贏部分沒有對子的高牌，卻也很怕對手補到一對。別把所有一對都當成想被跟的價值牌，也別把所有帶一張梅花的牌都算進散牌。',
      ],chart:chart('3bet 局裡，哪些牌組成 HJ 的 19.9bb 全下？',shoveMix,
        '按能逐手查看行動的組合計算。到達比例低於 0.5% 而未列的牌，全部加起來不到 0.017 組。順子不含同花順，同花欄顯示零只限這批可核對的手牌。','jam','組',0)},
      {title:'都是一張 8，為什麼有人不推？',paragraphs:[
        'A❤️8❤️ 和 K❤️8❤️ 都用 5 到 9 成順。兩手的攤牌勝率分別是 76.3% 和 76.4%。如果只看成牌大小，應該很難猜到它們的下注方式差這麼遠。',
        '兩手都不擋梅花，對手剩下的同花一樣是約 0.53 組。差別在另外一張牌。拿 A❤️8❤️，BTN 的 AA 剩約 0.37 組、KK 約 0.88 組。換 K❤️8❤️，AA 增到 0.76 組，KK 降到 0.42 組。',
        'A❤️8❤️ 推比過牌多約 0.09bb，K❤️8❤️ 推卻少約 0.26bb。移除的牌不同，會影響對方拿什麼跟注全下，也會改變自己過牌能等到誰下注。光從這兩群口袋對的數量，還不能把 EV 差全部歸給某一張阻擋牌。',
        'T❤️8❤️ 又多一層差別。它做的是 T high 順，碰到 8♠️8🔷 仍有約 97% 攤牌勝率，A❤️8❤️ 卻只能平分。保留對方用小順主動下注的機會，對這兩手牌的價值就不一樣。',
      ],chart:chart('同樣拿到 8，HJ 各有多常直接全下？',()=>[
        'Ah8h','Qh8h','Kh8h','Th8h','8c7c'
      ].map(c=>[boardText(c),rate(leads[1],c,'RAI')]),'8☘️7☘️ 已是同花順。它能贏每一張河牌，推卻比過牌少約 2.03bb。越不需要保護，越值得考慮讓對手留著籌碼繼續打。','jam','%',0)},
      {title:'輪到 AJ 半詐唬，先看對手的 Q 有沒有梅花',followCombo:'AhJc',paragraphs:[
        '讓 BTN 拿 Q❤️Q🔷。HJ 的 A❤️J☘️ 有三張 A 可以反超，還有九張梅花能成花，其中 A☘️ 只能算一次。再加上三張非梅花的 8 能平分，總共是十一張獨贏、三張平分。',
        '把對方的 Q🔷 換成 Q☘️。現在任何梅花都讓對方的花更大，連 A☘️ 都救不了你。只剩兩張非梅花的 A 能獨贏，還是三張 8 平分，44 張裡只能分到三份半。',
        '換成 HJ 拿 A☘️J❤️，碰到 Q☘️ 反而是自己能做成更大的花。兩手 AJ 的點數一樣，面對同一組超對，河牌能拿回的錢卻可能相差三倍以上。',
      ],chart:chart('指定 BTN 拿 QQ，發完 44 張河牌，HJ 能分到多少？',()=>['QhQd','QhQc'].flatMap(qq=>[
        'AhJc','AcJh'
      ].map(aj=>[boardText(aj)+' 對 '+boardText(qq.slice(2)),pct(showdownRates(nodes[leads[1]].board,aj,[qq])[0])])),'BTN 固定一張 Q❤️，換另一張 Q。這四組配牌都能走到轉牌，試算只看雙方攤牌，沒有假設 QQ 一定會跟注全下。'),
        riverStudy:{board:nodes[leads[1]].board,seats:['HJ','BTN'],hands:[['AhJc','AcJh'],['QhQd','QhQc','QsQh']],initial:'7c'}},
      {title:'有 A☘️ 的 AJ 更能撐，反而比較少推',paragraphs:[
        '把剛才指定的 QQ 換回 BTN 翻牌打 3.8bb 的整個範圍。轉牌輪到 HJ 先動，BTN 還沒表態。HJ 拿 A❤️J☘️ 有約 85% 全下，A☘️J❤️ 卻只推約 20%。要看清這個差別，還得知道兩手牌過牌能留下多少價值。',
        '帶 J☘️ 那手，過牌約值 3.39bb，推約值 3.42bb。帶 A☘️ 那手，過牌已經值 8.06bb，推約值 8.08bb。補到梅花更有把握，還擋住 A☘️K☘️ 這類已經成花的對手。這些好處過牌時也用得到。',
        '這兩手 AJ 在 3bet 局，全下和過牌的 EV 都差不到 0.03bb。真正值得避免的錯，是把同一筆半詐唬搬到翻前平跟、後手還有兩倍池的那一桌。這兩組 AJ 在那桌直接全下，都比過牌少賺 1bb 以上。',
        '翻牌雙方過牌時，兩桌的 HJ 都不拿 A❤️J☘️ 在轉牌直接全下。3bet 底池還只有 15.1bb，HJ 約 58% 過牌、38% 打 3.8bb。單次加注底池只有 6.7bb，則約 89% 過牌。翻牌多打一次，除了篩選對方的範圍，也會直接改變轉牌全下要冒多少風險。',
      ],chart:chart('HJ 全下比過牌多賺或少賺多少？',()=>leads.flatMap((id,i)=>[
        'AhJc','AcJh'
      ].map(c=>[potName(i)+' '+boardText(c),gain(id,c,'RAI')])),'兩種底池都用自己的過牌 EV 當基準。換桌後 BTN 翻前與翻牌留下的牌也不同，所以不能只靠全下占底池幾成解釋所有差異。',null,'bb')},
      {title:'再把 QQ 放回跟注範圍，驗算這筆全下值多少',paragraphs:[
        '面對 HJ 推 19.9bb，Q❤️Q🔷 只跟約 37%，Q❤️Q☘️ 每次都跟。前面讓 A❤️J☘️ 試打這兩手 QQ，現在知道了，對自己最難打的那一手反而比較容易碰到。',
        '也別把「沒有 Q☘️」都當成棄牌。換成 Q♠️Q❤️，跟注率就有約 92%。兩組沒梅花的 QQ，跟注比棄牌分別差約 0.02bb、好約 0.04bb，都接近打平。解算收斂也可能影響這些混合頻率。帶 Q☘️ 的那手跟注卻能多賺約 8.05bb，這個差異才值得特別記。',
        '拿 A❤️J☘️ 推，有約四成直接收走 22.7bb。其餘六成被跟，只分到約 17% 的 62.5bb，扣掉新推的 19.9bb，平均每次被跟會少約 9.26bb。兩種結果按比例加起來，全下約值 3.42bb。',
        'A☘️J❤️ 推更常讓對手棄牌，被跟也更能打。全下約值 8.08bb，卻不能因此說它更需要推。還記得它過牌就有多少嗎？8.06bb。這才是拿來比較的起點。',
      ],chart:chart('HJ 推 19.9bb，BTN 的棄牌率和 HJ 被跟後的勝率',()=>foldAndEquity(shove,['AhJc','AcJh']),
        '一組 AJ 各看兩個比例。前者決定多常直接拿走底池，後者決定被跟注時分到多少。兩者不用加到 100%。',['fold','call','fold','call'])},
    ],
    rule:'評估先推的候選牌時，先算還有多少後手，再拿一組可能跟注全下的超對換花色。比較自己被跟還能靠什麼贏，也要算過牌保留了多少價值。',
    transfer:'如果兩桌翻牌都過牌，還能把 A❤️J☘️ 列在主動全下裡嗎？',
    resolution:'兩桌都沒有用這手 AJ 直接推。3bet 局底池還只有 15.1bb，HJ 約 58% 過牌、38% 打 3.8bb。平跟局底池 6.7bb，約 89% 過牌。少掉翻牌的一注一跟，輪到 HJ 時，連投入的方式都跟著改了。',
  },
  {
    id:'hijack-turn-flush',title:'同樣有 94% 勝率，BTN 拿 K high 同花怎麼忽然想過牌？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','轉牌','同花','順子'],
    ...lesson('Kc7c',behind[1],behind[0],...leads,...low.map(checked),...lowBets,...low.map(bothCheck).map(checked),quarter),
    holding:'Kc7c',
    intro:'30bb，HJ 開到 2.1bb，BTN 拿 K☘️7☘️。翻前平跟那桌，翻牌 7🔷6☘️5☘️，BTN 打 2.2bb 被跟。另一桌 BTN 加到 6.3bb 被跟，翻牌打 3.8bb 也被跟。兩桌轉牌都發 9☘️，HJ 再過牌。',
    question:'同樣從頂對加同花聽牌變成 K high 同花，兩桌都只剩不到 6% 的底池會分給對手。哪一桌更需要趁現在收費？',
    feedback:'平跟局幾乎每次都繼續打。3bet 局卻有約 93% 過牌。要比較這兩手牌，先把「現在就輸」跟「河牌才會被反超」分開，再算如果少打一街，最後還要打多大。',
    sections:[
      {title:'先看另外一手同花，確認這個現象有多普遍',followCombo:'Kc7c',paragraphs:[
        'K☘️7☘️ 走到這一步，兩桌的攤牌勝率分別是 94.3% 和 94.2%。再放一手 Q☘️8☘️ 進來看。這兩手都已經成花，而且都各差一張梅花就能做成同花順。',
        '兩手同花在平跟局都不過牌，3bet 局卻都常常過。但讓 BTN 拿 A☘️9♠️ 試試看，只有頂對和 A high 同花聽牌，平跟局有約 76% 過牌，3bet 局反而約 97% 打 5.7bb。兩桌的差異得拆到個別牌型才看得出來。',
        '也要小心這手 K☘️7☘️ 出現的次數。翻前只有 12.2% 加到 6.3bb，翻牌又只用 34.5% 打 3.8bb。兩個比例相乘，這條路只留下約 0.042 組。圖上九成多過牌，指的是已經走到這裡的時候。',
      ],chart:chart('翻牌下注被跟，轉牌 HJ 過牌，BTN 有多常過牌？',()=>[
        ...compare(behind,'K☘️7☘️',id=>rate(id,'Kc7c','X')),
        ...compare(behind,'Q☘️8☘️',id=>rate(id,'Qc8c','X'))
      ],'兩手都可以承受不少河牌。反過來想，如果還沒成花，現在先下注拿價值、避免讓對手免費看河牌的價值就可能不同。','call','%',0)},
      {title:'輪到 BTN 以前，有多少順子已經先打了？',paragraphs:[
        '先固定 BTN 的 K☘️7☘️，扣掉 HJ 會用到這兩張牌的組合。9☘️ 發下來，HJ 只要一張 8 就有順子。把已經成花的另外分出去，接著比較 HJ 決定過牌前後，順子各剩多少。',
        '轉牌先輪到 HJ。平跟局裡，他拿順子約有 89% 先過牌，3bet 局只剩約 49%。例如在 3bet 局，A❤️8❤️ 有九成先推，轉牌原本約有 0.74 組，過牌後剩不到 0.05 組。T❤️8❤️ 卻有 92% 過牌，還有約 0.64 組留在裡面。',
        '再和 HJ 自己的整個過牌範圍比較。平跟局約有 106 組牌，順子占 14%。3bet 局約有 59 組牌，順子只占 8%。這些都是 K high 同花現在領先、可能跟注第二槍的牌，卻有一批在輪到 BTN 之前就已經先下注了。',
      ],chart:chart('HJ 有多少組順子？先看發牌時，再看過牌後',()=>leads.flatMap((id,i)=>[
        [potName(i)+' 發牌時',round(mass(range(id,'HJ','Kc7c').filter(straight)))],
        [potName(i)+' 過牌後',round(mass(range(behind[i],'HJ','Kc7c').filter(straight)))]
      ]),'前後兩列都只數 HJ 的牌。像 8☘️7☘️ 既用了 BTN 的 7☘️，本身也已經是同花順，不能再算成一組較差的順子。',null,'組')},
      {title:'同樣是領先，有的牌可以放心給一張，有的卻不行',paragraphs:[
        '把 3bet 局的四手對手牌攤開。HJ 拿 T❤️8❤️ 已經做成 T high 順，可是剩下一張牌不管怎麼發都贏不了同花。換成 6❤️6🔷，現在只有暗三條，反而有機會贏。',
        '6❤️6🔷 能靠最後一張 6 做成四條，也能靠三張 5、三張 9 和兩張 7 做成葫蘆。7☘️ 已經在 BTN 手裡，所以只剩兩張 7。合計九張可以反超，K☘️7☘️ 只能贏剩下的 35 張。',
        '還有兩手牌現在就贏 K high 同花。面對 A☘️2☘️，河牌 8☘️ 能讓 BTN 用 5☘️ 到 9☘️ 做出同花順。偏偏如果 HJ 拿 A☘️8☘️，這張唯一能救你的河牌已經在他手裡了。',
      ],chart:chart('BTN 拿 K☘️7☘️，對上指定底牌的攤牌勝率',()=>{
        const hands=['Ac8c','Ac2c','6h6d','Th8h'];
        const rates=showdownRates(nodes[behind[1]].board,'Kc7c',hands);
        return hands.map((c,i)=>['對 '+boardText(c),pct(rates[i])]);
      },'固定雙方底牌後，河牌還有 44 張。面對暗三條，讓對手免費看牌有風險。面對 T high 順，考量的是他現在比較願意跟注，還是等河牌再跟注。',null,'%',0),
        riverStudy:{board:nodes[behind[1]].board,seats:['BTN','HJ'],hands:[['Kc7c','Qc8c'],['Th8h','6h6d','Ac2c']],initial:'7s'}},
      {title:'對手分走的那 6%，到底來自哪些牌？',paragraphs:[
        '假設底池統一換算成 100bb，轉牌以後不再下注。對每一組 HJ 的底牌發完 44 張河牌，再乘上它占整個過牌範圍的比例。把同一類的結果加起來，就知道這群牌總共能分走多少。',
        '平跟局的 HJ 合計能分走約 5.68bb，其中光 A high 同花就拿了 3.83bb。這些牌大多已經贏你，現在打大也保護不了。3bet 局合計約 5.82bb，暗三條卻從原本只拿 0.37bb，變成能拿 1.46bb。',
        '所以 3bet 局讓暗三條免費看牌的風險其實更高。要解釋為什麼 K high 同花還這麼常過，還得把少打一街可能錯過的價值也算進來。',
      ],chart:chart('假設底池 100bb，這兩群牌各能分走多少？',()=>{
        const losses=behind.map(flushLosses);
        return [
          ...losses.map((loss,i)=>[potName(i)+' A high 同花',loss.higher]),
          ...losses.map((loss,i)=>[potName(i)+' 暗三條',loss.set])
        ];
      },'分母包括所有跟 K☘️7☘️ 不撞牌的 HJ 過牌組合。圖中只列兩群，其餘還有單張 A☘️ 等能在河牌反超的牌。這些金額是攤牌試算，不是下注 EV。',null,'bb')},
      {title:'轉牌過牌，河牌全下要打多大？',paragraphs:[
        '平跟局底池 11.1bb，後手 25.7bb。轉牌過牌，河牌若想打光，得打超過兩倍池。現在先打 3.65bb 被跟，底池就有 18.4bb，剩 22.05bb，河牌大約打 1.2 倍池就夠。',
        '3bet 局底池 22.7bb，後手卻只有 19.9bb，就算現在過牌，河牌全下還不到一個底池。何況對手一批能跟注的順子已經先打。留下對方在河牌主動下注的機會，也值得考慮。',
        '回到 K☘️7☘️ 的行動 EV。平跟局打 3.65bb 和 6.1bb，都比過牌多約 0.45bb。3bet 局打 5.7bb 反而少約 0.09bb，直接推更少約 1.86bb。同樣九成四勝率，該不該趁現在把底池造大，要看錯過這一注還剩多少機會收費。',
        '同樣是 3bet 底池，翻牌雙過，轉 9☘️ 後 HJ 再過，BTN 拿 K☘️7☘️ 的過牌率就降到約 19%，最常打 3.8bb。這次底池才 15.1bb，兩家都剩 23.7bb。再過一次，河牌要推將近 1.6 倍底池才能打光，慢打可能錯過向較弱的牌拿價值的機會。',
      ],chart:chart('轉牌過牌或下注被跟，河牌推完要打多少底池？',()=>behind.flatMap((id,i)=>{
        const {pot,left}=price(id),bet=i?5.7:3.65;
        return [[potName(i)+' 過牌',pct(left/pot)],[potName(i)+' 打 '+bet,pct((left-bet)/(pot+2*bet))]];
      }),'這裡只算雙方都願意跟注時的底池大小。河牌若是第四張梅花，原本打算拿順子跟注的人也可能改變主意。',null,'%',0)},
      {title:'轉牌打 5.7bb，遇到 HJ 過牌全下要怕什麼？',paragraphs:[
        '把剛才四組牌放回 HJ 的位置。原本一張河牌都贏不了 K☘️7☘️ 的 T❤️8❤️ 有八成多會推，還能追葫蘆的 6❤️6🔷 每次都推。兩手已經領先的 A high 同花呢？都只跟。',
        '看見對手全下，很容易先想到自己輸給哪些花。但這裡暗三條可以向一對和聽牌收費，也有機會讓對手放棄河牌反超的機會。A high 同花比較不怕免費看牌，跟注還能留下對方沒成對的詐唬。',
        '假設 BTN 拿 K☘️7☘️ 打了這一注。照 HJ 實際推的範圍來算，BTN 還有約 90% 勝率。連打這一注更常見的 A☘️9♠️，被推時也有約 38%。此時補 14.2bb 爭 62.5bb，只需要約 23%。光靠牌面有三張梅花，很容易多棄一手頂對加大同花聽牌。',
        '再試一張容易數錯的河牌。回到前面 44 張河牌的圖，把 BTN 換成 Q☘️8☘️，對手仍拿 6❤️6🔷。河牌 7☘️ 讓暗三條做成葫蘆，卻也讓 BTN 做成同花順。兩手同花都只輸九張，少掉的那張 7，原因完全不同。',
      ],chart:chart('BTN 打 5.7bb，HJ 各有多常過牌全下？',()=>['Th8h','6h6d','Ac2c','Ac8c'].map(c=>[
        boardText(c),rate(quarter,c,'RAI')
      ]),'HJ 面對的是整個下注範圍。T❤️8❤️ 跟注和推的 EV 差不到 0.01bb。BTN 的 K☘️7☘️ 只有 1.3% 打這個尺寸，不能當成常見的下注牌。','jam','%',0)},
    ],
    rule:'拿強牌想慢打，先找會被河牌嚇跑的跟注對象，再找能免費反超你的牌。最後從後手回推，確認少打一街會不會讓最後一注大到很難收。',
    transfer:'還是 BTN 拿 K☘️7☘️，若翻牌雙方都過牌，9☘️ 發下來 HJ 再過，3bet 局還會這麼常慢打嗎？',
    resolution:'這次過牌率降到約 19%，最常打 3.8bb。翻牌雙方過牌，底池只有 15.1bb，兩家都還有 23.7bb。如果轉牌再過一次，想在河牌打光就得下超池。這時更有理由先向較弱的牌收費。',
  },
];
