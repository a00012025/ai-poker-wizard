import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {actionOverlap} from '../../action-overlap.js';
import {gap} from '../../frequency.js';
import {chart,afterSetup} from '../../lesson-chart.js';
import {pair} from '../../pressure-pair.js';
import {rate,comboWeight} from '../../third-weights.js';
import {handFrequency} from '../../hand-classes.js';
import {byHand,equity} from '../core/rfi-evidence.js';
import {versus,percent,equityWithout} from '../core/defence-ranges.js';
import {subset} from '../pko/range-slice.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const after=(table,seats)=>'pair-od-'+table+'-'+seats+'-C';
const button=after(8026,'LJ-CO-BTN'),lastButton=after(11601,'LJ-CO-BTN');
const lojack=after(8026,'UTG-UTG+1-LJ'),lastLojack=after(11601,'UTG-UTG+1-LJ');
const hijack=after(8026,'UTG+1-LJ-HJ'),lastHijack=after(11601,'UTG+1-LJ-HJ');
const cutoff=after(8011,'UTG+1-HJ-CO'),lastCutoff=after(11617,'UTG+1-HJ-CO');
const final='pair-ft-17528-UTG-CO-R2-BTN-C';
const caller=id=>nodes[id].parent,opener=id=>nodes[caller(id)].parent;
const sources=(...ids)=>[...new Set(ids.flatMap(id=>[id,caller(id),opener(id)]))];
const school=['翻前','非對稱碼量','squeeze','平跟','ICM'];
const tags=[...school,'Chip EV','泡沫'];
const unit=' GTOW EV';
const count=(id,code,hands,hero)=>round(combinations(id,code,hands,hero));
function step(title,paragraphs,label,build,insight,colors=null,units='%'){
  return {title,paragraphs,chart:chart(label,build,insight,colors,units,afterSetup(paragraphs))};
}

function bothModes(chip,prize,read){
  return [chip,prize].flatMap((id,i)=>read(id,i?'泡沫':'Chip EV'));
}
const earlier=(id,name)=>[[name+' 開池',rate(opener(id),'R2')],[name+' 平跟',rate(caller(id),'C')]];
const headsUp=(id,name,hand)=>[[name+' 對開池',equity(opener(id),hand,'R2')],
  [name+' 對平跟',equity(caller(id),hand,'C')]];

function weight(key,code){
  const n=nodes[key],i=n.actions.findIndex(a=>a.code===code);
  return h=>comboWeight(h,n.hands[h],i);
}

// Remove hero's cards and overlaps between seats. Count deals where both
// players hold a target hand once by subtracting deals where neither does.
function either(id,cards,hands){
  const a=weight(opener(id),'R2'),b=weight(caller(id),'C');
  const other=read=>h=>hands.includes(h)?0:read(h);
  return percent(1-pairedMass(cards,other(a),other(b))/pairedMass(cards,a,b));
}

const aceHigh=['AKs','AKo','AQs','AQo'];
const dominated=['KJo','KTo','QJo','QTo'];
const aceKing=['AKs','AKo'];
const premium=['AA','KK','QQ',...aceKing];
const overpairs={88:['99','TT','JJ','QQ','KK','AA'],99:['TT','JJ','QQ','KK','AA'],
  JJ:['QQ','KK','AA'],QQ:['KK','AA'],KK:['AA']};
const bigger=(id,hand)=>either(id,hand[0]+'s'+hand[0]+'d',overpairs[hand]);

const alone='od-11601-LJ-BTN';
const kingQueen={
  id:'squeeze-flat-king-queen',title:'CO 跟得更寬，為什麼 BTN 的 KQo 卻不跟了？',
  focus:'KQo',holding:'KsQd',tags:[...tags,'LJ','CO','BTN','KQo','KQs'],
  nodeIds:[...sources(button,lastButton),alone],focusByNode:{[caller(button)]:'KJo',[caller(lastButton)]:'KJo'},
  intro:'8 人桌，你在 BTN 有 20bb，拿 K♠️Q🔷。LJ 有 35bb，開到 2bb。HJ 棄牌，40bb 的 CO 平跟。兩盲各有 10bb、15bb。現在底池 6.5bb，輪到你。',
  question:'只算籌碼，你多半跟 2bb。換成千人賽剩 152 人，同一桌、同樣的動作，CO 還會多跟一大批 KJo 和 KTo。這次你更樂意再平跟，和他們一起看翻牌嗎？',
  feedback:'你會喜歡遇到這些踢腳比你小的 Kx，可是 KQo 平跟的頻率從將近 97% 降到不到 1%。多數時候直接推，還有將近三成棄牌。先看這些較差的 Kx 到底多了多少。',
  sections:[
    step('你拿 KQo，跟 2bb 和推 20bb 差多少？',[
      'Chip EV 只看籌碼。拿 K♠️Q🔷，跟注比棄牌多約 0.120bb，推也有約 0.113bb。平跟雖然占了快 97%，兩個動作只差 0.007bb 左右。',
      '到了泡沫期，要按獎金計算籌碼的價值。這時 KQo 約三分之二直接推，先跟的選擇幾乎消失。先別急著把差別全算在出局風險上。前兩家雖然都放了 2bb，拿來開池和平跟的牌已經換過了。'
    ],'前面一人開池、一人平跟，BTN 拿 KQo 怎麼進池？',
    ()=>bothModes(button,lastButton,(id,name)=>[[name+' 平跟',rate(id,'C','KQo')],
      [name+' 推',rate(id,nodes[id].actions.find(a=>a.jam).code,'KQo')]]),
    '還可以棄牌或加到 5bb。泡沫期這兩個動作分別占約 30% 和 2%。',['call','jam','call','jam']),
    step('從 CO 的角度重新看一次這個 2bb',[
      'Chip EV 那桌，LJ 開約兩成。千人賽剩 152 人，LJ 開到三成多。CO 拿 40bb，兩人如果打光，輸給 LJ 還有 5bb。輪到 CO，平跟從約 9% 增到約 21%。',
      '同樣拿 KJo，第一次 CO 大約一成平跟，第二次超過九成。KTo 原來每次都棄，現在也有六成多平跟。你在 BTN 等到這個跟注，可以合理期待自己中 K 時更常遇到踢腳較小的頂對。'
    ],'桌上的碼量沒換。LJ 開到 2bb 和 CO 平跟這一注的頻率各是多少？',
    ()=>bothModes(button,lastButton,earlier),
    '開池看輪到 LJ 時的全部手牌。平跟只看 LJ 已開到 2bb、HJ 已棄牌的情況。',['raise','call','raise','call']),
    step('先拿走 K♠️ 和 Q🔷，把 KJo 從十二組改成九組',[
      '你手上一張 K 讓 CO 少了三組 KJo。留下九組，乘上他在 Chip EV 那桌平跟的 9.54%，只有約 0.86 組。到了泡沫期，九組乘 92.19%，光 KJo 就有約 8.30 組。',
      '把 KTo、QJo、QTo 也放進來。四手合計從不到一組增到約 21 組。反過來，CO 的 AK 在兩桌都已經 3bet，中 Q 會讓你輸踢腳的 AQ 則從約 8.33 組增加到 9.16 組。'
    ],'BTN 拿 K♠️Q🔷，CO 用這兩類牌平跟的組數',
    ()=>bothModes(button,lastButton,(id,name)=>[[name+' 較小踢腳',count(caller(id),'C',dominated,'KQo')],
      [name+' AK、AQ',count(caller(id),'C',aceHigh,'KQo')]]),
    '前一類只列四手不同花的牌。AK、AQ 同花不同花都算。這一步還沒看 LJ 拿了什麼。','call',' 組'),
    step('CO 拿 KJo，也可能剛好撞上 LJ 的 AK',[
      '假設泡沫期 CO 拿 K❤️J☘️。加上你手上的 K♠️，LJ 最多只剩八組 AK。若 CO 拿 Q❤️J☘️，LJ 就有十二種 AK 可以選。',
      '把 LJ 開池的每一組和 CO 平跟的每一組配在一起。拿到同一張牌的配法刪掉，其餘按開池和平跟的頻率相乘。算至少一家有 AK 或 AQ，從約 16% 降到不到 10%。',
      '再看比較小的踢腳，前面至少一家有那四手的機率從約 13% 增到約 17%。CO 多出這麼多組，怎麼只多 4%？因為 CO 全部平跟的牌也從約 122 組增加到約 278 組，LJ 的開池範圍同樣變寬了。'
    ],'你拿 K♠️Q🔷。LJ、CO 至少一家有指定手牌的機會',
    ()=>bothModes(button,lastButton,(id,name)=>[[name+' 較小踢腳',either(id,'KsQd',dominated)],
      [name+' AK、AQ',either(id,'KsQd',aceHigh)]]),
    '同一類兩家都有，只算一次。若一家 KJo、另一家 AK，兩類各算一次。只扣三家互擋，沒有替其他座位配牌。'),
    step('現在把兩位對手分開，看看 KQo 各能贏多少',[
      '泡沫期只對上 LJ 開到 2bb 的牌，直接攤牌有將近一半權益。只和 CO 平跟的牌比，甚至能分到約 53%。兩個數字都比只算籌碼時高。',
      '但你要跟的是一個已經有兩個人的底池。假如你跟、兩盲都棄，花 2bb 爭 8.5bb。你得打贏兩家才有整個底池，兩個單挑權益不能相加，也不能相乘。兩盲都還能全下，你跟這 2bb 也不保證看得到翻牌。'
    ],'暫時只留一家，把公共牌發完，KQo 對誰有多少攤牌權益？',
    ()=>bothModes(button,lastButton,(id,name)=>headsUp(id,name,'KQo')),
    '每次只留該家的範圍，另一家的牌也放回去。單挑資料按手牌類別估算，平分各拿一半。'),
    step('保留泡沫期的獎金壓力，這次讓 CO 棄牌',[
      'LJ 還是開到 2bb。這回 HJ、CO 先後棄牌，底池只有 4.5bb。你的 KQo 也很少平跟，大多加到 5bb，剩 15bb 看後面怎麼打。',
      '把 CO 的平跟放回來。這次底池多了 2bb。你加到 5bb，前面兩家都只要補 3bb，卻也都能再加注。直接推，LJ 或 CO 若想繼續，至少得放到 20bb。原解裡 KQo 最常用的尺寸就從 5bb 換成 20bb。'
    ],'剩 152 人，BTN 面對 LJ 開池，CO 的決定換掉，KQo 加多大？',
    ()=>[alone,lastButton].flatMap((id,i)=>{
      const name=i?'CO 平跟':'CO 棄牌';
      return [[name+' 加到 5bb',rate(id,'R5','KQo')],[name+' 推',rate(id,'R20','KQo')]];
    }),
    '兩次你如果推，兩盲最多各出到 10bb、15bb。LJ、CO 都能跟足 20bb，只有還在牌局裡的人能回應。',['raise','jam','raise','jam']),
    step('剩下的三成棄牌，需要特別去練嗎？',[
      '回到 CO 已經跟注的那一手。拿 KQo，推比棄牌多 0.00541 GTOW EV。這是原解的獎金 EV 單位。跟注和加到 5bb 都略輸棄牌。這幾個數很接近，混合比例可能受收斂誤差影響。',
      '把 Q🔷 換成 Q♠️，KQs 仍然能擋住一張 K 和一張 Q，卻多了兩張底牌一起成花的機會。這次三種進池方式都明顯勝過棄牌，直接推又比跟注多約 0.051 GTOW EV。',
      '下次在 BTN 看到前面兩家都很寬，先把 KQo 和 KQs 分開練。兩手都會推，拿不同花時扔掉一次，代價小得多。'
    ],'泡沫期 CO 已經平跟。BTN 各種進池方式比棄牌多多少 EV？',
    ()=>['KQo','KQs'].flatMap(h=>['C','R5','R20'].map((c,i)=>[h+' '+['跟注','加到 5bb','推'][i],gap(lastButton,h,c,'F')])),
    '三手都和同一桌的棄牌比較。圖中是獎金 EV，第一桌的單位是 bb，兩者不能直接比較。',null,unit)
  ],
  transfer:'同一桌，CO 跟了。把 K♠️ 換成 A♠️，拿 AQo。這次若你想避免一次打光，先加到 5bb 和直接跟 2bb，少賺的幅度接近嗎？',
  resolution:'差很多。推 20bb 的 EV 比棄牌多約 0.586 GTOW EV，加到 5bb 約多 0.548，直接跟卻只有約 0.157。AQo 也每次都推，可是就算決定不推，兩個小一點的選項也不能隨便挑。',
  rule:'前面多一個平跟，先看他有沒有把你領先的牌帶進來。再想想你也跟之後，還有誰能加注。這兩個問題有時會把你帶向不同的選擇。'
};

