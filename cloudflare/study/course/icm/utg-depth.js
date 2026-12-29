import {approachState} from '../../approach-model.js';
import {pair} from '../../pressure-pair.js';
import {available} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {actionsTable,handsTable,range,share,stages} from './comparison.js';
import {defence,defend,depthGuide,opening} from './native-depth.js';

const depths=[20,25,30,35,40,50];
const names=depths.map(d=>d+'bb');
const end=depths.map(d=>opening(d,'UTG')[4]);
const selected=[20,35,50];
function utgRisk(d){
  const track=d===30?'equal':'equal'+d;
  const {points}=approachState(['approach',track,'UTG','152','A9o','raise','chip']);
  return ['250','180','160','152'].map(step=>pair(points.find(p=>p.step===step).table,0,7).rp);
}
const labels=selected.map(d=>d+'bb');
const bb=selected.map(d=>defence(d,'UTG')[4]);
const flat=(id,hero,kickers)=>[...kickers].reduce((total,k)=>
  total+['s','o'].reduce((n,s)=>{
    const h='A'+k+s;
    return n+available(hero,h)*share(id,'call',h);
  },0),0);

export const utgDepth=depthGuide('icm-utg-depth',end[0],'As9d',{
  title:'泡沫前 UTG 開池，為什麼籌碼變深就少開 A9o、多開 T9s？',
  tags:[...names,'UTG','BB','RFI','A9o','ATo','T9s','阻擋效應','反向隱含賠率','SPR'],
  intro:'千人賽剩 152 人，UTG 拿 A9o，20bb 每次開，50bb 每次棄。換成 T9s，20bb 只開 8%，50bb 每次開。手上的 A 能擋掉多少組 AA、AK 和 AQ，跟碼量無關。那麼籌碼變深以後，開池的得失差在哪裡？',
  evidence:depths.flatMap(d=>opening(d,'UTG')),
  sections:[
    {title:'同樣是從 Chip EV 打到泡沫前，先看範圍往哪個方向變',paragraphs:[
      '先比較六張 8 人桌。每桌都採用對稱碼量，UTG 開到 2bb。先只看最上面和最下面兩列。20bb 和 50bb 在 Chip EV 都開約 17%。到了剩 25%，20bb 開到 19%，50bb 卻只開約 16%。',
      '再往右看。剩 152 人時，20bb 還是比 Chip EV 多開約 1%，50bb 仍然少開約 1%。25bb 兩者相當接近，到了 30bb 以上，這幾桌都比 Chip EV 少開。',
      '光看 17% 很容易以為兩桌原本用的牌差不多。但 20bb 的 44、65s 幾乎都棄，ATo 每次開。50bb 的 44 開了八成多，65s 約七成，ATo 反而只開六成半。兩邊在泡沫前能夠調整的牌本來就不一樣。',
    ],comparison:comparison('固定 UTG，看各碼量的開池頻率',['碼量',...stages],()=>
      depths.map((d,i)=>[names[i],opening(d,'UTG').map(id=>share(id,'play')),'raise']),
      '每一列沿用該碼量的對稱桌。剩餘人數相同時，換碼量也換了場外的籌碼分布。這裡比較各桌解的規律。',{baseline:true}),
    range:range('先比較 Chip EV，UTG 原本拿哪些牌開池？',selected.map(d=>opening(d,'UTG')[0]),labels,'44',2)},
    {title:'20bb 開得比較寬，是因為出局的代價比較低嗎？',paragraphs:[
      '拿 20bb 和 50bb 的 UTG，分別跟同桌的 BB 單挑打光。先假設雙方投入一樣多，底池沒有其他人的籌碼。打 Chip EV，勝率剛好 50% 就打平。換成 ICM，要再多多少勝率才值得跟注？多出來的部分就是這兩家之間的風險溢價。',
      '剩 25% 時，兩桌都需要約 59% 勝率。剩 152 人時，都要約 64%。怎麼算出來的？剩 152 人時，20bb 這桌如果打輸，損失的獎金 EV 大約是打贏時能增加的 1.78 倍。假設贏一次多 1，輸一次少 1.78，打平就要贏 1.78 ÷（1 ＋ 1.78）≈ 64%。50bb 這桌也幾乎一樣。',
      '如果只看出局的代價，很難解釋為什麼兩桌往不同方向調整。UTG 現在只要先投入 2bb。後面的人平跟、3bet 或直接全下，UTG 才要分別決定哪些牌值得繼續。先找出不同碼量下開池差最多的牌，再來看大盲怎麼回應。',
    ],comparison:comparison('UTG 對 BB 單挑打光的風險溢價',['碼量',...stages.slice(1)],()=>
      depths.map((d,i)=>[names[i],utgRisk(d),'jam']),
      '這裡比較發牌前的風險。實戰面對全下，已經投入多少、底池還有多少死錢，都會改變跟注需要的勝率。',{after:1})},
    {title:'剩 152 人，從 ATo 往下看一格',paragraphs:[
      'ATo 在六種碼量都開。下一格 A9o 就有明顯的差別。20bb 幾乎每次開，25bb 開約三分之二，30bb 剩一半，35bb 剩 16%，40bb 和 50bb 都棄。',
      '往右上角對照 A9s。六桌都開 A9s，A9o 卻需要看碼量。兩手牌對 AA 的阻擋效果完全相同。差別在於有人跟注以後，有多少種翻牌可以繼續打下去。',
    ],range:range('剩 15.2%，沿著左邊第一欄比較 ATo 和 A9o',end,names,'A9o'),
    comparison:handsTable('同一批牌，剩 15.2% 時 UTG 有多常開池？',end,names,['ATo','A9o','A9s','KTo','T9s','98s'],'raise',
      'A9o 的變化一路往下，T9s 卻是相反的方向。開池尺寸都固定在 2bb。',1)},
    {title:'拿 A9o 開池，哪些牌會讓你中 A 還是落後？',paragraphs:[
      'UTG 開到 2bb，其他人棄牌到 BB。20bb 時，BB 約 45% 棄牌。50bb 時只棄 38%。兩桌大部分的差距出在平跟，各自的 3bet 頻率都不到 4%。',
      '先找 AQo 和 AJo。兩桌的 BB 都會拿這兩手平跟。看到 A 高的翻牌，不能因為翻前大盲沒有 3bet，就先把比 A9 更好的頂對刪掉。連 AKo 在這兩桌也有四分之三左右會跟注。',
      '開 A9o 有兩個不同的好處。一個是後面幾家比較難拿到強 Ax，另一個是 BB 有機會拿 A8、A7 之類的牌跟注，兩家同時中 A 時可以向較弱的頂對拿價值。這兩件事都要和自己被壓制的情況一起看。',
    ],range:range('面對 UTG 開到 2bb，BB 怎麼防守？',bb,labels,'AKo'),
    comparison:actionsTable('剩 15.2%，BB 的平跟和兩種 3bet',bb,labels,defend,
      '只看已經棄牌到大盲的牌局。牌桌上還有六個位置能先跟注或加注，不能用這一欄當作 UTG 開池成功率。',1)},
    {title:'BB 跟進來的強 Ax，兩桌其實一樣多',paragraphs:[
      '拿 A9o 時，對手的 AT 還有 12 組。把剩下 3 組 ATs 和 9 組 ATo 各自乘上大盲的跟注頻率，再把 AJ、AQ 和 AK 也算進去。',
      '結果有點反直覺。20bb 和 50bb 都有約 44 組比 A9 更好的 Ax 平跟。拿 ATo，會被更好踢腳壓制的 Ax 則都只剩 32 組左右。這一格的差距很有用，但 50bb 要棄 A9o，光靠數強 Ax 的組數解釋不了。',
      '中間那桌為什麼只有約 35 組？回到大盲的圖，把 AKo 固定住。35bb 這桌，AKo 幾乎每次都直接全下。扣掉手上的 A，原本的 9 組 AKo 在這裡全都要往 3bet jam 那一欄找。',
      '再把 20bb 和 50bb 的所有平跟組合算進來，大約是 610 組和 717 組。只看這兩桌，被大盲跟注時，遇到踢腳更大的 Ax 從 7.1% 降到 6.1%。深碼反而比較少碰到。那碰到以後，會輸多少？',
      '兩家看到翻牌，底池都是 5.5bb，20bb 還有 18bb，50bb 還有 48bb。籌碼底池比（SPR）從 3.3 變成 8.7。拿 A9 在 A 高的翻牌向 A7 收費，對方不一定會跟三次。對手拿 AQ 打第二槍，自己卻可能一路跟到河牌，還有機會輸掉更大的底池。這就是不同花弱 A 特別需要考慮的反向隱含賠率。',
      '換成 A9s，中一對以外還能拿到堅果同花聽牌，或在有後門同花的牌面繼續下注。碼量愈深，能做出堅果和只靠一對拿價值的差距愈值得留意。',
    ],comparison:comparison('扣掉手牌後，大盲有幾組踢腳更大的 Ax 平跟？',['UTG 手牌',...labels],()=>[
      ['A9o',bb.map(id=>flat(id,'A9o','KQJT')),'call'],
      ['ATo',bb.map(id=>flat(id,'ATo','KQJ')),'call'],
    ],'只算踢腳較大的 Ax，不含 AA。這是依翻前策略加權的組數，還沒指定翻牌，也沒有把前面棄掉的牌當成已知牌。',{unit:'組'})},
    {title:'換成 T9s，深一點反而更想開',paragraphs:[
      'T9s 沒有 A 的阻擋效果，卻可以在 8、7、6 這種翻牌拿到最大順，也有很多一對帶聽牌可以繼續打。剩 15.2% 時，20bb 只開約 8%，25bb 以上幾乎每次開。',
      '再看 98s。它也有機會翻到最大順，50bb 卻全部棄牌，反而是 40bb 還會開約 15%。光看「能成順」會開太多。T9s 能在 T 高牌面拿頂對，還能擋掉部分 TT、99，以及 ATs、KTs 這類 suited broadway。當範圍只放得進幾手同花連張，這些相對優勢就有差。',
      '最後把比賽退回剩 25%。即使同樣 35bb，T9s 在這時也只開約 16%。所以剛才的 25bb 分界，記得連同「剩 152 人」一起記。',
    ],range:range('固定 35bb，T9s 的開池頻率也會隨賽程改變',opening(35,'UTG'),stages,'T9s')},
  ],
  rule:'泡沫前拿到不同花 A，先看拿一張 A 能減少哪些抵抗，再想被跟後最常用什麼牌拿價值。這組 UTG 的解可以從 ATo 往下記。20bb 多開到 A9o，25bb 到 35bb 逐步減少，40bb 以上收回 ATo。換成同花連張要另外看，別把牌力接近的牌一起放寬或一起收緊。',
});
