import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {raiseCallShares} from './joint-folds.js';

const utg='sq25-BB-R8.1-UTG';
const squeeze=nodes[utg].parent,flat=nodes[squeeze].parent,open=nodes[flat].parent;
const push=utg+'-C',reply=push+'-RAI',out=reply+'-F',inPot=reply+'-C';
const tags=['翻前','Chip EV','25bb','squeeze','UTG','HJ','BB','跟注全下'];
const cost=25-8.1;
const required=id=>percent(cost/(nodes[id].pot+cost));
const profit=(id,h)=>gap(id,h,'C','F');
// UTG is last to act. All the remaining players have equal stacks.
const fromEV=(id,h)=>percent((cost+profit(id,h))/(nodes[id].pot+cost));
const mass=(id,action,h,hero)=>round(combinations(id,action,[h],hero));
const suited=['KQs','KJs','KTs'];
const facingPush=h=>versus(push,h,'RAI');
const headsUp=(hero,hand)=>percent(facingPush(hero).kept.find(r=>r.name===hand).eq);

function lessAQ(hero){
  const g=facingPush(hero);
  const aq=g.kept.find(r=>r.name==='AQs');
  const original=nodes[push].hands.AQs.freq[nodes[push].actions.findIndex(a=>a.code==='RAI')];
  const removed=aq.w*(1-.5/original);
  return percent((g.won-removed*aq.eq)/(g.weight-removed));
}

