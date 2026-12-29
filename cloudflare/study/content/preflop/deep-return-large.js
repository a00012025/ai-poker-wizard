import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from './field-squeeze-evidence.js';
import {afterPush,byOpen,byRaiser,change,combinations,entered,focus,hero,raiserNodes,raiseReply,rival,shoveReply} from './deep-return-evidence.js';

const front=['br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F','x-MTTGeneral-60.0-R2.3-F-R7.5-F-F-F-F-F','x-MTTGeneral-60.0-R2.3-F-F-R7.5-F-F-F-F','br-d60-UTG-CO-2-R7.5-F-F-F'];
const middle=['x-MTTGeneral-60.0-F-R2.3-R7.5-F-F-F-F-F','x-MTTGeneral-60.0-F-R2.3-F-R7.5-F-F-F-F','br-d60-LJ-HJ-2-R7.5-F-F-F-F','x-MTTGeneral-60.0-F-F-R2.3-F-R7.5-F-F-F'];
const blind=['br-d60-UTG-SB-2-R9.7-F','br-d60-HJ-SB-2-R9.8-F','br-d60-BTN-SB-2-R9.8-F'];
const hundredTable=['x-MTTGeneral-100.0-F-R2.3-R8-F-F-F-F-F','br-d100-HJ-CO-2-R8-F-F-F'];
const tags=['60bb','3bet','4bet','4bet jam'];
const four=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.code!=='RAI').code;
const reply=id=>raiseReply(id,four(id));
const original=ids=>[...ids,...raiserNodes(ids),...ids.map(shoveReply)];
const callFour=(id,h,code,r)=>combinations(versus(reply(id),h,code),r);
const pair=(ids,read)=>ids.map(id=>[hero(id)+' 對 '+rival(id),read(id)]);
const seat=read=>byRaiser(front,read);

