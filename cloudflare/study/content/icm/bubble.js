import tables from '../../icm.json' with {type:'json'};
import nodes from '../../data.js';
import {gap,pct} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {events} from '../../notation.js';
import {rate} from '../../third-weights.js';
import {against,five,opponentGroup,premium,progression} from '../core/bubble-charts.js';

const fields=[250,180,160,152];
const button=five('equal','BTN');
const equalDefense=five('equal','BB-BTN','ap-7979-BTN-BB-R2');
const nearDefense=five('near','BB-BTN');
const nearReturn=five('near','BTN-BB3').slice(1);
const catchButton=five('far','BB-BTN-jam');
const catchSmall=five('far','BB-SB-jam');
const versus=seat=>[8026,9572,9524,11588,11601].map(table=>'od-'+table+'-'+seat+'-BTN');
const vsUtg=versus('UTG'),vsHj=versus('HJ');
const blindJams=[['BTN','R15'],['SB','R10']];

function aceCombos(id,kickers){
  const group=opponentGroup(id,'55','R2');
  const hands=[...kickers].map(k=>'A'+k+'o');
  return +group.kept.filter(k=>hands.includes(k.name)).reduce((sum,k)=>sum+k.w,0).toFixed(2);
}

const risk=(label,rows)=>({label,unit:' 個百分點',rows});
const timeline=(track,hero,villain,label,min=0,max=Infinity)=>risk(label+' 的風險溢價',
  tables.filter(x=>x.field===1000&&x.track===track&&x.remaining>=min&&x.remaining<=max)
    .sort((a,b)=>b.remaining-a.remaining)
    .map(t=>[t.remaining+' 人',premium(track,hero,villain,t.remaining)]));

