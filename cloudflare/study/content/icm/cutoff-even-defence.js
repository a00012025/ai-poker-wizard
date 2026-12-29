import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {actionOverlap} from '../../action-overlap.js';
import {riverOutcomes} from '../../runout.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';

const opening=['f7979-CO','i25-CO'];
const blind=['ap-7979-CO-BB-R2','i25-BB-CO'];
const reply=['fu-7979-CO-BB-R7.5','fu-9648-CO-BB-R7.5'];
const shove=['RAI','R30'];
const last=reply.map((id,i)=>id+'-'+shove[i]);
const stages=['Chip EV','250 人'];
const tags=['翻前','BB','CO','對稱碼量','30bb','Chip EV','ICM','4bet','跟注全下'];
const pressurePreset={track:'equal',remaining:250,hero:7,villain:4};
const bigAces=['AKs','AKo','AQs','AQo'];
const lowPairs=['33','44','55','66','77'];
const middlePairs=['JJ','TT'];
const comparison=['JTs','A5o'];
const edge=['A5o','55','88','99','AQo'];
const round=(v,places=4)=>+v.toFixed(places);
const both=(name,read)=>stages.map((stage,i)=>[name+' · '+stage,read(i)]);
const group=(i,h)=>versus(reply[i],h,shove[i]);
const callEdge=(i,h)=>gap(last[i],h,'C','F');

// On the first decision use all 169 hands, including very low frequency
// raises. On the final decision count only published calls and folds.
function weight(id,code,hands){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  const rows=Object.entries(n.hands).filter(([h])=>!hands||hands.includes(h));
  return rows.reduce((sum,[h,d])=>sum+comboWeight(h,d,index),0);
}

function leftAfterCards(label,hands){
  return comparison.map(h=>{
    const {kept}=group(0,h);
    const weight=kept.filter(k=>!hands||hands.includes(k.name)).reduce((s,k)=>s+k.w,0);
    return [h+' 對 '+label,round(weight)];
  });
}