const afterButton='pair-'+lastButton+'-';
const ljFive=afterButton+'LJ-R5-F-F',coFive=afterButton+'CO-R5-F-F-F';
const ljShove=afterButton+'LJ-R20-F-F',coShove=afterButton+'CO-R20-F-F-F';

// The response already follows a specific action. Reuse only its conditional
// mix, retaining the same original weighting in both sizes and both bounds.
function folds(cards,lj,co){
  const lead=weight(opener(lastButton),'R2'),flat=weight(caller(lastButton),'C');
  const folded=(key,base,missing)=>{
    const n=nodes[key],i=n.actions.findIndex(a=>a.code==='F');
    return h=>base(h)*(n.hands[h]?handFrequency(h,n.hands[h])[i]:missing);
  };
  const total=pairedMass(cards,lead,flat);
  return [0,1].map(missing=>percent(pairedMass(cards,
    folded(lj,lead,missing),folded(co,flat,missing))/total));
}
const foldComparison=(lj,co,hands)=>hands.flatMap(h=>[lj,co].map(id=>[nodes[id].actor+' '+h,rate(id,'F',h)]));
const heads=['JJ','AQo','KQo'];
const prices=(hands,read)=>['R5','R20'].flatMap((code,i)=>
  hands.map(h=>[(i?'推 ':'5bb ')+h,read(h,code)]));
