import nodes from '../../data.js';
import {replyEquity} from '../../reply-equity.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {jointDeal} from '../../deal-mass.js';
import {pct} from '../../frequency.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import spreads from '../../report-spread.json' with {type:'json'};
import {spreadId} from '../../report-routes.js';

const q='f80-hj-co-Qh8d7h',k='f80-hj-co-Kh8d7h',n='f80-lj-btn-9h8d7h',a='f80-lj-btn-AhKhQd';
const qx=q+'-X',nx=n+'-X';
const qb=q+'-vs-R11p5',kb=k+'-vs-R11p5';
const qp=qb+'-vs-RAI',kp=kb+'-vs-RAI',nb=n+'-vs-R11p1';
const jamIndex=id=>nodes[id].actions.findIndex(a=>a.code==='RAI');
const jamRate=(id,combo)=>round(100*suitDecision(id,combo).freq[jamIndex(id)],1);
const shoves=(id,key)=>round(sum(suitDecisions(id,key),r=>r.reach*r.freq[jamIndex(id)]),3);
const king={depth:80,pot:'4bet',opener:'HJ',defender:'CO',role:'oop',family:'king',spread:'matched'};
const run={...king,opener:'LJ',defender:'BTN',family:'run'};
const checked={...king,role:'ip'};
const round=(v,digits=2)=>+v.toFixed(digits);
const rate=(id,code)=>round(100*nodes[id].actions.find(a=>a.code===code).freq);
const bet=id=>round(100*(1-nodes[id].actions.find(a=>a.code==='X').freq));
const value=id=>round(100*nodes[id].equity[nodes[id].actor]);
const pick=(id,pos,keys)=>jointDeal(id).find(p=>p.pos===pos).rows.filter(r=>keys.includes(r.key));
const sum=(rows,fn)=>rows.reduce((s,row)=>s+fn(row),0);
const combos=(...args)=>round(sum(pick(...args),r=>r.reach));
const share=(...args)=>round(100*sum(pick(...args),r=>r.p),1);
function equity(...args){
  const rows=pick(...args);
  return round(100*sum(rows,r=>r.p*r.equity)/sum(rows,r=>r.p));
}
const ak=['AKs','AKo'],aq=['AQs','AQo'];
const series=(id,matchup,combo,[first,...refs],tags,body)=>dealLesson(first,combo,refs,{
  id:'fourbet-texture-'+id,matchup,
  tags:['Chip EV','80bb','4bet',matchup.opener,matchup.defender,...tags],...body
});
const source=()=>spreads[spreadId(checked,checked.role)][checked.family];

