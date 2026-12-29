import {versus} from '../../content/core/defence-ranges.js';
import {comparison} from '../../lesson-comparison.js';
import {range,handsTable,share} from './comparison.js';
import {defence,depthGuide,opening} from './native-depth.js';

const places=['UTG','UTG+1','LJ','HJ'];
const before=places.map(p=>defence(50,p)[2]);
const now=places.map(p=>defence(50,p)[4]);
const toTwelve=ids=>ids.map(id=>id+'-R12');
const jams=[before[0],before[1],now[2]].map(id=>id+'-R50');
const labels=['18% · UTG','18% · UTG+1','15.2% · LJ'];

function choices(h){
  const paid=versus(jams[2],h,'C');
  return [h,[['AA'],['KK'],['AKs','AKo']].map(names=>paid.kept
    .filter(k=>names.includes(k.name)).reduce((v,k)=>v+k.w,0))];
}

export const aceKingJam=depthGuide('icm-big-blind-ace-king',now[2],'AsKd',{
  unit:'core-icm-bb',
  title:'50bb 面對最小加注，為什麼大盲拿 AKo 對 LJ 直接全下？',
  tags:['BB','UTG','UTG+1','LJ','HJ','AKo','QQ','50bb','3bet jam','阻擋效應'],
  intro:'千人賽打到剩 152 人，全桌 50bb。前面有人開到 2bb，其他人都棄牌。BB 拿 AKo，對 UTG+1 有將近八成平跟，對 LJ 卻有九成以上直接全下。再往後一個位置，換 HJ 開池，又變成大多加到 12bb。只看開池範圍有多寬，很難解釋這三個選擇。',
  sections:[
    {title:'先看 BB 還拿哪些牌推 50bb',paragraphs:[
      'LJ 開池 21.6%，BB 只有約 0.8% 的牌直接全下。點開這個範圍，幾乎全是 AKo。AA 加到 12bb，KK 有九成以上平跟，QQ 幾乎每次都平跟。連 AKs 也傾向加到 12bb。',
      '把開池者從 LJ 換成 HJ，BB 整體的 3bet 頻率從 3.84% 升到 6%，卻幾乎每次都只加到 12bb。那更前面呢？對 UTG 和 UTG+1，BB 也幾乎不直接推。為什麼偏偏對 LJ 會想拿 AKo 推 50bb？先看能打掉哪些牌。',
    ],range:range('剩 152 人，BB 對四個開池位置怎麼打？',[now[2],now[1],now[0],now[3]],['對 LJ','對 UTG+1','對 UTG','對 HJ'],'AKo'),
    comparison:comparison('固定 AKo，只換開池位置',['開池者','BB 平跟','加到 12bb','直接全下'],
      ()=>places.map((p,i)=>[p,['call','raise','jam'].map(m=>share(now[i],m,'AKo'))]),
      '每列分母都是 BB 拿到 AKo 的情況。LJ 那列有 92.7% 全下，放回 BB 的 169 種牌裡，全下只佔整體約 0.8%。',
      {after:1,columnColors:['call','raise','jam']})},

    {title:'LJ 拿 QQ，面對 12bb 跟 50bb 差多少？',paragraphs:[
      '先看 LJ 拿 QQ。遇到 BB 加到 12bb，QQ 每次都跟注。遇到 50bb 全下，QQ 每次都棄牌。JJ 和 TT 也有類似的變化。只加到 12bb，LJ 會用約 95% 的 JJ、75% 的 TT 跟注，直接推就能把這些口袋對都打掉。',
      '反過來想，BB 如果拿的是 KK，打掉 QQ 和 JJ 少賺了什麼？這些口袋對原本願意再跟 10bb，翻出小牌時也可能繼續跟注。拿 AKo 卻不同，對上 QQ、JJ 時還落後，讓對手現在棄牌就很有價值。',
      '全下也有代價。LJ 遇到 12bb 還會跟約 68% 的 AQo，AJs 也每次跟，這些都是 AKo 想留下來的牌。全下把口袋對打掉，同時把被自己壓制的 Ax 也打掉了。',
    ],range:range('固定 LJ，從開池到遇到 BB 兩種加注尺寸',
      [opening(50,'LJ')[4],toTwelve(now)[2],jams[2]],['LJ 開池','面對 12bb','面對 50bb'],'QQ'),
    comparison:handsTable('LJ 已經開到 2bb，遇到加注還有多常繼續？',[toTwelve(now)[2],jams[2]],['面對 12bb','面對 50bb'],
      ['QQ','JJ','TT','AQo','AJs','AKo'],'play','繼續包含跟注和再加注。面對 50bb，全下跟注的牌只剩 AA、KK、AK。',1)},

    {title:'同樣推 50bb，AKo 跟 QQ 被跟注的機會不同',paragraphs:[
      '把 LJ 願意跟注全下的牌算一次。AA、KK 各 6 組，AK 有 16 組，合計 28 組。BB 拿 A♠️K🔷，AA 和 KK 各剩 3 組，AK 剩 9 組。會跟注的 28 組一下子少了 13 組。',
      'BB 如果拿 QQ，這 28 組一組都沒少，反而擋掉了原本會棄牌的 AQ、KQ 和 QQ。依照 LJ 的開池頻率加權，再扣掉 BB 的手牌，推 AKo 估計能讓 LJ 棄牌約 93.6%，推 QQ 則是 88.9%。',
      '有趣的是，對上 LJ 願意跟注全下的整段範圍，QQ 還有約 39.9% equity，AKo 只有約 37.1%。AKo 的優勢在於比較少碰到跟注。再想想打掉 JJ 和 TT 的差別。拿 AKo 可以打掉領先自己的牌，換成 QQ 卻少了十二組小一點的對子，原本還能在低牌面向它們拿價值。',
    ],comparison:comparison('LJ 願意跟注 50bb 的組合，扣掉 BB 的手牌後還剩多少？',['BB 手牌','AA','KK','AK'],
      ()=>['AKo','QQ'].map(choices),
      '依照 LJ 開池後的跟注範圍，計入 BB 兩張手牌的阻擋效應。這裡估算的棄牌率和 equity 都沒有再推算先前各家的棄牌。',{unit:'組',after:0})},

    {title:'再往後一位，HJ 願意用哪些更弱的牌跟到 12bb？',paragraphs:[
      '同樣面對 12bb，LJ 的 KQs 只跟約 9%，KJs 幾乎每次都棄牌。換成 HJ，KQs 和 KJs 卻幾乎每次都跟注。拿 AKo 加到 12bb 更容易留下被自己壓制的 Kx，翻出 K 時有機會向它們收費。',
      '再往前看 UTG+1。BB 拿 KK 幾乎都平跟，拿 AKs 和 AKo 也保留很多平跟。UTG+1 的開池範圍比較窄，願意跟到 12bb 的 KQs、KJs 更少。把底池打大，對手留下來的牌也更難打。',
      '這四家遇到 12bb 的總棄牌率都在 65% 左右。換位置時，總頻率變化很小，真正影響 AKo 翻後價值的是對手拿哪些牌跟注。',
    ],range:range('四家遇到 BB 加到 12bb，從 KQs 看起',toTwelve(now),places,'KQs'),
    comparison:handsTable('剩 152 人，開池方有多常跟到 12bb？',toTwelve(now),places,
      ['KQs','KJs','AQo','TT','JJ'],'call','只算平跟。AQo 在前位也會有一部分 4bet，所以還要看圖裡的加注比例。',1)},

    {title:'剩 180 人時，直接推 AKo 的位置又變了',paragraphs:[
      '剩 18% 的時候，BB 拿 AKo 對 UTG、UTG+1 幾乎每次都推，對 LJ 反而只剩約 2% 全下。把 BB 最常用 AKo 全下的三個情境排在一起看，三位開池者願意跟注的牌都是 AA、KK、AK，QQ 全部棄牌。',
      '同樣能打掉 QQ，不代表每次都該推。剩 152 人對 LJ，解裡直接推跟加到 12bb 的 EV 只差 0.00051，這麼小的差距可能受收斂誤差影響。把 92.7% 當成每次遇到 LJ 都該照做的理由，很容易把這個例外用錯地方。',
    ],range:range('剩 180 人時，先看 BB 的 AKo 怎麼打',before,places.map(x=>'對 '+x),'AKo'),
    comparison:handsTable('BB 拿到不同強牌時直接全下的頻率',before,places,
      ['AKo','AKs','KK'],'jam','剩 18%，四家都開到 2bb。AKo 幾乎每次直接推的兩個位置，和剩 15.2% 不同。')},

    {title:'用跟注範圍核對這個例外',paragraphs:[
      '判斷一手牌有沒有理由直接推，可以先找出對手願意跟到 12bb、卻會對全下棄牌的那一段。拿 AKo 想把 QQ、JJ 打掉，也想留下 AQ、KQ。接著再看自己擋掉多少會跟注全下的牌，以及留下那些弱牌能賺到多少。',
    ],range:range('三個 BB 常用 AKo 全下的情境，換開池方看最後跟注',jams,labels,'QQ')},
    {title:'同一批前中位，對較小的 3bet 呢？',paragraphs:[
      '最後回到剩 180 人。四家拿 QQ 都會跟到 12bb。換成 TT，UTG 約 76% 棄牌，HJ 卻有約 66% 直接 4bet jam。HJ 的 TT 雖然比較常全下，解裡平跟的 EV 反而高 0.00211，這個小差距可能來自收斂誤差。從 BB 的角度，值得記的是加到 12bb 就可能遇到 TT 再推。判斷 AKo 要不要直接全下，得把這種回應也算進去。',
    ],range:range('剩 18%，開池方遇到 12bb 的回應',toTwelve(before),places,'JJ')},
  ],
  rule:'面對同樣的開池尺寸，先比較對手願意跟較小的 3bet、卻會對全下棄牌的牌型。拿 AKo 能打掉哪些口袋對、會失去哪幾手較弱的 Ax 和 Kx，往往比對手總共棄多少更有用。',
});