const jack={
  id:'cutoff-even-jack',title:'CO 推回 30bb，大盲拿 JTs 為什麼敢跟，A5o 卻要棄？',
  focus:'JTs',holding:'JsTs',tags:[...tags,'JTs','A5o','阻擋牌'],
  approachStudy:'approach/equal/BB-CO/250/JTs/raise/chip',pressurePreset,
  nodeIds:[last[0],blind[0],reply[0],opening[0],blind[1],last[1]],
  focusByNode:{[reply[0]]:'AQo',[opening[0]]:'AQo',[last[1]]:'JTo'},
  intro:'八家各有 30bb，前面四家棄牌，CO 開到 2bb，BTN 和小盲也棄牌。你在大盲拿 J♠️T♠️ 加到 7.5bb，CO 直接推 30bb。先只算籌碼，跟注還要再補 22.5bb。',
  question:'A♠️5🔷 能擋掉一部分 AK 和 AQ。為什麼原解寧願拿 J♠️T♠️ 跟注，拿 A♠️5🔷 卻棄牌？',
  feedback:'假如對方有 AQ，翻出 A 你還是輸踢腳。拿 JTs 配到 J 或 T 卻有機會領先。這個差別值多少，要看 CO 有多常拿 AQ 推，又拿哪些對子推。',
  sections:[
    {title:'四組 JTs 裡，有幾組會先加到 7.5bb？',paragraphs:[
      '回到 CO 開到 2bb 的時候。JTs 有 44.81% 直接跟注看翻牌，只有另外 55.19% 加到 7.5bb，可能面對 CO 全下。',
      '四組 JTs 乘上 55.19%，得到 2.2076 組。A5o 只有 25.68% 加到 7.5bb，但不同花有十二組，加權後反而多達 3.0816 組。',
      '第一次決定時，JTs 加到 7.5bb 只比平跟多 0.00156bb，A5o 則少 0.00119bb。小差距可能有收斂誤差。等 CO 推回來，兩手的選擇才真正分開。'
    ],chart:chart('大盲先加到 7.5bb 的加權組數',()=>
      ['JTs','A5o','99','AQo'].map(h=>[h,round(weight(blind[0],'R7.5',[h]))]),
      '99 和 AQo 大多在第一輪就直接推 30bb。它們雖然牌力強，走到這裡的組數卻比 A5o 少。','raise',' 組')},

    {title:'這次跟注能爭到多少籌碼？',paragraphs:[
      '你放進去的 7.5bb 已在底池裡。加上 CO 的 30bb、小盲的 0.5bb 和前注 1bb，現在有 39bb。跟完會有 61.5bb，所以要分到 22.5 ÷ 61.5，約 36.59%，跟注才能打平。平手時分到的半池也算在內。',
      '走到這一步的 JTs 每次都跟，跟注比棄牌多賺 1.63473bb。A5o 每次都棄，硬跟會少 1.34889bb。CO 已經全下，你再也不能靠加注逼他棄牌。',
      'KQo 和 AJo 也跟得下去，可見不用同花才能跟，有 A 也未必該棄。'
    ],chart:chart('大盲跟注 30bb 全下的 EV 減去棄牌 EV',()=>
      [...comparison,'KQo','AJo'].map(h=>[h,callEdge(0,h)]),
      '四手都要再跟 22.5bb。正值代表跟注多賺多少，負值代表勉強跟注會損失多少 EV。','call','bb')},

    {title:'CO 拿到 AA，這次會推嗎？',paragraphs:[
      '面對 7.5bb，CO 只有 12.72% 直接推 30bb。AA、KK 都平跟，AQo 卻有 98.93% 直接推，AKo 更有 99.91%。',
      '以 AQo 為例，十二組先有 99.98% 開到 2bb，共 11.9976 組。再乘上 98.93%，約 11.87 組會推。AQs 幾乎都平跟，只有 0.0016 組推。若把所有 AQ 都算進來，會把這一段看得太重。',
      '逐手相加，CO 約有 61.26 組全下。除了圖中的幾類，還有約 9.30 組 KQ、6.58 組 AJo。這時還沒扣掉你手裡的兩張牌。'
    ],chart:chart('未扣大盲底牌，CO 直接全下的幾類牌',()=>
      [['AK',['AKs','AKo']],['AQ',['AQs','AQo']],['TT 到 QQ',[...middlePairs,'QQ']],
        ['33 到 77',lowPairs],['KK 和 AA',['KK','AA']]].map(([k,h])=>[k,round(weight(reply[0],shove[0],h))]),
      '兩張大牌占了很大一部分。即使只算對子，33 到 77 的加權組數也比 TT 到 QQ 多。','jam',' 組')},

    {title:'黑桃 A 擋大 A，黑桃 J 和 T 擋什麼？',paragraphs:[
      '你拿 A♠️5🔷，CO 原有的十二種 AKo 裡，A♠️ 配另外三種花色的 K 都不可能了。把 AQ 和同花的部分一起算，也少四分之一。',
      '換成 J♠️T♠️，AK 和 AQ 一組也沒少，但 JJ、TT 各從六種花色搭配變成三種。按 CO 的全下頻率折算，這兩手合計從 7.0578 組降到 3.5289 組。至於 AJo，兩手都擋掉四分之一，一手靠 J，一手靠 A。',
      '拿 A5o 時，對方能推的牌剩約 52.25 組，比拿 JTs 時還少。現在 CO 已經推了，關鍵就變成這些剩下的牌，有哪些是你想遇到的？'
    ],chart:chart('扣掉大盲底牌後，CO 還有幾組全下？',()=>
      [...leftAfterCards('AK 和 AQ',bigAces),...leftAfterCards('JJ 和 TT',middlePairs),...leftAfterCards('全部推牌')],
      '拿 JTs 時，AK 和 AQ 占對方全下範圍的 44.32%。拿 A5o 時降到 35.68%，仍超過三分之一。','jam',' 組')},

    {title:'同樣落後 AQ，哪些牌能反超？',paragraphs:[
      'A5o 對 AQo，你們共用一個點數。翻出 A 常常還在後面，翻出 5 才有機會靠一對領先。JTs 對 AQo，J 跟 T 都可能讓你反超，還能靠兩張底牌一起湊順或成花。',
      '拿掉對方那張 A，情況馬上反過來。對 KQo 時 A5o 已經領先，兩邊都沒改善也能贏。原解裡 KQo 確實會推，問題是它的組數不足以抵消碰上 AK 和 AQ 的劣勢。'
    ],chart:chart('大盲對單一手牌的翻前攤牌權益',()=>
      ['AQo','AKo','KQo'].flatMap(k=>comparison.map(h=>[h+' 對 '+k,percent(group(0,h).kept.find(x=>x.name===k).eq)])),
      '每組對局用 25 萬次模擬估計，平手各分一半。A5o 對 AQo 約 28%，換成 KQo 卻超過 58%。')},

    {title:'同一張轉牌，數出十四張能贏的河牌',paragraphs:[
      '你拿 J♠️T♠️ 跟注，假設 CO 亮出 A❤️Q🔷，公共牌發到 A☘️9♠️8♠️2🔷。還有九張黑桃能成花，三張 Q 和四張 7 能成順。',
      'Q♠️ 和 7♠️ 這兩張都能成同花順，兩邊各算了一次。扣掉重複，9 加 7 減 2，共十四張。只把 T♠️ 換成 T🔷，成順的七張都還在，另外七張黑桃就沒用了。',
      '再假設你拿原本該棄的 A♠️5🔷 跟注。河牌來黑桃湊不成同花，來 A 則兩人都是三條，你還是輸 Q 踢腳。能獨贏的只剩三張 5。'
    ],chart:chart('公共牌 A☘️9♠️8♠️2🔷，大盲能贏 A❤️Q🔷 的河牌',()=>
      [['J♠️T♠️','JsTs'],['J♠️T🔷','JsTd'],['A♠️5🔷','As5d']].map(([label,cards])=>
        [label,riverOutcomes('Ac9s8s2d',cards,'AhQd').filter(r=>r.result===1).length]),
      '每手各有 44 張可能的河牌，都沒有平手。換成 J♠️T🔷 和 A♠️5🔷 只比較牌力，原解能確認跟注的是 J♠️T♠️。',null,' 張')},

    {title:'如果 CO 從來不拿 AK、AQ 推呢？',paragraphs:[
      '回到翻前，先照對方實際全下的組數加權。JTs 約有 39.31% 權益，高過 36.59% 的門檻。A5o 約有 35.03%，還差一點。',
      '假設 CO 不拿 AK 和 AQ 推，其他牌照舊。原本占三分之一以上的大 A 消失了，A5o 對剩下的全下範圍升到 39.15%，甚至略高於 JTs。',
      'JTs 的權益反而略降。面對最多的 AKo、AQo，它都有四成左右，比對上 AJo 的 32.64% 更好。對手的 J 搶走了你靠一對 J 反超的機會。'
    ],chart:chart('只改 CO 是否拿 AK、AQ 全下，大盲還有多少權益？',()=>
      [['原範圍',[]],['去掉 AK、AQ',bigAces]].flatMap(([label,skip])=>
        comparison.map(h=>[h+' · '+label,equityWithout(group(0,h),skip)])),
      '這是固定其他牌再試算一次。實戰中對方把大 A 改成平跟，也可能連其他推牌一起調整。')},

    {title:'少了小對子，JTs 反而不一定夠跟',paragraphs:[
      '把 AK 和 AQ 放回去。CO 如果拿 77 推，你拿 JTs 有兩張高牌，權益約 50.76%。換成 A5o 只有一張高牌，即使配到 5 也沒超過 77，只剩 30.76%。',
      '假設對方不拿 33 到 77 推，JTs 的權益估計就掉到 36.26%，距離門檻不到 0.4%。跟注很依賴這批小對子，但差距太小，還不能斷定該棄。',
      '再從原範圍出發，只拿掉 JJ、TT，JTs 的權益反而上升。光是對上 JJ，JTs 就只剩 17.82%。都說對方「少推一些對子」，少掉哪幾手會讓結論往不同方向走。'
    ],chart:chart('各自從原範圍移除一段對子，大盲的攤牌權益',()=>
      [['去掉 33 到 77',lowPairs],['去掉 JJ、TT',middlePairs]].flatMap(([label,skip])=>
        comparison.map(h=>[h+' · '+label,equityWithout(group(0,h),skip)])),
      '兩次都保留 AK 和 AQ。少了小對子，JTs 少了不少接近五五波的對局。少了 JJ，則避開一手很難贏的牌。')},

    {title:'用底池重算一次，能不能對上原解？',paragraphs:[
      '用 61.5bb 乘上預計能分到的底池比例，再減去這次補的 22.5bb。拿 JTs 跟大約多賺 1.68bb，拿 A5o 跟則大約少賺 0.96bb。跟棄方向和原解相同，金額有落差。',
      '單挑估計只扣掉你的兩張牌。實際上六家已經棄牌，若他們拿到高牌更常繼續，剩餘牌堆的高牌比例就會變。這裡沒有重算那十二張棄牌的分布，還有模擬和組數取位的誤差，不能把差額全歸給其中一項。'
    ],chart:chart('大盲跟注相對棄牌的籌碼 EV 差',()=>
      comparison.flatMap(h=>[[h+' · 單挑估計',round(61.5*group(0,h).eq-22.5,5)],[h+' · 原解',callEdge(0,h)]]),
      '這裡拿未四捨五入的加權權益計算。A5o 兩種算法差了約 0.39bb，判斷這桌該不該跟，以原解逐手 EV 為準。','call','bb')},

    {title:'剩 250 人，JTs 會改成棄牌嗎？',paragraphs:[
      '換成千人賽剩 250 人，八家仍是 30bb。回到 CO 開到 2bb 的那一步，看看大盲的 JTs 有沒有加到 7.5bb。',
      'JTs 有 59.18% 平跟、40.82% 由大盲直接推，兩者合計剛好 100%。這手根本不會面對 CO 再推。',
      '容易看錯的是 JTo。它在這桌有 23.23% 加到 7.5bb，共 2.7876 組。CO 真的推回來，這些 JTo 才是每次都棄牌，勉強跟注會損失 1.64782 GTOW EV。'
    ],chart:chart('CO 開到 2bb，大盲拿 JTs 的第一個決定',()=>
      [...both('平跟',i=>rate(blind[i],'C','JTs')),...both('加到 7.5bb',i=>rate(blind[i],'R7.5','JTs')),
        ...both('直接全下',i=>rate(blind[i],shove[i],'JTs'))],
      '看清楚誰先推。Chip EV 有一部分 JTs 加到 7.5bb，等 CO 推再跟。剩 250 人時，想打光的 JTs 由大盲自己先推。',['call','call','raise','raise','jam','jam'])},
  ],
  rule:'面對全下，先算還要跟多少。再把對手真的會推的牌分開看，哪些大 A 壓住你的踢腳，哪些對子你有兩張高牌可以反超。',
  transfer:'對方很少用 33 到 77 全下，你還能只憑「我擋住 JJ 和 TT」就拿 JTs 跟 22.5bb 嗎？',
  resolution:'擋住兩個大對子的效果還在，但能和你打到五五波的小對子變少了。若這一段全拿掉，估計只剩 36.26%，已經貼近打平。下一步要看他有沒有用更多你願意遇到的 AK、AQ 補回來。',
};

