import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handEV} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {rankDraws} from '../../postcombo.js';
import {rate} from '../../third-weights.js';
import {boards} from './small-depth-study.js';
import {caller,count,equity,opening,portion,range,round,sizes,versus} from './short-report-study.js';
import {middleLesson,versusBlind} from './middle-short-study.js';

const table=d=>['UTG+1','LJ','HJ'].map(p=>versusBlind(d,p,'small','ip'));
const [early,lojack,hijack]=table(14);
const reply=m=>'br-'+caller(m)+'-RAI';
const against=m=>opposition(nodes[reply(m)],'22');
const pair=r=>r.name.length===2;
const mass=rows=>rows.reduce((s,r)=>s+r.w,0);
function calledEquity(){
  const cards=against(hijack)[1].kept;
  return ['口袋對','非口袋對'].map((label,i)=>{
    const rows=cards.filter(r=>pair(r)===(i===0));
    return [label,round(100*rows.reduce((s,r)=>s+r.w*r.eq,0)/mass(rows))];
  });
}

const low=versusBlind(14,'HJ','gap1','ip');
const both=(m,label,read)=>boards(m).map(r=>[label+' '+r.label,read(r)]);
const seats=(m,read)=>['BB',m.opener].flatMap(seat=>both(m,seat,r=>read(range(m,seat,r.board))));
function doubleDraws(){
  const board=boards(low)[1].board;
  const pairs=range(low,'BB',board).filter(r=>r.category===0&&rankDraws(board,r.hand).next.length===2);
  return ['3','76','86'].map(h=>[h==='3'?'手裡有 3':h,count(pairs,r=>r.hand.includes(h))]);
}

const sixHigh={
  board:'5h4d2c3d',seats:['BB','HJ'],hands:[['8s6s'],['AcKc','Ad6d','Ac6c','5c5d']],initial:'7d'
};