export const smallFour={
  id:'deep-return-small-four',title:'UTG 拿 AA，面對 7.5bb，為什麼四桌都選小一點的 4bet？',
  focus:'AA',holding:'AsAd',tags:[...tags,'UTG','AA','AQo','AKo'],
  nodeIds:[...original(front),...front.map(reply)],focusByNode:focus(front.map(reply),'AQo'),
  intro:'你在 UTG 拿 A♠️A🔷 開到 2.3bb，UTG+1 加到 7.5bb，一路棄回來。全桌 60bb。朋友建議你先平跟，另一位說直接打光，省得讓他便宜看翻牌。',
  question:'你還能加到 17bb。想讓對方的 AQo 繼續玩，又想讓他的 AKo 有機會直接推，這個大小做得到嗎？',
  feedback:'做得到。對 UTG+1，你拿 AA 每次都加到 17bb。對手拿 AQo 有七成以上跟，拿 AKo 則有約三分之一推回來。把這兩批牌分別和你直接推的結果比一比。',
  sections:[
    {title:'先算從現在起，三個動作各要投入多少',paragraphs:[
      '你的 2.3bb、對手的 7.5bb、兩盲和前注加起來是 12.3bb。你平跟補 5.2bb，翻牌底池 17.5bb，後手 52.5bb。你在翻牌先行動，雙方都還有三倍底池能打。',
      '若加到 17bb，要再投入 14.7bb。對手補 9.5bb，翻牌就有 36.5bb，你們各剩 43bb。還能留他看翻牌，底池卻已經比平跟大一倍有餘。',
      '換成 LJ 或 HJ 加到 7.5bb，原解的 AA 也都加到 17bb。面對 CO 則是加到 16.9bb，對方跟注後底池有 36.3bb。'
    ],chart:chart('UTG 拿 AA，加到 16.9bb 或 17bb 比平跟多賺多少？',()=>seat(id=>change(id,'AA',four(id),'C')),
      '前兩桌多約半個盲，對 HJ 的差距縮到約 0.20bb。四次都是加到 16.9bb 或 17bb 更賺。','raise','bb')},
    {title:'一次推到 60bb，可以讓他犯大錯嗎？',paragraphs:[
      '直接推，你還要投入 57.7bb。對手要補 52.5bb 才能爭 122.5bb，打平需約 42.86% 權益。原來願意對你加到 7.5bb 的牌，很多都過不了這一關。',
      '以 UTG+1 為例，AA 直接推比棄牌多約 23.45bb。加到 17bb 卻能多約 24.13bb。你拿最好的手牌，仍有約 0.68bb 可以靠挑選大小多賺。',
      '想知道差在哪裡，可以先看被你打掉的牌。你會希望對方拿 AQo 繼續玩到翻牌，還是讓它看到全下直接棄？'
    ],chart:chart('UTG 拿 AA，加到 16.9bb 或 17bb 比推 60bb 多賺多少？',()=>seat(id=>change(id,'AA',four(id),'RAI')),
      '面對不同位置，差距都落在 0.68bb 到 0.71bb 左右。全下本身獲利很高，仍比另一個加注尺寸低。','raise','bb')},
    {title:'加到 17bb，留住約兩組 AQo',paragraphs:[
      '你拿走兩張 A，對手的 AQo 還有六組。UTG+1 先加到 7.5bb 的部分，扣掉你的阻擋後約有 2.88 組。碰到你推，他全部棄牌。碰到 17bb，他有 71.25% 跟。',
      '2.88 組乘上 71.25%，就是約 2.05 組。對手原本只投入了 7.5bb。這批牌願意再補 9.5bb，跟你一起看翻牌。',
      '到了 CO，拿 AQo 走到這裡的約有 2.09 組，他面對 16.9bb 每次都跟。跟注比例比 UTG+1 高得多，最後留下來的組數卻很接近。'
    ],chart:chart('你拿 AA 加到 17bb 或 16.9bb，對方有幾組 AQo 平跟？',()=>seat(id=>callFour(id,'AA','C','AQo')),
      '最常跟的 CO，留下的 AQo 仍比 HJ 少。先加到 7.5bb 的組數決定了他最多能拿多少組跟注。',null,' 組')},
    {title:'哪些 AKo 會主動全下？',paragraphs:[
      'UTG+1 拿 AKo 加到 7.5bb 的約有 3.02 組。你拿兩張 A，剩約 1.51 組。你加到 17bb，他有約 34.13% 推，折合約 0.52 組，其他都跟。',
      '假如他推到 60bb，這次輪你再跟 43bb 爭 122.5bb，打平約需 35.10%。對 CO 則要補 43.1bb，因為你原來只加到 16.9bb。',
      '在這幾桌你直接推，AKo 本來也都會跟。這個小一點的加注保留了讓他自己推的機會，同時又能留住一批 AQo。'
    ],chart:chart('UTG 拿 AA 加到 16.9bb 或 17bb，對手有幾組 AKo 反推？',()=>seat(id=>callFour(id,'AA','RAI','AKo')),
      '面對 HJ 或 CO 再推的 AKo 大約有一組。這只算 AKo，對方其他會推的牌還沒有加進來。',null,' 組')},
    {title:'加到 17bb，除了 AQo 還能留下哪些牌？',paragraphs:[
      '扣掉你手上的 A♠️A🔷，UTG+1 約有 40.06 組牌會加到 7.5bb。你推 60bb，他約有 15.01 組願意跟，估計跟注率是 37.48%。',
      '改成加到 17bb，UTG+1 約有 44.13% 平跟、19.42% 再推，合計約 63.55% 會繼續。光看 66、77、88 就有約 3.31 組會平跟，遇到全下卻一組都不跟。',
      '這些對子願意再跟 9.5bb，你就能向它們拿價值。但跟到 17bb 和跟到 60bb 投入的籌碼不同，對方看了翻牌也可能反超。最後仍要用兩種加注的 EV 比較。'
    ],chart:chart('UTG 拿 AA 推 60bb，原本加到 7.5bb 的對手有多常跟注？',()=>seat(id=>percent(afterPush(id,'AA').share)),
      '只算對手已加到 7.5bb 的牌，扣掉 UTG 的兩張 A，沒計入其他人棄牌的影響。','call')},
    {title:'被跟時勝率很高，為什麼還會少賺？',paragraphs:[
      '直接推又被跟，AA 平均能分到約八成底池。可是對方有六成多會棄牌，這些時候，你只能拿到目前的 12.3bb。對手願意跟的程度，和你被跟時能贏多少，都會影響收益。',
      '若加到 17bb，會多碰到剛才的 AQo。假設翻牌 Q❤️8🔷3☘️，他有頂對，你有超對，雙方各剩 43bb。你沒有保證他一定會打光，卻保留了再從頂對取得價值的機會。',
      'UTG 換成 KK，同樣面對 UTG+1 的 7.5bb，加到 17bb 和直接全下都比棄牌多賺約 10.33bb。KK 沒有擋住對手的 AQo，能留下更多願意跟注的組合，但翻牌來 A 也可能被反超。AA 和 KK 都能向 AQo 拿價值，讓對方看翻牌的代價卻不一樣。'
    ],chart:chart('AA 直接推又被跟，對各家跟注範圍的單挑權益',()=>seat(id=>percent(afterPush(id,'AA').eq)),
      '每種對戰抽樣 25 萬次，平分算一半。這個權益只回答被跟的結果，判斷整個動作還得回到最前面的 EV。')}
  ],
  transfer:'你在 UTG 拿 K♠️K🔷，同樣碰到 UTG+1 加到 7.5bb，兩種 4bet 還差約 0.68bb 嗎？',
  resolution:'沒有。KK 加到 17bb 和直接推，相對棄牌都多約 10.326bb。你不再擋 A，對方的 AQo 雖然多回來，讓它看翻牌也多了被 A 反超的風險。',
  rule:'選擇 4bet 尺寸，先找面對全下會棄牌、面對 17bb 卻願意跟的牌。再看哪些強牌會推回來，最後想清楚讓對方看到翻牌的代價。'
};