const nine={
  id:'cutoff-even-nine',title:'大盲跟注全下從 56% 降到 41%，為什麼 99 卻跟得更多？',
  focus:'99',holding:'9s9d',tags:[...tags,'99','AQo','55','風險溢價'],
  approachStudy:'approach/equal/BB-vs-CO-2-7.5-30-jam/250/99/call/chip',pressurePreset,
  nodeIds:[last[1],last[0],blind[1],blind[0],reply[1],reply[0],opening[1],opening[0]],
  focusByNode:{[reply[1]]:'AKo',[reply[0]]:'AKo',[opening[1]]:'KJs',[opening[0]]:'KJs'},
  intro:'千人賽剩 250 人，八家各有 30bb。前面四家棄牌，CO 開到 2bb，BTN、小盲棄牌。你在大盲拿 9♠️9🔷 加到 7.5bb，CO 推 30bb。底池已經有 39bb，跟注還要補 22.5bb，輸了就出局。',
  question:'只算籌碼時，走到這裡的 99 每次都跟。加上獎金壓力，大盲較少跟注，兩種解的跟注率相差將近 15%。這一對 9 該放掉了嗎？',
  feedback:'這次仍要跟。兩桌的 99 都往前追一步，能跟 CO 全下的組數從不到一組增加到三組多。關鍵在你之前拿哪些牌加到 7.5bb。',
  sections:[
    {title:'每次拿 99 都跟，跟注率怎麼會降？',paragraphs:[
      '固定位置、碼量和加注尺寸。第一桌只算籌碼 EV，第二桌用 ICM 把籌碼換算成獎金 EV。兩桌的 99 都跟，整體跟注率卻要把其他手牌一起算進來。',
      '如果有人問「一百次有幾次會跟？」這一百次都得先加到 7.5bb，再看見 CO 推回 30bb。你直接平跟開池、或自己先推的牌，一次都沒算進來。'
    ],chart:chart('大盲加到 7.5bb 後，面對 CO 全下的整體跟注率',()=>
      stages.map((stage,i)=>[stage,rate(last[i],'C')]),
      '從 55.91% 降到 40.93%，是少了許多能跟的牌，還是多了許多要棄的牌？','call')},

    {title:'先看哪些牌改成加到 7.5bb',paragraphs:[
      '大盲面對開池，加到 7.5bb 和直接推合計約 14%。剩 250 人時合計降到 12.13%，但加到 7.5bb 的部分反而增加。',
      '拿 A2o、A3o、A6o 來看。只算籌碼，三手加到 7.5bb 共約 9.45 組。剩 250 人增加到 26.24 組，光 A2o 就占 9.66 組。遇到 CO 推回來，這三手在兩桌都棄牌。',
      '同一批弱 A 本來就不跟注，現在卻有更多組要面對全下，足以拉低整體跟注率。'
    ],chart:chart('面對 CO 開到 2bb，大盲兩種 3bet 的頻率',()=>
      [...both('加到 7.5bb',i=>rate(blind[i],'R7.5')),...both('直接全下',i=>rate(blind[i],shove[i]))],
      '這次從大盲還沒自願投入籌碼時算起。只有前兩列還會面對 CO 全下。',['raise','raise','jam','jam'])},

    {title:'多了約 32 組要做決定，少了多少組跟注？',paragraphs:[
      '把每手牌的組數乘上加到 7.5bb 的頻率，再加總。大盲從約 122.37 組增至 154.83 組。繼續查面對全下的回應，能確認跟注的部分從 68.407 組變成 63.363 組，只少約 5.04 組。',
      '跟注和棄牌加起來，比兩桌加到 7.5bb 的總數各少約 0.08、0.09 組。例如只算籌碼，有 0.0552 組 JTo 加到 7.5bb，查不到它們最後跟或棄。這點差額先留著。'
    ],chart:chart('大盲加到 7.5bb 的總組數，及能查到的跟注與棄牌',()=>
      [...both('先加到 7.5bb',i=>round(weight(blind[i],'R7.5'))),...both('再跟注全下',i=>round(weight(last[i],'C'))),
        ...both('遇推棄牌',i=>round(weight(last[i],'F')))],
      '前兩列是分母，後面四列拆開跟注與棄牌。全都按大盲自己的行動頻率加權，沒有再乘一次 CO 拿到推牌的機率。',['raise','raise','call','call','fold','fold'],' 組')},

    {title:'假設照樣跟 68.41 組，只換分母呢？',paragraphs:[
      '暫時把只算籌碼時能查到的 68.4072 組跟注留著，單把分母從 122.3686 組換成 154.832 組。跟注率就會從 55.90% 降到 44.18%。再換成剩 250 人的 63.3626 組跟注，才來到 40.92%。',
      '中間那一步只固定總數，實際跟的牌會換。例如 JTs 原先有 2.2076 組加到 7.5bb 再跟注，剩 250 人時卻直接平跟開池或自己先推。'
    ],chart:chart('已列出的跟注組數，除以大盲先加到 7.5bb 的組數',()=>{
      const [a,b]=blind.map(id=>weight(id,'R7.5'));
      const [x,y]=last.map(id=>weight(id,'C'));
      return [['Chip EV',percent(x/a)],['只換分母',percent(x/b)],['250 人',percent(y/b)]];
    },'兩端各比原解的跟注率低約 0.01%。剩 250 人那桌，即使把未列出的 0.089 組全算成跟注，估計也只有 40.98%。','call')},

    {title:'另外五組 99 原來去了哪裡？',paragraphs:[
      '只算籌碼，六組 99 中有 86.76% 面對開池就推。留給 7.5bb 的只有 13.24%，也就是 0.7944 組。剩 250 人，99 不再直接推，48.65% 平跟，51.35% 加到 7.5bb，共 3.081 組。',
      '99 第一次加到 7.5bb，只算籌碼比直接推少 0.00287bb，剩 250 人時比平跟少 0.00071 GTOW EV。差距小，可能有收斂誤差，不需要硬背混合比例。',
      'AQo 的變化更大。原本 88.99% 直接推，現在只剩 16.76%，其餘都加到 7.5bb。加注後又都願意跟 CO 全下，單這一手就多出約 8.67 組跟注。'
    ],chart:chart('大盲先加到 7.5bb，遇到 CO 全下再跟的組數',()=>
      ['99','AQo','TT'].flatMap(h=>both(h,i=>round(weight(last[i],'C',[h])))),
      '兩桌的 99、AQo、TT 面對全下都跟注。組數增加，全來自前面那次加注。','call',' 組')},

    {title:'99 和 AQo 都變多，是誰少了？',paragraphs:[
      '逐手把兩桌的跟注組數配在一起。以 99 為例，兩桌都有的部分是 0.7944 組，剩 250 人多出 2.2866 組。所有牌這樣算一次，兩邊都找得到的跟注共有 50.7176 組。',
      '只算籌碼時多出的 17.6896 組來自 55、66、AJ、KQ 和 JTs。改算獎金後，66、AJo、KQs、KQo 遇到開池都直接平跟。55 則有 0.72% 加到 7.5bb，這 0.0432 組真的遇到全下就棄牌。',
      '另一邊多出來的 12.645 組，除了剛才的 99、AQo、TT，還有 0.5994 組 88。只算籌碼時 88 自己先推，剩 250 人時有 9.99% 先加到 7.5bb，等 CO 推再跟。'
    ],chart:chart('逐手配對，兩桌跟注全下的組數差在哪裡？',()=>{
      const {common,lost,added}=actionOverlap(nodes[last[0]],nodes[last[1]],'call');
      return [['兩桌重疊',round(common)],['Chip EV 多出',round(lost)],['250 人多出',round(added)]];
    },'只比有跟注明細的組數。例如剩 250 人，AJs 有 0.0004 組先加到 7.5bb，後面查不到逐手回應，不能說它面對全下就棄牌。','call',' 組')},

    {title:'看到 30bb 全下，還會常常撞上 AK 嗎？',paragraphs:[
      '換到 CO 那邊。面對 7.5bb，直接推 30bb 的頻率從 12.72% 降到 9.29%。其中 AKo 原本幾乎都推，剩 250 人有 96.49% 只加到 15bb。',
      '反過來，TT 和 KJs 更常直接推。兩桌的 KJs 都會開到 2bb，差別發生在面對大盲加注以後。剩 250 人，KJs 推 30bb 比跟到 7.5bb 高 0.03865 GTOW EV。',
      '在獎金解裡，AKo 加到 15bb 和全下的 EV 只差 0.00066，可能有收斂誤差。即使頻率差很大，也不代表推錯一次損失就大。'
    ],chart:chart('CO 面對 7.5bb，拿到這手牌直接推 30bb 的頻率',()=>
      ['AKo','TT','KJs'].flatMap(h=>both(h,i=>rate(reply[i],shove[i],h))),
      '算大盲要不要跟 30bb，只看 CO 直接推的牌。先加到 15bb 的 AKo 不算進來。','jam')},

    {title:'同一批全下，99 比以前難贏，AQo 卻好贏了',paragraphs:[
      '拿 99，你擋不住 TT。CO 推進來的 TT 從 1.137 組增加到 5.8854 組，對上這手你只剩約 18% 權益。原本很好贏的 33 到 77 合計又從約 10.88 組縮到 6.51 組。',
      '你還會擋掉對方的 99。牌堆只剩兩張 9，CO 六種花色搭配剩一種。剩 250 人時，原本約 3.06 組全下的 99，扣完只剩 0.51 組。範圍裡最常遇到的仍是 AQo，對上它你有約 55% 權益。',
      '換你拿 AQo，對方能推的 AK 從約 9.74 組減到 0.32 組。你不擋 KJs 和 KJo，剩 250 人時兩手加起來約 6.79 組，你分別有約 59% 和 63% 權益。少碰到壓住你的大 A，多碰到你領先的 KJ，方向就反過來了。'
    ],chart:chart('大盲對 CO 直接全下的單挑權益估計',()=>
      ['99','AQo'].flatMap(h=>both(h,i=>percent(group(i,h).eq))),
      '先扣大盲底牌，再按 CO 直接推的組數加權，平手算半池。這裡沒算六家棄牌對剩餘牌堆的影響。')},

    {title:'55 也超過了籌碼門檻，為什麼不跟？',paragraphs:[
      '剩 250 人，拿 55 對上 CO 的 44 還有約 82% 權益。換成 CO 拿 99 或 TT，就只剩約 19%。把所有推牌都算進來，55 約有 44.92%，明明比 22.5 ÷ 61.5 得到的 36.59% 高出一截。',
      '如果棄牌，你還有 22.5bb。輸掉全下卻直接出局。用獎金 EV 衡量，輸掉最後這些籌碼的代價，比贏到同樣多籌碼的好處大。只看籌碼賠率，在這裡會讓 55 跟錯。',
      '壓力圖裡，大盲對 CO 的風險溢價是 9.04%。那是假設兩人各拿 30bb 打光，底池沒有額外籌碼時，比五成還需要多多少勝率。現在兩人已經投入不同金額，跟注只補 22.5bb，不能把 9.04% 直接加在 36.59% 上。'
    ],chart:chart('剩 250 人，大盲各手牌面對 CO 全下的單挑權益估計',()=>
      edge.map(h=>[h,percent(group(1,h).eq)]),
      '五手都超過只算籌碼的跟注門檻。55 和 88 相差約 3.34%，還要看承擔出局風險後，兩手各自跟注的獎金 EV。')},

    {title:'55 放掉，88 能留，99 呢？',paragraphs:[
      '在剩 250 人這桌，55 跟注比棄牌少 0.33923 GTOW EV，88 跟注多 0.35055。你的 99 跟注多 0.88441，原解每次都跟。這些是獎金 EV，不能當成贏了幾個大盲。',
      '99 和 AQo 的單挑權益都估在 51% 左右，原解卻是 AQo 跟注的 EV 高出不少。單挑估算沒還原六家棄牌的影響，也沒把獨贏、平分和出局分別換算成獎金。不能靠這點權益差替兩手的獎金 EV 排序。'
    ],chart:chart('剩 250 人，大盲跟注全下相對棄牌的獎金 EV 差',()=>
      edge.map(h=>[h,callEdge(1,h)]),
      '正值跟注，負值棄牌。整體跟注率雖然只有 40.93%，大盲這次拿到的 99 仍然每次都跟。','call',' GTOW EV')},
  ],
  rule:'整體跟注率變低，先找哪些牌更常加到 7.5bb，再查哪些牌真的遇到全下改成棄牌。自己的決定要看這一手跟注相對棄牌的 EV。',
  transfer:'剩 250 人，66 和 55 都不在跟注全下的名單裡。能不能把兩手一起記成「先加到 7.5bb，遇推就棄」？',
  resolution:'66 面對開池直接平跟，沒有下一次決定。55 也有 99.28% 直接平跟，只有先加到 7.5bb 的那 0.72% 會遇推棄牌。若照那句話拿六組 55 都去加注，第一輪就已經偏離原解。',
};

export const cutoffEvenDefence=[jack,nine];