const kingQueen={
  id:'squeeze-quarter-king-queen',title:'UTG 跟到 8.1bb，最後為什麼棄 KQs，卻常拿 KJs、KTs 跟注全下？',
  focus:'KQs',holding:'KsQs',tags:[...tags,...suited,'AQs'],
  nodeIds:[out,utg,push,reply,squeeze,flat,open],
  focusByNode:{[push]:'AQs',[reply]:'AJo',[flat]:'AQs',[squeeze]:'AJo'},
  intro:'每人 25bb。你在 UTG 拿 K♠️Q♠️ 開到 2.1bb，HJ 平跟。後面棄牌到大盲，他加到 8.1bb。你跟了，原本只跟 2.1bb 的 HJ 卻推到 25bb。大盲棄牌，輪回你。',
  question:'現在只要補 16.9bb，就能和 HJ 單挑。你會拿哪一手跟注？如果 K♠️Q♠️ 還不夠，把 Q 換成 J 或 T，怎麼可能反而夠？',
  feedback:'先挑出 HJ 會拿來全下的牌。假設他全是口袋對，你希望手上有兩張比對子大的牌。如果他還會拿 AQs 推，輪到你用 Q 配到一對時，誰的踢腳比較大？',
  sections:[
    {title:'剛才大盲加到 8.1bb，三手裡你最常跟的是 KQs',paragraphs:[
      '先把牌倒回大盲加注那一刻。三手同花 K 在這桌都會從 UTG 開池。面對 8.1bb，KQs 有 57.2% 跟注，KTs 有 24%，KJs 只有 5.4%。',
      '每手原本各有四組。KQs 乘完還有 2.288 組，KJs 只剩約 0.2 組。最後會看到 KJs 跟注全下的頻率很高，先別忘了在大盲第一次加注時，你通常就已經把 KJs 棄掉了。'
    ],chart:chart('大盲棄牌，輪到 UTG 決定要不要跟 HJ 全下，各手還有幾組？',
      ()=>suited.map(h=>[h,nodes[out].hands[h].reach]),
      '這是最後決策時的權重。KJs 按前一步跟注率算約 0.216 組，這裡記為 0.208 組，兩步有細微取整差異。',null,' 組')},
    {title:'大盲棄牌了，他的 8.1bb 還留在底池',paragraphs:[
      '算一次最後的價格。HJ 的 25bb，加上你和大盲各 8.1bb、小盲的 0.5bb 和全桌前注 1bb，合計 42.7bb。你補 16.9bb 爭 59.6bb，拿回約 28.36% 就打平。',
      '原解拿 KQs 每次都棄牌。KJs 卻有約 88% 跟注，KTs 約 86%。如果你本來打算只跟 KQs，最先該改的是把 KQs 棄掉。這一手跟注比棄牌少賺將近 1bb。'
    ],chart:chart('面對 HJ 的 25bb，UTG 跟注比棄牌多賺多少？',
      ()=>suited.map(h=>[h,profit(out,h)]),
      '三手的價格完全相同。KJs 和 KTs 都偏向跟注，KTs 的優勢只有約 0.14bb。',null,'bb')},
    {title:'HJ 先平跟、再推回來，手上還有 AK 嗎？',paragraphs:[
      'HJ 最初面對 UTG 開池，AKs 都加到 6.1bb，AKo 也都選擇加注或直接推。反而是 AA 有 63.8% 只跟到 2.1bb，所以你看到 HJ 平跟時，AA 還有六組乘上 63.8%，也就是 3.828 組。',
      '大盲加注、你跟注，這些 AA 現在都推。從 AA 往下數到 TT，一共五種口袋對。除此之外只剩一手 AQs，四組都先平跟，現在有 91.2% 全下，留下 3.648 組。',
      'AQo 雖然也有先平跟，這裡卻每次都棄牌。接著就把五種口袋對跟唯一的 AQs 分開看。'
    ],chart:chart('還沒扣你的底牌，HJ 有多少組先跟 2.1bb 再推 25bb？',
      ()=>['AA','KK','QQ','JJ','TT','AQs'].map(h=>[h,mass(push,'RAI',h)]),
      '列出 HJ 全部會推的牌。這一步的組數已經反映前一次平跟，不能再乘一次平跟率。','jam',' 組')},
    {title:'只碰到口袋對，Q 確實有用',paragraphs:[
      '假設 HJ 拿 TT。你的 KQ、KJ 都有兩張比 T 大，配到哪一張都有機會反超。拿 KT 就麻煩了。若翻牌只中一張 T，你中一對，對方卻成了暗三條。',
      '現在把 HJ 換成 JJ。剛才 KJ 和 KQ 都約有 46% 權益，現在只有 KQ 還有兩張比 J 大的牌，KJ 已經降到約 36%。'
    ],chart:chart('只對 HJ 一手口袋對，三種同花 K 各有多少單挑權益？',
      ()=>['TT','JJ'].flatMap(pair=>suited.map(h=>[h+' 對 '+pair,headsUp(h,pair)])),
      '每列按合法花色估計，平手分半。先不推算大盲和其他人棄掉的牌。')},
    {title:'偏偏 HJ 唯一會推的非口袋對，跟你共用這張 Q',paragraphs:[
      '這次把 HJ 改成 AQs。你拿 K♠️Q♠️，如果翻牌是 Q☘️8🔷3♠️，你中頂對，對手也有一對 Q，而且踢腳是 A。剛才能幫你反超 JJ 的那張 Q，現在讓你繼續落後。',
      '你拿 K♠️J♠️，翻牌換成 J☘️8🔷3♠️，對手的 A 高卻還要再追。K♠️T♠️ 中一對 T 也有同樣的機會。單看對 AQs，這兩手都比 KQs 多約 10% 的權益。'
    ],chart:chart('HJ 固定拿 AQs，UTG 平均能分回多少底池？',
      ()=>suited.map(h=>[h+' 對 AQs',headsUp(h,'AQs')]),
      '只對 AQs，KQs 估計還比打平門檻高約 0.17%。別忘了 HJ 也會拿不少 AA、KK 推。')},
    {title:'翻牌都沒中，轉牌各中一張頂對',paragraphs:[
      '試著把牌攤開。HJ 拿 A❤️Q❤️，翻牌 8🔷3♠️2☘️。你拿 K♠️Q♠️，轉牌 Q☘️，兩人都有頂對。此時再來一張 Q，誰會贏？',
      '河牌 Q🔷，你們都是三條 Q，對手的 A 踢腳還是大過你的 K。能讓你獨贏的只剩三張 K。',
      '改拿 K♠️J♠️，轉牌也配合換成 J☘️。現在對手得靠剩下三張 A 或三張 Q 才能反超你。四十四張河牌扣掉這六張，有三十八張你獨贏。換成 K♠️T♠️ 和 T☘️ 也是一樣。'
    ],chart:chart('固定 HJ 的紅心 AQ 和 8🔷3♠️2☘️，轉牌中頂對後有幾張河牌能獨贏？',
      ()=>[['KQs 轉 Q☘️',3],['KJs 轉 J☘️',38],['KTs 轉 T☘️',38]],
      '三例都沒有平手。這裡刻意換轉牌來比較頂對的踢腳，不能用這四十四張牌回推翻前權益。',null,' 張')},
    {title:'手上有一張 Q，HJ 還能拿幾組 AQs？',paragraphs:[
      '你有 K♠️Q♠️，HJ 拿不到 A♠️Q♠️，剩下三種花色乘上 91.2%，是 2.736 組。你改拿 K♠️J♠️ 或 K♠️T♠️，四組 AQs 都還在，推的部分有 3.648 組。',
      '三手都讓對方的 KK 從六種花色搭配減到三種，卻都擋不到 AA。拿 KQs 的確也會讓對手少掉一半 QQ。這幾件事合在一起，AQs 占 HJ 全下範圍的比例，仍從約三分之一降到不到 28%。'
    ],chart:chart('扣掉 UTG 的兩張牌，HJ 全下時有多常拿 AQs？',
      ()=>suited.map(h=>[h,shareOf(facingPush(h),['AQs'])]),
      '分母是 HJ 剩下的全下組數。例如你拿 KQs，約 9.82 組裡有 2.736 組 AQs。')},
    {title:'拿掉 AQs 再算，KQs 從最後變成第一',paragraphs:[
      '先只讓 HJ 推剛才的五種口袋對，保留各手原本的權重。KQs 的權益約 26%，KJs 約 24.4%，KTs 約 23.1%。這一次確實是 Q 最大，卻沒有一手達到 28.36% 的門檻。',
      '把 AQs 放回去。KQs 從 26% 只增加到約 26.7%。KJs 和 KTs 卻多了約 5%，兩手都超過 KQs。差別有兩層。它們更常碰到 AQs，碰到時也比 KQs 更有機會反超。'
    ],chart:chart('只算 HJ 全下的牌，少了 AQs 和保留 AQs 的單挑權益',
      ()=>suited.flatMap(h=>{
        const g=facingPush(h);
        return [[h+' 去掉 AQs',equityWithout(g,['AQs'])],[h+' 保留 AQs',percent(g.eq)]];
      }),
      '先扣掉 UTG 的手牌，再依各種口袋對和 AQs 的組數加權。這個估計還沒利用大盲棄牌透露的資訊。')},
    {title:'KTs 只有 28.28%，怎麼原解還會跟？',paragraphs:[
      '上一張圖算出 KTs 對 HJ 約有 28.28%，略低於打平的 28.36%。但大盲先加到 8.1bb，又在 HJ 全下時棄牌，原本就比較常拿 AJo、KJs 這類牌。他棄掉的兩張牌會影響 HJ 和公共牌能用哪些牌。',
      '你最後行動，跟注就攤牌，可以直接從原解換算。KTs 跟注 EV 是 0.179bb，棄牌是 0.044bb，相差 0.135bb。加回你要補的 16.9bb，再除以 59.6bb，約能分回 28.58%。',
      '兩個估計只差約 0.3%，卻在門檻兩側。前面的單挑試算忽略了所有棄牌，也有抽樣誤差，原解的低頻選擇也可能受收斂精度影響。不能把差距全歸給大盲棄了某一手牌。'
    ],chart:chart('大盲棄牌，UTG 跟注要多少權益？從原解 EV 回推各有多少？',
      ()=>[['打平門檻',required(out)],...suited.map(h=>[h,fromEV(out,h)])],
      '原解 KTs 跟注比棄牌多賺約 0.14bb，優勢很小。KQs 低於門檻約 1.6%，差距反而明顯。')},
    {title:'實戰對手偶爾拿 AQs 推，夠讓你跟嗎？',paragraphs:[
      '假設 HJ 拿 AQs 仍然先平跟，但現在只有一半會全下。所有口袋對的打法不變。K♠️J♠️ 能遇到的 AQs 從 3.648 組減成兩組，權益會怎麼變？',
      '這次連 KJs 都只剩約 27.4%，三手全部低於單挑打平的門檻。實戰若對手先用 AQs 加注，或常常只跟到 8.1bb，別看見他曾經用 AQs 推過一次，就把 KJs、KTs 當成每次都要跟。'
    ],chart:chart('假設 HJ 只用一半的 AQs 全下，對他推的牌還有多少單挑權益？',
      ()=>suited.map(h=>[h,lessAQ(h)]),
      '這個假設只調整 AQs 全下的頻率，沒有重算其他人的策略。可以用來判斷方向，不能當成新的原解。')}
  ],
  transfer:'這次讓 HJ 照原來的頻率推 AQs，卻把 AA 全部拿去 3bet，不再先平跟。其他牌的打法不變。大盲最後棄牌，你拿 KQs 還會棄牌嗎？',
  resolution:'先從 HJ 全下的約 9.82 組裡拿掉 3.828 組 AA，只剩約六組。KQs 單挑估計可以分回 32.9%，高於 28.36% 的打平門檻。照這個假設會改成跟注。觀察對手怎麼打 AQs 時，也別忘了看他會不會先平跟 AA。',
  rule:'看到 HJ 先平跟再推，先找口袋對以外有哪些牌還走得到這裡。它們占多少、你中對時會不會被壓制，能改變同花 K 的跟注順序。'
};

