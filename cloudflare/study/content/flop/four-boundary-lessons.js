import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

const prices=board=>['f80-co-btn-'+board+'-vs-R11p1','f80-lj-sb-'+board+'-X-vs-R11p5'];
const kings=prices('Ks7d2h'),queens=prices('QhQd6h');
const round=(n,d=2)=>+n.toFixed(d);
const pct=(n,d=1)=>round(n*100,d);
const sum=(rows,fn)=>rows.reduce((s,r)=>s+fn(r),0);
const mass=rows=>sum(rows,r=>r.reach);
const bettor=id=>nodes[nodes[id].parent].actor;
const compare=(ids,label,fn)=>ids.map(id=>[bettor(id)+' '+label,fn(id)]);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const pocketCalls=(id,key)=>{
  const group=suitDecisions(id,key),call=index(id,'C');
  return pct(sum(group,r=>r.reach*r.freq[call])/mass(group));
};

// Fix the defender's cards before counting compatible bets. Each bettor's
// reach already includes the exact choice of preflop line and flop size.
function againstJacks(id,match){
  const bets=jointDeal(id).find(p=>p.pos===bettor(id)).rows;
  const possible=legalReplies('JdJc',bets);
  return pct(mass(possible.filter(r=>match(r.key.slice(0,2))))/mass(possible));
}

const shove=(id,hand)=>replyEquity(id,hand).actions.find(a=>a.code==='RAI');
function jamMix(id,match){
  const rows=legalReplies('AsKs',suitDecisions(id));
  const jam=index(id,'RAI');
  const part=sum(rows.filter(r=>match(r.combo)),r=>r.reach*r.freq[jam]);
  return pct(part/shove(id,'AsKs').mass);
}

// Both players matched the last preflop raise. The prior bet counts toward
// the bettor's all-in commitment, not toward the chips still owed.
function callPrice(id){
  const {pot,seats}=planReplay(nodes[id]).steps.at(-1);
  const cost=seats.find(s=>s.name===bettor(id)).behind;
  const push=seats.find(s=>s.name===nodes[id].actor).behind;
  return {cost,final:pot+cost+push};
}

// One unilateral change at a time. Remove only the mass this hand shoves
// and its own share of the showdown result, leaving every other hand alone.
function sensitivity(){
  const id=queens[1],hero='AsKs',all=shove(id,hero);
  const {cost,final}=callPrice(id);
  const removed=['AhJh','AcQc','ThTd'];
  const shares=showdownRates(nodes[id].board,hero,removed);
  const net=q=>round(final*q-cost);
  return [['原本範圍',net(all.equity)],...removed.map((c,i)=>{
    const row=suitDecision(id,c),part=row.reach*row.freq[index(id,'RAI')];
    const q=(all.mass*all.equity-part*shares[i])/(all.mass-part);
    return ['少 '+boardText(c),net(q)];
  })];
}

function evidence([co,lj],combo){
  const nodeIds=[nodes[lj].parent,lj,nodes[co].parent,co];
  return {nodeIds,spectrum:nodeIds[0],focus:handClass(combo),replyStudy:{id:lj,combo}};
}

