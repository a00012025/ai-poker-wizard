import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {showdown} from './deep-family.js';
import {boards} from './small-depth-study.js';
import {count,equity,flow,opening,portion,range,topPair} from './short-report-study.js';
import {middleLesson,versusBlind} from './middle-short-study.js';

const [early,lj,hj]=['UTG+1','LJ','HJ'].map(p=>versusBlind(17,p,'gap2'));
const shorter=versusBlind(14,'LJ','gap2');
const [hearts,late]=['LJ','HJ'].map(p=>versusBlind(17,p,'mono','ip'));

// Each of these three families has a representative with the same 7h6d.
// Changing family here must not change the seat or the bet being compared.
const ascending=m=>['small','gap2','gap1'].map(family=>boards({...m,family})[0]);
const series=(rows,label,read)=>rows.map(r=>[label+' '+r.label,read(r)]);
const three=(label,read)=>series(ascending(lj),label,read);
const strong=r=>r.category>=2;
function fractions(rows,keep){
  return ['BB','LJ'].flatMap(seat=>series(rows,seat,r=>portion(range(lj,seat,r.board),x=>keep(x,r.board))));
}
const upperPair='7s6s';

function textures(){
  const rainbow={...lj,family:'gap1'};
  const pick=(m,row,label)=>({board:row.board,label,...flow(m,row)});
  return [pick(rainbow,boards(rainbow)[0],'彩虹'),pick(hearts,boards(hearts)[0],'三紅心')];
}
const flushTurn={
  board:'7h6h4h8h',seats:['BB','LJ'],hands:[['5h3h'],['Th9h','AhKh','Jh9h','ThTs']],initial:'9s'
};