const aceNine={
  id:'squeeze-flat-ace-nine',title:'BTN 加到 5bb，第二常見的牌怎麼是 A9s？',
  focus:'A9s',holding:'As9s',tags:[...school,'泡沫','LJ','CO','BTN','AA','A9s','A8s'],
  nodeIds:[...sources(lastButton),ljFive,coFive,ljShove,coShove],
  intro:'千人賽剩 152 人。35bb 的 LJ 開到 2bb，HJ 棄牌，40bb 的 CO 跟注。你在 BTN 拿 A♠️9♠️，20bb。小盲有 10bb，大盲 15bb。底池 6.5bb。',
  question:'你加到 5bb，兩盲都棄牌。換到 LJ 的角度，他只看見這個尺寸，還不知道你拿什麼。自己拿 JJ、AQo 或 KQo，哪一手最常碰到 BTN 的 AA？',
  feedback:'拿 JJ。他完全沒擋到 AA，還擋掉一部分你會加到 5bb 的 AJo、AJs 和 JJ。手上同樣沒有 A，拿 KQo 反而沒這麼容易撞上 AA。先看你這個尺寸到底有多少組。',
  sections:[
    step('BTN 加到 5bb，除了 AA 還有 A9s',[
      '輪到你在 BTN，只有 1.21% 的牌加到 5bb。總共約 16.06 組，光 AA 就有完整六組。輪到你拿 KK，卻是約 99.95% 推 20bb。',
      '那麼 5bb 裡第二多的是 QQ 嗎？QQ 只有約 0.11 組。A9s 四種花色，約 53% 加到 5bb，留下 2.11 組，剛好排第二。改成 A8s，還有約 0.93 組。'
    ],'BTN 加到 5bb 或推 20bb，兩個尺寸各留幾組 AA、A9s 和 A8s？',
    ()=>prices(['AA','A9s','A8s'],(h,c)=>count(lastButton,c,[h])),
    '先把前兩家的牌蓋住。兩個尺寸合起來也不會有四組 A9s，因為這手還有約 44% 棄牌。',['raise','raise','raise','jam','jam','jam'],' 組'),
    step('換到 LJ，拿 J♠️J🔷 或 K♠️Q🔷 都沒擋 AA',[
      '重新發牌，這次你坐 LJ，先看 BTN 加到 5bb。你拿 J♠️J🔷，讓 BTN 的 AJo 從十二種搭配減到六種。JJ 本身從六種減到一種，AJs 從四種減到兩種。',
      '加到 5bb 的牌只剩約 14.46 組，六組 AA 占了 41% 多。改成 K♠️Q🔷，你擋住的 KQo、QQ 很少打這個尺寸，BTN 還能拿約 15.70 組，AA 只占約 38%。',
      '換成 A♠️Q🔷，連 AA 也只剩三組。雖然所有加到 5bb 的牌只剩約 10.74 組，AA 的比重還是降到不到三成。'
    ],'已知 BTN 的加注尺寸，LJ 拿這三手牌時，遇到 AA 的機率',
    ()=>prices(heads,(h,c)=>subset(versus(lastButton,h,c),['AA']).share),
    '只按 LJ 的兩張底牌扣掉 BTN 不可能有的組合。推 20bb 那三列都是零，因為這桌 BTN 把所有 AA 都放在 5bb。'),
    step('能不能把 5bb 當成比較弱的一段牌？',[
      '先忽略還沒回應的 CO。你拿 JJ，BTN 推 20bb，你有約 59% 單挑權益。BTN 只加到 5bb，你反而不到 48%，比你換成 AQo 還低一點。',
      'KQo 前後同樣差了約 11%。可是遇到 5bb，補 3bb 就可能看到翻牌。遇到全下，要補 18bb。還有 CO 在你身後，兩次都得想他會不會也進來。'
    ],'只和 BTN 打到底，LJ 這三手分別對兩個尺寸有多少單挑權益？',
    ()=>prices(heads,(h,c)=>equity(lastButton,h,c)),
    '前面三列先假設補到 5bb 以後都不再下注。這張圖沒有把價格算進去，接下來才看 LJ 真正選了什麼。'),
    step('LJ 真要棄牌，哪幾手是你最想看到的？',[
      '你拿回 BTN 的 A♠️9♠️，加到 5bb。LJ 拿 JJ 從不棄牌，約 96% 直接推 35bb。拿 AQo 也不棄，大約 65% 推，另外約 35% 加到 10bb。KQo 卻幾乎每次棄牌。',
      'KQo 棄牌有用嗎？你本來有 A 高，對上這手有約六成單挑權益，對方還能分到將近四成。但你更希望他棄掉接下來這兩手。LJ 拿 ATo，光中 A 你還輸踢腳。拿 77，現在就領先你。這兩手被你擠到 5bb，竟然各有七成多會棄牌。'
    ],'兩盲棄牌，LJ 已經開到 2bb。面對 BTN 的 5bb，這幾手有多常棄牌？',
    ()=>byHand(['JJ','AQo','KQo','ATo','77'],h=>rate(ljFive,'F',h)),
    'ATo 和 77 都每次開池。單挑發到底，A9s 對它們的權益分別約 32% 和 46%。這一步還沒讓 CO 選牌。','fold'),
    step('你手裡是 A9s，他手裡也可能是 A9s',[
      '你拿 A♠️9♠️，LJ 還能有另外三種花色的 A9s。他拿 A❤️9❤️ 開到 2bb，你加到 5bb。你可能以為他跟 3bb 看牌就好，可是原解裡他有約 94% 推 35bb。',
      '同樣兩手牌，這次你改推 20bb，他的 A9s 每次都棄。這次他就算推到 35bb，也只能讓 CO 棄牌，沒辦法把你趕走。',
      '若他推到 35bb，CO 棄牌，單獨和你打最多只有 20bb，另外 15bb 會退回去。CO 若也跟到 35bb，兩人各多出的 15bb 會形成 30bb 邊池，只有他們能分。'
    ],'LJ 拿 A9s，對 BTN 兩個尺寸推回去，比棄牌多多少獎金 EV？',
    ()=>[ljFive,ljShove].map((id,i)=>[i?'對 20bb':'對 5bb',gap(id,'A9s','R35','F')]),
    'GTOW EV 是這份解的獎金 EV 單位。LJ 不知道你拿 A9s，兩列各自面對你用來打這個尺寸的全部手牌。',null,unit),
    step('要是 LJ 棄牌，拿同一手 A9s 的 CO 又會怎麼選？',[
      '還是你在 BTN 加到 5bb。這次 LJ 棄牌，CO 拿 A❤️9❤️。和 LJ 一樣要補 3bb，但他只要跟就能看翻牌。平跟有約七成，推到你的 20bb 只有三成。',
      '前面那一次 LJ 推到 35bb，CO 還能跟足，LJ 有出局的風險。換成 CO 最後一個行動，輸了也還有 20bb，拿 A9s 卻更常選擇跟注。誰能讓誰出局，沒辦法單獨解釋這個反差。',
      '加到 5bb 以後，LJ、CO 都能拿另外一種花色的 A9s 推回來。你可以決定要不要補最後 15bb。自己先推，就沒有下一個決定了。'
    ],'都是先放了 2bb，面對 BTN 加到 5bb，A9s 要跟還是推？',
    ()=>[ljFive,coFive].flatMap((id,i)=>[[nodes[id].actor+' 跟',rate(id,'C','A9s')],
      [nodes[id].actor+' 推',rate(id,i?'R20':'R35','A9s')]]),
    '兩盲都棄牌。LJ 後面還有 CO。輪到 CO 時，LJ 已棄牌。還有棄牌和加到 10bb 兩個選項。',['call','jam','call','jam']),
    step('你拿 A♠️9♠️，兩盲已經棄牌，能多常直接贏走 6.5bb？',[
      '把 LJ 開池和 CO 平跟的牌組合起來，排除兩家用到同一張牌或你的 A♠️9♠️。對每種配法，先乘 LJ 遇到 5bb 的棄牌頻率，再乘 CO 看到 LJ 棄牌以後的棄牌頻率。',
      '有個小缺口。CO 原本拿 A2s 跟進來約 0.0164 組，A5o 約 0.0588 組，卻沒有這兩手遇到加注的逐手回應。先假設兩手都不棄，再假設兩手都棄，兩次估算的結果相差不到 0.02%。',
      '你加到 5bb，兩人都棄的機會約三分之一。直接推到 20bb，兩人都棄約 73%。假如你只看誰能讓更多人棄牌，應該會挑後者。'
    ],'兩盲已棄，BTN 拿 A♠️9♠️，LJ 和 CO 接著都棄牌的機會',
    ()=>[[ljFive,coFive],[ljShove,coShove]].flatMap(([lj,co],i)=>{
      const label=i?'20bb':'5bb';
      return folds('As9s',lj,co).map((v,j)=>[label+(j?' 上限':' 下限'),v]);
    }),'上下限只反映兩手牌缺少數據的影響。三家按翻前頻率配牌，沒有另估已棄牌的人會拿走哪些牌。','fold'),
    step('直接推更常當場贏下底池，A8s 也能推嗎？',[
      '你推 20bb，前兩家更常一起棄牌，機率相差約 40%，自己也多押了 15bb。剛才只看兩盲都棄牌的情況。實際上輪到你決定時，兩盲都還沒行動。',
      '回到原解，A9s 加到 5bb 比棄牌多約 0.00043 GTOW EV，推多約 0.00039。這個差距小到得留意收斂誤差。A8s 加到 5bb 也接近打平，可是推比棄牌少約 0.061。'
    ],'BTN 還不知道兩盲的決定。拿 A9s 或 A8s，加注比棄牌多多少獎金 EV？',
    ()=>['A9s','A8s'].flatMap(h=>[[h+' 加到 5bb',gap(lastButton,h,'R5','F')],[h+' 推',gap(lastButton,h,'R20','F')]]),
    '原解會把兩盲有機會繼續、前兩家再加注和後面各街都算進來。',null,unit)
  ],
  transfer:'還是你拿 A♠️9♠️ 加到 5bb，兩盲和 LJ 都棄牌。CO 的 77 也像 LJ 一樣有七成多會棄嗎？',
  resolution:'CO 拿 77 約 94% 跟注，只有 1.43% 棄牌。跟注比棄牌多約 0.036 GTOW EV。輪到 CO 時，跟注就能結束翻前行動，5bb 很難打掉這手領先的 77。',
  rule:'想用一個小尺寸打掉更好的牌，先挑出你希望他棄掉的幾手，再照順序看開池者和平跟者各自的回應。也要查清楚誰能再加注。'
};
const suitedSmaller=['KJs','KTs','QJs','QTs'];
const handsAgainstQueen=[['K、Q 小踢腳',suitedSmaller],['AK、AQ',aceHigh],['KK、QQ',['KK','QQ']],['同樣拿 KQ',['KQs','KQo']]];
const faceShove=h=>versus(lastButton,h,'R20');
const lastCall={
  id:'squeeze-flat-last-call',title:'KQo 約有 40.45% 權益，CO 跟 BTN 的全下剛好打平嗎？',
  focus:'KQo',holding:'KsQd',tags:[...school,'泡沫','跟注全下','CO','BTN','KQo','KQs','88'],
  nodeIds:[coShove,ljShove,...sources(lastButton),coFive,ljFive],
  focusByNode:{[lastButton]:'KJs'},
  pressurePreset:{id:'t11601',hero:4,villain:5,pressureMetric:'rp'},
  intro:'千人賽剩 152 人，LJ 有 35bb，開到 2bb。HJ 棄牌，你在 CO 有 40bb，拿 K♠️Q🔷，跟注。BTN 推 20bb，兩盲和 LJ 都棄牌。輪到你，底池 26.5bb。',
  question:'你再放 18bb 就能看完五張公牌。按 BTN 推的牌估算，KQo 的單挑權益約 40.45%。這個數字很眼熟，跟注是不是剛好打平？',
  feedback:'18 除以 44.5，恰巧也是 40.45%。這次沒有第三個人能加注，可是這兩個相同的數字，仍然不能告訴你跟注的獎金 EV。先找出 BTN 哪幾手牌把你的權益撐上四成。',
  sections:[
    step('先把 LJ 已經放進來的 2bb 留在桌上',[
      '你和 BTN 兩人各放 20bb，盲注和前注 2.5bb，LJ 已經放的 2bb 也在裡面。跟注以後共 44.5bb。你一開始跟的 2bb 已經是底池的一部分，現在只算還要補的 18bb。',
      '先用 BTN 每手牌推的比例，扣掉你手上的牌，按手牌類別估算攤牌權益。KQo 約 40.45%，KQs 約 43.56%，88 比這兩手都高。這個估算還沒利用 LJ 和兩盲棄牌的資訊。'
    ],'CO 補 18bb，只看籌碼要多少權益？三手牌對 BTN 的全下各有多少？',
    ()=>[['只算籌碼打平',percent(18/(nodes[coShove].pot+18))],...byHand(['KQo','KQs','88'],h=>equity(lastButton,h,'R20'))],
    '兩個 40.45% 都取到小數點後兩位。按手牌類別估算的權益，不足以分辨兩者這麼小的差距。'),
    step('你拿 K♠️Q🔷，BTN 用哪些 K 和 Q 推？',[
      'BTN 拿 KJs 約 99.87% 推。K♠️ 在你手裡，四種花色剩三種，還有約 3 組。KTs、QJs、QTs 同樣都很常推。四手合計約 11.84 組。',
      '你也擋掉一些壓過自己的牌。AKo 和 AQo 都從十二種花色變九種。把 AKs、AQs 也放回去，四手還有約 23.48 組，幾乎正好是前一批的兩倍。'
    ],'固定 CO 的 K♠️Q🔷，BTN 推 20bb 的牌裡有幾組帶 K 或 Q？',
    ()=>handsAgainstQueen.map(([label,hands])=>[label,count(lastButton,'R20',hands,'KQo')]),
    '第一列只算 KJs、KTs、QJs、QTs。沒有列出 AJo、99 這些不帶 K 或 Q 的牌。','jam',' 組'),
    step('點數都一樣，為什麼你對他的 KQ 卻只有約 49%？',[
      '你和 BTN 都拿 KQ。他能用剩下的三張 K 配三張 Q，共九種。你是不同花，拿走黑桃 K、方塊 Q，對方還有紅心、梅花兩組 KQs，其餘七組是 KQo。',
      'BTN 的兩組 KQs 都推，七組 KQo 約 68% 推。牌面上經常兩人一樣大，但他拿同花的那兩組多了一些成花的機會。把這批 KQ 加起來，你只分到約 49.26%。',
      '真正有利的是 KJs、KTs、QJs、QTs。你對它們有接近七成權益。對 AK 和 AQ 合計卻只有約四分之一。'
    ],'BTN 用這幾類牌推，CO 的 KQo 各有多少單挑權益？',
    ()=>handsAgainstQueen.map(([label,hands])=>[label,subset(faceShove('KQo'),hands).equity]),
    '每列各自按這一類裡能推的組數加權。要算全部牌的權益，還得加回其他牌，不能直接平均。'),
    step('如果他不敢拿KTs、QJs 和 QTs推呢？',[
      '只改一個條件。BTN 拿 KJs、KTs、QJs、QTs 全都不推，其他牌仍照原解。原本約 89.28 組裡少了 11.84 組。你的 KQo 從約 40.45% 降到 35.98%，連 KQs 也掉到只剩 39.43%。',
      '再把這四手放回全下範圍。這次假設 BTN 原本會推的 AK 和 AQ 都改加到 5bb。CO 拿 KQo 面對全下，權益就接近 46%。每次拿掉一類牌，計算平均權益時分母也要扣掉對應的組數。'
    ],'只改 BTN 推的範圍，CO 的 KQo、KQs 各有多少攤牌權益？',
    ()=>['KQo','KQs'].flatMap(h=>{
      const g=faceShove(h);
      return [[h+' 去掉四手',equityWithout(g,suitedSmaller)],[h+' 原範圍',percent(g.eq)],[h+' 去掉 AK、AQ',equityWithout(g,aceHigh)]];
    }),'這是固定其他牌打法的試算。沒有假設有人真的這樣打，也沒有重算新打法下的獎金 EV。'),
    step('先問一個更便宜的問題。只要再放 3bb 呢？',[
      '換個情況，讓 BTN 只加到 5bb。這個尺寸有六組 AA。KQo 對這段牌只剩約 30% 單挑權益。你只要再放 3bb，跟完有 14.5bb，不到 21% 就能打平嗎？',
      '如果他願意過牌到攤牌，只算籌碼確實如此。問題是他後面還有 15bb，翻牌以後又比你晚行動。原解裡 CO 遇到這個價格，KQo 有 99.98% 棄牌，KQs 卻幾乎都跟。',
      '換到最先開池的 LJ，他拿 KQs 反而有約 17% 會棄。和你一樣補 3bb，同樣在 BTN 之前行動，他後面還多一個可能再加注的 CO。'
    ],'BTN 加到 5bb，兩盲棄牌。先看 LJ，再看 LJ 棄牌以後的 CO，拿 KQ 會多常棄牌？',
    ()=>foldComparison(ljFive,coFive,['KQo','KQs']),
    'LJ 拿 KQs 還有約 21% 會推到 35bb。CO 推到 20bb 的頻率只有 0.03%。','fold'),
    step('回到全下，KQs 和 88 到了誰手裡最容易跟？',[
      'BTN 推 20bb，兩盲棄牌。輪到 LJ，拿 KQs 竟然將近 99% 棄牌。他跟注比棄牌少約 0.00364 GTOW EV，這是原解的獎金 EV 單位。換成 LJ 棄牌，輪到你在 CO 拿 KQs，每次都跟。',
      '換成 88，LJ 約 64% 棄牌，你仍然每次跟。你一跟就不用再擔心有人加注，輸了還有 20bb。LJ 起初比你少 5bb，他若跟，你還能再加注，讓他決定要不要放進最後 15bb。',
      '即使不考慮後面的加注，和 BTN 打光的風險也不同。假設單挑等額對押、不算死錢，考慮獎金後，LJ 打平所需的勝率比只算籌碼高 3.07%，CO 約高 2.59%。實際底池有死錢，不能把這兩個數字直接加到 40.45%。'
    ],'BTN 全下，補到 20bb 要再出 18bb。KQo、KQs 和 88 各有多常棄牌？',
    ()=>foldComparison(ljShove,coShove,['KQo','KQs','88']),
    'LJ 留下的部分還有跟注和推 35bb 兩種。LJ 棄牌後，CO 留下的牌全部跟注。','fold'),
    step('只剩你和 BTN，哪一次棄牌最值得回頭檢討？',[
      'KQo 那兩個一樣的 40.45%，一個是只算籌碼時的價格，另一個是忽略其他人棄牌資訊的權益估算。原解看獎金，跟比棄少約 0.232 GTOW EV。別因為前兩個數字相等，便覺得跟或棄都沒差。',
      '換成 KQs 或 88，跟比棄分別多約 0.102 和 0.094。要是桌上時間有限，可以先記住這兩手該留下，KQo 和 77 都該放掉。',
      '最接近的反而是 AJo。只看攤牌權益約 43.03%，比 KQo 好得多。跟注卻比棄牌少 0.00339 GTOW EV，原解仍有約 24% 跟注。差距這麼小，混合頻率也可能受收斂誤差影響。'
    ],'LJ 棄牌，CO 最後一個行動。跟 18bb 比棄牌多多少 EV？',
    ()=>byHand(['KQo','KQs','77','88','AJo'],h=>gap(coShove,h,'C','F')),
    '同一桌、同一個價格，五手都是你平跟 LJ 開池後還可能拿到的牌。',null,unit)
  ],
  transfer:'改拿 ATs。單挑估算約 42.39%，也超過只算籌碼的門檻。你會把它和 AJo 放在一起，偶爾跟注嗎？',
  resolution:'ATs 每次都棄。跟注少約 0.094 GTOW EV，和把 88 棄掉一樣傷。若 BTN 只加到 5bb，LJ 也棄牌，ATs 反而有 99.97% 只跟。BTN 加注尺寸不同，跟注成本和對手範圍都要重新評估。',
  rule:'要跟注全下，先用還差的金額算籌碼門檻，再看範圍裡哪些牌讓你過關。到了泡沫期，把跟注和棄牌的獎金 EV 也看完，才知道這手有沒有真的打平。'
};