export const fourBoundaryLessons=[
  {
    id:'four-boundary-kings',title:'K♠️7🔷2❤️，QQ 在哪一桌比較容易向 JJ 拿價值？',
    tags:['Chip EV','80bb','4bet','CO','BTN','LJ','SB','QQ','JJ','過牌加注'],
    ...evidence(kings,'QhQc'),
    holding:'QhQc',
    intro:'8 人桌 80bb，CO 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。換一桌，LJ 也開到 2.3bb，小盲加到 10.3bb，LJ 加到 22bb，小盲跟。兩次都翻出 K♠️7🔷2❤️，最後一次加注的人都拿 Q❤️Q☘️。',
    question:'在 CO 先打 25% 底池，和在 LJ 等小盲過牌再打，哪一手 QQ 被跟以後還比較有機會贏？',
    feedback:'下注前，LJ 的 QQ 對小盲過牌範圍有 69.6% 權益，CO 對 BTN 則有 63.3%。如果只看這兩個數字，很容易選 LJ。先想一下，領先比較多的那一桌，有多少落後的牌願意跟進來？',
    sections:[
      {title:'原本快七成的權益，怎麼一被跟就剩三成多？',followCombo:'QhQc',paragraphs:[
        'CO 面對 44.5bb 的底池，這手牌有 86.2% 打 11.1bb。LJ 面對 46bb，則有 87.9% 打 11.5bb。固定自己的 Q❤️Q☘️，先拿掉對方所有用到這兩張牌的組合，才知道兩次打出去實際會碰到誰。',
        'CO 打出去，對手大約三分之一棄牌、三分之二跟，剩下不到千分之一加注。LJ 這邊幾乎倒過來，小盲棄牌將近三分之二，還有約 4% 會加注。把兩邊各自跟注的牌發到河牌，QQ 的優勢就換邊了。',
        '那些被逼走的牌也有價值。小盲棄牌的牌原本平均能分到約 12% 的底池，乘上它們出現的機率，QQ 讓對手放棄了約 7.8% 的權益。CO 這邊只有約 3.7%。算進後面各街，LJ 這手 QQ 打小注比過牌多賺約 0.44bb，CO 則多賺約 0.30bb。',
        '小盲加到 34.25bb，LJ 的 Q❤️Q☘️ 對這一注有約 29.9% equity。現在補 22.75bb，跟完底池 114.5bb，跟注額只占 19.9%。但兩人還各有 23.75bb，下一街仍可能要棄牌。這兩個比例還不能直接用來判斷跟注是否賺錢。',
      ],chart:chart('固定 Q❤️Q☘️ 打 25% 底池，對手的去留與自己被跟後的權益',()=>[
        ...compare(kings,'對手棄牌',id=>pct(replyEquity(id,'QhQc').fold.share)),
        ...compare(kings,'對手跟',id=>pct(replyEquity(id,'QhQc').call.share)),
        ...compare(kings,'被跟權益',id=>pct(replyEquity(id,'QhQc').call.equity))],
        '前四條用對手整個範圍當分母。最後兩條只和跟注的牌比。小盲願意跟注的那一群，已經比 BTN 的跟注範圍難打得多。',['fold','fold','call','call',null,null])},
      {title:'先把小一點的口袋對找回來',paragraphs:[
        'BTN 拿 99、TT、JJ，遇到 11.1bb 都跟。把每一組花色乘上它翻前跟進來的比例，三種牌合計約 6.11 組。小盲原本帶進這個決定的同三種牌有約 9.36 組，看起來願意跟注的牌更多。',
        '但小盲拿 JJ 只跟約六分之一，TT 和 99 跟得更少。把剛剛的 9.36 組各自乘上跟注頻率，最後只剩 0.77 組。兩桌的差異，到了這一步才真正拉開。',
        '順著口袋對再往下看，BTN 的 66 全部棄牌，55 卻有約 34% 跟注。拿 5🔷5❤️，擋掉 CO 常打小注的 K🔷5🔷 和 K❤️5❤️。換成 6🔷6❤️，擋到的是還落後你的 A🔷6🔷 和 A❤️6❤️。兩手跟注分別賺約 0.16bb、虧約 0.29bb。這是接近跟棄邊界時值得檢查的阻擋差異，不能只靠四組牌解釋全部 EV。',
      ],chart:chart('面對 25% 底池，這三種對子各有多少會跟？',()=>['JJ','TT','99'].flatMap(h=>
        kings.map(id=>[nodes[id].actor+' '+h,pocketCalls(id,h)])),
        'BTN 跟的 99 甚至比小盲跟的三種對子加起來還多。回顧自己拿 QQ 打小注的牌局，可以先從這幾手最可能跟注的牌查起。','call')},
      {title:'如果坐在對面拿 JJ，兩次要抓的牌一樣嗎？',paragraphs:[
        '現在把 QQ 放回去，改成固定跟注方拿 J🔷J☘️。對方有哪些牌會打 25% 底池？光是前面看的 Q❤️Q☘️，CO 翻前帶進完整一組，LJ 卻只帶進約 0.11 組。每一手都要再乘上打這個尺寸的比例，扣掉用到這兩張 J 的牌，CO 共約 42.68 組，LJ 只有約 6.35 組。',
        '先數 AA 和 AK。CO 有約 12 組，LJ 不到 3 組，除以各自的總量，卻是 LJ 那一邊比較密。再找 JJ 能贏的口袋對，從 TT 往下算，扣掉已經中三條的牌。CO 還有 99、88 等牌願意打，LJ 這邊只找到 TT。',
        '小盲這手 JJ 有 32.6% 攤牌權益。花 11.5bb 爭跟完的 69bb，假設直接攤牌只需要 16.7%。可是後面還有 46.5bb，小盲又得先行動。若轉牌對手再推，JJ 現在領先的那些 A high 未必都會推，JJ 也未必能看到河牌。原解跟注 EV 只剩約 0.04bb。BTN 的同一手 JJ 跟注還有約 6.62bb。',
      ],chart:chart('固定對手拿 J🔷J☘️，這三群牌各占下注範圍多少？',()=>[
        ...compare(kings,'AA、AK',id=>againstJacks(id,r=>r==='AA'||r==='AK')),
        ...compare(kings,'小對子',id=>againstJacks(id,r=>r[0]===r[1]&&'T986543'.includes(r[0]))),
        ...compare(kings,'A high',id=>againstJacks(id,r=>r[0]==='A'&&!'AK72'.includes(r[1])))],
        '反直覺的地方是 LJ 連沒配到的 A high 占比都更高。少了很多比 JJ 小的對子，同時多了 AA 和 AK，只數對手有多少 A high，會高估 JJ 能安心跟注的程度。')},
      {title:'小盲拿 KQ 比 AK 更常加注',paragraphs:[
        '小盲面對 11.5bb，最常加到 34.25bb。拿 A♠️K🔷，只跟比加到這裡多約 1.13bb。換成 K🔷Q🔷，差距縮到約 0.05bb，有三成多會加注。',
        '試著讓 LJ 拿 A☘️J🔷，這手有八成多打小注。轉牌來張 A，能超過 KQ，遇到 AK 卻讓對方補成兩對。KQ 加注若能逼 A high 棄牌，保護的效果比 AK 大。AK 還有理由留住那些可能再補到一對的 A high。實際哪些牌會跟這次加注，單看小盲的解還不能確定。',
        '再把 Q❤️Q☘️ 放回 LJ 手上。公共牌用了 K♠️，自己拿了 Q❤️ 和 Q☘️，小盲的同花 KQ 就只剩 K🔷Q🔷。若改拿 Q♠️Q☘️，又多放回一手 K❤️Q❤️。光是同花 KQ 加到 34.25bb 的分量，就從約 0.23 組增加到 0.47 組。',
      ],chart:chart('小盲面對 LJ，這四手各有多常加到 34.25bb？',()=>['AsKd','KdQd','AhAc','Ah5h'].map(c=>
        [boardText(c),pct(suitDecision(kings[1],c).freq[index(kings[1],'R34.25')])]),
        '這個尺寸也會出現 AA 和帶後門花的 A high。拿 A❤️5❤️ 時，加注的比例仍有一成多，跟注的 EV 卻比較高。低頻混合可能受收斂誤差影響，不能把每一點頻率都當成非做不可的理由。','raise')},
    ],
    rule:'打小注前，先估計有多少比自己小的對子真的會跟注。遇到加注，再檢查自己的花色擋住了哪些頂對。兩個問題用到的對手範圍不同。',
    transfer:'LJ 拿 Q❤️Q☘️ 被加到 34.25bb，對這群牌還有 29.9% 權益。補 22.75bb 爭 114.5bb，約需 19.9%。這就能確定該跟嗎？',
    resolution:'還有 23.75bb 可以在後面下注。若要用 19.9% 當成跟注門檻，得假設剩下都過牌。這兩桌連翻前的對手、加注尺寸、到翻牌的範圍和行動順序都換了，不能只用有沒位置解釋差別。',
  },
  {
    id:'four-boundary-queens',title:'Q❤️Q🔷6❤️，AK 打小注被推，拿著 A❤️ 為什麼更難跟注？',
    tags:['Chip EV','80bb','4bet','CO','BTN','LJ','SB','AKs','AKo','跟注全下','同花聽牌'],
    ...evidence(queens,'AsKs'),
    holding:'AsKs',
    intro:'8 人桌 80bb，LJ 拿 A♠️K♠️ 開到 2.3bb，小盲加到 10.3bb，LJ 回加到 22bb，小盲跟。翻牌 Q❤️Q🔷6❤️，小盲過牌。底池 46bb，LJ 打 11.5bb，對手直接推剩下的 58bb。',
    question:'小盲拿哪些牌推，你還有足夠的勝率可以跟？如果把 A♠️ 換成 A❤️，跟注全下會比較舒服嗎？',
    feedback:'先拿小盲的 A❤️J❤️ 試一下。這手有最大同花聽牌，卻還得追你的 K 踢腳。兩家從這裡攤牌，A♠️K♠️ 還有約 49.6% 權益。拿走 A❤️，確實少遇到強聽牌，也少了好幾手你願意用這個價格跟注的牌。',
    sections:[
      {title:'小盲推得更勤，跟注全下的價格也更便宜',followCombo:'AsKs',paragraphs:[
        '另一桌由 CO 拿同一手 A♠️K♠️ 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。CO 先打 11.1bb，遇到 BTN 推 59bb，還要補 47.9bb。翻牌原本有 44.5bb，雙方各放進 59bb，跟完共 162.5bb。',
        '回到 LJ，小盲有 0.86% 加到 34.25bb，13.33% 直接推，合計才是權益圖上的 14.19% 加注。若小盲直接全下，LJ 要補 46.5bb 爭取 162bb，跟注後就攤牌。直接用還要補的籌碼除以最後的底池，就能算出打平需要的權益。',
        '固定 A♠️K♠️，BTN 約 6.3% 直接推，連小盲的一半都不到。CO 跟注全下比棄牌多約 5.36bb。LJ 的數字要看到小數點後三位，權益 28.689%，打平需要 28.704%，跟注全下只少約 0.02bb，實戰可以當作打平。在 LJ 這桌，小盲更常推，你要補的籌碼更少，跟注能多賺的籌碼卻幾乎歸零。',
      ],chart:chart('A♠️K♠️ 被跟、被推各有多少攤牌權益？跟注全下需要多少？',()=>[
        ...compare(queens,'被跟',id=>pct(replyEquity(id,'AsKs').call.equity,3)),
        ...compare(queens,'被推',id=>pct(shove(id,'AsKs').equity,3)),
        ...compare(queens,'打平',id=>{const {cost,final}=callPrice(id);return pct(cost/final,3)})],
        '在 LJ，對手只跟時 AK 的權益反而更低。這個數字包含後續都不再下注的假設。只有面對全下，才可以直接拿被推的權益和打平門檻比較。')},
      {title:'兩家全下都有約四成同花聽牌，為什麼 CO 更好跟？',paragraphs:[
        '固定我們拿 A♠️K♠️，扣掉對手會撞牌的組合，剩下的逐一乘上他全下的頻率。CO 遇到 BTN 全下，對方約有 39% 拿兩張紅心。LJ 遇到小盲全下，對方約有 42% 拿兩張紅心。若只比對方有多少同花聽牌，乍看會以為 LJ 更適合跟注。',
        '再看三條。拿 A☘️Q☘️ 面對小注，BTN 每次都跟，小盲卻有約 69% 全下。你拿 A♠️K♠️，A♠️ 讓對手拿不到 A♠️Q♠️，卻沒擋到 A☘️Q☘️。碰上這手三條，你只剩約 2% 權益。所有 AQ 合起來，在 BTN 的全下範圍裡幾乎找不到，在小盲的全下範圍裡卻占了兩成多。',
        '那 BTN 全下最常拿的是什麼？TT 就占了將近三分之一。BTN 拿 T♠️T☘️ 有 63.6% 直接推，對上我們的 A♠️K♠️ 仍然領先，卻有兩張高牌要躲。換成 J♠️J🔷，反而幾乎全部跟注。假如 CO 拿 AJ，轉牌來 J 會反超 TT，遇到 JJ 卻讓 BTN 補成葫蘆。JJ 留下對方較弱的牌也有價值。',
      ],chart:chart('固定 A♠️K♠️，三類牌各占對手全下範圍多少？',()=>[
        ['兩張紅心',c=>c[1]==='h'&&c[3]==='h'],
        ['TT',c=>handClass(c)==='TT'],['AQ',c=>handClass(c).startsWith('AQ')],
      ].flatMap(([label,test])=>queens.map(id=>[nodes[id].actor+' '+label,jamMix(id,test)])),
        'AK 對 T♠️T☘️ 有約 24.8% 權益，對 A☘️Q☘️ 卻只剩約 2%。把兩桌的同花聽牌放在一旁，看全下裡的成牌有多少是兩對、多少是三條。這些牌會直接影響我們跟注全下能拿回多少底池。','jam')},
      {title:'同一張 K🔷，換一張 A 會拿掉哪些全下？',paragraphs:[
        '把開頭的牌換成 A❤️K♠️，跟注全下只剩 17.7% 權益。從同花換成不同花，會不會也有影響？試著把兩手的 K 都換成 K🔷。拿 A♠️K🔷，小盲全下時約 42% 拿同花聽牌，AQ 約占 22%。換成 A❤️K🔷，同花聽牌只剩約 9%，AQ 卻接近四成。Q❤️ 已經在桌上，拿走 A❤️ 不會擋到同花的 AQ，原本被 A♠️ 擋住的 A♠️Q♠️ 還回來了。',
        '再數小盲的 AA。A♠️A🔷 有 99.2% 推，A❤️A🔷 卻幾乎都只跟。拿 A❤️ 除了擋住小盲的最大同花聽牌，還會讓前一種積極推的 AA 留在對方手上。兩種 AK 被推的機率都在一成二到一成三附近，真的遇到全下，對手的牌卻差很多。',
        '別忘了翻前的比例。這條線每一組不同花 AK 只帶進約 0.014 組，同花 AK 卻有約 0.52 組。拿不同花做對照，方便固定其中一張牌看阻擋。實戰常走到這裡的是同花 AK。兩張都拿紅心，現在自己只差一張紅心就有同花，跟注全下又有足夠的權益了。',
        'AA 也看得到同一張 A❤️ 的兩面。在 LJ 拿 A♠️A🔷，對小盲全下有 61.4% equity。換成 A❤️A🔷，除了少遇到紅心聽牌，也把 A♠️Q♠️ 還給小盲，AQ 在全下裡從 19% 增加到 44%，AA 只剩約 50.2%。換成 CO 對 BTN，BTN 很少拿 AQ 推。這次換入 A❤️，AA 反而從 81.9% 升到 89%。',
      ],chart:chart('LJ 下注後，對小盲跟注與直接推的攤牌權益',()=>['AsKd','AhKd','AhKh'].flatMap(c=>[
        [boardText(c)+' 被跟',pct(replyEquity(queens[1],c).call.equity)],
        [boardText(c)+' 被推',pct(shove(queens[1],c).equity)]]),
        '一張紅心要連發兩張才有同花。A❤️K🔷 比 A♠️K🔷 更能應付跟注的牌，卻更怕小盲推。分開檢查兩種回應，才看得出這張阻擋牌的代價。')},
      {title:'剛好打平的 A♠️K♠️，對手少推一手會差多少？',paragraphs:[
        '回到開頭那手。小盲所有直接推的牌加起來約 3.74 組。其中 A❤️J❤️ 有約 0.71 組走到這裡，乘上 69.5% 的全下頻率，約有半組，已經占了整段推牌的一成三。',
        '假設小盲拿 A❤️J❤️ 全部改成跟注，其他牌照舊。先把那半組從全下範圍拿掉，也扣掉 AK 碰上它能分到的那一份，再除以剩下的組合數。A♠️K♠️ 跟注全下的權益會從約 28.7% 掉到 25.5%。',
        '另做一次試算。小盲拿所有聽牌照原來的頻率全下，只把 A☘️Q☘️ 改成每次慢打。這次跟注全下權益反而會升到約 33.3%。兩個假設只動了一手牌，方向完全相反。這是在原來價格下單獨調整全下範圍的試算，對手改了打法，雙方重新求解的結果還會變。',
      ],chart:chart('每次只移走一手，小盲仍推時，LJ 跟注全下比棄牌多賺多少？',sensitivity,
        '拿掉 T❤️T🔷，跟注全下也稍微變好。雖然 TT 比三條弱得多，AK 對它只有約 23.1% 權益，還是低於打平門檻。判斷對方少推一手的影響，得看你對那手能分到多少。',null,'bb')},
    ],
    rule:'遇到接近打平的價格，先挑一手對手可能拿去慢打的強牌，再挑一手可能只跟的聽牌。分別把它們從對手的全下範圍移除，看看自己跟注的 EV 往哪邊變。',
    transfer:'拿 A❤️ 擋住抽花，連自己拿 AA 也會比較不想看到全下嗎？',
    resolution:'LJ 拿 A♠️A🔷 對小盲推有 61.4% 權益，換成 A❤️A🔷 剩 50.2%。少遇到抽花，卻放回 A♠️Q♠️，小盲推牌裡的 AQ 從 19.3% 增加到 43.5%。換到 CO，BTN 很少拿 AQ 推，相同的換牌反而讓 AA 的權益從 81.9% 升到 89%。兩桌的翻前行動、下注價格、對手和翻牌行動順序都變了，這張 A❤️ 的作用取決於對手拿哪些牌推。',
  },
];