const pairs=['QQ','JJ'],holdings=['QsQd','JsJd'];
const compared=read=>pairs.flatMap(h=>[[h+' 大盲棄',read(out,h)],[h+' 大盲跟',read(inPot,h)]]);
const bothHands=read=>holdings.map((hero,i)=>[pairs[i],read(hero)]);
const shares=(hero,range)=>raiseCallShares(push,reply,hero,h=>range.includes(h));
const either=(hero,range)=>shares(hero,range).either;
function distribution(h){
  return holdings.flatMap((hero,i)=>{
    const r=shares(hero,[h]),prefix=pairs[i]+' · ';
    return [['HJ 有',r.opener],['大盲有',r.response],['兩家都有',r.both],['至少一家有',r.either]]
      .map(([label,p])=>[prefix+label,percent(p)]);
  });
}

function largeAlongsideAQ(hero){
  const aq=either(hero,['AQs']);
  const large=either(hero,['AA','KK']);
  // The events are disjoint within a seat. Their intersection over both
  // players can therefore only be AQs in one seat and AA or KK in the other.
  const union=either(hero,['AA','KK','AQs']);
  return percent((aq+large-union)/aq);
}

const queens={
  id:'squeeze-quarter-queens',title:'大盲也跟到 25bb，UTG 拿 QQ 再跟，怎麼比拿 JJ 還虧？',
  focus:'QQ',holding:'QsQd',tags:[...tags,'QQ','JJ','AA','AQs','阻擋效應'],
  nodeIds:[inPot,out,utg,push,reply,squeeze,flat,open],
  focusByNode:{[push]:'AQs',[reply]:'AA',[squeeze]:'AA',[flat]:'AQs'},
  intro:'八人桌，每人 25bb。你在 UTG 拿 Q♠️Q🔷 開到 2.1bb，HJ 平跟，後面棄牌到大盲。大盲加到 8.1bb，你跟注。HJ 推到 25bb，大盲也跟了。還差 16.9bb，輪到你做最後的決定。',
  question:'如果大盲棄牌，你很樂意拿 QQ 跟 HJ 攤牌。現在他多放了 16.9bb，跟注的價格更好。你拿 QQ 和 JJ 都該棄牌嗎？哪一手跟注的損失比較大？',
  feedback:'先別只找 AA、KK。你有兩張 Q，大盲和 HJ 還各能拿幾組 AQs？如果兩家都有 AQs，這一局要算幾次？',
  sections:[
    {title:'大盲跟注以前，QQ 確實比 JJ 多賺不少',paragraphs:[
      '先假設大盲加到 8.1bb 後，看到 HJ 推就棄牌。你拿 QQ 跟注比棄牌多賺約 7.51bb，拿 JJ 也多賺約 4.05bb。這時 QQ 比 JJ 多賺將近 3.5bb。',
      '大盲改成跟注。你拿 QQ 跟注反而比棄牌少賺 0.722bb，拿 JJ 少賺 0.329bb。兩手都要棄牌。值得追的是，為什麼大盲跟進來，QQ 原先多賺的那一大段就消失了？'
    ],chart:chart('UTG 補 16.9bb 跟 HJ 全下，相對棄牌的 EV 怎麼變？',
      ()=>compared(profit),
      '每兩列都是同一手牌。只改大盲最後的動作，UTG 都還沒決定要不要跟。',null,'bb')},
    {title:'打平門檻只差約 6%，攤牌權益卻差了將近 20%',paragraphs:[
      '大盲棄牌，你補 16.9bb 爭 59.6bb，打平需要 28.36%。大盲跟進來，最後底池變成 76.5bb，打平只需要 22.09%。',
      '你是最後一個行動的人，跟了就攤牌，沒有邊池。假設你拿 QQ 也跟注，平均分回 16.9 減 0.722，剩 16.178bb。除以 76.5bb，約占 21.15%。',
      '用同樣的方法算，QQ 單挑能分回約 40.95%，換成三家就少了 19.8%。JJ 單挑只有約 35.15%，三家卻還有約 21.66%。現在兩手差距只剩 0.5% 左右。',
      '拿 77 也看得到同一個變化。雖然 UTG 只有 0.4% 拿 77 跟到 8.1bb，但大盲棄牌之後，這少數 77 都願意跟 HJ 全下，平均分回 29.95%。大盲跟了，77 卻只能分回 20.25%，和 QQ、JJ 一樣要棄牌。'
    ],chart:chart('大盲棄牌或跟注，UTG 打平需要多少？按原解 EV 能分回多少？',
      ()=>[['大盲棄、打平',required(out)],['大盲跟、打平',required(inPot)],...compared(fromEV)],
      '大盲棄牌看單挑底池，跟注看三家底池。比較同一種結果下的打平門檻和權益。')},
    {title:'先確認這次真的拿 QQ 跟到了 8.1bb',paragraphs:[
      '第一次面對大盲加注，UTG 的 KK 都推到 25bb，QQ 也有 91.6% 全下。剩下的 8.4% 跟注，六組乘完是 0.504 組。JJ 有 42.6% 先跟，會留下 2.556 組。',
      'AA 卻有 65% 只跟到 8.1bb。現在 HJ 推、大盲跟，UTG 只拿 AA 跟注。KK 先前已經推了，不能從最後沒看到 KK，推論連 KK 都該棄牌。',
      'QQ 這條線只占原本六組的一小部分。原解兩手都棄牌很清楚，但 JJ 和 QQ 的權益只差約 0.5%，不適合把這個排序當作每桌都能沿用的規則。'
    ],chart:chart('UTG 面對大盲的 8.1bb，先跟注的口袋對留下幾組？',
      ()=>['AA','KK','QQ','JJ','TT'].map(h=>[h,mass(utg,'C',h)]),
      '每手從六組算起。QQ 約半組，是加權後的結果，六種花色都可能這樣打。','call',' 組')},
    {title:'你手上的兩張 Q，一次擋到兩家的 AQs',paragraphs:[
      'HJ 先跟 2.1bb 再全下，五種口袋對之外只有 AQs。大盲先加到 8.1bb 再跟注全下，也會拿 AQs，另外還有 AKs 和幾種口袋對。',
      '你拿 Q♠️Q🔷，兩家各自能拿到的 AQs 都只剩 A❤️Q❤️ 和 A☘️Q☘️。HJ 的 AQs 有 91.2% 會推，兩組乘完是 1.824 組。大盲用 AQs 每次都先加到 8.1bb，又每次都跟 HJ 的全下，兩組都留下。',
      '你也讓對手的 QQ 只剩 Q❤️Q☘️ 這一種配法。改拿 J♠️J🔷，對方的六種 QQ 都回來了，四種 AQs 也都回來了。這兩件事對你有什麼不同？'
    ],chart:chart('分別扣掉 UTG 的底牌，HJ 推和大盲跟的範圍各有多少 AQs、QQ？',
      ()=>pairs.flatMap(hero=>['AQs','QQ'].flatMap(h=>[
        [hero+' 對 HJ '+h,mass(push,'RAI',h,hero)],[hero+' 對 BB '+h,mass(reply,'C',h,hero)]])),
      '這張圖先分開看兩位對手。HJ 如果已經拿走紅心 AQ，大盲就少一種配法。',null,' 組')},
    {title:'兩家至少一家有 AQs，要把重複算的那次扣回來',paragraphs:[
      '固定你拿 Q♠️Q🔷。把 HJ 推的每一種花色，跟大盲願意跟的每一種花色配在一起。撞牌的拿掉，剩下的按兩家各自走到這一步的頻率加權。估計 HJ 有約 20% 拿 AQs，大盲有約 9%。',
      '這兩個比例直接相加，會把 HJ 拿 A❤️Q❤️、大盲拿 A☘️Q☘️ 這一局算兩次。兩人同時拿 AQs 的情況約有 1.36%，扣回一次，至少一家有 AQs 就是約 27.9%。',
      '改拿 JJ，兩家同時有 AQs 的機會提高到約 5.77%。扣掉重複的部分以後，至少有一家拿 AQs 的機會還是超過四成。'
    ],chart:chart('已知 HJ 全下、大盲跟注，兩家有多常拿到 AQs？',
      ()=>distribution('AQs'),
      '每四列固定一手 UTG 的牌。兩家各自的比例相加，再減掉兩家同時有的比例。以未取整的數字計算，未估計另外五家棄掉的牌。')},
    {title:'你沒有拿走 A，怎麼更容易遇到 AA？',paragraphs:[
      '不管你拿 QQ 或 JJ，各家單獨看都能有六種 AA。但把兩家放在一起，HJ 若拿 A❤️Q❤️，大盲的 AA 就只剩三種。讓 HJ 少拿到一些 AQs，也會改變大盲剩下多少 AA 可以和他配在一起。',
      '再看分母。你拿 QQ 時，大盲和 HJ 都少了不少 AQs 和 QQ，能配出的牌變了。AA 自己沒有被你的底牌擋住，卻在剩下的搭配中占了更高的比例。',
      '算完兩家，拿 QQ 至少有一家是 AA 的機會約 55%。換成 JJ 約 47%。光看 AA，兩手已經相差 8% 以上。'
    ],chart:chart('還是 HJ 推、大盲跟，這次比較兩家拿到 AA 的機會',
      ()=>distribution('AA'),
      '兩家也能同時拿 AA，例如 HJ 拿 A❤️A🔷，大盲拿 A♠️A☘️。計算至少一家有 AA 的比例時，這種情況只算一次。')},
    {title:'但拿 JJ，別忘了還會輸給 QQ',paragraphs:[
      '如果都只問對手有沒有 QQ 以上，兩次的機率都約 82.5%。問題是你自己也拿 QQ 時，對方的 QQ 只跟你一樣大。拿 JJ 時，對方的 QQ 就變成壓住你的大對子。',
      '把門檻跟著你的手牌改。拿 QQ 只算 AA、KK，至少一家比你大的機會約 81%。拿 JJ 把 QQ 也算進去，約有 83%。所以光靠剛才遇到 AA 的比例，沒辦法解釋全部的 EV 差。'
    ],chart:chart('兩家至少一家有 QQ 以上，和至少一家有比你大的對子，差在哪裡？',
      ()=>[...bothHands(hero=>percent(either(hero,['QQ','KK','AA']))).map(([h,p])=>[h+' 遇到 QQ+',p]),
        ...bothHands(hero=>percent(either(hero,hero[0]==='Q'?['KK','AA']:['QQ','KK','AA']))).map(([h,p])=>[h+' 遇到更大對子',p])],
      '每列都用同一副牌配兩家對手。自己拿 JJ 時，對手拿 QQ 以上和對手有更大的口袋對，指的就是同一批牌。')},
    {title:'已經看到一家有 AQs，另一家會是什麼？',paragraphs:[
      '回到你拿 QQ。至少一家有 AQs 約占全部搭配的 27.9%。同時另一家拿著 AA 或 KK 的情況，約占全部搭配的 17.36%。',
      '現在只挑出至少一家有 AQs 的牌局。17.36 除以 27.9，約有 62%。也就是說，即使確定兩家裡有人拿 AQs，你仍然經常落後另一家。'
    ],chart:chart('只在至少一家有 AQs 的牌局裡，另一家有 AA 或 KK 的比例',
      ()=>bothHands(largeAlongsideAQ),
      '這次分母縮小到至少有一手 AQs 的搭配。兩人都拿 AQs 也算進分母，但不算進分子。')},
    {title:'兩張能補暗三條的牌，還剩幾張？',paragraphs:[
      '假設 HJ 拿 A❤️Q❤️、大盲拿 A🔷A☘️，兩家都能照原本的策略打到這裡。你跟注全下，公共牌發到 8☘️6♠️3🔷2♠️。兩種口袋對都輸給大盲的 AA。',
      '你拿 Q♠️Q🔷，HJ 已經拿走 Q❤️。只剩 Q☘️ 這一張能讓你反超。改拿 J♠️J🔷，J❤️ 和 J☘️ 都還能幫你贏。',
      '這個例子能說明，碰到一家 AQs 不保證有利，更不能光看手牌強弱就知道還有幾張牌能救你。要知道翻前該不該跟，仍要把其他對局和其他公共牌一起算回去。'
    ],chart:chart('固定紅心 AQ、兩張 A 和這四張公共牌，四十二張河牌各有幾張能獨贏？',
      ()=>[['Q♠️Q🔷',1],['J♠️J🔷',2]],
      '六張底牌和四張公共牌都已知。沒有河牌能平分底池，另外五家棄掉的牌視為未知。',null,' 張')}
  ],
  transfer:'仍拿 Q♠️Q🔷。這回確定是 HJ 拿 A❤️Q❤️ 全下，大盲跟注。大盲拿 AA 或 KK 的機會還是 62.22% 嗎？',
  resolution:'剛才還算了大盲拿 AQs、HJ 拿 AA 的情形。現在已知 HJ 的底牌，改數大盲能跟的牌。AA 三組、KK 六組，QQ 一組都沒有。還有 JJ 約 1.31 組、AKs 約 2.56 組、A☘️Q☘️ 一組，77 到 99 合計約 0.84 組。九組 AA、KK 除以全部約 14.71 組，約為 61.18%。',
  rule:'多人池先算每家的範圍，再排掉彼此不可能同時拿到的牌。看見一手自己領先的牌，別漏算另一家可能有大對子，也別把其中一組牌的結果套到全部對局。'
};

export const quarterOpener=[kingQueen,queens];
