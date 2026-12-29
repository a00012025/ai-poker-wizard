import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {callEV,byHand} from '../core/rfi-evidence.js';
import {comboWeight,rate} from '../../third-weights.js';
import {matchPrice,reraiser} from './cold-field-lines.js';
import {breakEven,fiftyReplies} from './cold-replies.js';

const [btn,sb,bb]=fiftyReplies;
const first=[btn,sb];
const tags=['翻前','Chip EV','LJ','CO','BTN','SB','50bb','冷 4b','5bet'];
const precise=n=>+n.toFixed(3);

// CO still has 43.1bb behind. Keep the two payoffs in chips at the CO
// decision, before weighting by the final player's response to the shove.
function shove({last,co},hero){
  const call=versus(last,hero,'C'),fold=versus(last,hero,'F');
  const risk=nodes[last].pot-nodes[co].pot;
  const won=nodes[co].pot,pot=matchPrice(last).pot;
  const loss=risk-pot*call.eq;
  return {call,fold,loss,won,pot,risk,ev:fold.share*won-call.share*loss};
}

// Only move AQ suited between the two actions. Other combo weights and
// the denominator are unchanged, even though equity when called changes.
function shiftAQ(line){
  const {call,fold,won,pot,risk,ev}=shove(line,'A5s');
  const from=action=>action.kept.find(k=>k.name==='AQs');
  const gain=(won+risk-pot*from(fold).eq)/(call.weight+fold.weight);
  return [[line.seat+' 都棄牌',precise(ev+gain*(from(call)?.w??0))],
    [line.seat+' 都跟注',precise(ev-gain*from(fold).w)]];
}

