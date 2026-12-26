import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {flow,larger,sample,topPair} from './short-report-study.js';
import {has,mass,table} from './ring-four-table.js';

const ace=table(100,'SB','BB','aceDry');
const low=table(100,'SB','BB','run');
const raiseToTwelve=nodes[ace.raise].parent;
const extra=[raiseToTwelve,nodes[raiseToTwelve].parent];
const rows=line=>sample({...line.matchup,spread:'matched'});
const average=line=>rows(line).rows.mean;
const ak=has('AKs','AKo');

export const hundred=ace.lesson('hundred','76s','AKs',{
  title:'盲戰 100bb，A95、543 和 876，誰打第一注？',
  tags:['BvB','單 A 彩虹','三連','延續下注','過牌'],extra,spread:'matched',
  holding:'AsKs',
  intro:'100bb，你在小盲拿 A♠️K♠️ 開到 4bb。大盲加到 12bb，你再加到 27bb，他跟注。底池 55bb，兩家各剩 73bb。先翻出 A❤️9🔷5☘️，再換成 5❤️4❤️3🔷。如果只看這兩張翻牌，兩次都是小盲比較常先打。現在把第二張改成 8🔷7❤️6❤️，結果完全不同。',
  question:'同樣三張相連的小牌，哪一張會讓小盲從先打六成變成只打約 4%？',
  feedback:'在 876，大盲能有兩種順子和兩種兩對。小盲連一組順子都沒有。先回到翻前，看看哪些同花連張跟注 27bb，哪些一開始就沒有走這條線。',
  transfer:'在 8🔷7❤️6❤️ 上，你拿 A❤️K❤️。對手亮出 T❤️9❤️，還能把剩下七張紅心都當成轉牌反超的機會嗎？',
  resolution:'要再扣一張。8❤️ 補齊對方的 6 到 T 同花順，成了 A 高同花也贏不了。其餘六張紅心會讓你在轉牌領先，河牌還要避開那張 8❤️。',
  rule:'小盲 4bet 後遇到三連，先從大盲跟注的同花連張找出順子和兩對，再依手上有沒有同花聽牌，判斷過牌後遇到大注還能靠什麼追。',
  sections:[
    {title:'小盲先開到 4bb，已經篩掉不少牌',paragraphs:[
      '這桌小盲約 78% limp，只有約 10% 開到 4bb。你拿 AKs 也有 52% 先 limp，另外 48% 開池。所以你拿到黑桃 AK，不一定會有機會用到這張翻牌報表。',
      '四組 AKs 裡，1.92 組開到 4bb。遇到 12bb，這些牌都加到 27bb。AKo 則先剩 2.28 組，再有約三分之二加到 27bb。其餘的 AKo 都直接推，沒有一組跟 12bb。直接推即使被跟注，也不會再有翻牌決定。',
      '大盲拿 AKo 十二組都直接推回去，AKs 也只保留約 1.36 組跟注。換成 AA，六組都加到 12bb，又都只跟 27bb。你手上的 AK 中頂對時，先記得對方仍可能有 AA。'
    ],chart:mass('翻牌 A❤️9🔷5☘️，兩家有多少 AK 和 AA',()=>[ak,has('AA')].flatMap((f,i)=>[
      ['SB '+(i?'AA':'AK'),ace.open.n(f)],['BB '+(i?'AA':'AK'),ace.call.n(f)]]),
      '公共牌先拿走一張 A。小盲的 AA 在開池時就只有 1.77 組，翻牌再少一半。')},
    {title:'A95 上，小盲可以向誰拿價值？',paragraphs:[
      '小盲的頂對占 41% 左右，大盲只有約 27%。你拿 A♠️K♠️，對方還有 6.74 組 AQ、AJ。這兩手都被你壓制，如果願意跟一注，你對它們有約 85% 的權益。',
      '兩張 A 已經用掉，對手還有一組 AA。再把剩下的 99、A5s 放回去，兩對以上合計只有約 1.09 組。算上其他手牌，你對大盲翻前跟注的攤牌權益是 83.43%。',
      '原解在單 A 彩虹面，小盲平均打 98.01%，這張 A95 打 97.74%。大盲就算想趁你過牌時下注，能等到這個機會的次數也不多。'
    ],chart:chart('A95 先比較兩家頂對，再看小盲黑桃 AK 的權益',()=>[
      ['SB 頂對',ace.open.pct(r=>topPair(r,ace.board))],['BB 頂對',ace.call.pct(r=>topPair(r,ace.board))],
      ['AK 對 AQ、AJ',ace.call.vs('AsKs',has('AQs','AQo','AJs','AJo'))],['AK 對全部',ace.call.vs('AsKs')]],
      '前兩列是手牌占比，後兩列是發完轉河能分到的底池。')},
    {title:'換成 543，先找大盲的 76 和 54',paragraphs:[
      '在 5❤️4❤️3🔷，大盲有 1.98 組 76s 加到 12bb 再跟注。翻牌一種花色都沒擋到，這些牌全部成順。還有 1.64 組 54s，紅心被擋住，剩下 1.23 組兩對。',
      '你拿 A♠️K♠️，補一張 2 就能做小順。可是對手有一張 6 就做成更大的順子。碰上 76 或 54 這兩批牌，黑桃 AK 只能分到約 7%。',
      '好在對方還有十組多 AQ、AJ，讓你的 A high 能贏一些。把大盲全部翻前跟注放回來，黑桃 AK 還有約 53%。這次小盲整體打 61.54%，與三連平均 61.62% 很接近。'
    ],chart:mass('5❤️4❤️3🔷 上，哪一家留下順子和兩對',()=>[4,2].flatMap((c,i)=>[
      ['SB '+(i?'兩對':'順子'),low.open.n(r=>r.category===c)],['BB '+(i?'兩對':'順子'),low.call.n(r=>r.category===c)]]),
      '小盲拿 76s、54s 就算有開到 4bb，遇到 12bb 都只跟。')},
    {title:'三連裡的小盲最低點，8🔷7❤️6❤️',paragraphs:[
      '這次 T9s 兩組都能做成最大順，剛才拿到兩對的 54s 也變成順子，合計 3.64 組。再看兩對，87s 有 1.21 組，76s 有約 1.49 組。小盲只有極少的 88 和 77 做成暗三條。',
      '你拿黑桃 AK，頂多期待兩張高牌能對付一對。遇到兩對以上，只能分到約 3%。換成 A❤️K❤️，面對已經成順的牌還能分到約三分之一，對大盲全部翻前跟注則有約 65%。',
      '原解裡小盲只打 3.99%。把 8🔷 換成 5🔷，大盲的 98s 變成最大順，另外兩手順子卻消失。小盲多打到 15.37%，還是離 543 的六成很遠。'
    ],chart:chart('三連聽花面，同一手 AK 換花色，對 BB 所有翻前跟注',()=>['AsKs','AhKh'].flatMap((h,i)=>[
      [(i?'紅心':'黑桃')+' 543',low.call.vs(h)],[(i?'紅心':'黑桃')+' 876',low.call.vs(h,undefined,rows(low).peer.board)]]),
      '公共牌都有兩張紅心。在 876 上，只有兩張高牌與同時有堅果同花聽牌的處境差了二成多。')},
    {title:'大盲那一注，要先等你過牌',paragraphs:[
      'A95 上，你過牌 2.26%。大盲面對過牌約打 36%，乘起來每百次只有約 0.81 次由大盲先下注。到 543，你過牌 38.46%，這個次數增到 24.59。',
      '換成 876，你有 96.01% 過牌。大盲面對過牌打約 73%，換算每一百次，約 70 次由大盲先打，另外約 26 次兩家都過牌。',
      '先釐清每一張牌面，兩家是誰更常先打。接著才針對自己拿到的 AK，問大盲哪些兩對、順子、同花聽牌可能打大。三連平均六成，是把最低不到 4% 的 876 和最高超過 99% 的 AKQ 都放在一起算。'
    ],chart:chart('從翻牌開始算，每一百次有幾次由大盲先打',()=>[
      ['A95',flow(ace.matchup,average(ace)).second],['543',flow(low.matchup,average(low)).second],
      ['765',flow(low.matchup,rows(low).item).second],['876',flow(low.matchup,rows(low).peer).second]],
      '先在每一張牌面用小盲過牌率乘上大盲面對過牌的下注率。不能把整類翻牌的兩個平均直接相乘。','raise')},
    {title:'那單 A 乾燥面，還有需要另外看的例外嗎？',paragraphs:[
      '回到小盲有頂對的情況。把三張牌改成 A❤️8🔷7☘️，你拿 A♠️K♠️。大盲現在能有 1.21 組 87s 中兩對，對手的兩對以上總計 2.21 組，約是 A95 的兩倍。',
      '再把 7☘️ 換成 3☘️，剛才那批 87s 只剩一對。能拿 A3s 做成兩對的又很少。對大盲全部跟注，黑桃 AK 的權益從約 79% 回升到約 86%。',
      '兩張都是單 A 彩虹，小盲的原解下注率卻從 86.61% 增到 99.98%。你不需要硬背這些數字。先查對方哪些同花連張會跟 27bb，再看它們有沒有剛好湊成兩對，才知道哪幾張看似乾燥的翻牌值得多看一次。'
    ],chart:chart('小盲在 A87 和 A83，哪些尺寸改變了？',()=>{
      const {peer,item}=rows(ace);
      return [['A87 小注',peer.small],['A83 小注',item.small],
        ['A87 超過四成',larger(peer)],['A83 超過四成',larger(item)]];
    },'A83 的小注增加，超過四成底池的下注卻變少。比較兩手頂對的價值時，也要一起看下注尺寸。','raise')},
  ],
});
