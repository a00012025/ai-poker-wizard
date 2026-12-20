import tables from '../../icm.json' with {type:'json'};
import nodes from '../../data.js';
import {gap,pct} from '../../frequency.js';
import {opposition} from '../../opposition.js';

const nearDefense=['t10246-BB-BTN','t11623-BB-BTN','t11617-BB-BTN'];
const blindJams=[['BTN','R15'],['SB','R10']];

function rp(track,remaining,hero,villain){
  const t=tables.find(x=>x.track===track&&x.remaining===remaining);
  const value=t.rp[8*hero+villain];
  if(!Number.isFinite(value))throw new Error('Missing RP for '+t.id);
  return +(100*value).toFixed(2);
}

const chart=(label,rows)=>({label,unit:' 個百分點',rows});
const timeline=(track,hero,villain,label,min=0,max=Infinity)=>chart(label+' 的風險溢價',
  tables.filter(x=>x.track===track&&x.remaining>=min&&x.remaining<=max)
    .sort((a,b)=>b.remaining-a.remaining)
    .map(t=>[t.remaining+' 人',rp(track,t.remaining,hero,villain)]));

export const bubble=[
  {
    id:'bubble-clock',title:'越接近錢圈，打光需要的勝率就升得越快嗎？',
    tags:['ICM','泡沫','等碼','30bb','BTN','BB','Risk premium'],
    pressurePreset:{track:'equal',remaining:152,hero:5,villain:7},
    focus:'K5o',nodeIds:['t10237-BTN','t11594-BTN','i15-BTN','i15-UTG','t10237-BB-BTN','t11594-BB-BTN','i15-BB-BTN','i15-BB-UTG'],
    intro:'千人賽，八家各有 30bb。假設 BTN 跟 BB 單挑，兩人都可能出局。離錢圈只差幾個名額時，每少一位選手，打光需要的勝率會不會一下子提高很多？',
    question:'只看 BTN 對 BB。剩 180 人到 160 人，跟剩 160 人到 152 人，哪一段的風險溢價增加得比較多？',
    feedback:'剩 180 人到 160 人這一段升得比較多。先用兩家打光的例子，算出獎金壓力會讓打平所需的勝率提高多少。',
    sections:[
      {title:'兩家各押 30bb，勝率要多少才打平？',paragraphs:[
        '暫時不計盲注、死錢和平分底池。兩家各押 30bb，用 ChipEV 算，贏跟輸的籌碼一樣多，勝率五成就打平。換成獨立籌碼模型（ICM），先把贏到和輸掉這 30bb 分別換算成獎金期望值的變化。',
        '剩 152 人這格的 bubble factor（BF）是 1.77089。把贏了增加的獎金期望當 1，輸掉會少 1.77089。假設勝率是 p，打平要 p × 1 = (1 − p) × 1.77089。算出來約 63.91%。多出來的 13.91 個百分點就是這裡的風險溢價（RP）。',
        '試著把勝率固定在 63%。剩 180 人，門檻是 62.67%，剛好值得打。再少二十人，門檻已到 63.89%，同一筆等額下注就該放掉。從 160 人再往前八個名次，門檻卻只多 0.02 個百分點。要練這個調整，等到最後幾手才開始收緊，可能已經太晚。',
        '每一列都把這桌的八個位置固定在 30bb。其他桌還有多少短碼、距離跳獎有多遠，會隨賽事設定一起改變。這幾個時間點能看出趨勢，卻不能用來推算每少一人門檻會升多少。',
        '把假設的 30bb 對賭，改成 BTN 開到 2bb，SB 蓋，BB 拿 AQo。剩 180 人，BB 有 87.6% 直接推。剩 160 人，推的比例只剩 26.7%，多數改成補 1bb 看翻牌。兩次都能加到 8bb 或直接推，改變的是每個選項的代價和對手開進來的牌。',
      ],chart:{...timeline('equal',5,7,'等碼 BTN 對 BB',152),after:1}},
      {title:'同樣有六成勝率，進錢圈前後差多少？',paragraphs:[
        '繼續用剛才的等額輸贏來算。剩 152 人時，贏的機率六成，輸的機率四成，期望值是 0.6 − 0.4 × 1.77089 ≈ −0.108。換句話說，平均損失約為贏牌時所增加獎金期望的 10.8%。六成勝率還不夠。',
        '剩 100 人時，RP 降到 4.85 個百分點，六成勝率已經高過 54.85% 的門檻約五個百分點。進錢圈後，已確定能領到的獎金不會因為出局而失去。等到最後兩桌、決賽桌，每多撐幾個名次，又有新的獎金差距要考慮。',
        '剩 152 人和 100 人的 RP 相差約九個百分點。中間沒有逐一記錄每個名次的數據，所以還無法判斷剛進錢圈的第一手就降了多少。',
        '把視線移到圖的最後兩格。剩 16 人，六成勝率還比門檻高約 1.1 個百分點。最後八人，卻已經低了約 3.1 個百分點。錢圈的保障還在，接下來每次跳獎的價值又把門檻拉高了。',
        '回頭看錢圈前剩 152 人那一格。BB 拿 AQo 對 BTN 不再推，仍有八成多平跟。讓 BTN 的 A9o、Q9o 留下來，兩家一起中頂對，AQo 都很有機會多贏一筆。對手少推，你也未必更容易偷到盲。這時的 BB 連 96o 都肯平跟，換成 UTG 同樣開 2bb，96o 就全蓋了。',
      ],chart:timeline('equal',5,7,'進錢圈後，BTN 對 BB',0,100)},
    ],
    rule:'先確認距離下一次跳獎還差幾人。實戰面對全下，再算跟注要補多少、底池有多少死錢，以及對方會拿哪些牌推。',
    transfer:'千人賽剩 152 人，八家都 30bb。從 BTN 換到 UTG，對 BB 的 RP 會升高嗎？',
    resolution:'這桌任兩家打光，RP 都是 13.91 個百分點。UTG 開池還要過七家，拿 K5o 全蓋。BTN 只剩兩家，K5o 開 2bb 的比例從剩 180 人時的零、160 人時的 0.3%，升到 152 人的 30.5%。拿全部籌碼冒險的代價變高，用 2bb 偷盲卻有機會更划算。'
  },
  {
    id:'bubble-two-blinds',title:'BB 只比 BTN 多 2bb，越靠近泡沫，打光的壓力反而越小？',
    tags:['ICM','非對稱','泡沫','BTN','BB','32bb','34bb'],
    pressurePreset:{track:'near',remaining:152,hero:5,villain:7},
    focus:'TT',nodeIds:[...nearDefense,'t10246-BTN','t11617-BTN'],
    intro:'從 UTG 到 BB 依序有 22、26、28、38、24、32、36、34bb，平均還是 30bb。BTN 32bb、BB 34bb，只差兩個大盲。接近泡沫時，這兩家能當成等碼來算嗎？',
    question:'固定這桌，從剩 180 人到 152 人，兩家打光的風險溢價（RP）各怎麼變？',
    feedback:'BTN 對 BB 的 RP 從 12.78 升到 13.59 個百分點，反過來 BB 對 BTN 卻從 11.57 降到 9.57。兩家冒的風險不同，雖然各自最多都只會輸掉 32bb。',
    sections:[
      {title:'輸完還有 2bb，跟直接出局差在哪裡？',paragraphs:[
        '假設只剩 BTN 和 BB 打光。BTN 輸了就出局。剩 152 人時，BTN 對 BB 的泡沫因子（BF）約 1.747，跟八家等碼時的 1.771 很接近。',
        '換到 BB，輸掉相同的 32bb，還有 2bb，BF 只有 1.473。贏的時候都能拿到對手的 32bb，輸的時候卻只有 BB 還能繼續比賽。',
        '剩 2bb 仍有機會等到別桌先有人出局。越接近錢圈，這個機會可能越重要。至於留下這 2bb 值多少獎金期望，還得看場上其他人的籌碼分布。'
      ],chart:timeline('near',5,7,'BTN 32bb 對 BB 34bb')},
      {title:'從剩 160 人到 152 人，哪一邊變得比較多？',paragraphs:[
        '從剩 160 人到 152 人，BTN 對 BB 的 RP 也從 13.71 微降到 13.59 個百分點，BB 對 BTN 則從 11.16 降到 9.57。雙方差距拉大，主要是因為 BB 的壓力降得更快。',
        '如果一律按「泡沫期要多 14 個百分點勝率」來估，BB 的參考門檻就高估了四個多百分點。至於 BB 能不能多跟幾手，還得看 BTN 用什麼牌推。假如 BTN 因為輸了會出局而少推一批弱牌，BB 跟注時對上的範圍也會更強。',
        '這桌 BTN 從剩 180 人到剩 152 人幾乎沒在直接推，開到 2bb 的比例也都在四成左右。拿到 A9o、Q9o、99，他兩次都會開。與其猜 BB 接不接得起 32bb，先想這三手牌裡，有哪些你很願意花 1bb 留下來打。',
      ],chart:chart('反過來，BB 34bb 對 BTN 32bb',[180,160,152].map(n=>[n+' 人',rp('near',n,7,5)]))},
      {title:'BB 既然壓力變小，拿 TT 可以更常推嗎？',paragraphs:[
        '這次讓 BTN 只開 2bb，SB 蓋，BB 拿 TT。固定同一桌、同一個開池價，每個階段都把推到 32bb 的 EV 減掉平跟的 EV。負值代表放棄平跟會少賺。剩 180 人兩個動作幾乎一樣好，到了 152 人，平跟反而拉開差距。',
        '補完 1bb，底池是 5.5bb。BB 還有 32bb，BTN 剩 30bb。遇到 953 這類翻牌，TT 仍是超對，對方的 9x 和小口袋對也都還在。推到 32bb，確實能逼一些高牌棄牌，卻也可能把這批落後很多的牌一起趕走。',
        '這段期間，BB 對 2bb 的平跟從 63.6% 升到 75.9%，直接推從 1.4% 降到幾乎沒有。小 3bet 的選項也從 8bb 換成 10bb。較低的風險溢價只描述兩家打光的代價，不能幫 TT 選出最有價值的進池方式。',
        '加注的分界搬到哪裡？剩 152 人，99、TT 全跟，JJ 有 89.7% 加到 10bb。想像翻牌換成 J、5、3，拿 TT 已經要擔心對手的 JTs，拿 JJ 卻中了三條。先多收一筆、打較大的底池就多了一點本錢。不過 JJ 跟或加的 EV 只差約 0.0014 個解庫單位，遇到不同尺寸還得重新比較。',
      ],chart:{label:'BTN 開 2bb，BB 拿 TT 推回去的 EV 減平跟 EV',unit:' GTOW EV',colors:null,
        rows:nearDefense.map((id,i)=>[[180,160,152][i]+' 人',gap(id,'TT','R32','C')]),
        insight:'BB 的風險溢價下降，拿 TT 推回去卻越輸給平跟。面對小開還能選擇便宜看翻牌，這個選項也會隨對方範圍改變價值。'}},
    ],
    rule:'兩家只差 2bb，也要分別算輸完還剩多少。研究 BB 的跟注，先查 BB 對 BTN 的 RP，再看 BTN 的推牌範圍。',
    transfer:'同樣剩 152 人，BB 34bb 現在遇到 SB 36bb，還能沿用剛才的 9.57 嗎？',
    resolution:'這次 BB 輸了出局，換成 SB 有機會剩 2bb。BB 對 SB 是 13.34 個百分點。自己的籌碼完全沒動，換一家對手就差了約 3.77 個百分點。'
  },
  {
    id:'bubble-blind-switch',title:'BB 有 15bb，面對 SB 和 BTN，風險溢價竟差十一個百分點？',
    tags:['ICM','非對稱','泡沫','SB','BB','BTN','15bb','10bb'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:6},
    focus:'A5s',nodeIds:['t11601-BB-BTN-jam','t11601-BB-SB-jam','t11601-BTN','t11601-SB'],
    intro:'從 UTG 到 BB 依序有 45、50、35、25、40、20、10、15bb。輪到 BB 時，可能是 BTN 蓋、SB 推 10bb，也可能是 BTN 推到 15bb、SB 蓋。兩條線都只剩跟或蓋，但接輸的後果差很多。',
    question:'剩 152 人，BB 對 SB 和 BB 對 BTN，哪一邊的風險溢價（RP）比較高？',
    feedback:'BB 對 SB 是 6.54 個百分點，對 BTN 是 17.55。BB 的位置跟籌碼都相同，換個推牌的人，RP 就差了約十一個百分點。',
    sections:[
      {title:'跟 SB 打光能淘汰對手，跟 BTN 打光卻可能先出局',paragraphs:[
        '面對 SB 的 10bb，BB 接輸還剩 5bb。換成 BTN 推到 15bb，BB 接輸就出局。這時全桌最短的 SB 已經蓋牌，就算只剩 10bb，也一定比這手接輸的 BB 撐得久。',
        '固定八家碼量，回到剩 180 人。BB 對 SB 的 RP 是 7.65，對 BTN 是 11.78，只差四個多百分點。到了剩 152 人，跟短碼打光的風險溢價下降，跟能淘汰自己的對手打光卻明顯升高。',
        '進錢圈後剩 100 人，兩者分別降到 2.53 和 4.02 個百分點。三家裡誰能淘汰誰一直沒變，兩個 RP 的差距卻先拉開、再縮小。'
      ],chart:timeline('far',7,6,'BB 15bb 對 SB 10bb')},
      {title:'已經放了 1bb，兩條線要補多少？',paragraphs:[
        '假設八人 ante 合計 1bb，SB 0.5、BB 1。SB 推到 10bb，BB 再補 9bb，最後總池 21bb，ChipEV 打平要 42.86%。BTN 推到 15bb，SB 留下 0.5bb，BB 補 14bb，總池 31.5bb，打平要 44.44%。',
        '按籌碼算，兩桌的打平門檻只差約 1.59 個百分點，風險溢價卻差了 11 個百分點。要精算 ICM 下的跟注門檻，得分別估算蓋牌、跟贏、跟輸後的獎金期望。不能把每條線的 RP 直接加到對應的 ChipEV 門檻上。'
      ],chart:chart('剩 152 人，固定 BB 的視角',[['對 SB',rp('far',152,7,6)],['對 BTN',rp('far',152,7,5)]])},
      {title:'大盲拿 A5s，對哪一家推牌比較有勝算？',paragraphs:[
        '剩 152 人，SB 約 43% 直接推，BTN 卻只推約 36%。如果推得越寬就一定越弱，A5s 應該比較喜歡遇到 SB。先扣掉 A5s，再按對手每手牌推的組數估算攤牌勝率，結果剛好相反。',
        '回去找 AKo、AQo 和 JJ。SB 這三手幾乎全推，BTN 卻都拿來開 2bb。BTN 的全下範圍雖然比較窄，能壓制 A5s 的幾手大 A 也一起離開了。圖裡兩家都按 169 種起手牌各自的全下頻率計算，沒另外推估前面幾家蓋掉了哪些牌。',
        '換個方向看。兩家拿 22 到 66 都推，SB 的 77、88、99 也一路推上去，BTN 卻把 88、99 全部移去小開。假設 BB 拿 77，遇到 SB 的推會碰到更多能壓住自己的對子，遇到 BTN 就不必擔心這兩手。這樣看完對局，再決定哪一家接得起。',
      ],chart:{label:'剩 152 人，BB 的 A5s 對兩個推牌範圍的估算勝率',unit:'%',colors:null,
        rows:blindJams.map(([seat,code])=>['對 '+seat,+(100*opposition(nodes['t11601-'+seat],'A5s').find(g=>g.code===code).eq).toFixed(2)]),
        insight:'BTN 的全下範圍更窄，A5s 對它卻多了五個多百分點勝率。對手把強牌分給哪個尺寸，比推牌總量更能解釋這個反差。'}},
      {title:'勝率高的那邊，真的比較值得跟嗎？',paragraphs:[
        '回到原解各自的跟注和蓋牌價值。遇到 SB，A5s 全跟。對上自己勝率更高的 BTN，A5s 反而全蓋。前一張圖只算分到多少底池，沒有把接輸就出局換算成獎金損失。',
        '就算只看 SB，也不能把所有有同花機會的牌一起加進來。JTs 對 SB 推牌的估算勝率還有約 48%，高過按籌碼算的 42.86%，跟注卻比蓋牌少約 0.27。剩下 5bb 可以繼續打，跟保有 14bb 的價值仍差很多。',
        '77 還是對 SB 接、對 BTN 蓋。至於 JTs，往上換到 QJs 就能接 SB，跟比蓋多 0.0255 個解庫單位。對方的 Q9o 幾乎全推，翻出一張 Q，拿 QJs 常能贏到踢腳。把兩張牌的花色拆開，QJo 又接不起了。面對 BTN 則連 QJs 都得放棄。',
      ],chart:{label:'BB 拿 A5s，跟注 EV 減蓋牌 EV',unit:' GTOW EV',colors:null,
        rows:blindJams.map(([seat])=>['對 '+seat,gap('t11601-BB-'+seat+'-jam','A5s','C','F')]),
        insight:'對 BTN 的 A5s 攤牌勝率較高，跟注 EV 卻低於蓋牌。先算這手要補幾個盲，再看接輸能不能繼續打。'}},
    ],
    rule:'BB 面對全下，先看雙方誰輸了會出局。算跟注價格時，記得扣掉已經放進去的 1bb。',
    transfer:'如果改坐 SB 10bb，對 BB 15bb 的 RP 也只有 6.54 嗎？',
    resolution:'換到 SB 要讀相反方向，BF 約 2.301，RP 是 19.70 個百分點。這裡也要分清楚，先推有機會直接收池，接別人的推就沒有這個分支。'
  },
  {
    id:'bubble-button',title:'BTN 有 20bb，跟 HJ 25bb 或 UTG 45bb 打光，風險差多少？',
    tags:['ICM','非對稱','泡沫','BTN','HJ','UTG','20bb','決賽桌'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:3},
    focus:'55',nodeIds:['t11601-BTN','t11601-UTG','t11601-HJ','t11601-BB-UTG','t11601-BB-HJ'],
    intro:'千人賽剩 152 人，這桌平均 30bb，BTN 有 20bb。如果前面五家都蓋到你，身後 10bb 的小盲和 15bb 的大盲都沒辦法淘汰你。現在倒回去，假設 UTG 或 HJ 其中一家開了池，跟他打光的代價會差多少？',
    question:'千人賽剩 152 人，假設 BTN 只跟開池的人打光。對手是 UTG 45bb 或 HJ 25bb，BTN 的風險溢價（RP）會差多少？',
    feedback:'BTN 對 UTG 是 15.97，對 HJ 是 15.95 個百分點。兩位對手相差整整 20bb，RP 用未四捨五入的數值算卻只差約 0.03 個百分點。',
    sections:[
      {title:'有效籌碼相同，贏牌後的桌況卻不同',paragraphs:[
        '假設其他人都蓋掉。BTN 對 HJ，輸了剩 0，贏了能拿到對方的 20bb。換成 UTG，兩家能爭的有效籌碼還是 20bb。UTG 多出來的籌碼不會進入底池。',
        '兩位對手相差的 20bb，會在 BTN 贏牌後影響桌況。HJ 只剩 5bb，UTG 卻還有 25bb。桌上多出一個只剩 5bb 的短碼，會怎麼影響 BTN 撐到下一次跳獎的機會？',
        '剩 152 人，兩個 RP 幾乎重疊。換到決賽桌，BTN 對 HJ 是 11.56，對 UTG 是 13.11，差距擴大到 1.55 個百分點。最後八人都在同一桌，只要這個 5bb 的短碼先出局，其他人就能往前一名。還剩一百多人時，別桌的淘汰也會影響名次。'
      ],chart:{...timeline('far',5,3,'BTN 20bb 對 HJ 25bb'),after:1}},
      {title:'一路蓋到 BTN，還有誰能讓 BTN 出局？',paragraphs:[
        '剩 152 人，假設前面五家全蓋，只剩 SB 10bb 和 BB 15bb。BTN 單獨跟其中一家打光，輸了分別還有 10bb 和 5bb。BTN 對兩家的 RP 也只有 3.12 和 6.36 個百分點。',
        '同樣是 BTN 20bb，面對前位開池再推（3bet jam），開池者還能跟注。前面全蓋直接推（open jam），只需要過兩個短盲位。比較哪些牌適合推、哪些適合小開，要先分清楚這兩種情境。',
        '這四格都是兩家打光的比較。假如兩盲都接，主池和邊池要分開算，不能把兩個 RP 取平均。'
      ],chart:chart('剩 152 人，固定 BTN 20bb',[['SB 10bb',rp('far',152,5,6)],['BB 15bb',rp('far',152,5,7)],['HJ 25bb',rp('far',152,5,3)],['UTG 45bb',rp('far',152,5,0)]])},
      {title:'HJ 開得比 UTG 寬，UTG 會開的牌他都有嗎？',paragraphs:[
        '先把 BTN 的底牌蓋起來，回去看開池者。剩 152 人，UTG 約 25.3% 開 2bb，輪到 HJ 約 28.6%。如果把 UTG 的開池表複製過去，再補幾手牌，先看下面兩格會發生什麼事。',
        '55 在 UTG 還有約 2.26 組小開，HJ 卻全部放掉。K6s 在 UTG 四組全開，到了 HJ 只剩約兩組。HJ 有位置上的優勢，後面卻還有 40bb 的 CO 能讓他出局。UTG 雖然要過的人多，卻有 45bb，只有下一家的 50bb 能淘汰他。',
        '那 HJ 究竟多開了什麼？沿著範圍圖左下半部的第一欄，找到 A6o 和 A3o。這兩手牌 在 UTG 幾乎看不到，HJ 卻幾乎都開。光兩手就各有十二組。BTN 拿 AJo 再加注，會少碰到一些 AA，也會少碰到自己原本領先的弱 A。這兩件事對你有沒有利，取決於他拿弱 A 怎麼回應。',
        '如果 BTN 想用一手含 K 的牌再加注，能擋掉幾組 K6s，得先看是哪個位置開進來。接著還要查這批 K6s 會跟還是會蓋，才能判斷擋掉它有沒有利。只憑開池組數，這一步還推不出來。',
        '有實際回應可對照的是 BB。假設前面一路蓋到他，15bb 的 BB 拿 22，對 UTG 全跟，對 HJ 卻有 95.5% 推回去。HJ 多開的 A6o、A3o 都有兩張能超過 22 的高牌，若推得掉，現在收池就很有價值。但這裡推跟平跟的 EV 只差約 0.002 個解庫單位。BTN 還有兩盲沒行動，不能直接套用 BB 的推法。',
      ],chart:{label:'剩 152 人，UTG 和 HJ 各手牌開到 2bb 的比例',unit:'%',colors:'raise',
        rows:['55','K6s'].flatMap(h=>['UTG','HJ'].map(seat=>[seat+' '+h,pct('t11601-'+seat,a=>a.code==='R2',h)])),
        insight:'HJ 整體多開三個百分點，55 和 K6s 卻都少開。即使對兩家的出局風險相近，BTN 面對的開池牌也不一定有相同的組成。'}},
    ],
    rule:'對手比你深，多出來的籌碼雖然不進底池，仍會影響攤牌後的桌況。算算你贏了他會剩多少，再看這對下一次跳獎有多重要。',
    transfer:'如果對 UTG 和 HJ 的 RP 幾乎一樣，可以拿同一個範圍對兩家 3bet jam 嗎？',
    resolution:'還要看兩家的開池範圍、尺寸、哪些牌會接推，以及盲位冷跟的機會。RP 接近，推下去能讓多少牌蓋掉仍可能差很多。'
  }
];
