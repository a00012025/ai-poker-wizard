import nodes from './data.js';
import {gap,handCombos} from './frequency.js';
import {opposition} from './opposition.js';
import {chart} from './lesson-chart.js';

const chip='cold-8026-',ordinary='cold-11601-',knockout='cold-11969-';
const icm='cold-11617-',pko='cold-11943-';
const smallSqueezes=['ai30-SB-sq',pko+'sq-SB'];
const ev=' GTOW EV';
const round=x=>+x.toFixed(2);
const pct=p=>round(100*p);
const model=['ChipEV','一般賽','PKO'];
const short=[chip,ordinary,knockout];

function rate(id,code,h){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return pct(h?n.hands[h].freq[i]:n.actions[i].freq);
}

const range=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const weight=(g,names)=>g.kept.reduce((s,r)=>s+(names.includes(r.name)?r.w:0),0);

function buttonMix(){
  return [ordinary,knockout].flatMap((prefix,i)=>{
    const g=range(prefix+'CO-BTN','JJ','R4.5');
    const share=hands=>pct(weight(g,hands)/g.weight);
    const name=model[i+1];
    return [[name+' QQ+',share(['QQ','KK','AA'])],[name+' TT、A9o',share(['TT','A9o'])]];
  });
}

function pairs(){
  const ranges=smallSqueezes.map(id=>range(id,'99','R7'));
  return [['TT、JJ',['TT','JJ']],['22～88',['22','33','44','55','66','77','88']]].flatMap(([tag,hands])=>
    ranges.map((g,i)=>[model[i+1]+' '+tag,round(weight(g,hands))]));
}

