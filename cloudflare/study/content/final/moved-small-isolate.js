import nodes from '../../data.js';
import {potLayers} from '../../pot-layers.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {callEV} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,calls,cutoff,sizes} from './moved-reply-evidence.js';

const small=cutoff('SB');
const pairs=['AA','KK','QQ','JJ'];
const aces=['AKo','AKs','AJo','ATs'];
const isolate=(id,h)=>rate(id,'R16',h);
const overCall=(id,h)=>gap(id,h,'R16','C');

// At showdown CO has matched 13. The extra three from SB are either
// uncalled or matched only by the big blind.
function bothPots(){
  const {stacks}=nodes[small[0]];
  const played=folded=>potLayers([
    {seat:'CO',paid:stacks[4],folded:false},
    {seat:'SB',paid:stacks[7],folded:false},
    {seat:'BB',paid:folded?1:stacks[7],folded},
  ]);
  const duel=played(true),multi=played(false);
  return [['大盲棄 · 兩家爭',duel.total],['大盲棄 · 退回小盲',duel.refund.amount],
    ['大盲跟 · 主池',multi.pots[0].amount],['大盲跟 · 邊池',multi.pots[1].amount]];
}

export const smallIsolate=answer('small-isolate','AsAh',17469,small,'SB-CO-size12','jam',
['全下','13bb','16bb','邊池','KK','JJ','ATs','AKo'],{
  title:'小盲拿 AA，看到 CO 開到 12bb 就推，看到 13bb 卻先跟',
  intro:'千人賽決賽桌最後八人，CO 有 13bb，開到 12bb，BTN 棄牌。你在小盲有 19bb，拿 A♠️A❤️。大盲還有 16bb 沒行動，你可以跟到 12bb，也能直接推到 16bb。',
  question:'只把 CO 的選擇改成推滿 13bb。你的 AA 還要每次都讓大盲也面對全下嗎？',
  feedback:'原解的 AA 改成約 99.94% 只跟，KK 卻開始常常推到 16bb。要先分清楚，這兩次推到 16bb 能讓哪幾個人再做決定。',
  sections:[
    step('只有 12bb 這次，還能向 CO 要最後一盲',[
      '你在小盲已投 0.5bb。CO 開到 12bb，你再補 11.5bb 就能跟。如果大盲棄牌，底池共 26bb。你還有 7bb，CO 還有 1bb。拿 AA，原解選擇現在就向他要最後這 1bb。',
      'CO 一開始就推 13bb，這次只跟也已經把他打到全下。你再推到 16bb，只剩下大盲這一家會面對額外的 3bb。AA 這時幾乎全跟，KK 和 QQ 反而各有約六到七成推到 16bb。',
    ],'CO 開到 12bb 或推滿 13bb，小盲四手大對子推到 16bb 的比例',
    sizes(small,pairs,isolate),
    '兩次小盲都能 cover 其餘兩家。推到 16bb 是下滿有效籌碼，小盲自己至少還留 3bb。','%','jam'),
    step('小盲推到 16bb，CO 到底爭的是哪一池？',[
      '先假設 CO 最後放滿 13bb。大盲棄牌，留下他的 1bb。兩家各投入 13bb，再加前注 1bb，最後爭 28bb。小盲多放的 3bb 退回。小盲輸了也還有 6bb。',
      '改成大盲跟滿 16bb，三家各投 13bb 加前注，主池 40bb。小盲和大盲各多投 3bb，另成 6bb 邊池。CO 就算拿到最好的牌，最多也只能贏主池。若小盲的牌排第二，還能贏那 6bb。',
    ],'假設 CO 最後投入 13bb、小盲推到 16bb，大盲兩種選擇的底池分配',
    bothPots,
    '按投入試算。大盲已投的 1bb 算在他的 16bb 裡。退回的 3bb 不進底池，也不算獲利。','bb'),
    step('AA 的推牌率差了將近一百個百分點',[
      '看 CO 只開到 12bb 那欄。小盲 AA 推到 16bb 比平跟多約 0.018 個獎金 EV 單位。KK、QQ 平跟較好，分別多約 0.009 和 0.012。JJ 約 57% 推，兩個選項只差約 0.0002。',
      '換成 CO 已經全下，四手的差額都不到 0.002。AA 幾乎每次只跟，並不代表推回去就會損失很多。這裡用原解比較同一手的選項，末幾位可能受求解精度影響。',
    ],'小盲拿四手大對子推到 16bb，減只跟 CO 的獎金 EV',
    sizes(small,pairs,overCall),
    '12bb 這次的平跟可能打到翻牌。13bb 這次平跟後，還要等大盲決定。',ev),
    step('AKo 和 ATs 則是在 CO 推滿後才常常再推',[
      'CO 開到 12bb，小盲 AKo 約 21% 推到 16bb。同花的 AKs 約 69% 推，ATs 卻只有約 5%。換成 CO 已經推了，AKo 和 AKs 幾乎都推回去，ATs 也約 96% 推。',
      '注意 AJo。這手在 CO 開到 12bb 時已經約八成推，看到 CO 直接全下，反而降到約六成。就算手上都有一張 A，也無法把四手牌的變化歸成同一個方向。',
    ],'CO 用兩種大尺寸開池，小盲各手 Ax 推到 16bb 的比例',
    sizes(small,aces,isolate),
    '四手面對兩個尺寸都選擇入池，少推的部分改成跟注。','%','jam'),
    step('大盲看到小盲再推，最常遇上的 A 換了',[
      '先不指定其他人的底牌，只看小盲自己怎麼分配。CO 開到 12bb 時，十二組 AJo 裡約 9.57 組推到 16bb，AKo 卻只有約 2.52 組。若你在大盲只提防 AK，會嚴重低估 AJo。',
      'CO 推滿 13bb，AKo 裡約十二組全推，AJo 則約 7.01 組。兩個尺寸下，小盲總共約 28 和 47 組推到 16bb。大盲若要跟，還得把 CO 和自己手上的牌會擋掉多少組算進去。',
    ],'只看小盲自己，四手 Ax 各有幾組再推到 16bb？',
    sizes(small,aces,(id,h)=>handCombos(id,h,'R16')),
    '先按小盲原有的四組同花或十二組不同花計算。沒有把三家各自的頻率直接相乘。',combos,'jam'),
    step('拿 AKo 推得多，還是先確認跟注差多少',[
      'CO 推滿後，小盲的 AKo 幾乎每次都推。再推比跟注多約 0.0014 個獎金 EV 單位，兩個選擇其實很近。AJo 更接近，約差 0.0005。',
      '反而是 CO 只開到 12bb 時的 ATs，跟注比再推多約 0.0044。這手牌換個尺寸後打法幾乎整個對調，值得先問哪一桌多留一次決定的機會，而不是只看手上的 A 擋到多少 AK。',
    ],'小盲的四手 Ax 推到 16bb，減平跟的獎金 EV',
    sizes(small,aces,overCall),
    '各列都和小盲當下平跟比較。需要知道 CO 或大盲會棄哪些牌時，要另外查他們面對這次再推的行動。',ev),
    step('輪到小盲拿 77，多半在跟和棄之間選',[
      '77 的打法和前面幾手不同。兩次都約一半跟注，幾乎不會拿去推到 16bb。88 卻幾乎每次都跟。這兩手是決定要不要入池的好例子。',
      'ATs 經常參與底池，ATo 卻是面對 12bb 只約 11% 跟，其他棄牌。CO 推到 13bb，ATo 跟注接近零，另外還有約 1.34% 會推到 16bb。這也是只看跟注率容易漏掉的部分。',
    ],'小盲面對 12bb 和 13bb，77、88 和 ATo 的跟注比例',
    sizes(small,['77','88','ATo'],calls),
    '同樣是沒有跟注，AA 有時是再推，ATo 絕大多數是棄牌。','%','call'),
    step('小盲是全桌最大碼，跟輸也會掉到最後',[
      '這桌原本最短的是 BTN 的 11bb。即使只跟 CO 單挑，輸掉 12bb 剩 7bb，輸 13bb 剩 6bb。你不會立刻出局，卻可能一手從第一掉到最後。',
      '回看 77，兩次跟和棄的差都不到 0.013。但 88 跟注兩次都多出 0.23 以上。ATo 則是兩次跟注都比較差，連改成推到 16bb 也比棄牌差。看到它偶爾入池，不必把那一點頻率當成固定任務。',
    ],'小盲拿 77、88 和 ATo，跟注減棄牌的獎金 EV',
    sizes(small,['77','88','ATo'],callEV),
    '圖裡已經回到要不要跟注的問題。全桌最大碼也得考慮輸掉以後還能 cover 誰。',ev),
  ],
  transfer:'大盲拿 16bb 跟進來，CO 先開到 12bb，後來補了最後 1bb。他能拿走 46bb 嗎？',
  resolution:'最多拿 40bb。多出的 6bb 只有兩個盲位能爭。大盲如果棄牌，才是 CO 補 1bb 爭 28bb。',
  rule:'身後還有人，先分清楚再推能讓誰再決定一次。算清每一層底池的資格，再比較推和跟的獎金 EV。',
});