export const aceFour={
  id:'deep-return-ace-four',title:'LJ 的 A5s 被跟時權益更高，為什麼對 CO 反而常拿 A4s 推？',
  focus:'A5s',holding:'As5s',tags:[...tags,'A5s','A4s','UTG+1','LJ','CO'],
  nodeIds:[...original(middle),...middle.map(reply)],
  focusByNode:focus([...middle.map(shoveReply),...middle.map(reply)],'AKo'),
  intro:'全桌 60bb。你在 UTG+1 拿 A♠️5♠️ 開到 2.3bb，LJ 加到 7.5bb，其他人都棄牌。你有 A 能擋 AA，還能和 5 一起做小順子，想試試推回去。',
  question:'換到 LJ 開池、CO 加到 7.5bb，A5s 終於偶爾會推。這時把 5♠️ 換成 4♠️，推得更多還是更少？',
  feedback:'面對 CO，A4s 有 28.5% 推，A5s 卻只有 1.5%。牌更小的那手被跟後勝率也更低。先查兩手各擋到什麼，再查它們如果只跟，能賺多少。',
  sections:[
    {title:'同樣是 7.5bb，先移動開池者',paragraphs:[
      '四桌開池都是 2.3bb。你平跟得補 5.2bb，爭 17.5bb，後手 52.5bb。加到 17bb 得再投入 14.7bb。推回去則要多投入 57.7bb，對手棄牌你就收下眼前的 12.3bb。',
      '先看 UTG+1 開池。無論 LJ 還是 HJ 加到 7.5bb，A5s 都只在平跟和加到 17bb 之間選。再把開池者改成 LJ，讓 HJ 一樣加到 7.5bb，這手牌開始有兩成直接推。',
      '到了 CO 加注，A5s 只剩 1.5% 推，另有 98.5% 平跟。這兩桌都沒有拿 A5s 加到 17bb。'
    ],chart:chart('左邊開池後遇到右邊加到 7.5bb，A5s 有多少直接推？',()=>pair(middle,id=>rate(id,'RAI','A5s')),
      '中間兩列的加注者都是 HJ。先固定這一家再換開池者，就看得出兩次 7.5bb 帶來的決定不同。','jam')},
    {title:'對同一位 HJ，推和跟的差距也換了',paragraphs:[
      'UTG+1 面對 HJ，A5s 跟注比棄牌多約 0.108bb，推比棄牌少約 0.525bb，合計推比平跟少 0.633bb。',
      '換成 LJ 面對 HJ，平跟多賺約 0.151bb，推多賺約 0.148bb，兩者只差約 0.003bb。原來很難選全下的那手牌，現在兩個動作幾乎一樣好。',
      '再換成 CO 加注，推和平跟還是只差約 0.003bb。推的頻率雖然少了很多，做錯一次的損失卻沒有因此變大。'
    ],chart:chart('A5s 推 60bb，比補 5.2bb 平跟多賺多少？',()=>pair(middle,id=>change(id,'A5s','RAI','C')),
      '前兩桌推了連棄牌都不如，後兩桌推和跟都優於棄牌。同樣看到負數，得先確認拿哪個動作當基準。','jam','bb')},
    {title:'拿掉 5，換成 4，有沒有少遇到一批對子？',paragraphs:[
      '先固定你在 LJ，CO 加注。你若推，CO 拿 88 到 AA、AKs 和 AKo 跟到底。沒有 44 或 55，也沒有 A4s 或 A5s 跟。',
      '拿 A♠️5♠️，AA 從六組剩三組，AKs 從四組剩三組，AKo 最多九組。換成 A♠️4♠️，這些牌一組也沒再減。算進前一次加注和最後跟注的比例，兩手都留下約 31.34 組。',
      '四桌逐一核對，兩手面對的跟注組數每桌都相同。對方會加注後棄牌的部分還是可能不同，別連分母也當成一樣。'
    ],chart:chart('A5s 推回去，對方跟到底的加權組數',()=>pair(middle,id=>round(afterPush(id,'A5s').weight)),
      '拿 A4s 重算也得到這四個值。例如最後一桌，兩手都會遇到約 5.49 組 AKo 和六組 KK。',null,' 組')},
    {title:'被跟時，A5s 四桌都略勝',paragraphs:[
      '面對 CO，A5s 碰到 AKo 的單挑權益約 31.76%，A4s 則約 31.03%。遇到 TT，兩手的順序反過來，但只差不到 0.1%。',
      '把所有跟注的牌按組數加權，A5s 估計有 30.88% 權益，A4s 有 30.47%。兩手遇到的跟注組合完全相同，但 CO 估計會跟注的比例卻是 37.44% 和 37.34%。為什麼還有一點差別？',
      '差在 CO 會棄掉的 65s。你拿 A♠️4♠️，CO 有約 0.84 組 65s 會加到 7.5bb。換成 A♠️5♠️，你擋掉了 6♠️5♠️，剩下約 0.63 組。這些牌面對全下都會棄。你拿 A5s，對手能棄的牌就少了約 0.21 組，原本那 31.34 組跟注占的比例也就稍微高了一點。'
    ],chart:chart('全下被跟時，A5s 和 A4s 各能分回多少底池？',()=>
      middle.flatMap(id=>['A5s','A4s'].map(h=>[hero(id)+' 對 '+rival(id)+' '+h,percent(afterPush(id,h).eq)])),
      '每種對戰抽樣 25 萬次，平手各半，沒有根據其他人的棄牌調整。能分到多少是被跟之後的事，先前成功讓人棄牌的收益還沒加進來。')},
    {title:'A5s 少推，是因為還有平跟可比',paragraphs:[
      '回到 LJ 對 CO。A5s 若推，比棄牌多約 0.201bb，A4s 只多約 0.057bb。只比較兩個全下，A5s 確實更賺。',
      '但你拿 A5s 平跟已經多約 0.204bb。換成 A4s，平跟只能多約 0.056bb。較差的那手連平跟的收益都一起降了，和全下幾乎相同。',
      '這兩手選擇推或跟，差距都在 0.003bb 以內。可以解釋為什麼兩手都有機會推，不能憑這麼小的差距推出 A4s 就該比 A5s 多推那麼多。',
      '同樣由 LJ 面對 CO，拿 ATs 還能擋掉三組 TT。全下被跟時約有 31.7% 勝率，推比棄牌多賺約 0.44bb，高於 A5s。可是平跟能賺約 0.88bb，所以 ATs 每次都跟。'
    ],chart:chart('如果保留平跟，A5s 比直接棄牌多賺多少？',()=>pair(middle,id=>change(id,'A5s')),
      '最後一桌的平跟最有價值。選一手牌拿來全下，要把放棄平跟少賺的部分一併考慮。','call','bb')},
    {title:'同樣擋掉一張 A，加到 17bb 會遇到多少 AKo 再推？',paragraphs:[
      '面對 HJ 的 7.5bb，UTG+1 拿 A5s 有 15% 加到 17bb，LJ 拿 A5s 卻只會跟注或全下。要比較兩桌加到 17bb 以後的情況，可以換一手兩個位置都會這樣打的 A9s。',
      'UTG+1 加到 17bb，扣掉你手上的 A，HJ 約有 4.5 組 AKo，其中 67.6% 會再推，算起來約 3.04 組。換成 LJ 加到 17bb，HJ 原本就有約 5.31 組 AKo，這次每一組都推。',
      '再回到 UTG+1。A♠️5♠️ 和 A♠️9♠️ 都擋掉四分之一的 AKo，但你把 5 換成 9，HJ 願意平跟的 99 就從約 1.54 組減為 0.77 組，55 反而多了一倍。只想數 AKo 時，看手上的 A 就夠了。想知道對手會拿哪些牌跟你看翻牌，另一張底牌也要算進去。'
    ],chart:chart('開池者拿 A9s 加到 17bb，對手有幾組 AKo 再推？',()=>pair(middle,id=>callFour(id,'A9s','RAI','AKo')),
      '四桌都有 A9s 加到 17bb。固定手上有一張 A，再比較對手拿 AKo 先 3bet、再全下的組數。',null,' 組')}
  ],
  transfer:'最後一桌改拿 A♠️T♠️，你還能擋掉三組 TT，這次是不是該推得更多？',
  resolution:'ATs 被跟時的單挑權益約 31.68%，全下相對棄牌多約 0.44bb。可是平跟多約 0.88bb，原解每次都跟。即使推比 A5s 更賺，也不值得把更好的平跟換掉。',
  rule:'問一手牌適不適合推，除了被跟時能分到多少，還要看棄牌率和這手牌自己平跟能賺多少。不能只用被跟時的權益替手牌排序。'
};

