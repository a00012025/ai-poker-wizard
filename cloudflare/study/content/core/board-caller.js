import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {margin} from './turn-measures.js';
import {chart} from '../../lesson-chart.js';
import {replyEquity} from '../../reply-equity.js';
import {suitDecision} from '../../suit-decisions.js';
import {dealEquity,deniedShare,percent,rate,scene} from './board-measures.js';

const field={depth:30,pot:'SRP',opener:'HJ',defender:'BTN',role:'ip'};
const dry='hj-Ad6s2h-X',wet='hj-Ah6d4h-X',fifth=wet+'-vs-R1p35';
const potential=[['9♠️8♠️','9s8s'],['9❤️8❤️','9h8h'],['K❤️Q❤️','KhQh']];

function stab(){
  return scene('ip_field','stab',wet,'KhQh',[dry,fifth],{
    title:'看到 HJ 過牌，拿哪一手沒中的牌偷池？',
    aim:'分清楚能打掉多少牌，以及打掉這些牌比免費看轉牌多賺多少',
    tags:['30bb','SRP','HJ','BTN','單 A 聽花面','單 A 彩虹','stab'],
    matchup:{...field,family:'aceWet'},
    focusByNode:{[fifth]:'QJo'},
    intro:'30bb，HJ 開 2.1bb，BTN 跟，盲位蓋牌。翻牌 A❤️6🔷4❤️，底池 6.7bb，HJ 過牌。BTN 可以趁對方過牌下注。',
    question:'K❤️Q❤️ 有最大的同花聽牌，打了就算被跟還有很多機會贏。這是不是最適合拿來下注的牌？',
    feedback:'先跟一手完全沒中、連後門花都沒有的 9♠️8♠️ 比。想判斷詐唬好不好，可以先把兩手都假設過牌，看看哪一手更需要現在就結束牌局。',
    sections:[
      {title:'換兩張小牌，K❤️Q❤️ 的處境怎麼變？',paragraphs:[
        '先看 A🔷6♠️2❤️。手上有兩張紅心，但公共牌只有一張，K❤️Q❤️ 只有後門花。對 HJ 過牌的範圍，K❤️Q❤️ 約有 49% 權益。',
        '換成 A❤️6🔷4❤️，已經有四張紅心，下一張再發紅心就能成花。A❤️ 在桌上，K❤️ 在自己手裡，對手如果拿兩張較小的紅心，轉牌來紅心時，雙方都成花，我們就有機會向小同花拿價值。',
        '同樣拿 K❤️Q❤️，前一張翻牌約 38% 會打，後一張卻只打約 4%。增加的權益有很大一部分，過牌也拿得到。'
      ],chart:chart('HJ 過牌後，K❤️Q❤️ 對整段範圍的權益',()=>[
        ['A🔷6♠️2❤️',percent(suitDecision(dry,'KhQh').equity)],
        ['A❤️6🔷4❤️',percent(suitDecision(wet,'KhQh').equity)]],
        '公共牌的點數和花色都有變。接下來固定 A❤️6🔷4❤️，直接比較手上有沒有聽花。')},
      {title:'沒中的牌，誰最需要對手棄牌？',paragraphs:[
        '先看 9♠️8♠️。兩張底牌都沒中對，也沒有後門花。即使轉牌來 9，碰到一手 Ax 還是輸。想做順也要兩張牌配合，例如轉牌 7、河牌 5，才能把 5、6、7、8、9 連起來。',
        '9❤️8❤️ 多了直接聽花，權益從 16% 來到 46%。K❤️Q❤️ 還能贏對手很多沒中的高牌，權益更高。三手牌排開來看，越能靠免費轉牌改善或直接攤牌贏的，這裡越願意過牌。',
        '再比較兩手同花聽牌。9❤️8❤️ 成花仍可能輸給大同花，沒成花時又常常輸給 Q high、J high。K❤️Q❤️ 現在就領先這些牌，9❤️8❤️ 卻更需要把它們打掉。'
      ],chart:chart('A❤️6🔷4❤️，BTN 看到過牌後的下注頻率',()=>potential.map(([tag,h])=>
        [tag,rate(wet,'bet',h)]),'三手都沒有一對，最常出手的卻是現在只有約 16% 權益的 9♠️8♠️。','raise')},
      {title:'拿到大紅心，能讓 HJ 棄牌更多嗎？',paragraphs:[
        '把下注固定在 1.35bb。拿著 K❤️Q❤️，對方就少了 K❤️J❤️、Q❤️J❤️ 這樣能聽花的組合。根據我們手裡的兩張牌，把 HJ 不可能拿到的牌扣掉，再看 HJ 面對這一注怎麼反應。',
        '結果拿 K❤️Q❤️ 下注最容易讓 HJ 棄牌，這手牌的下注頻率卻最低。光用阻擋效應來挑詐唬，到這裡就會選錯。',
        '想像對方拿 Q♠️J☘️。這手面對小注約 91% 棄牌。你拿 9♠️8♠️，這一注能讓原本領先你的 QJ 棄牌。換成 K❤️Q❤️，原本就靠 K 踢腳領先，就算轉牌雙方都中一對 Q，你的踢腳還是比較大。'
      ],chart:chart('固定 BTN 打 1.35bb，扣掉兩張手牌後 HJ 的棄牌率',()=>potential.map(([tag,h])=>
        [tag,percent(replyEquity(fifth,h).fold.share)]),
        'BTN 拿這三手牌下注，HJ 的棄牌率最多只差約 5%。接下來要看他拿哪些牌棄牌。','fold')},
      {title:'如果那些蓋牌都留下來攤牌呢？',paragraphs:[
        '只挑出 HJ 會棄牌的牌，假設從翻牌開始都不再下注。9♠️8♠️ 對這群牌平均只能拿回 23% 的底池，K❤️Q❤️ 卻能拿回 91%。現在下注讓它們都走，兩手牌都拿到整池，但多拿的部分差很多。',
        '也就是說，光看 HJ 棄牌這一種結果，9 high 多拿了約 77% 的底池，K high 只多拿約 9%。真的過牌還有轉河牌的決策，不能把免費攤牌的數字當成過牌 EV。',
        '被跟以後，9♠️8♠️ 只剩約 14% 權益。這是為什麼雖然它最需要對方棄牌，還是會留約三成過牌。一旦對方跟注，這手 98就很難靠攤牌賺回來。'
      ],chart:chart('只對 HJ 會棄牌的牌，BTN 免費攤牌能分到多少？',()=>potential.map(([tag,h])=>
        [tag,percent(replyEquity(fifth,h).fold.equity)]),
        '這次固定的是對手會蓋牌的那一段。數字越高，原本越有機會靠攤牌贏過這些牌。')},
      {title:'把棄牌率和被打掉的權益放在一起算',paragraphs:[
        '用 6.7bb 的底池試算。每次對手放棄，9♠️8♠️ 比免費攤牌多拿約 77% 的底池。乘上約 23% 的棄牌機會，平均每次出手，光是讓這些牌離開，就比免費攤牌多了約 1.18bb。',
        '拿 K❤️Q❤️ 時，對手棄牌約 28%。可是打掉的牌本來就只能分走約 9%，兩個比例乘上 6.7bb，只多了約 0.17bb。同樣下注 1.35bb，只看哪手牌比較容易讓 HJ 棄牌，就會把詐唬的優先順序排反。',
        '那打 1.35bb 就比過牌多賺 1.18bb 嗎？再看 solver 的 EV。9♠️8♠️ 打這一注約值 1.324bb，過牌約值 1.310bb，差距反而很小。剛才的試算只處理對手放棄的情況。被跟、被加注，還有自己過牌後可以怎麼打，全都會影響最後的 EV。',
        'A♠️8♠️ 對 HJ 棄牌的那批手牌有超過 97% equity，幾乎不需要靠下注保護。可是打 1.35bb 被跟注時，這手頂對仍有約 77%，BTN 還是約四成會下注。這次主要想讓較弱的成牌和聽牌跟注。'
      ],chart:chart('只算 HJ 蓋牌時，BTN 比免費攤牌多拿的籌碼',()=>potential.map(([label,h])=>[label,deniedShare(fifth,h)]),'每列都已乘上拿這手牌下注時 HJ 的棄牌率。這裡把對方沒有棄牌時的影響暫時放在一旁。',null,'bb')}
    ],
    rule:'想用沒中的牌下注，先找一手會被你打掉、現在卻贏你的牌。再問自己過牌能免費看到哪些好轉牌，被跟以後還有幾種贏法。',
    transfer:'拿 A♠️8♠️，對 HJ 蓋牌那一段有超過 97% 權益，也該幾乎都過嗎？',
    resolution:'這手還是約四成下注。它有頂對，打 1.35bb 被跟注時還有約 77% 權益，即使打掉的牌幾乎都落後，A8s 仍能向較弱的成牌和聽牌拿價值。'
  });
}

