import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {gap,pct} from './frequency.js';
import {opposition} from './opposition.js';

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
const series=(ids,action,hand,label=hand)=>ids.map(k=>[nodes[k].depth+'bb · '+label,pct(k,action,hand)]);
const against=(id,h,action='C')=>opposition(nodes[id],h).find(g=>g.code===action);
const connectors=['98s','87s','76s'];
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
    id:'ft-size',focus:'A9o',title:'等碼決賽桌從 20bb 變 10bb，為什麼 BTN 能玩更多牌？',
    tags:[...tags,'Open jam'],nodeIds:[...btn,...catchJam,...defend],
    intro:'千人賽決賽桌剩八家，大家籌碼都一樣。假設下一級盲注直接翻倍，原本整桌 20bb 變成 10bb。獎金沒變，BTN 後面也還是兩家，能沿用原本的開池範圍嗎？',
    question:'10、15、20bb，哪一桌 BTN 第一家入池會玩最多牌？',
    feedback:'10bb 約玩 49.4%，15bb 約玩 40.2%，20bb 只剩 36.5%。這三桌 BTN 對大盲的風險溢價卻一樣，都是約 13.13 個百分點。',
    sections:[
      {title:'獎金壓力一樣，偷到一次盲值多少？',paragraphs:[
        '八家各占總籌碼八分之一。假設兩家單挑打光，贏家就有四分之一，輸家出局。等額輸贏時，輸牌減少的獎金期望除以贏牌增加的獎金期望，叫作泡沫因子（bubble factor）。三桌都約 1.71。',
        '兩盲和 ante 合計 2.5bb。BTN 偷盲成功一次，10bb 時籌碼多了四分之一，20bb 時只多八分之一。先做個極端假設，推了被接一定輸。只看籌碼，兩盲都蓋的機率至少要有 10 ÷ 12.5 = 80%，或是 20 ÷ 22.5 ≈ 88.9%，全下才打平。這樣算能單獨看出下注成本的差別。實戰被接還有勝率，也得把輸贏換算成獎金價值。',
        '在這三張桌子上，BTN 面對相同的獎金壓力。要看原本不值得開的牌怎麼進入範圍，先挑兩手只差一格踢腳的 A 高牌。',
      ],chart:{...chart('BTN 首入池，分別有多少牌直接推、開到 2bb？',[...series(btn,jam,null,'推'),...series(btn,code('R2'),null,'小開')]),after:1}},
      {title:'都有一張 A，15bb 的 A9o 和 ATo 差在哪？',paragraphs:[
        '15bb 拿 A9o，直接推只剩約 22%，換 ATo 卻全推。兩手如果都先開 2bb，遇到大盲推還可以蓋牌。為什麼比較強的那手反而先打光？先看兩件事。哪些更差的 A 願意接？推下去又能讓哪些像 KQ 這樣有兩張活牌的組合蓋掉？',
        '15bb 的大盲面對 BTN 推，A9o 蓋而 ATo 接。BTN 拿 A9o 時，碰到接推的 ATo 會被壓制。換成 BTN 也拿 ATo，兩家更常平分底池。這只能解釋其中一種對位，還得看 BB 其他會接的牌和小盲的反應。',
        '再用 BTN 直接推的 EV 減掉小開的 EV。A9o 是 −0.00200，ATo 是 +0.01690，單位沿用這個決策點的 GTOW EV。兩手推牌率差了快八十個百分點，A9o 推跟小開的價值卻很接近。',
      ],chart:chart('BTN 直接推的比例',[...series(btn,jam,'A9o'),...series(btn,jam,'ATo')])},
      {title:'把 A 換掉，15bb 還有哪些牌適合直接推？',paragraphs:[
        '拿三手同花連張來試。10bb 時，98s、87s、76s 全推。到了 15bb，98s 還是幾乎全推，87s 約三分之一開 2bb，76s 乾脆全蓋。先看推比開 2bb 多賺多少，接著別忘了問第二個問題，小開能不能贏過蓋牌？',
        '87s 小開只比蓋多 0.00109，76s 小開已經比蓋少 0.00175。兩手小開都接近打平。比較需要避免的錯誤，是看到 98s 還能推，順手把下面兩格也一起推掉。',
      ],chart:{...chart('等碼 15bb，BTN 推的 EV 減開 2bb 的 EV',
        connectors.map(h=>[h,gap(btn[1],h,'R15','R2')]),' GTOW EV'),colors:null,
        insight:'往下移一格，直接推就輸給小開。再往下移一格，小開也開始輸給蓋牌。同一類牌有兩道分界，不能只問適不適合推。'}},
      {title:'被跟時都剩三成三，98s 多了什麼？',paragraphs:[
        '假設 SB 已經蓋牌，只看 BB 接推的範圍。扣掉 BTN 的底牌再依組數加權，98s、87s、76s 被接的估算勝率分別約 33.3%、33.0%、33.0%。既然差得這麼少，換個方向看，哪一手能減少被跟的機會？',
        'BB 拿 77 全蓋，88 約八成接，99 全接。BTN 拿 76s，這三種口袋對裡只擋到原本就不接的 77。換成 87s，少掉三種 88，按八成的跟注率折算，少約 2.4 組。再換成 98s，除了擋 88，又多擋了三組會接的 99。',
        '這是能從 BB 的範圍驗證的一項好處。要解釋 BTN 整個推牌決定，還得把小盲先接的情況、兩盲都跟的情況，以及小開後的價值一起納入。',
      ],chart:{...chart('固定 BTN 這手牌，大盲還能接推的估算組數',
        connectors.map(h=>[h,+against(catchJam[1],h).weight.toFixed(2)]),' 組'),colors:'call',
        insight:'三手被接後的勝率幾乎一樣，98s 卻能拿掉五組多的大盲跟注。先找到對手最小會接的口袋對，就知道哪張連牌開始有阻擋價值。'}},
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
    feedback:'10bb 兩手都接。15bb 只接 ATo。20bb 兩手都蓋。先算不同深度跟注各要補多少，再看 BTN 拿哪些牌推。',
    sections:[
      {title:'籌碼門檻只多了不到四個百分點',paragraphs:[
        '10bb 跟注要補 9bb，最後底池 21.5bb，按籌碼算打平約需 41.9% 勝率。15bb 補 14bb 爭 31.5bb，約需 44.4%。20bb 補 19bb 爭 41.5bb，約需 45.8%。三個底池都含合計 1bb 的 ante 和小盲的 0.5bb。',
        'BTN 的全下範圍卻從 40.8% 縮到 24.3%，再縮到 10.7%。碰到 15bb 的推，BB 拿 ATo 跟比蓋多 0.24617 個 GTOW EV 單位，A9o 卻少 0.45082。這時 BTN 的 ATo 還全推，A9o 卻有快八成走小開。BB 拿 ATo，能壓制的 A9o 就少了很多。',
        '到了 20bb，BTN 的 ATo 跟 A9o 都不推了。BB 除了跟注更貴，面對的牌也換了。實戰如果懷疑對手推得太寬，得先找出他多推哪些牌，再估算 ATo 對新範圍的勝率。',
      ],chart:chart('BB 面對 BTN 全下的跟注比例',[...series(catchJam,call,'A9o'),...series(catchJam,call,'ATo')])},
      {title:'把碼量固定在 10bb，拿掉獎金試一次',paragraphs:[
        '同樣八家各 10bb、BTN 推、SB 蓋，ChipEV 的大盲約接 30.6%，決賽桌只接 11.5%。回頭看 BTN，ChipEV 直接推 37.6%，決賽桌還稍微增加到 40.8%。如果只看對方推得更寬就跟著多接，調整的方向會剛好相反。',
        '例如 66，ChipEV 接比蓋多 2.117bb，決賽桌同一條線卻是純蓋。等碼打光，輸了拿第八名，贏了有四分之一籌碼，卻還沒拿到冠軍獎金。這兩個結果的獎金價值不對稱，兩套解裡 BTN 的推牌組成也跟著改變。',
        '等額輸贏時，泡沫因子（BF）約 1.71，打平要約 63.1% 勝率，比五成多出的 13.1 個百分點叫風險溢價。實際上 BB 蓋掉還有 9bb，跟贏拿 21.5bb。相對於蓋牌，跟輸少 9bb，跟贏多 12.5bb，輸贏金額不同，不能直接把 41.9% 加上 13.1 個百分點當成精確答案。',
      ],chart:chart('同樣 10bb，BB 整體接推比例',[['ChipEV',pct('c10-BB-BTN',call)],['決賽桌',pct(catchJam[0],call)]])},
      {title:'哪一桌開始連踢腳大一格也不夠？',paragraphs:[
        '把大盲手上的兩張牌扣掉，依 BTN 選擇全下的組合數，估算 A9o 和 ATo 各自發到河牌能分到多少底池。這裡以平手各分一半計算，部分混合頻率經過取整，不能拿小數點後的差距決定要不要跟。',
        '15bb 的 ATo 比 A9o 多了約四個百分點。到了 20bb，ATo 還是比 A9o 好，對上新的全下範圍卻只剩約 55%。同時底池賠率變差，BB 蓋掉還能保有 19bb。兩項變化都讓接推更難，跟注相對蓋牌的 EV 因此從正值變成負的 0.40675。',
        '如果有人說 ATo 領先對手範圍，這裡可以同意他的勝率估計，卻仍然選擇蓋牌。要決定值不值得賭上整場比賽，光知道領不領先還不夠。',
      ],chart:{...chart('BB 對 BTN 推牌範圍的估算勝率',
        [1,2].flatMap(i=>['A9o','ATo'].map(h=>[nodes[btn[i]].depth+'bb '+h,
          +(100*against(btn[i],h,nodes[btn[i]].actions.find(jam).code).eq).toFixed(2)]))),colors:null,
        insight:'四個數字全部超過五成，BB 卻只接其中一手。BB 的牌力要和跟輸的代價一起看，不能把五成當成決賽桌的跟注線。'}},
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
    feedback:'10bb 約八成推，15bb 全跟，20bb 又有將近八成推。假設三桌都簡化成平跟，哪一桌真的會少賺很多？',
    sections:[
      {title:'想簡化 TT 的打法，哪個選擇代價最小？',paragraphs:[
        '只看 TT，先把 15bb 和 20bb 兩個深度擺在一起。15bb 平跟後還有 13bb 可以打，20bb 平跟後還有 18bb，為什麼多了 5bb 反而更常推？',
        '分別比較各桌的 GTOW EV。10bb 推比跟多 0.00087，20bb 多 0.00074。15bb 剛好相反，推比跟少 0.03199。三桌都簡化成平跟，前後兩桌損失很小。全部改推，15bb 的損失就明顯多了。',
        '15bb 的 BTN 有 24.3% 直接推，只有 15.9% 開到 2bb。小開遇到 BB 推，75% 會蓋。TT 推下去能讓一些兩張高牌放棄攤牌機會，卻也可能趕走落後的小對子。不過 BTN 的 22 到 66 幾乎都在第一步推掉了，小開範圍裡其實沒剩幾組小對子。',
        '到了 20bb，66 有超過一半小開，但面對 BB 直接推又會蓋。要理解 TT 為什麼換打法，得把 BTN 小開後會接推和會蓋的牌分開，再跟 BB 平跟後能從這些牌拿到的價值比較。',
      ],chart:chart('BB 拿 TT 對 BTN 開 2bb 的直接推比例',series(defend,jam,'TT'))},
      {title:'同樣是 20bb，A5s 跟 66 的調整方向卻相反',paragraphs:[
        '固定 20bb。BB 拿 66 在 ChipEV 全推，到了決賽桌卻全跟。A5s 在 ChipEV 全跟，到了決賽桌反而推約 82%。只用「決賽桌少打光」這條原則，這兩手至少會判斷錯一手。',
        'A5s 會把對方 AA 從 6 組減到 3 組，AKo 從 12 組減到 9 組。66 沒擋到這些牌。兩套解裡都有這個效果，差別在於 BTN 願意拿哪些牌接。決賽桌 BTN 小開面對推，只有約 21.1% 跟。若跟注範圍裡大 A 和大對占比高，擋到這些牌就可能特別有用。',
        '再看選錯行動的成本。決賽桌 A5s 推比跟只多 0.00223，66 推卻比跟少 0.04232。兩套解的 BB 小 3bet 尺寸也不同，ChipEV 加到 6bb，決賽桌加到 5bb。這次固定了碼量和開池大小，後續可選的動作仍有差。',
      ],chart:chart('20bb 大盲面對 2bb，兩手牌的直接推比例',['66','A5s'].flatMap(h=>[chip,bb].map(k=>[h+(k===chip?' 籌碼':' 決賽桌'),pct(k,jam,h)])))},
      {title:'20bb 的 TT，推完會多遇到哪些願意接的牌？',paragraphs:[
        '讓 BTN 先開 2bb，再只留下會接 BB 全下的牌。按兩次決策的頻率加權，扣掉 BB 手上的兩張 T，估算 TT 被跟時還能分到多少底池。10bb 到 20bb，勝率一路往上走，偏偏中間那桌最不想推。',
        '15bb 的 BTN 拿 99 已經沒有多少走小開再跟。20bb 卻有約 3.93 組 99，連 77 都有約 1.3 組願意小開再接。這些正好是 TT 想遇到的牌。但 10bb 偷到一樣的 4.5bb，相對於 BB 剩下的 9bb，分量遠比 20bb 時重。被跟勝率只算到其中一種結果。',
      ],chart:{...chart('BB 拿 TT 推回去，遇到 BTN 跟注的估算勝率',
        equal.map(id=>[nodes[id+'-BTN'].depth+'bb',+(100*against(id+'-BTN-BB3-jam','TT').eq).toFixed(2)])),colors:null,
        insight:'10bb 被接最不舒服，仍然常推。除了攤牌勝率，還要算直接收池能增加幾成籌碼，以及平跟能保留多少價值。'}},
      {title:'把 A5s 擋掉的強牌算回去',paragraphs:[
        '20bb 的 BB 拿 66，按 BTN 的小開和接推頻率重建，大約還有 72 組會接。換成 A5s，剩約 60 組。A5s 同時也會擋掉一部分原本打算小開再蓋的牌，所以分母要跟著重算。',
        '算完以後，兩手面對的跟注率只差約兩個百分點。這個差距能抵銷多少攤牌劣勢？A5s 被接時估算勝率約 32%，66 約 36%。更能打的那手偏偏還有很好的平跟機會，這才是比較兩手該不該推時最容易漏掉的選項。',
      ],chart:{...chart('20bb 大盲推回去，估算 BTN 小開後的跟注率',
        ['66','A5s'].map(h=>[h,+(100*against(equal[2]+'-BTN-BB3-jam',h).share).toFixed(2)])),colors:'call',
        insight:'擋掉約十二組跟注，跟注率卻只差兩個百分點。估計一次全下能打蓋多少牌，得同時重算會跟和會蓋的組數。'}},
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
    feedback:'K5o 約 42.2% 加到 5bb，K8o 只剩 4.2%。頻率差了十倍，兩手牌放棄平跟的代價也差這麼多嗎？',
    sections:[
      {title:'換一張踢腳，平跟和小加注差多少？',paragraphs:[
        '先把 K5o 和 K8o 放在 AKo、AA 旁邊。四手牌都能加到 5bb，強牌幾乎每次都加，兩手弱 K 的分配卻差很多。',
        '比較加到 5bb 和平跟，K5o 是平跟多 0.00011，K8o 則是加注多 0.00012。K8o 加注 EV 略高，頻率卻低得多。這點落差可能來自 solver 收斂誤差，兩手各自的兩個選項都很接近。',
        '看一手實際會被打掉的牌。BTN 拿 K6s 全部小開，碰到 5bb 有 99.6% 蓋掉。假設 BB 只跟，翻牌 K32，K8o 能靠踢腳領先 K6s，K5o 卻落後。對 K8o 而言，讓 K6s 留在底池就多了一個好處。',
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
      {title:'AA 加到 10bb，多留下哪些會打光的牌？',paragraphs:[
        '先把 BTN 的兩張 A 扣掉。遇到 10bb，BB 還有約 26 組會主動推回來。遇到 20bb，卻只剩約 20 組會接。兩次 BB 都要再放 15bb，差在第一種情況還有機會逼 BTN 蓋牌。',
        '像 T8o，面對直接推就蓋，面對 10bb 卻還有約 0.8 組推回去。AA 當然樂於接下來。這裡用部分取整的混合頻率估算，只比較打光的分支，平跟 5bb 還能多賺多少，得另外看翻後。',
      ],chart:{...chart('BTN 拿 AA，估算 BB 翻前打光的組數',[
        ['對 10 再推',+against(four,'AA','R20').weight.toFixed(2)],['對 20 跟',+against(four+'-jam','AA').weight.toFixed(2)]
      ],' 組'),colors:['jam','call'],
        insight:'兩個尺寸都能打蓋 K5o，只有小尺寸還留得住部分會推來偷池的牌。從這群牌找，才看得出 AA 留給對手最後一次加注機會的價值。'}},
    ],
    rule:'學小 3bet 時，先把被推要蓋跟被推要接的牌各挑一手。最容易犯的大錯往往在付了第一筆錢以後。',
    transfer:'假設 BB 拿 K5o 加到 5bb，只有對方蓋牌才會贏，一旦對方繼續就損失全部新增投入。46% 的蓋牌率夠嗎？',
    resolution:'先用籌碼算，從 1 加到 5 要多放 4bb，打平要 4 ÷ (4 + 4.5) ≈ 47.1%。整體 46% 還差一點。但指定 K5o 會改變對方組合，被跟也有翻後，而且決賽桌的籌碼價值不線性。這個估算只能幫忙找下一個要查的條件。',
  },
  {
    id:'ft-between',focus:'22',title:'BTN 有 20bb，只有小盲能讓你出局，22 怎麼反而要蓋？',
    tags:['決賽桌','ICM','ChipEV','20bb','BTN','SB','BB','非等碼'],
    nodeIds:[mixed,mixedChip,btn[2],'c20-BTN','t17687-BB-BTN','s17687-BB-BTN',catchJam[2],'t17687-BB-BTN-jam'],
    intro:'千人賽決賽桌，從 UTG 到 BB 依序是 23、29、75、35、15、20、26、17bb。一路蓋到 BTN，SB 能淘汰 BTN，BB 最多只能贏走 17bb。等碼 20bb 時兩盲都能淘汰 BTN，為什麼那桌能推的 22，到這桌卻要蓋？',
    question:'把這八家相同的碼量放進 ChipEV 解，輪到 BTN 拿 22，會怎麼打？',
    feedback:'ChipEV 推比蓋多約 0.256bb。決賽桌兩個尺寸都比蓋差。把另外五家的碼量一起列出來，就看得出 BTN 輸掉一手後，在全桌的籌碼排名會掉到哪裡。',
    sections:[
      {title:'BB 雖然不能淘汰 BTN，卻能讓 BTN 只剩 3bb',paragraphs:[
        'BTN 有 20bb，原本還有 15bb 跟 17bb 兩家更短。如果只有 BB 跟，BTN 輸掉剩 3bb，馬上變成全桌最短。換成 SB 跟，BTN 輸掉直接第八名。就算 BTN 贏了，桌上還有一家握著 75bb。',
        '這桌 BTN 對 SB 的泡沫因子（BF）約 1.61，對 BB 約 1.43。BF 比較等額輸贏時，輸牌減少的獎金期望和贏牌增加的獎金期望。用 BF ÷ (1 + BF) 減掉五成，風險溢價（RP）分別約 11.74 跟 8.79 個百分點。換到 BB 面對 BTN，RP 約 9.96。估算 BB 接推的壓力，要用 BB 這一邊的數字。',
        '等碼 20bb 時，兩盲對 BTN 的 RP 都有 13.13 個百分點。換到這張非等碼桌，BTN 承擔的壓力比較低，兩盲接推的壓力也比較低。只數幾家能淘汰 BTN，還漏掉了對方會接多寬。',
      ],chart:chart('風險溢價（RP），左邊是做決策的位置',pressureRows(),' 個百分點')},
      {title:'先換碼量，再換計分方式',paragraphs:[
        '先比較兩張決賽桌。20bb 等碼 BTN 推 10.7%，換成這桌只推 2.9%。拿 22，等碼推比蓋多 0.01043。換成非等碼，推比蓋少 0.02284，開 2bb 也少 0.02958。兩桌的 22 都接近開池範圍的邊界。',
        '再固定整桌籌碼，把非等碼決賽桌換成 ChipEV，直接推從 2.9% 增加到 8.5%，22 又回到純推。這次碼量相同，但對手也換了策略。像 BB 面對 2bb，決賽桌能加到 5bb，ChipEV 則是 6bb。比較時仍得考慮後續的加注尺寸。',
      ],chart:chart('BTN 有 20bb，首入池直接推的比例',[['等碼 FT',pct(btn[2],jam)],['非等碼 FT',pct(mixed,jam)],['非等碼籌碼',pct(mixedChip,jam)]])},
      {title:'22 要蓋，其他口袋對和同花連張呢？',paragraphs:[
        '這桌拿 66 約 68% 小開、32% 推。小開跟推的 EV 分別是 0.01807 和 0.01751。22 兩個都負，66 兩個都正。不能因為 22 退出範圍，就把所有小對子一起拿掉。',
        'JTs 在 ChipEV 約 71% 推，決賽桌只剩 12%。但決賽桌 JTs 小開的 EV 是 0.04584，推是 0.04562。頻率變化明顯，兩個選擇的價值卻很接近。實戰想多用小開，先確認開到 2bb 以後，碰到兩盲反擊分別該怎麼打。',
      ],chart:shareMixed()},
      {title:'大盲真的多接了嗎？',paragraphs:[
        '固定 BTN 直接推、SB 已經蓋掉。等碼桌的大盲約接 6.8%，非等碼桌增加到約 8.7%。先找口袋對的分界。第一桌幾乎要到 88 才接，第二桌的 77 已經幾乎全接。BTN 若是拿 22，這多出來的六組一組都擋不到。',
        'ATo 也從全蓋變成幾乎全接。BB 在非等碼桌只需再補 16bb，等碼桌卻要 19bb。願意接的牌確實不同，但兩桌 BTN 推的組成、跟注價格與獎金壓力一起變了。這張圖只回答大盲如何回應，還不能推算兩盲都蓋的機率。',
      ],chart:{...chart('BTN 推 20bb，小盲蓋，BB 接推比例',
        ['77','ATo'].flatMap(h=>[[h+' 等碼',pct(catchJam[2],call,h)],[h+' 非等碼',pct('t17687-BB-BTN-jam',call,h)]])),colors:'call',
        insight:'整體只多接約兩個百分點，兩手邊界牌卻幾乎整格換了打法。拿 22 推時，放進來的 77 和 ATo，對自己的威脅也不一樣。'}},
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