export const bubble=[
  {
    id:'bubble-clock',title:'越接近錢圈，打光需要的勝率就升得越快嗎？',
    tags:['ICM','泡沫','對稱碼量','30bb','BTN','BB','Risk premium'],
    pressurePreset:{track:'equal',remaining:152,hero:5,villain:7},
    approachStudy:'approach/equal/BTN/152/K5o/raise/250',
    focus:'K5o',replayFrom:button.at(-1),nodeIds:[...button,'i15-UTG',...equalDefense,'i15-BB-UTG'],
    intro:'千人賽，八家各有 30bb。假設 BTN 跟 BB 單挑，兩人都可能出局。離錢圈只差幾個名額時，每少一位選手，打光需要的勝率會不會一下子提高很多？',
    question:'只看 BTN 對 BB。剩 180 人到 160 人，跟剩 160 人到 152 人，哪一段的風險溢價增加得比較多？',
    feedback:'剩 180 人到 160 人這一段升得比較多。先用兩家打光的例子，算出獎金壓力會讓打平所需的勝率提高多少。',
    sections:[
      {title:'兩家各押 30bb，勝率要多少才打平？',paragraphs:[
        '暫時不計盲注、死錢和平分底池。兩家各押 30bb，用 Chip EV 算，贏跟輸的籌碼一樣多，勝率五成就打平。換成 ICM，先把贏到和輸掉這 30bb 分別換算成獎金 EV 的變化。',
        '剩 152 人這格的泡泡係數（BF）是 1.77089。把贏了增加的獎金 EV 當 1，輸掉會少 1.77089。假設勝率是 p，打平要 p × 1 = (1 − p) × 1.77089。算出來約 63.91%。比五成多出的 13.91% 就是這裡的風險溢價（RP）。',
        '千人賽剩 250 人，這桌打平要約 59.04%。試著把勝率固定在 63%。剩 180 人，門檻是 62.67%，剛好值得打。再少二十人，門檻已到 63.89%，同一筆等額下注就該放掉。從 160 人再往前八個名次，門檻卻只升了約 0.02%。要練這個調整，等到最後幾手才開始收緊，可能已經太晚。',
        '每一列都把這桌的八個位置固定在 30bb。其他桌還有多少短碼、距離獎金級距有多遠，會隨賽事設定一起改變。這幾個時間點能看出趨勢，卻不能用來推算每少一人門檻會升多少。',
      ],chart:{...timeline('equal',5,7,'對稱碼量 BTN 對 BB',152),after:1}},
      {title:'同樣有六成勝率，進圈前後差多少？',paragraphs:[
        '繼續用剛才的等額輸贏來算。剩 152 人時，贏的機率六成，輸的機率四成，EV 是 0.6 − 0.4 × 1.77089 ≈ −0.108。換句話說，平均損失約為贏牌時所增加獎金 EV 的 10.8%。六成勝率還不夠。',
        '剩 100 人時，RP 降到 4.85%，六成勝率已經比 54.85% 的門檻高出 5.15%。進圈後，已確定能領到的獎金不會因為出局而失去。等到最後兩桌、決賽桌，每多撐幾個名次，又有新的獎金差距要考慮。',
        '剩 152 人和 100 人的 RP 相差約 9%。中間沒有逐一記錄每個名次的數據，所以還無法判斷剛進錢圈的第一手就降了多少。',
        '把視線移到圖的最後兩格。剩 16 人，六成勝率還比門檻高約 1.1%。到了最後八人，卻已經低了約 3.1%。錢圈的保障還在，接下來每次獎金級距的價值又把門檻拉高了。',
      ],chart:timeline('equal',5,7,'進圈後，BTN 對 BB',0,100)},
      {title:'打光的壓力一直增加，AQo 就會一路少推嗎？',paragraphs:[
        '換回一手實際的牌。BTN 開到 2bb，SB 棄牌，BB 拿 AQo。先看 Chip EV，再從千人賽剩 250 人一路看到 152 人。每次都有 30bb，BB 也都可以補 1bb、再加注或推。',
        '只算籌碼，AQo 有 91.1% 推。剩 250 人，推的比例降到 35.8%，其餘都加到 7.5bb。兩個行動在這份 ICM 解的 EV 分別是 1.00688、1.00687，幾乎打平。剩 180 人，BB 又有 87.6% 直接推，非全下 3bet 換成 8bb。',
        '再少二十人，推的比例只剩 26.7%，多數改成補 1bb 看翻牌。剩 152 人已經不推，還有約 87% 平跟。讓 BTN 的 A9o、Q9o 留下來，兩家一起中頂對，AQo 都有機會多贏一筆。',
        '是不是 BTN 改拿更強的牌開池？扣掉 AQo，再用 BTN 每一手開到 2bb 的組數加權。這五次 AQo 對開池範圍的估計攤牌勝率，最低 62.21%、最高 62.41%。打起來差這麼多，光看對開池範圍的勝率幾乎看不出來。'
      ],chart:progression('BB 拿 AQo，直接推 30bb 的比例',equalDefense,id=>pct(id,a=>a.jam,'AQo'),
        '從剩 250 人到 180 人，AQo 比原來常推。比較混合策略，先看推和非全下 3bet 差多少 EV，再確認有沒有改成平跟。','jam')},
      {title:'少推那麼多，BTN 是不是更好偷盲？',paragraphs:[
        '改讓 BB 拿 96o。剩 250 人和 180 人，平跟率都是零。看起來很好偷，先別急著把它算成十二組蓋牌。',
        '剩 250 人，96o 還有 31.5% 加到 7.5bb。剩 180 人，仍有 28.7% 加到 8bb。只看平跟會漏掉三組多的反擊。兩次 3bet 和棄牌的 EV 都相差不到 0.0003，細部比例可能受求解收斂影響。',
        '剩 160 人，96o 有約六成跟、四成加到 8bb，已經不棄牌了。剩 152 人全部跟注。這時改成 UTG 開同樣的 2bb，BB 拿 96o 卻全部棄牌。打光的風險溢價完全相同，能不能花 1bb 入池還得看對方開了什麼牌。'
      ],chart:progression('對 BTN 開池，BB 拿 96o 平跟的比例',equalDefense,id=>pct(id,a=>a.code==='C','96o'),
        '兩端全部跟注，中間兩次卻一組也不跟。要估計偷盲能不能直接成功，得看棄牌率。','call')},
      {title:'回到 BTN，哪些手牌加得回來？',paragraphs:[
        '剩 180 人，BB 面對 BTN 開池還會棄牌 26.2%。剩 152 人只棄牌 13.5%。BTN 卻從 43.4% 開到 48.9%，連 K5o 都有約三成開池。多開的牌會更常被跟，為什麼還值得？',
        '兩次 BB 的 3bet 加上全下，從約 14.2% 降到 8.5%。假設 K5o 遇到 3bet 就棄牌，原本常常投入 2bb 就要放棄，現在更有機會在有位置的情況下看到翻牌。這只是 BB 這一關，前面還有 SB 可以加注。',
        '剩 152 人，K5o 開池比棄牌只多 0.00023 個獎金解 EV 單位。若實戰兩盲特別常 3bet，先檢查這類遇到反擊就很難繼續的牌。'
      ],chart:progression('輪到 BTN 時，整個範圍開到 2bb 的比例',button,id=>pct(id,a=>a.code==='R2'),
        '只看 Chip EV 和剩 152 人，開池頻率都接近 49%。中間先收緊再放寬，最後面對的是更常平跟的大盲。','raise')},
    ],
    rule:'先確認距離下一次獎金級距還差幾人。實戰面對全下，再算跟注要補多少、底池有多少死錢，以及對方會拿哪些牌推。',
    transfer:'千人賽剩 152 人，八家都 30bb。從 BTN 換到 UTG，對 BB 的 RP 會升高嗎？',
    resolution:'這桌任兩家打光，RP 都是 13.91%。UTG 開池還要過七家，拿 K5o 全部棄牌。BTN 只剩兩家，K5o 開 2bb 的比例從剩 180 人時的零、160 人時的 0.3%，升到 152 人的 30.5%。拿全部籌碼冒險的代價變高，用 2bb 偷盲卻有機會更划算。'
  },
  {
    id:'bubble-two-blinds',title:'BB 只比 BTN 多 2bb，越靠近泡沫，打光的壓力反而越小？',
    tags:['ICM','非對稱','泡沫','BTN','BB','32bb','34bb'],
    pressurePreset:{track:'near',remaining:152,hero:5,villain:7},
    approachStudy:'approach/near/BB-BTN/152/TT/call/250',
    focus:'TT',replayFrom:nearDefense.at(-1),nodeIds:[...nearDefense,'t10246-BTN','t11617-BTN',...nearReturn,
      'ap-9765-BTN-BB-R2-R8-R16','ap-9765-BTN-BB-R2-R8-R32','ap-11617-BTN-BB-R2-R10-R32'],
    intro:'從 UTG 到 BB 依序有 22、26、28、38、24、32、36、34bb，平均還是 30bb。BTN 32bb、BB 34bb，只差兩個大盲。接近泡沫時，這兩家能當成對稱碼量來算嗎？',
    question:'固定這桌，從剩 180 人到 152 人，兩家打光的風險溢價（RP）各怎麼變？',
    feedback:'BTN 對 BB 的 RP 從 12.78% 升到 13.59%。反過來，BB 對 BTN 卻從 11.57% 降到 9.57%。兩家冒的風險不同，雖然各自最多都只會輸掉 32bb。',
    sections:[
      {title:'輸完還有 2bb，跟直接出局差在哪裡？',paragraphs:[
        '假設只剩 BTN 和 BB 打光。BTN 輸了就出局。剩 152 人時，BTN 對 BB 的泡泡係數（BF）約 1.747，跟八家對稱碼量時的 1.771 很接近。',
        '換到 BB，輸掉相同的 32bb，還有 2bb，BF 只有 1.473。贏的時候都能拿到對手的 32bb，輸的時候卻只有 BB 還能繼續比賽。',
        '剩 2bb 仍有機會等到別桌先有人出局。越接近錢圈，這個機會可能越重要。至於留下這 2bb 值多少獎金 EV，還得看場上其他人的籌碼分布。',
        '換成 BB 34bb 對上 SB 36bb，自己一個籌碼都沒少，輸了卻會出局。剩 152 人，BB 對 SB 的風險溢價約 13.34%，比對 BTN 的 9.57% 多了 3.77%。'
      ],chart:timeline('near',5,7,'BTN 32bb 對 BB 34bb')},
      {title:'從剩 160 人到 152 人，哪一邊變得比較多？',paragraphs:[
        '剩 250 人，BB 對 BTN 的 RP 只有 8.89%，先升到 11.57%，接著降到 11.16%。從剩 160 人到 152 人，BTN 對 BB 的 RP 也從 13.71% 微降到 13.59%，BB 對 BTN 則從 11.16% 降到 9.57%。雙方差距拉大，主要是因為 BB 的壓力降得更快。',
        '剩 152 人，若把 BB 對 BTN 的 RP 一律當成 14%，就比這桌的 9.57% 高出 4% 以上。至於 BB 能不能多跟幾手，還得看 BTN 用什麼牌推。假如 BTN 因為輸了會出局而少推一批弱牌，BB 跟注時對上的範圍也會更強。',
        '這桌 BTN 從剩 180 人到剩 152 人幾乎沒在直接推，開到 2bb 的比例也都在四成左右。拿到 A9o、Q9o、99，他兩次都會開。與其猜 BB 能不能跟注 32bb，先想這三手牌裡，有哪些你很願意花 1bb 留下來打。',
      ],chart:risk('反過來，BB 34bb 對 BTN 32bb',fields.map(n=>[n+' 人',premium('near',7,5,n)]))},
      {title:'BB 既然壓力變小，拿 TT 可以更常推嗎？',paragraphs:[
        '這次讓 BTN 只開 2bb，SB 棄牌，BB 拿 TT。固定同一桌、同一個開池價，每個階段都把推到 32bb 的 EV 減掉平跟的 EV。負值代表放棄平跟會少賺。剩 250 人推比平跟好，剩 180 人兩個動作幾乎一樣好，到了 152 人，平跟反而拉開差距。',
        '補完 1bb，底池是 5.5bb。BB 還有 32bb，BTN 剩 30bb。遇到 953 這類翻牌，TT 仍是超對，對方的 9x 和小對子也都還在。推到 32bb，確實能逼一些高牌棄牌，卻也可能把這批落後很多的牌一起趕走。',
        '從剩 180 人到 152 人，BB 對 2bb 的平跟從 63.6% 升到 75.9%，直接推從 1.4% 降到幾乎沒有。非全下 3bet 的選項也從 8bb 換成 10bb。較低的風險溢價只描述兩家打光的代價，不能幫 TT 選出最有價值的入池方式。',
        '加注的分界搬到哪裡？剩 152 人，99、TT 全部跟注，JJ 有 89.7% 加到 10bb。想像翻牌換成 J、5、3，拿 TT 已經要擔心對手的 JTs，拿 JJ 卻中了三條。光舉這張翻牌還無法解釋 JJ 為什麼比較常加注，得先找 BTN 願意用什麼牌跟它打光。不過 JJ 跟或加的 EV 只差約 0.0014 個 GTOW EV 單位，遇到不同尺寸還得重新比較。',
      ],chart:{label:'BTN 開 2bb，BB 拿 TT 推回去的 EV 減平跟 EV',unit:' GTOW EV',colors:null,
        rows:nearDefense.slice(1).map((id,i)=>[fields[i]+' 人',gap(id,'TT','R32','C')]),
        insight:'BB 的風險溢價下降，拿 TT 推回去卻越輸給平跟。面對開池還能選擇便宜看翻牌，這個選項也會隨對方範圍改變價值。'}},
      {title:'剩 250 人，拿 TT 其實想加到 8bb',paragraphs:[
        '少看一個選項就可能判斷錯。剩 250 人，拿 TT 推比平跟多 0.06435，卻沒有一組推。因為加到 8bb 又比推多 0.05126。只算籌碼時，TT 也全部加到 8bb。',
        '這次真的加到 8bb。BTN 原本拿來開池的 Q9o 全部棄牌，A9o 卻會有約 56% 加到 16bb。這兩手都落後 TT，拿 A9o 多了一個好處，可以擋掉 BB 一半的 AA。大盲若拿 TT，碰到 16bb 有 99.5% 直接推回去。若 BTN 面對 8bb 直接推到 32bb，這裡的 TT 也每次都跟注。',
        '剩 180 人，BB 還能選同樣的 8bb，TT 加注率卻只剩約四分之一。現在平跟、加到 8bb、推到 32bb，三個 EV 最大只差 0.00161。別把這麼大的頻率變化，解讀成改錯一次就很傷。'
      ],chart:progression('BB 拿 TT，選擇非全下 3bet 的比例',nearDefense,id=>
        rate(id,nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code,'TT'),
        '剩 160 人開始，加注尺寸換成 10bb，TT 都只跟。要找還會跟對方打光的牌，往上看 JJ。','raise')},
      {title:'只差一級的 JJ，為什麼還值得加到 10bb？',paragraphs:[
        '先找 BTN 會拿什麼推回來。看 99。剩 180 人遇到 8bb，約八成跟、兩成推。剩 152 人遇到 10bb，卻有約 88% 推回 32bb。這時已經沒有加到 16bb 的選項，只能選擇跟注、全下或棄牌。',
        '拿 JJ，BTN 的六組 99 一組也沒擋。單看這手牌，就有約 5.26 組願意跟你打光。換成 TT 這個對手，也有 62.4% 推，約 3.75 組。你拿 JJ 時能遇到這兩批牌，自己只拿 TT，對方的 TT 就剩一組，兩手點數相同，也失去了原本大對小的優勢。',
        'BB 先加到 10bb，BTN 推到 32bb。底池有 43.5bb，大盲再跟 22bb，底池就有 65.5bb。這裡 JJ 每次都跟注。至於 TT，前一步已經全部平跟，不能把沒走到這裡的牌當成面對全下就棄牌。'
      ],chart:chart('BTN 拿 99 面對 BB 再加注，直接推到 32bb 的比例',()=>
        nearReturn.map((id,i)=>[fields[i]+' 人 · '+events(nodes[id]).at(-1).code.slice(1)+'bb',rate(id,'R32','99')]),
        '前兩次是面對 8bb，後兩次是面對 10bb。剩 152 人，BB 加注還能碰到 99 和 TT 推，JJ 有機會從這兩手收足價值。','jam')},
    ],
    rule:'兩家只差 2bb，也要分別算輸完還剩多少。研究 BB 的跟注，先查 BB 對 BTN 的 RP，再看 BTN 的全下範圍。',
    transfer:'同樣剩 152 人，BB 34bb 現在遇到 SB 36bb，還能沿用剛才的 9.57 嗎？',
    resolution:'這次 BB 輸了出局，換成 SB 有機會剩 2bb。BB 對 SB 是 13.34%。自己的籌碼完全沒動，換一家對手就差了約 3.77%。'
  },
  {
    id:'bubble-blind-switch',title:'BB 有 15bb，面對 SB 和 BTN，風險溢價竟差 11%？',
    tags:['ICM','非對稱','泡沫','SB','BB','BTN','15bb','10bb'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:6},
    approachStudy:'approach/far/BB-SB-jam/152/A5s/call/250',
    focus:'A5s',replayFrom:catchSmall.at(-1),nodeIds:[...catchSmall,...catchButton,'t11601-BTN','t11601-SB',
      't9572-BTN','t9572-SB','t11588-BTN','t11588-SB'],
    intro:'從 UTG 到 BB 依序有 45、50、35、25、40、20、10、15bb。輪到 BB 時，可能是 BTN 棄牌、SB 推 10bb，也可能是 BTN 推到 15bb、SB 棄牌。兩條線都只剩跟注全下或棄牌，但跟注全下後輸掉的後果差很多。',
    question:'剩 152 人，BB 對 SB 和 BB 對 BTN，哪一邊的風險溢價（RP）比較高？',
    feedback:'BB 對 SB 是 6.54%，對 BTN 是 17.55%。自己坐的位置和籌碼都沒變，換個對手推，RP 就差了約 11%。',
    sections:[
      {title:'跟 SB 打光能淘汰對手，跟 BTN 打光卻可能先出局',paragraphs:[
        '面對 SB 的 10bb，BB 跟注全下後輸掉還剩 5bb。換成 BTN 推到 15bb，BB 跟注全下後輸掉就出局。這時全桌最短的 SB 已經蓋牌，就算只剩 10bb，也一定比這手跟注全下後輸掉的 BB 撐得久。',
        '固定八家碼量，回到剩 180 人。BB 對 SB 的 RP 是 7.65%，對 BTN 是 11.78%，兩者相差 4.13%。到了剩 152 人，跟短碼打光的風險溢價下降，跟能淘汰自己的對手打光卻明顯升高。',
        '進圈後剩 100 人，兩者分別降到 2.53% 和 4.02%。三家裡誰能淘汰誰一直沒變，兩個 RP 的差距卻先拉開、再縮小。'
      ],chart:timeline('far',7,6,'BB 15bb 對 SB 10bb')},
      {title:'已經放了 1bb，兩條線要補多少？',paragraphs:[
        '假設八人 ante 合計 1bb，SB 0.5、BB 1。SB 推到 10bb，BB 再補 9bb，最後總池 21bb，Chip EV 打平要 42.86%。BTN 推到 15bb，SB 留下 0.5bb，BB 補 14bb，總池 31.5bb，打平要 44.44%。',
        '按籌碼算，兩條線的打平門檻只差約 1.59%，風險溢價卻差了約 11%。要精算 ICM 下的跟注門檻，得分別估算蓋牌、跟贏、跟輸後的獎金 EV。不能把每條線的 RP 直接加到對應的 Chip EV 門檻上。'
      ],chart:risk('剩 152 人，固定 BB 的視角',[['對 SB',premium('far',7,6)],['對 BTN',premium('far',7,5)]])},
      {title:'大盲拿 A5s，對哪一家推牌比較有勝算？',paragraphs:[
        '剩 152 人，SB 約 43% 直接推，BTN 卻只推約 36%。如果推得越寬就一定越弱，A5s 應該比較喜歡遇到 SB。先扣掉 A5s，再按對手每手牌推的組數估算攤牌勝率，結果剛好相反。',
        '回去找 AKo、AQo 和 JJ。SB 這三手幾乎全部直接推，BTN 卻都拿來開 2bb。BTN 的全下範圍雖然比較窄，能壓制 A5s 的幾手大 A 也一起離開了。圖裡兩家都按 169 種手牌各自的全下頻率計算，沒另外推估前面幾家棄掉哪些牌。',
        '換個方向看。兩家拿 22 到 66 都推，SB 的 77、88、99 也一路推上去，BTN 卻把 88、99 全部移去開池。假設 BB 拿 77，遇到 SB 的推會碰到更多能壓住自己的對子，遇到 BTN 就不必擔心這兩手。這樣看完對局，再決定哪一家能跟注。',
      ],chart:{label:'剩 152 人，BB 的 A5s 對兩個全下範圍的估算勝率',unit:'%',colors:null,
        rows:blindJams.map(([seat,code])=>['對 '+seat,against('t11601-'+seat,'A5s',code)]),
        insight:'BTN 的全下範圍更窄，A5s 對它的權益反而高出 5% 以上。對手把強牌分給哪個尺寸，比推牌總量更能解釋這個反差。'}},
      {title:'勝率高的那邊，真的比較值得跟嗎？',paragraphs:[
        '回到原解各自的跟注和蓋牌價值。遇到 SB，A5s 全部跟注。對上自己勝率更高的 BTN，A5s 反而全部棄牌。前一張圖只算分到多少底池，沒有把跟注全下後輸掉就出局換算成獎金損失。',
        '就算只看 SB，也不能把所有有同花機會的牌一起加進來。JTs 對 SB 推牌的估算勝率還有約 48%，高過按籌碼算的 42.86%，跟注卻比蓋牌少約 0.27。剩下 5bb 可以繼續打，跟保有 14bb 的價值仍差很多。',
        '77 還是對 SB 跟注、對 BTN 棄牌。至於 JTs，往上換到 QJs 就能跟注全下 SB，跟注的 EV 比棄牌高 0.0255 個 GTOW EV 單位。對方的 Q9o 幾乎全部直接推，翻出一張 Q，拿 QJs 常能贏到踢腳。把兩張牌的花色拆開，QJo 又無法跟注全下了。面對 BTN 則連 QJs 都得放棄。',
      ],chart:{label:'BB 拿 A5s，跟注 EV 減蓋牌 EV',unit:' GTOW EV',colors:null,
        rows:blindJams.map(([seat])=>['對 '+seat,gap('t11601-BB-'+seat+'-jam','A5s','C','F')]),
        insight:'對 BTN 的 A5s 攤牌勝率較高，跟注 EV 卻低於蓋牌。先算這手要補幾個盲，再看跟注全下後輸掉能不能繼續打。'}},
      {title:'時間往前拉，A5s 是從什麼時候開始無法跟注全下 BTN？',paragraphs:[
        '兩次全下的價格都先固定。Chip EV 和剩 250 人，BB 拿 A5s 對兩家每次都跟注。剩 250 人，A5s 對 SB 推牌的估計勝率還有約 56.8%，對 BTN 則只有約 51.1%。',
        '剩 180 人，面對 BTN 推到 15bb，A5s 約一半跟、一半棄牌。跟注 EV 比蓋牌低 0.01691，這次混合的比例可能受求解收斂影響。BTN 另外有加到 14.9bb 的選項，BB 只跟還能剩 0.1bb，那條線沒有混進來。',
        '剩 160 人，A5s 對 BTN 的估計勝率已升到 55.4%，反而全部棄牌。對 SB 的估計勝率略低，約 55.1%，仍然全部跟。自己有多少機會贏，和自己有多怕輸，得分兩次判斷。'
      ],chart:progression('只看 BTN 推到 15bb，BB 拿 A5s 跟注全下的比例',catchButton,id=>rate(id,'C','A5s'),
        '對 BTN 從每次都跟注變全部棄牌，對 SB 的 10bb 五次卻都跟注全下。固定一手牌，先比較兩種跟注全下後輸掉的結果。','call')},
      {title:'BB 對 SB 的壓力下降，跟注全下的範圍反而縮了',paragraphs:[
        '剩 160 人到 152 人，BB 對 SB 的 RP 從 9.37% 降到 6.54%。乍看能多拿幾手牌跟注，BB 整體跟注全下卻從 23.7% 降到 17.1%。換到 SB 看，他接下來如果推輸就出局，對 BB 的 RP 從 16.14% 升到 19.70%。',
        '先挑一手被拿掉的 QJo。原先 SB 的 98o、87o 和 T7o 合計約 35.84 組會推。剩 152 人，這三手一組都不推了。這些都是 QJo 兩張牌都比對方大的對局。扣掉手上的 Q 和 J，SB 推牌的總量也從約 581 組縮到 510 組。',
        '重算對整個全下範圍的勝率，QJo 少了約 3%。跟注的 EV 原本比棄牌高 0.03862，後來卻低 0.14765。QJs 的勝率也下降，但仍比 QJo 多 2.64%，剛好留在跟注範圍裡。',
        '如果牌桌上的 SB 還會把 98o 這一批都推進來，QJo 就值得重新算。只知道 SB 比較常推還不夠，這桌的 AA、KK、QQ 原本幾乎都開到 2.25bb。如果對手只是改把這些大對子推進來，跟注全下的價值反而降低。'
      ],chart:chart('只看 SB 推 10bb，估計 QJo 和 QJs 的攤牌勝率',()=>
        ['QJo','QJs'].flatMap(h=>['t11588-SB','t11601-SB'].map((id,i)=>[h+' · '+fields[i+2]+' 人',against(id,h,'R10')])),
        '從剩 160 人到 152 人，兩手的權益都少了約 3%。QJo 少了對上 98o、87o、T7o 的機會，這三手原本都怕 QJo 的兩張高牌。')},
    ],
    rule:'BB 面對全下，先看雙方誰輸了會出局。算跟注成本時，記得扣掉已經放進去的 1bb。',
    transfer:'如果改坐 SB 10bb，對 BB 15bb 的 RP 也只有 6.54% 嗎？',
    resolution:'換到 SB 要讀相反方向，BF 約 2.301，RP 是 19.70%。這裡也要分清楚，先推有機會直接收池，跟注別人的全下就沒有這個分支。'
  },
  {
    id:'bubble-button',title:'BTN 有 20bb，跟 HJ 25bb 或 UTG 45bb 打光，風險差多少？',
    tags:['ICM','非對稱','泡沫','BTN','HJ','UTG','20bb','決賽桌'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:3},
    approachStudy:'approach/far/BTN/152/55/jam/250',
    focus:'55',nodeIds:['t11601-BTN','t11601-UTG','t11601-HJ','t11601-BB-UTG','t11601-BB-HJ','fu-11601-HJ-BB-R15','t9572-BTN',...vsUtg,...vsHj],
    focusByNode:{'t11601-BB-UTG':'22','t11601-BB-HJ':'22','fu-11601-HJ-BB-R15':'A6o'},
    intro:'千人賽剩 152 人，這桌平均 30bb，BTN 有 20bb。如果前面五家都棄牌，輪到你行動，身後 10bb 的小盲和 15bb 的大盲都沒辦法淘汰你。現在倒回去，假設 UTG 或 HJ 其中一家開了池，跟他打光的代價會差多少？',
    question:'千人賽剩 152 人，假設 BTN 只跟開池的人打光。對手是 UTG 45bb 或 HJ 25bb，BTN 的風險溢價（RP）會差多少？',
    feedback:'BTN 對 UTG 是 15.97%，對 HJ 是 15.95%。兩位對手相差整整 20bb，RP 用未四捨五入的數值算卻只差約 0.03%。',
    sections:[
      {title:'有效籌碼相同，贏牌後的桌況卻不同',paragraphs:[
        '假設其他人都棄牌。BTN 對 HJ，輸了剩 0，贏了能拿到對方的 20bb。換成 UTG，兩家能爭的有效籌碼還是 20bb。UTG 多出來的籌碼不會進入底池。',
        '兩位對手相差的 20bb，會在 BTN 贏牌後影響桌況。HJ 只剩 5bb，UTG 卻還有 25bb。桌上多出一個只剩 5bb 的短碼，會怎麼影響 BTN 撐到下一次獎金級距的機會？',
        '剩 152 人，兩個 RP 幾乎重疊。換到決賽桌，BTN 對 HJ 是 11.56%，對 UTG 是 13.11%，差距擴大到 1.55%。最後八人都在同一桌，只要這個 5bb 的短碼先出局，其他人就能往前一名。還剩一百多人時，別桌的淘汰也會影響名次。'
      ],chart:{...timeline('far',5,3,'BTN 20bb 對 HJ 25bb'),after:1}},
      {title:'棄牌到 BTN，還有誰能讓 BTN 出局？',paragraphs:[
        '剩 152 人，假設前面五家全部棄牌，只剩 SB 10bb 和 BB 15bb。BTN 單獨跟其中一家打光，輸了分別還有 10bb 和 5bb。BTN 對兩家的 RP 分別是 3.12% 和 6.36%。',
        '同樣是 BTN 20bb，面對前位開池再推（3bet jam），開池方還能跟注。前面全部棄牌直接推（open jam），只需要過兩個短盲位。比較哪些牌適合推、哪些適合開池，要先分清楚這兩種情境。',
        '這四格都是兩家打光的比較。假如兩盲都跟注全下，主池和邊池要分開算，不能把兩個 RP 取平均。'
      ],chart:risk('剩 152 人，固定 BTN 20bb',[['SB 10bb',premium('far',5,6)],['BB 15bb',premium('far',5,7)],['HJ 25bb',premium('far',5,3)],['UTG 45bb',premium('far',5,0)]])},
      {title:'HJ 開得比 UTG 寬，UTG 會開的牌他都有嗎？',paragraphs:[
        '先把 BTN 的底牌蓋起來，回去看開池方。剩 152 人，UTG 約 25.3% 開 2bb，輪到 HJ 約 28.6%。如果把 UTG 的開池表複製過去，再補幾手牌，先看下面兩格會發生什麼事。',
        '55 在 UTG 還有約 2.26 組開池，HJ 卻全部放掉。K6s 在 UTG 四組全開，到了 HJ 只剩約兩組。HJ 有位置上的優勢，後面卻還有 40bb 的 CO 能讓他出局。UTG 雖然要過的人多，卻有 45bb，只有下一家的 50bb 能淘汰他。',
        '那 HJ 究竟多開了什麼？沿著範圍圖左下半部的第一欄，找到 A6o 和 A3o。這兩手牌在 UTG 幾乎看不到，HJ 卻幾乎都開。光兩手就各有十二組。BTN 拿 AJo 再加注，會少碰到一些 AA，也會少碰到自己原本領先的弱 A。這兩件事對你有沒有利，取決於他拿弱 A 怎麼回應。',
        '如果 BTN 想用一手含 K 的牌再加注，能擋掉幾組 K6s，得先看是哪個位置開進來。接著還要查這批 K6s 會跟還是會棄牌，才能判斷擋掉它有沒有利。只憑開池組數，這一步還推不出來。',
        '先換到大盲。有人開到 2bb，其他人都棄牌，15bb 的大盲拿 22 對 UTG 全部跟注，對 HJ 卻有 95.5% 推回去。看 HJ 怎麼回應這個 15bb。A6o 和 A3o 各十二組全棄，兩手都有兩張高過 2 的牌，現在連翻牌都看不到。即使如此，大盲對 HJ 推也只比平跟多約 0.002 個 GTOW EV 單位。換成 BTN 推 20bb，兩盲都還沒行動，也不能假設 HJ 會照這張表跟注。',
      ],chart:{label:'剩 152 人，UTG 和 HJ 各手牌開到 2bb 的比例',unit:'%',colors:'raise',
        rows:['55','K6s'].flatMap(h=>['UTG','HJ'].map(seat=>[seat+' '+h,pct('t11601-'+seat,a=>a.code==='R2',h)])),
        insight:'HJ 的開池率高了約 3%，55 和 K6s 卻都少開。即使對兩家的出局風險相近，BTN 面對的開池牌也不一定有相同的組成。'}},
      {title:'把 55 發給 BTN，先看 UTG 開池',paragraphs:[
        'UTG 開 2bb，中間四家都棄牌，BTN 拿 55。底池 4.5bb，平跟要投入 2bb，還要過兩盲。推 20bb 有機會現在就拿下底池，但只要 UTG 跟注、兩盲棄牌，整手就要拿 20bb 去爭 42.5bb。',
        '只算籌碼，55 有約 95% 平跟。剩 250 人，卻有 84.6% 推。先看平跟好不好。平跟的 EV 比棄牌低 0.00055 個獎金解 EV 單位，全下的 EV 比棄牌多 0.00208。原本能靠位置看翻牌的 55，現在已經在入池的邊緣。',
        '剩 180 人，全下的 EV 比棄牌少 0.02357，55 就全部棄牌了。到了剩 152 人，全下的 EV 比棄牌少 0.046，跟則只少 0.00058。這時如果想用 55 入池，先比較平跟和全下，一樣是偏離最高頻的行動，代價差很多。'
      ],chart:progression('UTG 開到 2bb 後，BTN 拿 55 推 20bb 的比例',vsUtg,id=>
        rate(id,nodes[id].actions.find(a=>a.jam).code,'55'),
        'Chip EV 很少推，因為能跟。剩 180 人以後也很少推，這次多數直接放棄。','jam')},
      {title:'只把開池方從 UTG 換成 HJ',paragraphs:[
        '這次前面棄牌到 HJ，他開到 2bb，CO 棄牌。還是同一個 BTN，手上還是 55。剩 180 人，對 UTG 全部棄牌，對 HJ 也棄掉約 96%。再少二十人，兩條線卻開始往不同方向走。',
        '剩 160 人，55 對 HJ 幾乎全部直接推。剩 152 人，仍有 91.4% 推。這時推的 EV 是 0.00847，平跟 0.00823，只差 0.00024。真正拉開差距的是換了開池方，55 從對 UTG 推了明顯虧損，變成對 HJ 跟或推都有利。',
        '假如 HJ 也棄牌，一路輪到 BTN。剩 152 人，這手 55 會直接推到 15bb。面對 HJ 的 20bb 和這裡的 15bb 都叫全下，前一手卻有人可以把自己淘汰。'
      ],chart:progression('HJ 開到 2bb 後，BTN 拿 55 推 20bb 的比例',vsHj,id=>
        rate(id,nodes[id].actions.find(a=>a.jam).code,'55'),
        '只看剩 250 人和 152 人，兩次都常推，會錯過剩 180 人幾乎全部棄牌的那一段。','jam')},
      {title:'多出來的弱 A，對 55 有什麼幫助？',paragraphs:[
        '先把不同花的小 A 分成兩組。第一組是 A2o 到 A5o，你拿 55，對手只有 A 高過你的對子。第二組 A6o 到 A9o 有兩張高牌。即使對手願意棄牌的組數一樣，讓第二組現在就棄牌，通常能趕走更多反超機會。',
        '扣掉自己的兩張 5，A5o 只剩六組。把剩 152 人兩家的開池頻率乘回去，HJ 比 UTG 多開約 23.6 組第一類弱 A，也多開約 15.8 組第二類。多出來的牌並非全是兩張高牌。',
        '再數 99 以上口袋對，加上所有 AK、AQ。兩家都是六十八組。扣掉 55 後，UTG 約 323 組開池，這批牌占約 21%。HJ 約 369 組，這批牌只占約 18%。同樣遇到 2bb，碰到這批強牌的比例已經不同。',
        '這六十八組是用來比較兩家的開池組成，這裡沒有假設對手只拿它們跟注全下。兩盲還沒表態，UTG 或 HJ 面對全下的確切跟注率，也不能用這兩個百分比代替。'
      ],chart:chart('扣掉 BTN 的 55，開池範圍還有幾組不同花小 A？',()=>
        ['2345','6789'].flatMap(k=>['UTG','HJ'].map(seat=>[seat+' A'+k[0]+'o–A'+k.at(-1)+'o',aceCombos('t11601-'+seat,k)])),
        '先比較每種對局出現的機會，再問哪些牌會蓋、哪些牌會跟注。有效籌碼和 RP 接近，不代表面對同一批牌。','raise',' 組')},
    ],
    rule:'對手比你深，多出來的籌碼雖然不入池，仍會影響攤牌後的桌況。算算你贏了他會剩多少，再看這對下一次獎金級距有多重要。',
    transfer:'如果對 UTG 和 HJ 的 RP 幾乎一樣，可以拿同一個範圍對兩家 3bet jam 嗎？',
    resolution:'還要看兩家的開池範圍、尺寸、哪些牌會跟注全下，以及盲位冷跟的機會。RP 接近，推下去能讓多少牌棄牌仍可能差很多。'
  }
];
