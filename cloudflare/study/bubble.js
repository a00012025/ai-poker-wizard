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
    id:'bubble-clock',title:'離泡沫只剩最後幾個人，壓力還會突然跳一大截嗎？',
    tags:['ICM','泡沫','等碼','30bb','BTN','BB','Risk premium'],
    pressurePreset:{track:'equal',remaining:152,hero:5,villain:7},
    intro:'千人賽，我在 BTN 有 30bb，其他七家也全部 30bb。原本我的印象是越接近錢圈的最後幾手，跟人家打光需要多出來的勝率，應該會增加得越快。',
    question:'只看 BTN 對 BB。剩 180 人到 160 人，跟剩 160 人到 152 人，哪一段 risk premium 增加得比較多？',
    options:['180 到 160 人','160 到 152 人','兩段都增加超過 1 個百分點'],answer:0,
    feedback:'前一段從 12.67 到 13.89，後面只到 13.91。最後這八個人，在這組解裡幾乎看不出差別。',
    sections:[
      {title:'先算一個怎麼樣的對賭我才願意接',paragraphs:[
        '先把盲注跟死錢拿掉，兩家一人放 30bb，沒有平分。用 ChipEV 算，贏跟輸一樣多，有五成勝率就可以。換成獨立籌碼模型 ICM，我要把輸贏兩邊都先換成獎金期望值。',
        '剩 152 人這格的 bubble factor（BF）是 1.77089。把贏了增加的獎金期望當 1，輸掉會少 1.77089。假設勝率是 p，打平要 p × 1 = (1 − p) × 1.77089。算出來約 63.91%。多出來的 13.91 個百分點就是這裡的風險溢價（RP）。',
        '我拿相同八家籌碼，從剩 75% 一路排到決賽桌。每一列都是 Wizard 另一組賽事設定。其他桌的短碼有幾家、獎金跳階離我多遠，都可能一起變。這裡只能比較取樣的 11 個時點。'
      ],chart:timeline('equal',5,7,'等碼 BTN 對 BB')},
      {title:'假設我有六成勝率，等到進錢圈會怎樣？',paragraphs:[
        '照剛才那個等額對賭，我在 152 人輸的代價要乘 1.77089。0.6 − 0.4 × 1.77089 約等於 −0.108，單位是這手贏了增加的獎金期望。六成勝率打這個賭還是虧。',
        '剩 100 人，RP 掉回 4.85 個百分點。原本六成不夠，現在比 54.85% 還多五個百分點。已經鎖住的獎金，出局時不會再失去一次。可是一旦剩下兩桌、最後一桌，往前跳幾名又有另一筆獎金要考慮。',
        '這裡從 152 跳到 100，中間沒有逐名次的樣本。我可以確認兩個點差了約九個百分點，還不能說剛進錢圈的第一手就掉了這麼多。'
      ],chart:chart('進錢圈後再回頭看相同對位',[100,50,24,16,8].map(n=>[n+' 人',rp('equal',n,5,7)]))},
    ],
    rule:'先標出目前離哪一次跳獎最近。拿到真實的跟注決策，再算已投入的籌碼、死錢和對方推的範圍。',
    transfer:'同桌八家都 30bb，從 BTN 換成 UTG，對 BB 的 RP 會上升嗎？',
    resolution:'這組解每個方向都是 13.91 個百分點。UTG 開池還要過七家，BTN 只剩兩家，RP 一樣並不能推出開池範圍一樣。'
  },
  {
    id:'bubble-two-blinds',title:'我只比他多 2bb，越靠近泡沫，跟他打光的壓力反而變小？',
    tags:['ICM','非對稱','泡沫','BTN','BB','32bb','34bb'],
    pressurePreset:{track:'near',remaining:152,hero:5,villain:7},
    intro:'我把八家換成 22、26、28、38、24、32、36、34bb，平均還是 30bb。BTN 32bb、BB 34bb。兩家只差兩個大盲，我本來會偷懶當成等碼來想。',
    question:'固定這桌，從剩 180 人到 152 人，兩個方向的 RP 怎麼變？',
    options:['一起增加','BTN 對 BB 增加，BB 對 BTN 降低','一起降低'],answer:1,
    feedback:'BTN 對 BB 從 12.78 到 13.59，反過來 BB 對 BTN 從 11.57 降到 9.57。打的同樣是 32bb。',
    sections:[
      {title:'剩 2bb 跟剩 0bb，我到底在比什麼？',paragraphs:[
        '先看 BTN。假設只跟 BB 打光，輸了就是我出局。到了 152 人，BTN 對 BB 的 BF 約 1.747。拿這個數字跟前面八家等碼的 1.771 比，很接近。',
        '再交換兩家。BB 輸掉相同的 32bb，還有 2bb。這次 BF 只有 1.473。贏家收進去的有效籌碼一樣多，輸掉之後能不能再拿到下一手牌卻有差。',
        '這 2bb 能活多久我不知道。假設我還有機會等到別桌先有人出局，這條路就值一點錢。越接近錢圈，這個機會可能越重要。要算它實際值多少，還得知道場上其他人的籌碼。'
      ],chart:timeline('near',5,7,'BTN 32bb 對 BB 34bb')},
      {title:'最後八個人，兩邊各移動了多少？',paragraphs:[
        '從 160 到 152，BTN 對 BB 其實也從 13.71 微降到 13.59。BB 對 BTN 則從 11.16 降到 9.57。兩邊的差距拉大，主要是 BB 這個方向在動。',
        '如果我只記了「泡沫期要多 14% 才能接」，在 BB 這邊光是參考點就抓高了四個多百分點。不過能不能多跟幾手，還要看 BTN 用什麼牌推。假如他也因為被 cover 而少推一批弱牌，我跟注時對上的範圍也會變強。'
      ],chart:chart('反過來，BB 34bb 對 BTN 32bb',[180,160,152].map(n=>[n+' 人',rp('near',n,7,5)]))},
    ],
    rule:'差 2bb 也把輸完還剩多少分開算。要研究 BB 的跟注，先讀 BB 對 BTN 這一格，再讀 BTN 的推牌範圍。',
    transfer:'同樣剩 152 人，BB 34bb 現在遇到 SB 36bb，還能沿用剛才的 9.57 嗎？',
    resolution:'這次 BB 輸了出局，換成 SB 有機會剩 2bb。BB 對 SB 是 13.34 個百分點。自己的籌碼完全沒動，換一家對手就差了約 3.77 個百分點。'
  },
  {
    id:'bubble-blind-switch',title:'大盲剩 15bb，面對前面兩家，打光門檻差了十一個百分點？',
    tags:['ICM','非對稱','泡沫','SB','BB','BTN','15bb','10bb'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:6},
    intro:'從 UTG 排到 BB 是 45、50、35、25、40、20、10、15bb。我在 BB。假設 BTN 蓋，SB 推 10bb。另一條線是 BTN 推到 15bb，SB 蓋。兩次我都只要想自己跟不跟。',
    question:'剩 152 人，BB 對 SB 跟 BB 對 BTN，哪個方向的 RP 比較大？',
    options:['對 SB','對 BTN','同樣只剩 15bb，差距不到 1 個百分點'],answer:1,
    feedback:'對 SB 是 6.54，對 BTN 是 17.55。我的位置跟籌碼都一樣，換個推牌的人，打光的風險就差了約十一個百分點。',
    sections:[
      {title:'我可以讓小盲出局，換成 BTN 就輪到我了',paragraphs:[
        'SB 推，我輸掉 10bb 還有 5bb。BTN 推，我把剩下的都放進去，輸了就出局。更有趣的是第二條線上，原本全桌最短的 SB 已經蓋牌了。我會不會先出局，跟他牌好不好已經沒有關係。',
        '把同桌的八個位置留著，回去看 180 人。這時 BB 對 SB 是 7.65，對 BTN 是 11.78，只差四個多百分點。到了 152 人，對短碼的風險下降，對能淘汰我的人卻大幅增加。',
        '再看進錢圈後剩 100 人，兩個方向各是 2.53 跟 4.02。cover 關係從頭到尾都一樣，兩格之間的距離卻可以先拉開、再縮回來。'
      ],chart:timeline('far',7,6,'BB 15bb 對 SB 10bb')},
      {title:'已經放了 1bb，兩條線要補多少？',paragraphs:[
        '假設八人 ante 合計 1bb，SB 0.5、BB 1。SB 推到 10bb，BB 再補 9bb，最後總池 21bb，ChipEV 打平要 42.86%。BTN 推到 15bb，SB 留下 0.5bb，BB 補 14bb，總池 31.5bb，打平要 44.44%。',
        '這兩個 ChipEV 門檻只差約 1.59 個百分點。上面十一個百分點比較的是兩組打光的風險溢價。實戰的棄牌、跟注後贏、跟注後輸，會產生三張不同的籌碼表。要精算跟注，得分別估值，不能把剛才兩組百分點直接相加就當答案。'
      ],chart:chart('剩 152 人，固定 BB 的視角',[['對 SB',rp('far',152,7,6)],['對 BTN',rp('far',152,7,5)]])},
    ],
    rule:'大盲防守先問我在冒誰的淘汰風險。把已經投入的 1bb 拿掉，分別算這一次要補多少。',
    transfer:'如果改坐 SB 10bb，對 BB 15bb 的 RP 也只有 6.54 嗎？',
    resolution:'換到 SB 要讀相反方向，BF 約 2.301，RP 是 19.70 個百分點。這裡也要分清楚，先推有機會直接收池，接別人的推就沒有這個分支。'
  },
  {
    id:'bubble-button',title:'BTN 有 20bb，遇到 25bb 跟 45bb，誰讓我比較怕打光？',
    tags:['ICM','非對稱','泡沫','BTN','HJ','UTG','20bb','決賽桌'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:3},
    intro:'同一桌平均 30bb，我在 BTN 剩 20bb。前面五家都有辦法讓我出局，兩個盲注卻都比我短。如果硬要用一個 RP 代表我現在的壓力，我該挑哪一格？',
    question:'我在 BTN，假設只跟開池的人打光。剩 152 人，UTG 45bb 跟 HJ 25bb 對我造成的 RP 差距有多大？',
    options:['不到 0.1 個百分點','約 2 個百分點','超過 5 個百分點'],answer:0,
    feedback:'對 UTG 是 15.97，對 HJ 是 15.95。對手多了整整 20bb，在這一組卻只差約 0.03 個百分點。',
    sections:[
      {title:'我能輸掉的籌碼有上限',paragraphs:[
        '先假設其他人都蓋掉。對 HJ，我輸了剩 0，贏了可以多拿對手的 20bb。換成 UTG，我能輸的還是只有這 20bb。對方多出來的籌碼，這手不會進到兩個人爭的底池。',
        '可是我贏的時候，HJ 只剩 5bb，UTG 卻還有 25bb。這兩個結果對我後面的跳獎機會可能不一樣。所以我原本想看這 20bb 的差距，到底能不能在 solver 裡找到。',
        '剩 152 人，兩格幾乎疊在一起。換到決賽桌，我對 HJ 是 11.56，對 UTG 是 13.11，這次差到 1.55 個百分點。我的猜想是剩最後八個人，讓對方掉到只剩 5bb，對下一個跳獎的影響比還有一百多人時直接得多。'
      ],chart:timeline('far',5,3,'BTN 20bb 對 HJ 25bb')},
      {title:'前面都蓋，最讓我擔心的那幾個人還在嗎？',paragraphs:[
        '如果真的一路蓋到 BTN，前面五家已經不會再進來。後面 SB 10bb、BB 15bb，跟其中一家打光，我各自還能留下 10bb 跟 5bb。這次我對兩家分別只剩 3.12 跟 6.36 個百分點。',
        '一樣拿著 20bb，面對開池想 3bet jam，跟前面全蓋直接 open jam，會進來跟我攤牌的人完全不同。這也是為什麼我會先看位置跟行動順序，最後才去找是哪幾手牌從推變成小開。',
        '這四格都是兩家打光的比較。假如兩盲都接，主池和邊池要分開算，不能把兩個 RP 取平均。'
      ],chart:chart('剩 152 人，固定 BTN 20bb',[['SB 10bb',rp('far',152,5,6)],['BB 15bb',rp('far',152,5,7)],['HJ 25bb',rp('far',152,5,3)],['UTG 45bb',rp('far',152,5,0)]])},
    ],
    rule:'對手的籌碼超過我以後，先把多出來的部分放到攤牌後的籌碼表。再看我贏了他會剩多少，這件事在目前的跳獎階段有多重要。',
    transfer:'如果對 UTG 和 HJ 的 RP 幾乎一樣，可以拿同一個範圍對兩家 3bet jam 嗎？',
    resolution:'還缺兩家的開池跟接推範圍、開池尺寸，以及盲位冷跟的機會。兩個 RP 很接近，頂多讓我少擔心其中一個變數，沒有回答推完能打蓋誰。'
  }
];