const wheel={
  id:'cold-final-wheel',focus:'A5s',tags:[...tags,'A5s','AQs','KQs'],
  nodeIds:[btn.co,btn.last,sb.co,sb.last,btn.third,sb.third,reraiser(50)],
  title:'CO 拿 A5s 推 50bb，小盲會棄掉更多組，怎麼還是推不動？',
  holding:'As5s',
  intro:'LJ 開到 2.3bb，你在 CO 拿 A♠️5♠️ 加到 6.9bb，BTN 加到 15bb，兩盲和 LJ 棄牌。這次你想推。換一桌改成小盲加到 16bb，大盲和 LJ 棄牌。你一樣只需要打掉一家。',
  question:'如果你知道小盲會比 BTN 多棄掉約半組牌，被跟時你的權益還高一點，是不是更該推給小盲？',
  feedback:'先把跟注組數也算出來。多打掉半組牌的同時，對面還能多留多少組來跟你？',
  sections:[
    {title:'AQo 和 KQs 都能打掉，兩桌差在 AQs',paragraphs:[
      '對 BTN 推，約 2.12 組 AQo 和 2.63 組 KQs 都會棄牌。小盲也把這兩手棄光，KQs 還多了整整一組。這是你拿 A♠️5♠️，已經扣掉 A♠️ 以後的結果。',
      '換成 AQs，BTN 加到 15bb 後約剩 1.68 組，面對全下都棄牌。小盲加到 16bb 後約剩 1.69 組，有將近四成跟注，約 0.67 組。對手拿同花 AQ，你發到攤牌只分到約 30.82%，很希望它也棄牌。',
      '把其他牌放回來，小盲比 BTN 約多 0.49 組棄牌，卻也多了約 3.86 組跟注。這些多出來的跟注裡，光 TT 就多了將近三組。',
    ],chart:chart('CO 拿 A5s 推，對方有幾組棄牌、幾組跟注？',()=>first.flatMap(({seat,last})=>[
      [seat+' 棄牌',precise(versus(last,'A5s','F').weight)],[seat+' 跟注',precise(versus(last,'A5s','C').weight)]]),
      '分別從 BTN 加到 15bb、小盲加到 16bb 的組合扣牌。原解 CO 只對 BTN 推 A5s。對小盲是試算改推後，對手仍照原解回應的結果。',['fold','call','fold','call'],' 組')},
    {title:'如果被跟，兩次都要虧約 12bb',paragraphs:[
      '你要再投入 43.1bb。BTN 跟，最後底池 104.8bb。你對這批跟注的牌約有 29.68% 權益，平均分回 31.11bb，所以每遇到一次跟注約虧 11.99bb。',
      '小盲跟，最後底池 104.3bb。你對他的跟注約有 29.92%，這次約虧 11.89bb。小盲多跟的那些 TT，你對它們約有 32.94%，比碰到 AA 好很多。',
      '兩邊的損失只差約 0.1bb。現在要問的是，直接拿走底池的機會差多少。',
    ],chart:chart('只看跟注的牌，CO 的 A5s 能分到多少？',()=>first.map(({seat,last})=>[
      seat+' 跟注',percent(versus(last,'A5s','C').eq)]),
      '對手的 AQs 都比 A5s 大，BTN 一組也沒有跟。每桌都只用該桌真正跟注的組合加權。')},
    {title:'你需要他棄牌三成左右',paragraphs:[
      'BTN 棄牌時你贏 26.7bb，跟注時你平均虧約 11.99bb。兩種結果相差約 38.69bb。拿 11.99 除以 38.69，需要約 30.99% 棄牌，才剛好能靠贏走底池補回被跟注的損失。',
      '實際能打掉約 8.57 組，除以扣牌後的 26.70 組，約有 32.08%。超過門檻約 1%。對小盲呢？約 9.06 組除以 31.06 組，只剩約 29.16%。',
      '小盲原本的底池還大 0.5bb，被跟又少虧一點，打平只要約 30.42% 棄牌。目前的棄牌率還差 1% 以上。',
    ],chart:chart('拿 A5s 推，對方需要棄多少，按組合又估計棄多少？',()=>first.flatMap(line=>{
      const {loss,won,fold}=shove(line,'A5s');
      return [[line.seat+' 打平門檻',percent(loss/(won+loss))],[line.seat+' 估計棄牌',percent(fold.share)]];
    }),'只拿全下和現在棄牌相比。若要決定推還是跟，還要比平跟的 EV。',[null,'fold',null,'fold'])},
    {title:'小差距要乘上兩種結果的價差',paragraphs:[
      '對 BTN，32.08% 乘上 26.7bb，約拿回 8.56bb。剩下 67.92% 乘上虧掉的約 11.99bb，約虧 8.15bb。一開始先保留小數，兩者相抵約多賺 0.42bb。',
      '對小盲，同樣把兩種結果加權，約少賺 0.50bb。這個估算沒有重建 LJ 等人棄掉的牌，兩桌和原解各差約 0.1bb，推和棄牌的順序都沒變。',
      '回到真正的選擇。對 BTN，原解平跟多賺 0.555bb，推多賺 0.558bb。兩者近到要留意收斂誤差。對小盲，平跟多賺 0.138bb，推卻少賺 0.386bb。這次改推比平跟少賺超過半個大盲。',
    ],chart:chart('CO 的 A5s 推比棄牌多賺多少？',()=>first.flatMap(line=>[
      [line.seat+' 估算',precise(shove(line,'A5s').ev)],[line.seat+' 原解',gap(line.co,'A5s','RAI','F')]]),
      '估算只扣自己兩張牌，原解用 CO 面對兩個尺寸時的全下 EV。',null,'bb')},
    {title:'小盲如果把 AQs 都棄牌呢？',paragraphs:[
      '你很確定一個對手拿 AQs 加到 16bb 之後，遇到推就棄牌。先假設他和原來的小盲只差在這一手。約 0.67 組跟注改成棄牌，影響多大？',
      '每次遇到那手 AQs，原本平均虧約 10.95bb，現在改成贏 27.2bb。相差約 38.15bb，乘上 0.666 除以 31.058，約改善 0.82bb。推的估算從少賺 0.50bb 變成多賺 0.32bb。',
      '反過來，BTN 如果每次拿 AQs 都跟，你推的估算會掉到少賺約 1.94bb。這些只是把那手牌挪過去，其他牌都固定。你還要確認他原來會不會用足夠的 AQs 加注，才能估計這個調整值多少。',
    ],chart:chart('只改對手 AQs 跟不跟，重新估算 CO 推比棄牌多賺多少',()=>first.flatMap(shiftAQ),
      '每兩列只動一手 AQs，其他跟注或棄牌的牌都保留。這是條件試算，沒有重新求解。',null,'bb')},
  ],
  rule:'把對方棄掉的組數除以原本加注的組數。對方多棄半組，卻多跟將近四組，你直接拿走底池的機會反而變小。',
  transfer:'若 BTN 只多跟約 0.3 組 AQs，這個全下和棄牌相比還有利嗎？',
  resolution:'每組從棄牌轉成跟注，按 26.70 組攤開，約讓你少賺 1.4bb。0.3 組就影響約 0.42bb，足以用完簡化估算裡的優勢。這還沒算平跟本來就能賺到的籌碼。',
};

