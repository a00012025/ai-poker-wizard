import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {riverData} from '../../river-study.js';
import {riverStats} from '../../river-display.js';
import {showdown} from './deep-family.js';
import {boards} from './small-depth-study.js';
import {count,equity,flow,portion,range,round,topPair} from './short-report-study.js';
import {middleLesson,versusBlind} from './middle-short-study.js';

const kings=['LJ','HJ'].map(p=>versusBlind(12,p,'king','ip'));
const low=['UTG+1','LJ'].map(p=>versusBlind(12,p,'run'));

// Use the matched pair for each separate seat, keeping its own turn order.
// The two comparisons below have the same physical boards at both tables.
function across(spots,read){
  return spots.flatMap(m=>boards(m).map(r=>[m.opener+' '+r.label,read(m,r)]));
}

const heartDraw=r=>r.category===0&&r.combo[1]==='h'&&r.combo[3]==='h';
const twoRanks=(r,board)=>r.category===0&&rankDraws(board,r.hand).next.length===2;
function draws(){
  const board=boards(kings[0])[0].board;
  const rows=range(kings[0],'BB',board);
  const open=r=>twoRanks(r,board);
  return [
    ['雙頭順',count(rows,open)],
    ['同花聽牌',count(rows,heartDraw)],
    ['兩種都有',count(rows,r=>open(r)&&heartDraw(r))],
    ['至少一種',count(rows,r=>open(r)||heartDraw(r))]
  ];
}

const hearts={board:'Kh9h8d7h',seats:['BB','HJ'],hands:[['JhTh'],['AsAd','AhAd','Ks8s','QdJc']],initial:'8h'};
function twos(turn){
  return {
    board:'5d4c3h'+turn,seats:['BB','UTG+1'],
    hands:[['2d2c'],['AcKc','Ac7c','AsAh','QcQh']],initial:turn==='2s'?'6c':'7s'
  };
}
const set=twos('2s'),straight=twos('6s');
function outcomes(spec){
  const {games}=riverData(spec);
  return games[0].map((r,i)=>{
    const [won,tied]=riverStats(r);
    return ['22 對 '+['AK','A7','AA','QQ'][i],round(100*(won+tied/2)/r.length)];
  });
}