export const thirdPkoLessons=[
  {
    id:'third-pko-jacks',title:'BTN 加到 4.5bb，為什麼小盲 10bb 連 JJ 都蓋？',
    tags:['翻前','PKO','ICM','泡沫','SB','BB','BTN','Cold 4bet','JJ'],
    focus:'JJ',thirdStudy:'third/11969/cold-SB/JJ/model/11601',
    nodeIds:[knockout+'cold-SB',ordinary+'cold-SB',chip+'cold-SB',
      ...short.map(k=>k+'CO-BTN'),knockout+'cold-BB',ordinary+'cold-BB','k11969-CO','t11601-CO'],
    intro:'千人賽剩 152 人。CO 有 40bb，開到 2bb。BTN 有 20bb，加到 4.5bb。你在小盲拿 JJ，只剩 10bb，大盲有 15bb。底池已經有 9bb，一般賽幾乎都推。換成累進賞金賽（PKO），同一手牌卻全部蓋掉。',
    question:'BTN 面對 CO，兩種賽制都拿大約 13% 的牌 3bet。已經有這麼多錢在桌上，JJ 怎麼還不夠推？',
    feedback:'你看見的是 BTN 加到 4.5bb。他直接推 20bb 的那些牌，也算在 3bet 裡，這一手卻一組都不會遇到。',
    sections:[
      {title:'同樣有 13% 加注，BTN 把哪些牌直接推掉了？',paragraphs:[
        '先坐到 BTN。對 CO 開到 2bb，你可以平跟、加到 4.5bb 或推 20bb。推贏了 CO，對方還剩 20bb，你領不到他的賞金。兩個盲位比較短，如果有人跟進來打光，你才有機會淘汰他。',
        '一般賽裡，A9o 幾乎都加到 4.5bb。PKO 裡，A9o 超過九成直接推。TT 也從幾乎都加小，變成八成多直接推。小盲拿 JJ，很希望看到這兩手加到 4.5bb。對上 TT 領先一大截，對上 A9o 也只有一張高過 J 的牌要擔心。',
        '再看 AKo，一般賽約 96% 選小尺寸，PKO 全部直接推。JJ 雖然領先 AKo，卻得閃過 A 和 K。跟少遇到 TT 相比，少遇到 AKo 的影響小得多。',
      ],chart:chart('CO 開到 2bb，BTN 的兩種 3bet 各占所有起手牌多少？',()=>[ordinary,knockout].flatMap((k,i)=>[
        [model[i+1]+' 加到 4.5',rate(k+'CO-BTN','R4.5')],[model[i+1]+' 全下',rate(k+'CO-BTN','R20')],
      ]),'兩列相加，一般賽約 13.5%，PKO 約 13.3%。只看加到 4.5bb 的部分，PKO 剩下一般賽的三成左右。',['raise','jam','raise','jam'])},
      {title:'大口袋對明明變少，怎麼反而更常撞到？',paragraphs:[
        '回到小盲。把自己兩張 J 拿掉，逐手乘上 BTN 選 4.5bb 的比例。一般賽有約 121 組會這樣加，其中 QQ、KK、AA 合計約 17.6 組。PKO 這三手掉到約 10.5 組，乍看之下比較安全。',
        '問題在分母。PKO 的 4.5bb 全部只剩約 38 組，裡面光是比 JJ 大的口袋對就超過四分之一。反過來看，原本合計將近 18 組的 TT 和 A9o，只剩約 1.2 組。',
        '自己手上的 J 也有影響。BTN 的 KJo 原本約 3.2 組會加到 4.5bb，你拿掉兩張 J，這手被你壓著打的牌就只剩 1.6 組。至於最不想見到的 QQ、KK、AA，一組都沒擋到。',
      ],chart:chart('小盲拿 JJ，這幾手占 BTN 加到 4.5bb 的比例',buttonMix,
        'QQ+ 是 QQ、KK 和 AA。拿來對照的 TT 和 A9o 只挑兩個例子，剩下還有 AKs、A8o 等牌，所以同一賽制的兩列加起來不會是 100%。',null,'%',2)},
      {title:'把對手的牌攤開，JJ 還是贏超過一半',paragraphs:[
        '先做個試算。假設只剩 BTN 一家，拿他剛才加到 4.5bb 的整個範圍，直接把五張公牌發完。這樣可以比較加注裡的牌有多強，還沒處理你推完會被哪些牌跟。',
        '有趣的是，同一組籌碼只算 ChipEV，JJ 對這段牌的單挑勝率反而最低，推比蓋卻多賺 2.405bb。到了 PKO，攤牌勝率高一點，推反而不划算。直接把這張圖跟底池賠率比，少算了哪幾個人？',
        '你要再放 9.5bb。大盲還沒決定，CO 也能再加。就算他們都蓋，BTN 也只要補 5.5bb，就能爭最後的 24bb，還有淘汰你的機會。要是 BTN 願意接的牌比原本加到 4.5bb 的牌強，JJ 被跟時能贏的比例就得重算。',
      ],chart:chart('JJ 對 BTN 加到 4.5bb 的整段牌，估計單挑勝率',()=>short.map((k,i)=>
        [model[i],pct(range(k+'CO-BTN','JJ','R4.5').eq)]),
        '按移除衝突後的組數加權，每對起手牌模擬 25 萬次。未重建其他人蓋掉的牌或多人攤牌，也沒有假設 BTN 會拿全部這些牌跟推。')},
      {title:'往上挪一格到 QQ，差別在哪裡？',paragraphs:[
        '這棵解的小盲只有蓋牌和推到 10bb。第一個自願投入籌碼的動作就是再加注，叫 cold 4bet。小盲比桌上還能行動的三個人都短，贏了也拿不到任何一家的賞金，輸了卻可能在錢圈前出局。',
        '拿 QQ，對面原本六種 QQ 組合只剩一種，TT 和 JJ 都變成小於你的口袋對。換成 AQs 雖然還沒成對，卻同時擋到 AA 和 QQ。PKO 裡，BTN 加到 4.5bb 的 QQ 以上口袋對，從你拿 JJ 時的約 10.5 組，降到拿 AQs 時的約 6.3 組。',
        '實戰碰到習慣把 TT、A9o 留在小 3bet 的對手，JJ 值得重新考慮。還得再看他是會拿 A9o 接你 10bb，還是常把已經放進去的 4.5bb 讓出來。這裡沒有 BTN 遇到這次全下的回應，不能替他指定接推範圍。',
      ],chart:chart('小盲推 10bb 的 EV 減去棄牌 EV',()=>[
        ['一般賽 JJ',gap(ordinary+'cold-SB','JJ','R10','F')],
        ...['JJ','QQ','AQs'].map(h=>['PKO '+h,gap(knockout+'cold-SB',h,'R10','F')]),
      ],'每列只在同一個決策點相減。GTOW EV 是解庫的錦標賽期望值單位，不能當成大盲數。兩桌雖然都剩 152 人，桌外籌碼也有差異。',null,ev,2)},
      {title:'小盲蓋牌，JJ 換到大盲手上',paragraphs:[
        '大盲有 15bb。小盲蓋了，CO 和 BTN 都比你深，一樣沒賞金可以直接拿。前面少了一家會跟進來的人，你也能把 BTN 再跟的價格從 5.5bb 拉到 10.5bb。假設 CO 蓋，BTN 現在要付 10.5bb 爭 33.5bb。',
        'PKO 的大盲拿 JJ 改成全推。往下試一手 TT，一般賽還有約 99% 推，到了 PKO 幾乎全蓋。兩個盲位都發生了收緊，但各自先放掉的是不同一手口袋對。',
      ],chart:chart('小盲已蓋，大盲推 15bb 相對於蓋牌',()=>[
        ['一般賽 TT',gap(ordinary+'cold-BB','TT','R15','F')],
        ...['TT','JJ'].map(h=>['PKO '+h,gap(knockout+'cold-BB',h,'R15','F')]),
      ],'走到大盲時，位置、已付的盲注、能推的籌碼和待行動人數都變了。不能把重新推 JJ 全歸因於多出來的 5bb。',null,ev)},
    ],
    rule:'第三家想加回去，先把對手直接推的牌移出這個尺寸，再比較大口袋對和自己能壓制的牌各剩幾組。最後算清楚誰有機會拿賞金、誰只要補一小段就能跟。',
    transfer:'如果 BTN 自己拿 KK，看到 PKO 的小 3bet 裡大牌特別集中，就能認定他一定選這個尺寸嗎？',
    resolution:'反過來看，BTN 的 KK 在 PKO 有約 65% 先平跟，只有約 35% 加到 4.5bb。看到小加注時，裡面有多少大牌，跟拿到大牌時有多少會加小，分母剛好相反。',
  },
  {
    id:'third-pko-queen-jack',title:'小盲推 10bb，BTN 的 QJs 勝率變低，怎麼反而全接？',
    tags:['翻前','PKO','ICM','泡沫','BTN','SB','CO','Squeeze','QJs'],
    focus:'QJs',thirdStudy:'third/11969/sq-BTN/QJs/model/11601',
    nodeIds:[knockout+'sq-BTN',ordinary+'sq-BTN',chip+'sq-BTN',
      ...short.map(k=>k+'CO-BTN'),...short.map(k=>k+'sq-SB'),knockout+'sq-BB',knockout+'sq-CO'],
    intro:'千人賽剩 152 人，CO 有 40bb，開到 2bb。你在 BTN 有 20bb，拿 QJs 平跟。小盲把 10bb 全推進來，15bb 的大盲蓋，CO 也蓋。現在只剩你和小盲，補 8bb 就能攤牌。',
    question:'一般賽這手全蓋，PKO 卻全部接。是因為有賞金，小盲就會拿更多弱牌擠壓嗎？',
    feedback:'小盲比另外三家都短，沒辦法靠這手牌淘汰任何人。他在 PKO 還少推了一些。先看 BTN 走到這裡還有哪些牌，再算 QJs 對上小盲，贏一次到底能拿到什麼。',
    sections:[
      {title:'說 BTN 全接，指的是哪一批牌？',paragraphs:[
        '先看同樣籌碼的 ChipEV 解。小盲推、大盲和 CO 都蓋以後，BTN 留下的牌全接。可是最初拿到 QJs 時，約 87% 早就對 CO 推了 20bb，只有約 13% 平跟。四組同花 QJ，走到這個決定的只剩約半組。',
        '一般賽泡沫期的 BTN 約有 23 組牌先平跟，換成 PKO 有約 77 組。只算 QJs，前者留下約 1.83 組，後者約 2.46 組。要是只看最後的跟注率，就說同一批牌多接了三十個百分點，會把前一個決定漏掉。',
        '想算一手牌從最初拿到到最後真的接推，還得把小盲選擇全下、大盲和 CO 先後棄牌的機會都算進來。這幾個人不能同時拿到同一張底牌，直接把各家的整體頻率連乘也不會剛好算對。',
      ],chart:chart('前面兩家都蓋後，BTN 剩下的牌有多少接小盲全下？',()=>short.map((k,i)=>
        [model[i],rate(k+'sq-BTN','C')]),
        '這張圖的分母從 BTN 已經平跟 2bb 的範圍開始。三桌都是同一條路，小盲推的是同樣的 10bb。','call','%',2)},
      {title:'多出一筆賞金，小盲卻少推了',paragraphs:[
        '有人開池、有人跟注，小盲這次再加注叫擠壓。一般賽小盲約推一成，PKO 約推 9.2%。看實際手牌，77 從全推變成約四分之一推，A7s 從幾乎全推變成幾乎全蓋。',
        '並非每一手都縮。一般賽很少推的 KQo，到了 PKO 有約 37% 直接推。你拿 QJs 若碰上 KQo，翻出 Q、8、3，兩家都有頂對，你卻輸了踢腳。原本遇到的是 A7s，這張 Q 就能讓你領先。',
        '把小盲用這個尺寸推出去的每手牌都算一次，再按組數加權。QJs 在一般賽的單挑勝率估計有 37.3%，換成 PKO 還掉了一點。這次多接，不能解釋成小盲亂推，所以 BTN 更常贏。',
      ],chart:chart('QJs 對小盲推 10bb 的範圍，估計攤牌勝率',()=>short.map((k,i)=>
        [model[i],pct(range(k+'sq-SB','QJs',k===chip?'RAI':'R10').eq)]),
        '扣掉和 QJs 衝突的組合，每對起手牌抽 25 萬次合法花色和公牌，平分各算一半。沒有重建已蓋牌玩家手上的暗牌。',null,'%',2)},
      {title:'同樣補 8bb，兩邊輸了都還有 10bb',paragraphs:[
        '底池有小盲的 10bb、CO 跟 BTN 各 2bb、大盲和前注各 1bb，共 16bb。再補 8bb，最後是 24bb。單算籌碼，8 除以 24，三分之一的勝率就打平。一般賽明明超過這個數字，為什麼還要蓋？',
        '你蓋掉會剩 18bb。跟了輸掉只剩 10bb，跟了贏會有 34bb。離錢圈這麼近，丟掉 8bb 和多拿 16bb 對獎金期望值的影響，不能光靠籌碼的兩倍關係換算。一般賽的 QJs 跟注比蓋牌少 0.07787 GTOW EV。',
        'PKO 這一手，贏下底池還能淘汰小盲。解庫把他頭上的賞金折算成約 1.59bb，籌碼底池仍是 24bb。獎金結構、別桌籌碼和兩家範圍也跟著賽制改變，所以不能把兩列 EV 的差額全算成這筆賞金。',
      ],chart:chart('走到 BTN 關門，跟注的 EV 減去蓋牌 EV',()=>['QJs','JTs'].flatMap(h=>[
        ['一般賽 '+h,gap(ordinary+'sq-BTN',h,'C','F')],['PKO '+h,gap(knockout+'sq-BTN',h,'C','F')],
      ]),'兩手同花連張都從蓋牌轉成跟注。圖裡的 GTOW EV 是各自這一手的錦標賽期望值，只比較同一列的跟和蓋。',null,ev,2)},
      {title:'有一張 K 的 KJo，為什麼反而蓋？',paragraphs:[
        '挑一手小盲在 PKO 會全推的 AKo。你拿 KJo，翻牌中 K 對方也中，還多一張 A 當踢腳。你拿 QJs，中了 Q 或 J 都有機會反超。這個對局單獨攤開，KJo 估計只有 26%，QJs 卻有 39%。',
        '換成對手拿 AQo，反而是 KJo 的兩張牌都比較有用。把所有對局放回去，QJs 和 KJo 各自拿掉衝突的組合後，小盲竟然都剩約 106 組。兩手擋掉的總量幾乎一樣，對餘下的牌，KJo 估計勝率約 33%，QJs 還有約 36%。',
        '同花連張也有下限。T9s 對這段牌的估計勝率約 34.4%，跟只比蓋多 0.00756 GTOW EV。再往下拿 98s，勝率估計還略高於三分之一，跟注卻已經虧了。這就是直接用籌碼賠率判斷會踩到的邊界。',
      ],chart:chart('固定 PKO 和小盲的 10bb，BTN 跟注比蓋牌多多少？',()=>['KJo','KQo','QJs','T9s','98s'].map(h=>
        [h,gap(knockout+'sq-BTN',h,'C','F')]),
        'KJo 變 KQo，或改成同花的 QJ，答案都會翻到跟注這邊。接全下已經不能再讓人棄牌，阻擋效果得跟留下的攤牌勝率一起看。',null,ev,2)},
      {title:'一樣能淘汰小盲，換 CO 拿 A7s 呢？',paragraphs:[
        '先留在 BTN。大盲和 CO 蓋了，你拿 A5s 全跟，A7s 卻幾乎全蓋。小盲會推的 A，大多從 A8 往上。A7 比 A5 多出來的兩級踢腳，沒多壓到幾手 A，A5 卻可以用兩張底牌一起湊成五高順。',
        '現在往前退一步，讓 CO 拿 A7s。大盲已蓋，底池同樣是 16bb，跟也要補 8bb。但 CO 後面還有 BTN，可以加到有效 20bb，讓 BTN 決定願不願意打光。BTN 若蓋，多推的 10bb 退回，CO 還是得跟小盲攤牌才能領賞金。',
        'CO 有 40bb，單獨輸給小盲還剩 30bb。如果 BTN 跟進來，CO 也有機會淘汰他，卻得額外承擔旁池的風險。兩個位置都能爭同一筆小盲賞金，能動用的籌碼和能趕走的人不一樣。',
      ],chart:chart('PKO 同一個底池，兩個位置各自跟或推相對於棄牌',()=>[
        ...['A5s','A7s'].map(h=>['BTN '+h+' 跟',gap(knockout+'sq-BTN',h,'C','F')]),
        ['CO A7s 跟',gap(knockout+'sq-CO','A7s','C','F')],['CO A7s 推',gap(knockout+'sq-CO','A7s','R20','F')],
      ],'下面兩列是 CO 還沒放棄的那一步。CO 拿 A7s，跟和推只差 0.00022 GTOW EV，比起背兩條路各幾成，先記住他還能再加注。',['call','call','call','jam'],ev,2)},
    ],
    rule:'先看最後出手的人能不能關門，贏了能不能淘汰對方。再把推牌範圍裡最常遇到的高牌攤開，自己中哪一張，才真的有機會反超？',
    transfer:'實戰看到小盲用 10bb 推，CO 已經先跟到 10bb，還能照剛才 QJs 的結論跟嗎？',
    resolution:'不能照搬。這時要多看 CO 願意跟的牌，還要考慮翻後跟他的旁池。剛才的解只追到 CO 蓋掉、BTN 跟了就能單挑攤牌，沒有用那筆單挑勝率替多人池下結論。',
  },
  {
    id:'third-pko-nines',title:'小盲擠壓到 7bb，為什麼大盲從推 A5s 改成推 99？',
    tags:['翻前','PKO','ICM','泡沫','Squeeze','Cold 4bet','BB','BTN','99','A5s'],
    focus:'99',thirdStudy:'third/11943/sq-BB/99/model/11617',
    nodeIds:[pko+'sq-BB',icm+'sq-BB',...smallSqueezes,'as30-SB-sq',
      pko+'CO-BTN','ai30-BTN',pko+'sq-CO','ai30-CO-sq',pko+'sq-BTN',icm+'sq-BTN'],
    intro:'千人賽剩 152 人。24bb 的 CO 開到 2bb，32bb 的 BTN 跟，36bb 的小盲加到 7bb。你坐大盲有 34bb，面前 13bb。一般賽拿 99 幾乎都蓋，A5s 卻常常推。換成累進賞金賽，兩手剛好對調。',
    question:'小盲比你多 2bb，推贏他也沒有賞金。那 99 究竟在爭什麼？',
    feedback:'如果 CO 和 BTN 都蓋，你跟小盲決勝，確實拿不到賞金。但在大盲決定的這一刻，兩個比你短的人還沒離開。另一個變化藏在小盲沒有直接推、只加到 7bb 的牌裡。',
    sections:[
      {title:'大盲整體沒有多推',paragraphs:[
        '你已經放了 1bb。這裡的解可以蓋、加到 14bb 或再放 33bb 全下。開池的人拿到第二次機會，後面還有平跟過和擠壓過的兩家。這跟前面只剩一個人加注、你跟了就能看翻牌差很多。',
        '大盲整體推牌率從一般賽的 4.8% 降到 PKO 的 4.1%。只看 99 卻是從幾乎不推到接近九成推。要在這麼窄的範圍塞進五組多的 99，原本拿來推的牌得讓出一些位置。',
        'A5s 讓出將近四組，A4s 也從約八成推降到約 3%。只記得這桌大盲推四、五個百分點，即使推的總量很接近，還是可能反覆拿錯牌。',
      ],chart:chart('固定面對 7bb，大盲拿到這手牌的全下率',()=>['99','A5s'].flatMap(h=>[
        ['一般賽 '+h,rate(icm+'sq-BB','R34',h)],['PKO '+h,rate(pko+'sq-BB','R34',h)],
      ]),'兩種賽制都是 CO 開、BTN 跟、小盲加到 7bb。同樣碼量的 ChipEV 解，小盲選的是 8bb，這次先不拿那個價格的大盲反應來比。','jam','%',2)},
      {title:'小盲的 TT、JJ 去了哪裡？',paragraphs:[
        '先看小盲。兩桌都蓋了約八成的牌，PKO 卻把更多牌直接推到有效 34bb。一般賽的 TT 約一半加到 7bb，JJ 約三分之一。換成 PKO，這兩手都超過 97% 直接推。現在你看到的是 7bb，得把這批直接推的牌扣掉。',
        '再往下看 88。一般賽的小盲約九成四只跟進去，到了 PKO 卻有六成多加到 7bb。大盲拿著 99，一面少遇到 TT、JJ，一面多遇到 88，對面口袋對落在自己上方還是下方，差別很大。',
        '但別直接說 7bb 就變弱了。QQ 到 AA 幾乎原封不動，兩桌都還有約 18 組。小盲選 7bb 的整段牌反而從約 113 組變成 81 組，最上面這三手占的比例還升高了。',
      ],chart:chart('大盲拿 99，小盲加到 7bb 的口袋對還剩多少？',pairs,
        '一般賽留下的 TT、JJ 比小口袋對多。PKO 反過來。圖中把 22 到 88 加總，增加最多的是 88，一手就有約 3.75 組。',null,' 組',2)},
      {title:'A5s 擋得住 AA，卻擋不住 88',paragraphs:[
        '拿 A5s 能讓 AA 從六組變三組，也會擋掉一部分 AK。可是 PKO 裡，AK 已經較少走到 7bb。一般賽拿一張 A 能從這個尺寸裡擋掉約 6.5 組 AA 和 AK，換成 PKO 剩下約 4.4 組。',
        '小盲多放進來的 88，對 99 來說是好消息，對 A5s 就不同了。把小於 99 的口袋對合起來單挑，99 能拿到約八成二的攤牌勝率，A5s 只有約三成四。A5s 倒是能擋住 55，可是這個尺寸裡的 55 連 0.01 組都不到。',
        '把其他牌也放回來看，兩手的估計勝率各自往不同方向移動。這還不能回答大盲推完有多常贏。會被你趕走的牌和願意跟到底的牌，對 99、A5s 的意義可能完全不同。',
      ],chart:chart('只對小盲目前加到 7bb 的範圍，估計單挑攤牌勝率',()=>['99','A5s'].flatMap(h=>
        smallSqueezes.map((id,i)=>[model[i+1]+' '+h,pct(range(id,h,'R7').eq)])),
        '扣掉和大盲底牌衝突的組合，按小盲選 7bb 的權重平均模擬勝率。這裡還沒有 CO、BTN 的牌，也沒用小盲接 34bb 的範圍。',null,'%',2)},
      {title:'三家都蓋，能不能拿賞金？',paragraphs:[
        '如果三家都蓋，你拿走 13bb，沒有人出局。假設只剩小盲跟，輸的可能是你全部的籌碼，小盲輸了卻還有 2bb。這兩種結果都不會讓你拿到他的賞金。',
        '如果是 CO 或 BTN 跟，你就有機會淘汰對方。CO 頭上的賞金折算約 3.97bb，BTN 約 4.76bb，要拿到哪一筆，都得有人真的跟進來打光，而且你要贏下能淘汰他的底池。不能一開始就把兩筆都加進 13bb。',
        '這裡有大盲三個選項的 EV，沒有三家遇到大盲推 34bb 的完整回應。從小盲的口袋對分布可以理解為什麼 99 變得有吸引力，卻算不出這個變化有幾成來自賞金。兩桌的獎金結構、桌外籌碼和前面三家的打法也都不同。',
      ],chart:chart('大盲推 34bb 的 EV 減去棄牌 EV',()=>['99','A5s'].flatMap(h=>[
        ['一般賽 '+h,gap(icm+'sq-BB',h,'R34','F')],['PKO '+h,gap(pko+'sq-BB',h,'R34','F')],
      ]),'每一列各自在解庫的錦標賽期望值單位下跟棄牌比。PKO 拿 99 加到 14bb 也比蓋牌好，但推又比加到 14bb 多 0.0738 GTOW EV。',null,ev,2)},
      {title:'讓大盲和 CO 都蓋，換 BTN 拿 99',paragraphs:[
        '這次大盲不推了，前面開池的 CO 也蓋了。BTN 只剩 36bb 的小盲一個對手，拿不到任何賞金。PKO 的 BTN 拿 99 還是有約 55% 推到 32bb，其餘跟注。只靠「能拿賞金所以推」解釋不了這條路。',
        '別忘了 BTN 剛才只跟 CO 的 2bb。一般賽的 99 約一半會平跟，六組留下約 3.1 組，遇到小盲加到 7bb、另外兩家蓋掉，這些 99 再拿約 14% 推，折成 0.45 組。PKO 一開始只平跟約 19%，剩下約 1.15 組，乘上 55% 才是 0.63 組。',
        'AQo 更明顯。PKO 的 BTN 走到這裡幾乎全推，可是面對 CO 那次，十二組 AQo 已經有超過十一組拿去 3bet 了。真正在這裡推的 AQo，還比只推一半的 99 少。',
      ],chart:chart('BTN 先平跟再推，折回原來各有幾組牌？',()=>['99','AQo'].flatMap(h=>[
        ['一般賽 '+h,handCombos(icm+'sq-BTN',h,'R32')],['PKO '+h,handCombos(pko+'sq-BTN',h,'R32')],
      ]),'每手只把 BTN 自己前一次的平跟比例與這次推的比例各算一次。小盲加注、另兩家蓋牌是指定條件，圖上沒有估計整條路實際發生的機率。',null,' 組',2)},
    ],
    rule:'有人擠壓，先把他直接推的牌和加小的牌分開。拿口袋對就數上下各剩幾組，拿帶 A 的牌就看這張 A 到底還能擋掉什麼。最後再確認，真的有人跟，你能淘汰哪一家？',
    transfer:'回到 PKO 的大盲。99 這麼常推，換成 JJ，是不是更應該直接推？',
    resolution:'JJ 約 73% 加到 14bb，只有約 27% 推。兩個選項差 0.00004 GTOW EV，混合比例也可能受收斂誤差影響。先把 99 和 A5s 的方向分清楚，再考慮 JJ 怎麼分尺寸。',
  },
];
