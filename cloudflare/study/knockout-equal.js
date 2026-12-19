import {gap,pct} from './frequency.js';
import {opposition} from './opposition.js';
import nodes from './data.js';

const regular20='t3295-',ko20='k3226-',regular30='t3316-',ko30='k3185-',regular100='t3280-',ko100='k3254-';
const btn20=ko20+'BTN',bb20=ko20+'BB-BTN',response=ko20+'BTN-BB3-jam';
const utg100=ko100+'UTG',blind100=ko100+'BB-UTG';
const utg30=ko30+'BB-UTG',btn30=ko30+'BB-BTN';
const field=['翻前','ICM','PKO','等碼','200 人賽'];
const bubble=[...field,'泡沫','剩 33 人','BTN','BB'];
const ev=' GTOW EV';
const entry=id=>pct(id,a=>a.code!=='F');
const rate=(id,code,hand)=>pct(id,a=>a.code===code,hand);
const jam=(id,hand)=>rate(id,'RAI',hand);
const hands=['KQo','KQs','98s'];
const makeRows=(items,value)=>items.map(h=>[h,value(h)]);
const callRange=(id,key)=>opposition(nodes[id],key).find(g=>g.code==='C');
const showdown=(id,key)=>+(callRange(id,key).eq*100).toFixed(1);