export const lateAces={
  id:'deep-return-late-aces',title:'小盲加到快 10bb，AA 平跟，AKo 卻常推 60bb？',
  focus:'AA',holding:'AsAd',tags:[...tags,'SB','AA','AKo','BTN','UTG'],
  nodeIds:original(blind),focusByNode:focus(blind.map(shoveReply),'AQo'),
  intro:'你在 UTG 拿 A♠️A🔷 開到 2.3bb。這回加注的人是小盲，他加到 9.7bb，大盲棄牌。兩家都有 60bb，輪到你決定。',
  question:'朋友說沒位置時拿 AA 加回去，有位置就先跟。如果你一路換到 BTN，小盲拿 AQo 都肯跟你全下，你還願意平跟嗎？',
  feedback:'原解對小盲加到 9.7bb，UTG 的 AA 有 98.8% 平跟。換成 HJ 和 BTN 面對 9.8bb，兩次都只跟。把一張 A 換成 K，這兩桌卻都直接推。',
  sections:[
    {title:'跟進去的底池，已經有二十幾個盲',paragraphs:[
      'UTG 面對小盲的 9.7bb，補 7.4bb，跟完兩家各 9.7bb，加上大盲和前注各 1bb，底池 21.4bb。後手 50.3bb，約是底池的 2.35 倍。翻牌先由小盲行動。',
      '換成 HJ 或 BTN 面對 9.8bb，平跟補 7.5bb，翻牌底池 21.6bb，後手 50.2bb。即使你先跟，下一輪下注也有機會讓大量籌碼進底池。',
      '三桌給的選項有差。UTG 能加到 19.4bb，BTN 能加到 20bb。HJ 這桌除了棄牌和平跟，只有推到底。'
    ],chart:chart('開池者拿 AA，遇到小盲加注後有幾成平跟？',()=>byOpen(blind,id=>rate(id,'C','AA')),
      'UTG 少掉的 1.2% 是加到 19.4bb。BTN 雖能加到 20bb，原解整個開池範圍都沒選這個大小。','call')},
    {title:'先只比三桌都有的兩個動作',paragraphs:[
      'AA 直接推，三桌都很賺。在 UTG，比棄牌多約 26.22bb，換成 BTN 更有約 26.42bb。不過 UTG 的平跟多賺約 27.48bb，BTN 的平跟則多約 30.47bb。',
      '只看推和跟，兩者差距從約 1.26bb 拉到約 4.05bb。這時如果你發現 BTN 推了會被不少較弱的牌跟，先別急著說該推。平跟能留下的牌可能更多。',
      '愈靠後面開池，這裡小盲的加注比例也愈高，從約 7.01% 到 15.59%。加注大小和能選的 4bet 也有變動，三桌無法單獨量出位置值幾個盲。'
    ],chart:chart('AA 平跟比直接推 60bb 多賺多少？',()=>byOpen(blind,id=>change(id,'AA','C','RAI')),
      '三次平跟都比推好。這裡沒有假設小盲跟到河牌，直接採用兩個動作包含後續選擇的 EV。','call','bb')},
    {title:'看看跟注能留住的小盲 AQo',paragraphs:[
      '你拿了兩張 A，對手還有六組 AQo。在 UTG 這桌，小盲把其中約 4.15 組加到 9.7bb。到 BTN 那桌，小盲加到 9.8bb 的約有 5.59 組。',
      '如果你平跟，假設翻牌 Q❤️7☘️3🔷。小盲若拿 A☘️Q♠️，已經有頂對頂踢腳，你是超對。你有位置，可以先看他要不要下注。',
      '這個翻牌只是例子。圖裡的組數是在翻牌前算的，一旦 Q❤️ 發出，還要扣掉用到那張 Q 的底牌。'
    ],chart:chart('你拿 AA，小盲有幾組 AQo 先加到 9.7bb 或 9.8bb？',()=>byOpen(blind,id=>combinations(entered(id,'AA'),'AQo')),
      '如果你平跟，就會和這批牌一起看翻牌。先不要假設只要有頂對，對方一定肯把剩下五十幾個盲全打光。',null,' 組')},
    {title:'對 BTN，連直接推也留得住 AQo',paragraphs:[
      '前兩桌小盲拿 AQo 加注後，遇到 60bb 全部棄牌。對 BTN 卻每次跟，你拿 AA，先前約 5.59 組 AQo 都會攤牌。AA 對它約有 92.72% 權益。',
      '這就提供了一個反例。BTN 的平跟領先推最多，卻不能說是為了讓 AQo 留下來。這手牌無論你怎麼選，都還在。',
      '換成 ATo 就不同。BTN 拿 AA，小盲還有六組 ATo 加到 9.8bb，面對推全部棄牌。KQo 也有約 7.78 組加注，遇推也都棄牌。你平跟才保留了和這些牌打翻後的機會。'
    ],chart:chart('AA 推回去後，小盲還有幾組 AQo 跟注？',()=>byOpen(blind,id=>combinations(afterPush(id,'AA'),'AQo')),
      '最後一桌的 AQo 跟注組數和前一張圖相同。想解釋平跟有什麼好處，得往 ATo 和 KQo 等其他牌找。',null,' 組')},
    {title:'換成 A♠️K🔷，先看你擋到誰',paragraphs:[
      '你拿一張 A，對手的 AQo 從最多六組回到九組。BTN 推後，小盲有約 8.39 組 AQo 跟，對你來說很好，因為你是踢腳領先的一方。',
      '對 UTG 和 HJ，AQo 依舊全部棄牌。這兩桌小盲會拿來跟的牌也不同。對 UTG，他加注過的 99 都放掉，對 HJ 則有約 2.86 組 99 會跟。',
      'AKo 推比平跟多賺多少？UTG 幾乎一樣，HJ 多約 0.37bb，BTN 則多約 1.29bb。這次原來的順序換邊了。'
    ],chart:chart('開池者改拿 AKo，推 60bb 比平跟多賺多少？',()=>byOpen(blind,id=>change(id,'AKo','RAI','C')),
      '三桌推都略好或明顯更好。UTG 還有約 16% 平跟，HJ 和 BTN 則每次推。','jam','bb')},
    {title:'被跟以後，哪一桌的 AKo 能分到一半？',paragraphs:[
      '對 UTG，小盲跟到底的範圍裡沒有 AQo 和 AQs。你拿 AKo 被跟，約有 39.77% 權益。對 HJ，多了一些 AQs 和 88、99，權益回到約 42.79%。',
      '對 BTN，除了 AQo，還會遇到約三組 AJs 和三組 KQs，AKo 的單挑權益升到約 50.74%。即使被跟，也有機會多碰到被你壓住的高牌。',
      '推還能直接收下眼前的底池。用被跟時的權益去比較兩次全下，不能漏掉對手棄牌這一部分，更不能拿它去當成平跟的 EV。',
      '固定 BTN 面對 SB 的 3bet，KK 也能從 AQo 拿價值。這次 KK 每次平跟，比全下多賺約 0.92bb，和加到 20bb 卻只差約 0.02bb。只看一手會跟到底的 AQo，無法決定值不值得把其他弱牌都打掉。'
    ],chart:chart('AKo 直接推，被小盲跟注後的單挑權益',()=>byOpen(blind,id=>percent(afterPush(id,'AKo').eq)),
      '估計每一種對戰抽樣 25 萬次，平分算一半，未納入其餘玩家棄牌的資訊。三桌都有足夠多不同的跟注牌，不能只挑一手 AQo 來看。')}
  ],
  transfer:'你在 BTN 拿 K♠️K🔷，打得贏小盲會跟到底的 AQo。要跟著 AKo 一起推嗎？',
  resolution:'這裡 KK 每次都平跟。平跟比推多約 0.92bb，和加到 20bb 則只差約 0.02bb。對方肯拿哪手差牌跟是一個線索，還得看自己的牌多想把其他組合一起留到翻牌。',
  rule:'有位置可以留牌，先查哪些較差的牌真會因為你平跟才留下來。選擇推的時候，也要確認那些能用較差踢腳跟你的牌有多少。'
};