const allTags=[...tags,'BB','AQs','TT'];
const finalCards=['AQs','TT'];

function comparison(line,h,omitted){
  const range=versus(line.co,h,'RAI');
  return [[h+' 原本',percent(range.eq)],[h+' 去掉 '+omitted,equityWithout(range,[omitted])]];
}

const queen={
  id:'cold-final-queen',focus:'AQs',tags:[...allTags,'AQo','A5s'],
  nodeIds:[btn.last,sb.last,bb.last,btn.co,sb.co,bb.co,btn.third,sb.third,bb.third],
  title:'50bb，大盲拿 AQs 每次都跟，小盲只跟四成，誰跟的組數多？',
  holding:'AsQs',
  intro:'LJ 開到 2.3bb，CO 加到 6.9bb，你在 BTN 拿 A♠️Q♠️ 再加到 15bb。兩盲和 LJ 棄牌，CO 推 50bb。你知道他會拿 A5s 推，可是手上的 A 也剛好擋到這張牌。',
  question:'你在 BTN 原本要補 35bb。換到小盲或大盲，加到 16bb 再面對全下，只要補 34bb。這一個大盲，能把 AQs 從棄牌變成跟注嗎？',
  feedback:'先把三個位置真正需要的權益算完，再看你選擇加到 15bb 或 16bb 的時候，各有幾組 AQs 走到這裡。',
  sections:[
    {title:'少補 1bb，打平門檻少多少？',paragraphs:[
      '你在 BTN，把 35bb 放進去，最後底池 104.8bb。除了兩家的 50bb，還有 LJ 的 2.3bb、兩盲和前注。需要 33.4% 權益。',
      '你在小盲，加到 16bb 時已經把原來的 0.5bb 算在裡面。跟注只要補 34bb，最後底池也少了半個大盲。34 除以 104.3，約要 32.6%。',
      '你在大盲，同樣補 34bb，最後底池又少了半個大盲，打平約需 32.76%。所以三個位置裡，小盲的價格最好。',
    ],chart:chart('CO 推 50bb，先做 4bet 的玩家跟注需要多少權益？',()=>fiftyReplies.map(line=>[line.seat,breakEven(line.last)]),
      '三桌都讓 LJ 先棄牌。輪回第三家，跟注就一定單挑。')},
    {title:'小盲最便宜，卻沒有每次都跟',paragraphs:[
      '原解在 BTN 拿 AQs 遇到推，每次都棄牌。小盲跟了約四成。大盲的價格比小盲差一點，卻是唯一每次都跟的位置。',
      '這次 CO 推的牌也換了。對小盲推的只有 JJ 到 AA、AKs、AKo。對大盲多了約 0.88 組 TT。你對 TT 能分到約 45.72%，雖然少於一半，已經遠高於你要的 32.76%。',
      '再看 AA。你自己有 A♠️，CO 加完再推的 AA，對小盲還有約 1.09 組，對大盲只剩約 0.94 組。你對它只能分到約 12.57%。一頭多出 TT，另一頭少掉一些 AA。',
      '換成 AQo，還是有一張 A 和一張 Q 能擋大對。小盲跟注卻比棄牌少賺約 4.05bb，大盲也少賺約 3.49bb，兩個位置都全棄。面對這麼緊的全下範圍，能不能做出同花已足以改變跟注的決定。',
    ],chart:chart('已經加到 15bb 或 16bb 的 AQs，遇到 CO 全下有多常跟？',()=>fiftyReplies.map(line=>[line.seat,rate(line.last,'C','AQs')]),
      '這裡每桌都有 AQs 走到跟注決定，數量卻不一樣。','call')},
    {title:'跟四成的那一桌，反而留下更多 AQs',paragraphs:[
      '回到你還沒入池的時候。小盲四組 AQs 約有 2.26 組加到 16bb。大盲卻只有約 0.58 組加到這個尺寸。',
      '輪回你，小盲把 2.256 組乘上 39.36%，約有 0.89 組跟注。大盲的 0.584 組每次都跟，還是比小盲少約 0.3 組。你在 BTN 加到 15bb 的 2.24 組則全部棄牌。',
      '如果現在換你坐 CO 拿 A♠️K🔷 推，先扣掉黑桃那組 AQ。小盲剩約 0.67 組 AQs 會跟，大盲剩約 0.44 組。順序還是一樣。',
    ],chart:chart('每個位置有幾組 AQs 面對全下，最後跟了幾組？',()=>fiftyReplies.flatMap(({seat,last})=>{
      const n=nodes[last],h=n.hands.AQs;
      return [[seat+' 加注',h.reach],[seat+' 跟注',precise(comboWeight('AQs',h,n.actions.findIndex(a=>a.code==='C')))]];
    }),'第一列起每兩列看一個位置。不指定 CO 的兩張牌，先保留每種花色。',['raise','call','raise','call','raise','call'],' 組')},
    {title:'BTN 雖然遇得到 A5s，還是要先扣掉一組花色',paragraphs:[
      '回到你拿 A♠️Q♠️ 加到 15bb。CO 原有約 1.45 組 A5s 會推。你擋掉黑桃，還能遇到約 1.09 組，對它們有約 69.18% 權益。',
      '假設他只拿掉 A5s，其他推的牌都保留，對 CO 估計有 31.75% 權益。放回 A5s，增加到 33.44%。對照 33.4% 門檻，是不是就應該跟？',
      '把你手上的牌換成 TT。不擋到 A5s 的任何一組，對它約有 67.06% 權益。你也不擋 AK，這批對手又有將近十一組。算完 TT 單挑約有 33.67%，也在門檻附近。',
    ],chart:chart('BTN 拿 AQs 或 TT，CO 有沒有推 A5s 差多少？',()=>finalCards.flatMap(h=>comparison(btn,h,'A5s')),
      '只扣自己的牌。原本那一列是按 CO 所有全下組合估算，沒有重建前面玩家棄掉的底牌。')},
    {title:'一個算得過價格的跟注，原解卻少賺 0.328bb',paragraphs:[
      '拿 33.44% 乘上 104.8bb，扣掉 35bb，只多賺約 0.05bb。這個估算的誤差足以讓跟注從小賺變成虧損。看完整決策，BTN 拿 AQs 跟注少賺 0.328bb。換成 TT，跟注多賺 0.032bb，跟了將近 77%。',
      '到了小盲，AQs 跟注少賺 0.007bb，仍跟了約四成。兩手這麼接近打平，都得留意收斂誤差。大盲拿 AQs 跟注則多賺 0.476bb，全部跟。',
      'TT 比較單純。小盲和大盲遇到 CO 推，跟注各多賺約 0.7bb，加到 16bb 的組合全部跟。只看最後一下，兩盲都一樣。要比誰真的跟得多，又該回到第一次決定。',
    ],chart:chart('面對 50bb 全下，跟注相對棄牌的 EV',()=>fiftyReplies.flatMap(line=>finalCards.map(h=>[
      line.seat+' '+h,callEV(line.last,h)])),
      '用最後一位玩家實際面對 CO 全下的決策，包含各桌自己的價格和先前行動。',null,'bb')},
  ],
  rule:'看見百分之百跟注，先把當初加注的組數找回來。比較邊緣牌，單挑估算只高過門檻一點時，再查跟注原本能賺多少。',
  transfer:'AQs 在兩盲偶爾或每次都跟，改成 AQo 呢？',
  resolution:'兩盲 AQo 都棄牌。小盲跟注少賺 4.05bb，大盲也少賺 3.492bb。兩手都能擋 AA、QQ，少了同花，這次跟注已經離打平很遠。',
};

