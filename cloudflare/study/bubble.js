import tables from './icm.json' with {type:'json'};

function rp(track,remaining,hero,villain){
  const t=tables.find(x=>x.track===track&&x.remaining===remaining);
  const value=t.rp[8*hero+villain];
  if(!Number.isFinite(value))throw new Error('Missing RP for '+t.id);
  return +(100*value).toFixed(2);
}

const chart=(label,rows)=>({label,unit:' pp',rows});
const timeline=(track,hero,villain,label)=>chart(label+' 的 risk premium（百分點）',
  tables.filter(x=>x.track===track).sort((a,b)=>b.remaining-a.remaining)
    .map(t=>[t.remaining+' 人',rp(track,t.remaining,hero,villain)]));

export const bubble=[
  {
    id:'bubble-clock',title:'越接近錢圈，打光需要的勝率就升得越快嗎？',
    tags:['ICM','泡沫','等碼','30bb','BTN','BB','Risk premium'],
    pressurePreset:{track:'equal',remaining:152,hero:5,villain:7},
    intro:'千人賽，八家各有 30bb。假設 BTN 跟 BB 單挑，兩人都可能出局。離錢圈只差幾個名額時，每少一位選手，打光需要的勝率會不會一下子提高很多？',
    question:'只看 BTN 對 BB。剩 180 人到 160 人，跟剩 160 人到 152 人，哪一段 risk premium 增加得比較多？',
    options:['180 到 160 人','160 到 152 人','兩段都增加超過 1 個百分點'],answer:0,
    feedback:'剩 180 人到 160 人，風險溢價從 12.67 升到 13.89 個百分點。再少八人，卻只升到 13.91，差距小到幾乎看不出來。',
    sections:[
      {title:'兩家各押 30bb，勝率要多少才打平？',paragraphs:[
        '暫時不計盲注、死錢和平分底池。兩家各押 30bb，用 ChipEV 算，贏跟輸的籌碼一樣多，勝率五成就打平。換成獨立籌碼模型（ICM），先把贏到和輸掉這 30bb 分別換算成獎金期望值的變化。',
        '剩 152 人這格的 bubble factor（BF）是 1.77089。把贏了增加的獎金期望當 1，輸掉會少 1.77089。假設勝率是 p，打平要 p × 1 = (1 − p) × 1.77089。算出來約 63.91%。多出來的 13.91 個百分點就是這裡的風險溢價（RP）。',
        '圖中從全場剩 75% 一路排到決賽桌，這八家的碼量都相同。每一列取自 Wizard 不同的賽事設定，其他桌還有多少短碼、距離下一次跳獎有多遠，都可能一起變。能直接比較的只有圖上的 11 個時點。'
      ],chart:timeline('equal',5,7,'等碼 BTN 對 BB')},
      {title:'同樣有六成勝率，進錢圈前後差多少？',paragraphs:[
        '繼續用剛才的等額輸贏來算。剩 152 人時，贏的機率六成，輸的機率四成，期望值是 0.6 − 0.4 × 1.77089 ≈ −0.108。換句話說，平均損失約為贏牌時所增加獎金期望的 10.8%。六成勝率還不夠。',
        '剩 100 人時，RP 降到 4.85 個百分點，六成勝率已經高過 54.85% 的門檻約五個百分點。進錢圈後，已確定能領到的獎金不會因為出局而失去。等到最後兩桌、決賽桌，每多撐幾個名次，又有新的獎金差距要考慮。',
        '剩 152 人和 100 人的 RP 相差約九個百分點。中間沒有逐一記錄每個名次的數據，所以還無法判斷剛進錢圈的第一手就降了多少。'
      ],chart:chart('進錢圈後再回頭看相同對位',[100,50,24,16,8].map(n=>[n+' 人',rp('equal',n,5,7)]))},
    ],
    rule:'先確認距離下一次跳獎還差幾人。實戰面對全下，再算跟注要補多少、底池有多少死錢，以及對方會拿哪些牌推。',
    transfer:'千人賽剩 152 人，八家都 30bb。從 BTN 換到 UTG，對 BB 的 RP 會升高嗎？',
    resolution:'這桌任兩家打光，RP 都是 13.91 個百分點。UTG 開池還要過七家，BTN 只剩兩家。即使打光的風險相同，開池時要防的反擊也不同。'
  },
  {
    id:'bubble-two-blinds',title:'BB 只比 BTN 多 2bb，越靠近泡沫，打光的壓力反而越小？',
    tags:['ICM','非對稱','泡沫','BTN','BB','32bb','34bb'],
    pressurePreset:{track:'near',remaining:152,hero:5,villain:7},
    intro:'從 UTG 到 BB 依序有 22、26、28、38、24、32、36、34bb，平均還是 30bb。BTN 32bb、BB 34bb，只差兩個大盲。接近泡沫時，這兩家能當成等碼來算嗎？',
    question:'固定這桌，從剩 180 人到 152 人，兩家打光的風險溢價（RP）各怎麼變？',
    options:['一起增加','BTN 對 BB 增加，BB 對 BTN 降低','一起降低'],answer:1,
    feedback:'BTN 對 BB 的 RP 從 12.78 升到 13.59 個百分點，反過來 BB 對 BTN 卻從 11.57 降到 9.57。兩家冒的風險不同，雖然各自最多都只會輸掉 32bb。',
    sections:[
      {title:'輸完還有 2bb，跟直接出局差在哪裡？',paragraphs:[
        '假設只剩 BTN 和 BB 打光。BTN 輸了就出局。剩 152 人時，BTN 對 BB 的泡沫因子（BF）約 1.747，跟八家等碼時的 1.771 很接近。',
        '換到 BB，輸掉相同的 32bb，還有 2bb，BF 只有 1.473。贏的時候都能拿到對手的 32bb，輸的時候卻只有 BB 還能繼續比賽。',
        '剩 2bb 仍有機會等到別桌先有人出局。越接近錢圈，這個機會可能越重要。至於留下這 2bb 值多少獎金期望，還得看場上其他人的籌碼分布。'
      ],chart:timeline('near',5,7,'BTN 32bb 對 BB 34bb')},
      {title:'從剩 160 人到 152 人，哪一邊變得比較多？',paragraphs:[
        '從剩 160 人到 152 人，BTN 對 BB 的 RP 也從 13.71 微降到 13.59 個百分點，BB 對 BTN 則從 11.16 降到 9.57。雙方差距拉大，主要是因為 BB 的壓力降得更快。',
        '如果一律按「泡沫期要多 14 個百分點勝率」來估，BB 的參考門檻就高估了四個多百分點。至於 BB 能不能多跟幾手，還得看 BTN 用什麼牌推。假如 BTN 因為輸了會出局而少推一批弱牌，BB 跟注時對上的範圍也會更強。'
      ],chart:chart('反過來，BB 34bb 對 BTN 32bb',[180,160,152].map(n=>[n+' 人',rp('near',n,7,5)]))},
    ],
    rule:'兩家只差 2bb，也要分別算輸完還剩多少。研究 BB 的跟注，先查 BB 對 BTN 的 RP，再看 BTN 的推牌範圍。',
    transfer:'同樣剩 152 人，BB 34bb 現在遇到 SB 36bb，還能沿用剛才的 9.57 嗎？',
    resolution:'這次 BB 輸了出局，換成 SB 有機會剩 2bb。BB 對 SB 是 13.34 個百分點。自己的籌碼完全沒動，換一家對手就差了約 3.77 個百分點。'
  },
  {
    id:'bubble-blind-switch',title:'BB 有 15bb，面對 SB 和 BTN，風險溢價竟差十一個百分點？',
    tags:['ICM','非對稱','泡沫','SB','BB','BTN','15bb','10bb'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:6},
    intro:'從 UTG 到 BB 依序有 45、50、35、25、40、20、10、15bb。輪到 BB 時，可能是 BTN 蓋、SB 推 10bb，也可能是 BTN 推到 15bb、SB 蓋。兩條線都只剩跟或蓋，但接輸的後果差很多。',
    question:'剩 152 人，BB 對 SB 和 BB 對 BTN，哪一邊的風險溢價（RP）比較高？',
    options:['對 SB','對 BTN','同樣只剩 15bb，差距不到 1 個百分點'],answer:1,
    feedback:'BB 對 SB 是 6.54 個百分點，對 BTN 是 17.55。BB 的位置跟籌碼都相同，換個推牌的人，RP 就差了約十一個百分點。',
    sections:[
      {title:'跟 SB 打光能淘汰對手，跟 BTN 打光卻可能先出局',paragraphs:[
        '面對 SB 的 10bb，BB 接輸還剩 5bb。換成 BTN 推到 15bb，BB 接輸就出局。這時全桌最短的 SB 已經蓋牌，就算只剩 10bb，也一定比這手接輸的 BB 撐得久。',
        '固定八家碼量，回到剩 180 人。BB 對 SB 的 RP 是 7.65，對 BTN 是 11.78，只差四個多百分點。到了剩 152 人，跟短碼打光的風險溢價下降，跟能淘汰自己的對手打光卻明顯升高。',
        '進錢圈後剩 100 人，兩者分別降到 2.53 和 4.02 個百分點。三家裡誰能淘汰誰一直沒變，兩個 RP 的差距卻先拉開、再縮小。'
      ],chart:timeline('far',7,6,'BB 15bb 對 SB 10bb')},
      {title:'已經放了 1bb，兩條線要補多少？',paragraphs:[
        '假設八人 ante 合計 1bb，SB 0.5、BB 1。SB 推到 10bb，BB 再補 9bb，最後總池 21bb，ChipEV 打平要 42.86%。BTN 推到 15bb，SB 留下 0.5bb，BB 補 14bb，總池 31.5bb，打平要 44.44%。',
        '兩個 ChipEV 門檻只差約 1.59 個百分點，前面相差十一個百分點的則是風險溢價。要精算 ICM 下的跟注門檻，得分別估算蓋牌、跟贏、跟輸後的獎金期望。不能把每條線的 RP 直接加到對應的 ChipEV 門檻上。'
      ],chart:chart('剩 152 人，固定 BB 的視角',[['對 SB',rp('far',152,7,6)],['對 BTN',rp('far',152,7,5)]])},
    ],
    rule:'BB 面對全下，先看雙方誰輸了會出局。算跟注價格時，記得扣掉已經放進去的 1bb。',
    transfer:'如果改坐 SB 10bb，對 BB 15bb 的 RP 也只有 6.54 嗎？',
    resolution:'換到 SB 要讀相反方向，BF 約 2.301，RP 是 19.70 個百分點。這裡也要分清楚，先推有機會直接收池，接別人的推就沒有這個分支。'
  },
  {
    id:'bubble-button',title:'BTN 有 20bb，跟 HJ 25bb 或 UTG 45bb 打光，風險差多少？',
    tags:['ICM','非對稱','泡沫','BTN','HJ','UTG','20bb','決賽桌'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:3},
    intro:'這桌平均 30bb，BTN 只有 20bb。前面五家都能淘汰 BTN，兩個盲位卻都比 BTN 短。要評估 BTN 的風險，先看這手還有誰能跟 BTN 打光。',
    question:'千人賽剩 152 人，假設 BTN 只跟開池的人打光。對手是 UTG 45bb 或 HJ 25bb，BTN 的風險溢價（RP）會差多少？',
    options:['不到 0.1 個百分點','約 2 個百分點','超過 5 個百分點'],answer:0,
    feedback:'BTN 對 UTG 是 15.97，對 HJ 是 15.95 個百分點。兩位對手相差整整 20bb，RP 用未四捨五入的數值算卻只差約 0.03 個百分點。',
    sections:[
      {title:'有效籌碼相同，贏牌後的桌況卻不同',paragraphs:[
        '假設其他人都蓋掉。BTN 對 HJ，輸了剩 0，贏了能拿到對方的 20bb。換成 UTG，兩家能爭的有效籌碼還是 20bb。UTG 多出來的籌碼不會進入底池。',
        '兩位對手相差的 20bb，會在 BTN 贏牌後影響桌況。HJ 只剩 5bb，UTG 卻還有 25bb。桌上多出一個只剩 5bb 的短碼，會怎麼影響 BTN 撐到下一次跳獎的機會？',
        '剩 152 人，兩個 RP 幾乎重疊。換到決賽桌，BTN 對 HJ 是 11.56，對 UTG 是 13.11，差距擴大到 1.55 個百分點。最後八人都在同一桌，只要這個 5bb 的短碼先出局，其他人就能往前一名。還剩一百多人時，別桌的淘汰也會影響名次。'
      ],chart:timeline('far',5,3,'BTN 20bb 對 HJ 25bb')},
      {title:'一路蓋到 BTN，還有誰能讓 BTN 出局？',paragraphs:[
        '剩 152 人，假設前面五家全蓋，只剩 SB 10bb 和 BB 15bb。BTN 單獨跟其中一家打光，輸了分別還有 10bb 和 5bb。BTN 對兩家的 RP 也只有 3.12 和 6.36 個百分點。',
        '同樣是 BTN 20bb，面對前位開池再推（3bet jam），開池者還能跟注。前面全蓋直接推（open jam），只需要過兩個短盲位。比較哪些牌適合推、哪些適合小開，要先分清楚這兩種情境。',
        '這四格都是兩家打光的比較。假如兩盲都接，主池和邊池要分開算，不能把兩個 RP 取平均。'
      ],chart:chart('剩 152 人，固定 BTN 20bb',[['SB 10bb',rp('far',152,5,6)],['BB 15bb',rp('far',152,5,7)],['HJ 25bb',rp('far',152,5,3)],['UTG 45bb',rp('far',152,5,0)]])},
    ],
    rule:'對手比你深，多出來的籌碼雖然不進底池，仍會影響攤牌後的桌況。算算你贏了他會剩多少，再看這對下一次跳獎有多重要。',
    transfer:'如果對 UTG 和 HJ 的 RP 幾乎一樣，可以拿同一個範圍對兩家 3bet jam 嗎？',
    resolution:'還要看兩家的開池範圍、尺寸、哪些牌會接推，以及盲位冷跟的機會。RP 接近，推下去能讓多少牌蓋掉仍可能差很多。'
  }
];