export const hundred={
  id:'deep-return-hundred',title:'100bb 的 AKo 推回去，對手也拿 AKo，為什麼一桌全棄一桌全跟？',
  focus:'AKo',holding:'AsKd',tags:['100bb','3bet','4bet jam','4bet','AKo','UTG+1','HJ'],
  nodeIds:[...original(hundredTable),...hundredTable.map(reply)],
  intro:'你在 UTG+1 拿 A♠️K🔷 開到 2.3bb，LJ 加到 8bb，剩下的人都棄牌。全桌 100bb。第二桌把你移到 HJ，對手換成 CO，開池和加注大小都不動。',
  question:'你可以平跟、加到 21bb，或直接推 100bb。如果你推，對方剛好也有 AKo，他會跟嗎？如果你只加到 21bb 呢？',
  feedback:'你推 100bb，LJ 拿 AKo 每次都棄，CO 每次都跟。你若只加到 21bb，兩桌的 AKo 都不棄，但一家多半跟，另一家卻常推回來。先分清楚每一步誰看得見什麼。',
  sections:[
    {title:'你拿 AKo，兩桌都會推',paragraphs:[
      '你面前有 12.8bb，包含兩盲和前注。平跟補 5.7bb，翻牌底池 18.5bb，後手 92bb。加到 21bb，要再投入 18.7bb。直接推則要再投入 97.7bb。',
      '對 LJ，AKo 平跟 35.5%，加到 21bb 有 7%，直接推 57.5%。對 CO 改成平跟 23%，加到 21bb 有 45.5%，直接推 31.5%。兩桌三種打法的 EV 各自都只差 0.003bb 以內。',
      '有兩個比例要分清楚。UTG+1 拿 AKo 雖常推，所有遇到 8bb 的牌合計只推約 4.03%。到 HJ，整個範圍只推約 1.32%。對手要猜的是整批全下裡有多少 AKo。'
    ],chart:chart('左邊開池，面對右邊加到 8bb，開池者拿 AKo 有多少直接推？',()=>pair(hundredTable,id=>rate(id,'RAI','AKo')),
      '第二桌的 AKo 推得比較少，仍有將近三分之一。接下來要坐到右邊的位置，看看 8bb 已經放進底池的人。','jam')},
    {title:'換你坐 LJ 或 CO，輪到你補 92bb',paragraphs:[
      '假設你是加到 8bb 的人，拿 A❤️K☘️。原開池者直接推 100bb，現在有 110.5bb，你得補 92bb 爭 202.5bb，打平約要 45.43% 權益。',
      'LJ 拿 AKo 跟比棄牌少約 0.44bb，CO 跟卻多約 5.86bb。兩次都面對一位能拿 AKo 推的對手，對方同時還會推其他牌。',
      '若能把兩手牌都翻開，知道是 AKo 對 AKo，平均各分一半，跟注多約 9.25bb。實際做決定時看不到這一點，不能拿亮牌後的結果去說 LJ 棄錯了。'
    ],chart:chart('LJ 或 CO 加到 8bb，拿 AKo 再跟 92bb 比棄牌多賺多少？',()=>pair(hundredTable,id=>change(shoveReply(id),'AKo')),
      '每列先寫開池者，再寫加到 8bb 的人。兩桌的開池者用不同的範圍推，你要跟的 92bb 和最後底池的大小都一樣。','call','bb')},
    {title:'換回開池者，推到 100bb 後誰肯跟？',paragraphs:[
      '你拿 A♠️K🔷，對方的 AKo 還有七組。先從剩下的三張 A 乘三張 K，得到九組，再扣掉紅心和梅花這兩組同花，就剩七組。',
      'LJ 用 AKo 加到 8bb 的原有 6.6 組，扣掉你的牌後約 3.85 組。你推回去，這些 AKo 都棄牌。LJ 用其他牌跟注的約 16.11 組，包含 TT、JJ、一部分 QQ、KK、AA 和 AKs。',
      'CO 先拿 AKo 加到 8bb 的有 8.94 組，扣掉你的牌約 5.22 組。你推他都跟，還有一些 66 到 99 也跟。你被跟時，碰到 AA、KK 的比重就小了。',
      '假如 HJ 拿的是 QQ，沒有擋住任何一組 AKo。CO 約有 8.94 組 AKo 先加到 8bb，面對 HJ 全下都會跟。換成 HJ 拿 AKo，原本能發給 CO 的十二組 AKo 剩七組，乘回 3bet 頻率才是約 5.22 組。'
    ],chart:chart('左邊的 AKo 直接推，右邊跟注後，開池者的單挑權益',()=>pair(hundredTable,id=>percent(afterPush(id,'AKo').eq)),
      '每種對戰抽樣 25 萬次，平分算一半，忽略其他玩家棄牌的資訊。這是你推又被跟時的權益，不能拿右邊跟注需要的 45.43% 作比較。')},
    {title:'若你只加到 21bb，對手的選項多了',paragraphs:[
      '重新回到你面對 8bb 的決定。這次你加到 21bb。對方只要補 13bb，跟完底池 44.5bb，兩人各剩 79bb，翻牌是你先行動。',
      '他還可以加到 37bb 或直接推。拿 AKo 的時候，兩家都沒加到 37bb。LJ 有 94% 平跟、6% 推。CO 幾乎反過來，只有約 14.5% 平跟，約 85.5% 推。',
      '這次兩家都不需要棄掉 AKo。LJ 平跟比直接推多約 0.007bb，CO 則差約 0.001bb。比例很不一樣，兩個動作各自都很接近。'
    ],chart:chart('左邊只加到 21bb，右邊拿 AKo 選平跟的比例',()=>pair(hundredTable,id=>rate(reply(id),'C','AKo')),
      '前面看到的是對方拿 AKo 面對 100bb。現在他只要再補 13bb 就能看翻牌，跟注的門檻已經不同了。','call')},
    {title:'對手再推，還有多少 AKo？',paragraphs:[
      '回到你拿 A♠️K🔷 的視角。LJ 約 3.85 組 AKo 走到這裡，6% 推，約有 0.23 組。CO 約 5.22 組 AKo，約 85.5% 推，留下約 4.46 組。',
      '加上其他牌，LJ 這批全下約有 3.73 組，其中光是 AKs 就有兩組。CO 約有 8.66 組，AKo 已經占了一半以上。兩桌還各有一批 KK，第二桌更有一些 QQ。',
      '你已經加到 21bb，現在要補 79bb 爭 202.5bb，打平約要 39.01%。和剛才對方補 92bb 的門檻不同，連拿牌推的人都已經換邊。'
    ],chart:chart('左邊拿 AKo 加到 21bb，右邊有幾組 AKo 再推到 100bb？',()=>pair(hundredTable,id=>callFour(id,'AKo','RAI','AKo')),
      '這裡是會再推的加權組數，已扣掉你的 A 和 K。要決定最後的 79bb，仍得把所有跟你爭底池的牌算回來。',null,' 組')},
    {title:'換成 AA，想讓哪一批牌留下？',paragraphs:[
      '拿兩張 A，對方的 AKo 還有六組可以發。你直接推，LJ 的 AKo 不跟。改成 21bb，原本走到 8bb 的這批 AKo 都會留下，多半平跟，還可能直接推回來。',
      '對 CO，AKo 即使你推也會跟。CO 拿 AQo 遇到 100bb 每次都棄，遇到 21bb 每次都跟。你拿 AA 時，這批能一起看翻牌的 AQo 約有 1.89 組。',
      '兩桌的 AA 都選加到 21bb。保留對方拿較差的牌繼續投入的機會，兩次能留住的牌卻不一樣。'
    ],chart:chart('左邊改拿 AA，加到 21bb 比直接全下多賺多少？',()=>pair(hundredTable,id=>change(id,'AA',four(id),'RAI')),
      '兩桌都比直接推多賺至少 1.68bb。這是整段打法的差距，不能把所有收益都算在某一手 AKo 或 AQo 上。','raise','bb')}
  ],
  transfer:'你在 HJ 推 100bb，CO 拿 AKo 每次都跟注全下。若你改拿 QQ 推，能算他有幾組 AKo 跟嗎？',
  resolution:'約 8.94 組。QQ 沒有擋到任何 AKo，全部走到 8bb 的組合都在。剛才的 5.22 組只在你自己拿 AKo 時才適用。',
  rule:'遇到一連串加注，每一步都先說清楚你坐哪裡、已經投了多少、輪誰補到多少。拿同一手 AKo，推、跟注全下和跟小一點的加注是三個決定。'
};