const neighbors=['99','TT','JJ'];
const tens={
  id:'cold-final-tens',focus:'TT',tags:[...allTags,'JJ','99'],
  nodeIds:[bb.last,bb.co,bb.third,sb.last,sb.co,sb.third,reraiser(50)],
  title:'大盲拿 TT，CO 也可能有 TT。誰先擋掉了比較多組？',
  holding:'TsTd',
  intro:'50bb，LJ 開到 2.3bb，CO 加到 6.9bb。你在大盲拿 T♠️T🔷 再加到 16bb，LJ 棄牌，CO 全下。你知道 CO 這次會推一半左右的 TT。那你真的會常遇到另一對 T 嗎？',
  question:'兩張 T 在你手上，對方只剩一種花色。假如換你坐 CO 推 TT，留給大盲跟注的 TT 和你剛才遇到的會一樣多嗎？',
  feedback:'兩家都只剩一種花色搭配，但 CO 先前加到 6.9bb 的比例和大盲加到 16bb 的比例差很多。',
  sections:[
    {title:'CO 推一半，先從哪幾組算起？',paragraphs:[
      '原本 CO 有六組 TT，面對 LJ 開池，71.6% 平跟，28.4% 加到 6.9bb，一組也沒有直接推。只有加注的約 1.70 組才會遇到你再加到 16bb。兩次決定顯示的權重精度不同，這裡剩約 1.69 組。',
      '原解裡面約 51.77% 推，乘回去約 0.876 組。你拿 T♠️T🔷，對方只剩 T❤️T☘️ 這一種花色，真正能推給你跟的 TT 只有約 0.146 組。',
      '你拿 99 或 JJ，這 0.876 組才會完整留下。99 沒有拿來加到 16bb，所以接下來算實際跟注時，只比較 TT 和 JJ。',
    ],chart:chart('大盲拿不同口袋對，CO 還有幾組 TT 能推？',()=>['TT','JJ','99'].map(h=>[
      h,precise(versus(bb.co,h,'RAI').kept.find(k=>k.name==='TT').w)]),
      '最後一列是換底牌看阻擋效應，大盲沒有拿 99 加到 16bb。','jam',' 組')},
    {title:'把 CO 的 TT 抽掉，誰會心疼？',paragraphs:[
      '你拿 TT 遇到 TT，權益各半。比起跟注需要的約 32.76%，當然很願意遇到這一手。可是它只剩約 0.15 組，就算 CO 全部改成平跟，你對全下的估計權益也只從 33.76% 降到 33.67%。',
      '拿 JJ，除了完整留下對面的 TT，遇到還能分到約 81.9%。拿掉這些 TT，單挑權益會從 38.21% 掉到 36.59%，差了約 1.62%。',
      '底池 103.8bb，差 1.62%，換成跟注價值就是約 1.68bb。兩手都希望對方推 TT，真正對這幾組全下比較敏感的是 JJ。',
    ],chart:chart('大盲單挑 CO，只改 CO 的 TT 推不推',()=>['TT','JJ'].flatMap(h=>comparison(bb,h,'TT')),
      '假設原先推的 TT 全部改成平跟。其他手牌的全下組合數不變。')},
    {title:'小盲也加到 16bb，CO 卻不推 TT',paragraphs:[
      '換成小盲加到 16bb，大盲和 LJ 棄牌。這次 CO 加到 6.9bb 的 TT 全部平跟，不會推回來。面對 CO 用其他牌全下，小盲拿 TT 跟注比棄牌多賺 0.686bb。同樣拿 TT，換到大盲跟注比棄牌多賺 0.721bb。兩桌只差 0.035bb。',
      '改拿 JJ，坐小盲跟注 CO 的全下多賺 3.635bb，坐大盲則多賺 5.29bb。兩桌差了 1.655bb。這個數字和上一張圖的試算很接近，還不能全歸給 TT。',
      '兩桌最後底池差 0.5bb。CO 推的 AA 也從約 2.17 組降到約 1.87 組，QQ 卻從約 3.83 組增加到約 4.22 組。你同時換了價格和好幾手牌。',
    ],chart:chart('面對 CO 推 50bb，盲位跟注相對棄牌的 EV',()=>['TT','JJ'].flatMap(h=>[sb,bb].map(line=>[
      line.seat+' '+h,callEV(line.last,h)])),
      '各自在小盲和大盲先加到 16bb，兩手只要遇到 CO 推回來都跟注。',null,'bb')},
    {title:'換你在 CO 推 TT，對面剩多少？',paragraphs:[
      '現在你拿 T♠️T🔷 在 CO。大盲六組 TT 有約 5.74 組加到 16bb，然後每次都跟你的全下。T❤️T☘️ 這組還有 0.956 組能跟，超過剛才 CO 那 0.146 組的六倍。',
      '你改成推 JJ，對面 5.74 組 TT 一組也不擋。還有另一個好處。原來大盲有約 1.81 組 JJ 會跟。你自己拿走兩張 J，能跟的 JJ 減成約 0.30 組。',
      '如果你推的是 99，大盲這兩手一組都沒少，還都領先你。原解沒拿 99 推，正好可以拿來試算多推這一手的代價。',
    ],chart:chart('CO 拿這幾手推，大盲還有幾組 TT 跟注？',()=>['TT','JJ','99'].map(h=>[
      h,precise(versus(bb.last,h,'C').kept.find(k=>k.name==='TT').w)]),
      '這次從大盲加到 16bb 的組合開始扣。改推 99 的試算假設大盲仍照原解回應。','call',' 組')},
    {title:'被跟的時候，JJ 比 TT 多分到一成底池',paragraphs:[
      'CO 拿 TT 推，遇到大盲跟注約有 30.82% 權益，換成 JJ 有約 41.47%。如果把大盲跟注的 TT 全拿掉，其餘跟注不動，兩手分別只剩 30.05% 和 31.01%。',
      '兩手的權益差距幾乎都來自大盲跟注的那批 TT。但 JJ 也有個代價。你拿 TT 時，大盲估計有 67% 跟注。換成 JJ，這個比例提高到約 73.41%。',
      '大盲會棄的 AJs 和 KJs 原本合計約 4.06 組。你有兩張 J，這兩手直接少掉一半。雖然你很想看到大盲拿 TT 跟，還有 AA、KK、QQ 也會跟你。',
    ],chart:chart('只計算被大盲跟注的時候，CO 的單挑權益',()=>byHand(neighbors,h=>percent(versus(bb.last,h,'C').eq)),
      '只扣 CO 的兩張底牌，沒有把更前面玩家棄牌透露的資訊算進去。')},
    {title:'多被跟的代價，能補回來嗎？',paragraphs:[
      '你在 CO 推還要再放 43.1bb。最後底池 103.8bb，JJ 被跟時估計能分到約 43.05bb，接近拿回這一筆。TT 只分到約 32bb，差了十一個大盲左右。',
      '回到 CO 的完整決策。JJ 推多賺 6.552bb，平跟多賺 5.63bb，原解每次都推。TT 推多賺 1.117bb，平跟多賺 1.118bb，兩者幾乎一樣。',
      '原解推約一半的 TT，頻率要留意收斂誤差。99 推就少賺 2.411bb。真要先練一個地方，可以從 99 和 TT 分開打開始。',
    ],chart:chart('CO 面對大盲的 16bb，推回去相對棄牌的 EV',()=>byHand(neighbors,h=>gap(bb.co,h,'RAI','F')),
      '每次大盲棄牌，CO 都能直接贏下當時的 26.7bb。圖中已算進大盲棄牌和跟注兩種結果。',null,'bb')},
  ],
  rule:'兩家都可能拿到同一手對子，先分清楚誰在推、誰要跟。兩張牌擋掉的比例固定，擋掉幾組得從各自先前的行動算起。',
  transfer:'CO 推 TT，換成小盲要跟。扣掉你自己的兩張 T，小盲還能拿幾組 TT 跟注？',
  resolution:'小盲原有約 3.35 組 TT 加到 16bb，扣牌後剩約 0.56 組，每次都跟。這是假設 CO 把原本對小盲平跟的 TT 改成全下。',
};

export const coldFinal=[wheel,queen,tens];