const lojackSolo='od-8026-UTG-LJ';
const between=['KQs','AQo','KJs'];
const tightCall=hand=>subset(versus(opener(lojack),hand,'R2'),premium).equity;
const nextSeat={
  id:'squeeze-flat-lojack',title:'35bb 的 LJ 敢推 KQs，AQo 倒是一次也不推？',
  focus:'KQs',holding:'KsQs',tags:[...tags,'UTG','UTG+1','LJ','KQs','AQo','35bb'],
  nodeIds:[...sources(lojack,lastLojack),lojackSolo,'od-11601-UTG-LJ'],
  focusByNode:{[caller(lojack)]:'AKo',[caller(lastLojack)]:'AKo'},
  intro:'8 人桌，UTG 有 45bb，開到 2bb。50bb 的 UTG+1 跟注。你在 LJ 拿 K♠️Q♠️，後手 35bb。身後依序還有 25、40、20、10、15bb。先算 Chip EV。',
  question:'如果只選一手推，你比較想拿 K♠️Q♠️，還是 A♠️Q❤️？兩手都擋掉一些大對子，AQ 還多了一張 A。',
  feedback:'KQs 有約 64% 推 35bb，AQo 卻只有加到 6bb 和棄牌。要解釋這個差別，先問清楚一件更基本的事。這兩手有沒有機會跟著看翻牌？',
  sections:[
    step('跟注從選項裡消失，和你選擇不跟有什麼不同？',[
      '先看 Chip EV。UTG 開到 2bb，UTG+1 棄牌，LJ 拿 KQs 每次都平跟。如果 UTG+1 改成跟注，這份解只讓 LJ 選棄牌、加到 6bb 或推 35bb，沒有平跟的 EV 可以比較。',
      '換成千人賽剩 152 人，兩家一樣入池，LJ 可以平跟。這時 KQs 約 77% 跟，加到 6.5bb 約 22%，不到 1% 推。',
      '兩份解連能選的動作都不一樣。把 64% 和不到 1% 相減，整個差距不能全歸給泡沫期的壓力。接下來先留在 Chip EV 那桌，比較兩手在相同選項下怎麼打。'
    ],'LJ 拿 KQs。UTG+1 棄牌或平跟時，能選到哪個動作？',
    ()=>[['只開池，跟',rate(lojackSolo,'C','KQs')],['多一人，推',rate(lojack,'RAI','KQs')],
      ['泡沫跟注',rate(lastLojack,'C','KQs')],['泡沫全下',rate(lastLojack,'R35','KQs')]],
    '第一列沒有前面的平跟。第二列看 Chip EV 有人平跟後的全下。最後兩列是泡沫期有人平跟後的選擇。',['call','jam','call','jam']),
    step('如果能和其中一家直接攤牌，你會挑 AQ',[
      'UTG 開了約 16%，隔壁用約 5% 的牌平跟。AQo 單獨對上這兩段牌都有五成以上權益。KQs 兩次卻都不到五成。',
      '拿去推的牌，為什麼要挑攤牌比較容易輸的？想像 UTG 拿 AJo 開池。你的 AQ 現在踢腳佔優，KQ 卻落後。你一旦推了，如果他棄掉 AJo，AQ 原本的好處就少了一項。'
    ],'先忽略另一家，直接和 UTG 或 UTG+1 的牌比，LJ 有多少單挑權益？',
    ()=>['KQs','AQo'].flatMap(h=>headsUp(lojack,h,h)),
    '第一個對手用開到 2bb 的牌，第二個對手用平跟的牌。這裡還沒讓他們挑出願意跟注全下的部分。'),
    step('先跟的人，手裡也有 AK',[
      '只挑 QQ 以上和 AK 做練習。UTG+1 拿 AKo 約 39% 平跟，從十二組留下約 4.67 組。QQ 拿去跟的約 27%，剩 1.61 組。不要因為他沒加注就把這兩手刪掉。',
      '你手上有 K♠️，就拿走三組 AKo 的花色搭配。剩下九組乘他平跟的比例，還有約 3.50 組。Q♠️ 又讓六種 QQ 只剩三種，按頻率算約 0.80 組。連同 AA、KK、AKs，合計約 4.41 組。',
      '改拿 A♠️Q❤️，這一批幾乎一樣多。再試一手 K♠️J♠️，這次 QQ 的六種花色搭配都能出現。'
    ],'你拿不同底牌，UTG+1 用 QQ 以上或 AK 平跟的組數',
    ()=>byHand(between,h=>count(caller(lojack),'C',premium,h)),
    '只扣掉 LJ 手中的牌。UTG 還拿著兩張底牌，下一步才把兩家配在一起。','call',' 組'),
    step('把兩個人能同時拿到的牌配起來',[
      '假如 UTG 拿 A🔷K☘️，加上你的 K♠️Q♠️，後面已經不可能再有六種 KK。UTG+1 只剩 K❤️K🔷 這一種。不能把兩家各有大牌的機率直接相加。',
      '把 UTG 開池和 UTG+1 平跟的組合逐一配對，剔除重複的牌。你拿 KQs 時，兩家至少一家有 QQ 以上或 AK 的機會約 19%。拿 AQo 多 1%，KJs 還要多。'
    ],'Chip EV，前兩家至少一家有 QQ 以上或 AK 的比例',
    ()=>['KsQs','AsQh','KsJs'].map((cards,i)=>[between[i],either(lojack,cards,premium)]),
    '這只回答前兩家現在可能有什麼。尚未算身後五家，也沒有假定拿到這些牌一定會跟你。'),
    step('如果 UTG 只拿這幾手跟注，誰的權益最高？',[
      '假設你推 35bb，後面五家都棄牌，UTG 只拿剛才這幾手跟，UTG+1 也棄牌。暫時忽略其他人的底牌資訊，UTG 從他的開池範圍留下 QQ 以上和 AK，其他都丟掉。',
      'KQs 對上這批牌，比 AQo 略好。遇到 AK，AQ 只靠中一張 A 還是輸踢腳。讓 KQs 多一點機會的，還有兩張同花色底牌。這個例子裡最有意思的是 KJs，攤牌反而比另外兩手都好。',
      '但你不能只挑被跟注那一次。KJs 比 KQs 更常碰到那批強牌。更何況 UTG+1 和後面五家都能改變結果。'
    ],'只讓 UTG 用 QQ 以上和 AK 跟注，LJ 的單挑權益',
    ()=>byHand(between,tightCall),
    '假設其餘座位棄牌，底池是 6.5 加 35 再加 33，共 74.5bb。只看被跟這一次，三手都拿不回 35bb。'),
    step('回頭看加到 6bb 能保留多少價值',[
      'AQo 加到 6bb，比棄牌少約 0.002bb，接近打平。改推要少約 0.85bb。雖然 AQo 常常領先兩家一開始的牌，直接推卻是三個動作裡代價最大的。',
      'KJs 加到 6bb 比棄牌多約 0.22bb，推卻要虧約 0.35bb。剛才的單挑練習裡，這手明明排第一。實戰如果只用那一張圖挑牌，這次會選錯。',
      'KQs 加到 6bb 賺約 0.247bb，推賺約 0.249bb。兩項只差 0.00159bb，頻率可能受收斂誤差影響。比起記住 64%，先記得哪兩手換成推會少掉半個大盲以上。'
    ],'原解裡，LJ 推 35bb 比加到 6bb 多賺多少？',
    ()=>byHand(between,h=>gap(lojack,h,'RAI','R6')),
    '三列都回到 Chip EV，保留其他七位玩家各自的策略。',null,'bb'),
    step('最後讓 LJ 真的有平跟可選',[
      '千人賽剩 152 人，UTG+1 的平跟擴到 8% 左右。你拿 K♠️Q♠️，照剛才的算法算他平跟的 QQ 以上和 AK，從約 4.41 組縮到約 0.85 組。他拿到 AKo 幾乎都再加注，只有約 5.5% 平跟。',
      'KQs 多半跟，KJs 卻幾乎每次加到 6.5bb。拿 KQs，跟注和加到 6.5bb 只差約 0.00064 GTOW EV。拿 KJs，加到 6.5bb 卻比跟注多約 0.016。兩個差距用的都是原解的獎金 EV 單位。'
    ],'泡沫期，有人開池也有人平跟。LJ 兩手同花 K 怎麼分配？',
    ()=>['KQs','KJs'].flatMap(h=>[[h+' 平跟',rate(lastLojack,'C',h)],[h+' 加到 6.5bb',rate(lastLojack,'R6.5',h)]]),
    '兩手都只差一張踢腳。保留平跟之後，KQs 幾乎不再需要用到 35bb 全下。',['call','raise','call','raise'])
  ],
  transfer:'泡沫期把 UTG+1 的跟注拿掉，只剩 UTG 開到 2bb，LJ 的 KJs 也幾乎都加到 6.5bb 嗎？',
  resolution:'這次約 96% 平跟。身後五家和開池者都沒換，面對的底池卻少了 2bb，也少了一家可能在你加注後再行動的玩家。',
  rule:'看到一手牌常推，先檢查有沒有平跟可選，再比較全下和非全下 3bet 的 EV。單看對手最強一段牌的攤牌權益，常會選錯要推的牌。'
};