const closing=['deep-79-UTG+1-LJ','deep-79-HJ-CO'];
const lastGain=hands=>closing.flatMap(id=>hands.map(h=>[hero(id)+' '+h,change(id,h)]));
const lastEquity=hands=>hundredTable.flatMap(id=>
  hands.map(h=>[hero(id)+' '+h,percent(versus(reply(id),h,'RAI').eq)]));

export const seventyNine={
  id:'deep-return-seventy-nine',title:'100bb 加到 21bb 再遇全下，TT、JJ 都跟，QQ 反而只跟三分之一？',
  focus:'AKo',holding:'AsKd',tags:['100bb','4bet','5bet jam','AKo','AKs','QQ','UTG+1','HJ'],
  nodeIds:[...closing,...hundredTable,...hundredTable.map(reply)],
  intro:'你在 UTG+1 拿 A♠️K🔷 開到 2.3bb，LJ 加到 8bb，後面都棄牌。你再加到 21bb，LJ 推滿 100bb。這一輪沒有其他人了，輪到你補最後的 79bb。',
  question:'同一手牌、同一個價格，換成 HJ 開池、CO 加到 8bb，等你加到 21bb 才推。你還會做一樣的決定嗎？',
  feedback:'UTG+1 拿 AKo 每次都棄，換到 HJ 每次都跟。兩家推的時候都有 AK 和 KK，卻有一批 AA 和 QQ 各自跑到不同的地方。',
  sections:[
    {title:'這一回是你補 79bb',paragraphs:[
      '上一個決定如果由你先推，對手只投了 8bb，輪到他補 92bb。現在你已經投了 21bb，對手推到 100bb，輪到你補 79bb。底池是 21bb 加 100bb、兩盲和前注，合計 123.5bb。',
      '補完是 202.5bb。你得分回 79bb，打平門檻約 39.01%。誰先開池不影響這個數字。',
      'UTG+1 拿 AKo 跟注比棄牌少約 4.49bb。換到 HJ，同樣跟注反而多約 9.67bb。兩次都離打平有一段距離。'
    ],chart:chart('加到 21bb 後再遇 100bb 全下，開池者的 AKo 補 79bb 相對棄牌的 EV',()=>lastGain(['AKo']),
      'UTG+1 面對 LJ，HJ 面對 CO。兩列都以已經投入 21bb 的當下做比較，沒有把原先的 21bb 再扣一次。','call','bb')},
    {title:'哪幾組 AKo 真的走到最後？',paragraphs:[
      'AKo 共有十二組。UTG+1 面對 LJ 的 8bb 時，拿 AKo 有 57.5% 直接推，35.5% 平跟，只有 7% 加到 21bb。十二組乘上 7%，只有 0.84 組能走到這次跟注。',
      '另一桌 HJ 面對 CO 的 8bb，AKo 有 45.5% 加到 21bb，帶來 5.46 組。另有 31.5% 已經直接全下，不會再面對要不要補 79bb 的決定。',
      '這樣就能分開兩件事。UTG+1 的 AKo 常自己先推。這次加到 21bb 再遇到對方全下，真的可以棄牌。'
    ],chart:chart('從開池者的十二組 AKo 中，有幾組選擇加到 21bb？',()=>closing.map(id=>[hero(id),nodes[id].hands.AKo.reach]),
      '這是自己先前行動留下的組數，未再乘上對手全下的比例。若要算整條路有多常發生，還需要知道對手如何回應。',null,' 組')},
    {title:'把兩位對手會推的牌攤開',paragraphs:[
      '先看 LJ。他拿 AKs 遇到 21bb 都推，AKo 只推 6%。你手上的 A♠️、K🔷 讓 AKs 只剩紅心和梅花兩組。AKo 還有七種花色，加上先前加到 8bb 和現在推的比例，只剩約 0.23 組。',
      '還有約 0.66 組 AA 和 0.84 組 KK 會推。QQ 呢？LJ 已加到 8bb 的 QQ 收到 21bb 後，全部補 13bb 平跟，沒有走到全下。',
      '換成 CO，AA 剛好全部平跟，QQ 卻有約 1.10 組推。再加上約 4.46 組 AKo、0.56 組 AKs 和 2.54 組 KK。這次你遇到一大批點數和自己相同的牌，還少了最怕的 AA。'
    ],chart:chart('開池者拿 A♠️K🔷，LJ 或 CO 有幾組這樣的牌推到 100bb？',()=>
      hundredTable.flatMap(id=>['AA','KK','QQ','AKs','AKo'].map(h=>[rival(id)+' '+h,callFour(id,'AKo','RAI',h)])),
      '每一列都已算進對手先加到 8bb、再遇 21bb 的行動比例。AA 或 QQ 是零組，只指這次推，並不表示他們拿不到這手牌。',null,' 組')},
    {title:'K🔷 改成 K♠️，同花多了什麼？',paragraphs:[
      '你有 A♠️K♠️，對手的 AKs 還有三組，AKo 有六組。對 LJ 這個常拿 AKs 推、很少拿 AKo 推的對手，原來兩組 AKs 變成三組，這一點也會改變權重。',
      '遇到 KK，你拿 AKo 估計只能分到約 30.11% 底池，AKs 則有 34.11%。遇到 AA，兩手約為 6.84% 和 12.17%。你多了用兩張底牌一起成花的機會。',
      '按推牌組數加權，對 LJ 的單挑權益從約 36.56% 升到 41.95%，跨過 39.01%。回到原解，UTG+1 拿 AKs 跟多約 6.46bb。對 CO，兩手都能跟，AKs 跟多約 14.76bb。'
    ],chart:chart('開池者各拿 AKo、AKs，面對對手最後全下的單挑權益',()=>lastEquity(['AKo','AKs']),
      '每種對戰抽樣 25 萬次，平分各半。沒把其他人先前的棄牌算進去，組數和比例也有取整。這是交叉檢查，實際收益用原解比較。')},
    {title:'為什麼會跟 TT，卻放掉一部分 QQ？',paragraphs:[
      '先把手牌改成 T♠️T🔷。第一桌 UTG+1 拿 TT 遇到最後的推，每次跟。JJ 也每次跟，QQ 卻只跟約 33.93%。',
      '翻開 EV。TT 補 79bb 多約 0.527bb，JJ 多約 0.319bb，QQ 則只多約 0.004bb。QQ 跟或棄都接近打平。這桌並沒有要你拿 QQ 犯下幾個盲的大錯。',
      '另一桌 HJ 的三手都跟，TT、JJ 各多約 2.2 到 2.3bb，QQ 則多約 5.13bb。值得回去看剛剛各自消失的那一種對子。'
    ],chart:chart('加到 21bb 的 TT、JJ、QQ 面對最後全下，跟注比棄牌多賺多少？',()=>lastGain(['TT','JJ','QQ']),
      'UTG+1 的 QQ 已經有約 1.68 組走到這裡，最後只跟約 0.57 組。這 0.57 組只算先加到 21bb、再跟注全下的 QQ，剩下的還有其他走法。','call','bb')},
    {title:'對 LJ，三手牌都在追同一批大對子',paragraphs:[
      'LJ 會推的只有 AA、KK 和兩種 AK。TT、JJ、QQ 都沒擋到它們，三手都遇到約 7.39 組。對 AKs 三手都有約 54% 權益，遇到 KK 時 TT 約有 19.00%，QQ 約有 17.99%。',
      '想一個 TT 能反超 KK 的例子。公共牌 9❤️8🔷7☘️6♠️2❤️，你拿 T♠️T🔷 能用一張 T 做到 T 高順。換成 Q♠️Q🔷，仍只有一對，對手的 KK 還在前面。如果對手不會拿 JJ、TT 推，手上的 Q 大兩級未必占得到便宜。',
      '換成 CO，他的 QQ 會推。你拿 TT 時面對約 1.10 組 QQ，拿 QQ 則只剩約 0.18 組，碰到也從落後變成平均各分一半。這一桌 QQ 的優勢才清楚。'
    ],chart:chart('TT、JJ、QQ 對兩家各自全下範圍的單挑權益',()=>lastEquity(['TT','JJ','QQ']),
      '第一桌三手都在 40% 左右，些微差距別只靠一個順子例子解釋。第二桌 QQ 除了能少遇到對手的 QQ，所有牌也都不必面對 AA。')},
    {title:'往下看到 99，算起來差一點最容易誤讀',paragraphs:[
      '你拿 99 對 LJ，單挑估計約 39.25%，只比打平門檻高約 0.24%。原解裡，跟注卻要少約 1.32bb，所以每次都棄掉 99。如果只靠抽樣和兩家單挑的估計決定是否跟注，這裡就會選錯。',
      '對 CO，原解的 99 跟注多約 0.033bb，約 99% 跟。看起來幾乎全跟，和棄牌的差距其實很小。對照 AKo，兩桌相反決定裡差距更值得記的是那一手。'
    ],chart:chart('開池者將 99 加到 21bb，最後補 79bb 相對棄牌的 EV',()=>lastGain(['99']),
      '兩桌都有 99 真的加到 21bb，分別約 0.48 組和 1.26 組。這次只比較它到達最後一步以後的選擇。','call','bb')}
  ],
  transfer:'朋友看到你拿 AKo 面對 LJ 推時棄牌，說你既然不願意打光，之前就不該自己推 100bb。這兩個決定衝突嗎？',
  resolution:'不衝突。你先推，LJ 原來加到 8bb 的 AKo 全部棄牌，還能打掉其他牌。你先加到 21bb，等他再推，已經沒有機會讓他棄牌，只能決定要不要跟 79bb 看攤牌。對手和價格都得重新算。',
  rule:'分開數你先前留了幾組，以及對手真的拿幾組再推。回應全下先算從現在要補的錢，再確認這一批對手裡，有沒有讓你的大對子真正占優勢的較小對子。'
};