export const shortDraws=[
  middleLesson('redraw',kings[0],'JTs',{
    also:kings.slice(1),
    title:'K98 上拿 J❤️T❤️，有多少張紅心真的能贏過 AA？',
    aim:'從大盲的強聽牌回推開池方，解釋多一張 9，為什麼連小注都少了',
    tags:['K98','K84','JTs','同花順','雙頭順','延續下注'],
    focusByNode:{'c12-LJ':'AA','c12-HJ':'AA'},
    lead:{board:'Kh9h8d',hero:'BB'},holding:'JhTh',
    intro:'12bb，LJ 開到 2bb，你在大盲拿 J❤️T❤️ 平跟。底池 5.5bb，兩邊都剩 10bb。翻牌 K❤️9❤️8🔷，雙頭順加同花聽牌。換成 K❤️8🔷4❤️，還有同花聽牌，雙頭順不見了。',
    question:'如果兩次都先過牌，你覺得 LJ 會在哪一張翻牌多打一點？',
    feedback:'把兩張牌面上大盲的 Kx 都列出來，頂對的比例幾乎一樣。差別要從還沒中對的牌裡面找。',
    sections:[
      {title:'平均權益比較高，怎麼少打了快三成？',paragraphs:[
        'LJ 在 K98 面對大盲過牌，有 63.32% 的權益，K84 是 62.64%。只用一個數字看哪一邊容易贏，你可能會覺得兩張牌面的策略應該很接近。',
        '實際上，K84 幾乎可以一直下注，K98 卻要過牌三次裡面的一次。這張圖上下兩組都站在 LJ 的位置，大盲已經過牌，才輪到 LJ 決定。',
        '一種可能是，9 讓大盲有更多兩對，LJ 害怕被加注。先從大盲的成牌開始數，看這個猜測能解釋到哪裡。'
      ],chart:chart('大盲過牌後，LJ 的平均權益和下注頻率',()=>[
        ...boards(kings[0]).map(r=>['權益 '+r.label,r.eq]),
        ...boards(kings[0]).map(r=>['下注 '+r.label,r.bet])
      ],'平均權益還略高一點，下注頻率卻少了 28.91%。',[null,null,'raise','raise'],'%',2)},
      {title:'兩張牌面的大盲各有多少頂對？',paragraphs:[
        '把大盲翻前會平跟的牌攤開來，照每手牌平跟的頻率加權，再扣掉公共牌。K9 在 K98 已經變成兩對，K4 在 K84 也一樣。先把這些牌移開，只算一對 K。',
        '對 LJ，大盲的頂對在兩邊都接近 16%。兩對以上確實在 K98 多一點，大約 4.48%，另一邊是 3.84%。兩對的增加值得注意，頂對的比例卻幾乎沒有動。',
        '把 LJ 換成 HJ，再做一次。這次大盲翻前拿 KQo 只有四分之一左右會跟，不像對 LJ 全部跟注。可是這兩張牌面放在一起，大盲仍然各有 16% 左右的頂對。'
      ],chart:chart('換一個開池位置，再數大盲平跟範圍裡有多少頂對',()=>across(kings,(m,{board})=>
        portion(range(m,'BB',board),r=>topPair(r,board))),
        '這一步還沒篩大盲在翻牌會過哪些牌。每一列先看平跟進來的牌怎麼碰到公共牌。',null,'%',2)},
      {title:'剛才沒算到的 JT、T7 和 76',paragraphs:[
        '仍然看 LJ 開池那一桌。K98 上，JT 可以靠 Q 或 7 成順，T7 等 J 或 6，76 等 T 或 5。大盲平跟了十六組 JT、四組同花 T7、十六組 76。大盲還有三十六組沒中對、一張牌就有兩種點數能做成順子的牌。',
        '再看兩張紅心的手牌，只算目前還沒配到對子的，約 41 組。兩個數字能不能直接相加？你拿的 J❤️T❤️ 就被算了兩次。一起重複的還有 T❤️7❤️ 和 7❤️6❤️。',
        '所以這兩類高牌加起來，實際約七十四組。換成 K84，還有將近四十二組沒有對子的同花聽牌，但雙頭順整段消失了。'
      ],chart:chart('LJ 開池，大盲在 K❤️9❤️8🔷 上有幾組強聽牌？',draws,
        '這次只算沒中對的牌。兩種都有的三組，合併時要扣掉一次。',null,' 組',2)},
      {title:'如果連一對都沒有，能不能拿來繼續？',paragraphs:[
        '先把至少一對的牌放進來，再加上剛才那兩類沒中對的聽牌。同一手同時有兩種聽牌，只算一遍。這樣做是想找出大盲有多少牌已經能攤牌，或者遇到下注還有機會追一手很強的牌。',
        '對 LJ，這一段在 K98 比 K84 多約 7%。換成 HJ，差距接近 9%。還沒有算卡順、兩張高牌，也沒有假設所有一對都要跟。',
        '因此，這張圖不能當作大盲的防守頻率。它回答的是另一個問題。LJ 拿一手沒中對的牌花一點籌碼偷池時，有多少原本會被當成空氣的手牌，現在其實很有能力跟注甚至加注？'
      ],chart:chart('大盲至少一對，或有上述任一種聽牌的比例',()=>across(kings,(m,{board})=>
        portion(range(m,'BB',board),r=>r.category>0||heartDraw(r)||twoRanks(r,board))),
        '兩個位置都出現一樣的變化。這些牌有機會繼續，不等於它們會採用相同的打法。',null,'%',2)},
      {title:'拿 J❤️T❤️ 對 AA，翻牌誰領先？',paragraphs:[
        '假如對手拿 A♠️A🔷，你有九張紅心能做同花，四張 Q 加四張 7 能做順。Q❤️ 和 7❤️ 各數了兩次，扣掉之後，有十五張牌能在轉牌直接做成順子或同花。',
        '發完 990 種轉河組合，J❤️T❤️ 對這手 AA 反而有 56% 多的權益。換成 K84 就不到四成。就算同樣有一張 K 和兩張紅心，願意跟注多少籌碼追另一張，差別已經很大。',
        '再把對手換成 HJ，固定在 K98，轉牌發 7❤️。現在我們已經有同花。先在下方選 A❤️A🔷，試著把河牌從 6❤️ 換成 8❤️。對方兩次都能組成 A high 同花，贏的人卻不同。'
      ],chart:chart('固定大盲拿 J❤️T❤️，對手的 AA 有沒有紅心？',()=>[
        ...boards(kings[0]).map(r=>['沒紅心 '+r.label,showdown(r.board,'JhTh','AsAd')]),
        ...boards(kings[0]).map(r=>['有紅心 '+r.label,showdown(r.board,'JhTh','AhAd')])
      ],'K98 多了八張可以成順的牌，和同花聽牌合起來要先扣重複的兩張。',null,'%',2),riverStudy:hearts},
      {title:'河牌第四張紅心，為什麼還有兩張不怕？',paragraphs:[
        '公共牌 K❤️9❤️8🔷7❤️。你拿 J❤️T❤️，對方有 A❤️。扣掉看得到的六張紅心，剩七張。發出 2❤️ 到 6❤️ 的任何一張，對手都能贏。',
        '但 8❤️ 能把你手裡的 JT 接上 987 做成同花順，Q❤️ 則用 KQJT9 這五張。這兩張都把對手的 A high 同花壓在下面。所以對 A❤️A🔷，四十四張河牌裡只有五張會輸。',
        '剛才只看對面有 AA 的情況。回到翻牌，把 LJ 和 HJ 各自開池的完整範圍放回去，扣掉底牌和公共牌再加權，J❤️T❤️ 在 K98 對兩家都有約 58% 的權益。要是沒有那張 9，就只剩四成多。'
      ],chart:chart('回到翻牌，大盲 J❤️T❤️ 對各自整個開池範圍的攤牌權益',()=>across(kings,(m,{board})=>
        equity(m,m.opener,board,'JhTh')),
        '同一手聽牌，換一張公共牌可以從需要追過去，變成攤牌時反而有優勢。',null,'%',2)},
      {title:'回頭找 LJ 少掉的那些下注',paragraphs:[
        'LJ 在 K84 下 40% 底池以內的頻率有 94.15%，到了 K98 只剩約 66%。原本小注就能爭取的底池，現在更容易撞到有能力繼續的牌。尤其打出去又遇到加注，手上的高牌還得考慮放棄原本免費看轉牌的機會。',
        '換成 HJ 開，兩張牌面的小注頻率差了將近 40%。兩邊翻前範圍不同，到了這裡仍然看得到同一個方向。不過大盲的兩對、開池方自己的聽牌也一起在變，不能把少掉的下注全歸到 JT。',
        '實戰要想像兩邊的牌怎麼碰到翻牌，可以先列出那幾種不同花也會跟進來的連張。像這次 JTo 和 76o 就有二十四組，遠比單獨找一手紅心 JT 更能看出範圍的變化。'
      ],chart:chart('大盲過牌後，開池方用 40% 底池以內的尺寸下多少？',()=>across(kings,(m,r)=>r.small),
        '兩家面對的底池都相同。K98 上能便宜打一次的機會少了，剩下哪些組合適合過牌，還要看每手被加注的代價。','raise','%',2)}
    ],
    transfer:'在河牌圖裡把 HJ 的牌換成 K♠️8♠️。河牌同樣配對 8，8☘️ 和 8❤️ 會怎樣？',
    resolution:'8☘️ 讓對手拿到三張 8 帶一對 K 的葫蘆，8❤️ 卻同時幫大盲做成同花順。同樣是公共牌配對，花色會讓其中一張原本能反超的牌失效。',
    rule:'看小注會讓大盲哪些牌棄牌，先把沒中對的牌分成幾群。拿走雙頭順和同花聽牌，剩下的高牌才是下一步要研究的對象。'
  }),
  middleLesson('twos',low[0],'22',{
    also:low.slice(1),
    title:'一對 2 翻到 543，轉牌中暗三條怎麼反而輸給 AK？',
    aim:'把原本的高牌換成有卡順的高牌，一張一張看哪些 outs 還能贏',
    tags:['654','543','22','暗三條','A7s','輪子順','卡順','河牌'],
    focusByNode:{'c12-UTG+1':'AKs','c12-LJ':'A7s'},
    lead:{board:'5d4c3h',hero:'BB'},holding:'2d2c',
    intro:'12bb，UTG+1 開到 2bb，大盲拿 2🔷2☘️ 跟注。翻出 5🔷4☘️3❤️。你還有一對，還能靠 A 或 6 連成順子。假如對方剛好是 A☘️K☘️，你最想看見的轉牌會是剩下那兩張 2 嗎？',
    question:'轉牌來 2♠️ 或 6♠️，兩次你的手牌都變強。對方哪一手牌會比你進步得更多？',
    feedback:'先回到大盲還沒決定要不要領打的時候，看這張 3 同時給了對方多少手牌新的機會。',
    sections:[
      {title:'大盲拿到一樣的 22，先換一張翻牌',paragraphs:[
        '把 5🔷4☘️3❤️ 的 3❤️ 換成 6❤️，得到 6❤️5🔷4☘️。一樣是三連張、三種花色，兩桌也都只有兩家進來，底池同樣 5.5bb。',
        'UTG+1 開池，大盲在 654 有六分之一左右會先下注。換成 543 就剩不到 6%。假設是 LJ 開池，大盲在前一張翻牌會打得更多，但是換成 543，領打頻率一樣降到原本的三分之一左右。',
        '兩次大盲的 22 都是全部跟注。這張圖看的是大盲所有平跟的牌一起怎麼打。要了解為什麼 543 不一樣，先拿對手的 AK 走一遍。'
      ],chart:chart('每百次大盲平跟後看到這張翻牌，自己先打多少？',()=>across(low,(m,r)=>r.bet),
        '開池位置往後移，頻率會變。把 6 換成 3，兩次變化的方向一樣。','raise','%',2)},
      {title:'AK 兩次都沒中對，卻多聽到一種點數',paragraphs:[
        'UTG+1 的 AKs 全部開到 2bb。翻牌 654，AK 只能拿 A 當高牌。轉牌單獨出一張 2，牌面變 6542，還是少了一張 3 才能做順。',
        '換成 543，桌上已經有三張能接 A 的牌，轉牌只要再來一張 2 就有 A2345。這個變化除了 AK，也發生在 AQ、AT、A9，甚至原本已經領先的 AA 上。',
        '把兩家開池的範圍分開數，扣掉翻牌，看看哪些帶 A 的手牌只差一張 2 就能成順。543 上兩桌都接近 45%。654 對 LJ 還有一點，因為他開池的範圍裡還有 A3s。'
      ],chart:chart('開池方手上有 A，又能靠轉牌 2 做成順子的比例',()=>across(low,(m,{board})=>
        portion(range(m,m.opener,board),r=>r.hand.includes('A')&&rankDraws(board,r.hand).next.includes('2'))),
        '654 上拿 A3 等 2，能用 23456 組成六高順。543 上的 AK 則靠 A 自己接出五高順。',null,'%',2)},
      {title:'大盲自己拿了兩張 2，對手少了多少機會？',paragraphs:[
        '大盲拿 22，UTG+1 那一大段想補 2 的牌就少了兩張能用。原本四張 2，現在只剩兩張。有趣的是，剩下的這兩張又正好是讓你變成暗三條的牌。不能因為你也會進步，就把它們都算成自己的 outs。',
        '比較大盲這手 2🔷2☘️ 在兩張翻牌的攤牌權益。固定 UTG+1 開池的範圍，從 654 換成 543，22 反而多贏 9%。換 LJ 也一樣。原因之一是 654 上你要等 3，543 上卻同時可以等 A 和 6。',
        '這裡的勝率是扣掉對手不可能拿到的牌，再讓每一組合法手牌都發完兩張的試算。接下來固定 UTG+1 的牌，才能逐張判斷，補到什麼牌是誰在得利。'
      ],chart:chart('2🔷2☘️ 對整個開池範圍的攤牌權益',()=>across(low,(m,{board})=>
        equity(m,m.opener,board,'2d2c')),
        '手上這一組 22 多了機會，整個大盲範圍卻少了領打。這兩件事情可以同時發生。',null,'%',2)},
      {title:'轉牌發 2♠️，暗三條需要再追一次',paragraphs:[
        '現在公共牌是 5🔷4☘️3❤️2♠️。對 A☘️K☘️，對方已經用那張 A 做成順子。要把整個底池贏下來，你能用的是最後一張 2，還有能配對 5、4 或 3 的九張牌。一張補四條，九張補葫蘆，共十張。',
        '能平分的牌有幾張？河牌四張 6 會讓桌面形成六高順，還有三張 A 會讓桌面形成五高順。十張贏、七張平，平分算一半，最後是 13.5 ÷ 44，約 31% 權益。',
        '把對手換成 A☘️7☘️。河牌發 6，對方的 7 可以組成 34567，那四張原本能平分的牌就都輸了。再換成 QQ，這次對手根本沒有 A，暗三條現在還是領先的。'
      ],chart:chart('543 轉 2♠️，大盲的暗三條能拿多少？',()=>outcomes(set),
        '同樣都是一對 2 補成三條。對手換成 QQ，能贏和必須追的角色對調了。',null,'%',2),riverStudy:set},
      {title:'轉牌改成 6♠️，現在要看的是對面的踢腳',paragraphs:[
        '換成 5🔷4☘️3❤️6♠️。你拿一張 2 湊成 23456。A☘️K☘️ 沒有 7，也沒有 2。河牌發 7，或者發剩下的任一張 2，只能跟你平分。其他三十八張都是你贏。',
        '假如對手拿 A☘️7☘️，翻牌時看起來也是 A high，現在他卻有七高順。只剩三張 7 能把七高順放到桌面上，讓你平分。就算河牌再來 2，對手也會把桌面最小的 2 換成手上那張 7。',
        '翻前 UTG+1 拿這兩手同花 A 都開 2bb，LJ 的 A7s 卻只有約一半這樣開。換位置的時候先確認那幾組 7 還在不在，才知道剛才看到的反例會遇到多少次。'
      ],chart:chart('543 轉 6♠️，大盲拿六高順能拿多少？',()=>outcomes(straight),
        '對 AK 再差都能平分，對 A7 再好也只能平分。把河牌換成 7、2 和 A 各試一次。',null,'%',2),riverStudy:straight},
      {title:'再回到翻牌，大盲為什麼不急著先打？',paragraphs:[
        '對手拿 AK，翻出 654，轉牌補出一張 2 可以讓大盲的 22 成為暗三條。換到 543，同一張 2 讓整段帶 A 的牌都有機會做順。假設你想用小注讓兩張高牌棄牌，現在對方多了卡順，還會不會像原本一樣常棄牌？',
        '另外在 543，大盲自己的 76、A2、62s 也能成順。這些強牌可以留在過牌裡，讓還想爭取底池的 A high 或超對先下注。牌局走到這裡，後手還有 10bb，接近兩個底池，有牌力也還有加注的空間。',
        '所以最後回到實際報表，先扣掉大盲領打的次數，再乘上開池方面對過牌的下注頻率。543 上，開池方更常先下注。至於這一注裡面有多少 AK，光看整個範圍的結果還不知道。'
      ],chart:chart('從每一百次看到這張翻牌算起，開池方先下注幾次？',()=>across(low,(m,r)=>flow(m,r).second),
        '大盲先打的機會少了，另一邊先下注的機會卻增加了。這張圖保留了兩家的先後順序。','raise',' 次',2)}
    ],
    transfer:'543 轉 2♠️，你拿 22，對手拿 AA。能平分的河牌還是七張嗎？',
    resolution:'只剩六張。AA 比 AK 多佔了一張 A。四張 6 都能讓桌面湊出六高順，但可以讓桌面湊出五高順的 A 只剩兩張。',
    rule:'看到一張讓自己補成三條或順子的牌，先替對手把最好的五張也排一次。把補到就贏、只能平分、補到卻輸的牌分開數。'
  })
];
