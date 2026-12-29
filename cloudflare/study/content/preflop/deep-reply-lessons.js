import {handFrequency} from '../../hand-classes.js';
import nodes from '../../data.js';
import {priceToContinue} from '../../approach-returns.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';

const prior=id=>nodes[id].parent;
const decisions=lines=>lines.flatMap(id=>[id,prior(id),prior(prior(id))]);
const byHand=(lines,hands,measure,label=id=>nodes[id].depth+'bb')=>
  hands.flatMap(h=>lines.map(id=>[label(id)+' '+h,measure(id,h)]));
const reach=(id,h)=>nodes[id].hands[h].reach;
const delta=(id,h)=>gap(id,h,'C','F');
const shove=(id,h)=>versus(prior(id),h,'RAI');
const weight=(group,h)=>+(group.kept.find(row=>row.name===h)?.w??0).toFixed(3);
const equity=(id,h,other)=>percent(shove(id,h).kept.find(row=>row.name===other).eq);

// A closed, heads-up chip-EV call returns the caller's share of the final pot.
// The preceding 3bet already includes a posted blind.
function shares(id,...hands){
  const n=nodes[id],{closed,cost,final}=priceToContinue(n);
  if(!closed||n.mode!=='ChipEV'||!n.actions.some(a=>a.code==='C'&&a.jam))throw Error(id);
  return [['打平',0],...hands.map(h=>[h,delta(id,h)])].map(([label,value])=>
    [n.depth+'bb '+label,percent((cost+value)/final)]);
}

const front=['d80-UTG-LJ-4jam','br-x-MTTGeneral-100.0-R2.3-F-R8-F-F-F-F-F-RAI'];
const bigAce=['AKo','AKs'];

const button=['br-x-MTTGeneral-60.0-F-F-F-R2.3-F-R7.5-F-F-RAI','d80-HJ-BTN-4jam','br-d100-HJ-BTN-2-R8-F-F-RAI'];
const lowPairs=['66','77'];
function rate(id,code,h){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return percent(h?handFrequency(h,n.hands[h])[i]:n.actions[i].freq);
}

const smaller=['d80-HJ-BTN-4','br-d100-HJ-BTN-2-R8-F-F-R21'];
const afterButtonJam='after100-HJ-BTN-jam-HJ';
const middlePairs=['JJ','TT','66'];
const fourth=id=>nodes[id].line[0].split('-').at(-1);
const third=id=>nodes[id].line[0].split('-').filter(a=>a.startsWith('R'))[1];

const later=['br-x-MTTGeneral-100.0-F-R2.3-F-R8-F-F-F-F-RAI','br-d100-UTG+1-CO-2-R8-F-F-F-RAI','br-d100-UTG+1-BTN-2-R8-F-F-RAI'];
const middle='br-d100-LJ-HJ-2-R8-F-F-F-F-RAI';
const nearby=[front[1],...later,middle];
const pairName=id=>nodes[prior(id)].actor+' 對 '+nodes[id].actor;

const small=['br-d35-LJ-SB-2-R8.3-F-RAI','br-d40-LJ-SB-2-R8.6-F-RAI','d50-LJ-SB-4jam'];
const queenAce=['AQo','AQs'];
const strong=['QQ','KK','AA','AKo','AKs'];

const big=['br-c35-BB-LJ-R8.8-RAI','br-c40-BB-LJ-R9.2-RAI','d50-LJ-BB-4jam'];
const bothBlinds=[small[1],big[1]];
const blindRows=value=>small.flatMap((sb,i)=>[sb,big[i]].map(id=>[nodes[id].depth+'bb '+nodes[id].actor,value(id)]));

const aceButton=['br-x-MTTGeneral-40.0-F-F-R2.3-F-F-R6.9-F-F-RAI','d50-LJ-BTN-4jam','br-d60-LJ-BTN-2-R7.5-F-F-RAI'];
const shortButton=['d50-LJ-BTN-4','br-d60-LJ-BTN-2-R7.5-F-F-R17'];

const actor=id=>nodes[id].actor;
const sixty=['br-d60-LJ-SB-2-R9.8-F-RAI','br-c60-BB-LJ-R10.3-RAI'];

const blindFour=['br-d60-LJ-SB-2-R9.8-F-R20','br-c60-BB-LJ-R10.3-R20.1'];
const highPairs=['QQ','JJ','KK','99'];