const ten='hj-Th8d7c-vs-R2p2',nine='hj-9h7h3d-vs-R2p2',king='hj-Ks7d2h-vs-R2p2';
const facing=[['T❤️8🔷7☘️',ten],['9❤️7❤️3🔷',nine],['K♠️7🔷2❤️',king]];
const hand='QdJs';
const noBackdoor=[['Q🔷J♠️',hand],['Q🔷J☘️','QdJc'],['Q☘️J☘️','QcJc']];
const kingBets=combo=>legalReplies(combo,jointDeal(king).find(player=>player.pos==='HJ').rows);
const mass=rows=>rows.reduce((sum,row)=>sum+row.reach,0);
// On Ks7d2h clubs cannot make a flush. Restrict both ranks to unpaired hands below QJ.
const lowerBackdoor=row=>/^[QJ][T986543]s$/.test(row.key)&&row.combo[1]!=='c';

function withoutBackdoors(){
  const before=[],after=[];
  for(const [name,combo] of [noBackdoor[0],noBackdoor[2]]){
    const full=dealEquity(king,combo),bets=kingBets(combo),total=mass(bets);
    // The full conditional equity is already available. Only replay the removed hands.
    const removed=bets.filter(lowerBackdoor);
    const equity=showdownRates(nodes[king].board,combo,removed.map(row=>row.combo));
    const points=removed.reduce((sum,row,i)=>sum+row.reach*equity[i],0);
    before.push(['原來 '+name,percent(full)]);
    after.push(['扣掉後 '+name,percent((full*total-points)/(total-mass(removed)))]);
  }
  return [...before,...after];
}

