import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import {gap,handEV,pct} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';
import {eitherPlayerHas} from './joint-folds.js';

const names=['UTG','UTG+1','LJ'];
const button=names.map(s=>'br-d50-'+s+'-CO-2-C');
const blind=[button[0]+'-F','x-MTTGeneral-50.0-F-R2.3-F-F-C-F',button[2]+'-F'];
const caller=button.map(i=>nodes[i].parent),opener=caller.map(i=>nodes[i].parent);
const tag=['Chip EV','50bb','squeeze','UTG','UTG+1','LJ','CO','BTN','QJs'];
const refs=[...caller,...opener];
const hands=['QJs','JTs'];
const premium=h=>['AA','KK','QQ','AKs','AKo'].includes(h);
const risk=(i,hero)=>percent(eitherPlayerHas(caller[i],hero,premium));
const read=(ids,fn)=>ids.map((id,i)=>[names[i]+' 開池',fn(id,i)]);
const both=fn=>button.flatMap((id,i)=>[
  [names[i]+'，BTN',fn(id)],[names[i]+'，SB',fn(blind[i])]
]);
const jamGap=(id,h)=>gap(id,h,'RAI','C');
const moves=(id,h,price)=>[
  ['平跟',handEV(id,h,'C')],['加到 '+price+'bb',handEV(id,h,'R'+price)]
];
const replies=(open,seat)=>['sq50-'+open+'-CO-'+seat+'-push-'+open,'course-sq50-'+open+'-CO-'+seat+'-jam-flat'];
const early=replies('UTG','BTN'),lateButton=replies('LJ','BTN'),lateBlind=replies('LJ','SB');
const queen=withSqueezeStudy({
  id:'squeeze-cutoff-queen',title:'CO 都跟了約 13%，BTN 的 QJs 為什麼從不推變成每次都推 50bb？',
  focus:'QJs',holding:'QsJs',tags:tag,nodeIds:[...button,...refs,...early,...lateButton],
  intro:'50bb，UTG 開到 2.3bb，CO 跟注。你在 BTN 拿 Q♠️J♠️。兩個盲位都還沒行動，現在底池有 7.1bb。',
  question:'把開池的人從 UTG 換成 LJ，CO 一樣跟到 2.3bb。你覺得 QJs 應該多平跟、多加到 8.1bb，還是直接推？',
  feedback:'原解從一次都不推，變成每次都推。要解釋這個變化，可以先檢查一個直覺。前面開池的人比較鬆，跟注的 CO 會不會也跟著變鬆？',
  rule:'先看開池者，再看平跟者把哪些牌留給你。兩桌跟注比例相近，也可能一桌更多大對子，另一桌更多能壓制你踢腳的牌。最後回到自己的選項，確認全下比跟注或加注好多少。',
  transfer:'UTG+1 開池這桌，拿 QJs 推 50bb 可以賺約 0.31bb。原解一次也沒推。是這手推進去太冒險嗎？',
  resolution:'拿去跟注約賺 0.37bb，加到 8.1bb 也差不多。推仍然比棄牌好，卻比另外兩種打法少賺約 0.06bb。',
  sections:[
    {title:'先把三個開池位置排在一起',paragraphs:[
      '尺寸先固定。前面開 2.3bb、CO 平跟。輪到 BTN 都可以棄牌、平跟、加到 8.1bb 或直接推 50bb。',
      '只看 QJs，UTG 和 UTG+1 開池都沒在推，換到 LJ 卻每次都推。這是單一手牌的打法。即使對 LJ，BTN 整個範圍也只有約 1.86% 全下。'
    ],chart:chart('CO 平跟，BTN 拿 QJs 直接推 50bb 的頻率',
      ()=>read(button,id=>rate(id,'RAI','QJs')),
      '三桌都還有小盲和大盲在後面。假設他們都棄牌，還要輪回開池者和 CO。','jam')},
    {title:'如果只記得 CO 平跟幾成，這三桌會看起來很像',paragraphs:[
      'UTG 開池，CO 約有 12.59% 會跟。LJ 開池，CO 約有 12.62% 會跟。看總量幾乎分不出來。',
      '但同樣跟注一百手牌，有幾手是壓著 QJ 打的 KJ？有幾手是願意先跟、等後面有人加注的 QQ？這兩種牌對我們的影響不一樣。'
    ],chart:chart('輪到 CO，拿到的所有手牌有多少會平跟？',
      ()=>read(caller,id=>rate(id,'C')),
      '這裡先看 CO 自己的策略。下一張圖才扣掉 BTN 手上的 Q♠️ 和 J♠️。','call')},
    {title:'拿掉一張 J，對方最多還有九組 KJo',paragraphs:[
      '四張 K、三張 J，拿掉三組同花的 KJ，還有九組 KJo。面對 UTG，CO 只拿其中約 1.6 組跟注。面對 LJ，變成約 5.8 組。',
      'ATo 也從完全不跟變成約 6.1 組。QQ 則從 1.26 組降到約 0.73 組。假設翻牌 J 高，KJ 比你踢腳大，ATo 卻常常還沒中。只看哪些牌開始平跟，還很難判斷 QJs 比較想面對哪一桌。'
    ],chart:chart('BTN 拿 Q♠️J♠️，CO 用哪些牌平跟？',
      ()=>[0,2].flatMap(i=>['KJo','QQ','ATo'].map(h=>[names[i]+'，'+h,round(combinations(caller[i],'C',[h],'QJs'))])),
      '左邊先寫開池的位置，手牌都屬於 CO。各花色組合按 CO 跟注頻率計算，還沒加入開池者的兩張底牌。','call',' 組')},
    {title:'只對 CO，QJs 的權益反而少了一點',paragraphs:[
      '先把開池者暫時拿開，只留 QJs 對 CO 的整個平跟範圍，一路發到河牌。',
      'CO 跟 UTG 的時候，QJs 有約 47.0% 權益。CO 跟 LJ 的時候，降到約 46.3%。少遇到幾組 QQ，沒有讓 QJs 對這個平跟範圍變得更好打。'
    ],chart:chart('QJs 單獨對 CO 平跟範圍的攤牌權益',
      ()=>read(caller,id=>percent(versus(id,'QJs','C').eq)),
      '只比較已經選擇平跟的牌，還沒問 CO 看到我們全下以後會怎麼打。')},
    {title:'把比較對象換成開池的人',paragraphs:[
      'UTG 的開池範圍約 17.7%，LJ 約 24.9%。AA、KK 這些牌在兩邊都能出現，但較寬的範圍多了不少較弱的牌。',
      '現在 QJs 對 UTG 開池約有 42.5% 權益，對 LJ 提高到約 46.1%。這邊的變化大得多，方向也跟前一張圖相反。'
    ],chart:chart('QJs 單獨對開池範圍的攤牌權益',
      ()=>read(opener,id=>percent(versus(id,'QJs','R2.3').eq)),
      '前後兩張圖回答的是兩個單挑問題。把兩個百分比平均，得不到三人底池的權益。')},
    {title:'兩家都在場，碰到大牌的機會有多少？',paragraphs:[
      '現在把兩家放回同一副牌，先圈出 QQ、KK、AA 和 AK。這幾手對 QJs 都領先，而且對手拿到的機會可以一起算。',
      'UTG 開池這桌，扣掉 Q♠️J♠️，開池者約 14.63% 拿到其中一手，CO 約 5.04%。兩家同時有約 0.58%。加起來再扣一次重複，至少一家有這些牌的機會約 19.09%。',
      '換成 LJ 開池，降到約 13.43%。這就是同樣前面一開一跟，QJs 在兩桌面對的第一個重大差別。'
    ],chart:chart('已知 Q♠️J♠️，前兩家至少一家有 QQ 以上或 AK 的機率',
      ()=>read(caller,(_,i)=>risk(i,'QsJs')),
      '只根據開池和平跟策略配對，排除互相撞牌的組合。未估其他人的棄牌，也還沒把兩盲算進來。',null,'%',2)},
    {title:'對 LJ 全下更賺，遇到 CO 跟注的勝率反而降低',paragraphs:[
      'BTN 推 50bb，兩盲都棄牌。UTG 拿 AQs 全部棄牌，換成 LJ 卻每次跟。再看開池者棄牌後的 CO，拿 AQs 也從全部棄牌變成每次都跟。這些 AQs 會壓制你的 QJs。',
      '那拿 QJs 對上願意跟注的牌，哪一桌勝率更高？開池者換成 LJ，雖然跟注範圍多了 AQs，卻也多了六組 TT，QJs 有兩張高牌能反超。對上開池者的勝率提高了，對上 CO 的勝率卻稍微降低。'
    ],chart:chart('BTN 直接推 50bb，比棄牌多賺多少？',
      ()=>read(button,id=>handEV(id,'QJs','RAI')),
      '對 UTG 約賺 0.05bb，對 LJ 約賺 0.63bb。這是各家都可能跟注或棄牌的完整 EV。','jam','bb',1),
      comparison:comparison('BTN 拿 QJs 對上各家的跟注範圍，單挑有多少勝率？',['對手','UTG 開','LJ 開'],
        ()=>['開池者','CO'].map((seat,i)=>[seat,[early[i],lateButton[i]].map(id=>versus(id,'QJs','C').eq),'call']),
        '扣掉 Q 和 J，再看兩盲棄牌後開池者的跟注範圍，以及開池者也棄牌後 CO 的跟注範圍。實際上，對 UTG 開池，BTN 不拿 QJs 推。')},
    {title:'但平跟也更賺了',paragraphs:[
      '對 UTG，跟注和加到 8.1bb 都約賺 0.34bb。你有位置，能用 2.3bb 跟進去，保留整段平跟範圍。前面推進去雖然有賺，跟這兩個選項比還差了一截。',
      '對 LJ，跟注本身已經值約 0.55bb，比加到 8.1bb 更多。這時候要決定該不該全下，至少要先過平跟這一關。'
    ],chart:chart('BTN 拿 QJs 平跟或加到 8.1bb，各能賺多少？',
      ()=>button.flatMap((id,i)=>moves(id,'QJs',8.1).map(([label,x])=>[names[i]+'，'+label,x])),
      '兩種打法都保留後續決策。原解已經把加注後被推、或平跟後盲位再加注的可能性算進去。',['call','raise','call','raise','call','raise'],'bb')},
    {title:'最值得記住的是哪一桌？',paragraphs:[
      '對 UTG 直接推，會比平跟少賺約 0.29bb。換成 UTG+1，差距剩下約 0.06bb。到 LJ 才反過來多賺約 0.08bb。',
      '如果只看第一張圖，前兩桌會被分在一起。放回實戰，UTG+1 那桌更接近要改打法的地方。碰到開池者比平常再鬆一點，這裡才是值得先重新評估的邊界。'
    ],chart:chart('BTN 拿 QJs 全下，比平跟多賺多少？',
      ()=>read(button,id=>jamGap(id,'QJs')),
      '正值代表全下比平跟好。對手多開的牌會不會再跟注全下，仍會影響調整方向。',null,'bb')}
  ]
});