export const deepReplies=[
  {
    id:'deep-reply-ace-king',title:'UTG 推回來，LJ 的 AKo 到了 100bb 怎麼反而要棄牌？',focus:'AKo',holding:'AsKd',
    tags:['Chip EV','UTG','LJ','4bet','80bb','100bb'],nodeIds:decisions(front),
    intro:'80bb，UTG 開到 2.3bb，UTG+1 棄牌。你在 LJ 拿 A♠️K🔷 加到 8bb，後面都棄牌，UTG 推 80bb。這次你會跟注。下一桌換成 100bb，兩次加注的金額都一樣，UTG 也把籌碼全推了。',
    question:'假如有人告訴你，換到第二桌，AKo 攤牌平均能分到的比例還提高了一點。這次你也要跟注嗎？',
    feedback:'這次該棄牌。兩家各多放 20bb，最後的底池就多了 40bb。先算這兩桌各要分回多少才夠跟，再回頭找對手拿什麼推。',
    sections:[
      {title:'先前有多少 AKo 真的加到 8bb？',paragraphs:[
        '先回到你剛拿到牌的時候。80bb，面對 UTG 開池，AKo 約七成只跟 2.3bb。到了 100bb，平跟和加到 8bb 差不多各一半。兩桌的 AKo 在這兩個選項之間，EV 都相當接近。',
        '所以當你看到 100bb 的 AKo 全部棄牌，要先補上前半句。那是十二組裡先加到 8bb，後來又碰到 UTG 全下的那一批。選擇平跟開池的 AKo，就不會遇到這個 4bet 全下。',
      ],chart:chart('輪到 LJ 面對全下，先前加到 8bb 的 AK 有幾組？',()=>byHand(front,bigAce,reach),
        '按 LJ 自己先前的打法加權。AKs 四組全加，AKo 加注的組數隨著籌碼變深增加。這裡還沒乘上後面五家棄牌和 UTG 全下的機率。',null,' 組')},
      {title:'多出來的四十個大盲，有一半得自己出',paragraphs:[
        '80bb 時，底池已經有 90.5bb。兩家的 80bb 和 8bb 之外，還有兩盲和前注合計 2.5bb。補 72bb，最後分 162.5bb。只要能拿回 44.31% 就打平，平手也算各分一半。',
        '100bb 時，底池是 110.5bb，現在要補 92bb 去分 202.5bb，需要 45.43%。如果原本剛好打平，新增的 40bb 只拿回原來的 44.31%，就會少拿約 2.28bb。',
        '怎麼知道原解的 AKo 分回幾成？跟注就攤牌，沒有下一次下注。把這次補的金額加上跟注比棄牌多賺的金額，除以最後的底池，就能算出來。這裡算的是籌碼 EV。',
      ],chart:chart('LJ 跟注全下，打平需要的比例和實際分回的比例',()=>front.flatMap(id=>shares(id,...bigAce)),
        'AKo 從 44.69% 到 44.90%，只增加約 0.21%。打平門檻卻往上移了約 1.12%。AKs 在兩桌都還有餘裕。')},
      {title:'這個差距值得為它棄掉 AK 嗎？',paragraphs:[
        '拿第二桌算一次。AKo 跟注平均分回 90.925bb，不夠補上你現在要出的 92bb。先前的 8bb 不管跟棄都已經投入，現在跟注，平均比棄牌少賺 1.075bb。',
        '換成 A♠️K♠️，跟注比棄牌多賺 4.195bb。同樣拿到一張 A 和一張 K，光看自己擋住了幾組 AA 和 KK，解釋不了兩手差了 5.27bb。',
      ],chart:chart('同一桌換個花色，LJ 跟注全下比棄牌多賺多少？',()=>byHand(front,bigAce,delta),
        '先看正負，再看差額。80bb 的 AKo 雖然每次都跟注，平均只比棄牌多 0.615bb。','call','bb')},
      {title:'把 A♠️ 和 K🔷 拿走，UTG 的 AK 還剩哪幾組？',paragraphs:[
        '剩下三張 A 和三張 K，可以配成九組 AK。同花只剩紅心和梅花兩組，另七組不同花。KK 剩三組。AA 也剩三組，可是兩桌 UTG 拿 AA 都選擇 4bet 後保留籌碼，一組都沒直接推。',
        '100bb 那桌，UTG 拿 AKo 約 46% 會推，七組乘上 46% 得到 3.22 組。兩組 AKs 也有 37.5% 會推，再加 0.75 組。剩下就是約 1.29 組 KK。',
        '80bb 還沒有 AKs 推回來，KK 卻占了 1.05 除以 3.81，約 28%。100bb 的 KK 組數雖然增加，占比反而降到約 25%。兩桌你最不想看到的那手牌，到了第二桌反而比較少遇到。',
      ],chart:chart('固定 LJ 拿 AKo，UTG 直接推的牌',()=>byHand(front,['AKo','AKs','KK','QQ'],(id,h)=>weight(shove(id,'AKo'),h)),
        '按 UTG 先開池、再推的頻率估算，移除和你底牌重複的組合。圖裡的零只代表這個全下尺寸。100bb 的 AA 都加到 21bb。','jam',' 組')},
      {title:'換成同花，連最常遇到的 AKo 也能多贏一些',paragraphs:[
        '如果你拿 A♠️K♠️，UTG 仍有九組 AK，現在有三組同花、六組不同花。你沒能再多擋一組 KK，卻少了一組對手可能拿來推的 AKo。',
        '好處在攤牌。想像對手是 A❤️K☘️，最後發出 Q♠️8♠️3♠️7🔷2❤️。A♠️K🔷 只能和他平分，A♠️K♠️ 卻獨得整池。就算對手換成 K❤️K☘️，同樣這五張公共牌也能讓你從落後變成獨贏。',
      ],chart:chart('指定 UTG 的手牌，LJ 單挑平均分回幾成？',()=>['AKo','KK'].flatMap(other=>bigAce.map(h=>[h+' 對 '+other,equity(front[1],h,other)])),
        '這是各種合法花色和牌面合計的模擬結果。對最常遇到的 AKo 多約 2.5%，碰到 KK 還多約 4%。')},
      {title:'如果他從不拿 AKo 平跟 8bb 呢？',paragraphs:[
        '先別急著放寬。100bb 時 UTG 原本拿 AKo 約四成跟注，另有一部分加到 21bb。他不平跟了，也可能只把那些牌挪到 21bb，面對全下根本沒有差別。',
        '試試極端一點的打法，讓 UTG 拿到 AKo 每次都推，其他手牌不變。你拿 AKo 可分回約 46.96%，高過 45.43%。再把 AKo 還原，只讓 KK 每次都推，連你的 AKs 也只能分回約 44.07%。',
        '這裡把逐手頻率和模擬攤牌結果加在一起，沒有計入其他人棄掉什麼牌，也沒有重算雙方打法。原本 AKo 估出來約 44.77%，和剛才從行動 EV 算出的 44.90% 已有些微差距。界線附近以原解的跟棄差為準。',
      ],jamShift:{id:prior(front[1]),code:'RAI',hero:bigAce,hands:['AKo','KK','AA','AKs']}},
    ],
    rule:'先算還要補多少，再看對手願意拿哪些牌直接推。多一組 AKo 和多一組 KK，對自己的 AK 是兩個相反的消息。',
    transfer:'100bb 時，假如知道 UTG 拿 AA 絕不直接推，能把剛才棄掉的 AKo 放回跟注範圍嗎？',
    resolution:'還不夠。原解裡 UTG 拿 AA 每次都加到 21bb。就算他從不拿 AA 全下，你的 AKo 跟注仍比棄牌少賺 1.075bb。要讓跟注划算，還得有別的改變，例如 UTG 拿更多 AKo 直接推。',
  },
  {
    id:'deep-reply-sixes',title:'同樣加到 8bb，BTN 拿 66 為什麼更想跟注 100bb 的全下？',focus:'66',holding:'6s6c',
    tags:['Chip EV','HJ','BTN','4bet','口袋對','60bb','80bb','100bb'],
    nodeIds:decisions([button[1],button[2],button[0]]),focusByNode:Object.fromEntries(button.map(id=>[prior(id),'AKo'])),
    intro:'80bb，HJ 開到 2.3bb，CO 棄牌。你在 BTN 拿 6♠️6☘️ 加到 8bb，兩盲棄牌，HJ 推 80bb。這次你棄牌。現在兩人都換成 100bb，前面同樣開到 2.3bb、加到 8bb，HJ 又把剩下的籌碼全推了。',
    question:'這一次要補的錢更多，打平門檻也更高。66 怎麼反而有理由跟注？',
    feedback:'先把 HJ 會拿來推的牌攤開。兩桌都有 AKo，80bb 還有 JJ，100bb 換成 QQ。你拿 66 碰到哪一對都很難贏。真正值得算的是，十次裡有幾次會碰到對子。',
    sections:[
      {title:'在 BTN 拿 66，大部分時候都看不到這次全下',paragraphs:[
        '100bb，HJ 開池，你拿到 66 約有 86.5% 跟注。只有另外的 13.5% 加到 8bb，六組乘起來是 0.81 組。80bb 連一成都不到。兩桌都是跟注和加注的 EV 差不到 0.002bb。',
        '還得兩盲棄牌，HJ 也選擇推回來。輪到 HJ 面對 8bb 時，80bb 和 100bb 分別只約 1.42% 和 1.54% 直接推。你若常常拿著 66 在這裡煩惱，先回頭數一數自己有多常拿它 3bet。',
      ],chart:chart('BTN 面對 HJ 推回來，自己先加注的口袋對有幾組？',()=>byHand(button,lowPairs,reach),
        '補一桌 60bb 作比較。HJ 一樣開到 2.3bb，這次 BTN 加到 7.5bb。三桌的 66 加注都不到一組。',null,' 組')},
      {title:'從 60bb 走到 100bb，先看頻率會猜到什麼？',paragraphs:[
        '在 60bb 那桌，66 加到 7.5bb 遇到全下，九成以上會跟注。80bb 全部棄牌。再加深到 100bb，居然又回到每次都跟注。換成 77，80bb 也有三分之一左右會棄牌。',
        '這讓人懷疑是不是 80bb 特別不適合拿小對子跟注全下。問題是三桌的 HJ 並沒有拿同一批牌推。',
      ],chart:chart('BTN 已經 3bet，現在跟注 HJ 全下的頻率',()=>byHand(button,lowPairs,(id,h)=>rate(id,'C',h)),
        '先別把 60bb 當成跟注的把握很高。等一下再拆開，看看跟注和棄牌各值多少。','call')},
      {title:'對手從 JJ 換成 QQ，66 會怕多少？',paragraphs:[
        '80bb，HJ 開池後拿 AKo 約 31.5% 會推，十二組裡算作 3.78 組。JJ 有 22% 會推，六組算作 1.32 組。合計 5.10 組，裡面約四分之一是大對子。',
        '100bb 時 AKo 增加到 4.68 組，另有 0.99 組 QQ。你拿的兩張 6 不會擋到任何一手，直接拿 0.99 除以 5.67，對子只占約六分之一。',
        '單挑模擬裡，66 對 JJ 或 QQ 都只能分到約 19%，遇到 AKo 卻能分到約 55%。把其中一次的 JJ 換成 QQ，差不到 1%。若把那次的 JJ 換成 AKo，差了約 36%。',
      ],chart:chart('固定 BTN 拿 66，HJ 哪幾組牌直接推？',()=>byHand(button.slice(1),['AKo','JJ','QQ'],(id,h)=>weight(shove(id,'66'),h)),
        '兩桌的 AA 和 KK 都做非全下 4bet。這個條件一改，66 的對手就變了。','jam',' 組')},
      {title:'大對子占比最高的那桌，為什麼也常跟注？',paragraphs:[
        '60bb，HJ 推的約 16.39 組裡，光是 TT 和 JJ 合計就有約 6.05 組。可是把它們拿掉，也不能把剩下的全當成 AKo。',
        '仔細看，還有約 1.90 組 A4s、1.63 組 A5s。你拿 66 碰到這兩手，對手各自只有一張比 6 大的牌，你平均能分到約 65% 到 66%。此外，跟注只要補 52.5bb 去分 122.5bb。',
      ],chart:chart('BTN 拿 66，HJ 直接推的牌裡有幾成是更大的口袋對？',()=>button.map(id=>[nodes[id].depth+'bb',shareOf(shove(id,'66'),['TT','JJ','QQ'])]),
        '這三桌裡比 66 大而且會推的對子只有 TT、JJ 或 QQ。只有 60bb 還要另外數 A4s 和 A5s。')},
      {title:'自己算一次，80bb 怎麼算出來可以跟？',paragraphs:[
        '只拿 3.78 組 AKo 和 1.32 組 JJ，分別乘上 55% 和 18.96%，加起來再除以 5.10。你會得到 45.67%，看起來超過 72 除以 162.5 的 44.31%。',
        '可是原解的跟注 EV 比棄牌少 0.067bb。換算回來，跟注分到的是 71.933 除以 162.5，約 44.27%。這個例子光用兩手牌算加權平均，連要不要跟都會算反。',
        '簡算把其餘的牌當成隨機發出。這一局已有六家棄牌，如果他們更常放掉小牌，留給公共牌的 A 和 K 也可能多一點。這項簡算沒把六家各自的棄牌頻率算進去。逐手頻率和模擬也都有精度限制，不能把整段差距都算在棄牌上。',
      ],chart:chart('66 要分到多少才打平？用兩種方法算一次',()=>button.flatMap(id=>[
        ...shares(id,'66'),[nodes[id].depth+'bb 簡算',percent(shove(id,'66').eq)],
      ]),'每桌第二列從原解的跟棄差回推，第三列才是逐手單挑的估算。先用估算了解方向，碰到打平邊界要回去看原解。')},
      {title:'真正值得記住的是哪一次跟注？',paragraphs:[
        '60bb 的 66 跟注九成多，EV 卻比棄牌低 0.013bb。80bb 拿 66 每次都棄牌，跟注也只比棄牌少賺 0.067bb。看 77 更明顯，80bb 混合跟注，跟棄差只有 0.015bb。這種小差距不適合拿來要求自己精準配出某個頻率。',
        '100bb 則不一樣。66 和 77 跟注都多賺 3.7bb 以上。要是你確定對手的全下主要是 AKo，看到深籌碼就把這兩手都棄了，代價會比前面兩個決定大得多。',
      ],chart:chart('跟注 HJ 全下，相對於此刻棄牌的籌碼 EV',()=>byHand(button,lowPairs,delta),
        '100bb 也別一路往下推到 55。回到最初的決定，這桌 BTN 的 55 全部跟注開池，沒有先加到 8bb 再面對全下。','call','bb')},
      {title:'如果他拿 AA 也有五分之一直接推？',paragraphs:[
        '回到 100bb。把 AA 的全下頻率調到 20%，等於讓 HJ 多推 1.2 組 AA，比原本的 QQ 還多。簡算下 66 的攤牌權益從約 48.79% 降到 43.68%，連打平的 45.43% 都不到。',
        '你不必猜中他的 AA 究竟推幾成。實戰先留意，他拿最大幾對時會不會照樣加到 21bb，還是經常一次推完。這比記熟 80bb 的 77 該混多少跟注更有用。',
      ],jamShift:{id:prior(button[2]),code:'RAI',hero:lowPairs,hands:['AA','AKo','QQ']}},
    ],
    rule:'面對少見的 4bet 全下，先數小對子能領先的高牌占多少，再檢查更大的對子有沒有留在另一個尺寸。',
    transfer:'100bb 這桌，若對手的 QQ 照舊，AA 和 KK 也都沒有推，只把 AKo 的全下頻率從 39% 減到 20%，還能放心跟注嗎？',
    resolution:'不太放心。AKo 從 4.68 組減到 2.4 組，QQ 在這批全下裡的占比上升到約 29%。66 簡算只分回 44.61%。對手不必多推一組強牌，少推一部分 AKo 就能讓你很難跟。',
  },
  {
    id:'deep-reply-jacks',title:'HJ 只加到 20.7bb，BTN 拿 JJ 要不要自己推？',focus:'JJ',holding:'JhJs',
    tags:['Chip EV','BTN','HJ','4bet','5bet','口袋對','80bb','100bb','JJ','TT','AQo'],
    nodeIds:[...smaller,...decisions(button.slice(1)),afterButtonJam],focusByNode:{[afterButtonJam]:'TT'},
    intro:'80bb，前面棄到 HJ 開到 2.3bb。CO 棄牌，你在 BTN 拿 J❤️J♠️ 加到 8bb，兩盲棄牌，HJ 加到 20.7bb。你可以補 12.7bb 看翻牌，也可以再加一次，推 80bb。',
    question:'如果 HJ 直接推，你拿 JJ 每次都願意跟注。假如他只加到 20.7bb，換你主動推 80bb，有什麼差別？',
    feedback:'跟注全下時，對手已經不能改主意。這次輪到你推，HJ 可以把一些你想遇到的牌棄掉。更重要的是，HJ 拿 AA 和 KK 會加到 20.7bb，剛才直接推的那一批裡，這兩手都沒有。',
    sections:[
      {title:'碰到 HJ 的 4bet，通常輪到你決定要不要推',paragraphs:[
        '先看兩人都還沒攤牌時你最常遇到的選項。HJ 面對 8bb，約 18% 加到 20.7bb，直接推 80bb 只有約 1.4%。光看這兩種 4bet，前者大約是後者的十三倍。',
        '再加一桌 100bb，前兩次加注都不變。這桌 HJ 把 4bet 略調成 21bb，約 17% 會用這個尺寸，直接推仍然不到 2%。所以你拿 JJ 碰到 4bet，最值得多練的是怎麼打這兩個較小的尺寸。',
      ],chart:chart('HJ 面對 BTN 加到 8bb，用兩種尺寸再加注的頻率',()=>smaller.flatMap(id=>[
        [nodes[id].depth+'bb 加到 '+fourth(id).slice(1)+'bb',rate(prior(id),fourth(id))],
        [nodes[id].depth+'bb 推',rate(prior(id),'RAI')],
      ]),'分母是 HJ 開池後遇到這次 3bet 的全部牌，還有平跟和棄牌。這裡還沒有指定 BTN 拿 JJ。',['raise','jam','raise','jam'])},
      {title:'只差 0.3bb 的加注，JJ 卻從七成推變成一成推',paragraphs:[
        '80bb，你跟注後有 59.3bb 去打 43.9bb 的底池。100bb 這桌，跟注後有 79bb 去打 44.5bb。底池大小沒差多少，真正改變的是兩人還可以拿來下注的籌碼。',
        '如果現在就推，80bb 這桌你要多放 72bb，對手還要補 59.3bb。100bb 這桌則要多放 92bb，對手還要補 79bb。就算 HJ 兩次都棄牌，你能立刻拿下的底池也只從 31.2bb 多到 31.5bb。',
      ],chart:chart('HJ 加到約 21bb 之後，BTN 用哪一對直接推？',()=>byHand(smaller,middlePairs,(id,h)=>rate(id,'RAI',h)),
        '100bb 的 JJ 約 90% 平跟、9.5% 推。剩下約 0.5% 加到 37bb。66 則兩桌都平跟。','jam')},
      {title:'如果只學一種打法，哪個錯誤比較嚴重？',paragraphs:[
        '先把每一手的平跟當作比較基準。80bb 的 JJ，推只比平跟多 0.003bb。100bb 改成平跟多 0.002bb。兩次都是求解和顯示精度就可能影響排序的差距。',
        '把對子降一級到 TT。80bb 時推和平跟也只差 0.002bb。100bb 時推比平跟少 1.973bb。66 兩次都更想平跟，推要少賺兩個半大盲以上。',
      ],chart:chart('BTN 自己推，相對於跟注到 20.7bb 或 21bb 的 EV',()=>byHand(smaller,middlePairs,(id,h)=>gap(id,h,'RAI','C')),
        '正數才是推比較好。要把 100bb 的 JJ 和 TT 一起簡化，這兩手都平跟，代價遠小於兩手都推。這只比較對手維持原本打法時的結果。','jam','bb')},
      {title:'哪些牌平跟就能留下？',paragraphs:[
        '換到 100bb 那桌，你拿 J❤️J♠️。HJ 用來加到 21bb 的牌，扣完兩張 J，大約還有 59 組。其中有 7.68 組 AQo、5.88 組 AKo，還有 2.52 組 TT。',
        '別忘了擋到的 AJo。原本十二組，現在只剩六組，按 HJ 的加注頻率只剩約 1.71 組。它是你很想遇到的高牌，因為就算翻牌來一張 J 幫他配對，你卻有三條。',
        '你平跟，這些牌都會和你看翻牌。你推，希望 AQo 棄牌，放掉對 JJ 約 43% 的權益。至於只有約 18% 權益的 TT，你希望他跟到底。先記住這兩手，等一下換到 HJ 的位置，看看兩件事會不會一起發生。',
      ],chart:chart('BTN 拿 JJ，HJ 會拿哪些牌加到 20.7bb 或 21bb？',()=>byHand(smaller,['AKo','AQo','AJo','TT'],(id,h)=>weight(versus(prior(id),'JJ',fourth(id)),h)),
        '只列四種對局，按 HJ 的開池和加注頻率估算。兩桌還各有六組 AA 和六組 KK。','raise',' 組')},
      {title:'如果平跟，還有多少籌碼要打？',paragraphs:[
        '100bb 那桌，你跟注翻牌前的 4bet 只要再補 13bb。這時拿 13 除以 44.5，約 29.2%，只能回答「若後面都過牌到攤牌，至少要分回幾成」。現在兩人都還有 79bb，這個假設影響很大。',
        '改看原解把後面打法也算進去的 EV。JJ 平跟比此刻棄牌多賺 7.793bb。TT 和 66 往下掉，仍分別多賺 4.819 和 1.661bb。若你拿 66 擔心一推就只剩大對子願意跟，還有平跟這個選項。',
      ],chart:chart('BTN 跟到 20.7bb 或 21bb，比棄牌多賺多少？',()=>byHand(smaller,middlePairs,delta),
        '三手都值得跟，不代表後面都能一路跟到攤牌。你有位置，還能在後面幾輪決定要不要繼續投入。','call','bb')},
      {title:'如果 HJ 直接推，哪一對最在乎他把 JJ 換成 QQ？',paragraphs:[
        '80bb，HJ 全下是 AKo 和 JJ。你拿 TT 時，他仍有六種 JJ 可以選，JJ 按 22% 的全下頻率算作 1.32 組。你也拿 JJ 時，他只剩 J🔷J☘️，按相同頻率只有 0.22 組。碰上這唯一一組，兩人各有一半權益，多數平分，偶爾有人靠花色獨贏。',
        '到了 100bb，HJ 改拿 AKo 和 QQ 推。你手裡的兩張 J 一組 QQ 也擋不到。對 TT 來說，原先就落後於 JJ，換成 QQ 還是落後。你拿 JJ，原本對上 JJ 勝負機會相同，現在遇到 QQ 卻要從後面追。',
      ],chart:chart('改成 HJ 直接推，BTN 跟注全下比棄牌多賺多少？',()=>byHand(button.slice(1),middlePairs,delta),
        '80bb 時 JJ 比 TT 多賺約 14.58bb。100bb 只差約 0.80bb。對手的 AKo 和對子比例也變了，不能把差額全部歸給換了一對牌。','call','bb')},
      {title:'換你坐 HJ，加到 21bb 遇到 BTN 推，TT 真的會跟嗎？',paragraphs:[
        '回到每人 100bb。你在 HJ 開到 2.3bb，BTN 加到 8bb，你再加到 21bb，他推 100bb。眼前有 123.5bb，你要補 79bb 爭 202.5bb，打平需要約 39.01%。先不指定 BTN 的底牌。原解裡，你會把 7.68 組 AQo 和 3.42 組 AJo 都棄掉，2.52 組 TT 卻每次都跟。',
        '怎麼會願意拿 TT 跟？你看不到 BTN 的 J❤️J♠️。這次他把 AA 留在平跟，推的牌有約 8.06 組 AKo、0.96 組 AKs，兩種 AK 合計比 KK、QQ、JJ 加起來的約 6.23 組還多。TT 遇到 AK 還是稍占上風，AQo 和 AJo 遇到 AK 卻都輸踢腳。',
        '拿 TT 跟注的 EV 是 2.588bb，扣掉棄牌的 0.033bb，多賺 2.555bb，換算約能分回 40.27%。再往下，99 只多賺 0.289bb，88 跟注反而少賺 0.009bb。88 仍有約 14% 跟注，這麼小的差距可能受求解精度影響。'
      ],chart:chart('100bb，HJ 已加到 21bb，再跟 79bb 比棄牌多賺多少？',()=>
        ['88','99','TT','AJo','AQo','AKo'].map(h=>[h,delta(afterButtonJam,h)]),
        '跟棄是 HJ 面對 BTN 所有推牌的決定。HJ 拿 TT 對上指定的 JJ 只有約 18% 權益，對整段範圍卻夠跟。','call','bb')},
      {title:'回到 BTN，拿 TT 推，讓 HJ 多棄幾組 AJo 值多少？',paragraphs:[
        '你拿 J❤️J♠️ 推，HJ 會棄的 AJo 從 3.42 組減到 1.71 組。拿 TT，這些 AJo 都在。把其餘牌一起放回來，估計 HJ 的棄牌率只從約 49.57% 升到 49.98%。每次 HJ 棄牌你就贏 31.5bb。這 0.41% 的差距，平均只替 TT 多賺約 0.13bb。',
        '真正拉開差距的是 HJ 願意跟的牌。你拿 JJ，他的 2.52 組 TT 一組都沒少，JJ 卻從 2.46 組減到 0.41 組。假設你改拿 TT 推，對手的 TT 只剩 0.42 組，而且碰上也多半平分。這次他有完整 2.46 組 JJ 壓住你。',
        '只用兩家的底牌和跟注比例估算，被跟注時 JJ 有約 39% 權益，TT 只剩約 34%。兩者相差約 5.12%，放在 202.5bb 的底池，每次被跟就差了約 10bb。再回頭看原解，同樣對 21bb 推，JJ 比棄牌多賺 7.791bb，TT 多賺 2.846bb。真正要不要推，還得各自和平跟比。'
      ],chart:chart('BTN 拿 JJ 或 TT 推，HJ 棄牌的機率和被跟後的權益',()=>
        ['JJ','TT'].flatMap(h=>[[h+' 讓 HJ 棄',percent(versus(afterButtonJam,h,'F').share)],
          [h+' 被跟權益',percent(versus(afterButtonJam,h,'C').eq)]]),
        '原解 BTN 拿 TT 每次都平跟。這裡假設改推，沿用 HJ 原本的回應，沒有重建其他六家棄牌。每手第一列看所有面對推的牌，第二列只看願意跟的牌。',['fold',null,'fold',null])},
    ],
    rule:'面對還有籌碼的 4bet，先把平跟列為推的比較對象。對手直接全下，才改算跟注和棄牌的差距。',
    transfer:'100bb，拿 TT 面對 21bb，推比平跟少 1.973bb。如果只能推或棄，你會選哪一個？',
    resolution:'在對手維持原本回應的假設下，推仍比棄牌多賺 2.846bb。因為平跟本來就比棄牌多 4.819bb。真正可以平跟時，沒有理由主動放棄那 1.973bb。',
  },
  {
    id:'deep-reply-next-seat',title:'UTG+1 推 100bb，為什麼拿 AKo 在 HJ 每次都棄牌，到 CO 卻跟九成？',focus:'AKo',holding:'AcKh',
    tags:['Chip EV','UTG+1','HJ','CO','BTN','4bet','100bb'],
    nodeIds:decisions([later[1],later[0],later[2],front[1],middle]),
    intro:'100bb，UTG 棄牌，UTG+1 開到 2.3bb，LJ 和 HJ 都棄牌。你在 CO 拿 A☘️K❤️ 加到 8bb，後面都棄牌，UTG+1 推 100bb。這裡 AKo 約 93% 跟注。若你換到 HJ 加到 8bb，卻是每次都棄牌。',
    question:'一個座位真的能讓 AKo 從很難跟變成明顯該跟嗎？',
    feedback:'先把座位遮住。兩桌都要再補 92bb 去分 202.5bb，CO 跟注比棄牌少賺 0.006bb，HJ 少賺 0.074bb。兩個答案都在打平附近。現在再把座位放回來，找找看為什麼對手明明推得更少，你卻還跟得下去。',
    sections:[
      {title:'換到最後一個有位置的人，會更常跟嗎？',paragraphs:[
        '固定 UTG+1 開池，分別讓 HJ、CO、BTN 加到 8bb，其他人都棄牌。面對全下，AKo 從 HJ 到 CO 跟注頻率大增，到了 BTN 又掉到約 78%。',
        '先核對是哪幾組牌。三個位置剛拿到 AKo，大致都有一半先跟注開池。各自走到最後再面對全下的 AKo，約有 5.52、5.16 和 5.11 組。CO 的九成多跟注，是針對那 5.16 組。',
      ],chart:chart('UTG+1 面對 8bb 推回來，哪個位置的 AKo 最常跟注？',()=>later.map(id=>[nodes[id].actor,rate(id,'C','AKo')]),
        '三個位置在翻後都有位置優勢，但這一手跟注就攤牌，已經沒有機會靠最後行動多贏一輪下注。','call')},
      {title:'把九成三的跟注簡化成每次都跟，會多花多少？',paragraphs:[
        'CO 跟注只比棄牌少 0.006bb。原本就有約 93% 會跟，若只把剩下約 7% 也換成跟注，這個決定平均少賺約 0.0004bb。把全部跟注改成棄牌，照畫面上的 EV 算，也只多約 0.0056bb。',
        '這些小數是用來看量級的。原解只顯示到一定精度，求解也未必已經完全收斂，不能因此篤定全部棄牌比較好。換成 AKs 就不必為這麼小的差距煩惱。三個位置跟注都多賺 4.5bb 以上。',
      ],chart:chart('相對於棄牌，每次選擇跟注全下的 EV',()=>byHand(later,bigAce,delta,id=>nodes[id].actor),
        '圖上比較每次跟注和每次棄牌的差額。只改掉其中一部分決定，還要再乘上那一部分的頻率。','call','bb')},
      {title:'UTG+1 面對愈後面的位置，推得愈少',paragraphs:[
        '同樣是先開到 2.3bb，面對 HJ 加注，UTG+1 大約 3.36% 推回去。面對 BTN 只推約 2.51%。少推的那些牌都改成棄牌了嗎？再看 UTG+1 的跟注和棄牌比例。',
        'UTG+1 對 HJ 約 33% 棄牌、50% 跟注。對 BTN 只約 28% 棄牌，跟注反而升到約 55%。少推的同時還少棄，更多牌留到翻牌，另有約一成四加到 21bb。',
      ],chart:chart('誰加到 8bb 時，UTG+1 最常直接推？',()=>later.map(id=>['對 '+nodes[id].actor,rate(prior(id),'RAI')]),
        'UTG+1 開到 2.3bb，你加到 8bb，其他人都棄牌。圖上算的是這時輪回 UTG+1，他有多常推。下一張才扣掉你手上的 A 和 K，看他拿什麼推。','jam')},
      {title:'對手少推一組 AKo，為什麼你還是能跟？',paragraphs:[
        '你拿 AKo，UTG+1 對 HJ 會推約 3.61 組 AKo，對 BTN 只推約 2.70 組。這是你最常平分底池的一手，少遇到它當然可惜。',
        '再數 KK。兩個位置分別約 1.19 和 0.87 組。換句話說，對上 HJ 時大約每三組 AKo 配一組 KK，換到 BTN 幾乎也是一樣的比例。AA 在 CO、BTN 兩桌各只有約 0.015 組，算進去也很少。',
      ],chart:chart('固定你拿 AKo，UTG+1 推回來的組合數',()=>byHand(later,['AKo','KK','AA'],(id,h)=>weight(shove(id,'AKo'),h),id=>'對 '+nodes[id].actor),
        '對 CO 和 BTN，UTG+1 只拿 AA、KK 和 AKo 全下。拿到 AA 時約 0.5% 會推，扣掉你手上的 A 剩三組，三乘 0.5% 就是圖上的 0.015 組。','jam',' 組')},
      {title:'讓開池的人也換座位',paragraphs:[
        '先看第一桌，UTG 開池、LJ 加到 8bb。你拿 AKo，UTG 推牌裡和你同樣拿 AKo 的只占約六成，因為他還會推一些 AKs。剛才 UTG+1 的三桌，這個比例都在約 75%。',
        '再換成 LJ 開、HJ 加。你在 HJ 拿走一張 A 和一張 K，LJ 的 KK 約剩 1.16 組，跟 UTG+1 對 HJ 的 1.19 組很近。這回 AKo 卻多到約 4.38 組，占全下的 79%。',
      ],chart:chart('指定 3bet 的人拿 AKo，開池方推牌裡有幾成也是 AKo？',()=>nearby.map(id=>[pairName(id),shareOf(shove(id,'AKo'),['AKo'])]),
        '每列先寫開池位置，再寫加到 8bb 的位置。例如 UTG+1 對 CO，AKo 占全下的 2.94 ÷（2.94 ＋ 0.945 ＋ 0.015）≈ 75.38%。五桌都按兩家底牌逐手估算，未依其他家棄牌調整。')},
      {title:'這五桌，哪兩桌比較值得分開練？',paragraphs:[
        '固定價格看跟棄差。UTG 開、LJ 加，跟注少賺 1.075bb。另一端是 LJ 開、HJ 加，跟注多賺 1.416bb。這兩題的差距已經超過兩個大盲。',
        '回到你坐 HJ 的兩桌。面對你加到 8bb，UTG+1 推回來的頻率約 3.36%，LJ 推約 3.39%，幾乎沒有差別。現在卻很容易說出來，為什麼你更願意跟注 LJ 的全下。',
      ],chart:chart('100bb 都補 92bb，拿 AKo 跟注全下相對於棄牌',()=>nearby.map(id=>[pairName(id),delta(id,'AKo')]),
        '越靠近中間的三列，越不適合單看跟注頻率。換了開池的人，必須重新數那幾組 KK 和 AK。','call','bb')},
      {title:'如果 LJ 偶爾拿 AA 推呢？',paragraphs:[
        '先把 LJ 拿 AA 的全下頻率從零調到 5%。你手上的 A 擋掉一半，仍會多出 0.15 組 AA。這是拿到 AA 的二十次裡推一次，並非二十次全下就有一次 AA。',
        '這個假設下，AKo 簡算從約 45.85% 降到 44.82%，AKs 還有約 47.09%。若你觀察到他會把部分 AA 放進全下，值得優先重看 AKo。不要拿這個簡算去猜究竟哪一個小數點會讓原解改成棄牌。',
      ],jamShift:{id:prior(middle),code:'RAI',hero:bigAce,hands:['AA','AKo','KK']}},
    ],
    rule:'價格相同，先看跟棄差有沒有大到值得分開練。對手推得少，還要看哪些牌一起變少了。',
    transfer:'若只知道某人面對 8bb 的 3bet 有約 3.4% 會推，夠不夠判斷你的 AKo 能不能跟注？',
    resolution:'還差他用哪些牌推。UTG+1 和 LJ 對 HJ 的全下頻率幾乎一樣，HJ 拿 AKo 的跟棄差卻相差 1.49bb。',
  },
  {
    id:'deep-reply-small-aq',title:'LJ 推回來，小盲的 AQo 怎麼從多賺 2bb 變成少賺 2bb？',focus:'AQo',holding:'AsQd',
    tags:['Chip EV','LJ','SB','4bet','35bb','40bb','50bb'],nodeIds:decisions([small[1],small[2],small[0]]),
    intro:'40bb，前面棄到 LJ 開到 2.3bb。一路棄到小盲，你拿 A♠️Q🔷 加到 8.6bb。大盲棄牌，LJ 推 40bb。你再補 31.4bb，平均比棄牌多賺 2.046bb。換成 50bb，你先加到 9.2bb，面對全下卻要棄牌。',
    question:'再補的錢變多，單靠這個理由，就能把一手原本賺兩個大盲的跟注變成棄牌嗎？',
    feedback:'算一次就知道。如果換到 50bb 還能分回原本那麼多的比例，你依然值得跟注。要找到消失的那幾個大盲，得去看 LJ 把哪些牌改成平跟你的 3bet。',
    sections:[
      {title:'小盲先加注時，AQo 和 AQs 走的方向相反',paragraphs:[
        '先回到 40bb，LJ 剛開池。小盲拿 AQo 約 38% 加到 8.6bb，還有約 45% 直接推 40bb，剩下平跟。三個打法的 EV 只差約 0.001bb。換到 50bb，AQo 已經有約 92% 會加到 9.2bb，其他平跟。',
        'AQs 反過來。40bb 四組都加到 8.6bb，50bb 只剩約 16% 加到 9.2bb。其餘約 84% 平跟。這桌你加注後再碰到 LJ 全下，輪到你判斷的 AQ 多半是不同花。',
      ],chart:chart('小盲面對全下，兩種 AQ 各自先加注了幾組？',()=>byHand(small,queenAce,reach),
        '再往前放一桌 35bb。這桌 LJ 開到 2.2bb，小盲加到 8.3bb，大盲棄牌。三桌都只看先加注、自己還留著籌碼的部分。',null,' 組')},
      {title:'把小盲那半個大盲算在哪裡？',paragraphs:[
        '你已經加到 8.6bb，裡面包含小盲原先放的 0.5bb。LJ 推 40bb，大盲雖然棄牌，原本的 1bb 和前注 1bb 還在。底池合計 50.6bb，你再補 31.4bb，最後一共 82bb。',
        '50bb 那桌，底池已經有 61.2bb，還要補 40.8bb，最後是 102bb。打平要 40%。把剛才 40bb 那桌的攤牌權益 40.79% 搬過來試算，102bb 乘上 40.79%，再扣 40.8bb，還能多賺約 0.8bb。',
        '從 50bb 跟注和棄牌的 EV 差回推，AQo 卻只能分回約 37.96%，比剛才假定的少了約 2.83%。這一池有 102bb，少拿這麼一點就差了約 2.88bb。',
      ],chart:chart('打平需要的比例，和兩種 AQ 跟注全下分回的比例',()=>small.flatMap(id=>shares(id,...queenAce)),
        '每個碼量的後兩列都用跟注和棄牌的 EV 差回推，平手算各分一半。35bb 到 50bb，打平門檻往上走，兩種 AQ 能分回來的比例卻一起往下掉。')},
      {title:'找一手你很想跟他平分的牌',paragraphs:[
        '你拿 A♠️Q🔷，對手的 AQ 剩九種花色搭配。紅心和梅花各能湊出一組同花，另七組不同花。40bb 時，LJ 拿 AQo 面對你的 8.6bb，約 59% 再推。這樣就有約 4.13 組能跟你平均分一半。',
        '到 50bb，LJ 把 AQo 全部拿去平跟 9.2bb。你很希望遇到的四組多 AQo 從全下裡消失。再看能用踢腳壓住 AQo 的 AKo，三張 A 各自搭三張不同花的 K，九組還是每次都推。',
        '倒是 KQs 幫了你一點忙。40bb 的 KQs 都平跟，50bb 有約 58% 推回來。扣掉你手上的 Q，剩三組乘上 58.2%，約有 1.75 組可遇到。你對 KQs 平均能分回約七成。',
      ],chart:chart('小盲固定拿 AQo，LJ 推牌裡的三種高牌',()=>byHand(small,['AQo','AKo','KQs'],(id,h)=>weight(shove(id,'AQo'),h)),
        '這裡算的是 LJ 先開池再全下的加權組數，已扣掉小盲的 A 和 Q。AQo、KQs 在不同碼量有不同去處，不能把所有高牌合併算。','jam',' 組')},
      {title:'KK 明明變少了，為什麼還更難跟？',paragraphs:[
        '40bb 到 50bb，LJ 的 KK 從約 1.89 組減到 0.60 組，AKs 也少了大約一組。把 QQ 以上和 AK 加在一起，從約 16.9 組降到 14.6 組。這些都是你不想遇到的牌，照理說該輕鬆一點。',
        '再算一次 LJ 總共會拿多少組牌推。扣掉你的 AQo，40bb 還有約 37 組，50bb 卻剩不到 25 組。除了前面提到的 AQo，原本會推的 99、TT、QJs 和 KJs 也都不推了。',
        '所以你遇到全下時，碰上 QQ 以上或 AK 的機會反而從約四成半增加到將近六成。判斷 AQo 能不能跟，除了數對手少推了幾組強牌，還要數你能打贏的牌少了幾組。',
      ],chart:chart('指定小盲拿 AQo，LJ 全下裡有幾成是 QQ 以上或 AK？',()=>small.map(id=>[nodes[id].depth+'bb',shareOf(shove(id,'AQo'),strong)]),
        '以你能贏踢腳的 A8s 為例。你拿走一張 A，剩三組。35bb，LJ 拿 A8s 有 46% 會推，算 1.38 組。40bb 降到 32%，只剩 0.96 組。50bb 就一組都不推了。圖中未計入其他玩家棄牌的影響。')},
      {title:'到了 50bb，換成同花能多賺多少？',paragraphs:[
        '把手上的 Q🔷 換成 Q♠️。LJ 仍有九組不同花 AK，仍能拿三組 KQs 決定要不要推。至於會隨你的花色改變組數的 AQ，這桌 LJ 拿 AQs 和 AQo 都只平跟。',
        '所以這次很好比較。對手推的牌型和組數幾乎不動，你卻多了同花的機會。原解從 AQo 分回約 37.96% 到 AQs 分回約 41.22%，一來一回就差了 3.322bb。',
      ],chart:chart('小盲跟注全下，相對於當下棄牌的 EV',()=>byHand(small,queenAce,delta),
        '50bb 的 AQo 全部棄牌，AQs 全部跟注。AQs 這個結論只用在先前有加到 9.2bb 的約 0.65 組。','call','bb')},
      {title:'假如他不願意拿 KQs 推呢？',paragraphs:[
        '先固定 50bb，只把 LJ 拿 KQs 全下的頻率降到零。就拿原本會推的那 1.75 組改成平跟，其他手牌都不動。AQs 單挑試算從 40.91% 降到 38.58%，原來多出來的一點空間已經消失。',
        '再換一個方向。把 KQs 還原，讓 LJ 拿 AQo 和 40bb 時一樣有 59% 會推。你拿 AQo，簡算從 37.58% 升到約 39.36%。光把那四組多 AQo 放回來，仍未過 40%。',
        '兩次都只改一手牌，沒有重算其他人的策略。調整前的兩個估算都比原解低約 0.3% 到 0.4%。這樣算能看出哪些牌影響比較大，別拿它訂出精確的跟注門檻。',
      ],jamShift:{id:prior(small[2]),code:'RAI',hero:queenAce,hands:['KQs','AQo','A5s','AKs']}},
    ],
    rule:'小盲先加得更多，不保證更容易跟注全下。算完還缺多少，記得看對手有多少你能領先或平分的牌改去平跟。',
    transfer:'你拿 AQo 碰到 LJ 推 50bb，朋友提醒你，這個人拿 AA 經常只平跟 3bet。這一點足以讓你跟注嗎？',
    resolution:'原解裡 AA 本來就全部平跟 9.2bb。真正麻煩的是九組 AKo 都會推，七組 AQo 卻全都留下來看翻牌。只知道 AA 常平跟，還不夠把 AQo 放回跟注範圍。',
  },
  {
    id:'deep-reply-big-aq',title:'40bb 同樣拿 AQo，大盲補得比較少，為什麼更常棄牌？',focus:'AQo',holding:'AdQc',
    tags:['Chip EV','BB','SB','LJ','4bet','35bb','40bb','50bb'],
    nodeIds:decisions([big[1],small[1],big[0],small[0],big[2],small[2]]),
    intro:'40bb，LJ 開到 2.3bb，其他人都棄牌。你在大盲拿 A🔷Q☘️ 加到 9.2bb，LJ 全下。你只要再補 30.8bb。換到小盲，同樣拿 AQo，加到 8.6bb 之後遇到全下，還得多補 0.6bb。',
    question:'小盲這樣都能跟注全下，大盲的價格更好，跟起來應該更輕鬆吧？',
    feedback:'輪到大盲，跟注和棄牌的 EV 居然一樣。兩次都是 LJ 推 40bb，他看到的卻是兩種不同的 3bet，願意推回來的牌也變了。',
    sections:[
      {title:'同樣拿 AQo，哪個盲位更常平跟開池？',paragraphs:[
        'LJ 開池，你在大盲只要補 1.3bb 就能看翻牌。換到小盲要補 1.8bb，後面的大盲還能跟注或再加。兩個位置先跟注開池的條件差很多。',
        '大盲拿 AQo 約六成平跟，小盲只有約一成七。可是如果只看加到 9.2bb 或 8.6bb 的頻率，兩邊居然都接近四成。差別主要在小盲另外有約 45% 直接推，大盲直接推只有 4%。',
        '你現在要判斷的，是加注後還留著籌碼的那批 AQo。小盲約 4.56 組，大盲約 4.39 組。以小盲為例，AQo 有十二種花色搭配，原解在他第一次行動時列出的加權組數約 12.06 組，乘上加到 8.6bb 的 37.81%，就是這 4.56 組。直接推的那些牌不會再遇到這次決定。',
      ],chart:chart('40bb，兩個盲位拿 AQo 怎麼回應 LJ 開池？',()=>bothBlinds.flatMap(id=>{
        const n=nodes[id],raise=third(id);
        return [['跟注','C'],['加到 '+raise.slice(1)+'bb',raise],['推','RAI']].map(([name,code])=>[n.actor+' '+name,rate(prior(prior(id)),code,'AQo')]);
      }),'小盲棄牌才有這一列大盲的選擇。兩桌都是 LJ 開到 2.3bb，只有一家做 3bet。',['call','raise','jam','call','raise','jam'])},
      {title:'大盲多加 0.6bb，最後的底池為什麼反而比較小？',paragraphs:[
        '兩邊打光，一樣各放 40bb，差別是誰棄掉了盲注。小盲打到底，大盲棄掉的 1bb 還在。換大盲打到底，棄牌的小盲只留下 0.5bb。兩桌各加上 1bb 前注，所以大盲跟注後分 81.5bb，小盲分 82bb。',
        '大盲是 30.8 除以 81.5，約 37.79%。小盲是 31.4 除以 82，約 38.29%。差約 0.5%，確實大盲比較便宜。問題是大盲的 AQo 正好只分回 37.79%，比小盲少了約 3%。',
      ],chart:chart('40bb，跟注全下要分回多少？AQo 分回多少？',()=>bothBlinds.flatMap(id=>shares(id,'AQo').map(([text,v])=>[text.replace('40bb',nodes[id].actor),v])),
        '小盲跟注比棄牌多 2.046bb。大盲兩個選項的 EV 同為 0.023bb，所以從當下選擇來看，兩邊打平。')},
      {title:'碰到 TT，AQo 明明落後，為什麼還希望他多推？',paragraphs:[
        '把兩張底牌攤開，你對 TT 單挑大約能分回 43%。雖然不到一半，但這裡只需要約 38%。若每次都是這種對局，跟注還能多賺幾個大盲。',
        '對小盲，LJ 拿 TT、99 合計推約 5.70 組。換成大盲，這兩手合計只剩 0.57 組。連你能分回約 68% 的 A5s，都從約 2.28 組減到 0.03 組。',
        '大盲也有一個好消息。原本對小盲不推的 KQs，換成大盲有約 1.64 組會推。可惜加回這一手，還不足以補回其他消失的組合。',
      ],chart:chart('指定盲位拿 AQo，LJ 對哪一邊多推了哪些牌？',()=>byHand(bothBlinds,['A5s','TT','99','KQs'],(id,h)=>weight(shove(id,'AQo'),h),id=>'對 '+nodes[id].actor),
        '兩張高牌對口袋對，就算攤牌時常常輸掉整池，跟注仍可能划算。要比較的是拿回幾成才夠。','jam',' 組')},
      {title:'換成 35bb 或 50bb，這個差距還在嗎？',paragraphs:[
        '35bb 時，LJ 開到 2.2bb，小盲加到 8.3bb 或大盲加到 8.8bb。50bb 時，LJ 開到 2.3bb，小盲加到 9.2bb 或大盲加到 9.8bb。三種碼量都是大盲的 3bet 尺寸較大。',
        '每一桌都固定你拿 AQo，看 LJ 推的牌裡有多少 QQ 以上和 AK。三個碼量都一樣，面對大盲時這些牌的占比更高。這裡位置和加注尺寸一起換了，不能把影響全歸給多加那半個大盲。',
      ],chart:chart('LJ 直接推的牌，QQ 以上和 AK 占幾成？',()=>blindRows(id=>shareOf(shove(id,'AQo'),strong)),
        '以 40bb 為例，扣掉你的 AQo，LJ 對小盲推約 37 組，對大盲推約 30 組。其中 QQ 以上和 AK 兩邊都約 17 組。換到大盲更常碰上它們，主要是因為 LJ 少推了其他牌。')},
      {title:'打平的這一次，正好夾在兩個比較好決定的中間',paragraphs:[
        '35bb 的大盲，AQo 還能多賺 0.395bb。到 40bb 剛好打平。50bb 再跟就要少賺 5.659bb。這三桌大盲的跟注價格都比同桌小盲好一點，跟棄差卻都比小盲差。',
        '這也不能拿來推斷 50bb 的大盲拿 AQs 是否該跟。回到 LJ 開池，大盲拿 AQs 每次都平跟。你現在看的這次全下，根本沒有大盲先拿 AQs 加到 9.8bb。',
      ],chart:chart('AQo 跟注全下比棄牌多賺多少？',()=>blindRows(id=>delta(id,'AQo')),
        '若你記得 50bb 小盲有一小部分 AQs 會先 3bet、再跟注全下，換成大盲，要先重看第一次選擇。','call','bb')},
      {title:'留在 40bb，把一張 Q 換成 K',paragraphs:[
        '大盲拿 AQo，面對這次全下約 43% 跟注。換成 AKo 卻每次都能跟，還多賺 13.31bb。兩手都擋住一些強牌，為什麼差了這麼遠？',
        '只看 LJ 的 AKo 就很清楚。你拿 AQo，他還有九組 AKo，你對上它們只分回約 26%。你自己也拿 AKo，對方剩七組 AKo，兩邊權益各半。少碰兩組之外，攤牌時分回的比例也提高了。',
      ],chart:chart('40bb，換一手底牌，大盲會多常跟注全下？',()=>['AQo','AQs','AKo','99'].map(h=>[h,rate(big[1],'C',h)]),
        '99 也每次跟注。兩張 9 一組 AK 都沒擋到，可是對手多拿一些 AK，正是口袋對樂於見到的情況。','call')},
      {title:'若他一半的 AKo 只會跟到 9.2bb 呢？',paragraphs:[
        '把 LJ 拿 AKo 的全下頻率從 100% 改成一半，其他牌不動。你的 AQo 單挑估算會從約 37.45% 提高到 39.58%。回到原本的 37.79% 門檻，這次跟注就有多一些空間。',
        '別忘了，簡算在還沒改動以前就低估了約 0.34%。它只用來比較這次假設的方向，沒有依其他玩家棄牌修正，也沒有替 LJ 重新安排剩下的牌。',
      ],jamShift:{id:prior(big[1]),code:'RAI',hero:queenAce,hands:['AKo','KQs','AQo','KK']}},
    ],
    rule:'盲位面對再推，算價格時留意哪個盲注留在底池。看推牌時，把你雖然落後、卻分得回跟注成本的對局也算進來。',
    transfer:'如果 40bb 的 LJ 願意把 TT 都放進全下，你會更想拿 AQo 跟注，還是更想棄牌？',
    resolution:'其他手牌不變，會更想跟注。TT 對 AQo 雖然占優勢，你可以分到約 43%，比原本這批全下分回的約 38% 更好。',
  },
  {
    id:'deep-reply-button-aq',title:'50bb 還能跟注全下的 AQs，到了 60bb 為什麼跟注比棄牌少賺六個大盲？',focus:'AQs',holding:'AcQc',
    tags:['Chip EV','LJ','BTN','4bet','40bb','50bb','60bb'],
    nodeIds:[...decisions([aceButton[1],aceButton[2],aceButton[0]]),...shortButton],
    intro:'50bb，LJ 開到 2.3bb，HJ 和 CO 棄牌。你在 BTN 拿 A☘️Q☘️ 加到 6.9bb，兩盲棄牌，LJ 全下。這次跟注比棄牌多賺 1.494bb。下一桌換成 60bb，你先加到 7.5bb，面對 LJ 推回來，跟注卻要少賺 6.274bb。',
    question:'只多十個大盲，為什麼連同花 AQ 都撐不住？',
    feedback:'盯著對手其中一手牌試試看。50bb，LJ 拿 A4s 有將近三分之二會推。60bb，這手牌反而八成以上只平跟。先數對手少推幾組你能壓制的 A，再去看他有多少 AK。',
    sections:[
      {title:'BTN 拿 AQ，哪一種愈深愈常 3bet？',paragraphs:[
        '從 40bb 開始。LJ 開到 2.3bb，BTN 拿 AQs 約 46% 加到 6.9bb，AQo 卻只有 13% 會加。換到 50bb，兩種 AQ 加注的頻率都在三成左右。60bb 一樣面對 2.3bb，AQo 已經過半會加到 7.5bb，AQs 卻只剩 17%。',
        '前兩桌 BTN 分別有約 1.84 和 1.18 組 AQs 加注，最後一桌只剩 0.68 組。其他 AQs 都平跟。說 60bb 的 BTN 面對全下會放掉 AQs，你得先確認自己有沒有拿它加到 7.5bb。',
      ],chart:chart('剛輪到 BTN，拿兩種 AQ 加到 6.9bb 或 7.5bb 的頻率',()=>byHand(aceButton,['AQs','AQo'],(id,h)=>rate(prior(prior(id)),third(id),h)),
        '兩種 AQ 都可以平跟。60bb 那桌，AQs 用平跟或加到 7.5bb，EV 都是 2.211bb。','raise')},
      {title:'前十個大盲和後十個大盲，差在不同地方',paragraphs:[
        '40bb，補 33.1bb 去分 82.5bb，打平需要約 40.12%。50bb，補 43.1bb 去分 102.5bb，打平要 42.05%。兩桌 AQs 都分回約 43.5%，賺得比之前少，主要是價格變差。',
        '60bb 要補 52.5bb 去分 122.5bb，打平需要 42.86%。這次門檻只多約 0.81%，AQs 分回來的比例卻掉到 37.74%。從多賺 1.494bb 變成少賺 6.274bb，主要差在攤牌碰到了什麼。',
      ],chart:chart('BTN 跟注全下，AQs 能不能賺回跟注成本？',()=>aceButton.flatMap(id=>shares(id,'AQs')),
        '每桌先算需要幾成，再看原解的跟棄差換算回幾成。若 60bb 還能分到 43.5%，補 52.5bb 依然能多賺約 0.79bb。')},
      {title:'先把 LJ 的兩種 4bet 分開',paragraphs:[
        '40bb 的 LJ 碰到 6.9bb，如果還想加，選項只有全下。到了 50bb，多了一個加到 16bb 的選項。LJ 面對 3bet 約 12% 加到 16bb，約 6.5% 直接推。',
        '60bb 時，LJ 面對的 3bet 是 7.5bb，可以加到 17bb。這次約 15% 加到 17bb，直接推只約 4%。所以就算看到 LJ 仍常 4bet，裡面該用來算跟注全下的也只是一小部分。',
        '固定你拿 AQs，扣掉撞牌的組合。50bb 的推牌大約還有 16.48 組，60bb 剩約 9.84 組。裡面 QQ 以上和 AK 從約一半升到將近七成。',
      ],chart:chart('LJ 直接推的牌裡，QQ 以上或 AK 占多少？',()=>aceButton.map(id=>[nodes[id].depth+'bb',shareOf(shove(id,'AQs'),strong)]),
        '只計算全下那一邊，還沒按其他玩家的棄牌調整。40bb 到 50bb 整體推得少得多，強牌占比反而略降。')},
      {title:'A4s 只少推一組半，影響有多大？',paragraphs:[
        '你拿 A☘️，LJ 還有三種 A4s。50bb 約 64% 會推，三組乘上 64%，有 1.92 組。60bb 約 15.5% 會推，只剩 0.465 組。A5s 也從 1.23 組變成完全沒有。',
        '再數你最常撞上的 AKo，九種合法搭配。50bb 時 HJ 和 CO 都棄牌，LJ 面對你的加注，拿 AKo 約 71% 直接推。60bb 還有 66% 會推，前後只少了不到半組。',
        '為什麼要特別挑這幾手？你對 A4s、A5s 平均能分回約七成，對上 AKo 卻只有約三成。原本比較好打的對局一下少掉兩組多，最常壓制你的那手牌卻幾乎都還在。',
      ],chart:chart('固定 BTN 拿 AQs，LJ 哪些手牌還會直接推？',()=>byHand(aceButton.slice(1),['A4s','A5s','AKo','TT'],(id,h)=>weight(shove(id,'AQs'),h)),
        'TT 也少了約 1.76 組。AQs 對 TT 能分回約 46%，雖然不到一半，對跟注全下仍有幫助。','jam',' 組')},
      {title:'只把 A4s 換成另一桌的打法',paragraphs:[
        '留在 50bb，假設 LJ 原本的 A4s 也只有 15.5% 推，其餘手牌都照舊。把 A4s 的滑桿移到 15.5%，你拿 AQs 的簡算從約 43.11% 降到 40.52%，已經不夠這桌的 42.05%。',
        '同樣改一次，AKo 還有約 48.42%。你拿 AKo 對上 LJ 的 AKo，平均各分一半。你拿 AQs 就算有同花機會，面對同一手 AKo 還是落後很多。',
        '這個試算只為了單獨看 A4s。真正換到 60bb，A5s、TT 和其他牌也變了。即使還沒移動滑桿，單挑估算和原解也略有出入，沒有重建前面棄牌的影響。',
      ],jamShift:{id:prior(aceButton[1]),code:'RAI',hero:['AQs','AKo'],hands:['A4s','A5s','AKo','AA']}},
      {title:'從 AQs 換成 AKo，自己也改變了對手的組合數',paragraphs:[
        '60bb，換成 A☘️K🔷。對方的 AKo 從九組減到七組，按 66% 全下頻率算是 4.62 組。代價是你不再擋住 QQ，對手會推的 QQ 從約 0.83 組增加到約 1.66 組。',
        '但對上 AKo，你從踢腳落後變成雙方權益各半。對上 QQ，攤牌權益也從約 34% 提高到約 43%。兩項合起來，AKo 即使多遇到一些 QQ，仍然比 AQs 好跟得多。',
      ],chart:chart('BTN 跟注全下，相對於棄牌的 EV',()=>byHand(aceButton.slice(1),['AQs','AQo','AKo'],delta),
        '50bb 時兩種 AQ 剛好分居跟注和棄牌兩邊。60bb 兩種都棄，AKo 還能多賺 7.557bb。','call','bb')},
      {title:'如果他改加到 17bb 呢？',paragraphs:[
        '60bb，對手沒推，只把你加到的 7.5bb 再加到 17bb。你補 9.5bb 之後底池是 36.5bb，兩人還各有 43bb。這一次你有位置，翻牌後還能選擇怎麼打。',
        '原解的 AQs 和 AQo 都每次跟注到 17bb。AQs 直接推也比棄牌多 1.891bb，卻比平跟少 1.472bb。你會棄掉的是面對 60bb 全下的 AQs，對手只加到 17bb 可別一起丟掉。',
      ],chart:chart('改成 LJ 加到 16bb 或 17bb，BTN 平跟相對於棄牌',()=>byHand(shortButton,['AQs','AQo'],delta),
        '50bb 補 9.1bb，60bb 補 9.5bb。這些是連翻後決定都算進去的 EV，不能再用跟棄差回推攤牌權益。','call','bb')},
    ],
    rule:'面對全下，先看對手用哪些小同花 A 和你打到底。面對 17bb，還要考慮平跟以後能怎麼利用位置。',
    transfer:'如果 60bb 時你想把 AQs 都改成平跟最初的 2.3bb，能替自己省下每次 6.274bb 嗎？',
    resolution:'不能。6.274bb 是已經 3bet、遇到全下還去跟注的代價。最初選擇 3bet 的 EV 已經包含碰到全下時可以棄牌。那時直接跟注和 3bet，原解的數值一樣。',
  },
  {
    id:'deep-reply-nines',title:'底池都是 71.8bb，為什麼大盲拿 99 比小盲更高興看到全下？',focus:'99',holding:'9d9s',
    tags:['Chip EV','LJ','BB','SB','4bet','口袋對','60bb'],
    nodeIds:decisions([...sixty].reverse()),focusByNode:Object.fromEntries(sixty.map(id=>[prior(id),'AKo'])),
    intro:'60bb，LJ 開到 2.3bb，其他人都棄牌。你在大盲拿 9🔷9♠️ 加到 10.3bb，LJ 推 60bb。底池有 71.8bb。換一桌坐小盲，你拿同一手牌加到 9.8bb，大盲棄牌，LJ 推 60bb。底池又是 71.8bb。',
    question:'兩次都只剩你和 LJ。拿 99 的時候你比較想坐哪邊？要是改拿 AQo，答案還一樣嗎？',
    feedback:'99 在大盲跟注多賺 2.769bb，在小盲只多賺 0.098bb。AQo 反過來，在小盲跟注少賺約 4.6bb，大盲跟注更要少賺 16bb 以上。如果 LJ 少推一些 JJ，讓 AKo 占全下的比例變高，你拿 99 和 AQo，哪一手會更想跟？',
    sections:[
      {title:'底池一樣大，為什麼大盲少補半個大盲？',paragraphs:[
        '小盲已經放了 9.8bb，大盲棄掉 1bb。換成大盲打這手，自己放了 10.3bb，小盲棄掉 0.5bb。兩次都湊成 10.8bb，再加上 1bb 前注和 LJ 的 60bb。',
        '差在小盲還得補 50.2bb 去分 122bb，大盲只要補 49.7bb 去分 121.5bb。打平門檻差不到 0.25%。拿 AQo 分回來的比例，卻差了將近 10%。',
      ],chart:chart('兩桌各算一次，跟注全下要分到多少才夠？',()=>sixty.flatMap(id=>shares(id,'99','AQo').map(([text,v])=>[text.replace('60bb',nodes[id].actor),v])),
        '用原解的跟棄差回推。換到大盲，99 從剛過打平門檻變成多出 2% 以上，AQo 卻只剩約 27.5%。')},
      {title:'不要因為跟注全下有利，就常拿大盲的 99 加注',paragraphs:[
        '倒回 LJ 開到 2.3bb 的地方。小盲拿 99 約一半加到 9.8bb，大盲卻約九成直接平跟。你在大盲只要再放 1.3bb 就可以看翻牌，這個選項本來就值得保留。',
        '大盲先平跟或加到 10.3bb，原解的 EV 都是 2.048bb。只有先加到 10.3bb，又遇到 LJ 推 60bb，才需要比較下一個決定。這時 99 跟注比棄牌多賺 2.769bb。前面的加注 EV 已經算進這種可能，不能把兩個數字相加。',
        '再往下看 88。LJ 開到 2.3bb，大盲拿 88 每次平跟，根本走不到加到 10.3bb 再面對全下這一步。99 能跟注全下，還推不出 88 要怎麼回應。',
      ],chart:chart('先做 3bet 再遇到推回來，兩個盲位各有幾組？',()=>byHand(sixty,['99','AQo'],reach,actor),
        '大盲有約 0.64 組 99、9.79 組 AQo。先加到 10.3bb 的 AQo 遠多於 99。這裡還沒乘上 LJ 對各手牌實際推回來的機率。',null,' 組')},
      {title:'先拿 99，把 LJ 的牌分成兩堆',paragraphs:[
        '你的兩張 9 都沒有擋到 LJ 用來推的牌。你坐小盲時，會讓你很難受的有約 5.75 組 QQ 和 5.04 組 JJ。另一邊是十二組 AKo，外加約 3.66 組 A5s 和 A4s。',
        '換到大盲，確實看不到那幾組很想遇到的小同花 A。可是比你大的口袋對也從約 10.79 組縮到約 4.74 組，包含約 4.17 組 QQ、0.48 組 KK 和 0.09 組 JJ。那十二組 AKo 卻一組沒少。',
        '把剩下的牌重新算比例，對小盲推的牌裡，十次有四次左右是更大的對子。對大盲推，十次不到三次。即使少了兩種小同花 A，整體還是更適合 99 跟注。',
      ],chart:chart('固定你拿 99，LJ 對兩個盲位都會推十二組 AKo',()=>byHand(sixty,['AKo','QQ','JJ','A5s'],(id,h)=>weight(shove(id,'99'),h),id=>'對 '+actor(id)),
        '圖列四手。另有 A4s 約 1.70 組只對小盲推，KK 約 0.48 組只對大盲推。依先前動作頻率估算，未重建其他人的棄牌。','jam',' 組')},
      {title:'把 99 換成 AQo，再看對手少推 JJ 是好是壞',paragraphs:[
        '先指定一個對局。99 對 JJ 只能分到約 18%，卻能從 AKo 分回約 55%。你拿 AQo 正好倒過來，兩張高牌對 JJ 約有 43%，對 AKo 卻只剩約 26%。',
        '想像公牌是 A❤️8♠️6☘️4🔷2♠️，假設你拿 A🔷Q☘️。對手若是 J❤️J🔷，這張 A 讓你反超。對手若是 A♠️K🔷，你們一起配到 A，對手靠 K 踢腳贏過你的 Q。',
      ],chart:chart('同樣把對手從 JJ 換成 AKo，哪一手更想跟注？',()=>['AKo','JJ'].flatMap(other=>['99','AQo'].map(h=>[h+' 對 '+other,equity(sixty[0],h,other)])),
        '圖中只指定兩家手牌，模擬不同花色和五張公共牌的攤牌結果。你拿 99，對手兩桌都推十二組 AKo。換成 AQo，兩桌都剩九組。對手少推 JJ 之後，AKo 占比升高，這對兩手的影響方向相反。')},
      {title:'有一張 A 擋住他，怎麼還更常碰上 AK？',paragraphs:[
        '現在你拿 A🔷Q☘️，兩桌的 AKo 都從十二種降到九種。你也拿走一張 Q，對手的 QQ 從六種減到三種，可是 JJ、KK 全部都還在。',
        '看大盲這桌，原本推的 QQ 約 4.17 組，現在只剩約 2.09 組。加上 0.48 組 KK 和 0.09 組 JJ，總共只剩約 2.66 組口袋對。拿 AKo 的九組除以所有約 11.66 組，已經超過四分之三。',
      ],chart:chart('扣掉你的兩張牌，LJ 的推牌裡有幾成是 AKo？',()=>byHand(sixty,['99','AQo'],(id,h)=>shareOf(shove(id,h),['AKo']),actor),
        '手上的 A 擋掉四分之一的 AKo，可是 Q 擋掉一半的 QQ。在大盲這桌，AKo 組數下降，占比卻從約 72% 升到約 77%。')},
      {title:'把牌放回來，真正值得跟的是哪一手？',paragraphs:[
        '大盲的 AQo 少賺 16.273bb，別因為已經加到 10.3bb 就把它跟完。你拿的 AKo 倒是每次都能跟注。原本能壓制你 AQo 的那批 AKo，現在和你權益各半。',
        '99 兩桌都每次跟注，小盲卻只比棄牌多 0.098bb。就算頻率顯示一樣，這兩次跟注能承受的對手變化很不同。',
      ],chart:chart('LJ 推回來，盲位跟注全下相對於棄牌',()=>byHand(sixty,['99','AQo','AKo'],delta,actor),
        '這裡只算籌碼 EV。沒有加入名次獎金、出局風險或賞金。','call','bb')},
      {title:'如果對手把一半 AKo 改成平跟 10.3bb 呢？',paragraphs:[
        '只改大盲這一桌。把 AKo 的全下頻率調到 50%，其他牌照舊。99 的單挑試算從 44.95% 降到 39.20%，已經低於 40.91%。AQo 反而從 26.61% 回升到 27.30%，還是遠遠不夠。',
        '原本 99 的簡算比行動 EV 換算的 43.18% 高了約 1.77%。這個差距已經不小。用它比較拿走 AKo 後哪一手吃虧就好，沒有重新求解，也不能據此說 AKo 少推到幾成必須棄牌。',
      ],jamShift:{id:prior(sixty[1]),code:'RAI',hero:['99','AQo'],hands:['AKo','JJ','AA','AKs']}},
    ],
    rule:'看到對手的全下主要是 AK，先看自己拿的是能領先兩張高牌的口袋對，還是被踢腳壓制的 A。',
    transfer:'大盲碰到這次全下，99 全部跟注。你想把 88 也照樣打，可以直接從這張表推出來嗎？',
    resolution:'大盲的 88 面對 LJ 開到 2.3bb 每次都先跟注。原解沒有大盲先加到 10.3bb，再拿 88 面對全下的決定。連拿 99 都只有約一成先加，得從開池那一步重新想。',
  },
  {
    id:'deep-reply-queens',title:'LJ 加到約 20bb，小盲拿 QQ 很少推，大盲卻推八成？',focus:'QQ',holding:'QsQh',
    tags:['Chip EV','SB','BB','LJ','4bet','5bet','60bb','口袋對'],nodeIds:[...blindFour,...decisions(sixty)],
    intro:'60bb，LJ 開到 2.3bb，一路棄到你。你在小盲拿 Q♠️Q❤️ 加到 9.8bb，大盲棄牌，LJ 加到 20bb。你大約只有 6% 會推。換到大盲，同一手 QQ 加到 10.3bb，LJ 加到 20.1bb，你卻大約 81% 會推。',
    question:'如果坐小盲時照大盲的打法，也拿八成 QQ 推回去，會是很嚴重的錯誤嗎？',
    feedback:'先別被那 75% 嚇到。小盲拿 QQ 推比平跟少賺 0.017bb，大盲推也比平跟少賺 0.003bb。倒是大盲拿 99 的時候，把平跟換成推，代價多了好幾十倍。',
    sections:[
      {title:'兩桌的 4bet 看起來差不多，常見程度差很多',paragraphs:[
        '你在小盲，LJ 遇到 9.8bb 的 3bet，約 8.43% 直接推，卻只有約 0.60% 加到 20bb。以這兩個選項來看，大約十五次 4bet 才有一次是你現在看到的尺寸。',
        '你在大盲，LJ 遇到 10.3bb，約 5.34% 推，另有約 3.23% 加到 20.1bb。現在十次 4bet 裡就有將近四次是較小的加注。兩桌整體 4bet 都接近 9%，分到兩個尺寸的比例卻差很多。',
      ],chart:chart('LJ 面對兩個盲位的 3bet，分別怎麼再加注？',()=>blindFour.flatMap(id=>[
        ['對 '+actor(id)+' 加到 '+fourth(id).slice(1)+'bb',rate(prior(id),fourth(id))],
        ['對 '+actor(id)+' 推',rate(prior(id),'RAI')],
      ]),'以面對這次 3bet 的 LJ 全部手牌為分母。知道一個人的 4bet 頻率，還要看他最常用哪個尺寸。',['raise','jam','raise','jam'])},
      {title:'你拿 QQ，對手的 KK 在哪裡？',paragraphs:[
        '先看小盲這桌。LJ 拿 KK，約 94.5% 只跟注，另外約 5.5% 加到 20bb。六組 KK 算下來只有 0.33 組加到這麼大。換到大盲那桌，LJ 拿 KK 約一半會加到 20.1bb，變成約 3.03 組。',
        '先別拿九倍的組數直接比。你拿走兩張 Q，小盲這桌對手加到 20bb 的牌總共也只有約 1.62 組，大盲這桌卻有約 8.87 組。把 AA 也加進來，對小盲約 0.69 組、對大盲約 3.21 組。兩者各自除以總量，約占 43% 和 36%。',
        '所以只看 KK 會以為大盲更常撞上更大的對子，連 AA 和分母一起算進來，方向就變了。這些估計已扣掉你手上的 Q，其他玩家棄了哪些牌仍沒算進去。',
      ],chart:chart('你拿 QQ，LJ 加到 20bb 或 20.1bb 的部分手牌',()=>byHand(blindFour,['AA','KK','AKs','AQo'],(id,h)=>weight(versus(prior(id),'QQ',fourth(id)),h),id=>'對 '+actor(id)),
        'AQo 也值得看。你拿 QQ，碰到它有約七成攤牌權益。平跟時這些牌都會留下來，自己推回去還要看對方願不願意跟。','raise',' 組')},
      {title:'把 QQ 往下換成 JJ，反而換小盲愛推',paragraphs:[
        '小盲遇到 20bb，JJ 約 92.5% 推。大盲遇到 20.1bb，JJ 卻只有 40% 推。要是照搬剛才 QQ 的結論，這手就會猜反。',
        '這兩手擋到的東西也不同。大盲拿 QQ，LJ 的 AQo 約 0.87 組、KJo 約 1.03 組。換成 JJ，AQo 增加到約 1.74 組，KJo 卻減到約 0.52 組。你本來想遇到的 AQo，現在變成有兩張高牌可以反超你。',
        '這些牌能幫你看懂平跟會留下什麼。至於你推之後會打掉哪些牌，還要看 LJ 最後的回應。這兩桌缺少對方遇到 5bet 全下的逐手明細，不能宣稱是某一手棄牌造成了頻率差距。',
      ],chart:chart('對手加到 20bb 或 20.1bb，你會拿哪一對推 60bb？',()=>byHand(blindFour,highPairs,(id,h)=>rate(id,'RAI',h),actor),
        '每一列剩下的頻率都是平跟。KK 兩桌都推，99 都只跟。QQ、JJ 才會因為換座位看起來像換了一套打法。','jam')},
      {title:'把平跟當成基準，真正的兩端是 KK 和 99',paragraphs:[
        '拿 QQ 或 JJ，兩桌推和平跟的差距都不到 0.03bb。尤其小盲碰到的加注本來就很少，求解與顯示精度也可能影響細微排序。你很難從這些數字推出一個實戰上非得照做的精準比例。',
        'KK 卻不同。兩桌推都比平跟多賺超過 2bb。99 剛好在另一端，平跟比推多賺約 0.6 到 0.9bb。你可以先練習把這兩端分開，再處理 QQ 和 JJ。',
      ],chart:chart('如果把平跟換成自己推，籌碼 EV 增減多少？',()=>byHand(blindFour,highPairs,(id,h)=>gap(id,h,'RAI','C'),actor),
        '這裡的負數只代表推比平跟差。要知道推是否比棄牌好，得再換一次比較基準。','jam','bb')},
      {title:'拿 99 推有正 EV，為什麼一次都不推？',paragraphs:[
        '在大盲那桌，你補 9.8bb，底池會變成 41.7bb，雙方還剩 39.9bb。平跟比當下棄牌多賺 1.359bb。若推 60bb，還是比棄牌多賺 0.788bb。現在你看得出來，兩個正數之間差的就是 0.571bb。',
        '小盲則補 10.2bb，翻牌前底池有 42bb，兩人各留 40bb。99 平跟比棄牌多賺 0.857bb，推卻只比棄牌多 0.005bb。光把一個選項判斷成有沒有賺，還選不出比較好的打法。',
      ],chart:chart('兩個盲位拿 99，平跟和推分別比棄牌多賺多少？',()=>blindFour.flatMap(id=>[
        [actor(id)+' 平跟',delta(id,'99')],[actor(id)+' 推',gap(id,'99','RAI','F')],
      ]),'用同一個棄牌基準比較兩個選項。先前投入的 9.8bb 或 10.3bb 不需要再扣一次。',['call','jam','call','jam'],'bb')},
      {title:'回到 AQo，能不能因為便宜就跟？',paragraphs:[
        '小盲的 AQo 大約 48% 跟注到 20bb，大盲大約 57% 跟注到 20.1bb。平跟相對於棄牌，兩邊都只差不到 0.07bb。要是把同一手牌拿去推，卻分別比棄牌少賺約 2.60bb 和 1.08bb。',
        '別把平跟的價格和攤牌權益直接相比。小盲要補 10.2bb 去打 42bb，看起來只需要約 24%。但還剩 40bb，要是你經常在沒中時面對下注就得棄牌，能分回的比例就和直接發到河牌不一樣。',
      ],chart:chart('AQo 面對 20bb 或 20.1bb，跟注和推各比棄牌多賺多少？',()=>blindFour.flatMap(id=>[
        [actor(id)+' 平跟',delta(id,'AQo')],[actor(id)+' 推',gap(id,'AQo','RAI','F')],
      ]),'AQo 兩桌都沒有推。若對手是直接推 60bb，兩桌 AQo 又都棄牌。先分清楚對手還有沒有籌碼。',['call','jam','call','jam'],'bb')},
    ],
    rule:'兩個選項都賺，就比哪個賺得多。若差距只剩幾百分之一個大盲，別把頻率差讀成同樣大的實戰代價。',
    transfer:'小盲把 QQ 的全下頻率從 6% 提高到 81%，其他打法和對手回應保持不變，這次決定平均少賺多少？',
    resolution:'多推的比例是 75%，每次從平跟改成推少賺 0.017bb。相乘約 0.013bb。這只算手裡拿 QQ 又遇到 20bb 時的代價，沒算長期改變打法後對手會怎麼調整。',
  },
];
