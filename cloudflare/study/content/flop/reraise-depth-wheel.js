import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';
import {dealLesson} from '../../lesson-study.js';
import {caller,sample} from './short-report-study.js';
import {count,showdown} from './deep-family.js';

const mono='three60-hj-btn-5h4h3h',two='three60-hj-btn-5d4h3h';
const small=mono+'-vs-R1p75',quarter=mono+'-vs-R4p4';
const otherSmall=two+'-vs-R1p75',otherQuarter=two+'-vs-R4p4';
const pairs=['6s6h','6s6c'];
const versus=(opponents)=>pairs.flatMap((h,i)=>opponents[i].map(v=>
  [boardText(h)+' 對 '+boardText(v),showdown('5h4h3h',h,v)]));
const matchup={depth:60,pot:'3bet',opener:'HJ',defender:'BTN',role:'oop',family:'mono',spread:'matched'};

export const reraiseWheel=[
  dealLesson(mono,'6s6h',[two,mono+'-X',two+'-X',small,quarter,otherSmall,otherQuarter],{
    id:'reraise-depth-wheel',matchup,
    replyStudy:{id:small,combo:'6s6h'},
    focusByNode:{[mono+'-X']:'AA',[two+'-X']:'AA',[small]:'AA',[quarter]:'AA',[otherSmall]:'AA',[otherQuarter]:'AA'},
    title:'三張紅心的 543，為什麼有一種 66 碰到 AA 還能領先？',
    tags:['Chip EV','3bet','HJ','BTN','60bb','三連','同花面','同花順','領打'],
    holding:'6s6h',
    intro:'60bb，HJ 加到 2.3bb，BTN 加到 7.5bb，兩盲都棄牌。HJ 拿 6♠️6❤️ 跟進去，底池 17.5bb，兩家還有 52.5bb。翻牌 5❤️4❤️3❤️。手裡這張 6❤️ 有多重要？',
    question:'把 5❤️ 換成 5🔷，兩張 6 還是超對，2 和 7 來了也都能成順。現在想先下注，理由一樣嗎？',
    feedback:'先看看誰能帶著 55、44 和 33 來翻牌，再把一樣有 6 的牌分開。拿 6❤️ 能減少對手幾組同花，自己還有兩張能追到同花順。這兩個好處，少一張紅心以後都會改變。',
    sections:[
      {title:'同樣是 543，為什麼在兩組翻牌裡都很特別？',paragraphs:[
        '只要三張都是紅心，整張翻牌先歸在同花面那一組。60bb 這個 3bet 底池，HJ 在這一組的平均領打率只有約 2%。同樣三張紅心，9❤️5❤️3❤️ 幾乎都過牌，5❤️4❤️3❤️ 卻打了將近一半。',
        '換掉一張 5❤️，5🔷4❤️3❤️ 會分在三連張裡。這一組平均領打接近一成，543 仍然有三成多先打，比旁邊的 4❤️3❤️2🔷 多出 20% 以上。'
      ],chart:chart('HJ 領打，兩張 543 分別跟同一組的另一張翻牌比',()=>['mono','run'].flatMap(family=>{
        const {peer,item}=sample({...matchup,family});
        return [peer,item].map(row=>[row.board.replace(/[shdc]/g,'')+(family==='mono'?' 同花面':' 聽花面'),row.bet]);
      }),'各組按實體組合數加權，單張翻牌的數字可以直接比較。兩張 543 都遠高於各自的平均，所以先找兩邊共同的理由。','raise')},
      {title:'從兩家拿到小對子時的選擇開始',paragraphs:[
        '60bb，BTN 拿 55、44 和 33 面對開池都跟，沒有拿來加到 7.5bb。HJ 自己卻會把這三手開出來，遇到 BTN 加注也都跟。翻出 543，每一手都還有三組暗三條，合計九組，全在 HJ 這邊。',
        '再看 76s。BTN 有 27.8% 會加注，HJ 遇到加注全部跟注。四組 76s 分別乘上這兩個比例。BTN 雖然有一點 76s，跟 HJ 還是差了將近三組。'
      ],chart:chart('翻牌前，兩家各帶了幾組小對子和 76s 進來',()=>{
        const call=caller(matchup),raise='d60-HJ-BTN-2';
        return [['HJ 33 到 55',count(call,'C','33','44','55')],['BTN 33 到 55',count(raise,'R7.5','33','44','55')],
          ['HJ 76s',count(call,'C','76s')],['BTN 76s',count(raise,'R7.5','76s')]];
      },'三手對子一開始有十八組，發完公共牌才變九組。76s 則一組都沒少，只是其中一組在同花面的翻牌上會變得非常重要。',null,' 組')},
      {title:'拿兩張 6，一定都能擋掉一半的 76s',paragraphs:[
        '固定 5❤️4❤️3❤️，手上是 6♠️6❤️。BTN 的 7❤️6❤️ 和 7♠️6♠️ 都不可能了，還有方塊和梅花兩種 76。兩組都是順子，只要轉牌再來任何一張紅心，自己就能用同花反超。',
        '換成 6♠️6☘️。這次擋掉黑桃和梅花，剩 7🔷6🔷 和 7❤️6❤️。碰到前者，就算來了第四張紅心，自己跟對方都還沒有同花。碰到後者，對方在翻牌就是同花順，已經沒機會反超。'
      ],chart:chart('各自對上剩下的兩組 76s，發完轉河能分到多少',
        ()=>versus([['7d6d','7c6c'],['7d6d','7h6h']]),
        '兩次都把四組減成兩組，遇到 76s 的平均權益卻從將近 42% 掉到約 5%。其中一個原因是拿掉不同花色的順子，另一個原因是自己少了同花聽牌。')},
      {title:'對手如果拿的是 AA 呢？',paragraphs:[
        '讓 BTN 先亮出 A♠️A☘️。拿著 6♠️6❤️，轉牌有四張 2、四張 7、兩張 6 可以超前。九張紅心都可以，但 2❤️ 和 7❤️ 重複算到了。加起來一共十七張，還有兩次發牌的機會。',
        '把對手換成 A❤️A🔷。紅心裡只剩 2❤️ 和 7❤️ 能超前，因為兩張都能做成同花順。特別是 2❤️，兩家都有同花順，自己的 6 高剛好贏對手的 5 高。其他紅心都會輸給 A high 同花。剛才十七張能超前的牌，剩下十張。',
        '坐到 BTN，等 HJ 過牌後再看 AA。5❤️4❤️3❤️ 上，A♠️A☘️ 只約 35% 下注，A❤️A🔷 卻約 95% 下注。A❤️ 既擋住一批同花，被較小的同花跟注，轉牌或河牌再出紅心還能反超。'
      ],chart:chart('5❤️4❤️3❤️，兩種 66 各對上兩種 AA 的攤牌權益',
        ()=>versus([['AsAc','AhAd'],['AsAc','AhAd']]),
        '同樣是一對 6 碰到一對 A，有一種發法反而是 66 領先。十七張是轉牌就能暫時超前的張數，圖上把河牌再被反超、平分的機會也算進去了。')},
      {title:'把所有對手放回去，哪一次的 6❤️ 最值錢？',paragraphs:[
        'BTN 不會每次都有順子或 AA。把他所有 3bet 進來的牌放回去，6♠️6❤️ 在兩張翻牌的權益幾乎完全一樣。把 5🔷 換成 5❤️，雖然多了聽同花，對手卻也多了一批已經做成的同花。',
        '換成 6♠️6☘️。BTN 除了 7❤️6❤️，還能拿 A❤️6❤️、K❤️6❤️ 和 Q❤️6❤️。把各自翻前 3bet 的頻率算進來，合計約 1.08 組。聽花面時，後面三手還在聽同花。同花面時，都已經贏我們。'
      ],chart:chart('兩張翻牌，指定這兩張 6 對上 BTN 的完整範圍',
        ()=>pairs.flatMap(h=>[mono,two].map(id=>[boardText(h)+(id===mono?' 同花面':' 聽花面'),percent(dealEquity(id,h))])),
        '兩手 66 在聽花面只差不到 2%，到了同花面就差了十二個多。拿到 6❤️，自己多了聽牌，對面還少了四種能贏自己的同花。')},
      {title:'再看是哪個尺寸多出來',paragraphs:[
        '回到 HJ 先打的那一段。底池 17.5bb，兩張牌面都會打 1.75bb 或 4.4bb，分別約一成和 25% 底池。帶進來的超對跟小對子一樣多，剛才多出來的同花，是否也讓 HJ 更常用大尺寸讓較弱牌跟注、拿價值？',
        '把兩個尺寸拆開，同花面的 4.4bb 反而打得少一點。真正多出來的是 1.75bb。就連拿到最大的 7❤️6❤️，在 5❤️4❤️3❤️ 上也有將近七成過牌。'
      ],chart:chart('整段 HJ 範圍有多少選這兩個尺寸',()=>['R1.75','R4.4'].flatMap(code=>
        [mono,two].map(id=>[(id===mono?'同花面 ':'聽花面 ')+code.slice(1)+'bb',rate(id,code)])),
        '翻牌直接做成同花順，後面已經不怕被反超。讓對手先打，還有機會等到他轉牌做出一手願意跟大注的牌。','raise')},
      {title:'拿著 6♠️6❤️，兩次大約都打一半',paragraphs:[
        '在同花面，6♠️6❤️ 有約 52% 先打，聽花面是 50%。如果只看領打率和攤牌權益，兩張翻牌好像可以學在一起。可是前者最常打 1.75bb，後者最常打 4.4bb。',
        '再看同花面。6♠️6☘️ 雖然權益少了 12%，卻有 66% 先打。拿著 6❤️ 比較能接受免費看轉牌。沒紅心時，如果能讓兩張高牌現在放棄，自己就少了很多需要擔心的轉牌。'
      ],chart:chart('固定 6♠️6❤️，換一張 5 以後改用哪個尺寸',()=>['R1.75','R4.4'].flatMap(code=>
        [mono,two].map(id=>[(id===mono?'同花面 ':'聽花面 ')+code.slice(1)+'bb',rate(id,code,'6s6h')])),
        '同花面時，這一組 66 過牌、打小或打 25% 底池，三個 EV 差不到 0.04bb。這種小差距也可能受求解精度影響。','raise')},
      {title:'打 1.75bb，到底想讓誰蓋牌？',paragraphs:[
        '同花面，拿 6♠️6❤️ 打 1.75bb，BTN 的棄牌率只有約 1.4%。連 K♠️Q☘️ 都會跟 96.5%。拿 A♠️A☘️ 全部跟注，A❤️A🔷 卻有超過一半會加注。剛才那張能反超的 A❤️，在這裡又看出差別了。',
        '改打 4.4bb，K♠️Q☘️ 就有將近三分之二會棄牌。把 BTN 會棄掉的牌全部翻開，6♠️6❤️ 對它們有 89% 權益。換到聽花面，同樣打 4.4bb，對這批牌只剩 81%。'
      ],chart:chart('6♠️6❤️ 被跟以後，對上跟注範圍的攤牌權益',()=>[
        ['同花面 1.75bb',small],['聽花面 1.75bb',otherSmall],['同花面 4.4bb',quarter],['聽花面 4.4bb',otherQuarter]
      ].map(([label,id])=>[label,percent(replyEquity(id,'6s6h').call.equity)]),
        '同花面時，加大尺寸趕走的多半是很難追上自己的牌，被跟注時的權益卻少了 5%。聽花面時，能讓比較有機會反超的牌放棄，被跟也還有六成六。代價是同樣打 4.4bb，被加注的比例從 5.5% 增到 15.3%。')},
    ],
    transfer:'如果改坐 BTN，拿著 AA，看到 HJ 過牌，會想把哪一組留到轉牌？',
    resolution:'5❤️4❤️3❤️ 上，A♠️A☘️ 只打約 35%，A❤️A🔷 卻打約 95%。拿著 A❤️，除了少碰到一批對手的同花，遇到已經成花的對手還有機會反超。沒有紅心時，先想清楚打完被加注，有哪些牌還追得上。',
    rule:'一樣的對子換個花色，先扣掉對手不可能有的牌，再看自己多了哪些反超的轉牌。最後把下注頻率拆成尺寸，別讓兩個相近的平均數藏掉打法上的差別。'
  })
];