const middle=[button[1],blind[1]],late=[button[2],blind[2]];
const bySeat=(ids,fn)=>ids.map((id,i)=>[i?'SB':'BTN',fn(id,i)]);
const second=withSqueezeStudy({
  id:'squeeze-cutoff-blind',title:'BTN 從不推的 QJs，換到小盲推 78%，這個差別有多重要？',
  focus:'QJs',holding:'QsJs',tags:[...tag,'SB','KJs','JTs'],nodeIds:[...blind,...button,...refs,...lateButton,...lateBlind],
  intro:'50bb，UTG 開到 2.3bb，CO 跟注。BTN 拿 Q♠️J♠️，約一半平跟，一半加到 8.1bb。現在讓 BTN 棄牌，你在小盲拿同樣的 Q♠️J♠️，打法還一樣嗎？',
  question:'現在已經放了 0.5bb，跟注可以更便宜。換成小盲，QJs 會想跟得更多嗎？',
  feedback:'對 UTG，的確從 56% 平跟增加到約 74%。但只要開池的人往後挪一個位置，原本常常可以跟的牌，現在約有八成會推。',
  transfer:'LJ 開池，CO 跟，你在 BTN 拿 KJs。看到小盲在同一桌每次都推，能不能也把這手牌直接當成全下？',
  resolution:'BTN 推、跟、加到 8.1bb 都約賺 0.66bb，直接推沒有明顯損失。小盲卻是推比跟多賺約 0.20bb，比加到 9.9bb 多約 0.24bb。這一桌比較值得記的是小盲。',
  rule:'換到小盲，先看少一個還沒行動的人，還有已經放進去的半個大盲。接著比較位置變差後平跟還值多少。看到全下比例突然跳高，再檢查全下到底比平跟多賺幾個大盲。',
  sections:[
    {title:'先看看哪一桌換位置差最多',paragraphs:[
      '三桌都開 2.3bb、CO 跟注。UTG 開池，BTN 的 QJs 不推，換到小盲也只有約 5% 會推。LJ 開池，兩個位置都是每次推。',
      '只有中間的 UTG+1，從 BTN 一次都不推，變成小盲約 78% 推。差了將近八成，值得單獨拿出來看。'
    ],chart:chart('拿 QJs 全下的頻率，左邊是開池者，右邊是自己',
      ()=>both(id=>rate(id,'RAI','QJs')),
      '小盲這一桌多了一個條件，BTN 已經棄牌。其餘人的後手和底池大小都一樣。','jam')},
    {title:'哪一桌改成全下最有幫助？',paragraphs:[
      '從 BTN 換到小盲，直接推比平跟多改善多少？UTG 開池時，兩個動作的 EV 變化相差約 0.28bb。換成 UTG+1 開池，卻只差約 0.06bb。',
      '所以剛剛看起來改變最大的一桌，換成實際會多賺多少，反而沒有第一桌那麼明顯。為什麼？'
    ],chart:chart('QJs 推比平跟多賺多少？',()=>both(id=>jamGap(id,'QJs')),
      '每列都在同一個位置選兩種打法。負值是平跟比較好，跨過零的地方最有機會出現頻率大幅改變。',null,'bb')},
    {title:'UTG+1 開池，先單獨看平跟',paragraphs:[
      '在 BTN 要跟 2.3bb。小盲只需跟 1.8bb，剩下大盲還沒行動。對手都不加注時，跟完的底池分別是 9.4bb 和 8.9bb。',
      '代價是小盲翻後要先行動。便宜半個大盲和少一家能再加注的好處，加上位置變差的影響，最後平跟的價值從約 0.37bb 變成 0.41bb。'
    ],chart:chart('UTG+1 開、CO 跟，QJs 再平跟的 EV',
      ()=>bySeat(middle,id=>handEV(id,'QJs','C')),
      '9.4bb 和 8.9bb 假設後面的人全棄。圖裡的原解 EV 也包含身後有人繼續打的情形。','call','bb')},
    {title:'換成全下，位置還有多重要？',paragraphs:[
      '你如果推，翻後不需要再判斷對手會拿哪些牌過牌，也沒有辦法靠位置多拿價值。此時要看的是全下的成本、後面還有幾個人，以及大家願意拿什麼跟。',
      '在 BTN 要放 50bb，兩個盲位都能跟你。換到小盲，再放 49.5bb 就打光，身後只剩大盲。原解的全下價值從約 0.31bb 增至 0.42bb。'
    ],chart:chart('UTG+1 開、CO 跟，QJs 直接推的 EV',
      ()=>bySeat(middle,id=>handEV(id,'QJs','RAI')),
      '兩桌的開池者和 CO 都還有機會跟注。不能把多賺的 0.11bb 全歸給少一個對手。','jam','bb')},
    {title:'只差 0.004bb，就足以看到 78% 全下',paragraphs:[
      '小盲平跟約 0.414bb，全下約 0.418bb。兩個動作之間只差 0.004bb，這麼小的差距也可能受收斂影響。',
      '即使再把加到 9.9bb 放進來比較，最好的選項和最差的繼續方式也只差約 0.02bb。這裡可以留給自己的判斷空間很大。'
    ],chart:chart('同一桌，分別看 BTN 與小盲的三種繼續方式',
      ()=>middle.flatMap((id,i)=>[...moves(id,'QJs',i?9.9:8.1),['全下',handEV(id,'QJs','RAI')]]
        .map(([label,x])=>[nodes[id].actor+'，'+label,x])),
      '比較的是已經輪到該位置時，這個選項比現在棄牌多賺多少。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'一樣是同花連張，能不能連 JTs 一起推？',paragraphs:[
      'QJs 能擋掉三組 QQ，JTs 沒有。只看開池者和平跟者，至少一家有 QQ 以上或 AK 的機會，會從約 16.1% 升到約 17.5%。',
      '這還只算大牌。JTs 對 UTG+1 開池範圍的權益約 41.1%，比 QJs 的 43.7% 低。對 CO 的平跟範圍也從 46.7% 降到 45.4%。'
    ],chart:chart('UTG+1 開、CO 跟，前兩家至少一家有 QQ 以上或 AK 的機率',
      ()=>[['QJs',risk(1,'QsJs')],['JTs',risk(1,'JsTs')]],
      '先固定 Q♠️J♠️ 或 J♠️T♠️，扣掉兩家不可能同時拿到的牌。其他位置棄了哪些牌沒有納入。')},
    {title:'換到小盲，JTs 還是少賺超過半個大盲',paragraphs:[
      'QJs 在小盲推和跟幾乎一樣。JTs 在小盲直接推卻約虧 0.32bb，平跟約賺 0.33bb。把它一起推，要少賺約 0.65bb。',
      '兩手都可以在翻牌做出強聽牌。全下以後就沒有機會再選擇怎麼打，能不能擋掉對手願意打光的那段牌、真的被跟時還有多少勝率，都變得重要。'
    ],chart:chart('UTG+1 開、CO 跟，全下比平跟多賺多少？',
      ()=>middle.flatMap(id=>hands.map(h=>[nodes[id].actor+'，'+h,jamGap(id,h)])),
      '這裡的差距已經大到值得特別分開記。面對 UTG+1 和 CO，即使在小盲也要保留 JTs 的平跟和非全下加注。',null,'bb')},
    {title:'最後再拿 KJs 換一個開池者',paragraphs:[
      'LJ 開池、CO 跟。BTN 拿 KJs 只有約 9% 推，換成小盲幾乎每次推。又是一次很明顯的頻率變化。',
      '小盲推得更多，是因為 AQo 更常棄牌嗎？等到大盲棄牌，LJ 的 AQo 反而比面對 BTN 推更常跟。等到 LJ 也棄牌，CO 拿 AQo 更是每次都跟。',
      '真正拉開差距的地方在兩個選項。從 BTN 移到小盲，KJs 推多賺約 0.12bb，平跟卻少賺 0.09bb。小盲少面對一家可能跟注全下的對手，平跟又少了翻後的位置優勢。'
    ],chart:chart('LJ 開、CO 跟，KJs 全下比平跟多賺多少？',
      ()=>bySeat(late,id=>jamGap(id,'KJs')),
      '位置不只影響誰先行動。兩桌非全下加注也從 8.1bb 換成 9.9bb。',null,'bb',0),
      comparison:comparison('LJ 開池、CO 平跟，遇到 50bb 全下，拿 AQo 有多常跟？',['跟注方','BTN 推','SB 推'],
        ()=>['LJ','CO'].map((seat,i)=>[seat,[lateButton[i],lateBlind[i]].map(id=>pct(id,a=>a.code==='C','AQo')/100),'call']),
        'BTN 推的那桌，兩盲都棄牌。小盲推的那桌，大盲棄牌。CO 這一列還要等 LJ 棄牌。',{after:1})}
  ]
});

export const cutoffFlats=[queen,second];