function price(){
  return scene('ip_field','price',ten,hand,[nine,king],{
    title:'明明只要兩成，QJ 有快三成權益還是要棄牌？',
    aim:'把跟注成本換成可實現的權益，比較補順、後門花和被壓制的高牌',
    tags:['30bb','SRP','HJ','BTN','跟注','權益實現','後門花'],
    holding:'QdJs',
    intro:'30bb，HJ 開到 2.1bb，BTN 拿 Q🔷J♠️ 平跟，兩個盲位都棄牌。翻牌底池 6.7bb，HJ 打 2.2bb。BTN 跟完底池有 11.1bb。假如能直接攤牌，補 2.2bb 只要拿回 2.2 ÷ 11.1，約 19.8% 就能打平。可是兩家還各有 25.7bb，轉牌要是再面對下注，Q 高能跟到河牌嗎？',
    question:'同樣面對 33% 底池，有哪些翻牌可以靠兩張高牌繼續？',
    feedback:'跟注後底池 11.1bb，這次付的 2.2bb 占 19.8%。如果這筆錢可以直接買到攤牌，權益超過這條線就有賺。問題是跟完還有 25.7bb，對手下一街還能繼續下注。',
    sections:[
      {title:'三張翻牌上，Q🔷J♠️ 的權益都超過 19.8%',paragraphs:[
        '每一次都把 HJ 挑出來打 2.2bb 的牌當成對手。固定手牌和價格，換三種不同的公共牌，再算接下來免費攤到河牌，各能分回多少底池。',
        '最高和最低差了約 4%。拿 9❤️7❤️3🔷 來算，如果真的可以直接攤牌，11.1bb 的 26.3% 約是 2.92bb，扣掉這次跟的 2.2bb，應該還能賺 0.72bb。',
        '但這手牌實際跟注的 EV 約為負 0.15bb。讓差距出現的，就是還沒算進去的轉牌和河牌行動。'
      ],chart:chart('面對 HJ 打 2.2bb，Q🔷J♠️ 的攤牌權益',()=>facing.map(([tag,id])=>
        [tag,percent(suitDecision(id,hand).equity)]),
        '每一手都超過 19.8%。能不能把這份權益拿回來，還要看對方繼續下注時自己能怎麼辦。')},
      {title:'把下一張想看到的牌列出來',paragraphs:[
        'T❤️8🔷7☘️ 是很好的起點。只要來一張 9，QJ 就做成 Q 高的最大順。這四張 9 都能讓我們很有把握地繼續，對手拿 J9 或單張 J 還可能做成第二大的順子。',
        '到了 9❤️7❤️3🔷，一張 T 還不夠，河牌還要補 K 或 8 才有順。就算轉牌中 Q，也可能因為踢腳落後，多跟注了 AQ 或 KQ 一次。轉牌若來 Q❤️，對方更有機會已經成花。',
        '在 T high 面，這手約 90% 跟，剩下大多加注。9 高面兩張都是高牌，卻約 99% 直接放棄。數可以中一對的牌時，要把「中對卻沒辦法跟第二槍」的情況一起算進去。'
      ],chart:chart('同一手 Q🔷J♠️ 面對 2.2bb 的棄牌率',()=>facing.map(([tag,id])=>[tag,rate(id,'F',hand)]),
        'Q 和 J 都比 9 大，卻沒有一張轉牌能直接補成最大順，和 T high 面的繼續方式差很多。','fold')},
      {title:'同樣叫 QJs，真的都有後門花嗎？',paragraphs:[
        '再把翻牌固定在 K♠️7🔷2❤️。這次只有一張公共牌比手裡的 Q 大。兩張手牌加起來沒有一對，對方拿任何一張 K 都領先。這時值得再細分手上的花色。',
        'Q☘️J☘️ 雖然同花，桌上沒有梅花，兩張牌發完也只有四張。Q♠️J♠️ 卻可以在轉牌再來黑桃時拿到聽花，河牌補成同花。K♠️ 已經在桌上，Q♠️ 就是剩下第二大的黑桃。',
        'Q☘️J☘️ 偶爾也會加注，直接跟注只比蓋牌多約 0.03bb。拿 Q♠️J♠️ 跟進去則有約 0.64bb。這就是轉牌多一批牌可以繼續，對翻牌決定的影響。'
      ],chart:chart('K♠️7🔷2❤️，BTN 只跟 2.2bb 的比例',()=>[
        ['Q🔷J♠️',rate(king,'C',hand)],['Q☘️J☘️',rate(king,'C','QcJc')],['Q♠️J♠️',rate(king,'C','QsJs')]],
        '剩下的行動還有加注，不能用一百減掉跟注率直接當成棄牌率。','call')},
      {title:'都補不到花，怎麼一手幾乎全部棄牌，一手跟了七成？',paragraphs:[
        '把前兩手再看一次。Q🔷J♠️ 跟不到 1%，Q☘️J☘️ 卻跟了約 72%。梅花連發兩張也做不成花，那這兩張梅花到底有什麼好處？',
        '先替 HJ 拿 J♠️9♠️。現在他輸給 QJ，還有後門花，這手約四分之一會打 2.2bb。BTN 拿著 J♠️，對方連這手牌都拿不到。把 J♠️ 換成 J☘️，J♠️9♠️ 就回來了。再把 Q🔷 換成 Q☘️，Q🔷8🔷 這些牌也回來了。',
        '把這一群找出來。第一張是 Q 或 J，第二張比 J 小，沒配到公共牌，兩張同花且有後門花。每一手都落後 QJ。把 HJ 開池和打 2.2bb 的頻率乘進去，換完兩張梅花，對方能這樣下注的牌從約 3 組增加到 4.51 組。'
      ],chart:chart('固定 BTN 手牌，HJ 用這群較弱的後門花下注幾組？',()=>noBackdoor.map(([name,combo])=>
        [name,+mass(kingBets(combo).filter(lowerBackdoor)).toFixed(2)]),
        '先把 J♠️ 換成 J☘️，對手就多了 0.70 組，BTN 的跟注率從 0.1% 升到 22%。再換掉 Q🔷，對手又多了 0.81 組。',null,' 組',2)},
      {title:'把這群牌抽掉，兩張梅花的優勢還在嗎？',paragraphs:[
        '先算原來的下注範圍。拿 Q☘️J☘️，這群牌占對方下注的 9.8%，對上它們有約 81% 權益。拿 Q🔷J♠️，對上同一類牌也有約 81%，卻只會碰到 6.8%。',
        '現在做個比較。先假設 HJ 其他手牌的下注頻率都不變。分別抽掉剛才那 4.51 組和 3 組，剩下每手照原本的比重算到攤牌。原來領先的 Q☘️J☘️，反而稍微落後了。',
        '這能解釋兩手牌攤牌權益的差異。要知道對方真的少打這群牌時該跟幾成，還得把轉河牌怎麼打一起重算。回到原解，Q🔷J♠️ 跟注約虧 0.025bb，Q☘️J☘️ 約賺 0.035bb。跟注率差了 70% 以上，兩手其實都靠近跟與棄牌的分界。'
      ],chart:chart('K♠️7🔷2❤️，抽掉這群牌前後，QJ 的攤牌權益',withoutBackdoors,
        '先比前兩列，再比後兩列。抽掉較弱的後門花，兩手的權益都下降，原本碰到更多這類牌的 Q☘️J☘️ 降得更多。')},
      {title:'回到 9 high 牌面，QJs 哪一種花色能跟注？',paragraphs:[
        '如果把兩張手牌都換成紅心，翻牌就有直接聽花。這時的 9❤️7❤️3🔷，Q❤️J❤️ 可以繼續，約八成跟注，兩成加注。跟了還有機會讓對方拿沒中的高牌繼續打，加注則有機會現在就讓 A high 或 K high 放棄。',
        '換成 Q♠️J♠️，完全沒有黑桃後門，兩張高牌被壓制的問題也還在。即使跟 Q❤️J❤️ 寫在範圍圖的同一格，這一手仍然有約 98% 直接棄牌。',
        '實戰不用背每一組的精確頻率。先挑出能一張牌補成強牌的組合，再挑一批轉牌能拿到強聽牌的組合，比把所有高牌塞在一起判斷容易很多。'
      ],chart:chart('9❤️7❤️3🔷，只換 QJ 的花色再看權益',()=>[
        ['Q♠️J♠️',percent(suitDecision(nine,'QsJs').equity)],['Q❤️J❤️',percent(suitDecision(nine,'QhJh').equity)]],
        '這次是直接聽花，已經不用連續兩街都發到指定花色。')},
      {title:'9 高面，只有一張紅心的 QJo 呢？',paragraphs:[
        '把剛才幾乎全部棄牌的 Q🔷J♠️ 改成 Q❤️J♠️。只多一張紅心，還要連發兩張紅心才成花。可是下一張只要來紅心，就多了能補花的河牌。譬如轉牌 K☘️ 只多了補 T 成順的機會，換成 K❤️ 就連紅心也能聽。',
        '這張 Q❤️ 也會拿掉對方的 Q❤️8❤️、Q❤️J❤️ 等聽花。把 HJ 打 2.2bb 的比例算進去，手裡拿 Q🔷J♠️ 時，對手的兩張紅心有約 4.09 組，換成 Q❤️J♠️ 就只剩約 3.01 組。',
        '結果 Q❤️J♠️ 約七成跟，其餘加注。再看 Q🔷J🔷，公共牌還有一張 3🔷 能配合，這手也很常跟。只記「同花的跟、不同花的棄牌」，就會把 Q♠️J♠️ 和 Q❤️J♠️ 都判反。'
      ],chart:chart('9❤️7❤️3🔷，四手 QJ 跟 2.2bb 相對棄牌的 EV',()=>[
        ['Q🔷J♠️','QdJs'],['Q❤️J♠️','QhJs'],['Q♠️J♠️','QsJs'],['Q🔷J🔷','QdJd']
      ].map(([tag,h])=>[tag,margin(nine,h,'C','F')]),
        'Q♠️J♠️ 接近跟注邊界。牌面只有紅心和方塊，拿兩張黑桃到河牌也湊不出同花。',null,'bb')}
    ],
    rule:'跟一注只保證看到下一張牌。把轉牌分成直接改善、能多聽一種牌，以及就算中對也常落後，再來判斷有多少機會撐過下一注。',
    transfer:'如果 2.2bb 已經是雙方最後能投入的籌碼，還要擔心跟注後無法實現權益嗎？',
    resolution:'不用。沒有後續下注，才可以直接比較權益和 19.8% 的跟注門檻。實際換成短碼全下，對方推的範圍也會變，要重新算一次手牌權益。'
  });
}

export function callerLessons(){
  return [stab(),price()];
}