export const equalKnockouts=[
  {
    id:'ko-equal-start',title:'開賽階段，八人桌各 100bb，UTG 拿 22 能開嗎？',
    focus:'22',tags:[...field,'100bb','UTG','BB','22','98s','K5o','開池'],
    nodeIds:[utg100,regular100+'UTG',blind100,regular100+'BB-UTG'],
    bountyStudy:{id:utg100,hand:'22',metric:'raise'},
    intro:'200 人賽的開賽階段，這桌八家扣完前注各有 100bb。你在 UTG 拿到 2♠️2🔷。一般賽的解會直接蓋掉，累進賞金賽（PKO）卻每次都開到 2.1bb。這個差別可以從哪裡找？',
    question:'22 在翻牌中暗三條的機率，會因為有賞金就變高嗎？',
    feedback:'拿掉手上兩張 2，剩下 50 張牌。翻牌三張都沒有 2 的機率是 48 × 47 × 46 ÷（50 × 49 × 48）。反過來算，至少中一張 2 大約 11.8%，包含極少數的四條。兩種賽制都一樣。要多賺錢，得從中牌以後能贏多少，或其他時候少輸多少來找。',
    sections:[
      {title:'多開兩個百分點，大概多了幾手牌？',paragraphs:[
        '先把 22 放旁邊。UTG 前面沒人行動，全部有 1,326 種底牌組合。把兩邊的進池率相減，再乘回 1,326，就能估計這次淨增加了多少組。',
        '大約 24 組。22 和 33 各有六組，在一般賽都蓋掉，到了 PKO 都開到 2.1bb。這兩格加起來就有十二組，約佔淨增加量的一半。這麼算的前提是看同一個位置第一次做決定。若先開池再面對 3bet，還得扣掉前面就已經蓋掉的牌。',
        '這裡的等碼只限這桌。看解庫裡還沒扣前注的全場籌碼，一般賽最短的有 11.46bb，PKO 最短的有 12.77bb。兩邊都已經有人累積到四百多個大盲。這 24 組是兩份範圍的淨差，光看這張圖，分不出其中幾組來自賞金。'
      ],chart:{
        label:'100bb，UTG 第一家進池的比例',unit:'%',colors:null,
        rows:[['一般賽',entry(regular100+'UTG')],['PKO',entry(utg100)]],
        insight:'先用 24 組估量級。原有的牌也可能減少頻率，不能直接把新增的格子加到 24 組就停。'
      }},
      {title:'100bb 怎麼走到可以贏賞金的底池？',paragraphs:[
        '假設只有 BB 平跟，底池是 5.7bb，雙方各剩 97.9bb。翻牌來 K♠️8🔷2❤️。BB 如果有 KQ，願意為一對付多少錢？就算三條街都下滿池而且都被跟，也只會再放進 5.7、17.1、51.3bb，還沒打光。',
        '再換一條路。大盲加到 11.02bb，假設 UTG 跟了，底池有 23.54bb，兩家各剩 88.98bb。現在同樣是暗三條對一對，籌碼進去容易得多。但為了看這次翻牌，UTG 又多補了 8.92bb。能在少數牌局拿到賞金，跟每次遇到 3bet 都應該去買一張 2，是兩件事。'
      ],chart:{
        label:'UTG 開 2.1bb，大盲再加到 11.02bb',unit:'%',colors:'raise',
        rows:[['一般賽',rate(regular100+'BB-UTG','R11.02')],['PKO',rate(blind100,'R11.02')]],
        insight:'換到賞金賽，大盲的再加注反而多了一點。上面的底池計算是在比較兩條路有多容易打光，沒有假設 22 一定會跟這次加注。'
      }},
      {title:'同花連張也能做出大牌，為什麼要另外看？',paragraphs:[
        '假設一樣在 K♠️8🔷2❤️ 拿 9♠️8♠️。現在有中對和後門同花，跟 22 中暗三條的打法就差很多。碰上 KQ 可以改善，也可能一路跟到河牌還輸。換成 7♠️6🔷5❤️，98s 才是現在能拿到的最大順。',
        '兩種牌都有機會贏大底池，但 98s 的 EV 還包含很多中了一對、拿到聽牌、或在轉牌把對手逼走的情況。先比較這些手牌開到 2.1bb 相對於現在蓋牌多賺多少，再決定要不要把它們放在同一組記。'
      ],chart:{
        label:'PKO 的 UTG，開池相對於蓋牌的 EV',unit:ev,colors:'raise',
        rows:makeRows(['22','33','98s','87s','76s'],h=>gap(utg100,h,'R2.1','F')),
        insight:'87s 和 76s 都有七成以上會開，但開池與棄牌的差距不到 0.0002。22 和 33 看起來也是新增的格子，開池的理由從 EV 上看卻明確得多。'
      }},
      {title:'把座位換到已經付了 1bb 的大盲',paragraphs:[
        'UTG 開 2.1bb，其他人都蓋了。大盲只要再放 1.1bb，就能看 5.7bb 的翻牌底池。假設沒有後續下注，只用籌碼算，打平需要 19.3% 勝率。實際上還要在沒有位置的情況下打三條街，能不能拿到這些底池才是問題。',
        '例如 K5o 中 K 遇到 UTG 的 AK，跟到最後很容易輸大池。翻牌同樣中一張 K，KQs 可以壓住 KJ，還有同花的可能。所以即使兩手都增加防守，也要再問多出來的是平跟還是再加注。'
      ],chart:{
        label:'大盲對 UTG 的 2.1bb，選擇平跟的比例',unit:'%',colors:'call',
        rows:['K5o','KQs'].flatMap(h=>[['一般賽 '+h,rate(regular100+'BB-UTG','C',h)],['PKO '+h,rate(blind100,'C',h)]]),
        insight:'K5o 幾乎整格從蓋牌搬到平跟。KQs 剛好相反，平跟大幅減少，另有約 83% 改成 3bet。'
      }}
    ],
    transfer:'看到 PKO 的大盲幾乎都跟 K5o，能不能也把 K5o 加進 UTG 的開池範圍？',
    resolution:'UTG 開到 2.1bb 要先過七家，K5o 開池比蓋牌少了 0.05847。大盲最後行動，跟注只需 1.1bb，跟比蓋多了 0.00486。兩個位子的代價不同，這個解只在後者留下它。',
    rule:'深碼拿到能做大牌的起手牌，先把平跟底池和 3bet 底池各算一次。現在要多付多少，後面有多少能贏，才能判斷追求賞金這個理由值多少。'
  },
  {
    id:'ko-equal-small',title:'20bb 的 BTN 多玩了兩個百分點，怎麼反而不直接推了？',
    focus:'55',tags:[...bubble,'20bb','55','22','66','開池','接全下'],
    nodeIds:[btn20,regular20+'BTN',bb20,regular20+'BB-BTN',response,regular20+'BTN-BB3-jam',ko20+'BTN-BB3'],
    bountyStudy:{id:btn20,metric:'enter'},
    intro:'200 人賽剩 33 人，這桌八家各有 20bb。前面一路棄到 BTN，你手上有 5♠️5🔷。一般賽幾乎每次都推 20bb，換成 PKO 卻每次都開到 2bb。兩邊都可以直接推。多了一個淘汰對手的獎勵，怎麼反而不想先把籌碼放進去？',
    question:'先看兩個動作加起來。BTN 是真的變緊了嗎？',
    feedback:'先把開到 2bb 和全下加起來，再把直接推單獨拉出來。這樣就能分清楚，BTN 是放棄了一批起手牌，還是把原本會推的牌改成用另一個尺寸進池。',
    sections:[
      {title:'開池範圍變寬，全下範圍卻消失了',paragraphs:[
        '在一般賽，約四次進池就有一次直接推。到了 PKO，BTN 幾乎把進池的牌都開到 2bb。只查全下範圍，會以為原本那一大段牌全都不玩了。',
        '以 55 來說，兩個解都保留六組。一般賽推相對於小開多 0.00417，到了 PKO，小開反而比推多 0.16777。這兩個數字都是在各自的解裡比兩個動作。不同賽制的 EV 尺度可能不同，先看哪個選擇排前面。',
        '還有 25 人坐在別桌。還沒扣前注時，全場最短的籌碼在一般賽是 4.22bb，在 PKO 只有 2.8bb。別桌有人快要被迫打光，會影響這桌保留 20bb 等下一手的價值。要單獨估計賞金對 55 選擇尺寸的影響，還得把那 25 人的籌碼也固定。'
      ],chart:{
        label:'BTN 的全範圍，先看總進池率再拆出全下',unit:'%',colors:[null,null,'jam','jam'],
        rows:[['一般賽進池',entry(regular20+'BTN')],['PKO 進池',entry(btn20)],['一般賽全下',jam(regular20+'BTN')],['PKO 全下',jam(btn20)]],
        insight:'PKO 的小開範圍比一般賽增加約 11.5 個百分點。原本直接推的那一段挪過來，就足以解釋其中很大一部分。'
      }},
      {title:'往下看到 22，還可以照樣改成小開嗎？',paragraphs:[
        '一般賽裡的 22、33、44、55 幾乎都直接推。拿 22 先推，如果兩盲都蓋掉，會立刻拿走 2.5bb。對方即使只有兩張高牌，原本也有不少機會反超。用全下把這些勝率趕走，是小對子的主要考量之一。',
        '換成 PKO，22 直接推比棄牌少了 0.37447。試著把風險縮到 2bb，結果還是比現在蓋牌差。這裡可以把蓋牌設成零，沿著最小的三個口袋對往上找出分界。'
      ],chart:{
        label:'PKO 的 BTN，加到 2bb 相對於蓋牌的 EV',unit:ev,colors:['fold','raise','raise','raise'],
        rows:[['蓋牌',0],...makeRows(['22','33','44'],h=>gap(btn20,h,'R2','F'))],
        insight:'22 直接放棄。33 約 86% 小開，但開跟蓋的 EV 幾乎相同，差異可能來自收斂誤差。到了 44 才看得到明確的小開收益。'
      }},
      {title:'只開 2bb，誰會替你把錢推進去？',paragraphs:[
        '現在讓 BTN 開到 2bb，SB 棄牌。大盲可以跟、加到 6bb 或推滿。看完大盲的直接推，再回到 BTN 看接推，兩次都把輪到這個人時手上的牌當分母。',
        '在 PKO 裡，BB 的 44 幾乎全推，ATo 也全推。一般賽這兩手幾乎都平跟。拿 55 的角度看，讓 44 主動推是很好的結果，ATo 則保有兩張高牌。這兩種組合一起增加，對 55 的影響得分開算。'
      ],chart:{
        label:'BTN 小開後，先看 BB 推多少，再看 BTN 接多少',unit:'%',colors:['jam','jam','call','call'],
        rows:[['一般賽 BB 推',jam(regular20+'BB-BTN')],['PKO BB 推',jam(bb20)],['一般賽 BTN 接',rate(regular20+'BTN-BB3-jam','C')],['PKO BTN 接',rate(response,'C')]],
        insight:'小開後仍有機會打 20bb。兩家拿到賞金的條件相同，哪些較弱的牌會主動推進來，卻取決於誰先做決定。'
      }},
      {title:'如果大盲真的推了，55 還想接嗎？',paragraphs:[
        '輪回 BTN 時，底池有 23.5bb，要再跟 18bb。先把賞金和獎金跳躍都拿掉，18 ÷ 41.5 約為 43.4%。這只是籌碼的打平價。現在輸了會出局，贏了又能淘汰一個人，兩股力量往相反方向拉。',
        '回頭看 44 和 55 的差別。你拿 55，對面還有六組 44 能推。換成自己拿 44，對面剩一組 44，而且對手的 55 變成比你大的口袋對。只把自己的口袋對往下移一格，就有一批組合從領先變落後。'
      ],chart:{
        label:'PKO 的 BTN 面對 BB 推 20bb，接推頻率',unit:'%',colors:'call',
        rows:makeRows(['44','55','66'],h=>rate(response,'C',h)),
        insight:'44 小開後可以放棄。55 接推比蓋多 0.00128，仍接近邊界。66 接推多 0.52746，已經很清楚。'
      }}
    ],
    transfer:'把 BB 的全下換成加到 6bb，BTN 的 44 還要蓋牌嗎？',
    resolution:'44 約三成跟，七成推。對上小 3bet，回推還有機會讓對方放棄。面對已經推滿的對手，只剩下攤牌能贏，這兩種決策要分開練。',
    rule:'看見直接推的頻率下降，先追同一手牌開小以後怎麼回應。能小開再接、小開再推和小開再蓋的牌，不需要擠在同一段開池範圍裡記。'
  },

  {
    id:'ko-equal-king',title:'KQo 大多直接推，換成 KQs 怎麼只想跟？',
    focus:'KQo',tags:[...bubble,'20bb','KQo','KQs','98s','3bet','阻擋'],
    nodeIds:[bb20,response,regular20+'BB-BTN',btn20,ko20+'BTN-BB3'],
    bountyStudy:{id:bb20,metric:'jam',hand:'KQo'},
    intro:'200 人 PKO 剩 33 人，八人桌等碼 20bb。BTN 開到 2bb，SB 棄牌。你在大盲拿 K♠️Q🔷，可以補 1bb、加到 6bb 或推 20bb。現在只把 Q🔷 換成 Q♠️，同一手 KQ 變成同花。多了成花的機會，拿去全下應該更好吧？',
    question:'如果拿 KQs 推確實賺得比較多，這樣就夠了嗎？',
    feedback:'KQs 多了成花的機會，跟注以後也用得到。先看哪一手更常推，再分開檢查，被跟時能贏多少、能讓對手蓋掉多少牌，以及自己為此放棄了什麼。',
    sections:[
      {title:'先把 98s 也放進來',paragraphs:[
        '大盲面對的開池範圍大約是 41%。假設你看到 KQo 直接推，KQs 選擇跟注，很容易記成「非同花的牌翻後難打，多推一點」。把一手同花連張拿來驗證，這個分類很快就出問題。',
        '拿 KQo 有十二組，依全下頻率加權後，大約有十組進了直接推的範圍。98s 只有四組，即使快要每次都推，實際組合數還是少很多。兩個問題要分開。某手牌拿到以後常不常推，跟它在整段全下範圍中佔多少，分母不同。'
      ],chart:{
        label:'大盲面對 BTN 開 2bb，直接推 20bb 的比例',unit:'%',colors:'jam',
        rows:makeRows(hands,h=>jam(bb20,h)),
        insight:'同花讓 KQ 幾乎整格留給跟注，98s 卻有約 98% 直接推。接下來要把三手牌放進同一段接推範圍算。'
      }},
      {title:'被跟的時候，KQs 的確比較有利',paragraphs:[
        'BTN 拿 KJo 遇到這個全下會蓋牌，KJs 卻全部接。AQo 和 99 也都會接。要算大盲推進去被抓到以後的勝率，得先把 KJo 這些會離開的牌拿掉，剩下的再按照對手實際走到這裡、願意跟注的比例加權。',
        '這張圖另外扣掉大盲手上的牌。用站內各手牌單挑的模擬勝率，搭配 solver 的到達權重和跟注策略重建，沒有模擬前面六家棄掉的是哪些牌。這個估計只回答兩家攤牌時誰比較常贏，沒有把賞金或出局代價換成數字。'
      ],chart:{
        label:'假設 BB 推，對上 BTN 接推範圍的估計勝率',unit:'%',colors:null,
        rows:makeRows(hands,h=>showdown(response,h)),
        insight:'KQs 比 KQo 多了約三個百分點的攤牌勝率。98s 被跟時贏得最少，卻是三手裡推得最勤的一手。'
      }},
      {title:'拿到同花以後，便宜看翻牌的價值也提高了',paragraphs:[
        '只跟要補 1bb，底池會有 5.5bb，雙方剩 18bb。假設翻牌 A♠️7♠️3🔷，K♠️Q♠️ 有最大的同花聽牌，遇到下注可以考慮跟或過牌加注。K♠️Q🔷 仍能擋掉對手一些同花聽牌，自己卻得轉牌和河牌都出黑桃才成花。',
        '要比較兩個動作，就讓每一手的平跟 EV 當自己的零點。正值代表直接推比較好，負值代表改成全下會放棄平跟原有的一部分收益。'
      ],chart:{
        label:'直接推的 EV 減去平跟的 EV',unit:ev,colors:'jam',
        rows:makeRows(hands,h=>gap(bb20,h,'RAI','C')),
        insight:'KQs 平跟的優勢很清楚。KQo 雖然約 86% 推，兩個動作卻只差 0.00004，甚至是跟略高。這種差距可能落在收斂誤差裡。'
      }},
      {title:'K 和 Q 擋得住多少跟注？',paragraphs:[
        '手上有 K 和 Q，KK 和 QQ 都從六組變成三組，AK 和 AQ 各從十六組減到十二組。這對 KQo 和 KQs 都成立。兩張的花色不同，會再影響 KQs 這種一定要同花才跟得下去的組合。',
        '計算時還要把被你擋掉的棄牌拿掉，再用剩下的全部組合當分母。只算少掉幾組 KK，會高估阻擋的效果。'
      ],chart:{
        label:'扣掉 BB 的底牌後，估計 BTN 仍會接推的比例',unit:'%',colors:'call',
        rows:makeRows(hands,h=>+(100*callRange(response,h).share).toFixed(1)),
        insight:'三手都落在 27% 到 29% 左右。KQo 和 KQs 讓對方多蓋的差距很小，判斷兩手怎麼分配時，平跟以後的價值更值得先看。'
      }}
    ],
    transfer:'一般賽也剩 33 人，這桌同樣各有 20bb，大盲拿 98s 還要直接推嗎？',
    resolution:'一般賽這三手都平跟。98s 推比跟少 0.07273。別桌的短碼分布和 BTN 的打法都不同。要算 98s 被跟後的勝率，得用一般賽的開池和接推範圍重新加權。',
    rule:'想用同花與否拆一手牌時，先看它對上接推範圍的勝率，再看它只跟的 EV。兩邊都變好，最後仍要比較哪一個動作增加得更多。'
  },
  {
    id:'ko-equal-thirty',title:'同樣開到 2bb，大盲的 99 為什麼一邊跟、一邊推？',
    focus:'99',tags:[...bubble,'30bb','UTG','99','TT','A5s','3bet','4bet'],
    nodeIds:[btn30,utg30,ko30+'UTG',ko30+'BTN',ko30+'BTN-BB3',ko30+'BTN-BB3-jam',regular30+'BB-UTG',regular30+'BB-BTN'],
    bountyStudy:{id:btn30,hand:'99',metric:'jam'},
    intro:'200 人 PKO 剩 33 人，這次看八家各有 30bb 的桌子。你在大盲拿 9♠️9❤️。第一手 UTG 開到 2bb，其他人都蓋了。第二手換成 BTN 加到一樣的尺寸，小盲棄牌。兩次輪到你，桌面上都是 4.5bb，往後打也都沒有位置。',
    question:'對手的哪一部分範圍，會讓你開始考慮直接把 30bb 放進去？',
    feedback:'先不用猜 99 打得贏幾成。開池者一換，哪些牌本來就不會進來，哪些牌現在付了 2bb 卻很難再付 28bb？最後再看那些願意打光的牌。這三段分清楚，才知道全下在買什麼。',
    sections:[
      {title:'BTN 多開將近三成的牌',paragraphs:[
        '兩個位置都使用 2bb 當開池尺寸。UTG 還有七家沒行動，BTN 只剩兩盲。就算他們都會拿到 AA、KK，這些大對子佔各自開池範圍的比例也差很多。',
        '先忽略其他人蓋掉的牌，把開池率乘上 1,326。UTG 約帶進 220 組，BTN 約帶進 615 組。假設兩邊 AA、KK 都開到 2bb，十二組在一邊約佔 5.5%，換到另一邊約 2%。99 沒有擋到任何一組 AA 和 KK。'
      ],chart:{
        label:'PKO 等碼 30bb，第一家開到 2bb 的頻率',unit:'%',colors:'raise',
        rows:[['UTG',rate(ko30+'UTG','R2')],['BTN',rate(ko30+'BTN','R2')]],
        insight:'同樣十二組大對子，位置越後面，周圍多出來的其他起手牌越多。這一步只是在估計進池時的密度，還不知道遇到全下後會留下多少。'
      }},
      {title:'大盲能把哪些兩張高牌打掉？',paragraphs:[
        '先看整個大盲。面對 UTG，solver 還會加到 7.5bb，卻幾乎不會直接推。面對 BTN，兩種再加注都多了。只看大盲多防守多少，會漏掉真正影響 99 的這個差別。',
        '看一手 BTN 開了卻不願意接推的 KQo。它有兩張高牌，平跟進翻牌會讓對手保留用 K 或 Q 反超的機會。大盲改推，這十二組 KQo 幾乎都得放棄。換成 AQo，BTN 就全部接了。兩手都是兩張高牌，對大盲全下收益的影響不同。'
      ],chart:{
        label:'BB 面對不同位置，分開看兩種 3bet',unit:'%',colors:['raise','jam','raise','jam'],
        rows:[['對 UTG 加到 7.5bb',rate(utg30,'R7.5')],['對 UTG 推',jam(utg30)],['對 BTN 加到 7.5bb',rate(btn30,'R7.5')],['對 BTN 推',jam(btn30)]],
        insight:'對 UTG 的全下四捨五入為零。對 BTN，約四次再加注就有一次直接推。這還不能告訴我們 99 應該放在哪邊。'
      }},
      {title:'從 99 往上移一格，TT 也跟著推嗎？',paragraphs:[
        '這次固定手牌。對 UTG，99 幾乎都只跟，TT 也有將近九成跟。換到 BTN，這兩手都不太跟了。如果把它們合併成「中對多拿去 3bet」，下一個問題就是加多大。',
        '把全下的情況單獨拿出來，依照 BTN 會跟的牌和權重，扣掉手上的 99 或 TT，估計攤牌勝率約為 47.9% 和 52.7%。用的是站內單挑模擬，沒有估計前面棄掉的牌。照這個數字看，TT 被跟比較舒服，它卻更常把籌碼留到下一步。'
      ],chart:{
        label:'BB 只補 1bb 平跟的比例',unit:'%',colors:'call',
        rows:['99','TT'].flatMap(h=>[['對 UTG 拿 '+h,rate(utg30,'C',h)],['對 BTN 拿 '+h,rate(btn30,'C',h)]]),
        insight:'面對 BTN 時，99 和 TT 的平跟比例同樣接近零。把視線移到加注尺寸，兩手的策略才分開。'
      }},
      {title:'加到 7.5bb，讓對方留哪些牌？',paragraphs:[
        'BTN 遇到 7.5bb，KQo 有約八成只跟。後面還有 22.5bb，底池 16.5bb。拿 TT 在 8♠️6🔷2❤️ 遇到這手 KQ，還有機會從比較差的高牌拿價值。換成 9♠️6🔷2❤️ 也一樣是超對，口袋 88 就沒有這麼好打了。',
        '把口袋對從 88、99 排到 TT。三手在 BTN 的開池範圍裡都找得到一批有兩張高牌的對手。越有能力留住這些牌打下一街，就越值得檢查小一點的 3bet。'
      ],chart:{
        label:'BB 對 BTN 直接推 30bb 的頻率',unit:'%',colors:'jam',
        rows:makeRows(['88','99','TT','JJ'],h=>jam(btn30,h)),
        insight:'88 幾乎純推，99 約六成推，到了 TT 和 JJ 幾乎全部加到 7.5bb。99 的兩種加注只差 0.00063，TT 選小尺寸則比推多 0.03311。'
      }}
    ],
    transfer:'換成一般賽拿 A5s，也會是對 BTN 推得更多嗎？',
    resolution:'剛好相反。一般賽 A5s 對 UTG 約 64% 推，對 BTN 全跟。PKO 的 A5s 對 UTG 推比平跟少 0.19874，幾乎不推。兩個解都剩 33 人，但看全場還沒扣前注的籌碼，一般賽最短只有 4.95bb，PKO 卻有 10.07bb。跨賽制連等待別人出局的價值都變了。練位置差異時，先在各自的解裡比 UTG 和 BTN。',
    rule:'先找出位置改變後多開的牌。先挑出願意接推的牌，剩下的再看哪些會跟小 3bet、哪些連 7.5bb 都不願意付。把這幾組牌放回去想，拿 99 和拿 TT 各想留下誰？'
  },
];