const noLojack='od-11601-UTG+1-HJ';
const smallPairs=['88','99'];
const eights={
  id:'squeeze-flat-eights',title:'88 在 HJ 更少撞上大對子，為什麼幾乎都棄牌？',
  focus:'88',holding:'8s8d',tags:[...tags,'UTG+1','LJ','HJ','88','99','25bb'],
  pressurePreset:{track:'far',remaining:152,hero:3,villain:1},
  nodeIds:[...sources(lastHijack,hijack),noLojack],
  intro:'千人賽剩 152 人，UTG 棄牌，50bb 的 UTG+1 開到 2bb，35bb 的 LJ 跟注。你在 HJ 有 25bb，拿 8♠️8🔷。後面 CO 有 40bb，BTN 20bb，兩盲只有 10bb 和 15bb。',
  question:'只算籌碼，這手跟得很舒服。換到泡沫期，UTG+1 幾乎多玩了一倍的牌，LJ 仍用約 5% 的牌平跟。拿 88 跟進去，機會應該更好了嗎？',
  feedback:'原解幾乎都棄。算一下，前面兩家有更大的口袋對的機會還真的變小了。這兩件事可以同時發生。試著找出你最想單挑的那一家，想想你有沒有辦法把另一家請走。',
  sections:[
    step('先排掉一個可能。兩次都可以跟 2bb',[
      'Chip EV 那桌，HJ 的 88 約 96% 跟，剩下加到 5.5bb。跟注比棄牌多約 0.291bb，加注也多約 0.262bb，就算偶爾直接推還是略賺。',
      '來到泡沫期，88 只剩不到 1% 跟注，加到 6bb 的頻率是零。你看得到跟注的 EV，也看得到推的 EV，兩個都比棄牌低。這次可以在同樣的價格下比較願不願意跟。'
    ],'HJ 拿 88，平跟、非全下 3bet 和全下各占多少？',
    ()=>bothModes(hijack,lastHijack,(id,name)=>nodes[id].actions.slice(1).map((a,i)=>
      [name+' '+['平跟',id===hijack?'加到 5.5bb':'加到 6bb','推 25bb'][i],rate(id,a.code,'88')])),
    '每桌各三列。把三個頻率加起來，就知道 HJ 拿 88 有多常繼續。其餘都是棄牌。',['call','raise','jam','call','raise','jam']),
    step('兩個人都放了 2bb，誰帶進來的牌變了？',[
      'UTG+1 有全桌最多的 50bb，第二多的 UTG 剛剛棄牌。輪到他，開池頻率從約 18% 變成約 35%。他可以用更多牌爭取盲注，也可能碰到身後較短的玩家推回來。',
      'LJ 還是只跟約 4.5%。從組數看，這批平跟的牌從約 63.44 組變成約 59.95 組。縮了三組多，聽起來很少，裡面有哪些牌卻會直接影響你的 88。'
    ],'UTG+1 開到 2bb 與 LJ 跟這一注的比例',
    ()=>bothModes(hijack,lastHijack,earlier),
    '開池和平跟各從那個座位當下能拿的牌算。LJ 前面已經有一次開池。',['raise','call','raise','call']),
    step('讓他們各自跟 88 單挑一次',[
      '只把 UTG+1 開池的牌留下，泡沫期你的權益有約 58%，比原來多了約 6%。只挑出 LJ 平跟的牌，權益卻降到約 52%。你更想和最初開池的人比。',
      '如果只平跟 2bb，你留住了這兩家。要把其中一家趕走就得加注，後面還有四家能行動。即使成功變成單挑，也得重新挑出那個人願意繼續的牌。剛才算到的 58% 不能直接帶過去。'
    ],'暫時拿掉另一家，88 對開池或平跟範圍各有多少單挑權益？',
    ()=>bothModes(hijack,lastHijack,(id,name)=>headsUp(id,name,'88')),
    '按每手牌走到開池或平跟的組數加權。這裡還沒有加入加注，也沒有替其他人指定棄牌。'),
    step('把 88 往上挪一格，剛好跨過哪批牌？',[
      '你拿 88，LJ 平跟的 99 全都領先你。兩桌他拿 99 各有約 76% 和 65% 平跟，相當於約 4.59 組和 3.93 組。',
      '改拿 99，LJ 手裡能有的 99 只剩一種花色搭配，碰上了也同樣大。現在該擔心的是 TT 以上。兩桌光把 99 從比你大的對子裡拿掉，這批牌的數目就各少了一半左右。'
    ],'你拿 88 或 99，LJ 平跟的牌中有幾組更大的口袋對？',
    ()=>bothModes(hijack,lastHijack,(id,name)=>smallPairs.map(h=>
      [name+' 拿 '+h,count(caller(id),'C',overpairs[h],h)])),
    '每手都只算嚴格大過你的對子。AJ 等有兩張高牌的組合沒有列進來。','call',' 組'),
    step('把 UTG+1 的 2bb 也算進來',[
      'UTG+1 開池的牌裡，99 到 AA 幾乎六種各有六組。換到泡沫期，這 36 組還在。可是開池總量幾乎翻倍，所以在他所有開池裡，大對子占的比例降了。',
      '固定你手上的 8♠️8🔷，再把前面兩家的牌一組一組配對。兩人至少一家有更大的口袋對，從約 28% 降到約 20%。你拿 99 時，也從將近兩成降到約 12%。',
      '這就排除了一個很自然的猜測。泡沫期原解少跟 88，沒辦法用「前面有人拿更大對子的機會變高了」解釋。'
    ],'已知 UTG+1 開池、LJ 平跟，至少一家有更大的口袋對的機會',
    ()=>bothModes(hijack,lastHijack,(id,name)=>smallPairs.map(h=>[name+' 拿 '+h,bigger(id,h)])),
    '以三家能同時拿到的牌加權。兩人都有更大對子只算一次，尚未納入其他人的棄牌資訊。'),
    step('同樣在泡沫期，這次讓 LJ 先棄牌',[
      '還是 25bb 的 HJ，還是你拿 88，桌上另外七個人的碼量也沒換。LJ 棄牌，你約 21% 平跟、23% 加到 5bb。只看你留在牌局裡的次數，比 LJ 跟進來時更高，兩者相差超過 40%。',
      '那麼，LJ 棄牌之後，88 跟得比原解少一點，代價有多大？用原解的獎金 EV 單位來看，跟注比棄牌多 0.00021 GTOW EV，加到 5bb 比棄牌少 0.00041。兩個差距都很小，要考慮收斂誤差。'
    ],'剩 152 人，UTG+1 開到 2bb。LJ 的選擇如何改變 HJ 的 88？',
    ()=>[noLojack,lastHijack].flatMap((id,i)=>{
      const name=i?'LJ 平跟':'LJ 棄牌';
      return [[name+'，跟注',rate(id,'C','88')],[name+'，加注',rate(id,i?'R6':'R5','88')]];
    }),
    '前兩列是你面對一家開池，後兩列是多了一家平跟。HJ 再加注的尺寸也從 5bb 變成 6bb。',['call','raise','call','raise']),
    step('把 88 比照 99 推，會多損失多少 EV？',[
      'LJ 跟進來時，你可以拿 99 加到 6bb，也有約 13% 直接推。這手加到 6bb 比棄牌多約 0.003 GTOW EV，推卻少約 0.003。差距不大，不能把偶爾推讀成必須推。',
      '換成 88，直接推比棄牌少約 0.068。兩個已經入池的人都能讓你出局，後面還有 40bb 的 CO。輪到你時，旁邊 10bb 和 15bb 的兩盲都還在。你的 25bb 一旦輸光，連等待這些短碼先出局的機會也一起放棄。',
      '兩手都推錯，拿 88 的損失比較大。至於你推 25bb 之後，哪一家願意用 99 跟，還得逐家看他們的跟注範圍。'
    ],'泡沫期兩人入池，HJ 的三個動作比棄牌多多少 EV？',
    ()=>smallPairs.flatMap(h=>['C','R6','R25'].map((c,i)=>[h+' '+['跟注','加到 6bb','推'][i],gap(lastHijack,h,c,'F')])),
    '同一手的三個動作都從 HJ 還沒投入籌碼時算起。',null,unit)
  ],
  transfer:'把 99 換成 TT。泡沫期你還需要為了身後的 40bb 大碼，把全下留在一成左右嗎？',
  resolution:'TT 這次約 91% 直接推。兩桌同樣有短碼和大碼，往上一格，LJ 的 99 已經落後你，TT 又只剩一種花色搭配。仍要和加到 6bb 比，原解兩個動作只差約 0.006 GTOW EV。',
  rule:'拿中對子，先數平跟的人有幾組比你大的對子。再往上換一格，分別比較跟注和全下的 EV。有時多贏過一批對子，改變最大的是推錯的代價。'
};

