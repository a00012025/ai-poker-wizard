import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import {answers} from './turn-responses.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';

const ace='f80-lj-sb-Ad6s2h',aceCO='f80-co-btn-Ad6s2h';
const low='f80-lj-sb-7d6c5c',lowCO='f80-co-btn-7d6c5c';
const afterChecks=flop=>flop+'-X-X-9c';
const afterCall=flop=>flop+'-9c';
const checked=id=>id+'-X';
const lj=[checked(afterChecks(ace)),checked(afterCall(ace))];
const small=[afterChecks(low),afterCall(low)];
const button=[checked(afterChecks(lowCO)),checked(afterCall(lowCO))];
const late=lj[0]+'-vs-R4p6',probe=small[0]+'-vs-R11p5',quarter=button[1]+'-vs-R16p7';
const rounded=(x,d=2)=>+x.toFixed(d);
const pct=x=>rounded(x*100);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,combo,code)=>pct(suitDecision(id,combo).freq[index(id,code)]);
const hasClub=r=>r.combo.includes('c');
const suitedClubs=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const share=(rows,test)=>pct(mass(rows.filter(test))/mass(rows));

function example(combo,...nodeIds){
  return {nodeIds,spectrum:nodeIds[0],focus:handClass(combo)};
}

// Without a specified hand, count one side's own reach. Once both hero
// cards are known, condition that same range on those cards, not on the
// availability of an average hand. Include all positive reaches.
function opponents(id,combo){
  const rows=jointDeal(id).find(player=>player.pos!==nodes[id].actor).rows;
  return combo?legalReplies(combo,rows):rows;
}

function relativeEV(id,combo,code){
  const {ev}=suitDecision(id,combo);
  return rounded(ev[index(id,code)]-ev[index(id,'X')],3);
}

function riverSize(id,bet){
  const {pot,seats}=planReplay(nodes[id]).steps.at(-1);
  const left=seats.find(s=>s.name===nodes[id].actor).behind;
  return pct((left-bet)/(pot+2*bet));
}

// Both exercises are on 7659. The specified matchups are possible at the
// decision point. Neither player gets to filter their cards by a later call.
function duels(id,heroes,villains){
  return villains.flatMap(other=>heroes.map(hero=>[
    hero.startsWith('Q')?boardText(hero)+' 對 '+boardText(other.slice(2)):hero[0]+hero[2]+' 對 '+boardText(other),
    pct(showdownRates(nodes[id].board,hero,[other])[0])
  ]));
}

// An eight puts a nine-high straight on board. With neither hero holding a
// club, a flush beats both, JT makes a higher straight, and a lone T
// upgrades the board. Remove the specific river from LJ's range as well.
function onEight(hero,river,afterProbe=false){
  const range=afterProbe
    ?answers(probe,hero).map(({combo,reach,freq})=>({combo,key:handClass(combo),reach:reach*freq[index(probe,'C')]}))
    :opponents(small[0],hero);
  const rows=range.filter(r=>!r.combo.includes(river));
  const beatsTen=r=>(river==='8c'?hasClub(r):suitedClubs(r))||r.key.startsWith('JT');
  const points=rows.reduce((s,r)=>{
    if(beatsTen(r))return s;
    const higher=Number(hero.includes('T'))-Number(r.combo.includes('T'));
    return s+r.reach*(1+higher)/2;
  },0);
  return pct(points/mass(rows));
}

const kingHigh=['KdTd','KdQd'],queens=['QsQh','QhQc'];

