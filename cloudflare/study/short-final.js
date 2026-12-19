import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {pct} from './frequency.js';

const equal=['t17311','t17468','t17257'];
const btn=equal.map(k=>k+'-BTN');
const defend=equal.map(k=>k+'-BB-BTN');
const catchJam=defend.map(k=>k+'-jam');
const reraise=equal.map(k=>k+'-BTN-BB3');
const tags=['決賽桌','ICM','10bb','15bb','20bb','BTN','BB'];
const jam=a=>a.jam&&a.code.startsWith('R');
const code=c=>a=>a.code===c;
const call=code('C');
const chart=(label,rows,unit='%')=>({label,rows,unit});
const series=(ids,action,hand,label=hand)=>ids.map(k=>[label+' '+nodes[k].depth,pct(k,action,hand)]);
const bb=defend[2],chip='c20-BB-BTN',four='t17257-BB-BTN4';
const mixed='t17687-BTN',mixedChip='s17687-BTN';
function pressureRows(){
  const table=pressure.find(t=>t.id==='t17687');
  const seat=p=>nodes[mixed].positions.indexOf(p);
  return [['BTN','SB'],['SB','BTN'],['BTN','BB'],['BB','BTN']].map(([p,q])=>
    [p+' 對 '+q,+(table.rp[seat(p)*8+seat(q)]*100).toFixed(2)]);
}
export const shortFinal=[
  {
    id:'ft-size',focus:'A9o',title:'整桌從 10bb 變 20bb，為什麼 BTN 能玩的牌少了？',
    tags:[...tags,'Open jam'],nodeIds:[...btn,...catchJam,...defend],
    intro:'千人賽決賽桌剩八家，大家籌碼都一樣。假設下一級盲注直接翻倍，原本整桌 20bb 變成 10bb。獎金沒變，BTN 後面也還是兩家，能沿用原本的開池範圍嗎？',
    question:'10、15、20bb，哪一桌 BTN 第一家入池會玩最多牌？',
    options:['10bb','15bb','20bb'],answer:0,
    feedback:'10bb 約玩 49.4%，15bb 約玩 40.2%，20bb 只剩 36.5%。這三桌 BTN 對大盲的風險溢價卻一樣，都是約 13.13 個百分點。',
    sections:[
      {title:'獎金壓力一樣，偷到一次盲值多少？',paragraphs:[
        '八家各占總籌碼八分之一。假設兩家單挑打光，贏家就有四分之一，輸家出局。等額輸贏時，輸牌減少的獎金期望除以贏牌增加的獎金期望，叫作泡沫因子（bubble factor）。三桌都約 1.71。',
        '兩盲和 ante 合計 2.5bb。BTN 偷盲成功一次，10bb 時籌碼多了四分之一，20bb 時只多八分之一。先做個極端假設，推了被接一定輸。只看籌碼，兩盲都蓋的機率至少要有 10 ÷ 12.5 = 80%，或是 20 ÷ 22.5 ≈ 88.9%，全下才打平。這樣算能單獨看出下注成本的差別。實戰被接還有勝率，也得把輸贏換算成獎金價值。',
        '從 10bb 增加到 20bb，BTN 直接推從 40.8% 降到 10.7%，小開從 8.6% 升到 25.8%。少推了約三十個百分點，小開卻只多了約十七個百分點。原本會推的牌，有一部分連小開都不划算了。',
      ],chart:chart('BTN 全範圍，分開看兩種尺寸（bb）',[...series(btn,jam,null,'推'),...series(btn,code('R2'),null,'小開')])},
      {title:'都有一張 A，15bb 的 A9o 和 ATo 差在哪？',paragraphs:[
        '15bb 拿 A9o，直接推只剩約 22%，換 ATo 卻全推。兩手如果都先開 2bb，遇到大盲推還可以蓋牌。為什麼比較強的那手反而先打光？先看兩件事。哪些更差的 A 願意接？推下去又能讓哪些像 KQ 這樣有兩張活牌的組合蓋掉？',
        '15bb 的大盲面對 BTN 推，A9o 蓋而 ATo 接。BTN 拿 A9o 時，碰到接推的 ATo 會被壓制。換成 BTN 也拿 ATo，兩家更常平分底池。這只能解釋其中一種對位，還得看 BB 其他會接的牌和小盲的反應。',
        '再用 BTN 直接推的 EV 減掉小開的 EV。A9o 是 −0.00200，ATo 是 +0.01690，單位沿用這個決策點的 GTOW EV。兩手推牌率差了快八十個百分點，A9o 推跟小開的價值卻很接近。',
      ],chart:chart('BTN 直接推，固定一手換碼量（bb）',[...series(btn,jam,'A9o'),...series(btn,jam,'ATo')])},
    ],
    rule:'盲注一漲，先重算無人抵抗能拿到自己籌碼的幾成，再看邊界牌要換尺寸還是退出範圍。',
    transfer:'87s 在 10bb 直接推，到了 20bb 是不是只要改成開小就好？',
    resolution:'20bb 拿 87s 約 73% 蓋，只有約 27% 開小。小開相對蓋的 EV 是負 0.00029，接近打平。把原本會推的牌全部搬進小開範圍，會多出不少邊界牌。',
  },
  {
    id:'ft-catch',focus:'ATo',title:'BTN 推過來，BB 的 ATo 到幾個盲要放掉？',
    tags:[...tags,'ChipEV','接全下'],nodeIds:[...catchJam,'c10-BB-BTN',...btn,'c10-BTN'],
    intro:'決賽桌八人等碼，BTN 直接推，SB 蓋。BB 已經放了 1bb，拿到 ATo。整桌各有 10bb、15bb、20bb 時，這手牌都能接嗎？',
    question:'只比較這三個深度，哪一桌 ATo 會接，往下一格 A9o 就蓋？',
    options:['10bb','15bb','20bb'],answer:1,
    feedback:'10bb 兩手都接。15bb 只接 ATo。20bb 兩手都蓋。先算不同深度跟注各要補多少，再看 BTN 拿哪些牌推。',
    sections:[
      {title:'籌碼門檻只多了不到四個百分點',paragraphs:[
        '10bb 跟注要補 9bb，最後底池 21.5bb，按籌碼算打平約需 41.9% 勝率。15bb 補 14bb 爭 31.5bb，約需 44.4%。20bb 補 19bb 爭 41.5bb，約需 45.8%。三個底池都含合計 1bb 的 ante 和小盲的 0.5bb。',
        'BTN 的全下範圍卻從 40.8% 縮到 24.3%，再縮到 10.7%。碰到 15bb 的推，BB 拿 ATo 跟比蓋多 0.24617 個 GTOW EV 單位，A9o 卻少 0.45082。這時 BTN 的 ATo 還全推，A9o 卻有快八成走小開。BB 拿 ATo，能壓制的 A9o 就少了很多。',
        '到了 20bb，BTN 的 ATo 跟 A9o 都不推了。BB 除了跟注更貴，面對的牌也換了。實戰如果懷疑對手推得太寬，得先找出他多推哪些牌，再估算 ATo 對新範圍的勝率。',
      ],chart:chart('BB 對 BTN 直接推的跟注比例（bb）',[...series(catchJam,call,'A9o'),...series(catchJam,call,'ATo')])},
      {title:'把碼量固定在 10bb，拿掉獎金試一次',paragraphs:[
        '同樣八家各 10bb、BTN 推、SB 蓋，ChipEV 的大盲約接 30.6%，決賽桌只接 11.5%。回頭看 BTN，ChipEV 直接推 37.6%，決賽桌還稍微增加到 40.8%。如果只看對方推得更寬就跟著多接，調整的方向會剛好相反。',
        '例如 66，ChipEV 接比蓋多 2.117bb，決賽桌同一條線卻是純蓋。等碼打光，輸了拿第八名，贏了有四分之一籌碼，卻還沒拿到冠軍獎金。這兩個結果的獎金價值不對稱，兩套解裡 BTN 的推牌組成也跟著改變。',
        '等額輸贏時，泡沫因子（BF）約 1.71，打平要約 63.1% 勝率，比五成多出的 13.1 個百分點叫風險溢價。實際上 BB 蓋掉還有 9bb，跟贏拿 21.5bb。相對於蓋牌，跟輸少 9bb，跟贏多 12.5bb，輸贏金額不同，不能直接把 41.9% 加上 13.1 個百分點當成精確答案。',
      ],chart:chart('同樣 10bb，BB 整體接推比例',[['ChipEV',pct('c10-BB-BTN',call)],['決賽桌',pct(catchJam[0],call)]])},
    ],
    rule:'先用死錢算籌碼價格，然後查對方真的用哪些牌推。接輸會出局時，再把跟贏、跟輸、蓋牌後的籌碼各換成獎金期望。',
    transfer:'10bb 既然 A9o 都能接，A5s 有同花又能成小順，要不要一起接？',
    resolution:'A5s 跟比蓋少 0.16571 個 GTOW EV 單位。像 A6 到 A8 這類小 A，A9o 可以壓制它們，A5s 卻被它們壓制。能做同花和順子的優勢夠不夠彌補踢腳差距，得看實際推牌範圍。',
  },
  {
    id:'ft-resteal',focus:'TT',title:'BB 的 TT，10bb 推、15bb 跟、20bb 又推？',
    tags:[...tags,'3bet jam','ChipEV'],nodeIds:[...defend,chip,...reraise,...equal.map(k=>k+'-BTN-BB3-jam')],
    intro:'等碼決賽桌，BTN 開到 2bb，SB 蓋，BB 拿 TT。籌碼從 10bb 增加到 20bb，能不能找出一條分界，夠深就改成平跟？',
    question:'哪一個深度，BB 拿 TT 幾乎全部只補 1bb？',
    options:['10bb','15bb','20bb'],answer:1,
    feedback:'10bb 約八成推，15bb 全跟，20bb 又有將近八成推。假設三桌都簡化成平跟，哪一桌真的會少賺很多？',
    sections:[
      {title:'想簡化 TT 的打法，哪個選擇代價最小？',paragraphs:[
        '分別比較各桌的 GTOW EV。10bb 推比跟多 0.00087，20bb 多 0.00074。15bb 剛好相反，推比跟少 0.03199。因此，把三桌都簡化成平跟，前後兩桌損失很小。全部改推，15bb 的損失就明顯多了。',
        '15bb 的 BTN 有 24.3% 直接推，只有 15.9% 開到 2bb。小開遇到 BB 推，75% 會蓋。TT 推下去能讓一些兩張高牌放棄攤牌機會，卻也可能趕走落後的小對子。不過 BTN 的 22 到 66 幾乎都在第一步推掉了，小開範圍裡其實沒剩幾組小對子。',
        '到了 20bb，66 有超過一半小開，但面對 BB 直接推又會蓋。要理解 TT 為什麼換打法，得把 BTN 小開後會接推和會蓋的牌分開，再跟 BB 平跟後能從這些牌拿到的價值比較。',
      ],chart:chart('BB 拿 TT 對 BTN 開 2bb 的直接推比例',series(defend,jam,'TT'))},
      {title:'同樣是 20bb，A5s 跟 66 的調整方向卻相反',paragraphs:[
        '固定 20bb。BB 拿 66 在 ChipEV 全推，到了決賽桌卻全跟。A5s 在 ChipEV 全跟，到了決賽桌反而推約 82%。只用「決賽桌少打光」這條原則，這兩手至少會判斷錯一手。',
        'A5s 會把對方 AA 從 6 組減到 3 組，AKo 從 12 組減到 9 組。66 沒擋到這些牌。兩套解裡都有這個效果，差別在於 BTN 願意拿哪些牌接。決賽桌 BTN 小開面對推，只有約 21.1% 跟。若跟注範圍裡大 A 和大對占比高，擋到這些牌就可能特別有用。',
        '再看選錯行動的成本。決賽桌 A5s 推比跟只多 0.00223，66 推卻比跟少 0.04232。兩套解的 BB 小 3bet 尺寸也不同，ChipEV 加到 6bb，決賽桌加到 5bb。這次固定了碼量和開池大小，後續可選的動作仍有差。',
      ],chart:chart('20bb 大盲面對 2bb，兩手牌的直接推比例',['66','A5s'].flatMap(h=>[chip,bb].map(k=>[h+(k===chip?' 籌碼':' 決賽桌'),pct(k,jam,h)])))},
    ],
    rule:'想簡化混合策略，先查慣用的動作比最佳選擇少多少 EV。即使三桌的推牌率差很多，也可能只有一桌選錯比較傷。',
    transfer:'如果 BB 在 15bb 拿 TT 改成小 3bet 到 4bb，會比直接推少損失一點嗎？',
    resolution:'跟是 0.54937，小 3bet 只有 0.49291，差 0.05646。這裡小加注比直接推還差。中間的尺寸不保證是兩種打法的折衷。',
  },
  {
    id:'ft-five',focus:'K5o',title:'決賽桌 20bb，BB 拿 K5o 竟然加到 5bb？',
    tags:['決賽桌','ICM','20bb','BB','BTN','3bet','4bet'],
    nodeIds:[bb,reraise[2],four,four+'-jam',...reraise.slice(0,2)],
    intro:'八人決賽桌等碼 20bb，BTN 開到 2bb，小盲蓋。大盲拿 AKo 常常 3bet 到 5bb，拿 K5o 竟然也有四成多用同一個尺寸。換一張高一點的踢腳呢？',
    question:'其他條件不變，K5o 換成 K8o，BB 小 3bet 的比例會怎麼變？',
    options:['更常加','差不多','只剩約 4%'],answer:2,
    feedback:'K5o 約 42.2% 加到 5bb，K8o 只剩 4.2%。頻率差了十倍，兩手牌放棄平跟的代價也差這麼多嗎？',
    sections:[
      {title:'換了一張 kicker，兩個行動到底差多少？',paragraphs:[
        'K5o 平跟的 EV 是 0.00599，加到 5bb 是 0.00588。K8o 平跟是 0.01435，加到 5bb 是 0.01447。兩手各自的兩個行動都差不到 0.0002 個 GTOW EV 單位。甚至 EV 略高的行動，頻率反而較低。這麼小的差距，還不足以替四成跟四趴的分配找出唯一的理由。',
        '先看阻擋牌。兩手都擋一張 K，對方的 KK 都從 6 組減到 3 組。再看平跟，K8o 能壓制更多 Kx。假設對方有 K7o，兩家都中 K，K8o 的踢腳領先，K5o 卻落後。要確認這個例子有多重要，得查 K7o 有沒有走小開，以及遇到 5bb 會不會蓋。',
        '更明確的差別在直接推。K5o 推的 EV 降到 −0.01781，K8o 也降到 −0.02450。即使兩手都能擋住部分強牌，這項好處也不足以支持直接推 20bb。',
      ],chart:chart('BB 面對小開，加到 5bb 的比例',['K5o','K8o','AKo','AA'].map(h=>[h,pct(bb,code('R5'),h)]))},
      {title:'加到 5bb 被推回來，還值得跟嗎？',paragraphs:[
        'BTN 面對 5bb 有 46% 蓋、22.6% 跟、2.2% 加到 10bb，另外 29.3% 直接推。遇到全下，BB 已經放了 5bb，要再補 15bb 爭 41.5bb。按籌碼算，打平需要約 36.1% 勝率，決賽桌還有出局成本。',
        '走到這裡，K5o 約 5.07 組，K8o 只剩約 0.51 組。兩手都全蓋，硬接分別比蓋少 2.92350 跟 2.65317。比起第一步平跟和小加注那點差距，這裡選錯的損失大得多。加注以前就該想好被推怎麼辦。',
        '再看 AKo，約 98% 先加到 5bb，遇到 BTN 推全部跟注。K5o 和 AKo 雖然用同一個加注尺寸，只有後者能繼續接推。',
      ],chart:chart('BB 加到 5bb，面對 BTN 推 20bb 的跟注比例',['K5o','K8o','AKo','AA'].map(h=>[h,pct(four+'-jam',call,h)]))},
      {title:'哪些牌會再加到 10bb？',paragraphs:[
        '20bb 的 BTN 拿 AA 遇到 5bb，約 57% 跟、43% 加到 10bb，完全不直接推。跟的 EV 有 3.34240，加到 10bb 有 3.34122，推只剩 3.09952。換成 AKo 卻是直接推。AA 選擇小尺寸有一個好處，BB 還有機會主動推回來。',
        'BB 遇到 10bb 約 55.4% 蓋、43.6% 推，平跟不到 1%。K5o 在這裡也全蓋。直接推跟加到 10bb 都能讓 K5o 蓋牌，要理解 AA 為什麼挑小尺寸，得找出會對兩個尺寸做不同決定的牌。',
        '再換到 10bb 和 15bb，BB 都加到 4bb。BTN 拿 AA，前者全推、後者全跟。假如補完 2bb，底池同樣是 9.5bb，後手卻分別只剩 6bb 和 11bb。這兩套解都沒有再加一次但不打光的選項，不能套用 20bb 時加到 10bb 的打法。',
      ],chart:chart('BTN 拿 AA 面對小 3bet 的直接推比例',series(reraise,jam,'AA'))},
    ],
    rule:'學小 3bet 時，先把被推要蓋跟被推要接的牌各挑一手。最容易犯的大錯往往在付了第一筆錢以後。',
    transfer:'假設 BB 拿 K5o 加到 5bb，只有對方蓋牌才會贏，一旦對方繼續就損失全部新增投入。46% 的蓋牌率夠嗎？',
    resolution:'先用籌碼算，從 1 加到 5 要多放 4bb，打平要 4 ÷ (4 + 4.5) ≈ 47.1%。整體 46% 還差一點。但指定 K5o 會改變對方組合，被跟也有翻後，而且決賽桌的籌碼價值不線性。這個估算只能幫忙找下一個要查的條件。',
  },
  {
    id:'ft-between',focus:'22',title:'BTN 有 20bb，只有小盲能讓你出局，22 怎麼反而要蓋？',
    tags:['決賽桌','ICM','ChipEV','20bb','BTN','SB','BB','非等碼'],
    nodeIds:[mixed,mixedChip,btn[2],'c20-BTN','t17687-BB-BTN','s17687-BB-BTN'],
    intro:'千人賽決賽桌，從 UTG 到 BB 依序是 23、29、75、35、15、20、26、17bb。一路蓋到 BTN，SB 能淘汰 BTN，BB 最多只能贏走 17bb。等碼 20bb 時兩盲都能淘汰 BTN，為什麼那桌能推的 22，到這桌卻要蓋？',
    question:'把這八家相同的碼量放進 ChipEV 解，輪到 BTN 拿 22，會怎麼打？',
    options:['蓋掉','開 2bb','推 20bb'],answer:2,
    feedback:'ChipEV 推比蓋多約 0.256bb。決賽桌兩個尺寸都比蓋差。把另外五家的碼量一起列出來，就看得出 BTN 輸掉一手後，在全桌的籌碼排名會掉到哪裡。',
    sections:[
      {title:'BB 雖然不能淘汰 BTN，卻能讓 BTN 只剩 3bb',paragraphs:[
        'BTN 有 20bb，原本還有 15bb 跟 17bb 兩家更短。如果只有 BB 跟，BTN 輸掉剩 3bb，馬上變成全桌最短。換成 SB 跟，BTN 輸掉直接第八名。就算 BTN 贏了，桌上還有一家握著 75bb。',
        '這桌 BTN 對 SB 的泡沫因子（BF）約 1.61，對 BB 約 1.43。BF 比較等額輸贏時，輸牌減少的獎金期望和贏牌增加的獎金期望。用 BF ÷ (1 + BF) 減掉五成，風險溢價（RP）分別約 11.74 跟 8.79 個百分點。換到 BB 面對 BTN，RP 約 9.96。估算 BB 接推的壓力，要用 BB 這一邊的數字。',
        '等碼 20bb 時，兩盲對 BTN 的 RP 都有 13.13 個百分點。換到這張非等碼桌，BTN 承擔的壓力比較低，兩盲接推的壓力也比較低。只數幾家能淘汰 BTN，還漏掉了對方會接多寬。',
      ],chart:chart('左方是做決策的人，右方是對手',pressureRows(),' 個百分點')},
      {title:'先換碼量，再換計分方式',paragraphs:[
        '先比較兩張決賽桌。20bb 等碼 BTN 推 10.7%，換成這桌只推 2.9%。拿 22，等碼推比蓋多 0.01043。換成非等碼，推比蓋少 0.02284，開 2bb 也少 0.02958。兩桌的 22 都接近開池範圍的邊界。',
        '再固定整桌籌碼，把非等碼決賽桌換成 ChipEV，直接推從 2.9% 增加到 8.5%，22 又回到純推。這次碼量相同，但對手也換了策略。像 BB 面對 2bb，決賽桌能加到 5bb，ChipEV 則是 6bb。比較時仍得考慮後續的加注尺寸。',
        '實戰可以先查兩盲願意拿哪些中對接推。22 擋不到任何更大的口袋對，如果兩盲連兩張高牌也多接一些，BTN 直接收池的機會就會減少。這得靠實際跟注範圍驗證，RP 本身看不出哪一手一定接。',
      ],chart:chart('BTN 有 20bb，首入池直接推的比例',[['等碼 FT',pct(btn[2],jam)],['非等碼 FT',pct(mixed,jam)],['非等碼籌碼',pct(mixedChip,jam)]])},
      {title:'22 要蓋，其他口袋對和同花連張呢？',paragraphs:[
        '這桌拿 66 約 68% 小開、32% 推。小開跟推的 EV 分別是 0.01807 和 0.01751。22 兩個都負，66 兩個都正。不能因為 22 退出範圍，就把所有小對子一起拿掉。',
        'JTs 在 ChipEV 約 71% 推，決賽桌只剩 12%。但決賽桌 JTs 小開的 EV 是 0.04584，推是 0.04562。頻率變化明顯，兩個選擇的價值卻很接近。實戰想多用小開，先確認開到 2bb 以後，碰到兩盲反擊分別該怎麼打。',
      ],chart:shareMixed()},
    ],
    rule:'把覆蓋關係往兩邊算。自己輸了會剩多少，對手如果接輸又會剩多少。再用同一組籌碼的 ChipEV 解查哪些差別在獎金加入以前就存在。',
    transfer:'這桌如果只有 BB 跟，BTN 推 20bb 以後看見的最後底池是不是 41.5bb？',
    resolution:'BB 只能跟到 17bb，另 3bb 退回 BTN。兩家各放 17，加上 SB 的 0.5 跟 ante 的 1，底池 35.5bb。拿 41.5bb 算會高估被接能贏到多少。',
  },
];
function shareMixed(){
  return chart('非等碼決賽桌，BTN 各手牌的小開和推',['22','66','JTs'].flatMap(h=>[
    [h+' 小開',pct(mixed,code('R2'),h)],[h+' 推',pct(mixed,jam,h)]
  ]));
}