export const fourbetTextures=[

  series('queen',king,'KsQc',[q,k,qb,kb,'d80-HJ-CO-3','d80-HJ-CO-4'],['頂對','單 K 或 Q','組合數'],{
    title:'拿 KQo 都是頂對。Q87 怎麼常過，K87 卻會打到半池？',
    holding:'KsQc',
    intro:'有效籌碼 80bb，HJ 開到 2.3bb，CO 3bet 到 8bb。其他人都棄牌，HJ 加到 21.8bb，CO 跟。現在底池 46.1bb，後手 58.2bb。拿 K♠️Q☘️ 坐在 HJ，把兩張翻牌放在一起看，Q❤️8🔷7❤️、K❤️8🔷7❤️。',
    question:'兩次都是頂對，兩次都沒紅心。從四分之一池加大到半池，你最擔心哪幾手牌跟注？',
    feedback:'兩張翻牌都有相同的聽牌。T9 都有雙頭順，等 6 或 J，兩張紅心也都在聽同花。先回到翻前最後一次跟注，算算兩家各剩幾組 AK。',
    sections:[
      {title:'翻前把 AK 拿去推，翻出 K 就少了一批頂對',paragraphs:[
        'HJ 拿到 AKo 面對 8bb，約八成八加到 21.8bb。CO 拿 AKo 面對這次 4bet，約九成直接推。這裡有個很容易忽略的小地方，CO 推完，即使 HJ 跟了，也不會走到我們現在看的這個翻牌決策。',
        '所以兩個人翻前明明都會積極打 AK，到了這個底池，HJ 還有十幾組，CO 卻只剩一組左右。先把同花和不同花合起來，再把撞到公共牌的花色扣掉。'
      ],chart:chart('翻牌發完，兩邊各帶進多少 AK',()=>[
        ['Q87 · HJ',combos(q,'HJ',ak)],['Q87 · CO',combos(q,'CO',ak)],
        ['K87 · HJ',combos(k,'HJ',ak)],['K87 · CO',combos(k,'CO',ak)]],
        '翻出一張 K，兩邊的 AK 都少了約四分之一。這時 HJ 還有將近 11 組頂對頂踢，CO 卻只剩約 1 組。組數已乘上翻前走這條路的頻率，還沒指定另一家的底牌。',null,' 組')},
      {title:'同一張 K，幫 HJ 的 AK，也讓 CO 的 AQ 落空',paragraphs:[
        '在 Q high 面，HJ 很大一部分的 AK 只有兩張高牌。對面的 AQ 已經是頂對頂踢。把 Q 換成 K，AK 成了頂對頂踢，AQ 卻只剩 A high。就算轉牌補到 A，撞上 AK 仍然會輸給兩對。',
        '可以把這件事量出來。拿一組 HJ 的 AK，逐一配給不撞牌的 CO 底牌，再依雙方到達這裡的機會算平均勝率。接著換 CO 的 AQ 做一次。這樣會把你拿 A 以後，對方能拿 AA 的組合變少這件事也算進去。',
        'HJ 的範圍勝率從 49.04% 升到 56.83%，相差不到 8%。單看 HJ 的 AK 和 CO 的 AQ，兩者的勝率一升一降，和各自原來的勝率都相差超過 30%。'
      ],chart:chart('只換一張高牌，兩群牌的勝率往相反方向走',()=>[
        ['HJ AK · Q87',equity(q,'HJ',ak)],['HJ AK · K87',equity(k,'HJ',ak)],
        ['CO AQ · Q87',equity(q,'CO',aq)],['CO AQ · K87',equity(k,'CO',aq)]],
        '這裡固定的是牌型。沒有紅心、帶一張紅心、兩張紅心，仍依各組合實際能配到的對手加權。')},
      {title:'固定小注 11.5bb。CO 拿 TT 還能跟嗎？',paragraphs:[
        '假設你坐 CO，手上是 TT。Q87 上，對方沒中的 AK 還落後你。到了 K87，這批 AK 全都超過你了。同樣面對 11.5bb，這個差別足以讓 TT 改成棄牌嗎？',
        '跟完底池 69.1bb。假設雙方接下來都過牌，11.5 ÷ 69.1 約為 16.6%，是跟注不虧所需的勝率。但跟完還有 46.7bb，轉牌若再遇到全下，得再補將近七成底池才能看到河牌。',
        'Q87 上，TT 跟注 99.4%，跟注比棄牌多賺 2.75bb。到了 K87，TT 仍跟 85.2%，但跟注的優勢只剩 0.8bb。再低一級的 99 變化更大，跟注率從 99.1% 降到 50%。',
        '為什麼 TT 還能跟？看 HJ 的小注裡有多少沒中的牌。K87 上，HJ 拿 AKo 約 82% 打 11.5bb，拿 AQo 也約 84% 打同樣大小。TT 輸給前者，還領先後者。這是小注的回應，遇到半池得另算。'
      ],chart:chart('兩張翻牌上，HJ 多常下注？多常打 11.5bb？',()=>[
        ['Q87 · 下注',bet(q)],['K87 · 下注',bet(k)],['Q87 · 11.5bb',rate(q,'R11.5')],['K87 · 11.5bb',rate(k,'R11.5')]],
        '四列都以 HJ 在該翻牌的完整範圍為分母。K87 上，每 100 次輪到 HJ，約有 79 次打 11.5bb。','raise')},
      {title:'回到 KQo。打大一點，最擔心誰跟？',paragraphs:[
        '拿 KQ 在 Q87，最不想收的跟注之一是 AQ。手上一張 Q 會減少 AQ，仍擋不到 AA。CO 翻前願意把 AA 留下來，這兩群牌都先算進去，才知道為什麼頂對不急著把底池造大。',
        '換到 K87，能用更好踢腳壓住 KQ 的是 AK。前面算過了，CO 只剩約一組，再指定手裡的 K 還會更少。CO 仍有 AA 和 88、77，KQ 也會輸。考慮打半池時，再問自己一題。剛才願意跟小注的 TT、99 和聽牌，換成 23.05bb 還肯跟多少？',
        '這裡看所有 KQo 的平均。開頭那組 K♠️Q☘️ 在 Q87 過牌約 64%，K87 則約 62% 打半池。方向相同，比例會隨花色改變。接近的 EV 也可能受求解收斂精度影響，不需要硬背每個花色的精確比例。'
      ],chart:chart('HJ 拿 KQo，兩張翻牌分別怎麼打',()=>[
        ['Q87 · 過牌',pct(q,x=>x.code==='X','KQo')],['K87 · 過牌',pct(k,x=>x.code==='X','KQo')],
        ['Q87 · 半池',pct(q,x=>x.code==='R23.05','KQo')],['K87 · 半池',pct(k,x=>x.code==='R23.05','KQo')]],
        '在 K87，HJ 拿 KQo 比整體範圍更常打半池。每張翻牌只列出過牌和半池，兩者加起來沒到 100%，因為還有 25% 底池等選項。',['call','call','raise','raise'])}
    ],
    transfer:'換成一位翻前會把 AKo 大量平跟 4bet 的對手。翻出 K87，拿 KQo 的半池下注還有一樣吸引人嗎？',
    resolution:'先假設其他牌照舊。多帶進來的 AK 正好是會跟、又贏過你的牌，KQo 打大就更難從較差的牌補回成本。這時值得重新比較小注與半池。改動翻前範圍之後的確切頻率，得另行求解。',
    rule:'看頂對能收多大，先沿著翻前最後一次跟注，找出會壓住你的那一手。Q high 面查 AQ，K high 牌面查 AK，兩手在翻前用來推和跟的比例可能差很多。'
  }),

  series('checked',checked,'AcQd',[qx,q,'d80-HJ-CO-4'],['條件機率','過牌範圍','小注'],{
    title:'CO 逐張翻牌平均下注 46%，為什麼過到你卻是 68%？',
    intro:'80bb，HJ 開到 2.3bb，你在 CO 3bet 到 8bb。HJ 再加到 21.8bb，你跟注。底池 46.1bb。先挑翻牌只有一張 K 或 Q，另外兩張都是低牌的情況，看看 HJ 過牌後，哪些牌值得自己下注。',
    question:'要估計 HJ 過牌以後，CO 多常下注，可以直接抄翻牌報表的平均值嗎？',
    feedback:'假設桌上有兩疊牌，一疊 K high，一疊 Q high。先讓 HJ 決定要不要下注，把他下注的牌全部拿走。現在輪到 CO，還留在桌上的兩疊牌，厚度差很多。這個差別正好能解釋兩個數字。',
    sections:[
      {title:'先看同一組裡，有多少翻牌真的會打 46%',paragraphs:[
        '先限制範圍。這組是單 K 或 Q，另外兩張都比 T 小。成對、同花面和已經有機會成順的翻牌另分一組。把不同花色的組合攤開，共 3,300 種。每種翻牌都先假設 HJ 過了，再看 CO 怎麼打。',
        '把 CO 的下注頻率從小到大排，會看到兩群很密的地方。一群大多只打兩成多，另一群打六成多。夾在中間的四成到五成，竟然一張都沒有。',
        '所以即使報表上 45.94% 算得很精確，到了某一張具體翻牌，下注頻率仍然可能離 46% 很遠。這就是先分組之後，還要再看組內分布的原因。'
      ],chart:chart('CO 下注頻率落在各區間的翻牌數',()=>source().bins.slice(2,7).map((n,i)=>[
        (20+i*10)+'% 至 '+(30+i*10)+'%',n]),
        '區間含下限、不含上限。這裡先看平均值附近的五格，另有 156 種翻牌落在 70% 到 80%。下方完整分布可看全部區間。',null,' 種')},
      {title:'再把行動權交還給 HJ',paragraphs:[
        '拿 K❤️9🔷3☘️ 跟 Q❤️9🔷3☘️ 比。先假設 HJ 過牌，CO 分別打 20.73% 和 66.76%。可是第一張 HJ 幾乎全打，第二張 HJ 約 37% 過牌。你坐在 CO 看到 HJ 過牌，通常是哪張？',
        '先想像兩張翻牌各發一萬次。K high 那一萬次，HJ 只過約兩次，CO 平均下注不到一次。Q high 那一萬次，HJ 過約 3,700 次，CO 下注將近 2,500 次。K high 這一例太少過到 CO，別把那 20.73% 當成穩定的實戰頻率。',
        '把這個算法用到全部 3,300 種翻牌，先對每一張算「HJ 過牌率 × CO 下注頻率」，再依這種牌面有多少個實體組合加權，最後換成每 100 次來看。'
      ],chart:chart('每 100 次這類翻牌，第一筆錢是誰放的？',()=>{
        const {lead,after}=source().flow;
        return [['HJ 先下',round(lead)],['CO 先下',round(after)],['雙方過牌',round(100-lead-after)]];
      },'過到 CO 的機會有 16.76 次，要把雙方都過的 5.42 次也算回去。這是依報表的組合數換算，未另按兩家翻前範圍重算每張翻牌出現的機率。',null,' 次')},
      {title:'把分母換成真的輪到 CO 的那幾次',paragraphs:[
        '現在手上有兩個數字。CO 有 16.76 次可以決定，其中 11.34 次選擇下注。把後者除以前者，就得到約 67.64%。如果把平均過牌率乘上 45.94%，只能算出 7.70 次，少掉的正是過牌集中在某些翻牌上的影響。',
        '回到 Q❤️8🔷7❤️ 這一張。HJ 會過約 61%，在這條路上 CO 打約 69%。這個比例跟剛才的 68% 很接近。不過單一翻牌能直接查，整組平均則能幫你估算，這一類翻牌過到 CO 時，他多常會下注。'
      ],chart:chart('三個下注頻率各自回答的問題',()=>{
        const {lead,after,ip}=source().flow;
        return [['逐張平均',round(ip)],['過到 CO',round(100*after/(100-lead))],['只看 Q87',bet(qx)]];
      },'逐張平均適合比較牌面，第二根適合估計看到過牌後的出手頻率，最後一根才是這張翻牌的策略。','raise')},
      {title:'為什麼 HJ 願意過的牌面，CO 又特別想打？',paragraphs:[
        'Q❤️8🔷7❤️ 上，HJ 剛好有不少沒中的 AK。等 HJ 過牌後，扣掉撞到 CO 底牌的組合，每四手裡還有一手多是 AK。CO 拿 AQo 想下注四分之一池，可以先問 HJ 願不願意用較弱的 Q、JJ 或 AK 跟注。較弱的 Q 跟了能讓你拿價值，JJ 就算棄了，也放棄了補到暗三條的機會。',
        '可是看到過牌不能直接排除強牌。HJ 拿 AA 仍有四成多過，拿 QQ 翻成三條更有六成多過。CO 自己拿 AQ 還會擋到這兩手，拿 T9s 卻都擋不到。先看 HJ 整段範圍，再扣掉自己兩張牌，是兩道不同的問題。',
        '這也能從尺寸看出來。CO 拿 AQo，約 61% 打 11.5bb，另有 33% 打 4.6bb。拿 T9s 雖然有雙頭順，約 47% 選 4.6bb，11.5bb 卻不到 5%。一樣能下注，想讓哪些牌跟注、遇到反擊能不能舒服地繼續，會影響你願意先投入多少。'
      ],chart:chart('Q87，HJ 過牌後還剩下什麼？',()=>[
        ['AK',share(qx,'HJ',ak)],['AA',share(qx,'HJ',['AA'])],['QQ',share(qx,'HJ',['QQ'])]],
        '以 HJ 過牌後所有能跟 CO 合法配對的組合為分母，尚未指定 CO 拿哪一手。這裡抽三種牌來比較，沒有列完整段範圍。')}
    ],
    transfer:'如果 HJ 在更多 K high 牌面改成過牌，CO 的整體下注頻率一定會下降嗎？',
    resolution:'若只改每張翻牌進來的次數，CO 的逐張策略先固定，多進來一批低於 67.64% 的牌面，平均就會往下。但實戰還得問 HJ 把哪些牌拿來過。多過的是 AK，或多過的是沒中的 AQ，CO 拿中對時能拿到多少價值差很多。',
    rule:'要估計 CO 整體多常下注，先算每張翻牌有多常過到 CO。要決定手上這副牌值不值得打，再看 HJ 用哪些牌過牌，其中又有多少較差的牌願意繼續。'
  }),

  series('nine',king,'Kh9h',[qb,kb,q,k,qp,kp],['面對小注','後門花','花色排除'],{
    replyStudy:{id:qp,combo:'Kh9h'},
    title:'Q87 跟 K87 都會拿 K9s 推。把四個花色拆開，理由還一樣嗎？',
    intro:'80bb，HJ 開到 2.3bb，CO 加到 8bb，HJ 再加到 21.8bb，CO 跟。HJ 在 46.1bb 的底池裡打 11.5bb。拿 K9s 坐在 CO，先看 Q❤️8🔷7❤️，再把 Q❤️ 換成 K❤️。兩次都面對 25% 底池。',
    question:'第一張翻牌，K9s 有些時候會推。如果把 Q 換成 K，原本那幾組會推得更積極嗎？',
    feedback:'先把四個花色真的排出來。第一張會推的是 K❤️9❤️。第二張，K❤️ 已經躺在桌上了。看到 K9s 這一格的全下率變高，實際上連在推的手牌都換了。',
    sections:[
      {title:'先數得到幾組，再看每組怎麼打',paragraphs:[
        '原本四組 K9s 在翻前都只有部分頻率會走到這個底池。把 CO 先加到 8bb，後來又選擇平跟 21.8bb 的機會乘進去，每個花色各剩 0.436 組。HJ 下注以後輪到 CO，這些是還沒把對方的特定底牌配進來以前，CO 自己帶來的權重。',
        'Q87 上，四種花色都能出現，合計 1.744 組，約 21% 推。K87 上少一組紅心，剩下三組加起來約 33% 推。把全下率乘回去，兩邊其實只差約 0.06 組。'
      ],chart:chart('CO 面對 11.5bb，K9s 進來幾組，最後推幾組？',()=>[
        ['Q87 · 到達',nodes[qb].hands.K9s.reach],['K87 · 到達',nodes[kb].hands.K9s.reach],
        ['Q87 · 全下',shoves(qb,'K9s')],['K87 · 全下',shoves(kb,'K9s')]],
        '推牌組數用逐花色的權重乘上該花色的全下頻率，再加起來。四捨五入後才顯示。',[null,null,'jam','jam'],' 組')},
      {title:'Q87，能不能把底池打光，看的是那兩張紅心',paragraphs:[
        'K♠️9♠️ 完全沒對，沒有直接同花聽牌。手上有 9，想成順還得再發兩張合用的牌。面對 HJ 已經選擇下注的範圍，這手只剩約 14% 勝率。即使跟完不用再付籌碼就能看到河牌，也低於補 11.5bb 所需的 16.6%。',
        'K❤️9❤️ 則已經在聽第二大的同花，還有後門順子。面對這一注，勝率約 43.3%。現在推滿 58.2bb，對方還要補 46.7bb。若他棄掉一些本來領先的 A high 或口袋對，直接拿走底池當然很好。碰到超對跟注，仍有一部分轉河能反超。',
        '43.3% 是對下注範圍的勝率。拿這個數字去算被跟以後的 EV，就會把那些會棄的牌也算進來。等一下換到 HJ，看看他面對全下時，哪些手牌真的會棄掉。',
        'K❤️9❤️ 約 85% 直接推，但跟注的 EV 約 23.04bb，全下約 23.02bb，這點落差可能來自收斂誤差。拿 K♠️9♠️ 跟注約虧 0.21bb，推卻虧 11.56bb。這兩手都擋掉一張 9，卻只有紅心這組被跟注還有同花聽牌。'
      ],chart:chart('Q❤️8🔷7❤️，四個花色各自推多少？',()=>[
        ['K❤️9❤️',jamRate(qb,'Kh9h')],['K🔷9🔷',jamRate(qb,'Kd9d')],
        ['K♠️9♠️',jamRate(qb,'Ks9s')],['K☘️9☘️',jamRate(qb,'Kc9c')]],
        'K🔷9🔷 有後門花，勝率約 17.4%，實際上仍然棄了 98.8%。剛好跨過攤牌門檻，翻牌跟注的 EV 還可能小於零。','jam')},
      {title:'K87，為什麼勝率更高的那組反而常跟？',paragraphs:[
        '換到 K❤️8🔷7❤️，K❤️ 在桌上，CO 已經不可能拿到 K❤️9❤️。剩下三手都是頂對。K♠️9♠️ 和 K☘️9☘️ 對下注範圍的勝率都是 60.9%，K🔷9🔷 多一個後門花，約 63.3%。',
        '假設轉牌又來一張方塊。K🔷9🔷 沒有改善成兩對，卻多了同花聽牌，碰到第二槍可以繼續的理由變多。若對方沒中的 AQ 還有機會再詐唬一槍，平跟也能讓這些牌留下來。其他兩組頂對少了這條改善路徑，現在推，至少能讓其中一些牌放棄追一張 A 的機會。',
        '這個解讀可以用 EV 檢查有多大把握。K🔷9🔷 跟注和推的 EV 都約 36.69bb，差不到 0.004bb。後門讓平跟更有吸引力是合理的推論，不能靠這個微小差距斷定精確混合比例。'
      ],chart:chart('K❤️8🔷7❤️，剩下三種 K9s 的全下率',()=>[
        ['K🔷9🔷',jamRate(kb,'Kd9d')],['K♠️9♠️',jamRate(kb,'Ks9s')],['K☘️9☘️',jamRate(kb,'Kc9c')]],
        'K❤️9❤️ 整組被公共牌排除。只有能拿到、但這條線不會推的牌，才會在圖上顯示 0%。','jam')},
      {title:'HJ 面對 CO 全下，最常遇到哪手頂對？',paragraphs:[
        '看到 CO 全下，猜他拿 KJs 還是 KTs 比較常見？KJs 拿到頂對時約 96% 推，KTs 只推 54%。可是前者到達翻牌才 0.378 組，後者有 0.99 組。',
        '假設暫時不知道 HJ 的兩張底牌，單看 CO 自己的行動權重，KTs 對全下範圍的貢獻反而最大。等你真的拿著 AK 要決定要不要跟注，還要再扣掉自己手裡那張 K 擋住的花色。'
      ],chart:chart('同一張 K87，三種同花頂對各貢獻幾組全下？',()=>['KTs','KJs','K9s'].map(h=>[h,shoves(kb,h)]),
        '這裡比較的是三種頂對對全下範圍的貢獻。要算其中一種占全部推牌的比例，分母得再加回其他所有會推的牌。','jam',' 組')},
      {title:'兩次都能打掉三成左右，賺到的東西一樣嗎？',paragraphs:[
        '先回到 Q❤️8🔷7❤️，固定 CO 拿 K❤️9❤️。把這兩張牌從 HJ 的範圍扣掉，再看他打完 11.5bb 怎麼跟注全下。棄掉的 5.26 組裡，光是 AJo 就有 2.53 組，另外還有約 0.90 組 AKo。現在 K high 落後，讓 A high 棄掉，整個 57.6bb 都可以直接拿走。',
        '如果把這批棄牌留下來，一路發到河牌，K❤️9❤️ 對它們只有 49.5% 勝率。換成 K❤️8🔷7❤️ 上的 K♠️9♠️，對手也會棄掉不少 AJo 和 AQo，但這次頂對對整批棄牌已經有 84.7% 勝率。打掉一手 AQ，主要賺在它失去反超的機會。兩次看起來都打掉三成多，實際上讓對手放棄的勝率差很多。',
        '再算一次 Q87。HJ 有 30.65% 棄牌，剩下 69.35% 跟注。被跟注時我們有 40.58% 勝率，最後的底池是 162.5bb，從現在算起自己還得放進去 58.2bb。所以推的 EV 約為 30.65% × 57.6 ＋ 69.35% ×（40.58% × 162.5 − 58.2）＝ 23.02bb。接下來才有辦法跟平跟比較。'
      ],chart:chart('上兩列看 HJ 棄多少，下兩列看 CO 被跟注時的勝率',()=>{
        const draw=replyEquity(qp,'Kh9h'),pair=replyEquity(kp,'Ks9s');
        return [['Q87 · 棄牌',round(100*draw.fold.share)],['K87 · 棄牌',round(100*pair.fold.share)],
          ['Q87 · 被跟',round(100*draw.call.equity)],['K87 · 被跟',round(100*pair.call.equity)]];
      },'Q87 固定 K❤️9❤️，K87 固定 K♠️9♠️。下兩列只計算 HJ 願意把剩下的 46.7bb 放進去的牌。',['fold','fold',null,null])}
    ],
    transfer:'回到 Q87，K❤️9❤️ 明明推了約 85%，跟注一定比較差嗎？',
    resolution:'這組的跟注 EV 約 23.037bb，推約 23.022bb。差約 0.015bb，比較接近的行動可能受收斂誤差影響。實戰更有價值的分界是，換成 K♠️9♠️，跟注約負 0.21bb，推約負 11.56bb。少了同花聽牌，這時還硬推，才會一次虧掉十幾個大盲。',
    rule:'兩張翻牌的同一格都有紫色，先展開花色。上一張的半詐唬，可能在下一張全部被公共牌擋住，換成一批想下注拿價值、也想保護的成牌。'
  }),

  series('run',run,'TsTd',[n,nx,a,'d80-LJ-BTN-4',nb,nb+'-vs-RAI'],['三連','堅果優勢','慢打'],{
    title:'同樣有 JT 可以成順，987 跟 AKQ 為什麼差這麼多？',
    intro:'LJ 開到 2.3bb，BTN 加到 8bb，LJ 4bet 到 21bb，BTN 跟。兩個人一開始都 80bb，現在還有 59bb，底池 44.5bb。翻出 9❤️8🔷7❤️。換成 A❤️K❤️Q🔷，兩張翻牌都有同花聽牌，也都能用 JT 翻到最大的順子。',
    question:'如果跟 4bet 的 BTN 兩次都比 LJ 更常拿到 JT，LJ 在這兩張翻牌都要多過牌嗎？',
    feedback:'先把 JT 放在最上面。往下數一層，987 還有小順、暗三條和兩對。AKQ 往下也能數出三條和兩對。但換完公共牌，能湊出這些牌的是哪一家，剛好反過來了。',
    sections:[
      {title:'先檢查直覺。BTN 真的有比較多順子嗎？',paragraphs:[
        '在 987，拿 JT、T6、65 都是順子。先從所有組合裡找哪些牌真的到得了這裡。BTN 的 JTs 約 1.35 組，65s 約 0.85 組，T6 沒有權重。LJ 只有一點點 JTs，合計不到十分之一組。',
        '換到 AKQ，65s 失去順子，JTs 則一組都沒被擋住。BTN 依然能拿出遠比 LJ 多的最大順子。光靠最大順子的組合數，解釋不了兩張翻牌的下注頻率為什麼不同。'
      ],chart:chart('順子實際跟進翻牌的加權組數',()=>[
        ['987 · LJ',combos(n,'LJ',['JTs','T6s','65s','JTo','T6o','65o'])],['987 · BTN',combos(n,'BTN',['JTs','T6s','65s','JTo','T6o','65o'])],
        ['AKQ · LJ',combos(a,'LJ',['JTs','JTo'])],['AKQ · BTN',combos(a,'BTN',['JTs','JTo'])]],
        '只算翻牌已經成順的牌。TT 在 987 雖然有雙頭順的聽牌，還沒成順。',null,' 組')},
      {title:'再往下數三條。這一層的差距反而更大',paragraphs:[
        '在 987，BTN 還有 99、88、77 三種暗三條。LJ 拿到這些口袋對，翻前很少會打到 21bb。即使 LJ 有很多 AA、KK、QQ，遇到激烈加注時，超對跟三條能承受的壓力還是不同。',
        '換成 AKQ，這三種大對子突然全變成暗三條。LJ 的 AA、KK、QQ，加起來占他翻牌範圍約 23%。再往下還有 AK、AQ 和 KQ 這批兩對。即使 BTN 也能慢打 AA，前面光找到一組多 JT，還不足以抵消下面這一整批牌的差距。',
        '兩張翻牌上，BTN 都有較多最大順子。但如果 LJ 下注，BTN 加注，哪一張翻牌上的 LJ 還有更多暗三條和兩對可以繼續？這時還得比較兩家有多少暗三條和兩對。'
      ],chart:chart('配給合法對手後，暗三條占各自範圍多少？',()=>[
        ['987 · LJ',share(n,'LJ',['99','88','77'])],['987 · BTN',share(n,'BTN',['99','88','77'])],
        ['AKQ · LJ',share(a,'LJ',['AA','KK','QQ'])],['AKQ · BTN',share(a,'BTN',['AA','KK','QQ'])]],
        '這張圖改用占比。兩家分母不同，也依每個組合能配給多少對方底牌調整。')},
      {title:'換你坐 LJ 拿 TT，為什麼勝率更高時反而常過牌？',paragraphs:[
        '牌面 987，TT 還是超對，多一張 6 或 J 都能成順。LJ 的 TT 平均約有六成勝率，比 QQ 多了將近 8%。QQ 除了手上的超對，還有兩張 Q 可以直接補成三條。TT 可以靠八張 6 或 J 成順，只是遇上同花或更高的順子，這些牌未必都能讓 TT 贏。',
        '可是 LJ 拿 TT 仍然過約 85%。想像現在下注，讓沒中的 AQ 棄掉有好處，卻會留下許多強聽牌、三條和成順的牌。過牌讓對方保留那些落後的高牌，也讓自己拿著有機會追過去的牌面對下注。',
        '到了 AKQ，TT 只剩 J 這一個點數能直接補成最高順，自己的勝率掉到約四成。LJ 拿 TT 卻幾乎每次都打，約 79% 打 11.1bb。手上兩張 T 能減少 BTN 拿 JT 的組合。原本在 987 領先你的 99、88、77 現在全都落後。BTN 看到這筆小注，還得考慮你可能拿著兩對或暗三條。'
      ],chart:chart('LJ 的範圍勝率與下注頻率',()=>[
        ['987 · 勝率',value(n)],['AKQ · 勝率',value(a)],['987 · 下注',bet(n)],['AKQ · 下注',bet(a)]],
        '整體強弱與 TT 自己的勝率往相反方向走。AKQ 的過牌率約 0.004%，圖上取到小數第二位，沒有足夠資料推論那條過牌分支。',[null,null,'raise','raise'])},
      {title:'換到 BTN。最大的順子怎麼反而比較常過？',paragraphs:[
        '回到 987，LJ 已經過牌。這次拿 65s，你有一條順子，但再來一張 T，任何 J 都能用 789T 接成更大的順。來一張 6，任何 T 也能反超。趁你還領先，現在就能向超對、雙頭順和同花聽牌拿價值。',
        '拿 JTs 已經是最大的順，情況不同。你手裡有一張 T 和一張 J，會減少 LJ 的 TT、JJ，剛好擋到一部分容易跟注的超對。像是剛才的 T 轉牌，自己依然能用 J 成順。過一條街，對方沒中的 AK 或 AQ 還有機會補到頂對再跟注。',
        '這些是選擇快打或慢打時值得估的因素。65s 過牌、打 10% 底池、打 25% 底池的平均 EV 在顯示精度下非常接近。比較穩定的觀察是兩條順用了不同方式保留對手的牌，精確混合比例可能受收斂誤差影響。'
      ],chart:chart('9❤️8🔷7❤️，LJ 過牌後 BTN 也過的比例',()=>['JTs','65s','99','TT'].map(hand=>
        [hand,pct(nx,x=>x.code==='X',hand)]),
        'JTs 約三分之二過牌，65s 卻不到一成。遇到有人 check back，下一張安全牌也要保留他手上有最大順子的可能。','call')},
      {title:'LJ 先打，BTN 拿聽牌還是最大順更想直接全下？',paragraphs:[
        '還是 9❤️8🔷7❤️，這次 LJ 先打 11.1bb。BTN 拿 K❤️T❤️，雙頭順又聽同花。拿 J🔷T🔷，已經是最大的順子。兩手牌都夠強，先各算一次，直接推 59bb 比跟注多賺多少？',
        'K❤️T❤️ 推進去，LJ 約 77.4% 會跟注。光是 AA 就占跟注範圍裡的 0.87 組，總共也才 1.42 組。即使他的跟注頻率這麼高，這手聽牌對跟注範圍仍有 55% 勝率。現在推，既有機會直接贏下 55.6bb，被跟注也能保證兩張牌都看完。相較平跟，多賺約 0.8bb。',
        '換成 J🔷T🔷，最大的順子已經在手上。只跟有機會讓 LJ 拿兩張高牌補到一對，轉牌再下注或跟你一注。這次推比跟少賺約 2.17bb。下次拿到最大順，先找一手 LJ 願意打小注、遇到你推卻會棄掉的牌。轉牌來什麼，他才願意繼續？'
      ],chart:chart('BTN 面對 11.1bb，跟注和全下的 EV',()=>[
        ['K❤️T❤️','KhTh'],['J🔷T🔷','JdTd']
      ].flatMap(([label,combo])=>{
        const {ev}=suitDecision(nb,combo);
        return [['跟 · '+label,round(ev[nodes[nb].actions.findIndex(a=>a.code==='C')])],['推 · '+label,round(ev[jamIndex(nb)])]];
      }),'同一手的兩列放在一起讀。上面兩列是還在聽牌的 KT，下面兩列是已經成順的 JT。',['call','jam','call','jam'],'bb')}
    ],
    transfer:'LJ 在 987 過牌，BTN 也過牌。轉牌來 A♠️，拿 AK 現在中了頂對，能把 BTN 的順子直接排除嗎？',
    resolution:'要分是哪一條順。65s 只有少數會過回來，JTs 卻很常走這條線。A 讓 AK 可以向一些願意跟注的口袋對拿價值。前一街慢打的 JTs 也多了容易跟注的對手。光憑這次過牌，還判斷不出 AK 該下多大。',
    rule:'看到三連先數成順組合，再往下數暗三條、兩對和能扛加注的強聽牌。當兩張牌面的最大順子都偏向同一方，下一層常能解釋為什麼打法會翻過來。'
  })
];