export const shortSevens=[
  middleLesson('ladder',lj,'76s',{
    also:[early,hj,shorter],tags:['76s','A5s','98s','領打','762','763','764','T76'],
    focusByNode:Object.fromEntries([early,lj,hj,shorter].map(m=>[opening(m),'A5s'])),
    title:'大盲翻到 76 兩對，旁邊從 2 換成 3、4，怎麼越來越常先打？',
    aim:'固定 17bb 和同樣的 7、6，找出多出來的兩對、順子和聽牌，再試試換成一張 T',
    lead:{board:'7h6d2c',hero:'BB'},holding:'7s6s',
    intro:'8 人桌，每人 17bb。LJ 加到 2bb，你在大盲拿 7♠️6♠️ 跟，單挑看翻牌。第一手翻出 7❤️6🔷2☘️，第二手是 7❤️6🔷3☘️，第三手是 7❤️6🔷4☘️。三次都中最大的兩對，哪一次最有理由先下注？',
    question:'假如先打越多代表 76 越強，把開池方固定在 LJ，76 在這三張翻牌上的權益也會越來越高嗎？',
    feedback:'把自己手上的 76 跟大盲全部平跟的牌分開算。這一次，兩邊會給你不同的答案。',
    sections:[
      {title:'每換一張，領打多了約兩成',paragraphs:[
        '翻前最後加注的是 LJ，翻牌輪到大盲先行動。大盲沒有過牌給他，自己先下注，就叫領打。底池 5.5bb，兩家各剩 15bb。',
        '用一百次看到同一張翻牌來想。762 上，大盲大約先打三十五次。763 上多打二十次，764 上又多打二十次。開池的人往前移到 UTG+1，也有類似的變化。',
        '先記住這個方向。現在還不知道大盲會拿哪幾手領打，只知道有人願意比原本多打一大段牌。'
      ],chart:chart('換開池位置，大盲整個範圍有多常先打？',()=>[early,lj].flatMap(m=>
        series(ascending(m),m.opener,r=>r.bet)),
      '每三列固定同一位開池方，翻牌只換一張梅花，先排除同花聽牌的影響。','raise','%',2)},
      {title:'從原本沒跟進來的 62o 開始數',paragraphs:[
        '回到 LJ 開池，把大盲底牌蓋住。翻牌 762，扣掉公共牌上的 7 和 6，手裡有 76 的組合還有三乘三，共九組。72、62 都只有同花會跟，各剩兩組。加起來十三組兩對。',
        '換成 763，73 還是只有兩組同花。63 卻連不同花都會跟，變成九組，合計二十組兩對。到了 764，連 74、64 每次都跟注，三種各九組。',
        '順子也有一樣的方向。762 還沒有人能成順。763 上有 54，764 上有 53 和 85。同花、不同花都能走到翻牌，所以每多一種就多十六組。'
      ],chart:chart('大盲翻前平跟，發出公共牌後各留下幾組？',()=>[
        ...three('兩對',r=>count(range(lj,'BB',r.board),x=>x.category===2)),
        ...three('順子',r=>count(range(lj,'BB',r.board),x=>x.category===4))
      ],'只移掉公共牌。固定自己拿 7♠️6♠️ 之前，先把大盲整個範圍算完。',null,' 組',2)},
      {title:'LJ 的強牌跟得上嗎？',paragraphs:[
        '大盲的平跟範圍比 LJ 開到 2bb 的範圍寬。直接比組合數，大盲在很多地方本來就會比較多。把兩對、暗三條、順子合起來，各自除以自己的總組合數。',
        'LJ 有 77、66，這三張翻牌都能帶來暗三條。但是沒有用 76、54、53、85 開到 2bb，低張往上換，強牌的比例一直在 2.2% 左右。大盲從一開始落後，到 764 已經是對手的三倍左右。'
      ],chart:chart('兩對以上，各佔自己翻前走到這裡的牌多少？',()=>fractions(ascending(lj),strong),
        '762 上，兩對以上是 LJ 比較多。從 763 開始，大盲就超過 LJ 了。',null,'%',1)},
      {title:'換到手上的 76，結果剛好相反',paragraphs:[
        '翻開 7♠️6♠️。對 LJ 開到 2bb 的組合，排除公共牌和手牌，再按開池權重把轉河牌全部跑完。762 能拿將近九成，764 降到八成五。大盲領打越多的地方，這手兩對反而越容易被追過。',
        '看 LJ 的 A♠️5♠️ 就很清楚。762 上沒有一張轉牌能立刻成順。763 補 4 就可以。764 補 3 或 8 都可以。你過牌讓他免費看下一張，最需要擔心的是最後一種。',
        '反過來想，764 上有八張轉牌能讓 A5 成順，LJ 也可能更願意跟注。這時候你拿 76 下注，除了不讓他免費看轉牌，還有機會向落後的 A5 拿價值。能拿多少，要看他願意跟多大的下注。'
      ],chart:chart('固定 7♠️6♠️，對整個開池範圍和對 A♠️5♠️ 的攤牌權益',()=>[
        ...three('對 LJ',r=>equity(lj,'LJ',r.board,upperPair)),
        ...three('對 A5',r=>showdown(r.board,upperPair,'As5s'))
      ],'上面按每手牌開池的頻率加權。下面只換第三張公共牌，兩家底牌都固定。',null,'%',2)},
      {title:'大盲能拿什麼陪著強牌一起打？',paragraphs:[
        '如果領打只拿兩對以上，764 也才不到 7%。實際上打了 75% 左右，裡面一定還有很多其他牌。',
        '先找還沒成對，下一張可以成順的手牌。像大盲拿 K5，762 要連來兩張才能成順。從 763 開始，一張 4 就夠了。這些牌如果下注，對手若棄掉更強的高牌，下注就能立即贏下底池，跟了也還有辦法追。'
      ],chart:chart('翻牌沒成對、轉牌能成順的牌，佔各自全部組合多少？',()=>fractions(ascending(lj),
        (r,b)=>r.category===0&&rankDraws(b,r.hand).next.length>0),
      '兩邊都多了聽牌。764 上，就算大盲把這三成和剛才的強牌全部拿去打，還不到四成。',null,'%',1)},
      {title:'多換一張 T，這條規律還能用嗎？',paragraphs:[
        '拿 T☘️7❤️6🔷 跟 763 比。兩張翻牌大盲都能有十六組順子，從 54 換成 98。再多了 T7、T6，兩對以上的比例還稍微高一點。',
        '這次 LJ 也能拿 98s，約 94% 會開到 2bb。再加上 TT 也中了暗三條，LJ 兩對以上的比例一下子就追過大盲了。'
      ],chart:chart('從 763 換成 T76，兩對以上佔各自範圍多少？',()=>fractions(boards(lj),strong),
        '現在大盲拿 76 只剩最小兩對。LJ 拿 98s 也從聽牌變成最大順。',null,'%',1)},
      {title:'把 LJ 的 98s 拿掉，結果還會一樣嗎？',paragraphs:[
        '找一桌真的會把 98s 拿掉的來比。14bb，LJ 一樣開到 2bb，98s 這次沒走這個價格。T76 上，大盲可以有順子，LJ 一組都沒有。大盲還是幾乎全部過牌。',
        '再看順子下面。763 上，14bb 的 LJ 只有 A7s 能中頂對。到了 T76，AT、KT、QT、JT 都有一部分翻前走這條線。光是頂對就多了約 11%，想讓兩張沒中的高牌棄牌，能找的對象也少了。'
      ],chart:chart('只算剛好一對，LJ 的頂對佔整個開池範圍多少？',()=>[shorter,lj].flatMap(m=>
        series(boards(m),m.depth+'bb',r=>portion(range(m,'LJ',r.board),x=>topPair(x,r.board)))),
      '換深度，其他牌的組成和後手也一起變。這個例子能排除「對手也能有順子才需要過牌」這種猜法。',null,'%',1)},
      {title:'先看這張牌會幫誰接上去',paragraphs:[
        '17bb 把開池方換成 HJ，763 上大盲先打六成多，T76 還是幾乎全過。這三桌的領打量有差，換成 T 的方向卻一致。',
        '實戰遇到 7、6 連在一起，先看旁邊那一張。從 2 往 4 換，大盲翻前能平跟的不同花低張陸續湊成兩對和順子。換成 T，開池方很多高張也隨著翻牌成對了，這時不適合把前面的變化一路推上去。'
      ],chart:chart('回到實際報表，大盲在這兩張翻牌多常先打？',()=>[shorter,lj,hj].flatMap(m=>
        series(boards(m),m.depth+' '+m.opener,r=>r.bet)),
      '每兩列固定一桌。表頭的位置是開池方，行動都是大盲的。','raise','%',1)}
    ],
    transfer:'如果對手在大盲連 63o 都不跟，哪一步要先修正？',
    resolution:'763 上的 63 原本九組，現在只剩兩組同花。大盲兩對從二十組降回十三組。還有 54 的十六組順子，接著要確認他會不會跟 54o。',
    rule:'換一張牌，兩家的兩對、順子、頂對和聽牌都要重算。自己那手已經中的牌，跟整個範圍可以往不同方向變。'
  }),

  middleLesson('flush',hearts,'53s',{
    also:[late],tags:['53s','85s','76s','同花面','同花順','764','A76','T76'],
    focusByNode:{[opening(hearts)]:'T9s',[opening(late)]:'98s'},
    title:'764 的點數都沒換，只把花色換成三張紅心，為什麼大盲幾乎不先打了？',
    aim:'把三十二組順子按花色分開，看看最大的兩組變強時，其他三十組要面對什麼牌',
    lead:{board:'7h6h4h',hero:'BB'},holding:'5h3h',
    intro:'8 人桌，每人 17bb。LJ 開到 2bb，只有你在大盲跟。底池 5.5bb，兩家各剩 15bb。你拿 5❤️3❤️，翻牌 7❤️6❤️4❤️。翻牌就中同花順，整桌有人能贏你嗎？',
    question:'假如把翻牌換成 7❤️6🔷4☘️，你只中七高順，大盲整個範圍卻比剛才常先打得多。兩張牌面差在哪裡？',
    feedback:'一張一張換花色。先看順子剩幾組，再看兩對能向哪些牌拿價值，最後回到手上的同花順。',
    sections:[
      {title:'原本大盲先打，現在輪到 LJ',paragraphs:[
        '在彩虹的 764，大盲先打約 75%。換成三張紅心，只剩 0.22%。兩家翻前的價格、位置、跟進來的手牌都一樣，連翻牌的點數也一樣。',
        '假如把兩張牌面都發一百次，彩虹那一桌，大盲只給 LJ 約二十五次機會先下注。LJ 在其中約一半選擇打，換算回來大約十二次。三張紅心那一桌，幾乎每一次都能輪到 LJ。'
      ],chart:chart('每一百次看到 764，兩家各有幾次下第一注？',()=>[
        ...series(textures(),'大盲',r=>r.first),...series(textures(),'LJ',r=>r.second)
      ],'LJ 的次數已經乘上大盲過牌的機會。兩家加起來不滿一百，剩下的都過到轉牌。','raise',' 次',1)},
      {title:'兩組變成同花順，另外三十組還是順子',paragraphs:[
        '大盲的 85、53，同花和不同花都平跟。翻牌的 7、6、4 沒有擋到其中任何一張。彩虹面有十六組八高順，另有十六組七高順。',
        '換成三張紅心，8❤️5❤️ 和 5❤️3❤️ 都升級成同花順。拿 8♠️5♠️ 呢？還是八高順，現在卻連對手的 T❤️9❤️ 都打不過。',
        '也就是說，雖然自己最好的兩組都變強，剩下三十組的相對牌力卻下降。這些順子想把底池造大的時候，要面對一整批翻牌已經成花的對手。'
      ],chart:chart('發出公共牌後，把大盲的 85 和 53 按最佳牌型分開',()=>[4,8].flatMap(k=>
        series(textures(),k===4?'順子':'同花順',r=>count(range(hearts,'BB',r.board),x=>x.category===k))),
      '八高同花順只有一組。拿到七高同花順，自己也擋住了那一組的 5❤️。',null,' 組',2)},
      {title:'到底誰比較常有同花？',paragraphs:[
        '按翻前頻率加權，再移除公共牌。大盲大約有四十一組同花以上，LJ 只有二十二組左右。假如只看總數，很容易覺得大盲比較常拿到同花。',
        '大盲平跟後有八百多組，LJ 開到 2bb 的牌剩不到兩百六十組。各自除以自己的組合數，LJ 中同花的比例反而高出 3% 以上。再看手上有 A❤️ 的牌，也多了一倍左右。'
      ],chart:chart('三張紅心的 764，兩邊各有多少成花、多少帶 A❤️？',()=>{
        const {board}=boards(hearts)[0];
        return [['同花以上',x=>x.category>=5],['有 A❤️',x=>x.combo.includes('Ah')]].flatMap(([label,keep])=>
          ['BB','LJ'].map(seat=>[seat+' '+label,portion(range(hearts,seat,board),keep)]));
      },'帶 A❤️ 可能已成花，也可能只拿一張紅心。兩組有重疊，不能加在一起。',null,'%',1)},
      {title:'原本落後兩對的 AA，現在攤牌權益過半了',paragraphs:[
        '先看大盲的 7♠️6♠️，對手拿 AA。在彩虹面，LJ 要靠一張 A 中更大的暗三條，或靠公共牌配對這類變化來追。兩種 AA 的權益幾乎沒有差別。',
        '換成三張紅心，大盲的兩對一張紅心也沒有。LJ 如果拿 A❤️A🔷，光是一張紅心就能做成 A high 同花。原本只能分到兩成七，現在直接攤牌甚至已經過半。'
      ],chart:chart('LJ 的 AA 對上大盲 7♠️6♠️，攤牌能分多少？',()=>textures().flatMap(r=>
        [['無紅心','AcAd'],['有紅心','AhAd']].map(([label,h])=>[r.label+' '+label,showdown(r.board,h,upperPair)])),
      '同樣是超對，帶不帶 A❤️ 幾乎決定了三紅心面上多出來的權益。',null,'%',1)},
      {title:'換回大盲的同花順，為什麼沒有 100%？',paragraphs:[
        '現在把 LJ 翻前所有開到 2bb 的牌放回去，扣掉自己的手牌和公共牌。每一組都把剩下的轉河牌跑完，再按照開池頻率加權。',
        '兩對少拿了將近 15%。兩手帶紅心的順子權益都略有提高。奇怪的是 8❤️5❤️ 每次都贏，5❤️3❤️ 卻只到 99.94%。明明大盲拿著 5❤️，對手還能從哪裡追過去？'
      ],chart:chart('固定大盲的花色，對 LJ 開池範圍的攤牌權益',()=>[
        ['76',upperPair],['53','5h3h'],['85','8h5h']
      ].flatMap(([label,h])=>series(textures(),label,r=>equity(hearts,'LJ',r.board,h))),
      '這裡只排除跟已知牌衝突的組合，還沒把對手依翻牌動作再分一次。',null,'%',1)},
      {title:'T❤️9❤️ 還有哪一張牌會贏？',paragraphs:[
        '拿 A❤️K❤️ 已經成了 A high 同花，對你的同花順一張能贏的轉河牌組合都沒有。拿小一點的 T❤️9❤️，卻還有一張 8❤️。轉牌或河牌任何一張是它，對手就能湊成十高同花順。',
        '更有趣的是，轉牌發出 8❤️，自己也從七高升成八高同花順。對上 T❤️9❤️ 卻連一張可以翻回來的河牌都沒有。把對手換成 J❤️9❤️，現在你領先，只剩一張 T❤️ 會讓你輸。'
      ],chart:chart('三張紅心的 764，LJ 這幾手同花對 5❤️3❤️ 能分多少？',()=>[
        ['AK','AhKh'],['T9','Th9h'],['98','9h8h']
      ].map(([label,h])=>[label,showdown(boards(hearts)[0].board,h,'5h3h')]),
      'T9 要 8❤️，98 要 T❤️。各有一張牌，剩下的四十五張任選兩張，共 990 種。有四十四種會發出這張牌。',null,'%',1),riverStudy:flushTurn},
      {title:'上面換一張 A，LJ 又可以打多少？',paragraphs:[
        '接著換成 A❤️7❤️6❤️。同樣是三張紅心，同樣有 7 和 6。A❤️ 到了公共牌，LJ 原本可以拿在手上的 A❤️ 已經不在了。',
        '不過 LJ 還有很多其他花色的 A。光是一對 A 就佔三成左右。再看 764，LJ 要拿一張 7 才有頂對，這樣的牌只剩 2.3% 左右。至於大盲，兩次頂對的比例都在一成上下。'
      ],chart:chart('兩種三紅心翻牌，各有多少剛好一對的頂對？',()=>['LJ','BB'].flatMap(seat=>
        series(boards(hearts),seat,r=>portion(range(hearts,seat,r.board),x=>topPair(x,r.board)))),
      '有兩對、三條、同花的組合都已經分開，這裡只看一對。',null,'%',1)},
      {title:'看完大盲，再看開池方',paragraphs:[
        '大盲過牌後，LJ 在三紅心的 764 延續下注約六成，A76 卻幾乎全打。換成 HJ 開池，764 也只打六成左右。把 4 換成一張 T，又接近全打。',
        'T❤️7❤️6❤️ 上，9❤️8❤️ 能湊成十高同花順。這次 HJ 自己也會拿 98s 開到 2bb，大盲不再獨有最大的牌。遇到三張同花色，除了數哪邊有更多大花，也要看中間那些同花連張到底是誰帶進來的。'
      ],chart:chart('大盲過牌之後，開池方在三紅心面有多常下注？',()=>[hearts,late].flatMap(m=>
        series(boards(m),m.opener,r=>r.bet)),
      '兩桌都從 764 開始。LJ 那桌換成 A76，HJ 那桌換成 T76。','raise','%',1)}
    ],
    transfer:'假如拿 8❤️5❤️，轉牌又來一張紅心，對手還能照剛才的 T9 追法贏你嗎？',
    resolution:'不能。關鍵的 8❤️ 和 5❤️ 都在你手上。對方要跨過 7❤️、6❤️ 再接出一組更大的同花順，缺的那張 8❤️ 已經不會發出來。',
    rule:'同樣有最大牌，先數有幾組。再把旁邊的順子、兩對和超對按花色拆開，看看誰比較常拿到能跟大注的牌。'
  })
];