export const fourTurnLessons=[
  {
    id:'four-turn-aces',title:'同樣是最大暗三條，哪一街收那筆小注？',
    tags:['ChipEV','80bb','4bet','轉牌','LJ','SB','CO','BTN','慢打'],
    ...example('AsAh',...lj,afterChecks(ace),afterCall(ace),afterCall(ace)+'-B',ace+'-B',checked(ace),ace,
      afterChecks(aceCO),afterCall(aceCO),checked(afterChecks(aceCO)),checked(afterCall(aceCO)),aceCO,late),
    intro:'80bb，LJ 拿 A♠️A❤️ 開到 2.3bb，小盲加到 10.3bb，LJ 回加到 22bb，小盲跟。翻牌 A🔷6♠️2❤️，小盲過牌。先比較兩條行動線，一條是雙方過牌，另一條是 LJ 打 4.6bb 被跟。',
    question:'轉牌都是 9☘️，小盲也都過牌。這手 AA 還有約 99.9% 攤牌勝率，現在該收多少？',
    feedback:'如果翻牌沒收錢，LJ 轉牌有七成多會補一筆 4.6bb。翻牌收過這筆錢，轉牌卻有九成多會過牌。先看上一次下注替你做了什麼，再決定這次還需不需要打。',
    sections:[
      {title:'先看 AA 會不會連兩街都讓對手免費看牌',followCombo:'AsAh',paragraphs:[
        '把同一手 A♠️A❤️ 帶到另一桌。CO 加到 21bb，BTN 跟。翻牌一樣比較雙方過牌，以及 CO 打十分之一池的 4.45bb 被跟。9☘️ 一發，這次要由 CO 先說話。',
        '兩桌都能看到同一個方向。翻牌已經收過一注，轉牌比較願意停下來。差別是 LJ 這次過牌，就確定直接看河牌。CO 先過，BTN 還有機會下注。',
        '例如 BTN 拿 K♠️K❤️，翻牌雙過、轉牌 CO 又過，這手牌有 95.6% 跟著過。翻牌跟了小注才等到 CO 過牌，跟著過的比例就降到 57.4%。CO 決定慢打，還得看身後的人會不會自己把錢放進來。',
        '也要注意這兩桌的雙過有多常發生。LJ 面對過牌，整體約有 9% 跟著過，這組 AA 卻有 31.8%。CO 在翻牌整體只過約 1.2%。圖裡比較的是已經走到轉牌的策略，不能據此推論 CO 翻牌常常慢打。',
      ],chart:chart('A♠️A❤️ 到了轉牌，各有多常過牌？',()=>[
        ['LJ 翻牌雙過',rate(lj[0],'AsAh','X')],['LJ 小注被跟',rate(lj[1],'AsAh','X')],
        ['CO 翻牌雙過',rate(afterChecks(aceCO),'AsAh','X')],['CO 小注被跟',rate(afterCall(aceCO),'AsAh','X')],
      ],'先在同一桌比較翻牌有沒有打。跨桌時，除了位置和雙方範圍都換了，連過牌能不能結束這一街也不一樣。','call','%',0)},
      {title:'翻牌只要 4.6bb，小盲會留下哪些牌？',paragraphs:[
        '先換到小盲，看不到 LJ 的底牌。底池有 46bb，對方只打 4.6bb。拿 T♠️T❤️ 還能贏不少沒中對的高牌，卻只有不到兩成跟注。拿 K☘️Q☘️ 更是全部棄牌。',
        '如果這些牌翻牌不用付錢，就能一起看到轉牌。9☘️ 發下來，兩手都有 99.8% 再次過牌。LJ 這時候才打第一槍，面對的範圍還包含大量散牌和中口袋對。',
        '還有一種牌沒留在跟注裡，原因剛好相反。A☘️Q☘️ 有約 96% 在翻牌加到 22.8bb，A☘️5☘️ 則約 97% 只跟。原本頂對裡踢腳比較好的那手，反而很少走到小注被跟這條線。',
      ],chart:chart('面對 LJ 翻牌打 4.6bb，小盲各有多常平跟？',()=>[
        'KcQc','TsTh','AcQc','Ac5c'
      ].map(c=>[boardText(c),rate(ace+'-B',c,'C')]),'跟注率低有兩種截然不同的情形。K☘️Q☘️ 被價格擋在外面，A☘️Q☘️ 則多半自己把底池做大了。','call')},
      {title:'小盲範圍裡的 A，還得扣掉你手上的兩張',paragraphs:[
        '轉牌小盲過牌後，把每手牌按走到這裡的比例加總。例如翻牌跟一半、轉牌過一半，就只保留翻牌決定前四分之一的組合數。先不指定 LJ 的手牌，算小盲帶 A 的牌占自己整個範圍多少。',
        '再翻開 LJ 的 A♠️A❤️。牌面有 A🔷，對手只能拿到 A☘️。翻牌雙過這條線，小盲還有約 19.91 組牌，其中約一組帶 A。小注被跟卻只剩 2.39 組，其中帶 A 的約 0.74 組。',
        '第二條線能拿頂對付錢的組合數比較少，占比卻高了六倍。拿到 AA 知道自己幾乎不會輸，接下來更值得想的是，對手還有多少牌願意連付兩街。',
      ],chart:chart('小盲轉牌過牌後，帶 A 的牌占多少？',()=>lj.flatMap((id,i)=>[
        [(i?'被跟':'雙過')+' 未扣牌',share(opponents(id),r=>r.key.includes('A'))],
        [(i?'被跟':'雙過')+' 扣掉 AA',share(opponents(id,'AsAh'),r=>r.key.includes('A'))],
      ]),'第一步只看小盲自己留下多少牌。第二步排除用到 A♠️ 或 A❤️ 的組合，分子和分母一起重算，才是這手 AA 實際面對的範圍。',null,'%',0)},
      {title:'把同一筆 4.6bb 移到另一街收',paragraphs:[
        '翻牌雙過，轉牌底池 46bb，雙方各剩 58bb。假設現在打 4.6bb，小盲跟了，河牌底池變成 55.2bb，雙方各剩 53.4bb。這組數字跟翻牌打 4.6bb 被跟、轉牌雙過完全一樣。',
        '如果前兩街都過，河牌一次收完得打到約 1.26 倍池。只要有一街收過這筆小注，河牌打不到一個底池就能收完。這解釋了為什麼 AA 可以放慢一街，先留一些比較弱的牌在底池裡。',
        '兩條路把底池做到一樣大，走到河牌的牌卻會不同。譬如小盲的 T♠️T❤️，翻牌付 4.6bb 還有 18.6% 平跟。拖到 9☘️ 才收，這次有 99.5% 棄牌，剩下極少數加注，連一次平跟都沒有。',
      ],chart:chart('假設小注都被跟，河牌推完後手要打幾成底池？',()=>[
        ['雙過再過',riverSize(lj[0],0)],['雙過收 4.6',riverSize(lj[0],4.6)],
        ['被跟再過',riverSize(lj[1],0)],['被跟收 5.5',riverSize(lj[1],5.5)],
      ],'中間兩列給河牌留下同樣的下注空間。這是從底池和後手算出的試算，沒有預設對手願意接全下。')},
      {title:'真正昂貴的錯誤，是把第二槍打得太大',paragraphs:[
        '把轉牌過牌的期望值當成零，分別看看打十分之一池和四分之一池多賺或少賺多少。每條線都跟自己的過牌比，才不會把翻牌已經多收的錢算成轉牌策略的功勞。',
        '小注被跟後，AA 有 92.1% 會過牌，打 5.5bb 的 EV 卻比過牌略高 0.044bb。兩個行動很接近，最高頻行動和 EV 排序不同可能受解算收斂影響。',
        '打 13.8bb 就比過牌少了 2.71bb。回頭看小盲面對這個尺寸，A☘️5☘️ 全跟，T♠️T❤️ 全棄。放大第二槍還是收得到頂對的錢，卻可能把中口袋對提早趕走。',
        '這裡要分清楚，A♠️A❤️ 實際上沒打過 13.8bb。圖上是改打這個尺寸的 EV。小盲的跟棄則是對 LJ 原本拿來打 13.8bb 的範圍做的回應，無法據此斷定這 2.71bb 都損失在哪幾手牌上。',
      ],chart:chart('LJ 轉牌下注，相對過牌的 EV 差',()=>[
        ['雙過打 4.6',relativeEV(lj[0],'AsAh','R4.6')],['雙過打 11.5',relativeEV(lj[0],'AsAh','R11.5')],
        ['被跟打 5.5',relativeEV(lj[1],'AsAh','R5.5')],['被跟打 13.8',relativeEV(lj[1],'AsAh','R13.8')],
      ],'同樣打四分之一池，第一次收錢只少約 0.18bb，第二次收錢的損失卻放大到約十五倍。學習重點在辨認哪一條線更不適合加大。',null,'bb',0)},
      {title:'同一筆小注，拿 AA 和拿 KK，哪一手比較容易收到錢？',paragraphs:[
        '回到翻牌雙過這條線。LJ 轉牌打 4.6bb，小盲拿 A☘️5☘️ 會跟七成多，拿 A☘️Q☘️ 卻有九成多直接加注。頂對願意付錢，付多少還跟踢腳有關。',
        '換到 LJ，先拿 A♠️A❤️ 打一次，再拿 K♠️K❤️ 打一次。把兩張手牌擋掉的組合各自扣掉，就知道小盲有多常會繼續。',
        '拿 AA 打，小盲約 18% 會繼續。換成 KK 卻有約 29%。多出來的牌包括 A♠️Q♠️、A❤️Q❤️ 這些頂對。現在對手比較常付錢了，只是被加注時，KK 對整批加注範圍只剩 34.22% 攤牌勝率。',
        '把小盲換成轉牌剛中暗三條的 9♠️9❤️，試著發一張 9🔷。拿 AA 只有這一張會輸，換成 KK 就只剩兩張 K 能贏。判斷小注值不值得收，除了看誰會留下來，還得想留下來的牌有多少是你打得贏的。',
      ],chart:chart('LJ 延後打 4.6bb，小盲如何回應？',()=>['AsAh','KsKh'].flatMap(c=>{
        const {call,raise}=replyEquity(late,c);
        return [[boardText(c)+' 跟注',pct(call.share)],[boardText(c)+' 加注',pct(raise.share)]];
      }),'同樣打 4.6bb，小盲看不到 LJ 的牌。兩組數字的差別來自手牌排除。加注包含所有尺寸，剩下的比例都是棄牌。',['call','raise','call','raise']),
        riverStudy:{board:nodes[lj[0]].board,seats:['LJ','SB'],hands:[['AsAh','KsKh'],['Ac5c','TsTh','9s9h']],initial:'9d'}},
    ],
    rule:'拿到接近鎖定勝局的牌，先從河牌往回算需要收幾街，再看對手哪些牌能付幾次。能靠一筆小注留下足夠的河牌空間，就有條件挑一街過牌。',
    transfer:'把 A♠️A❤️ 換成 K♠️K❤️，同樣等到小盲轉牌過牌，兩條線還可以互換嗎？',
    resolution:'翻牌雙過時，KK 有 80.3% 攤牌勝率。翻牌下注被跟，只剩 36.5%。這次沒有兩張 A 擋住對手的頂對了。先判斷還能領先誰，再決定能不能繼續收錢。',
  },
  {
    id:'four-turn-king-high',title:'都剩一成四勝率，小盲為什麼拿 KT 打，拿 KQ 過？',
    tags:['ChipEV','80bb','4bet','轉牌','LJ','SB','卡順','平分底池'],
    ...example('KdTd',...small,...small.map(checked),low,checked(low),low+'-B',probe),
    intro:'80bb，小盲加到 10.3bb，跟了 LJ 的 22bb 四注。翻牌 7🔷6☘️5☘️，雙方過牌。轉牌 9☘️，底池 46bb。小盲拿 K🔷T🔷 有 13.9% 攤牌勝率，換成 K🔷Q🔷 有 14.2%。',
    question:'同樣沒對、沒梅花，連勝率都差不多，要挑哪一手先打？',
    feedback:'K🔷T🔷 有 85% 打 11.5bb。拿到踢腳更好的 K🔷Q🔷，反而有九成過牌。把兩手牌都放到同一張河牌上看，就能發現這一成四的贏法很不一樣。',
    sections:[
      {title:'先確認差距出在 T 和 Q，還是方塊',followCombo:'KdTd',paragraphs:[
        '翻牌那張 7🔷 原本給了這兩手牌後門同花的機會，轉牌來梅花，這條路已經斷了。再加一組紅心來對照，兩手都從翻牌起就不可能靠紅心成花。',
        '兩組 KT 都常拿來打四分之一池，KQ 都很少打。把底牌的花色換掉，頻率還是有差。翻牌小盲拿 K🔷T🔷 只有約四成過牌，能走到這裡的組合早就經過一次篩選。',
        '這張圖只算 11.5bb。回到 K🔷T🔷，打這個尺寸比過牌多約 0.055bb。換成 K🔷Q🔷 則少約 0.034bb。頻率差了將近八十個百分點，兩手牌在這個決定上能多賺的錢其實都不多。',
      ],chart:chart('翻牌雙過，轉牌小盲打 11.5bb 的頻率',()=>[
        ...kingHigh,'KhTh','KhQh'
      ].map(c=>[boardText(c),rate(small[0],c,'R11.5')]),'紅心這組的落差更值得注意。K❤️Q❤️ 硬打 11.5bb 會比過牌少約 0.48bb。同樣想簡化成 KT 打、KQ 過，兩組簡化錯的成本不同。','raise','%',0)},
      {title:'河牌都是 8，先看能不能獨贏',paragraphs:[
        '假設雙方直接發完河牌比大小。8♠️ 一來，桌上已經有 5 到 9 的順子。K🔷Q🔷 最多只能平分，K🔷T🔷 卻能拿 T 把順子往上接一格。對方拿沒有梅花的 AA，原本兩手都輸，現在一手能分半池，另一手能收整池。',
        '指定河牌 8♠️ 後，把 LJ 用到這張牌或小盲底牌的組合拿掉。剩下的牌按走到轉牌的比例計算。KT 有約 90% 獨贏，另有接近 3% 平手，合起來約能分到 91% 的底池。KQ 沒有獨贏的機會。',
        '換成 8☘️，桌上多了第四張梅花，對方只要一張梅花就贏兩手順子。剛才還能獨贏的 KT，這次也得讓出不少底池。四張 8 都能成順，價值卻不相等。',
      ],chart:chart('指定河牌，兩手牌各能分到多少底池？',()=>['8s','8c'].flatMap(river=>kingHigh.map(c=>[
        '河牌 '+boardText(river)+'　'+c[0]+c[2],onEight(c,river)
      ])),'這裡固定的是小盲行動前的 LJ 範圍。若轉牌先打再被跟，能看到河牌的對手會變，不能把這張圖當成被跟後的勝率。')},
      {title:'換兩個對手，找回 KQ 的攤牌價值',paragraphs:[
        '既然來 8 時 KT 贏這麼多，整體勝率怎麼還比 KQ 低一點？先從 LJ 的牌裡挑出兩手真的走到這裡的底牌。固定雙方共四張底牌、四張公牌，還有 44 張可能的河牌。',
        '如果 LJ 拿 K❤️Q♠️，小盲的 K🔷Q🔷 每張河牌都能平分。換成 K🔷T🔷，只有三張 T 和四張 8 能贏。假如一筆下注能逼走對手這手 KQ，KT 可以讓一手原本贏自己的牌放棄，KQ 趕走的則是一手跟自己平分的牌。',
        '如果 LJ 拿 A🔷Q❤️，KQ 補到 Q 仍然輸踢腳，只剩三張 K 能獨贏、四張 8 平分。KT 卻連 T 都能反超，加上四張 8，一共十張能贏。碰到這類 A 高，KT 半詐唬被跟還有比較多後路。',
        '也別忘了自己先過牌的代價。LJ 拿剛才那手 K❤️Q♠️，翻牌雙過後只有 18.8% 願意再過一次。若是翻牌打 4.6bb 被跟，轉牌小盲再過，這手 KQ 更是每次都打。這說明過牌未必能免費看河牌。反過來由小盲先打 11.5bb，K❤️Q♠️ 有 92.2% 棄牌，其餘加到 34.25bb。一手你過牌時經常打你的牌，現在大多得棄。',
      ],chart:chart('固定 LJ 的底牌，發完 44 種河牌的攤牌勝率',()=>duels(small[0],kingHigh,['KhQs','AdQh']),
        'KQ 跟另一手 KQ 平分，能穩定保留半個底池。KT 面對 AQ 卻能多靠三張 T 反超。相近的平均勝率，可能來自完全不同的對手。',null,'%',0),
        riverStudy:{board:nodes[small[0]].board,seats:['SB','LJ'],hands:[['KdTd','KdQd'],['KhQs','AdQh']],initial:'8c'}},
      {title:'翻牌多付 4.6bb，還輪得到 KT 先打嗎？',paragraphs:[
        '重來一次。翻牌小盲過牌，LJ 打 4.6bb。K🔷T🔷 這次約 64% 跟，另外約 36% 加注。只看跟注那一支，9☘️ 發下來，小盲拿這手牌有 91.5% 過牌。',
        '固定小盲兩張牌，重新數 LJ。從 TT 到 AA 的大口袋對從不到三成升到四成多。沒成對、沒順子又沒有梅花的散牌，則從近四成降到三成。就算河牌 8♠️ 仍然很有用，現在想靠轉牌一注趕走的牌，已經換了一批。',
        '兩條線能用的價錢也不同。這次底池有 55.2bb，小盲可以打 8.3bb 或 22.1bb，各比過牌少約 0.20bb 和 0.66bb。原先的四分之一池不在選項裡，無法把策略變化全歸因於 LJ 的大口袋對增加。',
      ],chart:chart('小盲拿 K🔷T🔷，LJ 轉牌範圍的組成',()=>{
        const rows=small.map(id=>opponents(id,'KdTd'));
        return [
          ...rows.map((r,i)=>[(i?'跟注':'雙過')+' TT 到 AA',share(r,x=>/^(TT|JJ|QQ|KK|AA)$/.test(x.key))]),
          ...rows.map((r,i)=>[(i?'跟注':'雙過')+' 無梅花散牌',share(r,x=>x.key[0]!==x.key[1]&&!/[98765c]/.test(x.combo)&&!x.key.startsWith('43'))])
        ];
      },'兩條線都已扣掉 K🔷、T🔷。第二群散牌包含沒梅花的 AK、AQ 等目前贏 KT 的手牌。這些牌當中能逼走多少，還要看對手怎麼防守。',null,'%',0)},
      {title:'拿 KT 打走 KQ 之後，剩下來的牌還怕 8 嗎？',paragraphs:[
        '回到翻牌雙過。小盲拿 K🔷T🔷 打 11.5bb，剛才挑的 K❤️Q♠️ 和 A🔷Q❤️ 都棄了八成以上。但把 LJ 所有能走到這裡的牌算進來，整體只棄約 17%，有約 75% 平跟。兩個好例子，代表不了整個範圍。',
        '假設 LJ 跟注。把每手牌走到轉牌的比例乘上這次跟注的比例，再拿掉和河牌撞牌的組合。現在重新在 8♠️ 和 8☘️ 上比較 KT 跟 KQ。',
        '8♠️ 發下來，KT 原先有約 91% 的底池，經過跟注篩選還能拿到 88%。換成 8☘️，則從 58% 降到 54%。當一張梅花就能做成同花，原本能靠 T 多拿的那段順子就沒那麼值錢。',
        '所以這手半詐唬有兩個好處。有機會先打掉一手會在你過牌後下注的 KQ，被跟後又還有幾張可以做出高一階順子的河牌。只記得「有四張 8 能成順」，就會把這四張牌估成一樣好。',
      ],chart:chart('翻牌雙過，LJ 跟了 11.5bb。小盲在不同河牌的攤牌勝率',()=>['8s','8c'].flatMap(river=>kingHigh.map(c=>[
        boardText(river)+'　'+c[0]+c[2],onEight(c,river,true)
      ])),'固定河牌再分配底池，平手各拿一半。這裡只算 LJ 平跟後的組合，沒算加注，也沒替河牌預設下注。')},
    ],
    rule:'比較兩手勝率接近的半詐唬候選時，把「補到能獨贏」、「只能平分」和「現在就有機會攤牌」拆開，再想自己希望哪一群牌棄掉。',
    transfer:'把小盲的 K🔷Q🔷 換成 K☘️Q☘️，還會想把 KQ 都留在過牌裡嗎？',
    resolution:'這手已經成花。翻牌雙過後有約 68% 打 11.5bb。如果翻牌跟了 4.6bb，卻有約 88% 過牌。看到 KQ 先辨認花色，再確認前一街怎麼走，才能知道這格牌在做什麼。',
  },
  {
    id:'four-turn-queens',title:'CO 過牌，BTN 拿 QQ 該推 47.9bb 還是打 16.7bb？',
    tags:['ChipEV','80bb','4bet','轉牌','CO','BTN','超對','同花聽牌'],
    ...example('QsQh',button[1],button[0],afterCall(lowCO),afterChecks(lowCO),lowCO+'-B',checked(lowCO),lowCO,quarter),
    intro:'80bb，CO 開到 2.3bb，BTN 加到 8bb，跟了 CO 的 21bb 四注。翻牌 7🔷6☘️5☘️，CO 打 11.1bb。BTN 拿 Q♠️Q❤️ 和 Q❤️Q☘️ 在這裡都全部跟注。轉牌 9☘️，CO 過牌。',
    question:'底池 66.7bb，後手 47.9bb。兩組 QQ 都很想下注，哪一組更願意留下籌碼打河牌？',
    feedback:'沒梅花的 QQ 幾乎全推。帶一張 Q☘️，攤牌勝率從 55.2% 升到 62.6%，下注卻縮成四分之一池。先別急著把這個差異解釋成怕出花，得先看 CO 過牌後有哪些牌需要防。',
    sections:[
      {title:'先分清楚誰在全下',followCombo:'QsQh',paragraphs:[
        'CO 自己在轉牌有約 28% 會推。這批牌已經不在眼前的範圍裡。現在是 CO 先過牌，輪到 BTN 拿 QQ 決定要不要主動推。兩個決定雖然都在同一張 9☘️，研究的對象正好相反。',
        'BTN 如果打 16.7bb 被跟，河牌底池來到 100.1bb，還有 31.2bb 能繼續打。直接推會讓對手現在就決定付不付這 47.9bb。如果對方跟了，所有河牌都要發完，QQ 要承受被反超的風險。',
        'CO 過牌不代表放棄。A☘️K☘️ 已經成了 A 高同花，有約 95% 過牌。8♠️8❤️ 是順子，也有約 95% 過牌。反而沒帶梅花的 A♠️A❤️ 有 96.5% 會先推。把所有強牌從過牌裡劃掉，會剛好看反。',
      ],chart:chart('CO 過牌後，BTN 這兩組 QQ 各用哪個尺寸？',()=>queens.flatMap(c=>[
        [boardText(c)+' 小注',rate(button[1],c,'R16.7')],[boardText(c)+' 全下',rate(button[1],c,'RAI')]
      ]),'兩個 99.6% 對應不同的尺寸。這裡的小注是 16.7bb。過牌與打 6.65bb 另計，因此同一手的兩欄不一定剛好加到 100%。',['raise','jam','raise','jam'])},
      {title:'翻牌有沒有收過 11.1bb，過牌的內容差很多',paragraphs:[
        '固定 BTN 拿 Q♠️Q❤️。另一條路是翻牌雙方過牌，9☘️ 落下 CO 再過。把 CO 所有跟這手 QQ 撞牌的組合拿掉，各自數兩群牌。一群是還沒成花的 AK，另一群是已經成順或成花的牌。',
        'CO 翻牌打過再停手，AK 這群從約 17% 增加到 31%。其中沒有梅花的 A♠️K❤️，河牌能靠 A 或 K 反超。帶一張梅花的 A♠️K☘️，還多了做成高同花的機會。BTN 拿 QQ 現在都領先，讓它們免費看河牌卻有代價。',
        '同時，CO 留下的順子和同花占比也翻倍了。拿 A☘️K☘️ 來說，翻牌打 11.1bb 的比例約四成，轉牌成花又多半過牌。這些能接大注的牌也在，所以還得比較保護一對 Q 和撞上強牌各要付多少代價。',
      ],chart:chart('BTN 拿 Q♠️Q❤️，兩群牌占 CO 轉牌過牌範圍多少？',()=>{
        const rows=button.map(id=>opponents(id,'QsQh'));
        return [
          ...rows.map((r,i)=>[(i?'打過':'雙過')+' 未成花 AK',share(r,x=>x.key.startsWith('AK')&&!suitedClubs(x))]),
          ...rows.map((r,i)=>[(i?'打過':'雙過')+' 順子或花',share(r,x=>suitedClubs(x)||x.key.includes('8')||x.key.startsWith('43'))])
        ];
      },'分母是 CO 走到轉牌再過牌的有效組合，兩條線分別約 13.17 和 17.51 組。A☘️K☘️ 只計入同花，帶 8 又成花的牌也只算一次。',null,'%',0)},
      {title:'改拿 Q☘️，哪幾張河牌就不用怕了？',paragraphs:[
        '讓 CO 拿 A♠️K❤️，先假設雙方都不再下注。面對沒有梅花的 QQ，三張 A 和三張 K 都能反超，四張 8 則讓公牌本身成順，雙方平分。固定兩手底牌後有 44 張河牌，QQ 能獨贏 34 張，加上四次平分，能分到 36 份。',
        '把 Q♠️ 換成 Q☘️，河牌 A☘️、K☘️ 都變成 QQ 做成同花獨贏，8☘️ 也從平分變成獨贏。多出兩份半底池，攤牌勝率就從約 82% 增到 88%。對付這一手 AK，打小留他進河牌的風險變低了。',
        '如果 CO 拿的是 A♠️K☘️，就算 QQ 也有梅花，第四張梅花來了還是輸。Q☘️ 的好處只剩下自己拿走一張對手的補牌。這組 AK 提醒你，有同花聽牌時，還要看補到的花夠不夠大。',
      ],chart:chart('CO 固定一張 A♠️，另一張 K 換花色。BTN 的攤牌勝率',()=>duels(button[1],queens,['AsKh','AsKc']),
        '對 K❤️，一張 Q☘️ 多守住約 5.7 個百分點。對 K☘️，只差一張河牌的份量，約 2.3 個百分點。這裡還沒用下注篩選對手。',null,'%',0),
        riverStudy:{board:nodes[button[1]].board,seats:['BTN','CO'],hands:[['QsQh','QhQc'],['AsKh','AsKc','AcKc']],initial:'8c'}},
      {title:'用過牌當基準，比較押大和押小的代價',paragraphs:[
        '剛才是指定對手拿 AK。現在換回 CO 完整的過牌範圍，讓每一手牌照原解回應。每組 QQ 各自跟過牌比，看看兩種尺寸的期望值。',
        'Q♠️Q❤️ 推比打 16.7bb 多約 0.11bb。Q❤️Q☘️ 若照樣推，卻比打 16.7bb 少了約 0.80bb。兩邊都有一個尺寸接近全用，記錯尺寸的成本相差七倍。',
        '沒梅花時，給兩張高牌免費看一張的代價比較高。自己有 Q☘️，對方沒梅花時多了幾張安全河牌，可以留更多籌碼到下一街。接著就看 CO 的 AK 遇到這筆 16.7bb，會拿哪些牌繼續。',
        '再看一手完全不用保護的牌。BTN 拿 8☘️7☘️ 已經是同花順，連 CO 慢打的 A☘️K☘️ 都贏不了它。它有約 68% 只打 6.65bb。當河牌不可能讓人反超，才真的可以把重心放在怎麼讓對手留下來。',
      ],chart:chart('BTN 各尺寸比同一手 QQ 過牌多賺多少？',()=>queens.flatMap(c=>[
        [boardText(c)+' 小注',relativeEV(button[1],c,'R16.7')],[boardText(c)+' 全下',relativeEV(button[1],c,'RAI')]
      ]),'帶 Q☘️ 時推比過牌還差。就算選擇主動下注，也不必把「有更多勝率」直接換算成「要打更大」。',null,'bb',0)},
      {title:'如果打了小注卻被推，Q❤️Q☘️ 要不要跟？',paragraphs:[
        '先看 CO。A♠️K❤️ 對這筆小注有 78.6% 棄牌，換成 A♠️K☘️ 就完全不棄。哪一組 AK 最愛把剩下的錢推進去？',
        '拿 K☘️ 的聽牌比已經成花的 A☘️K☘️ 更常推。只跟的話，A♠️K☘️ 可能連一對都沒有。直接推有機會讓目前領先的牌放棄，被 QQ 跟了還能靠高張或梅花反超。A☘️K☘️ 已經贏所有 QQ，反而能多給對方一張牌，看他願不願意再打。',
        '現在換到 BTN。打 16.7bb 後被推，還需補 31.2bb，跟完總池 162.5bb。只要能拿回約 19.2% 就夠了。扣掉 Q❤️Q☘️，按 CO 每一組牌實際全下的比例加權，這手 QQ 的攤牌勝率還有 40.61%。',
        '從被推這刻起算，跟注比棄牌多了約 34.79bb。小注讓聽牌有機會自己把錢推進來，這時你也得願意接。別把打小和準備棄牌當成同一件事。',
      ],chart:chart('面對 BTN 打 16.7bb，CO 各有多常過牌全下？',()=>['AsKh','AsKc','AcKc'].map(c=>[
        boardText(c),rate(quarter,c,'RAI')
      ]),'A♠️K❤️ 雖然多數棄牌，跟注 EV 卻高約 0.10bb，可能受解算收斂影響。這裡的回應只適用於小注，無法推算 BTN 直接推會被誰跟。','jam','%',0)},
    ],
    rule:'先確認對手哪些強牌留在過牌，再挑一手現在贏它、河牌卻可能被反超的牌。逐張看自己手上的花色能守住哪些河牌，才知道有多少理由現在就收大注。',
    transfer:'如果翻牌雙過、轉牌 CO 再過，還能沿用沒梅花就推的做法嗎？',
    resolution:'這時底池只有 44.5bb，雙方還有 59bb。Q♠️Q❤️ 有約 84% 過牌，Q❤️Q☘️ 卻仍有 86% 打四分之一池的 11.1bb。沒梅花的 QQ 權益更需要保護，但這次全下要冒的風險已經超過整個底池，對手過牌裡能趕走的高牌也不同了。',
  },
];