const sixes=[lastHijack,lastCutoff];
const sixRows=read=>sixes.map((id,i)=>[i?'CO':'HJ',read(id)]);
const reraises={
  id:'squeeze-flat-six',title:'兩桌加到 6bb 的頻率都約 3.2%，KJs 卻從推 25bb 變成不推？',
  focus:'KJs',holding:'KsJs',tags:[...school,'泡沫','UTG+1','HJ','CO','KJs','KQo','AQo'],
  nodeIds:sources(...sixes),focusByNode:{[caller(lastHijack)]:'KQs',[caller(lastCutoff)]:'AQo'},
  intro:'千人賽剩 152 人。你在 HJ 有 25bb，拿 K♠️J♠️。UTG+1 有 50bb，開到 2bb，LJ 有 35bb，平跟。桌上 6.5bb。你可以跟、加到 6bb，或直接推。',
  question:'隔壁桌也剩 152 人，換你坐 CO，24bb。UTG+1 有 26bb，開到 2bb。LJ 棄牌，38bb 的 HJ 跟。開池尺寸相同，你也能加到 6bb。兩桌用了差不多一樣多的牌打這個尺寸，哪些牌可以照搬？',
  feedback:'兩桌加到 6bb 的各有約 42 組，重疊的只有約 25 組。差距最大的一手是 AQo。你手上的 KJs 也很有意思，想在兩桌都直接推，會有一次虧得特別多。',
  sections:[
    step('你坐 HJ 和 CO 各選一次',[
      '另一桌也剩 152 人。UTG+1 有 26bb，開到 2bb，LJ 棄牌，HJ 有 38bb，平跟。這次你在 CO 有 24bb，拿的還是 KJs。先看整個範圍，第一桌 HJ 有 3.16% 加到 6bb，另有 4.01% 推 25bb。第二桌 CO 有 3.17% 加到 6bb，推 24bb 卻只剩 1.90%。',
      'CO 全下得比較少，那些牌都改加到 6bb 了嗎？先看 6bb 這欄，兩個位置的總組數幾乎沒變。如果真有幾手牌從全下改成加到 6bb，原本加到 6bb 的哪些牌減少了？'
    ],'兩家入池，輪到你時，全部底牌裡有多少會加到 6bb？',
    ()=>sixRows(id=>rate(id,'R6')),
    '第一桌輪到 HJ，第二桌輪到 CO。兩桌都可以用 2bb 跟進去，也都留有全下的選擇。','raise'),
    step('先從兩桌都會用的 AA 數起',[
      '兩桌 AA 都是六組，全都加到 6bb，所以共同的部分有六組。AKs 在第一桌拿約 3.51 組加注，第二桌約 3.49 組，就把比較少的 3.49 組算進共同部分。',
      '同樣方法逐手算完，第一桌有 16.55 組在第二桌找不到相同的頻率，第二桌也另有 16.59 組。看起來一樣大的範圍，真正能對上的是兩桌各自的六成左右。'
    ],'兩次加到 6bb 的牌，逐手各取比較少的組數，有多少能對上？',()=>{
      const {before,after,common,lost,added}=actionOverlap(nodes[lastHijack],nodes[lastCutoff],'raise');
      return [['HJ 全部',round(before)],['CO 全部',round(after)],['共同',round(common)],
        ['HJ 多出',round(lost)],['CO 多出',round(added)]];
    },'一手有四組，兩桌都加一半，會算成兩組共同。不指定同花牌的哪兩種花色一定加注。','raise',' 組'),
    step('把 AQo、KQo 和 KJs 排在一起',[
      'HJ 拿 AQo，約 98% 推。留給 6bb 的只有約 0.29 組。CO 拿 AQo 完全不推，約 7.30 組加到 6bb。光這一手就補進七組左右，十二組不同花的牌對總量影響很大。',
      'KQo 往相反方向走。HJ 加到 6bb 約 4.16 組，CO 則每次都棄牌。換成 KJs，HJ 幾乎不加到 6bb，CO 卻有約 2.44 組。接下來再看，為什麼 CO 拿 KJs 特別不想推。'
    ],'每一手面對兩家入池，自己會用多少頻率加到 6bb？',
    ()=>['KJs','KQo','AQo'].flatMap(h=>sixRows(id=>rate(id,'R6',h)).map(([s,x])=>[s+' '+h,x])),
    'KJs 只有四組，AQo 和 KQo 各有十二組。不要把 KJs 和 AQo 的六成當作同樣多組。','raise'),
    step('兩個平跟的人都只跟 4% 多，先看前面的開池',[
      '第一桌，UTG+1 是全桌最大碼，開約 35%。他拿 KTo 每次都開。第二桌的 UTG+1 有 26bb，後面六家裡只有你比他短。他開約 13%，KTo 每次都棄。',
      '平跟者在第一桌是 LJ，第二桌是 HJ。兩人拿 KQs 都很常平跟，拿 AQo 卻一個約 43% 跟，一個約 71% 跟。你在第二桌拿 KJs，先得面對比較緊的開池，平跟的這個人手裡還多了一些 AQo。'
    ],'UTG+1 同樣開到 2bb，接下來一位玩家平跟。每個座位的頻率有多接近？',
    ()=>[...earlier(lastHijack,'第一桌'),...earlier(lastCutoff,'第二桌')],
    '第一桌 50bb 開、35bb 跟。第二桌 26bb 開、38bb 跟。兩桌的平跟頻率各自以已經有人開池為前提。',['raise','call','raise','call']),
    step('你拿 K♠️J♠️，誰會在你中 K 的時候贏過你？',[
      '先數 AK 和 KQ。每一手同花、不同花都算。固定你的 K♠️J♠️，把開池和平跟的牌兩兩配對，排除重複用牌。前面至少一家有 AK 或 KQ，第一桌約 12%，第二桌約 21%。',
      '再換一個問題。找 QQ 以上、AK 或 AQ，第一桌至少一家有這幾手的機會約 25%，第二桌約 44%。兩個問題都含 AK，所以兩列不能相加。',
      '而且身後的人也不同。第一桌後面四家，只有 CO 能跟足你的 25bb。第二桌後面只剩三家，BTN 32bb、小盲 36bb、大盲 34bb，卻全都能讓你出局。'
    ],'手中 K♠️J♠️。前兩家至少一家有指定牌的機會',()=>[
      ...sixRows(id=>either(id,'KsJs',[...aceKing,'KQs','KQo'])).map(([s,v])=>[s+' 遇 AK、KQ',v]),
      ...sixRows(id=>either(id,'KsJs',[...premium,'AQs','AQo'])).map(([s,v])=>[s+' 遇大對或 AK、AQ',v])
    ],'大對這裡只列 QQ 以上。分母只算開池和平跟的合法配牌，沒有讓其他人挑出願意跟注全下的牌。'),
    step('保留 K♠️，J 換成 Q 能改變多少？',[
      '第一桌拿 KJs 推，比棄牌多約 0.029 GTOW EV，這是解裡的獎金 EV 單位。第二桌換成推，卻比棄牌少約 0.099。原解在這兩桌分別約 95% 推和完全不推。',
      '換成 KQs，第一桌還是幾乎都推，第二桌約一半推。原先前兩家的 KQ 會在你同中一對 K 時贏你，現在多了平分的機會。第二桌推比棄牌多約 0.012，和加到 6bb 也只差約 0.001。',
      '回頭看第二桌 KJs。雖然加到 6bb 的次數很多，原解這個動作比棄牌還少約 0.006。這麼接近的混合選擇要留意收斂誤差。把第一桌 KJs 的全下照搬過來，才是差得比較遠的那一步。'
    ],'兩桌都把 KJs 和 KQs 直接推，相對於棄牌各多多少 EV？',
    ()=>['KJs','KQs'].flatMap(h=>sixes.map((id,i)=>[(i?'CO ':'HJ ')+h,gap(id,h,i?'R24':'R25','F')])),
    '各列以同一桌棄牌的獎金 EV 當基準。比較兩桌時先看哪個動作較好，兩桌的獎金 EV 都不能直接當成 bb。',null,unit)
  ],
  transfer:'AQo 和 KJs 都把全下留在第一桌。把 AQo 升成 AKo，第二桌也只加到 6bb 嗎？',
  resolution:'第二桌 AKo 約 94% 推，第一桌更是幾乎全推。改拿 AKs，兩桌卻都約 87% 加到 6bb。即使兩桌共同的組數只有六成，還是可以找到行動非常相近的牌。',
  rule:'兩個位置的非全下 3bet 頻率接近時，先挑一手有十二組的 offsuit broadway，看它在哪個位置還會推。再比較身後的碼量，有幾個人能跟足你的全下？'
};