export const shortLows=[
  middleLesson('set',early,'22',{
    also:[lojack,hijack,...table(12)],extra:table(14).map(reply),
    tags:['22','77','99','反推','暗三條','932','732'],
    focusByNode:Object.fromEntries([
      ...table(14).map(m=>[reply(m),'99']),
      ...[...table(14),...table(12)].map(m=>[opening(m),'77'])
    ]),
    title:'大盲拿 22 對 HJ，從 12bb 到 14bb，為什麼反而全部直接推了？',
    aim:'分開算對方棄牌、跟注全下和平跟看翻牌的價值，再找出換開池位置後消失的三組暗三條',
    holding:'2s2d',
    intro:'8 人桌，棄牌到 HJ。他加到 2bb，只有你在大盲還沒行動。你拿 2♠️2🔷，只要再補 1bb。既然只要補 1bb 就能看翻牌、等一張 2，什麼情況下會更想現在就推？',
    question:'每人 12bb 時，大盲這手牌都跟。每人多給 2bb，對 HJ 變成都推。把開池的人往前移到 LJ、UTG+1，結果還會一樣嗎？',
    feedback:'先固定開池大小。把籌碼和對手的位置分開換，就能看見 22 從平跟移到全下的界線。',
    sections:[
      {title:'同樣多了 2bb，只有一桌換了打法',paragraphs:[
        '這裡都只看有人加到 2bb，後面棄牌到大盲。開池方拿去直接全下的部分，已經從這手牌移掉了。',
        '12bb 拿 22 遇到這三家都平跟。14bb 遇到 UTG+1、LJ 還是跟，只有遇到 HJ 才全部推。每次拿到 22 都可以選擇棄牌，不過這六個情境裡都沒有棄牌。',
        '假如翻牌真的發出一張 2，剩下的三張 2 可以湊出三組底牌。在 14bb 對 HJ 那桌，這三組就算花色都合法，翻前也已經推完了。'
      ],chart:chart('大盲拿到 22，有多少會平跟到翻牌？',()=>[12,14].flatMap(d=>
        table(d).map(m=>[d+'bb '+m.opener,rate(caller(m),'C','22')])),
      '圖中每列都只看大盲拿到 22 的時候。平跟以外，這裡剩下的都是全下。','call','%',2)},
      {title:'對 LJ 都跟，到底比推多賺多少？',paragraphs:[
        '從大盲輪到你開始算，現在棄牌就記成零。UTG+1 開池，平跟有 0.644bb 的 EV。全下也能賺 0.590bb。選平跟，是因為可以再多賺 0.054bb。',
        '換成 LJ，平跟只少賺 0.003bb，推卻多賺 0.050bb。兩邊加起來，原本平跟的優勢就只剩 0.001bb。這種差距可能落在收斂或顯示精度的誤差裡。',
        '到了 HJ，平跟還有 0.610bb，推已經到 0.697bb。從 UTG+1 換到 HJ，兩個選擇相差的幅度變了 0.141bb。其中 0.107bb 來自全下變得更好，另外 0.034bb 來自平跟少賺。'
      ],chart:chart('固定 14bb，大盲拿 22 各能賺多少？',()=>table(14).flatMap(m=>[
        [m.opener+' 平跟',handEV(caller(m),'22','C')],[m.opener+' 全下',handEV(caller(m),'22','RAI')]
      ]),'要看哪一個選擇追上另一個，兩條都得追蹤。',['call','jam','call','jam','call','jam'],'bb',2)},
      {title:'HJ 比 LJ 更常棄牌嗎？',paragraphs:[
        '如果猜測越後位開池，越多牌遇到全下只能放棄，就可以先檢查這一點。拿三家的開池組合，分別乘上面對大盲全下時的棄牌、跟注比例。手上已經有兩張 2，跟這兩張衝突的組合要扣掉。',
        '用這個方法估，UTG+1 會棄牌近 52%，LJ 和 HJ 都在 53% 左右。後兩家的差距很小，光看棄牌率很難說明為什麼對 HJ 推比跟多賺將近 0.09bb。',
        '再往下看，每次真的被跟注，22 對 HJ 的權益高了一點。全下被跟注後總底池是 29.5bb。即使只多 0.7% 的權益，被跟注的那次就多分到約 0.21bb。還要乘上被跟注的機會，才是它在整手牌裡的貢獻。'
      ],chart:chart('大盲拿 22 全下，對手會棄牌多少？跟注後 22 能分到多少？',()=>[
        ...table(14).map(m=>[m.opener+' 棄牌',round(100*against(m)[0].share)]),
        ...table(14).map(m=>['對 '+m.opener+' 權益',round(100*against(m)[1].eq)])
      ],'下半部只算有跟注全下的牌。這裡用手牌表重算，沒有還原前面玩家棄牌的影響，完整 EV 看上一張圖。',null,'%',2)},
      {title:'被跟注的時候，最不想看到哪一類？',paragraphs:[
        '把跟注全下的牌分兩堆。一堆是口袋對，另一堆是兩張不同點數。你拿 22，三桌的第一堆全部都比你大。拿兩張 2 沒有擋住任何一組 99 到 AA。',
        '這六手口袋對每手六組，三桌都留下三十六組跟注全下。算進 88 以下混合開到 2bb 再跟的部分，對 LJ 會遇到約 42 組口袋對，對 HJ 約 41 組。'
      ],chart:chart('只看跟了全下的組合，較大的口袋對佔多少？',()=>table(14).map(m=>{
        const c=against(m)[1];
        return [m.opener,round(100*mass(c.kept.filter(pair))/c.weight)];
      }),'HJ 還會有一些 A7s、A9o 開到 2bb 再跟。這些組合加進來，口袋對所佔的比例就下降了。',null,'%',1)},
      {title:'同樣有人跟，兩種對手相差三成多',paragraphs:[
        'HJ 拿口袋對跟注時，22 平均只有約 18% 的權益。換成其他牌跟注時，平均還能分一半左右。兩種情況都失去了直接收下底池的機會，攤牌的處境差很多。',
        '所以在實戰中，如果看到有人拿 A7s 跟注全下，不需要馬上把 22 從推的範圍刪掉。要問他是拿 A7s 取代某些口袋對，還是原本會棄牌的 A7s 也多跟進來。前者是換掉一種對手，後者連你直接收下底池的次數都變了。'
      ],chart:chart('對 HJ，把 22 的攤牌權益分開看',calledEquity,
        '各自按跟注全下組合數加權。第二類有 AK，也有 A7s，個別牌的勝率仍然不同。',null,'%',1)},
      {title:'回到平跟的那桌，翻牌真的中了 2',paragraphs:[
        '現在是 UTG+1 開到 2bb，你跟。翻牌 9🔷3❤️2❤️。把你自己的兩張牌蓋回去，先數大盲整個平跟範圍。22、33 各三組，99 翻前都推了。',
        '換成 7🔷3❤️2❤️。大盲的 77 也都先推了，所以暗三條一樣有六組。開池方就不同了。UTG+1 的 99 全部開到 2bb，77 卻有 63% 直接全下。翻牌發出一張 7，剩下三組再乘 37%，只剩 1.11 組頂暗三條。'
      ],chart:chart('先移掉公共牌，兩家在翻牌各有幾組暗三條？',()=>seats(early,rows=>count(rows,r=>r.category===3)),
        '大盲兩次都有 22 和 33。UTG+1 的暗三條全靠最高那張。',null,' 組',1)},
      {title:'一對 2 接下來能等到人下注嗎？',paragraphs:[
        '把 2♠️2🔷 翻回來。對手用翻前開到 2bb 的範圍直接攤牌，兩張翻牌你都能分到九成左右。但假如你先過牌，UTG+1 在 932 幾乎一定下注，在 732 就有三成左右也會過牌。',
        '所以即使都是底暗三條，打算過牌加注之前，還要看有幾次等得到那一注。這是看對方整個範圍時先抓的方向。真的拿著兩張 2，能擋到哪些下注、自己會不會先打，仍然要另外看。'
      ],chart:chart('大盲的 22 有多強？大盲過牌後，UTG+1 多常下注？',()=>[
        ...both(early,'22 權益',r=>equity(early,'UTG+1',r.board,'2s2d')),
        ...both(early,'對手下注',r=>r.bet)
      ],'上面固定大盲兩張底牌，下面是大盲過牌後的整體報表。',[null,null,'raise','raise'],'%',1)}
    ],
    transfer:'同樣 14bb，HJ 開池，你發現對方在大盲拿 22 都只跟。之後翻牌看到一張 2，要怎麼改？',
    resolution:'原本拿 22 直接全下，現在卻有三組跟進來，在這裡中暗三條。再確認 33、44 是不是也改跟了。光看到一手 22，還不能把所有小對都放回去。',
    rule:'先比直接全下和平跟各能賺多少。全下要分對方棄牌或跟注，平跟則要回頭看哪些組合真的能等到翻牌。'
  }),

  middleLesson('wheel',low,'86s',{
    tags:['86s','A3o','53o','雙卡順','A42','542'],
    focusByNode:{[opening(low)]:'AKs'},
    title:'大盲都有十六組順子，為什麼 HJ 在 A42 幾乎全打，542 只打一半？',
    aim:'先把順子數清楚，接著比較雙方沒成對的牌，最後拿 86s 追到轉牌',
    lead:{board:'Ah4d2c',hero:'BB'},holding:'8s6s',
    intro:'8 人桌，每人 14bb。HJ 開到 2bb，後面都棄牌，輪到你在大盲拿 8♠️6♠️ 跟。翻牌 A❤️4🔷2☘️。假如你過牌，對手大概會怎麼打？把 A 換成 5，你這手還是八高，對手的決定卻變了。',
    question:'兩張翻牌上，只有大盲能在這條線拿到順子。這個優勢能解釋 HJ 少打 40% 以上嗎？',
    feedback:'從 53、63 和 A3 開始數。數完再往下看，大盲的八高能靠哪些轉牌追過去。',
    sections:[
      {title:'同樣有權益優勢，下注頻率差了一倍左右',paragraphs:[
        '先比較 A❤️4🔷2☘️ 和 5❤️4🔷2☘️。兩張都是彩虹面，都有 4 和 2。大盲在 A42 幾乎沒有先打，542 上也只先打約 3%。',
        '大盲過牌後，HJ 的權益從六成六降到五成七，還是領先。下注頻率卻從幾乎全部降到約一半。直覺上，542 比較容易讓大盲平跟進來的低張中牌。先看多了幾組順子，再去找比順子小、卻也願意繼續的牌。'
      ],chart:chart('大盲過牌後，HJ 多常下注？能分多少底池？',()=>[
        ...both(low,'下注',r=>r.bet),...both(low,'權益',r=>r.eq)
      ],'權益比較直接攤牌時的平均份額。下注頻率還取決於對手會用哪些牌跟注、加注或棄牌。',['raise','raise',null,null],'%',1)},
      {title:'A42 只有一種順子，542 有兩種',paragraphs:[
        'A42 要有 53 才是順子。大盲的 53s 和 53o 都跟，四組同花加十二組不同花，一共十六組。',
        '542 要分開算。63s 四組都跟，63o 十二組全部棄牌。另一種是 A3。A3s 翻前全部直接推，A3o 卻有 99% 平跟。十二組乘 99%，加上剛才的四組，得到 15.88 組。',
        '再看 HJ，這三手都沒有開到 2bb。兩張翻牌都是大盲獨有順子。不過 542 上 A3 還會輸給 63，真正最大的順子只剩四組。'
      ],chart:chart('只移除公共牌，翻前走到這裡的順子有幾組？',()=>seats(low,rows=>count(rows,r=>r.category===4)),
        '多一種順子，組合數卻少了 0.12 組。翻前價格決定能留下哪些花色。',null,' 組',2)},
      {title:'差最多的地方，反而是 HJ 沒成對的牌',paragraphs:[
        '把兩家的手牌分開，按開到 2bb、平跟的頻率換成組合數，扣掉公共牌。各自看自己有幾成連一對都沒有，也還沒成順。',
        '大盲兩次都在七成左右。HJ 從四成五變成七成三。原因很好找，HJ 那些翻前用來開池的 A，在 A42 都至少有頂對。換成 542，像 AK、AQ、AJ 一次全變成 A high。'
      ],chart:chart('翻牌只有高牌的組合，各佔自己範圍多少？',()=>['HJ','BB'].flatMap(seat=>
        both(low,seat,r=>portion(range(low,seat,r.board),x=>x.category===0))),'看的是過牌之前。七成高牌裡還包括很多聽牌，不能整批當成會棄牌的牌。',null,'%',1)},
      {title:'是每一手強牌都怕這張 5 嗎？',paragraphs:[
        '拿 A☘️K☘️ 試一次。對大盲翻前平跟的牌，扣掉手牌和公共牌，讓每一組都跑完轉河牌。AK 在 A42 能分八成七，換到 542 只剩六成一左右。',
        '再拿 Q🔷Q☘️ 做一樣的事。A42 上怕 A，到了 542 雖然變成超對，大盲卻有更多能追上來的低張。兩次直接攤牌，QQ 分到的底池份額只差不到 0.5%。',
        '同一張 5，讓一大批 A high 少拿很多，對 QQ 的影響卻很小。只說這張牌面對整個開池範圍不利，還看不出該從哪些牌開始調整。'
      ],chart:chart('HJ 固定拿這兩張牌，對大盲平跟範圍的權益',()=>versus(low,'BB',[['AK','AcKc'],['QQ','QdQc']]),
        '用翻前範圍當共同起點，先不猜大盲過牌以後留下哪些牌。',null,'%',2)},
      {title:'回到大盲手上的 86，哪兩張牌會成順？',paragraphs:[
        '在 542，先找大盲還沒成對，轉牌卻有兩個點數可以成順的牌。手上有 3 的那批，補 A 或 6 都可以。76 可以補 3 或 8。這兩種都能排出連續四張。',
        '再看 86。把 2、4、5、6、8 排開，3 夾在 2 和 4 中間，7 夾在 6 和 8 中間。兩段各缺一張，這種聽牌叫雙卡順。雖然排不出連續四張，仍然有八張轉牌可以成順。'
      ],chart:chart('542 上，還沒成對又有兩個點數能成順的大盲組合',doubleDraws,
        '三類一共八十四組。A42 上同樣條件一組都沒有。',null,' 組',1)},
      {title:'3 和 7 都能成順，成的順子一樣大嗎？',paragraphs:[
        '原本在 A42，拿 8♠️6♠️ 就算補一張 3 也還沒成順。換成 542，轉牌補 7 就成八高順，補 3🔷 則是六高順。對手拿 A☘️K☘️ 也成順，卻只有五高。河牌再來一張 6，大家用公共牌才會平分。',
        '如果對手拿 A☘️6☘️，兩邊現在同樣六高順。你還多一張 8，四張 7 都可以獨贏。換成 A🔷6🔷，對手同時在聽同花。你最想看到的 7🔷 反而會讓你輸掉整個底池。',
        '回到翻牌，把這些轉河牌的可能性都算進去。86 在兩張牌面上的權益，差距比原本就聽一張 5 的 73 還大。'
      ],chart:chart('大盲拿八高或七高，對 HJ 開到 2bb 的牌能分到多少？',()=>versus(low,'HJ',[['73','7s3s'],['86','8s6s']]),
        '下方固定轉牌 3🔷，換兩種 A6，再把河牌從 7☘️ 換成 7🔷。',null,'%',2),riverStudy:sixHigh},
      {title:'這次先少了下注，還是先換了尺寸？',paragraphs:[
        '回頭把 HJ 的下注拆成 40% 底池以內和超過 40% 底池。A42 上兩種各接近一半。542 上兩種都掉到約四分之一。',
        '也就是說，換成 542，假如 HJ 真的打了，兩種尺寸在下注裡的比例還是接近一比一。差最多的是過牌變多了。自己許多頂對變成 A high，對方八高的 86 也有機會追成順。拿小注去打這一段，能直接收走底池的機會得重新評估。'
      ],chart:chart('大盲過牌一百次，HJ 各有多少次選這類下注？',()=>sizes(low,'A42','542'),
        '兩種尺寸都以輪到 HJ 的全部決定為分母。報表沒有拆到 86 本身面對小注怎麼回應。','raise','%',1)}
    ],
    transfer:'如果實戰的大盲拿 63o 也全部跟，這兩張翻牌哪一張要先重算？',
    resolution:'542 多了十二組最大的順子。A42 上的 63o 還得等一張 5，沒有多出順子。同樣多跟十二組，影響的是不同層次的牌力。',
    rule:'最大牌數完，接著數一對、沒成對和能靠下一張追上來的牌。兩家各算一次，才看得出差別出在哪裡。'
  })
];