const foldChip='od-8011-UTG+1-CO',foldIcm='od-11617-UTG+1-CO';
const bigPairs=['AA','KK','QQ'];
const queens={
  id:'squeeze-flat-queens',title:'24bb 的 CO 拿 QQ，HJ 的 2bb 怎麼把全下從零推到九成多？',
  focus:'QQ',holding:'QsQd',tags:[...tags,'CO','HJ','UTG+1','24bb','QQ','KK','JJ'],
  nodeIds:[...sources(cutoff,lastCutoff),foldChip,foldIcm],
  focusByNode:{[caller(cutoff)]:'KK',[caller(lastCutoff)]:'KK'},
  pressurePreset:{track:'near',remaining:152,hero:4,villain:3},
  intro:'8 人桌，只算 Chip EV。你在 CO 拿 Q♠️Q🔷，後手 24bb。UTG 棄牌，UTG+1 有 26bb，開到 2bb，LJ 棄牌。先看 38bb 的 HJ 要做什麼。你身後還有 BTN 32bb、小盲 36bb、大盲 34bb。',
  question:'HJ 棄牌時，QQ 一次也不直接推。他若只是跟 2bb，你反而幾乎每次推。多了一個可能藏著 AA 的人，這 2bb 值得讓你把整疊籌碼放進去嗎？',
  feedback:'兩桌都試一次。只算籌碼，HJ 平跟之後 QQ 約 91% 推。千人賽剩 152 人時，這個數字還更高。兩次頻率看起來接近，錯過全下的代價卻要分開比較。',
  sections:[
    step('先把 HJ 的牌留在桌上，再拿掉一次',[
      '只剩 UTG+1 開池，Chip EV 那桌 QQ 約八成加到 5bb，另外約兩成平跟。HJ 也跟了，你可以加到 5.5bb，QQ 卻有 91% 直接推。',
      '換到泡沫期，UTG+1 開池、HJ 棄牌，QQ 約 58% 平跟，其他加到 6bb。把 HJ 的跟注放回來，你還是能加到 6bb 或推 24bb，這次 QQ 約 98% 推。',
      '泡沫期這兩次都能加到 6bb。HJ 從棄牌改成平跟，CO 的 QQ 就從完全不推變成幾乎每次都推。這次可以先排除 3bet 尺寸改變的影響。'
    ],'UTG+1 開到 2bb，HJ 棄牌或平跟。CO 的 QQ 會多常推 24bb？',
    ()=>[[foldChip,cutoff],[foldIcm,lastCutoff]].flatMap(([folded,called],i)=>{
      const name=i?'泡沫':'Chip EV',code=i?'R24':'RAI';
      return [[name+' 無平跟',rate(folded,code,'QQ')],[name+' 有平跟',rate(called,code,'QQ')]];
    }),
    '四次都還沒輪到 BTN 或兩盲。Chip EV 那桌，HJ 棄牌時 CO 可以加到 5bb，HJ 平跟時可以加到 5.5bb。泡沫期兩次都可以加到 6bb。','jam'),
    step('有人願意平跟 AA，這個擔心不是多餘的',[
      'Chip EV 那桌，HJ 拿 AA 約 16% 平跟、84% 加到 5.5bb。拿 KK 約 13% 平跟。把每個頻率乘六組，兩手合計還有約 1.72 組會跟進去。',
      '泡沫期，HJ 的 AA、KK 都是直接加到 5bb，沒有拿來平跟。QQ 也只留下不到 0.001 組。雖然兩次都聽到 HJ 說跟注，這三手牌的分布完全不同。'
    ],'先不看 CO 的底牌。HJ 拿 AA、KK、QQ 平跟的組數',
    ()=>bothModes(cutoff,lastCutoff,(id,name)=>bigPairs.map(h=>[name+' '+h,count(caller(id),'C',[h])])),
    '這一步先比較 HJ 自己的打法。揭開你手上的 Q♠️Q🔷，QQ 就只剩 Q❤️Q☘️ 一組花色。','call',' 組'),
    step('那麼泡沫期比較不容易遇到比 QQ 大的牌嗎？',[
      '把 UTG+1 放回去。只算籌碼，他開約 21%。泡沫期他有 26bb，除了你和已經棄牌的 UTG，全桌都比他深。開池縮到約 13%。即使 AA、KK 幾乎都照樣開，兩手在開池範圍裡的比例已經不一樣。',
      '你拿 Q♠️Q🔷，把前兩家所有不撞牌的組合配完。至少一家有 AA 或 KK，從約 6.5% 增加到約 8.2%。HJ 沒拿這兩手跟，反而是更容易撞到大對子的那一桌。',
      '換成 K♠️K🔷，同樣方向。只要前兩家至少一家拿 AA 就領先你。兩桌估計約 3.2% 和 3.9%。'
    ],'CO 拿 QQ 或 KK，UTG+1、HJ 至少一家有更大的口袋對',
    ()=>['QQ','KK'].flatMap(h=>[cutoff,lastCutoff].map((id,i)=>[(i?'泡沫 ':'Chip EV ')+h,bigger(id,h)])),
    '用開池和平跟的逐手頻率相乘，排除兩家互擋和你手中的牌。還沒估他們會拿什麼跟注全下。'),
    step('多一個人也有機會多贏一注。最希望他拿什麼？',[
      '泡沫期，HJ 拿 99 每次跟，TT 約 87% 跟。兩手加起來就有約 11.20 組。這兩手目前都輸給你的 QQ。如果你先跟，很希望他們在小牌翻牌還願意繼續。',
      '可是 HJ 也有 AQ、KQ、KJ 這類還有高牌可中的手牌。你若推，他能不能留下更小的口袋對、會不會棄掉帶 A 或 K 的牌，都會影響你能多賺多少。',
      '先只和其中一家比牌。兩桌都是 QQ 對 HJ 的平跟權益比較高。你想留住的這一家，和更容易拿到超對壓過你的那一家，正好不同。'
    ],'假設只發牌不再下注，QQ 分別對兩家的單挑權益',
    ()=>bothModes(cutoff,lastCutoff,(id,name)=>headsUp(id,name,'QQ')),
    '每列只保留那一家和 CO，平分算一半。全下後留下的範圍還要看對手的回應。'),
    step('推完只有一家跟，那 2bb 值多少？',[
      '假設 BTN 和兩盲都棄牌，UTG+1 會跟到底。HJ 一開始就棄牌，兩家各放 24bb，另有 2.5bb 盲注和前注，底池 50.5bb。HJ 如果先平跟再棄，底池就變成 52.5bb。',
      '如果兩家都跟，三人各有 24bb 放進主池，連盲注和前注共 74.5bb。即使他們拿更多籌碼另打邊池，你也只能分主池。這時要贏過兩家，不能拿剛才約七成的單挑權益乘主池。',
      '這幾種結果能看出多一個平跟改了哪些價格。至於 QQ 要不要推，還得和比較小的加注比。'
    ],'CO 推 24bb，固定身後三家都棄牌。你能爭取的底池有多少？',()=>{
      const wager=nodes[cutoff].depth;
      return [['原先只有一家',nodes[foldChip].pot+wager+wager-2],
        ['HJ 跟完再棄',nodes[cutoff].pot+wager+wager-2],['前兩家都跟',nodes[cutoff].pot+wager+2*(wager-2)]];
    },'只算籌碼總額。多出來的 2bb 是 HJ 已經投入的跟注，別把它重複算進兩家都跟的主池。',null,'bb'),
    step('先看只算籌碼，推 24bb 和加到 5.5bb 幾乎一樣好',[
      '沒有平跟時，QQ 加到 5bb 比直接推多約 0.35bb。HJ 一跟，推和加到 5.5bb 的差就只剩約 0.005bb，這次推略好。這個差距很小，實戰沒必要為了少推一次擔心。',
      '再來看 88。HJ 平跟後，CO 跟注、加到 5.5bb 和全下的頻率都超過兩成。全下最常見，EV 卻略低於加到 5.5bb。兩個動作的 EV 很接近，要留意收斂誤差。'
    ],'只看 Chip EV，推 24bb 比非全下 3bet 多賺多少？',
    ()=>['QQ','88'].flatMap(h=>[[h+' 無平跟',gap(foldChip,h,'RAI','R5')],[h+' 有平跟',gap(cutoff,h,'RAI','R5.5')]]),
    '兩手各自先算沒有平跟的 5bb，再算有平跟的 5.5bb。',null,'bb'),
    step('到了泡沫期，為什麼 QQ 常推，JJ 和 KK 卻偏好加到 6bb？',[
      'HJ 跟完，CO 拿 QQ 推比加到 6bb 多約 0.059 GTOW EV，這是這份解的獎金 EV 單位。改拿 JJ 或 KK，反而是加到 6bb 的 EV 高一點。',
      'JJ 約 79% 加到 6bb，KK 約 92%。兩手的理由未必一樣。拿 JJ 要考慮前兩家還能有多少 QQ，拿 KK 則要想，有多少你希望留下的 QQ、JJ 和帶 K 的牌會遇到全下就走。這些是檢討時要找的回應。',
      '把你能確定的先記下來。24bb 的 QQ 在兩桌都很常推。但拿 Chip EV 那桌的微小差距，解釋泡沫期也可以隨意改加 6bb，證據就不夠了。'
    ],'泡沫期 HJ 平跟後，CO 直接推比加到 6bb 多多少 EV？',
    ()=>byHand(['JJ','QQ','KK'],h=>gap(lastCutoff,h,'R24','R6')),
    '以加到 6bb 為基準，正值代表直接推的獎金 EV 更高，負值代表加到 6bb 更好。',null,unit)
  ],
  transfer:'只看泡沫期。UTG+1 開到 2bb，HJ 平跟。你拿 AA，既然 QQ 這麼常推，AA 還要想嗎？',
  resolution:'AA 每次都加到 6bb。直接推雖然也賺，卻比加到 6bb 少約 0.521 GTOW EV。這四手大對子，最常選的尺寸不一定按點數排列。',
  rule:'前面有人平跟，先看他有多常拿 AA、KK 平跟，再看開池者會拿哪些牌繼續。就算推能讓兩家都棄牌、直接拿下底池，也要看加到 6bb 能留下哪些較弱的牌，從它們身上多拿多少價值。'
};

const leaders={
  id:'squeeze-flat-leaders',title:'決賽桌 BTN 的 JJ 比 QQ 更常加到 7bb，平跟的人藏了什麼？',
  focus:'JJ',holding:'JsJd',tags:[...school,'決賽桌','UTG','CO','BTN','JJ','QQ','KK'],
  nodeIds:sources(final),focusByNode:{[caller(final)]:'KK'},
  intro:'決賽桌剩 8 人。你在 BTN 拿 J♠️J🔷，52bb 排第三。籌碼第二多的 UTG 有 58bb，開到 2bb。中間三家棄牌，最多的 CO 有 64bb，跟注。底池 6.5bb，輪到你。',
  question:'前兩家剛好都能讓你出局。如果 JJ 有一半拿來加注，換成 QQ，你會更常加到 7bb 嗎？',
  feedback:'JJ 約一半加注，QQ 卻只有約六分之一，到了 KK 才跳到每次都加。要看清楚這個轉折，先把 CO 的平跟範圍攤開來。你從哪一手開始，可以確定 CO 沒有比你更大的口袋對？',
  sections:[
    step('你加到 7bb，還有 45bb 要打',[
      '兩盲都還沒行動，小盲 46bb，大盲 22bb。假設兩人都棄牌，你加到 7bb，UTG 和 CO 都跟，翻牌底池就是 6.5 加 7 再加兩次 5，一共 23.5bb。你剩下的籌碼還不到兩個底池。',
      '若只跟 2bb，兩盲棄牌，翻牌底池 8.5bb，你還有 50bb。這手在最後一個位置看翻牌，光是先決定跟或加，下一條街能選的賭注就很不同。'
    ],'前兩名都進池。BTN 拿三手大對子，各自怎麼分配跟注和加注？',
    ()=>['JJ','QQ','KK'].flatMap(h=>[[h+' 跟注',rate(final,'C',h)],[h+' 加到 7bb',rate(final,'R7',h)]]),
    '每手都可以推 52bb，這三手卻一次都沒推。JJ 另外有 0.01% 棄牌。',['call','raise','call','raise','call','raise']),
    step('CO 願意拿 KK 跟嗎？',[
      'CO 拿 AA 一定加到 7bb。換成 KK，約 43% 只跟 UTG 的 2bb。QQ 更有約 95% 平跟。你手上是 JJ，兩手合起來還有約 8.27 組。',
      '這裡還沒問 CO 有多少組 JJ。先把你自己的牌蓋住，CO 的 JJ 有六種花色搭配，乘上 69.50% 的平跟率，約有 4.17 組。等你翻開 J♠️J🔷，他就只剩 J❤️J☘️ 這一種搭配，按頻率算只有 0.695 組。'
    ],'先不扣 BTN 的牌，CO 拿 JJ 以上的口袋對平跟了幾組？',
    ()=>byHand([...bigPairs,'JJ'],h=>count(caller(final),'C',[h])),
    '翻前每一種口袋對都有六組。圖中只放 CO 跟到 2bb 的部分。','call',' 組'),
    step('改拿 KK，最大的好處跟擋住兩張 K 無關',[
      '你拿 QQ，CO 平跟的 QQ 最多只能和你一樣大，仍有約 2.56 組 KK 領先你。你改拿 KK，CO 只剩一種 KK 可以和你打平手，能壓過你的 AA 早已加注。',
      '即使你手上的兩張 K 一張 A 也擋不住，你還是能確定，CO 只跟 2bb 這個動作已經替你排除 AA。換成最先開池的 UTG，這個判斷就不成立了。'
    ],'你拿 JJ、QQ 或 KK，CO 平跟的牌裡還有幾組更大的口袋對？',
    ()=>byHand(['JJ','QQ','KK'],h=>count(caller(final),'C',overpairs[h],h)),
    '拿 KK 可能碰到另外兩張 K。兩手現在點數一樣大，這裡只算嚴格領先你的牌。','call',' 組'),
    step('UTG 的六組 AA 都還在',[
      '把 UTG 每次開到 2bb 和 CO 平跟的牌配在一起。兩人的牌不能重複用，也不能拿走你手上的 J♠️J🔷。在這些配法裡，UTG 有更大對子的機率約 7.38%，CO 約 6.15%。',
      '有大約 0.39% 是兩個人都比你大。例如 UTG 拿 A♠️A☘️，CO 拿 K❤️K🔷。這些配法算了兩次，要扣掉一次。兩人至少一家有更大的對子，合起來約 13.14%。',
      '換 QQ 再算一遍，約 6.77%。換 KK，CO 那一項整個消失，還有 UTG 的約 2.49%。後面兩盲也還沒棄牌，不能把這個數字當成整桌只剩這麼少風險。'
    ],'固定 BTN 的一對黑桃和方塊，UTG、CO 至少一家有更大對子的機會',
    ()=>byHand(['JJ','QQ','KK'],h=>bigger(final,h)),
    '每一種合法配法按開池和平跟的頻率相乘。沒有猜三家已棄掉什麼，也還沒算誰會繼續到 7bb。'),
    step('你最擔心輸掉的是前面兩家，還是身後兩盲？',[
      '換成一次只和一個人把較短的那一疊押完，先拿掉盲注和底池裡的其他籌碼。只算籌碼，兩人各贏一半時打平。按決賽桌獎金計算，要打平得多出的勝率，叫風險溢價。',
      '輸給大盲，你還有約 30bb。輸給小盲，只剩約 6bb。輸給前面任一家，決賽桌當場結束。這兩次都要比只算籌碼多約 17% 的勝率才打平。',
      '眼前的選項還有只跟 2bb 和加到 7bb。你一加注未必會打光，還可能有兩家都跟。這張圖比較的是你和不同對手打光時，各自的風險溢價有多高。'
    ],'BTN 單獨對上每一位對手，打光時的風險溢價',
    ()=>{
      const table=tables.find(t=>t.id==='t17528');
      return [0,4,6,7].map(v=>[nodes[final].positions[v],percent(pair(table,5,v).rp)]);
    },
    '從 BTN 的角度計算。別把單挑全下的數字加在多人池裡跟 2bb 的門檻上。',null,' 個百分點'),
    step('若你一定能跟其中一家直接攤牌，哪手最值得加注？',[
      '暫時讓其中一家離開，另一家所有開池或平跟的牌都保留，公共牌發到底。JJ 對兩家各有六成多權益，到了 QQ 和 KK 都繼續增加。只算這個比法，沒有一手在 QQ 這一格突然變弱。',
      '現在讓對手重新決定。CO 拿 99，會願意用什麼價格留下來？UTG 若用一手 AK 再加注，你要拿 JJ 跟到多大？小注能留下什麼牌、遇到下一次加注有多難打，都不在這個單挑比較裡。'
    ],'只保留 UTG 開池或 CO 平跟其中一段牌，BTN 的單挑攤牌權益',
    ()=>['JJ','QQ','KK'].flatMap(h=>headsUp(final,h,h)),
    '每次只留一家，另一家的底牌也放回去。沒有假定他們遇到 7bb 還全都繼續。'),
    step('回到原解，哪一手跟錯的代價比較高？',[
      '決賽桌用 GTOW EV 表示這份解裡的獎金 EV。JJ 加到 7bb 比跟注少 0.00010，QQ 少 0.00033。兩手加注頻率差了 33%，跟注和加注的 EV 卻都接近打平。混合比例可能受收斂誤差影響。',
      'KK 就完全不同了。加到 7bb 比跟注多約 0.247，AA 更差了約 0.533。兩手都值得把注碼加大，推 52bb 卻又比加到 7bb 少約 0.050 和 0.196。',
      '回頭想像你今天打錯了兩次。一次拿 QQ 加到 7bb，一次拿 KK 只跟 2bb。要先花時間檢討第二次。這手你已經知道 CO 平跟的牌裡不會有比你大的對子，還能讓他用次大的對子面對一次加注。'
    ],'同一桌，BTN 加到 7bb 比平跟 2bb 多多少 EV？',
    ()=>byHand(['JJ','QQ','KK','AA'],h=>gap(final,h,'R7','C')),
    '前兩手都只差不到 0.001。加注比跟注明顯占優的分界在 KK。',null,unit)
  ],
  transfer:'前兩家還是 UTG 開、CO 跟。換成 K♠️J♠️ 和 K♠️Q♠️。哪一手更常加到 7bb？只跟的代價又有多大？',
  resolution:'KJs 約 90% 加到 7bb，KQs 卻有約 99% 跟。KJs 跟注的 EV 還比加注多 0.00006 GTOW EV，幾乎分不出來。別因為自己只跟了一次 KJs，就以為犯了和慢打 KK 一樣大的錯。',
  rule:'遇到兩個人都能讓你出局，先查平跟的人還留下哪些大對子，再加回最初開池的人。最後比較加注和平跟的 EV 差，找出真正值得改的一手。'
};

export const squeezeAfterFlat=[kingQueen,aceNine,lastCall,nextSeat,eights,reraises,queens,leaders];
